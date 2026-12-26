import type { ShaderMaterial, Vector3 } from 'three'

/** The paint of the ground: colours, 0 snow, 1 sand or 2 grass, the sign in the middle (0 a star, 1 a ring of stars, 2 a blossom), and the size and the middle of the range. */
export interface Land { base: string; dark: string; light: string; pale: string; line: string; deep: string; kind: 0 | 1 | 2; mark: 0 | 1 | 2; field: [Vector3, Vector3] }
export function solidMat(): ShaderMaterial
export function ribbonMat(): ShaderMaterial
export function markMat(): ShaderMaterial
export function landMat(o: Land): ShaderMaterial
/** The kinds of marks on the ground, by number. */
export const MARKS: { disc: 0; ring: 1; tread: 2; scorch: 3; print: 4; aim: 5; pool: 6; slab: 7 }
