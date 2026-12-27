const LOGICAL_W = 180
const LOGICAL_H = 320
const RUN_MS = 12000

type ObstacleKind = 'pine' | 'rock' | 'flagR' | 'flagB' | 'snowman' | 'ice'

type Obstacle = {
  kind: ObstacleKind
  x: number
  y: number
  w: number
  h: number
  hit: boolean
}

type Flake = { x: number; y: number; speed: number }

export type SkiRunHandle = {
  stop: () => void
}

type SkiRunOptions = {
  onBump: () => void
  onCrash: () => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function drawPine(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#5a3a22'
  ctx.fillRect(x + 6, y + 16, 4, 8)
  ctx.fillStyle = '#1d6a3c'
  ctx.fillRect(x + 2, y + 10, 12, 8)
  ctx.fillRect(x + 4, y + 5, 8, 6)
  ctx.fillRect(x + 6, y + 1, 4, 5)
  ctx.fillStyle = '#e8f4ff'
  ctx.fillRect(x + 5, y + 4, 3, 2)
}

function drawRock(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#6d7380'
  ctx.fillRect(x + 2, y + 4, 12, 8)
  ctx.fillRect(x + 4, y + 2, 8, 3)
  ctx.fillStyle = '#9aa1ad'
  ctx.fillRect(x + 5, y + 5, 4, 2)
}

function drawFlag(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = '#d7deea'
  ctx.fillRect(x + 2, y, 2, 16)
  ctx.fillStyle = color
  ctx.fillRect(x + 4, y + 1, 8, 5)
}

function drawSkier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lean: number,
  crashed: boolean,
  crashT: number,
): void {
  if (crashed) {
    const spin = Math.floor(crashT / 80) % 4
    ctx.fillStyle = '#b5182d'
    ctx.fillRect(x - 6, y + 4, 12, 6)
    ctx.fillStyle = '#f0d2b0'
    ctx.fillRect(x - 3, y, 6, 5)
    ctx.fillStyle = '#003e94'
    ctx.fillRect(x - 4, y - 2, 8, 3)
    ctx.fillStyle = '#1b1f2a'
    ctx.fillRect(x - 14 + spin * 2, y + 10, 12, 2)
    ctx.fillRect(x + 4 - spin, y + 12, 12, 2)
    ctx.fillStyle = '#febb30'
    const star = [
      [x - 16, y - 10],
      [x + 12, y - 14],
      [x - 4, y - 18],
    ]
    star.forEach(([sx, sy], index) => {
      const ox = ((spin + index) % 3) - 1
      ctx.fillRect(sx + ox, sy, 3, 3)
    })
    return
  }

  const tilt = lean < -0.2 ? -1 : lean > 0.2 ? 1 : 0
  ctx.fillStyle = '#1b1f2a'
  ctx.fillRect(x - 8 + tilt, y + 14, 16, 2)
  ctx.fillStyle = '#b5182d'
  ctx.fillRect(x - 5, y + 6, 10, 8)
  ctx.fillStyle = '#f0d2b0'
  ctx.fillRect(x - 3, y + 2, 6, 5)
  ctx.fillStyle = '#003e94'
  ctx.fillRect(x - 4, y, 8, 3)
  ctx.fillStyle = '#d7deea'
  ctx.fillRect(x - 9, y + 8, 2, 8)
  ctx.fillRect(x + 7, y + 8, 2, 8)
}

export function mountSkiRun(canvas: HTMLCanvasElement, options: SkiRunOptions): SkiRunHandle {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return { stop: () => undefined }
  }

  canvas.width = LOGICAL_W
  canvas.height = LOGICAL_H

  let skierX = LOGICAL_W / 2
  let lean = 0
  let targetX = skierX
  let holding: 'left' | 'right' | null = null
  let dragging = false
  let elapsed = 0
  let last = performance.now()
  let raf = 0
  let stopped = false
  let crashed = false
  let crashAt = 0
  let crashNotified = false
  let spawnAcc = 0
  let distance = 0
  let bumpLock = 0

  const obstacles: Obstacle[] = []
  const flakes: Flake[] = Array.from({ length: 36 }, (_, i) => ({
    x: (i * 29) % LOGICAL_W,
    y: (i * 47) % LOGICAL_H,
    speed: 0.6 + (i % 4) * 0.25,
  }))

  const spawn = (kind: ObstacleKind, x: number, y: number, w: number, h: number) => {
    obstacles.push({ kind, x, y, w, h, hit: false })
  }

  const spawnWave = () => {
    const lane = 18 + Math.floor(Math.random() * 3) * 48
    const roll = Math.random()
    if (roll < 0.38) spawn('pine', lane, -24, 16, 24)
    else if (roll < 0.62) spawn('rock', lane + 4, -16, 16, 14)
    else if (roll < 0.82) spawn('flagR', 22, -18, 12, 16)
    else spawn('flagB', LOGICAL_W - 36, -18, 12, 16)

    if (Math.random() < 0.45) {
      const other = lane < 70 ? lane + 70 : lane - 64
      spawn(Math.random() < 0.5 ? 'pine' : 'rock', clamp(other, 10, LOGICAL_W - 28), -40, 16, 20)
    }
  }

  const spawnFinale = () => {
    spawn('pine', 4, -30, 16, 24)
    spawn('pine', 28, -36, 16, 24)
    spawn('pine', 132, -32, 16, 24)
    spawn('pine', 156, -28, 16, 24)
    spawn('ice', 40, -48, 100, 18)
    spawn('snowman', 62, -78, 56, 52)
  }

  const pointerToLogicalX = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    return ((event.clientX - rect.left) / rect.width) * LOGICAL_W
  }

  const onPointerDown = (event: PointerEvent) => {
    if (crashed) return
    canvas.setPointerCapture(event.pointerId)
    const rect = canvas.getBoundingClientRect()
    const localY = event.clientY - rect.top
    if (localY < rect.height * 0.42) return
    dragging = true
    const x = pointerToLogicalX(event)
    targetX = x
    holding = x < rect.width ? (event.clientX < rect.left + rect.width / 2 ? 'left' : 'right') : null
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging || crashed) return
    targetX = pointerToLogicalX(event)
    holding = null
  }

  const onPointerUp = () => {
    dragging = false
    holding = null
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)

  const hitTest = (obstacle: Obstacle, sx: number, sy: number) => {
    return sx + 6 > obstacle.x && sx - 6 < obstacle.x + obstacle.w && sy + 12 > obstacle.y && sy < obstacle.y + obstacle.h
  }

  const draw = (now: number) => {
    if (stopped) return
    const dt = Math.min(40, now - last)
    last = now
    if (!crashed) elapsed += dt

    const speed = crashed ? 0 : 1.7 + Math.min(1.1, elapsed / 9000)
    distance += speed * (dt / 16)

    if (!crashed) {
      if (holding === 'left') targetX -= 2.4
      if (holding === 'right') targetX += 2.4
      const prev = skierX
      skierX += (clamp(targetX, 16, LOGICAL_W - 16) - skierX) * 0.28
      lean = skierX - prev
      if (bumpLock > 0) bumpLock -= dt

      spawnAcc += dt
      if (elapsed < RUN_MS - 900 && spawnAcc > 620) {
        spawnAcc = 0
        spawnWave()
      }
      if (elapsed >= RUN_MS && !obstacles.some((item) => item.kind === 'snowman')) {
        spawnFinale()
      }
    }

    for (const obstacle of obstacles) {
      obstacle.y += speed * (dt / 16) * (obstacle.kind === 'snowman' || obstacle.kind === 'ice' ? 1.15 : 1)
    }

    const skierY = LOGICAL_H - 118
    const finalePassed = obstacles.some(
      (obstacle) => (obstacle.kind === 'snowman' || obstacle.kind === 'ice') && obstacle.y > skierY + 8,
    )
    if (!crashed && finalePassed) {
      crashed = true
      crashAt = now
      options.onCrash()
    }
    if (!crashed) {
      for (const obstacle of obstacles) {
        if (obstacle.hit) continue
        if (!hitTest(obstacle, skierX, skierY)) continue
        obstacle.hit = true
        const finale = obstacle.kind === 'snowman' || obstacle.kind === 'ice'
        if (finale) {
          crashed = true
          crashAt = now
          options.onCrash()
          break
        }
        if (obstacle.kind === 'pine' || obstacle.kind === 'rock') {
          if (bumpLock <= 0) {
            bumpLock = 420
            options.onBump()
          }
          skierX += skierX < obstacle.x + obstacle.w / 2 ? -10 : 10
          targetX = skierX
        }
      }
    }

    if (crashed && !crashNotified && now - crashAt > 1500) {
      crashNotified = true
    }

    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#8ec8ef'
    ctx.fillRect(0, 0, LOGICAL_W, 54)
    ctx.fillStyle = '#d7ecfb'
    ctx.fillRect(0, 54, LOGICAL_W, LOGICAL_H - 54)
    ctx.fillStyle = '#f4fbff'
    for (let i = 0; i < 8; i += 1) {
      const y = ((distance * 1.4 + i * 46) % (LOGICAL_H + 20)) - 10
      ctx.fillRect(18, y, 3, 10)
      ctx.fillRect(LOGICAL_W - 22, y + 12, 3, 10)
    }

    for (const obstacle of obstacles) {
      if (obstacle.y > LOGICAL_H + 20 || obstacle.y < -90) continue
      if (obstacle.kind === 'pine') drawPine(ctx, obstacle.x, obstacle.y)
      else if (obstacle.kind === 'rock') drawRock(ctx, obstacle.x, obstacle.y)
      else if (obstacle.kind === 'flagR') drawFlag(ctx, obstacle.x, obstacle.y, '#d7263d')
      else if (obstacle.kind === 'flagB') drawFlag(ctx, obstacle.x, obstacle.y, '#1d56b8')
      else if (obstacle.kind === 'ice') {
        ctx.fillStyle = '#b9e4ff'
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h)
        ctx.fillStyle = '#e8f7ff'
        ctx.fillRect(obstacle.x + 8, obstacle.y + 4, obstacle.w - 16, 4)
      } else {
        ctx.fillStyle = '#f7fbff'
        ctx.fillRect(obstacle.x + 10, obstacle.y + 28, 36, 22)
        ctx.fillRect(obstacle.x + 16, obstacle.y + 12, 24, 18)
        ctx.fillRect(obstacle.x + 20, obstacle.y, 16, 14)
        ctx.fillStyle = '#1b1f2a'
        ctx.fillRect(obstacle.x + 24, obstacle.y + 6, 3, 3)
        ctx.fillRect(obstacle.x + 30, obstacle.y + 6, 3, 3)
        ctx.fillStyle = '#e07a2f'
        ctx.fillRect(obstacle.x + 27, obstacle.y + 10, 6, 2)
        ctx.fillStyle = '#b5182d'
        ctx.fillRect(obstacle.x + 18, obstacle.y + 22, 20, 4)
      }
    }

    drawSkier(ctx, skierX, skierY, lean, crashed, crashed ? now - crashAt : 0)

    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    flakes.forEach((flake) => {
      flake.y += flake.speed + (crashed ? 0.2 : 0.8)
      flake.x += Math.sin((flake.y + distance) / 16) * 0.3
      if (flake.y > LOGICAL_H) {
        flake.y = -2
        flake.x = (flake.x + 17) % LOGICAL_W
      }
      ctx.fillRect(Math.floor(flake.x), Math.floor(flake.y), 2, 2)
    })

    raf = window.requestAnimationFrame(draw)
  }

  raf = window.requestAnimationFrame(draw)

  return {
    stop: () => {
      stopped = true
      window.cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
    },
  }
}
