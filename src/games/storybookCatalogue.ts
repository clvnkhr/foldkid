import { Schema as S } from 'effect'

import type { Language } from '../i18n'
import { classics, type StoryId } from '../i18n/storybookCollection'

interface Story {
  readonly spine: string
  readonly cover: number
  readonly translated: readonly [number, number, number, number, number]
}

// Plates 1…n follow the complete English edition, 0 is a dedicated cover.
// The shorter translations use selected plates plus their own scenes after n.
export const STORIES = {
  lionMouse:        { spine: '#ab6b49', cover: 1, translated: [1, 3, 4, 5, 6] },
  hareTortoise:     { spine: '#6d8151', cover: 1, translated: [2, 3, 5, 6, 7] },
  crowPitcher:      { spine: '#57798b', cover: 4, translated: [1, 2, 4, 5, 6] },
  threeLittlePigs:  { spine: '#ab6a72', cover: 16, translated: [17, 18, 19, 20, 21] },
  goldilocks:       { spine: '#977044', cover: 0, translated: [1, 4, 6, 8, 16] },
  enormousTurnip:   { spine: '#77609b', cover: 0, translated: [1, 2, 3, 11, 12] },
  littleRedHen:     { spine: '#ad6554', cover: 0, translated: [1, 2, 4, 5, 6] },
  northWindSun:     { spine: '#688ba0', cover: 1, translated: [1, 4, 5, 6, 7] },
  townCountryMouse: { spine: '#8472a2', cover: 1, translated: [1, 5, 6, 8, 12] },
  foxGrapes:        { spine: '#9a5e7d', cover: 1, translated: [1, 2, 4, 5, 6] },
  bundleSticks:     { spine: '#8b7455', cover: 3, translated: [2, 3, 4, 5, 7] },
  foxStork:         { spine: '#ad7357', cover: 1, translated: [2, 4, 7, 8, 9] },
  dogReflection:    { spine: '#537f8e', cover: 2, translated: [7, 8, 9, 10, 11] },
  antDove:          { spine: '#638d70', cover: 2, translated: [7, 8, 9, 10, 11] },
  antGrasshopper:   { spine: '#65814d', cover: 1, translated: [7, 8, 9, 10, 11] },
} as const satisfies Record<StoryId, Story>

export type Book = keyof typeof STORIES
export const Book = S.Literals(Object.keys(STORIES) as Book[])

const translatedCovers: Partial<Record<Book, number>> = {
  threeLittlePigs: 22, dogReflection: 8, antDove: 12, antGrasshopper: 12,
}

export const pageCount = (book: Book, language: Language): number =>
  language === 'en' ? classics[book].pages.length : STORIES[book].translated.length

export const picture = (book: Book, language: Language, page?: number): string => {
  const story = STORIES[book]
  const cover = language === 'en' ? story.cover : translatedCovers[book] ?? story.cover
  const plate = page === undefined ? cover : language === 'en' ? page + 1 : story.translated[page]
  return `${import.meta.env.BASE_URL}stories/${book}/${plate}.webp`
}
