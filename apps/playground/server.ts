import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';

const root = resolve(import.meta.dir, '../..');
const installed = process.env.ALULA_CONSUMER_ROOT;
const requirePackage = createRequire(resolve(installed ?? root, 'package.json'));
const litDirectory = resolve(requirePackage.resolve('lit/package.json'), '..');
const requireLit = createRequire(resolve(litDirectory, 'package.json'));
const folders: Record<string, string> = { lit: litDirectory };
for (const name of ['@lit/reactive-element', 'lit-html', 'lit-element']) {
  folders[name] = resolve(requireLit.resolve(`${name}/package.json`), '..');
}
for (const name of ['alula', 'css', 'icons', 'motion', 'tokens']) {
  const packageName = name === 'alula' ? '@hawk2/alula' : `@hawk2/alula-${name}`;
  folders[name === 'alula' ? 'alula' : `alula-${name}`] = installed
    ? resolve(installed, 'node_modules', packageName, 'dist')
    : resolve(root, 'packages', name, 'dist');
}
const imports: Record<string, string> = {};
for (const [name, entry] of Object.entries({ lit: 'index.js', 'lit-html': 'lit-html.js', 'lit-element': 'lit-element.js', '@lit/reactive-element': 'reactive-element.js' })) {
  imports[name] = `/modules/${name}/${entry}`;
  imports[`${name}/`] = `/modules/${name}/`;
}
for (const name of ['alula', 'alula-css', 'alula-icons', 'alula-motion', 'alula-tokens']) imports[`@hawk2/${name}`] = `/modules/${name}/index.js`;
imports['@hawk2/alula/register'] = '/modules/alula/register.js';
const importMap = `<script type="importmap">${JSON.stringify({ imports })}</script>`;

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(process.env.PORT ?? 4173),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === '/talon/' && process.env.ALULA_TALON_ROOT) {
      const talon = await Bun.file(resolve(process.env.ALULA_TALON_ROOT, 'index.html')).text();
      const fixture = `<script type="module">import '@hawk2/alula/register'; document.querySelector('al-button').addEventListener('click', () => document.querySelector('al-button').textContent = 'Saved');</script>`;
      return new Response(talon.replace('</head>', `<link rel="stylesheet" href="/modules/alula-css/styles.css">${importMap}</head>`)
        .replace('</body>', `<section aria-label="Alula package integration"><al-button>Save preview</al-button></section>${fixture}</body>`),
        { headers: { 'content-type': 'text/html' } });
    }
    if (pathname.startsWith('/talon/') && process.env.ALULA_TALON_ROOT) {
      const path = resolve(process.env.ALULA_TALON_ROOT, decodeURIComponent(pathname.slice('/talon/'.length)));
      if (path.startsWith(resolve(process.env.ALULA_TALON_ROOT) + sep) && await Bun.file(path).exists()) return new Response(Bun.file(path));
    }
    if (pathname === '/' || pathname === '/fixture') {
      const page = await Bun.file(resolve(import.meta.dir, pathname === '/' ? 'index.html' : 'fixture.html')).text();
      return new Response(page.replace('<!-- importmap -->', importMap), { headers: { 'content-type': 'text/html' } });
    }
    if (pathname === '/preview.css' || pathname === '/preview.js') return new Response(Bun.file(resolve(import.meta.dir, pathname.slice(1))));
    if (pathname.startsWith('/modules/')) {
      const target = decodeURIComponent(pathname.slice('/modules/'.length));
      for (const [name, folder] of Object.entries(folders)) {
        if (!target.startsWith(name + '/')) continue;
        const file = resolve(folder, target.slice(name.length + 1));
        if (file.startsWith(folder + sep) && ['.js', '.svg', '.css', '.json'].includes(extname(file)) && await Bun.file(file).exists()) {
          return new Response(Bun.file(file));
        }
      }
    }
    return new Response('Page not found', { status: 404 });
  },
});
console.log(`Alula preview listening on ${server.url}`);
