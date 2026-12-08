import type { LearningPicture, LearningTrial } from './earlyLearningTypes'
import { limitedGuesses, limitedMatches, matchChoices } from './earlyLearningGuessing'

const rotateChoices = <A>(values: readonly A[], round: number): A[] => {
  const offset = (round + Math.floor(round / values.length)) % values.length
  return [...values.slice(offset), ...values.slice(0, offset)]
}

const directions = [
  { rotation: 0, label: 'earlySpinUp' }, { rotation: 90, label: 'earlySpinRight' },
  { rotation: 180, label: 'earlySpinDown' }, { rotation: 270, label: 'earlySpinLeft' },
] as const

const direction = (index: number) => directions[(index + 8) % directions.length]!

export const dialDirections = (history: readonly string[], start: number, linkedStart: number) =>
  [Number(history[0] ?? start), Number(history[1] ?? linkedStart)] as const

const spinToMatch = (round: number, wins: number): LearningTrial => {
  const origin = round % directions.length
  const target = (origin + 1 + Math.floor(round / 2) % 3) % directions.length
  const linkedStart = (2 + round) % directions.length
  const linkedTarget = (linkedStart + 1 + round % 2) % directions.length
  const linked = wins >= 2
  const arrow = (index: number): LearningPicture => ({ symbol: '⬆️', ...direction(index) })
  const solved = (history: readonly string[]) => {
    const [primary, secondary] = dialDirections(history, origin, linkedStart)
    return primary === target && (!linked || secondary === linkedTarget)
  }
  const chosen = (history: readonly string[], action: string): readonly string[] => {
    if (history.at(-1) === 'check') return history
    const [primary, secondary] = dialDirections(history, origin, linkedStart)
    if (action === 'check') return [String(primary), String(secondary), action]
    if (action === 'linked') return linked ? [String(primary), String((secondary + 1) % 4)] : history
    const next = action === 'turn' ? (primary + 1) % directions.length : Number(action)
    const adjusted = linked ? (secondary + primary - next + 4) % 4 : secondary
    return next === primary || !directions[next] ? history : [String(next), String(adjusted)]
  }
  const afterPrimary = (linkedStart + origin - target + 4) % 4
  return {
    prompt: linked ? 'earlyStudioLinked' : 'earlyStudioTurn',
    scene: [arrow(target), arrow(origin), ...(linked ? [arrow(linkedTarget), arrow(linkedStart)] : [])],
    choices: [...directions.map((_, index) => ({ id: String(index), picture: arrow(index) })),
      { id: 'turn', picture: { symbol: '↻', label: 'earlySpinTurn' } },
      ...(linked ? [{ id: 'linked', picture: { symbol: '⚙', label: 'earlySpinTurn' as const } }] : []),
      { id: 'check', picture: { symbol: '✓', label: 'earlyPondCheck' } }],
    answer: [String(target), ...Array.from({ length: linked ? (linkedTarget - afterPrimary + 4) % 4 : 0 }, () => 'linked'), 'check'],
    freePlay: chosen,
    achieved: history => history.at(-1) === 'check' && solved(history),
    failed: history => history.at(-1) === 'check' && !solved(history),
  }
}

const fruit = ['🍉', '🍏', '🍓', '🍌', '🍇', '🍐', '🍊'] as const
export const fruitBoard = (history: readonly string[]) => ({
  placed: new Set(history.filter(action => /^\d+:\d+$/.test(action))),
  selected: history.at(-1)?.startsWith('select:') ? history.at(-1)!.slice(7) : undefined,
  misses: history.filter(action => action.startsWith('miss:')).length,
})

const puzzleHalves = (round: number, wins: number): LearningTrial => {
  const count = wins < 3 ? 2 : 3
  const targets = Array.from({ length: count }, (_, offset) => fruit[(round + offset) % fruit.length]!)
  const candidates = rotateChoices([...targets, fruit[(round + count) % fruit.length]!], round + 1)
  const pieces = candidates.map(symbol => ({ symbol, style: 'right-half' as const }))
  const answer = targets.map((symbol, slot) => `${candidates.indexOf(symbol)}:${slot}`)
  return {
    prompt: 'earlyPuzzleHalvesPrompt',
    scene: targets.map(symbol => ({ symbol, style: 'left-half' })),
    choices: pieces.flatMap((picture, index) => [
      { id: `select:${index}`, picture },
      ...targets.map((_, slot) => ({ id: `${index}:${slot}`, picture })),
    ]),
    answer,
    freePlay: (history, choice) => {
      const { placed, selected, misses } = fruitBoard(history)
      if (misses >= 2 || placed.size === answer.length) return history
      if (choice.startsWith('select:')) {
        const index = choice.slice(7)
        return selected === index || [...placed].some(placement => placement.startsWith(`${index}:`)) ? history
          : [...history.filter(action => !action.startsWith('select:')), choice]
      }
      const [piece, slot] = choice.split(':')
      if ([...placed].some(placement => placement.startsWith(`${piece}:`) || placement.endsWith(`:${slot}`))) return history
      const move = answer.includes(choice) ? choice : `miss:${choice}`
      if (history.at(-1) === move) return history
      return [...history.filter(action => !action.startsWith('select:')), move]
    },
    achieved: history => fruitBoard(history).placed.size === count,
    failed: history => fruitBoard(history).misses >= 2,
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
  const pieces = options.map((symbol, piece) => ({ id: String(piece), picture: { symbol } }))
  const slots = clues.map(([symbol], slot) => ({ id: String(slot), picture: { symbol } }))
  const answer = clues.map(([, match], slot) => `${options.indexOf(match)}:${slot}`)
  return {
    prompt, scene: slots.map(({ picture }) => picture),
    choices: matchChoices(pieces, slots),
    answer,
    unordered: true,
    ...limitedMatches(answer),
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
  const passenger = String(items.length - 1)
  const answer = [passenger, 'release']
  const game = limitedGuesses(answer)
  return {
    prompt: 'earlyBalloonCarry',
    scene: [{ symbol: '🔎', size: 'large', label: 'earlyOddLens' }],
    choices: [
      ...rotateChoices(items.map((symbol, index) => ({ id: String(index), picture: { symbol } })), round),
      { id: 'release', picture: { symbol: '🎈', label: 'earlyOddBalloon' } },
    ],
    answer,
    ...game,
    freePlay: (history, choice) =>
      history.includes(passenger) === (choice === 'release') ? game.freePlay(history, choice) : history,
    successScene: [{ symbol: odd, badge: '✓', size: 'large' }],
  }
}

export const moreTrials = {
  spinToMatch, puzzleHalves, oppositePairs, goTogether, oddOneOut,
}
