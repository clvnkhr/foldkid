import type { BoardBounds } from './magneticBlocks'

type Point = { readonly x: number; readonly y: number }
export type MagneticCamera = Point & { readonly scale: number }
export const MIN_MAGNETIC_ZOOM = .1
export const MAX_MAGNETIC_ZOOM = 3

// The world point under the old focus follows the new focus during a pinch.
// Centering a very large build can already have taken us below the manual range.
export const zoomAt = (camera: MagneticCamera, factor: number, from: Point, to = from): MagneticCamera => {
  if (!Number.isFinite(factor) || factor <= 0) return camera
  const scale = Math.min(MAX_MAGNETIC_ZOOM, Math.max(Math.min(camera.scale, MIN_MAGNETIC_ZOOM), camera.scale * factor))
  const ratio = scale / camera.scale
  return { x: to.x + (camera.x - from.x) * ratio, y: to.y + (camera.y - from.y) * ratio, scale }
}

// Draw in viewport coordinates so the lines and numbers stay legible at any scale.
// Reuse labels while panning and only draw ticks inside the visible rectangle.
export const createMagneticGrid = (doc: Document) => {
  const svg = (tag: 'svg' | 'path' | 'text') => doc.createElementNS('http://www.w3.org/2000/svg', tag)
  const layer = svg('svg')
  layer.setAttribute('class', 'magnetic-blocks-grid')
  layer.setAttribute('aria-hidden', 'true')
  layer.setAttribute('focusable', 'false')
  layer.setAttribute('dir', 'ltr')
  const grid = svg('path')
  const axes = svg('path')
  const labels: SVGElement[] = []
  layer.append(grid, axes)

  const paint = (area: BoardBounds, origin: Point, cell: number, camera: MagneticCamera, number: Intl.NumberFormat) => {
    const { width, height } = area
    const x = Math.round(camera.x + origin.x * camera.scale)
    const y = Math.round(camera.y + origin.y * camera.scale)
    const unit = cell * camera.scale
    const stride = 2 ** Math.max(0, Math.ceil(Math.log2(32 / unit)))
    const spacing = unit * stride
    let lines = ''
    let ticks = ''
    let count = 0
    const label = (value: number, left: number, top: number, anchor: string) => {
      const el = labels[count] ?? svg('text')
      if (!labels[count]) {
        layer.append(el)
        labels.push(el)
      }
      count++
      el.setAttribute('x', String(left))
      el.setAttribute('y', String(top))
      el.setAttribute('text-anchor', anchor)
      const text = number.format(value)
      if (el.textContent !== text) el.textContent = text
    }
    const horizontal = y >= 0 && y <= height
    const vertical = x >= 0 && x <= width
    if (horizontal) ticks += `M0 ${y}H${width - 9}m-7 -5l7 5 -7 5`
    if (vertical) ticks += `M${x} ${height}V9m-5 7l5 -7 5 7`
    if (horizontal && vertical) label(0, x - 8, y + 18, 'end')
    for (let i = Math.ceil(-x / spacing); i <= (width - x) / spacing; i++) {
      if (i === 0) continue
      const left = Math.round(x + i * spacing)
      lines += `M${left + .5} 0V${height}`
      if (horizontal && left > 12 && left < width - 24) {
        ticks += `M${left} ${y - 3}v6`
        label(i * stride, left, y + 18, 'middle')
      }
    }
    for (let i = Math.ceil(-y / spacing); i <= (height - y) / spacing; i++) {
      if (i === 0) continue
      const top = Math.round(y + i * spacing)
      lines += `M0 ${top + .5}H${width}`
      if (vertical && top > 24 && top < height - 12) {
        ticks += `M${x - 3} ${top}h6`
        label(-i * stride, x - 8, top + 4, 'end')
      }
    }
    while (labels.length > count) labels.pop()!.remove()
    grid.setAttribute('d', lines)
    axes.setAttribute('d', ticks)
  }
  return { layer, paint }
}
