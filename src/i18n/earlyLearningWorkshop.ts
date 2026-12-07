const keys = [
  'earlyWorkshopStack', 'earlyWorkshopFoundation', 'earlyWorkshopBridge', 'earlyWorkshopTrain',
  'earlyWorkshopMoveBeam', 'earlyWorkshopKnock', 'earlyWorkshopReset', 'earlyWorkshopDrive', 'earlyWorkshopCross',
] as const

type Phrases<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Phrases<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningWorkshopTranslations = {
  en: dictionary(['Stack the blocks to the flag, then swing the wrecking ball.', 'Building yard', 'Drag the planks into the gaps to help the turtle cross.', 'Build the train, then drive it to deliver its parcels.', 'Move this block', 'Swing the wrecking ball', 'Sweep away the blocks', 'Drive to the next station', 'Guide the turtle across']),
  zh: dictionary(['把积木搭到旗子那么高，再摆动拆楼球。', '搭建区', '把木板拖到空处，让乌龟过桥。', '接好火车，再开到车站送包裹。', '移动这块积木', '摆动拆楼球', '清理积木', '开到下一站', '带乌龟过桥']),
  fr: dictionary(['Empile les blocs jusqu’au drapeau, puis lance la boule de démolition.', 'Chantier de construction', 'Glisse les planches dans les trous pour aider la tortue à traverser.', 'Monte le train puis conduis-le pour livrer ses colis.', 'Déplacer ce bloc', 'Lancer la boule de démolition', 'Ranger les blocs', 'Conduire jusqu’à la gare suivante', 'Fais traverser la tortue']),
  de: dictionary(['Stapel die Bausteine bis zur Fahne und schwing dann die Abrissbirne.', 'Bauplatz', 'Zieh die Bretter in die Lücken, damit die Schildkröte rüberkommt.', 'Bau den Zug und fahr los, um Pakete abzuliefern.', 'Diesen Baustein verschieben', 'Die Abrissbirne schwingen', 'Die Bausteine wegräumen', 'Zum nächsten Bahnhof fahren', 'Die Schildkröte über die Brücke bringen']),
  fa: dictionary(['بلوک‌ها را تا پرچم روی هم بچین، بعد توپ تخریب را تاب بده.', 'کارگاه ساخت‌وساز', 'تخته‌ها را به جاهای خالی بکش تا لاک‌پشت رد شود.', 'قطار را بساز و با آن بسته‌ها را تحویل بده.', 'این بلوک را جابه‌جا کن', 'توپ تخریب را تاب بده', 'بلوک‌ها را جمع کن', 'به ایستگاه بعدی برو', 'لاک‌پشت را از پل رد کن']),
  ms: dictionary(['Susun blok setinggi bendera, kemudian ayunkan bola peroboh.', 'Tapak binaan', 'Seret papan ke ruang kosong supaya kura-kura boleh menyeberang.', 'Bina kereta api, kemudian pandu untuk menghantar bungkusan.', 'Alihkan blok ini', 'Ayunkan bola peroboh', 'Kemas blok', 'Pandu ke stesen seterusnya', 'Bawa kura-kura menyeberang']),
  'zh-HK': dictionary(['將積木疊到旗仔咁高，再盪個拆樓波。', '砌積木區', '將木板拖去空位，等小烏龜過橋。', '駁好火車，再開去車站送包裹。', '移呢舊積木', '盪個拆樓波', '執好積木', '開去下一站', '帶烏龜過橋']),
  ja: dictionary(['はたのたかさまでつみきをつんで、てっきゅうをふってみよう。', 'つみきのひろば', 'すきまにいたをうごかして、カメさんをわたらせよう。', 'れっしゃをつくって、えきにはいたつにいこう。', 'このつみきをうごかす', 'てっきゅうをふる', 'つみきをかたづける', 'つぎのえきへいく', 'カメさんをはしのむこうへ']),
} as const
