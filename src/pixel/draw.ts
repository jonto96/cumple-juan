export function fill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

export function pset(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  fill(ctx, x, y, 1, 1, color)
}

export function rectOutline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  fill(ctx, x, y, w, 1, color)
  fill(ctx, x, y + h - 1, w, 1, color)
  fill(ctx, x, y, 1, h, color)
  fill(ctx, x + w - 1, y, 1, h, color)
}
