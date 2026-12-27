export type SfxName = 'blip' | 'blow' | 'spark' | 'fanfare' | 'click'

type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext
}

class RetroSynth {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private unlocked = false
  muted = false

  async unlock(): Promise<void> {
    const ctx = this.ensureContext()
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    if (!this.unlocked) {
      const buffer = ctx.createBuffer(1, 1, 22050)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(0)
      this.unlocked = true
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
    if (!ctx || !master || ctx.state !== 'running') return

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
}

export const retroSynth = new RetroSynth()
