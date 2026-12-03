const keys = [
  'earlyWorkshopStack', 'earlyWorkshopTowers', 'earlyWorkshopFoundation', 'earlyWorkshopBridge', 'earlyWorkshopTrain',
] as const

type Phrases<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Phrases<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const earlyLearningWorkshopTranslations = {
  en: dictionary(['Drag the blocks onto the platform. Build as high as the picture.', 'Build both towers. Match the blue and orange blocks to their platforms.', 'Tower platform', 'Drag the planks into the gaps to help the turtle cross.', 'Drag wagons into the gaps to finish the pattern.']),
  zh: dictionary(['把积木拖到平台上，搭到图里的高度。', '把蓝色和橙色积木拖到对应的平台上，搭好两座塔。', '搭塔平台', '把木板拖到空处，让乌龟过桥。', '把车厢拖到空位，补全规律。']),
  fr: dictionary(['Fais glisser les blocs sur la plateforme pour atteindre la hauteur du dessin.', 'Construis les deux tours. Place les blocs bleus et orange sur les plateformes assorties.', 'Plateforme de la tour', 'Glisse les planches dans les trous pour aider la tortue à traverser.', 'Glisse les wagons dans les trous pour compléter le motif.']),
  de: dictionary(['Zieh die Steine auf die Plattform. Bau so hoch wie auf dem Bild.', 'Bau beide Türme. Zieh die blauen und orangefarbenen Steine auf die passenden Plattformen.', 'Turmplattform', 'Zieh die Bretter in die Lücken, damit die Schildkröte rüberkommt.', 'Zieh die Wagen in die Lücken, um das Muster zu ergänzen.']),
  fa: dictionary(['بلوک‌ها را روی سکو بکش تا برج به بلندی تصویر شود.', 'هر دو برج را بساز. بلوک‌های آبی و نارنجی را روی سکوی همرنگ بکش.', 'سکوی برج', 'تخته‌ها را به جاهای خالی بکش تا لاک‌پشت رد شود.', 'واگن‌ها را به جاهای خالی بکش تا الگو کامل شود.']),
  ms: dictionary(['Seret blok ke platform. Bina setinggi dalam gambar.', 'Bina kedua-dua menara. Seret blok biru dan jingga ke platform sepadan.', 'Platform menara', 'Seret papan ke ruang kosong supaya kura-kura boleh menyeberang.', 'Seret gerabak ke ruang kosong untuk melengkapkan corak.']),
  'zh-HK': dictionary(['將積木拖上平台，砌到同幅圖一樣高。', '將藍色同橙色積木拖到同色平台，砌好兩座塔。', '砌塔平台', '將木板拖去空位，等小烏龜過橋。', '將車廂拖去空位，補返個規律。']),
  ja: dictionary(['つみきをだいにうごかして、えとおなじたかさにしよう。', 'あおとオレンジのつみきを、おなじいろのだいにつんで、ふたつのタワーをつくろう。', 'タワーのだい', 'すきまにいたをうごかして、カメさんをわたらせよう。', 'あいているところにしゃりょうをうごかして、ならびかたをそろえよう。']),
} as const
