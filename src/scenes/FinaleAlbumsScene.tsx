import { useEffect, useRef, useState } from 'react'
import { preloadImage } from '../assets/preload'
import { retroSynth } from '../audio/synth'
import { PixelButton } from '../components/PixelButton'
import { TRAVEL_ALBUMS } from '../data/finalMemories'
import { FinaleChrome } from './FinaleChrome'

type FinaleAlbumsSceneProps = {
  onContinue: () => void
}

export function FinaleAlbumsScene({ onContinue }: FinaleAlbumsSceneProps) {
  const [albumIndex, setAlbumIndex] = useState(0)
  const [photoIndex, setPhotoIndex] = useState(0)
  const startX = useRef<number | null>(null)
  const album = TRAVEL_ALBUMS[albumIndex] ?? TRAVEL_ALBUMS[0]
  const photo = album?.photos[photoIndex] ?? album?.photos[0]

  const selectAlbum = (index: number) => {
    retroSynth.play('click')
    setAlbumIndex(index)
    setPhotoIndex(0)
  }

  const goPhoto = (delta: number) => {
    if (!album) return
    retroSynth.play('click')
    setPhotoIndex((value) => (value + delta + album.photos.length) % album.photos.length)
  }

  useEffect(() => {
    if (!album) return
    const next = album.photos[(photoIndex + 1) % album.photos.length]
    if (next) preloadImage(next.imageUrl)
  }, [album, photoIndex])

  if (!album || !photo) return null

  return (
    <FinaleChrome badge="ÁLBUMES · 10 VIAJES">
      <div className="album-pills" role="tablist" aria-label="Álbumes de viajes">
        {TRAVEL_ALBUMS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={index === albumIndex}
            className={`album-pill${index === albumIndex ? ' is-active' : ''}`}
            onClick={() => selectAlbum(index)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <article className="polaroid-card">
        <p className="memory-kicker">✦ {album.title.toUpperCase()} ✦</p>
        <h2 className="album-title">
          {album.date} · {album.location}
        </h2>
        <p className="album-meta">{album.summary}</p>
        <div
          className="polaroid-frame"
          onPointerDown={(event) => {
            startX.current = event.clientX
          }}
          onPointerUp={(event) => {
            if (startX.current == null) return
            const delta = event.clientX - startX.current
            startX.current = null
            if (delta > 36) goPhoto(-1)
            if (delta < -36) goPhoto(1)
          }}
        >
          <div className="polaroid-photo">
            <img src={photo.imageUrl} alt={photo.alt} draggable={false} />
          </div>
          <div className="polaroid-footer">
            <p className="memory-caption">{photo.caption}</p>
            <p className="memory-count">
              {photoIndex + 1}/{album.photos.length}
            </p>
          </div>
        </div>
        <div className="memory-nav">
          <button type="button" className="memory-btn" onClick={() => goPhoto(-1)}>
            ◀ ANT
          </button>
          <button type="button" className="memory-btn" onClick={() => goPhoto(1)}>
            SIG ▶
          </button>
        </div>
      </article>

      <PixelButton tone="ruby" onClick={onContinue}>
        LEER LA CARTA ▶
      </PixelButton>
    </FinaleChrome>
  )
}
