import type { Group, Object3D, ShaderMaterial } from 'three'

/** One place of the unit: its meshes and the paint they share. */
export interface RigPart { groups: Object3D[]; mat: ShaderMaterial }
/** One moment of a unit: t seconds, aim of the turret, roll driven, moving 0 to 1, kick 0 to 1 right after a shot, apart 0 to 1. */
export interface Pose { t?: number; aim?: number; roll?: number; moving?: number; kick?: number; apart?: number }
/** Draws a part with the pen `k`. The kit is plain JavaScript: docs/drawing-kit.md says what the pen can do. */
export type Draw = (k: never, ...more: never[]) => unknown

export class Rig {
  constructor(side: string, paint?: string)
  group: Group
  parts: Map<string, RigPart>
  add(tag: string, node: Object3D | null, draw: (k: never) => unknown): unknown
  dispose(): void
}
