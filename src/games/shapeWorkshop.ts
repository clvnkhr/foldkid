import { Effect, Match as M, Schema as S } from 'effect'
import { Command, Render } from 'foldkit'
import { html, type Html } from 'foldkit/html'
import { m } from 'foldkit/message'

import { chime, pop } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { numberToWord } from '../numberWords'
import { speak, type SpeechOptions } from '../speech'

import {
  geometryBounds, geometryPath, type Bounds, type Geometry, type ScreenRect,
  type ShapeNameKey, type WorkshopPuzzle,
} from './shapeWorkshopDomain'
import { WORKSHOP_PUZZLES, dealPuzzle } from './shapeWorkshopPuzzles'
import { toyDrag } from './toyDrag'
import sceneStyle from '../styles/shapeWorkshop.css?url'

export * from './shapeWorkshopDomain'
export { WORKSHOP_PUZZLES } from './shapeWorkshopPuzzles'

export const Model = S.Struct({
  seed: S.Int,
  lap: S.Int,
  shuffling: S.Boolean,
  roundIndex: S.Number,
  placedPieceIds: S.Array(S.Number),
  flyingPieceTokens: S.Array(S.Number),
  animationToken: S.Number,
  revision: S.Number,
})
export type Model = typeof Model.Type
export const init: Model = { seed: 0, lap: 0, shuffling: false, roundIndex: 0, placedPieceIds: [], flyingPieceTokens: [], animationToken: 0, revision: 0 }

export const Shuffle = m('ShapeWorkshopShuffle')
export const Shuffled = m('ShapeWorkshopShuffled', { seed: S.Int, revision: S.Int })
export const DroppedPiece = m('ShapeWorkshopDroppedPiece', { index: S.Int, revision: S.Int })
export const TapPiece = m('ShapeWorkshopTapPiece', { index: S.Number })
export const PieceFlightFinished = m('ShapeWorkshopPieceFlightFinished', { index: S.Number, token: S.Number })
export const NextPuzzle = m('ShapeWorkshopNextPuzzle')
export const PreviousPuzzle = m('ShapeWorkshopPreviousPuzzle')
export const ReplayPuzzle = m('ShapeWorkshopReplayPuzzle')
export const SoundPlayed = m('ShapeWorkshopSoundPlayed')
export const Message = S.Union([Shuffle, Shuffled, DroppedPiece, TapPiece, PieceFlightFinished, NextPuzzle, PreviousPuzzle, ReplayPuzzle, SoundPlayed])
export type Message = typeof Message.Type

export const normalizeRoundIndex = (index: number): number => {
  if (!Number.isFinite(index)) return 0
  return Math.max(0, Math.trunc(index))
}

export const normalizePuzzleIndex = (roundIndex: number): number =>
  normalizeRoundIndex(roundIndex) % WORKSHOP_PUZZLES.length

export const currentPuzzle = (model: Pick<Model, 'roundIndex'> & Partial<Pick<Model, 'seed' | 'lap'>>): WorkshopPuzzle =>
  dealPuzzle(model.seed ?? 0, model.lap ?? 0, normalizePuzzleIndex(model.roundIndex))

export const ShuffleDeck = Command.define('ShapeWorkshopShuffleDeck', { revision: S.Int }, Shuffled)(
  ({ revision }) => Effect.sync(() => Shuffled({ revision, seed: 1 + Math.floor(Math.random() * 0x7ffffffe) }))
    .pipe(Effect.catchCause(() => Effect.succeed(Shuffled({ revision, seed: 1 })))),
)

interface WorkshopPieceCount {
  readonly nameKey: ShapeNameKey
  readonly count: number
}

const puzzlePieceCounts = (puzzle: WorkshopPuzzle): readonly WorkshopPieceCount[] => {
  const counts = new Map<ShapeNameKey, number>()
  for (const piece of puzzle.pieces) counts.set(piece.nameKey, (counts.get(piece.nameKey) ?? 0) + 1)
  return [...counts].map(([nameKey, count]) => ({ nameKey, count }))
}

const spokenShapeName = (nameKey: ShapeNameKey, language: string): string => {
  const normalizedLanguage = normalizeLanguage(language)
  const name = t(nameKey, normalizedLanguage)
  return normalizedLanguage === 'de' ? name : name.toLocaleLowerCase(normalizedLanguage)
}

const pluralPieceName = (nameKey: ShapeNameKey, language: string): string => {
  const normalizedLanguage = normalizeLanguage(language)
  const singular = spokenShapeName(nameKey, normalizedLanguage)
  if (normalizedLanguage === 'en') return `${singular}${singular.endsWith('s') ? 'es' : 's'}`
  if (normalizedLanguage === 'de' && nameKey === 'shapeKite') return singular
  if (normalizedLanguage === 'fr' && nameKey === 'shapeSector') return 'secteurs de disque'
  if (normalizedLanguage === 'fr') return `${singular}s`
  if (normalizedLanguage === 'de') return `${singular}${nameKey === 'shapeRhombus' || nameKey === 'shapeDiamond' ? 'n' : 'e'}`
  return singular
}

const pieceCountPhrase = ({ nameKey, count }: WorkshopPieceCount, language: string): string => {
  const normalizedLanguage = normalizeLanguage(language)
  const singular = spokenShapeName(nameKey, normalizedLanguage)
  if (normalizedLanguage === 'zh') return `${count === 2 ? '两' : numberToWord(count, normalizedLanguage)}个${singular}`
  if (normalizedLanguage === 'zh-HK') return `${count === 2 ? '兩' : numberToWord(count, normalizedLanguage)}個${singular}`
  if (normalizedLanguage === 'ja') return `${numberToWord(count, normalizedLanguage)}個の${singular}`
  if (normalizedLanguage === 'fr' && count === 1) return 'un ' + singular
  if (normalizedLanguage === 'de' && count === 1) return `${nameKey === 'shapeRhombus' || nameKey === 'shapeDiamond' ? 'eine' : 'ein'} ${singular}`
  return `${numberToWord(count, normalizedLanguage)} ${count === 1 ? singular : pluralPieceName(nameKey, normalizedLanguage)}`
}

export const puzzleCompletionPhrase = (puzzle: WorkshopPuzzle, language: string = 'en'): string => {
  const normalizedLanguage = normalizeLanguage(language)
  const ingredientList = new Intl.ListFormat(normalizedLanguage, { style: 'long', type: 'conjunction' })
    .format(puzzlePieceCounts(puzzle).map(count => pieceCountPhrase(count, normalizedLanguage)))
  const pieces = ingredientList.charAt(0).toLocaleUpperCase(normalizedLanguage) + ingredientList.slice(1)
  return tf('shapeWorkshopCompletionSpeech', normalizedLanguage, pieces, spokenShapeName(puzzle.nameKey, normalizedLanguage), puzzle.nameKey)
}

export const validPlacedPieceIds = (model: Model): readonly number[] => {
  const puzzle = currentPuzzle(model)
  return [...new Set(model.placedPieceIds.filter(index => Number.isInteger(index) && index >= 0 && index < puzzle.pieces.length))]
}

export const validFlyingPieceIds = (model: Model): readonly number[] => {
  const puzzle = currentPuzzle(model)
  const placed = new Set(validPlacedPieceIds(model))
  return puzzle.pieces.flatMap((_, index) =>
    Number.isInteger(model.flyingPieceTokens[index]) && model.flyingPieceTokens[index]! > 0 && !placed.has(index) ? [index] : [])
}

export const isPuzzleComplete = (model: Model): boolean =>
  validPlacedPieceIds(model).length === currentPuzzle(model).pieces.length

const paddedGeometryBounds = (geometry: Geometry, padding = 8): Bounds => {
  const bounds = geometryBounds(geometry)
  return { x: bounds.x - padding, y: bounds.y - padding, width: bounds.width + padding * 2, height: bounds.height + padding * 2 }
}

export const geometryScreenRect = (viewport: ScreenRect, viewBox: Bounds, geometry: Bounds): ScreenRect => {
  if (viewport.width <= 0 || viewport.height <= 0 || viewBox.width <= 0 || viewBox.height <= 0) return { ...viewport }
  const scale = Math.min(viewport.width / viewBox.width, viewport.height / viewBox.height)
  const renderedWidth = viewBox.width * scale
  const renderedHeight = viewBox.height * scale
  return {
    left: viewport.left + (viewport.width - renderedWidth) / 2 + (geometry.x - viewBox.x) * scale,
    top: viewport.top + (viewport.height - renderedHeight) / 2 + (geometry.y - viewBox.y) * scale,
    width: geometry.width * scale,
    height: geometry.height * scale,
  }
}

const flightTransform = (source: ScreenRect, target: ScreenRect): { readonly transform: string; readonly originX: number; readonly originY: number } => {
  const sourceCenterX = source.left + source.width / 2
  const sourceCenterY = source.top + source.height / 2
  const targetCenterX = target.left + target.width / 2
  const targetCenterY = target.top + target.height / 2
  return {
    transform: `translate(${sourceCenterX - targetCenterX}px, ${sourceCenterY - targetCenterY}px) scale(${source.width / target.width}, ${source.height / target.height})`,
    originX: targetCenterX,
    originY: targetCenterY,
  }
}

const flyPieceCommand = (index: number, token: number, geometry: Geometry): Command.Command<Message> => ({
  name: 'ShapeWorkshopFlyPiece',
  effect: Effect.gen(function* () {
    yield* Render.afterCommit
    return yield* Effect.promise(async () => {
      const finished = PieceFlightFinished({ index, token })
      if (typeof document === 'undefined' || typeof window === 'undefined' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return finished

      const page = document.querySelector<HTMLElement>('.shape-workshop-page')
      if (!page) return finished
      const sourceSvg = page.querySelector<SVGSVGElement>(`button.shape-workshop-piece-button[data-piece-index="${index}"] .shape-workshop-piece-svg`)
      const targetSvg = page.querySelector<SVGSVGElement>('.shape-workshop-target-svg')
      const targetPath = targetSvg?.querySelector<SVGPathElement>(`path[data-target-piece-index="${index}"]`)
      if (!sourceSvg || !targetSvg || !targetPath || !targetPath.classList.contains('shape-workshop-slot--receiving') ||
          (targetPath.dataset.flightToken && targetPath.dataset.flightToken !== String(token))) return finished

      const sourceViewport = sourceSvg.getBoundingClientRect()
      const targetViewport = targetSvg.getBoundingClientRect()
      if (sourceViewport.width <= 0 || sourceViewport.height <= 0 || targetViewport.width <= 0 || targetViewport.height <= 0) return finished

      const bounds = geometryBounds(geometry)
      const source = geometryScreenRect(sourceViewport, paddedGeometryBounds(geometry), bounds)
      const target = geometryScreenRect(targetViewport, { x: 0, y: 0, width: 240, height: 200 }, bounds)
      if (target.width <= 0 || target.height <= 0) return finished

      const flight = targetSvg.cloneNode(false) as SVGSVGElement
      flight.setAttribute('class', 'shape-workshop-flight')
      flight.setAttribute('aria-hidden', 'true')
      flight.removeAttribute('aria-label')
      flight.removeAttribute('role')
      flight.style.left = `${targetViewport.left}px`
      flight.style.top = `${targetViewport.top}px`
      flight.style.width = `${targetViewport.width}px`
      flight.style.height = `${targetViewport.height}px`
      flight.dataset.flightToken = token.toString()
      const flightPath = targetPath.cloneNode(true) as SVGPathElement
      flightPath.setAttribute('class', 'shape-workshop-flight-piece')
      flightPath.removeAttribute('data-target-piece-index')
      flight.append(flightPath)
      page.append(flight)

      const start = flightTransform(source, target)
      flight.style.transformOrigin = `${start.originX - targetViewport.left}px ${start.originY - targetViewport.top}px`
      let observer: MutationObserver | undefined
      let timeout: number | undefined
      try {
        if (typeof flight.animate !== 'function') return finished
        const animation = flight.animate([
          { transform: start.transform, opacity: .94, filter: 'drop-shadow(0 4px 6px rgb(15 23 42 / .28))' },
          { transform: 'translate(0, 0) scale(1.08)', opacity: 1, filter: 'drop-shadow(0 8px 12px rgb(15 23 42 / .24))', offset: .78 },
          { transform: 'translate(0, 0) scale(1)', opacity: 1, filter: 'drop-shadow(0 0 7px rgb(251 191 36 / .85))' },
        ], { duration: 520, easing: 'cubic-bezier(.22, .8, .3, 1)', fill: 'both' })
        const interrupted = typeof MutationObserver === 'undefined'
          ? new Promise<void>(() => undefined)
          : new Promise<void>(resolve => {
              observer = new MutationObserver(() => {
                if (!page.isConnected || !targetPath.isConnected || !targetPath.classList.contains('shape-workshop-slot--receiving')) {
                  resolve()
                }
              })
              observer.observe(document.body, { attributes: true, childList: true, subtree: true, attributeFilter: ['class'] })
            })
        await Promise.race([
          animation.finished.catch(() => undefined),
          new Promise<void>(resolve => { timeout = window.setTimeout(resolve, 700) }),
          interrupted,
        ])
        animation.cancel()

        return finished
      } finally {
        observer?.disconnect()
        window.clearTimeout(timeout)
        flight.remove()
      }
    })
  }).pipe(Effect.catchCause(() => Effect.succeed(PieceFlightFinished({ index, token })))),
})

const resetForPuzzle = (model: Model, roundIndex: number): Model => ({
  ...model,
  lap: model.lap + (model.seed ? Math.floor(roundIndex / WORKSHOP_PUZZLES.length) : 0),
  roundIndex: ((roundIndex % WORKSHOP_PUZZLES.length) + WORKSHOP_PUZZLES.length) % WORKSHOP_PUZZLES.length,
  placedPieceIds: [],
  flyingPieceTokens: [],
  animationToken: Math.max(0, Math.trunc(model.animationToken)) + 1,
  revision: Math.max(0, Math.trunc(model.revision)) + 1,
})

export const interrupt = (model: Model): Model => ({
  ...model, shuffling: false, revision: model.revision + 1, animationToken: model.animationToken + 1,
  placedPieceIds: [...validPlacedPieceIds(model), ...validFlyingPieceIds(model)], flyingPieceTokens: [],
})

export const update = (
  model: Model,
  message: Message,
  language: string = 'en',
  muted: boolean = true,
  speech: SpeechOptions = {},
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.shuffling && message._tag !== 'ShapeWorkshopShuffled') return [model, []]
  type Result = readonly [Model, ReadonlyArray<Command.Command<Message>>]
  const land = (index: number, dropped: boolean): Result => {
    const puzzle = currentPuzzle(model)
    const flyingPieceTokens = puzzle.pieces.map((_, i) => i !== index && Number.isInteger(model.flyingPieceTokens[i])
      ? model.flyingPieceTokens[i]! : -1)
    const next = { ...model, placedPieceIds: [...validPlacedPieceIds(model), index], flyingPieceTokens }
    if (muted) return [next, []]
    if (isPuzzleComplete(next)) return [next, [
      chime(SoundPlayed()),
      speak(puzzleCompletionPhrase(puzzle, language), SoundPlayed(), { ...speech, lang: language }),
    ]]
    return [next, dropped ? feedback(index) : []]
  }
  const feedback = (index: number): ReadonlyArray<Command.Command<Message>> => muted ? [] : [
    pop(SoundPlayed()),
    speak(t(currentPuzzle(model).pieces[index]!.nameKey, language), SoundPlayed(), { ...speech, lang: language }),
  ]
  const available = (index: number) => Number.isInteger(index) && currentPuzzle(model).pieces[index] !== undefined &&
    !validFlyingPieceIds(model).includes(index) && !validPlacedPieceIds(model).includes(index)
  return M.value(message).pipe(
    M.withReturnType<Result>(),
    M.tagsExhaustive({
      ShapeWorkshopShuffle: () => {
        const next = interrupt(model)
        return [{ ...next, shuffling: true }, [ShuffleDeck({ revision: next.revision })]]
      },
      ShapeWorkshopShuffled: ({ seed, revision }) => {
        if (!model.shuffling || revision !== model.revision || !Number.isInteger(seed) || seed <= 0 || seed > 0x7fffffff) return [model, []]
        const next = resetForPuzzle({ ...model, shuffling: false, lap: 0, seed }, 0)
        if (!model.seed) return [next, []]
        return [currentPuzzle(next).nameKey === currentPuzzle(model).nameKey ? { ...next, roundIndex: 1 } : next, []]
      },
      ShapeWorkshopDroppedPiece: ({ index, revision }) =>
        revision === model.revision && available(index) ? land(index, true) : [model, []],
      ShapeWorkshopTapPiece: ({ index }) => {
        if (!available(index)) return [model, []]
        const puzzle = currentPuzzle(model)
        const token = Math.max(0, Math.trunc(model.animationToken)) + 1
        const flyingPieceTokens = puzzle.pieces.map((_, i) => i === index ? token :
          Number.isInteger(model.flyingPieceTokens[i]) ? model.flyingPieceTokens[i]! : -1)
        return [{ ...model, flyingPieceTokens, animationToken: token },
          [flyPieceCommand(index, token, puzzle.pieces[index]!.geometry), ...feedback(index)]]
      },
      ShapeWorkshopPieceFlightFinished: ({ index, token }) =>
        validFlyingPieceIds(model).includes(index) && model.flyingPieceTokens[index] === token
          ? land(index, false) : [model, []],
      ShapeWorkshopNextPuzzle: () => {
        const next = resetForPuzzle(model, normalizePuzzleIndex(model.roundIndex) + 1)
        return [next, muted ? [] : [
          speak(t(currentPuzzle(next).nameKey, language), SoundPlayed(), { ...speech, lang: language }),
        ]]
      },
      ShapeWorkshopPreviousPuzzle: () => {
        const next = resetForPuzzle(model, normalizePuzzleIndex(model.roundIndex) - 1)
        return [next, muted ? [] : [
          speak(t(currentPuzzle(next).nameKey, language), SoundPlayed(), { ...speech, lang: language }),
        ]]
      },
      ShapeWorkshopReplayPuzzle: () => {
        const next = resetForPuzzle(model, normalizePuzzleIndex(model.roundIndex))
        return [next, muted ? [] : [
          speak(t(currentPuzzle(next).nameKey, language), SoundPlayed(), { ...speech, lang: language }),
        ]]
      },
      ShapeWorkshopSoundPlayed: () => [model, []],
    }),
  )
}

export const mountWorkshop = toyDrag<Message>(({ piece, revision }) => DroppedPiece({ index: piece, revision }))

type WorkshopTextKey = 'shapeWorkshopTitle' | 'shapeWorkshopRound' | 'shapeWorkshopPrompt' | 'shapeWorkshopTapPiece' | 'shapeWorkshopComplete' | 'shapeWorkshopNext' | 'shapeWorkshopPrevious' | 'shapeWorkshopReplay'
const wt = (key: WorkshopTextKey, language: string): string => t(key, language)

const paddedViewBox = (geometry: Geometry, padding = 8): string => {
  const bounds = paddedGeometryBounds(geometry, padding)
  return `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`
}

const puzzleEquation = (puzzle: WorkshopPuzzle, language: string): string => {
  const lang = normalizeLanguage(language)
  const format = new Intl.NumberFormat(lang)
  // Isolate RTL nouns so the first multiplier always applies to the first ingredient.
  const name = (key: ShapeNameKey) => lang === 'fa' ? '\u2067' + t(key, lang) + '\u2069' : t(key, lang)
  const ingredients = puzzlePieceCounts(puzzle).map(({ nameKey, count }) =>
    count === 1 ? name(nameKey) : format.format(count) + ' × ' + name(nameKey))
  return ingredients.join(' + ') + ' = ' + name(puzzle.nameKey)
}

export const view = (model: Model, language: string = 'en'): Html => {
  const h = html<Message>()
  const puzzle = currentPuzzle(model)
  const placed = new Set(validPlacedPieceIds(model))
  const flying = new Set(validFlyingPieceIds(model))
  const complete = isPuzzleComplete(model)
  const shapeName = t(puzzle.nameKey, language)
  const n = new Intl.NumberFormat(normalizeLanguage(language))
  const control = (title: string, symbol: string, message: Message, style = 'btn-secondary') =>
    h.button([h.Class('btn ' + style), h.AriaLabel(title), h.Title(title), h.OnClick(message), h.Disabled(model.shuffling)],
      [h.span([h.AriaHidden(true)], [symbol])])
  const targetSvg = h.svg([h.Attribute('focusable', 'false'),
    h.Class('shape-workshop-target-svg'), h.ViewBox('0 0 240 200'), h.Attribute('role', 'img'),
    h.Attribute('aria-label', `${wt('shapeWorkshopPrompt', language)} ${shapeName}`),
    h.Attribute('aria-busy', String(flying.size > 0)),
  ], [
    h.path([h.Class('shape-workshop-outline'), h.D(geometryPath(puzzle.silhouette))], []),
    ...puzzle.pieces.map((piece, index) => h.path([
      h.D(geometryPath(piece.geometry)),
      ...(placed.has(index) ? [h.Fill(piece.color)] : []),
      h.Class(placed.has(index) ? 'shape-workshop-piece' : `shape-workshop-slot${flying.has(index) ? ' shape-workshop-slot--receiving' : ''}`),
      h.Style({ '--shape-workshop-color': piece.color }),
      h.DataAttribute('target-piece-index', index.toString()),
      ...(flying.has(index) ? [h.DataAttribute('flight-token', String(model.flyingPieceTokens[index]))] : []),
      h.Attribute('aria-hidden', 'true'),
    ], [])),
  ])

  const target = complete
    ? h.button([
        h.Class('shape-workshop-target shape-workshop-target--complete'), h.OnClick(ReplayPuzzle()),
        h.Attribute('aria-label', `${wt('shapeWorkshopReplay', language)}: ${shapeName}`), h.Key(`complete-${model.revision}`),
      ], [targetSvg])
    : h.div([h.Class('shape-workshop-target'), h.DataAttribute('port', '0'), h.Key(`building-${model.revision}`)], [targetSvg])

  return h.main([h.Key('shape-workshop'), h.Class('page shape-workshop-page'), h.OnMount({ name: 'workshopDrag', f: mountWorkshop }),
    h.DataAttribute('play-token', String(model.revision)), h.Attribute('aria-busy', String(model.shuffling))], [
    h.link([h.Rel('stylesheet'), h.Href(sceneStyle)]),
    h.div([h.Class('card shape-workshop-card'), h.DataAttribute('puzzle', puzzle.id)], [
      h.div([h.Class('shape-workshop-heading')], [
        h.div([], [
          h.h1([h.Class('title'), h.AriaLabel(wt('shapeWorkshopTitle', language))], [shapeName]),
          h.p([h.Class('shape-workshop-prompt')], [wt('shapeWorkshopPrompt', language)]),
        ]),
        h.span([h.Class('shape-workshop-progress'), h.Attribute('dir', 'ltr')], [`${wt('shapeWorkshopRound', language)} ${n.format(normalizePuzzleIndex(model.roundIndex) + 1)}/${n.format(WORKSHOP_PUZZLES.length)}`]),
      ]),
      target,
      h.div([h.Class('shape-workshop-status'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite')], complete
        ? [
            h.span([h.Class('shape-workshop-identity-icon'), h.Attribute('aria-hidden', 'true')], [puzzle.icon]),
            h.div([], [
              h.strong([h.Attribute('dir', 'ltr')], [puzzleEquation(puzzle, language)]),
              h.div([h.Class('shape-workshop-complete-text')], [wt('shapeWorkshopComplete', language)]),
            ]),
          ]
        : [
            h.span([h.Class('shape-workshop-prompt')], [wt('shapeWorkshopTapPiece', language)]),
            ...puzzle.pieces.map((piece, index) => h.span([h.Class('shape-workshop-pip'), h.AriaHidden(true),
              h.Style({ backgroundColor: placed.has(index) || flying.has(index) ? piece.color : 'var(--cell-bg)' })], [])),
            h.span([h.Class('shape-workshop-piece-count'), h.Attribute('dir', 'ltr')], [`${n.format(placed.size + flying.size)}/${n.format(puzzle.pieces.length)}`]),
          ]),
      h.div([h.Class('shape-workshop-tray'), h.Key('tray-' + model.revision),
        h.Style({ '--cols': String(puzzle.pieces.length <= 4 ? puzzle.pieces.length : Math.ceil(puzzle.pieces.length / 2)) }),
        h.Attribute('role', 'group'), h.Attribute('aria-label', wt('shapeWorkshopTapPiece', language)), h.Attribute('aria-busy', String(flying.size > 0))], [
        ...puzzle.pieces.map((piece, index) => h.button([
          h.Class(`shape-workshop-piece-button${flying.has(index) ? ' shape-workshop-piece-button--flying' : ''}`), h.OnClick(TapPiece({ index })), h.Disabled(model.shuffling || placed.has(index) || flying.has(index)),
          h.DataAttribute('piece', String(index)), h.DataAttribute('place', '-1'),
          h.DataAttribute('multitouch-revision', String(model.revision)),
          h.Attribute('aria-pressed', String(placed.has(index) || flying.has(index))), h.Attribute('aria-label', `${wt('shapeWorkshopTapPiece', language)} ${n.format(index + 1)} · ${t(piece.nameKey, language)}`),
          h.DataAttribute('piece-index', index.toString()), h.Style({ '--shape-workshop-color': piece.color }),
        ], [
          h.svg([h.Class('shape-workshop-piece-svg'), h.Attribute('focusable', 'false'), h.ViewBox(paddedViewBox(piece.geometry)), h.Attribute('aria-hidden', 'true')], [
            h.path([h.D(geometryPath(piece.geometry))], []),
          ]),
        ])),
      ]),
      h.div([h.Class('shape-workshop-actions')], [
        control(wt('shapeWorkshopPrevious', language), '◀', PreviousPuzzle()),
        control(wt('shapeWorkshopReplay', language), '↺', ReplayPuzzle()),
        control(t('shapeWorkshopShuffle', language), '🎲', Shuffle()),
        control(wt('shapeWorkshopNext', language), '▶', NextPuzzle(), 'btn-primary'),
      ]),
    ]),
  ])
}
