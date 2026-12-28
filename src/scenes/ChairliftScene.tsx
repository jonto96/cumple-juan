import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import chairliftArt from '../assets/telesilla-subida.webp'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { CHAIRLIFT_LINE } from './script'

type ChairliftSceneProps = {
  onContinue: () => void
}

export function ChairliftScene({ onContinue }: ChairliftSceneProps) {
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const stopAmbience = useRef<(() => void) | null>(null)

  useEffect(() => {
    void retroSynth.unlock().then(() => {
      stopAmbience.current?.()
      stopAmbience.current = retroSynth.playChairliftAmbience()
    })
    return () => {
      stopAmbience.current?.()
      stopAmbience.current = null
    }
  }, [])

  return (
    <section
      className="scene scene-art pan-scene chairlift-scene"
      onPointerDown={() => setScreenTap((value) => value + 1)}
    >
      <div className="scene-art-host">
        <div className="art-layer rumble">
          <img
            className="pan-up"
            src={chairliftArt}
            alt="Subida en telesilla"
            draggable={false}
            loading="eager"
            decoding="sync"
          />
        </div>
      </div>
      <Snowfall soft />
      <SceneBadge label="TELESILLA · PÈNE BLANQUE" />
      <div className="scene-ui">
        <div className="scene-ui-top" />
        <DialogueBox
          speaker={CHAIRLIFT_LINE.speaker}
          text={CHAIRLIFT_LINE.text}
          onAdvance={() => {
            if (!showCta) setShowCta(true)
          }}
          locked={showCta}
          screenTap={screenTap}
        />
        {showCta ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            LLEGAR A LA CUMBRE ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
