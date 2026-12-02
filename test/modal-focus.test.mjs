// node test/modal-focus.test.mjs: the shared dialog focus trap and the wide dialog (v0.41.209, PROCESSOR's Licences dialog, PR #596), measured in a real browser (Edge) with real Tab presses and the real CSS (dist/app.css).
// Mutants: each rule or line removed from the module or the CSS must make a check fail ("mutation changed nothing" is rethrown, so a stale anchor cannot pass).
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
const SRC = rd('interactions/modal-focus.js');
const mut = (text, from, to) => { if (!text.includes(from)) throw new Error('mutation changed nothing: ' + from); return text.replace(from, to); };

const HTML = `<!doctype html><meta charset=utf-8><body data-app="processor" style="margin:0;background:var(--bg-1)">
<button id="opener">Open</button><button id="mid">Mid</button>
<div class="vk-scrim is-on"><div class="vk-modal vk-modal--wide" id="m">
  <div class="vk-modal__title">Licences</div>
  <div class="vk-modal__body">
    <a id="lnk" href="#x">Link</a><input id="inp"><select id="sel"><option>1</option></select><textarea id="ta"></textarea>
    <button id="dis" disabled>Disabled</button><button id="ad" aria-disabled="true">Aria disabled</button><button id="neg" tabindex="-1">Roving</button>
    <button id="hid" style="display:none">Hidden</button><div inert><button id="in2">Inert</button></div>
  </div>
  <div class="vk-modal__actions"><button id="cancel">Cancel</button><button id="ok">Export</button></div>
</div></div>
<div class="vk-scrim is-on" style="display:none" id="s2"><div class="vk-modal" id="m2"><div class="vk-modal__actions"><button id="b1">One</button><button id="b2">Two</button></div></div></div>
<div class="vk-scrim is-on" style="display:none" id="s3"><div class="vk-modal" id="m3" tabindex="-1">
  <div id="head" tabindex="-1">head</div>
  <button id="c1">c1</button>
  <pre id="scr" style="height:40px;overflow:auto;margin:0">${'a long licence text line\n'.repeat(14)}</pre>
  <fieldset disabled><button id="fd">in a disabled fieldset</button></fieldset>
  <button id="vh" style="visibility:hidden">visibility hidden</button>
  <details><summary id="sum">Closed details</summary><button id="dt">inside the closed details</button></details>
  <div id="ce" contenteditable="true">editable</div>
  <input type="radio" name="g" id="r1"><input type="radio" name="g" id="r2" checked><input type="radio" name="g" id="r3">
  <button id="c2">c2</button><a id="c3" href="#">c3</a>
  <div id="tail" tabindex="-1">tail</div>
</div></div>
<div class="vk-scrim is-on" style="display:none" id="s4"><div class="vk-modal" id="m4" tabindex="-1"></div></div>
<div class="vk-modal" id="plain" style="position:absolute;left:0;top:0;visibility:hidden">x</div>
<button id="outside">Outside</button>`;
const ORDER = ['lnk', 'inp', 'sel', 'ta', 'ad', 'cancel', 'ok'];
const SHAPES = ['c1', 'scr', 'sum', 'ce', 'r2', 'c2', 'c3'];

const b = await chromium.launch({ channel: 'msedge' });
async function measure(src, css) {
  const bad = [];
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
  await p.setContent(HTML.replace('<body', `<style>${css}</style><body`)); await p.waitForTimeout(60);
  await p.evaluate(async (s) => { window.__m = await import('data:text/javascript;base64,' + s); }, Buffer.from(src).toString('base64'));
  const act = () => p.evaluate(() => document.activeElement && document.activeElement.id);
  const tab = async (shift) => { await p.keyboard.press(shift ? 'Shift+Tab' : 'Tab'); return act(); };
  const t = (ok, msg) => { if (!ok) bad.push(msg); };

  t(JSON.stringify(await p.evaluate(() => __m.mfxFocusable(document.getElementById('m')).map((e) => e.id))) === JSON.stringify(ORDER),
    'the dialog\'s tab order is the link, field, select, text area, the aria-disabled button, Cancel, Export (and not the disabled, tabindex -1, hidden or inert ones): got ' + await p.evaluate(() => __m.mfxFocusable(document.getElementById('m')).map((e) => e.id).join(',')));
  await p.focus('#opener');
  await p.evaluate(() => { window.__t = __m.trapFocus(document.getElementById('m')); });
  t(await act() === 'lnk', 'opening with no initial control puts focus on the first control (got ' + await act() + ')');
  const seen = [await act()]; for (let i = 0; i < ORDER.length - 1; i++) seen.push(await tab());
  t(JSON.stringify(seen) === JSON.stringify(ORDER), 'Tab walks the whole order, link included: ' + seen.join(','));
  t(await tab() === 'lnk', 'Tab on the last control goes to the first (got ' + await act() + ')');
  t(await tab(true) === 'ok', 'Shift+Tab on the first control goes to the last (got ' + await act() + ')');
  await p.evaluate(() => document.getElementById('outside').focus());
  t(await tab() === 'lnk', 'Tab with focus outside the dialog comes back in at the first control (got ' + await act() + ')');
  await p.evaluate(() => document.getElementById('outside').focus());
  t(await tab(true) === 'ok', 'Shift+Tab with focus outside comes back in at the last control (got ' + await act() + ')');
  await p.evaluate(() => document.getElementById('opener').focus());
  t(await tab() === 'lnk', 'Tab from a control before the dialog, with another control between, comes into the dialog and not to that one (got ' + await act() + ')');
  // release: focus returns to the opener, Tab is free again, a second release does nothing
  await p.evaluate(() => { window.__t.release(); });
  t(await act() === 'opener', 'release puts focus back on the control that opened the dialog (got ' + await act() + ')');
  await p.evaluate(() => document.getElementById('ok').focus());
  t(await tab() === 'outside', 'after release Tab leaves the dialog (got ' + await act() + ')');
  await p.evaluate(() => { window.__t.release(); });
  t(await act() === 'outside', 'a second release is harmless and moves nothing (got ' + await act() + ')');
  // a release leaves no key listener behind
  const leaks = await p.evaluate(() => { let n = 0; const add = document.addEventListener, rem = document.removeEventListener;
    document.addEventListener = function (t, ...r) { if (t === 'keydown') n++; return add.call(this, t, ...r); };
    document.removeEventListener = function (t, ...r) { if (t === 'keydown') n--; return rem.call(this, t, ...r); };
    const k = __m.trapFocus(document.getElementById('m')); k.release(); document.addEventListener = add; document.removeEventListener = rem; return n; });
  t(leaks === 0, 'a release removes the key listener it added (net ' + leaks + ')');
  await p.focus('#outside');
  // initial
  await p.focus('#opener');
  await p.evaluate(() => { window.__t = __m.trapFocus(document.getElementById('m'), { initial: document.getElementById('ok') }); });
  t(await act() === 'ok', 'initial takes focus (got ' + await act() + ')');
  await p.evaluate(() => { window.__t.release(); });
  // a dialog over a dialog: only the newest traps
  await p.evaluate(() => { document.getElementById('s2').style.display = 'flex'; window.__a = __m.trapFocus(document.getElementById('m')); window.__bb = __m.trapFocus(document.getElementById('m2')); });
  t(await act() === 'b1', 'the second dialog takes focus (got ' + await act() + ')');
  await p.focus('#b2');
  t(await tab() === 'b1', 'with a dialog over a dialog, Tab wraps inside the newest one (got ' + await act() + ')');
  await p.evaluate(() => { window.__bb.release(); document.getElementById('s2').style.display = 'none'; });
  await p.focus('#ok');
  t(await tab() === 'lnk', 'after the newest closes, the one under it traps again (got ' + await act() + ')');
  await p.evaluate(() => { window.__a.release(); });
  // real dialog shapes: the browser's own order is the truth (a licence text that scrolls, a disabled fieldset, visibility, details, contenteditable, a radio group)
  await p.evaluate(() => { document.getElementById('s3').style.display = 'flex'; document.getElementById('opener').focus(); window.__s = __m.trapFocus(document.getElementById('m3'), { initial: document.getElementById('c1') }); });
  const sl = await p.evaluate(() => __m.mfxFocusable(document.getElementById('m3')).map((e) => e.id));
  t(JSON.stringify(sl) === JSON.stringify(SHAPES), 'the stops are the scrolling text, the summary, the editable box, ONE radio, and not the disabled-fieldset, visibility:hidden or closed-details buttons or the other radios: got ' + sl.join(','));
  const fw = [await act()]; for (let i = 0; i < SHAPES.length - 1; i++) fw.push(await tab());
  t(JSON.stringify(fw) === JSON.stringify(SHAPES), 'Tab walks every stop, the scrolling text in the middle included: ' + fw.join(','));
  t(await tab() === 'c1', 'Tab on the last stop wraps to the first (got ' + await act() + ')');
  t(await tab(true) === 'c3', 'Shift+Tab on the first stop wraps to the last (got ' + await act() + ')');
  const bw = [await act()]; for (let i = 0; i < SHAPES.length - 1; i++) bw.push(await tab(true));
  t(JSON.stringify(bw) === JSON.stringify([...SHAPES].reverse()), 'Shift+Tab walks the same stops backwards: ' + bw.join(','));
  await p.evaluate(() => document.getElementById('tail').focus());
  t(await tab() === 'c1', 'Tab from a script-focusable element after the last stop wraps to the first, not out of the dialog (got ' + await act() + ')');
  await p.evaluate(() => document.getElementById('head').focus());
  t(await tab(true) === 'c3', 'Shift+Tab from a script-focusable element before the first stop wraps to the last (got ' + await act() + ')');
  await p.evaluate(() => { const b = document.createElement('button'); b.id = 'late'; document.getElementById('c3').before(b); document.getElementById('c2').focus(); });
  t(await tab() === 'late', 'a control added after the trap started is reached (got ' + await act() + ')');
  await p.evaluate(() => { window.__s.release(); document.getElementById('late').remove(); document.getElementById('s3').style.display = 'none'; });
  // more shapes, one dialog each: a scrolling body that HOLDS controls (not a stop itself), a sideways-scrolling text box, a dialog of text only, a radio group with a disabled member
  const shape = async (name, html, expected) => {
    await p.evaluate((h) => { document.getElementById('m4').innerHTML = h; document.getElementById('s4').style.display = 'flex'; document.getElementById('opener').focus(); }, html);
    await p.evaluate(() => { window.__sh = __m.trapFocus(document.getElementById('m4')); });
    const got = await p.evaluate(() => __m.mfxFocusable(document.getElementById('m4')).map((e) => e.id));
    t(JSON.stringify(got) === JSON.stringify(expected), name + ': the stops are ' + expected.join(',') + ' (got ' + got.join(',') + ')');
    const fwd = [await act()]; for (let i = 0; i < expected.length - 1; i++) fwd.push(await tab());
    t(JSON.stringify(fwd) === JSON.stringify(expected), name + ': Tab walks them in order: ' + fwd.join(','));
    t(await tab() === expected[0], name + ': Tab on the last stop wraps to the first (got ' + await act() + ')');
    t(await tab(true) === expected[expected.length - 1], name + ': Shift+Tab on the first stop wraps to the last (got ' + await act() + ')');
    await p.evaluate(() => { window.__sh.release(); document.getElementById('s4').style.display = 'none'; });
  };
  const btns = (n) => Array.from({ length: n }, (_, i) => '<button id="t' + (i + 1) + '">T' + (i + 1) + '</button>').join('');
  await shape('a scrolling body that holds controls', '<div id="tb" style="max-height:90px;overflow:auto;display:flex;flex-direction:column">' + btns(6) + '</div><button id="t7">T7</button>', ['t1', 't2', 't3', 't4', 't5', 't6', 't7']);
  await shape('a sideways-scrolling text box', '<button id="b1">B1</button><pre id="hp" style="overflow:auto;white-space:pre;width:120px;margin:0">' + 'x'.repeat(300) + '</pre><button id="b2">B2</button>', ['b1', 'hp', 'b2']);
  await shape('a radio group with a disabled member and none checked', '<button id="x1">X1</button><input type="radio" name="d" id="d1" disabled><input type="radio" name="d" id="d2"><input type="radio" name="d" id="d3"><button id="x2">X2</button>', ['x1', 'd2', 'x2']);
  // a dialog of text only: Tab stays where it is, on the dialog
  await p.evaluate(() => { document.getElementById('m4').innerHTML = '<p>Only text, nothing to reach.</p>'; document.getElementById('s4').style.display = 'flex'; document.getElementById('opener').focus(); window.__sh = __m.trapFocus(document.getElementById('m4')); });
  t(await tab() === 'm4', 'a dialog with nothing to reach keeps Tab on the dialog itself (got ' + await act() + ')');
  t(await tab(true) === 'm4', 'and Shift+Tab too (got ' + await act() + ')');
  await p.evaluate(() => { window.__sh.release(); document.getElementById('s4').style.display = 'none'; });
  // the wide dialog
  const w = (id) => p.evaluate((i) => { const c = getComputedStyle(document.getElementById(i)); return [parseFloat(c.width), c.maxWidth]; }, id);
  const w1 = await w('m');
  t(w1[0] === 560, 'a wide dialog is 560px in a 1000px window (got ' + w1[0] + ')');
  await p.setViewportSize({ width: 400, height: 700 }); await p.waitForTimeout(40);
  const w2 = await w('m');
  t(w2[0] <= 360.01 && w2[0] >= 300, 'in a 400px window a wide dialog is at most 90% of it (got ' + w2[0] + ')');
  await p.setViewportSize({ width: 1000, height: 700 });
  const w3 = await w('plain');
  t(w3[1] === '440px', 'a plain dialog is still capped at 440px (got ' + w3[1] + ')');
  await p.close();
  return bad;
}

let n = 0;
const base = await measure(SRC, CSS);
assert.deepEqual(base, [], 'the shipped module and CSS pass every check:\n' + base.join('\n')); n += 1;
const mutants = [
  ['links left out of the order', (s) => mut(s, 'a[href],button', 'button'), CSS],
  ['aria-disabled buttons skipped', (s) => mut(s, "!el.matches(':disabled') && el.type", "!el.matches(':disabled') && el.getAttribute('aria-disabled') !== 'true' && el.type"), CSS],
  ['tabindex -1 included', (s) => mut(s, "(el.tabIndex >= 0 || (el.isContentEditable && !el.hasAttribute('tabindex')))", 'true'), CSS],
  ['hidden controls included', (s) => mut(s, 'mfxShown(el) && mfxRadioStop(el)', 'mfxRadioStop(el)'), CSS],
  ['inert controls included', (s) => mut(s, " && !el.closest('[inert],[hidden]')", ''), CSS],
  ['no wrap from the last stop', (s) => mut(s, 'if (atEnd) { first.focus(); e.preventDefault(); }', 'if (false) { }'), CSS],
  ['no wrap from the first stop', (s) => mut(s, 'else if (atStart) { last.focus(); e.preventDefault(); }', ''), CSS],
  ['focus outside is left outside', (s) => mut(s, 'if (!modal.contains(a)) { f[e.shiftKey ? f.length - 1 : 0].focus(); e.preventDefault(); return; }', ''), CSS],
  ['a stop the list does not hold is not placed (after the last)', (s) => mut(s, '(a !== first && after(last, a))', 'false'), CSS],
  ['a stop the list does not hold is not placed (before the first)', (s) => mut(s, '(a !== last && after(a, first))', 'false'), CSS],
  ['focus not put back on release', (s) => mut(s, 'if (before && before !== doc.body && before.isConnected && before.focus) before.focus();', ''), CSS],
  ['the key listener survives a release', (s) => mut(s, "doc.removeEventListener('keydown', onKey, true);", ''), CSS],
  ['every trap acts, not only the newest', (s) => mut(s, ' || MFX_stack[MFX_stack.length - 1] !== entry', ''), CSS],
  ['initial ignored', (s) => mut(s, 'if (initial) initial.focus();\n  else if', 'if (false) {}\n  else if'), CSS],
  ['no focus moved in on open', (s) => mut(s, 'if (f.length) f[0].focus(); }', '}'), CSS],
  ['a scrolling box is not a stop', (s) => mut(s, ': mfxScroller(el, root))', ': false)'), CSS],
  ['a disabled fieldset is not seen', (s) => mut(s, "!el.matches(':disabled') && el.type", '!el.disabled && el.type'), CSS],
  ['visibility:hidden is not seen', (s) => mut(s, '{ visibilityProperty: true }', '{}'), CSS],
  ['a closed details is not seen', (s) => mut(s, "typeof el.checkVisibility === 'function' ? el.checkVisibility({ visibilityProperty: true }) : ", ''), CSS],
  ['contenteditable is not a stop', (s) => mut(s, '[contenteditable]:not([contenteditable="false"]),', ''), CSS],
  ['every radio is a stop', (s) => mut(s, "if (el.type !== 'radio' || !el.name) return true;", 'return true;'), CSS],
  ['a scrolling box that holds controls is counted as a stop', (s) => mut(s, '|| el.querySelector(MFX_SELECTOR)', ''), CSS],
  ['a sideways-scrolling box is not a stop', (s) => mut(s, 'sx = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;', 'sx = false;'), CSS],
  ['a dialog with nothing to reach lets Tab out', (s) => mut(s, 'if (!f.length) { e.preventDefault(); modal.focus && modal.focus(); return; }', 'if (!f.length) return;'), CSS],
  ['disabled radios kept in the group', (s) => mut(s, "r.name === el.name && !r.matches(':disabled') && mfxShown(r)", 'r.name === el.name'), CSS],
  ['the wide dialog rule removed', null, (c) => mut(c, '.vk-modal--wide{width:560px;max-width:min(560px,90vw);}', '')],
  ['the wide dialog is not capped by the window', null, (c) => mut(c, 'max-width:min(560px,90vw);}', 'max-width:none;}')],
];
for (const [name, fs, fc] of mutants) {
  const s = fs ? fs(SRC) : SRC; const c = typeof fc === 'function' ? fc(CSS) : CSS;
  const r = await measure(s, c);
  assert.ok(r.length > 0, 'mutant not caught: ' + name); n++;
}
await b.close();
console.log(`modal-focus: ${n} checks pass (the module and the CSS, and ${mutants.length} mutants each failing a check)`);
