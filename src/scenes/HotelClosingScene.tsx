import { useEffect, useRef, useState } from 'react'
import hotelNightArt from '../assets/hotel-noche.webp'
import { retroSynth } from '../audio/synth'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { HOTEL_CLOSING_LINES } from './script'

type HotelClosingSceneProps = {
  onContinue: () => void
}

export function HotelClosingScene({ onContinue }: HotelClosingSceneProps) {
  const [line, setLine] = useState(0)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const stopMusic = useRef<(() => void) | null>(null)
  const current = HOTEL_CLOSING_LINES[line] ?? HOTEL_CLOSING_LINES[0]
  const last = line >= HOTEL_CLOSING_LINES.length - 1

  useEffect(() => {
    void retroSynth.unlock().then(() => {
      stopMusic.current?.()
      stopMusic.current = retroSynth.playClosingTheme()
    })
    return () => {
      stopMusic.current?.()
      stopMusic.current = null
    }
  }, [])

  const advance = () => {
    if (showCta) return
    if (!last) {
      setLine((value) => value + 1)
      return
    }
    setShowCta(true)
  }

  return (
    <section
      className="scene scene-art"
      onPointerDown={() => setScreenTap((value) => value + 1)}
    >
      <SceneArt src={hotelNightArt} alt="Hotel Lou Sarri de noche" posX={0.5} />
      <div className="hotel-glow" />
      <Snowfall soft />
      <SceneBadge label="NOCHE EN LOU SARRI" />
      <div className="scene-ui">
        <div className="scene-ui-top" />
        <DialogueBox
          speaker={current.speaker}
          text={current.text}
          onAdvance={advance}
          locked={showCta}
          screenTap={screenTap}
        />
        {showCta ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            VER ÁLBUM DE FOTOS ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
