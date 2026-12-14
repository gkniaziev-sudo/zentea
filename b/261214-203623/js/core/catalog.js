// What can be owned: teaware, cups, teas, robes and accessories. Names, facts, prices and outputs
// come from the iOS app's catalogue (ZenBun/Game/Catalog.swift, Tea/TeaCup.swift, Bun/Robe.swift,
// design/Wardrobe.dc.html), so both games show the same collection. Text is in English; the
// Russian comes from js/i18n. No DOM, no clock: this file also runs on a server later.

export const TIERS = ['common', 'rare', 'legendary'];

/**
 * What a vessel suits, as tea lovers' custom (iOS Tea.bestIn, from the tea-loving playtester): shown under its
 * name where the shop used to show its tier and clay, which a player found pointless next to the teas' tastes.
 */
export const SUITS = {
  gaiwan: 'For any tea', dragongaiwan: 'For any tea',
  xishi: 'For black tea', bamboo: 'For black tea',
  shipiao: 'For oolong', lotus: 'For oolong',
  fanggu: 'For sheng pu’er',
  panhu: 'For roasted oolong and shou pu’er', dragon: 'For roasted oolong and shou pu’er',
  celadon: 'For green and white tea',
};

/**
 * Which vessels suit a tea, as tea people would say (iOS Tea.bestIn, worded with the tea-loving playtester).
 * Only a hint on its card: any tea brews in any vessel with the same effect.
 */
export function bestIn(tea) {
  switch (tea.id) {
    case 'ginseng': return 'Tea lovers would pick a gaiwan: the sweet coating would cling to a clay pot.';
    case 'lapsang': return 'Tea lovers would pick a gaiwan: its smoke would stay in a clay pot for good.';
    case 'dahongpao': case 'dongding': return 'Tea lovers would pick Shi Piao, Pan Hu or Dragon: roasted oolongs like hot, dense clay.';
    case 'sheng': case 'oldtree': return 'Tea lovers would pick a gaiwan or Fang Gu: sandy duanni softens young sheng.';
    default: return {
      oolong: 'Tea lovers would pick a gaiwan, Shi Piao or Lotus: red clay lifts the aroma of oolong.',
      greenWhite: 'Tea lovers would pick a gaiwan or Moon Ru: they stay cool enough for tender leaves.',
      black: 'Tea lovers would pick Xi Shi or Bamboo: purple clay makes black tea rounder.',
      puer: 'Tea lovers would pick Pan Hu or Dragon: ripe pu’er likes black clay that holds the heat.',
    }[tea.group] || '';
  }
}

// ---- Teaware ---------------------------------------------------------------------------------

const pot = (id, name, shape, clay, material, tier, fact, story, zps, tap, price) =>
  ({ id, name, kind: 'vessel', tier, art: { teapot: shape, clay }, material, fact, story, seal: '壶', zps, tap, price });

export const VESSELS = [
  { id: 'gaiwan', name: 'Gaiwan', kind: 'vessel', tier: 'common', art: { icon: 'gaiwan' }, material: 'White porcelain',
    fact: 'A lidded bowl for brewing and sipping, used for centuries.',
    story: 'Lid, bowl and saucer: heaven, people and earth. Any tea brews well in it, and tender green and white ones best of all.',
    seal: '盖', zps: 0.1, tap: 0, price: 0 },
  { id: 'dragongaiwan', name: 'Dragon gaiwan', kind: 'vessel', tier: 'common', art: { icon: 'dragongaiwan' }, material: 'Blue and white porcelain',
    fact: 'Blue and white porcelain with a dragon chasing its pearl.',
    story: 'Blue and white porcelain made Jingdezhen famous. Around this bowl a dragon chases the flaming pearl it will never quite catch.',
    seal: '龙', zps: 0.3, tap: 1, price: 1000 },
  pot('xishi', 'Xi Shi', 'xishi', '#7A4632', 'Purple zisha', 'common',
    'Round and soft, named after a legendary beauty.',
    'Named after Xi Shi, one of the Four Beauties of ancient China. Its purple clay drinks in a little tea with every brew and makes black tea rounder.',
    0.6, 2, 10000),
  pot('shipiao', 'Shi Piao', 'shipiao', '#A8452C', 'Red zhuni', 'common',
    'A stone-ladle shape, wide at the base, in fine red clay.',
    'Shi Piao means stone ladle. Zhuni, the red clay, is fine and dense and rings clear when tapped. Thin and quick to heat, it lifts the aroma of oolong.',
    0.9, 3, 20000),
  pot('fanggu', 'Fang Gu', 'fanggu', '#C9A46A', 'Yellow duanni', 'common',
    'Wide and steady, made to look ancient.',
    'Fang Gu means in the old style. Duanni is a sandy yellow clay that warms in colour over the years and softens young sheng.',
    1.3, 4, 35000),
  pot('panhu', 'Pan Hu', 'panhu', '#2E2622', 'Black clay', 'common',
    'Round, upright and plain, named after a Qing merchant.',
    'A plain, upright pot in black clay. It holds the heat well, which roasted oolongs and ripe pu’er love.',
    1.8, 5, 60000),
  pot('bamboo', 'Bamboo', 'bamboo', '#8A6A44', 'Carved zisha', 'rare',
    'Handle, spout and knob carved as bamboo.',
    'Bamboo bends in the wind and does not break. Carvers have shaped it in Yixing clay for centuries, and zisha suits black tea.',
    2.8, 7, 130000),
  pot('lotus', 'Lotus', 'lotus', '#9A5A44', 'Red zisha', 'rare',
    'Petals rise around the body to a lotus bud on the lid.',
    'The lotus grows out of mud and opens clean. Its petals rise to a bud on the lid, and the red clay lifts the aroma of oolong.',
    4, 10, 300000),
  pot('dragon', 'Dragon', 'dragon', '#3A2622', 'Black clay, gold dragon', 'legendary',
    'A gold dragon coils around black clay, its pearl on the lid.',
    'A gold dragon wraps the pot from handle to spout, its pearl on the lid. Black clay holds the heat that roasted oolongs and ripe pu’er love.',
    6.8, 16, 900000),
  pot('celadon', 'Moon Ru', 'celadon', '#B4CFD0', 'Ru kiln celadon', 'legendary',
    'Sky-blue celadon with a fine crackle and a gold rim.',
    'Ru ware from the Northern Song is among the rarest ceramics in the world; fewer than a hundred pieces survive. This pot is new, glazed after them in the colour of the sky after rain, and green and white teas stay tender in it.',
    11, 25, 1600000),
];

export const CHABAN = {
  id: 'chaban', name: 'Chaban tray', kind: 'tray', tier: 'common', art: { icon: 'chaban' }, material: 'Wooden grid',
  fact: 'A slatted tray for gongfu brewing, where you pour freely.',
  story: 'In gongfu brewing water is poured over the pot to keep it hot, and the first rinse is poured away. The slats let it all drain through.',
  seal: '盘', zps: 1.2, tap: 3, price: 150000,
};

export const SHELF = {
  id: 'shelf', name: 'Bamboo tea shelf', kind: 'shelf', tier: 'common', art: { icon: 'shelf' }, material: 'Carved bamboo',
  fact: 'A little bamboo stand beside the table. Room for a third tea.',
  story: 'Tea likes a dry, airy place away from strong smells. A small bamboo shelf keeps a favourite tea close at hand, ready for the next brew.',
  seal: '架', zps: 0, tap: 0, price: 500000,
};

export const TEAWARE = [...VESSELS, CHABAN, SHELF];

// ---- Cups ------------------------------------------------------------------------------------

const cup = (id, name, tier, material, fact, price, zps, shape, pattern, glaze, shade, line, inside) =>
  ({ id, name, tier, material, fact, price, zps, shape, pattern, glaze, shade, line, inside });

export const CUPS = [
  cup('clay', 'Clay cup', 'common', 'Fired clay', 'Where every tea habit starts. Simple, warm, a little chipped.', 0, 0.1, 'round', 'clay', '#C27D55', '#A3603D', '#7E4A30', '#EAD6B8'),
  cup('dehua', 'Dehua white', 'common', 'White porcelain', 'Blanc de Chine from Dehua, thin enough to let the light through.', 250, 0.15, 'tulip', 'plain', '#FBFAF4', '#E9E6DA', '#BDB8A8', '#EFEBDD'),
  cup('blueWhite', 'Blue and white', 'common', 'Jingdezhen porcelain', 'Cobalt painted under the glaze, the way Jingdezhen has for 700 years.', 800, 0.25, 'flared', 'blueClouds', '#F2F6F8', '#DCE6EC', '#5D7FA8', '#E6EEF2'),
  cup('longquan', 'Longquan celadon', 'common', 'Jade-green glaze', 'A soft jade-green glaze pooled over carved lotus petals.', 4000, 0.4, 'round', 'lotusPetals', '#A9CDB4', '#8DB79B', '#5E8C74', '#BEDAC6'),
  cup('zisha', 'Zisha cup', 'common', 'Purple clay', 'Unglazed Yixing clay that slowly drinks in the tea.', 12000, 0.6, 'cylinder', 'seal', '#7A4638', '#62362B', '#46251C', '#8E5A4A'),
  cup('famille', 'Famille rose', 'common', 'Enamelled porcelain', 'Peonies in soft pink enamel, a favourite of the Qing court.', 30000, 0.9, 'bell', 'peonies', '#FBF5EC', '#EDE2D2', '#B98F8A', '#F4ECE0'),
  cup('jian', 'Hare’s fur', 'rare', 'Jian black glaze', 'Song dynasty tenmoku from the Jian kilns, streaked like fur.', 80000, 1.4, 'conical', 'haresFur', '#2A1E1A', '#1C1311', '#120B09', '#3A2A22'),
  cup('ru', 'Ru crackle', 'rare', 'Ru kiln glaze', 'Sky-blue Song glaze, its fine crackle deepening with every cup.', 200000, 2.4, 'lowBowl', 'crackle', '#B4CFD0', '#98B8BB', '#7C9EA2', '#C8DDDE'),
  cup('cloisonne', 'Cloisonné', 'rare', 'Enamel and gold wire', 'Gold wire and turquoise enamel, fired again and again in Beijing.', 450000, 3.5, 'tulip', 'cloisonne', '#2FA3A8', '#22878C', '#C8962E', '#E9D9A8'),
  cup('mended', 'Gold-mended', 'legendary', 'Old glaze, new gold', 'Broken long ago and mended with lacquer and gold. Lovelier for it.', 900000, 5.5, 'round', 'goldCracks', '#39424E', '#2B333D', '#1C222A', '#4A5563'),
  cup('chicken', 'Chicken cup', 'legendary', 'Ming doucai', 'The Ming emperor’s little cup. One sold for $36 million in 2014.', 1500000, 8, 'lowBowl', 'chicken', '#FAF6EA', '#EBE4D2', '#A89E86', '#F3EEDF'),
  cup('jade', 'Hetian jade', 'legendary', 'Carved white jade', 'Cut from a single river stone, with two small ears.', 2500000, 11, 'eared', 'jadeClouds', '#EEEBDD', '#DAD5C2', '#A9A38C', '#F6F4EC'),
];

// A longer story for a cup's card (web version only; iOS cups have just the fact).
export const CUP_STORY = {
  clay: 'The cat’s own first cup. Plain fired clay, warm in the hand, darker with every tea.',
  dehua: 'Dehua in Fujian has made white porcelain since the Ming. Europe called it blanc de Chine and tried for years to copy it.',
  blueWhite: 'The cobalt came from Persia along the Silk Road. Jingdezhen painted it under the glaze, and the whole world wanted it.',
  longquan: 'Longquan fired celadon for a thousand years, chasing the look of jade. Where the glaze pools, the carved petals show darker.',
  zisha: 'Yixing clay is never glazed, so it keeps a little of every tea. Brew one tea in it, and the cup starts to smell of it.',
  famille: 'Famille rose reached the Qing court in the early 1700s, with a new pink made from gold. Each petal goes from deep to pale.',
  jian: 'Song scholars held tea contests, whisking tea to a white foam. The black Jian glaze showed the foam best. Japan calls these bowls tenmoku.',
  ru: 'The Ru kiln fired for the Song court for only about twenty years. Fewer than a hundred pieces survive, and the crackle was their charm.',
  cloisonne: 'Gold wire is bent into tiny cells, filled with enamel, fired again and again and polished smooth. Beijing made it for the Ming emperors.',
  mended: 'Kintsugi: a broken cup is joined with lacquer and the seams are dusted with gold. The cracks become part of its story.',
  chicken: 'Painted for the Chenghua emperor: a hen and her chicks under a rooster. Blue outlines under the glaze, colours filled in over it.',
  jade: 'Hetian jade comes from river stones below the Kunlun mountains. The whitest is called mutton fat, and it feels warm in the hand.',
};

export const CUP_PLACES = 3;

// ---- Teas ------------------------------------------------------------------------------------
// Effects: { zps }, { tap }, { pot } (% more zen from a pot brewed on the timer; was meditation in iOS, then the tea of the day,
// which the user found pointless for a tea),
// { away } (% more income while away).

const tea = (id, name, glyph, group, style, region, jar, tags, fact, story, effect, price, restHours = 0) =>
  ({ id, name, glyph, group, style, region, jar, tags, fact, story, effect, price, restHours });
const J = (shape, body, lid, ink, mark = 'none') => ({ shape, body, lid, ink: ink || lid, mark });

export const TEAS = [
  tea('longjing', 'Long Jing', '龙', 'greenWhite', 'Green tea', 'Hangzhou, Zhejiang', J('tin', '#CFE3B8', '#9FBF84', '#4E7A38', 'westLake'), ['Nutty', 'Fresh', 'Chestnut'],
    'Flat pan-fired leaves. Nutty and fresh.',
    'Long Jing means Dragon Well. The leaves are pressed flat by hand in hot woks, which gives them their toasty, chestnut sweetness.',
    { zps: 0.1 }, 80),
  tea('milk', 'Milk oolong', '奶', 'oolong', 'Oolong', 'Taiwan', J('round', '#9CC79A', '#EDE6D2', '#4E7A4E', 'leafBalls'), ['Creamy', 'Buttery', 'Sweet', 'Floral'],
    'Creamy and buttery, from the Jin Xuan tea plant.',
    'Made from Jin Xuan, a tea plant bred in Taiwan in the 1980s. Its leaves taste naturally creamy, no milk needed.',
    { tap: 1 }, 150),
  tea('tieguanyin', 'Tieguanyin', '铁', 'oolong', 'Oolong', 'Anxi, Fujian', J('round', '#3F8A64', '#2C6A4A', null, 'clothTie'), ['Floral', 'Orchid', 'Sweet finish'],
    'Floral and orchid-like, with a long sweet finish.',
    'Named after the Iron Goddess of Mercy. The tightly rolled leaves open a little more with every brew, so one handful gives many cups.',
    { zps: 0.2 }, 500),
  tea('baimudan', 'Bai Mu Dan', '丹', 'greenWhite', 'White tea', 'Zhenghe, Fujian', J('tin', '#EFE9D4', '#D2C9AE', '#8A7E5E', 'peony'), ['Floral', 'Melon', 'Mellow'],
    'White Peony: a bud and two leaves, gently dried.',
    'Bai Mu Dan means White Peony. A silver bud and two young leaves are simply withered and dried, and they open in the cup like a flower.',
    { pot: 10 }, 5000),
  tea('jasmine', 'Jasmine pearls', '茉', 'greenWhite', 'Green tea', 'Fuzhou, Fujian', J('tin', '#F1ECF4', '#D2C8DC', '#8A7AA6', 'jasmine'), ['Jasmine', 'Sweet', 'Fresh'],
    'Green tea rolled into pearls and scented with jasmine.',
    'Jasmine opens at night, so the tea is layered with fresh blossoms over several nights. Each pearl unrolls slowly in the water.',
    { zps: 0.3 }, 10000),
  tea('dahongpao', 'Da Hong Pao', '岩', 'oolong', 'Rock oolong', 'Wuyi, Fujian', J('round', '#6E4B33', '#4B3122', null, 'redSeal'), ['Roasted', 'Mineral', 'Warming'],
    'Rock oolong. Roasted, mineral, warming.',
    'Big Red Robe. Legend says an emperor sent red robes to drape the bushes whose tea had cured his mother.',
    { tap: 2 }, 16000),
  tea('ginseng', 'Ginseng oolong', '参', 'oolong', 'Oolong', 'Taiwan and Fujian', J('tin', '#6E8A46', '#4E6A30', '#3E5A26', 'ginseng'), ['Sweet', 'Herbal', 'Licorice'],
    'Rolled with ginseng and licorice. Sweet and herbal.',
    'Oolong leaves rolled in ginseng and licorice root. The coating dissolves first, so the early cups are sweet and the later ones taste of oolong.',
    { pot: 20 }, 25000),
  tea('yinzhen', 'Bai Hao Yin Zhen', '银', 'greenWhite', 'White tea', 'Fuding, Fujian', J('tin', '#E4E4E2', '#C2C4C6', '#6E7076', 'needles'), ['Honey', 'Hay', 'Delicate'],
    'Silver needle buds. Honey and hay, very delicate.',
    'Silver Needle is made only from unopened buds covered in fine white down. They are just withered and dried, nothing else.',
    { away: 15 }, 45000),
  tea('biluochun', 'Bi Luo Chun', '碧', 'greenWhite', 'Green tea', 'Lake Tai, Jiangsu', J('tin', '#DDEBC6', '#B4CC98', '#5E8A44', 'spiral'), ['Fruity', 'Floral', 'Fresh'],
    'Tiny leaves rolled into spirals like snail shells.',
    'Green Snail Spring. The tiny leaves are rolled into spirals, and the bushes grow among fruit trees by Lake Tai.',
    { tap: 3 }, 60000),
  tea('dianhong', 'Dian Hong', '滇', 'black', 'Black tea', 'Fengqing, Yunnan', J('tall', '#9A3A26', '#6E2618', '#9A3A26', 'goldBand'), ['Malty', 'Cocoa', 'Sweet potato'],
    'Golden-tipped black tea from Yunnan\'s big-leaf trees.',
    'Dian is an old name for Yunnan. Its big-leaf tea trees give golden buds and a malty, cocoa sweetness.',
    { zps: 0.6 }, 90000),
  tea('maofeng', 'Huangshan Mao Feng', '峰', 'greenWhite', 'Green tea', 'Anhui', J('tin', '#E6EFD8', '#C2D4A8', '#6A8A4A', 'mountainPine'), ['Orchid', 'Sweet', 'Light'],
    'A downy bud and leaf from the misty Yellow Mountains.',
    'Yellow Mountain Fur Peak. It grows in the mists of Huangshan, and the fine hairs on its buds give it its name.',
    { pot: 30 }, 120000),
  tea('dongding', 'Dong Ding', '凍', 'oolong', 'Oolong', 'Nantou, Taiwan', J('round', '#6A6E3E', '#4C5028', null, 'bambooTag'), ['Toasty', 'Nutty', 'Honey'],
    'Rolled and roasted, from Frozen Summit.',
    'Dong Ding means Frozen Summit, a mountain in Nantou said to be so slippery that climbers went up on tiptoe. Its rolled leaves are roasted over charcoal.',
    { zps: 0.8 }, 170000),
  tea('lapsang', 'Lapsang Souchong', '正', 'black', 'Black tea', 'Wuyi, Fujian', J('tall', '#3E2A22', '#2A1A14', '#3E2A22', 'smoked'), ['Smoky', 'Pine', 'Longan'],
    'Dried over pinewood fires. Smoky like a campfire.',
    'Dried over smouldering pinewood, which gives it its campfire smoke. It is often called the first black tea.',
    { away: 25 }, 240000),
  tea('keemun', 'Keemun', '祁', 'black', 'Black tea', 'Qimen, Anhui', J('tall', '#6E2230', '#4A1620', '#6E2230', 'orchid'), ['Fruity', 'Floral', 'Hint of smoke'],
    'Fruity and floral, a classic of breakfast blends.',
    'Qimen county began making black tea in 1875. Its winey, orchid-like aroma was long the heart of English Breakfast blends.',
    { pot: 40 }, 300000),
  tea('jinjunmei', 'Jin Jun Mei', '金', 'black', 'Black tea', 'Wuyi, Fujian', J('tin', '#C8502E', '#8A3A1E', '#7A2E16', 'goldEyebrows'), ['Honey', 'Fruity', 'Smooth'],
    'Golden Eyebrow, made only from tiny buds.',
    'Golden Eyebrow was first made in 2005 in the Wuyi Mountains, from tiny buds alone. It takes tens of thousands of buds for one pound.',
    { tap: 6 }, 380000),
  tea('beauty', 'Oriental Beauty', '美', 'oolong', 'Oolong', 'Hsinchu, Taiwan', J('round', '#B07A42', '#84562C', null, 'cicada'), ['Honey', 'Muscat', 'Ripe fruit'],
    'Bitten by tiny leafhoppers, which make it taste of honey.',
    'In summer tiny leafhoppers nibble the leaves. The plant answers with new aromas, and the tea tastes of honey and muscat grapes.',
    { away: 35 }, 500000),
  tea('shou', 'Shou pu’er', '熟', 'puer', 'Ripe pu’er', 'Menghai, Yunnan', J('cake', '#4A2E22', '#2E1C14', '#B8322A', 'printed'), ['Earthy', 'Woody', 'Smooth'],
    'Dark and earthy, smooth like old wood.',
    'Ripe pu’er is piled and fermented for weeks, a method developed in the 1970s, so it tastes deep and mellow without decades of waiting.',
    { zps: 1.4 }, 650000),
  tea('sheng', 'Sheng pu’er', '生', 'puer', 'Raw pu’er', 'Xishuangbanna, Yunnan', J('cake', '#8C8456', '#6E6840', '#3E7A4E', 'printed'), ['Fresh', 'Apricot', 'Bittersweet'],
    'Rests a day after unpacking, then shows its best.',
    'Raw pu’er is pressed into cakes and changes for decades, like wine. Yours rests a day before its first proper brew.',
    { zps: 2 }, 850000, 24),
  tea('oldtree', 'Old tree sheng', '古', 'puer', 'Raw pu’er', 'Lincang, Yunnan', J('cake', '#7A7448', '#5A5634', '#2E6A44', 'bambooLeaf'), ['Deep', 'Honey', 'Long finish'],
    'From tea trees hundreds of years old. Rests a day first.',
    'Picked from tea trees hundreds of years old in Yunnan’s mountain forests. Deep roots give a long, sweet aftertaste. Like all raw pu’er it rests a day first.',
    { away: 50 }, 1000000, 24),
];

export const TEA_GROUPS = ['oolong', 'greenWhite', 'black', 'puer'];
export const TEA_GROUP_NAMES = { oolong: 'Oolong', greenWhite: 'Green and white', black: 'Black (red tea)', puer: 'Pu’er' };
export const MAX_TEA_SLOTS = 3;
/// Every tea owned adds this to all zen.
export const COLLECTION_BONUS = 0.02;

// ---- Wardrobe --------------------------------------------------------------------------------
// Colours from design/Wardrobe.dc.html; prices and Royal Violet's jade beads from CLAUDE.md.
// `earnedDays`: never sold, given after that many days with the tea of the day.

const robe = (id, name, tier, c, d, t, price, extra = {}) => ({ id, name, tier, c, d, t, price, ...extra });

export const ROBES = [
  robe('saffron', 'Saffron', 'common', '#EBA640', '#B8701F', '#7E2A1A', 0),
  robe('jade', 'Jade', 'common', '#5E9C82', '#3F7563', '#F2D58A', 1500),
  robe('midnight', 'Midnight', 'common', '#4A5A8C', '#2F3B63', '#D9A04A', 3000),
  robe('lantern', 'Lantern', 'common', '#C8452E', '#8E2C1C', '#F2B652', 4500),
  robe('peach', 'Peach', 'common', '#F4A6BE', '#D9728F', '#FFF4F7', 6000),
  robe('cloud', 'Cloud', 'common', '#EEF1F5', '#B9C3D2', '#7B9CC4', 7500),
  robe('emerald', 'Deep Emerald', 'rare', '#1F6B4A', '#0B3524', '#E8C46A', 200000, { p: 'waves', b: true, bc: '#8A4B33', bs: '#5A2E1E', pc: '#E8C46A' }),
  robe('violet', 'Royal Violet', 'rare', '#7A3FC4', '#43207A', '#F2D58A', 400000, { p: 'clouds', b: true, bc: '#5E9C82', bs: '#3F7563', pc: '#F2D58A' }),
  robe('celestial', 'Celestial', 'rare', '#F2C94C', '#B8861E', '#C8452E', 700000, { p: 'chars', b: true, bc: '#F7F2E8', bs: '#B9AE9A', pc: '#C8452E', c1: '天', c2: '光' }),
  robe('dragon', 'Dragon', 'legendary', '#4A3170', '#1E1430', '#C99A2E', 1000000, { p: 'dragon', b: true, bc: '#A3161A', bs: '#4E080A', pc: '#F4EFE6', c1: '龍', c2: '禪' }),
  robe('phoenix', 'Phoenix', 'legendary', '#A3161A', '#4E080A', '#F2C94C', 1200000, { p: 'phoenix', b: true, bc: '#E2B347', bs: '#9A7420', pc: '#4FA37A', c1: '鳳', c2: '福' }),
  robe('ink', 'Ink', 'legendary', '#2B2826', '#0C0B0A', '#D8402F', 1300000, { p: 'inkl', b: true, bc: '#2E2E30', bc2: '#6E7378', bc3: '#A3A6A8', bs: '#1A1A1C', pc: '#C9CDD0', glint: true, c1: '墨' }),
  // A long black coat with its dark shades, green code falling behind him and now and then down the hem
  // (web version only, the user's idea; a legendary skin with the shades built in since Dec 9, 2026: 3M shown).
  robe('code', 'Code', 'legendary', '#1C1F1D', '#050605', '#151816', 1500000, { p: 'code', b: true, bc: '#141715', bc2: '#24352B', bc3: '#3BE07A', bs: '#050605', pc: '#3BE07A', glint: true }),
  robe('zenith', 'Zenith', 'legendary', '#F4F6FA', '#B9C2D3', '#9B6BFF', 0, { p: 'neon', b: true, bc: '#EAF7FF', bc2: '#9B6BFF', bc3: '#4FE3F0', bs: '#6A4FD0', pc: '#4FE3F0', glint: true, c1: '禪', earnedDays: 90, rarest: true }),
];

export const ACCESSORY_SLOTS = ['head', 'face', 'hand'];

export const ACCESSORIES = [
  { id: 'nightcap', slot: 'head', name: 'Night cap', price: 250 },
  { id: 'bow', slot: 'head', name: 'Bow', price: 250 },
  { id: 'straw', slot: 'head', name: 'Straw hat', price: 300 },
  { id: 'blossom', slot: 'head', name: 'Blossom', price: 350 },
  { id: 'catears', slot: 'head', name: 'Cat ears', price: 400 },
  { id: 'crown', slot: 'head', name: 'Plum crown', price: 450 },
  { id: 'steamer', slot: 'head', name: 'Steamer lid', price: 500 },
  { id: 'pins', slot: 'head', name: 'Jade pins', price: 800 },
  { id: 'mask', slot: 'face', name: 'Sleep mask', price: 200 },
  { id: 'sesame', slot: 'face', name: 'Sesame seeds', price: 200 },
  { id: 'glasses', slot: 'face', name: 'Glasses', price: 300 },
  { id: 'moustache', slot: 'face', name: 'Curly moustache', price: 300 },
  { id: 'hearts', slot: 'face', name: 'Heart shades', price: 350 },
  { id: 'goatee', slot: 'face', name: 'Goatee', price: 400 },
  { id: 'monocle', slot: 'face', name: 'Gold monocle', price: 500 },
  { id: 'butterfly', slot: 'face', name: 'Butterfly', price: 600 },
  { id: 'master', slot: 'face', name: 'Old master', price: 0, earnedDays: 30 },
  { id: 'cup', slot: 'hand', name: 'Teacup', price: 150 },
  { id: 'fan', slot: 'hand', name: 'Fan', price: 350 },
  { id: 'scroll', slot: 'hand', name: 'Scroll', price: 400 },
  { id: 'flute', slot: 'hand', name: 'Bamboo flute', price: 600 },
  // Made from a guest's gifts (js/core/guests.js): ten of them and the item is Bun's. Never sold.
  { id: 'sprig', slot: 'hand', name: 'Bamboo sprig', price: 0, earnedGifts: ['panda', 10] },
  { id: 'lotushat', slot: 'head', name: 'Lotus leaf hat', price: 0, earnedGifts: ['frog', 10] },
  { id: 'feather', slot: 'head', name: 'Blue feather', price: 0, earnedGifts: ['bird', 10] },
];

// ---- Tea pets --------------------------------------------------------------------------------
// The clay figure on the tea table that the last tea is poured over. The toad is everyone's; a best
// friend (js/core/guests.js) leaves a clay figure of themselves, and either can stand there.
export const TEA_PETS = [
  { id: 'toad', name: 'Money toad', fact: 'A clay toad with a coin in its mouth, for wealth. Tea poured over it darkens it.' },
  { id: 'panda', name: 'Clay panda', fact: 'A best friend’s gift: the panda in purple clay, holding its bamboo.', earnedGuest: ['panda', 3] },
  { id: 'frog', name: 'Clay frog', fact: 'A best friend’s gift: the frog in purple clay, smiling.', earnedGuest: ['frog', 3] },
  { id: 'bird', name: 'Clay bluebird', fact: 'A best friend’s gift: the bluebird in purple clay, round as a pebble.', earnedGuest: ['bird', 3] },
];

// ---- Decor -----------------------------------------------------------------------------------
// Plants and pots from the iOS catalogue (Game/Decor.swift), art in js/art/decor.js. Only looks, no
// stats: a zen sink, bought at once with no parcel. Any plant stands in any pot. `board`: the pot a
// plant's card shows it in, as on the decor board. Starters cost nothing and are always owned.

const plant = (id, name, tier, price, board, fact, bonus) => ({ id, name, kind: 'plant', tier, price, board, fact, bonus });
// The plant in the room gives its bonus (Dec 9, 2026, the user's call: "plants dearer, and a bonus for having
// them in the room"), web version only: `bonus` is [what, percent]; what: zps (zen/sec), tap (per tap), away
// (income while away), pot (infusions on a timer), guest (tea with guests), daily (the tea of the day), all.
// Prices about ten times iOS's for commons and rares, like the robes; the lotus as it was.
export const PLANTS = [
  // Prices raised again on Dec 9, 2026 (the user's call: "plants give bonuses, so they should cost more"): a
  // percentage grows with everything else, so a common at a few thousand paid back within the hour.
  // The game starts with an empty pot (Dec 9, 2026, the user's call: the first plant is bought, not given).
  plant('none', 'No plant', 'common', 0, 'cobalt', 'Nothing grows here yet.', null),
  plant('pine', 'Pine bonsai', 'common', 10000, 'cobalt', 'Pines are the classic bonsai: evergreen, patient and a little stubborn.', ['away', 5]),
  plant('maple', 'Red maple', 'common', 20000, 'stone', 'Its leaves turn red every autumn, even in a pot this small.', ['tap', 10]),
  plant('money', 'Money tree', 'common', 30000, 'celadon', 'Its braided trunk is said to keep good fortune from slipping away.', ['zps', 10]),
  plant('jade', 'Jade plant', 'common', 40000, 'yixing', 'Thick round leaves like little coins. It forgives a missed watering.', ['away', 15]),
  plant('ficus', 'Ficus ginseng', 'common', 50000, 'terracotta', 'Its fat roots sit above the soil, like a small old man resting.', ['pot', 15]),
  plant('bamboo', 'Lucky bamboo', 'rare', 500000, 'porcelain', 'Not a true bamboo at all, but it grows happily for years in a pot.', ['zps', 20]),
  plant('orchid', 'Moth orchid', 'rare', 800000, 'celadon', 'A moth orchid can stay in flower for months.', ['guest', 30]),
  plant('plum', 'Plum blossom', 'rare', 1200000, 'stone', 'Plum blossom opens in late winter, the first flower of the year.', ['daily', 40]),
  plant('lotus', 'Lotus bowl', 'legendary', 3000000, 'copper', 'The lotus rises from the mud and opens clean. Monks have loved it for that.', ['all', 15]),
  // A close friend's gift (`earnedGuest`: the guest and the friendship level). Never sold.
  { ...plant('grove', 'Panda’s bamboo', 'rare', 0, 'stone', 'Real bamboo, the kind pandas eat. A new shoot comes up every spring.', ['tap', 25]), earnedGuest: ['panda', 2] },
  { ...plant('iris', 'Frog’s iris', 'rare', 0, 'celadon', 'Irises grow at the edge of ponds, where frogs sit and sing.', ['pot', 30]), earnedGuest: ['frog', 2] },
  { ...plant('camellia', 'Bluebird’s camellia', 'rare', 0, 'porcelain', 'Camellias flower in winter. The tea bush is one of them.', ['guest', 40]), earnedGuest: ['bird', 2] },
];

const decorPot = (id, name, tier, price, fact) => ({ id, name, kind: 'pot', tier, price, fact });
export const POTS = [
  // No pot to start with (the user's call, Dec 9, 2026): the cobalt pot comes with the first plant, never sold alone.
  decorPot('none', 'No pot', 'common', 0, 'The first plant comes with a cobalt pot.'),
  { ...decorPot('cobalt', 'Cobalt glaze', 'common', 0, 'Cobalt blue glaze with waves running round the side.'), withFirstPlant: true },
  decorPot('stone', 'Mountain stone', 'common', 250, 'Rough mountain stone, cool and heavy.'),
  decorPot('yixing', 'Yixing clay', 'common', 450, 'The same clay as the best teapots, left unglazed.'),
  decorPot('celadon', 'Celadon', 'rare', 10000, 'A soft green glaze from the old kilns, made to look like jade.'),
  decorPot('copper', 'Old copper', 'rare', 18000, 'Old copper, gone green and brown with years of rain.'),
  decorPot('porcelain', 'Blue and white', 'rare', 30000, 'Cobalt flowers painted by hand on white porcelain.'),
  decorPot('dragon', 'Gold dragon', 'legendary', 1800000, 'A golden dragon coiled round a dark glaze.'),
];

// Cushions, rugs, tea tables, chaban trays and tea shelves (iOS Game/Decor.swift; Zen Bun Plus's moon
// pieces left out). Tables and trays are only looks: the chaban in Teaware keeps its stats and slot,
// and tray and shelf looks are bought only once the chaban or the shelf is (they can be tried before).
// The Cloud seat can't be bought: it's Bun's from Cloud Bun (`earnedLevel`, 0-based).
const deco = (kind) => (id, name, tier, price, fact, extra = {}) => ({ id, name, kind, tier, price, fact, ...extra });
const cushion = deco('cushion'), rug = deco('rug'), tbl = deco('table'), tray = deco('tray'), shelf = deco('shelf');
export const CUSHIONS = [
  cushion('red', 'Red zafu', 'common', 0),
  cushion('straw', 'Straw mat', 'common', 350),
  cushion('indigo', 'Indigo clouds', 'rare', 8000),
  cushion('saffron', 'Saffron silk', 'rare', 14000),
  cushion('ink', 'Ink and cinnabar', 'rare', 22000),
  cushion('lotus', 'Lotus seat', 'rare', 35000),
  cushion('imperial', 'Imperial cushion', 'legendary', 2200000),
  cushion('cloud', 'Cloud seat', 'legendary', 0, undefined, { earnedLevel: 4 }),
  // A friend's gift (js/core/guests.js): the guest's own cushion, for Bun.
  cushion('panda', 'Panda’s cushion', 'rare', 0, 'Pink as a peach, with bamboo stitched round the side.', { earnedGuest: ['panda', 1] }),
  cushion('lily', 'Lily pad', 'rare', 0, 'The frog’s own seat, still a little damp from the pond.', { earnedGuest: ['frog', 1] }),
  cushion('sky', 'Bluebird’s cushion', 'rare', 0, 'Sky blue, with blue feathers sewn round it.', { earnedGuest: ['bird', 1] }),
];
export const RUGS = [
  rug('none', 'No rug', 'common', 0),
  rug('redGold', 'Red and gold rug', 'rare', 18000),
  rug('ivory', 'Ivory silk', 'rare', 40000),
  rug('ink', 'Ink and gold', 'rare', 60000),
  rug('twilight', 'Twilight silk', 'rare', 90000),
  rug('imperialJade', 'Imperial jade', 'legendary', 1900000),
  rug('goldenCloud', 'Golden clouds', 'legendary', 2400000),
];
export const TABLES = [
  tbl('lowWood', 'Low tea table', 'common', 0, 'Old wood, low enough to sit at on the floor.'),
  tbl('bamboo', 'Bamboo table', 'common', 450, 'Light, springy and quick to dry after a spill.'),
  tbl('rosewood', 'Carved rosewood', 'rare', 15000, "Curved legs and a cloud-cut apron, in the old furniture makers' manner."),
  tbl('lacquer', 'Red lacquer', 'rare', 28000, 'Coat after coat of lacquer, each one left to cure before the next.'),
  tbl('stone', 'Stone slab', 'rare', 45000, 'A rough slab on two blocks. Heavy, cool and in no hurry.'),
  tbl('root', 'Old root table', 'legendary', 2000000, 'Cut from a single old root, its one crack mended with gold.'),
];
export const TRAYS = [
  tray('slatted', 'Slatted wood', 'common', 0, 'Spilled tea runs between the slats, and nobody minds.'),
  tray('bamboo', 'Bamboo tray', 'common', 600, 'Pale bamboo that slowly turns golden with years of tea.'),
  tray('stone', 'Black stone', 'rare', 16000, 'Dark stone with carved waves. The tea shows up beautifully on it.'),
  tray('celadon', 'Celadon tray', 'rare', 32000, 'A jade-green glaze with a fine crackle.'),
  tray('goldLacquer', 'Gold lacquer', 'legendary', 1600000, 'Black lacquer with clouds in gold. Almost too good to spill on.'),
];
export const SHELVES = [
  shelf('bamboo', 'Bamboo shelf', 'common', 0, 'Poles lashed with twine and boards of split bamboo.'),
  shelf('teak', 'Teak étagère', 'common', 650, 'Warm teak under a softly arched top rail.'),
  shelf('rosewood', 'Rosewood curio shelf', 'rare', 18000, 'Niches of different sizes, so every treasure gets its own.'),
  shelf('redLacquer', 'Red lacquer cabinet', 'rare', 36000, 'Lacquer and fine gold lines, with a little drawer for the tea scoop.'),
  shelf('blackGold', 'Black and gold', 'legendary', 1700000, 'Black lacquer under a tiny upturned roof, gold clouds along its base.'),
];

export const DECOR_KINDS = ['plant', 'pot', 'cushion', 'rug', 'table', 'tray', 'shelf'];
export const DECOR_NAMES = { plant: 'Plants', pot: 'Pots', cushion: 'Cushions', rug: 'Rugs', table: 'Tea tables', tray: 'Chaban trays', shelf: 'Tea shelves' };
export const DECOR_NOTES = {
  plant: 'The one in the room gives its bonus', pot: 'Any pot holds any plant', cushion: 'Bun sits on it', rug: 'Under Bun, wherever he goes',
  table: 'Everything stays in its place', tray: 'New looks for your chaban', shelf: 'New looks for your tea shelf',
};

// The tea house's own room (iOS DecorItem thWall … thPlants): sold only there, from the little house
// button in its HUD row, with goals of their own. Ids are the art's keys (tools/gen_places.py).
const th = (kind) => (id, name, tier, price) => ({ id, name, kind, tier, price });
const thWall = th('thWall'), thFloor = th('thFloor'), thShelves = th('thShelves'), thFrame = th('thFrame');
const thTopper = th('thTopper'), thWindow = th('thWindow'), thLamps = th('thLamps'), thPlants = th('thPlants');
export const TEA_HOUSE = {
  thWall: [thWall('plaster', 'Plaster', 'common', 0), thWall('earth', 'Clay', 'common', 300), thWall('boards', 'Wooden boards', 'common', 400),
    thWall('bamboo', 'Bamboo', 'common', 500), thWall('shoji', 'Paper screens', 'rare', 12000), thWall('panels', 'Walnut panels', 'rare', 20000),
    thWall('ebony', 'Black wood', 'rare', 30000), thWall('goldLeaf', 'Gold leaf', 'legendary', 2200000)],
  thFloor: [thFloor('wood', 'Warm wood', 'common', 0), thFloor('ash', 'Pale ash', 'common', 350), thFloor('bamboo', 'Bamboo boards', 'common', 450),
    thFloor('darkWood', 'Dark wood', 'rare', 15000), thFloor('redLacquer', 'Red lacquer', 'rare', 45000), thFloor('blackLacquer', 'Black lacquer', 'legendary', 1800000)],
  thShelves: [thShelves('walnut', 'Walnut', 'common', 0), thShelves('bamboo', 'Bamboo', 'common', 600), thShelves('lacquer', 'Red lacquer', 'rare', 35000),
    thShelves('blackGold', 'Black and gold', 'legendary', 2000000)],
  thFrame: [thFrame('plain', 'Plain', 'common', 0), thFrame('bamboo', 'Bamboo poles', 'common', 350), thFrame('carved', 'Carved wood', 'rare', 14000),
    thFrame('lacquer', 'Red lacquer', 'rare', 28000), thFrame('gilded', 'Gilded', 'legendary', 1500000)],
  thTopper: [thTopper('none', 'Nothing', 'common', 0), thTopper('blind', 'Bamboo blind', 'common', 300), thTopper('noren', 'Noren curtain', 'common', 450),
    thTopper('eave', 'Tiled roof', 'rare', 16000), thTopper('redEave', 'Red roof with bells', 'rare', 38000), thTopper('goldEave', 'Golden roof', 'legendary', 1700000)],
  thWindow: [thWindow('rain', 'Rain', 'common', 0), thWindow('snow', 'Snow', 'rare', 20000), thWindow('sakura', 'Cherry blossom', 'rare', 30000)],
  thLamps: [thLamps('paper', 'Paper', 'common', 0), thLamps('bamboo', 'Bamboo shades', 'common', 350), thLamps('silk', 'Silk', 'common', 400),
    thLamps('copper', 'Copper', 'rare', 14000), thLamps('palace', 'Palace', 'rare', 50000), thLamps('lotus', 'Glass lotus', 'legendary', 1600000)],
  thPlants: [thPlants('none', 'No plants', 'common', 0), thPlants('ivy', 'Ivy', 'common', 500), thPlants('wisteria', 'Wisteria', 'rare', 60000)],
};
export const TH_KINDS = Object.keys(TEA_HOUSE);
Object.assign(DECOR_NAMES, {
  thWall: 'Walls', thFloor: 'Floors', thShelves: 'Shelves', thFrame: 'Window frames', thTopper: 'Above the window',
  thWindow: 'Outside', thLamps: 'Lamps', thPlants: 'Hanging plants',
});
Object.assign(DECOR_NOTES, {
  thWall: 'Around the window', thFloor: 'Under everything', thShelves: 'The cabinet and the window take their wood',
  thFrame: 'Round the glass, never across it', thTopper: 'A blind, a curtain or a little roof', thWindow: 'The season in the garden',
  thLamps: 'Each casts its own light', thPlants: 'Hanging from the beam',
});

export const DECOR = { plant: PLANTS, pot: POTS, cushion: CUSHIONS, rug: RUGS, table: TABLES, tray: TRAYS, shelf: SHELVES, ...TEA_HOUSE };
export const ALL_DECOR_KINDS = [...DECOR_KINDS, ...TH_KINDS];
/** What stands on the deck (and in the tea house) to start with: the first of each kind. */
export const DECOR_START = Object.fromEntries(ALL_DECOR_KINDS.map((k) => [k, DECOR[k][0].id]));

// ---- Levels ----------------------------------------------------------------------------------

export const LEVELS = [
  { name: 'Raw Dough', qi: 0 },
  { name: 'Rising Dough', qi: 20 },
  { name: 'Steamed Bun', qi: 60 },
  { name: 'Golden Bun', qi: 150 },
  { name: 'Cloud Bun', qi: 300 },
  { name: 'Celestial Bun', qi: 600 },
];

// ---- Lookups ---------------------------------------------------------------------------------

const index = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
export const BY_ID = {
  teaware: index(TEAWARE), cup: index(CUPS), tea: index(TEAS), robe: index(ROBES), accessory: index(ACCESSORIES),
  plant: index(PLANTS), pot: index(POTS), cushion: index(CUSHIONS), rug: index(RUGS), table: index(TABLES), tray: index(TRAYS), shelf: index(SHELVES),
  ...Object.fromEntries(Object.entries(TEA_HOUSE).map(([k, list]) => [k, index(list)])),
};
