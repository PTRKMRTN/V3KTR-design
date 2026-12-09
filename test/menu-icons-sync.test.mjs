// node test/menu-icons-sync.test.mjs: icons/menu-icons.json and the contact sheet icons/menu-icons.html are built from icons/menu-icons.js
// (node scripts/build-menu-icons.mjs). Every icon in the .js must be the same drawing in the JSON and in the sheet, and nothing extra in either.
// (v0.41.228: fmtWebm had been redrawn after the build, so the JSON and the sheet still held the old squares.) A planted stale drawing must fail it.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { MENU_ICONS, menuIconSvg } from '../icons/menu-icons.js';
const read = (f) => readFileSync(new URL('../icons/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const json = JSON.parse(read('menu-icons.json')), sheet = read('menu-icons.html');
function problems(icons, sheetText) {
  const bad = [];
  for (const [k, v] of Object.entries(MENU_ICONS)) {
    if (icons[k] !== v) bad.push(`menu-icons.json differs from menu-icons.js for ${k}`);
    if (!sheetText.includes(menuIconSvg(k, 14)) || !sheetText.includes(menuIconSvg(k, 42))) bad.push(`menu-icons.html does not show ${k} as drawn in menu-icons.js`);
    if (!sheetText.includes(`<code>${k}</code>`)) bad.push(`menu-icons.html has no cell for ${k}`);
  }
  for (const k of Object.keys(icons)) if (!(k in MENU_ICONS)) bad.push(`menu-icons.json has ${k}, which menu-icons.js has not`);
  return bad;
}
assert.deepEqual(problems(json.icons, sheet), [], 'run node scripts/build-menu-icons.mjs');
const stale = { ...json.icons, fmtWebm: json.icons.fmtWebm.replace('M15 14.500h2v2h-2z', 'M16.500 14.500h2v2h-2z') };
assert.ok(problems(stale, sheet).some((m) => /json differs.*fmtWebm/.test(m)), 'a stale drawing in the JSON must fail');
assert.ok(problems(json.icons, sheet.replace(menuIconSvg('fmtWebm', 14), menuIconSvg('fmtPdf', 14))).some((m) => /html does not show fmtWebm/.test(m)), 'a stale drawing in the sheet must fail');
assert.ok(problems({ ...json.icons, ghost: '<path d="M0 0"/>' }, sheet).some((m) => /has ghost/.test(m)), 'an extra key must fail');
console.log(`menu-icons-sync: ${Object.keys(MENU_ICONS).length} icons the same in the .js, the JSON and the sheet, 3 planted breaks`);
