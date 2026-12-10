// node test/format-badge.test.mjs [shot.png] (v0.41.233): the file format badge (formatBadgeSvg + .vk-pick__ic--badge), measured in a real browser (Edge) from dist/app.css with
// the repo's own fonts, on the specimen entry's own markup: 40 x 44 in its tile, the extension inside its badge and the badge inside the drawing, names whole under it,
// three tiles a line, the letters readable on the badge. Planted breaks in the CSS or the drawing must each fail for their reason.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import panels from '../specimen/catalogue/panels.mjs';
import { MENU_ICONS, formatBadgeSvg } from '../icons/menu-icons.js';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();

// the function on its own
assert.equal(formatBadgeSvg('nope', 'svg'), '', 'an unknown drawing gives nothing');
assert.equal(formatBadgeSvg('fmtSvg', ''), '', 'no extension gives nothing');
assert.ok(formatBadgeSvg('fmtSvg', '.svg').includes('>SVG</text>'), 'a leading dot is dropped, letters are capitals');
assert.ok(formatBadgeSvg('fmtSvg', '<img>').includes('>IMG</text>') && !formatBadgeSvg('fmtSvg', '<img>').includes('<img'), 'only letters and digits reach the drawing');
assert.ok(formatBadgeSvg('fmtSvg', 'abcdefghij').includes('>ABCDEF</text>'), 'six characters at most');
assert.ok(formatBadgeSvg('fmtMp4', 'mp4').includes(MENU_ICONS.fmtMp4), 'the format drawing is the one in the page');

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const css = ['tokens.css', 'themes/themes.css', 'dist/app.css'].map((f) => readFileSync(ROOT + f, 'utf8')).join('\n').replace(/\r\n/g, '\n');
const entry = panels.entries.find((e) => e.name === 'File format badges');
assert.ok(entry, 'the specimen has the File format badges entry');
const EXT = ['SVG', 'PNG', 'JSON', 'LOTTIE', 'SVG', 'MP4', 'WEBM', 'ZIP', 'PDF'];
assert.deepEqual([...entry.html.matchAll(/>([A-Z0-9]+)<\/text>/g)].map((m) => m[1]), EXT, 'the specimen shows the nine files a person gets');
const page = (c, h, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1);font-family:var(--sans)"><div id="panel">${h}</div>`;
const file = join(tmpdir(), 'v3ktr-format-badge-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });

async function measure(c, h, shot) {
  const p = await b.newPage({ viewport: { width: 300, height: 480 }, deviceScaleFactor: 2 }); const bad = [];
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    writeFileSync(file, page(c, h, app)); await p.goto(pathToFileURL(file).href);
    await p.evaluate(() => Promise.all([document.fonts.load('700 9px "JetBrains Mono"'), document.fonts.load('10px Manrope')])); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(80);
    const s = await p.evaluate(() => {
      const R = (e) => e.getBoundingClientRect(), cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
      const lum = (v) => { g.clearRect(0, 0, 1, 1); g.fillStyle = v; g.fillRect(0, 0, 1, 1); const [r, gr, bl] = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gr + 0.0722 * bl; };
      const tiles = [...document.querySelectorAll('.vk-pick')]; const lines = {}; for (const t of tiles) (lines[Math.round(R(t).top)] ||= []).push(t);
      return { per: Object.values(lines).map((l) => l.length).join(), tiles: tiles.map((t) => {
        const svg = t.querySelector('svg'), a = R(svg), box = R(svg.querySelector('rect')), txt = R(svg.querySelector('text')), n = t.querySelector('.vk-pick__name'), r = R(t);
        const ink = lum(getComputedStyle(svg.querySelector('text')).fill), fill = lum(getComputedStyle(svg).color);
        return { size: Math.round(a.width) + 'x' + Math.round(a.height), at: Math.round(a.top - r.top) + ',' + Math.round(a.left - r.left), under: Math.round(R(n).top - a.bottom), cut: n.scrollWidth > n.clientWidth,
          textIn: txt.left >= box.left + 1 && txt.right <= box.right - 1, boxIn: box.right <= a.right && box.left >= a.left, font: getComputedStyle(svg.querySelector('text')).fontFamily,
          contrast: (Math.max(ink, fill) + 0.05) / (Math.min(ink, fill) + 0.05), text: Math.round(txt.width * 10) / 10, box: Math.round(box.width * 10) / 10 };
      }) };
    });
    ok(s.per === '3,3,3', `${app}: three tiles a line in a 236px column (got ${s.per})`);
    s.tiles.forEach((t, i) => {
      const who = `${app} ${EXT[i]}`;
      ok(t.size === '40x44' && t.at === '9,9', `${who}: the badge drawing is 40 x 44, 9px in (got ${t.size} at ${t.at})`);
      ok(t.under === 9, `${who}: the name starts 9px under the drawing (got ${t.under})`);
      ok(!t.cut, `${who}: the name is whole`);
      ok(t.textIn, `${who}: the extension sits inside its badge with 1px to spare (text ${t.text}, badge ${t.box})`);
      ok(t.boxIn, `${who}: the badge stays inside the drawing`);
      ok(/JetBrains Mono/.test(t.font), `${who}: the letters are the mono face (${t.font})`);
      ok(t.contrast >= 4.5, `${who}: the letters read on the badge (${t.contrast.toFixed(2)}:1)`);
    });
    if (shot && app === 'inceptor') await p.screenshot({ path: shot });
  }
  await p.close(); return bad;
}
const good = await measure(css, entry.html, process.argv[2]);
assert.deepEqual(good, [], 'the real CSS and drawing pass:\n' + good.slice(0, 8).join('\n'));
const mut = (s, from, to) => { assert.ok(s.includes(from), 'mutation changed nothing: ' + from); return s.split(from).join(to); };
const MUTANTS = [
  ['no badge size on the drawing', mut(css, '.vk-pick__ic--badge svg{width:40px;height:44px;}', ''), entry.html, /40 x 44/],
  ['no room under the drawing', mut(css, '.vk-pick__ic--badge{width:40px;height:44px;margin-bottom:6px;}', '.vk-pick__ic--badge{width:40px;height:44px;}'), entry.html, /9px under/],
  ['a badge too narrow for its letters', css, mut(entry.html, 'width="37.4" height="12"', 'width="26.0" height="12"'), /inside its badge/],
  ['a badge wider than the drawing', css, mut(entry.html, 'width="37.4" height="12"', 'width="46.0" height="12"'), /badge stays inside/],
  ['letters in the badge colour', css, mut(entry.html, 'fill:var(--bg-1,#212121)', 'fill:var(--tx-1)'), /letters read on the badge/],
  ['letters in another face', css, mut(entry.html, 'font-family:var(--mono,monospace);', ''), /mono face/],
];
for (const [name, c, h, why] of MUTANTS) {
  const seen = await measure(c, h);
  assert.ok(seen.some((m) => why.test(m)), `planted break "${name}" must fail for its reason; got: ${seen.slice(0, 3).join(' | ') || 'nothing'}`);
}
await b.close();
console.log(`format-badge: nine formats pass in 4 app colours, ${MUTANTS.length} planted breaks each fail for their reason`);
