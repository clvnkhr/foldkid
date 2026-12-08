export const phonemeGardenV2Translations = {
  en: {
    phonemeGardenSounds: 'English sounds and pictures',
    phonemeGardenHearSound: (sound: string, word: string) => `Hear the ${sound} sound in ${word}`,
    phonemeGardenHearWord: (word: string) => `Hear the word ${word}`,
  },
  zh: {
    phonemeGardenSounds: '英语发音和图片',
    phonemeGardenHearSound: (sound: string, word: string) => `听 ${word} 里的 ${sound} 音`,
    phonemeGardenHearWord: (word: string) => `听单词 ${word}`,
  },
  fr: {
    phonemeGardenSounds: 'Sons et images en anglais',
    phonemeGardenHearSound: (sound: string, word: string) => `Écouter le son ${sound} dans ${word}`,
    phonemeGardenHearWord: (word: string) => `Écouter le mot ${word}`,
  },
  de: {
    phonemeGardenSounds: 'Englische Laute und Bilder',
    phonemeGardenHearSound: (sound: string, word: string) => `Höre den Laut ${sound} in ${word}`,
    phonemeGardenHearWord: (word: string) => `Höre das Wort ${word}`,
  },
  fa: {
    phonemeGardenSounds: 'صداها و تصویرهای انگلیسی',
    phonemeGardenHearSound: (sound: string, word: string) => `صدای ${sound} را در واژهٔ ${word} بشنو`,
    phonemeGardenHearWord: (word: string) => `واژهٔ ${word} را بشنو`,
  },
  ms: {
    phonemeGardenSounds: 'Bunyi dan gambar bahasa Inggeris',
    phonemeGardenHearSound: (sound: string, word: string) => `Dengar bunyi ${sound} dalam ${word}`,
    phonemeGardenHearWord: (word: string) => `Dengar perkataan ${word}`,
  },
  'zh-HK': {
    phonemeGardenSounds: '英文發音同圖片',
    phonemeGardenHearSound: (sound: string, word: string) => `聽 ${word} 入面嘅 ${sound} 音`,
    phonemeGardenHearWord: (word: string) => `聽 ${word} 點讀`,
  },
  ja: {
    phonemeGardenSounds: 'えいごのおととえ',
    phonemeGardenHearSound: (sound: string, word: string) => `${word} の ${sound} のおとをきく`,
    phonemeGardenHearWord: (word: string) => `${word} のことばをきく`,
  },
} as const
