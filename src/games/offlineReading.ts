import { OFFLINE_READING_BLENDS } from './offlineReadingBlends'
import { OFFLINE_READING_FLUENCY } from './offlineReadingFluency'
import { OFFLINE_READING_FOUNDATIONS } from './offlineReadingFoundations'

interface OfflineReadingLesson {
  readonly patterns: readonly string[]
  readonly words: readonly string[]
  readonly lines: readonly string[]
  readonly heartWords?: readonly string[]
  readonly kind?: 'words' | 'reading'
  readonly blend?: readonly string[]
  readonly review?: readonly string[]
}

// Sound targets are indexed by the public Hannah Ward lesson numbers. Practice text is original.
export const OFFLINE_READING_LESSONS: readonly OfflineReadingLesson[] = [
  ...OFFLINE_READING_FOUNDATIONS,
  ...OFFLINE_READING_BLENDS,
  ...OFFLINE_READING_FLUENCY,
]

export const PracticeRow = {
  patterns: 0,
  words: 1,
  tricky: 2,
  mixed: 3,
  blend: 4,
  example: 5,
  firstLine: 6,
} as const

export const practiceKind = (lesson: number): 'guided' | 'words' | 'reading' =>
  OFFLINE_READING_LESSONS[lesson - 1]?.kind ?? 'guided'

export const practiceRows = (lesson: number): readonly (readonly string[])[] => {
  const content = OFFLINE_READING_LESSONS[lesson - 1]
  if (!content) return []
  const guided = content.kind === undefined
  const { patterns, words, lines } = content
  const mixed = content.review ?? (guided && patterns.length > 1 ? [...patterns.slice(1), ...patterns.slice(0, 1)] : [])
  return [
    patterns,
    words,
    content.heartWords ?? [],
    mixed,
    guided ? content.blend ?? [] : [],
    guided ? words.slice(0, 1) : [],
    ...lines.map(line => line.trim().split(/\s+/u)),
  ]
}
