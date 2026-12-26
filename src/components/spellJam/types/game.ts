export type GameMode = 'practice' | 'competition' | 'gameshow';

export type Screen = 'title' | 'character-select' | 'playing' | 'summary';

export type AgeLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type WordDeckFilter = 'age' | 'tricky' | 'custom';

export interface WordEntry {
  word: string;
  ageLevel: AgeLevel;
  category: string;
  emoji: string;
  phonics: string;
  kidDefinition: string;
  sentence: string;
  origin: string;
  trickyDecoys: [string, string, string];
  isCustom?: boolean;
  audioUrl?: string;
}

export type CharacterId = 'maya' | 'leo' | 'zara' | 'finn' | 'hana' | 'mateo';

export type HairStyle = 'pigtails' | 'spiky' | 'braidedBuns' | 'curls' | 'bob' | 'waves';

export type AccessoryType = 'starClips' | 'glasses' | 'goldBeads' | 'cap' | 'bowHeadband' | 'bowTie';

export type LetterVoiceMode = 'auto' | 'girl' | 'boy';

export type CharacterStyle = 'realistic' | 'toy';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  voiceGender: 'girl' | 'boy';
  emoji: string;
  image: string;
  badgeColor: string;
  skin: string;
  hair: string;
  primaryOutfit: string;
  secondaryOutfit: string;
  accent: string;
  shoeColor: string;
  hairStyle: HairStyle;
  accessory: AccessoryType;
  bio: string;
  catchphrase: string;
}

export type ContestantAnimation =
  | 'idle'
  | 'wave'
  | 'thinking'
  | 'typing'
  | 'correct'
  | 'wrong'
  | 'victory';

export interface PlayerSlot {
  id: string;
  name: string;
  characterId: CharacterId;
  isAI: boolean;
  ageLevel: AgeLevel;
  score: number;
  streak: number;
  eliminated: boolean;
  wordsCorrect: number;
  wordsAttempted: number;
}

export interface LifelineState {
  revealLetter: boolean;
  wordChoices: boolean;
  skipWord: boolean;
}

export interface GameSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  speechRate: 'slow' | 'normal';
  speakLetters: boolean;
  letterVoice: LetterVoiceMode;
  characterStyle: CharacterStyle;
  keyboardLayout: 'abc' | 'qwerty';
  showPictureClues: boolean;
  allowBackspaceInCompetition: boolean;
  reducedStageMotion: boolean;
}

export interface ProgressData {
  masteredWords: string[];
  trickyWords: string[];
  starCoins: number;
  trophiesWon: number;
  gamesPlayed: number;
  bestStreak: number;
  customWords: WordEntry[];
  unlockedBadges: string[];
}

export interface DictionaryLookupResult {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  example: string;
  audioUrl?: string;
  origin?: string;
}

export interface JumbotronState {
  mode: GameMode | 'menu';
  headerText: string;
  subText: string;
  wordLength: number;
  typed: string;
  revealedIndices: number[];
  revealWord?: string;
  status: 'idle' | 'typing' | 'peek' | 'correct' | 'wrong' | 'victory';
  accentColor: string;
  prizeLabel?: string;
}

export interface RoundSummaryData {
  mode: GameMode;
  won: boolean;
  coinsEarned: number;
  correctWords: string[];
  missedWords: string[];
  finalStreak: number;
  prizeReached?: string;
  standings?: PlayerSlot[];
  winnerName?: string;
}
