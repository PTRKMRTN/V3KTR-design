// V3KTR colour picker (v0.41.208; Patrick 2026-12-02, card DS-colour-picker-area: "A square and a hue bar"): the one picker every app uses
// for a colour setting, in place of PROCESSOR's .cp-pop, INCEPTOR's wheel popover and the browser's own colour input.
//
//   const pk = mountColourPicker(host, { value: '#4d9bff', alpha: true, none: true, eyedropper: true, before: true, rgb: false,
//                                        title: 'Fill', onInput: (c) => …, onCommit: (c) => …, onNone: () => … });
//   → { get(), set(value, { silent }), setBefore(hex), destroy(), el }
//   const pop = openColourPopup(anchorEl, { row, side: 'auto', …the same options…, onClose });   → { picker, close() }
//
// c = { hex: '#RRGGBB', r, g, b (0..255), a (0..1), h (0..360), s, v (0..1), none: boolean }
// PARTS ARE OPTIONAL PER SETTING: the colour area and the hue bar are always there; alpha adds an alpha bar; none adds a None button;
// eyedropper adds the shared dropper (true = the browser's EyeDropper where it exists, hidden where it does not; a function = the app's
// own sampler, async, returning '#rrggbb' or null: PROCESSOR's "Pick from the picture"); before adds the before and now chips; rgb adds R G B fields.
// onInput runs while the colour changes (a drag, a typed digit), onCommit once it settles (drag end, Enter, blur, a key step, an eyedropper pick).
//
// GESTURES: drag the area (saturation across, brightness up) and the bars; Shift while dragging moves a tenth as far (the suite's slider rule);
// arrow keys step 1% (hue 1 degree), Shift+arrow 10% (hue 36 degrees); the hex field takes 3 or 6 digits (8 with alpha), with or without #;
// R G B take 0 to 255. Esc and an outside press close a popup. A grey keeps its hue (the hue bar does not jump to red).
// NO IMPORTS (it vendors flat); top-level names are prefixed cpk / CPK_ so they cannot collide with an app's. The dropper drawing below is a copy of
// MENU_ICONS.eyedrop, and test/colour-picker.test.mjs fails if the two drift.

const CPK_EYEDROP = '<path d="M4.53 18.33L11.96 8.79L15.21 12.04L5.67 19.47Z"/><path d="M10.9 7.73L12.1 6.53L17.47 11.9L16.27 13.1Z"/><path d="M12.52 6.95L16.13 3.34A3.2 3.2 0 0 1 20.66 7.87L17.05 11.48"/><path d="M8.64 13.67L10.33 15.36" opacity="0.6"/><circle cx="2.98" cy="21.02" r="1.2" fill="currentColor" stroke="none"/>';
const CPK_FINE = 0.1;      // Shift while dragging: a tenth as far
const CPK_clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function cpkHexToRgb(hex) {
  let t = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(t)) t = t.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(t)) return null;
  return [parseInt(t.slice(0, 2), 16), parseInt(t.slice(2, 4), 16), parseInt(t.slice(4, 6), 16)];
}
export function cpkRgbToHex(r, g, b) {
  return '#' + [r, g, b].map((x) => CPK_clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
export function cpkRgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, mx ? d / mx : 0, mx];
}
export function cpkHsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360; const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

export function mountColourPicker(host, opts = {}) {
  const o = { alpha: false, none: false, eyedropper: false, before: false, rgb: false, ...opts };
  const doc = host.ownerDocument;
  let H = 0, S = 0, V = 0, A = 1, isNone = false, beforeHex = null;
  const root = doc.createElement('div'); root.className = 'vk-cpick' + (o.className ? ' ' + o.className : '');
  const hasEye = o.eyedropper === true ? typeof doc.defaultView.EyeDropper === 'function' : typeof o.eyedropper === 'function';
  root.innerHTML =
    (o.title ? `<h3 class="vk-cpick__head">${String(o.title).replace(/[&<]/g, (c) => ({ '&': '&amp;', '<': '&lt;' })[c])}</h3>` : '') +
    '<div class="vk-cpick__area" role="slider" aria-roledescription="2D slider" tabindex="0" aria-label="Saturation and brightness" aria-valuemin="0" aria-valuemax="100"><i class="vk-cpick__puck"></i></div>' +
    '<div class="vk-cpick__bar vk-cpick__hue" role="slider" tabindex="0" aria-label="Hue" aria-valuemin="0" aria-valuemax="360"><i class="vk-cpick__tick"></i></div>' +
    (o.alpha ? '<div class="vk-cpick__bar vk-cpick__alpha" role="slider" tabindex="0" aria-label="Alpha" aria-valuemin="0" aria-valuemax="100"><i class="vk-cpick__tick"></i></div>' : '') +
    '<div class="vk-cpick__row">' + (o.before ? '<span class="vk-cpick__chips"><i data-cpk="before" data-tip="Before"></i><i data-cpk="now" data-tip="Now"></i></span>' : '<span class="vk-cpick__chips vk-cpick__chips--one"><i data-cpk="now" data-tip="Now"></i></span>') +
      '<input class="vk-input vk-cpick__hex" spellcheck="false" autocomplete="off" aria-label="Hex colour" maxlength="9">' +
      (hasEye ? `<button type="button" class="vk-icon-tog vk-cpick__eye" data-tip="Pick from the picture" aria-label="Pick from the picture"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${CPK_EYEDROP}</svg></button>` : '') +
      (o.none ? '<button type="button" class="vk-btn vk-cpick__none" aria-pressed="false">None</button>' : '') + '</div>' +
    (o.rgb ? '<div class="vk-cpick__rgb">' + ['R', 'G', 'B'].map((n, i) => `<label>${n}<input class="vk-input" data-rgb="${i}" type="number" min="0" max="255" aria-label="${['Red', 'Green', 'Blue'][i]}"></label>`).join('') + '</div>' : '');
  host.appendChild(root);
  const q = (s) => root.querySelector(s);
  const area = q('.vk-cpick__area'), puck = q('.vk-cpick__puck'), hue = q('.vk-cpick__hue'), alphaBar = q('.vk-cpick__alpha');
  const hexIn = q('.vk-cpick__hex'), nowChip = q('[data-cpk="now"]'), beforeChip = q('[data-cpk="before"]'), noneBtn = q('.vk-cpick__none'), eyeBtn = q('.vk-cpick__eye');
  const rgbIn = [...root.querySelectorAll('[data-rgb]')];

  const rgbNow = () => cpkHsvToRgb(H, S, V);
  const snap = () => { const [r, g, b] = rgbNow(), hex = cpkRgbToHex(r, g, b), rr = Math.round(r), gg = Math.round(g), bb = Math.round(b); return { hex, r: rr, g: gg, b: bb, a: A, h: H, s: S, v: V, none: isNone }; };
  const paint = () => {
    const c = snap();
    area.style.setProperty('--cpk-h', H.toFixed(1)); puck.style.left = (S * 100) + '%'; puck.style.top = ((1 - V) * 100) + '%';
    hue.querySelector('i').style.left = (H / 360 * 100) + '%'; hue.setAttribute('aria-valuenow', Math.round(H)); hue.setAttribute('aria-valuetext', Math.round(H) + ' degrees');
    area.setAttribute('aria-valuenow', Math.round(S * 100));
    area.setAttribute('aria-valuetext', 'Saturation ' + Math.round(S * 100) + '%, brightness ' + Math.round(V * 100) + '%');
    if (alphaBar) { alphaBar.style.setProperty('--cpk-c', c.hex); alphaBar.querySelector('i').style.left = (A * 100) + '%'; alphaBar.setAttribute('aria-valuenow', Math.round(A * 100)); alphaBar.setAttribute('aria-valuetext', Math.round(A * 100) + '%'); }
    nowChip.style.background = isNone ? '' : c.hex; nowChip.classList.toggle('is-none', isNone);
    if (doc.activeElement !== hexIn) hexIn.value = isNone ? '' : c.hex;
    hexIn.placeholder = isNone ? 'None' : '';
    rgbIn.forEach((inp, i) => { if (doc.activeElement !== inp) inp.value = isNone ? '' : [c.r, c.g, c.b][i]; });
    root.classList.toggle('is-none', isNone); if (noneBtn) noneBtn.setAttribute('aria-pressed', String(isNone));
  };
  const input = () => { paint(); o.onInput && o.onInput(snap()); };
  let lastKey = null; const keyOf = (c) => c.none ? 'none' : c.hex + '|' + c.a.toFixed(3);
  const commit = () => { const c = snap(), k = keyOf(c); if (k === lastKey) return; lastKey = k; o.onCommit && o.onCommit(c); };
  const setHex = (hex, keepHue = true) => { const rgb = cpkHexToRgb(hex); if (!rgb) return false; const [h, s, v] = cpkRgbToHsv(...rgb); if (!(keepHue && (s === 0 || v === 0))) H = h; S = s; V = v; return true; };

  // pointer drags (area, hue, alpha) with the Shift-fine rule: a held Shift moves a tenth as far from where it was pressed
  function drag(el, fn) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch (_) { /* a synthetic pointer */ }
      const r = el.getBoundingClientRect(); let anc = null, lastShift = false, last = { x: e.clientX, y: e.clientY };
      const at = (ev) => { // absolute until Shift is first pressed; then relative to a point re-based on every Shift change
        const x = ev.clientX, y = ev.clientY;
        if (!anc && !ev.shiftKey) { last = { x, y }; return [(x - r.left) / r.width, (y - r.top) / r.height, null, 1]; }
        if (!anc || ev.shiftKey !== lastShift) { anc = { x: last.x, y: last.y, S, V, H, A }; lastShift = ev.shiftKey; }
        const k = ev.shiftKey ? CPK_FINE : 1, out = [(x - anc.x) / r.width * k, (y - anc.y) / r.height * k, anc, 1]; last = { x, y }; return out;
      };
      const apply = (ev) => { isNone = false; fn(...at(ev)); input(); };
      apply(e);
      const mv = (ev) => apply(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); commit(); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }
  drag(area, (fx, fy, an) => { if (an) { S = CPK_clamp(an.S + fx, 0, 1); V = CPK_clamp(an.V - fy, 0, 1); } else { S = CPK_clamp(fx, 0, 1); V = CPK_clamp(1 - fy, 0, 1); } });
  drag(hue, (fx, _fy, an) => { H = an ? CPK_clamp(an.H + fx * 360, 0, 360) : CPK_clamp(fx * 360, 0, 360); });
  if (alphaBar) drag(alphaBar, (fx, _fy, an) => { A = an ? CPK_clamp(an.A + fx, 0, 1) : CPK_clamp(fx, 0, 1); });

  // keyboard: arrows 1%, Shift+arrow 10% (the suite's slider rule); hue 1 degree and 36
  const key = (el, fn) => el.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
    e.preventDefault(); isNone = false; fn(d[0], d[1], e.shiftKey ? 10 : 1); input(); commit();
  });
  key(area, (dx, dy, n) => { S = CPK_clamp(S + dx * n / 100, 0, 1); V = CPK_clamp(V + dy * n / 100, 0, 1); });
  key(hue, (dx, dy, n) => { H = CPK_clamp(H + (dx || dy) * (n === 10 ? 36 : 1), 0, 360); });
  if (alphaBar) key(alphaBar, (dx, dy, n) => { A = CPK_clamp(A + (dx || dy) * n / 100, 0, 1); });

  // hex: live on a valid entry, committed on Enter or blur; an invalid entry goes back to the current colour on blur
  const applyHex = () => { const t = hexIn.value.trim().replace(/^#/, ''), eight = o.alpha && /^[0-9a-f]{8}$/i.test(t); if ((eight || /^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(t)) && setHex(eight ? t.slice(0, 6) : t)) { if (eight) A = parseInt(t.slice(6), 16) / 255; isNone = false; input(); } };
  hexIn.addEventListener('input', () => { if (/^#?[0-9a-f]{6}$/i.test(hexIn.value.trim()) || (o.alpha && /^#?[0-9a-f]{8}$/i.test(hexIn.value.trim()))) applyHex(); });
  hexIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyHex(); commit(); hexIn.blur(); } });
  hexIn.addEventListener('blur', () => { paint(); });
  hexIn.addEventListener('change', () => { applyHex(); commit(); });
  rgbIn.forEach((inp) => {
    inp.addEventListener('input', () => { const [r, g, b] = rgbIn.map((x) => CPK_clamp(+x.value || 0, 0, 255)); const [h, s, v] = cpkRgbToHsv(r, g, b); if (!(s === 0 || v === 0)) H = h; S = s; V = v; isNone = false; input(); });
    inp.addEventListener('change', () => { commit(); paint(); });
  });
  if (noneBtn) noneBtn.addEventListener('click', () => { isNone = true; paint(); o.onNone && o.onNone(); commit(); });
  let busy = false;
  if (eyeBtn) eyeBtn.addEventListener('click', async (e) => {
    e.preventDefault(); e.stopPropagation(); if (busy) return; busy = true; root.dataset.cpkBusy = '1';
    try {
      const hex = o.eyedropper === true ? (await new (doc.defaultView.EyeDropper)().open()).sRGBHex : await o.eyedropper();
      if (hex && setHex(hex)) { isNone = false; input(); commit(); }
    } catch (_) { /* cancelled */ } finally { busy = false; delete root.dataset.cpkBusy; }
  });

  const api = {
    el: root,
    get: snap,
    set(v, { silent = false } = {}) {
      if (v === null || v === 'none') isNone = true;
      else { isNone = false; const hex = typeof v === 'string' ? v : v && v.hex; if (hex) setHex(hex); if (v && typeof v === 'object' && typeof v.a === 'number') A = CPK_clamp(v.a, 0, 1); }
      paint(); lastKey = keyOf(snap()); if (!silent) input();
    },
    setBefore(hex) { beforeHex = hex; if (beforeChip) beforeChip.style.background = hex || ''; },
    destroy() { root.remove(); },
  };
  if (o.value === null || o.value === 'none') isNone = true; else if (o.value) { const hex = typeof o.value === 'string' ? o.value : o.value.hex; if (hex) setHex(hex, false); if (typeof o.value === 'object' && typeof o.value.a === 'number') A = CPK_clamp(o.value.a, 0, 1); }
  if (o.before) api.setBefore(isNone ? null : cpkRgbToHex(...rgbNow()));
  paint(); lastKey = keyOf(snap());
  return api;
}

let cpkOpen = null;   // one popup at a time
// A popup beside the row, never over it: on the side with room (auto prefers the left, over the rail, as PROCESSOR does; INCEPTOR's flips right when it must), top-aligned and kept inside the window.
export function openColourPopup(anchor, opts = {}) {
  if (cpkOpen) cpkOpen.close();
  if (anchor.ownerDocument.vkPopup) anchor.ownerDocument.vkPopup.close();   // one popup at a time, the side popup included
  const doc = anchor.ownerDocument, win = doc.defaultView;
  const pop = doc.createElement('div'); pop.className = 'vk-cpick-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', opts.title ? opts.title + ' colour' : 'Colour');
  doc.body.appendChild(pop);
  const picker = mountColourPicker(pop, { ...opts, before: opts.before !== false });
  const rowEl = opts.row || anchor, r = rowEl.getBoundingClientRect(), w = pop.offsetWidth || 240, h = pop.offsetHeight || 260, gap = 6;
  const room = { left: r.left - gap - 6, right: win.innerWidth - r.right - gap - 6 };
  let side = opts.side === 'left' || opts.side === 'right' ? opts.side : (room.left >= w || room.left >= room.right ? 'left' : 'right');
  if (side === 'right' && room.right < w && room.left >= w) side = 'left'; else if (side === 'left' && room.left < w && room.right >= w) side = 'right';
  pop.style.left = CPK_clamp(side === 'left' ? r.left - gap - w : r.right + gap, 6, Math.max(6, win.innerWidth - w - 6)) + 'px';
  pop.style.top = CPK_clamp(r.top, 6, Math.max(6, win.innerHeight - h - 6)) + 'px';
  const onDown = (e) => { if (pop.contains(e.target) || anchor.contains(e.target) || pop.firstChild.dataset.cpkBusy) return; close(); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); try { anchor.focus(); } catch (_) { /* gone */ } } };
  doc.addEventListener('pointerdown', onDown, true); doc.addEventListener('keydown', onKey, true);
  let shut = false;
  function close() { if (shut) return; shut = true; doc.removeEventListener('pointerdown', onDown, true); doc.removeEventListener('keydown', onKey, true); pop.remove(); if (cpkOpen && cpkOpen.pop === pop) cpkOpen = null; if (doc.vkPopup && doc.vkPopup.close === close) doc.vkPopup = null; opts.onClose && opts.onClose(); }
  cpkOpen = { pop, close };
  doc.vkPopup = { close };
  return { picker, close, el: pop };
}
