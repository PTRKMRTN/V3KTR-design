// V3KTR dialog focus (v0.41.209; PROCESSOR's Licences dialog, PR #596): keep Tab inside an open dialog, the same in every app. Each app had
// its own trap, and PROCESSOR's skipped links, so a link in a dialog could not be reached from the keyboard.
//
//   const trap = trapFocus(modalEl, { initial: okButton });   →  { release() }
//   …close the dialog…  trap.release();
//
// WHAT IT DOES: Tab on the last control goes to the first, Shift+Tab on the first goes to the last. A press while focus is outside the dialog
// brings it back in. It reaches what the keyboard reaches on the page: links with an href, buttons, fields, selects, text areas and anything
// with tabindex 0. It skips what the keyboard skips: disabled controls, tabindex -1 (a roving list is entered once and moved with the arrows),
// anything hidden, inert or display:none. A button that is only aria-disabled stays in the order, because the shared disabled look keeps its
// tip reachable and says why (AGENTS.md "A disabled control says why").
// `initial` (an element) takes focus now; with none given, focus moves in only if it is not already inside. `release()` ends the trap and puts
// focus back where it was (the button that opened the dialog), if that is still on the page; calling it twice is harmless.
// Dialogs over dialogs: only the newest trap acts; releasing it hands Tab back to the one under it.
// NOT HERE: Escape, the scrim click and the dialog's own keys stay with the app.
// NO IMPORTS (it vendors flat); top-level names are prefixed mfx / MFX_ so they cannot collide with an app's.

export const MFX_SELECTOR = 'a[href],button,input,select,textarea,summary,[tabindex]';

const MFX_stack = [];

/** The controls Tab reaches inside `root`, in document order. */
export function mfxFocusable(root) {
  return [...root.querySelectorAll(MFX_SELECTOR)].filter((el) =>
    el.tabIndex >= 0 && !el.disabled && !(el.type === 'hidden') && !el.closest('[inert],[hidden]') && el.getClientRects().length > 0);
}

export function trapFocus(modal, { initial } = {}) {
  const doc = modal.ownerDocument;
  const before = doc.activeElement;
  const entry = {};
  const onKey = (e) => {
    if (e.key !== 'Tab' || e.defaultPrevented || MFX_stack[MFX_stack.length - 1] !== entry) return;
    const f = mfxFocusable(modal);
    if (!f.length) { e.preventDefault(); modal.focus && modal.focus(); return; }
    const i = f.indexOf(doc.activeElement);
    if (i === -1) { f[e.shiftKey ? f.length - 1 : 0].focus(); e.preventDefault(); }
    else if (e.shiftKey && i === 0) { f[f.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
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
