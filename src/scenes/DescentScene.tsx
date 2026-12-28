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
import { DESCENT_GOAL_METERS, mountSkiRun, type SkiCrashKind } from '../pixel/skiRun'
import { DESCENT_GIFT, DESCENT_INTRO, DESCENT_JON, DESCENT_JUAN, type DialogueLine } from './script'

type DescentSceneProps = {
  onContinue: () => void
}

type Step = 'intro' | 'ready' | 'play' | 'score' | 'juan' | 'jon' | 'gift' | 'done'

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
  const [meters, setMeters] = useState(0)
  const [finalScore, setFinalScore] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const retryingRef = useRef(false)

  useEffect(() => {
    preloadDescentAlbum()
  }, [])

  const restartRun = () => {
    retryingRef.current = false
    setRetryHint(null)
    setMeters(0)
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
      goalMeters: DESCENT_GOAL_METERS,
      onMeters: (value) => setMeters(value),
      onGoal: () => {
        retroSynth.play('fanfare')
      },
      onCrash: (kind, crashMeters) => {
        retroSynth.play('crash')
        if (kind === 'finale') {
          setFinalScore(crashMeters)
          setStep('score')
          window.setTimeout(() => {
            setDialogue(DESCENT_JUAN)
            setStep('juan')
          }, 2200)
          return
        }
        retryingRef.current = true
        setRetryHint(RETRY_COPY[kind])
      },
    })
    return () => {
      handle.stop()
    }
    // Restart only when a new run begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step === 'play', runId])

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
    setMeters(0)
    setRunId((value) => value + 1)
    setStep('play')
  }

  const showIntro = step === 'intro' || step === 'ready'
  const showRun =
    step === 'play' ||
    step === 'score' ||
    step === 'juan' ||
    step === 'jon' ||
    step === 'gift' ||
    step === 'done'
  const showTalk = step === 'juan' || step === 'jon'
  const showGift = step === 'gift'
  const pastGoal = meters >= DESCENT_GOAL_METERS

  return (
    <section
      className={`scene ${showIntro ? 'scene-art' : 'scene-ski'}`}
      onPointerDown={() => {
        if (retryingRef.current) {
          restartRun()
          return
        }
        if (showGift || step === 'play' || step === 'score') return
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
          {step === 'play' ? (
            <p className="ski-meters" aria-live="polite">
              {pastGoal ? `${meters} m · ★ META` : `${meters} m / ${DESCENT_GOAL_METERS} m`}
            </p>
          ) : null}
          {step === 'score' ? (
            <div className="ski-score" role="status">
              <p>¡META SUPERADA!</p>
              <strong>{finalScore} m</strong>
            </div>
          ) : null}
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
            <div className="gift-spacer" />
          )}
          {step === 'done' ? (
            <PixelButton tone="ruby" onClick={onContinue}>
              VOLVER AL HOTEL ▶
            </PixelButton>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
