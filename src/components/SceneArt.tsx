import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'

type SceneArtProps = {
  src: string
  alt: string
  posX?: number
  rumble?: boolean
  children?: ReactNode
}

const READY_FALLBACK_MS = 350

export function SceneArt({ src, alt, posX = 0.5, rumble = false, children }: SceneArtProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null)
  const ready = loadedSrc === src || fallbackSrc === src

  useEffect(() => {
    const fallback = window.setTimeout(() => setFallbackSrc(src), READY_FALLBACK_MS)
    return () => window.clearTimeout(fallback)
  }, [src])

  return (
    <div className="scene-art-host">
      <div
        className={`art-layer${rumble ? ' rumble' : ''}`}
        style={{ '--pos-x': String(posX) } as CSSProperties}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          loading="eager"
          decoding="sync"
          onLoad={() => setLoadedSrc(src)}
        />
      </div>
      {ready && children ? <div className="art-overlay">{children}</div> : null}
    </div>
  )
}
