import { useEffect, useRef } from 'react'

type Bit = { x: number; y: number; vx: number; vy: number; color: string; life: number }

const COLORS = ['#febb30', '#c82838', '#1d56b8', '#9bbc0f', '#f4f6fa', '#cbe7ff']

export function ConfettiBurst() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const parent = canvas.parentElement
    const width = parent?.clientWidth ?? 390
    const height = parent?.clientHeight ?? 844
    canvas.width = width
    canvas.height = height

    const bits: Bit[] = Array.from({ length: 70 }, (_, i) => ({
      x: width / 2,
      y: height * 0.42,
      vx: ((i % 11) - 5) * 0.9,
      vy: -2.4 - (i % 5) * 0.4,
      color: COLORS[i % COLORS.length],
      life: 70 + (i % 20),
    }))

    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      bits.forEach((bit) => {
        if (bit.life <= 0) return
        bit.x += bit.vx
        bit.y += bit.vy
        bit.vy += 0.08
        bit.life -= 1
        ctx.fillStyle = bit.color
        ctx.fillRect(Math.floor(bit.x), Math.floor(bit.y), 3, 3)
      })
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={ref} className="overlay-fx" style={{ zIndex: 7 }} aria-hidden="true" />
}
