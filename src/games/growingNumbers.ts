import { Effect, Match as M, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { html, type Html } from 'foldkit/html'
import { m } from 'foldkit/message'
import sceneStyle from '../styles/growingNumbers.css?url'

import { boing, chime } from '../audio'
import { normalizeLanguage, t, type StringKey } from '../i18n'
import { speak, type SpeechOptions } from '../speech'
import {
  answerFor, cellBounds, cellKey, cellsForTotal, equationFor, figureViewBox, finalTotalFor, growthCells, growthPieceCells,
  normalizedPuzzleIndex, previousTotalFor, puzzleAt, PUZZLES, sequenceTermAt, spatiallySortedCells, type UnitCell,
} from './growingNumbersDomain'
import { clearCardViews, exploreHistory, ink } from './growingNumbersCards'

export * from './growingNumbersDomain'

export interface FlightRect {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

export interface FlightPlacement {
  readonly startX: number
  readonly startY: number
  readonly deltaX: number
  readonly deltaY: number
  readonly width: number
  readonly height: number
  readonly startScale: number
}

const FLIGHT_DURATION_MS = 620
const FLIGHT_STAGGER_MS = 18

export const flightDelayFor = (index: number): number =>
  Math.max(0, Math.floor(index)) * FLIGHT_STAGGER_MS

export const flightPlacementFor = (source: FlightRect, target: FlightRect): FlightPlacement => {
  const width = Math.max(1, target.width)
  const height = Math.max(1, target.height)
  const sourceWidth = Math.max(1, source.width)
  const sourceHeight = Math.max(1, source.height)
  const startX = source.left + source.width / 2
  const startY = source.top + source.height / 2
  return {
    startX,
    startY,
    deltaX: target.left + target.width / 2 - startX,
    deltaY: target.top + target.height / 2 - startY,
    width,
    height,
    startScale: Math.max(.25, Math.min(2.5, (sourceWidth / width + sourceHeight / height) / 2)),
  }
}

export const GameStatus = S.Union([S.Literal('choosing'), S.Literal('wrong'), S.Literal('correct')])
export type GameStatus = typeof GameStatus.Type

export const GameMode = S.Literals(['explore', 'quiz'])
export type GameMode = typeof GameMode.Type

const modeDetails = {
  explore: { label: 'growingNumbersExplore', icon: '🔢' },
  quiz: { label: 'growingNumbersQuiz', icon: '🧩' },
} as const satisfies Record<GameMode, { label: StringKey; icon: string }>

export const Model = S.Struct({
  puzzleIndex: S.Number,
  status: GameStatus,
  selectedAnswer: S.Number,
  animationPending: S.Boolean,
  animationToken: S.Number,
  mode: GameMode,
  revealedTermCounts: S.Array(S.Number),
})
export type Model = typeof Model.Type

export const init: Model = {
  puzzleIndex: 0, status: 'choosing', selectedAnswer: -1, animationPending: false, animationToken: 0,
  mode: 'explore', revealedTermCounts: PUZZLES.map(() => 1),
}

export const SoundPlayed = m('GrowingNumbersSoundPlayed')
export const SelectedSequence = m('GrowingNumbersSelectedSequence', { index: S.Int })
export const ChooseGrowth = m('GrowingNumbersChooseGrowth', { amount: S.Number })
export const FinishGrowth = m('GrowingNumbersFinishGrowth', { puzzleIndex: S.Number, token: S.Number })
type FinishGrowthMessage = typeof FinishGrowth.Type
export const NextPuzzle = m('GrowingNumbersNextPuzzle')
export const PreviousPuzzle = m('GrowingNumbersPreviousPuzzle')
export const SetMode = m('GrowingNumbersSetMode', { mode: GameMode })
export const RevealNext = m('GrowingNumbersRevealNext')
export const Restart = m('GrowingNumbersRestart')
const scrollPayload = { puzzleIndex: S.Int, revealedTermCount: S.Int, token: S.Int }
export const SequenceScrolled = m('GrowingNumbersSequenceScrolled', scrollPayload)
export const Message = S.Union([ChooseGrowth, FinishGrowth, NextPuzzle, PreviousPuzzle, SetMode, RevealNext, Restart, SequenceScrolled, SoundPlayed, SelectedSequence])
export type Message = typeof Message.Type

export const ScrollToNewest = Command.define(
  'GrowingNumbersScrollToNewest', scrollPayload, SequenceScrolled,
)(args => Effect.gen(function* () {
  yield* Render.afterCommit
  const sequence = globalThis.document?.querySelector<HTMLElement>(
    '.growing-numbers-sequence--explore[data-puzzle-index="' + args.puzzleIndex +
    '"][data-revealed-term-count="' + args.revealedTermCount + '"][data-animation-token="' + args.token + '"]',
  )
  if (sequence) {
    const left = Math.max(0, sequence.scrollWidth - sequence.clientWidth)
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    // Repeated smooth scrolls can keep restarting before the previous
    // card has arrived. Catch up once the last card is out of sight.
    const width = sequence.lastElementChild?.clientWidth ?? 0
    const behind = width > 0 && left - sequence.scrollLeft > width * 1.5
    if (typeof sequence.scrollTo === 'function') sequence.scrollTo({ left, behavior: reduced || behind ? 'instant' : 'smooth' })
    else sequence.scrollLeft = left
    if (!reduced && sequence.clientWidth && sequence.querySelector('[data-growing]')) yield* Effect.sleep(1120)
  }
  return SequenceScrolled(args)
}).pipe(Effect.catchCause(() => Effect.succeed(SequenceScrolled(args)))))

export const FlyGrowth = Command.define(
  'GrowingNumbersFlyGrowth',
  { puzzleIndex: S.Number, amount: S.Number, token: S.Number },
  FinishGrowth,
)(({ puzzleIndex, token }) => Effect.gen(function* () {
  yield* Render.afterCommit
  return yield* Effect.callback<FinishGrowthMessage>((resume) => {
    const layer = globalThis.document?.querySelector<HTMLElement>(`.growing-numbers-flight-layer[data-puzzle-index="${puzzleIndex}"][data-animation-token="${token}"]`)
    const card = layer?.closest('.growing-numbers-card')
    const flightDots = Array.from(layer?.querySelectorAll<HTMLElement>('.growing-numbers-flight-dot') ?? [])
    const sourceDots = Array.from(card?.querySelectorAll<Element>('.growing-numbers-answer--adding .growing-numbers-dot--choice') ?? [])
    const targetDots = Array.from(card?.querySelectorAll<Element>('.growing-numbers-target .growing-numbers-dot--arriving') ?? [])
    const sourceButton = card?.querySelector<Element>('.growing-numbers-answer--adding')
    let timeoutId: number | undefined
    let finished = false
    let lastFlight: HTMLElement | undefined

    const cleanup = (): void => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
      lastFlight?.removeEventListener('animationend', finish)
    }
    const finish = (): void => {
      if (finished) return
      finished = true
      cleanup()
      resume(Effect.succeed(FinishGrowth({ puzzleIndex, token })))
    }

    const reducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!layer || !sourceButton || flightDots.length === 0 || sourceDots.length !== flightDots.length || targetDots.length !== flightDots.length || reducedMotion) {
      finish()
      return Effect.sync(cleanup)
    }

    const sourceRects = sourceDots.map(dot => dot.getBoundingClientRect())
    const targetRects = targetDots.map(dot => dot.getBoundingClientRect())
    const missingGeometry = [...sourceRects, ...targetRects].some(rect => rect.width <= 0 || rect.height <= 0)
    if (missingGeometry) {
      finish()
      return Effect.sync(cleanup)
    }

    for (const [index, flight] of flightDots.entries()) {
      const placement = flightPlacementFor(sourceRects[index]!, targetRects[index]!)
      flight.style.setProperty('--flight-start-x', `${placement.startX}px`)
      flight.style.setProperty('--flight-start-y', `${placement.startY}px`)
      flight.style.setProperty('--flight-delta-x', `${placement.deltaX}px`)
      flight.style.setProperty('--flight-delta-y', `${placement.deltaY}px`)
      flight.style.setProperty('--flight-width', `${placement.width}px`)
      flight.style.setProperty('--flight-height', `${placement.height}px`)
      flight.style.setProperty('--flight-start-scale', String(placement.startScale))
    }

    lastFlight = flightDots.at(-1)
    lastFlight?.addEventListener('animationend', finish)
    layer.classList.add('growing-numbers-flight-layer--ready')
    const lastDelay = flightDelayFor(flightDots.length - 1)
    timeoutId = window.setTimeout(finish, FLIGHT_DURATION_MS + lastDelay + 250)
    return Effect.sync(cleanup)
  })
}).pipe(Effect.catchCause(() => Effect.succeed(FinishGrowth({ puzzleIndex, token })))))

export const normalizedRevealedTermCounts = (model: Pick<Model, 'revealedTermCounts'>): number[] =>
  PUZZLES.map((_, index) => {
    const count = model.revealedTermCounts[index]
    if (count === undefined || !Number.isFinite(count)) return 1
    const normalized = Math.trunc(count)
    return Number.isSafeInteger(normalized) ? Math.max(1, normalized) : 1
  })

export const normalizedRevealedTermCount = (model: Pick<Model, 'puzzleIndex' | 'revealedTermCounts'>): number =>
  normalizedRevealedTermCounts(model)[normalizedPuzzleIndex(model.puzzleIndex)]!

const resetPuzzle = (model: Model, puzzleIndex: number): Model => ({
  puzzleIndex: normalizedPuzzleIndex(puzzleIndex),
  status: 'choosing',
  selectedAnswer: -1,
  animationPending: false,
  animationToken: Math.max(0, Math.trunc(model.animationToken)) + 1,
  mode: model.mode,
  revealedTermCounts: normalizedRevealedTermCounts(model),
})

export const interrupt = (model: Model): Model => ({
  ...model, animationPending: false, animationToken: model.animationToken + 1,
})

const spokenNumber = (value: number, language: string): string => {
  try { return new Intl.NumberFormat(language).format(value) } catch { return String(value) }
}

const navigationCommands = (
  model: Model,
  language: string,
  muted: boolean,
  speech: SpeechOptions,
): ReadonlyArray<Command.Command<Message>> =>
  [
    ...(model.mode === 'explore' && normalizedRevealedTermCount(model) > 1
      ? [ScrollToNewest({ puzzleIndex: model.puzzleIndex, revealedTermCount: normalizedRevealedTermCount(model), token: model.animationToken })]
      : []),
    ...(muted ? [] : [speak(t(puzzleAt(model.puzzleIndex).labelKey, language), SoundPlayed(), { ...speech, lang: language })]),
  ]

export const update = (
  model: Model,
  message: Message,
  language: string = 'en',
  muted: boolean = true,
  speech: SpeechOptions = {},
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  return M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      GrowingNumbersSelectedSequence: message => {
        if (!Number.isInteger(message.index) || !PUZZLES[message.index] || model.puzzleIndex === message.index) return [model, []]
        const next = resetPuzzle(model, message.index)
        return [next, navigationCommands(next, language, muted, speech)]
      },
      GrowingNumbersChooseGrowth: message => {
        if (model.mode !== 'quiz' || model.status === 'correct') return [model, []]
        const puzzle = puzzleAt(model.puzzleIndex)
        if (!puzzle.candidates.includes(message.amount)) return [model, []]
        const correct = message.amount === answerFor(puzzle)
        const animationToken = correct ? Math.max(0, Math.trunc(model.animationToken)) + 1 : model.animationToken
        const feedback = t(correct ? 'growingNumbersCorrect' : 'growingNumbersTryAgain', language)
        const audioCommands: ReadonlyArray<Command.Command<Message>> = muted
          ? []
          : [
              correct ? chime(SoundPlayed()) : boing(SoundPlayed()),
              speak(feedback, SoundPlayed(), { ...speech, lang: language }),
            ]
        return [
          { ...model, selectedAnswer: message.amount, status: correct ? 'correct' : 'wrong', animationPending: correct, animationToken },
          correct ? [FlyGrowth({ puzzleIndex: model.puzzleIndex, amount: message.amount, token: animationToken }), ...audioCommands] : audioCommands,
        ]
      },
      GrowingNumbersFinishGrowth: message => model.status === 'correct' && model.animationPending &&
          message.puzzleIndex === model.puzzleIndex && message.token === model.animationToken
          ? [{ ...model, animationPending: false }, []]
          : [model, []],
      GrowingNumbersNextPuzzle: () => {
        const next = resetPuzzle(model, model.puzzleIndex + 1)
        return [next, navigationCommands(next, language, muted, speech)]
      },
      GrowingNumbersPreviousPuzzle: () => {
        const next = resetPuzzle(model, model.puzzleIndex - 1)
        return [next, navigationCommands(next, language, muted, speech)]
      },
      GrowingNumbersSetMode: message => {
        if (!S.is(GameMode)(message.mode)) return [model, []]
        const label = t(modeDetails[message.mode].label, language)
        const speechCommands = muted ? [] : [speak(label, SoundPlayed(), { ...speech, lang: language })]
        if (message.mode === model.mode) return [model, speechCommands]
        const revealedTermCount = normalizedRevealedTermCount(model)
        const next = { ...resetPuzzle(model, model.puzzleIndex), mode: message.mode }
        const scrollCommands = message.mode === 'explore' && revealedTermCount > 1
          ? [ScrollToNewest({ puzzleIndex: next.puzzleIndex, revealedTermCount, token: next.animationToken })]
          : []
        return [next, [...scrollCommands, ...speechCommands]]
      },
      GrowingNumbersRevealNext: () => {
        if (model.mode !== 'explore') return [model, []]
        const puzzle = puzzleAt(model.puzzleIndex)
        const current = normalizedRevealedTermCount(model)
        const revealedTermCount = current + 1
        const puzzleIndex = normalizedPuzzleIndex(model.puzzleIndex)
        const revealedTermCounts = normalizedRevealedTermCounts(model)
        revealedTermCounts[puzzleIndex] = revealedTermCount
        const next = { ...model, puzzleIndex, revealedTermCounts, animationPending: true, animationToken: model.animationToken + 1 }
        const total = sequenceTermAt(puzzle.kind, revealedTermCount - 1)
        if (!Number.isSafeInteger(total)) return [model, []]
        return [next, [
          ScrollToNewest({ puzzleIndex, revealedTermCount, token: next.animationToken }),
          ...(muted ? [] : [speak(spokenNumber(total, language), SoundPlayed(), { ...speech, lang: language })]),
        ]]
      },
      GrowingNumbersRestart: () => {
        const next = resetPuzzle(model, model.puzzleIndex)
        if (model.mode === 'quiz') return [next, []]
        const revealedTermCounts = [...next.revealedTermCounts]
        revealedTermCounts[next.puzzleIndex] = 1
        return [{ ...next, revealedTermCounts }, []]
      },
      GrowingNumbersSequenceScrolled: message => model.mode === 'explore' && model.animationPending && message.token === model.animationToken &&
          message.puzzleIndex === model.puzzleIndex && message.revealedTermCount === normalizedRevealedTermCount(model)
          ? [{ ...model, animationPending: false }, []] : [model, []],
      GrowingNumbersSoundPlayed: () => [model, []],
    }),
  )
}

// On re-entry or rotation the number of visible cards may change. Only
// real changes of width should interrupt browsing through the older cards.
export const followHistory = (host: Element) => {
  let lastWidth = 0
  const align = () => {
    const list = host.querySelector<HTMLElement>('.growing-numbers-sequence--explore')
    if (!list || !list.clientWidth || lastWidth === list.clientWidth) return
    lastWidth = list.clientWidth
    const left = Math.max(0, list.scrollWidth - list.clientWidth)
    if (list.scrollTo) list.scrollTo({ left, behavior: 'instant' })
    else list.scrollLeft = left
  }
  align()
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(align) : undefined
  observer?.observe(host)
  return () => { observer?.disconnect(); clearCardViews() }
}
const mountHistory = (host: Element): Stream.Stream<Message> => Stream.callback(() => Effect.gen(function* () {
  yield* Render.afterCommit
  yield* Effect.acquireRelease(Effect.sync(() => followHistory(host)), cleanup => Effect.sync(cleanup))
  return yield* Effect.never
}))

export const view = (model: Model, language: string = 'en') => {
  const h = html<Message>()
  const frame = (content: readonly Html[]) => h.main([h.Key('growing-numbers'), h.Class('page growing-numbers-page')], [
    h.link([h.Rel('stylesheet'), h.Href(sceneStyle)]),
    h.div([h.Class('card growing-numbers-card'), h.OnMount({ name: 'growingHistory', f: mountHistory })], [
      h.div([h.Class('growing-numbers-heading')], [
        h.h1([h.Class('title')], [t('growingNumbersTitle', language)]),
        h.div([h.Class('growing-numbers-modes'), h.Attribute('role', 'group'), h.AriaLabel(t('growingNumbersTitle', language))],
          [...GameMode.literals.map(mode => h.button([
            h.Class(`growing-numbers-mode${model.mode === mode ? ' growing-numbers-mode--active' : ''}`),
            h.Type('button'), h.AriaLabel(t(modeDetails[mode].label, language)), h.AriaPressed(String(model.mode === mode)),
            h.OnClick(SetMode({ mode })),
          ], [h.span([h.AriaHidden(true)], [modeDetails[mode].icon])])), h.button([
            h.Class('growing-numbers-mode'), h.Type('button'),
            h.AriaLabel(t('growingNumbersRestart', language)),
            h.OnClick(Restart()),
            h.Disabled(model.mode === 'explore' ? normalizedRevealedTermCount(model) === 1 : model.status === 'choosing'),
          ], [h.span([h.AriaHidden(true)], ['↺'])])]),
      ]),
      ...content,
    ]),
  ])

  const numbers = new Intl.NumberFormat(normalizeLanguage(language))

  const puzzle = puzzleAt(model.puzzleIndex)
  const priorCells = cellsForTotal(puzzle.kind, previousTotalFor(puzzle))
  const nextCells = cellsForTotal(puzzle.kind, finalTotalFor(puzzle))
  const newCells = spatiallySortedCells(growthCells(puzzle))
  const sequenceViewBox = figureViewBox(nextCells)
  const answerLayouts = puzzle.candidates.map(amount => spatiallySortedCells(growthPieceCells(puzzle.kind, amount)))
  const answerBounds = answerLayouts.reduce((bounds, cells) => {
    const next = cellBounds(cells)
    return { width: Math.max(bounds.width, next.width), height: Math.max(bounds.height, next.height) }
  }, { width: 1, height: 1 })
  const answerViewBox = `0 0 ${answerBounds.width * 20} ${answerBounds.height * 20}`
  const plot = (viewBox: string, spread: boolean) => {
    const [left = 0, top = 0, width = 20, height = 20] = viewBox.split(' ').map(Number)
    return {
      attrs: [h.Class('growing-numbers-figure'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
        ...(spread ? [h.Attribute('data-spread', ''), h.Style({ '--dot-cols': String(width / 20), '--dot-rows': String(height / 20) })] : [h.ViewBox(viewBox)])],
      dot: (cell: UnitCell, className: string, key: string, flightIndex?: number) => {
        const x = cell.x * 20 + 10
        const y = cell.y * 20 + 10
        return h.circle([
          h.Key(key), h.Class(className), h.R('8'),
          h.Cx(spread ? `${100 * (x - left) / width}%` : String(x)),
          h.Cy(spread ? `${100 * (y - top) / height}%` : String(y)),
          ...(flightIndex === undefined ? [] : [h.Style({ '--flight-delay': `${flightDelayFor(flightIndex)}ms` })]),
        ], [])
      },
    }
  }
  const keepShape = ['squares', 'rectangles', 'triangles', 'centeredSquares', 'centeredHexagons'].includes(puzzle.kind)
  const quizPlot = plot(sequenceViewBox, !keepShape)
  const figure = (cells: readonly UnitCell[], className: string, viewBox: string) => {
    const diagram = plot(viewBox, !keepShape)
    return h.svg(diagram.attrs, cells.map((cell, index) => diagram.dot(cell, className, `${cellKey(cell)}:${index}`)))
  }
  const quiz = model.mode === 'quiz'
  if (quiz) clearCardViews()
  const flying = quiz && model.status === 'correct' && model.animationPending
  const complete = quiz && model.status === 'correct' && !model.animationPending
  const locked = quiz && model.status === 'correct'
  const revealedTermCount = normalizedRevealedTermCount(model)
  const puzzleIndex = normalizedPuzzleIndex(model.puzzleIndex)

  const total = sequenceTermAt(puzzle.kind, revealedTermCount - 1)
  const previous = revealedTermCount > 1 ? sequenceTermAt(puzzle.kind, revealedTermCount - 2) : 0
  const latestDelta = total - previous
  const more = Number.isSafeInteger(sequenceTermAt(puzzle.kind, revealedTermCount))
  return frame([
      h.div([h.Class('growing-numbers-toolbar')], [
        h.button([h.Class('growing-numbers-previous'), h.Type('button'),
          h.AriaLabel(t('growingNumbersPrevious', language)), h.OnClick(PreviousPuzzle())],
        [h.span([h.AriaHidden(true)], ['◀'])]),
        h.select([h.Class('growing-numbers-level'), h.AriaLabel(t('growingNumbersTitle', language)),
          h.Value(String(puzzleIndex)), h.OnChange(value => SelectedSequence({ index: Number(value) }))],
        PUZZLES.map((item, index) => h.option([h.Value(String(index)), h.Selected(index === puzzleIndex)], [t(item.labelKey, language)]))),
        h.button([h.Class('growing-numbers-next'), h.Type('button'),
          h.AriaLabel(t('growingNumbersNext', language)), h.OnClick(NextPuzzle())],
        [h.span([h.AriaHidden(true)], ['▶'])]),
      ]),
      h.ol([
        h.Class(`growing-numbers-sequence ${quiz ? 'growing-numbers-sequence--quiz' : 'growing-numbers-sequence--explore'}`),
        h.AriaLabel(t(quiz ? 'growingNumbersPrompt' : 'growingNumbersExplorePrompt', language)),
        ...(quiz ? [] : [h.Attribute('aria-live', 'polite'), h.Attribute('aria-relevant', 'additions'), h.Attribute('tabindex', '0')]),
        h.Attribute('dir', 'ltr'),
        h.DataAttribute('puzzle-index', String(puzzleIndex)),
        h.DataAttribute('revealed-term-count', String(revealedTermCount)),
        h.DataAttribute('animation-token', String(model.animationToken)),
        h.Style({ '--growing-numbers-columns': String(puzzle.terms.length) }), h.Key(`${puzzle.kind}-${model.mode}`),
      ], [
        ...(quiz
          ? [
              ...puzzle.terms.slice(0, -1).map((total, index) => h.li([h.Class('growing-numbers-term'), h.Key(`${puzzle.kind}:${index}`)], [
                figure(cellsForTotal(puzzle.kind, total), 'growing-numbers-dot', sequenceViewBox),
                h.span([h.Class('growing-numbers-total')], [numbers.format(total)]),
              ])),
              h.li([
                h.Class(`growing-numbers-term growing-numbers-target${flying ? ' growing-numbers-target--flying' : complete ? ' growing-numbers-target--complete' : ''}`),
                h.Key(`${puzzle.kind}:${model.status}:${model.animationPending}`),
                h.Attribute('aria-busy', flying ? 'true' : 'false'),
              ], [
                h.svg(quizPlot.attrs, [
                  ...priorCells.map((cell, index) => quizPlot.dot(cell, 'growing-numbers-dot growing-numbers-dot--old', `old:${cellKey(cell)}:${index}`)),
                  ...newCells.map((cell, index) => quizPlot.dot(
                    cell,
                    flying
                      ? 'growing-numbers-dot growing-numbers-dot--arriving'
                      : complete
                        ? 'growing-numbers-dot growing-numbers-dot--new'
                        : 'growing-numbers-dot growing-numbers-dot--ghost',
                    `new:${cellKey(cell)}:${index}`,
                    flying ? index : undefined,
                  )),
                ]),
                h.span([h.Class('growing-numbers-total')], [complete ? numbers.format(finalTotalFor(puzzle)) : '?']),
              ]),
            ]
          : exploreHistory(puzzle.kind, revealedTermCount, model.animationPending, numbers)),
      ]),
      !quiz ? h.div([h.Class('growing-numbers-sum'), h.Dir('ltr')], [
        ...(previous ? [numbers.format(previous), latestDelta ? ' + ' : ' = ',
          ...(latestDelta ? [h.span([h.Style({ '--ink': ink(revealedTermCount - 1) })], [numbers.format(latestDelta)]), ' = '] : []),
        ] : []), numbers.format(total),
      ]) : null,
      quiz ? h.div([h.Class('growing-numbers-answers'), h.Attribute('role', 'group'), h.AriaLabel(t('growingNumbersPrompt', language))], [
        ...puzzle.candidates.map((amount, index) => h.button([
          h.Class(`growing-numbers-answer${model.selectedAnswer === amount && model.status === 'wrong' ? ' growing-numbers-answer--wrong' : ''}${flying && amount === answerFor(puzzle) ? ' growing-numbers-answer--adding' : ''}${complete && amount === answerFor(puzzle) ? ' growing-numbers-answer--correct' : ''}`),
          h.OnClick(ChooseGrowth({ amount })), h.Disabled(locked), h.AriaLabel('+ ' + numbers.format(amount)), h.AriaPressed(model.selectedAnswer === amount ? 'true' : 'false'), h.DataAttribute('answer', String(amount)), h.Key(`${puzzle.kind}:${amount}`),
        ], [
          figure(answerLayouts[index] ?? [], 'growing-numbers-dot growing-numbers-dot--choice', answerViewBox),
          h.span([h.Class('growing-numbers-answer-number'), h.Dir('ltr')], ['+' + numbers.format(amount)]),
        ])),
      ]) : null,
      flying ? h.div([
        h.Class('growing-numbers-flight-layer'),
        h.Attribute('aria-hidden', 'true'),
        h.DataAttribute('puzzle-index', String(model.puzzleIndex)),
        h.DataAttribute('animation-token', String(model.animationToken)),
        h.Key(`${puzzle.kind}:${model.puzzleIndex}:${model.animationToken}:flight`),
      ], newCells.map((cell, index) => h.span([
        h.Class('growing-numbers-flight-dot'),
        h.DataAttribute('flight-index', String(index)),
        h.DataAttribute('target-x', String(cell.x)),
        h.DataAttribute('target-y', String(cell.y)),
        h.Style({ '--flight-delay': `${flightDelayFor(index)}ms` }),
        h.Key(`flight:${cellKey(cell)}:${index}`),
      ], []))) : null,
      !quiz ? h.button([
        h.Class('btn btn-primary growing-numbers-reveal'), h.Type('button'),
        h.AriaLabel(t('growingNumbersRevealNext', language)),
        h.OnClick(RevealNext()), h.Disabled(!more),
      ], [h.svg([h.ViewBox('0 0 48 48'), h.Width('54%'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.path([h.D('M24 8V40M8 24H40'), h.Stroke('currentColor'), h.StrokeWidth('6'), h.StrokeLinecap('round')], []),
      ])]) : null,
      quiz ? h.div([h.Class('growing-numbers-feedback'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite')], [
        quiz && model.status === 'wrong' ? t('growingNumbersTryAgain', language) : quiz && complete ? t('growingNumbersCorrect', language) : '',
      ]) : null,
      quiz ? h.div([h.Class('growing-numbers-equation'), h.Dir('ltr')], [complete ? equationFor(puzzle) : '\u00a0']) : null,
  ])
}
