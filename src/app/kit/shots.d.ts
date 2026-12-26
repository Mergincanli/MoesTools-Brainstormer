import type { BufferGeometry } from 'three'

export type ShapeName = 'puff' | 'ball' | 'orb' | 'star' | 'spark' | 'chunk' | 'shard' | 'shell' | 'dart' | 'rocket' | 'bomb' | 'flake' | 'drop' | 'casing' | 'mite' | 'leaf' | 'mine'
/** The small shapes that fly on the test range. */
export const shapes: Record<ShapeName, () => BufferGeometry>
