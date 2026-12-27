import { fill, pset } from './draw'

export const MAP_W = 160
export const MAP_H = 112

export function drawGouretteMap(ctx: CanvasRenderingContext2D, frame: number): void {
  ctx.clearRect(0, 0, MAP_W, MAP_H)

  fill(ctx, 0, 0, MAP_W, 28, '#9fd4ff')
  fill(ctx, 0, 28, MAP_W, 84, '#e8f4ff')

  drawMountain(ctx, 8, 18, 46, '#6d7f99', '#f4f6fa')
  drawMountain(ctx, 48, 8, 62, '#5b6d86', '#ffffff')
  drawMountain(ctx, 104, 16, 50, '#6d7f99', '#f4f6fa')

  fill(ctx, 70, 22, 8, 3, '#d8dce6')
  pset(ctx, 73, 20, '#ffffff')

  drawSlope(ctx, 78, 30, 18, 70)
  drawSlope(ctx, 96, 34, 22, 66)
  drawSlope(ctx, 58, 36, 16, 64)

  drawLift(ctx, 108, 28, frame)
  drawLift(ctx, 46, 34, frame + 8)

  for (let i = 0; i < 9; i += 1) {
    drawPine(ctx, 10 + i * 7, 78 + (i % 2) * 4)
    drawPine(ctx, 112 + (i % 5) * 8, 80 + (i % 3) * 3)
  }

  drawChalet(ctx, 86, 70, '#b5182d')
  drawChalet(ctx, 102, 74, '#8b4e22')
  drawChalet(ctx, 72, 76, '#003e94')

  fill(ctx, 0, 100, MAP_W, 12, '#cbe7ff')
  fill(ctx, 0, 100, MAP_W, 2, '#ffffff')

  const flake = frame % 16
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 19 + frame) % MAP_W
    const y = (i * 13 + flake * 2) % MAP_H
    pset(ctx, x, y, '#ffffff')
  }
}

function drawMountain(
  ctx: CanvasRenderingContext2D,
  x: number,
  peakY: number,
  width: number,
  rock: string,
  snow: string,
): void {
  for (let row = 0; row < 36; row += 1) {
    const half = Math.floor((row / 36) * (width / 2))
    const y = peakY + row
    fill(ctx, x + width / 2 - half, y, half * 2, 1, row < 10 ? snow : rock)
  }
}

function drawSlope(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  for (let row = 0; row < h; row += 1) {
    const shift = Math.floor(row / 6)
    fill(ctx, x + shift, y + row, w, 1, row % 5 === 0 ? '#cbe7ff' : '#f4f6fa')
  }
}

function drawLift(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number): void {
  for (let i = 0; i < 28; i += 1) {
    pset(ctx, x + i, y + Math.floor(i * 0.7), '#3a3f4d')
  }
  const chair = (Math.floor(frame / 6) + x) % 20
  fill(ctx, x + chair, y + Math.floor(chair * 0.7) + 1, 3, 3, '#1d56b8')
}

function drawPine(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  fill(ctx, x + 2, y + 8, 2, 4, '#6d3a18')
  fill(ctx, x, y + 4, 6, 4, '#0f380f')
  fill(ctx, x + 1, y + 1, 4, 4, '#1f6b2a')
  fill(ctx, x + 2, y - 1, 2, 3, '#9bbc0f')
}

function drawChalet(ctx: CanvasRenderingContext2D, x: number, y: number, roof: string): void {
  fill(ctx, x, y + 4, 12, 8, '#f4e4c4')
  fill(ctx, x - 1, y + 2, 14, 3, roof)
  fill(ctx, x + 5, y + 7, 3, 5, '#6d3a18')
  fill(ctx, x + 2, y + 6, 2, 2, '#cbe7ff')
}
