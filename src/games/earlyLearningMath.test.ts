import { describe, expect, it } from 'vitest'
import { patternTrain, trainWagons } from './earlyLearningMath'

const repeats = [2, 3]

describe('Pattern Train', () => {
  it('provides distinct slots that can be filled in either order', () => {
    const missingCounts = new Set<number>()
    for (let round = 0; round < 24; round++) {
      const trial = patternTrain(round, round)
      const train = trial.scene.slice(1)
      const solved = train.map(picture => picture.symbol)
      const blanks = solved.flatMap((symbol, index) => symbol === '' ? [index] : [])
      expect(trial.unordered).toBe(true)
      expect(blanks).toHaveLength(trial.answer.length)
      missingCounts.add(blanks.length)
      for (const answer of [...trial.answer].reverse()) {
        const [wagon, slot] = answer.split(':').map(Number) as [number, number]
        expect(solved[slot]).toBe('')
        expect(trial.choices.filter(choice => choice.id.endsWith(`:${slot}`))).toHaveLength(3)
        solved[slot] = trainWagons(round)[wagon]!.symbol
      }
      expect(repeats.some(length => solved.every((symbol, index) => symbol === solved[index % length]))).toBe(true)
    }
    expect(missingCounts).toEqual(new Set([1, 2]))
  })
})
