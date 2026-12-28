import { useEffect, useRef } from 'react'

type Flake = { x: number; y: number; speed: number; size: number }

type SnowfallProps = {
  dense?: boolean
  soft?: boolean
  ice?: boolean
}

export function Snowfall({ dense = false, soft = false, ice = false }: SnowfallProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const count = dense ? 90 : 42
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: (i * 37) % 390,
      y: (i * 53) % 844,
      speed: (soft ? 0.28 : 0.6) + (i % 4) * (soft ? 0.16 : 0.35),
      size: i % 6 === 0 ? 3 : 2,
    }))

    let raf = 0
    const draw = () => {
      const parent = canvas.parentElement
      const width = parent?.clientWidth ?? 390
      const height = parent?.clientHeight ?? 844
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = ice ? 'rgba(92, 138, 176, 0.42)' : soft ? 'rgba(255,255,255,0.72)' : '#ffffff'
      flakes.forEach((flake) => {
        flake.y += flake.speed
        flake.x += Math.sin(flake.y / 18) * 0.3
        if (flake.y > height) {
          flake.y = -4
          flake.x = (flake.x + 40) % width
        }
        ctx.fillRect(Math.floor(flake.x), Math.floor(flake.y), flake.size, flake.size)
      })
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [dense, ice, soft])

  return <canvas ref={ref} className="overlay-fx" aria-hidden="true" />
}
