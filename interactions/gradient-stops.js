// V3KTR gradient stop editor (v0.41.214; Patrick 2026-12-03, card DS-gradient-stops: "A: stops under the bar", "run the gradient to the extents
// without the insets and have the stop end have left aligned and right aligned pointers, instead of centred"): the one bar-and-stops editor
// every app uses, in place of INCEPTOR's .in-clr-grad and PROCESSOR's .ramp-bar. CSS: app/gradient.css (.vk-grad*).
//
//   const g = mountGradientStops(host, { get: () => stops, onBegin: (label) => …, onInput: (stops, picked) => …, onCommit: () => …,
//                                        onSelect: (i) => …, onPick: (i, stopEl) => …, alpha: true, fixedEnds: false, selected: 0,
//                                        barCss: (stops) => css | null, colourAt: (stops, pos) => ({ color, a }) | null });
//   → { el, update(), select(i, { focus }), selected(), stop(), add(pos?), remove(i?), setPosition(pos), setStop(patch), reverse(), flush(), destroy() }
//
// AN APP'S OWN BLEND (v0.41.222; PROCESSOR's OKLCH): the module blends in sRGB. An app whose effect blends another way gives barCss(sorted
// stops) → the bar's CSS image, and colourAt(sorted stops, pos) → the colour a stop added there takes; either returning nothing = the module's
// own. Both are read at every repaint and add, so after switching the blend the app calls update().
//
// stops = [{ pos: 0..1, color: '#rrggbb', a?: 0..1 }] in any order; other fields are carried along. get() returns the app's current stops; every
// change goes out through onInput as a NEW sorted array (and the index of the picked stop in it), inside onBegin … onCommit = one undo step.
// The module owns the bar and the stops. The rows under it (Position, Angle, Stop colour, hex, Reverse) are the app's, from shared parts
// (see the specimen): Position calls setPosition inside the app's own scrub step, the swatch opens the shared colour picker and calls setStop.
//
// POINTER: a click on the bar adds a stop there in the colour already at that point; a drag moves a stop, which may pass its neighbours; a drag
// more than 30px above or below the bar removes it on release (never below two). KEYS on a focused stop: arrows 1% (Shift 10%), Home and End;
// a run of presses is one undo step; + or Insert adds a stop halfway to the next (from the last, toward the one before); Delete or Backspace
// removes and the pick goes to the stop before; Enter or Space opens its colour. These keys never reach the app's shortcuts; every other key,
// and any key with Ctrl, Cmd or Alt, is the app's. A pending run is committed before the app acts: on such a key, on a press anywhere, and
// when the focus leaves. While a stop is being dragged no key does anything, and a drag that loses the pointer ends like a cancel (an app
// that undoes from a window capture listener ignores it while a step is open). fixedEnds: the first and last stop stay at 0 and 100% and cannot be removed.
// NO IMPORTS (it vendors flat); top-level names are prefixed gst / GST_ so they cannot collide with an app's.

export const GST_OFF = 30;      // px above or below the bar at which a dragged stop is removed
const GST_RUN = 600;            // ms after the last key press at which a run of presses is committed
const GST_SLOP = 3;             // px before a press becomes a drag
const GST_TIP_BAR = 'Click to add a stop. Drag a stop off to remove it.';
const GST_TIP_STOP = '+ adds a stop. Enter picks its colour. Delete removes it.';
const GST_TIP_KEPT = '+ adds a stop. Enter picks its colour.';

const GST_clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const GST_round = (x) => Math.round(x * 1000) / 1000;
const GST_rgb = (hex) => { let t = String(hex || '').replace(/^#/, ''); if (t.length === 3) t = t.replace(/./g, (c) => c + c); return [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16) || 0); };
const GST_hex = (rgb) => '#' + rgb.map((v) => GST_clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const GST_a = (s) => (s.a == null ? 1 : s.a);

/** A sorted copy (stops at one position keep their order). */
export function gstSort(stops) { return stops.map((s, i) => [s, i]).sort((x, y) => x[0].pos - y[0].pos || x[1] - y[1]).map((x) => x[0]); }

/** The colour a gradient already has at pos (premultiplied, as a CSS gradient blends) → { color, a }. */
export function gstColourAt(stops, pos) {
  const st = gstSort(stops);
  const hi = st.findIndex((s) => s.pos >= pos);
  if (hi === 0) return { color: st[0].color, a: GST_a(st[0]) };
  if (hi < 0) { const z = st[st.length - 1]; return { color: z.color, a: GST_a(z) }; }
  const l = st[hi - 1], r = st[hi], t = r.pos === l.pos ? 0 : (pos - l.pos) / (r.pos - l.pos);
  const mix = (x, y) => x + (y - x) * t, a = mix(GST_a(l), GST_a(r)), cl = GST_rgb(l.color), cr = GST_rgb(r.color);
  return { color: GST_hex(cl.map((v, i) => (a > 0 ? mix(v * GST_a(l), cr[i] * GST_a(r)) / a : mix(v, cr[i])))), a: GST_round(a) };
}

/** The bar's CSS gradient, left to right. */
export function gstCss(stops, alpha = true) {
  const st = gstSort(stops);
  const part = (s) => `rgba(${GST_rgb(s.color).join(',')},${alpha ? GST_a(s) : 1}) ${GST_round(s.pos * 100)}%`;
  return `linear-gradient(90deg,${(st.length > 1 ? st : [st[0], st[0]]).map(part).join(',')})`;
}

/** The gradient end for end (a new sorted array). */
export function gstReverse(stops) { return gstSort(stops).reverse().map((s) => ({ ...s, pos: GST_round(1 - s.pos) })); }

export function mountGradientStops(host, o) {
  const doc = host.ownerDocument, win = doc.defaultView;
  const alpha = !!o.alpha, fixed = !!o.fixedEnds, runMs = o.runMs == null ? GST_RUN : o.runMs;
  const make = (tag, cls, attrs = {}) => { const e = doc.createElement(tag); e.className = cls; for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
  const el = make('div', 'vk-grad');
  const bar = make('div', 'vk-grad__bar', { 'data-tip': 'Gradient', 'data-tip-desc': GST_TIP_BAR });
  const track = make('div', 'vk-grad__stops', { role: 'group', 'aria-label': 'Gradient stops' });
  el.append(bar, track);
  host.append(el);

  let sel = o.selected || 0, told = -1, run = null, drag = null, calling = 0, items = [];
  const read = () => gstSort(o.get());
  const isEnd = (i, n) => fixed && (i === 0 || i === n - 1);
  const lo = () => (fixed ? 0.01 : 0), hi = () => (fixed ? 0.99 : 1);
  const tell = () => { if (told !== sel) { told = sel; if (o.onSelect) o.onSelect(sel); } };
  // An app that repaints from its store calls update() from inside these three; the editor repaints itself right after, so that update() is ignored.
  const call = (fn, ...a) => { calling++; try { return fn(...a); } finally { calling--; } };
  const emit = (stops) => call(o.onInput, stops, sel);
  const begin = (label) => call(o.onBegin, label);
  const commit = () => call(o.onCommit);

  /** Commit a pending run of key presses. */
  function flush() { if (!run) return; win.clearTimeout(run); run = null; commit(); }
  const once = (label, fn) => { flush(); begin(label); try { fn(); } finally { commit(); } };

  /** st with stop i moved to pos → { stops, index } (it takes a neighbour's place only once it has passed it). */
  function moved(st, i, pos) {
    const next = st.slice(), s = { ...st[i], pos: GST_round(GST_clamp(pos, lo(), hi())) };
    next[i] = s;
    const out = gstSort(next);
    return { stops: out, index: out.indexOf(s) };
  }

  function stopEl() {
    const b = make('button', 'vk-grad__stop', { type: 'button', role: 'slider', 'data-tip': 'Stop', 'aria-valuemin': '0', 'aria-valuemax': '100' });
    b.append(doc.createElement('i'));
    b.addEventListener('focus', () => { const i = items.indexOf(b); if (i >= 0 && i !== sel) { flush(); sel = i; render(); tell(); } });
    b.addEventListener('pointerdown', (e) => press(e, b));
    b.addEventListener('keydown', (e) => key(e, b));
    return b;
  }

  /** Repaint from the app's stops. keep = the element that stands for stop keepAt and must stay in the DOM (it has the focus or the pointer);
   *  gone = a dragged element whose stop is, for now, removed. */
  function render(keep = null, keepAt = -1, gone = null) {
    const st = read(), n = st.length;
    sel = GST_clamp(sel, 0, n - 1);
    if (!keep && !gone) { const f = items.indexOf(doc.activeElement); if (f >= 0 && f < n) { keep = items[f]; keepAt = f; } }
    const pool = items.filter((b) => b !== keep && b !== gone), want = keep ? n - 1 : n;
    while (pool.length > want) pool.pop().remove();
    while (pool.length < want) pool.push(stopEl());
    if (keep) pool.splice(keepAt, 0, keep);
    items = pool;
    // DOM order = Tab order. The kept element is never taken out of the DOM (that would drop the focus and the pointer): the others move round it.
    const anchor = keep || gone;
    if (keep) { for (let i = 0; i < keepAt; i++) track.insertBefore(items[i], keep); let after = keep; for (let i = keepAt + 1; i < items.length; i++) { after.after(items[i]); after = items[i]; } }
    else for (const b of items) if (b !== anchor) track.append(b);
    st.forEach((s, i) => paint(items[i], s, i, n));
    bar.style.setProperty('--vk-grad', (o.barCss && o.barCss(st)) || gstCss(st, alpha));
  }
  function paint(b, s, i, n) {
    const kept = isEnd(i, n), pc = GST_round(s.pos * 100), c = GST_rgb(s.color);
    b.classList.toggle('is-on', i === sel); b.classList.toggle('is-fixed', kept); b.classList.remove('is-off'); b.style.removeProperty('--dy');
    b.style.setProperty('--p', String(GST_round(s.pos)));
    b.style.setProperty('--c', `rgb(${c.join(',')})`);   // the square shows the colour; how see-through it is shows on the bar
    b.setAttribute('data-index', String(i));
    b.setAttribute('aria-label', `Stop ${i + 1} of ${n}, ${s.color.toUpperCase()}${kept ? ', fixed end' : ''}`);
    b.setAttribute('aria-valuenow', String(Math.round(pc)));
    b.setAttribute('aria-valuetext', `${pc} %${alpha && GST_a(s) < 1 ? `, alpha ${Math.round(GST_a(s) * 100)} %` : ''}`);
    b.setAttribute('data-tip-desc', kept || n <= 2 ? GST_TIP_KEPT : GST_TIP_STOP);
    if (i === sel) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  }
  const focusSel = () => { const b = items[sel]; if (b) b.focus({ preventScroll: true }); };

  function addAt(pos, focus = true) {
    const st = read(), p = GST_round(GST_clamp(pos, lo(), hi())), at = (o.colourAt && o.colourAt(st, p)) || gstColourAt(st, p);
    const s = { pos: p, color: at.color }; if (alpha) s.a = at.a == null ? gstColourAt(st, p).a : at.a;
    const out = gstSort([...st, s]);
    once('Add stop', () => { sel = out.indexOf(s); emit(out); });
    render(); if (focus) focusSel(); tell();
    return sel;
  }
  function removeAt(i, focus = true) {
    const st = read();
    if (st.length <= 2 || isEnd(i, st.length)) return false;
    once('Remove stop', () => { sel = Math.max(0, i - 1); emit(st.filter((_, j) => j !== i)); });
    render(); if (focus) focusSel(); tell();
    return true;
  }

  function key(e, b) {
    // inside a drag the undo step is open, so no key does anything: Tab would move the dragged button and lose its release, and an app key
    // would act inside the step. Before the lookup below: a stop dragged off the bar still has the focus and is no longer one of the items
    if (drag) { e.preventDefault(); e.stopPropagation(); return; }
    const i = items.indexOf(b);
    if (i < 0) return;
    if (e.ctrlKey || e.metaKey || e.altKey) { flush(); return; }   // the app's (undo must find the run committed)
    const k = e.key, dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[k];
    const own = () => { e.preventDefault(); e.stopPropagation(); };
    const adds = k === '+' || k === 'Insert', removes = k === 'Delete' || k === 'Backspace', picks = k === 'Enter' || k === ' ';
    if (!(dir || k === 'Home' || k === 'End' || adds || removes || picks)) { if (!/^(Shift|Control|Alt|AltGraph|Meta)$/.test(k)) flush(); return; }   // the app's, likewise
    if (dir || k === 'Home' || k === 'End') {
      own();
      const st = read();
      if (isEnd(i, st.length)) return;
      const to = k === 'Home' ? lo() : k === 'End' ? hi() : st[i].pos + dir * (e.shiftKey ? 0.1 : 0.01);
      const r = moved(st, i, to);
      if (r.stops[r.index].pos === st[i].pos) return;
      if (run) win.clearTimeout(run); else begin('Move stop');
      run = win.setTimeout(flush, runMs);
      sel = r.index; emit(r.stops);
      render(b, r.index); tell();
    } else if (adds) {
      own();
      const st = read(), j = i < st.length - 1 ? i + 1 : i - 1;
      addAt((st[i].pos + st[j].pos) / 2);
    } else if (removes) {
      own(); flush(); removeAt(i);
    } else {
      own(); flush(); sel = i; render(); tell();
      if (o.onPick) o.onPick(i, b);
    }
  }

  function press(e, b) {
    if (e.button !== 0 || drag) return;
    e.preventDefault();
    flush();
    const i = items.indexOf(b);
    sel = i; render(); tell();
    b.focus({ preventScroll: true, focusVisible: false });
    const start = read(), box = bar.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, p0 = start[i].pos;
    if (isEnd(i, start.length)) return;
    b.setPointerCapture(e.pointerId);
    let going = false, gone = false;
    const move = (ev) => {
      if (!going) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < GST_SLOP) return; going = true; begin('Move stop'); }
      const pos = p0 + (ev.clientX - x0) / box.width;
      gone = start.length > 2 && (ev.clientY < box.top - GST_OFF || ev.clientY > box.bottom + GST_OFF);
      if (gone) {
        sel = Math.max(0, i - 1); emit(start.filter((_, j) => j !== i));
        render(null, -1, b);
        b.classList.add('is-off'); b.classList.remove('is-on');
        b.style.setProperty('--p', String(GST_round(GST_clamp(pos, 0, 1)))); b.style.setProperty('--dy', `${ev.clientY - y0}px`);
      } else {
        const r = moved(start, i, pos);
        sel = r.index; emit(r.stops);
        render(b, r.index);
      }
      tell();
    };
    const lost = () => end({ type: 'pointercancel' });   // the button lost the pointer some other way: the drag still ends
    const end = (ev) => {
      b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', end); b.removeEventListener('pointercancel', end); b.removeEventListener('lostpointercapture', lost);
      drag = null;
      if (!going) return;
      if (gone && ev.type === 'pointercancel') { gone = false; sel = i; emit(start); }   // a cancelled drag never removes
      commit();
      if (!items.includes(b)) b.remove();   // dropped off the bar (or its removal was cancelled: render() makes a fresh one)
      render(); tell();
      items[sel].focus({ preventScroll: true, focusVisible: false });
    };
    drag = { drop() { b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', end); b.removeEventListener('pointercancel', end); b.removeEventListener('lostpointercapture', lost); drag = null; if (going) commit(); } };
    b.addEventListener('pointermove', move); b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', lost);
  }

  bar.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag) return;
    e.preventDefault();
    const r = bar.getBoundingClientRect();
    addAt((e.clientX - r.left) / r.width, false);
    items[sel].focus({ preventScroll: true, focusVisible: false });
  });
  track.addEventListener('focusout', (e) => { if (!track.contains(e.relatedTarget)) flush(); });
  doc.addEventListener('pointerdown', flush, true);   // a press anywhere (the app's own scrub or button) finds the run committed

  render(); told = sel;

  return {
    el,
    /** Repaint after the app's stops changed outside the editor (undo, a preset, another stop set). */
    update() {
      if (drag || calling) return;
      const had = items.includes(doc.activeElement);
      render(); if (had && doc.activeElement !== items[sel]) focusSel(); tell();
    },
    select(i, { focus = false } = {}) { flush(); sel = i; render(); if (focus) focusSel(); tell(); },
    selected: () => sel,
    stop: () => read()[sel],
    add(pos) { const st = read(), j = sel < st.length - 1 ? sel + 1 : sel - 1; return addAt(pos == null ? (st[sel].pos + st[j].pos) / 2 : pos, false); },
    remove: (i = sel) => removeAt(i, false),
    /** Move the picked stop (the Position row). No undo step of its own: call it inside the app's scrub or field step. */
    setPosition(pos) { const st = read(); if (isEnd(sel, st.length)) return sel; const r = moved(st, sel, pos); sel = r.index; emit(r.stops); render(); tell(); return sel; },
    /** Patch the picked stop's colour or alpha (the colour picker). No undo step of its own. */
    setStop(patch) { const st = read(); st[sel] = { ...st[sel], ...patch, pos: st[sel].pos }; emit(st); render(); },
    reverse() { const st = read(), n = st.length; once('Reverse gradient', () => { sel = n - 1 - sel; emit(gstReverse(st)); }); render(); tell(); },
    flush,
    destroy() { if (drag) drag.drop(); flush(); doc.removeEventListener('pointerdown', flush, true); el.remove(); items = []; },
  };
}
