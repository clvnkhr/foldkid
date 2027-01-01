import { Effect } from 'effect'
import { Render } from 'foldkit'
import type { html } from 'foldkit/html'

const paths = {
  home: 'M3 10 12 2l9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  settings: 'M10 2h4l.6 3 2 .9 2.7-1.5 2 3.4-2.2 2V14l2.2 2-2 3.5-2.7-1.4-2 .9-.6 3h-4l-.6-3-2-.9-2.7 1.4-2-3.5 2.2-2V10L2.7 8l2-3.5 2.7 1.4 2-.9ZM15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 1 1 6.4 0Z',
  auto: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18a9 9 0 0 0 0-18Z',
  light: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.3 1.3M17.7 17.7 19 19M5 19l1.3-1.3M17.7 6.3 19 5M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0Z',
  dark: 'M21 14A9.2 9.2 0 1 1 10 3a8.9 8.9 0 0 0 11 11ZM18 2v6m-3-3h6',
  check: 'M4 12l5 5L20 6',
  previous: 'M20 12H4m7-7-7 7 7 7',
  next: 'M4 12h16m-7-7 7 7-7 7',
  skip: 'M4 12h12M10 5l7 7-7 7M21 5v14',
  erase: 'M3 12 13 2l9 9-10 10H8l-5-5q-2-2 0-4ZM8 7l9 9M12 21h10',
  reset: 'M3 10a9 9 0 1 1 2.5 8.5M3 4v6h6',
  shuffle: 'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-7q1-2 4-2h2m-3-3 3 3-3 3',
  hint: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M12 17v-6m-2-2 2 2 2-2',
  speaker: 'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  show: 'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  hide: 'M2 10q10 12 20 0M5 13l-2 3m6-1-1 4m7-4 1 4m3-6 2 3',
  ear: 'M4 10a8 8 0 0 1 16 0c0 5-4 5-5 9a4 4 0 0 1-8 0M8 10a4 4 0 1 1 7 3l-3 3M8 10q4 1 2 4',
}
export const toyIcon = <M>(h: ReturnType<typeof html<M>>, icon: keyof typeof paths) => h.svg([
  h.ViewBox('0 0 24 24'), h.AriaHidden(true), h.Attribute('focusable', 'false'), h.Width('26'), h.Height('26'),
  h.Fill(icon === 'auto' ? 'currentColor' : ['hint', 'light', 'dark'].includes(icon) ? '#ffd567' : 'none'), h.Stroke('currentColor'), h.StrokeWidth('2.3'),
  h.StrokeLinecap('round'), h.Attribute('stroke-linejoin', 'round'),
], [h.path([h.D(paths[icon]), h.Attribute('fill-rule', 'evenodd')], [])])

// A single silent demonstration for a child who pauses at a new game.
export const guide = <M>(h: ReturnType<typeof html<M>>) => h.svg([
  h.Class('toy-hand'), h.ViewBox('0 0 64 76'), h.Width('57'), h.Height('68'),
  h.AriaHidden(true), h.Attribute('focusable', 'false'), h.Attribute('opacity', '0'),
  h.Stroke('#472b55'), h.StrokeWidth('3.5'), h.Attribute('stroke-linejoin', 'round'),
], [
  h.path([h.Fill('#fff8de'), h.D('M23 60 5 39C0 31 8 27 13 31L20 37V10C20 0 32 0 32 10V24Q38 17 43 26Q51 23 54 31Q63 30 60 46L53 61Z')], []),
  h.rect([h.Attribute('x', '20'), h.Attribute('y', '58'), h.Width('36'), h.Height('14'), h.Attribute('rx', '5'), h.Fill('#4dded4')], []),
])

export const sparkle = <M>(h: ReturnType<typeof html<M>>, revision: number) =>
  h.svg([h.Class('toy-stars'), h.Key('win' + revision), h.ViewBox('-200 -200 400 400'), h.AriaHidden(true), h.Attribute('focusable', 'false')],
    Array.from({ length: 18 }, (_, i) => h.g([h.Attribute('transform', 'rotate(' + i * 20 + ')')], [
      h.path([h.Attribute('transform', 'translate(0 -' + (110 + i % 3 * 30) + ') rotate(' + (i * 15) + ')'),
        h.D('M0-15 4-5 16-4 7 3 10 14 0 8-10 14-7 3-16-4-4-5Z'),
        h.Fill(i % 2 ? '#ffd034' : '#fff188'), h.Stroke('#e88919'), h.StrokeWidth('1.8'), h.Attribute('stroke-linejoin', 'round')], []),
    ])))

// Some WebKit releases expose animate() but reject SVG transforms.
const animate = (node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
  try { node.animate?.(frames, options) } catch { /* The static end state is already rendered. */ }
}

// A short, bounded celebration. Never wait for a transition event, which
// WebKit can skip when a tab goes into the background.
export const afterParty = (selector: string, delay: number) => Render.afterCommit.pipe(
  Effect.andThen(Effect.suspend(() => {
    const node = globalThis.document?.querySelector(selector)
    if (!node || !node.getBoundingClientRect().width) return Effect.void
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return Effect.sleep(800)
    node.querySelectorAll('.toy-stars path').forEach((star, i) => {
      const distance = 110 + i % 3 * 30
      animate(star, [
        { transform: 'scale(.01)', opacity: 0 },
        { transform: 'translateY(-' + distance + 'px) rotate(130deg)', opacity: 1, offset: .58 },
        { transform: 'translateY(-190px) rotate(190deg) scale(.4)', opacity: 0 },
      ], { duration: 970, delay: (i * 5 % 18) * 19, easing: 'ease-out', fill: 'both' })
    })
    return Effect.sleep(delay)
  })),
)

// Animate the destination from a source still present in the layout. State
// is already committed, so no move can get stuck when animation is unavailable.
export const hop = (source: Element, destination: HTMLElement, delay = 0) => {
  const win = destination.ownerDocument.defaultView
  if (!win || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !destination.animate) return
  const a = source.getBoundingClientRect()
  const b = destination.getBoundingClientRect()
  if (!a.width || !a.height || !b.width || !b.height) return
  const x = a.left + a.width / 2 - b.left - b.width / 2
  const y = a.top + a.height / 2 - b.top - b.height / 2
  const scale = Math.max(.5, Math.min(2, a.width / b.width))
  animate(destination, [
    { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')' },
    { transform: 'translate(' + x * .52 + 'px,' + (y * .5 - 32) + 'px) scale(1.15)', offset: .42 },
    { transform: 'translate(0,0) scale(.95)', offset: .88 },
    { transform: 'none' },
  ], { duration: 355, delay, easing: 'ease-in-out', fill: 'backwards' })
}
