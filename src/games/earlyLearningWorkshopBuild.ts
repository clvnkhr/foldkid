import type { LearningTrial } from './earlyLearningTypes'

export const yardLanes = 9
const maxRows = 7
const maxPieces = 24
export const beamWidths = [1, 2, 3, 4] as const

export interface Timber {
  readonly id: number
  readonly grain: number
  readonly x: number
  readonly y: number
}

export const timberWidth = (piece: Timber): number => beamWidths[piece.grain] ?? 1
export const timberHeight = (pieces: readonly Timber[]): number => Math.max(0, ...pieces.map(piece => piece.y + 1))
export const timberGoal = (round: number): number => 3 + round % 3
export const timberDemolished = (history: readonly string[]): boolean => history[0] === 'spill' || history[0] === 'wrecked'
export const selectedTimber = (history: readonly string[]): string | undefined =>
  history.at(-1)?.startsWith('stock:') ? history.at(-1)!.slice(6) : undefined

export const timberFor = (history: readonly string[]): Timber[] => history.flatMap(entry => {
  const [id, grain, x, y] = entry.split('/').map(Number)
  return id !== undefined && Number.isSafeInteger(id) && id >= 0 && id < maxPieces &&
    grain !== undefined && beamWidths[grain] !== undefined && x !== undefined && y !== undefined &&
    Number.isSafeInteger(x) && x >= 0 && x + beamWidths[grain]! <= yardLanes && Number.isSafeInteger(y) && y >= 0 && y < maxRows
    ? [{ id, grain, x, y }] : []
})

const overlapping = (left: number, width: number, other: Timber): boolean =>
  left < other.x + timberWidth(other) && left + width > other.x

const fall = (pieces: readonly Timber[], timber: Timber): Timber | undefined => {
  const width = timberWidth(timber)
  const lastLane = yardLanes - width
  let x = Math.min(lastLane, Math.max(0, timber.x))
  let direction = 0

  // A beam can rest with gaps underneath it as long as its center lies over its supports.
  // A lopsided beam slips toward its unsupported end until it finds a seat or the ground.
  for (let distance = 0; distance <= lastLane; distance++) {
    const supports = pieces.filter(piece => overlapping(x, width, piece))
    const y = Math.max(0, ...supports.map(piece => piece.y + 1))
    if (y === 0) return { ...timber, x, y }
    const contacts = supports.filter(piece => piece.y + 1 === y)
    const left = Math.max(x, Math.min(...contacts.map(piece => piece.x)))
    const right = Math.min(x + width, Math.max(...contacts.map(piece => piece.x + timberWidth(piece))))
    const center = x + width / 2
    if (center >= left && center <= right) return y < maxRows ? { ...timber, x, y } : undefined
    direction ||= center < left ? -1 : 1
    const next = x + direction
    if (next < 0 || next > lastLane) return y < maxRows ? { ...timber, x, y } : undefined
    x = next
  }
  return undefined
}

const encode = (pieces: readonly Timber[]): readonly string[] => pieces.map(({ id, grain, x, y }) => `${id}/${grain}/${x}/${y}`)

const place = (history: readonly string[], choice: string): readonly string[] => {
  if (choice === 'wreck-finished') return history[0] === 'spill' ? ['wrecked', ...history.slice(1)] : history
  if (timberDemolished(history)) return history
  const pieces = timberFor(history)
  if (choice === 'knock') return pieces.length ? ['spill', ...history] : history
  const [source, rawLane] = choice.split(':')
  if (source === 'stock' && rawLane !== undefined && beamWidths[Number(rawLane)] !== undefined) {
    return selectedTimber(history) === rawLane ? encode(pieces) : [...encode(pieces), choice]
  }
  const lane = Number(rawLane)
  if (!source || !Number.isSafeInteger(lane) || lane < 0 || lane >= yardLanes) return history
  const id = Number(source.slice(1))
  if (source.startsWith('n')) {
    if (beamWidths[id] === undefined || pieces.length >= maxPieces) return history
    const key = Array.from({ length: maxPieces }, (_, index) => index).find(index => !pieces.some(piece => piece.id === index))!
    const timber = fall(pieces, { id: key, grain: id, x: lane - Math.floor((beamWidths[id]! - 1) / 2), y: 0 })
    return timber ? encode([...pieces, timber]) : history
  }
  const timber = source.startsWith('p') ? pieces.find(piece => piece.id === id) : undefined
  if (!timber) return history
  // Lifted supports stop supporting the beams above them. Settle the remaining piles from the ground up.
  const stable = pieces.filter(piece => piece !== timber).sort((left, right) => left.y - right.y).reduce<Timber[]>((floor, block) => {
    const landed = fall(floor, block)
    return landed ? [...floor, landed] : floor
  }, [])
  const landed = fall(stable, { ...timber, x: lane - Math.floor((timberWidth(timber) - 1) / 2) })
  return landed ? encode([...stable, landed]) : history
}

const placementChoices = [
  ...beamWidths.map((_, index) => `n${index}`),
  ...Array.from({ length: maxPieces }, (_, index) => `p${index}`),
].flatMap(source => Array.from({ length: yardLanes }, (_, lane) => ({
  id: `${source}:${lane}`, picture: { symbol: '■', label: 'earlyTowerBlock' as const },
})))

const choices = [
  ...placementChoices,
  ...beamWidths.map((_, grain) => ({ id: `stock:${grain}`, picture: { symbol: '■', label: 'earlyTowerBlock' as const } })),
  { id: 'knock', picture: { symbol: '🏗️', label: 'earlyWorkshopKnock' as const } },
  { id: 'wreck-finished', picture: { symbol: '🏗️' } },
]

export const timberTrial = (round = 0): LearningTrial => ({
  prompt: 'earlyWorkshopStack', scene: [], choices, answer: [], freePlay: place,
  remember: true,
  achieved: history => history[0] === 'wrecked' && timberHeight(timberFor(history)) >= timberGoal(round),
  failed: history => history[0] === 'wrecked' && timberHeight(timberFor(history)) < timberGoal(round),
})
