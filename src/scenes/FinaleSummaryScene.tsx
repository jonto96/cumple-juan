import { CarRadio } from '../components/CarRadio'
import { PixelButton } from '../components/PixelButton'
import { PixelLink } from '../components/PixelLink'
import { RadioPlayer } from '../audio/radioPlayer'
import {
  GOURETTE_URL,
  HOTEL_URL,
  TRIP_PLAN,
  TRIP_SUMMARY,
} from '../data/finalMemories'
import { MAPS_ROUTE_URL } from './script'
import { FinaleChrome } from './FinaleChrome'
import { SCENE_SHORTCUTS, type SceneId } from './types'

type FinaleSummarySceneProps = {
  muted: boolean
  radio: RadioPlayer | null
  onReplay: () => void
  onJump: (scene: SceneId) => void
}

const GIFT_MARKS = ['⌂', '♨', '▣', '⛷', '★'] as const

export function FinaleSummaryScene({
  muted,
  radio,
  onReplay,
  onJump,
}: FinaleSummarySceneProps) {
  return (
    <FinaleChrome badge="PLAN · REGALOS · ATAJOS">
      <article className="passport-card">
        <p className="memory-kicker">✦ {TRIP_PLAN.kicker} ✦</p>
        <h2 className="album-title">{TRIP_PLAN.title}</h2>
        <ul className="plan-lines">
          {TRIP_PLAN.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </article>

      <article className="passport-card">
        <p className="memory-kicker">✦ LOS 5 REGALOS ✦</p>
        <ul className="gift-list">
          {TRIP_SUMMARY.map((item, index) => (
            <li key={item}>
              <span className="gift-mark" aria-hidden="true">
                {GIFT_MARKS[index] ?? '❄'}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </article>

      {radio ? (
        <article className="passport-card finale-radio-card">
          <p className="memory-kicker">✦ RADIO DEL VIAJE ✦</p>
          <CarRadio muted={muted} player={radio} compact />
        </article>
      ) : null}

      <article className="passport-card">
        <p className="memory-kicker">✦ ENLACES DEL VIAJE ✦</p>
        <div className="finale-links">
          <PixelLink href={HOTEL_URL} tone="sapphire">
            HOTEL · LOU SARRI
          </PixelLink>
          <PixelLink href={MAPS_ROUTE_URL} tone="amber">
            RUTA EN MAPS
          </PixelLink>
          <PixelLink href={GOURETTE_URL} tone="ruby">
            WEB DE GOURETTE
          </PixelLink>
        </div>
      </article>

      <article className="passport-card">
        <p className="memory-kicker">✦ ACCESO DIRECTO ✦</p>
        <div className="shortcut-grid">
          {SCENE_SHORTCUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="shortcut-btn"
              onClick={() => onJump(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </article>

      <PixelButton tone="amber" onClick={onReplay}>
        VOLVER A JUGAR ↻
      </PixelButton>
    </FinaleChrome>
  )
}
