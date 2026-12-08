import type { LearningChoice, LearningTrial } from './earlyLearningTypes'

const sequence = (length: number, start = 0): number[] =>
  Array.from({ length }, (_, index) => start + index)

export const pondPlaced = (history: readonly string[]): readonly string[] => history.filter(id => /^\d+$/.test(id))
export const pondMisses = (history: readonly string[]): number => history.filter(id => id.startsWith('miss:')).length
export const pondMissLimit = 2

const lightFireflies = (round: number, wins: number): LearningTrial => {
  const goal = 2 + (round + 1) % Math.min(5, 2 + Math.floor(wins / 2))
  const quantity = Math.min(7, goal + 2)
  const choices = sequence(quantity).map(index => ({ id: String(index), picture: { symbol: '✦', label: 'earlyFirefly' as const } }))
  return {
    prompt: 'earlyPondLightPrompt', scene: [{ symbol: goal }],
    choices: [...choices, ...choices.map(choice => ({ ...choice, id: `release:${choice.id}` })),
      { id: 'seal', picture: { symbol: '✓', label: 'earlyPondCheck' } }],
    answer: [...choices.slice(0, goal).map(choice => choice.id), 'seal'], unordered: true,
    freePlay: (history, choice) => {
      const caught = pondPlaced(history)
      if (history.at(-1) === 'seal') return history
      if (choice === 'seal') return [...caught, 'seal']
      if (choice.startsWith('release:')) return caught.includes(choice.slice(8)) ? caught.filter(id => id !== choice.slice(8)) : history
      return choices.some(option => option.id === choice) && !caught.includes(choice) ? [...caught, choice] : history
    },
    achieved: history => history.at(-1) === 'seal' && pondPlaced(history).length === goal,
    failed: history => history.at(-1) === 'seal' && pondPlaced(history).length !== goal,
    spokenCount: history => history.at(-1) === 'seal' ? undefined : history.length,
  }
}

const servePicnic = (round: number, wins: number): LearningTrial => {
  const portions = wins === 0 ? 1 : wins < 3 ? 2 : 1 + round % 3
  const plates = 2 + round % (wins < 4 ? 2 : 3)
  const choices = sequence(plates).map(index => ({ id: String(index), picture: { symbol: '🍽️', label: 'earlyEmptyPlate' as const } }))
  const quota = plates * portions
  const exact = (history: readonly string[]) => choices.every(plate => history.filter(served => served === plate.id).length === portions)
  return {
    prompt: portions === 1 ? 'earlyOneSnackEach' : portions === 2 ? 'earlyTwoSnacksEach' : 'earlyPondThreeSnacksEach',
    scene: [{ symbol: '🍓', count: portions }, { symbol: plates }],
    choices: [...choices, ...choices.map(choice => ({ ...choice, id: `take:${choice.id}` })),
      { id: 'serve', picture: { symbol: '✓', label: 'earlyPondCheck' } }],
    answer: [...choices.flatMap(choice => Array.from({ length: portions }, () => choice.id)), 'serve'],
    unordered: true,
    freePlay: (history, choice) => {
      if (history.at(-1) === 'serve') return history
      if (choice === 'serve') return [...history, 'serve']
      if (choice.startsWith('take:')) {
        const last = history.lastIndexOf(choice.slice(5))
        return last < 0 ? history : history.filter((_, index) => index !== last)
      }
      return history.length < quota && choices.some(option => option.id === choice) ? [...history, choice] : history
    },
    achieved: history => history.at(-1) === 'serve' && exact(history),
    failed: history => history.at(-1) === 'serve' && !exact(history),
    spokenCount: history => history.at(-1) === 'serve' ? undefined : history.length,
  }
}

const fillHoneycomb = (round: number, wins: number): LearningTrial => {
  const cells = wins < 4 ? 5 : 7
  const filled = new Set(sequence(2 + round % 2).map(offset => (round + offset * 2) % cells))
  const choices = sequence(cells)
    .map(index => ({ id: String(index), picture: { symbol: '⬡', label: 'earlyPondCell' as const } }))
  const answer = choices.filter(choice => !filled.has(Number(choice.id))).map(choice => choice.id)
  return {
    prompt: 'earlyPondFillPrompt', scene: [{ symbol: '●', style: 'frame', count: cells, filled: filled.size }], choices,
    answer, unordered: true,
    freePlay: (history, choice) => {
      if (history.includes(choice) || history.at(-1) === `miss:${choice}`) return history
      return [...history, filled.has(Number(choice)) ? `miss:${choice}` : choice]
    },
    achieved: history => pondPlaced(history).length === answer.length,
    failed: history => pondMisses(history) >= pondMissLimit,
    spokenCount: history => history.at(-1)?.startsWith('miss:') ? undefined : filled.size + pondPlaced(history).length,
  }
}

const hopBetweenPads = (round: number, wins: number): LearningTrial => {
  const length = Math.min(7, 4 + Math.floor(wins / 2))
  const first = wins < 3 ? 1 : 1 + round % 5
  const ordered = sequence(length, first)
  const padNumbers = [...ordered]
  let seed = round + 89
  for (let index = length - 1; index > 0; index -= 1) {
    seed = Math.imul(seed, 1664525) + 1013904223
    const swap = (seed >>> 16) % (index + 1)
    const number = padNumbers[index]!
    padNumbers[index] = padNumbers[swap]!
    padNumbers[swap] = number
  }
  const choices: LearningChoice[] = padNumbers.map(symbol => ({ id: String(symbol), picture: { symbol } }))
  const target = ordered.at(-1)!
  return {
    prompt: 'earlyPondHopPrompt', scene: [{ symbol: first - 1 }, { symbol: target }], choices, answer: ordered.map(String),
    freePlay: (history, choice) => {
      const place = Number(pondPlaced(history).at(-1) ?? first - 1)
      const next = Number(choice)
      if (!padNumbers.includes(next) || history.includes(choice) || history.at(-1) === `miss:${choice}`) return history
      return [...history, next > place && next <= place + 2 ? choice : `miss:${choice}`]
    },
    achieved: history => pondPlaced(history).at(-1) === String(target),
    failed: history => pondMisses(history) >= pondMissLimit,
    spokenCount: history => history.at(-1)?.startsWith('miss:') ? undefined : Number(history.at(-1)),
  }
}

export const pondScaleZones = ['left', 'right', 'tray'] as const
export type ScaleZone = typeof pondScaleZones[number]

export const pondScaleLocations = (trial: LearningTrial, history: readonly string[]): readonly ScaleZone[] => {
  const total = trial.scene[0]?.count ?? 0
  const left = trial.scene[1]?.count ?? 0
  const right = trial.scene[2]?.count ?? 0
  return Array.from({ length: total }, (_, id) => {
    const position = history.find(entry => entry.startsWith(`${id}:`))?.split(':')[1]
    return pondScaleZones.find(zone => zone === position) ?? (id < left ? 'left' : id < left + right ? 'right' : 'tray')
  })
}

const balanceLeaves = (round: number, wins: number): LearningTrial => {
  const half = 2 + round % (wins < 3 ? 2 : 4)
  const left = wins < 2 ? half - 1 : half + 1
  const right = wins < 2 ? 0 : half - (wins > 4 ? 1 : 2)
  const positions = sequence(half * 2).flatMap(id => pondScaleZones.map(zone => ({
    id: `${id}:${zone}`, picture: { symbol: '🐞', label: 'earlyPondLadybird' as const },
  })))
  const initialScene = [
    { symbol: '🐞', count: half * 2 }, { symbol: '🐞', count: left }, { symbol: '🐞', count: right },
  ]
  const step = (history: readonly string[], choice: string): readonly string[] => {
    const [id, zone] = choice.split(':')
    const index = Number(id)
    if (!id || !Number.isInteger(index) || index < 0 || index >= half * 2 ||
      !pondScaleZones.some(location => location === zone) || pondScaleLocations(trial, history)[index] === zone) return history
    return [...history.filter(entry => !entry.startsWith(`${id}:`)), choice]
  }
  const trial: LearningTrial = {
    prompt: 'earlyPondBalancePrompt', scene: initialScene, choices: positions, unordered: true,
    answer: sequence(half * 2).filter(id => id < half ? id >= left : id < left || id >= left + right)
      .map(id => `${id}:${id < half ? 'left' : 'right'}`),
    freePlay: step,
    achieved: history => {
      const locations = pondScaleLocations(trial, history)
      return locations.filter(zone => zone === 'left').length === half && !locations.includes('tray')
    },
  }
  return trial
}

export const pondTrials = {
  fireflyCount: lightFireflies,
  snackPlates: servePicnic,
  fillFrame: fillHoneycomb,
  lilyPadNumbers: hopBetweenPads,
  sameAmount: balanceLeaves,
}
