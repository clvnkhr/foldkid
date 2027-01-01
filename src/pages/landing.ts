import { ClickedSoundSnacks, ClickedNumberBus, ClickedEarlyLearning, ClickedStorybook, ClickedReadingLessons, ClickedSoundSwap, ClickedLandingGame, ClickedRandomGame, ClickedColorMixing, ClickedSequenceWords, ClickedTarot, ClickedCharacterLab } from '../message'
import { html } from 'foldkit/html'

import { ClickedAudioTest, ClickedBsl, ClickedBubbles, ClickedBubbles3d, ClickedHandwriting, ClickedChineseHandwriting, ClickedDotShapes, ClickedShapeMatch, ClickedPicnicBasket, ClickedCounter, ClickedDraw, ClickedFindIt, ClickedGrowingNumbers, ClickedMagneticBlocks, ClickedMemory, ClickedMusicBox, ClickedPhonemeGarden, ClickedRps, ClickedShapeWorkshop, ClickedSpeakerCalculator, ClickedTalkingClock, ClickedTalkingKeyboard, ClickedWhackamole, ClickedPattern, LandingDragEnded, LandingDragStarted, LandingDroppedOn } from '../message'
import { t, type StringKey } from '../i18n'
import { EarlyLearningRoom, earlyLearningRooms } from '../games/earlyLearningCatalogue'
import { pointerReorder } from '../pointerReorder'

type NavigationMessage = ReturnType<typeof ClickedCounter>
  | ReturnType<typeof ClickedFindIt>
  | ReturnType<typeof ClickedBubbles>
  | ReturnType<typeof ClickedDraw>
  | ReturnType<typeof ClickedMusicBox>
  | ReturnType<typeof ClickedMemory>
  | ReturnType<typeof ClickedPhonemeGarden>
  | ReturnType<typeof ClickedSpeakerCalculator>
  | ReturnType<typeof ClickedWhackamole>
  | ReturnType<typeof ClickedPattern>
  | ReturnType<typeof ClickedBsl>
  | ReturnType<typeof ClickedRps>
  | ReturnType<typeof ClickedMagneticBlocks>
  | ReturnType<typeof ClickedTalkingKeyboard>
  | ReturnType<typeof ClickedTalkingClock>
  | ReturnType<typeof ClickedGrowingNumbers>
  | ReturnType<typeof ClickedShapeWorkshop>
  | ReturnType<typeof ClickedBubbles3d>
  | ReturnType<typeof ClickedHandwriting>
  | ReturnType<typeof ClickedDotShapes>
  | ReturnType<typeof ClickedShapeMatch>
  | ReturnType<typeof ClickedPicnicBasket>
  | ReturnType<typeof ClickedColorMixing>
  | ReturnType<typeof ClickedSequenceWords>
  | ReturnType<typeof ClickedTarot>
  | ReturnType<typeof ClickedChineseHandwriting>
  | ReturnType<typeof ClickedCharacterLab>
  | ReturnType<typeof ClickedEarlyLearning>
  | ReturnType<typeof ClickedStorybook>
  | ReturnType<typeof ClickedReadingLessons>
  | ReturnType<typeof ClickedSoundSwap>
  | ReturnType<typeof ClickedSoundSnacks>
  | ReturnType<typeof ClickedNumberBus>
type Message = ReturnType<typeof ClickedLandingGame>
  | ReturnType<typeof ClickedAudioTest>
  | ReturnType<typeof ClickedRandomGame>
  | ReturnType<typeof LandingDragStarted>
  | ReturnType<typeof LandingDroppedOn>
  | ReturnType<typeof LandingDragEnded>

interface LandingGame {
  readonly msg: () => NavigationMessage
  readonly title: StringKey
  readonly emoji: string
  readonly room?: EarlyLearningRoom
}

export const LANDING_GAMES: readonly LandingGame[] = [
  { msg: ClickedCounter, title: 'counterTitle' as const, emoji: '🔢' },
  { msg: ClickedFindIt, title: 'findItTitle' as const, emoji: '🔎' },
  { msg: ClickedBubbles, title: 'bubblesTitle' as const, emoji: '🫧' },
  { msg: ClickedDraw, title: 'drawTitle' as const, emoji: '✍️' },
  { msg: ClickedMusicBox, title: 'musicBoxTitle' as const, emoji: '🎵' },
  { msg: ClickedMemory, title: 'memoryCardsTitle' as const, emoji: '🃏' },
  { msg: ClickedPhonemeGarden, title: 'phonemeGardenTitle' as const, emoji: '🌱' },
  { msg: ClickedSpeakerCalculator, title: 'calculatorTitle' as const, emoji: '🧮' },
  { msg: ClickedWhackamole, title: 'whackTitle' as const, emoji: '🔨' },
  { msg: ClickedPattern, title: 'patternTitle' as const, emoji: '🧩' },
  { msg: ClickedBsl, title: 'bslTitle' as const, emoji: '🤟' },
  { msg: ClickedRps, title: 'rpsTitle' as const, emoji: '✊' },
  { msg: ClickedMagneticBlocks, title: 'magneticBlocksTitle' as const, emoji: '🧲' },
  { msg: ClickedTalkingKeyboard, title: 'talkingKeyboardTitle' as const, emoji: '⌨️' },
  { msg: ClickedTalkingClock, title: 'talkingClockTitle' as const, emoji: '🕰️' },
  { msg: ClickedGrowingNumbers, title: 'growingNumbersTitle' as const, emoji: '📈' },
  { msg: ClickedShapeWorkshop, title: 'shapeWorkshopTitle' as const, emoji: '🔷' },
  { msg: ClickedBubbles3d, title: 'bubbles3dTitle' as const, emoji: '🔮' },
  { msg: ClickedHandwriting, title: 'handwritingTitle' as const, emoji: '🖍️' },
  { msg: ClickedDotShapes, title: 'dotShapesTitle' as const, emoji: '🔺' },
  { msg: ClickedShapeMatch, title: 'shapeMatchTitle' as const, emoji: '🔶' },
  { msg: ClickedPicnicBasket, title: 'picnicBasketTitle' as const, emoji: '🧺' },
  { msg: ClickedColorMixing, title: 'colorMixingTitle', emoji: '🎨' },
  { msg: ClickedSequenceWords, title: 'sequenceWordsTitle', emoji: '🗓️' },
  { msg: ClickedTarot, title: 'tarotTitle', emoji: '🌙' },
  { msg: ClickedChineseHandwriting, title: 'chineseHandwritingTitle', emoji: '字' },
  { msg: ClickedCharacterLab, title: 'characterLabTitle', emoji: '林' },
  ...EarlyLearningRoom.literals.map(room => ({
    msg: () => ClickedEarlyLearning({ room }),
    title: earlyLearningRooms[room].title, emoji: earlyLearningRooms[room].emoji, room,
  })),
  { msg: ClickedStorybook, title: 'storyBookTitle', emoji: '📚' },
  { msg: ClickedReadingLessons, title: 'readingLessonsTitle', emoji: '📖' },
  { msg: ClickedSoundSwap, title: 'soundSwapTitle', emoji: '🦜' },
  { msg: ClickedNumberBus, title: 'numberBusTitle', emoji: '🚌' },
  { msg: ClickedSoundSnacks, title: 'soundSnacksTitle', emoji: '👾' },
]

export const LANDING_GAME_COUNT = LANDING_GAMES.length

export const view = (order: readonly number[], hiddenGames: readonly boolean[], language: string, dragIndex: number) => {
  const h = html<Message>()
  const visibleOrder = order.filter(gameIdx => hiddenGames[gameIdx] !== true)

  return h.div(
    [h.Class('landing'), h.Attribute('data-multitouch-scroll', 'true')],
    [
      h.div([h.Class('header')], [
        h.h1([h.Class('logo')], [
          h.svg([h.Class('landing-icon'), h.AriaHidden(true), h.Attribute('focusable', 'false'), h.ViewBox('0 0 512 512'), h.Width('64'), h.Height('64')], [
            h.rect([h.Width('512'), h.Height('512'), h.Attribute('rx', '115'), h.Fill('#667eea')], []),
            h.circle([h.Cx('256'), h.Cy('268'), h.R('160'), h.Fill('#fef9c3')], []),
            h.ellipse([h.Cx('196'), h.Cy('240'), h.Attribute('rx', '22'), h.Attribute('ry', '26'), h.Fill('#475569')], []),
            h.ellipse([h.Cx('316'), h.Cy('240'), h.Attribute('rx', '22'), h.Attribute('ry', '26'), h.Fill('#475569')], []),
            h.circle([h.Cx('192'), h.Cy('232'), h.R('8'), h.Fill('#fff')], []),
            h.circle([h.Cx('312'), h.Cy('232'), h.R('8'), h.Fill('#fff')], []),
            h.path([h.D('M175 300 Q256 360 337 300'), h.Stroke('#475569'), h.StrokeWidth('14'), h.Attribute('stroke-linecap', 'round'), h.Fill('none')], []),
            h.circle([h.Cx('128'), h.Cy('120'), h.R('18'), h.Fill('#fde047')], []),
            h.circle([h.Cx('400'), h.Cy('160'), h.R('12'), h.Fill('#fde047')], []),
            h.circle([h.Cx('370'), h.Cy('100'), h.R('14'), h.Fill('#86efac')], []),
            h.circle([h.Cx('140'), h.Cy('380'), h.R('10'), h.Fill('#fca5a5')], []),
            h.circle([h.Cx('380'), h.Cy('370'), h.R('16'), h.Fill('#c4b5fd')], []),
          ]),
          t('appName', language),
        ]),
        h.p([h.Class('subtitle')], [t('pickGame', language)]),
        h.button([h.Class('btn btn-primary landing-random'), h.Attribute('type', 'button'), h.Disabled(visibleOrder.length === 0), h.OnClick(ClickedRandomGame())], [
          h.span([h.AriaHidden(true)], ['🎲']), t('landingRandomGame', language),
        ]),
      ]),
      h.div([
        h.Class('game-grid'),
        h.OnMount(pointerReorder<Message>({
          name: 'landingGamePointerReorder',
          itemSelector: '.game-card',
          handleSelector: '.game-card-drag-handle',
          start: index => LandingDragStarted({ index }),
          drop: index => LandingDroppedOn({ index }),
          end: () => LandingDragEnded(),
        })),
      ], [
        ...visibleOrder.map((gameIdx, displayIdx) => {
          const game = LANDING_GAMES[gameIdx]
          if (!game) return null
          return h.button(
            [
              h.Attribute('type', 'button'), h.Attribute('aria-label', t(game.title, language)),
              h.OnClick(ClickedLandingGame({ index: gameIdx })),
              h.Class('game-card' + (dragIndex === displayIdx ? ' game-card--dragging' : '')),
              ...(game.room ? [h.DataAttribute('early-room', game.room)] : []),
              h.DataAttribute('drag-index', displayIdx.toString()),
              h.AllowDrop(),
              h.OnDrop(LandingDroppedOn({ index: displayIdx })),
              h.Key(gameIdx.toString()),
            ],
            [
              h.span(
                [
                  h.Class('game-card-drag-handle'),
                  h.Attribute('draggable', 'true'),
                  h.Attribute('aria-label', t('landingReorderGame', language)),
                  h.Title(t('landingReorderGame', language)),
                  h.OnDragStart(LandingDragStarted({ index: displayIdx })),
                  h.OnDragEnd(LandingDragEnded()),
                ],
                ['⠿'],
              ),
              h.span([h.Class('game-emoji'), h.AriaHidden(true)], [game.emoji]),
              h.span([h.Class('game-name')], [t(game.title, language)]),
            ],
          )
        }),
      ]),
      h.div([h.Class('landing-footer')], [
        h.a(
          [h.Href('http://foldkit.dev'), h.Class('built-with'), h.Target('_blank')],
          [t('builtWithFoldkit', language)],
        ),
      ]),
      h.a(
        [h.OnClick(ClickedAudioTest()), h.Class('diag-link')],
        ['diag'],
      ),
    ],
  )
}
