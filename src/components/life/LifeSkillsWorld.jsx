import { useState } from 'react'
import {
  CLOCK_MISSIONS,
  CLOTHING_ITEMS,
  DAYS_OF_WEEK,
  MONEY_BUTTONS,
  SEASONS,
  STORE_ITEMS,
  WEATHER_SCENARIOS,
} from '../../utils/lifeSkillsData'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const TABS = [
  { id: 'clock', label: 'Clock Builder', icon: '🕰️' },
  { id: 'calendar', label: 'Calendar & Seasons', icon: '🗓️' },
  { id: 'weather', label: 'Weather Dresser', icon: '🌦️' },
  { id: 'store', label: 'Play Store', icon: '🪙' },
]

function LifeSkillsWorld({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('clock')
  const [missionIdx, setMissionIdx] = useState(0)
  const [hour, setHour] = useState(6)
  const [minute, setMinute] = useState(0)
  const [clkMsg, setClkMsg] = useState('')

  const [season, setSeason] = useState(SEASONS[0])
  const [dayIdx, setDayIdx] = useState(new Date().getDay())

  const [wIdx, setWIdx] = useState(0)
  const [pickedClothes, setPickedClothes] = useState([])
  const [wMsg, setWMsg] = useState('')

  const [storeItemIdx, setStoreItemIdx] = useState(0)
  const [paidCents, setPaidCents] = useState(0)
  const [storeMsg, setStoreMsg] = useState('')

  const stars = profile?.worldProgress?.life?.stars || 0
  const mission = CLOCK_MISSIONS[missionIdx]
  const scenario = WEATHER_SCENARIOS[wIdx]
  const storeItem = STORE_ITEMS[storeItemIdx]

  const formatMoney = (cents) =>
    cents >= 100 ? `$${(cents / 100).toFixed(2)}` : `${cents}¢`

  const hourAngle = ((hour % 12) + minute / 60) * 30
  const minAngle = minute * 6

  const checkClock = () => {
    if (hour === mission.hour && minute === mission.minute) {
      playSfx('fanfare', soundEnabled)
      onRecordWorldProgress?.('life', { activityId: mission.id, earnedStars: 2 })
      setClkMsg(`🎉 Exact match! ${mission.label} (+2 ⭐)`)
    } else {
      playSfx('wrong', soundEnabled)
      setClkMsg(`Target is ${mission.hour}:${String(mission.minute).padStart(2, '0')}. Keep adjusting!`)
    }
  }

  const toggleCloth = (id) => {
    playSfx('tap', soundEnabled)
    setPickedClothes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
    setWMsg('')
  }

  const checkWeather = () => {
    const ok =
      scenario.needed.every((n) => pickedClothes.includes(n)) &&
      pickedClothes.length === scenario.needed.length
    if (ok) {
      playSfx('fanfare', soundEnabled)
      onRecordWorldProgress?.('life', { activityId: `weather-${scenario.id}`, earnedStars: 2 })
      setWMsg(`🎉 Ready for the ${scenario.label}! (+2 ⭐)`)
    } else {
      playSfx('wrong', soundEnabled)
      setWMsg(`Pick the ${scenario.needed.length} best items for a ${scenario.label}!`)
    }
  }

  const checkPayment = () => {
    if (paidCents === storeItem.price) {
      playSfx('fanfare', soundEnabled)
      onRecordWorldProgress?.('life', { activityId: `store-${storeItem.id}`, earnedStars: 2 })
      setStoreMsg(`🎉 Exact payment for ${storeItem.name}! (+2 ⭐)`)
    } else if (paidCents > storeItem.price) {
      playSfx('correct', soundEnabled)
      setStoreMsg(`You paid extra! Change due: ${formatMoney(paidCents - storeItem.price)}.`)
    } else {
      playSfx('wrong', soundEnabled)
      setStoreMsg(`You need ${formatMoney(storeItem.price - paidCents)} more!`)
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">🕰️ Daily Life World</h2>
        <span className="mod-stat-pill">⭐ {stars}</span>
      </div>

      <div className="mod-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`mod-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => { playSfx('tap', soundEnabled); setTab(t.id) }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'clock' && (
        <div className="mod-panel" style={{ alignItems: 'center' }}>
          <div className="mod-badge">
            {mission.emoji} Mission: Set clock to <strong>{mission.hour}:{String(mission.minute).padStart(2, '0')}</strong> ({mission.label})
          </div>
          <svg viewBox="0 0 200 200" width="175" height="175">
            <circle cx="100" cy="100" r="90" fill="#ffffff" stroke="#0f172a" strokeWidth="8" />
            {[12,1,2,3,4,5,6,7,8,9,10,11].map((num, idx) => {
              const ang = (idx * 30 - 90) * (Math.PI / 180)
              return (
                <text
                  key={num}
                  x={100 + Math.cos(ang) * 70}
                  y={100 + Math.sin(ang) * 70 + 6}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  {num}
                </text>
              )
            })}
            <line
              x1="100" y1="100"
              x2={100 + Math.sin((hourAngle * Math.PI) / 180) * 44}
              y2={100 - Math.cos((hourAngle * Math.PI) / 180) * 44}
              stroke="#ef4444" strokeWidth="8" strokeLinecap="round"
            />
            <line
              x1="100" y1="100"
              x2={100 + Math.sin((minAngle * Math.PI) / 180) * 64}
              y2={100 - Math.cos((minAngle * Math.PI) / 180) * 64}
              stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"
            />
            <circle cx="100" cy="100" r="7" fill="#0f172a" />
          </svg>
          <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>
            {hour}:{String(minute).padStart(2, '0')}
          </div>
          <div className="mod-row mod-row-center">
            <button type="button" className="mod-choice-btn" onClick={() => setHour((h) => (h === 1 ? 12 : h - 1))}>−1 Hr</button>
            <button type="button" className="mod-choice-btn" onClick={() => setHour((h) => (h === 12 ? 1 : h + 1))}>+1 Hr</button>
            <button type="button" className="mod-choice-btn" onClick={() => setMinute((m) => (m + 15) % 60)}>+15 Min</button>
            <button type="button" className="btn btn-green btn-small" onClick={checkClock}>Check Time</button>
          </div>
          {clkMsg && (
            <div className={`mod-banner ${clkMsg.startsWith('🎉') ? 'is-success' : 'is-nudge'}`}>
              <span>{clkMsg}</span>
              {clkMsg.startsWith('🎉') && (
                <button
                  type="button"
                  className="btn btn-yellow btn-small"
                  onClick={() => { setMissionIdx((i) => (i + 1) % CLOCK_MISSIONS.length); setClkMsg('') }}
                >
                  Next Mission ▶
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'calendar' && (
        <div className="mod-panel">
          <h3 className="mod-subhead">🚂 Days of the Week Train</h3>
          <div className="mod-row">
            {DAYS_OF_WEEK.map((d, i) => (
              <button
                key={d}
                type="button"
                className={`mod-choice-btn ${dayIdx === i ? 'is-active' : ''}`}
                onClick={() => { playSfx('tap', soundEnabled); setDayIdx(i); speakText(d) }}
              >
                {i + 1}. {d}
              </button>
            ))}
          </div>
          <h3 className="mod-subhead">🎡 Four Seasons</h3>
          <div className="mod-grid mod-grid-4">
            {SEASONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="mod-card"
                style={{ background: s.color, color: '#0f172a', borderColor: season.id === s.id ? '#0f172a' : '#fff' }}
                onClick={() => { setSeason(s); speakText(`${s.name}. ${s.tip}`) }}
              >
                <div style={{ fontSize: '2.2rem' }}>{s.emoji}</div>
                <strong>{s.name}</strong>
                <span style={{ fontSize: '0.78rem' }}>{s.months}</span>
              </button>
            ))}
          </div>
          <div className="mod-banner">{season.emoji} {season.name}: {season.tip}</div>
        </div>
      )}

      {tab === 'weather' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <div className="mod-row">
              {WEATHER_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`mod-choice-btn ${wIdx === i ? 'is-active' : ''}`}
                  onClick={() => { setWIdx(i); setPickedClothes([]); setWMsg('') }}
                >
                  {sc.emoji} {sc.label}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-green btn-small" onClick={checkWeather}>
              Check Outfit
            </button>
          </div>
          <p className="mod-copy">Pick the 3 best items to wear for a <strong>{scenario.label}</strong>!</p>
          <div className="mod-grid mod-grid-3">
            {CLOTHING_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mod-card ${pickedClothes.includes(item.id) ? 'is-selected' : ''}`}
                onClick={() => toggleCloth(item.id)}
              >
                <span style={{ fontSize: '2.1rem' }}>{item.emoji}</span>
                <strong>{item.label}</strong>
              </button>
            ))}
          </div>
          {wMsg && <div className={`mod-banner ${wMsg.startsWith('🎉') ? 'is-success' : 'is-nudge'}`}>{wMsg}</div>}
        </div>
      )}

      {tab === 'store' && (
        <div className="mod-panel" style={{ alignItems: 'center' }}>
          <div className="mod-row">
            {STORE_ITEMS.map((it, i) => (
              <button
                key={it.id}
                type="button"
                className={`mod-choice-btn ${storeItemIdx === i ? 'is-active' : ''}`}
                onClick={() => { setStoreItemIdx(i); setPaidCents(0); setStoreMsg('') }}
              >
                {it.emoji} {it.name} ({formatMoney(it.price)})
              </button>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '4rem' }}>{storeItem.emoji}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>
              Price: {formatMoney(storeItem.price)} &bull; Paid: {formatMoney(paidCents)}
            </div>
          </div>
          <div className="mod-row mod-row-center">
            {MONEY_BUTTONS.map((m) => (
              <button
                key={m.label}
                type="button"
                className="btn btn-yellow btn-small"
                onClick={() => { playSfx('tap', soundEnabled); setPaidCents((p) => p + m.value); setStoreMsg('') }}
              >
                + {m.label}
              </button>
            ))}
            <button type="button" className="btn btn-back btn-small" onClick={() => { setPaidCents(0); setStoreMsg('') }}>
              Clear
            </button>
            <button type="button" className="btn btn-green btn-small" onClick={checkPayment}>
              Pay!
            </button>
          </div>
          {storeMsg && <div className={`mod-banner ${storeMsg.startsWith('🎉') || storeMsg.startsWith('You paid') ? 'is-success' : 'is-nudge'}`}>{storeMsg}</div>}
        </div>
      )}
    </div>
  )
}

export default LifeSkillsWorld
