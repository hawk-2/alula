import assert from 'node:assert/strict';
import { $ } from 'bun';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const consumer = await mkdtemp(resolve(tmpdir(), 'alula-pack-'));
const tarballs: string[] = [];
const proposedBudget = 50_000;
let combinedBytes = 0;
let server: ReturnType<typeof Bun.spawn> | undefined;
try {
  for (const name of ['tokens', 'css', 'icons', 'motion', 'alula']) {
    const directory = resolve('packages', name);
    const filename = (await $`bun pm pack --gzip-level 9 --destination ${consumer} --quiet`.cwd(directory).text()).trim();
    const tarball = resolve(consumer, filename);
    tarballs.push(tarball);
    const contents = (await $`tar -tzf ${tarball}`.text()).trim().split('\n');
    assert(contents.includes('package/LICENSE'));
    assert(contents.includes('package/dist/index.js'));
    assert(contents.includes('package/dist/index.d.ts'));
    assert(contents.every(path => /^package\/(?:dist\/|LICENSE$|NOTICE$|package.json$)/.test(path)), contents.join('\n'));
    if (name === 'icons') assert(contents.includes('package/NOTICE'));
    const size = (await stat(tarball)).size;
    combinedBytes += size;
    console.log(`${name}: ${size} B packed, ${contents.length} files`);
  }
  console.log(`Combined tarballs: ${combinedBytes} B (proposed budget: ${proposedBudget} B, peer dependencies excluded)`);
  if (combinedBytes > proposedBudget) console.warn('Combined tarballs exceed the proposed budget.');
  await Bun.write(resolve(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  await $`bun add lit@3.3.3 ${tarballs}`.cwd(consumer);
  await Bun.write(resolve(consumer, 'check.ts'), `
    import { AlButton, registerAlula } from '@hawk2/alula';
    import { stylesheet } from '@hawk2/alula-css';
    import { iconUrl } from '@hawk2/alula-icons';
    import { motionTiming } from '@hawk2/alula-motion';
    import { tokens } from '@hawk2/alula-tokens';
    export const lookup = [AlButton, registerAlula, stylesheet, iconUrl('plus'), motionTiming, tokens.light];
  `);
  await $`${resolve('node_modules/.bin/tsc')} --target es2022 --module nodenext --strict --noEmit check.ts`.cwd(consumer);
  const css = await Bun.file(resolve(consumer, 'node_modules/@hawk2/alula-css/dist/styles.css')).text();
  assert(css.includes('--al-button-filled-background'));
  const componentRoot = resolve(consumer, 'node_modules/@hawk2/alula');
  const packageJson = await Bun.file(resolve(componentRoot, 'package.json')).json();
  const manifest = await Bun.file(resolve(componentRoot, packageJson.customElements)).json();
  const declarations = new Map<string, string>();
  const definitions = new Map<string, string>();
  for (const module of manifest.modules) {
    assert(await Bun.file(resolve(componentRoot, module.path)).exists(), module.path);
    for (const declaration of module.declarations ?? []) {
      if (declaration.tagName) declarations.set(declaration.tagName, module.path);
    }
    for (const entry of module.exports ?? []) {
      if (entry.kind === 'custom-element-definition') definitions.set(entry.name, entry.declaration.module);
    }
  }
  assert.equal(declarations.size, 27);
  assert.deepEqual(definitions, declarations);
  const talonPath = resolve(process.env.ALULA_TALON_ROOT ?? '../talon');
  const hasTalon = await Bun.file(resolve(talonPath, 'index.html')).exists();
  server = Bun.spawn(['bun', 'apps/playground/server.ts'], {
    env: { ...process.env, PORT: '4182', ALULA_CONSUMER_ROOT: consumer, ...(hasTalon ? { ALULA_TALON_ROOT: talonPath } : {}) },
    stdout: 'inherit', stderr: 'inherit',
  });
  const local = 'http://127.0.0.1:4182';
  for (let attempt = 0; attempt < 30; attempt++) {
    if (await fetch(local).then(response => response.ok, () => false)) break;
    await Bun.sleep(100);
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(local);
    await page.getByRole('button', { name: 'Continue' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Continue' }).evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(52, 75, 128)');
    const icon = await page.request.get(`${local}/modules/alula-icons/svg/plus.svg`);
    assert(icon.ok() && (await icon.text()).includes('<svg'));
    assert.match(await page.locator('[data-icon=plus]').evaluate(element => getComputedStyle(element).maskImage), /plus\.svg/);
    await page.goto(`${local}/fixture`);
    await page.locator('body[data-ready=true]').waitFor({ state: 'attached' });
    if (hasTalon) {
      await page.goto(`${local}/talon/`);
      await page.getByRole('button', { name: 'Save preview' }).click();
      await page.getByRole('button', { name: 'Saved' }).waitFor();
      console.log('Talon HTML smoke passed with locally installed tarballs.');
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
  console.log('Standalone browser, declarations, CSS, icon, manifest, and duplicate registration passed.');
} finally {
  server?.kill();
  if (server) await server.exited;
  await rm(consumer, { recursive: true, force: true });
}
