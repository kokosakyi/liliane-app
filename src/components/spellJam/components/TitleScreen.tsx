import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Coins,
  Settings,
  Sparkles,
  Trophy,
  Tv,
  Users,
  Wand2,
} from 'lucide-react';
import { AgeLevel, CharacterId, GameMode, ProgressData, WordDeckFilter } from '../types/game';
import { AGE_LEVEL_META } from '../data/wordDatabase';
import { CHARACTER_MAP } from '../data/characters';

interface TitleScreenProps {
  ageLevel: AgeLevel;
  onSelectAge: (level: AgeLevel) => void;
  deckFilter: WordDeckFilter;
  onSelectDeckFilter: (filter: WordDeckFilter) => void;
  selectedCharacter: CharacterId;
  progress: ProgressData;
  onStartMode: (mode: GameMode) => void;
  onOpenCharSelect: () => void;
  onOpenSettings: () => void;
  onOpenParentLab: () => void;
  onExit?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  ageLevel,
  onSelectAge,
  deckFilter,
  onSelectDeckFilter,
  selectedCharacter,
  progress,
  onStartMode,
  onOpenCharSelect,
  onOpenSettings,
  onOpenParentLab,
  onExit,
}) => {
  const char = CHARACTER_MAP[selectedCharacter];

  return (
    <div className="title-screen">
      <div className="title-top-bar">
        <div className="hud-top-group ui-interactive">
          {onExit && (
            <button
              type="button"
              className="btn-toy btn-ghost"
              onClick={onExit}
              style={{ padding: '7px 12px', fontSize: '0.86rem' }}
            >
              <ArrowLeft size={16} />
              <span>Reading</span>
            </button>
          )}
          <div className="glass-pill stat-pill">
            <Coins size={17} color="#fde047" />
            <span>{progress.starCoins.toLocaleString()}</span>
          </div>
          <div className="glass-pill stat-pill">
            <Trophy size={17} color="#fbbf24" />
            <span>{progress.trophiesWon}</span>
          </div>
          <button
            type="button"
            className="btn-toy btn-ghost"
            onClick={onOpenCharSelect}
            style={{ padding: '5px 12px 5px 6px', fontSize: '0.88rem' }}
          >
            <img
              src={char.image}
              alt={char.name}
              className="char-chip-avatar"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <span>{char.name}</span>
          </button>
        </div>

        <div className="hud-top-group ui-interactive">
          <button
            type="button"
            className="btn-toy btn-violet"
            onClick={onOpenParentLab}
            style={{ padding: '7px 13px', fontSize: '0.86rem' }}
          >
            <BookOpen size={16} />
            <span>Word Lab</span>
          </button>
          <button
            type="button"
            className="btn-toy btn-ghost"
            onClick={onOpenSettings}
            aria-label="Open settings"
            style={{ padding: '7px 10px' }}
          >
            <Settings size={17} />
          </button>
        </div>
      </div>

      <div className="title-bottom-dock ui-interactive">
        <div
          className="glass-pill"
          style={{
            padding: '5px 16px',
            fontSize: '0.88rem',
            fontWeight: 800,
            color: '#fef3c7',
            borderColor: 'rgba(253, 224, 71, 0.45)',
          }}
        >
          ✨ The Magical 3D Spelling Bee &amp; Game Show • Google Gemini Kid Voices
        </div>
        <div className="age-strip" role="group" aria-label="Choose age level">
          {AGE_LEVEL_META.map((item) => (
            <button
              key={item.level}
              type="button"
              className={`age-chip ${deckFilter === 'age' && ageLevel === item.level ? 'active' : ''}`}
              onClick={() => {
                onSelectDeckFilter('age');
                onSelectAge(item.level);
              }}
            >
              <span>{item.emoji}</span>
              <span>{item.shortLabel}</span>
            </button>
          ))}
          {progress.trickyWords.length > 0 && (
            <button
              type="button"
              className={`age-chip ${deckFilter === 'tricky' ? 'active' : ''}`}
              onClick={() => onSelectDeckFilter('tricky')}
            >
              <span>🔁</span>
              <span>Tricky ({progress.trickyWords.length})</span>
            </button>
          )}
          {progress.customWords.length > 0 && (
            <button
              type="button"
              className={`age-chip ${deckFilter === 'custom' ? 'active' : ''}`}
              onClick={() => onSelectDeckFilter('custom')}
            >
              <span>✨</span>
              <span>My Words ({progress.customWords.length})</span>
            </button>
          )}
        </div>

        <div className="mode-grid">
          <button type="button" className="mode-card mode-card-practice" onClick={() => onStartMode('practice')}>
            <span className="mode-card-badge">
              <Wand2 size={12} /> Relaxed • No Timer
            </span>
            <span className="mode-card-title">
              <Sparkles size={20} color="#fde047" /> Practice Mode
            </span>
            <p className="mode-card-desc">
              Peek at words first, sound out slow phonics, and practice 8 cozy words with Barnaby &amp; Buzzby!
            </p>
            <span className="mode-card-venue">🌳 Storybook Treehouse</span>
          </button>

          <button type="button" className="mode-card mode-card-gameshow" onClick={() => onStartMode('gameshow')}>
            <span className="mode-card-badge">
              <Tv size={12} /> 3 Lifelines • Prize Ladder
            </span>
            <span className="mode-card-title">
              <Tv size={20} color="#38bdf8" /> Game Show Mode
            </span>
            <p className="mode-card-desc">
              Climb the 10-step Starlight Prize Ladder up to $1,000,000 with Reveal, Word Choices &amp; Skip!
            </p>
            <span className="mode-card-venue">🎬 Starlight Studio Stage</span>
          </button>

          <button type="button" className="mode-card mode-card-competition" onClick={() => onStartMode('competition')}>
            <span className="mode-card-badge">
              <Users size={12} /> AI Kids or Family 3P
            </span>
            <span className="mode-card-title">
              <Trophy size={20} color="#fde047" /> Competition Mode
            </span>
            <p className="mode-card-desc">
              Step up to the brass mic in a 3-player Spelling Bee! Mix ages so parents &amp; kids play together.
            </p>
            <span className="mode-card-venue">🎭 Grand Bee Auditorium</span>
          </button>
        </div>
      </div>
    </div>
  );
};
