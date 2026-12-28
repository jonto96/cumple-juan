import { useState } from 'react'
import { retroSynth } from '../audio/synth'
import forfaitsArt from '../assets/venta-forfaits.webp'
import { ActionChip } from '../components/ActionChip'
import { DialogueBox } from '../components/DialogueBox'
import { GiftCard } from '../components/GiftCard'
import { PixelButton } from '../components/PixelButton'
import { SceneArt } from '../components/SceneArt'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'
import {
  FORFAIT_CODES,
  FORFAIT_ERROR_HINT,
  FORFAIT_ERROR_REVEAL,
  FORFAIT_GIFT,
  FORFAIT_HINT,
  FORFAIT_INTRO,
  FORFAIT_SUCCESS,
  type DialogueLine,
} from './script'

type ForfaitsSceneProps = {
  onContinue: () => void
}

type Step = 'intro' | 'ready' | 'keypad' | 'printing' | 'gift' | 'done'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'BORRAR', '0', 'OK'] as const
const REVEAL_AFTER_FAILS = 3

function isValidCode(value: string): boolean {
  return FORFAIT_CODES.includes(value as (typeof FORFAIT_CODES)[number])
}

export function ForfaitsScene({ onContinue }: ForfaitsSceneProps) {
  const [step, setStep] = useState<Step>('intro')
  const [dialogue, setDialogue] = useState<DialogueLine>(FORFAIT_INTRO)
  const [code, setCode] = useState('')
  const [lcd, setLcd] = useState('INTRODUCE PIN / NÚMERO')
  const [shake, setShake] = useState(false)
  const [giftReady, setGiftReady] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [fails, setFails] = useState(0)

  const openMachine = () => {
    setStep('keypad')
    setDialogue(FORFAIT_HINT)
    setLcd('INTRODUCE PIN / NÚMERO')
    setCode('')
  }

  const advanceIntro = () => {
    if (step === 'intro') {
      setStep('ready')
    }
  }

  const pressKey = (key: (typeof KEYS)[number]) => {
    if (step !== 'keypad') return
    retroSynth.play('key')
    if (key === 'BORRAR') {
      setCode((value) => value.slice(0, -1))
      return
    }
    if (key === 'OK') {
      if (isValidCode(code)) {
        retroSynth.play('spark')
        setLcd('¡CÓDIGO VÁLIDO! IMPRIMIENDO...')
        setDialogue(FORFAIT_SUCCESS)
        setStep('printing')
        window.setTimeout(() => {
          retroSynth.play('fanfare')
          setStep('gift')
          window.setTimeout(() => setGiftReady(true), 900)
        }, 1400)
        return
      }
      const nextFails = fails + 1
      setFails(nextFails)
      retroSynth.play('error')
      setShake(true)
      setLcd('CÓDIGO ERRÓNEO')
      setDialogue(nextFails >= REVEAL_AFTER_FAILS ? FORFAIT_ERROR_REVEAL : FORFAIT_ERROR_HINT)
      setCode('')
      window.setTimeout(() => setShake(false), 380)
      return
    }
    setCode((value) => (value.length >= 8 ? value : `${value}${key}`))
    setLcd('INTRODUCE PIN / NÚMERO')
  }

  const revealDone = () => {
    if (!giftReady) return
    setStep('done')
  }

  const showKeypad = step === 'keypad' || step === 'printing'
  const showGift = step === 'gift'
  const showCtaIntro = step === 'ready'
  const showCtaEnd = step === 'done'
  const showDialogue = !showGift && !showCtaEnd

  return (
    <section
      className="scene scene-art"
      onPointerDown={() => {
        if (showGift || showKeypad) return
        setScreenTap((value) => value + 1)
      }}
    >
      <SceneArt src={forfaitsArt} alt="Venta de forfaits Gourette" posX={0.38}>
        {step === 'intro' || step === 'ready' ? (
          <ActionChip
            label="INTRODUCIR CÓDIGO"
            next
            style={{ left: '28%', top: '46%' }}
            onPress={openMachine}
          />
        ) : null}
        {step === 'printing' ? <div className="forfait-print">FORFAIT · 3 DÍAS</div> : null}
      </SceneArt>
      <Snowfall soft />
      <SceneBadge label="VENTA DE FORFAITS · GOURETTE" />

      <div className="scene-ui">
        <div className="scene-ui-top" />
        {showKeypad ? (
          <div
            className={`forfait-panel${shake ? ' shake' : ''}`}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <div className="lcd-screen">
              <span>{lcd}</span>
              <strong>{code.padEnd(8, '·')}</strong>
            </div>
            <div className="keypad">
              {KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`keypad-key${key === 'OK' ? ' ok' : ''}${key === 'BORRAR' ? ' clear' : ''}`}
                  onPointerDown={(event) => {
                    event.stopPropagation()
                    pressKey(key)
                  }}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {showGift ? (
          <>
            <GiftCard
              badge={FORFAIT_GIFT.badge}
              title={FORFAIT_GIFT.title}
              detail={FORFAIT_GIFT.detail}
              onContinue={giftReady ? revealDone : undefined}
            />
            <div className="gift-spacer" />
          </>
        ) : showDialogue ? (
          <DialogueBox
            speaker={dialogue.speaker}
            text={dialogue.text}
            onAdvance={advanceIntro}
            locked={step !== 'intro'}
            screenTap={screenTap}
          />
        ) : (
          <div className="gift-spacer" />
        )}

        {showCtaIntro ? (
          <PixelButton tone="ruby" onClick={openMachine}>
            USAR MÁQUINA ▶
          </PixelButton>
        ) : null}
        {showCtaEnd ? (
          <PixelButton tone="ruby" onClick={onContinue}>
            ¡A POR EL EQUIPO! ▶
          </PixelButton>
        ) : null}
      </div>
    </section>
  )
}
