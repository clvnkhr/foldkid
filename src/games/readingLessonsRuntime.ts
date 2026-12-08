import { Effect, Queue, Stream } from 'effect'
import { Render } from 'foldkit'
import type { PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist'

type LoadResult = 'ready' | 'failed'

const MIN_RASTER_WIDTH = 1050
const MAX_RASTER_WIDTH = 1800
const MAX_RASTER_PIXELS = 4_000_000

const renderLesson = (element: Element, url: string, report: (result: LoadResult) => void): (() => void) => {
  const document = element.ownerDocument
  const sheets: { sheet: HTMLElement; canvas: HTMLCanvasElement }[] = []
  const markers = new Map<EventTarget, HTMLElement>()
  let mounted = true
  let loadingTask: PDFDocumentLoadingTask | undefined
  let renderTask: RenderTask | undefined
  const isActive = (): boolean => mounted && element.isConnected

  const disposePdf = (): void => {
    renderTask?.cancel()
    renderTask = undefined
    if (loadingTask) void loadingTask.destroy().catch(() => {})
    loadingTask = undefined
  }

  const disposeSheets = (): void => {
    markers.clear()
    for (const { sheet, canvas } of sheets) {
      canvas.width = canvas.height = 0
      sheet.remove()
    }
    sheets.length = 0
  }

  // Use native clicks to keep swiping the lesson and pinching the page available.
  const point = (event: Event): void => {
    if (!(event instanceof MouseEvent) || !event.target || event.button !== 0) return
    const marker = markers.get(event.target)
    const sheet = marker?.parentElement
    if (!marker || !sheet) return
    const { left, top, width, height } = sheet.getBoundingClientRect()
    if (width <= 0 || height <= 0) return
    const x = (event.clientX - left) / width
    const y = (event.clientY - top) / height
    if (x < 0 || x > 1 || y < 0 || y > 1) return
    marker.style.left = `${x * 100}%`
    marker.style.top = `${y * 100}%`
    marker.hidden = false
  }
  element.addEventListener('click', point)

  const load = async (): Promise<void> => {
    const [pdf, { default: workerSrc }] = await Promise.all([
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
    ])
    if (!isActive()) return
    pdf.GlobalWorkerOptions.workerSrc = workerSrc
    loadingTask = pdf.getDocument({ url, disableWorkerRendering: true })
    const lesson = await loadingTask.promise
    const fragment = document.createDocumentFragment()
    const dpr = document.defaultView?.devicePixelRatio ?? 1
    const rasterWidth = Math.min(MAX_RASTER_WIDTH, Math.max(MIN_RASTER_WIDTH, element.clientWidth * dpr))

    for (let number = 1; number <= lesson.numPages; number++) {
      if (!isActive()) return
      const page = await lesson.getPage(number)
      if (!isActive()) return
      const size = page.getViewport({ scale: 1 })
      const scale = Math.min(rasterWidth / size.width, Math.sqrt(MAX_RASTER_PIXELS / (size.width * size.height)))
      const viewport = page.getViewport({ scale })
      const canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      const sheet = document.createElement('div')
      sheet.className = 'reading-lessons-sheet'
      const marker = document.createElement('div')
      marker.className = 'reading-lessons-pointer'
      marker.hidden = true
      marker.setAttribute('aria-hidden', 'true')
      markers.set(canvas, marker)
      sheet.append(canvas, marker)
      sheets.push({ sheet, canvas })

      renderTask = page.render({ canvas, viewport, background: '#fff', annotationMode: pdf.AnnotationMode.DISABLE })
      await renderTask.promise
      renderTask = undefined
      if (!isActive()) return
      fragment.append(sheet)
    }

    if (!isActive()) return
    if (!sheets.length) {
      report('failed')
      return
    }
    element.append(fragment)
    report('ready')
  }

  void load().catch(() => {
    disposeSheets()
    if (isActive()) report('failed')
  }).finally(disposePdf)

  return () => {
    mounted = false
    disposePdf()
    element.removeEventListener('click', point)
    disposeSheets()
  }
}

export const mountReadingLesson = (element: Element, url: string): Stream.Stream<LoadResult> =>
  Stream.callback<LoadResult>(queue => Effect.gen(function* () {
    yield* Render.afterCommit
    yield* Effect.acquireRelease(
      Effect.sync(() => renderLesson(element, url, result => { Queue.offerUnsafe(queue, result) })),
      dispose => Effect.sync(dispose),
    )
    return yield* Effect.never
  }))
