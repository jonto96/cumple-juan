import { PixelButton } from '../components/PixelButton'
import { Snowfall } from '../components/Snowfall'

type Chapter2SceneProps = {
  onReplay: () => void
}

export function Chapter2Scene({ onReplay }: Chapter2SceneProps) {
  return (
    <section className="scene scene-day">
      <Snowfall />
      <div className="scene-stage">
        <div className="chapter-card">
          <p className="chapter-kicker">CAPÍTULO 2</p>
          <h2 className="chapter-title">Rumbo a los Pirineos</h2>
          <p className="chapter-copy">Próximamente...</p>
        </div>
      </div>
      <PixelButton tone="amber" onClick={onReplay}>
        VOLVER A JUGAR ▶
      </PixelButton>
    </section>
  )
}
