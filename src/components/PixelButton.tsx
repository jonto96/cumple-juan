import { retroSynth } from '../audio/synth'

type PixelButtonProps = {
  children: string
  onClick: () => void
  tone?: 'sapphire' | 'ruby' | 'amber'
}

export function PixelButton({ children, onClick, tone = 'sapphire' }: PixelButtonProps) {
  const toneClass = tone === 'sapphire' ? '' : tone
  return (
    <button
      type="button"
      className={`pixel-btn ${toneClass}`.trim()}
      onPointerDown={(event) => {
        event.stopPropagation()
        retroSynth.play('click')
        onClick()
      }}
    >
      {children}
    </button>
  )
}
