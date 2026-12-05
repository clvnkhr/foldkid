import { describe, expect, it } from 'vitest'
import { discoveryTrials } from './earlyLearningDiscovery'
import { earlyLearningDiscoveryTranslations } from '../i18n/earlyLearningDiscovery'

describe('early discovery games', () => {
  const { shadowSafari, animalHomes, whereBunny } = discoveryTrials
  it('adds a third habitat after three wins and varies the answer position', () => {
    for (const wins of [0, 3]) {
      const choiceCount = wins === 0 ? 2 : 3
      const positions = new Set<number>()
      const answers = new Set<string>()
      for (let round = 0; round < 48; round++) {
        const { choices, answer } = animalHomes(round, wins)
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

  it('hides several animals and adds a second sighting to the journal as play progresses', () => {
    expect(shadowSafari(0, 0).choices).toHaveLength(3)
    expect(shadowSafari(0, 0).answer).toHaveLength(1)
    for (let round = 0; round < 22; round++) {
      const trial = shadowSafari(round, 3)
      expect(trial.choices).toHaveLength(5)
      expect(trial.answer).toHaveLength(2)
      expect(trial.unordered).toBe(true)
      expect(trial.scene).toEqual(trial.answer.map(id => ({
        ...trial.choices.find(choice => choice.id === id)!.picture, style: 'shadow',
      })))
    }
  })

  it('adds hiding places, then adds rabbits to remember in any order', () => {
    expect([0, 1, 2, 5].map(wins => whereBunny(wins, wins).choices.length)).toEqual([3, 4, 5, 5])
    expect([0, 1, 2, 5].map(wins => whereBunny(wins, wins).answer.length)).toEqual([1, 1, 2, 3])
    expect([0, 2, 5].map(wins => whereBunny(wins, wins).preview?.durationMs)).toEqual([1500, 1920, 2340])
    const firstRabbitPositions = new Set<number>()
    const locations = new Set<string>()
    for (let round = 0; round < 30; round++) {
      const trial = whereBunny(round, round)
      const preview = trial.preview!.scene
      const withRabbit = trial.choices.map(choice => trial.answer.includes(choice.id))
      expect(preview.map(picture => picture.symbol)).toEqual(trial.choices.map(choice => choice.picture.symbol))
      expect(preview.map(picture => picture.badge)).toEqual(withRabbit.map(found => found ? '🐰' : undefined))
      expect(trial.unordered).toBe(true)
      expect(new Set(trial.answer).size).toBe(trial.answer.length)
      expect(trial.choices.every(choice => choice.picture.badge === undefined)).toBe(true)
      expect(trial.scene.every(picture => picture.badge === undefined)).toBe(true)
      expect(trial.successScene).toEqual(preview)
      firstRabbitPositions.add(trial.choices.findIndex(choice => choice.id === trial.answer[0]))
      locations.add(trial.answer[0]!)
    }
    expect(firstRabbitPositions.size).toBe(5)
    expect(locations.size).toBe(5)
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
