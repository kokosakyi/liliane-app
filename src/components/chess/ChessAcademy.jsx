import { useState } from 'react'
import {
  BOARD_THEMES,
  CHESS_ACADEMY_LESSONS,
  LESSON_1_CHAPTERS,
} from '../../utils/chessLessons'
import { playSfx, playVoiceClip } from '../../utils/soundManager'
import StudyBuddy from '../StudyBuddy'
import ChessLessonOne from './ChessLessonOne'
import ChessAdvancedLessons from './ChessAdvancedLessons'
import ChessPiece from './ChessPiece'
import './ChessAcademy.css'

function ChessAcademy({
  profile,
  soundEnabled = true,
  onUpdateChessPrefs,
  onCompleteChessChapter,
  onBack,
}) {
  const chessPrefs = profile?.chessProgress || {}
  const completedChapters = chessPrefs.completedChapters || {}
  const boardTheme = chessPrefs.boardTheme || 'chess-for-kids'
  const pieceStyle = chessPrefs.pieceStyle || 'storybook'
  const autoRead = chessPrefs.autoRead ?? true

  const [activeLessonChapter, setActiveLessonChapter] = useState(null)
  const [activeAdvancedLesson, setActiveAdvancedLesson] = useState(null)

  const totalChessStars = Object.values(completedChapters).reduce(
    (sum, s) => sum + (s || 0),
    0,
  )
  const completedCount = LESSON_1_CHAPTERS.filter(
    (c) => (completedChapters[c.id] || 0) > 0,
  ).length

  const nextUnfinishedChapter =
    LESSON_1_CHAPTERS.find((c) => !completedChapters[c.id]) || LESSON_1_CHAPTERS[0]

  if (activeAdvancedLesson) {
    return (
      <div className="chess-academy-shell">
        <ChessAdvancedLessons
          lessonId={activeAdvancedLesson}
          boardTheme={boardTheme}
          pieceStyle={pieceStyle}
          soundEnabled={soundEnabled}
          onCompleteChapter={onCompleteChessChapter}
          onBack={() => setActiveAdvancedLesson(null)}
        />
      </div>
    )
  }

  if (activeLessonChapter) {
    return (
      <div className="chess-academy-shell">
        <ChessLessonOne
          initialChapterId={activeLessonChapter}
          completedChapters={completedChapters}
          boardTheme={boardTheme}
          pieceStyle={pieceStyle}
          autoRead={autoRead}
          soundEnabled={soundEnabled}
          onChangeBoardTheme={(nextTheme) =>
            onUpdateChessPrefs?.({ boardTheme: nextTheme })
          }
          onChangePieceStyle={(nextStyle) =>
            onUpdateChessPrefs?.({ pieceStyle: nextStyle })
          }
          onToggleAutoRead={(nextAuto) =>
            onUpdateChessPrefs?.({ autoRead: nextAuto })
          }
          onCompleteChapter={onCompleteChessChapter}
          onBack={() => setActiveLessonChapter(null)}
        />
      </div>
    )
  }

  return (
    <div className="chess-academy-shell chess-hub-scroll">
      {/* Header Row */}
      <div className="chess-hub-header">
        <button
          type="button"
          className="btn btn-back btn-small"
          onClick={() => {
            playSfx('tap', soundEnabled)
            onBack?.()
          }}
        >
          🏠 Back to Doors
        </button>

        <h1 className="chess-hub-title">♟️ Chess Kingdom Academy</h1>

        <div className="chess-hub-stats">
          <span className="chess-stat-pill">
            ⭐ {totalChessStars} / {LESSON_1_CHAPTERS.length * 3}
          </span>
          <button
            type="button"
            className="chess-pill-toggle"
            onClick={() => {
              playSfx('tap', soundEnabled)
              onUpdateChessPrefs?.({
                pieceStyle: pieceStyle === 'storybook' ? 'classic' : 'storybook',
              })
            }}
            title="Switch Piece Style"
          >
            {pieceStyle === 'storybook' ? '🧸 3D Pieces' : '♟️ Classic'}
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div
        className="chess-hero-banner"
        style={{ backgroundImage: 'url(/assets/chess/chess-academy-banner.png)' }}
      >
        <div className="chess-hero-overlay">
          <div className="chess-hero-copy">
            <span className="chess-hero-tag">Storybook Chess Adventure</span>
            <h2>Welcome, {profile?.childName || 'Explorer'}!</h2>
            <p>
              Meet our friendly 3D chess heroes, learn their special moves &amp;
              boops, and collect stars!
            </p>
          </div>
          <button
            type="button"
            className="btn btn-yellow chess-hero-cta"
            onClick={() => {
              playSfx('tap', soundEnabled)
              setActiveLessonChapter(nextUnfinishedChapter.id)
            }}
          >
            {completedCount > 0 && completedCount < LESSON_1_CHAPTERS.length
              ? `▶ Continue: ${nextUnfinishedChapter.title}`
              : '▶ Start Lesson 1'}
          </button>
        </div>
      </div>

      <StudyBuddy
        buddyId={profile?.buddyId || 'owl'}
        message="Tap any chess friend below to meet them, practice their moves, and earn up to 3 stars per chapter!"
        compact
      />

      {/* Board Theme & Piece Style Preview Strip */}
      <div className="chess-customizer-strip">
        <span className="cc-strip-label">🎨 Board Theme:</span>
        <div className="chess-theme-pills">
          {BOARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`chess-theme-chip ${boardTheme === t.id ? 'active' : ''}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                onUpdateChessPrefs?.({ boardTheme: t.id })
              }}
            >
              <span
                className="chip-swatch"
                style={{
                  background: `linear-gradient(135deg, ${t.swatchA} 50%, ${t.swatchB} 50%)`,
                }}
              />
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Lesson 1 Live Interactive Showcase */}
      <section className="chess-lesson1-showcase">
        <div className="chess-l1-head">
          <div>
            <span className="l1-badge">LESSON 1 • LIVE NOW</span>
            <h3>{CHESS_ACADEMY_LESSONS[0].title}</h3>
            <p>{CHESS_ACADEMY_LESSONS[0].subtitle}</p>
          </div>
          <button
            type="button"
            className="btn-icon-speaker"
            onClick={() =>
              playVoiceClip(
                'academy-overview',
                'Lesson 1: Meet the Pieces! Tap any of the six chess heroes to learn how they move and capture, then try the Grand Mix challenge!',
              )
            }
            aria-label="Listen to Lesson 1 overview"
          >
            🔊
          </button>
        </div>

        <div className="chess-piece-cards-grid">
          {LESSON_1_CHAPTERS.map((chap) => {
            const stars = completedChapters[chap.id] || 0
            return (
              <button
                key={chap.id}
                type="button"
                className={`chess-piece-launch-card ${stars > 0 ? 'has-stars' : ''}`}
                style={{ '--piece-accent': chap.accent }}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setActiveLessonChapter(chap.id)
                }}
              >
                <div className="cplc-art">
                  {chap.isGrandMix ? (
                    <span className="cplc-trophy">🏆</span>
                  ) : (
                    <ChessPiece
                      type={chap.pieceType}
                      color="w"
                      pieceStyle={pieceStyle}
                    />
                  )}
                </div>
                <div className="cplc-title">{chap.title}</div>
                <div className="cplc-sub">{chap.nickname}</div>
                <div className="cplc-stars">
                  {[1, 2, 3].map((s) => (
                    <span key={s} className={s <= stars ? 'lit' : 'dim'}>
                      {s <= stars ? '⭐' : '☆'}
                    </span>
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Lessons 2–6 Interactive Adventures */}
      <section className="chess-roadmap-section">
        <h3 className="chess-roadmap-heading">🗺️ More Chess Adventures (Lessons 2–6)</h3>
        <div className="chess-roadmap-grid">
          {CHESS_ACADEMY_LESSONS.slice(1).map((lesson) => {
            const lessonStars =
              lesson.id === 'lesson-6'
                ? (completedChapters['lesson-6-pawn-wars'] || 0) +
                  (completedChapters['lesson-6-capture-flag'] || 0)
                : completedChapters[lesson.id] || 0
            return (
              <button
                key={lesson.id}
                type="button"
                className="chess-roadmap-card"
                style={{
                  cursor: 'pointer',
                  textAlign: 'left',
                  border: '2px solid rgba(255, 217, 61, 0.55)',
                  background: 'rgba(255, 255, 255, 0.12)',
                }}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setActiveAdvancedLesson(lesson.id)
                }}
              >
                <div
                  className="crm-icon"
                  style={{ backgroundColor: lesson.accent }}
                >
                  {lesson.icon}
                </div>
                <div className="crm-body">
                  <div className="crm-top">
                    <span className="crm-num">Lesson {lesson.number}</span>
                    <span className="crm-soon" style={{ background: '#4ade80', color: '#052e16' }}>
                      {lessonStars > 0 ? `⭐ ${lessonStars}` : '▶ Play'}
                    </span>
                  </div>
                  <div className="crm-title">{lesson.title}</div>
                  <div className="crm-desc">{lesson.subtitle}</div>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default ChessAcademy
