// The arch of the terrace (Dec 8, 2026, home-screen step 4 toward the picture ChatGPT drew; vector only).
// Rewrites the terrace's front art as it is mounted, like js/valley.js and js/wood.js: the arch's single
// gold line becomes a carved frame, a band of dark wood between two gold lines, with a soft shadow on the
// wall beyond it. Coordinates are the scene's 390×844.

const C = {
  day: {
    frame: '#5E1A10', gold: '#D9A04A', goldLit: '#F2C46E', shade: '#3A0E08',
  },
  night: {
    frame: '#3A100A', gold: '#A8783A', goldLit: '#C99A4A', shade: '#1E0604',
  },
};

const ARCH = 'M62 604 V296 C62 254 88 234 118 232 C136 210 164 200 195 200 C226 200 254 210 272 232 C302 234 328 254 328 296 V604';
const WALL = 'M0 186 H390 V604 H0Z M62 604 V296 C62 254 88 234 118 232 C136 210 164 200 195 200 C226 200 254 210 272 232 C302 234 328 254 328 296 V604Z';

function frame(k, c) {
  return `<defs><clipPath id="${k}Wall"><path fill-rule="evenodd" clip-rule="evenodd" d="${WALL}"/></clipPath></defs>
    <g clip-path="url(#${k}Wall)">
      <path d="${ARCH}" fill="none" stroke="${c.shade}" stroke-width="24" opacity="0.35"/>
      <path d="${ARCH}" fill="none" stroke="${c.gold}" stroke-width="18.4"/>
      <path d="${ARCH}" fill="none" stroke="${c.frame}" stroke-width="15.4"/>
    </g>
    <path d="${ARCH}" fill="none" stroke="${c.gold}" stroke-width="3"/>
    <path d="${ARCH}" fill="none" stroke="${c.goldLit}" stroke-width="0.8" opacity="0.8"/>`;
}

/** The terrace's front art with the arch's dark carved band between gold lines. `night` picks the colours.
 *  (Lobes and beads on the arch, a lattice in the round windows, gold frames and diamonds on the side
 *  panels and a lacquer sheen on the walls were tried and taken out: "the diamonds look Aztec", the
 *  user's call; only the band and its gold lines stayed.) */
export function wallsFront(svg, night) {
  const k = night ? 'an' : 'ad', c = night ? C.night : C.day;
  return svg.replace(/<path d="M62 604 V296 C62 254 88 234 118 232 C136 210 164 200 195 200 C226 200 254 210 272 232 C302 234 328 254 328 296 V604" fill="none" stroke="#[0-9A-F]+" stroke-width="3" \/>/, frame(k, c));
}
