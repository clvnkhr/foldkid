import type { SongScore } from '../score'

// Singing games from Jessie H. Bancroft, Games for the Playground, Home,
// School and Gymnasium, 1909, pp. 263–293 (scores 1–18).
// https://www.gutenberg.org/files/25660/25660-h/25660-h.htm
// Keep the pickups with their phrase and shorten the last note accordingly.
// The harmonies, tempos and occasional extra actions are for Music Box.

const farmer: SongScore = {
  id: 'playFarmer', title: 'The Farmer in the Dell', emoji: '🧑‍🌾',
  key: 'F', meter: 4, pickup: 1, bpm: 104,
  melody: [
    'C4 F4:0.75 F4:0.25 F4:0.75 F4:0.25 F4 -:0.5',
    'G4:0.5 A4:0.75 A4:0.25 A4:0.75 A4:0.25 A4 -',
    'C5 C5:0.75 D5:0.25 C5:0.75 A4:0.25 F4:0.5',
    'G4:0.5 A4:0.75 A4:0.25 G4:0.75 G4:0.25 F4',
  ],
  chords: '- F:8 F:4 C7:2 F',
  verses: [
    'The farmer in the dell', 'The farmer takes a wife', 'The wife takes a child',
    'The child takes a nurse', 'The nurse takes a dog', 'The dog takes a cat',
    'The cat takes a mouse', 'The mouse takes the cheese', 'The cheese stands alone',
  ].map(line => [line + ',', line + ',', 'Heigh-ho, the derry-o!', line + '.']),
}

const muffinMan: SongScore = {
  id: 'playMuffinMan', title: 'The Muffin Man', emoji: '🧁',
  key: 'Bb', meter: 4, pickup: 1, bpm: 143,
  melody: [
    'F4 Bb4 Bb4 Bb4:1.5 C5:0.5 D5 Bb4 Bb4:1.5',
    'A4:0.5 G4 C5 C5:1.5 Bb4:0.5 A4 G4 F4:1.5',
    'F4:0.5 Bb4 Bb4 Bb4:1.5 C5:0.5 D5 Bb4 Bb4:1.5',
    'A4:0.5 G4 C5 Bb4 A4 Bb4:3',
  ],
  chords: '- Bb:8 Eb:4 F7:4 Bb:8 F7:4 Bb:3',
  verses: ['Oh, do you know', 'Oh, yes, I know', 'Now we all know'].map((start, i) => [
    start + ' the muffin man,', 'The muffin man, the muffin man,',
    start + ' the muffin man', 'Who lives in Drury Lane' + (i ? '!' : '?'),
  ]),
}

const mulberry: SongScore = {
  id: 'playMulberry', title: 'Here We Go Round the Mulberry Bush', emoji: '🌳',
  key: 'F', meter: 2, bpm: 83,
  melody: [
    'F4:0.5 F4:0.25 F4:0.25 F4:0.75 A4:0.25 C5:0.5 C5:0.25 A4:0.25 F4:0.75',
    'F4:0.25 G4:0.5 G4:0.25 G4:0.25 G4:0.75 A4:0.25 G4:0.5 G4:0.25 E4:0.25 C4',
    'F4:0.5 F4:0.25 F4:0.25 F4:0.75 A4:0.25 C5:0.5 C5:0.25 A4:0.25 F4:0.75',
    'F4:0.25 G4:0.75 G4:0.25 C4:0.5 D4:0.25 E4:0.25 F4 F4',
  ],
  chords: 'F:4 C7:4 F:4 C7:2 F:2',
  verses: [
    ['Here we go round the mulberry bush,', 'The mulberry bush, the mulberry bush,',
      'Here we go round the mulberry bush,', 'So early in the morning!'],
    ...['wash our face', 'brush our teeth', 'comb our hair', 'put on shoes', 'clap our hands'].map(action => [
      'This is the way we ' + action + ',', 'We ' + action + ', we ' + action + ',',
      'This is the way we ' + action + ',', 'So early in the morning!',
    ]),
  ],
}

// Bancroft specifies the Mulberry Bush air for Nuts in May. The question
// and answer use a shorter refrain, sung here in a lilting compound meter.
const nuts: SongScore = {
  id: 'playNuts', title: 'Nuts in May', emoji: '🌰',
  key: 'G', meter: 6, bpm: 123,
  melody: [
    'G4 G4:0.5 G4 G4:0.5 B4 D5:0.5 D5 B4:0.5',
    'A4 A4:0.5 A4:1.5 A4 F#4:0.5 D4:1.5',
    'G4 G4:0.5 G4 G4:0.5 B4 D5:0.5 D5 B4:0.5',
    'G4:0.5 A4:0.5 A4:0.5 D4 E4:0.5 F#4 G4:0.5 G4:1.5',
  ],
  chords: 'G:6 D7:6 G:6 D7:4 G:2',
  verses: ['Here we come gathering', 'Who will you have for', 'We’ll have our Mary for'].map((line, i) => [
    line + ' nuts in May,', 'Nuts in May, nuts in May,', line + ' nuts in May,',
    'On a cold and frosty morning' + (i === 1 ? '?' : '.'),
  ]),
}

const lassie: SongScore = {
  id: 'playLassie', title: 'Did You Ever See a Lassie?', emoji: '👧',
  key: 'G', meter: 3, pickup: 1, bpm: 145,
  melody: [
    'G4:0.5 B4:0.5 D5:1.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 G4 A4 D4 D4 B4 G4',
    'G4:0.5 B4:0.5 D5:1.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 G4 A4 D4 D4 G4 -',
    'G4 A4 D4 D4 B4 G4 G4 A4 D4 D4 B4 G4',
    'G4:0.5 B4:0.5 D5:1.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 G4 A4 D4 D4 G4:2',
  ],
  chords: '- G:6 D7:3 G:3 G:6 D7:3 G:3 D7:3 G:3 D7:3 G:3 G:6 D7:3 G:2',
  verses: ['lassie', 'laddie'].map(who => [
    `Did you ever see a ${who}, a ${who}, a ${who},`,
    `Did you ever see a ${who} go this way and that?`,
    'Go this way and that way, and this way and that way,',
    `Did you ever see a ${who} go this way and that?`,
  ]),
}

const bucket: SongScore = {
  id: 'playBucket', title: 'Draw a Bucket of Water', emoji: '🪣',
  key: 'D', meter: 4, bpm: 89,
  melody: [
    'D4:0.75 E4:0.25 F#4:0.25 G4:0.5 F#4:0.25 E4 D4',
    'D4:0.75 E4:0.25 F#4:0.75 G4:0.25 F#4 E4',
    'D4:0.25 E4:0.5 F#4:0.25 G4 G4:0.25 F#4:0.5 E4:0.25 D4',
    'D4:0.25 F#4:0.5 G4:0.25 A4:0.75 B4:0.25 G4:0.25 F#4:0.5 E4:0.25 D4',
  ],
  chords: 'D:2 A7 D D:3 A7 D A7:2 D D:2 A7 D',
  verses: [
    ['Draw a bucket of water,', 'For my lady’s daughter,', 'One in a rush, two in a rush,', 'Please, little girl, bob under the bush!'],
    ['Draw a bucket of water,', 'For my lady’s daughter,', 'Three in a rush, four in a rush,', 'Please, little boy, bob under the bush!'],
  ],
}

// The duck captain’s call replaces the last four measures in verse four.
const duckStart = [
  'C4 F4:0.75 F4:0.25 F4:0.75 F4:0.25 F5 F5:0.75',
  'F5:0.25 E5:0.75 D5:0.25 Bb4:0.75 D5:0.25 C5:1.5',
]
const duckVerse = [
  ...duckStart,
  'C5:0.5 D5 Bb4:0.75 Bb4:0.25 C5 A4:0.75',
  'A4:0.25 Bb4:0.75 G4:0.25 F4:0.75 E4:0.25 F4',
]
const duck: SongScore = {
  id: 'playDuckDance', title: 'The Duck Dance', emoji: '🦆',
  key: 'F', meter: 4, pickup: 1, bpm: 92,
  melody: [
    ...duckVerse, ...duckVerse, ...duckVerse, ...duckStart,
    'C5:0.5 F5:0.75 F5:0.25 E5:0.75 D5:0.25 C5:0.75 F5:0.25 F4:0.75',
    'G4:0.25 A4:0.75 A4:0.25 G4:0.75 F4:0.25 F4',
  ],
  chords: '- ' + 'F:2 Bb:2 C7:2 F:2 Bb:2 F:2 C7:2 F:2 '.repeat(3) + 'F:2 Bb:2 C7:2 F:6 C7:2 F',
  verses: [[
    'I saw a ship a-sailing,', 'A-sailing on the sea,', 'And oh, it was laden', 'With pretty things for me.',
    'There were sweets in the cabin,', 'And apples in the hold,', 'The sails were made of silk,', 'The masts were made of gold.',
    'Four and twenty sailors', 'That sat upon the deck', 'Were four and twenty mice', 'With chains about their necks.',
    'The captain was a duck', 'With a packet on his back,', 'And when the ship began to move', 'The captain cried, “Quack! Quack!”',
  ]],
}

const hunting: SongScore = {
  id: 'playHunting', title: 'A-Hunting We Will Go', emoji: '🦊',
  key: 'G', meter: 4, pickup: 1, bpm: 142,
  melody: [
    'B4:0.5 A4:0.5 G4 D4 B3 D4 G4:3', 'G4 A4 A4 A4 A4 A4:3',
    'A4 B4 B4 B4 B4 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5 C5', 'B4 G4 A4 F#4 G4:3',
  ],
  chords: '- G:8 D7:8 G:4 C:4 G:2 D7:2 G:3',
  verses: ['We’ll find a fox and give him red socks,', 'We’ll find a bear and give her a chair,', 'We’ll find a goat and give him a coat,'].map(line => [
    'For a-hunting we will go,', 'A-hunting we will go,', line, 'Then we’ll let them go!',
  ]),
}

// Bancroft’s “Itiskit, Itasket”, including the second player’s reply.
const basket: SongScore = {
  id: 'playBasket', title: 'A-Tisket, A-Tasket', emoji: '🧺',
  key: 'Eb', meter: 2, pickup: 0.5, bpm: 94,
  melody: [
    'Bb4:0.5 Bb4 G4:0.75 Ab4:0.25 Bb4 G4:0.75',
    'Ab4:0.25 Bb4:0.5 Bb4:0.5 Bb4:0.5 C5:0.5 Bb4 G4:0.75',
    'Ab4:0.25 Bb4:0.5 Bb4:0.5 Bb4:0.5 G4:0.5 Bb4:0.5 Bb4:0.5 Bb4:0.5',
    'G4:0.5 Bb4:0.75 A4:0.25 Bb4:0.5 C5:0.5 Bb4 G4:0.75',
    'Ab4:0.25 Bb4 G4:0.75 Ab4:0.25 Bb4 G4:0.5',
    'Ab4:0.5 Bb4:0.75 A4:0.25 Bb4:0.5 C5:0.5 Bb4 G4:0.5',
    'Bb4:0.5 Bb4:0.5 Bb4:0.5 G4:0.5 Bb4:0.5 Bb4:0.5 Bb4:0.5 G4:0.5',
    'Bb4:0.75 A4:0.25 Bb4:0.5 C5:0.5 Bb4 G4:0.75 Ab4:0.25',
    'Bb4 G4:0.75 Ab4:0.25 Bb4 G4:0.5 Ab4:0.5',
    'Bb4:0.75 A4:0.25 Bb4:0.5 C5:0.5 Bb4 G4',
  ],
  chords: '-:0.5 Eb:6 Bb7:2 Eb:4 Bb7:2 Eb:6 Bb7:2 Eb:5.5 Bb7:2 Eb:6 Bb7:2 Eb:2',
  verses: [[
    'A-tisket, a-tasket,', 'A green and yellow basket,',
    'I wrote a letter to my love', 'And on the way I dropped it.',
    'I dropped it, I dropped it,', 'And on the way I dropped it.',
    'Someone has picked my letter up', 'And put it in a pocket.',
    'Whose pocket, whose pocket?', 'Look, it’s in your pocket!',
  ]],
}

const finger: SongScore = {
  id: 'playFinger', title: 'One Finger, One Thumb', emoji: '👍',
  key: 'Bb', meter: 6, pickup: 0.5, bpm: 124,
  melody: [
    'F4:0.5 Bb4 Bb4:0.5 Bb4 Bb4:0.5 D5:1.5 Bb4:0.5 -:0.5',
    'F4:0.5 C5 C5:0.5 C5 C5:0.5 D5:1.5 Bb4:0.5 -:0.5',
    'F4:0.5 Bb4 Bb4:0.5 Bb4 Bb4:0.5 Bb4:0.25 D5:0.75 -:0.5',
    'D5:0.25 F5:0.75 D5:0.5 Eb5 Eb5:0.5 C5 C5:0.5 Bb4:2.5',
  ],
  chords: '-:0.5 Bb:6 F7:3 Bb:9 Eb:1.5 F7:1.5 Bb:2.5',
  verses: ['One finger, one thumb', 'Two fingers, two thumbs', 'Four fingers, two thumbs',
    'Six fingers, two thumbs', 'Eight fingers, two thumbs'].map(action => [
    action + ' keep moving,', action + ' keep moving,', action + ' keep moving,', 'Tra-la-la, la-la, la-la-la!',
  ]),
}

const kitty: SongScore = {
  id: 'playKitty', title: 'Kitty White', emoji: '🐈',
  key: 'A', meter: 4, bpm: 121,
  melody: [
    'A4 A4 B4 C#5 C#5:1.5 B4:0.5 A4', 'E5 C#5 A4 B4 G#4 A4:3',
    'E4 A4 A4 B4 C#5 C#5:1.5 B4:0.5 A4', 'E5 C#5 A4 B4 G#4 A4:3 -:0.5',
    'A4:0.5 C#5:0.5 C#5:0.5 C#5:0.5 E5:0.5 C#5:1.5',
    'A4:0.5 C#5:0.5 C#5:0.5 C#5:0.5 E5:0.5 C#5:1.5',
    'E5:0.5 F#5:0.5 D5:0.5 D5:0.5 D5:0.5 E5:0.5 C#5:0.5 C#5:0.5 -:0.5',
    'D5:0.5 G#4:0.5 G#4:0.5 G#4:0.5 G#4:0.5 B4:0.5 A4',
  ],
  chords: 'A:2 E7 A:5 A:2 E7:2 A:4 A:2 E7 A:5 A:2 E7:2 A:4 A:8 D:2 A:2 E7:3 A',
  verses: [[
    'Kitty White so slyly comes', 'To catch the mousie grey,', 'But mousie hears her softly creep', 'And quickly runs away.',
    'Run, run, run, little mouse,', 'Run all around the house!', 'For Kitty White is coming near,', 'Hurry, little mouse, my dear!',
  ]],
}

const tramp: SongScore = {
  id: 'playTramp', title: 'Let the Feet Go Tramp', emoji: '👏',
  key: 'C', meter: 2, bpm: 98,
  melody: [
    'E4:0.75 F4:0.25 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 G4:0.5 -:0.5',
    'E5:0.75 D5:0.25 C5:0.5 C5:0.5 G4:0.5 C5:0.5 G4:0.5 -:0.5',
    'F4:0.5 D5:0.5 A4:0.5 B4:0.5 C5:0.5 E4:0.5 G4:0.5 -:0.5',
    'A4:0.5 D5:0.5 G4:0.5 C5:0.5 B4:0.5 A4:0.25 B4:0.25 C5:0.5 -:0.5',
    'E4:0.75 F4:0.25 G4:0.5 A4:0.5 G4:0.5 C5:0.5 E5:0.5 -:0.5',
    'F5:0.75 D5:0.25 B4:0.5 D5:0.5 C5:0.5 E5:0.5 G4:0.5 -:0.5',
    'E4:0.75 F4:0.25 G4:0.5 A4:0.5 G4:0.5 C5:0.5 E5:0.5 -:0.5',
    'F5:0.75 D5:0.25 B4:0.5 D5:0.5 C5:2',
  ],
  chords: 'C:8 G7:2 C:2 Dm C G7 C C:4 G7:2 C:2 C:4 G7:2 C:2',
  verses: [[
    'Let the feet go tramp, tramp, tramp!', 'Let the hands go clap, clap, clap!',
    'Let the finger beckon thee,', 'Come, dear friend, and skip with me!',
    'La, la-la-la, la-la-la!', 'La, la-la-la, la-la-la!',
    'La, la-la-la, la-la-la!', 'La, la-la-la, la!',
  ]],
}

const looby: SongScore = {
  id: 'playLooby', title: 'Looby Loo', emoji: '🕺',
  key: 'Eb', bpm: 108, meter: 4, meterChanges: [[20, 6]],
  melody: [
    'Eb4:0.5 F4:0.25 G4:0.25 Bb4:0.75 G4:0.25 Bb4:0.75 G4:0.25 Bb4:0.75 G4:0.25',
    'Eb4:0.5 F4:0.25 G4:0.25 Bb4:0.75 G4:0.25 Bb4:0.75 G4:0.25 F4',
    'Eb4:0.5 F4:0.25 G4:0.25 Bb4:0.75 G4:0.25 Bb4:0.75 G4:0.25 Bb4:0.75 G4:0.25 Bb4:3 -',
    'Bb4:0.5 G4:0.5 F4:0.25 G4:0.25 -:0.25 F4:0.25 Eb4:2',
    'G4 G4:0.5 F4 F4:0.5 Eb4:3', 'G4 G4:0.5 F4 F4:0.5 Eb4:3',
    'G4 G4:0.5 F4 F4:0.25 F4:0.25 Eb4 Eb4:0.5 Eb4:0.5',
    'D4:0.25 -:0.25 C4:0.5 Bb3 Bb3:0.5 Bb3:0.5 C4:0.5 D4:0.25 -:0.25 Eb4 Eb4:0.5 Eb4:1.5',
  ],
  chords: 'Eb:7 Bb7 Eb:8 Eb Bb7 Eb:2 Eb:1.5 Bb7:1.5 Eb:3 Eb:1.5 Bb7:1.5 Eb:3 Eb:1.5 Bb7:1.5 Eb:3 Bb7:3 Eb:3',
  verses: ['right hand', 'left hand', 'two hands', 'right foot', 'left foot', 'two feet'].map(part => [
    'Here we dance, looby, looby, looby,', 'Here we dance, looby, looby, light.',
    'Here we dance, looby, looby, looby loo,', 'Every Saturday night!',
    `Put your ${part} in,`, `Put your ${part} out,`, `Give your ${part} a shake, shake, shake,`,
    'And turn yourself around and round and round!',
  ]),
}

const oats: SongScore = {
  id: 'playOats', title: 'Oats, Peas, Beans and Barley Grow', emoji: '🌾',
  key: 'G', meter: 6, bpm: 139,
  melody: [
    'B4 B4:0.5 B4 A4:0.5 G4 G4:0.5 G4 -:0.5',
    'C5 C5:0.5 C5 B4:0.5 A4 A4:0.5 A4',
    'A4:0.5 B4 B4:0.5 D5 C5:0.5 B4:0.5 B4:0.5 C5:0.5 D5',
    'B4:0.5 A4 C5:0.5 B4 A4:0.5 G4 G4:0.5 G4:1.5',
    'B4 B4:0.5 B4 A4:0.5 G4 G4:0.5 G4:1.5',
    'C5 C5:0.5 C5 B4:0.5 A4 A4:0.5 A4:1.5',
    'B4 C5:0.5 D5 C5:0.5 B4 C5:0.5 D5',
    'B4:0.5 A4 C5:0.5 B4 A4:0.5 G4 G4:0.5 G4:1.5',
    'B4:0.5 B4 B4 A4:0.5 G4:1.5 G4:1.5',
    'C5:0.5 C5 C5 B4:0.5 A4:1.5 A4:1.5',
    'B4:0.5 B4:0.5 C5:0.5 D5 C5:0.5 B4 C5:0.5 D5 B4:0.5',
    'A4 C5:0.5 B4 A4:0.5 G4:1.5 G4:1.5',
  ],
  chords: 'G:6 D7:6 G:6 D7:3 G:3 '.repeat(3).trim(),
  verses: [[
    'Oats, peas, beans and barley grow,', 'Oats, peas, beans and barley grow.',
    'Do you or I or anyone know', 'How oats, peas, beans and barley grow?',
    'Thus the farmer sows his seed,', 'Thus he stands and takes his ease,',
    'Stamps his foot and claps his hands,', 'And turns around to view his lands.',
    'Waiting for a partner,', 'Waiting for a partner,',
    'So open the ring and choose one in,', 'Come and choose your partner!',
  ]],
}

const village: SongScore = {
  id: 'playVillage', title: 'Go Round and Round the Village', emoji: '🏡',
  key: 'G', meter: 4, pickup: 1, bpm: 139,
  melody: [
    'G4 D4 G4 B4:1.5 C5:0.5 B4 A4 -',
    'A4 D4 F#4 A4:1.5 B4:0.5 A4 G4 -',
    'G4 D4 G4 B4:1.5 C5:0.5 B4 A4 -',
    'A4 D5 D5 C5 A4 G4:3',
  ],
  chords: '- G:4 D7:4 D7:4 G:4 G:4 D7:4 D7:4 G:3',
  verses: [
    ['Go round and round the village', 'As we have done before.'],
    ['Go in and out the windows', 'As we have done before.'],
    ['Now stand and face your partner', 'And bow before you go.'],
    ['Now follow me to London', 'As we have done before.'],
  ].map(([line, end]) => [line + ',', line + ',', line + ',', end!]),
}

const snail: SongScore = {
  id: 'playSnail', title: 'The Snail', emoji: '🐌',
  key: 'E', meter: 2, bpm: 132,
  melody: [
    'E4:0.5 F#4:0.5 G#4:0.5 A4:0.5 B4 B4 C#5 C#5 B4:2',
    'A4 A4:0.5 A4:0.5 G#4 G#4 F#4 F#4 E4 -',
    'B4 B4 A4 A4 G#4 G#4 F#4 F#4', 'B4 B4 A4 A4 G#4 G#4 F#4 F#4',
    'E4:0.5 F#4:0.5 G#4:0.5 A4:0.5 B4 B4 C#5 C#5 B4:2',
    'A4 A4 G#4 G#4 F#4 F#4 E4:2',
  ],
  chords: 'E:4 A:2 E:2 B7:2 E:2 B7:2 E:2 E:2 B7:2 E:2 B7:2 E:2 B7:2 E:2 B7:2 E:4 A:2 E:2 B7:2 E:2 B7:2 E:2',
  verses: [
    ['Hand in hand you see us well', 'Creep like a snail into his shell.',
      'Ever nearer, ever nearer,', 'Ever closer, ever closer,',
      'Very snug indeed you dwell,', 'Snail, within your tiny shell.'],
    ['Hand in hand you see us well', 'Creep like a snail out of his shell.',
      'Ever farther, ever farther,', 'Ever wider, ever wider,',
      'Who’d have thought this tiny shell', 'Could have held us all so well?'],
  ],
}

// John N. Richards, Dramatized Rhythm Plays (1922), pp. 54–55.
// https://www.gutenberg.org/files/22035/22035-h/22035-h.htm
// Keep the octave leap from the end of the verse into the high answer.
const weasel: SongScore = {
  id: 'playWeasel', title: 'Pop Goes the Weasel', emoji: '🧵',
  key: 'G', meter: 6, pickup: 0.5, bpm: 119,
  melody: [
    'D4:0.5 G4 G4:0.5 A4 A4:0.5 B4:0.5 D5:0.5 B4:0.5 G4',
    'D4:0.5 G4 G4:0.5 A4 A4:0.5 B4:1.5 G4 -:0.5',
    'G4 G4:0.5 A4 A4:0.5 B4:0.5 D5:0.5 B4:0.5 G4 -:0.5',
    'E5:0.5 - A4 C5:0.5 B4:1.5 G4 -:0.5',
    'G5:1.5 E5 G5:0.5 F#5:0.5 A5:0.5 F#5:0.5 D5 -:0.5',
    'G5 G5:0.5 E5 A5:0.5 F#5:1.5 D5 -:0.5',
    'C5 B4:0.5 C5 D5:0.5 E5 F#5:0.5 G5 -:0.5',
    'E5:0.5 - A4 C5:0.5 B4:1.5 G4',
  ],
  chords: '-:0.5 G:1.5 D7:1.5 G:3 G:1.5 D7:1.5 G:3 G:1.5 D7:1.5 G:3 C:1.5 D7:1.5 G:3 G:1.5 C:1.5 D7:3 G:1.5 C:1.5 D7:3 C:3 Em:3 C:1.5 D7:1.5 G:2.5',
  verses: [[
    'A sixpence for a spool of thread,', 'A penny for a needle,', 'That’s the way the money goes,', 'Pop goes the weasel!',
    'Watch how the needle does fly,', 'Nimble hands to guide it,', 'Every time the wheel goes round,', 'Pop goes the weasel!',
  ]],
}

// Alice B. Gomme, The Traditional Games of England, Scotland, and Ireland,
// vol. II (1898). The Marlborough singing game and the London bell tune.
// https://www.gutenberg.org/files/41728/41728-h/41728-h.htm#TuneRingMarlborough
const roses: SongScore = {
  id: 'playRoses', title: 'Ring a Ring o’ Roses', emoji: '🌹',
  key: 'G', meter: 4, bpm: 125,
  melody: [
    'G4:0.75 G4:0.25 E4:0.75 F#4:0.25 G4 D4:0.75',
    'D4:0.25 G4:0.75 G4:0.25 E4:0.75 F#4:0.25 G4 D4',
    'G4 D4 G4 D4:0.75', 'D4:0.25 G4 G4:0.75 G4:0.25 G4:2',
  ],
  chords: 'G C G D7 G C G D7 G D7 G D7 G:4',
  verses: [
    ['Ring a ring o’ roses,', 'A pocket full of posies,', 'Achoo! Achoo!', 'We all fall down!'],
    ['Cows are in the meadow,', 'And buttercups are yellow,', 'Listen! Listen!', 'We all jump up!'],
  ],
}

// https://www.gutenberg.org/files/41728/41728-h/41728-h.htm#TuneOrangesLondon
// The last descending peals use a gentler bedtime ending.
const oranges: SongScore = {
  id: 'playOranges', title: 'Oranges and Lemons', emoji: '🍊',
  key: 'F', meter: 3, bpm: 141, meterChanges: [[72, 4], [80.5, 4]],
  melody: [
    'C5:0.5 C5:0.5 A4 C5 A4 F4', 'G4:0.5 A4:0.5 Bb4 G4 C5 A4 F4',
    'C5 C5 A4 C5 A4 F4', 'G4:0.5 A4:0.5 Bb4 G4 C5 A4 F4:2',
    'G4 E4 G4 E4 C4', 'D4:0.5 E4:0.5 F4 D4 G4 E4 C4:2',
    'G4 E4 G4 C4:2', 'D4:0.5 E4:0.5 F4 D4 G4 C4:3',
    'C5 A4 C5 F4:2', 'G4:0.5 A4:0.5 Bb4 G4 C5 F4:3',
    'C5 A4 C5 F4:2', 'G4:0.5 A4:0.5 Bb4 G4 C5 F4:3',
    'F5:0.25 -:0.25 E5:0.25 -:0.25 D5:0.25 -:0.25 C5:0.25 -:0.25 Bb4:0.25 -:0.25 A4:0.25 -:0.25 G4:0.25 -:0.25 F4:0.25 -:0.75',
    'E5:0.25 -:0.25 D5:0.25 -:0.25 C5:0.25 -:0.25 Bb4:0.25 -:0.25 A4:0.25 -:0.25 G4:0.25 -:0.25 F4:0.25 -:0.75',
    'Bb4 D5 C5 E5 F5:2 F5:2',
  ],
  chords: 'F:6 C7:3 F:3 F:6 C7:3 F:3 C:6 G7:3 C:3 C:6 G7:3 C:3 F:6 C7:3 F:3 F:6 C7:3 F:3 F:2 C7 F:1.5 C7:3 F Bb:2 C7:2 F:4',
  verses: [[
    'Oranges and lemons,', 'Say the bells of St Clement’s.',
    'You owe me five farthings,', 'Say the bells of St Martin’s.',
    'When will you pay me?', 'Say the bells of Old Bailey.',
    'When I grow rich,', 'Say the bells of Shoreditch.',
    'When will that be?', 'Say the bells of Stepney.',
    'I do not know,', 'Says the great bell of Bow.',
    'Here comes a light to guide you home,', 'Here come the stars in the sky,', 'Sleep tight, little one, sleep.',
  ]],
}

export const playground: SongScore[] = [
  farmer, muffinMan, mulberry, weasel, roses, basket, lassie, looby, finger,
  oranges, oats, hunting, nuts, village, duck, snail, kitty, bucket, tramp,
]
