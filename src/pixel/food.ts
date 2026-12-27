import { fill, pset, rectOutline } from './draw'

export type FoodKind = 'croissants' | 'tortilla' | 'zumos' | 'cafe'

export function drawFood(ctx: CanvasRenderingContext2D, kind: FoodKind): void {
  ctx.clearRect(0, 0, 16, 16)
  if (kind === 'croissants') {
    fill(ctx, 4, 4, 8, 2, '#f6d08a')
    fill(ctx, 3, 6, 3, 3, '#f0b45a')
    fill(ctx, 10, 6, 3, 3, '#f0b45a')
    fill(ctx, 2, 8, 3, 4, '#d4893a')
    fill(ctx, 11, 8, 3, 4, '#d4893a')
    fill(ctx, 4, 11, 8, 3, '#e09a42')
    fill(ctx, 5, 12, 6, 1, '#f6d08a')
    pset(ctx, 6, 5, '#fff1c4')
    pset(ctx, 9, 5, '#fff1c4')
    rectOutline(ctx, 3, 4, 10, 2, '#7a4318')
    fill(ctx, 2, 8, 1, 4, '#7a4318')
    fill(ctx, 13, 8, 1, 4, '#7a4318')
    fill(ctx, 4, 13, 8, 1, '#7a4318')
    return
  }
  if (kind === 'tortilla') {
    fill(ctx, 3, 4, 10, 9, '#e2b84a')
    fill(ctx, 4, 5, 8, 7, '#f0d36a')
    fill(ctx, 5, 6, 6, 5, '#f6e08a')
    pset(ctx, 6, 7, '#c9842a')
    pset(ctx, 9, 8, '#c9842a')
    pset(ctx, 7, 9, '#8fbf4a')
    pset(ctx, 10, 7, '#d46a3a')
    rectOutline(ctx, 3, 4, 10, 9, '#8a5a18')
    return
  }
  if (kind === 'zumos') {
    fill(ctx, 5, 2, 6, 2, '#d9e6f2')
    fill(ctx, 5, 4, 6, 10, '#f08a28')
    fill(ctx, 6, 5, 4, 8, '#ffb347')
    fill(ctx, 6, 4, 4, 1, '#ffe08a')
    pset(ctx, 7, 7, '#fff3c4')
    rectOutline(ctx, 5, 2, 6, 12, '#7a3d10')
    return
  }
  fill(ctx, 4, 5, 8, 8, '#f4f0e6')
  fill(ctx, 5, 6, 6, 5, '#6b3a22')
  fill(ctx, 5, 6, 6, 1, '#8a5230')
  fill(ctx, 12, 7, 2, 4, '#f4f0e6')
  fill(ctx, 3, 13, 10, 2, '#d9d3c4')
  pset(ctx, 7, 3, '#c5c9d4')
  pset(ctx, 9, 2, '#c5c9d4')
  rectOutline(ctx, 4, 5, 8, 8, '#3a2418')
  pset(ctx, 14, 8, '#3a2418')
  pset(ctx, 14, 9, '#3a2418')
}
