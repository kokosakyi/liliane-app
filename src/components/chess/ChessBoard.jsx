import { useEffect, useRef, useState } from 'react'
import { FILES, RANKS, isLightSquare } from '../../utils/chessEngine'
import { getBoardTheme } from '../../utils/chessLessons'
import ChessPiece from './ChessPiece'

function ChessBoard({
  board = {},
  boardTheme = 'chess-for-kids',
  pieceStyle = 'storybook',
  selectedSquare = null,
  legalMoves = [],
  legalCaptures = [],
  unsafeSquares = [],
  watchZoneSquares = [],
  goals = [],
  goalType = 'stars',
  showHints = true,
  demoHighlights = [],
  demoOrigin = null,
  lastBurstSquare = null,
  showWhiteOnRight = false,
  interactive = true,
  onSelectSquare,
  onAttemptMove,
  onInvalidAttempt,
}) {
  const theme = getBoardTheme(boardTheme)
  const boardGridRef = useRef(null)
  const dragStateRef = useRef(null)
  const [dragVisual, setDragVisual] = useState(null)

  const legalMoveSet = new Set(legalMoves)
  const legalCaptureSet = new Set(legalCaptures)
  const unsafeSet = new Set(unsafeSquares)
  const watchZoneSet = new Set(watchZoneSquares)
  const goalSet = new Set(goals)
  const demoHighlightSet = new Set(demoHighlights)

  // Clean up pointer listeners if unmounted mid-drag
  useEffect(() => {
    const handleWindowPointerMove = (e) => {
      const ds = dragStateRef.current
      if (!ds) return
      const dx = e.clientX - ds.startX
      const dy = e.clientY - ds.startY
      if (!ds.active && Math.hypot(dx, dy) > 6) {
        ds.active = true
      }
      if (ds.active) {
        setDragVisual({
          square: ds.fromSquare,
          piece: ds.piece,
          x: e.clientX,
          y: e.clientY,
        })
      }
    }

    const handleWindowPointerUp = (e) => {
      const ds = dragStateRef.current
      if (!ds) return
      dragStateRef.current = null
      const wasDragging = ds.active
      setDragVisual(null)

      if (!wasDragging) return

      const gridEl = boardGridRef.current
      if (!gridEl) return
      const rect = gridEl.getBoundingClientRect()
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        const col = Math.min(7, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * 8)))
        const row = Math.min(7, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * 8)))
        const targetSquare = `${FILES[col]}${RANKS[row]}`
        if (targetSquare !== ds.fromSquare) {
          onAttemptMove?.(ds.fromSquare, targetSquare)
        }
      }
    }

    window.addEventListener('pointermove', handleWindowPointerMove)
    window.addEventListener('pointerup', handleWindowPointerUp)
    window.addEventListener('pointercancel', handleWindowPointerUp)
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove)
      window.removeEventListener('pointerup', handleWindowPointerUp)
      window.removeEventListener('pointercancel', handleWindowPointerUp)
    }
  }, [onAttemptMove])

  const handleSquarePointerDown = (e, square, piece) => {
    if (!interactive) return
    if (piece && piece.color === 'w') {
      // Select white piece on press & prepare optional pointer drag
      onSelectSquare?.(square)
      dragStateRef.current = {
        fromSquare: square,
        piece,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
      }
    }
  }

  const handleSquareClick = (square) => {
    if (!interactive) return
    const piece = board[square]

    // Clicking another white piece switches selection
    if (piece && piece.color === 'w') {
      onSelectSquare?.(square)
      return
    }

    if (selectedSquare && square !== selectedSquare) {
      if (legalMoveSet.has(square) || legalCaptureSet.has(square)) {
        onAttemptMove?.(selectedSquare, square)
      } else {
        onInvalidAttempt?.(selectedSquare, square)
      }
      return
    }

    onSelectSquare?.(square)
  }

  return (
    <div
      className="chess-board-shell"
      style={{
        '--cb-light': theme.light,
        '--cb-dark': theme.dark,
        '--cb-frame': theme.frame,
        '--cb-coord': theme.coordText,
        '--cb-accent': theme.accent,
      }}
    >
      <div className="chess-board-frame">
        {/* Top File Labels */}
        <div className="cb-corner-spacer" />
        <div className="cb-files-row">
          {FILES.map((f) => (
            <span key={f} className="cb-coord-label">
              {f}
            </span>
          ))}
        </div>
        <div className="cb-corner-spacer" />

        {/* Left Rank Labels */}
        <div className="cb-ranks-col">
          {RANKS.map((r) => (
            <span key={r} className="cb-coord-label">
              {r}
            </span>
          ))}
        </div>

        {/* 8x8 Board Grid */}
        <div className="chess-board-grid" ref={boardGridRef} role="grid" aria-label="Chessboard">
          {RANKS.map((rank) =>
            FILES.map((file) => {
              const square = `${file}${rank}`
              const piece = board[square]
              const isLight = isLightSquare(square)
              const isSelected = selectedSquare === square
              const isLegalMove = showHints && legalMoveSet.has(square)
              const isLegalCapture = showHints && legalCaptureSet.has(square)
              const isUnsafe = unsafeSet.has(square)
              const isWatchZone = watchZoneSet.has(square)
              const hasGoal = goalSet.has(square)
              const isDemoHi = demoHighlightSet.has(square)
              const isDemoOrigin = demoOrigin === square
              const isBurst = lastBurstSquare === square
              const isBeingDragged = dragVisual?.square === square

              return (
                <button
                  key={square}
                  type="button"
                  data-square={square}
                  className={[
                    'cb-square',
                    isLight ? 'cb-light' : 'cb-dark',
                    isSelected ? 'cb-selected' : '',
                    isLegalCapture ? 'cb-capture-target' : '',
                    isWatchZone ? 'cb-watch-zone' : '',
                    isUnsafe && showHints ? 'cb-unsafe-king' : '',
                    isDemoHi ? 'cb-demo-hi' : '',
                    isDemoOrigin ? 'cb-demo-origin' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onPointerDown={(e) => handleSquarePointerDown(e, square, piece)}
                  onClick={() => handleSquareClick(square)}
                  aria-label={`Square ${square}${piece ? ` with ${piece.color === 'w' ? 'Sunny' : 'Starlight'} ${piece.type}` : ''}`}
                >
                  {/* Goal Star or Golden Flag */}
                  {hasGoal && !piece && (
                    <span className="cb-goal-token" aria-hidden="true">
                      {goalType === 'flag' ? '🚩' : '⭐'}
                    </span>
                  )}

                  {/* Legal Move Dot */}
                  {isLegalMove && !hasGoal && <span className="cb-legal-dot" aria-hidden="true" />}
                  {isLegalMove && hasGoal && <span className="cb-legal-ring" aria-hidden="true" />}

                  {/* Legal Capture Ring */}
                  {isLegalCapture && <span className="cb-capture-ring" aria-hidden="true" />}

                  {/* Demo Highlight Pulse */}
                  {isDemoHi && !piece && <span className="cb-demo-dot" aria-hidden="true" />}

                  {/* Watch-Zone Shield Icon */}
                  {isWatchZone && !piece && (
                    <span className="cb-watch-badge" aria-hidden="true">
                      🛡️
                    </span>
                  )}

                  {/* Chess Piece */}
                  {piece && !isBeingDragged && (
                    <div
                      className={`cb-piece-wrap ${
                        piece.color === 'w' && interactive ? 'cb-piece-movable' : ''
                      } ${isSelected ? 'cb-piece-selected' : ''}`}
                    >
                      <ChessPiece type={piece.type} color={piece.color} pieceStyle={pieceStyle} />
                    </div>
                  )}

                  {/* Sparkle Pop Burst */}
                  {isBurst && (
                    <span className="cb-burst-pop" aria-hidden="true">
                      ✨
                    </span>
                  )}

                  {/* White on the Right subtle callout on h1 */}
                  {showWhiteOnRight && square === 'h1' && (
                    <span className="cb-white-right-tag">White→Right</span>
                  )}
                </button>
              )
            }),
          )}
        </div>

        {/* Right Rank Labels */}
        <div className="cb-ranks-col">
          {RANKS.map((r) => (
            <span key={r} className="cb-coord-label">
              {r}
            </span>
          ))}
        </div>

        {/* Bottom File Labels */}
        <div className="cb-corner-spacer" />
        <div className="cb-files-row">
          {FILES.map((f) => (
            <span key={f} className="cb-coord-label">
              {f}
            </span>
          ))}
        </div>
        <div className="cb-corner-spacer" />
      </div>

      {/* Floating Dragged Piece */}
      {dragVisual && (
        <div
          className="cb-drag-ghost"
          style={{
            left: `${dragVisual.x}px`,
            top: `${dragVisual.y}px`,
          }}
        >
          <ChessPiece
            type={dragVisual.piece.type}
            color={dragVisual.piece.color}
            pieceStyle={pieceStyle}
          />
        </div>
      )}
    </div>
  )
}

export default ChessBoard
