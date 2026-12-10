// Catalogue group: rails and viewport tools. One entry per shipped component (or family); `classes` lists every base class the entry shows, which is what
// the coverage gate in scripts/check-drift.mjs reads. `{{ic:name:size}}` becomes an inline menu icon. Demos render with the real CSS, in the page's theme.
export default {
  name: 'Rails and viewport tools',
  blurb: 'The add-rail, the tool column over a canvas, and what is drawn on a viewport.',
  entries: [
    {
      name: 'Tool group as a solid block that pushes',
      since: '0.41.170',
      rule: 'AGENTS.md "Tool groups open in place and push the tiles below down"',
      classes: ['vk-vtools__t--grp', 'vk-vtools__block', 'vk-vtools__bm', 'vk-vtools--cols2'],
      note: 'A group tile opens its members as one solid block directly under it and the tiles below move down; nothing floats. The open tile and the block share one tone, the chosen member a stronger step. Left: one column, the block one tile wide. Right: two columns (.vk-vtools--cols2), the block spans both. One column only when the largest group still fits when open, else two; decided from the window height and never when a group opens, so no tile changes column.',
      html: `<div style="display:flex;gap:56px;align-items:flex-start;justify-content:flex-end;width:340px;padding:6px 0"><div><div class="vk-vtools" style="align-items:flex-end"><button class="vk-vtools__t" aria-label="Select">{{ic:cursor:16}}</button><button class="vk-vtools__t vk-vtools__t--grp is-open" aria-expanded="true" aria-controls="shp" aria-label="Shapes">{{ic:frame:16}}</button><div class="vk-vtools__block" id="shp" role="radiogroup" aria-label="Shapes"><button class="vk-vtools__bm" role="radio" aria-checked="true">{{ic:frame:16}}</button><button class="vk-vtools__bm" role="radio" aria-checked="false">{{ic:crop:16}}</button><button class="vk-vtools__bm" role="radio" aria-checked="false">{{ic:curve:16}}</button><button class="vk-vtools__bm" role="radio" aria-checked="false">{{ic:doc:16}}</button></div><button class="vk-vtools__t" aria-label="Hand">{{ic:camera:16}}</button><button class="vk-vtools__t" aria-label="Zoom">{{ic:zoom:16}}</button></div></div><div><div class="vk-vtools vk-vtools--cols2"><button class="vk-vtools__t" aria-label="Select">{{ic:cursor:16}}</button><button class="vk-vtools__t" aria-label="Direct">{{ic:cursor:16}}</button><button class="vk-vtools__t vk-vtools__t--grp is-open" aria-expanded="true" aria-controls="shp2" aria-label="Shapes">{{ic:frame:16}}</button><button class="vk-vtools__t" aria-label="Pen">{{ic:curve:16}}</button><div class="vk-vtools__block" id="shp2" role="radiogroup" aria-label="Shapes"><button class="vk-vtools__bm" role="radio" aria-checked="true">{{ic:frame:16}}</button><button class="vk-vtools__bm" role="radio" aria-checked="false">{{ic:crop:16}}</button><button class="vk-vtools__bm" role="radio" aria-checked="false">{{ic:curve:16}}</button><button class="vk-vtools__bm" role="radio" aria-checked="false">{{ic:doc:16}}</button></div><button class="vk-vtools__t" aria-label="Hand">{{ic:camera:16}}</button><button class="vk-vtools__t" aria-label="Zoom">{{ic:zoom:16}}</button></div></div></div>`,
    },
    {
      name: 'Tool settings that do not fit: +n',
      since: '0.41.216',
      rule: 'AGENTS.md "Tool-column extras"',
      classes: ['vk-vtools__t--val', 'vk-vscrub__name'],
      note: 'Controls past the column\'s room fold into a +n tile. Left: they open in the column under it and the tiles below move down. Right: where the column has no room to push, the same controls open in a sideways row.',
      html: `<div style="display:flex;gap:120px;align-items:flex-start;justify-content:flex-end;width:340px;padding:6px 0"><div class="vk-vtools" style="width:30px"><div class="vk-vscrub" tabindex="0" role="slider" aria-label="STA" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"><i style="height:0%"></i><b class="vk-vscrub__name" aria-hidden="true">STA</b><span>0</span></div><button class="vk-vtools__t vk-vtools__t--val" aria-expanded="true" aria-label="+2, more Ellipse controls">+2</button><div class="vk-vtools" role="group" aria-label="More Ellipse controls"><div class="vk-vscrub" tabindex="0" role="slider" aria-label="END" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><i style="height:75%"></i><b class="vk-vscrub__name" aria-hidden="true">END</b><span>270</span></div><button class="vk-vtools__t vk-vtools__t--val" aria-label="PIE, Arc closure">PIE</button></div><div class="vk-vtools__sep"></div><button class="vk-vtools__t" aria-label="Select">{{ic:cursor:16}}</button><button class="vk-vtools__t" aria-label="Ellipse" aria-pressed="true">{{ic:frame:16}}</button><button class="vk-vtools__t" aria-label="Zoom">{{ic:zoom:16}}</button></div><div class="vk-vtools" style="width:30px"><div class="vk-vscrub" tabindex="0" role="slider" aria-label="STA" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"><i style="height:0%"></i><b class="vk-vscrub__name" aria-hidden="true">STA</b><span>0</span></div><div class="vk-vtools__fly"><button class="vk-vtools__t vk-vtools__t--val" aria-expanded="true" aria-label="+2, more Ellipse controls">+2</button><div class="vk-vtools__opts" role="group" aria-label="More Ellipse controls"><div class="vk-vscrub" tabindex="0" role="slider" aria-label="END" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><i style="height:75%"></i><b class="vk-vscrub__name" aria-hidden="true">END</b><span>270</span></div><button class="vk-vtools__t vk-vtools__t--val" aria-label="PIE, Arc closure">PIE</button></div></div><div class="vk-vtools__sep"></div><button class="vk-vtools__t" aria-label="Select">{{ic:cursor:16}}</button><button class="vk-vtools__t" aria-label="Ellipse" aria-pressed="true">{{ic:frame:16}}</button><button class="vk-vtools__t" aria-label="Zoom">{{ic:zoom:16}}</button></div></div>`,
    },
    {
      name: 'Toolbar, Expanded mode',
      since: '0.41.171',
      rule: 'AGENTS.md "Toolbar modes: Minimal and Expanded"',
      classes: ['vk-vtools--expanded', 'vk-vtools--cols3', 'vk-vtools__grid', 'vk-vtools__glabel'],
      note: 'The tool column with every tile exposed in labelled groups, flat, no open state (the user setting, View > Toolbar: Expanded; Minimal is the push block). Neutral: grey titles, the usual grey tiles, the active tool the accent. Two columns when the whole stack fits the window, else three (.vk-vtools--cols3), else it scrolls. The view controls are not here: they are the bottom floating viewport toolbar.',
      html: `<div style="display:flex;gap:56px;align-items:flex-start;justify-content:flex-end;width:340px;padding:6px 0"><div><div class="vk-vtools vk-vtools--expanded"><div class="vk-vtools__glabel">Select</div><div class="vk-vtools__grid"><button class="vk-vtools__t" aria-label="Select" style="background:var(--accent);color:var(--on-accent)">{{ic:cursor:16}}</button><button class="vk-vtools__t" aria-label="Direct">{{ic:cursor:16}}</button></div><div class="vk-vtools__glabel">Shapes</div><div class="vk-vtools__grid"><button class="vk-vtools__t" aria-label="Rectangle">{{ic:frame:16}}</button><button class="vk-vtools__t" aria-label="Ellipse">{{ic:crop:16}}</button><button class="vk-vtools__t" aria-label="Polygon">{{ic:curve:16}}</button><button class="vk-vtools__t" aria-label="Star">{{ic:doc:16}}</button><button class="vk-vtools__t" aria-label="Line">{{ic:camera:16}}</button></div><div class="vk-vtools__glabel">Tools</div><div class="vk-vtools__grid"><button class="vk-vtools__t" aria-label="Hand">{{ic:camera:16}}</button><button class="vk-vtools__t" aria-label="Zoom">{{ic:zoom:16}}</button></div></div></div><div><div class="vk-vtools vk-vtools--expanded vk-vtools--cols3"><div class="vk-vtools__glabel">Select</div><div class="vk-vtools__grid"><button class="vk-vtools__t" aria-label="Select" style="background:var(--accent);color:var(--on-accent)">{{ic:cursor:16}}</button><button class="vk-vtools__t" aria-label="Direct">{{ic:cursor:16}}</button></div><div class="vk-vtools__glabel">Shapes</div><div class="vk-vtools__grid"><button class="vk-vtools__t" aria-label="Rectangle">{{ic:frame:16}}</button><button class="vk-vtools__t" aria-label="Ellipse">{{ic:crop:16}}</button><button class="vk-vtools__t" aria-label="Polygon">{{ic:curve:16}}</button><button class="vk-vtools__t" aria-label="Star">{{ic:doc:16}}</button><button class="vk-vtools__t" aria-label="Line">{{ic:camera:16}}</button></div><div class="vk-vtools__glabel">Tools</div><div class="vk-vtools__grid"><button class="vk-vtools__t" aria-label="Hand">{{ic:camera:16}}</button><button class="vk-vtools__t" aria-label="Zoom">{{ic:zoom:16}}</button></div></div></div></div>`,
    },
    {
      name: 'Narrow scrub, horizontal',
      since: '0.41.172',
      rule: 'AGENTS.md "Toolbar modes" (View controls); interactions/vscrub.js',
      classes: ['vk-vscrub--h'],
      note: 'The one-number narrow scrub laid flat for a horizontal toolbar (INCEPTOR\'s zoom % in the bottom viewport toolbar): 26px tall like the buttons beside it, icon and number side by side, the fill grows left to right. Same gestures: drag (along x), wheel, arrows.',
      html: `<div style="display:flex;gap:2px;align-items:center;padding:8px 0"><button class="vk-vtools__t" style="height:26px" aria-label="Snap">{{ic:cursor:16}}</button><div class="vk-vscrub vk-vscrub--h" tabindex="0" role="slider" aria-label="Zoom" aria-valuenow="47" aria-valuemin="0" aria-valuemax="100" data-tip="Zoom"><i style="width:47%"></i>{{ic:zoom:14}}<span>47%</span></div><button class="vk-vtools__t" style="height:26px" aria-label="Fit">{{ic:frame:16}}</button></div>`,
    },
    {
      name: 'Add rail in a column of its own',
      since: '0.41.230',
      rule: 'AGENTS.md "An add rail in a column of its own"; interactions/rail-view.js',
      classes: ['vk-rail-head', 'vk-rail-chips', 'vk-rail-item', 'vk-icon-tog', 'vk-group-label'],
      note: "INCEPTOR's Canvas tab: a permanent 176px column (the window inset on both sides, so the rows have 132px) with the rail as it is anywhere else. Every name shows whole. A row for something not built yet is a plain disabled row, no version tag; its tip says why. Widths are the app's.",
      html: `<div style="display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap">
  <div style="width:176px;box-sizing:border-box;background:var(--bg-1);padding:22px">
    <div class="vk-rail-head"><div class="vk-rail-chips"><button class="vk-chip vk-chip--group is-on">ALL</button><button class="vk-chip vk-chip--group" style="--gcol:var(--type-violet)">FIELDS</button></div><button class="vk-icon-tog" aria-label="Show icons">{{ic:railicons:15}}</button></div>
    <div class="vk-group-label" style="--gcol:var(--tx-1);padding:6px 0 4px">BRING IN</div>
    <button class="vk-rail-item" style="--gcol:var(--tx-1)">{{ic:image:14}}<span class="vk-rail-item__nm">Reference image</span></button>
    <button class="vk-rail-item" style="--gcol:var(--tx-1)">{{ic:depth:14}}<span class="vk-rail-item__nm">Differential growth</span></button>
    <button class="vk-rail-item" style="--gcol:var(--tx-1)" aria-disabled="true" data-tip="Luminance mask" data-tip-desc="Coming in a later version.">{{ic:doc:14}}<span class="vk-rail-item__nm">Luminance mask</span></button>
  </div>
  <p class="th-note" style="max-width:36ch">One column, 176px, in both views. The Canvas tab: rail 176, Layers 232, Properties 280, canvas 1232 at 1920.</p></div>`,
    },
    {
      name: 'Rail view switch + filter chips',
      since: '0.41.124',
      rule: 'AGENTS.md "Rail view switch + filter chips"; interactions/rail-view.js',
      classes: ['vk-rail-head', 'vk-rail-chips', 'vk-rail-item', 'vk-icon-tog', 'vk-group-title', 'vk-group-label'],
      note: 'A head row: the group chips, then one toggle that flips icons-only and icon + label. Icons view = the app\'s tile grid (144px); labels view = rows (192px, or the icons rail if that is wider). A row not built yet is a disabled row with no tag; the depth star follows the name.',
      html: `<div style="display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap">
  <div style="width:192px;background:var(--bg-1);padding:14px 11px">
    <div class="vk-rail-head"><div class="vk-rail-chips"><button class="vk-chip vk-chip--group is-on">ALL</button><button class="vk-chip vk-chip--group" style="--gcol:var(--type-rose)">REP</button><button class="vk-chip vk-chip--group" style="--gcol:var(--type-amber)">DEF</button><button class="vk-chip vk-chip--group" style="--gcol:var(--type-teal)">STY</button></div><button class="vk-icon-tog" aria-label="Show icons">{{ic:railicons:15}}</button></div>
    <div class="vk-group-label" style="--gcol:var(--type-rose);padding:6px 0 4px">REPLICATE</div>
    <button class="vk-rail-item" style="--gcol:var(--type-rose)">{{ic:dup:14}}<span class="vk-rail-item__nm">Repeat<i class="vk-rail-item__star">★</i></span></button>
    <button class="vk-rail-item" style="--gcol:var(--type-rose)">{{ic:flip:14}}<span class="vk-rail-item__nm">Mirror</span></button>
    <button class="vk-rail-item" style="--gcol:var(--type-rose)" aria-disabled="true" data-tip="Connect" data-tip-desc="Coming in a later version.">{{ic:link:14}}<span class="vk-rail-item__nm">Connect</span></button>
    <button class="vk-rail-item is-disabled" style="--gcol:var(--type-rose)">{{ic:grid3d:14}}<span class="vk-rail-item__nm">At maximum</span></button>
  </div>
  <p class="th-note" style="max-width:36ch">Rest, star, not-built-yet and at-maximum rows. The toggle's icon is the view it switches to.</p></div>`,
    },
    {
      name: 'Rail scroll hint',
      since: '0.41.130',
      rule: 'AGENTS.md "Rail scroll hint"; interactions/rail-scrollhint.js',
      classes: ['vk-rail-scrollhint'],
      note: 'In the rail header after the chips, outside the scroller: hidden unless the rail overflows; dimmed once at the bottom. The noun is the app\'s ("Scroll FX", "Scroll").',
      html: `<div style="display:flex;gap:28px"><div style="width:144px"><div class="vk-rail-scrollhint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg><span>Scroll FX</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></div></div>
  <div style="width:144px"><div class="vk-rail-scrollhint is-end"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg><span>Scroll FX</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></div></div></div>`,
    },
    {
      name: 'Tool column: tiles, narrow scrub, fly-out',
      since: '0.41.119',
      rule: 'AGENTS.md "Tool-column extras"; interactions/vscrub.js, vfly.js',
      classes: ['vk-vtools', 'vk-vscrub', 'vk-vscrub__name', 'vk-brush-ring'],
      note: 'The column down the right of a viewport while a tool is on: 30px tiles, a done tile, a one-number vertical scrub (a number tile names itself with a three-letter name above the value, v0.41.207), a value tile that folds a picker out to the left, a pressed text tile shown by an accent bar.',
      html: `<div style="position:relative;width:360px;height:330px;background:var(--bg-1)"><div class="vk-vtools" style="position:absolute;right:12px;top:10px">
    <button class="vk-vtools__t vk-vtools__t--done" aria-label="Done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button>
    <button class="vk-vtools__t" aria-pressed="true" aria-label="Brush">{{ic:path:16}}</button>
    <div class="vk-vscrub" role="slider" aria-label="Radius" aria-valuenow="0.94"><i style="height:62%"></i>{{ic:radius:14}}<span>0.94</span></div>
    <div class="vk-vscrub" role="slider" aria-label="Strength" aria-valuenow="50"><i style="height:50%"></i>{{ic:strength:14}}<span>50</span></div>
    <div class="vk-vscrub" role="slider" aria-label="Pen width" aria-valuenow="3"><i style="height:40%"></i><b class="vk-vscrub__name" aria-hidden="true">PEN</b><span>3</span></div>
    <button class="vk-vtools__t vk-vtools__t--val" aria-pressed="true" aria-label="Auto add">AA</button>
    <div class="vk-vtools__fly"><button class="vk-vtools__t vk-vtools__t--val" aria-expanded="true">AUTO</button><div class="vk-vtools__opts" role="menu"><button class="vk-vtools__o" aria-checked="true">Auto · full</button><button class="vk-vtools__o">Full</button><button class="vk-vtools__o">50%</button></div></div>
  </div><svg width="80" height="80" style="position:absolute;left:30px;top:80px"><circle class="vk-brush-ring" cx="40" cy="40" r="30"/></svg></div>`,
    },
    {
      name: 'A button over the picture that cannot act',
      since: '0.41.213',
      rule: 'AGENTS.md "A button over the picture that cannot act"',
      classes: ['vk-btn--float'],
      note: 'Viewport toolbar buttons over a white picture: live, cannot act, on, and on but cannot act. A disabled one keeps a solid fill and dims only what is on it.',
      html: `<div style="display:flex;gap:6px;flex-wrap:wrap;width:max-content;max-width:100%;padding:14px;background:#f4f4f4"><button type="button" class="vk-btn vk-btn--ic vk-btn--float" ><span class="vk-menu-ic">{{ic:path:14}}</span>Path</button><button type="button" class="vk-btn vk-btn--ic vk-btn--float" aria-disabled="true" data-tip="Snap" data-tip-desc="Not built yet. It comes in a later release."><span class="vk-menu-ic">{{ic:snap:14}}</span>Snap</button><button type="button" class="vk-btn vk-btn--ic vk-btn--float" aria-pressed="true"><span class="vk-menu-ic">{{ic:eye:14}}</span>Guides</button><button type="button" class="vk-btn vk-btn--ic vk-btn--float" aria-pressed="true" aria-disabled="true" data-tip="Pin" data-tip-desc="Not built yet. It comes in a later release."><span class="vk-menu-ic">{{ic:lock:14}}</span>Pin</button></div>`,
    },
    {
      name: 'React toggle in a slider row',
      since: '0.41.125',
      rule: 'CHANGELOG 0.41.125',
      classes: ['vk-react-wrap', 'vk-react-ctl', 'vk-react'],
      note: 'The toggle sits inside the slider at its right edge (the value makes room); the react panel opens under the row.',
      html: `<div style="width:300px"><div class="vk-scrub vk-react-wrap" style="--fill:40%"><span class="vk-scrub__label">Amount</span><span class="vk-scrub__val">0.40</span><button class="vk-row__ctl vk-react-ctl" aria-pressed="true" aria-label="React to the music">{{ic:react:16}}</button></div>
  <div class="vk-react"><span class="vk-micro-label">React to the music</span><div class="vk-row"><span>Band</span><span class="vk-scrub__val" style="margin-left:auto">Bass</span></div></div></div>`,
    },
    {
      name: 'Canvas navigation',
      since: '0.41.133',
      rule: 'AGENTS.md "Canvas navigation"; interactions/canvas-nav.js',
      classes: ['vk-canvas-nav'],
      note: 'The well that pans and zooms: scroll zooms toward the cursor (100% detent), drag pans (grab / grabbing), middle-drag pans, double-click fits. Same in every app.',
      html: `<div class="vk-canvas-well vk-canvas-nav" style="width:240px;height:90px;display:flex;align-items:center;justify-content:center;color:var(--tx-2);font:10px var(--mono)">grab</div> <div class="vk-canvas-well vk-canvas-nav is-panning" style="width:240px;height:90px;display:flex;align-items:center;justify-content:center;color:var(--tx-2);font:10px var(--mono);margin-top:10px">grabbing</div>`,
    },
    {
      name: 'Canvas well',
      since: '0.41.127',
      rule: 'CHANGELOG 0.41.127',
      classes: ['vk-canvas-well'],
      note: 'The ground behind an image in a viewport: --canvas-well with the V3KTR tile at 38px, centred.',
      html: `<div class="vk-canvas-well" style="width:240px;height:110px"></div>`,
    },
    {
      name: 'Viewport readouts: pill, pick dots, measure line',
      since: '0.41.123',
      rule: 'AGENTS.md "Pick on the clip"',
      classes: ['vk-vp-pill', 'vk-vp-dot', 'vk-vp-measure'],
      note: 'Marks drawn over a viewport: the readout pill, tracked-point dots (rest, hover, picked) and the dashed two-point measure line.',
      html: `<svg width="360" height="130" style="background:#2b2926"><line class="vk-vp-measure" x1="60" y1="95" x2="290" y2="45"/>
  <circle class="vk-vp-dot" cx="30" cy="40"/><circle class="vk-vp-dot" cx="130" cy="70"/><circle class="vk-vp-dot is-hover" cx="200" cy="25"/><circle class="vk-vp-dot is-picked" cx="60" cy="95"/><circle class="vk-vp-dot is-picked" cx="290" cy="45"/></svg>
  <div style="margin-top:8px"><span class="vk-vp-pill">DISTANCE 1.84</span></div>`,
    },
    {
      name: 'Sideways row with an edge fade',
      since: '0.41.176',
      rule: 'AGENTS.md "Workspace frames" rule 3',
      classes: ['vk-scroll--x'],
      note: 'A one-row bar that cannot wrap and scrolls sideways has no bar and no arrow, so its fade is the only hint that more lies past an edge: right at its start, both sides in the middle, left at its end, nothing at all when it fits. scrollFade() finds the axis by itself (an element that scrolls sideways gets left and right, one that scrolls down gets top and bottom, both ways gets both) and the mask intersects the two. Shown at its start: the right edge fades.',
      html: `<div class="vk-scroll--x" data-fade-right style="display:flex;gap:6px;width:300px;padding:6px 0">${['Materials', 'Presets', 'Lighting', 'Environment', 'Looks', 'Scenes', 'Stacks'].map((n) => '<button class="vk-chip vk-chip--group" style="flex:none">' + n + '</button>').join('')}</div>`,
    },
  ],
};
