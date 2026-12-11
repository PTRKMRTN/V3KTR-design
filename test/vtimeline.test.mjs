// node test/vtimeline.test.mjs: the canvas timeline strip (v0.41.239) sits where PROCESSOR's and DIMENSOR's do, and lifts a pinned toast while it shows. Negative control: without its scrub rule the strip falls apart.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = createRequire('E:/00 CLAUDE APPS/V3KTR-kompositor/package.json')('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8');
const html = (c) => `<!doctype html><meta charset=utf-8><style>${c}body{margin:0}</style><body><div id="vp" class="vk-vtimeline-host" style="position:relative;width:1232px;height:800px"><div class="vk-vtimeline" id="tl"><button type="button" class="vk-play" id="play">▶</button><div class="vk-scrub" id="bar"><div class="vk-scrub__fill"></div><span class="vk-scrub__label">Loop</span><span class="vk-scrub__val">2.73 / 6.0s</span></div><button type="button" class="vk-mute" id="mute" hidden></button></div></div>`;
const b = await chromium.launch({ channel: 'msedge' });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const read = (p) => p.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); const v = r('vp'), t = r('tl'), s = r('bar'), pl = r('play'), m = r('mute');
  return { width: t.width, left: t.left - v.left, right: v.right - t.right, up: v.bottom - t.bottom, gap: s.left - pl.right, play: [pl.width, pl.height], bar: s.height, end: t.right - s.right, mute: m.width, extra: getComputedStyle(document.getElementById('vp')).getPropertyValue('--vp-bars-extra').trim() }; });
try {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); await p.setContent(html(css));
  const r = await read(p);
  ok(r.width === 520 && Math.abs(r.left - r.right) < 1, `520px wide and centred (${r.width}, ${r.left}/${r.right})`);
  ok(r.up === 86, `one bar step above the bottom toolbar (${r.up}px up)`);
  ok(r.gap === 2 && r.play.join() === '26,26' && r.bar === 26 && r.end === 0, `play square, 2px, scrub to the end (${r.gap}, ${r.play}, ${r.bar}, ${r.end})`);
  ok(r.mute === 0, 'a hidden mute takes no room');
  ok(r.extra === '1', 'a pinned toast in the viewport is told to rise (' + r.extra + ')');
  await p.evaluate(() => { document.getElementById('mute').hidden = false; });
  const m = await read(p); ok(m.mute === 26 && m.end === 28, `mute at the right end (${m.mute}, ${m.end})`);
  await p.evaluate(() => { document.getElementById('vp').style.width = '400px'; });
  const s = await read(p); ok(s.width === 356, 'in a narrow viewport it keeps the window margin (' + s.width + ')');
  await p.evaluate(() => { document.getElementById('tl').hidden = true; });
  const h = await read(p); ok(h.width === 0 && h.extra !== '1', 'hidden: gone, and the toast comes down');
  const bare = css.replace('.vk-vtimeline > .vk-scrub{flex:1;min-width:0;margin:0;}', ''); assert.ok(bare.length < css.length, 'the negative control really removed the rule');
  await p.setContent(html(bare)); ok((await read(p)).end > 1, 'NEGATIVE CONTROL: without the scrub rule the strip is not filled');
  console.log(`vtimeline: ${n} checks passed`);
} finally { await b.close(); }
