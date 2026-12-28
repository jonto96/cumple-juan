import { useEffect, useRef, useState } from 'react'
import { RadioPlayer } from '../audio/radioPlayer'
import { RADIO_TRACKS } from '../audio/radioTracks'
import { retroSynth } from '../audio/synth'

type CarRadioProps = {
  muted: boolean
  /** Shared player (finale). When omitted, owns a local car radio player. */
  player?: RadioPlayer
  compact?: boolean
}

export function CarRadio({ muted, player: sharedPlayer, compact = false }: CarRadioProps) {
  const localRef = useRef<RadioPlayer | null>(null)
  const mutedRef = useRef(muted)
  const [title, setTitle] = useState(
    () => sharedPlayer?.track.title ?? RADIO_TRACKS[0].title,
  )
  const [playing, setPlaying] = useState(() => sharedPlayer?.isPlaying ?? false)

  useEffect(() => {
    mutedRef.current = muted
  }, [muted])

  useEffect(() => {
    const syncFrom = (player: RadioPlayer) => {
      setTitle(player.track.title)
      setPlaying(player.isPlaying)
    }

    if (sharedPlayer) {
      localRef.current?.stop()
      localRef.current = null
      sharedPlayer.setMuted(mutedRef.current)
      syncFrom(sharedPlayer)
      return sharedPlayer.subscribe(() => syncFrom(sharedPlayer))
    }

    const player = new RadioPlayer()
    localRef.current = player
    player.setMuted(mutedRef.current)
    syncFrom(player)
    const unsubscribe = player.subscribe(() => syncFrom(player))
    return () => {
      unsubscribe()
      player.stop()
      localRef.current = null
    }
  }, [sharedPlayer])

  useEffect(() => {
    const player = sharedPlayer ?? localRef.current
    player?.setMuted(muted)
  }, [muted, sharedPlayer])

  const getPlayer = () => sharedPlayer ?? localRef.current

  return (
    <div
      className={`car-radio${compact ? ' compact' : ''}`}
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
            void getPlayer()?.prev()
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
            void getPlayer()?.toggle()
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
            void getPlayer()?.next()
          }}
        >
          ▶
        </button>
      </div>
    </div>
  )
}
