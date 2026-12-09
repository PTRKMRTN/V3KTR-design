// Catalogue group: panel sections and their headings. See rails-viewport.mjs for the entry shape.
export default {
  name: 'Panels',
  blurb: 'Section headings and the tools that sit on them.',
  entries: [
    {
      name: 'A chip that cannot act',
      since: '0.41.212',
      rule: 'AGENTS.md "A disabled chip"',
      classes: ['vk-chip'],
      note: 'aria-disabled chips (plain, selected, group) dimmed beside live ones: no hover look, the pointer kept so the tip can say why. The app ignores the click.',
      html: `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 0"><button type="button" class="vk-chip">Rise</button><button type="button" class="vk-chip" aria-disabled="true" data-tip="Morph" data-tip-desc="Not built yet. It comes in a later release.">Morph</button><button type="button" class="vk-chip is-active" aria-pressed="true">Spin</button><button type="button" class="vk-chip is-active" aria-pressed="true" aria-disabled="true" data-tip="Drift" data-tip-desc="Locked by this preset. Pick another preset to change it.">Drift</button><button type="button" class="vk-chip vk-chip--group" style="--gcol:var(--type-teal)">Signal</button><button type="button" class="vk-chip vk-chip--group" style="--gcol:var(--type-teal)" aria-disabled="true" data-tip="Glitch" data-tip-desc="Nothing here yet. Add an image first.">Glitch</button></div>`,
    },
    {
      name: 'Section actions: labelled buttons under the heading',
      since: '0.41.160',
      rule: 'AGENTS.md "Section actions"',
      classes: ['vk-sec-tools'],
      note: 'A section\'s add action, and its other actions, are a row of plain labelled buttons directly under the heading (Patrick 2026-11-18, option B). Verb and noun, primary add first, housekeeping last, normal size, hugging their text, wrapping at 6px. The icon + (.vk-sec-add) is deprecated for add actions.',
      html: `<div style="width:356px"><div class="vk-sec-bar"><h3 class="vk-sec-head">Layers</h3></div><div class="vk-sec-tools"><button type="button" class="vk-btn">Add item</button><button type="button" class="vk-btn">New layer</button><button type="button" class="vk-btn">Group</button><button type="button" class="vk-btn">Collapse all</button></div>
  <div class="vk-sec-bar" style="margin-top:var(--sec-gap)"><h3 class="vk-sec-head">Swatches</h3><button type="button" class="vk-btn vk-btn--sm vk-sec-reset" data-tip="Reset swatches">Reset</button></div><div class="vk-sec-tools"><button type="button" class="vk-btn">Add swatch</button></div></div>`,
    },
    {
      name: 'Section Reset',
      since: '0.41.148',
      rule: 'AGENTS.md "Labels and button sizes" (A Reset in a section heading)',
      classes: ['vk-sec-reset'],
      note: 'A small text Reset after the section heading name, 14px after it (Patrick 2026-11-18: after the name, not at the right end). Only where every setting in the section can be put back; never beside a Reset | Randomise row.',
      html: `<div class="vk-section" style="width:356px;padding:0"><div class="vk-sec-bar"><h3 class="vk-sec-head">Transform</h3><button type="button" class="vk-btn vk-btn--sm vk-sec-reset" data-tip="Reset Transform">Reset</button></div>
  <div class="vk-scrub" style="--fill:50%"><span class="vk-scrub__label">Rotate</span><span class="vk-scrub__val">0°</span></div></div>`,
    },
    {
      name: 'A warning on a closed row',
      since: '0.41.224',
      rule: 'AGENTS.md "A warning on a closed row"',
      classes: ['vk-layer__warn'],
      note: 'A row whose settings would show a warning note when open carries the caution mark while closed. Its tip is the note\'s own line; clicking it opens the row.',
      html: `<div style="width:300px"><div class="vk-layer" style="display:flex;align-items:center;gap:6px;height:30px;padding:0 6px"><span class="vk-layer__name">Depth sheets</span><button type="button" class="vk-layer__warn" data-tip="Warning" data-tip-desc="Moves letters out of their cells. Use it on ordinary artwork." aria-label="Warning: Moves letters out of their cells. Use it on ordinary artwork."><svg viewBox="0 0 93 277" fill="currentColor" aria-hidden="true"><path d="M0 162.5V0h92.5v162.5zM92.5 184.4V277H0v-92.6z"/></svg></button><span class="vk-tag">Object</span></div>
  <div class="vk-layer" style="display:flex;align-items:center;gap:6px;height:30px;padding:0 6px"><span class="vk-layer__name" style="flex:1">Repeat</span><span class="vk-tag">Object</span></div></div>`,
    },
    {
      name: 'Choice tiles',
      since: '0.41.227',
      rule: 'AGENTS.md "Choice tiles"',
      classes: ['vk-picks', 'vk-pick', 'vk-pick__ic', 'vk-pick__name', 'vk-pick__note'],
      note: 'One of several choices, each told apart by a few words: a radio group of tiles, as many a line as fit. The picked one wears the selected look; one that cannot be picked is dimmed and says why. An optional 16px icon above the name (the file-format drawings here) tells the choices apart at a glance: every tile has one or none.',
      html: `<div style="width:236px"><div class="vk-picks" role="radiogroup" aria-label="Format"><button type="button" class="vk-pick" role="radio" aria-checked="true" tabindex="0"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18.500C6 9 18 15 18 5.500"/><rect x="3.500" y="17" width="3" height="3"/><rect x="17.500" y="3.500" width="3" height="3"/><path d="M6.500 12.500H4M20 12h-3" opacity="0.3"/></svg></span><b class="vk-pick__name">SVG</b><small class="vk-pick__note">Static, clean or plotter</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.500" y="4.500" width="17" height="15"/><path d="M3.500 17l5-5 4 4 3-3 5 5" opacity="0.6"/><circle cx="16" cy="9.500" r="1.800" fill="currentColor" stroke="none"/></svg></span><b class="vk-pick__name">PNG</b><small class="vk-pick__note">1–8×, transparent</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4.500c-2.500 0-3 1-3 3v2c0 1.200-.800 2.500-2 2.500 1.200 0 2 1.300 2 2.500v2c0 2 .500 3 3 3"/><path d="M15 4.500c2.500 0 3 1 3 3v2c0 1.200.800 2.500 2 2.500-1.200 0-2 1.300-2 2.500v2c0 2-.500 3-3 3"/><circle cx="13" cy="12" r="1.600" fill="currentColor" stroke="none"/><circle cx="10.500" cy="12" r="1.100" fill="currentColor" stroke="none" opacity="0.3"/></svg></span><b class="vk-pick__name">Lottie</b><small class="vk-pick__note">JSON, native where it can</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h16V20H4zM3 6.500h18v3H3z"/><path d="M10 13.500h4" opacity="0.6"/><circle cx="12" cy="3" r="1.600" fill="currentColor" stroke="none"/></svg></span><b class="vk-pick__name">dotLottie</b><small class="vk-pick__note">Zipped Lottie</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 18C9 18 9 7 14.500 7c2.500 0 4 .500 6-1.500" opacity="0.6"/><circle cx="14.500" cy="7" r="2.200" fill="currentColor" stroke="none"/><circle cx="10" cy="13" r="1.500" fill="currentColor" stroke="none" opacity="0.3"/><circle cx="6" cy="17" r="1" fill="currentColor" stroke="none" opacity="0.3"/></svg></span><b class="vk-pick__name">Anim SVG</b><small class="vk-pick__note">CSS and SMIL; not in email</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="M10 9v6l5-3z"/><path d="M5.500 8h.01M5.500 12h.01M5.500 16h.01M18.500 8h.01M18.500 12h.01M18.500 16h.01" opacity="0.6"/></svg></span><b class="vk-pick__name">MP4</b><small class="vk-pick__note">H.264, audio track</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="M9.500 9v6l5-3z"/><path d="M16.500 14.500h2v2h-2zM18.500 12.500h2v2h-2z" opacity="0.6"/></svg></span><b class="vk-pick__name">WebM</b><small class="vk-pick__note">VP9, alpha</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1"><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7.500V4.500h13.500v11H17.500" opacity="0.6"/><rect x="3.500" y="7.500" width="14" height="12"/><path d="M3.500 17l4-4 3 3 2-2 5 4" opacity="0.6"/><circle cx="14" cy="11" r="1.300" fill="currentColor" stroke="none"/></svg></span><b class="vk-pick__name">PNG seq</b><small class="vk-pick__note">Zip, straight alpha</small></button><button type="button" class="vk-pick" role="radio" aria-checked="false" tabindex="-1" aria-disabled="true" data-tip="PDF" data-tip-desc="Not in this version."><span class="vk-pick__ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.500h8l4 4v13H6z"/><path d="M14 3.500v4h4" opacity="0.6"/><path d="M9 12h6M9 15h6M9 18h3" opacity="0.6"/></svg></span><b class="vk-pick__name">PDF</b><small class="vk-pick__note">Not in this version</small></button></div></div>`,
    },
    {
      name: 'Locked row: only the lock stays whole',
      since: '0.41.157',
      rule: 'AGENTS.md "Locked row" (v0.41.157)',
      classes: ['vk-lockctl'],
      note: 'A locked row dims to 60% except the lock control. Mark the lock .vk-lockctl and ONLY it is spared: a pressed eye (hidden) or any other pressed control dims with the row. A row with no .vk-lockctl keeps the older rule (any pressed row control counts as the lock).',
      html: `<div style="width:300px"><div class="vk-layer is-locked" style="display:flex;align-items:center;gap:6px;height:26px;padding:0 6px"><button class="vk-row__ctl" aria-pressed="true" aria-label="Show" data-tip="Show"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 3l18 18M6.500 7.500C3.800 9.300 2 12 2 12s4 6.500 10 6.500c1.500 0 2.900-.4 4.200-1"/></svg></button><span class="vk-layer__name" style="flex:1">Array</span><button class="vk-row__ctl vk-lockctl" aria-pressed="true" aria-label="Unlock" data-tip="Unlock"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 11h12v9H6z"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg></button></div></div>`,
    },
    {
      name: 'Removable tag list (the Avoid row)',
      since: '0.41.177',
      rule: 'AGENTS.md "Removable tags"',
      classes: ['vk-tags'],
      note: 'A list of the things an effect refers to: one flat tag per item, its name as typed in 12px, an x to remove it (the shared 22px row control: removing never deletes the item, so an x, not a trash). The name sits above in the real stack row; "Add selected" is a normal button on its own line under the tags, dimmed with its reason in the tip when nothing useful is selected. Tags are 22px high, 6px apart, and wrap. interactions/tags.js: Delete, Backspace, Enter or Space on a focused x removes it and moves focus to the next x (or the add button), and a live region says "Removed Logo".',
      html: `<div style="width:424px;background:var(--bg-1);padding:6px 0 12px"><div class="vk-row vk-row--stack"><span class="vk-row__label">Avoid</span><div class="vk-tags" role="list" aria-label="Avoid">${['Title', 'Logo', 'Subtitle', 'Badge', 'Caption two', 'Frame'].map((n) => '<span class="vk-tags__tag" role="listitem"><span class="vk-tags__t">' + n + '</span><button type="button" class="vk-row__ctl vk-tags__x" data-tip="Remove ' + n + '" aria-label="Remove ' + n + '"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span>').join('')}</div><div class="vk-btn-row vk-tags__more"><button type="button" class="vk-btn" data-tags-add>Add selected</button></div></div>
  <div class="vk-row vk-row--stack" style="margin-top:16px"><span class="vk-row__label">Avoid (nothing selected)</span><div class="vk-btn-row vk-tags__more"><button type="button" class="vk-btn" aria-disabled="true" data-tip="Add selected" data-tip-desc="Nothing selected. Pick an object on the canvas or in Layers.">Add selected</button></div></div></div>`,
    },
    {
      name: 'A card you can put away',
      since: '0.41.211',
      rule: 'AGENTS.md "A card you can put away"',
      classes: ['vk-empty', 'vk-empty__close', 'vk-empty__foot'],
      note: 'An empty-state card that comes up by itself over a working area. Close, the icon button at the top-right, puts it away until the next load. Don’t show again, only where the card would return at every load, is one plain button in the foot: not a tick box. An empty state standing where content is missing has neither.',
      html: `<div class="vk-empty" style="width:424px;background:var(--bg-2)"><button type="button" class="vk-btn vk-btn--ic vk-empty__close" aria-label="Close" data-tip="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="vk-empty__title">A blank canvas</div><div class="vk-empty__body">Draw something, or open an example.</div>
  <div class="vk-btn-row"><button type="button" class="vk-btn">Starter art</button><button type="button" class="vk-btn">Warped type</button></div>
  <div class="vk-empty__foot"><button type="button" class="vk-btn" data-tip="Don’t show again" data-tip-desc="Hides this for good. The examples stay in the File menu.">Don’t show again</button></div></div>`,
    },
  ],
};
