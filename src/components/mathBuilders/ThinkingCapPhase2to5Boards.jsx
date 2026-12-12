import { useEffect, useState } from 'react'
import { playSfx } from '../../utils/soundManager'
import NumberPad from '../NumberPad'
import { ClockFaceSvg } from './manipulatives/GearedClockAndRegister'

// Interactive Puzzle Boards for Phase 2–5 Thinking Cap Lab & Olympiad Capstone Studio
function ThinkingCapPhase2to5Boards({
  puzzle,
  soundEnabled,
  onSolved,
  onNudge,
  onGoodMsg,
}) {
  // Clue-Match state
  const [slotMap, setSlotMap] = useState({})
  const [activeSlot, setActiveSlot] = useState(null)

  // Shape Sudoku state
  const [sudoku, setSudoku] = useState([])
  const [activeCell, setActiveCell] = useState(null)

  // Queue builder state
  const [frontCount, setFrontCount] = useState(0)
  const [backCount, setBackCount] = useState(0)

  // Balance pair state
  const [mugGroups, setMugGroups] = useState(0)

  // Magic Star state
  const [starSlots, setStarSlots] = useState([null, null, null, null]) // L, R, TL, BR
  const [activeStarIdx, setActiveStarIdx] = useState(0)

  // Equalize drag state
  const [eqLeft, setEqLeft] = useState(11)
  const [eqRight, setEqRight] = useState(5)

  // Function diamond & Shape algebra & T/F quiz state
  const [diamondIdx, setDiamondIdx] = useState(0)
  const [triVal, setTriVal] = useState(1)
  const [sqVal, setSqVal] = useState(1)
  const [tfIdx, setTfIdx] = useState(0)

  // Clock repair state
  const [clkH, setClkH] = useState(4)
  const [clkM, setClkM] = useState(30)

  // Coin fair share state
  const [coinSide, setCoinSide] = useState({}) // coinId -> 'pool' | 'A' | 'B'
  const [activeKid, setActiveKid] = useState('A')
  const [lilaCount, setLilaCount] = useState(4)

  // Magic Cross state
  const [crossSlots, setCrossSlots] = useState([null, null, null, null, null]) // top, left, center, right, bottom
  const [activeCrossIdx, setActiveCrossIdx] = useState(2)

  // Kakuro 2x2 state
  const [kakuro, setKakuro] = useState([1, 1, 1, 1])

  // Magic Square 3x3 state
  const [msq, setMsq] = useState([])
  const [activeMsqIdx, setActiveMsqIdx] = useState(2)

  // Triangle Hunter state
  const [triSel, setTriSel] = useState([])
  const [foundTris, setFoundTris] = useState([])

  // Attribute Matrix + Twin Ages state
  const [matChoice, setMatChoice] = useState(null)

  useEffect(() => {
    setSlotMap({})
    setActiveSlot(puzzle.slots?.[0]?.id || null)
    setSudoku(puzzle.initialGrid ? puzzle.initialGrid.map((r) => [...r]) : [])
    setActiveCell(null)
    setFrontCount(0)
    setBackCount(0)
    setMugGroups(0)
    setStarSlots([null, null, null, null])
    setActiveStarIdx(0)
    setEqLeft(puzzle.leftStart ?? 11)
    setEqRight(puzzle.rightStart ?? 5)
    setDiamondIdx(0)
    setTriVal(1)
    setSqVal(1)
    setTfIdx(0)
    setClkH(puzzle.startHour ?? 4)
    setClkM(puzzle.startMinute ?? 30)
    setCoinSide({})
    setActiveKid('A')
    setLilaCount(4)
    setCrossSlots([null, null, null, null, null])
    setActiveCrossIdx(2)
    setKakuro([1, 1, 1, 1])
    setMsq(puzzle.initialGrid ? [...puzzle.initialGrid] : [])
    setActiveMsqIdx(2)
    setTriSel([])
    setFoundTris([])
    setMatChoice(null)
  }, [puzzle.id])

  switch (puzzle.type) {
    case 'clue-match': {
      const assignOption = (opt) => {
        if (!activeSlot) return
        playSfx('tap', soundEnabled)
        const next = { ...slotMap }
        Object.keys(next).forEach((k) => {
          if (next[k] === opt) delete next[k]
        })
        next[activeSlot] = opt
        setSlotMap(next)
        const nextEmpty = puzzle.slots.find((s) => !next[s.id])
        if (nextEmpty) setActiveSlot(nextEmpty.id)
      }
      const checkMatch = () => {
        if (puzzle.slots.some((s) => !slotMap[s.id])) {
          onNudge('Fill every box first!')
          return
        }
        const ok = puzzle.slots.every((s) => slotMap[s.id] === s.expected)
        if (ok) onSolved()
        else onNudge('One or more matches do not fit all clues—double-check each clue!')
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-clues-box">
            {puzzle.clues.map((c, i) => (
              <div key={i} className="mb-clue-line">• {c}</div>
            ))}
          </div>
          <div className="mb-match-slots">
            {puzzle.slots.map((sl) => (
              <button
                key={sl.id}
                type="button"
                className={`mb-match-slot ${activeSlot === sl.id ? 'is-active' : ''}`}
                onClick={() => setActiveSlot(sl.id)}
              >
                <span className="mb-ms-lbl">{sl.label}</span>
                <span className="mb-ms-val">{slotMap[sl.id] || '?'}</span>
              </button>
            ))}
          </div>
          <div className="mb-choice-grid">
            {puzzle.options.map((opt) => (
              <button key={opt} type="button" className="btn btn-yellow btn-small" onClick={() => assignOption(opt)}>
                {opt}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-green" onClick={checkMatch}>
            ✓ Check Matches
          </button>
        </div>
      )
    }

    case 'shape-sudoku': {
      const fixed = puzzle.initialGrid
      const pickShape = (sh) => {
        if (!activeCell) {
          onNudge('Tap an empty ? square on the grid first!')
          return
        }
        const [r, c] = activeCell
        if (fixed[r][c] !== null) return
        playSfx('tap', soundEnabled)
        setSudoku((prev) => prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? sh : v))))
      }
      const checkSudoku = () => {
        if (sudoku.some((row) => row.some((v) => !v))) {
          onNudge('Fill every empty ? square!')
          return
        }
        for (let i = 0; i < 4; i++) {
          const rowSet = new Set(sudoku[i])
          const colSet = new Set([0, 1, 2, 3].map((r) => sudoku[r][i]))
          if (rowSet.size !== 4 || colSet.size !== 4) {
            onNudge('Each row and column must have all 4 DIFFERENT shapes!')
            return
          }
        }
        onSolved()
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-sudoku-grid">
            {sudoku.map((row, r) =>
              row.map((cell, c) => {
                const isFixed = fixed[r][c] !== null
                const isActive = activeCell?.[0] === r && activeCell?.[1] === c
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={isFixed}
                    onClick={() => setActiveCell([r, c])}
                    className={`mb-sudoku-cell ${isFixed ? 'is-fixed' : ''} ${isActive ? 'is-active' : ''}`}
                  >
                    {cell || '?'}
                  </button>
                )
              }),
            )}
          </div>
          <div className="mb-choice-grid">
            {puzzle.shapes.map((sh) => (
              <button key={sh} type="button" className="btn mb-choice-btn" onClick={() => pickShape(sh)}>
                {sh}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-green" onClick={checkSudoku}>
            ✓ Check Sudoku
          </button>
        </div>
      )
    }

    case 'queue-builder': {
      const seanFrontRank = frontCount + 1
      const seanBackRank = backCount + 1
      const total = frontCount + 1 + backCount
      const frontOk = seanFrontRank === puzzle.targetFrontRank
      const backOk = seanBackRank === puzzle.targetBackRank
      return (
        <div className="mb-cap-stage">
          <div className="mb-parade-row">
            {Array.from({ length: frontCount }, (_, i) => (
              <span key={`f-${i}`} className="mb-parade-item">👧</span>
            ))}
            <span className="mb-parade-item is-first">🌟 Sean</span>
            {Array.from({ length: backCount }, (_, i) => (
              <span key={`b-${i}`} className="mb-parade-item">👦</span>
            ))}
          </div>
          <div className="mb-pyr-meters">
            <span className={`mb-meter-pill ${frontOk ? 'is-ok' : 'is-warn'}`}>
              Sean from Front: {seanFrontRank}th {frontOk ? '✓' : `(Need ${puzzle.targetFrontRank}rd)`}
            </span>
            <span className={`mb-meter-pill ${backOk ? 'is-ok' : 'is-warn'}`}>
              Sean from Back: {seanBackRank}th {backOk ? '✓' : `(Need ${puzzle.targetBackRank}th)`}
            </span>
          </div>
          <div className="mb-choice-grid">
            <button type="button" className="btn btn-small btn-back" disabled={frontCount <= 0} onClick={() => setFrontCount((c) => c - 1)}>
              − Front
            </button>
            <button type="button" className="btn btn-small btn-yellow" disabled={frontCount >= 5} onClick={() => setFrontCount((c) => c + 1)}>
              + Kid in Front
            </button>
            <button type="button" className="btn btn-small btn-yellow" disabled={backCount >= 5} onClick={() => setBackCount((c) => c + 1)}>
              + Kid Behind
            </button>
            <button type="button" className="btn btn-small btn-back" disabled={backCount <= 0} onClick={() => setBackCount((c) => c - 1)}>
              − Behind
            </button>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (frontOk && backOk && total === puzzle.answer) onSolved()
              else onNudge('Adjust kids in front and behind until BOTH rank meters turn green!')
            }}
          >
            ✓ Lock Line ({total} Kids Total)
          </button>
        </div>
      )
    }

    case 'balance-pair': {
      const groupedCubes = mugGroups * puzzle.cubesPerUnit
      const remaining = Math.max(0, puzzle.totalCubes - groupedCubes)
      return (
        <div className="mb-cap-stage">
          <div className="mb-balance-sub-box">
            <div>📖 1 Book = {'🟦'.repeat(remaining)} {Array.from({ length: mugGroups }, (_, i) => <span key={i}>☕</span>)}</div>
            <span className="mb-counter-pill">
              Mugs formed: {mugGroups} &bull; Loose cubes left: {remaining}
            </span>
          </div>
          <div className="mb-choice-grid">
            <button
              type="button"
              className="btn btn-yellow btn-small"
              disabled={remaining < puzzle.cubesPerUnit}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setMugGroups((g) => g + 1)
              }}
            >
              Group 2 Cubes → 1 Mug ☕
            </button>
            {mugGroups > 0 && (
              <button type="button" className="btn btn-back btn-small" onClick={() => setMugGroups(0)}>
                Reset
              </button>
            )}
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (mugGroups === puzzle.answer) onSolved()
              else onNudge('Keep grouping pairs of 2 cubes into mugs until zero loose cubes remain!')
            }}
          >
            ✓ Check Answer ({mugGroups} Mugs)
          </button>
        </div>
      )
    }

    case 'magic-star': {
      const [l, r, tl, br] = starSlots
      const line1 = puzzle.fixedTop + puzzle.center + puzzle.fixedBottom === 12
      const line2Ok = l != null && r != null && l + puzzle.center + r === 12
      const line3Ok = tl != null && br != null && tl + puzzle.center + br === 12
      const placeStarNum = (n) => {
        playSfx('tap', soundEnabled)
        setStarSlots((prev) => {
          const next = prev.map((v) => (v === n ? null : v))
          next[activeStarIdx] = n
          const empty = next.findIndex((v) => v === null)
          if (empty >= 0) setActiveStarIdx(empty)
          return next
        })
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-star-board">
            <div className="mb-pyr-row">
              <div className="mb-pyr-node is-fixed">{puzzle.fixedTop}</div>
            </div>
            <div className="mb-pyr-row">
              <button type="button" className={`mb-pyr-node ${activeStarIdx === 2 ? 'is-active' : ''}`} onClick={() => setActiveStarIdx(2)}>
                {tl ?? '?'}
              </button>
              <button type="button" className={`mb-pyr-node ${activeStarIdx === 0 ? 'is-active' : ''}`} onClick={() => setActiveStarIdx(0)}>
                {l ?? '?'}
              </button>
              <div className="mb-pyr-node is-fixed">{puzzle.center}</div>
              <button type="button" className={`mb-pyr-node ${activeStarIdx === 1 ? 'is-active' : ''}`} onClick={() => setActiveStarIdx(1)}>
                {r ?? '?'}
              </button>
              <button type="button" className={`mb-pyr-node ${activeStarIdx === 3 ? 'is-active' : ''}`} onClick={() => setActiveStarIdx(3)}>
                {br ?? '?'}
              </button>
            </div>
            <div className="mb-pyr-row">
              <div className="mb-pyr-node is-fixed">{puzzle.fixedBottom}</div>
            </div>
          </div>
          <div className="mb-pyr-meters">
            <span className={`mb-meter-pill ${line1 ? 'is-ok' : ''}`}>1+4+7 = 12 ✓</span>
            <span className={`mb-meter-pill ${line2Ok ? 'is-ok' : 'is-warn'}`}>
              {l ?? '?'}+4+{r ?? '?'} = 12 {line2Ok ? '✓' : ''}
            </span>
            <span className={`mb-meter-pill ${line3Ok ? 'is-ok' : 'is-warn'}`}>
              {tl ?? '?'}+4+{br ?? '?'} = 12 {line3Ok ? '✓' : ''}
            </span>
          </div>
          <div className="mb-pyr-bank">
            {puzzle.bank.map((n) => (
              <button key={n} type="button" className="mb-bank-num" onClick={() => placeStarNum(n)}>
                {n}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (new Set(starSlots.filter((v) => v != null)).size === 4 && line2Ok && line3Ok) onSolved()
              else onNudge('Place all 4 numbers so BOTH outer lines add up to 12!')
            }}
          >
            ✓ Check Star
          </button>
        </div>
      )
    }

    case 'equalize-drag': {
      const equal = eqLeft === eqRight
      return (
        <div className="mb-cap-stage">
          <div className="mb-split-boxes">
            <div className="mb-split-box">
              <div className="mb-split-who">{puzzle.leftName}</div>
              <div className="mb-split-count">{eqLeft}</div>
              <div className="mb-split-prizes">{'⭐'.repeat(eqLeft)}</div>
            </div>
            <div className="mb-split-box">
              <div className="mb-split-who">{puzzle.rightName}</div>
              <div className="mb-split-count">{eqRight}</div>
              <div className="mb-split-prizes">{'⭐'.repeat(eqRight)}</div>
            </div>
          </div>
          <div className="mb-choice-grid">
            <button
              type="button"
              className="btn btn-yellow btn-small"
              disabled={eqLeft <= 0}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setEqLeft((v) => v - 1)
                setEqRight((v) => v + 1)
              }}
            >
              Give 1 Star →
            </button>
            <button
              type="button"
              className="btn btn-back btn-small"
              disabled={eqRight <= 0}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setEqLeft((v) => v + 1)
                setEqRight((v) => v - 1)
              }}
            >
              ← Take 1 Back
            </button>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (equal) onSolved()
              else onNudge('Keep sharing until Lisa and Aaron have the exact same number!')
            }}
          >
            ✓ Check Fair Share ({eqLeft} vs {eqRight})
          </button>
        </div>
      )
    }

    case 'numpad-puzzle': {
      return (
        <div className="mb-cap-stage">
          {puzzle.bars && (
            <div className="mb-bars-list" style={{ width: '100%', maxWidth: '460px' }}>
              {puzzle.bars.map((b, idx) => (
                <div key={idx} className="mb-bar-row">
                  <span className="mb-bar-lbl" style={{ minWidth: '140px' }}>{b.label}</span>
                  <div className="mb-bar-track">
                    <div
                      className="mb-bar-fill"
                      style={{
                        width: typeof b.val === 'number' ? `${Math.min(100, Math.max(18, b.val * 3))}%` : '40%',
                        background: b.color,
                        color: '#0f172a',
                      }}
                    >
                      {b.val}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <NumberPad
            questionKey={puzzle.id}
            soundEnabled={soundEnabled}
            onSubmit={(val) => {
              if (val === puzzle.answer) onSolved()
              else onNudge('Not quite! Check the steps in the bars and try again.')
            }}
          />
        </div>
      )
    }

    case 'function-diamond': {
      const m = puzzle.machines[diamondIdx]
      return (
        <div className="mb-cap-stage">
          <div className="mb-round-pill">
            Machine {diamondIdx + 1} / {puzzle.machines.length}
          </div>
          <div className="mb-diamond-row">
            <span className="mb-diamond-box">💎 ?</span>
            <span className="mb-diamond-op">[{m.opText}]</span>
            <span className="mb-diamond-out">→ {m.output}</span>
          </div>
          <NumberPad
            questionKey={`${puzzle.id}-${diamondIdx}`}
            soundEnabled={soundEnabled}
            onSubmit={(val) => {
              if (val === m.answer) {
                playSfx('correct', soundEnabled)
                if (diamondIdx + 1 < puzzle.machines.length) {
                  onGoodMsg(`Yes! ${m.answer} ${m.opText} = ${m.output}! Now crack Machine 2!`)
                  setDiamondIdx((i) => i + 1)
                } else {
                  onSolved()
                }
              } else {
                onNudge(m.hint)
              }
            }}
          />
        </div>
      )
    }

    case 'shape-algebra': {
      const eq1Ok = triVal + sqVal === 9
      const eq2Ok = triVal + triVal + sqVal === 15
      return (
        <div className="mb-cap-stage">
          <div className="mb-pyr-meters">
            <span className={`mb-meter-pill ${eq1Ok ? 'is-ok' : 'is-warn'}`}>
              ▽ + □ = {triVal + sqVal} {eq1Ok ? '(= 9 ✓)' : '(Need 9)'}
            </span>
            <span className={`mb-meter-pill ${eq2Ok ? 'is-ok' : 'is-warn'}`}>
              ▽ + ▽ + □ = {triVal + triVal + sqVal} {eq2Ok ? '(= 15 ✓)' : '(Need 15)'}
            </span>
          </div>
          <div className="mb-pair-pickers">
            <div className="mb-pair-box">
              <span className="mb-split-who">▽ Triangle</span>
              <div className="mb-pair-num">{triVal}</div>
              <div className="mb-split-btns">
                <button type="button" className="btn btn-small btn-pink" onClick={() => setTriVal((v) => Math.max(0, v - 1))}>−</button>
                <button type="button" className="btn btn-small btn-green" onClick={() => setTriVal((v) => Math.min(12, v + 1))}>+</button>
              </div>
            </div>
            <div className="mb-pair-box">
              <span className="mb-split-who">□ Square</span>
              <div className="mb-pair-num">{sqVal}</div>
              <div className="mb-split-btns">
                <button type="button" className="btn btn-small btn-pink" onClick={() => setSqVal((v) => Math.max(0, v - 1))}>−</button>
                <button type="button" className="btn btn-small btn-green" onClick={() => setSqVal((v) => Math.min(12, v + 1))}>+</button>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (triVal === puzzle.targetTri && sqVal === puzzle.targetSq) onSolved()
              else onNudge('Adjust ▽ and □ until BOTH equations turn green!')
            }}
          >
            ✓ Check Shapes
          </button>
        </div>
      )
    }

    case 'tf-quiz': {
      const st = puzzle.statements[tfIdx]
      return (
        <div className="mb-cap-stage">
          <div className="mb-round-pill">
            Statement {tfIdx + 1} / {puzzle.statements.length}
          </div>
          <div className="mb-clue-banner">{st.text}</div>
          <div className="mb-choice-grid">
            {['True', 'False'].map((ans) => (
              <button
                key={ans}
                type="button"
                className="btn mb-choice-btn"
                onClick={() => {
                  if (ans === st.answer) {
                    playSfx('correct', soundEnabled)
                    if (tfIdx + 1 < puzzle.statements.length) {
                      onGoodMsg(`Right! ${st.explain}`)
                      setTfIdx((i) => i + 1)
                    } else {
                      onSolved()
                    }
                  } else {
                    onNudge(st.explain)
                  }
                }}
              >
                {ans}
              </button>
            ))}
          </div>
        </div>
      )
    }

    case 'clock-repair': {
      const stepMin = (delta) => {
        playSfx('tap', soundEnabled)
        const tot = (((clkH % 12) * 60 + clkM + delta) % 720 + 720) % 720
        setClkH(Math.floor(tot / 60) === 0 ? 12 : Math.floor(tot / 60))
        setClkM(tot % 60)
      }
      return (
        <div className="mb-cap-stage">
          <ClockFaceSvg hour={clkH} minute={clkM} size={140} />
          <span className="mb-counter-pill">
            Clock: {clkH}:{clkM === 0 ? '00' : '30'}
          </span>
          <div className="mb-choice-grid">
            <button type="button" className="btn btn-small btn-back" onClick={() => stepMin(-60)}>−1 hr</button>
            <button type="button" className="btn btn-small btn-back" onClick={() => stepMin(-30)}>−30 min</button>
            <button type="button" className="btn btn-small btn-yellow" onClick={() => stepMin(30)}>+30 min</button>
            <button type="button" className="btn btn-small btn-green" onClick={() => stepMin(60)}>+1 hr</button>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (clkH === puzzle.targetHour && clkM === puzzle.targetMinute) onSolved()
              else onNudge('Keep winding the clock hands to the exact target time!')
            }}
          >
            ✓ Lock Clock Time
          </button>
        </div>
      )
    }

    case 'coin-fair-share': {
      const sumA = puzzle.coins.filter((c) => coinSide[c.id] === 'A').reduce((s, c) => s + c.val, 0)
      const sumB = puzzle.coins.filter((c) => coinSide[c.id] === 'B').reduce((s, c) => s + c.val, 0)
      const poolCoins = puzzle.coins.filter((c) => !coinSide[c.id] || coinSide[c.id] === 'pool')
      const allAssigned = poolCoins.length === 0
      return (
        <div className="mb-cap-stage">
          <div className="mb-choice-grid">
            <button type="button" className={`btn btn-small ${activeKid === 'A' ? 'btn-yellow' : 'btn-back'}`} onClick={() => setActiveKid('A')}>
              Giving to Kid A ({sumA}¢ / 60¢)
            </button>
            <button type="button" className={`btn btn-small ${activeKid === 'B' ? 'btn-yellow' : 'btn-back'}`} onClick={() => setActiveKid('B')}>
              Giving to Kid B ({sumB}¢ / 60¢)
            </button>
            <button type="button" className="btn btn-small btn-back" onClick={() => setCoinSide({})}>
              Reset
            </button>
          </div>
          <div className="mb-register-items">
            {puzzle.coins.map((c) => {
              const side = coinSide[c.id] || 'pool'
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`mb-coin coin-${c.val} ${side !== 'pool' ? `is-side-${side}` : ''}`}
                  onClick={() => {
                    playSfx('tap', soundEnabled)
                    setCoinSide((prev) => ({
                      ...prev,
                      [c.id]: prev[c.id] === activeKid ? 'pool' : activeKid,
                    }))
                  }}
                >
                  {c.val}¢ {side !== 'pool' ? `(${side})` : ''}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (allAssigned && sumA === 60 && sumB === 60) onSolved()
              else onNudge('Assign ALL coins so Kid A has 60¢ and Kid B has 60¢!')
            }}
          >
            ✓ Check Fair Share ({sumA}¢ vs {sumB}¢)
          </button>
        </div>
      )
    }

    case 'magic-cross': {
      // [0]=top, [1]=left, [2]=center, [3]=right, [4]=bottom
      const [t, l, c, r, b] = crossSlots
      const vertSum = (t || 0) + (c || 0) + (b || 0)
      const horizSum = (l || 0) + (c || 0) + (r || 0)
      const vertFull = t != null && c != null && b != null
      const horizFull = l != null && c != null && r != null
      const placeCross = (n) => {
        playSfx('tap', soundEnabled)
        setCrossSlots((prev) => {
          const next = prev.map((v) => (v === n ? null : v))
          next[activeCrossIdx] = n
          const empty = next.findIndex((v) => v === null)
          if (empty >= 0) setActiveCrossIdx(empty)
          return next
        })
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-cross-board">
            <div className="mb-pyr-row">
              <button type="button" className={`mb-pyr-node ${activeCrossIdx === 0 ? 'is-active' : ''}`} onClick={() => setActiveCrossIdx(0)}>
                {t ?? '?'}
              </button>
            </div>
            <div className="mb-pyr-row">
              <button type="button" className={`mb-pyr-node ${activeCrossIdx === 1 ? 'is-active' : ''}`} onClick={() => setActiveCrossIdx(1)}>
                {l ?? '?'}
              </button>
              <button type="button" className={`mb-pyr-node ${activeCrossIdx === 2 ? 'is-active' : ''}`} onClick={() => setActiveCrossIdx(2)}>
                {c ?? '?'}
              </button>
              <button type="button" className={`mb-pyr-node ${activeCrossIdx === 3 ? 'is-active' : ''}`} onClick={() => setActiveCrossIdx(3)}>
                {r ?? '?'}
              </button>
            </div>
            <div className="mb-pyr-row">
              <button type="button" className={`mb-pyr-node ${activeCrossIdx === 4 ? 'is-active' : ''}`} onClick={() => setActiveCrossIdx(4)}>
                {b ?? '?'}
              </button>
            </div>
          </div>
          <div className="mb-pyr-meters">
            <span className={`mb-meter-pill ${vertFull && vertSum === 15 ? 'is-ok' : 'is-warn'}`}>
              ↕ Vertical: {vertSum} / 15 {vertFull && vertSum === 15 ? '✓' : ''}
            </span>
            <span className={`mb-meter-pill ${horizFull && horizSum === 15 ? 'is-ok' : 'is-warn'}`}>
              ↔ Horizontal: {horizSum} / 15 {horizFull && horizSum === 15 ? '✓' : ''}
            </span>
          </div>
          <div className="mb-pyr-bank">
            {puzzle.tiles.map((n) => (
              <button key={n} type="button" className="mb-bank-num" onClick={() => placeCross(n)}>
                {n}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (vertFull && horizFull && vertSum === 15 && horizSum === 15 && new Set(crossSlots).size === 5) onSolved()
              else onNudge('Place all 5 numbers so both Vertical and Horizontal meters equal 15!')
            }}
          >
            ✓ Check Magic Cross
          </button>
        </div>
      )
    }

    case 'kakuro-2x2': {
      const [a, b, c, d] = kakuro
      const r1 = a + b
      const r2 = c + d
      const c1 = a + c
      const c2 = b + d
      const bump = (idx, delta) => {
        playSfx('tap', soundEnabled)
        setKakuro((prev) => prev.map((v, i) => (i === idx ? Math.max(1, Math.min(9, v + delta)) : v)))
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-kakuro-grid">
            {kakuro.map((val, idx) => (
              <div key={idx} className="mb-kakuro-cell">
                <button type="button" className="btn btn-small btn-pink" onClick={() => bump(idx, -1)}>−</button>
                <span className="mb-kakuro-num">{val}</span>
                <button type="button" className="btn btn-small btn-green" onClick={() => bump(idx, 1)}>+</button>
              </div>
            ))}
          </div>
          <div className="mb-pyr-meters">
            <span className={`mb-meter-pill ${r1 === 3 ? 'is-ok' : 'is-warn'}`}>Row 1: {r1}/3</span>
            <span className={`mb-meter-pill ${r2 === 4 ? 'is-ok' : 'is-warn'}`}>Row 2: {r2}/4</span>
            <span className={`mb-meter-pill ${c1 === 2 ? 'is-ok' : 'is-warn'}`}>Col 1: {c1}/2</span>
            <span className={`mb-meter-pill ${c2 === 5 ? 'is-ok' : 'is-warn'}`}>Col 2: {c2}/5</span>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (r1 === 3 && r2 === 4 && c1 === 2 && c2 === 5) onSolved()
              else onNudge('Adjust the 4 squares until ALL 4 row/column meters turn green!')
            }}
          >
            ✓ Check Kakuro Grid
          </button>
        </div>
      )
    }

    case 'magic-square-3x3': {
      const fixed = puzzle.initialGrid
      const placeMsq = (n) => {
        if (fixed[activeMsqIdx] !== null) return
        playSfx('tap', soundEnabled)
        setMsq((prev) => {
          const next = prev.map((v, i) => (i === activeMsqIdx ? n : v))
          const nextEmpty = next.findIndex((v, i) => v === null && fixed[i] === null)
          if (nextEmpty >= 0) setActiveMsqIdx(nextEmpty)
          return next
        })
      }
      const checkMsq = () => {
        if (msq.some((v) => v == null)) {
          onNudge('Fill every empty square first!')
          return
        }
        const lines = [
          [0, 1, 2], [3, 4, 5], [6, 7, 8],
          [0, 3, 6], [1, 4, 7], [2, 5, 8],
          [0, 4, 8], [2, 4, 6],
        ]
        const allSix = lines.every((l) => l.reduce((s, idx) => s + msq[idx], 0) === 6)
        const c1 = msq.filter((v) => v === 1).length === 3
        const c2 = msq.filter((v) => v === 2).length === 3
        const c3 = msq.filter((v) => v === 3).length === 3
        if (allSix && c1 && c2 && c3) onSolved()
        else onNudge('Make sure you use three 1s, three 2s, and three 3s, and every row/col/diagonal equals 6!')
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-msq-grid">
            {msq.map((val, idx) => {
              const isFixed = fixed[idx] !== null
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isFixed}
                  onClick={() => setActiveMsqIdx(idx)}
                  className={`mb-sudoku-cell ${isFixed ? 'is-fixed' : ''} ${activeMsqIdx === idx ? 'is-active' : ''}`}
                >
                  {val ?? '?'}
                </button>
              )
            })}
          </div>
          <div className="mb-pyr-bank">
            {[1, 2, 3].map((n) => (
              <button key={n} type="button" className="mb-bank-num" onClick={() => placeMsq(n)}>
                {n}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-green" onClick={checkMsq}>
            ✓ Check Magic Square
          </button>
        </div>
      )
    }

    case 'triangle-hunter': {
      // 4 quadrant triangles inside a square split by both diagonals: T(0), R(1), B(2), L(3)
      // Valid triangles: '0', '1', '2', '3', '0,1', '1,2', '2,3', '0,3' (sorted)
      const VALID_TRIS = ['0', '1', '2', '3', '0,1', '1,2', '2,3', '0,3']
      const toggleRegion = (idx) => {
        playSfx('tap', soundEnabled)
        setTriSel((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]))
      }
      const captureTriangle = () => {
        const key = [...triSel].sort((a, b) => a - b).join(',')
        if (!VALID_TRIS.includes(key)) {
          onNudge('Those pieces do not form a triangle! Pick 1 single wedge or 2 wedges touching on one side.')
          return
        }
        if (foundTris.includes(key)) {
          onNudge('You already caught that triangle! Find a new one!')
          return
        }
        playSfx('correct', soundEnabled)
        const next = [...foundTris, key]
        setFoundTris(next)
        setTriSel([])
        if (next.length === puzzle.targetCount) {
          onSolved()
        } else {
          onGoodMsg(`Captured! ${next.length} / ${puzzle.targetCount} triangles found!`)
        }
      }
      const paths = [
        'M10,10 L150,10 L80,80 Z', // 0 Top
        'M150,10 L150,150 L80,80 Z', // 1 Right
        'M150,150 L10,150 L80,80 Z', // 2 Bottom
        'M10,150 L10,10 L80,80 Z', // 3 Left
      ]
      return (
        <div className="mb-cap-stage">
          <svg width="160" height="160" viewBox="0 0 160 160" className="mb-tri-hunter-svg">
            {paths.map((d, i) => (
              <path
                key={i}
                d={d}
                fill={triSel.includes(i) ? '#facc15' : '#e2e8f0'}
                stroke="#1e293b"
                strokeWidth="3"
                style={{ cursor: 'pointer' }}
                onClick={() => toggleRegion(i)}
              />
            ))}
          </svg>
          <span className="mb-counter-pill">
            Found Tray: {foundTris.length} / {puzzle.targetCount}
          </span>
          <div className="mb-choice-grid">
            <button type="button" className="btn btn-yellow btn-small" onClick={captureTriangle}>
              🔺 Capture Triangle
            </button>
            <button type="button" className="btn btn-back btn-small" onClick={() => setTriSel([])}>
              Clear Selection
            </button>
          </div>
        </div>
      )
    }

    case 'cartwheels-constraint': {
      const edCount = lilaCount + (puzzle.requiredDiff || 6)
      const sum = lilaCount + edCount
      const ok = sum <= (puzzle.maxTotal || 20)
      return (
        <div className="mb-cap-stage">
          <div className="mb-split-boxes">
            <div className="mb-split-box">
              <div className="mb-split-who">{puzzle.leftName}</div>
              <div className="mb-split-count">{lilaCount}</div>
              <div className="mb-split-btns">
                <button type="button" className="btn btn-small btn-pink" disabled={lilaCount <= 1} onClick={() => setLilaCount((c) => c - 1)}>−1</button>
                <button type="button" className="btn btn-small btn-green" disabled={lilaCount >= 12} onClick={() => setLilaCount((c) => c + 1)}>+1</button>
              </div>
            </div>
            <div className="mb-split-box">
              <div className="mb-split-who">{puzzle.rightName} (Lila + 6)</div>
              <div className="mb-split-count">{edCount}</div>
            </div>
          </div>
          <div className="mb-pyr-meters">
            <span className="mb-meter-pill is-ok">Ed has 6 more than Lila ✓</span>
            <span className={`mb-meter-pill ${ok ? 'is-ok' : 'is-warn'}`}>
              Total: {sum} {ok ? '(≤ 20 ✓)' : '(Over 20!)'}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => {
              if (ok) onSolved()
              else onNudge('Total is over 20! Lower Lila’s cartwheels until the total is 20 or less.')
            }}
          >
            ✓ Check Cartwheels
          </button>
        </div>
      )
    }

    case 'attribute-matrix':
    default: {
      if (!matChoice) {
        return (
          <div className="mb-cap-stage">
            <div className="mb-matrix-preview">
              <div>Row 1: ○ Solid | △ Striped | □ Dotted | ◇ Empty</div>
              <div>Row 2: △ Empty | ○ Dotted | ◇ Solid | □ Striped</div>
              <div>Row 3: □ Striped | ◇ Solid | ○ Empty | △ Dotted</div>
              <div>Row 4: ◇ ? | □ Empty | △ Solid | ○ Striped</div>
            </div>
            <div className="mb-choice-grid">
              {puzzle.matrixChoices.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="btn mb-choice-btn"
                  onClick={() => {
                    if (c === puzzle.matrixAnswer) {
                      playSfx('correct', soundEnabled)
                      setMatChoice(c)
                      onGoodMsg('Part 1 solved! Now answer Part 2: how old is each twin boy?')
                    } else {
                      onNudge('Check Row 4: it already has Empty, Solid, and Striped—only Dotted is missing!')
                    }
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )
      }
      return (
        <div className="mb-cap-stage">
          <div className="mb-clue-banner">
            Part 2: Girl (11) + Twin 1 + Twin 2 = 29 years. How old is each twin?
          </div>
          <NumberPad
            questionKey={`${puzzle.id}-twins`}
            soundEnabled={soundEnabled}
            onSubmit={(val) => {
              if (val === puzzle.twinAnswer) onSolved()
              else onNudge('29 − 11 = 18 total for BOTH twins. Split 18 equally between 2 twins!')
            }}
          />
        </div>
      )
    }
  }
}

export default ThinkingCapPhase2to5Boards
