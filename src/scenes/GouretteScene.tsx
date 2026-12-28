import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { GouretteMap } from '../components/GouretteMap'
import { PixelButton } from '../components/PixelButton'
import { PixelLink } from '../components/PixelLink'
import { Snowfall } from '../components/Snowfall'
import { HOTEL_URL } from '../data/finalMemories'
import {
  GOURETTE_CLOSE,
  GOURETTE_GIFT,
  GOURETTE_INTRO,
  GOURETTE_JUAN_REACTION,
  type DialogueLine,
} from './script'

type GouretteSceneProps = {
  onContinue: () => void
}

type Step = 'intro' | 'gift' | 'juan' | 'close'

const STEP_LINE: Record<Exclude<Step, 'gift'>, DialogueLine> = {
  intro: GOURETTE_INTRO,
  juan: GOURETTE_JUAN_REACTION,
  close: GOURETTE_CLOSE,
}

export function GouretteScene({ onContinue }: GouretteSceneProps) {
  const [step, setStep] = useState<Step>('intro')
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [giftReady, setGiftReady] = useState(false)
  const stopMusic = useRef<(() => void) | null>(null)

  useEffect(() => {
    void retroSynth.unlock().then(() => {
      stopMusic.current?.()
      stopMusic.current = retroSynth.playMinigameLoop()
    })
    return () => {
      stopMusic.current?.()
      stopMusic.current = null
    }
  }, [])

  const advance = () => {
    if (showCta) return
    if (step === 'intro') {
      retroSynth.play('fanfare')
      setStep('gift')
      setGiftReady(false)
      window.setTimeout(() => setGiftReady(true), 900)
      return
    }
    if (step === 'gift') {
      if (!giftReady) return
      setStep('juan')
      return
    }
    if (step === 'juan') {
      setStep('close')
      return
    }
    setShowCta(true)
  }

  const line = step === 'gift' || showCta ? null : STEP_LINE[step]

  return (
    <section
      className="scene scene-day"
      onPointerDown={() => {
        if (step === 'gift') return
        setScreenTap((value) => value + 1)
      }}
    >
      <Snowfall />
      <div className="scene-stage">
        <GouretteMap />
        {step === 'gift' ? (
          <div className="gourette-gift-stack">
            <GiftCard
              title={GOURETTE_GIFT.title}
              detail={GOURETTE_GIFT.detail}
              onContinue={giftReady ? advance : undefined}
            />
            <div className="btn-stack">
              <PixelLink href={HOTEL_URL} tone="sapphire">
                HOTEL · LOU SARRI
              </PixelLink>
            </div>
          </div>
        ) : null}
      </div>
      {line ? (
        <DialogueBox
          speaker={line.speaker}
          text={line.text}
          onAdvance={advance}
          locked={showCta}
          screenTap={screenTap}
        />
      ) : (
        <div className="gift-spacer" />
      )}
      {showCta ? (
        <PixelButton tone="ruby" onClick={onContinue}>
          ¡VAMOS A ESQUIAR! ▶
        </PixelButton>
      ) : null}
    </section>
  )
}
