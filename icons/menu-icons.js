// V3KTR menu icons (v0.35.0: + sync for Update policy, Live link menu). THE SOURCE: edit this file, then run scripts/build-menu-icons.mjs (writes the JSON + sheet).
// Promoted once a third app wanted the set (KOMPOSITOR, 2026-10-02): DIMENSOR drew the first ones (src/ui/icons.js),
// PROCESSOR v0.585.0 and KOMPOSITOR copied them character for character and added their own verbs in the same
// language. Apps take them from here now instead of copying.
// Language: a 24-unit grid, a 1.4 stroke in currentColor, round caps and joins, no fills, drawn at 14px in menus.
// Aliases share one drawing because the apps name the verb differently:
//   compare = split · rotcw = rotate · fliph = flip · pan = move · undo = reset
// A new verb is drawn HERE first (same grid and stroke), then used in the app.
// Where an INCEPTOR rail drawing already has another meaning (trim, outline) or a shared one does (crop), the Boolean
// verb has its own key: boolTrim, boolOutline, boolCrop (v0.41.215).
export const MENU_ICONS = {
  actual: '<rect x="4" y="4" width="16" height="16"/><path d="M9 9v6M15 9v6M12 10v.5M12 13.5v.5"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  anamorph: '<path d="M3.500 12L21 5M3.500 12H21M3.500 12L21 19" opacity="0.3"/><circle cx="3.500" cy="12" r="1.800" fill="currentColor" stroke="none"/><path d="M8 8.300l2.300-.8.600 2.200-2.300.800Z" opacity="0.6"/><path d="M12.500 10.500h3.500v3h-3.500Z" opacity="0.6"/><path d="M17.500 16.200l3.500-.8.800 3.600-3.500.9Z"/>',
  bezier: '<path d="M2 17C6 17 7 9 12 9S18 17 22 17" opacity="0.6"/><path d="M5 4L19 14" opacity="0.3"/><circle cx="12" cy="9" r="2.6" fill="currentColor" stroke="none"/><circle cx="5" cy="4" r="1.7" fill="currentColor" stroke="none" opacity="0.6"/><circle cx="19" cy="14" r="1.7" fill="currentColor" stroke="none" opacity="0.6"/>',
  book: '<path d="M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z"/>',
  alien: '<ellipse cx="12" cy="18.500" rx="10" ry="3" opacity="0.3"/><path d="M5.500 18.500C5.500 12 10.500 12 10.500 18.500" opacity="0.6"/><path d="M11.500 18.500C11.500 5.500 18.500 5.500 18.500 18.500"/><path d="M13.300 10.500C13.700 9 14.800 8.600 15.600 9" opacity="0.6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',   // v0.41.166: pause, the twin of play (the Welcome animation's Pause toggle); pending Patrick with the Welcome screen
  physics: '<path d="M3 20.500H21" opacity="0.6"/><rect x="13.500" y="14.500" width="6" height="6"/><path d="M6.550 6.010L11.990 8.550L9.450 13.990L4.010 11.450Z"/><path d="M6 2v2.200M10 3.200v1.800" opacity="0.3"/>',
  flame: '<path d="M12 21.500C8 21.500 5.500 18.800 5.500 15C5.500 11.500 8 9.500 9 6.500C10.500 8 11.200 9 11.500 10.500C13 8.500 13.500 5.500 12.500 2.500C16.500 4.500 18.500 10 18.500 15C18.500 18.800 16 21.500 12 21.500Z"/><path d="M12 21.500C10 21.500 9 20 9 18.300C9 16.500 10.500 15.500 11.200 13.500C12.700 15 15 16.200 15 18.300C15 20 14 21.500 12 21.500Z" opacity="0.6"/>',
  printer: '<rect x="8" y="2.500" width="8" height="5"/><path d="M9.500 7.500L12 12L14.500 7.500"/><path d="M4 15H20"/><path d="M4 18H20" opacity="0.6"/><path d="M4 21H20" opacity="0.3"/>',
  pull: '<path d="M3 18H8C10 18 10.500 10 12 10C13.500 10 14 18 16 18H21" opacity="0.6"/><path d="M12 7V2.500M9.500 5L12 2.500L14.500 5"/>',
  push: '<path d="M3 6H8C10 6 10.500 14 12 14C13.500 14 14 6 16 6H21" opacity="0.6"/><path d="M12 17V21.500M9.500 19L12 21.500L14.500 19"/>',
  radius: '<circle cx="12" cy="12" r="8.500" stroke-dasharray="2.200 2.600" opacity="0.6"/><path d="M12 12L18.500 6.500"/><circle cx="12" cy="12" r="1.800" fill="currentColor" stroke="none"/>',
  strength: '<path d="M3 19C8 19 8.500 5 12 5C15.500 5 16 19 21 19"/><path d="M3 19H21" opacity="0.3"/><path d="M12 5V19" opacity="0.6"/>',
  pinch: '<path d="M3 7L9 12L3 17" opacity="0.6"/><path d="M21 7L15 12L21 17" opacity="0.6"/><circle cx="12" cy="12" r="1.800" fill="currentColor" stroke="none"/><path d="M12 4V8M12 16V20" opacity="0.3"/>',
  grab: '<path d="M3 20L9 20C10.500 20 10.500 9 12 9C13.500 9 13.500 20 15 20L21 20" opacity="0.6"/><circle cx="12" cy="6" r="2.800"/><path d="M12 8.800V9"/>',
  viewOver: '<rect x="3.500" y="5" width="17" height="14" opacity="0.6"/><path d="M8 15C7 11.500 10 8.500 13.500 9.500C17 10.500 16.500 15.500 13 16C11 16.300 9 16.500 8 15Z"/>',
  viewChannel: '<rect x="3.500" y="5" width="17" height="14"/><path d="M8 5V19"/><path d="M12 5V19" opacity="0.6"/><path d="M16 5V19" opacity="0.3"/>',
  viewResult: '<rect x="3.500" y="5" width="17" height="14"/><path d="M3.500 16L9 11L13 15L15.500 12.500L20.500 17" opacity="0.6"/><circle cx="16.500" cy="9" r="1.500"/>',
  cables: '<path d="M4 6C7 13 17 13 20 6"/><path d="M4 6C8 17 16 17 20 6" opacity="0.6"/><path d="M4 6C9 21 15 21 20 6" opacity="0.3"/><circle cx="4" cy="6" r="1.800" fill="currentColor" stroke="none"/><circle cx="20" cy="6" r="1.800" fill="currentColor" stroke="none"/>',
  camera: '<path d="M3 8h12v9H3z"/><path d="M15 11l6-3v9l-6-3" opacity="0.6"/><circle cx="9" cy="12.5" r="2" opacity="0.6"/>',
  close: '<path d="M6 18C2 12 6 4 12 4S22 12 18 18" opacity="0.6"/><circle cx="6" cy="18" r="2.2" fill="currentColor" stroke="none"/><circle cx="18" cy="18" r="2.2" fill="currentColor" stroke="none"/><path d="M9 20.5H15"/>',
  compare: '<path d="M12 3v18" stroke-dasharray="2 2"/><rect x="3" y="7" width="6" height="10"/><rect x="15" y="7" width="6" height="10"/>',
  crop: '<path d="M7 3v14h14"/><path d="M3 7h14v14"/>',
  cursor: '<path d="M6 3l12 9-5 1 3 6-2.500 1-3-6-4.500 3z"/>',
  curve: '<path d="M20.28 12C19.97 12.6 19.53 14.53 18.45 15.62C17.36 16.7 15.45 17.77 13.76 18.51C12.06 19.26 9.84 19.84 8.29 20.09C6.74 20.35 5.18 20.33 4.46 20.05C3.75 19.76 3.55 19.15 3.98 18.38C4.41 17.61 5.66 16.53 7.05 15.43C8.44 14.33 10.58 13 12.31 11.79C14.04 10.59 16.13 9.27 17.44 8.19C18.74 7.12 19.85 6.08 20.15 5.36C20.46 4.64 19.41 4.12 19.26 3.87"/><path d="M19.26 3.87C18.58 3.89 16.79 3.69 15.21 3.99C13.63 4.3 11.42 4.92 9.77 5.69C8.12 6.47 6.31 7.54 5.3 8.63C4.29 9.72 3.66 11.04 3.73 12.23C3.8 13.42 4.61 14.72 5.73 15.78C6.85 16.85 8.76 17.87 10.45 18.6C12.13 19.32 14.32 19.87 15.84 20.11C17.36 20.35 18.87 20.32 19.56 20.03C20.26 19.75 19.94 18.66 20.02 18.38" opacity="0.6"/><path d="M20.02 18.38C19.52 17.9 18.37 16.56 17.01 15.47C15.64 14.39 13.54 13.08 11.83 11.88C10.11 10.69 8.04 9.39 6.72 8.32C5.4 7.25 4.26 6.21 3.9 5.48C3.54 4.74 3.82 4.17 4.58 3.91C5.35 3.66 6.92 3.67 8.47 3.94C10.03 4.21 12.22 4.8 13.89 5.55C15.56 6.29 17.42 7.35 18.49 8.42C19.55 9.5 19.98 11.4 20.28 12" opacity="0.3"/>',
  dice: '<g transform="translate(3.52 2.5) scale(0.1131)" fill="currentColor" stroke="none"><path d="M0.028,52.552c0.015,-1.365 -0.972,-10.147 7.538,-15.893c0.696,-0.469 59.06,-34.454 60.866,-35.242c9.226,-4.025 15.497,1.361 23.27,5.77c12.093,6.86 11.966,7.034 24.054,13.907c1.647,0.936 17.323,9.849 20.543,11.793c4.267,2.576 12.141,5.619 13.402,15.64c0.183,1.45 0.382,64.769 0.228,70.052c-0.175,6.044 -4.334,11.094 -7.432,12.978c-7.518,4.576 -16.746,9.797 -18.215,10.628c-15.783,8.93 -39.944,23.279 -42.762,24.431c-9.074,3.711 -15.033,-1.214 -23.919,-6.253c-0.716,-0.406 -6.733,-3.818 -8.93,-5.121c-8.888,-5.272 -40.127,-22.814 -42.273,-24.571c-6.87,-5.624 -6.259,-12.915 -6.266,-16.119c-0.131,-59.637 -0.156,-59.618 -0.104,-62Zm7.574,0.165c-0.052,2.375 -0.025,2.356 0.106,61.818c0.004,2.01 -0.821,6.746 3.489,10.274c2.096,1.716 32.657,18.768 41.339,23.917c2.165,1.284 8.097,4.647 8.802,5.047c3.383,1.918 6.311,3.835 9.171,5.199c2.575,1.229 5.034,1.903 8.145,0.631c2.763,-1.13 26.423,-15.256 41.899,-24.012c1.452,-0.821 10.575,-5.982 18.006,-10.506l0.003,-0.002c1.6,-0.973 3.706,-3.605 3.796,-6.726c0.151,-5.195 0.008,-67.458 -0.172,-68.883l-0,-0.003c-0.518,-4.12 -3.094,-6.125 -5.361,-7.54c-1.617,-1.01 -3.188,-1.804 -4.441,-2.56c-3.193,-1.928 -18.738,-10.764 -20.371,-11.692l-0.001,-0.001c-12.085,-6.871 -11.958,-7.045 -24.047,-13.903c-2.96,-1.679 -5.683,-3.523 -8.457,-4.866c-2.449,-1.186 -4.945,-1.903 -8.046,-0.549c-1.771,0.773 -58.921,34.087 -59.661,34.58c-5.108,3.453 -4.188,8.875 -4.197,9.695l-0.001,0.082Z"/><path d="M72.216,87.276c-0.869,-0.172 -2.009,-0.191 -4.883,-1.519c-0.691,-0.32 -7.309,-4.094 -7.471,-4.192c-1.162,-0.699 -27.68,-15.652 -30.089,-17.01c-12.46,-7.027 -12.417,-7.059 -13.502,-7.655c-0.217,-0.118 -1.644,-0.95 -2.329,-2.077c-0.158,-0.261 -0.284,-0.535 -0.37,-0.819l-0.134,-1.028l0.074,-0.555l0.178,-0.541c0.134,-0.312 0.331,-0.634 0.613,-0.955l0.649,-0.577l0.84,-0.397c0.495,-0.147 1.064,-0.182 1.744,-0.046c1.719,0.343 4.777,2.273 11.087,5.773c17.936,9.948 17.794,10.154 35.74,20.109c2.448,1.358 4.392,2.584 6.228,3.415c2.39,1.081 4.566,1.395 7.677,0.202c1.977,-0.759 26.202,-14.81 28.316,-15.911c0.191,-0.1 16.849,-9.556 16.975,-9.622c2.623,-1.368 5.323,-3.279 7.238,-3.834c1.487,-0.431 2.692,-0.194 3.55,0.581c0.349,0.315 0.592,0.639 0.762,0.955l0.238,0.579l0.109,0.609l-0.083,0.919c-0.092,0.367 -0.255,0.728 -0.478,1.069c-0.753,1.148 -2.356,2.058 -2.575,2.175c-0.168,0.09 -19.585,11.178 -19.738,11.259l-0.004,0.002c-0.128,0.067 -19.344,11.037 -20.351,11.602c-12.428,6.971 -12.417,7.817 -19.74,7.521c-0.091,-0.004 -0.181,-0.014 -0.27,-0.032Zm-0.83,62.67c-0.013,-50.794 -0.422,-50.775 0.026,-55.183c0.352,-3.488 4.573,-2.799 5.248,-2.506c2.482,1.075 2.027,2.914 2.027,5.614c0.002,48.903 0.257,48.881 -0.015,53.128c-0.305,4.741 -5.905,3.081 -6.564,2.249c-0.876,-1.11 -0.715,-3.127 -0.723,-3.302Z" opacity="0.6"/><path d="M116.356,88.319c0.628,-2.819 1.62,-6.993 6.193,-10.527c7.248,-5.6 11.175,2.943 6.655,10.628c-5.717,9.718 -11.191,6.748 -12.186,4.781c-0.989,-1.954 -0.698,-3.711 -0.662,-4.882Zm-23.597,40.233c0.164,-0.615 1.255,-4.681 3.281,-7.248c6.09,-7.713 10.177,-3.684 10.753,-2.56c3.764,7.342 -7.356,21.435 -12.734,15.944c-1.847,-1.886 -1.362,-4.97 -1.3,-6.136Zm-58.342,-31.53c0.112,0.041 4.571,0.626 7.923,7.601c2.523,5.251 2.051,12.878 -3.801,11.729c-3.777,-0.741 -6.51,-5.276 -6.884,-5.897c-1.88,-3.12 -2.497,-6.8 -2.195,-8.908c0.76,-5.297 4.477,-4.486 4.957,-4.525Zm-18.908,-14.857c-0.117,-0.63 -0.269,-1.253 -0.386,-1.883c-0.726,-3.891 0.906,-6.564 1.855,-7.094c5.349,-2.986 11.803,5.677 12.358,12.082c0.579,6.693 -3.89,7.818 -7.199,5.875c-4.689,-2.754 -6.29,-8.1 -6.628,-8.98Zm33.445,41.032c0.757,0.281 1.989,0.433 3.975,2.262c7.818,7.203 6.626,20.981 -2.129,16.195c-2.043,-1.117 -4.621,-4.438 -5.477,-6.361c-3.429,-7.706 -0.451,-12.035 2.551,-12.181c0.361,-0.018 0.719,0.103 1.08,0.085Zm25.545,-90.167c1.883,0.107 1.871,0.104 2.033,0.115c3.616,0.251 8.371,2.339 8.694,5.445c0.417,4.007 -4.86,6.335 -8.77,6.544c-11.749,0.63 -14.279,-6.62 -9.971,-9.592c3.62,-2.497 6.697,-2.36 8.014,-2.512Z"/></g>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 14h7M9 17h4"/>',
  done: '<path d="M4.500 12.500l5 5L19.500 7"/>',   // v0.41.147: the Done tile that leaves a viewport tool (.vk-vtools__t--done); one check in every app
  down: '<path d="M6 10l6 6 6-6"/>',
  dup: '<rect x="8" y="8" width="12" height="12"/><path d="M4 16V4h12"/>',
  export: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 20h16"/>',
  eye: '<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  eyedrop: '<path d="M4.53 18.33L11.96 8.79L15.21 12.04L5.67 19.47Z"/><path d="M10.9 7.73L12.1 6.53L17.47 11.9L16.27 13.1Z"/><path d="M12.52 6.95L16.13 3.34A3.2 3.2 0 0 1 20.66 7.87L17.05 11.48"/><path d="M8.64 13.67L10.33 15.36" opacity="0.6"/><circle cx="2.98" cy="21.02" r="1.2" fill="currentColor" stroke="none"/>',   // v0.41.151: sample a colour (INCEPTOR's eyedrop, promoted; REDRAWN v0.41.205 as a dropper with a bulb, a ferrule, a tapered glass tube and a drop, because the first drawing read as a syringe; PROCESSOR Emit From key colour). A point pick stays 'pick'.
  eyeOff: '<path d="M3 3l18 18M6.5 7.5C3.800 9.300 2 12 2 12s4 6.500 10 6.500c1.700 0 3.200-.500 4.500-1.200M10 5.800A9 9 0 0112 5.500c6 0 10 6.500 10 6.500a16 16 0 01-2.600 3.200"/>',
  fav: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900-5.300 2.900 1.100-6L3.400 9.800l6-.8z"/>',   // v0.41.157: favourite, off
  faved: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900-5.300 2.900 1.100-6L3.400 9.800l6-.8z" fill="currentColor"/>',   // v0.41.157: favourite, on (solid)
  film: '<rect x="3" y="5" width="18" height="14"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  flip: '<path d="M12 3v18"/><path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  fliph: '<path d="M12 3v18"/><path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  flipv: '<path d="M3 12h18"/><path d="M8 8l4-4 4 4M8 16l4 4 4-4"/>',
  frame: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  freeze: '<rect x="4" y="5" width="16" height="14"/><path d="M10 9v6M14 9v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.5"/>',
  isolines: '<path d="M3 14C2.500 8 7.500 3.500 13 3.800s8 3.700 8 8.700-3.500 8.500-9.500 8S3.500 19.500 3 14Z" opacity="0.3"/><path d="M7 13C6.500 9.800 9.500 7 13.500 7.200s5 3 4.500 5.800-2.500 4.500-5.800 4.200S7.300 16 7 13Z" opacity="0.6"/><path d="M11.600 11.500c0-1.400 1-2.300 2.100-2.200s1.900 1.100 1.700 2.300-1 1.900-2 1.800-1.800-.9-1.800-1.900Z"/>',
  keys: '<rect x="3" y="6" width="18" height="12"/><path d="M7 10h1M11 10h1M15 10h1M7 14h10"/>',
  link: '<path d="M10 14a4 4 0 005.660 0l3-3a4 4 0 00-5.660-5.660l-1 1"/><path d="M14 10a4 4 0 00-5.660 0l-3 3a4 4 0 005.660 5.660l1-1"/>',
  lock: '<rect x="6" y="11" width="12" height="9"/><path d="M8.500 11V8a3.500 3.500 0 017 0v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>',
  markin: '<path d="M10 4H7v16h3"/><path d="M12 12h8M16 8l4 4-4 4"/>',
  markout: '<path d="M14 4h3v16h-3"/><path d="M12 12H4M8 8l-4 4 4 4"/>',
  mobius: '<path d="M12 6C7 6 3 8.500 3 12s4 6 9 6"/><path d="M12 9C9.500 9 7 10.300 7 12s2.500 3 5 3" opacity="0.6"/><path d="M12 6c4 0 7 2 8 5s-3 4-8 4" opacity="0.6"/><path d="M12 9c3 0 5 1 6.500 2.500S19 18 12 18"/><path d="M16.500 10.500l2.500 4" opacity="0.3"/>',
  move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  new: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M12 11v6M9 14h6"/>',
  open: '<path d="M3 7h6l2 2h10v10H3z"/>',
  openproj: '<path d="M3 7h6l2 2h10v10H3z"/><path d="M8 13h8M8 16h5"/>',
  pan: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  paste: '<rect x="5" y="5" width="14" height="16"/><path d="M9 5V3h6v2"/>',
  path: '<path d="M3 18C6 8 10 8 12 13S18 18 21 6" opacity="0.6"/><circle cx="3" cy="18" r="1.8" fill="currentColor" stroke="none"/><circle cx="21" cy="6" r="1.8" fill="currentColor" stroke="none"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  react: '<path d="M3 12h2.500l1.500-5 3 10 2.500-8 1.500 3H21" /><circle cx="21" cy="12" r="1.600" fill="currentColor" stroke="none"/>',
  receive: '<path d="M20 12H7M12 6l-6 6 6 6"/><path d="M4 5v14"/>',
  redo: '<path d="M19 12a7 7 0 11-7-7h5"/><path d="M14 2l3 3-3 3"/>',
  reset: '<path d="M5 12a7 7 0 107-7H7"/><path d="M10 2L7 5l3 3"/>',
  reverse: '<path d="M19 6l-7 6 7 6zM12 6l-7 6 7 6z"/>',
  rotate: '<path d="M20 12a8 8 0 11-3-6.200"/><path d="M17 2v4h-4"/>',
  rotccw: '<path d="M4 12a8 8 0 103-6.200"/><path d="M7 2v4h4"/>',
  rotcw: '<path d="M20 12a8 8 0 11-3-6.200"/><path d="M17 2v4h-4"/>',
  save: '<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  scale: '<rect x="4" y="12" width="8" height="8"/><path d="M12 12l8-8M14 4h6v6"/>',
  send: '<path d="M4 12h13M12 6l6 6-6 6"/><path d="M20 5v14"/>',
  sharp: '<path d="M2 18L12 5L22 18" opacity="0.6"/><path d="M12 1.5L16 5.5L12 9.5L8 5.5Z" fill="currentColor" stroke="none"/>',
  smooth: '<path d="M2 15C6 15 7 8 12 8S18 15 22 15" opacity="0.6"/><circle cx="12" cy="8" r="3" fill="currentColor" stroke="none"/>',
  snap: '<path d="M6 4v8a6 6 0 0012 0V4"/><path d="M6 8h4M14 8h4"/>',
  split: '<path d="M12 3v18" stroke-dasharray="2 2"/><rect x="3" y="7" width="6" height="10"/><rect x="15" y="7" width="6" height="10"/>',
  stereographic: '<circle cx="12" cy="8" r="5"/><circle cx="12" cy="3" r="1.500" fill="currentColor" stroke="none"/><path d="M12 3L3.500 20M12 3l8.500 17M12 3L9 18M12 3l3 15" opacity="0.6"/><path d="M2 21.500l3-4h14l3 4Z" opacity="0.3"/>',
  sync: '<path d="M4 12a8 8 0 0113.7-5.6L20 8M20 4v4h-4"/><path d="M20 12a8 8 0 01-13.7 5.6L4 16M4 20v-4h4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  expandAll: '<path d="M7 9l5-4 5 4M7 15l5 4 5-4"/>',   // two chevrons apart: open every group
  collapseAll: '<path d="M7 5l5 4 5-4M7 19l5-4 5 4"/>',   // two chevrons together: close every group
  undo: '<path d="M5 12a7 7 0 107-7H7"/><path d="M10 2L7 5l3 3"/>',
  unlink: '<path d="M10 14a4 4 0 005.660 0l3-3a4 4 0 00-5.660-5.660l-1 1"/><path d="M14 10a4 4 0 00-5.660 0l-3 3a4 4 0 005.660 5.660l1-1"/><path d="M4 4l16 16"/>',
  unlock: '<rect x="6" y="11" width="12" height="9"/><path d="M8.500 11V8a3.500 3.500 0 016.800-1"/>',
  up: '<path d="M6 14l6-6 6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  speaker: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.2 9.3a3.8 3.8 0 010 5.4M17.8 6.7a7.5 7.5 0 010 10.6"/>',   // sound on (v0.41.93)
  muted: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',   // sound off (v0.41.93)
  zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  zoomin: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>',
  zoomout: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/>',
  textpath: '<path d="M3 20C10 20 10 8 21 8" opacity="0.5"/><path d="M-0.3 13.89L4.28 11.43M1.99 12.66L5.01 18.3M12.85 1.92L17.83 0.45M15.34 1.19L17.15 7.33"/>',
  textblock: '<rect x="3.500" y="3.500" width="17" height="17" opacity="0.6"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  multiplane: '<path d="M10 3.500h11v8H10z" opacity="0.3"/><path d="M7 7h11v8H7z" opacity="0.6"/><path d="M4 10.500h11v8H4z"/><circle cx="9.500" cy="14.500" r="1.600"/>',
  srccolour: '<rect x="4" y="4" width="16" height="16"/><path d="M4 12L12 4M4 20L20 4M12 20l8-8"/>',
  srcgradient: '<rect x="4" y="4" width="16" height="16"/><path d="M8 7v10" opacity="0.25"/><path d="M12 7v10" opacity="0.5"/><path d="M16 7v10" opacity="0.85"/>',
  srcimage: '<rect x="4" y="4" width="16" height="16"/><path d="M4 16l5-5 4 4 3-3 4 4"/><circle cx="15.500" cy="8.500" r="1"/>',
  srcvideo: '<rect x="4" y="4" width="16" height="16"/><path d="M10 9v6l5-3z"/>',
  srcbars: '<rect x="4" y="4" width="16" height="16" opacity="0.6"/><path d="M7 8h10" opacity="0.35"/><path d="M7 10.500h10" opacity="0.7"/><path d="M7 13h10"/><path d="M7 15.500h10" opacity="0.7"/>',
  srcplasma: '<rect x="4" y="4" width="16" height="16" opacity="0.6"/><path d="M6.500 10c2-3 3.500-3 5.500 0s3.500 3 5.500 0"/><path d="M6.500 15c2-3 3.500-3 5.500 0s3.500 3 5.500 0" opacity="0.6"/>',
  srcchecker: '<rect x="4" y="4" width="16" height="16"/><path d="M12 4v16M4 12h16M4 8l4-4M4 12l8-8M12 20l8-8M16 20l4-4"/>',
  srcstars: '<rect x="4" y="4" width="16" height="16" opacity="0.6"/><path d="M9 8v4M7 10h4M16 13v3M14.500 14.500h3"/><path d="M15 8.500v.01M8.500 16v.01" />',
  srcobject: '<rect x="4" y="4" width="16" height="16" opacity="0.5"/><path d="M12 7.500l4 2.200v4.600l-4 2.200-4-2.200V9.700z"/><path d="M8 9.700l4 2.300 4-2.300M12 12v4.500" opacity="0.6"/>',
  // (VFIELD2, v0.41.121) DIMENSOR rail: Shapes -> hex; Graphic -> vfield, grid3d, hexfield
  hex: '<path d="M12 2.9L19.4 5.5L19.4 10.9L12 13.5L4.6 10.9L4.6 5.5Z"/><path d="M4.6 10.9v7L12 20.5L19.4 17.9V10.9M12 13.5v7"/><path d="M12 5L16.5 6.6L16.5 9.8L12 11.4L7.5 9.8L7.5 6.6Z" opacity="0.6"/><path d="M12 2.9L12 5M19.4 5.5L16.5 6.6M19.4 10.9L16.5 9.8M12 13.5L12 11.4M4.6 10.9L7.5 9.8M4.6 5.5L7.5 6.6" opacity="0.3"/>',
  vfield: '<path d="M3 6.7L6 2.3M4.3 3L6 2.3L5.9 4.2M9.9 6.2L14.1 2.8M12.2 3.1L14.1 2.8L13.5 4.6M16.9 5.1L22.1 3.9M20.4 3.3L22.1 3.9L20.8 5.2" opacity="0.6"/><path d="M2.2 13.3L6.8 10.7M4.9 10.6L6.8 10.7L5.9 12.3M9.3 12.5L14.7 11.5M12.9 10.8L14.7 11.5L13.2 12.8M16.9 11.2L22.1 12.8M20.8 11.4L22.1 12.8L20.2 13.3M1.8 19.9L7.2 19.1M5.4 18.4L7.2 19.1L5.7 20.3M9.4 18.8L14.6 20.2M13.3 18.8L14.6 20.2L12.8 20.8M17.5 17.7L21.5 21.3M21 19.5L21.5 21.3L19.6 21"/>',
  grid3d: '<path d="M3 16.5L12 21L21 16.5L21 7.5L12 3L3 7.5ZM12 12L12 3M12 12L3 16.5M12 12L21 16.5"/><path d="M9 13.5L18 18M15 13.5L6 18M9 13.5L9 4.5M3 13.5L12 9M15 13.5L15 4.5M21 13.5L12 9M6 15L15 19.5M18 15L9 19.5M6 15L6 6M3 10.5L12 6M18 15L18 6M21 10.5L12 6" opacity="0.6"/>',
  hexfield: '<path d="M4.9 11.8L8.5 12.8L8.5 14.9L4.9 16L1.3 14.9L1.3 12.8ZM12.2 3.8L15.8 4.8L15.8 6.9L12.2 8L8.6 6.9L8.6 4.8ZM19.5 7.8L23.1 8.8L23.1 10.9L19.5 12L15.9 10.9L15.9 8.8Z"/><path d="M1.3 14.9v5L4.9 21L8.5 19.9V14.9M4.9 16v5M8.6 6.9v13L12.2 21L15.8 19.9V6.9M12.2 8v13M15.9 10.9v9L19.5 21L23.1 19.9V10.9M19.5 12v9" opacity="0.6"/>',
  // (MATCH3, v0.41.123) Pick on the clip: a cursor arrow over tracked points
  pick: '<path d="M5 3.500v13.500l3.500-3.300 2.700 5.300 2-1-2.700-5.200H16.500z"/><circle cx="14.500" cy="5" r="1.300" fill="currentColor" stroke="none" opacity="0.6"/><circle cx="19.500" cy="9.500" r="1.300" fill="currentColor" stroke="none" opacity="0.6"/><circle cx="18.500" cy="17.500" r="1.300" fill="currentColor" stroke="none" opacity="0.6"/>',
  // (RAILVIEW, v0.41.124) the rail view toggle: railicons = the tile grid, raillabels = icon + label rows
  railicons: '<rect x="4" y="4" width="6.500" height="6.500"/><rect x="13.500" y="4" width="6.500" height="6.500"/><rect x="4" y="13.500" width="6.500" height="6.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500"/>',
  raillabels: '<rect x="3.500" y="4.500" width="4" height="4"/><path d="M11 6.500h9.500"/><rect x="3.500" y="10" width="4" height="4"/><path d="M11 12h9.500"/><rect x="3.500" y="15.500" width="4" height="4"/><path d="M11 17.500h9.500"/>',
  // (v0.41.215, INCEPTOR audit r2 item 5) the menu rows that had an empty icon column. Pending Patrick.
  welcome: '<path d="M5.500 21V3.500"/><path d="M5.500 4.500h13l-3.500 4.250 3.500 4.250h-13"/>',
  align: '<path d="M4 3.500V20.500H20.500"/><rect x="7" y="10" width="7" height="7"/><rect x="11" y="4" width="7" height="3" opacity="0.6"/>',
  alignLeft: '<path d="M4 3v18"/><rect x="7" y="6" width="13" height="4"/><rect x="7" y="14" width="8" height="4" opacity="0.6"/>',
  alignCentre: '<path d="M12 2.500V6M12 10v4M12 18v3.500"/><rect x="5.5" y="6" width="13" height="4"/><rect x="8" y="14" width="8" height="4" opacity="0.6"/>',
  alignRight: '<path d="M20 3v18"/><rect x="4" y="6" width="13" height="4"/><rect x="9" y="14" width="8" height="4" opacity="0.6"/>',
  alignTop: '<path d="M3 4h18"/><rect x="6" y="7" width="4" height="13"/><rect x="14" y="7" width="4" height="8" opacity="0.6"/>',
  alignMiddle: '<path d="M2.500 12H6M10 12h4M18 12h3.500"/><rect x="6" y="5.5" width="4" height="13"/><rect x="14" y="8" width="4" height="8" opacity="0.6"/>',
  alignBottom: '<path d="M3 20h18"/><rect x="6" y="4" width="4" height="13"/><rect x="14" y="9" width="4" height="8" opacity="0.6"/>',
  distributeH: '<path d="M3.500 3.500v17M20.500 3.500v17"/><rect x="9.5" y="7" width="5" height="10"/>',
  distributeV: '<path d="M3.500 3.500h17M3.500 20.500h17"/><rect x="7" y="9.5" width="10" height="5"/>',
  arrange: '<rect x="3.5" y="7.5" width="9" height="9"/><path d="M18 5v14M15 8l3-3 3 3M15 16l3 3 3-3"/>',
  bringForward: '<rect x="3.5" y="9" width="9" height="9"/><path d="M18 19V5M14.500 8.500L18 5l3.500 3.500"/>',
  bringFront: '<rect x="3.5" y="9" width="9" height="9"/><path d="M18 20V8.500M14.500 12L18 8.500l3.500 3.500M14.500 4h7"/>',
  sendBackward: '<rect x="3.5" y="6" width="9" height="9" opacity="0.6"/><path d="M18 5v14M14.500 15.500L18 19l3.500-3.500"/>',
  sendBack: '<rect x="3.5" y="6" width="9" height="9" opacity="0.6"/><path d="M18 4v11.500M14.500 12L18 15.500l3.500-3.500M14.500 20h7"/>',
  group: '<path d="M3.500 7.500v-4h4M16.500 3.500h4v4M20.500 16.500v4h-4M7.500 20.500h-4v-4"/><rect x="7.5" y="7.5" width="6" height="6" opacity="0.6"/><rect x="10.5" y="10.5" width="6" height="6"/>',
  ungroup: '<path d="M3.500 17.500v3h3M17.500 3.500h3v3" opacity="0.3"/><rect x="3.5" y="3.5" width="8" height="8"/><rect x="12.5" y="12.5" width="8" height="8"/>',
  unite: '<path d="M4 4h11v5h5v11H9v-5H4z"/><path d="M15 9v6H9V9z" opacity="0.3" stroke-dasharray="1.500 2"/>',
  subtract: '<path d="M4 4h11v5H9v6H4z"/><path d="M15 9h5v11H9v-5" opacity="0.6" stroke-dasharray="1.800 2"/>',
  intersect: '<path d="M9 9h6v6H9zM9 12.500L12.500 9M9.500 15L15 9.500M12.500 15L15 12.500"/><path d="M9 15H4V4h11v5M15 9h5v11H9v-5" opacity="0.6" stroke-dasharray="1.800 2"/>',
  exclude: '<path d="M3.500 3.500h11v4h-7v7h-4zM20.500 20.500h-11v-4h7v-7h4z"/>',
  divide: '<path d="M3 3h11v4H7v7H3zM21 21H10v-4h7v-7h4z" opacity="0.6"/><rect x="9.5" y="9.5" width="5" height="5"/>',
  merge: '<path d="M3.500 6.500h17v11h-17z"/><path d="M12 6.500v11" opacity="0.3" stroke-dasharray="1.800 2"/><path d="M5.500 12h3.500M7.500 10.500L9 12l-1.500 1.500M18.500 12H15M16.500 10.500L15 12l1.500 1.500" opacity="0.6"/>',
  boolTrim: '<path d="M3 3h12v4H7v8H3z" opacity="0.6"/><rect x="9.5" y="9.5" width="11" height="11"/>',
  boolCrop: '<rect x="9" y="9" width="11" height="11"/><path d="M15 9v6H9"/><path d="M9 15H4V4h11v5" opacity="0.6" stroke-dasharray="1.800 2"/>',
  boolOutline: '<path d="M15 6.500V4H4v11h2.500M11.500 15H15v-3.500M17.500 9H20v11H9v-2.500M9 12.500V9h3.500"/>',
  same: '<rect x="3.5" y="4" width="7" height="7"/><rect x="13.5" y="4" width="7" height="7"/><path d="M8 15.500h8M8 19.500h8" opacity="0.6"/>',
  layer: '<path d="M12 3.500l8.500 4.500L12 12.500 3.500 8z"/><path d="M3.500 12.500L12 17l8.500-4.500" opacity="0.6"/><path d="M3.500 16.500L12 21l8.500-4.500" opacity="0.3"/>',
  tidy: '<rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><path d="M15.600 12.800l5.600 2-2 5.600-5.600-2z" opacity="0.3"/>',
  cleanup: '<path d="M20.500 3.500L13 11"/><path d="M10 9l5 5-4.500 6.500c-3.500-1-6-3.500-7-7z"/><path d="M7 17l3-3.500M4.500 21h-1M7.500 22h-.1" opacity="0.6"/>',
  join: '<path d="M2.500 18.500c0-4.500 2.500-8 5-8M21.500 18.500c0-4.500-2.500-8-5-8"/><rect x="7.5" y="9" width="3" height="3"/><rect x="13.5" y="9" width="3" height="3"/><path d="M10.500 10.500h3" opacity="0.6"/>',
  average: '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M2.500 12h5.500M5.500 9.500L8 12l-2.500 2.500M21.500 12H16M18.500 9.500L16 12l2.500 2.500"/><path d="M12 3v4M12 17v4" opacity="0.3"/>',
  startPoint: '<path d="M12 6c5 0 8.500 2.700 8.500 6.500S17 19.500 12 19.500 3.500 16.300 3.500 12.500 7 6 12 6z" opacity="0.6"/><circle cx="12" cy="6" r="2.8" fill="currentColor" stroke="none"/><path d="M16.500 2.500l3 2.800-3.500 1.700"/>',
  offset: '<path d="M3.500 20C3.500 11 11 3.500 20 3.500"/><path d="M11 20c0-5 4-9 9-9" opacity="0.6"/>',
  trace: '<path d="M3.500 20.500h4v-4h4v-4" opacity="0.3"/><path d="M5 15C5 8 10 10 12.500 10S18 10 19 5"/><rect x="3.5" y="15" width="3" height="3"/><rect x="17.5" y="2.5" width="3" height="3"/>',
  symbol: '<path d="M10.200 13c.5-1.600.3-2.800-.6-4a3.600 3.600 0 114.800 0c-.9 1.200-1.100 2.400-.6 4H19v4H5v-4z"/><path d="M5 20.500h14" opacity="0.6"/>',
  font: '<path d="M3 19L8 5.500 13 19M4.800 14.500h6.400"/><circle cx="17.2" cy="15.7" r="3.1"/><path d="M20.500 12v7"/>',
  case: '<path d="M3 19L8 5.500 13 19M4.800 14.500h6.400"/><path d="M18 6v12M15.500 8.500L18 6l2.500 2.500M15.500 15.500L18 18l2.500-2.500" opacity="0.6"/>',
  axis: '<path d="M7.500 12L12 3l4.500 9M9.200 9h5.600"/><path d="M3.500 18h17M3.500 15.500v5M20.500 15.500v5" opacity="0.6"/><circle cx="15" cy="18" r="2.2" fill="currentColor" stroke="none"/>',
  ot: '<path d="M7 20.500V8.500C7 3.500 15 2.800 16.500 6.500M4 11.500h13M17 11.500v9"/><circle cx="17" cy="7.8" r="1.5" fill="currentColor" stroke="none"/>',
  audio: '<path d="M4 10v4M8 7v10M12 3.500v17M16 8v8M20 10.500v3"/>',
  depth: '<path d="M3 3.500l5.500 2.200v12.600L3 20.500z"/><path d="M11.500 6.500l4 1.600v7.800l-4 1.600z" opacity="0.6"/><path d="M18.500 9l2.500 1v4l-2.500 1z" opacity="0.3"/>',
  library: '<rect x="3.5" y="4" width="3.5" height="16"/><rect x="9" y="4" width="3.5" height="16"/><path d="M14.300 5.200l3.400-1 4.300 15-3.400 1z" opacity="0.6"/>',
  look: '<circle cx="9" cy="9.5" r="5.5"/><circle cx="15" cy="9.5" r="5.5" opacity="0.6"/><circle cx="12" cy="14.7" r="5.5" opacity="0.3"/>',
  canvas: '<rect x="3.5" y="5" width="17" height="11.5"/><path d="M12 2.500V5M8 16.500L6 21.500M16 16.500l2 5" opacity="0.6"/>',
  // the same verb under the name INCEPTOR's menu uses: copies of textanimator, outlinestroke, scissors (inceptor-icons.js) and srcimage
  animator: '<path d="M3.500 19L8.500 5.500l5 13.500M5.300 14.500h6.400"/><path d="M17 9l4 3-4 3z" opacity="0.6"/>',
  stroke: '<path d="M2.800 17C2.800 9 8.800 5 18.800 5"/><path d="M2.800 17a2.500 2.500 0 0 0 5 0"/><path d="M7.800 17C7.800 12 10.800 9 18.800 9.500"/><path d="M18.800 5a2.200 2.200 0 0 1 0 4.500"/>',
  cut: '<circle cx="6" cy="7" r="2.200"/><circle cx="6" cy="17" r="2.200"/><path d="M7.700 8.400L20 18M7.700 15.600L20 6"/><circle cx="12.5" cy="12" r="1.3" fill="currentColor" stroke="none" opacity="0.6"/>',
  image: '<rect x="4" y="4" width="16" height="16"/><path d="M4 16l5-5 4 4 3-3 4 4"/><circle cx="15.500" cy="8.500" r="1"/>',
  // (end v0.41.215)
  // (v0.41.223) PROCESSOR's two painting rows and INCEPTOR's Change case rows. Pending Patrick.
  surface: '<path d="M3 11c2-4 4-4 6-1s4 3 6-1 4-3 6 0"/><path d="M3 11v8.500h18V9" opacity="0.6"/>',
  emitter: '<rect x="3.500" y="12" width="8.500" height="8.500"/><circle cx="14.500" cy="9.500" r="2.200" fill="currentColor" stroke="none"/><circle cx="19.500" cy="11.500" r="1.900" fill="currentColor" stroke="none"/><circle cx="13.500" cy="4.500" r="1.800" fill="currentColor" stroke="none" opacity="0.6"/><circle cx="19.500" cy="5" r="1.800" fill="currentColor" stroke="none" opacity="0.6"/>',
  caseUpper: '<path d="M2 18L6.250 6l4.250 12M3.600 13.800h5.300"/><path d="M13.500 18l4.250-12L22 18M15.100 13.800h5.300"/>',
  caseLower: '<circle cx="6.500" cy="14" r="4"/><path d="M10.500 10v8.500"/><circle cx="17" cy="14" r="4"/><path d="M21 10v8.500"/>',
  caseTitle: '<path d="M2.500 6h9.500M7.250 6v12"/><path d="M17 8v7.500c0 2 1.500 3 4 2.300M14.500 11h6"/>',
  caseSentence: '<path d="M2.500 18L7 6l4.500 12M4.200 13.800h5.600"/><circle cx="17.5" cy="16.8" r="1.8" fill="currentColor" stroke="none"/>',
  // (end v0.41.223)
  // File formats on a choice tile (v0.41.228, INCEPTOR OUTPUT): one drawing each, told apart by what is special about the file:
  // vector nodes, pixels in a frame, braces (JSON), a package, a moving ball on a path, film, transparency, a stack of frames, a page.
  fmtSvg: '<path d="M6 18.500C6 9 18 15 18 5.500"/><rect x="3.500" y="17" width="3" height="3"/><rect x="17.500" y="3.500" width="3" height="3"/><path d="M6.500 12.500H4M20 12h-3" opacity="0.3"/>',
  fmtPng: '<rect x="3.500" y="4.500" width="17" height="15"/><path d="M3.500 17l5-5 4 4 3-3 5 5" opacity="0.6"/><circle cx="16" cy="9.500" r="1.800" fill="currentColor" stroke="none"/>',
  fmtLottie: '<path d="M9 4.500c-2.500 0-3 1-3 3v2c0 1.200-.800 2.500-2 2.500 1.200 0 2 1.300 2 2.500v2c0 2 .500 3 3 3"/><path d="M15 4.500c2.500 0 3 1 3 3v2c0 1.200.800 2.500 2 2.500-1.200 0-2 1.300-2 2.500v2c0 2-.500 3-3 3"/><circle cx="13" cy="12" r="1.600" fill="currentColor" stroke="none"/><circle cx="10.500" cy="12" r="1.100" fill="currentColor" stroke="none" opacity="0.3"/>',
  fmtDotLottie: '<path d="M4 9.500h16V20H4zM3 6.500h18v3H3z"/><path d="M10 13.500h4" opacity="0.6"/><circle cx="12" cy="3" r="1.600" fill="currentColor" stroke="none"/>',
  fmtAnimSvg: '<path d="M3.500 18C9 18 9 7 14.500 7c2.500 0 4 .500 6-1.500" opacity="0.6"/><circle cx="14.500" cy="7" r="2.200" fill="currentColor" stroke="none"/><circle cx="10" cy="13" r="1.500" fill="currentColor" stroke="none" opacity="0.3"/><circle cx="6" cy="17" r="1" fill="currentColor" stroke="none" opacity="0.3"/>',
  fmtMp4: '<rect x="3" y="5" width="18" height="14"/><path d="M10 9v6l5-3z"/><path d="M5.500 8h.01M5.500 12h.01M5.500 16h.01M18.500 8h.01M18.500 12h.01M18.500 16h.01" opacity="0.6"/>',
  fmtWebm: '<rect x="3" y="5" width="18" height="14"/><path d="M9.500 9v6l5-3z"/><path d="M15 14.500h2v2h-2zM17 12.500h2v2h-2z" opacity="0.6"/>',
  fmtPngSeq: '<path d="M7 7.500V4.500h13.500v11H17.500" opacity="0.6"/><rect x="3.500" y="7.500" width="14" height="12"/><path d="M3.500 17l4-4 3 3 2-2 5 4" opacity="0.6"/><circle cx="14" cy="11" r="1.300" fill="currentColor" stroke="none"/>',
  fmtPdf: '<path d="M6 3.500h8l4 4v13H6z"/><path d="M14 3.500v4h4" opacity="0.6"/><path d="M9 12h6M9 15h6M9 18h3" opacity="0.6"/>',
  // (end v0.41.228)
  // A folder on the person's computer (v0.41.233, Patrick 2026-12-10, card DS-folder-icon: "Plain folder"); the folder panel and its menu rows.
  folder: '<path d="M3.500 6H9.500L11.500 8.500H20.500V18.500H3.500Z"/>',
  // (end v0.41.233)
};
// File format badge (v0.41.233; Patrick 2026-12-10, card DS-format-badge-set: "Use the badge set", from his own idea): one page for every format, the file extension in a
// badge over its top left edge, the format's own drawing (fmtSvg … fmtPdf) in the page. 40 × 44, for a choice tile (.vk-pick__ic--badge), not for menus or rows.
// `ext` is the file the person gets (json for Lottie, zip for a PNG sequence): letters and digits only, six at most. An unknown name or no extension gives ''.
export function formatBadgeSvg(name, ext) {
  const p = MENU_ICONS[name], t = String(ext || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (!p || !t) return '';
  const w = Math.max(18, t.length * 5.4 + 5);
  return `<svg viewBox="0 0 40 44" width="40" height="44" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`
    + '<path d="M8 11V2.500H29L37.500 11V41.500H8V24"/><path d="M29 2.500V11H37.500" opacity="0.6"/>'
    + `<rect x="0.500" y="11" width="${w.toFixed(1)}" height="12" fill="currentColor" stroke="none"/>`
    + `<text x="${(0.5 + w / 2).toFixed(1)}" y="20" text-anchor="middle" stroke="none" style="font-family:var(--mono,monospace);font-size:8.5px;font-weight:700;letter-spacing:0;fill:var(--bg-1,#212121)">${t}</text>`
    + `<g transform="translate(14 23) scale(0.72)" stroke-width="1.8">${p}</g></svg>`;
}
export function menuIconSvg(name, size = 14) {
  const p = MENU_ICONS[name];
  return p ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>` : '';
}
