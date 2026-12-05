// node test/keys-sheet.test.mjs [shot.png]: the shared keyboard shortcuts sheet (v0.41.226): interactions/keys-sheet.js with dist/app.css in a
// real browser (Edge) at 1920 x 1080: the dialog's width, the columns, one key column across the groups, nothing wrapping, the search (rows,
// groups, the empty line), align() after a search, Close on a short window, a very long label and key set, and a narrow window. Mutants: each
// rule or line broken must make a check fail for its reason.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = (() => {
  for (const repo of ['V3KTR-PROCESSOR', 'V3KTR-kompositor', 'V3KTR-SPACING-WT']) {
    try { return createRequire(`file:///D:/00%20CLAUDE%20APPS/${repo}/package.json`)('playwright'); } catch (e) {}
  }
  throw new Error('playwright not found in any sibling checkout');
})();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const rd = (f) => readFileSync(ROOT + f, 'utf8').replace(/\r\n/g, '\n');
const CSS = rd('tokens.css') + rd('themes/themes.css') + rd('dist/app.css');
const SRC = rd('interactions/keys-sheet.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
ok(!/^\s*import\s/m.test(SRC), 'no imports (vendors flat)');

const many = (name, count) => Array.from({ length: count }, (_, i) => ({ keys: ['Ctrl+Alt+' + (i + 1)], label: name + ' action ' + (i + 1) }));
const GROUPS = [
  { title: 'Files', rows: [{ keys: ['Ctrl+Alt+Shift+N'], label: 'New' }, { keys: ['Ctrl+S'], label: 'Save' }, ...many('File', 5)] },
  { title: 'Edit', rows: [{ keys: ['Ctrl+Z'], label: 'Undo' }, { keys: ['Ctrl+Shift+Z', 'Ctrl+Y'], label: 'Redo', id: 'redo' }, { keys: ['F8'], label: 'Make symbol', find: 'component' }] },
  { title: 'Object', rows: [{ keys: ['Ctrl+G'], label: 'Group' }, { keys: ['Ctrl+Shift+G'], label: 'Ungroup' }, { keys: ['Ctrl+Alt+Shift+8'], label: 'Release compound path and keep its appearance' }, ...many('Object', 18)] },
  { title: 'View', rows: [{ keys: ['F'], label: 'Fit to window', note: 'canvas' }, ...many('View', 8)] },
];

// one label of about 90 characters and one long key set: both wrap, and the sheet keeps two columns (QA r1: PROCESSOR's and KOMPOSITOR's lists)
const LONG = 'Add a music marker at the playhead, tap it in while the music plays, then drag it into place';
const LONG_KEYS = '1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9';
const LONG_GROUPS = GROUPS.map((g) => g.title === 'Edit' ? { ...g, rows: [...g.rows, { keys: ['M'], label: LONG, id: 'long' }, { keys: [LONG_KEYS], label: 'Pick a layer', id: 'longkeys' }] } : g);

const b = await chromium.launch({ channel: 'msedge' });
const html = (css) => `<!doctype html><meta charset=utf-8><style>${css}</style><body data-app="inceptor" style="margin:0">
<div class="vk-scrim is-on"><div class="vk-modal vk-modal--keys" style="animation:none"><div class="vk-modal__title">Shortcuts</div><div class="vk-modal__body vk-scrollbar" id="body"></div><div class="vk-modal__actions"><button class="vk-btn" id="close">Close</button></div></div></div>`;

async function measure(css, src, shot) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const bad = [];
  const need = (c, m) => { if (!c) bad.push(m); };
  await p.setContent(html(css));
  await p.evaluate(async ([s, groups]) => {
    const m = await import('data:text/javascript;base64,' + s);
    window.k = m.keysSheet(groups, { foot: 'Typing in a field never triggers a shortcut.' });
    document.getElementById('body').append(window.k.el); await document.fonts.ready; window.k.align();
  }, [Buffer.from(src).toString('base64'), GROUPS]);
  const read = () => p.evaluate(() => {
    const vis = (e) => e.getClientRects().length > 0 || getComputedStyle(e).display === 'contents';
    const body = document.getElementById('body'), modal = body.parentElement;
    const groups = [...body.querySelectorAll('.vk-keys__group')].map((g) => {
      const r = g.getBoundingClientRect(), rows = [...g.querySelectorAll('.vk-keys__row')].filter((x) => x.firstElementChild.getClientRects().length)   // what is drawn, not what is marked;
      return { shown: r.height > 0, left: Math.round(r.left), rows: rows.length,
        labelAt: [...new Set(rows.map((x) => Math.round(x.lastElementChild.getBoundingClientRect().left - r.left)))],
        tall: Math.max(0, ...rows.map((x) => Math.round(x.lastElementChild.getBoundingClientRect().height))),
        low: Math.min(999, ...rows.map((x) => Math.round(x.lastElementChild.getBoundingClientRect().height))),
        keyOver: rows.some((x) => x.firstElementChild.scrollWidth > x.firstElementChild.clientWidth + 1) };
    });
    const empty = body.querySelector('.vk-keys__none');
    return { width: modal.getBoundingClientRect().width, groups, overflow: body.scrollWidth - body.clientWidth,
      empty: empty.getClientRects().length > 0, k: window.k.el.style.getPropertyValue('--vks-k'), or: [...body.querySelectorAll('[data-id="redo"] .vk-keys__or')].map((e) => e.textContent) };
  });
  const a = await read(), on = (s) => s.groups.filter((g) => g.shown);
  need(a.width === 960, 'the dialog is 960px wide (' + a.width + ')');
  need(new Set(a.groups.map((g) => g.left)).size >= 2, 'the groups sit in columns (' + a.groups.map((g) => g.left) + ')');
  need(a.groups.every((g) => g.labelAt.length === 1) && new Set(a.groups.flatMap((g) => g.labelAt)).size === 1, 'one key column: every label starts the same distance into its group (' + JSON.stringify(a.groups.map((g) => g.labelAt)) + ')');
  need(Math.max(...a.groups.map((g) => g.tall)) === Math.min(...a.groups.map((g) => g.low)) && !a.groups.some((g) => g.keyOver), 'no label or key set wraps (' + JSON.stringify(a.groups.map((g) => [g.low, g.tall, g.keyOver])) + ')');
  need(a.overflow <= 0, 'nothing runs sideways (' + a.overflow + ')');
  need(!a.empty, 'the empty line is not shown with rows');
  need(a.or.join() === 'or', 'two ways to press are joined by "or" (' + a.or + ')');
  if (shot) await p.screenshot({ path: shot });
  const at = () => p.evaluate(() => { const r = document.querySelector('.vk-keys__search').getBoundingClientRect(); return [Math.round(r.top), Math.round(document.querySelector('.vk-modal').getBoundingClientRect().bottom)]; });
  const full = await at(); await p.fill('.vk-keys__search', 'undo'); const few = await at(); await p.fill('.vk-keys__search', '');
  need(few[0] === full[0] && few[1] < full[1], 'the search stays put as the list shrinks (' + [full, few] + ')');
  await p.setViewportSize({ width: 1920, height: 500 }); await p.waitForTimeout(60); const s0 = await at();
  const moved = await p.evaluate(() => { const b = document.getElementById('body'); b.scrollTop = 300; return b.scrollTop; }); const s1 = await at();
  const hit = await p.evaluate(() => { const s = document.querySelector('.vk-keys__search').getBoundingClientRect(), h = document.querySelector('.vk-keys__head').getBoundingClientRect();
    return [[s.left + 40, s.top + 8], [h.left + 40, h.bottom - 6]].map(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.vk-keys__head')); });
  need(moved > 100 && s1[0] === s0[0] && s0[1] <= 500 && hit.every(Boolean), 'the search stays put and clear as the list scrolls (' + [moved, s0, s1, hit] + ')');
  const shut = await p.evaluate(() => { const c = document.getElementById('close'), r = c.getBoundingClientRect(), gap = r.top - document.getElementById('body').getBoundingClientRect().bottom;
    return { bottom: Math.round(r.bottom), takes: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === c, gap: Math.round(gap) }; });
  need(shut.takes && shut.bottom <= 500 && shut.gap >= 12, 'Close stays in view and clickable, clear of the rows, on a short window (' + JSON.stringify(shut) + ')');
  await p.evaluate(() => { document.getElementById('body').scrollTop = 0; }); await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(60);
  const type = async (t) => { await p.fill('.vk-keys__search', t); return read(); };
  const g = await type('group');
  need(on(g).length === 1 && on(g)[0].rows === 2, 'a search keeps only the rows that match, and drops the other groups (' + g.groups.map((x) => x.rows) + ')');
  const y = await type('ctrl y');
  need(on(y).length === 1 && on(y)[0].rows === 1, 'every word is matched, keys included (' + y.groups.map((x) => x.rows) + ')');
  const f = await type('component');
  need(on(f).length === 1 && on(f)[0].rows === 1, 'find words are searched (' + f.groups.map((x) => x.rows) + ')');
  const v = await type('canvas');
  need(on(v).length === 1 && on(v)[0].rows === 1, 'notes are searched (' + v.groups.map((x) => x.rows) + ')');
  const t = await type('view');
  need(on(t).length === 1 && on(t)[0].rows === 9, 'the group name matches all its rows (' + t.groups.map((x) => x.rows) + ')');
  const none = await type('zzzz');
  need(on(none).length === 0 && none.empty, 'nothing found: no groups, and the sheet says so');
  await type('undo'); await p.evaluate(() => window.k.align()); const al = await read();
  need(al.k === a.k && on(al).length === 1 && on(al)[0].rows === 1, 'align() during a search measures every row and keeps the search (' + [al.k, a.k, al.groups.map((x) => x.rows)] + ')');
  const back = await type('');
  need(on(back).length === 4 && !back.empty && back.groups.reduce((s, x) => s + x.rows, 0) === a.groups.reduce((s, x) => s + x.rows, 0), 'clearing the search brings everything back');
  await p.setViewportSize({ width: 520, height: 700 }); await p.waitForTimeout(80); const narrow = await read();
  need(new Set(narrow.groups.map((x) => x.left)).size === 1 && narrow.overflow <= 0, 'a narrow window: one column, nothing sideways (' + [narrow.groups.map((x) => x.left), narrow.overflow] + ')');
  await p.close();
  const q = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await q.setContent(html(css));
  await q.evaluate(async ([s, groups]) => {
    const m = await import('data:text/javascript;base64,' + s);
    const k = m.keysSheet(groups); document.getElementById('body').append(k.el); await document.fonts.ready; k.align();
  }, [Buffer.from(src).toString('base64'), LONG_GROUPS]);
  const long = await q.evaluate(() => {
    const body = document.getElementById('body'), row = (id) => body.querySelector('[data-id="' + id + '"]'), h = (e) => Math.round(e.getBoundingClientRect().height);
    const dts = [...body.querySelectorAll('.vk-keys__row > dt')];
    return { cols: new Set([...body.querySelectorAll('.vk-keys__group')].map((g) => Math.round(g.getBoundingClientRect().left))).size,
      label: h(row('long').lastElementChild), plain: h(row('redo').lastElementChild), keys: h(row('longkeys').firstElementChild),
      keyCol: Math.max(...dts.map((d) => Math.round(d.getBoundingClientRect().width))), keyOver: dts.some((d) => d.scrollWidth > d.clientWidth + 1),
      overflow: body.scrollWidth - body.clientWidth };
  });
  need(long.cols >= 2, 'one long line keeps two columns (' + JSON.stringify(long) + ')');
  need(long.label > long.plain, 'the long label takes a second line (' + JSON.stringify(long) + ')');
  need(long.keyCol <= 171 && !long.keyOver && long.keys > long.plain, 'a long key set wraps inside a key column of 170px at most (' + JSON.stringify(long) + ')');
  need(long.overflow <= 0, 'a long line runs nothing sideways (' + long.overflow + ')');
  await q.close();
  return bad;
}

const bad = await measure(CSS, SRC, process.argv[2]);
ok(bad.length === 0, bad.join('\n'));
n += 22;
const sub = (s, from, to) => { assert.ok(s.includes(from), 'mutation changed nothing: ' + from); return s.replace(from, to); };
const MUTANTS = [
  ['the default dialog width', (c, j) => [sub(c, 'width:960px;max-width:min(960px,94vw);', ''), j], /960px wide/],
  ['a centred dialog', (c, j) => [sub(c, 'align-self:flex-start;--vks-top', '--vks-top'), j], /as the list shrinks/],
  ['a search that scrolls away', (c, j) => [sub(c, '.vk-keys__head{position:sticky;', '.vk-keys__head{'), j], /as the list scrolls/],
  ['rows showing through the head', (c, j) => [sub(c, 'z-index:1;background:var(--bg-2);padding:12px 0 18px;', 'z-index:-1;background:var(--bg-2);padding:12px 0 18px;'), j], /as the list scrolls/],
  ['no columns', (c, j) => [sub(c, '.vk-keys__grid{columns:3 var(--vks-w,260px);', '.vk-keys__grid{'), j], /sit in columns/],
  ['no shared key column', (c, j) => [c, sub(j, "if (key) el.style.setProperty('--vks-k'", "if (0) el.style.setProperty('--vks-k'")], /one key column/],
  ['columns too narrow for a label', (c, j) => [c, sub(j, "if (key && label) el.style.setProperty('--vks-w'", "if (0) el.style.setProperty('--vks-w'")], /no label or key set wraps/],
  ['hidden rows still drawn', (c, j) => [sub(c, '.vk-keys__group[hidden],.vk-keys__row[hidden],', '.vk-keys__group[hidden],'), j], /keeps only the rows that match/],
  ['empty groups left standing', (c, j) => [c, sub(j, 's.sec.hidden = n === 0;', '')], /drops the other groups/],
  ['one word is enough', (c, j) => [c, sub(j, 'words.every(', 'words.some(')], /every word is matched/],
  ['find words ignored', (c, j) => [c, sub(j, "r.keys.join(' '), r.find,", "r.keys.join(' '),")], /find words are searched/],
  ['one long label takes the second column', (c, j) => [c, sub(j, 'Math.min(key + 1 + 12 + label + 1, Math.max(half, 260))', '(key + 1 + 12 + label + 1)')], /one long line keeps two columns/],
  ['a key column as wide as its longest set', (c, j) => [c, sub(j, 'key = Math.min(key, VKS_KEY_MAX);', '')], /key column of 170px at most/],
  ['a long key set that cannot wrap', (c, j) => [sub(c, '.vk-keys__row dt .vk-kbd{margin:0;white-space:normal;}', '.vk-keys__row dt .vk-kbd{margin:0;white-space:nowrap;}'), j], /wraps inside a key column/],
  ['Close scrolled out of the window', (c, j) => [sub(c, '.vk-modal:has(> .vk-modal__body) > *{flex:none;}', '.vk-modal:has(> .vk-modal__body) > *{flex:none;}.vk-modal--keys > .vk-modal__actions{position:relative;top:200px;}'), j], /Close stays in view/],
  ['rows running into Close', (c, j) => [sub(c, '.vk-modal--keys > .vk-modal__actions{padding-top:12px;}', ''), j], /clear of the rows/],
  ['align that keeps the search hidden', (c, j) => [c, sub(j, "    for (const s of sections) { s.sec.hidden = false; for (const r of s.rows) r.row.hidden = false; }\n", '')], /align[(][)] during a search/],
];
for (const [name, mutate, why] of MUTANTS) {
  const [c, j] = mutate(CSS, SRC);
  const seen = await measure(c, j);
  ok(seen.some((m) => why.test(m)), `planted break "${name}" is caught for its own reason (got: ${seen.slice(0, 3).join(' | ') || 'nothing'})`);
}
await b.close();
console.log(`keys-sheet: ${n} checks passed, ${MUTANTS.length} of them planted breaks`);
