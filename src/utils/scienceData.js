export const PLANETS = [
  { id: 'sun', name: 'Sun', emoji: '☀️', color: '#facc15', size: 42, orbit: 0, order: 0, fact: 'Our giant star! It gives Earth light, warmth, and energy.' },
  { id: 'mercury', name: 'Mercury', emoji: '🪨', color: '#94a3b8', size: 12, orbit: 1, order: 1, fact: 'The smallest planet and closest to the Sun — super speedy!' },
  { id: 'venus', name: 'Venus', emoji: '🌕', color: '#fdba74', size: 16, orbit: 2, order: 2, fact: 'The hottest planet with thick golden swirling clouds.' },
  { id: 'earth', name: 'Earth', emoji: '🌍', color: '#38bdf8', size: 17, orbit: 3, order: 3, fact: 'Our home planet with liquid oceans, green forests, and life!' },
  { id: 'mars', name: 'Mars', emoji: '🔴', color: '#ef4444', size: 14, orbit: 4, order: 4, fact: 'The rusty Red Planet — home to giant volcanoes and robot rovers!' },
  { id: 'jupiter', name: 'Jupiter', emoji: '🟠', color: '#f59e0b', size: 28, orbit: 5, order: 5, fact: 'The biggest planet in our solar system with a giant spinning storm!' },
  { id: 'saturn', name: 'Saturn', emoji: '🪐', color: '#fde047', size: 24, orbit: 6, order: 6, fact: 'Famous for its dazzling rings made of ice and sparkling rocks!' },
  { id: 'uranus', name: 'Uranus', emoji: '🩵', color: '#67e8f9', size: 20, orbit: 7, order: 7, fact: 'An icy blue-green giant that spins sideways like a rolling ball!' },
  { id: 'neptune', name: 'Neptune', emoji: '🔵', color: '#3b82f6', size: 19, orbit: 8, order: 8, fact: 'The farthest planet — deep blue with supersonic freezing winds!' },
]

export const HABITATS = [
  { id: 'ocean', label: 'Ocean', emoji: '🌊', color: '#0284c7' },
  { id: 'rainforest', label: 'Rainforest', emoji: '🌴', color: '#16a34a' },
  { id: 'savanna', label: 'Savanna', emoji: '🌾', color: '#d97706' },
  { id: 'arctic', label: 'Arctic', emoji: '❄️', color: '#64748b' },
]

export const HABITAT_ANIMALS = [
  { name: 'Dolphin', emoji: '🐬', habitat: 'ocean' },
  { name: 'Octopus', emoji: '🐙', habitat: 'ocean' },
  { name: 'Toucan', emoji: '🦜', habitat: 'rainforest' },
  { name: 'Tree Frog', emoji: '🐸', habitat: 'rainforest' },
  { name: 'Lion', emoji: '🦁', habitat: 'savanna' },
  { name: 'Giraffe', emoji: '🦒', habitat: 'savanna' },
  { name: 'Polar Bear', emoji: '🐻‍❄️', habitat: 'arctic' },
  { name: 'Penguin', emoji: '🐧', habitat: 'arctic' },
]

export const SINK_OR_FLOAT = [
  { name: 'Rubber Duck', emoji: '🦆', floats: true, why: 'Full of trapped air and very light!' },
  { name: 'Heavy Rock', emoji: '🪨', floats: false, why: 'Dense and heavier than the water it pushes aside.' },
  { name: 'Wooden Boat', emoji: '⛵', floats: true, why: 'Wood is lighter than water and its curved hull holds air.' },
  { name: 'Metal Spoon', emoji: '🥄', floats: false, why: 'Solid metal is much denser than water.' },
  { name: 'Apple', emoji: '🍎', floats: true, why: 'Apples are about 25% air inside!' },
  { name: 'Steel Key', emoji: '🔑', floats: false, why: 'Heavy metal sinks straight to the bottom.' },
  { name: 'Cork', emoji: '🧴', floats: true, why: 'Cork is full of tiny air pockets.' },
  { name: 'Glass Marble', emoji: '🔮', floats: false, why: 'Compact glass is heavier than water.' },
]

export const MAGNET_ITEMS = [
  { name: 'Steel Paperclip', emoji: '📎', magnetic: true, why: 'Contains steel/iron, which magnets attract!' },
  { name: 'Wooden Pencil', emoji: '✏️', magnetic: false, why: 'Wood is not magnetic.' },
  { name: 'Iron Nail', emoji: '🔩', magnetic: true, why: 'Iron pulls strongly toward magnets!' },
  { name: 'Plastic Toy', emoji: '🧸', magnetic: false, why: 'Plastic is not attracted to magnets.' },
  { name: 'Iron Key', emoji: '🗝️', magnetic: true, why: 'Made of ferromagnetic metal.' },
  { name: 'Paper Book', emoji: '📘', magnetic: false, why: 'Paper comes from wood — not magnetic.' },
]

export const WATER_CYCLE = [
  { id: 'evap', step: 1, title: 'Evaporation', emoji: '☀️', desc: 'Sun warms lakes and oceans so water turns into invisible vapor rising up!' },
  { id: 'cond', step: 2, title: 'Condensation', emoji: '☁️', desc: 'High in the cool sky, vapor bunches together into fluffy clouds!' },
  { id: 'prec', step: 3, title: 'Precipitation', emoji: '🌧️', desc: 'Heavy droplets fall back down as rain, snow, sleet, or hail!' },
  { id: 'coll', step: 4, title: 'Collection', emoji: '🌊', desc: 'Water gathers in rivers, lakes, and oceans — ready to cycle again!' },
]

export const BODY_PARTS = [
  { id: 'brain', name: 'Brain', emoji: '🧠', y: 20, fact: 'Your command center! Helps you think, dream, learn, and move.' },
  { id: 'lungs', name: 'Lungs', emoji: '🫁', y: 40, fact: 'Two spongy balloons that breathe in fresh oxygen every second.' },
  { id: 'heart', name: 'Heart', emoji: '❤️', y: 45, fact: 'A super-strong muscle that pumps blood to your whole body ~100,000 times a day!' },
  { id: 'stomach', name: 'Stomach', emoji: '🍏', y: 60, fact: 'Breaks down healthy food into energy for playing and growing.' },
  { id: 'bones', name: 'Bones', emoji: '🦴', y: 78, fact: 'Adults have 206 bones that protect organs and help you stand tall!' },
]

export const SCIENCE_QUIZ = [
  { q: 'Which planet is famous for its giant icy rings?', choices: ['Saturn', 'Mars', 'Mercury'], a: 'Saturn' },
  { q: 'Which habitat is home to polar bears?', choices: ['Arctic', 'Rainforest', 'Savanna'], a: 'Arctic' },
  { q: 'Which organ pumps blood through your whole body?', choices: ['Heart', 'Stomach', 'Brain'], a: 'Heart' },
  { q: 'When water vapor cools into fluffy clouds, that is called...', choices: ['Condensation', 'Gravity', 'Magnetism'], a: 'Condensation' },
  { q: 'Which of these objects sticks to a magnet?', choices: ['Iron Nail', 'Wooden Pencil', 'Rubber Duck'], a: 'Iron Nail' },
  { q: 'Which planet is called the Red Planet?', choices: ['Mars', 'Jupiter', 'Neptune'], a: 'Mars' },
]
