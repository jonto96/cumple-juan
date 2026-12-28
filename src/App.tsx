import { useCallback, useEffect, useState } from 'react'
import { preloadFromScene } from './assets/preload'
import { retroSynth } from './audio/synth'
import { BackButton } from './components/BackButton'
import { MuteButton } from './components/MuteButton'
import { BreakfastScene } from './scenes/BreakfastScene'
import { CandlesScene } from './scenes/CandlesScene'
import { CarScene } from './scenes/CarScene'
import { DescentScene } from './scenes/DescentScene'
import { FinaleAlbumsScene } from './scenes/FinaleAlbumsScene'
import { FinaleLetterScene } from './scenes/FinaleLetterScene'
import { FinaleSummaryScene } from './scenes/FinaleSummaryScene'
import { ForfaitsScene } from './scenes/ForfaitsScene'
import { GouretteScene } from './scenes/GouretteScene'
import { HotelScene } from './scenes/HotelScene'
import { IntroScene } from './scenes/IntroScene'
import { RentalScene } from './scenes/RentalScene'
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
import { SCENE_IDS, type GameSnapshot, type SceneId, type TransitionKind } from './scenes/types'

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
  'birthday-snow': 3600,
  chapter: 900,
}

const DAWN_COVER_MS = 2500
const DAWN_REVEAL_MS = 1100

export default function App() {
  const [game, setGame] = useState<GameSnapshot>(createStartingGame)
  const [muted, setMuted] = useState(false)
  const [dawnLeaving, setDawnLeaving] = useState(false)

  const unlock = useCallback(() => {
    if (!retroSynth.isRunning()) {
      void retroSynth.unlock()
    }
  }, [])

  useEffect(() => {
    retroSynth.setMuted(muted)
  }, [muted])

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
    preloadFromScene(game.scene)
  }, [game.scene])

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
    setDawnLeaving(false)
    setGame((state) => beginTransition(state, kind))
    if (kind === 'birthday-snow') {
      window.setTimeout(() => {
        setGame((state) => advanceScene(state))
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setDawnLeaving(true)
            window.setTimeout(() => {
              setGame((state) => clearTransition(state))
              setDawnLeaving(false)
            }, DAWN_REVEAL_MS)
          })
        })
      }, DAWN_COVER_MS)
      return
    }
    window.setTimeout(() => {
      setGame((state) => finishTransition(state))
    }, TRANSITION_MS[kind])
  }

  const showBack = game.scene !== 'intro' && game.transition === 'none'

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
        {game.scene === 'forfaits' ? (
          <ForfaitsScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'rental' ? (
          <RentalScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'descent' ? (
          <DescentScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'finale-albums' ? (
          <FinaleAlbumsScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'finale-letter' ? (
          <FinaleLetterScene onContinue={() => startTransition('chapter')} />
        ) : null}
        {game.scene === 'finale-summary' ? (
          <FinaleSummaryScene
            onReplay={() => setGame(replayQuest())}
            onJump={(scene) => setGame(goToScene(scene))}
          />
        ) : null}
        <TransitionOverlay kind={game.transition} leaving={dawnLeaving} />
      </div>
    </div>
  )
}
