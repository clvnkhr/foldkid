import { Effect, Match as M, pipe, Schema as S } from 'effect'
import { Command } from 'foldkit'
import { Html, html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { captureAudioFeedbackValidity, playTone, playToneSequence } from '../../audio'
import { t } from '../../i18n'

const TILE_COUNT = 4

export const Model = S.Struct({
  score: S.Number,
  highScore: S.Number,
  sequence: S.Array(S.Number),
  showIndex: S.Number,
  gameState: S.Union([S.Literal('idle'), S.Literal('showing'), S.Literal('playing'), S.Literal('ended')]),
  playerIndex: S.Number,
  wrongTile: S.Number,
})
export type Model = typeof Model.Type

export const init: Model = {
  score: 0,
  highScore: 0,
  sequence: [],
  showIndex: -1,
  gameState: 'idle',
  playerIndex: 0,
  wrongTile: -1,
}

export const ClickedTile = m('PatClickedTile', { index: S.Number })
export const StartGame = m('PatStartGame')
export const SoundPlayed = m('PatSoundPlayed')
export const ShowTile = m('PatShowTile', { idx: S.Number })
export const StartPlaying = m('PatStartPlaying')

export const Message = S.Union([ClickedTile, StartGame, SoundPlayed, ShowTile, StartPlaying])
export type Message = typeof Message.Type

const rng = (n: number): number => Math.floor(Math.random() * n)

const genSeq = (len: number): number[] =>
  Array.from({ length: len }, () => rng(TILE_COUNT))

const TILE_FREQUENCIES = [523, 659, 784, 1047]
const TILE_FLASH_MS = 500
const DELAY_BEFORE_SHOW_MS = 300

const ascend = <Msg>(msg: Msg) => ({
  name: 'PlayAscend' as const,
  effect: playTone(660, 0.15, 'sine').pipe(Effect.as(msg)),
})

const descend = <Msg>(msg: Msg) => ({
  name: 'PlayDescend' as const,
  effect: playTone(220, 0.4, 'triangle').pipe(Effect.as(msg)),
})

const correct = <Msg>(msg: Msg) => ({
  name: 'PlayCorrect' as const,
  effect: playToneSequence([
    { frequency: 523, offset: 0, duration: 0.07, type: 'triangle' },
    { frequency: 659, offset: 0.07, duration: 0.07, type: 'triangle' },
    { frequency: 784, offset: 0.14, duration: 0.15, type: 'triangle' },
  ]).pipe(Effect.as(msg)),
})

const buildShowCommands = (seq: number[], muted: boolean): ReadonlyArray<Command.Command<Message>> => {
  const cmds: Command.Command<Message>[] = []
  for (let i = 0; i < seq.length; i++) {
    const tile = seq[i] as number
    cmds.push({
      name: `ShowTile${i}` as const,
      effect: Effect.gen(function* () {
        const current = captureAudioFeedbackValidity()
        yield* Effect.sleep(DELAY_BEFORE_SHOW_MS + i * TILE_FLASH_MS)
        if (!muted && current() && typeof document !== 'undefined' && document.querySelector('.pat-grid')) {
          yield* playTone(TILE_FREQUENCIES[tile]!, 0.15, 'sine')
        }
        return ShowTile({ idx: i })
      }),
    })
  }
  cmds.push({
    name: 'StartPlaying' as const,
    effect: pipe(
      Effect.sleep(DELAY_BEFORE_SHOW_MS + seq.length * TILE_FLASH_MS),
      Effect.as(StartPlaying()),
    ),
  })
  return cmds
}

const tileSound = <Msg>(tile: number, msg: Msg) => ({
  name: `PlayTile${tile}` as const,
  effect: playTone(TILE_FREQUENCIES[tile]!, 0.15, 'sine').pipe(Effect.as(msg)),
})

export const update = (
  model: Model,
  message: Message,
  muted: boolean = false,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      PatStartGame: () => {
        const seq = genSeq(3)
        const next: Model = { ...init, sequence: seq, gameState: 'showing', highScore: model.highScore }
        return [next, [...(muted ? [] : [ascend(SoundPlayed())]), ...buildShowCommands(seq, muted)]]
      },
      PatShowTile: (msg) => {
        if (model.gameState !== 'showing') return [model, []]
        const next: Model = { ...model, showIndex: msg.idx }
        return [next, []]
      },
      PatStartPlaying: () => {
        if (model.gameState !== 'showing') return [model, []]
        const next: Model = { ...model, gameState: 'playing', showIndex: -1, playerIndex: 0, wrongTile: -1 }
        return [next, []]
      },
      PatClickedTile: (msg) => {
        if (model.gameState !== 'playing') return [model, []]
        const i = msg.index
        if (i < 0 || i >= TILE_COUNT) return [model, []]
        const expected = model.sequence[model.playerIndex]
        if (expected === undefined) return [model, []]
        if (i !== expected) {
          const next: Model = { ...model, gameState: 'ended', wrongTile: i, highScore: Math.max(model.highScore, model.score) }
          return [next, muted ? [] : [descend(SoundPlayed())]]
        }
        const nextIdx = model.playerIndex + 1
        if (nextIdx >= model.sequence.length) {
          const newSeq = [...model.sequence, rng(TILE_COUNT)]
          const newScore = model.score + 1
          const next: Model = { ...model, score: newScore, highScore: Math.max(model.highScore, newScore), sequence: newSeq, gameState: 'showing', playerIndex: 0, wrongTile: -1 }
          return [next, [...(muted ? [] : [correct(SoundPlayed())]), ...buildShowCommands(newSeq, muted)]]
        }
        const playNext: Model = { ...model, playerIndex: nextIdx, wrongTile: -1 }
        return [playNext, muted ? [] : [tileSound(i, SoundPlayed())]]
      },
      PatSoundPlayed: () => [model, []],
    }),
  )

const colors = ['colorRed', 'colorGreen', 'colorBlue', 'colorYellow'] as const
const symbols = [
  'M24 40L7 23C-3 10 13 0 24 13C35 0 51 10 41 23Z',
  'M24 5L43 24L24 43L5 24Z',
  'M24 6a18 18 0 1 1-.1 0Z',
  'M24 4L30 17L44 19L34 29L36 43L24 36L12 43L14 29L4 19L18 17Z',
] as const

export const view = (model: Model, language: string = 'en'): Html => {
  const h = html<Message>()
  const number = new Intl.NumberFormat(language)
  const showing = model.gameState === 'showing'
  const active = showing ? model.sequence[model.showIndex] : undefined
  const mark = (i: number) => h.svg([
    h.ViewBox('0 0 48 48'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
    h.Fill('#fffdf4'), h.Attribute('stroke', '#fffdf4'), h.Attribute('stroke-width', '4'),
    h.Attribute('stroke-linejoin', 'round'),
  ], [h.path([h.D(symbols[i]!)], [])])

  return h.div([h.Class('page')], [
    h.div([h.Class('card pat-card')], [
      h.h1([h.Class('title')], [t('patternTitle', language)]),
      model.gameState === 'idle' || model.gameState === 'ended'
        ? h.div([h.Class('pat-start')], [
            h.div([h.Class('pat-tiles pat-preview'), h.AriaHidden(true)], colors.map((_, i) =>
              h.div([h.Class('pat-tile pat-tile--' + i)], [mark(i)]),
            )),
            model.gameState === 'ended'
              ? h.p([h.Class('pat-gameover')], [t('patternGameOver', language)])
              : h.p([h.Class('pat-tapstart')], [t('patternTapStart', language)]),
            model.gameState === 'ended'
              ? h.p([h.Class('pat-final-score'), h.Role('status'), h.Attribute('aria-live', 'polite')], [
                  `${t('patternScore', language)} ${number.format(model.score)}`,
                  model.score > 0 && model.score >= model.highScore ? ` 🏆 ${t('patternNewHighScore', language)}` : '',
                ])
              : null,
            h.button([h.OnClick(StartGame()), h.Class('btn btn-primary pat-start-btn')], [
              model.gameState === 'ended' ? t('patternPlayAgain', language) : t('patternStart', language),
            ]),
          ])
        : h.div([h.Class('pat-grid')], [
            h.div([h.Class('pat-header')], [
              h.span([h.Class('pat-round')], [t('patternRound', language), ' ', number.format(model.score + 1)]),
              h.span([h.Class('pat-turn'), h.Role('status'), h.Attribute('aria-live', 'polite')], [
                h.span([h.AriaHidden(true)], [showing ? '👀 ' : '👆 ']),
                t(showing ? 'patternWatch' : 'patternTurn', language),
              ]),
            ]),
            h.div([h.Class('pat-tiles'), h.Attribute('aria-busy', String(showing))], [
              ...colors.map((color, i) => {
                const isActive = active === i
                return h.button([
                  h.Class(`pat-tile pat-tile--${i}${isActive ? ' pat-tile--active' : ''}`),
                  h.OnClick(ClickedTile({ index: i })),
                  h.Disabled(model.gameState !== 'playing'),
                  h.AriaLabel(t(color, language)),
                  ...(isActive ? [h.Key(`pat-tile-${i}-${model.showIndex}`)] : []),
                ], [mark(i)])
              }),
            ]),
            h.div([h.Class('pat-progress'), h.AriaHidden(true)], [
              ...model.sequence.map((_, idx) =>
                h.div([h.Class('pat-dot' + (idx < model.playerIndex ? ' pat-dot--filled' : showing && idx === model.showIndex ? ' pat-dot--current' : ''))], []),
              ),
            ]),
          ]),
    ]),
  ])
}
