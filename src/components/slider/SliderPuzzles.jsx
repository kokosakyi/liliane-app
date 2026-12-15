import { useEffect, useId, useRef, useState } from 'react'
import {
  ALPHABET_TILES,
  GRID_META,
  GRID_SIZES,
  SLIDER_PUZZLES,
  getDefaultSliderConfigForTier,
  getPastelTileColor,
} from '../../utils/sliderPuzzleData'
import {
  isSolved,
  scrambleBoard,
  slideByDirection,
  slideTileAt,
} from '../../utils/sliderPuzzleEngine'
import { playSfx, speakText } from '../../utils/soundManager'
import SliderBoard from './SliderBoard'
import './SliderPuzzles.css'

let supportsDisplayTransition
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false
  }
  const probe = document.createElement('div')
  probe.style.cssText =
    'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  getComputedStyle(probe).display
  probe.style.display = 'none'
  supportsDisplayTransition = getComputedStyle(probe).display === 'block'
  probe.remove()
  return supportsDisplayTransition
}

function supportsTopLayerExit() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay())
  )
}

async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return
  if (!supportsTopLayerExit()) {
    if (dialog.hasAttribute('data-closing')) return
    dialog.setAttribute('data-closing', '')
    const animations = dialog.getAnimations({ subtree: true })
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ])
    }
    if (!dialog.hasAttribute('data-closing')) return
    dialog.removeAttribute('data-closing')
  }
  if (dialog.open) {
    dialog.close()
  }
}

function MaxSlidesControl({ value, maxCap, onChange, compact = false }) {
  const inputId = useId()
  const clamped = Math.max(1, Math.min(value, maxCap))

  return (
    <div className={`slider-max-control ${compact ? 'is-compact' : ''}`}>
      <div className="slider-max-header">
        <label htmlFor={inputId} className="slider-control-label">
          🔀 Max Scramble Slides
        </label>
        <div className="slider-stepper-group">
          <button
            type="button"
            className="slider-step-btn"
            onClick={() => onChange(Math.max(1, clamped - 1))}
            disabled={clamped <= 1}
            aria-label="Decrease max scramble slides"
          >
            −
          </button>
          <span className="slider-max-value-pill" aria-live="polite">
            {clamped} {clamped === 1 ? 'slide' : 'slides'}
          </span>
          <button
            type="button"
            className="slider-step-btn"
            onClick={() => onChange(Math.min(maxCap, clamped + 1))}
            disabled={clamped >= maxCap}
            aria-label="Increase max scramble slides"
          >
            +
          </button>
        </div>
      </div>

      <input
        id={inputId}
        type="range"
        className="slider-range-input"
        min={1}
        max={maxCap}
        step={1}
        value={clamped}
        aria-valuetext={`${clamped} ${clamped === 1 ? 'slide' : 'slides'}`}
        style={{
          '--attr-min': 1,
          '--attr-max': maxCap,
          '--control-value': clamped,
        }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

function ClassicThumbnail({ type }) {
  const cells = Array.from({ length: 8 }, (_, idx) => {
    const label =
      type === 'numbers' ? idx + 1 : ALPHABET_TILES[idx]?.upper || idx + 1
    return (
      <span
        key={idx}
        className="slider-thumb-mini-tile"
        style={{ backgroundColor: getPastelTileColor(idx, 3) }}
      >
        {label}
      </span>
    )
  })

  return (
    <div className="slider-thumb-classic-grid" aria-hidden="true">
      {cells}
      <span className="slider-thumb-mini-tile is-empty" />
    </div>
  )
}

function SliderPuzzles({
  profile,
  soundEnabled = true,
  onUpdateSliderPrefs,
  onCompleteSliderPuzzle,
  onBack,
}) {
  const tierDefaults = getDefaultSliderConfigForTier(profile?.selectedTier || 2)
  const prefs = profile?.sliderProgress || {}
  const gridSize = GRID_SIZES.includes(prefs.gridSize)
    ? prefs.gridSize
    : tierDefaults.gridSize
  const maxCap = GRID_META[gridSize].maxSlidesCap
  const rawMaxSlides =
    typeof prefs.maxSlides === 'number' ? prefs.maxSlides : tierDefaults.maxSlides
  const maxSlides = Math.max(1, Math.min(rawMaxSlides, maxCap))
  const showTileNumbers = Boolean(prefs.showTileNumbers)
  const solvedPuzzles = prefs.solvedPuzzles || {}

  const [activePuzzleId, setActivePuzzleId] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [board, setBoard] = useState(() => scrambleBoard(gridSize, maxSlides).board)
  const [history, setHistory] = useState([])
  const [moves, setMoves] = useState(0)
  const [isPeeking, setIsPeeking] = useState(false)
  const [solvedReward, setSolvedReward] = useState(null)
  const refDialogRef = useRef(null)
  const refDialogTitleId = useId()

  const activePuzzle = SLIDER_PUZZLES.find((p) => p.id === activePuzzleId) || null
  const puzzleSolved = activePuzzle ? isSolved(board) : false

  useEffect(() => {
    const dialog = refDialogRef.current
    if (!dialog || activePuzzle?.type !== 'image') return undefined

    const handleClose = () => {
      dialog.returnValue = ''
      dialog.removeAttribute('data-closing')
    }

    const handleCancel = (e) => {
      if (!supportsTopLayerExit()) {
        e.preventDefault()
        closeTopLayer(dialog)
      }
    }

    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('cancel', handleCancel)

    let removeFallbackListeners = null
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect()
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
      }
      let pressedOutside = false
      const onPointerDown = (e) => {
        pressedOutside = outside(e)
      }
      const onPointerUp = (e) => {
        if (pressedOutside && outside(e)) {
          closeTopLayer(dialog)
        }
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      removeFallbackListeners = () => {
        dialog.removeEventListener('pointerdown', onPointerDown)
        dialog.removeEventListener('pointerup', onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('cancel', handleCancel)
      removeFallbackListeners?.()
      if (dialog.open) {
        dialog.removeAttribute('data-closing')
        dialog.close()
      }
    }
  }, [activePuzzle?.id, activePuzzle?.type])

  const handleOpenRefModal = () => {
    playSfx('tap', soundEnabled)
    const dialog = refDialogRef.current
    if (dialog && !dialog.open) {
      dialog.removeAttribute('data-closing')
      dialog.showModal()
    }
  }

  const handleCloseRefModal = () => {
    playSfx('tap', soundEnabled)
    closeTopLayer(refDialogRef.current)
  }

  const categories = [
    'All',
    ...Array.from(new Set(SLIDER_PUZZLES.map((p) => p.category))),
  ]
  const visiblePuzzles =
    selectedCategory === 'All'
      ? SLIDER_PUZZLES
      : SLIDER_PUZZLES.filter((p) => p.category === selectedCategory)

  const solvedCount = SLIDER_PUZZLES.filter(
    (p) => (solvedPuzzles[p.id]?.solves || 0) > 0,
  ).length
  const totalSliderStars = Object.values(solvedPuzzles).reduce(
    (sum, item) => sum + (item?.stars || 0),
    0,
  )

  const startNewScramble = (nextSize = gridSize, nextMax = maxSlides) => {
    const result = scrambleBoard(nextSize, nextMax)
    setBoard(result.board)
    setHistory([])
    setMoves(0)
    setIsPeeking(false)
    setSolvedReward(null)
  }

  const handleOpenPuzzle = (puzzleId) => {
    playSfx('tap', soundEnabled)
    setActivePuzzleId(puzzleId)
    startNewScramble(gridSize, maxSlides)
  }

  const handleChangeGridSize = (nextSize) => {
    playSfx('tap', soundEnabled)
    const nextCap = GRID_META[nextSize].maxSlidesCap
    const nextMax = Math.max(1, Math.min(maxSlides, nextCap))
    onUpdateSliderPrefs?.({ gridSize: nextSize, maxSlides: nextMax })
    if (activePuzzleId) {
      startNewScramble(nextSize, nextMax)
    }
  }

  const handleChangeMaxSlides = (nextMax) => {
    const clamped = Math.max(1, Math.min(nextMax, maxCap))
    onUpdateSliderPrefs?.({ maxSlides: clamped })
    if (activePuzzleId) {
      startNewScramble(gridSize, clamped)
    }
  }

  const applySlideResult = (result) => {
    if (!result.moved || puzzleSolved || !activePuzzle) return

    const nextMoves = moves + result.stepsMoved
    setHistory((prev) => [...prev, { board, moves }])
    setBoard(result.nextBoard)
    setMoves(nextMoves)
    setIsPeeking(false)

    if (isSolved(result.nextBoard)) {
      playSfx('fanfare', soundEnabled)
      const earnedStars = gridSize >= 4 ? 3 : 2
      const completion = onCompleteSliderPuzzle?.(
        activePuzzle.id,
        gridSize,
        nextMoves,
        earnedStars,
      )
      setSolvedReward({
        earnedStars,
        newStarsAdded: completion?.newStarsAdded || 0,
        newlyUnlockedStickers: completion?.newlyUnlockedStickers || [],
      })
      if (soundEnabled) {
        speakText(
          `Awesome! You solved ${activePuzzle.title} in ${nextMoves} ${
            nextMoves === 1 ? 'slide' : 'slides'
          }!`,
        )
      }
    } else {
      playSfx('tap', soundEnabled)
    }
  }

  const handleUndo = () => {
    if (history.length === 0 || puzzleSolved) return
    playSfx('tap', soundEnabled)
    const prev = history[history.length - 1]
    setBoard(prev.board)
    setMoves(prev.moves)
    setHistory((stack) => stack.slice(0, -1))
  }

  const handleNextPuzzle = () => {
    if (!activePuzzle) return
    const idx = SLIDER_PUZZLES.findIndex((p) => p.id === activePuzzle.id)
    const nextPuzzle = SLIDER_PUZZLES[(idx + 1) % SLIDER_PUZZLES.length]
    handleOpenPuzzle(nextPuzzle.id)
  }

  /* ==================== PLAY VIEW ==================== */
  if (activePuzzle) {
    const puzzleStats = solvedPuzzles[activePuzzle.id]
    const bestMoves = puzzleStats?.bestMovesBySize?.[String(gridSize)]

    return (
      <div className="slider-puzzles-shell">
        {/* Top Action Bar */}
        <div className="slider-play-topbar">
          <div className="slider-topbar-left">
            <button
              type="button"
              className="btn btn-back btn-small"
              onClick={() => {
                playSfx('tap', soundEnabled)
                setActivePuzzleId(null)
              }}
            >
              ← Puzzles
            </button>
            <div className="slider-play-heading">
              <span className="slider-category-chip">{activePuzzle.category}</span>
              <h2 className="slider-play-title">{activePuzzle.title}</h2>
            </div>
          </div>

          <div className="slider-topbar-actions">
            <button
              type="button"
              className={`slider-tool-btn ${isPeeking ? 'is-active' : ''}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setIsPeeking((prev) => !prev)
              }}
              disabled={puzzleSolved}
              title="Peek at solved puzzle"
            >
              👀 {isPeeking ? 'Hide' : 'Peek'}
            </button>

            {activePuzzle.type === 'image' && (
              <button
                type="button"
                className={`slider-tool-btn ${showTileNumbers ? 'is-active' : ''}`}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  onUpdateSliderPrefs?.({ showTileNumbers: !showTileNumbers })
                }}
                title="Show corner numbers on picture tiles"
              >
                🔢 {showTileNumbers ? 'Numbers On' : 'Numbers'}
              </button>
            )}

            <button
              type="button"
              className="slider-tool-btn"
              onClick={handleUndo}
              disabled={history.length === 0 || puzzleSolved}
              title="Undo last slide"
            >
              ↺ Undo
            </button>

            <button
              type="button"
              className="slider-tool-btn is-primary"
              onClick={() => {
                playSfx('tap', soundEnabled)
                startNewScramble(gridSize, maxSlides)
              }}
            >
              🔀 Re-Scramble
            </button>
          </div>
        </div>

        {/* Main Play Workspace */}
        <div className="slider-play-workspace">
          <div className="slider-board-stage">
            <SliderBoard
              puzzle={activePuzzle}
              board={board}
              size={gridSize}
              isSolved={puzzleSolved}
              isPeeking={isPeeking}
              showTileNumbers={showTileNumbers}
              onSlideTile={(slotIdx) =>
                applySlideResult(slideTileAt(board, slotIdx, gridSize))
              }
              onSlideDirection={(dir) =>
                applySlideResult(slideByDirection(board, dir, gridSize))
              }
            />
          </div>

          <aside className="slider-side-panel">
            {/* Live Stats */}
            <div className="slider-stats-grid">
              <div className="slider-stat-box">
                <span className="slider-stat-num">{moves}</span>
                <span className="slider-stat-lbl">Slides</span>
              </div>
              <div className="slider-stat-box">
                <span className="slider-stat-num">≤ {maxSlides}</span>
                <span className="slider-stat-lbl">Scramble</span>
              </div>
              <div className="slider-stat-box">
                <span className="slider-stat-num">
                  {typeof bestMoves === 'number' ? bestMoves : '—'}
                </span>
                <span className="slider-stat-lbl">Best ({gridSize}×{gridSize})</span>
              </div>
            </div>

            {/* Solved Banner OR Settings */}
            {puzzleSolved ? (
              <div className="slider-solved-card" role="status" aria-live="polite">
                <div className="slider-solved-badge">🎉 Puzzle Solved!</div>
                <p className="slider-solved-summary">
                  Finished in <strong>{moves}</strong>{' '}
                  {moves === 1 ? 'slide' : 'slides'} on{' '}
                  <strong>
                    {gridSize}×{gridSize}
                  </strong>
                  !
                </p>
                {solvedReward && (
                  <div className="slider-solved-stars">
                    {'⭐'.repeat(solvedReward.earnedStars)}{' '}
                    {solvedReward.newStarsAdded > 0
                      ? `(+${solvedReward.newStarsAdded} new!)`
                      : '(Star earned!)'}
                  </div>
                )}
                {solvedReward?.newlyUnlockedStickers?.length > 0 && (
                  <div className="slider-sticker-toast">
                    🎁 Unlocked Sticker:{' '}
                    {solvedReward.newlyUnlockedStickers
                      .map((s) => `${s.emoji} ${s.name}`)
                      .join(', ')}
                  </div>
                )}

                <div className="slider-solved-actions">
                  <button
                    type="button"
                    className="btn btn-yellow btn-small"
                    onClick={() => {
                      playSfx('tap', soundEnabled)
                      startNewScramble(gridSize, maxSlides)
                    }}
                  >
                    🔁 Play Again
                  </button>
                  {maxSlides < maxCap && (
                    <button
                      type="button"
                      className="btn btn-green btn-small"
                      onClick={() => {
                        playSfx('tap', soundEnabled)
                        handleChangeMaxSlides(Math.min(maxCap, maxSlides + 3))
                      }}
                    >
                      ⚡ +3 Harder
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-purple btn-small"
                    onClick={handleNextPuzzle}
                  >
                    Next Puzzle →
                  </button>
                </div>
              </div>
            ) : (
              <div className="slider-controls-card">
                <div className="slider-control-group">
                  <span className="slider-control-label">
                    🧱 Grid Size (Slices)
                  </span>
                  <div className="slider-size-pills">
                    {GRID_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`slider-size-pill ${
                          gridSize === sz ? 'active' : ''
                        }`}
                        onClick={() => handleChangeGridSize(sz)}
                      >
                        {GRID_META[sz].label}
                      </button>
                    ))}
                  </div>
                </div>

                <MaxSlidesControl
                  value={maxSlides}
                  maxCap={maxCap}
                  onChange={handleChangeMaxSlides}
                  compact
                />

                {activePuzzle.type === 'image' && (
                  <button
                    type="button"
                    className="slider-mini-reference"
                    onClick={handleOpenRefModal}
                    aria-haspopup="dialog"
                    aria-label={`View full unscrambled picture for ${activePuzzle.title}`}
                  >
                    <span className="slider-mini-ref-thumb">
                      <img
                        src={activePuzzle.image}
                        alt=""
                        className="slider-mini-ref-img"
                      />
                      <span className="slider-mini-ref-zoom" aria-hidden="true">
                        🔍
                      </span>
                    </span>
                    <span className="slider-mini-ref-copy">
                      <strong>Goal Picture</strong>
                      <span className="slider-mini-ref-hint">
                        Tap to see full picture 🔍
                      </span>
                    </span>
                  </button>
                )}

                {activePuzzle.type !== 'image' && (
                  <p className="slider-classic-tip">
                    💡 Tap any tile in the same row or column as the empty space
                    to slide one or multiple blocks at once!
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>

        {activePuzzle.type === 'image' && (
          <dialog
            ref={refDialogRef}
            className="slider-ref-dialog"
            closedby="any"
            aria-labelledby={refDialogTitleId}
          >
            <div className="slider-ref-dialog-header">
              <h1 id={refDialogTitleId} className="slider-ref-dialog-title">
                🖼️ {activePuzzle.title}
              </h1>
              <button
                type="button"
                className="slider-ref-close-btn"
                autoFocus
                onClick={handleCloseRefModal}
                aria-label="Close full picture preview"
              >
                ✕ Close
              </button>
            </div>
            <button
              type="button"
              className="slider-ref-img-btn"
              onClick={handleCloseRefModal}
              aria-label="Tap image to close and return to puzzle"
            >
              <img
                src={activePuzzle.image}
                alt={`${activePuzzle.title} unscrambled full picture`}
                className="slider-ref-full-img"
              />
            </button>
            <p className="slider-ref-dialog-hint">
              Tap the picture or outside to go back to solving!
            </p>
          </dialog>
        )}
      </div>
    )
  }

  /* ==================== GALLERY HUB VIEW ==================== */
  return (
    <div className="slider-puzzles-shell slider-hub-scroll">
      <div className="slider-hub-header">
        <button
          type="button"
          className="btn btn-back btn-small"
          onClick={() => {
            playSfx('tap', soundEnabled)
            onBack?.()
          }}
        >
          🏠 Back to Doors
        </button>

        <h1 className="slider-hub-title">🧩 Sliding Tile Puzzles</h1>

        <div className="slider-hub-stats">
          <span className="slider-hub-pill">
            ✅ {solvedCount} / {SLIDER_PUZZLES.length}
          </span>
          <span className="slider-hub-pill is-gold">⭐ {totalSliderStars}</span>
        </div>
      </div>

      {/* Shared Difficulty & Slicing Settings Strip */}
      <div className="slider-settings-strip">
        <div className="slider-strip-sizes">
          <span className="slider-control-label">🧱 Slice Grid:</span>
          <div className="slider-size-pills">
            {GRID_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`slider-size-pill ${gridSize === sz ? 'active' : ''}`}
                onClick={() => handleChangeGridSize(sz)}
              >
                <span>{GRID_META[sz].label}</span>
                <small>{GRID_META[sz].badge}</small>
              </button>
            ))}
          </div>
        </div>

        <MaxSlidesControl
          value={maxSlides}
          maxCap={maxCap}
          onChange={handleChangeMaxSlides}
        />
      </div>

      {/* Category Filter Bar */}
      <div className="slider-category-bar" role="tablist" aria-label="Puzzle categories">
        {categories.map((cat) => {
          const count =
            cat === 'All'
              ? SLIDER_PUZZLES.length
              : SLIDER_PUZZLES.filter((p) => p.category === cat).length
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`slider-cat-pill ${
                selectedCategory === cat ? 'active' : ''
              }`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setSelectedCategory(cat)
              }}
            >
              <span>{cat}</span>
              <span className="slider-cat-count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Puzzle Gallery Grid */}
      <div className="slider-gallery-grid">
        {visiblePuzzles.map((puzzle) => {
          const stats = solvedPuzzles[puzzle.id]
          const isDone = (stats?.solves || 0) > 0
          const bestForSize = stats?.bestMovesBySize?.[String(gridSize)]

          return (
            <button
              key={puzzle.id}
              type="button"
              className={`slider-puzzle-card ${isDone ? 'is-completed' : ''}`}
              onClick={() => handleOpenPuzzle(puzzle.id)}
            >
              <div className="slider-card-thumb">
                {puzzle.type === 'image' ? (
                  <img
                    src={puzzle.image}
                    alt={puzzle.title}
                    className="slider-card-img"
                    loading="lazy"
                  />
                ) : (
                  <ClassicThumbnail type={puzzle.type} />
                )}
                <span className="slider-card-cat">{puzzle.category}</span>
                {isDone && (
                  <span className="slider-card-done" title="Solved!">
                    ✅
                  </span>
                )}
              </div>

              <div className="slider-card-body">
                <div className="slider-card-title">{puzzle.title}</div>
                <div className="slider-card-desc">{puzzle.description}</div>
                <div className="slider-card-footer">
                  <span className="slider-card-meta">
                    {typeof bestForSize === 'number'
                      ? `Best ${gridSize}×${gridSize}: ${bestForSize}`
                      : `${gridSize}×${gridSize} • ≤${maxSlides} slides`}
                  </span>
                  <span className="slider-card-play">Play ▶</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SliderPuzzles
