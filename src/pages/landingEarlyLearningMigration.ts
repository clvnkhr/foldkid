import { EarlyLearningGame, EarlyLearningRoom, earlyLearningRooms } from '../games/earlyLearningCatalogue'

const firstActivityIndex = 27
const legacyRoomIndices = EarlyLearningGame.literals.map(game => firstActivityIndex +
  EarlyLearningRoom.literals.findIndex(room => earlyLearningRooms[room].games.some(variant => variant === game)))

// The two released activity catalogues followed the same first 27 game cards.
export const isLegacyActivityCatalogue = (length: number): boolean => length === 37 || length === 47

export const mergeActivityOrder = (order: readonly number[]): readonly number[] =>
  isLegacyActivityCatalogue(order.length)
    ? [...new Set(order.map(index => legacyRoomIndices[index - firstActivityIndex] ?? index))]
    : order

export const mergeActivityVisibility = (hidden: readonly boolean[], index: number): boolean | undefined =>
  isLegacyActivityCatalogue(hidden.length) && index >= firstActivityIndex
    ? index < firstActivityIndex + EarlyLearningRoom.literals.length
      ? legacyRoomIndices.every((roomIndex, position) => roomIndex !== index || hidden[firstActivityIndex + position] === true)
      : undefined
    : hidden[index]
