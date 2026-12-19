import { useMemo, useState } from 'react'
import { playSfx, speakText } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const CARD_BACK_IMAGE = '/assets/nano/mem-card-back.png'

const THEMES = [
  {
    id: 'dinos',
    label: '🦕 Dinos',
    hasImages: true,
    pairs: [
      { word: 'T-Rex', image: '/assets/nano/dino-trex.png' },
      { word: 'Bronto', image: '/assets/nano/dino-brachiosaurus.png' },
      { word: 'Ptera', image: '/assets/nano/dino-pteranodon.png' },
      { word: 'Spino', image: '/assets/nano/dino-spinosaurus.png' },
      { word: 'Ankylo', image: '/assets/nano/dino-ankylosaurus.png' },
      { word: 'Raptor', image: '/assets/nano/dino-velociraptor.png' },
      { word: 'Tricera', image: '/assets/nano/dino-triceratops.png' },
      { word: 'Stego', image: '/assets/nano/dino-stegosaurus.png' },
    ],
  },
  {
    id: 'space',
    label: '🚀 Space',
    hasImages: true,
    pairs: [
      { word: 'Rocket', image: '/assets/nano/mem-space-rocket.png' },
      { word: 'Saturn', image: '/assets/nano/mem-space-saturn.png' },
      { word: 'Moon', image: '/assets/nano/mem-space-moon.png' },
      { word: 'Sun', image: '/assets/nano/mem-space-sun.png' },
      { word: 'Star', image: '/assets/nano/mem-space-star.png' },
      { word: 'Comet', image: '/assets/nano/mem-space-comet.png' },
      { word: 'UFO', image: '/assets/nano/mem-space-ufo.png' },
      { word: 'Earth', image: '/assets/nano/mem-space-earth.png' },
    ],
  },
  {
    id: 'phonics',
    label: '🔤 Phonics',
    hasImages: true,
    pairs: [
      { word: 'cat', image: '/assets/nano/mem-phonics-cat.png' },
      { word: 'dog', image: '/assets/nano/mem-phonics-dog.png' },
      { word: 'frog', image: '/assets/nano/mem-phonics-frog.png' },
      { word: 'star', image: '/assets/nano/mem-space-star.png' },
      { word: 'bee', image: '/assets/nano/mem-phonics-bee.png' },
      { word: 'apple', image: '/assets/nano/mem-phonics-apple.png' },
      { word: 'fish', image: '/assets/nano/mem-phonics-fish.png' },
      { word: 'moon', image: '/assets/nano/mem-space-moon.png' },
    ],
  },
  {
    id: 'math',
    label: '➕ Math Pairs',
    hasImages: false,
    pairs: [
      ['2 + 3', '5'],
      ['4 + 4', '8'],
      ['6 + 3', '9'],
      ['5 + 5', '10'],
      ['7 − 3', '4'],
      ['9 − 2', '7'],
      ['3 + 3', '6'],
      ['10 − 8', '2'],
    ],
  },
]

function buildDeck(themeId, pairCount, matchMode) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0]
  const chosen = theme.pairs.slice(0, pairCount)
  const cards = []

  chosen.forEach((pair, idx) => {
    if (theme.hasImages) {
      if (matchMode === 'pic-pic') {
        cards.push({ id: `${idx}-a`, pairId: idx, kind: 'image', image: pair.image, word: pair.word })
        cards.push({ id: `${idx}-b`, pairId: idx, kind: 'image', image: pair.image, word: pair.word })
      } else {
        cards.push({ id: `${idx}-a`, pairId: idx, kind: 'image', image: pair.image, word: pair.word })
        cards.push({ id: `${idx}-b`, pairId: idx, kind: 'word', word: pair.word })
      }
    } else {
      const [a, b] = pair
      cards.push({ id: `${idx}-a`, pairId: idx, kind: 'text', label: a })
      cards.push({ id: `${idx}-b`, pairId: idx, kind: 'text', label: b })
    }
  })

  // Fisher-Yates shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

function MemoryMatch({ soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [themeId, setThemeId] = useState('dinos')
  const [pairCount, setPairCount] = useState(6)
  const [matchMode, setMatchMode] = useState('pic-word') // 'pic-word' | 'pic-pic'
  const [deckSeed, setDeckSeed] = useState(0)
  const [flippedIds, setFlippedIds] = useState([])
  const [matchedPairs, setMatchedPairs] = useState([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  const activeTheme = THEMES.find((t) => t.id === themeId) || THEMES[0]
  const cards = useMemo(
    () => buildDeck(themeId, pairCount, matchMode),
    [themeId, pairCount, matchMode, deckSeed],
  )
  const isWon = matchedPairs.length === pairCount

  const restart = (
    nextTheme = themeId,
    nextPairs = pairCount,
    nextMode = matchMode,
  ) => {
    playSfx('tap', soundEnabled)
    setThemeId(nextTheme)
    setPairCount(nextPairs)
    setMatchMode(nextMode)
    setDeckSeed((s) => s + 1)
    setFlippedIds([])
    setMatchedPairs([])
    setMoves(0)
    setLocked(false)
  }

  const handleFlip = (card) => {
    if (locked || isWon) return
    if (flippedIds.includes(card.id) || matchedPairs.includes(card.pairId)) return

    playSfx('tap', soundEnabled)
    if (card.kind === 'word' && soundEnabled) {
      speakText(card.word)
    }

    const nextFlipped = [...flippedIds, card.id]
    setFlippedIds(nextFlipped)

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [c1, c2] = nextFlipped.map((id) => cards.find((c) => c.id === id))
      if (c1.pairId === c2.pairId) {
        playSfx('correct', soundEnabled)
        const nextMatched = [...matchedPairs, c1.pairId]
        setMatchedPairs(nextMatched)
        setFlippedIds([])
        if (nextMatched.length === pairCount) {
          playSfx('fanfare', soundEnabled)
          onRecordWorldProgress?.('arcade', {
            activityId: `memory-${themeId}-${pairCount}`,
            earnedStars: pairCount === 8 ? 3 : 2,
          })
        }
      } else {
        setLocked(true)
        setTimeout(() => {
          setFlippedIds([])
          setLocked(false)
        }, 780)
      }
    }
  }

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Arcade
        </button>
        <h2 className="mod-title">🃏 Memory Card Match</h2>
        <span className="mod-stat-pill">Moves: {moves}</span>
      </div>

      <div className="mod-panel">
        <div className="mod-row mod-row-between">
          <div className="mod-tabs">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`mod-tab ${themeId === t.id ? 'active' : ''}`}
                onClick={() => restart(t.id, pairCount, matchMode)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mod-row">
            {activeTheme.hasImages && (
              <>
                <button
                  type="button"
                  className={`mod-choice-btn ${matchMode === 'pic-word' ? 'is-active' : ''}`}
                  style={{ fontSize: '0.84rem', padding: '6px 10px' }}
                  onClick={() => restart(themeId, pairCount, 'pic-word')}
                >
                  🔤 Pic + Word
                </button>
                <button
                  type="button"
                  className={`mod-choice-btn ${matchMode === 'pic-pic' ? 'is-active' : ''}`}
                  style={{ fontSize: '0.84rem', padding: '6px 10px' }}
                  onClick={() => restart(themeId, pairCount, 'pic-pic')}
                >
                  🖼️ Pic + Pic
                </button>
              </>
            )}
            <button
              type="button"
              className={`mod-choice-btn ${pairCount === 6 ? 'is-active' : ''}`}
              style={{ fontSize: '0.84rem', padding: '6px 10px' }}
              onClick={() => restart(themeId, 6, matchMode)}
            >
              3×4
            </button>
            <button
              type="button"
              className={`mod-choice-btn ${pairCount === 8 ? 'is-active' : ''}`}
              style={{ fontSize: '0.84rem', padding: '6px 10px' }}
              onClick={() => restart(themeId, 8, matchMode)}
            >
              4×4
            </button>
          </div>
        </div>

        {isWon && (
          <div className="mod-banner is-success">
            <span>
              🏆 Matched all {pairCount} pairs in {moves} moves! (+{pairCount === 8 ? 3 : 2} ⭐)
            </span>
            <button type="button" className="btn btn-yellow btn-small" onClick={() => restart()}>
              Play Again
            </button>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 10,
            maxWidth: pairCount === 8 ? 490 : 540,
            width: '100%',
            margin: '0 auto',
          }}
        >
          {cards.map((card) => {
            const revealed =
              flippedIds.includes(card.id) || matchedPairs.includes(card.pairId)
            const matched = matchedPairs.includes(card.pairId)
            const isImgFront = revealed && card.kind === 'image'

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(card)}
                aria-label={
                  revealed
                    ? card.kind === 'image'
                      ? `${card.word} picture`
                      : card.word || card.label
                    : 'Hidden memory card'
                }
                style={{
                  position: 'relative',
                  aspectRatio: '1',
                  padding: 0,
                  overflow: 'hidden',
                  borderRadius: 16,
                  border: matched
                    ? '3px solid #4ade80'
                    : revealed
                      ? '3px solid #ffd93d'
                      : '3px solid rgba(255,255,255,0.65)',
                  background: matched
                    ? 'rgba(74, 222, 128, 0.25)'
                    : revealed
                      ? '#ffffff'
                      : '#4c1d95',
                  color: '#0f172a',
                  boxShadow: matched
                    ? '0 0 14px rgba(74, 222, 128, 0.55)'
                    : '0 4px 10px rgba(0, 0, 0, 0.24)',
                  cursor: matched ? 'default' : 'pointer',
                  fontFamily: 'var(--font-playful)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {!revealed ? (
                  <img
                    src={CARD_BACK_IMAGE}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : isImgFront ? (
                  <img
                    src={card.image}
                    alt={card.word}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <span
                    style={{
                      fontSize: card.kind === 'word' ? '1.35rem' : '1.45rem',
                      fontWeight: 700,
                      padding: 6,
                      textAlign: 'center',
                      lineHeight: 1.15,
                    }}
                  >
                    {card.word || card.label}
                  </span>
                )}

                {matched && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 5,
                      right: 5,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#22c55e',
                      color: '#ffffff',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.28)',
                    }}
                  >
                    ✓
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default MemoryMatch
