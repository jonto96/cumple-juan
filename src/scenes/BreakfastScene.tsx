import { useEffect, useState, type CSSProperties } from 'react'
import { retroSynth } from '../audio/synth'
import { BREAKFAST_FRAMES, preloadBreakfastLookahead, whenImageReady } from '../assets/preload'
import { ActionChip } from '../components/ActionChip'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneBadge } from '../components/SceneBadge'
import {
  BREAKFAST_GIFT,
  BREAKFAST_HINTS,
  BREAKFAST_INTRO,
  BREAKFAST_REACTIONS,
  type DialogueLine,
} from './script'

type BreakfastSceneProps = {
  onContinue: () => void
}

type StationId = 'croissants' | 'tostadas' | 'zumos' | 'frutita' | 'cafe'

type Station = {
  id: StationId
  label: string
  x: number
  y: number
}

const FRAMES = BREAKFAST_FRAMES

const STATIONS: Station[] = [
  { id: 'tostadas', label: 'TOSTADAS', x: 5, y: 50.4 },
  { id: 'croissants', label: 'CROISSANTS', x: 24, y: 43.2 },
  { id: 'zumos', label: 'ZUMOS', x: 46, y: 35.6 },
  { id: 'cafe', label: 'CAFÉ', x: 62, y: 41.2 },
  { id: 'frutita', label: 'FRUTITA', x: 76.2, y: 34.4 },
]

const ORDER: StationId[] = ['croissants', 'tostadas', 'zumos', 'frutita', 'cafe']

export function BreakfastScene({ onContinue }: BreakfastSceneProps) {
  const [taken, setTaken] = useState<StationId[]>([])
  const [dialogue, setDialogue] = useState<DialogueLine>(BREAKFAST_INTRO)
  const [showGift, setShowGift] = useState(false)
  const [giftReady, setGiftReady] = useState(false)
  const [showCta, setShowCta] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [shownStep, setShownStep] = useState(0)
  const step = taken.length
  const nextId = ORDER[step]
  const targetStep = Math.min(step, FRAMES.length - 1)

  useEffect(() => {
    preloadBreakfastLookahead(step)
  }, [step])

  useEffect(() => {
    if (targetStep === shownStep) return
    let cancelled = false
    const reveal = () => {
      if (!cancelled) setShownStep(targetStep)
    }
    void whenImageReady(FRAMES[targetStep] ?? FRAMES[0]).then(reveal).catch(reveal)
    return () => {
      cancelled = true
    }
  }, [targetStep, shownStep])

  const pick = (id: StationId) => {
    if (taken.includes(id) || showGift || showCta) return
    if (id !== nextId) {
      retroSynth.play('block')
      setDialogue({
        speaker: 'JON',
        text: BREAKFAST_HINTS[nextId ?? 'cafe'],
      })
      return
    }
    retroSynth.play('pickup')
    const next = [...taken, id]
    setTaken(next)
    setDialogue(BREAKFAST_REACTIONS[id])
    if (next.length === ORDER.length) {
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
      <div className="scene-art-host">
        <div
          className="art-layer breakfast-frames"
          style={{ '--pos-x': '0.32' } as CSSProperties}
        >
          {FRAMES.map((src, index) => {
            const warming =
              index === shownStep ||
              index === targetStep ||
              index === Math.min(shownStep + 1, FRAMES.length - 1)
            if (!warming) return null
            return (
              <img
                key={src}
                src={src}
                alt={index === shownStep ? 'Desayuno buffet Lou Sarri' : ''}
                draggable={false}
                loading="eager"
                decoding="sync"
                className={index === shownStep ? 'is-active' : ''}
              />
            )
          })}
        </div>
        {!showGift && !showCta ? (
          <div className="art-overlay">
            {STATIONS.map((station) => {
              const collected = taken.includes(station.id)
              return (
                <ActionChip
                  key={station.id}
                  className="breakfast-chip"
                  label={station.label}
                  done={collected}
                  next={station.id === nextId}
                  disabled={collected}
                  style={{ left: `${station.x}%`, top: `${station.y}%` }}
                  onPress={() => pick(station.id)}
                />
              )
            })}
          </div>
        ) : null}
      </div>

      <SceneBadge label="DESAYUNO BUFFET · LOU SARRI" />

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
