import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

function PlaneSvg({ shape, rotated = false, size = 76 }) {
  const tr = rotated ? 'rotate(38 50 50)' : undefined
  if (shape === 'circle') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="38" fill="#fbbf24" stroke="#ffffff" strokeWidth="4" />
      </svg>
    )
  }
  if (shape === 'triangle') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <polygon points="50,12 88,84 12,84" transform={tr} fill="#4ade80" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round" />
      </svg>
    )
  }
  if (shape === 'square') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <rect x="20" y="20" width="60" height="60" rx="4" transform={tr} fill="#60a5fa" stroke="#ffffff" strokeWidth="4" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="10" y="28" width="80" height="44" rx="4" transform={tr} fill="#f472b6" stroke="#ffffff" strokeWidth="4" />
    </svg>
  )
}

function SolidBadge({ solid }) {
  const map = {
    sphere: { emoji: '⚽', label: 'Sphere', sub: 'Curved all around' },
    cube: { emoji: '🧊', label: 'Cube', sub: '6 flat square faces' },
    cylinder: { emoji: '🥫', label: 'Cylinder', sub: '2 circle ends + curved side' },
    cone: { emoji: '🍦', label: 'Cone', sub: '1 circle base + point' },
    pyramid: { emoji: '🔺', label: 'Pyramid', sub: 'Triangle faces + base' },
    prism: { emoji: '📦', label: 'Rect. Prism', sub: '6 flat rectangle faces' },
  }
  const info = map[solid] || map.cube
  return (
    <div className="mb-solid-badge">
      <span className="mb-solid-emoji">{info.emoji}</span>
      <span className="mb-solid-sub">{info.sub}</span>
    </div>
  )
}

function FractionSvg({ shape = 'circle', cut = 'half-equal', shaded = [], onSliceClick = null }) {
  if (shape === 'circle' && cut === 'half-unequal') {
    return (
      <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Unequally cut circle">
        <circle cx="60" cy="60" r="50" fill="#fef08a" stroke="#1e293b" strokeWidth="3" />
        <path d="M 30 21 A 50 50 0 0 0 30 99 Z" fill="#f97316" stroke="#1e293b" strokeWidth="3" />
      </svg>
    )
  }
  if (shape === 'circle' && cut === 'half-equal') {
    return (
      <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Half circle">
        <path d="M 60 10 A 50 50 0 0 0 60 110 Z" fill={shaded.includes(0) ? '#60a5fa' : '#f8fafc'} stroke="#1e293b" strokeWidth="3" />
        <path d="M 60 10 A 50 50 0 0 1 60 110 Z" fill={shaded.includes(1) ? '#60a5fa' : '#f8fafc'} stroke="#1e293b" strokeWidth="3" />
      </svg>
    )
  }
  if (shape === 'circle' && cut === 'quarter-equal') {
    const paths = [
      'M60,60 L60,10 A50,50 0 0,1 110,60 Z',
      'M60,60 L110,60 A50,50 0 0,1 60,110 Z',
      'M60,60 L60,110 A50,50 0 0,1 10,60 Z',
      'M60,60 L10,60 A50,50 0 0,1 60,10 Z',
    ]
    return (
      <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Quartered circle">
        {paths.map((d, i) => (
          <path key={i} d={d} fill={shaded.includes(i) ? '#4ade80' : '#f8fafc'} stroke="#1e293b" strokeWidth="3" />
        ))}
      </svg>
    )
  }
  if (shape === 'triangle' && cut === 'half-unequal') {
    return (
      <svg width="120" height="110" viewBox="0 0 120 110" aria-label="Unequal triangle cut">
        <polygon points="60,10 110,100 10,100" fill="#fde047" stroke="#1e293b" strokeWidth="3" />
        <line x1="35" y1="55" x2="85" y2="55" stroke="#ef4444" strokeWidth="3" />
      </svg>
    )
  }
  if (shape === 'hexagon' && cut === 'sixths') {
    return (
      <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Hexagon in 6 parts">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a1 = (i * 60 - 90) * (Math.PI / 180)
          const a2 = ((i + 1) * 60 - 90) * (Math.PI / 180)
          const x1 = 60 + 48 * Math.cos(a1)
          const y1 = 60 + 48 * Math.sin(a1)
          const x2 = 60 + 48 * Math.cos(a2)
          const y2 = 60 + 48 * Math.sin(a2)
          return (
            <polygon
              key={i}
              points={`60,60 ${x1},${y1} ${x2},${y2}`}
              fill={i === 0 ? '#a78bfa' : '#f8fafc'}
              stroke="#1e293b"
              strokeWidth="2.5"
            />
          )
        })}
      </svg>
    )
  }
  // Default square/rect in 2 or 4 parts
  const isTwo = cut === 'half-equal'
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Partitioned square">
      {isTwo ? (
        <>
          <rect x="12" y="12" width="48" height="96" fill={shaded.includes(0) ? '#60a5fa' : '#f8fafc'} stroke="#1e293b" strokeWidth="3" onClick={() => onSliceClick?.(0)} />
          <rect x="60" y="12" width="48" height="96" fill={shaded.includes(1) ? '#60a5fa' : '#f8fafc'} stroke="#1e293b" strokeWidth="3" onClick={() => onSliceClick?.(1)} />
        </>
      ) : (
        [0, 1, 2, 3].map((i) => {
          const col = i % 2
          const row = Math.floor(i / 2)
          return (
            <rect
              key={i}
              x={12 + col * 48}
              y={12 + row * 48}
              width="48"
              height="48"
              style={onSliceClick ? { cursor: 'pointer' } : undefined}
              fill={shaded.includes(i) ? '#4ade80' : '#f8fafc'}
              stroke="#1e293b"
              strokeWidth="3"
              onClick={() => onSliceClick?.(i)}
            />
          )
        })
      )}
    </svg>
  )
}

function ShapeLab({
  mode = 'plane-2d',
  shape = 'circle',
  rotated = false,
  scene = 'rocket',
  solid = 'cube',
  sequence = [],
  cut = 'half-equal',
  shaded = [],
  parts = 4,
  targetShaded = 1,
  seq = [],
  vertical = false,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [tapped2D, setTapped2D] = useState([])
  const [placedRocket, setPlacedRocket] = useState([])
  const [rampTest, setRampTest] = useState({ solid: 'sphere', action: null })
  const [paintedSlices, setPaintedSlices] = useState([])

  useEffect(() => {
    setTapped2D([])
    setPlacedRocket([])
    setRampTest({ solid: 'sphere', action: null })
    setPaintedSlices([])
  }, [mode, shape, solid, cut])

  if (mode === 'discover-2d') {
    const items = [
      { key: 'circle', name: 'Circle', desc: '0 sides, 0 corners' },
      { key: 'triangle', name: 'Triangle', desc: '3 sides, 3 corners' },
      { key: 'square', name: 'Square', desc: '4 equal sides, 4 corners', rotated: true },
      { key: 'rectangle', name: 'Rectangle', desc: '4 sides, 4 corners' },
    ]
    return (
      <div className="mb-manip-card">
        <div className="mb-shape-row">
          {items.map((it) => {
            const seen = tapped2D.includes(it.key)
            return (
              <button
                key={it.key}
                type="button"
                className={`mb-shape-tile ${seen ? 'is-picked' : ''}`}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  speakText(`${it.name}: ${it.desc}`, { rate: 0.9 })
                  const next = seen ? tapped2D : [...tapped2D, it.key]
                  setTapped2D(next)
                  if (!isDone && next.length >= 2) onDiscoverComplete?.()
                }}
              >
                <PlaneSvg shape={it.key} rotated={it.rotated} size={58} />
                <span className="mb-st-name">{it.name}</span>
                <span className="mb-st-desc">{it.desc}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  if (mode === 'discover-compose') {
    const partsNeeded = [
      { id: 'nose', label: '🔺 Nose Cone' },
      { id: 'body', label: '▭ Body' },
      { id: 'window', label: '⭕ Window' },
    ]
    return (
      <div className="mb-manip-card">
        <div className="mb-rocket-stage">
          <div className={`mb-rk-part ${placedRocket.includes('nose') ? 'is-on' : ''}`}>🔺</div>
          <div className={`mb-rk-part ${placedRocket.includes('window') ? 'is-on' : ''}`}>⭕</div>
          <div className={`mb-rk-part ${placedRocket.includes('body') ? 'is-on' : ''}`}>▭</div>
        </div>
        <div className="mb-choice-grid">
          {partsNeeded.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn btn-small btn-yellow"
              disabled={placedRocket.includes(p.id)}
              onClick={() => {
                playSfx('tap', soundEnabled)
                const next = [...placedRocket, p.id]
                setPlacedRocket(next)
                if (!isDone && next.length === 3) onDiscoverComplete?.()
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (mode === 'discover-3d-ramp') {
    const solidSpecs = {
      sphere: { emoji: '⚽', name: 'Sphere', roll: 'Rolls smoothly!', slide: 'Too round to slide flat!', stack: 'Rolls right off!' },
      cube: { emoji: '🧊', name: 'Cube', roll: 'Flat faces—cannot roll!', slide: 'Slides down nicely!', stack: 'Stacks tall!' },
      cylinder: { emoji: '🥫', name: 'Cylinder', roll: 'Rolls on its curved side!', slide: 'Slides on its circle end!', stack: 'Stacks upright!' },
    }
    const cur = solidSpecs[rampTest.solid]
    return (
      <div className="mb-manip-card">
        <div className="mb-choice-grid">
          {Object.entries(solidSpecs).map(([k, v]) => (
            <button
              key={k}
              type="button"
              className={`btn btn-small ${rampTest.solid === k ? 'btn-yellow' : 'btn-back'}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setRampTest({ solid: k, action: null })
              }}
            >
              {v.emoji} {v.name}
            </button>
          ))}
        </div>

        <div className="mb-ramp-stage">
          <span className={`mb-ramp-solid ${rampTest.action || ''}`}>{cur.emoji}</span>
          <span className="mb-ramp-result">
            {rampTest.action ? cur[rampTest.action] : 'Pick Roll, Slide, or Stack to test!'}
          </span>
        </div>

        <div className="mb-choice-grid">
          {['roll', 'slide', 'stack'].map((act) => (
            <button
              key={act}
              type="button"
              className="btn btn-small btn-green"
              onClick={() => {
                playSfx('tap', soundEnabled)
                setRampTest((prev) => ({ ...prev, action: act }))
                speakText(`${cur.name}: ${cur[act]}`, { rate: 0.92 })
                if (!isDone) onDiscoverComplete?.()
              }}
            >
              Test {act.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (mode === 'discover-pattern') {
    const choices = ['circle', 'triangle', 'square']
    return (
      <div className="mb-manip-card">
        <div className="mb-shape-row">
          {['circle', 'triangle', 'circle', 'triangle', 'circle'].map((s, idx) => (
            <div key={idx} className="mb-pattern-slot">
              <PlaneSvg shape={s} size={46} />
            </div>
          ))}
          <div className="mb-pattern-slot is-q">?</div>
        </div>
        <div className="mb-choice-grid">
          {choices.map((c) => (
            <button
              key={c}
              type="button"
              className="btn mb-choice-btn"
              onClick={() => {
                if (c === 'triangle') {
                  playSfx('star', soundEnabled)
                  if (!isDone) onDiscoverComplete?.()
                } else {
                  playSfx('wrong', soundEnabled)
                }
              }}
            >
              <PlaneSvg shape={c} size={38} />
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (mode === 'discover-fraction-paint') {
    const toggleSlice = (idx) => {
      playSfx('tap', soundEnabled)
      const next = paintedSlices.includes(idx)
        ? paintedSlices.filter((x) => x !== idx)
        : [...paintedSlices, idx]
      setPaintedSlices(next)
      if (!isDone && next.length === targetShaded) {
        onDiscoverComplete?.()
      }
    }
    return (
      <div className="mb-manip-card">
        <FractionSvg shape="square" cut={parts === 2 ? 'half-equal' : 'quarter-equal'} shaded={paintedSlices} onSliceClick={toggleSlice} />
        <span className="mb-counter-pill">
          Shaded: {paintedSlices.length} / {parts} equal parts
        </span>
      </div>
    )
  }

  if (mode === 'plane-2d') {
    return (
      <div className="mb-manip-card">
        <PlaneSvg shape={shape} rotated={rotated} size={104} />
      </div>
    )
  }

  if (mode === 'composite') {
    const icons = { sailboat: '⛵', 'toy truck': '🚚', rocket: '🚀' }
    return (
      <div className="mb-manip-card">
        <div className="mb-composite-scene">
          <div className="mb-comp-hero">{icons[scene] || '🚀'}</div>
          <div className="mb-comp-parts">
            <PlaneSvg shape="triangle" size={44} />
            <PlaneSvg shape="square" size={44} />
            <PlaneSvg shape="rectangle" size={44} />
            <PlaneSvg shape="circle" size={44} />
          </div>
          <span className="mb-counter-pill">
            Scene counts: Triangles, Squares, Rectangles &amp; Circles!
          </span>
        </div>
      </div>
    )
  }

  if (mode === 'fold-square') {
    return (
      <div className="mb-manip-card">
        <svg width="120" height="100" viewBox="0 0 120 100" aria-label="Square folded down middle">
          <rect x="20" y="10" width="80" height="80" fill="#93c5fd" stroke="#ffffff" strokeWidth="4" />
          <line x1="60" y1="10" x2="60" y2="90" stroke="#ef4444" strokeWidth="4" strokeDasharray="6 4" />
        </svg>
      </div>
    )
  }

  if (mode === 'sort-size') {
    return (
      <div className="mb-manip-card">
        <div className="mb-shape-row">
          <div className="mb-sort-box">
            <span>Group 1</span>
            <div>⚪ 🟦 (Big)</div>
          </div>
          <div className="mb-sort-box">
            <span>Group 2</span>
            <div>• ▪ (Small)</div>
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'solid-3d') {
    return (
      <div className="mb-manip-card">
        <SolidBadge solid={solid} />
      </div>
    )
  }

  if (mode === 'pattern') {
    return (
      <div className="mb-manip-card">
        <div className="mb-shape-row">
          {sequence.map((s, idx) => (
            <div key={idx} className="mb-pattern-slot">
              <PlaneSvg shape={s} size={46} />
            </div>
          ))}
          <div className="mb-pattern-slot is-q">?</div>
        </div>
      </div>
    )
  }

  if (mode === 'fraction-check' || mode === 'fraction-display') {
    return (
      <div className="mb-manip-card">
        <FractionSvg shape={shape} cut={cut} shaded={shaded} />
      </div>
    )
  }

  if (mode === 'fraction-pattern') {
    return (
      <div className="mb-manip-card">
        <div className="mb-shape-row">
          {seq.map((s, idx) => (
            <div key={idx} className="mb-pattern-slot">
              <FractionSvg
                shape={vertical ? 'rect' : 'square'}
                cut={parts === 2 ? 'half-equal' : 'quarter-equal'}
                shaded={[s]}
              />
            </div>
          ))}
          <div className="mb-pattern-slot is-q">?</div>
        </div>
      </div>
    )
  }

  return null
}

export default ShapeLab
