// node test/empty-thumb.test.mjs: the empty-state body colour and the disabled thumbnail (v0.41.200, INCEPTOR follow-ups), measured in a real browser (Edge) from dist/app.css.
// Mutants: each rule removed from the CSS text must make a check fail ("mutation changed nothing" is rethrown, so a stale anchor cannot pass).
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
const css = (readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'themes/themes.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8')).replace(/\r\n/g, '\n');
const pic = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><rect width="96" height="64" fill="#4d9bff"/></svg>');
const page = (c, app = 'inceptor') => `<!doctype html><meta charset=utf-8><style>${c}</style><body data-app="${app}" style="margin:0;background:var(--bg-1)">
<div style="padding:20px;display:flex;gap:16px"><div id="g2" style="background:var(--bg-2);padding:8px"><div class="vk-empty" id="e2"><div class="vk-empty__title">A blank canvas</div><div class="vk-empty__body" id="b2">Load example art to start from something.</div></div></div>
<div id="g3" style="background:var(--bg-3);padding:8px"><div class="vk-empty"><div class="vk-empty__body" id="b3">Nothing here yet.</div></div></div></div>
<div style="padding:20px;display:flex;gap:16px;background:var(--bg-1)">
<div class="vk-thumb" id="t" style="width:96px;height:64px"><img src="${pic}" alt="" style="width:100%;height:100%;display:block"></div>
<div class="vk-thumb" id="td" aria-disabled="true" style="width:96px;height:64px"><img src="${pic}" alt="" style="width:100%;height:100%;display:block"></div>
<div class="vk-thumb vk-thumb--card" id="c" style="width:96px"><div class="vk-thumb__pic"><img src="${pic}" alt="" style="width:100%;height:64px;display:block"></div><span class="vk-thumb__label">Plain</span></div>
<div class="vk-thumb vk-thumb--card" id="cd" aria-disabled="true" style="width:96px"><div class="vk-thumb__pic"><img src="${pic}" alt="" style="width:100%;height:64px;display:block"></div><span class="vk-thumb__label">Disabled</span></div>
<div class="vk-thumb is-selected" id="tsd" aria-disabled="true" style="width:96px;height:64px"><img src="${pic}" alt="" style="width:100%;height:100%;display:block"></div>
<div class="vk-thumb vk-thumb--card is-selected" id="csd" aria-disabled="true" style="width:96px"><div class="vk-thumb__pic"><img src="${pic}" alt="" style="width:100%;height:64px;display:block"></div><span class="vk-thumb__label">Chosen</span></div></div>`;
const b = await chromium.launch({ channel: 'msedge' });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
async function measure(c) {
  const p = await b.newPage({ viewport: { width: 900, height: 500 } }); const bad = [];
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    await p.setContent(page(c, app)); await p.waitForTimeout(80);
    const r = await p.evaluate(() => {
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgb = (col) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = col; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = ([R, G, B]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(R) + 0.7152 * f(G) + 0.0722 * f(B); };
      const ratio = (a, bb) => { const x = lum(rgb(a)), y = lum(rgb(bb)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const cs = (e, k) => getComputedStyle(e)[k], q = (s) => document.querySelector(s);
      const tok = (v) => { const d = document.createElement('div'); d.style.color = `var(${v})`; document.body.append(d); const o = getComputedStyle(d).color; d.remove(); return o; };
      return { body2: cs(q('#b2'), 'color'), tx2hi: tok('--tx-2-hi'), c2: ratio(cs(q('#b2'), 'color'), getComputedStyle(q('#g2')).backgroundColor), c3: ratio(cs(q('#b3'), 'color'), getComputedStyle(q('#g3')).backgroundColor) };
    });
    if (r.body2 !== r.tx2hi) bad.push(`${app}: the empty-state body is --tx-2-hi (${r.body2} against ${r.tx2hi})`);
    if (r.c2 < 4.5 || r.c3 < 4.5) bad.push(`${app}: the empty-state body is at least 4.5:1 on --bg-2 and --bg-3 (${r.c2.toFixed(2)}, ${r.c3.toFixed(2)})`);
  }
  await p.setContent(page(c)); await p.waitForTimeout(80);
  const wash = async (sel, pseudoOf) => { await p.hover(sel); await p.waitForTimeout(60); return p.evaluate(([s, po]) => getComputedStyle(document.querySelector(po || s), '::after').opacity, [sel, pseudoOf]); };
  const o = await p.evaluate(() => { const cs = (e, k) => getComputedStyle(document.querySelector(e))[k]; return { t: cs('#t', 'opacity'), td: cs('#td', 'opacity'), cd: cs('#cd', 'opacity'), cur: cs('#td', 'cursor'), curc: cs('#cd', 'cursor'), pe: cs('#td', 'pointerEvents'), pec: cs('#cd', 'pointerEvents') }; });
  if (o.t !== '1') bad.push('an enabled thumbnail is not dimmed (' + o.t + ')');
  if (o.td !== '0.38' || o.cd !== '0.38') bad.push(`a disabled thumbnail and card are dimmed to 0.38 (${o.td}, ${o.cd})`);
  if (o.cur !== 'not-allowed' || o.curc !== 'not-allowed') bad.push(`a disabled thumbnail has the not-allowed cursor (${o.cur}, ${o.curc})`);
  if (o.pe === 'none' || o.pec === 'none') bad.push('a disabled thumbnail keeps the pointer, so its tip can show');
  const w = await wash('#t'), wd = await wash('#td'); if (!(parseFloat(w) > 0)) bad.push('an enabled thumbnail washes on hover (negative control: ' + w + ')'); if (parseFloat(wd) !== 0) bad.push('a disabled thumbnail does not wash on hover (' + wd + ')');
  await p.hover('#c'); await p.waitForTimeout(60);
  const lab = await p.evaluate(() => ({ a: getComputedStyle(document.querySelector('#c .vk-thumb__label')).backgroundColor, w: getComputedStyle(document.querySelector('#c .vk-thumb__pic'), '::after').opacity }));
  await p.hover('#cd'); await p.waitForTimeout(60);
  const labd = await p.evaluate(() => ({ a: getComputedStyle(document.querySelector('#cd .vk-thumb__label')).backgroundColor, w: getComputedStyle(document.querySelector('#cd .vk-thumb__pic'), '::after').opacity, rest: (() => { const d = document.createElement('div'); d.style.background = 'var(--bg-2)'; document.body.append(d); const v = getComputedStyle(d).backgroundColor; d.remove(); return v; })() }));
  if (!(parseFloat(lab.w) > 0) || lab.a === labd.rest) bad.push('an enabled card washes its picture and tints its label on hover (negative control)');
  if (parseFloat(labd.w) !== 0) bad.push('a disabled card does not wash its picture on hover (' + labd.w + ')');
  if (labd.a !== labd.rest) bad.push('a disabled card keeps its label on --bg-2 on hover (' + labd.a + ' against ' + labd.rest + ')');
  // selected AND disabled keeps its selection under the pointer (the hover rules skip .is-selected)
  const wsd = await wash('#tsd'); if (parseFloat(wsd) !== 1) bad.push('a selected disabled thumbnail keeps its wash on hover (' + wsd + ')');
  await p.hover('#csd'); await p.waitForTimeout(60);
  const csd = await p.evaluate(() => ({ w: getComputedStyle(document.querySelector('#csd .vk-thumb__pic'), '::after').opacity, a: getComputedStyle(document.querySelector('#csd .vk-thumb__label')).backgroundColor, acc: (() => { const d = document.createElement('div'); d.style.background = 'var(--accent)'; document.body.append(d); const v = getComputedStyle(d).backgroundColor; d.remove(); return v; })() }));
  if (parseFloat(csd.w) !== 1 || csd.a !== csd.acc) bad.push('a selected disabled card keeps its wash and its accent label on hover (' + csd.w + ', ' + csd.a + ' against ' + csd.acc + ')');
  await p.close(); return bad;
}
const sub = (from, to) => { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); };
try {
  const bad = await measure(css); ok(!bad.length, bad.join('; '));
  for (const [name, c] of [
    ['the empty-state body goes back to --tx-2', sub('max-width:30ch;color:var(--tx-2-hi);', 'max-width:30ch;')],
    ['a disabled thumbnail is not dimmed', sub('.vk-thumb[aria-disabled="true"],.vk-thumb--card[aria-disabled="true"]{opacity:.38;cursor:not-allowed;}', '.vk-thumb[aria-disabled="true"],.vk-thumb--card[aria-disabled="true"]{cursor:not-allowed;}')],
    ['a disabled thumbnail has no not-allowed cursor', sub('{opacity:.38;cursor:not-allowed;}\n.vk-thumb[aria-disabled="true"]:not(.is-selected):hover::after', '{opacity:.38;}\n.vk-thumb[aria-disabled="true"]:not(.is-selected):hover::after')],
    ['a disabled thumbnail still washes', sub('.vk-thumb[aria-disabled="true"]:not(.is-selected):hover::after,.vk-thumb[aria-disabled="true"]:not(.is-selected).is-hover::after{opacity:0;}', '')],
    ['a disabled card still washes its picture', sub('.vk-thumb--card[aria-disabled="true"]:not(.is-selected):hover .vk-thumb__pic::after,.vk-thumb--card[aria-disabled="true"]:not(.is-selected).is-hover .vk-thumb__pic::after{opacity:0;}', '')],
    ['the thumbnail hover rule overrides a selected one', sub('.vk-thumb[aria-disabled="true"]:not(.is-selected):hover::after,.vk-thumb[aria-disabled="true"]:not(.is-selected).is-hover::after', '.vk-thumb[aria-disabled="true"]:hover::after,.vk-thumb[aria-disabled="true"].is-hover::after')],
    ['the card wash overrides a selected one', sub('.vk-thumb--card[aria-disabled="true"]:not(.is-selected):hover .vk-thumb__pic::after,.vk-thumb--card[aria-disabled="true"]:not(.is-selected).is-hover .vk-thumb__pic::after', '.vk-thumb--card[aria-disabled="true"]:hover .vk-thumb__pic::after,.vk-thumb--card[aria-disabled="true"].is-hover .vk-thumb__pic::after')],
    ['the card label rule overrides a selected one', sub('.vk-thumb--card[aria-disabled="true"]:not(.is-selected):hover .vk-thumb__label,.vk-thumb--card[aria-disabled="true"]:not(.is-selected).is-hover .vk-thumb__label', '.vk-thumb--card[aria-disabled="true"]:hover .vk-thumb__label,.vk-thumb--card[aria-disabled="true"].is-hover .vk-thumb__label')],
    ['a disabled card still tints its label', sub('.vk-thumb--card[aria-disabled="true"]:not(.is-selected):hover .vk-thumb__label,.vk-thumb--card[aria-disabled="true"]:not(.is-selected).is-hover .vk-thumb__label{background:var(--bg-2);color:var(--tx-1);}', '')],
  ]) { const m = await measure(c); ok(m.length > 0, 'MUTANT CAUGHT: ' + name); }
  console.log(`empty-thumb: ${n} checks passed`);
} finally { await b.close(); }
