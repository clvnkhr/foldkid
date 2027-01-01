import { describe, expect, it } from 'vitest'
import { editing, press, splitInput } from './domain'

const type = (keys: string) => [...keys].reduce((screen, key) =>
  press(screen, key === '⌫' ? 'delete' : key === 'A' ? 'AC' : key), editing('0'))

describe('calculator keypad', () => {
  it.each([
    ['1+-1=', '0'], ['5+-2=', '3'], ['5--2=', '7'], ['2*-3=', '-6'], ['12/-4=', '-3'],
    ['2+3*4=', '14'], ['1+8/-2*3-4=', '-15'], ['18/3/2=', '3'], ['10-6+4=', '8'],
    ['-2*-3+1=', '7'], ['2+3±=', '-1'], ['8-3±=', '11'], ['1+-1±=', '2'],
    ['2*3±±=', '6'], ['9/±3=', '-3'], ['±5*±2=', '10'], ['1+-±2=', '3'],
    ['.5*-.2=', '-0.1'], ['.1+.2=', '0.3'], ['1/3*3=', '1'], ['.3/.1=', '3'],
    ['4..2+..3.=', '4.5'], ['0005+0004=', '9'], ['1.2+-.25=', '0.95'], ['4.*2.=', '8'],
    ['200*50%=', '100'], ['3+50%=', '3.5'], ['8/-25%=', '-32'], ['5+%1=', '6'],
    ['5+*3=', '15'], ['3/***4=', '12'], ['3+2*=', '5'], ['4+-=', '4'], ['1+.=', '1'],
    ['5+22C3=', '8'], ['5-21⌫=', '3'], ['5+-⌫1=', '6'], ['5+2A2=', '2'], ['2+3=⌫3=', '3'],
    ['2+3===', '11'], ['10-2==', '6'], ['3*-2==', '12'], ['32/4==', '2'], ['5===', '5'],
    ['5+2=.4=', '0.4'], ['9-3=2=', '2'], ['2-8=±+3=', '9'], ['3*4=%+1=', '1.12'],
    ['1/0=2=', '0.5'], ['1/0=+2=', '3'], ['8/-0.0=⌫4=', '2'], ['2/0+7=C.5=', '4'],
  ])('handles %s', (keys, answer) => {
    expect(type(keys)).toMatchObject({ display: answer, isResult: true, zeroDivision: false })
  })

  it('keeps a pending negative sign, evaluates that exact equation and repeats the signed operation', () => {
    expect(splitInput('3*-2+-')).toMatchObject({ prefix: '3*-2+', entry: '-' })
    expect(type('1+-1=')).toMatchObject({ display: '0', equation: '1+-1' })
    expect(type('1+-1==')).toMatchObject({ display: '-1', equation: '0+-1' })
    expect(type('1+-1=+')).toMatchObject({ display: '0+', equation: '', isResult: false })
    expect(type('1/0==')).toEqual({ ...editing('1/0'), zeroDivision: true })
  })

  it('crosses both scientific notation thresholds in ordinary decimal, even beyond Number limits', () => {
    for (const count of [6, 7, 20, 21, 22, 320, 400]) {
      const power = '1' + '0'.repeat(count)
      const fraction = '0.' + '0'.repeat(count - 1) + '1'
      expect(type('10*' + power.slice(0, -1) + '=+1=')).toMatchObject({
        equation: power + '+1', display: power.slice(0, -1) + '1',
      })
      expect(type('1/' + power + '=')).toMatchObject({ display: fraction })
      expect(type('1/' + power + '=*' + power + '=')).toMatchObject({ equation: fraction + '*' + power, display: '1' })
    }
    expect(type('1/3=+1=').display).toBe('1.3333333333333333')
    expect(type('2/3=').display).toBe('0.6666666666666667')
    expect(type('.000001%*100=').display).toBe('0.000001')
    expect(type('1/3' + '0'.repeat(50) + '=').display).toBe('0.' + '0'.repeat(50) + '3'.repeat(16))
  })

  it('agrees with signed integer arithmetic over thousands of legal mixed expressions', () => {
    for (let x = 1; x <= 12; x++) for (let y = -9; y <= 9; y++) for (const z of [-5, -2, 2, 4, 8]) {
      expect(type(x + '+' + y + '*' + z + '=').display).toBe(String(x + y * z))
      expect(type(x + '-' + y + '/' + z + '=').display).toBe(String((x * z - y) / z))
      expect(type(x + '*' + y + '-' + z + '=').display).toBe(String(x * y - z))
    }
  })

  it('stays editable through 40,000 repeatable mixed taps including bursts, mistakes and corrections', () => {
    const keys = '000123456789123456789++--**//..±%===C⌫A'
    let seed = 245
    let zeroes = 0
    let answers = 0
    for (let run = 0; run < 200; run++) {
      let screen = editing('0')
      for (let tap = 0; tap < 200; tap++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const key = keys[seed % keys.length]!
        screen = press(screen, key === 'A' ? 'AC' : key === '⌫' ? 'delete' : key)
        if (screen.zeroDivision) {
          zeroes++
          expect(screen.display).toMatch(/\/-?0(?:\.0*)?(?:[+\-*/]|$)/)
          expect(press(press(screen, '2'), '=').isResult).toBe(true)
        } else if (screen.isResult) {
          answers++
          expect(screen.display).toMatch(/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/)
          expect(press(press(press(screen, '+'), '0'), '=').display).toBe(screen.display)
        } else if (!/^(?:-?(?:0|[1-9]\d*)(?:\.\d*)?[+\-*/])*-?(?:(?:0|[1-9]\d*)(?:\.\d*)?)?$/.test(screen.display)) {
          throw new Error('Invalid edit at ' + run + '/' + tap + ' ' + screen.display)
        }
      }
      expect(press(screen, 'AC')).toEqual(editing('0'))
    }
    expect(answers).toBeGreaterThan(2000)
    expect(zeroes).toBeGreaterThan(0)
  })
})
