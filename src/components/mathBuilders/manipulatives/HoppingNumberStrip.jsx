import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

/**
 * Interactive 0–10 Hopping Number Strip:
 * - mode="hop-add": interactive hopping in Discover, or animated path in Practice/Hint
 * - mode="hop-sub-back": interactive backward hopping in Discover, or visual path in Practice/Hint
 * - mode="pattern": highlights a sequence with one missing `?` stepping stone
 */
function HoppingNumberStrip({
  mode = 'hop-add',
  interactive = false,
  startNum = 0,
  hopCount = 1,
  sequence = [],
  missingIdx = -1,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [hopsDone, setHopsDone] = useState(0)

  useEffect(() => {
    setHopsDone(0)
  }, [mode, interactive, startNum, hopCount])

  const direction = mode === 'hop-sub-back' ? -1 : 1
  const currentPos = startNum + direction * hopsDone
  const nextExpectedTile = startNum + direction * (hopsDone + 1)
  const targetTile = startNum + direction * hopCount

  useEffect(() => {
    if (interactive && !isDone && hopsDone === hopCount && hopCount > 0) {
      onDiscoverComplete?.()
    }
  }, [interactive, isDone, hopsDone, hopCount, onDiscoverComplete])

  const handleTileClick = (n) => {
    if (!interactive || hopsDone >= hopCount) return
    if (n === nextExpectedTile) {
      playSfx('tap', soundEnabled)
      const next = hopsDone + 1
      setHopsDone(next)
      speakText(`${n}!`, { rate: 1.0 })
    }
  }

  if (mode === 'pattern') {
    return (
      <div className="mb-manip-card">
        <div className="mb-strip-row" role="list" aria-label="Number pattern stones">
          {sequence.map((val, idx) => {
            const isMissing = idx === missingIdx
            return (
              <div
                key={idx}
                role="listitem"
                className={`mb-strip-stone ${isMissing ? 'is-missing-stone' : ''}`}
              >
                {isMissing ? '?' : val}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const numbers = Array.from({ length: 11 }, (_, i) => i)
  return (
    <div className="mb-manip-card">
      <div className="mb-strip-row is-compact" role="group" aria-label="0 to 10 number strip">
        {numbers.map((n) => {
          const isStart = n === startNum
          const isFrogHere = interactive ? n === currentPos : n === startNum
          const isNextTarget = interactive && hopsDone < hopCount && n === nextExpectedTile
          const isVisited = interactive
            ? direction > 0
              ? n > startNum && n <= currentPos
              : n < startNum && n >= currentPos
            : direction > 0
              ? n > startNum && n <= targetTile
              : n < startNum && n >= targetTile

          return (
            <button
              key={n}
              type="button"
              disabled={!interactive}
              onClick={() => handleTileClick(n)}
              className={`mb-strip-stone ${isStart ? 'is-start' : ''} ${
                isVisited ? 'is-visited' : ''
              } ${isNextTarget ? 'is-next-hop' : ''}`}
              aria-label={`Number ${n}`}
            >
              {isFrogHere && <span className="mb-frog-marker" aria-hidden="true">🐸</span>}
              <span>{n}</span>
            </button>
          )
        })}
      </div>

      <div className="mb-manip-footer">
        {interactive ? (
          <div className="mb-hop-controls">
            <span className="mb-counter-pill">
              Hops: {hopsDone} / {hopCount} &bull; Now on {currentPos}
            </span>
            {hopsDone < hopCount && (
              <button
                type="button"
                className="btn btn-yellow btn-small"
                onClick={() => handleTileClick(nextExpectedTile)}
              >
                Hop {direction > 0 ? '+1 →' : '← −1'}
              </button>
            )}
          </div>
        ) : (
          <span className="mb-counter-pill">
            Start at {startNum}, hop {hopCount} {direction > 0 ? 'forward →' : 'back ←'}
          </span>
        )}
      </div>
    </div>
  )
}

export default HoppingNumberStrip
