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
      expect(place(history, 'depart')).toBe(history)
      for (const answer of [...trial.answer].reverse()) {
        const [wagon, slot] = answer.split(':').map(Number) as [number, number]
        expect(solved[slot]).toBe('')
        expect(trial.choices.filter(choice => choice.id.endsWith(`:${slot}`))).toHaveLength(3)
        solved[slot] = trainWagons(round)[wagon]!.symbol
        history = place(history, answer)
        expect(place(history, answer)).toBe(history)
      }
      expect(repeats.some(length => solved.every((symbol, index) => symbol === solved[index % length]))).toBe(true)
      expect(trainState(place(history, 'depart')).moving).toBe(true)
    }
    expect(missingCounts).toEqual(new Set([1, 2]))
  })

  it('awaits arrival, accepts the requested parcel, and celebrates only on the final delivery', () => {
    const round = 4
    const trial = patternTrain(round, round)
    const play = trial.freePlay!
    let history = trial.answer.reduce(play, [] as readonly string[])
    let stop = 0
    for (const parcel of trainRoute(round)) {
      expect(play(history, 'arrive')).toBe(history)
      history = play(history, 'depart')
      expect(play(history, `cargo${parcel}:station`)).toBe(history)
      expect(play(history, 'depart')).toBe(history)
      history = play(history, 'arrive')
      expect(trainState(history)).toMatchObject({ moving: false, stop, deliveries: stop })
      expect(trial.achieved!(history)).toBe(false)
      expect(play(history, `cargo${(parcel + 1) % 3}:station`)).toBe(history)
      history = play(history, `cargo${parcel}:station`)
      stop++
    }
    expect(trial.achieved!(history)).toBe(true)
    expect(play(history, 'depart')).toBe(history)
  })
})
