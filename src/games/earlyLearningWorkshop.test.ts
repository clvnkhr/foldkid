import { Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import * as Learning from './earlyLearning'
import { workshopTrials } from './earlyLearningWorkshop'
import { timberFor, timberTrial, timberWidth } from './earlyLearningWorkshopBuild'

const build = (...actions: string[]): readonly string[] => actions.reduce(timberTrial().freePlay!, [] as readonly string[])

describe('Build & Roll', () => {
  it('settles beams on both supports and levels a wide beam before stacking higher', () => {
    const pieces = timberFor(build('n0:2', 'n0:5', 'n3:3', 'n1:3'))
    expect(pieces.map(({ x, y }) => [x, y])).toEqual([[2, 0], [5, 0], [2, 1], [3, 2]])
    expect(pieces.map(timberWidth)).toEqual([1, 1, 4, 2])
  })

  it('lets an unsupported beam slide to the ground and settles the pile when the base is lifted', () => {
    expect(timberFor(build('n0:0', 'n2:0'))[1]).toMatchObject({ x: 1, y: 0 })
    const moved = timberFor(build('n0:4', 'n2:4', 'p0:7'))
    expect(moved.find(piece => piece.id === 1)).toMatchObject({ x: 3, y: 0 })
    expect(moved.find(piece => piece.id === 0)).toMatchObject({ x: 7, y: 0 })
  })

  it('keeps the pieces for the knockdown animation and starts a new build on the next drop', () => {
    const timber = timberTrial().freePlay!
    const before = build('n0:4', 'n0:4', 'n0:4')
    const knocked = timber(before, 'knock')
    expect(knocked[0]).toBe('spill')
    expect(timberFor(knocked)).toEqual(timberFor(before))
    expect(timber(knocked, 'reset')).toEqual([])
    expect(timberFor(timber(knocked, 'n2:1'))).toEqual([{ id: 0, grain: 2, x: 0, y: 0 }])
  })

  it('restores a construction when leaving the yard and ignores invalid drops', () => {
    const room = 'workshop'
    const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})
    Story.story(update, Story.with(Learning.init()),
      Story.message(Learning.Picked({ room, round: 0, step: 0, choice: 'n1:7' })),
      Story.message(Learning.Picked({ room, round: 0, step: 1, choice: 'p16:8' })),
      Story.message(Learning.Switched({ room, round: 0, game: 'bridgeBuilder' })),
      Story.message(Learning.Switched({ room, round: 1, game: 'towerBuilders' })),
      Story.model(model => expect(timberFor(model.workshop.history)).toEqual([{ id: 0, grain: 1, x: 7, y: 0 }])),
      Story.Command.expectNone(),
    )
  })

  it('lets planks fill every bridge gap in either order before the turtle can cross', () => {
    const first = workshopTrials.bridgeBuilder(0, 0)
    const later = workshopTrials.bridgeBuilder(3, 3)
    expect(first.answer).toHaveLength(3)
    expect(later.answer).toHaveLength(6)
    const place = later.freePlay!
    const empty: readonly string[] = []
    expect(place(empty, 'cross')).toBe(empty)
    const deck = [...later.answer].reverse().reduce(place, empty)
    expect(later.achieved!(deck)).toBe(false)
    expect(place(deck, later.answer[0]!)).toBe(deck)
    expect(later.achieved!(place(deck, 'cross'))).toBe(true)
  })
})
