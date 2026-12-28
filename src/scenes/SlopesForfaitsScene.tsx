import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import estacionArt from '../assets/estacion-panoramica.webp'
import { ActionChip } from '../components/ActionChip'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { SLOPES_FORFAITS_LINES } from './script'

type SlopesForfaitsSceneProps = {
  onContinue: () => void
}

const PAN_MS = 14000

export function SlopesForfaitsScene({ onContinue }: SlopesForfaitsSceneProps) {
  const [line, setLine] = useState(0)
  const [dialogueDone, setDialogueDone] = useState(false)
  const [panDone, setPanDone] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const stopAmbience = useRef<(() => void) | null>(null)
  const current = SLOPES_FORFAITS_LINES[line] ?? SLOPES_FORFAITS_LINES[0]
  const last = line >= SLOPES_FORFAITS_LINES.length - 1
  const showCta = dialogueDone && panDone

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

  useEffect(() => {
    const id = window.setTimeout(() => setPanDone(true), PAN_MS)
    return () => window.clearTimeout(id)
  }, [])

  const advance = () => {
    if (dialogueDone) return
    if (!last) {
      setLine((value) => value + 1)
      return
    }
    setDialogueDone(true)
  }

  return (
    <section
      className="scene scene-art pan-scene"
      onPointerDown={() => setScreenTap((value) => value + 1)}
    >
      <div className="scene-art-host">
        <div className="art-layer">
          <img
            className="pan-ltr"
            src={estacionArt}
            alt="Estación de Gourette"
            draggable={false}
            loading="eager"
            decoding="sync"
            onAnimationEnd={() => setPanDone(true)}
          />
        </div>
        {showCta ? (
          <div className="art-overlay">
            <ActionChip
              label="MÁQUINA"
              next
              style={{ left: '78%', top: '48%' }}
              onPress={onContinue}
            />
          </div>
        ) : null}
      </div>
      <Snowfall soft />
      <SceneBadge label="SALIDA A PISTAS · GOURETTE" />
      <div className="scene-ui">
        <div className="scene-ui-top" />
        <DialogueBox
          speaker={current.speaker}
          text={current.text}
          onAdvance={advance}
          locked={dialogueDone}
          screenTap={screenTap}
        />
        {showCta ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            MÁQUINA DE FORFAITS ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
