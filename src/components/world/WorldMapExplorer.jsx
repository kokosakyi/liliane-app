import { useState } from 'react'
import { WORLD_REGIONS } from '../../utils/worldExplorerData'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

function WorldMapExplorer({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [selectedId, setSelectedId] = useState(WORLD_REGIONS[0].id)
  const [questMode, setQuestMode] = useState(false)
  const [qIdx, setQIdx] = useState(0)
  const [qFeedback, setQFeedback] = useState('')
  const [qScore, setQScore] = useState(0)

  const worldMeta = profile?.worldProgress?.countries?.meta || {}
  const stamps = Array.isArray(worldMeta.passportStamps) ? worldMeta.passportStamps : []
  const region = WORLD_REGIONS.find((r) => r.id === selectedId) || WORLD_REGIONS[0]
  const currentQ = region.quiz[qIdx]

  const handleSelectRegion = (r) => {
    playSfx('tap', soundEnabled)
    setSelectedId(r.id)
    setQuestMode(false)
    setQIdx(0)
    setQFeedback('')
    setQScore(0)
  }

  const handleAnswer = (choice) => {
    if (choice === currentQ.a) {
      playSfx('correct', soundEnabled)
      const nextScore = qScore + 1
      setQScore(nextScore)
      if (qIdx + 1 >= region.quiz.length) {
        const nextStamps = stamps.includes(region.id) ? stamps : [...stamps, region.id]
        playSfx('fanfare', soundEnabled)
        onRecordWorldProgress?.('countries', {
          activityId: `stamp-${region.id}`,
          earnedStars: 3,
          metaPatch: { passportStamps: nextStamps },
        })
        setQFeedback(`STAMPED! You earned the ${region.name} Passport Stamp ${region.stampEmoji} (+3 ⭐)!`)
      } else {
        setQFeedback('Great! Next question...')
        setTimeout(() => {
          setQIdx((i) => i + 1)
          setQFeedback('')
        }, 700)
      }
    } else {
      playSfx('wrong', soundEnabled)
      setQFeedback('Not quite — try another answer!')
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← World Explorer
        </button>
        <h2 className="mod-title">🗺️ Interactive World Map</h2>
        <span className="mod-stat-pill">
          🛂 Stamps {stamps.length}/{WORLD_REGIONS.length}
        </span>
      </div>

      {/* Interactive SVG Continent Map */}
      <div className="mod-panel" style={{ padding: 10 }}>
        <svg
          viewBox="0 0 960 510"
          style={{
            width: '100%',
            height: 'auto',
            maxHeight: 240,
            borderRadius: 16,
            background: 'linear-gradient(180deg, #0ea5e9 0%, #0284c7 55%, #0369a1 100%)',
          }}
          role="img"
          aria-label="Clickable world map with seven continents"
        >
          {/* Decorative wave lines */}
          <path d="M 40,290 Q 90,280 140,290" stroke="rgba(255,255,255,0.22)" strokeWidth="3" fill="none" />
          <path d="M 330,210 Q 370,200 410,210" stroke="rgba(255,255,255,0.22)" strokeWidth="3" fill="none" />
          <path d="M 600,360 Q 650,350 700,360" stroke="rgba(255,255,255,0.22)" strokeWidth="3" fill="none" />

          {WORLD_REGIONS.map((r) => {
            const isSel = r.id === selectedId
            const hasStamp = stamps.includes(r.id)
            return (
              <g
                key={r.id}
                onClick={() => handleSelectRegion(r)}
                style={{ cursor: 'pointer' }}
              >
                <path
                  d={r.path}
                  fill={r.color}
                  stroke={isSel ? '#fef08a' : '#0f172a'}
                  strokeWidth={isSel ? 7 : 3}
                  strokeLinejoin="round"
                  opacity={isSel ? 1 : 0.88}
                />
                <text
                  x={r.labelPos[0]}
                  y={r.labelPos[1]}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontWeight="800"
                  fontSize="20"
                  fontFamily="Fredoka, sans-serif"
                >
                  {hasStamp ? `✅ ${r.name}` : r.name}
                </text>
              </g>
            )
          })}
        </svg>

        <div className="mod-row mod-row-center">
          {WORLD_REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`mod-tab ${selectedId === r.id ? 'active' : ''}`}
              onClick={() => handleSelectRegion(r)}
            >
              {stamps.includes(r.id) ? '✅' : r.stampEmoji} {r.name}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Continent Explorer Drawer */}
      <div className="mod-panel">
        <div className="mod-row mod-row-between">
          <div>
            <h3 className="mod-subhead" style={{ fontSize: '1.35rem' }}>
              {region.stampEmoji} {region.name}{' '}
              {stamps.includes(region.id) && <span className="mod-badge">🛂 Stamped!</span>}
            </h3>
            <p className="mod-copy">Greeting: <strong>{region.greeting}</strong></p>
          </div>
          <div className="mod-row">
            <button
              type="button"
              className="btn-icon-speaker btn-speaker-mini"
              onClick={() => speakText(region.greeting, { lang: region.greetingLang })}
              aria-label="Hear greeting"
            >
              🔊
            </button>
            <button
              type="button"
              className="btn btn-yellow btn-small"
              onClick={() => {
                playSfx('tap', soundEnabled)
                setQuestMode((m) => !m)
                setQIdx(0)
                setQFeedback('')
              }}
            >
              {questMode ? '📚 View Facts' : '🎯 Stamp Quest'}
            </button>
          </div>
        </div>

        {!questMode ? (
          <>
            <div className="mod-grid mod-grid-2">
              {region.landmarks.map((lm) => (
                <div key={lm.name} className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                  <div style={{ fontSize: '1.8rem' }}>
                    {lm.icon} <strong>{lm.name}</strong>
                  </div>
                  <p className="mod-copy">{lm.fact}</p>
                </div>
              ))}
            </div>
            <div className="mod-grid mod-grid-2">
              <div className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                <strong>🐾 Iconic Wildlife</strong>
                <div className="mod-row">{region.wildlife.map((w) => <span key={w} className="mod-badge">{w}</span>)}</div>
              </div>
              <div className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                <strong>🍽️ Famous Foods</strong>
                <div className="mod-row">{region.foods.map((f) => <span key={f} className="mod-badge">{f}</span>)}</div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="mod-badge">Question {qIdx + 1} of {region.quiz.length}</div>
            <div className="mod-subhead">{currentQ.q}</div>
            <div className="mod-grid mod-grid-3">
              {currentQ.choices.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="mod-choice-btn"
                  onClick={() => handleAnswer(c)}
                  disabled={qFeedback.startsWith('STAMPED')}
                >
                  {c}
                </button>
              ))}
            </div>
            {qFeedback && (
              <div className={`mod-banner ${qFeedback.startsWith('STAMPED') || qFeedback.startsWith('Great') ? 'is-success' : 'is-nudge'}`}>
                {qFeedback}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default WorldMapExplorer
