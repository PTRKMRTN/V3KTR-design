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
<button id="opener">Open</button>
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
<div class="vk-modal" id="plain" style="position:absolute;left:0;top:0;visibility:hidden">x</div>
<button id="outside">Outside</button>`;
const ORDER = ['lnk', 'inp', 'sel', 'ta', 'ad', 'cancel', 'ok'];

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
  ['links left out of the order', SRC, (s) => mut(s, 'a[href],button', 'button'), CSS],
  ['aria-disabled buttons skipped', SRC, (s) => mut(s, "!el.disabled &&", "!el.disabled && el.getAttribute('aria-disabled') !== 'true' &&"), CSS],
  ['tabindex -1 included', SRC, (s) => mut(s, 'el.tabIndex >= 0 && ', ''), CSS],
  ['hidden controls included', SRC, (s) => mut(s, ' && el.getClientRects().length > 0', ''), CSS],
  ['inert controls included', SRC, (s) => mut(s, "!el.closest('[inert],[hidden]') && ", ''), CSS],
  ['no wrap from the last control', SRC, (s) => mut(s, "else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }", ''), CSS],
  ['no wrap from the first control', SRC, (s) => mut(s, "else if (e.shiftKey && i === 0) { f[f.length - 1].focus(); e.preventDefault(); }", ''), CSS],
  ['focus outside is left outside', SRC, (s) => mut(s, "if (i === -1) { f[e.shiftKey ? f.length - 1 : 0].focus(); e.preventDefault(); }", 'if (i === -1) { }'), CSS],
  ['focus not put back on release', SRC, (s) => mut(s, "if (before && before !== doc.body && before.isConnected && before.focus) before.focus();", ''), CSS],
  ['the key listener survives a release', SRC, (s) => mut(s, "doc.removeEventListener('keydown', onKey, true);", ''), CSS],
  ['every trap acts, not only the newest', SRC, (s) => mut(s, ' || MFX_stack[MFX_stack.length - 1] !== entry', ''), CSS],
  ['initial ignored', SRC, (s) => mut(s, 'if (initial) initial.focus();\n  else if', 'if (false) {}\n  else if'), CSS],
  ['no focus moved in on open', SRC, (s) => mut(s, 'if (f.length) f[0].focus(); }', '}'), CSS],
  ['the wide dialog rule removed', SRC, (s) => s, (c) => mut(c, '.vk-modal--wide{width:560px;max-width:min(560px,90vw);}', '')],
  ['the wide dialog is not capped by the window', SRC, (s) => s, (c) => mut(c, 'max-width:min(560px,90vw);}', 'max-width:none;}')],
];
for (const [name, , fs, fc] of mutants) {
  const s = typeof fs === 'function' ? fs(SRC) : SRC; const c = typeof fc === 'function' ? fc(CSS) : CSS;
  const r = await measure(s, c);
  assert.ok(r.length > 0, 'mutant not caught: ' + name); n++;
}
await b.close();
console.log(`modal-focus: ${n} checks pass (the module and the CSS, and ${mutants.length} mutants each failing a check)`);
