import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

function QueueAndPositionStage({
  mode = 'parade',
  critters = [],
  labels = [],
  anchor = 'left',
  targetPos = 4,
  targetIdx = 2,
  targetId = 'rocket',
  startStep = 3,
  targetStep = 7,
  highlight = 0,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [flagSide, setFlagSide] = useState(anchor)
  const [pickedIdx, setPickedIdx] = useState(null)

  useEffect(() => {
    setFlagSide(anchor)
    setPickedIdx(null)
  }, [mode, anchor])

  if (mode === 'parade' || mode === 'discover-parade') {
    const isDiscover = mode === 'discover-parade'
    const expectedIdx = flagSide === 'right' ? critters.length - targetPos : targetPos - 1
    return (
      <div className="mb-manip-card">
        <div className="mb-queue-header">
          <span className="mb-counter-pill">
            🚩 1st is on the {flagSide.toUpperCase()}!
          </span>
          {isDiscover && (
            <button
              type="button"
              className="btn btn-small btn-yellow"
              onClick={() => {
                playSfx('tap', soundEnabled)
                setFlagSide((s) => (s === 'left' ? 'right' : 'left'))
              }}
            >
              🔄 Flip 1st Flag
            </button>
          )}
        </div>

        <div className="mb-parade-row">
          {critters.map((emoji, idx) => {
            const ordNum = flagSide === 'left' ? idx + 1 : critters.length - idx
            const isFirst = ordNum === 1
            return (
              <button
                key={idx}
                type="button"
                disabled={!isDiscover}
                onClick={() => {
                  if (!isDiscover) return
                  playSfx('tap', soundEnabled)
                  setPickedIdx(idx)
                  if (flagSide === anchor && idx === expectedIdx && !isDone) {
                    onDiscoverComplete?.()
                  } else if (flagSide !== anchor) {
                    speakText(`Flip the 1st flag to ${anchor} first!`, { rate: 0.9 })
                  }
                }}
                className={`mb-parade-item ${isFirst ? 'is-first' : ''} ${
                  pickedIdx === idx ? 'is-picked' : ''
                }`}
              >
                <span className="mb-parade-emoji">{emoji}</span>
                {isFirst && <span className="mb-first-flag">🚩 1st</span>}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  if (mode === 'labeled-line' || mode === 'discover-between') {
    const isDiscover = mode === 'discover-between'
    return (
      <div className="mb-manip-card">
        <div className="mb-queue-header">
          <span className="mb-counter-pill">🏊 Pool is on the RIGHT →</span>
        </div>
        <div className="mb-parade-row">
          {critters.map((emoji, idx) => (
            <button
              key={idx}
              type="button"
              disabled={!isDiscover}
              onClick={() => {
                if (!isDiscover) return
                playSfx('tap', soundEnabled)
                setPickedIdx(idx)
                if (idx === targetIdx && !isDone) onDiscoverComplete?.()
              }}
              className={`mb-parade-item ${pickedIdx === idx ? 'is-picked' : ''}`}
            >
              <span className="mb-parade-emoji">{emoji}</span>
              <span className="mb-parade-name">{labels[idx]}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (mode === 'bookshelf' || mode === 'discover-bookshelf') {
    const isDiscover = mode === 'discover-bookshelf'
    const shelves = [
      [
        { id: 'paint', label: '🎨 Paint' },
        { id: 'rocket', label: '🚀 Rocket' },
        { id: 'hat', label: '🎩 Hat' },
      ],
      [
        { id: 'bear', label: '🧸 Bear' },
        { id: 'clock', label: '🕰️ Clock' },
        { id: 'books', label: '📚 Books' },
      ],
      [
        { id: 'duck', label: '🦆 Duck' },
        { id: 'ball', label: '⚽ Ball' },
        { id: 'car', label: '🚗 Car' },
      ],
    ]
    return (
      <div className="mb-manip-card">
        <div className="mb-bookshelf-grid">
          {shelves.flat().map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!isDiscover}
              onClick={() => {
                if (!isDiscover) return
                playSfx('tap', soundEnabled)
                setPickedIdx(item.id)
                if (item.id === targetId && !isDone) onDiscoverComplete?.()
              }}
              className={`mb-shelf-cell ${item.id === 'clock' ? 'is-center' : ''} ${
                pickedIdx === item.id ? 'is-picked' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Stairs
  const isDiscoverStairs = mode === 'discover-stairs'
  const steps = Array.from({ length: 10 }, (_, i) => i + 1)
  return (
    <div className="mb-manip-card">
      <div className="mb-stairs-row">
        {steps.map((s) => {
          const isHere = isDiscoverStairs ? s === startStep : s === highlight
          const isTarget = isDiscoverStairs && pickedIdx === s
          return (
            <button
              key={s}
              type="button"
              disabled={!isDiscoverStairs}
              onClick={() => {
                if (!isDiscoverStairs) return
                playSfx('tap', soundEnabled)
                setPickedIdx(s)
                if (s === targetStep && !isDone) onDiscoverComplete?.()
              }}
              className={`mb-stair-step ${isHere ? 'is-here' : ''} ${isTarget ? 'is-picked' : ''}`}
              style={{ height: `${28 + s * 6}px` }}
            >
              <span>{s}</span>
              {isHere && <span className="mb-stair-kid">🧒</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default QueueAndPositionStage
