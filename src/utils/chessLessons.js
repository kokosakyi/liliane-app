// Chess Academy Lesson 1 curriculum, kid-friendly board themes, and future roadmap

export const BOARD_THEMES = [
  {
    id: 'chess-for-kids',
    name: 'Chess for Kids',
    shortName: 'Red & Cream',
    light: '#fff4df',
    dark: '#df3b3b',
    frame: '#2ea89c',
    coordText: '#ffffff',
    accent: '#ffd93d',
    swatchA: '#fff4df',
    swatchB: '#df3b3b',
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    shortName: 'Purple',
    light: '#f4ecff',
    dark: '#7c4dff',
    frame: '#4c2889',
    coordText: '#ffe89e',
    accent: '#ffd93d',
    swatchA: '#f4ecff',
    swatchB: '#7c4dff',
  },
  {
    id: 'meadow-green',
    name: 'Meadow Green',
    shortName: 'Meadow',
    light: '#f4f7dc',
    dark: '#6fb04c',
    frame: '#7c5128',
    coordText: '#fff4df',
    accent: '#ffd93d',
    swatchA: '#f4f7dc',
    swatchB: '#6fb04c',
  },
  {
    id: 'castle-wood',
    name: 'Castle Wood',
    shortName: 'Wood',
    light: '#f6e2be',
    dark: '#b57947',
    frame: '#5f3b1e',
    coordText: '#fdecc8',
    accent: '#ffd93d',
    swatchA: '#f6e2be',
    swatchB: '#b57947',
  },
]

export function getBoardTheme(themeId) {
  return BOARD_THEMES.find((t) => t.id === themeId) || BOARD_THEMES[0]
}

export const PIECE_META = {
  rook: {
    type: 'rook',
    name: 'Rook',
    nickname: 'Zoomy Tower',
    icon: '🏰',
    points: 5,
    movementBadge: 'Straight Lines (+)',
    color: '#ef476f',
  },
  bishop: {
    type: 'bishop',
    name: 'Bishop',
    nickname: 'Sparkle Diagonal',
    icon: '⛪',
    points: 3,
    movementBadge: 'Diagonal X',
    color: '#118ab2',
  },
  queen: {
    type: 'queen',
    name: 'Queen',
    nickname: 'Super Queen',
    icon: '👑',
    points: 9,
    movementBadge: 'All 8 Ways (✴)',
    color: '#9b5de5',
  },
  king: {
    type: 'king',
    name: 'King',
    nickname: 'King Nibbles',
    icon: '🤴',
    points: '∞',
    movementBadge: '1 Safe Step',
    color: '#f77f00',
  },
  knight: {
    type: 'knight',
    name: 'Knight',
    nickname: 'Sir Bouncy',
    icon: '🐴',
    points: 3,
    movementBadge: 'L-Hop & Jump!',
    color: '#06d6a0',
  },
  pawn: {
    type: 'pawn',
    name: 'Pawn',
    nickname: 'Brave Little Pawn',
    icon: '♟️',
    points: 1,
    movementBadge: 'Forward & Diag Boop',
    color: '#ffd166',
  },
}

export const CHESS_ACADEMY_LESSONS = [
  {
    id: 'lesson-1',
    number: 1,
    title: 'Meet the Pieces: Moves & Captures',
    subtitle: 'Storybook tour of all 6 chess friends + Grand Mix challenge!',
    badge: '6 Pieces + Quiz',
    status: 'live',
    icon: '👑',
    accent: '#ffd93d',
  },
  {
    id: 'lesson-2',
    number: 2,
    title: 'Board Magic & Piece Values',
    subtitle: 'White on the Right, square coordinates (a1–h8), and 1-3-3-5-9 points.',
    badge: 'Coming Soon',
    status: 'coming-soon',
    icon: '🗺️',
    accent: '#a8d8ea',
  },
  {
    id: 'lesson-3',
    number: 3,
    title: 'Check & Checkmate!',
    subtitle: 'Spot danger, rescue King Nibbles in 3 ways, and win the crown.',
    badge: 'Coming Soon',
    status: 'coming-soon',
    icon: '🛡️',
    accent: '#ff9a9e',
  },
  {
    id: 'lesson-4',
    number: 4,
    title: 'Secret Super Moves',
    subtitle: 'Pawn Promotion, Castling King Nibbles to safety, and En Passant.',
    badge: 'Coming Soon',
    status: 'coming-soon',
    icon: '✨',
    accent: '#c9b1ff',
  },
  {
    id: 'lesson-5',
    number: 5,
    title: 'Clever Chess Tricks',
    subtitle: 'Double-target Forks, sneaky Pins, and Skewers!',
    badge: 'Coming Soon',
    status: 'coming-soon',
    icon: '🎯',
    accent: '#98d8aa',
  },
  {
    id: 'lesson-6',
    number: 6,
    title: 'Play Mini-Games!',
    subtitle: 'Capture the Flag & friendly Kingdom Practice Matches.',
    badge: 'Coming Soon',
    status: 'coming-soon',
    icon: '🚩',
    accent: '#ffb347',
  },
]

/**
 * Lesson 1: 7 Chapters (Rook -> Bishop -> Queen -> King -> Knight -> Pawn -> Grand Mix)
 * Gentle Storybook Magic framing: collect glowing stars, tap/boop sleepy Starlight friends,
 * and stay safe in Watch Zones!
 */
export const LESSON_1_CHAPTERS = [
  // ==================== 1. ROOK ====================
  {
    id: 'rook',
    pieceType: 'rook',
    title: 'Rook',
    nickname: 'Zoomy Tower',
    icon: '🏰',
    accent: '#ef476f',
    story:
      'Meet Zoomy Tower, the Rook! With speedy golden chariot wheels under its castle base, Zoomy rolls straight UP, DOWN, LEFT, or RIGHT as far as the path is open—never diagonally, and never jumping over friends!',
    rememberTip:
      'Rooks zoom straight UP, DOWN, LEFT, or RIGHT — like a giant plus sign (+)!',
    ahaRule: 'No jumping! Rooks stop right before any friend in their way.',
    demoBoard: {
      e4: { type: 'rook', color: 'w' },
    },
    demoFocusSquare: 'e4',
    movePuzzles: [
      {
        id: 'rook-move-1',
        prompt: 'Zoom straight UP and RIGHT to collect both glowing stars!',
        speechHint: 'Tap Zoomy the Rook, then zoom straight up to grab the first star, and right for the next!',
        invalidHint: 'Zoomy the Rook only rolls straight up, down, left, or right — never diagonally!',
        board: {
          d4: { type: 'rook', color: 'w' },
        },
        goals: ['d7', 'g7'],
        goalType: 'stars',
        trainingWheels: true,
      },
      {
        id: 'rook-move-2',
        prompt: 'A friendly Pawn is on b5! Roll around it to collect both stars.',
        speechHint: 'Oh! A friendly Pawn blocks the path up. Zoom sideways first, then straight up!',
        invalidHint: 'Rooks cannot jump over friends! Try zooming sideways to the open lane.',
        board: {
          b2: { type: 'rook', color: 'w' },
          b5: { type: 'pawn', color: 'w', hasMoved: true },
        },
        goals: ['f2', 'f7'],
        goalType: 'stars',
        trainingWheels: true,
      },
    ],
    capturePuzzles: [
      {
        id: 'rook-cap-1',
        prompt: 'Zoom straight ahead to boop the sleepy Starlight Pawn!',
        speechHint: 'To capture a piece, Zoomy lands right on its square! Zoom straight up to e6.',
        invalidHint: 'Line up straight with the Starlight Pawn and land right on its square!',
        board: {
          e2: { type: 'rook', color: 'w' },
          e6: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['e6'],
        trainingWheels: true,
      },
      {
        id: 'rook-cap-2',
        prompt: 'A friend blocks the left path! Which Starlight Pawn can Zoomy reach?',
        speechHint: 'Zoomy cannot jump over the white Pawn on c4. Zoom straight up to boop the open Pawn!',
        invalidHint: 'Oops! A friend blocks c4, so Zoomy cannot reach b4. Look straight up instead!',
        board: {
          e4: { type: 'rook', color: 'w' },
          c4: { type: 'pawn', color: 'w', hasMoved: true },
          b4: { type: 'pawn', color: 'b', hasMoved: true },
          e7: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['e7'],
        trainingWheels: true,
      },
    ],
  },

  // ==================== 2. BISHOP ====================
  {
    id: 'bishop',
    pieceType: 'bishop',
    title: 'Bishop',
    nickname: 'Sparkle Diagonal',
    icon: '⛪',
    accent: '#118ab2',
    story:
      'Meet Sparkle Diagonal, the Bishop! With a shimmering diagonal sash and star wand, Sparkle glides slantwise along diagonal squares like a giant X—and stays on the exact same square color all game long!',
    rememberTip:
      'Bishops glide diagonally as far as the path is clear — like the letter X!',
    ahaRule: 'Color Twin! A Bishop stays on the SAME square color the whole game!',
    demoBoard: {
      d4: { type: 'bishop', color: 'w' },
    },
    demoFocusSquare: 'd4',
    movePuzzles: [
      {
        id: 'bishop-move-1',
        prompt: 'Glide diagonally to collect both stars on the matching tiles!',
        speechHint: 'Slide Sparkle the Bishop diagonally like an X to pick up both stars!',
        invalidHint: 'Bishops only slide diagonally on the same color squares!',
        board: {
          c2: { type: 'bishop', color: 'w' },
        },
        goals: ['f5', 'd7'],
        goalType: 'stars',
        trainingWheels: true,
      },
      {
        id: 'bishop-move-2',
        prompt: 'A friendly Pawn is on d2! Glide the other diagonal way to gather both stars.',
        speechHint: 'The right diagonal is blocked by our Pawn! Slide left-up first, then up-right.',
        invalidHint: 'Bishops cannot jump over friends. Try sliding up-left to a3 first!',
        board: {
          c1: { type: 'bishop', color: 'w' },
          d2: { type: 'pawn', color: 'w', hasMoved: true },
        },
        goals: ['a3', 'e7'],
        goalType: 'stars',
        trainingWheels: true,
      },
    ],
    capturePuzzles: [
      {
        id: 'bishop-cap-1',
        prompt: 'Glide across the long diagonal to boop the Starlight Pawn!',
        speechHint: 'Slide diagonally all the way to f6 to boop the Starlight Pawn!',
        invalidHint: 'Follow the diagonal line straight to the Starlight Pawn on f6!',
        board: {
          b2: { type: 'bishop', color: 'w' },
          f6: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['f6'],
        trainingWheels: true,
      },
      {
        id: 'bishop-cap-2',
        prompt: 'Color Twin Trick! Which Starlight Pawn stands on Sparkle’s square color?',
        speechHint: 'Sparkle starts on a light square c2. Find the Starlight Pawn also standing on a light square!',
        invalidHint: 'Remember the Color Twin rule: a light-square Bishop can only reach light squares!',
        board: {
          c2: { type: 'bishop', color: 'w' },
          f5: { type: 'pawn', color: 'b', hasMoved: true }, // light square (row 3, col 5 -> 8 -> even)
          e5: { type: 'pawn', color: 'b', hasMoved: true }, // dark square (row 3, col 4 -> 7 -> odd)
        },
        captureTargets: ['f5'],
        trainingWheels: true,
      },
    ],
  },

  // ==================== 3. QUEEN ====================
  {
    id: 'queen',
    pieceType: 'queen',
    title: 'Queen',
    nickname: 'Super Queen',
    icon: '👑',
    accent: '#9b5de5',
    story:
      'Hooray for Super Queen, the mightiest hero on the board! She has BOTH superpowers: she can zoom straight like a Rook AND glide diagonally like a Bishop—in all 8 directions!',
    rememberTip:
      'The Queen moves in all 8 directions — straight like a Rook (+) AND diagonally like a Bishop (×)!',
    ahaRule: '8 Super Directions! She still stops if a friend is in the way.',
    demoBoard: {
      d4: { type: 'queen', color: 'w' },
    },
    demoFocusSquare: 'd4',
    movePuzzles: [
      {
        id: 'queen-move-1',
        prompt: 'Use straight AND diagonal superpowers to collect both stars!',
        speechHint: 'Zip straight up to d7, then glide diagonally to g4!',
        invalidHint: 'Super Queen moves straight or diagonally in any of 8 directions!',
        board: {
          d4: { type: 'queen', color: 'w' },
        },
        goals: ['d7', 'g4'],
        goalType: 'stars',
        trainingWheels: true,
      },
      {
        id: 'queen-move-2',
        prompt: 'A friendly Pawn sits on c3! Go around it to collect both stars.',
        speechHint: 'The diagonal is blocked by our Pawn, so zoom straight up to a6, then straight right to f6!',
        invalidHint: 'Even Super Queen cannot jump over friends! Take the open straight path.',
        board: {
          a1: { type: 'queen', color: 'w' },
          c3: { type: 'pawn', color: 'w', hasMoved: true },
        },
        goals: ['a6', 'f6'],
        goalType: 'stars',
        trainingWheels: true,
      },
    ],
    capturePuzzles: [
      {
        id: 'queen-cap-1',
        prompt: 'Glide diagonally to boop the Starlight Pony Knight on g6!',
        speechHint: 'Super Queen can glide right across the diagonal to g6!',
        invalidHint: 'Slide diagonally from d3 up to g6 to boop the Knight!',
        board: {
          d3: { type: 'queen', color: 'w' },
          g6: { type: 'knight', color: 'b' },
        },
        captureTargets: ['g6'],
        trainingWheels: true,
      },
      {
        id: 'queen-cap-2',
        prompt: 'Boop BOTH Starlight Pawns using Super Queen’s 8-way powers!',
        speechHint: 'Zoom straight up to boop e6, then straight left to boop b6!',
        invalidHint: 'Aim straight up or sideways toward the Starlight Pawns!',
        board: {
          e2: { type: 'queen', color: 'w' },
          e6: { type: 'pawn', color: 'b', hasMoved: true },
          b6: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['e6', 'b6'],
        trainingWheels: true,
      },
    ],
  },

  // ==================== 4. KING ====================
  {
    id: 'king',
    pieceType: 'king',
    title: 'King',
    nickname: 'King Nibbles',
    icon: '🤴',
    accent: '#f77f00',
    story:
      'Meet jolly King Nibbles! His royal robe pockets are stuffed with cookies and snacks, so he takes just ONE cozy step at a time in any direction—and he NEVER steps onto a square watched by a rival piece!',
    rememberTip:
      'The King steps just ONE square in any direction — and NEVER into a guarded Watch Zone!',
    ahaRule: 'Safety First! King Nibbles always checks for Watch Zones before stepping.',
    demoBoard: {
      e4: { type: 'king', color: 'w' },
    },
    demoFocusSquare: 'e4',
    movePuzzles: [
      {
        id: 'king-move-1',
        prompt: 'Take gentle 1-step royal hops to collect both stars!',
        speechHint: 'Step one square at a time with King Nibbles to pick up both stars!',
        invalidHint: 'King Nibbles has cookie-stuffed pockets—he can only step 1 square at a time!',
        board: {
          e3: { type: 'king', color: 'w' },
        },
        goals: ['e4', 'f5'],
        goalType: 'stars',
        trainingWheels: true,
      },
      {
        id: 'king-move-2',
        prompt: 'Safe Crossing! Reach the Golden Flag on c5 without entering the Rook’s Watch Zone!',
        speechHint: 'Look at the Starlight Rook on e7—it watches the whole e-lane! Step safely left to reach the flag on c5.',
        invalidHint: 'King Nibbles can only step 1 square safely—stay away from the Starlight Rook’s lane!',
        board: {
          d3: { type: 'king', color: 'w' },
          e7: { type: 'rook', color: 'b' },
        },
        goals: ['c5'],
        goalType: 'flag',
        trainingWheels: true,
      },
    ],
    capturePuzzles: [
      {
        id: 'king-cap-1',
        prompt: 'Take one step diagonally to boop the unguarded Starlight Pawn!',
        speechHint: 'Kings capture 1 step in any direction too, as long as the square is safe!',
        invalidHint: 'Step 1 square diagonally onto the Starlight Pawn at f5!',
        board: {
          e4: { type: 'king', color: 'w' },
          f5: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['f5'],
        trainingWheels: true,
      },
      {
        id: 'king-cap-2',
        prompt: 'Watch Zone Aha! One Starlight Pawn is guarded by a Rook, one is safe. Boop the safe Pawn!',
        speechHint: 'Careful! The Rook on e8 guards the Pawn on e5. Boop the unguarded Pawn on c5 instead!',
        invalidHint: 'Watch out! The Rook on e8 guards e5—King Nibbles must pick the safe Pawn on c5!',
        board: {
          d4: { type: 'king', color: 'w' },
          e5: { type: 'pawn', color: 'b', hasMoved: true },
          c5: { type: 'pawn', color: 'b', hasMoved: true },
          e8: { type: 'rook', color: 'b' },
        },
        captureTargets: ['c5'],
        trainingWheels: true,
      },
    ],
  },

  // ==================== 5. KNIGHT ====================
  {
    id: 'knight',
    pieceType: 'knight',
    title: 'Knight',
    nickname: 'Sir Bouncy',
    icon: '🐴',
    accent: '#06d6a0',
    story:
      'Wheee! Meet Sir Bouncy the Knight! He hops in a letter L—two steps straight and one step around the corner—and he is the ONLY chess friend who can JUMP right over other pieces! Every hop flips him from Light to Dark or Dark to Light!',
    rememberTip:
      'Knights hop in an L-shape (2 steps + 1 turn) and can JUMP right over anyone!',
    ahaRule: 'Color Flipper! Every Knight hop switches Light ↔ Dark squares!',
    demoBoard: {
      e4: { type: 'knight', color: 'w' },
    },
    demoFocusSquare: 'e4',
    movePuzzles: [
      {
        id: 'knight-move-1',
        prompt: 'Make a bouncy L-hop (2 up, 1 right) to grab the star on e6!',
        speechHint: 'Count 2 steps up and 1 step right like an L! Notice how Sir Bouncy flips square colors!',
        invalidHint: 'Knights hop in an L-shape: 2 squares one way, then 1 square around the corner!',
        board: {
          d4: { type: 'knight', color: 'w' },
        },
        goals: ['e6'],
        goalType: 'stars',
        trainingWheels: true,
      },
      {
        id: 'knight-move-2',
        prompt: 'Sir Bouncy is surrounded by friendly Pawns! JUMP right over them to the star on f5!',
        speechHint: 'Other pieces would be stuck, but Sir Bouncy jumps right over the Pawns to f5!',
        invalidHint: 'Hop 2 squares right and 1 square up over the Pawns to land on f5!',
        board: {
          d4: { type: 'knight', color: 'w' },
          d5: { type: 'pawn', color: 'w', hasMoved: true },
          e4: { type: 'pawn', color: 'w', hasMoved: true },
          e5: { type: 'pawn', color: 'w', hasMoved: true },
          c4: { type: 'pawn', color: 'w', hasMoved: true },
        },
        goals: ['f5'],
        goalType: 'stars',
        trainingWheels: true,
      },
    ],
    capturePuzzles: [
      {
        id: 'knight-cap-1',
        prompt: 'Hop in an L-shape to boop the Starlight Pawn on d5!',
        speechHint: 'Hop 2 up and 1 right in an L to boop the Starlight Pawn on d5!',
        invalidHint: 'Try an L-hop: 2 squares straight and 1 around the corner to d5!',
        board: {
          c3: { type: 'knight', color: 'w' },
          d5: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['d5'],
        trainingWheels: true,
      },
      {
        id: 'knight-cap-2',
        prompt: 'Jump right over the wall of friends to boop the Starlight Rook on d3!',
        speechHint: 'Hop 2 right and 1 up, leaping right over the Pawns to land on d3!',
        invalidHint: 'Knights jump over pieces in between—hop to d3 (2 right, 1 up)!',
        board: {
          b2: { type: 'knight', color: 'w' },
          c2: { type: 'pawn', color: 'w', hasMoved: true },
          c3: { type: 'pawn', color: 'w', hasMoved: true },
          b3: { type: 'pawn', color: 'w', hasMoved: true },
          d3: { type: 'rook', color: 'b' },
        },
        captureTargets: ['d3'],
        trainingWheels: true,
      },
    ],
  },

  // ==================== 6. PAWN ====================
  {
    id: 'pawn',
    pieceType: 'pawn',
    title: 'Pawn',
    nickname: 'Brave Little Pawn',
    icon: '♟️',
    accent: '#ffd166',
    story:
      'Meet Brave Little Pawn! Pawns march steadily forward 1 square at a time (or 2 squares on their very first turbo move from the starting row!). And here is their cool secret: to boop a rival, Pawns step ONE square diagonally forward!',
    rememberTip:
      'Pawns march straight forward (1 or 2 steps on their very first move!), and capture 1 square diagonally forward.',
    ahaRule: 'Move Straight, Capture Diagonally! Pawns never go backwards.',
    demoBoard: {
      e2: { type: 'pawn', color: 'w' },
      d3: { type: 'pawn', color: 'b', hasMoved: true },
    },
    demoFocusSquare: 'e2',
    movePuzzles: [
      {
        id: 'pawn-move-1',
        prompt: 'First-Move Turbo! Jump 2 squares forward from e2 to grab the star on e4!',
        speechHint: 'This Pawn has not moved yet on row 2! It can zoom 2 squares forward in one turbo step to e4!',
        invalidHint: 'Pawns only march straight forward (never sideways or backwards)!',
        board: {
          e2: { type: 'pawn', color: 'w', hasMoved: false },
        },
        goals: ['e4'],
        goalType: 'stars',
        trainingWheels: true,
      },
      {
        id: 'pawn-move-2',
        prompt: 'This Pawn already marched earlier! Step 1 square forward to grab the star.',
        speechHint: 'After its first move, a Pawn takes 1 steady step forward at a time!',
        invalidHint: 'Step 1 square straight ahead to d5!',
        board: {
          d4: { type: 'pawn', color: 'w', hasMoved: true },
        },
        goals: ['d5'],
        goalType: 'stars',
        trainingWheels: true,
      },
    ],
    capturePuzzles: [
      {
        id: 'pawn-cap-1',
        prompt: 'Uh-oh! A Starlight Pawn blocks e5 straight ahead. Boop the Pawn diagonally on f5!',
        speechHint: 'Pawns cannot capture straight ahead! Step 1 square diagonally forward to f5!',
        invalidHint: 'Remember the secret: Pawns capture 1 square diagonally forward—never straight ahead!',
        board: {
          e4: { type: 'pawn', color: 'w', hasMoved: true },
          e5: { type: 'pawn', color: 'b', hasMoved: true },
          f5: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['f5'],
        trainingWheels: true,
      },
      {
        id: 'pawn-cap-2',
        prompt: 'Step 1 square diagonally forward to boop the Starlight Pawn on b4!',
        speechHint: 'The square straight ahead is blocked, so boop diagonally left-up to b4!',
        invalidHint: 'Capture 1 square diagonally forward onto b4!',
        board: {
          c3: { type: 'pawn', color: 'w', hasMoved: true },
          c4: { type: 'pawn', color: 'b', hasMoved: true },
          b4: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['b4'],
        trainingWheels: true,
      },
    ],
  },

  // ==================== 7. GRAND MIX CHALLENGE ====================
  {
    id: 'grand-mix',
    pieceType: 'queen',
    title: 'Grand Mix',
    nickname: 'All-Star Quiz',
    icon: '🏆',
    accent: '#ffd93d',
    isGrandMix: true,
    story:
      'Time to show off everything you learned! Training wheels are OFF for the Grand Mix—move and boop with all 6 chess friends! Need a peek? Tap the Lightbulb Hint anytime.',
    rememberTip:
      'Think before you move! Ask: How does this piece move, and is the path open & safe?',
    ahaRule: 'No training wheels! You know all 6 pieces now!',
    puzzles: [
      {
        id: 'mix-rook',
        pieceLabel: 'Rook',
        prompt: 'Rook Check: Zoom Zoomy Tower to boop the open Starlight Pawn!',
        speechHint: 'Remember, Rooks roll straight and cannot jump over friends!',
        invalidHint: 'Oops! Rooks roll straight without jumping over friends.',
        board: {
          d3: { type: 'rook', color: 'w' },
          d6: { type: 'pawn', color: 'w', hasMoved: true },
          d7: { type: 'pawn', color: 'b', hasMoved: true },
          g3: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['g3'],
        trainingWheels: false,
      },
      {
        id: 'mix-bishop',
        pieceLabel: 'Bishop',
        prompt: 'Bishop Check: Glide Sparkle diagonally to grab the glowing star!',
        speechHint: 'Sparkle glides diagonally like an X on the same color squares.',
        invalidHint: 'Remember: Bishops glide diagonally like the letter X!',
        board: {
          b2: { type: 'bishop', color: 'w' },
        },
        goals: ['f6'],
        goalType: 'stars',
        trainingWheels: false,
      },
      {
        id: 'mix-queen',
        pieceLabel: 'Queen',
        prompt: 'Queen Check: Use Super Queen to boop the Starlight Knight!',
        speechHint: 'Super Queen glides straight or diagonally in all 8 directions!',
        invalidHint: 'Look for a straight or diagonal line to the Starlight Knight!',
        board: {
          c2: { type: 'queen', color: 'w' },
          g6: { type: 'knight', color: 'b' },
        },
        captureTargets: ['g6'],
        trainingWheels: false,
      },
      {
        id: 'mix-king',
        pieceLabel: 'King',
        prompt: 'King Safety Check: Boop the SAFE Starlight Pawn—watch out for the Bishop!',
        speechHint: 'Look diagonally from the Starlight Bishop on b7—it guards d5! Pick the safe Pawn!',
        invalidHint: 'Careful! That square is in a Watch Zone! Pick the safe adjacent square.',
        board: {
          d4: { type: 'king', color: 'w' },
          d5: { type: 'pawn', color: 'b', hasMoved: true },
          e4: { type: 'pawn', color: 'b', hasMoved: true },
          b7: { type: 'bishop', color: 'b' },
        },
        captureTargets: ['e4'],
        trainingWheels: false,
      },
      {
        id: 'mix-knight',
        pieceLabel: 'Knight',
        prompt: 'Knight Check: Hop Sir Bouncy in an L-shape over the Pawns to boop the Rook!',
        speechHint: 'Hop 2 squares and 1 around the corner—Knights jump right over everyone!',
        invalidHint: 'Try an L-shape hop (2 steps + 1 turn) right onto the Starlight Rook!',
        board: {
          c2: { type: 'knight', color: 'w' },
          c3: { type: 'pawn', color: 'w', hasMoved: true },
          d2: { type: 'pawn', color: 'w', hasMoved: true },
          d4: { type: 'rook', color: 'b' },
        },
        captureTargets: ['d4'],
        trainingWheels: false,
      },
      {
        id: 'mix-pawn',
        pieceLabel: 'Pawn',
        prompt: 'Pawn Check: Boop the Starlight Pawn using the Pawn’s diagonal secret!',
        speechHint: 'Remember: Pawns march straight, but capture 1 square diagonally forward!',
        invalidHint: 'Pawns cannot capture straight ahead—step 1 square diagonally forward!',
        board: {
          d4: { type: 'pawn', color: 'w', hasMoved: true },
          d5: { type: 'pawn', color: 'b', hasMoved: true },
          c5: { type: 'pawn', color: 'b', hasMoved: true },
        },
        captureTargets: ['c5'],
        trainingWheels: false,
      },
    ],
  },
]
