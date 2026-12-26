import { GameSettings, ProgressData } from '../types/game';

const settingsKeyFor = (profileId: string) => `spelljam_settings_v2_${profileId || 'default'}`;
const progressKeyFor = (profileId: string) => `spelljam_progress_v2_${profileId || 'default'}`;

export const DEFAULT_SETTINGS: GameSettings = {
  sfxEnabled: true,
  musicEnabled: true,
  speechRate: 'slow',
  speakLetters: true,
  letterVoice: 'auto',
  characterStyle: 'realistic',
  keyboardLayout: 'abc',
  showPictureClues: true,
  allowBackspaceInCompetition: true,
  reducedStageMotion: false,
};

export const DEFAULT_PROGRESS: ProgressData = {
  masteredWords: [],
  trickyWords: [],
  starCoins: 0,
  trophiesWon: 0,
  gamesPlayed: 0,
  bestStreak: 0,
  customWords: [],
  unlockedBadges: [],
};

export function loadSettings(profileId = 'default'): GameSettings {
  try {
    const raw = localStorage.getItem(settingsKeyFor(profileId));
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings, profileId = 'default'): void {
  try {
    localStorage.setItem(settingsKeyFor(profileId), JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(profileId = 'default'): ProgressData {
  try {
    const raw = localStorage.getItem(progressKeyFor(profileId));
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      masteredWords: Array.isArray(parsed.masteredWords) ? parsed.masteredWords : [],
      trickyWords: Array.isArray(parsed.trickyWords) ? parsed.trickyWords : [],
      customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: ProgressData, profileId = 'default'): void {
  try {
    localStorage.setItem(progressKeyFor(profileId), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
