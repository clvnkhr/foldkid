import type { LearningChoice, LearningTrial } from './earlyLearningTypes'

const sequence = (length: number, start = 0): number[] =>
  Array.from({ length }, (_, index) => start + index)

const lightFireflies = (round: number, wins: number): LearningTrial => {
  const goal = 2 + (round + 1) % Math.min(5, 2 + Math.floor(wins / 2))
  const quantity = Math.min(7, goal + 2)
  const choices = sequence(quantity).map(index => ({ id: String(index), picture: { symbol: '✦', label: 'earlyFirefly' as const } }))
  return {
    prompt: 'earlyPondLightPrompt', scene: [], choices,
    answer: choices.slice(0, goal).map(choice => choice.id), unordered: 'any', spokenCounts: sequence(goal, 1),
  }
}

const servePicnic = (round: number, wins: number): LearningTrial => {
  const portions = wins === 0 ? 1 : wins < 3 ? 2 : 1 + round % 3
  const plates = 2 + round % (wins < 4 ? 2 : 3)
  const choices = sequence(plates).map(index => ({ id: String(index), picture: { symbol: '🍽️', label: 'earlyEmptyPlate' as const } }))
  return {
    prompt: portions === 1 ? 'earlyOneSnackEach' : portions === 2 ? 'earlyTwoSnacksEach' : 'earlyPondThreeSnacksEach',
    scene: [{ symbol: '🍓', count: portions }], choices,
    answer: choices.flatMap(choice => Array.from({ length: portions }, () => choice.id)),
    unordered: true, spokenCounts: sequence(plates * portions, 1),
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
    answer, unordered: true, spokenCounts: sequence(answer.length, filled.size + 1),
  }
}

const hopBetweenPads = (round: number, wins: number): LearningTrial => {
  const length = Math.min(7, 4 + Math.floor(wins / 2))
  const first = wins < 3 ? 1 : 1 + round % 5
  const ordered = Array.from({ length }, (_, index) => first + index + (wins > 3 && index > 1 ? 1 : 0))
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
  return { prompt: 'earlyPondHopPrompt', scene: [], choices, answer: ordered.map(String), spokenCounts: ordered }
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
    celebrationMs: 2350,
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
