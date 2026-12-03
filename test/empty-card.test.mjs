// node test/empty-card.test.mjs: a card that can be put away (v0.41.211): the close at the top-right of a .vk-empty card, the room it takes from both
// sides, and the foot for "Don't show again". Uses the specimen's own markup, measured in a real browser (Edge) from dist/app.css with the repo's fonts.
// Also: a card the app places with its own class stays there, and six wrapped actions are centred line by line. Mutants: each rule removed or weakened must make a check fail ("mutation changed nothing" is thrown, so a stale anchor cannot pass).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const css = (readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'themes/themes.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8')).replace(/\r\n/g, '\n');
const group = (await import(pathToFileURL(ROOT + 'specimen/catalogue/panels.mjs').href)).default;
const entry = group.entries.find((e) => e.name === 'A card you can put away');
assert.ok(entry, 'the specimen has the card');
const card = entry.html;
const LONG = 'Draw something on the canvas, or open one of the examples to start from';
const narrow = card.replace('width:424px', 'width:240px').replace('>A blank canvas<', `>${LONG}<`);
const plain = '<div class="vk-empty" id="plain" style="width:240px"><div class="vk-empty__title">Nothing here yet</div></div>';
const SIX = ['Starter art', 'Interference and type', 'Array and Repeat', 'Warped type', 'Letters that part', 'Gradient and shadow'];
const many = card.replace('width:424px', 'width:424px;margin-top:20px').replace(/<div class="vk-btn-row">.*?<\/div>/, `<div class="vk-btn-row">${SIX.map((s) => `<button type="button" class="vk-btn">${s}</button>`).join('')}</div>`);
assert.ok(many.includes('Gradient and shadow'), 'the six-action card was built');
const placed = card.replace('class="vk-empty"', 'class="vk-empty my-card"');
const APP = '.my-card{position:absolute;left:120px;top:900px}';   // loaded after the design CSS, one class, as an app would
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const file = join(tmpdir(), 'v3ktr-empty-card.html');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><style>${APP}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-0);font-family:var(--sans)"><div id="wide">${card}</div><div id="narrow" style="margin-top:20px">${narrow}</div>${plain}<div id="many">${many}</div><div id="placed">${placed}</div>`;
let n = 0; const ok = (cond, why) => { assert.ok(cond, why); n++; };
const b = await chromium.launch({ channel: 'msedge' });
async function measure(c, app = 'inceptor') {
  const p = await b.newPage({ viewport: { width: 700, height: 700 } });
  writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const box = (e) => e.getBoundingClientRect();
    const one = (id) => {
      const card = document.querySelector(`#${id} .vk-empty`), x = card.querySelector('.vk-empty__close');
      const c = box(card), k = box(x);
      const words = [...card.querySelectorAll('.vk-empty__title,.vk-empty__body')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; }).flat();
      const title = box(card.querySelector('.vk-empty__title')), row = box(card.querySelector('.vk-btn-row')), foot = box(card.querySelector('.vk-empty__foot .vk-btn'));
      const at = document.elementFromPoint(k.x + k.width / 2, k.y + k.height / 2);
      return { cw: c.width, top: k.top - c.top, right: c.right - k.right, w: k.width, h: k.height, onTop: !!at && x.contains(at),
        hit: words.filter((w) => w.right > k.left && w.left < k.right && w.bottom > k.top && w.top < k.bottom).length,
        nearest: Math.max(...words.map((w) => w.right)) - k.left,
        off: Math.abs((title.left + title.right) / 2 - (c.left + c.right) / 2), footGap: foot.top - row.bottom, first: card.querySelector('button') === x };
    };
    const pl = getComputedStyle(document.querySelector('#plain'));
    const mc = box(document.querySelector('#many .vk-empty')), lines = new Map();
    for (const e of document.querySelectorAll('#many .vk-btn-row .vk-btn')) { const q = box(e), k = Math.round(q.top); const l = lines.get(k) || [Infinity, -Infinity]; lines.set(k, [Math.min(l[0], q.left), Math.max(l[1], q.right)]); }
    const gaps = [...lines.values()].map(([l, r]) => [l - mc.left, mc.right - r]);
    const at = document.querySelector('#placed .vk-empty'), q = box(at), x = box(at.querySelector('.vk-empty__close'));
    const put = { position: getComputedStyle(at).position, x: q.left + scrollX, y: q.top + scrollY, closeTop: x.top - q.top, closeRight: q.right - x.right };
    return { wide: one('wide'), narrow: one('narrow'), plain: [pl.paddingLeft, pl.paddingRight, pl.position].join(' '), gaps, put };
  });
  await p.close();
  const bad = [];
  for (const [id, set] of [['wide', 424], ['narrow', 240]]) {
    const m = r[id];
    if (Math.abs(m.cw - set) > .5) bad.push(`${app} ${id}: the width the app gives is the card's width (${m.cw.toFixed(1)}, not ${set})`);
    if (Math.abs(m.top - 8) > .5 || Math.abs(m.right - 8) > .5) bad.push(`${app} ${id}: the close sits 8px in from the top-right (${m.top.toFixed(1)}, ${m.right.toFixed(1)})`);
    if (m.w > 36 || m.h > 30) bad.push(`${app} ${id}: the close is a normal-size icon button (${m.w} x ${m.h})`);
    if (!m.onTop) bad.push(`${app} ${id}: the close is what a pointer meets there`);
    if (m.hit) bad.push(`${app} ${id}: no line of text runs under the close (${m.hit})`);
    if (m.off > .5) bad.push(`${app} ${id}: the text stays centred in the card (${m.off.toFixed(1)}px off)`);
    if (Math.abs(m.footGap - 14) > .5) bad.push(`${app} ${id}: the foot sits 14px under the actions (${m.footGap.toFixed(1)})`);
    if (!m.first) bad.push(`${app} ${id}: the close is first in the markup`);
  }
  if (r.plain !== '16px 16px static') bad.push(`${app}: a card with no close is unchanged (${r.plain})`);
  if (r.gaps.length < 2) bad.push(`${app}: six actions wrap (${r.gaps.length} line)`);
  for (const [l, rt] of r.gaps) if (Math.abs(l - rt) > 1) bad.push(`${app}: each line of actions is centred (${l.toFixed(1)} left, ${rt.toFixed(1)} right)`);
  const u = r.put;
  if (u.position !== 'absolute' || Math.abs(u.x - 120) > .5 || Math.abs(u.y - 900) > .5) bad.push(`${app}: a card the app places stays there (${u.position} ${u.x.toFixed(0)}, ${u.y.toFixed(0)})`);
  if (Math.abs(u.closeTop - 8) > .5 || Math.abs(u.closeRight - 8) > .5) bad.push(`${app}: its close still sits at its top-right (${u.closeTop.toFixed(1)}, ${u.closeRight.toFixed(1)})`);
  return bad;
}
const sub = (from, to) => { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); };
try {
  for (const app of ['inceptor', 'processor']) { const bad = await measure(css, app); ok(!bad.length, bad.join('; ')); }
  const ROOM = '.vk-empty:has(> .vk-empty__close){box-sizing:border-box;padding-left:44px;padding-right:44px;}';
  const FRAME = ':where(.vk-empty:has(> .vk-empty__close)){position:relative;}';
  const ROW = '.vk-empty:has(> .vk-empty__close) > .vk-btn-row{justify-content:center;}';
  const PLACE = '.vk-empty > .vk-empty__close{position:absolute;top:8px;right:8px;}';
  for (const [name, c] of [
    ['the card gives the close no room', sub(ROOM, '.vk-empty:has(> .vk-empty__close){box-sizing:border-box;}')],
    ['the room widens the card', sub(ROOM, '.vk-empty:has(> .vk-empty__close){padding-left:44px;padding-right:44px;}')],
    ['an app\'s placement is overruled', sub(FRAME, '.vk-empty:has(> .vk-empty__close){position:relative;}')],
    ['wrapped actions fall to the left', sub(ROW, '')],
    ['only the close side gives way', sub(ROOM, '.vk-empty:has(> .vk-empty__close){box-sizing:border-box;padding-right:44px;}')],
    ['the card is not the close\'s frame', sub(FRAME, '')],
    ['the close is left in the column', sub(PLACE, '')],
    ['every empty state gives way', sub(ROOM, '.vk-empty{position:relative;box-sizing:border-box;padding-left:44px;padding-right:44px;}')],
    ['the foot is not set apart', sub('.vk-empty__foot{margin-top:8px;}', '')],
  ]) { const m = await measure(c); ok(m.length > 0, 'MUTANT CAUGHT: ' + name); }
  console.log(`empty-card: ${n} checks passed`);
} finally { await b.close(); rmSync(file, { force: true }); }
