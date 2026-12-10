// The stand-ins behind specimen/folder-library.html (scripts/build-specimen.mjs puts this after the real modules).
// The folders are made up in the page: nothing is read from the computer until the person presses Add folder…
// ?mine shows only the person's own folders, kept in the browser, to try the real picker and the permission prompt.
const mine = new URLSearchParams(location.search).has('mine');

const picture = (name, seed) => async () => {
  const shapes = [[640, 420], [420, 640], [600, 600], [720, 300]];
  const [w, h] = shapes[seed % shapes.length];
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const hue = (seed * 47) % 360;
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, `hsl(${hue} 45% 22%)`); sky.addColorStop(1, `hsl(${(hue + 40) % 360} 60% 62%)`);
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = `hsl(${(hue + 180) % 360} 70% 76%)`;
  g.beginPath(); g.arc(w * (0.25 + (seed % 5) / 10), h * 0.32, Math.min(w, h) * 0.12, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = `hsl(${(hue + 20 * i) % 360} 35% ${26 - 7 * i}%)`;
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 8) g.lineTo(x, h * (0.55 + 0.13 * i) + Math.sin(seed + i * 2 + x / 70) * h * 0.07);
    g.lineTo(w, h); g.fill();
  }
  const blob = await c.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
  return new File([blob], name, { type: 'image/jpeg', lastModified: 1760000000000 + seed });
};
const file = (name, seed) => { let made; const make = picture(name, seed); return { kind: 'file', name, getFile: () => (made ||= make()) }; };
const files = (stem, n, from) => Array.from({ length: n }, (_, i) => file(`${stem} ${String(i + 1).padStart(2, '0')}.jpg`, from + i));
const folder = (name, children, { perm = 'granted', gone = false } = {}) => {
  const h = {
    kind: 'directory', name, perm,
    async *entries() { if (gone) throw new DOMException('not there', 'NotFoundError'); for (const c of children) yield [c.name, c]; },
    async queryPermission() { return h.perm; },
    async requestPermission() { h.perm = 'granted'; return h.perm; },
    async isSameEntry(other) { return other === h; },
  };
  return h;
};

const stands = [
  folder('Textures', [
    ...files('dune', 14, 1), file('a long file name from the camera roll, 2026-03-14 at golden hour.jpg', 40),
    folder('Night', files('harbour', 9, 60)),
    folder('Sea', [folder('Second day', files('swell', 12, 90))]),
  ]),
  folder('Reference', files('study', 23, 130)),
  folder('Phone', files('phone', 6, 170), { perm: 'prompt' }),
  folder('Old drive', [], { gone: true }),
];
const memory = () => {
  const m = { folders: new Map(stands.map((h, i) => [`stand-${i}`, { id: `stand-${i}`, name: h.name, handle: h, added: i }])), thumbs: new Map(), thumbMeta: new Map() };
  return { async get(s, k) { return m[s].get(k); }, async put(s, k, v) { m[s].set(k, v); }, async del(s, k) { m[s].delete(k); }, async all(s) { return [...m[s].values()]; }, async close() {} };
};

const shown = document.getElementById('demo-picture'), line = document.getElementById('demo-line'), opener = document.getElementById('demo-open');
let url = '';
const show = async (entry, keys) => {
  const f = await entry.file();
  URL.revokeObjectURL(url);
  url = URL.createObjectURL(f);
  shown.src = url; shown.alt = entry.name; shown.hidden = false;
  line.textContent = [entry.path, `${entry.size.toLocaleString('en-US')} bytes`, keys.dropped ? 'dropped' : keys.shift ? 'Shift pick' : 'pick'].join(' · ');
};

const lib = window.createFolderLibrary(document.getElementById('demo-folders'), {
  dbName: 'v3ktr-folder-library-demo',
  ...(mine ? {} : { store: memory() }),
  expandHost: document.getElementById('demo-over'),
  fade: window.scrollFade,
  onPick: show,
  onToggle: (open) => opener.setAttribute('aria-pressed', String(open)),
});
// a file dragged out of the panel onto the picture
const view = document.querySelector('.demo-view');
view.addEventListener('dragover', (e) => { if (lib.dragged(e.dataTransfer)) e.preventDefault(); });
view.addEventListener('drop', (e) => { const hit = lib.dragged(e.dataTransfer); if (!hit) return; e.preventDefault(); show(hit.entry, { dropped: true }); });
opener.addEventListener('click', () => (lib.getState().open ? lib.close() : lib.open({ focus: true })));
window.installTips();
window.demo = lib;
