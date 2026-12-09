// node test/pick-tiles.test.mjs [shot.png]: the choice tiles (v0.41.227, `.vk-picks` / `.vk-pick`), measured in a real browser (Edge) from
// dist/app.css with the repo's own fonts, on the specimen entry's own markup: columns, equal heights, names inside their tiles, the picked,
// hover, disabled, focus and in-a-dialog looks, the 16px icon above each name (v0.41.228) and a group with none (the unavailable tile's focus ring from painted pixels), and the contrast of the words on each ground. Mutants: each rule removed or weakened in the
// CSS text must make a check fail for its reason ("mutation changed nothing" is thrown, so a stale anchor cannot pass).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import panels from '../specimen/catalogue/panels.mjs';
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
const entry = panels.entries.find((e) => e.name === 'Choice tiles');
assert.ok(entry, 'the specimen has the Choice tiles entry');
const grid = entry.html.slice(entry.html.indexOf('<div class="vk-picks"'), -'</div>'.length);
const plainGrid = grid.replace(/<span class="vk-pick__ic"[\s\S]*?<\/span>/g, '');
assert.ok(plainGrid !== grid && !plainGrid.includes('vk-pick__ic'), 'the entry carries an icon on each tile');
const attr14 = grid.replace(/(<svg[^>]*?) width="16" height="16"/g, '$1 width="14" height="14"'); // menuIconSvg's own default size
assert.ok(attr14 !== grid && !attr14.includes('width="16"'), 'the attr-14 case has 14px svg attributes');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1);font-family:var(--sans)">
<div id="panel" style="width:236px">${grid}</div>
<div id="plain" style="width:236px;margin-top:12px">${plainGrid}</div>
<div id="attr14" style="width:236px;margin-top:12px">${attr14}</div>
<div class="vk-modal" style="animation:none;margin-top:20px;width:340px"><div id="dlg" style="padding:12px 18px">${grid}</div></div>`;
const file = join(tmpdir(), 'v3ktr-pick-tiles-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });

async function measure(c, shot) {
  const p = await b.newPage({ viewport: { width: 420, height: 720 }, deviceScaleFactor: 2 }); const bad = [];
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href);
    await p.evaluate(() => Promise.all([document.fonts.load('700 11px "JetBrains Mono"'), document.fonts.load('10px Manrope')])); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(80);
    ok(await p.evaluate(() => ['JetBrains Mono', 'Manrope'].every((fam) => [...document.fonts].some((x) => x.family.replace(/['"]/g, '') === fam && x.status === 'loaded'))), `${app}: the repo's own fonts are loaded`);
    // what a tile shows now: its ground, and the contrast of its name and note on that ground
    const look = (sel) => p.evaluate((s) => {
      const t = document.querySelector(s), cv = document.createElement('canvas'); cv.width = cv.height = 1;
      const g = cv.getContext('2d', { willReadFrequently: true });
      const rgb = (v) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = v; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = (c) => { const [r, gr, bl] = c.map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gr + 0.0722 * bl; };
      const bg = rgb(getComputedStyle(t).backgroundColor);
      const on = (e) => { const a = lum(rgb(getComputedStyle(e).color)), z = lum(bg); return Math.round(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)) * 100) / 100; };
      const tok = (v) => { const d = document.createElement('div'); d.style.color = `var(${v})`; document.body.append(d); const o = rgb(getComputedStyle(d).color).join(); d.remove(); return o; };
      return { bg: bg.join(), name: on(t.querySelector('.vk-pick__name')), note: on(t.querySelector('.vk-pick__note')), noteIsWhite: rgb(getComputedStyle(t.querySelector('.vk-pick__note')).color).join() === tok('--tx-0'), ic: on(t.querySelector('.vk-pick__ic')), icIsWhite: rgb(getComputedStyle(t.querySelector('.vk-pick__ic')).color).join() === tok('--tx-0'),
        bg2: tok('--bg-2'), bg3: tok('--bg-3'), opacity: getComputedStyle(t).opacity, cursor: getComputedStyle(t).cursor };
    }, sel);
    const shape = (root = '#panel') => p.evaluate((root) => {
      const tiles = [...document.querySelectorAll(root + ' .vk-pick')], R = (e) => e.getBoundingClientRect(), g = document.querySelector(root + ' .vk-picks');
      const lines = {}; for (const t of tiles) (lines[Math.round(R(t).top)] ||= []).push(t);
      return { per: Object.values(lines).map((l) => l.length), uneven: Object.values(lines).filter((l) => new Set(l.map((t) => Math.round(R(t).height))).size > 1).length,
        widths: [...new Set(tiles.map((t) => Math.round(R(t).width)))], gap: Math.round((R(tiles[1]).left - R(tiles[0]).right) * 10) / 10, overflow: g.scrollWidth - g.clientWidth,
        room: Math.min(...tiles.map((t) => { const r = document.createRange(); r.selectNodeContents(t.querySelector('.vk-pick__name')); return R(t).right - r.getBoundingClientRect().right; })),
        cut: tiles.filter((t) => { const n = t.querySelector('.vk-pick__name'); return n.scrollWidth > n.clientWidth; }).length,
        top: [...new Set(tiles.map((t) => Math.round(R(t.querySelector('.vk-pick__name')).top - R(t).top)))], h: Math.round(R(tiles[0]).height),
        ic: [...new Set(tiles.map((t) => { const i = t.querySelector('.vk-pick__ic'); if (!i) return 'none'; const a = R(i), r = R(t); return [Math.round(a.top - r.top), Math.round(a.left - r.left), Math.round(a.width), Math.round(a.height)].join(); }))],
        left: [...new Set(tiles.map((t) => Math.round(R(t.querySelector('.vk-pick__name')).left - R(t).left)))], noteLines: Math.max(...tiles.map((t) => Math.round(R(t.querySelector('.vk-pick__note')).height / 13.5))) };
    }, root);
    const s = await shape();
    ok(s.per.join() === '3,3,3', `${app}: three tiles a line in a 236px column (got ${s.per})`);
    ok(s.widths.length === 1 && s.gap === 3 && s.overflow <= 0, `${app}: equal widths, 3px apart, nothing sideways (${JSON.stringify(s)})`);
    ok(s.uneven === 0, `${app}: tiles in a line are the same height`);
    ok(s.ic.join(';') === '9,9,16,16', `${app}: every icon is 16px, 9px in from the top and left of its tile (got ${s.ic})`);
    ok(s.top.length === 1 && s.top[0] === 31, `${app}: every name starts 6px under its icon (got ${s.top})`);
    const svgs = (root) => p.evaluate((r) => [...new Set([...document.querySelectorAll(r + ' .vk-pick__ic svg')].map((e) => { const b = e.getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); }))].join(), root);
    ok(await svgs('#panel') === '16x16' && await svgs('#dlg') === '16x16', `${app}: the drawing inside the icon is 16 x 16 (${await svgs('#panel')}, ${await svgs('#dlg')})`);
    ok(await svgs('#attr14') === '16x16', `${app}: a drawing whose own width and height say 14 is still drawn 16 x 16 (${await svgs('#attr14')})`);
    const sp = await shape('#plain');
    ok(sp.ic.join() === 'none' && sp.top.join() === '9' && sp.uneven === 0 && s.h - sp.h === 22 && sp.per.join() === '3,3,3', `${app}: a group with no icons is as it was: names at the top, equal heights, an icon costs 22px (${JSON.stringify({ ic: sp.ic, top: sp.top, uneven: sp.uneven, per: sp.per, h: [s.h, sp.h] })})`);
    ok(s.cut === 0 && s.room >= 6 && s.left.join() === '9', `${app}: every name is whole, 9px in at the left and 6px or more clear at the right (least room ${s.room.toFixed(1)}px, left ${s.left}, cut ${s.cut})`);
    ok(s.noteLines <= 3, `${app}: no note takes more than three lines (${s.noteLines})`);
    for (const [where, rest] of [['#panel', 'bg2'], ['#dlg', 'bg3']]) {
      const q = (i) => `${where} .vk-pick:nth-child(${i})`;
      const plain = await look(q(2)), picked = await look(q(1)), off = await look(q(9));
      ok(plain.bg === plain[rest], `${app} ${where}: a tile rests on --bg-${rest.slice(2)} (got ${plain.bg})`);
      ok(picked.bg !== plain.bg && picked.noteIsWhite, `${app} ${where}: the picked tile wears the selected look, its note white (${JSON.stringify(picked)})`);
      ok(plain.name >= 4.5 && plain.note >= 4.5 && picked.name >= 4.5 && picked.note >= 4.5, `${app} ${where}: the words read at rest and picked (${[plain.name, plain.note, picked.name, picked.note]})`);
      ok(plain.ic >= 3 && picked.ic >= 3 && picked.icIsWhite && !plain.icIsWhite, `${app} ${where}: the icon reads at rest (3:1 or more) and goes white when picked (${[plain.ic, picked.ic, picked.icIsWhite, plain.icIsWhite]})`);
      ok(off.opacity === '0.38' && off.cursor === 'not-allowed', `${app} ${where}: a disabled tile is dimmed with the not-allowed pointer (${off.opacity}, ${off.cursor})`);
      const over = async (i) => { await p.hover(q(i), { force: true }); const l = await look(q(i)); await p.mouse.move(415, 715); return l; };
      const h = await over(2), hp = await over(1), ho = await over(9);
      ok(h.ic >= 3, `${app} ${where}: the icon reads under the pointer (${h.ic})`);
      ok(h.bg !== plain.bg && h.bg !== picked.bg, `${app} ${where}: a plain tile lights under the pointer (${h.bg})`);
      ok(h.name >= 4.5 && h.note >= 4.5, `${app} ${where}: the words read under the pointer (${[h.name, h.note]})`);
      ok(hp.bg === picked.bg, `${app} ${where}: the picked tile keeps its look under the pointer (${hp.bg} / ${picked.bg})`);
      ok(ho.bg === off.bg, `${app} ${where}: a disabled tile does not light up (${ho.bg} / ${off.bg})`);
    }
    await p.keyboard.press('Tab'); await p.waitForTimeout(40);
    const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { picked: e.getAttribute('aria-checked'), style: s.outlineStyle, w: parseFloat(s.outlineWidth), off: parseFloat(s.outlineOffset) }; });
    ok(f.picked === 'true' && f.style === 'solid' && f.w >= 2 && f.off === -2, `${app}: Tab lands on the picked tile with a ring inside it (${JSON.stringify(f)})`);
    // the arrows also reach the unavailable tile: its ring must be as plain as any other (painted pixels: the ring, the tile just inside it, the ground just outside)
    for (const where of ['#panel', '#dlg']) {
      const sel = `${where} .vk-pick:nth-child(9)`;
      await p.locator(sel).focus(); await p.waitForTimeout(40);
      const box = await p.locator(sel).boundingBox();
      const png = await p.screenshot({ clip: { x: box.x - 3, y: box.y - 3, width: box.width + 6, height: box.height + 6 } });
      const r = await p.evaluate(async ({ src, s }) => {
        const img = new Image(); img.src = src; await img.decode(); const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
        const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const y = Math.round(img.height / 2);
        const lum = (x) => { const [a, b, c] = [...g.getImageData(x, y, 1, 1).data].slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a + 0.7152 * b + 0.0722 * c; };
        const vs = (a, b) => Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100;
        const ring = lum(8), t = document.querySelector(s);
        return { inside: vs(ring, lum(16)), outside: vs(ring, lum(2)), seen: t.matches(':focus-visible'), words: [...t.children].map((c) => getComputedStyle(c).opacity).join() };
      }, { src: 'data:image/png;base64,' + png.toString('base64'), s: sel });
      ok(r.seen && r.inside >= 3 && r.outside >= 3, `${app} ${where}: the ring on an unavailable tile is plain to see (${JSON.stringify(r)})`);
      ok(r.words === '0.38,0.38,0.38', `${app} ${where}: its words stay dimmed under the ring (${r.words})`);
      await p.evaluate(() => document.activeElement.blur());
    }
    if (shot && app === 'inceptor') { await p.evaluate(() => document.activeElement.blur()); await p.screenshot({ path: shot }); }
    // 313px is four tiles at exactly 76px, the narrowest a tile can be
    await p.evaluate(() => { document.getElementById('panel').style.width = '313px'; });
    const t4 = await shape();
    ok(t4.per[0] === 4 && t4.widths.join() === '76' && t4.cut === 0, `${app}: a nine-letter name is whole in the narrowest tile (${t4.per}, widths ${t4.widths}, cut ${t4.cut})`);
    await p.evaluate(() => { document.getElementById('panel').style.width = '180px'; });
    const n = await shape();
    ok(n.per[0] === 2 && n.cut === 0 && n.overflow <= 0, `${app}: a narrow panel takes two a line, names whole (${n.per}, cut ${n.cut})`);
  }
  await p.close(); return bad;
}

let n = 0;
const good = await measure(css, process.argv[2]);
assert.deepEqual(good, [], good.join('\n')); n++;
const mut = (from, to) => { assert.ok(css.includes(from), 'mutation changed nothing: ' + from); return css.split(from).join(to); };
const MUTANTS = [
  ['no grid', mut('.vk-picks{display:grid;', '.vk-picks{'), /three tiles a line/],
  ['tiles too wide for three', mut('minmax(var(--pick-min,76px),1fr)', 'minmax(var(--pick-min,96px),1fr)'), /three tiles a line/],
  ['content centred in the tile', mut('flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:3px;min-width:0;', 'flex-direction:column;align-items:flex-start;justify-content:center;gap:3px;min-width:0;'), /every icon is 16px/],
  ['names tracked too wide', mut('letter-spacing:0;text-transform:uppercase;color:var(--tx-0);', 'letter-spacing:0.06em;text-transform:uppercase;color:var(--tx-0);'), /every name is whole/],
  ['9px of padding at both sides', mut('padding:9px 6px 8px 9px;border:0;border-radius:0;background:var(--pick-bg);', 'padding:9px 9px 8px;border:0;border-radius:0;background:var(--pick-bg);'), /narrowest tile/],
  ['a hover that leaves the note grey', mut('.vk-pick:where(:not(:disabled,[aria-disabled="true"],[aria-checked="true"])):hover .vk-pick__note{color:var(--tx-1);}', ''), /words read under the pointer/],
  ['a grey note', mut('.vk-pick__note{font-size:10px;line-height:1.35;color:var(--tx-2-hi);}', '.vk-pick__note{font-size:10px;line-height:1.35;color:var(--bg-3);}'), /words read at rest/],
  ['no step up in a dialog', mut('.vk-modal .vk-pick{--pick-bg:var(--bg-3);}', ''), /rests on --bg-3/],
  ['no selected look', mut('.vk-pick[aria-checked="true"]{background:color-mix(in srgb,var(--accent) var(--tint-sel),var(--bg-2));}', ''), /selected look/],
  ['a grey note on the picked tile', mut('.vk-pick[aria-checked="true"] .vk-pick__note{color:var(--tx-0);}', ''), /selected look, its note white/],
  ['hover takes the selected look away', mut('.vk-pick:where(:not(:disabled,[aria-disabled="true"],[aria-checked="true"])):hover', '.vk-modal .vk-pick:hover,.vk-pick:hover'), /keeps its look under the pointer/],
  ['no hover', mut('.vk-pick:where(:not(:disabled,[aria-disabled="true"],[aria-checked="true"])):hover{', '.vk-pick-none:hover{'), /lights under the pointer/],
  ['a disabled tile that lights', mut('.vk-pick:where(:not(:disabled,[aria-disabled="true"],[aria-checked="true"])):hover', '.vk-pick:where(:not([aria-checked="true"])):hover'), /does not light up/],
  ['disabled not dimmed', mut('.vk-pick:disabled,.vk-pick[aria-disabled="true"]{opacity:.38;cursor:not-allowed;}', ''), /disabled tile is dimmed/],
  ['an unavailable tile that dims its own ring', mut('.vk-pick[aria-disabled="true"]:focus-visible{opacity:1;}', ''), /ring on an unavailable tile/],
  ['words at full strength on a focused unavailable tile', mut('.vk-pick[aria-disabled="true"]:focus-visible>*{opacity:.38;}', ''), /words stay dimmed/],
  ['a drawing of 20px inside the icon', mut('.vk-pick__ic svg{display:block;width:16px;height:16px;}', '.vk-pick__ic svg{display:block;width:20px;height:20px;}'), /drawing inside the icon is 16 x 16/],
  ['no size on the drawing inside the icon', mut('.vk-pick__ic svg{display:block;width:16px;height:16px;}', '.vk-pick__ic svg{display:block;}'), /own width and height say 14/],
  ['an icon of 18px', mut('.vk-pick__ic{display:block;flex:none;width:16px;height:16px;', '.vk-pick__ic{display:block;flex:none;width:18px;height:18px;'), /icon is 16px/],
  ['no room under the icon', mut('margin-bottom:3px;color:var(--tx-1);}', 'color:var(--tx-1);}'), /6px under its icon/],
  ['a dim icon', mut('margin-bottom:3px;color:var(--tx-1);}', 'margin-bottom:3px;color:var(--bg-4);}'), /icon reads at rest/],
  ['an icon that stays grey when picked', mut('.vk-pick[aria-checked="true"] .vk-pick__ic{color:var(--tx-0);}', ''), /goes white when picked/],
  ['the ring outside the tile', mut('.vk-pick:focus-visible{outline:var(--focus-ring);outline-offset:-2px;}', ''), /ring inside it/],
];
for (const [name, c, why] of MUTANTS) {
  const seen = await measure(c);
  assert.ok(seen.some((m) => why.test(m)), `planted break "${name}" is caught for its own reason (got: ${seen.slice(0, 3).join(' | ') || 'nothing'})`); n++;
}
await b.close();
console.log(`pick-tiles: ${n} checks passed, ${MUTANTS.length} of them planted breaks`);
