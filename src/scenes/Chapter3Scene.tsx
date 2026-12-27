import { PixelButton } from '../components/PixelButton'
import { Snowfall } from '../components/Snowfall'

type Chapter3SceneProps = {
  onReplay: () => void
}

export function Chapter3Scene({ onReplay }: Chapter3SceneProps) {
  return (
    <section className="scene scene-day">
      <Snowfall />
      <div className="scene-stage">
        <div className="chapter-card">
          <p className="chapter-kicker">CAPÍTULO 3</p>
          <h2 className="chapter-title">Alquiler de equipo, descenso y sorpresa final</h2>
          <p className="chapter-copy">Próximamente...</p>
        </div>
      </div>
      <PixelButton tone="amber" onClick={onReplay}>
        VOLVER AL INICIO ▶
      </PixelButton>
    </section>
  )
}
