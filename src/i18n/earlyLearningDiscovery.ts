type LocalizedText = readonly [
  en: string, zh: string, fr: string, de: string, fa: string, ms: string, yue: string, ja: string,
]

const strings = {
  earlyShadowSafari: [
    'Shadow Safari', '影子探险', 'Safari des ombres', 'Schatten-Safari',
    'سافاری سایه‌ها', 'Safari Bayang-bayang', '影子探險', 'どうぶつのかげ',
  ],
  earlyWhereBunny: [
    'Where’s Bunny?', '小兔在哪儿？', 'Où est Lapin ?', 'Wo ist Häschen?',
    'خرگوش کوچولو کجاست؟', 'Di Mana Arnab?', '兔仔喺邊度？', 'うさぎはどこ？',
  ],
  earlyAnimalHomes: [
    'Animal Homes', '动物的家', 'Les maisons des animaux', 'Wo Tiere wohnen',
    'خانهٔ حیوانات', 'Rumah Haiwan', '動物嘅屋企', 'どうぶつのおうち',
  ],
  earlySafariPrompt: [
    'Whose shadow is this?', '这是谁的影子？', 'À qui est cette ombre ?', 'Wem gehört dieser Schatten?',
    'این سایهٔ کدام حیوان است؟', 'Bayang-bayang siapa ini?', '呢個係邊隻動物嘅影？', 'だれのかげかな？',
  ],
  earlySafariShadow: [
    'Animal shadow', '动物的影子', 'Ombre d’animal', 'Tierschatten',
    'سایهٔ حیوان', 'Bayang-bayang haiwan', '動物嘅影', 'どうぶつのかげ',
  ],
  earlyBunnyWatch: [
    'Watch where Bunny hides.', '看看小兔躲在哪儿。', 'Regarde où Lapin se cache.', 'Schau, wo sich Häschen versteckt.',
    'ببین خرگوش کجا قایم می‌شود.', 'Lihat di mana Arnab bersembunyi.', '睇吓兔仔匿喺邊度。', 'うさぎがどこにかくれるか見てね。',
  ],
  earlyBunnyFind: [
    'Where did Bunny hide?', '小兔躲在哪儿了？', 'Où Lapin s’est-il caché ?', 'Wo hat sich Häschen versteckt?',
    'خرگوش کجا قایم شد؟', 'Di mana Arnab bersembunyi?', '兔仔匿咗喺邊度？', 'うさぎはどこにかくれたかな？',
  ],
  earlySearchChances: [
    'Search chances left', '剩余寻找机会', 'Essais de recherche restants', 'Übrige Suchversuche',
    'فرصت‌های باقی‌ماندهٔ جست‌وجو', 'Baki peluang mencari', '剩低嘅搜尋機會', 'さがせるのこりのかいすう',
  ],
  earlyMatchingChances: [
    'Matching chances left', '剩余配对机会', 'Essais de correspondance restants', 'Übrige Zuordnungsversuche',
    'فرصت‌های باقی‌ماندهٔ جور کردن', 'Baki peluang memadankan', '剩低嘅配對機會', 'ペアにできるのこりのかいすう',
  ],
  earlyBunniesWatch: [
    'Watch the bunnies hide.', '看看小兔们都躲在哪儿。', 'Regarde où se cachent les lapins.', 'Schau, wo sich die Häschen verstecken.',
    'ببین خرگوش‌ها کجا قایم می‌شوند.', 'Lihat tempat arnab-arnab bersembunyi.', '睇吓啲兔仔匿喺邊度。', 'うさぎたちがどこにかくれるか見てね。',
  ],
  earlyBunniesFind: [
    'Can you find all the bunnies?', '你能找到所有的小兔吗？', 'Peux-tu retrouver tous les lapins ?', 'Findest du alle Häschen?',
    'می‌توانی همهٔ خرگوش‌ها را پیدا کنی؟', 'Boleh cari semua arnab?', '搵唔搵得齊啲兔仔呀？', 'うさぎをみんな見つけられるかな？',
  ],
  earlyBunnyTracks: [
    'Bunny’s tracks', '小兔的脚印', 'Les traces de Lapin', 'Häschens Spuren',
    'رد پای خرگوش', 'Jejak Arnab', '兔仔嘅腳印', 'うさぎのあしあと',
  ],
  earlyBunnyFlower: ['Flower', '花朵', 'Fleur', 'Blume', 'گل', 'Bunga', '花仔', 'おはな'],
  earlyBunnyMushroom: ['Mushroom', '蘑菇', 'Champignon', 'Pilz', 'قارچ', 'Cendawan', '蘑菇', 'きのこ'],
  earlyBunnyLog: ['Log', '木头', 'Tronc', 'Baumstamm', 'کندهٔ درخت', 'Batang kayu', '木頭', 'まるた'],
  earlyBunnyLeaves: ['Leaves', '叶子', 'Feuilles', 'Blätter', 'برگ‌ها', 'Daun', '樹葉', 'はっぱ'],
  earlyBunnyRock: ['Rock', '石头', 'Rocher', 'Stein', 'سنگ', 'Batu', '石頭', 'いし'],
  earlyBunnyByFlower: [
    'Bunny by the flower', '小兔在花旁边', 'Lapin près de la fleur', 'Häschen bei der Blume',
    'خرگوش کنار گل', 'Arnab di tepi bunga', '兔仔喺花仔隔籬', 'おはなのとなりにうさぎ',
  ],
  earlyBunnyByMushroom: [
    'Bunny by the mushroom', '小兔在蘑菇旁边', 'Lapin près du champignon', 'Häschen beim Pilz',
    'خرگوش کنار قارچ', 'Arnab di tepi cendawan', '兔仔喺蘑菇隔籬', 'きのこのとなりにうさぎ',
  ],
  earlyBunnyByLog: [
    'Bunny by the log', '小兔在木头旁边', 'Lapin près du tronc', 'Häschen beim Baumstamm',
    'خرگوش کنار کندهٔ درخت', 'Arnab di tepi batang kayu', '兔仔喺木頭隔籬', 'まるたのとなりにうさぎ',
  ],
  earlyBunnyByLeaves: [
    'Bunny by the leaves', '小兔在叶子旁边', 'Lapin près des feuilles', 'Häschen bei den Blättern',
    'خرگوش کنار برگ‌ها', 'Arnab di tepi daun', '兔仔喺樹葉隔籬', 'はっぱのとなりにうさぎ',
  ],
  earlyBunnyByRock: [
    'Bunny by the rock', '小兔在石头旁边', 'Lapin près du rocher', 'Häschen beim Stein',
    'خرگوش کنار سنگ', 'Arnab di tepi batu', '兔仔喺石頭隔籬', 'いしのとなりにうさぎ',
  ],
  earlyAnimalHomePrompt: [
    'Where could this animal live?', '这只动物可以住在哪儿？', 'Où peut vivre cet animal ?', 'Wo kann dieses Tier leben?',
    'این جانور کجا می‌تواند زندگی کند؟', 'Di manakah haiwan ini boleh tinggal?', '呢隻動物可以住喺邊度？', 'このどうぶつはどこにすんでいるかな？',
  ],
  earlyAnimalHomesRoute: [
    'Help every animal get home.', '送每只动物回家。', 'Aide chaque animal à rentrer chez lui.', 'Bring jedes Tier nach Hause.',
    'به هر جانور کمک کن به خانه‌اش برگردد.', 'Bantu setiap haiwan pulang.', '幫每隻動物返屋企。', 'どうぶつをみんなおうちにかえそう。',
  ],
  earlyAnimalElephant: ['Elephant', '大象', 'Éléphant', 'Elefant', 'فیل', 'Gajah', '大象', 'ぞう'],
  earlyAnimalOctopus: ['Octopus', '章鱼', 'Pieuvre', 'Krake', 'هشت‌پا', 'Sotong kurita', '八爪魚', 'たこ'],
  earlyAnimalPenguin: ['Penguin', '企鹅', 'Manchot', 'Pinguin', 'پنگوئن', 'Penguin', '企鵝', 'ペンギン'],
  earlyAnimalGiraffe: ['Giraffe', '长颈鹿', 'Girafe', 'Giraffe', 'زرافه', 'Zirafah', '長頸鹿', 'きりん'],
  earlyAnimalButterfly: ['Butterfly', '蝴蝶', 'Papillon', 'Schmetterling', 'پروانه', 'Rama-rama', '蝴蝶', 'ちょうちょ'],
  earlyAnimalTurtle: ['Turtle', '乌龟', 'Tortue', 'Schildkröte', 'لاک‌پشت', 'Kura-kura', '龜', 'かめ'],
  earlyAnimalSnail: ['Snail', '蜗牛', 'Escargot', 'Schnecke', 'حلزون', 'Siput', '蝸牛', 'かたつむり'],
  earlyAnimalCrab: ['Crab', '螃蟹', 'Crabe', 'Krabbe', 'خرچنگ', 'Ketam', '蟹', 'かに'],
  earlyAnimalBird: ['Bird', '小鸟', 'Oiseau', 'Vogel', 'پرنده', 'Burung', '雀仔', 'とり'],
  earlyAnimalSpider: ['Spider', '蜘蛛', 'Araignée', 'Spinne', 'عنکبوت', 'Labah-labah', '蜘蛛', 'くも'],
  earlyAnimalCamel: ['Camel', '骆驼', 'Chameau', 'Kamel', 'شتر', 'Unta', '駱駝', 'らくだ'],
  earlyAnimalCow: ['Cow', '奶牛', 'Vache', 'Kuh', 'گاو', 'Lembu', '牛', 'うし'],
  earlyAnimalPolarBear: ['Polar bear', '北极熊', 'Ours polaire', 'Eisbär', 'خرس قطبی', 'Beruang kutub', '北極熊', 'ほっきょくぐま'],
  earlyAnimalFrog: ['Frog', '青蛙', 'Grenouille', 'Frosch', 'قورباغه', 'Katak', '青蛙', 'かえる'],
  earlyAnimalSquirrel: ['Squirrel', '松鼠', 'Écureuil', 'Eichhörnchen', 'سنجاب', 'Tupai', '松鼠', 'りす'],
  earlyHomeNest: ['Nest', '鸟巢', 'Nid', 'Nest', 'لانهٔ پرنده', 'Sarang burung', '雀巢', 'とりのす'],
  earlyHomeWeb: ['Spiderweb', '蜘蛛网', 'Toile d’araignée', 'Spinnennetz', 'تار عنکبوت', 'Sarang labah-labah', '蜘蛛網', 'くものす'],
  earlyHomeSea: ['Sea', '大海', 'Mer', 'Meer', 'دریا', 'Laut', '大海', 'うみ'],
  earlyHomeDesert: ['Desert', '沙漠', 'Désert', 'Wüste', 'بیابان', 'Padang pasir', '沙漠', 'さばく'],
  earlyHomeFarm: ['Farm', '农场', 'Ferme', 'Bauernhof', 'مزرعه', 'Ladang', '農場', 'ぼくじょう'],
  earlyHomeIce: ['Arctic ice', '北极的冰原', 'Banquise de l’Arctique', 'Arktisches Eis', 'یخ قطب شمال', 'Ais Artik', '北極冰原', 'ほっきょくのこおり'],
  earlyHomePond: ['Pond', '池塘', 'Mare', 'Teich', 'برکه', 'Kolam', '池塘', 'いけ'],
  earlyHomeTree: ['Tree', '大树', 'Arbre', 'Baum', 'درخت', 'Pokok', '大樹', 'き'],
} as const satisfies Record<string, LocalizedText>

const column = (index: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7): Record<keyof typeof strings, string> =>
  Object.fromEntries(Object.entries(strings).map(([key, localized]) => [key, localized[index]])) as Record<keyof typeof strings, string>

export const earlyLearningDiscoveryTranslations = {
  en: column(0), zh: column(1), fr: column(2), de: column(3),
  fa: column(4), ms: column(5), 'zh-HK': column(6), ja: column(7),
}
