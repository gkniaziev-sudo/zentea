// Bun's presents to guests (Dec 10, 2026, the user's pick: "pottery from the kiln"). A teapot or a tea bowl
// of the player's own can be given to the guest on the terrace, once a visit, before or after the tea. Each
// guest has a taste of their own in pottery, as in tea: the panda round, plump things in milk, ink and cocoa,
// with bamboo; the frog green and turquoise, waves, koi and lotuses; the bluebird slender things in sky blue,
// with plums, cranes and clouds. A present brings friendship like teas together do, more the better it
// suits (1 to 3), and the guest keeps it at home: it stands in their home on their card. The pot leaves the
// player's shelf (and the table, if it stood there).
import { kilnOf, isCup, breakPot } from './kiln.js';
import { friendLevel } from './game.js';

export const TASTES = {
  panda: {
    colours: ['milk', 'ink', 'cocoa', 'rose', 'clay'],
    shapes: ['round', 'squat', 'egg', 'panhu', 'drum', 'duoqiu'], cups: ['round', 'bowl', 'barrel'],
    decor: { stamps: ['bamboo', 'bun'], bands: [], textures: ['bamboo'], handles: ['bamboo'], knobs: ['panda', 'bun'] },
    taste: 'Pottery: round and plump, in milk, ink or cocoa. Best with bamboo.',
    say: [['Mmm… for me? I’ll keep my honey in it.', 'Mmm… thank you. It’s nice. A little thin for me.'],
      ['Mmm… round, like me. I like it.', 'Mmm… it fits in my paws. Thank you, Bun.'],
      ['Mmm… it’s perfect. I’ll hug it while I nap.', 'Mmm… plump and soft. Did you make it for me?']],
  },
  frog: {
    colours: ['teal', 'mint', 'leaf', 'sky'],
    shapes: ['lotus', 'gourd', 'xishi'], cups: ['lotus', 'bowl'],
    decor: { stamps: ['koi', 'wave', 'lotus', 'leaf'], bands: ['waves'], textures: ['waves'], handles: [], knobs: ['frog', 'koi'] },
    taste: 'Pottery: green or turquoise, with waves, koi or lotuses.',
    say: [['Ribbit! For my pond? Thank you!', 'Ribbit. Nice! A little dry for a frog.'],
      ['Ribbit! It looks like rain. I love it!', 'Ribbit! It’ll stand on my lily pad.'],
      ['Ribbit! Ribbit! It’s a whole pond!', 'Ribbit! Forecast: I’m happy all week!']],
  },
  bird: {
    colours: ['sky', 'cobalt', 'lilac', 'butter'],
    shapes: ['pear', 'tall', 'bell'], cups: ['tulip', 'bell', 'tall'],
    decor: { stamps: ['plum', 'crane', 'cloud', 'moon'], bands: ['flowers'], textures: [], handles: [], knobs: ['bird'] },
    taste: 'Pottery: slender and sky blue, with plums, cranes or clouds.',
    say: [['Tweet! For me? I’ll show the goat!', 'Tweet! Thank you! A bit heavy to fly with.'],
      ['Tweet! Blue like my sky! Thank you!', 'Tweet-tweet! The valley will hear of it!'],
      ['Tweet! It’s the prettiest thing in the mountains!', 'Tweet-tweet! I’ll tell every village!']],
  },
};
/** How many guests' presents stand at home on their card. */
export const HOME_MAX = 4;

/** What in a pot a guest likes: { colour, shape, decor }, each true or false. */
export function likes(id, pot) {
  const T = TASTES[id];
  if (!T || !pot) return { colour: false, shape: false, decor: false };
  const cols = Object.values(pot.colours || {}).concat((pot.stamps || []).map((x) => x.c), (pot.bands || []).map((x) => x.c), (pot.marks || []).map((x) => x.c));
  const D = T.decor, p = pot.parts || {};
  return {
    colour: cols.some((c) => T.colours.includes(c)),
    shape: (isCup(pot) ? T.cups : T.shapes).includes(pot.shape),
    decor: (pot.stamps || []).some((x) => D.stamps.includes(x.k)) || (pot.bands || []).some((x) => D.bands.includes(x.k))
      || D.textures.includes(pot.texture) || D.handles.includes(p.handle) || D.knobs.includes(p.knob),
  };
}
/** 0 polite, 1 likes it, 2 loves it. */
export function score(id, pot) {
  const l = likes(id, pot), n = (l.colour ? 1 : 0) + (l.shape ? 1 : 0) + (l.decor ? 1 : 0);
  return n >= 2 ? 2 : n;
}
/** Friendship a present brings, counted like teas together: 1, 2 or 3. */
export const WARMTH = [1, 2, 3];

const entry = (s, id) => { const b = (s.guestBook = s.guestBook || {}); return (b[id] = b[id] || { visits: 0, served: 0, teas: {}, gifts: 0 }); };
/** Presents the guest keeps at home, newest last. */
export const homeOf = (s, id) => s.guestBook?.[id]?.home || [];
/** Whether the guest on the terrace can be given something now: here, not given one this visit, a pot to give. */
export const canGive = (s, g) => !!g && !g.present && kilnOf(s).pots.length > 0;

/**
 * Gives the guest on the terrace a pot from the shelf. Returns { ok, score, warmth, level (friendship level
 * just reached, or 0), line } or { ok: false }.
 */
export function give(s, g, potId) {
  const k = kilnOf(s), pot = k.pots.find((p) => p.id === potId);
  if (!g || g.present || !pot) return { ok: false };
  const sc = score(g.id, pot), e = entry(s, g.id), before = friendLevel(s, g.id);
  breakPot(s, potId);
  e.warmth = (e.warmth || 0) + WARMTH[sc];
  e.presents = (e.presents || 0) + 1;
  e.home = [...(e.home || []), pot].slice(-HOME_MAX);
  g.present = potId;
  const after = friendLevel(s, g.id), say = TASTES[g.id].say[sc];
  return { ok: true, score: sc, warmth: WARMTH[sc], level: after > before ? after : 0, line: say[e.presents % say.length] };
}

/** The newest bowl Bun gave this guest, which stands beside them on the deck in place of the clay cup. */
export const bowlFor = (s, id) => homeOf(s, id).filter((p) => isCup(p)).pop() || null;
