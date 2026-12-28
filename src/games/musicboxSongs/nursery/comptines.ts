import type { SongScore } from '../score'

// Traditional French singing games. The page references are for the printed
// vocal lines, with new chord reductions and tempi for Music Box. Selected
// stanzas, shortened repeats and some new child-friendly verses for singing.
//
// C.-M. Widor, Vieilles chansons pour les petits enfants (Paris, Plon, 1883).
// https://www.gutenberg.org/ebooks/42711 (Library of Congress page scans)
// https://imslp.org/wiki/Vieilles_chansons_et_danses_pour_les_petits_enfants_(Widor,_Charles-Marie)

const pierrot = ['G4 G4 G4 A4 | B4:2 A4:2', 'G4 B4 A4 A4 | G4:3 -']
const pierrotChords = 'G:3 D G:2 D:2 G:2 D7:2 G:4'
const pont = [
  'G4:0.5 G4:0.5 G4 A4:0.5 A4:0.5 A4',
  'B4:0.5 C5:0.5 D5:0.5 G4:0.5 F#4:0.5 G4:0.5 A4',
  'G4:0.5 G4:0.5 G4 A4:0.5 A4:0.5 A4',
  'B4:0.5 C5:0.5 D5:0.5 G4:0.5 A4:0.5 F#4:0.5 G4',
]
const danse = ['Sur le pont d’Avignon,', 'L’on y danse, l’on y danse,', 'Sur le pont d’Avignon,', 'L’on y danse tous en rond.']
const choux = 'Eb4 G4:0.5 | Bb4 Eb5:0.5 Bb4 G4:0.5 | Eb4:1.5'
const furet = 'E4:0.5 A4:0.5 B4:0.5 | C#5 B4:0.5 B4:0.5 | F#4'
const boisJoli = 'A4:0.5 G#4:0.5 | F#4:0.5 E4:0.5 F#4:0.5 G#4:0.5 | A4'
const boisCourt = boisJoli + ':0.5'
const coucou = 'F5:0.5 C5:0.5 C5:0.5 C5:0.5 | F5:0.5 C5:0.5 C5:0.5 C5:0.5'
const file = 'E4:0.5 E4:0.5 A4 B4 C#5'
const bonhomme = 'G4:0.75 F#4:0.25 E4:0.5 F#4:0.5 | G4 D4'
const poupee = ['D4:0.75 Eb4:0.25 | F4:0.5 F4:0.5 G4:0.5 G4:0.5 | F4', 'Bb4:0.75 C5:0.25 | D5:0.5 C5:0.5 Bb4:0.5 A4:0.5 | Bb4']
const village = 'G4 B4 D4 G4:0.75 B4:0.25'
const chat = 'D5:0.75 D5:0.25 C5:0.75 B4:0.25 | C5:0.75 B4:0.25 C5:0.75 A4:0.25 | B4 G#4 A4'
const gants = 'C5 C5:0.5 D5:0.5 C5:0.5 Bb4:0.5 A4:0.5 G4:0.5 A4:0.5 A4:0.5 A4 G4:0.5 F4:0.5 G4'
const giro = 'C5 C5:0.5 D5:0.5 C5:0.5 Bb4:0.5 Bb4:0.5 G4:0.5 A4:0.5 Bb4:0.5 C5'
const bateaux = 'F4:0.5 F4:0.5 Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5'
const boisDebut = 'F4:0.5 A4:0.5 Bb4:0.5 | C5 D5'
const boisFin = 'C5:0.5 Bb4:0.5 A4:0.5 C5:0.5 | Bb4 A4:0.5 G4:0.5 | F4:0.5'
const rondes: SongScore[] = [
  {
    // p. 14. Leave time for the children to mime each greeting.
    id: 'comptineAvignon', title: 'Sur le pont d’Avignon', emoji: '🌉', key: 'G', bpm: 106, meter: 2, pickup: 1,
    meterChanges: [[25.5, 2]],
    melody: [
      ...pont,
      'G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 A4 G4',
      'G4:0.5 G4:0.5 G4:0.5 G4:0.5 A4 G4',
      ...pont,
    ],
    chords: 'G:2 D:2 G:2 D:2 | G:2 D:2 G:2 D7 G | G:2.5 D G:3 D G | G:2 D:2 G:2 D:2 | G:2 D:2 G:2 D7 G',
    verses: ['Les beaux messieurs font comme ça,', 'Les belles dames font comme ça,', 'Les musiciens font comme ça,']
      .map(line => [...danse, line, 'Et puis encore comme ça.', ...danse]),
  },
  {
    // p. 6
    id: 'comptineLune', title: 'Au clair de la lune', emoji: '🌙', key: 'G', bpm: 115, meter: 4,
    melody: [...pierrot, ...pierrot, 'A4 A4 A4 A4 | E4:2 E4:2', 'A4 G4 F#4 E4 | D4:3 -', ...pierrot],
    chords: [pierrotChords, pierrotChords, 'Am:4 Am:2 A7:2 A7:4 D:4', pierrotChords].join(' '),
    verses: [
      ['Au clair de la lune,', 'Mon ami Pierrot,', 'Prête-moi ta plume', 'Pour écrire un mot.',
        'Ma chandelle est morte,', 'Je n’ai plus de feu.', 'Ouvre-moi ta porte', 'Pour l’amour de Dieu.'],
      ['Au clair de la lune,', 'Pierrot répondit :', '« Je n’ai pas de plume,', 'Je suis dans mon lit.',
        'Va chez la voisine,', 'Je crois qu’elle y est,', 'Car dans sa cuisine', 'On bat le briquet. »'],
    ],
  },
  {
    // p. 44
    id: 'comptineChoux', title: 'Savez-vous planter les choux ?', emoji: '🥬', key: 'Eb', bpm: 126, meter: 6, pickup: 1.5,
    melody: [choux, 'D4 Eb4:0.5 | F4 F4:0.5 Eb4 F4:0.5 | G4 Eb4:0.5', choux, 'D4 Eb4:0.5 | F4 Ab4:0.5 G4 F4:0.5 | Eb4:1.5'],
    chords: 'Eb:6 Bb7:4.5 Eb:7.5 Bb7:3 Eb Bb7:0.5 Eb:1.5',
    verses: ['Savez-vous planter les choux ?', ...['pied', 'nez', 'coude', 'genou'].map(part => 'On les plante avec le ' + part + ','),
      'On les plante avec la main,'].map(line => [line, 'À la mode, à la mode,', line, 'À la mode de chez nous.']),
  },
  {
    // p. 38
    id: 'comptineDodo', title: 'Fais dodo, Colas mon p’tit frère', emoji: '🛏️', key: 'G', bpm: 86, meter: 6, pickup: 1.5,
    melody: [
      'B4 A4:0.5 | G4 G4:0.5 A4:0.5 G4:0.5 A4:0.5 | B4 G4:0.5',
      'B4 A4:0.5 | G4 G4:0.5 A4:0.5 B4:0.5 A4:0.5 | G4',
      'B4:0.5 B4:0.5 C5:0.5 D5:0.5 | A4 B4:0.5 B4:0.5 C5:0.5 D5:0.5 | A4',
      'B4:0.5 B4:0.5 C5:0.5 D5:0.5 | A4:0.5 B4:0.5 C5:0.5 B4:0.5 C5:0.5 D5:0.5 | A4:1.5',
      'B4 A4:0.5 | G4 G4:0.5 A4:0.5 G4:0.5 A4:0.5 | B4 G4:0.5',
      'B4 A4:0.5 | G4 G4:0.5 A4:0.5 B4:0.5 A4:0.5 | G4:1.5',
    ],
    chords: 'G:3 D:1.5 G:4.5 D:1.5 G:3 D:1.5 G:1.5 D:1.5 G:1.5 D:1.5 G:1.5 D:1.5 G:3 D:1.5 G:4.5 D7:1.5 G:1.5',
    verses: [
      ['Fais dodo, Colas mon p’tit frère,', 'Fais dodo, t’auras du lolo.',
        'Maman est en haut, qui fait du gâteau,', 'Papa est en bas, qui fait du chocolat.',
        'Fais dodo, Colas mon p’tit frère,', 'Fais dodo, t’auras du lolo.'],
    ],
  },
  {
    // p. 17
    id: 'comptineFuret', title: 'Il court, il court, le furet', emoji: '🐾', key: 'A', bpm: 117, meter: 2, pickup: 1.5,
    melody: [
      furet, boisCourt, furet, boisJoli,
      boisJoli, boisJoli, boisJoli, boisCourt, furet, boisCourt, furet, boisCourt,
    ],
    chords: 'A:2.5 E7:5 A:3 E7:5 A:2 E7:2 A:2 E7:2 A:2 E7:2 A:2 E7:2 A:3 E7:5 A:3 E7:5 A:0.5',
    verses: [[
      'Il court, il court, le furet,', 'Le furet du bois, mesdames,', 'Il court, il court, le furet,', 'Le furet du bois joli.',
      'Il a passé par ici,', 'Le furet du bois, mesdames,', 'Il repassera par là,', 'Le furet du bois joli.',
      'Il court, il court, le furet,', 'Le furet du bois, mesdames,', 'Il court, il court, le furet,', 'Le furet du bois joli.',
    ]],
  },
  {
    // p. 25
    id: 'comptineBois', title: 'Nous n’irons plus au bois', emoji: '🌳', key: 'F', bpm: 102, meter: 2, pickup: 1.5,
    melody: [
      boisDebut, boisFin, boisDebut, 'C5:0.5 Bb4:0.5 A4:0.5 C5:0.5 | Bb4 A4:0.5 G4:0.5 | F4:1.5 -:0.5',
      'F4:0.75 F4:0.25 F4:0.5 G4:0.5 | F4 C4', 'F4:0.75 F4:0.25 F4:0.5 G4:0.5 | F4 C4',
      'C5 A4 | C5 A4', 'Bb4:0.5 C5:0.5 Bb4:0.5 G4:0.5 | F4:0.5 E4:0.5 F4',
    ],
    chords: 'F:2.5 Bb F:2 C7:2 F:3 Bb F:2 C7:2 F:4 F C F:3 C C7 F C7 F Gm C7 F:2',
    verses: [
      ['Nous n’irons plus au bois,', 'Les lauriers sont coupés,', 'La belle que voilà', 'La laisserons-nous danser ?'],
      ['Les lauriers sont coupés,', 'La laisserons-nous danser ?', 'Mais les lauriers du bois', 'Vont repousser bientôt.'],
    ].map(lines => [...lines, 'Entrez dans la danse,', 'Voyez comme on danse,', 'Sautez, dansez,', 'Embrassez qui vous voudrez.']),
  },

  {
    // p. 30. Keep the question and answer together, without the piano interlude.
    id: 'comptineBateaux', title: 'Papa, les p’tits bateaux', emoji: '⛵', key: 'Bb', meter: 2, bpm: 102, pickup: 0.5,
    melody: [
      bateaux, 'D4:0.5 F4:0.5 Bb4:0.5 A4:0.5 F4:0.5 G4:0.5 A4:0.5 Bb4:1.5',
      bateaux, 'D4:0.25 D4:0.25 F4:0.5 Bb4:0.5 A4:0.5 F4:0.5 G4:0.5 A4:0.5 Bb4:1.5',
    ],
    chords: 'F7:2.5 Bb:2 F7:2 Bb:1.5 | F7:2.5 Bb:2 F7:2 Bb:1.5',
    verses: [
      ['Papa, les p’tits bateaux', 'Qui vont sur l’eau, ont-ils des jambes ?', 'Mais oui, petit bêta,', 'S’ils n’en avaient pas, ils ne marcheraient pas !'],
      ['Papa, les p’tits bateaux', 'Qui vont sur l’eau, ont-ils des ailes ?', 'Mais oui, mon petit gars,', 'Regarde les voiles, elles sont si belles !'],
    ],
  },
  {
    // p. 45. Let the cat come home in this version.
    id: 'comptineMichel', title: 'La mère Michel', emoji: '🐈', key: 'Am', meter: 2, bpm: 100,
    melody: [
      'A4:0.75 A4:0.25 A4:0.75 A4:0.25 | G#4:0.75 F#4:0.25 G#4:0.75 E4:0.25 | A4 B4 C5:2',
      chat + ':1.75',
      'A4:0.25 | D5:0.75 D5:0.25 D5:0.75 D5:0.25 | D5:1.75 D5:0.25 | E5:0.75 E5:0.25 D5:0.75 C5:0.25 | B4:1.75',
      'B4:0.25 | ' + chat + ':2',
    ],
    chords: 'Am:2 E7:2 Am:2 C:2 | G7:2 C:2 E7:2 Am:2 | Dm:2 G:2 C D7 G:2 | E7:2 Am:2 Dm E7 Am:2',
    verses: [
      ['C’est la mère Michel qui a perdu son chat,', 'Qui crie à la fenêtre à qui le lui rendra.',
        'Et le compère Lustucru qui lui répond :', '« Allez, la mère Michel, votre chat n’est pas perdu. »'],
      ['C’est la mère Michel qui lui a demandé :', '« Mon chat n’est pas perdu, vous l’avez donc trouvé ? »',
        'Et le compère Lustucru qui lui répond :', '« Écoutez, mère Michel, votre chat fait ronron ! »'],
    ],
  },
  {
    // p. 16
    id: 'comptineQueue', title: 'À la queue leu leu', emoji: '🐺', key: 'A', meter: 2, bpm: 139, pickup: 1,
    melody: [file, 'B4:0.5 A4:0.5 B4 B4:0.5 C#5:0.5 B4', file, 'B4:0.5 A4:0.5 B4 E5 A4'],
    chords: 'A:2 E A E:4 A:2 E A E:3 A',
    verses: [
      ['À la queue leu leu !', 'À la queue, à la queue,', 'À la queue leu leu !', 'À la queue, ouin, ouin !'],
      ['À la queue leu leu !', 'Pas à pas, pas à pas,', 'À la queue leu leu !', 'Suis les petits pas !'],
    ],
  },
  {
    // p. 36. Use the cuckoo call for the echo.
    id: 'comptineCoucou', title: 'Coucou', emoji: '🐦', key: 'F', meter: 2, bpm: 108, pickup: 1,
    melody: [
      'A4:0.5 Bb4:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5',
      'A4:0.5 A4:0.5 Bb4:0.5 C5 D5 C5:0.5', 'A4:0.5 A4:0.5 Bb4:0.5 C5 D5 C5:0.5',
      'C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5', coucou,
      'A4:0.5 A4:0.5 Bb4:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5', coucou,
      'A4:0.5 A4:0.5 Bb4:0.5 A4 G4:0.25 G4:0.25 G4:0.25 G4:0.25 F4:0.5',
      'A4:0.5 A4:0.5 Bb4:0.5 A4 G4 F4',
    ],
    chords: 'F:5 Bb F:3 Bb F:3 C7:2 F C7 F C7 F:2 C7:2 F C7 F C7 F:3 C7 F:3 C7 F',
    verses: [[
      'En passant dans un p’tit bois', 'Où le coucou chantait,', 'Où le coucou chantait,',
      'Dans son joli chant il disait :', 'Coucou, coucou, coucou, coucou !',
      'Et moi, tout bas, je répondais :', 'Coucou, coucou, coucou, coucou !',
      'Et moi de courir, courir,', 'Et moi de courir !',
    ]],
  },
  {
    // p. 34
    id: 'comptineChateau', title: 'Ah ! mon beau château', emoji: '🏰', key: 'A', meter: 2, bpm: 115, pickup: 1,
    melody: [
      'E4:0.5 E4:0.5 A4 C#5 E5', 'D5:0.5 C#5:0.5 D5:0.5 B4:0.5 A4:0.5 G#4:0.5 A4:0.5 A4:0.5',
      'E4:0.5 E4:0.5 A4 C#5 E5', 'D5:0.5 C#5:0.5 D5:0.5 B4:0.5 A4:0.5 G#4:0.5 A4',
      'C#5:0.5 C#5:0.5 A4 C#5 B4', 'A4:0.5 G#4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G#4:0.5 A4:0.5 A4:0.5',
      'C#5:0.5 C#5:0.5 A4 C#5 B4', 'A4:0.5 G#4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G#4:0.5 A4',
    ],
    chords: 'A:4 D E7:2 A | A:4 D E7:2 A | A:3 E7:4 A | A:3 E7:4 A',
    verses: [
      ['Ah ! mon beau château,', 'Le nôtre est plus beau,'],
      ['J’ai un grand donjon,', 'Nous avons un pont,'],
    ].map(([a, b]) => [a!, 'Ma tant’ tirelirelire,', a!, 'Ma tant’ tirelirelo !', b!, 'Ma tant’ tirelirelire,', b!, 'Ma tant’ tirelirelo !']),
  },
  {
    // p. 40
    id: 'comptineAventure', title: 'La bonne aventure', emoji: '🍯', key: 'Bb', meter: 2, bpm: 101, pickup: 1,
    melody: [
      ...poupee, ...poupee,
      'Eb5:0.5 D5:0.5 C5:0.5 D5:0.5 Eb5:0.5 D5:0.5 C5',
      'Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 A4:0.5 G4:0.5 F4', ...poupee,
    ],
    chords: 'Bb:5 F7:2 Bb | Bb:5 F7:2 Bb | Cm:2 F7:2 Cm:2 F7:2 | Bb:5 F7:2 Bb',
    verses: [
      ['Je suis un petit poupon', 'De belle figure,', 'Qui aime bien les bonbons', 'Et les confitures.',
        'Si vous voulez m’en donner,', 'Je saurai bien les manger.', 'La bonne aventure, ô gué !', 'La bonne aventure !'],
      ['Je suis un petit garçon', 'Qui fait la cuisine,', 'Je prépare des chaussons', 'Avec ma cousine.',
        'Des pommes et des abricots,', 'Je vous garde un beau morceau.', 'La bonne aventure, ô gué !', 'La bonne aventure !'],
    ],
  },
  {
    // p. 28
    id: 'comptineGirofle', title: 'Giroflé, Girofla', emoji: '🌸', key: 'F', meter: 2, bpm: 102, pickup: 1,
    melody: [gants, giro + ' B4 C5', gants, giro + ' E4 F4'],
    chords: 'F:3 C7 F:2 C7:2 | F:3 C7 F:2 G7 C | F:3 C7 F:2 C7:2 | F:3 C7 F:2 C7 F',
    verses: [
      ['Que t’as de belles fleurs, Giroflé, Girofla,', 'Que t’as de belles fleurs, l’amour m’y prendra !',
        'Elles sont belles et gentilles, Giroflé, Girofla,', 'Elles sont belles et gentilles, l’amour m’y prendra !'],
      ['De quelle couleur sont-elles, Giroflé, Girofla,', 'De quelle couleur sont-elles, l’amour m’y prendra ?',
        'Elles sont roses et blanches, Giroflé, Girofla,', 'Elles sont roses et blanches, l’amour m’y prendra !'],
    ],
  },
  {
    // p. 20
    id: 'comptineMoutons', title: 'Ramène tes moutons', emoji: '🐑', key: 'G', meter: 2, bpm: 106, pickup: 1,
    melody: [
      'D4:0.5 D4:0.5 G4:0.5 G4:0.5 A4:0.5 A4:0.5 B4', 'A4:0.5 A4:0.5 G4:0.5 B4:0.5 A4:0.5 A4:0.5 G4',
      'D5:0.5 D5:0.5 A4:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5 A4:0.5', 'D5:0.5 D5:0.5 A4:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5 A4:0.5',
      'D4:0.5 D4:0.5 G4:0.5 G4:0.5 A4:0.5 A4:0.5 B4', 'A4:0.5 A4:0.5 G4:0.5 B4:0.5 A4:0.5 A4:0.5 G4',
    ],
    chords: 'G:2 D G D G D7 G | D:2 D7:2 D:2 D7:2 | G:2 D G D G D7 G',
    verses: [
      ['La plus aimable à mon gré,', 'Je vais la présenter,', 'Nous lui ferons passer barrière,', 'Ramène tes moutons, bergère,',
        'Ramène, ramène, ramène donc', 'Tes moutons à la maison.'],
      ['Le plus petit du troupeau,', 'C’est le petit agneau,', 'Nous lui ferons passer barrière,', 'Ramène tes moutons, bergère,',
        'Ramène, ramène, ramène donc', 'Tes moutons à la maison.'],
    ],
  },
  {
    // p. 24. The interlude is a little drumroll.
    id: 'comptineCasquette', title: 'As-tu vu la casquette ?', emoji: '🧢', key: 'G', meter: 2, bpm: 122,
    melody: [
      village, 'D5:0.5 D5:0.5 B4:0.5 G4:0.5 D5:2',
      village, 'D5:0.5 D5:0.5 D4:0.5 D4:0.5 G4 -',
      'D4:0.5 D4:0.25 D4:0.25 D4:0.5 D4:0.5 G4:0.25 D4:0.25 G4:0.25 B4:0.25 D5',
      'D4:0.5 D4:0.25 D4:0.25 D4:0.5 D4:0.5 B4 G4',
    ],
    chords: 'G:6 D:2 G:4 D:2 G:2 | D:2 G:2 D:2 G:2',
    verses: [
      ['As-tu vu la casquette,', 'La casquette, la casquette,', 'As-tu vu la casquette', 'Du père Bugeaud ?', 'Ta rata ta ta, ta rata ta ta !', 'Ta rata ta ta, ta ta !'],
      ['Elle est faite, la casquette,', 'La casquette, la casquette,', 'Elle est faite, la casquette,', 'De poil de chameau !', 'Ta rata ta ta, ta rata ta ta !', 'Ta rata ta ta, ta ta !'],
    ],
  },
  {
    // p. 10
    id: 'comptineBonhomme', title: 'Bonhomme, bonhomme', emoji: '🎻', key: 'Em', meter: 2, bpm: 113, pickup: 0.5,
    melody: [
      'D4:0.5 B4 B4:0.5 A4:0.5 B4:0.5 A4:0.5 G4',
      'A4:0.75 G#4:0.25 A4:0.5 B4:0.5 G4:0.5 F#4:0.5 E4',
      'E4:0.5 B4:0.5 G4 A4 B4', 'C5:0.75 B4:0.25 A4:0.5 B4:0.5 G4:0.5 F#4:0.5 E4',
      bonhomme, bonhomme, 'G4 A4 B4:2', 'C5:0.75 B4:0.25 A4:0.5 B4:0.5 G4:0.5 F#4:0.5 E4:0.5',
    ],
    chords: 'Em:2.5 D G | Am:2 B7 Em | Em:2 Am B7 | Am:2 B7 Em | G D7 G D G D7 G D | G Am B7:2 Am:2 B7 Em:0.5',
    verses: [
      ['Bonhomme, bonhomme,', 'Que savez-vous faire ?', 'Savez-vous jouer', 'De la mist’en l’air ?', 'L’aire, l’aire, l’aire,', 'De la mist’en l’air !', 'Ah ! Ah ! Ah !', 'Que savez-vous faire ?'],
      ['Bonhomme, bonhomme,', 'Que savez-vous faire ?', 'Savez-vous jouer', 'Du joli violon ?', 'Lon, lon, lon, lon, lon,', 'Du joli violon !', 'Ah ! Ah ! Ah !', 'Que savez-vous faire ?'],
    ],
  },
]

// J.-B. Weckerlin, Chansons de France pour les petits Français (Paris, Plon,
// 1886). Vocal lines checked against the MusicXML with the historical edition.
// https://www.gutenberg.org/ebooks/48878
// https://fr.wikisource.org/wiki/Chansons_de_France_pour_les_petits_Fran%C3%A7ais
// Sustain ties as printed. In La pêche aux moules, the first three
// notes of each triplet share a single beat on Music Box's sixteenth-beat grid.
const chansons: SongScore[] = [
  {
    // No. 4
    id: 'comptineCoquelicot', title: 'Gentil coquelicot', emoji: '🌺', key: 'F', meter: 3, bpm: 102, pickup: 1.5,
    meterChanges: [[19.5, 2]],
    melody: [
      'A4:0.5 A4:0.5 G4:0.5 F4 A4 C5:0.5 C5:0.5 G4:1.5',
      'A4:0.5 A4:0.5 G4:0.5 F4 A4 C5:0.5 C5:0.5 G4 -:0.5',
      'G4:0.5 A4:0.5 Bb4:0.5 C5 C5 Bb4:0.5 A4:0.5 G4:3',
      'G4:0.75 F4:0.25 G4:0.5 A4:0.5 F4:0.5 F4:0.5 F4:0.5 F4:0.5',
      'G4:0.75 F4:0.25 G4:0.5 A4:0.5 F4:0.5 F4:0.5 F4',
    ],
    chords: 'F:4.5 C7:1.5 F:4.5 C7:3 F:2 C7:4 | C7:2 F:2 C7:2 F:2',
    verses: [
      [
        'J’ai descendu dans mon jardin,', 'J’ai descendu dans mon jardin,',
        'Pour y cueillir du romarin.', 'Gentil coquelicot, mesdames,',
        'Gentil coquelicot nouveau.',
      ],
      [
        'Pour y cueillir du romarin,', 'Pour y cueillir du romarin,',
        'J’n’en avais pas cueilli trois brins.', 'Gentil coquelicot, mesdames,',
        'Gentil coquelicot nouveau.',
      ],
      [
        'J’n’en avais pas cueilli trois brins,', 'J’n’en avais pas cueilli trois brins,',
        'Qu’un rossignol vint sur ma main.', 'Gentil coquelicot, mesdames,',
        'Gentil coquelicot nouveau.',
      ],
      [
        'Qu’un rossignol vint sur ma main,', 'Qu’un rossignol vint sur ma main,',
        'Il me dit trois mots en latin.', 'Gentil coquelicot, mesdames,',
        'Gentil coquelicot nouveau.',
      ],
    ],
  },
  {
    // No. 10
    id: 'comptineDagobert', title: 'Le bon roi Dagobert', emoji: '👑', key: 'G', meter: 6, bpm: 119, pickup: 0.5,
    melody: [
      'B4:0.5 B4 A4:0.5 A4 G4:0.5 G4:1.5',
      'A4:1.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 A4:0.5 A4:2.5',
      'B4:0.5 B4 A4:0.5 A4 G4:0.5 G4:1.5',
      'A4:1.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 A4:0.5 G4:2',
      'G4:0.5 A4:0.5 B4 B4:0.5 B4:0.5 C5:0.5 D5:0.5',
      'A4 A4:0.5 A4:0.5 G4:0.5 A4:0.5 B4 B4:0.5',
      'B4:0.5 C5:0.5 D5:0.5 A4 A4:0.5 A4',
      'B4:0.5 B4 A4:0.5 A4 G4:0.5 G4:1.5',
      'A4:1.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 A4:0.5 G4:2.5',
    ],
    chords: 'G:2 D:1.5 G:1.5 D:1.5 G:1.5 D:4 | G:2 D:1.5 G:1.5 D:1.5 G:1.5 D7:1.5 G:3 | G:1.5 D:3 G:3 D:4 | G:2 D:1.5 G:1.5 D:1.5 G:1.5 D7:1.5 G:2.5',
    verses: [
      [
        'C’est le roi Dagobert', 'Qui met sa culotte à l’envers.',
        'C’est le roi Dagobert', 'Qui met sa culotte à l’envers.',
        'Le grand saint Éloi lui dit :', '« Ô mon roi, votre Majesté',
        'Est bien mal culottée ! »', '« Eh bien, lui dit le roi,',
        'Je vais la remettre à l’endroit. »',
      ],
      [
        'C’est le roi Dagobert', 'Qui met son chapeau de travers.',
        'C’est le roi Dagobert', 'Qui met son chapeau de travers.',
        'Le grand saint Éloi lui dit :', '« Ô mon roi, votre Majesté',
        'Est bien mal coiffée ! »', '« Eh bien, lui dit le roi,',
        'Je vais le remettre à l’endroit. »',
      ],
    ],
  },
  {
    // No. 9
    id: 'comptineBergere', title: 'Il était une bergère', emoji: '🐏', key: 'A', meter: 6, bpm: 126, pickup: 0.5,
    melody: [
      'E4:0.5 A4 B4:0.5 C#5 B4:0.5 A4:1.5 A4',
      'E4:0.5 F#4 F#4:0.5 E4:0.5 E4:0.5 E4:0.5 F#4 F#4:0.5 E4',
      'E4:0.5 A4 B4:0.5 C#5 B4:0.5 A4:1.5 A4',
      'E5:0.5 C#5 A4:0.5 B4 E4:0.5 A4 A4:0.5',
      'A4 E5:0.5 C#5 A4:0.5 B4 E4:0.5 A4:2 -:0.5',
    ],
    chords: 'A:6.5 D:1.5 A:1.5 D:1.5 E:1.5 A:6 | A:1.5 E:1.5 A:3 A:1.5 E7:1.5 A:2.5',
    verses: [
      [
        'Il était une bergère,', 'Et ron et ron, petit patapon,',
        'Il était une bergère,', 'Qui gardait ses moutons, ron ron,',
        'Qui gardait ses moutons.',
      ],
      [
        'Elle fit un fromage,', 'Et ron et ron, petit patapon,',
        'Elle fit un fromage,', 'Du lait de ses moutons, ron ron,',
        'Du lait de ses moutons.',
      ],
      [
        'Son chat qui la regarde,', 'Et ron et ron, petit patapon,',
        'Son chat qui la regarde,', 'D’un petit air fripon, ron ron,',
        'D’un petit air fripon.',
      ],
      [
        'Elle lui donne une tasse,', 'Et ron et ron, petit patapon,',
        'Elle lui donne une tasse,', 'De lait pour son goûter, ron ron,',
        'De lait pour son goûter.',
      ],
    ],
  },
  {
    // No. 11
    id: 'comptineRousselle', title: 'Cadet Rousselle', emoji: '🏡', key: 'Bb', meter: 6, bpm: 134, pickup: 1.5,
    melody: [
      'F4:0.5 G4:0.5 A4:0.5 Bb4 Bb4:0.5 Bb4 D5:0.5 Bb4:1.5',
      'C5:0.5 C5:0.5 C5:0.5 C5 Bb4:0.5 A4 G4:0.5 F4:1.5',
      'F4:0.5 G4:0.5 A4:0.5 Bb4 Bb4:0.5 Bb4 D5:0.5 Bb4:1.5',
      'C5:0.5 C5:0.5 C5:0.5 C5 Bb4:0.5 A4 G4:0.5 F4 -:0.5',
      'C5:0.5 C5:0.5 C5:0.5 C5 D5:0.5 Eb5 D5:0.5 D5 C5:0.5',
      'C5:0.5 C5:0.5 C5:0.5 C5 D5:0.5 Eb5 D5:0.5 D5 C5:0.5',
      'Bb4:1.5 Bb4:1.5 Bb4:0.5 A4:0.5 G4:0.5 F4:1.5',
      'Bb4:0.5 A4:0.5 Bb4:0.5 C5 C5:0.5 Bb4 A4:0.5 Bb4 -:0.5',
    ],
    chords: 'F7:1.5 Bb:4.5 F:6 Bb:6 F:6 Cm:3 F7:3 Cm:3 F7:3 Bb:3 F:3 Bb:3 F7:1.5 Bb:1.5',
    verses: [
      [
        'Cadet Rousselle a trois maisons,', 'Cadet Rousselle a trois maisons,',
        'Qui n’ont ni poutres ni chevrons,', 'Qui n’ont ni poutres ni chevrons,',
        'C’est pour loger les hirondelles.', 'Que direz-vous d’Cadet Rousselle ?',
        'Ah ! Ah ! Ah ! Mais vraiment,', 'Cadet Rousselle est bon enfant !',
      ],
      [
        'Cadet Rousselle a trois chapeaux,', 'Cadet Rousselle a trois chapeaux,',
        'Un petit, deux grands, tous très beaux,', 'Un petit, deux grands, tous très beaux,',
        'C’est pour coiffer les tourterelles.', 'Que direz-vous d’Cadet Rousselle ?',
        'Ah ! Ah ! Ah ! Mais vraiment,', 'Cadet Rousselle est bon enfant !',
      ],
      [
        'Cadet Rousselle a trois beaux chats,', 'Cadet Rousselle a trois beaux chats,',
        'Qui jamais n’attrapent de rats,', 'Qui jamais n’attrapent de rats,',
        'Ils ont chacun une gamelle.', 'Que direz-vous d’Cadet Rousselle ?',
        'Ah ! Ah ! Ah ! Mais vraiment,', 'Cadet Rousselle est bon enfant !',
      ],
    ],
  },
  {
    // No. 15
    id: 'comptineTartine', title: 'Dame Tartine', emoji: '🍰', key: 'F', meter: 6, bpm: 129, pickup: 1.5,
    melody: [
      'F4 A4:0.5 C5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 A4 A4:0.5',
      'F4 A4:0.5 C5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 A4 -:0.5',
      'F4 A4:0.5 C5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 A4 A4:0.5',
      'F4 A4:0.5 C5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 A4 A4:0.5',
      'A4:0.5 Bb4:0.5 G4:0.5 A4 A4:0.5',
      'A4:0.5 Bb4:0.5 G4:0.5 A4 A4:0.5',
      'A4:0.5 Bb4:0.5 G4:0.5 C5 F4:0.5',
      'G4:0.5 F4:0.5 E4:0.5 F4 -:0.5',
    ],
    chords: 'F:3 C7:1.5 F:4.5 C7:1.5 F:4.5 C7:1.5 F:4.5 C7:1.5 F:4.5 C7:1.5 F:1.5 C7:1.5 F:1.5 C7:1.5 F:1.5',
    verses: [
      [
        'Il était une dame Tartine,', 'Dans un beau palais de beurre frais.',
        'Les murailles étaient de farine,', 'Le parquet était de croquets,',
        'Sa chambre à coucher', 'Était d’échaudés,',
        'Son lit de biscuit,', 'C’est fort bon la nuit !',
      ],
      [
        'Elle avait une belle servante', 'Qui s’appelait Mademoiselle Brioche.',
        'Elle était de pâte fondante,', 'Et du sucre au fond de ses poches.',
        'Son petit chapeau', 'Était de gâteau,',
        'Son joli jupon', 'Était de bonbons !',
      ],
    ],
  },
  {
    // No. 2
    id: 'comptineMoules', title: 'À la pêche aux moules', emoji: '🐚', key: 'G', meter: 2, bpm: 93, pickup: 0.5,
    melody: [
      'G4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G4:0.5 A4 A4',
      'A4:0.375 B4:0.25 C5:0.375 A4:0.5 B4:0.5 G4:0.5 F#4:0.5 G4:0.5',
      'G4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G4:0.5 A4 A4',
      'A4:0.375 B4:0.25 C5:0.375 A4:0.5 B4:0.5 G4 -:0.5',
      'B4:0.5 B4 B4:0.5 A4:0.25 B4:0.25 D5 C5',
      'A4:0.375 B4:0.25 C5:0.375 A4:0.5 B4:0.5 G4:0.5 F#4:0.5 G4:0.5',
      'B4:0.5 B4 B4:0.5 A4:0.25 B4:0.25 D5 C5',
      'A4:0.375 B4:0.25 C5:0.375 A4:0.5 B4:0.5 G4:1.5 -:0.5',
    ],
    chords: 'G:0.5 D:2 D:2 D7:2 G:2 | D:2 D:2 D7:2 G:2 | G:3 C D7:2 G:2 | G:3 C D7:2 G:2',
    verses: [
      [
        'À la pêche aux moules,', 'Je ne veux plus aller, maman,',
        'À la pêche aux moules,', 'Je ne veux plus aller.',
        'Les garçons de Marennes', 'Me prendraient mon panier, maman,',
        'Les garçons de Marennes', 'Me prendraient mon panier.',
      ],
      [
        'À la pêche aux moules,', 'Je veux bien retourner, maman,',
        'À la pêche aux moules,', 'Je veux bien retourner.',
        'Les garçons de Marennes', 'M’ont rendu mon panier, maman,',
        'Les garçons de Marennes', 'M’ont rendu mon panier.',
      ],
    ],
  },
  {
    // No. 3
    id: 'comptineMarie', title: 'Trempe ton pain, Marie', emoji: '🥖', key: 'G', meter: 6, bpm: 119,
    melody: [
      'B4 G4:0.5 G4:0.5 F#4:0.5 G4:0.5 B4 G4:0.5 G4:0.5 F#4:0.5 G4:0.5',
      'A4 A4:0.5 D5:0.5 D5:0.5 D5:0.5 B4:1.5 G4 -:0.5',
      'B4 G4:0.5 G4:0.5 F#4:0.5 G4:0.5 B4 G4:0.5 G4:0.5 F#4:0.5 G4:0.5',
      'A4 A4:0.5 D4:0.5 E4:0.5 F#4:0.5 G4 -:0.5 - -:0.5',
      'A4 A4:0.5 D5 D5:0.5 B4:1.5 G4 -:0.5',
      'A4 A4:0.5 D5 D5:0.5 B4:1.5 G4 -:0.5',
      'E5 C5:0.5 C5:0.5 B4:0.5 C5:0.5',
      'D5 B4:0.5 B4:0.5 A4:0.5',
      'B4:0.5 C5 A4:0.5 G4 F#4:0.5 G4:2.5 -:0.5',
    ],
    chords: 'G:6 D7:3 G:3 | G:6 D7:3 G:3 | D7:3 G:3 D7:3 G:3 | C:3 G:3 D7:3 G:3',
    verses: [
      [
        'Tremp’ ton pain, Marie, tremp’ ton pain, Marie,', 'Tremp’ ton pain dans la sauce.',
        'Tremp’ ton pain, Marie, tremp’ ton pain, Marie,', 'Tremp’ ton pain dans le lait.',
        'Nous irons dimanche', 'À la maison blanche,',
        'Toi en nankin,', 'Moi en bazin,',
        'Tous deux en escarpins.',
      ],
    ],
  },
  {
    // No. 13
    id: 'comptineRats', title: 'Le Rat de ville et le Rat des champs', emoji: '🐭', key: 'G', meter: 2, bpm: 106, pickup: 1,
    melody: [
      'G4:0.5 D5:0.5 B4:0.5 A4:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5',
      'G4:0.5 D5:0.5 B4:0.5 G4:0.5 A4:0.5 D4:0.5 G4',
      'G4:0.5 D5:0.5 B4:0.5 A4:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5',
      'G4:0.5 D5:0.5 B4:0.5 G4:0.5 A4:0.5 D4:0.5 G4:1.5',
      'A4:0.5 B4:0.5 A4:0.5 G4:0.5 A4:0.5 B4:0.5 A4',
      'B4:0.5 A4:0.5 G4:0.5 A4:0.5 B4:0.5 C#5:0.5 D5:2',
      'G4:0.5 D5:0.5 B4:0.5 A4:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5',
      'G4:0.5 D5:0.5 B4:0.5 G4:0.5 A4:0.5 D4:0.5 G4:1.5',
    ],
    chords: 'G:3 D7 G:2 D7 G | G:3 D7 G:2 D7 G:1.5 | D:4 A7:3 D:2 G:3 D7 G:2 D7 G:1.5',
    verses: [
      [
        'Autrefois le rat de ville', 'Invita le rat des champs,',
        'D’une façon fort civile,', 'À des reliefs d’ortolans.',
        'Sur un tapis de Turquie,', 'Le couvert se trouva mis.',
        'Je laisse à penser la vie', 'Que firent ces deux amis.',
      ],
      [
        'Le régal fut fort honnête,', 'Rien ne manquait au festin,',
        'Mais quelqu’un troubla la fête', 'Pendant qu’ils étaient en train.',
        'À la porte de la salle,', 'Ils entendirent du bruit.',
        'Le rat de ville détale,', 'Son camarade le suit.',
      ],
    ],
  },
  {
    // No. 21
    id: 'comptineBarque', title: 'Il était une barque', emoji: '🚣', key: 'G', meter: 6, bpm: 125, pickup: 0.5,
    melody: [
      'G4:0.5 A4 A4:0.5 C5 B4:0.5 G4:1.5 F#4',
      'G4:0.5 A4 A4:0.5 C5 B4:0.5 G4:2 -:0.5',
      'G4:0.5 A4 A4:0.5 C5 B4:0.5 G4:1.5 F#4',
      'G4:0.5 A4 A4:0.5 C5 B4:0.5 G4 -:0.5',
      'D4:0.5 E4:0.5 F#4:0.5 G4:1.5 A4:1.5 E4:0.5 A4:0.5 A4:0.5 G4 F#4:0.5 E4:1.5 D4:1.5 - -:0.5',
      'D4:0.5 E4:0.5 F#4:0.5 G4:1.5 A4:1.5 E4:0.5 A4:0.5 A4:0.5 G4 F#4:0.5 G4:2.5',
    ],
    chords: 'G:0.5 Am:3 G:1.5 D:1.5 Am:3 G:3 | Am:3 G:1.5 D:1.5 Am:3 G:1.5 | D:1.5 G:1.5 D:1.5 Am:1.5 D7:1.5 Em:1.5 D:4.5 G:1.5 D:1.5 Am:1.5 D7:1.5 G:2.5',
    verses: [
      [
        'Il était une barque', 'À trente matelots,',
        'Il était une barque', 'À trente matelots,',
        'À trente matelots, sur le bord de l’île,', 'À trente matelots, sur le bord de l’eau !',
      ],
      [
        'Elle allait sur la vague', 'Avec ses matelots,',
        'Elle allait sur la vague', 'Avec ses matelots,',
        'À trente matelots, sur le bord de l’île,', 'À trente matelots, sur le bord de l’eau !',
      ],
    ],
  },
  {
    // No. 6
    id: 'comptineGuilleri', title: 'Compère Guilleri', emoji: '🪶', key: 'F', meter: 2, bpm: 104, pickup: 0.5,
    melody: [
      'C4:0.5 F4:0.5 F4:0.5 F4:0.5 A4:0.5 F4 F4:0.5',
      'C4:0.5 F4:0.5 F4:0.5 F4:0.5 A4:0.5 F4:0.5 F4:0.25 F4:0.25 F4:0.5',
      'F4:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 D5 Bb4:0.5',
      'Bb4:0.5 Bb4:0.5 Bb4:0.5 Bb4:0.5 D5:0.5 D5:0.5 C5:0.25 Bb4:0.25 A4:0.5',
      'C5:0.5 C5:0.5 Bb4:0.25 A4:0.25 G4:0.5 Bb4:0.5 Bb4:0.5 A4:0.25 G4:0.25 F4:0.5',
      'F4:0.5 G4:0.25 F4:0.25 E4:0.25 D4:0.25 C4 -:0.5 C4:0.5 F4:0.5 F4:0.5',
      'G4:0.75 G4:0.25 G4:0.5 G4:0.5 A4:0.75 G4:0.25 A4:0.5 C5:0.5 Bb4 A4:0.5 G4:0.5 F4:1.5',
    ],
    chords: 'C:0.5 F:8 F:2 Bb:4 F:2 C7:2 F:2 C7:2 C:2 Gm:2 F:2 Bb C7 F:1.5',
    verses: [
      [
        'Il était un p’tit homme', 'Qui s’appelait Guilleri, carabi,',
        'Il s’en fut en balade,', 'Dans les bois de Paris, carabi.',
        'Titi carabi, toto carabo,', 'Compère Guilleri,',
        'Te laisseras-tu, te laisseras-tu, te laisseras-tu dormir ?',
      ],
      [
        'Il vit une hirondelle', 'Qui s’envola du nid, carabi,',
        'Il grimpa sur une branche', 'Et se fit tout petit, carabi.',
        'Titi carabi, toto carabo,', 'Compère Guilleri,',
        'Te laisseras-tu, te laisseras-tu, te laisseras-tu dormir ?',
      ],
    ],
  },
  {
    // No. 7
    id: 'comptineDumollet', title: 'Bon voyage, Monsieur Dumollet', emoji: '⚓', key: 'Eb', meter: 6, bpm: 138, pickup: 1.5,
    melody: [
      'Eb5 Bb4:0.5 G4 Eb4:0.5 Bb4:0.5 C5:0.5 D5:0.5 Eb5:1.5',
      'Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 G4 Eb4:0.5',
      'Eb5 Bb4:0.5 G4 Eb4:0.5 Bb4:0.5 C5:0.5 D5:0.5 Eb5:1.5',
      'Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 Eb4:1.5',
      'Eb4:0.5 G4:0.5 Bb4:0.5 Bb4:0.5 A4:0.5 Bb4:0.5 Bb4:0.5 A4:0.5 Bb4:0.5 G4 Eb4:0.5',
      'Eb4:0.5 Ab4:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 C5:0.5 Eb5:0.5 D5:0.5 C5:0.5 Bb4 -:0.5',
      'Eb4:0.5 G4:0.5 Bb4:0.5 Bb4:0.5 A4:0.5 Bb4:0.5 Bb4:0.5 A4:0.5 Bb4:0.5 G4 Eb4:0.5',
      'Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 A4:0.5 G4:0.5 F4:0.5 G4:0.5 A4:0.5 Bb4:1.5',
      'Eb5 Bb4:0.5 G4 Eb4:0.5 Bb4:0.5 C5:0.5 D5:0.5 Eb5:1.5',
      'Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 G4 Eb4:0.5',
      'Eb5 Bb4:0.5 G4 Eb4:0.5 Bb4:0.5 C5:0.5 D5:0.5 Eb5:1.5',
      'Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 C5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 Eb4:1.5',
    ],
    chords: 'Eb:3 Bb7:1.5 Eb:4.5 Bb7:1.5 Eb:4.5 Bb7:1.5 Eb:4.5 Bb7:1.5 Eb:3 | F7:3 Eb:3 Ab:3 Bb:3 F7:3 Eb:3 F7:3 Bb:1.5 | Eb:3 Bb7:1.5 Eb:4.5 Bb7:1.5 Eb:4.5 Bb7:1.5 Eb:4.5 Bb7:1.5 Eb:1.5',
    verses: [
      [
        'Bon voyage, cher Dumollet,', 'À Saint-Malo débarquez sans naufrage.',
        'Bon voyage, cher Dumollet,', 'Et revenez si le pays vous plaît !',
        'Si vous venez voir la capitale,', 'Vous trouverez de bien jolis amis,',
        'Des fleurs, des fruits, de la musique au bal,', 'Et sur les quais des bateaux tout petits.',
        'Bon voyage, cher Dumollet,', 'À Saint-Malo débarquez sans naufrage.',
        'Bon voyage, cher Dumollet,', 'Et revenez si le pays vous plaît !',
      ],
    ],
  },
]

export const comptines: SongScore[] = [...rondes, ...chansons]
