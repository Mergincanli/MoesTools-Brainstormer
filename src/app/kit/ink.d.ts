import type { Camera, Matrix4, Scene, ShaderMaterial, Texture, Vector3 } from 'three'

/** What every material of the kit shares: the sun, its shadow and the time. */
export const shared: { sun: { value: Vector3 }; sunMat: { value: Matrix4 }; sunMap: { value: Texture | null }; sunOn: { value: number }; time: { value: number } }
/** paint: the name of a paint in paint.js, or ten colours by the names of the surfaces. */
export function paintOf(paint: string | Record<string, string>): ShaderMaterial
export function repaint(mat: ShaderMaterial, paint: string | Record<string, string>): void
export function groundMat(colour?: string, strength?: number): ShaderMaterial
/** line: how thick the ink is, in pixels. */
interface Lines { line?: number; ink?: string }
/** A renderer that draws a scene in ink. */
export class Ink {
  constructor(canvas: HTMLCanvasElement)
  readonly canvas: HTMLCanvasElement
  /** How far around `around` the sun looks. */
  reach: number
  around: Vector3
  size(w: number, h: number): void
  draw(scene: Scene, camera: Camera, o?: Lines): void
  snap(scene: Scene, camera: Camera, size: number, o?: Lines): ImageData
}
