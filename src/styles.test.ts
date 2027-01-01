import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { LANDING_GAMES } from './pages/landing'
import { earlyLearningRooms } from './games/earlyLearningCatalogue'

const srcDir = dirname(fileURLToPath(import.meta.url))
const stylesEntryPath = join(srcDir, 'styles.css')

const readStylesheet = (filePath: string, seen = new Set<string>()): string => {
  if (seen.has(filePath)) return ''
  seen.add(filePath)
  const css = readFileSync(filePath, 'utf8')
  return css.replace(/@import\s+['"](.+?)['"];/g, (_, importPath: string) =>
    readStylesheet(join(dirname(filePath), importPath), seen),
  )
}

const PER_GAME_BUDGET = { lines: 600, bytes: 13000, gzip: 3500 }

const NON_GAME_BUDGETS: Record<string, { lines: number; bytes: number; gzip: number }> = {
  'styles/base.css': { lines: 320, bytes: 7000, gzip: 2200 },
  'styles/landing.css': { lines: 160, bytes: 3000, gzip: 1200 },
  'styles/settings.css': { lines: 280, bytes: 5000, gzip: 1500 },
}

const styles = readStylesheet(stylesEntryPath)
const stylesEntry = readFileSync(stylesEntryPath, 'utf8')
// Each full-screen scene links its own Vite stylesheet for exactly the
// lifetime of the page. Include it in both the selector and loaded-page caps.
const sceneSheets = [
  'numberBus.css', 'soundSnacks.css', 'rps.css', 'growingNumbers.css', 'shapeWorkshop.css', 'dotShapes.css',
  'earlyLearningPondRoom.css', 'earlyLearningWoodland.css', 'earlyLearningTeddyRoom.css',
  'earlyLearningPictureStudio.css', 'earlyLearningPairs.css',
]
const sceneStyles = sceneSheets.map(file => readStylesheet(join(srcDir, 'styles', file)))
const everyStyle = [styles, ...sceneStyles].join('\n')

const NON_GAME_OVERHEAD = { lines: 800, bytes: 15000, gzip: 5000 }
const PER_GAME_CONTRIBUTION = { lines: 210, bytes: 6000, gzip: 1100 }

// Each playroom groups several games under a single landing card.
const playableActivityCount = LANDING_GAMES.reduce(
  (total, { room }) => total + (room ? earlyLearningRooms[room].games.length : 1), 0,
)
const appWideStylesheetBudget = {
  lines: NON_GAME_OVERHEAD.lines + playableActivityCount * PER_GAME_CONTRIBUTION.lines,
  bytes: NON_GAME_OVERHEAD.bytes + playableActivityCount * PER_GAME_CONTRIBUTION.bytes,
  gzipBytes: NON_GAME_OVERHEAD.gzip + playableActivityCount * PER_GAME_CONTRIBUTION.gzip,
}

const readSourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return readSourceFiles(path)
    if (!entry.name.endsWith('.ts') || entry.name.endsWith('.test.ts')) return []
    return [readFileSync(path, 'utf8')]
  })

const appSource = readSourceFiles(srcDir).join('\n')

const generatedClassNames = new Set([
  // Worksheet columns are rendered from their typed endpoint side.
  'sequence-words-column--number', 'sequence-words-column--word',
  'lang-fa',
  'calc-theme-1',
  'calc-theme-2',
  'calc-theme-3',
  'calc-theme-4',
  'whack-mole--type-1',
  'whack-mole--type-2',
  'whack-mole--type-3',
  'whack-mole--type-4',
  'pat-tile--0',
  'pat-tile--1',
  'pat-tile--2',
  'pat-tile--3',
  'magnetic-block-eye--left',
  'magnetic-block-eye--right',
  'talking-keyboard-row--0',
  'talking-keyboard-row--1',
  'talking-keyboard-row--2',
  'bubble--star',
  'bubble--heart',
  'bubble--triangle',
  'bubble--oval',
  'bubble--semicircle',
  'bubble--donut',
  'bubble--rectangle',
  'bubble--diamond',
  'bubble--trapezoid',
  'bubble--square',
  'bubble--pentagon',
  'bubble--hexagon',
  'bubble--heptagon',
  'bubble--octagon',
])

const stripDataUrls = (css: string): string =>
  css.replace(/url\([^)]*\)/g, '')

const cssClassNames = (css: string): string[] =>
  [...new Set(
    [...stripDataUrls(css).matchAll(/\.(-?[_a-zA-Z]+[_a-zA-Z0-9-]*)/g)]
      .map(match => match[1]!)
      .filter(className => !generatedClassNames.has(className)),
  )].sort()

const cssRule = (selector: string, source = everyStyle): string => {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return source.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`))?.[1] ?? ''
}

describe('styles.css invariants', () => {
  it('keeps drag surfaces scoped and independent of the shared home controls', () => {
    expect(cssRule('.toy-stage [data-piece]')).toMatch(/touch-action:\s*none/)
    expect(cssRule('.toy-stage [data-held]')).toMatch(/pointer-events:\s*none/)
    expect(cssRule('.toy-stars')).toMatch(/pointer-events:\s*none/)
    expect(styles).toContain('.toy-stage button:focus-visible')
    expect(styles).toContain('prefers-reduced-motion')
    for (const selector of ['.number-bus', '.sound-snacks']) {
      const layout = cssRule(selector, everyStyle)
      expect(layout).toContain('var(--safe-top)')
      expect(layout).toContain('var(--safe-bottom)')
      expect(layout).toContain('100dvh')
    }
  })

  it('keeps the six garden flowers visible and focusable without a scrolling card list', () => {
    expect(cssRule('.phoneme-bed')).toContain('repeat(2,1fr) / repeat(3,1fr)')
    expect(cssRule('.phoneme-game button:focus-visible')).toContain('outline:')
    expect(cssRule('.phoneme-page')).toContain('var(--safe-bottom)')
  })

  it('reserves dragging for Sound Swap wheels and keeps the picture picker scrollable', () => {
    expect(cssRule('.swap-wheel button')).toContain('touch-action: none')
    expect(cssRule('.swap-library, .swap-library *')).toContain('touch-action: pan-y')
    expect(cssRule('.swap-game button:focus-visible')).toContain('outline:')
  })

  it('keeps playroom drags inside the stage and feedback clear of touch targets', () => {
    expect(cssRule('.early-learning-stage [data-early-drag]')).toContain('touch-action: none')
    expect(cssRule('.early-learning-stage [data-early-moving]')).toContain('pointer-events: none')
    expect(cssRule('.early-learning-cheer')).toContain('pointer-events: none')
    expect(cssRule('.early-learning-activities')).toContain('flex-wrap: wrap')
    expect(cssRule('.early-learning-room button:focus-visible')).toContain('outline:')
  })

  it('keeps long calculator digits readable and scrollable inside the safe area', () => {
    const page = cssRule('.calc-page')
    expect(page).toContain('var(--safe-top)')
    expect(page).toContain('var(--safe-bottom)')
    const lines = cssRule('.calc-equation, .calc-value')
    expect(lines).toContain('overflow-wrap: anywhere')
    expect(lines).toContain('overflow-y: auto')
    expect(lines).toContain('touch-action: pan-y')
    expect(styles).toContain('.calc-btn:focus-visible')
  })

  it('keeps playrooms, stories and reading lessons clear of the fixed navigation', () => {
    for (const page of ['.early-learning-page', '.storybook-page', '.reading-lessons-page']) {
      expect(cssRule(page), page).toContain('var(--safe-top)')
      expect(cssRule(page), page).toContain('var(--safe-bottom)')
    }
    expect(cssRule('.storybook-page')).toContain('touch-action: pan-y')
    expect(cssRule('.storybook-control svg')).toContain('pointer-events: none')
    expect(cssRule('.reading-lessons-control svg')).toContain('pointer-events: none')
  })

  it('separates the sign language round and score, including when space runs out', () => {
    expect(cssRule('.bsl-round')).toContain('flex-wrap: wrap')
    expect(cssRule('.bsl-round')).toContain('gap:')
  })

  it('keeps the optional voice trace out of normal builds and lets taps pass through its preview', () => {
    const diagnostics = readStylesheet(join(srcDir, 'styles/voiceDiagnostics.css'))
    expect(styles).not.toContain('.voice-log')
    expect(cssRule('.voice-log', diagnostics)).toContain('pointer-events: none')
    const level = (rule: string) => Number(rule.match(/z-index:\s*(\d+)/)?.[1])
    expect(level(cssRule('.voice-log', diagnostics))).toBeLessThan(level(cssRule('.settings-panel')))
    expect(cssRule('.voice-log summary', diagnostics)).toContain('pointer-events: auto')
    const history = cssRule('.voice-log-history', diagnostics)
    expect(history).toContain('pointer-events: auto')
    expect(history).toContain('touch-action: pan-y')
    expect(history).toContain('overflow-y: auto')
  })

  it('keeps Character Lab touch input scoped and hash colors readable in both themes', () => {
    expect(cssRule('.character-lab-stage')).toContain('touch-action: none')
    expect(styles.match(/(?:^|\n)\.character-lab-piece\s*\{([^}]*)\}/)?.[1]).toContain('touch-action: none')
    expect(cssRule('.character-lab-drop')).toContain('touch-action: manipulation')
    expect(cssRule('.character-lab-palette')).toContain('flex-direction: column')
    const paletteControls = cssRule('.character-lab-toolbar, .character-lab-actions, .character-lab-characters, .character-lab-radicals')
    expect(paletteControls).toContain('flex-wrap: wrap')
    expect(paletteControls).not.toContain('overflow-y: auto')
    expect(cssRule('.character-lab-paging')).toContain('max-width: 100%')
    expect(cssRule('.character-lab-card')).toContain('minmax(0, 1fr)')
    expect(cssRule('.character-lab-card')).toContain('overflow: hidden')
    expect(cssRule('body:has(.character-lab-page), .app:has(.character-lab-page)')).toContain('height: 100dvh')
    expect(cssRule('.character-lab-divider')).toContain('border-top: 1px solid')
    expect(cssRule('.character-lab-actions .character-lab-random')).toContain('font-weight: 800')
    expect(cssRule('.character-lab-forms')).toContain('pointer-events: none')
    expect(cssRule('.character-lab-forms')).toContain('position: absolute')
    expect(cssRule('.character-lab-search')).toContain('font-size: 1rem')
    expect(cssRule('.character-lab-search')).toContain('touch-action: manipulation')
    expect(cssRule('.character-lab-drop, .character-lab-piece')).toContain('var(--char-light-ink)')
    expect(cssRule('.dark .character-lab-drop, .dark .character-lab-piece')).toContain('var(--char-dark-ink)')
    expect(cssRule('.character-lab-glyph')).toContain('pointer-events: none')
    expect(cssRule('.character-lab-page')).toContain('var(--safe-top)')
    expect(cssRule('.character-lab-toolbar')).toContain('var(--safe-top)')
    expect(cssRule('.character-lab-actions button, .character-lab-pager')).toContain('min-height: 44px')
    expect(styles).toContain('.character-lab-piece:focus-visible')
    expect(styles).toContain('.character-lab-piece { animation: none; }')
  })
  it('keeps the root stylesheet as an import manifest', () => {
    expect(stylesEntry.trim().split('\n').every(line => line.startsWith('@import '))).toBe(true)
  })

  it('does not keep orphaned class selectors', () => {
    const orphaned = cssClassNames(everyStyle).filter(className => !appSource.includes(className))

    expect(orphaned).toEqual([])
  })

  it('keeps critical app surfaces styled', () => {
    for (const selector of [
      '.app',
      '.settings-panel',
      '.balls-container',
      '.emoji-grid',
      '.bubbles-container',
      '.settings-song-list',
      '.musicbox-card',
      '.piano-key',
    ]) {
      expect(styles, selector).toContain(selector)
    }
  })

  it('keeps Shape Match touch targets roomy and clear of the fixed navigation', () => {
    expect(cssRule('.shape-match-page')).toContain('env(safe-area-inset-top');
    expect(cssRule('.shape-match-page')).toContain('100dvh');
    expect(cssRule('.shape-match-home')).toContain('min-height: 112px');
    expect(cssRule('.shape-match-homes')).toContain('minmax(0, 1fr)');
    expect(cssRule('.shape-match-home svg')).toContain('pointer-events: none');
    expect(styles).toContain('.shape-match-home:focus-visible');
    expect(styles).toContain('.shape-match-home { transition: none; }');
  })

  it('gives Picnic Basket reachable food buttons and a nonblocking flight overlay', () => {
    expect(cssRule('.picnic-basket-page')).toContain('100dvh')
    expect(cssRule('.picnic-basket-page')).toContain('env(safe-area-inset-top')
    expect(cssRule('.picnic-basket-food')).toContain('min-height: 110px')
    expect(cssRule('.picnic-basket-choices')).toContain('minmax(0, 1fr)')
    expect(cssRule('.picnic-basket-food-icon')).toContain('pointer-events: none')
    expect(cssRule('.picnic-basket-flight')).toContain('pointer-events: none')
    expect(cssRule('.picnic-basket-basket-items')).toContain('pointer-events: none')
    expect(styles).toContain('.picnic-basket-food:focus-visible')
    expect(styles).toContain('.picnic-basket-food { transition: none; }')
  })

  it('keeps Picnic Basket celebrations contained, pointerless and optional under reduced motion', () => {
    expect(cssRule('.picnic-basket-card')).toContain('overflow: hidden')
    for (const selector of ['.picnic-basket-celebration', '.picnic-basket-confetti', '.picnic-basket-glow']) {
      expect(cssRule(selector)).toContain('pointer-events: none')
    }
    expect(styles).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*\.picnic-basket-card\[data-picnic-status\] \.picnic-basket-basket\s*\{\s*animation:\s*none/)
  })

  it('keeps mole hit effects local to the board and clear of touch targets', () => {
    const board = cssRule('.whack-grid')
    const layer = cssRule('.whack-fx-layer')
    const particles = cssRule('.whack-fx-ring,\n.whack-fx-puff,\n.whack-fx-particle')

    expect(board).toContain('position: relative')
    expect(board).toContain('isolation: isolate')
    expect(layer).toContain('position: absolute')
    expect(layer).toContain('pointer-events: none')
    expect(particles).toContain('pointer-events: none')
    expect(particles).toContain('will-change: transform, opacity')
  })

  it('keeps musicbox clear of navigation and makes the phone song picker compact', () => {
    expect(cssRule('.musicbox-page')).toContain('calc(4rem + var(--safe-top))')
    expect(cssRule('.musicbox-card .btn-tiny')).toContain('min-width: 44px')
    expect(cssRule('.musicbox-song-picker, .playback-btns')).toContain('grid-column: 1/-1')
    expect(cssRule('.musicbox-dropdown')).toContain('min-width: 0')
    expect(cssRule('.musicbox-dropdown')).toContain('flex: 0 0 auto')
    expect(cssRule('.musicbox-controls')).toContain('grid-template-columns: minmax(0, 1fr) auto')
    expect(cssRule('.musicbox-controls')).not.toContain('overflow: hidden')
    expect(cssRule('.musicbox-card .title')).toContain('font-size: 1.1rem')
    expect(cssRule('.musicbox-song-picker .musicbox-select')).toContain('text-overflow: ellipsis')
  })

  it('keeps musicbox drumpads in the same footprint as the piano keyboard', () => {
    const piano = cssRule('.piano-container')
    const drumPad = cssRule('.drum-pad-panel')
    const drumGrid = cssRule('.drum-pad-grid')

    expect(drumPad).toContain('width: 100%')
    expect(drumPad).toContain('height: 150px')
    expect(drumPad).toContain('padding: 5px 4px 0')
    expect(piano).toContain('width: 100%')
    expect(piano).toContain('height: 150px')
    expect(piano).toContain('padding: 5px 4px 0')
    expect(drumGrid).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))')
    expect(drumGrid).toContain('grid-template-rows: repeat(2, minmax(0, 1fr))')
  })

  it('keeps the settings panel scrollable on touch devices', () => {
    const settingsPanel = cssRule('.settings-panel')
    const dragHandle = cssRule('.settings-drag-handle')

    expect(settingsPanel).toContain('overflow-y: auto')
    expect(settingsPanel).toContain('touch-action: pan-y')
    expect(settingsPanel).toContain('-webkit-overflow-scrolling: touch')
    expect(dragHandle).toContain('touch-action: none')
  })

  it('keeps shared navigation and settings controls inside iOS safe areas', () => {
    const nav = cssRule('.nav-bar')
    const settings = cssRule('.settings-panel')

    expect(cssRule(':root')).toContain('--safe-top: env(safe-area-inset-top, 0px)')
    expect(cssRule(':root')).toContain('--safe-bottom: env(safe-area-inset-bottom, 0px)')
    expect(nav).toContain('var(--safe-top)')
    expect(nav).toContain('env(safe-area-inset-right')
    expect(nav).toContain('env(safe-area-inset-left')
    expect(nav).toContain('pointer-events: none')
    expect(cssRule('.back-btn')).toContain('pointer-events: auto')
    expect(cssRule('.back-btn')).toContain('min-width: 44px')
    expect(cssRule('.back-btn')).toContain('min-height: 44px')
    expect(settings).toContain('calc(1.5rem + var(--safe-top))')
    expect(settings).toContain('max(1.5rem, env(safe-area-inset-right, 0px))')
    expect(settings).toContain('calc(1.5rem + var(--safe-bottom))')
    expect(settings).toContain('max-height: 100dvh')
  })

  it('keeps fixed game pages below the native navigation without stretching full-height boards', () => {
    const fullPage = cssRule(':is(.counter-page,.talking-keyboard-page)')
    const fullCard = cssRule(':is(.counter-card,.talking-keyboard-card)')
    expect(fullPage).toContain('calc(var(--page-top) + var(--safe-top))')
    expect(fullPage).toContain('max(var(--page-bottom), var(--safe-bottom))')
    expect(fullCard).toContain('100dvh - var(--page-top) - var(--safe-top) - max(var(--page-bottom), var(--safe-bottom))')
    expect(cssRule(':is(.shape-workshop-page,.growing-numbers-page)')).toContain('calc(4.5rem + var(--safe-top))')
    for (const page of ['.magnetic-blocks-page', '.phoneme-page', '.talking-clock-page', '.draw-page']) {
      expect(cssRule(page), page).toContain('var(--safe-top)')
    }
    expect(styles).toContain('--page-top:3.75rem;--page-bottom:.3rem;padding-inline:.3rem')
    expect(cssRule('.draw-top')).toContain('display: flex')
    expect(cssRule('.draw-swatch')).toContain('min-height: 44px')
    expect(cssRule('.draw-board')).toContain('touch-action: none')
  })

  it('lets the 3D play area fill the viewport around its controls', () => {
    const app = cssRule('.app--bubbles3d')
    const nav = cssRule('.app--bubbles3d .nav-bar')
    const page = cssRule('.bubbles3d-page')
    const card = cssRule('.bubbles3d-card')
    const stage = cssRule('.bubbles3d-stage')
    const fallback = cssRule('.bubbles3d-bubble-buttons')

    expect(app).toContain('height: 100dvh')
    expect(nav).toContain('position: relative')
    expect(page).toContain('flex: 1 1 0')
    expect(page).toContain('min-height: 0')
    expect(page).toContain('safe-area-inset-bottom')
    expect(card).toContain('width: 100%')
    expect(card).toContain('max-width: none')
    expect(card).toContain('min-height: 0')
    expect(stage).toContain('flex: 1 1 0')
    expect(stage).toContain('min-height: 0')
    expect(stage).not.toContain('height: clamp')
    expect(fallback).toContain('overflow-y: auto')
    expect(fallback).toContain('touch-action: pan-y')
  })

  it('keeps 3D creation holds separate from ordinary touch buttons', () => {
    const color = cssRule('.bubbles3d-color-button')
    const shape = cssRule('.bubbles3d-shape-button')
    expect(color).toContain('touch-action: none')
    expect(color).toContain('min-height: 44px')
    expect(shape).toContain('touch-action: manipulation')
    expect(shape).toContain('overflow-wrap: anywhere')
    expect(styles).toContain('.bubbles3d-color-button:focus-visible')
    expect(styles).toContain('.bubbles3d-color-button--charging')
  })

  it('keeps the 3D board and fallback feedback on the effective app theme', () => {
    const stage = cssRule('.bubbles3d-stage')
    const fallback = cssRule('.bubbles3d-stage[data-renderer="ready"] .bubbles3d-bubble-buttons:focus-within')
    const bubble = cssRule('.bubbles3d-bubble-button')
    const focus = cssRule('.bubbles3d-bubble-button:focus-visible')
    const labels = cssRule('.bubbles3d-shape-icon, .bubbles3d-shape-number')

    expect(stage).toContain('var(--settings-bg)')
    expect(stage).toContain('var(--cell-hover-bg)')
    expect(stage).toContain('border: 1px solid var(--btn-secondary-bg)')
    expect(fallback).toContain('background: var(--card-bg)')
    expect(fallback).toContain('border: 1px solid var(--btn-secondary-bg)')
    expect(cssRule('.bubbles3d-empty')).toContain('color: var(--text-primary)')
    expect(bubble).toContain('color: var(--text-primary)')
    expect(labels).toContain('background: var(--card-bg)')
    expect(focus).toContain('outline: 3px solid var(--text-primary)')
  })

  it('keeps four Growing Numbers cards visible with scrollable history', () => {
    const strip = cssRule('.growing-numbers-sequence--explore')
    const term = cssRule('.growing-numbers-term')

    expect(strip).toContain('display: flex')
    expect(strip).toContain('overflow-x: auto')
    expect(strip).toContain('scroll-snap-type: x proximity')
    expect(strip).toContain('-webkit-overflow-scrolling: touch')
    expect(strip).toContain('--growing-numbers-term-width: calc((100% - 3 * var(--growing-numbers-gap)) / 4)')
    expect(term).toContain('flex: 0 0 var(--growing-numbers-term-width, auto)')
    expect(term).toContain('content-visibility: auto')
  })

  it('keeps dot drawing touch input scoped, points round, and controls reachable', () => {
    const board = cssRule('.dot-shapes-board')
    const point = cssRule('.dot-shapes-point')
    const lines = cssRule('.dot-shapes-lines')
    const actions = cssRule('.dot-shapes-actions button')
    const page = cssRule('.dot-shapes-page')

    expect(board).toContain('touch-action: none')
    expect(board).toContain('min-width: 0')
    expect(point).toContain('width: 44px')
    expect(point).toContain('height: 44px')
    expect(point).toContain('border-radius: 50%')
    expect(lines).toContain('pointer-events: none')
    expect(actions).toContain('touch-action: manipulation')
    expect(actions).toContain('min-height: 44px')
    expect(page).toContain('var(--safe-top)')
    expect(page).toContain('var(--safe-bottom)')
    expect(everyStyle).toContain('.dot-shapes-point:focus-visible')
    expect(cssRule('.dot-shapes-card')).toContain('background: var(--card-bg)')
  })

  it('keeps handwriting tracing scoped to the board with reachable native controls', () => {
    const board = cssRule('.handwriting-board')
    const choices = cssRule('.handwriting-choices')
    const choice = cssRule('.handwriting-choice, .handwriting-more')
    const controls = cssRule('.handwriting-mode, .handwriting-case')
    const page = cssRule('.handwriting-page')

    expect(board).toContain('touch-action: none')
    expect(board).toContain('height: 100%')
    expect(cssRule('.handwriting-slate')).toContain('container-type: size')
    expect(board).toContain('width: 100%')
    expect(controls).toContain('touch-action: manipulation')
    expect(controls).toContain('min-height: 44px')
    expect(choice).toContain('min-height: 44px')
    expect(choices).toContain('flex-wrap: wrap')
    expect(choices).not.toContain('overflow-x')
    expect(choices).toContain('touch-action: manipulation')
    expect(page).toContain('var(--safe-top)')
    expect(page).toContain('var(--safe-bottom)')
    expect(styles).toContain('.handwriting-board:focus-visible')
    expect(styles).toContain('.handwriting-actions button:focus-visible')
  })

  it('keeps Chinese tracing square with wrapped character choices and a clear active stroke', () => {
    const board = cssRule('.chinese-handwriting-board')
    const picker = cssRule('.chinese-handwriting-picker')
    expect(board).toContain('aspect-ratio: 1')
    expect(board).toContain('width: min(100cqw, 100cqh)')
    expect(picker).toContain('flex-wrap: wrap')
    expect(picker).toContain('touch-action: pan-y')
    expect(picker).not.toContain('overflow-x')
    expect(cssRule('.chinese-handwriting-selectors, .chinese-handwriting-pagination')).toContain('flex-wrap: wrap')
    expect(cssRule('.chinese-handwriting-select-label select')).toContain('min-height: 44px')
    expect(cssRule('.chinese-handwriting-select-label select')).toContain('min-width: 0')
    expect(cssRule('.chinese-handwriting-guide[data-active="true"]')).toContain('opacity: 1')
  })

  it('keeps the vector Biang glyph pointerless and its dense tracing strokes distinct', () => {
    const glyph = cssRule('.chinese-handwriting-biang-glyph')
    expect(glyph).toContain('width: 2em')
    expect(glyph).toContain('height: 2em')
    expect(glyph).toContain('fill: currentColor')
    expect(glyph).toContain('stroke: none')
    expect(glyph).toContain('pointer-events: none')
    expect(glyph).not.toContain('font-family')
    expect(cssRule('.chinese-handwriting-choice--biang')).toContain('flex-basis: 5rem')
    expect(cssRule('.chinese-handwriting-board[data-special="biang"] .chinese-handwriting-guide')).toContain('stroke-width: 1.4')
    expect(cssRule('.chinese-handwriting-target .chinese-handwriting-biang-glyph')).toContain('width: 2.5em')
    expect(cssRule('.chinese-handwriting-board[data-special="biang"] .chinese-handwriting-ink')).toContain('stroke-width: 2.6')
    expect(cssRule('.chinese-handwriting-board[data-special="biang"] .handwriting-ink-highlight')).toContain('stroke-width: .45')
  })

  it('keeps handwriting themes, translated controls, and reduced-motion completion readable', () => {
    const card = cssRule('.handwriting-card')
    const ink = cssRule('.handwriting-ink')
    const completed = cssRule('.handwriting-board[data-complete="true"]')
    const toolbar = cssRule('.handwriting-toolbar')

    expect(card).toContain('background: var(--card-bg)')
    expect(card).toContain('color: var(--text-primary)')
    expect(toolbar).toContain('flex-wrap: wrap')
    expect(cssRule('.handwriting-mode, .handwriting-case')).toContain('overflow-wrap: anywhere')
    expect(cssRule('.handwriting-feedback')).toContain('overflow-wrap: anywhere')
    expect(ink).toContain('stroke-linecap: round')
    expect(ink).not.toMatch(/(?:^|;)\s*stroke\s*:/)
    expect(completed).toContain('border-color: var(--number-color)')
    expect(styles).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.handwriting-mode[^}]*transition:\s*none/)
    expect(cssRule('.handwriting-keyboard-hint')).toContain('clip-path: inset(50%)')
    expect(cssRule('.handwriting-cursive, .handwriting-cursive .handwriting-choice')).toContain('cursive')
  })

  it('keeps Find It card boxes stable while sizing single and pair emoji separately', () => {
    const emojiCell = cssRule('.emoji-cell')
    const pairsCell = cssRule('.emoji-cell--pairs')

    expect(emojiCell).toContain('width: 100%')
    expect(emojiCell).toContain('aspect-ratio: 1')
    expect(emojiCell).toContain('--findit-emoji-size: clamp(2.6rem, 14vmin, 6.4rem)')
    expect(emojiCell).toContain('font-size: var(--findit-emoji-size)')
    expect(pairsCell).toContain('--findit-emoji-size: clamp(1.6rem, 8.3vmin, 3.4rem)')
    expect(pairsCell).toContain('font-size: var(--findit-emoji-size)')
  })

  it('anchors Tarot’s deck and reserves space for the revealed card and its name', () => {
    expect(cssRule('.tarot-table')).toContain('align-items: flex-start')
    expect(cssRule('.tarot-pile .tarot-reveal')).toContain('aspect-ratio: 3/5')
    expect(cssRule('.tarot-reveal > .tarot-face')).toContain('position: absolute')
    expect(cssRule('.tarot-pile-cards')).toMatch(/padding-bottom:\s*[\d.]+rem/)
    expect(cssRule('.tarot-pile-layer')).toContain('pointer-events: none')
  })

  it('keeps every paged Bubble shape visible and its dark-mode selection readable', () => {
    for (const shape of ['semicircle', 'rectangle', 'diamond', 'trapezoid', 'square', 'pentagon', 'hexagon', 'heptagon', 'octagon']) {
      expect(cssRule(`.bubble--${shape}`), shape).toContain('clip-path:')
    }

    const donut = cssRule('.bubble--donut')
    expect(donut).toContain('-webkit-mask: radial-gradient')
    expect(donut).toContain('mask: radial-gradient')

    const active = cssRule('.shape-btn--active')
    expect(active).toContain('background: #4f46e5')
    expect(active).toContain('color: #fff')

    const darkActive = cssRule('.dark .shape-btn--active')
    expect(darkActive).toContain('background: #818cf8')
    expect(darkActive).toContain('color: #111827')

    const darkNext = cssRule('.dark .shape-btn--next')
    expect(darkNext).toContain('background: #334155')
    expect(darkNext).toContain('color: #f8fafc')

    const darkNextPressed = cssRule('.dark .shape-btn--next:active')
    expect(darkNextPressed).toContain('background: #1e293b')
    expect(darkNextPressed).toContain('color: #f8fafc')
  })

  it('gives the Bubble star a broad sheen without centre or single-lobe artifacts', () => {
    const starShading = cssRule('.bubble--star::before')
    const starHighlight = cssRule('.bubble--star::after')

    expect(starShading).toContain('radial-gradient(ellipse 85% 65%')
    expect(starShading).toContain('linear-gradient')
    expect(starShading).not.toContain('conic-gradient')
    expect(starHighlight).toContain('display: none')
  })

  it('keeps the Talking Keyboard zoo trio within one emoji footprint', () => {
    const trio = cssRule('.talking-keyboard-emoji-trio')
    const firstAnimal = cssRule('.talking-keyboard-emoji-trio > span:first-child')

    expect(trio).toContain('display: inline-grid')
    expect(trio).toContain('grid-template-columns: repeat(2, 1em)')
    expect(trio).toContain('grid-template-rows: repeat(2, 1em)')
    expect(trio).toContain('font-size: 0.5em')
    expect(firstAnimal).toContain('grid-column: 1 / -1')
  })

  it('bounds Talking Keyboard height and reflows keys into five touch-friendly rows on phones', () => {
    const card = cssRule('.talking-keyboard-card')
    const showcase = cssRule('.talking-keyboard-showcase')
    const word = cssRule('.talking-keyboard-word')
    const keys = cssRule('.talking-keyboard-keys')
    const key = cssRule('.talking-keyboard-key')

    expect(card).toContain('max-width: none')
    expect(showcase).toContain('min-height: clamp(14rem, 29dvh, 17rem)')
    expect(word).toContain('min-height: 2.04em')
    expect(keys).toContain('flex: 0 0 auto')
    expect(everyStyle).toContain('grid-template-rows: repeat(5,1fr)')
    expect(everyStyle).toContain('.talking-keyboard-row { display: contents; }')
    expect(keys).toContain('width: 100%')
    expect(key).toContain('max-width: none')
    expect(key).toContain('height: 100%')
  })

  it('does not keep unused keyframes', () => {
    const keyframes = [...everyStyle.matchAll(/@keyframes\s+([-_a-zA-Z0-9]+)/g)].map(match => match[1]!)

    for (const name of keyframes) {
      const references = everyStyle.match(new RegExp(`\\b${name}\\b`, 'g')) ?? []
      expect(references.length, name).toBeGreaterThan(1)
    }
  })

  it('keeps each stylesheet within its domain budget', () => {
    // Check dependencies of scene entry points and diagnostics as well as direct imports.
    for (const filePath of readdirSync(join(srcDir, 'styles')).filter(file => file.endsWith('.css'))) {
      const css = readFileSync(join(srcDir, 'styles', filePath), 'utf8')
      const budget = NON_GAME_BUDGETS[`styles/${filePath}`] ?? PER_GAME_BUDGET
      expect(css.split('\n').length, `${filePath} lines`).toBeLessThanOrEqual(budget.lines)
      expect(Buffer.byteLength(css, 'utf8'), `${filePath} bytes`).toBeLessThanOrEqual(budget.bytes)
      expect(gzipSync(css).length, `${filePath} gzip bytes`).toBeLessThanOrEqual(budget.gzip)
    }
  })

  it('budgets every linked scene and keeps room artwork out of the initial sheet', () => {
    const linked = [...appSource.matchAll(/styles\/([\w-]+\.css)\?url/g)].map(match => match[1])
    expect([...new Set(linked)].sort()).toEqual([...sceneSheets].sort())
    for (const selector of ['.early-pond', '.early-teddy', '.picture-studio']) {
      expect(styles).not.toContain(selector)
      expect(everyStyle).toContain(selector)
    }
  })

  it('keeps the combined stylesheet within an app-wide budget', () => {
    for (const active of [styles, ...sceneStyles.map(scene => styles + scene)]) {
      expect(active.split('\n').length).toBeLessThanOrEqual(appWideStylesheetBudget.lines)
      expect(Buffer.byteLength(active, 'utf8')).toBeLessThanOrEqual(appWideStylesheetBudget.bytes)
      expect(gzipSync(active).length).toBeLessThanOrEqual(appWideStylesheetBudget.gzipBytes)
    }
  })
})
