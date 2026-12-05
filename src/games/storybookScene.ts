import { html, type Html } from 'foldkit/html'

const h = html()

export const shape = (d: string, color: string): Html => h.path([h.D(d), h.Fill(color)], [])
export const line = (d: string, color: string, width = 3): Html => h.path([
  h.D(d), h.Fill('none'), h.Stroke(color), h.StrokeWidth(String(width)), h.StrokeLinecap('round'),
  h.Attribute('stroke-linejoin', 'round'),
], [])
export const circle = (x: number, y: number, r: number, color: string): Html =>
  h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R(String(r)), h.Fill(color)], [])
export const ellipse = (x: number, y: number, rx: number, ry: number, color: string): Html => h.ellipse([
  h.Cx(String(x)), h.Cy(String(y)), h.Attribute('rx', String(rx)), h.Attribute('ry', String(ry)), h.Fill(color),
], [])
export const rect = (x: number, y: number, width: number, height: number, color: string, radius = 0): Html => h.rect([
  h.X(String(x)), h.Y(String(y)), h.Width(String(width)), h.Height(String(height)), h.Fill(color), h.Attribute('rx', String(radius)),
], [])
export const group = (children: readonly Html[], transform?: string): Html =>
  h.g(transform ? [h.Transform(transform)] : [], children)

export const place = (x: number, y: number, scale: number, art: Html, flip = false): Html =>
  group([art], `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`)

export const cloud = (x: number, y: number, scale: number, color = '#fff5dd'): Html =>
  place(x, y, scale, shape('M-68 6q5-13 26-12 14-24 38-12 11-5 23 11 28-2 38 13 1 9-19 9h-87q-24 1-19-9Z', color))

export const flower = (x: number, y: number, scale: number, petals: string): Html => place(x, y, scale, group([
  line('M0 1q5 10 1 27m0-8q-4-5-10-6m11 3 9-7', '#667956', 2.5),
  shape('M-3-3q-11-8-4-13 5-3 8 5 7-9 12-3 4 6-5 10 10 5 5 11-5 4-12-4-5 10-11 5-5-6 7-11Z', petals),
  circle(1, -3, 4, '#c58644'),
]))
