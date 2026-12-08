// Run through export-speech-phrases.mjs to reuse the same translations and
// catalogues as the app, including its TypeScript and JSON imports.
import { Language, t, tf, type StringKey } from '../src/i18n'
import { numberToWord } from '../src/numberWords'
import { SHAPE_PAGES } from '../src/games/bubbles'
import { BUBBLE3D_SHAPE_KEYS, spokenCreation } from '../src/games/bubbles3d'
import { BUBBLE3D_COLORS } from '../src/games/bubbles3dCreation'
import { BUBBLE3D_SHAPES } from '../src/games/bubbles3dShapes'
import { canonicalCharacter, CHARACTER_LAB_CHARACTERS, CHARACTER_LAB_COMMON_RADICALS, CHARACTER_LAB_PALETTE } from '../src/games/characterLabDomain'
import { CHINESE_HANDWRITING_TARGETS, chineseHandwritingTargetText } from '../src/games/chineseHandwritingTargets'
import { COLOR_NAMES } from '../src/games/colorMixingDomain'
import { emojiName, emojiPoolForPacks } from '../src/games/findit'
import { PUZZLES, sequenceTermAt } from '../src/games/growingNumbers'
import { HANDWRITING_LETTERS, HANDWRITING_NUMBERS, HANDWRITING_WORDS } from '../src/games/handwritingPaths'
import { PHONEME_CARDS } from '../src/games/phonemeGarden'
import { FOODS } from '../src/games/picnicBasketDomain'
import { GROUPS, wordsFor } from '../src/games/sequenceWordsDomain'
import { initialRound } from '../src/games/shapeMatchDomain'
import { SHAPE_KEYS } from '../src/games/shapeMatchShapes'
import { puzzleCompletionPhrase, WORKSHOP_PUZZLES } from '../src/games/shapeWorkshop'
import { STORIES } from '../src/games/storybookCatalogue'
import { timePhrase } from '../src/games/talkingClock'
import { promptFor, questionPromptFor, QUESTIONS } from '../src/games/talkingKeyboard'
import { cardKey, fullDeck } from '../src/games/tarotDomain'

const COUNT_LIMIT = 120
const PALETTE_PREVIEW_SIZE = 24
const MAGNETIC_BLOCK_LIMIT = 48
const COMPACT_RECTANGLE_LIMIT = 20
const COMMON_FIND_IT_QUESTIONS = 48
const COMMON_BUBBLE_SOLIDS = ['sphere', 'cube', 'cuboid', 'roundedCube', 'tetrahedron', 'cone', 'cylinder', 'hemisphere', 'torus', 'ellipsoid']

interface Options {
  readonly priorityOnly?: boolean
  readonly countLimit?: number
  readonly compact?: boolean
  readonly extended?: boolean
}

export const collectSpeechPhrases = ({ priorityOnly = false, countLimit = COUNT_LIMIT, compact = false, extended = false }: Options = {}): Record<Language, string[]> => {
  if (!Number.isSafeInteger(countLimit) || countLimit < 0) throw new Error('Counter speech limit must be a nonnegative integer')
  const catalogue = new Map(Language.members.map(member => [member.literal, new Set<string>()]))
  const add = (locale: Language, ...phrases: string[]): void => {
    for (const phrase of phrases) if (phrase.trim()) catalogue.get(locale)!.add(phrase)
  }

  for (const [locale] of catalogue) {
    for (let value = 0; value <= countLimit; value++) {
      add(locale, numberToWord(value, locale))
      if (value > 0) add(locale, numberToWord(-value, locale))
    }
  }
  add('zh', ...CHARACTER_LAB_COMMON_RADICALS.map(canonicalCharacter), ...CHARACTER_LAB_PALETTE.slice(0, PALETTE_PREVIEW_SIZE))
  for (const letter of HANDWRITING_LETTERS) {
    add('en', tf('handwritingSpokenLetter', 'en', letter.toUpperCase(), 'upper'), tf('handwritingSpokenLetter', 'en', letter, 'lower'))
  }
  add('en', ...HANDWRITING_NUMBERS, ...HANDWRITING_WORDS.map(({ text }) => text))

  if (!priorityOnly) {
    for (const [locale] of catalogue) {
      const shapes = ['bubble', ...SHAPE_PAGES.flat().map(shape => SHAPE_KEYS[shape])] as const
      for (const color of BUBBLE3D_COLORS) {
        const name = t(color.key, locale)
        if (compact) add(locale, name, name.toLowerCase())
        for (const [index, shape] of shapes.entries()) {
          if (!compact || color.value === 'rainbow' || index <= SHAPE_PAGES[0].length) {
            add(locale, tf('coloredShape', locale, name.toLowerCase(), t(shape, locale).toLowerCase()))
          }
        }
        for (const { id } of BUBBLE3D_SHAPES) {
          if (!compact || color.value === 'rainbow' || COMMON_BUBBLE_SOLIDS.includes(id)) add(locale, spokenCreation(id, color.value, locale))
          if (compact) {
            const label = t(BUBBLE3D_SHAPE_KEYS[id], locale)
            add(locale, label, label.toLowerCase())
          }
        }
      }

      const number = new Intl.NumberFormat(locale)
      for (let value = 0; value <= countLimit; value++) add(locale, number.format(value))
      for (const { labelKey, kind } of PUZZLES) {
        add(locale, t(labelKey, locale))
        for (let lesson = 0; lesson < (compact ? Math.min(countLimit, 24) : countLimit); lesson++) {
          add(locale, number.format(sequenceTermAt(kind, lesson)))
        }
      }
      for (const key of ['growingNumbersCorrect', 'growingNumbersTryAgain', 'growingGardenMode', 'growingNumbersExplore', 'growingNumbersQuiz',
        'sequenceWordsConnectHint', 'shapeWorkshopReplay', 'calcPlus', 'calcMinus', 'calcTimes', 'calcDivide', 'calcEquals'] as const) {
        add(locale, t(key, locale))
      }
      for (const group of GROUPS) wordsFor(group, locale).forEach((word, index) => {
        add(locale, word, `${number.format(index + 1)}. ${word}`)
      })
      const rectangleLimit = compact ? COMPACT_RECTANGLE_LIMIT : MAGNETIC_BLOCK_LIMIT
      for (let rows = 1; rows <= rectangleLimit; rows++) {
        for (let columns = 1; rows * columns <= rectangleLimit; columns++) {
          add(locale, tf('magneticBlocksSpokenRectangle', locale, number.format(rows * columns), number.format(rows), number.format(columns), rows === columns))
        }
      }

      for (const [index, emoji] of emojiPoolForPacks(undefined).entries()) {
        const name = emojiName(emoji, locale)
        add(locale, name)
        if (!compact || index < COMMON_FIND_IT_QUESTIONS) add(locale, tf('whereIs', locale, name))
      }
      for (const color of COLOR_NAMES) add(locale, t(`colorMixing${color[0]!.toUpperCase()}${color.slice(1)}` as StringKey, locale))
      for (const index of fullDeck()) add(locale, t(cardKey(index), locale))
      for (const letter of HANDWRITING_LETTERS) add(locale, letter)

      const matchNames = Object.values(SHAPE_KEYS).map(key => t(key, locale))
      add(locale, ...matchNames)
      for (const home of initialRound('pairs').homes) add(locale,
        tf('shapeMatchPair', locale, t(SHAPE_KEYS[home[0]!], locale), t(SHAPE_KEYS[home[1]!], locale)))
      for (const puzzle of WORKSHOP_PUZZLES) {
        add(locale, t(puzzle.nameKey, locale), puzzleCompletionPhrase(puzzle, locale))
        for (const piece of puzzle.pieces) add(locale, t(piece.nameKey, locale))
      }

      const foods = FOODS.map(({ labelKey }) => t(labelKey, locale))
      for (const [index, first] of foods.entries()) {
        add(locale, tf('picnicBasketOrder', locale, first, '', ''))
        const menu = compact && index < 8 ? foods.slice(0, 8) : compact ? [] : foods
        for (const second of menu) {
          if (second === first) continue
          add(locale, tf('picnicBasketOrder', locale, first, second, ''))
          if (extended) for (const third of foods) {
            if (third !== first && third !== second) add(locale, tf('picnicBasketOrder', locale, first, second, third))
          }
        }
      }

      if (extended) {
        for (const first of matchNames) for (const second of matchNames) add(locale, tf('shapeMatchPair', locale, first, second))
        add(locale, t('storyBookEnd', locale))
        for (const story of Object.values(STORIES)) {
          const pages = story.pages.map(key => t(key, locale))
          add(locale, tf('storyBookOpening', locale, t(story.title, locale), pages[0]!), ...pages)
        }
      }
    }
    for (const { letter, word, wordIndex } of QUESTIONS) {
      add('en', promptFor(letter, word))
      if (!compact || wordIndex < 3) add('en', questionPromptFor(word))
    }
    for (const { exampleWord } of PHONEME_CARDS) add('en', exampleWord)
    for (let hour = 1; hour <= 12; hour++) {
      for (let minute = 0; minute < 60; minute += extended ? 1 : 15) {
        add('en', `It's ${timePhrase(hour, minute, 'natural')}.`, `It's ${timePhrase(hour, minute, 'digital')}.`)
      }
    }
    for (const character of CHARACTER_LAB_CHARACTERS) add('zh', character, canonicalCharacter(character))
    CHINESE_HANDWRITING_TARGETS.forEach((_, index) => add('zh', chineseHandwritingTargetText(index)))
  }

  return Object.fromEntries(Array.from(catalogue, ([locale, phrases]) => [locale, [...phrases]])) as Record<Language, string[]>
}
