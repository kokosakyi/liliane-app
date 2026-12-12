import { useEffect, useMemo, useRef, useState } from 'react'
import {
  generateCheckpointSession,
  generateLessonSession,
  generateWarmupSession,
} from '../../utils/mathBuilders/lessonGenerators'
import {
  ALL_CHECKPOINTS,
  ALL_LESSONS,
  ALL_UNIT_LESSONS,
  ALL_UNITS,
} from '../../utils/mathBuilders/curriculumMap'
import { playSfx, playVoiceClip, speakText, stopVoice } from '../../utils/soundManager'
import NumberPad from '../NumberPad'
import StudyBuddy from '../StudyBuddy'
import InteractiveTenFrame from './manipulatives/InteractiveTenFrame'
import NumberBondRobot from './manipulatives/NumberBondRobot'
import HoppingNumberStrip from './manipulatives/HoppingNumberStrip'
import FactFamilyTheater from './manipulatives/FactFamilyTheater'
import ShapeLab from './manipulatives/ShapeLab'
import QueueAndPositionStage from './manipulatives/QueueAndPositionStage'
import MeasurementAndScaleLab from './manipulatives/MeasurementAndScaleLab'
import DoubleTenFrameLab from './manipulatives/DoubleTenFrameLab'
import ComparisonBarAndGraphLab from './manipulatives/ComparisonBarAndGraphLab'
import Base10AndHundredChart from './manipulatives/Base10AndHundredChart'
import EqualGroupsTray from './manipulatives/EqualGroupsTray'
import GearedClockAndRegister from './manipulatives/GearedClockAndRegister'

function CompareGroupsVisual({ a = 0, b = 0, emojiA = '🐸', emojiB = '🪷', labelA = 'A', labelB = 'B' }) {
  const maxLen = Math.max(a, b)
  return (
    <div className="mb-manip-card mb-compare-card" role="img" aria-label={`${labelA} has ${a}, ${labelB} has ${b}`}>
      <div className="mb-compare-row">
        <span className="mb-compare-label">{labelA} ({a})</span>
        <div className="mb-compare-items">
          {Array.from({ length: maxLen }, (_, idx) => (
            <span key={idx} className={`mb-cmp-slot ${idx < a ? 'has-item' : 'is-empty'}`}>
              {idx < a ? emojiA : ''}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-compare-lines">
        {Array.from({ length: Math.min(a, b) }, (_, idx) => (
          <span key={idx} className="mb-cmp-link">↕</span>
        ))}
      </div>

      <div className="mb-compare-row">
        <span className="mb-compare-label">{labelB} ({b})</span>
        <div className="mb-compare-items">
          {Array.from({ length: maxLen }, (_, idx) => (
            <span key={idx} className={`mb-cmp-slot ${idx < b ? 'has-item' : 'is-empty'}`}>
              {idx < b ? emojiB : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function DotCountVisual({ count = 0, emoji = '⭐' }) {
  return (
    <div className="mb-manip-card mb-dotcount-card" role="img" aria-label={`${count} items`}>
      {count === 0 ? (
        <span className="mb-zero-badge">0 — None!</span>
      ) : (
        <div className="mb-dotcount-grid">
          {Array.from({ length: count }, (_, idx) => (
            <span key={idx} className="mb-dotcount-item">
              {emoji}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function renderVisualWidget(
  question,
  soundEnabled,
  discoverDone,
  onDiscoverComplete,
  onMasterSolved,
  revealedBondAnswer = null,
) {
  if (question.stage === 'discover') {
    if (question.inputMode === 'discover-ten-frame') {
      return (
        <InteractiveTenFrame
          mode={question.tenFrameMode || 'build'}
          prefillCount={question.prefillCount || 0}
          targetCount={question.targetCount || 0}
          targetPop={question.targetPop || 0}
          emoji={question.emoji || '⭐'}
          soundEnabled={soundEnabled}
          isDone={discoverDone}
          onDiscoverComplete={onDiscoverComplete}
        />
      )
    }
    if (question.inputMode === 'discover-bond-slice') {
      return (
        <NumberBondRobot
          mode="slice"
          whole={question.whole}
          suggestedSplit={question.suggestedSplit ?? null}
          soundEnabled={soundEnabled}
          isDone={discoverDone}
          onDiscoverComplete={onDiscoverComplete}
        />
      )
    }
    if (question.inputMode === 'discover-hop') {
      return (
        <HoppingNumberStrip
          mode={question.stripMode || 'hop-add'}
          interactive
          startNum={question.startNum}
          hopCount={question.hopCount}
          soundEnabled={soundEnabled}
          isDone={discoverDone}
          onDiscoverComplete={onDiscoverComplete}
        />
      )
    }
    if (question.inputMode === 'discover-fact-family') {
      return (
        <FactFamilyTheater
          partA={question.partA}
          partB={question.partB}
          whole={question.whole}
          interactive
          soundEnabled={soundEnabled}
          isDone={discoverDone}
          onDiscoverComplete={onDiscoverComplete}
        />
      )
    }
    const dv = question.visual
    if (dv) {
      if (dv.kind === 'shape-lab') {
        return <ShapeLab {...dv} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'queue-stage') {
        return <QueueAndPositionStage {...dv} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'measure-lab' || dv.kind === 'balance-scale') {
        return <MeasurementAndScaleLab {...dv} kind={dv.kind} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'double-ten-frame') {
        return <DoubleTenFrameLab {...dv} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'compare-bar' || dv.kind === 'picture-graph') {
        return <ComparisonBarAndGraphLab {...dv} kind={dv.kind} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'base10-chart' || dv.kind === 'hundred-chart') {
        return <Base10AndHundredChart {...dv} kind={dv.kind} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'equal-groups') {
        return <EqualGroupsTray {...dv} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
      if (dv.kind === 'geared-clock' || dv.kind === 'money-register') {
        return <GearedClockAndRegister {...dv} kind={dv.kind} soundEnabled={soundEnabled} isDone={discoverDone} onDiscoverComplete={onDiscoverComplete} />
      }
    }
  }

  if (question.inputMode === 'fact-family-fill') {
    return (
      <FactFamilyTheater
        partA={question.partA}
        partB={question.partB}
        whole={question.whole}
        interactive
        soundEnabled={soundEnabled}
        onMasterSolved={onMasterSolved}
      />
    )
  }

  const v = question.visual
  if (!v) return null

  switch (v.kind) {
    case 'ten-frame':
      return (
        <InteractiveTenFrame
          mode={v.mode || 'display'}
          filledA={v.filledA || 0}
          filledB={v.filledB || 0}
          total={v.total || 0}
          crossed={v.crossed || 0}
          showMissingQuestion={Boolean(v.showMissingQuestion)}
          emoji={v.emoji || '⭐'}
          soundEnabled={soundEnabled}
        />
      )
    case 'bond-robot':
      return (
        <NumberBondRobot
          mode="display"
          whole={v.whole}
          partA={v.partA}
          partB={v.partB}
          revealedAnswer={revealedBondAnswer}
          soundEnabled={soundEnabled}
        />
      )
    case 'number-strip':
      return (
        <HoppingNumberStrip
          mode={v.mode}
          interactive={false}
          startNum={v.startNum}
          hopCount={v.hopCount}
          sequence={v.sequence}
          missingIdx={v.missingIdx}
          soundEnabled={soundEnabled}
        />
      )
    case 'fact-family':
      return (
        <FactFamilyTheater
          partA={v.partA}
          partB={v.partB}
          whole={v.whole}
          interactive={false}
          highlightOp={v.highlightOp}
          soundEnabled={soundEnabled}
        />
      )
    case 'compare-groups':
      return (
        <CompareGroupsVisual
          a={v.a}
          b={v.b}
          emojiA={v.emojiA}
          emojiB={v.emojiB}
          labelA={v.labelA}
          labelB={v.labelB}
        />
      )
    case 'dot-count':
      return <DotCountVisual count={v.count} emoji={v.emoji} />
    case 'shape-lab':
      return <ShapeLab {...v} soundEnabled={soundEnabled} />
    case 'queue-stage':
      return <QueueAndPositionStage {...v} soundEnabled={soundEnabled} />
    case 'measure-lab':
    case 'balance-scale':
      return <MeasurementAndScaleLab {...v} kind={v.kind} soundEnabled={soundEnabled} />
    case 'double-ten-frame':
      return <DoubleTenFrameLab {...v} soundEnabled={soundEnabled} />
    case 'compare-bar':
    case 'picture-graph':
      return <ComparisonBarAndGraphLab {...v} kind={v.kind} soundEnabled={soundEnabled} />
    case 'base10-chart':
    case 'hundred-chart':
      return <Base10AndHundredChart {...v} kind={v.kind} soundEnabled={soundEnabled} />
    case 'equal-groups':
      return <EqualGroupsTray {...v} soundEnabled={soundEnabled} />
    case 'geared-clock':
    case 'money-register':
      return <GearedClockAndRegister {...v} kind={v.kind} soundEnabled={soundEnabled} />
    default:
      return null
  }
}

function LessonRunner({
  mode = 'lesson', // 'lesson' | 'checkpoint' | 'warmup'
  lessonId,
  profile,
  autoRead = true,
  soundEnabled = true,
  onCompleteLesson,
  onCompleteWarmup,
  onSelectNextLesson,
  onBack,
}) {
  const session = useMemo(() => {
    if (mode === 'checkpoint') return generateCheckpointSession(lessonId || 'mb-cp-1')
    if (mode === 'warmup') return generateWarmupSession(profile)
    return generateLessonSession(lessonId)
  }, [mode, lessonId, profile?.id])

  const lessonMeta = useMemo(() => {
    if (mode === 'checkpoint') {
      return ALL_CHECKPOINTS.find((c) => c.id === lessonId) || ALL_CHECKPOINTS[0]
    }
    if (mode === 'warmup') {
      return {
        id: 'mb-warmup',
        title: 'Daily Brain Spark',
        subtitle: '3 Spiral Review Questions',
        icon: '⚡',
      }
    }
    return ALL_LESSONS.find((l) => l.id === lessonId) || ALL_UNIT_LESSONS[0]
  }, [mode, lessonId])

  const [phase, setPhase] = useState(session.discoverStep ? 'discover' : 'questions')
  const [discoverDone, setDiscoverDone] = useState(false)
  const [qIdx, setQIdx] = useState(0)
  const [hadMissOnCurrent, setHadMissOnCurrent] = useState(false)
  const [firstTryCorrect, setFirstTryCorrect] = useState(0)
  const [missedTags, setMissedTags] = useState([])
  const [showVisualHint, setShowVisualHint] = useState(false)
  const [feedbackBanner, setFeedbackBanner] = useState(null) // { kind: 'good' | 'nudge', text }
  const [revealedBondAnswer, setRevealedBondAnswer] = useState(null)
  const [lockedAdvance, setLockedAdvance] = useState(false)
  const [completionResult, setCompletionResult] = useState(null)
  const timersRef = useRef([])

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  const currentQuestion =
    phase === 'discover' ? session.discoverStep : session.questions[qIdx]

  useEffect(() => {
    return () => {
      clearScheduledTimers()
      stopVoice()
    }
  }, [])

  const speakCurrentPrompt = () => {
    if (!currentQuestion) return
    const textToSpeak = currentQuestion.spokenPrompt || currentQuestion.prompt
    if (phase === 'discover' && lessonMeta?.id) {
      playVoiceClip(`discover-${lessonMeta.id}`, textToSpeak, {
        basePath: '/assets/math/audio',
        rate: 0.88,
      })
    } else {
      speakText(textToSpeak, { rate: 0.88 })
    }
  }

  // Auto-read prompt on step change
  useEffect(() => {
    if (!autoRead || !currentQuestion || completionResult) return
    speakCurrentPrompt()
  }, [autoRead, phase, qIdx, currentQuestion?.id, completionResult, lessonMeta?.id])

  const finishSession = (finalFirstTry, finalMissedTags) => {
    const total = session.questions.length
    if (mode === 'warmup') {
      const practicedTags = session.questions.map((q) => q.skillTag)
      const cleared = practicedTags.filter((t) => !finalMissedTags.includes(t))
      const res = onCompleteWarmup?.(cleared) || { bonusEarned: 2, newlyUnlockedStickers: [] }
      playSfx('fanfare', soundEnabled)
      setCompletionResult({
        stars: 3,
        bonusEarned: res.bonusEarned,
        firstTryCorrect: finalFirstTry,
        total,
        unlockedStickers: res.newlyUnlockedStickers || [],
        nextLesson: null,
      })
      return
    }

    const res = onCompleteLesson?.(
      lessonMeta.id,
      finalFirstTry,
      total,
      finalMissedTags,
      lessonMeta.skillTag || null,
    )
    playSfx('fanfare', soundEnabled)
    let nextLesson = null
    if (mode === 'checkpoint') {
      const nextUnit = ALL_UNITS.find((u) => u.phase === (lessonMeta.phase || 1) + 1)
      nextLesson = nextUnit?.lessons?.[0] || null
    } else {
      const idx = ALL_UNIT_LESSONS.findIndex((l) => l.id === lessonMeta.id)
      const curUnit = ALL_UNITS.find((u) => u.id === lessonMeta.unitId)
      const nextInList =
        idx >= 0 && idx < ALL_UNIT_LESSONS.length - 1 ? ALL_UNIT_LESSONS[idx + 1] : null
      // If finishing the last lesson of a phase, offer that phase's checkpoint!
      const isLastInUnit = curUnit && curUnit.lessons[curUnit.lessons.length - 1]?.id === lessonMeta.id
      const phaseUnits = curUnit ? ALL_UNITS.filter((u) => u.phase === curUnit.phase) : []
      const isLastInPhase = isLastInUnit && phaseUnits[phaseUnits.length - 1]?.id === curUnit?.id
      if (isLastInPhase) {
        nextLesson = ALL_CHECKPOINTS.find((c) => c.phase === curUnit.phase) || nextInList
      } else {
        nextLesson = nextInList
      }
    }

    if (autoRead) {
      playVoiceClip(
        `complete-${lessonMeta.id}-${res?.earnedStars || 3}`,
        `Hooray! You finished ${lessonMeta.title} and earned ${res?.earnedStars || 3} stars!`,
        { basePath: '/assets/math/audio', rate: 0.92 },
      )
    }

    setCompletionResult({
      stars: res?.earnedStars || 1,
      firstTryCorrect: finalFirstTry,
      total,
      unlockedStickers: res?.newlyUnlockedStickers || [],
      nextLesson,
    })
  }

  const handleCorrectAnswer = () => {
    if (lockedAdvance) return
    clearScheduledTimers()
    setLockedAdvance(true)
    playSfx('correct', soundEnabled)
    const nextFirstTry = firstTryCorrect + (hadMissOnCurrent ? 0 : 1)
    if (!hadMissOnCurrent) setFirstTryCorrect(nextFirstTry)

    const isBondQuestion = currentQuestion?.visual?.kind === 'bond-robot'

    const advanceToNext = () => {
      setFeedbackBanner(null)
      setRevealedBondAnswer(null)
      setLockedAdvance(false)
      setHadMissOnCurrent(false)
      setShowVisualHint(false)

      if (qIdx + 1 < session.questions.length) {
        setQIdx((i) => i + 1)
      } else {
        finishSession(nextFirstTry, missedTags)
      }
    }

    if (isBondQuestion) {
      // Fill the ? circle immediately so the child sees the completed bond first
      setFeedbackBanner(null)
      setRevealedBondAnswer(currentQuestion.answer)
      const bannerTimer = window.setTimeout(() => {
        setFeedbackBanner({ kind: 'good', text: 'Awesome thinking! ⭐' })
      }, 450)
      const nextTimer = window.setTimeout(advanceToNext, 1350)
      timersRef.current.push(bannerTimer, nextTimer)
      return
    }

    setFeedbackBanner({ kind: 'good', text: 'Awesome thinking! ⭐' })
    const nextTimer = window.setTimeout(advanceToNext, 750)
    timersRef.current.push(nextTimer)
  }

  const handleAnswerSubmission = (selected) => {
    if (!currentQuestion || lockedAdvance) return
    const isCorrect = String(selected).toLowerCase() === String(currentQuestion.answer).toLowerCase()

    if (isCorrect) {
      handleCorrectAnswer()
      return
    }

    // Gentle coaching: auto-summon visual hint on miss & record skillTag
    playSfx('wrong', soundEnabled)
    setHadMissOnCurrent(true)
    setShowVisualHint(true)
    if (currentQuestion.skillTag && !missedTags.includes(currentQuestion.skillTag)) {
      setMissedTags((prev) => [...prev, currentQuestion.skillTag])
    }
    const coachMsg =
      currentQuestion.hintText || 'Let’s look at the visual helper together and try again!'
    setFeedbackBanner({ kind: 'nudge', text: `💡 ${coachMsg}` })
    if (autoRead) {
      speakText(coachMsg, { rate: 0.9 })
    }
  }

  // ── COMPLETION SCREEN ──────────────────────────────────────────────────
  if (completionResult) {
    const { stars, firstTryCorrect: score, total, unlockedStickers, nextLesson, bonusEarned } =
      completionResult
    const unitForNext = nextLesson
      ? ALL_UNITS.find((u) => u.id === nextLesson.unitId)
      : null

    return (
      <div className="mb-shell mb-scroll">
        <div className="mb-complete-card">
          <div className="mb-complete-stars" aria-label={`${stars} out of 3 stars`}>
            {[1, 2, 3].map((s) => (
              <span key={s} className={`mb-big-star ${s <= stars ? 'lit' : 'dim'}`}>
                {s <= stars ? '⭐' : '☆'}
              </span>
            ))}
          </div>

          <h2 className="mb-complete-title">
            {mode === 'warmup'
              ? `Daily Brain Spark Complete! +${bonusEarned} ⭐`
              : stars === 3
                ? 'Mastered! 3 Stars!'
                : stars === 2
                  ? 'Great Job! 2 Stars!'
                  : 'Good Warm-Up! 1 Star'}
          </h2>

          <p className="mb-complete-sub">
            You got <strong>{score}</strong> out of <strong>{total}</strong> right on the first try!
            {mode !== 'warmup' && stars < 2 && ' Try one more time to earn 2+ stars and unlock the next lesson!'}
          </p>

          {unlockedStickers.length > 0 && (
            <div className="mb-unlocked-stickers">
              <div className="mb-us-title">🎉 New Sticker{unlockedStickers.length > 1 ? 's' : ''} Unlocked!</div>
              <div className="mb-us-row">
                {unlockedStickers.map((st) => (
                  <div key={st.id} className="mb-us-pill">
                    <span>{st.emoji}</span>
                    <span>{st.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mb-complete-actions">
            <button
              type="button"
              className="btn btn-back"
              onClick={() => {
                playSfx('tap', soundEnabled)
                onBack?.()
              }}
            >
              ← Back
            </button>

            {mode !== 'warmup' && stars < 3 && (
              <button
                type="button"
                className="btn btn-purple"
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  setCompletionResult(null)
                  setPhase(session.discoverStep ? 'discover' : 'questions')
                  setDiscoverDone(false)
                  setQIdx(0)
                  setFirstTryCorrect(0)
                  setHadMissOnCurrent(false)
                  setMissedTags([])
                  setRevealedBondAnswer(null)
                  setShowVisualHint(false)
                }}
              >
                ↻ Play Again
              </button>
            )}

            {nextLesson && (stars >= 2 || profile?.freeJump) && onSelectNextLesson && (
              <button
                type="button"
                className="btn btn-green"
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  onSelectNextLesson(nextLesson.id)
                }}
              >
                ▶ Next: {unitForNext ? `U${unitForNext.unitNumber} ` : ''}{nextLesson.title}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const stageLabel =
    phase === 'discover'
      ? '🔍 Discover'
      : currentQuestion?.stage === 'practice'
        ? '🎨 Practice'
        : '⭐ Master'

  const showVisualNow =
    phase === 'discover' ||
    currentQuestion?.stage === 'practice' ||
    Boolean(currentQuestion?.alwaysShowVisual) ||
    currentQuestion?.inputMode === 'fact-family-fill' ||
    (revealedBondAnswer != null && currentQuestion?.visual?.kind === 'bond-robot') ||
    showVisualHint

  return (
    <div className="mb-shell mb-scroll">
      {/* Top Bar */}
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
          ← Back
        </button>

        <div className="mb-runner-meta">
          <span className="mb-stage-badge">{stageLabel}</span>
          <span className="mb-runner-title">{lessonMeta.title}</span>
        </div>

        <button
          type="button"
          className="btn-icon-speaker"
          onClick={speakCurrentPrompt}
          aria-label="Read question aloud"
          title="Read aloud"
        >
          🔊
        </button>
      </div>

      {/* Progress Pips */}
      <div className="mb-progress-pips" aria-label="Lesson progress">
        {session.discoverStep && (
          <span
            className={`mb-pip ${phase === 'discover' ? 'is-current' : 'is-done'}`}
            title="Discover"
          >
            🔍
          </span>
        )}
        {session.questions.map((q, idx) => (
          <span
            key={q.id}
            className={`mb-pip ${
              phase === 'questions' && idx === qIdx
                ? 'is-current'
                : phase === 'questions' && idx < qIdx
                  ? 'is-done'
                  : ''
            }`}
          >
            {idx + 1}
          </span>
        ))}
      </div>

      {/* Big Question Prompt Banner */}
      {currentQuestion && (
        <div className="mb-prompt-banner" role="heading" aria-level={2}>
          <span className="mb-prompt-text">{currentQuestion.prompt}</span>
          <button
            type="button"
            className="btn-icon-speaker mb-prompt-speaker"
            onClick={speakCurrentPrompt}
            aria-label="Read question aloud"
            title="Read question aloud"
          >
            🔊
          </button>
        </div>
      )}

      {/* Study Buddy Coaching */}
      <StudyBuddy
        buddyId={profile?.buddyId || 'owl'}
        message={
          phase === 'discover'
            ? 'Play with the blocks below—you’ve got this!'
            : currentQuestion?.stage === 'practice'
              ? 'Use the helper below and tap your answer!'
              : 'Solve it in your head, or tap 💡 Hint anytime!'
        }
        hintText={currentQuestion?.hintText}
        showHint={showVisualHint}
        onToggleHint={
          phase === 'questions' ? () => setShowVisualHint((v) => !v) : undefined
        }
        compact
      />

      {/* Interactive Stage / Visual Helper */}
      {showVisualNow && currentQuestion && (
        <div className="mb-stage-area">
          {renderVisualWidget(
            currentQuestion,
            soundEnabled,
            discoverDone,
            () => {
              playSfx('star', soundEnabled)
              setDiscoverDone(true)
            },
            handleCorrectAnswer,
            revealedBondAnswer,
          )}
        </div>
      )}

      {/* Master Stage subtle prompt to summon visual if hidden */}
      {!showVisualNow && phase === 'questions' && (
        <div className="mb-mental-badge">
          🧠 Mental Math Mode! Need to see it? Tap <strong>💡 Hint</strong> above anytime.
        </div>
      )}

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div className={`mb-feedback-banner is-${feedbackBanner.kind}`}>
          {feedbackBanner.text}
        </div>
      )}

      {/* Answer Controls */}
      {phase === 'discover' ? (
        <div className="mb-discover-cta-row">
          {currentQuestion?.inputMode === 'choice' ? (
            <div className="mb-choice-grid">
              {currentQuestion.choices.map((ch) => (
                <button
                  key={String(ch)}
                  type="button"
                  className="btn mb-choice-btn"
                  onClick={() => {
                    if (ch === currentQuestion.answer) {
                      playSfx('star', soundEnabled)
                      setDiscoverDone(true)
                    } else {
                      playSfx('wrong', soundEnabled)
                      speakText(currentQuestion.hintText, { rate: 0.9 })
                    }
                  }}
                >
                  {ch}
                </button>
              ))}
            </div>
          ) : null}

          {discoverDone && (
            <button
              type="button"
              className="btn btn-green mb-advance-btn"
              onClick={() => {
                playSfx('tap', soundEnabled)
                setPhase('questions')
              }}
            >
              Awesome! Let’s Practice ▶
            </button>
          )}
        </div>
      ) : currentQuestion?.inputMode === 'choice' ? (
        <div className="mb-choice-grid">
          {currentQuestion.choices.map((ch) => (
            <button
              key={String(ch)}
              type="button"
              disabled={lockedAdvance}
              className="btn mb-choice-btn"
              onClick={() => handleAnswerSubmission(ch)}
            >
              {ch}
            </button>
          ))}
        </div>
      ) : currentQuestion?.inputMode === 'numpad' ? (
        <div className="mb-numpad-wrap">
          <NumberPad
            questionKey={currentQuestion.id}
            soundEnabled={soundEnabled}
            disabled={lockedAdvance}
            onSubmit={handleAnswerSubmission}
          />
        </div>
      ) : null}
    </div>
  )
}

export default LessonRunner
