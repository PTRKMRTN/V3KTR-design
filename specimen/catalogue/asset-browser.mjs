// Catalogue group: the asset browser shell and its licence parts (v0.41.195). See rails-viewport.mjs for the entry shape.
const FONT_ROWS = [
  ['Playfair Display', 'Shared · 6 styles', 'Hamburgefonstiv', 'Georgia,serif', 'Serif', 'OFL 1.1', false, true],
  ['Space Mono', 'Shared · 4 styles', 'Hamburgefonstiv', 'monospace', 'Mono', 'OFL 1.1', false, false],
  ['Kiwi Soda', 'Shared · 1 style', 'Hamburgefonstiv', '"Comic Sans MS",cursive', 'Display', 'CC BY 4.0', false, false],
  ['Darktech LDR', 'Shared · 1 style', 'Hamburgefonstiv', 'Impact,sans-serif', 'Display', 'CC BY-SA 3.0', true, false],
];
const fontRow = ([n, meta, pv, ff, cat, lic, nc, cur], i) => `<div class="vk-ab__row vk-ab__row--specimen${i === 1 ? ' is-selected' : ''}${cur ? ' is-current' : ''}" role="option" aria-selected="${i === 1}"><span class="vk-ab__lead${i === 0 ? ' is-on' : ''}" aria-hidden="true">★</span><span class="vk-ab__name"><b>${n}</b><small>${meta}</small></span><span class="vk-ab__prev" style="font-family:${ff}">${pv}</span><span class="vk-ab__cell">${cat}</span><span><span class="vk-tag vk-tag--lic${nc ? ' vk-tag--nc' : ''}">${lic}</span></span><button type="button" class="vk-btn vk-btn--compact vk-ab__act">Use</button></div>`;
const chip = (t, on) => `<button type="button" class="vk-chip${on ? ' is-active' : ''}">${t}</button>`;
import { menuIconSvg } from '../../icons/menu-icons.js';
// the folder panel: stand-in paper textures drawn as SVG, a folder row and a file tile
const PAPER = [['#ece3cc', 'cream-fine', 600, 600], ['#e6dabd', 'cream-fibre', 600, 900], ['#c6a572', 'kraft-rough', 900, 600], ['#d6d3cc', 'grey-coldpress', 600, 600], ['#dcc8a0', 'aged-blotch', 600, 600], ['#efe8d6', 'ivory-laid', 600, 600], ['#d8c493', 'parchment', 600, 600], ['#d3cdbe', 'warm-linen', 600, 600]];
const paper = (i) => { const [c, , w, h] = PAPER[i % PAPER.length]; return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><rect width="100%" height="100%" fill="' + c + '"/><filter id="g"><feTurbulence baseFrequency="' + (0.5 + (i % 4) / 10) + '" seed="' + i + '"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .22 0 0 0 0 .1 0 0 0 .35 0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>'); };
const fileName = (i) => PAPER[i % PAPER.length][1] + '-' + String(i + 1).padStart(2, '0') + '.jpg';
const fileTile = (i, sel) => `<button type="button" class="vk-thumb vk-thumb--card vk-thumb--sq vk-thumb--true-colour${sel ? ' is-selected' : ''}" role="option" aria-selected="${!!sel}" aria-label="${fileName(i)}" data-tip="${fileName(i)}" data-tip-desc="1.8 MB" draggable="true"><span class="vk-thumb__pic"><img src="${paper(i)}" alt=""></span><span class="vk-thumb__label">${fileName(i)}</span><span class="vk-thumb__chk" aria-hidden="true">✓</span></button>`;
const waitingTile = (i) => `<button type="button" class="vk-thumb vk-thumb--card vk-thumb--sq vk-thumb--true-colour" role="option" aria-selected="false" aria-label="${fileName(i)}" data-tip="${fileName(i)}" data-tip-desc="1.8 MB"><span class="vk-thumb__pic is-empty"></span><span class="vk-thumb__label">${fileName(i)}</span></button>`;
const folderWhy = (note) => ({ 'needs OK': 'Click, then Allow, to read it again.', 'not found': 'Moved or renamed? Remove it and add it again.', 'reading…': 'Still reading its files.' }[note] || note + ' images');
const folder = (name, note, sel) => `<div class="vk-row${sel ? ' is-selected' : ''}"><button type="button" class="vk-ab__folder" aria-pressed="${!!sel}" data-tip="${name}" data-tip-desc="${folderWhy(note)}"><span class="vk-row__label">${name}</span><span class="vk-row__note">${note}</span></button><button type="button" class="vk-row__ctl" aria-label="Remove ${name} from the list" data-tip="Remove from the list" data-tip-desc="The files stay where they are.">${menuIconSvg('x', 14)}</button></div>`;
const folders = (rows, action) => `<div class="vk-ab__filters vk-frame"><div class="vk-scroll"><h3 class="vk-sec-head">My folders</h3>${rows}<button type="button" class="vk-btn vk-ab__add">Add folder…</button><p class="vk-hint">Files stay where they are. Nothing is copied or uploaded.</p></div>${action ? `<div class="vk-ab__appact"><button type="button" class="vk-btn">${action}</button></div>` : ''}<div class="vk-fsep vk-fsep--r"></div></div>`;
const filesHead = (title, sum, stop) => `<div class="vk-frame-head"><div class="vk-ab__search"><h3 class="vk-sec-head">${title}</h3><span class="vk-ab__sum">${sum}</span>${stop ? '<button type="button" class="vk-btn">Stop</button>' : ''}<input class="vk-input vk-ab__q" placeholder="Search names" aria-label="Search names"><div class="vk-scrub vk-ab__size" style="--fill:40%" role="slider" tabindex="0" aria-label="Size" aria-valuemin="80" aria-valuemax="160" aria-valuenow="112"><i class="vk-scrub__fill"></i><span class="vk-scrub__label">Size</span><span class="vk-scrub__val">112 px</span></div><button type="button" class="vk-btn">Expand</button><button type="button" class="vk-btn vk-btn--ic" aria-expanded="true"><span class="vk-menu-ic" aria-hidden="true">${menuIconSvg('down', 14)}</span>Hide folders</button></div></div>`;
const folderPanel = (left, main, label) => `<div style="overflow:auto;background:var(--bg-1)"><div class="vk-ab vk-ab--compact" style="min-width:880px" role="region" aria-label="${label}">${left}<div class="vk-ab__main vk-frame">${main}</div></div></div>`;
const folderMsg = (title, body, action) => `<div class="vk-scroll vk-ab__grid"><div class="vk-ab__msg"><div class="vk-empty"><div class="vk-empty__title">${title}</div><div class="vk-empty__body">${body}</div><button type="button" class="vk-btn">${action}</button></div></div></div>`;
const range = (a, b) => Array.from({ length: b - a }, (_, k) => a + k);
export default {
  name: 'Asset browser',
  blurb: 'The shape a browsable-asset panel (fonts, sounds, icons, media) expands into, and the licence parts that go with it. Each app keeps its own logic inside it.',
  entries: [
    {
      name: 'Asset browser shell: the Fonts list',
      since: '0.41.195',
      rule: 'AGENTS.md "Asset browser shell"',
      classes: ['vk-ab', 'vk-ab__filters', 'vk-ab__main', 'vk-ab__tabs', 'vk-ab__search', 'vk-ab__q', 'vk-ab__pv', 'vk-ab__sum', 'vk-ab__chips', 'vk-ab__cols', 'vk-ab__group', 'vk-ab__rows', 'vk-ab__row', 'vk-ab__row--specimen', 'vk-ab__lead', 'vk-ab__name', 'vk-ab__prev', 'vk-ab__cell', 'vk-ab__act', 'vk-ab__sr', 'vk-ab__msg', 'vk-ab__foot', 'vk-ab__styles', 'vk-ab__acts'],
      note: 'Two frames and a separator: the filters column at the left (sections of chips), the results at the right. The head holds the kind tabs with Collapse, then the search field, the preview text and the summary; under it the column header, then the rows, then the foot with the selected font, its styles and Use. A row whose preview is the font drawn in its own letters is the 44px specimen row. The columns come from one value, --ab-cols, so the header and every row line up.',
      html: `<div style="height:470px;display:flex;background:var(--bg-1)"><div class="vk-ab" style="--ab-cols:26px minmax(150px,1fr) minmax(180px,1.8fr) 84px 96px 54px">
  <div class="vk-ab__filters vk-frame"><div class="vk-scroll"><div class="vk-section"><div class="vk-sec-bar"><h3 class="vk-sec-head">Category</h3></div><div class="vk-ab__chips">${chip('All', true)}${chip('Serif')}${chip('Sans')}${chip('Mono')}${chip('Display')}${chip('Script')}</div></div>
    <div class="vk-section"><div class="vk-sec-bar"><h3 class="vk-sec-head">Has</h3></div><div class="vk-ab__chips">${chip('Italic')}${chip('Variable')}${chip('Latin Ext')}</div></div></div><div class="vk-fsep vk-fsep--r"></div></div>
  <div class="vk-ab__main vk-frame"><div class="vk-frame-head"><div class="vk-ab__tabs"><div class="vk-tabs" role="tablist"><div class="vk-tab is-active" role="tab" tabindex="0" aria-selected="true">Fonts</div><div class="vk-tab" role="tab" tabindex="-1" aria-selected="false">Sounds</div><div class="vk-tab" role="tab" tabindex="-1" aria-selected="false">Icons</div></div><button type="button" class="vk-btn">Collapse</button></div>
    <div class="vk-ab__search"><input class="vk-input vk-ab__q" placeholder="Search fonts" aria-label="Search fonts"><input class="vk-input vk-ab__pv" value="Hamburgefonstiv" aria-label="Preview text"><span class="vk-ab__sum">4 shown of 155</span></div>
    <div class="vk-ab__cols"><span></span><span>Family</span><span>Preview</span><span>Category</span><span>Licence</span><span></span></div></div>
    <div class="vk-scroll vk-ab__rows" role="listbox" aria-label="Fonts" tabindex="0"><div class="vk-ab__group">My fonts</div><div class="vk-ab__row vk-ab__row--specimen" role="option" aria-selected="false"><span class="vk-ab__lead" aria-hidden="true">★</span><span class="vk-ab__name"><b>Northwind Sans</b><small>Uploaded in this file</small></span><span class="vk-ab__prev" style="font-family:Manrope,sans-serif">Hamburgefonstiv</span><span class="vk-ab__cell">Sans</span><span><span class="vk-tag vk-tag--lic">Yours</span></span><button type="button" class="vk-btn vk-btn--compact vk-ab__act">Use</button></div><div class="vk-ab__group">Shared set</div>${FONT_ROWS.map(fontRow).join('')}</div>
    <div class="vk-ab__foot"><div class="vk-store-detail"><span class="vk-store-detail__name">Space Mono</span><span>Colophon Foundry</span><span class="vk-store-detail__credit">Space Mono, OFL 1.1</span><a class="vk-store-detail__end" href="#">Licence</a></div><div class="vk-ab__styles">${chip('Regular', true)}${chip('Italic')}${chip('Bold')}${chip('Bold Italic')}</div><div class="vk-ab__acts"><button type="button" class="vk-btn vk-btn--primary">Use Space Mono</button></div></div></div></div></div>`,
    },
    {
      name: 'Asset browser: a 34px results row (Sounds)',
      since: '0.41.195',
      rule: 'AGENTS.md "Asset browser shell"',
      classes: ['vk-ab__row', 'vk-ab__cols'],
      note: 'A row that is text and facets, with no picture, stays at 34px: a play control, the title with its meta under it, the source, the length, the licence tag and Add. The same grid on --ab-cols as the header. Hover and the selected row tint over the row; the keyboard cursor draws its ring inside.',
      html: `<div class="vk-ab" style="height:auto;--ab-cols:26px minmax(160px,2fr) 100px 52px 96px 62px;padding:0 14px 14px;display:block"><div class="vk-ab__cols"><span></span><span>Title</span><span>Source</span><span>Length</span><span>Licence</span><span></span></div><div class="vk-ab__rows" role="listbox" aria-label="Sounds">
  <div class="vk-ab__row" role="option" aria-selected="false"><button type="button" class="vk-ab__lead" aria-label="Play">▶</button><span class="vk-ab__name"><b>Rain on a tin roof</b><small>ambience · rain</small></span><span class="vk-ab__cell">Openverse</span><span class="vk-ab__cell">0:58</span><span><span class="vk-tag vk-tag--lic">CC BY 4.0</span></span><button type="button" class="vk-btn vk-btn--compact vk-ab__act">Add</button></div>
  <div class="vk-ab__row is-selected" role="option" aria-selected="true"><button type="button" class="vk-ab__lead" aria-label="Play">▶</button><span class="vk-ab__name"><b>Low drone, D</b><small>drone · dark</small></span><span class="vk-ab__cell">Openverse</span><span class="vk-ab__cell">2:31</span><span><span class="vk-tag vk-tag--lic">CC0 1.0</span></span><button type="button" class="vk-btn vk-btn--compact vk-ab__act">Add</button></div>
  <div class="vk-ab__row" role="option" aria-selected="false"><button type="button" class="vk-ab__lead" aria-label="Play">▶</button><span class="vk-ab__name"><b>Street band loop</b><small>music · live</small></span><span class="vk-ab__cell">Openverse</span><span class="vk-ab__cell">1:12</span><span><span class="vk-tag vk-tag--lic vk-tag--nc">CC BY-NC 4.0</span></span><button type="button" class="vk-btn vk-btn--compact vk-ab__act">Add</button></div></div></div>`,
    },
    {
      name: 'The Library item in the top bar',
      since: '0.41.217',
      rule: 'AGENTS.md "Library menu"',
      classes: ['vk-topbar', 'vk-menu'],
      note: 'One form in every app: a button set as the menu titles are, at the right end of the bar. It takes the hover colour while the browser is open.',
      html: `<div style="width:560px;display:grid;gap:8px"><div class="vk-topbar"><div class="vk-menu">File</div><div class="vk-menu">Edit</div><div class="vk-menu">View</div><span style="flex:1"></span><button type="button" class="vk-menu" aria-pressed="false">Library</button></div><div class="vk-topbar"><div class="vk-menu">File</div><div class="vk-menu">Edit</div><div class="vk-menu">View</div><span style="flex:1"></span><button type="button" class="vk-menu" aria-pressed="true">Library</button></div></div>`,
    },
    {
      name: 'Asset browser: an empty view in the list',
      since: '0.41.217',
      rule: 'AGENTS.md "Asset browser shell"',
      classes: ['vk-ab__msg', 'vk-empty__body'],
      note: 'The words of an empty view standing where the rows would, at the list\'s left: a normal line length, not a narrow panel\'s.',
      html: `<div style="width:700px;padding:0 14px 14px"><div class="vk-ab__msg"><div class="vk-empty"><div class="vk-empty__title">No favourites yet</div><div class="vk-empty__body">Press the star beside a sound to keep it here. Favourites stay on this computer, in this browser.</div></div></div></div>`,
    },
    {
      name: 'Folder panel: folders on the left, their files on the right',
      since: '0.41.235',
      use: 'A panel that shows pictures (or video and sound) straight from folders on the person\'s computer: add a folder, pick a file, drag it into the app.',
      rule: 'AGENTS.md "Folder panel"',
      classes: ['vk-ab--compact', 'vk-ab__folder', 'vk-ab__add', 'vk-ab__size', 'vk-ab__grid', 'vk-ab__appact'],
      note: 'A picked file is never tinted: its name turns solid and a tick shows. The × shows on the picked folder, under the pointer or on the keyboard. An app with one action of its own puts it at the foot of the folder column. Working, with the real module and made-up folders: <a href="folder-library.html" style="color:var(--tx-1)">folder-library.html</a>.',
      html: folderPanel(folders(folder('Paper textures', '84', true) + folder('Brand photos 2026', 'needs OK') + folder('Film scans', '212'), 'Import 3 new files…'),
        filesHead('Paper textures', '84 images') + `<div class="vk-scroll vk-ab__grid" role="listbox" aria-label="Files in Paper textures"><div class="vk-ab__group">Fine</div><div class="vk-tilegrid" style="--tile-min:112px">${range(0, 8).map((i) => fileTile(i, i === 2)).join('')}</div><div class="vk-ab__group">Rough</div><div class="vk-tilegrid" style="--tile-min:112px">${range(8, 12).map((i) => fileTile(i)).join('') + range(12, 16).map(waitingTile).join('')}</div></div>`, 'Folders'),
    },
    {
      name: 'Folder panel: no folders yet, a folder that needs OK, and reading a folder',
      since: '0.41.235',
      note: 'Every state is a printed word: on the folder row and in the grid.',
      use: 'The folder panel before anything is added, and after a return visit when the browser asks again.',
      rule: 'AGENTS.md "Folder panel"',
      classes: ['vk-ab--compact', 'vk-ab__msg', 'vk-ab__folder'],
      html: folderPanel(folders(''), folderMsg('No folders yet', 'Add a folder from your computer. Its files stay where they are.', 'Add folder…'), 'Folders, empty')
        + folderPanel(folders(folder('Brand photos 2026', 'needs OK', true) + folder('Film scans', 'not found')), folderMsg('Brand photos 2026 needs your OK', 'Your browser asks again before it reads this folder.', 'Allow…'), 'Folders, one needs OK')
        + folderPanel(folders(folder('Film scans', 'reading…', true)), filesHead('Film scans', 'Reading… 212 files', true) + `<div class="vk-scroll vk-ab__grid" role="listbox" aria-label="Files in Film scans"><div class="vk-tilegrid" style="--tile-min:112px">${range(0, 7).map(waitingTile).join('')}</div></div>`, 'Folders, reading'),
    },
    {
      name: 'Licence tags: open and limiting',
      since: '0.41.195',
      rule: 'AGENTS.md "Licence tags and credit line"',
      classes: ['vk-tag--lic', 'vk-tag--nc'],
      note: 'A tag that names a licence. Neutral for an open one (CC0, CC BY, OFL, MIT); caution for one that limits use (non-commercial, and a Share-Alike that binds an adapted work). The word is always printed: never colour alone.',
      html: `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="vk-tag vk-tag--lic">CC0 1.0</span><span class="vk-tag vk-tag--lic">CC BY 4.0</span><span class="vk-tag vk-tag--lic">OFL 1.1</span><span class="vk-tag vk-tag--lic">MIT</span><span class="vk-tag vk-tag--lic vk-tag--nc">CC BY-NC 4.0</span><span class="vk-tag vk-tag--lic vk-tag--nc">CC BY-SA 3.0</span></div>`,
    },
    {
      name: 'Credit line in the detail strip',
      since: '0.41.195',
      rule: 'AGENTS.md "Licence tags and credit line"',
      classes: ['vk-store-detail__credit'],
      note: 'The selected item\'s credit text sits in the detail strip between its name and the end links: quiet (--tx-2-hi), one line cut with an ellipsis, and selectable, because it is meant to be copied.',
      html: `<div class="vk-store-detail" style="width:720px"><span class="vk-store-detail__name">Kiwi Soda</span><span>Kiwi Soda</span><span class="vk-store-detail__credit">"Kiwi Soda" by Pixel Sagas, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://example.org/kiwi-soda</span><a class="vk-store-detail__end" href="#">Source</a></div>`,
    },
    {
      name: 'Help > Licences: what an app bundles',
      since: '0.41.195',
      rule: 'AGENTS.md "Licence tags and credit line"',
      classes: ['vk-licences', 'vk-lic', 'vk-lic__head', 'vk-lic__name', 'vk-lic__text'],
      note: 'The one dialog layout every app uses to list what it ships: a set per row with its name and a meta line, the licence tag, and Licence text, which opens the full text under the row (mono, selectable, scrolls). Sets rest on --bg-3 like a dialog pick list.',
      html: `<div class="vk-modal" style="width:560px"><div class="vk-modal__title">Licences</div><div class="vk-modal__body vk-scrollbar" style="max-height:330px"><div class="vk-licences">
  <div class="vk-lic"><div class="vk-lic__head"><span class="vk-lic__name">Shared fonts<small>155 families, served from fonts.v3ktr.com</small></span><span class="vk-tag vk-tag--lic">OFL 1.1</span><button type="button" class="vk-btn vk-btn--compact" aria-expanded="true">Licence text</button></div><pre class="vk-lic__text vk-copyable">Copyright (c) the family authors. This Font Software is licensed under the SIL Open Font License, Version 1.1. This licence is copied below, and is also available with a FAQ at https://openfontlicense.org</pre></div>
  <div class="vk-lic"><div class="vk-lic__head"><span class="vk-lic__name">Darktech LDR<small>1 family, shown with Share-alike on</small></span><span class="vk-tag vk-tag--lic vk-tag--nc">CC BY-SA 3.0</span><button type="button" class="vk-btn vk-btn--compact" aria-expanded="false">Licence text</button></div></div>
  <div class="vk-lic"><div class="vk-lic__head"><span class="vk-lic__name">Depth Anything<small>the depth model</small></span><span class="vk-tag vk-tag--lic">Apache 2.0</span><button type="button" class="vk-btn vk-btn--compact" aria-expanded="false">Licence text</button></div></div></div></div>
  <div class="vk-modal__actions"><button type="button" class="vk-btn vk-btn--primary">Close</button></div></div>`,
    },
    {
      name: 'Help > Licences: the Software group',
      since: '0.41.210',
      rule: 'AGENTS.md "Licence tags and credit line"',
      classes: [],
      note: 'Code an app ships that is not a font, an icon set or a model comes last, under its own sub-heading: one row per package with its version and what it is for, the licence tag, Source, and Licence text. Listed whether or not it has been used.',
      html: `<div class="vk-modal vk-modal--wide"><div class="vk-modal__title">Licences</div><div class="vk-modal__body vk-scrollbar" style="max-height:360px"><div class="vk-licences">
  <div class="vk-lic"><div class="vk-lic__head"><span class="vk-lic__name">Shared fonts<small>served from fonts.v3ktr.com</small></span><span class="vk-tag vk-tag--lic">OFL 1.1</span><button type="button" class="vk-btn vk-btn--compact" aria-expanded="false">Licence text</button></div></div></div>
  <div class="vk-licences"><div class="vk-micro-label vk-sub-head" role="heading" aria-level="3">Software</div>
  <div class="vk-lic"><div class="vk-lic__head"><span class="vk-lic__name">woff2-encoder<small>2.0.0, writes .woff2 font files</small></span><span class="vk-tag vk-tag--lic">MIT</span><a href="#">Source</a><button type="button" class="vk-btn vk-btn--compact" aria-expanded="false">Licence text</button></div></div>
  <div class="vk-lic"><div class="vk-lic__head"><span class="vk-lic__name">brotli<small>compression, inside the encoder</small></span><span class="vk-tag vk-tag--lic">MIT</span><a href="#">Source</a><button type="button" class="vk-btn vk-btn--compact" aria-expanded="false">Licence text</button></div></div></div></div>
  <div class="vk-modal__actions"><button type="button" class="vk-btn vk-btn--primary">Close</button></div></div>`,
    },
  ],
};
