import { useEffect, useState } from 'react'
import { playSfx } from '../../../utils/soundManager'

function ComparisonBarAndGraphLab({
  kind = 'compare-bar',
  mode = 'concrete',
  a = 8,
  b = 5,
  labelA = 'A',
  labelB = 'B',
  title = 'Picture Graph',
  categories = [],
  items = [],
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [placedIds, setPlacedIds] = useState([])

  useEffect(() => {
    setPlacedIds([])
  }, [mode, title])

  // ── COMPARISON BAR MODEL ────────────────────────────────────────────────
  if (kind === 'compare-bar') {
    const max = Math.max(1, a, b)
    const diff = Math.abs(a - b)
    return (
      <div className="mb-manip-card">
        <div className="mb-bars-list">
          <div className="mb-bar-row">
            <span className="mb-bar-lbl">{labelA}</span>
            <div className="mb-bar-track">
              <div className="mb-bar-fill is-bar-a" style={{ width: `${(a / max) * 100}%` }}>
                {a}
              </div>
            </div>
          </div>
          <div className="mb-bar-row">
            <span className="mb-bar-lbl">{labelB}</span>
            <div className="mb-bar-track">
              <div className="mb-bar-fill is-bar-b" style={{ width: `${(b / max) * 100}%` }}>
                {b}
              </div>
            </div>
          </div>
        </div>
        {diff > 0 && (
          <span className="mb-counter-pill">
            Difference gap: {diff}
          </span>
        )}
      </div>
    )
  }

  // ── BUILD-A-GRAPH DISCOVER ──────────────────────────────────────────────
  if (mode === 'discover-build') {
    const catNames = ['Bears', 'Balls', 'Ducks']
    const emojis = { Bears: '🧸', Balls: '⚽', Ducks: '🦆' }
    const remaining = items.filter((it) => !placedIds.includes(it.id))

    return (
      <div className="mb-manip-card">
        <div className="mb-graph-cols">
          {catNames.map((name) => {
            const count = items.filter((it) => it.cat === name && placedIds.includes(it.id)).length
            return (
              <div key={name} className="mb-graph-col">
                <div className="mb-graph-stack">
                  {Array.from({ length: count }, (_, idx) => (
                    <span key={idx} className="mb-graph-token">{emojis[name]}</span>
                  ))}
                </div>
                <div className="mb-graph-col-lbl">{name} ({count})</div>
              </div>
            )
          })}
        </div>

        <div className="mb-shelf-toys">
          {remaining.length === 0 ? (
            <span className="mb-counter-pill">All toys graphed! ✓</span>
          ) : (
            remaining.map((it) => (
              <button
                key={it.id}
                type="button"
                className="mb-shelf-toy-btn"
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  const next = [...placedIds, it.id]
                  setPlacedIds(next)
                  if (next.length === items.length && !isDone) onDiscoverComplete?.()
                }}
              >
                {it.emoji}
              </button>
            ))
          )}
        </div>
      </div>
    )
  }

  // ── CONCRETE & LEGEND PICTURE GRAPH ─────────────────────────────────────
  return (
    <div className="mb-manip-card">
      <div className="mb-graph-title">{title}</div>
      <div className="mb-pgraph-rows">
        {categories.map((c) => (
          <div key={c.label} className="mb-pgraph-row">
            <span className="mb-pgraph-lbl">{c.label}</span>
            <div className="mb-pgraph-icons">
              {Array.from({ length: c.count }, (_, idx) => (
                <span key={idx} className={mode === 'legend' ? 'mb-dot-token' : 'mb-pic-token'}>
                  {c.emoji}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ComparisonBarAndGraphLab
