import type { CSSProperties, ReactNode } from 'react'

type SceneArtProps = {
  src: string
  alt: string
  posX?: number
  rumble?: boolean
  fit?: 'cover' | 'contain'
  children?: ReactNode
}

export function SceneArt({
  src,
  alt,
  posX = 0.5,
  rumble = false,
  fit = 'cover',
  children,
}: SceneArtProps) {
  return (
    <div className="scene-art-host">
      <div
        className={`art-layer${rumble ? ' rumble' : ''}${fit === 'contain' ? ' contain' : ''}`}
        style={{ '--pos-x': String(posX) } as CSSProperties}
      >
        <img src={src} alt={alt} draggable={false} />
        {children}
      </div>
    </div>
  )
}
