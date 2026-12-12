import { useRef } from 'react'
import {
  ALPHABET_TILES,
  NUMBER_WORDS,
  getPastelTileColor,
} from '../../utils/sliderPuzzleData'
import { canSlideTileAt, getEmptyValue } from '../../utils/sliderPuzzleEngine'

const PUZZLE_BADGE_LETTERS = [
  { ch: 'P', bg: '#aee2de' },
  { ch: 'U', bg: '#bcd3ee' },
  { ch: 'Z', bg: '#b9b3ec' },
  { ch: 'Z', bg: '#f6dc8d' },
  { ch: 'L', bg: '#f4b4b4' },
  { ch: 'E', bg: '#aee2de' },
]

function TileContent({ puzzle, tileValue, size, showTileNumbers }) {
  if (puzzle.type === 'numbers') {
    const num = tileValue + 1
    return (
      <div className="slider-classic-inner">
        <span className="slider-classic-main">{num}</span>
        <span className="slider-classic-sub">{NUMBER_WORDS[tileValue] || ''}</span>
      </div>
    )
  }

  if (puzzle.type === 'alphabets') {
    const item = ALPHABET_TILES[tileValue] || {
      upper: String.fromCharCode(65 + tileValue),
      lower: String.fromCharCode(97 + tileValue),
      word: '',
      emoji: '',
    }
    return (
      <div className="slider-classic-inner slider-alpha-inner">
        <span className="slider-classic-main">
          {item.upper}
          <span className="slider-alpha-lower">{item.lower}</span>
        </span>
        <span className="slider-classic-sub">
          {item.emoji} {size <= 4 ? item.word : ''}
        </span>
      </div>
    )
  }

  // Image tile: dynamically sliced from square 1:1 image
  const homeRow = Math.floor(tileValue / size)
  const homeCol = tileValue % size
  const posX = (homeCol / (size - 1)) * 100
  const posY = (homeRow / (size - 1)) * 100

  return (
    <>
      <div
        className="slider-image-slice"
        style={{
          backgroundImage: `url(${puzzle.image})`,
          backgroundSize: `${size * 100}% ${size * 100}%`,
          backgroundPosition: `${posX}% ${posY}%`,
        }}
      />
      {showTileNumbers && (
        <span className="slider-corner-badge" aria-hidden="true">
          {tileValue + 1}
        </span>
      )}
    </>
  )
}

function SliderBoard({
  puzzle,
  board,
  size,
  isSolved,
  isPeeking,
  showTileNumbers,
  onSlideTile,
  onSlideDirection,
}) {
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)

  const emptyVal = getEmptyValue(size)
  const emptyIdx = board.indexOf(emptyVal)
  const emptyRow = Math.floor(emptyIdx / size)
  const emptyCol = emptyIdx % size

  const total = size * size
  const tileValues = Array.from({ length: total - 1 }, (_, i) => i)

  const handlePointerDown = (e, slotIdx) => {
    if (isSolved || isPeeking) return
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      slotIdx,
    }
  }

  const handlePointerUp = (e) => {
    const start = dragRef.current
    dragRef.current = null
    if (!start || isSolved || isPeeking) return

    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    const dist = Math.hypot(dx, dy)
    if (dist < 18) return

    const { slotIdx } = start
    if (!canSlideTileAt(board, slotIdx, size)) return

    const tileRow = Math.floor(slotIdx / size)
    const tileCol = slotIdx % size

    let matchesDirection = false
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (tileRow === emptyRow) {
        matchesDirection =
          (dx > 0 && tileCol < emptyCol) || (dx < 0 && tileCol > emptyCol)
      }
    } else if (tileCol === emptyCol) {
      matchesDirection =
        (dy > 0 && tileRow < emptyRow) || (dy < 0 && tileRow > emptyRow)
    }

    if (matchesDirection) {
      suppressClickRef.current = true
      onSlideTile?.(slotIdx)
      setTimeout(() => {
        suppressClickRef.current = false
      }, 60)
    }
  }

  const handleKeyDown = (e) => {
    if (isSolved || isPeeking) return
    const keyMap = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    }
    const dir = keyMap[e.key]
    if (!dir) return
    e.preventDefault()
    onSlideDirection?.(dir)
  }

  const getTileAccessibleLabel = (tileValue) => {
    if (puzzle.type === 'numbers') return `Tile ${tileValue + 1}`
    if (puzzle.type === 'alphabets') {
      const letter = ALPHABET_TILES[tileValue]?.upper || tileValue + 1
      return `Letter ${letter}`
    }
    return `Puzzle piece ${tileValue + 1}`
  }

  return (
    <div
      className={`huarongdao-frame grid-size-${size} ${isSolved ? 'is-solved' : ''}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="application"
      aria-label={`${puzzle.title} ${size} by ${size} sliding tile puzzle. Use arrow keys or tap tiles next to the empty space to slide.`}
    >
      {/* Top Huarongdao Bezel */}
      <div className="huarongdao-bezel">
        <div className="huarongdao-brand">
          <span className="huarongdao-brand-dot" aria-hidden="true" />
          <span className="huarongdao-brand-name">Liliane Studio</span>
        </div>

        <div className="huarongdao-title-block">
          <span className="huarongdao-subtag">SLIDING BLOCK</span>
          <div className="huarongdao-puzzle-letters" aria-hidden="true">
            {PUZZLE_BADGE_LETTERS.map((item, idx) => (
              <span
                key={`${item.ch}-${idx}`}
                className="huarongdao-letter-chip"
                style={{ backgroundColor: item.bg }}
              >
                {item.ch}
              </span>
            ))}
          </div>
        </div>

        <span className="huarongdao-size-pill">
          {size}×{size}
        </span>
      </div>

      {/* Recessed Square Tray */}
      <div
        className="huarongdao-tray"
        style={{ '--size': size }}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current = null
        }}
      >
        {/* Subtle embossed empty slot underneath */}
        {!isSolved && (
          <div
            className="huarongdao-empty-recess"
            style={{ '--row': emptyRow, '--col': emptyCol }}
            aria-hidden="true"
          >
            <div className="huarongdao-empty-inner" />
          </div>
        )}

        {/* Active Sliding Tiles (keyed by stable tileValue for smooth compositor glides) */}
        {tileValues.map((tileValue) => {
          const slotIdx = board.indexOf(tileValue)
          const row = Math.floor(slotIdx / size)
          const col = slotIdx % size
          const movable = !isSolved && canSlideTileAt(board, slotIdx, size)
          const tileBg =
            puzzle.type === 'image'
              ? '#ffffff'
              : getPastelTileColor(tileValue, size)

          return (
            <button
              key={tileValue}
              type="button"
              className={`slider-tile ${movable ? 'is-movable' : ''} ${
                puzzle.type === 'image' ? 'is-image-tile' : 'is-classic-tile'
              }`}
              style={{
                '--row': row,
                '--col': col,
              }}
              disabled={isSolved || !movable}
              onPointerDown={(e) => handlePointerDown(e, slotIdx)}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false
                  return
                }
                if (movable) onSlideTile?.(slotIdx)
              }}
              aria-label={getTileAccessibleLabel(tileValue)}
            >
              <span
                className="slider-tile-face"
                style={{ backgroundColor: tileBg }}
              >
                <TileContent
                  puzzle={puzzle}
                  tileValue={tileValue}
                  size={size}
                  showTileNumbers={showTileNumbers}
                />
              </span>
            </button>
          )
        })}

        {/* Final corner piece revealed when solved! */}
        {isSolved && (
          <div
            className={`slider-tile slider-final-piece ${
              puzzle.type === 'image' ? 'is-image-tile' : 'is-classic-tile'
            }`}
            style={{
              '--row': size - 1,
              '--col': size - 1,
            }}
            aria-hidden="true"
          >
            <span
              className="slider-tile-face"
              style={{
                backgroundColor:
                  puzzle.type === 'image'
                    ? '#ffffff'
                    : getPastelTileColor(emptyVal, size),
              }}
            >
              {puzzle.type === 'image' ? (
                <TileContent
                  puzzle={puzzle}
                  tileValue={emptyVal}
                  size={size}
                  showTileNumbers={false}
                />
              ) : (
                <div className="slider-classic-inner">
                  <span className="slider-classic-main">★</span>
                  <span className="slider-classic-sub">done!</span>
                </div>
              )}
            </span>
          </div>
        )}

        {/* Peek Reference Overlay */}
        {isPeeking && (
          <div className="slider-peek-overlay" role="status" aria-live="polite">
            {puzzle.type === 'image' ? (
              <img
                src={puzzle.image}
                alt={`Reference preview for ${puzzle.title}`}
                className="slider-peek-img"
              />
            ) : (
              <div
                className="slider-peek-classic-grid"
                style={{
                  gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: total - 1 }, (_, i) => (
                  <div
                    key={i}
                    className="slider-peek-classic-cell"
                    style={{ backgroundColor: getPastelTileColor(i, size) }}
                  >
                    {puzzle.type === 'numbers'
                      ? i + 1
                      : ALPHABET_TILES[i]?.upper || i + 1}
                  </div>
                ))}
                <div className="slider-peek-classic-cell is-empty-cell">★</div>
              </div>
            )}
            <span className="slider-peek-pill">👀 Reference Preview</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default SliderBoard
