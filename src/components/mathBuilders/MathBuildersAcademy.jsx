import { useEffect, useState } from 'react'
import {
  ALL_CHECKPOINTS,
  ALL_LESSONS,
  ALL_UNIT_LESSONS,
  ALL_UNITS,
  MATH_BUILDERS_PHASES,
  OLYMPIAD_CAPSTONE_IDS,
} from '../../utils/mathBuilders/curriculumMap'
import { THINKING_CAP_PUZZLES } from '../../utils/mathBuilders/thinkingCapPuzzles'
import {
  getMathBuildersStars,
  isMathBuildersCapstoneUnlocked,
  isMathBuildersCheckpointUnlocked,
  isMathBuildersLessonUnlocked,
  isMathBuildersUnitUnlocked,
  isMathBuildersWarmupDoneToday,
} from '../../utils/storage'
import { playSfx, playVoiceClip, stopVoice } from '../../utils/soundManager'
import StudyBuddy from '../StudyBuddy'
import UnitHub from './UnitHub'
import LessonRunner from './LessonRunner'
import ThinkingCapRunner from './ThinkingCapRunner'
import './MathBuildersAcademy.css'

function MathBuildersAcademy({
  profile,
  soundEnabled = true,
  onUpdatePrefs,
  onCompleteLesson,
  onCompleteThinkingCap,
  onCompleteWarmup,
  onBack,
}) {
  const mb = profile?.mathBuildersProgress || {}
  const lessonProg = mb.lessonProgress || {}
  const capProg = mb.thinkingCapProgress || {}
  const autoRead = mb.autoRead ?? true

  const nextLesson =
    ALL_UNIT_LESSONS.find(
      (l) =>
        (lessonProg[l.id]?.stars || 0) < 2 &&
        isMathBuildersLessonUnlocked(l.id, profile, ALL_UNIT_LESSONS),
    ) || ALL_UNIT_LESSONS[0]

  const nextLessonUnit = ALL_UNITS.find((u) => u.id === nextLesson.unitId)
  const [activePhase, setActivePhase] = useState(nextLessonUnit?.phase || 1)
  const [screen, setScreen] = useState({ type: 'hub' })

  useEffect(() => {
    return () => stopVoice()
  }, [])

  const totalStars = getMathBuildersStars(profile)
  const maxAcademyStars = ALL_LESSONS.length * 3 + THINKING_CAP_PUZZLES.length * 2
  const solvedCapsCount = THINKING_CAP_PUZZLES.filter((p) => capProg[p.id]?.solved).length
  const warmupDoneToday = isMathBuildersWarmupDoneToday(profile)

  // ── SUB-VIEWS ───────────────────────────────────────────────────────────
  if (screen.type === 'unit') {
    const unit = ALL_UNITS.find((u) => u.id === screen.unitId) || ALL_UNITS[0]
    return (
      <UnitHub
        unit={unit}
        allLessonsInOrder={ALL_UNIT_LESSONS}
        profile={profile}
        soundEnabled={soundEnabled}
        onSelectLesson={(lessonId) => setScreen({ type: 'lesson', lessonId, returnUnitId: unit.id })}
        onSelectThinkingCap={(puzzleId) =>
          setScreen({ type: 'cap', puzzleId, returnUnitId: unit.id })
        }
        onBack={() => setScreen({ type: 'hub' })}
      />
    )
  }

  if (screen.type === 'lesson') {
    return (
      <LessonRunner
        key={screen.lessonId}
        mode="lesson"
        lessonId={screen.lessonId}
        profile={profile}
        autoRead={autoRead}
        soundEnabled={soundEnabled}
        onCompleteLesson={onCompleteLesson}
        onSelectNextLesson={(nextId) => {
          if (nextId.startsWith('mb-cp-')) {
            setScreen({ type: 'checkpoint', checkpointId: nextId })
          } else {
            const target = ALL_UNIT_LESSONS.find((l) => l.id === nextId)
            setScreen({
              type: 'lesson',
              lessonId: nextId,
              returnUnitId: target?.unitId || screen.returnUnitId,
            })
          }
        }}
        onBack={() =>
          setScreen(
            screen.returnUnitId ? { type: 'unit', unitId: screen.returnUnitId } : { type: 'hub' },
          )
        }
      />
    )
  }

  if (screen.type === 'checkpoint') {
    const cpId = screen.checkpointId || 'mb-cp-1'
    return (
      <LessonRunner
        key={cpId}
        mode="checkpoint"
        lessonId={cpId}
        profile={profile}
        autoRead={autoRead}
        soundEnabled={soundEnabled}
        onCompleteLesson={onCompleteLesson}
        onSelectNextLesson={(nextId) => {
          const target = ALL_UNIT_LESSONS.find((l) => l.id === nextId)
          if (target) {
            const targetUnit = ALL_UNITS.find((u) => u.id === target.unitId)
            if (targetUnit) setActivePhase(targetUnit.phase)
            setScreen({ type: 'lesson', lessonId: nextId, returnUnitId: target.unitId })
          } else {
            setScreen({ type: 'hub' })
          }
        }}
        onBack={() => setScreen({ type: 'hub' })}
      />
    )
  }

  if (screen.type === 'warmup') {
    return (
      <LessonRunner
        key="mb-warmup"
        mode="warmup"
        lessonId="mb-warmup"
        profile={profile}
        autoRead={autoRead}
        soundEnabled={soundEnabled}
        onCompleteWarmup={onCompleteWarmup}
        onBack={() => setScreen({ type: 'hub' })}
      />
    )
  }

  if (screen.type === 'cap') {
    return (
      <ThinkingCapRunner
        key={screen.puzzleId}
        puzzleId={screen.puzzleId}
        profile={profile}
        autoRead={autoRead}
        soundEnabled={soundEnabled}
        onCompletePuzzle={onCompleteThinkingCap}
        onBack={() =>
          setScreen(
            screen.returnUnitId ? { type: 'unit', unitId: screen.returnUnitId } : { type: 'hub' },
          )
        }
      />
    )
  }

  // ── ACTIVE PHASE DATA ───────────────────────────────────────────────────
  const phaseMeta = MATH_BUILDERS_PHASES.find((p) => p.phase === activePhase) || MATH_BUILDERS_PHASES[0]
  const phaseUnits = ALL_UNITS.filter((u) => u.phase === activePhase)
  const phaseCheckpoint = ALL_CHECKPOINTS.find((c) => c.phase === activePhase)
  const checkpointUnlocked = isMathBuildersCheckpointUnlocked(phaseCheckpoint, profile, ALL_UNITS)
  const capstoneUnlocked = isMathBuildersCapstoneUnlocked(profile, ALL_UNITS)
  const capstonePuzzles = OLYMPIAD_CAPSTONE_IDS.map((id) =>
    THINKING_CAP_PUZZLES.find((p) => p.id === id),
  ).filter(Boolean)

  // ── MAIN ACADEMY HUB ────────────────────────────────────────────────────
  return (
    <div className="mb-shell mb-scroll">
      {/* Header Row */}
      <div className="mb-topbar">
        <button
          type="button"
          className="btn btn-back btn-small"
          onClick={() => {
            stopVoice()
            playSfx('tap', soundEnabled)
            onBack?.()
          }}
        >
          ← Back to Math World
        </button>

        <h1 className="mb-academy-title">🧱 Math Builders Academy</h1>

        <div className="mb-stats-pills">
          <span className="mb-stat-pill" title="Academy Stars">
            ⭐ {totalStars} / {maxAcademyStars}
          </span>
          <span className="mb-stat-pill" title="Thinking Cap Trophies">
            🧠 {solvedCapsCount} / {THINKING_CAP_PUZZLES.length}
          </span>
          <button
            type="button"
            className={`mb-autoread-pill ${autoRead ? 'is-on' : ''}`}
            onClick={() => {
              playSfx('tap', soundEnabled)
              onUpdatePrefs?.({ autoRead: !autoRead })
            }}
            title="Toggle automatic voice reading"
          >
            {autoRead ? '🔊 Auto-Read ON' : '🔇 Auto-Read OFF'}
          </button>
        </div>
      </div>

      {/* Hero Banner + Daily Brain Spark */}
      <div className="mb-hero-grid">
        <div className="mb-hero-card">
          <div className="mb-hero-copy">
            <span className="mb-hero-tag">STRUCTURED MATH • ALL 5 PHASES LIVE</span>
            <h2>Welcome, {profile?.childName || 'Builder'}!</h2>
            <p>
              Discover with hands-on blocks, practice with pictures, and master Grade 1–2 mental math!
            </p>
          </div>
          <div className="mb-hero-actions">
            <button
              type="button"
              className="btn btn-yellow"
              onClick={() => {
                playSfx('tap', soundEnabled)
                setScreen({
                  type: 'lesson',
                  lessonId: nextLesson.id,
                  returnUnitId: nextLesson.unitId,
                })
              }}
            >
              ▶ Continue: U{nextLesson.unitNumber} {nextLesson.title}
            </button>
            <button
              type="button"
              className="btn-icon-speaker"
              onClick={() =>
                playVoiceClip(
                  'academy-welcome',
                  `Welcome to Math Builders Academy, ${profile?.childName || 'Explorer'}! Pick a phase and unit below to build, see, and master math!`,
                  { basePath: '/assets/math/audio', rate: 0.9 },
                )
              }
              aria-label="Listen to Academy welcome"
            >
              🔊
            </button>
          </div>
        </div>

        <button
          type="button"
          className={`mb-spark-card ${warmupDoneToday ? 'is-done' : ''}`}
          onClick={() => {
            playSfx('tap', soundEnabled)
            setScreen({ type: 'warmup' })
          }}
        >
          <span className="mb-spark-icon">{warmupDoneToday ? '✅' : '⚡'}</span>
          <span className="mb-spark-title">Daily Brain Spark</span>
          <span className="mb-spark-sub">
            {warmupDoneToday ? 'Done Today! Replay for +1 ⭐' : '3 Spiral Warm-Up Questions • +2 ⭐'}
          </span>
        </button>
      </div>

      <StudyBuddy
        buddyId={profile?.buddyId || 'owl'}
        message="Choose any Phase tab below! Start with Discover, then Practice, then Master—and try 🧠 Thinking Cap Lab inside every unit!"
        compact
      />

      {/* 5 Interactive Phase Tabs */}
      <div className="mb-phase-tabs" role="tablist" aria-label="Math Builders Phases">
        {MATH_BUILDERS_PHASES.map((ph) => {
          const pUnits = ALL_UNITS.filter((u) => u.phase === ph.phase)
          const pLessons = pUnits.flatMap((u) => u.lessons)
          const earned =
            pLessons.reduce((s, l) => s + (lessonProg[l.id]?.stars || 0), 0) +
            (lessonProg[ph.checkpointId]?.stars || 0)
          const maxStars = (pLessons.length + 1) * 3
          const isActive = activePhase === ph.phase
          return (
            <button
              key={ph.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`mb-phase-tab ${isActive ? 'is-active' : ''}`}
              style={{ '--phase-accent': ph.accent }}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setActivePhase(ph.phase)
              }}
            >
              <span className="mb-pt-title">{ph.shortTitle}</span>
              <span className="mb-pt-stars">⭐ {earned}/{maxStars}</span>
            </button>
          )
        })}
      </div>

      {/* Active Phase Units */}
      <section className="mb-section">
        <div className="mb-phase-head">
          <span className="mb-live-badge">{phaseMeta.shortTitle.toUpperCase()} • LIVE</span>
          <h2 className="mb-section-title">{phaseMeta.title}</h2>
        </div>

        <div className={`mb-units-grid ${phaseUnits.length === 3 ? 'is-three' : phaseUnits.length === 2 ? 'is-two' : ''}`}>
          {phaseUnits.map((unit) => {
            const unlocked = isMathBuildersUnitUnlocked(unit.unitNumber, profile, ALL_UNITS)
            const unitStars = unit.lessons.reduce(
              (sum, l) => sum + (lessonProg[l.id]?.stars || 0),
              0,
            )
            const unitCapsSolved = unit.thinkingCapIds.filter((id) => capProg[id]?.solved).length

            return (
              <button
                key={unit.id}
                type="button"
                disabled={!unlocked}
                className={`mb-unit-card ${!unlocked ? 'is-locked' : ''}`}
                style={{ '--unit-accent': unit.accent }}
                onClick={() => {
                  if (!unlocked) return
                  playSfx('tap', soundEnabled)
                  setScreen({ type: 'unit', unitId: unit.id })
                }}
              >
                <div className="mb-uc-top">
                  <span className="mb-uc-num">Unit {unit.unitNumber}</span>
                  <span className="mb-uc-cap">🧠 {unitCapsSolved}/2</span>
                </div>
                <div className="mb-uc-icon" style={{ background: unit.gradient }}>
                  {unlocked ? unit.icon : '🔒'}
                </div>
                <div className="mb-uc-title">{unit.title}</div>
                <div className="mb-uc-sub">{unit.subtitle}</div>
                <div className="mb-uc-foot">
                  <span>⭐ {unitStars}/{unit.lessons.length * 3}</span>
                  <span className="mb-uc-cta">{unlocked ? '▶ Open' : '🔒 Locked'}</span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Phase Spiral Checkpoint */}
        {phaseCheckpoint && (
          <button
            type="button"
            disabled={!checkpointUnlocked}
            className={`mb-checkpoint-card ${!checkpointUnlocked ? 'is-locked' : ''}`}
            onClick={() => {
              if (!checkpointUnlocked) return
              playSfx('tap', soundEnabled)
              setScreen({ type: 'checkpoint', checkpointId: phaseCheckpoint.id })
            }}
          >
            <span className="mb-cp-icon">{checkpointUnlocked ? phaseCheckpoint.icon : '🔒'}</span>
            <div className="mb-cp-copy">
              <div className="mb-cp-title">{phaseCheckpoint.title}</div>
              <div className="mb-cp-sub">{phaseCheckpoint.description}</div>
            </div>
            <div className="mb-cp-right">
              <span>⭐ {lessonProg[phaseCheckpoint.id]?.stars || 0}/3</span>
              <span className="mb-uc-cta">
                {checkpointUnlocked
                  ? '▶ Challenge'
                  : `Finish Unit ${phaseUnits[phaseUnits.length - 1]?.unitNumber}`}
              </span>
            </div>
          </button>
        )}

        {/* Phase 5 Olympiad Capstone Studio */}
        {activePhase === 5 && (
          <div className="mb-capstone-section">
            <div className="mb-cap-header">
              <h2 className="mb-section-title">👑 Olympiad Capstone Studio (5 Non-Routine Puzzles)</h2>
              <span className="mb-cap-sub">
                {capstoneUnlocked
                  ? 'Bonus contest-style logic puzzles (+2 ⭐ each)!'
                  : 'Unlocks when Unit 16 is completed (or via Parent Placement)'}
              </span>
            </div>
            <div className="mb-cap-grid">
              {capstonePuzzles.map((puzzle) => {
                const solved = Boolean(capProg[puzzle.id]?.solved)
                return (
                  <button
                    key={puzzle.id}
                    type="button"
                    disabled={!capstoneUnlocked}
                    className={`mb-cap-card ${solved ? 'is-solved' : ''} ${!capstoneUnlocked ? 'is-locked' : ''}`}
                    onClick={() => {
                      if (!capstoneUnlocked) return
                      playSfx('tap', soundEnabled)
                      setScreen({ type: 'cap', puzzleId: puzzle.id, returnUnitId: null })
                    }}
                  >
                    <div className="mb-cap-icon">{capstoneUnlocked ? puzzle.icon : '🔒'}</div>
                    <div className="mb-cap-copy">
                      <div className="mb-cap-badges">
                        <span className="mb-tier-pill tier-olympiad">🔴 Olympiad</span>
                        {solved && <span className="mb-solved-pill">🏆 Solved (+2 ⭐)</span>}
                      </div>
                      <div className="mb-cap-title">{puzzle.title}</div>
                    </div>
                    <span className="mb-cap-go">{!capstoneUnlocked ? '🔒' : solved ? '↻ Play' : '▶ Try'}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default MathBuildersAcademy
