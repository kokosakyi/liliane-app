import { useState } from 'react'
import { playSfx } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const TANGRAMS = [
  {
    id: 'house',
    title: '🏠 Cozy House',
    slots: [
      { id: 'roof', label: 'Roof', color: '#ef4444', shape: 'triangle', points: '150,30 60,120 240,120' },
      { id: 'wall', label: 'Wall', color: '#fbbf24', shape: 'rect', x: 80, y: 120, w: 140, h: 110 },
      { id: 'door', label: 'Door', color: '#8b5cf6', shape: 'rect', x: 125, y: 165, w: 50, h: 65 },
      { id: 'chimney', label: 'Chimney', color: '#fb923c', shape: 'rect', x: 195, y: 50, w: 26, h: 50 },
    ],
  },
  {
    id: 'rocket',
    title: '🚀 Star Rocket',
    slots: [
      { id: 'nose', label: 'Nose Cone', color: '#f43f5e', shape: 'triangle', points: '150,20 110,85 190,85' },
      { id: 'body', label: 'Body', color: '#38bdf8', shape: 'rect', x: 110, y: 85, w: 80, h: 115 },
      { id: 'finL', label: 'Left Fin', color: '#fbbf24', shape: 'triangle', points: '110,150 65,205 110,200' },
      { id: 'finR', label: 'Right Fin', color: '#4ade80', shape: 'triangle', points: '190,150 235,205 190,200' },
      { id: 'flame', label: 'Flame', color: '#fb923c', shape: 'triangle', points: '125,200 175,200 150,245' },
    ],
  },
  {
    id: 'boat',
    title: '⛵ Sailboat',
    slots: [
      { id: 'sailBig', label: 'Big Sail', color: '#f472b6', shape: 'triangle', points: '150,25 150,145 245,145' },
      { id: 'sailSmall', label: 'Small Sail', color: '#facc15', shape: 'triangle', points: '142,50 142,145 75,145' },
      { id: 'hull', label: 'Hull', color: '#fb923c', shape: 'polygon', points: '55,155 245,155 215,210 85,210' },
      { id: 'wave', label: 'Wave Base', color: '#38bdf8', shape: 'rect', x: 40, y: 210, w: 220, h: 26 },
    ],
  },
  {
    id: 'tree',
    title: '🌲 Pine Tree',
    slots: [
      { id: 'top', label: 'Top', color: '#4ade80', shape: 'triangle', points: '150,20 100,90 200,90' },
      { id: 'mid', label: 'Middle', color: '#22c55e', shape: 'triangle', points: '150,65 80,145 220,145' },
      { id: 'bot', label: 'Bottom', color: '#16a34a', shape: 'triangle', points: '150,115 60,200 240,200' },
      { id: 'trunk', label: 'Trunk', color: '#92400e', shape: 'rect', x: 130, y: 200, w: 40, h: 42 },
    ],
  },
]

function renderSlotShape(slot, props) {
  if (slot.shape === 'rect') {
    return <rect x={slot.x} y={slot.y} width={slot.w} height={slot.h} rx="4" {...props} />
  }
  return <polygon points={slot.points} {...props} />
}

function TangramPuzzles({ soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [idx, setIdx] = useState(0)
  const [selectedPiece, setSelectedPiece] = useState(null)
  const [placed, setPlaced] = useState({})
  const [nudge, setNudge] = useState('')

  const puzzle = TANGRAMS[idx]
  const done = puzzle.slots.every((s) => placed[s.id])

  const switchPuzzle = (nextIdx) => {
    playSfx('tap', soundEnabled)
    setIdx(nextIdx)
    setSelectedPiece(null)
    setPlaced({})
    setNudge('')
  }

  const handleSlotTap = (slot) => {
    if (placed[slot.id]) return
    if (!selectedPiece) {
      setNudge('First pick a colorful shape piece from the tray!')
      return
    }
    if (selectedPiece === slot.id) {
      playSfx('correct', soundEnabled)
      const next = { ...placed, [slot.id]: true }
      setPlaced(next)
      setSelectedPiece(null)
      setNudge('')
      if (puzzle.slots.every((s) => next[s.id])) {
        playSfx('fanfare', soundEnabled)
        onRecordWorldProgress?.('arcade', {
          activityId: `tangram-${puzzle.id}`,
          earnedStars: 2,
        })
      }
    } else {
      playSfx('wrong', soundEnabled)
      setNudge('That piece fits a different shadow slot! Try matching its outline.')
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Arcade
        </button>
        <h2 className="mod-title">🔶 Shape Tangram Lab</h2>
        <span className="mod-stat-pill">
          {Object.keys(placed).length}/{puzzle.slots.length} placed
        </span>
      </div>

      <div className="mod-tabs">
        {TANGRAMS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            className={`mod-tab ${idx === i ? 'active' : ''}`}
            onClick={() => switchPuzzle(i)}
          >
            {t.title}
          </button>
        ))}
      </div>

      <div className="mod-panel" style={{ alignItems: 'center' }}>
        <p className="mod-copy">Pick a piece below, then tap its matching silhouette slot!</p>

        {done && (
          <div className="mod-banner is-success">
            <span>🎉 You built the {puzzle.title}! (+2 ⭐)</span>
            <button
              type="button"
              className="btn btn-yellow btn-small"
              onClick={() => switchPuzzle((idx + 1) % TANGRAMS.length)}
            >
              Next Shape ▶
            </button>
          </div>
        )}
        {nudge && <div className="mod-banner is-nudge">{nudge}</div>}

        <svg
          viewBox="0 0 300 260"
          style={{
            width: '100%',
            maxWidth: 340,
            background: '#0f172a',
            borderRadius: 18,
            border: '3px solid rgba(255,255,255,0.4)',
          }}
        >
          {puzzle.slots.map((slot) => {
            const isPlaced = Boolean(placed[slot.id])
            return (
              <g
                key={slot.id}
                onClick={() => handleSlotTap(slot)}
                style={{ cursor: isPlaced ? 'default' : 'pointer' }}
              >
                {renderSlotShape(slot, {
                  fill: isPlaced ? slot.color : 'rgba(255,255,255,0.12)',
                  stroke: isPlaced ? '#ffffff' : '#94a3b8',
                  strokeWidth: isPlaced ? 2 : 3,
                  strokeDasharray: isPlaced ? undefined : '6 4',
                })}
              </g>
            )
          })}
        </svg>

        <div className="mod-row mod-row-center">
          {puzzle.slots.map((slot) => {
            const isPlaced = Boolean(placed[slot.id])
            const isSel = selectedPiece === slot.id
            return (
              <button
                key={slot.id}
                type="button"
                disabled={isPlaced}
                className={`mod-choice-btn ${isSel ? 'is-active' : ''}`}
                style={{
                  opacity: isPlaced ? 0.35 : 1,
                  borderColor: slot.color,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setSelectedPiece(slot.id)
                  setNudge('')
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    background: slot.color,
                    display: 'inline-block',
                  }}
                />
                {slot.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default TangramPuzzles
