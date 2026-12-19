import { useState } from 'react'
import {
  BODY_PARTS,
  HABITATS,
  HABITAT_ANIMALS,
  MAGNET_ITEMS,
  PLANETS,
  SCIENCE_QUIZ,
  SINK_OR_FLOAT,
  WATER_CYCLE,
} from '../../utils/scienceData'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const TABS = [
  { id: 'space', label: 'Solar System', icon: '🪐' },
  { id: 'habitats', label: 'Habitats', icon: '🌿' },
  { id: 'labs', label: 'Mini-Labs', icon: '🧪' },
  { id: 'body', label: 'Body & Weather', icon: '❤️' },
  { id: 'quiz', label: 'Science Quiz', icon: '🎯' },
]

function ScienceLab({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('space')
  const [selectedPlanet, setSelectedPlanet] = useState(PLANETS[3]) // Earth
  const [animalIdx, setAnimalIdx] = useState(0)
  const [habMsg, setHabMsg] = useState('')
  const [labMode, setLabMode] = useState('sink')
  const [labIdx, setLabIdx] = useState(0)
  const [labGuess, setLabGuess] = useState(null)
  const [cycleStep, setCycleStep] = useState(WATER_CYCLE[0])
  const [bodyPart, setBodyPart] = useState(BODY_PARTS[0])
  const [qIdx, setQIdx] = useState(0)
  const [qScore, setQScore] = useState(0)
  const [qMsg, setQMsg] = useState('')

  const stars = profile?.worldProgress?.science?.stars || 0
  const animal = HABITAT_ANIMALS[animalIdx]
  const labItems = labMode === 'sink' ? SINK_OR_FLOAT : MAGNET_ITEMS
  const labItem = labItems[labIdx % labItems.length]
  const quizItem = SCIENCE_QUIZ[qIdx]

  const award = (activityId, earned = 2) => {
    onRecordWorldProgress?.('science', { activityId, earnedStars: earned })
  }

  const handleHabitatPick = (habId) => {
    if (habId === animal.habitat) {
      playSfx('correct', soundEnabled)
      award(`hab-${animal.name}`, 1)
      setHabMsg(`✅ Yes! ${animal.name} lives in the ${habId}! (+1 ⭐)`)
      setTimeout(() => {
        setAnimalIdx((i) => (i + 1) % HABITAT_ANIMALS.length)
        setHabMsg('')
      }, 950)
    } else {
      playSfx('wrong', soundEnabled)
      setHabMsg(`Not quite! Where would a ${animal.name} feel at home?`)
    }
  }

  const handleLabGuess = (guessBool) => {
    const actual = labMode === 'sink' ? labItem.floats : labItem.magnetic
    const correct = guessBool === actual
    setLabGuess({ guessBool, actual, correct })
    playSfx(correct ? 'correct' : 'wrong', soundEnabled)
    if (correct) award(`lab-${labMode}-${labItem.name}`, 1)
  }

  const handleQuizPick = (choice) => {
    if (choice === quizItem.a) {
      playSfx('correct', soundEnabled)
      const next = qScore + 1
      setQScore(next)
      if (qIdx + 1 >= SCIENCE_QUIZ.length) {
        playSfx('fanfare', soundEnabled)
        award('science-quiz-done', 3)
        setQMsg(`🏆 Science Champion! You scored ${next}/${SCIENCE_QUIZ.length}! (+3 ⭐)`)
      } else {
        setQMsg('✅ Correct!')
        setTimeout(() => {
          setQIdx((i) => i + 1)
          setQMsg('')
        }, 650)
      }
    } else {
      playSfx('wrong', soundEnabled)
      setQMsg('Oops! Try another answer!')
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">🚀 Space &amp; Science Lab</h2>
        <span className="mod-stat-pill">⭐ {stars}</span>
      </div>

      <div className="mod-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`mod-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => {
              playSfx('tap', soundEnabled)
              setTab(t.id)
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'space' && (
        <div className="mod-panel">
          <p className="mod-copy">Tap any planet on the orbit strip to explore space facts!</p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              gap: 6,
              padding: '18px 10px',
              borderRadius: 18,
              background: 'radial-gradient(circle at 8% 50%, #78350f 0%, #0f172a 32%, #020617 100%)',
              overflowX: 'auto',
            }}
          >
            {PLANETS.map((p) => {
              const isSel = selectedPlanet.id === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playSfx('tap', soundEnabled)
                    setSelectedPlanet(p)
                    award(`planet-${p.id}`, 1)
                  }}
                  style={{
                    background: 'transparent',
                    border: isSel ? '3px solid #fde047' : '2px solid transparent',
                    borderRadius: 14,
                    padding: 6,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    color: '#f8fafc',
                    minWidth: 58,
                  }}
                >
                  <div
                    style={{
                      width: p.size + 14,
                      height: p.size + 14,
                      borderRadius: '50%',
                      background: p.color,
                      boxShadow: isSel ? `0 0 18px ${p.color}` : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: Math.max(14, p.size * 0.7),
                    }}
                  >
                    {p.emoji}
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700 }}>{p.name}</span>
                </button>
              )
            })}
          </div>

          <div className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
            <div className="mod-row mod-row-between" style={{ width: '100%' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                {selectedPlanet.emoji} {selectedPlanet.name}{' '}
                {selectedPlanet.order > 0 && (
                  <span className="mod-badge">Planet #{selectedPlanet.order}</span>
                )}
              </div>
              <button
                type="button"
                className="btn-icon-speaker btn-speaker-mini"
                onClick={() => speakText(`${selectedPlanet.name}. ${selectedPlanet.fact}`)}
                aria-label={`Read fact about ${selectedPlanet.name}`}
              >
                🔊
              </button>
            </div>
            <p className="mod-copy">{selectedPlanet.fact}</p>
          </div>
        </div>
      )}

      {tab === 'habitats' && (
        <div className="mod-panel">
          <h3 className="mod-subhead">Match the Animal to Its Habitat!</h3>
          <div style={{ textAlign: 'center', padding: 8 }}>
            <div style={{ fontSize: '4.2rem' }}>{animal.emoji}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>Where does the {animal.name} live?</div>
          </div>
          <div className="mod-grid mod-grid-4">
            {HABITATS.map((h) => (
              <button
                key={h.id}
                type="button"
                className="mod-card"
                style={{ background: h.color, borderColor: '#ffffff', color: '#ffffff' }}
                onClick={() => handleHabitatPick(h.id)}
              >
                <div style={{ fontSize: '2.2rem' }}>{h.emoji}</div>
                <strong style={{ fontSize: '1.05rem' }}>{h.label}</strong>
              </button>
            ))}
          </div>
          {habMsg && (
            <div className={`mod-banner ${habMsg.startsWith('✅') ? 'is-success' : 'is-nudge'}`}>
              {habMsg}
            </div>
          )}
        </div>
      )}

      {tab === 'labs' && (
        <div className="mod-panel">
          <div className="mod-tabs">
            <button
              type="button"
              className={`mod-choice-btn ${labMode === 'sink' ? 'is-active' : ''}`}
              onClick={() => { setLabMode('sink'); setLabIdx(0); setLabGuess(null) }}
            >
              💧 Sink or Float?
            </button>
            <button
              type="button"
              className={`mod-choice-btn ${labMode === 'magnet' ? 'is-active' : ''}`}
              onClick={() => { setLabMode('magnet'); setLabIdx(0); setLabGuess(null) }}
            >
              🧲 Magnet Lab
            </button>
          </div>

          <div style={{ textAlign: 'center', padding: 10 }}>
            <div style={{ fontSize: '4.4rem' }}>{labItem.emoji}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{labItem.name}</div>
            <p className="mod-copy">
              {labMode === 'sink'
                ? 'Make a scientist guess: Will it FLOAT or SINK in water?'
                : 'Make a scientist guess: Will a magnet ATTRACT it?'}
            </p>
          </div>

          <div className="mod-row mod-row-center">
            <button
              type="button"
              className="btn btn-blue"
              onClick={() => handleLabGuess(true)}
            >
              {labMode === 'sink' ? '🌊 It Floats!' : '🧲 Sticks!'}
            </button>
            <button
              type="button"
              className="btn btn-pink"
              onClick={() => handleLabGuess(false)}
            >
              {labMode === 'sink' ? '⚓ It Sinks!' : '🚫 Does Not Stick'}
            </button>
          </div>

          {labGuess && (
            <div className={`mod-banner ${labGuess.correct ? 'is-success' : 'is-nudge'}`}>
              <span>
                {labGuess.correct ? '🎉 Spot-on prediction! ' : '🔬 Good test! '}
                {labItem.why}
              </span>
              <button
                type="button"
                className="btn btn-yellow btn-small"
                onClick={() => { setLabIdx((i) => i + 1); setLabGuess(null) }}
              >
                Test Next Item ▶
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'body' && (
        <div className="mod-grid mod-grid-2">
          <div className="mod-panel">
            <h3 className="mod-subhead">💧 Water Cycle</h3>
            <div className="mod-grid mod-grid-2">
              {WATER_CYCLE.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`mod-card ${cycleStep.id === st.id ? 'is-selected' : ''}`}
                  onClick={() => {
                    playSfx('tap', soundEnabled)
                    setCycleStep(st)
                    speakText(`${st.title}. ${st.desc}`)
                  }}
                >
                  <div style={{ fontSize: '2rem' }}>{st.emoji}</div>
                  <strong>{st.step}. {st.title}</strong>
                </button>
              ))}
            </div>
            <div className="mod-banner">
              {cycleStep.emoji} <span>{cycleStep.desc}</span>
            </div>
          </div>

          <div className="mod-panel">
            <h3 className="mod-subhead">❤️ Human Body Explorer</h3>
            <div className="mod-row">
              {BODY_PARTS.map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  className={`mod-choice-btn ${bodyPart.id === bp.id ? 'is-active' : ''}`}
                  onClick={() => {
                    playSfx('tap', soundEnabled)
                    setBodyPart(bp)
                    speakText(`${bp.name}. ${bp.fact}`)
                  }}
                >
                  {bp.emoji} {bp.name}
                </button>
              ))}
            </div>
            <div className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
              <div style={{ fontSize: '2.2rem' }}>{bodyPart.emoji} {bodyPart.name}</div>
              <p className="mod-copy">{bodyPart.fact}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <div className="mod-panel">
          <div className="mod-badge">Question {qIdx + 1} / {SCIENCE_QUIZ.length} &bull; Score: {qScore}</div>
          <h3 className="mod-subhead" style={{ fontSize: '1.35rem' }}>{quizItem.q}</h3>
          <div className="mod-grid mod-grid-3">
            {quizItem.choices.map((c) => (
              <button
                key={c}
                type="button"
                className="mod-choice-btn"
                onClick={() => handleQuizPick(c)}
                disabled={qMsg.startsWith('🏆')}
              >
                {c}
              </button>
            ))}
          </div>
          {qMsg && (
            <div className={`mod-banner ${qMsg.startsWith('🏆') || qMsg.startsWith('✅') ? 'is-success' : 'is-nudge'}`}>
              <span>{qMsg}</span>
              {qMsg.startsWith('🏆') && (
                <button
                  type="button"
                  className="btn btn-yellow btn-small"
                  onClick={() => { setQIdx(0); setQScore(0); setQMsg('') }}
                >
                  Play Again
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ScienceLab
