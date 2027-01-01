import type { html } from 'foldkit/html'

type Drawing<M> = ReturnType<typeof html<M>>

const icons = {
  paint: 'M12 3C6 3 2 7 2 12s4 9 9 9c3 0 4-2 3-4s0-3 2-3h2c7 0 4-11-6-11Z',
  dice: 'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4Z',
  speaker: 'M3 9h4l6-5v16l-6-5H3ZM17 8q3 4 0 8m3-11q5 7 0 14',
  delete: 'M9 5h10q3 0 3 3v8q0 3-3 3H9L2 12ZM12 9l6 6m0-6-6 6',
}

export const toolIcon = <M>(h: Drawing<M>, icon: keyof typeof icons) => {
  const dot = (x: number, y: number, color = 'currentColor') =>
    h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R('1.6'), h.Fill(color)], [])
  return h.svg([h.ViewBox('0 0 24 24'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.path([h.D(icons[icon]), h.Fill(icon === 'paint' ? '#fff8e3' : 'none'), h.Stroke('currentColor'),
      h.StrokeWidth('2'), h.StrokeLinecap('round'), h.Attribute('stroke-linejoin', 'round')], []),
    ...icon === 'dice' ? [dot(8, 8), dot(8, 16), dot(12, 12), dot(16, 8), dot(16, 16)]
      : icon === 'paint' ? [dot(7, 11, '#fa6470'), dot(12, 7.5, '#ffaf00'), dot(17, 9.5, '#008e91'), dot(8.5, 16, '#7560e6')] : [],
  ])
}

export const kitten = <M>(h: Drawing<M>, happy: boolean) => {
  const ink = '#54353b'
  const path = (d: string, color: string, stroke = 'none', width = 3) =>
    h.path([h.D(d), h.Fill(color), h.Stroke(stroke), h.StrokeWidth(String(width))], [])
  return h.svg([
    h.Class('calc-kitten'), h.ViewBox('0 0 100 96'), h.AriaHidden(true),
    h.Attribute('focusable', 'false'), h.StrokeLinecap('round'), h.Attribute('stroke-linejoin', 'round'),
  ], [
    path('M13 45Q9 8 18 10Q24 10 36 23Q50 19 64 23Q78 9 83 10Q91 9 87 45C106 94 -6 94 13 45Z', '#ffb646', ink, 3.5),
    path('M19 34 19 19 30 28ZM81 34 81 19 70 28Z', '#fe7b78'),
    path('M39 27l3 6m8-7v9m11-8-3 6', 'none', '#d67629', 4),
    path('M14 54Q27 67 41 53Q50 44 59 53Q73 67 86 54C91 86 9 86 14 54', '#fff5da'),
    path('M24 57h5m42 0h5', 'none', '#ff8878', 6),
    path(happy ? 'M27 47q6-11 12 0m22 0q6-11 12 0' : 'M33 44v4m34-4v4', 'none', ink, happy ? 4 : 7),
    path('M47 53h6l-3 3Z', ink, ink),
    path('M41 58q4 6 9-2 5 8 9 2M4 50l12 3M5 63l12-3M96 50l-12 3M95 63l-12-3', 'none', ink),
    path('M18 78a11 10 0 1 1 22 0c0 12-22 12-22 0Zm42 0a11 10 0 1 1 22 0c0 12-22 12-22 0Z', '#fff5da', ink),
    path('M26 82v5m6-5v5m36-5v5m6-5v5', 'none', ink, 2),
    ...(happy ? [path('M5 10 8 16 14 19 8 22 5 28 2 22 -3 19 2 16ZM93 2l2 7 6 3-6 3-2 7-2-7-6-3 6-3Z', '#ffcf31')] : []),
  ])
}
