// node test/drive-slot.test.mjs [sheet.png]: the slider row with a drive slot and the layer card subtitle (v0.41.236), measured in a real browser (Edge)
// from dist/app.css, using the specimen's own rows. Mutants: each rule removed or changed must make a check fail (a stale anchor is rethrown, so it cannot pass).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import cat from '../specimen/catalogue/panels.mjs';
import { menuIconSvg } from '../icons/menu-icons.js';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const rd = (f) => readFileSync(ROOT + f, 'utf8').replace(/\r\n/g, '\n');
const CSS = rd('tokens.css') + rd('themes/themes.css') + rd('dist/app.css');
const entry = cat.entries.find((e) => e.name === 'A slider row with a drive slot');
assert.ok(entry, 'the specimen has the drive slot entry');
const ROWS = entry.html.replace(/\{\{ic:(\w+):(\d+)\}\}/g, (m, n, s) => menuIconSvg(n, +s)).replace('<div style="width:424px">', '<div id="rows" style="width:424px">');
// every slot has a tip that opens: a data-tip that only repeats the printed name never does (interactions/help.js)
const tags = ROWS.match(/<button[^>]*class="vk-drive[^"]*"[^>]*>/g);
assert.ok(tags.length === 4 && tags.every((t) => / data-tip="[^"]+" data-tip-desc="[^"]+"/.test(t) && / aria-label="[^"]+"/.test(t)), 'every slot has a tip, a description and a name');

const layer = (id, cls) => `<div class="vk-layer${cls}" id="${id}"><span class="vk-layer__name">Dither<small>Mono · Bayer 4x4</small></span></div>`;
// rows for the width sweep: [setting, value, source ('' = nothing drives it)]
const LONG = 'Audio level from the second track +1';
const SWEPT = [['Pulse amount', '0.20', LONG], ['Spacing', '3.5 %', LONG], ['Smoothing', '0.00', LONG], ['Stroke width', '12.0 px', 'Audio level'], ['Rotation speed', '45 °', 'Wave loop'], ['Spacing', '3.5 %', 'LFO'], ['A setting with a very long name indeed', '100 %', 'LFO'], ['A setting with a very long name indeed', '100 %', LONG], ['A setting with a very long name indeed', '100 %', '']];
const SWEEP = `<div id="sweep" style="width:424px">${SWEPT.map(([n, v, src]) => `<div class="vk-drive-row"><div class="vk-scrub"><span class="vk-scrub__label">${n}</span><span class="vk-scrub__val">${v}</span></div><button type="button" class="vk-drive${src ? ' is-driven is-on' : ''}">${menuIconSvg('link', 14)}<span class="vk-drive__name">${src}</span></button></div>`).join('')}<div class="vk-drive-row vk-drive-row--none"><div class="vk-scrub"><span class="vk-scrub__label">A setting with a very long name indeed</span><span class="vk-scrub__val">100 %</span></div></div></div>`;
const page = (css) => `<!doctype html><meta charset=utf-8><style>${css}</style><body data-app="inceptor" style="margin:0;padding:20px;background:var(--bg-1);color:var(--tx-0);font:12px var(--sans)">
${ROWS}${SWEEP}<div style="width:300px;margin-top:20px">${layer('l1', '')}${layer('l2', ' is-active')}</div><div id="probe"></div><div id="away" style="height:30px">away</div>`;

const rgb = (s) => { const m = s.match(/-?[\d.]+(e-?\d+)?/g).map(Number); return s.startsWith('color(') ? m.slice(0, 3).map((v) => v * 255) : m.slice(0, 3); };
const lum = (c) => c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b2) => { const [x, y] = [lum(rgb(a)), lum(rgb(b2))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

let b;
async function measure(css, sheet) {
  const p = await b.newPage({ viewport: { width: 520, height: 420 } }); const bad = [];
  const need = (c, m) => { if (!c) bad.push(m); };
  await p.setContent(page(css));
  await p.addStyleTag({ content: '*{transition:none !important}' });
  const read = () => p.evaluate(() => [...document.querySelectorAll('#rows > .vk-drive-row')].map((r) => {
    const box = (e) => e && e.getBoundingClientRect();
    const scrub = r.querySelector('.vk-scrub'), chip = r.querySelector('.vk-drive'), label = r.querySelector('.vk-scrub__label'), val = r.querySelector('.vk-scrub__val');
    const name = chip && chip.querySelector('.vk-drive__name'), cs = chip && getComputedStyle(chip);
    return { w: box(r).width, h: box(r).height, scrubH: box(scrub).height, gap: chip ? box(chip).left - box(scrub).right : 0,
      chip: chip && box(chip).width, chipH: chip && box(chip).height, chipRight: chip && box(chip).right - box(r).right,
      labelCut: label.scrollWidth > label.clientWidth + 0.5, labelH: box(label).height,
      valText: box(r).right - (box(val).right - parseFloat(getComputedStyle(val).paddingRight)),
      iconOff: chip ? Math.abs((box(chip.querySelector('svg')).left + box(chip.querySelector('svg')).right) / 2 - (box(chip).left + box(chip).right) / 2) : 0,
      nameCut: !!name && name.scrollWidth > name.clientWidth + 0.5, nameW: name ? box(name).width : 0,
      color: cs && cs.color, bg: cs && cs.backgroundColor, op: cs && +cs.opacity, cursor: cs && cs.cursor };
  }));
  const token = (name) => p.evaluate((n) => { const e = document.getElementById('probe'); e.style.color = `var(${n})`; return getComputedStyle(e).color; }, name);

  let r = await read();
  const [live, long, empty, off, none] = r;
  need(r.every((x) => Math.abs(x.h - 26) < 0.6 && Math.abs(x.scrubH - 26) < 0.6), 'every row is one row height');
  need([live, long, empty, off].every((x) => Math.abs(x.chipH - 26) < 0.6 && Math.abs(x.gap - 2) < 0.6 && Math.abs(x.chipRight) < 0.6), 'the slot is row-high, 2px after the slider, ending the row');
  need(!live.nameCut && !live.labelCut && live.chip > 80, 'a short source name shows whole');
  need(long.nameCut && !long.labelCut && long.chip <= long.w / 2 + 0.5 && long.chip > long.w * 0.4, 'a long source name takes up to half the row and is cut');
  need(Math.abs(empty.chip - 26) < 0.6 && empty.nameW === 0 && empty.iconOff < 0.6, 'nothing driving: the icon alone, centred in a square');
  need(Math.abs(none.valText - empty.valText) < 0.6, 'a row with no slot lines its value up with the others');
  const [tx0, tx1, bg2, bg3, accent] = [await token('--tx-0'), await token('--tx-1'), await token('--bg-2'), await token('--bg-3'), await token('--accent')];
  need(live.color === accent && live.bg === bg2, 'a live link is accent text on the row fill, never filled');
  need(empty.color === tx1 && empty.bg === bg2, 'at rest the slot is grey');
  need(off.op < 0.39 && off.cursor === 'not-allowed', 'a slot that cannot be used is dimmed');
  const state = async (i) => { await p.hover(`#rows > .vk-drive-row:nth-child(${i}) .vk-drive`, { force: true }); const s = (await read())[i - 1]; await p.hover('#away'); return s; };
  const hEmpty = await state(3), hLive = await state(1), hOff = await state(4);
  need(hEmpty.bg === bg3 && hEmpty.color === tx0, 'hover lifts the slot');
  need(hLive.color === tx0, 'hover on a live link turns the text white');
  need(hOff.bg === bg2 && hOff.color === tx1, 'a slot that cannot be used does not react to the pointer');
  const hOnOff = await p.evaluate(() => { const c = document.querySelector('#rows > .vk-drive-row:nth-child(4) .vk-drive'); c.classList.add('is-on', 'is-hover'); const s = getComputedStyle(c).color; c.classList.remove('is-on', 'is-hover'); return s; });
  need(hOnOff === accent, 'a live link that cannot be used keeps the accent under the pointer');
  await p.focus('#rows > .vk-drive-row:nth-child(1) .vk-scrub');
  await p.keyboard.press('Tab');
  need(await p.evaluate(() => { const c = document.activeElement, s = getComputedStyle(c); return c.classList.contains('vk-drive') && s.outlineStyle !== 'none' && parseFloat(s.outlineOffset) === -2; }), 'the keyboard ring sits inside the slot');

  // every width from 150 to 424px: the setting's name is cut only once the slot is at its floor, and the slot always ends the row.
  // The text is measured with a Range: scrollWidth rounds to whole pixels and misses the 0.1px that is enough to draw an ellipsis.
  const swept = await p.evaluate(() => {
    const box = document.getElementById('sweep'), out = { cut: [], end: [], floor: [] };
    for (let w = 150; w <= 424; w++) {
      box.style.width = w + 'px';
      for (const [i, row] of [...box.children].entries()) {
        const label = row.querySelector('.vk-scrub__label'), chip = row.querySelector('.vk-drive');
        if (!chip) { if (row.querySelector('.vk-scrub').getBoundingClientRect().right - row.getBoundingClientRect().right > 0.6) out.end.push(`${w}px row ${i} (no slot)`); continue; }
        const range = document.createRange(); range.selectNodeContents(label);
        const ls = getComputedStyle(label);   // the room for the text is the box less its padding
        const over = range.getBoundingClientRect().width - (label.getBoundingClientRect().width - parseFloat(ls.paddingLeft) - parseFloat(ls.paddingRight));
        const cw = chip.getBoundingClientRect().width, floor = chip.classList.contains('is-driven') ? 64 : 26;
        if (over > 0.005 && cw > floor + 0.5) out.cut.push(`${w}px row ${i}`);
        if (Math.abs(chip.getBoundingClientRect().right - row.getBoundingClientRect().right) > 0.6) out.end.push(`${w}px row ${i}`);
        if (cw < floor - 0.5) out.floor.push(`${w}px row ${i}`);
      }
    }
    box.style.width = '424px';
    return out;
  });
  need(!swept.cut.length, `the setting name is cut while the slot has room: ${swept.cut.length} cases, first ${swept.cut[0]}`);
  need(!swept.end.length, `the slot does not end its row: ${swept.end[0]}`);
  need(!swept.floor.length, `the slot is under its floor: ${swept.floor[0]}`);

  // narrow rows: the setting's name wins, then the source gives way down to a readable stub
  await p.evaluate(() => { document.getElementById('rows').style.width = '236px'; });
  r = await read();
  need(!r[1].labelCut && r[1].nameCut && r[1].chip >= 63.5, '236px: the setting name stays whole and the source name gives way');
  await p.evaluate(() => { document.getElementById('rows').style.width = '150px'; });
  r = await read();
  need(r[1].chip >= 63.5 && r[1].labelCut && r[1].labelH < 20 && r.every((x) => Math.abs(x.h - 26) < 0.6), '150px: the source keeps a stub and the setting name is cut on one line');
  await p.evaluate(() => { document.getElementById('rows').style.width = '424px'; });

  // locked, hidden
  const lock = await p.evaluate(() => {
    const rows = document.querySelectorAll('#rows > .vk-drive-row');
    const read2 = (row) => [getComputedStyle(row.querySelector('.vk-drive')).opacity, getComputedStyle(row.querySelector('.vk-scrub__label')).opacity].map(Number);
    rows[0].classList.add('is-locked'); rows[3].classList.add('is-locked');
    const out = { on: read2(rows[0]), off: read2(rows[3]) };
    const scrub = rows[1].querySelector('.vk-scrub'); scrub.classList.add('is-locked');
    out.pad = parseFloat(getComputedStyle(scrub.querySelector('.vk-scrub__val')).paddingRight);
    rows[2].querySelector('.vk-drive').hidden = true; out.slotHidden = getComputedStyle(rows[2].querySelector('.vk-drive')).display;
    rows[2].hidden = true; out.rowHidden = getComputedStyle(rows[2]).display;
    return out;
  });
  need(lock.on.every((v) => Math.abs(v - 0.6) < 0.01) && lock.off.every((v) => Math.abs(v - 0.6) < 0.01), 'a locked row is 60%, a blocked slot in it too');
  need(lock.pad === 18, 'the value stays clear of the lock mark');
  need(lock.slotHidden === 'none' && lock.rowHidden === 'none', 'hidden hides');

  // contrast, in all four apps: the slot's three looks and the layer card's subtitle at rest, under the pointer and selected
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    await p.evaluate((a) => document.body.setAttribute('data-app', a), app);
    const c = await p.evaluate(() => {
      const pick = (el, bgEl) => [getComputedStyle(el).color, getComputedStyle(bgEl).backgroundColor];
      const l1 = document.getElementById('l1'), l2 = document.getElementById('l2');
      const chip = document.querySelectorAll('#rows .vk-drive')[1];
      const out = { rest: pick(l1.querySelector('small'), l1), sel: pick(l2.querySelector('small'), l2), live: pick(chip, chip), white: getComputedStyle(l2).color };
      l1.classList.add('is-hover'); out.hover = pick(l1.querySelector('small'), l1); l1.classList.remove('is-hover');
      return out;
    });
    for (const k of ['rest', 'hover', 'sel', 'live']) need(ratio(...c[k]) >= 4.5, `${app}: ${k} text is ${ratio(...c[k]).toFixed(2)}:1`);
    need(c.sel[0] === c.white, `${app}: the selected subtitle is white`);
    await p.hover('#l1'); const real = await p.evaluate(() => { const l = document.getElementById('l1'); return [getComputedStyle(l.querySelector('small')).color, getComputedStyle(l).backgroundColor]; }); await p.hover('#away');
    need(ratio(...real) >= 4.5, `${app}: subtitle under the real pointer is ${ratio(...real).toFixed(2)}:1`);
  }
  if (sheet) { await p.setContent(page(css)); await p.screenshot({ path: sheet }); }
  await p.close();
  return bad;
}

b = await chromium.launch({ channel: 'msedge' });
let pass = 0, fail = 0;
const say = (ok, m) => { if (ok) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m); } };
const real = await measure(CSS, process.argv[2]);
say(!real.length, 'the real CSS' + (real.length ? ': ' + real.join(' | ') : ''));
const MUTANTS = [
  ['source name capped at 35% again', 'max-width:50%;', 'max-width:35%;'],
  ['no cap on the source name', 'max-width:50%;', ''],
  ['the source does not give way', '.vk-drive{flex:0 1 auto;', '.vk-drive{flex:none;'],
  ['the slider shrinks by a share again', '.vk-drive-row > .vk-scrub{flex:1 0 auto;', '.vk-drive-row > .vk-scrub{flex:1 1 auto;'],
  ['a long setting name pushes the row out', 'min-width:0;max-width:100%;margin:0;}', 'min-width:0;margin:0;}'],
  ['no room kept for an empty slot', '.vk-drive-row:has(> .vk-drive:not([hidden])) > .vk-scrub{max-width:calc(100% - var(--row-h) - 2px);}', ''],
  ['no room kept for a driven slot', '.vk-drive-row:has(> .vk-drive.is-driven:not([hidden])) > .vk-scrub{max-width:calc(100% - 66px);}', ''],
  ['no stub for a driven slot', '.vk-drive.is-driven{min-width:64px;', '.vk-drive.is-driven{'],
  ['empty name takes room', '.vk-drive__name:empty{display:none;}', ''],
  ['setting name wraps', 'min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\n.vk-drive-row .vk-scrub__val', 'min-width:0;}\n.vk-drive-row .vk-scrub__val'],
  ['no slot, no alignment', '.vk-drive-row--none .vk-scrub__val{padding-right:calc(11px + var(--row-h));}', ''],
  ['live link not accent', '.vk-drive.is-on{color:var(--accent);}', ''],
  ['no hover', '.vk-drive:hover,.vk-drive.is-hover{background:var(--bg-3);color:var(--tx-0);}', ''],
  ['live hover stays accent', '.vk-drive.is-on:hover,.vk-drive.is-on.is-hover{color:var(--tx-0);}', ''],
  ['not dimmed when blocked', '.vk-drive[aria-disabled="true"]{opacity:.38;cursor:not-allowed;}', ''],
  ['blocked slot reacts to hover', '.vk-drive[aria-disabled="true"]:hover,.vk-drive[aria-disabled="true"].is-hover{background:var(--bg-2);color:var(--tx-1);}', ''],
  ['blocked live link loses accent on hover', '.vk-drive.is-on[aria-disabled="true"]:hover,.vk-drive.is-on[aria-disabled="true"].is-hover{color:var(--accent);}', ''],
  ['no inside ring', '.vk-drive:focus-visible{outline:var(--focus-ring);outline-offset:-2px;}', ''],
  ['no locked dim', '.vk-drive-row.is-locked > .vk-drive,.vk-drive-row.is-locked .vk-scrub > :not(.vk-lock){opacity:.6;}', ''],
  ['value under the lock mark', '.vk-drive-row:not(.vk-drive-row--none) .vk-scrub.is-locked > .vk-scrub__val{padding-right:18px;}', ''],
  ['hidden does not hide', '.vk-drive-row[hidden],.vk-drive[hidden]{display:none;}', ''],
  ['subtitle back to the dim grey', '.vk-layer__name small{display:block;color:var(--tx-2-hi);', '.vk-layer__name small{display:block;color:var(--tx-2);'],
  ['selected subtitle not white', '.vk-layer.is-active .vk-layer__name small{color:var(--tx-0);}', ''],
];
for (const [name, from, to] of MUTANTS) {
  assert.ok(CSS.includes(from), 'mutation changed nothing: ' + name);
  const bad = await measure(CSS.replace(from, () => to));
  say(bad.length > 0, 'mutant caught: ' + name);
}
await b.close();
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
