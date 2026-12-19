import type { StickerReactionType } from '@/types';

/**
 * Pure Web Audio API Sound Effects + Cozy Kawaii Lo-Fi Music Box BGM Engine.
 * Works 100% offline on Desktop, iOS Safari, Android Chrome, and Capacitor APK.
 */
class SoundService {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;
  private musicEnabled = true;
  private musicVolume = 0.35;

  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;
  private musicStarted = false;

  // Cozy Dreamy Room C-major pentatonic music-box melody & gentle pad chords
  private readonly melodyNotes: Array<number | null> = [
    523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
    880.0, null, 783.99, 659.25,    // A5 -  G5 E5
    587.33, 659.25, 783.99, 587.33, // D5 E5 G5 D5
    523.25, null, 392.0, null,      // C5 -  G4 -
    659.25, 783.99, 1046.5, 880.0,  // E5 G5 C6 A5
    783.99, null, 659.25, 587.33,   // G5 -  E5 D5
    523.25, 587.33, 659.25, 783.99, // C5 D5 E5 G5
    523.25, null, null, null,       // C5 -  -  -
  ];

  private readonly padChords: number[][] = [
    [261.63, 329.63, 392.0], // Cmaj
    [220.0, 261.63, 329.63], // Am
    [174.61, 220.0, 261.63], // Fmaj
    [196.0, 246.94, 293.66], // Gmaj
  ];

  setConfig(enabled: boolean, volume: number, musicEnabled?: boolean, musicVolume?: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (typeof musicEnabled === 'boolean') {
      this.musicEnabled = musicEnabled;
    }
    if (typeof musicVolume === 'number') {
      this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    }

    if (!this.musicEnabled) {
      this.stopMusic();
    } else if (this.musicStarted) {
      this.startMusicLoop();
    }
  }

  private getContext(allowEvenIfSfxMuted = false): AudioContext | null {
    if (!allowEvenIfSfxMuted && !this.enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Call on first user gesture to unlock AudioContext and start cozy background music */
  unlockAndStartMusic() {
    this.musicStarted = true;
    const ctx = this.getContext(true);
    if (!ctx) return;
    if (this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  private startMusicLoop() {
    if (this.musicTimer || !this.musicEnabled) return;
    const stepMs = 460; // Cozy ~130 BPM eighth-note music box feel

    const playNextBeat = () => {
      if (!this.musicEnabled || this.musicVolume <= 0.005) return;
      const ctx = this.getContext(true);
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.musicStep % this.melodyNotes.length;
      const note = this.melodyNotes[idx];
      const now = ctx.currentTime;

      // Soft cozy music-box bell note
      if (note) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);

        const peak = 0.11 * this.musicVolume;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.75);
      }

      // Warm pastel pad chord every 8 steps
      if (idx % 8 === 0) {
        const chord = this.padChords[Math.floor(idx / 8) % this.padChords.length];
        for (const freq of chord) {
          const padOsc = ctx.createOscillator();
          const padGain = ctx.createGain();
          padOsc.type = 'triangle';
          padOsc.frequency.setValueAtTime(freq, now);

          const padPeak = 0.036 * this.musicVolume;
          padGain.gain.setValueAtTime(0.0001, now);
          padGain.gain.linearRampToValueAtTime(padPeak, now + 0.35);
          padGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

          padOsc.connect(padGain);
          padGain.connect(ctx.destination);
          padOsc.start(now);
          padOsc.stop(now + 3.45);
        }
      }

      this.musicStep += 1;
    };

    playNextBeat();
    this.musicTimer = setInterval(playNextBeat, stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainScale = 0.25,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext(false);
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const peak = Math.max(0.001, gainScale * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Crisp papery burst for authentic sticker peeling */
  private playNoiseBurst(duration = 0.06, gainScale = 0.08) {
    const ctx = this.getContext(false);
    if (!ctx) return;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainScale * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  playClick() {
    this.playTone(580, 0.07, 'triangle', 0.22, 0, 740);
  }

  /** Crisp paper sticker peel + airy pop */
  playPeel() {
    this.playNoiseBurst(0.065, 0.14);
    this.playTone(340, 0.1, 'sine', 0.24, 0, 720);
    this.playTone(580, 0.08, 'triangle', 0.14, 0.04, 920);
  }

  /** Subtle crystal chime when hovering directly over the accurate target spot */
  playHoverSweetSpot() {
    this.playTone(987.77, 0.09, 'sine', 0.12, 0, 1174.66);
  }

  /** Satisfying cozy sticker stick thump + magical snap sparkle */
  playPlace() {
    this.playTone(230, 0.08, 'sine', 0.3, 0, 150);
    this.playTone(523.25, 0.12, 'triangle', 0.22, 0.02, 783.99);
    this.playTone(1046.5, 0.16, 'sine', 0.16, 0.07);
  }

  /** Gentle elastic boing when dropped in the wrong spot */
  playWrongSpot() {
    this.playTone(330, 0.13, 'sine', 0.18, 0, 220);
    this.playTone(250, 0.12, 'triangle', 0.12, 0.07, 195);
  }

  playDelete() {
    this.playTone(460, 0.14, 'sine', 0.22, 0, 210);
  }

  playSparkle() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'sine', 0.18, idx * 0.055);
    });
  }

  playFusion() {
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.2, idx * 0.065);
    });
  }

  playCelebrate() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.38, 'triangle', 0.22, idx * 0.075);
    });
  }

  playReaction(reaction: StickerReactionType) {
    switch (reaction) {
      case 'purr':
        this.playTone(420, 0.12, 'sine', 0.22, 0, 590);
        this.playTone(590, 0.14, 'sine', 0.2, 0.1, 480);
        break;
      case 'roar':
        this.playTone(190, 0.22, 'sawtooth', 0.14, 0, 110);
        break;
      case 'beep':
        this.playTone(740, 0.08, 'square', 0.1, 0);
        this.playTone(980, 0.1, 'square', 0.1, 0.09);
        break;
      case 'rain':
        this.playTone(880, 0.08, 'sine', 0.14, 0, 620);
        this.playTone(760, 0.08, 'sine', 0.14, 0.08, 520);
        this.playTone(680, 0.08, 'sine', 0.14, 0.16, 460);
        break;
      case 'music':
        this.playTone(523.25, 0.12, 'triangle', 0.2, 0);
        this.playTone(659.25, 0.12, 'triangle', 0.2, 0.11);
        this.playTone(783.99, 0.16, 'triangle', 0.2, 0.22);
        break;
      case 'bloom':
      case 'sparkle':
        this.playSparkle();
        break;
      case 'giggle':
        this.playTone(640, 0.07, 'sine', 0.2, 0, 820);
        this.playTone(720, 0.07, 'sine', 0.2, 0.08, 920);
        break;
      case 'pop':
      default:
        this.playTone(480, 0.09, 'sine', 0.24, 0, 820);
        break;
    }
  }
}

export const soundService = new SoundService();
