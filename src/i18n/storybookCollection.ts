import type { Language } from '../i18n'
import { storybookCreaturesCopy } from './storybookCreatures'
import { storybookFolktalesCopy } from './storybookFolktales'
import { storybookMeadowCopy } from './storybookMeadow'

type BookCopy = readonly [title: string, string, string, string, string, string]

const copy = {
  ...storybookFolktalesCopy,
  ...storybookMeadowCopy,
  ...storybookCreaturesCopy,
} satisfies Record<string, Record<Language, BookCopy>>

export type AddedStoryId = keyof typeof copy

export const storyKeys = (id: AddedStoryId) => [
  `storyBook_${id}_title`, `storyBook_${id}_1`, `storyBook_${id}_2`,
  `storyBook_${id}_3`, `storyBook_${id}_4`, `storyBook_${id}_5`,
] as const

type BookKey = ReturnType<typeof storyKeys>[number]

export const storybookDictionary = (language: Language): Record<BookKey, string> =>
  Object.fromEntries((Object.keys(copy) as AddedStoryId[]).flatMap(id => {
    const text = copy[id][language]
    return storyKeys(id).map((key, index) => [key, text[index]])
  })) as Record<BookKey, string>
