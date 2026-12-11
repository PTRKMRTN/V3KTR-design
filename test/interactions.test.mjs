// node test/interactions.test.mjs: interactions/menu.js and interactions/toast.js in a real browser (Edge).
// Menu: roles, roving tabindex, ← → Home End along the bar, ↓/Enter/Space/↑ open, ↑ ↓ wrap inside, Enter runs a row
// (and focus goes back to the title first), a disabled row doesn't run, ← → inside open the neighbour, Esc closes and
// returns to the title, aria-expanded follows, a handled key never reaches the app.
// Toast: template text, role status / alert, one at a time, auto-close, held while hovered, Esc closes, news read once by an announcer that is there before the words.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const menu = (name, rows) => `<div class="vk-menu" id="m-${name}">${name}<div class="vk-menu-pop">${rows}</div></div>`;
const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/dist/app.css">
<body data-app="processor" style="background:#212121">
<div class="vk-topbar"><div class="vk-menubar" id="bar" style="display:contents">
${menu('File', '<div class="vk-menu-item" id="f-new">New</div><div class="vk-menu-sep"></div><div class="vk-menu-item is-disabled" id="f-dis">Render</div><div class="vk-menu-item" id="f-save">Save</div>')}
${menu('Edit', '<div class="vk-menu-item" id="e-undo">Undo</div><div class="vk-menu-item" id="e-redo">Redo</div>')}
${menu('View', '<div class="vk-menu-item" id="v-help"><span class="vk-menu-check" data-helper>✓</span><span>Helper Text</span></div>')}
</div></div>
<script type="module">
import { installMenubar } from '/interactions/menu.js';
import { toast } from '/interactions/toast.js';
window.ran = []; window.appKeys = 0; window.toast = toast;
document.querySelectorAll('.vk-menu').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) { const o = m.classList.contains('is-open'); document.querySelectorAll('.vk-menu').forEach((x) => x.classList.remove('is-open')); if (!o) m.classList.add('is-open'); } }));
document.querySelectorAll('.vk-menu-item').forEach((r) => r.addEventListener('click', () => { window.ran.push(r.id); document.querySelectorAll('.vk-menu').forEach((x) => x.classList.remove('is-open')); }));   // like the apps: running a row closes the menu
document.addEventListener('keydown', () => window.appKeys++);
installMenubar(document.getElementById('bar'));
window.ready = true;
</script>`;
let MUT = null;   // { file, from, to }: a mutant of one served file (the pinned-pill guards below must each fail without their line)
const srv = createServer(async (q, s) => {
  if (q.url === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(PAGE); }
  try { let d = await readFile(ROOT + q.url.slice(1));
    if (MUT && q.url.endsWith(MUT.file)) { const t = d.toString().replace(/\r\n/g, '\n'); if (!t.includes(MUT.from)) throw new Error('mutation changed nothing: ' + MUT.from.slice(0, 50)); d = t.replace(MUT.from, () => MUT.to); } s.writeHead(200, { 'content-type': q.url.endsWith('.js') ? 'text/javascript' : 'text/css' }); s.end(d); }
  catch { s.writeHead(404); s.end(); }
});
await new Promise((r) => srv.listen(0, r));
const b = await chromium.launch({ channel: 'msedge' });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
try {
  const p = await b.newPage(); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.ready);
  const focus = () => p.evaluate(() => document.activeElement?.id || document.activeElement?.className);
  const attr = (id, a) => p.evaluate(([id, a]) => document.getElementById(id).getAttribute(a), [id, a]);
  ok(await attr('bar', 'role') === 'menubar' && await attr('m-File', 'role') === 'menuitem' && await attr('f-new', 'role') === 'menuitem', 'roles');
  ok(await attr('v-help', 'role') === 'menuitemcheckbox', 'a row with a data-* check is a menuitemcheckbox');
  ok(await attr('m-File', 'tabindex') === '0' && await attr('m-Edit', 'tabindex') === '-1', 'roving tabindex: one title in the tab order');
  await p.mouse.click(5, 300);   // Tab starts from the last click point (found by DIMENSOR): start from the page, not wherever the cursor was
  await p.keyboard.press('Tab'); ok(await focus() === 'm-File', 'Tab reaches File');
  await p.keyboard.press('ArrowRight'); ok(await focus() === 'm-Edit' && await attr('m-Edit', 'tabindex') === '0', '→ moves along the bar');
  await p.keyboard.press('End'); ok(await focus() === 'm-View', 'End');
  await p.keyboard.press('Home'); ok(await focus() === 'm-File', 'Home');
  const before = await p.evaluate(() => window.appKeys);
  await p.keyboard.press('ArrowDown'); ok(await focus() === 'f-new' && await attr('m-File', 'aria-expanded') === 'true', '↓ opens on the first row, aria-expanded');
  ok(await p.evaluate(() => window.appKeys) === before, 'a handled key never reaches the app');
  await p.keyboard.press('ArrowUp'); ok(await focus() === 'f-save', '↑ wraps to the last row');
  await p.keyboard.press('ArrowDown'); ok(await focus() === 'f-new', '↓ wraps to the first row');
  await p.keyboard.press('ArrowRight'); ok(await focus() === 'e-undo' && await attr('m-File', 'aria-expanded') === 'false', '→ inside opens the neighbour, closes this one');
  await p.keyboard.press('Escape'); ok(await focus() === 'm-Edit' && await attr('m-Edit', 'aria-expanded') === 'false', 'Esc closes and returns to the title');
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); ok(await focus() === 'f-save', '↑ on a title opens on the last row');
  await p.keyboard.press('ArrowUp'); ok(await focus() === 'f-dis', 'disabled rows are still reachable');
  await p.keyboard.press('Enter'); ok(!(await p.evaluate(() => window.ran.includes('f-dis'))), 'a disabled row does not run');
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  ok(await p.evaluate(() => window.ran.includes('f-save')) && await focus() === 'm-File', 'Enter runs the row; focus is back on the title');
  // aria-checked follows a check mark that changes while the menu is open
  await p.keyboard.press('End'); await p.keyboard.press('ArrowDown');
  ok(await attr('v-help', 'aria-checked') === 'true', 'checked row reads aria-checked=true');
  await p.evaluate(() => { document.querySelector('#v-help .vk-menu-check').textContent = ''; }); await p.waitForTimeout(30);
  ok(await attr('v-help', 'aria-checked') === 'false', 'aria-checked updates while the menu is open');
  await p.keyboard.press('Escape'); await p.mouse.click(5, 300);
  // toast
  await p.evaluate(() => window.toast({ what: "Couldn't read that file.", todo: 'Try a PNG, JPG or WebP.' }, { kind: 'error', ms: 400 }));
  const t = () => p.evaluate(() => [...document.querySelectorAll('.vk-toast')].map((x) => [x.getAttribute('role'), x.textContent]));
  let ts = await t(); ok(ts.length === 1 && ts[0][0] === 'alert' && ts[0][1] === "Couldn't read that file. Try a PNG, JPG or WebP.", 'error toast: template text, role alert');
  await p.evaluate(() => window.toast('Saved', { ms: 300 })); ts = await t(); ok(ts.length === 1 && ts[0][0] === 'status' && ts[0][1] === 'Saved', 'one at a time; news is role status');
  await p.waitForTimeout(450); ok((await t()).length === 0, 'closes on its own');
  // 5000 ms: on a busy machine the hover could land after a shorter toast had already closed (250 ms, seen 2026-11-16; 1500 ms, seen 2026-12-04)
  await p.evaluate(() => window.toast('Held', { ms: 5000 })); await p.hover('.vk-toast'); await p.waitForTimeout(5400); ok((await t()).length === 1, 'held while hovered');
  await p.mouse.move(2, 2); await p.waitForTimeout(5400); ok((await t()).length === 0, 'closes after the pointer leaves');
  await p.evaluate(() => window.toast('Esc me', { ms: 5000 })); await p.keyboard.press('Escape'); ok((await t()).length === 0, 'Esc closes');
  // a pinned progress pill (v0.41.198): stays, ignores Esc and hover, has the dot and the compact action, is replaced by the next toast
  await p.evaluate(() => { window.pstop = 0; window.pill = window.toast('Sending to KOMPOSITOR…', { pinned: true, ms: 200, action: { label: 'Stop', run: () => { window.pstop++; } } }); });
  await p.waitForTimeout(600); const pill = () => p.evaluate(() => { const e = document.querySelector('.vk-toast'); return e && { dot: !!e.querySelector('.vk-toast__dot'), cls: e.className, btn: e.querySelector('button') && e.querySelector('button').className, role: e.getAttribute('role') }; });
  let pl = await pill(); ok(pl && pl.dot && pl.btn === 'vk-btn vk-btn--compact vk-toast__action' && !/pinned/.test(pl.cls) && pl.role === 'status', 'pinned: still there after its ms, with the dot and the compact action, no .vk-toast--pinned class');
  await p.keyboard.press('Escape'); ok(!!(await pill()), 'pinned: Esc does not close it');
  await p.hover('.vk-toast'); await p.mouse.move(2, 2); await p.waitForTimeout(500); ok(!!(await pill()), 'pinned: hover and leave do not start a timer');
  await p.evaluate(() => window.toast('Sent to KOMPOSITOR.', { ms: 1500 })); pl = await pill(); ok((await t()).length === 1 && !pl.dot, 'pinned: the next toast replaces it (one message on screen)');
  await p.waitForTimeout(1700);
  await p.evaluate(() => { window.pill = window.toast('Sending…', { pinned: true, action: { label: 'Stop', run: () => { window.pstop++; } } }); }); await p.click('.vk-toast__action'); ok(await p.evaluate(() => window.pstop) === 1 && (await t()).length === 0, 'pinned: its action runs and closes it');
  await p.evaluate(() => { window.pill = window.toast('Sending…', { pinned: true }); }); await p.evaluate(() => window.pill.close()); ok((await t()).length === 0, 'pinned: the app closes it with the handle');
  // the pinned pill's guards, each with a mutant (a fresh page under reduced motion; the mutant file is served by the test server)
  const probe = async (mut) => { MUT = mut; const q = await b.newPage({ reducedMotion: 'reduce' }); await q.goto('http://localhost:' + srv.address().port + '/'); await q.waitForFunction(() => window.ready);
    await q.evaluate(() => window.toast('Sending…', { pinned: true, ms: 150, action: { label: 'Stop', run() {} } })); await q.waitForTimeout(500); await q.keyboard.press('Escape');
    const r = await q.evaluate(() => { const e = document.querySelector('.vk-toast'); return e && { dot: e.querySelector('.vk-toast__dot') && getComputedStyle(e.querySelector('.vk-toast__dot')).animationName, hidden: e.querySelector('.vk-toast__dot') && e.querySelector('.vk-toast__dot').getAttribute('aria-hidden'), btn: e.querySelector('button').className }; });
    await q.close(); MUT = null; return r; };
  const good = await probe(null);
  ok(good && good.dot === 'none' && good.hidden === 'true' && good.btn === 'vk-btn vk-btn--compact vk-toast__action', 'pinned under reduced motion: still there after its ms and Esc, the dot rests (animation none) and is aria-hidden, the action is compact');
  for (const [name, mut, fails] of [
    ['the dot pulses under reduced motion', { file: 'dist/app.css', from: '@media (prefers-reduced-motion:reduce){.vk-toast__dot{animation:none;}}', to: '' }, (r) => r && r.dot !== 'none'],
    ['the dot is announced', { file: 'interactions/toast.js', from: "dot.setAttribute('aria-hidden', 'true'); ", to: '' }, (r) => r && r.hidden !== 'true'],
    ['the pill times out', { file: 'interactions/toast.js', from: 'clearTimeout(timer); if (pinned) return; timer', to: 'clearTimeout(timer); timer' }, (r) => !r],
    ['Esc closes the pill', { file: 'interactions/toast.js', from: "e.key === 'Escape' && !pinned", to: "e.key === 'Escape'" }, (r) => !r],
    ['the action is not compact', { file: 'interactions/toast.js', from: "b.className = pinned ? 'vk-btn vk-btn--compact vk-toast__action' : 'vk-btn'", to: "b.className = 'vk-btn'" }, (r) => r && r.btn !== 'vk-btn vk-btn--compact vk-toast__action'],
  ]) ok(fails(await probe(mut)), 'MUTANT CAUGHT: ' + name);
  // news is spoken by an announcer that is already in the page when the words arrive (v0.41.239)
  const spoken = async (mut) => { MUT = mut; const q = await b.newPage(); await q.goto('http://localhost:' + srv.address().port + '/'); await q.waitForFunction(() => window.ready);
    const out = await q.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), say = () => document.querySelector('[data-toast-say]'), heard = [];
      // what a screen reader gets: a change inside a live region that was already in the page
      let there = null; const mo = new MutationObserver(() => { const s = say(); if (!s) return; if (s !== there) { there = s; return; } if (s.textContent) heard.push(s.textContent); });
      mo.observe(document.body, { subtree: true, childList: true });
      window.toast('Saved', { ms: 4000 }); const atOnce = document.querySelector('.vk-toast').textContent; await wait(250);
      window.toast('Saved', { ms: 4000 }); await wait(250);
      window.toast('Look replaced.', { ms: 4000, action: { label: 'Undo', run() {} } }); await wait(250);
      const s = say(), t = document.querySelector('.vk-toast'), box = s?.getBoundingClientRect();
      const news = { live: s?.getAttribute('aria-live'), own: t.getAttribute('aria-live'), role: t.getAttribute('role'), count: document.querySelectorAll('[data-toast-say]').length, size: box && [box.width, box.height] };
      const h = window.toast('Gone', { ms: 4000 }); h.close(); await wait(250); const afterClose = say()?.textContent;
      window.toast("Couldn't save.", { kind: 'error', ms: 4000 }); await wait(250);
      const e = document.querySelector('.vk-toast'), error = { live: e.getAttribute('aria-live'), role: e.getAttribute('role'), said: say()?.textContent };
      return { atOnce, heard, news, afterClose, error };
    });
    const cdp = await q.context().newCDPSession(q); await q.evaluate(() => window.toast('Read me', { ms: 4000 }));
    const { nodes } = await cdp.send('Accessibility.getFullAXTree'); const status = nodes.find((x) => x.role?.value === 'status');
    out.browserLive = status ? status.properties?.find((p) => p.name === 'live')?.value?.value || 'none' : 'no status node';
    await q.close(); MUT = null; return out; };
  const said = await spoken(null);
  ok(said.atOnce === 'Saved', 'the words are in the toast at once');
  ok(said.heard.join('|') === 'Saved|Saved|Look replaced. Undo', 'news is spoken, the same words twice too, with its action (' + said.heard.join('|') + ')');
  ok(said.news.live === 'polite' && said.news.role === 'status' && said.news.own === 'off' && said.browserLive === 'none', 'read once: the announcer is live, the visible news toast is not (browser says ' + said.browserLive + ')');
  ok(said.news.count === 1 && said.news.size[0] <= 1 && said.news.size[1] <= 1, 'one announcer, not on screen');
  ok(said.afterClose === '', 'a closed toast leaves no words behind');
  ok(said.error.role === 'alert' && said.error.live === null && said.error.said === '', 'an error is read as an alert, not a second time');
  for (const [name, mut, fails] of [
    ['the words arrive with the region', { file: 'interactions/toast.js', from: "if (words) toastSayTimer = setTimeout(() => { el.textContent = words; }, 100);", to: 'if (words) el.textContent = words;' }, (r) => r.heard.join('|') !== 'Saved|Saved|Look replaced. Undo'],
    ['the toast is read twice', { file: 'interactions/toast.js', from: "if (kind !== 'error') el.setAttribute('aria-live', 'off');", to: '' }, (r) => r.browserLive === 'polite'],
    ['a closed toast is still spoken', { file: 'interactions/toast.js', from: "current = null; toastSay(doc, ''); }", to: 'current = null; }' }, (r) => r.afterClose !== ''],
  ]) ok(fails(await spoken(mut)), 'MUTANT CAUGHT: ' + name);
  // a host: centred on the host, not the window
  await p.evaluate(() => { const v = document.createElement('div'); v.id = 'vp'; v.style.cssText = 'position:absolute;left:300px;top:60px;width:400px;height:300px'; document.body.appendChild(v); });
  const box = await p.evaluate(async () => { const { setToastHost, toast } = await import('/interactions/toast.js'); setToastHost(document.getElementById('vp')); toast('Hosted', { ms: 2000 }); await new Promise((r) => requestAnimationFrame(r));
    const t = document.querySelector('.vk-toast').getBoundingClientRect(), h = document.getElementById('vp').getBoundingClientRect(); return { tc: t.left + t.width / 2, hc: h.left + h.width / 2, inside: t.bottom <= h.bottom && t.top >= h.top }; });
  ok(Math.abs(box.tc - box.hc) < 1 && box.inside, 'with a host, the toast is centred on the host and inside it (' + Math.round(box.tc) + ' vs ' + Math.round(box.hc) + ')');
  console.log(`interactions: ${n} checks passed`);
} finally { await b.close(); srv.close(); }
