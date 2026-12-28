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
  'finale-albums',
  'finale-letter',
  'finale-summary',
] as const

export type SceneId = (typeof SCENE_IDS)[number]

export type TransitionKind = 'none' | 'cartridge' | 'birthday-snow' | 'chapter'

export type GameSnapshot = {
  scene: SceneId
  transition: TransitionKind
}

export const SCENE_ORDER: readonly SceneId[] = SCENE_IDS

export const SCENE_FLOW: Record<SceneId, SceneId | null> = {
  intro: 'candles',
  candles: 'gourette',
  gourette: 'car',
  car: 'hotel',
  hotel: 'breakfast',
  breakfast: 'forfaits',
  forfaits: 'rental',
  rental: 'descent',
  descent: 'finale-albums',
  'finale-albums': 'finale-letter',
  'finale-letter': 'finale-summary',
  'finale-summary': null,
}

export const SCENE_SHORTCUTS: { id: SceneId; label: string }[] = [
  { id: 'intro', label: 'Intro' },
  { id: 'candles', label: 'Velas' },
  { id: 'gourette', label: 'Mapa Gourette' },
  { id: 'car', label: 'Coche y Radio' },
  { id: 'hotel', label: 'Hotel' },
  { id: 'breakfast', label: 'Desayuno' },
  { id: 'forfaits', label: 'Forfaits' },
  { id: 'rental', label: 'Alquiler' },
  { id: 'descent', label: 'Bajada esquí' },
  { id: 'finale-albums', label: 'Álbumes' },
  { id: 'finale-letter', label: 'Carta' },
]
