const keys = [
  'storyCrowTitle', 'storyCrowPage1', 'storyCrowPage2', 'storyCrowPage3', 'storyCrowPage4', 'storyCrowPage5',
] as const

type Copy<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Copy<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const storyBookCrowTranslations = {
  en: dictionary([
    'The Crow and the Pitcher',
    'Crow flew over the hills. She was thirsty.',
    'Crow found a pitcher. The water was too low for her to reach.',
    'Crow found some little stones. She picked one up.',
    'Plop! Crow dropped in the stones, one by one. The water went up, up, up.',
    'Now Crow could reach the water. Sip, sip! That felt good.',
  ]),
  zh: dictionary([
    '乌鸦喝水',
    '乌鸦飞过山坡。她口渴了。',
    '乌鸦发现了一个水壶。水太低了，她够不着。',
    '乌鸦发现了几颗小石子。她叼起了一颗。',
    '扑通！乌鸦把石子一颗一颗放进去。水慢慢升高了。',
    '现在乌鸦够得着水了。她喝了两口，真舒服！',
  ]),
  fr: dictionary([
    'La corneille et la cruche',
    'La corneille volait au-dessus des collines. Elle avait soif.',
    'La corneille a trouvé une cruche. L’eau était trop bas pour son bec.',
    'La corneille a vu de petits cailloux. Elle en a pris un dans son bec.',
    'Plouf ! La corneille a laissé tomber les cailloux un à un. L’eau est montée, montée, montée.',
    'La corneille a enfin pu boire. Deux petites gorgées. Que ça fait du bien !',
  ]),
  de: dictionary([
    'Die Krähe und der Krug',
    'Die Krähe flog über die Hügel. Sie hatte Durst.',
    'Die Krähe fand einen Krug. Das Wasser war zu weit unten für ihren Schnabel.',
    'Die Krähe entdeckte ein paar Steinchen. Sie nahm eins in den Schnabel.',
    'Plumps! Die Krähe ließ die Steinchen eins nach dem anderen fallen. Das Wasser stieg und stieg.',
    'Jetzt kam die Krähe ans Wasser. Sie trank zwei Schlucke. Das tat gut!',
  ]),
  fa: dictionary([
    'کلاغ و کوزه',
    'کلاغ از بالای تپه‌ها پرواز می‌کرد. تشنه بود.',
    'کلاغ یک کوزه پیدا کرد. آب تهِ کوزه بود و نوکش به آن نمی‌رسید.',
    'کلاغ چند سنگ‌ریزه دید. یکی را با نوکش برداشت.',
    'تاپ! کلاغ سنگ‌ریزه‌ها را یکی‌یکی توی کوزه انداخت. آب هی بالاتر آمد.',
    'حالا نوک کلاغ به آب می‌رسید. دو جرعه آب خورد. چه خوب بود!',
  ]),
  ms: dictionary([
    'Gagak dan Kendi',
    'Gagak terbang merentasi bukit. Gagak berasa dahaga.',
    'Gagak menjumpai sebuah kendi. Airnya terlalu rendah untuk dicapai.',
    'Gagak nampak beberapa batu kecil. Gagak mengambil sebiji dengan paruhnya.',
    'Plup! Gagak menjatuhkan batu itu satu demi satu. Air pun naik, naik, naik.',
    'Kini Gagak boleh minum. Gagak meneguk air dua kali. Leganya!',
  ]),
  'zh-HK': dictionary([
    '烏鴉飲水',
    '烏鴉飛過山丘。佢口渴喇。',
    '烏鴉搵到一個水壺。啲水太低，佢夠唔到。',
    '烏鴉見到幾粒小石仔。佢用個嘴啄起一粒。',
    '噗通！烏鴉將啲石仔一粒一粒放入去。啲水愈升愈高。',
    '而家烏鴉夠到啲水喇。佢飲咗兩啖，真舒服！',
  ]),
  ja: dictionary([
    'からすと みずの つぼ',
    'からすが おかの うえを とんでいました。のどが かわきました。',
    'からすは つぼを みつけました。みずは そこに あって、とどきません。',
    'からすは ちいさな いしを みつけました。ひとつ くわえました。',
    'ぽちゃん！ からすが いしを ひとつずつ いれると、みずが どんどん あがりました。',
    'やっと みずに とどきました。ごく、ごく。おいしいね！',
  ]),
} as const
