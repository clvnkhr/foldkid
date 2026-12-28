import { Schema as S } from 'effect'
import type { StringKey } from '../i18n'

export const EarlyLearningGame = S.Literals([
  'fireflyCount', 'snackPlates', 'towerBuilders', 'patternTrain',
  'shadowSafari', 'whereBunny', 'animalHomes', 'dressWeather', 'teddyRoutine', 'feelingsFaces',
  'fillFrame', 'lilyPadNumbers', 'bridgeBuilder', 'sameAmount', 'spinToMatch',
  'puzzleHalves', 'oppositePairs', 'cleanUpCrew', 'goTogether', 'oddOneOut',
])
export type EarlyLearningGame = typeof EarlyLearningGame.Type

export const EarlyLearningRoom = S.Literals(['pond', 'workshop', 'woodland', 'teddy', 'studio', 'pairs'])
export type EarlyLearningRoom = typeof EarlyLearningRoom.Type

export const earlyLearningRooms = {
  pond: { title: 'earlyRoomPondTitle', emoji: '🪷', games: ['fireflyCount', 'lilyPadNumbers', 'snackPlates', 'fillFrame', 'sameAmount'] },
  workshop: { title: 'earlyRoomWorkshopTitle', emoji: '🚂', games: ['towerBuilders', 'bridgeBuilder', 'patternTrain'] },
  woodland: { title: 'earlyRoomWoodlandTitle', emoji: '🐰', games: ['whereBunny', 'animalHomes', 'shadowSafari'] },
  teddy: { title: 'earlyRoomTeddyTitle', emoji: '🧸', games: ['teddyRoutine', 'dressWeather', 'cleanUpCrew', 'feelingsFaces'] },
  studio: { title: 'earlyRoomStudioTitle', emoji: '🍉', games: ['puzzleHalves', 'spinToMatch'] },
  pairs: { title: 'earlyRoomPairsTitle', emoji: '🎪', games: ['goTogether', 'oppositePairs', 'oddOneOut'] },
} as const satisfies Record<EarlyLearningRoom, {
  title: StringKey; emoji: string; games: readonly [EarlyLearningGame, ...EarlyLearningGame[]]
}>

export const earlyLearningCatalogue = {
  fireflyCount: { title: 'earlyFireflyCount', emoji: '✨', accent: '#5b4c94' },
  snackPlates: { title: 'earlySnackPlates', emoji: '🍓', accent: '#b43e66' },
  towerBuilders: { title: 'earlyTowerBuilders', emoji: '🧱', accent: '#197888' },
  patternTrain: { title: 'earlyPatternTrain', emoji: '🚂', accent: '#2c7962' },
  shadowSafari: { title: 'earlyShadowSafari', emoji: '🔦', accent: '#78563a' },
  whereBunny: { title: 'earlyWhereBunny', emoji: '🐰', accent: '#526f39' },
  animalHomes: { title: 'earlyAnimalHomes', emoji: '🪺', accent: '#317050' },
  dressWeather: { title: 'earlyDressWeather', emoji: '🌦️', accent: '#3b6f9e' },
  teddyRoutine: { title: 'earlyTeddyRoutine', emoji: '🧸', accent: '#9a623c' },
  feelingsFaces: { title: 'earlyFeelingsFaces', emoji: '😊', accent: '#8e5297' },
  fillFrame: { title: 'earlyFillFrame', emoji: '🔲', accent: '#467946' },
  lilyPadNumbers: { title: 'earlyLilyPadNumbers', emoji: '🐸', accent: '#32755f' },
  bridgeBuilder: { title: 'earlyBridgeBuilder', emoji: '🌉', accent: '#30769a' },
  sameAmount: { title: 'earlySameAmount', emoji: '🍒', accent: '#a75064' },
  spinToMatch: { title: 'earlySpinToMatch', emoji: '🔄', accent: '#6653a4' },
  puzzleHalves: { title: 'earlyPuzzleHalves', emoji: '🍉', accent: '#9a4968' },
  oppositePairs: { title: 'earlyOppositePairs', emoji: '☯️', accent: '#426f9d' },
  cleanUpCrew: { title: 'earlyCleanUpCrew', emoji: '🧹', accent: '#877144' },
  goTogether: { title: 'earlyGoTogether', emoji: '🧦', accent: '#954d83' },
  oddOneOut: { title: 'earlyOddOneOut', emoji: '🦄', accent: '#805b9a' },
} as const satisfies Record<EarlyLearningGame, { title: StringKey; emoji: string; accent: string }>
