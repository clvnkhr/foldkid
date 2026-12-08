import { Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import * as Learning from './earlyLearning'
import { workshopTrials } from './earlyLearningWorkshop'
import { selectedTimber, timberFor, timberTrial, timberWidth } from './earlyLearningWorkshopBuild'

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

  it('selects a stock size without placing it and consumes the selection after choosing a lane', () => {
    const play = timberTrial().freePlay!
    const selected = play([], 'stock:2')
    expect(selectedTimber(selected)).toBe('2')
    expect(timberFor(selected)).toEqual([])
    const dropped = play(selected, 'n2:4')
    expect(selectedTimber(dropped)).toBeUndefined()
    expect(timberFor(dropped)).toEqual([{ id: 0, grain: 2, x: 3, y: 0 }])
  })

  it('keeps the pieces until the wrecking ball finishes and only scores a tall enough tower', () => {
    const trial = timberTrial()
    const timber = trial.freePlay!
    const before = build('n0:4', 'n0:4', 'n0:4')
    const knocked = timber(before, 'knock')
    expect(knocked[0]).toBe('spill')
    expect(timberFor(knocked)).toEqual(timberFor(before))
    expect(timber(knocked, 'knock')).toBe(knocked)
    expect(timber(knocked, 'n2:1')).toBe(knocked)
    expect(trial.achieved!(knocked)).toBe(false)
    expect(trial.achieved!(timber(knocked, 'wreck-finished'))).toBe(true)
    expect(timber(before, 'wreck-finished')).toBe(before)
    expect(timberTrial(1).failed!(timber(knocked, 'wreck-finished'))).toBe(true)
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

  it('retries after short builds and raises the flag only after completing the goal', () => {
    const room = 'workshop'
    const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})
    const choose = (round: number, step: number, choice: string) => Story.message(Learning.Picked({ room, round, step, choice }))
    Story.story(update, Story.with(Learning.init()),
      choose(0, 0, 'n0:4'),
      choose(0, 1, 'knock'),
      Story.message(Learning.Next({ room, round: 0 })),
      Story.model(model => expect(model.workshop.history[0]).toBe('spill')),
      choose(0, 2, 'wreck-finished'),
      Story.message(Learning.Next({ room, round: 0 })),
      Story.model(model => expect(model.workshop).toMatchObject({ turn: 0, round: 1, history: [] })),
      choose(1, 0, 'n0:4'),
      choose(1, 1, 'n1:4'),
      choose(1, 2, 'n2:4'),
      choose(1, 3, 'knock'),
      choose(0, 4, 'wreck-finished'),
      Story.model(model => expect(model.workshop.history[0]).toBe('spill')),
      choose(1, 4, 'wreck-finished'),
      Story.message(Learning.Next({ room, round: 1 })),
      Story.model(model => expect(model.workshop).toMatchObject({ turn: 1, round: 2, history: [] })),
      Story.Command.expectNone(),
    )
  })

  it('allows different bridges, rejects an overlap, and lets the turtle recover from a gap', () => {
    const trial = workshopTrials.bridgeBuilder(0)
    const place = trial.freePlay!
    const empty: readonly string[] = []
    expect(place(empty, 'cross')).toEqual(['splash'])
    const start = place(empty, '0:2')
    expect(place(start, '1:1')).toBe(start)
    expect(trial.rejected?.(start, '1:1')).toBe(true)
    expect(trial.achieved?.(['1:0', '0:2', 'cross'].reduce(place, empty))).toBe(true)
    expect(trial.achieved?.(['0:2', 'cross', '2:0', '4:1', 'cross'].reduce(place, empty))).toBe(true)
    expect(trial.achieved?.(['0:2', 'remove:0', '0:0', '3:3', 'cross'].reduce(place, empty))).toBe(true)
    for (let turn = 0; turn < 20; turn++) {
      const varied = workshopTrials.bridgeBuilder(turn)
      expect(varied.achieved?.(varied.answer.reduce(varied.freePlay!, empty))).toBe(true)
    }
  })
})
