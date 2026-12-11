// node test/colour-picker.test.mjs: the shared colour picker (v0.41.208): the maths, every part, the gestures, the popup, and the dropper drawing, measured in a real browser (Edge) from dist/app.css.
// Mutants: each rule or line removed from the CSS or the module text must make a check fail ("mutation changed nothing" is rethrown, so a stale anchor cannot pass).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const rd = (f) => readFileSync(ROOT + f, 'utf8').replace(/\r\n/g, '\n');
const CSS = rd('tokens.css') + rd('themes/themes.css') + rd('dist/app.css');
const SRC = rd('interactions/colour-picker.js');
const m0 = await import('data:text/javascript;base64,' + Buffer.from(SRC).toString('base64'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// ---- the maths (no browser) ----
ok(JSON.stringify(m0.cpkHexToRgb('#4d9bff')) === '[77,155,255]' && JSON.stringify(m0.cpkHexToRgb('4D9BFF')) === '[77,155,255]', 'hex parses with or without #');
ok(JSON.stringify(m0.cpkHexToRgb('#abc')) === '[170,187,204]', 'three digits expand');
ok(m0.cpkHexToRgb('#12') === null && m0.cpkHexToRgb('zzzzzz') === null && m0.cpkHexToRgb('') === null && m0.cpkHexToRgb('#12345') === null, 'a bad hex is null');
ok(m0.cpkRgbToHex(77, 155, 255) === '#4D9BFF' && m0.cpkRgbToHex(-5, 300, 12.4) === '#00FF0C', 'rgb to hex rounds and clamps, uppercase');
{ let bad = 0; for (let r = 0; r < 256; r += 17) for (let g = 0; g < 256; g += 17) for (let b = 0; b < 256; b += 17) { const [h, s, v] = m0.cpkRgbToHsv(r, g, b); const [rr, gg, bb] = m0.cpkHsvToRgb(h, s, v); if (Math.round(rr) !== r || Math.round(gg) !== g || Math.round(bb) !== b) bad++; } ok(bad === 0, 'rgb to hsv to rgb round-trips on 4096 colours (' + bad + ' off)'); }
ok(m0.cpkRgbToHsv(255, 0, 0)[0] === 0 && Math.round(m0.cpkRgbToHsv(0, 255, 0)[0]) === 120 && Math.round(m0.cpkRgbToHsv(0, 0, 255)[0]) === 240 && m0.cpkRgbToHsv(128, 128, 128)[1] === 0, 'hue and saturation at the corners');
ok(JSON.stringify(m0.cpkHsvToRgb(360, 1, 1).map(Math.round)) === '[255,0,0]' && JSON.stringify(m0.cpkHsvToRgb(-120, 1, 1).map(Math.round)) === '[0,0,255]', 'the hue wraps');
{ const icons = rd('icons/menu-icons.js'); const mm = icons.match(/eyedrop: '([^']*)'/); const dm = SRC.match(/const CPK_EYEDROP = '([^']*)'/); ok(mm && dm && mm[1] === dm[1], 'the dropper drawing in the picker is MENU_ICONS.eyedrop'); }

// ---- the browser ----
const b = await chromium.launch({ channel: 'msedge' });
const page = (css) => `<!doctype html><meta charset=utf-8><style>${css}</style><body data-app="inceptor" style="margin:0;background:var(--bg-1)"><div id="anchorrow" style="position:absolute;left:400px;top:120px;width:260px;height:26px;background:var(--bg-3)"><button id="anchor" style="width:26px;height:26px">c</button></div><div id="nearedge" style="position:absolute;left:720px;top:200px;width:260px;height:26px;background:var(--bg-3)"><button id="anchor3" style="width:26px;height:26px">c</button></div><div id="wide" style="position:absolute;left:100px;top:300px;width:800px;height:26px;background:var(--bg-3)"><button id="anchor2" style="width:26px;height:26px">c</button></div><div id="h1" style="position:absolute;left:20px;top:20px"></div><div id="h2" style="position:absolute;left:20px;top:420px"></div>`;
async function measure(css, src) {
  const p = await b.newPage({ viewport: { width: 1000, height: 760 } }); const bad = [];
  await p.setContent(page(css)); await p.waitForTimeout(60);
  const b64 = Buffer.from(src).toString('base64');
  await p.evaluate(async (s) => { window.__m = await import('data:text/javascript;base64,' + s); }, b64);
  const ev = (f, a) => p.evaluate(f, a);
  await ev(() => {
    window.log = { input: 0, commit: 0, none: 0, eye: 0 }; window.hist = [];
    window.pk = __m.mountColourPicker(document.getElementById('h1'), { value: '#4d9bff', alpha: true, none: true, before: true, rgb: true, title: 'Fill', eyedropper: async () => { window.log.eye++; return '#112233'; }, onInput: (c) => { window.log.input++; window.hist.push(c.hex); }, onCommit: () => window.log.commit++, onNone: () => window.log.none++ });
    window.pk2 = __m.mountColourPicker(document.getElementById('h2'), { value: '#ff8800' });
  });
  const box = (sel, root = '#h1') => ev(([s, r]) => { const e = document.querySelector(r + ' ' + s); const x = e.getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height }; }, [sel, root]);
  const get = () => ev(() => pk.get());
  const g0 = await get();
  // parts
  const has = (sel, root) => ev(([s, r]) => !!document.querySelector(r + ' ' + s), [sel, root]);
  for (const [sel, want] of [['.vk-cpick__area', 1], ['.vk-cpick__hue', 1], ['.vk-cpick__alpha', 1], ['.vk-cpick__none', 1], ['.vk-cpick__rgb', 1], ['[data-cpk="before"]', 1], ['.vk-cpick__head', 1]]) if ((await has(sel, '#h1')) !== !!want) bad.push('the full picker has ' + sel);
  for (const sel of ['.vk-cpick__alpha', '.vk-cpick__none', '.vk-cpick__rgb', '[data-cpk="before"]', '.vk-cpick__eye', '.vk-cpick__head']) if (await has(sel, '#h2')) bad.push('a bare picker has no ' + sel);
  if (!(await has('.vk-cpick__area', '#h2')) || !(await has('.vk-cpick__hue', '#h2')) || !(await has('.vk-cpick__hex', '#h2'))) bad.push('a bare picker keeps the area, the hue bar and the hex');
  if (g0.hex !== '#4D9BFF' || (await ev(() => document.querySelector('#h1 .vk-cpick__hex').value)) !== '#4D9BFF') bad.push('the value shows as hex (' + g0.hex + ')');
  // size and look
  const root = await box('.vk-cpick'), area = await box('.vk-cpick__area'), hue = await box('.vk-cpick__hue'), hex = await box('.vk-cpick__hex'), pad = await ev(() => getComputedStyle(document.querySelector('#h1 .vk-cpick')).paddingLeft);
  if (Math.round(root.w) !== 240 || pad !== '12px' || Math.round(area.h) !== 120 || Math.round(hue.h) !== 12 || Math.round(hex.h) !== 26) bad.push(`240px wide, 12px padding, area 120, bar 12, field 26 (${root.w}, ${pad}, ${area.h}, ${hue.h}, ${hex.h})`);
  // area drag
  await p.mouse.move(area.x + area.w * .5, area.y + area.h * .25); await ev(() => { log.input = 0; log.commit = 0; });
  await p.mouse.down(); await p.mouse.move(area.x + area.w * .5, area.y + area.h * .25 + 1); await p.mouse.up();
  const g1 = await get(); const L1 = await ev(() => ({ ...log }));
  if (Math.abs(g1.s - .5) > .02 || Math.abs(g1.v - .75) > .02) bad.push(`a press in the area sets saturation across and brightness up (${g1.s.toFixed(2)}, ${g1.v.toFixed(2)})`);
  if (L1.input < 2 || L1.commit !== 1) bad.push(`the area gives input while dragging and one commit at the end (${L1.input}, ${L1.commit})`);
  // Shift fine
  await p.mouse.move(area.x + area.w * .5, area.y + area.h * .5); await p.mouse.down();
  const sA = (await get()).s; await p.keyboard.down('Shift'); await p.mouse.move(area.x + area.w * .5 + area.w * .4, area.y + area.h * .5); const sB = (await get()).s; await p.keyboard.up('Shift'); await p.mouse.up();
  if (!(Math.abs(sB - sA) > .02 && Math.abs(sB - sA) < .06)) bad.push(`Shift while dragging moves a tenth as far (${(sB - sA).toFixed(3)} for 0.4 of the width)`);
  // Shift released mid-drag: the value does not jump to the pointer
  await p.mouse.move(area.x + area.w * .5, area.y + area.h * .5); await p.mouse.down(); await p.keyboard.down('Shift'); await p.mouse.move(area.x + area.w * .5 + area.w * .2, area.y + area.h * .5); await p.keyboard.up('Shift');
  const sj0 = (await get()).s; await p.mouse.move(area.x + area.w * .5 + area.w * .2 + 1, area.y + area.h * .5); const sj1 = (await get()).s; await p.mouse.up();
  if (Math.abs(sj1 - sj0) > .02) bad.push('releasing Shift mid-drag does not jump the value (' + sj0.toFixed(3) + ' to ' + sj1.toFixed(3) + ')');
  // hue drag
  await p.mouse.move(hue.x + hue.w * .5, hue.y + 6); await p.mouse.down(); await p.mouse.up();
  const g2 = await get(); const cssH = await ev(() => document.querySelector('#h1 .vk-cpick__area').style.getPropertyValue('--cpk-h'));
  if (Math.abs(g2.h - 180) > 3 || Math.abs(+cssH - g2.h) > .6) bad.push(`the hue bar sets the hue and the area follows (${g2.h.toFixed(0)}, ${cssH})`);
  // keyboard
  await ev(() => pk.set('#808080', { silent: true })); const kb = await get();
  await ev(() => document.querySelector('#h1 .vk-cpick__area').focus()); await p.keyboard.press('ArrowRight'); const k1 = await get(); await p.keyboard.press('Shift+ArrowUp'); const k2 = await get();
  if (Math.abs(k1.s - kb.s - .01) > .002 || Math.abs(k2.v - k1.v - .10) > .002) bad.push(`arrows step 1% and Shift+arrow 10% (${(k1.s - kb.s).toFixed(3)}, ${(k2.v - k1.v).toFixed(3)})`);
  await ev(() => document.querySelector('#h1 .vk-cpick__hue').focus()); const h0 = (await get()).h; await p.keyboard.press('ArrowRight'); const h1 = (await get()).h; await p.keyboard.press('Shift+ArrowRight'); const h2 = (await get()).h;
  if (Math.abs(h1 - h0 - 1) > .01 || Math.abs(h2 - h1 - 36) > .01) bad.push(`the hue bar steps 1 degree and 36 with Shift (${(h1 - h0).toFixed(2)}, ${(h2 - h1).toFixed(2)})`);
  await ev(() => document.querySelector('#h1 .vk-cpick__alpha').focus()); const a0 = (await get()).a; await p.keyboard.press('ArrowLeft'); const a1 = (await get()).a; await p.keyboard.press('Shift+ArrowLeft'); const a2 = (await get()).a;
  if (Math.abs(a0 - a1 - .01) > .002 || Math.abs(a1 - a2 - .1) > .002) bad.push(`the alpha bar steps 1% and 10% (${(a0 - a1).toFixed(3)}, ${(a1 - a2).toFixed(3)})`);
  // hex field
  await ev(() => { log.commit = 0; window.hist = []; const i = document.querySelector('#h1 .vk-cpick__hex'); i.focus(); i.select(); }); await p.keyboard.type('ff0000'); const x1 = await get();
  if (x1.hex !== '#FF0000' || Math.round(x1.h) !== 0 || x1.s !== 1) bad.push('typing six digits sets the colour live (' + x1.hex + ')');
  await ev(() => { const i = document.querySelector('#h1 .vk-cpick__hex'); i.select(); }); await p.keyboard.type('f80'); const x2 = await get();
  if (x2.hex !== '#FF0000') bad.push('three digits are not applied while typing (' + x2.hex + ')');
  await p.keyboard.press('Enter'); const x3 = await get();
  if (x3.hex !== '#FF8800') bad.push('three digits expand on Enter (' + x3.hex + ')');
  if ((await ev(() => log.commit)) !== 1) bad.push('typing a hex and pressing Enter commits once (' + (await ev(() => log.commit)) + ')');
  await ev(() => { const i = document.querySelector('#h1 .vk-cpick__hex'); i.focus(); i.select(); }); await p.keyboard.type('zz'); await ev(() => document.querySelector('#h1 .vk-cpick__hex').blur()); await p.waitForTimeout(30);
  if ((await ev(() => document.querySelector('#h1 .vk-cpick__hex').value)) !== '#FF8800') bad.push('a bad entry goes back to the current colour on blur');
  if ((await ev(() => log.commit)) !== 1) bad.push('a bad entry commits nothing (' + (await ev(() => log.commit)) + ')');
  // typing 4D9BFF never passes through the colour 4D9 would expand to; eight digits carry alpha
  await ev(() => { window.hist = []; const i = document.querySelector('#h1 .vk-cpick__hex'); i.focus(); i.select(); }); await p.keyboard.type('4D9BFF80'); const e8 = await get(); const hist = await ev(() => window.hist.slice());
  if (hist.includes('#44DD99')) bad.push('typing 4D9BFF does not pass through #44DD99 (' + hist.join(' ') + ')');
  if (e8.hex !== '#4D9BFF' || Math.abs(e8.a - 128 / 255) > .01) bad.push('eight digits set the colour and the alpha (' + e8.hex + ', ' + e8.a.toFixed(3) + ')');
  await ev(() => document.querySelector('#h1 .vk-cpick__hex').blur());
  // a key that changes nothing commits nothing
  await ev(() => pk.set('#FF0000', { silent: true })); await ev(() => { log.commit = 0; document.querySelector('#h1 .vk-cpick__area').focus(); }); await p.keyboard.press('ArrowRight');
  if ((await ev(() => log.commit)) !== 0) bad.push('a key at the end of its range commits nothing');
  // rgb fields
  await ev(() => { const i = document.querySelector('#h1 [data-rgb="0"]'); i.focus(); i.value = '300'; i.dispatchEvent(new Event('input', { bubbles: true })); }); const r1 = await get();
  if (r1.r !== 255) bad.push('the R field clamps to 255 (' + r1.r + ')');
  // a grey keeps its hue
  await ev(() => pk.set('#4D9BFF', { silent: true })); const hb = (await get()).h; await ev(() => pk.set('#808080', { silent: true })); const hg = (await get()).h;
  if (Math.abs(hg - hb) > .01) bad.push(`a grey keeps its hue (${hb.toFixed(1)} then ${hg.toFixed(1)})`);
  // none
  await ev(() => { log.none = 0; document.querySelector('#h1 .vk-cpick__none').click(); }); const nn = await get(); const nCls = await ev(() => document.querySelector('#h1 .vk-cpick').classList.contains('is-none') && document.querySelector('#h1 .vk-cpick__none').getAttribute('aria-pressed'));
  if (!nn.none || nCls !== 'true' || (await ev(() => log.none)) !== 1) bad.push('None switches the colour off, dims the picker and tells the app');
  await p.mouse.move(area.x + area.w * .3, area.y + area.h * .3); await p.mouse.down(); await p.mouse.up(); if ((await get()).none) bad.push('a press in the area turns None off');
  // eyedropper
  await ev(() => { log.commit = 0; log.eye = 0; document.querySelector('#h1 .vk-cpick__eye').click(); }); await p.waitForTimeout(80); const ey = await get();
  if (ey.hex !== '#112233' || (await ev(() => log.eye)) !== 1 || (await ev(() => log.commit)) < 1) bad.push('the eyedropper function sets and commits the colour (' + ey.hex + ')');
  const trueEye = await ev(() => { const h = document.createElement('div'); document.body.append(h); const q = __m.mountColourPicker(h, { eyedropper: true }); const has = !!h.querySelector('.vk-cpick__eye'); h.remove(); return [has, typeof window.EyeDropper === 'function']; });
  if (trueEye[0] !== trueEye[1]) bad.push('eyedropper:true shows the button only where the browser has an EyeDropper');
  // the puck and the tick are drawn (--hdl-halo is a filter, not a colour)
  const dr = await ev(() => { const c = (s) => getComputedStyle(document.querySelector('#h1 ' + s)); return { ps: c('.vk-cpick__puck').boxShadow, pf: c('.vk-cpick__puck').filter, tf: c('.vk-cpick__tick').filter }; });
  if (!/255, 255, 255/.test(dr.ps) || dr.pf === 'none' || dr.tf === 'none') bad.push('the puck has its white ring and its halo, and the tick its halo (' + dr.ps + ' | ' + dr.pf + ' | ' + dr.tf + ')');
  // aria
  const aria = await ev(() => ({ area: document.querySelector('#h1 .vk-cpick__area').getAttribute('aria-valuetext'), role: document.querySelector('#h1 .vk-cpick__area').getAttribute('role'), now: document.querySelector('#h1 .vk-cpick__area').getAttribute('aria-valuenow'), hue: document.querySelector('#h1 .vk-cpick__hue').getAttribute('aria-valuenow') }));
  if (!/Saturation \d+%, brightness \d+%/.test(aria.area) || aria.hue == null || aria.role !== 'slider' || !/^\d+$/.test(aria.now)) bad.push('the area and bars say their values (' + aria.area + ', ' + aria.hue + ')');
  // popup
  const pop = await ev(() => { const a = document.getElementById('anchor'), row = document.getElementById('anchorrow'); window.popup = __m.openColourPopup(a, { row, value: '#336699', alpha: false, none: false, eyedropper: async () => { await new Promise((r) => setTimeout(r, 400)); return '#000000'; } }); const r = window.popup.el.getBoundingClientRect(), q = row.getBoundingClientRect(); return { r: [r.x, r.y, r.width, r.height], q: [q.x, q.y, q.width, q.height], inBody: window.popup.el.parentNode === document.body }; });
  const overlap = !(pop.r[0] + pop.r[2] <= pop.q[0] || pop.q[0] + pop.q[2] <= pop.r[0] || pop.r[1] + pop.r[3] <= pop.q[1] || pop.q[1] + pop.q[3] <= pop.r[1]);
  if (!pop.inBody || overlap || pop.r[0] > pop.q[0]) bad.push('a popup sits beside its row, on the left when there is room, never over it (' + pop.r.map(Math.round) + ' against ' + pop.q.map(Math.round) + ')');
  await p.mouse.click(900, 700); await p.waitForTimeout(30); if (await ev(() => !!document.querySelector('.vk-cpick-pop'))) bad.push('an outside press closes the popup');
  await ev(() => { window.popup = __m.openColourPopup(document.getElementById('anchor'), { row: document.getElementById('anchorrow'), value: '#336699' }); });
  await ev(() => { const i = document.querySelector('.vk-cpick-pop .vk-cpick__area'); const r = i.getBoundingClientRect(); window.__in = [r.x + 10, r.y + 10]; });
  const inn = await ev(() => window.__in); await p.mouse.click(inn[0], inn[1]); if (!(await ev(() => !!document.querySelector('.vk-cpick-pop')))) bad.push('a press inside the popup keeps it open');
  await p.keyboard.press('Escape'); await p.waitForTimeout(30); if (await ev(() => !!document.querySelector('.vk-cpick-pop'))) bad.push('Esc closes the popup');
  const near = await ev(() => { const a = document.getElementById('anchor3'), row = document.getElementById('nearedge'); const pp = __m.openColourPopup(a, { row, side: 'right', value: '#336699' }); const r = pp.el.getBoundingClientRect(), q = row.getBoundingClientRect(); pp.close(); return { right: r.right, left: r.left, rowLeft: q.left }; });
  if (near.right > near.rowLeft) bad.push('a forced right side with no room flips to the left (' + Math.round(near.left) + ' to ' + Math.round(near.right) + ' against a row at ' + Math.round(near.rowLeft) + ')');
  const wide = await ev(() => { const a = document.getElementById('anchor2'), row = document.getElementById('wide'); const pp = __m.openColourPopup(a, { row, side: 'right', value: '#336699' }); const r = pp.el.getBoundingClientRect(); pp.close(); return { left: r.left, right: r.right, w: window.innerWidth }; });
  if (wide.left < 6 || wide.right > wide.w - 6 + .5) bad.push('a popup with no room on either side stays inside the window (' + Math.round(wide.left) + ' to ' + Math.round(wide.right) + ')');
  const closed = await ev(() => { window.nclosed = 0; const pp = __m.openColourPopup(document.getElementById('anchor'), { row: document.getElementById('anchorrow'), onClose: () => window.nclosed++ }); pp.close(); pp.close(); return window.nclosed; });
  if (closed !== 1) bad.push('close() is idempotent, onClose runs once (' + closed + ')');
  // one popup at a time; the eyedropper keeps it open
  await ev(() => { window.popup = __m.openColourPopup(document.getElementById('anchor'), { row: document.getElementById('anchorrow'), value: '#336699', eyedropper: async () => { await new Promise((r) => setTimeout(r, 500)); return '#000000'; } }); });
  await ev(() => { window.popup2 = __m.openColourPopup(document.getElementById('anchor'), { row: document.getElementById('anchorrow'), value: '#996633', eyedropper: async () => { await new Promise((r) => setTimeout(r, 500)); return '#000000'; } }); });
  if ((await ev(() => document.querySelectorAll('.vk-cpick-pop').length)) !== 1) bad.push('only one popup is open at a time');
  await ev(() => document.querySelector('.vk-cpick-pop .vk-cpick__eye').click()); await p.waitForTimeout(40); await p.mouse.click(900, 700); await p.waitForTimeout(30);
  if (!(await ev(() => !!document.querySelector('.vk-cpick-pop')))) bad.push('an outside press does not close the popup while the eyedropper is open');
  await p.waitForTimeout(600); await ev(() => { document.querySelectorAll('.vk-cpick-pop').forEach((e) => e.remove()); });
  await p.close(); return bad;
}
const subS = (from, to) => { if (!SRC.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return [CSS, SRC.replace(from, () => to)]; };
const subC = (from, to) => { if (!CSS.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return [CSS.replace(from, () => to), SRC]; };
try {
  const bad = await measure(CSS, SRC); ok(!bad.length, bad.join('; '));
  for (const [name, [c, s]] of [
    ['a grey loses its hue', subS("if (!(keepHue && (s === 0 || v === 0))) H = h;", 'H = h;')],
    ['Shift while dragging is not fine', subS('const k = ev.shiftKey ? CPK_FINE : 1,', 'const k = 1,')],
    ['Shift+arrow steps the hue by 10 degrees', subS('(n === 10 ? 36 : 1)', '(n === 10 ? 10 : 1)')],
    ['three digits do not expand', subS("t = t.replace(/./g, (c) => c + c);", 't = t;')],
    ['the puck loses its halo (the invalid box-shadow)', subC('box-shadow:0 0 0 2px #fff;filter:var(--hdl-halo);pointer-events:none;', 'box-shadow:0 0 0 2px #fff,0 0 0 3px var(--hdl-halo);pointer-events:none;')],
    ['a commit with no change still fires', subS('if (k === lastKey) return; lastKey = k; ', '')],
    ['releasing Shift jumps the value', subS('if (!anc || ev.shiftKey !== lastShift) {', 'if (!anc) {')],
    ['the hex goes live at three digits', subS('if (/^#?[0-9a-f]{6}$/i.test(hexIn.value.trim()) ||', 'if (/^#?[0-9a-f]{3}$|^#?[0-9a-f]{6}$/i.test(hexIn.value.trim()) ||')],
    ['eight digits are ignored', subS('eight = o.alpha && /^[0-9a-f]{8}$/i.test(t)', 'eight = false')],
    ['a forced side with no room does not flip', subS("if (side === 'right' && room.right < w && room.left >= w) side = 'left'; else if (side === 'left' && room.left < w && room.right >= w) side = 'right';", '')],
    ['the popup runs off the window', subS("CPK_clamp(side === 'left' ? r.left - gap - w : r.right + gap, 6, Math.max(6, win.innerWidth - w - 6))", "Math.max(6, side === 'left' ? r.left - gap - w : r.right + gap)")],
    ['close() runs onClose twice', subS('if (shut) return; shut = true; ', '')],
    ['a drag never commits', subS("el.removeEventListener('pointercancel', up); commit(); };", "el.removeEventListener('pointercancel', up); };")],
    ['a press in the area keeps None on', subS('isNone = false; fn(...at(ev)); input();', 'fn(...at(ev)); input();')],
    ['the popup closes while the eyedropper is open', subS(' || pop.firstChild.dataset.cpkBusy', '')],
    ['the popup sits over its row', subS('r.left - gap - w', 'r.left - w + 80')],
    ['Esc does not close the popup', subS("if (e.key === 'Escape') { e.stopPropagation(); close();", "if (e.key === 'Escape') { e.stopPropagation();")],
    ['the area is 90px tall', subC('.vk-cpick__area{position:relative;flex:none;height:120px;', '.vk-cpick__area{position:relative;flex:none;height:90px;')],
    ['the picker is 200px wide', subC('.vk-cpick{box-sizing:border-box;width:240px;', '.vk-cpick{box-sizing:border-box;width:200px;')],
  ]) { let failed = false; try { const r = await measure(c, s); failed = r.length > 0; } catch (e) { if (/mutation changed nothing/.test(String(e))) throw e; failed = true; } ok(failed, 'the test must fail when: ' + name); }
  { const icon = rd('icons/menu-icons.js').match(/eyedrop: '([^']*)'/)[1]; const drifted = SRC.replace('M4.53 18.33L11.96 8.79', 'M4.53 18.33L11.96 8.80'); if (drifted === SRC) throw new Error('mutation changed nothing: the dropper path'); ok(drifted.match(/const CPK_EYEDROP = '([^']*)'/)[1] !== icon, 'the test must fail when the dropper drawing drifts from the icon'); }
  console.log(`colour-picker: ${n} checks passed`);
} catch (e) { console.error(String(e.message || e).slice(0, 1800)); process.exitCode = 1; } finally { await b.close(); }
