import { PixelButton } from '../components/PixelButton'
import { FINAL_DEDICATION } from '../data/finalMemories'
import { FinaleChrome } from './FinaleChrome'

type FinaleLetterSceneProps = {
  onContinue: () => void
}

export function FinaleLetterScene({ onContinue }: FinaleLetterSceneProps) {
  return (
    <FinaleChrome badge="LA CARTA · FELICES 29">
      <article className="finale-letter">
        <div className="letter-seal" aria-hidden="true">
          <span>29</span>
          <small>GOURETTE</small>
        </div>
        <p className="finale-kicker">{FINAL_DEDICATION.kicker}</p>
        <h2 className="finale-title">{FINAL_DEDICATION.title}</h2>
        {FINAL_DEDICATION.paragraphs.map((paragraph) => (
          <p key={paragraph} className="finale-copy">
            {paragraph}
          </p>
        ))}
        <p className="finale-sign">{FINAL_DEDICATION.signoff}</p>
      </article>

      <PixelButton tone="ruby" onClick={onContinue}>
        RESUMEN DEL PLAN Y REGALOS ▶
      </PixelButton>
    </FinaleChrome>
  )
}
