import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import hotelDayArt from '../assets/hotel-dia.webp'
import hotelNightArt from '../assets/hotel-noche.webp'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { HOTEL_DAY_LINE, HOTEL_NIGHT_LINE, HOTEL_REST_LINE } from './script'

type HotelSceneProps = {
  onContinue: () => void
}

type Phase = 'night' | 'to-rest' | 'rest' | 'to-day' | 'day'

export function HotelScene({ onContinue }: HotelSceneProps) {
  const [phase, setPhase] = useState<Phase>('night')
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const stopRestRef = useRef<(() => void) | null>(null)
  const stopDayMusicRef = useRef<(() => void) | null>(null)

  const stopRest = () => {
    stopRestRef.current?.()
    stopRestRef.current = null
  }

  const stopDayMusic = () => {
    stopDayMusicRef.current?.()
    stopDayMusicRef.current = null
  }

  useEffect(
    () => () => {
      stopRest()
      stopDayMusic()
    },
    [],
  )

  useEffect(() => {
    if (phase !== 'to-rest') return
    const id = window.setTimeout(() => setPhase('rest'), 420)
    return () => window.clearTimeout(id)
  }, [phase])

  useEffect(() => {
    if (phase !== 'rest') return
    void retroSynth.unlock().then(() => {
      stopRest()
      stopRestRef.current = retroSynth.playRestLoop()
    })
    const id = window.setTimeout(() => {
      stopRest()
      setPhase('to-day')
    }, 2500)
    return () => {
      window.clearTimeout(id)
      stopRest()
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'to-day') return
    const id = window.setTimeout(() => {
      setPhase('day')
      setShowCta(false)
      setScreenTap(0)
    }, 520)
    return () => window.clearTimeout(id)
  }, [phase])

  useEffect(() => {
    if (phase !== 'day') {
      stopDayMusic()
      return
    }
    const metas = document.querySelectorAll('meta[name="theme-color"]')
    metas.forEach((meta) => meta.setAttribute('content', '#dceeff'))
    document.body.classList.add('theme-day')
    document.body.classList.remove('theme-night')
    void retroSynth.unlock().then(() => {
      stopDayMusic()
      stopDayMusicRef.current = retroSynth.playMapTheme()
    })
    return () => stopDayMusic()
  }, [phase])

  const skipRest = () => {
    if (phase !== 'rest') return
    stopRest()
    setPhase('to-day')
  }

  const advanceNight = () => {
    if (showCta) return
    setShowCta(true)
  }

  const advanceDay = () => {
    if (showCta) return
    setShowCta(true)
  }

  const enterHotel = () => {
    setShowCta(false)
    setPhase('to-rest')
  }

  const showNight = phase === 'night' || phase === 'to-rest'
  const showDay = phase === 'day' || phase === 'to-day'
  const line = phase === 'day' ? HOTEL_DAY_LINE : HOTEL_NIGHT_LINE

  return (
    <section
      className="scene scene-art"
      onPointerDown={() => {
        if (phase === 'rest') {
          skipRest()
          return
        }
        if (phase === 'night' || phase === 'day') {
          setScreenTap((value) => value + 1)
        }
      }}
    >
      {showNight ? (
        <>
          <SceneArt src={hotelNightArt} alt="Hotel Belambra Lou Sarri de noche" posX={0.5} />
          <div className="hotel-glow" />
          <Snowfall soft />
        </>
      ) : null}
      {showDay ? (
        <>
          <SceneArt src={hotelDayArt} alt="Hotel Belambra Lou Sarri de día" posX={0.5} />
          <Snowfall />
        </>
      ) : null}

      {phase === 'night' || phase === 'to-rest' ? (
        <SceneBadge label="HOTEL BELAMBRA · LOU SARRI" detail="NOCHE" />
      ) : null}
      {phase === 'day' || phase === 'to-day' ? (
        <SceneBadge label="HOTEL BELAMBRA · LOU SARRI" detail="DÍA" />
      ) : null}

      {phase === 'night' || phase === 'day' ? (
        <div className="scene-ui">
          <div className="scene-ui-top" />
          <DialogueBox
            speaker={line.speaker}
            text={line.text}
            onAdvance={phase === 'day' ? advanceDay : advanceNight}
            locked={showCta}
            screenTap={screenTap}
          />
          {showCta && phase === 'night' ? (
            <PixelButton tone="ruby" onClick={enterHotel}>
              ENTRAR AL HOTEL ▶
            </PixelButton>
          ) : null}
          {showCta && phase === 'day' ? (
            <PixelButton tone="ruby" onClick={onContinue}>
              BAJAR A DESAYUNAR ▶
            </PixelButton>
          ) : null}
        </div>
      ) : null}

      {phase === 'to-rest' || phase === 'rest' || phase === 'to-day' ? (
        <div className={`rest-screen${phase === 'to-day' ? ' leaving' : ''}`}>
          {phase === 'rest' ? (
            <>
              <div className="rest-zzz" aria-hidden="true">
                <span>Z</span>
                <span>z</span>
                <span>z</span>
              </div>
              <p className="rest-copy">{HOTEL_REST_LINE.text}</p>
              <p className="rest-hint">Toca para despertar</p>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
