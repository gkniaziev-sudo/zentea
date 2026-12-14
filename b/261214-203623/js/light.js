// Light on the scene (Dec 8, 2026, the first step toward the home screen ChatGPT drew, the user's call:
// vector only, no painted backgrounds). Three thin layers over the place's art, each with its own blend:
// soft shadows (multiply) under the things on the deck, warm light (screen) on the floor below the
// things, and warm light (screen) over everything for the lamps' glow. By day the low sun shines in
// through the arch: a soft warm pool falls on the deck toward you (streaks of light were tried and taken
// out, the user wasn't sure of them), the lanterns glow on
// the red walls, Bun is backlit a little. At night there is no sun, only the lanterns, brighter.
// Coordinates are the scene's 390×844. The temple terrace and Hong Kong so far.

const f = (v) => +v.toFixed(1);

/** Soft shadows on the deck under what stands there, a little long toward you (the light is behind). */
function shadows() {
  const blob = (cx, cy, rx, ry, o, id) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`;
  return `<defs>
      <radialGradient id="lsShade"><stop offset="0" stop-color="#5A2A14" stop-opacity="0.9"/><stop offset="0.6" stop-color="#7A3A1C" stop-opacity="0.45"/><stop offset="1" stop-color="#9A5030" stop-opacity="0"/></radialGradient>
      <linearGradient id="lsWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A3020" stop-opacity="0"/><stop offset="1" stop-color="#5A2014" stop-opacity="0.55"/></linearGradient>
      <radialGradient id="lsFloor" cx="200" cy="640" r="260" gradientUnits="userSpaceOnUse"><stop offset="0.35" stop-color="#7A3A1C" stop-opacity="0"/><stop offset="1" stop-color="#4A200E" stop-opacity="0.5"/></radialGradient>
      <linearGradient id="lsDeckFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A3418" stop-opacity="0.55"/><stop offset="1" stop-color="#6A3418" stop-opacity="0"/></linearGradient>
    </defs>
    <g class="scene day">
      <path d="M0 470 H58 V598 H0Z M332 470 H390 V598 H332Z" fill="url(#lsWall)"/>
      <rect x="0" y="596" width="390" height="248" fill="url(#lsFloor)"/>
      <rect x="0" y="596" width="390" height="22" fill="url(#lsDeckFar)"/>
      ${blob(66, 630, 60, 8, 0.8, 'lsShade')}
      ${blob(322, 644, 54, 9, 0.75, 'lsShade')}
      ${blob(195, 740, 118, 9, 0.6, 'lsShade')}
    </g>
    <g class="scene night">
      <path d="M0 470 H58 V598 H0Z M332 470 H390 V598 H332Z" fill="url(#lsWall)" opacity="0.6"/>
      ${blob(64, 632, 62, 9, 0.7, 'lsShade')}
      ${blob(318, 648, 58, 11, 0.6, 'lsShade')}
      ${blob(195, 740, 118, 9, 0.5, 'lsShade')}
    </g>`;
}

/** The low sun through the arch: a warm pool on the deck reaching toward you, with soft streaks. */
function floorLight() {
  // The pool's edges follow the arch's opening (x 70…322 at the railing), spreading and drifting a
  // little left as it comes forward, since the sun stands right of the middle.
  const streak = (x0, w0, x1, w1, o) => `<path d="M${x0} 598 L${x0 + w0} 598 L${x1 + w1} 844 L${x1} 844Z" fill="url(#lfStreak)" opacity="${o}"/>`;
  return `<defs>
      <linearGradient id="lfPool" x1="0" y1="598" x2="0" y2="844" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#E8892E" stop-opacity="0.5"/><stop offset="0.5" stop-color="#D8782A" stop-opacity="0.22"/><stop offset="1" stop-color="#D8782A" stop-opacity="0"/></linearGradient>
      <linearGradient id="lfStreak" x1="0" y1="598" x2="0" y2="844" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FFB45A" stop-opacity="0.6"/><stop offset="0.65" stop-color="#F09A40" stop-opacity="0.22"/><stop offset="1" stop-color="#F09A40" stop-opacity="0"/></linearGradient>
      <radialGradient id="lfBack" cx="195" cy="520" r="120" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FFD08A" stop-opacity="0.5"/><stop offset="0.55" stop-color="#FFB466" stop-opacity="0.18"/><stop offset="1" stop-color="#FFB466" stop-opacity="0"/></radialGradient>
      <filter id="lfSoft" filterUnits="userSpaceOnUse" x="-120" y="520" width="630" height="400"><feGaussianBlur stdDeviation="16"/></filter>
    </defs>
    <g class="scene day">
      <ellipse cx="195" cy="520" rx="150" ry="120" fill="url(#lfBack)"/>
      <g filter="url(#lfSoft)">
        <path d="M44 590 H346 L430 844 H-60Z" fill="url(#lfPool)"/>
      </g>
    </g>`;
}

/** The lanterns' glow on the walls and in the air, over everything; brighter at night. */
function lampGlow(xs = [104, 286], y = 270) {
  const glow = (x, id, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
  return `<defs>
      <radialGradient id="lgDay"><stop offset="0" stop-color="#FFB870" stop-opacity="0.55"/><stop offset="0.35" stop-color="#FF8A4A" stop-opacity="0.22"/><stop offset="1" stop-color="#FF7A3A" stop-opacity="0"/></radialGradient>
      <radialGradient id="lgNight"><stop offset="0" stop-color="#FFC27A" stop-opacity="0.8"/><stop offset="0.35" stop-color="#FF9A50" stop-opacity="0.35"/><stop offset="1" stop-color="#FF8A40" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="scene day">${xs.map((x) => glow(x, 'lgDay', 78)).join('')}</g>
    <g class="scene night">${xs.map((x) => glow(x, 'lgNight', 96)).join('')}</g>`;
}

// ---------------------------------------------------------------- Hong Kong (Dec 9, 2026)
// The pavilion on the Peak at dusk: grey-violet stone flags, the harbour's sky behind, the two lanterns at the
// pavilion's corners (shifted 34 out and 8 up from the terrace's). No sun here: the light from behind is the
// dusk sky and the city's glow, pink and violet, lying as a sheen on the polished stone; the shadows are cool.

function hkShadows() {
  const blob = (cx, cy, rx, ry, o) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#hsShade)" opacity="${o}"/>`;
  const set = (k) => `
      <rect x="0" y="588" width="390" height="256" fill="url(#hsFloor)" opacity="${k}"/>
      <rect x="0" y="588" width="390" height="20" fill="url(#hsRail)" opacity="${k}"/>
      ${blob(22, 590, 40, 7, 0.75 * k)}${blob(368, 590, 40, 7, 0.75 * k)}
      ${blob(68, 634, 62, 8, 0.8 * k)}
      ${blob(324, 640, 58, 9, 0.75 * k)}
      ${blob(195, 742, 122, 10, 0.6 * k)}`;
  return `<defs>
      <radialGradient id="hsShade"><stop offset="0" stop-color="#2E2440" stop-opacity="0.85"/><stop offset="0.6" stop-color="#4A3E60" stop-opacity="0.4"/><stop offset="1" stop-color="#6A5E80" stop-opacity="0"/></radialGradient>
      <radialGradient id="hsFloor" cx="195" cy="650" r="250" gradientUnits="userSpaceOnUse"><stop offset="0.4" stop-color="#4A4060" stop-opacity="0"/><stop offset="1" stop-color="#2E2844" stop-opacity="0.55"/></radialGradient>
      <linearGradient id="hsRail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3050" stop-opacity="0.6"/><stop offset="1" stop-color="#3A3050" stop-opacity="0"/></linearGradient>
    </defs>
    <g class="scene day">${set(1)}</g>
    <g class="scene night">${set(0.85)}</g>`;
}

/** The dusk sky and the city's lights as a sheen on the stone, strongest just in front of the railing. */
function hkFloorLight() {
  return `<defs>
      <linearGradient id="hfSheen" x1="0" y1="588" x2="0" y2="844" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#E07AB8" stop-opacity="0.42"/><stop offset="0.45" stop-color="#9A6AD0" stop-opacity="0.16"/><stop offset="1" stop-color="#9A6AD0" stop-opacity="0"/></linearGradient>
      <linearGradient id="hfSheenN" x1="0" y1="588" x2="0" y2="844" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#6A7AE0" stop-opacity="0.3"/><stop offset="0.45" stop-color="#5A5AC0" stop-opacity="0.1"/><stop offset="1" stop-color="#5A5AC0" stop-opacity="0"/></linearGradient>
      <radialGradient id="hfBack" cx="195" cy="530" r="130" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FF9AD0" stop-opacity="0.32"/><stop offset="0.55" stop-color="#C080E0" stop-opacity="0.12"/><stop offset="1" stop-color="#C080E0" stop-opacity="0"/></radialGradient>
      <filter id="hfSoft" filterUnits="userSpaceOnUse" x="-120" y="520" width="630" height="400"><feGaussianBlur stdDeviation="14"/></filter>
    </defs>
    <g class="scene day">
      <ellipse cx="195" cy="530" rx="160" ry="120" fill="url(#hfBack)"/>
      <g filter="url(#hfSoft)"><path d="M30 588 H360 L420 844 H-30Z" fill="url(#hfSheen)"/></g>
    </g>
    <g class="scene night">
      <g filter="url(#hfSoft)"><path d="M30 588 H360 L420 844 H-30Z" fill="url(#hfSheenN)"/></g>
    </g>`;
}

const svg = (cls, body) => `<svg class="layer ${cls}" viewBox="0 0 390 844" aria-hidden="true">${body}</svg>`;

/** The three layers' markup for a place: { under: shadows and floor light, over: the lamps' glow }. */
export function sceneLight(id) {
  if (id === 'hongKong') return { under: svg('light-shade', hkShadows()) + svg('light-floor', hkFloorLight()), over: svg('light-lamps', lampGlow([70, 320], 262)) };
  if (id !== 'terrace') return { under: '', over: '' };
  return { under: svg('light-shade', shadows()) + svg('light-floor', floorLight()), over: svg('light-lamps', lampGlow()) };
}
