const riders = [
  'busFox', 'busBear', 'busRabbit', 'busElephant', 'busPanda', 'busChick',
  'busPig', 'busFrog', 'busCat', 'busPenguin', 'busPuppy', 'busSheep',
] as const
export const passengerNames = riders

const dictionary = (
  numberBusTitle: string, pageTitleNumberBus: string,
  [busSmall, busBig, busDouble, busHint, busStop, busFull, busNotEnough, busListen, busPlaces]: readonly [string, string, string, string, string, string, string, string, string],
  [board, returnGroup, seats, spaces]: readonly [string, string, string, string],
  names: readonly string[] & {length: typeof riders['length']},
) => ({
  numberBusTitle, pageTitleNumberBus, busSmall, busBig, busDouble, busHint, busStop, busFull, busNotEnough, busListen, busPlaces,
  busBoard: (name: string, n: string) => board.replace('{name}', name).replace('{n}', n),
  busReturn: (name: string, n: string) => returnGroup.replace('{name}', name).replace('{n}', n),
  busSeats: (n: string, total: string) => seats.replace('{n}', n).replace('{total}', total),
  busSpaces: (n: string) => spaces.replace('{n}', n),
  ...Object.fromEntries(riders.map((key, i) => [key, names[i]!])) as Record<typeof riders[number], string>,
})

export const numberBusTranslations = {
  en: dictionary('Number Bus', 'Number Bus – FoldKid',
    ['Minibus', 'School bus', 'Double-decker', 'Show a move', 'Bus stop', 'Full bus!', 'Not enough seats', 'Count the passengers', 'Count the seats'],
    ['Board the {name} group of {n}', 'Let the {name} group of {n} off', '{n} of {total} seats filled', 'Empty seats: {n}'],
    ['fox', 'bear', 'rabbit', 'elephant', 'panda', 'chick', 'pig', 'frog', 'cat', 'penguin', 'puppy', 'sheep']),
  zh: dictionary('数字巴士', '数字巴士 – 折纸娃',
    ['小巴', '校车', '双层巴士', '提示一步', '巴士站', '坐满了！', '座位不够', '数一数乘客', '数一数座位'],
    ['让{n}只{name}上车', '让{n}只{name}下车', '共{total}个座位，已坐了{n}个', '空座位：{n}'],
    ['狐狸', '小熊', '兔子', '大象', '熊猫', '小鸡', '小猪', '青蛙', '小猫', '企鹅', '小狗', '小羊']),
  'zh-HK': dictionary('數字巴士', '數字巴士 – 摺紙細路',
    ['小巴', '校巴', '雙層巴士', '提示一步', '巴士站', '坐滿喇！', '唔夠位', '數吓乘客', '數吓座位'],
    ['畀{n}隻{name}上車', '畀{n}隻{name}落車', '{total}個位坐咗{n}個', '空位：{n}'],
    ['狐狸', '小熊', '兔仔', '大象', '熊貓', '雞仔', '豬仔', '青蛙', '貓仔', '企鵝', '狗仔', '綿羊']),
  fr: dictionary('Le bus des nombres', 'Le bus des nombres – PliEnfant',
    ['Minibus', 'Bus scolaire', 'Bus à étage', 'Montrer un coup', 'Arrêt de bus', 'Bus complet !', 'Pas assez de places', 'Compter les passagers', 'Compter les places'],
    ['Faire monter le groupe {name} de {n}', 'Faire descendre le groupe {name} de {n}', '{n} places occupées sur {total}', 'Places libres : {n}'],
    ['renard', 'ours', 'lapin', 'éléphant', 'panda', 'poussin', 'cochon', 'grenouille', 'chat', 'manchot', 'chiot', 'mouton']),
  de: dictionary('Zahlenbus', 'Zahlenbus – FaltKind',
    ['Minibus', 'Schulbus', 'Doppeldecker', 'Zug zeigen', 'Haltestelle', 'Bus voll!', 'Zu wenig Plätze', 'Fahrgäste zählen', 'Sitze zählen'],
    ['Gruppe {name} mit {n} Tieren einsteigen lassen', 'Gruppe {name} mit {n} Tieren aussteigen lassen', '{n} von {total} Plätzen besetzt', 'Freie Plätze: {n}'],
    ['Fuchs', 'Bär', 'Hase', 'Elefant', 'Panda', 'Küken', 'Schwein', 'Frosch', 'Katze', 'Pinguin', 'Hund', 'Schaf']),
  fa: dictionary('اتوبوس اعداد', 'اتوبوس اعداد – بچهاوری',
    ['مینی‌بوس', 'سرویس مدرسه', 'اتوبوس دوطبقه', 'نمایش یک حرکت', 'ایستگاه اتوبوس', 'اتوبوس پر شد!', 'جا نیست', 'شمارش مسافران', 'شمارش صندلی‌ها'],
    ['سوار کردن {n} {name}', 'پیاده کردن {n} {name}', '{n} جای پر از {total} جا', 'جای خالی: {n}'],
    ['روباه', 'خرس', 'خرگوش', 'فیل', 'پاندا', 'جوجه', 'خوک', 'قورباغه', 'گربه', 'پنگوئن', 'توله‌سگ', 'گوسفند']),
  ms: dictionary('Bas Nombor', 'Bas Nombor – LipatBudak',
    ['Bas mini', 'Bas sekolah', 'Bas dua tingkat', 'Tunjuk langkah', 'Perhentian bas', 'Bas dah penuh!', 'Tempat duduk tidak cukup', 'Kira penumpang', 'Kira tempat duduk'],
    ['Naikkan {n} ekor {name}', 'Turunkan {n} ekor {name}', '{n} daripada {total} tempat diisi', 'Tempat kosong: {n}'],
    ['musang', 'beruang', 'arnab', 'gajah', 'panda', 'anak ayam', 'khinzir', 'katak', 'kucing', 'penguin', 'anak anjing', 'biri-biri']),
  ja: dictionary('かずのバス', 'かずのバス – 折り紙っ子',
    ['ミニバス', 'スクールバス', '二階建てバス', 'ヒント', 'バス停', '満席だよ！', '席が足りないよ', '乗っている数を聞く', '席の数を聞く'],
    ['{name}のグループを乗せる（{n}）', '{name}のグループを降ろす（{n}）', '{total}席のうち{n}席に座ったよ', '空いている席は{n}'],
    ['キツネ', 'クマ', 'ウサギ', 'ゾウ', 'パンダ', 'ひよこ', 'ブタ', 'カエル', 'ネコ', 'ペンギン', '子犬', 'ヒツジ']),
}
