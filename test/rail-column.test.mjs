// node test/rail-column.test.mjs (v0.41.230): the add rail in a column of its own (INCEPTOR's Canvas tab), measured in a real browser (Edge) from dist/app.css with the
// repo's own fonts, drawing each row as the shared rail does (14px icon, name, star where there is one, tag where there is one) in a column with the 22px window inset.
// What it pins, with INCEPTOR's real widest names (read from its 149 rail names by the QA review): at 176px every row shows whole in all four app colours, live or not built
// yet, because rows carry no version tag (Patrick 2026-12-09); at 156px "Reference image" is cut (so the check can fail with a real name; it is only just whole at 160);
// and a V1.X tag put back on the longest placeholder name cuts it at 176px (so a tag returning is caught).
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
assert.ok(!rails.entries.some((e) => /vk-rail-item/.test(e.html) && /vk-tag/.test(e.html)), 'no rail entry in the specimen has a version tag');
assert.match(entry.html, /aria-disabled="true"[^>]*data-tip="Luminance mask"[^>]*data-tip-desc="Coming in a later version\."/, 'the specimen\'s not-built row is disabled and its tip says why');
const LIVE = [['Reference image'], ['Visibility by field'], ['Path text effect'], ['Cast shadow', 'star']];
const UNBUILT = ['Cylinder wrap', 'Particle trails', 'Reaction-diff.', 'Luminance mask'];
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="4" width="16" height="16"/></svg>';
const row = ([name, extra], off, tag) => `<button class="vk-rail-item"${off ? ' aria-disabled="true"' : ''} data-tip="${name}" data-row="${name}">${ICON}<span class="vk-rail-item__nm">${name}${extra === 'star' ? '<i class="vk-rail-item__star">★</i>' : ''}</span>${tag ? `<span class="vk-tag">${tag}</span>` : ''}</button>`;
const rail = (w, tag) => `<div style="width:${w}px;box-sizing:border-box;background:var(--bg-1);padding:22px">${LIVE.map((r) => row(r, false)).join('')}${UNBUILT.map((n) => row([n], true, n === 'Luminance mask' ? tag : '')).join('')}</div>`;
const file = join(tmpdir(), 'v3ktr-rail-column-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });
async function cut(w, app, tag = '') {
  const p = await b.newPage({ viewport: { width: 400, height: 500 } });
  writeFileSync(file, `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${css}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1);font-family:var(--sans)">${rail(w, tag)}`);
  await p.goto(pathToFileURL(file).href);
  await p.evaluate(() => document.fonts.load('12px Manrope')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(80);
  const r = await p.evaluate(() => ({ font: [...document.fonts].some((x) => x.family.replace(/['"]/g, '') === 'Manrope' && x.status === 'loaded'), cut: [...document.querySelectorAll('.vk-rail-item')].filter((e) => { const n = e.querySelector('.vk-rail-item__nm'); return n.scrollWidth > n.clientWidth; }).map((e) => e.dataset.row), row: Math.round(document.querySelector('.vk-rail-item').getBoundingClientRect().width) }));
  await p.close(); return r;
}
let n = 0;
for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
  const r = await cut(176, app); assert.ok(r.font, `${app}: Manrope is loaded`); assert.equal(r.row, 132, `${app}: a 176px column gives the row 132px (the 22px inset on both sides)`);
  assert.deepEqual(r.cut, [], `${app}: every row shows whole in the 176px column`); n++;
}
const narrow = await cut(156, 'inceptor');
assert.ok(narrow.cut.includes('Reference image'), `at 156px "Reference image" must be cut (the check can fail with a real name); cut: ${narrow.cut.join(', ') || 'nothing'}`); n++;
const tagged = await cut(176, 'inceptor', 'V1.X');
assert.deepEqual(tagged.cut, ['Luminance mask'], 'a version tag put back cuts the longest name at 176px'); n++;
await b.close();
console.log(`rail-column: ${n} checks passed (every row whole at 176 in 4 app colours, no tags; Reference image cut at 156; a tag put back cuts a name)`);
