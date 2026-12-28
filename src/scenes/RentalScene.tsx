import { useState } from 'react'
import { retroSynth } from '../audio/synth'
import rentalArt from '../assets/alquiler-esqui.webp'
import { ActionChip } from '../components/ActionChip'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import { SceneBadge } from '../components/SceneBadge'
import {
  RENTAL_GIFT,
  RENTAL_HELMET,
  RENTAL_INTRO,
  RENTAL_REACTIONS,
  type DialogueLine,
} from './script'

type RentalSceneProps = {
  onContinue: () => void
}

type GearId = 'botas' | 'esquis' | 'bastones'

type Hotspot = {
  id: GearId | 'cascos'
  label: string
  x: number
  y: number
}

const HOTSPOTS: Hotspot[] = [
  { id: 'botas', label: 'BOTAS', x: 8, y: 24 },
  { id: 'esquis', label: 'ESQUÍS', x: 28, y: 50 },
  { id: 'cascos', label: 'CASCOS', x: 52, y: 46 },
  { id: 'bastones', label: 'BASTONES', x: 70, y: 58 },
]

const REQUIRED: GearId[] = ['botas', 'esquis', 'bastones']

export function RentalScene({ onContinue }: RentalSceneProps) {
  const [taken, setTaken] = useState<GearId[]>([])
  const [introIndex, setIntroIndex] = useState(0)
  const [introDone, setIntroDone] = useState(false)
  const [dialogue, setDialogue] = useState<DialogueLine>(RENTAL_INTRO[0])
  const [showGift, setShowGift] = useState(false)
  const [giftReady, setGiftReady] = useState(false)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [helmetShake, setHelmetShake] = useState(false)

  const advanceIntro = () => {
    if (introDone) return
    if (introIndex < RENTAL_INTRO.length - 1) {
      const next = introIndex + 1
      setIntroIndex(next)
      setDialogue(RENTAL_INTRO[next])
      return
    }
    setIntroDone(true)
  }

  const pick = (id: Hotspot['id']) => {
    if (showGift || showCta) return
    if (!introDone) setIntroDone(true)
    if (id === 'cascos') {
      retroSynth.play('block')
      setDialogue(RENTAL_HELMET)
      setHelmetShake(true)
      window.setTimeout(() => setHelmetShake(false), 380)
      return
    }
    if (taken.includes(id)) return
    retroSynth.play('pickup')
    const next = [...taken, id]
    setTaken(next)
    setDialogue(RENTAL_REACTIONS[id])
    if (REQUIRED.every((gear) => next.includes(gear))) {
      window.setTimeout(() => {
        retroSynth.play('fanfare')
        setShowGift(true)
        window.setTimeout(() => setGiftReady(true), 900)
      }, 700)
    }
  }

  const revealCta = () => {
    if (!giftReady) return
    setShowGift(false)
    setShowCta(true)
  }

  return (
    <section
      className="scene scene-art"
      onPointerDown={() => {
        if (showGift) return
        setScreenTap((value) => value + 1)
      }}
    >
      <SceneArt src={rentalArt} alt="Alquiler de esquí Lou Sarri" posX={0.5}>
        {!showGift && !showCta
          ? HOTSPOTS.map((spot) => {
              const collected = spot.id !== 'cascos' && taken.includes(spot.id)
              return (
                <ActionChip
                  key={spot.id}
                  label={spot.label}
                  done={collected}
                  blocked={spot.id === 'cascos' && helmetShake}
                  disabled={collected}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  onPress={() => pick(spot.id)}
                />
              )
            })
          : null}
      </SceneArt>
      <SceneBadge label="ALQUILER DE ESQUÍ · LOU SARRI" />

      <div className="scene-ui">
        <div className="scene-ui-top" />
        {showGift ? (
          <>
            <GiftCard
              badge={RENTAL_GIFT.badge}
              title={RENTAL_GIFT.title}
              detail={RENTAL_GIFT.detail}
              onContinue={giftReady ? revealCta : undefined}
            />
            <div className="gift-spacer" />
          </>
        ) : showCta ? (
          <div className="gift-spacer" />
        ) : (
          <DialogueBox
            speaker={dialogue.speaker}
            text={dialogue.text}
            onAdvance={advanceIntro}
            locked={introDone}
            screenTap={screenTap}
          />
        )}
        {showCta ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            ¡A LA CUMBRE! ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
