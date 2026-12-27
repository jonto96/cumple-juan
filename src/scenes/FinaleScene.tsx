import { useRef, useState } from 'react'
import { retroSynth } from '../audio/synth'
import { PixelButton } from '../components/PixelButton'
import { Snowfall } from '../components/Snowfall'
import { FINAL_DEDICATION, FINAL_MEMORIES, TRIP_SUMMARY } from '../data/finalMemories'

type FinaleSceneProps = {
  onReplay: () => void
}

export function FinaleScene({ onReplay }: FinaleSceneProps) {
  const [index, setIndex] = useState(0)
  const startX = useRef<number | null>(null)
  const memory = FINAL_MEMORIES[index] ?? FINAL_MEMORIES[0]

  const go = (delta: number) => {
    retroSynth.play('click')
    setIndex((value) => (value + delta + FINAL_MEMORIES.length) % FINAL_MEMORIES.length)
  }

  if (!memory) return null

  return (
    <section className="scene scene-finale allow-scroll">
      <Snowfall soft />
      <div className="finale-glow" />
      <div className="finale-scroll">
        <article className="finale-letter">
          <p className="finale-kicker">{FINAL_DEDICATION.kicker}</p>
          <h2 className="finale-title">{FINAL_DEDICATION.title}</h2>
          {FINAL_DEDICATION.paragraphs.map((paragraph) => (
            <p key={paragraph} className="finale-copy">
              {paragraph}
            </p>
          ))}
          <p className="finale-sign">{FINAL_DEDICATION.signoff}</p>
        </article>

        <div className="memory-album">
          <p className="memory-kicker">ÁLBUM DE RECUERDOS</p>
          <div
            className="memory-frame"
            onPointerDown={(event) => {
              startX.current = event.clientX
            }}
            onPointerUp={(event) => {
              if (startX.current == null) return
              const delta = event.clientX - startX.current
              startX.current = null
              if (delta > 36) go(-1)
              if (delta < -36) go(1)
            }}
          >
            <img src={memory.imageUrl} alt={memory.alt} draggable={false} />
          </div>
          <p className="memory-count">
            {index + 1}/{FINAL_MEMORIES.length}
          </p>
          <p className="memory-date">{memory.date}</p>
          <p className="memory-caption">{memory.caption}</p>
          <div className="memory-nav">
            <button type="button" className="memory-btn" onClick={() => go(-1)}>
              ◀ ANT
            </button>
            <button type="button" className="memory-btn" onClick={() => go(1)}>
              SIG ▶
            </button>
          </div>
        </div>

        <div className="trip-summary">
          <p className="memory-kicker">LOS 5 REGALOS</p>
          <ul>
            {TRIP_SUMMARY.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <PixelButton tone="amber" onClick={onReplay}>
          VOLVER A JUGAR ↻
        </PixelButton>
      </div>
    </section>
  )
}
