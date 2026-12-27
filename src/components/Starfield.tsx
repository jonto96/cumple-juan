import { useEffect, useRef } from 'react'

type Star = { x: number; y: number; twinkle: number; size: number }

export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const stars: Star[] = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 47) % 160,
      y: (i * 29) % 220,
      twinkle: i % 7,
      size: i % 5 === 0 ? 2 : 1,
    }))

    let frame = 0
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
      const scaleX = width / 160
      const scaleY = height / 220
      stars.forEach((star) => {
        const on = (frame + star.twinkle) % 18 > 4
        if (!on) return
        ctx.fillStyle = star.size === 2 ? '#e8f4ff' : '#8c909f'
        ctx.fillRect(Math.floor(star.x * scaleX), Math.floor(star.y * scaleY), star.size, star.size)
      })
      frame += 1
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={ref} className="overlay-fx" aria-hidden="true" />
}
