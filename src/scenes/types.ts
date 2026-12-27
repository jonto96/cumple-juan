export const SCENE_IDS = ['intro', 'candles', 'gourette', 'chapter2'] as const

export type SceneId = (typeof SCENE_IDS)[number]

export type TransitionKind = 'none' | 'cartridge' | 'birthday-snow' | 'chapter'

export type GameSnapshot = {
  scene: SceneId
  transition: TransitionKind
}

export const ACT1_FLOW: Record<SceneId, SceneId | null> = {
  intro: 'candles',
  candles: 'gourette',
  gourette: 'chapter2',
  chapter2: null,
}
