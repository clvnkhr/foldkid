const labels = (
  explore: string, find: string, example: string, replay: string, previous: string, next: string,
  page: string, match: string, miss: string, voiced: string, unvoiced: string,
) => ({
  gardenExplore: explore, gardenFind: find, gardenExample: example, gardenReplay: replay,
  gardenPrevious: previous, gardenNext: next, gardenPage: (n: string, total: string) => page.replace('{n}', n).replace('{total}', total),
  gardenMatch: (word: string) => match.replace('{word}', word), gardenMiss: miss,
  gardenVoiced: voiced, gardenUnvoiced: unvoiced,
})

export const gardenTranslations = {
  en: labels('Explore sounds', 'Find the sound', 'Another example', 'Play the missing sound', 'Previous garden', 'Next garden',
    'Garden {n} of {total}', 'You found the sound in {word}!', 'Try another flower', 'th as in this', 'th as in thin'),
  zh: labels('探索发音', '找一找发音', '换个例词', '播放缺少的音', '上一个花园', '下一个花园',
    '第 {n} 个花园，共 {total} 个', '你找到了 {word} 中的音！', '试试另一朵花', 'this 中的 th', 'thin 中的 th'),
  'zh-HK': labels('探索發音', '搵出發音', '換個例詞', '播放缺少嘅音', '上一個花園', '下一個花園',
    '第 {n} 個花園，共 {total} 個', '你搵到 {word} 入面嘅音喇！', '試吓另一朵花', 'this 入面嘅 th', 'thin 入面嘅 th'),
  fr: labels('Explorer les sons', 'Trouver le son', 'Autre exemple', 'Écouter le son manquant', 'Jardin précédent', 'Jardin suivant',
    'Jardin {n} sur {total}', 'Tu as trouvé le son dans {word} !', 'Essaie une autre fleur', 'th comme dans this', 'th comme dans thin'),
  de: labels('Laute entdecken', 'Laut finden', 'Anderes Beispiel', 'Fehlenden Laut hören', 'Voriger Garten', 'Nächster Garten',
    'Garten {n} von {total}', 'Du hast den Laut in {word} gefunden!', 'Versuch eine andere Blume', 'th wie in this', 'th wie in thin'),
  fa: labels('کاوش صداها', 'پیدا کردن صدا', 'نمونهٔ دیگر', 'پخش صدای گمشده', 'باغ قبلی', 'باغ بعدی',
    'باغ {n} از {total}', 'صدای واژهٔ {word} را پیدا کردی!', 'گل دیگری را امتحان کن', 'th در this', 'th در thin'),
  ms: labels('Terokai bunyi', 'Cari bunyi', 'Contoh lain', 'Dengar bunyi yang hilang', 'Taman sebelumnya', 'Taman seterusnya',
    'Taman {n} daripada {total}', 'Kamu jumpa bunyi dalam {word}!', 'Cuba bunga lain', 'th seperti dalam this', 'th seperti dalam thin'),
  ja: labels('音をたんけん', '音をさがす', 'ほかのことば', 'かくれた音を聞く', '前のにわ', '次のにわ',
    'にわ {n} / {total}', '{word} の音をみつけたね！', 'ほかの花をためしてね', 'this の th', 'thin の th'),
}
