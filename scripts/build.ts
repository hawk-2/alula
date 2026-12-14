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
