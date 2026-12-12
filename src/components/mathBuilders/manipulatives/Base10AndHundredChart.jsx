import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

function Base10AndHundredChart({
  kind = 'base10-chart',
  mode = 'display',
  tens = 1,
  ones = 5,
  targetTens = 1,
  targetOnes = 6,
  startTens = 1,
  startOnes = 11,
  deltaOp = null,
  delta = 0,
  a = 0,
  b = 0,
  op = '+',
  startNum = 45,
  targetNum = 64,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [curTens, setCurTens] = useState(startTens)
  const [curOnes, setCurOnes] = useState(startOnes)
  const [hopNum, setHopNum] = useState(startNum)

  useEffect(() => {
    if (mode === 'discover-build') {
      setCurTens(0)
      setCurOnes(0)
    } else {
      setCurTens(startTens)
      setCurOnes(startOnes)
    }
    setHopNum(startNum)
  }, [mode, startTens, startOnes, startNum, targetTens, targetOnes, targetNum])

  // ── 100-CHART HOPPER ────────────────────────────────────────────────────
  if (kind === 'hundred-chart') {
    const isDiscover = mode === 'discover-hop'
    const activeVal = isDiscover ? hopNum : startNum
    const rowStart = Math.max(1, Math.floor((activeVal - 1) / 10) * 10 - 19)
    const clampedStart = Math.min(51, rowStart)
    const cells = Array.from({ length: 50 }, (_, i) => clampedStart + i)

    const doHop = (deltaVal) => {
      if (!isDiscover) return
      const next = hopNum + deltaVal
      if (next < 1 || next > 100) return
      playSfx('tap', soundEnabled)
      setHopNum(next)
      speakText(String(next), { rate: 1.0 })
      if (next === targetNum && !isDone) onDiscoverComplete?.()
    }

    return (
      <div className="mb-manip-card">
        <div className="mb-hundred-grid">
          {cells.map((num) => (
            <div
              key={num}
              className={`mb-hc-cell ${num === activeVal ? 'is-frog' : ''} ${
                isDiscover && num === targetNum ? 'is-goal' : ''
              }`}
            >
              {num === activeVal ? `🐸 ${num}` : num}
            </div>
          ))}
        </div>
        {isDiscover && (
          <div className="mb-choice-grid">
            <button type="button" className="btn btn-small btn-back" onClick={() => doHop(-10)}>
              ↑ −10
            </button>
            <button type="button" className="btn btn-small btn-back" onClick={() => doHop(-1)}>
              ← −1
            </button>
            <button type="button" className="btn btn-small btn-yellow" onClick={() => doHop(1)}>
              → +1
            </button>
            <button type="button" className="btn btn-small btn-green" onClick={() => doHop(10)}>
              ↓ +10
            </button>
          </div>
        )}
      </div>
    )
  }

  // ── MENTAL SPLIT BUBBLE (2-DIGIT LEFT-TO-RIGHT) ─────────────────────────
  if (mode === 'mental-split') {
    const bTens = Math.floor(b / 10) * 10
    const bOnes = b % 10
    const mid = op === '+' ? a + bTens : a - bTens
    return (
      <div className="mb-manip-card">
        <div className="mb-split-bubble">
          {bTens > 0 ? (
            <>
              <span>Step 1: {a} {op} {bTens} = <strong>{mid}</strong></span>
              <span>Step 2: {mid} {op} {bOnes} = <strong>?</strong></span>
            </>
          ) : (
            <span>Split {a} into Tens &amp; Ones, then {op} {b}!</span>
          )}
        </div>
      </div>
    )
  }

  // ── INTERACTIVE BASE-10 DISCOVER MODES ──────────────────────────────────
  if (mode === 'discover-build') {
    const checkDone = (t, o) => {
      if (t === targetTens && o === targetOnes && !isDone) onDiscoverComplete?.()
    }
    return (
      <div className="mb-manip-card">
        <div className="mb-pv-chart">
          <div className="mb-pv-col">
            <div className="mb-pv-head">Tens ({curTens})</div>
            <div className="mb-pv-rods">
              {Array.from({ length: curTens }, (_, i) => (
                <div key={i} className="mb-ten-rod" />
              ))}
            </div>
          </div>
          <div className="mb-pv-col">
            <div className="mb-pv-head">Ones ({curOnes})</div>
            <div className="mb-pv-ones">
              {Array.from({ length: curOnes }, (_, i) => (
                <div key={i} className="mb-one-cube" />
              ))}
            </div>
          </div>
        </div>
        <div className="mb-choice-grid">
          <button
            type="button"
            className="btn btn-small btn-yellow"
            disabled={curTens >= 9}
            onClick={() => {
              playSfx('tap', soundEnabled)
              const nt = curTens + 1
              setCurTens(nt)
              checkDone(nt, curOnes)
            }}
          >
            +1 Ten
          </button>
          <button
            type="button"
            className="btn btn-small btn-green"
            disabled={curOnes >= 9}
            onClick={() => {
              playSfx('tap', soundEnabled)
              const no = curOnes + 1
              setCurOnes(no)
              checkDone(curTens, no)
            }}
          >
            +1 One
          </button>
          <button
            type="button"
            className="btn btn-small btn-back"
            onClick={() => {
              setCurTens(0)
              setCurOnes(0)
            }}
          >
            Reset
          </button>
        </div>
        <span className="mb-counter-pill">
          Value: {curTens * 10 + curOnes} (Goal: {targetTens * 10 + targetOnes})
        </span>
      </div>
    )
  }

  if (mode === 'discover-bundle' || mode === 'discover-explode') {
    const isBundle = mode === 'discover-bundle'
    const didAction = isBundle ? curOnes < 10 : curOnes >= 10
    return (
      <div className="mb-manip-card">
        <div className="mb-pv-chart">
          <div className="mb-pv-col">
            <div className="mb-pv-head">Tens ({curTens})</div>
            <div className="mb-pv-rods">
              {Array.from({ length: curTens }, (_, i) => (
                <div key={i} className="mb-ten-rod" />
              ))}
            </div>
          </div>
          <div className="mb-pv-col">
            <div className="mb-pv-head">Ones ({curOnes})</div>
            <div className="mb-pv-ones">
              {Array.from({ length: curOnes }, (_, i) => (
                <div key={i} className="mb-one-cube" />
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-small btn-yellow"
          disabled={didAction}
          onClick={() => {
            playSfx('star', soundEnabled)
            if (isBundle) {
              setCurTens((t) => t + 1)
              setCurOnes((o) => o - 10)
            } else {
              setCurTens((t) => t - 1)
              setCurOnes((o) => o + 10)
            }
            if (!isDone) onDiscoverComplete?.()
          }}
        >
          {isBundle ? '📦 Bundle 10 Ones → 1 Ten' : '💥 Explode 1 Ten → 10 Ones'}
        </button>
      </div>
    )
  }

  // ── STATIC DISPLAY BASE-10 CHART ────────────────────────────────────────
  return (
    <div className="mb-manip-card">
      <div className="mb-pv-chart">
        <div className="mb-pv-col">
          <div className="mb-pv-head">Tens ({tens})</div>
          <div className="mb-pv-rods">
            {Array.from({ length: Math.min(10, tens) }, (_, i) => (
              <div key={i} className="mb-ten-rod" />
            ))}
          </div>
        </div>
        <div className="mb-pv-col">
          <div className="mb-pv-head">Ones ({ones})</div>
          <div className="mb-pv-ones">
            {Array.from({ length: ones }, (_, i) => (
              <div key={i} className="mb-one-cube" />
            ))}
          </div>
        </div>
      </div>
      {deltaOp && (
        <span className="mb-counter-pill">
          {tens * 10 + ones} {deltaOp} {delta} = ?
        </span>
      )}
    </div>
  )
}

export default Base10AndHundredChart
