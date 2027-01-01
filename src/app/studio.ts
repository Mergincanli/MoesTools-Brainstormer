// The one stage of the app, and what it can make a small picture of. The stage is null until the drawings are loaded, and
// it stays null in a browser without 3D.
import type { DrawnUnit } from './drawing/types.ts'
import { fetchModel, models } from './kit/units/index.js'
import type { Stage } from './stage.ts'

export const studio: { stage: Stage | null } = { stage: null }

/** Something to picture: a whole unit, or one place of it: 'body', 'movement', 'action' for the main gun, or a slot. */
export interface What { of: DrawnUnit; at?: string | undefined }

const drawnParts = (u: DrawnUnit): string[][] => u.parts.filter(p => p.kind !== 'twist').map(p => [p.at, p.draw, p.id, p.barrel ?? ''])
/** The same for two pictures that look the same. */
export function nameOf({ of: u, at }: What): string {
  const me = [u.side, u.shape], shape = [u.cls, u.plan, u.base]
  if (!at) return JSON.stringify([me, shape, u.size, u.main, u.second, drawnParts(u), u.model, u.army])
  if (at === 'body' || at === 'movement') return JSON.stringify([me, shape, at])
  if (at === 'action' || at === 'secondary') return JSON.stringify([me, at === 'action' ? u.main : u.second])
  return JSON.stringify([me, shape, drawnParts(u).find(p => p[0] === at)])
}

/** Brings in the model of a unit, and then calls back, also when it did not come. */
export function withModel(u: DrawnUnit, then: () => void): void {
  const wait = fetchModel(u.model)
  if (wait) void wait.catch((e: unknown) => console.error(e)).then(then)
  else then()
}
/** Is this a real thing that cannot be shown? It has no model yet, or the browser has no 3D. Any other unit still has a shape from its class and guns. */
export const isBare = (u: DrawnUnit): boolean => u.army !== undefined && (!studio.stage || !models[u.model ?? ''])
