import type { ChiptuneSong } from './synth'

export type RadioTrack = {
  id: string
  title: string
  /** Optional MP3/OGG in `public/audio/`. If set, it plays instead of the chiptune. */
  audioUrl?: string
  chiptune: ChiptuneSong
}

const N = {
  C3: 130.81,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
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
  G5: 783.99,
} as const

const FALLBACK_CHIP: ChiptuneSong = {
  bpm: 132,
  melody: [
    N.E4, N.G4, N.A4, N.B4, N.A4, N.G4, N.E4, N.D4, N.E4, N.G4, N.B4, N.D5, N.B4, N.G4, N.A4, N.G4,
    N.E4, N.G4, N.A4, N.C5, N.B4, N.A4, N.G4, N.E4, N.D4, N.E4, N.G4, N.A4, N.G4, N.E4, N.D4, N.E4,
  ],
  bass: [
    N.E3, N.E3, N.B3, N.B3, N.A3, N.A3, N.E3, N.E3, N.E3, N.E3, N.B3, N.B3, N.G3, N.G3, N.A3, N.B3,
    N.C3, N.C3, N.G3, N.G3, N.A3, N.A3, N.E3, N.E3, N.F3, N.F3, N.G3, N.G3, N.A3, N.A3, N.B3, N.E3,
  ],
}

/** Exact track list from `public/audio/tracks.json`. LCD shows file name (no .mp3). */
const TRACK_FILES = [
  'bad-gyal-te-dare.mp3',
  'guitarricadelafuente-babieca.mp3',
  'judeline-tiempo-pasa.mp3',
  'la-zowi-gordo.mp3',
  'lorna-golfas-de-verdad.mp3',
  'samurai-palabra-prohibida.mp3',
  'triana-pura-villancicos.mp3',
] as const

export const RADIO_TRACKS: RadioTrack[] = TRACK_FILES.map((file) => ({
  id: file.replace(/\.mp3$/i, ''),
  title: file.replace(/\.mp3$/i, ''),
  audioUrl: `audio/${file}`,
  chiptune: FALLBACK_CHIP,
}))

export function resolveTrackUrl(url: string): string {
  if (/^https?:\/\//.test(url) || url.startsWith('/')) return url
  return `${import.meta.env.BASE_URL}${url.replace(/^\.\//, '')}`
}
