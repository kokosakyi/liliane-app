import { useState } from 'react'
import { playSfx } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const SCENES = [
  {
    id: 'space',
    title: '🚀 Space Station',
    bg: 'linear-gradient(180deg, #0f172a 0%, #312e81 100%)',
    items: [
      { id: 'd1', x: 18, y: 24, a: '⭐', b: '🌙', diff: true, hint: 'Check the top-left sky!' },
      { id: 'd2', x: 50, y: 20, a: '🪐', b: '🪐', diff: false },
      { id: 'd3', x: 80, y: 28, a: '🚀', b: '🛸', diff: true, hint: 'Look at the flying ship on the right!' },
      { id: 'd4', x: 25, y: 66, a: '🧑‍🚀', b: '🧑‍🚀', diff: false },
      { id: 'd5', x: 52, y: 62, a: '🌍', b: '🌕', diff: true, hint: 'What planet is floating in the middle?' },
      { id: 'd6', x: 78, y: 74, a: '☄️', b: '✨', diff: true, hint: 'Check the bottom-right sparkle!' },
      { id: 'd7', x: 42, y: 86, a: '🛰️', b: '🛰️', diff: false },
      { id: 'd8', x: 64, y: 42, a: '👾', b: '🤖', diff: true, hint: 'Look between the planet and ship!' },
    ],
  },
  {
    id: 'meadow',
    title: '🌼 Dino Meadow',
    bg: 'linear-gradient(180deg, #38bdf8 0%, #bbf7d0 75%, #4ade80 100%)',
    items: [
      { id: 'm1', x: 18, y: 22, a: '☀️', b: '☁️', diff: true, hint: 'Look at the top-left weather!' },
      { id: 'm2', x: 52, y: 20, a: '🦋', b: '🐝', diff: true, hint: 'Who is flying in the sky?' },
      { id: 'm3', x: 82, y: 26, a: '🌈', b: '🌈', diff: false },
      { id: 'm4', x: 26, y: 65, a: '🦖', b: '🦕', diff: true, hint: 'Check which dinosaur is on the left!' },
      { id: 'm5', x: 55, y: 68, a: '🌋', b: '🌋', diff: false },
      { id: 'm6', x: 80, y: 70, a: '🌴', b: '🌲', diff: true, hint: 'Look at the tree on the right!' },
      { id: 'm7', x: 40, y: 85, a: '🥚', b: '🥚', diff: false },
      { id: 'm8', x: 68, y: 86, a: '🌸', b: '🌻', diff: true, hint: 'Check the flower near the bottom right!' },
    ],
  },
  {
    id: 'reef',
    title: '🐠 Coral Reef',
    bg: 'linear-gradient(180deg, #06b6d4 0%, #0284c7 65%, #1e3a8a 100%)',
    items: [
      { id: 'r1', x: 20, y: 24, a: '🐬', b: '🐳', diff: true, hint: 'Check the top-left swimmer!' },
      { id: 'r2', x: 52, y: 26, a: '🫧', b: '🫧', diff: false },
      { id: 'r3', x: 80, y: 24, a: '🐠', b: '🐡', diff: true, hint: 'Check the fish on the top right!' },
      { id: 'r4', x: 24, y: 66, a: '🐙', b: '🦑', diff: true, hint: 'Look at the tentacle friend on the left!' },
      { id: 'r5', x: 52, y: 70, a: '🐢', b: '🐢', diff: false },
      { id: 'r6', x: 80, y: 70, a: '🦀', b: '🦞', diff: true, hint: 'Look at the bottom-right shell friend!' },
      { id: 'r7', x: 40, y: 86, a: '⭐', b: '🐚', diff: true, hint: 'Check the bottom floor!' },
      { id: 'r8', x: 68, y: 86, a: '🪸', b: '🪸', diff: false },
    ],
  },
]

function SpotDifference({ soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [sceneIdx, setSceneIdx] = useState(0)
  const [foundIds, setFoundIds] = useState([])
  const [hintText, setHintText] = useState('')

  const scene = SCENES[sceneIdx]
  const totalDiffs = scene.items.filter((i) => i.diff).length
  const isComplete = foundIds.length === totalDiffs

  const switchScene = (idx) => {
    playSfx('tap', soundEnabled)
    setSceneIdx(idx)
    setFoundIds([])
    setHintText('')
  }

  const handleTapItem = (item) => {
    if (item.diff && !foundIds.includes(item.id)) {
      playSfx('correct', soundEnabled)
      const next = [...foundIds, item.id]
      setFoundIds(next)
      setHintText('')
      if (next.length === totalDiffs) {
        playSfx('fanfare', soundEnabled)
        onRecordWorldProgress?.('arcade', {
          activityId: `spot-${scene.id}`,
          earnedStars: 2,
        })
      }
    } else if (!item.diff) {
      playSfx('wrong', soundEnabled)
    }
  }

  const showHint = () => {
    const remaining = scene.items.find((i) => i.diff && !foundIds.includes(i.id))
    if (remaining) {
      setHintText(`💡 ${remaining.hint}`)
    }
  }

  const renderPanel = (which) => (
    <div
      style={{
        position: 'relative',
        flex: 1,
        minWidth: 220,
        height: 230,
        borderRadius: 18,
        background: scene.bg,
        border: '3px solid rgba(255,255,255,0.5)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 6,
          left: 8,
          background: 'rgba(15,23,42,0.7)',
          color: '#fff',
          padding: '2px 8px',
          borderRadius: 999,
          fontSize: '0.75rem',
          fontWeight: 700,
        }}
      >
        Scene {which}
      </div>
      {scene.items.map((item) => {
        const isFound = foundIds.includes(item.id)
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleTapItem(item)}
            style={{
              position: 'absolute',
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)',
              background: isFound ? 'rgba(74,222,128,0.35)' : 'transparent',
              border: isFound ? '3px solid #4ade80' : '2px solid transparent',
              borderRadius: '50%',
              fontSize: '2.1rem',
              padding: 4,
              cursor: 'pointer',
              lineHeight: 1,
            }}
            aria-label={`Scene ${which} item`}
          >
            {which === 'A' ? item.a : item.b}
          </button>
        )
      })}
    </div>
  )

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Arcade
        </button>
        <h2 className="mod-title">🔎 Spot the Difference</h2>
        <span className="mod-stat-pill">
          Found {foundIds.length}/{totalDiffs}
        </span>
      </div>

      <div className="mod-tabs">
        {SCENES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className={`mod-tab ${sceneIdx === idx ? 'active' : ''}`}
            onClick={() => switchScene(idx)}
          >
            {s.title}
          </button>
        ))}
        <button type="button" className="btn btn-yellow btn-small" onClick={showHint}>
          💡 Hint
        </button>
      </div>

      <div className="mod-panel">
        <p className="mod-copy">Tap the {totalDiffs} items that are different between Scene A and Scene B!</p>
        {hintText && <div className="mod-banner">{hintText}</div>}
        {isComplete && (
          <div className="mod-banner is-success">
            <span>🏆 Sharp eyes! You found all {totalDiffs} differences! (+2 ⭐)</span>
            <button
              type="button"
              className="btn btn-yellow btn-small"
              onClick={() => switchScene((sceneIdx + 1) % SCENES.length)}
            >
              Next Scene ▶
            </button>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {renderPanel('A')}
          {renderPanel('B')}
        </div>
      </div>
    </div>
  )
}

export default SpotDifference
