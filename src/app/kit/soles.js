// Soles for the feet of walkers: worn on every foot, so that they step along with it.
// k starts at the ankle, h above the ground. w is half the width of the foot. The toes point to +Z.
import { both, scaled } from './shape.js'
import { FEET } from './beasts.js'

/** The outline of a sole, wider than the foot: a shield, a wedge or a petal. */
const OUT = {
  soviet: w => both([[w * .95, -w * 1.5], [w * 1.35, -w * 1.1], [w * 1.35, w * 1.1], [w * .9, w * 1.95], [0, w * 2.1]]),
  allied: w => both([[w * .7, -w * 1.7], [w * 1.2, -w * 1.2], [w * 1.05, w * .2], [w * 1.4, w * 1.0], [w * .6, w * 2.3]]),
  empire: w => both([[w * .6, -w * 1.6], [w * 1.4, -w * .5], [w * 1.4, w * .8], [w * .62, w * 2.2], [0, w * 1.95]]),
}
const NAMES = { 'stomp-soles': 'stomp', 'silent-soles': 'felt' }
const soles = {
  /** A toothed plate under the foot that stamps: the unit stands higher on it. */
  stomp(k, side, w, h) {
    const p = OUT[side](w * 1.22), n = p.length, y = -h - .72 * w
    k.one(() => p.forEach(([x, z], i) => { const [a, b] = p[(i + 1) % n]; for (const t of [.2, .7]) k.at(x + (a - x) * t, y, z + (b - z) * t, () => k.lathe([[0, 0], [.1 * w, 0], [.3 * w, .34 * w], [0, .34 * w]], { n: 4, m: 'metal' })) }))
    k.at(0, y + .32 * w, 0, () => k.plate(p, .34 * w, { m: 'trim', b: .08 * w, low: true }))
    k.at(0, y + .64 * w, 0, () => k.plate(scaled(p, .86), .2 * w, { m: 'frame', b: .05 * w }))
  },
  /** Thick felt with a strap over the foot. */
  felt(k, side, w, h) {
    const p = OUT[side](w * 1.1), s = c => scaled(p, c), y = -h - .3 * w
    k.at(0, y, 0, () => k.loft([{ y: 0, p: s(.96) }, { y: .16 * w, p: s(1.06) }, { y: .44 * w, p: s(1.06) }, { y: .56 * w, p: s(.94) }], { m: 'accent', soft: true }))
    k.at(0, y + .56 * w, 0, () => k.plate(s(.9), .12 * w, { m: 'panel', b: .04 * w }))
    for (const z of [-.5, .75]) k.at(0, y + .3 * w, z * w, () => k.box(w * 2.86, .3 * w, .26 * w, { m: 'frame', b: .05 * w }))
  },
}
/** What a foot wears for a part, or nothing when the part does not go on feet. */
export const footwear = p => (FEET[p.draw] ? (k, side, w, h) => FEET[p.draw][side](k, w, h) : p.draw === 'wide' ? soles[NAMES[p.id]] : undefined)
