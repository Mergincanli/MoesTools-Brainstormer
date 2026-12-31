// The real tanks, vehicles, guns and soldiers of World War II, by family. Each file holds the variants of one family, or of a few small ones:
// models['<variant>'] = { family, real: true, paint, paints, build }. docs/drawing-kit.md, "The real things of a war", tells how to draw one.
/** @type {Record<string, () => Promise<{ models: Record<string, any> }>>} */
export const FAMILIES = {
  'de-line-infantry': () => import('./de-line-infantry.js'),
  'de-pak-40': () => import('./de-guns.js'),
  'de-sdkfz-251': () => import('./de-sdkfz-251.js'),
  'de-tiger': () => import('./de-tiger.js'),
  'su-submachine-gunners': () => import('./su-submachine-gunners.js'),
  'uk-rifle-section': () => import('./uk-rifle-section.js'),
  'us-half-track': () => import('./us-half-track.js'),
  'us-jeep': () => import('./us-jeep.js'),
  'us-riflemen': () => import('./us-riflemen.js'),
  'us-sherman': () => import('./us-sherman.js'),
}
