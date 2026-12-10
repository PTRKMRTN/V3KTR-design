// node test/folder-panel.test.mjs: the folder panel's styles (v0.41.235; AGENTS.md "Folder panel"): app/asset-browser.css drawn with the REAL tokens and bundle, using the specimen's own markup.
// Every check also runs against deliberate MUTANTS of the CSS (a rule removed or changed): each must fail at least one check, so a test that cannot fail cannot pass quietly.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire('E:/00 CLAUDE APPS/V3KTR-kompositor/package.json')('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
// normalised: a checkout with CRLF line endings must read the same text as one with LF (the mutant anchors below use \n)
const css = (readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'themes/themes.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8')).replace(/\r\n/g, '\n');
assert.ok(css.includes('.vk-ab--compact'), 'dist/app.css carries the folder panel (run node scripts/build-dist.mjs)');
const cat = (await import(pathToFileURL(ROOT + 'specimen/catalogue/asset-browser.mjs').href)).default;
const entry = Object.values(cat).find(Array.isArray).find((e) => e.name.startsWith('Folder panel: folders on the left'));
assert.ok(entry, 'the specimen has the folder panel entry');
// a cut name must be readable: every folder button and file tile has a tip with a second line (a tip that only repeats the printed name never opens, interactions/help.js)
const tipped = entry.html.match(/<button[^>]*class="(?:vk-ab__folder|vk-thumb )[^>]*>/g);
assert.ok(tipped.length >= 19 && tipped.every((t) => / data-tip="[^"]+" data-tip-desc="[^"]+"/.test(t)), 'every folder and file has a tip and a description');
const LONG = 'A folder with a name far too long for its row 2026';
// the specimen's panel, with one folder name and one file name made far too long
const markup = entry.html.replaceAll('Brand photos 2026', LONG).replaceAll('>cream-fine-01.jpg<', '>a-file-name-so-long-that-it-would-push-its-column-wide-if-it-could-01.jpg<');
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const file = join(tmpdir(), 'v3ktr-folder-panel-' + process.pid + '.html');
const html = (c, w, extra) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="processor" style="margin:0;background:var(--bg-1);font-family:var(--sans)"><div style="width:${w}px">${markup}</div>${extra}`;
const b = await chromium.launch({ channel: 'msedge' });

async function checks(c) {
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const load = async (w, extra = '') => {
    writeFileSync(file, html(c, w, extra));
    await p.goto(pathToFileURL(file).href);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  };
  const bad = [];
  const ok = (cond, what) => { if (!cond) bad.push(what); };
  try {
    await load(1318, '<div class="vk-ab vk-ab--compact" id="tall" style="--ab-h:500px"></div>');
    const g = await p.evaluate(() => {
      const q = (s, el = document) => el.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
      const r = (e) => e.getBoundingClientRect(), cs = (e, ps) => getComputedStyle(e, ps);
      const token = (name) => { const i = document.createElement('i'); i.style.color = `var(${name})`; document.body.append(i); const v = cs(i).color; i.remove(); return v; };
      const panel = q('.vk-ab--compact'), rows = all('.vk-ab__filters .vk-row'), tiles = all('.vk-ab__grid .vk-thumb');
      const head = q('.vk-ab__search'), picked = q('.vk-thumb.is-selected'), empty = q('.vk-thumb__pic.is-empty');
      const label = q('.vk-row__label', rows[1]);
      return {
        h: r(panel).height, tall: r(document.getElementById('tall')).height,
        col: r(q('.vk-ab__filters')).width, row: [r(rows[0]).width, r(rows[0]).height],
        headMargins: [r(q('.vk-ab__filters .vk-sec-head')).top - r(panel).top, r(rows[0]).top - r(q('.vk-ab__filters .vk-sec-head')).bottom],
        headH: r(head).height, gap: r(q('.vk-ab__q', head)).left - r(q('.vk-ab__sum', head)).right,
        size: [r(q('.vk-ab__size')).width, cs(q('.vk-ab__size')).marginTop], search: r(q('.vk-ab__q')).width,
        cut: [label.scrollWidth > label.clientWidth, cs(label).textOverflow, r(q('.vk-row__note', rows[1])).right <= r(q('.vk-row__ctl', rows[1])).left, r(q('.vk-row__ctl', rows[1])).right <= r(rows[1]).right],
        ctl: [r(q('.vk-row__ctl', rows[0])).width, r(q('.vk-row__ctl', rows[0])).height, cs(q('.vk-row__ctl', rows[0])).borderTopWidth, cs(q('.vk-row__ctl', rows[0])).backgroundColor],
        ctlOpacity: rows.map((x) => cs(q('.vk-row__ctl', x)).opacity),
        folderBtn: [cs(q('.vk-ab__folder')).borderTopWidth, cs(q('.vk-ab__folder')).backgroundColor, r(q('.vk-ab__folder', rows[0])).height],
        add: r(q('.vk-ab__add')).top - r(rows[2]).bottom, hint: r(q('.vk-hint')).top - r(q('.vk-ab__add')).bottom,
        pics: tiles.map((t) => [Math.round(r(q('.vk-thumb__pic', t)).width), Math.round(r(q('.vk-thumb__pic', t)).height)]),
        widths: tiles.map((t) => Math.round(r(t).width)),
        picGround: cs(q('.vk-thumb__pic', tiles[1])).backgroundColor, bg2: token('--bg-2'),
        fit: cs(q('img', tiles[1])).objectFit,
        picked: [cs(q('.vk-thumb__pic', picked), '::after').display, cs(q('.vk-thumb__label', picked)).backgroundColor, cs(q('.vk-thumb__chk', picked)).display], accent: token('--accent'),
        empty: [cs(empty, '::before').content, Math.round(r(empty).width), Math.round(r(empty).height)],
        group: r(q('.vk-ab__group')).left + parseFloat(cs(q('.vk-ab__group')).paddingLeft) - r(tiles[0]).left,
        noteRest: cs(q('.vk-row__note', rows[2])).color, tx2: token('--tx-2-hi'), tx1: token('--tx-1'), bg0: token('--bg-0'),
      };
    });
    ok(g.h === 348 && g.tall === 500, 'the compact panel is 348px high and --ab-h changes it: ' + g.h + ' ' + g.tall);
    ok(g.col === 272 && g.row[0] === 228 && g.row[1] === 26, 'folder column 272px, rows 228 x 26: ' + g.col + ' ' + g.row);
    ok(g.headMargins[0] === 22 && g.headMargins[1] <= 18, 'the folders head sits at the frame inset, rows follow it: ' + g.headMargins);
    ok(g.headH === 26 && g.gap > 100, 'the head is one line with the tools at the right: ' + g.headH + ' ' + g.gap);
    ok(g.size[0] === 200 && g.size[1] === '0px' && g.search === 190, 'size slider 200px with no margin, search 190px: ' + g.size + ' ' + g.search);
    ok(g.cut[0] && g.cut[1] === 'ellipsis' && g.cut[2] && g.cut[3], 'a long folder name is cut; count and x stay in the row: ' + g.cut);
    ok(g.ctl[0] === 22 && g.ctl[1] === 22 && g.ctl[2] === '0px' && g.ctl[3] === 'rgba(0, 0, 0, 0)', 'the x is a bare 22px button: ' + g.ctl);
    ok(g.ctlOpacity.join() === '1,0,0', 'at rest only the picked folder shows its x: ' + g.ctlOpacity);
    ok(g.folderBtn[0] === '0px' && g.folderBtn[1] === 'rgba(0, 0, 0, 0)' && g.folderBtn[2] === 26, 'the folder button has no box of its own and fills the row: ' + g.folderBtn);
    ok(g.add >= 8 && g.add <= 14 && g.hint >= 20 && g.hint <= 24, 'Add folder under the rows, the hint 22px under it: ' + g.add + ' ' + g.hint);
    ok(g.pics.every(([w, h]) => Math.abs(w - h) <= 1), 'every tile is square, whatever the file\'s shape: ' + JSON.stringify(g.pics.slice(0, 4)));
    ok(new Set(g.widths).size <= 2 && Math.max(...g.widths) - Math.min(...g.widths) <= 1, 'a long file name does not widen its tile: ' + g.widths.slice(0, 4));
    ok(g.picGround === g.bg2 && g.fit === 'contain', 'a file shows whole, on --bg-2: ' + g.picGround + ' ' + g.fit);
    ok(g.picked[0] === 'none' && g.picked[1] === g.accent && g.picked[2] === 'grid', 'a picked picture is not tinted; solid name and tick: ' + g.picked);
    ok(g.empty[0] !== 'none' && g.empty[1] === g.empty[2], 'a waiting tile shows the X in a square: ' + g.empty);
    ok(Math.abs(g.group) < 1, 'the group label lines up with the tiles: ' + g.group);
    ok(g.noteRest === g.tx2, 'a folder note is quiet at rest: ' + g.noteRest);

    // the pointer on a folder row: its x shows, its note brightens, nothing moves
    const row = p.locator('.vk-ab__filters .vk-row').nth(2);
    const before = await row.locator('.vk-row__note').boundingBox();
    await row.hover();
    const hover = await row.evaluate((x) => [getComputedStyle(x.querySelector('.vk-row__ctl')).opacity, getComputedStyle(x.querySelector('.vk-row__note')).color]);
    const after = await row.locator('.vk-row__note').boundingBox();
    ok(hover[0] === '1' && hover[1] === g.tx1 && before.x === after.x, 'hover: the x shows, the note brightens, nothing moves: ' + hover);
    await row.locator('.vk-row__ctl').hover();
    const onX = await row.locator('.vk-row__ctl').evaluate((x) => getComputedStyle(x).backgroundColor);
    ok(onX !== 'rgba(0, 0, 0, 0)', 'the x tints under the pointer, like every row control: ' + onX);
    await p.mouse.move(1390, 890);

    // the keyboard: a folder button rings inside its row and shows the x; a tile rings inside, over its picture
    await p.locator('.vk-ab__folder').nth(1).focus();
    await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Tab');
    const kf = await p.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return [e.className, s.outlineStyle, s.outlineOffset, getComputedStyle(e.parentElement.querySelector('.vk-row__ctl')).opacity]; });
    ok(kf[0] === 'vk-ab__folder' && kf[1] === 'solid' && kf[2] === '-2px' && kf[3] === '1', 'a focused folder rings inside and shows its x: ' + kf);
    await p.locator('.vk-ab__size').focus();
    for (let i = 0; i < 3; i++) await p.keyboard.press('Tab');
    const kt = await p.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e, '::after'); return [e.classList.contains('vk-thumb'), getComputedStyle(e).outlineStyle, s.display, s.borderTopColor, s.outlineStyle, s.outlineOffset, s.position, s.zIndex, s.mixBlendMode, s.backgroundColor]; });
    ok(kt[0] && kt[1] === 'none' && kt[2] === 'block' && kt[3] === g.bg0 && kt[4] === 'solid' && kt[5] === '-2px' && kt[6] === 'absolute' && kt[7] === '3' && kt[8] === 'normal' && kt[9] === 'rgba(0, 0, 0, 0)', 'a focused tile rings inside, over its picture: ' + kt);

    // a narrow window: the head wraps inside the panel
    await load(900);
    const n = await p.evaluate(() => { const h = document.querySelector('.vk-ab__search'), m = document.querySelector('.vk-ab__main').getBoundingClientRect(); return [h.getBoundingClientRect().height, [...h.children].every((c) => { const r = c.getBoundingClientRect(); return r.right <= m.right - 21 && r.left >= m.left + 21; })]; });
    ok(n[0] > 26 && n[1], 'narrow: the head wraps and nothing leaves the panel: ' + n);
  } finally { await p.close(); }
  return bad;
}

let failed = 0;
const real = await checks(css);
if (real.length) { failed++; console.log('FAIL real css'); for (const f of real) console.log('  ' + f); } else console.log('PASS real css');

const MUTANTS = [
  ['no compact size', '.vk-ab--compact{--ab-fw:272px;height:var(--ab-h,348px);}', ''],
  ['folders head keeps the browser margin', '.vk-ab__filters .vk-scroll > .vk-sec-head{margin:0 0 var(--sec-head-gap);}', ''],
  ['folder button keeps the browser box', 'min-width:0;display:flex;align-items:center;gap:8px;margin:0;padding:0;border:0;background:transparent;', 'min-width:0;display:flex;align-items:center;gap:8px;'],
  ['folder ring outside', '.vk-ab__folder:focus-visible{outline:var(--focus-ring);outline-offset:-2px;}', ''],
  ['long folder name not cut', '.vk-ab__folder .vk-row__label{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:inherit;}', ''],
  ['note stays dim on hover', '.vk-row:has(> .vk-ab__folder):hover .vk-row__note,.vk-row.is-hover:has(> .vk-ab__folder) .vk-row__note{color:var(--tx-1);}', ''],
  ['x keeps the browser box', ':where(.vk-row:has(> .vk-ab__folder)) > button.vk-row__ctl{flex:none;display:grid;', '.nothing{flex:none;display:grid;'],
  ['x loses the row hover tint', ':where(.vk-row:has(> .vk-ab__folder)) > button.vk-row__ctl{', '.vk-row.vk-row.vk-row > button.vk-row__ctl{'],
  ['x always shows', '> button.vk-row__ctl{opacity:0;}', '> button.vk-row__ctl{opacity:1;}'],
  ['x hidden from the keyboard', ':not(.is-selected):not(:focus-within) > button.vk-row__ctl', ':not(.is-selected) > button.vk-row__ctl'],
  ['Add folder against the rows', '.vk-ab__add{margin-top:8px;}', ''],
  ['hint keeps the browser margin', '.vk-ab__add ~ .vk-hint{margin:var(--sub-head-gap) 0 0;}', ''],
  ['head does not wrap', '.vk-ab--compact .vk-ab__search{flex-wrap:wrap;min-height:var(--row-h);}', ''],
  ['tools not at the right', '.vk-ab--compact .vk-ab__q{flex:0 1 190px;margin-left:auto;}', '.vk-ab--compact .vk-ab__q{flex:0 1 190px;}'],
  ['slider keeps its margin', '.vk-ab__size{flex:0 1 200px;min-width:140px;margin:0;}', ''],
  ['group label indented', '.vk-ab__grid > .vk-ab__group{padding:0 0 6px;}', ''],
  ['no ground behind a file', '.vk-ab__grid .vk-thumb__pic{background:var(--bg-2);overflow:hidden;}', ''],
  ['a portrait file stretches its tile', '.vk-ab__grid .vk-thumb__pic{background:var(--bg-2);overflow:hidden;}', '.vk-ab__grid .vk-thumb__pic{background:var(--bg-2);}'],
  ['tile ring outside', '.vk-ab__grid .vk-thumb:focus-visible{outline:none;}', ''],
  ['no inside ring', ".vk-ab__grid .vk-thumb:focus-visible::after{content:'';display:block;", ".nothing::after{content:'';display:block;"],
];
for (const [name, from, to] of MUTANTS) {
  assert.ok(css.includes(from), 'mutant anchor not found: ' + name);
  const f = await checks(css.replace(from, () => to));
  if (f.length) console.log('PASS mutant caught: ' + name); else { failed++; console.log('FAIL mutant survived: ' + name); }
}
await b.close();
try { unlinkSync(file); } catch {}
console.log(`${MUTANTS.length + 1 - failed} pass, ${failed} fail`);
process.exit(failed ? 1 : 0);
