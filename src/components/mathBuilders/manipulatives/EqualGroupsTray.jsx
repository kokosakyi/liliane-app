import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

function EqualGroupsTray({
  mode = 'mult-display',
  groups = 3,
  size = 4,
  total = 12,
  emoji = '🍓',
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [filledPlates, setFilledPlates] = useState([])
  const [shareCounts, setShareCounts] = useState(() => Array(groups).fill(0))
  const [lassoedGroups, setLassoedGroups] = useState(0)

  useEffect(() => {
    setFilledPlates([])
    setShareCounts(Array(groups).fill(0))
    setLassoedGroups(0)
  }, [mode, groups, size, total])

  // ── DISCOVER MULTIPLICATION (DEAL PLATES) ───────────────────────────────
  if (mode === 'discover-mult') {
    const totalPlaced = filledPlates.length * size
    return (
      <div className="mb-manip-card">
        <div className="mb-plates-grid">
          {Array.from({ length: groups }, (_, gIdx) => {
            const isFilled = filledPlates.includes(gIdx)
            return (
              <button
                key={gIdx}
                type="button"
                className={`mb-plate-card ${isFilled ? 'is-filled' : ''}`}
                onClick={() => {
                  if (isFilled) return
                  playSfx('tap', soundEnabled)
                  const next = [...filledPlates, gIdx]
                  setFilledPlates(next)
                  speakText(`${next.length * size}`, { rate: 1.0 })
                  if (next.length === groups && !isDone) onDiscoverComplete?.()
                }}
              >
                <div className="mb-plate-items">
                  {isFilled ? emoji.repeat(size) : 'Tap!'}
                </div>
                <span className="mb-plate-lbl">Plate {gIdx + 1}</span>
              </button>
            )
          })}
        </div>
        <span className="mb-counter-pill">
          {filledPlates.length > 0
            ? `${Array(filledPlates.length).fill(size).join(' + ')} = ${totalPlaced}`
            : 'Tap each plate to fill it!'}
        </span>
      </div>
    )
  }

  // ── DISCOVER DIVISION: FAIR SHARING ─────────────────────────────────────
  if (mode === 'discover-share') {
    const dealtTotal = shareCounts.reduce((a, b) => a + b, 0)
    const remaining = total - dealtTotal
    const targetPer = total / groups
    return (
      <div className="mb-manip-card">
        <span className="mb-counter-pill">
          Basket: {remaining} {emoji} left to share
        </span>
        <div className="mb-plates-grid">
          {shareCounts.map((cnt, gIdx) => (
            <button
              key={gIdx}
              type="button"
              disabled={remaining <= 0 || cnt >= targetPer}
              className={`mb-plate-card ${cnt === targetPer ? 'is-filled' : ''}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                const next = shareCounts.map((v, idx) => (idx === gIdx ? v + 1 : v))
                setShareCounts(next)
                const nextSum = next.reduce((a, b) => a + b, 0)
                if (nextSum === total && !isDone) {
                  speakText(`All shared! ${targetPer} in each!`, { rate: 0.92 })
                  onDiscoverComplete?.()
                }
              }}
            >
              <div className="mb-plate-items">{cnt > 0 ? emoji.repeat(cnt) : 'Empty'}</div>
              <span className="mb-plate-lbl">Nest {gIdx + 1} ({cnt})</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ── DISCOVER DIVISION: LASSO FIXED GROUPS ───────────────────────────────
  if (mode === 'discover-lasso') {
    const neededGroups = total / size
    const remaining = total - lassoedGroups * size
    return (
      <div className="mb-manip-card">
        <div className="mb-plates-grid">
          {Array.from({ length: lassoedGroups }, (_, idx) => (
            <div key={idx} className="mb-plate-card is-filled">
              <div className="mb-plate-items">{emoji.repeat(size)}</div>
              <span className="mb-plate-lbl">Bag {idx + 1}</span>
            </div>
          ))}
        </div>
        <div className="mb-manip-footer">
          <span className="mb-counter-pill">Loose: {remaining} {emoji}</span>
          {remaining >= size && (
            <button
              type="button"
              className="btn btn-yellow btn-small"
              onClick={() => {
                playSfx('tap', soundEnabled)
                const next = lassoedGroups + 1
                setLassoedGroups(next)
                if (next === neededGroups && !isDone) {
                  speakText(`${neededGroups} equal bags of ${size}!`, { rate: 0.92 })
                  onDiscoverComplete?.()
                }
              }}
            >
              ⭕ Lasso Group of {size}
            </button>
          )}
        </div>
      </div>
    )
  }

  // ── DISPLAY EQUAL GROUPS ────────────────────────────────────────────────
  return (
    <div className="mb-manip-card">
      <div className="mb-plates-grid">
        {Array.from({ length: groups }, (_, idx) => (
          <div key={idx} className="mb-plate-card is-filled">
            <div className="mb-plate-items">{emoji.repeat(size)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default EqualGroupsTray
