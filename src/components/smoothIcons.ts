// ─────────────────────────────────────────────────────────────
// SMOOTH ICONS (ADR-048). <Icon> writes its name in data-sprite; this
// file draws the same names as smooth shapes (SVG, on a 32 × 32 grid)
// and adds a stylesheet that shows them in place of the pixel sheets.
// A name missing here still shows its pixel icon. Two kinds:
//   COLOUR  glossy little pictures with their own colours
//   GLYPH   one-colour signs that take the colour of the text beside them
// ─────────────────────────────────────────────────────────────

const INK = '#1d1140';
let n = 0;
/** A shape filled with a top-to-bottom gradient and a dark outline. `shape` is an SVG tag without its end, e.g. '<circle cx="16" …' */
const gel = (top: string, bottom: string, ...shapes: string[]) => {
  const id = `g${n++}`;
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`
    + shapes.map((s) => `${s} fill="url(#${id})" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`).join('');
};
const shine = (d: string) => `<path d="${d}" fill="#fff" fill-opacity=".55"/>`;
const line = (d: string, colour = INK, w = 2.5) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const HEART = 'M16 27.5C8 21.5 3.5 17 3.5 11.3 3.5 7.3 6.5 4.5 10 4.5c2.5 0 4.7 1.3 6 3.5 1.3-2.2 3.5-3.5 6-3.5 3.5 0 6.5 2.8 6.5 6.8C28.5 17 24 21.5 16 27.5z';
const person = (x: number, top: string, bottom: string, s = 1) =>
  `<g transform="translate(${x} ${16 - 16 * s}) scale(${s})">` + gel(top, bottom, '<path d="M5 28c0-7 4.5-10.5 11-10.5S27 21 27 28z"', '<circle cx="16" cy="10.5" r="6.5"') + shine('M12 8.5c.8-2 2.4-3 4.5-3-.6 1.6-2 2.8-4.5 3z') + '</g>';
const sun = (rays: string) => line(rays, '#ffb52e', 3);

/** Two dice, a pink five in front of a white three: the random handle in the creator. */
const pips = (colour: string, ...at: [number, number][]) => at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${colour}"/>`).join('');
const DICE = '<g transform="rotate(14 22 10.5)">' + gel('#fff', '#cfd3ea', '<rect x="14.5" y="3" width="15" height="15" rx="4"') + pips(INK, [18.5, 7], [22, 10.5], [25.5, 14]) + '</g>'
  + '<g transform="rotate(-10 12 20)">' + gel('#ff9ac4', '#e0357f', '<rect x="3" y="11" width="18" height="18" rx="4.5"') + pips('#fff', [7.5, 15.5], [16.5, 15.5], [12, 20], [7.5, 24.5], [16.5, 24.5]) + '</g>';

const COLOUR: Record<string, string> = {
  dice: DICE,
  // Taskbar
  studio: gel('#ffe9c7', '#f7b96b', '<path d="M6 14.5h20V28H6z"') + gel('#ff9ac4', '#e0357f', '<path d="M16 3.5 2.5 15.5h27z"') + gel('#8fe3ff', '#2f8fe0', '<path d="M13 19h6v9h-6z"') + shine('M15.5 6 8 12.7h5.5z'),
  action: gel('#ff8f9c', '#e02a4d', '<rect x="3" y="11" width="26" height="17" rx="4"') + gel('#fff', '#cfd3ea', '<path d="M4 5.5 27 3l1.5 6L4.5 11.5z"') + line('M11 5l-2.5 5M18 4.2l-2.5 5M25 3.6l-2.5 5') + '<path d="M13.5 15.5v8l7-4z" fill="#fff"/>',
  flaunt: gel('#6c5cf0', '#3a2bb0', '<rect x="7" y="2" width="18" height="28" rx="5"') + '<rect x="9.5" y="6" width="13" height="18" rx="2" fill="#fff"/>' + `<g transform="translate(8.8 8) scale(.45)">${gel('#ff9ac4', '#e3256f', `<path d="${HEART}"`)}</g>` + '<circle cx="16" cy="27" r="1.5" fill="#fff"/>',
  map: gel('#c9f7a8', '#5cbf4a', '<path d="M2.5 8 11 5l10 3 8.5-3v19L21 27l-10-3-8.5 3z"') + line('M11 5.5V24M21 8v18.5', INK, 1.5) + gel('#ff9c8f', '#e2322d', '<path d="M16 21c-4.5-5-6-7.2-6-10a6 6 0 0 1 12 0c0 2.8-1.5 5-6 10z"') + '<circle cx="16" cy="11" r="2.2" fill="#fff"/>',
  team: person(8, '#8fe3ff', '#2f8fe0', .8) + person(-1, '#ffb0d2', '#e0357f', .92),
  // Status row
  day: gel('#fff', '#d5dcf5', '<rect x="4" y="6" width="24" height="22" rx="4"') + gel('#ff8f9c', '#e02a4d', '<path d="M4 13v-3a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v3z"') + line('M10.5 3.5v5M21.5 3.5v5') + line('M10 18h3M15 18h3M20 18h2M10 23h3M15 23h3', '#6b7bb8', 2.5),
  followers: person(8, '#ffd0a8', '#f08a3c', .8) + person(-1, '#ffb0d2', '#e0357f', .92),
  money: gel('#ffe98a', '#f5a813', '<circle cx="16" cy="16" r="13"') + '<circle cx="16" cy="16" r="9" fill="none" stroke="#b86f00" stroke-width="1.5"/>' + line('M19.5 12c-1-1.3-2.2-1.7-3.5-1.7-2 0-3.5 1-3.5 2.7 0 4 7.2 2 7.2 6 0 1.8-1.7 2.7-3.7 2.7-1.7 0-3-.6-3.9-2M16 8.5v15', '#8a4f00', 2) + shine('M6 13C7 8 11 5 15.5 5 12 7 9 9.5 6 13z'),
  heat: gel('#ffb52e', '#ee2f3f', '<path d="M17 2.5c1 5 8.5 8.5 8.5 16.5A9.5 9.5 0 0 1 16 29a9.5 9.5 0 0 1-9.5-9.8c0-4 2-6.5 4-8.7.4 2.2 1.3 3.3 2.5 4 0-4.5 1-9 4-12z"') + '<path d="M16.5 15c.5 3 4 4.2 4 7.8A4.5 4.5 0 0 1 16 27a4.5 4.5 0 0 1-4.5-4.5c0-3 3-4 5-7.5z" fill="#ffee8a"/>',
  trophy: line('M9 7H4.5c0 5 2 8 6 8.5M23 7h4.5c0 5-2 8-6 8.5', '#d98a06', 2.5) + gel('#ffe98a', '#f5a813', '<path d="M8.5 4h15v7c0 5-3 8.5-7.5 8.5S8.5 16 8.5 11z"', '<path d="M14 19.5h4V24h-4z"', '<path d="M9.5 24h13v4.5h-13z"') + shine('M11 6h3v8c-2-1-3-3-3-5z'),
  // Time of day
  morning: sun('M16 4v3M6 9.5l2 2M26 9.5l-2 2') + gel('#ffe98a', '#ff9d2e', '<path d="M7.5 21a8.5 8.5 0 0 1 17 0z"') + gel('#fff', '#c9d8f7', '<path d="M3 21h26v3.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"'),
  afternoon: sun('M16 2.5v3.5M16 26v3.5M2.5 16H6M26 16h3.5M6.5 6.5 9 9M23 23l2.5 2.5M25.5 6.5 23 9M9 23l-2.5 2.5') + gel('#fff0a0', '#ffb01f', '<circle cx="16" cy="16" r="7.5"'),
  evening: gel('#ff9d6b', '#e0357f', '<path d="M6 19.5a10 10 0 0 1 20 0z"') + line('M3 20h26M7 24.5h18M11.5 29h9', '#a855d6', 2.5),
  night: gel('#fff3b8', '#f2c230', '<path d="M19.5 3.5A13 13 0 1 0 28 22 11 11 0 0 1 19.5 3.5z"') + '<path d="m25 6 1 2.5 2.5 1-2.5 1L25 13l-1-2.5-2.5-1 2.5-1z" fill="#fff"/>',
  sleep: gel('#fff3b8', '#f2c230', '<path d="M19.5 3.5A13 13 0 1 0 28 22 11 11 0 0 1 19.5 3.5z"'),
  // Results and social
  like: gel('#ff9ac4', '#e3256f', `<path d="${HEART}"`) + shine('M7 11c0-2.2 1.4-3.7 3.5-3.7C9.5 9 8.5 10 7 11z'),
  fan: gel('#8ff5e6', '#12a99c', `<path d="${HEART}"`) + shine('M7 11c0-2.2 1.4-3.7 3.5-3.7C9.5 9 8.5 10 7 11z'),
  hater: gel('#c7a8ff', '#6f3fd8', '<circle cx="16" cy="16" r="13"') + line('M9 11l4.5 2.5M23 11l-4.5 2.5M11 22.5c2.5-3.3 7.5-3.3 10 0'),
  comment: gel('#fff', '#c3d0f5', '<path d="M7 4.5h18a4 4 0 0 1 4 4V18a4 4 0 0 1-4 4H15l-7 6v-6H7a4 4 0 0 1-4-4V8.5a4 4 0 0 1 4-4z"') + line('M9.5 10.5h13M9.5 16h8', '#6b7bb8', 2.5),
  viral: gel('#ffe98a', '#f5a813', '<path d="M18.5 2.5 6 18h8l-2 11.5L26 13h-8.5z"'),
  star: gel('#ffe98a', '#f5a813', '<path d="m16 3 4 8.5 9 1.2-6.6 6.3L24 28l-8-4.4L8 28l1.6-9L3 12.7l9-1.2z"'),
  mail: gel('#fff', '#c3d0f5', '<rect x="3" y="6.5" width="26" height="19" rx="4"') + line('M5 9.5l11 8.5 11-8.5'),
  camera: gel('#8f96c7', '#474d85', '<path d="M4 9h6l2-3.5h8L22 9h6a1.5 1.5 0 0 1 1.5 1.5V25A1.5 1.5 0 0 1 28 26.5H4A1.5 1.5 0 0 1 2.5 25V10.5A1.5 1.5 0 0 1 4 9z"') + gel('#bff0ff', '#2f8fe0', '<circle cx="16" cy="17.5" r="6"'),
  box: gel('#ffd9a0', '#d98d3c', '<path d="M4 10 16 4l12 6v13l-12 6-12-6z"') + line('M4 10l12 6 12-6M16 16v13', INK, 2),
  // The furniture store: a sofa with a floor lamp behind it
  sofa: line('M26 27.5V9', INK, 2.5) + gel('#fff0a0', '#ffb01f', '<path d="M22.5 9.500 24 3h4l1.500 6.500z"') + gel('#ff9ac4', '#e0357f', '<path d="M5.500 17v-4a3.500 3.500 0 0 1 3.500-3.500h10a3.500 3.500 0 0 1 3.500 3.500v4z"', '<path d="M2.500 17.500a2.500 2.500 0 0 1 5 0V20h13v-2.500a2.500 2.500 0 0 1 5 0V26h-23z"') + line('M14 10v9.500', INK, 1.8) + line('M6 26.500v2M22 26.500v2', INK, 2.5),
  warning: gel('#ffe98a', '#f5a813', '<path d="M16 3.5 30 27.5H2z"') + line('M16 12v7M16 23.3v.2', INK, 3),
  trend: gel('#a8ffd0', '#1fb96b', '<path d="M3 23.5 12 14l5 5 7-8h-4.5V5.5H29.5V15.5H25.5L17 25.5l-5-5-5 6z"'),
  hanger: line('M13 8a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4L28 22.5c1 1 .4 2.5-1 2.5H5c-1.4 0-2-1.5-1-2.5L16 13', '#e0357f', 3),
  home: '', person: person(0, '#8fe3ff', '#2f8fe0'), bot: gel('#e3e8ff', '#8d98c9', '<rect x="5" y="9" width="22" height="18" rx="6"') + line('M16 9V4.5M11.5 16.5v2M20.5 16.5v2M12 23h8', INK, 2.5),
  // v0.9 visual pickers: the post's tools, vibes, kinds of post and of place.
  pose: gel('#8fe3ff', '#2f8fe0', '<path d="M4.5 5.5 11 12.5h10l6.5-7 2.5 2.3-7.5 9V20l4 8.5-3.4 1.5L16 22.5 8.9 30l-3.4-1.5 4-8.5v-3.2L2 7.8z"', '<circle cx="16" cy="6.5" r="4.5"'),
  face: gel('#ffe98a', '#f5a813', '<circle cx="16" cy="16" r="13"') + line('M11.5 12v2.5M20.5 12v2.5M10 19.5c1.5 3 3.5 4.3 6 4.3s4.5-1.3 6-4.3', INK, 2.6),
  vibe: gel('#ffb8d9', '#e0357f', '<path d="M7 4h18a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H16l-7 6v-6H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z"') + '<path d="M16 18.5c-4-3-6-5-6-7.4 0-3.3 4.300-4.300 6-1.300 1.700-3 6-2 6 1.300 0 2.400-2 4.400-6 7.400z" fill="#fff"/>',
  sound: gel('#c7a8ff', '#6f3fd8', '<path d="M11 7.500 27 4v17.500a4.500 4 0 1 1-4-4V10.300l-8 1.700v12.500a4.500 4 0 1 1-4-4z"'),
  clip: gel('#8fe3ff', '#2f6fe0', '<rect x="7.5" y="2.500" width="17" height="27" rx="4"') + '<path d="M13 10.500v11l8.500-5.500z" fill="#fff"/>',
  live: gel('#ff8f9c', '#e02a4d', '<circle cx="16" cy="16" r="5"') + line('M9 9a10 10 0 0 0 0 14M23 9a10 10 0 0 1 0 14M5 5.500a15 15 0 0 0 0 21M27 5.500a15 15 0 0 1 0 21', '#e02a4d', 2.8),
  deal: gel('#a8ffd0', '#1fb96b', '<path d="M4 5.500 17 4l11.500 11.500a3 3 0 0 1 0 4.200L20 28.200a3 3 0 0 1-4.200 0L4.500 17z"') + '<circle cx="10.500" cy="10.500" r="2.400" fill="#fff"/>',
  gift: gel('#ff9ac4', '#e0357f', '<rect x="4.500" y="14" width="23" height="14.500" rx="2.500"', '<rect x="3" y="9" width="26" height="6.500" rx="2"') + line('M16 9.500v18.500M16 9C12 9 9 7.500 10 5s5-1 6 4c1-5 5-6.500 6-4s-2 4-6 4', '#ffe98a', 2.8),
  swap: gel('#ffb8d9', '#e0357f', '<path d="M11 4.500 16 7l5-2.500 8 5-3 6-4-1.500V28H10V14l-4 1.500-3-6z"'),
  game: gel('#c7a8ff', '#6f3fd8', '<path d="M9 8h14c4.500 0 6.500 6 6.500 12.500 0 5-4.500 5.500-6.500 2L21.500 20h-11L9 22.500c-2 3.500-6.500 3-6.500-2C2.500 14 4.500 8 9 8z"') + line('M10.500 11.500v5M8 14h5', '#fff', 2.4) + '<circle cx="20" cy="15.500" r="1.700" fill="#fff"/><circle cx="23.500" cy="12.500" r="1.700" fill="#fff"/>',
  laugh: gel('#ffe98a', '#f5a813', '<circle cx="16" cy="16" r="13"') + line('M8.500 13l4-2.500M23.500 13l-4-2.500', INK, 2.6) + `<path d="M8.500 17h15c0 5-3.300 8-7.500 8s-7.500-3-7.500-8z" fill="${INK}"/><path d="M12 23.300c2-1.600 6-1.600 8 0-1 1-2.500 1.700-4 1.700s-3-.700-4-1.700z" fill="#ff6f91"/>`,
  food: gel('#ffd9a0', '#d98d3c', '<path d="M3.500 14C4 7.500 9 4.500 16 4.500S28 7.500 28.500 14z"', '<path d="M4 22h24c0 4-2 6-5 6H9c-3 0-5-2-5-6z"') + line('M4 18h24', '#3faf4e', 3.4) + '<circle cx="11" cy="9.500" r="1" fill="#fff"/><circle cx="16.500" cy="8" r="1" fill="#fff"/><circle cx="21.500" cy="10" r="1" fill="#fff"/>',
  muscle: line('M10 16h12', '#474d85', 4.5) + gel('#8f96c7', '#474d85', '<rect x="6.500" y="7" width="5.500" height="18" rx="2.200"', '<rect x="20" y="7" width="5.500" height="18" rx="2.200"', '<rect x="2" y="11" width="4.500" height="10" rx="1.800"', '<rect x="25.500" y="11" width="4.500" height="10" rx="1.800"'),
  job: line('M11.500 9V6.500a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2V9', '#8a5a24', 2.8) + gel('#ffd9a0', '#c77a2c', '<rect x="3" y="9" width="26" height="18.500" rx="4"') + line('M3.500 17h25M16 15.500v3.500', '#fff', 2.2),
  chill: gel('#cfe6ff', '#6fa4e8', '<circle cx="16" cy="16" r="13"') + line('M11.500 12.500v2.500M20.500 12.500v2.500M11 21.500h10', INK, 2.6),
  sweet: gel('#ffb8d9', '#f0609c', '<circle cx="16" cy="16" r="13"') + line('M8.500 14.500c.8-2 4-2 4.800 0M18.700 14.500c.8-2 4-2 4.800 0M10.500 19c1.500 3 3.200 4 5.500 4s4-1 5.500-4', INK, 2.6),
  spicy: gel('#ff8f7a', '#d81b3c', '<path d="M22 9c5 1 6.500 6 4 11-2.700 5.500-10 9-21.500 9 7-3 9.500-7 10.500-12 1-5 3-8.700 7-8z"') + line('M22 9c-.500-3 .500-5 3.500-6', '#3faf4e', 3.2),
  outdoors: line('M16 20v9', '#8a5a24', 4) + gel('#a8f08a', '#2f9e4a', '<path d="M16 2.500c5 0 7.500 3.500 7 7 4 1 5.500 5 3.500 8.500-1.700 3-5 4-10.500 4s-8.800-1-10.500-4c-2-3.500-.500-7.500 3.500-8.500-.500-3.500 2-7 7-7z"'),
  town: gel('#8fe3ff', '#2f8fe0', '<rect x="4" y="12" width="11" height="17" rx="1.500"', '<rect x="15" y="4" width="13" height="25" rx="1.500"') + line('M8 17h3M8 22h3M19 9.500h5M19 15h5M19 20.500h5', '#fff', 2.2),
  shops: gel('#ffe9c7', '#f7b96b', '<rect x="5" y="13" width="22" height="16" rx="2"') + gel('#ff9ac4', '#e0357f', '<path d="M5 4h22l3 8.500c0 3.500-4.700 3.500-4.700 0 0 3.500-4.700 3.500-4.700 0 0 3.500-4.600 3.500-4.600 0 0 3.500-4.600 3.500-4.600 0 0 3.500-4.700 3.500-4.700 0 0 3.500-4.700 3.500-4.700 0z"') + '<rect x="13" y="19" width="6" height="10" fill="#8a5a24"/>',
  indoors: gel('#ff9d6b', '#d8542f', '<path d="M7 13a4 4 0 0 1 4-6h10a4 4 0 0 1 4 6v4H7z"', '<path d="M3 15.500a3 3 0 0 1 6 0V19h14v-3.500a3 3 0 0 1 6 0V25H3z"') + line('M6 26v2.500M26 26v2.500', '#8a5a24', 3),
  duo: person(-5, '#ffd0a8', '#f08a3c', .78) + person(10, '#8fe3ff', '#2f8fe0', .78),
};
COLOUR.home = COLOUR.studio;

const P = 'fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"';
const stroke = (d: string) => `<path d="${d}" ${P}/>`;
const GLYPH: Record<string, string> = {
  lock: '<rect x="6" y="14" width="20" height="14" rx="4"/>' + stroke('M10.5 14v-3.5a5.5 5.5 0 0 1 11 0V14'),
  check: stroke('M6 17l7 7L26.5 9'), close: stroke('M8 8l16 16M24 8 8 24'), back: stroke('M19 6 9 16l10 10'), plus: stroke('M16 6v20M6 16h20'),
  up: stroke('M7 20l9-9 9 9'), down: stroke('M7 12l9 9 9-9'), play: '<path d="M9 5.5v21a1.5 1.5 0 0 0 2.3 1.2l16-10.5a1.5 1.5 0 0 0 0-2.4l-16-10.5A1.5 1.5 0 0 0 9 5.5z"/>',
  info: '<path fill-rule="evenodd" d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26zm-2 11h4v10h-4zm2-6.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4z"/>',
  slot: '<circle cx="16" cy="16" r="11.5" fill="none" stroke="#000" stroke-width="3.5"/>' + stroke('M16 9.5V16l4.5 3'),
  views: '<path fill-rule="evenodd" d="M16 6.5C8.5 6.5 3.5 12 1.5 16c2 4 7 9.5 14.5 9.5S28.5 20 30.5 16c-2-4-7-9.5-14.5-9.5zm0 4a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"/><circle cx="16" cy="16" r="2.5"/>',
  gear: '<path d="M16 3v26M3 16h26M6.8 6.8l18.4 18.4M25.2 6.8 6.8 25.2" stroke="#000" stroke-width="5.5" stroke-linecap="round"/><path fill-rule="evenodd" d="M16 6.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z"/>',
  search: '<circle cx="14" cy="14" r="8.5" fill="none" stroke="#000" stroke-width="3.5"/>' + stroke('M20.5 20.5 27 27'),
  pin: '<path fill-rule="evenodd" d="M16 30C9.5 22.5 6 17.5 6 12.5a10 10 0 0 1 20 0C26 17.5 22.5 22.5 16 30zm0-21.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  menu: stroke('M5 9h22M5 16h22M5 23h22'), note: '<circle cx="9.5" cy="24" r="4.5"/><circle cx="23" cy="21" r="4.5"/>' + stroke('M12.5 24V8l12-3v16'),
  save: '<path fill-rule="evenodd" d="M7 4h15l6 6v15a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zm3 3v7h11V7zm6 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  paw: '<circle cx="7" cy="14" r="3.5"/><circle cx="13" cy="7.5" r="3.5"/><circle cx="20" cy="7.5" r="3.5"/><circle cx="25.5" cy="14" r="3.5"/><path d="M16 15c4 0 8 5 8 8.5S21 28 16 27c-5 1-8-.5-8-3.5S12 15 16 15z"/>',
  follow: '<circle cx="12.5" cy="10" r="6"/><path d="M2 27c0-6.5 4-9.5 10.5-9.5S23 20.5 23 27z"/>' + stroke('M26 7v8M22 11h8'),
  following: '<circle cx="12.5" cy="10" r="6"/><path d="M2 27c0-6.5 4-9.5 10.5-9.5S23 20.5 23 27z"/>' + stroke('M21.5 11l3 3 5-6'),
  mutual: stroke('M5 11h20l-5-5M27 21H7l5 5'), follow_request: '<circle cx="12.5" cy="10" r="6"/><path d="M2 27c0-6.5 4-9.5 10.5-9.5S23 20.5 23 27z"/>' + stroke('M26.5 5v7M26.5 17v.1'),
  inbox: '<path fill-rule="evenodd" d="M8 5h16l5 12v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-8zm2.5 4L7 17.5h5.5a3.5 3.5 0 0 0 7 0H25L21.5 9z"/>',
  message: '<path d="M7 5h18a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H15l-7 6v-6H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z"/>',
  bond: `<path d="${HEART}"/>`, discover: '<path fill-rule="evenodd" d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26zm6.5 6.5-4 9-9 4 4-9z"/>',
  insights: '<rect x="4" y="17" width="6" height="11" rx="2"/><rect x="13" y="10" width="6" height="18" rx="2"/><rect x="22" y="4" width="6" height="24" rx="2"/>',
  pinned: '<path d="M11 3h10l-1.5 9 5.5 6H7l5.5-6z"/>' + stroke('M16 18v10'),
  theme: '<path fill-rule="evenodd" d="M16 3a13 13 0 0 0 0 26c2.5 0 3-2 2-3.5-1.2-2 0-4 2.5-4H24c3 0 5-2 5-5.5C29 8.5 23 3 16 3zM9 13a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm5-5.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 1a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
  motion: stroke('M3 12c4-6 8-6 13 0s9 6 13 0M3 22c4-6 8-6 13 0s9 6 13 0'), cash_breakdown: stroke('M5 9h22M5 16h15M5 23h9'),
};

const uri = (body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>`)}")`;
const at = (name: string) => `.e2.e2 .icon[data-sprite$=":${name}"]`;

function smoothIconsCss(): string {
  const colour = Object.entries(COLOUR).map(([k, v]) => `${at(k)}{background:${uri(v)} center/contain no-repeat !important}`);
  const glyph = Object.entries(GLYPH).map(([k, v]) => `${at(k)}{background:currentColor !important;-webkit-mask:${uri(v)} center/contain no-repeat;mask:${uri(v)} center/contain no-repeat}`);
  return [...colour, ...glyph].join('\n');
}

/** Adds the icons to the page once (main.tsx). */
export function installSmoothIcons(): void {
  const sheet = document.createElement('style');
  sheet.textContent = smoothIconsCss();
  document.head.append(sheet);
}
