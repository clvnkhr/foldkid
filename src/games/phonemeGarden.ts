import { Effect, Match as M, Schema as S, Stream } from 'effect'
import { type Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { t, tf, type Language } from '../i18n'
import type { SpeechOptions } from '../speech'
import { gardens, type Flower } from './phonemeGardenCatalogue'
import { bloom, bee, icon } from './phonemeGardenArt'
import { soundOut, stopPhonicsAudio, type Listen } from './phonicsAudio'

export const Model = S.Struct({
  page: S.Int, slot: S.Int, example: S.Int, find: S.Boolean, found: S.Array(S.Int),
  phase: S.Literals(['ready', 'choosing', 'won']), miss: S.Int,
  revision: S.Int, audio: S.Int,
})
export type Model = typeof Model.Type
export const init = (): Model => ({
  page: 0, slot: 0, example: 0, find: false, found: [], phase: 'ready', miss: -1,
  revision: 0, audio: 0,
})

const version = { revision: S.Int }
export const Picked = m('PhonemeGardenPicked', { ...version, slot: S.Int })
export const ListenTo = m('PhonemeGardenListen', { ...version, word: S.Boolean })
export const Example = m('PhonemeGardenExample', version)
export const Mode = m('PhonemeGardenMode', { ...version, find: S.Boolean })
export const Page = m('PhonemeGardenPage', { ...version, direction: S.Literals([-1, 1]) })
export const Next = m('PhonemeGardenNext', { ...version, sample: S.Number })
export const SoundPlayed = m('PhonemeGardenSoundPlayed', { token: S.Int })
export const Message = S.Union([Picked, ListenTo, Example, Mode, Page, Next, SoundPlayed])
export type Message = typeof Message.Type
type Result = readonly [Model, ReadonlyArray<Command.Command<Message>>]

const current = (model: Model) => gardens[model.page]![model.slot]!
const exampleFor = (model: Model) => current(model).examples[model.example]!
const roll = (revision: number, celebrate: boolean): Command.Command<Message> => ({
  name: 'PhonemeGardenChoose',
  effect: (celebrate ? Effect.sleep('1800 millis') : Effect.void).pipe(
    Effect.map(() => Next({ revision, sample: Math.random() })),
    Effect.catchCause(() => Effect.succeed(Next({ revision, sample: 0 }))),
  ),
})

// Draw from the remaining flowers so all six sounds get a turn.
const choose = (model: Model, sample: number): Model => {
  const complete = model.found.length === gardens[model.page]!.length
  const page = complete ? (model.page + 1) % gardens.length : model.page
  const found = complete ? [] : model.found
  const slots = gardens[page]!.map((_, index) => index).filter(slot => !found.includes(slot))
  const index = sample * slots.length
  const slot = slots[Math.floor(index)]!
  const example = Math.floor((index % 1) * gardens[page]![slot]!.examples.length)
  return { ...model, page, slot, example, found, miss: -1, phase: 'ready', revision: model.revision + 1 }
}

export const interrupt = (model: Model): Model => ({
  ...(model.phase === 'ready' ? model : choose(model, .5)),
  revision: model.revision + 1, audio: model.audio + 1,
})

export const update = (
  model: Model, message: Message, _language: Language, muted: boolean, speech: SpeechOptions,
): Result => {
  const idle: Result = [model, []]
  if ('revision' in message && message.revision !== model.revision) return idle
  const revision = model.revision + 1
  const token = model.audio + 1
  const ready = model.phase === 'ready'
  const play = (next: Model, listen: Listen, flower = current(next)): Result => {
    const commands: Command.Command<Message>[] = []
    if (!muted) {
      const done = SoundPlayed({ token })
      const cue = { sounds: [flower.phone], text: listen === 0 ? '' : exampleFor(next).word }
      commands.push({
        name: 'PhonemeGardenPlay', args: { sound: flower.phone, word: cue.text, listen },
        effect: Render.afterCommit.pipe(
          Effect.andThen(Effect.promise(async () => {
            const root = globalThis.document?.querySelector<HTMLElement>(`.phoneme-game[data-phonics-audio="${token}"]`)
            if (root) await soundOut(root, token, cue, listen, false, speech)
          })),
          Effect.as(done),
          Effect.catchCause(() => Effect.succeed(done)),
        ),
      })
    }
    if (next.phase === 'won') commands.push(roll(next.revision, true))
    return [{ ...next, audio: token }, commands]
  }
  const open = (page: number, find: boolean): Result => {
    const next = { ...init(), revision, page, find, audio: token }
    return find ? [{ ...next, phase: 'choosing' }, [roll(revision, false)]] : [next, []]
  }
  return M.value(message).pipe(
    M.withReturnType<Result>(),
    M.tagsExhaustive({
      PhonemeGardenPicked: ({ slot }) => {
        const flower = gardens[model.page]![slot]
        if (!ready || !Number.isInteger(slot) || !flower || model.found.includes(slot)) return idle
        if (!model.find) return play({ ...model, slot, example: slot === model.slot ? model.example : 0, revision }, 0)
        if (slot !== model.slot) return play({ ...model, miss: slot, revision }, 0, flower)
        return play({ ...model, found: [...model.found, slot], miss: -1, phase: 'won', revision }, 'blend')
      },
      PhonemeGardenExample: () => !ready || model.find ? idle : play({
        ...model, revision, example: (model.example + 1) % current(model).examples.length,
      }, 'word'),
      PhonemeGardenListen: ({ word }) => ready && typeof word === 'boolean' ? play(model, word ? 'word' : 0) : idle,
      PhonemeGardenMode: ({ find }) => typeof find === 'boolean' && model.find !== find ? open(model.page, find) : idle,
      PhonemeGardenPage: ({ direction }) => direction === 1 || direction === -1
        ? open((model.page + direction + gardens.length) % gardens.length, model.find) : idle,
      PhonemeGardenNext: ({ sample }) => model.find && !ready && sample >= 0 && sample < 1
        ? play(choose(model, sample), 0) : idle,
      PhonemeGardenSoundPlayed: () => idle,
    }),
  )
}

const mount = (element: Element) => Stream.callback<never>(() =>
  Effect.acquireRelease(Effect.void, () => Effect.sync(() => stopPhonicsAudio(element))).pipe(Effect.andThen(Effect.never)))

const soundLabel = (flower: Flower, language: Language) => flower.id === 'voiced-th' ? t('gardenVoiced', language)
  : flower.id === 'th' ? t('gardenUnvoiced', language) : tf('soundSwapListen', language, flower.label)

export const view = (model: Model, language: Language) => {
  const h = html<Message>()
  const { page, slot, revision, find, phase, miss, found } = model
  const flower = current(model)
  const { word, picture, offset } = exampleFor(model)
  const won = phase === 'won'
  const hidden = find && !won
  const busy = phase !== 'ready'
  const number = new Intl.NumberFormat(language)
  const counter = tf('gardenPage', language, number.format(page + 1), number.format(gardens.length))
  const button = [h.Type('button'), h.Attribute('data-multitouch-revision', String(revision))]
  const mode = (challenge: boolean) => h.button([
    ...button, h.AriaLabel(t(challenge ? 'gardenFind' : 'gardenExplore', language)), h.AriaPressed(String(challenge === find)),
    h.OnClick(Mode({ revision, find: challenge })),
  ], challenge ? [bee(), h.span([h.AriaHidden(true)], ['?'])] : [bloom(0, true)])
  const header = h.div([h.Class('phoneme-header')], [
    h.h1([], [t('phonemeGardenTitle', language)]),
    h.div([h.Role('group'), h.AriaLabel(t('phonemeGardenTitle', language))], [mode(false), mode(true)]),
  ])

  const sign = h.div([h.Class('phoneme-sign')], [
    h.button([
      ...button, h.Class('phoneme-listen'), h.Disabled(busy),
      h.AriaLabel(hidden ? t('gardenReplay', language) : tf('soundSwapPlay', language, flower.label)),
      h.OnClick(ListenTo({ revision, word: false })),
    ], [icon('sound'), h.span([h.Attribute('lang', 'en')], [hidden ? '?' : flower.label])]),
    h.button([
      ...button, h.Class('phoneme-example'), h.Disabled(busy), h.AriaLabel(tf('soundSwapPlay', language, word)),
      h.OnClick(ListenTo({ revision, word: true })),
    ], [
      h.span([h.Class('phoneme-picture'), h.Key(word), h.AriaHidden(true)], [picture]),
      h.span([h.Attribute('lang', 'en'), h.Class('phoneme-word'), h.Attribute('data-long', String(word.length > 5))], [
        word.slice(0, offset),
        h.strong([h.Attribute('data-missing', String(hidden))], [hidden ? '?' : flower.label]),
        word.slice(offset + flower.label.length),
      ]),
    ]),
    ...find ? [] : [h.button([
      ...button, h.Class('phoneme-cycle'), h.AriaLabel(t('gardenExample', language)), h.OnClick(Example({ revision })),
    ], [icon('cycle')])],
  ])

  const flowers = h.div([h.Class('phoneme-bed'), h.Role('group'), h.AriaLabel(counter), h.Attribute('aria-busy', String(busy))],
    gardens[page]!.map((plant, index) => {
      const selected = !hidden && index === slot
      const matched = found.includes(index)
      const wrong = miss === index
      return h.button([
        ...button, h.Key(plant.id), h.Class('phoneme-flower'),
        h.Disabled(busy || matched), h.AriaLabel(soundLabel(plant, language)),
        h.AriaPressed(String(selected || matched)), h.Attribute('data-missed', String(wrong)),
        h.OnClick(Picked({ revision, slot: index })),
      ], [
        h.span([h.Class('phoneme-plant'), h.Key(String(selected || wrong ? model.audio : 0))], [
          bloom(index),
          h.span([h.Class('phoneme-letter'), h.Attribute('lang', 'en'), h.Attribute('data-length', String(plant.label.length))], [plant.label]),
          ...selected ? [h.span([h.Class('phoneme-bee'), h.AriaHidden(true)], [bee()])] : [],
          ...matched ? [h.span([h.Class('phoneme-tick'), h.AriaHidden(true)], [icon('tick')])] : [],
          ...wrong ? [h.span([h.Class('phoneme-miss'), h.AriaHidden(true)], ['?'])] : [],
          ...selected && won ? [h.span([h.Class('phoneme-sparkle'), h.AriaHidden(true)], ['✨'])] : [],
        ]),
      ])
    }))

  const turn = (direction: -1 | 1) => h.button([
    ...button, h.AriaLabel(t(direction === -1 ? 'gardenPrevious' : 'gardenNext', language)),
    h.OnClick(Page({ revision, direction })),
  ], [icon(direction === -1 ? 'previous' : 'next')])
  const status = won ? tf('gardenMatch', language, word) : miss >= 0 ? t('gardenMiss', language)
    : hidden ? t('gardenFind', language) : word
  return h.div([h.Class('phoneme-page')], [
    h.div([
      h.Class('phoneme-game'), h.Attribute('data-phonics-audio', String(model.audio)),
      h.OnMount({ name: 'phonemeGardenAudio', f: mount }),
    ], [
      header,
      h.div([h.Class('phoneme-field'), h.Attribute('dir', 'ltr')], [sign, flowers]),
      h.div([h.Class('phoneme-pages'), h.Attribute('dir', 'ltr')], [
        turn(-1),
        h.span([h.AriaLabel(counter)], [number.format(page + 1), ' / ', number.format(gardens.length)]),
        turn(1),
      ]),
      h.div([h.Class('phoneme-status'), h.Role('status'), h.Attribute('aria-live', 'polite')], [status]),
    ]),
  ])
}
