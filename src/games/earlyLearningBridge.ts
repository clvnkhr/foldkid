import type { LearningChoice, LearningTrial } from './earlyLearningTypes'

export const bridgePlan = (turn: number) => {
  const length = Math.min(8, 5 + Math.floor(turn / 2))
  const widths = turn % 2 ? [2, 1, 3, 1, 2] : [3, 2, 1, 2, 1]
  return { length, widths }
}

export const bridgeState = (history: readonly string[]) => {
  const boards = new Map<number, number>()
  let selected: number | null = null
  let crossing: 'waiting' | 'splash' | 'crossed' = 'waiting'
  for (const action of history) {
    if (action === 'cross') crossing = 'crossed'
    else if (action === 'splash') crossing = 'splash'
    else {
      const [source, target] = action.split(':')
      if (source === 'select') selected = Number(target)
      else if (source === 'remove') { boards.delete(Number(target)); selected = Number(target) }
      else { boards.set(Number(source), Number(target)); selected = null }
      crossing = 'waiting'
    }
  }
  return { boards, selected, crossing }
}

const fits = (length: number, widths: readonly number[], boards: ReadonlyMap<number, number>, board: number, cell: number) => {
  const width = widths[board]
  return width !== undefined && cell >= 0 && cell + width <= length && !boards.has(board)
    && [...boards].every(([other, start]) => start + widths[other]! <= cell || start >= cell + width)
}

export const bridgeTrial = (turn: number): LearningTrial => {
  const { length, widths } = bridgePlan(turn)
  const choices: LearningChoice[] = [
    ...widths.flatMap((_, board) => [
      { id: `select:${board}`, picture: { symbol: '🪵', label: 'earlyBridgeBoard' as const } },
      { id: `remove:${board}`, picture: { symbol: '🪵', label: 'earlyBridgeBoard' as const } },
      ...Array.from({ length }, (_, cell) => ({
        id: `${board}:${cell}`, picture: { symbol: '🪵', label: 'earlyBridgeBoard' as const },
      })),
    ]),
    { id: 'cross', picture: { symbol: '🐢', label: 'earlyWorkshopCross' } },
  ]
  const ready = (boards: ReadonlyMap<number, number>) => [...boards.keys()].reduce((sum, board) => sum + widths[board]!, 0) === length
  const answer: string[] = []
  let covered = 0
  for (const [board, width] of [...widths.entries()].sort((left, right) => right[1] - left[1])) {
    if (covered + width > length) continue
    answer.push(`${board}:${covered}`)
    covered += width
  }
  return {
    prompt: 'earlyWorkshopBridge', scene: [], answer: [...answer, 'cross'], choices,
    freePlay: (history, choice) => {
      const { boards, selected, crossing } = bridgeState(history)
      if (crossing === 'crossed') return history
      const laid = () => [...boards].map(([board, cell]) => `${board}:${cell}`)
      if (choice === 'cross') {
        if (ready(boards)) return [...laid(), 'cross']
        return crossing === 'splash' ? history : [...history, 'splash']
      }
      const [source, target] = choice.split(':')
      const id = Number(target)
      if (!Number.isInteger(id)) return history
      if (source === 'select') return widths[id] === undefined || selected === id || boards.has(id) ? history : [...laid(), choice]
      if (source === 'remove') {
        if (!boards.delete(id)) return history
        return [...laid(), `select:${id}`]
      }
      return fits(length, widths, boards, Number(source), id) ? [...laid(), choice] : history
    },
    rejected: (_history, choice) => /^\d+:\d+$/.test(choice),
    achieved: history => history.at(-1) === 'cross',
  }
}
