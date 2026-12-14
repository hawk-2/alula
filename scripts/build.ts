import { $ } from 'bun';
import { mkdir, copyFile, rm } from 'node:fs/promises';
import { iconNames } from '../packages/icons/src/index.ts';
import typography from '../design/handoff/typography.json';

await $`bun scripts/tokens.ts`;
for (const name of ['tokens', 'css', 'icons', 'motion', 'alula']) {
  const directory = `packages/${name}`;
  await mkdir(`${directory}/dist`, { recursive: true });
  await copyFile('LICENSE', `${directory}/LICENSE`);
  await $`bun run tsc --project ${directory}/tsconfig.build.json`;
}
const typeClasses = typography.styles.map(style => {
  const name = style.name.replace('UI / ', '').toLowerCase().replaceAll(' ', '-');
  const family = style.fontFamily === 'Inter' ? 'interface' : 'display';
  return `.al-type-${name} { font: ${style.fontWeight} ${style.fontSizePx / 16}rem/${style.lineHeightPx / style.fontSizePx} var(--al-font-${family}); }`;
}).join('\n');
await Bun.write('packages/css/dist/styles.css', [
  await Bun.file('packages/tokens/dist/styles.css').text(),
  await Bun.file('packages/css/src/foundations.css').text(),
  typeClasses,
].join('\n'));
await rm('packages/icons/dist/svg', { recursive: true, force: true });
await mkdir('packages/icons/dist/svg', { recursive: true });
for (const name of iconNames) await copyFile(
  `packages/icons/node_modules/lucide-static/icons/${name}.svg`, `packages/icons/dist/svg/${name}.svg`);
await copyFile('packages/icons/node_modules/lucide-static/LICENSE', 'packages/icons/NOTICE');
await $`bun run cem analyze --globs "packages/alula/src/*.ts" --outdir packages/alula/dist`;

const manifestPath = 'packages/alula/dist/custom-elements.json';
const manifest = await Bun.file(manifestPath).json();
const registrations = [];
for (const module of manifest.modules) {
  for (const declaration of module.declarations ?? []) {
    if (!declaration.tagName) continue;
    registrations.push({
      kind: 'custom-element-definition',
      name: declaration.tagName,
      declaration: { name: declaration.name, module: module.path },
    });
  }
}
manifest.modules.find((module: { path: string }) => module.path.endsWith('/register.ts')).exports = registrations;
await Bun.write(manifestPath, JSON.stringify(manifest, (key, value) => {
  if ((key === 'path' || key === 'module') && typeof value === 'string') {
    return value.replace(/^\/?packages\/alula\/src\/(.+)\.(?:ts|js)$/, 'dist/$1.js');
  }
  return value;
}) + '\n');
