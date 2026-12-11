/**
 * Procedural Web Audio API Holiday Music & Sound Effects Synthesizer.
 * Zero external audio file dependencies — generates warm celesta, harp,
 * and sleigh-chime arrangements directly in the browser.
 */

export interface HolidayTrack {
  id: string;
  title: string;
  subtitle: string;
  tempoBpm: number;
  notes: Array<{ freq: number; beats: number }>;
}

const NOTE_FREQS: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

export const HOLIDAY_TRACKS: HolidayTrack[] = [
  {
    id: 'noche-de-paz',
    title: 'Noche de Paz',
    subtitle: 'Arreglo acústico en celesta y arpa invernal',
    tempoBpm: 76,
    notes: [
      { freq: NOTE_FREQS.G4, beats: 1.5 },
      { freq: NOTE_FREQS.A4, beats: 0.5 },
      { freq: NOTE_FREQS.G4, beats: 1 },
      { freq: NOTE_FREQS.E4, beats: 3 },
      { freq: NOTE_FREQS.G4, beats: 1.5 },
      { freq: NOTE_FREQS.A4, beats: 0.5 },
      { freq: NOTE_FREQS.G4, beats: 1 },
      { freq: NOTE_FREQS.E4, beats: 3 },
      { freq: NOTE_FREQS.D5, beats: 2 },
      { freq: NOTE_FREQS.D5, beats: 1 },
      { freq: NOTE_FREQS.B4, beats: 3 },
      { freq: NOTE_FREQS.C5, beats: 2 },
      { freq: NOTE_FREQS.C5, beats: 1 },
      { freq: NOTE_FREQS.G4, beats: 3 },
    ],
  },
  {
    id: 'campanas-invierno',
    title: 'Campanas de Invierno',
    subtitle: 'Caja de música navideña alegre',
    tempoBpm: 112,
    notes: [
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 2 },
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 2 },
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.G5, beats: 1 },
      { freq: NOTE_FREQS.C5, beats: 1.5 },
      { freq: NOTE_FREQS.D5, beats: 0.5 },
      { freq: NOTE_FREQS.E5, beats: 4 },
      { freq: NOTE_FREQS.F5, beats: 1 },
      { freq: NOTE_FREQS.F5, beats: 1 },
      { freq: NOTE_FREQS.F5, beats: 1.5 },
      { freq: NOTE_FREQS.F5, beats: 0.5 },
      { freq: NOTE_FREQS.F5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 1 },
      { freq: NOTE_FREQS.E5, beats: 1 },
    ],
  },
  {
    id: 'alegria-adviento',
    title: 'Alegría al Mundo',
    subtitle: 'Melodía clásica con brillo cálido',
    tempoBpm: 96,
    notes: [
      { freq: NOTE_FREQS.C5, beats: 1.5 },
      { freq: NOTE_FREQS.B4, beats: 0.75 },
      { freq: NOTE_FREQS.A4, beats: 0.25 },
      { freq: NOTE_FREQS.G4, beats: 1.5 },
      { freq: NOTE_FREQS.F4, beats: 0.5 },
      { freq: NOTE_FREQS.E4, beats: 1 },
      { freq: NOTE_FREQS.D4, beats: 1 },
      { freq: NOTE_FREQS.C4, beats: 2 },
      { freq: NOTE_FREQS.G4, beats: 1 },
      { freq: NOTE_FREQS.A4, beats: 1.5 },
      { freq: NOTE_FREQS.A4, beats: 0.5 },
      { freq: NOTE_FREQS.B4, beats: 1.5 },
      { freq: NOTE_FREQS.B4, beats: 0.5 },
      { freq: NOTE_FREQS.C5, beats: 3 },
    ],
  },
];

class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private trackIndex = 0;
  private noteIndex = 0;
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playWarmBellNote(freq: number, durationSec: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Fundamental warm sine + soft octave shimmer
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec * 0.6);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(0.28, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec * 1.15);

    osc1.connect(noteGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec * 1.2);
    osc2.stop(now + durationSec * 1.2);
  }

  private scheduleNextNote = () => {
    if (!this.isPlaying) return;
    const track = HOLIDAY_TRACKS[this.trackIndex % HOLIDAY_TRACKS.length];
    const note = track.notes[this.noteIndex % track.notes.length];
    const beatSec = 60 / track.tempoBpm;
    const durationSec = note.beats * beatSec;

    this.playWarmBellNote(note.freq, durationSec);
    this.noteIndex = (this.noteIndex + 1) % track.notes.length;

    this.timerId = window.setTimeout(this.scheduleNextNote, durationSec * 1000);
  };

  public start(trackIdx?: number) {
    if (typeof trackIdx === 'number') {
      this.trackIndex = trackIdx;
      this.noteIndex = 0;
    }
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scheduleNextNote();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setTrack(trackIdx: number) {
    const wasPlaying = this.isPlaying;
    this.stop();
    this.trackIndex = trackIdx;
    this.noteIndex = 0;
    if (wasPlaying) {
      this.start();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Plays an uplifting ascending chime arpeggio when an Advent gift box opens.
   */
  public playGiftOpenChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sparkleNotes = [
      NOTE_FREQS.C5,
      NOTE_FREQS.E5,
      NOTE_FREQS.G5,
      NOTE_FREQS.A5,
      1046.5,
    ];
    sparkleNotes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playWarmBellNote(freq, 0.7);
      }, idx * 85);
    });
  }
}

export const festiveAudio = new FestiveAudioEngine();
