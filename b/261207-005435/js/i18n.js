// Russian and English. Keys are the English text, as in the iOS app's Localizable.xcstrings;
// `RU` holds the Russian. Catalogue names and texts come from js/i18n/catalog-ru.js, generated
// from the iOS strings by tools/gen_i18n.py. Placeholders are {name}.
import { CATALOG_RU } from './i18n/catalog-ru.js';

const pick = () => {
  const forced = new URLSearchParams(location.search).get('lang') || localStorage.getItem('zentea.lang');
  if (forced === 'ru' || forced === 'en') return forced;
  const tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe;
  const code = (tg && tg.user && tg.user.language_code) || navigator.language || 'en';
  return /^(ru|uk|be|kk)/i.test(code) ? 'ru' : 'en';
};
export const lang = pick();
export const isRu = lang === 'ru';

const RU = {
  "Bun is a steamed bun who dreams of floating. Help him with tea.": "Бун — паровая булочка, которая мечтает летать. Помоги ему чаем.",
  "Tap Bun": "Касайся Буна",
  "He hops and brings zen, the terrace’s coins.": "Он подпрыгивает и приносит дзен — монетки террасы.",
  "Brew the tea of the day": "Заваривай чай дня",
  "Once a day, with the cat. Tea lifts Bun higher, and the altar gets a new piece.": "Раз в день, вместе с котом. От чая Бун поднимается выше, а на алтаре появляется новая вещь.",
  "Build your tea table": "Собирай чайный стол",
  "Buy teas, teapots and cups with zen. The table brews on its own and earns, even while you’re away.": "На дзен покупай чаи, чайники и чашки. Стол заваривает сам и копит дзен, даже когда тебя нет.",
  "A few minutes a day is plenty. A missed day takes nothing away.": "Пары минут в день хватит. Пропущенный день ничего не отнимает.",
  "Each tea of the day lifts Bun a little higher, and the altar gets a new piece.": "Каждый чай дня поднимает Буна чуть выше, а на алтаре появляется новая вещь.",
  "First brew": "Первая заварка",
  "Rinse it first: the first pour goes over the toad": "Сначала промой: первый пролив — на жабу",
  "Not too hot: let the leaves open": "Не кипяток: пусть листья раскроются",
  "Boiling water: let the leaves unfurl": "Крутой кипяток: пусть листья развернутся",
  "Let the leaves open": "Дай листьям раскрыться",
  "Bun is brewing your first cup": "Бун заваривает твою первую чашку",
  "The first brew of {name}.": "Первая заварка: {name}.",
  "Tea table": "Чайный столик",
  "Tea shelf": "Полка для чая",
  "Change table": "Сменить столик",
  "Change tray": "Сменить чабань",
  "Change shelf": "Сменить полочку",
  "Table": "Столик",
  "Chaban": "Чабань",
  "{name}, level {n}.": "{name}, уровень {n}.",
  "Brewing {teas}.": "Заваривается: {teas}.",
  "No tea in use yet.": "Чая пока нет.",
  "Tea table: {name}": "Чайный столик: {name}",
  "My collection": "Моя коллекция",
  "Opens your tea cabinet": "Открывает твой чайный шкаф",
  "{a} of {b} pieces": "Предметов: {a} из {b}",
  "{a} of {b} collected": "Собрано {a} из {b}",
  "Cups": "Чашки",
  "Teapots and gaiwans": "Чайники и гайвани",
  "Teas": "Чаи",
  "Chaban trays": "Подносы-чабани",
  "Tea tables": "Чайные столики",
  "No. {n} · {style}": "№ {n} · {style}",
  "Cup · {tier}": "Чашка · {tier}",
  "Vessel · {tier}": "Сосуд · {tier}",
  "Chaban tray · {tier}": "Чабань · {tier}",
  "Tea table · {tier}": "Чайный столик · {tier}",
  "On the tea table": "На чайном столе",
  "In front of Bun": "Перед Буном",
  "Back to the cabinet": "Назад к шкафу",
  "Previous piece": "Предыдущий предмет",
  "Next piece": "Следующий предмет",
  "Not collected yet": "Ещё не собрано",
  ", on the table": ", на столе",
  ", level {n}": ", уровень {n}",
  "Decor": "Декор",
  "None of this brews tea, but it makes any place feel like home. Try anything on.": "Чай тут не заваришь, зато станет уютнее, где бы Бун ни сидел. Примеряй что хочешь.",
  "Try it on first, no rush. Bun likes a pretty corner too.": "Сначала примерь, не спеши. Бун тоже любит, когда вокруг красиво.",
  "Plants": "Растения",
  "Pots": "Горшки",
  "Plant": "Растение",
  "Pot": "Горшок",
  "Any plant goes in any pot": "Любое растение в любом горшке",
  "Any pot holds any plant": "В любой горшок — любое растение",
  "In use": "Выбрано",
  "Comes with it": "Идёт в комплекте",
  "Your tea house": "Твой чайный дом",
  "Only here, around your collection. Tap to try it in the room.": "Только здесь, вокруг твоей коллекции. Нажми, чтобы примерить в комнате.",
  "At {level}": "С уровня «{level}»",
  "Unlocks when Bun reaches {level}": "Откроется, когда Бун достигнет уровня «{level}»",
  "Buy the Chaban tray first, in Teaware": "Сначала купи чабань во вкладке «Посуда»",
  "Buy the Bamboo tea shelf first, in Teaware": "Сначала купи бамбуковую полочку во вкладке «Посуда»",
  "{n} zen": "{n} дзен",
  "Change plant": "Сменить растение",
  "Change pot": "Сменить горшок",
  "All decor in the shop": "Весь декор в магазине",
  "Back to the shop": "Назад в магазин",
  "Places": "Места",
  "Here": "Здесь",
  "Go": "Идём",
  "Locked": "Закрыто",
  "Go to {name}": "Идти: {name}",
  "{n} / {m} days": "{n} / {m} дн.",
  "Temple terrace": "Храмовая терраса",
  "Hong Kong": "Гонконг",
  "Tea house": "Чайный дом",
  "Bangkok": "Бангкок",
  "Quiet mountains, where it all began.": "Тихие горы, где всё началось.",
  "The harbour from Victoria Peak.": "Гавань с пика Виктория.",
  "Shelves of your own tea, and rain at the window.": "Полки с твоим чаем и дождь за окном.",
  "A penthouse over the city lights.": "Пентхаус над огнями города.",
  "Home again. The mountains kept my spot.": "Снова дома. Горы сберегли моё место.",
  "So many lights. Let's sit and watch the boats.": "Сколько огней. Давай посидим и посмотрим на лодки.",
  "Every tea we have, in one room. Listen to the rain.": "Весь наш чай в одной комнате. Слышишь дождь?",
  "All those lights, and it's so quiet up here. Let's sit by the window.": "Столько огней, а здесь так тихо. Посидим у окна.",
  "As the phone": "Как в системе",
  "Birds, wind, tea and the little things": "Птицы, ветер, чай и всякие мелочи",
  "A quiet plucked string over a soft drone": "Тихий перебор струны над мягким гулом",
  "Turn {x} off": "Выключить: {x}",
  "Turn {x} all the way up": "На полную: {x}",
  "Fonts: Fredoka and Ma Shan Zheng, under the SIL Open Font License.": "Шрифты: Fredoka и Ma Shan Zheng, по лицензии SIL Open Font License.",
  "Added to your collection": "Добавлено в коллекцию",
  "Added to your tea table": "Добавлено на чайный стол",
  "Tea no. {n}": "Чай № {n}",
  "Gaiwan · {tier}": "Гайвань · {tier}",
  "Yixing teapot · {tier}": "Исинский чайник · {tier}",
  "Teapot · {tier}": "Чайник · {tier}",
  "Brewing vessel": "Сосуд для заваривания",
  "Gongfu": "Гунфу",
  "Tray": "Поднос",
  "Bamboo": "Бамбук",
  "Shelf": "Полка",
  "New tea": "Новый чай",
  "New teaware": "Новая посуда",
  "Open the paper": "Разверни бумагу",
  "Tap again to lift it out": "Коснись ещё раз, чтобы достать",
  "Special delivery! One {name}, handled with paws only.": "Особая доставка! {name}, нёс только лапами.",
  "{name}, carried all the way up in my own little paws.": "{name}! Сам нёс всю дорогу в своих лапках.",
  "Here’s your {name}! I hugged it the whole way so it wouldn’t get cold.": "Держи: {name}! Всю дорогу прижимал к себе, чтобы не замёрзло.",
  "Mrrp! {name} for you. I only sniffed it twice.": "Мрр! {name} для тебя. Я понюхал всего два раза.",
  "Special delivery! One {name}. Not a single chip, I checked.": "Особая доставка! {name}. Ни одного скола, я проверил.",
  "{name}, carried up the mountain in my own little paws. Careful, it’s precious.": "{name}! Сам нёс на гору в своих лапках. Осторожно, это ценная вещь.",
  "I wrapped your {name} in my softest paper. Twice.": "{name}! Завернул в самую мягкую бумагу. Дважды.",
  "Mrrp! {name} for you. I walked very, very slowly on the stairs.": "Мрр! {name} для тебя. По лестнице шёл очень-очень медленно.",
  'Music': 'Музыка', 'Full': 'Полная громкость', 'Sound follows the silent switch, like other games.': 'Звук следует беззвучному режиму, как в других играх.',
  'Shop': 'Магазин', 'Style': 'Стиль', 'Settings': 'Настройки',
  'Raw Dough': 'Сырое тесто', 'Rising Dough': 'Тесто подходит', 'Steamed Bun': 'Паровая булочка',
  'Golden Bun': 'Золотая булочка', 'Cloud Bun': 'Облачная булочка', 'Celestial Bun': 'Небесная булочка',
  'Tea of the day': 'Чай дня', 'Tea tomorrow': 'Чай завтра',
  '{n} zen/sec': '{n} дзен/сек', 'zen': 'дзен', 'qi': 'ци',
  'A tea terrace in your pocket. With Bun.': 'Чайная терраса в кармане. С Буном.',
  'Tap Bun for zen. A few minutes a day is plenty.': 'Тапай Буна, он даёт дзен. Пары минут в день хватит.',
  'Once a day, brew the tea of the day: Bun rises and the altar grows.': 'Раз в день завари чай дня: Бун поднимается выше, алтарь растёт.',
  'Zen buys teas, teapots, cups and robes. The table keeps brewing while you’re away.': 'За дзен — чаи, чайники, чашки и робы. Пока тебя нет, стол заваривает сам.',
  'Meet Bun': 'Познакомиться с Буном',
  'While you were away, Bun brewed +{n} zen': 'Пока тебя не было, Бун заварил +{n} дзен',
  'I want to float… Tap me!': 'Хочу летать… Коснись меня!',
  'Enough. Let’s have tea instead.': 'Хватит. Давай лучше чаю.',
  'Phew. Shall we brew the tea of the day?': 'Уф. Заварим чай дня?',
  // The tea of the day
  'Today: {tea}': 'Сегодня: {tea}',
  'Tap to brew': 'Нажми, чтобы заварить',
  'Warm the teaware': 'Согрей посуду',
  'A pinch of leaves': 'Щепотка листа',
  'Pour the water': 'Залей воду',
  'Into the cup': 'В чашку',
  'The last drops for the toad': 'Последние капли — жабе',
  'Tap': 'Нажми',
  'Day {n}': 'День {n}',
  '+{n} qi': '+{n} ци',
  '+{n} zen': '+{n} дзен',
  'Thank you, Bun': 'Спасибо, Бун',
  'Bun rises: {level}.': 'Бун поднялся: {level}.',
  'The cat left you a clay cup. It earns on the table.': 'Кот оставил тебе глиняную чашку. Она приносит дзен на столе.',
  '{item} is now in the wardrobe.': '{item} теперь в гардеробе.',
  'Come back tomorrow for the next tea.': 'Завтра будет новый чай.',
  'Next tea in {h}': 'Следующий чай через {h}',
  '{h} h {m} min': '{h} ч {m} мин', '{m} min': '{m} мин',
  'The altar grew': 'Алтарь вырос',
  'Resting {n}h': 'Отдыхает {n} ч',
  'The cup refills in a minute or two.': 'Чашка наполнится через пару минут.',
  " · after a day of rest": " · после суток отдыха",
  "+{a} zen/sec": "+{a} дзен/с",
  "+{a} zen/sec, +{b} per tap": "+{a} дзен/с, +{b} за касание",
  "+{a} zen/sec, +{b} per tap, a second tea slot": "+{a} дзен/с, +{b} за касание, второй слот для чая",
  "+{n} per tap": "+{n} за касание",
  "+{n} zen/sec": "+{n} дзен/с",
  "+{n} zen/sec, always": "+{n} дзен/с, всегда",
  "+{n}% income while away": "+{n}% к доходу, пока тебя нет",
  "+{n}% zen from the tea of the day": "+{n}% дзен за чай дня",
  ", +{n} per tap": ", +{n} за касание",
  "A simple wooden table and one candle.": "Простой деревянный столик и одна свеча.",
  "A simple wooden table, already set: a candle, a small incense burner, a cup of tea.": "Простой деревянный столик, уже накрытый: свеча, маленькая курильница, чашка чая.",
  "All your cups earn wherever they are. Tap the one that makes way on the table.": "Все твои чашки приносят дзен, где бы они ни стояли. Выбери ту, что уступит место на столе.",
  "Back": "Назад",
  "Brew tea on {n} days · {a} / {n}": "Чай дня {n} дн. · {a} / {n}",
  "Brew the tea of the day once, and your altar starts to grow.": "Завари чай дня один раз, и твой алтарь начнёт расти.",
  "Buy {name} for {n} zen": "Купить «{name}» за {n} дзен",
  "Can’t be bought. Brew the tea of the day on {n} days in total to unlock ({a} so far).": "Не продаётся. Заваривай чай дня {n} дн. в сумме, чтобы открыть (пока {a}).",
  "Carved": "Резной",
  "Carved gold apron, a second shelf and the scroll 静 on the wall.": "Резная золотая царга, вторая полка и свиток 静 на стене.",
  "Close": "Закрыть",
  "Common": "Обычный",
  "Rare": "Редкий",
  "Legendary": "Легендарный",
  "Cups": "Чашки",
  "Day {d}, still to come": "День {d}, ещё впереди",
  "Day {d}. The grand shrine is complete.": "День {d}. Большое святилище готово.",
  "Day {d}. {m} more {days} until {what}.": "День {d}. Ещё {m} {days} до {what}.",
  "Earns all the time, on the table or not.": "Приносит дзен всегда, на столе или нет.",
  "Earns while it’s in use. Gets darker and glossier with every level.": "Приносит дзен, пока на столе. С каждым уровнем темнеет и становится глянцевее.",
  "Every cup earns, on the table or not. I counted.": "Каждая чашка приносит дзен, на столе или нет. Я считал.",
  "Every day of tea adds something": "Каждый день чая что-то добавляет",
  "Every tea you own adds 2% to all zen.": "Каждый чай в коллекции добавляет 2% ко всему дзен.",
  "Every tea you own adds 2% to all zen. Collecting pays.": "Каждый чай в коллекции добавляет 2% ко всему дзен. Собирать выгодно.",
  "Face": "Лицо",
  "Hands": "Руки",
  "Head": "Голова",
  "Robes": "Робы",
  "For the table": "Для стола",
  "Free": "Бесплатно",
  "Gold canopy on red posts, a halo behind the statue, light on every shelf.": "Золотой балдахин на красных столбах, нимб за статуэткой, свет на каждой полке.",
  "How it looked on day {d}.": "Таким он был в день {d}.",
  "Language": "Язык",
  "Legendary teapots": "Легендарные чайники",
  "Rare teapots": "Редкие чайники",
  "Locked": "Закрыто",
  "Lv {n}": "Ур. {n}",
  "Missed a day? Nothing is lost. Bun and his altar simply wait for you.": "Пропущен день? Ничего не потеряно. Бун и его алтарь просто ждут тебя.",
  "None": "Ничего",
  "Not enough zen yet": "Пока не хватает дзен",
  "Not now": "Не сейчас",
  "Now {a} zen/sec, next {b}": "Сейчас {a} дзен/с, дальше {b}",
  "Off": "Выкл.",
  "On": "Вкл.",
  "On the table": "На столе",
  "One pot on the table at a time. Take your time, I’ll keep the kettle warm.": "На столе помещается один чайник. Выбирай не спеша, я пока подогрею воду.",
  "Opens a third tea slot": "Открывает третий слот для чая",
  "Owned": "Есть",
  "Pick a slot, then Use a tea to put it there. Teas in use add up.": "Выбери слот, потом нажми «Выбрать» у чая, чтобы поставить его туда. Чаи на столе действуют вместе.",
  "Place it on the table": "Поставить на стол",
  "Put it in the collection": "Убрать в коллекцию",
  "Reset all progress…": "Сбросить весь прогресс…",
  "Shrine": "Святилище",
  "Statue": "Статуэтка",
  "Slot {n}": "Слот {n}",
  "Smell this one. No, really. Go on.": "Понюхай этот. Нет, правда. Давай.",
  "Sounds": "Звуки",
  "Start over? Bun, the altar and everything bought go back to the first day.": "Начать заново? Бун, алтарь и всё купленное вернутся к первому дню.",
  "Tap a cup or a pot to see it up close and upgrade it.": "Нажми на чашку или чайник, чтобы рассмотреть и улучшить.",
  "Tap the parcel to untie it": "Нажми на посылку, чтобы развязать",
  "Tap to lift it out": "Нажми, чтобы достать",
  "Tap to open the paper": "Нажми, чтобы развернуть бумагу",
  "Tea collection": "Чаи",
  "Teaware": "Посуда",
  "Tea slots": "Чайные слоты",
  "Teapots and gaiwans": "Чайники и гайвани",
  "The cat brings it with your first tea of the day.": "Кот принесёт её бесплатно к твоему первому чаю дня.",
  "The cat delivered a golden Bun statue and the table became red lacquer with gold trim.": "Кот принёс золотую статуэтку Буна, а столик стал красным лаком с золотой каймой.",
  "The cup you swap out stays in your collection and keeps earning.": "Чашка, которую ты уберёшь, останется в коллекции и будет и дальше приносить дзен.",
  "The highest level. Bun floats among the clouds.": "Высший уровень. Бун парит среди облаков.",
  "The more tea a pot brews, the better it gets. Tap one to upgrade it and it’ll earn more.": "Чем дольше в посуде заваривают чай, тем она лучше. Коснись её, чтобы улучшить, и она будет приносить больше.",
  "Today": "Сегодня",
  "Upgrade": "Улучшить",
  "Use": "Выбрать",
  "Wear it": "Надеть",
  "Wearing": "Надето",
  "Wearing now": "Надето сейчас",
  "Where does {cup} go?": "Куда поставить «{cup}»?",
  "You can buy tea. You can’t buy enlightenment.": "Чай купить можно. Просветление — нет.",
  "Your altar": "Твой алтарь",
  "for {n}": "за {n}",
  "longest streak": "самая длинная серия",
  "taps on Bun": "касаний Буна",
  "teas collected": "чаёв в коллекции",
  "the carved altar": "резного алтаря",
  "the golden statue": "золотой статуэтки",
  "the grand shrine": "большого святилища",
  "with the chaban": "с чабанью",
  "with the shelf": "с полочкой",
  "zen earned": "дзен заработано",
  "zen/sec": "дзен/с",
  "{a} / {b} days": "{a} / {b} дн.",
  "{a} of {b} qi to the next level. Qi comes only from the tea of the day.": "{a} из {b} ци до следующего уровня. Ци даёт только чай дня.",
  "{effect} while on the table": "{effect}, пока на столе",
  "{m} more {days} of tea with Bun to get here.": "Ещё {m} {days} чая с Буном, чтобы дойти сюда.",
  "Round glasses": "Круглые очки",
  "Bamboo flute": "Бамбуковая флейта",
  "Golden-tipped black tea from Yunnan’s big-leaf trees.": "Красный чай с золотыми типсами с крупнолистовых деревьев Юньнани.",
  // The altar
  'Your altar. Tap to open': 'Открыть алтарь', 'Day {n} · open': 'День {n} · открыть',
};

const LINES_RU = {};

export function t(key, vars) {
  let s = isRu ? (RU[key] ?? CATALOG_RU[key] ?? key) : key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}

/** A catalogue string (name, fact, story): Russian from the iOS strings when there is one. */
export const tc = (s) => (isRu && s ? CATALOG_RU[s] ?? RU[s] ?? s : s);

/** Russian plural: one / few / many. English: one / other. */
export function plural(n, en, ru) {
  if (!isRu) return n === 1 ? en[0] : en[1];
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return ru[2];
  if (b === 1) return ru[0];
  if (b >= 2 && b <= 4) return ru[1];
  return ru[2];
}

/** Zen as the iOS shop shows it: 1,200 below ten thousand, 14k and 6M above. */
export function zen(n) {
  n = Math.floor(n);
  const sep = isRu ? ' ' : ',', dot = isRu ? ',' : '.';
  const group = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  if (n < 10000) return group(n);
  const short = (v, unit) => {
    const s = v >= 100 ? String(Math.floor(v)) : (Math.floor(v * 10) / 10).toString();
    return s.replace('.', dot) + unit;
  };
  if (n < 1e6) return short(n / 1e3, 'k');
  if (n < 1e9) return short(n / 1e6, 'M');
  return short(n / 1e9, 'B');
}

/** A rate with one decimal, 0.1 → "0.1" / "0,1". */
export function rate(v) {
  const s = v >= 10 ? zen(v) : v >= 1 ? (Math.round(v * 10) / 10).toFixed(1) : v >= 0.1 || v === 0 ? String(Math.round(v * 100) / 100) : String(Math.round(v * 1000) / 1000);
  return s.replace('.', isRu ? ',' : '.');
}

/** Fills [data-t] elements with their text. */
export function apply(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  root.querySelectorAll('[data-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.label)));
}

export { LINES_RU };
