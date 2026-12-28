const GOAL_METERS = 600
const PISTE_LEFT = 0.27
const PISTE_RIGHT = 0.73
const SKIER_Y_RATIO = 0.74
const TRACK_HALF_GAP_RATIO = 0.25
/** Scroll units → displayed meters. Tuned so a clean run reaches ~600 m. */
const METERS_PER_SCROLL = 0.145

type ObstacleKind = 'pine' | 'rock' | 'snowman'

type Obstacle = {
  kind: ObstacleKind
  x: number
  y: number
  w: number
  h: number
  hit: boolean
}

type Flake = { x: number; y: number; speed: number }

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  color: string
}

type TrackPoint = { x: number; y: number }

type SpriteSize = { w: number; h: number }

export type SkiCrashKind = 'pine' | 'rock' | 'snowman' | 'finale'

export type SkiRunHandle = {
  stop: () => void
}

type SkiRunOptions = {
  backgroundSrc: string
  onCrash: (kind: SkiCrashKind, meters: number) => void
  onMeters?: (meters: number, goal: number) => void
  onGoal?: () => void
  goalMeters?: number
}

export const DESCENT_GOAL_METERS = GOAL_METERS

const SPRITE_SRC = {
  pine: `${import.meta.env.BASE_URL}assets/ski-pine.webp`,
  rock: `${import.meta.env.BASE_URL}assets/ski-rock.webp`,
  snowman: `${import.meta.env.BASE_URL}assets/ski-snowman.webp`,
  skier: `${import.meta.env.BASE_URL}assets/ski-skier.webp`,
} as const

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(value: number): number {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

/** Post-goal runway (m past meta) over which speed/spawns keep ramping gently. */
const POST_GOAL_RAMP_METERS = 1600

/** Soft log ramp 0→1 — front-loaded a little, never a cliff. */
function logRamp(t: number): number {
  const x = clamp(t, 0, 1)
  return Math.log1p(x * 12) / Math.log1p(12)
}

function scrollSpeed(meters: number, goalMeters: number, goalReached: boolean): number {
  // 0→meta: ~2.35 → ~4.5
  const pre = 2.35 + 2.15 * smoothstep(meters / Math.max(1, goalMeters))
  if (!goalReached) return pre
  const overGoal = Math.max(0, meters - goalMeters)
  // meta→~2200 m: ~4.5 → ~8.7 (skilled runs can clear 1000–2000 m+)
  return pre + logRamp(overGoal / POST_GOAL_RAMP_METERS) * 4.2
}

function obstacleSpawnInterval(meters: number, goalMeters: number, goalReached: boolean): number {
  if (!goalReached) {
    // 0→meta: 1200 → 540 ms
    return 1200 - smoothstep(meters / Math.max(1, goalMeters)) * 660
  }
  const overGoal = Math.max(0, meters - goalMeters)
  // meta→~2200 m: 540 → 290 ms (never walls / stacked spawns)
  return Math.max(290, 540 - logRamp(overGoal / POST_GOAL_RAMP_METERS) * 250)
}

function loadImage(src: string): HTMLImageElement {
  const image = new Image()
  image.src = src
  return image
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

function drawShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  ctx.fillStyle = 'rgba(28, 48, 72, 0.22)'
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  if (!image.complete || image.naturalWidth === 0) return
  ctx.drawImage(image, x, y, w, h)
}

export function mountSkiRun(canvas: HTMLCanvasElement, options: SkiRunOptions): SkiRunHandle {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return { stop: () => undefined }
  }

  const background = new Image()
  background.src = options.backgroundSrc
  const sprites = {
    pine: loadImage(SPRITE_SRC.pine),
    rock: loadImage(SPRITE_SRC.rock),
    snowman: loadImage(SPRITE_SRC.snowman),
    skier: loadImage(SPRITE_SRC.skier),
  }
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
  let meters = 0
  let goalReached = false
  let finishLineY: number | null = null
  let finishFlash = 0
  let tracksCut = false
  const goalMeters = options.goalMeters ?? GOAL_METERS
  options.onMeters?.(0, goalMeters)

  const obstacles: Obstacle[] = []
  const particles: Particle[] = []
  const tracks: TrackPoint[] = []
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

  const skierY = () => cssH * SKIER_Y_RATIO

  const obstacleSize = (kind: ObstacleKind): SpriteSize => {
    const unit = cssW / 390
    if (kind === 'pine') return { w: 68 * unit, h: 110 * unit }
    if (kind === 'rock') return { w: 86 * unit, h: 56 * unit }
    return { w: 74 * unit, h: 98 * unit }
  }

  const skierSize = (): SpriteSize => {
    const unit = cssW / 390
    return { w: 86 * unit, h: 134 * unit }
  }

  const skiBaseY = () => skierY() + skierSize().h * 0.48

  const trackGap = () => skierSize().w * TRACK_HALF_GAP_RATIO

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cssW = Math.max(1, rect.width)
    cssH = Math.max(1, rect.height)
    canvas.width = Math.round(cssW * dpr)
    canvas.height = Math.round(cssH * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = false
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
    const { left, right, width } = pisteBounds()
    const margin = 4
    const roll = Math.random()
    const kind: ObstacleKind = roll < 0.4 ? 'pine' : roll < 0.74 ? 'rock' : 'snowman'
    const size = obstacleSize(kind)
    const minX = left + margin
    const maxX = right - size.w - margin
    const x = minX + Math.random() * Math.max(8, maxX - minX)
    spawn(kind, x, -size.h - 16, size.w, size.h)

    // Occasional second obstacle post-meta: always leave a gap wider than the skier.
    if (goalReached && Math.random() > 0.58) {
      const kind2: ObstacleKind = Math.random() > 0.5 ? 'rock' : 'pine'
      const size2 = obstacleSize(kind2)
      const maxX2 = right - size2.w - margin
      const minGap = skierSize().w * 1.45
      if (size.w + size2.w + minGap + margin * 2 > width) {
        // Piste too tight for a same-band pair — drop the second obstacle lower.
        const x2 = minX + Math.random() * Math.max(8, maxX2 - minX)
        spawn(kind2, x2, -size2.h - 16 - Math.max(size.h, size2.h) - 56, size2.w, size2.h)
        return
      }

      const preferRight = x + size.w / 2 < left + width / 2
      let x2 = preferRight
        ? clamp(x + size.w + minGap, minX, maxX2)
        : clamp(x - minGap - size2.w, minX, maxX2)
      let gap =
        x2 >= x + size.w ? x2 - (x + size.w) : x >= x2 + size2.w ? x - (x2 + size2.w) : 0

      if (gap < minGap) {
        x2 = preferRight
          ? clamp(x - minGap - size2.w, minX, maxX2)
          : clamp(x + size.w + minGap, minX, maxX2)
        gap = x2 >= x + size.w ? x2 - (x + size.w) : x >= x2 + size2.w ? x - (x2 + size2.w) : 0
      }

      if (gap >= minGap) {
        spawn(kind2, x2, -size2.h - 22, size2.w, size2.h)
      } else {
        // No fair horizontal corridor — stagger vertically instead of walling the piste.
        spawn(kind2, x2, -size2.h - 16 - Math.max(size.h, size2.h) - 56, size2.w, size2.h)
      }
    }
  }

  const pointerToX = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    return event.clientX - rect.left
  }

  const onPointerDown = (event: PointerEvent) => {
    if (crashed) return
    canvas.setPointerCapture(event.pointerId)
    dragging = true
    const rect = canvas.getBoundingClientRect()
    targetX = pointerToX(event)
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
    const skier = skierSize()
    const skierLeft = sx - skier.w * 0.22
    const skierRight = sx + skier.w * 0.22
    const skierTop = sy - skier.h * 0.18
    const skierBottom = sy + skier.h * 0.42
    const insetX = obstacle.kind === 'rock' ? obstacle.w * 0.18 : obstacle.w * 0.22
    const insetTop = obstacle.kind === 'pine' ? obstacle.h * 0.28 : obstacle.h * 0.22
    const insetBottom = obstacle.h * 0.12
    return (
      skierRight > obstacle.x + insetX &&
      skierLeft < obstacle.x + obstacle.w - insetX &&
      skierBottom > obstacle.y + insetTop &&
      skierTop < obstacle.y + obstacle.h - insetBottom
    )
  }

  const burstCrash = (x: number, y: number) => {
    particles.length = 0
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * (1.2 + (i % 4) * 0.4),
        vy: Math.sin(angle) * (1.1 + (i % 3) * 0.35) - 0.6,
        life: 1,
        size: 2 + (i % 3),
        color: i % 3 === 0 ? '#febb30' : '#f4fbff',
      })
    }
  }

  const cutTracksWithSnow = (x: number, y: number) => {
    tracksCut = true
    const keepUntil = Math.max(0, tracks.length - 5)
    tracks.length = keepUntil
    for (let i = 0; i < 14; i += 1) {
      particles.push({
        x: x + ((i % 5) - 2) * 4,
        y: y + 8 + (i % 4) * 3,
        vx: ((i % 7) - 3) * 0.55,
        vy: 0.4 + (i % 3) * 0.35,
        life: 1,
        size: 2 + (i % 3),
        color: i % 2 === 0 ? '#f7fbff' : '#d7e8f6',
      })
    }
  }

  const recordTrack = () => {
    const point = { x: skierX, y: skiBaseY() }
    const lastPoint = tracks[tracks.length - 1]
    if (!lastPoint || Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y) >= 1.6) {
      tracks.push(point)
    } else {
      lastPoint.x = point.x
      lastPoint.y = point.y
    }
    if (tracks.length > 120) tracks.shift()
  }

  const drawTracks = () => {
    if (tracks.length < 1) return
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const drawPair = (color: string, width: number) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      for (const side of [-1, 1] as const) {
        ctx.beginPath()
        if (!crashed) {
          ctx.moveTo(skierX + side * trackGap(), skiBaseY())
          for (let index = tracks.length - 1; index >= 0; index -= 1) {
            const point = tracks[index]
            ctx.lineTo(point.x + side * trackGap(), point.y)
          }
        } else {
          tracks.forEach((point, index) => {
            const x = point.x + side * trackGap()
            if (index === 0) ctx.moveTo(x, point.y)
            else ctx.lineTo(x, point.y)
          })
        }
        ctx.stroke()
      }
    }
    drawPair('rgba(132, 168, 198, 0.55)', 4.2)
    drawPair('rgba(214, 232, 246, 0.95)', 2.6)
    drawPair('rgba(255, 255, 255, 0.8)', 1.2)
    ctx.restore()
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
    // Increasing scroll moves the piste downward so the skier reads as going uphill/forward.
    let y = phase - tileH
    while (y < cssH) {
      ctx.drawImage(slopeTile, 0, y, cssW, tileH + 1)
      y += tileH
    }
  }

  const drawObstacle = (obstacle: Obstacle) => {
    const image = sprites[obstacle.kind]
    drawShadow(
      ctx,
      obstacle.x + obstacle.w * 0.5,
      obstacle.y + obstacle.h * 0.9,
      obstacle.w * 0.34,
      obstacle.h * 0.07,
    )
    drawSprite(ctx, image, obstacle.x, obstacle.y, obstacle.w, obstacle.h)
  }

  const drawSkier = (now: number) => {
    const size = skierSize()
    const sy = skierY()
    const crashT = crashed ? now - crashAt : 0
    const leanDeg = clamp(lean * 3.4, -11, 11)
    const rotation = crashed ? ((78 + Math.min(18, crashT / 40)) * Math.PI) / 180 : (leanDeg * Math.PI) / 180

    ctx.save()
    ctx.translate(skierX, sy)
    ctx.rotate(rotation)
    drawSprite(ctx, sprites.skier, -size.w / 2, -size.h / 2, size.w, size.h)
    ctx.restore()

    if (!crashed) return

    const spin = Math.floor(crashT / 90)
    ctx.fillStyle = '#febb30'
    const stars = [
      [-28, -36],
      [24, -42],
      [-8, -52],
      [16, -28],
    ]
    stars.forEach(([sx, syStar], index) => {
      const ox = ((spin + index) % 3) - 1
      ctx.fillRect(skierX + sx + ox, sy + syStar, 4, 4)
    })
  }

  const draw = (now: number) => {
    if (stopped) return
    const dt = Math.min(40, now - last)
    last = now
    if (!crashed) elapsed += dt

    const speed = crashed ? 0 : scrollSpeed(meters, goalMeters, goalReached)
    const prevDistance = distance
    distance += speed * (dt / 16) * (cssH / 320)
    const travel = distance - prevDistance
    const prevMeters = meters
    meters = Math.floor(distance * METERS_PER_SCROLL)
    if (meters !== prevMeters) options.onMeters?.(meters, goalMeters)

    const { left, right } = pisteBounds()
    const skierMin = left + 16
    const skierMax = right - 16
    const sy = skierY()

    if (!crashed) {
      // Keep lateral agility ahead of vertical speed so high-m runs stay dodgeable.
      const lateralBoost = 1 + Math.min(0.9, Math.max(0, speed - 2.35) / 6.5)
      if (holding === 'left') targetX -= 3.2 * lateralBoost
      if (holding === 'right') targetX += 3.2 * lateralBoost
      const prev = skierX
      skierX += (clamp(targetX, skierMin, skierMax) - skierX) * Math.min(0.44, 0.28 * lateralBoost)
      lean = skierX - prev

      if (!goalReached && meters >= goalMeters) {
        goalReached = true
        finishLineY = sy - cssH * 0.18
        finishFlash = 1
        options.onGoal?.()
      }

      const spawnInterval = obstacleSpawnInterval(meters, goalMeters, goalReached)
      spawnAcc += dt
      if (elapsed > 900 && spawnAcc > spawnInterval) {
        spawnAcc = 0
        spawnWave()
      }
    }

    if (finishLineY != null) {
      finishLineY += travel
      if (finishFlash > 0) finishFlash = Math.max(0, finishFlash - dt / 900)
    }

    for (const point of tracks) {
      point.y += travel
    }
    while (tracks.length > 0 && tracks[0].y > cssH + 24) tracks.shift()
    if (!crashed && !tracksCut) recordTrack()

    for (const obstacle of obstacles) {
      obstacle.y += travel
    }
    for (let index = obstacles.length - 1; index >= 0; index -= 1) {
      if (obstacles[index].y > cssH + 80) obstacles.splice(index, 1)
    }

    if (!crashed) {
      for (const obstacle of obstacles) {
        if (obstacle.hit) continue
        if (!hitTest(obstacle, skierX, sy)) continue
        obstacle.hit = true
        crashed = true
        crashAt = now
        burstCrash(skierX, sy)
        cutTracksWithSnow(skierX, skiBaseY())
        if (goalReached) {
          options.onCrash('finale', meters)
        } else if (obstacle.kind === 'pine' || obstacle.kind === 'rock' || obstacle.kind === 'snowman') {
          options.onCrash(obstacle.kind, meters)
        }
        break
      }
    }

    if (crashed && !crashNotified && now - crashAt > 1500) {
      crashNotified = true
    }

    ctx.imageSmoothingEnabled = false
    drawBackground(distance)

    if (finishLineY != null && finishLineY < cssH + 40 && finishLineY > -40) {
      const { left, right, width } = pisteBounds()
      const y = finishLineY
      ctx.save()
      ctx.fillStyle = finishFlash > 0 ? `rgba(254, 187, 48, ${0.35 + finishFlash * 0.45})` : 'rgba(255,255,255,0.85)'
      ctx.fillRect(left, y - 3, width, 8)
      const stripe = Math.max(10, width / 14)
      for (let x = left; x < right; x += stripe * 2) {
        ctx.fillStyle = '#1b1f2a'
        ctx.fillRect(x, y - 3, stripe, 8)
      }
      ctx.fillStyle = '#febb30'
      ctx.font = `bold ${Math.round(cssW * 0.045)}px monospace`
      ctx.textAlign = 'center'
      ctx.fillText('★ META ★', (left + right) / 2, y - 10)
      if (finishFlash > 0) {
        ctx.globalAlpha = finishFlash
        ctx.strokeStyle = '#fff6c8'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc((left + right) / 2, y, 28 + (1 - finishFlash) * 40, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 1
      }
      ctx.restore()
    }

    const ordered = obstacles
      .filter((obstacle) => obstacle.y < cssH + 40 && obstacle.y + obstacle.h > -40)
      .sort((a, b) => a.y - b.y)
    for (const obstacle of ordered) {
      drawObstacle(obstacle)
    }

    drawSkier(now)
    drawTracks()

    if (crashed) {
      for (const particle of particles) {
        particle.x += particle.vx
        particle.y += particle.vy
        particle.vy += 0.08
        particle.life -= 0.018
        if (particle.life <= 0) continue
        ctx.globalAlpha = Math.max(0, particle.life)
        ctx.fillStyle = particle.color
        ctx.fillRect(Math.floor(particle.x), Math.floor(particle.y), particle.size, particle.size)
      }
      ctx.globalAlpha = 1
    }

    if (import.meta.env.DEV) {
      canvas.dataset.skierX = String(Math.round(skierX))
      canvas.dataset.skierY = String(Math.round(sy))
      canvas.dataset.elapsed = String(Math.round(elapsed))
      canvas.dataset.finale = goalReached ? '1' : '0'
      canvas.dataset.scroll = String(Math.round(distance))
      canvas.dataset.scrollDir = 'down'
      canvas.dataset.tracks = String(tracks.length)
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
