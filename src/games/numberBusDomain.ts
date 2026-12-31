import { Schema as S } from 'effect'

export const Bus = S.Literals([1, 2, 3])
export type Bus = typeof Bus.Type
export const Place = S.Literals([-1, 0, 1])
export type Place = typeof Place.Type
export const Stop = S.Struct({
  bus: Bus,
  columns: S.Int,
  groups: S.Array(S.Struct({ animal: S.Int, size: S.Int })),
  decks: S.Array(S.Array(S.Int)),
})
export type Stop = typeof Stop.Type

export const firstStop: Stop = {
  bus: 1, columns: 3, decks: [[]],
  groups: [{ animal: 2, size: 1 }, { animal: 0, size: 2 }, { animal: 1, size: 3 }],
}

export const capacity = (stop: Stop) => stop.columns * stop.decks.length
export const count = (stop: Stop, seats: readonly number[]) =>
  seats.reduce((total, id) => total + stop.groups[id]!.size, 0)
export const aboard = (stop: Stop) => count(stop, stop.decks.flat())
export const placeOf = (stop: Stop, id: number): Place => stop.decks.findIndex(row => row.includes(id)) as Place
export const free = (stop: Stop, deck: number) => stop.columns - count(stop, stop.decks[deck]!)

// A tap prefers an exact fit, then the first deck with room. This also
// lets a child tap a family off and back on to switch decks without dragging.
export const tapDeck = (stop: Stop, id: number): Place => {
  if (stop.decks.length === 1) return 0
  const size = stop.groups[id]!.size
  const top = free(stop, 0)
  const bottom = free(stop, 1)
  return top !== size && (bottom === size || (top < size && bottom > top)) ? 1 : 0
}

export const moved = (stop: Stop, id: number, to: Place): Stop => ({
  ...stop, decks: stop.decks.map((row, i) => i === to ? [...row, id] : row.filter(group => group !== id)),
})

// Work out an actual way home, including when a deck that already looks full
// must give up passengers. Prefer keeping as many seated groups as possible.
export const nextMove = (stop: Stop) => {
  const placed = stop.groups.map((_, i) => placeOf(stop, i))
  const options: Place[] = stop.decks.length === 1 ? [0, -1] : [0, 1, -1]
  let best: Place[] = []
  let cost = Infinity
  const visit = (path: Place[], spaces: number[], changes: number): void => {
    if (changes >= cost) return
    const id = path.length
    if (id === stop.groups.length) {
      if (spaces.every(n => n === 0)) { best = path; cost = changes }
      return
    }
    const size = stop.groups[id]!.size
    for (const deck of options) {
      if (deck !== -1 && spaces[deck]! < size) continue
      visit([...path, deck], spaces.map((n, i) => i === deck ? n - size : n),
        changes + Number(placed[id] !== deck) * (placed[id] === -1 ? 1 : 3))
    }
  }
  visit([], stop.decks.map(() => stop.columns), 0)
  const out = best.findIndex((deck, i) => placed[i] !== -1 && placed[i] !== deck)
  if (out >= 0) return { group: out, deck: -1 as Place }
  const group = best.findIndex((deck, i) => deck !== placed[i])
  return group < 0 ? undefined : { group, deck: best[group]! }
}

// Build each deck from a partition, then mix in spare families. A valid
// combination always exists, but groups are indivisible and order is free.
export const makeStop = (bus: Bus, progress: number, sample: number, last: Stop): Stop => {
  let seed = Math.floor(sample * 0x100000000)
  const draw = (length: number) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return Math.floor(seed / 0x100000000 * length)
  }
  const mix = <T>(items: T[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = draw(i + 1)
      const temp = items[i]!
      items[i] = items[j]!
      items[j] = temp
    }
    return items
  }
  const columns = bus === 1 ? (progress === 1 ? 2 : 3) : bus === 2 ? 4 + progress : 3 + progress
  const decks = bus === 3 ? [[], []] : [[]]
  // In some ten-seat rounds the empty seats are on different decks.
  // Place the two small families together. One can switch decks to make
  // room for a waiting group. Nobody has to press reset to solve it.
  const transfer = bus === 3 && progress === 2 && draw(2) === 0
  const sizes: number[] = []
  for (let d = 0; d < decks.length; d++) {
    const split = 1 + draw(transfer ? 2 : columns - 1)
    const rest = columns - split
    sizes.push(split)
    if (bus === 2 && progress && rest > 1) {
      const part = 1 + draw(rest - 1)
      sizes.push(part, rest - part)
    } else sizes.push(rest)
  }
  if (transfer) {
    const gap = Math.max(columns - sizes[0]! - sizes[2]!, sizes[0]!)
    sizes.push(gap + 1 + draw(columns - gap - 1))
  }
  const total = bus === 1 ? 3 : bus === 2 ? 4 : 5
  while (sizes.length < total) {
    const spare = bus === 1 ? (columns === 2 ? 2 : progress === 0 ? 3 : 1 + draw(2)) : 1 + draw(columns - 1)
    sizes.push(sizes.every(size => size === spare) && bus !== 1 ? spare % (columns - 1) + 1 : spare)
  }
  const animals = mix(Array.from({ length: 12 }, (_, i) => i).filter(i => !last.groups.some(g => g.animal === i)))
  const order = mix([...sizes.keys()])
  const groups = order.map((id, i) => ({ size: sizes[id]!, animal: animals[i]! }))
  if (transfer) {
    const paired = [order.indexOf(0), order.indexOf(2)]
    const single = [order.indexOf(1)]
    return { bus, columns, groups, decks: draw(2) ? [paired, single] : [single, paired] }
  }
  const stop = { bus, columns, groups, decks }
  // Sometimes there are already passengers. They can get off like any others.
  return bus !== 1 && progress !== 0 && draw(2) ? moved(stop, draw(groups.length), 0) : stop
}
