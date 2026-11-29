// Catalogue group: thumbnails (v0.41.200). See rails-viewport.mjs for the entry shape.
const pic = (a, b) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="96" height="64" fill="url(#g)"/></svg>`)}`;
const tile = (cls, a, b, extra = '') => `<div class="vk-thumb${cls}"${extra} style="width:96px;height:64px"><img src="${pic(a, b)}" alt="" style="width:100%;height:100%;display:block"></div>`;
const card = (cls, name, a, b, extra = '') => `<div class="vk-thumb vk-thumb--card${cls}"${extra} style="width:96px"><div class="vk-thumb__pic"><img src="${pic(a, b)}" alt="" style="width:100%;height:64px;display:block"></div><span class="vk-thumb__label">${name}</span></div>`;
export default {
  name: 'Thumbnails',
  blurb: 'A picture that is also a choice: Looks, materials, media, examples. The colour goes over the picture; a thumbnail that cannot be used now dims like any disabled control.',
  entries: [
    {
      name: 'Thumbnail: rest, selected, disabled',
      since: '0.41.10',
      rule: 'AGENTS.md "Flat, not outlined"; "A disabled control says why"',
      classes: ['vk-thumb', 'vk-thumb--card', 'vk-thumb__pic', 'vk-thumb__label', 'vk-thumb__chk'],
      note: 'Hover is a wash of the app colour over the picture; selected recolours the picture in the app hue and shows a check square (a card also fills its label). A thumbnail that cannot act now is `aria-disabled="true"` (v0.41.200): dimmed to .38, no hover wash, not-allowed cursor; it keeps the pointer so a why-tip (`data-tip` plus `data-tip-desc`) shows, and the app ignores the click.',
      html: `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;padding:16px;background:var(--bg-1)">${tile('', '#4d9bff', '#1c1c1c')}${tile(' is-selected', '#4d9bff', '#1c1c1c', '')}${tile('', '#4d9bff', '#1c1c1c', ' aria-disabled="true"')}${card('', 'Plain', '#bb6fff', '#1c1c1c')}${card(' is-selected', 'Selected', '#bb6fff', '#1c1c1c')}${card('', 'Disabled', '#bb6fff', '#1c1c1c', ' aria-disabled="true"')}</div>`,
    },
  ],
};
