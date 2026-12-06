import type { MusicTrackId } from '../game3d/types';

export interface MusicTrackDef {
  id: MusicTrackId;
  label: string;
  tag: string;
}

export const MUSIC_TRACKS: MusicTrackDef[] = [
  { id: 'auto', label: 'Auto (16)', tag: 'Per Stage' },
  { id: 'pop', label: 'Sky Pop', tag: 'English Pop' },
  { id: 'dance', label: 'Festival EDM', tag: 'Dance Pop' },
  { id: 'synthwave', label: 'Synthwave', tag: 'Neon 80s' },
  { id: 'rock', label: 'Hero Rock', tag: 'Arena Rock' },
  { id: 'funk', label: 'Sky Funk', tag: 'Disco Groove' },
  { id: 'trap', label: 'Midnight Bass', tag: 'Future Bass' },
];

type DrumStyle = 'pop' | 'dance' | 'rock' | 'funk' | 'trap' | 'ballad';

interface GrooveArrangement {
  title: string;
  genre: string;
  stepMs: number;
  drumStyle: DrumStyle;
  chords: number[][];
  bass: number[];
  lead: number[];
  leadWave: OscillatorType;
  bassWave?: OscillatorType;
}

// 16 distinct English-style songs — one tailored to each stage theme + selectable presets
const STAGE_SONGS: Record<string, GrooveArrangement> = {
  // Stage 1: Meadow — Upbeat English Pop (C - G - Am - F)
  meadow: {
    title: 'Sunshine Daydream',
    genre: 'English Pop',
    stepMs: 218,
    drumStyle: 'pop',
    chords: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
    ],
    bass: [
      130.81, 0, 130.81, 130.81, 0, 130.81, 130.81, 164.81,
      98.0, 0, 98.0, 98.0, 0, 98.0, 123.47, 146.83,
      110.0, 0, 110.0, 110.0, 0, 110.0, 130.81, 164.81,
      87.31, 0, 87.31, 87.31, 0, 87.31, 98.0, 110.0,
    ],
    lead: [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      587.33, 0, 659.25, 783.99, 783.99, 659.25, 587.33, 0,
      880.0, 0, 783.99, 659.25, 523.25, 659.25, 783.99, 0,
      698.46, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 0,
    ],
    leadWave: 'triangle',
  },

  // Stage 2: Bamboo — Chill Indie Pop (D - A - Bm - G)
  bamboo: {
    title: 'Emerald Breeze',
    genre: 'Indie Pop',
    stepMs: 236,
    drumStyle: 'ballad',
    chords: [
      [293.66, 369.99, 440.0],
      [220.0, 277.18, 329.63],
      [246.94, 293.66, 369.99],
      [196.0, 246.94, 293.66],
    ],
    bass: [
      146.83, 0, 0, 146.83, 146.83, 0, 164.81, 0,
      110.0, 0, 0, 110.0, 110.0, 0, 138.59, 0,
      123.47, 0, 0, 123.47, 123.47, 0, 146.83, 0,
      98.0, 0, 123.47, 0, 146.83, 0, 110.0, 0,
    ],
    lead: [
      587.33, 659.25, 739.99, 0, 880.0, 739.99, 659.25, 0,
      554.37, 659.25, 880.0, 0, 659.25, 554.37, 440.0, 0,
      587.33, 739.99, 987.77, 0, 880.0, 739.99, 587.33, 0,
      783.99, 739.99, 659.25, 587.33, 659.25, 0, 587.33, 0,
    ],
    leadWave: 'sine',
    bassWave: 'triangle',
  },

  // Stage 3: Coral — Uplifting Tropical Dance-Pop (F - C - Dm - Bb)
  coral: {
    title: 'Tropical Wave',
    genre: 'Dance Pop',
    stepMs: 202,
    drumStyle: 'dance',
    chords: [
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [293.66, 349.23, 440.0],
      [233.08, 293.66, 349.23],
    ],
    bass: [
      87.31, 174.61, 87.31, 174.61, 87.31, 174.61, 110.0, 130.81,
      130.81, 261.63, 130.81, 261.63, 130.81, 261.63, 164.81, 196.0,
      146.83, 293.66, 146.83, 293.66, 146.83, 293.66, 174.61, 220.0,
      116.54, 233.08, 116.54, 233.08, 130.81, 261.63, 196.0, 146.83,
    ],
    lead: [
      698.46, 0, 880.0, 1046.5, 0, 880.0, 783.99, 698.46,
      783.99, 0, 1046.5, 880.0, 783.99, 659.25, 523.25, 0,
      587.33, 698.46, 880.0, 0, 1046.5, 880.0, 698.46, 0,
      932.33, 880.0, 783.99, 698.46, 783.99, 659.25, 698.46, 0,
    ],
    leadWave: 'triangle',
  },

  // Stage 4: Sunset — Folk-Rock Road Trip (G - D - Em - C)
  sunset: {
    title: 'Golden Horizon',
    genre: 'Folk Rock',
    stepMs: 210,
    drumStyle: 'pop',
    chords: [
      [196.0, 246.94, 293.66],
      [293.66, 369.99, 440.0],
      [164.81, 196.0, 246.94],
      [261.63, 329.63, 392.0],
    ],
    bass: [
      98.0, 98.0, 0, 146.83, 98.0, 0, 123.47, 146.83,
      146.83, 146.83, 0, 220.0, 146.83, 0, 185.0, 164.81,
      82.41, 82.41, 0, 123.47, 82.41, 0, 98.0, 110.0,
      130.81, 130.81, 0, 196.0, 130.81, 0, 146.83, 164.81,
    ],
    lead: [
      783.99, 739.99, 587.33, 0, 493.88, 587.33, 783.99, 0,
      880.0, 739.99, 587.33, 659.25, 739.99, 0, 587.33, 0,
      659.25, 783.99, 987.77, 0, 783.99, 659.25, 587.33, 493.88,
      523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 392.0, 0,
    ],
    leadWave: 'triangle',
  },

  // Stage 5: Frost — Dream-Pop / Winter Synth Ballad (Cm - Ab - Eb - Bb)
  frost: {
    title: 'Crystal Snowfall',
    genre: 'Dream Synth',
    stepMs: 226,
    drumStyle: 'ballad',
    chords: [
      [261.63, 311.13, 392.0],
      [207.65, 261.63, 311.13],
      [311.13, 392.0, 466.16],
      [233.08, 293.66, 349.23],
    ],
    bass: [
      130.81, 0, 196.0, 0, 130.81, 0, 155.56, 196.0,
      103.83, 0, 155.56, 0, 103.83, 0, 130.81, 155.56,
      155.56, 0, 233.08, 0, 155.56, 0, 196.0, 233.08,
      116.54, 0, 174.61, 0, 116.54, 0, 146.83, 174.61,
    ],
    lead: [
      783.99, 0, 932.33, 1046.5, 0, 932.33, 783.99, 622.25,
      830.61, 0, 1046.5, 932.33, 783.99, 0, 622.25, 0,
      1244.51, 0, 1174.66, 1046.5, 932.33, 0, 783.99, 622.25,
      698.46, 783.99, 932.33, 783.99, 698.46, 622.25, 587.33, 0,
    ],
    leadWave: 'sine',
    bassWave: 'triangle',
  },

  // Stage 6: Clockwork — English Disco / Steampunk Funk (Em - A - C - B)
  clockwork: {
    title: 'Clockwork Funk',
    genre: 'Disco Funk',
    stepMs: 194,
    drumStyle: 'funk',
    chords: [
      [164.81, 196.0, 246.94],
      [220.0, 277.18, 329.63],
      [261.63, 329.63, 392.0],
      [246.94, 311.13, 369.99],
    ],
    bass: [
      82.41, 164.81, 0, 82.41, 98.0, 110.0, 123.47, 0,
      110.0, 220.0, 0, 110.0, 138.59, 164.81, 146.83, 0,
      130.81, 261.63, 0, 130.81, 164.81, 196.0, 164.81, 0,
      123.47, 246.94, 0, 123.47, 146.83, 185.0, 164.81, 123.47,
    ],
    lead: [
      659.25, 0, 783.99, 659.25, 987.77, 0, 880.0, 783.99,
      659.25, 554.37, 659.25, 880.0, 0, 659.25, 554.37, 0,
      523.25, 659.25, 783.99, 0, 1046.5, 987.77, 880.0, 783.99,
      739.99, 0, 622.25, 739.99, 987.77, 739.99, 659.25, 0,
    ],
    leadWave: 'square',
  },

  // Stage 7: Jungle — Rhythmic Afro-Pop Adventure (Bb - F - Gm - Eb)
  jungle: {
    title: 'Wild Adventure',
    genre: 'Afro-Pop',
    stepMs: 204,
    drumStyle: 'funk',
    chords: [
      [233.08, 293.66, 349.23],
      [174.61, 220.0, 261.63],
      [196.0, 233.08, 293.66],
      [155.56, 196.0, 233.08],
    ],
    bass: [
      116.54, 0, 116.54, 174.61, 0, 116.54, 146.83, 0,
      87.31, 0, 87.31, 130.81, 0, 87.31, 110.0, 0,
      98.0, 0, 98.0, 146.83, 0, 98.0, 116.54, 0,
      77.78, 0, 116.54, 155.56, 0, 116.54, 98.0, 0,
    ],
    lead: [
      587.33, 698.46, 0, 932.33, 880.0, 698.46, 587.33, 0,
      698.46, 880.0, 0, 1046.5, 880.0, 698.46, 523.25, 0,
      783.99, 932.33, 0, 1174.66, 932.33, 783.99, 587.33, 0,
      622.25, 783.99, 932.33, 783.99, 698.46, 587.33, 466.16, 0,
    ],
    leadWave: 'triangle',
  },

  // Stage 8: Storm — Classic Arena Rock (Am - G - F - E)
  storm: {
    title: 'Thunderstruck Sky',
    genre: 'Arena Rock',
    stepMs: 184,
    drumStyle: 'rock',
    chords: [
      [220.0, 329.63, 440.0],
      [196.0, 293.66, 392.0],
      [174.61, 261.63, 349.23],
      [164.81, 246.94, 329.63],
    ],
    bass: [
      110.0, 110.0, 110.0, 0, 110.0, 110.0, 130.81, 146.83,
      98.0, 98.0, 98.0, 0, 98.0, 98.0, 110.0, 123.47,
      87.31, 87.31, 87.31, 0, 87.31, 87.31, 98.0, 110.0,
      82.41, 82.41, 0, 123.47, 82.41, 0, 164.81, 146.83,
    ],
    lead: [
      880.0, 0, 783.99, 880.0, 1046.5, 0, 880.0, 783.99,
      783.99, 0, 659.25, 783.99, 987.77, 0, 783.99, 659.25,
      698.46, 0, 659.25, 587.33, 659.25, 698.46, 880.0, 0,
      659.25, 0, 783.99, 659.25, 587.33, 523.25, 493.88, 0,
    ],
    leadWave: 'sawtooth',
  },

  // Stage 9: Volcanic — Heavy Hard Rock (Dm - Bb - C - A)
  volcanic: {
    title: 'Fire & Fury',
    genre: 'Hard Rock',
    stepMs: 176,
    drumStyle: 'rock',
    chords: [
      [146.83, 220.0, 293.66],
      [233.08, 349.23, 466.16],
      [261.63, 392.0, 523.25],
      [220.0, 329.63, 440.0],
    ],
    bass: [
      73.42, 73.42, 0, 73.42, 73.42, 87.31, 98.0, 110.0,
      116.54, 116.54, 0, 116.54, 116.54, 130.81, 146.83, 0,
      130.81, 130.81, 0, 130.81, 130.81, 146.83, 164.81, 0,
      110.0, 110.0, 0, 138.59, 164.81, 0, 138.59, 110.0,
    ],
    lead: [
      587.33, 587.33, 0, 698.46, 880.0, 0, 783.99, 698.46,
      932.33, 0, 880.0, 698.46, 587.33, 698.46, 880.0, 0,
      1046.5, 0, 987.77, 880.0, 783.99, 880.0, 1046.5, 0,
      880.0, 783.99, 698.46, 659.25, 554.37, 659.25, 880.0, 0,
    ],
    leadWave: 'sawtooth',
  },

  // Stage 10: Crystal — Boss Electronic Battle (F#m - D - E - C#m)
  crystal: {
    title: 'Prism Showdown',
    genre: 'Boss Synth',
    stepMs: 178,
    drumStyle: 'dance',
    chords: [
      [185.0, 220.0, 277.18],
      [146.83, 185.0, 220.0],
      [164.81, 207.65, 246.94],
      [138.59, 164.81, 207.65],
    ],
    bass: [
      92.5, 185.0, 92.5, 185.0, 92.5, 185.0, 110.0, 138.59,
      73.42, 146.83, 73.42, 146.83, 73.42, 146.83, 92.5, 110.0,
      82.41, 164.81, 82.41, 164.81, 82.41, 164.81, 103.83, 123.47,
      69.3, 138.59, 69.3, 138.59, 82.41, 164.81, 103.83, 92.5,
    ],
    lead: [
      739.99, 880.0, 1108.73, 0, 987.77, 880.0, 739.99, 659.25,
      587.33, 739.99, 880.0, 0, 1174.66, 1108.73, 880.0, 0,
      659.25, 830.61, 987.77, 0, 1108.73, 987.77, 830.61, 659.25,
      830.61, 739.99, 659.25, 554.37, 659.25, 739.99, 830.61, 0,
    ],
    leadWave: 'square',
  },

  // Stage 11: Cyber — 80s Outrun Synthwave (Am - F - C - G)
  cyber: {
    title: 'Neon Nightride',
    genre: '80s Synthwave',
    stepMs: 192,
    drumStyle: 'pop',
    chords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
    bass: [
      110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 196.0,
      87.31, 174.61, 87.31, 174.61, 87.31, 174.61, 87.31, 146.83,
      130.81, 261.63, 130.81, 261.63, 130.81, 261.63, 130.81, 196.0,
      98.0, 196.0, 98.0, 196.0, 98.0, 196.0, 123.47, 146.83,
    ],
    lead: [
      659.25, 0, 783.99, 880.0, 0, 783.99, 659.25, 523.25,
      698.46, 0, 880.0, 1046.5, 880.0, 0, 698.46, 659.25,
      783.99, 0, 659.25, 523.25, 659.25, 783.99, 1046.5, 0,
      783.99, 739.99, 659.25, 587.33, 493.88, 587.33, 659.25, 0,
    ],
    leadWave: 'sine',
  },

  // Stage 12: Solar — Progressive Festival EDM (E - B - C#m - A)
  solar: {
    title: 'Sunfire Anthem',
    genre: 'Festival EDM',
    stepMs: 186,
    drumStyle: 'dance',
    chords: [
      [164.81, 207.65, 246.94],
      [246.94, 311.13, 369.99],
      [138.59, 164.81, 207.65],
      [220.0, 277.18, 329.63],
    ],
    bass: [
      82.41, 164.81, 82.41, 164.81, 82.41, 164.81, 103.83, 123.47,
      123.47, 246.94, 123.47, 246.94, 123.47, 246.94, 146.83, 185.0,
      69.3, 138.59, 69.3, 138.59, 69.3, 138.59, 82.41, 103.83,
      110.0, 220.0, 110.0, 220.0, 123.47, 246.94, 146.83, 110.0,
    ],
    lead: [
      659.25, 0, 830.61, 987.77, 0, 987.77, 830.61, 659.25,
      739.99, 0, 987.77, 1244.51, 987.77, 0, 739.99, 659.25,
      554.37, 659.25, 830.61, 0, 987.77, 830.61, 659.25, 0,
      880.0, 830.61, 739.99, 659.25, 554.37, 659.25, 830.61, 0,
    ],
    leadWave: 'triangle',
  },

  // Stage 13: Twilight — Symphonic Boss Rock (Cm - Ab - Fm - G)
  twilight: {
    title: 'Citadel Duel',
    genre: 'Symphonic Rock',
    stepMs: 180,
    drumStyle: 'rock',
    chords: [
      [261.63, 311.13, 392.0],
      [207.65, 261.63, 311.13],
      [174.61, 207.65, 261.63],
      [196.0, 246.94, 293.66],
    ],
    bass: [
      130.81, 130.81, 0, 130.81, 155.56, 130.81, 196.0, 0,
      103.83, 103.83, 0, 103.83, 130.81, 103.83, 155.56, 0,
      87.31, 87.31, 0, 87.31, 103.83, 130.81, 146.83, 0,
      98.0, 98.0, 0, 146.83, 123.47, 98.0, 146.83, 196.0,
    ],
    lead: [
      1046.5, 932.33, 783.99, 622.25, 783.99, 1046.5, 932.33, 0,
      830.61, 783.99, 622.25, 523.25, 622.25, 830.61, 783.99, 0,
      698.46, 830.61, 1046.5, 0, 830.61, 698.46, 622.25, 0,
      783.99, 987.77, 1174.66, 987.77, 783.99, 622.25, 587.33, 0,
    ],
    leadWave: 'sawtooth',
  },

  // Stage 14: Abyss — Dark Future Bass / Trap (Gm - Eb - Bb - F)
  abyss: {
    title: 'Midnight Drift',
    genre: 'Future Bass',
    stepMs: 198,
    drumStyle: 'trap',
    chords: [
      [196.0, 233.08, 293.66],
      [155.56, 196.0, 233.08],
      [233.08, 293.66, 349.23],
      [174.61, 220.0, 261.63],
    ],
    bass: [
      98.0, 0, 0, 98.0, 0, 0, 116.54, 0,
      77.78, 0, 0, 77.78, 0, 0, 98.0, 0,
      116.54, 0, 0, 116.54, 0, 0, 146.83, 0,
      87.31, 0, 130.81, 0, 87.31, 0, 110.0, 0,
    ],
    lead: [
      783.99, 0, 698.46, 587.33, 0, 466.16, 587.33, 698.46,
      622.25, 0, 587.33, 466.16, 0, 392.0, 466.16, 587.33,
      932.33, 0, 880.0, 783.99, 0, 698.46, 587.33, 0,
      698.46, 783.99, 880.0, 0, 783.99, 698.46, 587.33, 0,
    ],
    leadWave: 'sine',
    bassWave: 'sine',
  },

  // Stage 15: Aurora — Uplifting Sky Trance (Bm - G - D - A)
  aurora: {
    title: 'Northern Lights',
    genre: 'Sky Trance',
    stepMs: 172,
    drumStyle: 'dance',
    chords: [
      [246.94, 293.66, 369.99],
      [196.0, 246.94, 293.66],
      [293.66, 369.99, 440.0],
      [220.0, 277.18, 329.63],
    ],
    bass: [
      123.47, 246.94, 123.47, 246.94, 123.47, 246.94, 146.83, 185.0,
      98.0, 196.0, 98.0, 196.0, 98.0, 196.0, 123.47, 146.83,
      146.83, 293.66, 146.83, 293.66, 146.83, 293.66, 185.0, 220.0,
      110.0, 220.0, 110.0, 220.0, 138.59, 277.18, 164.81, 123.47,
    ],
    lead: [
      987.77, 1174.66, 1479.98, 0, 1318.51, 1174.66, 987.77, 880.0,
      783.99, 987.77, 1174.66, 0, 987.77, 880.0, 783.99, 0,
      1174.66, 1318.51, 1479.98, 0, 1318.51, 1174.66, 880.0, 0,
      880.0, 987.77, 1108.73, 1318.51, 1108.73, 987.77, 880.0, 0,
    ],
    leadWave: 'triangle',
  },

  // Stage 16: Cosmic — Epic Final Boss Finale (D - A - Bm - G Anthem)
  cosmic: {
    title: 'Star Throne Finale',
    genre: 'Epic Anthem',
    stepMs: 168,
    drumStyle: 'rock',
    chords: [
      [293.66, 440.0, 587.33],
      [220.0, 329.63, 440.0],
      [246.94, 369.99, 493.88],
      [196.0, 293.66, 392.0],
    ],
    bass: [
      146.83, 146.83, 0, 146.83, 146.83, 185.0, 220.0, 0,
      110.0, 110.0, 0, 110.0, 110.0, 138.59, 164.81, 0,
      123.47, 123.47, 0, 123.47, 123.47, 146.83, 185.0, 0,
      98.0, 98.0, 123.47, 146.83, 196.0, 185.0, 146.83, 110.0,
    ],
    lead: [
      1174.66, 0, 1318.51, 1479.98, 0, 1318.51, 1174.66, 880.0,
      1108.73, 0, 1318.51, 1108.73, 880.0, 0, 659.25, 0,
      987.77, 1174.66, 1479.98, 0, 1318.51, 1174.66, 987.77, 0,
      783.99, 987.77, 1174.66, 1318.51, 1479.98, 1318.51, 1174.66, 0,
    ],
    leadWave: 'sawtooth',
  },
};

const PRESET_TO_STAGE_KEY: Record<Exclude<MusicTrackId, 'auto' | 'custom'>, string> = {
  pop: 'meadow',
  dance: 'solar',
  synthwave: 'cyber',
  rock: 'storm',
  funk: 'clockwork',
  trap: 'abyss',
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted: boolean = false;
  private englishVoiceEnabled: boolean = true;
  private lastSpeechAt: number = 0;

  private musicActive: boolean = false;
  private musicTimer: number | null = null;
  private musicStep: number = 0;
  private musicTrack: MusicTrackId = 'auto';
  private currentStageTheme: string = 'meadow';

  // Optional custom MP3 / audio file uploaded by player
  private customAudioEl: HTMLAudioElement | null = null;
  private customAudioSource: MediaElementAudioSourceNode | null = null;
  private customAudioUrl: string | null = null;
  private customAudioName: string | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.syncBgmVolume();
    this.syncCustomAudioPlayback();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public isEnglishVoiceEnabled(): boolean {
    return this.englishVoiceEnabled;
  }

  public setEnglishVoiceEnabled(enabled: boolean): void {
    this.englishVoiceEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getMusicTrack(): MusicTrackId {
    return this.musicTrack;
  }

  public getCustomMusicName(): string | null {
    return this.customAudioName;
  }

  public getActiveSongTitle(): string {
    if (this.musicTrack === 'custom' && this.customAudioName) {
      return `${this.customAudioName} (Custom MP3)`;
    }
    const arr = this.getActiveArrangement();
    return `${arr.title} · ${arr.genre}`;
  }

  public setMusicTrack(track: MusicTrackId): void {
    this.musicTrack = track;
    this.musicStep = 0;
    if (this.musicActive) {
      this.restartScheduler();
      this.syncCustomAudioPlayback();
    }
  }

  public unlock(): void {
    const ctx = this.ensureContext(true);
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.syncCustomAudioPlayback();
  }

  public setCustomMusicFile(file: File): string | null {
    const validType =
      file.type.toLowerCase().startsWith('audio/') ||
      /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(file.name);
    if (!validType || file.size <= 0 || file.size > 100 * 1024 * 1024) {
      return null;
    }

    const ctx = this.ensureContext(true);
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }

    const url = URL.createObjectURL(file);
    this.customAudioUrl = url;
    const rawName = file.name.replace(/\.[^.]+$/, '');
    this.customAudioName = rawName.replace(/[^\w\s.-]/g, '').trim().slice(0, 40) || 'Custom Track';

    if (!this.customAudioEl) {
      this.customAudioEl = new Audio();
      this.customAudioEl.loop = true;
      this.customAudioEl.crossOrigin = 'anonymous';
    }
    this.customAudioEl.src = url;
    this.customAudioEl.load();

    if (ctx && this.bgmGain && !this.customAudioSource) {
      try {
        this.customAudioSource = ctx.createMediaElementSource(this.customAudioEl);
        const customGain = ctx.createGain();
        customGain.gain.value = 3.2;
        this.customAudioSource.connect(customGain);
        customGain.connect(this.bgmGain);
      } catch {
        // fallback if already connected
      }
    }

    this.musicTrack = 'custom';
    this.musicActive = true;
    this.restartScheduler();
    this.syncBgmVolume();
    this.syncCustomAudioPlayback();
    return this.customAudioName;
  }

  public speakEnglish(text: string, priority = false): void {
    if (this.muted || !this.englishVoiceEnabled || typeof window === 'undefined') return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;

    const now = performance.now();
    if (!priority && now - this.lastSpeechAt < 1450) return;
    this.lastSpeechAt = now;

    try {
      const synth = window.speechSynthesis;
      if (priority) {
        synth.cancel();
      } else if (synth.speaking || synth.pending) {
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const englishVoice =
        voices.find((v) => /^en[-_](US|GB)/i.test(v.lang)) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (englishVoice) {
        utter.voice = englishVoice;
      }
      utter.lang = 'en-US';
      utter.rate = 1.08;
      utter.pitch = 1.05;
      utter.volume = 0.72;
      synth.speak(utter);
    } catch {
      // ignore speech synthesis blockers
    }
  }

  private getActiveArrangement(): GrooveArrangement {
    if (this.musicTrack !== 'auto' && this.musicTrack !== 'custom') {
      const key = PRESET_TO_STAGE_KEY[this.musicTrack];
      return STAGE_SONGS[key] ?? STAGE_SONGS.meadow;
    }
    return STAGE_SONGS[this.currentStageTheme] ?? STAGE_SONGS.meadow;
  }

  private syncBgmVolume(): void {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(this.muted || !this.musicActive ? 0.0001 : 0.14, now, 0.06);
  }

  private syncCustomAudioPlayback(): void {
    if (!this.customAudioEl) return;
    const shouldPlayCustom =
      this.musicTrack === 'custom' && Boolean(this.customAudioUrl) && this.musicActive && !this.muted;
    if (shouldPlayCustom) {
      void this.customAudioEl.play().catch(() => {
        // browser autoplay policy will retry on next click
      });
    } else {
      this.customAudioEl.pause();
    }
  }

  private ensureContext(allowMuted = false): AudioContext | null {
    if ((!allowMuted && this.muted) || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer) {
      const length = Math.floor(this.ctx.sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    if (!this.bgmGain || !this.bgmFilter) {
      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 4100;
      this.bgmFilter.Q.value = 0.7;

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.muted || !this.musicActive ? 0.0001 : 0.14;

      this.bgmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.ctx.destination);
      if (this.recordDest) {
        this.bgmGain.connect(this.recordDest);
      }
    }
    return this.ctx;
  }

  public getAudioStream(): MediaStream | null {
    const ctx = this.ensureContext(true);
    if (!ctx) return null;
    if (!this.recordDest && typeof ctx.createMediaStreamDestination === 'function') {
      this.recordDest = ctx.createMediaStreamDestination();
      if (this.bgmGain) {
        this.bgmGain.connect(this.recordDest);
      }
    }
    return this.recordDest ? this.recordDest.stream : null;
  }

  public setMusicTheme(theme: string): void {
    const changed = this.currentStageTheme !== theme;
    this.currentStageTheme = theme;
    if (changed && this.musicActive && this.musicTrack === 'auto') {
      this.musicStep = 0;
      this.restartScheduler();
    }
  }

  public startMusic(theme?: string): void {
    if (theme) this.currentStageTheme = theme;
    this.musicActive = true;
    this.ensureContext(true);
    this.syncBgmVolume();
    this.syncCustomAudioPlayback();
    this.restartScheduler();
  }

  private restartScheduler(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (!this.musicActive) return;
    if (this.musicTrack === 'custom' && this.customAudioUrl) return;

    const groove = this.getActiveArrangement();
    this.musicTimer = window.setInterval(() => {
      if (!this.musicActive || this.muted) return;
      this.scheduleMusicStep();
    }, groove.stepMs);
  }

  public stopMusic(): void {
    this.musicActive = false;
    this.syncBgmVolume();
    this.syncCustomAudioPlayback();
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private triggerKick(ctx: AudioContext, dest: AudioNode, now: number, heavy = false): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 160 : 145, now);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 36 : 42, now + 0.14);
    gain.gain.setValueAtTime(heavy ? 0.65 : 0.54, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private triggerSnare(ctx: AudioContext, dest: AudioNode, now: number): void {
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.85;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(now);
      noise.stop(now + 0.15);
    }

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(190, now);
    body.frequency.exponentialRampToValueAtTime(95, now + 0.08);
    bodyGain.gain.setValueAtTime(0.26, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    body.connect(bodyGain);
    bodyGain.connect(dest);
    body.start(now);
    body.stop(now + 0.1);
  }

  private triggerHiHat(ctx: AudioContext, dest: AudioNode, now: number, open = false): void {
    if (!this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7200;
    const gain = ctx.createGain();
    const dur = open ? 0.11 : 0.045;
    gain.gain.setValueAtTime(open ? 0.14 : 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
    noise.stop(now + dur + 0.01);
  }

  private triggerDrums(ctx: AudioContext, dest: AudioNode, now: number, step8: number, style: DrumStyle): void {
    if (style === 'dance') {
      if (step8 % 2 === 0) this.triggerKick(ctx, dest, now);
      if (step8 === 2 || step8 === 6) this.triggerSnare(ctx, dest, now);
      if (step8 % 2 === 1) this.triggerHiHat(ctx, dest, now, step8 === 7);
    } else if (style === 'rock') {
      if (step8 === 0 || step8 === 1 || step8 === 4 || step8 === 6) {
        this.triggerKick(ctx, dest, now, true);
      }
      if (step8 === 2 || step8 === 6) this.triggerSnare(ctx, dest, now);
      this.triggerHiHat(ctx, dest, now, step8 === 4 || step8 === 7);
    } else if (style === 'funk') {
      if (step8 === 0 || step8 === 3 || step8 === 5) this.triggerKick(ctx, dest, now);
      if (step8 === 2 || step8 === 6) this.triggerSnare(ctx, dest, now);
      this.triggerHiHat(ctx, dest, now, step8 === 1 || step8 === 5);
    } else if (style === 'trap') {
      if (step8 === 0 || step8 === 3 || step8 === 5) this.triggerKick(ctx, dest, now, true);
      if (step8 === 4) this.triggerSnare(ctx, dest, now);
      this.triggerHiHat(ctx, dest, now, step8 === 6 || step8 === 7);
    } else if (style === 'ballad') {
      if (step8 === 0 || step8 === 3) this.triggerKick(ctx, dest, now);
      if (step8 === 4) this.triggerSnare(ctx, dest, now);
      if (step8 % 2 === 0) this.triggerHiHat(ctx, dest, now, false);
    } else {
      // pop
      if (step8 === 0 || step8 === 3 || step8 === 4) this.triggerKick(ctx, dest, now);
      if (step8 === 2 || step8 === 6) this.triggerSnare(ctx, dest, now);
      this.triggerHiHat(ctx, dest, now, step8 === 7);
    }
  }

  private scheduleMusicStep(): void {
    if (this.musicTrack === 'custom' && this.customAudioUrl) return;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.bgmFilter || this.muted) return;

    const groove = this.getActiveArrangement();
    const step32 = this.musicStep % 32;
    const step8 = step32 % 8;
    const chordIdx = Math.floor(step32 / 8) % groove.chords.length;
    const chord = groove.chords[chordIdx];
    const now = ctx.currentTime;

    // 1. Drums tailored to each English song's genre
    this.triggerDrums(ctx, this.bgmFilter, now, step8, groove.drumStyle);

    // 2. Warm Stereo-Style Polyphonic Chord Pad (or rhythmic arpeggio)
    if (step8 === 0 || step8 === 4) {
      const padDur = (groove.stepMs * 4) / 1000;
      for (const freq of chord) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + padDur);
        osc.connect(gain);
        gain.connect(this.bgmFilter);
        osc.start(now);
        osc.stop(now + padDur + 0.02);
      }
    }

    // 3. Driving Bassline
    const bassFreq = groove.bass[step32];
    if (bassFreq > 0) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = groove.bassWave ?? 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.24, now + 0.014);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      bassOsc.connect(bassGain);
      bassGain.connect(this.bgmFilter);
      bassOsc.start(now);
      bassOsc.stop(now + 0.21);
    }

    // 4. Catchy Lead Hook
    const leadFreq = groove.lead[step32];
    if (leadFreq > 0) {
      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = groove.leadWave;
      leadOsc.frequency.setValueAtTime(leadFreq, now);
      leadGain.gain.setValueAtTime(0.0001, now);
      leadGain.gain.linearRampToValueAtTime(groove.leadWave === 'square' ? 0.16 : 0.23, now + 0.015);
      leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      leadOsc.connect(leadGain);
      leadGain.connect(this.bgmFilter);
      leadOsc.start(now);
      leadOsc.stop(now + 0.23);
    }

    this.musicStep = (this.musicStep + 1) % 32;
  }

  public dispose(): void {
    this.stopMusic();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }
    this.customAudioEl = null;
    this.customAudioSource = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.bgmGain = null;
    this.bgmFilter = null;
    this.noiseBuffer = null;
    this.recordDest = null;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    if (this.recordDest) {
      gain.connect(this.recordDest);
    }

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playChrono(): void {
    this.playTone(880, 220, 0.34, 'sine', 0.14, 0);
    this.playTone(660, 165, 0.3, 'triangle', 0.12, 0.06);
  }

  public playJump(isDouble = false): void {
    if (isDouble) {
      this.playTone(380, 780, 0.14, 'triangle', 0.14);
      this.playTone(580, 960, 0.11, 'sine', 0.08, 0.03);
    } else {
      this.playTone(260, 560, 0.14, 'triangle', 0.14);
    }
  }

  public playDash(): void {
    this.playTone(440, 190, 0.13, 'sawtooth', 0.09, 0);
    this.playTone(660, 320, 0.1, 'sine', 0.1, 0.02);
  }

  public playBounce(): void {
    this.playTone(220, 820, 0.22, 'sine', 0.16);
    this.playTone(440, 1080, 0.16, 'triangle', 0.08, 0.03);
  }

  public playCoin(): void {
    this.playTone(880, 920, 0.07, 'sine', 0.12, 0);
    this.playTone(1318, 1340, 0.12, 'sine', 0.12, 0.06);
  }

  public playTreasure(): void {
    this.playTone(523.25, 523.25, 0.08, 'triangle', 0.14, 0);
    this.playTone(659.25, 659.25, 0.08, 'triangle', 0.14, 0.07);
    this.playTone(783.99, 783.99, 0.09, 'triangle', 0.14, 0.14);
    this.playTone(1046.5, 1046.5, 0.18, 'triangle', 0.16, 0.21);
  }

  public playPowerUp(): void {
    this.playTone(392, 523.25, 0.09, 'sine', 0.14, 0);
    this.playTone(523.25, 659.25, 0.09, 'sine', 0.14, 0.07);
    this.playTone(659.25, 987.77, 0.16, 'triangle', 0.15, 0.14);
  }

  public playShieldBreak(): void {
    this.playTone(740, 260, 0.18, 'triangle', 0.15, 0);
    this.playTone(520, 190, 0.18, 'sine', 0.12, 0.04);
  }

  public playStomp(): void {
    this.playTone(320, 120, 0.11, 'square', 0.11, 0);
    this.playTone(480, 680, 0.1, 'triangle', 0.1, 0.05);
  }

  public playBossHit(): void {
    this.playTone(180, 95, 0.16, 'square', 0.14, 0);
    this.playTone(340, 520, 0.14, 'triangle', 0.13, 0.06);
  }

  public playBossShoot(): void {
    this.playTone(520, 180, 0.18, 'sawtooth', 0.09, 0);
  }

  public playBossDefeat(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.16, 'triangle', 0.16, idx * 0.08);
    });
  }

  public playHurt(): void {
    this.playTone(220, 75, 0.22, 'sawtooth', 0.14, 0);
  }

  public playCheckpoint(): void {
    this.playTone(440, 440, 0.1, 'sine', 0.12, 0);
    this.playTone(554.37, 554.37, 0.1, 'sine', 0.12, 0.09);
    this.playTone(659.25, 659.25, 0.18, 'sine', 0.14, 0.18);
  }

  public playLevelComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.16, 'triangle', 0.15, idx * 0.1);
    });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.16, idx * 0.11);
    });
  }

  public playGameOver(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.24, 'sawtooth', 0.1, idx * 0.16);
    });
  }
}
