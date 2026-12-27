import { useState } from 'react'
import caminoArt from '../assets/camino-gourette.webp'
import { CarRadio } from '../components/CarRadio'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { PixelLink } from '../components/PixelLink'
import { SceneArt } from '../components/SceneArt'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { CAR_LINES, MAPS_ROUTE_URL } from './script'

type CarSceneProps = {
  muted: boolean
  onContinue: () => void
}

export function CarScene({ muted, onContinue }: CarSceneProps) {
  const [line, setLine] = useState(0)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const current = CAR_LINES[line]
  const last = line >= CAR_LINES.length - 1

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
      className="scene scene-art car-scene"
      onPointerDown={() => setScreenTap((value) => value + 1)}
    >
      <SceneArt src={caminoArt} alt="Camino a Gourette" posX={0.5} rumble />
      <Snowfall />
      <SceneBadge label="CAMINO A GOURETTE" />
      <div className="scene-ui car-ui">
        <div className="scene-ui-top">
          <CarRadio muted={muted} />
        </div>
        <DialogueBox
          speaker={current.speaker}
          text={current.text}
          onAdvance={advance}
          locked={showCta}
          screenTap={screenTap}
        />
        {showCta ? (
          <div className="btn-stack">
            <PixelLink href={MAPS_ROUTE_URL}>VER RUTA EN MAPS</PixelLink>
            <PixelButton tone="ruby" onClick={onContinue}>
              SEGUIR HASTA EL HOTEL ▶
            </PixelButton>
          </div>
        ) : null}
      </div>
    </section>
  )
}
