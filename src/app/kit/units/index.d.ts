import type { Rig } from '../rig.js'

/** A model of one researched unit: its own colours, and what puts it together. */
export interface Model {
  paint: Record<string, string>
  /** Other colours for some armies: only the ones that differ. */
  paints?: Record<string, Record<string, string>>
  /** Drawn at its real size next to the others of its kind, so the size of the unit does not count. */
  real?: boolean
  /** The family of a real thing. */
  family?: string
  build(rig: Rig, u: object): unknown
}
/** The models that are in, by the unit's id in the library. */
export const models: Record<string, Model>
/** Brings in the model of a unit: null when there is nothing to wait for. */
export function fetchModel(id: string | undefined): Promise<void> | null
/** Brings in all of them. */
export function fetchModels(): Promise<unknown>
