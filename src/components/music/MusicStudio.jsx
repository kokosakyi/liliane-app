import { useEffect, useRef, useState } from 'react'
import {
  PERCUSSION_PADS,
  PIANO_KEYS,
  RHYTHM_PATTERNS,
  SEQUENCER_PRESETS,
  SONGS,
} from '../../utils/musicData'
import { playMusicalNote, playPercussion, playSfx } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const TABS = [
  { id: 'piano', label: 'Rainbow Piano', icon: '🎹' },
  { id: 'rhythm', label: 'Rhythm Echo', icon: '🥁' },
  { id: 'ear', label: 'Ear Safari', icon: '👂' },
  { id: 'maker', label: 'Melody Maker', icon: '🎼' },
]

const TONES = [
  { id: 'triangle', label: '🎹 Soft Piano' },
  { id: 'sine', label: '🪈 Flute' },
  { id: 'square', label: '🎮 Chime' },
]

function MusicStudio({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('piano')
  const [tone, setTone] = useState('triangle')
  const [activeKey, setActiveKey] = useState(null)
  const [songIdx, setSongIdx] = useState(0)
  const [songStep, setSongStep] = useState(0)
  const [songMsg, setSongMsg] = useState('')

  // Rhythm Echo state
  const [rhythmIdx, setRhythmIdx] = useState(0)
  const [rhythmInput, setRhythmInput] = useState([])
  const [rhythmStatus, setRhythmStatus] = useState('')
  const [playingPattern, setPlayingPattern] = useState(false)

  // Ear Safari state
  const [earRound, setEarRound] = useState({ high: true, lowFreq: 261.63, highFreq: 523.25 })
  const [earMsg, setEarMsg] = useState('')

  // Melody Maker 8x8 state
  const [grid, setGrid] = useState(() => SEQUENCER_PRESETS.sunny.map((r) => [...r]))
  const [playingSeq, setPlayingSeq] = useState(false)
  const [playCol, setPlayCol] = useState(-1)
  const seqTimerRef = useRef(null)

  const stars = profile?.worldProgress?.music?.stars || 0
  const song = SONGS[songIdx]
  const expectedNote = song.notes[songStep]
  const pattern = RHYTHM_PATTERNS[rhythmIdx]

  useEffect(() => {
    return () => {
      if (seqTimerRef.current) clearInterval(seqTimerRef.current)
    }
  }, [])

  const triggerNote = (keyObj) => {
    playMusicalNote(keyObj.freq, { type: tone, duration: 0.45 }, soundEnabled)
    setActiveKey(keyObj.note)
    setTimeout(() => setActiveKey(null), 180)

    if (tab === 'piano') {
      if (keyObj.note === expectedNote) {
        if (songStep + 1 >= song.notes.length) {
          playSfx('fanfare', soundEnabled)
          setSongMsg(`🎉 You played ${song.title}! (+2 ⭐)`)
          onRecordWorldProgress?.('music', { activityId: `song-${song.id}`, earnedStars: 2 })
          setSongStep(0)
        } else {
          setSongStep((s) => s + 1)
          setSongMsg('')
        }
      }
    }
  }

  useEffect(() => {
    if (tab !== 'piano') return undefined
    const onKeyDown = (e) => {
      const k = PIANO_KEYS.find((p) => p.keyHint.toLowerCase() === e.key.toLowerCase())
      if (k) triggerNote(k)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const playRhythmPattern = () => {
    if (playingPattern) return
    setPlayingPattern(true)
    setRhythmInput([])
    setRhythmStatus('Listen carefully...')
    pattern.pattern.forEach((kind, i) => {
      setTimeout(() => {
        playPercussion(kind, soundEnabled)
        if (i === pattern.pattern.length - 1) {
          setTimeout(() => {
            setPlayingPattern(false)
            setRhythmStatus('Now tap it back!')
          }, 420)
        }
      }, i * 520)
    })
  }

  const handlePadTap = (padId) => {
    if (playingPattern) return
    playPercussion(padId, soundEnabled)
    const next = [...rhythmInput, padId]
    setRhythmInput(next)
    const pos = next.length - 1
    if (pattern.pattern[pos] !== padId) {
      setRhythmStatus('Oops! Tap "Hear Pattern" and try again.')
      setRhythmInput([])
      return
    }
    if (next.length === pattern.pattern.length) {
      playSfx('fanfare', soundEnabled)
      setRhythmStatus(`🥁 Rhythm Master! (+2 ⭐)`)
      onRecordWorldProgress?.('music', { activityId: `rhythm-${pattern.id}`, earnedStars: 2 })
      setRhythmInput([])
    }
  }

  const playEarPair = () => {
    const first = earRound.high ? earRound.lowFreq : earRound.highFreq
    const second = earRound.high ? earRound.highFreq : earRound.lowFreq
    playMusicalNote(first, { duration: 0.45 }, soundEnabled)
    setTimeout(() => playMusicalNote(second, { duration: 0.45 }, soundEnabled), 550)
  }

  const guessEar = (guessHigher) => {
    if (guessHigher === earRound.high) {
      playSfx('correct', soundEnabled)
      setEarMsg('🎉 Great ears! (+1 ⭐)')
      onRecordWorldProgress?.('music', { activityId: 'ear-safari', earnedStars: 2 })
      setEarRound({
        high: Math.random() > 0.5,
        lowFreq: 261.63,
        highFreq: 440 + Math.random() * 140,
      })
    } else {
      playSfx('wrong', soundEnabled)
      setEarMsg('Listen again — was the second note higher or lower?')
    }
  }

  const toggleSeqPlay = () => {
    if (playingSeq) {
      clearInterval(seqTimerRef.current)
      setPlayingSeq(false)
      setPlayCol(-1)
      return
    }
    setPlayingSeq(true)
    let col = 0
    const tick = () => {
      setPlayCol(col)
      grid.forEach((row, rIdx) => {
        if (row[col]) {
          const k = PIANO_KEYS[PIANO_KEYS.length - 1 - rIdx]
          playMusicalNote(k.freq, { type: tone, duration: 0.25, volume: 0.1 }, soundEnabled)
        }
      })
      col = (col + 1) % 8
    }
    tick()
    seqTimerRef.current = setInterval(tick, 320)
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">🎵 Music Meadow</h2>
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

      {tab === 'piano' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <div className="mod-row">
              {SONGS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`mod-choice-btn ${songIdx === idx ? 'is-active' : ''}`}
                  onClick={() => { setSongIdx(idx); setSongStep(0); setSongMsg('') }}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <div className="mod-row">
              {TONES.map((tn) => (
                <button
                  key={tn.id}
                  type="button"
                  className={`mod-choice-btn ${tone === tn.id ? 'is-active' : ''}`}
                  onClick={() => setTone(tn.id)}
                >
                  {tn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mod-banner">
            Follow the glowing key! Step {songStep + 1}/{song.notes.length}: tap{' '}
            <strong>{expectedNote}</strong>
          </div>
          {songMsg && <div className="mod-banner is-success">{songMsg}</div>}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'nowrap', overflowX: 'auto' }}>
            {PIANO_KEYS.map((k, idx) => {
              const isGuide = k.note === expectedNote
              const isPressed = activeKey === k.note
              return (
                <button
                  key={k.note}
                  type="button"
                  onClick={() => triggerNote(k)}
                  style={{
                    flex: 1,
                    minWidth: 52,
                    height: 175 - idx * 6,
                    borderRadius: '0 0 18px 18px',
                    border: isGuide ? '4px solid #ffffff' : '2px solid rgba(255,255,255,0.4)',
                    background: k.color,
                    color: '#ffffff',
                    fontFamily: 'var(--font-playful)',
                    fontWeight: 700,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    paddingBottom: 12,
                    cursor: 'pointer',
                    transform: isPressed ? 'translateY(4px) scale(0.98)' : isGuide ? 'translateY(-4px)' : 'none',
                    boxShadow: isGuide ? `0 0 18px #fde047` : '0 6px 0 rgba(0,0,0,0.28)',
                  }}
                >
                  <span style={{ fontSize: '1.1rem' }}>{k.label}</span>
                  <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>{k.note}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'rhythm' && (
        <div className="mod-panel">
          <div className="mod-tabs">
            {RHYTHM_PATTERNS.map((rp, idx) => (
              <button
                key={rp.id}
                type="button"
                className={`mod-choice-btn ${rhythmIdx === idx ? 'is-active' : ''}`}
                onClick={() => { setRhythmIdx(idx); setRhythmInput([]); setRhythmStatus('') }}
              >
                {rp.title}
              </button>
            ))}
          </div>
          <div className="mod-row mod-row-center">
            <button type="button" className="btn btn-yellow" onClick={playRhythmPattern} disabled={playingPattern}>
              🔊 Hear Pattern
            </button>
          </div>
          {rhythmStatus && <div className={`mod-banner ${rhythmStatus.startsWith('🥁') ? 'is-success' : ''}`}>{rhythmStatus}</div>}
          <div className="mod-grid mod-grid-4">
            {PERCUSSION_PADS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="mod-card"
                style={{ background: p.color, color: '#fff', borderColor: '#fff', minHeight: 110 }}
                onClick={() => handlePadTap(p.id)}
              >
                <span style={{ fontSize: '2.5rem' }}>{p.emoji}</span>
                <strong>{p.label}</strong>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'ear' && (
        <div className="mod-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <h3 className="mod-subhead">👂 Pitch Safari: Higher or Lower?</h3>
          <p className="mod-copy">Listen to two notes. Was the SECOND note higher or lower than the first?</p>
          <button type="button" className="btn btn-yellow" onClick={playEarPair}>
            🔊 Play Two Notes
          </button>
          <div className="mod-row mod-row-center">
            <button type="button" className="btn btn-green" onClick={() => guessEar(true)}>
              ⬆️ Higher!
            </button>
            <button type="button" className="btn btn-blue" onClick={() => guessEar(false)}>
              ⬇️ Lower!
            </button>
          </div>
          {earMsg && <div className={`mod-banner ${earMsg.startsWith('🎉') ? 'is-success' : 'is-nudge'}`}>{earMsg}</div>}
        </div>
      )}

      {tab === 'maker' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <h3 className="mod-subhead">🎼 8-Step Melody Maker</h3>
            <div className="mod-row">
              <button type="button" className="btn btn-green btn-small" onClick={toggleSeqPlay}>
                {playingSeq ? '⏹ Stop' : '▶ Play Tune'}
              </button>
              <button
                type="button"
                className="btn btn-back btn-small"
                onClick={() => setGrid(Array.from({ length: 8 }, () => Array(8).fill(0)))}
              >
                Clear
              </button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '48px repeat(8, 1fr)', gap: 4 }}>
            {PIANO_KEYS.slice().reverse().map((k, rIdx) => (
              <div key={k.note} style={{ display: 'contents' }}>
                <div style={{ display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
                  {k.label}
                </div>
                {grid[rIdx].map((on, cIdx) => (
                  <button
                    key={`${rIdx}-${cIdx}`}
                    type="button"
                    onClick={() => {
                      const next = grid.map((r) => [...r])
                      next[rIdx][cIdx] = on ? 0 : 1
                      setGrid(next)
                      if (!on) playMusicalNote(k.freq, { type: tone, duration: 0.25 }, soundEnabled)
                    }}
                    style={{
                      height: 28,
                      borderRadius: 6,
                      border: playCol === cIdx ? '2px solid #fde047' : '1px solid rgba(255,255,255,0.2)',
                      background: on ? k.color : 'rgba(255,255,255,0.08)',
                      cursor: 'pointer',
                    }}
                    aria-label={`${k.note} step ${cIdx + 1}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MusicStudio
