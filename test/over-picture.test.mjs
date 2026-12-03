// node test/over-picture.test.mjs: controls over the picture (v0.41.213). A .vk-btn--float that cannot act keeps a solid fill and dims only what is on it (one that
// is also on keeps the accent fill); a value tile button (.vk-vtools__t--val) is ringed on keyboard focus only; a tile holding a native select is ringed when the select is (the browser also counts a clicked select). Measured in a real browser (Edge) from dist/app.css with a
// real mouse and keyboard, and from the pixels. A plain disabled .vk-btn stays at .38. Whole controls folded into a tile fly-out keep their own height, tops aligned. Mutants: each rule undone must make a check fail.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const css = (readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'themes/themes.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8')).replace(/\r\n/g, '\n');
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const ICON = '<span class="vk-menu-ic"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M12 4v16"/></svg></span>';
const btn = (id, extra, cls = 'vk-btn vk-btn--ic vk-btn--float') => `<button type="button" id="${id}" class="${cls}" style="margin:6px" ${extra}>${ICON}Snap</button>`;
const OFF = { aria: 'aria-disabled="true"', native: 'disabled', cls: 'data-x' };
const bar = (p, on) => Object.entries(OFF).map(([k, a]) => btn(`${p}-${k}`, on + a, 'vk-btn vk-btn--ic vk-btn--float' + (k === 'cls' ? ' is-disabled' : ''))).join('');
const onForm = (p, cls) => Object.entries(OFF).map(([k, a]) => btn(`${p}-${k}`, a, `vk-btn vk-btn--ic vk-btn--float ${cls}` + (k === 'cls' ? ' is-disabled' : ''))).join('');
const onCls = onForm('oncls', 'is-on'), onPri = onForm('onpri', 'vk-btn--primary');
const body = `<div>${btn('onclslive', '', 'vk-btn vk-btn--ic vk-btn--float is-on')}${onCls}</div><div>${btn('onprilive', '', 'vk-btn vk-btn--ic vk-btn--float vk-btn--primary')}${onPri}</div><div>${btn('live', '')}${bar('off', '')}</div><div>${btn('on', 'aria-pressed="true" ')}${bar('onoff', 'aria-pressed="true" ')}</div><div>${btn('plain', 'aria-disabled="true"', 'vk-btn vk-btn--ic')}</div>
<div style="width:30px"><button type="button" id="before" class="vk-vtools__t">a</button><button type="button" id="val" class="vk-vtools__t vk-vtools__t--val">AUTO</button><label id="wrap" class="vk-vtools__t vk-vtools__t--val">1x<select id="sel" aria-label="Scale"><option>1x</option><option>2x</option></select></label></div>
<div style="position:relative;margin:20px 0 0 200px;width:30px" class="vk-vtools__fly"><button type="button" class="vk-vtools__t vk-vtools__t--val">+2</button><div class="vk-vtools__opts"><div class="vk-vscrub" id="fold-scrub"></div><div class="vk-vtools__fly" id="fold-pick"><button type="button" class="vk-vtools__t vk-vtools__t--val">OPE</button></div><button type="button" class="vk-vtools__o" id="fold-opt">Chord</button></div></div>`;
const file = join(tmpdir(), 'v3ktr-over-picture.html');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}\n*{transition:none!important}</style><body data-app="${app}" style="margin:0;padding:20px;background:#fff;font-family:var(--sans)">${body}`;
let n = 0; const ok = (cond, why) => { assert.ok(cond, why); n++; };
const b = await chromium.launch({ channel: 'msedge' });
const num = (c) => { const m = c.match(/[\d.]+/g).map(Number); return c.startsWith('color(') ? m.slice(0, 3).map((v) => v * 255) : m.slice(0, 3); };
const dist = (a, z) => Math.hypot(...num(a).map((v, i) => v - num(z)[i]));
async function measure(c, app = 'inceptor') {
  const p = await b.newPage({ viewport: { width: 700, height: 400 } });
  writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.ready);
  const look = (id) => p.evaluate((i) => { const e = document.getElementById(i), s = getComputedStyle(e), ic = e.querySelector('svg'); return { color: s.color, bg: s.backgroundColor, opacity: s.opacity, ic: ic ? getComputedStyle(ic).stroke : s.color, outline: s.outlineStyle === 'none' ? 'none' : `${s.outlineStyle} ${s.outlineWidth} ${s.outlineOffset}` }; }, id);
  const pixel = async (id) => { const r = await p.locator('#' + id).boundingBox(); const png = await p.screenshot({ clip: { x: r.x + 3, y: r.y + 3, width: 1, height: 1 } }); return p.evaluate(async (d) => { const i = new Image(); i.src = d; await i.decode(); const k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d'); x.drawImage(i, 0, 0); return `rgb(${[...x.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ')})`; }, 'data:image/png;base64,' + png.toString('base64')); };
  const bad = [];
  const away = () => p.mouse.move(690, 390);
  await away();
  const live = await look('live'), on = await look('on'), liveBg = await pixel('live'), onBg = await pixel('on');
  const onC = await look('onclslive'), onCBg = await pixel('onclslive'), onP = await look('onprilive'), onPBg = await pixel('onprilive');
  for (const [row, ref, refBg] of [['off', live, liveBg], ['onoff', on, onBg], ['oncls', onC, onCBg], ['onpri', onP, onPBg]]) {
    for (const k of Object.keys(OFF)) {
      const id = `${row}-${k}`;
      await away(); const rest = await look(id), px = await pixel(id);
      if (dist(px, refBg) > 3) bad.push(`${app} ${id}: the fill stays solid over white (${px} vs ${refBg})`);
      if (rest.opacity !== '1') bad.push(`${app} ${id}: the tile is not see-through (${rest.opacity})`);
      const d = dist(rest.ic, ref.ic);
      if (!(d > 25)) bad.push(`${app} ${id}: the glyph dims (${rest.ic} vs ${ref.ic})`);
      if (!(dist(rest.ic, rest.bg) < dist(ref.ic, ref.bg))) bad.push(`${app} ${id}: the glyph dims toward the fill (${rest.ic} on ${rest.bg})`);
      if (rest.ic !== rest.color) bad.push(`${app} ${id}: glyph and word dim together (${rest.ic} / ${rest.color})`);
      await p.locator('#' + id).hover({ force: true }); const over = await look(id), overPx = await pixel(id);
      if (over.color !== rest.color || dist(overPx, px) > 3) bad.push(`${app} ${id}: no hover look (${rest.color} ${px} -> ${over.color} ${overPx})`);
    }
  }
  await away();
  if ((await look('plain')).opacity !== '0.38') bad.push(`${app} plain: an ordinary disabled button is unchanged`);
  // the value tile
  await p.locator('#val').click(); await away();
  const clicked = await look('val');
  if (clicked.outline !== 'none') bad.push(`${app} val: no ring after a mouse press (${clicked.outline})`);
  await p.evaluate(() => document.activeElement.blur());
  await p.locator('#before').focus(); await p.keyboard.press('Tab');
  const keyed = await look('val');
  if (keyed.outline !== 'solid 2px -2px') bad.push(`${app} val: the inset ring on keyboard focus (${keyed.outline})`);
  await p.keyboard.press('Tab');
  const inSel = await p.evaluate(() => document.activeElement.id), wrapped = await look('wrap');
  if (inSel !== 'sel' || wrapped.outline !== 'solid 2px -2px') bad.push(`${app} wrap: a tile with a select inside is ringed from the keyboard (${inSel}, ${wrapped.outline})`);
  const fold = await p.evaluate(() => ['fold-scrub', 'fold-pick', 'fold-opt'].map((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }));
  if (new Set(fold.map((f) => f[0])).size !== 1 || fold[0][1] !== 60 || fold[1][1] !== 30 || fold[2][1] !== 30) bad.push(`${app} fold: whole controls in a fly-out keep their own height, tops aligned (${JSON.stringify(fold)})`);
  await p.close();
  return bad;
}
const sub = (from, to) => { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); };
try {
  for (const app of ['inceptor', 'processor', 'kompositor']) { const bad = await measure(css, app); ok(!bad.length, bad.join('\n')); }
  const D = ':is(:disabled,.is-disabled,[aria-disabled="true"])';
  const OFFRULE = `.vk-btn.vk-btn--float${D}{opacity:1;background:var(--bg-3);color:color-mix(in srgb,var(--tx-1) 38%,var(--bg-3));}`;
  const ONRULE = `.vk-btn.vk-btn--float:is(.vk-btn--primary,.is-on,[aria-pressed="true"])${D}{background:var(--accent);color:color-mix(in srgb,var(--on-accent) 55%,var(--accent));}`;
  const RING = '.vk-vtools__t--val:focus-visible,.vk-vtools__t--val:has(>select:focus-visible){';
  for (const [name, c, why] of [
    ['the fly-out row stretches what it holds', sub('top:0;display:flex;align-items:flex-start;gap:2px;', 'top:0;display:flex;gap:2px;'), /fold: whole controls/],
    ['no float rule: see-through again', sub(OFFRULE, ''), /not see-through/],
    ['the glyph is not dimmed', sub(OFFRULE, OFFRULE.replace('color:color-mix(in srgb,var(--tx-1) 38%,var(--bg-3));', '')), /the glyph dims/],
    ['the rule is outranked, so hover brings the word back', sub(OFFRULE, OFFRULE.replace('.vk-btn.vk-btn--float', '.vk-btn--float')), /off-aria: no hover look/],
    ['a disabled button that is on loses its fill', sub(ONRULE, ''), /onoff-aria: the fill stays solid/],
    ['only aria-pressed counts as on', sub(ONRULE, ONRULE.replace(':is(.vk-btn--primary,.is-on,[aria-pressed="true"])', '[aria-pressed="true"]')), /oncls-aria: the fill stays solid/],
    ['a primary button is not counted as on', sub(ONRULE, ONRULE.replace('.vk-btn--primary,', '')), /onpri-aria: the fill stays solid/],
    ['the ring is back after a mouse press', sub(RING, '.vk-vtools__t--val:focus-within{'), /no ring after a mouse press/],
    ['a select tile loses its ring', sub(RING, '.vk-vtools__t--val:focus-visible{'), /select inside is ringed/],
  ]) { const m = await measure(c); ok(m.some((x) => why.test(x)), `mutant not caught for its own reason: ${name}: ${m.join(' | ')}`); }
  console.log(`over-picture: ${n} checks passed`);
} finally { await b.close(); rmSync(file, { force: true }); }
