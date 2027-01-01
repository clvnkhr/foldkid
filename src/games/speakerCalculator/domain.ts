// Keep the calculator's input alphabet independent of localized digits and symbols.
// A minus after an operator belongs to the next number, including while it is being typed.
export type Operator = '+' | '-' | '*' | '/'
export const isOperator = (key: string): key is Operator =>
  key === '+' || key === '-' || key === '*' || key === '/'

interface Term {
  readonly value: string
  readonly operator: Operator
}

export const splitInput = (source: string) => {
  const terms: Term[] = []
  const pair = /(-?\d+(?:\.\d*)?)([+\-*/])/y
  let start = 0
  for (let match = pair.exec(source); match; match = pair.exec(source)) {
    terms.push({ value: match[1]!, operator: match[2] as Operator })
    start = pair.lastIndex
  }
  return { terms, prefix: source.slice(0, start), entry: source.slice(start) }
}

// Use exact fractions until equals. This keeps both 0.1 + 0.2 and 1 ÷ 3 × 3
// accurate, and never sends an exponent or a rounded Number back into the keypad.
interface Fraction {
  readonly n: bigint
  readonly d: bigint
}

const abs = (value: bigint): bigint => value < 0n ? -value : value

const fraction = (n: bigint, d: bigint): Fraction => {
  let a = abs(n)
  let b = abs(d)
  while (b !== 0n) [a, b] = [b, a % b]
  return { n: (d < 0n ? -n : n) / a, d: abs(d) / a }
}

const parseValue = (value: string): Fraction => {
  const point = value.indexOf('.')
  if (point === -1) return { n: BigInt(value), d: 1n }
  return fraction(BigInt(value.replace('.', '')), 10n ** BigInt(value.length - point - 1))
}

const decimal = ({ n, d }: Fraction): string => {
  if (d === 1n) return n.toString()
  // A reduced fraction terminates exactly when its denominator contains only
  // factors of 2 and 5. Only round recurring decimals, keeping at least 16
  // fractional digits after any leading zeroes, even for very small answers.
  let rest = d
  let twos = 0
  let fives = 0
  while (rest % 2n === 0n) { rest /= 2n; twos++ }
  while (rest % 5n === 0n) { rest /= 5n; fives++ }
  const magnitude = abs(n)
  const places = rest === 1n
    ? Math.max(twos, fives)
    : 16 + Math.max(0, d.toString().length - magnitude.toString().length)
  const scaled = (magnitude * 10n ** BigInt(places) + d / 2n) / d
  const digits = scaled.toString().padStart(places + 1, '0')
  const tail = digits.slice(-places).replace(/0+$/, '')
  return (n < 0n ? '-' : '') + digits.slice(0, -places) + (tail ? '.' + tail : '')
}

const add = (a: Fraction, b: Fraction): Fraction =>
  fraction(a.n * b.d + b.n * a.d, a.d * b.d)

const evaluate = (terms: readonly Term[], entry: string): string | null => {
  // Fold each product/quotient from left to right before adding it to the sum.
  let sum: Fraction = { n: 0n, d: 1n }
  let product = parseValue(terms[0]?.value ?? entry)
  for (const [i, { operator }] of terms.entries()) {
    const value = parseValue(terms[i + 1]?.value ?? entry)
    if (operator === '*') {
      product = fraction(product.n * value.n, product.d * value.d)
    } else if (operator === '/') {
      if (value.n === 0n) return null
      product = fraction(product.n * value.d, product.d * value.n)
    } else {
      sum = add(sum, product)
      product = operator === '+' ? value : { n: -value.n, d: value.d }
    }
  }
  return decimal(add(sum, product))
}

interface Screen {
  readonly display: string
  readonly isResult: boolean
  readonly equation: string
  readonly zeroDivision: boolean
}

export const editing = (display: string): Screen =>
  ({ display: display || '0', equation: '', isResult: false, zeroDivision: false })

const unfinished = (entry: string) => entry === '' || entry === '-'

const equals = (screen: Screen): Screen => {
  let expression = screen.display
  if (screen.isResult && screen.equation) {
    const previous = splitInput(screen.equation)
    const last = previous.terms.at(-1)
    if (last) expression += last.operator + previous.entry
  }
  const input = splitInput(expression)
  // A trailing operator or sign is a pending edit. Evaluate the complete part.
  const equation = unfinished(input.entry) ? input.prefix.slice(0, -1) || '0' : expression
  const { terms, entry } = equation === expression ? input : splitInput(equation)
  const answer = evaluate(terms, entry)
  return answer === null
    ? { ...editing(equation), zeroDivision: true }
    : { display: answer, equation, isResult: true, zeroDivision: false }
}

export const press = (screen: Screen, key: string): Screen => {
  if (key === 'AC') return editing('0')
  if (key === '=') return equals(screen)
  // Put the cursor back at the zero denominator, ready to enter a new divisor
  // or replace the division. The explanation is never part of the arithmetic.
  const source = screen.zeroDivision
    ? screen.display.replace(/\/-?0(?:\.0*)?(?:[+\-*/].*)?$/, '/')
    : screen.display
  if (key === 'delete') return editing(screen.isResult ? '0' : screen.zeroDivision ? source : source.slice(0, -1))

  const { prefix, entry } = splitInput(source)
  if (key === 'C') return editing(prefix)
  if (isOperator(key)) {
    if (!unfinished(entry)) return editing(source + key)
    if (key === '-') return editing(prefix + (entry ? '' : '-'))
    return editing(prefix.slice(0, -1) + (prefix ? key : ''))
  }
  if (key === '±') {
    return editing(prefix + (entry.startsWith('-') ? entry.slice(1) : '-' + entry))
  }
  if (key === '%') {
    if (unfinished(entry)) return screen
    const { n, d } = parseValue(entry)
    return editing(prefix + decimal(fraction(n, d * 100n)))
  }
  if (key === '.') {
    if (screen.isResult) return editing('0.')
    if (entry.includes('.')) return screen
    return editing(source + (unfinished(entry) ? '0.' : '.'))
  }
  if (/^[0-9]$/.test(key)) {
    if (screen.isResult) return editing(key)
    return editing(prefix + entry.replace(/^(-?)0$/, '$1') + key)
  }
  return screen
}
