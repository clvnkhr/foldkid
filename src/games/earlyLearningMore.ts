import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const rotateChoices = <A>(values: readonly A[], round: number): A[] => {
  const offset = (round + Math.floor(round / values.length)) % values.length
  return [...values.slice(offset), ...values.slice(0, offset)]
}

const directions = [
  { rotation: 0, label: 'earlySpinUp' }, { rotation: 90, label: 'earlySpinRight' },
  { rotation: 180, label: 'earlySpinDown' }, { rotation: 270, label: 'earlySpinLeft' },
] as const

const direction = (index: number) => directions[(index + 8) % directions.length]!

export const dialDirection = (history: readonly string[], start: number): number =>
  history[0] === undefined ? start : Number(history[0])

const spinToMatch = (round: number, wins: number): LearningTrial => {
  const origin = round % directions.length
  const target = (origin + 1 + Math.floor(round / 2) % 3) % directions.length
  const linked = (2 + round) % directions.length
  const arrow = (index: number): LearningPicture => ({ symbol: '⬆️', ...direction(index) })
  const chosen = (history: readonly string[], action: string): readonly string[] => {
    const current = dialDirection(history, origin)
    const next = action === 'turn' ? (current + 1) % directions.length : Number(action)
    return next === current ? history : [String(next)]
  }
  return {
    prompt: wins >= 2 ? 'earlyStudioLinked' : 'earlyStudioTurn',
    scene: [arrow(target), arrow(origin), ...(wins >= 2 ? [arrow(linked - target + origin), arrow(linked)] : [])],
    choices: [...directions.map((_, index) => ({ id: String(index), picture: arrow(index) })),
      { id: 'turn', picture: { symbol: '↻', label: 'earlySpinTurn' } }],
    answer: [String(target)],
    freePlay: chosen,
    achieved: history => dialDirection(history, origin) === target,
    celebrationMs: 1900,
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
    prompt: 'earlyBalloonCarry',
    scene: [{ symbol: '🔎', size: 'large', label: 'earlyOddLens' }],
    choices: [
      ...rotateChoices(items.map((symbol, index) => ({ id: String(index), picture: { symbol } })), round),
      { id: 'release', picture: { symbol: '🎈', label: 'earlyOddBalloon' } },
    ],
    answer: [String(items.length - 1), 'release'],
    successScene: [{ symbol: odd, badge: '✓', size: 'large' }],
    celebrationMs: 1950,
  }
}

export const moreTrials = {
  spinToMatch, puzzleHalves, oppositePairs, goTogether, oddOneOut,
}
