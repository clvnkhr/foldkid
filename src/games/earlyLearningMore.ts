import type { LearningChoice, LearningPicture, LearningTrial } from './earlyLearningTypes'

const rotateChoices = <A>(values: readonly A[], round: number): A[] => {
  const offset = (round + Math.floor(round / values.length)) % values.length
  return [...values.slice(offset), ...values.slice(0, offset)]
}

const quantityChoices = (
  correct: number, max: number, round: number, wins: number, picture: (count: number) => LearningPicture,
): LearningChoice[] => {
  const neighbors = [1, -1, 2, -2].map(offset => correct + offset).filter(value => value > 0 && value <= max)
  return rotateChoices([correct, ...neighbors].slice(0, wins < 3 ? 2 : 3), round)
    .map(count => ({ id: String(count), picture: picture(count) }))
}

const fillFrame = (round: number, wins: number): LearningTrial => {
  const count = Math.min(5, 3 + Math.floor(wins / 3))
  const filled = 1 + round % (count - 1)
  const frame: LearningPicture = { symbol: '●', style: 'frame', count, filled }
  const remaining = count - filled
  return {
    prompt: 'earlyFillFramePrompt',
    scene: [frame],
    choices: quantityChoices(remaining, count, round, wins, count => ({
      symbol: '●', label: 'earlyCounterDot', count, style: 'grid',
    })),
    answer: [String(remaining)],
    successScene: [{ ...frame, filled: count }],
  }
}

const lilyPadNumbers = (round: number, wins: number): LearningTrial => {
  const start = wins < 3 ? 1 : 1 + Math.floor(round / 3) % 6
  const missing = 1 + round % (wins < 3 ? 2 : 3)
  const path: LearningPicture[] = Array.from({ length: 4 }, (_, index) => ({
    symbol: start + index, tone: index === 0 ? 1 : index === 3 ? 2 : 0,
    size: 'small',
  }))
  const correct = start + missing
  return {
    prompt: 'earlyLilyPadPrompt',
    scene: [{ symbol: '🐸', size: 'small' }, ...path.map((picture, index) =>
      index === missing ? { ...picture, symbol: '❔', label: 'earlyTrainGap' as const } : picture)],
    choices: quantityChoices(correct, Math.max(start + 4, 4), round, wins, symbol => ({ symbol })),
    answer: [String(correct)],
    successScene: [{ symbol: '🐸', size: 'small' }, ...path],
  }
}

const bridgeBuilder = (round: number, wins: number): LearningTrial => {
  const count = 2 + round % (wins < 4 ? 2 : 4)
  const bridge: LearningPicture = { symbol: '■', style: 'bridge', count, label: 'earlyBridgeTile' }
  const shore: LearningPicture = { symbol: '🏝️', size: 'small' }
  return {
    prompt: 'earlyBridgePrompt',
    scene: [shore, { ...bridge, filled: 0 }, shore],
    choices: quantityChoices(count, 5, round, wins, count => ({ ...bridge, count })),
    answer: [String(count)],
    successScene: [shore, bridge, { ...shore, badge: '🐢' }],
  }
}

const sameAmount = (round: number, wins: number): LearningTrial => {
  const count = 1 + round % (wins < 4 ? 3 : 5)
  const symbols = [['🍓', '🍒'], ['🍏', '🍊'], ['🌼', '🌷'], ['🐞', '🐝']] as const
  const [first, second] = symbols[round % symbols.length]!
  return {
    prompt: 'earlySameAmountPrompt',
    scene: [{ symbol: first, count, style: 'grid' }],
    choices: quantityChoices(count, wins < 4 ? 4 : 5, round, wins, count => ({
      symbol: second, count, style: 'grid', size: 'small',
    })),
    answer: [String(count)],
    successScene: [{ symbol: first, count, style: 'grid', size: 'small' }, { symbol: '=', label: 'earlySameAmount' },
      { symbol: second, count, style: 'grid', size: 'small' }],
  }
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
  prompt: LearningTrial['prompt'], clue: string,
): LearningTrial => {
  const [first, correct, ...other] = pairs[round % pairs.length]!
  const options = [correct, ...other].slice(0, wins < 3 ? 2 : 3)
  return {
    prompt,
    scene: [{ symbol: first, size: 'large' }, { symbol: clue, size: 'small' }, { symbol: '❔' }],
    choices: rotateChoices(options, round).map(symbol => ({ id: symbol, picture: { symbol } })),
    answer: [correct],
    successScene: [{ symbol: first }, { symbol: clue, size: 'small' }, { symbol: correct }],
  }
}

const oppositePairs = (round: number, wins: number): LearningTrial =>
  pairedPictures(round, wins, opposites, 'earlyOppositePrompt', '↔')

const goTogether = (round: number, wins: number): LearningTrial =>
  pairedPictures(round, wins, pairings, 'earlyGoTogetherPrompt', '+')

const bins = [
  { id: 'clothes', picture: { symbol: '🧺', label: 'earlyClothesBin' }, items: ['🧦', '👕', '🧣', '🧤'] },
  { id: 'toys', picture: { symbol: '🧸', label: 'earlyToyBin' }, items: ['🪀', '🧩', '🪁', '🪇'] },
  { id: 'dishes', picture: { symbol: '🍽️', label: 'earlyDishBin' }, items: ['🍴', '🥄', '🥣', '☕'] },
] as const

const cleanUpCrew = (round: number, wins: number): LearningTrial => {
  const count = wins < 3 ? 2 : 3
  const visibleBins = bins.slice(0, count)
  const items = Array.from({ length: count }, (_, step) => {
    const bin = visibleBins[(round + step) % count]!
    return { bin: bin.id, symbol: bin.items[(round + step) % bin.items.length]! }
  })
  const stepScenes = items.map(({ symbol }): readonly LearningPicture[] => [{ symbol, size: 'large' }])
  return {
    prompt: 'earlyCleanUpPrompt',
    scene: stepScenes[0]!,
    choices: rotateChoices(visibleBins, round).map(({ id, picture }) => ({ id, picture })),
    answer: items.map(item => item.bin),
    stepScenes,
    successScene: [{ symbol: '🧹', badge: '✨', size: 'large' }],
  }
}

const oddSets = [
  ['🐰', '🐰', '🐸'], ['🍓', '🍓', '🍌'], ['⭐', '⭐', '❤️'], ['🚗', '🚗', '🚲'],
  ['🐱', '🐶', '✈️'], ['🚗', '🚌', '🍇'], ['🍎', '🍊', '🐙'], ['🧦', '🧤', '🍉'],
] as const

const oddOneOut = (round: number, wins: number): LearningTrial => {
  const items = oddSets[wins < 4 ? round % 4 : 4 + round % 4]!
  return {
    prompt: 'earlyOddOnePrompt',
    scene: [{ symbol: '🔎', size: 'large', label: 'earlyOddLens' }],
    choices: rotateChoices(items.map((symbol, index) => ({ id: String(index), picture: { symbol } })), round),
    answer: ['2'],
    successScene: [{ symbol: items[2], badge: '✓', size: 'large' }],
  }
}

export const moreTrials = {
  fillFrame, lilyPadNumbers, bridgeBuilder, sameAmount, spinToMatch,
  puzzleHalves, oppositePairs, cleanUpCrew, goTogether, oddOneOut,
}
