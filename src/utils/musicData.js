export const PIANO_KEYS = [
  { note: 'C4', label: 'Do', keyHint: 'A', freq: 261.63, color: '#ef4444' },
  { note: 'D4', label: 'Re', keyHint: 'S', freq: 293.66, color: '#f97316' },
  { note: 'E4', label: 'Mi', keyHint: 'D', freq: 329.63, color: '#eab308' },
  { note: 'F4', label: 'Fa', keyHint: 'F', freq: 349.23, color: '#22c55e' },
  { note: 'G4', label: 'Sol', keyHint: 'G', freq: 392.0, color: '#06b6d4' },
  { note: 'A4', label: 'La', keyHint: 'H', freq: 440.0, color: '#3b82f6' },
  { note: 'B4', label: 'Ti', keyHint: 'J', freq: 493.88, color: '#8b5cf6' },
  { note: 'C5', label: 'Do+', keyHint: 'K', freq: 523.25, color: '#ec4899' },
]

export const SONGS = [
  {
    id: 'twinkle',
    title: 'Twinkle Little Star',
    notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'],
  },
  {
    id: 'mary',
    title: 'Mary Had a Little Lamb',
    notes: ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4'],
  },
  {
    id: 'ode',
    title: 'Ode to Joy',
    notes: ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4'],
  },
  {
    id: 'birthday',
    title: 'Happy Birthday Start',
    notes: ['C4', 'C4', 'D4', 'C4', 'F4', 'E4'],
  },
]

export const RHYTHM_PATTERNS = [
  { id: 'r1', title: 'Level 1 (3 Beats)', pattern: ['drum', 'clap', 'drum'] },
  { id: 'r2', title: 'Level 2 (4 Beats)', pattern: ['drum', 'drum', 'clap', 'woodblock'] },
  { id: 'r3', title: 'Level 3 (5 Beats)', pattern: ['drum', 'woodblock', 'clap', 'drum', 'cymbal'] },
]

export const PERCUSSION_PADS = [
  { id: 'drum', label: 'Drum', emoji: '🥁', color: '#ef4444' },
  { id: 'clap', label: 'Clap', emoji: '👏', color: '#f59e0b' },
  { id: 'woodblock', label: 'Tap', emoji: '🪵', color: '#22c55e' },
  { id: 'cymbal', label: 'Splash', emoji: '✨', color: '#38bdf8' },
]

export const SEQUENCER_PRESETS = {
  sunny: [
    [1,0,0,0,1,0,0,0],
    [0,0,0,0,0,0,0,0],
    [0,0,1,0,0,0,1,0],
    [0,0,0,0,0,0,0,0],
    [0,1,0,1,0,1,0,1],
    [0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0],
    [1,0,0,0,0,0,0,1],
  ],
}
