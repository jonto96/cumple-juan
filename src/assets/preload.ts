import { TRAVEL_ALBUMS } from '../data/finalMemories'
import { SCENE_FLOW, type SceneId } from '../scenes/types'
import alquilerArt from './alquiler-esqui.webp'
import caminoArt from './camino-gourette.webp'
import breakfast0 from './desayuno-0.webp'
import breakfast1 from './desayuno-1.webp'
import breakfast2 from './desayuno-2.webp'
import breakfast3 from './desayuno-3.webp'
import breakfast4 from './desayuno-4.webp'
import breakfast5 from './desayuno-5.webp'
import gouretteMap from './gourette-map.webp'
import hotelDayArt from './hotel-dia.webp'
import hotelNightArt from './hotel-noche.webp'
import slopeArt from './pista-descenso.webp'
import summitArt from './cumbre-pene-blanque.webp'
import forfaitsArt from './venta-forfaits.webp'

const CONCURRENCY = 2

export const BREAKFAST_FRAMES = [
  breakfast0,
  breakfast1,
  breakfast2,
  breakfast3,
  breakfast4,
  breakfast5,
] as const

const SKI_SPRITES = [
  `${import.meta.env.BASE_URL}assets/ski-skier.webp`,
  `${import.meta.env.BASE_URL}assets/ski-pine.webp`,
  `${import.meta.env.BASE_URL}assets/ski-rock.webp`,
  `${import.meta.env.BASE_URL}assets/ski-snowman.webp`,
] as const

const ALBUM_PHOTOS = [
  ...new Set(TRAVEL_ALBUMS.flatMap((album) => album.photos.map((photo) => photo.imageUrl))),
]

const SCENE_ASSETS: Record<SceneId, readonly string[]> = {
  intro: [],
  candles: [],
  gourette: [gouretteMap],
  car: [caminoArt],
  hotel: [hotelNightArt, hotelDayArt],
  breakfast: [BREAKFAST_FRAMES[0]],
  forfaits: [forfaitsArt],
  rental: [alquilerArt],
  descent: [summitArt, slopeArt, ...SKI_SPRITES],
  'finale-albums': ALBUM_PHOTOS,
  'finale-letter': [hotelDayArt],
  'finale-summary': [hotelDayArt],
}

const imageCache = new Map<string, HTMLImageElement>()
const inflight = new Map<string, Promise<void>>()
const queue: string[] = []
let active = 0
let breakfastStep = 0

function uniqueUrls(urls: readonly string[]): string[] {
  return [...new Set(urls.filter(Boolean))]
}

function isReady(image: HTMLImageElement | undefined): boolean {
  return Boolean(image?.complete && image.naturalWidth > 0)
}

async function decodeImage(image: HTMLImageElement): Promise<void> {
  if (typeof image.decode === 'function') {
    await image.decode().catch(() => undefined)
  }
}

function loadImage(url: string): Promise<void> {
  const cached = imageCache.get(url)
  if (isReady(cached)) {
    return decodeImage(cached as HTMLImageElement)
  }

  const existing = inflight.get(url)
  if (existing) return existing

  const task = (async () => {
    const image = cached ?? new Image()
    image.decoding = 'async'
    imageCache.set(url, image)
    if (!image.src) image.src = url

    if (!image.complete) {
      await new Promise<void>((resolve) => {
        const done = () => {
          image.removeEventListener('load', done)
          image.removeEventListener('error', done)
          resolve()
        }
        image.addEventListener('load', done)
        image.addEventListener('error', done)
      })
    }

    await decodeImage(image)
  })().finally(() => {
    inflight.delete(url)
  })

  inflight.set(url, task)
  return task
}

function pump(): void {
  while (active < CONCURRENCY && queue.length > 0) {
    const url = queue.shift()
    if (!url) return
    if (isReady(imageCache.get(url)) && !inflight.has(url)) {
      void decodeImage(imageCache.get(url) as HTMLImageElement)
      continue
    }
    active += 1
    void loadImage(url).finally(() => {
      active -= 1
      pump()
    })
  }
}

function enqueue(urls: readonly string[], priority = false): void {
  const pending = uniqueUrls(urls).filter((url) => !isReady(imageCache.get(url)))
  if (pending.length === 0) {
    uniqueUrls(urls).forEach((url) => {
      const image = imageCache.get(url)
      if (image) void decodeImage(image)
    })
    return
  }

  if (priority) {
    for (let index = pending.length - 1; index >= 0; index -= 1) {
      const url = pending[index]
      const queuedAt = queue.indexOf(url)
      if (queuedAt >= 0) queue.splice(queuedAt, 1)
      if (!inflight.has(url)) queue.unshift(url)
    }
  } else {
    for (const url of pending) {
      if (!queue.includes(url) && !inflight.has(url)) queue.push(url)
    }
  }

  pump()
}

function breakfastLookaheadUrls(step: number): string[] {
  const clamped = Math.max(0, Math.min(step, BREAKFAST_FRAMES.length - 1))
  if (clamped >= BREAKFAST_FRAMES.length - 1) {
    return [...SCENE_ASSETS.forfaits]
  }
  return [BREAKFAST_FRAMES[clamped + 1]]
}

export function preloadBreakfastLookahead(step: number): void {
  breakfastStep = step
  enqueue(breakfastLookaheadUrls(step), true)
}

export function preloadFromScene(sceneId: SceneId): void {
  if (sceneId === 'breakfast') {
    preloadBreakfastLookahead(breakfastStep)
    return
  }

  breakfastStep = 0
  const next = SCENE_FLOW[sceneId]
  if (!next) return
  enqueue(SCENE_ASSETS[next], true)
}

export function whenImageReady(url: string): Promise<void> {
  const cached = imageCache.get(url)
  if (isReady(cached)) return decodeImage(cached as HTMLImageElement)
  enqueue([url], true)
  return loadImage(url)
}
