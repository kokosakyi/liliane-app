import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

/**
 * Interactive Ten-Frame manipulative supporting:
 * - mode="display": static/two-color/missing-partner view
 * - mode="build": tap empty squares (or drag/swipe across) to place tokens up to targetCount
 * - mode="crossout": tap glowing tokens to pop/cross them out down to targetPop
 * - mode="crossout-display": shows total tokens with `crossed` crossed out
 */
function InteractiveTenFrame({
  mode = 'display',
  filledA = 0,
  filledB = 0,
  total = 0,
  crossed = 0,
  prefillCount = 0,
  targetCount = 0,
  targetPop = 0,
  showMissingQuestion = false,
  emoji = '⭐',
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [placedSlots, setPlacedSlots] = useState(() => {
    const arr = Array(10).fill(false)
    for (let i = 0; i < prefillCount && i < 10; i++) arr[i] = true
    return arr
  })
  const [poppedSlots, setPoppedSlots] = useState(() => Array(10).fill(false))
  const [isPointerDown, setIsPointerDown] = useState(false)

  useEffect(() => {
    const arr = Array(10).fill(false)
    for (let i = 0; i < prefillCount && i < 10; i++) arr[i] = true
    setPlacedSlots(arr)
    setPoppedSlots(Array(10).fill(false))
  }, [mode, prefillCount, targetCount, targetPop])

  useEffect(() => {
    const handleUp = () => setIsPointerDown(false)
    window.addEventListener('pointerup', handleUp)
    return () => window.removeEventListener('pointerup', handleUp)
  }, [])

  const placedCount = placedSlots.filter(Boolean).length
  const poppedCount = poppedSlots.filter(Boolean).length

  useEffect(() => {
    if (isDone) return
    if (mode === 'build' && placedCount === targetCount && targetCount > 0) {
      onDiscoverComplete?.()
    } else if (mode === 'crossout' && poppedCount === targetPop && targetPop > 0) {
      onDiscoverComplete?.()
    }
  }, [mode, placedCount, poppedCount, targetCount, targetPop, isDone, onDiscoverComplete])

  const handleToggleBuildSlot = (idx, forceAdd = false) => {
    if (mode !== 'build' || idx < prefillCount) return
    setPlacedSlots((prev) => {
      const next = [...prev]
      if (forceAdd && next[idx]) return prev
      next[idx] = forceAdd ? true : !next[idx]
      const count = next.filter(Boolean).length
      playSfx('tap', soundEnabled)
      if (count <= 10) {
        speakText(String(count), { rate: 1.0 })
      }
      return next
    })
  }

  const handleTogglePopSlot = (idx, forcePop = false) => {
    if (mode !== 'crossout' || idx >= prefillCount) return
    setPoppedSlots((prev) => {
      const next = [...prev]
      if (forcePop && next[idx]) return prev
      next[idx] = forcePop ? true : !next[idx]
      playSfx('tap', soundEnabled)
      return next
    })
  }

  if (mode === 'build') {
    const addedSoFar = placedCount - prefillCount
    const needed = Math.max(0, targetCount - prefillCount)
    return (
      <div className="mb-manip-card">
        <div className="mb-ten-frame-grid" role="group" aria-label="Interactive ten-frame builder">
          {placedSlots.map((filled, idx) => {
            const isLockedPrefill = idx < prefillCount
            return (
              <button
                key={idx}
                type="button"
                className={`mb-tf-cell ${filled ? (isLockedPrefill ? 'is-prefill' : 'is-placed') : 'is-empty'} ${idx < 5 ? 'is-top-row' : 'is-bot-row'}`}
                onPointerDown={() => {
                  setIsPointerDown(true)
                  handleToggleBuildSlot(idx)
                }}
                onPointerEnter={() => {
                  if (isPointerDown) handleToggleBuildSlot(idx, true)
                }}
                aria-label={`Square ${idx + 1}${filled ? ' filled' : ' empty'}`}
              >
                <span className="mb-tf-token">{filled ? emoji : ''}</span>
              </button>
            )
          })}
        </div>
        <div className="mb-manip-footer">
          <span className="mb-counter-pill">
            {prefillCount > 0
              ? `${prefillCount} + ${addedSoFar} = ${placedCount} (Goal: ${targetCount})`
              : `${placedCount} / ${targetCount} ${emoji}`}
          </span>
          {placedCount > targetCount && (
            <span className="mb-nudge-pill">Too many! Tap one to remove ({needed > 0 ? `need ${targetCount}` : ''})</span>
          )}
        </div>
      </div>
    )
  }

  if (mode === 'crossout') {
    const remaining = prefillCount - poppedCount
    return (
      <div className="mb-manip-card">
        <div className="mb-ten-frame-grid" role="group" aria-label="Interactive subtraction ten-frame">
          {Array.from({ length: 10 }, (_, idx) => {
            const exists = idx < prefillCount
            const isPopped = poppedSlots[idx]
            return (
              <button
                key={idx}
                type="button"
                disabled={!exists}
                className={`mb-tf-cell ${exists ? (isPopped ? 'is-popped' : 'is-prefill') : 'is-empty'}`}
                onPointerDown={() => {
                  setIsPointerDown(true)
                  handleTogglePopSlot(idx)
                }}
                onPointerEnter={() => {
                  if (isPointerDown) handleTogglePopSlot(idx, true)
                }}
                aria-label={exists ? (isPopped ? `Crossed out ${idx + 1}` : `Tap to cross out ${idx + 1}`) : 'Empty'}
              >
                {exists && (
                  <>
                    <span className="mb-tf-token">{emoji}</span>
                    {isPopped && <span className="mb-tf-cross">✕</span>}
                  </>
                )}
              </button>
            )
          })}
        </div>
        <div className="mb-manip-footer">
          <span className="mb-counter-pill">
            Popped: {poppedCount} / {targetPop} &bull; Left: {remaining}
          </span>
        </div>
      </div>
    )
  }

  if (mode === 'crossout-display') {
    const activeLeft = Math.max(0, total - crossed)
    return (
      <div className="mb-manip-card">
        <div className="mb-ten-frame-grid" role="img" aria-label={`${total} items with ${crossed} crossed out`}>
          {Array.from({ length: 10 }, (_, idx) => {
            const exists = idx < total
            const isCrossed = exists && idx >= activeLeft
            return (
              <div
                key={idx}
                className={`mb-tf-cell ${exists ? (isCrossed ? 'is-popped' : 'is-prefill') : 'is-empty'}`}
              >
                {exists && (
                  <>
                    <span className="mb-tf-token">{emoji}</span>
                    {isCrossed && <span className="mb-tf-cross">✕</span>}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Default display mode (1 or 2 parts, optionally showing missing ?)
  return (
    <div className="mb-manip-card">
      <div className="mb-ten-frame-grid" role="img" aria-label="Ten-frame visual">
        {Array.from({ length: 10 }, (_, idx) => {
          let cls = 'is-empty'
          let content = ''
          if (idx < filledA) {
            cls = 'is-prefill'
            content = emoji
          } else if (idx < filledA + filledB) {
            cls = showMissingQuestion ? 'is-missing' : 'is-placed'
            content = showMissingQuestion ? '❓' : '🔵'
          }
          return (
            <div key={idx} className={`mb-tf-cell ${cls}`}>
              <span className="mb-tf-token">{content}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default InteractiveTenFrame
