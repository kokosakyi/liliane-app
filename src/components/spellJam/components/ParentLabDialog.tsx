import React, { useState } from 'react';
import { BookOpen, Loader2, Plus, Search, Sparkles, Trash2, Volume2 } from 'lucide-react';
import { AgeLevel, ProgressData, WordEntry } from '../types/game';
import { AGE_LEVEL_META } from '../data/wordDatabase';
import { fetchBonusThemedWords, lookupCustomWord } from '../services/dictionaryApi';
import { speechEngine } from '../services/speechEngine';
import { DialogShell } from './DialogShell';

interface ParentLabDialogProps {
  open: boolean;
  onClose: () => void;
  ageLevel: AgeLevel;
  progress: ProgressData;
  onAddCustomWords: (words: WordEntry[]) => void;
  onRemoveCustomWord: (word: string) => void;
  onLaunchTrickyPractice: () => void;
}

const BONUS_TOPICS = ['space', 'ocean', 'dinosaurs', 'music', 'animals', 'magic'];

export const ParentLabDialog: React.FC<ParentLabDialogProps> = ({
  open,
  onClose,
  ageLevel,
  progress,
  onAddCustomWords,
  onRemoveCustomWord,
  onLaunchTrickyPractice,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<WordEntry | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [topicLoading, setTopicLoading] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setStatusMsg('');
    setPreview(null);
    const result = await lookupCustomWord(query, ageLevel);
    setLoading(false);
    if (!result) {
      setStatusMsg('Word not found in dictionary API (check spelling or internet).');
      return;
    }
    setPreview(result);
  };

  const handleSavePreview = () => {
    if (!preview) return;
    onAddCustomWords([preview]);
    setStatusMsg(`Added "${preview.word}" to My Words!`);
    setQuery('');
    setPreview(null);
  };

  const handleLoadTopic = async (topic: string) => {
    setTopicLoading(topic);
    setStatusMsg('');
    const words = await fetchBonusThemedWords(topic, ageLevel);
    setTopicLoading(null);
    if (words.length === 0) {
      setStatusMsg(`Could not load bonus words for "${topic}" right now.`);
      return;
    }
    onAddCustomWords(words);
    setStatusMsg(`Added ${words.length} new "${topic}" bonus words from Dictionary + Datamuse API!`);
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      titleId="sj-parent-lab-title"
      title={
        <>
          <BookOpen size={22} color="#fde047" />
          Parent Word Lab &amp; Progress
        </>
      }
      footer={
        <>
          {progress.trickyWords.length > 0 && (
            <button type="button" className="btn-toy btn-gold" onClick={onLaunchTrickyPractice}>
              <Sparkles size={16} /> Drill Tricky Words ({progress.trickyWords.length})
            </button>
          )}
          <form method="dialog">
            <button type="submit" className="btn-toy btn-emerald">
              Done
            </button>
          </form>
        </>
      }
    >
      <div className="summary-stats">
        <div className="summary-stat-box">
          <strong>{progress.masteredWords.length}</strong>
          <span>Words Mastered</span>
        </div>
        <div className="summary-stat-box">
          <strong>{progress.bestStreak}x</strong>
          <span>Best Streak</span>
        </div>
        <div className="summary-stat-box">
          <strong>{progress.gamesPlayed}</strong>
          <span>Games Played</span>
        </div>
      </div>

      <div
        style={{
          padding: '14px',
          borderRadius: '18px',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.14)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div>
          <strong style={{ fontFamily: 'var(--sj-font-display)', fontSize: '1.02rem', color: '#fde047' }}>
            Lookup &amp; Add School Words (Live Dictionary API)
          </strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
            Fetches real human audio pronunciation, definition, and example sentence from dictionaryapi.dev!
          </div>
        </div>
        <form onSubmit={handleLookup} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            className="text-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try butterfly, dragon, rainbow..."
            autoFocus
            aria-label="Lookup a word to add"
          />
          <button type="submit" className="btn-toy btn-violet" disabled={loading || !query.trim()} style={{ whiteSpace: 'nowrap' }}>
            {loading ? <Loader2 size={17} /> : <Search size={17} />}
            <span>Lookup</span>
          </button>
        </form>

        {preview && (
          <div
            style={{
              padding: '12px',
              borderRadius: '14px',
              background: 'rgba(56,189,248,0.14)',
              border: '1.5px solid rgba(125,211,252,0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: '7px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <strong style={{ fontFamily: 'var(--sj-font-display)', fontSize: '1.15rem', textTransform: 'capitalize' }}>
                {preview.word}{' '}
                <span style={{ fontSize: '0.82rem', color: '#bae6fd' }}>({preview.phonics})</span>
              </strong>
              <button
                type="button"
                className="btn-chip btn-chip-primary"
                onClick={() => void speechEngine.speakWord(preview.word, { audioUrl: preview.audioUrl })}
              >
                <Volume2 size={14} /> Hear Audio
              </button>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#f8fafc' }}>
              <strong>Definition:</strong> {preview.kidDefinition}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
              <strong>Sentence:</strong> {preview.sentence}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-toy btn-emerald" onClick={handleSavePreview} style={{ padding: '7px 14px', fontSize: '0.86rem' }}>
                <Plus size={16} /> Add to My Words
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <div role="status" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#86efac' }}>
            {statusMsg}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <strong style={{ fontFamily: 'var(--sj-font-display)', fontSize: '0.98rem' }}>
          Load Bonus Topic Pack ({AGE_LEVEL_META.find((m) => m.level === ageLevel)?.shortLabel})
        </strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
          {BONUS_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className="btn-chip btn-chip-gold"
              disabled={topicLoading !== null}
              onClick={() => void handleLoadTopic(topic)}
              style={{ textTransform: 'capitalize', padding: '7px 13px' }}
            >
              {topicLoading === topic ? <Loader2 size={14} /> : <Sparkles size={13} />}
              <span>{topic}</span>
            </button>
          ))}
        </div>
      </div>

      {progress.customWords.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <strong style={{ fontFamily: 'var(--sj-font-display)', fontSize: '0.98rem' }}>
            My Custom Words ({progress.customWords.length})
          </strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
            {progress.customWords.map((w) => (
              <span
                key={w.word}
                className="glass-pill"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 10px', fontSize: '0.82rem', fontWeight: 800 }}
              >
                {w.emoji} {w.word}
                <button
                  type="button"
                  onClick={() => onRemoveCustomWord(w.word)}
                  aria-label={`Remove ${w.word}`}
                  style={{ border: 'none', background: 'transparent', color: '#fda4af', cursor: 'pointer', padding: 0, display: 'inline-flex' }}
                >
                  <Trash2 size={13} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </DialogShell>
  );
};
