// V3KTR in-app help (v0.24.0): the shared tip behaviour, the Helper Text toggle and platform key labels, the same in every
// app. Spec: V3KTR-PROJEKT/strategy/HELP-PATTERN.md (approved by Patrick 2026-10-02); rules: AGENTS.md "Help and copy".
//
// ⛔ The default UI gains no visual complexity: no (i) icons, no always-visible help. Help shows only when activated:
//    hover, keyboard focus, or View → Helper Text (OFF by default).
//
// TIPS (T1). Mark any control with data attributes; one shared .vk-tip element shows them:
//   <button data-tip="Randomise" data-tip-desc="Roll new settings for this effect" data-tip-key="R">…</button>
//   data-tip-side="left|right|top|bottom" (default bottom, flipped to fit). Rail tips use the side AWAY from the panel.
//   - mouse / pen: opens after ~400 ms of hover; closes on leave. Warm mode (v0.25.1): once a tip has opened, the next
//     control's tip opens at once, until the pointer has been off every tip target for 500 ms (`warm`, 0 = off).
//   - keyboard: opens IMMEDIATELY when the control gets keyboard focus (:focus-visible); closes on blur.
//   - Esc closes. While open the control gets aria-describedby → the tip, so screen readers read it too.
//   A tip never repeats the name printed on its control: with no data-tip-desc / data-tip-key and a data-tip equal to the
//   control's visible text, nothing opens (an icon-only control keeps its name tip, it has no visible text). A name cut off
//   with an ellipsis is not all printed, so its tip does open.
//   Retire native title= on anything that gets a data-tip (title is invisible to keyboard users).
//
//   installTips({ root, delay, warm }) → uninstall()
//
// HELPER TEXT (T2). View → Helper Text, off by default, remembered per app. While on, <html data-helper-text="on"> and the
// parameter descriptions (.vk-param-desc) show.
//   const help = helperText('processor');   help.on  ·  help.set(true)  ·  help.toggle()
//
// KEY LABELS. Write shortcuts once as "Ctrl+Shift+S"; keyLabel() shows them in the platform's form (⌘⇧S on a Mac).

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');

/** "Ctrl+Shift+S" → "⌘⇧S" on a Mac, "Ctrl+Shift+S" elsewhere. "Mod" means Ctrl / ⌘. "Control" (v0.41.145) is the real Control key: "Ctrl" elsewhere, ⌃ on a Mac. */
export function keyLabel(combo, mac = isMac()) {
  if (!combo) return '';
  if (!mac) return combo.replace(/\bMod\b/g, 'Ctrl').replace(/\bControl\b/g, 'Ctrl');
  const map = { Mod: '⌘', Ctrl: '⌘', Control: '⌃', Cmd: '⌘', Shift: '⇧', Alt: '⌥', Option: '⌥', Enter: '↩', Backspace: '⌫', Delete: '⌦', Esc: '⎋' };
  return combo.split('+').map((k) => map[k.trim()] ?? k.trim()).join('');
}

/** Install the shared tip behaviour on a root (default: the document). Returns a function that removes it.
 *  host (v0.41.150, INCEPTOR): where the tip element lives (default <body>). Pass the app's landmark (its <main> or role="application" root) so an open tip is inside a
 *  landmark (axe "region"). The tip is position:fixed, so the host and its ancestors must not set transform, filter or zoom. */
export function installTips({ root = document, delay = 400, warm = 500, doc = root.ownerDocument || root, host = null } = {}) {
  const tip = doc.createElement('div');
  tip.className = 'vk-tip'; tip.id = 'vk-tip-' + Math.random().toString(36).slice(2, 8); tip.setAttribute('role', 'tooltip'); tip.hidden = true;   // hidden at rest (v0.41.145)
  (host || doc.body || doc.documentElement).appendChild(tip);
  let target = null, pending = null, timer = 0, lastHidden = 0, shownByFocus = false, blurTimer = 0;
  const find = (el) => (el && el.closest ? el.closest('[data-tip]') : null);

  // A tip must not repeat the name already printed on its control (Patrick 2026-10-24): same words as the control's visible
  // text, nothing else to say (no description, no key) -> no tip. An icon-only control has no visible text, so its name tip stays.
  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  // Cut off with an ellipsis (v0.41.237): then the name is not all printed and the tip is the only way to read it. Measured with a
  // Range, because scrollWidth rounds to whole pixels and a fraction of a pixel is enough to draw the ellipsis.
  const cut = (el) => [el, ...el.querySelectorAll('*')].some((n) => {
    const s = n.ownerDocument.defaultView.getComputedStyle(n);
    if (s.textOverflow !== 'ellipsis') return false;
    const r = n.ownerDocument.createRange(); r.selectNodeContents(n);
    const z = n.currentCSSZoom || 1;   // rects are zoomed, computed padding is not
    return r.getBoundingClientRect().width - (n.getBoundingClientRect().width - (parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)) * z) > 0.02;
  });
  const redundant = (el) => !el.dataset.tipDesc && !el.dataset.tipKey && norm(el.textContent) !== '' && norm(el.textContent) === norm(el.dataset.tip) && !cut(el);
  function fill(el) {
    tip.textContent = '';
    const b = doc.createElement('b'); b.textContent = el.dataset.tip; tip.appendChild(b);
    if (el.dataset.tipKey) { const k = doc.createElement('kbd'); k.textContent = keyLabel(el.dataset.tipKey); b.appendChild(k); }
    if (el.dataset.tipDesc) { const em = doc.createElement('em'); em.textContent = el.dataset.tipDesc; tip.appendChild(em); }
  }
  function place(el) {
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), W = doc.documentElement.clientWidth, H = doc.documentElement.clientHeight, g = 8;
    const at = {
      bottom: [r.left + r.width / 2 - t.width / 2, r.bottom + g], top: [r.left + r.width / 2 - t.width / 2, r.top - g - t.height],
      left: [r.left - g - t.width, r.top + r.height / 2 - t.height / 2], right: [r.right + g, r.top + r.height / 2 - t.height / 2],
    };
    const fits = ([x, y]) => x >= 0 && y >= 0 && x + t.width <= W && y + t.height <= H;
    const want = el.dataset.tipSide || 'bottom', flip = { bottom: 'top', top: 'bottom', left: 'right', right: 'left' }[want] || 'top';
    let [x, y] = fits(at[want] || at.bottom) ? (at[want] || at.bottom) : fits(at[flip]) ? at[flip] : (at[want] || at.bottom);
    x = Math.max(4, Math.min(W - t.width - 4, x)); y = Math.max(4, Math.min(H - t.height - 4, y));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  const win = doc.defaultView || window;
  const cancelBlur = () => { win.clearTimeout(blurTimer); blurTimer = 0; };
  function show(el, byFocus = false) {
    clearTimeout(timer);
    if (!el || !el.dataset.tip || redundant(el)) return;   // opens nothing, so a pending blur still runs
    cancelBlur();
    if (target && target !== el) hide();
    target = el; shownByFocus = byFocus; tip.hidden = false; fill(el); tip.classList.add('is-shown'); place(el);
    const d = (el.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
    if (!d.includes(tip.id)) el.setAttribute('aria-describedby', [...d, tip.id].join(' '));
  }
  // keepHover: the deferred blur below closes the old tip but leaves a hover tip that is waiting to open (with `warm: 0`
  // it has a delay to sit out, and the blur's hide used to cancel it; QA, 2026-12-04).
  function hide(keepHover = false) {
    if (!keepHover) { clearTimeout(timer); pending = null; }
    cancelBlur();
    if (target) lastHidden = Date.now();   // warm mode starts counting from here
    if (target) {
      const d = (target.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== tip.id);
      d.length ? target.setAttribute('aria-describedby', d.join(' ')) : target.removeAttribute('aria-describedby');
    }
    target = null; shownByFocus = false; tip.classList.remove('is-shown'); tip.hidden = true;
  }

  const on = [];
  const listen = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); on.push([el, ev, fn, opt]); };
  // A press on a control hides its tip until the pointer leaves it (Patrick 2026-10-28, KOMPOSITOR: Play became Pause and
  // the old tip stayed). The app may re-render the control under the pointer, which fires a fresh pointerover on a NEW
  // element (and warm mode would show it at once), so the pressed control's rectangle is remembered, not the element.
  let pressedRect = null;
  const inRect = (e, r) => r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  listen(root, 'pointerover', (e) => {
    if (pressedRect) { if (inRect(e, pressedRect)) return; pressedRect = null; }
    const el = find(e.target); if (!el || el === target || el === pending) return;   // crossing a control's own children doesn't restart the delay
    // WARM MODE: once a tip has been open, the next control shows its tip at once, so scanning a row of tiles (an FX
    // rail) doesn't wait 400 ms on every one. It cools after `warm` ms with the pointer off every tip target.
    const isWarm = warm > 0 && (target || Date.now() - lastHidden < warm);
    clearTimeout(timer); pending = el; timer = setTimeout(() => { pending = null; show(el); }, isWarm ? 0 : delay);
  });
  listen(root, 'pointerout', (e) => {
    const el = find(e.target); if (!el) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;   // moving inside the control
    pending = null;
    if (pressedRect && !inRect(e, pressedRect)) pressedRect = null;
    if (el === target || !target) hide(); else clearTimeout(timer);
  });
  // Only focus landing on the shown tip's own control, or a tip actually opening (show), cancels a pending blur. Focus on a
  // control with no tip used to cancel it too, and the old tip stayed up until a click, Escape or a scroll (QA, 2026-12-04).
  listen(root, 'focusin', (e) => { const el = find(e.target); if (!el) return; if (el === target) cancelBlur(); if (el.matches(':focus-visible')) show(el, true); });
  // A blur is deferred 150 ms (found by KOMPOSITOR, 2026-10-08, from a probe showing the tip gone with no scroll at
  // all, a gap of up to ~120 ms before a one-frame defer was tried and found too short): a scrolling list that
  // re-renders its rows can detach and re-insert the focused element, firing a real focusout even though the user
  // never moved focus away, and that re-render's own refocus can take a while to land. If a focusin arrives before
  // the deferred check runs (that refocus, or a genuine Tab to the next control, both normally within a frame of
  // this focusout), cancelBlur() in show()/focusin cancels it and the tip either stays or moves to the new
  // target with no flicker (checked by a MutationObserver in the test, not just "is it shown again afterwards").
  // REAL BUG found by KOMPOSITOR (v0.41.5, full trace), not the one guarded against above: `find(e.target)` is
  // null for any control with no data-tip (e.g. a workspace tab). `null !== target` is true whenever a tip is
  // showing, so that case already returned early — but the moment NO tip was showing (target === null, e.g. a
  // hover tip that had already been dismissed), `null !== null` is false, so the guard did not return and armed
  // a blurTimer for a blur that has nothing to do with any tip. 150 ms later that timer's callback called hide(),
  // which — regardless of what blurEl was — unconditionally clears the shared `timer`, wiping out an unrelated
  // pointerover's pending HOVER delay that had started in the meantime (trace: pointerover at 57 ms, hover timer
  // armed, this stale blur's hide() at ~133 ms killed it before it could ever show). Fix: a focusout with no
  // tipped control (blurEl null) can never be relevant, so it must never arm a blur timer at all.
  listen(root, 'focusout', (e) => {
    const blurEl = find(e.target);
    if (!blurEl || blurEl !== target) return;
    cancelBlur();
    blurTimer = win.setTimeout(() => {
      if (target !== blurEl) return;   // defensive: should be unreachable, since any new show() cancels this timer first
      if (!doc.activeElement || !doc.activeElement.matches(':focus-visible') || find(doc.activeElement) !== blurEl) hide(true);
    }, 150);
  });
  listen(root, 'pointerdown', (e) => {
    const el = find(e.target);
    pressedRect = el ? el.getBoundingClientRect() : null;
    hide();   // a press hides the tip until the pointer leaves the control
  });
  listen(doc, 'keydown', (e) => { if (e.key === 'Escape' && target) hide(); });
  // A keyboard focus that lands inside a scroll area makes the browser scroll it into view, which used to hide the
  // tip 10-80 ms after it showed (found by KOMPOSITOR, 2026-10-08). While the tip is up because of keyboard focus
  // and that same control is still genuinely focused, a scroll just moves the tip with it instead of hiding it —
  // this removes the race entirely, rather than guessing a safe delay. Scroll still hides a hover-shown tip (it
  // isn't anchored to anything the user is still doing), and still hides a focus-shown one once focus has actually
  // left (shownByFocus false, or the control no longer :focus-visible — the focusout/blurTimer path above owns that).
  listen(doc.defaultView || window, 'scroll', () => {
    if (!target) return;
    if (shownByFocus && target.matches && target.matches(':focus-visible') && doc.activeElement === target) place(target);
    else hide();
  }, true);

  return function uninstall() { hide(); for (const [el, ev, fn, opt] of on) el.removeEventListener(ev, fn, opt); tip.remove(); };
}

/** View → Helper Text: off by default, remembered per app. Sets <html data-helper-text="on"> while on. */
export function helperText(app, { doc = document, store = (() => { try { return localStorage; } catch { return null; } })() } = {}) {
  const key = `v3ktr-${app}-helper-text`;
  let v = false;
  try { v = store?.getItem(key) === 'on'; } catch {}
  const apply = () => { if (v) doc.documentElement.setAttribute('data-helper-text', 'on'); else doc.documentElement.removeAttribute('data-helper-text'); };
  apply();
  return {
    get on() { return v; },
    set(next) { v = !!next; try { store?.setItem(key, v ? 'on' : 'off'); } catch {} apply(); return v; },
    toggle() { return this.set(!v); },
  };
}
