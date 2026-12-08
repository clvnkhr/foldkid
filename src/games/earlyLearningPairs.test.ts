import { Scene, Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import { t } from '../i18n'
import * as Learning from './earlyLearning'
import { placeMatch, selectMatch } from './earlyLearningGuessing'
import { pairsStage } from './earlyLearningPairs'

const room = 'pairs'
const starting = Learning.init()
const model: Learning.Model = { ...starting, pairs: { ...starting.pairs, game: 'oddOneOut' } }
const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})
const payload = { room, round: 0 } as const
const trial = Learning.trialFor('oddOneOut', 0)

const view = (model: Learning.Model) => {
  const { game, turn, round, step, history } = model.pairs
  const trial = Learning.trialFor(game, turn)
  return pairsStage({
    ...model.pairs, trial, won: Boolean(trial.achieved?.(history)), failed: trial.failed?.(history) ?? false, language: 'en', muted: true,
    label: picture => String(picture.symbol), pick: choice => Learning.Picked({ room, round, step, choice }),
    ready: Learning.Ready({ room, round }),
  })
}

describe('Odd One Out balloon ride', () => {
  it('first picks up the passenger then lets a tap or either drag direction operate the balloon', () => {
    const card = Scene.selector(`[data-early-drop="${trial.answer[0]}"]`)
    const sky = Scene.selector('[data-early-drop="release"]')
    Scene.scene({ update, view }, Scene.with(model),
      Scene.expect(sky).not.toExist(),
      Scene.expect(Scene.selector('.early-parade-balloon[data-early-drag="balloon"][data-early-drop]')).toExist(),
      Scene.click(card),
      Scene.expect(sky).toExist(),
      Scene.expect(Scene.selector('.early-parade-ride')).toExist(),
      Scene.click(Scene.role('button', { name: t('earlyOddBalloon') })),
      Scene.expect(sky).not.toExist(),
      Scene.expect(Scene.selector('.early-parade[data-won="true"]')).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('cannot launch empty or skip the release after loading', () => {
    Story.story(update, Story.with(model),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: 'release' })),
      Story.model(model => expect(model.pairs.step).toBe(0)),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: trial.answer[0]! })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model.pairs).toMatchObject({ game: 'oddOneOut', step: 1 })),
      Story.message(Learning.Picked({ ...payload, step: 1, choice: 'release' })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model.pairs).toMatchObject({ game: 'oddOneOut', step: 0, turn: 1 })),
      Story.Command.expectNone(),
    )
  })
})

describe('Pair Parade matching', () => {
  it('pairs either clue first and lets players select either end of a match', () => {
    const pair = Learning.trialFor('goTogether', 0)
    const [first, second] = pair.answer.map(id => id.split(':')[0]!)
    const piece = (id: string) => Scene.selector(`.early-parade-option[data-early-drag="${id}"]`)
    const slot = (id: string) => Scene.selector(`.early-parade-empty[data-early-drop-pair="${id}"]`)
    Scene.scene({ update, view }, Scene.with(starting),
      Scene.click(slot('1')), Scene.expect(Scene.selector('.early-parade-empty[aria-pressed="true"]')).toExist(),
      Scene.click(piece(second!)), Scene.expect(piece(second!)).toBeDisabled(),
      Scene.expect(slot('1')).not.toExist(),
      Scene.click(piece(first!)), Scene.click(slot('0')),
      Scene.expect(Scene.selector('.early-parade[data-won="true"]')).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('spends one chance per distinct mismatch and rejects stale moves after retrying', () => {
    const { answer, choices } = Learning.trialFor('goTogether', 0)
    const [first] = answer
    const decoy = choices.find(({ id }) => id.startsWith('select:') && !answer.some(match => selectMatch(match.split(':')[0]!) === id))!
    const [piece] = first!.split(':')
    const action = (choice: string, step: number) => Learning.Picked({ ...payload, choice, step })
    Story.story(update, Story.with(starting),
      Story.message(action(decoy.id, 0)),
      Story.message(action(placeMatch('0'), 1)),
      Story.message(action(placeMatch('0'), 2)),
      Story.model(model => expect(model.pairs.history).toHaveLength(2)),
      Story.message(action(selectMatch(piece!), 2)),
      Story.message(action(placeMatch('1'), 3)),
      Story.message(action(first!, 4)),
      Story.model(model => expect(model.pairs.history).not.toContain(first)),
      Story.message(Learning.Next(payload)),
      Story.message(action(first!, 0)),
      Story.model(model => expect(model.pairs).toMatchObject({ history: [], round: 1, turn: 0, step: 0 })),
      Story.Command.expectNone(),
    )
  })
})
