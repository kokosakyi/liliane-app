export const ELKONIN_WORDS = [
  { word: 'cat', emoji: '🐱', phonemes: ['c', 'a', 't'], choices: ['c', 'a', 't', 'b', 'o', 'g'] },
  { word: 'sun', emoji: '☀️', phonemes: ['s', 'u', 'n'], choices: ['s', 'u', 'n', 'r', 'i', 'm'] },
  { word: 'ship', emoji: '🚢', phonemes: ['sh', 'i', 'p'], choices: ['sh', 'ch', 'i', 'e', 'p', 't'] },
  { word: 'frog', emoji: '🐸', phonemes: ['f', 'r', 'o', 'g'], choices: ['f', 'r', 'l', 'o', 'g', 'd'] },
  { word: 'star', emoji: '⭐', phonemes: ['s', 't', 'ar'], choices: ['s', 't', 'ar', 'or', 'p', 'k'] },
  { word: 'duck', emoji: '🦆', phonemes: ['d', 'u', 'ck'], choices: ['d', 'b', 'u', 'a', 'ck', 'sh'] },
  { word: 'rain', emoji: '🌧️', phonemes: ['r', 'ai', 'n'], choices: ['r', 'ai', 'oa', 'n', 'm', 't'] },
  { word: 'fish', emoji: '🐟', phonemes: ['f', 'i', 'sh'], choices: ['f', 'i', 'sh', 'ch', 'th', 's'] },
]

export const WORD_FAMILIES = [
  {
    rime: '-at',
    hint: 'Rhymes with cat!',
    words: [
      { onset: 'c', word: 'cat', emoji: '🐱' },
      { onset: 'h', word: 'hat', emoji: '🎩' },
      { onset: 'b', word: 'bat', emoji: '🦇' },
      { onset: 'r', word: 'rat', emoji: '🐀' },
    ],
  },
  {
    rime: '-ig',
    hint: 'Rhymes with pig!',
    words: [
      { onset: 'p', word: 'pig', emoji: '🐷' },
      { onset: 'd', word: 'dig', emoji: '⛏️' },
      { onset: 'w', word: 'wig', emoji: '💇' },
      { onset: 'f', word: 'fig', emoji: '🍇' },
    ],
  },
  {
    rime: '-op',
    hint: 'Rhymes with hop!',
    words: [
      { onset: 'h', word: 'hop', emoji: '🐸' },
      { onset: 'm', word: 'mop', emoji: '🧹' },
      { onset: 't', word: 'top', emoji: 'Spin' },
      { onset: 'p', word: 'pop', emoji: '🍿' },
    ],
  },
  {
    rime: '-ake',
    hint: 'Rhymes with cake!',
    words: [
      { onset: 'c', word: 'cake', emoji: '🎂' },
      { onset: 'l', word: 'lake', emoji: '🏞️' },
      { onset: 'r', word: 'rake', emoji: '🍂' },
      { onset: 'sn', word: 'snake', emoji: '🐍' },
    ],
  },
  {
    rime: '-ing',
    hint: 'Rhymes with ring!',
    words: [
      { onset: 'r', word: 'ring', emoji: '💍' },
      { onset: 'k', word: 'king', emoji: '🤴' },
      { onset: 's', word: 'sing', emoji: '🎤' },
      { onset: 'w', word: 'wing', emoji: '🦋' },
    ],
  },
]

// Clean emoji for 'top'
WORD_FAMILIES[2].words[2].emoji = '🌀'

export const SYLLABLE_WORDS = [
  { word: 'sun', emoji: '☀️', syllables: 1, split: 'sun' },
  { word: 'frog', emoji: '🐸', syllables: 1, split: 'frog' },
  { word: 'apple', emoji: '🍎', syllables: 2, split: 'ap-ple' },
  { word: 'panda', emoji: '🐼', syllables: 2, split: 'pan-da' },
  { word: 'robot', emoji: '🤖', syllables: 2, split: 'ro-bot' },
  { word: 'banana', emoji: '🍌', syllables: 3, split: 'ba-na-na' },
  { word: 'butterfly', emoji: '🦋', syllables: 3, split: 'but-ter-fly' },
  { word: 'elephant', emoji: '🐘', syllables: 3, split: 'el-e-phant' },
  { word: 'dinosaur', emoji: '🦕', syllables: 3, split: 'di-no-saur' },
  { word: 'helicopter', emoji: '🚁', syllables: 4, split: 'hel-i-cop-ter' },
  { word: 'caterpillar', emoji: '🐛', syllables: 4, split: 'cat-er-pil-lar' },
  { word: 'alligator', emoji: '🐊', syllables: 4, split: 'al-li-ga-tor' },
]

export const FLUENCY_PASSAGES = [
  {
    id: 'flu-1',
    tier: 1,
    title: 'Pip the Pup',
    image: '/assets/nano/world-tier1-meadow.png',
    text: 'Pip is a little tan pup. Pip ran to the big sunny hill. He saw a red ball and gave a happy bark! Then Pip sat on the soft green mat for a nap.',
    question: 'What color was the ball Pip saw?',
    choices: ['Red', 'Blue', 'Purple'],
    answer: 'Red',
  },
  {
    id: 'flu-2',
    tier: 2,
    title: 'The Treehouse Picnic',
    image: '/assets/nano/world-tier2-treehouse.png',
    text: 'Mina and Sam climbed the ladder to the treehouse. They packed crisp apples, cheese sandwiches, and two cups of lemonade. A curious squirrel peeked through the leaves hoping to share a snack.',
    question: 'Who peeked through the leaves?',
    choices: ['A squirrel', 'A penguin', 'A turtle'],
    answer: 'A squirrel',
  },
  {
    id: 'flu-3',
    tier: 3,
    title: 'Lanterns by the Reef',
    image: '/assets/nano/scene-ocean.png',
    text: 'Beneath the glowing turquoise waves, a tiny lanternfish drifted past a coral castle. Every time it flickered its soft blue light, baby seahorses danced in circles like floating confetti.',
    question: 'What danced when the lanternfish flickered?',
    choices: ['Baby seahorses', 'Giant whales', 'Snowy owls'],
    answer: 'Baby seahorses',
  },
  {
    id: 'flu-4',
    tier: 4,
    title: 'Comet Compass',
    image: '/assets/nano/scene-space.png',
    text: 'When Commander Lila aimed her telescope past Saturn’s icy rings, she spotted a shimmering comet leaving a dust trail behind it. She quickly recorded its path in her star journal so the whole observatory team could watch it again next summer.',
    question: 'Why did Commander Lila write in her star journal?',
    choices: [
      'So the team could watch the comet again next summer',
      'To build a wooden sailboat',
      'To bake a comet cake',
    ],
    answer: 'So the team could watch the comet again next summer',
  },
]
