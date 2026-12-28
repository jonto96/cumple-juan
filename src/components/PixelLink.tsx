import { retroSynth } from '../audio/synth'

type PixelLinkProps = {
  href: string
  children: string
  tone?: 'sapphire' | 'ruby' | 'amber'
}

export function PixelLink({ href, children, tone = 'amber' }: PixelLinkProps) {
  const toneClass = tone === 'sapphire' ? '' : tone
  return (
    <a
      className={`pixel-btn ${toneClass}`.trim()}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onPointerDown={(event) => {
        event.stopPropagation()
        retroSynth.play('click')
      }}
    >
      {children}
    </a>
  )
}
