import { html } from 'foldkit/html'
import { t } from '../i18n'
import type { Message } from './earlyLearning'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningPicture } from './earlyLearningTypes'

export const pairsStage = ({ game, trial, won, wrong, language, label, pick, history }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const odd = game === 'oddOneOut'
  const opposite = game === 'oppositePairs'
  const emptySlot = trial.answer.findIndex(id => !history.includes(id))
  const usedPieces = new Set(history.map(id => id.split(':')[0]))
  const magnet = (picture: LearningPicture) => h.span([
    h.Class('early-parade-piece'), h.Role('img'), h.AriaLabel(label(picture)),
  ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
  const pictureFor = (id: string) => trial.choices.find(choice => choice.id === id)?.picture
  const oddPicture = pictureFor(trial.answer[0]!)
  const loaded = odd && history.includes(trial.answer[0]!)
  const options = odd ? trial.choices.filter(({ id }) => id !== 'release') : trial.choices.filter(({ id }) => id.endsWith(':0'))
  const balloonArt = [
    h.span([h.AriaHidden(true)], [loaded ? '↑' : '✦']),
    ...(loaded && oddPicture ? [h.span([h.Class('early-parade-ride')], [magnet(oddPicture)])] : []),
  ]
  return h.div([
    h.Class('early-parade'), h.Attribute('data-mode', odd ? 'balloon' : opposite ? 'opposites' : 'pairs'),
    h.Attribute('data-won', String(won)),
  ], [
    h.div([h.Class('early-parade-bunting'), h.AriaHidden(true)], Array.from({ length: 12 }, () => h.i([], []))),
    ...(odd && loaded && !won ? [h.div([
      h.Class('early-parade-sky'), h.Attribute('data-early-drop', 'release'), h.AriaHidden(true),
    ], ['☁'])] : []),
    odd ? loaded ? h.button([
      h.Class('early-parade-balloon'), h.Type('button'), h.AriaLabel(t('earlyOddBalloon', language)),
      h.Attribute('data-early-drag', 'balloon'), h.Disabled(won), h.OnClick(pick('release')),
    ], balloonArt) : h.div([
      h.Class('early-parade-balloon'), h.Attribute('data-early-drop', ''), h.Attribute('data-early-drag', 'balloon'),
      h.Role('img'), h.AriaLabel(t('earlyBalloonCarry', language)),
    ], balloonArt) : h.div([
      h.Class('early-parade-rows'),
    ], trial.scene.map((clue, slot) => {
      const id = trial.answer[slot]!
      const completed = history.includes(id) ? pictureFor(id) : undefined
      return h.div([h.Class('early-parade-pair'), h.Key(String(slot)), h.Attribute('data-matched', String(Boolean(completed)))], [
        magnet(clue),
        h.span([h.Class('early-parade-link'), h.AriaHidden(true)], [completed ? '✷' : opposite ? '↔' : '♥']),
        completed ? magnet(completed) : h.span([h.Class('early-parade-empty'), h.AriaHidden(true),
          h.Attribute('data-early-drop-pair', String(slot)), h.Attribute('data-next', String(slot === emptySlot)),
        ], []),
      ])
    })),
    h.div([h.Class('early-parade-tray'), h.Role('group'), h.AriaLabel(t('earlyLearningChoices', language))],
      options.map(({ id, picture }) => {
        const piece = id.split(':')[0]!
        const selected = odd ? id : `${piece}:${emptySlot}`
        const placed = usedPieces.has(piece)
        return h.button([
          h.Class('early-parade-option'), h.Type('button'), h.Key(piece), h.AriaLabel(label(picture)), h.Disabled(won || loaded || placed),
          ...(odd ? [h.Attribute('data-early-drop', id)] : []),
          h.Attribute('data-early-drag', piece), h.Attribute('data-early-retry', String(wrong?.split(':')[0] === piece)),
          h.Attribute('data-placed', String(placed)), h.OnClick(pick(selected)),
        ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
      })),
  ])
}
