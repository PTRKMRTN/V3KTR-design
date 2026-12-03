// node test/char-grid.test.mjs: the character grid (v0.41.210, `.vk-tilegrid--char`), measured in a real browser (Edge) from dist/app.css with the
// repo's own fonts, on the specimen entry's own markup. Mutants: each rule removed from the CSS text must make a check fail
// ("mutation changed nothing" is thrown, so a stale anchor cannot pass).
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
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;   // the self-hosted faces: label widths and ink must be the app's, not a fallback font's
const css = ['tokens.css', 'themes/themes.css', 'dist/app.css'].map((f) => readFileSync(ROOT + f, 'utf8')).join('\n').replace(/\r\n/g, '\n');
const entry = thumbs.entries.find((e) => e.name === 'Character grid');
assert.ok(entry, 'the specimen has the Character grid entry');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1)">${entry.html}`;
const file = join(tmpdir(), 'v3ktr-char-grid-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });

async function measure(c) {
  const p = await b.newPage({ viewport: { width: 360, height: 900 }, deviceScaleFactor: 2 }); const bad = [];
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  for (const app of ['processor', 'inceptor']) {
    writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href);
    await p.evaluate(() => document.fonts.load('700 9px "JetBrains Mono"')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120);
    ok(await p.evaluate(() => ['JetBrains Mono', 'Manrope'].every((fam) => [...document.fonts].some((x) => x.family.replace(/['"]/g, '') === fam && x.status === 'loaded'))), `${app}: the repo's own JetBrains Mono and Manrope are loaded`);
    const m = await p.evaluate(() => {
      const grid = document.querySelector('.vk-tilegrid--char'), tiles = [...grid.children];
      const R = (e) => e.getBoundingClientRect();
      const tok = (v, k) => { const d = document.createElement('div'); d.style[k] = `var(${v})`; document.body.append(d); const o = getComputedStyle(d)[k]; d.remove(); return o; };
      const first = R(tiles[0]).top;
      const per = tiles.filter((t) => Math.abs(R(t).top - first) < 1).length;
      const sel = grid.querySelector('.is-selected'), empty = grid.querySelector('.is-empty'), lab = tiles[0].querySelector('.vk-thumb__label');
      const range = document.createRange(); range.selectNodeContents(lab); const ink = range.getBoundingClientRect();
      return {
        per, count: tiles.length,
        widths: [...new Set(tiles.map((t) => Math.round(R(t).width * 10) / 10))],
        gapX: R(tiles[1]).left - R(tiles[0]).right, gapY: R(tiles[per]).top - R(tiles[0]).bottom,
        overflowX: grid.scrollWidth - grid.clientWidth,
        pics: [...new Set(tiles.map((t) => { const r = R(t.querySelector('.vk-thumb__pic')); return `${r.width}x${r.height}`; }))],
        picBg: getComputedStyle(empty).backgroundColor, bg3: tok('--bg-3', 'backgroundColor'),
        xBg: getComputedStyle(empty, '::before').backgroundColor, xMask: getComputedStyle(empty, '::before').maskImage || getComputedStyle(empty, '::before').webkitMaskImage, bg1: tok('--bg-1', 'backgroundColor'),
        centreOff: Math.abs((ink.left + ink.width / 2) - (R(lab).left + R(lab).width / 2)),
        font: getComputedStyle(lab).fontFamily,
        selLabel: getComputedStyle(sel.querySelector('.vk-thumb__label')).backgroundColor, accent: tok('--accent', 'backgroundColor'),
      };
    });
    ok(m.per === 7, `${app}: seven tiles a line in a 222px run (got ${m.per})`);
    ok(m.widths.length === 1 && m.widths[0] === 30, `${app}: every tile is 30px wide (got ${m.widths})`);
    ok(m.gapX === 2 && m.gapY === 2, `${app}: 2px between tiles (got ${m.gapX} / ${m.gapY})`);
    ok(m.overflowX <= 0, `${app}: nothing runs past the grid (${m.overflowX})`);
    ok(m.pics.length === 1 && m.pics[0] === '30x30', `${app}: every picture is a 30px square (got ${m.pics})`);
    ok(m.picBg === m.bg3, `${app}: the picture rests on --bg-3 (got ${m.picBg})`);
    ok(m.xBg === m.bg1 && /svg/.test(m.xMask), `${app}: an empty cell draws the shared X`);
    ok(m.centreOff <= 0.6, `${app}: the character is centred under its picture (off by ${m.centreOff.toFixed(2)}px)`);
    ok(/JetBrains Mono/.test(m.font.split(',')[0]), `${app}: the label is the mono face (got ${m.font})`);
    ok(m.selLabel === m.accent, `${app}: the selected tile's label is the solid app colour`);
    // accented capitals and descenders are whole: the label clipped (as shipped) paints the same pixels as the label left unclipped
    for (const ch of ['É', 'Å', 'g', 'p', 'y']) {
      const lab = p.locator('.vk-tilegrid--char .vk-thumb__label', { hasText: new RegExp('^' + ch + '$') }).first();
      const box = await lab.boundingBox(), clip = { x: box.x, y: box.y - 4, width: box.width, height: box.height + 8 };
      const a = await p.screenshot({ clip });
      await lab.evaluate((e) => { e.style.overflow = 'visible'; });
      const z = await p.screenshot({ clip });
      await lab.evaluate((e) => { e.style.overflow = ''; });
      ok(a.equals(z), `${app}: "${ch}" is not cut by the label`);
    }
    // the keyboard ring is drawn inside the tile, so a 2px gap or a scroll area cannot cut it
    await p.keyboard.press('Tab'); await p.waitForTimeout(60);
    const f = await p.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e, '::after'), d = document.createElement('div'); d.style.color = 'var(--accent)'; document.body.append(d); const acc = getComputedStyle(d).color; d.remove(); return { sel: e.classList.contains('is-selected'), shown: cs.display !== 'none', w: parseFloat(cs.borderLeftWidth), style: cs.borderLeftStyle, colour: cs.borderLeftColor === acc, outline: getComputedStyle(e).outlineStyle, n: document.querySelectorAll('.vk-tilegrid--char [tabindex="0"]').length }; });
    ok(f.sel && f.n === 1, `${app}: Tab lands on the picked tile, the grid's one Tab stop`);
    ok(f.shown && f.style === 'solid' && f.w === 2 && f.colour && f.outline === 'none', `${app}: the focus ring is a 2px accent ring inside the tile, no outer outline (${JSON.stringify(f)})`);
    // and it is really painted over the picture: the left edge of the focused picture changes with focus
    const pb = await p.locator('.vk-tilegrid--char .is-selected .vk-thumb__pic').boundingBox();
    const edge = { x: pb.x, y: pb.y + 8, width: 1.5, height: 14 };
    const on = await p.screenshot({ clip: edge });
    await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(60);
    const off = await p.screenshot({ clip: edge });
    ok(!on.equals(off), `${app}: the ring shows over the picture`);
  }
  await p.close(); return bad;
}

let n = 0;
const good = await measure(css);
assert.deepEqual(good, [], good.join('\n')); n++;
const mut = (from, to) => { assert.ok(css.includes(from), 'mutation changed nothing: ' + from); return css.split(from).join(to); };
const RING = '.vk-tilegrid--char .vk-thumb:focus-visible::after{display:block;opacity:1;mix-blend-mode:normal;background:none;border:var(--stroke) solid var(--accent);z-index:2;}';
for (const [name, c] of [
  ['the fixed 30px columns removed', mut('.vk-tilegrid--char{grid-template-columns:repeat(auto-fill,30px);gap:2px;justify-content:start;}', '')],
  ['the picture rule removed', mut('.vk-tilegrid--char .vk-thumb__pic{height:30px;background:var(--bg-3);overflow:hidden;}', '')],
  ['the label rule removed', mut('.vk-tilegrid--char .vk-thumb__label{text-align:center;padding:4px 0;font-family:var(--mono);}', '')],
  ['the label padded too little for accents', mut('.vk-tilegrid--char .vk-thumb__label{text-align:center;padding:4px 0;', '.vk-tilegrid--char .vk-thumb__label{text-align:center;padding:1px 0;')],
  ['the inside focus ring removed', mut(RING, '')],
  ['the ring drawn as an inside outline (hidden under the picture)', mut('.vk-tilegrid--char .vk-thumb:focus-visible{outline:none;}', '.vk-tilegrid--char .vk-thumb:focus-visible{outline-offset:-2px;}').split(RING).join('')],
]) {
  const bad = await measure(c);
  assert.ok(bad.length > 0, 'mutant survived: ' + name); n++;
  console.log('  caught: ' + name + ' → ' + bad[0]);
}
await b.close();
console.log(`char-grid: the specimen's grid passes in two app themes, and ${n - 1} mutants each fail a check`);
