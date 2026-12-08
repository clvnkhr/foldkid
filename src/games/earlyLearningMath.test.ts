import { describe, expect, it } from 'vitest'
import { patternTrain, trainRoute, trainState, trainWagons } from './earlyLearningMath'

const repeats = [2, 3]

describe('Pattern Train', () => {
  it('couples missing wagons in any order before the train is allowed to leave', () => {
    const missingCounts = new Set<number>()
    for (let round = 0; round < 24; round++) {
      const trial = patternTrain(round, round)
      const place = trial.freePlay!
      const train = trial.scene.slice(1)
      const solved = train.map(picture => picture.symbol)
      const blanks = solved.flatMap((symbol, index) => symbol === '' ? [index] : [])
      expect(blanks).toHaveLength(trial.answer.length)
      missingCounts.add(blanks.length)
      let history: readonly string[] = []
      const depart = `depart:${trainRoute(round)[0]}`
      expect(place(history, depart)).toBe(history)
      for (const answer of [...trial.answer].reverse()) {
        const [wagon, slot] = answer.split(':').map(Number) as [number, number]
        expect(solved[slot]).toBe('')
        expect(trial.choices.filter(choice => /^[0-2]:/.test(choice.id) && choice.id.endsWith(`:${slot}`))).toHaveLength(3)
        solved[slot] = trainWagons(round)[wagon]!.symbol
        history = place(history, answer)
        expect(place(history, answer)).toBe(history)
      }
      expect(repeats.some(length => solved.every((symbol, index) => symbol === solved[index % length]))).toBe(true)
      expect(trainState(place(history, depart)).moving).toBe(true)
    }
    expect(missingCounts).toEqual(new Set([1, 2]))
  })

  it('awaits arrival, accepts the requested parcel, and celebrates only on the final delivery', () => {
    const round = 4
    const trial = patternTrain(round, round)
    const play = trial.freePlay!
    let history = trial.answer.reduce(play, [] as readonly string[])
    let delivered = 0
    for (const parcel of [...trainRoute(round)].reverse()) {
      const depart = `depart:${parcel}`
      expect(play(history, 'arrive')).toBe(history)
      history = play(history, depart)
      expect(play(history, `cargo${parcel}:station`)).toBe(history)
      expect(play(history, depart)).toBe(history)
      history = play(history, 'arrive')
      expect(trainState(history)).toMatchObject({ moving: false, stop: parcel })
      expect(trainState(history).delivered.size).toBe(delivered)
      expect(trial.achieved!(history)).toBe(false)
      history = play(history, `cargo${parcel}:station`)
      delivered++
    }
    expect(trial.achieved!(history)).toBe(true)
    expect(play(history, 'depart')).toBe(history)
  })

  it('returns a wrong parcel, spends one chance, and locks the route after the second miss', () => {
    const trial = patternTrain(0, 0)
    const play = trial.freePlay!
    const start = [...trial.answer, 'depart:0', 'arrive'].reduce(play, [] as readonly string[])
    const returned = play(start, 'cargo1:station')
    expect(trainState(returned).misses).toBe(1)
    expect(trainState(play(returned, 'cargo0:station')).delivered.has(0)).toBe(true)
    const failed = play(returned, 'cargo2:station')
    expect(trial.failed?.(failed)).toBe(true)
    expect(play(failed, 'cargo0:station')).toBe(failed)
  })
})
