import { describe, expect, it } from 'vitest'
import { pondTrials } from './earlyLearningPondDomain'

describe('Number Pond activities', () => {
  it.each(Object.entries(pondTrials))('keeps %s playable through 40 turns', (_name, makeTrial) => {
    for (let turn = 0; turn < 40; turn++) {
      const trial = makeTrial(turn, turn)
      const choices = new Set(trial.choices.map(choice => choice.id))
      expect(choices.size).toBe(trial.choices.length)
      expect(trial.answer.length).toBeGreaterThan(0)
      expect(trial.answer.every(choice => choices.has(choice))).toBe(true)
      expect(trial.spokenCounts).toHaveLength(trial.answer.length)
      expect(new Set(trial.answer).size).toBeLessThanOrEqual(trial.choices.length)
    }
  })

  it('asks for a subset of fireflies and accepts any of them', () => {
    const trial = pondTrials.fireflyCount(7, 7)
    expect(trial.unordered).toBe('any')
    expect(trial.answer.length).toBeLessThan(trial.choices.length)
    expect(trial.spokenCounts?.at(-1)).toBe(trial.answer.length)
  })

  it('moves on to multiple berries per plate with a count for each serving', () => {
    const trial = pondTrials.snackPlates(5, 5)
    expect(trial.unordered).toBe(true)
    expect(trial.scene[0]?.count).toBe(3)
    expect(trial.answer).toHaveLength(trial.choices.length * 3)
    for (const plate of trial.choices) {
      expect(trial.answer.filter(id => id === plate.id)).toHaveLength(3)
    }
  })

  it('counts prefilled honey as well as the cells the child fills', () => {
    const trial = pondTrials.fillFrame(5, 5)
    expect(trial.unordered).toBe(true)
    expect(trial.scene[0]?.filled).toBe(3)
    expect(trial.answer).toHaveLength(4)
    expect(trial.spokenCounts).toEqual([4, 5, 6, 7])
  })

  it('shuffles the pads and adds more numbers to order over time', () => {
    const trial = pondTrials.lilyPadNumbers(5, 5)
    expect(trial.choices.map(choice => choice.id)).not.toEqual(trial.answer)
    expect(trial.answer).toEqual(['1', '2', '4', '5', '6', '7'])
    expect(trial.spokenCounts).toEqual([1, 2, 4, 5, 6, 7])
  })

  it('fills one leaf until it has exactly as many ladybirds as the other', () => {
    const trial = pondTrials.sameAmount(3, 3)
    expect(trial.scene.map(picture => picture.count)).toEqual([5, 1])
    expect(trial.answer).toEqual(['ladybird', 'ladybird', 'ladybird', 'ladybird'])
    expect(trial.spokenCounts).toEqual([2, 3, 4, 5])
  })
})
