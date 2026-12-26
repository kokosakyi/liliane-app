// Hybrid Speech Engine: Google Gemini kid A-Z WAV recordings + Free Dictionary API word MP3 + Web Speech API fallback

class SpeechEngine {
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeLetterAudio: HTMLAudioElement | null = null;
  private letterAudioCache = new Map<string, HTMLAudioElement>();
  private previewTimers: number[] = [];
  private initialized = false;
  public onSpeakingChange: ((speaking: boolean) => void) | null = null;

  private ensureVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const priorities = [
      (v: SpeechSynthesisVoice) => /Google US English/i.test(v.name),
      (v: SpeechSynthesisVoice) => /Microsoft Aria|Microsoft Jenny|Microsoft Ana/i.test(v.name),
      (v: SpeechSynthesisVoice) => /Samantha|Allison|Karen/i.test(v.name),
      (v: SpeechSynthesisVoice) => v.lang === 'en-US' && !/compact/i.test(v.name),
      (v: SpeechSynthesisVoice) => v.lang.startsWith('en'),
    ];

    for (const matcher of priorities) {
      const found = voices.find(matcher);
      if (found) {
        this.preferredVoice = found;
        return found;
      }
    }
    this.preferredVoice = voices[0];
    return this.preferredVoice;
  }

  public init(): void {
    if (this.initialized || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.initialized = true;
    this.ensureVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      this.ensureVoice();
    };
  }

  public stop(): void {
    this.previewTimers.forEach((id) => window.clearTimeout(id));
    this.previewTimers = [];
    if (this.activeLetterAudio) {
      try {
        this.activeLetterAudio.pause();
        this.activeLetterAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeLetterAudio = null;
    }
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.onSpeakingChange?.(false);
  }

  public speakText(
    text: string,
    options: { rate?: number; pitch?: number; cancelFirst?: boolean } = {}
  ): Promise<void> {
    this.init();
    const { rate = 0.9, pitch = 1.08, cancelFirst = true } = options;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return Promise.resolve();
    }

    if (cancelFirst) {
      this.stop();
    }

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = this.ensureVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-US';
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = 1;

      this.onSpeakingChange?.(true);
      const done = () => {
        this.onSpeakingChange?.(false);
        resolve();
      };
      utterance.onend = done;
      utterance.onerror = done;

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        done();
      }
    });
  }

  public async speakWord(
    word: string,
    options: { slow?: boolean; audioUrl?: string } = {}
  ): Promise<void> {
    this.init();
    this.stop();
    const { slow = false, audioUrl } = options;

    if (!slow && audioUrl) {
      const normalized = audioUrl.startsWith('//') ? `https:${audioUrl}` : audioUrl;
      const played = await this.tryPlayAudio(normalized);
      if (played) return;
    }

    await this.speakText(word, {
      rate: slow ? 0.65 : 0.88,
      pitch: 1.08,
      cancelFirst: false,
    });
  }

  public async speakPhonics(word: string, phonics: string): Promise<void> {
    this.init();
    this.stop();
    const spokenChunks = phonics.replace(/-/g, ', ');
    await this.speakText(`${word}.`, { rate: 0.68, pitch: 1.05, cancelFirst: false });
    await this.speakText(`${spokenChunks}.`, { rate: 0.66, pitch: 1.12, cancelFirst: false });
  }

  private getLetterAudio(letter: string, voice: 'girl' | 'boy'): HTMLAudioElement {
    const key = `${voice}/${letter}`;
    let audio = this.letterAudioCache.get(key);
    if (!audio) {
      audio = new Audio(`/audio/spell-jam/letters/${voice}/${letter}.wav`);
      audio.preload = 'auto';
      this.letterAudioCache.set(key, audio);
    }
    return audio;
  }

  public preloadLetters(voice: 'girl' | 'boy'): void {
    if (typeof window === 'undefined') return;
    for (let code = 97; code <= 122; code++) {
      this.getLetterAudio(String.fromCharCode(code), voice);
    }
  }

  public speakLetter(letter: string, voice: 'girl' | 'boy' = 'girl'): void {
    const lower = letter.trim().toLowerCase();
    if (!/^[a-z]$/.test(lower)) return;

    if (this.activeLetterAudio) {
      try {
        this.activeLetterAudio.pause();
        this.activeLetterAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeLetterAudio = null;
    }

    if (typeof window !== 'undefined') {
      const audio = this.getLetterAudio(lower, voice);
      audio.currentTime = 0;
      this.activeLetterAudio = audio;
      audio.onended = () => {
        if (this.activeLetterAudio === audio) this.activeLetterAudio = null;
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.init();
          const spoken = lower === 'a' ? 'ay' : lower;
          void this.speakText(spoken, { rate: 1.08, pitch: 1.2, cancelFirst: true });
        });
      }
      return;
    }

    this.init();
    const spoken = lower === 'a' ? 'ay' : lower;
    void this.speakText(spoken, { rate: 1.08, pitch: 1.2, cancelFirst: true });
  }

  public previewLetterVoice(voice: 'girl' | 'boy'): void {
    this.stop();
    const sample = ['a', 'b', 'c'];
    sample.forEach((letter, idx) => {
      const id = window.setTimeout(() => {
        this.speakLetter(letter, voice);
      }, idx * 720);
      this.previewTimers.push(id);
    });
  }

  private tryPlayAudio(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const audio = new Audio(url);
        this.activeAudio = audio;
        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          this.onSpeakingChange?.(false);
          if (this.activeAudio === audio) this.activeAudio = null;
          resolve(ok);
        };
        audio.onplay = () => this.onSpeakingChange?.(true);
        audio.onended = () => finish(true);
        audio.onerror = () => finish(false);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => finish(false));
        }
        window.setTimeout(() => {
          if (!settled && audio.readyState < 2) finish(false);
        }, 1600);
      } catch {
        resolve(false);
      }
    });
  }
}

export const speechEngine = new SpeechEngine();
