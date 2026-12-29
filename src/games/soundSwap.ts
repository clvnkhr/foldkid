import { Effect, Match as M, Schema as S } from 'effect'
import { type Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'

import { t, tf, type Language } from '../i18n'
import type { SpeechOptions } from '../speech'
import { soundOut, type Listen } from './phonicsAudio'
import { newRoute, route, vocabulary, vowels, wheelAt, wheelWords, wordFor } from './soundSwapDomain'
import { mountReels } from './soundSwapInput'

export const Model = S.Struct({
  current: S.String, path: S.Array(S.String), history: S.Array(S.String), recent: S.Array(S.String),
  stars: S.Int, opening: S.Boolean, hint: S.Boolean, map: S.Literals([0, 3, 4, 5]), selected: S.Int, moved: S.Int,
  revision: S.Int, audio: S.Int,
})
export type Model = typeof Model.Type
export const init: Model = {
  current: 'cot', path: ['dot'], history: [], recent: [], stars: 0, opening: true, hint: false,
  map: 0, selected: -1, moved: -1, revision: 0, audio: 0,
}

const version = { revision: S.Int }
export const Selected = m('SoundSwapSelected', { ...version, slot: S.Int })
export const Swapped = m('SoundSwapSwapped', { ...version, slot: S.Int, text: S.String })
export const Hint = m('SoundSwapHint', version)
export const Undo = m('SoundSwapUndo', version)
export const Heard = m('SoundSwapHeard', { token: S.Int })
export const ListenTo = m('SoundSwapListen', { ...version, part: S.Literals(['blend', 'word', 'goal']) })
export const Advanced = m('SoundSwapAdvanced', { ...version, sample: S.Number })
export const ToggleMap = m('SoundSwapMap', version)
export const Browse = m('SoundSwapBrowse', { ...version, size: S.Literals([3, 4, 5]) })
export const Started = m('SoundSwapStarted', { ...version, text: S.String })
export const Message = S.Union([Selected, Swapped, Hint, Undo, Heard, ListenTo, Advanced, ToggleMap, Browse, Started])
export type Message = typeof Message.Type

type Result = readonly [Model, ReadonlyArray<Command.Command<Message>>]
const starters = { 3: 'cot', 4: 'clock', 5: 'slips' } as const
const sizes = [3, 4, 5] as const
const firstTargets = new Map([['cot', 'dot'], ['clock', 'click'], ['slips', 'clips']])
const goal = (model: Model) => model.path.at(-1) ?? model.current
const nextGoal = (model: Model, sample: number): Model => ({
  ...model, revision: model.revision + 1, selected: -1, hint: false, history: [],
  path: newRoute(model.current, sample, model.stars, model.recent, model.opening),
})
export const interrupt = (model: Model): Model => ({
  ...(model.path.length ? model : nextGoal(model, .5)),
  revision: model.revision + 1, audio: model.audio + 1,
})

const advance = (revision: number): Command.Command<Message> => ({
  name: 'SoundSwapNextGoal',
  effect: Effect.sleep('2 seconds').pipe(
    Effect.map(() => Advanced({ revision, sample: Math.random() })),
    Effect.catchCause(() => Effect.succeed(Advanced({ revision, sample: .5 }))),
  ),
})

export const update = (
  model: Model, message: Message, _language: Language, muted: boolean, speech: SpeechOptions,
): Result => {
  const idle: Result = [model, []]
  if ('revision' in message && message.revision !== model.revision) return idle
  const word = wordFor(model.current)
  const revision = model.revision + 1
  const won = !model.path.length
  const play = (next: Model, part: Listen | 'goal', finished = false): Result => {
    const token = model.audio + 1
    const ack = Heard({ token })
    const command: Command.Command<Message> = {
      name: 'SoundSwapPlay',
      effect: Render.afterCommit.pipe(
        Effect.andThen(Effect.promise(async () => {
          const root = globalThis.document?.querySelector<HTMLElement>(`.swap-machine[data-phonics-audio="${token}"]`)
          if (!root) return
          const text = part === 'goal' ? goal(next) : next.current
          await soundOut(root, token, wordFor(text), part === 'goal' ? 'word' : part, muted, speech)
        })),
        Effect.as(ack),
        Effect.catchCause(() => Effect.succeed(ack)),
      ),
    }
    return [{ ...next, audio: token }, finished ? [command, advance(next.revision)] : [command]]
  }
  const move = (text: string, slot: number, history: readonly string[]): Result => {
    if (won || model.map || !Number.isInteger(slot) || !word.reels[slot]?.includes(text)) return idle
    const path = route(text, goal(model))
    if (!path) return idle
    const complete = path.length === 0
    return play({
      ...model, current: text, revision, moved: slot, selected: -1, hint: false, path, history,
      stars: model.stars + Number(complete), recent: [...model.recent.slice(-11), model.current],
    }, 'blend', complete)
  }
  return M.value(message).pipe(
    M.withReturnType<Result>(),
    M.tagsExhaustive({
      SoundSwapSelected: ({ slot }) => {
        if (won || model.map || !Number.isInteger(slot) || !word.parts[slot]) return idle
        return play({ ...model, revision, selected: word.reels[slot]!.length ? slot : -1 }, slot)
      },
      // A drag or step button selects and changes its own lane atomically.
      SoundSwapSwapped: ({ slot, text }) => move(text, slot, [...model.history.slice(-39), model.current]),
      SoundSwapUndo: () => {
        const last = model.history.at(-1)
        if (!last) return idle
        return move(last, word.reels.findIndex(reel => reel.includes(last)), model.history.slice(0, -1))
      },
      SoundSwapHint: () => {
        if (won || model.map) return idle
        return [{ ...model, revision, hint: true }, []]
      },
      SoundSwapListen: ({ part }) => model.map || !['word', 'blend', 'goal'].includes(part) ? idle : play(model, part),
      SoundSwapHeard: () => idle,
      SoundSwapAdvanced: ({ sample }) => won && sample >= 0 && sample < 1 ? [nextGoal(model, sample), []] : idle,
      SoundSwapMap: () => won ? idle : [{
        ...model, revision, audio: model.audio + 1, map: model.map ? 0 : word.parts.length as 3 | 4 | 5,
        selected: -1, moved: -1, hint: false,
      }, []],
      SoundSwapBrowse: ({ size }) => model.map && sizes.includes(size) && size !== model.map
        ? [{ ...model, map: size, revision }, []] : idle,
      SoundSwapStarted: ({ text }) => {
        const start = wordFor(text)
        if (won || !start) return idle
        const size = sizes.find(n => starters[n] === text)
        if (model.map ? !start.picture || start.parts.length !== model.map : !size || word.parts.length === size) return idle
        const first = firstTargets.get(text)
        const fresh = { ...init, current: text, revision, opening: false, stars: model.stars }
        const path = first ? [first] : newRoute(text, 0, model.stars, model.recent, false)
        return play({ ...fresh, path }, 'word')
      },
    }),
  )
}

const icons = {
  audio: 'M3 9h4l5-4v14l-5-4H3ZM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',
  flag: 'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
  undo: 'M9 5 3 11l6 6m-6-6h12q6 0 6 8',
  hint: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M9 8q0-2 2-2',
  map: 'm2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3Zm7-3v15m6-12v15',
  close: 'M5 5l14 14M19 5 5 19',
  check: 'm4 12 5 5L20 6',
  arrow: 'M3 12h18m-6-6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 1 1 8 0v3',
}

const choices = vocabulary.filter(entry => entry.picture).sort((a, b) => a.text.localeCompare(b.text, 'en'))
const mount = mountReels((revision, slot, text) => Swapped({ revision, slot, text }))

export const view = (model: Model, language: Language) => {
  const h = html<Message>()
  const { current, revision, selected, map, stars } = model
  const word = wordFor(current)
  const size = map || word.parts.length
  const target = goal(model)
  const won = !model.path.length
  const number = new Intl.NumberFormat(language)
  const button = [h.Type('button'), h.Attribute('data-multitouch-revision', String(revision))]
  const icon = (name: keyof typeof icons) => h.svg([
    h.ViewBox('0 0 24 24'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [h.path([
    h.D(icons[name]), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2.3'),
    h.StrokeLinecap('round'), h.StrokeLinejoin('round'),
  ], [])])
  const action = (name: keyof typeof icons, label: string, message: Message, disabled = false) => h.button([
    ...button, h.AriaLabel(label), h.Disabled(disabled), h.OnClick(message),
  ], [icon(name)])
  const badge = (text: string, goal: boolean) => {
    const picture = wordFor(text).picture
    return h.button([
      ...button, h.Class('swap-badge'), h.AriaLabel(tf(goal ? 'soundSwapGoal' : 'soundSwapPlay', language, text)),
      h.OnClick(ListenTo({ revision, part: goal ? 'goal' : 'word' })),
    ], [
      icon(goal ? won ? 'check' : 'flag' : 'audio'),
      h.span([h.AriaHidden(true)], picture ? [picture] : [icon('audio')]),
      h.b([h.Attribute('lang', 'en'), h.Attribute('data-long', String(text.length > 5))], [text]),
    ])
  }
  const top = h.div([h.Class('swap-header')], [
    h.h1([], [t('soundSwapTitle', language)]),
    h.div([h.Role('group'), h.AriaLabel(t('soundSwapSize', language))], sizes.map(n => h.button([
      ...button, h.Disabled(won), h.AriaLabel(tf('soundSwapCount', language, number.format(n))), h.AriaPressed(String(size === n)),
      h.OnClick(map ? Browse({ revision, size: n }) : Started({ revision, text: starters[n] })),
    ], [number.format(n)]))),
    h.span([h.AriaLabel(tf('soundSwapStars', language, number.format(stars)))], [h.span([h.AriaHidden(true)], ['⭐']), number.format(stars)]),
  ])
  const screen = h.div([h.Class('swap-island')], [
    badge(current, false), badge(target, true),
    h.div([h.Class('swap-trail'), h.AriaHidden(true)], won
      ? ['✨', '🌟', '✨'].map(star => h.span([], [star]))
      : [icon('arrow')]),
  ])
  const cells = h.div([h.Class('swap-reels'), h.Attribute('data-count', String(size))], word.parts.map((part, slot) => {
    const hint = model.hint ? model.path[0] : undefined
    const wheel = wheelWords(word, slot, hint)
    const available = wheel.length > 1
    const position = number.format(slot + 1)
    const step = (offset: number) => {
      const text = wheelAt(wheel, offset)
      const piece = wordFor(text).parts[slot]!
      const suggested = hint === text
      return h.button([
        ...button, h.Disabled(won), h.Attribute('data-step', String(offset)),
        h.AriaLabel(tf('soundSwapSwap', language, piece)),
        ...(suggested ? [h.Attribute('data-hint', ''), h.Attribute('aria-description', t('soundSwapHint', language))] : []),
        h.OnClick(Swapped({ revision, slot, text })),
      ], suggested ? [h.span([h.AriaHidden(true)], ['⭐'])] : [icon('down')])
    }
    // Extra faces above and below the seam keep the cylinder continuous when it wraps.
    const faces = available ? Array.from({ length: wheel.length + 4 }, (_, i) => i - 2) : [0]
    return h.div([
      h.Key('slot-' + slot), h.Class('swap-wheel'), h.Role('group'),
      h.AriaLabel(tf('soundSwapParts', language, position)),
      h.Attribute('data-swap-cell', String(slot)), h.Attribute('data-wheel', wheel.join(' ')),
      h.Attribute('data-vowel', String(vowels.includes(word.sounds[slot]!))),
    ], [
      ...(available ? [step(-1)] : []),
      h.button([
        ...button, h.Disabled(won), h.Attribute('data-step', '0'),
        h.AriaLabel(word.parts.filter(p => p === part).length > 1
          ? tf('soundSwapListen', language, part) + ' · ' + position
          : tf('soundSwapListen', language, part)),
        ...(available ? [h.AriaPressed(String(slot === selected)), h.Attribute('aria-keyshortcuts', 'ArrowUp ArrowDown')] : []),
        h.OnClick(Selected({ revision, slot })),
      ], available ? [] : [icon('lock')]),
      ...(available ? [step(1)] : []),
      h.div([h.Class('swap-drum'), h.AriaHidden(true), h.Attribute('lang', 'en')], faces.map(i => {
        const piece = wordFor(wheelAt(wheel, i)).parts[slot]!
        return h.span([h.Style({ '--index': String(i) }), h.Attribute('data-letters', String(piece.length))], [piece])
      })),
    ])
  }))
  const tools = h.div([h.Class('swap-tools')], [
    action('undo', t('soundSwapUndo', language), Undo({ revision }), !model.history.length || won),
    h.button([...button, h.AriaLabel(tf('soundSwapBlend', language, current)), h.OnClick(ListenTo({ revision, part: 'blend' }))], [
      icon('audio'), h.span([h.Attribute('lang', 'en')], [current]),
    ]),
    action('hint', t('soundSwapHint', language), Hint({ revision }), won),
    action('map', t('soundSwapMap', language), ToggleMap({ revision }), won),
  ])
  const library = () => [
    h.div([h.Class('swap-tools')], [h.h2([], [t('soundSwapMap', language)]), action('close', t('cancel', language), ToggleMap({ revision }))]),
    h.div([h.Class('swap-library'), h.Attribute('data-multitouch-scroll', 'true'), h.Key('map-' + size)],
      choices.filter(entry => entry.parts.length === size).map(({ text, picture }) => h.button([
        ...button, h.Attribute('lang', 'en'), h.OnClick(Started({ revision, text })),
      ], [h.span([h.AriaHidden(true)], [picture]), text]))),
  ]
  return h.div([h.Class('swap-page')], [
    h.div([h.Class('swap-game')], [
      top,
      h.div([
        h.Class('swap-machine'), h.Key(map ? 'map' : 'play'), h.Attribute('dir', 'ltr'), h.Attribute('data-swap-revision', String(revision)),
        h.Attribute('data-current', current), h.Attribute('data-moved', String(model.moved)), h.Attribute('data-phonics-audio', String(model.audio)),
        h.Attribute('aria-busy', String(won)), h.OnMount({ name: 'soundSwapReels', f: mount }),
      ], map ? library() : [
        screen, cells, tools,
      ]),
      h.div([h.Role('status'), h.Attribute('aria-live', 'polite'), h.Class('swap-status')], [
        won ? tf('soundSwapWon', language, current) : current + ' · ' + tf('soundSwapGoal', language, target),
      ]),
    ]),
  ])
}
