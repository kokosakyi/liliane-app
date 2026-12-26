import React from 'react';
import { ArrowLeft, Bot, Play, User } from 'lucide-react';
import { AgeLevel, CharacterId, GameMode, PlayerSlot } from '../types/game';
import { CHARACTERS } from '../data/characters';
import { AGE_LEVEL_META } from '../data/wordDatabase';

interface CharacterSelectProps {
  mode: GameMode;
  players: PlayerSlot[];
  onUpdatePlayer: (index: number, patch: Partial<PlayerSlot>) => void;
  onSelectMainChar: (id: CharacterId) => void;
  onBack: () => void;
  onConfirm: () => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({
  mode,
  players,
  onUpdatePlayer,
  onSelectMainChar,
  onBack,
  onConfirm,
}) => {
  const mainPlayer = players[0];

  return (
    <div className="char-select-layout">
      <div className="title-top-bar ui-interactive">
        <button type="button" className="btn-toy btn-ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>
        <div className="glass-pill stat-pill" style={{ fontSize: '1rem' }}>
          {mode === 'competition' ? '🎭 Build Your Spelling Bee Cast' : '⭐ Choose Your Contestant'}
        </div>
        <button type="button" className="btn-toy btn-emerald" onClick={onConfirm}>
          <Play size={18} />
          <span>{mode === 'practice' ? 'Enter Treehouse' : mode === 'competition' ? 'Start Bee!' : 'Go Live!'}</span>
        </button>
      </div>

      <div className="char-select-main">
        <div className="glass-panel char-panel ui-interactive">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#fde047', letterSpacing: '0.04em' }}>
              PLAYER 1
            </div>
            <label
              htmlFor="sj-p1-name"
              style={{ display: 'block', fontSize: '0.8rem', marginTop: '5px', marginBottom: '4px', color: '#cbd5e1', fontWeight: 700 }}
            >
              Speller Name
            </label>
            <input
              id="sj-p1-name"
              type="text"
              maxLength={14}
              className="text-input"
              value={mainPlayer.name}
              onChange={(e) => onUpdatePlayer(0, { name: e.target.value })}
              placeholder="Enter name..."
            />
          </div>

          <div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 700, marginBottom: '6px' }}>
              Pick a 3D Character
            </div>
            <div className="char-grid">
              {CHARACTERS.map((c) => {
                const active = mainPlayer.characterId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`char-card ${active ? 'active' : ''}`}
                    onClick={() => onSelectMainChar(c.id)}
                  >
                    <span className="char-avatar-dot" style={{ background: c.badgeColor }}>
                      <img
                        src={c.image}
                        alt={c.name}
                        className="char-portrait-img"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          img.style.display = 'none';
                        }}
                      />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--sj-font-display)', fontWeight: 700, fontSize: '0.92rem' }}>
                        {c.name}
                      </div>
                      <div style={{ fontSize: '0.67rem', color: '#cbd5e1', lineHeight: 1.15 }}>
                        {c.catchphrase}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="sj-p1-age"
              style={{ display: 'block', fontSize: '0.8rem', marginBottom: '4px', color: '#cbd5e1', fontWeight: 700 }}
            >
              Age / Word Difficulty
            </label>
            <select
              id="sj-p1-age"
              className="text-input"
              value={mainPlayer.ageLevel}
              onChange={(e) => onUpdatePlayer(0, { ageLevel: Number(e.target.value) as AgeLevel })}
            >
              {AGE_LEVEL_META.map((m) => (
                <option key={m.level} value={m.level}>
                  {m.emoji} {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mode === 'competition' ? (
          <div className="glass-panel char-panel ui-interactive">
            <div style={{ fontFamily: 'var(--sj-font-display)', fontSize: '1.04rem', color: '#fde047' }}>
              👥 Spelling Bee Opponents
            </div>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#cbd5e1' }}>
              Play against friendly AI kids OR toggle to Human for family pass-and-play!
            </p>
            {[1, 2].map((idx) => {
              const p = players[idx];
              return (
                <div
                  key={p.id}
                  style={{
                    padding: '9px',
                    borderRadius: '14px',
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '0.83rem' }}>Player {idx + 1}</strong>
                    <button
                      type="button"
                      className={`toggle-btn ${!p.isAI ? 'on' : ''}`}
                      onClick={() => onUpdatePlayer(idx, { isAI: !p.isAI })}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', fontSize: '0.76rem' }}
                    >
                      {p.isAI ? <Bot size={13} /> : <User size={13} />}
                      {p.isAI ? 'AI Kid' : 'Human'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <input
                      type="text"
                      maxLength={12}
                      className="text-input"
                      value={p.name}
                      onChange={(e) => onUpdatePlayer(idx, { name: e.target.value })}
                      aria-label={`Player ${idx + 1} name`}
                      style={{ padding: '6px 9px', fontSize: '0.83rem' }}
                    />
                    <select
                      className="text-input"
                      value={p.characterId}
                      onChange={(e) => onUpdatePlayer(idx, { characterId: e.target.value as CharacterId })}
                      aria-label={`Player ${idx + 1} character`}
                      style={{ padding: '6px 8px', fontSize: '0.82rem' }}
                    >
                      {CHARACTERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.emoji} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <select
                    className="text-input"
                    value={p.ageLevel}
                    onChange={(e) => onUpdatePlayer(idx, { ageLevel: Number(e.target.value) as AgeLevel })}
                    aria-label={`Player ${idx + 1} age difficulty`}
                    style={{ padding: '6px 8px', fontSize: '0.8rem' }}
                  >
                    {AGE_LEVEL_META.map((m) => (
                      <option key={m.level} value={m.level}>
                        {m.emoji} {m.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
};
