const keys = [
  'earlyRoomPondTitle', 'earlyRoomWorkshopTitle', 'earlyRoomWoodlandTitle', 'earlyRoomTeddyTitle', 'earlyRoomStudioTitle', 'earlyRoomPairsTitle',
  'earlyRoomActivities', 'earlyStackPrompt', 'earlyCraneLift', 'earlyLayBridgePrompt', 'earlyBridgeBoard', 'earlyOddBalloon',
  'earlySafariTorch', 'earlySafariJournal', 'earlyStudioTurn', 'earlyStudioLinked', 'earlyBalloonCarry',
] as const

type Phrases<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Phrases<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningRoomTranslations = {
  en: dictionary(['Number Pond', 'Build & Roll', 'Woodland Hideout', 'Teddy’s House', 'Picture Studio', 'Pair Parade',
    'Activities', 'Tap the crane to build a tower this tall.', 'Lift a block', 'Lay the planks to help the turtle across.', 'Lay a plank', 'Send the odd one up in the balloon',
    'Sweep the flashlight through the trees. Find the animals in your journal.', 'Animals to find', 'Drag the blue dial until both arrows point the same way.', 'Turn the blue dial. Its little gear turns the other way.', 'Pull the balloon to the picture that is different.']),
  zh: dictionary(['数字池塘', '建造乐园', '森林藏身处', '小熊的家', '图画工作室', '配对乐园',
    '活动', '点起重机，搭一座同样高的塔。', '吊起积木', '铺好木板，让小乌龟过河。', '铺一块木板', '让不一样的那个坐气球飞走',
    '扫动手电筒，找找图鉴里的动物。', '要找的动物', '拖动蓝色转盘，让两个箭头方向一样。', '转动蓝色转盘，小齿轮会朝相反方向转。', '把气球拉到不一样的图案上。']),
  fr: dictionary(['La mare aux nombres', 'Petits bâtisseurs', 'Cachettes en forêt', 'Chez Nounours', 'Atelier d’images', 'La parade des paires',
    'Activités', 'Touche la grue pour construire une tour aussi haute.', 'Soulève un bloc', 'Pose les planches pour aider la tortue à traverser.', 'Pose une planche', 'Envoie l’intrus dans le ballon',
    'Balaye les arbres avec la lampe. Retrouve les animaux du carnet.', 'Animaux à trouver', 'Fais tourner le cadran bleu pour aligner les flèches.', 'Tourne le cadran bleu. Son petit engrenage tourne en sens inverse.', 'Tire le ballon vers l’image différente.']),
  de: dictionary(['Zahlenteich', 'Bauen und Rollen', 'Waldversteck', 'Bei Teddy', 'Bilderwerkstatt', 'Paarparade',
    'Aktivitäten', 'Tippe auf den Kran und bau einen genauso hohen Turm.', 'Heb einen Baustein', 'Leg die Bretter, damit die Schildkröte rüberkommt.', 'Leg ein Brett', 'Schick das unpassende Bild im Ballon nach oben',
    'Leuchte mit der Taschenlampe durch die Bäume. Finde die Tiere im Heft.', 'Gesuchte Tiere', 'Dreh die blaue Scheibe, bis beide Pfeile in dieselbe Richtung zeigen.', 'Dreh die blaue Scheibe. Das kleine Zahnrad dreht sich andersherum.', 'Zieh den Ballon zum Bild, das anders ist.']),
  fa: dictionary(['برکهٔ اعداد', 'کارگاه ساخت‌وساز', 'پناهگاه جنگلی', 'خانهٔ خرس کوچولو', 'کارگاه تصویر', 'رژهٔ جفت‌ها',
    'فعالیت‌ها', 'به جرثقیل بزن و برجی به همین بلندی بساز.', 'یک بلوک بردار', 'تخته‌ها را بگذار تا لاک‌پشت رد شود.', 'یک تخته بگذار', 'شکل متفاوت را با بادکنک به بالا بفرست',
    'با چراغ\u200cقوه میان درخت\u200cها بگرد و جانورهای دفترچه را پیدا کن.', 'جانورهایی که باید پیدا کنی', 'صفحهٔ آبی را بچرخان تا هر دو پیکان هم\u200cسو شوند.', 'صفحهٔ آبی را بچرخان. چرخ\u200cدندهٔ کوچکش برعکس می\u200cچرخد.', 'بادکنک را روی شکل متفاوت بکش.']),
  ms: dictionary(['Kolam Nombor', 'Bina dan Gerak', 'Persembunyian Rimba', 'Rumah Teddy', 'Studio Gambar', 'Perarakan Pasangan',
    'Aktiviti', 'Ketik kren untuk bina menara setinggi ini.', 'Angkat satu blok', 'Letak papan supaya kura-kura boleh menyeberang.', 'Letak satu papan', 'Terbangkan yang berbeza dengan belon',
    'Suluh di celah pokok. Cari haiwan dalam buku.', 'Haiwan untuk dicari', 'Putar dail biru sehingga kedua-dua anak panah menghala ke arah yang sama.', 'Putar dail biru. Gear kecilnya berpusing ke arah bertentangan.', 'Tarik belon ke gambar yang berbeza.']),
  'zh-HK': dictionary(['數字池塘', '建造樂園', '森林匿埋處', '小熊屋企', '圖畫工作室', '配對樂園',
    '活動', '撳吊臂，砌座一樣高嘅塔。', '吊起一嚿積木', '鋪好木板，等小烏龜過河。', '鋪一塊木板', '等唔同嗰個坐氣球飛走',
    '用電筒照吓樹林，搵出圖鑑入面嘅動物。', '要搵嘅動物', '拉住藍色轉盤，等兩個箭嘴指向同一邊。', '轉動藍色轉盤，小齒輪會向相反方向轉。', '拉個氣球去唔同嗰幅圖。']),
  ja: dictionary(['かずのいけ', 'つくってはしろう', 'もりのかくれんぼ', 'くまちゃんのおうち', 'えのアトリエ', 'ペアのパレード',
    'あそび', 'クレーンをタップして、おなじたかさのタワーをつくろう。', 'ブロックをつむ', 'いたをならべて、カメさんをわたらせよう。', 'いたをおく', 'ちがうものをふうせんでとばそう',
    'ライトで森をてらして、ノートのどうぶつをさがそう。', 'さがすどうぶつ', '青いつまみを動かして、矢印のむきをそろえよう。', '青いつまみを回すと、小さな歯車は反対に回るよ。', 'ちがう絵のところまで風船をひっぱろう。']),
} as const
