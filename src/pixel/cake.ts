import { fill, pset } from './draw'

export const CAKE_W = 126
export const CAKE_H = 96
export const CANDLE_COUNT = 7

export type CandleVisual = {
  lit: boolean
  smoke: number
  spark: number
}

export const CANDLE_SPOTS = [
  { x: 14, y: 16 },
  { x: 30, y: 14 },
  { x: 46, y: 12 },
  { x: 62, y: 12 },
  { x: 78, y: 12 },
  { x: 94, y: 14 },
  { x: 110, y: 16 },
] as const

const CANDLE_COLORS = ['#c82838', '#1d56b8', '#febb30', '#f4f6fa', '#c82838', '#1d56b8', '#febb30']

export function drawCake(
  ctx: CanvasRenderingContext2D,
  frame: number,
  candles: CandleVisual[],
): void {
  ctx.clearRect(0, 0, CAKE_W, CAKE_H)

  fill(ctx, 20, 86, 86, 4, '#3a3f4d')
  fill(ctx, 16, 80, 94, 6, '#d8dce6')
  fill(ctx, 18, 78, 90, 3, '#f4f6fa')
  fill(ctx, 16, 84, 94, 2, '#8c909f')

  fill(ctx, 22, 50, 82, 28, '#8b4e22')
  fill(ctx, 22, 50, 82, 4, '#c47a3a')
  fill(ctx, 22, 62, 82, 3, '#f4e4c4')
  fill(ctx, 22, 74, 82, 4, '#6d3a18')
  for (let x = 26; x < 100; x += 8) {
    pset(ctx, x, 56, '#a35b28')
    pset(ctx, x + 3, 68, '#a35b28')
  }

  fill(ctx, 20, 42, 86, 10, '#f7f1ea')
  fill(ctx, 20, 42, 86, 3, '#ffffff')
  fill(ctx, 24, 50, 6, 6, '#f7f1ea')
  fill(ctx, 40, 50, 5, 8, '#f7f1ea')
  fill(ctx, 58, 50, 7, 5, '#f7f1ea')
  fill(ctx, 76, 50, 5, 7, '#f7f1ea')
  fill(ctx, 94, 50, 6, 6, '#f7f1ea')

  drawBerry(ctx, 32, 40)
  drawBerry(ctx, 60, 38)
  drawBerry(ctx, 88, 40)
  fill(ctx, 46, 44, 4, 2, '#9bbc0f')
  fill(ctx, 74, 44, 4, 2, '#9bbc0f')

  fill(ctx, 49, 65, 28, 10, '#003e94')
  fill(ctx, 51, 67, 24, 6, '#febb30')
  drawDigitTwo(ctx, 54, 68)
  drawDigitNine(ctx, 64, 68)

  candles.forEach((candle, index) => {
    const spot = CANDLE_SPOTS[index]
    drawCandle(ctx, spot.x, spot.y, CANDLE_COLORS[index], candle, frame + index)
  })
}

function drawBerry(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, x, y, 6, 5, '#c82838')
  fill(ctx, x + 1, y + 1, 2, 2, '#ff8a8a')
  fill(ctx, x + 2, y - 2, 2, 2, '#0f380f')
}

function drawDigitTwo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, x, y, 5, 1, '#003e94')
  fill(ctx, x + 4, y + 1, 1, 1, '#003e94')
  fill(ctx, x, y + 2, 5, 1, '#003e94')
  fill(ctx, x, y + 3, 1, 1, '#003e94')
  fill(ctx, x, y + 4, 5, 1, '#003e94')
}

function drawDigitNine(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, x, y, 5, 1, '#003e94')
  fill(ctx, x, y + 1, 1, 1, '#003e94')
  fill(ctx, x + 4, y + 1, 1, 2, '#003e94')
  fill(ctx, x, y + 2, 5, 1, '#003e94')
  fill(ctx, x + 4, y + 3, 1, 1, '#003e94')
  fill(ctx, x, y + 4, 5, 1, '#003e94')
}

function drawCandle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  candle: CandleVisual,
  frame: number,
): void {
  fill(ctx, x, y + 8, 5, 16, color)
  fill(ctx, x + 1, y + 8, 1, 16, '#ffffff')
  fill(ctx, x + 2, y + 6, 1, 3, '#3a2a12')

  if (candle.lit) {
    const flicker = frame % 3
    fill(ctx, x + 1, y + 1 - (flicker === 1 ? 1 : 0), 3, 5, '#febb30')
    fill(ctx, x + 2, y + (flicker === 2 ? 0 : 1), 1, 3, '#fff4c2')
    pset(ctx, x + 2, y + 4, '#c82838')
  } else if (candle.smoke > 0) {
    const rise = Math.min(10, Math.floor((18 - candle.smoke) / 2))
    pset(ctx, x + 2, y + 4 - rise, '#c5c9d4')
    pset(ctx, x + 1, y + 2 - rise, '#8c909f')
    pset(ctx, x + 3, y - rise, '#d8dce6')
  }

  if (candle.spark > 0) {
    pset(ctx, x + 2, y + 3, '#fff4c2')
    pset(ctx, x, y + 1, '#febb30')
    pset(ctx, x + 4, y + 2, '#febb30')
    pset(ctx, x + 1, y - 1, '#ffffff')
  }
}
