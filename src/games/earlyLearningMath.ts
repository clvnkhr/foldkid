import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const trainSets = [
  [{ symbol: '🍎', label: 'picnicBasketApple' }, { symbol: '🍌', label: 'picnicBasketBanana' }, { symbol: '🍇', label: 'picnicBasketGrapes' }],
  [{ symbol: '⭐', label: 'shapeStar' }, { symbol: '❤️', label: 'shapeHeart' }, { symbol: '🔵', label: 'colorBlue' }],
  [{ symbol: '🍓', label: 'picnicBasketStrawberry' }, { symbol: '🍇', label: 'picnicBasketGrapes' }, { symbol: '🍪', label: 'picnicBasketCookie' }],
  [{ symbol: '🟢', label: 'colorGreen' }, { symbol: '🔵', label: 'colorBlue' }, { symbol: '⭐', label: 'shapeStar' }],
] as const satisfies ReadonlyArray<readonly [LearningPicture, LearningPicture, LearningPicture]>

export const trainWagons = (round: number) => trainSets[round % trainSets.length]!

export const trainRoute = (round: number): readonly number[] => {
  const count = round < 3 ? 2 : 3
  return Array.from({ length: count }, (_, stop) => (round + stop * 2) % 3)
}

export const trainState = (history: readonly string[]) => {
  const wagons = new Map<number, number>()
  let stop = -1
  let deliveries = 0
  let moving = false
  for (const action of history) {
    if (action === 'depart') moving = true
    else if (action === 'arrive') { moving = false; stop += 1 }
    else if (action.startsWith('cargo')) deliveries += 1
    else {
      const [type, slot] = action.split(':').map(Number) as [number, number]
      wagons.set(slot, type)
    }
  }
  return { wagons, stop, moving, deliveries }
}

export const patternTrain = (round: number, wins: number): LearningTrial => {
  const wagons = trainWagons(round)
  const repeat = wins < 3 ? [0, 1] : round % 2 === 0 ? [0, 1, 2] : [0, 0, 1]
  const order = Array.from({ length: repeat.length * 2 + 1 }, (_, index) => repeat[index % repeat.length]!)
  const missing = wins < 2 ? [order.length - 1] : [order.length - 3, order.length - 1]
  const engine: LearningPicture = { symbol: '🚂', label: 'earlyEngine' }
  const blank: LearningPicture = { symbol: '', label: 'earlyTrainGap' }
  const answer = missing.map(index => `${order[index]}:${index}`)
  const route = trainRoute(round)
  return {
    prompt: 'earlyWorkshopTrain',
    scene: [engine, ...order.map((wagon, index) => missing.includes(index) ? blank : wagons[wagon]!)],
    choices: [
      ...missing.flatMap(index => wagons.map((picture, wagon) => ({ id: `${wagon}:${index}`, picture }))),
      ...wagons.map((picture, type) => ({ id: `cargo${type}:station`, picture })),
      { id: 'depart', picture: { symbol: '🚦', label: 'earlyWorkshopDrive' } },
      { id: 'arrive', picture: { symbol: '🚉' } },
    ],
    answer,
    freePlay: (history, choice) => {
      const state = trainState(history)
      const loading = state.wagons.size < answer.length
      const waiting = state.stop < state.deliveries
      if (loading) return answer.includes(choice) && !history.includes(choice) ? [...history, choice] : history
      if (state.moving) return choice === 'arrive' ? [...history, choice] : history
      if (state.deliveries === route.length) return history
      if (waiting) return choice === 'depart' ? [...history, choice] : history
      return choice === `cargo${route[state.stop]}:station` ? [...history, choice] : history
    },
    achieved: history => trainState(history).deliveries === route.length,
    celebrationMs: 2100,
  }
}
