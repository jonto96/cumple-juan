import { useEffect, useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import { CakeView } from '../components/CakeView'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { DialogueBox } from '../components/DialogueBox'
import { Starfield } from '../components/Starfield'
import { CANDLE_COUNT, type CandleVisual } from '../pixel/cake'
import {
  CANDLE_JUAN_REACTION,
  CANDLE_LINES,
  CANDLE_TAUNTS,
  CANDLE_WIN_LINE,
  type DialogueLine,
} from './script'

type CandlesSceneProps = {
  onCleared: () => void
}

function freshCandles(): CandleVisual[] {
  return Array.from({ length: CANDLE_COUNT }, () => ({ lit: true, smoke: 0, spark: 0 }))
}

export function CandlesScene({ onCleared }: CandlesSceneProps) {
  const [line, setLine] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [won, setWon] = useState(false)
  const [screenTap, setScreenTap] = useState(0)
  const [dialogue, setDialogue] = useState<DialogueLine>(CANDLE_LINES[0])
  const [candles, setCandles] = useState<CandleVisual[]>(freshCandles)
  const candlesRef = useRef(candles)
  const trickRef = useRef(false)
  const relightsRef = useRef(0)
  const tauntRef = useRef(0)
  const juanReactedRef = useRef(false)
  const juanHoldUntilRef = useRef(0)
  const wonRef = useRef(false)
  const lastBlowRef = useRef<number[]>(Array(CANDLE_COUNT).fill(0))

  useEffect(() => {
    candlesRef.current = candles
  }, [candles])

  const advanceTalk = () => {
    if (playing || won) return
    if (line < CANDLE_LINES.length - 1) {
      const next = line + 1
      setLine(next)
      setDialogue(CANDLE_LINES[next])
      return
    }
    setPlaying(true)
  }

  const blow = (index: number) => {
    if (!playing || wonRef.current) return
    const current = candlesRef.current
    if (!current[index]?.lit) return

    retroSynth.play('blow')
    lastBlowRef.current[index] = Date.now()
    setCandles((prev) => {
      const next = prev.map((candle, i) =>
        i === index ? { ...candle, lit: false, smoke: 18, spark: 0 } : candle,
      )
      candlesRef.current = next
      if (next.every((candle) => !candle.lit)) {
        wonRef.current = true
        trickRef.current = false
        setWon(true)
        retroSynth.play('fanfare')
      } else if (next.filter((candle) => candle.lit).length <= 3) {
        if (!trickRef.current) {
          trickRef.current = true
          setDialogue(CANDLE_TAUNTS[0])
        }
      }
      return next
    })
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      setCandles((prev) =>
        prev.map((candle) => ({
          ...candle,
          smoke: Math.max(0, candle.smoke - 1),
          spark: Math.max(0, candle.spark - 1),
        })),
      )
    }, 70)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!playing || won) return
    let timer = 0
    const tick = () => {
      if (!trickRef.current || wonRef.current) {
        timer = window.setTimeout(tick, 400)
        return
      }
      const now = Date.now()
      const extinguished = candlesRef.current
        .map((candle, index) => ({ candle, index }))
        .filter(({ candle, index }) => !candle.lit && now - lastBlowRef.current[index] > 320)
      if (extinguished.length > 0) {
        const count = Math.min(extinguished.length, relightsRef.current >= 4 ? 3 : relightsRef.current >= 2 ? 2 : 1)
        const picks = [...extinguished].sort(() => Math.random() - 0.5).slice(0, count)
        const pickSet = new Set(picks.map((item) => item.index))
        retroSynth.play('spark')
        relightsRef.current += picks.length
        setCandles((prev) =>
          prev.map((candle, index) =>
            pickSet.has(index) ? { ...candle, lit: true, spark: 10, smoke: 0 } : candle,
          ),
        )
        if (!juanReactedRef.current) {
          juanReactedRef.current = true
          juanHoldUntilRef.current = Date.now() + 2800
          setDialogue(CANDLE_JUAN_REACTION)
        } else if (Date.now() >= juanHoldUntilRef.current) {
          const taunt = CANDLE_TAUNTS[tauntRef.current % CANDLE_TAUNTS.length]
          tauntRef.current += 1
          setDialogue(taunt)
        }
      }
      const wait = relightsRef.current >= 8 ? 900 : relightsRef.current >= 4 ? 650 : 480
      timer = window.setTimeout(tick, wait)
    }
    timer = window.setTimeout(tick, 520)
    return () => window.clearTimeout(timer)
  }, [playing, won])

  useEffect(() => {
    if (!won) return
    const id = window.setTimeout(() => onCleared(), 2600)
    return () => window.clearTimeout(id)
  }, [won, onCleared])

  const current = won ? CANDLE_WIN_LINE : dialogue

  return (
    <section className="scene scene-night" onPointerDown={() => setScreenTap((value) => value + 1)}>
      <Starfield />
      {won ? <ConfettiBurst /> : null}
      {won ? <div className="celebrate-banner">¡FELIZ CUMPLEAÑOS, JUAN!</div> : null}
      <div className="scene-stage">
        <CakeView candles={candles} interactive={playing && !won} onBlow={blow} />
      </div>
      <DialogueBox
        speaker={current.speaker}
        text={current.text}
        onAdvance={advanceTalk}
        locked={playing || won}
        screenTap={screenTap}
      />
    </section>
  )
}
