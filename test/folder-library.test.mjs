// node test/folder-library.test.mjs [folder-for-screenshots]: interactions/folder-library.js (the folder panel's behaviour).
// The core runs here in Node on stand-in directory handles; the panel runs in headless Edge on the real dist/app.css, with stand-ins for the
// directory handle and for the webkitdirectory / webkitGetAsEntry fallback, and the browser's own IndexedDB and private file system for what must persist.
// Planted breaks: each takes one line of the module and must turn the check it names red (a stale anchor fails the run).
// NOT covered here: the real folder picker and permission prompt, Safari, Firefox.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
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
const SRC = rd('interactions/folder-library.js');
const CSS = rd('tokens.css') + rd('themes/themes.css') + rd('dist/app.css');
const SHOTS = process.argv[2] || '';
const b64 = (s) => Buffer.from(s).toString('base64');
const tick = (ms = 5) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- the file itself
const staticChecks = [];
{
  const need = (c, m) => { assert.ok(c, m); staticChecks.push(m); };
  need(!/^\s*import[\s({]/m.test(SRC), 'no imports');
  const tops = [...SRC.matchAll(/^(?:export )?(?:async )?(?:function|const|let|var|class) ([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  need(tops.length > 15 && tops.every((n) => /^(fl[A-Z]|FL_)/.test(n) || n === 'createFolderLibrary' || n === 'createFolderLibraryCore'), `top-level names are fl / FL_ plus the two exports (${tops.filter((n) => !/^(fl|FL_)/.test(n))})`);
  need(!/innerHTML\s*=(?!\s*icon\()/.test(SRC), 'innerHTML only ever takes a drawn icon');
  const icons = JSON.parse(rd('icons/menu-icons.json'));
  const set = icons.icons || icons;
  for (const n of ['x', 'down']) need(SRC.includes(`${n}: '${set[n].body || set[n]}'`), `the ${n} icon is the shared one`);
  const words = new Function('return ' + SRC.slice(SRC.indexOf('const FL_WORDS = {') + 17, SRC.indexOf('\n};', SRC.indexOf('const FL_WORDS = {')) + 2))();
  const where = rd('AGENTS.md') + rd('specimen/catalogue/asset-browser.mjs');
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [k, v] of Object.entries(words)) {
    const text = typeof v === 'function' ? v('§') : v;
    need(new RegExp(text.split('§').map(esc).join('.{1,60}?')).test(where), `the words "${text}" (${k}) are the rule's or its specimen's`);
  }
}

// ---------------------------------------------------------------- the core, headless
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', txt: 'text/plain', mp4: 'video/mp4', wav: 'audio/wav' };
const typeOf = (n) => TYPES[n.split('.').pop().toLowerCase()] || '';
const fileH = (name, size = 10, mod = 1000) => ({ kind: 'file', name, async getFile() { return new File([new Uint8Array(size)], name, { type: typeOf(name), lastModified: mod }); } });
function dirH(name, children = [], o = {}) {
  const h = {
    kind: 'directory', name, children, asked: [], queried: [], perm: o.perm || 'granted', grant: o.grant || 'granted', gone: !!o.gone, gate: o.gate || null, uid: o.uid || name,
    async *entries() {
      if (h.gone) throw Object.assign(new Error('gone'), { name: 'NotFoundError' });
      let i = 0;
      for (const c of h.children) {
        if (h.gate && i === h.gate.after) await h.gate.wait;
        i++;
        yield [c.name, c];
      }
    },
    async queryPermission(x) { h.queried.push(x.mode); return h.perm; },
    async requestPermission(x) { h.asked.push(x.mode); h.perm = h.grant; return h.grant; },
    async isSameEntry(other) { return other.uid === h.uid; },
  };
  return h;
}
const gate = (after) => { let open; const wait = new Promise((r) => { open = r; }); return { after, wait, open }; };
function memStore(o = {}) {
  const m = { folders: new Map(), thumbs: new Map(), thumbMeta: new Map() };
  return {
    m, closed: false,
    async get(s, k) { return m[s].get(k); },
    async put(s, k, v) { if (o.refuse && s === 'folders') throw new Error('DataCloneError'); m[s].set(k, v); },
    async del(s, k) { m[s].delete(k); },
    async all(s) { return [...m[s].values()]; },
    async close() { this.closed = true; },
  };
}
const photos = () => dirH('Photos', [
  fileH('b10.png', 40), fileH('b2.png', 30), fileH('.hidden.png'), fileH('Thumbs.db'), fileH('desktop.ini'), fileH('~$lock.png'), fileH('half.png.crswap'), fileH('notes.txt'),
  dirH('.git', [fileH('inside.png')]), dirH('__MACOSX', [fileH('junk.png')]),
  dirH('Trip', [fileH('sea.jpg', 100, 2000), dirH('Day 2', [fileH('hill.webp', 5)])]),
  dirH('Empty', []),
]);
const relFile = (path, size = 10, mod = 1) => { const f = new File([new Uint8Array(size)], path.split('/').pop(), { type: typeOf(path), lastModified: mod }); Object.defineProperty(f, 'webkitRelativePath', { value: path }); return f; };
const entryFile = (name, size = 10) => ({ isFile: true, isDirectory: false, name, file(res) { res(new File([new Uint8Array(size)], name, { type: typeOf(name), lastModified: 1 })); } });
const entryDir = (name, children, batch = 2) => ({
  isFile: false, isDirectory: true, name,
  createReader() { let at = 0; return { readEntries(res) { const out = children.slice(at, at + batch); at += batch; setTimeout(() => res(out), 0); } }; },
});

async function coreChecks(src) {
  const M = await import('data:text/javascript;base64,' + b64(src));
  const bad = [], seen = new Set();
  const need = (c, m, d = '') => { seen.add(m); if (!c) bad.push(m + (d ? ` (${d})` : '')); };
  const make = (o = {}) => {
    const log = [];
    const store = o.store || memStore();
    const core = M.createFolderLibraryCore({ store, picker: null, onChange: (s) => log.push(s), ...o });
    return { core, store, log };
  };
  const add = async (c, h) => { const f = await c.addHandle(h); await c.idle(); return c.getState().folders.find((x) => x.id === f.id); };
  const guard = async (name, fn) => { try { await Promise.race([fn(), tick(4000).then(() => { throw new Error('timed out'); })]); } catch (e) { need(false, name, e.message); } };

  await guard('core: walk', async () => {
    const { core, store, log } = make();
    const f = await add(core, photos());
    const names = core.entries({ folderId: f.id }).map((e) => e.path);
    need(names.join() === 'b2.png,b10.png,Trip/sea.jpg,Trip/Day 2/hill.webp', 'core: walk skips dot and system files and what is not accepted, sorted by sub folder then name', names.join());
    need(f.state === 'ready' && f.count === 4 && f.bytes === 175 && f.dirs === 3, 'core: counts files, bytes and folders', JSON.stringify(f));
    const e = core.entries({ folderId: f.id, group: 'Trip' })[0];
    need(core.entries({ folderId: f.id, group: 'Trip' }).length === 1 && core.entries({ group: '' }).length === 2 && core.entries().length === 4, 'core: entries by folder and group');
    need(e.id === `${f.id}/Trip/sea.jpg` && e.folderId === f.id && e.name === 'sea.jpg' && e.path === 'Trip/sea.jpg' && e.group === 'Trip' && e.size === 100 && e.lastModified === 2000 && e.kind === 'image', 'core: an entry has the agreed fields', JSON.stringify(e));
    const file = await e.file();
    need(file.name === 'sea.jpg' && file.size === 100 && core.snapshot(e).size === 100, 'core: entry.file() gives the File');
    need(store.m.folders.get(f.id)?.handle.name === 'Photos', 'core: the handle is stored');
    need(log.some((s) => s.folders[0]?.state === 'reading') && log.at(-1).folders[0].state === 'ready' && log.at(-1).noun === 'image' && log.at(-1).fallback === true, 'core: onChange reports reading, then ready');
    await core.addHandle(photos()); await core.idle();
    need(core.getState().folders.length === 1, 'core: the same folder added twice is one folder');
  });

  await guard('core: maxFiles cap', async () => {
    const { core } = make({ walk: { maxFiles: 3 } });
    const f = await add(core, dirH('Many', Array.from({ length: 12 }, (_, i) => fileH(`p${i}.png`))));
    need(f.count === 3 && f.capped && f.state === 'ready' && core.entries().length === 3, 'core: maxFiles cap', JSON.stringify(f));
  });
  await guard('core: maxDepth cap', async () => {
    const { core } = make({ walk: { maxDepth: 1 } });
    const f = await add(core, dirH('Deep', [fileH('0.png'), dirH('a', [fileH('1.png'), dirH('b', [fileH('2.png')])])]));
    need(f.count === 2, 'core: maxDepth cap', f.count);
  });
  await guard('core: Stop keeps found files', async () => {
    const g = gate(3);
    const { core } = make();
    const f = await core.addHandle(dirH('Slow', Array.from({ length: 8 }, (_, i) => fileH(`p${i}.png`)), { gate: g }));
    await tick(30);
    const mid = core.getState().folders[0];
    need(mid.state === 'reading' && mid.count === 3, 'core: reading state counts as it goes', JSON.stringify(mid));
    core.stop(f.id);
    g.open(); await core.idle();
    const end = core.getState().folders[0];
    need(end.state === 'ready' && end.stopped && end.count === 3 && core.entries().length === 3, 'core: Stop keeps found files', JSON.stringify(end));
  });

  await guard('core: a new visit', async () => {
    const store = memStore();
    const granted = dirH('Open', [fileH('a.png')]), asks = dirH('Asks', [fileH('b.png'), fileH('c.png')], { perm: 'prompt' });
    const no = dirH('No', [fileH('d.png')], { perm: 'prompt', grant: 'denied' }), lost = dirH('Lost', [], { gone: true });
    [granted, asks, no, lost].forEach((h, i) => store.m.folders.set('id' + i, { id: 'id' + i, name: h.name, handle: h, added: i }));
    const { core } = make({ store });
    await core.idle();
    const by = () => Object.fromEntries(core.getState().folders.map((f) => [f.name, f]));
    need(by().Open?.state === 'ready' && by().Open.count === 1, 'core: ready on a new visit where the browser still allows it');
    need(by().Asks?.state === 'needs-ok' && by().No?.state === 'needs-ok' && !asks.asked.length && !no.asked.length, 'core: needs OK without asking', JSON.stringify(by().Asks));
    need(by().Lost?.state === 'gone' && by().Lost.count === 0, 'core: not found', by().Lost?.state);
    await core.reconnect('id1'); await core.idle();
    need(by().Asks.state === 'ready' && by().Asks.count === 2 && asks.asked.length === 1, 'core: reconnect asks and reads');
    await core.reconnect('id2'); await core.idle();
    need(by().No.state === 'denied', 'core: not allowed', by().No.state);
    need([...granted.queried, ...asks.asked, ...asks.queried, ...no.asked].every((m) => m === 'read'), 'core: read mode only', [...granted.queried, ...asks.asked].join());
    lost.gone = false; lost.children = [fileH('back.png')];
    await core.rescan('id3'); await core.idle();
    need(by().Lost.state === 'ready' && by().Lost.count === 1, 'core: a folder that is back is read again');
  });

  await guard('core: Stop before its turn', async () => {
    const store = memStore(), g = gate(0);
    store.m.folders.set('a', { id: 'a', name: 'A', handle: dirH('A', [fileH('a.png')], { gate: g }), added: 1 });
    store.m.folders.set('b', { id: 'b', name: 'B', handle: dirH('B', [fileH('b.png')]), added: 2 });
    const { core } = make({ store });
    await core.ready;
    core.stop('b'); g.open(); await core.idle();
    const b = core.getState().folders[1];
    need(b.state === 'ready' && b.stopped && b.count === 0, 'core: Stop on a folder still waiting its turn', JSON.stringify(b));
  });

  await guard('core: picker', async () => {
    const modes = [];
    let next = dirH('Picked', [fileH('a.png')]);
    const { core } = make({ picker: async (o) => { modes.push(o.mode); if (!next) throw Object.assign(new Error('x'), { name: 'AbortError' }); return next; } });
    const f = await core.addFolder(); await core.idle();
    need(modes.join() === 'read' && f.name === 'Picked' && core.getState().fallback === false, 'core: the picker is asked for read only', modes.join());
    next = null;
    need(await core.addFolder() === null && core.getState().folders.length === 1, 'core: a cancelled pick adds nothing');
  });

  await guard('core: webkitdirectory', async () => {
    const files = [relFile('Shoot/a.png', 10), relFile('Shoot/RAW/b.jpg', 20), relFile('Shoot/RAW/x/y/deep.png'), relFile('Shoot/.thumbs/t.png'), relFile('Shoot/notes.txt')];
    const { core, store } = make({ pickFiles: async () => files, walk: { maxDepth: 2 } });
    const f = await core.addFolder(); await core.idle();
    need(f.state === 'session-only' && f.name === 'Shoot' && f.count === 2 && f.bytes === 30 && f.dirs === 2, 'core: session-only folder from webkitdirectory files', JSON.stringify(f));
    need(store.m.folders.size === 0 && (await core.entries()[1].file()).name === 'b.jpg', 'core: a session-only folder is not stored, its files open');
    const again = await core.addFolder(); await core.idle();
    need(core.getState().folders.length === 1 && again.id === f.id && core.entries().every((e) => e.folderId === f.id), 'core: same folder picked again takes its own place', JSON.stringify(core.getState().folders.map((x) => x.id)));
  });

  await guard('core: webkitGetAsEntry', async () => {
    const { core } = make({ walk: { maxDepth: 8 } });
    const tree = entryDir('Dropped', [entryFile('1.png'), entryFile('2.png'), entryFile('3.png'), entryFile('4.png'), entryFile('5.png'), entryFile('.no.png'), entryDir('a', [entryDir('b', [entryDir('c', [entryFile('deep.jpg', 7)])])])]);
    core.addEntry(tree); await core.idle();
    const f = core.getState().folders[0];
    need(f.state === 'session-only' && f.count === 6 && core.entries().some((e) => e.path === 'a/b/c/deep.jpg'), 'core: webkitGetAsEntry walks every level, in batches', JSON.stringify(f));
  });

  await guard('core: refused store', async () => {
    const { core } = make({ store: memStore({ refuse: true }) });
    const f = await add(core, dirH('Unkept', [fileH('a.png')]));
    need(f.state === 'session-only' && f.count === 1, 'core: a handle that cannot be kept is session-only', f.state);
  });

  await guard('core: accept', async () => {
    const { core } = make({ accept: { exts: [], mimes: ['audio/*', 'video/mp4'] } });
    await add(core, dirH('Media', [fileH('a.wav'), fileH('b.mp4'), fileH('c.png')]));
    need(core.entries().map((e) => e.kind).join() === 'audio,video' && core.getState().noun === 'file', 'core: accept by type, kind audio or video', core.entries().map((e) => e.name).join());
  });

  await guard('core: forget', async () => {
    const { core, store } = make();
    const a = await add(core, dirH('A', [fileH('only-a.png', 11), fileH('both.png', 12)]));
    const b = await add(core, dirH('B', [fileH('both.png', 12), fileH('only-b.png', 13)]));
    for (const e of core.entries()) await core.thumbs.put(e, new Blob([new Uint8Array(100)]));
    need((await core.thumbs.stats()).count === 3 && store.m.thumbs.has('both.png|12|1000'), 'core: thumbnails are kept by name, size and date', JSON.stringify([...store.m.thumbs.keys()]));
    const keptEntry = core.entries({ folderId: a.id })[0];
    await core.forget(a.id);
    need(!store.m.folders.has(a.id) && store.m.folders.has(b.id), 'core: forget removes the handle');
    need([...store.m.thumbs.keys()].sort().join() === 'both.png|12|1000,only-b.png|13|1000' && store.m.thumbMeta.size === 2, 'core: forget removes cached thumbnails', [...store.m.thumbs.keys()].join());
    need(core.getState().folders.length === 1 && core.entries().length === 2, 'core: forget takes the folder out of the list');
    await core.thumbs.put(keptEntry, new Blob([new Uint8Array(100)]));
    need(store.m.thumbs.size === 2, 'core: nothing is cached for a forgotten folder');
    await core.destroy();
    need(store.closed, 'core: destroy closes the store');
  });

  await guard('core: cache cap', async () => {
    const { core, store } = make({ thumb: { cacheMB: 1000 / 1048576 } });
    await add(core, dirH('C', Array.from({ length: 5 }, (_, i) => fileH(`${i}.png`, 10 + i))));
    for (const e of core.entries()) await core.thumbs.put(e, new Blob([new Uint8Array(400)]));
    const s = await core.thumbs.stats();
    need(s.count === 2 && s.bytes === 800 && [...store.m.thumbs.keys()].join() === '3.png|13|1000,4.png|14|1000', 'core: cache cap, oldest out', JSON.stringify([s, [...store.m.thumbs.keys()]]));
  });

  return { bad, seen };
}

// ---------------------------------------------------------------- the panel, in the browser
const HTML = `<!doctype html><meta charset=utf-8><style>${CSS}
#xl:empty{display:none}</style><body data-app="processor" style="margin:0;width:100vw;height:100vh;overflow:hidden;background:var(--bg-0)">
<div class="topbar" style="height:36px"><button type="button" id="opener">Library</button></div>
<div id="stage" style="position:absolute;inset:36px 0 0 0;display:flex;flex-direction:column">
<div id="canvas" tabindex="-1" style="flex:1;min-height:0">picture</div><div id="host"></div><div id="xl" style="position:absolute;inset:0"></div></div>`;

// stand-ins, made inside the page
const KIT = `(async (b64) => {
  window.M = await import('data:text/javascript;base64,' + b64);
  window.picks = []; window.keys = []; window.appDrops = []; window.modes = []; window.toggles = []; window.changes = 0;
  addEventListener('keydown', (e) => keys.push((e.ctrlKey ? 'Ctrl+' : '') + e.key));        // the app's shortcuts
  for (const t of ['dragover', 'drop']) addEventListener(t, (e) => appDrops.push(t));         // the app's own drop handler
  for (const t of ['paste']) addEventListener(t, () => keys.push(t));
  window.urls = { made: 0, gone: 0 };
  const mk = URL.createObjectURL.bind(URL), rm = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (b) => { urls.made++; return mk(b); };
  URL.revokeObjectURL = (u) => { urls.gone++; rm(u); };
  window.png = async (w = 64, h = 64, hue = 200) => { const c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.fillStyle = 'hsl(' + hue + ' 60% 45%)'; g.fillRect(0, 0, w, h); return c.convertToBlob(); };
  window.PIC = await png();
  window.fileH = (name, blob = PIC, mod = 1000) => ({ kind: 'file', name, async getFile() { return new File([blob], name, { type: 'image/png', lastModified: mod }); } });
  window.dirH = (name, children = [], o = {}) => {
    const h = { kind: 'directory', name, children, asked: 0, perm: o.perm || 'granted', grant: o.grant || 'granted', gone: !!o.gone, gate: o.gate || null,
      async *entries() { if (h.gone) throw new DOMException('gone', 'NotFoundError'); let i = 0; for (const c of h.children) { if (h.gate && i === h.gate.after) await h.gate.wait; i++; yield [c.name, c]; } },
      async queryPermission() { return h.perm; }, async requestPermission() { h.asked++; h.perm = h.grant; return h.grant; }, async isSameEntry(x) { return x === h; } };
    return h;
  };
  window.gate = (after) => { let open; const wait = new Promise((r) => { open = r; }); return { after, wait, open }; };
  window.many = (n, prefix = 'p') => Array.from({ length: n }, (_, i) => fileH(prefix + String(i).padStart(4, '0') + '.png', PIC, 1000 + i));
  window.sample = () => dirH('Field recordings', [...many(30, 'frame '), dirH('Night', many(6, 'night sky ')), dirH('Sea', [dirH('Day 2', many(3, 'wave '))])]);
  window.memStore = (seed = []) => { const m = { folders: new Map(seed.map((h, i) => ['id' + i, { id: 'id' + i, name: h.name, handle: h, added: i }])), thumbs: new Map(), thumbMeta: new Map() };
    return { m, async get(s, k) { return m[s].get(k); }, async put(s, k, v) { m[s].set(k, v); }, async del(s, k) { m[s].delete(k); }, async all(s) { return [...m[s].values()]; }, async close() {} }; };
  window.next = null;
  window.base = () => ({ store: memStore(), expandHost: document.getElementById('xl'), picker: async (o) => { modes.push(o.mode); return next; },
    onPick: (e, k) => picks.push([e.name, k.shift, k.alt, k.meta]), onToggle: (o) => toggles.push(o), onChange: () => changes++ });
  window.make = (o = {}) => (window.lib = M.createFolderLibrary(document.getElementById('host'), { ...base(), ...o }));
  window.add = async (h) => { next = h; await lib.addFolder(); await lib.idle(); };
  window.$ = (s) => lib.el.querySelector(s);
  window.$$ = (s) => [...lib.el.querySelectorAll(s)];
  window.tiles = () => $$('[role="option"]');
})`;

let browser, context;
async function panelPage(src) {
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.goto('https://folderlib.test/');
  await page.evaluate(`${KIT}(${JSON.stringify(b64(src))})`);
  return page;
}
const frame = (p, n = 2) => p.evaluate((k) => new Promise((r) => { const go = () => (k-- ? requestAnimationFrame(go) : r()); go(); }), n);
// until the decode count has stood still for 300ms
const settled = async (p) => { for (let i = 0, last = -1; i < 40; i++) { const n = await p.evaluate(() => decodes); if (n === last && await p.evaluate(() => running === 0)) return; last = n; await p.waitForTimeout(300); } };
const until = (p, f, a) => p.waitForFunction(f, a, { timeout: 3000 }).then(() => true, () => false);

const SCENARIOS = {
  // a folder the browser guards: its handle never answers, the older entry route still reads it
  async guard(p, need) {
    await p.evaluate(async () => {
      make(); await add(sample());
      const file = (name) => ({ isFile: true, name, file: (res) => res(new File([PIC], name, { type: 'image/png' })) });
      window.dirE = (name, kids) => ({ isDirectory: true, name, createReader() { let done = false; return { readEntries: (res) => { res(done ? [] : kids.map(file)); done = true; } }; } });
      window.fakeDrop = (items) => { const e = new Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'dataTransfer', { value: { types: ['Files'], items } }); lib.el.dispatchEvent(e); };
      window.msg = () => [$('.vk-ab__msg .vk-empty__title')?.textContent, $('.vk-ab__msg .vk-empty__body')?.textContent, $('.vk-ab__msg .vk-btn')?.textContent, $('.vk-ab__msg')?.getAttribute('role')];
      window.late = null;
      fakeDrop([{ kind: 'file', type: '', getAsFileSystemHandle: () => new Promise((r) => { late = r; }), webkitGetAsEntry: () => dirE('From a zip', ['a.png', 'b.png']) }]);
    });
    const shown = await p.waitForFunction(() => lib.getState().folders.length === 2 && tiles().length === 2, null, { timeout: 3500 }).then(() => true, () => false);
    need(shown, 'guard: a folder whose handle never answers is still shown');
    if (!shown) return;
    const words = await p.evaluate(() => [$('.vk-ab__sum').textContent, $$('.vk-ab__folder')[1].getAttribute('data-tip-desc'), $('.vk-ab__sum').getAttribute('role')]);
    need(words[0] === '2 images · this visit only' && words[1] === 'For this visit only. To keep it, copy it to Documents.' && words[2] === 'status', 'guard: it says it is for this visit only', JSON.stringify(words));
    await p.evaluate(() => late(dirH('From a zip', [fileH('a.png'), fileH('b.png')])));
    await until(p, () => lib.getState().folders.length === 2 && lib.getState().folders[1].state === 'ready');
    const kept = await p.evaluate(() => { const s = lib.getState(); return [s.folders.length, s.folders[1].state, s.selected === s.folders[1].id, $('.vk-ab__sum').textContent]; });
    need(kept[0] === 2 && kept[1] === 'ready' && kept[2] && kept[3] === '2 images', 'guard: a handle that was only slow takes its place, still shown', JSON.stringify(kept));
    await p.evaluate(() => fakeDrop([{ kind: 'file', type: 'image/png', webkitGetAsEntry: () => null }]));
    await p.waitForTimeout(200);
    need(await p.evaluate(() => !$('.vk-ab__msg')), 'guard: a loose picture says nothing');
    await p.evaluate(() => fakeDrop([{ kind: 'file', type: '', getAsFileSystemHandle: async () => { throw new DOMException('no', 'AbortError'); }, webkitGetAsEntry: () => null }]));
    await until(p, () => !!$('.vk-ab__msg'));
    const no = await p.evaluate(() => msg());
    need(JSON.stringify(no) === JSON.stringify(['That folder could not be added.', 'Copy it to Documents or Desktop, then add it.', 'Add folder…', 'alert']), 'guard: a drop with nothing to read says so', JSON.stringify(no));
    await p.evaluate(() => { lib.close(); lib.open(); });
    need(await p.evaluate(() => !$('.vk-ab__msg') && tiles().length === 2), 'guard: Hide puts the message away');
    await p.evaluate(() => fakeDrop([]));
    await until(p, () => !!$('.vk-ab__msg'));
    await p.evaluate(() => $$('.vk-ab__folder')[1].click());
    need(await p.evaluate(() => !$('.vk-ab__msg') && tiles().length === 2), 'guard: picking the folder shown puts the message away');
    const both = await p.evaluate(() => {
      const item = (name) => ({ kind: 'file', type: '', getAsFileSystemHandle: () => new Promise(() => {}), webkitGetAsEntry: () => dirE(name, ['c.png']) });
      const at = performance.now();
      fakeDrop([item('First'), item('Second')]);
      return new Promise((res) => { const look = () => (lib.getState().folders.length === 4 ? res(performance.now() - at) : performance.now() - at > 4000 ? res(-1) : setTimeout(look, 40)); look(); });
    });
    need(both > 0 && both < 2500, 'guard: two guarded folders in one drop arrive together', both);
  },
  // the app's one button, at the foot of the folder column
  async action(p, need) {
    const head = await p.evaluate(async () => {
      document.getElementById('host').style.width = '1200px';
      make(); await add(sample());
      const h = $('.vk-ab__search').getBoundingClientRect().height;
      await lib.destroy();
      return h;
    });
    await p.evaluate(async () => {
      window.act = document.createElement('button'); act.type = 'button'; act.className = 'vk-btn'; act.textContent = 'Import 14 new files…';
      window.ran = 0; act.onclick = () => ran++;
      make({ action: act }); await add(sample());
      window.where = () => { const a = act.getBoundingClientRect(), col = $('.vk-ab__filters').getBoundingClientRect(), hint = $('.vk-ab__filters .vk-hint').getBoundingClientRect(), addb = $('.vk-ab__add').getBoundingClientRect();
        return { column: !!act.closest('.vk-ab__filters'), below: a.top >= hint.bottom - 1, inside: a.bottom <= col.bottom && a.right <= col.right, left: Math.abs(a.left - addb.left) < 1, hug: a.width < col.width - 40 }; };
    });
    const docked = await p.evaluate(() => where());
    need(docked.column && docked.below && docked.inside && docked.left && docked.hug, 'action: at the foot of the folder column, under the hint, on its left edge', JSON.stringify(docked));
    const now = await p.evaluate(() => $('.vk-ab__search').getBoundingClientRect().height);
    need(head < 40 && now <= head, 'action: the head of a 1,200px panel is no taller with it', head + ' / ' + now);
    await p.evaluate(async () => { for (let i = 1; i <= 8; i++) await add(dirH('Folder ' + i, [fileH('a.png')])); });
    const full = await p.evaluate(() => where());
    need(full.inside, 'action: stays in view with nine folders', JSON.stringify(full));
    await p.evaluate(() => lib.expand());
    await p.evaluate(() => act.focus());
    await p.keyboard.press('Enter'); await p.keyboard.press('Space');
    const wide = await p.evaluate(() => [act.getClientRects().length, ran, where().column]);
    need(wide[0] === 1 && wide[1] === 2 && wide[2], 'action: still there expanded, and it works from the keyboard', JSON.stringify(wide));
    const hid = await p.evaluate(() => { act.hidden = true; const out = [act.getClientRects().length, act.parentElement.getClientRects().length]; act.hidden = false; lib.collapse(); return out; });
    need(hid[0] === 0 && hid[1] === 0, 'action: the app can hide it, and it leaves no gap', JSON.stringify(hid));
  },
  async frame(p, need) {
    await p.evaluate(async () => { make(); await lib.ready; });
    need(await until(p, () => $('.vk-empty__title')?.textContent === 'No folders yet') && await p.evaluate(() => $('.vk-ab__grid .vk-ab__msg .vk-empty .vk-btn')?.textContent === 'Add folder…'), 'panel: no folders yet, with Add folder');
    need(await p.evaluate(() => $('.vk-ab__filters .vk-sec-head').textContent === 'My folders' && $('.vk-hint').textContent === 'Files stay where they are. Nothing is copied or uploaded.'), 'panel: the head and the hint');
    const box = await p.evaluate(() => [lib.el.getBoundingClientRect().height, $('.vk-ab__filters').getBoundingClientRect().width, lib.el.classList.contains('vk-ab--compact'), lib.el.getAttribute('aria-label')]);
    need(box[0] === 348 && box[1] === 272 && box[2] && box[3] === 'Folders', 'panel: compact, 348px high with a 272px folder column', box);
    await p.evaluate(() => { next = sample(); $('.vk-ab__add').click(); });
    await until(p, () => tiles().length === 39 && $('.vk-ab__sum').textContent === '39 images');
    need(await p.evaluate(() => modes.join() === 'read' && tiles().length === 39), 'panel: Add folder reads the picked folder, read only');
    need(await p.evaluate(() => $('.vk-ab__search .vk-sec-head').textContent === 'Field recordings' && $('.vk-ab__sum').textContent === '39 images' && !$$('.vk-ab__search button').some((b) => b.textContent === 'Stop')), 'panel: the head names the folder and its count, no Stop once read');
    const row = await p.evaluate(() => { const r = $('.vk-ab__filters .vk-row'), f = r.querySelector('.vk-ab__folder'), x = r.querySelector('.vk-row__ctl'); return [r.classList.contains('is-selected'), f.querySelector('.vk-row__label').textContent, f.querySelector('.vk-row__note').textContent, f.dataset.tip, f.dataset.tipDesc, x.getAttribute('aria-label'), x.dataset.tipDesc, !!x.querySelector('svg')]; });
    need(JSON.stringify(row) === JSON.stringify([true, 'Field recordings', '39', 'Field recordings', '39 images', 'Remove Field recordings from the list', 'The files stay where they are.', true]), 'panel: the folder row, its count, tip and remove button', JSON.stringify(row));
    const groups = await p.evaluate(() => $$('.vk-ab__grid > .vk-tilegrid').map((g) => [g.getAttribute('role'), g.getAttribute('aria-labelledby') && document.getElementById(g.getAttribute('aria-labelledby'))?.textContent, g.previousElementSibling?.className || '', g.children.length]));
    need(JSON.stringify(groups) === JSON.stringify([[null, null, '', 30], ['group', 'Night', 'vk-ab__group', 6], ['group', 'Sea / Day 2', 'vk-ab__group', 3]]), 'panel: sub folder grids are labelled groups', JSON.stringify(groups));
    const t = await p.evaluate(() => { const e = tiles()[0]; return [e.tagName, e.className, e.getAttribute('aria-label'), e.dataset.tip, /^\d+ (B|KB)$/.test(e.dataset.tipDesc), e.querySelector('.vk-thumb__label').textContent, e.querySelector('.vk-thumb__chk').getAttribute('aria-hidden'), e.draggable]; });
    need(JSON.stringify(t) === JSON.stringify(['BUTTON', 'vk-thumb vk-thumb--card vk-thumb--sq vk-thumb--true-colour', 'frame 0000.png', 'frame 0000.png', true, 'frame 0000.png', 'true', true]), 'panel: the tile markup', JSON.stringify(t));
    need(await p.evaluate(() => $('.vk-ab__grid').getAttribute('role') === 'listbox' && $('.vk-ab__grid').getAttribute('aria-label') === 'Files in Field recordings'), 'panel: the grid is a listbox named for the folder');
    const heights = await p.evaluate(() => [$('.vk-ab__search').getBoundingClientRect().height, $$('.vk-ab__search button').map((b) => b.textContent)]);
    need(heights[0] < 40 && heights[1].join() === 'Expand,Hide folders', 'panel: Search, size, Expand and Hide folders on one head line', JSON.stringify(heights));
    const tall = await p.evaluate(() => $$('.vk-ab__search > button, .vk-ab__search > input, .vk-ab__search > .vk-scrub').map((e) => e.getBoundingClientRect().height));
    need(tall.length === 4 && tall.every((h) => h === tall[0]), 'panel: the head controls are one height', tall);
    await p.evaluate(() => add(dirH('Empty box', [fileH('notes.txt')])));
    need(await until(p, () => $('.vk-ab__grid .vk-empty__title')?.textContent === 'No images in Empty box') && await p.evaluate(() => !tiles().length && $('.vk-ab__grid .vk-empty .vk-btn')?.textContent === 'Add folder…' && $('.vk-ab__sum').textContent === '0 images'), 'panel: a folder with nothing to show says so');
    await p.evaluate(async () => { await lib.destroy(); make({ walk: { maxFiles: 3 } }); await add(dirH('Big', many(5))); });
    need(await until(p, () => $('.vk-ab__sum').textContent === 'First 3 images'), 'panel: a capped folder says it is the first lot', await p.evaluate(() => $('.vk-ab__sum').textContent));
  },

  async keys(p, need) {
    await p.evaluate(async () => { make(); await add(sample()); $('.vk-ab__q').focus(); });
    await frame(p);
    need(await p.evaluate(() => tiles().filter((t) => t.tabIndex === 0).length === 1 && $('.vk-ab__grid').tabIndex === -1), 'keys: the grid is one tab stop', await p.evaluate(() => tiles().filter((t) => t.tabIndex === 0).length));
    const stops = [];
    for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); stops.push(await p.evaluate(() => document.activeElement.getAttribute('role') || document.activeElement.textContent)); }
    need(stops.filter((s) => s === 'option').length === 1, 'keys: Tab goes through the grid in one step', stops.join('|'));
    const at = () => p.evaluate(() => { const t = tiles(), i = t.indexOf(document.activeElement); const r = document.activeElement.getBoundingClientRect(); return { i, x: Math.round(r.x), y: Math.round(r.y), stop: document.activeElement.tabIndex, stops: t.filter((e) => e.tabIndex === 0).length }; });
    await p.evaluate(() => tiles()[0].focus());
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
    const a = await at();
    await p.keyboard.press('ArrowLeft'); const b = await at();
    await p.keyboard.press('ArrowDown'); const c = await at();
    await p.keyboard.press('ArrowUp'); const d = await at();
    need(a.i === 2 && b.i === 1 && c.i > b.i && c.x === b.x && c.y > b.y && d.i === 1 && c.stop === 0 && c.stops === 1, 'keys: arrows move across and by row, the tab stop with them', JSON.stringify([a, b, c, d]));
    await p.keyboard.press('End'); const e = await at(); await p.keyboard.press('ArrowUp'); const f = await at(); await p.keyboard.press('Home'); const g = await at();
    need(e.i === 38 && f.i >= 30 && f.i < 36 && g.i === 0, 'keys: Home, End, and Up across a sub folder label', JSON.stringify([e, f, g]));
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter');
    need(await p.evaluate(() => JSON.stringify(picks) === JSON.stringify([['frame 0001.png', false, false, false]])), 'keys: Enter picks, once', await p.evaluate(() => JSON.stringify(picks)));
    await p.keyboard.press('Shift+Enter');
    need(await p.evaluate(() => picks.length === 2 && picks[1][1] === true), 'keys: Shift+Enter is the Shift pick', await p.evaluate(() => JSON.stringify(picks)));
    need(await p.evaluate(() => tiles()[1].classList.contains('is-selected') && tiles()[1].getAttribute('aria-selected') === 'true' && tiles().filter((t) => t.classList.contains('is-selected')).length === 1), 'keys: the picked tile is marked');
    await p.evaluate(() => { picks.length = 0; });
    await p.locator('[role="option"]').nth(3).click({ modifiers: ['Control'] });
    await p.locator('[role="option"]').nth(4).click({ modifiers: ['Shift'] });
    await p.locator('[role="option"]').nth(5).dblclick();
    need(await p.evaluate(() => JSON.stringify(picks.map((x) => x.slice(1))) === JSON.stringify([[false, false, true], [true, false, false], [false, false, false]])), 'keys: a click picks with its modifiers, a double click once', await p.evaluate(() => JSON.stringify(picks)));
    // what reaches the app
    await p.evaluate(() => { keys.length = 0; tiles()[0].focus(); });
    for (const k of ['Delete', 'Backspace', 'ArrowDown', 'ArrowRight', 'Home', 'End', 'Space', 'Enter', 'Shift+Enter']) await p.keyboard.press(k);
    need(await p.evaluate(() => keys.filter((k) => k !== 'Shift').length === 0), 'keys: the grid keeps the keys it uses', await p.evaluate(() => keys.join()));
    await p.evaluate(() => { keys.length = 0; });
    await p.keyboard.press('g'); await p.keyboard.press('1');
    need(await p.evaluate(() => keys.join() === 'g,1'), 'keys: the app letter shortcuts still work from the grid', await p.evaluate(() => keys.join()));
    await p.keyboard.press('Control+z');
    need(await p.evaluate(() => keys.includes('Ctrl+z')), 'keys: Undo still reaches the app from the grid');
    await p.evaluate(() => { $('.vk-ab__q').focus(); keys.length = 0; });
    for (const k of ['g', 'r', 'Delete', 'Backspace', 'Space', 'ArrowLeft', 'Control+z', 'Control+a', 'Control+v']) await p.keyboard.press(k);
    need(await p.evaluate(() => !keys.filter((k) => k !== 'Control').length), 'keys: nothing typed in Search reaches the app', await p.evaluate(() => keys.join()));
    await p.keyboard.press('Control+Shift+L');
    need(await p.evaluate(() => keys.some((k) => /l$/i.test(k))), 'keys: the Library key still reaches the app');
    await p.evaluate(() => { keys.length = 0; $('.vk-ab__q').value = ''; $('.vk-ab__q').dispatchEvent(new Event('input')); tiles()[2].focus(); });
    await p.keyboard.press('Escape');
    need(await p.evaluate(() => lib.el.hidden && getComputedStyle(lib.el).display === 'none' && toggles.join() === 'false' && !keys.includes('Escape') && lib.getState().open === false), 'keys: Esc hides the panel');
    await p.evaluate(() => { document.getElementById('opener').focus(); lib.open({ focus: true }); });
    need(await p.evaluate(() => !lib.el.hidden && document.activeElement === tiles()[2]), 'keys: opening again lands on the same tile');
  },

  async search(p, need) {
    await p.evaluate(async () => { make(); await add(sample()); });
    const q = (v) => p.locator('.vk-ab__q').fill(v);
    await q('SKY 0003');
    need(await p.evaluate(() => tiles().map((t) => t.getAttribute('aria-label')).join() === 'night sky 0003.png' && $$('.vk-ab__group').length === 1 && $('.vk-ab__sum').textContent === '39 images'), 'search: every word must match, whatever the case', await p.evaluate(() => tiles().length));
    await q('zebra');
    need(await p.evaluate(() => $('.vk-ab__grid .vk-empty__title').textContent === 'No names match.' && !tiles().length && !$('.vk-ab__grid').hasAttribute('role')), 'search: No names match');
    await q('wave');
    await p.locator('.vk-ab__q').press('ArrowDown');
    need(await p.evaluate(() => document.activeElement === tiles()[0] && tiles().length === 3), 'search: Down goes from Search to the files');
    await p.evaluate(() => { lib.close(); lib.open(); });
    need(await p.evaluate(() => $('.vk-ab__q').value === 'wave' && tiles().length === 3), 'search: what was typed is kept when the panel is hidden');
    await q('');
    need(await p.evaluate(() => tiles().length === 39 && tiles().filter((t) => t.tabIndex === 0).length === 1), 'search: clearing brings everything back');
  },

  async size(p, need) {
    await p.evaluate(async () => { make(); await add(sample()); });
    const now = () => p.evaluate(() => { const s = $('.vk-ab__size'); return [+s.getAttribute('aria-valuenow'), s.querySelector('.vk-scrub__val').textContent, $('.vk-ab__grid').style.getPropertyValue('--tile-min'), Math.round(tiles()[0].getBoundingClientRect().width), lib.getState().size]; });
    const a = await now();
    need(a[0] === 112 && a[1] === '112 px' && a[2] === '112px' && a[3] >= 112 && a[4] === 112, 'size: default 112, sets --tile-min', a);
    const s = p.locator('.vk-ab__size');
    await s.press('ArrowRight'); const b = await now();
    await s.press('Shift+ArrowRight'); const c = await now();
    await s.press('End'); const d = await now();
    await s.press('ArrowRight'); const e = await now();
    await s.press('Home'); const f = await now();
    await s.press('Delete'); const g = await now();
    need(b[0] === 113 && c[0] === 121 && d[0] === 160 && e[0] === 160 && f[0] === 80 && g[0] === 112, 'size: arrows, Shift, Home, End, reset', [b[0], c[0], d[0], e[0], f[0], g[0]]);
    need(d[3] >= 160 && d[3] > f[3], 'size: the tiles follow it', [d[3], f[3]]);
    const r = await s.boundingBox();
    await p.mouse.move(r.x + r.width * 0.25, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + r.width * 0.75, r.y + r.height / 2); await p.mouse.up();
    const h = await now();
    await p.keyboard.down('Shift'); await p.mouse.move(r.x + 5, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + 5 + r.width * 0.5, r.y + r.height / 2); await p.mouse.up(); await p.keyboard.up('Shift');
    const i = await now();
    need(h[0] === 140 && i[0] === 144, 'size: dragged; with Shift a tenth as far, from where it is', [h[0], i[0]]);
    await s.dblclick();
    need((await now())[0] === 112, 'size: double click resets');
  },

  async states(p, need) {
    await p.evaluate(async () => {
      window.asks = dirH('Asks', [fileH('a.png'), fileH('b.png')], { perm: 'prompt' });
      window.no = dirH('No', [fileH('c.png')], { perm: 'prompt', grant: 'denied' });
      window.lost = dirH('Lost', [], { gone: true });
      make({ store: memStore([asks, no, lost]) }); await lib.idle();
    });
    const notes = () => p.evaluate(() => $$('.vk-ab__filters .vk-row__note').map((n) => n.textContent));
    const msg = () => p.evaluate(() => [$('.vk-ab__grid .vk-empty__title')?.textContent, $('.vk-ab__grid .vk-empty__body')?.textContent, $('.vk-ab__grid .vk-empty .vk-btn')?.textContent]);
    need((await notes()).join() === 'needs OK,needs OK,not found' && await p.evaluate(() => asks.asked + no.asked === 0), 'states: needs OK and not found, nothing asked by itself', await notes());
    need(JSON.stringify(await msg()) === JSON.stringify(['Asks needs your OK', 'Your browser asks again before it reads this folder.', 'Allow…']), 'states: the needs OK message', await msg());
    need(await p.evaluate(() => $('.vk-ab__folder').dataset.tipDesc === 'Click, then Allow, to read it again.'), 'states: the row says what to do');
    await p.locator('.vk-ab__grid .vk-empty .vk-btn').click();
    await until(p, () => tiles().length === 2);
    need(await p.evaluate(() => tiles().length === 2 && asks.asked === 1 && $$('.vk-row__note')[0].textContent === '2'), 'states: Allow reads the folder');
    await p.locator('.vk-ab__folder').nth(1).click();
    await p.locator('.vk-ab__grid .vk-empty .vk-btn').click();
    await until(p, () => $$('.vk-row__note')[1].textContent === 'not allowed');
    need((await notes())[1] === 'not allowed' && (await msg())[2] === 'Allow…', 'states: not allowed', await notes());
    need(JSON.stringify(await msg()) === JSON.stringify(['No is not allowed', 'Your browser said no. If it did not ask, allow file access for this site in its settings.', 'Allow…']), 'states: a refused folder says so', await msg());
    await p.locator('.vk-ab__folder').nth(2).click();
    await until(p, () => $('.vk-ab__grid .vk-empty__title')?.textContent === 'Lost was not found.');
    need(JSON.stringify(await msg()) === JSON.stringify(['Lost was not found.', 'It may have been moved or renamed.', null]) || JSON.stringify(await msg()) === JSON.stringify(['Lost was not found.', 'It may have been moved or renamed.', undefined]), 'states: not found', await msg());
    need(await p.evaluate(() => $$('.vk-row')[2].classList.contains('is-selected') && $$('.vk-ab__folder')[2].dataset.tipDesc === 'Moved or renamed? Remove it and add it again.'), 'states: the missing folder is selected and says what to do');
    // reading, and Stop
    await p.evaluate(() => { window.g = gate(5); next = dirH('Slow', many(40), { gate: g }); lib.addFolder(); });
    await until(p, () => $('.vk-ab__sum').textContent === 'Reading… 5 files' && tiles().length === 5);
    need(await p.evaluate(() => $('.vk-ab__sum').textContent === 'Reading… 5 files' && $$('.vk-row__note')[3].textContent === 'reading…' && $$('.vk-ab__search button')[0].textContent === 'Stop' && tiles().length === 5), 'states: reading shows the count so far and Stop', await p.evaluate(() => [$('.vk-ab__sum').textContent, tiles().length]));
    await p.locator('.vk-ab__search button', { hasText: 'Stop' }).click();
    await p.evaluate(async () => { g.open(); await lib.idle(); });
    need(await p.evaluate(() => $('.vk-ab__sum').textContent === 'First 5 images' && tiles().length === 5 && !$$('.vk-ab__search button').some((b) => b.textContent === 'Stop') && lib.entries({ folderId: lib.getState().selected }).length === 5 && document.activeElement.getAttribute('role') === 'option'), 'states: Stop keeps what was found');
    // remove
    await p.locator('.vk-row__ctl').nth(1).focus();
    await p.keyboard.press('Enter');
    need(await p.evaluate(() => $$('.vk-row__label').map((e) => e.textContent).join() === 'Asks,Lost,Slow' && document.activeElement === $$('.vk-ab__folder')[1]), 'states: Remove takes the folder off the list, focus to the next', await p.evaluate(() => $$('.vk-row__label').map((e) => e.textContent).join()));
    await p.evaluate(async () => {
      await lib.destroy(); window.g2 = gate(0);
      make({ store: memStore([dirH('First', many(3), { gate: g2 }), dirH('Waiting', many(20))]) }); await lib.ready;
      const w = lib.getState().folders[1]; lib.stop(w.id); lib.select(w.id); g2.open(); await lib.idle();
    });
    need(JSON.stringify(await msg()) === JSON.stringify(['Stopped before anything was found.', undefined, 'Read folder']) || JSON.stringify(await msg()) === JSON.stringify(['Stopped before anything was found.', null, 'Read folder']), 'states: stopped while waiting does not say the folder is empty', await msg());
    await p.locator('.vk-ab__grid .vk-empty .vk-btn').click();
    need(await until(p, () => tiles().length === 20 && $('.vk-ab__sum').textContent === '20 images') && await p.evaluate(() => document.activeElement === $$('.vk-ab__folder')[1]), 'states: Read folder reads the stopped folder', await p.evaluate(() => tiles().length));
  },

  async fallback(p, need) {
    await p.evaluate(async () => {
      make({ picker: null }); await lib.ready;
      const input = $('input[type="file"]');
      window.clicked = 0;
      input.click = () => { clicked++; };
      window.give = (paths) => {
        const files = paths.map((path) => { const f = new File([PIC], path.split('/').pop(), { type: 'image/png', lastModified: 1 }); Object.defineProperty(f, 'webkitRelativePath', { value: path }); return f; });
        Object.defineProperty(input, 'files', { configurable: true, get: () => files });
        input.dispatchEvent(new Event('change'));
      };
    });
    need(await p.evaluate(() => $('.vk-hint').textContent === 'Files stay where they are. Nothing is copied or uploaded. This browser forgets your folders when you leave; Chrome and Edge remember them.'), 'fallback: the hint says the browser forgets');
    await p.evaluate(async () => { const input = window.lib; await input.destroy(); make({ picker: null, hint: 'A project keeps its own copy.' }); await lib.ready; });
    need(await p.evaluate(() => $('.vk-hint').textContent === 'A project keeps its own copy. This browser forgets your folders when you leave; Chrome and Edge remember them.'), 'fallback: an app\'s own hint shows, the browser note after it');
    await p.evaluate(async () => { await lib.destroy(); make({ picker: null }); await lib.ready; const input = $('input[type="file"]'); input.click = () => { clicked++; }; window.give = (paths) => { const files = paths.map((path) => { const f = new File([PIC], path.split('/').pop(), { type: 'image/png', lastModified: 1 }); Object.defineProperty(f, 'webkitRelativePath', { value: path }); return f; }); Object.defineProperty(input, 'files', { configurable: true, get: () => files }); input.dispatchEvent(new Event('change')); }; });
    need(await p.evaluate(() => { const i = $('input[type="file"]'); return i.hasAttribute('webkitdirectory') && i.hidden && i.tabIndex === -1; }), 'fallback: a hidden whole-folder input');
    await p.locator('.vk-ab__add').click();
    await p.evaluate(() => give(['Shoot/a.png', 'Shoot/b.png', 'Shoot/RAW/c.png']));
    await until(p, () => tiles().length === 3);
    need(await p.evaluate(() => clicked === 1 && tiles().length === 3 && lib.getState().folders[0].state === 'session-only' && $('.vk-row__note').textContent === '3' && $('.vk-ab__sum').textContent === '3 images'), 'fallback: session-only folder from the input');
    need(await until(p, () => $$('.vk-thumb__pic img').length === 3), 'fallback: its pictures show');
    await p.evaluate(() => {
      const file = (name) => ({ isFile: true, name, file: (res) => res(new File([PIC], name, { type: 'image/png', lastModified: 1 })) });
      const dir = (name, kids) => ({ isDirectory: true, name, createReader() { let done = false; return { readEntries: (res) => { res(done ? [] : kids); done = true; } }; } });
      window.dropDir = (name) => { const e = new Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'dataTransfer', { value: { types: ['Files'], items: [{ kind: 'file', webkitGetAsEntry: () => dir(name, [file(name + '.png')]) }] } }); lib.el.dispatchEvent(e); };
    });
    for (const [i, name] of ['Alpha', 'Bravo'].entries()) {
      await p.evaluate((n) => dropDir(n), name);
      await until(p, (n) => lib.getState().folders.length === n && lib.getState().folders[n - 1].state === 'session-only', i + 2);
    }
    await p.evaluate(() => dropDir('Bravo'));
    await p.waitForTimeout(250);
    const again = await p.evaluate(async () => { await lib.idle(); const s = lib.getState(); return [s.folders.map((f) => f.name).join(), s.folders.find((f) => f.id === s.selected)?.name]; });
    need(again[0] === 'Shoot,Alpha,Bravo' && again[1] === 'Bravo', 'fallback: a folder dropped again stays the one shown', again);
  },

  async persist(p, need, src) {
    const setup = () => {
      window.decodes = 0;
      window.real = () => make({ dbName: 'fl-persist', store: undefined, thumb: { thumbnailer: async () => { decodes++; return png(40, 40); } } });
      window.count = () => new Promise((res) => { const r = indexedDB.open('fl-persist'); r.onsuccess = () => { const d = r.result, t = d.transaction(['folders', 'thumbs', 'thumbMeta']), out = []; for (const s of ['folders', 'thumbs', 'thumbMeta']) { const q = t.objectStore(s).count(); q.onsuccess = () => out.push(q.result); } t.oncomplete = () => { d.close(); res(out); }; }; });
    };
    await p.evaluate(setup);
    await p.evaluate(async () => {
      const root = await navigator.storage.getDirectory();
      for await (const [n] of root.entries()) await root.removeEntry(n, { recursive: true });
      const dir = await root.getDirectoryHandle('Kept', { create: true }), sub = await dir.getDirectoryHandle('Inner', { create: true });
      for (const [d, n, hue] of [[dir, 'one.png', 10], [dir, 'two.png', 90], [sub, 'three.png', 200]]) { const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(await png(80, 80, hue)); await w.close(); }
      await new Promise((r) => { const q = indexedDB.deleteDatabase('fl-persist'); q.onsuccess = q.onerror = q.onblocked = r; });
      real(); await add(dir);
    });
    await until(p, () => $$('.vk-thumb__pic img').length === 3);
    await p.evaluate(async () => { await lib.idle(); await lib.destroy(); });
    await p.reload();
    await p.evaluate(`${KIT}(${JSON.stringify(b64(src))})`);
    await p.evaluate(setup);
    await p.evaluate(async () => { real(); await lib.idle(); });
    await until(p, () => $$('.vk-thumb__pic img').length === 3);
    need(await p.evaluate(() => tiles().length === 3 && lib.getState().folders[0].state === 'ready' && lib.getState().folders[0].name === 'Kept' && lib.getState().folders.length === 1), 'persist: the folder is kept across a reload and read again', await p.evaluate(() => JSON.stringify(lib.getState().folders)));
    need(await p.evaluate(() => $$('.vk-thumb__pic img').length === 3 && decodes === 0), 'persist: its pictures come from the cache', await p.evaluate(() => decodes));
    need((await p.evaluate(() => count())).join() === '1,3,3', 'persist: one handle and three thumbnails in the database', await p.evaluate(() => count()));
    await p.locator('.vk-row__ctl').click();
    await p.evaluate(() => lib.idle());
    need(await until(p, async () => (await count()).join() === '0,0,0') && await p.evaluate(() => $('.vk-empty__title').textContent === 'No folders yet'), 'persist: Remove takes the handle and thumbnails out of the database', await p.evaluate(() => count()));
    need(await p.evaluate(async () => { const root = await navigator.storage.getDirectory(); return !!(await (await (await root.getDirectoryHandle('Kept')).getFileHandle('one.png')).getFile()).size; }), 'persist: the files stay where they are');
  },

  async thumbs(p, need) {
    await p.evaluate(async () => {
      window.running = 0; window.most = 0; window.decodes = 0; window.hold = gate(0);
      make({ thumb: { thumbnailer: async () => { decodes++; most = Math.max(most, ++running); await hold.wait; running--; return png(40, 40); } } });
      await add(dirH('Big', many(3000)));
    });
    await frame(p, 4);
    need(await p.evaluate(() => tiles().length === 400 && tiles().every((t) => t.querySelector('.vk-thumb__pic.is-empty') && !t.querySelector('img'))), 'thumbs: waiting tiles are .is-empty with no img');
    await p.waitForTimeout(150);
    need(await p.evaluate(() => most === 4 && decodes === 4), 'thumbs: four at once', await p.evaluate(() => [most, decodes]));
    await p.evaluate(() => hold.open());
    await until(p, () => $$('.vk-thumb__pic img').length > 10);
    await settled(p);
    const first = await p.evaluate(() => [decodes, $$('.vk-thumb__pic img').length, urls.made - urls.gone]);
    need(first[1] > 10 && first[0] < 120 && first[1] < 120, 'thumbs: only what is near the view is decoded', first);
    await p.evaluate(() => { $('.vk-ab__grid').scrollTop = 3000; });
    await p.waitForTimeout(100);
    await settled(p);
    const later = await p.evaluate(() => [decodes, $$('.vk-thumb__pic img').length, urls.made - urls.gone, !tiles()[0].querySelector('img') && !!tiles()[0].querySelector('.is-empty')]);
    need(later[0] > first[0] && later[1] < 120 && later[2] === later[1] && later[3], 'thumbs: off-screen pictures are let go', later);
    await p.evaluate(() => { const g = $('.vk-ab__grid'); g.scrollTop = g.scrollHeight; });
    need(await until(p, () => tiles().length >= 800), 'thumbs: more tiles as the end comes near', await p.evaluate(() => tiles().length));
    await p.evaluate(() => tiles()[0].focus());
    await p.keyboard.press('End');
    need(await p.evaluate(() => tiles().length === 3000 && document.activeElement.getAttribute('aria-label') === 'p2999.png'), 'thumbs: End reaches the last file of three thousand');
  },

  async paging(p, need) {
    await p.evaluate(async () => { make(); await add(dirH('Deep', [...many(390), dirH('B', many(30, 'b')), dirH('C', many(500, 'c'))])); tiles()[0].focus(); });
    await p.keyboard.press('End');
    await p.evaluate(async () => {
      tiles().at(-1).click();
      const deep = lib.getState().selected;
      await add(dirH('Other', [fileH('o.png')])); lib.select(deep);
      window.firstBox = $('.vk-tilegrid');
    });
    for (const n of [800, 920]) {
      await p.evaluate(() => { const g = $('.vk-ab__grid'); g.scrollTop = g.scrollHeight; });
      await until(p, (k) => tiles().length >= k, n);
    }
    need(await p.evaluate(() => tiles().length === 920 && $('.vk-tilegrid') === firstBox), 'paging: only the new tiles are added', await p.evaluate(() => tiles().length));
    const shape = await p.evaluate(() => {
      const boxes = $$('.vk-ab__grid > .vk-tilegrid'), ids = $$('.vk-ab__grid > .vk-ab__group').map((e) => e.id), names = tiles().map((t) => t.getAttribute('aria-label'));
      return [boxes.map((b) => b.children.length), boxes.map((b) => (b.getAttribute('aria-labelledby') ? document.getElementById(b.getAttribute('aria-labelledby')).textContent : '')), new Set(ids).size === ids.length, new Set(names).size, tiles().filter((t) => t.tabIndex === 0).length];
    });
    need(JSON.stringify(shape) === JSON.stringify([[390, 30, 500], ['', 'B', 'C'], true, 920, 1]), 'paging: every file once, in its group, one tab stop', JSON.stringify(shape));
    const ticked = await p.evaluate(() => tiles().filter((t) => t.classList.contains('is-selected') && t.getAttribute('aria-selected') === 'true').map((t) => t.getAttribute('aria-label')));
    need(ticked.join() === 'c0499.png', 'paging: the picked file keeps its tick', ticked);
  },

  async decode(p, need) {
    await p.evaluate(async () => { make(); await add(dirH('Real', [fileH('wide.png', await png(900, 300)), fileH('tall.png', await png(200, 800)), fileH('broken.png', new Blob(['not a picture']))])); });
    await until(p, () => $$('.vk-thumb__pic img').filter((i) => i.complete && i.naturalWidth).length === 2);
    await p.waitForTimeout(150);
    const sizes = await p.evaluate(() => Object.fromEntries(tiles().map((t) => { const i = t.querySelector('img'); return [t.getAttribute('aria-label'), i ? [i.naturalWidth, i.naturalHeight, getComputedStyle(i).objectFit] : null]; })));
    need(/^160,5[34],contain$/.test(sizes['wide.png']?.join()) && sizes['tall.png']?.join() === '40,160,contain', 'decode: a real picture, shrunk to 160 and shown whole', JSON.stringify(sizes));
    need(sizes['broken.png'] === null && await p.evaluate(() => !!tiles()[0].querySelector('.vk-thumb__pic.is-empty')), 'decode: a file that cannot be read keeps its placeholder');
  },

  async drag(p, need) {
    await p.evaluate(async () => {
      make(); await add(sample());
      window.dt = new DataTransfer(); dt.items.add(new File([], 'A folder'));                  // a folder has no type
      window.loose = new DataTransfer(); loose.items.add(new File([PIC], 'loose.png', { type: 'image/png' }));
      window.fire = (type, target, data, extra = {}) => { const e = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data, ...extra }); target.dispatchEvent(e); return e; };
      window.fakeDrop = (items) => { const e = new Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'dataTransfer', { value: { types: ['Files'], items } }); tiles()[0].dispatchEvent(e); return e; };
    });
    const over = await p.evaluate(() => {
      const t = tiles()[0], r = t.getBoundingClientRect();
      fire('dragenter', t, dt);
      const e = fire('dragover', $('.vk-ab__filters'), dt, { clientX: r.x + 5, clientY: r.y + 5 });
      const z = $('.vk-ab__main > .vk-drop.is-over');
      return [e.defaultPrevented, !!z, z && z.getBoundingClientRect().height > 200, getComputedStyle($('.vk-ab__grid')).display, appDrops.length];
    });
    need(over[0] && over[1] && over[2] && over[3] === 'none', 'drop: .vk-drop.is-over while a folder is over the panel', JSON.stringify(over));
    need(over[4] === 0, 'drop: the app does not see the drag over the panel', over[4]);
    need(await p.evaluate(() => { const l = $('.vk-drop > .vk-drop__label'), z = $('.vk-drop'); if (!l) return false; const a = l.getBoundingClientRect(), b = z.getBoundingClientRect(); return l.textContent === 'Drop a folder to add it' && a.height > 0 && Math.abs((a.left + a.right) - (b.left + b.right)) < 3; }), 'drop: the zone says what a drop does');
    need(await p.evaluate(() => { fire('dragleave', $('.vk-ab__main'), dt, { clientX: 0, clientY: 0 }); return !$('.vk-drop') && getComputedStyle($('.vk-ab__grid')).display !== 'none'; }), 'drop: leaving the panel takes the drop zone away');
    need(await p.evaluate(() => { const e = fire('dragover', tiles()[0], loose); return e.defaultPrevented && !$('.vk-drop') && loose.dropEffect !== 'copy' && appDrops.length === 0; }), 'drop: loose pictures get no drop zone');
    const dropped = await p.evaluate(() => { const e = fire('drop', tiles()[0], loose); return [e.defaultPrevented, appDrops.length, lib.getState().folders.length]; });
    need(dropped[0] && dropped[1] === 0 && dropped[2] === 1, 'drop: the app handler never runs; loose files are ignored', dropped);
    await p.evaluate(() => fakeDrop([{ kind: 'file', getAsFileSystemHandle: async () => dirH('By handle', [fileH('h.png')]), webkitGetAsEntry: () => null }]));
    await until(p, () => lib.getState().folders.length === 2 && tiles().length === 1);
    need(await p.evaluate(() => lib.getState().folders[1].name === 'By handle' && lib.getState().selected === lib.getState().folders[1].id && tiles().length === 1 && appDrops.length === 0), 'drop: a dropped folder is added and shown');
    await p.evaluate(() => {
      const file = (name) => ({ isFile: true, name, file: (res) => res(new File([PIC], name, { type: 'image/png' })) });
      const dir = (name, kids) => ({ isDirectory: true, name, createReader() { let done = false; return { readEntries: (res) => { res(done ? [] : kids); done = true; } }; } });
      fakeDrop([{ kind: 'file', webkitGetAsEntry: () => dir('By entry', [file('a.png'), dir('x', [dir('y', [dir('z', [file('deep.png')])])])]) }]);
    });
    await until(p, () => lib.getState().folders.length === 3 && tiles().length === 2);
    need(await p.evaluate(() => lib.getState().folders[2].state === 'session-only' && lib.getState().folders[2].count === 2), 'drop: a folder dropped without handles is walked to the bottom');
    const out = await p.evaluate(async () => {
      const t = tiles()[0];
      t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      const data = new DataTransfer();
      fire('dragstart', t, data);
      const got = [data.files.length, data.files[0]?.name, data.effectAllowed];
      const back = fire('drop', $('.vk-ab__main'), data);
      fire('dragover', $('.vk-ab__main'), data);
      return [...got, back.defaultPrevented, appDrops.length, !!$('.vk-drop'), lib.getState().folders.length];
    });
    need(out[0] === 1 && out[1] === 'a.png', 'drag: a tile carries its File', JSON.stringify(out));
    need(out[3] && out[4] === 0 && !out[5] && out[6] === 3, 'drag: a tile dropped back on the panel does nothing, and the app never sees it', JSON.stringify(out));
    // a real drag, by the mouse, from a tile onto the app's own drop target
    await p.evaluate(() => {
      window.hits = [];
      const c = document.getElementById('canvas');
      c.addEventListener('dragover', (e) => { if (lib.dragged(e.dataTransfer)) e.preventDefault(); });
      c.addEventListener('drop', (e) => { e.preventDefault(); const h = lib.dragged(e.dataTransfer); hits.push(h ? [h.entry.name, h.file.name, h.file.size > 0] : null); });
    });
    const from = await p.locator('[role="option"]').nth(1).boundingBox();
    await p.mouse.move(from.x + 40, from.y + 40); await p.mouse.down();
    await p.mouse.move(from.x + 60, from.y - 40, { steps: 4 }); await p.mouse.move(500, 200, { steps: 8 }); await p.mouse.up();
    await until(p, () => hits.length === 1);
    need(await p.evaluate(() => hits.length === 1 && hits[0]?.[0] === 'deep.png' && hits[0][1] === 'deep.png' && hits[0][2]), 'drag: a real drag gives the app the file through lib.dragged', await p.evaluate(() => JSON.stringify(hits)));
    need(await p.evaluate(() => lib.dragged(new DataTransfer()) === null && lib.dragged(loose) === null), 'drag: lib.dragged is nothing for any other drag');
    need(await p.evaluate(() => { const other = new DataTransfer(); other.setData('application/x-v3ktr-folder-entry', 'from/another-tab.png'); return lib.dragged(other) === null; }), 'drag: after a drag ends, a second tab\'s drag is not given the old file');
    const own = await p.evaluate(async () => {
      await lib.destroy();
      window.got = [];
      make({ onDragStart: (e, data, file) => { got.push([e.name, file?.name]); data.setData('text/plain', e.path); } });
      await add(dirH('Own', [fileH('mine.png')]));
      const data = new DataTransfer();
      fire('dragstart', tiles()[0], data);
      return [JSON.stringify(got), data.files.length, data.getData('text/plain')];
    });
    need(own[0] === '[["mine.png","mine.png"]]' && own[1] === 0 && own[2] === 'mine.png', 'drag: onDragStart fills the drag instead', own);
  },

  async expand(p, need) {
    await p.evaluate(async () => { window.exp = []; make({ onExpand: (x, el) => exp.push([x, el === lib.el]) }); await add(dirH('Long', many(200))); $('.vk-ab__q').value = 'p0'; $('.vk-ab__q').dispatchEvent(new Event('input')); $('.vk-ab__grid').scrollTop = 600; });
    const top = await p.evaluate(() => $('.vk-ab__grid').scrollTop);
    await p.locator('.vk-ab__search button', { hasText: 'Expand' }).click();
    const x = await p.evaluate(() => ({ compact: lib.el.classList.contains('vk-ab--compact'), parent: lib.el.parentElement.id, tab: $('.vk-ab__tabs [role="tab"]')?.textContent, buttons: $$('.vk-ab__tabs button, .vk-ab__search button').map((b) => b.textContent).join(), h: lib.el.getBoundingClientRect().height, stage: document.getElementById('stage').getBoundingClientRect().height, scroll: $('.vk-ab__grid').scrollTop, focus: document.activeElement.textContent, exp: JSON.stringify(exp), state: lib.getState().expanded }));
    need(!x.compact && x.parent === 'xl' && x.tab === 'Folders' && x.buttons === 'Collapse' && x.h === x.stage && x.focus === 'Collapse' && x.exp === '[[true,true]]' && x.state, 'expand: the same panel full size under a Folders tab', JSON.stringify(x));
    need(x.scroll > 0, 'expand: it stays near where it was', x.scroll);
    await p.evaluate(() => { keys.length = 0; });
    await p.keyboard.press('g');
    need(await p.evaluate(() => keys.length === 0), 'expand: letters typed in it do not reach the hidden app', await p.evaluate(() => keys.join()));
    // keys aimed under it
    await p.evaluate(() => { document.getElementById('canvas').focus(); keys.length = 0; });
    await p.keyboard.press('g'); await p.keyboard.press('Delete');
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press('r');
    need(await p.evaluate(() => keys.length === 0), 'expand: keys aimed under it are held', await p.evaluate(() => keys.join()));
    await p.evaluate(() => document.getElementById('opener').focus());
    await p.keyboard.press('t');
    need(await p.evaluate(() => keys.join() === 't'), 'expand: the top bar keeps its keys');
    await p.evaluate(() => { keys.length = 0; document.activeElement.blur(); });
    await p.keyboard.press('Escape');
    const y = await p.evaluate(() => ({ compact: lib.el.classList.contains('vk-ab--compact'), hidden: lib.el.hidden, parent: lib.el.parentElement.id, scroll: $('.vk-ab__grid').scrollTop, q: $('.vk-ab__q').value, tabs: !!$('.vk-ab__tabs'), buttons: $$('.vk-ab__search button').map((b) => b.textContent).join(), keys: keys.join() }));
    need(y.compact && !y.hidden && y.parent === 'host' && !y.tabs && y.buttons === 'Expand,Hide folders' && y.keys === '', 'expand: Esc collapses', JSON.stringify(y));
    need(y.q === 'p0' && Math.abs(y.scroll - top) < 2 && top === 600, 'expand: Collapse keeps scroll and search', [top, y.scroll, y.q]);
    await p.locator('.vk-ab__search button', { hasText: 'Expand' }).click();
    await p.locator('.vk-ab__tabs button').click();
    need(await p.evaluate(() => lib.el.classList.contains('vk-ab--compact') && document.activeElement.textContent === 'Expand'), 'expand: the Collapse button, focus back to Expand');
    await p.evaluate(() => { document.activeElement.blur(); keys.length = 0; });
    await p.keyboard.press('g');
    need(await p.evaluate(() => keys.join() === 'g'), 'expand: nothing is held once collapsed');
    await p.evaluate(() => document.getElementById('opener').focus());
    await p.evaluate(() => { lib.close(); toggles.length = 0; lib.open({ focus: true }); });
    await p.locator('.vk-ab__search button', { hasText: 'Hide folders' }).click();
    need(await p.evaluate(() => lib.el.hidden && toggles.join() === 'true,false' && document.activeElement.id === 'opener'), 'hide: Hide folders hides the panel, focus back to what opened it', await p.evaluate(() => [toggles.join(), document.activeElement.id]));
  },

  async destroy(p, need) {
    await p.evaluate(async () => {
      window.seenOff = 0;
      const off = IntersectionObserver.prototype.disconnect;
      IntersectionObserver.prototype.disconnect = function () { seenOff++; off.call(this); };
      window.fades = 0;
      make({ dbName: 'fl-destroy', store: undefined, fade: () => ({ destroy: () => fades++ }) });
      await add(dirH('Here', many(60)));
    });
    await until(p, () => $$('.vk-thumb__pic img').length > 5);
    await p.evaluate(() => { lib.expand(); window.g = gate(3); next = dirH('Slow', many(9), { gate: g }); lib.addFolder(); });
    await p.waitForTimeout(80);
    const r = await p.evaluate(async () => {
      const before = changes;
      await lib.destroy();
      await lib.destroy();
      g.open();
      await new Promise((res) => setTimeout(res, 400));
      const blocked = await new Promise((res) => { const q = indexedDB.deleteDatabase('fl-destroy'); q.onsuccess = () => res(false); q.onblocked = () => res(true); });
      return { host: document.getElementById('host').children.length, xl: document.getElementById('xl').children.length, urls: urls.made - urls.gone, made: urls.made, seenOff, fades, blocked, after: changes - before, imgs: document.querySelectorAll('img').length };
    });
    need(r.host === 0 && r.xl === 0 && r.imgs === 0 && r.made > 5 && r.urls === 0 && r.seenOff >= 1 && r.fades === 2 && !r.blocked && r.after === 0, 'destroy: nothing left behind', JSON.stringify(r));
    await p.evaluate(() => { document.activeElement.blur(); keys.length = 0; });
    await p.keyboard.press('g');
    need(await p.evaluate(() => keys.join() === 'g'), 'destroy: no key listener left');
  },
};

async function panelChecks(src, only) {
  const bad = [], seen = new Set();
  for (const [name, run] of Object.entries(SCENARIOS)) {
    if (only && name !== only) continue;
    const page = await panelPage(src);
    const need = (c, m, d) => { seen.add(m); if (!c) bad.push(`${m}${d === undefined ? '' : ` (${typeof d === 'string' ? d : JSON.stringify(d)})`}`); };
    try { await run(page, need, src); }
    catch (e) { bad.push(`${name}: threw ${e.message.split('\n')[0]}`); }
    if (page.errors.length) bad.push(`${name}: page error ${page.errors.join(' / ')}`);
    await page.close();
  }
  return { bad, seen };
}

// ---------------------------------------------------------------- planted breaks: [what is broken, from, to, the check that must go red, where]
const BREAKS = [
  ['the handle is waited for for ever', 'const h = await waits[i];', 'const h = await g.handle;', 'guard: a folder whose handle never answers', 'guard'],
  ['a this-visit folder passes for kept', 'FL_WORDS.visitSum(words) : words;', 'words : words;', 'guard: it says it is for this visit only', 'guard'],
  ['a slow handle is thrown away', 'if (g.handle) g.handle.then((late) => keepInstead(f.id, late));', '', 'guard: a handle that was only slow', 'guard'],
  ['a refused drop is silent', 'if (lost && !added && !dead) { refused = true;', 'if (false) { refused = true;', 'guard: a drop with nothing to read says so', 'guard'],
  ['a loose picture is called a refusal', 'else if (!g.type && !g.entry) lost = true;', 'else lost = true;', 'guard: a loose picture says nothing', 'guard'],
  ['one folder waits behind another', 'const h = await waits[i];', 'const h = g.handle && await soon(g.handle);', 'guard: two guarded folders in one drop', 'guard'],
  ['the message cannot be put away', 'if (fid === selected && !refused) return;', 'if (fid === selected) return;', 'guard: picking the folder shown', 'guard'],
  ['the app action is not placed', 'if (foot) foot.append(options.action);', '', 'action: at the foot of the folder column', 'action'],
  ['the action is back in the head', 'bar.append(title, sum, search, slider, expandBtn, hideBtn);', 'bar.append(title, sum, search, slider, ...(options.action ? [options.action] : []), expandBtn, hideBtn);', 'action: the head of a 1,200px panel', 'action'],
  ['the message outlives Hide', 'if (refused) { refused = false; draw(); }', '', 'guard: Hide puts the message away', 'guard'],
  ['an app cannot say it keeps a copy', 'const kept = options.hint || FL_WORDS.hint;', 'const kept = FL_WORDS.hint;', 'fallback: an app\'s own hint shows', 'fallback'],
  ['dot files are read', '/^(\\.|~\\$)|', '/^(~\\$)|', 'core: walk skips dot and system files', 'core'],
  ['no file cap', 'if (r.items.length >= maxFiles)', 'if (r.items.length >= maxFiles * 100)', 'core: maxFiles cap', 'core'],
  ['no depth cap', 'if (level > maxDepth) return;\n    for await', 'for await', 'core: maxDepth cap', 'core'],
  ['Stop drops what was found', 'r.stopped = true; r.state = rest(r);', 'r.items = []; r.stopped = true; r.state = rest(r);', 'core: Stop keeps found files', 'core'],
  ['asks on a new visit', 'const p = await flPermission(x.handle);', 'const p = await flPermission(x.handle, true);', 'core: needs OK without asking', 'core'],
  ['a refusal reads as needs OK', "r.state = p === 'denied' ? 'denied' : 'needs-ok'; r.rev++;", "r.state = 'needs-ok'; r.rev++;", 'core: not allowed', 'core'],
  ['a missing folder reads as empty', ": 'gone'; }", ': rest(r); }', 'core: not found', 'core'],
  ['write access asked', "const o = { mode: 'read' };", "const o = { mode: 'readwrite' };", 'core: read mode only', 'core'],
  ['forget keeps the thumbnails', 'else await drop(k);', "else await store.put('thumbMeta', k, m);", 'core: forget removes cached thumbnails', 'core'],
  ['forget keeps the handle', "await store.del('folders', id);", '', 'core: forget removes the handle', 'core'],
  ['the cache has no cap', 'if (total <= cap) return;', 'return;', 'core: cache cap', 'core'],
  ['only one batch of a dropped folder', 'for (;;) {\n      const batch', 'for (let once = 0; once < 1; once++) {\n      const batch', 'core: webkitGetAsEntry walks every level', 'core'],
  ['a re-picked folder is listed twice', 'last = mergeTwin(r);', 'last = r;', 'core: same folder picked again', 'core'],
  ['every tile is a tab stop', 't.el.tabIndex = t === at ? 0 : -1;', 't.el.tabIndex = 0;', 'keys: the grid is one tab stop', 'keys'],
  ['sub folder grids are not groups', "attrs(box, { role: 'group', 'aria-labelledby': label.id });", '', 'panel: sub folder grids are labelled groups', 'frame'],
  ['no drop zone look', "'vk-scroll vk-drop is-over'", "'vk-scroll vk-drop'", 'drop: .vk-drop.is-over', 'drag'],
  ['the drop reaches the app', 'e.preventDefault(); e.stopPropagation();\n    overOff();', 'e.preventDefault();\n    overOff();', 'drop: the app handler never runs', 'drag'],
  ['the drag carries no File', 'else if (file) dt.items.add(file);', '', 'drag: a tile carries its File', 'drag'],
  ['Search keys reach the app', 'if (!((e.ctrlKey || e.metaKey) && isLibraryKey(e))) e.stopPropagation();', '', 'keys: nothing typed in Search reaches the app', 'keys'],
  ['Shift+Enter loses Shift', 'shift: !!e.shiftKey', 'shift: false', 'keys: Shift+Enter is the Shift pick', 'keys'],
  ['Esc does nothing', 'e.stopPropagation(); back(); return; }', 'e.stopPropagation(); return; }', 'keys: Esc hides the panel', 'keys'],
  ['any word matches', '.filter(Boolean).every(', '.filter(Boolean).some(', 'search: every word must match', 'search'],
  ['the slider does not size the tiles', "grid.style.setProperty('--tile-min', tile + 'px');", '', 'size: default 112, sets --tile-min', 'size'],
  ['Collapse loses the scroll', 'grid.scrollTop = compactTop;\n    if (had) expandBtn', 'if (had) expandBtn', 'expand: Collapse keeps scroll', 'expand'],
  ['keys under the expanded panel get through', "doc.addEventListener('keydown', covered, true);", '', 'expand: keys aimed under it are held', 'expand'],
  ['the grid lets its arrows through', 'FL_OWN_KEYS.includes(e.key))) e.stopPropagation();', 'false)) e.stopPropagation();', 'keys: the grid keeps the keys it uses', 'keys'],
  ['letters reach the app from the expanded panel', '(expanded || FL_OWN_KEYS', '(FL_OWN_KEYS', 'expand: letters typed in it do not reach', 'expand'],
  ['a loose picture lights the drop zone', 'if (ours(e) || !mayBeFolder(e))', 'if (ours(e))', 'drop: loose pictures get no drop zone', 'drag'],
  ['the panel forgets what is being dragged', 'carried = { entry: t.entry, file };', '', 'drag: a real drag gives the app the file', 'drag'],
  ['an empty folder is a blank grid', "return plain(message((s.noun === 'image'", "return plain(null && message((s.noun === 'image'", 'panel: a folder with nothing to show', 'frame'],
  ['a capped folder passes for the whole one', ': (f.capped || f.stopped) && f.count ? FL_WORDS.capped', ': false ? FL_WORDS.capped', 'panel: a capped folder says', 'frame'],
  ['a small Hide button', "button('vk-btn vk-btn--ic')", "button('vk-btn vk-btn--sm vk-btn--ic')", 'panel: the head controls are one height', 'frame'],
  ['a wordless drop zone', "zone.append(make('span', 'vk-drop__label', FL_WORDS.drop));", '', 'drop: the zone says what a drop does', 'drag'],
  ['the last drag is remembered', "grid.addEventListener('dragend', () => { carried = null; });", '', 'drag: after a drag ends', 'drag'],
  ['a dropped-again folder loses the selection', 'onMerge: (from, to) => { if (selected === from) selected = to; }', 'onMerge: () => {}', 'fallback: a folder dropped again', 'fallback'],
  ['refused reads as needs your OK', 'message(FL_WORDS.noTitle(f.name), FL_WORDS.noBody,', 'message(FL_WORDS.okTitle(f.name), FL_WORDS.okBody,', 'states: a refused folder says so', 'states'],
  ['stopped while waiting reads as empty', 'if (f.stopped) return plain(', 'if (false) return plain(', 'states: stopped while waiting', 'states'],
  ['every lot rebuilds the grid', "if (!f || f.state === 'reading') { limit = want; draw(); return; }", 'if (f || !f) { limit = want; draw(); return; }', 'paging: only the new tiles', 'paging'],
  ['a later lot forgets the pick', "if (entry.id === picked) { t.el.classList.add('is-selected'); t.el.setAttribute('aria-selected', 'true'); }\n      tiles.set(", 'tiles.set(', 'paging: the picked file keeps its tick', 'paging'],
  ['no limit on decoding', 'active < concurrency', 'active < 999', 'thumbs: four at once', 'thumbs'],
  ['everything is decoded', 't.visible = x.isIntersecting;', 't.visible = true;', 'thumbs: only what is near the view', 'thumbs'],
  ['off-screen pictures are kept', 'if (!t.visible) { if (!zone) release(t); continue; }', 'if (!t.visible) continue;', 'thumbs: off-screen pictures are let go', 'thumbs'],
  ['destroy keeps the pictures', 'dropAll();\n      for (const f of fades)', 'for (const f of fades)', 'destroy: nothing left behind', 'destroy'],
  ['destroy keeps the key listener', "doc.removeEventListener('keydown', covered, true);\n      seen.disconnect();", 'seen.disconnect();', 'destroy: no key listener left', 'destroy'],
];

// the specimen demo (specimen/folder-library.html), at 1920 x 1080; with a folder named on the command line, its pictures are saved there
async function demoChecks() {
  const bad = [];
  const need = (c, m, d) => { if (!c) bad.push(m + (d === undefined ? '' : ` (${JSON.stringify(d)})`)); };
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await ctx.route('https://repo.test/**', (route) => {
    const path = ROOT + decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    if (!existsSync(path)) return route.fulfill({ status: 404, body: '' });
    const type = { html: 'text/html; charset=utf-8', css: 'text/css', woff2: 'font/woff2' }[path.split('.').pop()] || 'application/octet-stream';
    return route.fulfill({ status: 200, contentType: type, body: readFileSync(path) });
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const shot = async (name) => { if (!SHOTS) return; mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
  const painted = () => until(p, () => document.querySelectorAll('.vk-thumb__pic img').length >= 12 && [...document.querySelectorAll('.vk-thumb__pic img')].every((i) => i.complete));
  await p.goto('https://repo.test/specimen/folder-library.html');
  need(await painted(), 'demo: folders and pictures show');
  await p.evaluate(() => demo.idle());   // every folder read before a picture is taken
  await p.locator('[role="option"]').nth(2).click();
  await until(p, () => document.getElementById('demo-picture').naturalWidth > 0);
  need(await p.evaluate(() => document.getElementById('demo-picture').naturalWidth > 0 && demo.el.getBoundingClientRect().bottom === innerHeight && demo.el.getBoundingClientRect().width === 1920), 'demo: a pick shows the picture, the panel sits along the bottom');
  await p.mouse.move(960, 300);
  await shot('folder-panel-compact-1920x1080');
  await p.locator('.vk-ab__search button', { hasText: 'Expand' }).click();
  await painted();
  const x = await p.evaluate(() => { const r = demo.el.getBoundingClientRect(); return [r.top, r.height, r.width, document.querySelectorAll('.vk-ab__tabs').length]; });
  need(x[0] === 36 && x[1] === 1044 && x[2] === 1920 && x[3] === 1, 'demo: Expand covers everything under the top bar', x);
  await p.mouse.click(1000, 25);
  await shot('folder-panel-expanded-1920x1080');
  await p.locator('.vk-ab__tabs button').click();
  await p.locator('.vk-ab__folder', { hasText: 'Phone' }).click();
  await shot('folder-panel-needs-ok-1920x1080');
  await p.locator('.vk-ab__folder', { hasText: 'Old drive' }).click();
  await shot('folder-panel-not-found-1920x1080');
  await p.locator('.vk-ab__folder', { hasText: 'Textures' }).click();
  await painted();
  await p.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(['x'], 'x.png')); const r = demo.el.getBoundingClientRect(); demo.el.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.x + 600, clientY: r.y + 100 })); });
  await shot('folder-panel-drag-over-1920x1080');
  await p.evaluate(() => demo.el.dispatchEvent(new DragEvent('dragleave', { bubbles: true, clientX: 0, clientY: 0 })));
  await painted();
  const tile = await p.locator('[role="option"]').nth(5).boundingBox();
  await p.mouse.move(tile.x + 40, tile.y + 40); await p.mouse.down();
  await p.mouse.move(tile.x + 60, tile.y - 40, { steps: 4 }); await p.mouse.move(960, 300, { steps: 8 }); await p.mouse.up();
  need(await until(p, () => /dropped$/.test(document.getElementById('demo-line').textContent)), 'demo: a file dragged onto the picture is used');
  need(!errors.length, 'demo: no errors in the page', errors);
  await ctx.close();
  // opened from disk, as the specimen often is
  const d = await browser.newPage();
  const disk = [];
  d.on('pageerror', (e) => disk.push(e.message));
  await d.goto(new URL('../specimen/folder-library.html', import.meta.url).href);
  need(await until(d, () => document.querySelectorAll('[role="option"]').length > 10) && !disk.length, 'demo: works opened from disk', disk);
  await d.close();
  return bad;
}

let failed = 0;
console.log(`file: ${staticChecks.length} checks passed`);

const core = await coreChecks(SRC);
console.log(`core: ${core.seen.size - core.bad.length}/${core.seen.size} checks passed`);
for (const m of core.bad) { console.log('  FAIL ' + m); failed++; }

browser = await chromium.launch({ channel: 'msedge' });
try {
  context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  await context.route('https://folderlib.test/*', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML }));
  const panel = await panelChecks(SRC);
  console.log(`panel: ${panel.seen.size - panel.bad.length}/${panel.seen.size} checks passed`);
  for (const m of panel.bad) { console.log('  FAIL ' + m); failed++; }

  const demo = await demoChecks();
  console.log(demo.length ? 'demo:' : 'demo: all checks passed');
  for (const m of demo) { console.log('  FAIL ' + m); failed++; }

  let red = 0;
  if (!failed) {
    for (const [what, from, to, check, where] of BREAKS) {
      assert.ok(SRC.includes(from), `planted break "${what}": its anchor is not in the module`);
      const broken = SRC.replace(from, () => to);
      const { bad } = where === 'core' ? await coreChecks(broken) : await panelChecks(broken, where);
      if (bad.some((m) => m.startsWith(check))) { red++; console.log(`  red as it should be: ${what} -> ${check}`); }
      else { failed++; console.log(`  FAIL planted break "${what}" did not turn "${check}" red (${bad.join(' ; ') || 'all green'})`); }
    }
    console.log(`planted breaks: ${red}/${BREAKS.length} turned their check red`);
  } else console.log('planted breaks skipped: fix the failures first');
} finally { await browser.close(); }
console.log(failed ? `FAILED (${failed})` : 'folder-library: all passed');
process.exit(failed ? 1 : 0);
