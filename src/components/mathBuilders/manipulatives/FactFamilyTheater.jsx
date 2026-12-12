import { useEffect, useState } from 'react'
import { playSfx, speakText } from '../../../utils/soundManager'

/**
 * Fact Family Theater:
 * Connects 3 bond numbers (partA, partB, whole) to all 4 equations:
 *   partA + partB = whole
 *   partB + partA = whole
 *   whole − partA = partB
 *   whole − partB = partA
 * - interactive=false: visual reference card
 * - interactive=true: user taps missing slots & picks from the 3 family chips
 */
function FactFamilyTheater({
  partA = 3,
  partB = 4,
  whole = 7,
  interactive = false,
  highlightOp = null,
  soundEnabled = true,
  isDone = false,
  onDiscoverComplete,
  onMasterSolved,
}) {
  // 4 equation rows, each has one blank slot when interactive
  const buildRows = () => [
    { id: 'r1', left: partA, op: '+', right: partB, eq: '=', res: whole, blankKey: 'res', expected: whole },
    { id: 'r2', left: partB, op: '+', right: partA, eq: '=', res: whole, blankKey: 'left', expected: partB },
    { id: 'r3', left: whole, op: '−', right: partA, eq: '=', res: partB, blankKey: 'res', expected: partB },
    { id: 'r4', left: whole, op: '−', right: partB, eq: '=', res: partA, blankKey: 'left', expected: whole },
  ]

  const [answers, setAnswers] = useState({ r1: null, r2: null, r3: null, r4: null })
  const [activeRowId, setActiveRowId] = useState('r1')
  const [wrongFlash, setWrongFlash] = useState(false)

  useEffect(() => {
    setAnswers({ r1: null, r2: null, r3: null, r4: null })
    setActiveRowId('r1')
    setWrongFlash(false)
  }, [partA, partB, whole, interactive])

  const rows = buildRows()
  const allSolved = rows.every((r) => answers[r.id] === r.expected)

  useEffect(() => {
    if (!interactive || isDone || !allSolved) return
    onDiscoverComplete?.()
    onMasterSolved?.()
  }, [interactive, isDone, allSolved, onDiscoverComplete, onMasterSolved])

  const handlePickChip = (num) => {
    if (!interactive || allSolved) return
    const targetRow = rows.find((r) => r.id === activeRowId) || rows.find((r) => answers[r.id] === null)
    if (!targetRow) return

    if (num === targetRow.expected) {
      playSfx('correct', soundEnabled)
      const next = { ...answers, [targetRow.id]: num }
      setAnswers(next)
      const nextOpen = rows.find((r) => next[r.id] === null)
      if (nextOpen) setActiveRowId(nextOpen.id)
    } else {
      playSfx('wrong', soundEnabled)
      setWrongFlash(true)
      speakText('Remember: addition ends with the biggest number, subtraction starts with the biggest number!', {
        rate: 0.9,
      })
      window.setTimeout(() => setWrongFlash(false), 500)
    }
  }

  const chips = Array.from(new Set([partA, partB, whole])).sort((a, b) => a - b)

  return (
    <div className="mb-manip-card mb-theater-card">
      <div className="mb-theater-roof">
        <span className="mb-theater-pill">🏠 {partA} • {partB} • {whole}</span>
      </div>

      <div className="mb-theater-rows">
        {rows.map((row) => {
          const filled = answers[row.id]
          const isSolved = filled === row.expected
          const isActive = interactive && activeRowId === row.id && !isSolved
          const isDim =
            !interactive &&
            highlightOp &&
            ((highlightOp === 'add' && row.op === '−') || (highlightOp === 'sub' && row.op === '+'))

          const renderSlot = (slotKey, val) => {
            if (!interactive || row.blankKey !== slotKey) {
              return <span className="mb-eq-num">{val}</span>
            }
            return (
              <button
                type="button"
                onClick={() => setActiveRowId(row.id)}
                className={`mb-eq-blank ${isSolved ? 'is-filled' : ''} ${
                  isActive ? 'is-active' : ''
                } ${isActive && wrongFlash ? 'is-shake' : ''}`}
              >
                {isSolved ? filled : '?'}
              </button>
            )
          }

          return (
            <div
              key={row.id}
              className={`mb-theater-eq ${isSolved ? 'is-row-done' : ''} ${isDim ? 'is-dimmed' : ''}`}
            >
              {renderSlot('left', row.left)}
              <span className="mb-eq-op">{row.op}</span>
              {renderSlot('right', row.right)}
              <span className="mb-eq-op">=</span>
              {renderSlot('res', row.res)}
              {isSolved && <span className="mb-row-check">✓</span>}
            </div>
          )
        })}
      </div>

      {interactive && !allSolved && (
        <div className="mb-theater-bank">
          <span className="mb-bank-label">Tap a family number for the glowing ?:</span>
          <div className="mb-bank-chips">
            {chips.map((n) => (
              <button
                key={n}
                type="button"
                className="btn btn-yellow mb-family-chip"
                onClick={() => handlePickChip(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default FactFamilyTheater
