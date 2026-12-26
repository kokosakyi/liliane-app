import { useEffect, useMemo, useState } from 'react'
import { PORTAL_CATEGORIES, PORTAL_MODULES } from '../utils/portalConfig'
import {
  MATH_TRACK,
  READING_TRACK,
  STICKER_CATALOG,
  STUDY_BUDDIES,
} from '../utils/curriculumData'
import {
  getMathBuildersStars,
  getTotalStars,
  getUnlockedStickers,
  getWorldStars,
  isDailyPracticeDoneToday,
} from '../utils/storage'
import { playSfx } from '../utils/soundManager'
import './PortalHub.css'

function PortalHub({
  profile,
  soundEnabled = true,
  onEnterPortal,
  onStartDailyPractice,
  onOpenStickers,
}) {
  const [openingDoor, setOpeningDoor] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')

  const activeBuddy =
    STUDY_BUDDIES.find((b) => b.id === profile?.buddyId) || STUDY_BUDDIES[0]
  const dailyDone = isDailyPracticeDoneToday(profile)
  const totalStars = getTotalStars(profile)
  const unlockedStickers = getUnlockedStickers(totalStars)

  const visibleDoors = useMemo(() => {
    if (activeCategory === 'all') return PORTAL_MODULES
    return PORTAL_MODULES.filter((d) => d.category === activeCategory)
  }, [activeCategory])

  useEffect(() => {
    if (!openingDoor) return undefined
    const timer = window.setTimeout(() => {
      onEnterPortal?.(openingDoor)
    }, 500)
    return () => window.clearTimeout(timer)
  }, [openingDoor, onEnterPortal])

  const getDoorStars = (doorId) => {
    if (doorId === 'math') {
      const legacyStars = MATH_TRACK.reduce(
        (sum, n) => sum + (profile?.nodeProgress?.[n.id]?.stars || 0),
        0,
      )
      return legacyStars + getMathBuildersStars(profile) + getWorldStars(profile, 'mangaMath')
    }
    if (doorId === 'reading') {
      const pathStars = READING_TRACK.reduce(
        (sum, n) => sum + (profile?.nodeProgress?.[n.id]?.stars || 0),
        0,
      )
      return pathStars + getWorldStars(profile, 'readingBuilders') + getWorldStars(profile, 'spellJam')
    }
    if (doorId === 'chess') {
      return Object.values(profile?.chessProgress?.completedChapters || {}).reduce(
        (sum, s) => sum + (s || 0),
        0,
      )
    }
    if (doorId === 'puzzles') {
      const sliderStars = Object.values(profile?.sliderProgress?.solvedPuzzles || {}).reduce(
        (sum, item) => sum + (item?.stars || 0),
        0,
      )
      return sliderStars + getWorldStars(profile, 'arcade')
    }
    return getWorldStars(profile, doorId)
  }

  const handleDoorClick = (door) => {
    if (openingDoor) return
    playSfx('portal', soundEnabled)

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      onEnterPortal?.(door)
      return
    }

    setOpeningDoor(door)
  }

  return (
    <div className="portal-hub">
      {/* Compact Top Greeting & Hero Quick-Action Strip */}
      <div className="portal-hub-topbar">
        <div className="portal-greeting-pill">
          <img
            src={activeBuddy.avatar}
            alt={activeBuddy.name}
            className="portal-buddy-avatar"
          />
          <div className="portal-greeting-copy">
            <h1 className="portal-greeting-title">
              Hi {profile?.childName || 'Explorer'}! Pick a magic door!
            </h1>
          </div>
        </div>

        <div className="portal-hero-actions">
          <button
            type="button"
            className={`portal-hero-btn portal-daily-btn ${dailyDone ? 'is-done' : ''}`}
            onClick={() => {
              if (openingDoor) return
              playSfx('tap', soundEnabled)
              onStartDailyPractice?.()
            }}
          >
            <span className="phb-icon">{dailyDone ? '✅' : '⚡'}</span>
            <span className="phb-label">
              {dailyDone ? 'Daily Done!' : 'Daily'}
            </span>
            {!dailyDone && <span className="phb-bonus">+3 ⭐</span>}
          </button>

          <button
            type="button"
            className="portal-hero-btn portal-stickers-btn"
            onClick={() => {
              if (openingDoor) return
              playSfx('tap', soundEnabled)
              onOpenStickers?.()
            }}
          >
            <span className="phb-icon">⭐</span>
            <span className="phb-label">
              Stickers ({unlockedStickers.length}/{STICKER_CATALOG.length})
            </span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="portal-category-bar" role="tablist" aria-label="Filter magic doors">
        {PORTAL_CATEGORIES.map((cat) => {
          const count =
            cat.id === 'all'
              ? PORTAL_MODULES.length
              : PORTAL_MODULES.filter((d) => d.category === cat.id).length
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`portal-cat-pill ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => {
                playSfx('tap', soundEnabled)
                setActiveCategory(cat.id)
              }}
            >
              <span aria-hidden="true">{cat.icon}</span>
              <span>{cat.label}</span>
              <span className="portal-cat-count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Arched 3D Storybook Portal Doors */}
      <div className="portal-doors-grid">
        {visibleDoors.map((door) => {
          const isOpening = openingDoor?.id === door.id
          const starCount = getDoorStars(door.id)

          return (
            <button
              key={door.id}
              type="button"
              className={`portal-door-card ${isOpening ? 'is-opening' : ''}`}
              style={{
                '--portal-glow-1': door.glowPrimary,
                '--portal-glow-2': door.glowSecondary,
                '--portal-accent-bg': door.accentBg,
                '--door-wood': door.woodTint || '#6b4226',
                '--door-wood-light': door.woodLight || '#8c5a37',
                '--door-trim': door.trimTint || '#f6c453',
              }}
              aria-label={`Enter ${door.worldTitle}`}
              disabled={Boolean(openingDoor)}
              onClick={() => handleDoorClick(door)}
            >
              <div className="portal-arch-frame">
                {/* Layer 1: Glowing Magical World Behind the Door */}
                <div className="portal-vortex" aria-hidden="true">
                  <img
                    src={door.vortexImage}
                    alt=""
                    className="portal-vortex-img"
                  />
                  <div className="portal-vortex-swirl" />
                  <div className="portal-vortex-glow" />
                  <span className="portal-vortex-icon">{door.icon}</span>
                </div>

                {/* Layer 2: Hinged 3D Door Leaf */}
                <div className="portal-door-leaf" aria-hidden="true">
                  {door.doorImage ? (
                    <img
                      src={door.doorImage}
                      alt=""
                      className="portal-door-img"
                    />
                  ) : (
                    <div className="portal-crafted-door">
                      <div className="pcd-planks" />
                      <div className="pcd-arch-trim" />
                      <div className="pcd-hinge pcd-hinge-top" />
                      <div className="pcd-hinge pcd-hinge-bot" />

                      <div className="pcd-window">
                        <img
                          src={door.vortexImage}
                          alt=""
                          className="pcd-window-img"
                        />
                        <div className="pcd-window-glow" />
                      </div>

                      <div className="pcd-decor-row">
                        {door.decorBadges?.map((b, i) => (
                          <span key={i} className="pcd-decor-badge">
                            {b}
                          </span>
                        ))}
                      </div>

                      <div className="pcd-medallion">{door.emblem}</div>
                      <div className="pcd-knob" />
                    </div>
                  )}
                  <div className="portal-door-rim-glow" />
                </div>
              </div>

              {/* Layer 3: Storybook Nameplate */}
              <div className="portal-nameplate">
                <span className="portal-nameplate-icon" aria-hidden="true">
                  {door.icon}
                </span>
                <span className="portal-nameplate-title">{door.title}</span>
                <span className="portal-nameplate-stars">
                  {starCount > 0 ? `⭐ ${starCount}` : 'NEW'}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Portal Burst Transition Overlay when Entering a Door */}
      {openingDoor && (
        <div
          className="portal-zoom-overlay"
          style={{
            '--portal-glow-1': openingDoor.glowPrimary,
            '--portal-glow-2': openingDoor.glowSecondary,
          }}
          aria-hidden="true"
        >
          <div className="portal-zoom-ring" />
          <div className="portal-zoom-core">
            <span className="portal-zoom-icon">{openingDoor.icon}</span>
            <span className="portal-zoom-label">{openingDoor.worldTitle}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default PortalHub
