const keys = [
  'earlyTeddyWardrobePlay', 'earlyTeddyDayPlay', 'earlyTeddyCleanupPlay', 'earlyTeddyMirrorPlay',
  'earlyTeddyChangeWeather', 'earlyTeddyPartyDress', 'earlyTeddyHug',
  'earlyTeddySock', 'earlyTeddyMitten', 'earlyTeddyTrain', 'earlyTeddyPuzzle', 'earlyTeddySpoon', 'earlyTeddyCup',
  'earlyTeddyBreakfastRoom', 'earlyTeddyBathRoom', 'earlyTeddyBedRoom', 'earlyTeddyWaffle', 'earlyTeddyWashSpot',
  'earlyTeddyLightStar', 'earlyTeddyRefill', 'earlyTeddyLamp', 'earlyTeddyBlanket', 'earlyTeddySponge', 'earlyTeddyNightSky',
  'earlyTeddyRooms', 'earlyTeddyClean',
] as const

type Copy<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Copy<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningTeddyTranslations = {
  en: dictionary(['Try some clothes on Teddy. Tap the window to change the weather.', 'Feed Teddy, give Teddy a bath, or tuck Teddy into bed.',
    'Put the things on the floor in any basket. Tap a full basket to tip it out.', 'Tap a face and see Teddy make it.',
    'Change the weather', 'Party dress', 'Give Teddy a hug', 'Sock', 'Mitten', 'Toy train', 'Puzzle piece', 'Spoon', 'Cup',
    'Breakfast table', 'Bathroom', 'Bedroom', 'Waffle', 'Wash this spot', 'Light a star', 'Refill the plate', 'Toggle the lamp', 'Tuck or untuck Teddy', 'Sponge', 'Night sky', 'Rooms in Teddy’s house', 'Clean!']),
  zh: dictionary(['给小熊试试衣服。点窗户还能变天气。', '给小熊喂东西、洗个澡，或盖上被子睡觉。',
    '把地上的东西放进任意篮子。点有东西的篮子就能倒出来。', '点一个表情，看看小熊怎么学。',
    '变换天气', '连衣裙', '抱抱小熊', '袜子', '手套', '玩具火车', '拼图块', '勺子', '杯子',
    '早餐桌', '浴室', '卧室', '华夫饼', '洗掉这个污点', '点亮星星', '添满盘子', '开灯或关灯', '给小熊盖上被子或掀开被子', '海绵', '夜空', '小熊家的房间', '洗干净啦！']),
  fr: dictionary(['Essaie des vêtements sur Nounours. Touche la fenêtre pour changer la météo.', 'Donne à manger à Nounours, lave-le ou mets-le au lit.',
    'Mets les objets du sol dans le panier de ton choix. Touche un panier rempli pour le vider.', 'Touche un visage et regarde Nounours l’imiter.',
    'Changer la météo', 'Robe de fête', 'Faire un câlin à Nounours', 'Chaussette', 'Moufle', 'Train jouet', 'Pièce de puzzle', 'Cuillère', 'Tasse',
    'Table du petit déjeuner', 'Salle de bain', 'Chambre', 'Gaufre', 'Nettoyer cette tache', 'Allumer une étoile', 'Remplir l’assiette', 'Allumer ou éteindre la lampe', 'Couvrir ou découvrir Nounours', 'Éponge', 'Ciel nocturne', 'Pièces chez Nounours', 'Tout propre !']),
  de: dictionary(['Probiere Kleidung an Teddy an. Tippe aufs Fenster, um das Wetter zu ändern.', 'Füttere Teddy, bade ihn oder bring ihn ins Bett.',
    'Räum die Sachen in einen beliebigen Korb. Tippe auf einen gefüllten Korb, um ihn auszuleeren.', 'Tippe auf ein Gesicht und schau, wie Teddy es nachmacht.',
    'Wetter ändern', 'Festkleid', 'Teddy umarmen', 'Socke', 'Fäustling', 'Spielzeugeisenbahn', 'Puzzleteil', 'Löffel', 'Tasse',
    'Frühstückstisch', 'Badezimmer', 'Schlafzimmer', 'Waffel', 'Diesen Fleck abwaschen', 'Einen Stern anzünden', 'Teller neu füllen', 'Lampe an- oder ausschalten', 'Teddy zu- oder aufdecken', 'Schwamm', 'Nachthimmel', 'Zimmer in Teddys Haus', 'Sauber!']),
  fa: dictionary(['لباس‌های مختلف را تن خرس کوچولو کن. به پنجره بزن تا هوا عوض شود.', 'به خرس کوچولو غذا بده، حمامش کن یا او را بخوابان.',
    'وسایل کف اتاق را در هر سبدی که می‌خواهی بگذار. برای خالی کردن یک سبد پر، به آن بزن.', 'به یکی از صورت‌ها بزن و ببین خرس کوچولو چطور آن حالت را نشان می‌دهد.',
    'عوض کردن هوا', 'پیراهن مهمانی', 'بغل کردن خرس کوچولو', 'جوراب', 'دستکش', 'قطار اسباب‌بازی', 'تکهٔ پازل', 'قاشق', 'فنجان',
    'میز صبحانه', 'حمام', 'اتاق خواب', 'وافل', 'این لکه را بشور', 'ستاره را روشن کن', 'بشقاب را دوباره پر کن', 'چراغ را روشن یا خاموش کن', 'پتو را روی خرس کوچولو بکش یا بردار', 'اسفنج', 'آسمان شب', 'اتاق‌های خانهٔ خرس کوچولو', 'تمیز شد!']),
  ms: dictionary(['Cuba pakaikan Teddy. Ketik tingkap untuk ubah cuaca.', 'Suapkan Teddy, mandikan Teddy atau selimutkannya.',
    'Masukkan barang di lantai ke dalam mana-mana bakul. Ketik bakul berisi untuk mengosongkannya.', 'Ketik satu wajah dan lihat Teddy menirunya.',
    'Ubah cuaca', 'Gaun parti', 'Peluk Teddy', 'Stoking', 'Sarung tangan', 'Kereta api mainan', 'Kepingan teka-teki', 'Sudu', 'Cawan',
    'Meja sarapan', 'Bilik mandi', 'Bilik tidur', 'Wafel', 'Cuci tompok ini', 'Nyalakan bintang', 'Isi semula pinggan', 'Hidupkan atau padamkan lampu', 'Pasang atau buka selimut Teddy', 'Span', 'Langit malam', 'Bilik di rumah Teddy', 'Dah bersih!']),
  'zh-HK': dictionary(['幫小熊試吓啲衫。撳窗就可以轉天氣。', '餵小熊食嘢、幫佢沖涼，或者冚被瞓覺。',
    '將地下啲嘢放入任何籃。撳有嘢嘅籃，就可以倒返出嚟。', '撳吓個表情，睇吓小熊點學。',
    '轉天氣', '派對裙', '攬吓小熊', '襪', '手套', '玩具火車', '拼圖塊', '匙羹', '杯',
    '早餐枱', '浴室', '睡房', '窩夫', '洗走呢撻污漬', '點亮星星', '加滿隻碟', '開燈或熄燈', '幫小熊冚被或揭被', '海綿', '夜空', '小熊屋企啲房', '洗乾淨喇！']),
  ja: dictionary(['くまちゃんに ふくを きせよう。まどを タップすると おてんきが かわるよ。', 'くまちゃんに ごはんを あげたり、おふろに いれたり、ねかせたり しよう。',
    'ゆかの ものを すきな かごに いれよう。はいった かごを タップすると だせるよ。', 'かおを タップして、くまちゃんの まねっこを みてね。',
    'おてんきを かえる', 'パーティードレス', 'くまちゃんを だっこ', 'くつした', 'てぶくろ', 'おもちゃの でんしゃ', 'パズルの ピース', 'スプーン', 'カップ',
    'あさごはんの テーブル', 'おふろ', 'ねる へや', 'ワッフル', 'ここを あらう', 'ほしを ひからせる', 'おさらを いっぱいに する', 'ランプを つける・けす', 'ふとんを かける・はずす', 'スポンジ', 'よぞら', 'くまちゃんちの へや', 'きれいに なった！']),
} as const
