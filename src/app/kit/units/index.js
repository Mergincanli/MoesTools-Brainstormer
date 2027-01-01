// Units with a model of their own, by their id in the library: one file for each game or faction. Each model stays close to the real unit:
// its outline, its main parts and its colours. It is drawn anew with our own pen, never copied piece by piece. docs/drawing-kit.md tells how.
// A file comes in when the first unit of it is pictured, so the app does not wait for all of them.
import { FAMILIES } from './ww2/index.js'

/** By the start of an id: a file, or a few. The real things of World War II go by family: ww2/<family>/<variant>. */
const FILES = {
  ...Object.fromEntries(Object.entries(FAMILIES).map(([f, get]) => [`ww2/${f}/`, () => get().then(m => ({ models: Object.fromEntries(Object.entries(m.models).filter(([, x]) => x.family === f).map(([id, x]) => [`ww2/${f}/${id}`, x])) }))])),
  'cnc-td.': () => import('./cnc-td.js'),
  'cnc3.': () => import('./cnc3.js'),
  'cnc4.': () => import('./cnc4.js'),
  'dow1.': () => import('./dow1.js'),
  'generals.': () => import('./generals.js'),
  'hw1.': () => import('./hw1.js'),
  'hw2.': () => import('./hw2.js'),
  'iron-harvest.': () => import('./iron-harvest.js'),
  'mechwarrior.': () => import('./mechwarrior.js'),
  'pa.': () => import('./pa.js'),
  'ra1.': () => import('./ra1.js'),
  'ra2.': () => import('./ra2.js'),
  'ra3.': () => import('./ra3.js'),
  'renegade.': () => import('./renegade.js'),
  'sc2.protoss.': () => Promise.all([import('./sc2-protoss.js'), import('./sc2-protoss-ground.js')]),
  'sc2.terran.': () => Promise.all([import('./sc2-terran.js'), import('./sc2-terran-ground.js'), import('./sc2-terran-foot.js'), import('./sc2-terran-air.js')]),
  'sc2.zerg.': () => Promise.all([import('./sc2-zerg.js'), import('./sc2-zerg-air.js')]),
  'supcom.': () => import('./supcom.js'),
  'tempest-rising.': () => import('./tempest-rising.js'),
  'uaw.': () => import('./uaw.js'),
}
/** The models that are in, by unit. @type {Record<string, { paint: Record<string, string>, build: (rig: object, u: object) => unknown }>} */
export const models = {}
const files = new Map()

/** Brings in the model of a unit: null when there is nothing to wait for. */
export function fetchModel(id) {
  const start = Object.keys(FILES).find(x => id?.startsWith(x)), had = files.get(start)
  if (!start || had === true) return null
  if (had) return had
  const coming = FILES[start]().then(m => { Object.assign(models, ...[m].flat().map(x => x.models)); files.set(start, true) }, e => { files.delete(start); throw e })
  files.set(start, coming)
  return coming
}
/** Brings in all of them. */
export const fetchModels = () => Promise.all(Object.keys(FILES).map(fetchModel))
