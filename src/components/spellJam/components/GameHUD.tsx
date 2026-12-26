import React, { useMemo } from 'react';
import {
  BookOpen,
  Coins,
  Delete,
  Eye,
  Flame,
  Globe,
  HelpCircle,
  Home,
  Lightbulb,
  MessageSquareQuote,
  Pause,
  Play,
  Settings,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GameMode,
  GameSettings,
  LifelineState,
  PlayerSlot,
  WordEntry,
} from '../types/game';
import { maskWordInSentence } from '../data/wordDatabase';
import { CHARACTER_MAP } from '../data/characters';

export const PRIZE_LADDER = [
  '$100',
  '$500',
  '$1,000',
  '$2,500',
  '$5,000',
  '$10,000',
  '$50,000',
  '$100,000',
  '$500,000',
  '$1,000,000',
];

const ABC_ROWS = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
  ['J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'],
  ['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'],
];

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

interface GameHUDProps {
  mode: GameMode;
  word: WordEntry;
  typed: string;
  revealedIndices: number[];
  status: 'idle' | 'typing' | 'peek' | 'correct' | 'wrong' | 'victory';
  feedbackText: string;
  activeClueTab: 'sentence' | 'definition' | 'origin';
  roundIndex: number;
  totalRounds: number;
  starCoins: number;
  streak: number;
  timeLeft: number;
  maxTime: number;
  lifelines: LifelineState;
  wordChoices: string[] | null;
  players: PlayerSlot[];
  activePlayerIndex: number;
  aiTurnActive: boolean;
  settings: GameSettings;
  onHome: () => void;
  onOpenSettings: () => void;
  onToggleMusic: () => void;
  onToggleMotion: () => void;
  onToggleKeyboardLayout: () => void;
  onSpeakWord: () => void;
  onSpeakPhonics: () => void;
  onSelectClue: (tab: 'sentence' | 'definition' | 'origin') => void;
  onPeekWord: () => void;
  onUseRevealLetter: () => void;
  onUseWordChoices: () => void;
  onUseSkip: () => void;
  onPickChoice: (choice: string) => void;
  onKeyLetter: (letter: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  mode,
  word,
  typed,
  revealedIndices,
  status,
  feedbackText,
  activeClueTab,
  roundIndex,
  totalRounds,
  starCoins,
  streak,
  timeLeft,
  maxTime,
  lifelines,
  wordChoices,
  players,
  activePlayerIndex,
  aiTurnActive,
  settings,
  onHome,
  onOpenSettings,
  onToggleMusic,
  onToggleMotion,
  onToggleKeyboardLayout,
  onSpeakWord,
  onSpeakPhonics,
  onSelectClue,
  onPeekWord,
  onUseRevealLetter,
  onUseWordChoices,
  onUseSkip,
  onPickChoice,
  onKeyLetter,
  onBackspace,
  onSubmit,
}) => {
  const rows = settings.keyboardLayout === 'abc' ? ABC_ROWS : QWERTY_ROWS;
  const inputLocked = aiTurnActive || status === 'correct' || status === 'peek' || status === 'victory';
  const canBackspace = mode !== 'competition' || settings.allowBackspaceInCompetition;

  const maskedSentence = useMemo(
    () => maskWordInSentence(word.sentence, word.word),
    [word.sentence, word.word]
  );

  const clueDisplay =
    activeClueTab === 'definition'
      ? word.kidDefinition
      : activeClueTab === 'origin'
      ? `Language Origin: ${word.origin} • Phonics: ${word.phonics}`
      : maskedSentence;

  const timerRatio = maxTime > 0 ? Math.max(0, Math.min(1, timeLeft / maxTime)) : 1;
  const timerColor = timeLeft <= 6 ? '#fb7185' : timeLeft <= 12 ? '#fbbf24' : '#34d399';
  const activePlayer = players[activePlayerIndex] || players[0];

  return (
    <div className="hud-root">
      <div>
        <div className="hud-top">
          <div className="hud-top-group ui-interactive">
            <button type="button" className="btn-toy btn-ghost" onClick={onHome} style={{ padding: '6px 11px', fontSize: '0.84rem' }}>
              <Home size={15} />
              <span>Menu</span>
            </button>
            <div className="glass-pill stat-pill">
              {mode === 'practice' && '🌳 Treehouse Practice'}
              {mode === 'gameshow' && '🎬 Starlight Game Show'}
              {mode === 'competition' && '🎭 Grand Bee Auditorium'}
            </div>
            <div className="glass-pill stat-pill">
              <span>
                {mode === 'gameshow'
                  ? `Step ${roundIndex + 1}/${PRIZE_LADDER.length}`
                  : mode === 'practice'
                  ? `Word ${roundIndex + 1}/${totalRounds}`
                  : `Round ${Math.floor(roundIndex / Math.max(1, players.length)) + 1}`}
              </span>
            </div>
          </div>

          <div className="hud-top-group ui-interactive">
            <div className="glass-pill stat-pill">
              <Coins size={15} color="#fde047" />
              <span>{starCoins}</span>
            </div>
            {streak >= 2 && (
              <div className="glass-pill stat-pill" style={{ borderColor: '#fb923c', color: '#fed7aa' }}>
                <Flame size={15} color="#fb923c" />
                <span>{streak}x</span>
              </div>
            )}
            <button
              type="button"
              className="btn-toy btn-ghost"
              onClick={onToggleMusic}
              aria-label={settings.musicEnabled ? 'Mute background music' : 'Play background music'}
              style={{ padding: '6px 9px' }}
            >
              {settings.musicEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button
              type="button"
              className="btn-toy btn-ghost"
              onClick={onToggleMotion}
              aria-label={settings.reducedStageMotion ? 'Resume stage motion' : 'Pause stage motion'}
              style={{ padding: '6px 9px' }}
            >
              {settings.reducedStageMotion ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button
              type="button"
              className="btn-toy btn-ghost"
              onClick={onOpenSettings}
              aria-label="Open settings"
              style={{ padding: '6px 9px' }}
            >
              <Settings size={15} />
            </button>
          </div>
        </div>

        <div className="hud-side-row">
          <div className={`${mode === 'practice' ? 'glass-panel-warm' : 'glass-panel'} clue-card ui-interactive`}>
            <div className="clue-header">
              {settings.showPictureClues && (
                <div className="clue-emoji" aria-hidden="true">
                  {word.emoji}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fde047', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {word.category} • {word.word.length} letters
                  {mode === 'competition' && activePlayer ? ` • ${activePlayer.name}’s Turn` : ''}
                </div>
                <p className="clue-text">{clueDisplay}</p>
              </div>
            </div>

            <div className="clue-actions">
              <button type="button" className="btn-chip btn-chip-primary" onClick={onSpeakWord}>
                <Volume2 size={13} /> Hear Word
              </button>
              <button type="button" className="btn-chip btn-chip-pink" onClick={onSpeakPhonics}>
                <Sparkles size={13} /> Phonics
              </button>
              <button
                type="button"
                className={`btn-chip ${activeClueTab === 'sentence' ? 'btn-chip-gold' : ''}`}
                onClick={() => onSelectClue('sentence')}
              >
                <MessageSquareQuote size={12} /> Sentence
              </button>
              <button
                type="button"
                className={`btn-chip ${activeClueTab === 'definition' ? 'btn-chip-gold' : ''}`}
                onClick={() => onSelectClue('definition')}
              >
                <BookOpen size={12} /> Meaning
              </button>
              <button
                type="button"
                className={`btn-chip ${activeClueTab === 'origin' ? 'btn-chip-gold' : ''}`}
                onClick={() => onSelectClue('origin')}
              >
                <Globe size={12} /> Origin
              </button>
              {mode === 'practice' && (
                <button
                  type="button"
                  className="btn-chip btn-chip-gold"
                  onClick={onPeekWord}
                  disabled={status === 'peek' || status === 'correct'}
                >
                  <Eye size={13} /> Peek
                </button>
              )}
            </div>
          </div>

          <div className="right-hud-stack ui-interactive">
            {mode === 'gameshow' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                <div className="timer-badge" aria-label={`${timeLeft} seconds remaining`}>
                  <svg width="50" height="50" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                    <circle cx="25" cy="25" r="20" fill="rgba(12,18,42,0.86)" stroke="rgba(255,255,255,0.22)" strokeWidth="4.5" />
                    <circle
                      cx="25"
                      cy="25"
                      r="20"
                      fill="none"
                      stroke={timerColor}
                      strokeWidth="4.5"
                      strokeDasharray={2 * Math.PI * 20}
                      strokeDashoffset={2 * Math.PI * 20 * (1 - timerRatio)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span style={{ position: 'relative', color: timerColor }}>{timeLeft}</span>
                </div>
                <div className="lifeline-bar" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <button type="button" className="lifeline-btn" onClick={onUseRevealLetter} disabled={lifelines.revealLetter || inputLocked}>
                    <Lightbulb size={12} /> Reveal Letter
                  </button>
                  <button type="button" className="lifeline-btn" onClick={onUseWordChoices} disabled={lifelines.wordChoices || inputLocked}>
                    <HelpCircle size={12} /> Word Choices
                  </button>
                  <button type="button" className="lifeline-btn" onClick={onUseSkip} disabled={lifelines.skipWord || inputLocked}>
                    <SkipForward size={12} /> Skip
                  </button>
                </div>

                <div className="glass-panel prize-ladder">
                  {[...PRIZE_LADDER].reverse().map((prize, rIdx) => {
                    const realIdx = PRIZE_LADDER.length - 1 - rIdx;
                    const cls =
                      realIdx === roundIndex
                        ? 'prize-row current'
                        : realIdx < roundIndex
                        ? 'prize-row passed'
                        : 'prize-row';
                    return (
                      <div key={prize} className={cls}>
                        <span>{realIdx + 1}</span>
                        <span>{prize}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === 'competition' && (
              <div className="contestant-strip">
                {players.map((p, i) => {
                  const prof = CHARACTER_MAP[p.characterId];
                  return (
                    <div
                      key={p.id}
                      className={`contestant-pill ${i === activePlayerIndex ? 'active' : ''} ${p.eliminated ? 'eliminated' : ''}`}
                    >
                      <img src={prof.image} alt={prof.name} className="contestant-pill-avatar" />
                      <span>{p.name}</span>
                      <span style={{ color: '#fde047' }}>⭐{p.score}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="hud-bottom ui-interactive">
        {feedbackText && (
          <div
            className={`feedback-banner animate-pop-in ${
              status === 'correct' || status === 'victory'
                ? 'feedback-correct'
                : status === 'peek'
                ? 'feedback-peek'
                : 'feedback-wrong'
            }`}
            role="status"
            aria-live="polite"
          >
            {feedbackText}
          </div>
        )}

        {wordChoices && (
          <div className="choices-grid animate-pop-in">
            {wordChoices.map((choice) => (
              <button key={choice} type="button" className="choice-card" onClick={() => onPickChoice(choice)}>
                {choice}
              </button>
            ))}
          </div>
        )}

        <div className="tiles-row" aria-label="Spelled letters">
          {Array.from({ length: word.word.length }, (_, i) => {
            const showCorrect = status === 'peek' || status === 'correct' || status === 'victory';
            const displayChar = showCorrect ? word.word[i] : typed[i] || '';
            const isHinted = revealedIndices.includes(i);
            const isActive = !showCorrect && i === typed.length && !inputLocked;
            const cls = [
              'letter-tile',
              showCorrect ? 'correct' : '',
              status === 'wrong' ? 'wrong' : '',
              !showCorrect && isHinted ? 'hinted' : '',
              !showCorrect && displayChar && !isHinted ? 'filled' : '',
              isActive ? 'active' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div key={i} className={cls}>
                {displayChar}
              </div>
            );
          })}
        </div>

        <div className="keyboard-dock">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="kb-row">
              {rIdx === rows.length - 1 && (
                <button
                  type="button"
                  className="kb-key kb-key-toggle"
                  onClick={onToggleKeyboardLayout}
                  title="Switch between ABC and QWERTY layout"
                >
                  {settings.keyboardLayout === 'abc' ? 'QWERTY' : 'ABC'}
                </button>
              )}
              {row.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  className={`kb-key ${VOWELS.has(letter) ? 'kb-key-vowel' : ''}`}
                  disabled={inputLocked || typed.length >= word.word.length}
                  onClick={() => onKeyLetter(letter)}
                >
                  {letter}
                </button>
              ))}
              {rIdx === rows.length - 1 && (
                <>
                  <button
                    type="button"
                    className="kb-key kb-key-wide kb-key-back"
                    disabled={inputLocked || !canBackspace || typed.length === 0}
                    onClick={onBackspace}
                    aria-label="Delete last letter"
                  >
                    <Delete size={16} />
                    <span>Del</span>
                  </button>
                  <button
                    type="button"
                    className="kb-key kb-key-wide kb-key-submit"
                    disabled={inputLocked || typed.length === 0}
                    onClick={onSubmit}
                  >
                    CHECK!
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
