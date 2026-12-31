import { describe, expect, it } from 'vitest'
import { passengerNames } from '../i18n/numberBus'
import { Bus, type Stop, aboard, capacity, firstStop, free, makeStop, moved, nextMove, placeOf, tapDeck } from './numberBusDomain'

const solve = (initial: Stop) => {
  let stop = initial
  for (let turn = 0; turn < initial.groups.length * 2; turn++) {
    if (aboard(stop) === capacity(stop)) return true
    const hint = nextMove(stop)
    if (!hint || placeOf(stop, hint.group) === hint.deck ||
      (hint.deck >= 0 && free(stop, hint.deck) < stop.groups[hint.group]!.size)) return false
    stop = moved(stop, hint.group, hint.deck)
  }
  return aboard(stop) === capacity(stop)
}

// Try every disposition of up to five groups, including boardings that
// leave a full deck on the wrong side of a partition.
const arrangements = (stop: Stop, index = 0): Stop[] => {
  if (index === stop.groups.length) return [stop]
  const all = arrangements(stop, index + 1)
  for (const deck of [0, 1] as const) {
    if (!stop.decks[deck] || stop.groups[index]!.size > free(stop, deck)) continue
    all.push(...arrangements(moved(stop, index, deck), index + 1))
  }
  return all
}

describe('Number Bus seating puzzles', () => {
  it('accepts the whole bear family or the two smaller groups in either order', () => {
    expect(aboard(moved(firstStop, 2, 0))).toBe(3)
    expect(nextMove(moved(firstStop, 0, 0))).toEqual({ group: 1, deck: 0 })
    expect(nextMove(moved(firstStop, 1, 0))).toEqual({ group: 0, deck: 0 })
    expect(nextMove(moved(firstStop, 2, 0))).toBeUndefined()
    expect(firstStop.decks).toEqual([[]])
  })

  it('automatically picks a deck with room and can undo a plausible but impossible start', () => {
    const stop: Stop = {
      bus: 3, columns: 5, decks: [[0, 1], [2]],
      groups: [2, 2, 3, 3, 4].map((size, animal) => ({ size, animal })),
    }
    expect(tapDeck({ ...stop, decks: [[0, 2], []] }, 1)).toBe(1)
    const move = nextMove(stop)!
    expect(move.deck).toBe(-1)
    expect([0, 1]).toContain(move.group)
    expect(solve(stop)).toBe(true)
    const shifted = moved(stop, 0, 1)
    expect(shifted.decks).toEqual([[1], [2, 0]])
    expect(aboard(shifted)).toBe(aboard(stop))
  })

  it('sometimes needs a transfer, with a two-move solution and an equivalent tap-only path', () => {
    const directions = new Set<number>()
    for (let i = 0; i < 80; i++) {
      const stop = makeStop(3, 2, i * .618 % 1, firstStop)
      if (stop.decks.flat().length !== 3) continue
      const from = stop.decks[0]!.length === 2 ? 0 : 1
      const to = from === 0 ? 1 : 0
      directions.add(to)
      const waiting = stop.groups.flatMap((_, id) => placeOf(stop, id) === -1 ? [id] : [])
      const biggestGap = Math.max(free(stop, 0), free(stop, 1))
      expect(waiting.every(i => stop.groups[i]!.size > biggestGap)).toBe(true)
      const changing = stop.decks[from]!.find(id => stop.groups[id]!.size === free(stop, to))!
      const alight = moved(stop, changing, -1)
      expect(tapDeck(alight, changing)).toBe(to)
      const changed = moved(stop, changing, to)
      expect(aboard(changed)).toBe(aboard(stop))
      const finish = waiting.find(i => stop.groups[i]!.size === free(changed, from))!
      expect(tapDeck(changed, finish)).toBe(from)
      expect(aboard(moved(changed, finish, from))).toBe(10)
    }
    expect(directions).toEqual(new Set([0, 1]))
  })

  it.each(Bus.literals)('builds varied, solvable puzzles and recoverable mistakes for bus %i', bus => {
    const seen = new Set<string>()
    const goals = new Set<number>()
    let boarded = 0
    let previous = firstStop
    for (let i = 0; i < 240; i++) {
      const sample = i * .754877666 % 1
      const stop = makeStop(bus, i % 3, sample, previous)
      expect(stop).toEqual(makeStop(bus, i % 3, sample, previous))
      const animals = stop.groups.map(group => group.animal)
      expect(new Set(animals).size).toBe(bus + 2)
      expect(animals.every(id => passengerNames[id] && !previous.groups.some(g => g.animal === id))).toBe(true)
      expect(stop.groups.every(g => g.size >= 1 && g.size <= 5 && g.size <= stop.columns)).toBe(true)
      expect(aboard(stop)).toBeLessThan(capacity(stop))
      if (aboard(stop)) boarded++
      expect(solve(stop)).toBe(true)
      goals.add(capacity(stop))
      const pattern = stop.groups.map(g => g.size).sort().join('') + '/' + stop.columns
      if (!seen.has(pattern)) {
        seen.add(pattern)
        const empty = { ...stop, decks: stop.decks.map(() => []) }
        for (const attempt of arrangements(empty)) expect(solve(attempt), JSON.stringify(attempt)).toBe(true)
      }
      previous = stop
    }
    expect(seen.size).toBeGreaterThanOrEqual(bus === 1 ? 3 : 10)
    expect([...goals].sort((a, b) => a - b)).toEqual(bus === 1 ? [2, 3] : bus === 2 ? [4, 5, 6] : [6, 8, 10])
    if (bus !== 1) expect(boarded).toBeGreaterThan(0)
  })
})
