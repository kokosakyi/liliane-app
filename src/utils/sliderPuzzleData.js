/**
 * Catalog, grid configuration, and pastel Huarongdao tile data
 * for the Sliding Tile Puzzles module.
 */

export const GRID_SIZES = [2, 3, 4, 5]

export const GRID_META = {
  2: {
    size: 2,
    label: '2×2',
    tileCount: 3,
    minSlides: 1,
    maxSlidesCap: 6,
    defaultSlides: 3,
    badge: 'Starter',
  },
  3: {
    size: 3,
    label: '3×3',
    tileCount: 8,
    minSlides: 1,
    maxSlidesCap: 40,
    defaultSlides: 10,
    badge: 'Classic Mini',
  },
  4: {
    size: 4,
    label: '4×4',
    tileCount: 15,
    minSlides: 1,
    maxSlidesCap: 60,
    defaultSlides: 16,
    badge: 'Huarongdao',
  },
  5: {
    size: 5,
    label: '5×5',
    tileCount: 24,
    minSlides: 1,
    maxSlidesCap: 80,
    defaultSlides: 24,
    badge: 'Master',
  },
}

/**
 * Returns tier-appropriate default grid size & scramble depth for a learner's tier.
 * @param {number} tier
 */
export function getDefaultSliderConfigForTier(tier) {
  switch (Number(tier)) {
    case 1:
      return { gridSize: 2, maxSlides: 3 }
    case 2:
      return { gridSize: 3, maxSlides: 8 }
    case 4:
      return { gridSize: 4, maxSlides: 25 }
    case 3:
    default:
      return { gridSize: 4, maxSlides: 15 }
  }
}

export const NUMBER_WORDS = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
  'twenty-one',
  'twenty-two',
  'twenty-three',
  'twenty-four',
]

export const ALPHABET_TILES = [
  { upper: 'A', lower: 'a', word: 'apple', emoji: '🍎' },
  { upper: 'B', lower: 'b', word: 'bear', emoji: '🐻' },
  { upper: 'C', lower: 'c', word: 'cat', emoji: '🐱' },
  { upper: 'D', lower: 'd', word: 'dog', emoji: '🐶' },
  { upper: 'E', lower: 'e', word: 'egg', emoji: '🥚' },
  { upper: 'F', lower: 'f', word: 'fish', emoji: '🐠' },
  { upper: 'G', lower: 'g', word: 'grape', emoji: '🍇' },
  { upper: 'H', lower: 'h', word: 'hat', emoji: '👒' },
  { upper: 'I', lower: 'i', word: 'ice', emoji: '🧊' },
  { upper: 'J', lower: 'j', word: 'jam', emoji: '🍓' },
  { upper: 'K', lower: 'k', word: 'kite', emoji: '🪁' },
  { upper: 'L', lower: 'l', word: 'lion', emoji: '🦁' },
  { upper: 'M', lower: 'm', word: 'moon', emoji: '🌙' },
  { upper: 'N', lower: 'n', word: 'nest', emoji: '🪺' },
  { upper: 'O', lower: 'o', word: 'owl', emoji: '🦉' },
  { upper: 'P', lower: 'p', word: 'pear', emoji: '🍐' },
  { upper: 'Q', lower: 'q', word: 'queen', emoji: '👑' },
  { upper: 'R', lower: 'r', word: 'rose', emoji: '🌹' },
  { upper: 'S', lower: 's', word: 'sun', emoji: '☀️' },
  { upper: 'T', lower: 't', word: 'tree', emoji: '🌳' },
  { upper: 'U', lower: 'u', word: 'umbrella', emoji: '☂️' },
  { upper: 'V', lower: 'v', word: 'violin', emoji: '🎻' },
  { upper: 'W', lower: 'w', word: 'whale', emoji: '🐳' },
  { upper: 'X', lower: 'x', word: 'xylophone', emoji: '🎶' },
]

/**
 * Soft pastel block palette inspired by the Magnetic Digital Huarongdao puzzle.
 */
export const PASTEL_TILE_PALETTE = [
  '#f4b4b4', // coral pink
  '#b9b3ec', // soft lavender
  '#aee2de', // aqua mint
  '#bcd3ee', // sky blue
  '#f6dc8d', // butter yellow
  '#f7c8a4', // warm peach
]

/**
 * Deterministic color lookup so neighboring tiles contrast pleasantly across any grid size.
 * @param {number} tileIndex
 * @param {number} size
 */
export function getPastelTileColor(tileIndex, size = 4) {
  const row = Math.floor(tileIndex / size)
  const col = tileIndex % size
  const colorIdx = (row * 2 + col) % PASTEL_TILE_PALETTE.length
  return PASTEL_TILE_PALETTE[colorIdx]
}

export const SLIDER_PUZZLES = [
  {
    id: 'numbers',
    type: 'numbers',
    title: 'Pastel Numbers',
    category: 'Classic',
    icon: '🔢',
    accent: '#a8d8ea',
    description: 'Classic Huarongdao number tiles (1 to N) with number words!',
  },
  {
    id: 'alphabets',
    type: 'alphabets',
    title: 'ABC Alphabet',
    category: 'Classic',
    icon: '🔤',
    accent: '#c9b1ff',
    description: 'Slide the pastel A–Z letter tiles into ABC order!',
  },
  {
    id: 'peppa',
    type: 'image',
    title: 'Peppa & Muddy Puddles',
    category: 'Characters',
    image: '/assets/nano/slider-peppa.png',
    accent: '#ff9a9e',
    description: 'Splashy sunny-day puddle fun!',
  },
  {
    id: 'bluey',
    type: 'image',
    title: "Bluey's Backyard",
    category: 'Characters',
    image: '/assets/nano/slider-bluey.png',
    accent: '#a8d8ea',
    description: 'Keepy-uppy balloon adventure in the sun!',
  },
  {
    id: 'fairytale-castle',
    type: 'image',
    title: 'Enchanted Treehouse Castle',
    category: 'Fairytale',
    image: '/assets/nano/slider-castle.png',
    accent: '#c9b1ff',
    description: 'Glowing lantern treehouses & a fairytale castle!',
  },
  {
    id: 'disney-safari',
    type: 'image',
    title: 'Royal Lion Cub',
    category: 'Fairytale',
    image: '/assets/nano/slider-safari.png',
    accent: '#ffb347',
    description: 'Savanna friends at golden sunset!',
  },
  {
    id: 'animal-pandas',
    type: 'image',
    title: 'Panda & Rainforest Friends',
    category: 'Animals',
    image: '/assets/nano/slider-panda.png',
    accent: '#98d8aa',
    description: 'Happy panda munching bamboo with parrot & frog.',
  },
  {
    id: 'animal-ocean',
    type: 'image',
    title: 'Dolphin Coral Reef',
    category: 'Animals',
    image: '/assets/nano/slider-ocean.png',
    accent: '#7dd3fc',
    description: 'Smiling ocean friends beneath the waves.',
  },
  {
    id: 'elegant-butterfly',
    type: 'image',
    title: 'Butterfly Meadow Bridge',
    category: 'Elegant',
    image: '/assets/nano/slider-garden.png',
    accent: '#ffd93d',
    description: 'Golden butterflies fluttering over a flower bridge.',
  },
  {
    id: 'elegant-cosmic',
    type: 'image',
    title: 'Starlight Cosmic Kingdom',
    category: 'Elegant',
    image: '/assets/nano/slider-cosmic.png',
    accent: '#f9a8d4',
    description: 'A glowing sky castle among smiling stars & planets.',
  },
  {
    id: 'teletubbies-hills',
    type: 'image',
    title: 'Teletubbies Sunny Hills',
    category: 'Characters',
    image: '/assets/nano/slider-teletubbies-hills.png',
    accent: '#98d8aa',
    description: 'Tinky Winky, Dipsy, Laa-Laa & Po on sunny green hills!',
  },
  {
    id: 'teletubbies-party',
    type: 'image',
    title: 'Teletubbies Custard Party',
    category: 'Characters',
    image: '/assets/nano/slider-teletubbies-party.png',
    accent: '#f9a8d4',
    description: 'Scooters, bouncing balls, tulips & pink Tubby Custard!',
  },
  {
    id: 'paw-skye-helicopter',
    type: 'image',
    title: "Skye's Pink Helicopter",
    category: 'Characters',
    image: '/assets/nano/slider-paw-skye.png',
    accent: '#ff9a9e',
    description: 'Skye ready for rescue above sunlit Adventure Bay!',
  },
  {
    id: 'paw-skye-team',
    type: 'image',
    title: 'Skye & Rescue Pups',
    category: 'Characters',
    image: '/assets/nano/slider-paw-team.png',
    accent: '#a8d8ea',
    description: 'Skye leading Chase, Marshall, Rubble & Rocky at the Lookout!',
  },
  {
    id: 'paw-skye-flight',
    type: 'image',
    title: "Skye's Rainbow Flight",
    category: 'Characters',
    image: '/assets/nano/slider-paw-flight.png',
    accent: '#ffd93d',
    description: 'Skye soaring with jet wings past rainbows & balloons!',
  },
  {
    id: 'princess-nova',
    type: 'image',
    title: "Princess Nova's Starlight Palace",
    category: 'Princesses',
    image: '/assets/nano/slider-princess-starlight.png',
    accent: '#818cf8',
    description: 'A star-gazing princess with her glowing baby owl!',
  },
  {
    id: 'princess-flora',
    type: 'image',
    title: "Princess Flora's Blossom Bridge",
    category: 'Princesses',
    image: '/assets/nano/slider-princess-blossom.png',
    accent: '#f9a8d4',
    description: 'Cherry blossoms, a fluffy kitten & a shimmering koi pond!',
  },
  {
    id: 'princess-clara',
    type: 'image',
    title: "Princess Clara's Conservatory",
    category: 'Princesses',
    image: '/assets/nano/slider-princess-conservatory.png',
    accent: '#6ee7b7',
    description: 'Tropical butterflies, orchids & a rainbow glass palace!',
  },
  {
    id: 'princess-marina',
    type: 'image',
    title: "Princess Marina's Sea Castle",
    category: 'Princesses',
    image: '/assets/nano/slider-princess-coral.png',
    accent: '#7dd3fc',
    description: 'A pearl seaside castle with dolphins & a bright rainbow!',
  },
  {
    id: 'princess-aurelia',
    type: 'image',
    title: "Princess Aurelia's Tea Picnic",
    category: 'Princesses',
    image: '/assets/nano/slider-princess-meadow.png',
    accent: '#c4b5fd',
    description: 'A hillside royal tea party with bunnies & songbirds!',
  },
]
