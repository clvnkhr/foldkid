import { describe, expect, it } from 'vitest'
import { moreTrials } from './earlyLearningMore'

describe('extra picture games', () => {
  it.each(Object.entries(moreTrials))('keeps %s rounds solvable as difficulty changes', (_name, makeTrial) => {
    for (let round = 0; round < 40; round++) {
      const trial = makeTrial(round, round)
      expect(trial.scene.length).toBeGreaterThan(0)
      expect(trial.answer.length).toBeGreaterThan(0)
      expect(new Set(trial.choices.map(choice => choice.id)).size).toBe(trial.choices.length)
      for (const id of trial.answer) expect(trial.choices.some(choice => choice.id === id)).toBe(true)
      expect(trial.choices.filter(({ id }) => id.startsWith('select:')).length).toBeLessThanOrEqual(4)
    }
  })

  it('lets a turn settle in any direction and finishes only on the reference direction', () => {
    for (let round = 0; round < 12; round++) {
      const trial = moreTrials.spinToMatch(round, round)
      const target = trial.answer[0]!
      const other = String((Number(target) + 1) % 4)
      expect(trial.achieved?.([])).toBe(false)
      expect(trial.achieved?.(trial.freePlay!([], other))).toBe(false)
      const previous = trial.freePlay!([], other)
      expect(trial.freePlay!(previous, 'check')).toBe(previous)
      expect(trial.achieved?.(trial.answer.reduce(trial.freePlay!, [] as readonly string[]))).toBe(true)
      expect(trial.scene).toHaveLength(round < 2 ? 2 : 4)
    }
  })

  it('fills the cropped picture with the actual other half', () => {
    for (let round = 0; round < 8; round++) {
      const trial = moreTrials.puzzleHalves(round, round)
      const correct = trial.choices.find(choice => choice.id === trial.answer[0])!
      expect(trial.scene[0]).toMatchObject({ symbol: correct.picture.symbol, style: 'left-half' })
      expect(correct.picture.style).toBe('right-half')
      const empty: readonly string[] = []
      expect(trial.achieved?.([...trial.answer].reverse().reduce(trial.freePlay!, empty))).toBe(true)
      const misfits = trial.choices.filter(choice => /^\d+:0$/.test(choice.id) && !trial.answer.includes(choice.id)).slice(0, 2)
      const attempts = misfits.map(choice => choice.id).reduce(trial.freePlay!, empty)
      expect(trial.achieved?.(trial.answer.reduce(trial.freePlay!, attempts))).toBe(true)
    }
  })
})
