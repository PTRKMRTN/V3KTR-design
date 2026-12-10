// node test/side-popup.test.mjs [sheet.png]: the popup beside a row (v0.41.234): look, place, following the row, opening and closing, keys, and one popup at a time
// with the colour picker, measured in a real browser (Edge) from dist/app.css.
// Mutants: each rule or line removed from the CSS or a module must make a check fail ("mutation changed nothing" is rethrown, so a stale anchor cannot pass).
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
const rd = (f) => readFileSync(ROOT + f, 'utf8').replace(/\r\n/g, '\n');
const CSS = rd('tokens.css') + rd('themes/themes.css') + rd('dist/app.css');
const SRC = rd('interactions/side-popup.js');
const CPK = rd('interactions/colour-picker.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

const row = (i) => `<div class="vk-row vk-row--ctl" id="row${i}" style="margin:3px 0"><span class="vk-row__label">Setting ${i}</span><button type="button" class="vk-icon-tog" id="a${i}" aria-label="Drive ${i}" style="margin-left:auto">~</button></div>`;
const page = (css) => `<!doctype html><meta charset=utf-8><style>${css}</style><body data-app="inceptor" style="margin:0;background:var(--bg-1);width:100vw;height:100vh;overflow:hidden">
<div id="panel" style="position:absolute;left:640px;top:40px;width:320px;height:300px;overflow:auto">${Array.from({ length: 24 }, (_, i) => row(i)).join('')}</div>
<div id="edge" style="position:absolute;left:10px;top:500px;width:200px;height:26px"><button type="button" id="edgeA">edge</button></div>
<div id="out" style="position:absolute;left:20px;top:620px;width:40px;height:30px">out</div>`;

async function measure(css, src, cpk, sheet) {
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } }); const bad = [];
  const need = (c, m) => { if (!c) bad.push(m); };
  await p.setContent(page(css)); await p.waitForTimeout(40);
  await p.evaluate(async ([s, c]) => {
    window.__m = await import('data:text/javascript;base64,' + s); window.__c = await import('data:text/javascript;base64,' + c);
    window.nclosed = 0; window.keys = [];
    addEventListener('keydown', (e) => keys.push((e.ctrlKey ? 'Ctrl+' : '') + e.key));   // the app's shortcuts
    const signal = () => '<div class="vk-sidepop__group"><div class="vk-sidepop__line"><select class="vk-select" aria-label="Signal"><option>Audio · Level</option></select><button type="button" class="vk-icon-tog" aria-pressed="true" aria-label="Turn off">o</button><button type="button" class="vk-icon-tog" aria-label="Remove signal">x</button></div><div class="vk-sidepop__line"><div class="vk-scrub" tabindex="0"><span class="vk-scrub__label">Low</span><span class="vk-scrub__val">0.4 %</span></div><div class="vk-scrub" tabindex="0"><span class="vk-scrub__label">High</span><span class="vk-scrub__val">6.0 %</span></div></div></div>';
    window.signal = signal;
    window.openAt = (i, extra = {}) => {
      const pop = __m.openSidePopup(extra.fn ? () => document.getElementById('a' + i) : document.getElementById('a' + i), { row: extra.fn ? () => document.getElementById('row' + i) : document.getElementById('row' + i), title: 'Drive Amount', onClose: () => nclosed++, keep: (t) => t.id === 'kept', ...extra.opts });
      if (pop) pop.body.innerHTML = signal() + '<button type="button" class="vk-btn">Add signal</button>';
      window.h = pop; return !!pop;
    };
    for (const i of [2, 3]) document.getElementById('a' + i).addEventListener('click', () => openAt(i));
  }, [Buffer.from(src).toString('base64'), Buffer.from(cpk).toString('base64')]);
  const ev = (f, a) => p.evaluate(f, a);
  const wait = (ms = 60) => p.waitForTimeout(ms);
  const until = (f) => p.waitForFunction(f, null, { timeout: 2000 }).catch(() => {});   // layout work on a cold page can take most of a second
  const open = () => ev(() => document.querySelectorAll('.vk-sidepop').length);
  const rect = (sel) => ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, sel);
  const css1 = (sel, prop) => ev(([s, k]) => getComputedStyle(document.querySelector(s))[k], [sel, prop]);
  const active = () => ev(() => { const a = document.activeElement; return a.id || a.getAttribute('aria-label') || a.className || a.tagName; });
  const token = (t) => ev((v) => { const d = document.createElement('div'); d.style.background = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }, t);
  const click = async (sel) => { const r = await rect(sel); await p.mouse.click(r.x + r.w / 2, r.y + r.h / 2); };   // by position: p.click's stability wait can stall in headless

  await click('#a2'); await wait();
  need(await open() === 1, 'a press on the row control opens the popup');
  const r = await rect('.vk-sidepop'), q = await rect('#row2');
  need(Math.round(r.w) === 240 && await css1('.vk-sidepop', 'paddingLeft') === '12px', `240px wide, 12px padding (${r.w})`);
  need(await css1('.vk-sidepop', 'backgroundColor') === await token('--bg-2') && await css1('.vk-sidepop', 'boxShadow') !== 'none' && await css1('.vk-sidepop', 'borderTopWidth') === '0px', 'the colour picker surface: --bg-2, shadow, no keyline');
  need(r.r <= q.x && Math.abs(q.x - r.r - 6) < 1 && Math.abs(r.y - q.y) < 1, `beside its row, 6px to the left, tops aligned (${Math.round(r.r)} / ${Math.round(q.x)}, ${Math.round(r.y)} / ${Math.round(q.y)})`);
  need(await ev(() => a2.getAttribute('aria-expanded') === 'true' && a2.getAttribute('aria-haspopup') === 'dialog'), 'the anchor says it is expanded');
  need(await ev(() => { const e = document.querySelector('.vk-sidepop'); return e.getAttribute('role') === 'dialog' && e.getAttribute('aria-label') === 'Drive Amount' && e.querySelector('h3').textContent === 'Drive Amount'; }), 'a named dialog with its title');
  // the controls
  const sel = await rect('.vk-sidepop .vk-select'), sc = await rect('.vk-sidepop .vk-scrub'), btn = await rect('.vk-sidepop__body > .vk-btn'), body = await rect('.vk-sidepop__body'), grp = await rect('.vk-sidepop__group');
  need(await css1('.vk-sidepop .vk-select', 'backgroundColor') === await token('--bg-3') && await css1('.vk-sidepop .vk-scrub', 'backgroundColor') === await token('--bg-3'), 'controls on --bg-3');
  need(Math.round(sel.h) === 26 && Math.round(sc.h) === 26 && Math.round(sel.w) === 216 - 24 - 24 - 6, `rows 26px, the picker takes the rest of its line (${sel.h}, ${sc.h}, ${sel.w})`);
  need(Math.abs(sc.y - sel.b - 3) < 1, `3px between the lines of one item (${sc.y - sel.b})`);
  need(Math.abs(btn.y - grp.b - 10) < 1 && btn.w < body.w - 60, `the button sits 10px under and hugs its text (${btn.y - grp.b}, ${btn.w})`);
  if (sheet) await p.screenshot({ path: sheet });
  // focus and keys
  need(await active() === 'Drive Amount', 'focus starts on the popup (' + await active() + ')');
  await p.keyboard.press('Tab'); need(await active() === 'Signal', 'Tab reaches the first control');
  const rest = await css1('.vk-sidepop .vk-select', 'backgroundColor'); need(rest !== await token('--bg-3'), 'a focused picker keeps its focus tint');
  await ev(() => { keys.length = 0; }); await p.focus('.vk-sidepop [aria-label="Remove signal"]');
  await p.keyboard.press('Delete'); await p.keyboard.press('Backspace'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Control+z');
  need(await ev(() => !keys.includes('Delete') && !keys.includes('Backspace') && !keys.includes('ArrowLeft') && keys.includes('Ctrl+z')), 'Delete and arrows stay inside, Ctrl+Z reaches the app (' + await ev(() => keys.join()) + ')');
  await p.focus('.vk-sidepop__body > .vk-btn'); await p.keyboard.press('Tab'); await wait();
  need(await open() === 0 && await active() === 'a2', 'Tab past the last control closes and returns to the anchor');
  need(await ev(() => a2.getAttribute('aria-expanded') === 'false' && nclosed === 1), 'closed: aria-expanded false, onClose once');
  await click('#a2'); await wait(); await p.keyboard.press('Shift+Tab'); await wait(); need(await open() === 0 && await active() === 'a2', 'Shift+Tab from the popup closes it');
  await click('#a2'); await wait(); await p.keyboard.press('Escape'); await wait(); need(await open() === 0 && await active() === 'a2', 'Esc closes and returns to the anchor');
  // presses
  await click('#a2'); await wait(); await click('.vk-sidepop__head'); need(await open() === 1, 'a press inside keeps it open');
  await ev(() => out.insertAdjacentHTML('beforeend', '<i id="kept" style="display:block;width:30px;height:12px">k</i>')); await click('#kept'); need(await open() === 1, 'a press keep() claims is not outside');
  await p.mouse.click(300, 660); await wait(); need(await open() === 0, 'an outside press closes it');
  await click('#a2'); await wait(); await ev(() => { nclosed = 0; }); await click('#a2'); await wait(); need(await open() === 0 && await ev(() => h === null && nclosed === 1), 'a second press on the anchor closes it');
  await click('#a2'); await wait(); await click('#a3'); await wait(); need(await open() === 1 && await ev(() => a3.getAttribute('aria-expanded') === 'true' && a2.getAttribute('aria-expanded') === 'false'), 'another row moves the popup there');
  await ev(() => { nclosed = 0; h.close(); h.close(); }); need(await ev(() => nclosed === 1 && h.isOpen === false), 'close() runs onClose once');
  // growth stays on screen and on the same side
  await ev(() => { openAt(5); }); await wait(); const before = await rect('.vk-sidepop');
  await ev(() => { for (let i = 0; i < 6; i++) h.body.insertAdjacentHTML('afterbegin', signal()); }); await until(() => document.querySelector('.vk-sidepop').getBoundingClientRect().bottom <= 694.5);
  const grown = await rect('.vk-sidepop');
  need(grown.h > before.h + 100 && grown.b <= 700 - 6 + .5 && grown.y >= 5.5 && Math.abs(grown.x - before.x) < 1, `grows up the window and stays inside it (${Math.round(grown.y)} to ${Math.round(grown.b)})`);
  await ev(() => { for (let i = 0; i < 12; i++) h.body.insertAdjacentHTML('afterbegin', signal()); }); await wait(120);
  need((await rect('.vk-sidepop')).h <= 688.5 && await ev(() => h.el.scrollHeight > h.el.clientHeight + 100), 'taller than the window: it scrolls inside');
  await ev(() => { h.el.scrollTop = 60; }); await wait(); need(await open() === 1 && await ev(() => h.el.scrollTop === 60), 'scrolling inside it keeps it open');
  await ev(() => h.close());
  // follows the panel
  await ev(() => openAt(5)); await wait(); await ev(() => { panel.scrollTop = 40; }); await until(() => Math.abs(document.querySelector('.vk-sidepop').getBoundingClientRect().y - document.getElementById('row5').getBoundingClientRect().y) < 1);
  need(Math.abs((await rect('.vk-sidepop')).y - (await rect('#row5')).y) < 1, 'follows its row when the panel scrolls');
  await ev(() => { panel.scrollTop = 600; }); await until(() => !document.querySelector('.vk-sidepop')); need(await open() === 0, 'closes when the row scrolls out of the panel');
  await ev(() => { panel.scrollTop = 0; }); await wait();
  // an app that redraws
  await ev(() => openAt(4, { fn: true })); await wait();
  await ev(() => { const old = row4, copy = old.cloneNode(true); copy.querySelector('button').removeAttribute('aria-expanded'); old.replaceWith(copy); h.place(); }); await wait();
  need(await open() === 1 && await ev(() => a4.getAttribute('aria-expanded') === 'true'), 'a redrawn row keeps its popup (functions for anchor and row)');
  await p.keyboard.press('Escape'); await wait(); need(await active() === 'a4', 'and Esc returns to the new anchor');
  await ev(() => openAt(6)); await wait(); await ev(() => { row6.style.display = 'none'; h.place(); }); need(await open() === 0, 'a hidden row closes it');
  await ev(() => openAt(7)); await wait(); await ev(() => { window.__r7 = row7; row7.remove(); h.place(); }); need(await open() === 0, 'a removed row closes it');
  // no room on the left: the right side; the window resizing moves it
  await ev(() => { window.h = __m.openSidePopup(edgeA, { row: edge, title: 'Edge' }); }); await wait();
  const e = await rect('.vk-sidepop'), er = await rect('#edge'); need(e.x >= er.r && Math.abs(e.x - er.r - 6) < 1, `no room on the left: it opens on the right (${Math.round(e.x)} / ${Math.round(er.r)})`);
  await p.setViewportSize({ width: 1000, height: 520 }); await wait(120); need((await rect('.vk-sidepop')).b <= 514.5, 'a shorter window moves it back inside');
  await p.setViewportSize({ width: 1000, height: 700 }); await ev(() => h.close());
  // a field cancels itself first
  await ev(() => {
    openAt(2); window.applied = 0; let cancelled = false; const i = document.createElement('input'); i.id = 'field'; i.value = '0';
    i.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); cancelled = true; i.blur(); } });
    i.addEventListener('blur', () => { if (!cancelled && i.value !== '0') applied++; });
    h.body.prepend(i); i.focus();
  });
  await p.keyboard.type('55'); await p.keyboard.press('Escape'); await wait();
  need(await open() === 1 && await ev(() => applied === 0), 'Esc cancels what was typed and the popup stays');
  await p.keyboard.press('Escape'); await wait(); need(await open() === 0, 'the next Esc closes it');
  await ev(() => openAt(2)); await wait(); await p.focus('.vk-sidepop .vk-select'); await p.keyboard.press('Escape'); await wait();
  need(await open() === 0, 'a field that does not take Esc lets the popup close');
  // while a drag is held inside, nothing closes it
  const drag = async () => { const s = await rect('.vk-sidepop .vk-scrub'); await p.mouse.move(s.x + 10, s.y + 12); await p.mouse.down(); await p.mouse.move(s.x + 40, s.y + 12); };
  await ev(() => openAt(2)); await wait(); await drag(); await p.keyboard.press('Escape'); await wait();
  need(await open() === 1, 'Esc mid-drag does nothing');
  await p.focus('.vk-sidepop__body > .vk-btn'); await p.keyboard.press('Tab'); await wait(); need(await open() === 1, 'Tab mid-drag does not close it');
  await p.mouse.up(); await wait(); await p.keyboard.press('Escape'); await wait(); need(await open() === 0, 'after the release Esc closes it again');
  await ev(() => openAt(5)); await wait(); await drag(); await ev(() => { panel.scrollTop = 600; }); await wait(250);
  need(await open() === 1, 'a scroll mid-drag does not close it');
  await p.mouse.up(); await until(() => !document.querySelector('.vk-sidepop')); need(await open() === 0, 'on release a row scrolled away closes it');
  await ev(() => { panel.scrollTop = 0; }); await wait();
  await ev(() => openAt(8)); await wait(); await drag(); await ev(() => { row8.remove(); h.place(); }); await wait();
  need(await open() === 1, 'a redraw mid-drag does not close it');
  await p.mouse.up(); await until(() => !document.querySelector('.vk-sidepop')); need(await open() === 0, 'on release a removed row closes it');
  await ev(() => openAt(2)); await wait(); await ev(() => h.body.querySelector('select').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.keyboard.press('Escape'); await wait();
  need(await open() === 0, 'a press on a picker does not count as a drag');
  // one popup at a time, with the colour picker
  await ev(() => openAt(2)); await wait(); await ev(() => { window.c = __c.openColourPopup(a3, { row: row3, value: '#336699' }); }); await wait();
  need(await open() === 0 && await ev(() => document.querySelectorAll('.vk-cpick-pop').length === 1), 'the colour popup closes the side popup');
  await ev(() => openAt(2)); await wait(); need(await open() === 1 && await ev(() => document.querySelectorAll('.vk-cpick-pop').length === 0), 'the side popup closes the colour popup');
  await p.close(); return bad;
}

const b = await chromium.launch({ channel: 'msedge' });
const subS = (from, to) => { if (!SRC.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return [CSS, SRC.replace(from, () => to), CPK]; };
const subC = (from, to) => { if (!CSS.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return [CSS.replace(from, () => to), SRC, CPK]; };
const subP = (from, to) => { if (!CPK.includes(from)) throw new Error('mutation changed nothing: ' + from.slice(0, 60)); return [CSS, SRC, CPK.replace(from, () => to)]; };
try {
  const bad = await measure(CSS, SRC, CPK, process.argv[2]); ok(!bad.length, bad.join('; '));
  for (const [name, [c, s, k]] of [
    ['the popup is 200px wide', subC('box-sizing:border-box;width:240px;max-height', 'box-sizing:border-box;width:200px;max-height')],
    ['controls are not on --bg-3', subC(':where(.vk-sidepop) .vk-scrub{margin:0;background:var(--bg-3);}', ':where(.vk-sidepop) .vk-scrub{margin:0;}')],
    ['the focus tint is lost', subC(':where(.vk-sidepop) .vk-select{', '.vk-sidepop .vk-select{')],
    ['the button stretches', subC('.vk-sidepop__body > .vk-btn{align-self:flex-start;}', '')],
    ['a tall popup does not scroll', subC('max-height:calc(100vh - 12px);overflow:hidden auto;', '')],
    ['it sits over its row', subS('r.left - SDP_GAP - w', 'r.left - w + 60')],
    ['a side with no room does not flip', subS("el.style.left = sdpClamp(side === 'left'", "side = 'left'; el.style.left = sdpClamp(side === 'left'")],
    ['growth is not followed', subS('grown.observe(el);', '')],
    ['a panel scroll is not followed', subS("doc.addEventListener('scroll', onScroll, true); win", 'win')],
    ['a row out of sight stays open', subS(' || outOfSight(row, r);', ';')],
    ['a hidden row stays open', subS('(!r.width && !r.height) || ', '')],
    ['a resize is not followed', subS("win.addEventListener('resize', place);\n  doc.vkPopup", 'doc.vkPopup')],
    ['a redrawn anchor is not marked', subS('mark(anchorNow());', '')],
    ['a second press reopens it', subS('if (same) return null;', '')],
    ['an outside press does not close', subS("doc.addEventListener('pointerdown', onDown, true); doc.addEventListener('keydown'", "doc.addEventListener('keydown'")],
    ['keep() is ignored', subS(' || (opts.keep && opts.keep(e.target))', '')],
    ['focus does not return to the anchor', subS('if (a && a.isConnected) a.focus({ preventScroll: true });', '')],
    ['Tab walks out and leaves it open', subS("if (leaving) { e.preventDefault(); if (!held) { close(); back(); } }", '')],
    ['a field never gets Esc first', subS("if (el.contains(e.target) && e.target.matches('input, textarea, select')) return;", '')],
    ['Esc in a field never closes', subS("if (e.key === 'Escape' && !e.defaultPrevented) esc(e);", '')],
    ['Esc closes under a drag', subS('if (held) { e.preventDefault(); e.stopPropagation(); return; }', '')],
    ['Tab closes under a drag', subS('if (!held) { close(); back(); }', 'close(); back();')],
    ['a scroll or redraw closes under a drag', subS('if (!held) close(); return; }', 'close(); return; }')],
    ['a release is not noticed', subS("doc.addEventListener('pointerup', release, true); doc.addEventListener('pointercancel', release, true); doc.addEventListener('pointermove', onMove, true);\n  const grown", 'const grown')],
    ['nothing catches up after a release', subS('win.setTimeout(place, 0);', '')],
    ['a picker press counts as a drag', subS("if (!e.target.closest('select')) held = true;", 'held = true;')],
    ['Delete reaches the app', subS("!e.altKey) e.stopPropagation();", '!e.altKey) { /* let it go */ }')],
    ['Ctrl+Z is swallowed', subS('SDP_HELD.includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey', 'true')],
    ['focus does not move to the popup', subS('el.focus({ preventScroll: true });\n  return', 'return')],
    ['close() runs onClose twice', subS('if (shut) return; shut = true;', 'shut = true;')],
    ['the side popup leaves the colour popup open', subS('had.close(); if (same) return null;', 'if (had.anchor) had.close(); if (same) return null;')],
    ['the colour popup leaves the side popup open', subP('if (anchor.ownerDocument.vkPopup) anchor.ownerDocument.vkPopup.close();', '')],
  ]) {
    let failed = false; try { failed = (await measure(c, s, k)).length > 0; } catch (e) { if (/mutation changed nothing/.test(String(e))) throw e; failed = true; }
    ok(failed, 'the test must fail when: ' + name);
  }
  console.log(`side-popup: ${n} checks passed`);
} catch (e) { console.error(String(e.message || e).slice(0, 1800)); process.exitCode = 1; } finally { await b.close(); }
