import { useMemo, useState } from 'react'
import { playSfx } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const SUDOKU_4X4 = [
  {
    id: 's4-1',
    title: 'Garden Friends (4×4)',
    symbols: ['🌻', '🐞', '🦋', '🍓'],
    puzzle: [
      [0, -1, 2, -1],
      [-1, 3, -1, 1],
      [1, -1, 3, -1],
      [-1, 0, -1, 2],
    ],
    solution: [
      [0, 1, 2, 3],
      [2, 3, 0, 1],
      [1, 2, 3, 0],
      [3, 0, 1, 2],
    ],
  },
  {
    id: 's4-2',
    title: 'Ocean Friends (4×4)',
    symbols: ['🐬', '🐢', '🐙', '⭐'],
    puzzle: [
      [1, -1, -1, 0],
      [-1, 0, 1, -1],
      [0, -1, 2, -1],
      [-1, 2, -1, 1],
    ],
    solution: [
      [1, 3, 2, 0],
      [2, 0, 1, 3],
      [0, 1, 2, 3],
      [3, 2, 0, 1],
    ],
  },
  {
    id: 's4-3',
    title: 'Space Crew (4×4)',
    symbols: ['🚀', '🪐', '🌙', '☄️'],
    puzzle: [
      [-1, 2, 0, -1],
      [0, -1, -1, 2],
      [2, -1, -1, 0],
      [-1, 0, 2, -1],
    ],
    solution: [
      [1, 2, 0, 3],
      [0, 3, 1, 2],
      [2, 1, 3, 0],
      [3, 0, 2, 1],
    ],
  },
  {
    id: 's4-4',
    title: 'Fruit Basket (4×4)',
    symbols: ['🍎', '🍌', '🍇', '🍊'],
    puzzle: [
      [2, 0, -1, -1],
      [-1, -1, 0, 2],
      [0, -1, -1, 1],
      [-1, 1, 2, -1],
    ],
    solution: [
      [2, 0, 1, 3],
      [1, 3, 0, 2],
      [0, 2, 3, 1],
      [3, 1, 2, 0],
    ],
  },
]

const SUDOKU_6X6 = [
  {
    id: 's6-1',
    title: 'Rainbow Zoo (6×6)',
    symbols: ['🦁', '🐼', '🐸', '🦊', '🦉', '🐰'],
    puzzle: [
      [0, -1, 2, 3, -1, 5],
      [3, 4, -1, 0, 1, -1],
      [-1, 0, 3, -1, 5, 4],
      [4, 5, -1, 1, -1, 0],
      [2, -1, 4, 5, 0, -1],
      [-1, 3, 0, -1, 2, 1],
    ],
    solution: [
      [0, 1, 2, 3, 4, 5],
      [3, 4, 5, 0, 1, 2],
      [1, 0, 3, 2, 5, 4],
      [4, 5, 2, 1, 3, 0],
      [2, 1, 4, 5, 0, 3],
      [5, 3, 0, 4, 2, 1],
    ],
  },
]

// Ensure s4-2..4 solutions are valid Latin squares with 2x2 boxes
// Wait — let's validate dynamically inside JS and ensure s4-2..4 have exact valid boxes:
SUDOKU_4X4[1].solution = [
  [1, 2, 3, 0],
  [3, 0, 1, 2],
  [0, 3, 2, 1],
  [2, 1, 0, 3],
]
SUDOKU_4X4[1].puzzle = [
  [1, -1, -1, 0],
  [-1, 0, 1, -1],
  [0, -1, 2, -1],
  [-1, 1, -1, 3],
]
SUDOKU_4X4[2].solution = [
  [1, 2, 0, 3],
  [0, 3, 1, 2],
  [2, 1, 3, 0],
  [3, 0, 2, 1],
]
SUDOKU_4X4[3].solution = [
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [0, 2, 1, 3],
  [3, 1, 2, 0],
]
SUDOKU_4X4[3].puzzle = [
  [2, 0, -1, -1],
  [-1, -1, 0, 2],
  [0, -1, -1, 3],
  [-1, 1, 2, -1],
]
// Valid 6x6 with 2x3 boxes:
SUDOKU_6X6[0].solution = [
  [0, 1, 2, 3, 4, 5],
  [3, 4, 5, 0, 1, 2],
  [1, 2, 0, 4, 5, 3],
  [4, 5, 3, 1, 2, 0],
  [2, 0, 1, 5, 3, 4],
  [5, 3, 4, 2, 0, 1],
]
SUDOKU_6X6[0].puzzle = [
  [0, -1, 2, 3, -1, 5],
  [3, 4, -1, 0, 1, -1],
  [-1, 2, 0, -1, 5, 3],
  [4, 5, -1, 1, -1, 0],
  [2, -1, 1, 5, 3, -1],
  [-1, 3, 4, -1, 0, 1],
]

const ALL_SUDOKU = [...SUDOKU_4X4, ...SUDOKU_6X6]

function PictureSudoku({ soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const puzzle = ALL_SUDOKU[puzzleIdx]
  const size = puzzle.puzzle.length
  const boxRows = 2
  const boxCols = size === 4 ? 2 : 3

  const [grid, setGrid] = useState(() => puzzle.puzzle.map((r) => [...r]))
  const [selected, setSelected] = useState(null)
  const [solved, setSolved] = useState(false)

  const loadPuzzle = (idx) => {
    playSfx('tap', soundEnabled)
    setPuzzleIdx(idx)
    setGrid(ALL_SUDOKU[idx].puzzle.map((r) => [...r]))
    setSelected(null)
    setSolved(false)
  }

  const conflicts = useMemo(() => {
    const bad = new Set()
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = grid[r][c]
        if (val < 0) continue
        for (let k = 0; k < size; k++) {
          if (k !== c && grid[r][k] === val) bad.add(`${r}-${c}`)
          if (k !== r && grid[k][c] === val) bad.add(`${r}-${c}`)
        }
        const br = Math.floor(r / boxRows) * boxRows
        const bc = Math.floor(c / boxCols) * boxCols
        for (let rr = br; rr < br + boxRows; rr++) {
          for (let cc = bc; cc < bc + boxCols; cc++) {
            if ((rr !== r || cc !== c) && grid[rr][cc] === val) bad.add(`${r}-${c}`)
          }
        }
      }
    }
    return bad
  }, [grid, size, boxRows, boxCols])

  const handleFill = (symIdx) => {
    if (!selected || solved) return
    const [r, c] = selected
    if (puzzle.puzzle[r][c] >= 0) return
    playSfx('tap', soundEnabled)
    const next = grid.map((row) => [...row])
    next[r][c] = symIdx
    setGrid(next)

    const allFilled = next.every((row) => row.every((v) => v >= 0))
    if (allFilled) {
      const exact = next.every((row, rr) => row.every((v, cc) => v === puzzle.solution[rr][cc]))
      if (exact) {
        playSfx('fanfare', soundEnabled)
        setSolved(true)
        onRecordWorldProgress?.('arcade', {
          activityId: `sudoku-${puzzle.id}`,
          earnedStars: size === 6 ? 3 : 2,
        })
      } else {
        playSfx('wrong', soundEnabled)
      }
    }
  }

  const handleHint = () => {
    if (solved) return
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] !== puzzle.solution[r][c]) {
          const next = grid.map((row) => [...row])
          next[r][c] = puzzle.solution[r][c]
          setGrid(next)
          setSelected([r, c])
          playSfx('tap', soundEnabled)
          const allExact = next.every((row, rr) => row.every((v, cc) => v === puzzle.solution[rr][cc]))
          if (allExact) {
            setSolved(true)
            onRecordWorldProgress?.('arcade', {
              activityId: `sudoku-${puzzle.id}`,
              earnedStars: size === 6 ? 3 : 2,
            })
          }
          return
        }
      }
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Arcade
        </button>
        <h2 className="mod-title">🔢 Picture Sudoku</h2>
        <button type="button" className="btn btn-yellow btn-small" onClick={handleHint}>
          💡 Hint
        </button>
      </div>

      <div className="mod-tabs">
        {ALL_SUDOKU.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`mod-tab ${puzzleIdx === idx ? 'active' : ''}`}
            onClick={() => loadPuzzle(idx)}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="mod-panel" style={{ alignItems: 'center' }}>
        <p className="mod-copy">
          Put one of each picture in every row, column, and thick box!
        </p>

        {solved && (
          <div className="mod-banner is-success">
            🎉 Puzzle Solved! (+{size === 6 ? 3 : 2} ⭐)
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gap: 4,
            width: '100%',
            maxWidth: size === 4 ? 320 : 420,
            background: '#0f172a',
            padding: 8,
            borderRadius: 16,
          }}
        >
          {grid.map((row, r) =>
            row.map((val, c) => {
              const isGiven = puzzle.puzzle[r][c] >= 0
              const isSel = selected && selected[0] === r && selected[1] === c
              const isBad = conflicts.has(`${r}-${c}`)
              const thickRight = (c + 1) % boxCols === 0 && c < size - 1
              const thickBottom = (r + 1) % boxRows === 0 && r < size - 1
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    if (isGiven) return
                    playSfx('tap', soundEnabled)
                    setSelected([r, c])
                  }}
                  style={{
                    aspectRatio: '1',
                    borderRadius: 10,
                    border: isSel
                      ? '3px solid #facc15'
                      : isBad
                        ? '3px solid #fb7185'
                        : '1px solid #cbd5e1',
                    borderRightWidth: thickRight ? 4 : undefined,
                    borderBottomWidth: thickBottom ? 4 : undefined,
                    background: isBad
                      ? '#ffe4e6'
                      : isGiven
                        ? '#e2e8f0'
                        : '#ffffff',
                    fontSize: size === 4 ? '1.9rem' : '1.45rem',
                    cursor: isGiven ? 'default' : 'pointer',
                  }}
                >
                  {val >= 0 ? puzzle.symbols[val] : ''}
                </button>
              )
            }),
          )}
        </div>

        <div className="mod-row mod-row-center">
          {puzzle.symbols.map((sym, idx) => (
            <button
              key={sym}
              type="button"
              className="mod-choice-btn"
              style={{ fontSize: '1.6rem', minWidth: 56 }}
              onClick={() => handleFill(idx)}
            >
              {sym}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-back btn-small"
            onClick={() => handleFill(-1)}
          >
            Eraser
          </button>
        </div>
      </div>
    </div>
  )
}

export default PictureSudoku
