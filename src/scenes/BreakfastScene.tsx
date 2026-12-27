import { useState } from 'react'
import { retroSynth } from '../audio/synth'
import breakfastArt from '../assets/desayuno-buffet.webp'
import { DialogueBox } from '../components/DialogueBox'
import { FoodSprite } from '../components/FoodSprite'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import type { FoodKind } from '../pixel/food'
import {
  BREAKFAST_GIFT,
  BREAKFAST_INTRO,
  BREAKFAST_REACTIONS,
  type DialogueLine,
} from './script'

type BreakfastSceneProps = {
  onContinue: () => void
}

type Station = {
  id: FoodKind
  label: string
  x: number
  y: number
}

const STATIONS: Station[] = [
  { id: 'croissants', label: 'Croissants', x: 18, y: 47 },
  { id: 'tortilla', label: 'Tortilla', x: 38, y: 45 },
  { id: 'zumos', label: 'Zumos', x: 58, y: 39 },
  { id: 'cafe', label: 'Café', x: 74, y: 43 },
]

const TRAY_SLOTS = [30, 42, 54, 64]

export function BreakfastScene({ onContinue }: BreakfastSceneProps) {
  const [taken, setTaken] = useState<FoodKind[]>([])
  const [dialogue, setDialogue] = useState<DialogueLine>(BREAKFAST_INTRO)
  const [showGift, setShowGift] = useState(false)
  const [giftReady, setGiftReady] = useState(false)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)

  const pick = (id: FoodKind) => {
    if (taken.includes(id) || showGift) return
    retroSynth.play('pickup')
    const next = [...taken, id]
    setTaken(next)
    setDialogue(BREAKFAST_REACTIONS[id])
    if (next.length === STATIONS.length) {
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
      <SceneArt src={breakfastArt} alt="Desayuno buffet Lou Sarri" posX={0.3}>
        {STATIONS.map((station) => {
          const collected = taken.includes(station.id)
          return (
            <button
              key={station.id}
              type="button"
              className={`buffet-hotspot${collected ? ' taken' : ''}`}
              style={{ left: `${station.x}%`, top: `${station.y}%` }}
              aria-label={station.label}
              disabled={collected || showGift}
              onPointerDown={(event) => {
                event.stopPropagation()
                pick(station.id)
              }}
            >
              <span className="hotspot-pulse" />
              {collected ? <span className="hotspot-check">✓</span> : null}
            </button>
          )
        })}
        {taken.map((id, index) => (
          <div
            key={id}
            className="tray-food"
            style={{ left: `${TRAY_SLOTS[index] ?? 50}%`, top: '73%' }}
          >
            <FoodSprite kind={id} />
          </div>
        ))}
      </SceneArt>

      <div className="scene-ui">
        <div className="scene-ui-top" />
        {showGift ? (
          <>
            <GiftCard
              badge={BREAKFAST_GIFT.badge}
              title={BREAKFAST_GIFT.title}
              detail={BREAKFAST_GIFT.detail}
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
            SALIR A PISTAS ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
