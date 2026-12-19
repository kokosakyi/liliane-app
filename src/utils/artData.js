export const TRACE_TARGETS = [
  { id: 'A', label: 'A', category: 'Letters' },
  { id: 'B', label: 'B', category: 'Letters' },
  { id: 'C', label: 'C', category: 'Letters' },
  { id: 'L', label: 'L', category: 'Letters' },
  { id: 'S', label: 'S', category: 'Letters' },
  { id: '1', label: '1', category: 'Numbers' },
  { id: '2', label: '2', category: 'Numbers' },
  { id: '3', label: '3', category: 'Numbers' },
  { id: '5', label: '5', category: 'Numbers' },
  { id: '8', label: '8', category: 'Numbers' },
  { id: 'star', label: '★', category: 'Shapes' },
  { id: 'heart', label: '♥', category: 'Shapes' },
]

export const PRIMARY_PAINTS = [
  { id: 'red', label: 'Red', hex: '#ef4444' },
  { id: 'yellow', label: 'Yellow', hex: '#facc15' },
  { id: 'blue', label: 'Blue', hex: '#3b82f6' },
  { id: 'white', label: 'White', hex: '#f8fafc' },
]

export const COLOR_MIXES = {
  'red+yellow': { name: 'Orange', hex: '#f97316', emoji: '🍊' },
  'blue+yellow': { name: 'Green', hex: '#22c55e', emoji: '🐸' },
  'blue+red': { name: 'Purple', hex: '#a855f7', emoji: '🍇' },
  'red+white': { name: 'Pink', hex: '#f472b6', emoji: '🌸' },
  'blue+white': { name: 'Sky Blue', hex: '#38bdf8', emoji: '☁️' },
  'white+yellow': { name: 'Cream Yellow', hex: '#fef08a', emoji: '🧈' },
  'red+red': { name: 'Bright Red', hex: '#ef4444', emoji: '🍎' },
  'blue+blue': { name: 'Deep Blue', hex: '#2563eb', emoji: '🌊' },
  'yellow+yellow': { name: 'Sunny Yellow', hex: '#eab308', emoji: '☀️' },
  'white+white': { name: 'Snow White', hex: '#f8fafc', emoji: '⛄' },
}

export const PIXEL_BOARDS = [
  {
    id: 'heart',
    title: '❤️ Heart',
    grid: [
      [0,1,1,0,1,1,0],
      [1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1],
      [0,1,1,1,1,1,0],
      [0,0,1,1,1,0,0],
      [0,0,0,1,0,0,0],
    ],
    color: '#ef4444',
  },
  {
    id: 'tree',
    title: '🌲 Tree',
    grid: [
      [0,0,0,1,0,0,0],
      [0,0,1,1,1,0,0],
      [0,1,1,1,1,1,0],
      [1,1,1,1,1,1,1],
      [0,0,0,2,0,0,0],
      [0,0,0,2,0,0,0],
    ],
    color: '#22c55e',
    color2: '#92400e',
  },
]

export const SCENE_BACKDROPS = [
  { id: 'dino', label: 'Dino Valley', src: '/assets/nano/scene-dino.png' },
  { id: 'ocean', label: 'Coral Reef', src: '/assets/nano/scene-ocean.png' },
  { id: 'space', label: 'Space Orbit', src: '/assets/nano/scene-space.png' },
  { id: 'nature', label: 'Meadow', src: '/assets/nano/scene-nature.png' },
  { id: 'treehouse', label: 'Treehouse', src: '/assets/nano/world-tier2-treehouse.png' },
]
