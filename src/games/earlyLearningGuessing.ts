import type { LearningChoice, LearningTrial } from './earlyLearningTypes'

export const missLimit = 2
const missKey = (choice: string): string => `miss:${choice}`
export const missedGuess = (history: readonly string[], choice: string): boolean => history.includes(missKey(choice))
export const missesLeft = (history: readonly string[]): number =>
  Math.max(0, missLimit - history.filter(entry => entry.startsWith('miss:')).length)

export const limitedGuesses = (answer: readonly string[]): Required<Pick<LearningTrial, 'freePlay' | 'achieved' | 'failed'>> => {
  const achieved = (history: readonly string[]) => answer.every(choice => history.includes(choice))
  const failed = (history: readonly string[]) => !achieved(history) && missesLeft(history) === 0
  return {
    achieved, failed,
    freePlay: (history, choice) => {
      const guess = answer.includes(choice) ? choice : missKey(choice)
      return achieved(history) || failed(history) || history.includes(guess) ? history : [...history, guess]
    },
  }
}

export const selectMatch = (id: string): string => `select:${id}`
export const placeMatch = (id: string): string => `place:${id}`
export const selectedMatch = (history: readonly string[]): string | undefined =>
  history.find(entry => entry.startsWith('select:'))?.slice('select:'.length)
export const selectedSlot = (history: readonly string[]): string | undefined =>
  history.find(entry => entry.startsWith('place:'))?.slice('place:'.length)

export const matchChoices = (pieces: readonly LearningChoice[], slots: readonly LearningChoice[]): readonly LearningChoice[] => [
  ...pieces.flatMap(({ id, picture }) => [
    { id: selectMatch(id), picture },
    ...slots.map(slot => ({ id: `${id}:${slot.id}`, picture })),
  ]),
  ...slots.map(({ id, picture }) => ({ id: placeMatch(id), picture })),
]

export const limitedMatches = (answer: readonly string[]): ReturnType<typeof limitedGuesses> => {
  const game = limitedGuesses(answer)
  return {
    ...game,
    freePlay: (history, choice) => {
      if (game.achieved(history) || game.failed(history)) return history
      const currentPiece = selectedMatch(history)
      const currentSlot = selectedSlot(history)
      const matches = answer.filter(entry => history.includes(entry))
      const selection = currentPiece !== undefined ? selectMatch(currentPiece) :
        currentSlot !== undefined ? placeMatch(currentSlot) : undefined
      const unselected = selection === undefined ? history : history.filter(entry => entry !== selection)
      const [action, target] = choice.split(':')
      const piece = action === 'select' ? target : action === 'place' ? currentPiece : action
      const slot = action === 'select' ? currentSlot : target
      if (matches.some(entry => entry.startsWith(`${piece}:`) || entry.endsWith(`:${slot}`))) return history
      if (piece === undefined || slot === undefined) return choice === selection ? unselected : [...unselected, choice]
      const match = `${piece}:${slot}`
      const clearSelection = answer.includes(match) && (piece === currentPiece || slot === currentSlot)
      return game.freePlay(clearSelection ? unselected : history, match)
    },
  }
}
