import { PORTAL_MODULES } from '../utils/portalConfig'
import { MATH_TRACK, READING_TRACK } from '../utils/curriculumData'
import { getCurrentFrontierNodes, getMathBuildersStars, getWorldStars, isNodeUnlocked } from '../utils/storage'
import { playSfx, speakText } from '../utils/soundManager'
import './PortalWorldView.css'

function SteppingStones({
  nodes,
  profile,
  frontierId,
  soundEnabled,
  onSelectNode,
}) {
  return (
    <div className="portal-stones-grid">
      {nodes.map((node) => {
        const stars = profile?.nodeProgress?.[node.id]?.stars || 0
        const unlocked = isNodeUnlocked(node.id, profile)
        const isCurrent = node.id === frontierId

        return (
          <div
            key={node.id}
            className={`portal-stone-card ${
              !unlocked
                ? 'is-locked'
                : stars === 3
                  ? 'is-mastered'
                  : isCurrent
                    ? 'is-frontier'
                    : 'is-open'
            }`}
          >
            <button
              type="button"
              className="portal-stone-speaker"
              onClick={(e) => {
                e.stopPropagation()
                speakText(`${node.title}. ${node.description}`)
              }}
              aria-label={`Listen to ${node.title}`}
              title={`Listen: ${node.title}`}
            >
              🔊
            </button>

            <button
              type="button"
              className="portal-stone-trigger"
              disabled={!unlocked}
              onClick={() => {
                if (!unlocked) return
                playSfx('tap', soundEnabled)
                onSelectNode?.(node.id)
              }}
            >
              <div
                className="portal-stone-circle"
                style={{ backgroundColor: node.color }}
              >
                <span>{unlocked ? node.icon : '🔒'}</span>
              </div>

              <div className="portal-stone-title">{node.title}</div>

              <div
                className="portal-stone-stars"
                aria-label={`${stars} out of 3 stars`}
              >
                {[1, 2, 3].map((s) => (
                  <span key={s} className={s <= stars ? 'lit' : 'dim'}>
                    {s <= stars ? '⭐' : '☆'}
                  </span>
                ))}
              </div>

              <div className="portal-stone-cta">
                {!unlocked
                  ? '🔒 Locked'
                  : isCurrent
                    ? '▶ Play Next'
                    : stars === 3
                      ? '👑 Replay'
                      : '▶ Play'}
              </div>
            </button>
          </div>
        )
      })}
    </div>
  )
}

function PortalWorldView({
  portalId,
  profile,
  soundEnabled = true,
  onBackToDoors,
  onSelectNode,
  onLaunchActivity,
}) {
  const portalMeta =
    PORTAL_MODULES.find((p) => p.id === portalId) || PORTAL_MODULES[0]
  const activeTierId = profile?.selectedTier || 2
  const { mathNode, readingNode } = getCurrentFrontierNodes(profile)

  const launch = (activityId) => {
    playSfx('tap', soundEnabled)
    onLaunchActivity?.(activityId)
  }

  return (
    <div
      className="portal-world-view"
      style={{
        '--world-glow-1': portalMeta.glowPrimary,
        '--world-glow-2': portalMeta.glowSecondary,
      }}
    >
      {/* Shared Portal Room Header */}
      <div
        className="portal-room-hero"
        style={{ backgroundImage: `url(${portalMeta.vortexImage})` }}
      >
        <div className="portal-room-hero-overlay">
          <div className="portal-room-spacer" aria-hidden="true" />

          <div className="portal-room-heading">
            <span className="portal-room-icon" aria-hidden="true">
              {portalMeta.icon}
            </span>
            <h1 className="portal-room-title">{portalMeta.worldTitle}</h1>
          </div>

          <button
            type="button"
            className="btn-icon-speaker portal-room-speak"
            onClick={() => speakText(`Welcome to ${portalMeta.worldTitle}! Pick what you want to play.`)}
            aria-label={`Listen to ${portalMeta.worldTitle}`}
            title="Listen"
          >
            🔊
          </button>
        </div>
      </div>

      {/* MATH WORLD SUB-ITEMS */}
      {portalId === 'math' && (
        <div className="portal-world-body">
          <section className="portal-section">
            <h2 className="portal-section-heading">📘 Manga Math Story Book</h2>
            <div className="portal-quick-grid is-one">
              <button
                type="button"
                className="portal-big-card portal-featured-card portal-manga-card"
                onClick={() => launch('manga-math')}
              >
                <img
                  src="/assets/nano/manga-bakery-cover.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pbc-thumb-art"
                />
                <div className="pbc-copy">
                  <span className="pbc-badge-tag">✨ NEW MANGA GUIDE</span>
                  <span className="pbc-title">Magical Bakery Math!</span>
                  <span className="pbc-sub">
                    4 colorful manga chapters with Liliane &amp; Professor Mochi • Add &amp; Subtract ({getWorldStars(profile, 'mangaMath')} / 12 ⭐)
                  </span>
                </div>
                <span className="pbc-pill">📖 Read Book</span>
              </button>
            </div>
          </section>

          <section className="portal-section">
            <h2 className="portal-section-heading">🧱 Structured Math Mastery</h2>
            <div className="portal-quick-grid is-one">
              <button
                type="button"
                className="portal-big-card portal-featured-card card-yellow"
                onClick={() => launch('math-builders')}
              >
                <span className="pbc-emoji" aria-hidden="true">🧱</span>
                <div className="pbc-copy">
                  <span className="pbc-title">Math Builders Academy</span>
                  <span className="pbc-sub">
                    Structured Math • Build, See &amp; Master! ({getMathBuildersStars(profile)} ⭐ earned)
                  </span>
                </div>
                <span className="pbc-pill">▶ Enter Academy</span>
              </button>
            </div>
          </section>

          <section className="portal-section">
            <h2 className="portal-section-heading">🎮 Quick Math Games</h2>
            <div className="portal-quick-grid is-three">
              <button
                type="button"
                className="portal-big-card card-green"
                onClick={() => launch('addition')}
              >
                <span className="pbc-emoji" aria-hidden="true">➕</span>
                <span className="pbc-title">Addition</span>
                <span className="pbc-pill">▶ Play</span>
              </button>

              <button
                type="button"
                className="portal-big-card card-pink"
                onClick={() => launch('subtraction')}
              >
                <span className="pbc-emoji" aria-hidden="true">➖</span>
                <span className="pbc-title">Subtraction</span>
                <span className="pbc-pill">▶ Play</span>
              </button>

              <button
                type="button"
                className="portal-big-card card-blue"
                onClick={() => launch('story')}
              >
                <span className="pbc-emoji" aria-hidden="true">📖</span>
                <span className="pbc-title">Story Math</span>
                <span className="pbc-pill">▶ Play</span>
              </button>
            </div>
          </section>

          {profile?.mathBuildersProgress?.showLegacyMathPath && (
            <section className="portal-section">
              <h2 className="portal-section-heading">🌟 Legacy Math Path</h2>
              <SteppingStones
                nodes={MATH_TRACK.filter((n) => n.tier === activeTierId)}
                profile={profile}
                frontierId={mathNode.id}
                soundEnabled={soundEnabled}
                onSelectNode={onSelectNode}
              />
            </section>
          )}
        </div>
      )}

      {/* READING WORLD SUB-ITEMS */}
      {portalId === 'reading' && (
        <div className="portal-world-body">
          <section className="portal-section">
            <h2 className="portal-section-heading">🎤 Word Play &amp; Phonics Labs</h2>
            <div className="portal-quick-grid is-two" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              <button
                type="button"
                className="portal-big-card portal-featured-card card-purple"
                onClick={() => launch('spelling')}
              >
                <img
                  src="/assets/spell-jam/portal-banner.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pbc-thumb-art"
                />
                <div className="pbc-copy">
                  <span className="pbc-badge-tag">✨ 3D SPELLING SHOW</span>
                  <span className="pbc-title">Spelling Jam 3D</span>
                  <span className="pbc-sub">
                    3D Stage, Treehouse &amp; Game Show • Gemini Kid Voices ({getWorldStars(profile, 'spellJam')} ⭐)
                  </span>
                </div>
                <span className="pbc-pill">▶ Play 3D</span>
              </button>

              <button
                type="button"
                className="portal-big-card portal-featured-card card-blue"
                onClick={() => launch('reading-builders')}
              >
                <span className="pbc-emoji" aria-hidden="true">📚</span>
                <div className="pbc-copy">
                  <span className="pbc-title">Reading Builders Lab</span>
                  <span className="pbc-sub">
                    Sound boxes, word spinner, beats &amp; read-along! ({getWorldStars(profile, 'readingBuilders')} ⭐)
                  </span>
                </div>
                <span className="pbc-pill">▶ Enter</span>
              </button>
            </div>
          </section>

          <section className="portal-section">
            <h2 className="portal-section-heading">🌟 Reading Path</h2>
            <SteppingStones
              nodes={READING_TRACK.filter((n) => n.tier === activeTierId)}
              profile={profile}
              frontierId={readingNode.id}
              soundEnabled={soundEnabled}
              onSelectNode={onSelectNode}
            />
          </section>
        </div>
      )}

      {/* DINO WORLD SUB-ITEMS */}
      {portalId === 'dinosaurs' && (
        <div className="portal-world-body is-centered">
          <div className="portal-duo-grid">
            <button
              type="button"
              className="portal-showcase-card card-green"
              onClick={() => launch('dinosaur-learn')}
            >
              <div className="psc-art-wrap">
                <img
                  src="/assets/nano/dino-trex.png"
                  alt="T-Rex dinosaur"
                  className="psc-art-img"
                />
                <span className="psc-corner-badge" aria-hidden="true">📚</span>
              </div>
              <span className="psc-title">Meet Dinosaurs</span>
              <span className="psc-cta">▶ Explore</span>
            </button>

            <button
              type="button"
              className="portal-showcase-card card-yellow"
              onClick={() => launch('dinosaur-quiz')}
            >
              <div className="psc-art-wrap">
                <img
                  src="/assets/nano/dino-triceratops.png"
                  alt="Triceratops dinosaur"
                  className="psc-art-img"
                />
                <span className="psc-corner-badge" aria-hidden="true">🎯</span>
              </div>
              <span className="psc-title">Dino Quiz</span>
              <span className="psc-cta">▶ Play</span>
            </button>
          </div>
        </div>
      )}

      {/* WORLD EXPLORER SUB-ITEMS (FLAGS + MAP) */}
      {portalId === 'countries' && (
        <div className="portal-world-body is-centered">
          <div className="portal-quick-grid is-three">
            <button
              type="button"
              className="portal-showcase-card card-green"
              onClick={() => launch('world-map')}
            >
              <div className="psc-emoji-stage">
                <span className="psc-stage-main" aria-hidden="true">🗺️</span>
                <span className="psc-stage-float" aria-hidden="true">🛂</span>
              </div>
              <span className="psc-title">World Map &amp; Stamps</span>
              <span className="psc-cta">
                ▶ Explore ({(profile?.worldProgress?.countries?.meta?.passportStamps || []).length}/7)
              </span>
            </button>

            <button
              type="button"
              className="portal-showcase-card card-blue"
              onClick={() => launch('country-learn')}
            >
              <div className="psc-emoji-stage">
                <span className="psc-stage-main" aria-hidden="true">🚩</span>
                <span className="psc-stage-float" aria-hidden="true">🌍</span>
              </div>
              <span className="psc-title">Explore Flags</span>
              <span className="psc-cta">▶ Explore</span>
            </button>

            <button
              type="button"
              className="portal-showcase-card card-yellow"
              onClick={() => launch('flag-quiz')}
            >
              <div className="psc-emoji-stage">
                <span className="psc-stage-main" aria-hidden="true">🎯</span>
                <span className="psc-stage-float" aria-hidden="true">🏆</span>
              </div>
              <span className="psc-title">Flag Quiz</span>
              <span className="psc-cta">▶ Play</span>
            </button>
          </div>
        </div>
      )}

      {/* BRAIN GAMES ARCADE SUB-ITEMS */}
      {portalId === 'puzzles' && (
        <div className="portal-world-body">
          <section className="portal-section">
            <h2 className="portal-section-heading">🕹️ Pick a Brain Game</h2>
            <div className="portal-quick-grid is-three">
              {[
                {
                  id: 'slider',
                  title: 'Sliding Tile Puzzles',
                  emoji: '🧩',
                  image: '/assets/nano/arcade-slider.png',
                  cardClass: 'card-purple',
                },
                {
                  id: 'arcade-memory',
                  title: 'Memory Match',
                  emoji: '🃏',
                  image: '/assets/nano/arcade-memory.png',
                  cardClass: 'card-blue',
                },
                {
                  id: 'arcade-sudoku',
                  title: 'Picture Sudoku',
                  emoji: '🔢',
                  image: '/assets/nano/arcade-sudoku.png',
                  cardClass: 'card-green',
                },
                {
                  id: 'arcade-tangram',
                  title: 'Shape Tangrams',
                  emoji: '🔶',
                  image: '/assets/nano/arcade-tangram.png',
                  cardClass: 'card-yellow',
                },
                {
                  id: 'arcade-spotdiff',
                  title: 'Spot the Difference',
                  emoji: '🔎',
                  image: '/assets/nano/arcade-spotdiff.png',
                  cardClass: 'card-pink',
                },
              ].map((game) => (
                <button
                  key={game.id}
                  type="button"
                  className={`portal-big-card portal-arcade-card ${game.cardClass}`}
                  onClick={() => launch(game.id)}
                >
                  <div className="portal-arcade-art-wrap">
                    <img
                      src={game.image}
                      alt={game.title}
                      className="portal-arcade-art-img"
                    />
                    <span className="portal-arcade-badge" aria-hidden="true">
                      {game.emoji}
                    </span>
                  </div>
                  <span className="pbc-title">{game.title}</span>
                  <span className="pbc-pill">▶ Play</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default PortalWorldView
