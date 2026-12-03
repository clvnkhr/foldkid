import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const trainSets = [
  [{ symbol: '🍎', label: 'picnicBasketApple' }, { symbol: '🍌', label: 'picnicBasketBanana' }, { symbol: '🍇', label: 'picnicBasketGrapes' }],
  [{ symbol: '⭐', label: 'shapeStar' }, { symbol: '❤️', label: 'shapeHeart' }, { symbol: '🔵', label: 'colorBlue' }],
  [{ symbol: '🍓', label: 'picnicBasketStrawberry' }, { symbol: '🍇', label: 'picnicBasketGrapes' }, { symbol: '🍪', label: 'picnicBasketCookie' }],
  [{ symbol: '🟢', label: 'colorGreen' }, { symbol: '🔵', label: 'colorBlue' }, { symbol: '⭐', label: 'shapeStar' }],
] as const satisfies ReadonlyArray<readonly [LearningPicture, LearningPicture, LearningPicture]>

export const trainWagons = (round: number) => trainSets[round % trainSets.length]!

export const patternTrain = (round: number, wins: number): LearningTrial => {
  const wagons = trainWagons(round)
  const repeat = wins < 3 ? [0, 1] : round % 2 === 0 ? [0, 1, 2] : [0, 0, 1]
  const order = Array.from({ length: repeat.length * 2 + 1 }, (_, index) => repeat[index % repeat.length]!)
  const missing = wins < 2 ? [order.length - 1] : [order.length - 3, order.length - 1]
  const engine: LearningPicture = { symbol: '🚂', label: 'earlyEngine' }
  const blank: LearningPicture = { symbol: '', label: 'earlyTrainGap' }
  return {
    prompt: 'earlyWorkshopTrain',
    scene: [engine, ...order.map((wagon, index) => missing.includes(index) ? blank : wagons[wagon]!)],
    choices: missing.flatMap(index => wagons.map((picture, wagon) => ({ id: `${wagon}:${index}`, picture }))),
    answer: missing.map(index => `${order[index]}:${index}`),
    unordered: true,
  }
}
