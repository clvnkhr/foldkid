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
  const delivered = new Set<number>()
  let stop: number | null = null
  let selected: number | null = null
  let misses = 0
  let moving = false
  for (const action of history) {
    if (action.startsWith('load:')) selected = Number(action.slice(5))
    else if (action.startsWith('depart:')) { moving = true; stop = Number(action.slice(7)) }
    else if (action === 'arrive') moving = false
    else if (action.startsWith('cargo') && stop !== null) delivered.add(stop)
    else if (action.startsWith('miss:')) misses += 1
    else {
      const [type, slot] = action.split(':').map(Number) as [number, number]
      wagons.set(slot, type)
      selected = null
    }
  }
  return { wagons, stop, moving, delivered, misses, selected }
}

export const trainMissLimit = 2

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
      ...wagons.map((picture, type) => ({ id: `load:${type}`, picture })),
      ...wagons.map((picture, type) => ({ id: `cargo${type}:station`, picture })),
      ...route.map(type => ({ id: `depart:${type}`, picture: wagons[type]! })),
      { id: 'arrive', picture: { symbol: '🚉' } },
    ],
    answer,
    freePlay: (history, choice) => {
      const state = trainState(history)
      const loading = state.wagons.size < answer.length
      if (state.misses >= trainMissLimit || state.delivered.size === route.length) return history
      if (loading) {
        if (/^load:[0-2]$/.test(choice)) {
          return choice === `load:${state.selected}` ? history : [...history.filter(action => !action.startsWith('load:')), choice]
        }
        const slot = Number(choice.split(':')[1])
        return answer.includes(choice) && !state.wagons.has(slot)
          ? [...history.filter(action => !action.startsWith('load:')), choice] : history
      }
      if (state.moving) return choice === 'arrive' ? [...history, choice] : history
      if (choice.startsWith('depart:')) {
        const destination = Number(choice.slice(7))
        return route.includes(destination) && !state.delivered.has(destination) && state.stop !== destination
          ? [...history, choice] : history
      }
      if (state.stop === null || state.delivered.has(state.stop) || !/^cargo[0-2]:station$/.test(choice)) return history
      return [...history, choice === `cargo${state.stop}:station` ? choice : `miss:${choice}`]
    },
    rejected: (history, choice) => /^\d+:\d+$/.test(choice) && !trainState(history).wagons.has(Number(choice.split(':')[1])),
    achieved: history => trainState(history).delivered.size === route.length,
    failed: history => trainState(history).misses >= trainMissLimit,
  }
}
