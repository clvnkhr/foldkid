import type { LearningPicture, LearningTrial } from './earlyLearningTypes'

const animals = {
  elephant: { symbol: '🐘', label: 'earlyAnimalElephant' },
  octopus: { symbol: '🐙', label: 'earlyAnimalOctopus' },
  penguin: { symbol: '🐧', label: 'earlyAnimalPenguin' },
  giraffe: { symbol: '🦒', label: 'earlyAnimalGiraffe' },
  butterfly: { symbol: '🦋', label: 'earlyAnimalButterfly' },
  turtle: { symbol: '🐢', label: 'earlyAnimalTurtle' },
  snail: { symbol: '🐌', label: 'earlyAnimalSnail' },
  crab: { symbol: '🦀', label: 'earlyAnimalCrab' },
  bird: { symbol: '🐦', label: 'earlyAnimalBird' },
  spider: { symbol: '🕷️', label: 'earlyAnimalSpider' },
  camel: { symbol: '🐪', label: 'earlyAnimalCamel' },
  cow: { symbol: '🐄', label: 'earlyAnimalCow' },
  polarBear: { symbol: '🐻‍❄️', label: 'earlyAnimalPolarBear' },
  frog: { symbol: '🐸', label: 'earlyAnimalFrog' },
  squirrel: { symbol: '🐿️', label: 'earlyAnimalSquirrel' },
} as const satisfies Readonly<Record<string, LearningPicture>>
type Animal = keyof typeof animals

// Start with strongly contrasting outlines. The third choice brings in closer contours.
const safariSets = [
  ['elephant', 'penguin', 'crab'],
  ['octopus', 'giraffe', 'spider'],
  ['giraffe', 'crab', 'camel'],
  ['butterfly', 'snail', 'bird'],
  ['snail', 'butterfly', 'turtle'],
  ['crab', 'elephant', 'spider'],
  ['turtle', 'giraffe', 'snail'],
  ['penguin', 'octopus', 'bird'],
  ['spider', 'elephant', 'crab'],
  ['bird', 'turtle', 'butterfly'],
  ['camel', 'snail', 'giraffe'],
] as const satisfies ReadonlyArray<readonly [Animal, Animal, Animal]>

const landmarks = [
  { id: 'flower', picture: { symbol: '🌼', label: 'earlyBunnyFlower' }, reveal: 'earlyBunnyByFlower' },
  { id: 'mushroom', picture: { symbol: '🍄', label: 'earlyBunnyMushroom' }, reveal: 'earlyBunnyByMushroom' },
  { id: 'log', picture: { symbol: '🪵', label: 'earlyBunnyLog' }, reveal: 'earlyBunnyByLog' },
  { id: 'leaves', picture: { symbol: '🌿', label: 'earlyBunnyLeaves' }, reveal: 'earlyBunnyByLeaves' },
  { id: 'rock', picture: { symbol: '🪨', label: 'earlyBunnyRock' }, reveal: 'earlyBunnyByRock' },
] as const

const habitats = {
  nest: { symbol: '🪹', label: 'earlyHomeNest' },
  web: { symbol: '🕸️', label: 'earlyHomeWeb' },
  sea: { symbol: '🌊', label: 'earlyHomeSea' },
  desert: { symbol: '🏜️', label: 'earlyHomeDesert' },
  farm: { symbol: '🚜', label: 'earlyHomeFarm' },
  ice: { symbol: '🧊', label: 'earlyHomeIce' },
  pond: { symbol: '🪷', label: 'earlyHomePond' },
  tree: { symbol: '🌳', label: 'earlyHomeTree' },
} as const satisfies Readonly<Record<string, LearningPicture>>
type Habitat = keyof typeof habitats

// Offer places with different habitats so each animal has one clear match on screen.
const animalHomesSets = [
  ['bird', 'nest', 'sea', 'web'],
  ['spider', 'web', 'sea', 'nest'],
  ['octopus', 'sea', 'farm', 'desert'],
  ['camel', 'desert', 'sea', 'nest'],
  ['cow', 'farm', 'ice', 'web'],
  ['polarBear', 'ice', 'farm', 'desert'],
  ['frog', 'pond', 'ice', 'desert'],
  ['squirrel', 'tree', 'sea', 'ice'],
] as const satisfies ReadonlyArray<readonly [Animal, Habitat, Habitat, Habitat]>

const roundIndex = (round: number, size: number): number =>
  Number.isSafeInteger(round) && round >= 0 ? round % size : 0

const variant = (round: number, salt: number, size: number): number => {
  const mixed = Math.imul(round + salt, 0x45d9f3b)
  return ((mixed ^ (mixed >>> 16)) >>> 0) % size
}

const choiceOrder = <Choice>(choices: readonly Choice[], round: number, salt: number): Choice[] => {
  const permutation = variant(round, salt, choices.length * 2)
  const start = permutation % choices.length
  const rotated = [...choices.slice(start), ...choices.slice(0, start)]
  return permutation >= choices.length ? rotated.reverse() : rotated
}

const optionCount = (wins: number): number => wins >= 3 ? 3 : 2

const shadowSafari = (round: number, wins: number): LearningTrial => {
  const set = safariSets[roundIndex(round, safariSets.length)]!
  const neighbors = [...safariSets[(round + 4) % safariSets.length]!, ...safariSets[(round + 7) % safariSets.length]!]
  const sightings = [...new Set<Animal>([...set, ...neighbors])].slice(0, wins < 2 ? 3 : 5)
  const answer = sightings.slice(0, wins < 2 ? 1 : 2)
  return {
    prompt: 'earlySafariTorch',
    scene: answer.map(id => ({ ...animals[id], style: 'shadow' })),
    choices: choiceOrder(sightings, round, 37).map(id => ({ id, picture: animals[id] })),
    answer,
    unordered: true,
    celebrationMs: 2100,
  }
}

const whereBunny = (round: number, wins: number): LearningTrial => {
  const spotCount = Math.min(landmarks.length, 3 + wins)
  const bunnyCount = wins >= 5 ? 3 : wins >= 2 ? 2 : 1
  // Shuffle the layout and the destinations independently. A particular prop
  // or screen position never signals where one of the rabbits will hide.
  const shuffle = <A>(items: readonly A[], salt: number): A[] => {
    const ordered = [...items]
    for (let index = ordered.length - 1; index > 0; index--) {
      const swap = variant(round, salt + index * 317, index + 1)
      const displaced = ordered[index]!
      ordered[index] = ordered[swap]!
      ordered[swap] = displaced
    }
    return ordered
  }
  const spots = shuffle(landmarks, 89).slice(0, spotCount)
  const answer = shuffle(spots, 1097).slice(0, bunnyCount).map(spot => spot.id)
  const choices = spots.map(({ id, picture }) => ({ id, picture }))
  const reveal = spots.map(({ id, picture, reveal }) =>
    answer.includes(id) ? { ...picture, badge: '🐰', label: reveal } : picture)
  return {
    prompt: bunnyCount === 1 ? 'earlyBunnyFind' : 'earlyBunniesFind',
    scene: [{ symbol: '🐾', label: 'earlyBunnyTracks' }],
    choices,
    answer,
    unordered: true,
    preview: {
      prompt: bunnyCount === 1 ? 'earlyBunnyWatch' : 'earlyBunniesWatch',
      scene: reveal,
      durationMs: 1500 + (bunnyCount - 1) * 420,
    },
    successScene: reveal,
  }
}

const animalHomes = (round: number, wins: number): LearningTrial => {
  const [animal, home, ...otherPlaces] = animalHomesSets[roundIndex(round, animalHomesSets.length)]!
  const options = [home, ...otherPlaces].slice(0, optionCount(wins))
  return {
    prompt: 'earlyAnimalHomePrompt',
    scene: [{ ...animals[animal], size: 'large' }],
    choices: choiceOrder(options, round, 113).map(id => ({ id, picture: habitats[id] })),
    answer: [home],
    successScene: [animals[animal], habitats[home]],
  }
}

export const discoveryTrials = { shadowSafari, whereBunny, animalHomes }
