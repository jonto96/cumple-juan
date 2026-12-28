import { Snowfall } from '../components/Snowfall'
import type { TransitionKind } from './types'

type TransitionOverlayProps = {
  kind: TransitionKind
  leaving?: boolean
}

export function TransitionOverlay({ kind, leaving = false }: TransitionOverlayProps) {
  if (kind === 'none') return null

  if (kind === 'cartridge') {
    return (
      <div className="transition" aria-live="polite">
        <div className="cartridge">
          <div className="cartridge-label">
            MISION
            <br />
            29
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'birthday-snow') {
    return (
      <div className={`transition dawn${leaving ? ' leaving' : ''}`} aria-live="polite">
        <Snowfall />
      </div>
    )
  }

  return (
    <div className="transition" aria-live="polite">
      <div className="flash" />
      <Snowfall dense />
    </div>
  )
}
