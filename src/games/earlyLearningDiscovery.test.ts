import { describe, expect, it } from 'vitest'
import { discoveryTrials, scanSighting } from './earlyLearningDiscovery'
import { placeMatch, selectMatch } from './earlyLearningGuessing'
import { earlyLearningDiscoveryTranslations } from '../i18n/earlyLearningDiscovery'

describe('early discovery games', () => {
  const { shadowSafari, animalHomes, whereBunny } = discoveryTrials
  it('adds more animals and habitats as difficulty increases and varies their destination positions', () => {
    for (const wins of [0, 2]) {
      const animalCount = wins === 0 ? 2 : 3
      const positions = new Set<number>()
      const answers = new Set<string>()
      for (let round = 0; round < 48; round++) {
        const { choices, answer } = animalHomes(round, wins)
        const slots = choices.filter(choice => choice.id.startsWith('place:'))
        expect(slots).toHaveLength(animalCount + 1)
        expect(new Set(choices.map(choice => choice.id)).size).toBe(choices.length)
        expect(new Set(slots.map(choice => choice.picture.symbol)).size).toBe(slots.length)
        expect(answer).toHaveLength(animalCount)
        const [animal, home] = answer[0]!.split(':')
        const index = slots.findIndex(choice => choice.id === placeMatch(home!))
        expect(index).toBeGreaterThanOrEqual(0)
        positions.add(index)
        answers.add(animal!)
      }
      expect(positions.size).toBe(animalCount + 1)
      expect(answers.size).toBeGreaterThanOrEqual(5)
    }
  })

  it('hides several animals and adds a second sighting to the journal as play progresses', () => {
    expect(shadowSafari(0, 0).choices.filter(({ id }) => !id.startsWith('scan:'))).toHaveLength(3)
    expect(shadowSafari(0, 0).answer).toHaveLength(1)
    for (let round = 0; round < 22; round++) {
      const trial = shadowSafari(round, 3)
      expect(trial.choices.filter(({ id }) => !id.startsWith('scan:'))).toHaveLength(5)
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

  it('preserves the journal and lets a child find the target even after both distractors', () => {
    const trial = shadowSafari(0, 0)
    const distractors = trial.choices.filter(({ id }) => !id.startsWith('scan:') && !trial.answer.includes(id))
    const record = trial.freePlay!
    const scan = record([], scanSighting(distractors[0]!.id))
    expect(scan).toEqual([scanSighting(distractors[0]!.id)])
    const firstMiss = record(scan, distractors[0]!.id)
    expect(firstMiss).toContain('miss:' + distractors[0]!.id)
    expect(record(firstMiss, distractors[0]!.id)).toBe(firstMiss)
    const secondScan = record(firstMiss, distractors[1]!.id)
    const misses = record(secondScan, distractors[1]!.id)
    expect(trial.achieved?.(misses)).toBe(false)
    const target = trial.answer[0]!
    expect(trial.achieved?.(record(record(misses, scanSighting(target)), target))).toBe(true)
  })

  it('pairs each animal with a clear habitat and accepts either end of the route first', () => {
    const pairs = [
      ['🐦', 'nest'], ['🕷️', 'web'], ['🐙', 'sea'], ['🐪', 'desert'],
      ['🐄', 'farm'], ['🐻‍❄️', 'ice'], ['🐸', 'pond'], ['🐿️', 'tree'],
    ] as const
    pairs.forEach(([symbol, habitat], round) => {
      const trial = discoveryTrials.animalHomes(round, 3)
      expect(trial.scene[0]?.symbol).toBe(symbol)
      const expected = trial.answer[0]!
      expect(expected.endsWith(`:${habitat}`)).toBe(true)
      const [animal] = expected.split(':')
      const record = trial.freePlay!
      const placeFirst = record(record([], placeMatch(habitat)), selectMatch(animal!))
      const chooseFirst = record(record([], selectMatch(animal!)), placeMatch(habitat))
      expect(placeFirst).toEqual([expected])
      expect(chooseFirst).toEqual(placeFirst)
      expect(record(record([], trial.answer[1]!), expected)).toEqual([trial.answer[1], expected])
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
