// node test/chip-disabled.test.mjs: a chip that cannot act (v0.41.212): dimmed, not-allowed, no hover look on a plain, selected, group or lit group chip,
// and the pointer kept so its why-tip opens (interactions/help.js). Live chips beside them must still change under the pointer, so the check can fail.
// Measured in a real browser (Edge) from dist/app.css with a real mouse. Mutants: each rule undone must make a check fail.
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
const help = readFileSync(ROOT + 'interactions/help.js', 'utf8').replace(/\r\n/g, '\n');
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const KINDS = { plain: 'vk-chip', active: 'vk-chip is-active', group: 'vk-chip vk-chip--group', lit: 'vk-chip vk-chip--group is-on' };
const chip = (id, cls, extra) => `<button type="button" id="${id}" class="${cls}" style="--gcol:var(--type-teal);margin:8px" ${extra}>Morph</button>`;
const body = Object.entries(KINDS).map(([k, cls]) => `<div>${chip(k + '-live', cls, '')}${chip(k + '-aria', cls, 'aria-disabled="true" data-tip="Morph" data-tip-desc="Not built yet. It comes in a later release."')}${chip(k + '-off', cls, 'disabled')}</div>`).join('');
const file = join(tmpdir(), 'v3ktr-chip-disabled.html'), mod = join(tmpdir(), 'v3ktr-chip-disabled-help.js');
writeFileSync(mod, help.replace(/^export /gm, '') + '\ninstallTips();');
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}\n*{transition:none!important}</style><body data-app="${app}" style="margin:0;padding:20px;background:var(--bg-1);font-family:var(--sans)">${body}<script src="${pathToFileURL(mod).href}"></script>`;
let n = 0; const ok = (cond, why) => { assert.ok(cond, why); n++; };
const b = await chromium.launch({ channel: 'msedge' });
async function measure(c, app = 'inceptor') {
  const p = await b.newPage({ viewport: { width: 600, height: 400 } });
  writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.ready);
  const look = (id) => p.evaluate((i) => { const s = getComputedStyle(document.getElementById(i)); return { paint: [s.color, s.backgroundColor, s.borderTopColor, s.filter].join(' | '), opacity: s.opacity, cursor: s.cursor, pe: s.pointerEvents }; }, id);
  const bad = [];
  for (const k of Object.keys(KINDS)) {
    for (const v of ['live', 'aria', 'off']) {
      const id = `${k}-${v}`;
      await p.mouse.move(590, 390); const rest = await look(id);
      await p.locator('#' + id).hover({ force: true }); const over = await look(id);
      if (v === 'live') {
        if (rest.opacity !== '1') bad.push(`${app} ${id}: a live chip is not dimmed (${rest.opacity})`);
        if (rest.paint === over.paint) bad.push(`${app} ${id}: a live chip still answers the pointer`);
        if (k === 'group' && rest.paint.split(' | ')[0] !== over.paint.split(' | ')[0]) bad.push(`${app} ${id}: a live group chip keeps its own colour under the pointer (${over.paint})`);
        continue;
      }
      if (rest.opacity !== '0.38') bad.push(`${app} ${id}: dimmed to .38 (${rest.opacity})`);
      if (rest.cursor !== 'not-allowed') bad.push(`${app} ${id}: the not-allowed cursor (${rest.cursor})`);
      if (rest.paint !== over.paint) bad.push(`${app} ${id}: no hover look (${rest.paint}  ->  ${over.paint})`);
      if (v === 'aria' && rest.pe === 'none') bad.push(`${app} ${id}: keeps the pointer for its tip`);
    }
    // a disabled chip rests exactly as the live one of its kind does: selected stays filled, a group keeps its colour
    await p.mouse.move(590, 390);
    const [a, d] = [await look(k + '-live'), await look(k + '-aria')];
    if (a.paint !== d.paint) bad.push(`${app} ${k}: disabled rests in its own colours (${a.paint}  vs  ${d.paint})`);
  }
  await p.mouse.move(590, 390); await p.waitForTimeout(700);
  await p.locator('#plain-aria').hover({ force: true }); await p.waitForTimeout(800);
  const tip = await p.evaluate(() => [...document.querySelectorAll('.vk-tip')].filter((t) => t.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((t) => t.textContent).join(' '));
  if (!tip.includes('Not built yet')) bad.push(`${app}: the why-tip opens on a disabled chip (${JSON.stringify(tip)})`);
  await p.close();
  return bad;
}
const sub = (from, to) => { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); };
try {
  for (const app of ['inceptor', 'processor', 'kompositor']) { const bad = await measure(css, app); ok(!bad.length, bad.join('\n')); }
  const LIVE = ':where(:not(:disabled,[aria-disabled="true"]))';
  const RULE = '.vk-chip:disabled,.vk-chip[aria-disabled="true"]{opacity:.38;cursor:not-allowed;}';
  for (const [name, c] of [
    ['no disabled look', sub(RULE, '')],
    ['only the native attribute is styled', sub(RULE, '.vk-chip:disabled{opacity:.38;cursor:not-allowed;}')],
    ['the pointer is taken away', sub(RULE, '.vk-chip:disabled,.vk-chip[aria-disabled="true"]{opacity:.38;cursor:not-allowed;pointer-events:none;}')],
    ['a plain chip still hovers', sub(`.vk-chip${LIVE}:hover,`, '.vk-chip:hover,')],
    ['a selected chip still hovers', sub(`.vk-chip.is-active${LIVE}:hover,`, '.vk-chip.is-active:hover,')],
    ['a group chip still brightens', sub(`.vk-chip--group${LIVE}:hover,`, '.vk-chip--group:hover,')],
    ['a resting group chip loses its colour under the pointer', sub(`.vk-chip--group:not(.is-on)${LIVE}:hover,`, '.vk-chip--group.never,')],
  ]) { const m = await measure(c); ok(m.length > 0, 'MUTANT CAUGHT: ' + name); }
  console.log(`chip-disabled: ${n} checks passed`);
} finally { await b.close(); rmSync(file, { force: true }); rmSync(mod, { force: true }); }
