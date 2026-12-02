// V3KTR dialog focus (v0.41.209; PROCESSOR's Licences dialog, PR #596): keep Tab inside an open dialog, the same in every app. Each app had
// its own trap, and PROCESSOR's skipped links, so a link in a dialog could not be reached from the keyboard.
//
//   const trap = trapFocus(modalEl, { initial: okButton });   →  { release() }
//   …close the dialog…  trap.release();
//
// WHAT IT DOES: Tab on the last stop goes to the first, Shift+Tab on the first goes to the last, and in between the browser moves focus itself.
// A press while focus is outside the dialog brings it back in. The list of stops is what Chromium's own Tab order reaches inside the dialog:
// links with an href, buttons, fields, selects, text areas, summaries, contenteditable and tabindex 0, and a scrolling box with nothing
// focusable inside (an open licence text in a <pre> is a Tab stop, so a keyboard can scroll it). A radio group is one stop. It skips what the
// keyboard skips: disabled controls (a fieldset[disabled] too), tabindex -1 (a roving list is entered once and moved with the arrows), anything
// hidden, inert, display:none, visibility:hidden or inside a closed <details>. A button that is only aria-disabled stays in the order, because
// the shared disabled look keeps its tip reachable and says why (AGENTS.md "A disabled control says why").
// A stop the list does not hold (the dialog box with tabindex -1, a control that is only focusable by script) is placed by where it sits in the
// page, so Tab from after the last stop wraps to the first rather than leaving.
// NOT HANDLED: tabindex above 0 (do not use it in a dialog), the controls of an audio or video element, iframes (the browser's own order applies
// to what they hold).
// `initial` (an element) takes focus now; with none given, focus moves in only if it is not already inside. `release()` ends the trap and puts
// focus back where it was (the button that opened the dialog), if that is still on the page; calling it twice is harmless.
// Dialogs over dialogs: only the newest trap acts; releasing it hands Tab back to the one under it.
// NOT HERE: Escape, the scrim click and the dialog's own keys stay with the app.
// NO IMPORTS (it vendors flat); top-level names are prefixed mfx / MFX_ so they cannot collide with an app's.

export const MFX_SELECTOR = 'a[href],button,input,select,textarea,summary,[contenteditable]:not([contenteditable="false"]),[tabindex]';

const MFX_stack = [];

// is it drawn (not display:none, not in a closed <details>, not visibility:hidden)? checkVisibility reads all three; getClientRects is the fallback
const mfxShown = (el) => (typeof el.checkVisibility === 'function' ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0);

// A scrolling box with nothing focusable inside (a long licence text in a <pre>) is a Tab stop in Chromium: the browser lets a keyboard
// reach it so it can be scrolled. The trap must know it, or it would skip it at the ends and take over from the browser while focus is on it.
const mfxScroller = (el, root) => {
  if (el === root || el.hasAttribute('tabindex') || el.querySelector(MFX_SELECTOR)) return false;
  const cs = el.ownerDocument.defaultView.getComputedStyle(el);
  const sy = /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1, sx = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
  return (sy || sx) && mfxShown(el);
};

// a group of radios is ONE Tab stop (the checked one, or the first when none is): the others are reached with the arrows
const mfxRadioStop = (el) => {
  if (el.type !== 'radio' || !el.name) return true;
  const g = [...(el.form || el.ownerDocument).querySelectorAll('input[type=radio]')].filter((r) => r.name === el.name && !r.matches(':disabled') && mfxShown(r));
  return (g.find((r) => r.checked) || g[0]) === el;
};

/** The controls Tab reaches inside `root`, in document order. */
export function mfxFocusable(root) {
  return [...root.querySelectorAll('*')].filter((el) =>
    (el.matches(MFX_SELECTOR)
      ? (el.tabIndex >= 0 || (el.isContentEditable && !el.hasAttribute('tabindex'))) && !el.matches(':disabled') && el.type !== 'hidden' && mfxShown(el) && mfxRadioStop(el)
      : mfxScroller(el, root)) && !el.closest('[inert],[hidden]'));
}

export function trapFocus(modal, { initial } = {}) {
  const doc = modal.ownerDocument;
  const before = doc.activeElement;
  const entry = {};
  const onKey = (e) => {
    if (e.key !== 'Tab' || e.defaultPrevented || MFX_stack[MFX_stack.length - 1] !== entry) return;
    const f = mfxFocusable(modal);
    if (!f.length) { e.preventDefault(); modal.focus && modal.focus(); return; }
    const a = doc.activeElement, first = f[0], last = f[f.length - 1];
    if (!modal.contains(a)) { f[e.shiftKey ? f.length - 1 : 0].focus(); e.preventDefault(); return; }   // outside: back in
    // Only the ends are the trap's: in the middle the browser moves focus itself, so a stop the list does not hold (the dialog box itself, a
    // control that is only focusable by script) is placed by where it sits in the page rather than sending focus to the first control.
    const after = (x, y) => !!(x.compareDocumentPosition(y) & 4);    // y follows x
    const atEnd = !e.shiftKey && (a === last || (a !== first && after(last, a)));
    const atStart = e.shiftKey && (a === first || (a !== last && after(a, first)));
    if (atEnd) { first.focus(); e.preventDefault(); }
    else if (atStart) { last.focus(); e.preventDefault(); }
  };
  doc.addEventListener('keydown', onKey, true);
  MFX_stack.push(entry);
  if (initial) initial.focus();
  else if (!modal.contains(doc.activeElement)) { const f = mfxFocusable(modal); if (f.length) f[0].focus(); }
  let done = false;
  return {
    release() {
      if (done) return; done = true;
      doc.removeEventListener('keydown', onKey, true);
      const k = MFX_stack.indexOf(entry); if (k !== -1) MFX_stack.splice(k, 1);
      if (before && before !== doc.body && before.isConnected && before.focus) before.focus();
    },
  };
}
