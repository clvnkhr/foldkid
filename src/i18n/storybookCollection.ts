import type { Language } from '../i18n'
import { aesop } from './classics/aesop'
import { enormousTurnip } from './classics/enormousTurnip'
import { goldilocks } from './classics/goldilocks'
import { littleRedHen } from './classics/littleRedHen'
import { threeLittlePigs } from './classics/threeLittlePigs'
import { storybookCreaturesCopy } from './storybookCreatures'
import { storyBookCrowTranslations } from './storybookCrow'
import { storybookFolktalesCopy } from './storybookFolktales'
import { storyBookHareTranslations } from './storybookHare'
import { storyBookLionTranslations } from './storybookLion'
import { storybookMeadowCopy } from './storybookMeadow'

export const classics = { ...aesop, threeLittlePigs, goldilocks, enormousTurnip, littleRedHen }
export type StoryId = keyof typeof classics

// The short translated tellings can have entirely different characters and endings.
type Translation = readonly [title: string, string, string, string, string, string]
const translations = {
  lionMouse: storyBookLionTranslations,
  hareTortoise: storyBookHareTranslations,
  crowPitcher: storyBookCrowTranslations,
  ...storybookFolktalesCopy,
  ...storybookMeadowCopy,
  ...storybookCreaturesCopy,
} satisfies Record<StoryId, Record<Exclude<Language, 'en'>, Translation>>

export const storybookDictionary = (language: Language) => ({
  storyBookName: (id: StoryId): string =>
    language === 'en' ? classics[id].title : translations[id][language][0],
  storyBookPage: (id: StoryId, index: number): string =>
    (language === 'en' ? classics[id].pages[index] : translations[id][language][index + 1]) ?? '',
  storyBookEdition: (id: StoryId): string => language === 'en' ? classics[id].source : '',
})
