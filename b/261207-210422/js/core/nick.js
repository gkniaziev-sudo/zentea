// The player's nickname: allowed characters, length, and a filter for swearing and slurs in
// Russian and English. It reads through look-alike letters (x/х, 0/о, 3/з), digits for letters,
// doubled letters and separators ("х.у.й", "fuuuck"). Shown only on the player's own profile for
// now; the same check runs before a leaderboard ever shows a name.

export const NICK_MIN = 2;
export const NICK_MAX = 20;
const ALLOWED = /^[A-Za-zА-Яа-яЁё0-9 _.'\-]+$/;

// Roots that are bad anywhere in a name, even with separators in between (compared with doubled
// letters collapsed, so "pussy" is "pusy").
const RU_ANY = ['хуй', 'хуе', 'хуё', 'хуя', 'хуи', 'хуль', 'пизд', 'пезд', 'блят', 'бляд', 'сука', 'суки', 'сучк', 'сучар', 'мудак', 'мудил', 'мудач',
  'залуп', 'гандон', 'гондон', 'шлюх', 'дроч', 'пидор', 'пидар', 'пидр', 'педик', 'жоп', 'говн', 'мраз', 'шалав', 'ниггер', 'нигер', 'нигга',
  'чурк', 'ебл', 'ёбл', 'уеб', 'уёб', 'выеб', 'заеб', 'поеб', 'наеб', 'отъеб', 'разъеб', 'съеб', 'доеб', 'долбоеб', 'ебат', 'ебан', 'ебал', 'ебуч', 'ебун', 'ебар'];
const EN_ANY = ['fuck', 'fck', 'phuck', 'shit', 'bitch', 'cunt', 'pussy', 'whore', 'slut', 'nigg', 'niga', 'faggot', 'retard', 'asshole', 'bastard',
  'porn', 'penis', 'vagina', 'hitler', 'twat', 'wank', 'dildo', 'motherf', 'jerkoff', 'blowjob', 'handjob', 'cocksuck',
  // Russian typed in Latin letters
  'xuy', 'xuj', 'xui', 'huy', 'huj', 'pizd', 'pezd', 'blyat', 'blyad', 'suka', 'cyka', 'ebat', 'eban', 'ebal', 'pidor', 'pidar', 'zhop', 'mudak', 'gandon', 'gondon', 'droch', 'shluh'];
// Words that are bad only as a whole word (they hide inside harmless ones: "peacock", "grape").
const WORDS = ['хер', 'хрен', 'жид', 'хач', 'ебу', 'еби', 'ёб', 'еба', 'dick', 'cock', 'fag', 'rape', 'cum', 'tits', 'tit', 'anal', 'sex', 'sexy', 'spic', 'boob', 'boobs', 'ass', 'nigger', 'nazi', 'kike', 'fuk'];

const TO_RU = { a: 'а', e: 'е', o: 'о', p: 'р', c: 'с', y: 'у', x: 'х', k: 'к', m: 'м', t: 'т', h: 'н', b: 'в', u: 'и', n: 'п', '3': 'з', '0': 'о', '6': 'б', '@': 'а', '4': 'ч', 'ё': 'е', z: 'з', d: 'д', i: 'и', l: 'л', g: 'г', f: 'ф', v: 'в', s: 'с', r: 'р', j: 'й', w: 'ш' };
const TO_EN = { а: 'a', е: 'e', ё: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', к: 'k', м: 'm', т: 't', н: 'h', в: 'b', и: 'u', '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '$': 's', '@': 'a', '!': 'i', '7': 't', '|': 'i' };

const collapse = (w) => w.replace(/(.)\1+/g, '$1');
const map = (w, table) => [...w].map((ch) => table[ch] ?? ch).join('');
const lettersOnly = (w) => w.replace(/[^a-zа-я]/g, '');
const RU_ANY_C = RU_ANY.map((r) => collapse(r.replace(/ё/g, 'е')));
const EN_ANY_C = EN_ANY.map(collapse);
const WORDS_C = new Set(WORDS.flatMap((w) => [collapse(w.replace(/ё/g, 'е')), w.replace(/ё/g, 'е')]));

/** True when the name has a swear word or slur in it, however it's spelled. */
export function isRude(name) {
  const low = String(name).toLowerCase().replace(/ё/g, 'е');
  const ru = collapse(lettersOnly(map(low, TO_RU)));
  const en = collapse(lettersOnly(map(low, TO_EN)));
  if (RU_ANY_C.some((r) => ru.includes(r)) || EN_ANY_C.some((r) => en.includes(r))) return true;
  const words = low.split(/[^a-zа-я0-9@$!|]+/).filter(Boolean);
  return words.some((w) => {
    const r = lettersOnly(map(w, TO_RU)), e = lettersOnly(map(w, TO_EN));
    return WORDS_C.has(r) || WORDS_C.has(e) || WORDS_C.has(collapse(r)) || WORDS_C.has(collapse(e));
  });
}

/** Trims and tidies a typed name: one space between words. */
export const tidyNick = (name) => String(name || '').replace(/\s+/g, ' ').trim();

/** Why a name can't be used, or null when it's fine: 'short', 'long', 'chars' or 'rude'. */
export function nickProblem(name) {
  const n = tidyNick(name);
  if (n.length < NICK_MIN) return 'short';
  if (n.length > NICK_MAX) return 'long';
  if (!ALLOWED.test(n) || !/[A-Za-zА-Яа-яЁё]/.test(n)) return 'chars';
  if (isRude(n)) return 'rude';
  return null;
}
