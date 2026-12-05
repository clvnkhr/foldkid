const keys = [
  'earlyWorkshopStack', 'earlyWorkshopFoundation', 'earlyWorkshopBridge', 'earlyWorkshopTrain',
  'earlyWorkshopMoveBeam', 'earlyWorkshopKnock', 'earlyWorkshopReset', 'earlyWorkshopDrive', 'earlyWorkshopCross',
] as const

type Phrases<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Phrases<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningWorkshopTranslations = {
  en: dictionary(['Drop the blocks anywhere in the yard. Stack them high or knock them down.', 'Building yard', 'Drag the planks into the gaps to help the turtle cross.', 'Build the train, then drive it to deliver its parcels.', 'Move this block', 'Knock down the building', 'Sweep away the blocks', 'Drive to the next station', 'Guide the turtle across']),
  zh: dictionary(['把积木拖到工地上。可以搭高，也可以推倒。', '搭建区', '把木板拖到空处，让乌龟过桥。', '接好火车，再开到车站送包裹。', '移动这块积木', '推倒积木', '清理积木', '开到下一站', '带乌龟过桥']),
  fr: dictionary(['Dépose les blocs où tu veux. Empile-les ou fais-les tomber.', 'Chantier de construction', 'Glisse les planches dans les trous pour aider la tortue à traverser.', 'Monte le train puis conduis-le pour livrer ses colis.', 'Déplacer ce bloc', 'Faire tomber la construction', 'Ranger les blocs', 'Conduire jusqu’à la gare suivante', 'Fais traverser la tortue']),
  de: dictionary(['Zieh die Steine auf den Bauplatz. Staple sie hoch oder wirf sie um.', 'Bauplatz', 'Zieh die Bretter in die Lücken, damit die Schildkröte rüberkommt.', 'Bau den Zug und fahr los, um Pakete abzuliefern.', 'Diesen Baustein verschieben', 'Das Bauwerk umwerfen', 'Die Bausteine wegräumen', 'Zum nächsten Bahnhof fahren', 'Die Schildkröte über die Brücke bringen']),
  fa: dictionary(['بلوک‌ها را هر جای کارگاه بگذار. روی هم بچین یا خرابشان کن.', 'کارگاه ساخت‌وساز', 'تخته‌ها را به جاهای خالی بکش تا لاک‌پشت رد شود.', 'قطار را بساز و با آن بسته‌ها را تحویل بده.', 'این بلوک را جابه‌جا کن', 'ساختمان را خراب کن', 'بلوک‌ها را جمع کن', 'به ایستگاه بعدی برو', 'لاک‌پشت را از پل رد کن']),
  ms: dictionary(['Letak blok di mana-mana di tapak. Susun tinggi atau robohkan.', 'Tapak binaan', 'Seret papan ke ruang kosong supaya kura-kura boleh menyeberang.', 'Bina kereta api, kemudian pandu untuk menghantar bungkusan.', 'Alihkan blok ini', 'Robohkan binaan', 'Kemas blok', 'Pandu ke stesen seterusnya', 'Bawa kura-kura menyeberang']),
  'zh-HK': dictionary(['將積木拖去工地。可以砌高，又可以推冧。', '砌積木區', '將木板拖去空位，等小烏龜過橋。', '駁好火車，再開去車站送包裹。', '移呢舊積木', '推冧積木', '執好積木', '開去下一站', '帶烏龜過橋']),
  ja: dictionary(['すきなところにつみきをおこう。たかくつんだり、くずしたりできるよ。', 'つみきのひろば', 'すきまにいたをうごかして、カメさんをわたらせよう。', 'れっしゃをつくって、えきにはいたつにいこう。', 'このつみきをうごかす', 'つみきをくずす', 'つみきをかたづける', 'つぎのえきへいく', 'カメさんをはしのむこうへ']),
} as const
