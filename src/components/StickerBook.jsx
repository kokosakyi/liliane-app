import { useMemo, useState } from 'react'
import { STICKER_CATALOG } from '../utils/curriculumData'
import { getNextStickerToUnlock, getTotalStars } from '../utils/storage'
import { playSfx, speakText } from '../utils/soundManager'

function StickerBook({ appState, soundEnabled = true, onBack }) {
  const [selectedSticker, setSelectedSticker] = useState(null)
  const [activeCategory, setActiveCategory] = useState('All')

  const totalStars = getTotalStars(appState)
  const unlockedCount = STICKER_CATALOG.filter((s) => totalStars >= s.starsRequired).length
  const nextSticker = getNextStickerToUnlock(totalStars)

  const categories = useMemo(() => {
    const unique = [...new Set(STICKER_CATALOG.map((s) => s.category))]
    return ['All', ...unique]
  }, [])

  const visibleStickers = useMemo(() => {
    if (activeCategory === 'All') return STICKER_CATALOG
    return STICKER_CATALOG.filter((s) => s.category === activeCategory)
  }, [activeCategory])

  const visibleUnlocked = visibleStickers.filter((s) => totalStars >= s.starsRequired).length

  const handleStickerClick = (sticker, isUnlocked) => {
    if (!isUnlocked) return
    playSfx('tap', soundEnabled)
    setSelectedSticker(sticker)
  }

  return (
    <div className="sticker-book-section">
      <div className="section-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="section-title">⭐ {appState.childName}’s Sticker Book</h2>
        <div className="score-badge">
          {unlockedCount}/{STICKER_CATALOG.length}
        </div>
      </div>

      {/* Progress to Next Sticker */}
      <div className="sticker-progress-banner">
        {nextSticker ? (
          <>
            <div className="sticker-next-text">
              Earn <strong>{nextSticker.starsRequired - totalStars} more ⭐</strong> to unlock{' '}
              <strong>{nextSticker.name}</strong>!
            </div>
            <div className="sticker-progress-bar-bg">
              <div
                className="sticker-progress-bar-fill"
                style={{
                  width: `${Math.min(100, Math.round((totalStars / nextSticker.starsRequired) * 100))}%`,
                }}
              />
            </div>
          </>
        ) : (
          <div className="sticker-next-text">
            🎉 Amazing! You have unlocked every single sticker in the album!
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div
        className="continent-filter"
        role="tablist"
        aria-label="Filter stickers by category"
        style={{ marginBottom: '10px', flexWrap: 'wrap' }}
      >
        {categories.map((cat) => {
          const catItems = cat === 'All' ? STICKER_CATALOG : STICKER_CATALOG.filter((s) => s.category === cat)
          const catUnlocked = catItems.filter((s) => totalStars >= s.starsRequired).length
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`continent-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setActiveCategory(cat)
              }}
            >
              {cat} ({catUnlocked}/{catItems.length})
            </button>
          )
        })}
      </div>

      {/* Selected Sticker Fact Spotlight */}
      {selectedSticker && (
        <div className="sticker-spotlight-card">
          <div className="spotlight-emoji">{selectedSticker.emoji}</div>
          <div className="spotlight-info">
            <div className="spotlight-title">
              {selectedSticker.name}{' '}
              <span className="spotlight-cat">{selectedSticker.category}</span>
            </div>
            <p className="spotlight-fact">{selectedSticker.fact}</p>
          </div>
          <button
            type="button"
            className="btn-icon-speaker"
            onClick={() => speakText(`${selectedSticker.name}. ${selectedSticker.fact}`)}
            title="Read sticker fact aloud"
            aria-label={`Read fact about ${selectedSticker.name}`}
          >
            🔊
          </button>
        </div>
      )}

      {/* Grid of Stickers */}
      <div style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: '6px' }}>
        Showing {visibleUnlocked}/{visibleStickers.length} unlocked in {activeCategory}
      </div>
      <div className="sticker-grid">
        {visibleStickers.map((sticker) => {
          const isUnlocked = totalStars >= sticker.starsRequired
          const isSelected = selectedSticker?.id === sticker.id

          return (
            <button
              key={sticker.id}
              type="button"
              className={`sticker-card ${isUnlocked ? 'sticker-unlocked' : 'sticker-locked'} ${
                isSelected ? 'sticker-selected' : ''
              }`}
              onClick={() => handleStickerClick(sticker, isUnlocked)}
              disabled={!isUnlocked}
            >
              <div className="sticker-emoji">{isUnlocked ? sticker.emoji : '🔒'}</div>
              <div className="sticker-name">{isUnlocked ? sticker.name : '???'}</div>
              <div className="sticker-req">
                {isUnlocked ? '✨ Collected' : `Needs ${sticker.starsRequired} ⭐`}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default StickerBook
