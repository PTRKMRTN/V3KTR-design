// V3KTR keyboard shortcuts sheet (v0.41.226; INCEPTOR audit item 20: all four apps had built their own): what sits in Help › Shortcuts.
// CSS: app/app.css (.vk-keys*, .vk-modal--keys). It goes in a dialog's scrolling body: .vk-modal.vk-modal--keys > .vk-modal__body, and the
// dialog's .vk-modal__actions under it hold Close.
//
//   const k = keysSheet(groups, { foot: 'Typing in a field never triggers a shortcut.' });
//   groups = [{ title: 'Edit', rows: [{ keys: ['Ctrl+Shift+Z', 'Ctrl+Y'], label: 'Redo', note: '', find: '', id: 'redo' }] }]
//   → { el, search, filter(text), align() }
//
// THE APP GIVES THE ROWS, from its own action table so the sheet cannot drift: keys already written for this OS (two ways to press are two
// entries, shown with "or"), the label, an optional short note beside it, and `find`, extra words the search also matches (a raw key name).
// Call align() once `el` is on screen (each time the sheet opens) and again when the fonts have loaded: it gives every group the same key
// column and makes the columns wide enough that labels stay on one line, but never so wide that there is only one: the key column stops at
// 170px and a column at half the sheet, and a longer key set or label wraps inside it. The SEARCH matches every typed word against the label, note, keys, find and group title; a group with
// nothing left goes, and when nothing at all is left the sheet says so. Opening, closing, focus and Escape stay the app's dialog.
// NO IMPORTS (it vendors flat); top-level names are prefixed vks / VKS_.

export const VKS_NONE = 'No shortcut matches. Try a verb (group, zoom) or a key (Shift, V).';
const VKS_KEY_MAX = 170;
let vksSeq = 0;

export function keysSheet(groups, { foot = '', none = VKS_NONE, document: doc = globalThis.document } = {}) {
  const make = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const el = make('div', 'vk-keys');
  const search = make('input', 'vk-input vk-keys__search');
  search.type = 'search'; search.placeholder = 'Search shortcuts'; search.autocomplete = 'off'; search.spellcheck = false;
  search.setAttribute('aria-label', 'Search shortcuts'); search.setAttribute('data-autofocus', '');
  const empty = make('p', 'vk-hint vk-keys__none', none); empty.setAttribute('role', 'status'); empty.hidden = true;
  const grid = make('div', 'vk-keys__grid');
  const sections = groups.map((g) => {
    const id = 'vks-' + (++vksSeq);
    const sec = make('section', 'vk-keys__group'); sec.setAttribute('aria-labelledby', id);
    const head = make('h3', 'vk-sec-head', g.title); head.id = id;
    const list = make('dl', 'vk-keys__list');
    const rows = g.rows.map((r) => {
      const row = make('div', 'vk-keys__row'); if (r.id) row.setAttribute('data-id', r.id);
      const dt = make('dt');
      r.keys.forEach((k, i) => { if (i) dt.append(make('span', 'vk-keys__or', 'or')); dt.append(make('kbd', 'vk-kbd', k)); });
      const dd = make('dd'), text = make('span', 'vk-keys__text', r.label);
      if (r.note) text.append(make('small', 'vk-keys__note', r.note));
      dd.append(text); row.append(dt, dd); list.append(row);
      return { row, words: [r.label, r.note, r.keys.join(' '), r.find, g.title].filter(Boolean).join(' ').toLowerCase() };
    });
    sec.append(head, list); grid.append(sec);
    return { sec, rows };
  });
  const top = make('div', 'vk-keys__head'); top.append(search);
  el.append(top, empty, grid);
  if (foot) el.append(make('p', 'vk-hint vk-keys__foot', foot));

  const filter = (value) => {
    if (value != null) search.value = value;
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const s of sections) {
      let n = 0;
      for (const r of s.rows) { const hit = words.every((w) => r.words.includes(w)); r.row.hidden = !hit; if (hit) n++; }
      s.sec.hidden = n === 0; shown += n;
    }
    empty.hidden = shown > 0;
    return shown;
  };
  search.addEventListener('input', () => filter());

  const align = () => {
    // measured with every row shown and the two widths unset, so a second call (fonts loaded, a search typed) gets the true ones
    for (const s of sections) { s.sec.hidden = false; for (const r of s.rows) r.row.hidden = false; }
    el.style.removeProperty('--vks-k'); el.style.removeProperty('--vks-w');
    el.classList.add('is-measuring');
    let key = 0, label = 0;   // offsetWidth: a dialog still growing into place (a transform) does not change it
    for (const dt of el.querySelectorAll('.vk-keys__row > dt')) key = Math.max(key, dt.offsetWidth);
    for (const t of el.querySelectorAll('.vk-keys__text')) label = Math.max(label, t.offsetWidth);
    el.classList.remove('is-measuring');
    key = Math.min(key, VKS_KEY_MAX);   // a longer key set wraps inside the key column
    if (key) el.style.setProperty('--vks-k', key + 1 + 'px');
    const half = Math.floor((grid.clientWidth - 33) / 2);   // 33 = the gap between columns: one long label must not cost the second one
    if (key && label) el.style.setProperty('--vks-w', Math.min(key + 1 + 12 + label + 1, Math.max(half, 260)) + 'px');   // 12 = the list's column gap
    filter();
  };

  return { el, search, filter, align };
}
