// V3KTR popup beside a row (v0.41.234; Patrick 2026-12-10, card DS-drive-editor: "Beside the row"): the settings that belong to ONE row
// (INCEPTOR's drive editor first) open next to it, on the colour picker's surface and by its placement rule.
//
//   const pop = openSidePopup(anchor, { row, side: 'auto', title: 'Drive Amount', label, keep, onClose });
//   if (pop) pop.body.append(…shared controls…);        → { el, body, place(), close(), isOpen }, or null
//
// anchor and row: an element, or a function returning the element as it is NOW (for an app that redraws the row; call pop.place() after the redraw).
// null is returned when this anchor's popup was already open: the press closed it.
// It stays beside its row: it follows a scroll and a resize, keeps inside the window as its content grows, and closes when the row goes
// or scrolls out of its own scroller. Esc, an outside press and Tab past either end close it. keep(target) = true: a press there is not outside.
// A field inside gets Esc first; while a drag is held inside, Esc, Tab, a scroll or a redraw never close it (it catches up on release).
// One popup at a time (with the colour picker), so a popup holds no control that opens another.
// NO IMPORTS (it vendors flat); top-level names are prefixed sdp / SDP_.

const SDP_GAP = 6;                 // from the row, and the least distance from the window's edge
const SDP_HELD = ['Delete', 'Backspace', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' ', 'Enter'];   // never reach the app's shortcuts
const SDP_FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const sdpClamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function openSidePopup(anchor, opts = {}) {
  const anchorNow = () => (typeof anchor === 'function' ? anchor() : anchor);
  const rowNow = () => (typeof opts.row === 'function' ? opts.row() : opts.row || anchorNow());
  const first = anchorNow();
  if (!first) return null;
  const doc = first.ownerDocument, win = doc.defaultView;
  const had = doc.vkPopup;
  if (had) { const same = had.anchor && had.anchor() === first; had.close(); if (same) return null; }

  const el = doc.createElement('div');
  el.className = 'vk-sidepop vk-scrollbar'; el.tabIndex = -1;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', opts.label || opts.title || 'Settings');
  if (opts.title) { const h = doc.createElement('h3'); h.className = 'vk-sidepop__head'; h.textContent = opts.title; el.appendChild(h); }
  const body = doc.createElement('div'); body.className = 'vk-sidepop__body'; el.appendChild(body);
  doc.body.appendChild(el);

  let shut = false, marked = null, side = null, held = false, scroller = null;   // held: a pointer is down inside, so a drag may be open and nothing closes the popup
  const mark = (a) => { if (marked && marked !== a) marked.setAttribute('aria-expanded', 'false'); marked = a; if (a) { a.setAttribute('aria-haspopup', 'dialog'); a.setAttribute('aria-expanded', 'true'); } };

  const outOfSight = (row, r) => {                            // of the scroller it last moved in
    if (!scroller || !scroller.contains(row)) return false;
    const s = scroller.getBoundingClientRect();
    return r.bottom <= s.top || r.top >= s.bottom;
  };

  function place() {
    if (shut) return;
    const row = rowNow();
    const r = row && row.isConnected ? row.getBoundingClientRect() : null;
    const lost = !r || (!r.width && !r.height) || outOfSight(row, r);   // removed, its panel or tab hidden, or scrolled away
    if (lost) { if (!held) close(); return; }
    mark(anchorNow());
    const w = el.offsetWidth, h = el.offsetHeight, vw = win.innerWidth, vh = win.innerHeight;
    if (!side) {                                              // chosen once, so growing content never makes it jump across
      const left = r.left - SDP_GAP * 2, right = vw - r.right - SDP_GAP * 2;
      side = opts.side === 'left' || opts.side === 'right' ? opts.side : (left >= w || left >= right ? 'left' : 'right');
      if (side === 'right' && right < w && left >= w) side = 'left'; else if (side === 'left' && left < w && right >= w) side = 'right';
    }
    el.style.left = sdpClamp(side === 'left' ? r.left - SDP_GAP - w : r.right + SDP_GAP, SDP_GAP, Math.max(SDP_GAP, vw - w - SDP_GAP)) + 'px';
    el.style.top = sdpClamp(r.top, SDP_GAP, Math.max(SDP_GAP, vh - h - SDP_GAP)) + 'px';
  }

  const back = () => { const a = anchorNow(); if (a && a.isConnected) a.focus({ preventScroll: true }); };
  const onDown = (e) => {
    const a = anchorNow();
    if (el.contains(e.target) || (a && a.contains(e.target)) || (opts.keep && opts.keep(e.target))) return;
    close();
  };
  const esc = (e) => { e.preventDefault(); e.stopPropagation(); close(); back(); };
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    if (held) { e.preventDefault(); e.stopPropagation(); return; }                              // never close under a drag
    if (el.contains(e.target) && e.target.matches('input, textarea, select')) return;   // a field cancels itself first
    esc(e);
  };
  const release = () => { if (!held) return; held = false; win.setTimeout(place, 0); };   // after the control has had its release
  const onMove = (e) => { if (!e.buttons) release(); };
  el.addEventListener('pointerdown', (e) => { if (!e.target.closest('select')) held = true; }, true);   // a select's own list swallows the release
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) esc(e); });   // a field that did not take it
  const onScroll = (e) => {
    const t = e.target, row = rowNow();
    if (el.contains(t)) return;
    if (row && t !== doc && t.contains(row)) scroller = t;   // the row's own scroller
    place();
  };
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const list = [...el.querySelectorAll(SDP_FOCUSABLE)].filter((n) => !n.disabled && n.tabIndex >= 0 && n.getClientRects().length);
      const at = doc.activeElement;
      const leaving = e.shiftKey ? (at === el || at === list[0]) : (!list.length || at === list[list.length - 1]);
      if (leaving) { e.preventDefault(); if (!held) { close(); back(); } }
    } else if (SDP_HELD.includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) e.stopPropagation();
  });

  function close() {
    if (shut) return; shut = true;
    const inside = el.contains(doc.activeElement);
    doc.removeEventListener('pointerdown', onDown, true); doc.removeEventListener('keydown', onKey, true);
    doc.removeEventListener('scroll', onScroll, true); win.removeEventListener('resize', place);
    doc.removeEventListener('pointerup', release, true); doc.removeEventListener('pointercancel', release, true); doc.removeEventListener('pointermove', onMove, true);
    grown.disconnect(); el.remove();
    const a = anchorNow(); if (a) a.setAttribute('aria-expanded', 'false'); if (marked && marked !== a) marked.setAttribute('aria-expanded', 'false');
    if (inside) back();
    if (doc.vkPopup && doc.vkPopup.close === close) doc.vkPopup = null;
    if (opts.onClose) opts.onClose();
  }

  doc.addEventListener('pointerup', release, true); doc.addEventListener('pointercancel', release, true); doc.addEventListener('pointermove', onMove, true);
  const grown = new win.ResizeObserver(() => place());
  doc.addEventListener('pointerdown', onDown, true); doc.addEventListener('keydown', onKey, true);
  doc.addEventListener('scroll', onScroll, true); win.addEventListener('resize', place);
  doc.vkPopup = { close, anchor: anchorNow };
  place();
  if (shut) return null;
  grown.observe(el);
  el.focus({ preventScroll: true });
  return { el, body, place, close, get isOpen() { return !shut; } };
}
