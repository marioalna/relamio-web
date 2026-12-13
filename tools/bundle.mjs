// Builds the landing's one stylesheet and one script from src/landing, in order, minified.
// The scripts are classic (shared globals), so they are joined, not bundled as modules.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { transformSync } from 'esbuild';
const dir = new URL('../src/landing/', import.meta.url);
const order = JSON.parse(readFileSync(new URL('order.json', dir)));
const read = (sub, f) => readFileSync(new URL(`${sub}/${f}`, dir), 'utf8');
const css = ['site.css', ...order.css, 'badge.css', 'desktop.css'].map(f => read('css', f)).join('\n');
const js = order.js.map(f => `;${read('js', f)}\n`).join('\n');
const out = new URL('../src/generated/', import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL('landing.css', out), transformSync(css, { loader: 'css', minify: true }).code);
writeFileSync(new URL('landing.js', out), transformSync(js, { loader: 'js', minify: true, target: 'safari15' }).code);
// Small scripts shared by every page (rl.js) and the invite page (r.js).
for (const f of ['rl.js', 'r.js']) {
  const src = readFileSync(new URL(`../src/scripts/${f}`, import.meta.url), 'utf8');
  writeFileSync(new URL(f, out), transformSync(src, { loader: 'js', minify: true, target: 'safari15' }).code);
}
console.log('landing bundled');
