// What Bun and the cat say. Bun is calm and warm; the cat is the shopkeeper, a little playful,
// never mean. In Russian: «ты», short, and never a gendered verb aimed at the player.

export const LINES = {
  hello: {
    en: ['Hi! The kettle’s hot.', 'Oh, hi.', 'I kept your cushion warm.'],
    ru: ['Привет! Чайник горячий.', 'О, привет.', 'Я тебе подушку нагрел.'],
  },
  tapHint: { en: ['I want to fly. Tap me!'], ru: ['Хочу летать. Тапни меня!'] },
  tapTaught: { en: ['That’s zen. Keep tapping!'], ru: ['Это дзен. Тапай ещё!'] },
  tired: { en: ['Tired. Give me a minute.'], ru: ['Устал. Дай минутку.'] },
  brewHint: { en: ['Tired. Brew the tea of the day, I’ll fly higher.'], ru: ['Устал. Завари чай дня — взлечу выше.'] },
  teaReady: {
    en: ['The tea of the day is ready. Brew it?', 'The cat brought today’s tea. Brew it?'],
    ru: ['Чай дня готов. Заварим?', 'Кот принёс чай дня. Заварим?'],
  },
  shopHint: { en: ['Enough zen for a tea. Check the shop.'], ru: ['Хватает на чай. Загляни в магазин.'] },
  firstTea: { en: ['Every tea you own: +2% zen.'], ru: ['Каждый чай в коллекции: +2% дзена.'] },
  afterTea: {
    en: ['Tasty.', 'Warm now.', 'Same again tomorrow?'],
    ru: ['Вкусно.', 'Тепло стало.', 'Завтра ещё заварим?'],
  },
  sip: {
    en: ['Slurp. Thanks.', 'Still warm.', 'Just a sip.'],
    ru: ['Хлюп. Спасибо.', 'Ещё тёплый.', 'Глоточек.'],
  },
  levelUp: {
    en: ['I’m higher! See?', 'Up I go! It’s the tea.'],
    ru: ['Я выше! Видишь?', 'Взлетел! Это всё чай.'],
  },
  idle: {
    en: ['The kettle’s humming.', 'No rush.', 'A cloud went by.'],
    ru: ['Чайник гудит.', 'Не спешим.', 'Облако проплыло.'],
  },
};

export const CAT = {
  brew: {
    en: ['Today’s tea. I picked it.', 'Fresh one. Brew it.', 'Paws are clean, promise.'],
    ru: ['Чай дня. Сам выбирал.', 'Свежий. Заваривай.', 'Лапы чистые, честно.'],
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
