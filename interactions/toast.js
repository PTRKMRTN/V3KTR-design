// V3KTR toasts (v0.25.0): the behaviour behind .vk-toast, the same in every app. T4 of the help pattern: non-blocking
// news ("Saved", "Couldn't read that file. Try a PNG, JPG or WebP."). Use the alert dialog only when the person must act.
//
//   toast('Saved')                                      a plain message
//   toast({ what: "Couldn't read that file.", todo: 'Try a PNG, JPG or WebP.' }, { kind: 'error' })
//                                                       the template: "What happened. What to do."
//   toast(msg, { ms: 4000, action: { label: 'Undo', run: () => … } })
//   toast('Sending to KOMPOSITOR…', { pinned: true, action: { label: 'Stop', run: () => … } })   (v0.41.198) a progress pill, see below
//   → { el, close() }
//
//   - A news toast is role="status", an error role="alert". News is spoken by a second, hidden announcer that is already in the page when the words arrive
//     (v0.41.239, INCEPTOR: a live region that arrives with its words is often not read), so the visible news toast says aria-live="off": it is read once.
//     An error keeps role="alert", which screen readers read as it arrives.
//   - One toast at a time: a new one replaces the current one (no stacks piling up over the canvas).
//   - WHERE: centred above the viewport bars of a HOST element, one stacked step above the bottom toolbar
//     (bottom: --vp-bar-bottom + --vp-bar-step * (1 + --vp-bars-extra) + 4px; v0.41.92: set --vp-bars-extra:1 on the host while a timeline bar is visible and the toast sits above it). Set the host once with setToastHost(viewportEl), or per call with
//     { host }; it should be the canvas area (it gets position:relative if it is static). Without a host it falls back to
//     the whole window, which is off-centre in an app with side panels (v0.25.2: found by DIMENSOR, 291 px off).
//   - It stays ms (default 3200; errors 6000), and stays while the pointer is over it or it has focus. Esc closes it.
//     ⚠️ While shown it catches the pointer where it sits (so hover-hold and its action work): keep it short.
//   - `pinned: true` (v0.41.198, INCEPTOR's send status): a progress pill for work that is still running. It shows a pulsing dot (`.vk-toast__dot`) before the words, stays until the app closes it (no timer, hover and focus change nothing), and Esc does NOT close it (Esc would hide a send that is still going; the action is the way to stop it). The action, if any, is the compact `.vk-toast__action` button. The app closes it when the work settles, or a new `toast()` replaces it, so the result toast takes the pill's place: one message on screen, never two. It sits where every toast sits (same spot, same `--vp-bars-extra` rule); do NOT add `.vk-toast--pinned` to it, that class is for a pill an app builds and places itself (PROCESSOR's depth-progress pill).
//   - Raw errors never go in here: log err to the console and show the template instead.

const regions = new Map();   // host element → its region
let current = null, defaultHost = null;

const toastSayers = new Map();   // document → its hidden announcer
let toastSayTimer = 0;
function toastSayer(doc) {
  const have = toastSayers.get(doc);
  if (have && have.isConnected) return have;
  const el = doc.createElement('div');
  el.setAttribute('data-toast-say', '');   // styled inline: an app that pulls only some of the sheets must not show it
  el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-atomic', 'true');
  el.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none;';
  (doc.body || doc.documentElement).appendChild(el);
  toastSayers.set(doc, el);
  return el;
}
// emptied first and filled a moment later: the announcer is in the page before the words, and the same words twice are read twice
function toastSay(doc, words) {
  const el = toastSayer(doc);
  clearTimeout(toastSayTimer);
  el.textContent = '';
  if (words) toastSayTimer = setTimeout(() => { el.textContent = words; }, 100);
}

/** Set where toasts appear from now on: the app's canvas / viewport element. */
export function setToastHost(el) { defaultHost = el || null; if (el) toastSayer(el.ownerDocument); }

function ensureRegion(doc, host) {
  const key = host || doc;
  const have = regions.get(key);
  if (have && have.isConnected) return have;
  const region = doc.createElement('div');
  region.className = 'vk-toast-region';
  const pos = host ? 'absolute' : 'fixed';
  region.style.cssText = `position:${pos};left:50%;transform:translateX(-50%);bottom:calc(var(--vp-bar-bottom, 50px) + var(--vp-bar-step, 36px) * (1 + var(--vp-bars-extra, 0)) + 4px);z-index:900;pointer-events:none;`;
  if (host && (doc.defaultView || window).getComputedStyle(host).position === 'static') host.style.position = 'relative';
  (host || doc.body || doc.documentElement).appendChild(region);
  regions.set(key, region);
  return region;
}

export function toast(message, { kind = 'info', ms, action, pinned = false, host = defaultHost, doc = document } = {}) {
  const text = typeof message === 'string' ? message : [message.what, message.todo].filter(Boolean).join(' ');
  const r = ensureRegion(doc, host);
  if (current) current.close();
  const el = doc.createElement('div');
  el.className = 'vk-toast' + (kind === 'error' ? ' vk-toast--error' : '');
  el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  if (kind !== 'error') el.setAttribute('aria-live', 'off');
  el.style.pointerEvents = 'auto';
  if (pinned) { const dot = doc.createElement('span'); dot.className = 'vk-toast__dot'; dot.setAttribute('aria-hidden', 'true'); el.appendChild(dot); }
  const span = doc.createElement('span'); span.textContent = text; el.appendChild(span);
  if (action) {
    const b = doc.createElement('button'); b.type = 'button'; b.className = pinned ? 'vk-btn vk-btn--compact vk-toast__action' : 'vk-btn'; b.textContent = action.label;
    b.addEventListener('click', () => { try { action.run(); } finally { handle.close(); } });
    el.appendChild(b);
  }
  r.appendChild(el);
  if (kind !== 'error') toastSay(doc, action ? `${text} ${action.label}` : text);
  let timer = 0, hold = false;
  const arm = () => { clearTimeout(timer); if (pinned) return; timer = setTimeout(() => { if (!hold) handle.close(); }, ms ?? (kind === 'error' ? 6000 : 3200)); };
  el.addEventListener('pointerenter', () => { hold = true; clearTimeout(timer); });
  el.addEventListener('pointerleave', () => { hold = false; arm(); });
  el.addEventListener('focusin', () => { hold = true; clearTimeout(timer); });
  el.addEventListener('focusout', () => { hold = false; arm(); });
  const onKey = (e) => { if (e.key === 'Escape' && !pinned) handle.close(); };
  doc.addEventListener('keydown', onKey);
  const handle = { el, close() { clearTimeout(timer); doc.removeEventListener('keydown', onKey); el.remove(); if (current === handle) { current = null; toastSay(doc, ''); } } };
  current = handle; arm();
  return handle;
}
