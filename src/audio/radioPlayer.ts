import { RADIO_TRACKS, resolveTrackUrl, type RadioTrack } from './radioTracks'
import { retroSynth } from './synth'

type RadioPlayerOptions = {
  /** Advance to the next track when one ends (no per-track loop). */
  sequential?: boolean
}

type RadioListener = () => void

const activePlayers = new Set<RadioPlayer>()

export function pauseAllRadiosForBackground(): void {
  activePlayers.forEach((player) => player.pauseForBackground())
}

export function restoreAllRadiosAfterBackground(): void {
  activePlayers.forEach((player) => player.restoreAfterBackground())
}

export class RadioPlayer {
  private index = 0
  private playing = false
  private muted = false
  private sequential = false
  private html: HTMLAudioElement | null = null
  private stopChip: (() => void) | null = null
  private resumeAfterBackground = false
  private listeners = new Set<RadioListener>()

  constructor(options: RadioPlayerOptions = {}) {
    this.sequential = Boolean(options.sequential)
    activePlayers.add(this)
  }

  get track(): RadioTrack {
    return RADIO_TRACKS[this.index] ?? RADIO_TRACKS[0]
  }

  get trackIndex(): number {
    return this.index
  }

  get isPlaying(): boolean {
    return this.playing
  }

  subscribe(listener: RadioListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener())
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (this.html) this.html.muted = muted || retroSynth.muted
  }

  async play(): Promise<void> {
    await retroSynth.unlock()
    this.playing = true
    this.resumeAfterBackground = false
    this.startCurrent()
    this.notify()
  }

  pause(): void {
    this.playing = false
    this.resumeAfterBackground = false
    this.stopCurrent()
    this.notify()
  }

  /** Soft-pause HTML audio for tab/app background without clearing the track. */
  pauseForBackground(): void {
    const htmlPlaying = Boolean(this.html && !this.html.paused)
    const chipPlaying = Boolean(this.stopChip)
    this.resumeAfterBackground = this.playing && (htmlPlaying || chipPlaying || this.playing)
    if (this.html && !this.html.paused) {
      this.html.pause()
    }
    if (this.stopChip) {
      this.stopChip()
      this.stopChip = null
    }
    this.notify()
  }

  restoreAfterBackground(): void {
    if (!this.resumeAfterBackground) return
    if (this.muted || retroSynth.muted) return
    this.resumeAfterBackground = false
    if (!this.playing) return
    if (this.html) {
      void this.html.play().catch(() => undefined)
      this.notify()
      return
    }
    this.startCurrent()
    this.notify()
  }

  async toggle(): Promise<void> {
    if (this.playing) {
      this.pause()
      return
    }
    await this.play()
  }

  async next(): Promise<void> {
    this.index = (this.index + 1) % RADIO_TRACKS.length
    if (this.playing) this.startCurrent()
    this.notify()
  }

  async prev(): Promise<void> {
    this.index = (this.index - 1 + RADIO_TRACKS.length) % RADIO_TRACKS.length
    if (this.playing) this.startCurrent()
    this.notify()
  }

  stop(): void {
    this.playing = false
    this.resumeAfterBackground = false
    this.stopCurrent()
    activePlayers.delete(this)
    this.notify()
  }

  private advanceSequential = (): void => {
    if (!this.playing || !this.sequential) return
    this.index = (this.index + 1) % RADIO_TRACKS.length
    this.startCurrent()
    this.notify()
  }

  private startCurrent(): void {
    this.stopCurrent()
    const track = this.track
    if (track.audioUrl) {
      const audio = new Audio(resolveTrackUrl(track.audioUrl))
      audio.loop = !this.sequential
      audio.muted = this.muted || retroSynth.muted
      audio.setAttribute('playsinline', 'true')
      if (this.sequential) {
        audio.addEventListener('ended', this.advanceSequential)
      }
      this.html = audio
      void audio.play().catch(() => {
        this.html = null
        this.stopChip = retroSynth.playChiptune(track.chiptune)
        this.notify()
      })
      return
    }
    this.stopChip = retroSynth.playChiptune(track.chiptune)
  }

  private stopCurrent(): void {
    if (this.html) {
      this.html.removeEventListener('ended', this.advanceSequential)
      this.html.pause()
      this.html.src = ''
      this.html = null
    }
    if (this.stopChip) {
      this.stopChip()
      this.stopChip = null
    }
  }
}
