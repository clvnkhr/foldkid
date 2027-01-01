import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as Calc from './main'

const spoken = [{ name: 'Speak' }, Calc.SpeakCompleted()] as const
const rolling = { name: 'SpeakerCalculatorRoll' }
const digit = (value: string) => Calc.ClickedDigit({ digit: value })
const op = (operator: string) => Calc.ClickedOperator({ operator })
const button = (name: string) => Scene.role('button', { name })
const quiet = (model: Calc.Model, msg: Calc.Message) => Calc.update(model, msg, 'en', true)
const scene = { update: quiet, view: (model: Calc.Model) => Calc.view(model, 'en', true) }
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('SpeakerCalculator', () => {
  it('shows the signed equation above the answer until a new edit, even across a theme change', () => {
    Scene.scene(scene, Scene.with(Calc.init),
      Scene.expect(Scene.selector('.calc-display[role="status"][aria-live="polite"]')).toExist(),
      Scene.expect(button('Read aloud')).toBeDisabled(),
      Scene.click(button('1')), Scene.click(button('plus')), Scene.click(button('minus')),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('1 + −'),
      Scene.click(button('1')), Scene.click(button('equals')),
      Scene.expect(Scene.selector('.calc-equation[dir="ltr"]')).toHaveText('1 + (−1) ='),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('0'),
      Scene.click(button('theme')),
      Scene.expect(Scene.selector('.calc-theme-1 .calc-equation')).toHaveText('1 + (−1) ='),
      Scene.click(button('2')), Scene.click(button('3')),
      Scene.expect(Scene.selector('.calc-equation')).not.toExist(),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('23'),
      Scene.Command.expectNone())
  })

  it('displays an exact large answer, then uses the entire number for the next operation', () => {
    Scene.scene(scene, Scene.with({ ...Calc.init, display: '1000000000000*1000000000' }),
      Scene.click(button('equals')),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('1000000000000000000000'),
      Scene.click(button('plus')), Scene.click(button('1')), Scene.click(button('equals')),
      Scene.expect(Scene.selector('.calc-equation')).toHaveText('1000000000000000000000 + 1 ='),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('1000000000000000000001'),
      Scene.Command.expectNone())
  })

  it('lets a child correct division by zero, repeat equals, or start over', () => {
    Scene.scene(scene, Scene.with(Calc.init),
      Scene.click(button('8')), Scene.click(button('divided by')), Scene.click(button('0')), Scene.click(button('equals')),
      Scene.expect(Scene.selector('.calc-notice')).toHaveText('Can’t divide by zero'),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('8 ÷ 0'),
      Scene.click(button('2')), Scene.click(button('equals')), Scene.click(button('equals')),
      Scene.expect(Scene.selector('.calc-notice')).not.toExist(),
      Scene.expect(Scene.selector('.calc-equation')).toHaveText('4 ÷ 2 ='),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('2'),
      Scene.click(button('clear')),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('0'),
      Scene.Command.expectNone())
  })

  it('uses localized digits and decimal separators without changing the arithmetic', () => {
    Scene.scene({ update: quiet, view: (model: Calc.Model) => Calc.view(model, 'fa') },
      Scene.with({ ...Calc.init, display: '0.000001/10' }),
      Scene.click(Scene.text('=')),
      Scene.expect(Scene.selector('.calc-equation')).toHaveText('۰٫۰۰۰۰۰۱ ÷ ۱۰ ='),
      Scene.expect(Scene.selector('.calc-value')).toHaveText('۰٫۰۰۰۰۰۰۱'),
      Scene.expect(Scene.role('button', { name: '۹' })).toExist(),
      Scene.Command.expectNone())
  })

  it('speaks keys once, replaces a pending operator and edits only the active entry', () => {
    Story.story(Calc.update, Story.with(Calc.init),
      Story.message(digit('5')), Story.Command.expectExact(spoken[0]), Story.Command.resolveAll(spoken),
      Story.message(op('+')), Story.Command.resolveAll(spoken),
      Story.message(op('*')), Story.Command.resolveAll(spoken),
      Story.model(m => expect(m.display).toBe('5*')),
      Story.message(digit('8')), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedNegate()), Story.Command.resolveAll(spoken),
      Story.model(m => expect(m.display).toBe('5*-8')),
      Story.message(Calc.ClickedClearEntry()), Story.Command.resolveAll(spoken),
      Story.message(digit('1')), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedDecimal()), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedDecimal()), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedDelete()), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedPercent()), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedEquals()), Story.Command.resolveAll(spoken),
      Story.message(Calc.ClickedSay()), Story.Command.resolveAll(spoken),
      Story.model(m => expect(m).toMatchObject({ display: '0.05', equation: '5*0.01', isResult: true })),
      Story.message(Calc.ClickedClear()), Story.Command.resolveAll(spoken),
      Story.model(m => expect(m).toEqual(Calc.init)),
      Story.Command.expectNone())
  })

  it('rejects malformed keys even if a caller bypasses decoding', () => {
    const malformed: Calc.Message[] = [
      ...['12', 'x', ''].map(digit => ({ _tag: 'ClickedDigit' as const, digit })),
      ...['**', 'e', '='].map(operator => ({ _tag: 'ClickedOperator' as const, operator })),
    ]
    for (const msg of malformed) {
      expect(Calc.update(Calc.init, msg)).toEqual([Calc.init, []])
    }
  })

  it('accepts one current dice result, rejects invalid results and ignores a roll superseded by input', () => {
    const rolled = (revision: number, value: number) => Calc.Rolled({ revision, value })
    Story.story(Calc.update, Story.with(Calc.init),
      Story.message(Calc.ClickedRandom()), Story.Command.expectExact(rolling),
      Story.Command.resolveAll([rolling, rolled(1, 100)]), Story.Command.resolveAll(spoken),
      Story.message(rolled(1, 42)),
      Story.model(m => expect(m).toMatchObject({ rolling: false, display: '100', isResult: true })),
      Story.Command.expectNone())
    Story.story(Calc.update, Story.with({ ...Calc.init, revision: 1, rolling: true }),
      Story.message(rolled(1, 0)), Story.message(rolled(1, 101)), Story.message({ ...rolled(1, 1), value: .5 }),
      Story.message(rolled(0, 9)), Story.model(m => expect(m.rolling).toBe(true)),
      Story.message(Calc.ClickedClear()), Story.Command.resolveAll(spoken),
      Story.message(rolled(1, 2)),
      Story.model(m => expect(m.display).toBe('0')),
      Story.Command.expectNone())
  })

  it('generates a bounded roll and safely completes if randomness is unavailable', async () => {
    const [waiting, commands] = quiet(Calc.init, Calc.ClickedRandom())
    const random = vi.spyOn(Math, 'random').mockReturnValue(.99999)
    const rolled = await Effect.runPromise(commands[0]!.effect)
    expect(rolled).toEqual(Calc.Rolled({ revision: 1, value: 100 }))
    expect(quiet(waiting, rolled)[1]).toEqual([])
    random.mockImplementation(() => { throw new Error('unavailable') })
    expect(await Effect.runPromise(commands[0]!.effect)).toEqual(Calc.Rolled({ revision: 1, value: 1 }))
  })

  it('keeps shared speech preferences, reads a negative answer, and recovers without the speech API', async () => {
    const speech = vi.fn((utterance: SpeechSynthesisUtterance) => utterance.onend?.call(utterance, new Event('end') as SpeechSynthesisEvent))
    vi.stubGlobal('speechSynthesis', { speak: speech, cancel: vi.fn(), getVoices: () => [] })
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
    const options = { rate: 1.2, pitch: .93 }
    const [answer, commands] = Calc.update({ ...Calc.init, display: '1-2.5' }, Calc.ClickedEquals(), 'de', false, options)
    expect(await Effect.runPromise(commands[0]!.effect)).toEqual(Calc.SpeakCompleted())
    expect(speech).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: 'gleich negativ 1,5', lang: 'de', ...options }))
    expect(quiet(answer, Calc.ClickedSay())).toEqual([answer, []])
    vi.stubGlobal('speechSynthesis', undefined)
    expect(await Effect.runPromise(Calc.update(answer, Calc.ClickedSay())[1][0]!.effect)).toEqual(Calc.SpeakCompleted())
  })
})
