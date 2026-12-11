// node test/tog-row-disabled.test.mjs: a switch row that cannot be used is dimmed (v0.41.239), once inside a locked block. Negative control: without the rule it looks lit.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = createRequire('E:/00 CLAUDE APPS/V3KTR-kompositor/package.json')('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8');
const row = (id, attrs) => `<div class="vk-tog-row" id="${id}"><span>Ligatures</span><button type="button" class="vk-switch is-on" role="switch" aria-checked="true" ${attrs}></button></div>`;
const html = (c) => `<!doctype html><meta charset=utf-8><style>${c}</style><body>${row('live', '')}${row('held', 'aria-disabled="true"')}${row('off', 'disabled')}<div class="is-locked">${row('locked', 'disabled')}</div>`;
const b = await chromium.launch({ channel: 'msedge' });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
try {
  const read = async (c) => { const p = await b.newPage(); await p.setContent(html(c)); const r = await p.evaluate(() => Object.fromEntries(['live', 'held', 'off', 'locked'].map((id) => { const e = document.getElementById(id); return [id, [getComputedStyle(e).opacity, getComputedStyle(e.querySelector('.vk-switch')).cursor]]; }))); await p.close(); return r; };
  const r = await read(css);
  ok(r.live.join() === '1,pointer', 'a usable row is whole (' + r.live + ')');
  ok(r.held.join() === '0.38,default' && r.off.join() === '0.38,default', 'aria-disabled and disabled both dim the row (' + r.held + ' / ' + r.off + ')');
  ok(r.locked[0] === '1', 'inside a locked block the row does not dim a second time');
  const bare = css.replace(/\.vk-tog-row:has\([^{]*\{opacity:\.38;\}/, ''); assert.ok(bare.length < css.length, 'the negative control really removed the rule');
  ok((await read(bare)).held[0] === '1', 'NEGATIVE CONTROL: without the rule the held row looks lit');
  console.log(`tog-row-disabled: ${n} checks passed`);
} finally { await b.close(); }
