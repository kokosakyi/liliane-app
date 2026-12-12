import { useEffect, useState } from 'react'
import { THINKING_CAP_PUZZLES } from '../../utils/mathBuilders/thinkingCapPuzzles'
import { playSfx, playVoiceClip, speakText, stopVoice } from '../../utils/soundManager'
import StudyBuddy from '../StudyBuddy'
import ThinkingCapPhase2to5Boards from './ThinkingCapPhase2to5Boards'

function ThinkingCapRunner({
  puzzleId,
  profile,
  autoRead = true,
  soundEnabled = true,
  onCompletePuzzle,
  onBack,
}) {
  const puzzle =
    THINKING_CAP_PUZZLES.find((p) => p.id === puzzleId) || THINKING_CAP_PUZZLES[0]

  const [hintLevel, setHintLevel] = useState(0)
  const [statusMsg, setStatusMsg] = useState(null)
  const [solvedInfo, setSolvedInfo] = useState(null)

  // Puzzle-specific states
  const [selectedEggs, setSelectedEggs] = useState([])
  const [bagRoundIdx, setBagRoundIdx] = useState(0)
  const [bagPick, setBagPick] = useState([])
  const [pyrChallengeIdx, setPyrChallengeIdx] = useState(0)
  const [pyrSlots, setPyrSlots] = useState([null, null, null, null, null]) // [m1, m2, b1, b2, b3]
  const [activePyrSlot, setActivePyrSlot] = useState(0)
  const [ivyCount, setIvyCount] = useState(5)
  const [candleStepIdx, setCandleStepIdx] = useState(0)
  const [crossedCandles, setCrossedCandles] = useState([])
  const [candlePicked, setCandlePicked] = useState([])
  const [flagRoundIdx, setFlagRoundIdx] = useState(0)
  const [flagPicked, setFlagPicked] = useState([])
  const [pairA, setPairA] = useState(1)
  const [pairB, setPairB] = useState(7)

  useEffect(() => {
    setHintLevel(0)
    setStatusMsg(null)
    setSolvedInfo(null)
    setSelectedEggs([])
    setBagRoundIdx(0)
    setBagPick([])
    setPyrChallengeIdx(0)
    setPyrSlots([null, null, null, null, null])
    setActivePyrSlot(0)
    setIvyCount(5)
    setCandleStepIdx(0)
    setCrossedCandles([])
    setCandlePicked([])
    setFlagRoundIdx(0)
    setFlagPicked([])
    setPairA(1)
    setPairB(7)
  }, [puzzleId])

  useEffect(() => {
    return () => stopVoice()
  }, [])

  const speakPuzzlePrompt = () => {
    playVoiceClip(`tc-prompt-${puzzle.id}`, puzzle.spokenPrompt || puzzle.prompt, {
      basePath: '/assets/math/audio',
      rate: 0.88,
    })
  }

  useEffect(() => {
    if (!autoRead || solvedInfo) return
    speakPuzzlePrompt()
  }, [puzzle.id, autoRead, solvedInfo])

  const markSolved = () => {
    playSfx('fanfare', soundEnabled)
    const res = onCompletePuzzle?.(puzzle.id, hintLevel) || { newStarsAdded: 2 }
    if (autoRead) {
      playVoiceClip(`tc-success-${puzzle.id}`, puzzle.successText, {
        basePath: '/assets/math/audio',
        rate: 0.92,
      })
    }
    setSolvedInfo({
      starsAdded: res.newStarsAdded,
      text: puzzle.successText,
    })
  }

  const showNudge = (msg) => {
    playSfx('wrong', soundEnabled)
    setStatusMsg({ kind: 'nudge', text: msg })
    if (autoRead) speakText(msg, { rate: 0.9 })
  }

  // ── RENDERERS BY PUZZLE TYPE ─────────────────────────────────────────────
  const renderPuzzleBody = () => {
    switch (puzzle.type) {
      case 'multi-select': {
        const toggleEgg = (n) => {
          playSfx('tap', soundEnabled)
          setStatusMsg(null)
          setSelectedEggs((prev) =>
            prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n],
          )
        }
        const checkEggs = () => {
          const sortedSel = [...selectedEggs].sort((a, b) => a - b)
          const sortedTarget = [...puzzle.targetSet].sort((a, b) => a - b)
          const ok =
            sortedSel.length === sortedTarget.length &&
            sortedSel.every((v, i) => v === sortedTarget[i])
          if (ok) markSolved()
          else showNudge('Check every egg: it must be GREATER than 2 and LESS than 8!')
        }
        return (
          <div className="mb-cap-stage">
            <div className="mb-egg-grid">
              {puzzle.items.map((n) => {
                const picked = selectedEggs.includes(n)
                return (
                  <button
                    key={n}
                    type="button"
                    className={`mb-egg-btn ${picked ? 'is-picked' : ''}`}
                    onClick={() => toggleEgg(n)}
                  >
                    <span className="mb-egg-emoji" aria-hidden="true">🥚</span>
                    <span className="mb-egg-num">{n}</span>
                  </button>
                )
              })}
            </div>
            <button type="button" className="btn btn-green" onClick={checkEggs}>
              ✓ Check My Eggs
            </button>
          </div>
        )
      }

      case 'pattern-choice': {
        return (
          <div className="mb-cap-stage">
            <div className="mb-tri-pattern-row">
              {puzzle.groups.map((cnt, idx) => (
                <div key={idx} className="mb-tri-box">
                  <div className="mb-tri-dots">
                    {Array.from({ length: cnt }, (_, i) => (
                      <span key={i}>🔺</span>
                    ))}
                  </div>
                  <div className="mb-tri-lbl">{cnt}</div>
                </div>
              ))}
              <div className="mb-tri-box is-mystery">
                <div className="mb-tri-q">?</div>
                <div className="mb-tri-lbl">Next</div>
              </div>
            </div>
            <div className="mb-choice-grid">
              {puzzle.choices.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="btn mb-choice-btn"
                  onClick={() => {
                    if (c === puzzle.answer) markSolved()
                    else showNudge('Count how many triangles get added each step (+2)!')
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )
      }

      case 'bond-bag': {
        const round = puzzle.rounds[bagRoundIdx]
        const toggleNum = (n) => {
          playSfx('tap', soundEnabled)
          setStatusMsg(null)
          setBagPick((prev) => {
            if (prev.includes(n)) return prev.filter((x) => x !== n)
            if (prev.length >= 3) return [...prev.slice(1), n]
            return [...prev, n]
          })
        }
        const checkBag = () => {
          if (bagPick.length !== 3) {
            showNudge('Tap 3 numbers from the bag first!')
            return
          }
          const [a, b, c] = [...bagPick].sort((x, y) => x - y)
          if (a + b === c) {
            playSfx('correct', soundEnabled)
            if (bagRoundIdx + 1 < puzzle.rounds.length) {
              setStatusMsg({ kind: 'good', text: `Yes! ${a} + ${b} = ${c}! Now try Bag 2!` })
              setBagRoundIdx((i) => i + 1)
              setBagPick([])
            } else {
              markSolved()
            }
          } else {
            showNudge(`Oops! ${a} + ${b} = ${a + b}, not ${c}. Try another trio!`)
          }
        }
        return (
          <div className="mb-cap-stage">
            <div className="mb-round-pill">
              {round.label} ({bagRoundIdx + 1} / {puzzle.rounds.length})
            </div>
            <div className="mb-bag-tiles">
              {round.numbers.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`mb-bag-tile ${bagPick.includes(n) ? 'is-picked' : ''}`}
                  onClick={() => toggleNum(n)}
                >
                  {n}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-green" onClick={checkBag}>
              ✓ Check Trio ({bagPick.length}/3)
            </button>
          </div>
        )
      }

      case 'pyramid-tiles': {
        const ch = puzzle.challenges[pyrChallengeIdx]
        const [m1, m2, b1, b2, b3] = pyrSlots
        const topOk = m1 != null && m2 != null && m1 + m2 === ch.top
        const leftOk = m1 != null && b1 != null && b2 != null && b1 + b2 === m1
        const rightOk = m2 != null && b2 != null && b3 != null && b2 + b3 === m2
        const usedNums = pyrSlots.filter((v) => v != null)
        const allDistinct = usedNums.length === 5 && new Set(usedNums).size === 5

        const placeNum = (n) => {
          playSfx('tap', soundEnabled)
          setStatusMsg(null)
          setPyrSlots((prev) => {
            const cleared = prev.map((v) => (v === n ? null : v))
            cleared[activePyrSlot] = n
            const nextEmpty = cleared.findIndex((v) => v === null)
            if (nextEmpty >= 0) setActivePyrSlot(nextEmpty)
            return cleared
          })
        }

        const clearSlot = (idx) => {
          playSfx('tap', soundEnabled)
          setActivePyrSlot(idx)
          setPyrSlots((prev) => prev.map((v, i) => (i === idx ? null : v)))
        }

        const checkPyramid = () => {
          if (!allDistinct) {
            showNudge('Place 5 different numbers in all 5 empty circles!')
            return
          }
          if (topOk && leftOk && rightOk) {
            markSolved()
          } else {
            showNudge('Check the amber meters—every circle must equal the two right below it!')
          }
        }

        return (
          <div className="mb-cap-stage">
            <div className="mb-pyr-switcher">
              {puzzle.challenges.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`btn btn-small ${pyrChallengeIdx === idx ? 'btn-yellow' : 'btn-back'}`}
                  onClick={() => {
                    setPyrChallengeIdx(idx)
                    setPyrSlots([null, null, null, null, null])
                    setActivePyrSlot(0)
                    setStatusMsg(null)
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mb-pyramid-board">
              <div className="mb-pyr-row">
                <div className={`mb-pyr-node is-fixed ${topOk ? 'is-ok' : ''}`}>
                  <span>{ch.top}</span>
                  <small>{topOk ? '✓' : 'Top'}</small>
                </div>
              </div>
              <div className="mb-pyr-row">
                {[0, 1].map((idx) => {
                  const ok = idx === 0 ? leftOk : rightOk
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`mb-pyr-node ${activePyrSlot === idx ? 'is-active' : ''} ${ok ? 'is-ok' : ''}`}
                      onClick={() => clearSlot(idx)}
                    >
                      <span>{pyrSlots[idx] ?? '?'}</span>
                    </button>
                  )
                })}
              </div>
              <div className="mb-pyr-row">
                {[2, 3, 4].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`mb-pyr-node ${activePyrSlot === idx ? 'is-active' : ''}`}
                    onClick={() => clearSlot(idx)}
                  >
                    <span>{pyrSlots[idx] ?? '?'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-pyr-meters">
              <span className={`mb-meter-pill ${topOk ? 'is-ok' : ''}`}>
                Top: {m1 ?? '?'} + {m2 ?? '?'} = {ch.top} {topOk ? '✓' : ''}
              </span>
              <span className={`mb-meter-pill ${leftOk ? 'is-ok' : ''}`}>
                Left: {b1 ?? '?'} + {b2 ?? '?'} = {m1 ?? '?'} {leftOk ? '✓' : ''}
              </span>
              <span className={`mb-meter-pill ${rightOk ? 'is-ok' : ''}`}>
                Right: {b2 ?? '?'} + {b3 ?? '?'} = {m2 ?? '?'} {rightOk ? '✓' : ''}
              </span>
            </div>

            <div className="mb-pyr-bank">
              {ch.bank.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`mb-bank-num ${usedNums.includes(n) ? 'is-used' : ''}`}
                  onClick={() => placeNum(n)}
                >
                  {n}
                </button>
              ))}
            </div>

            <button type="button" className="btn btn-green" onClick={checkPyramid}>
              ✓ Check Pyramid
            </button>
          </div>
        )
      }

      case 'split-constraint': {
        const reenaCount = puzzle.total - ivyCount
        const isValid = ivyCount !== reenaCount && ivyCount + reenaCount === puzzle.total
        return (
          <div className="mb-cap-stage">
            <div className="mb-split-boxes">
              <div className="mb-split-box">
                <div className="mb-split-who">{puzzle.leftName}</div>
                <div className="mb-split-count">{ivyCount}</div>
                <div className="mb-split-prizes">{'🎁'.repeat(ivyCount)}</div>
                <div className="mb-split-btns">
                  <button
                    type="button"
                    className="btn btn-small btn-pink"
                    disabled={ivyCount <= 0}
                    onClick={() => {
                      playSfx('tap', soundEnabled)
                      setIvyCount((c) => Math.max(0, c - 1))
                    }}
                  >
                    −1
                  </button>
                  <button
                    type="button"
                    className="btn btn-small btn-green"
                    disabled={ivyCount >= puzzle.total}
                    onClick={() => {
                      playSfx('tap', soundEnabled)
                      setIvyCount((c) => Math.min(puzzle.total, c + 1))
                    }}
                  >
                    +1
                  </button>
                </div>
              </div>

              <div className="mb-split-box">
                <div className="mb-split-who">{puzzle.rightName}</div>
                <div className="mb-split-count">{reenaCount}</div>
                <div className="mb-split-prizes">{'🎁'.repeat(reenaCount)}</div>
              </div>
            </div>

            <div className="mb-pyr-meters">
              <span className="mb-meter-pill is-ok">Total: {ivyCount + reenaCount} / 10 ✓</span>
              <span className={`mb-meter-pill ${isValid ? 'is-ok' : 'is-warn'}`}>
                {isValid ? 'Different amounts! ✓' : 'Oops—5 and 5 are the SAME!'}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-green"
              onClick={() => {
                if (isValid) markSolved()
                else showNudge('They cannot have the same number! Give one more prize to Ivy or Reena.')
              }}
            >
              ✓ Lock In Split
            </button>
          </div>
        )
      }

      case 'step-eliminate': {
        const step = puzzle.steps[candleStepIdx]
        const remaining = puzzle.candles.filter((c) => !crossedCandles.includes(c))

        const toggleCandlePick = (c) => {
          if (crossedCandles.includes(c)) return
          playSfx('tap', soundEnabled)
          setStatusMsg(null)
          setCandlePicked((prev) => {
            if (prev.includes(c)) return prev.filter((x) => x !== c)
            if (prev.length >= step.count) return [...prev.slice(1), c]
            return [...prev, c]
          })
        }

        const checkClue = () => {
          if (candlePicked.length !== step.count) {
            showNudge(`Select ${step.count} candle${step.count > 1 ? 's' : ''} for this clue!`)
            return
          }
          let ok = false
          if (step.type === 'pair-sum') {
            ok = candlePicked[0] + candlePicked[1] === step.targetSum
          } else if (step.type === 'smaller-of-remaining') {
            const minVal = Math.min(...remaining)
            ok = candlePicked[0] === minVal
          }

          if (!ok) {
            showNudge('Not quite! Check the clue numbers carefully.')
            return
          }

          playSfx('correct', soundEnabled)
          const nextCrossed = [...crossedCandles, ...candlePicked]
          setCrossedCandles(nextCrossed)
          setCandlePicked([])
          if (candleStepIdx + 1 < puzzle.steps.length) {
            setCandleStepIdx((i) => i + 1)
            setStatusMsg({ kind: 'good', text: 'Great! Look at the next clue!' })
          } else {
            markSolved()
          }
        }

        return (
          <div className="mb-cap-stage">
            <div className="mb-clue-banner">{step.clue}</div>
            <div className="mb-candles-row">
              {puzzle.candles.map((c) => {
                const isOut = crossedCandles.includes(c)
                const isPicked = candlePicked.includes(c)
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={isOut}
                    onClick={() => toggleCandlePick(c)}
                    className={`mb-candle-btn ${isOut ? 'is-crossed' : ''} ${
                      isPicked ? 'is-picked' : ''
                    }`}
                  >
                    <span className="mb-candle-flame">{isOut ? '💨' : '🕯️'}</span>
                    <span className="mb-candle-num">{c}</span>
                    {isOut && <span className="mb-candle-x">✕</span>}
                  </button>
                )
              })}
            </div>
            <button type="button" className="btn btn-green" onClick={checkClue}>
              ✓ Cross Out Selected ({candlePicked.length}/{step.count})
            </button>
          </div>
        )
      }

      case 'flag-trio': {
        const round = puzzle.rounds[flagRoundIdx]
        const toggleFlag = (f) => {
          playSfx('tap', soundEnabled)
          setStatusMsg(null)
          setFlagPicked((prev) => {
            if (prev.includes(f)) return prev.filter((x) => x !== f)
            if (prev.length >= 3) return [...prev.slice(1), f]
            return [...prev, f]
          })
        }
        const checkFlags = () => {
          if (flagPicked.length !== 3) {
            showNudge('Pick 3 flags that form a Fact Family!')
            return
          }
          const [a, b, c] = [...flagPicked].sort((x, y) => x - y)
          if (a + b === c) {
            playSfx('correct', soundEnabled)
            if (flagRoundIdx + 1 < puzzle.rounds.length) {
              setStatusMsg({
                kind: 'good',
                text: `Yes! ${a}+${b}=${c}, ${c}−${a}=${b}! Now try Beetle 2!`,
              })
              setFlagRoundIdx((i) => i + 1)
              setFlagPicked([])
            } else {
              markSolved()
            }
          } else {
            showNudge(`Hmm, ${a} + ${b} = ${a + b}, not ${c}. Leave out the sneaky extra flag!`)
          }
        }
        return (
          <div className="mb-cap-stage">
            <div className="mb-round-pill">
              {round.label} ({flagRoundIdx + 1} / {puzzle.rounds.length})
            </div>
            <div className="mb-bag-tiles">
              {round.flags.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`mb-bag-tile ${flagPicked.includes(f) ? 'is-picked' : ''}`}
                  onClick={() => toggleFlag(f)}
                >
                  🚩 {f}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-green" onClick={checkFlags}>
              ✓ Check Fact Family ({flagPicked.length}/3)
            </button>
          </div>
        )
      }

      case 'pair-meters': {
        const sum = pairA + pairB
        const diff = Math.abs(pairA - pairB)
        const sumOk = sum === puzzle.targetSum
        const diffOk = diff < puzzle.maxDiffExclusive
        return (
          <div className="mb-cap-stage">
            <div className="mb-pair-pickers">
              <div className="mb-pair-box">
                <span className="mb-split-who">Number 1</span>
                <div className="mb-pair-num">{pairA}</div>
                <div className="mb-split-btns">
                  <button
                    type="button"
                    className="btn btn-small btn-pink"
                    onClick={() => setPairA((v) => Math.max(0, v - 1))}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="btn btn-small btn-green"
                    onClick={() => setPairA((v) => Math.min(8, v + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mb-pair-box">
                <span className="mb-split-who">Number 2</span>
                <div className="mb-pair-num">{pairB}</div>
                <div className="mb-split-btns">
                  <button
                    type="button"
                    className="btn btn-small btn-pink"
                    onClick={() => setPairB((v) => Math.max(0, v - 1))}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="btn btn-small btn-green"
                    onClick={() => setPairB((v) => Math.min(8, v + 1))}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="mb-pyr-meters">
              <span className={`mb-meter-pill ${sumOk ? 'is-ok' : 'is-warn'}`}>
                Add: {pairA} + {pairB} = {sum} {sumOk ? '(= 8 ✓)' : '(Need 8)'}
              </span>
              <span className={`mb-meter-pill ${diffOk ? 'is-ok' : 'is-warn'}`}>
                Subtract: {Math.max(pairA, pairB)} − {Math.min(pairA, pairB)} = {diff}{' '}
                {diffOk ? '(< 6 ✓)' : '(Must be < 6!)'}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-green"
              onClick={() => {
                if (sumOk && diffOk) markSolved()
                else showNudge('Adjust both numbers until BOTH meters turn green!')
              }}
            >
              ✓ Check Mystery Pair
            </button>
          </div>
        )
      }

      default:
        return (
          <ThinkingCapPhase2to5Boards
            puzzle={puzzle}
            soundEnabled={soundEnabled}
            onSolved={markSolved}
            onNudge={showNudge}
            onGoodMsg={(text) => setStatusMsg({ kind: 'good', text })}
          />
        )
    }
  }

  return (
    <div className="mb-shell mb-scroll">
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
          ← Back to Unit
        </button>

        <div className="mb-runner-meta">
          <span className="mb-stage-badge">🧠 Thinking Cap Lab</span>
          <span className="mb-runner-title">{puzzle.title}</span>
        </div>

        <button
          type="button"
          className="btn-icon-speaker"
          onClick={speakPuzzlePrompt}
          aria-label="Read puzzle clue"
        >
          🔊
        </button>
      </div>

      <div className="mb-prompt-banner" role="heading" aria-level={2}>
        <span className="mb-prompt-text">{puzzle.prompt}</span>
        <button
          type="button"
          className="btn-icon-speaker mb-prompt-speaker"
          onClick={speakPuzzlePrompt}
          aria-label="Read puzzle question aloud"
          title="Read aloud"
        >
          🔊
        </button>
      </div>

      <StudyBuddy
        buddyId={profile?.buddyId || 'owl'}
        message="Put on your Thinking Cap! Tap 💡 Hint if you want a clue."
        hintText={
          hintLevel > 0 ? puzzle.hints[Math.min(hintLevel - 1, puzzle.hints.length - 1)] : puzzle.hints[0]
        }
        showHint={hintLevel > 0}
        onToggleHint={() => {
          playSfx('tap', soundEnabled)
          setHintLevel((h) => (h >= puzzle.hints.length ? 0 : h + 1))
        }}
        compact
      />

      {solvedInfo ? (
        <div className="mb-complete-card">
          <div className="mb-cap-trophy-big">🧠🏆</div>
          <h2 className="mb-complete-title">Thinking Cap Trophy Earned!</h2>
          <p className="mb-complete-sub">{solvedInfo.text}</p>
          {solvedInfo.starsAdded > 0 && (
            <div className="mb-bonus-pill">+{solvedInfo.starsAdded} ⭐ Bonus Stars!</div>
          )}
          <div className="mb-complete-actions">
            <button
              type="button"
              className="btn btn-green"
              onClick={() => {
                playSfx('tap', soundEnabled)
                onBack?.()
              }}
            >
              ← Back to Unit
            </button>
          </div>
        </div>
      ) : (
        <>
          {statusMsg && (
            <div className={`mb-feedback-banner is-${statusMsg.kind}`}>
              {statusMsg.text}
            </div>
          )}
          {renderPuzzleBody()}
        </>
      )}
    </div>
  )
}

export default ThinkingCapRunner
