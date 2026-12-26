import { Suspense, lazy, useEffect, useState } from 'react'
import PortalHub from './components/PortalHub'
import PortalWorldView from './components/PortalWorldView'
import Addition from './components/Addition'
import Subtraction from './components/Subtraction'
import StoryProblems from './components/StoryProblems'
import CountryLearning from './components/CountryLearning'
import FlagQuiz from './components/FlagQuiz'
import DinosaurLearning from './components/DinosaurLearning'
import DinosaurQuiz from './components/DinosaurQuiz'
import Spelling from './components/Spelling'
import ChessAcademy from './components/chess/ChessAcademy'
import MathBuildersAcademy from './components/mathBuilders/MathBuildersAcademy'
import SliderPuzzles from './components/slider/SliderPuzzles'
import SkillSession from './components/SkillSession'
import StickerBook from './components/StickerBook'
import ParentCorner from './components/ParentCorner'
import ProfilePicker from './components/ProfilePicker'
import { GRADE_TIERS, MATH_TRACK, READING_TRACK, STUDY_BUDDIES } from './utils/curriculumData'
import {
  DEFAULT_MATH_BUILDERS_PROGRESS,
  createProfile,
  getActiveProfile,
  getCurrentFrontierNodes,
  getTotalStars,
  getUnlockedStickers,
  loadRootState,
  normalizeWorldProgress,
  recordBonusSessionCompletion,
  recordChessChapterCompletion,
  recordMathBuildersLessonCompletion,
  recordMathBuildersThinkingCapCompletion,
  recordMathBuildersWarmupCompletion,
  recordNodeCompletion,
  recordSliderPuzzleCompletion,
  recordWorldProgress,
  saveRootState,
  updateChessPreferences,
  updateMathBuildersPreferences,
  updateSliderPreferences,
} from './utils/storage'
import { playSfx } from './utils/soundManager'

// Lazy-load expanded studios & arcade modules to keep the initial bundle fast
const ScienceLab = lazy(() => import('./components/science/ScienceLab'))
const MusicStudio = lazy(() => import('./components/music/MusicStudio'))
const CodeBotLab = lazy(() => import('./components/coding/CodeBotLab'))
const ArtStudio = lazy(() => import('./components/art/ArtStudio'))
const LanguageCafe = lazy(() => import('./components/languages/LanguageCafe'))
const StoryTheater = lazy(() => import('./components/stories/StoryTheater'))
const LifeSkillsWorld = lazy(() => import('./components/life/LifeSkillsWorld'))
const SpellJamApp = lazy(() => import('./components/spellJam/SpellJamApp'))
const ReadingBuilders = lazy(() => import('./components/reading/ReadingBuilders'))
const MangaMathBook = lazy(() => import('./components/mangaMath/MangaMathBook'))
const WorldMapExplorer = lazy(() => import('./components/world/WorldMapExplorer'))
const MemoryMatch = lazy(() => import('./components/arcade/MemoryMatch'))
const PictureSudoku = lazy(() => import('./components/arcade/PictureSudoku'))
const TangramPuzzles = lazy(() => import('./components/arcade/TangramPuzzles'))
const SpotDifference = lazy(() => import('./components/arcade/SpotDifference'))

function App() {
  const [rootState, setRootState] = useState(() => loadRootState())
  // Launch on the "Who's Learning Today?" Profile Picker screen
  const [currentView, setCurrentView] = useState('profiles')
  const [activeNodeId, setActiveNodeId] = useState('math-1')
  const [isParentOpen, setIsParentOpen] = useState(false)

  useEffect(() => {
    saveRootState(rootState)
  }, [rootState])

  const activeProfile = getActiveProfile(rootState)
  const activeTierId = activeProfile.selectedTier || 2
  const difficulty = activeTierId
  const activeTier =
    GRADE_TIERS.find((t) => t.id === activeTierId) || GRADE_TIERS[1]
  const activeBuddy =
    STUDY_BUDDIES.find((b) => b.id === activeProfile.buddyId) || STUDY_BUDDIES[0]

  const updateActiveProfile = (patch) => {
    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? { ...p, ...patch } : p,
      ),
    }))
  }

  const handleSelectProfile = (profileId) => {
    const chosen =
      rootState.profiles.find((p) => p.id === profileId) || rootState.profiles[0]
    setRootState((prev) => ({
      ...prev,
      activeProfileId: chosen.id,
    }))
    setCurrentView('portals')
  }

  const handleSaveProfile = (profileDraft) => {
    setRootState((prev) => {
      const exists = prev.profiles.some((p) => p.id === profileDraft.id)
      const nextProfiles = exists
        ? prev.profiles.map((p) =>
            p.id === profileDraft.id
              ? {
                  ...p,
                  childName: profileDraft.childName,
                  buddyId: profileDraft.buddyId,
                  selectedTier: profileDraft.selectedTier,
                }
              : p,
          )
        : [
            ...prev.profiles,
            createProfile({
              id: profileDraft.id,
              childName: profileDraft.childName,
              buddyId: profileDraft.buddyId,
              selectedTier: profileDraft.selectedTier,
            }),
          ]

      return {
        ...prev,
        activeProfileId: profileDraft.id,
        profiles: nextProfiles,
      }
    })
  }

  const handleDeleteProfile = (profileId) => {
    setRootState((prev) => {
      if (prev.profiles.length <= 1) return prev
      const remaining = prev.profiles.filter((p) => p.id !== profileId)
      const nextActiveId =
        prev.activeProfileId === profileId ? remaining[0].id : prev.activeProfileId
      return {
        ...prev,
        activeProfileId: nextActiveId,
        profiles: remaining,
      }
    })
  }

  const handleResetProfileProgress = () => {
    updateActiveProfile({
      bonusStars: 0,
      streak: { count: 0, lastCompletedDate: null },
      nodeProgress: {},
      chessProgress: {
        ...(activeProfile.chessProgress || {}),
        completedChapters: {},
      },
      sliderProgress: {
        ...(activeProfile.sliderProgress || {}),
        solvedPuzzles: {},
      },
      mathBuildersProgress: {
        ...DEFAULT_MATH_BUILDERS_PROGRESS,
        autoRead: activeProfile.mathBuildersProgress?.autoRead ?? true,
        showLegacyMathPath: activeProfile.mathBuildersProgress?.showLegacyMathPath ?? false,
      },
      worldProgress: normalizeWorldProgress({}),
    })
  }

  const handleCompleteNode = (nodeId, firstTryCorrect, totalQuestions) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, earnedStars } = recordNodeCompletion(
      activeProfile,
      nodeId,
      firstTryCorrect,
      totalQuestions,
    )

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    const track = nodeId.startsWith('math-') ? MATH_TRACK : READING_TRACK
    const idx = track.findIndex((n) => n.id === nodeId)
    const nextNode = idx >= 0 && idx < track.length - 1 ? track[idx + 1] : null

    return {
      earnedStars,
      newlyUnlockedStickers,
      nextNode,
    }
  }

  const handleCompleteDaily = () => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const nextProfile = recordBonusSessionCompletion(activeProfile, 3)

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return {
      newlyUnlockedStickers,
    }
  }

  const handleEarnBonusStars = (starsCount = 2) => {
    const nextProfile = recordBonusSessionCompletion(activeProfile, starsCount)
    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))
  }

  const handleRecordWorldProgress = (worldId, payload = {}) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, newStarsAdded } = recordWorldProgress(
      activeProfile,
      worldId,
      payload,
    )

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return { newStarsAdded, newlyUnlockedStickers }
  }

  const handleUpdateChessPrefs = (patch) => {
    const nextProfile = updateChessPreferences(activeProfile, patch)
    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))
  }

  const handleCompleteChessChapter = (chapterId, earnedStars) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, newStarsAdded } = recordChessChapterCompletion(
      activeProfile,
      chapterId,
      earnedStars,
    )

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return {
      newStarsAdded,
      newlyUnlockedStickers,
    }
  }

  const handleUpdateSliderPrefs = (patch) => {
    const nextProfile = updateSliderPreferences(activeProfile, patch)
    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))
  }

  const handleCompleteSliderPuzzle = (puzzleId, gridSize, moves, earnedStars = 2) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, newStarsAdded } = recordSliderPuzzleCompletion(
      activeProfile,
      puzzleId,
      gridSize,
      moves,
      earnedStars,
    )

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return {
      newStarsAdded,
      newlyUnlockedStickers,
    }
  }

  const handleUpdateMathBuildersPrefs = (patch) => {
    const nextProfile = updateMathBuildersPreferences(activeProfile, patch)
    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))
  }

  const handleCompleteMathBuildersLesson = (
    lessonId,
    firstTryCorrect,
    totalQuestions,
    missedSkillTags = [],
    lessonSkillTag = null,
  ) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, earnedStars, newStarsAdded } =
      recordMathBuildersLessonCompletion(
        activeProfile,
        lessonId,
        firstTryCorrect,
        totalQuestions,
        missedSkillTags,
        lessonSkillTag,
      )

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return {
      earnedStars,
      newStarsAdded,
      newlyUnlockedStickers,
    }
  }

  const handleCompleteThinkingCap = (puzzleId, hintsUsed = 0) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, earnedStars, newStarsAdded } =
      recordMathBuildersThinkingCapCompletion(activeProfile, puzzleId, hintsUsed)

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return {
      earnedStars,
      newStarsAdded,
      newlyUnlockedStickers,
    }
  }

  const handleCompleteMathBuildersWarmup = (clearedSkillTags = []) => {
    const prevStarsTotal = getTotalStars(activeProfile)
    const prevUnlockedIds = new Set(
      getUnlockedStickers(prevStarsTotal).map((s) => s.id),
    )

    const { nextProfile, bonusEarned } = recordMathBuildersWarmupCompletion(
      activeProfile,
      clearedSkillTags,
    )

    setRootState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === activeProfile.id ? nextProfile : p,
      ),
    }))

    const newStarsTotal = getTotalStars(nextProfile)
    const newlyUnlockedStickers = getUnlockedStickers(newStarsTotal).filter(
      (s) => !prevUnlockedIds.has(s.id),
    )

    return {
      bonusEarned,
      newlyUnlockedStickers,
    }
  }

  const totalStars = getTotalStars(activeProfile)
  const { mathNode, readingNode } = getCurrentFrontierNodes(activeProfile)

  const renderMainContent = () => {
    switch (currentView) {
      case 'profiles':
        return (
          <ProfilePicker
            profiles={rootState.profiles}
            activeProfileId={activeProfile.id}
            soundEnabled={rootState.soundEnabled}
            onSelectProfile={handleSelectProfile}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
          />
        )

      case 'skill':
        return (
          <SkillSession
            key={`${activeProfile.id}-${activeNodeId}`}
            nodeId={activeNodeId}
            profileId={activeProfile.id}
            buddyId={activeProfile.buddyId}
            soundEnabled={rootState.soundEnabled}
            onCompleteNode={handleCompleteNode}
            onSelectNextNode={(nextId) => {
              const targetNode = [...MATH_TRACK, ...READING_TRACK].find(
                (n) => n.id === nextId,
              )
              if (targetNode && targetNode.tier !== activeProfile.selectedTier) {
                updateActiveProfile({ selectedTier: targetNode.tier })
              }
              setActiveNodeId(nextId)
              setCurrentView('skill')
            }}
            onBack={() =>
              setCurrentView(
                activeNodeId.startsWith('math-') ? 'portal-math' : 'portal-reading',
              )
            }
          />
        )

      case 'daily':
        return (
          <SkillSession
            key={`${activeProfile.id}-daily`}
            isDailyPractice
            profileId={activeProfile.id}
            mathFrontierId={mathNode.id}
            readingFrontierId={readingNode.id}
            buddyId={activeProfile.buddyId}
            soundEnabled={rootState.soundEnabled}
            onCompleteDaily={handleCompleteDaily}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'stickers':
        return (
          <StickerBook
            appState={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-math':
      case 'portal-reading':
      case 'portal-dinosaurs':
      case 'portal-countries':
      case 'portal-puzzles': {
        const portalId = currentView.replace('portal-', '')
        return (
          <PortalWorldView
            portalId={portalId}
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onBackToDoors={() => setCurrentView('portals')}
            onSelectNode={(id) => {
              setActiveNodeId(id)
              setCurrentView('skill')
            }}
            onLaunchActivity={(act) => setCurrentView(act)}
          />
        )
      }

      case 'addition':
        return (
          <Addition
            difficulty={difficulty}
            soundEnabled={rootState.soundEnabled}
            onEarnBonusStars={handleEarnBonusStars}
            onBack={() => setCurrentView('portal-math')}
          />
        )

      case 'subtraction':
        return (
          <Subtraction
            difficulty={difficulty}
            soundEnabled={rootState.soundEnabled}
            onEarnBonusStars={handleEarnBonusStars}
            onBack={() => setCurrentView('portal-math')}
          />
        )

      case 'story':
        return (
          <StoryProblems
            difficulty={difficulty}
            soundEnabled={rootState.soundEnabled}
            onEarnBonusStars={handleEarnBonusStars}
            onBack={() => setCurrentView('portal-math')}
          />
        )

      case 'country-learn':
        return (
          <CountryLearning
            soundEnabled={rootState.soundEnabled}
            onBack={() => setCurrentView('portal-countries')}
          />
        )

      case 'flag-quiz':
        return (
          <FlagQuiz
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onEarnBonusStars={handleEarnBonusStars}
            onBack={() => setCurrentView('portal-countries')}
          />
        )

      case 'world-map':
        return (
          <WorldMapExplorer
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-countries')}
          />
        )

      case 'dinosaur-learn':
        return (
          <DinosaurLearning
            soundEnabled={rootState.soundEnabled}
            onBack={() => setCurrentView('portal-dinosaurs')}
          />
        )

      case 'dinosaur-quiz':
        return (
          <DinosaurQuiz
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onEarnBonusStars={handleEarnBonusStars}
            onBack={() => setCurrentView('portal-dinosaurs')}
          />
        )

      case 'spelling':
        return (
          <SpellJamApp
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onEarnBonusStars={handleEarnBonusStars}
            onBack={() => setCurrentView('portal-reading')}
          />
        )

      case 'reading-builders':
        return (
          <ReadingBuilders
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-reading')}
          />
        )

      case 'portal-science':
        return (
          <ScienceLab
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-music':
        return (
          <MusicStudio
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-coding':
        return (
          <CodeBotLab
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-art':
        return (
          <ArtStudio
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-languages':
        return (
          <LanguageCafe
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-stories':
        return (
          <StoryTheater
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'portal-life':
        return (
          <LifeSkillsWorld
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'arcade-memory':
        return (
          <MemoryMatch
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-puzzles')}
          />
        )

      case 'arcade-sudoku':
        return (
          <PictureSudoku
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-puzzles')}
          />
        )

      case 'arcade-tangram':
        return (
          <TangramPuzzles
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-puzzles')}
          />
        )

      case 'arcade-spotdiff':
        return (
          <SpotDifference
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-puzzles')}
          />
        )

      case 'math-builders':
        return (
          <MathBuildersAcademy
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onUpdatePrefs={handleUpdateMathBuildersPrefs}
            onCompleteLesson={handleCompleteMathBuildersLesson}
            onCompleteThinkingCap={handleCompleteThinkingCap}
            onCompleteWarmup={handleCompleteMathBuildersWarmup}
            onBack={() => setCurrentView('portal-math')}
          />
        )

      case 'manga-math':
        return (
          <MangaMathBook
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onRecordWorldProgress={handleRecordWorldProgress}
            onBack={() => setCurrentView('portal-math')}
          />
        )

      case 'chess':
        return (
          <ChessAcademy
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onUpdateChessPrefs={handleUpdateChessPrefs}
            onCompleteChessChapter={handleCompleteChessChapter}
            onBack={() => setCurrentView('portals')}
          />
        )

      case 'slider':
        return (
          <SliderPuzzles
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onUpdateSliderPrefs={handleUpdateSliderPrefs}
            onCompleteSliderPuzzle={handleCompleteSliderPuzzle}
            onBack={() => setCurrentView('portal-puzzles')}
          />
        )

      case 'portals':
      default:
        return (
          <PortalHub
            profile={activeProfile}
            soundEnabled={rootState.soundEnabled}
            onEnterPortal={(door) => setCurrentView(door.view)}
            onStartDailyPractice={() => setCurrentView('daily')}
            onOpenStickers={() => setCurrentView('stickers')}
          />
        )
    }
  }

  const isSpellJam = currentView === 'spelling'

  return (
    <div className={`app theme-${rootState.theme}${isSpellJam ? ' is-spelljam' : ''}`}>
      <div className="blackboard">
        {/* Top Navigation & Status Bar */}
        <header className="top-hud-bar">
          <div className="hud-nav-tabs">
            <button
              type="button"
              className={`hud-learner-switch ${
                currentView === 'profiles' ? 'active' : ''
              }`}
              onClick={() => {
                playSfx('tap', rootState.soundEnabled)
                setCurrentView('profiles')
              }}
              title="Switch Learner Profile"
            >
              <img
                src={activeBuddy.avatar}
                alt={activeBuddy.name}
                className="hud-learner-avatar"
              />
              <span>{activeProfile.childName}</span>
              <span className="hud-caret">▾</span>
            </button>

            {currentView !== 'portals' && currentView !== 'profiles' ? (
              <button
                type="button"
                className="hud-home-doors-btn"
                onClick={() => {
                  playSfx('tap', rootState.soundEnabled)
                  setCurrentView('portals')
                }}
              >
                <span aria-hidden="true">🏠</span>
                <span>Back to Doors</span>
              </button>
            ) : (
              <button
                type="button"
                className={`hud-home-doors-btn is-at-home`}
                onClick={() => {
                  playSfx('tap', rootState.soundEnabled)
                  setCurrentView('portals')
                }}
                aria-current={currentView === 'portals' ? 'page' : undefined}
              >
                <span aria-hidden="true">🚪</span>
                <span>Magic Doors</span>
              </button>
            )}
          </div>

          <div className="hud-status-pills">
            <div className="hud-pill hud-streak" title="Daily Streak">
              🔥 {activeProfile.streak?.count || 0}
            </div>

            <button
              type="button"
              className="hud-pill hud-stars"
              onClick={() => setCurrentView('stickers')}
              title="Open Sticker Book"
            >
              ⭐ {totalStars}
            </button>

            <button
              type="button"
              className="hud-tier-badge"
              onClick={() => setIsParentOpen(true)}
              title="Parent Setting: Change Grade Tier"
            >
              T{activeTier.id} &bull; {activeTier.badge}
            </button>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={() =>
                setRootState((prev) => ({
                  ...prev,
                  theme: prev.theme === 'blackboard' ? 'daylight' : 'blackboard',
                }))
              }
              title={
                rootState.theme === 'blackboard'
                  ? 'Switch to Storybook Daylight Theme'
                  : 'Switch to Classic Blackboard Theme'
              }
              aria-label="Toggle visual theme"
            >
              {rootState.theme === 'blackboard' ? '☀️' : '🖍️'}
            </button>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={() =>
                setRootState((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                }))
              }
              title={
                rootState.soundEnabled ? 'Sound Effects: ON' : 'Sound Effects: Muted'
              }
              aria-label="Toggle sound effects"
            >
              {rootState.soundEnabled ? '🔔' : '🔕'}
            </button>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={() => {
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen?.().catch(() => {})
                } else {
                  document.exitFullscreen?.().catch(() => {})
                }
              }}
              title="Toggle Full Screen"
              aria-label="Toggle full screen"
            >
              ⛶
            </button>

            <button
              type="button"
              className="hud-icon-btn hud-parent-btn"
              onClick={() => setIsParentOpen(true)}
              title="Parent Corner & Mastery Stats"
              aria-label="Open Parent Corner"
            >
              ⚙️
            </button>
          </div>
        </header>

        <div className={`blackboard-frame${isSpellJam ? ' is-spelljam' : ''}`}>
          <Suspense fallback={<div className="chalk-text" style={{ padding: 24, textAlign: 'center' }}>✨ Opening magic door...</div>}>
            {renderMainContent()}
          </Suspense>
        </div>
      </div>

      <ParentCorner
        isOpen={isParentOpen}
        onClose={() => setIsParentOpen(false)}
        profile={activeProfile}
        onUpdateProfile={updateActiveProfile}
        onUpdateMathBuildersPrefs={handleUpdateMathBuildersPrefs}
        onResetProfileProgress={handleResetProfileProgress}
        onOpenProfilePicker={() => setCurrentView('profiles')}
      />
    </div>
  )
}

export default App
