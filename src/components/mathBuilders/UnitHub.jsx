import { useState } from 'react'
import { getThinkingCapPuzzlesForUnit } from '../../utils/mathBuilders/thinkingCapPuzzles'
import { isMathBuildersLessonUnlocked } from '../../utils/storage'
import { playSfx, speakText } from '../../utils/soundManager'

function UnitHub({
  unit,
  allLessonsInOrder,
  profile,
  soundEnabled = true,
  onSelectLesson,
  onSelectThinkingCap,
  onBack,
}) {
  const [showKitchenTip, setShowKitchenTip] = useState(false)
  const mb = profile?.mathBuildersProgress || {}
  const lessonProg = mb.lessonProgress || {}
  const capProg = mb.thinkingCapProgress || {}
  const puzzles = getThinkingCapPuzzlesForUnit(unit.id)

  const unitStars = unit.lessons.reduce(
    (sum, l) => sum + (lessonProg[l.id]?.stars || 0),
    0,
  )
  const maxUnitStars = unit.lessons.length * 3

  return (
    <div className="mb-shell mb-scroll">
      {/* Header */}
      <div className="mb-topbar">
        <button
          type="button"
          className="btn btn-back btn-small"
          onClick={() => {
            playSfx('tap', soundEnabled)
            onBack?.()
          }}
        >
          ← Academy Map
        </button>

        <div className="mb-unit-header-title">
          <span className="mb-uh-icon">{unit.icon}</span>
          <div>
            <div className="mb-uh-kicker">Unit {unit.unitNumber}</div>
            <h1 className="mb-uh-title">{unit.title}</h1>
          </div>
        </div>

        <div className="mb-stats-pills">
          <span className="mb-stat-pill">
            ⭐ {unitStars} / {maxUnitStars}
          </span>
          <button
            type="button"
            className="btn-icon-speaker"
            onClick={() => speakText(`Unit ${unit.unitNumber}: ${unit.title}. ${unit.description}`)}
            aria-label={`Listen to Unit ${unit.unitNumber}`}
            title="Listen"
          >
            🔊
          </button>
        </div>
      </div>

      {/* Collapsible Parent Kitchen-Table Tip */}
      <div className="mb-tip-banner">
        <button
          type="button"
          className="mb-tip-toggle"
          onClick={() => {
            playSfx('tap', soundEnabled)
            setShowKitchenTip((v) => !v)
          }}
        >
          <span>🏡 Parent Kitchen-Table Tip</span>
          <span>{showKitchenTip ? '▲ Hide' : '▼ Show'}</span>
        </button>
        {showKitchenTip && <p className="mb-tip-body">{unit.kitchenTip}</p>}
      </div>

      {/* 4 Lesson Stepping Stones */}
      <section className="mb-section">
        <h2 className="mb-section-title">🧱 Step-by-Step Lessons</h2>
        <div className="mb-lessons-grid">
          {unit.lessons.map((lesson) => {
            const stars = lessonProg[lesson.id]?.stars || 0
            const unlocked = isMathBuildersLessonUnlocked(
              lesson.id,
              profile,
              allLessonsInOrder,
            )

            return (
              <div
                key={lesson.id}
                className={`mb-lesson-card ${!unlocked ? 'is-locked' : ''} ${
                  stars === 3 ? 'is-mastered' : stars > 0 ? 'is-started' : ''
                }`}
              >
                <button
                  type="button"
                  className="mb-lesson-speak"
                  onClick={(e) => {
                    e.stopPropagation()
                    speakText(`${lesson.title}. ${lesson.description}`)
                  }}
                  aria-label={`Listen to ${lesson.title}`}
                >
                  🔊
                </button>

                <button
                  type="button"
                  className="mb-lesson-trigger"
                  disabled={!unlocked}
                  onClick={() => {
                    if (!unlocked) return
                    playSfx('tap', soundEnabled)
                    onSelectLesson?.(lesson.id)
                  }}
                >
                  <div className="mb-lesson-num">Lesson {lesson.lessonNumber}</div>
                  <div className="mb-lesson-circle" style={{ background: unit.gradient }}>
                    <span>{unlocked ? lesson.icon : '🔒'}</span>
                  </div>
                  <div className="mb-lesson-title">{lesson.title}</div>
                  <div className="mb-lesson-sub">{lesson.subtitle}</div>
                  <div className="mb-lesson-stars" aria-label={`${stars} of 3 stars`}>
                    {[1, 2, 3].map((s) => (
                      <span key={s} className={s <= stars ? 'lit' : 'dim'}>
                        {s <= stars ? '⭐' : '☆'}
                      </span>
                    ))}
                  </div>
                  <div className="mb-lesson-cta">
                    {!unlocked
                      ? '🔒 Earn 2⭐ before'
                      : stars === 3
                        ? '👑 Replay'
                        : stars > 0
                          ? '▶ Practice'
                          : '▶ Start'}
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Thinking Cap Lab */}
      <section className="mb-section">
        <div className="mb-cap-header">
          <h2 className="mb-section-title">🧠 Thinking Cap Lab (Optional Brain Boosters!)</h2>
          <span className="mb-cap-sub">Never blocks progress • Earn +2 ⭐ bonus trophies!</span>
        </div>

        <div className="mb-cap-grid">
          {puzzles.map((puzzle) => {
            const solved = Boolean(capProg[puzzle.id]?.solved)
            return (
              <button
                key={puzzle.id}
                type="button"
                className={`mb-cap-card ${solved ? 'is-solved' : ''}`}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  onSelectThinkingCap?.(puzzle.id)
                }}
              >
                <div className="mb-cap-icon">{puzzle.icon}</div>
                <div className="mb-cap-copy">
                  <div className="mb-cap-badges">
                    <span className={`mb-tier-pill tier-${puzzle.tier}`}>
                      {puzzle.tier === 'gentle' ? '🟢 Gentle' : '🟡 Stretch'}
                    </span>
                    {solved && <span className="mb-solved-pill">🏆 Solved (+2 ⭐)</span>}
                  </div>
                  <div className="mb-cap-title">{puzzle.title}</div>
                </div>
                <span className="mb-cap-go">{solved ? '↻ Play' : '▶ Try'}</span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default UnitHub
