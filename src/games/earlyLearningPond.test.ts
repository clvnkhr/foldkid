import { describe, expect, it } from 'vitest'
import { pondScaleLocations, pondTrials } from './earlyLearningPondDomain'

describe('Number Pond activities', () => {
  it.each(Object.entries(pondTrials))('keeps %s playable through 40 turns', (_name, makeTrial) => {
    for (let turn = 0; turn < 40; turn++) {
      const trial = makeTrial(turn, turn)
      const choices = new Set(trial.choices.map(choice => choice.id))
      expect(choices.size).toBe(trial.choices.length)
      expect(trial.answer.length).toBeGreaterThan(0)
      expect(trial.answer.every(choice => choices.has(choice))).toBe(true)
      if (trial.freePlay) {
        const finish = trial.answer.reduce(trial.freePlay, [] as readonly string[])
        expect(trial.achieved?.(finish)).toBe(true)
      } else {
        expect(trial.spokenCounts).toHaveLength(trial.answer.length)
      }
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

  it('lets any ladybird cross the scale and wait in the tray again before balancing', () => {
    const trial = pondTrials.sameAmount(0, 0)
    const move = trial.freePlay!
    const initial = [] as const
    expect(pondScaleLocations(trial, initial)).toEqual(['left', 'tray', 'tray', 'tray'])
    expect(move(initial, '0:left')).toBe(initial)
    expect(move(initial, '99:left')).toBe(initial)
    const crowded = ['1:left', '2:left', '3:left'].reduce(move, initial as readonly string[])
    expect(trial.achieved?.(crowded)).toBe(false)
    const moved = move(crowded, '3:tray')
    expect(pondScaleLocations(trial, moved)).toEqual(['left', 'left', 'left', 'tray'])
    expect(moved).toHaveLength(3)
    const balanced = ['2:right', '3:right'].reduce(move, moved)
    expect(pondScaleLocations(trial, balanced)).toEqual(['left', 'left', 'right', 'right'])
    expect(trial.achieved?.(balanced)).toBe(true)
  })
})
