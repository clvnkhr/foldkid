import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const rotateChoices = <A>(values: readonly A[], round: number): A[] => {
  const offset = (round + Math.floor(round / values.length)) % values.length
  return [...values.slice(offset), ...values.slice(0, offset)]
}

const directions = [
  { rotation: 0, label: 'earlySpinUp' }, { rotation: 90, label: 'earlySpinRight' },
  { rotation: 180, label: 'earlySpinDown' }, { rotation: 270, label: 'earlySpinLeft' },
] as const

const spinToMatch = (round: number, wins: number): LearningTrial => {
  const target = round % directions.length
  const turns = 1 + round % (wins < 3 ? 2 : 3)
  const origin = (target + directions.length - turns) % directions.length
  const arrow = (direction: number, tone: 0 | 1): LearningPicture =>
    ({ symbol: '⬆️', size: 'large', tone, ...directions[direction]!, ...(tone === 1 ? { badge: '↻' } : {}) })
  const stepScenes = Array.from({ length: turns + 1 }, (_, done) =>
    [arrow(target, 0), arrow((origin + done) % directions.length, 1)])
  return {
    prompt: 'earlySpinPrompt',
    scene: stepScenes[0]!,
    choices: [{ id: 'turn', picture: { symbol: '↻', label: 'earlySpinTurn' } }],
    answer: Array.from({ length: turns }, () => 'turn'),
    stepScenes,
  }
}

const fruit = ['🍉', '🍏', '🍓', '🍌', '🍇', '🍐', '🍊'] as const

const puzzleHalves = (round: number, wins: number): LearningTrial => {
  const correct = fruit[round % fruit.length]!
  const candidates = Array.from({ length: wins < 3 ? 2 : 3 }, (_, offset) => fruit[(round + offset) % fruit.length]!)
  return {
    prompt: 'earlyPuzzleHalvesPrompt',
    scene: [{ symbol: correct, style: 'left-half', size: 'large' }],
    choices: rotateChoices(candidates, round).map(symbol => ({ id: symbol, picture: { symbol, style: 'right-half' } })),
    answer: [correct],
    successScene: [{ symbol: correct, size: 'large' }],
  }
}

const opposites = [
  ['☀️', '🌙', '🎈', '🌈'], ['🔥', '🧊', '🧸', '🌳'], ['🔒', '🔓', '📖', '⏰'],
  ['⬆️', '⬇️', '🟡', '🔔'], ['🔇', '🔊', '🔑', '🧢'], ['☂️', '🌂', '🌼', '🎁'],
] as const
const pairings = [
  ['🔑', '🔒', '🧸', '👟'], ['🦷', '🪥', '🍴', '🧤'], ['🧦', '👟', '🪥', '🧸'],
  ['🍝', '🍴', '🧢', '🪥'], ['🐕', '🦴', '🚗', '🧤'], ['📮', '✉️', '👟', '🐟'],
] as const

const pairedPictures = (
  round: number, wins: number, pairs: readonly (readonly [string, string, string, string])[],
  prompt: LearningTrial['prompt'],
): LearningTrial => {
  const length = wins < 2 ? 2 : 3
  const clues = Array.from({ length }, (_, index) => pairs[(round + index) % pairs.length]!)
  const distractor = clues[0]!.slice(2).find(symbol => clues.every(([, match]) => match !== symbol))
  const options = rotateChoices([...clues.map(([, match]) => match), ...(distractor ? [distractor] : [])], round + 1)
  return {
    prompt, scene: clues.map(([symbol]) => ({ symbol })),
    choices: options.flatMap((symbol, piece) => clues.map((_, slot) => ({ id: `${piece}:${slot}`, picture: { symbol } }))),
    answer: clues.map(([, match], slot) => `${options.indexOf(match)}:${slot}`),
    unordered: true,
  }
}

const oppositePairs = (round: number, wins: number): LearningTrial =>
  pairedPictures(round, wins, opposites, 'earlyOppositePrompt')

const goTogether = (round: number, wins: number): LearningTrial =>
  pairedPictures(round, wins, pairings, 'earlyGoTogetherPrompt')

const oddSets: readonly (readonly [readonly string[], string])[] = [
  [['🐱', '🐶', '🐰'], '✈️'], [['🚗', '🚌', '🚲'], '🍇'],
  [['🍎', '🍊', '🍌'], '🐙'], [['🧦', '🧤', '👕'], '🍉'],
  [['🍴', '🥄', '🥣'], '🧢'], [['🎺', '🎸', '🎻'], '🦋'],
  [['🌷', '🌻', '🌹'], '🚛'], [['🦀', '🐠', '🐙'], '🕊️'],
] as const

const oddOneOut = (round: number, wins: number): LearningTrial => {
  const [matching, odd] = oddSets[round % oddSets.length]!
  const items = [...matching.slice(0, wins < 2 ? 2 : 3), odd]
  return {
    prompt: 'earlyOddOnePrompt',
    scene: [{ symbol: '🔎', size: 'large', label: 'earlyOddLens' }],
    choices: rotateChoices(items.map((symbol, index) => ({ id: String(index), picture: { symbol } })), round),
    answer: [String(items.length - 1)],
    successScene: [{ symbol: odd, badge: '✓', size: 'large' }],
  }
}

export const moreTrials = {
  spinToMatch, puzzleHalves, oppositePairs, goTogether, oddOneOut,
}
