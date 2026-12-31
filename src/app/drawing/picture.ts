// A whole unit on a small canvas: for the cards of the board and the library.
import type { LibraryUnit } from '../data.ts'
import type { WorkshopData } from '../../core/workshop.ts'
import { drawUnit, PAINT } from './draw.ts'
import type { DrawnUnit, Side } from './types.ts'

const TRY = 260, TRY_SCALE = .55
/** How much of the canvas a unit of a size fills. */
const FILLS: Record<string, number> = { tiny: .62, small: .74, medium: .84 }
let trial: CanvasRenderingContext2D | null = null

/** Where the ink is on the trial canvas: shadows and beams of light do not count. */
function inkOf(g: CanvasRenderingContext2D): { x: number; y: number; w: number; h: number } {
  const px = g.getImageData(0, 0, TRY, TRY).data
  let left = TRY, right = 0, top = TRY, low = 0
  for (let y = 0; y < TRY; y++) for (let x = 0; x < TRY; x++) {
    if ((px[(y * TRY + x) * 4 + 3] ?? 0) <= 210) continue
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); low = Math.max(low, y)
  }
  return { x: (left + right) / 2, y: (top + low) / 2, w: Math.max(1, right - left + 1), h: Math.max(1, low - top + 1) }
}

/** Draws a unit in the middle of a canvas. It is drawn small once to measure it, so that nothing sticks out. */
export function drawWhole(canvas: HTMLCanvasElement, u: DrawnUnit, turn = -.4): void {
  const g = canvas.getContext('2d')
  trial ??= Object.assign(document.createElement('canvas'), { width: TRY, height: TRY }).getContext('2d', { willReadFrequently: true })
  if (!g || !trial) return
  const paint = (to: CanvasRenderingContext2D, x: number, y: number, k: number): void => {
    to.setTransform(1, 0, 0, 1, 0, 0)
    to.clearRect(0, 0, to.canvas.width, to.canvas.height)
    to.translate(x, y)
    to.scale(k, k)
    to.rotate(turn)
    drawUnit(to, u, { t: 1.3, aim: .2, moving: true })
  }
  paint(trial, TRY / 2, TRY / 2, TRY_SCALE)
  const ink = inkOf(trial), { width: w, height: h } = canvas
  const k = Math.min(w * .88 / ink.w, h * .88 / ink.h) * TRY_SCALE * (FILLS[u.size] ?? .93)
  paint(g, w / 2 - (ink.x - TRY / 2) / TRY_SCALE * k, h / 2 - (ink.y - TRY / 2) / TRY_SCALE * k, k)
}

const isSide = (s: string | undefined): s is Side => s !== undefined && s in PAINT
/** The paint of a researched unit: the side it fits best, or plain sand. */
export const sideOf = (u: LibraryUnit): Side => (isSide(u.sides[0]) ? u.sides[0] : 'dummy')
/** A real thing: only its own model shows it, in the colours of an army. */
export const realOf = (model: string, army: string): DrawnUnit => ({ side: 'dummy', shape: 'soviet', cls: 'vehicle', plan: 'hull-turret', base: 'tracks', size: 'medium', main: null, parts: [], model, army })
const SHAPES = ['soviet', 'allied', 'empire'] as const
/** A researched unit in our own drawing: its own model in kit/units if there is one, or else a shape from its class, body, size and guns. */
export function shapeOf(u: LibraryUnit, words: WorkshopData['words']): DrawnUnit {
  if (u.real) return realOf(u.real.model, u.real.army)
  const gun = (slot: string | undefined): string | null => { const w = slot ? u.guns.find(x => x.slot === slot) : u.guns[0]; return w ? words.families[w.family]?.draw ?? 'cannon' : null }
  const side = sideOf(u)
  return { side, ...(side === 'dummy' ? { shape: SHAPES[[...u.id].reduce((n, c) => n + c.charCodeAt(0), 0) % SHAPES.length] ?? 'soviet' } : {}), cls: u.class === 'naval' ? 'vehicle' : u.class, plan: u.plan, base: u.base, size: u.size, speed: u.speed, main: gun(undefined), second: gun('secondary'), twist: null, parts: [], model: u.id }
}
