import { useEffect, useRef, useState } from 'react'
import { CODING_LEVELS, LOGIC_PATTERNS } from '../../utils/codingData'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const DIRS = {
  U: { dr: -1, dc: 0, icon: '⬆️' },
  D: { dr: 1, dc: 0, icon: '⬇️' },
  L: { dr: 0, dc: -1, icon: '⬅️' },
  R: { dr: 0, dc: 1, icon: '➡️' },
}

function CodeBotLab({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('grid')
  const [lvlIdx, setLvlIdx] = useState(0)
  const level = CODING_LEVELS[lvlIdx]
  const [code, setCode] = useState(() => [...level.starterCode])
  const [botPos, setBotPos] = useState(level.start)
  const [hasKey, setHasKey] = useState(false)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')

  const [patIdx, setPatIdx] = useState(0)
  const [patMsg, setPatMsg] = useState('')
  const timerRef = useRef(null)

  const stars = profile?.worldProgress?.coding?.stars || 0
  const pattern = LOGIC_PATTERNS[patIdx]

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const loadLevel = (idx) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setRunning(false)
    setLvlIdx(idx)
    const lv = CODING_LEVELS[idx]
    setCode([...lv.starterCode])
    setBotPos(lv.start)
    setHasKey(false)
    setStatus('')
  }

  const addBlock = (dir, repeat = 1) => {
    if (running) return
    playSfx('tap', soundEnabled)
    setCode((prev) => [...prev, ...Array(repeat).fill(dir)].slice(0, 14))
  }

  const runProgram = () => {
    if (running || code.length === 0) return
    setRunning(true)
    setStatus('Beep boop! Running code...')
    let [r, c] = level.start
    let collectedKey = !level.keyPos
    setBotPos([r, c])
    setHasKey(false)

    let i = 0
    timerRef.current = setInterval(() => {
      if (i >= code.length) {
        clearInterval(timerRef.current)
        setRunning(false)
        setStatus('Almost! Code ended before reaching the star.')
        playSfx('wrong', soundEnabled)
        return
      }
      const step = DIRS[code[i]]
      const nr = r + step.dr
      const nc = c + step.dc
      const hitWall = nr < 0 || nr >= level.size || nc < 0 || nc >= level.size
      const hitRock = level.rocks.some(([rr, rc]) => rr === nr && rc === nc)
      if (hitWall || hitRock) {
        clearInterval(timerRef.current)
        setRunning(false)
        setStatus('Bonk! Code Bot bumped into a wall or puddle — try adjusting!')
        playSfx('wrong', soundEnabled)
        return
      }
      r = nr
      c = nc
      setBotPos([r, c])
      playSfx('tap', soundEnabled)
      if (level.keyPos && r === level.keyPos[0] && c === level.keyPos[1]) {
        collectedKey = true
        setHasKey(true)
        playSfx('correct', soundEnabled)
      }
      if (r === level.star[0] && c === level.star[1]) {
        clearInterval(timerRef.current)
        setRunning(false)
        if (!collectedKey) {
          setStatus('Grab the golden key 🔑 first!')
          playSfx('wrong', soundEnabled)
          return
        }
        playSfx('fanfare', soundEnabled)
        setStatus(`🎉 Level cleared! (+3 ⭐)`)
        onRecordWorldProgress?.('coding', { activityId: level.id, earnedStars: 3 })
        return
      }
      i += 1
    }, 380)
  }

  const handlePatternChoice = (choice) => {
    if (choice === pattern.answer) {
      playSfx('correct', soundEnabled)
      setPatMsg('🎉 Logic genius! (+2 ⭐)')
      onRecordWorldProgress?.('coding', { activityId: pattern.id, earnedStars: 2 })
    } else {
      playSfx('wrong', soundEnabled)
      setPatMsg('Look closely at the rule and try again!')
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">🤖 Robot Workshop</h2>
        <span className="mod-stat-pill">⭐ {stars}</span>
      </div>

      <div className="mod-tabs">
        <button
          type="button"
          className={`mod-tab ${tab === 'grid' ? 'active' : ''}`}
          onClick={() => setTab('grid')}
        >
          🤖 Grid Coding
        </button>
        <button
          type="button"
          className={`mod-tab ${tab === 'patterns' ? 'active' : ''}`}
          onClick={() => setTab('patterns')}
        >
          🧠 Pattern &amp; Logic Lab
        </button>
      </div>

      {tab === 'grid' && (
        <div className="mod-panel">
          <div className="mod-row">
            {CODING_LEVELS.map((lv, idx) => (
              <button
                key={lv.id}
                type="button"
                className={`mod-choice-btn ${lvlIdx === idx ? 'is-active' : ''}`}
                onClick={() => loadLevel(idx)}
              >
                {lv.title}
              </button>
            ))}
          </div>

          <div className="mod-row mod-row-between">
            <p className="mod-copy"><strong>Goal:</strong> {level.hint}</p>
            <button
              type="button"
              className="btn-icon-speaker btn-speaker-mini"
              onClick={() => speakText(level.hint)}
              aria-label="Listen to hint"
            >
              🔊
            </button>
          </div>

          {status && (
            <div className={`mod-banner ${status.startsWith('🎉') ? 'is-success' : status.startsWith('Beep') ? '' : 'is-nudge'}`}>
              <span>{status}</span>
              {status.startsWith('🎉') && (
                <button
                  type="button"
                  className="btn btn-yellow btn-small"
                  onClick={() => loadLevel((lvlIdx + 1) % CODING_LEVELS.length)}
                >
                  Next Level ▶
                </button>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'center' }}>
            {/* Grid Board */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${level.size}, 52px)`,
                gap: 5,
                background: '#0f172a',
                padding: 10,
                borderRadius: 16,
              }}
            >
              {Array.from({ length: level.size }).map((_, r) =>
                Array.from({ length: level.size }).map((__, c) => {
                  const isBot = botPos[0] === r && botPos[1] === c
                  const isStar = level.star[0] === r && level.star[1] === c
                  const isRock = level.rocks.some(([rr, rc]) => rr === r && rc === c)
                  const isKey = level.keyPos && level.keyPos[0] === r && level.keyPos[1] === c && !hasKey
                  return (
                    <div
                      key={`${r}-${c}`}
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 10,
                        background: isRock ? '#1e3a8a' : 'rgba(255,255,255,0.1)',
                        border: isBot ? '3px solid #2dd4bf' : '1px solid rgba(255,255,255,0.18)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.8rem',
                      }}
                    >
                      {isBot ? '🤖' : isStar ? '⭐' : isKey ? '🔑' : isRock ? '💧' : ''}
                    </div>
                  )
                }),
              )}
            </div>

            {/* Code Queue & Controls */}
            <div style={{ flex: 1, minWidth: 230, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="mod-row">
                {Object.entries(DIRS).map(([k, d]) => (
                  <button
                    key={k}
                    type="button"
                    className="mod-choice-btn"
                    style={{ fontSize: '1.3rem', minWidth: 52 }}
                    onClick={() => addBlock(k, 1)}
                  >
                    {d.icon}
                  </button>
                ))}
              </div>
              <div className="mod-row">
                <button type="button" className="mod-choice-btn" onClick={() => addBlock('R', 2)}>
                  🔁 ×2 ➡️
                </button>
                <button type="button" className="mod-choice-btn" onClick={() => addBlock('U', 2)}>
                  🔁 ×2 ⬆️
                </button>
                <button type="button" className="mod-choice-btn" onClick={() => addBlock('D', 2)}>
                  🔁 ×2 ⬇️
                </button>
              </div>
              <div
                style={{
                  minHeight: 54,
                  padding: 8,
                  borderRadius: 12,
                  background: 'rgba(15,23,42,0.45)',
                  border: '2px dashed rgba(255,255,255,0.35)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  alignItems: 'center',
                }}
              >
                {code.length === 0 && (
                  <span style={{ opacity: 0.7, fontSize: '0.88rem' }}>Tap arrows to build your code...</span>
                )}
                {code.map((dir, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => !running && setCode((prev) => prev.filter((_, idx) => idx !== i))}
                    style={{
                      background: '#334155',
                      border: '2px solid #94a3b8',
                      borderRadius: 8,
                      fontSize: '1.15rem',
                      padding: '2px 6px',
                      cursor: 'pointer',
                    }}
                    title="Tap to remove block"
                  >
                    {DIRS[dir].icon}
                  </button>
                ))}
              </div>
              <div className="mod-row">
                <button type="button" className="btn btn-green" onClick={runProgram} disabled={running}>
                  ▶ Run Code
                </button>
                <button
                  type="button"
                  className="btn btn-back btn-small"
                  onClick={() => {
                    if (timerRef.current) clearInterval(timerRef.current)
                    setRunning(false)
                    setCode([])
                    setBotPos(level.start)
                    setHasKey(false)
                    setStatus('')
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'patterns' && (
        <div className="mod-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <div className="mod-badge">Puzzle {patIdx + 1} / {LOGIC_PATTERNS.length}</div>
          <h3 className="mod-subhead">{pattern.prompt}</h3>
          <div className="mod-row mod-row-center" style={{ fontSize: '2.5rem', gap: 12 }}>
            {pattern.sequence.map((tok, i) => (
              <div
                key={i}
                style={{
                  minWidth: 64,
                  height: 64,
                  padding: '0 10px',
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.14)',
                  border: '2px solid rgba(255,255,255,0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {tok}
              </div>
            ))}
          </div>
          <div className="mod-row mod-row-center">
            {pattern.choices.map((c) => (
              <button
                key={c}
                type="button"
                className="mod-choice-btn"
                style={{ fontSize: '1.8rem', minWidth: 80 }}
                onClick={() => handlePatternChoice(c)}
              >
                {c}
              </button>
            ))}
          </div>
          {patMsg && (
            <div className={`mod-banner ${patMsg.startsWith('🎉') ? 'is-success' : 'is-nudge'}`}>
              <span>{patMsg}</span>
              {patMsg.startsWith('🎉') && (
                <button
                  type="button"
                  className="btn btn-yellow btn-small"
                  onClick={() => { setPatIdx((i) => (i + 1) % LOGIC_PATTERNS.length); setPatMsg('') }}
                >
                  Next Puzzle ▶
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CodeBotLab
