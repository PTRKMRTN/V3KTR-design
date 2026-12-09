// node test/check.test.mjs [shot.png] (v0.41.231): the apps' tick box (`.vk-check`), measured in a real browser (Edge) from dist/app.css with the repo's own fonts, on the
// specimen entry's own markup: the box is a 16px well that fills with the app colour and a dark tick when on, hover tints it, keyboard focus rings it, a click on the words and
// the Space key toggle the real checkbox, a disabled one does not and takes no hover, and in a dialog the box sits on the dialog's 18px inset, level with the message text.
// Each rule taken out of a copy of the CSS must make a check fail for its reason ("mutation changed nothing" is thrown, so a stale anchor cannot pass).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import dialogs from '../specimen/catalogue/dialogs.mjs';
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
const entry = dialogs.entries.find((e) => e.name === 'Tick box in a dialog');
assert.ok(entry, 'the specimen has the Tick box in a dialog entry');
const demo = entry.html.replace(/\{\{ic:[^}]*\}\}/g, '').replace(/class="vk-modal" style="/g, 'class="vk-modal" style="animation:none;');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1);font-family:var(--sans)">${demo}
<div id="inrow" class="vk-row vk-row--ctl" style="width:300px"><label class="vk-check"><input type="checkbox" class="vk-check__in"><span class="vk-check__box" aria-hidden="true"></span><span class="vk-check__t">In a row</span></label></div>`;
const file = join(tmpdir(), 'v3ktr-check-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const near = (a, c, t = 2) => a.length === 3 && c.length === 3 && a.every((v, i) => Math.abs(v - c[i]) <= t);

async function measure(c, shot) {
  const p = await b.newPage({ viewport: { width: 900, height: 420 }, deviceScaleFactor: 2 }); const bad = [];
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href);
    await p.evaluate(() => document.fonts.load('12px Manrope')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(60);
    const q = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { x: r.x, y: r.y, w: r.width, h: r.height, bg: cs.backgroundColor, color: cs.color, op: cs.opacity }; }, sel);
    const tok = await p.evaluate(() => { const s = getComputedStyle(document.body); return { tx1: s.getPropertyValue('--tx-1').trim(), acc: s.getPropertyValue('--accent').trim(), bg3: s.getPropertyValue('--bg-3').trim(), bg4: s.getPropertyValue('--bg-4').trim(), hov: s.getPropertyValue('--hover').trim(), on: s.getPropertyValue('--on-accent').trim() }; });
    const toRgb = (hex) => { const n = parseInt(hex.replace('#', ''), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
    const dlg = '.vk-modal .vk-check';
    const box = await q(dlg + ' .vk-check__box'), lab = await q(dlg), msg = await q('.vk-modal__msg'), t = await q(dlg + ' .vk-check__t');
    ok(box && box.w === 16 && box.h === 16, `${app}: the box is 16 x 16 (${box && box.w}x${box && box.h})`);
    ok(near(rgb(box.bg), toRgb(tok.bg3)), `${app}: an unticked box rests on --bg-3 (${box.bg})`);
    ok(near(rgb(t.color), toRgb(tok.tx1)), `${app}: the label is --tx-1 (${t.color})`);
    ok(lab.h >= 26 - 0.5, `${app}: the row is at least --row-h tall (${lab.h})`);
    ok(Math.abs(box.x - (msg.x + 18)) <= 1 && Math.abs(t.x - (box.x + 16 + 9)) <= 1, `${app}: in a dialog the box starts on the 18px inset, the label 9px after it (${box.x - msg.x}, ${t.x - box.x - 16})`);
    // click on the words toggles the real checkbox; the box fills with the accent
    await p.click(dlg + ' .vk-check__t'); await p.mouse.move(5, 5);
    ok(await p.evaluate(() => document.querySelector('.vk-modal .vk-check__in').checked), `${app}: a click on the words ticks the real checkbox`);
    const on = await q(dlg + ' .vk-check__box');
    ok(near(rgb(on.bg), toRgb(tok.acc)), `${app}: a ticked box is the app colour (${on.bg})`);
    const tick = await p.evaluate(() => { const cs = getComputedStyle(document.querySelector('.vk-modal .vk-check__box'), '::after'); return { bg: cs.backgroundColor, mask: cs.webkitMaskImage || cs.maskImage }; });
    ok(near(rgb(tick.bg), toRgb(tok.on)) && /svg/.test(tick.mask), `${app}: the tick is drawn in --on-accent (${tick.bg})`);
    await p.hover(dlg); ok(near(rgb((await q(dlg + ' .vk-check__box')).bg), toRgb(tok.hov)), `${app}: a hovered ticked box is --hover`);
    await p.mouse.move(5, 5);
    // keyboard: Space toggles, focus rings the box
    await p.focus('.vk-modal .vk-check__in'); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Space');
    ok(!(await p.evaluate(() => document.querySelector('.vk-modal .vk-check__in').checked)), `${app}: Space unticks it`);
    const ring = await p.evaluate(() => { const cs = getComputedStyle(document.querySelector('.vk-modal .vk-check__box')); return { w: cs.outlineWidth, st: cs.outlineStyle }; });
    ok(ring.st !== 'none' && parseFloat(ring.w) > 0, `${app}: keyboard focus rings the box (${ring.st} ${ring.w})`);
    await p.mouse.move(5, 5);
    // hover on an unticked box tints toward the app colour
    await p.evaluate(() => document.activeElement.blur()); await p.hover('.vk-modal .vk-check');
    const hv = await q(dlg + ' .vk-check__box'); ok(!near(rgb(hv.bg), toRgb(tok.bg3), 1), `${app}: hover tints an unticked box (${hv.bg})`);
    await p.mouse.move(5, 5);
    // disabled: dimmed, no toggle, no hover
    const dis = '[aria-disabled="true"].vk-check';
    const d0 = await q(dis); ok(parseFloat(d0.op) < 0.5, `${app}: a disabled tick box is dimmed (${d0.op})`);
    await p.hover(dis).catch(() => {}); const dbox = await q(dis + ' .vk-check__box'); ok(near(rgb(dbox.bg), toRgb(tok.bg3)), `${app}: a disabled box takes no hover (${dbox.bg})`);
    await p.click(dis, { force: true }); ok(!(await p.evaluate(() => document.querySelector('[aria-disabled="true"] input').checked)), `${app}: a disabled box does not tick`);
    await p.mouse.move(5, 5);
    // in a row the box is one step lighter
    const rb = await q('#inrow .vk-check__box'); ok(near(rgb(rb.bg), toRgb(tok.bg4)), `${app}: inside a row the box rests on --bg-4 (${rb.bg})`);
    if (shot && app === 'processor') await p.screenshot({ path: shot });
  }
  await p.close(); return bad;
}
const shot = process.argv[2];
const base = await measure(css, shot);
assert.deepEqual(base, [], 'the real CSS passes every check:\n' + base.join('\n'));
function mut(from, to) { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); }
const MUTANTS = [
  ['a 20px box', mut('.vk-check__box{box-sizing:border-box;width:16px;height:16px;', '.vk-check__box{box-sizing:border-box;width:20px;height:20px;'), /the box is 16 x 16/],
  ['the ticked fill taken out', mut('.vk-check__in:checked + .vk-check__box{background:var(--accent);', '.vk-check__in:checked + .vk-check__box{'), /ticked box is the app colour/],
  ['the tick drawn in the wrong colour', mut('background:var(--on-accent);-webkit-mask:url', 'background:var(--tx-0);-webkit-mask:url'), /the tick is drawn in --on-accent/],
  ['no hover tint', mut('.vk-check:hover .vk-check__box{background:color-mix(in srgb,var(--accent) var(--tint-ctrl),var(--bg-3));}', ''), /hover tints an unticked box/],
  ['no focus ring', mut('.vk-check__in:focus-visible + .vk-check__box{outline:var(--focus-ring);outline-offset:var(--focus-offset);}', ''), /keyboard focus rings the box/],
  ['disabled not dimmed', mut('.vk-check:has(> .vk-check__in:disabled){opacity:.38;cursor:not-allowed;}', '.vk-check:has(> .vk-check__in:disabled){cursor:not-allowed;}'), /disabled tick box is dimmed/],
  ['disabled still hovers', mut('.vk-check[aria-disabled="true"]:hover .vk-check__box,.vk-check:has(> .vk-check__in:disabled):hover .vk-check__box{background:var(--bg-3);}', ''), /disabled box takes no hover/],
  ['the dialog inset taken out', mut('.vk-modal > .vk-check{padding:0 18px 14px;}', ''), /on the 18px inset/],
  ['the label dimmed to --tx-3', mut('min-height:var(--row-h);position:relative;font-size:12px;color:var(--tx-1);', 'min-height:var(--row-h);position:relative;font-size:12px;color:var(--tx-3);'), /label is --tx-1/],
  ['no lighter box in a row', mut('.vk-row .vk-check__box{background:var(--bg-4);}', ''), /inside a row the box rests on --bg-4/],
];
for (const [name, c, expect] of MUTANTS) {
  const bad = await measure(c); assert.ok(bad.some((m) => expect.test(m)), `planted break "${name}" must fail "${expect}"; got: ${bad.slice(0, 3).join(' | ') || 'nothing'}`);
}
await b.close();
console.log(`check: the real CSS passes in 4 app colours, ${MUTANTS.length} planted breaks each fail for their reason`);
