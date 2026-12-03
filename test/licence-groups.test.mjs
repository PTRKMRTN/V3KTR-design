// node test/licence-groups.test.mjs: a second run of licences with its own heading (v0.41.210, the "Software" group), measured in a real browser (Edge)
// from dist/app.css on the specimen entry's own markup. Mutants: each rule removed must make a check fail.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import ab from '../specimen/catalogue/asset-browser.mjs';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
    try { return createRequire(`file:///E:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const css = ['tokens.css', 'themes/themes.css', 'dist/app.css'].map((f) => readFileSync(ROOT + f, 'utf8')).join('\n').replace(/\r\n/g, '\n');
const entry = ab.entries.find((e) => e.name === 'Help > Licences: the Software group');
assert.ok(entry, 'the specimen has the Software group entry');
const file = join(tmpdir(), 'v3ktr-licence-groups-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });

async function measure(c) {
  const p = await b.newPage({ viewport: { width: 800, height: 700 } });
  writeFileSync(file, `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c} *{animation:none!important;transition:none!important}</style><body data-app="inceptor" style="margin:0;padding:20px;background:var(--bg-0);font-family:var(--sans)">${entry.html}`);
  await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const m = await p.evaluate(() => {
    const [first, second] = document.querySelectorAll('.vk-licences'), head = second.querySelector(':scope > .vk-sub-head:first-child'), row = second.querySelector(':scope > .vk-lic');
    const R = (e) => e.getBoundingClientRect(), cs = getComputedStyle(head);
    const textLeft = R(head).left + parseFloat(cs.paddingLeft);   // the heading's text against the rows' own edge
    return { above: R(head).top - R(first.lastElementChild).bottom, below: R(row).top - R(head).bottom, offLeft: textLeft - R(row).left, wide: R(document.querySelector('.vk-modal')).width };
  });
  await p.close();
  const bad = [];
  if (Math.abs(m.above - 22) > 0.5) bad.push(`the heading sits 22px under the first run (got ${m.above})`);
  if (Math.abs(m.below - 6) > 0.5) bad.push(`and 6px over the second (got ${m.below})`);
  if (Math.abs(m.offLeft) > 0.5) bad.push(`its text starts where the rows start (off by ${m.offLeft})`);
  if (Math.abs(m.wide - 560) > 0.5) bad.push(`in the wide dialog (got ${m.wide})`);
  return bad;
}

let n = 0;
const good = await measure(css);
assert.deepEqual(good, [], good.join('\n')); n++;
const mut = (from) => { assert.ok(css.includes(from), 'mutation changed nothing: ' + from); return css.split(from).join(''); };
for (const [name, c] of [
  ['the first run keeps its padding', mut('.vk-licences:has(+ .vk-licences > .vk-sub-head:first-child){padding-bottom:0;}')],
  ['the rows a run gap further down', mut('.vk-licences > .vk-sub-head{margin-bottom:2px;}')],
]) {
  const bad = await measure(c);
  assert.ok(bad.length > 0, 'mutant survived: ' + name); n++;
  console.log('  caught: ' + name + ' → ' + bad[0]);
}
await b.close();
console.log(`licence-groups: the Software group's spacing passes, and ${n - 1} mutants each fail a check`);
