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
      expect(trial.choices.length).toBeLessThanOrEqual(3)
    }
  })

  it('fills exactly the open frame spaces and spans exactly the bridge gap', () => {
    for (let round = 0; round < 25; round++) {
      const frame = moreTrials.fillFrame(round, round)
      const picture = frame.scene[0]!
      expect(Number(frame.answer[0]) + picture.filled!).toBe(picture.count)
      expect(frame.successScene?.[0]?.filled).toBe(picture.count)
      const bridge = moreTrials.bridgeBuilder(round, round)
      const span = bridge.scene.find(picture => picture.style === 'bridge')!
      expect(span.filled).toBe(0)
      expect(bridge.choices.find(choice => choice.id === bridge.answer[0])?.picture.count).toBe(span.count)
    }
  })

  it('turns the interactive arrow a quarter turn per tap until it matches', () => {
    for (let round = 0; round < 12; round++) {
      const trial = moreTrials.spinToMatch(round, round)
      const directions = trial.stepScenes!.map(([target, moving]) => ({
        target: target!.rotation!, moving: moving!.rotation!,
      }))
      expect(directions.slice(0, -1).every(({ target, moving }) => target !== moving)).toBe(true)
      expect(directions.at(-1)?.moving).toBe(directions.at(-1)?.target)
      expect(directions.slice(1).every((step, index) => step.moving === (directions[index]!.moving + 90) % 360)).toBe(true)
    }
  })

  it('fills the cropped picture with the actual other half', () => {
    for (let round = 0; round < 8; round++) {
      const trial = moreTrials.puzzleHalves(round, round)
      const correct = trial.choices.find(choice => choice.id === trial.answer[0])!
      expect(trial.scene[0]).toMatchObject({ symbol: correct.picture.symbol, style: 'left-half' })
      expect(correct.picture.style).toBe('right-half')
      expect(trial.successScene?.[0]?.symbol).toBe(correct.picture.symbol)
    }
  })
})
