import { describe, expect, it } from 'vitest'
import { mathTrials } from './earlyLearningMath'

describe('early math games', () => {
  it('matches every firefly cluster to its exact numeral and grows from 3 to 7', () => {
    const advancedCounts = new Set<number>()
    const answerSlots = new Set<number>()
    for (let round = 0; round < 40; round++) {
      const trial = mathTrials.fireflyCount(round, round)
      const count = trial.scene[0]!.count!
      const tiles = trial.choices.map(choice => choice.picture.symbol)
      const correct = trial.choices.findIndex(choice => choice.id === trial.answer[0])
      if (round < 4) expect(count).toBeLessThanOrEqual(3)
      expect(trial.scene[0]!.style).toBe('grid')
      expect(new Set(tiles).size).toBe(3)
      expect(tiles[correct]).toBe(count)
      answerSlots.add(correct)
      advancedCounts.add(count)
    }
    expect(answerSlots.size).toBe(3)
    expect(Math.max(...advancedCounts)).toBe(7)
  })

  it('fills exactly one new plate for each correctly sized serving', () => {
    const first = mathTrials.snackPlates(0, 0)
    const twoEach = mathTrials.snackPlates(8, 8)
    expect(first.answer).toEqual(['1', '1'])
    expect(twoEach.answer.every(answer => answer === '2')).toBe(true)
    for (const trial of [first, twoEach]) {
      const stages = trial.stepScenes!
      const servingSize = Number(trial.answer[0])
      const serving = trial.choices.find(choice => choice.id === trial.answer[0])!.picture
      expect(stages).toHaveLength(trial.answer.length + 1)
      expect(serving.count).toBe(servingSize)
      expect(trial.cue).toEqual([expect.objectContaining({ count: servingSize, symbol: serving.symbol, badge: '🍽️' })])
      for (const [filled, scene] of stages.entries()) {
        expect(scene).toHaveLength(trial.answer.length)
        expect(scene.slice(0, filled).every(plate => plate.count === servingSize)).toBe(true)
        expect(scene.slice(filled).every(plate => plate.label === 'earlyEmptyPlate')).toBe(true)
      }
    }
  })

  it('asks for the right heights in taller, shorter, and same-height rounds', () => {
    const prompts = new Set<string>()
    for (let round = 0; round < 30; round++) {
      const trial = mathTrials.towerBuilders(round, round)
      const heights = trial.choices.map(choice => choice.picture.count!)
      prompts.add(trial.prompt)
      expect(new Set(heights).size).toBe(trial.choices.length)
      expect(trial.choices.every(choice => choice.picture.style === 'tower')).toBe(true)
      const correct = Number(trial.answer[0])
      expect(heights).toContain(correct)
      if (trial.prompt === 'earlyFindSameTower') expect(correct).toBe(trial.scene[0]!.count)
      else if (trial.prompt === 'earlyFindShortTower') {
        expect(correct).toBe(Math.min(...heights))
        expect(trial.scene[1]).toMatchObject({ symbol: '⬇️', label: 'earlyShortestTowerCue' })
      } else {
        expect(correct).toBe(Math.max(...heights))
        expect(trial.scene[1]).toMatchObject({ symbol: '⬆️', label: 'earlyTallestTowerCue' })
      }
    }
    expect(prompts.size).toBe(3)
  })

  it('finishes repeating trains in order through one or two missing wagons', () => {
    const periods = new Set<number>()
    const missing = new Set<number>()
    for (let round = 0; round < 24; round++) {
      const trial = mathTrials.patternTrain(round, round)
      const stage = trial.stepScenes!
      const clues = trial.scene.slice(1, -trial.answer.length)
      const period = clues[0]!.symbol === clues[1]!.symbol ? 3 : 2
      periods.add(period)
      missing.add(trial.answer.length)
      expect(stage).toHaveLength(trial.answer.length + 1)
      for (const [index, answer] of trial.answer.entries()) {
        const symbol = trial.choices.find(choice => choice.id === answer)?.picture.symbol
        const nextWagon = 1 + clues.length + index
        expect(symbol).toBe(clues[(clues.length + index) % period]!.symbol)
        expect(stage[index]![nextWagon]!.label).toBe('earlyTrainGap')
        expect(stage[index + 1]![nextWagon]!.symbol).toBe(symbol)
      }
    }
    expect(periods).toEqual(new Set([2, 3]))
    expect(missing).toEqual(new Set([1, 2]))
  })
})
