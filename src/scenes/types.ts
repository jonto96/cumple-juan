export const SCENE_IDS = [
  'intro',
  'candles',
  'gourette',
  'car',
  'hotel',
  'breakfast',
  'forfaits',
  'rental',
  'descent',
  'finale',
] as const

export type SceneId = (typeof SCENE_IDS)[number]

export type TransitionKind = 'none' | 'cartridge' | 'birthday-snow' | 'chapter'

export type GameSnapshot = {
  scene: SceneId
  transition: TransitionKind
}

export const SCENE_FLOW: Record<SceneId, SceneId | null> = {
  intro: 'candles',
  candles: 'gourette',
  gourette: 'car',
  car: 'hotel',
  hotel: 'breakfast',
  breakfast: 'forfaits',
  forfaits: 'rental',
  rental: 'descent',
  descent: 'finale',
  finale: null,
}
