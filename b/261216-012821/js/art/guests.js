// The guests who come for tea (js/core/guests.js), drawn for the web version (Dec 2026, the user's call:
// "bigger and alive: a frog like a real one, with legs, not just a head and eyes; a fatter, cuter panda").
// The design's pets were tiny heads; these are whole animals sitting on the guest cushion, in Bun's
// manner: soft fills lit from the upper left, a thin warm outline, white highlight strokes.
// Each is drawn in a 100×100 box with its feet on y 98, centred on x 50.

const OUT = 'stroke-linejoin="round" stroke-linecap="round"';

// ------------------------------------------------------------------ panda: plump, sitting, holding a bamboo sprig
const PANDA = `
<defs>
  <radialGradient id="guFurP" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.65" stop-color="#F6F1E8"/><stop offset="1" stop-color="#DCD2C4"/></radialGradient>
  <radialGradient id="guBlackP" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#4A403C"/><stop offset="1" stop-color="#211B19"/></radialGradient>
</defs>
<circle cx="25" cy="16" r="10" fill="url(#guBlackP)"/><circle cx="75" cy="16" r="10" fill="url(#guBlackP)"/>
<circle cx="26" cy="17" r="4.8" fill="#5A4E49"/><circle cx="74" cy="17" r="4.8" fill="#5A4E49"/>
<path d="M50 38 C76 38 88 56 88 72 C88 90 72 97 50 97 C28 97 12 90 12 72 C12 56 24 38 50 38Z" fill="url(#guFurP)" stroke="#9A9086" stroke-width="1.3"/>
<ellipse cx="50" cy="76" rx="21" ry="17" fill="#FFFDF9" opacity="0.85"/>
<path d="M18 70 C6 76 6 94 22 98 C33 100 42 96 41 89 C40 80 31 70 18 70Z" fill="url(#guBlackP)"/>
<path d="M82 70 C94 76 94 94 78 98 C67 100 58 96 59 89 C60 80 69 70 82 70Z" fill="url(#guBlackP)"/>
<ellipse cx="24" cy="89" rx="7.5" ry="6" fill="#6E5F58" transform="rotate(-18 24 89)"/>
<ellipse cx="76" cy="89" rx="7.5" ry="6" fill="#6E5F58" transform="rotate(18 76 89)"/>
<circle cx="17.5" cy="81.5" r="2" fill="#6E5F58"/><circle cx="21.5" cy="79" r="2" fill="#6E5F58"/><circle cx="26" cy="78.6" r="2" fill="#6E5F58"/>
<circle cx="82.5" cy="81.5" r="2" fill="#6E5F58"/><circle cx="78.5" cy="79" r="2" fill="#6E5F58"/><circle cx="74" cy="78.6" r="2" fill="#6E5F58"/>
<path d="M62 86 L90 28" stroke="#6F9A44" stroke-width="4.2" ${OUT}/><path d="M62 86 L90 28" stroke="#B9D47E" stroke-width="1.2" ${OUT} opacity="0.8"/>
<path d="M68.6 72.4 l3.6 1.6 M75 59 l3.6 1.6 M81.4 45.8 l3.6 1.6" stroke="#4E7A30" stroke-width="1.2" ${OUT}/>
<path d="M14 50 C8 60 12 74 24 78 C33 81 40 77 39 70 C38 62 31 55 24 48Z" fill="url(#guBlackP)"/>
<path d="M84 50 C92 58 89 70 79 72 C71 74 64 71 65 65 C66 59 70 54 76 48Z" fill="url(#guBlackP)"/>
<path d="M67 63 q2 -3 5 -3 M66.5 67 q2.4 -2.6 5.6 -2.4" stroke="#5A4E49" stroke-width="1" fill="none" ${OUT}/>
<path d="M19 56 q-3 8 2 14" stroke="#6A5E58" stroke-width="1.4" fill="none" ${OUT} opacity="0.8"/>
<ellipse cx="50" cy="32" rx="29" ry="24" fill="url(#guFurP)" stroke="#9A9086" stroke-width="1.3"/>
<path d="M45 9.5 q3 -4 5 -1 q2 -3 5 1" fill="none" stroke="#9A9086" stroke-width="1.1" ${OUT}/>
<ellipse cx="37.5" cy="33" rx="7.2" ry="9.6" fill="url(#guBlackP)" transform="rotate(28 37.5 33)"/>
<ellipse cx="62.5" cy="33" rx="7.2" ry="9.6" fill="url(#guBlackP)" transform="rotate(-28 62.5 33)"/>
<g class="visitor-eyes"><circle cx="38.5" cy="32" r="3.6" fill="#120E0C"/><circle cx="61.5" cy="32" r="3.6" fill="#120E0C"/>
<circle cx="39.8" cy="30.6" r="1.4" fill="#FFFFFF"/><circle cx="62.8" cy="30.6" r="1.4" fill="#FFFFFF"/>
<circle cx="37.4" cy="33.6" r="0.6" fill="#FFFFFF"/><circle cx="60.4" cy="33.6" r="0.6" fill="#FFFFFF"/>
</g><ellipse cx="50" cy="44" rx="9.5" ry="6.8" fill="#FFFFFF"/>
<path d="M46.2 40.6 q3.8 -1.6 7.6 0 q-0.6 3.2 -3.8 4 q-3.2 -0.8 -3.8 -4z" fill="#2B2420"/>
<path d="M50 44.6 v1.8 M50 46.4 q-2.4 2.2 -4.6 0.4 M50 46.4 q2.4 2.2 4.6 0.4" fill="none" stroke="#2B2420" stroke-width="1.1" ${OUT}/>
<ellipse cx="30" cy="43" rx="4.4" ry="2.6" fill="#F0A096" opacity="0.55"/><ellipse cx="70" cy="43" rx="4.4" ry="2.6" fill="#F0A096" opacity="0.55"/>
<path d="M28 20 C32 14 39 11 45 10.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" ${OUT} opacity="0.8"/>
<g fill="#7DB063" stroke="#4E7E3E" stroke-width="0.9" ${OUT}><path d="M88 33 q7 -9 12 -8 q-4 8 -12 8z"/><path d="M86 37 q-9 -1 -13 -8 q8 -1 13 8z"/><path d="M89.5 30 q-2 -8 2 -13 q3 7 -2 13z"/></g>
<path d="M89 32 q5 -4 9 -6 M85 36 q-5 -2 -9 -5" stroke="#B9D47E" stroke-width="0.7" fill="none" opacity="0.8"/>`;

// ------------------------------------------------------------------ frog: a little green frog sitting up, as frogs sit
const FROG = `
<defs>
  <radialGradient id="guSkinF" cx="0.35" cy="0.25" r="0.85"><stop offset="0" stop-color="#A6D28A"/><stop offset="0.6" stop-color="#6FA866"/><stop offset="1" stop-color="#3F7A4E"/></radialGradient>
  <radialGradient id="guEyeF" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#FBE9A8"/><stop offset="1" stop-color="#D8AE58"/></radialGradient>
  <linearGradient id="guBellyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F1D2"/><stop offset="1" stop-color="#D9D6A6"/></linearGradient>
</defs>
<path d="M30 70 C14 62 2 72 4 84 C6 94 20 96 32 92 Z" fill="url(#guSkinF)" stroke="#2F5E48" stroke-width="1.3"/>
<path d="M70 70 C86 62 98 72 96 84 C94 94 80 96 68 92 Z" fill="url(#guSkinF)" stroke="#2F5E48" stroke-width="1.3"/>
<path d="M10 79 q6 -7 14 -6 M90 79 q-6 -7 -14 -6" fill="none" stroke="#CFE6A8" stroke-width="1.4" ${OUT} opacity="0.7"/>
<ellipse cx="14" cy="80" rx="3.2" ry="2.2" fill="#3F6E4A" opacity="0.7"/><ellipse cx="22" cy="87" rx="2.4" ry="1.7" fill="#3F6E4A" opacity="0.7"/>
<ellipse cx="86" cy="80" rx="3.2" ry="2.2" fill="#3F6E4A" opacity="0.7"/><ellipse cx="78" cy="87" rx="2.4" ry="1.7" fill="#3F6E4A" opacity="0.7"/>
<path d="M22 92 C14 93 6 95 2 97 M24 94 C18 96 12 98 9 99 M27 95 C24 97 20 99 18 99.5" fill="none" stroke="#5E9A5C" stroke-width="3.2" ${OUT}/>
<path d="M78 92 C86 93 94 95 98 97 M76 94 C82 96 88 98 91 99 M73 95 C76 97 80 99 82 99.5" fill="none" stroke="#5E9A5C" stroke-width="3.2" ${OUT}/>
<circle cx="2.2" cy="97" r="2" fill="#8CC07A"/><circle cx="9" cy="99" r="2" fill="#8CC07A"/><circle cx="18" cy="99.4" r="2" fill="#8CC07A"/>
<circle cx="97.8" cy="97" r="2" fill="#8CC07A"/><circle cx="91" cy="99" r="2" fill="#8CC07A"/><circle cx="82" cy="99.4" r="2" fill="#8CC07A"/>
<path d="M50 44 C70 44 78 60 77 76 C76 90 66 97 50 97 C34 97 24 90 23 76 C22 60 30 44 50 44Z" fill="url(#guSkinF)" stroke="#2F5E48" stroke-width="1.3"/>
<path d="M50 56 C62 56 67 68 66 80 C65 90 58 95 50 95 C42 95 35 90 34 80 C33 68 38 56 50 56Z" fill="url(#guBellyF)"/>
<path d="M40 76 q10 3 20 0 M41 84 q9 2.6 18 0" fill="none" stroke="#C9C38E" stroke-width="0.9" ${OUT} opacity="0.8"/>
<path d="M36 60 C28 66 25 76 30 92" fill="none" stroke="#2F5E48" stroke-width="9" ${OUT}/>
<path d="M36 60 C28 66 25 76 30 92" fill="none" stroke="#78B06C" stroke-width="6.6" ${OUT}/>
<path d="M64 60 C72 66 75 76 70 92" fill="none" stroke="#2F5E48" stroke-width="9" ${OUT}/>
<path d="M64 60 C72 66 75 76 70 92" fill="none" stroke="#78B06C" stroke-width="6.6" ${OUT}/>
<path d="M33 64 C29 68 27.6 74 28.4 80 M67 64 C71 68 72.4 74 71.6 80" fill="none" stroke="#B5DB98" stroke-width="1.4" ${OUT} opacity="0.7"/>
<path d="M30 93 L22.5 96 M30 93 L26.5 99 M30 93 L32 99.6 M30 93 L37.5 98" stroke="#2F5E48" stroke-width="3.4" ${OUT}/>
<path d="M70 93 L77.5 96 M70 93 L73.5 99 M70 93 L68 99.6 M70 93 L62.5 98" stroke="#2F5E48" stroke-width="3.4" ${OUT}/>
<path d="M30 93 L22.5 96 M30 93 L26.5 99 M30 93 L32 99.6 M30 93 L37.5 98" stroke="#78B06C" stroke-width="2" ${OUT}/>
<path d="M70 93 L77.5 96 M70 93 L73.5 99 M70 93 L68 99.6 M70 93 L62.5 98" stroke="#78B06C" stroke-width="2" ${OUT}/>
<g fill="#9DCC86" stroke="#2F5E48" stroke-width="0.6"><circle cx="22.5" cy="96" r="1.8"/><circle cx="26.5" cy="99" r="1.8"/><circle cx="32" cy="99.6" r="1.8"/><circle cx="37.5" cy="98" r="1.8"/>
<circle cx="77.5" cy="96" r="1.8"/><circle cx="73.5" cy="99" r="1.8"/><circle cx="68" cy="99.6" r="1.8"/><circle cx="62.5" cy="98" r="1.8"/></g>
<ellipse cx="50" cy="42" rx="33" ry="19" fill="url(#guSkinF)" stroke="#2F5E48" stroke-width="1.3"/>
<path d="M24 50 C34 60 66 60 76 50 C70 58 60 61 50 61 C40 61 30 58 24 50Z" fill="url(#guBellyF)"/>
<circle cx="31" cy="27" r="12" fill="url(#guSkinF)" stroke="#2F5E48" stroke-width="1.3"/>
<circle cx="69" cy="27" r="12" fill="url(#guSkinF)" stroke="#2F5E48" stroke-width="1.3"/>
<g class="visitor-eyes"><circle cx="31" cy="27.5" r="8.4" fill="url(#guEyeF)" stroke="#6E4E22" stroke-width="0.8"/>
<circle cx="69" cy="27.5" r="8.4" fill="url(#guEyeF)" stroke="#6E4E22" stroke-width="0.8"/>
<circle cx="32" cy="28.4" r="6.2" fill="#1A1412"/><circle cx="68" cy="28.4" r="6.2" fill="#1A1412"/>
<circle cx="34.4" cy="25.6" r="2.6" fill="#FFFFFF"/><circle cx="70.4" cy="25.6" r="2.6" fill="#FFFFFF"/>
<circle cx="29.6" cy="31" r="1.2" fill="#FFFFFF" opacity="0.9"/><circle cx="65.6" cy="31" r="1.2" fill="#FFFFFF" opacity="0.9"/>
</g><path d="M24 20.6 C26.6 17.4 30 16.4 33 16.8" fill="none" stroke="#D6EDB4" stroke-width="1.3" ${OUT} opacity="0.8"/>
<circle cx="45.5" cy="40" r="1.1" fill="#2F5E48"/><circle cx="54.5" cy="40" r="1.1" fill="#2F5E48"/>
<path d="M38 48Q50 64 62 48Q50 55 38 48Z" fill="#a15142"/><path d="M38 48 C44 53.5 56 53.5 62 48" fill="none" stroke="#2F5E48" stroke-width="1.6" ${OUT}/>
<path d="M38 48 q-1.6 -0.6 -2.2 -2 M62 48 q1.6 -0.6 2.2 -2" fill="none" stroke="#2F5E48" stroke-width="1.3" ${OUT}/>
<ellipse cx="27.5" cy="44.5" rx="4.6" ry="2.6" fill="#F49A8E" opacity="0.6"/><ellipse cx="72.5" cy="44.5" rx="4.6" ry="2.6" fill="#F49A8E" opacity="0.6"/>
<ellipse cx="44" cy="31" rx="2.6" ry="1.6" fill="#3F6E4A" opacity="0.55"/><ellipse cx="57" cy="33.5" rx="2" ry="1.3" fill="#3F6E4A" opacity="0.55"/>
<ellipse cx="38" cy="36" rx="2.2" ry="1.4" fill="#3F6E4A" opacity="0.5"/><ellipse cx="63" cy="38" rx="2.6" ry="1.5" fill="#3F6E4A" opacity="0.5"/>
<path d="M40 25.6 q10 -3 20 0" fill="none" stroke="#D6EDB4" stroke-width="1.6" ${OUT} opacity="0.6"/>`;

// ------------------------------------------------------------------ bluebird: round and fluffy, perched three-quarter, facing right
const BIRD = `
<defs>
  <radialGradient id="guBlueB" cx="0.35" cy="0.28" r="0.85"><stop offset="0" stop-color="#9CC7F0"/><stop offset="0.55" stop-color="#5C93D6"/><stop offset="1" stop-color="#3A65AA"/></radialGradient>
  <linearGradient id="guWingB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4C7FC6"/><stop offset="1" stop-color="#2D5596"/></linearGradient>
  <radialGradient id="guBreastB" cx="0.6" cy="0.35" r="0.75"><stop offset="0" stop-color="#F6B275"/><stop offset="1" stop-color="#D9773E"/></radialGradient>
  <clipPath id="guBodyClipB"><path d="M48 34 C72 34 84 52 82 70 C80 86 66 92 50 92 C30 92 18 82 18 66 C18 48 30 34 48 34Z"/></clipPath>
</defs>
<path d="M28 70 L4 82 L7 87 L10 85 L12 90 L16 87 L18 91 L34 78Z" fill="url(#guWingB)" stroke="#264A84" stroke-width="1.1" ${OUT}/>
<path d="M10 85 L24 77 M16 87 L27 79" stroke="#7FA9E0" stroke-width="0.9" ${OUT} opacity="0.7"/>
<path d="M46 90 L44 97 M44 97 l-4 1.6 M44 97 l1 2.4 M44 97 l4 1" stroke="#7A5648" stroke-width="2" ${OUT}/>
<path d="M58 90 L57 97 M57 97 l-4 1.6 M57 97 l1 2.4 M57 97 l4 1" stroke="#7A5648" stroke-width="2" ${OUT}/>
<path d="M48 34 C72 34 84 52 82 70 C80 86 66 92 50 92 C30 92 18 82 18 66 C18 48 30 34 48 34Z" fill="url(#guBlueB)" stroke="#2D5596" stroke-width="1.3"/>
<g clip-path="url(#guBodyClipB)">
  <path d="M60 40 C78 42 88 58 84 74 C80 88 66 94 52 92 C64 80 68 58 60 40Z" fill="url(#guBreastB)"/>
  <ellipse cx="60" cy="88" rx="17" ry="8" fill="#F7F2EA"/>
  <path d="M66 54 q4 2 6 0 M64 62 q4 2 7 0 M63 70 q4 2 7 0 M64 78 q3 1.6 6 0" fill="none" stroke="#C9672F" stroke-width="0.9" ${OUT} opacity="0.55"/>
</g>
<g class="visitor-wing"><path d="M58 54 C52 46 36 48 28 58 C22 66 16 76 10 84 C20 84 30 83 40 80 C52 76 60 66 58 54Z" fill="url(#guWingB)" stroke="#264A84" stroke-width="1.1" ${OUT}/>
<path d="M14 83 C22 76 30 72 38 71 M19 83.4 C27 78 35 75 43 74.6 M25 82.6 C32 79 40 77.6 48 77" fill="none" stroke="#1F3F72" stroke-width="1" ${OUT} opacity="0.75"/>
<path d="M57 56 C52 50 40 51 33 58 C38 60 44 62 50 66 C55 64 58 60 57 56Z" fill="#7FAEE6" opacity="0.9"/>
<path d="M35 58.6 q2.6 2.6 5.4 0.6 q2.6 3 5.6 1.4 q2.4 3 5.4 2.2" fill="none" stroke="#3E6CB2" stroke-width="0.9" ${OUT} opacity="0.8"/>
<path d="M30 62 C34 56 42 52 50 52" fill="none" stroke="#BFDBF8" stroke-width="1.3" ${OUT} opacity="0.8"/>
</g><circle cx="62" cy="32" r="18" fill="url(#guBlueB)" stroke="#2D5596" stroke-width="1.3"/>
<path d="M66 40 C74 40 80 44 80 48 C74 50 66 48 62 46Z" fill="url(#guBreastB)" opacity="0.95"/>
<path d="M54 15 q2 -6 6 -5 q-1 3 1 5 q2 -4 6 -3" fill="url(#guBlueB)" stroke="#2D5596" stroke-width="1.1" ${OUT}/>
<path d="M79 31 L92 34.4 L79.4 38.6 Z" fill="#3A3330" stroke="#241E1C" stroke-width="0.8" ${OUT}/>
<path d="M79 31 L92 34.4 L79 35.2 Z" fill="#5A5048"/>
<g class="visitor-eyes"><circle cx="70.5" cy="29" r="4.2" fill="#120E0C"/>
<circle cx="72" cy="27.4" r="1.6" fill="#FFFFFF"/><circle cx="69.4" cy="30.6" r="0.6" fill="#FFFFFF"/>
</g><path d="M66 25 q4 -3 8 0" fill="none" stroke="#2D5596" stroke-width="1" ${OUT} opacity="0.6"/>
<ellipse cx="72" cy="38.6" rx="3.4" ry="1.8" fill="#F0A096" opacity="0.6"/>
<path d="M50 22 C53 17 58 15 62 15" fill="none" stroke="#FFFFFF" stroke-width="2" ${OUT} opacity="0.6"/>`;

export const GUEST_ART = { panda: PANDA, frog: FROG, bird: BIRD };
