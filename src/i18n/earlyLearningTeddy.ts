const keys = [
  'earlyTeddyWardrobePlay', 'earlyTeddyDayPlay', 'earlyTeddyCleanupPlay', 'earlyTeddyMirrorPlay',
  'earlyTeddyChangeWeather', 'earlyTeddyPartyDress', 'earlyTeddyHug',
  'earlyTeddySock', 'earlyTeddyMitten', 'earlyTeddyTrain', 'earlyTeddyPuzzle', 'earlyTeddySpoon', 'earlyTeddyCup',
] as const

type Copy<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Copy<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningTeddyTranslations = {
  en: dictionary(['Try some clothes on Teddy. Tap the window to change the weather.', 'Tap or bring a toy to Teddy to act out his day.',
    'Put the things on the floor in any basket. Tap a full basket to tip it out.', 'Tap a face and see Teddy make it.',
    'Change the weather', 'Party dress', 'Give Teddy a hug', 'Sock', 'Mitten', 'Toy train', 'Puzzle piece', 'Spoon', 'Cup']),
  zh: dictionary(['给小熊试试衣服。点窗户还能变天气。', '点一件东西，或者把它拖给小熊，陪小熊过一天。',
    '把地上的东西放进任意篮子。点有东西的篮子就能倒出来。', '点一个表情，看看小熊怎么学。',
    '变换天气', '连衣裙', '抱抱小熊', '袜子', '手套', '玩具火车', '拼图块', '勺子', '杯子']),
  fr: dictionary(['Essaie des vêtements sur Nounours. Touche la fenêtre pour changer la météo.', 'Touche ou apporte un objet à Nounours pour jouer sa journée.',
    'Mets les objets du sol dans le panier de ton choix. Touche un panier rempli pour le vider.', 'Touche un visage et regarde Nounours l’imiter.',
    'Changer la météo', 'Robe de fête', 'Faire un câlin à Nounours', 'Chaussette', 'Moufle', 'Train jouet', 'Pièce de puzzle', 'Cuillère', 'Tasse']),
  de: dictionary(['Probiere Kleidung an Teddy an. Tippe aufs Fenster, um das Wetter zu ändern.', 'Tippe auf ein Spielzeug oder bring es Teddy und spiel seinen Tag nach.',
    'Räum die Sachen in einen beliebigen Korb. Tippe auf einen gefüllten Korb, um ihn auszuleeren.', 'Tippe auf ein Gesicht und schau, wie Teddy es nachmacht.',
    'Wetter ändern', 'Festkleid', 'Teddy umarmen', 'Socke', 'Fäustling', 'Spielzeugeisenbahn', 'Puzzleteil', 'Löffel', 'Tasse']),
  fa: dictionary(['لباس‌های مختلف را تن خرس کوچولو کن. به پنجره بزن تا هوا عوض شود.', 'به یک وسیله بزن یا آن را به خرس کوچولو بده و با او بازی کن.',
    'وسایل کف اتاق را در هر سبدی که می‌خواهی بگذار. برای خالی کردن یک سبد پر، به آن بزن.', 'به یکی از صورت‌ها بزن و ببین خرس کوچولو چطور آن حالت را نشان می‌دهد.',
    'عوض کردن هوا', 'پیراهن مهمانی', 'بغل کردن خرس کوچولو', 'جوراب', 'دستکش', 'قطار اسباب‌بازی', 'تکهٔ پازل', 'قاشق', 'فنجان']),
  ms: dictionary(['Cuba pakaikan Teddy. Ketik tingkap untuk ubah cuaca.', 'Ketik atau bawa barang kepada Teddy dan lakonkan harinya.',
    'Masukkan barang di lantai ke dalam mana-mana bakul. Ketik bakul berisi untuk mengosongkannya.', 'Ketik satu wajah dan lihat Teddy menirunya.',
    'Ubah cuaca', 'Gaun parti', 'Peluk Teddy', 'Stoking', 'Sarung tangan', 'Kereta api mainan', 'Kepingan teka-teki', 'Sudu', 'Cawan']),
  'zh-HK': dictionary(['幫小熊試吓啲衫。撳窗就可以轉天氣。', '撳吓件嘢，或者拖畀小熊，同佢過一日。',
    '將地下啲嘢放入任何籃。撳有嘢嘅籃，就可以倒返出嚟。', '撳吓個表情，睇吓小熊點學。',
    '轉天氣', '派對裙', '攬吓小熊', '襪', '手套', '玩具火車', '拼圖塊', '匙羹', '杯']),
  ja: dictionary(['くまちゃんに ふくを きせよう。まどを タップすると おてんきが かわるよ。', 'ものを タップしたり くまちゃんに わたしたりして、いちにちを すごそう。',
    'ゆかの ものを すきな かごに いれよう。はいった かごを タップすると だせるよ。', 'かおを タップして、くまちゃんの まねっこを みてね。',
    'おてんきを かえる', 'パーティードレス', 'くまちゃんを だっこ', 'くつした', 'てぶくろ', 'おもちゃの でんしゃ', 'パズルの ピース', 'スプーン', 'カップ']),
} as const
