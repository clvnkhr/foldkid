import type { Language } from '../../../i18n'
import { carols } from './collections'

// The English title lives with its score. Keep international carols under
// their sung titles, so a family can find them in any interface language.
const localized: Record<string, Record<Exclude<Language, 'en'>, string>> = {
  jingleBells: {
    zh: '铃儿响叮当', 'zh-HK': '鈴兒響叮噹', ja: 'ジングルベル',
    fr: 'Vive le vent', de: 'Jingle Bells', fa: 'زنگوله‌ها', ms: 'Loceng Krismas',
  },
  weWishYou: {
    zh: '祝你圣诞快乐', 'zh-HK': '祝你聖誕快樂', ja: 'おめでとうクリスマス',
    fr: 'Nous vous souhaitons un joyeux Noël', de: 'Wir wünschen euch frohe Weihnachten',
    fa: 'کریسمس مبارک', ms: 'Kami Ucapkan Selamat Hari Krismas',
  },
  deckTheHalls: {
    zh: '装饰大厅', 'zh-HK': '佈置大廳', ja: 'ひいらぎかざろう',
    fr: 'Décorons la maison', de: 'Schmückt die Hallen', fa: 'خانه را بیاراییم', ms: 'Hiasi Dewan',
  },
  oChristmasTree: {
    zh: '圣诞树', 'zh-HK': '聖誕樹', ja: 'もみの木',
    fr: 'Mon beau sapin', de: 'O Tannenbaum', fa: 'ای درخت کریسمس', ms: 'Oh Pokok Krismas',
  },
  twelveDays: {
    zh: '圣诞十二日', 'zh-HK': '聖誕十二日', ja: 'クリスマスの12日間',
    fr: 'Les douze jours de Noël', de: 'Die zwölf Weihnachtstage',
    fa: 'دوازده روز کریسمس', ms: 'Dua Belas Hari Krismas',
  },
  upOnTheHousetop: {
    zh: '在屋顶上', 'zh-HK': '在屋頂上', ja: '屋根の上で',
    fr: 'Sur le toit', de: 'Oben auf dem Dach', fa: 'روی پشت بام', ms: 'Di Atas Bumbung',
  },
  jollyOldSaintNicholas: {
    zh: '快乐的圣尼古拉', 'zh-HK': '快樂的聖尼古拉', ja: 'ゆかいな聖ニコラス',
    fr: 'Le bon vieux saint Nicolas', de: 'Der fröhliche Nikolaus',
    fa: 'نیکلاس قدیسِ خندان', ms: 'Santo Nikolas yang Riang',
  },
  wassailing: {
    zh: '我们来报佳音', 'zh-HK': '我們來報佳音', ja: 'クリスマスの歌を届けに',
    fr: 'Nous venons chanter Noël', de: 'Wir ziehen von Haus zu Haus',
    fa: 'آمده‌ایم تا آواز بخوانیم', ms: 'Kami Datang Menyanyi',
  },
  iSawThreeShips: {
    zh: '我看见三艘船', 'zh-HK': '我看見三艘船', ja: '三そうの船を見た',
    fr: 'J’ai vu trois navires', de: 'Ich sah drei Schiffe', fa: 'سه کشتی دیدم', ms: 'Kulihat Tiga Kapal',
  },
  goodKingWenceslas: {
    zh: '善王温塞斯拉斯', 'zh-HK': '善王溫塞斯拉斯', ja: 'よい王さまウェンセスラス',
    fr: 'Le bon roi Venceslas', de: 'Der gute König Wenzel',
    fa: 'ونتسلاس، پادشاه مهربان', ms: 'Raja Wenceslas yang Baik Hati',
  },
  dingDongMerrily: {
    zh: '叮咚！天上钟声响', 'zh-HK': '叮噹！天上鐘聲響', ja: 'ディンドン、空高く',
    fr: 'Ding dong ! Les cloches sonnent', de: 'Ding Dong! Froh klingt es vom Himmel',
    fa: 'دینگ دانگ! نوای شاد آسمان', ms: 'Ding Dong! Loceng di Langit',
  },
  hollyAndIvy: {
    zh: '冬青和常春藤', 'zh-HK': '冬青與常春藤', ja: 'ひいらぎとつた',
    fr: 'Le houx et le lierre', de: 'Die Stechpalme und der Efeu',
    fa: 'خاس و پیچک', ms: 'Pokok Holly dan Ivy',
  },
  silentNight: {
    zh: '平安夜', 'zh-HK': '平安夜', ja: 'きよしこの夜',
    fr: 'Douce nuit, sainte nuit', de: 'Stille Nacht, heilige Nacht', fa: 'شب آرام', ms: 'Malam Kudus',
  },
  joyToTheWorld: {
    zh: '普世欢腾', 'zh-HK': '普世歡騰', ja: 'もろびとこぞりて',
    fr: 'Joie dans le monde', de: 'Freue dich, Welt', fa: 'شاد باش ای جهان', ms: 'Bersukacitalah, Dunia',
  },
  harkTheHerald: {
    zh: '听啊！天使高声唱', 'zh-HK': '聽啊！天使高聲唱', ja: '天には栄え',
    fr: 'Écoutez le chant des anges', de: 'Hört, die Engelschöre singen',
    fa: 'بشنوید، فرشتگان می‌خوانند', ms: 'Dengarlah Nyanyian Malaikat',
  },
  oComeAllYeFaithful: {
    zh: '齐来崇拜', 'zh-HK': '齊來崇拜', ja: '神の御子は今宵しも',
    fr: 'Peuple fidèle', de: 'Herbei, o ihr Gläubigen',
    fa: 'ای ایمانداران، بیایید', ms: 'Marilah, Umat Beriman',
  },
  firstNoel: {
    zh: '第一个圣诞节', 'zh-HK': '第一個聖誕節', ja: 'まきびとひつじを',
    fr: 'Le premier Noël', de: 'Die erste Weihnacht', fa: 'نخستین کریسمس', ms: 'Noel Pertama',
  },
  angelsWeHaveHeard: {
    zh: '天使歌唱在高天', 'zh-HK': '天使歌唱在高天', ja: 'あら野のはてに',
    fr: 'Les anges dans nos campagnes', de: 'Hört, der Engel helle Lieder',
    fa: 'آواز فرشتگان در آسمان', ms: 'Nyanyian Malaikat di Syurga',
  },
  awayInAManger: {
    zh: '远在马槽里', 'zh-HK': '遠在馬槽裏', ja: 'まぶねのなかで',
    fr: 'Là-bas dans une crèche', de: 'In einer Krippe', fa: 'در آخوری دوردست', ms: 'Di Sebuah Palungan',
  },
  oLittleTown: {
    zh: '美哉小城伯利恒', 'zh-HK': '美哉小城伯利恆', ja: 'ああベツレヘムよ',
    fr: 'Ô petite ville de Bethléem', de: 'O Bethlehem, du kleine Stadt',
    fa: 'ای شهر کوچک بیت‌لحم', ms: 'Wahai Kota Kecil Betlehem',
  },
  godRestYe: {
    zh: '愿神赐你平安', 'zh-HK': '願神賜你平安', ja: '世の人忘るな',
    fr: 'Que Dieu vous garde, messieurs', de: 'Gott schenke euch Freude',
    fa: 'خدا شادتان بدارد', ms: 'Semoga Tuhan Menggembirakanmu',
  },
  weThreeKings: {
    zh: '东方三博士', 'zh-HK': '東方三博士', ja: 'われらはきたりぬ',
    fr: 'Nous sommes trois rois', de: 'Wir drei Könige', fa: 'ما سه پادشاه', ms: 'Kami Tiga Raja',
  },
  whatChildIsThis: {
    zh: '这位婴孩是谁？', 'zh-HK': '這位嬰孩是誰？', ja: 'この子はだあれ？',
    fr: 'Quel est cet enfant ?', de: 'Welches Kind ist dies?', fa: 'این کودک کیست؟', ms: 'Siapakah Anak Ini?',
  },
  oHolyNight: {
    zh: '圣善夜', 'zh-HK': '聖善夜', ja: 'さやかに星はきらめき',
    fr: 'Minuit, chrétiens', de: 'O heilige Nacht', fa: 'ای شب مقدس', ms: 'Malam Suci',
  },
  shchedryk: {
    zh: 'Shchedryk（钟声颂歌）', 'zh-HK': 'Shchedryk（鐘聲頌歌）', ja: 'Shchedryk（鐘のキャロル）',
    fr: 'Shchedryk (Le chant des cloches)', de: 'Shchedryk (Lied der Glocken)',
    fa: 'Shchedryk (سرود ناقوس‌ها)', ms: 'Shchedryk (Nyanyian Loceng)',
  },
}

type Titles = Record<`musicBoxCarol_${string}`, string>

export const carolTitles = (language: Language): Titles => {
  const titles: Titles = {}
  for (const { id, title } of carols) {
    titles[`musicBoxCarol_${id}`] = language === 'en' ? title : localized[id]?.[language] ?? title
  }
  return titles
}
