// node test/rail-column.test.mjs (v0.41.230): the add rail in a column of its own (INCEPTOR's Canvas tab), measured in a real browser (Edge) from dist/app.css with the
// repo's own fonts. In a 176px column with the window inset (22px) on both sides, INCEPTOR's longest rail names show whole, in every app's colour; in a 160px column the
// same rail cuts the row that carries a tag (so the check can fail), and the specimen entry carries the 176px column and the names this test uses.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import rails from '../specimen/catalogue/rails-viewport.mjs';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const css = ['tokens.css', 'themes/themes.css', 'dist/app.css'].map((f) => readFileSync(ROOT + f, 'utf8')).join('\n').replace(/\r\n/g, '\n');
const entry = rails.entries.find((e) => e.name === 'Add rail in a column of its own');
assert.ok(entry, 'the specimen has the Add rail in a column of its own entry');
assert.ok(entry.html.includes('width:176px'), 'the specimen column is 176px');
const NAMES = ['Differential growth', 'Reaction-diffusion', 'Reference image', 'Visibility by field', 'Depth sheets', 'Harmonograph'];
const rail = (w) => `<div style="width:${w}px;box-sizing:border-box;background:var(--bg-1);padding:22px">${NAMES.map((n, i) => `<button class="vk-rail-item${i === 5 ? ' is-later' : ''}"><span class="vk-rail-item__nm">${n}${n === 'Depth sheets' ? '<i class="vk-rail-item__star">★</i>' : ''}</span>${i === 5 ? '<span class="vk-tag">V1.1</span>' : ''}</button>`).join('')}</div>`;
const file = join(tmpdir(), 'v3ktr-rail-column-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });
async function cut(w, app) {
  const p = await b.newPage({ viewport: { width: 400, height: 500 } });
  writeFileSync(file, `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${css}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1);font-family:var(--sans)">${rail(w)}`);
  await p.goto(pathToFileURL(file).href);
  await p.evaluate(() => Promise.all([document.fonts.load('12px Manrope')])); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(80);
  const r = await p.evaluate(() => ({ font: [...document.fonts].some((x) => x.family.replace(/['"]/g, '') === 'Manrope' && x.status === 'loaded'), cut: [...document.querySelectorAll('.vk-rail-item__nm')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.replace('★', '')) }));
  await p.close(); return r;
}
let n = 0;
for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
  const r = await cut(176, app); assert.ok(r.font, `${app}: Manrope is loaded`);
  assert.deepEqual(r.cut, [], `${app}: every rail name shows whole in the 176px column`); n++;
}
const narrow = await cut(160, 'inceptor');
assert.ok(narrow.cut.length > 0, 'at 160px a row must be cut (the check can fail)'); n++;
await b.close();
console.log(`rail-column: ${n} checks passed (the 176px column holds every name in 4 app colours; 160px cuts one)`);
