import type { Flavour } from '../drawing/types.ts'
import type { Land } from './blaze.js'
import type { Draw } from './rig.js'

/** Everything of one side's test range. land-soviet.js says what each piece is. */
export interface Place {
  land: Omit<Land, 'field'>
  targets: string | Record<string, string>
  dust: readonly string[]
  track: string
  paints: { built: Record<string, string>; grown: Record<string, string> }
  wall: Draw; block: Draw; edge: Draw
  trees: Draw[]; small: Draw[]
  crate: Draw; barrel: Draw
  far: { at: [number, number]; turn?: number; scale?: number; draw: Draw; paint?: 'built' | 'grown' }[]
}
export const lands: Record<Flavour, Place>
