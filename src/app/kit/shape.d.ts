import type { BufferGeometry } from 'three'

/** The pen that draws a part. The kit is plain JavaScript: docs/drawing-kit.md says what it can do. */
export class Kit { done(): Record<string, { geo: BufferGeometry; pivot: [number, number, number] } | undefined> }
