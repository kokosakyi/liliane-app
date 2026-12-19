import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getLegalMoves,
  pickKidBotMove,
  simulateMove,
} from '../../utils/chessEngine'
import {
  LESSON_2_CHALLENGES,
  LESSON_3_PUZZLES,
  LESSON_4_PUZZLES,
  LESSON_5_PUZZLES,
  LESSON_6_MINIGAMES,
} from '../../utils/chessLessons'
import { playSfx, speakText } from '../../utils/soundManager'
import ChessBoard from './ChessBoard'
import '../modules/ModulesShared.css'

function cloneBoard(board) {
  const out = {}
  for (const [k, v] of Object.entries(board || {})) out[k] = { ...v }
  return out
}

function ChessAdvancedLessons({
  lessonId,
  boardTheme = 'chess-for-kids',
  pieceStyle = 'storybook',
  soundEnabled = true,
  onCompleteChapter,
  onBack,
}) {
  const [stepIdx, setStepIdx] = useState(0)
  const [board, setBoard] = useState({})
  const [selectedSquare, setSelectedSquare] = useState(null)
  const [feedback, setFeedback] = useState({ type: 'neutral', text: '' })
  const [showHint, setShowHint] = useState(false)
  const [done, setDone] = useState(false)
  const [activeMiniGameIdx, setActiveMiniGameIdx] = useState(0)
  const [turn, setTurn] = useState('w')
  const [botWinner, setBotWinner] = useState(null)
  const botTimerRef = useRef(null)

  const lessonMeta = useMemo(() => {
    if (lessonId === 'lesson-2')
      return { title: '🗺️ Lesson 2: Board Magic & Piece Values', items: LESSON_2_CHALLENGES }
    if (lessonId === 'lesson-3')
      return { title: '🛡️ Lesson 3: Check & Checkmate!', items: LESSON_3_PUZZLES }
    if (lessonId === 'lesson-4')
      return { title: '✨ Lesson 4: Secret Super Moves', items: LESSON_4_PUZZLES }
    if (lessonId === 'lesson-5')
      return { title: '🎯 Lesson 5: Clever Chess Tricks', items: LESSON_5_PUZZLES }
    return { title: '🚩 Lesson 6: Kingdom Mini-Games', items: LESSON_6_MINIGAMES }
  }, [lessonId])

  const isMiniGame = lessonId === 'lesson-6'
  const currentItem = isMiniGame
    ? LESSON_6_MINIGAMES[activeMiniGameIdx]
    : lessonMeta.items[stepIdx]

  useEffect(() => {
    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (currentItem) {
      setBoard(cloneBoard(currentItem.board))
      setSelectedSquare(null)
      setShowHint(false)
      setFeedback({ type: 'neutral', text: '' })
      setTurn('w')
      setBotWinner(null)
    }
  }, [currentItem])

  const advancePuzzle = useCallback(() => {
    if (stepIdx + 1 >= lessonMeta.items.length) {
      playSfx('fanfare', soundEnabled)
      onCompleteChapter?.(lessonId, 3)
      setDone(true)
    } else {
      setStepIdx((i) => i + 1)
    }
  }, [stepIdx, lessonMeta.items.length, lessonId, onCompleteChapter, soundEnabled])

  const legalHighlight = useMemo(() => {
    if (!selectedSquare) return { moves: [], captures: [] }
    if (isMiniGame) {
      return getLegalMoves(board, selectedSquare)
    }
    if (currentItem?.special === 'castle-kingside' && selectedSquare === 'e1') {
      return { moves: ['d1', 'f1', 'g1', 'd2', 'e2', 'f2'], captures: [] }
    }
    if (currentItem?.special === 'en-passant' && selectedSquare === 'e5') {
      return { moves: ['e6'], captures: ['d6'] }
    }
    return getLegalMoves(board, selectedSquare)
  }, [board, selectedSquare, isMiniGame, currentItem])

  const handleSelectSquare = (sq) => {
    if (done || botWinner) return
    if (lessonId === 'lesson-2' && currentItem?.kind === 'find-square') {
      if (sq === currentItem.targetSquare) {
        playSfx('correct', soundEnabled)
        setFeedback({ type: 'success', text: `Spot on! You found ${sq.toUpperCase()}!` })
      } else {
        playSfx('wrong', soundEnabled)
        setFeedback({
          type: 'nudge',
          text: `That's ${sq}. Try finding ${currentItem.targetSquare}!`,
        })
      }
      return
    }

    const piece = board[sq]
    if (isMiniGame) {
      if (turn !== 'w') return
      if (selectedSquare && selectedSquare !== sq) {
        const isLegal =
          legalHighlight.moves.includes(sq) || legalHighlight.captures.includes(sq)
        if (isLegal) {
          handleMiniGameMove(selectedSquare, sq)
          return
        }
      }
      if (piece?.color === 'w') {
        playSfx('tap', soundEnabled)
        setSelectedSquare(sq)
      } else {
        setSelectedSquare(null)
      }
      return
    }

    // Puzzle mode (Lessons 3, 4, 5)
    if (selectedSquare && selectedSquare !== sq) {
      handleAttemptMove(selectedSquare, sq)
      return
    }
    if (piece?.color === 'w') {
      playSfx('tap', soundEnabled)
      setSelectedSquare(sq)
    } else {
      setSelectedSquare(null)
    }
  }

  const checkMiniGameWinner = (nextBoard, winRule) => {
    const whitePieces = Object.entries(nextBoard).filter(([, p]) => p.color === 'w')
    const blackPieces = Object.entries(nextBoard).filter(([, p]) => p.color === 'b')

    if (winRule === 'pawn-race') {
      if (whitePieces.some(([sq, p]) => p.type === 'pawn' && sq[1] === '8') || blackPieces.length === 0)
        return 'w'
      if (blackPieces.some(([sq, p]) => p.type === 'pawn' && sq[1] === '1') || whitePieces.length === 0)
        return 'b'
      return null
    }
    // capture-king
    if (!blackPieces.some(([, p]) => p.type === 'king')) return 'w'
    if (!whitePieces.some(([, p]) => p.type === 'king')) return 'b'
    return null
  }

  const handleMiniGameMove = (from, to) => {
    const nextBoard = simulateMove(board, from, to)
    // Auto-promote white pawn on rank 8
    if (nextBoard[to]?.type === 'pawn' && to[1] === '8') {
      nextBoard[to] = { type: 'queen', color: 'w', hasMoved: true }
    }
    setBoard(nextBoard)
    setSelectedSquare(null)
    playSfx('tap', soundEnabled)

    const winner = checkMiniGameWinner(nextBoard, currentItem.winRule)
    if (winner === 'w') {
      playSfx('fanfare', soundEnabled)
      onCompleteChapter?.(`${lessonId}-${currentItem.id}`, 3)
      setBotWinner('w')
      return
    }

    setTurn('b')
    botTimerRef.current = setTimeout(() => {
      const botMove = pickKidBotMove(nextBoard, 'b', 'gentle')
      if (!botMove) {
        playSfx('fanfare', soundEnabled)
        onCompleteChapter?.(`${lessonId}-${currentItem.id}`, 3)
        setBotWinner('w')
        return
      }
      const afterBot = simulateMove(nextBoard, botMove.from, botMove.to)
      if (afterBot[botMove.to]?.type === 'pawn' && botMove.to[1] === '1') {
        afterBot[botMove.to] = { type: 'queen', color: 'b', hasMoved: true }
      }
      setBoard(afterBot)
      const afterWinner = checkMiniGameWinner(afterBot, currentItem.winRule)
      if (afterWinner === 'b') {
        playSfx('wrong', soundEnabled)
        setBotWinner('b')
      } else {
        setTurn('w')
      }
    }, 450)
  }

  const handleAttemptMove = (from, to) => {
    if (isMiniGame) {
      handleMiniGameMove(from, to)
      return
    }
    if (!currentItem) return

    const matchesSingle =
      currentItem.goalMove &&
      from === currentItem.goalMove.from &&
      to === currentItem.goalMove.to
    const matchesMulti =
      currentItem.goalFrom === from && currentItem.goalSquares?.includes(to)

    if (matchesSingle || matchesMulti) {
      let next = simulateMove(board, from, to)
      if (currentItem.special === 'promotion') {
        next[to] = { type: 'queen', color: 'w', hasMoved: true }
      } else if (currentItem.special === 'castle-kingside') {
        delete next.h1
        next.f1 = { type: 'rook', color: 'w', hasMoved: true }
      } else if (currentItem.special === 'en-passant' && currentItem.captureRemove) {
        delete next[currentItem.captureRemove]
      }
      setBoard(next)
      setSelectedSquare(null)
      playSfx('correct', soundEnabled)
      setFeedback({
        type: 'success',
        text: currentItem.explain || 'Brilliant move! You nailed it! ⭐',
      })
    } else {
      playSfx('wrong', soundEnabled)
      setSelectedSquare(null)
      setFeedback({
        type: 'nudge',
        text: currentItem.hint || 'Try another square — tap Hint for a clue!',
      })
    }
  }

  const handleMultipleChoice = (choice) => {
    if (!currentItem) return
    if (choice === currentItem.answer) {
      playSfx('correct', soundEnabled)
      setFeedback({ type: 'success', text: `Yes! ${currentItem.answer}! ⭐` })
    } else {
      playSfx('wrong', soundEnabled)
      setFeedback({ type: 'nudge', text: currentItem.hint })
    }
  }

  if (done) {
    return (
      <div className="mod-shell">
        <div className="mod-header">
          <button type="button" className="btn btn-back btn-small" onClick={onBack}>
            ← Back to Castle
          </button>
          <h2 className="mod-title">{lessonMeta.title}</h2>
          <div style={{ width: 60 }} />
        </div>
        <div className="mod-panel" style={{ alignItems: 'center', textAlign: 'center', padding: 30 }}>
          <div style={{ fontSize: '4rem' }}>🏆</div>
          <h3 className="mod-subhead" style={{ fontSize: '1.8rem' }}>
            Lesson Complete! (+3 ⭐)
          </h3>
          <p className="mod-copy">You mastered every puzzle in this Chess Academy adventure!</p>
          <div className="mod-row mod-row-center">
            <button
              type="button"
              className="btn btn-yellow"
              onClick={() => {
                setStepIdx(0)
                setDone(false)
              }}
            >
              🔄 Replay Lesson
            </button>
            <button type="button" className="btn btn-green" onClick={onBack}>
              🏰 Back to Chess Hub
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Back to Castle
        </button>
        <h2 className="mod-title">{lessonMeta.title}</h2>
        <span className="mod-stat-pill">
          {isMiniGame ? currentItem.icon : `${stepIdx + 1} / ${lessonMeta.items.length}`}
        </span>
      </div>

      {isMiniGame && (
        <div className="mod-tabs">
          {LESSON_6_MINIGAMES.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              className={`mod-tab ${activeMiniGameIdx === idx ? 'active' : ''}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setActiveMiniGameIdx(idx)
              }}
            >
              {g.icon} {g.title}
            </button>
          ))}
        </div>
      )}

      <div className="mod-panel">
        <div className="mod-row mod-row-between">
          <div>
            {currentItem?.title && (
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--accent-yellow)' }}>
                {currentItem.title}
              </div>
            )}
            <p className="mod-copy" style={{ fontSize: '1rem', fontWeight: 600 }}>
              {currentItem?.prompt || currentItem?.subtitle}
            </p>
          </div>
          <div className="mod-row">
            <button
              type="button"
              className="btn-icon-speaker btn-speaker-mini"
              onClick={() => speakText(currentItem?.prompt || currentItem?.subtitle || '')}
              aria-label="Listen to instructions"
            >
              🔊
            </button>
            {!isMiniGame && (
              <button
                type="button"
                className="btn btn-yellow btn-small"
                onClick={() => setShowHint((h) => !h)}
              >
                💡 Hint
              </button>
            )}
            {isMiniGame && (
              <button
                type="button"
                className="btn btn-blue btn-small"
                onClick={() => {
                  setBoard(cloneBoard(currentItem.board))
                  setTurn('w')
                  setBotWinner(null)
                  setSelectedSquare(null)
                }}
              >
                🔄 Restart Match
              </button>
            )}
          </div>
        </div>

        {showHint && currentItem?.hint && (
          <div className="mod-banner">💡 {currentItem.hint}</div>
        )}

        {botWinner && (
          <div className={`mod-banner ${botWinner === 'w' ? 'is-success' : 'is-nudge'}`}>
            <span>
              {botWinner === 'w'
                ? '🏆 You won the Kingdom Match! (+3 ⭐)'
                : '💪 Great match! Try again to beat the friendly bot!'}
            </span>
            <button
              type="button"
              className="btn btn-yellow btn-small"
              onClick={() => {
                setBoard(cloneBoard(currentItem.board))
                setTurn('w')
                setBotWinner(null)
                setSelectedSquare(null)
              }}
            >
              Play Again
            </button>
          </div>
        )}

        {feedback.text && (
          <div className={`mod-banner ${feedback.type === 'success' ? 'is-success' : 'is-nudge'}`}>
            <span>{feedback.text}</span>
            {feedback.type === 'success' && !isMiniGame && (
              <button
                type="button"
                className="btn btn-green btn-small"
                onClick={advancePuzzle}
              >
                {stepIdx + 1 >= lessonMeta.items.length ? 'Finish! 🏆' : 'Next Puzzle ▶'}
              </button>
            )}
          </div>
        )}

        {isMiniGame && !botWinner && (
          <div className="mod-badge">
            {turn === 'w' ? '🟢 Your Turn (White Pieces)' : '🤖 Friendly Bot is thinking...'}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            flexWrap: 'wrap',
            width: '100%',
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <ChessBoard
              board={board}
              boardTheme={boardTheme}
              pieceStyle={pieceStyle}
              selectedSquare={selectedSquare}
              legalMoves={legalHighlight.moves}
              legalCaptures={legalHighlight.captures}
              showWhiteOnRight={Boolean(currentItem?.showWhiteOnRight)}
              showHints={true}
              interactive={!botWinner && (!isMiniGame || turn === 'w')}
              onSelectSquare={handleSelectSquare}
              onAttemptMove={handleAttemptMove}
            />
          </div>

          {currentItem?.kind === 'multiple-choice' && (
            <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentItem.choices.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className={`mod-choice-btn ${
                    feedback.type === 'success' && ch === currentItem.answer ? 'is-correct' : ''
                  }`}
                  onClick={() => handleMultipleChoice(ch)}
                >
                  {ch}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChessAdvancedLessons
