const keys = [
  'storyLionTitle',
  'storyLionPage1',
  'storyLionPage2',
  'storyLionPage3',
  'storyLionPage4',
  'storyLionPage5',
] as const

type Copy<Keys extends readonly string[]> = { readonly [Index in keyof Keys]: string }
const dictionary = (values: Copy<typeof keys>): Record<typeof keys[number], string> =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<typeof keys[number], string>

export const storyBookLionTranslations = {
  en: dictionary([
    'The Lion and the Mouse',
    'A lion was fast asleep. A little mouse climbed right onto his back.',
    'The lion woke up. He held out a paw and let the mouse hop down.',
    'Later, the lion got tangled in a net. The mouse ran over to help.',
    'Nibble, nibble! The mouse chewed through the rope. The lion stepped free.',
    '“Thank you, little Mouse,” said the lion. The two friends went for a walk.',
  ]),
  zh: dictionary([
    '狮子和小老鼠',
    '狮子睡得正香。一只小老鼠爬到了它的背上。',
    '狮子醒了。它伸出爪子，让小老鼠跳下来。',
    '后来，狮子被网缠住了。小老鼠跑过来帮忙。',
    '咔嚓，咔嚓！小老鼠咬断了绳子，狮子走了出来。',
    '狮子说：“谢谢你，小老鼠。”两个好朋友一起去散步。',
  ]),
  fr: dictionary([
    'Le lion et la souris',
    'Un lion dormait à poings fermés. Une petite souris a grimpé sur son dos.',
    'Le lion s’est réveillé. Il a tendu une patte pour que la souris puisse redescendre.',
    'Plus tard, le lion s’est pris dans un filet. La souris a couru l’aider.',
    'Cric, crac ! La souris a rongé la corde. Le lion a pu sortir.',
    '« Merci, petite souris », a dit le lion. Les deux amis sont partis se promener.',
  ]),
  de: dictionary([
    'Der Löwe und die Maus',
    'Ein Löwe schlief ganz fest. Eine kleine Maus kletterte auf seinen Rücken.',
    'Der Löwe wachte auf. Er streckte eine Pfote aus, damit die Maus hinunterhüpfen konnte.',
    'Später verfing sich der Löwe in einem Netz. Die Maus kam angelaufen, um zu helfen.',
    'Knabber, knabber! Die Maus biss das Seil durch. Der Löwe konnte wieder hinaus.',
    '„Danke, kleine Maus“, sagte der Löwe. Die beiden Freunde gingen spazieren.',
  ]),
  fa: dictionary([
    'شیر و موش کوچولو',
    'شیر خوابِ خواب بود. یک موش کوچولو از پشتش بالا رفت.',
    'شیر بیدار شد. پنجه‌اش را جلو آورد تا موش پایین بپرد.',
    'بعد، شیر توی یک تور گیر کرد. موش کوچولو دوید تا کمکش کند.',
    'قرچ، قرچ! موش طناب را جوید و پاره کرد. شیر از تور بیرون آمد.',
    'شیر گفت: «ممنون، موش کوچولو.» دو دوست با هم به گردش رفتند.',
  ]),
  ms: dictionary([
    'Singa dan Tikus',
    'Singa sedang nyenyak tidur. Seekor tikus kecil memanjat belakangnya.',
    'Singa terjaga. Dia menghulurkan kakinya supaya tikus kecil boleh melompat turun.',
    'Kemudian, singa terbelit dalam jaring. Tikus kecil berlari untuk menolong.',
    'Krap, krap! Tikus menggigit tali hingga putus. Singa pun dapat keluar.',
    '“Terima kasih, Tikus kecil,” kata singa. Dua sahabat itu pergi berjalan-jalan.',
  ]),
  'zh-HK': dictionary([
    '獅子同小老鼠',
    '獅子瞓得好冧。一隻小老鼠爬咗上佢個背脊。',
    '獅子醒咗喇。佢伸隻爪出嚟，等小老鼠跳返落地。',
    '後來，獅子畀個網纏住咗。小老鼠跑過嚟幫手。',
    '咔嚓，咔嚓！小老鼠咬斷條繩，獅子行返出嚟喇。',
    '獅子話：「多謝你呀，小老鼠。」兩個好朋友一齊去散步。',
  ]),
  ja: dictionary([
    'ライオンと ねずみ',
    'ライオンが ぐっすり ねていました。ちいさな ねずみが せなかに のぼりました。',
    'ライオンが おきました。まえあしを のばして、ねずみを おろして あげました。',
    'そのあと、ライオンが あみに ひっかかりました。ねずみが たすけに きました。',
    'かじかじ！ ねずみが ひもを かみきりました。ライオンは そとに でられました。',
    '「ありがとう、ねずみさん」と ライオン。ふたりは いっしょに おさんぽに でかけました。',
  ]),
}
