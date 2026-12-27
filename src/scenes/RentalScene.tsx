import { useState } from 'react'
import { retroSynth } from '../audio/synth'
import rentalArt from '../assets/alquiler-esqui.webp'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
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
  w: number
  h: number
}

const HOTSPOTS: Hotspot[] = [
  { id: 'botas', label: 'Botas', x: 16, y: 28, w: 28, h: 26 },
  { id: 'esquis', label: 'Esquís', x: 38, y: 54, w: 28, h: 34 },
  { id: 'cascos', label: 'Cascos', x: 63, y: 56, w: 24, h: 30 },
  { id: 'bastones', label: 'Bastones', x: 85, y: 64, w: 24, h: 30 },
]

const REQUIRED: GearId[] = ['botas', 'esquis', 'bastones']

export function RentalScene({ onContinue }: RentalSceneProps) {
  const [taken, setTaken] = useState<GearId[]>([])
  const [dialogue, setDialogue] = useState<DialogueLine>(RENTAL_INTRO)
  const [showGift, setShowGift] = useState(false)
  const [giftReady, setGiftReady] = useState(false)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [helmetShake, setHelmetShake] = useState(false)

  const pick = (id: Hotspot['id']) => {
    if (showGift || showCta) return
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
      <SceneArt src={rentalArt} alt="Alquiler de esquí Lou Sarri" fit="contain">
        {HOTSPOTS.map((spot) => {
          const collected = spot.id !== 'cascos' && taken.includes(spot.id)
          return (
            <button
              key={spot.id}
              type="button"
              className={`rental-hotspot${collected ? ' taken' : ''}${spot.id === 'cascos' && helmetShake ? ' blocked' : ''}`}
              style={{
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                width: `${spot.w}%`,
                height: `${spot.h}%`,
              }}
              aria-label={spot.label}
              disabled={collected || showGift || showCta}
              onPointerDown={(event) => {
                event.stopPropagation()
                pick(spot.id)
              }}
            >
              <span className="hotspot-pulse" />
              {collected ? <span className="hotspot-check">✓</span> : null}
            </button>
          )
        })}
      </SceneArt>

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
        ) : (
          <DialogueBox
            speaker={dialogue.speaker}
            text={dialogue.text}
            onAdvance={() => undefined}
            locked={!showCta}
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
