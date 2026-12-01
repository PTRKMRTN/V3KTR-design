// node test/shared-gaps.test.mjs: four rules INCEPTOR had to re-declare (v0.41.207, INCEPTOR UI audit B5 to B8), measured in a real browser (Edge) from dist/app.css, in all four apps' themes.
// Mutants: each rule removed from the CSS text must make a check fail ("mutation changed nothing" is rethrown, so a stale anchor cannot pass).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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
const page = (c, app) => `<!doctype html><meta charset=utf-8><style>${c}</style><body data-app="${app}" style="margin:0;background:var(--bg-1)">
<div class="vk-menu-pop" style="position:static;display:block;width:240px">
 <div class="vk-menu-item" id="en"><span class="vk-menu-ic"><svg width="14" height="14"></svg></span><span>Enabled</span><span class="vk-menu-kbd">⌘E</span></div>
 <div class="vk-menu-item is-disabled" id="dis" tabindex="0" aria-disabled="true"><span class="vk-menu-ic"><svg width="14" height="14"></svg></span><span>Disabled</span><span class="vk-menu-kbd">⌘D</span></div></div>
<div style="display:flex;gap:12px;padding:12px;background:var(--bg-2)">
 <button class="vk-icon-tog" id="tog"><svg viewBox="0 0 24 24"></svg></button>
 <button class="vk-icon-tog" id="togd" aria-disabled="true"><svg viewBox="0 0 24 24"></svg></button>
 <button class="vk-icon-tog" id="togdp" aria-disabled="true" aria-pressed="true"><svg viewBox="0 0 24 24"></svg></button>
 <div class="vk-vscrub" id="vs"><i></i><b class="vk-vscrub__name" id="nm">PEN</b><span>3</span></div>
 <div class="vk-vtools"><button class="vk-vtools__t vk-vtools__t--val" id="tv"><span>Aa</span></button><button class="vk-vtools__t vk-vtools__t--val" id="tvp" aria-pressed="true"><span>Aa</span></button></div></div>`;
const b = await chromium.launch({ channel: 'msedge' });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
async function measure(c) {
  const p = await b.newPage({ viewport: { width: 700, height: 400 } }); const bad = [];
  for (const app of ['processor', 'kompositor', 'dimensor', 'inceptor']) {
    await p.setContent(page(c, app)); await p.waitForTimeout(80);
    const tok = (v, k) => p.evaluate(([vv, kk]) => { const d = document.createElement('div'); d.style[kk] = `var(${vv})`; document.body.append(d); const o = getComputedStyle(d)[kk]; d.remove(); return o; }, [v, k]);
    const cs = (sel, k) => p.evaluate(([s, kk]) => getComputedStyle(document.querySelector(s))[kk], [sel, k]);
    const tx2 = await tok('--tx-2', 'color'), tx1 = await tok('--tx-1', 'color'), tx0 = await tok('--tx-0', 'color'), bg4 = await tok('--bg-4', 'backgroundColor'), acc = await tok('--accent', 'backgroundColor');
    const none = 'rgba(0, 0, 0, 0)';
    await p.hover('#en'); await p.waitForTimeout(40);
    if ((await cs('#en', 'backgroundColor')) !== acc) bad.push(`${app}: an enabled item fills with the accent on hover (negative control)`);
    await p.hover('#dis'); await p.waitForTimeout(40);
    const d = { bg: await cs('#dis', 'backgroundColor'), c: await cs('#dis', 'color'), k: await cs('#dis .vk-menu-kbd', 'color'), i: await cs('#dis .vk-menu-ic', 'color') };
    if (d.bg !== none) bad.push(`${app}: a disabled item has no fill on hover (${d.bg})`);
    if (d.c !== tx2 || d.k !== tx2 || d.i !== tx2) bad.push(`${app}: a disabled item stays --tx-2 on hover, icon and shortcut too (${d.c}, ${d.k}, ${d.i})`);
    await p.mouse.move(600, 380);
    await p.keyboard.press('Tab'); await p.waitForTimeout(40);
    const f = { bg: await cs('#dis', 'backgroundColor'), c: await cs('#dis', 'color'), fv: await p.evaluate(() => document.activeElement === document.getElementById('dis') && document.getElementById('dis').matches(':focus-visible')) };
    if (!f.fv) bad.push(`${app}: the test could not put keyboard focus on the disabled item`);
    else if (f.bg !== bg4 || f.c !== tx1) bad.push(`${app}: a disabled item on keyboard focus is --bg-4 with --tx-1 (${f.bg}, ${f.c})`);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.hover('#tog'); await p.waitForTimeout(40);
    if ((await cs('#tog', 'backgroundColor')) === none) bad.push(`${app}: an enabled icon toggle fills on hover (negative control)`);
    await p.mouse.move(600, 380); await p.waitForTimeout(40);
    const rest = await cs('#togd', 'color'), restp = await cs('#togdp', 'color');
    const t = { op: await cs('#togd', 'opacity'), cur: await cs('#togd', 'cursor'), pe: await cs('#togd', 'pointerEvents') };
    await p.hover('#togd'); await p.waitForTimeout(40);
    const tb = await cs('#togd', 'backgroundColor'), hov = await cs('#togd', 'color');
    await p.hover('#togdp'); await p.waitForTimeout(40);
    const hovp = await cs('#togdp', 'color');
    if (hov !== rest) bad.push(`${app}: a disabled icon toggle keeps its colour on hover (${rest} then ${hov})`);
    if (hovp !== restp || restp !== acc.replace('rgb(', 'rgb(')) bad.push(`${app}: a disabled toggle that is also on keeps its accent, at rest and on hover (${restp} then ${hovp}, accent ${acc})`);
    if (t.op !== '0.38') bad.push(`${app}: a disabled icon toggle is .38 (${t.op})`);
    if (t.cur !== 'default' || t.pe === 'none') bad.push(`${app}: a disabled icon toggle keeps the pointer for its tip and shows the default cursor (${t.cur}, ${t.pe})`);
    if (tb !== none) bad.push(`${app}: a disabled icon toggle does not fill on hover (${tb})`);
    const nm = { c: await cs('#nm', 'color'), w: await cs('#nm', 'fontWeight'), s: await cs('#nm', 'fontSize'), pos: await cs('#nm', 'position') };
    if (nm.c !== tx1 || nm.w !== '600' || nm.s !== '9px' || nm.pos !== 'relative') bad.push(`${app}: a narrow scrub's name is --tx-1, 600 9px, above the fill (${nm.c}, ${nm.w}, ${nm.s}, ${nm.pos})`);
    const pr = { c: await cs('#tvp', 'color'), sh: await cs('#tvp', 'boxShadow'), shu: await cs('#tv', 'boxShadow') };
    if (pr.c !== tx0) bad.push(`${app}: a pressed text tile keeps --tx-0 text (${pr.c})`);
    if (!pr.sh.includes('inset') || !pr.sh.includes(acc)) bad.push(`${app}: a pressed text tile shows an inset accent bar (${pr.sh})`);
    if (pr.shu !== 'none') bad.push(`${app}: an unpressed text tile has no bar (${pr.shu})`);
  }
  await p.close(); return bad;
}
const sub = (from, to) => { if (!css.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return css.replace(from, () => to); };
try {
  const bad = await measure(css); ok(!bad.length, bad.join('; '));
  for (const [name, c] of [
    ['a disabled item fills on hover again', sub('.vk-menu-item.is-disabled:hover,.vk-menu-item.is-disabled.is-hover{background:none;color:var(--tx-2);}', '')],
    ['a disabled item has no keyboard cursor', sub('.vk-menu-item.is-disabled:focus-visible{background:var(--bg-4);color:var(--tx-1);}', '')],
    ['a disabled icon toggle is not dimmed', sub('.vk-icon-tog[aria-disabled="true"]{opacity:.38;cursor:default;}', '')],
    ['a disabled icon toggle fills on hover', sub('.vk-icon-tog[aria-disabled="true"]:hover,.vk-icon-tog[aria-disabled="true"].is-hover{background:none;color:var(--tx-2);}', '')],
    ['a disabled icon toggle brightens its icon on hover (color:inherit)', sub('{background:none;color:var(--tx-2);}\n.vk-icon-tog[aria-disabled="true"][aria-pressed', '{background:none;color:inherit;}\n.vk-icon-tog[aria-disabled="true"][aria-pressed')],
    ['a disabled toggle that is also on loses its accent on hover', sub('.vk-icon-tog[aria-disabled="true"][aria-pressed="true"]:hover,.vk-icon-tog[aria-disabled="true"].is-on:hover,.vk-icon-tog[aria-disabled="true"][aria-pressed="true"].is-hover{color:var(--accent);}', '')],
    ['a narrow scrub name loses its colour', sub('.vk-vscrub__name{position:relative;font:inherit;color:var(--tx-1);}', '')],
    ['a pressed text tile is accent text again', sub('.vk-vtools__t--val[aria-pressed="true"]{color:var(--tx-0);box-shadow:inset 0 -2px 0 var(--accent);}', '')],
  ]) { let failed = false; try { const r = await measure(c); failed = r.length > 0; } catch (e) { if (/mutation changed nothing/.test(String(e))) throw e; failed = true; } ok(failed, 'the test must fail when: ' + name); }
  console.log(`shared-gaps: ${n} checks passed`);
} catch (e) { console.error(String(e.message || e).slice(0, 1500)); process.exitCode = 1; } finally { await b.close(); }
