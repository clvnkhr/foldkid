const keys = [
  'earlyRoomPond', 'earlyRoomWorkshop', 'earlyRoomWoodland', 'earlyRoomTeddy', 'earlyRoomStudio', 'earlyRoomPairs',
  'earlyRoomActivities', 'earlyStackPrompt', 'earlyCraneLift', 'earlyLayBridgePrompt', 'earlyBridgeBoard', 'earlyOddBalloon',
] as const

type Phrases<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Phrases<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningRoomTranslations = {
  en: dictionary(['Number Pond', 'Build & Roll', 'Woodland Hideout', 'Teddy’s House', 'Picture Studio', 'Pair Parade',
    'Activities', 'Tap the crane to build a tower this tall.', 'Lift a block', 'Lay the planks to help the turtle across.', 'Lay a plank', 'Send the odd one up in the balloon']),
  zh: dictionary(['数字池塘', '建造乐园', '森林藏身处', '小熊的家', '图画工作室', '配对乐园',
    '活动', '点起重机，搭一座同样高的塔。', '吊起积木', '铺好木板，让小乌龟过河。', '铺一块木板', '让不一样的那个坐气球飞走']),
  fr: dictionary(['La mare aux nombres', 'Petits bâtisseurs', 'Cachettes en forêt', 'Chez Nounours', 'Atelier d’images', 'La parade des paires',
    'Activités', 'Touche la grue pour construire une tour aussi haute.', 'Soulève un bloc', 'Pose les planches pour aider la tortue à traverser.', 'Pose une planche', 'Envoie l’intrus dans le ballon']),
  de: dictionary(['Zahlenteich', 'Bauen und Rollen', 'Waldversteck', 'Bei Teddy', 'Bilderwerkstatt', 'Paarparade',
    'Aktivitäten', 'Tippe auf den Kran und bau einen genauso hohen Turm.', 'Heb einen Baustein', 'Leg die Bretter, damit die Schildkröte rüberkommt.', 'Leg ein Brett', 'Schick das unpassende Bild im Ballon nach oben']),
  fa: dictionary(['برکهٔ اعداد', 'کارگاه ساخت‌وساز', 'پناهگاه جنگلی', 'خانهٔ خرس کوچولو', 'کارگاه تصویر', 'رژهٔ جفت‌ها',
    'فعالیت‌ها', 'به جرثقیل بزن و برجی به همین بلندی بساز.', 'یک بلوک بردار', 'تخته‌ها را بگذار تا لاک‌پشت رد شود.', 'یک تخته بگذار', 'شکل متفاوت را با بادکنک به بالا بفرست']),
  ms: dictionary(['Kolam Nombor', 'Bina dan Gerak', 'Persembunyian Rimba', 'Rumah Teddy', 'Studio Gambar', 'Perarakan Pasangan',
    'Aktiviti', 'Ketik kren untuk bina menara setinggi ini.', 'Angkat satu blok', 'Letak papan supaya kura-kura boleh menyeberang.', 'Letak satu papan', 'Terbangkan yang berbeza dengan belon']),
  'zh-HK': dictionary(['數字池塘', '建造樂園', '森林匿埋處', '小熊屋企', '圖畫工作室', '配對樂園',
    '活動', '撳吊臂，砌座一樣高嘅塔。', '吊起一嚿積木', '鋪好木板，等小烏龜過河。', '鋪一塊木板', '等唔同嗰個坐氣球飛走']),
  ja: dictionary(['かずのいけ', 'つくってはしろう', 'もりのかくれんぼ', 'くまちゃんのおうち', 'えのアトリエ', 'ペアのパレード',
    'あそび', 'クレーンをタップして、おなじたかさのタワーをつくろう。', 'ブロックをつむ', 'いたをならべて、カメさんをわたらせよう。', 'いたをおく', 'ちがうものをふうせんでとばそう']),
} as const
