import { useState } from 'react'
import { MANGA_AUDIO_BASE, MANGA_BOOK_META } from '../../utils/mangaMathData'
import { playMusicalNote, playSfx, playVoiceClip } from '../../utils/soundManager'
import CupcakeSprite from './CupcakeSprite'

const COUNT_NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5]

function SenseiSecretBoard({ page, soundEnabled = true }) {
  const mochi = MANGA_BOOK_META.cast.mochi
  const { secretKind, pageTitle, intro, ruleTitle, equation, tenBond, tip } = page

  // Ch 1 state: putting-together
  const [merged, setMerged] = useState(false)
  const [ch1Counted, setCh1Counted] = useState({})

  // Ch 2 state: count-on-ten
  const [useTenBond, setUseTenBond] = useState(false)
  const [hoppedCount, setHoppedCount] = useState(0)

  // Ch 3 state: take-away-box
  const [packedIndices, setPackedIndices] = useState([5, 6])
  const [showZeroTrick, setShowZeroTrick] = useState(false)

  // Ch 4 state: plus-or-minus-bonus
  const [ch4ExtrasCounted, setCh4ExtrasCounted] = useState(0)

  const speakAsMochi = (clipId, text) => {
    playVoiceClip(clipId, text, {
      basePath: MANGA_AUDIO_BASE,
      ...mochi.voice,
    })
  }

  const handleTapCount = (num, key) => {
    playMusicalNote(COUNT_NOTES[(num - 1) % COUNT_NOTES.length], { duration: 0.25 }, soundEnabled)
    playVoiceClip(`count-${num}`, String(num), {
      basePath: MANGA_AUDIO_BASE,
      rate: 0.95,
      pitch: 1.18,
    })
    if (key != null) {
      setCh1Counted((prev) => ({ ...prev, [key]: num }))
    }
  }

  // ── CH 1: PUTTING TOGETHER ─────────────────────────────────────────────
  const renderPuttingTogether = () => {
    const total = equation.a + equation.b
    const allItems = [
      ...Array.from({ length: equation.a }, (_, i) => ({
        key: `a-${i}`,
        flavor: equation.flavorA,
        num: i + 1,
      })),
      ...Array.from({ length: equation.b }, (_, i) => ({
        key: `b-${i}`,
        flavor: equation.flavorB,
        num: equation.a + i + 1,
      })),
    ]

    return (
      <div className="sensei-lab">
        <div className={`sensei-plates-stage ${merged ? 'is-merged' : ''}`}>
          {!merged ? (
            <>
              <div className="sensei-plate">
                <span className="sensei-plate-label">Group 1 ({equation.a})</span>
                <div className="sensei-cupcake-row">
                  {allItems.slice(0, equation.a).map((item) => (
                    <CupcakeSprite
                      key={item.key}
                      flavor={item.flavor}
                      size="lg"
                      countedNumber={ch1Counted[item.key] ?? null}
                      onClick={() => handleTapCount(item.num, item.key)}
                    />
                  ))}
                </div>
              </div>

              <div className="sensei-big-op" aria-hidden="true">+</div>

              <div className="sensei-plate">
                <span className="sensei-plate-label">Group 2 ({equation.b})</span>
                <div className="sensei-cupcake-row">
                  {allItems.slice(equation.a).map((item) => (
                    <CupcakeSprite
                      key={item.key}
                      flavor={item.flavor}
                      size="lg"
                      countedNumber={ch1Counted[item.key] ?? null}
                      onClick={() => handleTapCount(item.num, item.key)}
                    />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="sensei-plate is-combined">
              <span className="sensei-plate-label">✨ All Together! ({total} Cupcakes!)</span>
              <div className="sensei-cupcake-row">
                {allItems.map((item) => (
                  <CupcakeSprite
                    key={item.key}
                    flavor={item.flavor}
                    size="lg"
                    countedNumber={item.num}
                    isHighlighted
                    onClick={() => handleTapCount(item.num, item.key)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sensei-equation-banner" aria-live="polite">
          <span className="eq-num is-a">{equation.a}</span>
          <span className="eq-op">+</span>
          <span className="eq-num is-b">{equation.b}</span>
          <span className="eq-op">=</span>
          <span className="eq-result">{merged ? total : '?'}</span>
        </div>

        <div className="sensei-controls">
          <button
            type="button"
            className="manga-action-btn is-primary"
            onClick={() => {
              const next = !merged
              setMerged(next)
              if (next) {
                playSfx('star', soundEnabled)
                speakAsMochi(
                  'secret-ch1-merge',
                  `Whoosh! ${equation.a} plus ${equation.b} equals ${total} cupcakes altogether!`,
                )
              } else {
                playSfx('tap', soundEnabled)
                setCh1Counted({})
              }
            }}
          >
            {merged ? '🔄 Split Plates Again' : '✨ Slide Together!'}
          </button>
        </div>
      </div>
    )
  }

  // ── CH 2: COUNTING ON & MAGIC 10-TRAY ──────────────────────────────────
  const renderCountOnTen = () => {
    const active = useTenBond && tenBond ? tenBond : equation
    const currentTotal = active.a + hoppedCount
    const isFull = hoppedCount >= active.b

    const handleHopOne = () => {
      if (hoppedCount < active.b) {
        const nextHop = hoppedCount + 1
        const nextNum = active.a + nextHop
        setHoppedCount(nextHop)
        playMusicalNote(COUNT_NOTES[(nextNum - 1) % COUNT_NOTES.length], { duration: 0.28 }, soundEnabled)
        if (nextHop === active.b) {
          playSfx('star', soundEnabled)
          speakAsMochi(
            `secret-ch2-done-${active.a}-${active.b}`,
            `${nextNum}! ${active.a} plus ${active.b} equals ${active.result}!`,
          )
        } else {
          playVoiceClip(`count-${nextNum}`, String(nextNum), {
            basePath: MANGA_AUDIO_BASE,
            rate: 0.95,
            pitch: 1.18,
          })
        }
      } else {
        setHoppedCount(0)
        playSfx('tap', soundEnabled)
      }
    }

    return (
      <div className="sensei-lab">
        <div className="sensei-mode-pills">
          <button
            type="button"
            className={`sensei-pill-btn ${!useTenBond ? 'is-active' : ''}`}
            onClick={() => {
              playSfx('tap', soundEnabled)
              setUseTenBond(false)
              setHoppedCount(0)
            }}
          >
            🐸 Count On: 6 + 3
          </button>
          <button
            type="button"
            className={`sensei-pill-btn ${useTenBond ? 'is-active' : ''}`}
            onClick={() => {
              playSfx('tap', soundEnabled)
              setUseTenBond(true)
              setHoppedCount(0)
            }}
          >
            🌟 Fill to 10: 7 + 3
          </button>
        </div>

        <div className="sensei-ten-tray-wrap">
          <div className="sensei-tray-header">
            <span>✨ Magic 10-Tray</span>
            <span className="sensei-tray-count-pill" aria-live="polite">
              {currentTotal} / 10 filled
            </span>
          </div>
          <div className={`manga-ten-frame ${currentTotal === 10 ? 'is-full-ten' : ''}`}>
            {Array.from({ length: 10 }, (_, idx) => {
              const isStart = idx < active.a
              const isHopped = idx >= active.a && idx < active.a + hoppedCount
              return (
                <div key={idx} className={`manga-ten-slot ${isStart || isHopped ? 'is-filled' : ''}`}>
                  {isStart && (
                    <CupcakeSprite
                      flavor={active.flavorA}
                      size="sm"
                      countedNumber={idx === active.a - 1 ? active.a : null}
                      onClick={() => {
                        playSfx('tap', soundEnabled)
                        speakAsMochi(`secret-ch2-start-${active.a}`, `Start at ${active.a}!`)
                      }}
                    />
                  )}
                  {isHopped && (
                    <CupcakeSprite
                      flavor={active.flavorB}
                      size="sm"
                      countedNumber={idx + 1}
                      isHighlighted
                      onClick={() => handleTapCount(idx + 1)}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="sensei-waiting-row">
          <span className="sensei-waiting-label">
            {isFull ? '🎉 All hopped in!' : `Waiting to hop in (${active.b - hoppedCount} left):`}
          </span>
          <div className="sensei-cupcake-row">
            {Array.from({ length: active.b - hoppedCount }, (_, i) => (
              <CupcakeSprite
                key={`wait-${i}`}
                flavor={active.flavorB}
                size="md"
                onClick={handleHopOne}
              />
            ))}
          </div>
        </div>

        <div className="sensei-equation-banner" aria-live="polite">
          <span className="eq-num is-a">{active.a}</span>
          <span className="eq-op">+</span>
          <span className="eq-num is-b">{active.b}</span>
          <span className="eq-op">=</span>
          <span className="eq-result">{isFull ? active.result : currentTotal}</span>
        </div>

        <div className="sensei-controls">
          <button
            type="button"
            className="manga-action-btn is-primary"
            onClick={handleHopOne}
          >
            {isFull
              ? '🔄 Replay Hop Counting'
              : `🐸 Hop Cupcake #${active.a + hoppedCount + 1}!`}
          </button>
        </div>
      </div>
    )
  }

  // ── CH 3: TAKE-AWAY GIFT BOX ───────────────────────────────────────────
  const renderTakeAwayBox = () => {
    const startTotal = equation.a
    const packedCount = packedIndices.length
    const leftCount = startTotal - packedCount

    const togglePack = (idx) => {
      setPackedIndices((prev) => {
        const exists = prev.includes(idx)
        const next = exists ? prev.filter((x) => x !== idx) : [...prev, idx]
        playSfx(exists ? 'tap' : 'correct', soundEnabled)
        const nextLeft = startTotal - next.length
        speakAsMochi(
          `secret-ch3-sub-${next.length}`,
          `${startTotal} minus ${next.length} equals ${nextLeft} left!`,
        )
        return next
      })
    }

    return (
      <div className="sensei-lab">
        <div className="sensei-plate is-shelf">
          <span className="sensei-plate-label">
            Tap any cupcake to pack or unpack! ({leftCount} left on shelf)
          </span>
          <div className="sensei-cupcake-row">
            {Array.from({ length: startTotal }, (_, idx) => {
              const isPacked = packedIndices.includes(idx)
              let brightNum = null
              if (!isPacked) {
                brightNum =
                  Array.from({ length: idx + 1 }, (_, k) => k).filter(
                    (k) => !packedIndices.includes(k),
                  ).length
              }
              return (
                <CupcakeSprite
                  key={idx}
                  flavor={equation.flavorA}
                  size="md"
                  isPacked={isPacked}
                  countedNumber={brightNum}
                  onClick={() => togglePack(idx)}
                />
              )
            })}
          </div>
        </div>

        <div className="sensei-giftbox-banner" aria-live="polite">
          <span>🎁 Gift Box holds: <strong>{packedCount}</strong></span>
          <span>🧁 Left on Shelf: <strong>{leftCount}</strong></span>
        </div>

        <div className="sensei-equation-banner" aria-live="polite">
          <span className="eq-num is-a">{startTotal}</span>
          <span className="eq-op is-minus">−</span>
          <span className="eq-num is-b">{packedCount}</span>
          <span className="eq-op">=</span>
          <span className="eq-result">{leftCount}</span>
        </div>

        <div className="sensei-controls">
          <button
            type="button"
            className="manga-action-btn is-secondary"
            onClick={() => {
              playSfx('tap', soundEnabled)
              setPackedIndices([5, 6])
              speakAsMochi(
                'secret-ch3-reset',
                'Start with 7, pack 2 away, and 5 stay! 7 minus 2 equals 5.',
              )
            }}
          >
            🎁 Reset 7 − 2 = 5
          </button>
          <button
            type="button"
            className="manga-action-btn is-primary"
            onClick={() => {
              const next = !showZeroTrick
              setShowZeroTrick(next)
              playSfx('star', soundEnabled)
              if (next) {
                speakAsMochi(
                  'secret-ch3-zero',
                  'Magic Zero Trick! 5 minus 0 is still 5! And 4 minus 4 leaves 0!',
                )
              }
            }}
          >
            {showZeroTrick ? '✨ Hide Zero Trick' : '✨ Magic Zero Trick!'}
          </button>
        </div>

        {showZeroTrick && (
          <div className="sensei-zero-card" role="status">
            <div><strong>5 − 0 = 5</strong> &rarr; Take away NONE, all 5 stay!</div>
            <div><strong>4 − 4 = 0</strong> &rarr; Take away ALL, zero are left!</div>
          </div>
        )}
      </div>
    )
  }

  // ── CH 4: PLUS OR MINUS DETECTIVE + BONUS TO 15 ────────────────────────
  const renderPlusMinusBonus = () => {
    const extras = equation.b
    const total = 10 + ch4ExtrasCounted

    return (
      <div className="sensei-lab">
        <div className="sensei-clue-grid">
          <button
            type="button"
            className="sensei-clue-card is-plus"
            onClick={() => {
              playSfx('correct', soundEnabled)
              speakAsMochi(
                'secret-ch4-plus-clue',
                'PLUS clue! Words like MORE, BAKE MORE, and ALTOGETHER mean ADD!',
              )
            }}
          >
            <span className="clue-symbol">+</span>
            <strong>PLUS (+) Clues</strong>
            <span>“Bake more”, “arrive”, “altogether” &rarr; Number gets BIGGER!</span>
          </button>

          <button
            type="button"
            className="sensei-clue-card is-minus"
            onClick={() => {
              playSfx('tap', soundEnabled)
              speakAsMochi(
                'secret-ch4-minus-clue',
                'MINUS clue! Words like EATEN, GIFTED, and LEFT mean SUBTRACT!',
              )
            }}
          >
            <span className="clue-symbol">−</span>
            <strong>MINUS (−) Clues</strong>
            <span>“Eaten”, “packed away”, “left” &rarr; Number gets SMALLER!</span>
          </button>
        </div>

        <div className="sensei-bonus-stage">
          <div className="sensei-bonus-heading">
            🌟 Fiesta Bonus Trick: Full 10-Tray + Extras!
          </div>
          <div className="sensei-ten-plus-row">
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
                  <CupcakeSprite key={i} flavor={equation.flavorA} size="xs" isInteractive={false} />
                ))}
              </div>
              <span className="mini-ten-label">FULL TRAY = 10!</span>
            </button>

            <div className="sensei-big-op" aria-hidden="true">+</div>

            <div className="sensei-extras-plate">
              <span className="sensei-plate-label">Tap extras to count on from 10!</span>
              <div className="sensei-cupcake-row">
                {Array.from({ length: extras }, (_, i) => {
                  const num = 10 + i + 1
                  const active = i < ch4ExtrasCounted
                  return (
                    <CupcakeSprite
                      key={i}
                      flavor={equation.flavorB}
                      size="lg"
                      countedNumber={active ? num : null}
                      isHighlighted={active}
                      onClick={() => {
                        setCh4ExtrasCounted(i + 1)
                        handleTapCount(num)
                      }}
                    />
                  )
                })}
              </div>
            </div>
          </div>

          <div className="sensei-equation-banner" aria-live="polite">
            <span className="eq-num is-a">10</span>
            <span className="eq-op">+</span>
            <span className="eq-num is-b">{extras}</span>
            <span className="eq-op">=</span>
            <span className="eq-result">{ch4ExtrasCounted === extras ? 13 : total}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section className="sensei-secret-page" aria-label={pageTitle}>
      <div className="sensei-secret-header">
        <img
          src={mochi.avatar}
          alt="Professor Mochi"
          className="sensei-avatar-img"
        />
        <div className="sensei-header-copy">
          <span className="sensei-kicker">✨ SENSEI&apos;S SECRET RECIPE</span>
          <h2 className="sensei-title">{pageTitle}</h2>
          <p className="sensei-intro">{intro}</p>
        </div>
        <button
          type="button"
          className="manga-speak-pill"
          onClick={() => speakAsMochi(`secret-${page.id}-full`, `${pageTitle}. ${intro} ${tip}`)}
          aria-label={`Listen to ${pageTitle}`}
        >
          🔊 Listen
        </button>
      </div>

      <div className="sensei-rule-ribbon">{ruleTitle}</div>

      {secretKind === 'putting-together' && renderPuttingTogether()}
      {secretKind === 'count-on-ten' && renderCountOnTen()}
      {secretKind === 'take-away-box' && renderTakeAwayBox()}
      {secretKind === 'plus-or-minus-bonus' && renderPlusMinusBonus()}

      <div className="sensei-tip-box">
        <span aria-hidden="true">💡</span>
        <p>{tip}</p>
      </div>
    </section>
  )
}

export default SenseiSecretBoard
