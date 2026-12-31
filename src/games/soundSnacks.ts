import { Effect, Match as M, Schema as S } from 'effect'
import { type Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { t, tf, type Language } from '../i18n'
import type { SpeechOptions } from '../speech'
import sceneStyle from '../styles/soundSnacks.css?url'
import { soundOut, stopPhonicsAudio } from './phonicsAudio'
import { Meal, Mode, type Word, deal, firstMeal, focusParts, matches, servings } from './soundSnacksDomain'
import { picture, positionIcon, puppetArt } from './soundSnacksArt'
import { toyDrag } from './toyDrag'
import { afterParty, guide, hop, sparkle, toyIcon } from './toyStage'

const Pick = { puppet: S.Boolean, index: S.Int }
const Pair = { puppet: S.Int, snack: S.Int }
export const Model = S.Struct({
  meal: Meal, eaten: S.Array(S.Int), choice: S.NullOr(S.Struct(Pick)), last: S.NullOr(S.Struct({ ...Pair, ok: S.Boolean })),
  round: S.Int, revision: S.Int, mistakes: S.Int, streak: S.Int, listen: S.Boolean, audio: S.Int,
})
export type Model = typeof Model.Type
export const init: Model = {
  meal: firstMeal, eaten: [], choice: null, last: null, round: 0, revision: 0,
  mistakes: 0, streak: 1, listen: false, audio: 0,
}

const version = { revision: S.Int }
export const Picked = m('SoundSnacksPicked', { ...version, ...Pick })
export const Fed = m('SoundSnacksFed', { ...version, ...Pair, tongue: S.Boolean })
export const Changed = m('SoundSnacksChanged', { ...version, mode: Mode })
export const Listen = m('SoundSnacksListen', version)
export const Shuffle = m('SoundSnacksShuffle', version)
export const Served = m('SoundSnacksServed', { ...version, sample: S.Number })
export const Heard = m('SoundSnacksHeard', { token: S.Int })
export const Message = S.Union([Picked, Fed, Changed, Listen, Shuffle, Served, Heard])
export type Message = typeof Message.Type
type Result = readonly [Model, ReadonlyArray<Command.Command<Message>>]

const complete = (model: Model) => model.eaten.length === model.meal.snacks.length
const celebrating = (model: Model, muted: boolean) => complete(model) && (muted || !model.last)
const full = (model: Model, index: number) => servings(model.meal, index).every(i => model.eaten.includes(i))
const tray = (model: Model, mode: Mode, sample: number, streak: number): Model => ({
  ...init, meal: deal(mode, streak, sample, model.meal), streak, listen: model.listen,
  audio: model.audio + 1, revision: model.revision + 1, round: model.round + 1,
})

const nextTray = (model: Model, sample: number) =>
  tray(model, model.meal.mode, sample, model.mistakes > 1 ? 0 : model.mistakes ? 1 : Math.min(3, model.streak + 1))

export const interrupt = (model: Model): Model => complete(model) ? nextTray(model, .51)
  : { ...model, choice: null, last: null, revision: model.revision + 1, audio: model.audio + 1 }

const at = (token: number) => '.sound-snacks[data-phonics-audio="' + token + '"]'
// Reduced motion shortens the visual celebration. The last rhyme can
// take longer, especially with slower speech or a cold audio cache.
const celebrate = (model: Model, echo: Effect.Effect<unknown>): Command.Command<Message> => ({
  name: 'SoundSnacksNewTray',
  effect: Effect.all([afterParty(at(model.audio), 1650), echo], { concurrency: 'unbounded' }).pipe(
    Effect.map(() => Served({ revision: model.revision, sample: Math.random() })),
    Effect.catchCause(() => Effect.succeed(Served({ revision: model.revision, sample: .5 }))),
  ),
})

export const update = (
  model: Model, message: Message, _language: Language, muted: boolean, speech: SpeechOptions,
): Result => {
  const idle: Result = [model, []]
  if ('revision' in message && message.revision !== model.revision) return idle
  if (complete(model) && message._tag !== (celebrating(model, muted) ? 'SoundSnacksServed' : 'SoundSnacksHeard')) return idle
  const { meal, choice, eaten } = model
  const revision = model.revision + 1
  const token = model.audio + 1
  const fresh = { ...model, revision, audio: token, choice: null, last: null }
  const play = (next: Model, word: Word, animate: boolean, reply = false): Result => {
    const sounds = reply ? [] : focusParts(meal.mode, word).sounds
    const heard = Heard({ token })
    const echo = animate || !muted ? Render.afterCommit.pipe(
      Effect.andThen(Effect.promise(async () => {
        const root = globalThis.document?.querySelector<HTMLElement>(at(token))
        if (!root) return
        if (animate && next.last) {
          const source = root.querySelector('[data-cookie="' + next.last.snack + '"] .snack-picture')
          const bite = root.querySelector<HTMLElement>('.snack-bite')
          if (source && bite) hop(source, bite)
        }
        if (!muted) await soundOut(root, token, { text: word, sounds, recording: 'sound-snacks/' + word }, reply ? 'word' : 'blend', false, speech)
      })),
      Effect.timeout('6 seconds'),
      Effect.as(heard),
      Effect.catchCause(() => Effect.succeed(heard)),
    ) : undefined
    if (celebrating(next, muted)) return [next, [celebrate(next, echo ?? Effect.void)]]
    const name = reply ? 'SoundSnacksPair' : 'SoundSnacksEcho'
    return [next, echo ? [{ name, args: { word, sounds, animate }, effect: echo }] : []]
  }

  const feed = (puppet: number, snack: number, animate: boolean): Result => {
    const word = meal.snacks[snack]
    if (!Number.isInteger(puppet) || !Number.isInteger(snack) || !meal.puppets[puppet] ||
      !word || eaten.includes(snack) || full(model, puppet)) return idle
    const ok = matches(meal, snack, puppet)
    return play({
      ...fresh, last: { puppet, snack, ok }, eaten: ok ? [...eaten, snack] : eaten,
      mistakes: model.mistakes + Number(!ok),
    }, word, ok && animate)
  }
  return M.value(message).pipe(
    M.withReturnType<Result>(),
    M.tagsExhaustive({
      SoundSnacksPicked: ({ puppet, index }) => {
        const word = puppet ? meal.puppets[index] : meal.snacks[index]
        if (typeof puppet !== 'boolean' || !Number.isInteger(index) || !word ||
          (puppet ? full(model, index) : eaten.includes(index))) return idle
        if (choice && choice.puppet !== puppet) {
          return puppet ? feed(index, choice.index, true) : feed(choice.index, index, true)
        }
        if (puppet && model.last && !model.last.ok) return feed(index, model.last.snack, true)
        return play({ ...fresh, choice: choice?.index === index ? null : { puppet, index } }, word, false)
      },
      SoundSnacksFed: ({ puppet, snack, tongue }) => typeof tongue === 'boolean' ? feed(puppet, snack, tongue) : idle,
      SoundSnacksListen: () => muted ? idle : [{ ...fresh, listen: !model.listen }, []],
      SoundSnacksChanged: ({ mode }) => !Mode.literals.includes(mode) || mode === meal.mode ? idle
        : [tray(model, mode, (revision * .61803398875) % 1, 0), []],
      SoundSnacksShuffle: () => [tray(model, meal.mode, (revision * .61803398875) % 1, model.streak), []],
      SoundSnacksServed: ({ sample }) => complete(model) && Number.isFinite(sample) && sample >= 0 && sample < 1
        ? [nextTray(model, sample), []] : idle,
      SoundSnacksHeard: message => {
        if (muted || message.token !== model.audio || !model.last?.ok) return idle
        // On a match the puppet echoes its own word ("mmm, milk, moon").
        // Its picture changes with the sound, keeping the drag revision intact.
        return play({ ...model, audio: token, last: null }, meal.puppets[model.last.puppet]!, false, true)
      },
    }),
  )
}

const mount = toyDrag<Message>(({ piece, from, target, revision }) => from === 0
  ? Fed({ revision, puppet: piece, snack: target, tongue: true })
  : Fed({ revision, puppet: target, snack: piece, tongue: false }), stopPhonicsAudio)

const modeButtons = { first: 'snacksFirst', last: 'snacksLast', rhyme: 'snacksRhyme' } as const
const modes = ['first', 'rhyme', 'last'] as const

export const view = (model: Model, language: Language, muted: boolean) => {
  const h = html<Message>()
  const { meal, eaten, round, revision, audio, choice, last } = model
  const { mode } = meal
  const won = complete(model)
  const listen = model.listen && !muted
  const button = [h.Type('button'), h.Attribute('data-multitouch-revision', String(revision))]
  const modeKey = (id: Mode) => t(modeButtons[id], language)
  const control = (id: Mode) => h.button([
    ...button, h.AriaLabel(modeKey(id)), h.AriaPressed(String(id === mode)), h.Disabled(won),
    h.OnClick(Changed({ revision, mode: id })),
  ], [positionIcon(h, id)])
  const controls = h.div([h.Class('toy-tools')], [
    h.button([...button, h.AriaLabel(t('snacksListen', language)), h.AriaPressed(String(listen)),
      h.Disabled(won || muted), h.OnClick(Listen({ revision }))], [toyIcon(h, 'ear')]),
    h.div([h.Role('group'), h.AriaLabel(t('soundSnacksTitle', language))], modes.map(control)),
    h.button([...button, h.Disabled(won), h.AriaLabel(t('snacksShuffle', language)), h.OnClick(Shuffle({ revision }))], [toyIcon(h, 'shuffle')]),
  ])

  const letters = (word: Word, focus: boolean) => {
    const { before, highlight, after, sounds } = focusParts(mode, word)
    return h.span([h.Attribute('lang', 'en'), h.Class('snack-word'), h.AriaHidden(true),
      h.Style({ '--letters': String(word.length) }),
      ...(listen ? [h.Attribute('data-listen', '')] : [])], [
      before, h.span([h.Class('snack-focus')], [
        highlight,
        // A rhyme stays lit for its entire sequence, including x (/k/ + /s/).
        ...(focus ? sounds.map(() => h.span([h.Attribute('data-swap-cell', '')], [])) : []),
      ]), after,
    ])
  }
  const item = (index: number, puppet: boolean, disabled: boolean) => [
    ...button, h.Disabled(disabled || won), h.Attribute('data-piece', String(index)),
    h.Attribute('data-port', String(index)), h.Attribute('data-place', puppet ? '0' : '1'),
    h.AriaPressed(String(choice?.puppet === puppet && choice.index === index)),
    h.OnClick(Picked({ revision, index, puppet })),
  ]
  const puppet = (word: Word, index: number) => {
    const stuffed = full(model, index)
    const feedback = last?.puppet === index ? last : null
    const hit = feedback?.ok === true
    const miss = feedback?.ok === false
    const selected = choice?.puppet === true && choice.index === index
    const say = hit && !muted ? meal.snacks[feedback.snack]! : word
    const clue = last && !last.ok && matches(meal, last.snack, index)
    return h.button([
      ...item(index, true, stuffed), h.Key(String(index)), h.Class('snack-puppet'),
      h.AriaLabel(tf('snacksPuppet', language, word)),
      ...(revision === 0 && index === 1 ? [h.Attribute('data-example-target', '')] : []),
      ...(stuffed ? [h.Attribute('data-full', '')] : []),
      ...(clue ? [h.Attribute('data-help', '')] : []),
    ], [
      h.span([h.Class('snack-thought')], [picture(h, say), letters(say, selected || hit)]),
      h.span([h.Class('snack-actor'),
        ...(hit || miss ? [h.Attribute('data-reaction', hit ? 'yum' : 'oops')] : [])], [
        puppetArt(h, index, round, servings(meal, index).map(i => eaten.includes(i)), miss),
        h.span([h.Class('snack-lip'), h.AriaHidden(true)], [h.span([h.Attribute('data-tongue', '')], [])]),
        hit ? h.span([h.Class('snack-bite'), h.Key(String(revision)), h.AriaHidden(true)], [picture(h, meal.snacks[feedback.snack]!)]) : null,
      ]),
    ])
  }
  const snack = (word: Word, index: number) => {
    const missing = eaten.includes(index)
    const miss = last?.snack === index && !last.ok
    const focused = miss || choice?.puppet === false && choice.index === index
    return h.div([h.Class('snack-place'), h.Key(String(index))], [
      h.button([
        ...item(index, false, missing), h.Class('snack-cookie'), h.Attribute('data-cookie', String(index)),
        ...(revision === 0 && index === 0 ? [h.Attribute('data-example', '')] : []),
        h.AriaLabel(tf('snacksPiece', language, word)), ...(missing ? [h.AriaHidden(true)] : []),
        ...(miss ? [h.Attribute('data-returned', '')] : []),
      ], [picture(h, word), letters(word, focused)]),
    ])
  }
  const status = won ? t('snacksDone', language) : last
    ? tf('snacksPair', language, meal.puppets[last.puppet]!, meal.snacks[last.snack]!, last.ok)
    : choice ? (choice.puppet ? meal.puppets : meal.snacks)[choice.index]! : modeKey(mode)
  return h.main([
    h.Class('toy-stage sound-snacks'), h.AriaLabel(t('soundSnacksTitle', language)), h.Attribute('dir', 'ltr'),
    h.Attribute('data-play-token', String(revision)), h.Attribute('data-phonics-audio', String(audio)),
    h.Attribute('aria-busy', String(won)), h.OnMount({ name: 'soundSnacksDrag', f: mount }),
    h.Style({ '--cast': String(meal.puppets.length), '--snacks': String(meal.snacks.length) }),
  ], [
    h.link([h.Rel('stylesheet'), h.Href(sceneStyle)]),
    controls,
    h.div([h.Class('snack-cast'), h.Key('puppets' + round), h.Attribute('data-cast', String(meal.puppets.length))],
      meal.puppets.map(puppet)),
    h.div([h.Class('snack-tray'), h.Key('tray' + round), h.Role('group'), h.AriaLabel(t('snacksTray', language)),
      h.Attribute('data-count', String(meal.snacks.length))], meal.snacks.map(snack)),
    celebrating(model, muted) ? sparkle(h, revision) : revision === 0 ? guide(h) : null,
    h.div([h.Class('toy-status'), h.Role('status'), h.Attribute('aria-live', 'polite')], [status]),
  ])
}
