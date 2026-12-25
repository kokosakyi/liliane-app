import { useEffect, useRef, useState } from 'react'
import { GRADE_TIERS, MATH_TRACK, READING_TRACK, STUDY_BUDDIES } from '../utils/curriculumData'
import { LESSON_1_CHAPTERS } from '../utils/chessLessons'
import { SLIDER_PUZZLES } from '../utils/sliderPuzzleData'
import { ALL_LESSONS, ALL_UNITS, MATH_BUILDERS_PHASES } from '../utils/mathBuilders/curriculumMap'
import { THINKING_CAP_PUZZLES } from '../utils/mathBuilders/thinkingCapPuzzles'
import { getTotalStars } from '../utils/storage'

function ParentCorner({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  onUpdateMathBuildersPrefs,
  onResetProfileProgress,
  onOpenProfilePicker,
}) {
  const dialogRef = useRef(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [mbHeatPhase, setMbHeatPhase] = useState(1)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Fallback for browsers without declarative <dialog closedby="any"> support
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClick = (event) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        if (event.target !== dialog) return
        const rect = dialog.getBoundingClientRect()
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width

        if (isDialogContent) return
        dialog.close()
      }
    }

    const handleClose = () => {
      setConfirmReset(false)
      onClose?.()
    }

    dialog.addEventListener('click', handleClick)
    dialog.addEventListener('close', handleClose)
    return () => {
      dialog.removeEventListener('click', handleClick)
      dialog.removeEventListener('close', handleClose)
    }
  }, [onClose])

  if (!profile) return null

  const totalStars = getTotalStars(profile)
  const mathMasteredCount = MATH_TRACK.filter(
    (n) => (profile.nodeProgress?.[n.id]?.stars || 0) >= 2,
  ).length
  const readingMasteredCount = READING_TRACK.filter(
    (n) => (profile.nodeProgress?.[n.id]?.stars || 0) >= 2,
  ).length
  const chessMasteredCount = LESSON_1_CHAPTERS.filter(
    (c) => (profile.chessProgress?.completedChapters?.[c.id] || 0) > 0,
  ).length
  const sliderSolvedCount = SLIDER_PUZZLES.filter(
    (p) => (profile.sliderProgress?.solvedPuzzles?.[p.id]?.solves || 0) > 0,
  ).length
  const mb = profile.mathBuildersProgress || {}
  const mbLessonProg = mb.lessonProgress || {}
  const mbCapProg = mb.thinkingCapProgress || {}
  const mbLessonsMastered = ALL_LESSONS.filter(
    (l) => (mbLessonProg[l.id]?.stars || 0) >= 2,
  ).length
  const mbCapsSolved = THINKING_CAP_PUZZLES.filter(
    (p) => mbCapProg[p.id]?.solved,
  ).length

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="parentDialogTitle"
      className="parent-dialog"
    >
      <div className="parent-dialog-inner">
        <div className="parent-header">
          <h2 id="parentDialogTitle" className="parent-title">
            ⚙️ Parent Corner — {profile.childName}’s Report
          </h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            {onOpenProfilePicker && (
              <button
                type="button"
                className="btn btn-yellow btn-small"
                onClick={() => {
                  dialogRef.current?.close()
                  onOpenProfilePicker()
                }}
              >
                👥 Switch / Manage Profiles
              </button>
            )}
            <button
              type="button"
              className="btn btn-back btn-small"
              onClick={() => dialogRef.current?.close()}
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="parent-stats-row">
          <div className="parent-stat-card">
            <div className="stat-val">⭐ {totalStars}</div>
            <div className="stat-lbl">Total Stars</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">🔥 {profile.streak?.count || 0}</div>
            <div className="stat-lbl">Day Streak</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">
              🧱 {mbLessonsMastered}/{ALL_LESSONS.length}
            </div>
            <div className="stat-lbl">Math Builders (🧠 {mbCapsSolved}/{THINKING_CAP_PUZZLES.length})</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">
              {mathMasteredCount}/{MATH_TRACK.length}
            </div>
            <div className="stat-lbl">Legacy Math</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">
              {readingMasteredCount}/{READING_TRACK.length}
            </div>
            <div className="stat-lbl">Reading Skills</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">
              ♟️ {chessMasteredCount}/{LESSON_1_CHAPTERS.length}
            </div>
            <div className="stat-lbl">Chess Lesson 1</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">
              🧩 {sliderSolvedCount}/{SLIDER_PUZZLES.length}
            </div>
            <div className="stat-lbl">Slider Puzzles</div>
          </div>
          <div className="parent-stat-card">
            <div className="stat-val">
              🛂 {(profile.worldProgress?.countries?.meta?.passportStamps || []).length}/7
            </div>
            <div className="stat-lbl">World Stamps</div>
          </div>
        </div>

        {/* New Magic Doors Progress Strip */}
        <div className="parent-settings-box" style={{ marginBottom: '12px' }}>
          <div className="parent-label" style={{ marginBottom: '6px' }}>
            ✨ All Magic Doors Stars
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {[
              ['🚀 Science', profile.worldProgress?.science?.stars || 0],
              ['🎵 Music', profile.worldProgress?.music?.stars || 0],
              ['🤖 Code Bot', profile.worldProgress?.coding?.stars || 0],
              ['🎨 Art Lab', profile.worldProgress?.art?.stars || 0],
              ['🗣️ Languages', profile.worldProgress?.languages?.stars || 0],
              ['📚 Stories', profile.worldProgress?.stories?.stars || 0],
              ['🕰️ Life Skills', profile.worldProgress?.life?.stars || 0],
              ['📖 Read Builders', profile.worldProgress?.readingBuilders?.stars || 0],
              ['📘 Manga Math', profile.worldProgress?.mangaMath?.stars || 0],
              ['🕹️ Arcade', profile.worldProgress?.arcade?.stars || 0],
              ['🦖 Dinosaurs', profile.worldProgress?.dinosaurs?.stars || 0],
              ['🌍 World', profile.worldProgress?.countries?.stars || 0],
            ].map(([lbl, val]) => (
              <span
                key={lbl}
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.12)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                {lbl}: ⭐ {val}
              </span>
            ))}
          </div>
        </div>

        {/* Profile & Unlock Settings */}
        <div className="parent-settings-box">
          <div className="parent-setting-item">
            <label htmlFor="childNameInput" className="parent-label">
              Learner’s Name:
            </label>
            <input
              id="childNameInput"
              type="text"
              className="parent-text-input"
              value={profile.childName}
              maxLength={20}
              onChange={(e) =>
                onUpdateProfile({ childName: e.target.value || 'Learner' })
              }
            />
          </div>

          <div className="parent-setting-item">
            <span className="parent-label">Active Grade Tier:</span>
            <div className="buddy-picker-row">
              {GRADE_TIERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`buddy-pick-btn ${profile.selectedTier === t.id ? 'active' : ''}`}
                  onClick={() => onUpdateProfile({ selectedTier: t.id })}
                >
                  <span>{t.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="parent-setting-item">
            <span className="parent-label">Study Buddy Mascot:</span>
            <div className="buddy-picker-row">
              {STUDY_BUDDIES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`buddy-pick-btn ${profile.buddyId === b.id ? 'active' : ''}`}
                  onClick={() => onUpdateProfile({ buddyId: b.id })}
                >
                  <span>{b.emoji}</span>
                  <span>{b.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="parent-setting-item parent-toggle-row">
            <div>
              <div className="parent-label">🔓 Unlock All Skill Levels (Free-Jump Mode)</div>
              <div className="parent-sublabel">
                Allow jumping to any Math or Reading skill node across all 4 tiers anytime.
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-small ${profile.freeJump ? 'btn-green' : 'btn-back'}`}
              onClick={() => onUpdateProfile({ freeJump: !profile.freeJump })}
            >
              {profile.freeJump ? 'ON (All Unlocked)' : 'OFF (Sequential)'}
            </button>
          </div>

          <div className="parent-setting-item parent-toggle-row">
            <div>
              <div className="parent-label">🌟 Show Legacy 4-Tier Math Path in Math World</div>
              <div className="parent-sublabel">
                Keep the older generic Math Path hidden while focusing on Math Builders Academy.
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-small ${mb.showLegacyMathPath ? 'btn-green' : 'btn-back'}`}
              onClick={() =>
                onUpdateMathBuildersPrefs?.({
                  showLegacyMathPath: !mb.showLegacyMathPath,
                })
              }
            >
              {mb.showLegacyMathPath ? 'Shown' : 'Hidden'}
            </button>
          </div>
        </div>

        {/* Math Builders Academy Mastery Heatmap & Placement */}
        <div className="parent-settings-box" style={{ marginBottom: '14px' }}>
          <div className="parent-setting-item" style={{ marginBottom: '8px' }}>
            <div className="parent-label">🧱 Math Builders Academy — Full Mastery Heatmap (Phases 1–5)</div>
            <div className="parent-sublabel">
              Jump your child directly to any unit across Phases 1–5, or inspect Kitchen-Table Tips by phase.
            </div>
            <div className="buddy-picker-row" style={{ marginTop: '6px', flexWrap: 'wrap' }}>
              {[
                { val: 1, label: 'Unit 1 (Start)' },
                { val: 5, label: 'Unlock Phase 2 (U5+)' },
                { val: 8, label: 'Unlock Phase 3 (U8+)' },
                { val: 12, label: 'Unlock Phase 4 (U12+)' },
                { val: 17, label: 'Unlock Phase 5 (U17+)' },
                { val: 19, label: 'Unlock All 5 Phases' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={`buddy-pick-btn ${(mb.unlockedUpToUnit || 1) === opt.val ? 'active' : ''}`}
                  onClick={() =>
                    onUpdateMathBuildersPrefs?.({ unlockedUpToUnit: opt.val })
                  }
                >
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="buddy-picker-row" style={{ marginBottom: '8px', flexWrap: 'wrap' }}>
            {MATH_BUILDERS_PHASES.map((ph) => (
              <button
                key={ph.id}
                type="button"
                className={`buddy-pick-btn ${mbHeatPhase === ph.phase ? 'active' : ''}`}
                onClick={() => setMbHeatPhase(ph.phase)}
              >
                <span>{ph.shortTitle}</span>
              </button>
            ))}
          </div>

          <div className="parent-node-list">
            {ALL_UNITS.filter((u) => u.phase === mbHeatPhase).map((unit) => {
              const unitStars = unit.lessons.reduce(
                (s, l) => s + (mbLessonProg[l.id]?.stars || 0),
                0,
              )
              const totals = unit.lessons.reduce(
                (acc, l) => {
                  const p = mbLessonProg[l.id]
                  if (p?.totalQuestions > 0) {
                    acc.c += p.totalCorrect || 0
                    acc.q += p.totalQuestions || 0
                  }
                  return acc
                },
                { c: 0, q: 0 },
              )
              const acc = totals.q > 0 ? Math.round((totals.c / totals.q) * 100) : null
              const capsDone = unit.thinkingCapIds.filter((id) => mbCapProg[id]?.solved).length
              return (
                <div key={unit.id} className="parent-node-row" style={{ flexWrap: 'wrap' }}>
                  <span className="p-node-badge">U{unit.unitNumber}</span>
                  <span className="p-node-name">
                    {unit.icon} {unit.title}
                  </span>
                  <span className="p-node-stars">
                    ⭐ {unitStars}/{unit.lessons.length * 3} • 🧠 {capsDone}/2
                  </span>
                  <span className="p-node-acc">{acc !== null ? `${acc}%` : '—'}</span>
                  <div style={{ width: '100%', fontSize: '0.8rem', opacity: 0.8, paddingTop: '2px' }}>
                    🏡 <em>Tip:</em> {unit.kitchenTip}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Skill Mastery Breakdown */}
        <div className="parent-tracks-columns">
          <div className="parent-track-col">
            <h3 className="parent-col-title">🔢 Math Track (22 Skills)</h3>
            <div className="parent-node-list">
              {MATH_TRACK.map((node) => {
                const prog = profile.nodeProgress?.[node.id]
                const stars = prog?.stars || 0
                const acc =
                  prog?.totalQuestions > 0
                    ? Math.round((prog.totalCorrect / prog.totalQuestions) * 100)
                    : null
                return (
                  <div key={node.id} className="parent-node-row">
                    <span className="p-node-badge">T{node.tier} {node.badge}</span>
                    <span className="p-node-name">{node.title}</span>
                    <span className="p-node-stars">
                      {'⭐'.repeat(stars)}
                      {'☆'.repeat(3 - stars)}
                    </span>
                    <span className="p-node-acc">
                      {acc !== null ? `${acc}%` : '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="parent-track-col">
            <h3 className="parent-col-title">📖 Reading & Language Arts (16 Skills)</h3>
            <div className="parent-node-list">
              {READING_TRACK.map((node) => {
                const prog = profile.nodeProgress?.[node.id]
                const stars = prog?.stars || 0
                const acc =
                  prog?.totalQuestions > 0
                    ? Math.round((prog.totalCorrect / prog.totalQuestions) * 100)
                    : null
                return (
                  <div key={node.id} className="parent-node-row">
                    <span className="p-node-badge">T{node.tier} {node.badge}</span>
                    <span className="p-node-name">{node.title}</span>
                    <span className="p-node-stars">
                      {'⭐'.repeat(stars)}
                      {'☆'.repeat(3 - stars)}
                    </span>
                    <span className="p-node-acc">
                      {acc !== null ? `${acc}%` : '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Reset Progress */}
        <div className="parent-footer">
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-pink btn-small"
              onClick={() => setConfirmReset(true)}
            >
              Reset {profile.childName}’s Progress
            </button>
          ) : (
            <div className="reset-confirm-row">
              <span>Reset stars and stickers for {profile.childName}?</span>
              <button
                type="button"
                className="btn btn-pink btn-small"
                onClick={() => {
                  onResetProfileProgress()
                  setConfirmReset(false)
                }}
              >
                Yes, Reset
              </button>
              <button
                type="button"
                className="btn btn-back btn-small"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}

export default ParentCorner
