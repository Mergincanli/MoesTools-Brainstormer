// The 3D model of a unit, from what the screens know about it.
import { makeUnit, type UnitRig } from '../kit/unit.js'
import type { DrawnUnit, Flavour } from './types.ts'

/** A unit without a side has the shapes of the side it borrows, painted in sand. A twist is no part: it has no shape. */
export function build(u: DrawnUnit, paint?: string | Record<string, string>): UnitRig {
  const side: Flavour = u.side === 'dummy' ? u.shape ?? 'soviet' : u.side
  return makeUnit({ ...u, side, parts: u.parts.filter(p => p.kind !== 'twist') }, paint ? { paint } : u.side === 'dummy' ? { paint: 'sand' } : {})
}
