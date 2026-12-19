// Pure deterministic chess rules & board coordinate helpers for Chess Academy

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1']

/**
 * Convert algebraic square ('e4') to board matrix coords ({ row: 0..7, col: 0..7 })
 * row 0 = rank 8 (top), row 7 = rank 1 (bottom)
 */
export function squareToCoords(square) {
  if (!square || square.length !== 2) return null
  const col = FILES.indexOf(square[0].toLowerCase())
  const row = RANKS.indexOf(square[1])
  if (col === -1 || row === -1) return null
  return { row, col }
}

/**
 * Convert { row, col } back to algebraic square ('a1'..'h8')
 */
export function coordsToSquare(row, col) {
  if (row < 0 || row > 7 || col < 0 || col > 7) return null
  return `${FILES[col]}${RANKS[row]}`
}

/**
 * Standard chessboard polarity: a1 is dark, h1 is light ("White on the Right!")
 */
export function isLightSquare(square) {
  const coords = squareToCoords(square)
  if (!coords) return true
  return (coords.row + coords.col) % 2 === 0
}

export function getEnemyColor(color) {
  return color === 'w' ? 'b' : 'w'
}

const ROOK_DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]

const BISHOP_DIRS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
]

const QUEEN_DIRS = [...ROOK_DIRS, ...BISHOP_DIRS]

const KNIGHT_OFFSETS = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
]

const KING_OFFSETS = QUEEN_DIRS

/**
 * Return squares attacked (threatened/controlled) by a single piece on `fromSquare`.
 * Note: Pawns attack diagonally forward only, even if empty.
 */
export function getPieceAttackedSquares(board, fromSquare) {
  const piece = board?.[fromSquare]
  if (!piece) return []
  const coords = squareToCoords(fromSquare)
  if (!coords) return []
  const { row, col } = coords
  const attacked = []

  if (piece.type === 'pawn') {
    const dir = piece.color === 'w' ? -1 : 1
    for (const dc of [-1, 1]) {
      const sq = coordsToSquare(row + dir, col + dc)
      if (sq) attacked.push(sq)
    }
    return attacked
  }

  if (piece.type === 'knight') {
    for (const [dr, dc] of KNIGHT_OFFSETS) {
      const sq = coordsToSquare(row + dr, col + dc)
      if (sq) attacked.push(sq)
    }
    return attacked
  }

  if (piece.type === 'king') {
    for (const [dr, dc] of KING_OFFSETS) {
      const sq = coordsToSquare(row + dr, col + dc)
      if (sq) attacked.push(sq)
    }
    return attacked
  }

  const dirs =
    piece.type === 'rook'
      ? ROOK_DIRS
      : piece.type === 'bishop'
        ? BISHOP_DIRS
        : QUEEN_DIRS

  for (const [dr, dc] of dirs) {
    let r = row + dr
    let c = col + dc
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const sq = coordsToSquare(r, c)
      attacked.push(sq)
      if (board[sq]) break // Ray stops at first blocking piece (inclusive)
      r += dr
      c += dc
    }
  }

  return attacked
}

/**
 * Return Set of all squares attacked by any piece of `attackerColor`.
 */
export function getAttackedSquares(board, attackerColor) {
  const set = new Set()
  if (!board) return set
  for (const [sq, piece] of Object.entries(board)) {
    if (piece?.color === attackerColor) {
      for (const targetSq of getPieceAttackedSquares(board, sq)) {
        set.add(targetSq)
      }
    }
  }
  return set
}

/**
 * Return array of squares occupied by `attackerColor` that attack `targetSquare`.
 */
export function getAttackingSources(board, targetSquare, attackerColor) {
  const sources = []
  if (!board || !targetSquare) return sources
  for (const [sq, piece] of Object.entries(board)) {
    if (piece?.color === attackerColor) {
      const attacked = getPieceAttackedSquares(board, sq)
      if (attacked.includes(targetSquare)) {
        sources.push(sq)
      }
    }
  }
  return sources
}

/**
 * Compute legal moves, legal captures, and unsafe King squares for `fromSquare`.
 * @param {Record<string, { type: string, color: 'w'|'b', hasMoved?: boolean }>} board
 * @param {string} fromSquare
 * @param {{ allowPawnDouble?: boolean, enforceKingSafety?: boolean }} options
 */
export function getLegalMoves(
  board,
  fromSquare,
  { allowPawnDouble = true, enforceKingSafety = true } = {},
) {
  const piece = board?.[fromSquare]
  if (!piece) return { moves: [], captures: [], unsafeKingMoves: [] }
  const coords = squareToCoords(fromSquare)
  if (!coords) return { moves: [], captures: [], unsafeKingMoves: [] }

  const { row, col } = coords
  const enemy = getEnemyColor(piece.color)
  const moves = []
  const captures = []
  const unsafeKingMoves = []

  if (piece.type === 'pawn') {
    const dir = piece.color === 'w' ? -1 : 1
    const startRow = piece.color === 'w' ? 6 : 1

    const oneStep = coordsToSquare(row + dir, col)
    if (oneStep && !board[oneStep]) {
      moves.push(oneStep)
      const twoStep = coordsToSquare(row + dir * 2, col)
      if (
        allowPawnDouble &&
        row === startRow &&
        !piece.hasMoved &&
        twoStep &&
        !board[twoStep]
      ) {
        moves.push(twoStep)
      }
    }

    for (const dc of [-1, 1]) {
      const diag = coordsToSquare(row + dir, col + dc)
      if (diag && board[diag]?.color === enemy) {
        captures.push(diag)
      }
    }
    return { moves, captures, unsafeKingMoves }
  }

  if (piece.type === 'knight') {
    for (const [dr, dc] of KNIGHT_OFFSETS) {
      const sq = coordsToSquare(row + dr, col + dc)
      if (!sq) continue
      const occupant = board[sq]
      if (!occupant) moves.push(sq)
      else if (occupant.color === enemy) captures.push(sq)
    }
    return { moves, captures, unsafeKingMoves }
  }

  if (piece.type === 'king') {
    for (const [dr, dc] of KING_OFFSETS) {
      const sq = coordsToSquare(row + dr, col + dc)
      if (!sq) continue
      const occupant = board[sq]
      if (occupant && occupant.color === piece.color) continue

      if (enforceKingSafety) {
        const simulated = { ...board }
        delete simulated[fromSquare]
        simulated[sq] = { ...piece, hasMoved: true }
        const attackers = getAttackingSources(simulated, sq, enemy)
        if (attackers.length > 0) {
          unsafeKingMoves.push({ square: sq, attackers })
          continue
        }
      }

      if (!occupant) moves.push(sq)
      else if (occupant.color === enemy) captures.push(sq)
    }
    return { moves, captures, unsafeKingMoves }
  }

  const dirs =
    piece.type === 'rook'
      ? ROOK_DIRS
      : piece.type === 'bishop'
        ? BISHOP_DIRS
        : QUEEN_DIRS

  for (const [dr, dc] of dirs) {
    let r = row + dr
    let c = col + dc
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const sq = coordsToSquare(r, c)
      const occupant = board[sq]
      if (!occupant) {
        moves.push(sq)
      } else {
        if (occupant.color === enemy) {
          captures.push(sq)
        }
        break
      }
      r += dr
      c += dc
    }
  }

  return { moves, captures, unsafeKingMoves }
}

/**
 * Return intermediate squares along a straight/diagonal ray from `from` to `to` (excluding `from`, including `to`).
 */
export function getSlideRaySquares(from, to) {
  const a = squareToCoords(from)
  const b = squareToCoords(to)
  if (!a || !b) return []
  const dr = Math.sign(b.row - a.row)
  const dc = Math.sign(b.col - a.col)
  const rowDiff = Math.abs(b.row - a.row)
  const colDiff = Math.abs(b.col - a.col)
  const isStraight = dr === 0 || dc === 0
  const isDiag = rowDiff === colDiff
  if (!isStraight && !isDiag) return []

  const path = []
  let r = a.row + dr
  let c = a.col + dc
  while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
    const sq = coordsToSquare(r, c)
    path.push(sq)
    if (sq === to) break
    r += dr
    c += dc
  }
  return path
}

/**
 * Return the L-shape stepping squares for a Knight move (2 steps along long axis, 1 turn).
 */
export function getKnightLPath(from, to) {
  const a = squareToCoords(from)
  const b = squareToCoords(to)
  if (!a || !b) return []
  const dr = b.row - a.row
  const dc = b.col - a.col
  const valid =
    (Math.abs(dr) === 2 && Math.abs(dc) === 1) ||
    (Math.abs(dr) === 1 && Math.abs(dc) === 2)
  if (!valid) return []

  if (Math.abs(dr) === 2) {
    const stepR = Math.sign(dr)
    return [
      coordsToSquare(a.row + stepR, a.col),
      coordsToSquare(a.row + stepR * 2, a.col),
      to,
    ]
  }
  const stepC = Math.sign(dc)
  return [
    coordsToSquare(a.row, a.col + stepC),
    coordsToSquare(a.row, a.col + stepC * 2),
    to,
  ]
}

export function isSquareAttackedBy(board, square, attackerColor) {
  return getAttackedSquares(board, attackerColor).has(square)
}

export function findKingSquare(board, color) {
  for (const [sq, piece] of Object.entries(board || {})) {
    if (piece?.type === 'king' && piece?.color === color) return sq
  }
  return null
}

export function isKingInCheck(board, color) {
  const kingSq = findKingSquare(board, color)
  if (!kingSq) return false
  return isSquareAttackedBy(board, kingSq, getEnemyColor(color))
}

export function simulateMove(board, fromSq, toSq) {
  const next = {}
  for (const [sq, p] of Object.entries(board || {})) {
    next[sq] = { ...p }
  }
  const piece = next[fromSq]
  if (!piece) return next
  delete next[fromSq]
  next[toSq] = { ...piece, hasMoved: true }
  return next
}

export function getSafeLegalMoves(board, fromSquare) {
  const piece = board?.[fromSquare]
  if (!piece) return { moves: [], captures: [] }
  const { moves, captures } = getLegalMoves(board, fromSquare)
  const safeMoves = moves.filter((to) => {
    const next = simulateMove(board, fromSquare, to)
    return !isKingInCheck(next, piece.color)
  })
  const safeCaptures = captures.filter((to) => {
    const next = simulateMove(board, fromSquare, to)
    return !isKingInCheck(next, piece.color)
  })
  return { moves: safeMoves, captures: safeCaptures }
}

export function hasAnyLegalMove(board, color) {
  for (const [sq, piece] of Object.entries(board || {})) {
    if (piece?.color !== color) continue
    const { moves, captures } = getSafeLegalMoves(board, sq)
    if (moves.length > 0 || captures.length > 0) return true
  }
  return false
}

export function isCheckmate(board, color) {
  return isKingInCheck(board, color) && !hasAnyLegalMove(board, color)
}

const BOT_VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 100 }

/**
 * Kid-friendly bot move picker for Lesson 6 mini-games (prefers captures or forward advances).
 */
export function pickKidBotMove(board, color = 'b', difficulty = 'gentle') {
  const candidates = []
  for (const [sq, piece] of Object.entries(board || {})) {
    if (piece?.color !== color) continue
    const { moves, captures } = getLegalMoves(board, sq)
    for (const to of captures) {
      const target = board[to]
      candidates.push({ from: sq, to, capture: true, value: BOT_VALUES[target?.type] || 1 })
    }
    for (const to of moves) {
      const fromC = squareToCoords(sq)
      const toC = squareToCoords(to)
      const advance = color === 'b' ? toC.row - fromC.row : fromC.row - toC.row
      candidates.push({ from: sq, to, capture: false, value: advance * 0.25 })
    }
  }
  if (candidates.length === 0) return null
  if (difficulty === 'gentle') {
    const goodCaptures = candidates.filter((c) => c.capture)
    if (goodCaptures.length > 0 && Math.random() < 0.55) {
      return goodCaptures[Math.floor(Math.random() * goodCaptures.length)]
    }
    return candidates[Math.floor(Math.random() * candidates.length)]
  }
  candidates.sort((a, b) => b.value - a.value)
  const topSlice = candidates.slice(0, Math.min(3, candidates.length))
  return topSlice[Math.floor(Math.random() * topSlice.length)]
}
