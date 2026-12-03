import type { LearningChoice, LearningPicture, LearningTrial } from './earlyLearningTypes'

// Rotate and occasionally reverse the options so a solved layout does not
// teach the location of the next answer.
const arrange = (choices: readonly LearningChoice[], round: number): LearningChoice[] => {
  const offset = round % choices.length
  const rotated = [...choices.slice(offset), ...choices.slice(0, offset)]
  return Math.floor(round / choices.length) % 2 === 0 ? rotated : rotated.reverse()
}

const fireflyCount = (round: number, wins: number): LearningTrial => {
  const limit = Math.min(7, 3 + Math.floor(wins / 4))
  const quantity = 1 + round % limit
  const neighbors = [quantity, ...[1, -1, 2, -2].map(step => quantity + step)
    .filter(value => value >= 1 && value <= limit)].slice(0, 3)
  const choices = neighbors.map(symbol => ({ id: String(symbol), picture: { symbol } }))
  return {
    prompt: 'earlyCountFireflies',
    scene: [{ symbol: '✦', label: 'earlyFirefly', count: quantity, style: 'grid' }],
    choices: arrange(choices, round),
    answer: [String(quantity)],
  }
}

const snacks = [
  { symbol: '🍪', label: 'picnicBasketCookie' },
  { symbol: '🍓', label: 'picnicBasketStrawberry' },
  { symbol: '🍎', label: 'picnicBasketApple' },
  { symbol: '🍌', label: 'picnicBasketBanana' },
] as const satisfies readonly LearningPicture[]

const snackPlates = (round: number, wins: number): LearningTrial => {
  const snack = snacks[round % snacks.length]!
  const servings = wins >= 8 && round % 3 === 2 ? 2 : 1
  const plates = 2 + round % (wins >= 4 ? 4 : 2)
  const emptyPlate: LearningPicture = { symbol: '🍽️', label: 'earlyEmptyPlate', size: 'small' }
  const serving: LearningPicture = { ...snack, count: servings, style: 'row', badge: '🍽️' }
  const fullPlate: LearningPicture = { ...serving, size: 'small' }
  const stepScenes = Array.from({ length: plates + 1 }, (_, done) =>
    Array.from({ length: plates }, (_, index) => index < done ? fullPlate : emptyPlate))
  const choices = Array.from({ length: wins >= 6 ? 3 : 2 }, (_, index): LearningChoice => ({
    id: String(index + 1),
    picture: { ...snack, count: index + 1, style: 'row' },
  }))
  return {
    prompt: servings === 1 ? 'earlyOneSnackEach' : 'earlyTwoSnacksEach',
    scene: stepScenes[0]!,
    cue: [serving],
    choices: arrange(choices, round),
    answer: Array.from({ length: plates }, () => String(servings)),
    stepScenes,
  }
}

const towerPicture = (count: number, tone: 0 | 1 | 2): LearningPicture =>
  ({ symbol: '■', label: 'earlyTowerBlock', count, style: 'tower', tone })

const towerBuilders = (round: number, wins: number): LearningTrial => {
  const limit = wins < 4 ? 4 : 6
  const heights = Array.from({ length: wins < 4 ? 2 : 3 }, (_, offset) => 1 + (round + offset * (round % 2 + 1)) % limit)
  const matchHeight = wins >= 9 && round % 3 === 2
  const findShorter = wins >= 4 && round % 2 === 0
  const correct = matchHeight ? heights[Math.floor(round / 3) % heights.length]!
    : findShorter ? Math.min(...heights) : Math.max(...heights)
  const choices = heights.map((height, index): LearningChoice => ({
    id: String(height), picture: towerPicture(height, index === 2 ? 2 : index === 1 ? 1 : 0),
  }))
  return {
    prompt: matchHeight ? 'earlyFindSameTower' : findShorter ? 'earlyFindShortTower' : 'earlyFindTallTower',
    scene: matchHeight ? [towerPicture(correct, 2)] : [
      { symbol: '🏗️', label: 'earlyCrane' },
      { symbol: findShorter ? '⬇️' : '⬆️', label: findShorter ? 'earlyShortestTowerCue' : 'earlyTallestTowerCue', size: 'large' },
    ],
    choices: arrange(choices, round),
    answer: [String(correct)],
  }
}

const trainSets = [
  [{ symbol: '🍎', label: 'picnicBasketApple' }, { symbol: '🍌', label: 'picnicBasketBanana' }, { symbol: '🍇', label: 'picnicBasketGrapes' }],
  [{ symbol: '⭐', label: 'shapeStar' }, { symbol: '❤️', label: 'shapeHeart' }, { symbol: '🔵', label: 'colorBlue' }],
  [{ symbol: '🍓', label: 'picnicBasketStrawberry' }, { symbol: '🍇', label: 'picnicBasketGrapes' }, { symbol: '🍪', label: 'picnicBasketCookie' }],
  [{ symbol: '🟢', label: 'colorGreen' }, { symbol: '🔵', label: 'colorBlue' }, { symbol: '⭐', label: 'shapeStar' }],
] as const satisfies ReadonlyArray<readonly [LearningPicture, LearningPicture, LearningPicture]>

const patternTrain = (round: number, wins: number): LearningTrial => {
  const wagons = trainSets[round % trainSets.length]!
  const repeat = wins >= 6 && round % 2 === 1 ? [0, 0, 1] : [0, 1]
  const clueLength = repeat.length === 3 ? 5 : 3 + round % 2
  const missing = wins >= 3 && round % 3 === 0 ? 2 : 1
  const engine: LearningPicture = { symbol: '🚂', label: 'earlyEngine', size: 'small' }
  const blank: LearningPicture = { symbol: '❔', label: 'earlyTrainGap', size: 'small' }
  const order = Array.from({ length: clueLength + missing }, (_, index) => repeat[index % repeat.length]!)
  const stepScenes = Array.from({ length: missing + 1 }, (_, filled) => [
    engine,
    ...order.map((index, position): LearningPicture =>
      position < clueLength + filled ? { ...wagons[index]!, size: 'small' } : blank),
  ])
  const choices = wagons.slice(0, wins >= 4 ? 3 : 2).map((picture, index) => ({ id: String(index), picture }))
  return {
    prompt: 'earlyFinishTrain',
    scene: stepScenes[0]!,
    choices: arrange(choices, round),
    answer: order.slice(clueLength).map(String),
    stepScenes,
  }
}

export const mathTrials = { fireflyCount, snackPlates, towerBuilders, patternTrain }
