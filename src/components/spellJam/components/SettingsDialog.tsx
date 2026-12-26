import React from 'react';
import { Settings, Volume2 } from 'lucide-react';
import { GameSettings, LetterVoiceMode } from '../types/game';
import { speechEngine } from '../services/speechEngine';
import { DialogShell } from './DialogShell';

const VOICE_MODES: Array<{ value: LetterVoiceMode; label: string }> = [
  { value: 'auto', label: 'Auto (Character)' },
  { value: 'girl', label: '👧 Girl' },
  { value: 'boy', label: '👦 Boy' },
];

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdate: (patch: Partial<GameSettings>) => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onClose,
  settings,
  onUpdate,
}) => {
  return (
    <DialogShell
      open={open}
      onClose={onClose}
      titleId="sj-settings-dialog-title"
      title={
        <>
          <Settings size={22} color="#fde047" />
          Spell-Jam 3D Settings
        </>
      }
      footer={
        <form method="dialog">
          <button type="submit" className="btn-toy btn-emerald" autoFocus>
            Done
          </button>
        </form>
      }
    >
      <div className="setting-row">
        <div>
          <strong>Character Style</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
            Nano Banana realistic 3D renders vs classic vinyl-toy 3D meshes
          </div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.characterStyle === 'realistic' ? 'on' : ''}`}
          onClick={() =>
            onUpdate({
              characterStyle: settings.characterStyle === 'realistic' ? 'toy' : 'realistic',
            })
          }
        >
          {settings.characterStyle === 'realistic' ? '✨ Realistic 3D' : '🧸 Classic Toy 3D'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Voice Speed</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Slow speed is extra clear for ages 4–6</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.speechRate === 'slow' ? 'on' : ''}`}
          onClick={() => onUpdate({ speechRate: settings.speechRate === 'slow' ? 'normal' : 'slow' })}
        >
          {settings.speechRate === 'slow' ? '🐢 Slow' : '🐇 Normal'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Speak Letters When Tapped</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Reads each letter aloud for early spellers</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.speakLetters ? 'on' : ''}`}
          onClick={() => onUpdate({ speakLetters: !settings.speakLetters })}
        >
          {settings.speakLetters ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="setting-row" style={{ flexWrap: 'wrap' }}>
        <div>
          <strong>Letter Voice Pack</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
            Google Gemini kid A–Z recordings — Auto matches Maya/Zara/Hana &amp; Leo/Finn/Mateo
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '7px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {VOICE_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                className={`toggle-btn ${settings.letterVoice === m.value ? 'on' : ''}`}
                onClick={() => onUpdate({ letterVoice: m.value })}
                style={{ padding: '5px 11px', fontSize: '0.8rem' }}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn-chip btn-chip-pink"
              onClick={() => speechEngine.previewLetterVoice('girl')}
            >
              <Volume2 size={13} /> Test Girl (A-B-C)
            </button>
            <button
              type="button"
              className="btn-chip btn-chip-primary"
              onClick={() => speechEngine.previewLetterVoice('boy')}
            >
              <Volume2 size={13} /> Test Boy (A-B-C)
            </button>
          </div>
        </div>
      </div>

      <div className="setting-row">
        <div>
          <strong>Keyboard Layout</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>ABC order is easier for 5-year-olds</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.keyboardLayout === 'abc' ? 'on' : ''}`}
          onClick={() => onUpdate({ keyboardLayout: settings.keyboardLayout === 'abc' ? 'qwerty' : 'abc' })}
        >
          {settings.keyboardLayout === 'abc' ? 'ABC Order' : 'QWERTY'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Picture Emoji Clues</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Show helpful visual clue beside each word</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.showPictureClues ? 'on' : ''}`}
          onClick={() => onUpdate({ showPictureClues: !settings.showPictureClues })}
        >
          {settings.showPictureClues ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Sound Effects</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Musical key pops, sparkles &amp; celebration fanfare</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.sfxEnabled ? 'on' : ''}`}
          onClick={() => onUpdate({ sfxEnabled: !settings.sfxEnabled })}
        >
          {settings.sfxEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Background Music</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Soft marimba studio groove</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.musicEnabled ? 'on' : ''}`}
          onClick={() => onUpdate({ musicEnabled: !settings.musicEnabled })}
        >
          {settings.musicEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Allow Backspace in Competition</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Classic Spell-Jam locked typos — keep ON for young kids!</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.allowBackspaceInCompetition ? 'on' : ''}`}
          onClick={() => onUpdate({ allowBackspaceInCompetition: !settings.allowBackspaceInCompetition })}
        >
          {settings.allowBackspaceInCompetition ? 'Kid-Friendly ON' : 'Classic Strict'}
        </button>
      </div>

      <div className="setting-row">
        <div>
          <strong>Pause Stage Motion</strong>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Stops sweeping lights, floating stars &amp; confetti</div>
        </div>
        <button
          type="button"
          className={`toggle-btn ${settings.reducedStageMotion ? 'on' : ''}`}
          onClick={() => onUpdate({ reducedStageMotion: !settings.reducedStageMotion })}
        >
          {settings.reducedStageMotion ? 'Calm Mode' : 'Full Show'}
        </button>
      </div>
    </DialogShell>
  );
};
