// Catalogue group: colour. See rails-viewport.mjs for the entry shape.
const EYE = '{{ic:eyedrop:15}}';
export default {
  name: 'Colour',
  blurb: 'Choosing a colour: one picker for every app.',
  entries: [
    {
      name: 'Colour picker: a square and a hue bar',
      since: '0.41.208',
      rule: 'AGENTS.md "Colour picker"; interactions/colour-picker.js',
      classes: ['vk-cpick', 'vk-cpick__area', 'vk-cpick__puck', 'vk-cpick__bar', 'vk-cpick__hue', 'vk-cpick__alpha', 'vk-cpick__tick', 'vk-cpick__row', 'vk-cpick__chips', 'vk-cpick__eye', 'vk-cpick__none', 'vk-cpick__rgb', 'vk-cpick__head', 'vk-cpick-pop'],
      note: 'The one colour picker. The square and the hue bar are always there; the alpha bar, the before and now chips, the hex field, the eyedropper, None and R G B are the parts a setting asks for. Left: a fill in its popup (alpha, before and now, hex, eyedropper, None; .vk-cpick-pop is the popup wrapper openColourPopup adds). Right: a plain colour row of PROCESSOR (hex, eyedropper, R G B). Behaviour in mountColourPicker; a popup opens beside the row with openColourPopup.',
      html: `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
  <div class="vk-cpick-pop" style="position:static"><div class="vk-cpick"><h3 class="vk-cpick__head">Fill</h3>
    <div class="vk-cpick__area" role="application" tabindex="0" aria-label="Saturation and brightness" style="--cpk-h:213"><i class="vk-cpick__puck" style="left:62%;top:24%"></i></div>
    <div class="vk-cpick__bar vk-cpick__hue" role="slider" tabindex="0" aria-label="Hue" aria-valuemin="0" aria-valuemax="360" aria-valuenow="213"><i class="vk-cpick__tick" style="left:59%"></i></div>
    <div class="vk-cpick__bar vk-cpick__alpha" role="slider" tabindex="0" aria-label="Alpha" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" style="--cpk-c:#4D9BFF"><i class="vk-cpick__tick" style="left:99%"></i></div>
    <div class="vk-cpick__row"><span class="vk-cpick__chips"><i style="background:#4D9BFF"></i><i style="background:#4D9BFF"></i></span><input class="vk-input vk-cpick__hex" value="#4D9BFF" aria-label="Hex colour"><button type="button" class="vk-icon-tog vk-cpick__eye" aria-label="Pick from the picture"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${EYE}</svg></button><button type="button" class="vk-btn vk-cpick__none" aria-pressed="false">None</button></div></div></div>
  <div class="vk-cpick" style="box-shadow:var(--app-shadow-pop)">
    <div class="vk-cpick__area" role="application" tabindex="0" aria-label="Saturation and brightness" style="--cpk-h:232"><i class="vk-cpick__puck" style="left:10%;top:88%"></i></div>
    <div class="vk-cpick__bar vk-cpick__hue" role="slider" tabindex="0" aria-label="Hue" aria-valuemin="0" aria-valuemax="360" aria-valuenow="232"><i class="vk-cpick__tick" style="left:64%"></i></div>
    <div class="vk-cpick__row"><span class="vk-cpick__chips"><i style="background:#0A0E27"></i><i style="background:#0A0E27"></i></span><input class="vk-input vk-cpick__hex" value="#0A0E27" aria-label="Hex colour"></div>
    <div class="vk-cpick__rgb"><label>R<input class="vk-input" type="number" value="10" aria-label="Red"></label><label>G<input class="vk-input" type="number" value="14" aria-label="Green"></label><label>B<input class="vk-input" type="number" value="39" aria-label="Blue"></label></div></div>
</div>`,
    },
  ],
};
