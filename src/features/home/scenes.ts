/**
 * Order of the full-screen scenes on the home page. The scene counter ("03 — 13") and the
 * dot navigation both read it, so adding or moving a scene is a one-line change here.
 */
export const SCENE_IDS = [
  'start',
  'tools',
  'connections',
  'premium',
  'how',
  'value',
  'topics',
  'preview',
  'summary',
  'digital',
  'mirror',
  'pricing',
  'knowledge',
] as const

export type SceneId = (typeof SCENE_IDS)[number]

/** Number of scenes on the home page (the hero is scene 1). */
export const SCENES = SCENE_IDS.length

/** 1-based position of a scene. */
export const sceneNo = (id: SceneId) => SCENE_IDS.indexOf(id) + 1
