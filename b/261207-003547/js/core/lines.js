// What Bun and the cat say. Bun is calm and warm; the cat is the shopkeeper, a little playful,
// never mean. In Russian: «ты», short, and never a gendered verb aimed at the player.

export const LINES = {
  hello: {
    en: ['Oh, you’re back. The kettle’s warm.', 'Good to see you. Tea?', 'The terrace missed you a little.', 'I kept your cushion warm.'],
    ru: ['О, вернулись. Чайник тёплый.', 'Рад видеть. Чаю?', 'Терраса немного скучала.', 'Подушку я тебе нагрел.'],
  },
  tapHint: { en: ['I want to float… Tap me!'], ru: ['Хочу летать… Коснись меня!'] },
  tired: { en: ['Enough. Let’s have tea instead.'], ru: ['Хватит. Давай лучше чаю.'] },
  brewHint: { en: ['Phew. Shall we brew the tea of the day?'], ru: ['Уф. Заварим чай дня?'] },
  afterTea: {
    en: ['Mmm. That’s the good stuff.', 'Warm all the way down.', 'One cup, and the day is lighter.', 'Same time tomorrow?'],
    ru: ['М-м. Вот это чай.', 'Тепло до самых пяток.', 'Одна чашка — и день легче.', 'Завтра в то же время?'],
  },
  sip: {
    en: ['Slurp. Thank you.', 'Ah, still warm.', 'Just a sip.'],
    ru: ['Хлюп. Спасибо.', 'О, ещё тёплый.', 'Только глоточек.'],
  },
  levelUp: {
    en: ['Look! I’m floating higher!', 'Higher! It’s the tea, I’m sure.'],
    ru: ['Смотри! Я парю выше!', 'Выше! Это всё чай, точно.'],
  },
  idle: {
    en: ['The steam smells of chestnuts.', 'Listen. The kettle is humming.', 'No rush. The tea will wait.', 'A cloud just looked at us.'],
    ru: ['Пар пахнет каштанами.', 'Слышишь? Чайник поёт.', 'Не спеши. Чай подождёт.', 'Облако на нас посмотрело.'],
  },
};

export const CAT = {
  brew: {
    en: ['Today’s tea, fresh from the shelf.', 'I picked this one myself. Paws were clean.', 'Brew it slowly. I’ll watch.'],
    ru: ['Чай дня, прямо с полки.', 'Сам выбирал. Лапы были чистые.', 'Заваривай не спеша. Я посмотрю.'],
  },
};

/** One line from a group, not the same as the last one. */
export function pick(group, lang, last, rnd = Math.random) {
  const list = group[lang] || group.en;
  if (list.length === 1) return list[0];
  let s;
  do s = list[Math.floor(rnd() * list.length)]; while (s === last);
  return s;
}
