import { useEffect, useState } from 'react'
import { MANGA_AUDIO_BASE, MANGA_BOOK_META } from '../../utils/mangaMathData'
import { playMusicalNote, playSfx, playVoiceClip } from '../../utils/soundManager'
import CupcakeSprite from './CupcakeSprite'

const COUNT_NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5]

function MangaChallengeBoard({
  chapter,
  page,
  autoRead = true,
  soundEnabled = true,
  onCompleteChapter,
  onNextChapter,
  onBackToCover,
  hasNextChapter,
}) {
  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const [wrongChoices, setWrongChoices] = useState([])
  const [solved, setSolved] = useState(false)
  const [firstTryCount, setFirstTryCount] = useState(0)
  const [hadMissOnCurrent, setHadMissOnCurrent] = useState(false)
  const [countedMap, setCountedMap] = useState({})
  const [showVictory, setShowVictory] = useState(false)
  const [earnedStars, setEarnedStars] = useState(3)

  const puzzles = page.puzzles || []
  const puzzle = puzzles[puzzleIdx]
  const liliane = MANGA_BOOK_META.cast.liliane
  const mochi = MANGA_BOOK_META.cast.mochi

  useEffect(() => {
    if (!puzzle || showVictory || !autoRead) return
    const timer = window.setTimeout(() => {
      playVoiceClip(`puzzle-${puzzle.id}-prompt`, puzzle.storyPrompt, {
        basePath: MANGA_AUDIO_BASE,
        ...liliane.voice,
      })
    }, 220)
    return () => window.clearTimeout(timer)
  }, [puzzleIdx, showVictory, autoRead])

  if (!puzzle && !showVictory) return null

  const handleCupcakeTap = (key, spokenNumber) => {
    playMusicalNote(
      COUNT_NOTES[(spokenNumber - 1) % COUNT_NOTES.length],
      { duration: 0.24 },
      soundEnabled,
    )
    playVoiceClip(`count-${spokenNumber}`, String(spokenNumber), {
      basePath: MANGA_AUDIO_BASE,
      rate: 0.96,
      pitch: 1.2,
    })
    setCountedMap((prev) => ({ ...prev, [key]: spokenNumber }))
  }

  const handlePickChoice = (choice) => {
    if (solved) return
    if (choice === puzzle.answer) {
      setSolved(true)
      const nextFirstTry = hadMissOnCurrent ? firstTryCount : firstTryCount + 1
      setFirstTryCount(nextFirstTry)
      playSfx('correct', soundEnabled)
      playVoiceClip(`puzzle-${puzzle.id}-success`, puzzle.successLine, {
        basePath: MANGA_AUDIO_BASE,
        ...liliane.voice,
      })
    } else {
      setHadMissOnCurrent(true)
      setWrongChoices((prev) => (prev.includes(choice) ? prev : [...prev, choice]))
      playSfx('wrong', soundEnabled)
      playVoiceClip(`puzzle-${puzzle.id}-hint`, puzzle.hint, {
        basePath: MANGA_AUDIO_BASE,
        ...mochi.voice,
      })
    }
  }

  const handleAdvance = () => {
    playSfx('tap', soundEnabled)
    if (puzzleIdx < puzzles.length - 1) {
      setPuzzleIdx((idx) => idx + 1)
      setWrongChoices([])
      setSolved(false)
      setHadMissOnCurrent(false)
      setCountedMap({})
    } else {
      // Calculate joyful 5-year-old-friendly stars (always at least 2 stars for finishing, 3 for sharp solving!)
      const stars =
        firstTryCount >= puzzles.length
          ? 3
          : firstTryCount >= Math.ceil(puzzles.length / 2)
            ? 3
            : 2
      setEarnedStars(stars)
      setShowVictory(true)
      playSfx('fanfare', soundEnabled)
      playVoiceClip(`victory-${chapter.id}`, chapter.victoryLine, {
        basePath: MANGA_AUDIO_BASE,
        ...mochi.voice,
      })
      onCompleteChapter?.(chapter.id, stars)
    }
  }

  if (showVictory) {
    const isGrandFinale = chapter.number === 4
    return (
      <section className="manga-victory-card" aria-live="polite">
        <div className="manga-victory-sfx">
          {isGrandFinale ? '👑 MASTER CHEF!! 👑' : '✨ CHAPTER CLEAR! ✨'}
        </div>

        {isGrandFinale && (
          <div className="manga-victory-hero-art">
            <img
              src="/assets/nano/manga-ch4-p3.jpg"
              alt="Liliane wears a golden Master Chef crown celebrating with Professor Mochi and all her animal friends."
            />
          </div>
        )}

        <div className="manga-victory-stars" aria-label={`Earned ${earnedStars} out of 3 stars`}>
          {[1, 2, 3].map((s) => (
            <span key={s} className={`victory-star ${s <= earnedStars ? 'is-lit' : ''}`}>
              ⭐
            </span>
          ))}
        </div>

        <h2 className="manga-victory-title">{chapter.victoryLine}</h2>
        <p className="manga-victory-sub">
          You finished Chapter {chapter.number}: {chapter.title} and earned {earnedStars} golden stars!
        </p>

        <div className="manga-victory-actions">
          {hasNextChapter ? (
            <button
              type="button"
              className="manga-action-btn is-primary is-large"
              onClick={() => {
                playSfx('portal', soundEnabled)
                onNextChapter?.()
              }}
            >
              📖 Next Chapter &rarr;
            </button>
          ) : (
            <button
              type="button"
              className="manga-action-btn is-primary is-large"
              onClick={() => {
                playSfx('star', soundEnabled)
                onBackToCover?.()
              }}
            >
              👑 Back to Book Cover
            </button>
          )}
          <button
            type="button"
            className="manga-action-btn is-secondary"
            onClick={() => {
              playSfx('tap', soundEnabled)
              setPuzzleIdx(0)
              setWrongChoices([])
              setSolved(false)
              setFirstTryCount(0)
              setHadMissOnCurrent(false)
              setCountedMap({})
              setShowVictory(false)
            }}
          >
            🔁 Play Puzzles Again
          </button>
        </div>
      </section>
    )
  }

  // ── VISUAL CUPCAKE STAGE FOR CURRENT PUZZLE ────────────────────────────
  const renderVisualStage = () => {
    // 1. Bonus teen puzzle (10 + b up to 15)
    if (puzzle.isBonus && puzzle.operation === 'add' && puzzle.a === 10) {
      return (
        <div className="challenge-ten-plus-wrap">
          <button
            type="button"
            className="sensei-mini-ten-box"
            onClick={() => {
              playSfx('star', soundEnabled)
              playVoiceClip('count-10', 'Ten!', {
                basePath: MANGA_AUDIO_BASE,
                rate: 0.9,
                pitch: 1.15,
              })
            }}
            aria-label="Full 10-tray with 10 golden cupcakes. Tap to hear Ten."
          >
            <div className="mini-ten-grid">
              {Array.from({ length: 10 }, (_, i) => (
                <CupcakeSprite key={i} flavor={puzzle.flavorA} size="xs" isInteractive={false} />
              ))}
            </div>
            <span className="mini-ten-label">FULL TRAY = 10</span>
          </button>

          <div className="sensei-big-op" aria-hidden="true">+</div>

          <div className="challenge-group-plate">
            <span className="challenge-plate-tag">Tap to count: 11, 12...</span>
            <div className="sensei-cupcake-row">
              {Array.from({ length: puzzle.b }, (_, i) => {
                const spoken = 10 + i + 1
                const key = `bonus-${i}`
                return (
                  <CupcakeSprite
                    key={key}
                    flavor={puzzle.flavorB}
                    size="lg"
                    countedNumber={countedMap[key] ?? null}
                    onClick={() => handleCupcakeTap(key, spoken)}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )
    }

    // 2. Small addition (total <= 5) — two side-by-side plates
    if (puzzle.operation === 'add' && puzzle.answer <= 5) {
      return (
        <div className="sensei-plates-stage">
          <div className="challenge-group-plate">
            <div className="sensei-cupcake-row">
              {Array.from({ length: puzzle.a }, (_, i) => {
                const key = `a-${i}`
                return (
                  <CupcakeSprite
                    key={key}
                    flavor={puzzle.flavorA}
                    size="lg"
                    countedNumber={countedMap[key] ?? null}
                    onClick={() => handleCupcakeTap(key, i + 1)}
                  />
                )
              })}
            </div>
          </div>
          <div className="sensei-big-op" aria-hidden="true">+</div>
          <div className="challenge-group-plate">
            <div className="sensei-cupcake-row">
              {Array.from({ length: puzzle.b }, (_, i) => {
                const key = `b-${i}`
                return (
                  <CupcakeSprite
                    key={key}
                    flavor={puzzle.flavorB}
                    size="lg"
                    countedNumber={countedMap[key] ?? null}
                    onClick={() => handleCupcakeTap(key, puzzle.a + i + 1)}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )
    }

    // 3. Addition within 10 — Golden 10-Tray!
    if (puzzle.operation === 'add') {
      return (
        <div className="sensei-ten-tray-wrap">
          <div className="sensei-tray-header">
            <span>✨ Tap cupcakes to count aloud!</span>
            <span className="sensei-tray-count-pill">
              {puzzle.a} + {puzzle.b}
            </span>
          </div>
          <div className={`manga-ten-frame ${puzzle.answer === 10 ? 'is-full-ten' : ''}`}>
            {Array.from({ length: 10 }, (_, idx) => {
              const inA = idx < puzzle.a
              const inB = idx >= puzzle.a && idx < puzzle.a + puzzle.b
              const key = `ten-${idx}`
              return (
                <div key={idx} className={`manga-ten-slot ${inA || inB ? 'is-filled' : ''}`}>
                  {(inA || inB) && (
                    <CupcakeSprite
                      flavor={inA ? puzzle.flavorA : puzzle.flavorB}
                      size="sm"
                      countedNumber={countedMap[key] ?? null}
                      onClick={() => handleCupcakeTap(key, idx + 1)}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )
    }

    // 4. Subtraction within 10 — Bakery Shelf / 10-Tray with packed gift-box ghosts!
    const remaining = puzzle.a - puzzle.b
    const useTenGrid = puzzle.a > 5
    return (
      <div className="sensei-ten-tray-wrap">
        <div className="sensei-tray-header">
          <span>🎁 {puzzle.b} packed away — tap bright cupcakes left!</span>
          <span className="sensei-tray-count-pill">
            Start: {puzzle.a} &bull; Take: {puzzle.b}
          </span>
        </div>
        <div className={useTenGrid ? 'manga-ten-frame' : 'sensei-cupcake-row is-centered-shelf'}>
          {Array.from({ length: useTenGrid ? 10 : puzzle.a }, (_, idx) => {
            const exists = idx < puzzle.a
            const isPacked = idx >= remaining && idx < puzzle.a
            const key = `sub-${idx}`
            const content = exists ? (
              <CupcakeSprite
                flavor={puzzle.flavorA}
                size={useTenGrid ? 'sm' : 'lg'}
                isPacked={isPacked}
                countedNumber={!isPacked ? countedMap[key] ?? null : null}
                onClick={() => {
                  if (isPacked) {
                    playSfx('tap', soundEnabled)
                    playVoiceClip(
                      'challenge-packed-nudge',
                      'That cupcake was packed away in the gift box!',
                      {
                        basePath: MANGA_AUDIO_BASE,
                        ...mochi.voice,
                      },
                    )
                  } else {
                    handleCupcakeTap(key, idx + 1)
                  }
                }}
              />
            ) : null

            if (useTenGrid) {
              return (
                <div key={idx} className={`manga-ten-slot ${exists && !isPacked ? 'is-filled' : ''}`}>
                  {content}
                </div>
              )
            }
            return <span key={idx}>{content}</span>
          })}
        </div>
      </div>
    )
  }

  return (
    <section
      className={`manga-challenge-page ${puzzle.isBonus ? 'is-bonus-puzzle' : ''}`}
      aria-label={page.pageTitle}
    >
      <div className="challenge-top-bar">
        <span className="challenge-order-pill">
          {puzzle.isBonus ? '🌟 GOLDEN BONUS ORDER!' : `🧁 Order ${puzzleIdx + 1} of ${puzzles.length}`}
        </span>
        <div className="challenge-dots" aria-hidden="true">
          {puzzles.map((p, i) => (
            <span
              key={p.id}
              className={`challenge-dot ${
                i < puzzleIdx ? 'is-done' : i === puzzleIdx ? 'is-current' : ''
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          className="manga-speak-pill"
          onClick={() =>
            playVoiceClip(`puzzle-${puzzle.id}-prompt`, puzzle.storyPrompt, {
              basePath: MANGA_AUDIO_BASE,
              ...liliane.voice,
            })
          }
          aria-label="Read order aloud"
        >
          🔊 Read Order
        </button>
      </div>

      {/* Story Bubble Prompt */}
      <div className="challenge-story-bubble">
        <img src={liliane.avatar} alt="Liliane" className="challenge-speaker-avatar" />
        <p className="challenge-story-text">{puzzle.storyPrompt}</p>
      </div>

      {/* Visual Interactive Cupcakes */}
      {renderVisualStage()}

      {/* Equation Display */}
      <div className="sensei-equation-banner" aria-live="polite">
        <span className="eq-num is-a">{puzzle.a}</span>
        <span className={`eq-op ${puzzle.operation === 'sub' ? 'is-minus' : ''}`}>
          {puzzle.operation === 'add' ? '+' : '−'}
        </span>
        <span className="eq-num is-b">{puzzle.b}</span>
        <span className="eq-op">=</span>
        <span className={`eq-result ${solved ? 'is-solved' : ''}`}>
          {solved ? puzzle.answer : '?'}
        </span>
      </div>

      {/* Answer Choices */}
      <div className="challenge-choices-grid" role="group" aria-label="Pick the answer">
        {puzzle.choices.map((num) => {
          const isWrong = wrongChoices.includes(num)
          const isCorrectPicked = solved && num === puzzle.answer
          return (
            <button
              key={num}
              type="button"
              className={`challenge-choice-btn ${isCorrectPicked ? 'is-correct' : ''} ${
                isWrong ? 'is-wrong' : ''
              }`}
              disabled={solved || isWrong}
              onClick={() => handlePickChoice(num)}
            >
              <span className="choice-number">{num}</span>
            </button>
          )
        })}
      </div>

      {/* Professor Mochi Hint or Victory Feedback */}
      {!solved && wrongChoices.length > 0 && (
        <div className="challenge-feedback-bar is-hint" role="status" aria-live="polite">
          <img src={mochi.avatar} alt="Professor Mochi" className="challenge-feedback-avatar" />
          <p>
            <strong>Professor Mochi:</strong> {puzzle.hint}
          </p>
        </div>
      )}

      {solved && (
        <div className="challenge-feedback-bar is-success" role="status" aria-live="polite">
          <img src={liliane.avatar} alt="Liliane" className="challenge-feedback-avatar" />
          <div className="challenge-success-copy">
            <strong>✨ {puzzle.successLine}</strong>
          </div>
          <button
            type="button"
            className="manga-action-btn is-primary"
            onClick={handleAdvance}
          >
            {puzzleIdx < puzzles.length - 1 ? 'Next Order ▶' : 'Claim Stars! ⭐'}
          </button>
        </div>
      )}
    </section>
  )
}

export default MangaChallengeBoard
