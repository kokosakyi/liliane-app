import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

/**
 * Number-Bond Robot manipulative:
 * - mode="slice": interactive cube train of `whole` cubes; tap any gap or slide range
 *   to split into `partA` + `partB`, updating the robot's arms live!
 * - mode="display": shows whole belly + left/right part circles (with `?` if missing)
 */
function NumberBondRobot({
  mode = 'display',
  whole = 6,
  partA = 2,
  partB = 4,
  revealedAnswer = null,
  suggestedSplit = null,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [splitAt, setSplitAt] = useState(0)
  const [slicesTried, setSlicesTried] = useState(0)

  useEffect(() => {
    setSplitAt(0)
    setSlicesTried(0)
  }, [mode, whole, suggestedSplit])

  const hasReveal = mode === 'display' && revealedAnswer != null
  const wholeRevealed = hasReveal && whole === '?'
  const leftRevealed = hasReveal && partA === '?'
  const rightRevealed = hasReveal && partB === '?'

  const displayWhole = wholeRevealed ? revealedAnswer : whole
  const leftVal = mode === 'slice' ? (splitAt > 0 ? splitAt : '?') : leftRevealed ? revealedAnswer : partA
  const rightVal = mode === 'slice' ? (splitAt > 0 ? whole - splitAt : '?') : rightRevealed ? revealedAnswer : partB

  const handleSlice = (cutIndex) => {
    if (mode !== 'slice') return
    playSfx('tap', soundEnabled)
    setSplitAt(cutIndex)
    const nextTries = slicesTried + 1
    setSlicesTried(nextTries)
    const r = whole - cutIndex
    speakText(`${cutIndex} and ${r} make ${whole}!`, { rate: 0.92 })

    if (!isDone) {
      if (suggestedSplit != null) {
        if (cutIndex === suggestedSplit || cutIndex === whole - suggestedSplit) {
          onDiscoverComplete?.()
        }
      } else {
        onDiscoverComplete?.()
      }
    }
  }

  return (
    <div className="mb-manip-card mb-robot-card">
      {/* Friendly Robot SVG + Bond Diagram */}
      <div className="mb-robot-stage" role="img" aria-label="Number-Bond Robot">
        <div className="mb-robot-head">
          <span className="mb-robot-antenna" />
          <div className="mb-robot-eyes">
            <span className="mb-robot-eye" />
            <span className="mb-robot-eye" />
          </div>
        </div>

        <div className="mb-bond-tree">
          <div
            className={`mb-bond-circle is-whole ${displayWhole === '?' ? 'is-question' : ''} ${
              wholeRevealed ? 'is-revealed' : ''
            }`}
          >
            <span className="mb-bond-tag">Whole</span>
            <span className="mb-bond-num">{displayWhole}</span>
          </div>

          <svg className="mb-bond-connectors" viewBox="0 0 180 44" aria-hidden="true">
            <line x1="90" y1="0" x2="36" y2="44" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <line x1="90" y1="0" x2="144" y2="44" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          </svg>

          <div className="mb-bond-parts-row">
            <div
              className={`mb-bond-circle is-part-a ${leftVal === '?' ? 'is-question' : ''} ${
                leftRevealed ? 'is-revealed' : ''
              }`}
            >
              <span className="mb-bond-tag">Part</span>
              <span className="mb-bond-num">{leftVal}</span>
            </div>
            <div
              className={`mb-bond-circle is-part-b ${rightVal === '?' ? 'is-question' : ''} ${
                rightRevealed ? 'is-revealed' : ''
              }`}
            >
              <span className="mb-bond-tag">Part</span>
              <span className="mb-bond-num">{rightVal}</span>
            </div>
          </div>
        </div>
      </div>

      {hasReveal && (
        <div className="mb-manip-footer">
          <span className="mb-counter-pill mb-bond-confirmed-pill">
            {leftVal} and {rightVal} make {displayWhole}! ✓
          </span>
        </div>
      )}

      {/* Interactive Cube Slicer for Discover Mode */}
      {mode === 'slice' && (
        <div className="mb-cube-slicer-wrap">
          <div className="mb-cube-train" role="group" aria-label={`Cube train of ${whole}`}>
            {Array.from({ length: whole }, (_, idx) => {
              const isLeft = splitAt === 0 || idx < splitAt
              const hasGapAfter = idx < whole - 1
              const isSlicedHere = splitAt === idx + 1
              return (
                <div key={idx} className="mb-cube-unit-group">
                  <div
                    className={`mb-cube ${isLeft ? 'cube-a' : 'cube-b'} ${
                      splitAt > 0 && isSlicedHere ? 'just-left' : ''
                    }`}
                  >
                    {idx + 1}
                  </div>
                  {hasGapAfter && (
                    <button
                      type="button"
                      className={`mb-slice-gap ${isSlicedHere ? 'is-sliced' : ''}`}
                      onClick={() => handleSlice(idx + 1)}
                      aria-label={`Slice after cube ${idx + 1}`}
                      title={`Slice into ${idx + 1} and ${whole - (idx + 1)}`}
                    >
                      {isSlicedHere ? '⚡' : '✂️'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mb-slice-slider-row">
            <label className="mb-slice-label" htmlFor="cubeSliceRange">
              Or slide to split:
            </label>
            <input
              id="cubeSliceRange"
              type="range"
              min={1}
              max={Math.max(1, whole - 1)}
              value={splitAt > 0 ? splitAt : Math.floor(whole / 2)}
              onChange={(e) => handleSlice(Number(e.target.value))}
              className="mb-slice-range"
            />
          </div>

          {splitAt > 0 && (
            <div className="mb-manip-footer">
              <span className="mb-counter-pill">
                {splitAt} and {whole - splitAt} make {whole}!
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NumberBondRobot
