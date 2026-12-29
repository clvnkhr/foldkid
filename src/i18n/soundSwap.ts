const keys = [
  'soundSwapTitle', 'pageTitleSoundSwap', 'soundSwapSize', 'soundSwapCount', 'soundSwapMap',
  'soundSwapUndo', 'soundSwapBlend', 'soundSwapSwap', 'soundSwapListen', 'soundSwapGoal',
  'soundSwapHint', 'soundSwapWon', 'soundSwapStars', 'soundSwapParts', 'soundSwapPlay',
] as const

// {0} is a localized number, an English spelling or a grapheme.
const dictionary = (text: readonly string[] & { length: typeof keys['length'] }) => {
  const format = (key: typeof keys[number]) => (value: string) => text[keys.indexOf(key)]!.replace('{0}', value)
  return {
    ...Object.fromEntries(keys.map((k, i) => [k, text[i]!])) as Record<typeof keys[number], string>,
    soundSwapCount: format('soundSwapCount'), soundSwapBlend: format('soundSwapBlend'),
    soundSwapSwap: format('soundSwapSwap'), soundSwapListen: format('soundSwapListen'),
    soundSwapGoal: format('soundSwapGoal'), soundSwapWon: format('soundSwapWon'),
    soundSwapStars: format('soundSwapStars'), soundSwapParts: format('soundSwapParts'), soundSwapPlay: format('soundSwapPlay'),
  }
}

export const soundSwapTranslations = {
  en: dictionary([
    'Sound Swap', 'Sound Swap – FoldKid', 'Number of sounds', '{0} sounds', 'Choose a starting word',
    'Undo swap', 'Sound out and blend {0}', 'Swap to {0}', 'Hear the sound of {0}', 'Make {0}',
    'Show a helpful swap', 'You made {0}!', 'Stars earned: {0}', 'Swap the sound in slot {0}', 'Hear {0}',
  ]),
  zh: dictionary([
    '换音拼词', '换音拼词 – 折纸娃', '音素数量', '{0} 个音', '选择起始词',
    '撤销替换', '逐音拼读 {0}', '换成 {0}', '听 {0} 的发音', '拼出 {0}',
    '提示下一步', '你拼出了 {0}！', '已获得 {0} 颗星', '替换第 {0} 个音', '听一听 {0}',
  ]),
  'zh-HK': dictionary([
    '換音拼詞', '換音拼詞 – 摺紙細路', '音素數量', '{0} 個音', '揀起始詞',
    '還原上一步', '逐音拼讀 {0}', '換成 {0}', '聽 {0} 的讀音', '拼出 {0}',
    '提示下一步', '你拼出了 {0}！', '已獲得 {0} 顆星', '替換第 {0} 個音', '聽聽 {0}',
  ]),
  fr: dictionary([
    'Change les sons', 'Change les sons – PliEnfant', 'Nombre de sons', '{0} sons', 'Choisir le mot de départ',
    'Annuler', 'Écouter les sons puis le mot {0}', 'Remplacer par {0}', 'Écouter le son de {0}', 'Forme le mot {0}',
    'Montrer un indice', 'Tu as formé le mot {0} !', 'Étoiles gagnées : {0}', 'Changer le son de la case {0}', 'Écouter {0}',
  ]),
  de: dictionary([
    'Laute tauschen', 'Laute tauschen – FaltKind', 'Anzahl der Laute', '{0} Laute', 'Startwort wählen',
    'Zurück', 'Laute und ganzes Wort hören: {0}', 'Wechseln zu {0}', 'Laut von {0} hören', 'Bilde das Wort {0}',
    'Tipp zeigen', 'Du hast {0} gebildet!', 'Sterne: {0}', 'Laut im Feld {0} ändern', '{0} anhören',
  ]),
  fa: dictionary([
    'جابه‌جایی صداها', 'جابه‌جایی صداها – بچهاوری', 'تعداد صداها', '{0} صدا', 'واژهٔ آغاز را انتخاب کن',
    'بازگشت', 'صداها و سپس واژهٔ {0} را بشنو', 'تغییر به {0}', 'صدای {0} را بشنو', '{0} را بساز',
    'نمایش راهنما', '{0} را ساختی!', 'ستاره‌های تو: {0}', 'صدای خانهٔ {0} را تغییر بده', '{0} را بشنو',
  ]),
  ms: dictionary([
    'Tukar Bunyi', 'Tukar Bunyi – LipatBudak', 'Bilangan bunyi', '{0} bunyi', 'Pilih perkataan awal',
    'Buat asal', 'Dengar bunyi dan gabungkan {0}', 'Tukar kepada {0}', 'Dengar bunyi {0}', 'Bina {0}',
    'Tunjukkan petunjuk', 'Kamu berjaya membina {0}!', 'Bintang diperoleh: {0}', 'Tukar bunyi dalam petak {0}', 'Dengar {0}',
  ]),
  ja: dictionary([
    '音をかえよう', '音をかえよう – 折り紙っ子', '音の数', '{0}つの音', '最初のことばを選ぶ',
    'ひとつ戻す', '{0} の音をつなげて聞く', '{0} にかえる', '{0} の音を聞く', '{0} をつくろう',
    'ヒントを見る', '{0} ができた！', '星の数：{0}', '{0} 番目の音をかえる', '{0} を聞く',
  ]),
} as const
