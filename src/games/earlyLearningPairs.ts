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
  const options = odd ? trial.choices : trial.choices.filter(({ id }) => id.endsWith(':0'))
  return h.div([
    h.Class('early-parade'), h.Attribute('data-mode', odd ? 'balloon' : opposite ? 'opposites' : 'pairs'),
    h.Attribute('data-won', String(won)),
  ], [
    h.div([h.Class('early-parade-bunting'), h.AriaHidden(true)], Array.from({ length: 12 }, () => h.i([], []))),
    odd ? h.div([
      h.Class('early-parade-balloon'), h.Attribute('data-early-drop', ''), h.Role('img'),
      h.AriaLabel(t('earlyOddBalloon', language)),
    ], [h.span([h.AriaHidden(true)], ['✦']), ...(won && oddPicture ? [magnet(oddPicture)] : [])]) : h.div([
      h.Class('early-parade-rows'),
    ], trial.scene.map((clue, slot) => {
      const id = trial.answer[slot]!
      const completed = history.includes(id) ? pictureFor(id) : undefined
      return h.div([h.Class('early-parade-pair'), h.Key(String(slot)), h.Attribute('data-matched', String(Boolean(completed)))], [
        magnet(clue),
        h.span([h.Class('early-parade-link'), h.AriaHidden(true)], [opposite ? '↔' : '♥']),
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
          h.Class('early-parade-option'), h.Type('button'), h.Key(piece), h.AriaLabel(label(picture)), h.Disabled(won || placed),
          h.Attribute('data-early-drag', piece), h.Attribute('data-early-retry', String(wrong?.split(':')[0] === piece)),
          h.Attribute('data-placed', String(placed)), h.OnClick(pick(selected)),
        ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
      })),
  ])
}
