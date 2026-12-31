import { Schema as S } from 'effect'
import { ts } from 'foldkit/schema'
import { EarlyLearningRoom } from './games/earlyLearningCatalogue'

export const PageLanding = ts('PageLanding')
export const PageCounter = ts('PageCounter')
export const PageFindIt = ts('PageFindIt')
export const PageBubbles = ts('PageBubbles')
export const PageBubbles3d = ts('PageBubbles3d')
export const PageDraw = ts('PageDraw')
export const PageMusicBox = ts('PageMusicBox')
export const PageMemory = ts('PageMemory')
export const PagePhonemeGarden = ts('PagePhonemeGarden')
export const PageAudioTest = ts('PageAudioTest')
export const PageSpeakerCalculator = ts('PageSpeakerCalculator')
export const PageWhackamole = ts('PageWhackamole')
export const PagePattern = ts('PagePattern')
export const PageBsl = ts('PageBsl')
export const PageRps = ts('PageRps')
export const PageMagneticBlocks = ts('PageMagneticBlocks')
export const PageTalkingKeyboard = ts('PageTalkingKeyboard')
export const PageTalkingClock = ts('PageTalkingClock')
export const PageGrowingNumbers = ts('PageGrowingNumbers')
export const PageShapeWorkshop = ts('PageShapeWorkshop')
export const PageHandwriting = ts('PageHandwriting')
export const PageChineseHandwriting = ts('PageChineseHandwriting')
export const PageCharacterLab = ts('PageCharacterLab')
export const PageDotShapes = ts('PageDotShapes')
export const PageShapeMatch = ts('PageShapeMatch')
export const PagePicnicBasket = ts('PagePicnicBasket')

export const PageColorMixing = ts('PageColorMixing')
export const PageSequenceWords = ts('PageSequenceWords')
export const PageTarot = ts('PageTarot')
export const PageEarlyLearning = ts('PageEarlyLearning', { room: EarlyLearningRoom })
export const PageStorybook = ts('PageStorybook')
export const PageReadingLessons = ts('PageReadingLessons')
export const PageSoundSwap = ts('PageSoundSwap')
export const PageSoundSnacks = ts('PageSoundSnacks')
export const PageNumberBus = ts('PageNumberBus')

export const Page = S.Union([
  PageLanding,
  PageCounter,
  PageFindIt,
  PageBubbles,
  PageDraw,
  PageMusicBox,
  PageMemory,
  PagePhonemeGarden,
  PageAudioTest,
  PageSpeakerCalculator,
  PageWhackamole,
  PagePattern,
  PageBsl,
  PageRps,
  PageMagneticBlocks,
  PageTalkingKeyboard,
  PageTalkingClock,
  PageGrowingNumbers,
  PageShapeWorkshop,
  PageBubbles3d,
  PageHandwriting,
  PageChineseHandwriting,
  PageCharacterLab,
  PageDotShapes,
  PageShapeMatch,
  PagePicnicBasket,
  PageColorMixing,
  PageSequenceWords,
  PageTarot,
  PageEarlyLearning,
  PageStorybook,
  PageReadingLessons,
  PageSoundSwap,
  PageSoundSnacks,
  PageNumberBus,
])
export type Page = typeof Page.Type
