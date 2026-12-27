import { RADIO_TRACKS, resolveTrackUrl, type RadioTrack } from './radioTracks'
import { retroSynth } from './synth'

export class RadioPlayer {
  private index = 0
  private playing = false
  private muted = false
  private html: HTMLAudioElement | null = null
  private stopChip: (() => void) | null = null

  get track(): RadioTrack {
    return RADIO_TRACKS[this.index] ?? RADIO_TRACKS[0]
  }

  get trackIndex(): number {
    return this.index
  }

  get isPlaying(): boolean {
    return this.playing
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (this.html) this.html.muted = muted
  }

  async play(): Promise<void> {
    await retroSynth.unlock()
    this.playing = true
    this.startCurrent()
  }

  pause(): void {
    this.playing = false
    this.stopCurrent()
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
  }

  async prev(): Promise<void> {
    this.index = (this.index - 1 + RADIO_TRACKS.length) % RADIO_TRACKS.length
    if (this.playing) this.startCurrent()
  }

  stop(): void {
    this.playing = false
    this.stopCurrent()
  }

  private startCurrent(): void {
    this.stopCurrent()
    const track = this.track
    if (track.audioUrl) {
      const audio = new Audio(resolveTrackUrl(track.audioUrl))
      audio.loop = true
      audio.muted = this.muted || retroSynth.muted
      audio.setAttribute('playsinline', 'true')
      this.html = audio
      void audio.play().catch(() => {
        this.html = null
        this.stopChip = retroSynth.playChiptune(track.chiptune)
      })
      return
    }
    this.stopChip = retroSynth.playChiptune(track.chiptune)
  }

  private stopCurrent(): void {
    if (this.html) {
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
