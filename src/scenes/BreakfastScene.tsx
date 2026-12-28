import { useEffect, useState, type CSSProperties } from 'react'
import { retroSynth } from '../audio/synth'
import breakfast0 from '../assets/desayuno-0.webp'
import breakfast1 from '../assets/desayuno-1.webp'
import breakfast2 from '../assets/desayuno-2.webp'
import breakfast3 from '../assets/desayuno-3.webp'
import breakfast4 from '../assets/desayuno-4.webp'
import breakfast5 from '../assets/desayuno-5.webp'
import { ActionChip } from '../components/ActionChip'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneBadge } from '../components/SceneBadge'
import {
  BREAKFAST_GIFT,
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

const FRAMES = [breakfast0, breakfast1, breakfast2, breakfast3, breakfast4, breakfast5]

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
  const [readyFrame, setReadyFrame] = useState(0)
  const step = taken.length
  const nextId = ORDER[step]
  const targetFrame = Math.min(step, FRAMES.length - 1)

  useEffect(() => {
    FRAMES.forEach((src) => {
      const image = new Image()
      image.decoding = 'sync'
      image.src = src
      void image.decode().catch(() => undefined)
    })
  }, [])

  useEffect(() => {
    if (targetFrame === readyFrame) return
    const image = new Image()
    image.src = FRAMES[targetFrame]
    const mark = () => setReadyFrame(targetFrame)
    if (image.complete && image.naturalWidth > 0) {
      mark()
      return
    }
    image.addEventListener('load', mark, { once: true })
    const fallback = window.setTimeout(mark, 350)
    return () => {
      image.removeEventListener('load', mark)
      window.clearTimeout(fallback)
    }
  }, [targetFrame, readyFrame])

  const pick = (id: StationId) => {
    if (taken.includes(id) || showGift || showCta) return
    if (id !== nextId) {
      retroSynth.play('error')
      retroSynth.play('block')
      setTaken([])
      setReadyFrame(0)
      setDialogue({
        speaker: 'JON',
        text: '¡Orden incorrecto! Memoriza: croissants, tostadas, zumos, frutita y café. Empieza de nuevo.',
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

  const visibleFrame = readyFrame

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
          {FRAMES.map((src, index) => (
            <img
              key={src}
              src={src}
              alt={index === visibleFrame ? 'Desayuno buffet Lou Sarri' : ''}
              draggable={false}
              loading="eager"
              decoding="sync"
              className={index === visibleFrame ? 'is-active' : ''}
            />
          ))}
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
                  next={false}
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

      <div className="scene-ui breakfast-ui">
        {showGift ? (
          <GiftCard
            badge={BREAKFAST_GIFT.badge}
            title={BREAKFAST_GIFT.title}
            detail={BREAKFAST_GIFT.detail}
            onContinue={giftReady ? revealCta : undefined}
          />
        ) : showCta ? null : (
          <DialogueBox
            speaker={dialogue.speaker}
            text={dialogue.text}
            onAdvance={() => undefined}
            locked
            screenTap={screenTap}
          />
        )}
        <div className="scene-ui-top" />
        {showCta ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            SALIR A PISTAS ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
