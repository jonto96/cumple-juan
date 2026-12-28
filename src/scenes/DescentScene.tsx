import { useEffect, useRef, useState } from 'react'
import { preloadDescentAlbum } from '../assets/preload'
import { retroSynth } from '../audio/synth'
import slopeArt from '../assets/pista-descenso.webp'
import summitArt from '../assets/cumbre-pene-blanque.webp'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import { mountSkiRun, type SkiCrashKind } from '../pixel/skiRun'
import { DESCENT_GIFT, DESCENT_INTRO, DESCENT_JON, DESCENT_JUAN, type DialogueLine } from './script'

type DescentSceneProps = {
  onContinue: () => void
}

type Step = 'intro' | 'ready' | 'play' | 'juan' | 'jon' | 'gift' | 'done'

const RETRY_COPY: Record<Exclude<SkiCrashKind, 'finale'>, string> = {
  pine: '¡Uy! Te has comido un pino — ¡otra vez!',
  rock: '¡Uy! Te has comido una roca — ¡otra vez!',
  snowman: '¡Uy! Te has comido un muñeco de nieve — ¡otra vez!',
}

export function DescentScene({ onContinue }: DescentSceneProps) {
  const [step, setStep] = useState<Step>('intro')
  const [dialogue, setDialogue] = useState<DialogueLine>(DESCENT_INTRO)
  const [giftReady, setGiftReady] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [runId, setRunId] = useState(0)
  const [retryHint, setRetryHint] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const retryTimerRef = useRef<number>(0)
  const retryingRef = useRef(false)

  useEffect(() => {
    preloadDescentAlbum()
  }, [])

  const restartRun = () => {
    window.clearTimeout(retryTimerRef.current)
    retryingRef.current = false
    setRetryHint(null)
    setRunId((value) => value + 1)
    setStep('play')
  }

  useEffect(() => {
    if (step !== 'play') return
    const canvas = canvasRef.current
    if (!canvas) return
    retryingRef.current = false
    const handle = mountSkiRun(canvas, {
      backgroundSrc: slopeArt,
      onCrash: (kind) => {
        retroSynth.play('crash')
        if (kind === 'finale') {
          window.setTimeout(() => {
            setDialogue(DESCENT_JUAN)
            setStep('juan')
          }, 1500)
          return
        }
        retryingRef.current = true
        setRetryHint(RETRY_COPY[kind])
        retryTimerRef.current = window.setTimeout(() => {
          restartRun()
        }, 1200)
      },
    })
    return () => {
      handle.stop()
    }
    // Restart only when a new run begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step === 'play', runId])

  useEffect(() => () => window.clearTimeout(retryTimerRef.current), [])

  const advanceIntro = () => {
    if (step === 'intro') setStep('ready')
  }

  const advanceTalk = () => {
    if (step === 'juan') {
      setDialogue(DESCENT_JON)
      setStep('jon')
      return
    }
    if (step === 'jon') {
      retroSynth.play('fanfare')
      setStep('gift')
      window.setTimeout(() => setGiftReady(true), 900)
    }
  }

  const revealDone = () => {
    if (!giftReady) return
    setStep('done')
  }

  const startRun = () => {
    setRunId((value) => value + 1)
    setStep('play')
  }

  const showIntro = step === 'intro' || step === 'ready'
  const showRun =
    step === 'play' || step === 'juan' || step === 'jon' || step === 'gift' || step === 'done'
  const showTalk = step === 'juan' || step === 'jon'
  const showGift = step === 'gift'

  return (
    <section
      className={`scene ${showIntro ? 'scene-art' : 'scene-ski'}`}
      onPointerDown={() => {
        if (retryingRef.current) {
          restartRun()
          return
        }
        if (showGift || step === 'play') return
        setScreenTap((value) => value + 1)
      }}
    >
      {showIntro ? (
        <>
          <SceneArt src={summitArt} alt="Cumbre Pène Blanque Gourette" posX={0.5} />
          <Snowfall soft />
        </>
      ) : null}
      <SceneBadge label="CUMBRE PÈNE BLANQUE · 2450 M" />

      {showRun ? (
        <div className="ski-stage">
          <canvas ref={canvasRef} className="ski-canvas" aria-label="Descenso de esquí" />
          {step === 'play' && !retryHint ? (
            <p className="ski-hint">Arrastra o pulsa izquierda / derecha</p>
          ) : null}
          {retryHint ? (
            <div className="ski-retry" role="status">
              <p>{retryHint}</p>
              <span>Toca para repetir la bajada</span>
            </div>
          ) : null}
        </div>
      ) : null}

      {showIntro ? (
        <div className="scene-ui">
          <div className="scene-ui-top" />
          <DialogueBox
            speaker={dialogue.speaker}
            text={dialogue.text}
            onAdvance={advanceIntro}
            locked={step !== 'intro'}
            screenTap={screenTap}
          />
          {step === 'ready' ? (
            <PixelButton tone="ruby" onClick={startRun}>
              ¡BAJAR POR LA PISTA! ▶
            </PixelButton>
          ) : null}
        </div>
      ) : null}

      {showTalk ? (
        <div className="scene-ui ski-ui">
          <div className="scene-ui-top" />
          <DialogueBox
            speaker={dialogue.speaker}
            text={dialogue.text}
            onAdvance={advanceTalk}
            locked={false}
            screenTap={screenTap}
          />
        </div>
      ) : null}

      {showGift || step === 'done' ? (
        <div className="scene-ui ski-ui">
          <div className="scene-ui-top" />
          {showGift ? (
            <>
              <GiftCard
                badge={DESCENT_GIFT.badge}
                title={DESCENT_GIFT.title}
                detail={DESCENT_GIFT.detail}
                onContinue={giftReady ? revealDone : undefined}
              />
              <div className="gift-spacer" />
            </>
          ) : (
            <DialogueBox
              speaker={DESCENT_JON.speaker}
              text={DESCENT_JON.text}
              onAdvance={() => undefined}
              locked
              screenTap={screenTap}
            />
          )}
          {step === 'done' ? (
            <PixelButton tone="ruby" onClick={onContinue}>
              VER ÁLBUMES ▶
            </PixelButton>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
