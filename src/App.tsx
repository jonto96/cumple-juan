import { useCallback, useEffect, useRef, useState } from 'react'
import { preloadImage } from './assets/preload'
import caminoArt from './assets/camino-gourette.webp'
import chairliftArt from './assets/telesilla-subida.webp'
import breakfast0 from './assets/desayuno-0.webp'
import estacionArt from './assets/estacion-panoramica.webp'
import forfaitsArt from './assets/venta-forfaits.webp'
import gouretteMap from './assets/gourette-map.webp'
import hotelDayArt from './assets/hotel-dia.webp'
import hotelNightArt from './assets/hotel-noche.webp'
import rentalArt from './assets/alquiler-esqui.webp'
import summitArt from './assets/cumbre-pene-blanque.webp'
import { RadioPlayer } from './audio/radioPlayer'
import { retroSynth } from './audio/synth'
import { BackButton } from './components/BackButton'
import { MuteButton } from './components/MuteButton'
import { BreakfastScene } from './scenes/BreakfastScene'
import { CandlesScene } from './scenes/CandlesScene'
import { CarScene } from './scenes/CarScene'
import { ChairliftScene } from './scenes/ChairliftScene'
import { DescentScene } from './scenes/DescentScene'
import { FinaleAlbumsScene } from './scenes/FinaleAlbumsScene'
import { FinaleLetterScene } from './scenes/FinaleLetterScene'
import { FinaleSummaryScene } from './scenes/FinaleSummaryScene'
import { ForfaitsScene } from './scenes/ForfaitsScene'
import { GouretteScene } from './scenes/GouretteScene'
import { HotelClosingScene } from './scenes/HotelClosingScene'
import { HotelScene } from './scenes/HotelScene'
import { IntroScene } from './scenes/IntroScene'
import { RentalScene } from './scenes/RentalScene'
import { SlopesForfaitsScene } from './scenes/SlopesForfaitsScene'
import { SlopesRentalScene } from './scenes/SlopesRentalScene'
import {
  advanceScene,
  beginTransition,
  clearTransition,
  createInitialGame,
  finishTransition,
  goPreviousScene,
  goToScene,
  replayQuest,
} from './scenes/sceneMachine'
import { TransitionOverlay } from './scenes/TransitionOverlay'
import { SCENE_FLOW, SCENE_IDS, type GameSnapshot, type SceneId, type TransitionKind } from './scenes/types'

function createStartingGame(): GameSnapshot {
  if (import.meta.env.DEV) {
    const scene = new URLSearchParams(window.location.search).get('scene')
    if (scene && (SCENE_IDS as readonly string[]).includes(scene)) {
      return { scene: scene as SceneId, transition: 'none' }
    }
  }
  return createInitialGame()
}

const TRANSITION_MS: Record<Exclude<TransitionKind, 'none'>, number> = {
  cartridge: 1100,
  'birthday-snow': 2800,
  chapter: 900,
}

const FINALE_RADIO_SCENES: SceneId[] = ['finale-albums', 'finale-letter', 'finale-summary']

const NIGHT_THEME_SCENES: SceneId[] = ['intro', 'candles', 'car', 'hotel', 'hotel-closing']

function setThemeColor(hex: string) {
  const metas = document.querySelectorAll('meta[name="theme-color"]')
  metas.forEach((meta) => {
    meta.setAttribute('content', hex)
  })
  document.body.classList.toggle('theme-night', hex === '#0f172a')
  document.body.classList.toggle('theme-day', hex !== '#0f172a')
}

const LOOKAHEAD_SRC: Partial<Record<SceneId, string | string[]>> = {
  intro: undefined,
  candles: gouretteMap,
  gourette: caminoArt,
  car: hotelNightArt,
  hotel: breakfast0,
  breakfast: estacionArt,
  'slopes-forfaits': forfaitsArt,
  forfaits: estacionArt,
  'slopes-rental': rentalArt,
  rental: chairliftArt,
  chairlift: summitArt,
  descent: `${import.meta.env.BASE_URL}photos/0-nieve/01.webp`,
  'hotel-closing': hotelDayArt,
}

function preloadLookahead(scene: SceneId) {
  const next = SCENE_FLOW[scene]
  if (!next) return
  if (scene === 'descent') {
    void preloadImage(`${import.meta.env.BASE_URL}photos/0-nieve/01.webp`)
    return
  }
  const src = LOOKAHEAD_SRC[scene]
  if (!src) return
  const list = Array.isArray(src) ? src : [src]
  list.forEach((item) => {
    void preloadImage(item)
  })
}

export default function App() {
  const [game, setGame] = useState<GameSnapshot>(createStartingGame)
  const [muted, setMuted] = useState(false)
  const [fromSummary, setFromSummary] = useState(false)
  const finaleRadioRef = useRef<RadioPlayer | null>(null)

  const unlock = useCallback(() => {
    if (!retroSynth.isRunning()) {
      void retroSynth.unlock()
    }
  }, [])

  useEffect(() => {
    retroSynth.setMuted(muted)
    finaleRadioRef.current?.setMuted(muted)
  }, [muted])

  useEffect(() => {
    preloadLookahead(game.scene)
  }, [game.scene])

  useEffect(() => {
    const night = NIGHT_THEME_SCENES.includes(game.scene)
    setThemeColor(night ? '#0f172a' : '#dceeff')
  }, [game.scene])

  useEffect(() => {
    const inFinale = FINALE_RADIO_SCENES.includes(game.scene)
    if (!inFinale) {
      finaleRadioRef.current?.stop()
      finaleRadioRef.current = null
      return
    }
    if (!finaleRadioRef.current) {
      const player = new RadioPlayer({ sequential: true })
      player.setMuted(muted)
      finaleRadioRef.current = player
      void player.play()
      return
    }
    finaleRadioRef.current.setMuted(muted)
  }, [game.scene, muted])

  useEffect(() => {
    return () => {
      finaleRadioRef.current?.stop()
      finaleRadioRef.current = null
    }
  }, [])

  useEffect(() => {
    const unlockIfNeeded = () => {
      if (!retroSynth.isRunning()) {
        void retroSynth.unlock()
      }
    }
    const resumeWhenVisible = () => {
      if (document.visibilityState === 'hidden') return
      retroSynth.restoreAfterBackground()
    }

    window.addEventListener('touchstart', unlockIfNeeded, { capture: true, passive: true })
    window.addEventListener('pointerdown', unlockIfNeeded, { capture: true })
    window.addEventListener('click', unlockIfNeeded, { capture: true })
    document.addEventListener('visibilitychange', resumeWhenVisible)
    window.addEventListener('pageshow', resumeWhenVisible)

    return () => {
      window.removeEventListener('touchstart', unlockIfNeeded, { capture: true })
      window.removeEventListener('pointerdown', unlockIfNeeded, { capture: true })
      window.removeEventListener('click', unlockIfNeeded, { capture: true })
      document.removeEventListener('visibilitychange', resumeWhenVisible)
      window.removeEventListener('pageshow', resumeWhenVisible)
    }
  }, [])

  useEffect(() => {
    const prevent = (event: TouchEvent) => {
      if (event.touches.length > 1) event.preventDefault()
    }
    document.addEventListener('gesturestart', prevent as EventListener)
    const preventScroll = (event: TouchEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('.allow-scroll')) return
      event.preventDefault()
    }
    document.addEventListener('touchmove', preventScroll, { passive: false })
    return () => {
      document.removeEventListener('gesturestart', prevent as EventListener)
      document.removeEventListener('touchmove', preventScroll)
    }
  }, [])

  const startTransition = (kind: Exclude<TransitionKind, 'none'>) => {
    setFromSummary(false)
    setGame((state) => beginTransition(state, kind))
    if (kind === 'birthday-snow') {
      void preloadImage(gouretteMap)
      // Veil reaches opacity 1 (~22% of 2.8s ≈ 616ms) before swapping scenes.
      window.setTimeout(() => {
        setGame((state) => advanceScene(state))
      }, 900)
      window.setTimeout(() => {
        setGame((state) => clearTransition(state))
      }, TRANSITION_MS[kind])
      return
    }
    window.setTimeout(() => {
      setGame((state) => finishTransition(state))
    }, TRANSITION_MS[kind])
  }

  const showBack = game.scene !== 'intro' && game.transition === 'none'
  const showSummaryJump =
    fromSummary && game.scene !== 'finale-summary' && game.transition === 'none'

  return (
    <div className="stage-wrap">
      <div className="phone" onPointerDown={unlock}>
        {showBack ? (
          <BackButton
            onBack={() => {
              unlock()
              retroSynth.play('click')
              setGame((state) => goPreviousScene(state))
            }}
          />
        ) : null}
        <MuteButton
          muted={muted}
          onToggle={() => {
            unlock()
            setMuted((value) => !value)
          }}
        />
        {showSummaryJump ? (
          <button
            type="button"
            className="summary-jump-btn"
            onPointerDown={(event) => {
              event.stopPropagation()
              unlock()
              retroSynth.play('click')
              setFromSummary(false)
              setGame(goToScene('finale-summary'))
            }}
          >
            ↩ RESUMEN
          </button>
        ) : null}
        {game.scene === 'intro' ? <IntroScene onStart={() => startTransition('cartridge')} /> : null}
        {game.scene === 'candles' ? (
          <CandlesScene onCleared={() => startTransition('birthday-snow')} />
        ) : null}
        {game.scene === 'gourette' ? (
          <GouretteScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'car' ? (
          <CarScene muted={muted} onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'hotel' ? (
          <HotelScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'breakfast' ? (
          <BreakfastScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'slopes-forfaits' ? (
          <SlopesForfaitsScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'forfaits' ? (
          <ForfaitsScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'slopes-rental' ? (
          <SlopesRentalScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'rental' ? (
          <RentalScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'chairlift' ? (
          <ChairliftScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'descent' ? (
          <DescentScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'hotel-closing' ? (
          <HotelClosingScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'finale-albums' ? (
          <FinaleAlbumsScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'finale-letter' ? (
          <FinaleLetterScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'finale-summary' ? (
          <FinaleSummaryScene
            onReplay={() => {
              setFromSummary(false)
              setGame(replayQuest())
            }}
            onJump={(scene) => {
              setFromSummary(true)
              setGame(goToScene(scene))
            }}
          />
        ) : null}
        <TransitionOverlay kind={game.transition} />
      </div>
    </div>
  )
}
