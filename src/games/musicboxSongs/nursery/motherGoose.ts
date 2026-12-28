import type { SongScore } from '../score'

// Mother Goose rhymes. See SOURCES.md for editions and adaptations.
export const motherGoose: SongScore[] = [
  {
    // PG 61009, dingdong
    id: 'nurseryDingdong', title: 'Ding Dong Bell', emoji: '🔔',
    key: 'F', bpm: 116, meter: 4,
    melody: [
      'F4 C4 F4:2',
      'A4:0.5 A#4:0.5 G4:0.5 A4:0.5 F4:2',
      'F4 C4:0.5 C4:0.5 F4:2',
      'A4:0.5 A#4:0.5 G4:0.5 A4:0.5 F4:2',
      'A4 A4:0.5 A#4:0.5 C5:2',
      'D5:0.5 C5:0.5 A#4:0.5 D5:0.5 C5',
      'A4:0.5 A4:0.5 A4:0.5 G4:0.5 A4:0.5 A#4:0.5 C5',
      'C5 D5:0.5 C5:0.5 A#4:0.5 D5:0.5 C5',
      'F4 F4:0.5 E4:0.5 F4:0.5 G4:0.5 A4',
      'G4 A4:0.5 G4:0.5 A4:0.5 A#4:0.5 C5 D5:0.3125 C5:0.375 A#4:0.3125 A4 G4 F4:2',
    ],
    chords: 'F C F:3 C7 F:3 C F:3 C7 F:3 Am F Am A#:2 F Am F Am F Am A#:2 F:2 A#:2 F C F:3 A# F C7 F:2',
    verses: [
      [
        'Ding dong bell!',
        'Pussy by the well!',
        'Who did she see?',
        'Little Tommy Green.',
        'Who helped her out?',
        'Little Tommy Stout.',
        'What a clever boy was that,',
        'To help a little pussycat,',
        'Who ne’er did any harm,',
        'But chased the mice in Father’s barn.',
      ],
    ],
  },
  {
    // PG 61009, georgyporgy
    id: 'nurseryGeorgyporgy', title: 'Georgie Porgie', emoji: '🥧',
    key: 'F', bpm: 150, meter: 6,
    melody: [
      'F4 G4:0.5 A4 A#4:0.5 C5:0.5 A#4:0.5 A4:0.5 G4 -:0.5',
      'A#4 C5:0.5 D5:0.5 C5:0.5 A#4:0.5 A4 A#4:0.5 C5 -:0.5',
      'A#4 D5:0.5 A#4:0.75 A4:0.25 G4:0.5 A4 C5:0.5 A4 F4:0.5',
      'G4:0.5 A4:0.5 A#4:0.5 A4:0.5 A#4:0.5 G4:0.5 A4 F4:0.5 F4 -:0.5',
    ],
    chords: 'F:4.5 C:1.5 A#:1.5 C7:1.5 F:3 A#:3 F:3 A#:1.5 C7:1.5 F:3',
    verses: [
      ['Georgy-Porgy puddinggy pie;', 'Made the cakes and baked a pie,', 'When the boys came out to play', 'Georgy-Porgy ran away.'],
    ],
  },
  {
    // PG 61009, girlsandboys
    id: 'nurseryGirlsandboys', title: 'Girls and Boys Come Out to Play', emoji: '🌙',
    key: 'E', bpm: 132, meter: 6,
    melody: [
      'B4 G#4:0.5 A4 F#4:0.5 B4 G#4:0.5 E4',
      'E4:0.5 F#4 G#4:0.5 A4:0.5 G#4:0.5 F#4:0.5 B4 G#4:0.5 E4 -:0.5',
      'B4 G#4:0.5 A4 F#4:0.5 B4 G#4:0.5 E4',
      'E4:0.5 F#4 G#4:0.5 A4:0.5 G#4:0.5 F#4:0.5 B4 G#4:0.5 E4 -:0.5',
      'B4:0.5 B4:0.5 G#4:0.5 B4 B4:0.5 C#5:0.5 C#5:0.5 A4:0.5 C#5',
      'D#5:0.5 E5:0.5 D#5:0.5 C#5:0.5 B4:0.5 A4:0.5 G#4:0.5 B4 G#4:0.5 E4 -:0.5',
      'B4 G#4:0.5 B4:0.5 B4:0.5 B4:0.5 C#5 A4:0.5 C#5',
      'D#5:0.5 E5:0.5 D#5:0.5 C#5:0.5 B4:0.5 A4:0.5 G#4:0.5 B4 G#4:0.5 E4 -:0.5',
    ],
    chords: 'E:1.5 B7:1.5 E:3 B:1.5 B7:1.5 E:4.5 B7:1.5 E:3 B:1.5 B7:1.5 E:6 A:3 E:3 B7:1.5 E:4.5 A:3 E:3 B7:1.5 E:1.5',
    verses: [
      [
        'Girls and boys come out to play,',
        'The moon doth shine as bright as day',
        'Leave your supper and leave your sleep',
        'And join your play-fellows down the street.',
        'Come with a whoop and come with a call',
        'And come with a good-will or not at all',
        'Up the ladder and down the wall',
        'A half penny loaf will serve us all.',
      ],
    ],
  },
  {
    // PG 61009, jackhorner
    id: 'nurseryJackhorner', title: 'Little Jack Horner', emoji: '🥧',
    key: 'F', bpm: 112, meter: 6,
    melody: [
      'A#4:0.5 A4:0.5 A#4:0.5 G4 G4:0.5',
      'A4:0.5 G4:0.5 A4:0.5 F4 F4:0.5',
      'A#4:0.5 A4:0.5 A#4:0.5 G4 G4:0.5 C5:1.5 C5',
      'A4:0.5 A#4:0.5 A4:0.5 A#4:0.5 G4',
      'G4:0.5 A4:0.5 G4:0.5 A4:0.5 F4',
      'F4:0.5 G4:0.5 A#4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:0.5 F4:1.5 F4 -:0.5',
    ],
    chords: 'C7:3 F:3 C7:3 F:3 C7:3 F:3 Gm:1.5 C7:1.5 F:3',
    verses: [
      [
        'Little Jack Horner',
        'Sat in a corner',
        'Eating his Christmas pie;',
        'He put in his Thumb',
        'And pulled out a plum',
        'And said “What a good boy am I!”',
      ],
    ],
  },
  {
    // PG 61009, littleboyblue
    id: 'nurseryLittleboyblue', title: 'Little Boy Blue', emoji: '📯',
    key: 'D', bpm: 138, meter: 6,
    melody: [
      'D4:0.5 E4:0.5 F#4:0.5 F#4 A4:0.5 B4:0.5 A4:0.5 F#4:0.5 A4',
      'A4:0.5 D4:0.5 E4:0.5 F#4:0.5 F#4:0.5 F#4:0.5 A4:0.5 B4:0.5 A4:0.5 F#4:0.5 A4 -:0.5',
      'D5 D5:0.5 C#5:0.75 C#5:0.25 B4:0.5 B4:0.5 B4:0.5 B4:0.5 A4',
      'A4:0.5 D5:0.5 D5:0.5 D5:0.5 C#5 C#5:0.5 B4 B4:0.5 A4:1.5',
      'D4:0.5 E4:0.5 F#4:0.5 F#4 A4:0.5 B4:0.5 A4:0.5 F#4:0.5 A4',
      'A4:0.5 A4 A4:0.5 B4:0.75 B4:0.25 B4:0.5 C#5:0.5 B4:0.5 C#5:0.5 D5:1.5',
    ],
    chords: 'D:4.5 F#m:1.5 D:4.5 F#m:1.5 Bm:1.5 F#m:1.5 G:1.5 D:1.5 Bm:1.5 F#m:1.5 G:1.5 D:6 F#m:3 G:1.5 A7:1.5 D:1.5',
    verses: [
      [
        'Little Boy Blue, come blow your horn,',
        'The sheep’s in the meadow, the cow’s in the corn.',
        'Where’s the boy that looks after the sheep?',
        'He’s under the haycock fast asleep.',
        'Will you wake him? No, not I!',
        'For if I do, he’ll be sure to cry.',
      ],
    ],
  },
  {
    // PG 61009, littleboys
    id: 'nurseryLittleboys', title: 'What Are Little Ones Made Of?', emoji: '🧁',
    key: 'G', bpm: 150, meter: 6,
    melody: [
      'D4 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4 G4:0.5 G4 G4:0.5',
      'D4 G4:0.5 G4:0.5 G4:0.5 G4:0.5 E5:1.5 D5 -:0.5',
      'C5 C5:0.5 C5 C5:0.5 B4:0.5 B4:0.5 B4:0.5 B4',
      'B4:0.5 C5 C5:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 G4 -:0.5',
      'E5 E5:0.5 E5 E5:0.5 D5:0.5 D5:0.5 D5:0.5 D5',
      'D5:0.5 C5 C5:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 G4 -:0.5',
    ],
    chords: 'G:9 C:1.5 G:1.5 F#dim:1.5 D7:1.5 G:3 Am:1.5 B7:1.5 G:3 C:3 G:3 Am:1.5 D:1.5 G:3',
    verses: [
      [
        'What are little ones made of, made of?',
        'What are little ones made of?',
        'Frogs and snails and puppy dog’s tails,',
        'And such are little ones made of.',
        'Frogs and snails and puppy dog’s tails,',
        'And such are little ones made of.',
      ],
      [
        'What are little ones made of, made of?',
        'What are little ones made of?',
        'Sugar and spice and all things nice,',
        'And such are little ones made of;',
        'Sugar and spice and all things nice,',
        'And such are little ones made of.',
      ],
    ],
  },
  {
    // PG 61009, lucylocket
    id: 'nurseryLucylocket', title: 'Lucy Locket', emoji: '👛',
    key: 'C', bpm: 116, meter: 2,
    melody: [
      'C5:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 C5:0.5 B4:0.5 G4:0.5',
      'C5:0.5 C5:0.5 D5:0.5 E5:0.5 C5 B4:0.5',
      'G4:0.5 C5:0.5 C5:0.5 D5:0.5 E5:0.5 F5:0.5 E5:0.5 D5:0.5',
      'C5:0.5 B4:0.5 G4:0.5 A4:0.5 B4:0.5 C5 C5',
    ],
    chords: 'C:3 G C:3 G C:2 F Dm G7:2 C:2',
    verses: [
      ['Lucy Locket lost her pocket', 'Kitty Fisher found it', 'But ne’er a penny was there in’t', 'Except the binding round it.'],
    ],
  },
  {
    // PG 61009, marymary
    id: 'nurseryMarymary', title: 'Mary, Mary, Quite Contrary', emoji: '🪴',
    key: 'G', bpm: 128, meter: 4,
    melody: [
      'D5 D5 B4 B4 C5 B4:0.5 C5:0.5 A4 A4',
      'B4 B4:0.5 B4:0.5 D5 B4 A4:3',
      'D4 E4 F#4 G4 D4 E4 F#4 G4',
      'C5 B4:0.5 B4:0.5 B4 A4 A4:0.5 A4:0.5 G4:3 -',
    ],
    chords: 'G:4 Am:2 D:2 G:4 D:3 G C:2 G:2 C:2 G C G:2 D7:2 G:3 -',
    verses: [
      ['“Mary, Mary, quite contrary,', 'How does your garden grow?”', '“With silver bells and cockle-shells,', 'And pretty maids all in a row.”'],
    ],
  },
  {
    // PG 61009, missmuffet
    id: 'nurseryMissmuffet', title: 'Little Miss Muffet', emoji: '🕷️',
    key: 'D', bpm: 144, meter: 6,
    melody: [
      'D4:0.5 F#4:0.5 A4:0.5 A4:0.5 F#4:0.5',
      'A4:0.5 B4:0.5 D5:0.5 B4:0.5 A4:0.5 F#4:0.5 -:0.5',
      'D4:0.5 F#4:0.5 A4:0.5 A4:0.5 F#4:0.5 A4:0.5 B4:1.5 D5 -:0.5',
      'D4:0.5 F#4:0.5 A4:0.5 A4:0.5 F#4:0.5',
      'A4:0.5 B4:0.5 D5:0.5 B4:0.5 A4:0.5 F#4:0.5',
      'D4:0.5 D4:0.5 F#4:0.5 A4:0.5 A4:0.5 F#4:0.5 A4:0.5 B4:1.5 D5 -:0.5',
    ],
    chords: 'D:3 Bm:1.5 D:4.5 G:1.5 D:4.5 Bm:1.5 D:4.5 G:1.5 D:1.5',
    verses: [
      [
        'Little Miss Muffet,',
        'She sat on a tuffet,',
        'Eating her curds and whey;',
        'Down came a spider,',
        'Which sat down beside her',
        'And frightened Miss Muffet away.',
      ],
    ],
  },
  {
    // PG 61009, patacake
    id: 'nurseryPatacake', title: 'Pat-a-Cake', emoji: '🎂',
    key: 'Eb', bpm: 138, meter: 6,
    melody: [
      'D#4:0.5 G4:0.5 A#4:0.5 D#4:0.5 G4:0.5 A#4:0.5 A#4:0.5 G#4:0.5 G#4:0.5 G#4:1.5',
      'D4:0.5 F4:0.5 G#4:0.5 D4:0.5 F4:0.5 G#4:0.5 G#4:0.5 G4:0.5 G4:0.5 G4:1.5',
      'G4:0.5 A#4:0.5 G4:0.5 F4:0.5 G4:0.5 G#4:0.5 G4:0.5 A#4:0.5 G4:0.5 F4',
      'F4:0.5 F4:0.5 G4:0.5 A4:0.5 A#4:0.5 C5:0.5 D5:0.5 D#5:0.5 C5:0.5 A4:0.5 A#4',
      'A#4:0.5 A#4:0.5 C5:0.5 A#4:0.5 D#5',
      'D#5:0.5 G4:0.75 G#4:0.25 G4:0.5 A#4',
      'A#4:0.5 G4:0.5 A#4:0.5 D#5:0.5 A#4:0.5 G4:0.5 D#4:0.5 G#4:0.5 F4:0.5 D4:0.5 D#4:1.5',
    ],
    chords: 'D#:3 A#7:6 D#:4.5 A#7:1.5 D#:1.5 A#:4.5 F7:1.5 A#:1.5 D#:1.5 Cm:1.5 D#:6 A#7:1.5 D#:1.5',
    verses: [
      [
        'Pat-a-cake pat-a-cake, baker’s man!',
        'That I will master as quick as I can',
        'Prick it and nick it and mark it with T',
        'And there will be plenty for baby and me',
        'For baby and me',
        'For baby and me',
        'And there will be plenty for baby and me.',
      ],
    ],
  },
  {
    // PG 61009, rideacockhorse
    id: 'nurseryRideacockhorse', title: 'Ride a Cock-Horse to Banbury Cross', emoji: '🐎',
    key: 'D', bpm: 132, meter: 6,
    melody: [
      'F#4:0.75 E4:0.25 F#4:0.5 D4',
      'D4:0.5 F#4:0.75 E4:0.25 F#4:0.5 D4',
      'A4:0.5 D5:0.75 C#5:0.25 D5:0.5 E5:0.5 C#5:0.5 A4:0.5 B4:0.5 A4:0.5 F#4:0.5 A4',
      'A4:0.5 D5:0.75 C#5:0.25 D5:0.5 F#4:0.5 G4:0.5',
      'A4:0.5 B4:0.75 A4:0.25 B4:0.5 E4',
      'E4:0.5 A4:0.75 B4:0.25 C#5:0.5 D5:0.5 A4:0.5',
      'F#4:0.5 E4:0.75 D4:0.25 E4:0.5 D4:1.5',
    ],
    chords: 'D:7.5 A7:1.5 D:6 G:1.5 Em:1.5 A7:1.5 D:1.5 A7:1.5 D:1.5',
    verses: [
      [
        'Ride a Cock-horse',
        'To Banbury Cross,',
        'To see a fine lady ride on a white horse;',
        'With rings on her fingers',
        'And bells on her toes',
        'So she shall have music',
        'Wherever she goes.',
      ],
    ],
  },
  {
    // PG 61009, sixpence
    id: 'nurserySixpence', title: 'Sing a Song of Sixpence', emoji: '🐦',
    key: 'C', bpm: 108, meter: 2,
    melody: [
      'C5:0.75 B4:0.25 A4:0.5 G4:0.5 C5 E4:0.5',
      'E4:0.5 G4:0.25 G4:0.75 G4:0.75 E4:0.25 G4:1.5 -:0.5',
      'C5:0.75 B4:0.25 A4:0.5 G4:0.5 C5 E4',
      'D4:0.25 A4:0.75 A4:0.75 A4:0.25 A4:1.5 -:0.5',
      'G4:0.75 C5:0.25 C5:0.75 C5:0.25 C5 C5:0.5',
      'C5:0.5 B4:0.75 D5:0.25 D5:0.5 D5:0.5 D5:1.5',
      'D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5',
      'G4:0.5 A4:0.5 C5:0.5 B4:0.5 D5:0.5 C5:2',
    ],
    chords: 'C F C:7 F C:2 F:2 Dm:2 C:2 Am D7 G:4 C Dm C G F G7 C:2',
    verses: [
      [
        'Sing a song of Sixpence',
        'A pocket full of rye;',
        'Four and twenty Blackbirds',
        'Hiding in a pie;',
        'When the pie was open’d',
        'The birds began to sing,',
        'Oh, was not that a dainty dish',
        'To set before the King.',
      ],
      [
        'The King was in his counting-house',
        'Counting out his money,',
        'The Queen was in the parlour',
        'Eating bread and honey;',
        'The Maid was in the garden',
        'Hanging out the clothes,',
        'There came a little blackbird',
        'And perched upon her nose.',
      ],
    ],
  },
  {
    // PG 61009, yankeedoodle
    id: 'nurseryYankeedoodle', title: 'Yankee Doodle', emoji: '🪶',
    key: 'C', bpm: 120, meter: 2,
    melody: [
      'C5:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 C5:0.5 B4:0.5',
      'G4:0.5 C5:0.5 C5:0.5 D5:0.5 E5:0.5 C5 B4:0.5',
      'G4:0.5 C5:0.5 C5:0.5 D5:0.5 E5:0.5 F5:0.5 E5:0.5 D5:0.5',
      'C5:0.5 B4:0.5 G4:0.5 A4:0.5 B4:0.5 C5 C5',
      'A4:0.75 B4:0.25 A4:0.5 G4:0.5 A4:0.5 B4:0.5 C5',
      'G4:0.75 A4:0.25 G4:0.5 F4:0.5 E4 G4',
      'A4:0.75 B4:0.25 A4:0.5 G4:0.5 A4:0.5 B4:0.5 C5:0.5',
      'D5:0.5 E5:0.5 C5:0.5 D5:0.5 B4:0.5 C5 C5',
    ],
    chords: 'C:3 G C:3 G C:2 Dm:2 G7:2 C:2 F:3 Am C G7 C:2 F:3 C:2 G7 C:2',
    verses: [
      [
        'Yankee doodle came to town,',
        'Upon a little pony,',
        'He stuck a feather in his cap',
        'And called it macaroni.',
        'Yankee doodle, doodle do,',
        'Yankee doodle dandy;',
        'All the lassies are so smart,',
        'And sweet as sugar candy.',
      ],
      [
        'Marching up and down the hill,',
        'Marching with a feather,',
        'Here they come with fife and drum,',
        'And off they go together!',
        'Yankee doodle, doodle do,',
        'Yankee doodle dandy;',
        'All the lassies are so smart,',
        'And sweet as sugar candy.',
      ],
    ],
  },
  {
    // PG 55107, 13_little_polly_flinders
    id: 'nurseryLittlePollyFlinders', title: 'Little Polly Flinders', emoji: '🔥',
    key: 'G', bpm: 90, meter: 2,
    melody: [
      'D5:0.75 E5:0.25 D5:0.5 C5:0.5 B4 B4',
      'C5:0.75 D5:0.25 C5:0.5 B4:0.5 A4 A4',
      'D5 B4:0.5 B4:0.5 C5:0.5 C5:0.5 B4:0.5 A4:0.5 G4:2 G4:1.5',
      'D5:0.5 D5:0.75 E5:0.25 D5:0.5 C5:0.5 B4 B4:0.5',
      'B4:0.5 C5:0.75 D5:0.25 C5:0.5 B4:0.5 A4 A4:0.5',
      'A4:0.5 D5 B4:0.5 B4:0.5 C5:0.5 B4:0.5 A4 G4:2 G4:1.5 -:0.5',
    ],
    chords: 'G:4 D7:2 D D7 G:2 C D7 G:8 D7:2 D D7 Bdim G7 C D7 G:4',
    verses: [
      [
        'Little Polly Flinders',
        'Sat among the cinders',
        'Warming her pretty little toes.',
        'Her mother came and caught her',
        'And hugged her little daughter',
        'And brushed her dusty clothes.',
      ],
    ],
  },
  {
    // PG 55107, 17_old_king_cole
    id: 'nurseryOldKingCole', title: 'Old King Cole', emoji: '👑',
    key: 'Gm', bpm: 120, meter: 4,
    melody: [
      'D4 D4 A#4 A#4:0.5 A4:0.5 A4:0.5 G4:0.5 F#4:0.5 G4:0.5 D4',
      'F#4:0.5 F#4:0.5 G4:0.5 G4:0.5 A4 A#4 C5 D5:3',
      'A#4:0.5 C5:0.5 D5 D#5:0.5 D5:0.5 C5',
      'D5:0.5 C5:0.5 A#4 C5:0.5 A#4:0.5 A4',
      'A#4:0.5 C5:0.5 D5 G4:0.5 G4:0.5 A#4:0.5 A4:0.5 G4:0.5 F#4:0.5 G4:3 -',
      'G4:0.5 F#4:0.5 G4:0.5 A4:0.5 A#4 A4:0.5 A#4:0.5 C5:0.5 A#4:0.5 A4:0.5 G4:0.5 F#4:1.5',
      'D4:0.5 G4:0.5 F#4:0.5 G4:0.5 A4:0.5 A#4:0.5 A#4:0.5 C5 D5:3',
      'A#4:0.5 C5:0.5 D5 D#5:0.5 D5:0.5 C5 D5:0.5 C5:0.5 A#4 C5:0.5 A#4:0.5 A4',
      'A#4:0.5 C5:0.5 D5 G4 A#4:0.5 A4:0.5 G4:0.5 F#4:0.5 G4:3 -',
    ],
    chords: 'Gm:4 Adim:2 D F#dim Gm D Gm F A#:4 Gm Dm F#dim Dm Gm D7 Adim A# Gm:3 D7 Gm:3 - Gm:3 Adim Cm:2 D#dim D Gm:3 F A#:4 Gm Dm F#dim Dm Gm D7 Adim A# Gm:3 D7 Gm:3 -',
    verses: [
      [
        'Old King Cole was a merry old soul,',
        'And a merry old soul was he:',
        'And he called for his pipe,',
        'And he called for his bowl,',
        'And he called for his fiddlers three.',
        'Ev’ry fiddler had a fiddle fine,',
        'A very fine fiddle had he;',
        'Then tweedle-dee went the fiddlers three,',
        'And so merry we will be.',
      ],
    ],
  },
  {
    // PG 55107, 27_little_jumping_joan
    id: 'nurseryLittleJumpingJoan', title: 'Little Jumping Joan', emoji: '🐇',
    key: 'F', bpm: 120, meter: 2,
    melody: [
      'F5 C5:0.5 A4:0.5 F4 A4 D4 G4 E4:1.5',
      'E4:0.5 F4:0.5 G4:0.5 A4:0.5 F4:0.5 D4 A#4:0.75 A#4:0.25 A4 G4:0.75 G4:0.25 F4:2',
    ],
    chords: 'F Am F:2 A# Gm C C7 F:2 A# Gm F C7 F:2',
    verses: [
      ['Here am I, little jumping Joan,', 'When nobody’s with me I’m always alone.'],
    ],
  },
  {
    // PG 55107, 29_oh_dear
    id: 'nurseryOhDear', title: 'Oh Dear, What Can the Matter Be?', emoji: '🎀',
    key: 'D', bpm: 105, meter: 6,
    melody: [
      'A4:1.5 A4:1.5 A4:0.5 F#4:0.5 D5:0.5 A4:0.5 F#4:0.5 D4:0.5',
      'G4:1.5 G4:1.5 G4:0.5 E4:0.5 F#4:0.5 G4:0.5 F#4:0.5 E4:0.5',
      'A4:1.5 A4:1.5 A4:0.5 F#4:0.5 D5:0.5 A4:0.5 F#4:0.5 D4:0.5',
      'E4:0.5 G4:0.5 F#4:0.5 E4:0.5 D4:0.5 C#4:0.5 D4:1.5 D4',
      'A4:0.5 A4:0.5 F#4:0.5 G4:0.5 A4:0.5 F#4:0.5 G4:0.5 A4:0.5 F#4:0.5 D5:0.5 A4:0.5 F#4:0.5',
      'D4:0.5 G4:0.5 E4:0.5 F#4:0.5 G4:0.5 E4:0.5 F#4:0.5 G4:0.5 E4:0.5 F#4:0.5 G4:0.5 F#4:0.5',
      'E4:0.5 A4:0.5 F#4:0.5 G4:0.5 A4:0.5 F#4:0.5 G4:0.5 A4:0.5 F#4:0.5 D5:0.5 A4:0.5 F#4:0.5',
      'D4:0.5 E4:0.5 G4:0.5 F#4:0.5 E4:0.5 D4:0.5 C#4:0.5 D4:1.5 D4',
      'A4:1.5 A4:1.5 A4:0.5 F#4:0.5 D5:0.5 A4:0.5 F#4:0.5 D4:0.5',
      'G4:1.5 G4:1.5 G4:0.5 E4:0.5 F#4:0.5 G4:0.5 F#4:0.5 E4:0.5',
      'A4:1.5 A4:1.5 A4:0.5 F#4:0.5 D5:0.5 A4:0.5 F#4:0.5 D4:0.5',
      'E4:0.5 G4:0.5 F#4:0.5 E4:0.5 D4:0.5 C#4:0.5 D4:1.5 D4',
    ],
    chords: 'D:6 A7:6 D:6 Em:1.5 A7:1.5 D:9 A7:6 D:6 Em:1.5 A7:1.5 D:9 A7:4.5 D:7.5 Em:1.5 G:1.5 D:2',
    verses: [
      [
        'Oh! dear, what can the matter be?',
        'Oh! dear, what can the matter be?',
        'Oh! dear, what can the matter be?',
        'Johnny’s so long at the fair.',
        'He promised to bring me a basket of posies,',
        'A garland of lilies, a garland of roses.',
        'He promised to bring me a bunch of blue ribbons',
        'To tie up my bonny brown hair.',
        'Oh! dear, what can the matter be?',
        'Oh! dear, what can the matter be?',
        'Oh! dear, what can the matter be?',
        'Johnny’s so long at the fair.',
      ],
    ],
  },
  {
    // PG 55107, 35_simple_simon
    id: 'nurserySimpleSimon', title: 'Simple Simon', emoji: '🥧',
    key: 'G', bpm: 130, meter: 4,
    melody: [
      'G4:1.5 F#4:0.5 E4 G4 A4:1.5 G4:0.5 F#4:0.5 D4 -:0.5',
      'E4:0.5 E4:1.5 F#4:1.5 F#4:0.5 G4:3',
      'G4 G4:1.5 F#4:0.5 E4 G4 A4:1.5 G4:0.5 F#4:0.5 D4 -:0.5',
      'E4:0.5 E4:1.5 F#4:1.5 F#4:0.5 G4:3 -',
      'C5:1.5 B4:0.5 C5 D5 E5 D5 C5 B4',
      'C5 B4 A4 G4 B4:1.5 A4:0.5 G4',
      'F#4 G4:1.5 F#4:0.5 E4 G4 A4:1.5 G4:0.5 F#4:0.5 D4:0.5 -:0.5',
      'D4:0.5 E4:1.5 E4:0.5 F#4 F#4 G4:0.5 G4:1.5 -:2',
    ],
    chords: 'G:2 C:2 Am:2 D:2 C:2 D7:2 G:6 C:2 Am:2 D:2 C:2 D7:2 G:3 - C:3 G C D7 C G Am Em Am C#dim G D7 G D G:2 C:2 Am:2 D:2 C:2 D7:2 G:2 -:2',
    verses: [
      [
        'Simple Simon met a Pieman',
        'Going to the fair;',
        'Said Simple Simon to the Pieman',
        '“Let me taste your ware.”',
        'Said the Pieman unto Simon',
        '“Show me first your penny,”',
        'Said Simple Simon to the Pieman',
        '“Indeed, I have not any.”',
      ],
    ],
  },
  {
    // PG 55107, 45_see-saw_marjorie_daw
    id: 'nurserySeeSawMarjorieDaw', title: 'See-Saw, Margery Daw', emoji: '🛝',
    key: 'Eb', bpm: 113, meter: 6,
    melody: [
      'D#4:1.5 F4:1.5 G4:0.75 G#4:0.25 G4:0.5 F4:1.5',
      'G#4:0.75 A#4:0.25 C5:0.5 A#4:0.5 G#4:0.5 G4:0.5 F4:1.5 D#4 -:0.5',
      'D#5:0.5 D#5:0.5 D#5:0.5 D5:0.75 D5:0.25 D5:0.5 C5:0.5 D5:0.5 C5:0.5 A#4',
      'A#4:0.5 G#4:0.5 G#4:0.5 G#4:0.5 G4:0.5 G#4:0.5 G4:0.5 F4:1.5 D#4 -:0.5',
    ],
    chords: 'D#:1.5 A#:1.5 D#:1.5 A#:1.5 G#:1.5 A#7:3 D#:1.5 Cm:1.5 Gm:1.5 G#:1.5 D#:1.5 Ddim:1.5 D#:1.5 A#7:1.5 D#:1.5',
    verses: [
      ['See saw, Marjorie Daw,', 'Jacky shall have a new master.', 'Jacky shall have but a penny a day', 'Because he can’t work any faster.'],
    ],
  },
  {
    // PG 55107, 47_there_was_a_crooked_man
    id: 'nurseryThereWasACrookedMan', title: 'There Was a Crooked Man', emoji: '🏡',
    key: 'A', bpm: 120, meter: 4, pickup: 0.5,
    melody: [
      'E4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4',
      'G#4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:0.5 B4:1.5',
      'B4:0.5 C#5:0.5 C#5:0.5 C#5:0.5 C#5:0.5 E5 D5:0.5',
      'C#5:0.5 C#5:0.5 B4:0.5 B4:0.5 B4:0.5 B4:1.5',
      'E5:0.5 E5:0.5 C#5:0.5 C#5:0.5 C#5:0.5 C#5:1.5',
      'C#5:0.5 D5:0.5 B4:0.5 B4:0.5 B4:0.5 B4',
      'E5:0.5 D5:0.5 C#5 B4:0.5 A4:0.5 B4:0.5',
      'B4:0.5 A4:0.5 G#4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4',
    ],
    chords: '-:0.5 A:3 G#dim E7:3 Bm A:5 E:3 C#m:2 F#m:2 Bm:2 E E7 A:2 Bm E7 A D A',
    verses: [
      [
        'There was a crooked man',
        'And he went a crooked mile,',
        'He found a crooked sixpence',
        'Upon a crooked stile.',
        'He bought a crooked cat',
        'Which caught a crooked mouse,',
        'And they all lived together',
        'In a little crooked house.',
      ],
    ],
  },
  {
    // PG 55107, 51_little_tom_tucker
    id: 'nurseryLittleTomTucker', title: 'Little Tom Tucker', emoji: '🍞',
    key: 'G', bpm: 174, meter: 3,
    melody: [
      'D4 D4 D4 G4 G4 -',
      'A4 A4 A4 B4 B4 -',
      'D5 D5 D5 D5:1.5 C5:0.5 B4',
      'A4 G4 F#4 G4 G4 -',
      'D4 D4 D4 G4 G4',
      'G4 A4 A4 A4 B4:2 -',
      'D5 D5 D5 D5:1.5 C5:0.5',
      'B4 A4 G4 F#4 G4:2 -',
    ],
    chords: 'G:2 D G:2 - D:2 Am G Bm D Bm D G Bm D7 G D A7 Cdim G:2 D G:2 D G:3 D:2 Am G Bm D Bm D G Bm D7 G D A7 Cdim G:2 -',
    verses: [
      [
        'Little Tom Tucker',
        'Sings for his supper;',
        'What shall we give him?',
        'White bread and butter.',
        'How can he cut it',
        'Without e’er a knife?',
        'How can he marry',
        'Without e’er a wife?',
      ],
    ],
  },
  {
    // PG 55107, 57_i_had_a_little_nut-tree
    id: 'nurseryIHadALittleNutTree', title: 'I Had a Little Nut Tree', emoji: '🌰',
    key: 'Eb', bpm: 100, meter: 4, pickup: 0.5,
    melody: [
      'D#4:0.5 D#4:0.5 F4:0.5 D#4:0.5 G4:0.5 A#4 A#4',
      'C5:0.5 C5:0.5 C5:0.5 D#5:0.5 A#4:2',
      'G#4:0.5 G#4:0.5 G#4:0.5 A#4:0.5 G4 G4',
      'F4:0.5 G#4:0.5 F4:0.5 D4:0.5 D#4:1.5',
      'D#4:0.5 D#4:0.5 F4:0.5 D#4:0.5 G4:0.5 A#4 A#4',
      'C5:0.5 A#4:0.5 C5:0.5 D#5:0.5 A#4:1.5',
      'A#4:0.5 C5:0.5 D#5:0.5 A#4:0.5 G4:0.5 C5',
      'G#4:0.5 G#4:0.5 G4:0.25 G4:0.75 F4 D#4:1.5',
    ],
    chords: '-:0.5 D#:4 G#:2 D#:2 G# A#7 D#:2 Fm A#7 D#:6 G#:2 D#:2 G# D# Fm:2 D# A#7 D#:1.5',
    verses: [
      [
        'I had a little nut tree',
        'Nothing would it bear',
        'But a silver nutmeg',
        'And a golden pear.',
        'The King of Spain’s daughter',
        'Came to visit me',
        'And all for the sake',
        'Of my little nut-tree',
      ],
    ],
  },
  {
    // PG 55107, 59_goosey_goosey_gander
    id: 'nurseryGooseyGooseyGander', title: 'Goosey Goosey Gander', emoji: '🪿',
    key: 'D', bpm: 100, meter: 4,
    melody: [
      'D4:0.5 E4:0.5 D4:0.5 F#4:0.5 A4 A4',
      'B4 B4:0.5 D5:0.5 A4 A4',
      'G4 G4:0.5 A4:0.5 F#4 F#4:0.5',
      'F#4:0.5 E4:0.5 G4:0.5 E4:0.5 C#4:0.5 D4 D4',
      'D4:0.5 E4:0.5 D4:0.5 F#4:0.5 A4 A4:0.5',
      'A4:0.5 B4:0.5 A4:0.5 B4:0.5 D5:0.5 A4',
      'A4:0.5 A4:0.5 B4:0.5 D5:0.5 A4:0.5 F#4:0.5 B4 G4:0.75',
      'G4:0.25 F#4:0.5 G4:0.5 E4:0.5 F#4:0.5 D4:2',
    ],
    chords: 'D:3 A G Bm D:2 G A7 D F#m Em A D:5 A G Bm D A G D G:2 D A D:2',
    verses: [
      [
        'Goosey, goosey, gander,',
        'Where shall I wander?',
        'Upstairs and downstairs',
        'And in my lady’s chamber.',
        'There I met an old man',
        'Who liked to dance in pairs,',
        'So I took his left hand,',
        'And we danced down the stairs.',
      ],
    ],
  },
  {
    // PG 25418, tom
    id: 'nurseryTom', title: 'Tom, Tom, the Piper’s Son', emoji: '🐖',
    key: 'G', bpm: 108, meter: 2,
    melody: [
      'G4 G4:0.75 A4:0.25 B4:0.5 G4:0.5 G4',
      'D4:0.5 E4:0.25 F#4:0.25 G4:0.5 A4:0.25 B4:0.25 C5:0.5 A4:0.5 A4:0.75',
      'A4:0.25 A4:0.5 A4:0.5 A4:0.5 B4:0.5 C5:0.5 A4:0.5 A4:0.5',
      'D4:0.5 D4:0.5 E4:0.25 F#4:0.25 G4:0.5 A4:0.5 B4:0.5 G4:0.5 G4',
    ],
    chords: 'G:4 D G Am:4 F#dim D:2 Em G:2',
    verses: [
      [
        'Tom, Tom, the piper’s son,',
        'Found a pig and away they ran;',
        'The pig was sweet, with four pink feet,',
        'And Tom went dancing down the street.',
      ],
    ],
  },
  {
    // PG 25418, warmhands
    id: 'nurseryWarmhands', title: 'Warm Hands, Warm', emoji: '👐',
    key: 'C', bpm: 130, meter: 4,
    melody: [
      'G4 C5 C5:1.5 C5:0.5 G4:0.75 C5:0.25 C5:0.75 C5:0.25 C5:2',
      'G4:0.75 C5:0.25 C5:0.75 C5:0.25 C5:0.75 C5:0.25 C5 E5:0.75 C5:0.25 C5 C5:2',
    ],
    chords: 'C:16',
    verses: [
      ['Warm hands, warm, thy men are gone to plough;', 'If you want to warm your hands, warm your hands now.'],
    ],
  },
  {
    // PG 25432, oldwomanblanket
    id: 'nurseryOldwomanblanket', title: 'The Old Woman Tossed Up in a Blanket', emoji: '🌙',
    key: 'D', bpm: 170, meter: 3, pickup: 1,
    melody: [
      'D4 D4:1.5 E4:0.5 D4 F#4 F#4 F#4 E4:1.5 F#4:0.5 E4 G4:2 G4',
      'F#4 A4 D4 G4:2 F#4 E4 D4 C#4 D4:3',
      'D4:1.5 E4:0.5 D4 F#4 F#4 F#4 E4:1.5 F#4:0.5 E4 G4:2 G4',
      'F#4 A4 D4 G4:2 F#4 E4 D4 C#4 D4:2',
      'A4 D5 D5 A4 B4 B4 A4 A4 B4 C5 B4:2',
      'A4 A4 B4 C#5 D5 A4 B4 A4 G4 F#4 E4:2',
      'A4 B4 A4 G4 F#4 G4 A4 B4 A4 G4 F#4 G4',
      'A4 B4 D5 D4 G4:2 F#4 E4 D4 C#4 D4:2 -',
    ],
    chords: '- D:4 F#m:2 C#dim Em A C#dim Em A7 D F#m D G A7 D Em D A D:7 F#m:2 C#dim Em A C#dim Em A7 D F#m D G A7 D Em D A D:2 A D:2 F#m G:2 F#m:2 G Am G Bm D F#m B7 D:2 F#m B7:2 C#dim D C#dim Em A G F#m Em D Em F#m G F#m Em D Em F#m G:2 D G C#dim D Em D A D:2 -',
    verses: [
      [
        'There was an old woman tossed up in a blanket,',
        'Seventeen times as high as the moon;',
        'Where she was going I could not but ask it,',
        'For in her hand she carried a broom.',
        '“Old woman, old woman, old woman,” quoth I;',
        '“O whither, O whither, O whither so high?”',
        '“To sweep the cobwebs from the sky,',
        'And I’ll be with you by-and-by!”',
      ],
    ],
  },
  {
    // PG 25432, oldwomannorwich
    id: 'nurseryOldwomannorwich', title: 'The Old Woman of Norwich', emoji: '🥣',
    key: 'G', bpm: 120, meter: 6, pickup: 0.5,
    melody: [
      'D4:0.5 D4:0.5 B4:0.5 B4:0.5 B4:0.5 C5:0.5 A4:0.5 A4:0.5 G4:0.5 G4:0.5 G4',
      'D5:0.5 D5:0.5 F#4:0.5 F#4:0.5 F#4:0.5 G4:0.5 A4:0.5 A4:0.5 G4:0.5 G4:0.5 G4 -:0.5',
      'D4:0.5 B4:0.5 B4:0.5 B4:0.5 C5:0.5 A4:0.5 A4:0.5 G4:0.5 G4:0.5 G4',
      'D5:0.25 D5:0.25 D5:0.5 F#4:0.5 F#4:0.5 F#4:0.5 G4:0.5 A4:0.5 A4:0.5 G4:0.5 G4:0.5 G4:1.5',
    ],
    chords: '-:0.5 G:1.5 Bm:1.5 G:3 D:3 G:4.5 Bm:1.5 G:3 D:1.5 F#dim:1.5 G:3',
    verses: [
      [
        'There was an old woman and what do you think?',
        'She lived upon nothing but victuals and drink;',
        'Victuals and drink were the chief of her diet,',
        'Yet this plaguey old woman could never be quiet.',
      ],
    ],
  },
  {
    // PG 22035, jackbenimble
    id: 'nurseryJackBeNimble', title: 'Jack Be Nimble', emoji: '🕯️',
    key: 'F', bpm: 165, meter: 2,
    melody: [
      'F5 F5 E5 F5 D5 F5 C5:2',
      'A#4 A#4 A4:0.25 D5:0.75 A4:0.5 G4:0.5 C5 F4:2',
    ],
    chords: 'F:2 Edim F Dm F C:2 A#:2 Dm:2 C F:2',
    verses: [
      ['Jack be nimble, Jack be quick;', 'Jack jump’d over the candle stick.'],
      ['Jill be nimble, Jill be quick;', 'Jill jump’d over the candle stick.'],
      ['Sam be nimble, Sam be quick;', 'Sam jump’d over the candle stick.'],
    ],
  },
  {
    // PG 22035, beanporridge
    id: 'nurseryPeasePorridgeHot', title: 'Pease Porridge Hot', emoji: '🥣',
    key: 'G', bpm: 165, meter: 4,
    melody: [
      'G4 G4:0.5 B4:0.5 D5:2',
      'E5 E5:0.5 G5:0.5 D5:2',
      'C5 C5:0.5 C5:0.5 B4:0.5 B4:0.5 D5',
      'A4 A4 D5:2',
      'G4 G4:0.5 B4:0.5 D5 D5',
      'E5 E5:0.5 G5:0.5 D5:2',
      'G5 D5:0.5 D5:0.5 D5:0.5 E5:0.5 D5:0.5 C5:0.5',
      'B4 A4 G4:2',
    ],
    chords: 'G:2 D:2 Em:2 D:2 C:2 Bm D Am:2 D:2 G:2 D:2 Em:2 D:2 G D:2 D7 Bm Am G:2',
    verses: [
      [
        'Pease porridge hot,',
        'Pease porridge cold,',
        'Pease porridge in the pot,',
        'Nine days old;',
        'Some like it hot,',
        'And some like it cold,',
        'Some like it in the pot,',
        'Nine days old.',
      ],
    ],
  },
  {
    // PG 22035, diddledumpling
    id: 'nurseryDiddleDiddleDumpling', title: 'Diddle, Diddle, Dumpling', emoji: '👞',
    key: 'G', bpm: 150, meter: 2,
    melody: [
      'B4:0.5 C5:0.5 D5:0.5 B4:0.5 G4 B4 A4 C5 E4:2',
      'F#4 F#4 E4 E4:0.5 F#4:0.5 E4 D4 B4:2',
      'B4 D5 G4 B4 A4 C5 E4:2',
      'F#4:0.5 E4:0.5 F#4:0.5 E4:0.5 D4 C5 B4 A4 G4:2',
    ],
    chords: 'Bm:2 G Bm Am C Em:2 F#dim:2 Em:3 D Bm:3 D G Bm Am C Em:4 D C Bm Am G:2',
    verses: [
      [
        'Diddle, Diddle Dumpling, my son John;',
        'Went to bed with his trousers on.',
        'One shoe off and one shoe on.',
        'Diddle, Diddle Dumpling, my son John.',
      ],
      [
        'Diddle, Diddle Dumpling, my son John;',
        'Went to bed with his trousers on.',
        'One sock off and one sock on.',
        'Diddle, Diddle Dumpling, my son John.',
      ],
    ],
  },
]
