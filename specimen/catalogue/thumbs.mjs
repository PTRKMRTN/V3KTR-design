// Catalogue group: thumbnails (v0.41.200). See rails-viewport.mjs for the entry shape.
const pic = (a, b) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="96" height="64" fill="url(#g)"/></svg>`)}`;
const tile = (cls, a, b, extra = '') => `<div class="vk-thumb${cls}"${extra} style="width:96px;height:64px"><img src="${pic(a, b)}" alt="" style="width:100%;height:100%;display:block"></div>`;
const card = (cls, name, a, b, extra = '') => `<div class="vk-thumb vk-thumb--card${cls}"${extra} style="width:96px"><div class="vk-thumb__pic"><img src="${pic(a, b)}" alt="" style="width:100%;height:64px;display:block"></div><span class="vk-thumb__label">${name}</span></div>`;
// the character grid: [character, drawn?]; the one in view is H
const glyph = (c) => `<svg viewBox="0 0 30 30" aria-hidden="true"><text x="15" y="21" text-anchor="middle" style="font:800 17px var(--sans);fill:var(--tx-0)">${c}</text></svg>`;
const charTile = ([c, drawn]) => {
  const on = c === 'H', code = 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
  return `<button type="button" class="vk-thumb vk-thumb--card${on ? ' is-selected' : ''}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" aria-label="${c === '&' ? '&amp;' : c} ${code}, ${drawn ? 'drawn' : 'empty'}"><span class="vk-thumb__pic${drawn ? '' : ' is-empty'}">${drawn ? glyph(c === '&' ? '&amp;' : c) : ''}</span><span class="vk-thumb__label">${c === '&' ? '&amp;' : c}</span></button>`;
};
// the drop targets are E (artwork on a light ground, as INCEPTOR draws its cells) and the empty I
const dropChars = [['A', 1], ['E', 1], ['H', 1], ['I', 0]].map((x, i) => (i === 1 || i === 3 ? charTile(x).replace('vk-thumb--card', 'vk-thumb--card is-drop') : charTile(x))).map((t, i) => (i === 1 ? t.replace('class="vk-thumb__pic"', 'class="vk-thumb__pic" style="background:#f4f4f4"').replace('fill:var(--tx-0)', 'fill:#111') : t)).join('');
const chars = [['A', 1], ['E', 1], ['H', 1], ['I', 0], ['O', 1], ['Q', 0], ['É', 1], ['Å', 0], ['a', 1], ['g', 1], ['p', 0], ['y', 1], ['3', 0], ['&', 1]].map(charTile).join('');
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
    {
      name: 'Thumbnail: drop target',
      since: '0.41.221',
      rule: 'AGENTS.md "A tile as a drop target"',
      classes: ['vk-thumb'],
      note: 'While a file or item is dragged over a tile that would take it, the app sets `.is-drop` on that one tile: a 2px dashed line in the app colour (light on a selected tile) just inside it, on a solid 2px `--bg-0` line, over picture and label, with no tint. Taken off on leave, drop or Esc.',
      html: `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;padding:16px;background:var(--bg-1)">${tile(' is-drop', '#4d9bff', '#1c1c1c')}${card(' is-drop', 'Plain', '#bb6fff', '#1c1c1c')}${card(' is-selected is-drop', 'Selected', '#bb6fff', '#1c1c1c')}<div class="vk-tilegrid vk-tilegrid--char" style="width:126px">${dropChars}</div></div>`,
    },
    {
      name: 'Character grid',
      since: '0.41.210',
      rule: 'AGENTS.md "Character grid"',
      classes: ['vk-tilegrid--char'],
      note: 'A picker of characters: fixed 30px tiles, as many a line as fit (seven in a 222px run), 2px apart. Each tile is an ordinary thumbnail card with the character as its label, centred in mono; the picture is the character’s own artwork, or the shared dark X while it has none. The whole grid is one Tab stop: the picked tile takes it, and the arrows move.',
      html: `<div style="width:222px;padding:12px;background:var(--bg-1)"><div class="vk-tilegrid vk-tilegrid--char" role="radiogroup" aria-label="Characters">${chars}</div></div>`,
    },
  ],
};
