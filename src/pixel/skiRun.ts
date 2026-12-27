const RUN_MS = 12000
const PISTE_LEFT = 0.27
const PISTE_RIGHT = 0.73

type ObstacleKind = 'pine' | 'rock' | 'snowman' | 'ice'

type Obstacle = {
  kind: ObstacleKind
  x: number
  y: number
  w: number
  h: number
  hit: boolean
}

type Flake = { x: number; y: number; speed: number }

export type SkiCrashKind = 'pine' | 'rock' | 'finale'

export type SkiRunHandle = {
  stop: () => void
}

type SkiRunOptions = {
  backgroundSrc: string
  onCrash: (kind: SkiCrashKind) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(value: number): number {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function makeSeamlessSlope(image: HTMLImageElement): HTMLCanvasElement {
  const width = image.naturalWidth
  const height = image.naturalHeight
  const blend = Math.max(48, Math.round(height * 0.16))
  const outHeight = height - blend
  const source = document.createElement('canvas')
  source.width = width
  source.height = height
  const sourceCtx = source.getContext('2d')
  const output = document.createElement('canvas')
  output.width = width
  output.height = outHeight
  const outputCtx = output.getContext('2d')
  if (!sourceCtx || !outputCtx) return source

  sourceCtx.drawImage(image, 0, 0)
  const src = sourceCtx.getImageData(0, 0, width, height)
  const dest = outputCtx.createImageData(width, outHeight)

  for (let y = 0; y < outHeight; y += 1) {
    const mix = y < blend ? smoothstep(y / Math.max(1, blend - 1)) : 1
    for (let x = 0; x < width; x += 1) {
      const destIndex = (y * width + x) * 4
      const topIndex = (y * width + x) * 4
      if (mix >= 1) {
        dest.data[destIndex] = src.data[topIndex]
        dest.data[destIndex + 1] = src.data[topIndex + 1]
        dest.data[destIndex + 2] = src.data[topIndex + 2]
        dest.data[destIndex + 3] = src.data[topIndex + 3]
        continue
      }
      const bottomIndex = ((height - blend + y) * width + x) * 4
      dest.data[destIndex] = Math.round(src.data[bottomIndex] * (1 - mix) + src.data[topIndex] * mix)
      dest.data[destIndex + 1] = Math.round(
        src.data[bottomIndex + 1] * (1 - mix) + src.data[topIndex + 1] * mix,
      )
      dest.data[destIndex + 2] = Math.round(
        src.data[bottomIndex + 2] * (1 - mix) + src.data[topIndex + 2] * mix,
      )
      dest.data[destIndex + 3] = 255
    }
  }

  outputCtx.putImageData(dest, 0, 0)
  return output
}

function drawPine(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = 'rgba(20, 40, 28, 0.18)'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.5, y + h * 0.92, w * 0.38, h * 0.08, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5a3a22'
  ctx.fillRect(x + w * 0.42, y + h * 0.72, w * 0.16, h * 0.24)
  ctx.fillStyle = '#1d6a3c'
  ctx.beginPath()
  ctx.moveTo(x + w * 0.5, y)
  ctx.lineTo(x + w * 0.92, y + h * 0.42)
  ctx.lineTo(x + w * 0.08, y + h * 0.42)
  ctx.closePath()
  ctx.moveTo(x + w * 0.5, y + h * 0.22)
  ctx.lineTo(x + w * 0.98, y + h * 0.68)
  ctx.lineTo(x + w * 0.02, y + h * 0.68)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#e8f4ff'
  ctx.fillRect(x + w * 0.38, y + h * 0.18, w * 0.16, h * 0.06)
}

function drawRock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = 'rgba(20, 28, 40, 0.16)'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.5, y + h * 0.88, w * 0.42, h * 0.12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6d7380'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.5, y + h * 0.58, w * 0.46, h * 0.34, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#9aa1ad'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.4, y + h * 0.48, w * 0.16, h * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawSkier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lean: number,
  crashed: boolean,
  crashT: number,
  scale: number,
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = 'rgba(20, 28, 40, 0.16)'
  ctx.beginPath()
  ctx.ellipse(0, 16, 12, 3, 0, 0, Math.PI * 2)
  ctx.fill()

  if (crashed) {
    const spin = Math.floor(crashT / 80) % 4
    ctx.fillStyle = '#b5182d'
    ctx.fillRect(-6, 4, 12, 6)
    ctx.fillStyle = '#f0d2b0'
    ctx.fillRect(-3, 0, 6, 5)
    ctx.fillStyle = '#003e94'
    ctx.fillRect(-4, -2, 8, 3)
    ctx.fillStyle = '#1b1f2a'
    ctx.fillRect(-14 + spin * 2, 10, 12, 2)
    ctx.fillRect(4 - spin, 12, 12, 2)
    ctx.fillStyle = '#febb30'
    const star = [
      [-16, -10],
      [12, -14],
      [-4, -18],
    ]
    star.forEach(([sx, sy], index) => {
      const ox = ((spin + index) % 3) - 1
      ctx.fillRect(sx + ox, sy, 3, 3)
    })
    ctx.restore()
    return
  }

  const tilt = lean < -0.2 ? -1 : lean > 0.2 ? 1 : 0
  ctx.fillStyle = '#1b1f2a'
  ctx.fillRect(-8 + tilt, 14, 16, 2)
  ctx.fillStyle = '#b5182d'
  ctx.fillRect(-5, 6, 10, 8)
  ctx.fillStyle = '#f0d2b0'
  ctx.fillRect(-3, 2, 6, 5)
  ctx.fillStyle = '#003e94'
  ctx.fillRect(-4, 0, 8, 3)
  ctx.fillStyle = '#d7deea'
  ctx.fillRect(-9, 8, 2, 8)
  ctx.fillRect(7, 8, 2, 8)
  ctx.restore()
}

function drawSnowman(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = '#f7fbff'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.5, y + h * 0.72, w * 0.34, h * 0.24, 0, 0, Math.PI * 2)
  ctx.ellipse(x + w * 0.5, y + h * 0.42, w * 0.24, h * 0.2, 0, 0, Math.PI * 2)
  ctx.ellipse(x + w * 0.5, y + h * 0.18, w * 0.16, h * 0.16, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1b1f2a'
  ctx.fillRect(x + w * 0.42, y + h * 0.14, 4, 4)
  ctx.fillRect(x + w * 0.54, y + h * 0.14, 4, 4)
  ctx.fillStyle = '#e07a2f'
  ctx.fillRect(x + w * 0.48, y + h * 0.2, 8, 3)
  ctx.fillStyle = '#b5182d'
  ctx.fillRect(x + w * 0.32, y + h * 0.34, w * 0.36, 5)
}

export function mountSkiRun(canvas: HTMLCanvasElement, options: SkiRunOptions): SkiRunHandle {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return { stop: () => undefined }
  }

  const background = new Image()
  background.src = options.backgroundSrc
  let slopeTile: CanvasImageSource = background
  let slopeTileHeight = 0

  const prepareSlopeTile = () => {
    if (!background.complete || background.naturalWidth === 0) return
    slopeTile = makeSeamlessSlope(background)
    slopeTileHeight = slopeTile instanceof HTMLCanvasElement ? slopeTile.height : background.naturalHeight
  }

  if (background.complete) prepareSlopeTile()
  else background.addEventListener('load', prepareSlopeTile)

  let cssW = 390
  let cssH = 844
  let skierX = 0
  let lean = 0
  let targetX = 0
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
  let finaleSpawned = false

  const obstacles: Obstacle[] = []
  const flakes: Flake[] = Array.from({ length: 36 }, (_, i) => ({
    x: (i * 29) % 390,
    y: (i * 47) % 844,
    speed: 0.6 + (i % 4) * 0.25,
  }))

  const pisteBounds = () => {
    const left = cssW * PISTE_LEFT
    const right = cssW * PISTE_RIGHT
    return { left, right, width: right - left }
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cssW = Math.max(1, rect.width)
    cssH = Math.max(1, rect.height)
    canvas.width = Math.round(cssW * dpr)
    canvas.height = Math.round(cssH * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (skierX === 0) {
      skierX = cssW / 2
      targetX = skierX
    }
  }

  resize()
  window.addEventListener('resize', resize)

  const spawn = (kind: ObstacleKind, x: number, y: number, w: number, h: number) => {
    obstacles.push({ kind, x, y, w, h, hit: false })
  }

  const spawnWave = () => {
    const { left, width } = pisteBounds()
    const lane = left + 8 + Math.random() * Math.max(12, width - 42)
    if (Math.random() < 0.58) spawn('pine', lane, -48, 34, 46)
    else spawn('rock', lane + 2, -30, 32, 24)
  }

  const spawnFinale = () => {
    const { left, width } = pisteBounds()
    spawn('pine', left - 22, -52, 34, 46)
    spawn('pine', left + 10, -62, 34, 46)
    spawn('pine', left + width - 44, -54, 34, 46)
    spawn('pine', left + width - 8, -46, 34, 46)
    spawn('ice', left - 6, -78, width + 12, 28)
    spawn('snowman', left + width * 0.26, -138, width * 0.48, 88)
    finaleSpawned = true
  }

  const pointerToX = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    return event.clientX - rect.left
  }

  const onPointerDown = (event: PointerEvent) => {
    if (crashed) return
    canvas.setPointerCapture(event.pointerId)
    const rect = canvas.getBoundingClientRect()
    const localY = event.clientY - rect.top
    if (localY < rect.height * 0.42) return
    dragging = true
    const x = pointerToX(event)
    targetX = x
    holding = event.clientX < rect.left + rect.width / 2 ? 'left' : 'right'
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging || crashed) return
    targetX = pointerToX(event)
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
    return (
      sx + 12 > obstacle.x + 4 &&
      sx - 12 < obstacle.x + obstacle.w - 4 &&
      sy + 20 > obstacle.y + 4 &&
      sy < obstacle.y + obstacle.h - 2
    )
  }

  const drawBackground = (scroll: number) => {
    if (!background.complete || background.naturalWidth === 0 || slopeTileHeight === 0) {
      ctx.fillStyle = '#d7ecfb'
      ctx.fillRect(0, 0, cssW, cssH)
      return
    }

    const tileW = slopeTile instanceof HTMLCanvasElement ? slopeTile.width : background.naturalWidth
    const tileH = cssW * (slopeTileHeight / tileW)
    const phase = ((scroll % tileH) + tileH) % tileH
    let y = -phase
    while (y < cssH) {
      ctx.drawImage(slopeTile, 0, y, cssW, tileH + 1)
      y += tileH
    }
  }

  const draw = (now: number) => {
    if (stopped) return
    const dt = Math.min(40, now - last)
    last = now
    if (!crashed) elapsed += dt

    const speed = crashed ? 0 : 2.4 + Math.min(1.4, elapsed / 9000)
    distance += speed * (dt / 16) * (cssH / 320)

    const { left, right } = pisteBounds()
    const skierMin = left + 16
    const skierMax = right - 16

    if (!crashed) {
      if (holding === 'left') targetX -= 3.2
      if (holding === 'right') targetX += 3.2
      const prev = skierX
      skierX += (clamp(targetX, skierMin, skierMax) - skierX) * 0.28
      lean = skierX - prev

      spawnAcc += dt
      if (elapsed > 1500 && elapsed < RUN_MS - 900 && spawnAcc > 1180) {
        spawnAcc = 0
        spawnWave()
      }
      if (elapsed >= RUN_MS && !finaleSpawned) {
        spawnFinale()
      }
    }

    for (const obstacle of obstacles) {
      obstacle.y += speed * (dt / 16) * (cssH / 320) * (obstacle.kind === 'snowman' || obstacle.kind === 'ice' ? 1.15 : 1)
    }
    for (let index = obstacles.length - 1; index >= 0; index -= 1) {
      if (obstacles[index].y > cssH + 80) obstacles.splice(index, 1)
    }

    const skierY = cssH - Math.max(118, cssH * 0.18)
    const scale = Math.max(1.7, cssW / 150)
    const finalePassed = obstacles.some(
      (obstacle) => (obstacle.kind === 'snowman' || obstacle.kind === 'ice') && obstacle.y > skierY + 8,
    )
    if (!crashed && finalePassed) {
      crashed = true
      crashAt = now
      options.onCrash('finale')
    }
    if (!crashed) {
      for (const obstacle of obstacles) {
        if (obstacle.hit) continue
        if (!hitTest(obstacle, skierX, skierY)) continue
        obstacle.hit = true
        if (obstacle.kind === 'snowman' || obstacle.kind === 'ice') {
          crashed = true
          crashAt = now
          options.onCrash('finale')
          break
        }
        if (obstacle.kind === 'pine' || obstacle.kind === 'rock') {
          crashed = true
          crashAt = now
          options.onCrash(obstacle.kind)
          break
        }
      }
    }

    if (crashed && !crashNotified && now - crashAt > 1500) {
      crashNotified = true
    }

    ctx.imageSmoothingEnabled = true
    drawBackground(distance)

    for (const obstacle of obstacles) {
      if (obstacle.y > cssH + 40 || obstacle.y < -140) continue
      if (obstacle.kind === 'pine') drawPine(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h)
      else if (obstacle.kind === 'rock') drawRock(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h)
      else if (obstacle.kind === 'ice') {
        ctx.fillStyle = 'rgba(185, 228, 255, 0.88)'
        ctx.beginPath()
        ctx.roundRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h, 10)
        ctx.fill()
        ctx.fillStyle = 'rgba(232, 247, 255, 0.9)'
        ctx.fillRect(obstacle.x + 10, obstacle.y + 6, obstacle.w - 20, 5)
      } else {
        drawSnowman(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h)
      }
    }

    drawSkier(ctx, skierX, skierY, lean, crashed, crashed ? now - crashAt : 0, scale)

    if (import.meta.env.DEV) {
      canvas.dataset.skierX = String(Math.round(skierX))
      canvas.dataset.skierY = String(Math.round(skierY))
      canvas.dataset.elapsed = String(Math.round(elapsed))
      canvas.dataset.finale = finaleSpawned ? '1' : '0'
      canvas.dataset.obstacles = obstacles
        .map(
          (obstacle) =>
            `${obstacle.kind}:${Math.round(obstacle.x)}:${Math.round(obstacle.y)}:${Math.round(obstacle.w)}:${Math.round(obstacle.h)}`,
        )
        .join('|')
    }

    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    flakes.forEach((flake) => {
      flake.y += flake.speed + (crashed ? 0.2 : 0.8)
      flake.x += Math.sin((flake.y + distance) / 16) * 0.3
      if (flake.y > cssH) {
        flake.y = -2
        flake.x = (flake.x + 17) % cssW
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
      window.removeEventListener('resize', resize)
      background.removeEventListener('load', prepareSlopeTile)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
    },
  }
}
