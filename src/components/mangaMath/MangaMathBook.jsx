import { useCallback, useEffect, useRef, useState } from 'react'
import { MANGA_AUDIO_BASE, MANGA_BOOK_META, MANGA_CHAPTERS } from '../../utils/mangaMathData'
import { playSfx, playVoiceClip, stopVoice } from '../../utils/soundManager'
import SenseiSecretBoard from './SenseiSecretBoard'
import MangaChallengeBoard from './MangaChallengeBoard'
import './MangaMathBook.css'

const PAGE_LABELS = ['Story', "Sensei's Secret", 'Big Order', 'Play!']

function MangaMathBook({
  profile,
  soundEnabled = true,
  onRecordWorldProgress,
  onBack,
}) {
  const [activeChapterId, setActiveChapterId] = useState(null)
  const [pageIdx, setPageIdx] = useState(0)
  const [autoRead, setAutoRead] = useState(true)
  const [activeBubbleKey, setActiveBubbleKey] = useState(null)
  const sequenceTokenRef = useRef(0)

  const mangaProgress = profile?.worldProgress?.mangaMath || {}
  const completedMap = mangaProgress.completed || {}
  const totalBookStars = MANGA_CHAPTERS.reduce(
    (sum, ch) => sum + (Number(completedMap[ch.id]) || 0),
    0,
  )
  const maxBookStars = MANGA_CHAPTERS.length * 3
  const completedChaptersCount = MANGA_CHAPTERS.filter(
    (ch) => (Number(completedMap[ch.id]) || 0) > 0,
  ).length
  const isMasterChef = completedChaptersCount === MANGA_CHAPTERS.length

  const chapterIndex = MANGA_CHAPTERS.findIndex((c) => c.id === activeChapterId)
  const activeChapter = chapterIndex >= 0 ? MANGA_CHAPTERS[chapterIndex] : null
  const activePage = activeChapter ? activeChapter.pages[pageIdx] : null

  const cancelReading = useCallback(() => {
    sequenceTokenRef.current += 1
    setActiveBubbleKey(null)
    stopVoice()
  }, [])

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      sequenceTokenRef.current += 1
      stopVoice()
    }
  }, [])

  const speakBubble = useCallback(
    (bubble, key) => {
      sequenceTokenRef.current += 1
      const myToken = sequenceTokenRef.current
      const cast = MANGA_BOOK_META.cast[bubble.speaker] || MANGA_BOOK_META.cast.narrator
      setActiveBubbleKey(key)
      playSfx('tap', soundEnabled)
      playVoiceClip(key, bubble.text, {
        basePath: MANGA_AUDIO_BASE,
        ...cast.voice,
        onEnd: () => {
          if (sequenceTokenRef.current === myToken) setActiveBubbleKey(null)
        },
        onBlocked: () => {
          if (sequenceTokenRef.current === myToken) setActiveBubbleKey(null)
        },
      })
    },
    [soundEnabled],
  )

  // Read all bubbles on a manga page sequentially with active highlight
  const readPageAloud = useCallback(
    (page) => {
      if (!page) return
      sequenceTokenRef.current += 1
      const myToken = sequenceTokenRef.current
      stopVoice()

      if (page.type === 'sensei-secret') {
        const mochi = MANGA_BOOK_META.cast.mochi
        playVoiceClip(
          `secret-${page.id}-intro`,
          `${page.pageTitle}. ${page.intro}`,
          {
            basePath: MANGA_AUDIO_BASE,
            ...mochi.voice,
          },
        )
        return
      }

      if (page.type === 'challenge') {
        return
      }

      const items = []
      if (page.type === 'manga-spread') {
        page.panels.forEach((panel, pIdx) => {
          panel.bubbles.forEach((bubble, bIdx) => {
            items.push({
              key: `${panel.id}-b-${bIdx}`,
              bubble,
              panelNum: pIdx + 1,
            })
          })
        })
      } else if (page.type === 'manga-twist' && page.panel) {
        page.panel.bubbles.forEach((bubble, bIdx) => {
          items.push({
            key: `${page.panel.id}-b-${bIdx}`,
            bubble,
          })
        })
      }

      if (items.length === 0) return

      const speakIndex = (idx) => {
        if (sequenceTokenRef.current !== myToken) return
        if (idx >= items.length) {
          setActiveBubbleKey(null)
          return
        }
        const item = items[idx]
        const cast = MANGA_BOOK_META.cast[item.bubble.speaker] || MANGA_BOOK_META.cast.narrator
        setActiveBubbleKey(item.key)

        playVoiceClip(item.key, item.bubble.text, {
          basePath: MANGA_AUDIO_BASE,
          ...cast.voice,
          onEnd: () => {
            if (sequenceTokenRef.current === myToken) {
              window.setTimeout(() => speakIndex(idx + 1), 240)
            }
          },
          onBlocked: () => {
            if (sequenceTokenRef.current === myToken) {
              setActiveBubbleKey(null)
            }
          },
        })
      }

      speakIndex(0)
    },
    [],
  )

  // Auto-read when switching story/secret pages if enabled
  useEffect(() => {
    if (!activePage) return
    if (!autoRead) {
      cancelReading()
      return
    }
    if (activePage.type === 'challenge') {
      cancelReading()
      return
    }
    const timer = window.setTimeout(() => {
      readPageAloud(activePage)
    }, 260)
    return () => {
      window.clearTimeout(timer)
      cancelReading()
    }
  }, [activeChapterId, pageIdx, autoRead])

  // Keyboard arrow navigation inside reader
  useEffect(() => {
    if (!activeChapter) return
    const handleKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (e.key === 'ArrowRight' && pageIdx < activeChapter.pages.length - 1) {
        playSfx('tap', soundEnabled)
        setPageIdx((p) => p + 1)
      } else if (e.key === 'ArrowLeft' && pageIdx > 0) {
        playSfx('tap', soundEnabled)
        setPageIdx((p) => p - 1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeChapter, pageIdx, soundEnabled])

  const openChapter = (chapterId) => {
    cancelReading()
    playSfx('portal', soundEnabled)
    setActiveChapterId(chapterId)
    setPageIdx(0)
  }

  const closeChapterToCover = () => {
    cancelReading()
    playSfx('tap', soundEnabled)
    setActiveChapterId(null)
    setPageIdx(0)
  }

  const handleCompleteChapter = (chapterId, earnedStars) => {
    onRecordWorldProgress?.('mangaMath', {
      activityId: chapterId,
      earnedStars,
    })
  }

  // Helper to render a single Manga Panel (standard full illustration OR duo reaction split-panel)
  const renderMangaPanel = (panel, panelNumber, isPrimaryLcp = false) => {
    const isDuo = panel.panelKind === 'duo-reaction'

    return (
      <article
        key={panel.id}
        className={`manga-panel-frame ${panel.layout === 'wide' ? 'is-wide' : 'is-feature'}`}
      >
        <div className="manga-panel-art-box">
          <span className="manga-panel-number" aria-label={`Panel ${panelNumber}`}>
            {panelNumber}
          </span>

          {panel.sfx && (
            <span
              className="manga-sfx-stamp"
              style={{ '--sfx-color': panel.sfxColor || '#ec4899' }}
              aria-hidden="true"
            >
              {panel.sfx}
            </span>
          )}

          {isDuo ? (
            <div className="manga-duo-split">
              <div className="manga-duo-half is-left">
                <img
                  src={panel.leftImage}
                  alt={panel.leftAlt}
                  fetchpriority={isPrimaryLcp ? 'high' : undefined}
                />
                {panel.leftTag && <span className="manga-duo-tag">{panel.leftTag}</span>}
              </div>
              {panel.centerBadge && (
                <span className="manga-duo-burst" aria-hidden="true">
                  {panel.centerBadge}
                </span>
              )}
              <div className="manga-duo-half is-right">
                <img
                  src={panel.rightImage}
                  alt={panel.rightAlt}
                />
                {panel.rightTag && <span className="manga-duo-tag">{panel.rightTag}</span>}
              </div>
            </div>
          ) : (
            <img
              src={panel.image}
              alt={panel.alt}
              className="manga-panel-img"
              fetchpriority={isPrimaryLcp ? 'high' : undefined}
            />
          )}
        </div>

        <div className="manga-bubbles-stack">
          {panel.bubbles.map((bubble, bIdx) => {
            const key = `${panel.id}-b-${bIdx}`
            const cast = MANGA_BOOK_META.cast[bubble.speaker] || MANGA_BOOK_META.cast.narrator
            const isSpeaking = activeBubbleKey === key
            const isNarrator = bubble.speaker === 'narrator'

            return (
              <button
                key={key}
                type="button"
                className={`manga-speech-bubble ${isNarrator ? 'is-narrator' : `is-${bubble.speaker}`} ${
                  isSpeaking ? 'is-speaking' : ''
                }`}
                style={{
                  '--bubble-accent': cast.accent,
                  '--bubble-bg': cast.bubbleBg,
                }}
                onClick={() => speakBubble(bubble, key)}
                aria-label={`${cast.name} says: ${bubble.text}. Tap to listen.`}
              >
                {!isNarrator && cast.avatar && (
                  <img
                    src={cast.avatar}
                    alt=""
                    aria-hidden="true"
                    className="manga-bubble-avatar"
                  />
                )}
                <div className="manga-bubble-body">
                  {!isNarrator && <span className="manga-bubble-speaker">{cast.name}</span>}
                  <span className="manga-bubble-text">{bubble.text}</span>
                </div>
                <span className="manga-bubble-audio" aria-hidden="true">
                  {isSpeaking ? '🔊' : '🔈'}
                </span>
              </button>
            )
          })}
        </div>
      </article>
    )
  }

  // ── BOOK COVER & CHAPTER SELECT VIEW ───────────────────────────────────
  if (!activeChapter) {
    const nextSuggestedChapter =
      MANGA_CHAPTERS.find((ch) => (Number(completedMap[ch.id]) || 0) === 0) || MANGA_CHAPTERS[0]

    return (
      <div className="manga-book-shell">
        <div className="manga-top-bar">
          <button
            type="button"
            className="btn btn-back btn-small"
            onClick={() => {
              cancelReading()
              playSfx('tap', soundEnabled)
              onBack?.()
            }}
          >
            ◀ Math World
          </button>

          <div className="manga-top-title">
            <span aria-hidden="true">📘</span>
            <span>Manga Math Book</span>
          </div>

          <span className="manga-stars-pill" title="Stars earned in Magical Bakery Math">
            ⭐ {totalBookStars} / {maxBookStars}
          </span>
        </div>

        {/* HERO MANGA BOOK COVER */}
        <section className="manga-cover-hero" aria-label="Book Cover">
          <div className="manga-cover-art-wrap">
            <img
              src={MANGA_BOOK_META.coverImage}
              alt="Liliane holding rainbow cupcakes beside calico cat chef Professor Mochi inside the sunlit Magical Cupcake Bakery."
              className="manga-cover-img"
              fetchpriority="high"
            />
            <div className="manga-cover-logo-badge">
              <span className="manga-series-kicker">{MANGA_BOOK_META.seriesLabel}</span>
              <h1 className="manga-book-main-title">{MANGA_BOOK_META.title}</h1>
              <p className="manga-book-subtitle">{MANGA_BOOK_META.subtitle}</p>
            </div>
            {isMasterChef && (
              <div className="manga-master-ribbon">👑 Master Cupcake Chef!</div>
            )}
          </div>

          <div className="manga-cover-cta-bar">
            <button
              type="button"
              className="manga-action-btn is-primary is-large"
              onClick={() => openChapter(nextSuggestedChapter.id)}
            >
              📖 {completedChaptersCount === 0 ? 'Start Reading Ch. 1!' : `Continue: Ch. ${nextSuggestedChapter.number}`}
            </button>
            <button
              type="button"
              className="manga-action-btn is-secondary"
              onClick={() => {
                playSfx('tap', soundEnabled)
                playVoiceClip(
                  'cover-read',
                  `${MANGA_BOOK_META.seriesLabel} ${MANGA_BOOK_META.title}! ${MANGA_BOOK_META.subtitle}. Tap a chapter to start reading with Liliane and Professor Mochi!`,
                  {
                    basePath: MANGA_AUDIO_BASE,
                    ...MANGA_BOOK_META.cast.mochi.voice,
                  },
                )
              }}
            >
              🔊 Read Cover
            </button>
          </div>
        </section>

        {/* MEET THE HEROES STRIP */}
        <section className="manga-cast-strip" aria-label="Meet the characters">
          {['liliane', 'mochi'].map((castId) => {
            const hero = MANGA_BOOK_META.cast[castId]
            return (
              <button
                key={hero.id}
                type="button"
                className="manga-cast-card"
                style={{ '--cast-accent': hero.accent }}
                onClick={() => {
                  playSfx('tap', soundEnabled)
                  playVoiceClip(`cast-${hero.id}-intro`, hero.intro, {
                    basePath: MANGA_AUDIO_BASE,
                    ...hero.voice,
                  })
                }}
              >
                <img src={hero.avatar} alt={hero.name} className="manga-cast-avatar" />
                <div className="manga-cast-copy">
                  <strong className="manga-cast-name">{hero.name}</strong>
                  <span className="manga-cast-role">{hero.role}</span>
                  <span className="manga-cast-tap">🔊 Tap to say hi!</span>
                </div>
              </button>
            )
          })}
        </section>

        {/* 4 CHAPTER SHELF */}
        <section className="manga-chapters-section" aria-label="Chapters">
          <h2 className="manga-section-heading">📚 Pick a Manga Chapter</h2>
          <div className="manga-chapters-grid">
            {MANGA_CHAPTERS.map((ch) => {
              const stars = Number(completedMap[ch.id]) || 0
              const isNext = ch.id === nextSuggestedChapter.id && !isMasterChef

              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`manga-chapter-card ${stars > 0 ? 'is-completed' : ''} ${
                    isNext ? 'is-next-up' : ''
                  }`}
                  style={{ '--ch-accent': ch.themeColor, '--ch-grad': ch.themeGradient }}
                  onClick={() => openChapter(ch.id)}
                >
                  <div className="manga-chapter-thumb-wrap">
                    <img
                      src={ch.coverThumb}
                      alt={`Chapter ${ch.number}: ${ch.title}`}
                      className="manga-chapter-thumb"
                      loading="lazy"
                    />
                    <span className="manga-chapter-num-burst">Ch. {ch.number}</span>
                    <span className="manga-chapter-skill-pill">{ch.mathBadge}</span>
                    {isNext && <span className="manga-next-badge">✨ Next Up!</span>}
                  </div>

                  <div className="manga-chapter-body">
                    <h3 className="manga-chapter-title">{ch.title}</h3>
                    <p className="manga-chapter-sub">{ch.subtitle}</p>
                    <div className="manga-chapter-footer">
                      <span
                        className="manga-chapter-stars"
                        aria-label={`${stars} out of 3 stars`}
                      >
                        {[1, 2, 3].map((s) => (
                          <span key={s} className={s <= stars ? 'lit' : 'dim'}>
                            {s <= stars ? '⭐' : '☆'}
                          </span>
                        ))}
                      </span>
                      <span className="manga-chapter-cta">
                        {stars > 0 ? '👑 Read Again' : '▶ Read'}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    )
  }

  // ── ACTIVE MANGA CHAPTER READER VIEW ───────────────────────────────────
  const isFirstPage = pageIdx === 0
  const isLastPage = pageIdx === activeChapter.pages.length - 1
  const hasNextChapter = chapterIndex < MANGA_CHAPTERS.length - 1

  return (
    <div
      className="manga-book-shell is-reader"
      style={{ '--ch-accent': activeChapter.themeColor, '--ch-grad': activeChapter.themeGradient }}
    >
      {/* Reader Header */}
      <div className="manga-reader-bar">
        <button
          type="button"
          className="btn btn-back btn-small"
          onClick={closeChapterToCover}
        >
          📚 Chapters
        </button>

        <div className="manga-reader-heading">
          <span className="manga-reader-ch-pill">Ch. {activeChapter.number}</span>
          <h1 className="manga-reader-title">{activeChapter.title}</h1>
        </div>

        <div className="manga-reader-tools">
          <button
            type="button"
            className={`manga-toggle-pill ${autoRead ? 'is-on' : ''}`}
            aria-pressed={autoRead}
            onClick={() => {
              playSfx('tap', soundEnabled)
              setAutoRead((v) => !v)
            }}
          >
            {autoRead ? '🔊 Auto-Read: ON' : '🔇 Auto-Read: OFF'}
          </button>

          {activePage.type !== 'challenge' && (
            <button
              type="button"
              className="manga-speak-pill"
              onClick={() => readPageAloud(activePage)}
            >
              ▶ Read Page
            </button>
          )}
        </div>
      </div>

      {/* Chapter Page Stepper Tabs */}
      <nav className="manga-page-stepper" aria-label="Chapter pages">
        {activeChapter.pages.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`manga-step-chip ${idx === pageIdx ? 'is-current' : ''} ${
              idx < pageIdx ? 'is-visited' : ''
            }`}
            aria-current={idx === pageIdx ? 'page' : undefined}
            onClick={() => {
              cancelReading()
              playSfx('tap', soundEnabled)
              setPageIdx(idx)
            }}
          >
            <span className="step-num">{idx + 1}</span>
            <span className="step-label">{PAGE_LABELS[idx] || `Page ${idx + 1}`}</span>
          </button>
        ))}
      </nav>

      {/* COMIC BOOK PAGE PAPER CANVAS */}
      <main className="manga-paper-page">
        {activePage.type === 'manga-spread' && (
          <div className="manga-spread-content">
            <div className="manga-page-banner">
              <span className="manga-page-kicker">
                📖 CHAPTER {activeChapter.number} &bull; PAGE {pageIdx + 1}
              </span>
              <h2 className="manga-page-title">{activePage.pageTitle}</h2>
              <span className="manga-tap-hint">Tap any speech bubble to hear it!</span>
            </div>

            <div className="manga-panels-grid">
              {activePage.panels.map((panel, idx) =>
                renderMangaPanel(panel, idx + 1, idx === 0),
              )}
            </div>
          </div>
        )}

        {activePage.type === 'sensei-secret' && (
          <SenseiSecretBoard
            key={activePage.id}
            page={activePage}
            soundEnabled={soundEnabled}
          />
        )}

        {activePage.type === 'manga-twist' && (
          <div className="manga-spread-content">
            <div className="manga-page-banner">
              <span className="manga-page-kicker">
                ⚡ CHAPTER {activeChapter.number} &bull; BIG MOMENT!
              </span>
              <h2 className="manga-page-title">{activePage.pageTitle}</h2>
            </div>

            <div className="manga-panels-grid is-single">
              {renderMangaPanel(activePage.panel, 3, true)}
            </div>

            <div className="manga-twist-cta-box">
              <button
                type="button"
                className="manga-action-btn is-primary is-large"
                onClick={() => {
                  cancelReading()
                  playSfx('portal', soundEnabled)
                  setPageIdx((p) => p + 1)
                }}
              >
                🧁 {activePage.ctaLabel || 'Help Liliane Solve It!'} &rarr;
              </button>
            </div>
          </div>
        )}

        {activePage.type === 'challenge' && (
          <MangaChallengeBoard
            key={activePage.id}
            chapter={activeChapter}
            page={activePage}
            autoRead={autoRead}
            soundEnabled={soundEnabled}
            hasNextChapter={hasNextChapter}
            onCompleteChapter={handleCompleteChapter}
            onNextChapter={() => {
              if (hasNextChapter) {
                openChapter(MANGA_CHAPTERS[chapterIndex + 1].id)
              }
            }}
            onBackToCover={closeChapterToCover}
          />
        )}
      </main>

      {/* Bottom Page Turn Bar (hidden on challenge page since challenge has its own progression) */}
      {activePage.type !== 'challenge' && (
        <div className="manga-bottom-nav">
          <button
            type="button"
            className="manga-action-btn is-secondary"
            disabled={isFirstPage}
            onClick={() => {
              cancelReading()
              playSfx('tap', soundEnabled)
              setPageIdx((p) => Math.max(0, p - 1))
            }}
          >
            ◀ Previous Page
          </button>

          <span className="manga-page-counter">
            Page {pageIdx + 1} of {activeChapter.pages.length}
          </span>

          <button
            type="button"
            className="manga-action-btn is-primary"
            disabled={isLastPage}
            onClick={() => {
              cancelReading()
              playSfx('tap', soundEnabled)
              setPageIdx((p) => Math.min(activeChapter.pages.length - 1, p + 1))
            }}
          >
            {pageIdx === 0
              ? "Sensei's Secret ▶"
              : pageIdx === 1
                ? 'Next Story Page ▶'
                : 'Start Puzzles! ▶'}
          </button>
        </div>
      )}
    </div>
  )
}

export default MangaMathBook
