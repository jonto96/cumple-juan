import { useEffect, useRef, useState } from 'react'
import mapImage from '../assets/gourette-map.webp'

const STAR = { left: '36.96%', top: '82.89%' }
const PIN = { left: '46.54%', top: '82.32%' }

export function GouretteMap() {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="map-block">
      <button
        type="button"
        className="map-wrap"
        aria-label="Ampliar mapa de pistas de Gourette"
        onPointerDown={(event) => {
          event.stopPropagation()
          setExpanded(true)
        }}
      >
        <MapArt />
      </button>
      <p className="map-hint">TOCA EL MAPA PARA AMPLIAR</p>
      {expanded ? (
        <div
          className="map-lightbox"
          role="dialog"
          aria-label="Mapa ampliado de Gourette"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <div
            className="map-lightbox-frame allow-scroll"
            onPointerDown={(event) => event.stopPropagation()}
          >
            <MapArt zoomed />
          </div>
          <button
            type="button"
            className="map-close"
            onPointerDown={(event) => {
              event.stopPropagation()
              setExpanded(false)
            }}
          >
            CERRAR MAPA
          </button>
        </div>
      ) : null}
    </div>
  )
}

function MapArt({ zoomed = false }: { zoomed?: boolean }) {
  return (
    <div className={`map-art${zoomed ? ' zoomed' : ''}`}>
      <img src={mapImage} alt="Mapa pixel-art de las pistas de Gourette" />
      <MapSnow />
      <span className="map-glow star" style={STAR} />
      <span className="map-glow pin" style={PIN} />
    </div>
  )
}

function MapSnow() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const flakes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 37) % 200,
      y: (i * 53) % 140,
      speed: 0.35 + (i % 4) * 0.18,
      size: i % 5 === 0 ? 2 : 1,
    }))

    let raf = 0
    const draw = () => {
      const parent = canvas.parentElement
      const width = parent?.clientWidth ?? 320
      const height = parent?.clientHeight ?? 220
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#ffffff'
      flakes.forEach((flake) => {
        flake.y += flake.speed
        flake.x += Math.sin(flake.y / 16) * 0.25
        if (flake.y > height) {
          flake.y = -2
          flake.x = (flake.x + 28) % width
        }
        ctx.fillRect(Math.floor(flake.x), Math.floor(flake.y), flake.size, flake.size)
      })
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={ref} className="map-snow" aria-hidden="true" />
}
