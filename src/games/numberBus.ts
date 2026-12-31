import { Effect, Match as M, Schema as S } from 'effect'
import { type Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { t, tf, type Language } from '../i18n'
import { passengerNames } from '../i18n/numberBus'
import { numberToWord } from '../numberWords'
import { speakNow, type SpeechOptions } from '../speech'
import sceneStyle from '../styles/numberBus.css?url'
import { Bus, Place, Stop, aboard, capacity, firstStop, free, makeStop, moved, nextMove, placeOf, tapDeck } from './numberBusDomain'
import { bead, busBody, miniBus } from './numberBusArt'
import { toyDrag } from './toyDrag'
import { afterParty, guide, hop, sparkle, toyIcon } from './toyStage'

export const Model = S.Struct({
  stop: Stop, progress: S.Int, trip: S.Int, revision: S.Int, rejected: S.Int, shortDeck: Place,
  hint: S.Boolean, leaving: S.Boolean,
})
export type Model = typeof Model.Type
export const init: Model = {
  stop: firstStop, progress: 0, trip: 0, revision: 0, rejected: -1, shortDeck: -1, hint: false, leaving: false,
}
const version = { revision: S.Int }
export const Moved = m('NumberBusMoved', { ...version, group: S.Int, from: Place, deck: Place, dragged: S.Boolean })
export const Chosen = m('NumberBusChosen', { ...version, bus: Bus })
export const Hint = m('NumberBusHint', version)
export const Reset = m('NumberBusReset', version)
export const Counted = m('NumberBusCounted', { ...version, n: S.Int })
export const Arrived = m('NumberBusArrived', { ...version, sample: S.Number })
export const Presented = m('NumberBusPresented', version)
export const Message = S.Union([Moved, Chosen, Hint, Reset, Counted, Arrived, Presented])
export type Message = typeof Message.Type
type Result = readonly [Model, ReadonlyArray<Command.Command<Message>>]

const at = (revision: number) => '.number-bus[data-play-token="' + revision + '"]'
const arrival = (revision: number): Command.Command<Message> => ({
  name: 'NumberBusNextStop',
  effect: afterParty(at(revision), 1800).pipe(
    Effect.map(() => Arrived({ revision, sample: Math.random() })),
    Effect.catchCause(() => Effect.succeed(Arrived({ revision, sample: .5 }))),
  ),
})

const newStop = (model: Model, sample: number, choice?: Bus): Model => {
  const progress = choice ? 0 : (model.progress + 1) % 3
  const bus = choice ?? (progress === 0 && model.stop.bus < 3 ? model.stop.bus === 1 ? 2 : 3 : model.stop.bus)
  return {
    ...init, stop: makeStop(bus, progress, sample, model.stop), progress, trip: model.trip + 1, revision: model.revision + 1,
  }
}

export const interrupt = (model: Model): Model => model.leaving ? newStop(model, .5)
  : { ...model, revision: model.revision + 1, rejected: -1, shortDeck: -1, hint: false }

export const update = (
  model: Model, message: Message, language: Language, muted: boolean, speech: SpeechOptions,
): Result => {
  const idle: Result = [model, []]
  if (message.revision !== model.revision || (model.leaving && message._tag !== 'NumberBusArrived')) return idle
  const stop = model.stop
  const revision = model.revision + 1
  const cleared = { ...model, revision, hint: false, rejected: -1, shortDeck: -1 as const }
  const present = (next: Model, n: number, boarding = -1): Result => {
    const done = Presented({ revision: next.revision })
    const commands: Command.Command<Message>[] = []
    const countAlong = model === next || next.shortDeck !== -1
    if (!muted || boarding >= 0 || countAlong) {
      const word = numberToWord(n, language)
      commands.push({
        name: 'NumberBusPresent', args: { n, boarding },
        effect: Render.afterCommit.pipe(
          Effect.andThen(Effect.sync(() => {
            const root = globalThis.document?.querySelector(at(next.revision))
            if (!root) return
            if (!muted) speakNow(word, { ...speech, lang: language })
            if (countAlong && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
              const selector = next.shortDeck === -1 ? '.bus-rail button' : '[data-short] .bus-empty'
              root.querySelectorAll<HTMLElement>(selector).forEach((node, i) => {
                if (i < n) node.animate?.([{ transform: 'none' }, { transform: 'translateY(-15%) scale(1.12)' },
                  { transform: 'none' }], { duration: 310, delay: 55 * i })
              })
            }
            if (boarding < 0) return
            const from = root.querySelectorAll('[data-waiting="' + boarding + '"] img')
            const to = root.querySelectorAll<HTMLElement>('[data-seated="' + boarding + '"] img')
            to.forEach((node, i) => { if (from[i]) hop(from[i]!, node, i * 70) })
          })),
          Effect.as(done),
          Effect.catchCause(() => Effect.succeed(done)),
        ),
      })
    }
    if (next.leaving) commands.push(arrival(next.revision))
    return [next, commands]
  }

  return M.value(message).pipe(
    M.withReturnType<Result>(),
    M.tagsExhaustive({
      NumberBusMoved: ({ group, from, deck, dragged }) => {
        const family = stop.groups[group]
        if (typeof dragged !== 'boolean' || !Number.isInteger(group) || !family || placeOf(stop, group) !== from || from === deck ||
          (deck !== -1 && (!Number.isInteger(deck) || !stop.decks[deck]))) return idle
        if (deck !== -1 && family.size > free(stop, deck)) {
          return present({ ...cleared, rejected: group, shortDeck: deck, hint: model.rejected >= 0 }, free(stop, deck))
        }
        const changed = moved(stop, group, deck)
        const total = aboard(changed)
        return present({ ...cleared, stop: changed, leaving: total === capacity(changed) }, total, from === -1 && !dragged ? group : -1)
      },
      NumberBusHint: () => [{ ...cleared, hint: !model.hint }, []],
      NumberBusReset: () => aboard(stop) || model.rejected >= 0 || model.hint
        ? [{ ...cleared, stop: { ...stop, decks: stop.decks.map(() => []) } }, []] : idle,
      NumberBusChosen: ({ bus }) => bus === stop.bus || !Bus.literals.includes(bus) ? idle
        : [newStop(model, (revision * .61803398875) % 1, bus), []],
      NumberBusCounted: ({ n }) => Number.isInteger(n) && n >= 0 && n <= capacity(stop) ? present(model, n) : idle,
      NumberBusArrived: ({ sample }) => model.leaving && Number.isFinite(sample) && sample >= 0 && sample < 1 ? [newStop(model, sample), []] : idle,
      NumberBusPresented: () => idle,
    }),
  )
}

const mount = toyDrag<Message>(({ piece, from, target, revision }) =>
  Moved({ revision, group: piece, from: from as Place, deck: target as Place, dragged: true }))
const buses = ['busSmall', 'busBig', 'busDouble'] as const
const scenery = ['town', 'shore', 'alps'] as const
const assets = import.meta.env.BASE_URL + 'number-bus/'

export const view = (model: Model, language: Language) => {
  const h = html<Message>()
  const { revision, stop, trip, progress, rejected, shortDeck, leaving } = model
  const total = aboard(stop)
  const goal = capacity(stop)
  const tip = model.hint ? nextMove(stop) : undefined
  const num = new Intl.NumberFormat(language).format
  const button = [h.Type('button'), h.Disabled(leaving), h.Attribute('data-multitouch-revision', String(revision))]
  const art = (id: number) => h.img([
    h.Src(assets + stop.groups[id]!.animal + '.webp'), h.Alt(''), h.AriaHidden(true), h.Attribute('draggable', 'false'),
  ])
  const groupButton = (id: number, from: Place) => {
    const { animal, size } = stop.groups[id]!
    const waiting = from === -1
    const name = t(passengerNames[animal]!, language)
    const hidden = waiting && placeOf(stop, id) !== -1
    const to = !waiting ? -1 : tip?.group === id ? tip.deck : tapDeck(stop, id)
    return h.button([
      ...button, h.Key(String(id)), h.Class(waiting ? 'bus-family' : 'bus-riders'),
      h.Attribute('data-piece', String(id)), h.Attribute('data-place', String(from)),
      h.Attribute(waiting ? 'data-waiting' : 'data-seated', String(id)),
      h.AriaLabel(tf(waiting ? 'busBoard' : 'busReturn', language, name, num(size))),
      h.Style({ '--size': String(waiting && size > 3 ? 2 : size) }), h.OnClick(Moved({ revision, group: id, from, deck: to, dragged: false })),
      ...(hidden ? [h.Disabled(true), h.AriaHidden(true)] : []),
      ...(revision === 0 && id === 0 ? [h.Attribute('data-example', '')] : []),
      ...(tip?.group === id && !hidden ? [h.Attribute('data-suggested', '')] : []),
      ...(rejected === id && !hidden && tip?.group !== id ? [h.Attribute('data-wrong', '')] : []),
    ], waiting ? [
      h.span([h.Class('bus-bunch')], Array.from({ length: size }, () => art(id))),
      h.span([h.Class('bus-label'), h.AriaHidden(true)], [num(size)]),
    ] : Array.from({ length: size }, () => h.span([h.Class('bus-seat')], [art(id)])))
  }
  const row = (groups: readonly number[], i: number) => h.div([
    h.Class('bus-row'), h.Attribute('data-port', String(i)),
    ...(revision === 0 ? [h.Attribute('data-example-target', '')] : []),
    ...(shortDeck === i ? [h.Attribute('data-short', '')] : []),
    ...(tip?.deck === i ? [h.Attribute('data-suggested', '')] : []),
  ], [
    ...groups.map(id => groupButton(id, i as Place)),
    ...Array.from({ length: free(stop, i) }, (_, index) =>
      h.span([h.Class('bus-seat bus-empty'), h.Key('space-' + index), h.AriaHidden(true)], [])),
  ])
  const parts = stop.decks.flat().map(id => num(stop.groups[id]!.size))
  const sum = parts.length < 2 ? num(total) : parts.join(parts.length < 4 ? ' + ' : '+') + ' = ' + num(total)
  const status = leaving ? t('busFull', language) : shortDeck !== -1
    ? t('busNotEnough', language) + ' · ' + tf('busSpaces', language, num(free(stop, shortDeck)))
    : tf('busSeats', language, num(total), num(goal))
  const controls = h.div([h.Class('toy-tools')], [
    h.button([...button, h.AriaLabel(t('reset', language)), h.Disabled(leaving || (!total && rejected < 0 && !tip)),
      h.OnClick(Reset({ revision }))], [toyIcon(h, 'reset')]),
    h.div([h.Role('group'), h.AriaLabel(t('numberBusTitle', language))], Bus.literals.map(bus =>
      h.button([...button, h.AriaPressed(String(bus === stop.bus)), h.AriaLabel(t(buses[bus - 1]!, language)),
        h.OnClick(Chosen({ bus, revision }))], [miniBus(h, bus)]))),
    h.button([...button, h.AriaLabel(t('busHint', language)), h.AriaPressed(String(model.hint)),
      h.OnClick(Hint({ revision }))], [toyIcon(h, 'hint')]),
  ])
  return h.main([
    h.Class('toy-stage number-bus'), h.Attribute('dir', 'ltr'), h.AriaLabel(t('numberBusTitle', language)),
    h.Attribute('data-play-token', String(revision)), h.Attribute('data-bus', String(stop.bus)),
    h.Attribute('aria-busy', String(leaving)), h.OnMount({ name: 'numberBusDrag', f: mount }),
  ], [
    h.link([h.Rel('stylesheet'), h.Href(sceneStyle)]),
    h.div([h.Class('bus-sky'), h.Key('sky' + trip), h.Style({ backgroundImage: 'url(' + assets + scenery[trip % 3] + '.webp)' })], []),
    controls,
    h.div([h.Class('bus-progress'), h.AriaHidden(true)], [0, 1, 2].map(i =>
      h.span(i < progress + Number(leaving) ? [h.Class('bus-star')] : [], ['★']))),
    h.div([h.Class('bus-street')], [
      h.div([h.Class('bus-rail'), h.Role('group'), h.AriaLabel(t('busPlaces', language))],
        Array.from({ length: goal }, (_, i) => h.button([
          ...button, h.AriaLabel(num(i + 1)), h.OnClick(Counted({ revision, n: i + 1 })),
          ...(i < total ? [h.Attribute('data-filled', '')] : []),
        ], [bead(h, num(i + 1), i < total)]))),
      h.div([
        h.Class('bus-coach'), h.Key('trip' + trip),
        h.Attribute('data-drop-area', ''),
        h.Style({ '--seats': String(stop.columns), '--parts': String(parts.length) }),
      ], [
        busBody(h, stop),
        h.div([h.Class('bus-decks')], stop.decks.map(row)),
        h.button([...button, h.Class('bus-goal'), h.AriaLabel(t('busPlaces', language)),
          h.OnClick(Counted({ revision, n: goal }))], [num(goal)]),
        h.button([...button, h.Class('bus-sum'), h.AriaLabel(t('busListen', language)),
          h.OnClick(Counted({ revision, n: total }))], [sum]),
      ]),
    ]),
    h.div([h.Class('bus-platform'), h.Role('group'), h.AriaLabel(t('busStop', language)), h.Attribute('data-port', '-1'),
      ...(tip?.deck === -1 ? [h.Attribute('data-suggested', '')] : [])],
    stop.groups.map((_, i) => h.div([h.Class('bus-spot'), h.Key('stop' + trip + '-' + i)], [groupButton(i, -1)]))),
    leaving ? sparkle(h, revision) : revision === 0 ? guide(h) : null,
    h.div([h.Class('toy-status'), h.Role('status'), h.Attribute('aria-live', 'polite')], [status]),
  ])
}
