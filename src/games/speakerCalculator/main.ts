import { Effect, Match as M, Schema as S } from 'effect'
import { Command } from 'foldkit'
import { Html, html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { arithmeticOperatorWord } from '../../arithmeticSpeech'
import { normalizeLanguage, t, tf } from '../../i18n'
import { speak, type SpeechOptions } from '../../speech'
import { kitten, toolIcon } from './art'
import { editing, isOperator, press, splitInput, type Operator } from './domain'

const THEME_COUNT = 5

export const Model = S.Struct({
  display: S.String,
  equation: S.String,
  isResult: S.Boolean,
  zeroDivision: S.Boolean,
  theme: S.Int,
  rolling: S.Boolean,
  revision: S.Int,
})
export type Model = typeof Model.Type

export const init: Model = { ...editing('0'), theme: 0, rolling: false, revision: 0 }

export const ClickedClear = m('ClickedClear')
export const ClickedClearEntry = m('ClickedClearEntry')
export const ClickedDelete = m('ClickedDelete')
export const ClickedDigit = m('ClickedDigit', { digit: S.String.check(S.isPattern(/^[0-9]$/)) })
export const ClickedOperator = m('ClickedOperator', { operator: S.String.check(S.isPattern(/^[+\-*/]$/)) })
export const ClickedDecimal = m('ClickedDecimal')
export const ClickedEquals = m('ClickedEquals')
export const ClickedNegate = m('ClickedNegate')
export const ClickedPercent = m('ClickedPercent')
export const ClickedRandom = m('ClickedRandom')
export const Rolled = m('SpeakerCalculatorRolled', { revision: S.Int, value: S.Int })
export const ClickedSay = m('ClickedSay')
export const ClickedTheme = m('ClickedTheme')
export const SpeakCompleted = m('SpeakCompleted')

export const Message = S.Union([
  ClickedClear, ClickedClearEntry, ClickedDelete, ClickedDigit, ClickedOperator,
  ClickedDecimal, ClickedEquals, ClickedNegate, ClickedPercent, ClickedRandom,
  Rolled, ClickedSay, ClickedTheme, SpeakCompleted,
])
export type Message = typeof Message.Type

const roll = Command.define('SpeakerCalculatorRoll', { revision: S.Int }, Rolled)(
  ({ revision }) => Effect.sync(() => Rolled({ revision, value: 1 + Math.floor(Math.random() * 100) }))
    .pipe(Effect.catchCause(() => Effect.succeed(Rolled({ revision, value: 1 })))),
)

export const interrupt = (model: Model): Model =>
  model.rolling ? { ...model, rolling: false } : model

// Map glyphs only at the output boundary. Converting the entire answer to a
// Number here would round long integers and underflow small fractions.
const notation = (language: string) => {
  const format = new Intl.NumberFormat(normalizeLanguage(language), { useGrouping: false })
  const digits = format.format(9876543210).split('').reverse()
  const point = format.formatToParts(0.1).find(part => part.type === 'decimal')?.value ?? '.'
  return (value: string) => value.replace(/[0-9.]/g, ch => ch === '.' ? point : digits[Number(ch)]!)
}

const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' }
const formatExpression = (source: string, language: string, spoken = false): string => {
  const number = notation(language)
  const { terms, entry } = splitInput(source)
  const operand = (raw: string, first: boolean) => {
    const value = number(raw)
    if (!raw.startsWith('-')) return value
    if (spoken) return tf('calcAnnouncement', language, t('calcNegate', language), value.slice(1)).trim()
    const negative = '−' + value.slice(1)
    return first || raw === '-' ? negative : '(' + negative + ')'
  }
  const pieces = terms.flatMap(({ value, operator }, index) => [
    operand(value, index === 0),
    spoken ? arithmeticOperatorWord(operator, language) : symbols[operator],
  ])
  return [...pieces, operand(entry, !terms.length)].join(' ').trim()
}

type Update = readonly [Model, ReadonlyArray<Command.Command<Message>>]

export const update = (
  model: Model,
  message: Message,
  language: string = 'en',
  muted: boolean = false,
  speech: SpeechOptions = {},
): Update => {
  const say = (next: Model, text: string): Update =>
    [next, muted ? [] : [speak(text, SpeakCompleted(), { ...speech, lang: language })]]
  const edit = (key: string, text: string): Update =>
    say({ ...interrupt(model), ...press(model, key) }, text)
  const announce = (key: 'calcTheme' | 'calcRandom' | 'calcEquals', value: string) =>
    tf('calcAnnouncement', language, t(key, language), formatExpression(value, language, true))

  return M.value(message).pipe(
    M.withReturnType<Update>(),
    M.tagsExhaustive({
      ClickedClear: () => edit('AC', t('calcClear', language)),
      ClickedClearEntry: () => edit('C', t('calcClearEntry', language)),
      ClickedDelete: () => edit('delete', t('calcDelete', language)),
      ClickedDigit: ({ digit }) => typeof digit === 'string' && /^[0-9]$/.test(digit)
        ? edit(digit, notation(language)(digit)) : [model, []],
      ClickedOperator: ({ operator }) => isOperator(operator)
        ? edit(operator, arithmeticOperatorWord(operator, language)) : [model, []],
      ClickedDecimal: () => edit('.', t('calcPoint', language)),
      ClickedEquals: () => {
        const next = { ...interrupt(model), ...press(model, '=') }
        return say(next, next.zeroDivision ? t('calcZeroDivision', language) : announce('calcEquals', next.display))
      },
      ClickedNegate: () => edit('±', t('calcNegate', language)),
      ClickedPercent: () => edit('%', t('calcPercent', language)),
      ClickedRandom: () => {
        const revision = model.revision + 1
        return [{ ...model, revision, rolling: true }, [roll({ revision })]]
      },
      SpeakerCalculatorRolled: ({ revision, value }) => {
        if (!model.rolling || model.revision !== revision || !Number.isInteger(value) || value < 1 || value > 100) {
          return [model, []]
        }
        const display = String(value)
        return say({ ...model, ...editing(display), isResult: true, rolling: false }, announce('calcRandom', display))
      },
      ClickedSay: () => say(model, model.zeroDivision
        ? t('calcZeroDivision', language) : formatExpression(model.display, language, true)),
      ClickedTheme: () => {
        const theme = (model.theme + 1) % THEME_COUNT
        return say({ ...model, theme }, announce('calcTheme', String(theme + 1)))
      },
      SpeakCompleted: () => [model, []],
    }),
  )
}

export const view = (model: Model, language: string = 'en', muted: boolean = false): Html => {
  const h = html<Message>()
  const number = notation(language)
  const title = t('calculatorTitle', language)
  const key = (content: string | Html, message: Message, style: string, label: string, disabled = false) =>
    h.button([
      h.Class('calc-btn ' + style), h.AriaLabel(label), h.Title(label),
      h.Attribute('type', 'button'), h.OnClick(message), h.Disabled(disabled),
    ], [content])
  const digit = (value: string) => key(number(value), ClickedDigit({ digit: value }), 'calc-digit', number(value))
  const op = (operator: Operator) =>
    key(symbols[operator], ClickedOperator({ operator }), 'calc-op', arithmeticOperatorWord(operator, language))

  const equation = model.equation ? formatExpression(model.equation, language) + ' =' : ''
  const display = formatExpression(model.display, language)
  const line = (style: string, text: string) => h.div([
    h.Class(style), h.Attribute('dir', 'ltr'), h.Style({ '--n': String(text.length) }),
    h.Attribute('data-multitouch-scroll', ''), h.Key(text),
  ], [h.span([], [text])])

  return h.main([h.Class('calc-page calc-theme-' + model.theme), h.AriaLabel(title)], [
    h.h1([h.Class('calc-title')], [title]),
    h.div([h.Class('calc-case'), h.Attribute('dir', 'ltr')], [
      h.div([h.Class('calc-display'), h.Role('status'), h.Attribute('aria-live', 'polite'),
        h.Attribute('aria-atomic', 'true'), h.Attribute('aria-busy', String(model.rolling))], [
        Math.max(equation.length, display.length) <= 12 && !model.zeroDivision
          ? kitten(h, model.isResult) : null,
        h.div([h.Class('calc-readout')], [
          equation ? line('calc-equation', equation) : null,
          model.zeroDivision
            ? h.div([h.Class('calc-notice'), h.Attribute('dir', 'auto')], [t('calcZeroDivision', language)]) : null,
          line('calc-value', display),
        ]),
      ]),
      h.div([h.Class('calc-tools'), h.Role('group'), h.AriaLabel(title)], [
        key(toolIcon(h, 'paint'), ClickedTheme(), 'calc-paint', t('calcTheme', language)),
        key(toolIcon(h, 'dice'), ClickedRandom(), 'calc-dice', t('calcRandom', language)),
        key(toolIcon(h, 'speaker'), ClickedSay(), 'calc-voice', t('calcRead', language), muted),
        key(toolIcon(h, 'delete'), ClickedDelete(), 'calc-delete', t('calcDelete', language)),
      ]),
      h.div([h.Class('calc-grid'), h.Role('group'), h.AriaLabel(title)], [
        key('AC', ClickedClear(), 'calc-clear', t('calcClear', language)),
        key('C', ClickedClearEntry(), 'calc-clear', t('calcClearEntry', language)),
        key('%', ClickedPercent(), 'calc-fn', t('calcPercent', language)), op('/'),
        digit('7'), digit('8'), digit('9'), op('*'),
        digit('4'), digit('5'), digit('6'), op('-'),
        digit('1'), digit('2'), digit('3'), op('+'),
        key('±', ClickedNegate(), 'calc-fn', t('calcChangeSign', language)),
        digit('0'), key(number('.'), ClickedDecimal(), 'calc-digit', t('calcPoint', language)),
        key('=', ClickedEquals(), 'calc-equals', t('calcEquals', language)),
      ]),
    ]),
  ])
}
