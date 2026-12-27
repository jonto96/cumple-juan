import { useEffect, useRef } from 'react'
import { drawGouretteMap, MAP_H, MAP_W } from '../pixel/map'

export function GouretteMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = MAP_W
    canvas.height = MAP_H
    let frame = 0
    let raf = 0
    const draw = () => {
      drawGouretteMap(ctx, frame)
      frame += 1
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="map-wrap">
      <canvas ref={canvasRef} className="pixel-canvas" aria-label="Mapa pixel de Gourette" />
      <span className="map-label" style={{ left: 8, top: 8 }}>
        GOURETTE · 1400 m
      </span>
      <span className="map-label" style={{ right: 8, top: 8 }}>
        PIC DE GER · 2613 m
      </span>
      <div className="map-marker">
        <span className="map-label">ALOJAMIENTO · A PIE DE PISTAS</span>
        <span className="map-pin" />
      </div>
    </div>
  )
}
