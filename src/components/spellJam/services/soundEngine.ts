// Procedural Web Audio API sound effects & cheerful gentle game-show background groove

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public stopAll(): void {
    this.stopMusicLoop();
  }

  public dispose(): void {
    this.stopMusicLoop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public unlock(): void {
    this.getContext();
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.14,
    startOffset = 0,
    endFreq?: number
  ): void {
    if (!this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(620, 0.07, 'sine', 0.09, 0, 820);
  }

  public playKeyPop(index = 0): void {
    const freq = PENTATONIC[Math.abs(index) % PENTATONIC.length];
    this.playTone(freq, 0.14, 'triangle', 0.12);
    this.playTone(freq * 2, 0.09, 'sine', 0.04, 0.01);
  }

  public playBackspace(): void {
    this.playTone(280, 0.09, 'sine', 0.1, 0, 180);
  }

  public playCorrect(streak = 1): void {
    const boost = Math.min(streak - 1, 4) * 35;
    const notes = [523.25 + boost, 659.25 + boost, 783.99 + boost, 1046.5 + boost];
    notes.forEach((f, i) => {
      this.playTone(f, 0.28, 'triangle', 0.14, i * 0.075);
      this.playTone(f * 2, 0.2, 'sine', 0.05, i * 0.075 + 0.02);
    });
  }

  public playGentleMiss(): void {
    this.playTone(392, 0.2, 'triangle', 0.11, 0, 349.23);
    this.playTone(329.63, 0.28, 'sine', 0.1, 0.14, 293.66);
  }

  public playLifeline(): void {
    const arp = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    arp.forEach((f, i) => {
      this.playTone(f, 0.34, 'sine', 0.08, i * 0.055);
    });
  }

  public playTick(urgent = false): void {
    this.playTone(urgent ? 980 : 660, 0.05, 'triangle', urgent ? 0.09 : 0.045);
  }

  public playFanfare(): void {
    const melody = [
      { f: 523.25, t: 0.0, d: 0.18 },
      { f: 659.25, t: 0.14, d: 0.18 },
      { f: 783.99, t: 0.28, d: 0.2 },
      { f: 1046.5, t: 0.45, d: 0.55 },
      { f: 783.99, t: 0.45, d: 0.55 },
      { f: 659.25, t: 0.45, d: 0.55 },
    ];
    melody.forEach((n) => {
      this.playTone(n.f, n.d, 'triangle', 0.14, n.t);
      this.playTone(n.f * 0.5, n.d, 'sine', 0.07, n.t);
    });

    if (this.sfxEnabled) {
      const ctx = this.getContext();
      if (ctx) {
        const bufferSize = ctx.sampleRate * 1.4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1400;
        filter.Q.value = 0.7;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime + 0.15);
        gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.55);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(ctx.currentTime + 0.15);
      }
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const bassNotes = [130.81, 130.81, 174.61, 196.0, 146.83, 146.83, 196.0, 164.81];
    const marimbaNotes = [523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 659.25, 523.25, 0, 783.99, 880, 783.99, 0, 659.25, 587.33];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const step = this.musicStep++;

      const melodyF = marimbaNotes[step % marimbaNotes.length];
      if (melodyF > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(melodyF, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.02, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      }

      if (step % 2 === 0) {
        const bassF = bassNotes[(step / 2) % bassNotes.length];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bassF, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.022, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      }
    }, 340);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
