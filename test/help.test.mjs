// node test/help.test.mjs: drives interactions/help.js in a real browser (Edge via Playwright from a sibling checkout).
// Checks the approved behaviour: hover opens after ~400 ms (not before), warm mode (the next tip at once, cold again
// after 500 ms off every target), keyboard focus opens at once, a press / leave / blur / Esc closes it, aria-describedby is
// set while open, Helper Text is off by default and shows .vk-param-desc only while on, and keyLabel is platform-aware.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/dist/app.css">
<body data-app="processor" style="background:#212121;padding:40px">
<button id="a" class="vk-btn" data-tip="Randomise" data-tip-desc="Roll new settings for this effect" data-tip-key="Ctrl+R"><span id="a2">Randomise</span></button>
<button id="b" class="vk-btn" data-tip="Reset" data-tip-desc="Put every parameter back" style="margin-left:40px">Reset</button>
<button id="same" tabindex="-1" class="vk-btn" data-tip="Zigzag" style="margin-left:40px">Zigzag</button>
<button id="spaced" tabindex="-1" class="vk-btn" data-tip="Zig zag" style="margin-left:40px">Zig
   zag</button>
<button id="icon" tabindex="-1" class="vk-btn" data-tip="Zigzag" style="margin-left:40px"><svg width="14" height="14"></svg></button>
<button id="notip" tabindex="-1" style="margin-left:40px">No tip</button>
<div>${['long', 'whole', 'sliver', 'zoomed', 'zoomcut', 'self'].map((id) => {
  const name = id === 'long' || id === 'self' ? 'A very long preset name that cannot fit' : 'Caption two';
  const cell = 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px 0 8px';
  const wide = id === 'long' || id === 'self' ? 'max-width:120px;' : '';
  return id === 'self' ? `<span id="${id}" data-tip="${name}" style="${cell};${wide}display:inline-block">${name}</span>`
    : `<span class="vk-tags__tag"${id.startsWith('zoom') ? ' style="zoom:1.5"' : ''}><span class="vk-tags__t" id="${id}" data-tip="${name}">${name}</span></span>`;
}).join(' ')}</div>
<div id="scrollArea" style="height:150px;overflow:auto;margin-top:20px;background:#2b2b2b">
  <div style="height:400px"></div>
  <button id="c" class="vk-btn" data-tip="Reseed" data-tip-desc="New random seed" style="display:block">Reseed</button>
  <div style="height:400px"></div>
</div>
<div id="out" style="height:200px"></div>
<div id="host" style="margin-top:10px"><button id="play" tabindex="-1" class="vk-btn" data-tip="Play" data-tip-desc="Space">Play</button></div>
<div class="vk-scrub">Radius</div><div class="vk-param-desc" id="pd">How far the sharpening reaches.</div>
<script type="module">
import { installTips, helperText, keyLabel } from '/interactions/help.js';
window.uninstall = installTips(); window.help = helperText('test'); window.keyLabel = keyLabel;
window.rerender = () => { const h = document.getElementById('host'); h.innerHTML = '<button id="play" tabindex="-1" class="vk-btn" data-tip="Pause" data-tip-desc="Space">Pause</button>'; };
document.getElementById('play').addEventListener('click', () => window.rerender());
window.clicks = 0; document.getElementById('a').addEventListener('click', () => window.clicks++);
</script>`;
const srv = createServer(async (q, s) => {
  if (q.url === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(PAGE); }
  try { const d = await readFile(ROOT + q.url.slice(1)); s.writeHead(200, { 'content-type': q.url.endsWith('.js') ? 'text/javascript' : 'text/css' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
});
await new Promise((r) => srv.listen(0, r));
const url = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch({ channel: 'msedge' });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
try {
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(url); await p.waitForFunction(() => window.help);
  const shown = () => p.evaluate(() => document.querySelector('.vk-tip').classList.contains('is-shown'));
  const text = () => p.evaluate(() => document.querySelector('.vk-tip').textContent);
  // hover: not at 250 ms, yes by 550 ms; crossing a child doesn't restart the delay
  await p.hover('#a'); await p.waitForTimeout(250); ok(!(await shown()), 'hover: not open at 250 ms');
  await p.hover('#a2'); await p.waitForTimeout(300); ok(await shown(), 'hover: open by ~550 ms, child crossing did not restart it');
  ok((await text()).includes('Randomise') && (await text()).includes('Roll new settings'), 'tip has name + description');
  ok(await p.evaluate(() => document.getElementById('a').getAttribute('aria-describedby')?.startsWith('vk-tip-')), 'aria-describedby set while open');
  await p.mouse.move(5, 300); await p.waitForTimeout(60); ok(!(await shown()), 'leave closes');
  // warm mode: straight after one tip, the next control's tip opens at once; after 600 ms off every target it's cold again
  await p.hover('#b'); await p.waitForTimeout(80); ok((await shown()) && (await text()).startsWith('Reset'), 'warm: the next tip opens at once');
  await p.mouse.move(5, 300); await p.waitForTimeout(650); await p.hover('#a'); await p.waitForTimeout(150); ok(!(await shown()), 'cold again after 650 ms off every target');
  await p.waitForTimeout(400); ok(await shown(), 'cold: opens after the full delay');
  await p.mouse.move(5, 300); await p.waitForTimeout(650);
  ok(!(await p.evaluate(() => document.getElementById('a').hasAttribute('aria-describedby'))), 'aria-describedby removed on close');
  // keyboard focus: immediate
  await p.mouse.click(5, 300); await p.keyboard.press('Tab'); await p.waitForTimeout(30);
  ok(await shown(), 'keyboard focus opens at once');
  await p.keyboard.press('Escape'); ok(!(await shown()), 'Esc closes');
  await p.keyboard.press('Tab'); await p.waitForTimeout(30); ok((await text()).startsWith('Reset'), 'focus moves the tip to the next control');
  // keyboard focus inside a scroll area (KOMPOSITOR, 2026-10-08): Tabbing to #c makes the browser scroll
  // #scrollArea to bring it into view; that self-caused scroll must not dismiss the tip it just opened
  await p.keyboard.press('Tab'); await p.waitForTimeout(30);
  ok((await text()).startsWith('Reseed'), 'focus reaches the control inside the scroll area');
  ok(await shown(), 'the scroll-into-view the focus itself causes does not dismiss it');
  await p.waitForTimeout(80); ok(await shown(), 'still open 80 ms later (the window the first fix only half-fixed)');
  // a scroll keeps moving while focus stays on the control, any number of times, any delay — it follows, never hides
  for (let i = 0; i < 3; i++) {
    await p.waitForTimeout(100);
    await p.evaluate(() => { const a = document.getElementById('scrollArea'); a.scrollTop += 15; a.dispatchEvent(new Event('scroll', { bubbles: true })); });
    await p.waitForTimeout(20);
  }
  ok(await shown(), 'a scroll while the control is still focused repositions the tip, never hides it');
  // KOMPOSITOR's harder case: a virtualized list detaches the focused row (a real focusout, no scroll at all) and
  // refocuses an equivalent node on the NEXT FRAME, not the same tick. Checking "is it shown 40 ms later" can't
  // tell a deferred-then-cancelled blur apart from an immediate hide-then-reshow (both end up shown either way) —
  // so a MutationObserver counts every time the tip actually loses .is-shown, which must stay zero.
  await p.evaluate(() => {
    window.__hideCount = 0;
    const tipEl = document.querySelector('.vk-tip');
    window.__mo = new MutationObserver(() => { if (!tipEl.classList.contains('is-shown')) window.__hideCount++; });
    window.__mo.observe(tipEl, { attributes: true, attributeFilter: ['class'] });
    const old = document.getElementById('c');
    old.blur();
    requestAnimationFrame(() => { const next = old.cloneNode(true); old.replaceWith(next); next.id = 'c'; next.focus(); });
  });
  await p.waitForTimeout(40);
  const hideCount = await p.evaluate(() => { window.__mo.disconnect(); return window.__hideCount; });
  ok(await shown(), 'a next-frame detach/reinsert/refocus (no scroll) does not leave the tip closed');
  ok(hideCount === 0, `it never actually hides in between — no flicker (${hideCount} hide transitions)`);
  // a scroll on a HOVER-shown tip still hides it (unchanged behaviour for mouse users)
  await p.mouse.click(5, 300); await p.hover('#a'); await p.waitForTimeout(450); ok(await shown(), 'hover opens it');
  await p.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await p.waitForTimeout(20); ok(!(await shown()), 'a scroll still closes a hover-shown tip');
  // back to the scroll-area control and a genuine blur (Tab away) closes it
  await p.mouse.click(5, 300); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(30);
  ok((await text()).startsWith('Reseed'), 'back on the scroll-area control');
  await p.keyboard.press('Tab'); await p.waitForTimeout(180); ok(!(await shown()), 'a genuine Tab away still closes it, once the 150 ms grace window passes');
  // KOMPOSITOR's real bug (v0.41.5, full trace): a focusout on a control with NO data-tip, while no tip is
  // currently showing, must never arm a blur timer — the old guard (`blurEl !== target`) let `null !== null`
  // through, and that stale timer's hide() 150 ms later wiped out an unrelated hover's pending show, even though
  // blurEl had nothing to do with it. Reproduce the exact trace: focus and blur a no-tip control (no tip ever
  // shown, so target is null throughout), then within the 150 ms window start a hover on a real tip target and
  // confirm it still opens once its own delay elapses.
  await p.evaluate(() => document.activeElement?.blur());
  await p.mouse.move(5, 300); await p.waitForTimeout(650);   // force cold mode so the hover below uses the full 400 ms delay
  await p.evaluate(() => { document.getElementById('notip').focus(); document.getElementById('notip').blur(); });
  await p.waitForTimeout(60); await p.hover('#a');
  await p.waitForTimeout(420);
  ok(await shown(), 'a stale focusout on a no-tip control does not kill an unrelated hover tip that starts inside its 150 ms window');
  await p.mouse.move(5, 300); await p.waitForTimeout(20);
  // PROCESSOR (QA, 2026-12-04): focus moving from a tipped control to one that opens no tip left the old tip up until a
  // click, Escape or a scroll. Three such targets: no tip at all, a tip that only repeats the label, a focus with no ring.
  for (const [to, opts, label] of [['notip', {}, 'a control with no tip'], ['same', {}, 'a control whose tip only repeats its label'], ['b', { focusVisible: false }, 'a tipped control focused without a ring']]) {
    await p.evaluate(() => document.activeElement?.blur()); await p.mouse.click(5, 300); await p.mouse.move(5, 300);
    await p.keyboard.press('Tab'); await p.waitForTimeout(30); ok((await shown()) && (await text()).startsWith('Randomise'), `before ${label}: the first tip is up`);
    await p.evaluate(([id, o]) => document.getElementById(id).focus(o), [to, opts]); await p.waitForTimeout(220);
    ok(!(await shown()), `focus moving to ${label} closes the old tip`);
    ok(!(await p.evaluate(() => document.getElementById('a').hasAttribute('aria-describedby'))), `and takes its description off (${label})`);
  }
  // there and back inside the 150 ms: the tip is up for the control that has focus
  await p.evaluate(() => document.activeElement?.blur()); await p.mouse.click(5, 300); await p.mouse.move(5, 300); await p.keyboard.press('Tab'); await p.waitForTimeout(30);
  await p.evaluate(() => { document.getElementById('notip').focus(); document.getElementById('a').focus(); }); await p.waitForTimeout(220);
  ok((await shown()) && (await text()).startsWith('Randomise'), 'focus back on the control within the grace window keeps its tip');
  // the same control focused again WITHOUT a ring inside the grace (a mouse-focused control put back by a re-render): its hover tip stays
  await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(5, 300); await p.waitForTimeout(600); await p.click('#a'); await p.mouse.move(5, 300); await p.waitForTimeout(600); await p.hover('#a'); await p.waitForTimeout(600);
  ok(await shown(), 'a hover tip is up on a mouse-focused control');
  await p.evaluate(() => { const a = document.getElementById('a'); a.blur(); a.focus({ focusVisible: false }); }); await p.waitForTimeout(220);
  ok(await shown(), 'the same control focused again without a ring inside the grace window keeps its tip');
  await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(5, 300); await p.waitForTimeout(600); await p.keyboard.press('Tab'); await p.waitForTimeout(30);
  await p.evaluate(() => document.getElementById('notip').focus()); await p.keyboard.press('Tab'); await p.waitForTimeout(220);
  ok((await shown()) && (await text()).startsWith('Reseed'), 'the next tipped control after one with no tip shows its own');
  await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(220);
  // mouse click focus (not :focus-visible) does not open it instantly
  await p.mouse.click(5, 300); await p.evaluate(() => document.getElementById('b').focus({ focusVisible: false }));
  // a tip that only repeats the control's printed name never opens; an icon-only control keeps its name tip
  await p.hover('#same'); await p.waitForTimeout(600); ok(!(await shown()), 'tip equal to the visible label does not open');
  await p.mouse.move(5, 5); await p.waitForTimeout(600);
  await p.hover('#spaced'); await p.waitForTimeout(600); ok(!(await shown()), 'tip equal to a label that wraps across whitespace does not open');
  await p.mouse.move(5, 5); await p.waitForTimeout(600);
  await p.hover('#icon'); await p.waitForTimeout(600); ok(await shown(), 'icon-only control keeps its name tip');
  await p.mouse.move(5, 5); await p.waitForTimeout(100);
  // a name cut off with an ellipsis is not all printed, so a tip that repeats it opens (v0.41.237): cut on a child, on the control itself,
  // by under half a pixel; a whole name in the same cell, zoomed or not, stays quiet
  await p.evaluate(() => {
    const t = document.getElementById('sliver'), r = document.createRange(); r.selectNodeContents(t);
    t.style.boxSizing = 'border-box'; t.style.width = (r.getBoundingClientRect().width + 10 - 0.4) + 'px';
    const z = document.getElementById('zoomcut'), rz = document.createRange(); rz.selectNodeContents(z);   // 3px short on screen, less than the padding's growth at 150%
    z.style.boxSizing = 'border-box'; z.style.width = (rz.getBoundingClientRect().width / 1.5 + 10 - 2) + 'px';
  });
  for (const [id, opens, label] of [['long', true, 'a cut tag name'], ['self', true, 'a cut name on the tipped element itself'], ['sliver', true, 'a name cut by under half a pixel'], ['whole', false, 'a whole tag name'], ['zoomed', false, 'a whole tag name at 150% zoom'], ['zoomcut', true, 'a name cut by a few pixels at 150% zoom']]) {
    await p.hover('#' + id); await p.waitForTimeout(600); ok((await shown()) === opens, label + (opens ? ' opens its tip' : ' opens no tip'));
    await p.mouse.move(5, 5); await p.waitForTimeout(600);
  }
  // Hide on click (Patrick 2026-10-28, KOMPOSITOR): a click on a control hides its tip, even when the app re-renders the button under the pointer; the next hover shows it again.
  await p.hover('#play'); await p.waitForTimeout(600); ok(await shown(), 'the Play tip is up before the click');
  await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(700);
  ok(!(await shown()), 'a click hides the tip, and a re-rendered control under the pointer does not bring it back');
  await p.mouse.move(5, 5); await p.waitForTimeout(600); await p.hover('#play'); await p.waitForTimeout(600);
  ok(await shown(), 'the tip shows again on the next hover');
  await p.mouse.move(5, 5); await p.waitForTimeout(100);
  // Helper Text: off by default; on shows .vk-param-desc; remembered
  ok(!(await p.isVisible('#pd')), 'Helper Text off by default: description hidden');
  await p.evaluate(() => window.help.toggle()); ok(await p.isVisible('#pd'), 'Helper Text on: description shown');
  await p.reload(); await p.waitForFunction(() => window.help); ok(await p.isVisible('#pd'), 'Helper Text remembered');
  await p.evaluate(() => window.help.set(false)); ok(!(await p.isVisible('#pd')), 'Helper Text off again');
  // warm: 0 (no app uses it): the old tip's deferred close leaves a hover tip that is waiting to open (QA, 2026-12-04)
  await p.evaluate(async () => { window.uninstall(); const m = await import('/interactions/help.js'); window.uninstall = m.installTips({ warm: 0 }); document.activeElement?.blur(); });
  await p.mouse.click(5, 300); await p.keyboard.press('Tab'); await p.waitForTimeout(30); ok((await shown()) && (await text()).startsWith('Randomise'), 'warm off: the first tip is up');
  await p.evaluate(() => document.getElementById('notip').focus()); await p.waitForTimeout(20); await p.hover('#b'); await p.waitForTimeout(900);
  ok((await shown()) && (await text()).startsWith('Reset'), 'warm off: a hover tip started while the old one was closing still opens');
  await p.mouse.move(5, 300); await p.waitForTimeout(60);
  // key labels
  ok((await p.evaluate(() => window.keyLabel('Ctrl+Shift+S', true))) === '⌘⇧S', 'Mac key label');
  ok((await p.evaluate(() => window.keyLabel('Mod+Z', false))) === 'Ctrl+Z', 'Windows key label');
  console.log(`help: ${n} checks passed`);
} finally { await b.close(); srv.close(); }
