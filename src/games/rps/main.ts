import { Match as M, Schema as S } from 'effect'
import { Command } from 'foldkit'
import { Html, html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { chime, click, boing } from '../../audio'
import { t } from '../../i18n'
import sceneStyle from '../../styles/rps.css?url'
import { crown, glove, pilot } from './art'

const CHOICES = ['rock', 'paper', 'scissors'] as const
export type Choice = typeof CHOICES[number]

const WINS_AGAINST: Record<Choice, Choice> = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
}

const LOSES_AGAINST: Record<Choice, Choice> = {
  rock: 'paper',
  paper: 'scissors',
  scissors: 'rock',
}

const ChoiceSchema = S.Union([S.Literal('rock'), S.Literal('paper'), S.Literal('scissors')])

export const Model = S.Struct({
  playerChoice: S.Union([ChoiceSchema, S.Null]),
  computerChoice: S.Union([ChoiceSchema, S.Null]),
  result: S.Union([S.Literal('win'), S.Literal('lose'), S.Literal('tie'), S.Null]),
  wins: S.Number,
  losses: S.Number,
  ties: S.Number,
  playerHistory: S.Array(ChoiceSchema),
  prediction: S.Union([ChoiceSchema, S.Null]),
  gigaChad: S.Boolean,
})
export type Model = typeof Model.Type

export const Picked = m('RpsPicked', { choice: ChoiceSchema })
export const StartGame = m('RpsStartGame')
export const SoundPlayed = m('RpsSoundPlayed')
export const SetGigaChad = m('RpsSetGigaChad', { value: S.Boolean })

export const Message = S.Union([Picked, StartGame, SoundPlayed, SetGigaChad])
export type Message = typeof Message.Type

export const init: Model = {
  playerChoice: null,
  computerChoice: null,
  result: null,
  wins: 0,
  losses: 0,
  ties: 0,
  playerHistory: [],
  prediction: null,
  gigaChad: false,
}

const predict = (history: readonly Choice[]): Choice => {
  const counts = { rock: 0, paper: 0, scissors: 0 }
  for (const move of history) {
    counts[move]++
  }
  let best: Choice = 'rock'
  if (counts.paper > counts[best]) best = 'paper'
  if (counts.scissors > counts[best]) best = 'scissors'
  return best
}

const markovChain = (history: readonly Choice[], order: number): Choice | null => {
  if (history.length < order + 1) return null
  const window = history.slice(history.length - order)
  const counts = { rock: 0, paper: 0, scissors: 0 }
  for (let i = 0; i <= history.length - order - 1; i++) {
    let match = true
    for (let j = 0; j < order; j++) {
      if (history[i + j] !== window[j]) { match = false; break }
    }
    if (match) {
      const next = history[i + order]
      if (next !== undefined) counts[next]++
    }
  }
  let best: Choice | null = null
  if (counts.rock + counts.paper + counts.scissors > 0) {
    best = 'rock'
    if (counts.paper > counts[best]) best = 'paper'
    if (counts.scissors > counts[best]) best = 'scissors'
  }
  return best
}

const predictGigaChad = (history: readonly Choice[]): Choice => {
  for (const order of [3, 2, 1]) {
    const result = markovChain(history, order)
    if (result !== null) return result
  }
  return predict(history)
}

export const update = (
  model: Model,
  message: Message,
  muted: boolean = false,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      RpsStartGame: () => [{ ...init, gigaChad: model.gigaChad }, []],
      RpsSetGigaChad: (msg) => [{ ...model, gigaChad: msg.value }, []],
      RpsPicked: (msg) => {
        if (!CHOICES.includes(msg.choice)) return [model, []]
        const playerChoice = msg.choice
        const predictor = model.gigaChad ? predictGigaChad : predict
        const predicted = predictor(model.playerHistory)
        const computerChoice = LOSES_AGAINST[predicted]
        let result: 'win' | 'lose' | 'tie'
        if (playerChoice === computerChoice) {
          result = 'tie'
        } else if (WINS_AGAINST[playerChoice] === computerChoice) {
          result = 'win'
        } else {
          result = 'lose'
        }
        const sound = result === 'win' ? chime : result === 'lose' ? boing : click
        return [{
          ...model,
          playerChoice,
          computerChoice,
          result,
          wins: model.wins + (result === 'win' ? 1 : 0),
          losses: model.losses + (result === 'lose' ? 1 : 0),
          ties: model.ties + (result === 'tie' ? 1 : 0),
          playerHistory: [...model.playerHistory, playerChoice],
          prediction: predicted,
        }, muted ? [] : [sound(SoundPlayed())]]
      },
      RpsSoundPlayed: () => [model, []],
    }),
  )

const names = { rock: 'rpsRock', paper: 'rpsPaper', scissors: 'rpsScissors' } as const

export const view = (model: Model, language: string = 'en'): Html => {
  const h = html<Message>()
  const { wins, losses, ties, result, playerChoice, computerChoice } = model
  const number = new Intl.NumberFormat(language)
  const rate = wins + losses ? new Intl.NumberFormat(language, { style: 'percent' }).format(wins / (wins + losses)) : '–'
  const round = String(wins + losses + ties)
  const verdict = t(result === 'win' ? 'rpsYouWin' : result === 'lose' ? 'rpsYouLose' : result === 'tie' ? 'rpsTie' : 'rpsTapStart', language)
  const score = (rival: boolean) => {
    const ahead = result === (rival ? 'lose' : 'win')
    return h.div([h.Class('rps-pilot'), h.DataAttribute('side', rival ? 'robot' : 'child')], [
      pilot(rival, ahead || result === 'tie'),
      h.span([h.Class('rps-reader')], [t(rival ? 'rpsLosses' : 'rpsWins', language)]),
      h.strong([], [number.format(rival ? losses : wins)]),
      ahead ? crown() : null,
    ])
  }
  const hand = (rival: boolean) => {
    const picked = rival ? computerChoice : playerChoice
    const winner = result === (rival ? 'lose' : 'win')
    return h.div([h.Class('rps-hand'), h.DataAttribute('side', rival ? 'robot' : 'child'),
      h.DataAttribute('pose', result === null ? 'ready' : result === 'tie' ? 'tie' : winner ? 'win' : 'lose')], [
      h.div([h.Class('rps-glove')], [glove(picked ?? 'rock', rival)]),
    ])
  }
  return h.div([h.Class('page rps-page'), h.Attribute('dir', 'ltr'),
    h.Style({ backgroundImage: 'url(' + import.meta.env.BASE_URL + 'rps/moon.webp)' })], [
    h.link([h.Rel('stylesheet'), h.Href(sceneStyle)]),
    h.h1([h.Class('rps-reader')], [t('rpsTitle', language)]),
    h.div([h.Class('rps-arena')], [
      h.div([h.Class('rps-score')], [
        score(false),
        h.div([h.Class('rps-ties')], [
          h.span([h.AriaHidden(true)], ['=']), h.span([h.Class('rps-reader')], [t('rpsTies', language)]),
          number.format(ties),
        ]),
        score(true),
        h.span([h.Class('rps-reader')], [t('rpsRate', language), ' ', rate]),
      ]),
      h.div([h.Class('rps-duel'), h.Key(round), h.AriaHidden(true)], [
        hand(false),
        h.div([h.Class('rps-impact')], [result === 'tie' ? '=' : result ? '✦' : '?']),
        hand(true),
      ]),
      h.div([h.Class('rps-status'), h.Role('status'), h.Attribute('aria-live', 'polite'), h.Attribute('dir', 'auto')], [
        playerChoice && computerChoice ? h.span([h.Class('rps-reader')], [
          t('rpsPlayer', language), ' · ', t(names[playerChoice], language), ' · ',
          t('rpsComputer', language), ' · ', t(names[computerChoice], language), ' · ',
        ]) : null,
        h.span([h.Class(result ? 'rps-verdict' : 'rps-reader'), h.Key(round)], [verdict]),
      ]),
      h.div([h.Class('rps-choices'), h.Role('group'), h.AriaLabel(t('rpsTapStart', language))], [
        ...CHOICES.map(choice => h.button([
          h.OnClick(Picked({ choice })), h.AriaLabel(t(names[choice], language)),
          h.Attribute('aria-pressed', String(playerChoice === choice)),
          h.Class('rps-choice-btn' + (playerChoice === choice ? ' rps-choice-btn--selected' : '')),
        ], [glove(choice)])),
      ]),
      h.button([h.OnClick(StartGame()), h.Class('rps-reset-btn'), h.AriaLabel(t('rpsReset', language)),
        h.Title(t('rpsReset', language)), h.Disabled(!result)], [h.span([h.AriaHidden(true)], ['↺'])]),
    ]),
  ])
}
