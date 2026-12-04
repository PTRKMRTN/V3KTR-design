// node test/thumb-drop.test.mjs: a tile that would take what is dragged over it (v0.41.221, `.vk-thumb.is-drop`), measured in a real browser (Edge)
// from dist/app.css on the specimen entry's own markup. Mutants: each rule removed or weakened must make a check fail.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import thumbs from '../specimen/catalogue/thumbs.mjs';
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
const entry = thumbs.entries.find((e) => e.name === 'Thumbnail: drop target');
assert.ok(entry, 'the specimen has the drop target entry');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1)">${entry.html}`;
const file = join(tmpdir(), 'v3ktr-thumb-drop-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });

async function measure(c) {
  const p = await b.newPage({ viewport: { width: 620, height: 200 }, deviceScaleFactor: 2 }); const bad = [];
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  for (const app of ['processor', 'inceptor']) {
    writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120);
    const tiles = p.locator('.vk-thumb');
    const total = await tiles.count(), drops = await p.locator('.vk-thumb.is-drop').count();
    ok(drops === 5 && total === 7, `${app}: five drop targets among seven tiles (got ${drops} of ${total})`);
    for (let i = 0; i < total; i++) {
      const t = tiles.nth(i);
      const m = await t.evaluate((e) => {
        const cs = getComputedStyle(e, '::after'), col = (v) => { const d = document.createElement('div'); d.style.color = `var(${v})`; document.body.append(d); const o = getComputedStyle(d).color; d.remove(); return o; };
        return { drop: e.classList.contains('is-drop'), sel: e.classList.contains('is-selected'), shown: cs.display !== 'none' && cs.opacity === '1', style: cs.outlineStyle, w: parseFloat(cs.outlineWidth), colour: cs.outlineColor, under: cs.borderLeftStyle + ' ' + cs.borderLeftColor, dark: 'solid ' + col('--bg-0'), accent: col('--accent'), light: col('--tx-0'), events: cs.pointerEvents };
      });
      const who = `${app}: tile ${i + 1}${m.sel ? ' (selected)' : ''}`;
      if (!m.drop) { ok(m.style !== 'dashed', `${who}: a tile that is not a target draws no dashed line`); continue; }
      ok(m.shown && m.style === 'dashed' && m.w === 2, `${who}: a 2px dashed line shows (${JSON.stringify(m)})`);
      ok(m.colour === (m.sel ? m.light : m.accent), `${who}: the line is ${m.sel ? 'light' : 'the app colour'} (got ${m.colour})`);
      ok(m.under === m.dark, `${who}: a dark line lies under the dashes (got ${m.under})`);
      ok(m.events === 'none', `${who}: the line takes no pointer`);
      // really painted on all four sides, over picture and label: each edge changes when the class comes off
      const r = await t.boundingBox();
      const edges = { top: { x: r.x, y: r.y, width: r.width, height: 2 }, bottom: { x: r.x, y: r.y + r.height - 2, width: r.width, height: 2 }, left: { x: r.x, y: r.y, width: 2, height: r.height }, right: { x: r.x + r.width - 2, y: r.y, width: 2, height: r.height }, foot: { x: r.x, y: r.y + r.height - 8, width: 2, height: 8 } };
      const on = {}; for (const k in edges) on[k] = await p.screenshot({ clip: edges[k] });
      await t.evaluate((e) => e.classList.remove('is-drop'));
      for (const k in edges) ok(!on[k].equals(await p.screenshot({ clip: edges[k] })), `${who}: the line shows on the ${k}`);
      await t.evaluate((e) => e.classList.add('is-drop'));
    }
    // a character tile with keyboard focus that becomes the target shows the drop line, not its solid focus ring
    await p.evaluate(() => { const t = document.querySelector('.vk-tilegrid--char .vk-thumb.is-drop'); t.tabIndex = 0; });
    for (let i = 0; i < 12 && !(await p.evaluate(() => document.activeElement.matches('.vk-tilegrid--char .vk-thumb.is-drop'))); i++) await p.keyboard.press('Tab');
    for (const sel of [false, true]) {
      const f = await p.evaluate((s) => { const e = document.activeElement; e.classList.toggle('is-selected', s); const cs = getComputedStyle(e, '::after'), col = (v) => { const d = document.createElement('div'); d.style.color = `var(${v})`; document.body.append(d); const o = getComputedStyle(d).color; d.remove(); return o; }; return { on: e.matches('.vk-tilegrid--char .vk-thumb.is-drop:focus-visible'), style: cs.outlineStyle, colour: cs.outlineColor === col(s ? '--tx-0' : '--accent'), under: cs.borderLeftColor === col('--bg-0') }; }, sel);
      ok(f.on && f.style === 'dashed' && f.colour && f.under, `${app}: a focused${sel ? ', selected' : ''} character tile shows the drop line (${JSON.stringify(f)})`);
    }
  }
  await p.close(); return bad;
}

let n = 0;
const good = await measure(css);
assert.deepEqual(good, [], good.join('\n')); n++;
const mut = (from, to) => { assert.ok(css.includes(from), 'mutation changed nothing: ' + from); return css.split(from).join(to); };
const DROP = ".vk-thumb.is-drop::after,.vk-tilegrid--char .vk-thumb.is-drop:focus-visible::after{content:'';display:block;opacity:1;mix-blend-mode:normal;background:none;border:2px solid var(--bg-0);outline:2px dashed var(--accent);outline-offset:-2px;z-index:3;}";
const LIGHT = '.vk-thumb.is-selected.is-drop::after,.vk-tilegrid--char .vk-thumb.is-selected.is-drop:focus-visible::after{outline-color:var(--tx-0);}';
for (const [name, c] of [
  ['the drop rule removed', mut(DROP, '')],
  ['no dark under the dashes', mut(DROP, DROP.replace('border:2px solid var(--bg-0);', 'border:0;'))],
  ['a card keeps its overlay hidden', mut(DROP, DROP.replace('display:block;', ''))],
  ['the line left under the picture', mut(DROP, DROP.replace('z-index:3;', 'z-index:-1;'))],
  ['the focus ring wins on a focused character tile', mut(DROP, DROP.replace(',.vk-tilegrid--char .vk-thumb.is-drop:focus-visible::after', '')).split(',.vk-tilegrid--char .vk-thumb.is-selected.is-drop:focus-visible::after').join('')],
  ['the selected tile keeps the app-colour line', mut(LIGHT, '')],
]) {
  const bad = await measure(c);
  assert.ok(bad.length > 0, 'mutant survived: ' + name); n++;
  console.log('  caught: ' + name + ' → ' + bad[0]);
}
await b.close();
console.log(`thumb-drop: the specimen's drop targets pass in two app themes, and ${n - 1} mutants each fail a check`);
