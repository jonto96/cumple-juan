import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import summitArt from '../assets/cumbre-pene-blanque.webp'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import { Snowfall } from '../components/Snowfall'
import { mountSkiRun } from '../pixel/skiRun'
import { DESCENT_GIFT, DESCENT_INTRO, DESCENT_JON, DESCENT_JUAN, type DialogueLine } from './script'

type DescentSceneProps = {
  onContinue: () => void
}

type Step = 'intro' | 'ready' | 'play' | 'juan' | 'jon' | 'gift' | 'done'

export function DescentScene({ onContinue }: DescentSceneProps) {
  const [step, setStep] = useState<Step>('intro')
  const [dialogue, setDialogue] = useState<DialogueLine>(DESCENT_INTRO)
  const [giftReady, setGiftReady] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (step !== 'play') return
    const canvas = canvasRef.current
    if (!canvas) return
    const handle = mountSkiRun(canvas, {
      onBump: () => retroSynth.play('bump'),
      onCrash: () => {
        retroSynth.play('crash')
        window.setTimeout(() => {
          setDialogue(DESCENT_JUAN)
          setStep('juan')
        }, 1500)
      },
    })
    return () => handle.stop()
    // Keep the crashed slope on screen through the gift; only the play step starts the loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step === 'play'])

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

      {showRun ? (
        <div className="ski-stage">
          <canvas ref={canvasRef} className="ski-canvas" aria-label="Descenso de esquí" />
          {step === 'play' ? <p className="ski-hint">Arrastra o pulsa izquierda / derecha</p> : null}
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
              VER SORPRESA FINAL ▶
            </PixelButton>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
