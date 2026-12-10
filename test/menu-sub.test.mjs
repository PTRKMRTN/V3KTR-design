// node test/menu-sub.test.mjs (v0.41.232): the submenu, the context menu and the tool that cannot be used, measured in a real browser (Edge) from dist/app.css with the repo's
// own fonts. The submenu is shut until its wrapper opens, sits beside its parent row with its first row level with it, and flips left with .is-left, in a plain pop and inside an
// open menu bar menu; the context pop is fixed where the app puts it; a disabled tool dims, takes no hover and keeps a full-strength focus ring.
// Each rule taken out of a copy of the CSS must make a check fail for its reason ("mutation changed nothing" is thrown, so a stale anchor cannot pass).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import dialogs from '../specimen/catalogue/dialogs.mjs';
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
const entry = dialogs.entries.find((e) => e.name === 'Submenu, context menu and a tool that cannot be used');
assert.ok(entry, 'the specimen has the submenu entry');
assert.ok(/vk-menu-sub[\s\S]*aria-haspopup="menu"[\s\S]*vk-menu-more/.test(entry.html), 'the specimen parent row has aria-haspopup and the arrow');
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="4" width="16" height="16"/></svg>';
const sub = (id) => `<div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Group</span></div><div class="vk-menu-sub" id="${id}" role="none"><div class="vk-menu-item" role="menuitem" tabindex="-1" aria-haspopup="menu"><span class="vk-menu-ic">${ICON}</span><span>Arrange</span><i class="vk-menu-more">▸</i></div><div class="vk-menu-pop" role="menu" style="min-width:160px"><div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Bring to front</span></div></div></div>`;
const page = (c, app) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="${FONTS}"><style>${c}</style><body data-app="${app}" style="margin:0;background:var(--bg-1);font-family:var(--sans)">
<div class="vk-menu is-open" style="position:absolute;left:300px;top:20px"><div class="vk-menu-pop" id="bar">${sub('s1')}</div></div>
<div style="position:absolute;left:300px;top:200px"><div class="vk-menu-pop" id="plain" style="display:block;position:relative;top:0">${sub('s2')}</div></div>
<div class="vk-menu-pop vk-menu-pop--ctx" id="ctx" style="left:640px;top:240px"><div class="vk-menu-item"><span>Duplicate</span></div></div>
<div style="position:absolute;left:40px;top:40px;display:flex;flex-direction:column;gap:4px"><button class="vk-vtools__t" id="on" aria-label="a">${ICON}</button><button class="vk-vtools__t" id="off" aria-disabled="true" aria-label="b">${ICON}</button><button class="vk-vtools__o" id="ooff" aria-disabled="true">Aa</button><button class="vk-vtools__bm" id="boff" aria-disabled="true" aria-label="c">${ICON}</button></div>
<div class="vk-vtools" style="position:absolute;left:120px;top:40px;right:auto;bottom:auto"><button class="vk-vtools__o" id="oref" aria-checked="true">Aa</button><button class="vk-vtools__o" id="oon" aria-checked="true" aria-disabled="true">Aa</button><button class="vk-vtools__t" id="tref" aria-pressed="true" aria-label="d">${ICON}</button><button class="vk-vtools__t" id="ton" aria-pressed="true" aria-disabled="true" aria-label="e">${ICON}</button><button class="vk-vtools__t vk-vtools__t--val" id="von" aria-pressed="true" aria-disabled="true">12</button><button class="vk-vtools__bm" id="bref" aria-checked="true" aria-label="f">${ICON}</button><button class="vk-vtools__bm" id="bon" aria-checked="true" aria-disabled="true" aria-label="g">${ICON}</button></div>`;
const file = join(tmpdir(), 'v3ktr-menu-sub-' + process.pid + '.html');
const b = await chromium.launch({ channel: 'msedge' });

async function measure(c) {
  const p = await b.newPage({ viewport: { width: 1000, height: 420 } }); const bad = [];
  const ok = (cond, m) => { if (!cond) bad.push(m); };
  const q = (sel) => p.evaluate((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { shadow: cs.boxShadow, x: r.x, y: r.y, r: r.right, w: r.width, h: r.height, display: cs.display, position: cs.position, z: cs.zIndex, color: cs.color, bg: cs.backgroundColor, outline: cs.outlineStyle, ow: parseFloat(cs.outlineWidth), op: cs.opacity }; }, sel);
  const alpha = (color) => { const m = color.match(/\/\s*([\d.]+)\)\s*$/) || color.match(/^rgba\([^)]*,\s*([\d.]+)\)$/); return m ? +m[1] : 1; };
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    writeFileSync(file, page(c, app)); await p.goto(pathToFileURL(file).href);
    await p.evaluate(() => document.fonts.load('12px Manrope')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(60);
    for (const [id, where] of [['s1', 'in a menu bar menu'], ['s2', 'in a plain pop']]) {
      ok((await q(`#${id} > .vk-menu-pop`)).display === 'none', `${app}: ${where} the submenu is shut at rest`);
      await p.evaluate((i) => document.getElementById(i).classList.add('is-open'), id);
      const row = await q(`#${id} > .vk-menu-item`), pop = await q(`#${id} > .vk-menu-pop`), first = await q(`#${id} > .vk-menu-pop > .vk-menu-item`);
      ok(pop.display === 'block', `${app}: ${where} .is-open shows the submenu`);
      ok(Math.abs(pop.x - row.r) <= 1, `${app}: ${where} it opens beside the row (${pop.x} vs ${row.r})`);
      ok(Math.abs(first.y - row.y) <= 1, `${app}: ${where} its first row is level with the parent row (${first.y} vs ${row.y})`);
      await p.evaluate((i) => document.querySelector(`#${i} > .vk-menu-pop`).classList.add('is-left'), id);
      const left = await q(`#${id} > .vk-menu-pop`);
      ok(Math.abs(left.r - row.x) <= 1, `${app}: ${where} .is-left opens it on the left (${left.r} vs ${row.x})`);
      const arrow = await q(`#${id} > .vk-menu-item > .vk-menu-more`);
      const gap = await p.evaluate((i) => getComputedStyle(document.querySelector(`#${i} > .vk-menu-item > .vk-menu-more`)).paddingLeft, id);
      ok(Math.abs(arrow.r - (row.r - 10)) <= 1 && gap === "18px", `${app}: ${where} the arrow sits at the row's right, 18px clear of the name (${arrow.r} vs ${row.r - 10}, ${gap})`);
      await p.evaluate((i) => { document.getElementById(i).classList.remove('is-open'); document.querySelector(`#${i} > .vk-menu-pop`).classList.remove('is-left'); }, id);
    }
    const ctx = await q('#ctx');
    ok(ctx.display === 'block' && ctx.position === 'fixed' && ctx.x === 640 && ctx.y === 240 && ctx.z === '9400', `${app}: the context pop is fixed where the app puts it (${ctx.display} ${ctx.position} ${ctx.x},${ctx.y} z ${ctx.z})`);
    const on = await q('#on');
    for (const id of ['off', 'ooff', 'boff']) {
      await p.mouse.move(900, 400);
      const rest = await q('#' + id);
      ok(Math.abs(alpha(rest.color) - 0.4) < 0.02, `${app}: #${id} a tool that cannot be used is dimmed to 40% (${rest.color})`);
      ok(rest.op === '1', `${app}: #${id} dims by colour, not the tile's opacity (${rest.op})`);
      await p.hover('#' + id);
      const hv = await q('#' + id);
      ok(hv.bg === rest.bg && hv.color === rest.color, `${app}: #${id} takes no hover (${rest.bg} -> ${hv.bg})`);
    }
    await p.mouse.move(900, 400);
    const rgb = (color) => { const n = color.match(/[\d.]+/g).map(Number); return color.startsWith('color(') ? n.slice(0, 3) : n.slice(0, 3).map((v) => v / 255); };
    const same = (x, y) => rgb(x).every((v, i) => Math.abs(v - rgb(y)[i]) < 0.01);
    const oref = await q('#oref'), tref = await q('#tref'), bref = await q('#bref');
    for (const hover of [false, true]) {
      const at = async (id) => { await p.mouse.move(900, 400); if (hover) await p.hover('#' + id); return q('#' + id); };
      const how = hover ? 'hovered' : 'at rest';
      const o = await at('oon');
      ok(o.bg === oref.bg && alpha(o.color) === 1 && !same(o.color, oref.color), `${app}: ${how} a checked option that cannot be used keeps its fill with a dimmed ink (${o.bg} ${o.color})`);
      const t = await at('ton');
      ok(Math.abs(alpha(t.color) - 0.45) < 0.02 && same(t.color, tref.color), `${app}: ${how} a pressed tool that cannot be used keeps the accent, dimmed (${t.color})`);
      const v = await at('von');
      ok(Math.abs(alpha(v.color) - 0.4) < 0.02 && !same(v.color, tref.color) && /inset/.test(v.shadow), `${app}: ${how} a pressed text tile that cannot be used dims its word and keeps its bar (${v.color} ${v.shadow})`);
      const bm = await at('bon');
      ok(bm.bg === bref.bg && alpha(bm.color) < 0.5, `${app}: ${how} a checked block tool that cannot be used keeps its fill (${bm.bg} vs ${bref.bg})`);
    }
    await p.mouse.move(900, 400);
    await p.hover('#on'); ok((await q('#on')).bg !== on.bg, `${app}: a live tool does change on hover`);
    await p.mouse.move(900, 400);
    await p.focus('#on'); await p.keyboard.press('Tab');
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
    const f = await q('#boff'); ok(f.outline !== 'none' && f.ow >= 2, `${app}: a disabled tool is focusable and ringed (${f.outline} ${f.ow})`);
  }
  await p.close(); return bad;
}
const base = await measure(css);
assert.deepEqual(base, [], 'the real CSS passes every check:\n' + base.join('\n'));
function mut(from, to) { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); }
const MUTANTS = [
  ['the submenu shows with its parent menu', mut('.vk-menu-sub > .vk-menu-pop,.vk-menu.is-open .vk-menu-sub > .vk-menu-pop{display:none;}', ''), /shut at rest/],
  ['.is-open does nothing', mut('.vk-menu-sub.is-open > .vk-menu-pop,.vk-menu.is-open .vk-menu-sub.is-open > .vk-menu-pop{display:block;}', ''), /\.is-open shows the submenu/],
  ['no top offset', mut('.vk-menu-sub > .vk-menu-pop{top:-5px;left:100%;}', '.vk-menu-sub > .vk-menu-pop{top:0;left:100%;}'), /level with the parent row/],
  ['no left flip', mut('.vk-menu-sub > .vk-menu-pop.is-left{left:auto;right:100%;}', ''), /opens it on the left/],
  ['the context pop not fixed', mut('.vk-menu-pop.vk-menu-pop--ctx{position:fixed;', '.vk-menu-pop.vk-menu-pop--ctx{'), /context pop is fixed/],
  ['no clear space before the arrow', mut('.vk-menu-more{margin-left:auto;padding-left:18px;', '.vk-menu-more{margin-left:auto;'), /arrow sits at the row's right/],
  ['a disabled tool not dimmed', mut('.vk-vtools__o[aria-disabled="true"]{color:color-mix(in srgb,var(--tx-1) 40%,transparent);cursor:default;}', '.vk-vtools__o[aria-disabled="true"]{cursor:default;}'), /dimmed to 40%/],
  ['a disabled tool still hovers', mut('.vk-vtools__t[aria-disabled="true"]:hover,.vk-vtools__o[aria-disabled="true"]:hover{background:var(--bg-3);color:color-mix(in srgb,var(--tx-1) 40%,transparent);}', ''), /takes no hover/],
  ['a checked option that is unusable goes pale', mut('.vk-vtools__o[aria-checked="true"][aria-disabled="true"],.vk-vtools__o[aria-checked="true"][aria-disabled="true"]:hover{background:var(--accent);color:color-mix(in srgb,var(--on-accent) 55%,var(--accent));}', ''), /checked option that cannot be used/],
  ['a pressed tool that is unusable loses its accent', mut('.vk-vtools__t[aria-pressed="true"][aria-disabled="true"],.vk-vtools__t[aria-pressed="true"][aria-disabled="true"]:hover{color:color-mix(in srgb,var(--accent) 45%,transparent);}', ''), /pressed tool that cannot be used/],
  ['a pressed text tile that is unusable turns accent', mut('.vk-vtools__t--val[aria-pressed="true"][aria-disabled="true"],.vk-vtools__t--val[aria-pressed="true"][aria-disabled="true"]:hover{color:color-mix(in srgb,var(--tx-1) 40%,transparent);}', ''), /pressed text tile that cannot be used/],
  ['a checked block tool loses its fill on hover', mut('.vk-vtools__bm[aria-checked="true"][aria-disabled="true"]:hover{background:var(--vk-push-on);}', ''), /hovered a checked block tool/],
];
for (const [name, c, expect] of MUTANTS) {
  const bad = await measure(c); assert.ok(bad.some((m) => expect.test(m)), `planted break "${name}" must fail "${expect}"; got: ${bad.slice(0, 3).join(' | ') || 'nothing'}`);
}
await b.close();
console.log(`menu-sub: the real CSS passes in 4 app colours, ${MUTANTS.length} planted breaks each fail for their reason`);
