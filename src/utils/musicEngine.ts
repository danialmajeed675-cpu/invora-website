import type { InvitationCategory, MusicPreset } from '../types';

export interface MusicPresetConfig {
  label: string;
  stepMs: number;
  instrument: 'sitar-harp' | 'velvet-piano' | 'strings' | 'dholki-folk' | 'marimba-chimes' | 'lounge';
  // Multi-bar chord progression (frequencies in Hz; each chord lasts 8 steps)
  chords: number[][];
  // 32-step expressive melody (0 = rest for natural musical breathing)
  melody: number[];
  percussion?: 'dholki' | 'shaker' | 'none';
  droneHz?: number;
  filterHz: number;
}

export const MUSIC_PRESET_CONFIGS: Record<MusicPreset, MusicPresetConfig> = {
  'wedding-sitar-harp': {
    label: 'Shahi Sitar & Santoor (Raag Yaman)',
    stepMs: 310,
    instrument: 'sitar-harp',
    droneHz: 146.83, // D3 Tanpura drone
    chords: [
      [146.83, 220.0, 293.66, 369.99], // Dmaj
      [123.47, 185.0, 246.94, 329.63], // Bm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [110.0, 164.81, 220.0, 277.18],  // A
    ],
    melody: [
      440.0, 0, 587.33, 554.37, 493.88, 0, 440.0, 369.99,
      329.63, 369.99, 440.0, 0, 392.0, 369.99, 329.63, 0,
      293.66, 0, 369.99, 440.0, 493.88, 554.37, 587.33, 0,
      659.25, 587.33, 554.37, 440.0, 369.99, 440.0, 293.66, 0,
    ],
    percussion: 'shaker',
    filterHz: 2600,
  },
  'wedding-champagne-waltz': {
    label: 'Royal Walima Waltz (Strings & Harp)',
    stepMs: 330,
    instrument: 'velvet-piano',
    droneHz: 130.81,
    chords: [
      [130.81, 196.0, 261.63, 329.63], // Cmaj
      [110.0, 164.81, 220.0, 261.63],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
    ],
    melody: [
      523.25, 0, 493.88, 523.25, 659.25, 0, 587.33, 0,
      440.0, 0, 523.25, 493.88, 440.0, 392.0, 329.63, 0,
      349.23, 440.0, 523.25, 0, 659.25, 587.33, 523.25, 0,
      493.88, 440.0, 392.0, 0, 440.0, 493.88, 523.25, 0,
    ],
    percussion: 'none',
    filterHz: 2200,
  },
  'wedding-velvet-strings': {
    label: 'Barat Shehnai & Velvet Strings',
    stepMs: 360,
    instrument: 'strings',
    droneHz: 123.47, // B2
    chords: [
      [123.47, 185.0, 246.94, 311.13], // Bmaj
      [164.81, 246.94, 329.63, 392.0], // Emaj
      [146.83, 220.0, 293.66, 369.99], // D
      [185.0, 220.0, 277.18, 369.99],  // F#m7
    ],
    melody: [
      392.0, 0, 440.0, 493.88, 587.33, 0, 493.88, 440.0,
      369.99, 0, 392.0, 440.0, 329.63, 0, 293.66, 0,
      329.63, 392.0, 440.0, 0, 493.88, 587.33, 659.25, 0,
      587.33, 493.88, 440.0, 0, 392.0, 369.99, 329.63, 0,
    ],
    percussion: 'shaker',
    filterHz: 1950,
  },
  'wedding-piano-minimal': {
    label: 'Nikkah Serenity Piano & Harp',
    stepMs: 340,
    instrument: 'velvet-piano',
    chords: [
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [110.0, 164.81, 220.0, 293.66],  // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
    ],
    melody: [
      392.0, 493.88, 523.25, 0, 659.25, 0, 587.33, 523.25,
      493.88, 0, 392.0, 0, 329.63, 392.0, 440.0, 0,
      523.25, 587.33, 659.25, 0, 783.99, 0, 659.25, 587.33,
      523.25, 440.0, 392.0, 0, 440.0, 493.88, 392.0, 0,
    ],
    percussion: 'none',
    filterHz: 2100,
  },
  'wedding-rose-serenade': {
    label: 'Gulab Garden Flute & Harp',
    stepMs: 320,
    instrument: 'sitar-harp',
    droneHz: 174.61,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 349.23], // Dm7
      [116.54, 174.61, 233.08, 293.66], // Bbmaj
      [130.81, 196.0, 261.63, 349.23], // C7sus4
    ],
    melody: [
      523.25, 0, 587.33, 659.25, 698.46, 0, 659.25, 587.33,
      523.25, 0, 440.0, 523.25, 587.33, 0, 440.0, 0,
      349.23, 440.0, 523.25, 0, 587.33, 698.46, 659.25, 0,
      587.33, 523.25, 440.0, 0, 392.0, 440.0, 523.25, 0,
    ],
    percussion: 'shaker',
    filterHz: 2400,
  },
  'mehndi-genda-dholki': {
    label: 'Genda Phool Dholki & Tappe Groove',
    stepMs: 225,
    instrument: 'dholki-folk',
    droneHz: 130.81,
    chords: [
      [130.81, 196.0, 261.63, 329.63],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
      [130.81, 196.0, 261.63, 329.63],
    ],
    melody: [
      523.25, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 0,
      440.0, 493.88, 523.25, 587.33, 523.25, 440.0, 392.0, 0,
      392.0, 440.0, 523.25, 523.25, 659.25, 587.33, 523.25, 0,
      440.0, 523.25, 587.33, 493.88, 440.0, 392.0, 523.25, 0,
    ],
    percussion: 'dholki',
    filterHz: 2800,
  },
  'mehndi-folk-jhoomar': {
    label: 'Rasm-e-Heena Punjabi Dholki Folk',
    stepMs: 215,
    instrument: 'dholki-folk',
    droneHz: 146.83,
    chords: [
      [146.83, 220.0, 293.66, 369.99],
      [196.0, 246.94, 293.66, 392.0],
      [110.0, 164.81, 220.0, 277.18],
      [146.83, 220.0, 293.66, 369.99],
    ],
    melody: [
      587.33, 0, 587.33, 659.25, 587.33, 554.37, 440.0, 0,
      493.88, 554.37, 587.33, 0, 493.88, 440.0, 369.99, 0,
      440.0, 493.88, 587.33, 659.25, 739.99, 659.25, 587.33, 0,
      554.37, 493.88, 440.0, 369.99, 440.0, 493.88, 587.33, 0,
    ],
    percussion: 'dholki',
    filterHz: 2800,
  },
  'mehndi-sufi-lantern': {
    label: 'Sufi Qawwali Lantern & Tabla',
    stepMs: 265,
    instrument: 'sitar-harp',
    droneHz: 130.81,
    chords: [
      [130.81, 196.0, 261.63, 329.63],
      [110.0, 164.81, 220.0, 293.66],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 349.23],
    ],
    melody: [
      392.0, 440.0, 523.25, 0, 587.33, 659.25, 587.33, 523.25,
      493.88, 440.0, 392.0, 0, 329.63, 392.0, 440.0, 0,
      523.25, 0, 587.33, 659.25, 783.99, 659.25, 587.33, 0,
      523.25, 493.88, 440.0, 392.0, 440.0, 493.88, 523.25, 0,
    ],
    percussion: 'dholki',
    filterHz: 2300,
  },
  'birthday-peony-chimes': {
    label: 'Sparkling Celebration Chimes',
    stepMs: 245,
    instrument: 'marimba-chimes',
    chords: [
      [196.0, 246.94, 293.66, 392.0],
      [146.83, 220.0, 293.66, 369.99],
      [164.81, 246.94, 329.63, 392.0],
      [130.81, 196.0, 261.63, 329.63],
    ],
    melody: [
      587.33, 0, 659.25, 783.99, 739.99, 659.25, 587.33, 0,
      493.88, 587.33, 659.25, 0, 587.33, 493.88, 440.0, 0,
      392.0, 493.88, 587.33, 659.25, 783.99, 0, 659.25, 587.33,
      523.25, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 0,
    ],
    percussion: 'shaker',
    filterHz: 2900,
  },
  'birthday-sunny-marimba': {
    label: 'Sunny Party Marimba Groove',
    stepMs: 230,
    instrument: 'marimba-chimes',
    chords: [
      [130.81, 196.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [110.0, 164.81, 220.0, 261.63],
      [174.61, 220.0, 261.63, 349.23],
    ],
    melody: [
      523.25, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0,
      493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 0,
      440.0, 523.25, 659.25, 0, 783.99, 659.25, 523.25, 0,
      587.33, 523.25, 440.0, 392.0, 440.0, 493.88, 523.25, 0,
    ],
    percussion: 'shaker',
    filterHz: 2700,
  },
  'birthday-jazz-nocturne': {
    label: 'Midnight Soirée Velvet Lounge',
    stepMs: 290,
    instrument: 'lounge',
    chords: [
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 233.08, 293.66, 349.23], // G7/Gm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [110.0, 164.81, 207.65, 261.63], // A7alt
    ],
    melody: [
      440.0, 0, 523.25, 587.33, 659.25, 0, 523.25, 440.0,
      392.0, 0, 440.0, 523.25, 493.88, 0, 392.0, 0,
      329.63, 392.0, 440.0, 523.25, 587.33, 0, 523.25, 440.0,
      392.0, 349.23, 329.63, 0, 392.0, 440.0, 293.66, 0,
    ],
    percussion: 'shaker',
    filterHz: 1950,
  },
  'engagement-jasmine-lute': {
    label: 'Mangni Jasmine Harp & Strings',
    stepMs: 315,
    instrument: 'sitar-harp',
    droneHz: 174.61,
    chords: [
      [174.61, 220.0, 261.63, 349.23],
      [130.81, 196.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 349.23],
      [116.54, 174.61, 233.08, 293.66],
    ],
    melody: [
      523.25, 0, 587.33, 659.25, 587.33, 523.25, 440.0, 0,
      392.0, 440.0, 523.25, 0, 493.88, 440.0, 392.0, 0,
      349.23, 440.0, 523.25, 587.33, 698.46, 0, 659.25, 587.33,
      523.25, 440.0, 392.0, 0, 440.0, 493.88, 523.25, 0,
    ],
    percussion: 'none',
    filterHz: 2350,
  },
  'anniversary-heirloom-cello': {
    label: 'Golden Years Warm Strings',
    stepMs: 350,
    instrument: 'strings',
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [164.81, 246.94, 329.63, 392.0],
      [130.81, 196.0, 261.63, 329.63],
      [146.83, 220.0, 293.66, 369.99],
    ],
    melody: [
      392.0, 0, 493.88, 587.33, 523.25, 493.88, 440.0, 0,
      392.0, 0, 329.63, 392.0, 440.0, 0, 369.99, 0,
      392.0, 440.0, 493.88, 0, 587.33, 659.25, 587.33, 0,
      523.25, 493.88, 440.0, 0, 369.99, 440.0, 392.0, 0,
    ],
    percussion: 'none',
    filterHz: 1850,
  },
  'anniversary-golden-memoir': {
    label: 'Golden Memoir Piano Romance',
    stepMs: 325,
    instrument: 'velvet-piano',
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [146.83, 220.0, 293.66, 369.99],
      [164.81, 246.94, 329.63, 392.0],
      [130.81, 196.0, 261.63, 329.63],
    ],
    melody: [
      587.33, 0, 659.25, 739.99, 659.25, 587.33, 493.88, 0,
      440.0, 493.88, 587.33, 0, 523.25, 493.88, 440.0, 0,
      392.0, 493.88, 587.33, 659.25, 783.99, 0, 739.99, 659.25,
      587.33, 493.88, 440.0, 0, 493.88, 587.33, 523.25, 0,
    ],
    percussion: 'none',
    filterHz: 2250,
  },
  'anniversary-blush-sonnet': {
    label: 'Silk Sonnet Acoustic Harp',
    stepMs: 320,
    instrument: 'sitar-harp',
    chords: [
      [146.83, 220.0, 261.63, 349.23],
      [116.54, 174.61, 233.08, 293.66],
      [130.81, 196.0, 261.63, 329.63],
      [174.61, 220.0, 261.63, 349.23],
    ],
    melody: [
      440.0, 0, 523.25, 587.33, 523.25, 440.0, 349.23, 0,
      392.0, 440.0, 523.25, 0, 440.0, 392.0, 349.23, 0,
      349.23, 440.0, 523.25, 0, 587.33, 659.25, 587.33, 0,
      523.25, 440.0, 392.0, 0, 440.0, 392.0, 349.23, 0,
    ],
    percussion: 'none',
    filterHz: 2150,
  },
};

const CATEGORY_FALLBACK_PRESET: Record<InvitationCategory, MusicPreset> = {
  Wedding: 'wedding-sitar-harp',
  Mehndi: 'mehndi-genda-dholki',
  Birthday: 'birthday-peony-chimes',
  Engagement: 'engagement-jasmine-lute',
  Anniversary: 'anniversary-heirloom-cello',
  Party: 'birthday-jazz-nocturne',
};

/**
 * Rich multi-layered Web Audio instrumental engine for INVORA invitations.
 * Features lush stereo hall reverb, warm chord beds, expressive sitar/harp/piano/strings
 * harmonic synthesis, and realistic Dholki/Tabla + ghungroo percussion.
 */
class InvitationMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private step = 0;
  private isPlaying = false;
  private isMuted = true;
  private baseVolume = 0.28;

  private createReverbIR(ctx: AudioContext): AudioBuffer {
    const duration = 1.65;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i += 1) {
        const decay = Math.pow(1 - i / length, 3.2);
        const white = Math.random() * 2 - 1;
        // 1-pole low-pass smoothing eliminates static hiss & crackling in reverb tail
        lp = lp * 0.78 + white * 0.22;
        data[i] = lp * decay * 0.24;
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    return buffer;
  }

  private ensureContext(volume = this.baseVolume) {
    this.baseVolume = Math.min(0.65, Math.max(0.05, volume));
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Gentle mastering compressor + limiter for clean, distortion-free output
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 24;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.24;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.baseVolume;

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.85;

      this.wetBus = this.ctx.createGain();
      this.wetBus.gain.value = 0.22;

      const convolver = this.ctx.createConvolver();
      convolver.buffer = this.createReverbIR(this.ctx);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);

      this.dryBus.connect(compressor);
      this.wetBus.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    } else if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.baseVolume,
        this.ctx.currentTime,
        0.05,
      );
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private connectOutput(node: AudioNode, wetAmount = 0.28) {
    if (!this.dryBus || !this.wetBus) return;
    node.connect(this.dryBus);
    if (wetAmount > 0 && this.ctx) {
      const send = this.ctx.createGain();
      send.gain.value = Math.min(0.4, wetAmount);
      node.connect(send);
      send.connect(this.wetBus);
    }
  }

  private playWarmChordBed(notes: number[], durationSec: number, gainLevel = 0.04) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.025;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.linearRampToValueAtTime(840, now + durationSec * 0.45);
    filter.frequency.linearRampToValueAtTime(480, now + durationSec);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + Math.min(0.7, durationSec * 0.25));
    env.gain.setValueAtTime(gainLevel * 0.8, now + durationSec * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.12);

    filter.connect(env);
    this.connectOutput(env, 0.35);

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -3 : 3, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + durationSec + 0.18);
    });
  }

  private playPluckOrLead(
    freq: number,
    durationSec: number,
    instrument: MusicPresetConfig['instrument'],
    filterHz: number,
  ) {
    if (!this.ctx || freq <= 0) return;
    const now = this.ctx.currentTime + 0.025;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.7;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);

    if (instrument === 'sitar-harp') {
      filter.frequency.setValueAtTime(Math.min(2200, filterHz), now);
      filter.frequency.exponentialRampToValueAtTime(520, now + durationSec);

      const mainOsc = this.ctx.createOscillator();
      mainOsc.type = 'triangle';
      mainOsc.frequency.setValueAtTime(freq * 0.996, now);
      mainOsc.frequency.exponentialRampToValueAtTime(freq, now + 0.035);

      const overOsc = this.ctx.createOscillator();
      overOsc.type = 'sine';
      overOsc.frequency.setValueAtTime(freq * 2, now);
      const overGain = this.ctx.createGain();
      overGain.gain.setValueAtTime(0.08, now);
      overGain.gain.exponentialRampToValueAtTime(0.004, now + durationSec * 0.55);

      env.gain.linearRampToValueAtTime(0.125, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.35);

      mainOsc.connect(filter);
      overOsc.connect(overGain);
      overGain.connect(filter);
      filter.connect(env);
      this.connectOutput(env, 0.34);

      mainOsc.start(now);
      overOsc.start(now);
      mainOsc.stop(now + durationSec * 1.4);
      overOsc.stop(now + durationSec * 1.4);
      return;
    }

    if (instrument === 'velvet-piano' || instrument === 'lounge') {
      filter.frequency.setValueAtTime(Math.min(1800, filterHz), now);
      filter.frequency.exponentialRampToValueAtTime(600, now + durationSec * 1.15);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.09, now);
      g2.gain.exponentialRampToValueAtTime(0.004, now + durationSec * 0.5);

      env.gain.linearRampToValueAtTime(0.12, now + 0.022);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.25);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(env);
      this.connectOutput(env, 0.3);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durationSec * 1.3);
      osc2.stop(now + durationSec * 1.3);
      return;
    }

    if (instrument === 'strings') {
      filter.frequency.setValueAtTime(Math.min(1450, filterHz), now);
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      oscA.type = 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq, now);
      oscA.detune.setValueAtTime(-4, now);
      oscB.detune.setValueAtTime(4, now);

      env.gain.linearRampToValueAtTime(0.095, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.35);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(env);
      this.connectOutput(env, 0.38);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + durationSec * 1.4);
      oscB.stop(now + durationSec * 1.4);
      return;
    }

    // Dholki-folk & marimba-chimes (pure rounded sine + soft bell overtone)
    filter.frequency.setValueAtTime(Math.min(2200, filterHz), now);
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const sparkle = this.ctx.createOscillator();
    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(freq * 2, now);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.08, now);
    sg.gain.exponentialRampToValueAtTime(0.004, now + 0.16);

    env.gain.linearRampToValueAtTime(0.125, now + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.1);

    osc.connect(filter);
    sparkle.connect(sg);
    sg.connect(filter);
    filter.connect(env);
    this.connectOutput(env, 0.25);

    osc.start(now);
    sparkle.start(now);
    osc.stop(now + durationSec * 1.15);
    sparkle.stop(now + durationSec * 1.15);
  }

  private playDholkiHit(stepInBar: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.025;
    if (stepInBar === 0 || stepInBar === 6) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(stepInBar === 0 ? 112 : 124, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.14);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.18, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      osc.connect(env);
      this.connectOutput(env, 0.1);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    if (stepInBar === 2 || stepInBar === 3 || stepInBar === 4 || stepInBar === 7) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      const pitch = stepInBar === 4 ? 290 : 235;
      osc.frequency.setValueAtTime(pitch * 1.2, now);
      osc.frequency.exponentialRampToValueAtTime(pitch, now + 0.05);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(stepInBar === 4 ? 0.09 : 0.06, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(env);
      this.connectOutput(env, 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }

  private playGhungrooShaker(accent: boolean) {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime + 0.025;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6800, now);
    filter.Q.value = 1.5;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(accent ? 0.026 : 0.014, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    src.connect(filter);
    filter.connect(env);
    this.connectOutput(env, 0.14);

    src.start(now);
    src.stop(now + 0.085);
  }

  public start(
    presetOrCategory: MusicPreset | InvitationCategory,
    volume?: number,
  ) {
    this.stop();
    this.ensureContext(volume);
    this.isPlaying = true;
    this.step = 0;

    const resolvedPreset: MusicPreset =
      presetOrCategory in MUSIC_PRESET_CONFIGS
        ? (presetOrCategory as MusicPreset)
        : CATEGORY_FALLBACK_PRESET[presetOrCategory as InvitationCategory] || 'wedding-sitar-harp';

    const cfg = MUSIC_PRESET_CONFIGS[resolvedPreset];

    const tick = () => {
      if (!this.isPlaying) return;
      const stepInLoop = this.step % cfg.melody.length;
      const chordIdx = Math.floor(stepInLoop / 8) % cfg.chords.length;
      const stepInBar = stepInLoop % 8;

      if (stepInBar === 0) {
        this.playWarmChordBed(cfg.chords[chordIdx], (cfg.stepMs / 1000) * 7.8, 0.042);
      }

      if (stepInBar === 4) {
        const chord = cfg.chords[chordIdx];
        this.playPluckOrLead(
          chord[1] || chord[0] * 1.5,
          (cfg.stepMs / 1000) * 2.1,
          'velvet-piano',
          cfg.filterHz * 0.6,
        );
      }

      const melodyFreq = cfg.melody[stepInLoop];
      if (melodyFreq > 0) {
        this.playPluckOrLead(
          melodyFreq,
          (cfg.stepMs / 1000) * 1.55,
          cfg.instrument,
          cfg.filterHz,
        );
      }

      if (cfg.percussion === 'dholki') {
        this.playDholkiHit(stepInBar);
        if (stepInBar % 2 === 1) {
          this.playGhungrooShaker(stepInBar === 3 || stepInBar === 7);
        }
      } else if (cfg.percussion === 'shaker' && stepInBar % 2 === 0) {
        this.playGhungrooShaker(stepInBar === 0);
      }

      this.step += 1;
    };

    tick();
    this.timerId = window.setInterval(tick, cfg.stepMs);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.baseVolume,
        this.ctx.currentTime,
        0.05,
      );
    }
  }

  /**
   * Crystal-clear glass-bell "Ting!" sound for interactive petal plucking,
   * diya lighting, sky lantern release, or birthday balloon pops.
   */
  public playTingBell(stepIndex = 0, category?: InvitationCategory) {
    this.ensureContext();
    const ctx = this.ctx;
    if (!ctx || this.isMuted) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const scale = [783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51, 1567.98];
    const freq = scale[stepIndex % scale.length];
    const now = ctx.currentTime + 0.01;

    // Pure crystalline fundamental + gentle bell harmonic (zero harsh waves)
    const fundamental = ctx.createOscillator();
    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, now);

    const bellOvertone = ctx.createOscillator();
    bellOvertone.type = 'sine';
    bellOvertone.frequency.setValueAtTime(freq * 2.0, now);

    const envMain = ctx.createGain();
    envMain.gain.setValueAtTime(0.0001, now);
    envMain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    envMain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    const envOver = ctx.createGain();
    envOver.gain.setValueAtTime(0.0001, now);
    envOver.gain.linearRampToValueAtTime(0.055, now + 0.008);
    envOver.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    fundamental.connect(envMain);
    bellOvertone.connect(envOver);
    this.connectOutput(envMain, 0.25);
    this.connectOutput(envOver, 0.25);

    fundamental.start(now);
    bellOvertone.start(now);
    fundamental.stop(now + 1.0);
    bellOvertone.stop(now + 0.5);

    if (category === 'Mehndi') {
      this.playDholkiHit(stepIndex % 2 === 0 ? 4 : 7);
    }
  }

  public playUnlockFlourish(category?: InvitationCategory) {
    this.ensureContext();
    const ctx = this.ctx;
    if (!ctx || this.isMuted) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const notes =
      category === 'Mehndi'
        ? [523.25, 587.33, 659.25, 783.99, 1046.5]
        : category === 'Birthday'
          ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
          : [440, 554.37, 659.25, 880, 1108.73];

    if (category === 'Mehndi') {
      this.playDholkiHit(0);
      window.setTimeout(() => this.playDholkiHit(4), 140);
    }

    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        if (!this.isMuted) {
          this.playPluckOrLead(freq, 0.72, 'velvet-piano', 2200);
        }
      }, idx * 80);
    });
  }

  public getPresetLabel(preset?: MusicPreset, category?: InvitationCategory): string {
    if (preset && preset in MUSIC_PRESET_CONFIGS) {
      return MUSIC_PRESET_CONFIGS[preset].label;
    }
    const fallback = category ? CATEGORY_FALLBACK_PRESET[category] : 'wedding-sitar-harp';
    return MUSIC_PRESET_CONFIGS[fallback].label;
  }
}

export const musicEngine = new InvitationMusicEngine();
