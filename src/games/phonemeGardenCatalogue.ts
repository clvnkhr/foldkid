export type Flower = {
  readonly id: string
  readonly label: string
  readonly phone: string
  readonly examples: readonly {
    readonly word: string
    readonly picture: string
    readonly offset: number
  }[]
}

type Example = readonly [word: string, picture: string]

// Each word is chosen so its first matching spelling makes the flower's sound.
const flower = (id: string, ...examples: [Example, Example, Example]): Flower => {
  const label = id === 'voiced-th' ? 'th' : id
  const phone = id === 'c' || id === 'ck' ? 'k' : id === 'wh' ? 'w' : id
  return {
    id, label, phone,
    examples: examples.map(([word, picture]) => ({ word, picture, offset: word.indexOf(label) })),
  }
}

export const gardens: readonly (readonly Flower[])[] = [
  [
    flower('s', ['sun', '☀️'], ['snake', '🐍'], ['seal', '🦭']),
    flower('a', ['apple', '🍎'], ['ant', '🐜'], ['bag', '👜']),
    flower('t', ['tiger', '🐯'], ['turtle', '🐢'], ['tulip', '🌷']),
    flower('p', ['pig', '🐷'], ['pear', '🍐'], ['pizza', '🍕']),
    flower('i', ['insect', '🐞'], ['pin', '📌'], ['gift', '🎁']),
    flower('n', ['nose', '👃'], ['nest', '🪺'], ['nut', '🌰']),
  ],
  [
    flower('m', ['mouse', '🐭'], ['milk', '🥛'], ['melon', '🍈']),
    flower('d', ['dog', '🐶'], ['drum', '🥁'], ['deer', '🦌']),
    flower('g', ['goat', '🐐'], ['grapes', '🍇'], ['gloves', '🧤']),
    flower('o', ['octopus', '🐙'], ['ox', '🐂'], ['pot', '🍲']),
    flower('c', ['cat', '🐱'], ['cake', '🎂'], ['carrot', '🥕']),
    flower('r', ['rabbit', '🐰'], ['rocket', '🚀'], ['rainbow', '🌈']),
  ],
  [
    flower('e', ['egg', '🥚'], ['bed', '🛏️'], ['bell', '🔔']),
    flower('u', ['bus', '🚌'], ['cup', '🥤'], ['up', '⬆️']),
    flower('b', ['bear', '🐻'], ['bread', '🍞'], ['balloon', '🎈']),
    flower('f', ['fish', '🐟'], ['frog', '🐸'], ['fox', '🦊']),
    flower('h', ['hat', '🎩'], ['house', '🏠'], ['horse', '🐴']),
    flower('l', ['lion', '🦁'], ['leaf', '🍃'], ['lemon', '🍋']),
  ],
  [
    flower('j', ['juice', '🧃'], ['jeans', '👖'], ['jet', '🛩️']),
    flower('v', ['van', '🚐'], ['vest', '🦺'], ['violin', '🎻']),
    flower('w', ['web', '🕸️'], ['watch', '⌚'], ['wolf', '🐺']),
    flower('y', ['yellow', '🟡'], ['yarn', '🧶'], ['yawn', '🥱']),
    flower('z', ['zebra', '🦓'], ['zip', '🤐'], ['zap', '⚡']),
    flower('k', ['kite', '🪁'], ['key', '🔑'], ['koala', '🐨']),
  ],
  [
    flower('sh', ['ship', '🚢'], ['shark', '🦈'], ['shoe', '👟']),
    flower('ch', ['chick', '🐥'], ['cheese', '🧀'], ['chair', '🪑']),
    flower('th', ['thumb', '👍'], ['tooth', '🦷'], ['bath', '🛁']),
    flower('ng', ['ring', '💍'], ['wing', '🪽'], ['sing', '🎤']),
    flower('wh', ['whale', '🐳'], ['wheel', '🛞'], ['white', '⚪']),
    flower('ck', ['duck', '🦆'], ['socks', '🧦'], ['truck', '🚚']),
  ],
  [
    flower('ai', ['rain', '🌧️'], ['train', '🚂'], ['snail', '🐌']),
    flower('ee', ['bee', '🐝'], ['tree', '🌳'], ['sheep', '🐑']),
    flower('igh', ['night', '🌃'], ['light', '💡'], ['flight', '✈️']),
    flower('oa', ['boat', '⛵'], ['coat', '🧥'], ['soap', '🧼']),
    flower('oo', ['moon', '🌙'], ['spoon', '🥄'], ['boot', '🥾']),
    flower('aw', ['paw', '🐾'], ['draw', '🖍️'], ['dawn', '🌅']),
  ],
  [
    flower('ar', ['car', '🚗'], ['star', '⭐'], ['arm', '💪']),
    flower('or', ['corn', '🌽'], ['fork', '🍴'], ['horn', '📯']),
    flower('er', ['fern', '🌿'], ['mermaid', '🧜‍♀️'], ['jersey', '🎽']),
    flower('ou', ['cloud', '☁️'], ['mouth', '👄'], ['loud', '🔊']),
    flower('oi', ['coin', '🪙'], ['point', '👉'], ['oil', '🛢️']),
    flower('voiced-th', ['mother', '👩'], ['father', '👨'], ['feather', '🪶']),
  ],
]
