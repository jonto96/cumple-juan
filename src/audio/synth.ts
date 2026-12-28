export type SfxName =
  | 'blip'
  | 'blow'
  | 'spark'
  | 'fanfare'
  | 'click'
  | 'pickup'
  | 'error'
  | 'key'
  | 'block'
  | 'crash'
  | 'bump'

export type ChiptuneSong = {
  bpm: number
  melody: number[]
  bass: number[]
}

type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

type AudioSessionNavigator = Navigator & {
  audioSession?: { type: string }
}

// Minimal silent PCM WAV (8 kHz, 16-bit mono, 1 sample). No loop: a looping
// element would take over the iOS lock-screen player.
const SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA=='

let silentHtmlAudio: HTMLAudioElement | null = null

function setIosPlaybackSessionType(): void {
  try {
    const audioSession = (navigator as AudioSessionNavigator).audioSession
    if (audioSession) {
      audioSession.type = 'playback'
    }
  } catch {
    // Older iOS builds may expose a read-only or missing audioSession.
  }
}

function playSilentHtmlUnlock(): void {
  try {
    if (!silentHtmlAudio) {
      const audio = new Audio(SILENT_WAV_DATA_URI)
      const inlineAudio = audio as HTMLAudioElement & { playsInline: boolean }
      inlineAudio.playsInline = true
      audio.setAttribute('playsinline', 'true')
      audio.setAttribute('x-webkit-airplay', 'deny')
      audio.disableRemotePlayback = true
      audio.preload = 'auto'
      silentHtmlAudio = audio
    }
    void silentHtmlAudio.play().catch(() => undefined)
  } catch {
    // HTMLAudioElement playback is a fallback when audioSession is not enough.
  }
}

function configureIosPlaybackSession(): void {
  setIosPlaybackSessionType()
  playSilentHtmlUnlock()
}

class RetroSynth {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  muted = false

  getAudio(): { ctx: AudioContext; master: GainNode } | null {
    if (!this.ctx || !this.master) return null
    return { ctx: this.ctx, master: this.master }
  }

  isRunning(): boolean {
    return this.ctx?.state === 'running'
  }

  pauseForBackground(): void {
    const ctx = this.ctx
    if (ctx && ctx.state === 'running') {
      void ctx.suspend()
    }
  }

  restoreAfterBackground(): void {
    setIosPlaybackSessionType()
    const ctx = this.ctx
    if (ctx && ctx.state !== 'running') {
      void ctx.resume()
    }
  }

  async unlock(): Promise<void> {
    configureIosPlaybackSession()
    const ctx = this.ensureContext()
    const resumePromise = ctx.state !== 'running' ? ctx.resume() : null

    const buffer = ctx.createBuffer(1, 1, 22050)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start(0)

    if (resumePromise) {
      await resumePromise
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (this.master) {
      this.master.gain.value = muted ? 0 : 1
    }
  }

  play(name: SfxName): void {
    if (this.muted) return
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return
    if (ctx.state !== 'running') {
      void ctx.resume()
      return
    }

    switch (name) {
      case 'blip':
        this.tone(ctx, master, 880, 0.045, 'square', 0.05)
        break
      case 'click':
        this.tone(ctx, master, 420, 0.06, 'square', 0.07)
        this.tone(ctx, master, 620, 0.04, 'square', 0.04, 0.03)
        break
      case 'blow':
        this.noise(ctx, master, 0.18, 0.12)
        break
      case 'spark':
        this.tone(ctx, master, 1240, 0.05, 'square', 0.06)
        this.tone(ctx, master, 1860, 0.07, 'square', 0.05, 0.04)
        break
      case 'fanfare':
        this.fanfare(ctx, master)
        break
      case 'pickup':
        this.tone(ctx, master, 660, 0.07, 'square', 0.06)
        this.tone(ctx, master, 990, 0.1, 'square', 0.055, 0.06)
        break
      case 'error':
        this.tone(ctx, master, 180, 0.12, 'square', 0.08)
        this.tone(ctx, master, 140, 0.16, 'square', 0.07, 0.1)
        break
      case 'key':
        this.tone(ctx, master, 740, 0.045, 'square', 0.055)
        break
      case 'block':
        this.tone(ctx, master, 520, 0.07, 'square', 0.06)
        this.tone(ctx, master, 390, 0.09, 'square', 0.055, 0.07)
        this.tone(ctx, master, 620, 0.08, 'triangle', 0.04, 0.16)
        break
      case 'bump':
        this.tone(ctx, master, 220, 0.08, 'square', 0.06)
        this.noise(ctx, master, 0.08, 0.08)
        break
      case 'crash':
        this.noise(ctx, master, 0.28, 0.16)
        this.tone(ctx, master, 180, 0.18, 'square', 0.08)
        this.tone(ctx, master, 120, 0.22, 'square', 0.07, 0.12)
        this.tone(ctx, master, 90, 0.28, 'triangle', 0.06, 0.24)
        break
    }
  }

  playChiptune(song: ChiptuneSong): () => void {
    const audio = this.getAudio()
    if (!audio) return () => undefined
    return this.startLoop(audio.ctx, audio.master, song, 0.045, 0.035)
  }

  playRestLoop(): () => void {
    const audio = this.getAudio()
    if (!audio) return () => undefined
    const song: ChiptuneSong = {
      bpm: 72,
      melody: [
        261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 261.63, 349.23, 440.0, 523.25, 440.0,
        392.0, 329.63, 293.66, 261.63,
      ],
      bass: [130.81, 0, 164.81, 0, 196.0, 0, 164.81, 0, 174.61, 0, 220.0, 0, 196.0, 0, 130.81, 0],
    }
    return this.startLoop(audio.ctx, audio.master, song, 0.035, 0.028)
  }

  /** Cheerful looping chiptune for the Gourette map minigame vibe. */
  playMinigameLoop(): () => void {
    const audio = this.getAudio()
    if (!audio) return () => undefined
    const song: ChiptuneSong = {
      bpm: 156,
      melody: [
        523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25, 659.25, 783.99, 880.0, 783.99,
        659.25, 587.33, 523.25, 392.0, 440.0, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25,
        523.25, 440.0, 392.0, 440.0, 523.25, 587.33, 659.25, 523.25,
      ],
      bass: [
        130.81, 130.81, 196.0, 196.0, 146.83, 146.83, 220.0, 220.0, 164.81, 164.81, 246.94, 246.94,
        174.61, 174.61, 261.63, 196.0, 130.81, 130.81, 196.0, 196.0, 146.83, 146.83, 220.0, 220.0,
        164.81, 164.81, 196.0, 196.0, 130.81, 174.61, 196.0, 130.81,
      ],
    }
    return this.startLoop(audio.ctx, audio.master, song, 0.04, 0.03)
  }

  /** Same cheerful map theme used in GouretteScene. */
  playMapTheme(): () => void {
    return this.playMinigameLoop()
  }

  /** Calm, joyful chiptune for the last night at Lou Sarri. */
  playClosingTheme(): () => void {
    const audio = this.getAudio()
    if (!audio) return () => undefined
    const song: ChiptuneSong = {
      bpm: 92,
      melody: [
        392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23, 392.0, 523.25, 659.25, 587.33,
        523.25, 440.0, 392.0, 329.63, 349.23, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63,
        392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0,
      ],
      bass: [
        196.0, 0, 261.63, 0, 220.0, 0, 174.61, 0, 196.0, 0, 261.63, 0, 220.0, 0, 164.81, 0, 174.61,
        0, 196.0, 0, 220.0, 0, 174.61, 0, 196.0, 0, 261.63, 0, 220.0, 0, 196.0, 0,
      ],
    }
    return this.startLoop(audio.ctx, audio.master, song, 0.032, 0.024)
  }

  /** Soft station crowd / cheerful slope ambience. */
  playStationAmbience(): () => void {
    const audio = this.getAudio()
    if (!audio) return () => undefined
    const { ctx, master } = audio
    let stopped = false
    let timer = 0

    const burst = () => {
      if (stopped || this.muted) return
      if (ctx.state !== 'running') {
        timer = window.setTimeout(burst, 200)
        return
      }
      const now = ctx.currentTime
      // Soft crowd wash
      this.noise(ctx, master, 0.35 + Math.random() * 0.25, 0.028 + Math.random() * 0.012)
      // Occasional cheerful blips like distant laughs / calls
      if (Math.random() > 0.35) {
        const freq = 520 + Math.random() * 480
        this.tone(ctx, master, freq, 0.08, 'triangle', 0.018, 0.04)
        this.tone(ctx, master, freq * 1.25, 0.06, 'triangle', 0.012, 0.1)
      }
      timer = window.setTimeout(burst, 420 + Math.random() * 520)
      void now
    }

    burst()
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }

  /** Soft chairlift cable / machinery loop. */
  playChairliftAmbience(): () => void {
    const audio = this.getAudio()
    if (!audio) return () => undefined
    const { ctx, master } = audio
    let stopped = false
    let timer = 0

    const tick = () => {
      if (stopped || this.muted) return
      if (ctx.state !== 'running') {
        timer = window.setTimeout(tick, 200)
        return
      }
      this.noise(ctx, master, 0.22, 0.04)
      this.tone(ctx, master, 90 + Math.random() * 30, 0.2, 'sawtooth', 0.018)
      this.tone(ctx, master, 140 + Math.random() * 40, 0.12, 'triangle', 0.012, 0.08)
      timer = window.setTimeout(tick, 280 + Math.random() * 180)
    }

    tick()
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }

  private ensureContext(): AudioContext {
    if (this.ctx && this.master) return this.ctx
    const Ctor = window.AudioContext || (window as AudioWindow).webkitAudioContext
    if (!Ctor) {
      throw new Error('Web Audio API no disponible')
    }
    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = this.muted ? 0 : 1
    master.connect(ctx.destination)
    this.ctx = ctx
    this.master = master
    return ctx
  }

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(dest)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  private noise(ctx: AudioContext, dest: AudioNode, duration: number, volume: number): void {
    const length = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length)
    }
    const source = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    source.buffer = buffer
    filter.type = 'bandpass'
    filter.frequency.value = 900
    gain.gain.value = volume
    source.connect(filter)
    filter.connect(gain)
    gain.connect(dest)
    source.start()
  }

  private fanfare(ctx: AudioContext, dest: AudioNode): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
    notes.forEach((freq, index) => {
      this.tone(ctx, dest, freq, 0.16, 'square', 0.07, index * 0.14)
    })
  }

  private startLoop(
    ctx: AudioContext,
    dest: AudioNode,
    song: ChiptuneSong,
    melodyVol: number,
    bassVol: number,
  ): () => void {
    const stepDur = 60 / song.bpm / 2
    let step = 0
    let nextTime = ctx.currentTime + 0.04
    let timer = 0
    let stopped = false

    const tick = () => {
      if (stopped) return
      if (ctx.state !== 'running') {
        timer = window.setTimeout(tick, 80)
        return
      }
      if (nextTime < ctx.currentTime - 0.25) {
        nextTime = ctx.currentTime + 0.04
      }
      let scheduled = 0
      while (nextTime < ctx.currentTime + 0.18 && scheduled < 8) {
        const melody = song.melody[step % song.melody.length] ?? 0
        const bass = song.bass[step % song.bass.length] ?? 0
        if (melody > 0) this.toneAt(ctx, dest, melody, nextTime, stepDur * 0.9, 'square', melodyVol)
        if (bass > 0) this.toneAt(ctx, dest, bass, nextTime, stepDur * 0.95, 'triangle', bassVol)
        nextTime += stepDur
        step += 1
        scheduled += 1
      }
      timer = window.setTimeout(tick, 40)
    }

    tick()
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }

  private toneAt(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    start: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(gain)
    gain.connect(dest)
    osc.start(start)
    osc.stop(start + duration + 0.02)
  }
}

export const retroSynth = new RetroSynth()
