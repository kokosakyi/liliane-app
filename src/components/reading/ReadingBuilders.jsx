import { useState } from 'react'
import {
  ELKONIN_WORDS,
  FLUENCY_PASSAGES,
  SYLLABLE_WORDS,
  WORD_FAMILIES,
} from '../../utils/readingBuildersData'
import { playPercussion, playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const TABS = [
  { id: 'elkonin', label: 'Sound Boxes', icon: '🔊' },
  { id: 'families', label: 'Word Spinner', icon: '🎡' },
  { id: 'syllables', label: 'Syllable Beats', icon: '🥁' },
  { id: 'fluency', label: 'Read-Along', icon: '📖' },
]

function ReadingBuilders({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('elkonin')
  const [elkIdx, setElkIdx] = useState(0)
  const [elkSlots, setElkSlots] = useState([])
  const [elkStatus, setElkStatus] = useState('')

  const [famIdx, setFamIdx] = useState(0)
  const [wordIdx, setWordIdx] = useState(0)

  const [sylIdx, setSylIdx] = useState(0)
  const [claps, setClaps] = useState(0)
  const [sylStatus, setSylStatus] = useState('')

  const [fluIdx, setFluIdx] = useState(0)
  const [fluAnswer, setFluAnswer] = useState(null)

  const stars = profile?.worldProgress?.readingBuilders?.stars || 0
  const elkWord = ELKONIN_WORDS[elkIdx]
  const family = WORD_FAMILIES[famIdx]
  const activeFamWord = family.words[wordIdx % family.words.length]
  const sylWord = SYLLABLE_WORDS[sylIdx]
  const passage = FLUENCY_PASSAGES[fluIdx]

  const award = (activityId, earned = 2) => {
    onRecordWorldProgress?.('readingBuilders', { activityId, earnedStars: earned })
  }

  const handleElkPick = (sound) => {
    if (elkSlots.length >= elkWord.phonemes.length) return
    playSfx('tap', soundEnabled)
    speakText(sound)
    const next = [...elkSlots, sound]
    setElkSlots(next)
    if (next.length === elkWord.phonemes.length) {
      const ok = next.every((val, i) => val === elkWord.phonemes[i])
      if (ok) {
        playSfx('correct', soundEnabled)
        setElkStatus(`🎉 You built ${elkWord.word.toUpperCase()}! (+2 ⭐)`)
        award(`elk-${elkWord.word}`, 2)
      } else {
        playSfx('wrong', soundEnabled)
        setElkStatus('Almost! Listen to the sounds and try again.')
      }
    }
  }

  const handleNextElk = () => {
    setElkIdx((i) => (i + 1) % ELKONIN_WORDS.length)
    setElkSlots([])
    setElkStatus('')
  }

  const handleSpin = () => {
    playSfx('tap', soundEnabled)
    const nextIdx = (wordIdx + 1) % family.words.length
    setWordIdx(nextIdx)
    const nextW = family.words[nextIdx]
    speakText(`${nextW.word}`)
    award(`fam-${family.rime}`, 1)
  }

  const handleClap = () => {
    playPercussion('woodblock', soundEnabled)
    setClaps((c) => Math.min(6, c + 1))
  }

  const checkSyllables = () => {
    if (claps === sylWord.syllables) {
      playSfx('correct', soundEnabled)
      setSylStatus(`🥁 Spot on! "${sylWord.split}" has ${sylWord.syllables} beats! (+2 ⭐)`)
      award(`syl-${sylWord.word}`, 2)
    } else {
      playSfx('wrong', soundEnabled)
      setSylStatus(`Not quite — try clapping "${sylWord.split}" (${sylWord.syllables} beats)!`)
    }
  }

  const handleFluChoice = (choice) => {
    setFluAnswer(choice)
    if (choice === passage.answer) {
      playSfx('correct', soundEnabled)
      award(`flu-${passage.id}`, 3)
    } else {
      playSfx('wrong', soundEnabled)
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Reading World
        </button>
        <h2 className="mod-title">📚 Reading Builders Lab</h2>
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

      {tab === 'elkonin' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <h3 className="mod-subhead">Elkonin Sound Boxes ({elkIdx + 1}/{ELKONIN_WORDS.length})</h3>
            <button
              type="button"
              className="btn btn-blue btn-small"
              onClick={() => speakText(`${elkWord.word}. Sounds: ${elkWord.phonemes.join(', ')}`)}
            >
              🔊 Hear Word
            </button>
          </div>
          <p className="mod-copy">Tap each sound tile in order to fill the glowing sound boxes!</p>

          <div style={{ textAlign: 'center', fontSize: '3.6rem' }}>{elkWord.emoji}</div>

          <div className="mod-row mod-row-center">
            {elkWord.phonemes.map((ph, i) => (
              <div
                key={i}
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 18,
                  border: '4px solid var(--accent-yellow)',
                  background: elkSlots[i] ? 'rgba(74, 222, 128, 0.28)' : 'rgba(255,255,255,0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.9rem',
                  fontWeight: 700,
                }}
              >
                {elkSlots[i] || '•'}
              </div>
            ))}
          </div>

          <div className="mod-row mod-row-center">
            {elkWord.choices.map((ch, idx) => (
              <button
                key={`${ch}-${idx}`}
                type="button"
                className="mod-choice-btn"
                style={{ minWidth: 68, fontSize: '1.35rem' }}
                onClick={() => handleElkPick(ch)}
              >
                {ch}
              </button>
            ))}
          </div>

          {elkStatus && (
            <div className={`mod-banner ${elkStatus.startsWith('🎉') ? 'is-success' : 'is-nudge'}`}>
              <span>{elkStatus}</span>
              <button type="button" className="btn btn-yellow btn-small" onClick={elkStatus.startsWith('🎉') ? handleNextElk : () => { setElkSlots([]); setElkStatus('') }}>
                {elkStatus.startsWith('🎉') ? 'Next Word ▶' : 'Try Again'}
              </button>
            </div>
          )}

          <div className="mod-row mod-row-center">
            <button type="button" className="btn btn-back btn-small" onClick={() => { setElkSlots([]); setElkStatus('') }}>
              Clear Boxes
            </button>
            <button type="button" className="btn btn-green btn-small" onClick={handleNextElk}>
              Skip Word →
            </button>
          </div>
        </div>
      )}

      {tab === 'families' && (
        <div className="mod-panel">
          <h3 className="mod-subhead">🎡 Word Family Spinner</h3>
          <div className="mod-tabs">
            {WORD_FAMILIES.map((f, idx) => (
              <button
                key={f.rime}
                type="button"
                className={`mod-choice-btn ${famIdx === idx ? 'is-active' : ''}`}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setFamIdx(idx)
                  setWordIdx(0)
                }}
              >
                {f.rime}
              </button>
            ))}
          </div>
          <p className="mod-copy">{family.hint} Spin the starting letter to read rhyming words!</p>
          <div className="mod-row mod-row-center" style={{ padding: '14px 0', gap: 18 }}>
            <div style={{ fontSize: '4.5rem' }}>{activeFamWord.emoji}</div>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '3rem', fontWeight: 700, gap: 6 }}>
              <span
                style={{
                  background: '#f59e0b',
                  color: '#422006',
                  padding: '8px 18px',
                  borderRadius: 18,
                  border: '3px solid #fff',
                }}
              >
                {activeFamWord.onset}
              </span>
              <span
                style={{
                  background: '#6366f1',
                  color: '#fff',
                  padding: '8px 18px',
                  borderRadius: 18,
                  border: '3px solid #fff',
                }}
              >
                {family.rime.replace('-', '')}
              </span>
            </div>
          </div>
          <div className="mod-row mod-row-center">
            <button type="button" className="btn btn-yellow" onClick={handleSpin}>
              🎡 Spin Next Rhyming Word!
            </button>
            <button type="button" className="btn btn-blue btn-small" onClick={() => speakText(activeFamWord.word)}>
              🔊 Read “{activeFamWord.word}”
            </button>
          </div>
        </div>
      )}

      {tab === 'syllables' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <h3 className="mod-subhead">🥁 Syllable Clapper ({sylIdx + 1}/{SYLLABLE_WORDS.length})</h3>
            <button type="button" className="btn btn-blue btn-small" onClick={() => speakText(sylWord.word)}>
              🔊 Say Word
            </button>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '4rem' }}>{sylWord.emoji}</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 700, letterSpacing: '0.04em' }}>
              {sylWord.word.toUpperCase()}
            </div>
          </div>
          <div className="mod-row mod-row-center">
            <button type="button" className="btn btn-yellow" onClick={handleClap}>
              🥁 Clap a Beat! ({claps})
            </button>
            <button type="button" className="btn btn-green" onClick={checkSyllables}>
              ✅ Check Beats
            </button>
            <button type="button" className="btn btn-back btn-small" onClick={() => { setClaps(0); setSylStatus('') }}>
              Reset
            </button>
          </div>
          {sylStatus && (
            <div className={`mod-banner ${sylStatus.startsWith('🥁') ? 'is-success' : 'is-nudge'}`}>
              <span>{sylStatus}</span>
              {sylStatus.startsWith('🥁') && (
                <button
                  type="button"
                  className="btn btn-yellow btn-small"
                  onClick={() => {
                    setSylIdx((i) => (i + 1) % SYLLABLE_WORDS.length)
                    setClaps(0)
                    setSylStatus('')
                  }}
                >
                  Next Word ▶
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'fluency' && (
        <div className="mod-panel">
          <div className="mod-tabs">
            {FLUENCY_PASSAGES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`mod-choice-btn ${fluIdx === idx ? 'is-active' : ''}`}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setFluIdx(idx)
                  setFluAnswer(null)
                }}
              >
                T{p.tier}: {p.title}
              </button>
            ))}
          </div>
          <div className="mod-row mod-row-between">
            <h3 className="mod-subhead">{passage.title}</h3>
            <button
              type="button"
              className="btn btn-blue btn-small"
              onClick={() => speakText(`${passage.title}. ${passage.text}`)}
            >
              🔊 Read Passage
            </button>
          </div>
          <img
            src={passage.image}
            alt={passage.title}
            style={{ width: '100%', maxHeight: 165, objectFit: 'cover', borderRadius: 16 }}
          />
          <p className="mod-copy" style={{ fontSize: '1.15rem', lineHeight: 1.7 }}>
            {passage.text.split(' ').map((word, idx) => (
              <span
                key={idx}
                onClick={() => speakText(word.replace(/[^a-zA-Z0-9'-]/g, ''))}
                style={{ cursor: 'pointer', padding: '1px 3px', borderRadius: 6 }}
                title="Tap to hear word"
              >
                {word}{' '}
              </span>
            ))}
          </p>
          <div className="mod-subhead" style={{ fontSize: '1rem' }}>
            💡 Tap any word above to hear it! Quiz: {passage.question}
          </div>
          <div className="mod-grid mod-grid-3">
            {passage.choices.map((c) => {
              const cls =
                fluAnswer === c
                  ? c === passage.answer
                    ? 'is-correct'
                    : 'is-wrong'
                  : ''
              return (
                <button
                  key={c}
                  type="button"
                  className={`mod-choice-btn ${cls}`}
                  onClick={() => handleFluChoice(c)}
                >
                  {c}
                </button>
              )
            })}
          </div>
          {fluAnswer === passage.answer && (
            <div className="mod-banner is-success">
              🎉 Great reading comprehension! You earned 3 stars!
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ReadingBuilders
