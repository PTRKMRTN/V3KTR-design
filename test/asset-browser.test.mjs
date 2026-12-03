// node test/asset-browser.test.mjs: the asset browser shell, licence tags, credit line and Licences dialog (v0.41.195): app/asset-browser.css, drawn with the REAL tokens and bundle in an app theme.
// The measurements are the rule in AGENTS.md "Asset browser shell": a text row is 34px and a specimen row 44px, rows 4px apart, the header and every row on one column grid, hover and selected tints over --bg-2,
// the keyboard cursor ring inside the row, a licence tag neutral and the limiting one caution, a credit line cut with an ellipsis, a licence set resting on --bg-3.
// Every check also runs against deliberate MUTANTS of the CSS (a rule removed or changed): each must fail at least one check, so a test that cannot fail cannot pass quietly.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire('E:/00 CLAUDE APPS/V3KTR-kompositor/package.json')('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
// normalised: a checkout with CRLF line endings must read the same text as one with LF (the mutant anchors below use \n)
const css = (readFileSync(ROOT + 'tokens.css', 'utf8') + readFileSync(ROOT + 'themes/themes.css', 'utf8') + readFileSync(ROOT + 'dist/app.css', 'utf8')).replace(/\r\n/g, '\n');
assert.ok(css.includes('.vk-ab__row'), 'dist/app.css carries app/asset-browser.css (run node scripts/build-dist.mjs)');
const COLS = '26px minmax(150px,1fr) minmax(180px,1.8fr) 84px 96px 54px';
const row = (cls, extra = '') => `<div class="vk-ab__row ${cls}" role="option"><span class="vk-ab__lead${extra}">★</span><span class="vk-ab__name"><b>Space Mono with a name long enough to be cut by the column edge</b><small>Shared · 4 styles</small></span><span class="vk-ab__prev" style="font-family:monospace">Hamburgefonstiv</span><span class="vk-ab__cell">Mono</span><span><span class="vk-tag vk-tag--lic">OFL 1.1</span></span><button class="vk-btn vk-btn--compact vk-ab__act">Use</button></div>`;
// the page loads the repo's own fonts: a width test must not depend on what the machine has installed (without JetBrains Mono the tag fits one line and the wrap mutant survives)
const FONTS = pathToFileURL(ROOT + 'fonts/fonts.css').href;
const load = async (p, html) => { const file = join(tmpdir(), 'v3ktr-asset-browser-' + process.pid + '.html'); writeFileSync(file, html); await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.load('11px "JetBrains Mono"')); await p.evaluate(() => document.fonts.ready); };
const page = (c, app = 'processor') => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;background:#161616;font:var(--fs-body)/1.35 var(--sans);color:var(--tx-1)">
<div id="shell" class="vk-ab" style="width:1000px;height:auto;--ab-cols:${COLS};display:block;padding:20px">
  <div class="vk-ab__cols" id="cols"><span></span><span>Family</span><span>Preview</span><span>Category</span><span>Licence</span><span></span></div>
  <div class="vk-ab__rows" id="rows" tabindex="0" role="listbox">${row('vk-ab__row--specimen', ' is-on')}${row('vk-ab__row--specimen is-selected is-cursor')}${row('vk-ab__row--specimen')}<div id="plain">${row('')}${row('')}</div></div>
  <div class="vk-ab__rows" id="cur">${row('is-selected is-current', ' is-on')}${row('is-current', ' is-on')}${row('is-selected')}${row('is-current')}</div>
</div>
<div style="padding:20px;display:flex;gap:10px;align-items:center;width:200px"><span id="tagA" class="vk-tag vk-tag--lic">CC BY 4.0 with more words than fit</span><span id="tagB" class="vk-tag vk-tag--lic vk-tag--nc">CC BY-NC 4.0</span></div>
<div class="vk-store-detail" id="det" style="width:420px"><span class="vk-store-detail__name">Kiwi</span><span class="vk-store-detail__credit" id="cred">"Kiwi Soda" by Pixel Sagas, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://example.org/kiwi-soda-and-a-long-path</span></div>
<div class="vk-modal" style="width:520px"><div class="vk-licences"><div class="vk-lic" id="lic"><div class="vk-lic__head"><span class="vk-lic__name">Shared fonts<small>155 families</small></span><span class="vk-tag vk-tag--lic">OFL 1.1</span><a href="#" id="lica">Source</a><button class="vk-btn vk-btn--compact">Licence text</button></div><pre class="vk-lic__text vk-copyable" id="lt" hidden>text</pre><pre class="vk-lic__text vk-copyable" id="lt2">open text</pre></div></div></div>`;
// v0.41.217: appended to the page: a lead that is a button beside a span lead, a button title beside a menu title, and an empty view in a list beside one in a narrow panel
const WORDS = 'Press the star beside a sound to keep it here. Favourites stay on this computer, in this browser.';
const extra = `<div style="padding:20px"><div class="vk-ab__rows" style="width:1000px;--ab-cols:${COLS}"><div class="vk-ab__row"><span class="vk-ab__lead" id="spanLead">▶</span><span>a</span></div><div class="vk-ab__row"><button type="button" class="vk-ab__lead" id="btnLead" aria-label="Play">▶</button><span>b</span></div></div>
<div class="vk-topbar" style="width:600px"><div class="vk-menu" id="divMenu">File</div><button type="button" class="vk-menu" id="btnMenu" aria-pressed="false">Library</button><button type="button" class="vk-menu" id="onMenu" aria-pressed="true">Library</button></div>
<div class="vk-topbar" style="width:600px"><div class="vk-menu">File</div><span style="flex:1"></span><div><button type="button" class="vk-menu" id="endMenu" aria-pressed="false">Library</button></div></div>
<div class="vk-ab__msg" style="width:700px"><div class="vk-empty"><div class="vk-empty__body" id="listWords">${WORDS}</div></div></div><div class="vk-empty" style="width:700px"><div class="vk-empty__body" id="panelWords">${WORDS}</div></div></div>`;
async function parts(c) {
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); await load(p, page(c).replace(/$/, extra)); await p.waitForTimeout(200);
  const g = await p.evaluate(() => { const q = (i) => document.getElementById(i), cs = (e) => getComputedStyle(e), r = (e) => e.getBoundingClientRect(), box = (e) => [cs(e).borderTopWidth, cs(e).backgroundColor].join(' ');
    const type = (e) => [cs(e).fontFamily, cs(e).fontSize, cs(e).color].join(' | '), title = (e) => [cs(e).fontFamily, cs(e).fontSize, cs(e).fontWeight, cs(e).paddingLeft, Math.round(r(e).height), Math.round(r(e).top)].join(' | ');
    const d = document.createElement('div'); d.style.color = 'var(--hover)'; document.body.appendChild(d); const hover = cs(d).color; d.remove();
    return { leadBox: box(q('btnLead')), leadH: r(q('btnLead')).height, leadW: r(q('btnLead')).width, leadType: type(q('btnLead')), spanType: type(q('spanLead')), leadCur: cs(q('btnLead')).cursor,
      menuBox: box(q('btnMenu')), menuTitle: title(q('btnMenu')), divTitle: title(q('divMenu')), menuCol: cs(q('btnMenu')).color, divCol: cs(q('divMenu')).color, onCol: cs(q('onMenu')).color, hover, endGap: (() => { const e = q('endMenu'), bar = e.closest('.vk-topbar'), t = document.createRange(); t.selectNodeContents(e); return [Math.round(r(bar).right - t.getBoundingClientRect().right), parseFloat(cs(bar).paddingRight), cs(q('btnMenu')).marginRight]; })(), listW:r(q('listWords')).width, panelW: r(q('panelWords')).width }; });
  const bad = [], ok = (cond, m) => { if (!cond) bad.push(m); }, clear = '0px rgba(0, 0, 0, 0)';
  ok(g.leadBox === clear && g.leadCur === 'pointer', `a button lead has no browser box and the pointer (${g.leadBox}, ${g.leadCur})`);
  ok(g.leadH === 28 && g.leadW === 26, `a button lead is the column wide and 28px high (${g.leadW}x${g.leadH})`);
  ok(g.leadType === g.spanType, `a button lead reads as a span lead (${g.leadType} against ${g.spanType})`);
  ok(g.menuBox === clear, `a button title has no browser box (${g.menuBox})`);
  ok(g.menuTitle === g.divTitle && g.menuCol === g.divCol, `a button title is set as a menu title (${g.menuTitle} ${g.menuCol} against ${g.divTitle} ${g.divCol})`);
  ok(g.onCol === g.hover && g.onCol !== g.menuCol, `an open one takes the hover colour (${g.onCol}, ${g.hover}, ${g.menuCol})`);
  ok(g.endGap[0] === g.endGap[1] && g.endGap[1] === 22 && g.endGap[2] === '0px', `at the bar's right end the word ends on the window margin, and only there (${g.endGap})`);
  ok(g.listW > g.panelW * 1.6 && g.listW <= 460, `an empty view's words run wider in a list than in a panel (${g.listW} against ${g.panelW})`);
  for (const id of ['btnLead', 'btnMenu']) { await p.evaluate((i) => { const e = document.getElementById(i); const a = document.createElement('span'); a.tabIndex = 0; a.id = 'before-' + i; e.before(a); a.focus(); }, id); await p.keyboard.press('Tab');
    const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return [e.id, s.outlineStyle, s.outlineOffset]; }); ok(f[0] === id && f[1] === 'solid' && f[2] === '-2px', `the keyboard ring on ${id} is drawn inside (${f})`); await p.evaluate((i) => document.getElementById('before-' + i).remove(), id); }
  await p.close();
  return bad;
}
const b = await chromium.launch({ channel: 'msedge' });
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
// every check returns a list of failures ('' = none) so a mutant can be required to produce at least one
async function checks(c) {
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); await load(p, page(c)); await p.waitForTimeout(250);
  const bad = [];
  const g = await p.evaluate(() => { const r = (e) => e.getBoundingClientRect(), q = (s) => document.querySelector(s), qa = (s) => [...document.querySelectorAll(s)], cs = (e, k) => getComputedStyle(e)[k];
    const sp = qa('#rows > .vk-ab__row'), pl = qa('#plain .vk-ab__row'), hc = [...q('#cols').children], rc = [...sp[0].children];
    const tagB = q('#tagB'), tagA = q('#tagA'), cred = q('#cred'), lic = q('#lic'), bold = q('#rows .vk-ab__name b');
    const tok = (prop, v) => { const d = document.createElement('div'); d.style.cssText = prop + ':' + v; document.body.appendChild(d); const o = getComputedStyle(d)[prop === 'background-color' ? 'backgroundColor' : 'color']; d.remove(); return o; };
    const cur = qa('#cur .vk-ab__row'), ltb = q('#lt2');
    return { spH: r(sp[0]).height, plH: r(pl[0]).height, spPitch: r(sp[1]).top - r(sp[0]).top, plPitch: r(pl[1]).top - r(pl[0]).top,
      colX: hc.map((e, i) => Math.round(r(e).left - r(rc[i]).left)), rest: cs(sp[2], 'backgroundColor'), sel: cs(sp[1], 'backgroundColor'),
      starOn: cs(sp[0].querySelector('.vk-ab__lead'), 'color'), starOff: cs(sp[2].querySelector('.vk-ab__lead'), 'color'),
      tagAc: cs(tagA, 'color'), tagBc: cs(tagB, 'color'), tagAh: r(tagA).height, tagBh: r(tagB).height, tagAnow: cs(tagA, 'whiteSpace'),
      credOver: cred.scrollWidth > cred.clientWidth, credTO: cs(cred, 'textOverflow'), credSel: cs(cred, 'userSelect'),
      licBg: cs(lic, 'backgroundColor'), licA: cs(q('#lica'), 'color'), licAfs: cs(q('#lica'), 'fontSize'), licNamefs: cs(q('.vk-lic__name'), 'fontSize'), licAdec: cs(q('#lica'), 'textDecorationLine'), licAcur: cs(q('#lica'), 'cursor'), ltHidden: cs(q('#lt'), 'display'), lt2: cs(q('#lt2'), 'display'), lt2Sel: cs(q('#lt2'), 'userSelect'),
      bg3: tok('background-color', 'var(--bg-3)'), tx1: tok('color', 'var(--tx-1)'), accent: tok('color', 'var(--accent)'), tx0: tok('color', 'var(--tx-0)'), curName: cs(cur[1].querySelector('.vk-ab__name b'), 'color'), selSmall: cs(cur[0].querySelector('small'), 'color'), selCell: cs(cur[0].querySelector('.vk-ab__cell'), 'color'), selLead: cs(cur[2].querySelector('.vk-ab__lead'), 'color'), selLeadOn: cs(cur[0].querySelector('.vk-ab__lead'), 'color'), selCurName: cs(cur[0].querySelector('.vk-ab__name b'), 'color'), tagBbg: cs(tagB, 'backgroundColor'), tagAbg: cs(tagA, 'backgroundColor'), ltMax: cs(ltb, 'maxHeight'), ltOv: cs(ltb, 'overflowY'),
      boldTO: cs(bold, 'textOverflow'), boldCut: bold.scrollWidth > bold.clientWidth, prevSize: cs(sp[0].querySelector('.vk-ab__prev'), 'fontSize'), bg2: cs(q('#shell'), 'backgroundColor') }; });
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  ok(g.spH === 44 && g.plH === 34, `rows: specimen 44, text 34 (${g.spH}, ${g.plH})`);
  ok(g.spPitch === 48 && g.plPitch === 38, `rows are 4px apart: pitch 48 and 38 (${g.spPitch}, ${g.plPitch})`);
  ok(g.colX.every((x) => Math.abs(x) <= 1), `the header columns sit over the row columns (${g.colX})`);
  ok(g.rest !== g.sel, `a selected row tints over the rest (${g.rest} / ${g.sel})`);
  ok(g.starOn !== g.starOff, 'a leading action that is on takes the accent');
  ok(g.tagAc === g.tagBc ? false : g.tagBc === rgb('#f9c200'), `a limiting licence tag is the caution colour (${g.tagBc})`);
  ok(g.tagAc !== rgb('#f9c200'), 'an open licence tag is not caution');
  ok(g.tagAh === g.tagBh, `a licence tag never wraps (${g.tagAh}, ${g.tagBh}, ${g.tagAnow})`);
  ok(g.credOver && g.credTO === 'ellipsis' && g.credSel === 'text', `the credit line is cut with an ellipsis and selectable (${g.credOver}, ${g.credTO}, ${g.credSel})`);
  ok(g.licA === g.tx1 && g.licAdec === 'underline' && g.licAcur === 'pointer', `the Source link in a licence set is --tx-1, underlined, with the pointer (${g.licA} against ${g.tx1}, ${g.licAdec}, ${g.licAcur})`);
  ok(g.licAfs === g.licNamefs && g.licAfs === '11.5px', `the link is the name's size, 11.5px (${g.licAfs} against ${g.licNamefs})`);
  ok(g.licBg === g.bg3, `a licence set rests on --bg-3 (${g.licBg} against ${g.bg3})`);
  ok(g.curName === g.accent, `the item in use takes the accent at rest (${g.curName} against ${g.accent})`);
  ok([g.selSmall, g.selCell, g.selLead, g.selLeadOn, g.selCurName].every((x) => x === g.tx0), `everything on a selected row is --tx-0 (${[g.selSmall, g.selCell, g.selLead, g.selLeadOn, g.selCurName]})`);
  ok(g.tagBbg !== g.tagAbg, `the caution tag has its own tinted ground (${g.tagBbg} against ${g.tagAbg})`);
  ok(g.ltMax === '160px' && g.ltOv === 'auto', `the licence text box scrolls at 160px (${g.ltMax}, ${g.ltOv})`);
  ok(g.ltHidden === 'none' && g.lt2 === 'block' && g.lt2Sel === 'text', `licence text is hidden until opened, then selectable (${g.ltHidden}, ${g.lt2}, ${g.lt2Sel})`);
  ok(g.boldCut && g.boldTO === 'ellipsis', 'a long name is cut with an ellipsis');
  ok(g.prevSize === '22px', `the specimen is 22px (${g.prevSize})`);
  // hover tints over the row; the keyboard cursor draws its ring inside
  await p.hover('#rows > .vk-ab__row:nth-child(3)'); await p.waitForTimeout(120);
  const h = await p.evaluate(() => [getComputedStyle(document.querySelector('#rows > .vk-ab__row:nth-child(3)')).backgroundColor, getComputedStyle(document.querySelector('#rows > .vk-ab__row:nth-child(1)')).backgroundColor]);
  ok(h[0] !== h[1], `hover tints a row (${h[0]} against ${h[1]})`);
  await p.keyboard.press('Tab'); await p.waitForTimeout(120);
  const ring = await p.evaluate(() => { const e = document.querySelector('.vk-ab__row.is-cursor'); const s = getComputedStyle(e); return [document.activeElement.id, s.outlineStyle, s.outlineOffset]; });
  ok(ring[0] === 'rows' && ring[1] !== 'none' && ring[2] === '-2px', `the keyboard cursor ring sits inside the row (${ring})`);
  await p.close();
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) bad.push(...await contrast(c, app));
  bad.push(...await parts(c));
  return bad;
}
// WCAG contrast of what is printed on a selected row and on a hovered item in use, measured from computed styles in each app's theme (4.5 for text, 3 for the star)
async function contrast(c, app) {
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); await load(p, page(c, app)); await p.waitForTimeout(200);
  await p.hover('#cur .vk-ab__row:nth-child(2)'); await p.waitForTimeout(120);
  const r = await p.evaluate(() => { const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = (col) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = col; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = ([R, G, B]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(R) + 0.7152 * f(G) + 0.0722 * f(B); };
    const ratio = (a, bb) => { const x = lum(rgba(a)), y = lum(rgba(bb)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const row = [...document.querySelectorAll('#cur .vk-ab__row')], cs = (e) => getComputedStyle(e), col = (e) => cs(e).color, bg = (e) => cs(e).backgroundColor, q = (e, s) => e.querySelector(s);
    const licEl = document.getElementById('lic');
    return { 'licence source link': ratio(col(q(document, '#lica')), bg(licEl)), 'selected meta': ratio(col(q(row[0], 'small')), bg(row[0])), 'selected facet': ratio(col(q(row[0], '.vk-ab__cell')), bg(row[0])), 'selected item in use': ratio(col(q(row[0], '.vk-ab__name b')), bg(row[0])),
      'selected star (on)': ratio(col(q(row[0], '.vk-ab__lead')), bg(row[0])), 'selected star': ratio(col(q(row[2], '.vk-ab__lead')), bg(row[2])),
      'hovered item in use': ratio(col(q(row[1], '.vk-ab__name b')), bg(row[1])), 'hovered star (on)': ratio(col(q(row[1], '.vk-ab__lead')), bg(row[1])) }; });
  await p.close();
  return Object.entries(r).filter(([k, v]) => v < (/star/.test(k) ? 3 : 4.5)).map(([k, v]) => `${app}: ${k} is ${v.toFixed(2)}:1 (needs ${/star/.test(k) ? 3 : 4.5})`);
}
let n = 0;
const real = await checks(css); assert.deepEqual(real, [], 'the real CSS passes every check:\n' + real.join('\n')); n++; console.log('  checks pass');
const rm = (re) => { const o = css.replace(re, ''); assert.ok(o.length < css.length, 'the mutation changed nothing: ' + re); return o; };
const sub = (a, b) => { assert.ok(css.includes(a), 'the mutation changed nothing: ' + a); return css.replace(a, b); };
const mutants = [
  ['the specimen row is as short as a text row', () => rm(/\.vk-ab__row--specimen\{height:44px;\}/)],
  ['rows touch each other', () => sub('.vk-ab__row + .vk-ab__row{margin-top:4px;}', '.vk-ab__row + .vk-ab__row{margin-top:0;}')],
  ['the row grid ignores --ab-cols', () => sub('display:grid;grid-template-columns:var(--ab-cols);gap:10px;align-items:center;\n  background:var(--bg-2)', 'display:grid;grid-template-columns:30px 1fr 1fr 1fr 1fr 1fr;gap:10px;align-items:center;\n  background:var(--bg-2)').replace(/\r?\n/g, '\n')],
  ['a selected row does not tint', () => rm(/\.vk-ab__row\.is-selected\{[^}]*\}/)],
  ['hover does not tint a row', () => rm(/\.vk-ab__row:hover\{background[^}]*\}/)],
  ['a limiting licence is not caution', () => rm(/\.vk-tag--lic\.vk-tag--nc\{[^}]*\}/)],
  ['a licence tag wraps', () => sub('.vk-tag--lic{white-space:nowrap;flex:none;', '.vk-tag--lic{')],
  ['the credit line is not cut', () => sub('white-space:nowrap;overflow:hidden;text-overflow:ellipsis;user-select:text;}', 'user-select:text;}')],
  ['the credit line cannot be selected', () => sub('text-overflow:ellipsis;user-select:text;}', 'text-overflow:ellipsis;}')],
  ['the cursor ring is drawn outside', () => sub('outline-offset:-2px;}\n.vk-ab__lead', 'outline-offset:2px;}\n.vk-ab__lead').replace(/\r?\n/g, '\n')],
  ['a selected row keeps grey text', () => rm(/\.vk-ab__row\.is-selected \.vk-ab__name small,[^{]*\{color:var\(--tx-0\);\}/)],
  ['a hovered item in use keeps the accent', () => sub(',.vk-ab__row:hover .vk-ab__lead.is-on,.vk-ab__row:hover.is-current .vk-ab__name b{color:var(--tx-0);}', '{color:var(--tx-0);}')],
  ['the licence Source link keeps the browser colour', () => sub('.vk-lic a{color:var(--tx-1);font-size:var(--fs-row);text-decoration:underline;cursor:pointer;}', '')],
  ['the licence Source link takes the page size', () => sub('.vk-lic a{color:var(--tx-1);font-size:var(--fs-row);', '.vk-lic a{color:var(--tx-1);')],
  ['a licence set has no ground', () => sub('.vk-lic{background:var(--bg-3);padding:8px 10px;}', '.vk-lic{padding:8px 10px;}')],
  ['the item in use has no accent', () => sub('.vk-ab__row.is-current .vk-ab__name b{color:var(--accent);}', '')],
  ['the caution tag keeps the neutral tint', () => sub('background:color-mix(in srgb,var(--status-caution) 12%,var(--bg-0));', '')],
  ['the licence text box has no scroll cap', () => sub('max-height:160px;', '')],
  ['the specimen is not 22px', () => sub('.vk-ab__prev{font-size:22px;', '.vk-ab__prev{font-size:13px;')],
  ['a button lead keeps the browser box', () => rm(/button\.vk-ab__lead\{[^}]*\}/)],
  ['a button lead has no ring of its own', () => rm(/button\.vk-ab__lead:focus-visible\{[^}]*\}/)],
  ['a button title keeps the browser box', () => rm(/button\.vk-menu\{[^}]*\}/)],
  ['the Library word sits inside the margin', () => rm(/\.vk-topbar button\.vk-menu\[aria-pressed\]:last-child\{[^}]*\}/)],
  ['an open title looks closed', () => rm(/\.vk-menu\[aria-pressed="true"\]\{[^}]*\}/)],
  ['a button title has no ring of its own', () => rm(/button\.vk-menu:focus-visible\{[^}]*\}/)],
  ['the words in a list are as narrow as in a panel', () => rm(/\.vk-ab__msg \.vk-empty__body\{[^}]*\}/)],
  ['a name is not cut', () => sub('.vk-ab__name b{display:block;color:var(--tx-0);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}', '.vk-ab__name b{display:block;color:var(--tx-0);font-weight:600;}')],
];
for (const [name, make] of mutants) { let c; try { c = make(); } catch (e) { if (/changed nothing/.test(e.message)) throw e; throw e; } const bad = await checks(c); assert.ok(bad.length > 0, 'MUTANT NOT CAUGHT: ' + name); n++; console.log('  mutant caught: ' + name); }
await b.close();
console.log(`asset browser: ${n} runs (the real CSS and ${mutants.length} mutants), every mutant caught`);
