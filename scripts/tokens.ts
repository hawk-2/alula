import StyleDictionary from 'style-dictionary';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import snapshot from '../design/handoff/figma-variable-snapshot.json';

const out = 'packages/tokens/dist';
const shared = ['primitives', 'dimensions', 'component'];
const modes = ['light', 'dark', 'standard', 'reduced'] as const;
const cssName = (path: string) => '--al-' + path.replaceAll('/', '-');
const alias = /^\{([^{}]+)\}$/;

function format(value: any, type: string): string {
  if (typeof value === 'string' && alias.test(value)) {
    return `var(${cssName(value.slice(1, -1).replaceAll('.', '/'))})`;
  }
  if (type === 'color') {
    assert.equal(value.colorSpace, 'srgb');
    assert.equal(value.components.length, 3);
    assert(value.components.every((channel: number) => channel >= 0 && channel <= 1));
    assert.equal(value.alpha ?? 1, 1);
    return '#' + value.components.map((channel: number) =>
      Math.round(channel * 255).toString(16).padStart(2, '0')).join('');
  }
  if (type === 'cubicBezier') return value.join(',') === '0,0,1,1' ? 'linear' : `cubic-bezier(${value.join(', ')})`;
  assert(['dimension', 'duration'].includes(type), type);
  assert.equal(value.unit, type === 'duration' ? 'ms' : 'px');
  assert(Number.isFinite(value.value) && value.value >= 0);
  return `${value.value}${value.unit}`;
}

async function read(files: string[]) {
  const dictionary = new StyleDictionary({
    usesDtcg: true,
    platforms: { source: {} },
    source: files.map(file => `design/handoff/tokens/${file}.tokens.json`),
    log: { warnings: 'error' },
  });
  return (await dictionary.getPlatformTokens('source')).allTokens;
}

async function validate(theme: 'light' | 'dark', motion: 'standard' | 'reduced') {
  const tokens = await read([...shared, `semantic.${theme}`, `motion.${motion}`]);
  assert.equal(tokens.length, snapshot.variableCount);
  const index = new Map(tokens.map(token => [token.path.join('/'), token]));
  assert.equal(index.size, tokens.length);
  assert.equal(new Set([...index.keys()].map(cssName)).size, index.size);
  const output = new Map<string, string>();
  for (const variable of snapshot.variables) {
    const token = index.get(variable.path);
    assert(token, variable.path);
    assert.equal(token.$type, variable.type, variable.path);
    assert.equal(cssName(variable.path), variable.css);
    const mode = variable.collection === 'Motion' ? motion :
      variable.collection === 'Semantic colors' ? theme : undefined;
    const values = variable.aliases ?? variable.values;
    assert(values);
    const entry = Object.entries(values).find(([key]) => key.toLowerCase() === mode)
      ?? (Object.keys(values).length === 1 ? Object.entries(values)[0] : undefined);
    assert(entry, variable.path);
    const expected = variable.aliases ? `var(${cssName(String(entry[1]))})`
      : String(entry[1]) + (variable.unit ?? '');
    const original = token.original.$value;
    assert.equal(format(original, variable.type), expected, variable.path);
    const visited = new Set([variable.path]);
    let current = token;
    while (typeof current.original.$value === 'string' && alias.test(current.original.$value)) {
      const target = current.original.$value.slice(1, -1).replaceAll('.', '/');
      assert(!visited.has(target), `Cycle at ${target}`);
      visited.add(target);
      const next = index.get(target);
      assert(next && next.$type === token.$type, `Invalid alias ${target}`);
      current = next;
    }
    output.set(variable.path, expected);
  }
  return output;
}

const [light, dark, reduced] = await Promise.all([
  validate('light', 'standard'), validate('dark', 'standard'), validate('light', 'reduced'),
]);
const fourth = await validate('dark', 'reduced');
for (const [path, value] of fourth) assert.equal(value, (path.startsWith('motion/') ? reduced : dark).get(path));
const isTheme = (path: string) => snapshot.variables.some(v => v.path === path && v.aliases);
const isMotion = (path: string) => path.startsWith('motion/');
const block = (selector: string, data: Map<string, string>, include: (path: string) => boolean, scheme?: string) =>
  `${selector} {\n${scheme ? `  color-scheme: ${scheme};\n` : ''}${[...data].filter(([path]) => include(path))
    .map(([path, value]) => `  ${cssName(path)}: ${value};`).join('\n')}\n}\n`;
const css = [
  block(':root', light, path => !isTheme(path) && !isMotion(path)),
  block(':root, [data-al-theme="light"], [data-al-theme="system"]', light, isTheme, 'light'),
  block('[data-al-theme="dark"]', dark, isTheme, 'dark'),
  `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-al-theme]), [data-al-theme="system"]', dark, isTheme, 'dark')}}\n`,
  block(':root, [data-al-motion]', light, isMotion),
  block('[data-al-motion="reduced"]', reduced, isMotion),
  `@media (prefers-reduced-motion: reduce) {\n${block(':root, [data-al-motion]', reduced, isMotion)}}\n`,
].join('\n');
const entries = [light, dark, light, reduced].map((map, index) => [modes[index],
  Object.fromEntries([...map].filter(([path]) => index < 2 ? !isMotion(path) : isMotion(path)))]);
const ts = '/* Generated from the DTCG token sources. */\n' +
  `export const tokens = ${JSON.stringify(Object.fromEntries(entries), null, 2)} as const;\n` +
  'export type TokenPath = keyof typeof tokens.light | keyof typeof tokens.standard;\n' +
  'export const cssVariables = ' + JSON.stringify(Object.fromEntries([...light.keys()].map(path => [path, cssName(path)])), null, 2) + ' as const;\n';
const generated = {
  'packages/tokens/src/index.ts': ts,
  [`${out}/styles.css`]: css,
  [`${out}/metadata.json`]: JSON.stringify(snapshot, null, 2) + '\n',
};
await mkdir(out, { recursive: true });
for (const [file, content] of Object.entries(generated)) {
  if (process.argv.includes('--check')) assert.equal(await Bun.file(file).text(), content, file);
  else await Bun.write(file, content);
}
console.log('Verified 113 tokens across all four theme and motion combinations.');
