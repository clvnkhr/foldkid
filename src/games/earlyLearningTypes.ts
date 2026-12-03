import type { StringKey } from '../i18n'

export interface LearningPicture {
  readonly symbol: string | number
  readonly label?: StringKey
  readonly count?: number
  readonly style?: 'row' | 'grid' | 'tower' | 'shadow' | 'frame' | 'bridge' | 'left-half' | 'right-half'
  readonly tone?: 0 | 1 | 2
  readonly size?: 'small' | 'large'
  readonly badge?: string
  readonly filled?: number
  readonly rotation?: 0 | 90 | 180 | 270
}

export interface LearningChoice {
  readonly id: string
  readonly picture: LearningPicture
}

export interface LearningTrial {
  readonly prompt: StringKey
  readonly scene: readonly LearningPicture[]
  readonly cue?: readonly LearningPicture[]
  readonly choices: readonly LearningChoice[]
  readonly answer: readonly string[]
  readonly preview?: { readonly scene: readonly LearningPicture[]; readonly prompt: StringKey }
  readonly stepScenes?: readonly (readonly LearningPicture[])[]
  readonly successScene?: readonly LearningPicture[]
}
