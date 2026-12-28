import {
  SCENE_FLOW,
  SCENE_ORDER,
  type GameSnapshot,
  type SceneId,
  type TransitionKind,
} from './types'

export function createInitialGame(): GameSnapshot {
  return { scene: 'intro', transition: 'none' }
}

export function beginTransition(state: GameSnapshot, transition: TransitionKind): GameSnapshot {
  return { ...state, transition }
}

export function advanceScene(state: GameSnapshot): GameSnapshot {
  const next = SCENE_FLOW[state.scene]
  return {
    scene: next ?? state.scene,
    transition: state.transition,
  }
}

export function finishTransition(state: GameSnapshot): GameSnapshot {
  const next = SCENE_FLOW[state.scene]
  return {
    scene: next ?? state.scene,
    transition: 'none',
  }
}

export function clearTransition(state: GameSnapshot): GameSnapshot {
  return { ...state, transition: 'none' }
}

export function goToScene(scene: SceneId): GameSnapshot {
  return { scene, transition: 'none' }
}

export function goPreviousScene(state: GameSnapshot): GameSnapshot {
  const index = SCENE_ORDER.indexOf(state.scene)
  if (index <= 0) return { ...state, transition: 'none' }
  return { scene: SCENE_ORDER[index - 1], transition: 'none' }
}

export function replayQuest(): GameSnapshot {
  return createInitialGame()
}
