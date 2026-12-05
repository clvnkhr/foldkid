import { Effect, Match as M, Schema as S, Stream } from 'effect'
import { Command } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { chime } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import { EarlyLearningGame, EarlyLearningRoom, earlyLearningCatalogue, earlyLearningRooms } from './earlyLearningCatalogue'
import { discoveryTrials } from './earlyLearningDiscovery'
import { learningDrag } from './earlyLearningDrag'
import { patternTrain } from './earlyLearningMath'
import { moreTrials } from './earlyLearningMore'
import { pondStage } from './earlyLearningPond'
import { pondTrials } from './earlyLearningPondDomain'
import { teddyStage } from './earlyLearningTeddy'
import { teddyPlayTrials } from './earlyLearningTeddyPlay'
import { woodlandStage } from './earlyLearningWoodland'
import { workshopStage, workshopTrials } from './earlyLearningWorkshop'
import { pairsStage } from './earlyLearningPairs'
import { emojiName } from './findit'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const trials = { patternTrain, ...discoveryTrials, ...moreTrials, ...pondTrials, ...workshopTrials, ...teddyPlayTrials }
export const trialFor = (game: EarlyLearningGame, turn: number): LearningTrial => trials[game](turn, turn)

const Round = S.Struct({
  round: S.Int,
  turn: S.Int,
  game: EarlyLearningGame,
  step: S.Int,
  preview: S.Boolean,
  wrong: S.NullOr(S.String),
  history: S.Array(S.String),
  wins: S.Record(S.String, S.Int),
  playScenes: S.Record(S.String, S.Array(S.String)),
})
type Round = typeof Round.Type
export const Model = S.Record(EarlyLearningRoom, Round)
export type Model = typeof Model.Type

const start = (game: EarlyLearningGame, round: number, wins: Round['wins'], playScenes: Round['playScenes']): Round => {
  const turn = wins[game] ?? 0
  return {
    game, round, turn, step: 0, preview: Boolean(trialFor(game, turn).preview), wrong: null,
    history: playScenes[game] ?? [], wins, playScenes,
  }
}

export const init = (): Model => Object.fromEntries(EarlyLearningRoom.literals.map(room => [room,
  start(earlyLearningRooms[room].games[0], 0, {}, {}),
])) as Model

export const interrupt = (model: Model, room: EarlyLearningRoom): Model => ({
  ...model, [room]: { ...model[room], round: model[room].round + 1 },
})

const roundPayload = { room: EarlyLearningRoom, round: S.Int }
export const Picked = m('EarlyLearningPicked', { ...roundPayload, step: S.Int, choice: S.String })
export const Ready = m('EarlyLearningReady', roundPayload)
export const Next = m('EarlyLearningNext', roundPayload)
export const Prompted = m('EarlyLearningPrompted', roundPayload)
export const Switched = m('EarlyLearningSwitched', { ...roundPayload, game: EarlyLearningGame })
export const SoundPlayed = m('EarlyLearningSoundPlayed')
export const Message = S.Union([Picked, Ready, Next, Prompted, Switched, SoundPlayed])
export type Message = typeof Message.Type

const say = (name: string, text: string, language: string, speech: SpeechOptions): Command.Command<Message> => ({
  name,
  effect: Effect.sync(() => speakNow(text, { ...speech, lang: language })).pipe(
    Effect.as(SoundPlayed()),
    Effect.catchCause(() => Effect.succeed(SoundPlayed())),
  ),
})

const promptFor = (trial: LearningTrial, preview: boolean, language: string): string =>
  t(preview ? trial.preview?.prompt ?? trial.prompt : trial.prompt, language)

const isComplete = (current: Round, trial: LearningTrial): boolean =>
  trial.freePlay ? trial.achieved?.(current.history) ?? false : current.step === trial.answer.length

const celebrate: Command.Command<Message> = {
  name: 'EarlyLearningCelebrate',
  effect: chime(SoundPlayed()).effect.pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
}

export const update = (model: Model, message: Message, language: string, muted: boolean, speech: SpeechOptions):
  readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (message._tag === 'EarlyLearningSoundPlayed') return [model, []]
  const { room, round } = message
  const current = model[room]
  if (!current || round !== current.round) return [model, []]
  const trial = trialFor(current.game, current.turn)
  const complete = isComplete(current, trial)
  const sayPrompt = (next: Round): ReadonlyArray<Command.Command<Message>> => muted ? [] : [
    say('EarlyLearningSpeakPrompt', promptFor(trialFor(next.game, next.turn), next.preview, language), language, speech),
  ]
  const enter = (game: EarlyLearningGame): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
    const wins = complete ? { ...current.wins, [current.game]: current.turn + 1 } : current.wins
    const playScenes = trial.freePlay && !trial.achieved
      ? { ...current.playScenes, [current.game]: current.history } : current.playScenes
    const next = start(game, round + 1, wins, playScenes)
    return [{ ...model, [room]: next }, sayPrompt(next)]
  }
  const variants: readonly EarlyLearningGame[] = earlyLearningRooms[room].games
  return M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      EarlyLearningPicked: ({ choice, step }) => {
        if (current.preview || complete || !Number.isSafeInteger(step) || step < 0 || step > current.step ||
          (!trial.unordered && step !== current.step) || !trial.choices.some(option => option.id === choice)) return [model, []]
        if (trial.freePlay) {
          const history = trial.freePlay(current.history, choice)
          if (history === current.history) return [model, []]
          return [{ ...model, [room]: { ...current, history, step: current.step + 1 } },
            !muted && trial.achieved?.(history) ? [celebrate] : []]
        }
        const quota = trial.unordered === 'any' ? 1 : trial.answer.filter(answer => answer === choice).length
        if (trial.unordered && quota > 0 && current.history.filter(answer => answer === choice).length >= quota) return [model, []]
        const correct = trial.unordered ? quota > 0 : choice === trial.answer[current.step]
        if (!correct) {
          return current.wrong === choice ? [model, []] : [{ ...model, [room]: { ...current, wrong: choice } }, []]
        }
        const count = trial.spokenCounts?.[current.step]
        const nextStep = current.step + 1
        const commands: Array<Command.Command<Message>> = []
        if (!muted && count !== undefined) commands.push(say('EarlyLearningSpeakCount',
          new Intl.NumberFormat(normalizeLanguage(language)).format(count), language, speech))
        if (!muted && nextStep === trial.answer.length) commands.push(celebrate)
        return [{ ...model, [room]: { ...current, step: nextStep, history: [...current.history, choice], wrong: null } }, commands]
      },
      EarlyLearningReady: () => {
        if (!current.preview || !trial.preview) return [model, []]
        const next = { ...current, preview: false }
        return [{ ...model, [room]: next }, sayPrompt(next)]
      },
      EarlyLearningNext: () => {
        if (!complete) return [model, []]
        return enter(variants[(variants.indexOf(current.game) + 1) % variants.length]!)
      },
      EarlyLearningPrompted: () => [model, complete ? [] : sayPrompt(current)],
      EarlyLearningSwitched: ({ game }) => (!complete && game === current.game) || !variants.includes(game)
        ? [model, []] : enter(game),
    }),
  )
}

const stages = {
  pond: pondStage,
  workshop: workshopStage,
  woodland: woodlandStage,
  teddy: teddyStage,
  studio: woodlandStage,
  pairs: pairsStage,
} as const

export const view = (model: Model, room: EarlyLearningRoom, language: string, muted: boolean, paused = false) => {
  const h = html<Message>()
  const current = model[room]
  const { game, round, turn, step, preview, wrong, history } = current
  const trial = trialFor(game, turn)
  const won = isComplete(current, trial)
  const previewDuration = trial.preview?.durationMs
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  const label = (picture: LearningPicture): string => {
    if (picture.style === 'frame' && picture.filled !== undefined) {
      return tf('earlyLearningFilled', language, number.format(picture.filled), number.format(picture.count ?? 1))
    }
    const name = picture.label ? t(picture.label, language) : typeof picture.symbol === 'number'
      ? number.format(picture.symbol) : emojiName(picture.symbol, normalizeLanguage(language))
    return picture.count && picture.count > 1 ? tf('earlyLearningPictureCount', language, number.format(picture.count), name) : name
  }
  const roomInfo = earlyLearningRooms[room]
  const payload = { round, room }
  const props: EarlyLearningStageProps = {
    game, round: turn, step, preview, won, wrong, trial, language, muted, paused, history, label,
    pick: (choice, currentStep = step) => Picked({ ...payload, step: currentStep, choice }), ready: Ready(payload),
  }
  return h.div([h.Class('page early-learning-page'), h.Key(room), h.Attribute('data-early-room', room)], [
    h.div([h.Class('early-learning-room')], [
      h.header([h.Class('early-learning-header')], [
        h.h1([], [t(roomInfo.title, language)]),
        ...(!muted ? [h.button([
          h.Class('early-learning-hear'), h.Type('button'), h.AriaLabel(t('earlyLearningHear', language)),
          h.OnClick(Prompted(payload)), h.Disabled(won),
        ], [h.svg([h.ViewBox('0 0 24 24'), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2'),
          h.StrokeLinecap('round'), h.StrokeLinejoin('round'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
          h.path([h.D('M3 10h4l5-4v12l-5-4H3zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12')], []),
        ])])] : []),
      ]),
      h.p([h.Class('early-learning-accessible'), h.Id('early-learning-instruction')], [promptFor(trial, preview, language)]),
      h.div([
        h.Class('early-learning-stage'), h.Key(`${room}-${round}`), h.Dir('ltr'), h.Role('group'),
        h.AriaDescribedBy('early-learning-instruction'), h.AriaLabel(t(earlyLearningCatalogue[game].title, language)),
        h.Attribute('data-early-activity', game), h.Attribute('data-early-round', String(turn)),
        h.Attribute('data-early-playing', String(!preview && !won && !paused)), h.Attribute('data-early-step', String(step)),
        h.OnMount({ name: 'earlyLearningDrag', f: learningDrag((choice, currentStep) => Picked({ ...payload, step: currentStep, choice })) }),
      ], [
        stages[room](props),
        ...(preview && !paused && previewDuration !== undefined ? [h.span([
          h.Hidden(true), h.Key('peek-timer'), h.OnMount({ name: 'earlyLearningHidePreview', f: () => Stream.fromEffect(
            Effect.sleep(previewDuration).pipe(Effect.as(Ready(payload))),
          ) }),
        ], [])] : []),
        ...(won ? [h.div([
          h.Class('early-learning-cheer'), h.Key(paused ? 'paused' : 'celebrate'), h.AriaHidden(true),
          ...(!paused ? [h.OnMount({ name: 'earlyLearningNextActivity', f: () => Stream.fromEffect(
            Effect.sleep(trial.celebrationMs ?? 1650).pipe(Effect.as(Next(payload))),
          ) })] : []),
        ], ['✧', '✓', '✧'].map(star => h.span([], [star])))] : []),
      ]),
      h.div([h.Class('early-learning-activities'), h.Role('group'), h.AriaLabel(t('earlyRoomActivities', language))],
        roomInfo.games.map(variant => h.button([
          h.Class('early-learning-activity'), h.Key(variant), h.Type('button'),
          h.AriaLabel(t(earlyLearningCatalogue[variant].title, language)), h.AriaPressed(String(variant === game)),
          h.Attribute('data-multitouch-revision', `${room}-${round}`), h.OnClick(Switched({ ...payload, game: variant })),
        ], [h.span([h.AriaHidden(true)], [earlyLearningCatalogue[variant].emoji])]))),
      h.p([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')], [
        won ? t('earlyLearningSuccess', language) : wrong ? t('earlyLearningTryAgain', language) :
          !trial.freePlay && trial.answer.length > 1 && step > 0 ? tf('earlyLearningProgress', language, number.format(step), number.format(trial.answer.length)) : '',
      ]),
    ]),
  ])
}
