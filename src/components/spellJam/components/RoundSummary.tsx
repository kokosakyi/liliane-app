import React from 'react';
import { Home, RotateCcw, Sparkles } from 'lucide-react';
import { RoundSummaryData } from '../types/game';
import { CHARACTER_MAP } from '../data/characters';

interface RoundSummaryProps {
  summary: RoundSummaryData;
  onPlayAgain: () => void;
  onPracticeTricky: () => void;
  onHome: () => void;
}

export const RoundSummary: React.FC<RoundSummaryProps> = ({
  summary,
  onPlayAgain,
  onPracticeTricky,
  onHome,
}) => {
  return (
    <div className="summary-overlay">
      <div className="glass-panel summary-card ui-interactive animate-pop-in">
        <div style={{ fontSize: '2.8rem', lineHeight: 1 }}>{summary.won ? '🏆' : '🌟'}</div>
        <h1 className="brand-title" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.4rem)' }}>
          {summary.mode === 'competition'
            ? `${summary.winnerName || 'Champion'} Wins the Bee!`
            : summary.mode === 'gameshow'
            ? summary.won
              ? 'Million-Star Champion!'
              : `Awesome Run! (${summary.prizeReached || '$0'})`
            : 'Super Speller Session!'}
        </h1>
        <p style={{ margin: 0, color: '#e2e8f0', fontWeight: 700, fontSize: '0.96rem' }}>
          {summary.won
            ? 'Barnaby, Buzzby, and the whole crowd are cheering for you!'
            : 'Every word you try helps your spelling brain sparkle even brighter!'}
        </p>

        <div className="summary-stats">
          <div className="summary-stat-box">
            <strong>+{summary.coinsEarned}</strong>
            <span>Star Coins</span>
          </div>
          <div className="summary-stat-box">
            <strong>{summary.correctWords.length}</strong>
            <span>Words Spelled</span>
          </div>
          <div className="summary-stat-box">
            <strong>{summary.finalStreak}x</strong>
            <span>Best Streak</span>
          </div>
        </div>

        {summary.standings && summary.standings.length > 0 && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[...summary.standings]
              .sort((a, b) => b.score - a.score)
              .map((p, i) => {
                const prof = CHARACTER_MAP[p.characterId];
                return (
                  <div
                    key={p.id}
                    className="setting-row"
                    style={{
                      padding: '8px 14px',
                      borderColor: i === 0 ? '#fde047' : 'rgba(255,255,255,0.12)',
                      background: i === 0 ? 'rgba(245,158,11,0.22)' : 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--sj-font-display)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <span>{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                      <img src={prof.image} alt={prof.name} className="contestant-pill-avatar" />
                      <span>{p.name}</span>
                    </span>
                    <span style={{ color: '#fde047', fontWeight: 800 }}>
                      ⭐ {p.score} ({p.wordsCorrect}/{p.wordsAttempted})
                    </span>
                  </div>
                );
              })}
          </div>
        )}

        {summary.correctWords.length > 0 && (
          <div style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#86efac', marginBottom: '5px' }}>
              ✅ Shined Bright:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {summary.correctWords.map((w) => (
                <span
                  key={w}
                  className="glass-pill"
                  style={{ padding: '4px 10px', fontSize: '0.78rem', fontWeight: 800, background: 'rgba(16,185,129,0.25)', borderColor: '#34d399' }}
                >
                  {w}
                </span>
              ))}
            </div>
          </div>
        )}

        {summary.missedWords.length > 0 && (
          <div style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fde68a', marginBottom: '5px' }}>
              🔁 Saved to Tricky Words to Practice:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {summary.missedWords.map((w) => (
                <span
                  key={w}
                  className="glass-pill"
                  style={{ padding: '4px 10px', fontSize: '0.78rem', fontWeight: 800, background: 'rgba(245,158,11,0.22)', borderColor: '#fbbf24' }}
                >
                  {w}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginTop: '6px' }}>
          <button type="button" className="btn-toy btn-emerald" onClick={onPlayAgain}>
            <RotateCcw size={17} /> Play Again
          </button>
          {summary.missedWords.length > 0 && (
            <button type="button" className="btn-toy btn-gold" onClick={onPracticeTricky}>
              <Sparkles size={17} /> Practice Tricky
            </button>
          )}
          <button type="button" className="btn-toy btn-ghost" onClick={onHome}>
            <Home size={17} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
