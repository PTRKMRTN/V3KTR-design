// node test/layer-warn.test.mjs [shot.png]: the warning mark on a closed stack row (.vk-layer__warn, v0.41.224), measured in a real
// browser (Edge) from dist/app.css: its size and colour, that a long name gives way to it on one line,
// that the row is no taller with it, its hover (handed over from the row, solid on a selected row), focus ring and [hidden].
// Each planted break below must make the checks fail.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'themes/themes.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8');
const row = (id, name, extra) => `<div class="vk-layer" style="width:240px;gap:6px"><span class="vk-layer__name" id="${id}-n">${name}</span><button type="button" class="vk-layer__warn" id="${id}" data-tip="Warning" data-tip-desc="Moves letters out of their cells." aria-label="Warning: Moves letters out of their cells." ${extra}><svg viewBox="0 0 93 277" fill="currentColor" aria-hidden="true"><path d="M0 162.5V0h92.5v162.5zM92.5 184.4V277H0v-92.6z"/></svg></button><span class="vk-tag">Object</span></div>`;
const html = (sheet) => `<style>${sheet}</style><body data-app="inceptor" style="margin:0;padding:12px;background:var(--bg-1)">${row('a', 'Depth sheets', '')}${row('b', 'A very long effect name that cannot possibly fit on one line of this row', '')}${row('c', 'Repeat', 'hidden')}${row('d', 'Fog<small>A second line far too long to fit beside the mark on this row</small>', '')}${probes}</body>`;
const probes = '<i id="rest" style="background:var(--bg-2)"></i><i id="tint" style="background:color-mix(in srgb,var(--accent) var(--tint-hover),var(--bg-2))"></i><i id="solid" style="background:var(--accent);color:var(--on-accent)"></i>';
const b = await chromium.launch({ channel: 'msedge' });
async function run(sheet, shot) {
  const p = await b.newPage(); let n = 0; const bad = [];
  const need = (c, m) => { n++; if (!c) bad.push(m); };
  await p.setContent(html(sheet));
  const at = (id) => p.evaluate((id) => { const e = document.getElementById(id), cs = getComputedStyle(e), r = e.getBoundingClientRect(), s = e.querySelector('svg').getBoundingClientRect(), nm = document.getElementById(id + '-n');
    return { w: r.width, h: r.height, sh: s.height, color: cs.color, bg: cs.backgroundColor, outline: cs.outlineStyle, cursor: cs.cursor, display: cs.display, cut: nm.scrollWidth > nm.clientWidth, nameEnd: nm.getBoundingClientRect().right, left: r.left, right: r.right, rowRight: e.parentElement.getBoundingClientRect().right }; }, id);
  const a = await at('a'), long = await at('b'), hid = await at('c');
  need(a.w === 22 && a.h === 22 && a.sh === 12, 'the mark is a 22px square with a 12px drawing (' + [a.w, a.h, a.sh] + ')');
  need(a.color === 'rgb(249, 194, 0)' && a.bg === 'rgba(0, 0, 0, 0)' && a.cursor === 'pointer', 'caution yellow, no fill, a pointer (' + [a.color, a.bg, a.cursor] + ')');
  need(long.cut && long.w === 22 && long.nameEnd <= long.left && long.right <= long.rowRight, 'a long name gives way and the mark keeps its 22px (' + [long.cut, long.w] + ')');
  const tall = await p.evaluate(() => ['a-n', 'b-n'].map((id) => document.getElementById(id).getBoundingClientRect().height));
  need(tall[0] === tall[1], 'a long name stays on one line (' + tall + ')');
  need(hid.display === 'none', 'hidden (the row is open) hides it');
  const sub = await p.evaluate(() => { const e = document.querySelector('#d-n small'), c = getComputedStyle(e); return [e.scrollWidth > e.clientWidth, c.overflowX, c.textOverflow]; });
  need(sub.join() === 'true,hidden,ellipsis', 'a long second line is cut with an ellipsis too (' + sub + ')');
  const rows = await p.evaluate(() => { const w = document.getElementById('a'), r = w.parentElement, on = r.getBoundingClientRect().height; w.hidden = true; const off = r.getBoundingClientRect().height; w.hidden = false; return [on, off]; });
  need(rows[0] === rows[1], 'the row is no taller with the mark (' + rows + ')');
  const probe = await p.evaluate(() => { const c = (id) => getComputedStyle(document.getElementById(id)); return { rest: c('rest').backgroundColor, tint: c('tint').backgroundColor, solid: c('solid').backgroundColor, ink: c('solid').color }; });
  const rowBg = () => p.evaluate(() => getComputedStyle(document.getElementById('a').parentElement).backgroundColor);
  const select = (on) => p.evaluate((on) => document.getElementById('a').parentElement.classList.toggle('is-active', on), on);
  await p.hover('#a'); const h = await at('a'), under = await rowBg();
  need(h.bg === probe.tint && under === probe.rest, 'hover: the mark takes the row tint and the row rests (' + [h.bg, under] + ')');
  await select(true); await p.mouse.move(600, 400); const sel = await rowBg(); await p.hover('#a'); const s = await at('a'), selUnder = await rowBg();
  need(selUnder === sel && s.bg === probe.solid && s.color === probe.ink, 'selected: the row stays, the mark takes the solid app colour (' + [selUnder, s.bg, s.color] + ')');
  await select(false);
  await p.mouse.move(600, 400); await p.keyboard.press('Tab'); const f = await at('a'); need(f.outline !== 'none', 'the keyboard shows a ring');
  if (shot) await p.screenshot({ path: shot, clip: { x: 0, y: 0, width: 270, height: 150 } });
  await p.close(); return { n, bad };
}
try {
  const real = await run(css, process.argv[2]); assert.deepEqual(real.bad, []);
  const breaks = [['no mark rule', '.vk-layer__warn{margin-block:-4px;flex:none;', '.vk-layer__gone{flex:none;'],
    ['the row grows', '.vk-layer__warn{margin-block:-4px;', '.vk-layer__warn{'],
    ['the second line cut bare', '.vk-layer:has(.vk-layer__warn) .vk-layer__name small{', '.vk-layer__gone .vk-layer__name small{'],
    ['the name wraps', '.vk-layer:has(.vk-layer__warn) .vk-layer__name{', '.vk-layer__gone .vk-layer__name{'],
    ['the row keeps its tint under the mark', '.vk-layer:has(.vk-layer__warn:hover):not(.is-active){background:var(--bg-2);}', ''],
    ['no solid hover on a selected row', '.vk-layer.is-active .vk-layer__warn:hover{background:var(--accent);color:var(--on-accent);}', ''], ['not yellow', 'color:var(--status-caution);cursor:pointer;}', 'color:var(--tx-1);cursor:pointer;}'],
    ['a wider mark', 'width:22px;height:22px;display:inline-flex', 'width:30px;height:22px;display:inline-flex'], ['no hidden rule', '.vk-layer__warn[hidden]{display:none;}', ''], ['no hover', '.vk-layer__warn:hover,.vk-layer__warn.is-hover{background:color-mix(in srgb,var(--accent) var(--tint-hover),var(--bg-2));}', '']];
  for (const [name, from, to] of breaks) { assert.ok(css.includes(from), 'planted break has its target: ' + name); const r = await run(css.replace(from, to)); assert.ok(r.bad.length, 'planted break not seen: ' + name); }
  console.log(`layer-warn: ${real.n} checks passed, ${breaks.length} planted breaks seen`);
} finally { await b.close(); }
