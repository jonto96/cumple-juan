import { useState } from 'react'
import { DialogueBox } from '../components/DialogueBox'
import { GouretteMap } from '../components/GouretteMap'
import { PixelButton } from '../components/PixelButton'
import { Snowfall } from '../components/Snowfall'
import { GOURETTE_LINES } from './script'

type GouretteSceneProps = {
  onContinue: () => void
}

export function GouretteScene({ onContinue }: GouretteSceneProps) {
  const [line, setLine] = useState(0)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const last = line >= GOURETTE_LINES.length - 1

  const advance = () => {
    if (showCta) return
    if (!last) {
      setLine((value) => value + 1)
      return
    }
    setShowCta(true)
  }

  return (
    <section className="scene scene-day" onPointerDown={() => setScreenTap((value) => value + 1)}>
      <Snowfall />
      <div className="scene-stage">
        <GouretteMap />
      </div>
      <DialogueBox
        text={GOURETTE_LINES[line]}
        onAdvance={advance}
        locked={showCta}
        screenTap={screenTap}
      />
      {showCta ? (
        <PixelButton tone="ruby" onClick={onContinue}>
          ¡VAMOS A ESQUIAR! ▶
        </PixelButton>
      ) : null}
    </section>
  )
}
