import { useEffect, useRef } from 'react'
import { CAKE_H, CAKE_W, CANDLE_SPOTS, drawCake, type CandleVisual } from '../pixel/cake'

type CakeViewProps = {
  candles: CandleVisual[]
  interactive: boolean
  onBlow: (index: number) => void
}

export function CakeView({ candles, interactive, onBlow }: CakeViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const candlesRef = useRef(candles)

  useEffect(() => {
    candlesRef.current = candles
  }, [candles])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = CAKE_W
    canvas.height = CAKE_H
    let frame = 0
    let raf = 0
    const draw = () => {
      drawCake(ctx, frame, candlesRef.current)
      frame += 1
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="cake-wrap">
      <canvas ref={canvasRef} className="pixel-canvas" aria-label="Tarta de cumpleaños" />
      {CANDLE_SPOTS.map((spot, index) => (
        <button
          key={index}
          type="button"
          className="candle-hit"
          style={{
            left: `${((spot.x + 2.5) / CAKE_W) * 100}%`,
            top: `${(spot.y / CAKE_H) * 100}%`,
          }}
          aria-label={`Vela ${index + 1}`}
          disabled={!interactive}
          tabIndex={interactive ? 0 : -1}
          onPointerDown={(event) => {
            event.stopPropagation()
            if (interactive) onBlow(index)
          }}
        />
      ))}
    </div>
  )
}
