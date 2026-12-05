import { Effect, Fiber, Stream } from 'effect'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mountReadingLesson } from './readingLessonsRuntime'

const pdf = vi.hoisted(() => ({ getDocument: vi.fn(), worker: { workerSrc: '' } }))
vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({
  getDocument: pdf.getDocument,
  GlobalWorkerOptions: pdf.worker,
  AnnotationMode: { DISABLE: 0 },
}))
vi.mock('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url', () => ({ default: '/pdf-worker.mjs' }))

const url = 'https://example.com/lesson.pdf'
const page = {
  getViewport: ({ scale }: { scale: number }) => ({ width: 100 * scale, height: 125 * scale }),
  render: vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() })),
}

const lesson = { numPages: 2, getPage: vi.fn(async () => page) }

const mount = () => {
  const element = document.createElement('div')
  const results: string[] = []
  document.body.append(element)
  const fiber = Effect.runFork(Stream.runForEach(mountReadingLesson(element, url), result =>
    Effect.sync(() => { results.push(result) })))
  return { element, results, dispose: () => Effect.runPromise(Fiber.interrupt(fiber)) }
}

beforeEach(() => {
  pdf.getDocument.mockReset()
  lesson.getPage.mockClear()
  page.render.mockClear()
})

describe('reading lesson renderer', () => {
  it('renders each PDF sheet in order and marks the position tapped', async () => {
    const destroy = vi.fn(async () => {})
    pdf.getDocument.mockReturnValue({ promise: Promise.resolve(lesson), destroy })
    const { element, results, dispose } = mount()
    try {
      await vi.waitFor(() => expect(results).toEqual(['ready']))
      expect(pdf.getDocument).toHaveBeenCalledWith({ url, disableWorkerRendering: true })
      expect(pdf.worker.workerSrc).toBe('/pdf-worker.mjs')
      expect(lesson.getPage.mock.calls).toEqual([[1], [2]])
      const firstSheet = element.querySelector<HTMLElement>('.reading-lessons-sheet')!
      const canvas = firstSheet.querySelector('canvas')!
      const marker = firstSheet.querySelector<HTMLElement>('.reading-lessons-pointer')!
      expect(element.querySelectorAll('.reading-lessons-sheet')).toHaveLength(2)
      expect(canvas.width).toBeGreaterThanOrEqual(1050)
      expect(marker.hidden).toBe(true)
      firstSheet.getBoundingClientRect = () => new DOMRect(40, 50, 200, 250)
      canvas.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 80, clientY: 100 }))
      expect(marker.hidden).toBe(false)
      expect(marker.style.left).toBe('20%')
      expect(marker.style.top).toBe('20%')
    } finally {
      await dispose()
      element.remove()
    }
    expect(element.querySelector('.reading-lessons-sheet')).toBeNull()
    expect(destroy).toHaveBeenCalledOnce()
  })

  it('cancels pending PDF work when the lesson is replaced and ignores its result', async () => {
    let resolve!: (value: typeof lesson) => void
    const promise = new Promise<typeof lesson>(finish => { resolve = finish })
    const destroy = vi.fn(async () => {})
    pdf.getDocument.mockReturnValue({ promise, destroy })
    const { element, results, dispose } = mount()
    try {
      await vi.waitFor(() => expect(pdf.getDocument).toHaveBeenCalledOnce())
      await dispose()
      expect(destroy).toHaveBeenCalledOnce()
      resolve(lesson)
      await promise
      expect(lesson.getPage).not.toHaveBeenCalled()
      expect(results).toEqual([])
      expect(element.querySelector('canvas')).toBeNull()
    } finally {
      await dispose()
      element.remove()
    }
  })

  it('reports render errors and releases the incomplete lesson', async () => {
    const destroy = vi.fn(async () => {})
    pdf.getDocument.mockReturnValue({ promise: Promise.resolve(lesson), destroy })
    page.render.mockImplementationOnce(() => ({
      promise: Promise.reject(new Error('Could not render the PDF')),
      cancel: vi.fn(),
    }))
    const { element, results, dispose } = mount()
    try {
      await vi.waitFor(() => expect(results).toEqual(['failed']))
      expect(element.querySelector('canvas')).toBeNull()
      expect(destroy).toHaveBeenCalledOnce()
    } finally {
      await dispose()
      element.remove()
    }
  })
})
