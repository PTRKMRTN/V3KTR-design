// Catalogue group: dialogs and overlays. See rails-viewport.mjs for the entry shape.
export default {
  name: 'Dialogs',
  blurb: 'What sits inside a modal dialog.',
  entries: [
    {
      name: 'Keyboard shortcuts sheet',
      since: '0.41.226',
      rule: 'AGENTS.md "Keyboard shortcuts sheet"; interactions/keys-sheet.js',
      classes: ['vk-modal--keys', 'vk-keys', 'vk-keys__head', 'vk-keys__search', 'vk-keys__grid', 'vk-keys__group', 'vk-keys__list', 'vk-keys__row', 'vk-keys__or', 'vk-keys__note', 'vk-keys__text', 'vk-keys__none', 'vk-keys__foot'],
      note: 'Help > Shortcuts in every app: one search, grouped rows with the keys first. keysSheet() builds it from the app\'s own action table. Demo narrowed to the catalogue column.',
      html: `<div class="vk-modal vk-modal--keys" style="width:600px;max-width:100%;animation:none;margin:0"><div class="vk-modal__title">Shortcuts</div><div class="vk-modal__body" style="max-height:none"><div class="vk-keys" style="--vks-k:166px;--vks-w:250px"><div class="vk-keys__head"><input class="vk-input vk-keys__search" type="search" placeholder="Search shortcuts" aria-label="Search shortcuts"></div><p class="vk-hint vk-keys__none" hidden>No shortcut matches. Try a verb (group, zoom) or a key (Shift, V).</p><div class="vk-keys__grid">
  <section class="vk-keys__group"><h3 class="vk-sec-head">Edit</h3><dl class="vk-keys__list"><div class="vk-keys__row"><dt><kbd class="vk-kbd">Ctrl+Z</kbd></dt><dd><span class="vk-keys__text">Undo</span></dd></div><div class="vk-keys__row"><dt><kbd class="vk-kbd">Ctrl+Shift+Z</kbd><span class="vk-keys__or">or</span><kbd class="vk-kbd">Ctrl+Y</kbd></dt><dd><span class="vk-keys__text">Redo</span></dd></div><div class="vk-keys__row"><dt><kbd class="vk-kbd">Ctrl+V</kbd></dt><dd><span class="vk-keys__text">Paste</span></dd></div></dl></section>
  <section class="vk-keys__group"><h3 class="vk-sec-head">View</h3><dl class="vk-keys__list"><div class="vk-keys__row"><dt><kbd class="vk-kbd">F</kbd></dt><dd><span class="vk-keys__text">Fit<small class="vk-keys__note">canvas</small></span></dd></div><div class="vk-keys__row"><dt><kbd class="vk-kbd">Ctrl+R</kbd></dt><dd><span class="vk-keys__text">Rulers</span></dd></div></dl></section>
</div><p class="vk-hint vk-keys__foot">Typing in a field never triggers a shortcut.</p></div></div><div class="vk-modal__actions"><button class="vk-btn">Close</button></div></div>`,
    },
    {
      name: 'Livelink: the Connected rows',
      since: '0.41.223',
      rule: 'AGENTS.md "Livelink"',
      classes: ['vk-livelink-tile'],
      note: 'Each app leads its row with its own tile in the icon column: its letter in its colour for this app, a solid tile when linked, a grey letter when not open. The words say the state.',
      html: `<div class="vk-menu-pop" style="position:static;display:block;width:250px"><div class="vk-menu-label">Connected</div>
  <div class="vk-menu-item" tabindex="0"><span class="vk-menu-ic vk-livelink-tile"><span class="vk-link__mark is-linked" data-app="processor" aria-hidden="true">P</span></span><span>PROCESSOR: linked</span></div>
  <div class="vk-menu-item is-static" tabindex="0"><span class="vk-menu-ic vk-livelink-tile"><span class="vk-link__mark" data-app="kompositor" aria-hidden="true">K</span></span><span>KOMPOSITOR: not open</span></div>
  <div class="vk-menu-item is-static" tabindex="0"><span class="vk-menu-ic vk-livelink-tile"><span class="vk-link__mark is-self" data-app="dimensor" aria-hidden="true">D</span></span><span>DIMENSOR: this app</span></div></div>`,
    },
    {
      name: 'Tall dialog: the middle scrolls',
      since: '0.41.152',
      rule: 'AGENTS.md "Tall dialogs scroll in the middle"',
      classes: ['vk-modal__body'],
      note: 'A dialog is never taller than the window less 22px top and bottom. Everything between the title and the actions sits in .vk-modal__body, which scrolls; the title and the action row stay put. (Demo capped at 300px.)',
      html: `<div class="vk-modal" style="width:340px;max-height:300px"><div class="vk-modal__title">Import SVG</div><div class="vk-modal__body vk-scrollbar" style="padding:8px 18px 16px">
  <div class="vk-dlg-preview is-empty">Preview</div><div class="vk-row vk-row--ctl" style="margin-top:3px"><span class="vk-row__label">Depth</span><span class="vk-scrub__val" style="margin-left:auto">12 mm</span></div>
  <div class="vk-row vk-row--ctl" style="margin-top:3px"><span class="vk-row__label">Bevel</span><span class="vk-scrub__val" style="margin-left:auto">1 mm</span></div>
  <div class="vk-row vk-row--ctl" style="margin-top:3px"><span class="vk-row__label">Material</span><span class="vk-scrub__val" style="margin-left:auto">Brushed</span></div></div>
  <div class="vk-modal__actions" style="padding-top:12px"><button class="vk-btn">Cancel</button><button class="vk-btn vk-btn--primary">Import</button></div></div>`,
    },
    {
      name: 'A pick list in a dialog, with a note on each row',
      since: '0.41.180',
      rule: 'AGENTS.md "Dialog pick list, row note, three actions"',
      classes: ['vk-modal__list', 'vk-row__note'],
      note: 'Rows inside a dialog sit one step up from its ground (--bg-3); hover and the selected row tint over that. A short note at the right end of a row is .vk-row__note (11px, --tx-2-hi, --tx-1 on a hovered row, white on the selected row). The list brings its own 18px side padding.',
      html: `<div class="vk-modal" style="width:360px"><div class="vk-modal__title">Use in an FX</div><div class="vk-modal__msg">Pick the image slot to fill with it. Your open image stays as it is.</div>
  <div class="vk-modal__list" role="listbox" aria-label="Image slots"><div class="vk-row is-selected" role="option" aria-selected="true" tabindex="0"><span class="vk-row__label">Image · Image</span><span class="vk-row__note">has an image</span></div><div class="vk-row" role="option" aria-selected="false" tabindex="-1"><span class="vk-row__label">Pattern · Stamp Image</span><span class="vk-row__note">no image</span></div><div class="vk-row" role="option" aria-selected="false" tabindex="-1"><span class="vk-row__label">Depth DOF · Aperture Image</span><span class="vk-row__note">no image</span></div></div>
  <div class="vk-modal__actions"><button class="vk-btn">Back</button></div></div>`,
    },
    {
      name: 'Submenu, context menu and a tool that cannot be used',
      since: '0.41.232',
      rule: 'AGENTS.md "Submenu, context menu, a tool that cannot be used"',
      classes: ['vk-menu-pop', 'vk-menu-item', 'vk-menu-sub', 'vk-menu-more', 'vk-menu-pop--ctx', 'vk-vtools__t'],
      note: 'A parent row carries the small arrow and opens its own pop beside it. A context menu is the same pop at the pointer (drawn in place here). A tool that cannot be used dims, takes no hover and says why in its tip.',
      html: `<div style="display:flex;gap:40px;align-items:flex-start;flex-wrap:wrap;padding:8px 0 70px">
  <div class="vk-menu-pop" role="menu" aria-label="Object" style="display:block;position:relative;top:0;width:228px" data-demo="parent">
    <div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Group</span><span class="vk-menu-kbd">Ctrl G</span></div>
    <div class="vk-menu-sub is-open" role="none"><div class="vk-menu-item is-hover" role="menuitem" tabindex="-1" aria-haspopup="menu" aria-expanded="true"><span>Arrange</span><i class="vk-menu-more" aria-hidden="true">▸</i></div>
      <div class="vk-menu-pop" role="menu" aria-label="Arrange" style="min-width:180px"><div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Bring to front</span></div><div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Send to back</span></div></div></div>
    <div class="vk-menu-item is-disabled" role="menuitem" tabindex="-1" aria-disabled="true"><span>Ungroup</span></div>
  </div>
  <div class="vk-menu-pop vk-menu-pop--ctx" role="menu" aria-label="Layer menu" style="position:static;width:200px;margin-left:190px"><div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Duplicate</span></div><div class="vk-menu-item" role="menuitem" tabindex="-1"><span>Delete</span></div></div>
  <div style="display:flex;flex-direction:column;gap:2px" data-demo="tools"><button class="vk-vtools__t" aria-label="Select">{{ic:cursor:16}}</button><button class="vk-vtools__t" aria-disabled="true" aria-label="Crop" data-tip="Crop" data-tip-desc="Select an image first.">{{ic:frame:16}}</button></div>
</div>`,
    },
    {
      name: 'Tick box in a dialog',
      since: '0.41.231',
      rule: 'AGENTS.md "Tick box (apps)"',
      classes: ['vk-check', 'vk-check__in', 'vk-check__box', 'vk-check__t'],
      note: 'A real checkbox in a label: off, on, hover, focus and disabled. In a dialog it sits between the message and the actions with the dialog\'s own 18px inset; never pre-ticked when the choice gives something up.',
      html: `<div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
  <div class="vk-modal" style="width:440px"><div class="vk-modal__title">Image from DIMENSOR</div><div class="vk-modal__msg">DIMENSOR sent an image. Replace the current image with it?</div><label class="vk-check"><input type="checkbox" class="vk-check__in"><span class="vk-check__box" aria-hidden="true"></span><span class="vk-check__t">Don't ask again (always replace)</span></label><div class="vk-modal__actions"><button class="vk-btn">Keep mine</button><button class="vk-btn vk-btn--primary">Replace</button></div></div>
  <div style="display:flex;flex-direction:column;gap:4px;background:var(--bg-2);padding:14px 18px"><label class="vk-check"><input type="checkbox" class="vk-check__in" checked><span class="vk-check__box" aria-hidden="true"></span><span class="vk-check__t">On</span></label><label class="vk-check"><input type="checkbox" class="vk-check__in"><span class="vk-check__box" aria-hidden="true"></span><span class="vk-check__t">Off</span></label><label class="vk-check" aria-disabled="true"><input type="checkbox" class="vk-check__in" disabled><span class="vk-check__box" aria-hidden="true"></span><span class="vk-check__t">Disabled</span></label></div>
</div>`,
    },
    {
      name: 'Three actions in a dialog',
      since: '0.41.180',
      rule: 'AGENTS.md "Dialog pick list, row note, three actions"',
      classes: ['vk-modal__actions'],
      note: 'Order left to right: the way out, the alternative, the main action last and --primary. All three are normal-size .vk-btn. In a wide dialog they sit on one line at the right; at the narrowest dialog (300px) they wrap, still right-aligned, 8px apart both ways.',
      html: `<div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
  <div class="vk-modal" style="width:440px"><div class="vk-modal__title">Image from DIMENSOR</div><div class="vk-modal__msg">DIMENSOR sent an image (400 × 300, with its exact depth). Replace the current image with it?</div><div class="vk-modal__actions"><button class="vk-btn">Keep mine</button><button class="vk-btn">Use in an FX…</button><button class="vk-btn vk-btn--primary">Replace</button></div></div>
  <div class="vk-modal" style="width:300px"><div class="vk-modal__title">Image from DIMENSOR</div><div class="vk-modal__msg">Replace the current image with it?</div><div class="vk-modal__actions"><button class="vk-btn">Keep mine</button><button class="vk-btn">Use in an FX…</button><button class="vk-btn vk-btn--primary">Replace</button></div></div>
</div>`,
    },
    {
      name: 'Dialog preview: a live view you can turn',
      since: '0.41.142',
      rule: 'AGENTS.md "Dialog preview"',
      classes: ['vk-dlg-preview'],
      note: 'The picture box at the top of an import dialog: 190px tall on the canvas well, holding a live view that redraws as the options change; grab to turn it. Empty state: a line of text.',
      html: `<div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
  <div class="vk-modal" style="width:360px"><div class="vk-modal__title">Import SVG</div><div style="padding:0 18px 16px"><div class="vk-dlg-preview vk-canvas-nav"><svg viewBox="0 0 360 190"><ellipse cx="140" cy="100" rx="52" ry="48" fill="#e2572e"/><path d="M196 62l58-10v70l-58 10z" fill="#19b5b1"/><path d="M264 132l30-80 22 80z" fill="#f6c51f"/></svg></div><span class="vk-dlg-preview__hint">Drag to turn</span><div class="vk-scrub" style="--fill:35%"><span class="vk-scrub__fill"></span><span class="vk-scrub__label">Extrude</span><span class="vk-scrub__val">0.35</span></div></div></div>
  <div class="vk-modal" style="width:300px"><div class="vk-modal__title">Import SVG</div><div style="padding:0 18px 16px"><div class="vk-dlg-preview is-empty">No shapes to extrude</div></div></div>
</div>`,
    },
    {
      name: 'Dialog preview on a flat picture: the transparency checker',
      since: '0.41.186',
      rule: 'AGENTS.md "Dialog preview"',
      classes: ['vk-dlg-preview--checker'],
      note: 'A flat picture (a logo, an SVG) on the dark well can vanish. With .vk-dlg-preview--checker the well is a transparency checker of two neutral mid greys (--checker-a, --checker-b, 8px squares): a near-black logo and a white logo both read, with no measurement. Contrast with the two squares (#777777 first, #8e8e8e second). Reads, 3.2:1 or more on both: #000000 to #2a2a2a and #fdfdfd up. Weak, under 3.2 on at least one: the greys between, for example #333333 2.82 / 3.86 and #eeeeee 3.86 / 2.82. Lost, under 1.5 on at least one: #5c5c5c to #afafaf (under 1.5 on both: #717171 to #959595), for example #838383 1.18 / 1.16. Not for a photograph or a render. Never on .is-empty. The slider in a dialog now has a visible empty track beside its fill.',
      html: `<div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
  <div class="vk-modal" style="width:300px"><div class="vk-modal__title">Near-black logo</div><div style="padding:0 18px 16px"><div class="vk-dlg-preview vk-dlg-preview--checker"><svg viewBox="0 0 264 190"><circle cx="132" cy="95" r="52" fill="#111"/><path d="M110 96l22-30 22 30-22 30z" fill="#303030"/></svg></div><div class="vk-scrub" style="--fill:35%"><span class="vk-scrub__fill"></span><span class="vk-scrub__label">Depth</span><span class="vk-scrub__val">12 mm</span></div></div></div>
  <div class="vk-modal" style="width:300px"><div class="vk-modal__title">White logo</div><div style="padding:0 18px 16px"><div class="vk-dlg-preview vk-dlg-preview--checker"><svg viewBox="0 0 264 190"><circle cx="132" cy="95" r="52" fill="#fff"/><path d="M110 96l22-30 22 30-22 30z" fill="#d9d9d9"/></svg></div><div class="vk-scrub" style="--fill:35%"><span class="vk-scrub__fill"></span><span class="vk-scrub__label">Depth</span><span class="vk-scrub__val">12 mm</span></div></div></div>
  <div class="vk-modal" style="width:300px"><div class="vk-modal__title">Mid-grey logo (the limit)</div><div style="padding:0 18px 16px"><div class="vk-dlg-preview vk-dlg-preview--checker"><svg viewBox="0 0 264 190"><circle cx="132" cy="95" r="52" fill="#838383"/></svg></div></div></div>
</div>`,
    },
    {
      name: 'A wide dialog',
      since: '0.41.209',
      rule: 'AGENTS.md "Wide dialog and dialog focus"',
      classes: ['vk-modal--wide'],
      note: 'Add .vk-modal--wide for a dialog that lists things (PROCESSOR, Help > Licences): 560px, never wider than 90% of the window. It is the one width above the default (300 to 440px); an app sets no width of its own. Left: the default; right: wide.',
      html: `<div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
  <div class="vk-modal"><div class="vk-modal__title">Default</div><div class="vk-modal__msg">Up to 440px wide.</div><div class="vk-modal__actions"><button class="vk-btn vk-btn--primary">Close</button></div></div>
  <div class="vk-modal vk-modal--wide"><div class="vk-modal__title">Licences</div><div class="vk-modal__msg">560px wide, for a list of sets with a licence line each.</div><div class="vk-modal__actions"><button class="vk-btn vk-btn--primary">Close</button></div></div>
</div>`,
    },
    {
      name: 'Tab stays inside a dialog',
      since: '0.41.209',
      rule: 'AGENTS.md "Wide dialog and dialog focus"',
      classes: [],
      note: 'interactions/modal-focus.js: trapFocus(modalEl, { initial }) keeps Tab and Shift+Tab inside an open dialog and release() hands focus back to the control that opened it. It reaches links (a link with an href was unreachable in the first app trap), buttons, fields, selects, text areas, a scrolling text box, contenteditable and tabindex 0, and one stop per radio group; it skips disabled (a disabled fieldset too), tabindex -1, hidden, visibility:hidden, inert and closed-details content; a button that is only aria-disabled stays in, so its why-tip can be reached. Dialogs over dialogs: only the newest traps. Escape and the scrim click stay with the app.',
      html: `<div class="vk-modal"><div class="vk-modal__title">Tab order</div><div class="vk-modal__msg"><a href="#" style="color:var(--tx-1)">A link</a> comes first, then Cancel, then Export. Tab on Export goes back to the link.</div><div class="vk-modal__actions"><button class="vk-btn">Cancel</button><button class="vk-btn vk-btn--primary">Export</button></div></div>`,
    },
  ],
};
