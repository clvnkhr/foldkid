import { describe, expect, it } from 'vitest'
import * as Learning from './earlyLearning'
import { workshopTrials } from './earlyLearningWorkshop'

describe('Build & Roll', () => {
  it('accepts distinct cargo blocks in any order without counting any block twice', () => {
    let model = Learning.init()
    const { round } = model.workshop
    const trial = Learning.trialFor('towerBuilders', 0)
    const reversed = [...trial.answer].reverse()
    for (const choice of reversed) {
      const payload = Learning.Picked({ room: 'workshop', round, choice, step: 0 })
      const [placed, commands] = Learning.update(model, payload, 'en', true, {})
      expect(commands).toEqual([])
      const [duplicate] = Learning.update(placed, payload, 'en', true, {})
      expect(duplicate).toBe(placed)
      model = placed
    }
    expect(model.workshop.history).toEqual(reversed)
  })

  it('grows from one tower to two separately sized scaffolds', () => {
    const first = workshopTrials.towerBuilders(0, 0)
    const later = workshopTrials.towerBuilders(2, 2)
    expect(first.scene).toHaveLength(1)
    expect(later.scene).toHaveLength(2)
    for (const [index, scaffold] of later.scene.entries()) {
      expect(later.answer.filter(id => id.endsWith(`:${index}`))).toHaveLength(scaffold.count!)
    }
    expect(new Set(later.answer.map(id => id.split(':')[0])).size).toBe(later.answer.length)
  })

  it('leaves every bridge gap available from the beginning and expands the crossing', () => {
    const first = workshopTrials.bridgeBuilder(0, 0)
    const later = workshopTrials.bridgeBuilder(3, 3)
    expect(first.answer).toHaveLength(3)
    expect(later.answer).toHaveLength(6)
    expect(later.unordered).toBe(true)
    expect(later.choices.map(option => option.id)).toEqual(later.answer)
  })
})
