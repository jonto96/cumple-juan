import { Snowfall } from '../components/Snowfall'
import type { TransitionKind } from './types'

type TransitionOverlayProps = {
  kind: TransitionKind
}

export function TransitionOverlay({ kind }: TransitionOverlayProps) {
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

  return (
    <div className="transition" aria-live="polite">
      <div className="flash" />
      <Snowfall dense />
    </div>
  )
}
