import type { ReactNode } from 'react'
import hotelDayArt from '../assets/hotel-dia.webp'
import { SceneBadge } from '../components/SceneBadge'
import { Snowfall } from '../components/Snowfall'

type FinaleChromeProps = {
  badge: string
  children: ReactNode
}

export function FinaleChrome({ badge, children }: FinaleChromeProps) {
  return (
    <section className="scene scene-finale allow-scroll">
      <div className="finale-bg" style={{ backgroundImage: `url(${hotelDayArt})` }} />
      <div className="finale-veil" />
      <div className="finale-garland" aria-hidden="true">
        <span className="finale-pine left" />
        <span className="finale-lights">
          {Array.from({ length: 11 }, (_, index) => (
            <i key={index} className={`finale-bulb bulb-${index % 3}`} />
          ))}
        </span>
        <span className="finale-pine right" />
      </div>
      <div className="finale-sparkles" aria-hidden="true" />
      <Snowfall soft ice />
      <SceneBadge label={badge} />
      <div className="finale-scroll">{children}</div>
    </section>
  )
}
