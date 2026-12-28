import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import estacionArt from '../assets/estacion-panoramica.webp'
import { ActionChip } from '../components/ActionChip'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { SLOPES_RENTAL_LINE } from './script'

type SlopesRentalSceneProps = {
  onContinue: () => void
}

export function SlopesRentalScene({ onContinue }: SlopesRentalSceneProps) {
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const stopAmbience = useRef<(() => void) | null>(null)

  useEffect(() => {
    void retroSynth.unlock().then(() => {
      stopAmbience.current?.()
      stopAmbience.current = retroSynth.playStationAmbience()
    })
    return () => {
      stopAmbience.current?.()
      stopAmbience.current = null
    }
  }, [])

  return (
    <section
      className="scene scene-art pan-scene"
      onPointerDown={() => setScreenTap((value) => value + 1)}
    >
      <div className="scene-art-host">
        <div className="art-layer">
          <img
            className="pan-rtl"
            src={estacionArt}
            alt="Estación de Gourette"
            draggable={false}
            loading="eager"
            decoding="sync"
          />
        </div>
        {showCta ? (
          <div className="art-overlay">
            <ActionChip
              label="ALQUILER"
              next
              style={{ left: '22%', top: '52%' }}
              onPress={onContinue}
            />
          </div>
        ) : null}
      </div>
      <Snowfall soft />
      <SceneBadge label="CAMINO AL ALQUILER · GOURETTE" />
      <div className="scene-ui">
        <div className="scene-ui-top" />
        <DialogueBox
          speaker={SLOPES_RENTAL_LINE.speaker}
          text={SLOPES_RENTAL_LINE.text}
          onAdvance={() => {
            if (!showCta) setShowCta(true)
          }}
          locked={showCta}
          screenTap={screenTap}
        />
        {showCta ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            TIENDA DE ALQUILER ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
