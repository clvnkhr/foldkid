import type { StringKey } from '../i18n'
import type { LearningChoice, LearningPicture, LearningTrial } from './earlyLearningTypes'

const teddy = { symbol: '🧸', label: 'earlyTeddy', size: 'small' } as const

const pictureChoice = (id: string, symbol: string, label: StringKey) => ({
  id,
  picture: { symbol, label },
})

const rotateChoices = (choices: readonly LearningChoice[], round: number): readonly LearningChoice[] => {
  const offset = (round + Math.floor(round / choices.length)) % choices.length
  return [...choices.slice(offset), ...choices.slice(0, offset)]
}

const gear = {
  hat: pictureChoice('hat', '🧢', 'earlyWeatherHat'),
  sunglasses: pictureChoice('sunglasses', '🕶️', 'earlyWeatherSunglasses'),
  umbrella: pictureChoice('umbrella', '☂️', 'earlyWeatherUmbrella'),
  coat: pictureChoice('coat', '🧥', 'earlyWeatherCoat'),
  scarf: pictureChoice('scarf', '🧣', 'earlyWeatherScarf'),
  gloves: pictureChoice('gloves', '🧤', 'earlyWeatherGloves'),
}

const sun = { symbol: '☀️', label: 'earlyWeatherSun', size: 'large' } as const
const rain = { symbol: '🌧️', label: 'earlyWeatherRain', size: 'large' } as const
const snow = { symbol: '❄️', label: 'earlyWeatherSnow', size: 'large' } as const

const weatherRounds = [
  { weather: sun, prompt: 'earlyWeatherSunnyPrompt', gear: [gear.hat, gear.coat, gear.scarf] },
  { weather: rain, prompt: 'earlyWeatherRainyPrompt', gear: [gear.umbrella, gear.sunglasses, gear.scarf] },
  { weather: snow, prompt: 'earlyWeatherSnowyPrompt', gear: [gear.coat, gear.sunglasses, gear.hat] },
  { weather: sun, prompt: 'earlyWeatherSunnyPrompt', gear: [gear.sunglasses, gear.gloves, gear.coat] },
  { weather: snow, prompt: 'earlyWeatherSnowyPrompt', gear: [gear.scarf, gear.sunglasses, gear.hat] },
  { weather: rain, prompt: 'earlyWeatherRainyPrompt', gear: [gear.umbrella, gear.gloves, gear.sunglasses] },
  { weather: snow, prompt: 'earlyWeatherSnowyPrompt', gear: [gear.gloves, gear.hat, gear.sunglasses] },
] as const satisfies readonly {
  weather: LearningPicture
  prompt: StringKey
  gear: readonly [LearningChoice, LearningChoice, LearningChoice]
}[]

const dressWeather = (round: number, wins: number): LearningTrial => {
  const trial = weatherRounds[round % weatherRounds.length]!
  const selected = trial.gear[0]
  return {
    prompt: trial.prompt,
    scene: [teddy, trial.weather],
    choices: rotateChoices(trial.gear.slice(0, wins < 3 ? 2 : 3), round),
    answer: [selected.id],
    successScene: [teddy, { ...selected.picture, size: 'large' }, { ...trial.weather, size: 'small' }],
  }
}

const bedtime = [
  pictureChoice('brush', '🪥', 'earlyRoutineBrush'),
  pictureChoice('read', '📖', 'earlyRoutineRead'),
  pictureChoice('sleep', '🛏️', 'earlyRoutineSleep'),
] as const
const outing = [
  pictureChoice('socks', '🧦', 'earlyRoutineSocks'),
  pictureChoice('shoes', '👟', 'earlyRoutineShoes'),
  pictureChoice('bag', '🎒', 'earlyRoutineBag'),
] as const
const morning = [
  pictureChoice('wake', '⏰', 'earlyRoutineWake'),
  pictureChoice('dress', '👕', 'earlyRoutineDress'),
  pictureChoice('breakfast', '🥣', 'earlyRoutineBreakfast'),
] as const
const afterPlay = [
  pictureChoice('putAway', '🧺', 'earlyRoutinePutAway'),
  pictureChoice('wash', '🧼', 'earlyRoutineWash'),
  pictureChoice('snack', '🍎', 'earlyRoutineSnack'),
] as const

const routines = [
  { actions: bedtime, beginner: 'earlyRoutineBedtimeTwo', practiced: 'earlyRoutineBedtimeThree' },
  { actions: outing, beginner: 'earlyRoutineOutingTwo', practiced: 'earlyRoutineOutingThree' },
  { actions: morning, beginner: 'earlyRoutineMorningTwo', practiced: 'earlyRoutineMorningThree' },
  { actions: afterPlay, beginner: 'earlyRoutinePlayTwo', practiced: 'earlyRoutinePlayThree' },
] as const satisfies readonly {
  actions: readonly LearningChoice[]
  beginner: StringKey
  practiced: StringKey
}[]

const teddyRoutine = (round: number, wins: number): LearningTrial => {
  const routine = routines[round % routines.length]!
  const practiced = wins >= 3
  const actions = practiced ? routine.actions : routine.actions.slice(0, 2)
  const stepScenes = Array.from({ length: actions.length + 1 }, (_, completed): readonly LearningPicture[] => [
    { ...teddy, size: completed === actions.length ? 'large' : 'small' },
    ...actions.map(({ picture }, index): LearningPicture => ({
      ...picture,
      size: index === completed ? 'large' : 'small',
      ...(index < completed ? { badge: '✓' } : {}),
    })),
  ])
  return {
    prompt: practiced ? routine.practiced : routine.beginner,
    scene: stepScenes[0]!,
    choices: rotateChoices(actions, round),
    answer: actions.map(action => action.id),
    stepScenes,
  }
}

const expressions = [
  { face: '😊', choice: pictureChoice('happy', '😃', 'earlyFeelingHappy'), prompt: 'earlyFeelingHappyPrompt' },
  { face: '😢', choice: pictureChoice('sad', '🙁', 'earlyFeelingSad'), prompt: 'earlyFeelingSadPrompt' },
  { face: '😠', choice: pictureChoice('angry', '😡', 'earlyFeelingAngry'), prompt: 'earlyFeelingAngryPrompt' },
  { face: '😮', choice: pictureChoice('surprised', '😲', 'earlyFeelingSurprised'), prompt: 'earlyFeelingSurprisedPrompt' },
] as const satisfies readonly { face: string; choice: LearningChoice; prompt: StringKey }[]

const feelingsFaces = (round: number, wins: number): LearningTrial => {
  const index = round % expressions.length
  const expression = expressions[index]!
  const distractors = [1, 2].slice(0, wins < 3 ? 1 : 2)
    .map(offset => expressions[(index + offset) % expressions.length]!.choice)
  return {
    prompt: expression.prompt,
    scene: [teddy, { symbol: expression.face, label: expression.choice.picture.label, size: 'large' }],
    choices: rotateChoices([expression.choice, ...distractors], round),
    answer: [expression.choice.id],
    successScene: [teddy, { ...expression.choice.picture, size: 'large' }],
  }
}

export const everydayTrials = { dressWeather, teddyRoutine, feelingsFaces }
