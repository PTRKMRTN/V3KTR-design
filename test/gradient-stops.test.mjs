// node test/gradient-stops.test.mjs: the shared gradient stop editor (v0.41.214): the maths, the geometry at the bar's ends (measured in pixels),
// the mouse, the keyboard, the undo steps, the tips and the rows, in a real browser (Edge) from dist/app.css.
// Mutants: each rule or line broken in the CSS or the module text must make a check fail for its own reason ("mutation changed nothing" is
// rethrown, so a stale anchor cannot pass).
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
// the app fonts, inlined: whether the colour row fits a narrow column depends on their widths
const FONTS = rd('fonts/fonts.css').replace(/url\(([^)]+)\)/g, (m, u) => `url(data:font/woff2;base64,${readFileSync(ROOT + 'fonts/' + u.replace(/['"]/g, '').replace(/^\.\//, '')).toString('base64')})`);
const CSS = FONTS + rd('tokens.css') + rd('themes/themes.css') + rd('dist/app.css');
const SRC = rd('interactions/gradient-stops.js');
const m0 = await import('data:text/javascript;base64,' + Buffer.from(SRC).toString('base64'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// ---- the maths (no browser) ----
const S = [{ pos: 1, color: '#0000ff', a: 0 }, { pos: 0, color: '#ff0000', a: 1 }];
ok(m0.gstSort(S)[0].pos === 0 && S[0].pos === 1, 'sorting gives a copy');
{ const c = m0.gstColourAt(S, 0.5); ok(c.color === '#ff0000' && c.a === 0.5, 'a see-through end adds no tint on the way to it (' + JSON.stringify(c) + ')'); }
{ const c = m0.gstColourAt([{ pos: 0.2, color: '#000000' }, { pos: 0.6, color: '#ffffff' }], 0.4); ok(c.color === '#808080' && c.a === 1, 'halfway between two stops (' + c.color + ')'); }
ok(m0.gstColourAt([{ pos: 0.2, color: '#000000' }, { pos: 0.6, color: '#ffffff' }], 0.9).color === '#ffffff' && m0.gstColourAt([{ pos: 0.2, color: '#000000' }, { pos: 0.6, color: '#ffffff' }], 0.1).color === '#000000', 'outside the stops, the end colour');
ok(m0.gstCss(S) === 'linear-gradient(90deg,rgba(255,0,0,1) 0%,rgba(0,0,255,0) 100%)' && m0.gstCss(S, false).includes('rgba(0,0,255,1)'), 'the bar CSS, with and without alpha');
{ const r = m0.gstReverse([{ pos: 0, color: '#111111', tag: 1 }, { pos: 0.3, color: '#222222' }]); ok(r[0].color === '#222222' && r[0].pos === 0.7 && r[1].pos === 1 && r[1].tag === 1, 'reversing mirrors the positions and keeps other fields'); }
for (const t of [/GST_TIP_BAR = '([^']*)'/, /GST_TIP_STOP = '([^']*)'/, /GST_TIP_KEPT = '([^']*)'/]) { const s = SRC.match(t)[1]; ok(s.split(/\s+/).filter((w) => /\w|\+/.test(w)).length <= 12, 'a tip description is 12 words at most: ' + s); }
ok(!/^\s*import\s/m.test(SRC), 'no imports (vendors flat)');

// ---- the browser ----
const b = await chromium.launch({ channel: 'msedge' });
const page = (css) => `<!doctype html><meta charset=utf-8><style>${css}</style><body data-app="inceptor" style="margin:0;background:#000;font-family:var(--sans)">
<div id="col" style="position:absolute;left:40px;top:60px;width:270px;background:#000"></div><div id="col2" style="position:absolute;left:400px;top:60px;width:270px"></div>
<div id="rows" style="position:absolute;left:40px;top:220px;width:270px">
 <div class="vk-grad__nums" id="two"><div class="vk-scrub"><span class="vk-scrub__label">Position</span></div><div class="vk-scrub" id="ang"><span class="vk-scrub__label">Angle</span></div></div>
 <div class="vk-grad__nums" id="one"><div class="vk-scrub"><span class="vk-scrub__label">Position</span></div></div>
 <div class="vk-scrub" id="live" style="--fill:40%"><i class="vk-scrub__fill"></i><span class="vk-scrub__label">Angle</span></div>
 <div class="vk-scrub" id="dis" aria-disabled="true" data-tip="Position" style="--fill:40%"><i class="vk-scrub__fill"></i><span class="vk-scrub__label">Position</span></div>
 <div class="vk-row vk-row--ctl vk-grad__colour" id="crow"><span class="vk-row__label">Stop colour</span><button type="button" class="vk-swatch"><i style="background:#b46bff"></i></button><span class="vk-grad__hex">#B46BFF</span><button type="button" class="vk-btn">Reverse</button></div></div>
<div style="position:absolute;left:400px;top:360px;width:270px"><div class="vk-row is-locked"><div class="vk-scrub" id="ldir" aria-disabled="true"><span class="vk-scrub__label">Position</span></div></div><div class="is-locked"><div style="opacity:.6"><div class="vk-scrub" id="lin" aria-disabled="true"><span class="vk-scrub__label">Position</span></div></div></div></div>
<button id="away" style="position:absolute;left:40px;top:400px">away</button>`;

async function measure(css, src) {
  const p = await b.newPage({ viewport: { width: 760, height: 460 } }); const bad = [];
  const need = (c, m) => { if (!c) bad.push(m); };
  await p.setContent(page(css)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(60);
  const b64 = Buffer.from(src).toString('base64');
  await p.evaluate(async (s) => { window.__m = await import('data:text/javascript;base64,' + s); }, b64);
  const ev = (f, a) => p.evaluate(f, a);
  await ev(() => {
    window.make = (id, stops, extra = {}) => {
      const host = document.getElementById(id); host.textContent = '';
      const s = { stops: structuredClone(stops), steps: [], open: null, commits: 0, picks: [], sels: [] };
      const g = __m.mountGradientStops(host, { get: () => s.stops, alpha: true, runMs: 150,
        onBegin: (label) => { if (s.open) s.steps.push('NESTED'); s.open = { label, before: structuredClone(s.stops) }; },
        onInput: (st) => { s.stops = st; }, onCommit: () => { if (!s.open) s.steps.push('STRAY'); else s.steps.push(s.open.label); s.open = null; s.commits++; },
        onSelect: (i) => s.sels.push(i), onPick: (i, el) => s.picks.push([i, el.className]), ...extra });
      return { s, g };
    };
    window.keys = []; document.addEventListener('keydown', (e) => keys.push([(e.ctrlKey ? 'Ctrl+' : '') + e.key, window.A ? A.s.commits : 0]));
  });
  const FOUR = [{ pos: 0, color: '#4d9bff', a: 1 }, { pos: 0.46, color: '#b46bff', a: 1 }, { pos: 0.72, color: '#ff8a4c', a: 1 }, { pos: 1, color: '#ffffff', a: 0.15 }];
  const mount = (stops = FOUR, extra) => ev(([st, x]) => { window.A = make('col', st, x || {}); }, [stops, extra]);
  const st = () => ev(() => ({ stops: A.s.stops.map((x) => x.pos), colours: A.s.stops.map((x) => x.color), steps: A.s.steps.slice(), open: A.s.open && A.s.open.label, sel: A.g.selected(), picks: A.s.picks.slice(),
    focus: document.activeElement && document.activeElement.classList.contains('vk-grad__stop') ? +document.activeElement.dataset.index : null,
    n: document.querySelectorAll('#col .vk-grad__stop').length, order: [...document.querySelectorAll('#col .vk-grad__stop')].map((e) => +e.dataset.index) }));
  const rect = (sel) => ev((s) => { const x = document.querySelector(s).getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height, r: x.right, b: x.bottom }; }, sel);
  const stopSel = (i) => `#col .vk-grad__stop[data-index="${i}"]`;
  const centre = async (i) => { const r = await rect(stopSel(i) + ' i'); return [r.x + r.w / 2, r.y + r.h / 2]; };
  const wait = (ms) => p.waitForTimeout(ms);

  // ---- geometry: to the extents ----
  await mount(); await ev(() => A.g.select(1));
  const col = await rect('#col .vk-grad'), bar = await rect('#col .vk-grad__bar');
  need(Math.abs(bar.x - col.x) < 0.5 && Math.abs(bar.w - 270) < 0.5, `the bar runs to the extents of its column (${bar.x - col.x}, ${bar.w})`);
  need(Math.abs(bar.h - 18) < 0.5 && Math.abs(col.h - 40) < 0.5, `bar 18px, editor 40px (${bar.h}, ${col.h})`);
  const ring = (i) => ev((s) => { const e = document.querySelector(s + ' i'); const r = e.getBoundingClientRect(); const o = parseFloat(getComputedStyle(e.parentElement).getPropertyValue('--o')); return { l: r.left - o, r: r.right + o, c: (r.left + r.right) / 2, w: r.width, o }; }, stopSel(i));
  const flush = async (label) => {
    const a = await ring(0), z = await ring(3), m = await ring(2);
    need(Math.abs(a.l - bar.x) < 0.6, `${label}: the square at 0% stops flush with the bar's left end (${(a.l - bar.x).toFixed(1)})`);
    need(Math.abs(z.r - bar.r) < 0.6, `${label}: the square at 100% stops flush with the bar's right end (${(z.r - bar.r).toFixed(1)})`);
    need(Math.abs(m.c - (bar.x + 0.72 * bar.w)) < 0.6, `${label}: a square away from the ends is centred on its place (${(m.c - bar.x - 0.72 * bar.w).toFixed(1)})`);
  };
  await flush('resting');
  for (const i of [0, 3]) { await ev((k) => A.g.select(k), i); const r = await ring(i); need(r.o === 3 && Math.abs(i === 0 ? r.l - bar.x : r.r - bar.r) < 0.6, `picked: the ring of the end square stays inside the bar's end (${i}, ${(i === 0 ? r.l - bar.x : r.r - bar.r).toFixed(1)})`); }
  await ev(() => A.g.select(1)); await p.mouse.move(700, 400);
  // v0.41.239: nothing sticks out of the column (a side panel would scroll and fade its right end), and the colour row holds at 236px
  for (const w of [270, 236]) {
    const s = await ev((px) => { const c = document.getElementById('col'), r = document.getElementById('rows'); c.style.width = px + 'px'; r.style.width = px + 'px'; c.style.overflow = 'auto';
      const out = { col: c.scrollWidth - c.clientWidth, label: document.querySelector('#crow .vk-row__label').getBoundingClientRect().height, row: document.getElementById('crow').scrollWidth - document.getElementById('crow').clientWidth };
      c.style.overflow = ''; c.style.width = '270px'; r.style.width = '270px'; return out; }, w);
    need(s.col === 0, `nothing sticks out of a ${w}px column (${s.col}px)`);
    need(s.label < 20 && s.row === 0, `the colour row holds one line at ${w}px (label ${s.label}, over ${s.row})`);
  }
  // pointers, in pixels: rows of the triangle are bar.b + 2 .. bar.b + 6
  const shot = await p.screenshot({ clip: { x: bar.x - 12, y: bar.b, width: bar.w + 24, height: 6 } });
  const white = await ev(async ([data, w]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const px = x.getImageData(0, 0, img.width, img.height).data;
    return [3, 4, 5].map((row) => { const out = []; for (let i = 0; i < img.width; i++) { const k = (row * img.width + i) * 4; if (px[k] > 90 && px[k + 1] > 90 && px[k + 2] > 90) out.push(i - 12); } return out; });
  }, [shot.toString('base64'), bar.w]);
  const W = Math.round(bar.w);
  const near = (row, lo, hi) => white[row].filter((x) => x >= lo && x <= hi);
  const L = [0, 1, 2].map((r) => near(r, -12, 12)), R = [0, 1, 2].map((r) => near(r, W - 12, W + 12)), mid = near(2, Math.round(0.72 * W) - 12, Math.round(0.72 * W) + 12);
  need(L.every((r) => r.includes(0) && r[0] === 0) && L[2].length > L[0].length && L[2][L[2].length - 1] <= 4, `the pointer at 0% is upright on the bar's left end (${JSON.stringify(L)})`);
  need(R.every((r) => r.includes(W - 1) && r[r.length - 1] === W - 1) && R[2].length > R[0].length && R[2][0] >= W - 5, `the pointer at 100% is upright on the bar's right end (${JSON.stringify(R)}, width ${W})`);
  { const c = (mid[0] + mid[mid.length - 1] + 1) / 2; need(mid.length >= 4 && Math.abs(c - 0.72 * bar.w) <= 1, `a pointer away from the ends is centred on its place (${c} for ${(0.72 * bar.w).toFixed(1)})`); }
  { const q = await ev(() => ({ on: getComputedStyle(document.querySelector('#col .is-on'), '::before').backgroundColor, off: getComputedStyle(document.querySelector('#col .vk-grad__stop:not(.is-on)'), '::before').backgroundColor, ring: getComputedStyle(document.querySelector('#col .is-on i')).boxShadow })); need(q.on !== q.off && q.ring.includes(q.on), `the picked stop wears the accent on pointer and ring (${q.on})`); }
  { const h = await centre(2); await p.mouse.move(h[0], h[1]); const r = await ring(2); need(Math.abs(r.w - 12) < 0.5 && r.o === 1, `a hovered stop grows to 12px with no accent ring (${r.w}, ${r.o})`); await p.mouse.move(700, 400); const q = await ring(2); need(Math.abs(q.w - 10) < 0.5, `a resting stop is 10px (${q.w})`); }

  // ---- tips and names ----
  const meta = () => ev(() => ({ bar: [document.querySelector('#col .vk-grad__bar').dataset.tip, document.querySelector('#col .vk-grad__bar').dataset.tipDesc], group: [document.querySelector('#col .vk-grad__stops').getAttribute('role'), document.querySelector('#col .vk-grad__stops').getAttribute('aria-label')],
    stops: [...document.querySelectorAll('#col .vk-grad__stop')].map((e) => ({ role: e.getAttribute('role'), label: e.getAttribute('aria-label'), now: e.getAttribute('aria-valuenow'), text: e.getAttribute('aria-valuetext'), desc: e.dataset.tipDesc, tab: e.tabIndex })) }));
  { const t = await meta(); need(t.bar[0] === 'Gradient' && /Click to add/.test(t.bar[1]) && t.group[0] === 'group' && t.group[1] === 'Gradient stops', 'the bar has its tip and the stops are a named group');
    need(t.stops[1].role === 'slider' && t.stops[1].label === 'Stop 2 of 4, #B46BFF' && t.stops[1].now === '46' && t.stops[1].text === '46 %' && /alpha 15 %/.test(t.stops[3].text), 'each stop is a slider that says which, what colour and where (' + JSON.stringify(t.stops[1]) + ')');
    need(t.stops.every((s) => /Delete removes/.test(s.desc) && /\+ adds/.test(s.desc)), 'each stop tip says + adds and Delete removes'); }
  await mount(FOUR, { fixedEnds: true });
  { const t = await meta(); need(!/Delete/.test(t.stops[0].desc) && !/Delete/.test(t.stops[3].desc) && /Delete/.test(t.stops[1].desc) && /fixed end/.test(t.stops[0].label), 'a fixed end stop says no Delete and says it is fixed'); }
  await mount([FOUR[0], FOUR[3]]);
  need((await meta()).stops.every((s) => !/Delete/.test(s.desc)), 'with only two stops no tip offers Delete');

  // ---- the mouse ----
  await mount(); await p.mouse.move(bar.x + bar.w * 0.25, bar.y + 9); await p.mouse.down(); await p.mouse.up();
  { const s = await st(); need(s.n === 5 && Math.abs(s.stops[1] - 0.25) < 0.01 && s.sel === 1 && s.focus === 1 && s.steps.join() === 'Add stop', 'a click on the bar adds a stop there, picked, focused, one undo step (' + JSON.stringify([s.stops, s.sel, s.focus, s.steps]) + ')');
    const want = m0.gstColourAt(FOUR, s.stops[1]).color; need(s.colours[1] === want, `the new stop takes the colour already there (${s.colours[1]} for ${want})`);
    need((await ev(() => getComputedStyle(document.activeElement).outlineStyle)) === 'none', 'a mouse press draws no focus ring'); }
  await mount(); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.up(); const s = await st(); need(s.steps.length === 0 && s.sel === 1 && s.focus === 1, 'a plain click on a stop picks it and is no undo step (' + JSON.stringify([s.steps, s.sel]) + ')'); }
  await mount(); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] + bar.w * 0.1, c[1], { steps: 5 }); const mid = await st(); await p.mouse.up(); const s = await st();
    need(mid.open === 'Move stop' && Math.abs(s.stops[1] - 0.56) < 0.006 && s.steps.join() === 'Move stop', 'a drag moves the stop as far as the pointer, one undo step (' + JSON.stringify([s.stops, s.steps]) + ')'); }
  await mount(); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] + bar.w * 0.4, c[1], { steps: 12 }); await p.mouse.up(); const s = await st();
    need(s.colours[2] === '#b46bff' && s.sel === 2 && s.focus === 2 && s.order.join() === '0,1,2,3', 'a stop dragged past its neighbour keeps the pick and the focus, and Tab order follows (' + JSON.stringify([s.colours, s.sel, s.focus, s.order]) + ')'); }
  await mount(); { const c = await centre(2); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0], bar.b + 25, { steps: 5 }); const s = await st(); need(s.stops.length === 4, 'a drag that stays within 30px of the bar keeps the stop (' + s.stops.length + ')');
    await p.mouse.move(c[0], bar.b + 60, { steps: 5 }); const off = await st(); const q = await ev(() => { const e = document.querySelector('#col .is-off'); return e ? [getComputedStyle(e).opacity, e.getBoundingClientRect().top] : null; });
    need(off.stops.length === 3 && off.n === 4 && q && +q[0] < 0.6 && q[1] > bar.b + 30, 'dragged off, the stop is gone from the gradient and follows the pointer, faded (' + JSON.stringify([off.stops.length, q]) + ')');
    await p.mouse.move(c[0], c[1], { steps: 5 }); need((await st()).stops.length === 4, 'dragged back before letting go, it is there again');
    await p.mouse.move(c[0], bar.b + 60, { steps: 5 }); await p.mouse.up(); const z = await st();
    need(z.stops.length === 3 && z.n === 3 && z.sel === 1 && z.focus === 1 && z.steps.join() === 'Move stop', 'letting go off the bar removes it: the pick goes to the stop before, one undo step (' + JSON.stringify([z.stops, z.sel, z.focus, z.steps]) + ')'); }
  await mount(); { const c = await centre(2); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0], bar.y - 45, { steps: 6 }); need((await st()).stops.length === 3, 'dragging off upwards removes too');
    await ev(() => document.querySelector('#col .is-off').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }))); await p.mouse.up(); const z = await st(); need(z.stops.length === 4 && z.n === 4 && z.sel === 2, 'a cancelled drag never removes (' + JSON.stringify([z.stops, z.sel]) + ')'); }
  await mount([FOUR[0], FOUR[2]]); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] - 40, bar.b + 80, { steps: 5 }); await p.mouse.up(); need((await st()).stops.length === 2, 'never below two stops'); }
  await mount(FOUR, { fixedEnds: true }); { const c = await centre(0); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] + 60, bar.b + 80, { steps: 5 }); await p.mouse.up(); const s = await st(); need(s.stops.length === 4 && s.stops[0] === 0 && s.steps.length === 0 && s.sel === 0, 'a fixed end stop is picked but neither moves nor leaves (' + JSON.stringify([s.stops, s.steps]) + ')');
    const d = await centre(1); await p.mouse.move(d[0], d[1]); await p.mouse.down(); await p.mouse.move(bar.x - 80, d[1], { steps: 5 }); await p.mouse.up(); need((await st()).stops[1] === 0.01, 'an inner stop cannot take a fixed end (' + (await st()).stops + ')'); }

  // ---- the keyboard ----
  const focusStop = (i) => ev((s) => document.querySelector(s).focus(), stopSel(i));
  const reset = async (stops, extra) => { await ev(() => document.getElementById('away').focus()); await mount(stops, extra); await ev(() => { keys.length = 0; }); };
  await p.locator('#away').focus();
  await reset(); await focusStop(1); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight');
  { const s = await st(); need(Math.abs(s.stops[1] - 0.5) < 1e-9 && s.open === 'Move stop' && s.steps.length === 0, 'arrows move 1% and a run of presses stays open (' + JSON.stringify([s.stops[1], s.steps]) + ')'); }
  await wait(300); { const s = await st(); need(s.steps.join() === 'Move stop' && !s.open, 'a run of presses is one undo step (' + s.steps.join() + ')'); }
  await reset(); await focusStop(1); await p.keyboard.press('Shift+ArrowLeft'); need(Math.abs((await st()).stops[1] - 0.36) < 1e-9, 'Shift+arrow moves 10%');
  await p.keyboard.press('End'); { const s = await st(); need(s.stops[3] === 1 && s.focus === s.sel && s.colours[s.sel] === '#b46bff', 'End takes the stop to 100% and the pick goes with it (' + JSON.stringify([s.stops, s.colours, s.sel, s.focus]) + ')'); }
  await p.keyboard.press('Home'); { const s = await st(); need(s.stops[s.sel] === 0 && s.colours[s.sel] === '#b46bff' && s.focus === s.sel, 'Home takes it to 0%'); }
  await focusStop(3); { const s = await st(); await ev(() => document.getElementById('away').focus()); const z = await st(); need(z.steps.join() === 'Move stop' && !z.open, 'leaving the editor commits the run at once (' + JSON.stringify([s.open, z.steps]) + ')'); }
  await reset(); await focusStop(1); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Control+z');
  { const k = await ev(() => keys.slice()); const z = k.find((x) => x[0] === 'Ctrl+z'); need(z && z[1] === 1, 'a key with Ctrl is left to the app, and the run is committed before the app sees it (' + JSON.stringify(k) + ')'); }
  await reset(); await focusStop(1); await p.keyboard.press('ArrowRight'); await p.keyboard.press('v');
  { const k = await ev(() => keys.slice()); need(k.length === 1 && k[0][0] === 'v' && k[0][1] === 1, 'another plain key is the app’s, and finds the run committed (' + JSON.stringify(k) + ')'); }
  await reset(); await focusStop(1); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight'); { const s = await st(); need(s.open === 'Move stop' && s.steps.length === 0, 'Shift pressed mid-run does not split it (' + JSON.stringify([s.open, s.steps]) + ')'); }
  await ev(() => { const d = document.getElementById('away'); d.addEventListener('pointerdown', (e) => { e.preventDefault(); window.atPress = A.s.commits; }, { once: true }); }); { const a = await rect('#away'); await p.mouse.click(a.x + 5, a.y + 5); need((await ev(() => atPress)) === 1, 'a press anywhere, even one that takes no focus, finds the run committed'); }
  await reset(); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] + 30, c[1], { steps: 3 }); await p.keyboard.press('Delete'); await p.keyboard.press('+'); await p.keyboard.press('v'); const mid = await st(); const k = await ev(() => keys.length); await p.mouse.up(); const s = await st();
    need(mid.n === 4 && mid.open === 'Move stop' && k === 0 && s.steps.join() === 'Move stop', 'no key does anything during a drag (' + JSON.stringify([mid.n, mid.open, k, s.steps]) + ')'); }
  await reset(); { const c = await centre(0); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] - 150, c[1], { steps: 4 }); await p.keyboard.press('Tab'); await p.keyboard.press('Control+z'); const k = await ev(() => keys.length); await p.mouse.up(); const s = await st();
    need(!s.open && s.sel === 0 && s.focus === 0 && k === 0, 'Tab and undo during a drag do nothing, and no step is left open (' + JSON.stringify([s.open, s.sel, s.focus, k]) + ')'); }
  await reset(); { const c = await centre(2); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0], c[1] + 90, { steps: 5 }); await p.keyboard.press('Control+z'); const k = await ev(() => keys.length); await p.mouse.up();
    need(k === 0 && !(await st()).open, 'undo with a stop dragged off the bar does not reach the app (' + k + ')'); }
  await reset(); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] + 30, c[1], { steps: 3 }); await ev(() => document.activeElement.releasePointerCapture(1)); await p.mouse.move(c[0] + 32, c[1]); const s = await st(); await p.mouse.up();
    need(!s.open && s.steps.join() === 'Move stop', 'a drag that loses the pointer ends, and its step is closed (' + JSON.stringify([s.open, s.steps]) + ')'); }
  await reset(); { const c = await centre(1); await p.mouse.move(c[0], c[1]); await p.mouse.down(); await p.mouse.move(c[0] + 30, c[1], { steps: 3 }); const r = await ev(() => { A.g.destroy(); return [A.s.steps.slice(), A.s.open]; }); await p.mouse.up(); need(r[0].join() === 'Move stop' && !r[1], 'destroyed during a drag, the step is closed (' + JSON.stringify(r) + ')'); }
  await reset(); await focusStop(1); for (const k of ['ArrowRight', 'ArrowUp', 'Home', 'End', '+', 'Insert', 'Delete', 'Backspace', 'Enter']) await p.keyboard.press(k);
  { const k = (await ev(() => keys.map((x) => x[0]))).filter((x) => !['Shift'].includes(x)); need(k.length === 0, 'the editor\'s own keys never reach the app (' + k.join() + ')'); }
  await reset(); await focusStop(1); await p.keyboard.press('+');
  { const s = await st(); need(s.n === 5 && Math.abs(s.stops[2] - 0.59) < 1e-9 && s.sel === 2 && s.focus === 2 && s.steps.join() === 'Add stop', '+ adds a stop halfway to the next, picked and focused, one step (' + JSON.stringify([s.stops, s.sel, s.focus, s.steps]) + ')'); }
  await reset(); await focusStop(3); await p.keyboard.press('Insert'); { const s = await st(); need(Math.abs(s.stops[3] - 0.86) < 1e-9 && s.sel === 3, 'from the last stop it adds toward the one before (' + s.stops + ')'); }
  await reset(); await focusStop(2); await p.keyboard.press('Delete'); { const s = await st(); need(s.stops.length === 3 && s.sel === 1 && s.focus === 1 && s.steps.join() === 'Remove stop', 'Delete removes and the pick goes to the stop before (' + JSON.stringify([s.stops, s.sel, s.focus, s.steps]) + ')'); }
  await p.keyboard.press('Backspace'); await p.keyboard.press('Delete'); { const s = await st(); need(s.stops.length === 2 && s.steps.length === 2, 'Backspace removes too, and never below two (' + JSON.stringify([s.stops, s.steps]) + ')'); }
  await reset(FOUR, { fixedEnds: true }); await focusStop(0); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Delete'); await wait(250);
  { const s = await st(); const k = await ev(() => keys.length); need(s.stops.length === 4 && s.stops[0] === 0 && s.steps.length === 0 && k === 0, 'on a fixed end arrows and Delete do nothing, make no step and stay in the editor (' + JSON.stringify([s.stops, s.steps, k]) + ')'); }
  await reset(); await focusStop(2); await p.keyboard.press('Enter'); await p.keyboard.press(' '); { const s = await st(); need(s.picks.length === 2 && s.picks[0][0] === 2 && /vk-grad__stop/.test(s.picks[0][1]) && s.n === 4, 'Enter and Space ask for the stop\'s colour (' + JSON.stringify(s.picks) + ')'); }
  await reset(); await p.keyboard.press('Tab'); await ev(() => document.getElementById('away').focus()); await focusStop(0); await p.keyboard.press('Tab');
  { const s = await st(); need(s.focus === 1 && s.sel === 1 && (await ev(() => getComputedStyle(document.activeElement).outlineStyle)) === 'solid', 'Tab walks the stops, picks the one it lands on and rings it (' + JSON.stringify([s.focus, s.sel]) + ')'); }

  // ---- what the app calls ----
  await reset(); { const r = await ev(() => { const g = A.g, s = A.s; g.select(1); g.setPosition(0.9); const a = [s.stops.map((x) => x.pos), g.selected()]; g.setStop({ color: '#00ff00', a: 0.5 }); const c = g.stop(); const steps0 = s.steps.length; g.reverse(); const d = [s.stops.map((x) => x.pos), g.selected(), g.stop().color, s.steps.slice()]; g.add(0.5); g.remove(); return { a, c, steps0, d, n: s.stops.length, steps: s.steps.slice(), dom: document.querySelectorAll('#col .vk-grad__stop').length }; });
    need(r.a[0].join() === '0,0.72,0.9,1' && r.a[1] === 2 && r.c.color === '#00ff00' && r.c.a === 0.5 && r.c.pos === 0.9 && r.steps0 === 0, 'setPosition and setStop change the picked stop inside the app\'s own step (' + JSON.stringify([r.a, r.c, r.steps0]) + ')');
    need(r.d[0].join() === '0,0.1,0.28,1' && r.d[1] === 1 && r.d[2] === '#00ff00' && r.d[3].join() === 'Reverse gradient', 'Reverse mirrors the gradient and keeps the same stop picked, one step (' + JSON.stringify(r.d) + ')');
    need(r.n === 4 && r.dom === 4 && r.steps.join() === 'Reverse gradient,Add stop,Remove stop', 'add and remove from the app\'s buttons (' + JSON.stringify([r.n, r.steps]) + ')'); }
  await reset(); { const r = await ev(() => { A.g.select(3); A.s.stops = A.s.stops.slice(0, 2); A.g.update(); return [document.querySelectorAll('#col .vk-grad__stop').length, A.g.selected(), A.s.steps.length, document.querySelector('#col .vk-grad__bar').style.getPropertyValue('--vk-grad')]; }); need(r[0] === 2 && r[1] === 1 && r[2] === 0 && /46%\)$/.test(r[3]), 'update() follows an undo: stops, pick and bar (' + JSON.stringify(r) + ')'); }
  await reset(FOUR, {}); await ev(() => { const s = A.s; document.getElementById('col').textContent = ''; let g; g = __m.mountGradientStops(document.getElementById('col'), { get: () => s.stops, alpha: true, runMs: 150, onBegin: (l) => { s.open = { label: l }; }, onInput: (st) => { s.stops = st; g.update(); }, onCommit: () => { s.steps.push(s.open.label); s.open = null; g.update(); } }); A.g = g; });
  await focusStop(1); for (let i = 0; i < 30; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight');
  { const s = await st(); await wait(300); const z = await st(); need(s.colours[2] === '#b46bff' && s.sel === 2 && s.focus === 2 && z.focus === 2 && z.steps.join() === 'Move stop', 'an app that calls update() while the editor reports does not move the focus or the pick (' + JSON.stringify([s.colours, s.sel, s.focus, z.focus, z.steps]) + ')'); }
  await p.keyboard.press('Delete'); { const s = await st(); need(s.stops.length === 3 && s.sel === 1 && s.focus === 1 && s.n === 3, 'the same after Delete (' + JSON.stringify([s.stops, s.sel, s.focus, s.n]) + ')'); }
  { const r = await ev(() => { A.g.destroy(); return document.getElementById('col').children.length; }); need(r === 0, 'destroy removes the editor'); }

  // ---- the rows ----
  { const t = await rect('#two'), p1 = await rect('#two > :first-child'), p2 = await rect('#ang'), o = await rect('#one > :first-child');
    need(Math.abs(p1.w - p2.w) < 1 && Math.abs(p2.x - p1.r - 3) < 0.5 && Math.abs(o.w - t.w) < 0.5, `Position and Angle share a line; Position alone takes it (${p1.w}, ${p2.w}, ${o.w} of ${t.w})`);
    await ev(() => { document.getElementById('ang').hidden = true; }); const h = await rect('#two > :first-child'); need(Math.abs(h.w - t.w) < 0.5, `a hidden Angle gives Position the line (${h.w})`); }
  { const row = await rect('#crow'), sw = await rect('#crow .vk-swatch'), btn = await rect('#crow .vk-btn');
    need(Math.abs(sw.w - 24) < 0.5 && Math.abs(sw.h - 24) < 0.5 && Math.abs(row.r - btn.r - 9) < 1 && row.h === 26, `the colour row: a 24px swatch, Reverse at the right end, one row high (${sw.w}x${sw.h}, ${(row.r - btn.r).toFixed(1)}, ${row.h})`);
    need((await ev(() => getComputedStyle(document.querySelector('#crow .vk-swatch')).borderStyle)) === 'none', 'the swatch button has no browser border'); }

  // ---- a scrub that cannot be used (v0.41.222) ----
  { const look = (id) => ev((s) => { const e = document.querySelector(s), c = getComputedStyle(e); return { o: c.opacity, cursor: c.cursor, ev: c.pointerEvents, filter: getComputedStyle(e.querySelector('.vk-scrub__fill')).filter }; }, id);
    await p.hover('#live'); const on = await look('#live'); await p.hover('#dis'); const off = await look('#dis');
    need(on.o === '1' && on.filter !== 'none', 'a live scrub brightens under the pointer (' + JSON.stringify(on) + ')');
    need(off.o === '0.38' && off.cursor === 'default' && off.ev !== 'none', 'a disabled scrub is .38 with a plain pointer that still reaches its tip (' + JSON.stringify(off) + ')');
    need(off.filter === 'none', 'a disabled scrub does not brighten under the pointer (' + off.filter + ')');
    // in a locked row (a direct child) and inside a dimmed wrapper of a locked block: what shows is 60%, once
    const seen = await ev(() => ['ldir', 'lin'].map((id) => { let v = 1; for (let e = document.getElementById(id); e; e = e.parentElement) v *= Number(getComputedStyle(e).opacity); return Math.round(v * 1000) / 1000; }));
    need(seen[0] === 0.6 && seen[1] === 0.6, 'a disabled scrub in a locked row or block reads 60% once (' + seen + ')'); }

  // ---- an app's own blend (v0.41.222) ----
  { const r = await ev((F) => { let on = true;
      window.A = make('col', F, { barCss: (st) => (on ? `linear-gradient(90deg,#010203 0%,#040506 ${st.length}%)` : null), colourAt: () => (on ? { color: '#123456' } : null) });
      const bar = () => document.querySelector('#col .vk-grad__bar').style.getPropertyValue('--vk-grad');
      const first = bar(), i = A.g.add(0.86), added = A.s.stops[i], after = bar();
      on = false; A.g.update(); const off = bar(), j = A.g.add(0.2), plain = A.s.stops[j];
      return { first, added, after, off, plain, a: __m.gstColourAt(F, 0.86).a, own: __m.gstColourAt(F, 0.2).color }; }, FOUR);
    need(r.first.includes('#010203 0%,#040506 4%') && r.after.includes('#040506 5%'), "the bar shows the app's blend at every repaint (" + r.first + ' | ' + r.after + ')');
    need(r.added.color === '#123456' && r.added.a === r.a && r.a < 1, "an added stop takes the app's colour and keeps the see-through it has there (" + JSON.stringify([r.added, r.a]) + ')');
    need(r.off.startsWith('linear-gradient(90deg,rgba(') && r.plain.color === r.own, "an app blend that returns nothing leaves the module's own (" + r.off.slice(0, 50) + ' ' + r.plain.color + ')'); }
  await p.close(); return bad;
}

const base = await measure(CSS, SRC);
ok(base.length === 0, 'the real editor passes every check:\n  ' + base.join('\n  '));

// ---- planted breaks ----
const sub = (s, from, to) => { if (!s.includes(from)) throw new Error('mutation changed nothing: ' + from); return s.replace(from, () => to); };
const MUTANTS = [
  ['the old insets', (c, j) => [sub(c, '.vk-grad__bar{position:absolute;left:0;right:0;', '.vk-grad__bar{position:absolute;left:6px;right:6px;'), j], /extents of its column/],
  ['centred pointers at the ends', (c, j) => [sub(c, 'clip-path:polygon(calc(max(0px,var(--x) - 4px) - var(--l)) 100%,calc(var(--x) - var(--l)) 0,calc(min(100cqw,var(--x) + 4px) - var(--l)) 100%);', 'clip-path:polygon(0 100%,4px 0,8px 100%);'), j], /pointer at 0% is upright/],
  ['a pointer box past the ends', (c, j) => [sub(sub(c, 'left:calc(var(--l) - var(--b));', 'left:calc(var(--x) - 4px - var(--b));'), 'clip-path:polygon(calc(max(0px,var(--x) - 4px) - var(--l)) 100%,calc(var(--x) - var(--l)) 0,calc(min(100cqw,var(--x) + 4px) - var(--l)) 100%);', 'clip-path:polygon(max(0px,4px - var(--x)) 100%,4px 0,min(8px,100cqw - var(--x) + 4px) 100%);'), j], /sticks out of a/],
  ['the colour row wraps', (c, j) => [sub(sub(c, '.vk-row.vk-grad__colour{gap:6px;}', ''), '.vk-row.vk-grad__colour .vk-row__label{white-space:nowrap;}', ''), j], /holds one line at 236px/],
  ['centred squares at the ends', (c, j) => [sub(c, 'left:calc(clamp(var(--o),var(--x) - var(--m) / 2,100cqw - var(--m) - var(--o)) - var(--b));', 'left:calc(var(--x) - var(--m) / 2 - var(--b));'), j], /square at 0% stops flush/],
  ['a lone Position that does not span', (c, j) => [sub(c, '.vk-grad__nums > :only-child,.vk-grad__nums:has(> [hidden]) > *{grid-column:1 / -1;}', ''), j], /Position alone takes it/],
  ['a step per press', (c, j) => [c, sub(j, "if (run) win.clearTimeout(run); else begin('Move stop');", "if (run) { win.clearTimeout(run); commit(); } begin('Move stop');")], /run of presses/],
  ['keys that reach the app', (c, j) => [c, sub(j, 'const own = () => { e.preventDefault(); e.stopPropagation(); };', 'const own = () => { e.preventDefault(); };')], /never reach the app|stay in the editor/],
  ['a run left open under another key', (c, j) => [c, sub(j, "if (!/^(Shift|Control|Alt|AltGraph|Meta)$/.test(k)) flush(); return;", 'return;')], /another plain key/],
  ['a run left open under a press', (c, j) => [c, sub(j, "doc.addEventListener('pointerdown', flush, true);", '')], /press anywhere/],
  ['Tab or undo gets through a drag', (c, j) => [c, sub(j, 'if (drag) { e.preventDefault(); e.stopPropagation(); return; }', "if (drag && e.key !== 'Tab' && !(e.ctrlKey || e.metaKey || e.altKey)) { e.preventDefault(); e.stopPropagation(); return; }")], /Tab and undo during a drag/],
  ['a plain app key gets through a drag', (c, j) => [c, sub(j, 'if (drag) { e.preventDefault(); e.stopPropagation(); return; }', "if (drag && e.key !== 'v') { e.preventDefault(); e.stopPropagation(); return; }")], /no key does anything during a drag/],
  ['a drag that loses the pointer never ends', (c, j) => [c, sub(j, "b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', lost);", "b.addEventListener('pointercancel', end);")], /loses the pointer/],
  ['keys that act during a drag', (c, j) => [c, sub(j, 'if (drag) { e.preventDefault(); e.stopPropagation(); return; }', '')], /no key does anything during a drag/],
  ['a run left open for undo', (c, j) => [c, sub(j, 'if (e.ctrlKey || e.metaKey || e.altKey) { flush(); return; }', 'if (e.ctrlKey || e.metaKey || e.altKey) return;')], /committed before the app sees it/],
  ['the pick after a delete goes after', (c, j) => [c, sub(j, "once('Remove stop', () => { sel = Math.max(0, i - 1);", "once('Remove stop', () => { sel = Math.min(i, st.length - 2);")], /Delete removes and the pick goes to the stop before/],
  ['a fixed end that offers Delete', (c, j) => [c, sub(j, "kept || n <= 2 ? GST_TIP_KEPT : GST_TIP_STOP", 'GST_TIP_STOP')], /fixed end stop says no Delete/],
  ['no slack before removal', (c, j) => [c, sub(j, 'export const GST_OFF = 30;', 'export const GST_OFF = 0;')], /within 30px of the bar keeps/],
  ['a cancelled drag that removes', (c, j) => [c, sub(j, "if (gone && ev.type === 'pointercancel')", "if (gone && ev.type === 'never')")], /cancelled drag never removes/],
  ['update() acted on while reporting', (c, j) => [c, sub(j, 'if (drag || calling) return;', 'if (drag) return;')], /calls update[(][)] while the editor reports/],
  ['fixed ends that give way', (c, j) => [c, sub(j, 'const lo = () => (fixed ? 0.01 : 0)', 'const lo = () => 0')], /cannot take a fixed end/],
  ['a disabled scrub that looks live', (c, j) => [sub(c, '.vk-scrub[aria-disabled="true"]{opacity:.38;cursor:default;}', ''), j], /disabled scrub is [.]38/],
  ['a locked disabled scrub dimmed twice', (c, j) => [sub(c, '.is-locked .vk-scrub[aria-disabled="true"]{opacity:1;}', ''), j], /reads 60% once/],
  ['a disabled scrub that brightens', (c, j) => [sub(c, '.vk-scrub[aria-disabled="true"] .vk-scrub__fill{filter:none;}', ''), j], /does not brighten/],
  ["the app's bar blend ignored", (c, j) => [c, sub(j, '(o.barCss && o.barCss(st)) || gstCss(st, alpha)', 'gstCss(st, alpha)')], /bar shows the app's blend/],
  ["the app's colour ignored", (c, j) => [c, sub(j, '(o.colourAt && o.colourAt(st, p)) || gstColourAt(st, p)', 'gstColourAt(st, p)')], /takes the app's colour/],
  ['an added stop turns solid', (c, j) => [c, sub(j, 's.a = at.a == null ? gstColourAt(st, p).a : at.a;', 's.a = at.a == null ? 1 : at.a;')], /keeps the see-through/],
];
for (const [name, mutate, why] of MUTANTS) {
  const [c, j] = mutate(CSS, SRC);
  const bad = await measure(c, j);
  ok(bad.some((m) => why.test(m)), `planted break "${name}" is caught for its own reason (got: ${bad.slice(0, 4).join(' | ') || 'nothing'})`);
}
await b.close();
console.log(`gradient-stops: ${n} checks passed`);
