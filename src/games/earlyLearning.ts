import { Effect, Match as M, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { chime } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import pond from '../styles/earlyLearningPondRoom.css?url'
import woodland from '../styles/earlyLearningWoodland.css?url'
import teddy from '../styles/earlyLearningTeddyRoom.css?url'
import studio from '../styles/earlyLearningPictureStudio.css?url'
import pairs from '../styles/earlyLearningPairs.css?url'
import { EarlyLearningGame, EarlyLearningRoom, earlyLearningCatalogue, earlyLearningRooms } from './earlyLearningCatalogue'
import { discoveryTrials } from './earlyLearningDiscovery'
import { learningDrag } from './earlyLearningDrag'
import { moreTrials } from './earlyLearningMore'
import { pondStage } from './earlyLearningPond'
import { pondTrials } from './earlyLearningPondDomain'
import { teddyStage } from './earlyLearningTeddy'
import { teddyPlayTrials } from './earlyLearningTeddyPlay'
import { woodlandStage } from './earlyLearningWoodland'
import { studioStage } from './earlyLearningStudio'
import { pairsStage } from './earlyLearningPairs'
import { emojiName } from './findit'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

// Each room owns one stylesheet across all of its activities. Vite includes
// the linked styles in the same offline installation as the shared shell.
const roomStyles = { pond, woodland, teddy, studio, pairs } satisfies Record<EarlyLearningRoom, string>

const trials = { ...discoveryTrials, ...moreTrials, ...pondTrials, ...teddyPlayTrials }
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
export const Switched = m('EarlyLearningSwitched', { ...roundPayload, game: EarlyLearningGame })
export const SoundPlayed = m('EarlyLearningSoundPlayed')
export const Message = S.Union([Picked, Ready, Next, Switched, SoundPlayed])
export type Message = typeof Message.Type

// The shared audio scope protects sounds once they start. A command still
// waiting to run must also check that its own round is on screen.
const roomSound = (
  room: EarlyLearningRoom, round: number, name: 'EarlyLearningSpeakCount' | 'EarlyLearningCelebrate',
  play: () => Effect.Effect<unknown>,
): Command.Command<Message> => ({
  name,
  effect: Effect.gen(function* () {
    yield* Render.afterCommit
    if (globalThis.document?.querySelector(`[data-early-feedback="${room}-${round}"]`)) yield* play()
    return SoundPlayed()
  }).pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
})

const promptFor = (trial: LearningTrial, preview: boolean, language: string): string =>
  t(preview ? trial.preview?.prompt ?? trial.prompt : trial.prompt, language)

const isComplete = (current: Round, trial: LearningTrial): boolean =>
  trial.freePlay ? trial.achieved?.(current.history) ?? false : current.step === trial.answer.length

export const update = (model: Model, message: Message, language: string, muted: boolean, speech: SpeechOptions):
  readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (message._tag === 'EarlyLearningSoundPlayed') return [model, []]
  const { room, round } = message
  const current = model[room]
  if (!current || round !== current.round) return [model, []]
  const trial = trialFor(current.game, current.turn)
  const complete = isComplete(current, trial)
  const markWrong = (choice: string): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
    current.wrong === choice ? [model, []] : [{ ...model, [room]: { ...current, wrong: choice } }, []]
  const feedback = (count: number | undefined, won: boolean): ReadonlyArray<Command.Command<Message>> => {
    if (muted) return []
    const commands: Array<Command.Command<Message>> = []
    if (count !== undefined) {
      const text = new Intl.NumberFormat(normalizeLanguage(language)).format(count)
      commands.push(roomSound(room, round, 'EarlyLearningSpeakCount', () =>
        Effect.sync(() => speakNow(text, { ...speech, lang: language }))))
    }
    if (won) commands.push(roomSound(room, round, 'EarlyLearningCelebrate', () => chime(SoundPlayed()).effect))
    return commands
  }
  const enter = (game: EarlyLearningGame): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
    const wins = complete ? { ...current.wins, [current.game]: current.turn + 1 } : current.wins
    const keepScene = trial.remember || (trial.freePlay && !trial.achieved)
    const playScenes = keepScene
      ? { ...current.playScenes, [current.game]: complete ? [] : current.history } : current.playScenes
    const next = start(game, round + 1, wins, playScenes)
    return [{ ...model, [room]: next }, []]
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
          if (history === current.history) return trial.rejected?.(history, choice) ? markWrong(choice) : [model, []]
          const commands = feedback(trial.spokenCount?.(history), trial.achieved?.(history) ?? false)
          return [{ ...model, [room]: { ...current, history, step: current.step + 1, wrong: null } }, commands]
        }
        const quota = trial.unordered === 'any' ? 1 : trial.answer.filter(answer => answer === choice).length
        if (trial.unordered && quota > 0 && current.history.filter(answer => answer === choice).length >= quota) return [model, []]
        const correct = trial.unordered ? quota > 0 : choice === trial.answer[current.step]
        if (!correct) return markWrong(choice)
        const nextStep = current.step + 1
        const commands = feedback(trial.spokenCounts?.[current.step], nextStep === trial.answer.length)
        return [{ ...model, [room]: { ...current, step: nextStep, history: [...current.history, choice], wrong: null } }, commands]
      },
      EarlyLearningReady: () => {
        if (!current.preview || !trial.preview) return [model, []]
        return [{ ...model, [room]: { ...current, preview: false } }, []]
      },
      EarlyLearningNext: () => complete ? enter(current.game) : [model, []],
      EarlyLearningSwitched: ({ game }) => (!complete && game === current.game) || !variants.includes(game)
        ? [model, []] : enter(game),
    }),
  )
}

const stages = {
  pond: pondStage,
  woodland: woodlandStage,
  teddy: teddyStage,
  studio: studioStage,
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
    h.link([h.Rel('stylesheet'), h.Href(roomStyles[room])]),
    h.div([h.Class('early-learning-room')], [
      h.header([h.Class('early-learning-header')], [
        h.h1([], [t(earlyLearningCatalogue[game].title, language)]),
      ]),
      h.p([h.Class('early-learning-accessible'), h.Id('early-learning-instruction')], [promptFor(trial, preview, language)]),
      h.div([
        h.Class('early-learning-stage'), h.Key(`${room}-${round}`), h.Dir('ltr'), h.Role('group'),
        ...(!paused && !muted ? [h.Attribute('data-early-feedback', `${room}-${round}`)] : []),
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
          h.Class('early-learning-cheer'), h.Key('celebrate'), h.AriaHidden(true),
        ], ['✧', '✓', '✧'].map(star => h.span([], [star])))] : []),
      ]),
      ...(won ? [h.button([
        h.Class('early-learning-replay'), h.Type('button'), h.OnClick(Next(payload)),
        h.AriaLabel(t('patternPlayAgain', language)),
      ], [h.span([h.AriaHidden(true)], ['★ ↻'])])] : []),
      h.div([h.Class('early-learning-activities'), h.Role('group'), h.AriaLabel(t('earlyRoomActivities', language))],
        roomInfo.games.map(variant => h.button([
          h.Class('early-learning-activity'), h.Key(variant), h.Type('button'),
          h.AriaLabel(t(earlyLearningCatalogue[variant].title, language)), h.AriaPressed(String(variant === game)),
          h.Title(t(earlyLearningCatalogue[variant].title, language)),
          h.Attribute('data-multitouch-revision', `${room}-${round}`), h.OnClick(Switched({ ...payload, game: variant })),
        ], [h.span([h.AriaHidden(true)], [earlyLearningCatalogue[variant].emoji])]))),
      h.p([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')], [
        won ? t('earlyLearningSuccess', language) : wrong || history.at(-1)?.startsWith('miss:') ? t('earlyLearningTryAgain', language) :
          !trial.freePlay && trial.answer.length > 1 && step > 0 ? tf('earlyLearningProgress', language, number.format(step), number.format(trial.answer.length)) : '',
      ]),
    ]),
  ])
}
