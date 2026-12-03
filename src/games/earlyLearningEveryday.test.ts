import { describe, expect, it } from 'vitest'
import { t, translations } from '../i18n'
import { everydayTrials } from './earlyLearningEveryday'

describe('early learning everyday games', () => {
  it('offers reachable picture cues and two or three distinct choices in each round', () => {
    for (const generate of Object.values(everydayTrials)) {
      for (let round = 0; round < 24; round++) {
        const trial = generate(round, round)
        const options = new Set(trial.choices.map(choice => choice.id))
        expect(options.size).toBe(round < 3 ? 2 : 3)
        expect(trial.answer.every(choice => options.has(choice))).toBe(true)
        for (const lang of Object.keys(translations)) {
          expect(t(trial.prompt, lang)?.trim()).toBeTruthy()
          for (const picture of [...trial.scene, ...trial.choices.map(choice => choice.picture)]) {
            expect(picture.label && t(picture.label, lang)?.trim()).toBeTruthy()
          }
        }
      }
    }
  })

  it('asks about sunshine, rain, and snow and shows the selected item with Teddy', () => {
    for (const [round, weather, answer] of [
      [0, 'earlyWeatherSun', 'hat'],
      [1, 'earlyWeatherRain', 'umbrella'],
      [2, 'earlyWeatherSnow', 'coat'],
    ] as const) {
      const trial = everydayTrials.dressWeather(round, 0)
      const selected = trial.choices.find(choice => choice.id === answer)!
      expect(trial.scene[1]?.label).toBe(weather)
      expect(trial.answer).toEqual([answer])
      expect(trial.successScene).toContainEqual({ ...selected.picture, size: 'large' })
    }
  })

  it('moves the visual cue through a two-step routine and grows to three steps', () => {
    const first = everydayTrials.teddyRoutine(0, 0)
    expect(first.answer).toEqual(['brush', 'read'])
    expect(first.stepScenes?.[0]).toEqual(first.scene)
    expect(first.stepScenes?.[1]?.find(picture => picture.size === 'large')?.label).toBe('earlyRoutineRead')
    expect(first.stepScenes?.[1]?.find(picture => picture.label === 'earlyRoutineBrush')?.badge).toBe('✓')
    expect(first.stepScenes?.[2]?.find(picture => picture.size === 'large')?.label).toBe('earlyTeddy')
    const longer = everydayTrials.teddyRoutine(0, 3)
    expect(longer.answer).toEqual(['brush', 'read', 'sleep'])
    expect(longer.stepScenes).toHaveLength(4)
  })

  it('matches different pictures of the same feeling', () => {
    const names = ['earlyFeelingHappy', 'earlyFeelingSad', 'earlyFeelingAngry', 'earlyFeelingSurprised']
    names.forEach((name, round) => {
      const trial = everydayTrials.feelingsFaces(round, round)
      const expression = trial.scene[1]!
      const matching = trial.choices.find(choice => choice.id === trial.answer[0])!.picture
      expect(expression.label).toBe(name)
      expect(matching.label).toBe(name)
      expect(matching.symbol).not.toBe(expression.symbol)
    })
  })
})
