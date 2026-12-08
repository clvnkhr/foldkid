import type { Message } from './earlyLearning'
import type { EarlyLearningGame } from './earlyLearningCatalogue'
import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

export interface EarlyLearningStageProps {
  readonly game: EarlyLearningGame
  readonly round: number
  readonly step: number
  readonly preview: boolean
  readonly won: boolean
  readonly failed?: boolean
  readonly wrong: string | null
  readonly trial: LearningTrial
  readonly language: string
  readonly muted: boolean
  readonly paused?: boolean
  readonly history: readonly string[]
  readonly label: (picture: LearningPicture) => string
  readonly pick: (id: string, currentStep?: number) => Message
  readonly ready: Message
}
