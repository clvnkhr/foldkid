import type { SongScore } from '../score'

// The Schoolmaster, C. Bradlee, Boston, 1834, page 2, first voice.
// https://levysheetmusic.mse.jhu.edu/collection/045/019
// Give W its three syllables. The familiar ending replaces the teacher’s scolding.
const alphabet: SongScore = {
  id: 'singAlphabet', title: 'The Alphabet Song', emoji: '🔤',
  key: 'G', meter: 4, bpm: 112,
  melody: [
    'G4 G4 D5 D5 E5 E5 D5:2',
    'C5 C5 B4 B4 A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:2',
    'D5 D5 C5:2 B4 B4 A4:2',
    'D5:0.5 D5:0.5 D5 C5:2 B4 B4 A4:2',
    'G4 G4 D5 D5 E5 E5 D5:2',
    'C5 C5 B4 B4 A4 A4 G4:2',
  ],
  chords: 'G:4 C:2 G:2 C:2 G:2 D7:2 G:2 G:2 C:2 G:2 D7:2 G:2 C:2 G:2 D7:2 G:4 C:2 G:2 C:2 G:2 D7:2 G:2',
  verses: [[
    'A B C D E F G', 'H I J K L M N O P', 'Q R S, T U V', 'W X, Y and Z',
    'Now I know my ABCs,', 'Next time won’t you sing with me?',
  ]],
}

// L. J. Wolford, The Play-Party in Indiana (1916), pp. 89, 76, 96 and 24.
// https://archive.org/details/playpartyinindia00wolfiala
// Short repeated actions let children join in after hearing the first call.
const skip: SongScore = {
  id: 'singSkip', title: 'Skip to My Lou', emoji: '👟',
  key: 'C', meter: 2, bpm: 82, pickup: 0.5,
  melody: [
    'C4:0.5 E4:0.5 E4:0.25 E4:0.25 C4:0.25 C4:0.25 C4:0.5 E4:0.5 E4:0.25 E4:0.25 G4',
    'D4:0.5 D4:0.25 D4:0.25 B3:0.25 B3:0.25 B3:0.5 D4:0.5 D4:0.25 D4:0.25 F4',
    'E4:0.5 E4:0.25 E4:0.25 C4:0.25 C4:0.25 C4:0.5 E4:0.5 E4:0.25 E4:0.25 G4',
    'D4:0.5 F4:0.25 F4:0.25 E4:0.5 D4:0.5 C4 C4:0.5',
  ],
  chords: '-:0.5 C:4 G7:4 C:4 G7:2 C:1.5',
  verses: [
    ['The cat’s in the buttermilk', 'Cat’s in the buttermilk'],
    ['The flies in the biscuit', 'Flies in the biscuit'],
    ['A little red wagon', 'Little red wagon'],
    ['The chicks in the haystack', 'Chicks in the haystack'],
    ['The rabbits in the beans', 'Rabbits in the beans'],
  ].map(([first, call]) => [
    first + ', skip to my Lou,', call + ', skip to my Lou,', call + ', skip to my Lou,', 'Skip to my Lou, my darling!',
  ]),
}

const wagon: SongScore = {
  id: 'singWagon', title: 'Old Brass Wagon', emoji: '🛞',
  key: 'G', meter: 2, bpm: 80,
  melody: [
    'G4:0.5 G4:0.25 G4:0.25 G4:0.75 D4:0.25 G4:0.5 G4:0.5 E4:0.5 D4:0.5',
    'A4:0.5 A4:0.25 A4:0.25 A4:0.75 A4:0.25 D4:0.5 D4:0.5 E4:0.5 G4:0.5',
    'B4:0.5 B4:0.25 B4:0.25 B4:0.75 G4:0.25 A4:0.5 G4:0.5 E4:0.5 G4:0.5',
    'A4:0.75 A4:0.25 E4:0.5 F#4:0.5 G4 G4',
  ],
  chords: 'G:4 D7:4 G:3 C D7:2 G:2',
  verses: ['Circle to the left', 'Circle to the right', 'Clap your hands in time', 'Stomp your feet in time'].map(action => [
    action + ', the old brass wagon,', action + ', the old brass wagon,',
    action + ', the old brass wagon,', 'You’re the one, my darling!',
  ]),
}

const tideo: SongScore = {
  id: 'singTideo', title: 'Tideo', emoji: '🪟',
  key: 'Bb', meter: 2, bpm: 91,
  melody: [
    'D4:0.5 F4:0.5 F4:0.5 F4:0.5 D4:0.5 F4:0.5 F4',
    'D4:0.5 F4:0.5 F4:0.5 F4:0.5 D4:0.5 Bb3:0.5 Bb3',
    'D4:0.5 F4:0.5 F4:0.5 F4:0.5 D4:0.5 F4:0.5 Bb4',
    'F4:0.25 F4:0.25 F4:0.25 F4:0.25 F4:0.5 D4:0.5 C4:0.5 Bb3:0.5 Bb3',
    'D4:0.5 F4:0.5 Bb4 D4:0.5 F4:0.5 Bb4',
    'F4:0.25 F4:0.25 F4:0.25 F4:0.25 F4:0.5 F4:0.5 D4:0.5 Bb3:0.5 Bb3',
  ],
  chords: 'Bb:2 F7:2 Bb:4 Bb:4 F7:3 Bb Bb:4 F7:2 Bb:2',
  verses: ['Pass', 'Count'].map(verb => [
    verb + ' one window, Tideo,', verb + ' two windows, Tideo,', verb + ' three windows, Tideo,',
    'Jingle at the window, Tideo!', 'Tideo, Tideo,', 'Jingle at the window, Tideo!',
  ]),
}

// A child’s question-and-answer version of the dialogue.
const billy: SongScore = {
  id: 'singBilly', title: 'Billy Boy', emoji: '🥧',
  key: 'Db', meter: 4, pickup: 1, bpm: 109,
  melody: [
    'F4:0.5 Gb4:0.5 Ab4 Ab4:0.5 Ab4:0.5 Db5 F4:0.5 Gb4:0.5 Ab4 Ab4:0.5 Bb4:0.5 Ab4',
    'F4:0.5 Gb4:0.5 Ab4 Ab4:0.5 Ab4:0.5 Db5 F4:0.75 F4:0.25 F4:0.25 Eb4:0.75 -:2',
    'Eb4:0.5 F4:0.5 Gb4:0.5 Gb4:0.5 Gb4:0.5 Gb4:0.5 Gb4 Ab4:0.75 Gb4:0.25 F4:0.5 F4:0.5 F4:0.5 Gb4:0.5 Ab4',
    'Db5:0.75 Db5:0.25 Ab4 F4:0.5 F4:0.5 Ab4:0.5 Ab4:0.5 Eb4:0.75 F4:0.25 Eb4:0.25 Db4:0.75 -:2',
  ],
  chords: '- Db:8 Db:5 Ab7:3 Gb:4 Db:4 Db:3 Ab7:2 Db:2',
  verses: [
    ['Oh, where have you been, Billy Boy, Billy Boy?', 'Oh, where have you been, charming Billy?',
      'I have been to see the mill and the ducks upon the hill,', 'And I brought a little yellow duck to show you.'],
    ['Can you bake a pie, Billy Boy, Billy Boy?', 'Can you bake a pie, charming Billy?',
      'I can bake a cherry pie, with a crust up to the sky,', 'And I saved a little piece of it for you!'],
  ],
}

// H. R. Waite, College Songs (1887), pp. 6 and 78. Solo melody with the
// singable inner voice of each group response, no piano introductions.
// https://en.wikisource.org/wiki/Page:College_Songs_(Waite,_1887).djvu/12
const bonnie: SongScore = {
  id: 'singBonnie', title: 'My Bonnie Lies over the Ocean', emoji: '🌊',
  key: 'C', meter: 3, pickup: 1, bpm: 128,
  melody: [
    'G4 E5 D5:1.5 C5:0.5 D5 C5 A4 G4 E4:3 -',
    'G4 E5 D5:1.5 C5:0.5 C5 B4 C5 D5:5',
    'G4 E5 D5:1.5 C5:0.5 D5 C5 A4 G4 E4:3 -',
    'G4 A4 D5 C5 B4 A4 B4 C5:5 -',
    'G4:3 C5:3 A4:3 C5:3', 'B4 B4 B4 B4 A4 B4 C5:2 D5 E5:3',
    'G4:3 C5:3 A4:3 C5:2', 'C5 B4 B4 B4 B4 A4 B4 C5:4 -',
  ],
  chords: '- C:3 F:3 C:6 C:3 G7:3 D7:3 G7:3 C:3 F:3 C:6 Dm:3 G7:3 C:6 C:6 F:6 G7:6 C:6 C:6 F:6 G7:6 C:5',
  verses: [
    ['My Bonnie lies over the ocean,', 'My Bonnie lies over the sea,', 'My Bonnie lies over the ocean,', 'Oh, bring back my Bonnie to me!'],
    ['The winds have blown over the ocean,', 'The winds have blown over the sea,', 'The winds have blown over the ocean,', 'And brought back my Bonnie to me!'],
  ].map(lines => [...lines, 'Bring back, bring back,', 'Bring back my Bonnie to me, to me!',
    'Bring back, bring back,', 'Oh, bring back my Bonnie to me!']),
}

// https://en.wikisource.org/wiki/Page:College_Songs_(Waite,_1887).djvu/84
const polly: SongScore = {
  id: 'singPolly', title: 'Polly Wolly Doodle', emoji: '🪕',
  key: 'F', meter: 4, pickup: 1, bpm: 154,
  melody: [
    'F4:0.5 G4:0.5 A4 A4 F4 F4:0.5 G4:0.5 A4 A4 F4',
    'F4:0.5 G4:0.5 F4:0.5 F4:0.5 F4:0.5 F4:0.5 G4:0.5 G4:0.5 A4:0.5 A4:0.5 G4:2 -',
    'E4:0.5 F4:0.5 G4 G4 E4 E4:0.5 F4:0.5 G4 G4 E4',
    'E4 C5:0.5 C5:0.5 C5:0.5 C5:0.5 Bb4:0.5 Bb4:0.5 G4:0.5 G4:0.5 F4:2 -',
    'F4:0.5 G4:0.5 A4:3 F4:0.5 G4:0.5 A4:3',
    'F4:0.5 G4:0.5 A4 A4 Bb4 A4 G4:2 -',
    'E4:0.5 F4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 E4:0.5 F4:0.5 F4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 E4:0.5',
    'G4:0.5 G4:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 Bb4:0.5 Bb4:0.5 G4:0.5 G4:0.5 F4:2 -',
  ],
  chords: '- F:12 C7:16 F:4 F:12 C7:16 F:3',
  verses: [[
    'Oh, I went down south to see my Sal,', 'Singing Polly Wolly Doodle all the day!',
    'My Sally has a bright red bow,', 'Sing Polly Wolly Doodle all the day!',
    'Fare thee well, fare thee well,', 'Fare thee well, my fairy fay!',
    'Oh, I’m off to Louisiana for to see my Susanna,', 'Singing Polly Wolly Doodle all the day!',
  ]],
}

// Stephen Foster, 1848 and 1850. New outdoor verses, with no dialect,
// gambling or caricatures from the minstrel-show texts.
// https://levysheetmusic.mse.jhu.edu/collection/068/045
const susanna: SongScore = {
  id: 'singSusanna', title: 'Oh! Susanna', emoji: '☀️',
  key: 'G', meter: 2, bpm: 96, pickup: 0.5,
  melody: [
    'G4:0.25 A4:0.25 B4:0.5 D5:0.5 D5:0.5 E5:0.5 D5:0.5 B4:0.5',
    'G4:0.75 A4:0.25 B4:0.5 B4:0.5 A4:0.5 G4:0.5 A4:1.5',
    'G4:0.25 A4:0.25 B4:0.5 D5:0.5 D5:0.75 E5:0.25 D5:0.5 B4:0.5 G4:0.75 A4:0.25 B4:0.5 B4:0.5 A4:0.5 A4:0.5 G4:1.5',
    'G4:0.25 A4:0.25 B4:0.5 D5:0.5 D5:0.5 E5:0.5 D5:0.5 B4:0.5 G4:0.75',
    'A4:0.25 B4:0.5 B4:0.5 A4:0.5 G4:0.5 A4:1.5',
    'G4:0.25 A4:0.25 B4:0.5 D5:0.5 D5:0.5 E5:0.5 D5:0.5 B4:0.5 G4:0.75',
    'A4:0.25 B4:0.5 B4:0.5 A4:0.5 A4:0.5 G4 -',
    'C5 C5 E5:0.5 E5', 'E5:0.5 D5:0.5 D5:0.5 B4:0.5 G4:0.5 A4:1.5',
    'G4:0.25 A4:0.25 B4:0.5 D5:0.5 D5:0.5 E5:0.5 D5:0.5 B4:0.5',
    'G4:0.75 A4:0.25 B4:0.5 B4:0.5 A4:0.5 A4:0.5 G4:1.5',
  ],
  chords: '-:0.5 G:6 D7:2 G:5 D7 G:2 G:6 D7:2 G:5 D7 G:2 C:4 G:2 D7:2 G:5 D7 G:1.5',
  verses: [[
    'I come from Alabama', 'With my banjo on my knee,',
    'I’m going to Louisiana, my true love for to see.',
    'It rained all night the day I left,', 'The weather it was dry,',
    'The sun came out, a rainbow shone,', 'Susanna, don’t you cry!',
    'Oh, Susanna,', 'Oh, don’t you cry for me!',
    'I come from Alabama', 'With my banjo on my knee.',
  ]],
}

// https://levysheetmusic.mse.jhu.edu/collection/067/015
const races: SongScore = {
  id: 'singCamptown', title: 'Camptown Races', emoji: '🐎',
  key: 'D', meter: 2, bpm: 106, pickup: 0.5,
  melody: [
    'A4:0.5 A4:0.5 A4:0.5 F#4:0.5 A4:0.5 B4:0.5 A4:0.5 F#4:0.5 -:0.5',
    'F#4:0.5 E4:1.5 F#4:0.5 E4',
    'A4:0.5 A4:0.5 A4:0.5 F#4:0.5 A4:0.5 B4:0.5 A4:0.5 F#4:0.5 -:0.5',
    'E4 F#4:0.5 E4:0.5 D4 -:0.5',
    'A4:0.5 A4:0.5 A4:0.5 F#4:0.5 A4:0.25 A4:0.25 B4:0.5 A4:0.5 F#4:0.5 -:0.5',
    'F#4:0.5 E4:1.5 F#4:0.5 E4',
    'A4:0.5 A4:0.5 A4:0.5 F#4:0.5 A4:0.25 A4:0.25 B4:0.25 B4:0.25 A4:0.25 A4:0.25 F#4:0.5 -:0.5',
    'E4 F#4:0.5 E4:0.5 D4:1.5 -:0.5',
    'D4:0.75 D4:0.25 F#4:0.5 A4:0.5 D5:1.5 -:0.5',
    'B4:0.75 B4:0.25 D5:0.5 B4:0.5 A4:1.5',
    'F#4:0.25 G4:0.25 A4:0.5 A4:0.5 F#4:0.25 F#4:0.25 A4:0.25 A4:0.25 B4:0.5 A4:0.5 F#4',
    'E4:0.5 F#4:0.25 G4:0.25 F#4:0.25 E4:0.5 E4:0.25 D4:1.5',
  ],
  chords: '-:0.5 D:4 A7:4 D:4 A7:2 D:2 D:4 A7:4 D:4 A7:2 D:2 D:4 G:2 D:2 D:4 A7:2 D:1.5',
  verses: [[
    'The Camptown singers sing this song,', 'Doo-dah, doo-dah!',
    'The Camptown track is five miles long,', 'Oh, doo-dah day!',
    'I came to see the horses run,', 'Doo-dah, doo-dah!',
    'They gallop down the meadow in the sun,', 'Oh, doo-dah day!',
    'Gonna run all night,', 'Gonna run all day,',
    'I’ll put a ribbon on the little grey horse,', 'And a bell upon the bay!',
  ]],
}

// Harry Dacre, Daisy Bell (1892), vocal line and chorus, pp. 2–3.
// https://imslp.org/wiki/Daisy_Bell_(Dacre,_Harry)
const daisy: SongScore = {
  id: 'singDaisy', title: 'Daisy Bell (A Bicycle Built for Two)', emoji: '🚲',
  key: 'G', meter: 3, bpm: 155,
  melody: [
    'D5 C#5 D5 B4 A4 G4 A4:2 F#4 D4:2 -',
    'A4:3 D4:3 D5:3 B4:2 -',
    'D5 C#5 D5 B4 A4 G4 A4:2 F#4 D4:2 -',
    'G4 D5 G4 F#4 D4 A4 G4:4 -:2',
    'B4 C5 B4 A4 G4 F#4 B4:2 G4 E4:2 -',
    'D5 C5 B4 A4:2 A#4 B4:4 -:2',
    'B4 C5 B4 A4 G4 F#4 B4:2 G4 E4:2',
    'B4 A4 E5 C#5 B4:2 A4 D5:6',
    'D5:3 B4:3 G4:3 D4:2 -',
    'E4 F#4 G4 E4:2 G4 D4:5 -',
    'A4:3 D5:3 B4:3 G4:2 -',
    'E4 F#4 G4 A4:2 B4 A4:4 -',
    'B4 C5 B4 A4 D5:2 B4 A4:0.5 G4:0.5 G4:4',
    'A4 B4:2 G4 E4:2 G4 E4 D4:3 -',
    'D4 G4:2 B4 A4 -:2 G4:2 B4 A4 -',
    'B4:0.5 C5:0.5 D5 B4 G4 A4:2 D4 G4:4 -:2',
  ],
  chords: 'G:3 G:3 D7:3 D:3 D:3 D:3 D7:3 G:3 G:6 D7:6 G:3 D7:3 G:6 G:3 D7:3 Em:6 G:3 F#7:3 Bm:6 G:3 D7:3 Em:6 A7:3 D:3 D7:6 '
    + 'G:12 C:6 G:6 D7:6 G:6 C:3 E7:3 Am:6 D7:3 G:3 D7:3 G:3 G:3 C:3 Am:3 D:3 G:3 D7:3 G:3 D7:3 G:3 D7:3 G:6',
  verses: [[
    'There is a flower within my heart,', 'Daisy, Daisy!',
    'Planted one day by a glancing dart,', 'Planted by Daisy Bell!',
    'Whether she loves me or loves me not', 'Sometimes it’s hard to tell,',
    'Yet I am longing to share the lot', 'Of beautiful Daisy Bell!',
    'Daisy, Daisy,', 'Give me your answer, do!',
    'I’m half crazy,', 'All for the love of you!',
    'It won’t be a stylish marriage,', 'I can’t afford a carriage,',
    'But you’ll look sweet on the seat', 'Of a bicycle built for two!',
  ]],
}

// The sung refrain from Carmina Princetonia, 8th edition (1894), pp. 24–25.
// https://slavery.princeton.edu/sources/score-of-levee-song
// Follow the railroad refrain with a second train verse for children.
const railroad: SongScore = {
  id: 'singRailroad', title: 'I’ve Been Working on the Railroad', emoji: '🚂',
  key: 'G', meter: 4, bpm: 107,
  melody: [
    'G4:1.5 D4:0.5 G4:0.75 D4:0.25 G4:0.75 F#4:0.25 G4:2 E4:2',
    'G4:1.5 G4:0.5 B4 C5 A4:2 -:2',
    'G4:1.5 D4:0.5 G4:0.75 D4:0.25 G4:0.75 F#4:0.25 G4:2 E4:1.5',
    'G4:0.5 F#4 F#4 F#4 G4 A4:2 -:2',
    'A4:1.5 A4:0.5 G#4:0.75 A4:0.25 B4:0.75 A4:0.25 G4:2 C4:2',
    'E4:1.5 E4:0.5 E4:0.25 E4:0.75 F#4:0.25 G4:0.5 F#4:0.25 D#4:2 -:2',
    'E4:1.5 F#4:0.5 G4:0.75 D#4:0.25 G4:0.75 E4:0.25 D4:2 G4:2',
    'B4:1.5 C5:0.5 B4 A4 G4:2 -:2',
  ],
  chords: 'G:8 G:3 C D7:4 G:8 D7:8 D7:4 C:4 C:4 B7:4 Em:4 G:4 G:2 D7:2 G:4',
  verses: [
    ['I’ve been working on the railroad,', 'All the livelong day.',
      'I’ve been working on the railroad', 'Just to pass the time away.',
      'Can’t you hear the whistle blowing?', 'Rise up so early in the morn!',
      'Can’t you hear the captain shouting,', '“Dinah, blow your horn!”'],
    ['See the little engine rolling,', 'Down beside the bay.',
      'See the little engine rolling', 'As it takes us on our way.',
      'Can’t you see the wheels a-turning?', 'Round and around from early morn!',
      'Can’t you hear the children calling,', '“Dinah, blow your horn!”'],
  ],
}

// A lilting setting of the traditional village tune, with the bear’s answer.
// Jessie H. Bancroft, Games for the Playground (1909), p. 290.
// https://www.gutenberg.org/files/25660/25660-h/25660-h.htm
const bear: SongScore = {
  id: 'singBear', title: 'The Bear Went over the Mountain', emoji: '🐻',
  key: 'G', meter: 6, pickup: 0.5, bpm: 112,
  melody: [
    'D4:0.5 G4 G4:0.5 G4 A4:0.5 B4:0.5 G4:0.5 B4:0.5 A4',
    'D4:0.5 F#4 F#4:0.5 F#4 G4:0.5 A4:0.5 F#4:0.5 A4:0.5 G4',
    'D4:0.5 G4 G4:0.5 G4 A4:0.5 B4:0.5 G4:0.5 B4:0.5 A4',
    'A4:0.5 D5 D5:0.5 C5 A4:0.5 G4:2.5',
  ],
  chords: '-:0.5 G:4.5 D7:6 G:6 D7:4.5 G:2.5',
  verses: [
    ['The bear went over the mountain', 'To see what he could see.'],
    ['The other side of the mountain', 'Was all that he could see!'],
    ['The bear went over the river', 'To see what he could see.'],
    ['The other side of the river', 'Was all that he could see!'],
  ].map(([line, end]) => [line + ',', line + ',', line + ',', end!]),
}

export const singalong: SongScore[] = [
  alphabet, skip, bear, railroad, bonnie, daisy, polly, susanna, races, wagon, billy, tideo,
]
