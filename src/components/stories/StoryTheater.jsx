import { useState } from 'react'
import { STORY_BOOKS, STORY_BUILD_OPTIONS } from '../../utils/storyTheaterData'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

function StoryTheater({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('library')
  const [bookIdx, setBookIdx] = useState(0)
  const [pageIdx, setPageIdx] = useState(0)
  const [quizChoice, setQuizChoice] = useState(null)

  const [hero, setHero] = useState(STORY_BUILD_OPTIONS.hero[0])
  const [buddy, setBuddy] = useState(STORY_BUILD_OPTIONS.buddy[0])
  const [place, setPlace] = useState(STORY_BUILD_OPTIONS.place[0])
  const [treasure, setTreasure] = useState(STORY_BUILD_OPTIONS.treasure[0])
  const [savedMsg, setSavedMsg] = useState('')

  const stars = profile?.worldProgress?.stories?.stars || 0
  const book = STORY_BOOKS[bookIdx]
  const isQuizPage = pageIdx === book.pages.length

  const customStory = `Once upon a time, ${hero} traveled to ${place} with ${buddy}. Along the way, they discovered ${treasure}! Using kindness and teamwork, they turned it into the greatest adventure the kingdom had ever seen. The end!`

  const handleQuiz = (choice) => {
    setQuizChoice(choice)
    if (choice === book.quiz.a) {
      playSfx('fanfare', soundEnabled)
      onRecordWorldProgress?.('stories', { activityId: `book-${book.id}`, earnedStars: 3 })
    } else {
      playSfx('wrong', soundEnabled)
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">📚 Story Theater</h2>
        <span className="mod-stat-pill">⭐ {stars}</span>
      </div>

      <div className="mod-tabs">
        <button
          type="button"
          className={`mod-tab ${tab === 'library' ? 'active' : ''}`}
          onClick={() => setTab('library')}
        >
          📖 Read-Along Library
        </button>
        <button
          type="button"
          className={`mod-tab ${tab === 'creator' ? 'active' : ''}`}
          onClick={() => setTab('creator')}
        >
          ✨ Build-a-Story Creator
        </button>
      </div>

      {tab === 'library' && (
        <div className="mod-panel">
          <div className="mod-tabs">
            {STORY_BOOKS.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={`mod-choice-btn ${bookIdx === i ? 'is-active' : ''}`}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setBookIdx(i)
                  setPageIdx(0)
                  setQuizChoice(null)
                }}
              >
                T{b.tier}: {b.title}
              </button>
            ))}
          </div>

          <img
            src={book.cover}
            alt={book.title}
            style={{ width: '100%', maxHeight: 175, objectFit: 'cover', borderRadius: 16 }}
          />

          {!isQuizPage ? (
            <>
              <div className="mod-row mod-row-between">
                <span className="mod-badge">Page {pageIdx + 1} / {book.pages.length}</span>
                <button
                  type="button"
                  className="btn btn-blue btn-small"
                  onClick={() => speakText(book.pages[pageIdx])}
                >
                  🔊 Read Page Aloud
                </button>
              </div>
              <p className="mod-copy" style={{ fontSize: '1.22rem', lineHeight: 1.7 }}>
                {book.pages[pageIdx].split(' ').map((word, idx) => (
                  <span
                    key={idx}
                    onClick={() => speakText(word.replace(/[^a-zA-Z0-9'-]/g, ''))}
                    style={{ cursor: 'pointer', padding: '1px 3px' }}
                    title="Tap word to hear it"
                  >
                    {word}{' '}
                  </span>
                ))}
              </p>
              <div className="mod-row mod-row-between">
                <button
                  type="button"
                  className="btn btn-back btn-small"
                  disabled={pageIdx === 0}
                  onClick={() => setPageIdx((p) => p - 1)}
                >
                  ◀ Previous
                </button>
                <button
                  type="button"
                  className="btn btn-yellow btn-small"
                  onClick={() => setPageIdx((p) => p + 1)}
                >
                  {pageIdx + 1 === book.pages.length ? 'Take Quiz! 🎯' : 'Next Page ▶'}
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 className="mod-subhead">Quiz Time: {book.quiz.q}</h3>
              <div className="mod-grid mod-grid-3">
                {book.quiz.choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`mod-choice-btn ${
                      quizChoice === c ? (c === book.quiz.a ? 'is-correct' : 'is-wrong') : ''
                    }`}
                    onClick={() => handleQuiz(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {quizChoice === book.quiz.a && (
                <div className="mod-banner is-success">🎉 You finished the book! (+3 ⭐)</div>
              )}
              <button type="button" className="btn btn-back btn-small" onClick={() => setPageIdx(0)}>
                ↺ Read Again
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'creator' && (
        <div className="mod-panel">
          <h3 className="mod-subhead">✨ Mix &amp; Match Your Own Story!</h3>
          <div className="mod-grid mod-grid-2">
            {[
              ['Hero', STORY_BUILD_OPTIONS.hero, hero, setHero],
              ['Buddy', STORY_BUILD_OPTIONS.buddy, buddy, setBuddy],
              ['Setting', STORY_BUILD_OPTIONS.place, place, setPlace],
              ['Magic Item', STORY_BUILD_OPTIONS.treasure, treasure, setTreasure],
            ].map(([label, opts, val, setter]) => (
              <div key={label} className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                <strong>{label}</strong>
                <div className="mod-row">
                  {opts.map((o) => (
                    <button
                      key={o}
                      type="button"
                      className={`mod-choice-btn ${val === o ? 'is-active' : ''}`}
                      style={{ fontSize: '0.84rem', padding: '5px 10px' }}
                      onClick={() => { playSfx('tap', soundEnabled); setter(o); setSavedMsg('') }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mod-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
            <p className="mod-copy" style={{ fontSize: '1.15rem', lineHeight: 1.65 }}>
              {customStory}
            </p>
            <div className="mod-row">
              <button type="button" className="btn btn-blue btn-small" onClick={() => speakText(customStory)}>
                🔊 Read My Story
              </button>
              <button
                type="button"
                className="btn btn-green btn-small"
                onClick={() => {
                  playSfx('fanfare', soundEnabled)
                  onRecordWorldProgress?.('stories', {
                    activityId: `custom-${hero}-${place}`,
                    earnedStars: 2,
                  })
                  setSavedMsg('✅ Saved to your Storybook Shelf! (+2 ⭐)')
                }}
              >
                💾 Save Story
              </button>
            </div>
          </div>
          {savedMsg && <div className="mod-banner is-success">{savedMsg}</div>}
        </div>
      )}
    </div>
  )
}

export default StoryTheater
