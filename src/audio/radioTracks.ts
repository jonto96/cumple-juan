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

const RUTA_NEVADA: ChiptuneSong = {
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

const COPILOTO: ChiptuneSong = {
  bpm: 148,
  melody: [
    N.C5, N.E5, N.G5, N.E5, N.C5, N.G4, N.A4, N.C5, N.D5, N.C5, N.A4, N.G4, N.E4, N.G4, N.A4, N.G4,
    N.C5, N.D5, N.E5, N.G5, N.E5, N.D5, N.C5, N.A4, N.G4, N.A4, N.C5, N.D5, N.C5, N.A4, N.G4, N.E4,
  ],
  bass: [
    N.C3, N.C3, N.G3, N.G3, N.A3, N.A3, N.E3, N.E3, N.F3, N.F3, N.C3, N.C3, N.G3, N.G3, N.C3, N.G3,
    N.C3, N.C3, N.G3, N.G3, N.A3, N.A3, N.F3, N.F3, N.G3, N.G3, N.E3, N.E3, N.F3, N.G3, N.C3, N.C3,
  ],
}

const PIRINEOS_FM: ChiptuneSong = {
  bpm: 108,
  melody: [
    N.G4, N.B4, N.D5, N.G5, N.D5, N.B4, N.A4, N.G4, N.E4, N.G4, N.B4, N.D5, N.B4, N.A4, N.G4, N.E4,
    N.F4, N.A4, N.C5, N.A4, N.G4, N.E4, N.D4, N.G4, N.A4, N.B4, N.D5, N.B4, N.A4, N.G4, N.D4, N.G4,
  ],
  bass: [
    N.G3, 0, N.D4, 0, N.G3, 0, N.B3, 0, N.E3, 0, N.B3, 0, N.E3, 0, N.G3, 0, N.F3, 0, N.C4, 0, N.F3,
    0, N.A3, 0, N.G3, 0, N.D4, 0, N.G3, 0, N.D4, 0,
  ],
}

export const RADIO_TRACKS: RadioTrack[] = [
  {
    id: 'ruta-nevada',
    title: 'RUTA NEVADA',
    // audioUrl: 'audio/ruta-nevada.mp3',
    chiptune: RUTA_NEVADA,
  },
  {
    id: 'copiloto',
    title: 'COPILOTO FM',
    // audioUrl: 'audio/copiloto.mp3',
    chiptune: COPILOTO,
  },
  {
    id: 'pirineos-fm',
    title: 'PIRINEOS FM',
    // audioUrl: 'audio/pirineos-fm.mp3',
    chiptune: PIRINEOS_FM,
  },
]

export function resolveTrackUrl(url: string): string {
  if (/^https?:\/\//.test(url) || url.startsWith('/')) return url
  return `${import.meta.env.BASE_URL}${url.replace(/^\.\//, '')}`
}
