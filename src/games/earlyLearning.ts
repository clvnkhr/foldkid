import { Effect, Match as M, Schema as S } from 'effect'
import { Command } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { chime } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import { EarlyLearningGame, earlyLearningCatalogue } from './earlyLearningCatalogue'
import { discoveryTrials } from './earlyLearningDiscovery'
import { everydayTrials } from './earlyLearningEveryday'
import { mathTrials } from './earlyLearningMath'
import { moreTrials } from './earlyLearningMore'
import { emojiName } from './findit'
import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const trials = { ...mathTrials, ...discoveryTrials, ...everydayTrials, ...moreTrials }
export const trialFor = (game: EarlyLearningGame, round: number): LearningTrial => trials[game](round, round)

const Round = S.Struct({ round: S.Int, step: S.Int, preview: S.Boolean, wrong: S.NullOr(S.String) })
type Round = typeof Round.Type
export const Model = S.Record(EarlyLearningGame, Round)
export type Model = typeof Model.Type

const start = (game: EarlyLearningGame, round: number): Round =>
  ({ round, step: 0, preview: Boolean(trialFor(game, round).preview), wrong: null })

export const init = (): Model => Object.fromEntries(
  EarlyLearningGame.literals.map(game => [game, start(game, 0)]),
) as Model

const roundPayload = { game: EarlyLearningGame, round: S.Int }
export const Picked = m('EarlyLearningPicked', { ...roundPayload, step: S.Int, choice: S.String })
export const Ready = m('EarlyLearningReady', roundPayload)
export const Next = m('EarlyLearningNext', roundPayload)
export const Prompted = m('EarlyLearningPrompted', roundPayload)
export const SoundPlayed = m('EarlyLearningSoundPlayed')
export const Message = S.Union([Picked, Ready, Next, Prompted, SoundPlayed])
export type Message = typeof Message.Type

const sayPrompt = (trial: LearningTrial, preview: boolean, language: string, speech: SpeechOptions): Command.Command<Message> => ({
  name: 'EarlyLearningSpeakPrompt',
  effect: Effect.sync(() => speakNow(t(preview ? trial.preview?.prompt ?? trial.prompt : trial.prompt, language), { ...speech, lang: language })).pipe(
    Effect.as(SoundPlayed()),
    Effect.catchCause(() => Effect.succeed(SoundPlayed())),
  ),
})

export const update = (model: Model, message: Message, language: string, muted: boolean, speech: SpeechOptions):
  readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (message._tag === 'EarlyLearningSoundPlayed') return [model, []]
  const { game, round } = message
  const current = model[game]
  if (!current || round !== current.round) return [model, []]
  const trial = trialFor(game, round)
  const complete = current.step === trial.answer.length
  return M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      EarlyLearningPicked: ({ choice, step }) => {
        if (current.preview || complete || step !== current.step || !trial.choices.some(option => option.id === choice)) return [model, []]
        if (choice !== trial.answer[step]) {
          return current.wrong === choice ? [model, []] : [{ ...model, [game]: { ...current, wrong: choice } }, []]
        }
        const nextStep = step + 1
        return [{ ...model, [game]: { ...current, step: nextStep, wrong: null } },
          muted || nextStep < trial.answer.length ? [] : [{
            name: 'EarlyLearningCelebrate',
            effect: chime(SoundPlayed()).effect.pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
          }]]
      },
      EarlyLearningReady: () => !current.preview || !trial.preview ? [model, []] : [
        { ...model, [game]: { ...current, preview: false } },
        muted ? [] : [sayPrompt(trial, false, language, speech)],
      ],
      EarlyLearningNext: () => {
        if (!complete) return [model, []]
        const nextRound = start(game, round + 1)
        return [{ ...model, [game]: nextRound },
          muted ? [] : [sayPrompt(trialFor(game, nextRound.round), nextRound.preview, language, speech)]]
      },
      EarlyLearningPrompted: () => [model, muted || complete ? [] : [sayPrompt(trial, current.preview, language, speech)]],
    }),
  )
}

export const view = (model: Model, game: EarlyLearningGame, language: string, muted: boolean) => {
  const h = html<Message>()
  const current = model[game]
  const { round, step, preview, wrong } = current
  const trial = trialFor(game, round)
  const won = step === trial.answer.length
  const pictures = preview ? trial.preview?.scene ?? trial.scene
    : (won ? trial.successScene : undefined) ?? trial.stepScenes?.[step] ?? trial.scene
  const prompt = t(preview ? trial.preview?.prompt ?? trial.prompt : trial.prompt, language)
  const { title, accent } = earlyLearningCatalogue[game]
  const payload = { game, round }
  const revision = `${game}-${round}-${step}`
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  const symbol = (picture: LearningPicture) => typeof picture.symbol === 'number' ? number.format(picture.symbol) : picture.symbol
  const label = (picture: LearningPicture) => {
    if (picture.style === 'frame' && picture.filled !== undefined) {
      return tf('earlyLearningFilled', language, number.format(picture.filled), number.format(picture.count ?? 1))
    }
    const name = picture.label ? t(picture.label, language) : emojiName(symbol(picture), normalizeLanguage(language))
    return (picture.count ?? 1) > 1 ? tf('earlyLearningPictureCount', language, number.format(picture.count!), name) : name
  }
  const pictureView = (picture: LearningPicture, decorative = false) => h.span([
    h.Class('early-learning-picture'),
    h.Attribute('data-picture-style', picture.style ?? 'row'),
    h.Attribute('data-picture-tone', String(picture.tone ?? 0)),
    h.Attribute('data-picture-size', picture.size ?? 'normal'),
    h.Attribute('data-picture-count', String(picture.count ?? 1)),
    ...(picture.rotation !== undefined ? [h.Style({ '--early-rotation': `${picture.rotation}deg` })] : []),
    ...(decorative ? [h.AriaHidden(true)] : [h.Attribute('role', 'img'), h.Attribute('aria-label', label(picture))]),
  ], [
    ...Array.from({ length: picture.count ?? 1 }, (_, index) => {
      const filled = picture.filled === undefined || index < picture.filled
      return h.span([h.Class('early-learning-glyph'), h.Attribute('data-filled', String(filled)), h.AriaHidden(true)], [
        filled ? symbol(picture) : '',
      ])
    }),
    ...(picture.badge ? [h.span([h.Class('early-learning-badge'), h.AriaHidden(true)], [picture.badge])] : []),
  ])

  return h.div([h.Class('page early-learning-page'), h.Key(game), h.Attribute('data-early-game', game)], [
    h.div([h.Class('early-learning-card'), h.Style({ '--early-accent': accent })], [
      h.header([h.Class('early-learning-header')], [
        h.h1([h.Class('title')], [t(title, language)]),
        ...(!muted ? [h.button([
          h.Class('early-learning-hear'), h.Attribute('type', 'button'), h.Attribute('aria-label', t('earlyLearningHear', language)),
          h.Attribute('data-multitouch-revision', revision), h.OnClick(Prompted(payload)), h.Disabled(won),
        ], [h.span([h.AriaHidden(true)], ['🔊'])])] : []),
      ]),
      h.p([h.Class('early-learning-accessible'), h.Attribute('id', 'early-learning-instruction')], [prompt]),
      h.div([h.Class('early-learning-stage'), h.Attribute('role', 'group'),
        h.Attribute('aria-describedby', 'early-learning-instruction'), h.Attribute('dir', 'ltr')], [
        ...(trial.cue ? [h.div([h.Class('early-learning-cue')], trial.cue.map(picture => pictureView(picture)))] : []),
        h.div([h.Class('early-learning-scene')], pictures.map(picture => pictureView(picture))),
        ...(won ? [h.div([h.Class('early-learning-celebration'), h.Key(revision), h.AriaHidden(true)], ['✦', '✧', '✦', '✧']
          .map(star => h.span([], [star])))] : []),
      ]),
      ...(trial.answer.length > 1 ? [h.div([
        h.Class('early-learning-progress'), h.Attribute('role', 'img'), h.Attribute('dir', 'ltr'),
        h.Attribute('aria-label', tf('earlyLearningProgress', language, number.format(step), number.format(trial.answer.length))),
      ], trial.answer.map((_, index) => h.span([h.AriaHidden(true)], [index < step ? '✓' : '○'])))] : []),
      ...(preview ? [] : [h.div([
        h.Class('early-learning-choices'), h.Attribute('dir', 'ltr'), h.Attribute('role', 'group'),
        h.Attribute('aria-label', t('earlyLearningChoices', language)),
      ], trial.choices.map(({ id, picture }) => h.button([
        h.Class('early-learning-choice'), h.Key(`${round}-${id}`), h.Attribute('type', 'button'),
        h.Attribute('aria-label', label(picture)), h.Attribute('data-multitouch-revision', revision),
        h.Attribute('data-picture-tone', String(picture.tone ?? 0)),
        h.Attribute('data-retry', String(wrong === id)), h.Disabled(won), h.OnClick(Picked({ ...payload, step, choice: id })),
      ], [pictureView(picture, true)])))]),
      h.div([h.Class('early-learning-footer')], [
        h.p([h.Class('early-learning-status'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite')], [
          h.span([h.AriaHidden(true)], [won ? '✓' : wrong ? '↻' : '']),
          h.span([h.Class('early-learning-accessible')], [
            won ? t('earlyLearningSuccess', language) : wrong ? t('earlyLearningTryAgain', language) : '',
          ]),
        ]),
        ...(preview || won ? [h.button([
          h.Class('btn early-learning-next'), h.Attribute('type', 'button'), h.Attribute('data-multitouch-revision', revision),
          h.Attribute('aria-label', t(preview ? 'earlyLearningReady' : 'next', language)),
          h.OnClick(preview ? Ready(payload) : Next(payload)),
        ], [h.span([h.AriaHidden(true)], [preview ? '▶' : '➜'])])] : []),
      ]),
    ]),
  ])
}
