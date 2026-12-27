import { useEffect, useRef } from 'react'
import { drawFood, type FoodKind } from '../pixel/food'

type FoodSpriteProps = {
  kind: FoodKind
}

export function FoodSprite({ kind }: FoodSpriteProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    drawFood(ctx, kind)
  }, [kind])

  return <canvas ref={ref} className="food-sprite" width={16} height={16} aria-hidden="true" />
}
