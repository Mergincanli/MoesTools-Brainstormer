import type { Box3, Object3D } from 'three'
import type { DrawnUnit, Flavour } from '../drawing/types.ts'
import type { Draw, Pose, Rig } from './rig.js'

/** A gun on a unit. mouth: where its barrels end, in the gun's own frame. */
export interface RigGun { group: Object3D; mouth?: [number, number, number][] }
export interface UnitRig extends Rig { turret?: Object3D; main?: RigGun; second?: RigGun; pose(o?: Pose): void; box(exact?: boolean): Box3; /** The feet of what walks: the joints of its soles. */ soles?: Object3D[] }
/** By the names in data/workshop: a weapon family's picture, a part's picture, and a body plan (with the side in front of it where the sides differ). */
export const weapons: Partial<Record<string, Draw>>
export const parts: Partial<Record<string, Draw>>
export const bodies: Partial<Record<string, Draw>>
export const drives: Partial<Record<string, Draw>>
/** paint: other colours than its own: a name in paint.js, or ten colours by the names of the surfaces. plain: the paint of a unit with no colours of its own, instead of its side's. */
export function makeUnit(u: DrawnUnit & { side: Flavour }, o?: { paint?: string | Record<string, string>; plain?: string }): UnitRig
