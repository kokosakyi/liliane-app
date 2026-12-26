import { MATH_TRACK, READING_TRACK, STICKER_CATALOG } from './curriculumData'

const STORAGE_KEY_V3 = 'liliane_app_v3_profiles'
const LEGACY_KEY_V2 = 'liliane_app_v2_progress'

export const DEFAULT_CHESS_PROGRESS = {
  completedChapters: {},
  boardTheme: 'chess-for-kids',
  pieceStyle: 'storybook',
  autoRead: true,
}

export const DEFAULT_SLIDER_PROGRESS = {
  gridSize: null,
  maxSlides: null,
  showTileNumbers: false,
  solvedPuzzles: {},
}

export const DEFAULT_MATH_BUILDERS_PROGRESS = {
  lessonProgress: {},
  thinkingCapProgress: {},
  reviewQueue: [],
  warmupLastDate: null,
  warmupCompletions: 0,
  autoRead: true,
  showLegacyMathPath: false,
  unlockedUpToUnit: 1,
}

export const WORLD_PROGRESS_KEYS = [
  'dinosaurs',
  'countries',
  'science',
  'music',
  'coding',
  'art',
  'languages',
  'stories',
  'life',
  'readingBuilders',
  'spellJam',
  'mangaMath',
  'arcade',
]

function makeEmptyWorldEntry() {
  return { stars: 0, bonusStars: 0, completed: {}, meta: {} }
}

export const DEFAULT_WORLD_PROGRESS = WORLD_PROGRESS_KEYS.reduce((acc, key) => {
  acc[key] = makeEmptyWorldEntry()
  return acc
}, {})

export function normalizeWorldProgress(raw = {}) {
  const result = {}
  for (const key of WORLD_PROGRESS_KEYS) {
    const entry = raw?.[key] || {}
    const completed = { ...(entry.completed || {}) }
    const bonusStars = Number(entry.bonusStars) || 0
    const completedStars = Object.values(completed).reduce(
      (sum, val) => sum + (Number(val) || 0),
      0,
    )
    result[key] = {
      stars: Math.max(Number(entry.stars) || 0, completedStars + bonusStars),
      bonusStars,
      completed,
      meta: { ...(entry.meta || {}) },
    }
  }
  return result
}

function normalizeMathBuildersProgress(raw = {}) {
  return {
    ...DEFAULT_MATH_BUILDERS_PROGRESS,
    ...raw,
    lessonProgress: { ...(raw?.lessonProgress || {}) },
    thinkingCapProgress: { ...(raw?.thinkingCapProgress || {}) },
    reviewQueue: Array.isArray(raw?.reviewQueue) ? [...raw.reviewQueue] : [],
  }
}

export function createProfile({
  id = `learner-${Date.now()}`,
  childName = 'Learner',
  buddyId = 'owl',
  selectedTier = 2,
  freeJump = false,
  bonusStars = 0,
  streak = { count: 0, lastCompletedDate: null },
  nodeProgress = {},
  chessProgress = { ...DEFAULT_CHESS_PROGRESS },
  sliderProgress = { ...DEFAULT_SLIDER_PROGRESS },
  mathBuildersProgress = { ...DEFAULT_MATH_BUILDERS_PROGRESS },
  worldProgress = {},
} = {}) {
  return {
    id,
    childName,
    buddyId,
    selectedTier,
    freeJump,
    bonusStars,
    streak,
    nodeProgress,
    chessProgress: {
      ...DEFAULT_CHESS_PROGRESS,
      ...chessProgress,
      completedChapters: { ...(chessProgress?.completedChapters || {}) },
    },
    sliderProgress: {
      ...DEFAULT_SLIDER_PROGRESS,
      ...sliderProgress,
      solvedPuzzles: { ...(sliderProgress?.solvedPuzzles || {}) },
    },
    mathBuildersProgress: normalizeMathBuildersProgress(mathBuildersProgress),
    worldProgress: normalizeWorldProgress(worldProgress),
  }
}

export const DEFAULT_PROFILES = [
  createProfile({
    id: 'liliane',
    childName: 'Liliane',
    buddyId: 'owl',
    selectedTier: 3, // Older child default: Tier 3 (Grades 1–2) & Tier 4 ready
  }),
  createProfile({
    id: 'younger-kid',
    childName: 'Little Explorer',
    buddyId: 'bunny',
    selectedTier: 1, // Younger child default: Tier 1 (Pre-K) & Tier 2
  }),
]

export const DEFAULT_ROOT_STATE = {
  theme: 'blackboard',
  soundEnabled: true,
  activeProfileId: 'liliane',
  profiles: DEFAULT_PROFILES,
}

function getTodayDateString() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function getYesterdayDateString() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function loadRootState() {
  if (typeof window === 'undefined') return DEFAULT_ROOT_STATE
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3)
    if (rawV3) {
      const parsed = JSON.parse(rawV3)
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return {
          ...DEFAULT_ROOT_STATE,
          ...parsed,
          profiles: parsed.profiles.map((p) =>
            createProfile({
              ...p,
              mathBuildersProgress: normalizeMathBuildersProgress(p.mathBuildersProgress),
              worldProgress: normalizeWorldProgress(p.worldProgress),
            }),
          ),
        }
      }
    }

    // Migrate V2 data into Liliane's profile if present
    const rawV2 = window.localStorage.getItem(LEGACY_KEY_V2)
    if (rawV2) {
      const legacy = JSON.parse(rawV2)
      const migratedLiliane = createProfile({
        id: 'liliane',
        childName: legacy.childName || 'Liliane',
        buddyId: legacy.buddyId || 'owl',
        selectedTier: 3,
        freeJump: Boolean(legacy.freeJump),
        bonusStars: legacy.bonusStars || 0,
        streak: legacy.streak || { count: 0, lastCompletedDate: null },
        nodeProgress: legacy.nodeProgress || {},
      })
      return {
        theme: legacy.theme || 'blackboard',
        soundEnabled: legacy.soundEnabled ?? true,
        activeProfileId: 'liliane',
        profiles: [migratedLiliane, DEFAULT_PROFILES[1]],
      }
    }

    return DEFAULT_ROOT_STATE
  } catch {
    return DEFAULT_ROOT_STATE
  }
}

export function saveRootState(rootState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(rootState))
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveProfile(rootState) {
  const found = rootState.profiles?.find((p) => p.id === rootState.activeProfileId)
  return found || rootState.profiles?.[0] || DEFAULT_PROFILES[0]
}

export function getMathBuildersStars(profile) {
  if (!profile?.mathBuildersProgress) return 0
  const lessonStars = Object.values(
    profile.mathBuildersProgress.lessonProgress || {},
  ).reduce((sum, item) => sum + (item?.stars || 0), 0)
  const capStars = Object.values(
    profile.mathBuildersProgress.thinkingCapProgress || {},
  ).reduce((sum, item) => sum + (item?.stars || 0), 0)
  return lessonStars + capStars
}

export function getWorldStars(profile, worldId) {
  return profile?.worldProgress?.[worldId]?.stars || 0
}

export function getTotalStars(profile) {
  if (!profile) return 0
  const nodeStars = Object.values(profile.nodeProgress || {}).reduce(
    (sum, item) => sum + (item.stars || 0),
    0,
  )
  const chessStars = Object.values(
    profile.chessProgress?.completedChapters || {},
  ).reduce((sum, stars) => sum + (stars || 0), 0)
  const sliderStars = Object.values(
    profile.sliderProgress?.solvedPuzzles || {},
  ).reduce((sum, item) => sum + (item?.stars || 0), 0)
  const mathBuildersStars = getMathBuildersStars(profile)
  const worldStars = Object.values(profile.worldProgress || {}).reduce(
    (sum, entry) => sum + (Number(entry?.stars) || 0),
    0,
  )
  return nodeStars + chessStars + sliderStars + mathBuildersStars + worldStars + (profile.bonusStars || 0)
}

export function recordWorldProgress(
  profile,
  worldId,
  { activityId = null, earnedStars = 0, bonusStars = 0, metaPatch = null } = {},
) {
  const prevAll = normalizeWorldProgress(profile?.worldProgress)
  const prev = prevAll[worldId] || makeEmptyWorldEntry()
  const prevStars = prev.stars || 0
  const nextCompleted = { ...prev.completed }

  if (activityId && earnedStars > 0) {
    nextCompleted[activityId] = Math.max(Number(nextCompleted[activityId]) || 0, earnedStars)
  }

  const nextBonusStars = (prev.bonusStars || 0) + (Number(bonusStars) || 0)
  const completedSum = Object.values(nextCompleted).reduce(
    (sum, val) => sum + (Number(val) || 0),
    0,
  )
  const nextStars = Math.max(prevStars, completedSum + nextBonusStars)
  const nextMeta = metaPatch ? { ...prev.meta, ...metaPatch } : { ...prev.meta }

  const nextProfile = {
    ...profile,
    streak:
      earnedStars > 0 || bonusStars > 0
        ? updateStreakOnActivity(profile?.streak)
        : profile?.streak,
    worldProgress: {
      ...prevAll,
      [worldId]: {
        stars: nextStars,
        bonusStars: nextBonusStars,
        completed: nextCompleted,
        meta: nextMeta,
      },
    },
  }

  return {
    nextProfile,
    newStarsAdded: Math.max(0, nextStars - prevStars),
  }
}

export function getUnlockedStickers(totalStars) {
  return STICKER_CATALOG.filter((s) => totalStars >= s.starsRequired)
}

export function getNextStickerToUnlock(totalStars) {
  return STICKER_CATALOG.find((s) => totalStars < s.starsRequired) || null
}

export function calculateStars(firstTryCorrect, totalQuestions) {
  if (firstTryCorrect >= totalQuestions) return 3
  if (firstTryCorrect >= Math.ceil(totalQuestions * 0.65)) return 2
  return 1
}

/**
 * First node of EACH grade tier is unlocked automatically so a child in Tier 1, 2, 3, or 4
 * can start at the beginning of their grade tier immediately!
 * Subsequent nodes within that tier unlock once the prior node has >= 2 stars (or if freeJump is on).
 */
export function isNodeUnlocked(nodeId, profile) {
  if (!profile) return true
  if (profile.freeJump) return true

  const track = nodeId.startsWith('math-') ? MATH_TRACK : READING_TRACK
  const idx = track.findIndex((n) => n.id === nodeId)
  if (idx <= 0) return true

  const currentNode = track[idx]
  const prevNode = track[idx - 1]

  // The first node of any Grade Tier is always unlocked so each child can start their tier right away
  if (currentNode.tier !== prevNode.tier) {
    return true
  }

  const prevStars = profile.nodeProgress?.[prevNode.id]?.stars || 0
  return prevStars >= 2
}

/**
 * Find the active frontier node for Math and Reading within the child's selected Grade Tier
 */
export function getCurrentFrontierNodes(profile) {
  const activeTier = profile?.selectedTier || 2
  const tierMath = MATH_TRACK.filter((n) => n.tier === activeTier)
  const tierReading = READING_TRACK.filter((n) => n.tier === activeTier)

  const mathFrontier =
    tierMath.find((n) => (profile?.nodeProgress?.[n.id]?.stars || 0) < 2) ||
    tierMath[tierMath.length - 1] ||
    MATH_TRACK[0]

  const readingFrontier =
    tierReading.find((n) => (profile?.nodeProgress?.[n.id]?.stars || 0) < 2) ||
    tierReading[tierReading.length - 1] ||
    READING_TRACK[0]

  return {
    mathNode: mathFrontier,
    readingNode: readingFrontier,
  }
}

export function isDailyPracticeDoneToday(profile) {
  const today = getTodayDateString()
  return profile?.streak?.lastCompletedDate === today
}

function updateStreakOnActivity(streak = { count: 0, lastCompletedDate: null }) {
  const today = getTodayDateString()
  const yesterday = getYesterdayDateString()

  if (streak.lastCompletedDate === today) {
    return streak
  }
  if (streak.lastCompletedDate === yesterday) {
    return {
      count: (streak.count || 0) + 1,
      lastCompletedDate: today,
    }
  }
  return {
    count: 1,
    lastCompletedDate: today,
  }
}

export function recordNodeCompletion(profile, nodeId, firstTryCorrect, totalQuestions) {
  const earnedStars = calculateStars(firstTryCorrect, totalQuestions)
  const existing = profile.nodeProgress?.[nodeId] || {
    stars: 0,
    attempts: 0,
    bestScore: 0,
    totalCorrect: 0,
    totalQuestions: 0,
  }

  const nextNodeProgress = {
    ...profile.nodeProgress,
    [nodeId]: {
      stars: Math.max(existing.stars, earnedStars),
      attempts: existing.attempts + 1,
      bestScore: Math.max(existing.bestScore, firstTryCorrect),
      totalCorrect: existing.totalCorrect + firstTryCorrect,
      totalQuestions: existing.totalQuestions + totalQuestions,
    },
  }

  const nextProfile = {
    ...profile,
    streak: updateStreakOnActivity(profile.streak),
    nodeProgress: nextNodeProgress,
  }

  return {
    nextProfile,
    earnedStars,
    newStarsAdded: Math.max(0, earnedStars - existing.stars),
  }
}

export function recordBonusSessionCompletion(profile, bonusStarsEarned = 3) {
  return {
    ...profile,
    bonusStars: (profile.bonusStars || 0) + bonusStarsEarned,
    streak: updateStreakOnActivity(profile.streak),
  }
}

export function updateChessPreferences(profile, patch) {
  const prev = profile?.chessProgress || DEFAULT_CHESS_PROGRESS
  return {
    ...profile,
    chessProgress: {
      ...DEFAULT_CHESS_PROGRESS,
      ...prev,
      ...patch,
      completedChapters: { ...(prev.completedChapters || {}) },
    },
  }
}

export function recordChessChapterCompletion(profile, chapterId, earnedStars) {
  const prev = profile?.chessProgress || DEFAULT_CHESS_PROGRESS
  const existingStars = prev.completedChapters?.[chapterId] || 0
  const bestStars = Math.max(existingStars, earnedStars)

  return {
    nextProfile: {
      ...profile,
      streak: updateStreakOnActivity(profile.streak),
      chessProgress: {
        ...DEFAULT_CHESS_PROGRESS,
        ...prev,
        completedChapters: {
          ...(prev.completedChapters || {}),
          [chapterId]: bestStars,
        },
      },
    },
    newStarsAdded: Math.max(0, bestStars - existingStars),
  }
}

export function updateSliderPreferences(profile, patch) {
  const prev = profile?.sliderProgress || DEFAULT_SLIDER_PROGRESS
  return {
    ...profile,
    sliderProgress: {
      ...DEFAULT_SLIDER_PROGRESS,
      ...prev,
      ...patch,
      solvedPuzzles: { ...(prev.solvedPuzzles || {}) },
    },
  }
}

export function recordSliderPuzzleCompletion(
  profile,
  puzzleId,
  gridSize,
  moves,
  earnedStars = 2,
) {
  const prev = profile?.sliderProgress || DEFAULT_SLIDER_PROGRESS
  const existing = prev.solvedPuzzles?.[puzzleId] || {
    stars: 0,
    solves: 0,
    bestMovesBySize: {},
  }
  const sizeKey = String(gridSize)
  const prevBest = existing.bestMovesBySize?.[sizeKey]
  const nextBest =
    typeof prevBest === 'number' ? Math.min(prevBest, moves) : moves
  const bestStars = Math.max(existing.stars || 0, earnedStars)

  return {
    nextProfile: {
      ...profile,
      streak: updateStreakOnActivity(profile.streak),
      sliderProgress: {
        ...DEFAULT_SLIDER_PROGRESS,
        ...prev,
        solvedPuzzles: {
          ...(prev.solvedPuzzles || {}),
          [puzzleId]: {
            stars: bestStars,
            solves: (existing.solves || 0) + 1,
            bestMovesBySize: {
              ...(existing.bestMovesBySize || {}),
              [sizeKey]: nextBest,
            },
          },
        },
      },
    },
    newStarsAdded: Math.max(0, bestStars - (existing.stars || 0)),
  }
}

export function isMathBuildersUnitUnlocked(unitNumber, profile, units = []) {
  if (!profile) return true
  if (profile.freeJump) return true
  const mb = normalizeMathBuildersProgress(profile.mathBuildersProgress)
  if (unitNumber <= (mb.unlockedUpToUnit || 1) || unitNumber <= 1) return true
  const prevUnit = units.find((u) => u.unitNumber === unitNumber - 1)
  if (!prevUnit || !prevUnit.lessons?.length) return false
  const lastLesson = prevUnit.lessons[prevUnit.lessons.length - 1]
  return (mb.lessonProgress?.[lastLesson.id]?.stars || 0) >= 2
}

export function isMathBuildersLessonUnlocked(lessonId, profile, allLessonsInOrder = []) {
  if (!profile) return true
  if (profile.freeJump) return true
  const mb = normalizeMathBuildersProgress(profile.mathBuildersProgress)
  const idx = allLessonsInOrder.findIndex((l) => l.id === lessonId)
  if (idx <= 0) return true
  const current = allLessonsInOrder[idx]
  const prev = allLessonsInOrder[idx - 1]
  // If parent placed learner at or beyond this unit, unlock the first lesson of that unit (or all lessons in earlier units)
  if (
    current.unitNumber <= (mb.unlockedUpToUnit || 1) &&
    current.unitNumber !== prev.unitNumber
  ) {
    return true
  }
  return (mb.lessonProgress?.[prev.id]?.stars || 0) >= 2
}

export function isMathBuildersCheckpointUnlocked(checkpoint, profile, allUnits = []) {
  if (!profile || !checkpoint) return true
  if (profile.freeJump) return true
  const mb = normalizeMathBuildersProgress(profile.mathBuildersProgress)
  const phaseUnits = allUnits.filter((u) => u.phase === checkpoint.phase)
  if (phaseUnits.length === 0) return true
  const lastUnit = phaseUnits[phaseUnits.length - 1]
  if ((mb.unlockedUpToUnit || 1) > lastUnit.unitNumber) return true
  const lastLesson = lastUnit.lessons?.[lastUnit.lessons.length - 1]
  if (!lastLesson) return false
  return (mb.lessonProgress?.[lastLesson.id]?.stars || 0) >= 2
}

export function isMathBuildersCapstoneUnlocked(profile, allUnits = []) {
  if (!profile) return true
  if (profile.freeJump) return true
  const mb = normalizeMathBuildersProgress(profile.mathBuildersProgress)
  if ((mb.unlockedUpToUnit || 1) >= 17) return true
  const u16 = allUnits.find((u) => u.unitNumber === 16)
  const lastU16 = u16?.lessons?.[u16.lessons.length - 1]
  return Boolean(lastU16 && (mb.lessonProgress?.[lastU16.id]?.stars || 0) >= 2)
}

export function isMathBuildersWarmupDoneToday(profile) {
  const today = getTodayDateString()
  return profile?.mathBuildersProgress?.warmupLastDate === today
}

export function updateMathBuildersPreferences(profile, patch) {
  const prev = normalizeMathBuildersProgress(profile?.mathBuildersProgress)
  return {
    ...profile,
    mathBuildersProgress: {
      ...prev,
      ...patch,
      lessonProgress: { ...prev.lessonProgress },
      thinkingCapProgress: { ...prev.thinkingCapProgress },
      reviewQueue: [...prev.reviewQueue],
    },
  }
}

export function recordMathBuildersLessonCompletion(
  profile,
  lessonId,
  firstTryCorrect,
  totalQuestions,
  missedSkillTags = [],
  lessonSkillTag = null,
) {
  const prev = normalizeMathBuildersProgress(profile?.mathBuildersProgress)
  const earnedStars = calculateStars(firstTryCorrect, totalQuestions)
  const existing = prev.lessonProgress[lessonId] || {
    stars: 0,
    attempts: 0,
    bestFirstTry: 0,
    totalCorrect: 0,
    totalQuestions: 0,
  }

  let nextQueue = [...prev.reviewQueue]
  if (earnedStars === 3 && lessonSkillTag) {
    nextQueue = nextQueue.filter((tag) => tag !== lessonSkillTag)
  }
  for (const tag of missedSkillTags) {
    if (tag && !nextQueue.includes(tag)) {
      nextQueue.push(tag)
    }
  }
  if (nextQueue.length > 12) {
    nextQueue = nextQueue.slice(nextQueue.length - 12)
  }

  const bestStars = Math.max(existing.stars || 0, earnedStars)
  const nextProfile = {
    ...profile,
    streak: updateStreakOnActivity(profile?.streak),
    mathBuildersProgress: {
      ...prev,
      reviewQueue: nextQueue,
      lessonProgress: {
        ...prev.lessonProgress,
        [lessonId]: {
          stars: bestStars,
          attempts: (existing.attempts || 0) + 1,
          bestFirstTry: Math.max(existing.bestFirstTry || 0, firstTryCorrect),
          totalCorrect: (existing.totalCorrect || 0) + firstTryCorrect,
          totalQuestions: (existing.totalQuestions || 0) + totalQuestions,
          lastPracticedAt: getTodayDateString(),
        },
      },
    },
  }

  return {
    nextProfile,
    earnedStars,
    newStarsAdded: Math.max(0, bestStars - (existing.stars || 0)),
  }
}

export function recordMathBuildersThinkingCapCompletion(profile, puzzleId, hintsUsed = 0) {
  const prev = normalizeMathBuildersProgress(profile?.mathBuildersProgress)
  const existing = prev.thinkingCapProgress[puzzleId]
  const earnedStars = 2
  const bestStars = Math.max(existing?.stars || 0, earnedStars)

  const nextProfile = {
    ...profile,
    streak: updateStreakOnActivity(profile?.streak),
    mathBuildersProgress: {
      ...prev,
      thinkingCapProgress: {
        ...prev.thinkingCapProgress,
        [puzzleId]: {
          solved: true,
          hintsUsed: existing?.solved ? Math.min(existing.hintsUsed ?? hintsUsed, hintsUsed) : hintsUsed,
          stars: bestStars,
        },
      },
    },
  }

  return {
    nextProfile,
    earnedStars,
    newStarsAdded: Math.max(0, bestStars - (existing?.stars || 0)),
  }
}

export function recordMathBuildersWarmupCompletion(profile, clearedSkillTags = []) {
  const prev = normalizeMathBuildersProgress(profile?.mathBuildersProgress)
  const today = getTodayDateString()
  const alreadyDoneToday = prev.warmupLastDate === today
  const bonusEarned = alreadyDoneToday ? 1 : 2

  const clearedSet = new Set(clearedSkillTags)
  const nextQueue = prev.reviewQueue.filter((tag) => !clearedSet.has(tag))

  return {
    nextProfile: {
      ...profile,
      bonusStars: (profile?.bonusStars || 0) + bonusEarned,
      streak: updateStreakOnActivity(profile?.streak),
      mathBuildersProgress: {
        ...prev,
        reviewQueue: nextQueue,
        warmupLastDate: today,
        warmupCompletions: (prev.warmupCompletions || 0) + 1,
      },
    },
    bonusEarned,
  }
}
