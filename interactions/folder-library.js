// V3KTR folder library: the behaviour behind the folder panel (AGENTS.md "Folder panel"; spec V3KTR-COWORK notes/SUITE-FOLDER-LIBRARY-SPEC-2026-12-09.md).
// The person's own files, read where they sit in folders on their computer. READ ONLY: nothing is copied, uploaded, written or deleted, and no app function is called.
// CSS: app/asset-browser.css (the shell and the folder rows), app/thumbs.css, app/help.css, app/frames.css, app/app.css. Shared classes only.
//
// TWO LAYERS.
//   createFolderLibraryCore(options): headless, no DOM. Handle store, permission states, walk, Stop, fallback, entries, counts, the thumbnail cache.
//   createFolderLibrary(host, options): the core plus the panel in `host`: folders on the left, a picture grid on the right, decode queue, Search, size, Expand, Hide.
//
//   const lib = createFolderLibrary(host, {
//     dbName: 'v3ktr-processor-folders',                    // one per app: handles and thumbnails live in this IndexedDB
//     accept: { exts: ['jpg','png'], mimes: [] },           // default: still images
//     walk:   { maxFiles: 20000, maxDepth: 8 },             // dot and system files are skipped
//     thumb:  { size: 160, concurrency: 4, cacheMB: 50, thumbnailer: null },   // thumbnailer(file, entry, size) → Blob | canvas | ImageBitmap | null
//     onPick(entry, { shift, alt, meta }) {},               // meta = Ctrl or Cmd
//     onDragStart(entry, dataTransfer, file) {},            // given: the app adds what it likes; not given: the File goes into dataTransfer (see dragged())
//     onChange(state) {},                                   // { loading, fallback, folders:[…], selected, open, expanded, size, query }
//     onToggle(open) {}, onExpand(expanded, el) {},         // the app places the panel (and refits its picture)
//     expandHost: element,                                  // optional: the panel moves there while expanded, back on Collapse
//     fade: scrollFade,                                     // optional: interactions/scroll-fade.js, for the two scroll areas
//     hint: 'Files stay where they are. …',                 // only for an app that keeps a copy of what is used: say so (v0.41.239)
//     action: buttonElement,                                // optional: ONE app button at the foot of the folder column, docked and expanded (v0.41.240)
//     open: true, size: 112 })
//   lib: el, ready, idle(), addFolder(), forget(id), reconnect(id), stop(id), rescan(id), select(id), entries({ folderId, group }),
//        getState(), dragged(dataTransfer), open({ focus }), close(), expand(), collapse(), destroy()
//
// DRAG INTO THE APP. A browser does not keep a script-added File through a real drag (Chromium: dataTransfer.files is empty at the drop),
// so the app asks the panel, in its dragover and drop:
//   dragover: if (lib.dragged(e.dataTransfer)) e.preventDefault();
//   drop:     const hit = lib.dragged(e.dataTransfer); if (hit) { e.preventDefault(); use(hit.file, hit.entry); }
//
//   entry: { id, folderId, name, path, group, size, lastModified, kind: 'image'|'video'|'audio', file(): Promise<File> }
//          group = the sub folder's path inside the added folder ('' = the folder itself)
//   folder state: 'reading' | 'ready' | 'needs-ok' | 'denied' | 'gone' | 'session-only'
//
//   core: ready, idle(), getState(), subscribe(fn), entries(), addFolder(), addHandle(dirHandle), addFiles(files), addEntry(dirEntry), reconnect(id),
//         stop(id), rescan(id), forget(id), snapshot(entry), thumbs.get/put/stats, destroy()
//         options also take picker (null = no folder picker), pickFiles() → files, and store (get/put/del/all/close) in place of IndexedDB
//
// reconnect() and addFolder() open the browser's own prompt: call them straight from a click or key press.
// The panel stops drops and its own keys from reaching the app's BUBBLE-phase handlers; an app's capture-phase handler must ignore events inside lib.el.
// NO IMPORTS (it vendors flat); top-level names are prefixed fl / FL_ (the two exports above keep the names in the spec).

const FL_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
const FL_KINDS = {
  image: [...FL_IMAGE_EXTS, 'bmp', 'tif', 'tiff', 'svg', 'heic'],
  video: ['mp4', 'm4v', 'mov', 'webm', 'mkv', 'avi', 'ogv'],
  audio: ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'oga', 'flac', 'opus', 'aif', 'aiff'],
};
const FL_SKIP = /^(\.|~\$)|^(thumbs\.db|ehthumbs\.db|desktop\.ini|__macosx|\$recycle\.bin|system volume information)$|\.(crswap|part|crdownload|tmp)$/i;
const FL_STORES = ['folders', 'thumbs', 'thumbMeta'];
const FL_DRAG_TYPE = 'application/x-v3ktr-folder-entry';
const FL_TILE = { min: 80, max: 160, def: 112 };
const FL_OWN_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', ' ', 'Delete', 'Backspace'];
const FL_PAGE = 400;   // tiles drawn at a time; the next lot is added as the last one comes near
const FL_DROP_WAIT = 1500;   // how long a dropped folder's handle is waited for: for a folder the browser guards (under AppData) it may never answer
const FL_ICONS = {     // the paths of icons/menu-icons.json (the test holds them equal)
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  down: '<path d="M6 10l6 6 6-6"/>',
};
// every word the panel shows (AGENTS.md "Folder panel" and its specimen)
const FL_WORDS = {
  region: 'Folders', tab: 'Folders', head: 'My folders', add: 'Add folder…',
  hint: 'Files stay where they are. Nothing is copied or uploaded.',
  forgets: 'This browser forgets your folders when you leave; Chrome and Edge remember them.',
  reading: 'reading…', needsOk: 'needs OK', denied: 'not allowed', gone: 'not found',
  whyOk: 'Click, then Allow, to read it again.', whyGone: 'Moved or renamed? Remove it and add it again.', whyReading: 'Still reading its files.',
  remove: (name) => `Remove ${name} from the list`, removeTip: 'Remove from the list', removeDesc: 'The files stay where they are.',
  readingSum: (n) => `Reading… ${n}`, stop: 'Stop', search: 'Search names', size: 'Size', expand: 'Expand', collapse: 'Collapse', hide: 'Hide folders',
  filesIn: (name) => `Files in ${name}`,
  noneTitle: 'No folders yet', noneBody: 'Add a folder from your computer. Its files stay where they are.',
  okTitle: (name) => `${name} needs your OK`, okBody: 'Your browser asks again before it reads this folder.', allow: 'Allow…',
  goneTitle: (name) => `${name} was not found.`, goneBody: 'It may have been moved or renamed.',
  noTitle: (name) => `${name} is not allowed`, noBody: 'Your browser said no. If it did not ask, allow file access for this site in its settings.',
  stoppedNone: 'Stopped before anything was found.', readNow: 'Read folder',
  noMatch: 'No names match.',
  noImages: (name) => `No images in ${name}`, noFiles: (name) => `No usable files in ${name}`,
  capped: (count) => `First ${count}`, drop: 'Drop a folder to add it',
  visitSum: (count) => `${count} · this visit only`, visitWhy: 'For this visit only. To keep it, copy it to Documents.',
  noAddTitle: 'That folder could not be added.', noAddBody: 'Copy it to Documents or Desktop, then add it.',
};
let flSeq = 0;

const flExt = (name) => { const i = name.lastIndexOf('.'); return i < 0 ? '' : name.slice(i + 1).toLowerCase(); };
const flKind = (name, type = '') => {
  const t = type.split('/')[0];
  if (t === 'image' || t === 'video' || t === 'audio') return t;
  const e = flExt(name);
  return Object.keys(FL_KINDS).find((k) => FL_KINDS[k].includes(e)) || '';
};
const flNumber = (n) => n.toLocaleString('en-US');
const flCount = (n, noun) => `${flNumber(n)} ${noun}${n === 1 ? '' : 's'}`;
const flBytes = (n) => (n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1073741824).toFixed(1) + ' GB');

function flAccept(accept) {
  const exts = new Set((accept.exts || []).map((x) => x.toLowerCase().replace(/^\./, '')));
  const mimes = accept.mimes || [];
  const any = !exts.size && !mimes.length;
  const byName = (name) => any || exts.has(flExt(name));
  const byType = (type) => !!type && mimes.some((m) => (m.endsWith('/*') ? type.startsWith(m.slice(0, -1)) : type === m));
  const imagesOnly = !any && [...exts].every((e) => FL_KINDS.image.includes(e)) && mimes.every((m) => m.startsWith('image/'));
  return { byName, byType, needsType: mimes.length > 0, noun: imagesOnly ? 'image' : 'file' };
}

// the handle store, lifted from KOMPOSITOR project/handles.js
function flIdbStore(idb, name) {
  let opening = null;
  const db = () => opening ||= new Promise((resolve, reject) => {
    const r = idb.open(name, 1);
    r.onupgradeneeded = () => { for (const s of FL_STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); opening = null; }; resolve(r.result); };
    r.onerror = () => { opening = null; reject(r.error); };
  });
  const tx = async (store, mode, fn) => {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction(store, mode), r = fn(t.objectStore(store));
      t.oncomplete = () => resolve(r && 'result' in r ? r.result : undefined);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  };
  return {
    get: (store, key) => tx(store, 'readonly', (s) => s.get(key)),
    put: (store, key, value) => tx(store, 'readwrite', (s) => s.put(value, key)),
    del: (store, key) => tx(store, 'readwrite', (s) => s.delete(key)),
    all: (store) => tx(store, 'readonly', (s) => s.getAll()),
    async close() { const o = opening; opening = null; if (o) await o.then((d) => d.close(), () => {}); },
  };
}
// where there is no IndexedDB: the same face, for the visit only
function flMemoryStore() {
  const m = Object.fromEntries(FL_STORES.map((s) => [s, new Map()]));
  return {
    get: async (store, key) => m[store].get(key),
    put: async (store, key, value) => { m[store].set(key, value); },
    del: async (store, key) => { m[store].delete(key); },
    all: async (store) => [...m[store].values()],
    async close() {},
  };
}

/** Permission to READ this handle. ask = true asks (needs a click). → 'granted' | 'prompt' | 'denied' (KOMPOSITOR permitted(), read mode). */
async function flPermission(handle, ask = false) {
  const o = { mode: 'read' };
  const fn = ask ? handle.requestPermission : handle.queryPermission;
  if (!fn) return 'granted';
  try { return await fn.call(handle, o); } catch { return 'prompt'; }
}

// the walk, lifted from KOMPOSITOR project/folder-io.js scanFiles(): dot files skipped, a file cap and a depth cap
async function flWalkHandle(root, { maxDepth, accept, job, add }) {
  async function walk(dir, path, level) {
    if (level > maxDepth) return;
    for await (const [name, h] of dir.entries()) {
      if (job.stop) return;
      if (FL_SKIP.test(name)) continue;
      const p = path ? `${path}/${name}` : name;
      if (h.kind === 'directory') {
        try { await walk(h, p, level + 1); } catch (e) { if (e && e.name === 'NotAllowedError') throw e; }   // one unreadable sub folder is skipped
        continue;
      }
      const named = accept.byName(name);
      if (!named && !accept.needsType) continue;
      let file;
      try { file = await h.getFile(); } catch { continue; }
      if (named || accept.byType(file.type)) add({ path: p, name, group: path, file, handle: h });
    }
  }
  await walk(root, '', 0);
}
// a dropped folder where there are no handles (webkitGetAsEntry): the same rules, all the way down
async function flWalkEntry(root, { maxDepth, accept, job, add }) {
  const fileOf = (e) => new Promise((res) => e.file(res, () => res(null)));
  async function walk(dir, path, level) {
    if (level > maxDepth) return;
    const reader = dir.createReader();
    for (;;) {
      const batch = await new Promise((res, rej) => reader.readEntries(res, rej));   // a browser gives them in lots (Chrome: 100)
      if (!batch.length) return;
      for (const e of batch) {
        if (job.stop) return;
        if (FL_SKIP.test(e.name)) continue;
        const p = path ? `${path}/${e.name}` : e.name;
        if (e.isDirectory) { try { await walk(e, p, level + 1); } catch { /* skipped */ } continue; }
        if (!accept.byName(e.name) && !accept.needsType) continue;
        const file = await fileOf(e);
        if (file && (accept.byName(e.name) || accept.byType(file.type))) add({ path: p, name: e.name, group: path, file, handle: null });
      }
    }
  }
  await walk(root, '', 0);
}

export function createFolderLibraryCore(options = {}) {
  const accept = flAccept(options.accept || { exts: FL_IMAGE_EXTS });
  const maxFiles = options.walk?.maxFiles ?? 20000, maxDepth = options.walk?.maxDepth ?? 8;
  const cap = (options.thumb?.cacheMB ?? 50) * 1048576;
  const picker = 'picker' in options ? options.picker
    : (typeof globalThis.showDirectoryPicker === 'function' ? (o) => globalThis.showDirectoryPicker(o) : null);
  let store = options.store || (globalThis.indexedDB ? flIdbStore(globalThis.indexedDB, options.dbName || 'v3ktr-folder-library') : flMemoryStore());
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const folders = new Map(), listeners = new Set(), running = new Set(), snapshots = new WeakMap();
  let dead = false, loading = true, lastEmit = 0, emitTimer = 0;

  const view = (r) => ({ id: r.id, name: r.name, state: r.state, count: r.items.length, bytes: r.bytes, dirs: r.dirs.size, handled: !!r.handle, session: r.session, stopped: r.stopped, capped: r.capped, rev: r.rev });
  const getState = () => ({ loading, fallback: !picker, noun: accept.noun, folders: [...folders.values()].map(view) });
  function emit() {
    clearTimeout(emitTimer); emitTimer = 0;
    if (dead) return;
    lastEmit = Date.now();
    const s = getState();
    if (options.onChange) options.onChange(s);
    for (const fn of listeners) fn(s);
  }
  const progress = () => {   // while reading: at most one report every 120ms
    if (Date.now() - lastEmit >= 120) emit();
    else if (!emitTimer) emitTimer = setTimeout(emit, 120);
  };

  const record = (id, name, extra) => ({ id, name, handle: null, state: 'needs-ok', items: [], bytes: 0, dirs: new Set(), session: false, stopped: false, capped: false, rev: 0, job: null, source: null, ...extra });
  const rest = (r) => (r.session ? 'session-only' : 'ready');
  const sortItems = (list) => list.sort((a, b) => collator.compare(a.group, b.group) || collator.compare(a.name, b.name));
  function begin(r) {
    if (r.job) r.job.stop = true;
    const job = { stop: false };
    r.job = job; r.items = []; r.bytes = 0; r.dirs = new Set(); r.stopped = false; r.capped = false; r.state = 'reading'; r.rev++;
    return job;
  }
  function adder(r, job) {
    return (found) => {
      if (job.stop) return;
      if (r.items.length >= maxFiles) { r.capped = true; job.stop = true; return; }
      r.items.push({ path: found.path, name: found.name, group: found.group, size: found.file.size, lastModified: found.file.lastModified, kind: flKind(found.name, found.file.type), handle: found.handle, file: found.file, entry: null });
      r.bytes += found.file.size; r.dirs.add(found.group);
      progress();
    };
  }
  /** Read a folder (again). Resolves when it has finished, was stopped, or failed. */
  function read(r) {
    if (!r.source) return Promise.resolve();
    const job = begin(r);
    emit();
    const run = (async () => {
      let state;
      try { await r.source(job, adder(r, job)); state = rest(r); }
      catch (e) { state = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'needs-ok' : 'gone'; }
      if (r.job !== job || r.state !== 'reading') return;   // read again, stopped or forgotten meanwhile
      r.state = state;
      if (state === 'gone' || state === 'needs-ok') { r.items = []; r.bytes = 0; r.dirs = new Set(); }
      sortItems(r.items); r.rev++;
      emit();
    })();
    running.add(run);
    run.finally(() => running.delete(run));
    return run;
  }
  const handleSource = (handle) => (job, add) => flWalkHandle(handle, { maxDepth, accept, job, add });

  const ready = (async () => {
    let records = [];
    try { records = await store.all('folders'); }
    catch { store = flMemoryStore(); }
    records = records.filter((x) => x && x.handle).sort((a, b) => a.added - b.added);
    const granted = [];
    for (const x of records) {
      if (dead) return;
      const r = record(x.id, x.name, { handle: x.handle, source: handleSource(x.handle), added: x.added });
      const p = await flPermission(x.handle);
      r.state = p === 'granted' ? 'reading' : p === 'denied' ? 'denied' : 'needs-ok';
      folders.set(r.id, r);
      if (p === 'granted') granted.push(r);
    }
    loading = false;
    emit();
    // one after the other, not awaited by `ready`: counts come in as they go
    const all = (async () => { for (const r of granted) if (!dead && folders.get(r.id) === r && r.state === 'reading' && !r.job) await read(r); })();
    running.add(all);
    all.finally(() => running.delete(all));
  })();

  const freshId = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const sessionId = (name) => { let id = 's:' + name, n = 1; while (folders.has(id)) id = `s:${name}:${++n}`; return id; };
  /** The same folder picked again where there are no handles: the newer reading takes the older one's place and id (its thumbnails stay its own). */
  function mergeTwin(r) {
    const sign = (x) => `${x.name}|${x.items.length}|${x.bytes}|${x.items.slice(0, 20).map((i) => i.path).join('|')}`;
    const old = [...folders.values()].find((o) => o !== r && o.session && !o.handle && o.state === 'session-only' && sign(o) === sign(r));
    if (!old) return r;
    const kept = [...folders].filter(([k]) => k !== r.id).map(([k, v]) => [k, v === old ? r : v]);
    if (options.onMerge) options.onMerge(r.id, old.id);
    r.id = old.id; r.rev = old.rev + 1;
    for (const item of r.items) item.entry = null;
    folders.clear();
    for (const [k, v] of kept) folders.set(k, v);
    return r;
  }

  async function addHandle(handle) {
    if (!handle || handle.kind !== 'directory') return null;
    await ready;
    for (const r of folders.values()) {
      if (r.handle && handle.isSameEntry && await handle.isSameEntry(r.handle).catch(() => false)) {
        r.handle = handle; r.source = handleSource(handle);
        read(r);
        return view(r);
      }
    }
    if (dead) return null;
    const r = record(freshId(), handle.name, { handle, source: handleSource(handle), added: Date.now() });
    folders.set(r.id, r);
    read(r);
    try { await store.put('folders', r.id, { id: r.id, name: r.name, handle, added: r.added }); }
    catch { r.session = true; if (r.state === 'ready') r.state = 'session-only'; emit(); }   // cannot be kept: for this visit only
    return folders.has(r.id) ? view(r) : null;
  }
  /** The files of an <input webkitdirectory> (or any list with webkitRelativePath). One folder per top name. */
  function addFiles(list) {
    const roots = new Map();
    for (const file of [...(list || [])]) {
      const parts = (file.webkitRelativePath || '').split('/').filter(Boolean);
      if (parts.length < 2) continue;
      const root = parts.shift();
      if (!roots.has(root)) roots.set(root, []);
      roots.get(root).push({ parts, file });
    }
    let last = null;
    for (const [name, files] of roots) {
      const r = record(sessionId(name), name, { session: true });
      const job = begin(r), add = adder(r, job);
      folders.set(r.id, r);
      files.sort((a, b) => collator.compare(a.parts.join('/'), b.parts.join('/')));   // so a cap keeps the same files every time
      for (const { parts, file } of files) {
        if (parts.some((p) => FL_SKIP.test(p)) || parts.length - 1 > maxDepth) continue;
        if (!accept.byName(file.name) && !accept.byType(file.type)) continue;
        add({ path: parts.join('/'), name: parts[parts.length - 1], group: parts.slice(0, -1).join('/'), file, handle: null });
      }
      r.state = 'session-only'; sortItems(r.items); r.rev++;
      last = mergeTwin(r);
    }
    emit();
    return last ? view(last) : null;
  }
  /** A folder dropped where there are no handles: a FileSystemDirectoryEntry. */
  function addEntry(entry) {
    if (!entry || !entry.isDirectory) return null;
    const r = record(sessionId(entry.name), entry.name, { session: true, source: (job, add) => flWalkEntry(entry, { maxDepth, accept, job, add }) });
    folders.set(r.id, r);
    read(r).then(() => { if (folders.get(r.id) === r && r.state === 'session-only') { mergeTwin(r); emit(); } });
    return view(r);
  }
  async function addFolder() {
    if (picker) {
      let handle;
      try { handle = await picker({ mode: 'read' }); } catch { return null; }   // cancelled, or a folder the browser refuses
      return addHandle(handle);
    }
    if (!options.pickFiles) return null;
    const files = await options.pickFiles();
    return files && files.length ? addFiles(files) : null;
  }
  async function reconnect(id) {
    const r = folders.get(id);
    if (!r || !r.handle) return r ? view(r) : null;
    const p = await flPermission(r.handle, true);   // asked first, before anything is awaited: it needs the click
    if (folders.get(id) !== r) return null;
    if (p === 'granted') read(r);
    else { r.state = p === 'denied' ? 'denied' : 'needs-ok'; r.rev++; emit(); }
    return view(r);
  }
  function stop(id) {   // keeps what was found
    const r = folders.get(id);
    if (!r || r.state !== 'reading') return;
    if (r.job) r.job.stop = true; else r.job = { stop: true };   // one still waiting its turn is not read after all
    r.stopped = true; r.state = rest(r); sortItems(r.items); r.rev++;
    emit();
  }

  // the thumbnail cache: one small picture per name|size|lastModified, the oldest out past the cap; each knows which folders use it
  let meta = null, total = 0, stamp = 0, chain = Promise.resolve();
  const queued = (fn) => (chain = chain.then(fn).catch(() => null));
  const key = (e) => `${e.name}|${e.size}|${e.lastModified}`;
  async function loadMeta() {
    if (meta) return meta;
    meta = new Map((await store.all('thumbMeta')).map((m) => [m.key, m]));
    total = 0;
    for (const m of meta.values()) { total += m.bytes; stamp = Math.max(stamp, m.at); }
    return meta;
  }
  async function drop(k) {
    const m = meta.get(k);
    if (m) total -= m.bytes;
    meta.delete(k);
    await store.del('thumbs', k); await store.del('thumbMeta', k);
  }
  const thumbs = {
    async get(entry) {
      if (dead) return null;
      const k = key(entry);
      let blob = null;
      try { blob = (await store.get('thumbs', k)) || null; } catch { return null; }
      if (blob) queued(async () => {
        const m = (await loadMeta()).get(k);
        if (!m || !folders.has(entry.folderId) || m.folders.includes(entry.folderId)) return;
        m.folders.push(entry.folderId);
        await store.put('thumbMeta', k, m);
      });
      return blob;
    },
    put(entry, blob) {
      return queued(async () => {
        if (dead || !folders.has(entry.folderId) || !blob || blob.size > cap) return;   // a forgotten folder leaves nothing behind
        await loadMeta();
        const k = key(entry), old = meta.get(k);
        const m = { key: k, bytes: blob.size, at: (stamp = Math.max(Date.now(), stamp + 1)), folders: [...new Set([...(old ? old.folders : []), entry.folderId])] };
        await store.put('thumbs', k, blob); await store.put('thumbMeta', k, m);
        total += m.bytes - (old ? old.bytes : 0); meta.set(k, m);
        if (total <= cap) return;
        for (const x of [...meta.values()].sort((a, b) => a.at - b.at)) { if (total <= cap) break; await drop(x.key); }
      });
    },
    stats: () => queued(async () => ({ count: (await loadMeta()).size, bytes: total })),
  };
  function forget(id) {
    const r = folders.get(id);
    if (!r) return Promise.resolve();
    if (r.job) r.job.stop = true;
    folders.delete(id);
    emit();
    return queued(async () => {
      await store.del('folders', id);
      await loadMeta();
      for (const [k, m] of [...meta]) {
        if (!m.folders.includes(id)) continue;
        m.folders = m.folders.filter((f) => f !== id);
        if (m.folders.length) await store.put('thumbMeta', k, m);
        else await drop(k);
      }
    });
  }

  function toEntry(r, item) {
    if (item.entry) return item.entry;
    const entry = {
      id: `${r.id}/${item.path}`, folderId: r.id, name: item.name, path: item.path, group: item.group,
      size: item.size, lastModified: item.lastModified, kind: item.kind,
      async file() {
        if (!item.handle) return item.file;
        const f = await item.handle.getFile();
        item.file = f;
        return f;
      },
    };
    snapshots.set(entry, item);
    item.entry = entry;
    return entry;
  }
  function entries({ folderId, group } = {}) {
    const out = [];
    for (const r of folders.values()) {
      if (folderId != null && r.id !== folderId) continue;
      const list = r.state === 'reading' ? sortItems(r.items.slice()) : r.items;
      for (const item of list) if (group == null || item.group === group) out.push(toEntry(r, item));
    }
    return out;
  }

  return {
    ready,
    async idle() { await ready; while (running.size) await Promise.allSettled([...running]); await chain; },
    getState, entries, thumbs, addFolder, addHandle, addFiles, addEntry, reconnect, stop, forget,
    rescan(id) { const r = folders.get(id); return r && r.state !== 'needs-ok' && r.state !== 'denied' ? read(r) : Promise.resolve(); },
    /** The File as last read, without waiting (a drag has to be filled at once). */
    snapshot: (entry) => snapshots.get(entry)?.file || null,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    async destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(emitTimer); listeners.clear();
      for (const r of folders.values()) if (r.job) r.job.stop = true;
      await ready.catch(() => {});
      await chain;
      await store.close();
      folders.clear();
    },
  };
}

// A small picture of a file, decoded at thumbnail size (PROCESSOR measured: <img>.decode() of the full picture peaks at four times the memory)
async function flThumbnail(doc, file, entry, size, thumbnailer) {
  let src;
  if (thumbnailer) src = await thumbnailer(file, entry, size);
  else if (entry.kind === 'image') src = await doc.defaultView.createImageBitmap(file, { resizeWidth: size, resizeQuality: 'medium' });
  if (!src) return null;
  if (src instanceof doc.defaultView.Blob) return src;
  const k = Math.min(1, size / Math.max(src.width, src.height));
  const canvas = doc.createElement('canvas');
  canvas.width = Math.max(1, Math.round(src.width * k)); canvas.height = Math.max(1, Math.round(src.height * k));
  canvas.getContext('2d').drawImage(src, 0, 0, canvas.width, canvas.height);
  if (src.close) src.close();
  const type = /^(jpg|jpeg)$/.test(flExt(entry.name)) ? 'image/jpeg' : 'image/webp';   // WebP keeps a cut-out's transparency
  return new Promise((res) => canvas.toBlob(res, type, 0.82));
}

export function createFolderLibrary(host, options = {}) {
  const doc = host.ownerDocument, win = doc.defaultView, id = 'fl' + (++flSeq);
  const size = options.thumb?.size ?? 160, concurrency = options.thumb?.concurrency ?? 4, thumbnailer = options.thumb?.thumbnailer || null;
  const make = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const button = (cls, text) => { const b = make('button', cls, text); b.type = 'button'; return b; };
  const icon = (name) => `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FL_ICONS[name]}</svg>`;
  const attrs = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); return e; };

  // ---- the frame: folders left, files right
  const root = attrs(make('div', 'vk-ab vk-ab--compact'), { role: 'region', 'aria-label': FL_WORDS.region });
  const left = make('div', 'vk-ab__filters vk-frame'), leftScroll = make('div', 'vk-scroll'), sep = make('div', 'vk-fsep vk-fsep--r');
  const addBtn = button('vk-btn vk-ab__add', FL_WORDS.add), hint = make('p', 'vk-hint');
  leftScroll.append(make('h3', 'vk-sec-head', FL_WORDS.head), addBtn, hint);
  const foot = options.action ? make('div', 'vk-ab__appact') : null;
  if (foot) foot.append(options.action);
  left.append(leftScroll, ...(foot ? [foot] : []), sep);

  const main = make('div', 'vk-ab__main vk-frame'), frameHead = make('div', 'vk-frame-head'), bar = make('div', 'vk-ab__search');
  const title = make('h3', 'vk-sec-head'), sum = attrs(make('span', 'vk-ab__sum'), { role: 'status' });
  const stopBtn = button('vk-btn', FL_WORDS.stop);
  const search = attrs(make('input', 'vk-input vk-ab__q'), { type: 'text', placeholder: FL_WORDS.search, 'aria-label': FL_WORDS.search, maxlength: '120', autocomplete: 'off', spellcheck: 'false' });
  const slider = attrs(make('div', 'vk-scrub vk-ab__size'), { role: 'slider', tabindex: '0', 'aria-label': FL_WORDS.size, 'aria-valuemin': String(FL_TILE.min), 'aria-valuemax': String(FL_TILE.max) });
  const sliderVal = make('span', 'vk-scrub__val');
  slider.append(make('i', 'vk-scrub__fill'), make('span', 'vk-scrub__label', FL_WORDS.size), sliderVal);
  const expandBtn = button('vk-btn', FL_WORDS.expand);
  const hideBtn = attrs(button('vk-btn vk-btn--ic'), { 'aria-expanded': 'true' });
  const hideIc = attrs(make('span', 'vk-menu-ic'), { 'aria-hidden': 'true' });
  hideIc.innerHTML = icon('down');
  hideBtn.append(hideIc, FL_WORDS.hide);
  bar.append(title, sum, search, slider, expandBtn, hideBtn);
  frameHead.append(bar);
  const grid = attrs(make('div', 'vk-scroll vk-ab__grid'), { tabindex: '-1' });   // never a tab stop of its own
  main.append(frameHead, grid);
  root.append(left, main);

  // the kind tab and Collapse, only while expanded
  const tabs = make('div', 'vk-ab__tabs'), tablist = attrs(make('div', 'vk-tabs'), { role: 'tablist' });
  tablist.append(attrs(make('div', 'vk-tab is-active', FL_WORDS.tab), { role: 'tab', tabindex: '0', 'aria-selected': 'true' }));
  const collapseBtn = button('vk-btn', FL_WORDS.collapse);
  tabs.append(tablist, collapseBtn);

  // where the browser has no folder picker: a one-shot pick of a whole folder
  const input = attrs(make('input'), { type: 'file', webkitdirectory: '', multiple: '', tabindex: '-1', 'aria-hidden': 'true' });
  input.hidden = true;
  let answer = null;
  const done = (files) => { const a = answer; answer = null; if (a) a(files); };
  input.addEventListener('change', () => done([...input.files]));
  input.addEventListener('cancel', () => done([]));
  const pickFiles = () => new Promise((res) => { done([]); answer = res; input.value = ''; input.click(); });
  root.append(input);

  const core = createFolderLibraryCore({ ...options, onChange: undefined, pickFiles: options.pickFiles || pickFiles,
    onMerge: (from, to) => { if (selected === from) selected = to; } });

  let selected = null, query = '', picked = null, cursor = null, tile = FL_TILE.def, limit = FL_PAGE;
  let isOpen = options.open !== false, expanded = false, dead = false, opener = null, compactTop = 0, drawn = '';
  let drawnAt = 0, drawnFolder = null, drawTimer = 0, refused = false;   // refused: a drop gave nothing to read
  const rows = new Map();     // folder id → its row
  let tiles = new Map();      // entry id|size|date → tile

  const state = () => ({ ...core.getState(), selected, open: isOpen, expanded, size: tile, query });
  const changed = () => { if (!dead && options.onChange) options.onChange(state()); };
  const folder = () => core.getState().folders.find((f) => f.id === selected) || null;

  // ---- the folder rows
  function row(f) {
    let r = rows.get(f.id);
    if (r) return r;
    const el = make('div', 'vk-row'), pick = button('vk-ab__folder'), label = make('span', 'vk-row__label'), note = make('span', 'vk-row__note');
    const x = button('vk-row__ctl');
    x.innerHTML = icon('x');
    pick.append(label, note);
    el.append(pick, x);
    pick.addEventListener('click', () => {
      select(f.id);
      if (folder()?.state === 'gone') core.rescan(f.id);   // it may be back
    });
    x.addEventListener('click', () => forget(f.id));
    r = { el, pick, label, note, x };
    rows.set(f.id, r);
    return r;
  }
  function drawFolders(s) {
    for (const [fid, r] of rows) if (!s.folders.some((f) => f.id === fid)) { r.el.remove(); rows.delete(fid); }
    s.folders.forEach((f, i) => {
      const r = row(f), count = flCount(f.count, s.noun);
      const note = { reading: FL_WORDS.reading, 'needs-ok': FL_WORDS.needsOk, denied: FL_WORDS.denied, gone: FL_WORDS.gone }[f.state] ?? flNumber(f.count);
      const visit = f.state === 'session-only' && !f.handled && !s.fallback;   // the browser would not let it be remembered
      const why = { reading: FL_WORDS.whyReading, 'needs-ok': FL_WORDS.whyOk, denied: FL_WORDS.whyOk, gone: FL_WORDS.whyGone }[f.state] ?? (visit ? FL_WORDS.visitWhy : count);
      r.label.textContent = f.name; r.note.textContent = note;
      r.el.classList.toggle('is-selected', f.id === selected);
      attrs(r.pick, { 'aria-pressed': String(f.id === selected), 'data-tip': f.name, 'data-tip-desc': why });
      attrs(r.x, { 'aria-label': FL_WORDS.remove(f.name), 'data-tip': FL_WORDS.removeTip, 'data-tip-desc': FL_WORDS.removeDesc });
      const at = leftScroll.children[i + 1];   // after the head
      if (at !== r.el) leftScroll.insertBefore(r.el, at);
    });
    const kept = options.hint || FL_WORDS.hint;   // an app that keeps a copy of what is used says so
    const words = s.fallback ? `${kept} ${FL_WORDS.forgets}` : kept;
    if (hint.textContent !== words) hint.textContent = words;
  }

  // ---- the head
  function drawHead(s, f) {
    const open = !!f && (f.state === 'reading' || f.state === 'ready' || f.state === 'session-only');
    title.hidden = !f; sum.hidden = !open;
    title.textContent = f ? f.name : '';
    const words = !open ? '' : f.state === 'reading' ? FL_WORDS.readingSum(flCount(f.count, 'file'))
      : (f.capped || f.stopped) && f.count ? FL_WORDS.capped(flCount(f.count, s.noun)) : flCount(f.count, s.noun);   // over the file cap: not the whole folder
    // where folders are normally remembered, one that will not be says so (Safari and Firefox say it under the list)
    const line = f && f.state === 'session-only' && !s.fallback ? FL_WORDS.visitSum(words) : words;
    if (sum.textContent !== line) sum.textContent = line;
    const reading = !!f && f.state === 'reading';
    if (reading && !stopBtn.isConnected) sum.after(stopBtn);
    else if (!reading && stopBtn.isConnected) {
      const had = doc.activeElement === stopBtn;
      stopBtn.remove();
      if (had) search.focus({ preventScroll: true });
    }
  }

  // ---- the files
  function release(t) {
    if (!t.url) return;
    win.URL.revokeObjectURL(t.url);
    t.url = '';
    t.pic.textContent = '';
    t.pic.classList.add('is-empty');
  }
  function drop(t) { t.visible = false; seen.unobserve(t.el); release(t); }
  function dropAll() { for (const t of tiles.values()) drop(t); tiles = new Map(); queue.length = 0; }

  const queue = [];
  let active = 0;
  async function load(t) {
    let blob = await core.thumbs.get(t.entry);
    if (!blob) {
      if (!t.visible || dead) return;
      const file = await t.entry.file();
      blob = await flThumbnail(doc, file, t.entry, size, thumbnailer);
      if (!blob) { t.failed = true; return; }   // the tile keeps its X and still works
      await core.thumbs.put(t.entry, blob);
    }
    if (dead || !t.visible || t.url) return;
    t.url = win.URL.createObjectURL(blob);
    const img = make('img');
    img.alt = ''; img.draggable = false;
    img.addEventListener('error', () => { release(t); t.failed = true; });
    img.src = t.url;
    t.pic.append(img);
    t.pic.classList.remove('is-empty');
  }
  function pump() {
    while (!dead && active < concurrency && queue.length) {
      const t = queue.shift();
      t.queued = false;
      if (!t.visible || t.url || t.failed) continue;   // scrolled away before its turn
      active++;
      load(t).catch(() => { t.failed = true; }).finally(() => { active--; pump(); });
    }
  }
  const byEl = new WeakMap();
  const seen = new win.IntersectionObserver((list) => {
    for (const x of list) {
      const t = byEl.get(x.target);
      if (!t || !t.el.isConnected) continue;
      t.visible = x.isIntersecting;
      if (!t.visible) { if (!zone) release(t); continue; }
      if (!t.url && !t.failed && !t.queued) { t.queued = true; queue.push(t); }
      if (t.el === last) more();
    }
    pump();
  }, { root: grid, rootMargin: '200px 0px' });
  let last = null, total = 0;

  function makeTile(entry) {
    const el = button('vk-thumb vk-thumb--card vk-thumb--sq vk-thumb--true-colour');
    attrs(el, { role: 'option', 'aria-selected': 'false', 'aria-label': entry.name, 'data-tip': entry.name, 'data-tip-desc': flBytes(entry.size), draggable: 'true', tabindex: '-1' });
    const pic = make('span', 'vk-thumb__pic is-empty');
    el.append(pic, make('span', 'vk-thumb__label', entry.name), attrs(make('span', 'vk-thumb__chk', '✓'), { 'aria-hidden': 'true' }));
    const t = { el, pic, entry, url: '', visible: false, queued: false, failed: false };
    byEl.set(el, t);
    return t;
  }
  function message(head, body, action, run) {
    const box = make('div', 'vk-ab__msg'), empty = make('div', 'vk-empty');
    empty.append(make('div', 'vk-empty__title', head));
    if (body) empty.append(make('div', 'vk-empty__body', body));
    if (action) { const b = button('vk-btn', action); b.addEventListener('click', run); empty.append(b); }
    box.append(empty);
    return box;
  }
  const matches = (name) => query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => name.toLowerCase().includes(w));

  function drawGrid(s, f) {
    const open = !!f && (f.state === 'reading' || f.state === 'ready' || f.state === 'session-only');
    const sig = s.loading ? 'loading' : refused ? 'refused' : [f?.id, f?.state, open && f.count, open && f.rev, open && query, open && limit].join('|');
    if (sig === drawn) return;
    if (f && f.state === 'reading' && f.id === drawnFolder) {   // while reading, the grid is redrawn a few times a second, not for every file
      const wait = 300 - (Date.now() - drawnAt);
      if (wait > 0) { if (!drawTimer) drawTimer = win.setTimeout(() => { drawTimer = 0; draw(); }, wait); return; }
    }
    drawn = sig; drawnAt = Date.now(); drawnFolder = f?.id ?? null;
    const focused = grid.contains(doc.activeElement) ? doc.activeElement : null;
    const focusedId = focused && byEl.get(focused)?.entry.id;
    const top = grid.scrollTop;
    const plain = (node) => {
      dropAll(); last = null; total = 0;
      grid.removeAttribute('role'); grid.removeAttribute('aria-label');
      grid.replaceChildren(...(node ? [node] : []));
    };
    if (s.loading) return plain(null);
    if (refused) {
      const box = message(FL_WORDS.noAddTitle, FL_WORDS.noAddBody, FL_WORDS.add, addFolder);
      box.setAttribute('role', 'alert');
      return plain(box);
    }
    if (!f) return plain(message(FL_WORDS.noneTitle, FL_WORDS.noneBody, FL_WORDS.add, addFolder));
    if (f.state === 'needs-ok') return plain(message(FL_WORDS.okTitle(f.name), FL_WORDS.okBody, FL_WORDS.allow, () => reconnect(f.id)));
    if (f.state === 'denied') return plain(message(FL_WORDS.noTitle(f.name), FL_WORDS.noBody, FL_WORDS.allow, () => reconnect(f.id)));
    if (f.state === 'gone') return plain(message(FL_WORDS.goneTitle(f.name), FL_WORDS.goneBody));
    const all = core.entries({ folderId: f.id });
    const list = query ? all.filter((e) => matches(e.name)) : all;
    if (!list.length) {
      if (query && all.length) return plain(message(FL_WORDS.noMatch));
      if (f.state === 'reading') return plain(null);   // nothing found yet
      if (f.stopped) return plain(message(FL_WORDS.stoppedNone, '', FL_WORDS.readNow, () => { rows.get(f.id)?.pick.focus({ preventScroll: true }); core.rescan(f.id); }));
      return plain(message((s.noun === 'image' ? FL_WORDS.noImages : FL_WORDS.noFiles)(f.name), '', FL_WORDS.add, addFolder));
    }

    total = list.length;
    const shown = list.slice(0, limit), next = new Map(), out = [];
    let group = null, box = null, n = 0;
    for (const entry of shown) {
      if (entry.group !== group) {
        group = entry.group;
        box = make('div', 'vk-tilegrid');
        if (group) {
          const label = attrs(make('div', 'vk-ab__group', group.split('/').join(' / ')), { id: `${id}-g${++n}`, role: 'presentation' });
          attrs(box, { role: 'group', 'aria-labelledby': label.id });
          out.push(label);
        }
        out.push(box);
      }
      const k = `${entry.id}|${entry.size}|${entry.lastModified}`;
      const t = tiles.get(k) || makeTile(entry);
      t.entry = entry;
      next.set(k, t);
      box.append(t.el);
    }
    for (const [k, t] of tiles) if (!next.has(k)) drop(t);
    tiles = next;
    attrs(grid, { role: 'listbox', 'aria-label': FL_WORDS.filesIn(f.name) });
    grid.replaceChildren(...out);
    grid.scrollTop = top;
    last = shown.length < list.length ? tiles.get([...tiles.keys()].pop()).el : null;
    // one tab stop: the tile the keyboard was last on, else the picked one, else the first
    const els = [...tiles.values()];
    const at = els.find((t) => t.entry.id === cursor) || els.find((t) => t.entry.id === picked) || els[0];
    cursor = at.entry.id;
    for (const t of els) {
      t.el.tabIndex = t === at ? 0 : -1;
      const on = t.entry.id === picked;
      t.el.classList.toggle('is-selected', on);
      t.el.setAttribute('aria-selected', String(on));
      seen.unobserve(t.el); seen.observe(t.el);
    }
    if (focused) (els.find((t) => t.entry.id === focusedId) || at).el.focus({ preventScroll: true });
  }

  function draw() {
    if (dead) return;
    const s = core.getState();
    if (!s.folders.some((f) => f.id === selected)) { selected = s.folders[0]?.id ?? null; limit = FL_PAGE; }
    const f = s.folders.find((x) => x.id === selected) || null;
    drawFolders(s);
    drawHead(s, f);
    drawGrid(s, f);
  }
  const unsubscribe = core.subscribe(() => { draw(); changed(); });
  function more(want = limit + FL_PAGE) {
    if (limit >= total) return;
    const f = folder();
    if (!f || f.state === 'reading') { limit = want; draw(); return; }
    const all = core.entries({ folderId: f.id }), list = query ? all.filter((e) => matches(e.name)) : all;
    const from = tiles.size;
    limit = want;
    let box = grid.lastElementChild, group = list[from - 1]?.group, n = grid.querySelectorAll(':scope > .vk-ab__group').length;
    const added = [];
    for (const entry of list.slice(from, limit)) {
      if (entry.group !== group) {
        group = entry.group;
        box = make('div', 'vk-tilegrid');
        if (group) {
          const label = attrs(make('div', 'vk-ab__group', group.split('/').join(' / ')), { id: `${id}-g${++n}`, role: 'presentation' });
          attrs(box, { role: 'group', 'aria-labelledby': label.id });
          grid.append(label);
        }
        grid.append(box);
      }
      const t = makeTile(entry);
      if (entry.id === picked) { t.el.classList.add('is-selected'); t.el.setAttribute('aria-selected', 'true'); }
      tiles.set(`${entry.id}|${entry.size}|${entry.lastModified}`, t);
      box.append(t.el);
      added.push(t);
    }
    last = tiles.size < list.length && added.length ? added[added.length - 1].el : null;
    for (const t of added) seen.observe(t.el);
    drawn = [f.id, f.state, f.count, f.rev, query, limit].join('|');
  }

  // ---- picking, the keys of the grid, dragging a file out
  const tileEls = () => [...grid.querySelectorAll('[role="option"]')];
  function setCursor(el) {
    const t = byEl.get(el);
    if (!t) return;
    for (const o of grid.querySelectorAll('[role="option"][tabindex="0"]')) o.tabIndex = -1;
    el.tabIndex = 0;
    cursor = t.entry.id;
  }
  function moveTo(el) {
    if (!el) return;
    setCursor(el);
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest' });
  }
  function pick(el, e) {
    const t = byEl.get(el);
    if (!t) return;
    setCursor(el);
    picked = t.entry.id;
    for (const o of tileEls()) { const on = o === el; o.classList.toggle('is-selected', on); o.setAttribute('aria-selected', String(on)); }
    if (options.onPick) options.onPick(t.entry, { shift: !!e.shiftKey, alt: !!e.altKey, meta: !!(e.metaKey || e.ctrlKey) });
  }
  /** The tile one visual row down (dir 1) or up (-1): the nearest across, over group edges too. */
  function rowStep(el, dir) {
    const from = el.getBoundingClientRect(), mid = from.left + from.width / 2;
    let best = null, bestTop = 0, bestX = 0;
    for (const o of tileEls()) {
      const r = o.getBoundingClientRect();
      if (dir > 0 ? r.top <= from.top + 1 : r.top >= from.top - 1) continue;
      const x = Math.abs(r.left + r.width / 2 - mid);
      const nearer = !best || (dir > 0 ? r.top < bestTop - 1 : r.top > bestTop + 1);
      if (nearer || (Math.abs(r.top - bestTop) <= 1 && x < bestX)) { best = o; bestTop = r.top; bestX = x; }
    }
    return best;
  }
  grid.addEventListener('click', (e) => {
    const el = e.target.closest('[role="option"]');
    if (el && !(e.detail > 1)) pick(el, e);   // a double click is one pick
  });
  grid.addEventListener('focusin', (e) => { const el = e.target.closest('[role="option"]'); if (el) setCursor(el); });
  grid.addEventListener('keydown', (e) => {
    const el = e.target.closest('[role="option"]');
    if (!el || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === 'Enter') { e.preventDefault(); if (!e.repeat) pick(el, e); return; }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(k)) return;
    e.preventDefault();
    const entryId = byEl.get(el).entry.id;
    const find = () => tileEls().find((o) => byEl.get(o).entry.id === entryId);
    if (k === 'End') { if (limit < total) more(total); moveTo(tileEls().pop()); return; }
    if (k === 'Home') { moveTo(tileEls()[0]); return; }
    if ((k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown') && limit < total) {
      const all = tileEls();
      if (all.length - all.indexOf(el) <= 40) more();
    }
    const here = find();
    if (k === 'ArrowLeft' || k === 'ArrowRight') { const all = tileEls(); moveTo(all[all.indexOf(here) + (k === 'ArrowLeft' ? -1 : 1)]); return; }
    const dir = k === 'ArrowDown' || k === 'PageDown' ? 1 : -1;
    const steps = k.startsWith('Page') ? Math.max(1, Math.floor(grid.clientHeight / (here.offsetHeight || 1))) : 1;
    let to = here;
    for (let i = 0; i < steps; i++) to = rowStep(to, dir) || to;
    if (to !== here) moveTo(to);
  });
  let carried = null;   // what the last drag out of this panel took: the drop asks for it with dragged()
  // the File has to be in hand when the drag starts, so it is read again as the pointer goes down
  grid.addEventListener('pointerdown', (e) => { const t = byEl.get(e.target.closest('[role="option"]')); if (t) t.entry.file().catch(() => {}); });
  grid.addEventListener('dragstart', (e) => {
    const t = byEl.get(e.target.closest?.('[role="option"]')), dt = e.dataTransfer;
    if (!t || !dt) return;
    const file = core.snapshot(t.entry);
    dt.effectAllowed = 'copy';
    dt.setData(FL_DRAG_TYPE, t.entry.id);
    carried = { entry: t.entry, file };
    if (options.onDragStart) options.onDragStart(t.entry, dt, file);
    else if (file) dt.items.add(file);
  });
  grid.addEventListener('dragend', () => { carried = null; });   // or a later drag from a second tab would be handed this file

  // ---- a folder dragged over the panel, and what is dropped on it (the app's own drop never runs)
  let zone = null, zoneTimer = 0, zoneTop = 0;
  const types = (e) => [...(e.dataTransfer?.types || [])];
  const ours = (e) => types(e).includes(FL_DRAG_TYPE);
  const carriesFiles = (e) => ours(e) || types(e).includes('Files');
  function overOff() {
    win.clearTimeout(zoneTimer);
    if (!zone) return;
    zone.remove(); zone = null;
    grid.hidden = false;
    grid.scrollTop = zoneTop;
  }
  // a folder has no type; pictures and other known files do, and are not taken
  const mayBeFolder = (e) => { const items = [...(e.dataTransfer.items || [])].filter((i) => i.kind === 'file'); return !items.length || items.some((i) => !i.type); };
  function overOn() {
    if (!zone) {
      zoneTop = grid.scrollTop;
      zone = attrs(make('div', 'vk-scroll vk-drop is-over'), { 'aria-hidden': 'true' });
      zone.append(make('span', 'vk-drop__label', FL_WORDS.drop));
      grid.before(zone);
      grid.hidden = true;
    }
    win.clearTimeout(zoneTimer);
    zoneTimer = win.setTimeout(overOff, 900);   // dragover repeats while the pointer is here; silence means it has gone
  }
  root.addEventListener('dragenter', (e) => { if (carriesFiles(e)) e.preventDefault(); });
  root.addEventListener('dragover', (e) => {
    if (!carriesFiles(e)) return;
    e.preventDefault(); e.stopPropagation();
    if (ours(e) || !mayBeFolder(e)) { e.dataTransfer.dropEffect = 'none'; overOff(); return; }
    e.dataTransfer.dropEffect = 'copy';
    overOn();
  });
  root.addEventListener('dragleave', (e) => {
    const r = root.getBoundingClientRect();
    if (e.clientX <= r.left || e.clientX >= r.right || e.clientY <= r.top || e.clientY >= r.bottom) overOff();
  });
  root.addEventListener('drop', (e) => {
    if (!carriesFiles(e)) return;
    e.preventDefault(); e.stopPropagation();
    overOff();
    if (ours(e)) return;
    // the items must be asked now, inside the event
    const got = [...(e.dataTransfer.items || [])].filter((i) => i.kind === 'file').map((i) => ({
      type: i.type,
      handle: i.getAsFileSystemHandle ? i.getAsFileSystemHandle().catch(() => null) : null,
      entry: i.webkitGetAsEntry ? i.webkitGetAsEntry() : null,
    }));
    takeDrop(got);
  });
  const soon = (promise) => new Promise((res) => {
    const timer = win.setTimeout(() => res(null), FL_DROP_WAIT);
    promise.then((v) => { win.clearTimeout(timer); res(v); });
  });
  async function takeDrop(got) {
    let added = 0, lost = !got.length;
    const waits = got.map((g) => g.handle && soon(g.handle));   // all timed from the drop: no folder waits behind another
    for (const [i, g] of got.entries()) {
      const h = await waits[i];
      if (dead) return;
      if (h && h.kind === 'directory') { show(await core.addHandle(h)); added++; }
      else if (g.entry && g.entry.isDirectory) {
        const f = core.addEntry(g.entry);
        show(f); added++;
        if (g.handle) g.handle.then((late) => keepInstead(f.id, late));
      } else if (!g.type && !g.entry) lost = true;   // a loose file is not taken and says nothing; nothing at all to read does
    }
    if (lost && !added && !dead) { refused = true; open(); draw(); }
  }
  // a handle that was only slow: the folder takes the place of its this-visit copy
  async function keepInstead(fid, handle) {
    const there = () => !dead && core.getState().folders.some((f) => f.id === fid);
    if (!handle || handle.kind !== 'directory' || !there()) return;
    const kept = await core.addHandle(handle);
    if (!kept || kept.id === fid || !there()) return;
    if (selected === fid) selected = kept.id;
    await core.forget(fid);
  }

  // ---- the size slider (Shift = a tenth as far, as every slider)
  function setSize(v) {
    tile = Math.round(Math.min(FL_TILE.max, Math.max(FL_TILE.min, v)));
    slider.style.setProperty('--fill', ((tile - FL_TILE.min) / (FL_TILE.max - FL_TILE.min)) * 100 + '%');
    attrs(slider, { 'aria-valuenow': String(tile), 'aria-valuetext': tile + ' px' });
    sliderVal.textContent = tile + ' px';
    grid.style.setProperty('--tile-min', tile + 'px');
  }
  let drag = null;
  const fromX = (x) => { const r = slider.getBoundingClientRect(); setSize(FL_TILE.min + ((x - r.left) / (r.width || 1)) * (FL_TILE.max - FL_TILE.min)); };
  slider.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault(); slider.focus({ preventScroll: true });
    const r = slider.getBoundingClientRect();
    const x = e.shiftKey ? r.left + r.width * ((tile - FL_TILE.min) / (FL_TILE.max - FL_TILE.min)) : e.clientX;
    drag = { id: e.pointerId, x, prev: e.clientX };
    try { slider.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ }
    fromX(x);
  });
  slider.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.shiftKey ? drag.x + (e.clientX - drag.prev) * 0.1 : drag.x + (e.clientX - drag.prev);
    drag.prev = e.clientX;
    fromX(drag.x);
  });
  const endDrag = () => { if (drag) { drag = null; changed(); } };
  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);
  slider.addEventListener('dblclick', () => { setSize(FL_TILE.def); changed(); });
  slider.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? (FL_TILE.max - FL_TILE.min) / 10 : 1;
    const to = { ArrowLeft: tile - step, ArrowDown: tile - step, ArrowRight: tile + step, ArrowUp: tile + step, Home: FL_TILE.min, End: FL_TILE.max, Delete: FL_TILE.def, Backspace: FL_TILE.def }[e.key];
    if (to === undefined || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    setSize(to); changed();
  });

  // ---- keys: nothing typed in Search reaches the app. Elsewhere in the compact panel the app keeps its letter shortcuts (a click on a tile
  // leaves the focus there) and the panel keeps the keys it uses, Delete with them; expanded, the app is out of sight and gets none of them
  const isLibraryKey = (e) => e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'l';
  // what the app still gets from the panel: Undo, Save and the like, function keys, the Library key
  const appKey = (e) => e.key !== 'Delete' && e.key !== 'Backspace' && (e.ctrlKey || e.metaKey || /^F\d+$/.test(e.key) || isLibraryKey(e));
  const back = () => (expanded ? collapse() : close());
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); back(); return; }
    if (e.key === 'Tab') return;
    if (e.target === search) {
      if (e.key === 'ArrowDown') { e.preventDefault(); moveTo(grid.querySelector('[role="option"][tabindex="0"]')); }
      if (!((e.ctrlKey || e.metaKey) && isLibraryKey(e))) e.stopPropagation();   // everything typed stays in the field
      return;
    }
    if (!appKey(e) && (expanded || FL_OWN_KEYS.includes(e.key))) e.stopPropagation();
  });
  for (const type of ['copy', 'cut', 'paste']) search.addEventListener(type, (e) => e.stopPropagation());
  // expanded, the panel covers the app: a key aimed at what is under it (or at nothing) must not edit it
  function covered(e) {
    const t = e.target;
    if (root.contains(t) || e.key === 'Tab' || appKey(e)) return;
    if (t.closest?.('.vk-topbar, .topbar, .vk-modal, .vk-scrim, [role="dialog"], [aria-modal="true"], [role="menu"]')) return;
    const under = t === doc.body || t === doc.documentElement || !!options.expandHost?.parentElement?.contains(t);
    if (!under) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); collapse(); return; }
    e.stopPropagation();
  }

  search.addEventListener('input', () => { refused = false; query = search.value.trim(); limit = FL_PAGE; draw(); grid.scrollTop = 0; changed(); });

  // ---- what the panel does
  function select(fid) {
    if (fid === selected && !refused) return;
    refused = false;
    selected = fid; limit = FL_PAGE; cursor = null;
    draw(); grid.scrollTop = 0; changed();
  }
  function show(f) {
    if (!f || dead) return;
    if (!isOpen) open();
    select(f.id);
    draw();
  }
  async function addFolder() {
    const f = await core.addFolder();
    show(f);
    return f;
  }
  function reconnect(fid) {
    const had = grid.contains(doc.activeElement);
    return core.reconnect(fid).then((f) => { if (had && !dead && doc.activeElement === doc.body) rows.get(fid)?.pick.focus({ preventScroll: true }); return f; });
  }
  function forget(fid) {
    const r = rows.get(fid), had = !!r && r.el.contains(doc.activeElement);
    const order = core.getState().folders.map((f) => f.id), i = order.indexOf(fid);
    if (fid === selected) { selected = order[i + 1] ?? order[i - 1] ?? null; limit = FL_PAGE; cursor = null; }
    const gone = core.forget(fid);
    if (had) (rows.get(order[i + 1] ?? order[i - 1])?.pick || addBtn).focus({ preventScroll: true });
    return gone;
  }
  const focusIn = () => (grid.querySelector('[role="option"][tabindex="0"]') || rows.get(selected)?.pick || addBtn).focus({ preventScroll: true });
  function open({ focus = false } = {}) {
    if (dead) return;
    if (!isOpen) {
      if (!root.contains(doc.activeElement)) opener = doc.activeElement;
      isOpen = true; root.hidden = false;
      if (options.onToggle) options.onToggle(true);
      changed();
    }
    if (focus) focusIn();
  }
  function close() {
    if (dead || !isOpen) return;
    if (expanded) collapse();
    const had = root.contains(doc.activeElement);
    overOff();
    if (refused) { refused = false; draw(); }
    isOpen = false; root.hidden = true;
    if (had) {
      if (opener && opener.isConnected && opener !== doc.body) opener.focus({ preventScroll: true });
      else doc.activeElement?.blur();
    }
    if (options.onToggle) options.onToggle(false);
    changed();
  }
  function expand() {
    if (dead || expanded) return;
    open();
    expanded = true;
    const had = root.contains(doc.activeElement);
    compactTop = grid.scrollTop;
    const first = tileEls().find((o) => o.offsetTop + o.offsetHeight - grid.offsetTop > compactTop);
    root.classList.remove('vk-ab--compact');
    frameHead.prepend(tabs);
    expandBtn.remove(); hideBtn.remove();
    if (options.expandHost) options.expandHost.append(root);
    doc.addEventListener('keydown', covered, true);
    if (options.onExpand) options.onExpand(true, root);
    if (compactTop && first) grid.scrollTop = first.offsetTop - grid.offsetTop;
    if (had) collapseBtn.focus({ preventScroll: true });
    changed();
  }
  function collapse() {
    if (dead || !expanded) return;
    expanded = false;
    const had = root.contains(doc.activeElement);
    doc.removeEventListener('keydown', covered, true);
    root.classList.add('vk-ab--compact');
    tabs.remove();
    bar.append(expandBtn, hideBtn);
    if (options.expandHost) host.append(root);
    if (options.onExpand) options.onExpand(false, root);
    grid.scrollTop = compactTop;
    if (had) expandBtn.focus({ preventScroll: true });
    changed();
  }

  addBtn.addEventListener('click', addFolder);
  stopBtn.addEventListener('click', () => { core.stop(selected); moveTo(grid.querySelector('[role="option"][tabindex="0"]')); });
  expandBtn.addEventListener('click', expand);
  collapseBtn.addEventListener('click', collapse);
  hideBtn.addEventListener('click', close);

  setSize(options.size ?? FL_TILE.def);
  root.hidden = !isOpen;
  host.append(root);
  const fades = options.fade ? [options.fade(leftScroll), options.fade(grid)] : [];
  draw();

  return {
    el: root,
    ready: core.ready,
    idle: () => core.idle(),
    addFolder, forget, reconnect, select, open, close, expand, collapse,
    stop: (fid = selected) => core.stop(fid),
    rescan: (fid = selected) => core.rescan(fid),
    entries: (filter) => core.entries(filter),
    getState: state,
    /** { entry, file } when this drag started on one of this panel's tiles, else null. Works in dragover and in drop. */
    dragged: (dataTransfer) => (!dead && carried && [...(dataTransfer?.types || [])].includes(FL_DRAG_TYPE) ? carried : null),
    async destroy() {
      if (dead) return;
      overOff();
      dead = true;
      win.clearTimeout(drawTimer);
      unsubscribe();
      done([]);
      doc.removeEventListener('keydown', covered, true);
      seen.disconnect();
      dropAll();
      for (const f of fades) f?.destroy?.();
      root.remove();
      await core.destroy();
    },
  };
}
