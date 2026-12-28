import type { CSSProperties, ReactNode } from 'react'

type SceneArtProps = {
  src: string
  alt: string
  posX?: number
  rumble?: boolean
  children?: ReactNode
}

export function SceneArt({ src, alt, posX = 0.5, rumble = false, children }: SceneArtProps) {
  return (
    <div className="scene-art-host">
      <div
        className={`art-layer${rumble ? ' rumble' : ''}`}
        style={{ '--pos-x': String(posX) } as CSSProperties}
      >
        <img src={src} alt={alt} draggable={false} loading="eager" decoding="sync" />
      </div>
      {children ? <div className="art-overlay">{children}</div> : null}
    </div>
  )
}
