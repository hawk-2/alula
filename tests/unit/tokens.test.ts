import { expect, test } from 'bun:test';
import { cssVariables, tokens } from '../../packages/tokens/src/index';
import snapshot from '../../design/handoff/figma-variable-snapshot.json';

test('all snapshot paths have unique public CSS names', () => {
  expect(Object.keys(cssVariables)).toHaveLength(113);
  expect(new Set(Object.values(cssVariables)).size).toBe(113);
  for (const { path, css } of snapshot.variables) expect(cssVariables[path as keyof typeof cssVariables]).toBe(css);
});

test('theme and component aliases keep semantic references', () => {
  expect(tokens.light['color/primary']).toBe('var(--al-primary-1)');
  expect(tokens.dark['color/primary']).toBe('var(--al-primary-3)');
  expect(tokens.dark['button/filled/background']).toBe('var(--al-color-primary)');
  expect(tokens.reduced['motion/duration/emphasized']).toBe('0ms');
});
