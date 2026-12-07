import { html } from 'foldkit/html'
import { t } from '../i18n'
import type { Message } from './earlyLearning'
import { missedGuess, missLimit, missesLeft, placeMatch, selectedMatch, selectedSlot } from './earlyLearningGuessing'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningPicture } from './earlyLearningTypes'

export const pairsStage = ({ game, round, step, trial, won, failed, language, label, pick, history }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const odd = game === 'oddOneOut'
  const opposite = game === 'oppositePairs'
  const locked = won || Boolean(failed)
  const usedPieces = new Set(trial.answer.filter(id => history.includes(id)).map(id => id.split(':')[0]))
  const selected = selectedMatch(history)
  const aimed = selectedSlot(history)
  const left = missesLeft(history)
  const revision = h.Attribute('data-multitouch-revision', `${game}-${round}-${step}`)
  const magnet = (picture: LearningPicture) => h.span([
    h.Class('early-parade-piece'), h.Role('img'), h.AriaLabel(label(picture)),
  ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
  const pictureFor = (id: string) => trial.choices.find(choice => choice.id === id)?.picture
  const oddPicture = pictureFor(trial.answer[0]!)
  const loaded = odd && history.includes(trial.answer[0]!)
  const options = odd ? trial.choices.filter(({ id }) => id !== 'release') : trial.choices.filter(({ id }) => id.startsWith('select:'))
  const balloonArt = [
    h.span([h.AriaHidden(true)], [loaded ? '↑' : '✦']),
    ...(loaded && oddPicture ? [h.span([h.Class('early-parade-ride')], [magnet(oddPicture)])] : []),
  ]
  return h.div([
    h.Class('early-parade'), h.Attribute('data-mode', odd ? 'balloon' : opposite ? 'opposites' : 'pairs'),
    h.Attribute('data-won', String(won)),
  ], [
    h.div([h.Class('early-parade-bunting'), h.AriaHidden(true)], Array.from({ length: 12 }, () => h.i([], []))),
    h.div([
      h.Class('early-parade-chances'), h.Role('meter'), h.AriaLabel(t('earlyMatchingChances', language)),
      h.Attribute('aria-valuemin', '0'), h.Attribute('aria-valuemax', String(missLimit)), h.Attribute('aria-valuenow', String(left)),
    ], Array.from({ length: missLimit }, (_, index) =>
      h.span([h.AriaHidden(true), h.Attribute('data-spent', String(index >= left))], [index >= left ? '×' : '★']))),
    ...(odd && loaded && !locked ? [h.div([
      h.Class('early-parade-sky'), h.Attribute('data-early-drop', 'release'), h.AriaHidden(true),
    ], ['☁'])] : []),
    odd ? loaded ? h.button([
      h.Class('early-parade-balloon'), h.Type('button'), h.AriaLabel(t('earlyOddBalloon', language)),
      h.Attribute('data-early-drag', 'balloon'), revision, h.Disabled(locked), h.OnClick(pick('release')),
    ], balloonArt) : h.div([
      h.Class('early-parade-balloon'), h.Attribute('data-early-drop', ''), h.Attribute('data-early-drag', 'balloon'),
      h.Role('img'), h.AriaLabel(t('earlyBalloonCarry', language)),
    ], balloonArt) : h.div([
      h.Class('early-parade-rows'),
    ], trial.scene.map((clue, slot) => {
      const id = trial.answer[slot]!
      const completed = history.includes(id) ? pictureFor(id) : undefined
      const missed = selected !== undefined && missedGuess(history, `${selected}:${slot}`)
      return h.div([h.Class('early-parade-pair'), h.Key(String(slot)), h.Attribute('data-matched', String(Boolean(completed)))], [
        magnet(clue),
        h.span([h.Class('early-parade-link'), h.AriaHidden(true)], [completed ? '✷' : opposite ? '↔' : '♥']),
        completed ? magnet(completed) : h.button([
          h.Class('early-parade-empty'), h.Type('button'), h.AriaLabel(label(clue)), h.AriaPressed(String(aimed === String(slot))),
          h.Disabled(locked), revision, h.Attribute('data-early-drop-pair', String(slot)),
          h.Attribute('data-ready', String(selected !== undefined && !locked)),
          h.Attribute('data-early-retry', String(missed)), h.OnClick(pick(placeMatch(String(slot)))),
        ], [h.span([h.AriaHidden(true)], [missed ? '↶' : '＋'])]),
      ])
    })),
    h.div([h.Class('early-parade-tray'), h.Role('group'), h.AriaLabel(t('earlyLearningChoices', language))],
      options.map(({ id, picture }) => {
        const piece = odd ? id : id.slice('select:'.length)
        const placed = usedPieces.has(piece)
        const missed = missedGuess(history, odd || aimed === undefined ? piece : `${piece}:${aimed}`)
        return h.button([
          h.Class('early-parade-option'), h.Type('button'), h.Key(piece), h.AriaLabel(label(picture)),
          revision, h.Disabled(locked || loaded || placed || (odd && missed)),
          ...(odd ? [h.Attribute('data-early-drop', id)] : [h.AriaPressed(String(selected === piece))]),
          h.Attribute('data-early-drag', piece), h.Attribute('data-early-retry', String(missed)),
          h.Attribute('data-ready', String(aimed !== undefined && !placed && !locked)),
          h.Attribute('data-placed', String(placed)), h.OnClick(pick(id)),
        ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
      })),
  ])
}
