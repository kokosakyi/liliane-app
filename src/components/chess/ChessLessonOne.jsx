import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getAttackingSources,
  getLegalMoves,
  isLightSquare,
} from '../../utils/chessEngine'
import {
  BOARD_THEMES,
  LESSON_1_CHAPTERS,
  PIECE_META,
} from '../../utils/chessLessons'
import { playSfx, playVoiceClip, stopVoice } from '../../utils/soundManager'
import ChessBoard from './ChessBoard'
import ChessPiece from './ChessPiece'

function cloneBoard(board) {
  const copy = {}
  for (const [sq, p] of Object.entries(board || {})) {
    copy[sq] = { ...p }
  }
  return copy
}

function findPrimaryWhitePieceSquare(board, preferredType) {
  const entries = Object.entries(board || {}).filter(([, p]) => p.color === 'w')
  if (preferredType) {
    const match = entries.find(([, p]) => p.type === preferredType)
    if (match) return match[0]
  }
  const nonPawn = entries.find(([, p]) => p.type !== 'pawn')
  return (nonPawn || entries[0])?.[0] || null
}

function ChessLessonOne({
  initialChapterId = 'rook',
  completedChapters = {},
  boardTheme = 'chess-for-kids',
  pieceStyle = 'storybook',
  autoRead = true,
  soundEnabled = true,
  onChangeBoardTheme,
  onChangePieceStyle,
  onToggleAutoRead,
  onCompleteChapter,
  onBack,
}) {
  const initialIdx = Math.max(
    0,
    LESSON_1_CHAPTERS.findIndex((c) => c.id === initialChapterId),
  )

  const [chapterIdx, setChapterIdx] = useState(initialIdx)
  const [stage, setStage] = useState('story') // 'story' | 'move' | 'capture' | 'quiz' | 'chapter-complete'
  const [puzzleIdx, setPuzzleIdx] = useState(0)

  const [board, setBoard] = useState({})
  const [goalsRemaining, setGoalsRemaining] = useState([])
  const [capturesRemaining, setCapturesRemaining] = useState([])
  const [selectedSquare, setSelectedSquare] = useState(null)
  const [watchZoneSquares, setWatchZoneSquares] = useState([])
  const [lastBurstSquare, setLastBurstSquare] = useState(null)

  const [feedback, setFeedback] = useState({
    type: 'neutral', // 'neutral' | 'success' | 'nudge'
    text: '',
  })
  const [peekHintActive, setPeekHintActive] = useState(false)
  const [puzzleMistakes, setPuzzleMistakes] = useState(0)
  const [chapterFirstTryCount, setChapterFirstTryCount] = useState(0)
  const [chapterTotalPuzzles, setChapterTotalPuzzles] = useState(4)
  const [earnedResult, setEarnedResult] = useState(null)
  const [demoStep, setDemoStep] = useState(0)

  const advanceTimerRef = useRef(null)
  const burstTimerRef = useRef(null)
  const hadMistakeThisPuzzleRef = useRef(false)

  const chapter = LESSON_1_CHAPTERS[chapterIdx] || LESSON_1_CHAPTERS[0]
  const isGrandMix = Boolean(chapter.isGrandMix)

  const activePuzzle = useMemo(() => {
    if (stage === 'move') return chapter.movePuzzles?.[puzzleIdx] || null
    if (stage === 'capture') return chapter.capturePuzzles?.[puzzleIdx] || null
    if (stage === 'quiz') return chapter.puzzles?.[puzzleIdx] || null
    return null
  }, [chapter, stage, puzzleIdx])

  const clearPendingTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    if (burstTimerRef.current) {
      clearTimeout(burstTimerRef.current)
      burstTimerRef.current = null
    }
  }, [])

  const stopSpeech = useCallback(() => {
    stopVoice()
  }, [])

  useEffect(() => {
    return () => {
      clearPendingTimers()
      stopSpeech()
    }
  }, [clearPendingTimers, stopSpeech])

  // Load board state when entering story or a puzzle
  const loadPuzzleState = useCallback(
    (puzzle, chap) => {
      clearPendingTimers()
      hadMistakeThisPuzzleRef.current = false
      setPuzzleMistakes(0)
      setPeekHintActive(false)
      setWatchZoneSquares([])
      setLastBurstSquare(null)

      if (!puzzle) return
      const freshBoard = cloneBoard(puzzle.board)
      setBoard(freshBoard)
      setGoalsRemaining([...(puzzle.goals || [])])
      setCapturesRemaining([...(puzzle.captureTargets || [])])
      const autoSelected = findPrimaryWhitePieceSquare(
        freshBoard,
        chap.isGrandMix ? null : chap.pieceType,
      )
      setSelectedSquare(autoSelected)
      setFeedback({ type: 'neutral', text: puzzle.prompt })

      if (autoRead && soundEnabled) {
        playVoiceClip(
          `puzzle-${puzzle.id}-prompt`,
          `${puzzle.prompt} ${puzzle.speechHint || ''}`,
        )
      }
    },
    [autoRead, clearPendingTimers, soundEnabled],
  )

  useEffect(() => {
    if (stage === 'story') {
      clearPendingTimers()
      setBoard(cloneBoard(chapter.demoBoard || {}))
      setGoalsRemaining([])
      setCapturesRemaining([])
      setSelectedSquare(chapter.demoFocusSquare || null)
      setWatchZoneSquares([])
      setFeedback({ type: 'neutral', text: chapter.story })
      setDemoStep(0)

      if (autoRead && soundEnabled) {
        playVoiceClip(
          `story-${chapter.id}`,
          `${chapter.title}, ${chapter.nickname}. ${chapter.story} Remember: ${chapter.rememberTip}`,
        )
      }
    } else if (stage === 'move' || stage === 'capture' || stage === 'quiz') {
      loadPuzzleState(activePuzzle, chapter)
    }
  }, [stage, chapter, puzzleIdx, activePuzzle, autoRead, soundEnabled, clearPendingTimers, loadPuzzleState])

  // Demo animation cycle on Story screen
  const demoLegalInfo = useMemo(() => {
    if (stage !== 'story' || !chapter.demoFocusSquare) {
      return { moves: [], captures: [] }
    }
    return getLegalMoves(chapter.demoBoard || {}, chapter.demoFocusSquare)
  }, [stage, chapter])

  useEffect(() => {
    if (stage !== 'story') return undefined
    const allTargets = [...demoLegalInfo.moves, ...demoLegalInfo.captures]
    if (allTargets.length === 0) return undefined

    const id = setInterval(() => {
      setDemoStep((prev) => prev + 1)
    }, 850)
    return () => clearInterval(id)
  }, [stage, demoLegalInfo])

  const demoHighlights = useMemo(() => {
    if (stage !== 'story') return []
    const allTargets = [...demoLegalInfo.moves, ...demoLegalInfo.captures]
    if (allTargets.length === 0) return []
    // Pulse all legal squares or sweep through one highlight
    const activeSq = allTargets[demoStep % allTargets.length]
    return [...allTargets, activeSq]
  }, [stage, demoLegalInfo, demoStep])

  const legalInfo = useMemo(() => {
    if (!selectedSquare || !board[selectedSquare]) {
      return { moves: [], captures: [], unsafeKingMoves: [] }
    }
    return getLegalMoves(board, selectedSquare)
  }, [board, selectedSquare])

  const showHints = useMemo(() => {
    if (stage === 'story') return true
    if (!activePuzzle) return true
    return activePuzzle.trainingWheels || peekHintActive
  }, [stage, activePuzzle, peekHintActive])

  const finishChapter = useCallback(
    (finalFirstTryCount, totalPuzzles) => {
      let stars = 1
      if (finalFirstTryCount >= totalPuzzles) stars = 3
      else if (finalFirstTryCount >= Math.ceil(totalPuzzles * 0.65)) stars = 2

      const result = onCompleteChapter?.(chapter.id, stars) || {}
      setEarnedResult({
        stars,
        firstTry: finalFirstTryCount,
        total: totalPuzzles,
        newlyUnlockedStickers: result.newlyUnlockedStickers || [],
      })
      setStage('chapter-complete')
      playSfx('fanfare', soundEnabled)

      if (autoRead && soundEnabled) {
        playVoiceClip(
          `complete-${chapter.id}-${stars}`,
          `Hooray! You finished ${chapter.title} and earned ${stars} ${stars === 1 ? 'star' : 'stars'}!`,
        )
      }
    },
    [autoRead, chapter.id, chapter.title, onCompleteChapter, soundEnabled],
  )

  const goToNextStepAfterPuzzle = useCallback(
    (nextFirstTryCount) => {
      if (isGrandMix) {
        const total = chapter.puzzles.length
        if (puzzleIdx + 1 < total) {
          setPuzzleIdx((i) => i + 1)
        } else {
          finishChapter(nextFirstTryCount, total)
        }
        return
      }

      if (stage === 'move') {
        if (puzzleIdx + 1 < chapter.movePuzzles.length) {
          setPuzzleIdx((i) => i + 1)
        } else {
          setStage('capture')
          setPuzzleIdx(0)
        }
      } else if (stage === 'capture') {
        if (puzzleIdx + 1 < chapter.capturePuzzles.length) {
          setPuzzleIdx((i) => i + 1)
        } else {
          const total = chapter.movePuzzles.length + chapter.capturePuzzles.length
          finishChapter(nextFirstTryCount, total)
        }
      }
    },
    [chapter, finishChapter, isGrandMix, puzzleIdx, stage],
  )

  const handleAttemptMove = useCallback(
    (fromSquare, toSquare) => {
      if (!activePuzzle || stage === 'story' || stage === 'chapter-complete') return
      const movingPiece = board[fromSquare]
      if (!movingPiece || movingPiece.color !== 'w') return

      const { moves, captures, unsafeKingMoves } = getLegalMoves(board, fromSquare)
      const isLegalMove = moves.includes(toSquare)
      const isLegalCapture = captures.includes(toSquare)

      if (!isLegalMove && !isLegalCapture) {
        // Check if King tried stepping into a guarded Watch Zone
        const unsafeMatch = unsafeKingMoves.find((u) => u.square === toSquare)
        hadMistakeThisPuzzleRef.current = true
        setPuzzleMistakes((m) => m + 1)
        playSfx('wrong', soundEnabled)

        if (unsafeMatch) {
          setWatchZoneSquares([toSquare, ...unsafeMatch.attackers])
          const msg =
            'Watch out! That square is inside a Starlight Watch Zone! King Nibbles must step somewhere safe.'
          setFeedback({ type: 'nudge', text: msg })
          if (autoRead && soundEnabled) playVoiceClip('nudge-watch-zone', msg)
          return
        }

        const msg = activePuzzle.invalidHint || 'Not quite! Check how this piece moves.'
        setFeedback({ type: 'nudge', text: msg })
        if (autoRead && soundEnabled) {
          playVoiceClip(`puzzle-${activePuzzle.id}-invalid`, msg)
        }
        return
      }

      // Valid chess move!
      setWatchZoneSquares([])
      const nextBoard = cloneBoard(board)
      delete nextBoard[fromSquare]
      nextBoard[toSquare] = { ...movingPiece, hasMoved: true }

      const capturedTarget = isLegalCapture && capturesRemaining.includes(toSquare)
      const collectedGoal = goalsRemaining.includes(toSquare)

      const nextGoals = goalsRemaining.filter((g) => g !== toSquare)
      const nextCaptures = capturesRemaining.filter((c) => c !== toSquare)

      // Check if puzzle had specific capture targets and user captured a wrong decoy (not applicable when all legal captures are valid, except multi-pawn boards)
      if (isLegalCapture && capturesRemaining.length > 0 && !capturedTarget) {
        // Still allow legal board move, or nudge if puzzle requires specific target
      }

      setBoard(nextBoard)
      setSelectedSquare(toSquare)
      setGoalsRemaining(nextGoals)
      setCapturesRemaining(nextCaptures)

      if (capturedTarget || collectedGoal) {
        setLastBurstSquare(toSquare)
        if (burstTimerRef.current) clearTimeout(burstTimerRef.current)
        burstTimerRef.current = setTimeout(() => setLastBurstSquare(null), 650)
      }

      const isMovePuzzleDone =
        (activePuzzle.goals?.length || 0) > 0 && nextGoals.length === 0
      const isCapturePuzzleDone =
        (activePuzzle.captureTargets?.length || 0) > 0 && nextCaptures.length === 0

      if (isMovePuzzleDone || isCapturePuzzleDone) {
        playSfx('correct', soundEnabled)
        const gainedFirstTry = !hadMistakeThisPuzzleRef.current ? 1 : 0
        const nextFirstTry = chapterFirstTryCount + gainedFirstTry
        setChapterFirstTryCount(nextFirstTry)

        let praise = 'Awesome move!'
        let praiseClip = 'praise-star'
        if (movingPiece.type === 'knight') {
          const fromColor = isLightSquare(fromSquare) ? 'Light' : 'Dark'
          const toColor = isLightSquare(toSquare) ? 'Light' : 'Dark'
          praise = `Boing! Sir Bouncy hopped ${fromColor} → ${toColor}!`
          praiseClip = 'praise-knight'
        } else if (capturedTarget) {
          praise = 'Boop! Sleepy Starlight piece tagged!'
          praiseClip = 'praise-boop'
        } else if (activePuzzle.goalType === 'flag') {
          praise = 'Hooray! King Nibbles reached the Golden Flag safely!'
          praiseClip = 'praise-flag'
        } else {
          praise = 'Sparkly! Star collected!'
          praiseClip = 'praise-star'
        }

        setFeedback({ type: 'success', text: praise })
        if (autoRead && soundEnabled) playVoiceClip(praiseClip, praise)

        advanceTimerRef.current = setTimeout(() => {
          goToNextStepAfterPuzzle(nextFirstTry)
        }, 1050)
      } else {
        playSfx('tap', soundEnabled)
        const remainingCount = nextGoals.length || nextCaptures.length
        const progressMsg =
          remainingCount > 0
            ? `Nice step! ${remainingCount} more to go!`
            : 'Great step! Keep going!'
        setFeedback({ type: 'success', text: progressMsg })
      }
    },
    [
      activePuzzle,
      autoRead,
      board,
      capturesRemaining,
      chapterFirstTryCount,
      goalsRemaining,
      goToNextStepAfterPuzzle,
      soundEnabled,
      stage,
    ],
  )

  const handleInvalidAttempt = useCallback(
    (fromSquare, toSquare) => {
      if (!activePuzzle) return
      const movingPiece = board[fromSquare]
      hadMistakeThisPuzzleRef.current = true
      setPuzzleMistakes((m) => m + 1)
      playSfx('wrong', soundEnabled)

      if (movingPiece?.type === 'king') {
        const attackers = getAttackingSources(board, toSquare, 'b')
        if (attackers.length > 0) {
          setWatchZoneSquares([toSquare, ...attackers])
          const msg =
            'Careful! A Starlight piece watches that square! King Nibbles must step somewhere safe.'
          setFeedback({ type: 'nudge', text: msg })
          if (autoRead && soundEnabled) playVoiceClip('nudge-watch-zone', msg)
          return
        }
      }

      const msg = activePuzzle.invalidHint || 'Oops! Check how this chess friend moves.'
      setFeedback({ type: 'nudge', text: msg })
      if (autoRead && soundEnabled) {
        playVoiceClip(`puzzle-${activePuzzle.id}-invalid`, msg)
      }
    },
    [activePuzzle, autoRead, board, soundEnabled],
  )

  const handleSelectChapter = (idx) => {
    stopSpeech()
    clearPendingTimers()
    playSfx('tap', soundEnabled)
    const target = LESSON_1_CHAPTERS[idx]
    setChapterIdx(idx)
    setStage('story')
    setPuzzleIdx(0)
    setChapterFirstTryCount(0)
    setChapterTotalPuzzles(
      target.isGrandMix
        ? target.puzzles.length
        : target.movePuzzles.length + target.capturePuzzles.length,
    )
    setEarnedResult(null)
  }

  const handleStartPracticeFromStory = () => {
    stopSpeech()
    playSfx('tap', soundEnabled)
    setChapterFirstTryCount(0)
    setChapterTotalPuzzles(
      isGrandMix
        ? chapter.puzzles.length
        : chapter.movePuzzles.length + chapter.capturePuzzles.length,
    )
    setPuzzleIdx(0)
    setStage(isGrandMix ? 'quiz' : 'move')
  }

  const stageLabel = useMemo(() => {
    if (stage === 'story') return '1. Meet the Piece'
    if (stage === 'move')
      return `2. Move Practice (${puzzleIdx + 1}/${chapter.movePuzzles.length})`
    if (stage === 'capture')
      return `3. Capture Boop (${puzzleIdx + 1}/${chapter.capturePuzzles.length})`
    if (stage === 'quiz')
      return `Grand Mix (${puzzleIdx + 1}/${chapter.puzzles.length})`
    return 'Chapter Complete!'
  }, [chapter, puzzleIdx, stage])

  const pieceMeta = PIECE_META[chapter.pieceType] || PIECE_META.rook

  return (
    <div className="chess-lesson-view">
      {/* Top Toolbar */}
      <div className="chess-lesson-topbar">
        <button
          type="button"
          className="btn btn-back btn-small"
          onClick={() => {
            stopSpeech()
            clearPendingTimers()
            playSfx('tap', soundEnabled)
            onBack()
          }}
        >
          ← Academy
        </button>

        {/* 7-Chapter Progress Pills */}
        <div className="chess-chapter-pills" role="tablist" aria-label="Lesson 1 Chapters">
          {LESSON_1_CHAPTERS.map((chap, idx) => {
            const stars = completedChapters?.[chap.id] || 0
            const isActive = idx === chapterIdx
            return (
              <button
                key={chap.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`chess-chap-pill ${isActive ? 'active' : ''} ${
                  stars > 0 ? 'done' : ''
                }`}
                onClick={() => handleSelectChapter(idx)}
                title={`${chap.title} — ${chap.nickname}`}
              >
                <span className="cc-icon">{chap.icon}</span>
                <span className="cc-name">{chap.title}</span>
                {stars > 0 && <span className="cc-star">⭐{stars}</span>}
              </button>
            )
          })}
        </div>

        {/* Visual & Audio Quick Controls */}
        <div className="chess-quick-controls">
          <button
            type="button"
            className="chess-pill-toggle"
            onClick={() => {
              playSfx('tap', soundEnabled)
              onChangePieceStyle?.(pieceStyle === 'storybook' ? 'classic' : 'storybook')
            }}
            title="Switch between Storybook 3D pieces and Classic Chess pieces"
          >
            {pieceStyle === 'storybook' ? '🧸 3D' : '♟️ Classic'}
          </button>

          <div className="chess-theme-dots" title="Switch Board Theme">
            {BOARD_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`chess-theme-swatch ${boardTheme === t.id ? 'active' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${t.swatchA} 50%, ${t.swatchB} 50%)`,
                }}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  onChangeBoardTheme?.(t.id)
                }}
                aria-label={`${t.name} board theme`}
                title={t.name}
              />
            ))}
          </div>

          <button
            type="button"
            className="chess-pill-toggle"
            onClick={() => {
              if (autoRead) stopSpeech()
              onToggleAutoRead?.(!autoRead)
            }}
            title={autoRead ? 'Voice Narration: ON' : 'Voice Narration: OFF'}
            aria-label="Toggle voice narration"
          >
            {autoRead ? '🔊' : '🔇'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Interactive Stage */}
      <div className="chess-lesson-grid">
        {/* Left: Interactive 8x8 Chessboard */}
        <div className="chess-board-column">
          <ChessBoard
            board={board}
            boardTheme={boardTheme}
            pieceStyle={pieceStyle}
            selectedSquare={selectedSquare}
            legalMoves={stage === 'story' ? [] : legalInfo.moves}
            legalCaptures={stage === 'story' ? [] : legalInfo.captures}
            unsafeSquares={
              stage === 'story'
                ? []
                : legalInfo.unsafeKingMoves.map((u) => u.square)
            }
            watchZoneSquares={watchZoneSquares}
            goals={goalsRemaining}
            goalType={activePuzzle?.goalType || 'stars'}
            showHints={showHints}
            demoHighlights={demoHighlights}
            demoOrigin={stage === 'story' ? chapter.demoFocusSquare : null}
            lastBurstSquare={lastBurstSquare}
            showWhiteOnRight={stage === 'story' && chapterIdx === 0}
            interactive={stage !== 'story' && stage !== 'chapter-complete'}
            onSelectSquare={(sq) => {
              if (board[sq]?.color === 'w') {
                playSfx('tap', soundEnabled)
                setSelectedSquare(sq)
              }
            }}
            onAttemptMove={handleAttemptMove}
            onInvalidAttempt={handleInvalidAttempt}
          />
        </div>

        {/* Right: Story / Practice / Tip Card / Celebration Panel */}
        <div className="chess-coach-column">
          {stage === 'chapter-complete' && earnedResult ? (
            <div className="chess-complete-card">
              <div className="chess-complete-stars">
                {[1, 2, 3].map((s) => (
                  <span
                    key={s}
                    className={`cc-big-star ${s <= earnedResult.stars ? 'lit' : 'dim'}`}
                  >
                    {s <= earnedResult.stars ? '⭐' : '☆'}
                  </span>
                ))}
              </div>
              <h3 className="chess-complete-title">
                {isGrandMix
                  ? 'Lesson 1 Chess Champion!'
                  : `${chapter.title} (${chapter.nickname}) Mastered!`}
              </h3>
              <p className="chess-complete-sub">
                First-try puzzles: {earnedResult.firstTry} / {earnedResult.total}
              </p>

              {earnedResult.newlyUnlockedStickers?.length > 0 && (
                <div className="chess-sticker-toast">
                  🎉 New Sticker Unlocked:{' '}
                  {earnedResult.newlyUnlockedStickers
                    .map((st) => `${st.emoji} ${st.name}`)
                    .join(', ')}
                  !
                </div>
              )}

              <div className="chess-complete-actions">
                {chapterIdx + 1 < LESSON_1_CHAPTERS.length ? (
                  <button
                    type="button"
                    className="btn btn-yellow"
                    onClick={() => handleSelectChapter(chapterIdx + 1)}
                  >
                    Next: {LESSON_1_CHAPTERS[chapterIdx + 1].icon}{' '}
                    {LESSON_1_CHAPTERS[chapterIdx + 1].title} ▶
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-green"
                    onClick={() => {
                      stopSpeech()
                      onBack()
                    }}
                  >
                    🏆 Back to Chess Academy
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-blue btn-small"
                  onClick={() => handleSelectChapter(chapterIdx)}
                >
                  🔄 Replay {chapter.title}
                </button>
              </div>
            </div>
          ) : (
            <div className="chess-coach-card">
              {/* Character Header */}
              <div className="coach-hero-row">
                <div className="coach-avatar-badge" style={{ borderColor: chapter.accent }}>
                  <ChessPiece
                    type={chapter.pieceType}
                    color="w"
                    pieceStyle={pieceStyle}
                  />
                </div>
                <div className="coach-title-block">
                  <div className="coach-stage-pill">{stageLabel}</div>
                  <h2 className="coach-piece-title">
                    {chapter.icon} {chapter.title}{' '}
                    <span className="coach-nickname">“{chapter.nickname}”</span>
                  </h2>
                  {!isGrandMix && (
                    <div className="coach-meta-chips">
                      <span className="coach-chip">{pieceMeta.movementBadge}</span>
                      <span className="coach-chip">
                        Worth {pieceMeta.points === '∞' ? 'the Game' : `${pieceMeta.points} pts`}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn-icon-speaker"
                  onClick={() =>
                    stage === 'story'
                      ? playVoiceClip(
                          `story-${chapter.id}`,
                          `${chapter.title}, ${chapter.nickname}. ${chapter.story} Remember: ${chapter.rememberTip}`,
                        )
                      : playVoiceClip(
                          activePuzzle ? `puzzle-${activePuzzle.id}-prompt` : null,
                          feedback.text || activePuzzle?.prompt || '',
                        )
                  }
                  title="Read aloud"
                  aria-label="Read current prompt aloud"
                >
                  🔊
                </button>
              </div>

              {/* Dynamic Prompt / Feedback Banner */}
              <div className={`coach-feedback-box fb-${feedback.type}`}>
                <p>{feedback.text}</p>
              </div>

              {/* Chess for Kids Teal Remember Card + Aha Rule */}
              <div className="chess-remember-card">
                <span className="remember-hand" aria-hidden="true">
                  ☝️
                </span>
                <div>
                  <div className="remember-label">REMEMBER!</div>
                  <div className="remember-body">{chapter.rememberTip}</div>
                </div>
              </div>

              <div className="chess-aha-pill">
                <span>💡</span>
                <span>{chapter.ahaRule}</span>
              </div>

              {/* Action Footer */}
              <div className="coach-action-footer">
                {stage === 'story' ? (
                  <button
                    type="button"
                    className="btn btn-yellow coach-main-cta"
                    onClick={handleStartPracticeFromStory}
                  >
                    {isGrandMix ? '🏆 Start Grand Mix Quiz ▶' : '▶ Try Moving & Capturing!'}
                  </button>
                ) : (
                  <div className="coach-practice-controls">
                    <button
                      type="button"
                      className="btn btn-back btn-small"
                      onClick={() => {
                        playSfx('tap', soundEnabled)
                        setStage('story')
                      }}
                    >
                      📖 Story
                    </button>

                    <button
                      type="button"
                      className="btn btn-blue btn-small"
                      onClick={() => {
                        playSfx('tap', soundEnabled)
                        loadPuzzleState(activePuzzle, chapter)
                      }}
                    >
                      🔄 Reset Board
                    </button>

                    {!activePuzzle?.trainingWheels && puzzleMistakes >= 1 && !peekHintActive && (
                      <button
                        type="button"
                        className="btn btn-yellow btn-small"
                        onClick={() => {
                          playSfx('tap', soundEnabled)
                          setPeekHintActive(true)
                        }}
                      >
                        💡 Peek Hint
                      </button>
                    )}

                    {!isGrandMix && (
                      <div className="coach-stage-switch">
                        <button
                          type="button"
                          className={`stage-mini-btn ${stage === 'move' ? 'active' : ''}`}
                          onClick={() => {
                            setStage('move')
                            setPuzzleIdx(0)
                          }}
                        >
                          Move
                        </button>
                        <button
                          type="button"
                          className={`stage-mini-btn ${stage === 'capture' ? 'active' : ''}`}
                          onClick={() => {
                            setStage('capture')
                            setPuzzleIdx(0)
                          }}
                        >
                          Capture
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChessLessonOne
