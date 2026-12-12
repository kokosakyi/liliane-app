import { useEffect, useState } from 'react'
import { playSfx } from '../../../utils/soundManager'

function MeasurementAndScaleLab({
  kind = 'measure-lab',
  mode = 'bars',
  items = [],
  obj = '🥄 Spoon',
  units = 4,
  unitIcon = '📎',
  targetUnits = 5,
  left = '🍉',
  right = '🍎',
  tilt = 'left',
  marbles = 6,
  targetMarbles = 4,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [aligned, setAligned] = useState(false)
  const [placedUnits, setPlacedUnits] = useState(0)
  const [placedMarbles, setPlacedMarbles] = useState(0)

  useEffect(() => {
    setAligned(false)
    setPlacedUnits(0)
    setPlacedMarbles(0)
  }, [mode, obj, targetUnits, targetMarbles])

  // ── BALANCE SCALE LAB ───────────────────────────────────────────────────
  if (kind === 'balance-scale') {
    if (mode === 'discover-balance') {
      const diff = targetMarbles - placedMarbles
      const beamClass = diff > 0 ? 'tilt-left' : diff < 0 ? 'tilt-right' : 'tilt-level'
      return (
        <div className="mb-manip-card">
          <div className={`mb-seesaw ${beamClass}`}>
            <div className="mb-pan is-left">
              <span>{left}</span>
              <small>Block</small>
            </div>
            <div className="mb-beam" />
            <div className="mb-pan is-right">
              <span>{'⚪'.repeat(placedMarbles) || 'Empty'}</span>
              <small>{placedMarbles} marbles</small>
            </div>
          </div>
          <div className="mb-choice-grid">
            <button
              type="button"
              className="btn btn-small btn-pink"
              disabled={placedMarbles <= 0}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setPlacedMarbles((c) => Math.max(0, c - 1))
              }}
            >
              − Remove
            </button>
            <button
              type="button"
              className="btn btn-small btn-green"
              disabled={placedMarbles >= 8}
              onClick={() => {
                playSfx('tap', soundEnabled)
                const next = placedMarbles + 1
                setPlacedMarbles(next)
                if (next === targetMarbles && !isDone) onDiscoverComplete?.()
              }}
            >
              + Add Marble
            </button>
          </div>
          <span className="mb-counter-pill">
            {diff === 0 ? 'Balanced! ⚖️ ✓' : diff > 0 ? 'Left side is still heavier!' : 'Too many marbles!'}
          </span>
        </div>
      )
    }

    if (mode === 'boxes') {
      return (
        <div className="mb-manip-card">
          <div className="mb-bars-list">
            {[
              { label: 'Box A', len: 8, color: '#60a5fa' },
              { label: 'Box B', len: 5, color: '#4ade80' },
              { label: 'Box C', len: 9, color: '#facc15' },
            ].map((b) => (
              <div key={b.label} className="mb-bar-row">
                <span className="mb-bar-lbl">{b.label}: {b.len} units</span>
                <div className="mb-bar-track">
                  <div className="mb-bar-fill" style={{ width: `${b.len * 10}%`, background: b.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    const beamTilt = mode === 'marbles' ? 'tilt-level' : tilt === 'left' ? 'tilt-left' : 'tilt-level'
    return (
      <div className="mb-manip-card">
        <div className={`mb-seesaw ${beamTilt}`}>
          <div className="mb-pan is-left">{left}</div>
          <div className="mb-beam" />
          <div className="mb-pan is-right">
            {mode === 'marbles' ? '⚪'.repeat(marbles) : right}
          </div>
        </div>
      </div>
    )
  }

  // ── MEASUREMENT LAB ─────────────────────────────────────────────────────
  if (mode === 'discover-start-line') {
    const bugs = [
      { label: 'Bug A', start: aligned ? 0 : 2, len: 5, color: '#4ade80' },
      { label: 'Bug B', start: aligned ? 0 : 4, len: 3, color: '#fb7185' },
      { label: 'Bug C', start: aligned ? 0 : 1, len: 6, color: '#facc15' },
    ]
    return (
      <div className="mb-manip-card">
        <div className="mb-startline-stage">
          <div className="mb-start-line-bar" />
          {bugs.map((b) => (
            <div key={b.label} className="mb-sl-row">
              <span className="mb-sl-lbl">{b.label}</span>
              <div
                className="mb-sl-worm"
                style={{
                  marginLeft: `${b.start * 24}px`,
                  width: `${b.len * 26}px`,
                  background: b.color,
                }}
              >
                🐛
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-yellow btn-small"
          onClick={() => {
            playSfx('tap', soundEnabled)
            setAligned(true)
            if (!isDone) onDiscoverComplete?.()
          }}
        >
          📏 {aligned ? 'Aligned on Start Line! ✓' : 'Snap to Start Line!'}
        </button>
      </div>
    )
  }

  if (mode === 'discover-unit-ruler') {
    return (
      <div className="mb-manip-card">
        <div className="mb-ruler-obj">{obj}</div>
        <div className="mb-unit-strip">
          {Array.from({ length: placedUnits }, (_, i) => (
            <span key={i} className="mb-unit-clip">📎</span>
          ))}
        </div>
        <div className="mb-choice-grid">
          <button
            type="button"
            className="btn btn-small btn-green"
            disabled={placedUnits >= targetUnits}
            onClick={() => {
              playSfx('tap', soundEnabled)
              const next = placedUnits + 1
              setPlacedUnits(next)
              if (next === targetUnits && !isDone) onDiscoverComplete?.()
            }}
          >
            + Add Clip ({placedUnits}/{targetUnits})
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'unit-ruler') {
    return (
      <div className="mb-manip-card">
        <div className="mb-ruler-obj">{obj}</div>
        <div className="mb-unit-strip">
          {Array.from({ length: units }, (_, i) => (
            <span key={i} className="mb-unit-clip">{unitIcon}</span>
          ))}
        </div>
      </div>
    )
  }

  if (mode === 'staggered-grid') {
    return (
      <div className="mb-manip-card">
        <div className="mb-grid-measure">
          {items.map((it) => (
            <div key={it.label} className="mb-gm-row">
              <span className="mb-gm-lbl">Ribbon {it.label}</span>
              <div className="mb-gm-cells">
                {Array.from({ length: 8 }, (_, col) => {
                  const filled = col >= it.start && col < it.start + it.len
                  return <div key={col} className={`mb-gm-cell ${filled ? 'is-filled' : ''}`} />
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Default bars
  return (
    <div className="mb-manip-card">
      <div className="mb-bars-list">
        {items.map((it) => (
          <div key={it.label} className="mb-bar-row">
            <span className="mb-bar-lbl">{it.label}</span>
            <div className="mb-bar-track">
              <div className="mb-bar-fill" style={{ width: `${it.len * 10}%`, background: it.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MeasurementAndScaleLab
