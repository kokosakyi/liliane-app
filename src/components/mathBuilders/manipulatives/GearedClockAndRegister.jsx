import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

export function ClockFaceSvg({ hour = 3, minute = 0, size = 140 }) {
  const minuteAngle = minute * 6
  const hourAngle = (hour % 12) * 30 + minute * 0.5
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Clock showing ${hour}:${minute === 0 ? '00' : '30'}`}>
      <circle cx="60" cy="60" r="54" fill="#fffdf7" stroke="#f59e0b" strokeWidth="5" />
      {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, idx) => {
        const rad = ((idx * 30 - 90) * Math.PI) / 180
        const x = 60 + 41 * Math.cos(rad)
        const y = 60 + 41 * Math.sin(rad) + 4
        return (
          <text key={n} x={x} y={y} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">
            {n}
          </text>
        )
      })}
      <line
        x1="60"
        y1="60"
        x2={60 + 25 * Math.sin((hourAngle * Math.PI) / 180)}
        y2={60 - 25 * Math.cos((hourAngle * Math.PI) / 180)}
        stroke="#ef4444"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        x1="60"
        y1="60"
        x2={60 + 38 * Math.sin((minuteAngle * Math.PI) / 180)}
        y2={60 - 38 * Math.cos((minuteAngle * Math.PI) / 180)}
        stroke="#2563eb"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="60" r="4" fill="#1e293b" />
    </svg>
  )
}

function formatClockLabel(hr, min) {
  return min === 30 ? `Half past ${hr}` : `${hr} o'clock`
}

function GearedClockAndRegister({
  kind = 'geared-clock',
  mode = 'display',
  hour = 3,
  minute = 0,
  badge = null,
  startHour = 2,
  startMinute = 0,
  targetHour = 4,
  targetMinute = 0,
  coins = {},
  bills = {},
  unit = 'cents',
  target = 65,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
}) {
  const [curHour, setCurHour] = useState(startHour)
  const [curMin, setCurMin] = useState(startMinute)
  const [trayItems, setTrayItems] = useState([])

  useEffect(() => {
    setCurHour(startHour)
    setCurMin(startMinute)
    setTrayItems([])
  }, [mode, startHour, startMinute, targetHour, targetMinute, target])

  // ── GEARED ANALOG CLOCK ─────────────────────────────────────────────────
  if (kind === 'geared-clock') {
    const isDiscover = mode === 'discover-set'
    const dispH = isDiscover ? curHour : hour
    const dispM = isDiscover ? curMin : minute

    const stepMinutes = (deltaMin) => {
      playSfx('tap', soundEnabled)
      const totalMins = (((curHour % 12) * 60 + curMin + deltaMin) % 720 + 720) % 720
      const nextH = Math.floor(totalMins / 60) === 0 ? 12 : Math.floor(totalMins / 60)
      const nextM = totalMins % 60
      setCurHour(nextH)
      setCurMin(nextM)
      speakText(formatClockLabel(nextH, nextM), { rate: 0.92 })
      if (nextH === targetHour && nextM === targetMinute && !isDone) {
        onDiscoverComplete?.()
      }
    }

    return (
      <div className="mb-manip-card">
        {badge && <span className="mb-counter-pill">{badge}</span>}
        <ClockFaceSvg hour={dispH} minute={dispM} size={140} />
        {isDiscover && (
          <>
            <span className="mb-counter-pill">
              Now: {formatClockLabel(dispH, dispM)} (Goal: {formatClockLabel(targetHour, targetMinute)})
            </span>
            <div className="mb-choice-grid">
              <button type="button" className="btn btn-small btn-back" onClick={() => stepMinutes(-60)}>
                −1 hr
              </button>
              <button type="button" className="btn btn-small btn-back" onClick={() => stepMinutes(-30)}>
                −30 min
              </button>
              <button type="button" className="btn btn-small btn-yellow" onClick={() => stepMinutes(30)}>
                +30 min
              </button>
              <button type="button" className="btn btn-small btn-green" onClick={() => stepMinutes(60)}>
                +1 hr
              </button>
            </div>
          </>
        )}
      </div>
    )
  }

  // ── PLAY-STORE MONEY REGISTER ───────────────────────────────────────────
  if (mode === 'discover-pay') {
    const isCents = unit === 'cents'
    const palette = isCents ? [50, 25, 10, 5, 1] : [20, 10, 5, 1]
    const total = trayItems.reduce((a, b) => a + b, 0)
    const fmt = (v) => (isCents ? `${v}¢` : `$${v}`)

    return (
      <div className="mb-manip-card">
        <div className="mb-register-tray">
          <span className="mb-register-total">
            Tray: {fmt(total)} / {fmt(target)}
          </span>
          <div className="mb-register-items">
            {trayItems.length === 0 ? (
              <span className="mb-tray-empty">Tap {isCents ? 'coins' : 'bills'} below to add!</span>
            ) : (
              trayItems.map((val, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={isCents ? `mb-coin coin-${val}` : `mb-bill bill-${val}`}
                  onClick={() => {
                    playSfx('tap', soundEnabled)
                    setTrayItems((prev) => prev.filter((_, i) => i !== idx))
                  }}
                  title="Tap to remove"
                >
                  {fmt(val)}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="mb-choice-grid">
          {palette.map((val) => (
            <button
              key={val}
              type="button"
              className={isCents ? `mb-coin coin-${val}` : `mb-bill bill-${val}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                const next = [...trayItems, val]
                setTrayItems(next)
                const nextSum = next.reduce((a, b) => a + b, 0)
                if (nextSum === target && !isDone) {
                  speakText(`Exact amount! ${fmt(target)}!`, { rate: 0.92 })
                  onDiscoverComplete?.()
                }
              }}
            >
              +{fmt(val)}
            </button>
          ))}
          {trayItems.length > 0 && (
            <button
              type="button"
              className="btn btn-small btn-back"
              onClick={() => setTrayItems([])}
            >
              Clear
            </button>
          )}
        </div>
      </div>
    )
  }

  if (mode === 'display-coins') {
    const coinList = [50, 25, 10, 5, 1].flatMap((v) =>
      Array.from({ length: coins[v] || 0 }, () => v),
    )
    return (
      <div className="mb-manip-card">
        <div className="mb-register-items">
          {coinList.map((v, i) => (
            <span key={i} className={`mb-coin coin-${v}`}>
              {v}¢
            </span>
          ))}
        </div>
      </div>
    )
  }

  // display-bills
  const billList = [20, 10, 5, 1].flatMap((v) =>
    Array.from({ length: bills[v] || 0 }, () => v),
  )
  return (
    <div className="mb-manip-card">
      <div className="mb-register-items">
        {billList.map((v, i) => (
          <span key={i} className={`mb-bill bill-${v}`}>
            ${v}
          </span>
        ))}
      </div>
    </div>
  )
}

export default GearedClockAndRegister
