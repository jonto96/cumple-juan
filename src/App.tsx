import { useCallback, useEffect, useState } from 'react'
import { retroSynth } from './audio/synth'
import { MuteButton } from './components/MuteButton'
import { CandlesScene } from './scenes/CandlesScene'
import { Chapter2Scene } from './scenes/Chapter2Scene'
import { GouretteScene } from './scenes/GouretteScene'
import { IntroScene } from './scenes/IntroScene'
import {
  advanceScene,
  beginTransition,
  clearTransition,
  createInitialGame,
  finishTransition,
  replayAct1,
} from './scenes/sceneMachine'
import { TransitionOverlay } from './scenes/TransitionOverlay'
import type { GameSnapshot, TransitionKind } from './scenes/types'

const TRANSITION_MS: Record<Exclude<TransitionKind, 'none'>, number> = {
  cartridge: 1100,
  'birthday-snow': 3600,
  chapter: 900,
}

export default function App() {
  const [game, setGame] = useState<GameSnapshot>(createInitialGame)
  const [muted, setMuted] = useState(false)

  const unlock = useCallback(() => {
    void retroSynth.unlock()
  }, [])

  useEffect(() => {
    retroSynth.setMuted(muted)
  }, [muted])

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
    setGame((state) => beginTransition(state, kind))
    if (kind === 'birthday-snow') {
      window.setTimeout(() => {
        setGame((state) => advanceScene(state))
      }, 2500)
      window.setTimeout(() => {
        setGame((state) => clearTransition(state))
      }, TRANSITION_MS[kind])
      return
    }
    window.setTimeout(() => {
      setGame((state) => finishTransition(state))
    }, TRANSITION_MS[kind])
  }

  return (
    <div className="stage-wrap">
      <div className="phone" onPointerDown={unlock}>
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
        {game.scene === 'chapter2' ? <Chapter2Scene onReplay={() => setGame(replayAct1())} /> : null}
        <TransitionOverlay kind={game.transition} />
      </div>
    </div>
  )
}
