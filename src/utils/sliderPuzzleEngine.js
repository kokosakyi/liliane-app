import { GRID_META } from './sliderPuzzleData.js'

/**
 * Pure sliding tile (Huarongdao) puzzle engine.
 * Board representation: array of length size*size where `size*size - 1` is EMPTY.
 */

export function getEmptyValue(size) {
  return size * size - 1
}

export function createSolvedBoard(size) {
  const total = size * size
  return Array.from({ length: total }, (_, idx) => idx)
}

export function isSolved(board) {
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== i) return false
  }
  return true
}

/**
 * Mathematical solvability invariant for N×N sliding puzzles
 * where empty slot starts/ends at bottom-right.
 * @param {number[]} board
 * @param {number} size
 */
export function isBoardSolvable(board, size) {
  const emptyVal = getEmptyValue(size)
  let inversions = 0
  for (let i = 0; i < board.length; i++) {
    if (board[i] === emptyVal) continue
    for (let j = i + 1; j < board.length; j++) {
      if (board[j] === emptyVal) continue
      if (board[i] > board[j]) inversions++
    }
  }

  if (size % 2 === 1) {
    return inversions % 2 === 0
  }

  const emptyIdx = board.indexOf(emptyVal)
  const emptyRowFromTop = Math.floor(emptyIdx / size)
  const emptyRowFromBottom = size - emptyRowFromTop
  // Solved state has 0 inversions (even) and emptyRowFromBottom = 1 (odd).
  // Invariant: (inversions + emptyRowFromBottom) is odd.
  return (inversions + emptyRowFromBottom) % 2 === 1
}

export function getAdjacentIndices(emptyIdx, size) {
  const row = Math.floor(emptyIdx / size)
  const col = emptyIdx % size
  const neighbors = []
  if (row > 0) neighbors.push(emptyIdx - size)
  if (row < size - 1) neighbors.push(emptyIdx + size)
  if (col > 0) neighbors.push(emptyIdx - 1)
  if (col < size - 1) neighbors.push(emptyIdx + 1)
  return neighbors
}

export function canSlideTileAt(board, tileIdx, size) {
  const emptyIdx = board.indexOf(getEmptyValue(size))
  if (tileIdx < 0 || tileIdx >= board.length || tileIdx === emptyIdx) {
    return false
  }
  const tileRow = Math.floor(tileIdx / size)
  const tileCol = tileIdx % size
  const emptyRow = Math.floor(emptyIdx / size)
  const emptyCol = emptyIdx % size
  return tileRow === emptyRow || tileCol === emptyCol
}

/**
 * Slides the tile at `tileIdx` (and any intervening tiles in the same row/column)
 * toward the empty slot, placing EMPTY at `tileIdx`.
 * @param {number[]} board
 * @param {number} tileIdx
 * @param {number} size
 */
export function slideTileAt(board, tileIdx, size) {
  if (!canSlideTileAt(board, tileIdx, size)) {
    return { moved: false, nextBoard: board, stepsMoved: 0 }
  }

  const emptyVal = getEmptyValue(size)
  const emptyIdx = board.indexOf(emptyVal)
  const tileRow = Math.floor(tileIdx / size)
  const tileCol = tileIdx % size
  const emptyRow = Math.floor(emptyIdx / size)
  const emptyCol = emptyIdx % size

  const nextBoard = [...board]
  let stepsMoved = 0

  if (tileRow === emptyRow) {
    const step = tileCol < emptyCol ? -1 : 1
    stepsMoved = Math.abs(emptyCol - tileCol)
    for (let c = emptyCol; c !== tileCol; c += step) {
      const targetIdx = emptyRow * size + c
      const sourceIdx = emptyRow * size + (c + step)
      nextBoard[targetIdx] = nextBoard[sourceIdx]
    }
    nextBoard[tileIdx] = emptyVal
  } else {
    const step = tileRow < emptyRow ? -1 : 1
    stepsMoved = Math.abs(emptyRow - tileRow)
    for (let r = emptyRow; r !== tileRow; r += step) {
      const targetIdx = r * size + emptyCol
      const sourceIdx = (r + step) * size + emptyCol
      nextBoard[targetIdx] = nextBoard[sourceIdx]
    }
    nextBoard[tileIdx] = emptyVal
  }

  return { moved: true, nextBoard, stepsMoved }
}

/**
 * Slides a single adjacent tile in the given physical direction into the empty slot.
 * e.g., 'up' moves the tile below the empty slot upward into the empty slot.
 * @param {number[]} board
 * @param {'up' | 'down' | 'left' | 'right'} direction
 * @param {number} size
 */
export function slideByDirection(board, direction, size) {
  const emptyIdx = board.indexOf(getEmptyValue(size))
  const emptyRow = Math.floor(emptyIdx / size)
  const emptyCol = emptyIdx % size

  let sourceIdx = -1
  if (direction === 'up' && emptyRow < size - 1) {
    sourceIdx = emptyIdx + size
  } else if (direction === 'down' && emptyRow > 0) {
    sourceIdx = emptyIdx - size
  } else if (direction === 'left' && emptyCol < size - 1) {
    sourceIdx = emptyIdx + 1
  } else if (direction === 'right' && emptyCol > 0) {
    sourceIdx = emptyIdx - 1
  }

  if (sourceIdx === -1) {
    return { moved: false, nextBoard: board, stepsMoved: 0 }
  }
  return slideTileAt(board, sourceIdx, size)
}

function swapIndices(board, a, b) {
  const next = [...board]
  const tmp = next[a]
  next[a] = next[b]
  next[b] = tmp
  return next
}

/**
 * Exact BFS scramble for 2×2 (12 total reachable states, max shortest distance 6).
 */
function scrambleTwoByTwo(targetMoves) {
  const size = 2
  const solved = createSolvedBoard(size)
  const clamped = Math.max(1, Math.min(targetMoves, 6))

  const queue = [{ board: solved, dist: 0, emptyHistory: [getEmptyValue(size)] }]
  const visited = new Set([solved.join(',')])
  const statesByDist = new Map([[0, queue[0]]])
  const allByDist = new Map()

  let head = 0
  while (head < queue.length) {
    const current = queue[head++]
    const emptyIdx = current.board.indexOf(getEmptyValue(size))
    const neighbors = getAdjacentIndices(emptyIdx, size)

    for (const neighborIdx of neighbors) {
      const nextBoard = swapIndices(current.board, emptyIdx, neighborIdx)
      const key = nextBoard.join(',')
      if (visited.has(key)) continue
      visited.add(key)
      const nextDist = current.dist + 1
      const entry = {
        board: nextBoard,
        dist: nextDist,
        emptyHistory: [...current.emptyHistory, neighborIdx],
      }
      queue.push(entry)
      statesByDist.set(nextDist, entry)
      if (!allByDist.has(nextDist)) allByDist.set(nextDist, [])
      allByDist.get(nextDist).push(entry)
    }
  }

  let dist = clamped
  while (dist > 1 && (!allByDist.has(dist) || allByDist.get(dist).length === 0)) {
    dist--
  }
  const candidates = allByDist.get(dist) || [statesByDist.get(1)]
  const chosen = candidates[Math.floor(Math.random() * candidates.length)]

  return {
    board: chosen.board,
    appliedSlides: chosen.dist,
    scrambleEmptyHistory: chosen.emptyHistory,
  }
}

/**
 * Scrambles a size×size board in at most `maxSlides` legal single-tile slides from solved.
 * Guarantees solvability within `<= maxSlides` moves and guarantees `!isSolved(board)`.
 * @param {number} size
 * @param {number} maxSlides
 */
export function scrambleBoard(size, maxSlides) {
  const cap = GRID_META[size]?.maxSlidesCap ?? size * size * 4
  const targetMoves = Math.max(1, Math.min(Math.round(maxSlides || 1), cap))

  if (size === 2) {
    return scrambleTwoByTwo(targetMoves)
  }

  const emptyVal = getEmptyValue(size)

  for (let attempt = 0; attempt < 10; attempt++) {
    let board = createSolvedBoard(size)
    let emptyIdx = emptyVal
    let prevEmptyIdx = -1
    const visited = new Set([board.join(',')])
    const scrambleEmptyHistory = [emptyIdx]

    for (let step = 0; step < targetMoves; step++) {
      const neighbors = getAdjacentIndices(emptyIdx, size).filter(
        (n) => n !== prevEmptyIdx,
      )
      const unvisitedChoices = neighbors.filter((n) => {
        const candidate = swapIndices(board, emptyIdx, n)
        return !visited.has(candidate.join(','))
      })

      const pool = unvisitedChoices.length > 0 ? unvisitedChoices : neighbors
      const chosenIdx = pool[Math.floor(Math.random() * pool.length)]

      board = swapIndices(board, emptyIdx, chosenIdx)
      visited.add(board.join(','))
      prevEmptyIdx = emptyIdx
      emptyIdx = chosenIdx
      scrambleEmptyHistory.push(emptyIdx)
    }

    if (!isSolved(board)) {
      return {
        board,
        appliedSlides: targetMoves,
        scrambleEmptyHistory,
      }
    }
  }

  // Defensive fallback: 1 legal slide guarantees non-solved state
  const solved = createSolvedBoard(size)
  const neighbors = getAdjacentIndices(emptyVal, size)
  const chosenIdx = neighbors[0]
  return {
    board: swapIndices(solved, emptyVal, chosenIdx),
    appliedSlides: 1,
    scrambleEmptyHistory: [emptyVal, chosenIdx],
  }
}
