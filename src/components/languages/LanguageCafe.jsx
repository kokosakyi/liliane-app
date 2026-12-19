import { useState } from 'react'
import { BILINGUAL_STORIES, LANGUAGES, VOCAB_CATEGORIES } from '../../utils/languageData'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

function LanguageCafe({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [langId, setLangId] = useState('fr')
  const [tab, setTab] = useState('cards')
  const [catIdx, setCatIdx] = useState(0)
  const [quizTargetIdx, setQuizTargetIdx] = useState(0)
  const [quizMsg, setQuizMsg] = useState('')
  const [showEn, setShowEn] = useState(true)

  const stars = profile?.worldProgress?.languages?.stars || 0
  const langMeta = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0]
  const category = VOCAB_CATEGORIES[catIdx]
  const quizTarget = category.items[quizTargetIdx % category.items.length]
  const story = BILINGUAL_STORIES[langId][0]

  const wordText = (item) => (langId === 'fr' ? item.fr : item.es)
  const phonText = (item) => (langId === 'fr' ? item.frPh : item.esPh)

  const speakWord = (text) => {
    speakText(text, { lang: langMeta.ttsLang, rate: 0.8 })
  }

  const handleQuizPick = (item) => {
    if (item.en === quizTarget.en) {
      playSfx('correct', soundEnabled)
      onRecordWorldProgress?.('languages', {
        activityId: `lang-${langId}-${category.id}-${item.en}`,
        earnedStars: 1,
      })
      setQuizMsg(`🎉 Bravo! ${wordText(item)} = ${item.en}! (+1 ⭐)`)
      setTimeout(() => {
        setQuizTargetIdx((i) => (i + 1) % category.items.length)
        setQuizMsg('')
      }, 950)
    } else {
      playSfx('wrong', soundEnabled)
      setQuizMsg(`Try again! Listen for "${wordText(quizTarget)}"`)
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">🗣️ Language Café</h2>
        <span className="mod-stat-pill">⭐ {stars}</span>
      </div>

      <div className="mod-row mod-row-between">
        <div className="mod-tabs">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`mod-tab ${langId === l.id ? 'active' : ''}`}
              onClick={() => { playSfx('tap', soundEnabled); setLangId(l.id); setQuizMsg('') }}
            >
              {l.flag} {l.label}
            </button>
          ))}
        </div>
        <div className="mod-tabs">
          <button type="button" className={`mod-choice-btn ${tab === 'cards' ? 'is-active' : ''}`} onClick={() => setTab('cards')}>
            📇 Cards
          </button>
          <button type="button" className={`mod-choice-btn ${tab === 'quiz' ? 'is-active' : ''}`} onClick={() => setTab('quiz')}>
            🎧 Listen &amp; Tap
          </button>
          <button type="button" className={`mod-choice-btn ${tab === 'story' ? 'is-active' : ''}`} onClick={() => setTab('story')}>
            📖 Mini Story
          </button>
        </div>
      </div>

      {tab !== 'story' && (
        <div className="mod-tabs">
          {VOCAB_CATEGORIES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`mod-choice-btn ${catIdx === idx ? 'is-active' : ''}`}
              onClick={() => { setCatIdx(idx); setQuizTargetIdx(0); setQuizMsg('') }}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'cards' && (
        <div className="mod-grid mod-grid-4">
          {category.items.map((item) => (
            <button
              key={item.en}
              type="button"
              className="mod-card"
              onClick={() => {
                playSfx('tap', soundEnabled)
                speakWord(wordText(item))
              }}
            >
              <div style={{ fontSize: '2.8rem' }}>{item.emoji}</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{wordText(item)}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.85 }}>/{phonText(item)}/</div>
              <div className="mod-badge">{item.en}</div>
            </button>
          ))}
        </div>
      )}

      {tab === 'quiz' && (
        <div className="mod-panel" style={{ alignItems: 'center' }}>
          <h3 className="mod-subhead">Listen and tap the matching picture!</h3>
          <button
            type="button"
            className="btn btn-yellow"
            onClick={() => speakWord(wordText(quizTarget))}
          >
            🔊 Hear “{wordText(quizTarget)}”
          </button>
          {quizMsg && (
            <div className={`mod-banner ${quizMsg.startsWith('🎉') ? 'is-success' : 'is-nudge'}`}>
              {quizMsg}
            </div>
          )}
          <div className="mod-grid mod-grid-4" style={{ width: '100%' }}>
            {category.items.map((item) => (
              <button
                key={item.en}
                type="button"
                className="mod-card"
                onClick={() => handleQuizPick(item)}
              >
                <div style={{ fontSize: '3rem' }}>{item.emoji}</div>
                <strong>{item.en}</strong>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'story' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <h3 className="mod-subhead">{langMeta.flag} {story.title}</h3>
            <button type="button" className="btn btn-blue btn-small" onClick={() => setShowEn((v) => !v)}>
              {showEn ? 'Hide English' : 'Show English'}
            </button>
          </div>
          {story.lines.map((line, i) => (
            <div key={i} className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left', flexDirection: 'row', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{line.target}</div>
                {showEn && <div className="mod-copy" style={{ opacity: 0.85 }}>{line.en}</div>}
              </div>
              <button
                type="button"
                className="btn-icon-speaker btn-speaker-mini"
                onClick={() => speakWord(line.target)}
                aria-label="Listen to sentence"
              >
                🔊
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default LanguageCafe
