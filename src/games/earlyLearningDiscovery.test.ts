import { describe, expect, it } from 'vitest'
import { discoveryTrials } from './earlyLearningDiscovery'
import { earlyLearningDiscoveryTranslations } from '../i18n/earlyLearningDiscovery'

describe('early discovery games', () => {
  it.each(Object.entries(discoveryTrials))('%s adds a third choice after three wins and varies the answer position', (_, makeTrial) => {
    for (const wins of [0, 3]) {
      const choiceCount = wins === 0 ? 2 : 3
      const positions = new Set<number>()
      const answers = new Set<string>()
      for (let round = 0; round < 48; round++) {
        const { choices, answer } = makeTrial(round, wins)
        expect(choices).toHaveLength(choiceCount)
        expect(new Set(choices.map(choice => choice.id)).size).toBe(choiceCount)
        expect(new Set(choices.map(choice => choice.picture.symbol)).size).toBe(choiceCount)
        expect(answer).toHaveLength(1)
        const index = choices.findIndex(choice => choice.id === answer[0])
        expect(index).toBeGreaterThanOrEqual(0)
        positions.add(index)
        answers.add(answer[0]!)
      }
      expect(positions.size).toBe(choiceCount)
      expect(answers.size).toBeGreaterThanOrEqual(5)
    }
  })

  it('uses the same outline for the shadow and its matching animal', () => {
    for (let round = 0; round < 22; round++) {
      const trial = discoveryTrials.shadowSafari(round, 3)
      const correct = trial.choices.find(choice => choice.id === trial.answer[0])!
      expect(trial.scene).toEqual([{ ...correct.picture, label: 'earlySafariShadow', style: 'shadow', size: 'large' }])
      expect(trial.successScene).toEqual([{ ...correct.picture, size: 'large' }])
    }
  })

  it('keeps the Bunny landmarks in place and reveals the bunny only in preview and success', () => {
    for (let round = 0; round < 30; round++) {
      const trial = discoveryTrials.whereBunny(round, round)
      const preview = trial.preview!.scene
      const correctIndex = trial.choices.findIndex(choice => choice.id === trial.answer[0])
      expect(preview.map(picture => picture.symbol)).toEqual(trial.choices.map(choice => choice.picture.symbol))
      expect(preview.map(picture => picture.tone)).toEqual(trial.choices.map(choice => choice.picture.tone))
      expect(preview.map(picture => picture.badge)).toEqual(trial.choices.map((_, index) => index === correctIndex ? '🐰' : undefined))
      expect(preview[correctIndex]!.label).not.toBe(trial.choices[correctIndex]!.picture.label)
      expect(trial.choices.every(choice => choice.picture.badge === undefined)).toBe(true)
      expect(trial.scene.every(picture => picture.badge === undefined)).toBe(true)
      expect(trial.successScene).toEqual(preview)
    }
  })

  it('pairs each animal with a clear habitat and shows them together after the match', () => {
    const pairs = [
      ['🐦', 'nest'], ['🕷️', 'web'], ['🐙', 'sea'], ['🐪', 'desert'],
      ['🐄', 'farm'], ['🐻‍❄️', 'ice'], ['🐸', 'pond'], ['🐿️', 'tree'],
    ] as const
    pairs.forEach(([symbol, habitat], round) => {
      const trial = discoveryTrials.animalHomes(round, 3)
      expect(trial.scene[0]?.symbol).toBe(symbol)
      expect(trial.answer).toEqual([habitat])
      expect(trial.successScene?.[0]?.symbol).toBe(symbol)
      expect(trial.successScene?.[1]).toEqual(trial.choices.find(choice => choice.id === habitat)?.picture)
    })
  })

  it('supplies every caption, prompt and title in all eight locales', () => {
    const english = earlyLearningDiscoveryTranslations.en
    const keys = Object.keys(english)
    for (const locale of Object.values(earlyLearningDiscoveryTranslations)) {
      expect(Object.keys(locale)).toEqual(keys)
      expect(Object.values(locale).every(value => value.trim().length > 0)).toBe(true)
    }
  })
})
