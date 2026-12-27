import { useEffect, useRef, useState } from 'react'
import { RadioPlayer } from '../audio/radioPlayer'
import { RADIO_TRACKS } from '../audio/radioTracks'
import { retroSynth } from '../audio/synth'

type CarRadioProps = {
  muted: boolean
}

export function CarRadio({ muted }: CarRadioProps) {
  const playerRef = useRef<RadioPlayer | null>(null)
  const [title, setTitle] = useState(RADIO_TRACKS[0].title)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const player = new RadioPlayer()
    playerRef.current = player
    return () => {
      player.stop()
      playerRef.current = null
    }
  }, [])

  useEffect(() => {
    playerRef.current?.setMuted(muted)
  }, [muted])

  const sync = () => {
    const player = playerRef.current
    if (!player) return
    setTitle(player.track.title)
    setPlaying(player.isPlaying)
  }

  return (
    <div
      className="car-radio"
      onPointerDown={(event) => {
        event.stopPropagation()
      }}
    >
      <div className="car-radio-lcd" aria-live="polite">
        <span className="car-radio-kicker">{playing ? '▶ EN ANTENA' : '❚❚ RADIO'}</span>
        <strong>{title}</strong>
      </div>
      <div className="car-radio-controls">
        <button
          type="button"
          className="radio-btn"
          aria-label="Pista anterior"
          onPointerDown={(event) => {
            event.stopPropagation()
            retroSynth.play('click')
            void playerRef.current?.prev().then(sync)
          }}
        >
          ◀
        </button>
        <button
          type="button"
          className="radio-btn play"
          aria-label={playing ? 'Pausar radio' : 'Reproducir radio'}
          onPointerDown={(event) => {
            event.stopPropagation()
            retroSynth.play('click')
            void playerRef.current?.toggle().then(sync)
          }}
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <button
          type="button"
          className="radio-btn"
          aria-label="Pista siguiente"
          onPointerDown={(event) => {
            event.stopPropagation()
            retroSynth.play('click')
            void playerRef.current?.next().then(sync)
          }}
        >
          ▶
        </button>
      </div>
    </div>
  )
}
