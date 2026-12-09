// What Bun and the cat say, in their own voices (VOICE.md, "Speech"; rewritten Dec 8, 2026 after the
// review found them "an interface with a face"). Bun is small and open: he starts with a sound (oh, oof,
// hee, slurp), talks about himself as dough (crust, rising, flat, steam), corrects himself, never says a
// number or gives advice. The cat is the shopkeeper: mrr, coins that jingle, paws and whiskers, a little
// boast and a harmless fib. In Russian: «ты», short, never a gendered verb aimed at the player; Bun is «он».
// Frequent moments have six lines or more, rare ones two or three; pick() doesn't repeat the last three.

export const LINES = {
  hello: {
    en: ['Oh, you’re here! I just warmed the kettle.', 'Hi hi! I barely missed you. Barely.', 'I kept your cushion warm.',
      'Hi! I smell steam. Is that me?', 'Oh, hi! I was practising floating.', 'Hi! The cat says the coins jingled.'],
    ru: ['Ой, ты тут! А я как раз чайник грел.', 'Привет-привет! Я почти не скучал. Почти.', 'Я тебе подушку нагрел.',
      'Привет! Пахнет паром. Это от меня?', 'О, привет! А я тут летать тренировался.', 'Привет! Кот говорит, монетки звенели.'],
  },
  helloNight: {
    en: ['Stars are out. Shall we whisper?', 'Does the moon drink tea too?', 'Shh. The cat’s asleep. Tea, quietly?'],
    ru: ['Звёзды вышли. Давай шёпотом?', 'Луна тоже пьёт чай?', 'Тс-с. Кот спит. Чаю, тихонько?'],
  },
  // A day or two away, then three days or more. Never a reproach.
  helloBack: {
    en: ['Oh, hi! The cat ate a cookie. Not me.', 'Hi! I kept the kettle warm the whole time.'],
    ru: ['О, привет! Кот съел печенье. Не я.', 'Привет! А я всё время чайник грел.'],
  },
  helloLong: {
    en: ['You’re here! I counted clouds. Two hundred.', 'Oh! I saved you the best spot.', 'Hi! I got a little rounder. From waiting.'],
    ru: ['Ты тут! А я облака считал. Двести.', 'Ой! Я тебе лучшее место берёг.', 'Привет! Я чуть округлился. От ожидания.'],
  },
  tapHint: { en: ['I want to fly! Tap me, pretty please.'], ru: ['Хочу летать! Ну тапни, ну пожалуйста.'] },
  tapTaught: { en: ['Hee, that tickles! Zen falls out of me.'], ru: ['Хи-хи, щекотно! Из меня сыплется дзен.'] },
  // Now and then while tapped, the first rush tap, and a tap while he's flat.
  tap: {
    en: ['Whee! Higher!', 'That tickles!', 'Don’t drop me!', 'Look, no cushion!', 'I’m light as steam!'],
    ru: ['Ух! Выше!', 'Щекотно-о!', 'Не урони меня!', 'Смотри, без подушки!', 'Я лёгкий, как пар!'],
  },
  rush: {
    en: ['Ooh, everything’s spinning!', 'Faster! No, slower!', 'Wheee-e-e!'],
    ru: ['Ой-ой, всё кружится!', 'Быстрее! Нет, медленнее!', 'И-и-и-и!'],
  },
  tired: {
    en: ['Oof. My dough went flat. One minute.', 'I was a cloud! Now I’m a pancake.', 'Phew. Let my dough rest.'],
    ru: ['Уф. Тесто осело. Минутку.', 'Я был облаком! Теперь я блинчик.', 'Фух. Дай тесту отдохнуть.'],
  },
  tiredTap: { en: ['Mmh… later. I’m a pancake now.', 'Shh. I’m resting. Mostly.'], ru: ['Мм… потом. Я сейчас блинчик.', 'Тс-с. Я отдыхаю. Почти.'] },
  brewHint: { en: ['Oof, deflated. Brew today’s tea and I’ll fly.'], ru: ['Уф, сдулся. Завари чай дня, и я взлечу.'] },
  teaReady: {
    en: ['Today’s tea is here! I can smell it through the lid.', 'The cat brought today’s tea. Brew it before he sniffs it all?',
      'Tea of the day! I’m rising from the smell alone.'],
    ru: ['Чай дня пришёл! Пахнет прямо через крышку.', 'Кот принёс чай дня. Заварим, пока он всё не вынюхал?',
      'Чай дня! Я уже подхожу от одного запаха.'],
  },
  shopHint: { en: ['We can afford a tea! Off to the cat?'], ru: ['Хватает на чай! Пойдём к коту?'] },
  firstTea: { en: ['Our first tea! It gets the best spot.'], ru: ['Наш первый чай! Поставлю на самое видное место.'] },
  afterTea: {
    en: ['Mmm. Warm right down to my crust.', 'I’m rising like good dough.', 'Again tomorrow? I’ll remember the smell.',
      'Tasty! I’m all steamy inside.', 'Notice? I floated a bit.', 'The toad says thanks too.'],
    ru: ['Ммм. Тепло до самой корочки.', 'Подхожу, как хорошее тесто.', 'Завтра ещё? Я запомню запах.',
      'Вкусно! Внутри весь в пару.', 'Заметно? Я чуть-чуть всплыл.', 'Жаба тоже говорит спасибо.'],
  },
  sip: {
    en: ['Slurp. Thanks.', 'Slurp! Oops, that was loud.', 'Still warm. Like me.', 'Just one sip. Okay, two.',
      'Mmm. My crust says thank you.', 'Hot! Hot! Tasty.'],
    ru: ['Хлюп. Спасибо.', 'Хлюп! Ой, громко вышло.', 'Ещё тёплый. Как я.', 'Один глоточек. Ну, два.',
      'Ммм. Корочка говорит спасибо.', 'Горячо! Горячо! Вкусно.'],
  },
  levelUp: {
    en: ['I’m higher! See?', 'Whoa, so high! Don’t look away.', 'Up I go! The cushion looks so small.', 'Higher! Hold my cup, just in case.'],
    ru: ['Я выше! Видишь?', 'Ой-ой, высоко! Не отводи глаз.', 'Взлетел! Подушка такая маленькая.', 'Выше! Подержи чашку, на всякий случай.'],
  },
  // After a quiet minute, now and then.
  idle: {
    en: ['The kettle’s humming.', 'A cloud went by.', 'That cloud looks like the cat.', 'I can hear the kettle thinking.',
      'The cat’s counting coins again.', 'If I sit very still, do I rise?', 'My robe smells of tea now.', 'Hm. Tea time? It’s always tea time.'],
    ru: ['Чайник гудит.', 'Облако проплыло.', 'Это облако похоже на кота.', 'Слышу, как чайник думает.',
      'Кот опять монетки считает.', 'Если сидеть совсем тихо, я поднимусь?', 'Мантия теперь пахнет чаем.', 'Хм. Время чая? Всегда время чая.'],
  },
  idleNight: {
    en: ['Shh. The stars are listening.', 'The lanterns are sleepy too.', 'At night tea smells louder.'],
    ru: ['Тс-с. Звёзды слушают.', 'Фонарики тоже сонные.', 'Ночью чай пахнет громче.'],
  },
  // Bun's word on something new the cat brought, once it's in its place.
  newTea: {
    en: ['New tea! Can I sniff it first?', 'Ooh, a new jar. What’s inside? Tea! Hee.', 'Another tea! Our shelf is getting fancy.'],
    ru: ['Новый чай! Можно я первый понюхаю?', 'Ой, новая баночка. А что там? Чай! Хи-хи.', 'Ещё чай! Наша полка становится важной.'],
  },
  newGift: {
    en: ['A gift! Thank you, kitty.', 'For me? I’m blushing like a crust.', 'The cat is kind today. Suspicious.'],
    ru: ['Подарок! Спасибо, котик.', 'Мне? Я румянюсь, как корочка.', 'Кот сегодня добрый. Подозрительно.'],
  },
  newWare: {
    en: ['Ooh, shiny! I can see myself in it!', 'New things! The table stands up straighter.', 'Careful, careful… perfect.'],
    ru: ['Ого, блестит! Я там отражаюсь!', 'Обновка! Стол прямо выпрямился.', 'Осторожно, осторожно… идеально.'],
  },
  whimRight: { en: ['That’s it! That’s the one! Slurp.', 'Yes! Exactly that. Thank you!'], ru: ['Оно! Прямо оно! Хлюп.', 'Да! Именно такой. Спасибо!'] },
  whimWrong: {
    en: ['Nope. Tasty, but not that one.', 'Mmm… close. Not quite.', 'Not that one. My dough knows.'],
    ru: ['Не-а. Вкусный, но не тот.', 'Ммм… почти. Но не то.', 'Не тот. Тесто чует.'],
  },
  potStart: { en: ['I’ll guard the pot. No blinking.', 'I’ll watch it. With both eyes.'], ru: ['Буду сторожить чайник. Не моргая.', 'Пригляжу. Обоими глазами.'] },
  potReady: { en: ['The pot’s puffing! Tap it, let’s pour.'], ru: ['Чайник пыхтит! Нажми, нальём.'] },
  tasksNew: { en: ['Ooh, a star! Tasks for today, and my whim.'], ru: ['О, звёздочка! Там задания и мой каприз.'] },
};

export const CAT = {
  brew: {
    en: ['Today’s tea. I picked it.', 'Fresh. I didn’t even nibble it.', 'Paws are clean, promise.'],
    ru: ['Чай дня. Сам выбирал.', 'Свеженький. Даже не надкусил.', 'Лапы чистые, честно.'],
  },
  // In the shop's bubble when the zen isn't there yet.
  notYet: {
    en: ['Not yet. I’ll set it aside for you, mrr.', 'Mrr. A few more taps on Bun.', 'Almost! I’ll keep it warm.'],
    ru: ['Пока не хватает. Я припрячу, мрр.', 'Мрр. Ещё немного потапать Буна.', 'Почти! Я его погрею.'],
  },
};

const recent = new Map();
/** One line from a group, not one of the last three said from it (nor `last`). */
export function pick(group, lang, last, rnd = Math.random) {
  const list = group[lang] || group.en;
  if (list.length === 1) return list[0];
  const seen = (recent.get(list) || []).slice(-Math.min(3, list.length - 1));
  const pool = list.filter((s) => !seen.includes(s) && s !== last);
  const from = pool.length ? pool : list;
  const s = from[Math.floor(rnd() * from.length)];
  recent.set(list, [...seen, s]);
  return s;
}
