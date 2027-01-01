import { Effect, Match as M, Queue, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { createLazy, html, type Html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { chime, click, pop } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import { baseComponents, canonicalCharacter, CHARACTER_LAB_COMMON_RADICALS, CHARACTER_LAB_PALETTE, characterColors, characterComponentCount, characterHash, isCharacterLabCharacter, MAX_CHARACTER_LAB_COMPONENTS, mergeGroupCandidates, radicalForms, selectCharacterCombiners, selectCharacterPalette } from './characterLabDomain'
import { getCharacterLabGlyph } from './characterLabGlyphs'
import { toyIcon } from './toyStage'
import { createCharacterLabRuntime } from './characterLabRuntime'

export const MAX_CHARACTER_LAB_PIECES = 120
export const CHARACTER_LAB_PALETTE_PAGE_SIZE = 8
export const CHARACTER_LAB_COMBINERS_PER_PAGE = 14
const dropChoices = [...CHARACTER_LAB_COMMON_RADICALS, ...CHARACTER_LAB_PALETTE]
const dropChoiceSet = new Set(dropChoices)
export const Piece = S.Struct({
  id: S.Number, character: S.String, atoms: S.Array(S.String), x: S.Number, y: S.Number,
  vx: S.Number, vy: S.Number, angle: S.Number, spin: S.Number, delay: S.Number,
})
export type Piece = typeof Piece.Type
const LastEvent = S.Struct({ kind: S.Literals(['merged', 'split']), first: S.String, second: S.String, result: S.String, parts: S.Array(S.String) })
const Pose = { x: S.Number, y: S.Number, vx: S.Number, vy: S.Number, angle: S.Number, revision: S.Number }
const PendingJoin = S.Struct({ request: S.Number, ids: S.Array(S.Number), ...Pose })
type PendingJoin = typeof PendingJoin.Type
export const Model = S.Struct({
  pieces: S.Array(Piece), nextId: S.Number, revision: S.Number, palettePage: S.Number, combinerPage: S.Number,
  randomRequest: S.Number, merges: S.Number, lastEvent: S.NullOr(LastEvent), query: S.String,
  joining: S.Array(PendingJoin), joinRequest: S.Number,
})
export type Model = typeof Model.Type
export const DroppedCharacter = m('CharacterLabDroppedCharacter', { character: S.String })
export const NextPalette = m('CharacterLabNextPalette')
export const PreviousPalette = m('CharacterLabPreviousPalette')
export const NextCombiners = m('CharacterLabNextCombiners')
export const PreviousCombiners = m('CharacterLabPreviousCombiners')
export const ChangedSearch = m('CharacterLabChangedSearch', { query: S.String })
export const RequestedRandom = m('CharacterLabRequestedRandom')
export const RandomChosen = m('CharacterLabRandomChosen', { character: S.String, revision: S.Number, request: S.Number })
export const CollidedPieces = m('CharacterLabCollidedPieces', { firstId: S.Number, secondId: S.Number, ...Pose })
export const CollidedGroup = m('CharacterLabCollidedGroup', { ids: S.Array(S.Number), ...Pose })
export const JoinChosen = m('CharacterLabJoinChosen', { request: S.Number, revision: S.Number, character: S.String })
export const TappedPiece = m('CharacterLabTappedPiece', { id: S.Number, ...Pose })
export const Cleared = m('CharacterLabCleared')
export const SoundPlayed = m('CharacterLabSoundPlayed')
export const CharacterSpoken = m('CharacterLabCharacterSpoken')
export const Message = S.Union([DroppedCharacter, NextPalette, PreviousPalette, NextCombiners, PreviousCombiners, ChangedSearch, RequestedRandom, RandomChosen, CollidedPieces, CollidedGroup, JoinChosen, TappedPiece, Cleared, SoundPlayed, CharacterSpoken])
export type Message = typeof Message.Type

export const init = (): Model => ({ pieces: [], nextId: 0, revision: 0, palettePage: 0, combinerPage: 0, randomRequest: 0, merges: 0, lastEvent: null, query: '', joining: [], joinRequest: 0 })
export const interrupt = (model: Model): Model => ({ ...model, revision: model.revision + 1, randomRequest: model.randomRequest + 1, joining: [], joinRequest: model.joinRequest + 1 })
export const materialCount = (model: Model): number => model.pieces.reduce((count, piece) => count + piece.atoms.length, 0)
const fits = (model: Model, character: string): boolean => {
  const count = characterComponentCount(character)
  return count > 0 && materialCount(model) + count <= MAX_CHARACTER_LAB_PIECES
}
const validId = (id: number): boolean => Number.isSafeInteger(id) && id >= 0
const validPose = (pose: { x: number; y: number; vx: number; vy: number; angle: number }): boolean =>
  [pose.x, pose.y, pose.vx, pose.vy, pose.angle].every(Number.isFinite) && pose.x >= 0 && pose.x <= 1 && pose.y >= 0 && pose.y <= 1 &&
  Math.abs(pose.vx) <= 6000 && Math.abs(pose.vy) <= 6000 && Math.abs(pose.angle) < 100000
const pronounce = (character: string, speech: SpeechOptions): Command.Command<Message> => ({
  name: 'CharacterLabSpeakCharacter',
  effect: Effect.sync(() => speakNow(character, { ...speech, lang: 'zh-CN' }))
    .pipe(Effect.as(CharacterSpoken()), Effect.catchCause(() => Effect.succeed(CharacterSpoken()))),
})
const feedback = (kind: 'Drop' | 'Merge' | 'Split', character: string, muted: boolean, speech: SpeechOptions): ReadonlyArray<Command.Command<Message>> => muted ? [] : [
  { name: `CharacterLabPlay${kind}Sound`, effect: (kind === 'Merge' ? chime(SoundPlayed()) : kind === 'Split' ? pop(SoundPlayed()) : click(SoundPlayed())).effect
    .pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))) },
  pronounce(character, speech),
]
const drop = (model: Model, input: string, muted: boolean, speech: SpeechOptions): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const character = canonicalCharacter(input)
  if (!isCharacterLabCharacter(character) || !fits(model, character) || !validId(model.nextId)) return [model, []]
  const id = model.nextId
  const hash = characterHash(`${character}:${id}`)
  const piece: Piece = {
    id, character, atoms: baseComponents(character), x: [.4, .5, .6, .45, .55][id % 5]!, y: .07,
    vx: (id % 2 === 0 ? 1 : -1) * (90 + id % 3 * 25), vy: 25,
    angle: (hash % 60 - 30) * Math.PI / 180, spin: (hash % 2 === 0 ? 1 : -1) * (1 + hash % 20 / 10), delay: 180,
  }
  return [{ ...model, pieces: [...model.pieces, piece], nextId: id + 1, lastEvent: null }, feedback('Drop', character, muted, speech)]
}

const chooseRandom = (choices: ReadonlyArray<string>): Effect.Effect<string> => Effect.sync(() => {
  const sample = Math.random()
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new Error('Invalid random sample')
  return choices[Math.floor(sample * choices.length)]!
}).pipe(Effect.catchCause(() => Effect.succeed(choices[0]!)))
const applyJoin = (model: Model, join: PendingJoin, character: string, muted: boolean, speech: SpeechOptions): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const ids = new Set(join.ids)
  const ingredients = join.ids.map(id => model.pieces.find(piece => piece.id === id)!)
  const piece: Piece = {
    id: model.nextId, character, atoms: ingredients.flatMap(part => part.atoms).map(canonicalCharacter),
    x: join.x, y: join.y, vx: join.vx, vy: join.vy, angle: join.angle,
    spin: (characterHash(character) % 2 === 0 ? 1 : -1) * 1.4, delay: 180,
  }
  const parts = ingredients.map(part => canonicalCharacter(part.character))
  return [{ ...model, pieces: [...model.pieces.filter(part => !ids.has(part.id)), piece], nextId: model.nextId + 1,
    joining: model.joining.filter(pending => pending.request !== join.request), merges: model.merges + 1,
    lastEvent: { kind: 'merged', first: parts[0]!, second: parts[1]!, result: character, parts },
  }, feedback('Merge', character, muted, speech)]
}
const startJoin = (model: Model, join: Omit<PendingJoin, 'request'>, muted: boolean, speech: SpeechOptions): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (join.revision !== model.revision || !validPose(join) || join.ids.length < 2 || join.ids.length > MAX_CHARACTER_LAB_PIECES ||
    !join.ids.every(validId) || new Set(join.ids).size !== join.ids.length || !validId(model.nextId)) return [model, []]
  if (model.joining.some(pending => pending.ids.some(id => join.ids.includes(id)))) return [model, []]
  const ingredients = join.ids.map(id => model.pieces.find(piece => piece.id === id))
  if (ingredients.some(piece => !piece)) return [model, []]
  const choices = mergeGroupCandidates(ingredients.map(piece => piece!.character))
  if (choices.length === 0) return [model, []]
  const pending: PendingJoin = { request: model.joinRequest + 1, ids: [...join.ids], x: join.x, y: join.y,
    vx: join.vx, vy: join.vy, angle: join.angle, revision: join.revision }
  if (choices.length === 1) return applyJoin(model, pending, choices[0]!, muted, speech)
  return [{ ...model, joinRequest: pending.request, joining: [...model.joining, pending] }, [{ name: 'CharacterLabChooseJoin',
    effect: chooseRandom(choices).pipe(Effect.map(character => JoinChosen({ character, request: pending.request, revision: join.revision }))),
  }]]
}

export const update = (model: Model, message: Message, _language: string, muted: boolean, speech: SpeechOptions): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(), M.tagsExhaustive({
    CharacterLabDroppedCharacter: msg => drop(model, msg.character, muted, speech),
    CharacterLabNextPalette: () => {
      const pages = Math.ceil(selectCharacterPalette(model.query).length / CHARACTER_LAB_PALETTE_PAGE_SIZE)
      return pages > 1 ? [{ ...model, palettePage: (model.palettePage + 1) % pages }, []] : [model, []]
    },
    CharacterLabPreviousPalette: () => {
      const pages = Math.ceil(selectCharacterPalette(model.query).length / CHARACTER_LAB_PALETTE_PAGE_SIZE)
      return pages > 1 ? [{ ...model, palettePage: (model.palettePage + pages - 1) % pages }, []] : [model, []]
    },
    CharacterLabNextCombiners: () => {
      const pages = Math.ceil(selectCharacterCombiners(model.query).length / CHARACTER_LAB_COMBINERS_PER_PAGE)
      return pages > 1 ? [{ ...model, combinerPage: (model.combinerPage + 1) % pages }, []] : [model, []]
    },
    CharacterLabPreviousCombiners: () => {
      const pages = Math.ceil(selectCharacterCombiners(model.query).length / CHARACTER_LAB_COMBINERS_PER_PAGE)
      return pages > 1 ? [{ ...model, combinerPage: (model.combinerPage + pages - 1) % pages }, []] : [model, []]
    },
    CharacterLabChangedSearch: msg => {
      const query = [...msg.query].slice(0, 64).join('')
      return query === model.query ? [model, []] : [{ ...model, query, palettePage: 0, combinerPage: 0 }, []]
    },
    CharacterLabRequestedRandom: () => {
      const remaining = MAX_CHARACTER_LAB_PIECES - materialCount(model)
      if (remaining <= 0) return [model, []]
      const choices = dropChoices.filter(character => { const count = characterComponentCount(character); return count > 0 && count <= remaining })
      if (choices.length === 0) return [model, []]
      const request = model.randomRequest + 1
      const result = (character: string) => RandomChosen({ character, revision: model.revision, request })
      return [{ ...model, randomRequest: request }, [{ name: 'CharacterLabChooseRandom', effect: chooseRandom(choices).pipe(Effect.map(result)) }]]
    },
    CharacterLabRandomChosen: msg => msg.revision === model.revision && validId(msg.request) && msg.request > 0 && msg.request === model.randomRequest && dropChoiceSet.has(msg.character)
      ? drop({ ...model, randomRequest: model.randomRequest + 1 }, msg.character, muted, speech) : [model, []],
    CharacterLabCollidedPieces: msg => startJoin(model, { ...msg, ids: [msg.firstId, msg.secondId] }, muted, speech),
    CharacterLabCollidedGroup: msg => startJoin(model, msg, muted, speech),
    CharacterLabJoinChosen: msg => {
      if (msg.revision !== model.revision || !validId(msg.request)) return [model, []]
      const join = model.joining.find(pending => pending.request === msg.request)
      if (!join || join.revision !== msg.revision) return [model, []]
      const ingredients = join.ids.map(id => model.pieces.find(piece => piece.id === id))
      if (ingredients.some(piece => !piece) || !mergeGroupCandidates(ingredients.map(piece => piece!.character)).includes(msg.character)) return [model, []]
      return applyJoin(model, join, msg.character, muted, speech)
    },
    CharacterLabTappedPiece: msg => {
      if (msg.revision !== model.revision || !validId(msg.id) || !validPose(msg)) return [model, []]
      if (model.joining.some(join => join.ids.includes(msg.id))) return [model, []]
      const piece = model.pieces.find(piece => piece.id === msg.id)
      if (!piece) return [model, []]
      if (piece.atoms.length < 2) return [model, muted ? [] : [pronounce(canonicalCharacter(piece.character), speech)]]
      const parts = piece.atoms.map(canonicalCharacter)
      const count = parts.length
      const children = parts.map((character, index): Piece => {
        const direction = count === 2 ? (index === 0 ? -3 * Math.PI / 4 : -Math.PI / 4) : index * Math.PI * 2 / count - Math.PI / 2
        return {
          id: model.nextId + index, character, atoms: [character],
          x: Math.max(.04, Math.min(.96, msg.x + Math.cos(direction) * .065)), y: Math.max(.04, Math.min(.96, msg.y + Math.sin(direction) * .065)),
          vx: msg.vx * .25 + Math.cos(direction) * 340, vy: Math.min(0, msg.vy * .15) - 190 + Math.sin(direction) * 240,
          angle: msg.angle + direction * .16, spin: (index % 2 === 0 ? 1 : -1) * 3.5, delay: 1100,
        }
      })
      return [{ ...model, pieces: [...model.pieces.filter(current => current.id !== piece.id), ...children], nextId: model.nextId + children.length,
        lastEvent: { kind: 'split', first: piece.character, second: '', result: '', parts } }, feedback('Split', piece.character, muted, speech)]
    },
    CharacterLabCleared: () => model.pieces.length > 0 ? [{ ...interrupt(model), pieces: [], merges: 0, lastEvent: null }, []] : [model, []],
    CharacterLabSoundPlayed: () => [model, []],
    CharacterLabCharacterSpoken: () => [model, []],
  }))

export const mountCharacterLab = (element: Element): Stream.Stream<Message> => Stream.callback<Message>(queue => Effect.gen(function* () {
  yield* Render.afterCommit
  yield* Effect.acquireRelease(Effect.sync(() => createCharacterLabRuntime(element as HTMLElement, {
    collision: (firstId, secondId, x, y, vx, vy, angle, revision) => Queue.offerUnsafe(queue, CollidedPieces({ firstId, secondId, x, y, vx, vy, angle, revision })),
    groupCollision: (ids, x, y, vx, vy, angle, revision) => Queue.offerUnsafe(queue, CollidedGroup({ ids, x, y, vx, vy, angle, revision })),
    tapped: (id, revision, x, y, vx, vy, angle) => Queue.offerUnsafe(queue, TappedPiece({ id, revision, x, y, vx, vy, angle })),
  })), cleanup => Effect.sync(cleanup))
  return yield* Effect.never
}))

const colorVariables = (character: string): Record<string, string> => {
  const colors = characterColors(character)
  return { '--char-light-bg': colors.light.background, '--char-light-ink': colors.light.ink, '--char-light-border': colors.light.border,
    '--char-dark-bg': colors.dark.background, '--char-dark-ink': colors.dark.ink, '--char-dark-border': colors.dark.border }
}
const glyph = (character: string): Html | string => {
  const h = html<Message>()
  const vector = getCharacterLabGlyph(character)
  return vector ? h.svg([h.Class('character-lab-vector'), h.ViewBox(vector.viewBox), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.path([h.D(vector.path), h.Attribute('transform', vector.transform), h.Fill('currentColor'), h.Stroke('none')], []),
  ]) : character
}
const formatters = new Map<string, {
  number: Intl.NumberFormat
  components: Intl.ListFormat
  joinedComponents: Intl.ListFormat
}>()
const formattersFor = (locale: string) => {
  const cached = formatters.get(locale)
  if (cached) return cached
  const created = {
    number: new Intl.NumberFormat(locale),
    components: new Intl.ListFormat(locale, { style: 'short', type: 'conjunction' }),
    joinedComponents: new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }),
  }
  formatters.set(locale, created)
  return created
}
const toolbarView = (language: string, available: boolean, hasPieces: boolean): Html => {
  const h = html<Message>()
  const randomLabel = t('characterLabRandom', language)
  return h.div([h.Class('character-lab-toolbar')], [
    h.h1([h.Class('title')], [t('characterLabTitle', language)]),
    h.div([h.Class('character-lab-actions')], [
      h.button([h.Class('btn btn-primary character-lab-random'), h.Attribute('type', 'button'), h.Attribute('aria-label', randomLabel), h.Disabled(!available), h.OnClick(RequestedRandom())], [
        h.span([h.AriaHidden(true)], ['🎲']), h.span([], [randomLabel]),
      ]),
      h.button([h.Class('btn btn-secondary'), h.Attribute('type', 'button'), h.AriaLabel(t('characterLabClear', language)),
        h.Title(t('characterLabClear', language)), h.Disabled(!hasPieces), h.OnClick(Cleared())], [toyIcon(h, 'erase')]),
    ]),
  ])
}
const paletteView = (language: string, query: string, palettePage: number, combinerPage: number, remaining: number): Html => {
  const h = html<Message>()
  const { number, components } = formattersFor(language)
  const start = palettePage * CHARACTER_LAB_PALETTE_PAGE_SIZE
  const palette = selectCharacterPalette(query)
  const combiners = selectCharacterCombiners(query)
  const combinerStart = combinerPage * CHARACTER_LAB_COMBINERS_PER_PAGE
  const combinerPages = Math.ceil(combiners.length / CHARACTER_LAB_COMBINERS_PER_PAGE)
  const palettePages = Math.ceil(palette.length / CHARACTER_LAB_PALETTE_PAGE_SIZE)
  const dropButton = (character: string) => {
    const forms = radicalForms(character)
    const relationship = forms.length > 0 ? tf('characterLabRadicalForms', language, character, components.format(forms)) : ''
    const size = characterComponentCount(character)
    return h.button([
      h.Class('character-lab-drop'), h.Key(`character-lab-drop-${character}`), h.Attribute('type', 'button'), h.Attribute('lang', 'zh-CN'),
      h.Attribute('aria-label', tf('characterLabDrop', language, character)), h.Attribute('aria-description', relationship), h.Attribute('title', relationship),
      h.Disabled(size === 0 || size > remaining), h.Style(colorVariables(character)), h.OnClick(DroppedCharacter({ character })),
    ], [h.span([h.Class('character-lab-drop-glyph'), h.AriaHidden(true)], [glyph(character)]),
      ...(forms.length > 0 ? [h.span([h.Class('character-lab-forms'), h.AriaHidden(true), h.Attribute('dir', 'ltr')], [forms[0]!])] : []),
    ])
  }
  const pageControls = (page: number, total: number, back: Message, more: Message, backLabel: string, moreLabel: string) => {
    const current = number.format(total === 0 ? 0 : page + 1)
    const count = number.format(total)
    return h.div([h.Class('character-lab-paging'), h.Key('paging')], [
      h.button([h.Class('character-lab-pager'), h.Attribute('type', 'button'), h.Disabled(total <= 1), h.AriaLabel(backLabel),
        h.Title(backLabel), h.OnClick(back)], [toyIcon(h, 'previous')]),
      h.span([h.Class('character-lab-page-number'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite'),
        h.Attribute('aria-label', tf('characterLabPage', language, current, count)), h.Attribute('dir', 'ltr')], [`${current} / ${count}`]),
      h.button([h.Class('character-lab-pager'), h.Attribute('type', 'button'), h.Disabled(total <= 1), h.AriaLabel(moreLabel),
        h.Title(moreLabel), h.OnClick(more)], [toyIcon(h, 'next')]),
    ])
  }
  return h.div([h.Class('character-lab-palette'), h.Attribute('role', 'group'), h.Attribute('aria-label', t('characterLabPalette', language))], [
    h.div([h.Class('character-lab-palette-group'), h.Attribute('role', 'group'), h.Attribute('aria-label', t('characterLabCommonRadicals', language))], [
      h.div([h.Class('character-lab-radicals')], [
        ...combiners.slice(combinerStart, combinerStart + CHARACTER_LAB_COMBINERS_PER_PAGE).map(dropButton),
        pageControls(combinerPage, combinerPages, PreviousCombiners(), NextCombiners(), t('characterLabBack', language), t('characterLabCombinerMore', language)),
      ]),
    ]),
    h.hr([h.Class('character-lab-divider')]),
    h.div([h.Class('character-lab-palette-group'), h.Attribute('role', 'group'), h.Attribute('aria-label', t('characterLabCharacters', language))], [
      h.div([h.Class('character-lab-characters')], [
        ...palette.slice(start, start + CHARACTER_LAB_PALETTE_PAGE_SIZE).map(dropButton),
        h.input([h.Class('character-lab-search'), h.Key('character-lab-search'), h.Attribute('type', 'search'), h.Attribute('lang', 'zh-CN'),
          h.Attribute('aria-label', t('characterLabSearch', language)), h.Title(t('characterLabSearch', language)), h.Placeholder('🔎'), h.Value(query),
          h.Attribute('autocomplete', 'off'), h.Attribute('autocapitalize', 'off'), h.Attribute('spellcheck', 'false'), h.OnInput(query => ChangedSearch({ query })),
        ]),
        pageControls(palettePage, palettePages, PreviousPalette(), NextPalette(), t('characterLabPrevious', language), t('characterLabMore', language)),
      ]),
    ]),
  ])
}
const pieceView = (piece: Piece, language: string, revision: number): Html => {
  const h = html<Message>()
  const character = canonicalCharacter(piece.character)
  return h.button([
    h.Class('character-lab-piece'), h.Key(`character-lab-piece-${piece.id}`), h.Attribute('type', 'button'), h.Attribute('lang', 'zh-CN'),
    h.Attribute('aria-label', tf('characterLabPiece', language, character)), h.Attribute('data-multitouch-owned', 'true'),
    h.Attribute('data-character-lab-id', String(piece.id)), h.Attribute('data-character-lab-character', character),
    ...(['x', 'y', 'vx', 'vy', 'angle', 'spin'] as const).map(key => h.Attribute(`data-${key}`, String(piece[key]))),
    h.Attribute('data-merge-delay', String(piece.delay)),
    h.Style({ ...colorVariables(character), left: `${piece.x * 100}%`, top: `${piece.y * 100}%`, transform: `translate(-50%,-50%) rotate(${piece.angle}rad)` }),
    h.OnClick(TappedPiece({ id: piece.id, x: piece.x, y: piece.y, vx: piece.vx, vy: piece.vy, angle: piece.angle, revision })),
  ], [h.span([h.Class('character-lab-glyph'), h.AriaHidden(true)], [glyph(character)])])
}
const lazyToolbar = createLazy()
const lazyPalette = createLazy()
// A piece can keep its markup until it leaves the board. Its object identity
// lets old clears/splits be collected instead of retaining ever-growing IDs.
const lazyPieces = new WeakMap<Piece, ReturnType<typeof createLazy>>()
const renderPiece = (piece: Piece, language: string, revision: number): Html => {
  let lazy = lazyPieces.get(piece)
  if (!lazy) {
    lazy = createLazy()
    lazyPieces.set(piece, lazy)
  }
  return lazy(pieceView, [piece, language, revision])
}
export const view = (model: Model, language: string, _muted: boolean) => {
  const h = html<Message>()
  const locale = normalizeLanguage(language)
  const { number, components, joinedComponents } = formattersFor(locale)
  const remaining = MAX_CHARACTER_LAB_PIECES - materialCount(model)
  const available = remaining > 0 && dropChoices.some(character => {
    const size = characterComponentCount(character)
    return size > 0 && size <= remaining
  })
  const event = model.lastEvent
  const description = event?.kind === 'merged' ? (event.parts.length > 2
    ? tf('characterLabGroupMerged', locale, joinedComponents.format(event.parts), event.result)
    : tf('characterLabMerged', locale, event.first, event.second, event.result)) : event?.kind === 'split'
    ? tf('characterLabSplit', locale, event.first, components.format(event.parts))
    : remaining <= 0 ? t('characterLabFull', locale) : tf('characterLabCount', locale, number.format(model.pieces.length))
  const feedbackParts = description.split(/(𠃓)/u).map(glyph)
  return h.div([h.Class('page character-lab-page'), h.Attribute('data-multitouch-scroll', 'true')], [h.div([h.Class('card character-lab-card')], [
    lazyToolbar(toolbarView, [locale, available, model.pieces.length > 0]),
    // Capacity above the largest component count cannot affect any button.
    lazyPalette(paletteView, [locale, model.query, model.palettePage, model.combinerPage, Math.min(remaining, MAX_CHARACTER_LAB_COMPONENTS)]),
    h.div([h.Class('character-lab-stage'), h.Attribute('role', 'group'), h.Attribute('aria-label', t('characterLabStage', language)),
      h.Attribute('aria-busy', String(model.joining.length > 0)),
      h.Attribute('data-character-lab-revision', String(model.revision)),
      h.OnMount({ name: 'characterLabPhysics', f: mountCharacterLab })], [
      ...model.pieces.map(piece => renderPiece(piece, locale, model.revision)),
    ]),
    h.p([h.Class('character-lab-feedback'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite'), h.Attribute('aria-atomic', 'true'), h.Attribute('aria-label', description)], feedbackParts),
  ])])
}
