import { createLazy, html } from 'foldkit/html'
import type { Message } from './growingNumbers'
import { cellsForTotal, sequenceTermAt, type SequenceKind } from './growingNumbersDomain'

const colors = ['#3572d6', '#ef6745', '#109b82', '#ad55d6', '#ed9f11', '#db4987', '#258daa']
export const ink = (step: number) => colors[step % colors.length]!
const individualLimit = 120

// A bead keeps the colour of the step it arrived on, including when a
// square, a triangle or a ring grows around the previous figure.
export const cardBeads = (kind: SequenceKind, step: number) => {
  const total = sequenceTermAt(kind, step)
  if (total > individualLimit) return []
  const geometric = ['triangles', 'squares', 'rectangles', 'centeredHexagons', 'centeredSquares', 'doubling'].includes(kind)
  const columns = Math.ceil(Math.sqrt(total))
  const cells = geometric ? cellsForTotal(kind, total)
    : Array.from({ length: total }, (_, i) => ({ x: i % columns, y: Math.floor(i / columns) }))
  let batch = 0
  const points = cells.map(({ x, y }, i) => {
    while (sequenceTermAt(kind, batch) <= i) batch++
    switch (kind) {
      case 'triangles': return { x: x - y / 2, y: y * Math.sqrt(3) / 2, batch: y }
      case 'squares': return { x, y, batch: Math.max(x, y) }
      case 'rectangles': return { x, y, batch: Math.max(x - 1, y) }
      case 'centeredSquares': return { x, y, batch: Math.abs(x) + Math.abs(y) }
      case 'centeredHexagons': {
        const row = Math.round(y * 2 / Math.sqrt(3))
        return { x, y, batch: Math.max(Math.abs(row), Math.abs(x - row / 2), Math.abs(x + row / 2)) }
      }
      case 'doubling': return { x, y, batch: Math.max(2 * Math.ceil(Math.log2(x + 1)) - 1, 2 * Math.ceil(Math.log2(y + 1))) }
      default: return { x, y, batch }
    }
  }).sort((a, b) => a.batch - b.batch)
  const xs = points.map(p => p.x)
  const ys = points.map(p => p.y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const w = Math.max(...xs) - left + 1
  const h = Math.max(...ys) - top + 1
  const pitch = 100 / Math.max(w, h)
  return points.map(({ x, y, batch }) => ({
    x: 50 + (x - left - (w - 1) / 2) * pitch, y: 50 + (y - top - (h - 1) / 2) * pitch,
    r: pitch * .403, batch,
  }))
}

type Vertex = readonly [number, number]

// A path around each term, all on the newest card's grid. Subtracting the
// preceding path leaves exactly the batch that arrived on that turn.
export const denseLayers = (kind: SequenceKind, step: number) => {
  const total = sequenceTermAt(kind, step)
  const hex = kind === 'centeredHexagons'
  const diamond = kind === 'centeredSquares'
  const triangle = kind === 'triangles'
  const side = step + 1
  const columns = hex || diamond ? 2 * step + 1 : triangle ? side : kind === 'rectangles' ? side + 1
    : kind === 'doubling' ? 2 ** Math.ceil(step / 2) : Math.ceil(Math.sqrt(total))
  const rows = hex || diamond ? columns : triangle ? side : Math.ceil(total / columns)
  const region = (batch: number): readonly Vertex[] => {
    const n = batch + 1
    const mid = columns / 2
    if (triangle) {
      const half = n / 2 + .25
      return [[mid - .25, 0], [mid + .25, 0], [mid + half, n], [mid - half, n]]
    }
    if (hex || diamond) {
      const r = n - .5
      const half = hex ? r / 2 : 0
      return [[mid - half, mid - r], [mid + half, mid - r], [mid + r, mid],
        [mid + half, mid + r], [mid - half, mid + r], [mid - r, mid]]
    }
    const count = sequenceTermAt(kind, batch)
    const width = kind === 'squares' ? n : kind === 'rectangles' ? n + 1 :
      kind === 'doubling' ? 2 ** Math.ceil(batch / 2) : columns
    const full = Math.floor(count / width)
    const tail = count % width
    return tail ? [[0,0], [width,0], [width,full], [tail,full], [tail,full+1], [0,full+1]]
      : [[0,0], [width,0], [width,full], [0,full]]
  }
  return {
    columns, rows, stagger: triangle || hex, offset: (triangle || hex) && step % 2 === 1,
    regions: Array.from({ length: side }, (_, i) => region(i)),
  }
}

// Keep the same colour bands after the switch to tiles. Seven reusable
// fills and eight paths suffice even for tens of thousands of circles.
const denseFigure = (kind: SequenceKind, step: number, id: string) => {
  const h = html<Message>()
  const { columns, rows, stagger, offset, regions } = denseLayers(kind, step)
  const pitch = stagger ? 10 * Math.sqrt(3) : 20
  const dot = (x: number, y: number) => h.circle([
    h.Cx(String(x)), h.Cy(String(y)), h.R(kind === 'centeredSquares' ? '7' : '8'), h.Fill('currentColor'),
  ], [])
  const layers = colors.map(() => '')
  let previous = ''
  let fresh = ''
  for (const [batch, points] of regions.entries()) {
    const outline = 'M' + points.map(([x,y]) => 20 * x + ' ' + y * pitch).join('L') + 'Z'
    const band = outline + previous
    if (batch === step) fresh = band
    else layers[batch % colors.length] += band
    previous = outline
  }
  const fill = (i: number) => h.Fill('url(#' + id + '-' + (i % colors.length) + ')')
  const alternate = h.Attribute('fill-rule', 'evenodd')
  return h.svg([h.Class('growing-numbers-figure'), h.ViewBox('0 0 ' + columns * 20 + ' ' + rows * pitch),
    h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.defs([], colors.map((color, i) => h.pattern([
      h.Id(id + '-' + i), h.Width('20'), h.Height(String(pitch * (stagger ? 2 : 1))),
      h.Attribute('patternUnits', 'userSpaceOnUse'), h.Style({ color }),
    ], [
      dot(offset ? 0 : 10, pitch / 2),
      offset ? dot(20, pitch / 2) : null,
      ...(stagger ? offset ? [dot(10, 1.5 * pitch)] : [dot(0, 1.5 * pitch), dot(20, 1.5 * pitch)] : []),
    ]))),
    ...layers.map((d, i) => d ? h.path([fill(i), h.D(d), alternate], []) : null),
    h.path([h.Attribute('data-addition', ''), fill(step), h.D(fresh), alternate], []),
  ])
}

const figure = (kind: SequenceKind, step: number, animate: boolean, id: string) => {
  const h = html<Message>()
  const dots = cardBeads(kind, step)
  if (!dots.length) return denseFigure(kind, step, id)
  const prior = animate ? cardBeads(kind, step - 1) : []
  const addition = dots.length - prior.length
  return h.svg([h.Class('growing-numbers-figure'), h.ViewBox('0 0 100 100'), h.AriaHidden(true), h.Attribute('focusable', 'false')],
    dots.map((dot, i) => {
      const start = prior[i]
      return h.circle([h.Key(String(i)), h.Class('growing-numbers-bead'), h.Fill(ink(dot.batch)),
        h.Cx(String(dot.x)), h.Cy(String(dot.y)), h.R(String(dot.r)), h.DataAttribute('batch', String(dot.batch)),
        ...(start ? [h.Attribute('data-inherited', ''), h.Style({
          '--from': 'translate(' + (start.x - dot.x) + 'px,' + (start.y - dot.y) + 'px) scale(' + start.r / dot.r + ')',
        })] : animate ? [h.Attribute('data-addition', ''), h.Style({
          '--delay': Math.round((i - prior.length) * Math.min(62, 275 / Math.max(1, addition - 1))) + 'ms',
        })] : []),
      ], [])
    }))
}

const exploreCard = (kind: SequenceKind, step: number, latest: boolean, amount: string, previous?: string) => {
  const h = html<Message>()
  const value = sequenceTermAt(kind, step)
  const copy = previous !== undefined
  const id = 'growth-' + kind + '-' + step
  const label = (total: string) => h.span([h.Class('growing-numbers-total'),
    h.Style({ '--digits': String(total.length) })], [total])
  return h.li([
    h.Class('growing-numbers-term' + (latest ? ' growing-numbers-term--revealed' : '')),
    h.Key(id), h.DataAttribute('term-index', String(step)), h.DataAttribute('total', String(value)),
    h.Attribute('aria-current', latest ? 'step' : 'false'),
    ...(copy ? [h.Attribute('data-growing', '')] : []),
  ], [
    figure(kind, step, copy, id), label(amount),
    // This second rendering is an exact visual copy of the preceding card.
    // It is never interactive and disappears on the next update or timeout.
    copy ? h.div([h.Class('growing-numbers-copy'), h.Key('copy-' + id), h.AriaHidden(true)], [
      figure(kind, step - 1, false, id + '-copy'), label(previous),
    ]) : null,
  ])
}

// Historical cards don't change as the row grows. Keep one Foldkit view
// per mounted position, discarding any extra slots on reset or a shorter row.
const cards: ReturnType<typeof createLazy>[] = []
export const clearCardViews = () => { cards.length = 0 }
export const exploreHistory = (kind: SequenceKind, count: number, pending: boolean, numbers: Intl.NumberFormat) => {
  cards.length = count
  return Array.from({ length: count }, (_, i) => {
    const latest = i === count - 1
    const previous = latest && pending && i > 0 ? numbers.format(sequenceTermAt(kind, i - 1)) : undefined
    const slot = cards[i] ??= createLazy()
    return slot(exploreCard, [kind, i, latest, numbers.format(sequenceTermAt(kind, i)), previous])
  })
}
