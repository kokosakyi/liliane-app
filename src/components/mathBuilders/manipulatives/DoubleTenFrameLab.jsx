import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

function MiniFrame({ countA = 0, countB = 0, emoji = '⭐', isGold = false, popped = [], onPop = null }) {
  return (
    <div className={`mb-ten-frame-grid ${isGold ? 'is-gold-ten' : ''}`}>
      {Array.from({ length: 10 }, (_, idx) => {
        const isA = idx < countA
        const isB = !isA && idx < countA + countB
        const isPopped = popped.includes(idx)
        const filled = isA || isB
        return (
          <button
            key={idx}
            type="button"
            disabled={!onPop || !filled}
            onClick={() => onPop?.(idx)}
            className={`mb-tf-cell ${isA ? 'is-prefill' : isB ? 'is-placed' : 'is-empty'} ${
              isPopped ? 'is-popped' : ''
            }`}
          >
            <span className="mb-tf-token">{filled ? emoji : ''}</span>
            {isPopped && <span className="mb-tf-cross">✕</span>}
          </button>
        )
      })}
    </div>
  )
}

function DoubleTenFrameLab({
  mode = 'display',
  a = 10,
  b = 4,
  total = 14,
  take = 8,
  targetBundle = 10,
  targetPop = 8,
  emoji = '⭐',
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [bundled, setBundled] = useState([])
  const [moved, setMoved] = useState(0)
  const [popped, setPopped] = useState([])

  useEffect(() => {
    setBundled([])
    setMoved(0)
    setPopped([])
  }, [mode, a, b, total, targetBundle, targetPop])

  if (mode === 'discover-bundle') {
    const done = bundled.length === targetBundle
    return (
      <div className="mb-manip-card">
        <div className="mb-bundle-grid">
          {Array.from({ length: total }, (_, idx) => {
            const isPicked = bundled.includes(idx)
            return (
              <button
                key={idx}
                type="button"
                className={`mb-bundle-item ${isPicked ? 'is-bundled' : ''}`}
                onClick={() => {
                  if (done) return
                  playSfx('tap', soundEnabled)
                  const next = isPicked ? bundled.filter((x) => x !== idx) : [...bundled, idx]
                  setBundled(next)
                  if (next.length === targetBundle && !isDone) {
                    speakText(`10 bundled! 10 and ${total - 10} make ${total}!`, { rate: 0.92 })
                    onDiscoverComplete?.()
                  }
                }}
              >
                {emoji}
              </button>
            )
          })}
        </div>
        <span className="mb-counter-pill">
          Bundled: {bundled.length} / 10 &bull; Outside: {total - bundled.length}
        </span>
      </div>
    )
  }

  if (mode === 'discover-make-10') {
    const need = 10 - a
    const leftCount = a + moved
    const rightCount = b - moved
    const madeTen = leftCount === 10
    return (
      <div className="mb-manip-card">
        <div className="mb-double-tf-row">
          <MiniFrame countA={a} countB={moved} emoji={emoji} isGold={madeTen} />
          <MiniFrame countA={0} countB={rightCount} emoji={emoji} />
        </div>
        <div className="mb-manip-footer">
          <span className="mb-counter-pill">
            {madeTen ? `10 + ${rightCount} = ${a + b}! 🌟` : `${leftCount} + ${rightCount}`}
          </span>
          {moved < need && (
            <button
              type="button"
              className="btn btn-yellow btn-small"
              onClick={() => {
                playSfx('tap', soundEnabled)
                const next = moved + 1
                setMoved(next)
                if (next === need && !isDone) {
                  speakText(`Ten! 10 plus ${b - next} equals ${a + b}!`, { rate: 0.92 })
                  onDiscoverComplete?.()
                }
              }}
            >
              ← Move 1 to Make 10
            </button>
          )}
        </div>
      </div>
    )
  }

  if (mode === 'discover-sub-10') {
    const extra = total - 10
    const leftInTen = 10 - popped.length
    return (
      <div className="mb-manip-card">
        <div className="mb-double-tf-row">
          <MiniFrame
            countA={10}
            emoji={emoji}
            popped={popped}
            onPop={(idx) => {
              playSfx('tap', soundEnabled)
              setPopped((prev) => {
                const next = prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                if (next.length === targetPop && !isDone) {
                  speakText(`10 minus ${targetPop} is ${10 - targetPop}, plus ${extra} equals ${total - targetPop}!`, { rate: 0.92 })
                  onDiscoverComplete?.()
                }
                return next
              })
            }}
          />
          <MiniFrame countA={0} countB={extra} emoji={emoji} />
        </div>
        <span className="mb-counter-pill">
          Popped: {popped.length}/{targetPop} &bull; Left: {leftInTen} + {extra} = {leftInTen + extra}
        </span>
      </div>
    )
  }

  if (mode === 'sub-from-10-display') {
    const extra = Math.max(0, total - 10)
    const poppedIdx = Array.from({ length: take }, (_, i) => 9 - i)
    return (
      <div className="mb-manip-card">
        <div className="mb-double-tf-row">
          <MiniFrame countA={10} emoji={emoji} popped={poppedIdx} />
          <MiniFrame countA={0} countB={extra} emoji={emoji} />
        </div>
      </div>
    )
  }

  if (mode === 'make-10-display') {
    return (
      <div className="mb-manip-card">
        <div className="mb-double-tf-row">
          <MiniFrame countA={a} emoji={emoji} />
          <MiniFrame countA={0} countB={b} emoji={emoji} />
        </div>
      </div>
    )
  }

  // Default display (a + b)
  const f1A = Math.min(10, a)
  const f1B = Math.max(0, Math.min(10 - f1A, b))
  const remA = Math.max(0, a - 10)
  const remB = Math.max(0, a + b - 10 - remA)
  return (
    <div className="mb-manip-card">
      <div className="mb-double-tf-row">
        <MiniFrame countA={f1A} countB={f1B} emoji={emoji} isGold={f1A === 10 && f1B === 0} />
        <MiniFrame countA={remA} countB={remB} emoji={emoji} />
      </div>
    </div>
  )
}

export default DoubleTenFrameLab
