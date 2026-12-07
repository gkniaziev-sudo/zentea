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
  // Upgrade milestones
  'Next ×2 at Lv {m}': 'Следующий ×2 на ур. {m}',
  'Every level adds a little. At Lv 5, 10, 25, 50 and 100 it earns twice as much.': 'Каждый уровень даёт немного. На ур. 5, 10, 25, 50 и 100 доход удваивается.',
  '{name}, Lv {n}: earns twice as much!': '{name}, ур. {n}: доход ×2!',
  '×2 at Lv {m}': '×2 на ур. {m}',
  "Today": "Сегодня",
  "Bun’s whim": "Каприз Буна",
  "Tasks of the day": "Задания дня",
  "Offer a tea from your collection": "Угости чаем из коллекции",
  "Not that one. {tea} tastes {tags}.": "Не то. {tea} — это {tags}.",
  "None of yours fits. The cat has {tea}.": "Твои не подходят. У кота есть {tea}.",
  "To the shop": "В лавку",
  "Bun is happy: {tea}.": "Бун доволен: {tea}.",
  "Just what I wanted. Thank you!": "То, что хотел. Спасибо!",
  "Collect": "Забрать",
  "All three": "Все три",
  "All done for today. New tasks tomorrow.": "На сегодня всё. Завтра новые задания.",
  "Task done: {x}": "Задание выполнено: {x}",
  "(tap the scroll)": "(нажми на свиток)",
  "Tap Bun {n} times": "Тапни Буна {n} раз",
  "Tap Bun all the way up": "Дотапай Буна до самого верха",
  "Drink {n} cups with Bun": "Выпей с Буном {n} чашки",
  "Buy something new": "Купи что-нибудь новое",
  "Try something on in the wardrobe": "Примерь что-нибудь в гардеробе",
  "Upgrade a cup or a teapot": "Улучши чашку или чайник",
  "Go to another place": "Съезди в другое место",
  "Give Bun the tea he wants": "Угости Буна чаем, который он хочет",
  "Something creamy, please.": "Хочу чего-нибудь сливочного.",
  "Something with flowers in it.": "Хочу чего-нибудь цветочного.",
  "Something that tastes of honey.": "Хочу чего-нибудь медового.",
  "Something fresh and light.": "Хочу чего-нибудь свежего и лёгкого.",
  "Something sweet, please.": "Хочу чего-нибудь сладкого.",
  "Something fruity.": "Хочу чего-нибудь фруктового.",
  "Something nutty.": "Хочу чего-нибудь орехового.",
  "Something warm and roasty.": "Хочу чего-нибудь тёплого, обжаренного.",
  "Something with a bit of smoke.": "Хочу чего-нибудь с дымком.",
  "Something deep and earthy.": "Хочу чего-нибудь глубокого, землистого.",
  "Something soft and gentle.": "Хочу чего-нибудь мягкого и нежного.",
  "Something herbal.": "Хочу чего-нибудь травяного.",
  "Profile": "Профиль",
  "Bun’s friend": "Друг Буна",
  "{a} of {b} qi": "{a} из {b} ци",
  "the highest level": "высший уровень",
  "My shelf": "Моя полка",
  "All": "Все",
  "Buy tea or teaware to put it here.": "Купи чай или посуду, чтобы поставить сюда.",
  "Edit profile": "Изменить профиль",
  "Your name": "Твоё имя",
  "At least 2 letters.": "Хотя бы 2 буквы.",
  "Up to 20 characters.": "До 20 знаков.",
  "Letters, digits, spaces and _ . - only.": "Только буквы, цифры, пробел и _ . -",
  "Pick a kinder name.": "Выбери имя подобрее.",
  "Stats to show": "Что показывать",
  "On the shelf": "На полке",
  "Done": "Готово",
  "cups collected": "чашек собрано",
  "teapots and gaiwans": "чайников и гайваней",
  "robes in the wardrobe": "роб в гардеробе",
  "places open": "мест открыто",
  "cups for the toad": "чашек жабе",
  "qi": "ци",
  "Tap the bun, dress up your character, grow your tea collection and unlock new decor and places!": "Тапай по булке, кастомизируй персонажа, развивай чайную коллекцию и открывай новые декорации и локации!",
  "Each tap gives zen, the game’s coins.": "За каждый тап — дзен, это монеты игры.",
  "Brew the tea of the day": "Завари чай дня",
  "Once a day. Bun flies higher.": "Раз в день. Бун взлетит выше.",
  "Buy tea and teaware": "Покупай чай и посуду",
  "They earn zen, even when you’re away.": "Они приносят дзен, даже когда тебя нет.",
  "Miss a day, lose nothing.": "Пропустишь день — ничего не сгорит.",
  "Start": "Начать",
  "Tap Bun": "Тапай Буна",
  "New tea tomorrow, and Bun flies higher again.": "Завтра новый чай, и Бун взлетит ещё выше.",
  "The cat gave you a clay cup. It earns zen.": "Кот подарил глиняную чашку. Она приносит дзен.",
  "While you were away: +{n} zen": "Пока тебя не было: +{n} дзен",
  "New level: {level}.": "Новый уровень: {level}.",
  "One pot on the table. Pick yours.": "На столе один чайник. Выбирай.",
  "Tap a cup or a pot to upgrade it.": "Нажми на чашку или чайник, чтобы улучшить.",
  "Cups earn even off the table. I checked.": "Чашки приносят дзен, даже не на столе. Я проверял.",
  "Pick a slot, then a tea. Teas on the table add up.": "Выбери слот, потом чай. Чаи на столе складываются.",
  "Every tea you own: +2% zen.": "Каждый чай в коллекции: +2% дзена.",
  "Smell it. Go on, smell it!": "Понюхай. Ну понюхай!",
  "This is just for looks. Try anything.": "Это для красоты. Примеряй что хочешь.",
  "Try first, buy later.": "Сначала примерь, потом купишь.",
  "Teaware can be upgraded. Tap a pot to earn more.": "Посуду можно улучшать. Нажми на чайник — будет приносить больше.",
  "Home again.": "Снова дома.",
  "So many lights! Let's sit.": "Сколько огней! Посидим?",
  "All our tea is here. And rain.": "Тут весь наш чай. И дождь.",
  "So high up! And so quiet.": "Как высоко! И тихо.",
  "Mountains and a valley. Bun's home.": "Горы и долина. Дом Буна.",
  "Your tea on the shelves, rain at the window.": "Твой чай на полках, дождь за окном.",
  "Miss a day, lose nothing.": "Пропустишь день — ничего не сгорит.",
  "Brew the tea of the day, and the altar starts to grow.": "Завари чай дня, и алтарь начнёт расти.",
  "Each day of tea adds a piece": "Каждый день чая — новая вещь",
  "Delivery! {name}.": "Доставка! {name}.",
  "{name}! Carried it in my paws.": "{name}! Нёс в лапках.",
  "Here: {name}. Still warm.": "Держи: {name}. Ещё тёплый.",
  "Mrrp! {name}. I only sniffed it twice.": "Мрр! {name}. Понюхал всего два раза.",
  "Delivery! {name}. No chips, I checked.": "Доставка! {name}. Без сколов, я проверил.",
  "{name}! Carried it very carefully.": "{name}! Нёс очень осторожно.",
  "Here: {name}. Wrapped it twice.": "Держи: {name}. Завернул два раза.",
  "Mrrp! {name}. Took the stairs slowly.": "Мрр! {name}. По лестнице шёл медленно.",
  "Only for this room. Tap to try it.": "Только для этой комнаты. Нажми, чтобы примерить.",
  
  
  
  
  
  
  
  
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
  "Cup": "Чашка",
  "Vessel": "Сосуд",
  "On the tea table": "На чайном столе",
  "In front of Bun": "Перед Буном",
  "Back to the cabinet": "Назад к шкафу",
  "Previous piece": "Предыдущий предмет",
  "Next piece": "Следующий предмет",
  "Not collected yet": "Ещё не собрано",
  ", on the table": ", на столе",
  ", level {n}": ", уровень {n}",
  "Decor": "Декор",
  
  "Plants": "Растения",
  "Pots": "Горшки",
  "Plant": "Растение",
  "Pot": "Горшок",
  "Any plant goes in any pot": "Любое растение в любом горшке",
  "Any pot holds any plant": "В любой горшок — любое растение",
  "In use": "Выбрано",
  "For any tea": "Для любого чая",
  "For black tea": "Для красного чая",
  "For oolong": "Для улунов",
  'For sheng pu’er': 'Для шэн пуэра',
  "For roasted oolong and shou pu’er": 'Для обжаренных улунов и шу пуэра',
  "For green and white tea": "Для зелёного и белого чая",
  "Comes with the chaban": "Даётся с чабанью",
  "Comes with the shelf": "Даётся с полочкой",
  "Your tea house": "Твой чайный дом",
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
  "The harbour from Victoria Peak.": "Гавань с пика Виктория.",
  "A penthouse over the city lights.": "Пентхаус над огнями города.",
  
  
  
  "As the phone": "Как в системе",
  "Birds, wind, tea and the little things": "Птицы, ветер, чай и всякие мелочи",
  "A quiet plucked string over a soft drone": "Тихий перебор струны над мягким гулом",
  "Turn {x} off": "Выключить: {x}",
  "Turn {x} all the way up": "На полную: {x}",
  "Fonts: Fredoka and Ma Shan Zheng, under the SIL Open Font License.": "Шрифты: Fredoka и Ma Shan Zheng, по лицензии SIL Open Font License.",
  "Added to your collection": "Добавлено в коллекцию",
  "Added to your tea table": "Добавлено на чайный стол",
  "Tea no. {n}": "Чай № {n}",
  "Yixing teapot": "Исинский чайник",
  "Teapot": "Чайник",
  "Gaiwan": "Гайвань",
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
  'A drop for the toad': 'Капля для жабы',
  'The last drops are the best.': 'Последние капли — самые вкусные.',
  'The toad darkens with every pour.': 'От каждой капли жаба темнеет.',
  'Tap': 'Нажми',
  'Day {n}': 'День {n}',
  '+{n} qi': '+{n} ци',
  '+{n} zen': '+{n} дзен',
  'Thank you, Bun': 'Спасибо, Бун',
  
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
  "No room on the table. Which cup goes?": "На столе нет места. Какую чашку убрать?",
  "Back": "Назад",
  "Brew tea on {n} days · {a} / {n}": "Чай дня {n} дн. · {a} / {n}",
  "Buy {name} for {n} zen": "Купить «{name}» за {n} дзен",
  "Not for sale. Brew the tea of the day: {a} of {n} days.": "Не продаётся. Заваривай чай дня: {a} из {n} дней.",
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
  "Earns while on the table. Darker with each level.": "Приносит дзен, пока на столе. С каждым уровнем темнее.",
  
  "Every tea you own adds 2% to all zen.": "Каждый чай в коллекции добавляет 2% ко всему дзен.",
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
  "None": "Ничего",
  "Not enough zen yet": "Пока не хватает дзен",
  "Not now": "Не сейчас",
  "Now {a} zen/sec, next {b}": "Сейчас {a} дзен/с, дальше {b}",
  "Off": "Выкл.",
  "On": "Вкл.",
  "On the table": "На столе",
  "Opens a third tea slot": "Открывает третий слот для чая",
  "Owned": "Есть",
  "Place it on the table": "Поставить на стол",
  "Put it in the collection": "Убрать в коллекцию",
  "Reset all progress…": "Сбросить весь прогресс…",
  "Shrine": "Святилище",
  "Statue": "Статуэтка",
  "Slot {n}": "Слот {n}",
  "Sounds": "Звуки",
  "Start over? Everything will be lost.": "Начать заново? Всё пропадёт.",
  "Tap the parcel to untie it": "Нажми на посылку, чтобы развязать",
  "Tap to lift it out": "Нажми, чтобы достать",
  "Tap to open the paper": "Нажми, чтобы развернуть бумагу",
  "Tea collection": "Чаи",
  "Teaware": "Посуда",
  "Tea slots": "Чайные слоты",
  "Teapots and gaiwans": "Чайники и гайвани",
  "The cat brings it with your first tea of the day.": "Кот принесёт её бесплатно к твоему первому чаю дня.",
  "The cat delivered a golden Bun statue and the table became red lacquer with gold trim.": "Кот принёс золотую статуэтку Буна, а столик стал красным лаком с золотой каймой.",
  "It stays in your collection and keeps earning.": "Она останется в коллекции и будет приносить дзен.",
  "The highest level. Bun floats among the clouds.": "Высший уровень. Бун парит среди облаков.",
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
  "{a} of {b} qi to the next level. Qi comes from the tea of the day.": "{a} из {b} ци до нового уровня. Ци даёт чай дня.",
  "{effect} while on the table": "{effect}, пока на столе",
  "{m} more {days} of tea with Bun to get here.": "Ещё {m} {days} чая с Буном, чтобы дойти сюда.",
  "Round glasses": "Круглые очки",
  "Bamboo flute": "Бамбуковая флейта",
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
