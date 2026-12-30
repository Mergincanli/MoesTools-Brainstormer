// Red Alert 2 and Yuri's Revenge: soldiers of three sides, and machines of olive steel (Soviets), pale lavender and blue (Allies) and bone with purple (Yuri).
import { rect, oval, both, scaled } from '../shape.js'
import { ball, dome, fin, hoop, hull, sec, skin, lerp } from '../forms.js'
import { afloat, hand, fist, spinner, tracks, trooper, tyre, wheels } from '../frames.js'
import { cover, form, hide, limb, on, taper } from '../beasts.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
export const front = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, 0, 0])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
export const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .1, ...o })
export const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))
/** Rings of an oval that stand on each other: [y, half width, half depth, z, worn edge]. */
export const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 14), 1, 1, 0, z), hi })), { soft: true, ...o })

// ---------------------------------------------------------------- what a person wears
/** The bones of a man in cloth. */
export const MAN = { scale: .3, hip: [.9, 4.55], a: 1.98, b: 1.92, h: .85, foot: [1.4, 1.0, -.8], waist: 4.95, neck: 3.1, headZ: .12, shoulder: [2.0, 2.6, 0], arm: [1.95, 1.95], chest: .32, stride: 5.2, lift: .7, toe: 2 }
/** Cloth around a limb or a body, from its joint down: [how far down, forward, half width, front, back, squareness]. Returns the skin, to lay things on. */
export const cloth = (k, rows, o = {}) => { const S = limb(rows); hide(k, S, { m: 'main', n: 14, seg: 2, ...o }); return S }
/** Large patches of another colour on it: [along, around (0 is the front), half length, half width in radians]. */
export const spots = (k, S, list, m, h = .05) => list.forEach(([u, v, du, dv], i) => { const w = q => Math.max(.16, Math.sqrt(1 - Math.abs(q * 2 - 1) ** 2.2)) * (1 + .2 * Math.sin(q * 8 + i * 2)); cover(k, S, { u: [q => u - du * w(q), q => u + du * w(1 - q)], v: [v - dv, v + dv], h, m, b: .02, na: 2, nb: 5, sink: .04, worn: false }) })
/** A band around it. */
export const band = (k, S, u, w, m, h = .09) => cover(k, S, { u: [u - w, u + w], v: [0, PI * 2 - .001], h, m, b: .03, na: 1, nb: 16, sink: .06 })
/** A boot below the ankle: w half wide, l long. */
export function boot(k, h, { m = 'frame', sole = 'rubber', cap = m, w = .62, l = 1.55, back = -.82 } = {}) {
  const p = both([[w * .7, back], [w * .92, back * .5], [w * .86, .1], [w * 1.04, l * .5], [w * .9, l * .82], [w * .4, l]])
  k.loft([{ y: -h, p: scaled(p, 1.06) }, { y: -h + .2, p: scaled(p, 1.1) }], { m: sole })
  k.loft([{ y: -h + .18, p }, { y: -h + .44, p }, { y: -h * .3, p: scaled(p, .92, .7, 0, -.12) }, { y: .12, p: scaled(p, .84, .52, 0, -.2), hi: true }], { m, soft: true })
  k.loft([{ y: -h + .16, p: scaled(p, 1.05, .46, 0, l * .54) }, { y: -h + .42, p: scaled(p, 1.0, .44, 0, l * .53) }, { y: -h + .66, p: scaled(p, .66, .3, 0, l * .46), hi: true }], { m: cap, soft: true })
}
/** A face: chin, cheeks, nose, eyes under brows. */
export function face(k, { skin: m = 'accent', brow = 'rubber', eye = 'ink', fine = false } = {}) {
  const f = fine ? .84 : 1
  stack(k, [[-.45, .56 * f, .6 * f, -.08], [.5, .5 * f, .56 * f, -.02]], { m })
  k.one(() => { stack(k, [[.2, .26, .3, .4], [.34, .46, .54, .26], [.7, .68, .8, .1], [1.15, .77, .9, .02], [1.6, .74, .88, -.03], [1.9, .5, .62, -.06]], { m, n: 16 })
    k.at(0, .98, .9, () => k.loft([{ y: -.2, p: both([[.17 * f, -.1], [.15 * f, .2 * f], [0, .26 * f]]) }, { y: .3, p: both([[.08, -.1], [.06, .04], [0, .06]]) }], { m })) })
  if (fine) k.mirror(() => { k.at(.31, 1.1, .85, () => { k.box(.25, .15, .1, { m: 'glow', b: .02 }); k.at(-.01, 0, .05, () => k.box(.13, .15, .06, { m: eye, b: .02 })); k.at(.02, .1, .04, () => k.box(.32, .06, .1, { m: eye, b: 0 })) }, [0, .34, .06]); k.at(.33, 1.32, .84, () => k.box(.36, .07, .12, { m: brow, b: .02 }), [0, .34, -.12]) })
  else k.mirror(() => { k.at(.3, 1.12, .84, () => k.box(.2, .13, .12, { m: eye, b: .03 }), [0, .34, 0]); k.at(.34, 1.36, .84, () => k.box(.42, .11, .16, { m: brow, b: .04 }), [0, .34, -.08]) })
}
/** A bare hand, or a glove of thin leather. */
export const palm = (m, s = .74) => ({ hand: k => hand(k, { m, back: null, k: s }), fist: k => fist(k, { m, back: null, k: s }) })
const rows = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0))
/** A hose with ribs. */
export const hose = (k, pts, r, { m = 'metal', rib = 'frame', n = 10, step = 5 } = {}) => {
  k.tube(pts, r * .84, { m: rib, step })
  const S = pts.length - 1, at = t => { const i = Math.min(S - 1, Math.floor(t * S)), f = t * S - i, a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] ?? c; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }
  k.one(() => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.tube([at(Math.max(0, t - .3 / n)), at(Math.min(1, t + .3 / n))], r, { m, step: 1 }) } })
}

// ---------------------------------------------------------------- Boris: a fur hat with a gold badge, a black beard, a red jersey under a camouflage coat, brown boots, and the rifle with its bent magazine
const boris = {
  ...palm('accent'),
  bones: { ...MAN, chest: .3, look: -.22 },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .84, .9, .86], [.6, 0, .98, 1.02, .98], [a, .02, .84, .9, .84]]); spots(k, S, [[.7, 1.2, .34, .75], [1.35, -.5, .34, .7]], 'panel') },
  shin(k, b) {
    const S = cloth(k, [[-.25, .02, .84, .9, .84], [.35, .04, .96, 1.02, .92], [.72, .02, .74, .78, .74]]); spots(k, S, [[.8, .5, .4, .7]], 'panel')
    stack(k, [[-1.02, .7, .74], [-.92, .78, .82], [-.7, .76, .8]], { m: 'trim' })
    stack(k, [[-b - .2, .62, .68, -.04], [-1.4, .64, .68], [-.98, .72, .76, 0], [-.92, .66, .7, 0, true]], { m: 'frame' })
  },
  boot(k, h) { boot(k, h, { m: 'frame', w: .7, l: 1.7 }) },
  pelvis(k) {
    const S = cloth(k, [[-.3, 0, 1.5, 1.08, 1.04], [.4, 0, 1.6, 1.2, 1.12], [1.1, 0, 1.8, 1.36, 1.26], [1.5, 0, 1.86, 1.4, 1.3]], { n: 18 })
    spots(k, S, [[1.7, 1.5, .8, .34], [1.8, -.2, .6, .2], [1.5, -1.5, .8, .3], [1.4, 2.7, .8, .4]], 'panel')
    stack(k, [[-.12, 1.6, 1.18], [-.06, 1.66, 1.24], [.36, 1.66, 1.24], [.42, 1.6, 1.18, 0, true]], { m: 'frame', n: 18 })
    k.at(0, .15, 1.22, () => k.box(.66, .52, .22, { m: 'glow', b: .06 }))
    k.mirror(() => { k.at(1.12, .02, 1.02, () => k.box(.62, .72, .5, { m: 'frame', b: .1 }), [0, .5, 0]); k.at(1.62, -.02, .25, () => k.box(.5, .66, .7, { m: 'frame', b: .1 })) })
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .7, .6, .6], [-2.98, 0, 1.5, .92, .9], [-2.5, 0, 1.9, 1.2, 1.12], [-1.6, 0, 1.84, 1.3, 1.16], [-.7, 0, 1.6, 1.18, 1.06], [0, 0, 1.48, 1.08, 1.02]], { n: 20 })
    spots(k, S, [[3.6, 1.0, .5, .3], [2.6, -1.1, .5, .3], [3.9, -.6, .4, .24], [3, 2.6, .8, .5]], 'panel')
    // the red jersey in the open coat, with a thick rolled collar, and the lapels beside it
    front(k, 0, 2.9, .98, () => k.plate([[-.72, -.1], [.72, -.1], [.1, 1.7], [-.1, 1.7]], .3, { m: 'trim', b: .05 }), -.14)
    k.lathe([[.62, 2.75], [.82, 2.85], [.84, 3.1], [.74, 3.3], [.58, 3.34]], { n: 16, m: 'trim', soft: true })
    k.mirror(() => front(k, .5, 2.86, 1.14, () => k.at(0, 0, 0, () => k.plate([[-.1, -.3], [.62, -.16], [.8, .5], [.4, .62], [-.4, 1.75], [-.5, 1.5]], .24, { m: 'main', b: .07 })), -.14))
    // straps over the shoulders with pouches on them
    k.mirror(() => { cover(k, S, { u: [.95, 4.9], v: [.72, .98], h: .16, m: 'frame', b: .04, na: 6, nb: 1 }); k.at(1.22, 1.2, 1.12, () => k.box(.62, .82, .42, { m: 'frame', b: .1 }), [0, .42, 0]) })
  },
  back(k) { k.at(0, 1.6, -1.65, () => { block(k, 2.3, 2.5, 1.1, 'frame', { c: .3, y: -1.35 }); k.at(0, 1.4, -.05, () => k.lathe([[0, -1.5], [.42, -1.5], [.52, -1.36], [.52, 1.36], [.42, 1.5], [0, 1.5]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] })); k.mirror(() => k.at(.7, -.5, -.6, () => k.box(.8, 1.0, .4, { m: 'frame', b: .1 }))) }) },
  head(k) {
    face(k)
    // the beard goes from ear to ear and hangs over the collar
    stack(k, [[-.42, .22, .16, .62], [-.2, .46, .4, .5], [.1, .66, .64, .34], [.4, .8, .86, .18], [.6, .8, .86, .12], [.66, .74, .78, .1]], { m: 'rubber', n: 16 })
    k.mirror(() => { k.at(.22, .72, .98, () => k.box(.56, .24, .26, { m: 'rubber', b: .08 }), [0, .3, -.3]); k.at(.73, .95, .18, () => k.box(.16, .8, .42, { m: 'rubber', b: .05 }), [-.1, 0, 0]) })
    // dark hair shows under the hat, behind the ears
    stack(k, [[.5, .56, .5, -.3], [.62, .74, .66, -.28], [1.2, .82, .76, -.24], [1.62, .8, .78, -.2]], { m: 'rubber', n: 16 })
    // the hat: a wide roll of fur, a high flap in front with the badge on it
    stack(k, [[1.5, .88, 1.0, -.08], [1.62, 1.02, 1.14, -.08], [2.06, 1.08, 1.2, -.1], [2.28, .98, 1.08, -.1], [2.42, .8, .9, -.1, true]], { m: 'metal', n: 18 })
    k.at(0, 1.56, .94, () => front(k, 0, .92, -.06, () => k.plate(both([[.66, 0], [.86, .3], [.84, .86], [.6, .98]]), .36, { m: 'metal', b: .12 }), .1))
    k.at(0, 2.04, 1.26, () => { k.lathe([[.32, 0], [.32, .06], [.24, .12], [0, .12]], { axis: 'z', n: 12, m: 'glow', hi: [1] }); k.at(0, 0, .1, () => k.lathe([[.15, 0], [.12, .06], [0, .07]], { axis: 'z', n: 5, m: 'trim' })) }, [-.1, 0, 0])
    k.mirror(() => k.at(.98, 1.84, -.12, () => k.box(.3, .8, 1.0, { m: 'metal', b: .12 }), [0, 0, .06]))
  },
  pad() {},
  upper(k, a) { const S = cloth(k, [[-.35, 0, .64, .7, .7], [.1, 0, .86, .88, .86], [a * .6, 0, .84, .88, .84], [a, 0, .74, .78, .76]]); spots(k, S, [[1.4, PI + .6, .5, .7]], 'panel') },
  fore(k, b) {
    const S = cloth(k, [[-.2, 0, .72, .76, .76], [.5, 0, .8, .84, .8], [b - .55, 0, .66, .7, .68]]); spots(k, S, [[1.1, PI, .4, .8]], 'panel')
    stack(k, [[-b + .3, .58, .6], [-b + .4, .68, .7], [-b + .66, .66, .68]], { m: 'trim' })
  },
}
/** The rifle: wood at both ends, steel between, the magazine bent like a sickle. */
const ak = k => {
  slice(k, [[-.55, .3], [-.55, -.22], [-1.5, -.42], [-3.0, -.86], [-3.05, .02], [-1.6, .16]], .5, { m: 'glass' })
  slice(k, [[-.65, .34], [.0, .5], [1.5, .5], [1.6, -.12], [-.65, -.18]], .62, { m: 'ink', b: .08 })
  slice(k, [[-.7, .3], [-.1, .44], [1.55, .46], [1.62, -.08], [-.7, -.14]], .7, { m: 'rubber', b: .1 })
  k.at(0, .52, .5, () => k.box(.4, .16, 1.9, { m: 'panel', b: .05 }))
  k.at(0, -.5, -.02, () => k.box(.38, .9, .46, { m: 'glass', b: .1 }), [.3, 0, 0])
  slice(k, [[.75, -.05], [1.35, -.05], [1.5, -.7], [1.85, -1.35], [2.4, -1.85], [1.95, -2.2], [1.35, -1.65], [.95, -.9]], .46, { m: 'rubber', b: .1 })
  k.at(0, .1, 2.5, () => k.box(.66, .58, 1.7, { m: 'glass', b: .16 })); k.at(0, .46, 2.45, () => k.box(.44, .22, 1.5, { m: 'glass', b: .08 }))
  k.rod(.17, 2.3, { m: 'rubber' }); k.at(0, .16, 3.2, () => { k.lathe([[.17, 0], [.17, 1.6], [.27, 1.64], [.27, 2.1], [.18, 2.16], [.12, 2.16], [.12, 1.9], [0, 1.9]], { axis: 'z', n: 10, m: 'rubber' }); k.at(0, .3, .1, () => k.lathe([[0, 0], [.14, 0], [.14, .7], [0, .74]], { axis: 'z', n: 8, m: 'rubber' })) })
  k.at(0, .42, 4.6, () => slice(k, [[-.2, -.3], [.2, -.3], [.1, .3], [-.1, .3]], .2, { m: 'rubber', b: .04 }))
}
models['ra2.soviet.boris'] = { paint: { main: '#9a9358', panel: '#4c5a34', trim: '#cc2f26', frame: '#7a5238', metal: '#5e4431', rubber: '#2e2a2b', glow: '#f5c43a', accent: '#e8ae84', ink: '#15100e', glass: '#c67a38' }, build: (rig, u) => trooper(rig, u, boris, { two: { at: [-1.0, .7, 1.75], rot: [.03, .36, 0], draw: ak, grip: [0, -.5, -.05], grip2: [0, -.1, 2.4], mouth: [[0, .16, 5.4]] } }) }

// ---------------------------------------------------------------- Chrono Legionnaire: a white suit with a black mask, half a disc behind each shoulder, and a hip gun that ends in four claws around a ball of light
const chrono = {
  ...palm('main', .78),
  bones: { ...MAN, chest: .36, foot: [1.75, 1.15, -.95] },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .82, .88, .86], [.6, 0, .92, .96, .92], [a, .02, .7, .76, .7]]); band(k, S, .72, .16, 'rubber'); k.at(.95, -.45, .1, () => k.box(.3, .6, .6, { m: 'rubber', b: .08 })) },
  shin(k, b) {
    cloth(k, [[-.2, .02, .72, .78, .7], [.4, 0, .72, .76, .74], [b, 0, .5, .54, .56]])
    // a greave that is higher in front, with a round bolt at each side
    stack(k, [[-b - .1, .62, .68, -.02], [-1.1, .76, .8], [-.35, .88, .9, .02], [-.22, .82, .84, .02, true]], { m: 'main' })
    front(k, 0, .22, .62, () => k.plate(both([[.4, -.25], [.66, .1], [.6, 1.0], [.42, 1.75]]), .42, { m: 'trim', b: .12 }), -.07)
    k.at(.8, -.42, -.05, () => k.lathe([[.3, 0], [.3, .14], [.2, .2], [0, .2]], { axis: 'x', n: 12, m: 'trim', hi: [1] }))
  },
  boot(k, h) { boot(k, h, { m: 'main', w: .7, l: 1.75 }); for (const [y, z, r] of [[-.3, .55, .5], [-.46, 1.0, .28]]) k.at(0, y, z, () => k.box(1.16, .16, .22, { m: 'rubber', b: .04 }), [r, 0, 0]) },
  pelvis(k) { cloth(k, [[-.4, 0, 1.36, 1.0, .96], [.3, 0, 1.46, 1.06, 1.06], [.8, 0, 1.2, .96, 1.0], [1.15, 0, .6, .7, .7]], { n: 16 }); stack(k, [[.02, 1.48, 1.08], [.1, 1.54, 1.14], [.4, 1.5, 1.1]], { m: 'rubber' }); front(k, 0, .0, .98, () => k.plate(both([[.5, 0], [.36, .7], [0, 1.0]]), .26, { m: 'metal', b: .08 }), .16) },
  torso(k) {
    cloth(k, [[-3.2, 0, .8, .66, .66], [-2.9, 0, 1.6, .95, .92], [-2.4, 0, 1.9, 1.2, 1.1], [-1.4, 0, 1.7, 1.2, 1.1], [-.5, 0, 1.42, 1.04, 1.0], [.1, 0, 1.38, 1.0, .98]], { n: 20, m: 'main' })
    // the black collar and the breastplate cut out around it, slots at both sides
    k.lathe([[.6, 3.4], [.76, 3.3], [.98, 2.9], [1.0, 2.7]], { n: 16, m: 'rubber', soft: true })
    front(k, 0, 2.98, .96, () => k.plate(both([[1.0, -.1], [1.62, .25], [1.66, 1.2], [1.2, 2.1], [.5, 2.5]]), .42, { m: 'main', b: .14 }), -.12)
    front(k, 0, 2.98, 1.36, () => k.plate(both([[.86, -.12], [.7, .5], [0, .86]]), .1, { m: 'rubber', b: 0 }), -.12)
    k.mirror(() => front(k, 1.24, 2.62, 1.36, () => k.one(() => { for (const z of [0, .24, .48]) k.at(0, 0, z, () => k.box(.52, .1, .13, { m: 'ink', b: 0 }), [0, -.2, 0]) }), -.12))
    // the strap that carries the gun, across the breast
    skin(k, [[[-1.75, 3.0, .7], [-1.35, 3.2, .7], [-1.35, 3.2, 1.16], [-1.75, 3.0, 1.16]], [[-1.2, 2.3, 1.2], [-.8, 2.54, 1.2], [-.8, 2.54, 1.74], [-1.2, 2.3, 1.74]], [[.7, .6, 1.0], [1.1, .86, 1.0], [1.1, .86, 1.66], [.7, .6, 1.66]], [[1.15, .2, .7], [1.55, .44, .7], [1.55, .44, 1.2], [1.15, .2, 1.2]]], { m: 'rubber' })
  },
  back(k) {
    // the chrono pack: half a disc behind each shoulder, holes along its straight edge
    k.at(0, 1.9, -1.5, () => block(k, 1.7, 2.6, 1.1, 'metal', { c: .3, y: -1.3 }))
    k.mirror(() => k.at(.98, 2.6, -1.5, () => {
      const D = (r, d = 0) => [[d, -r], ...rows(9, (i, t) => [d + Math.sin(t * PI) * r * .86, -Math.cos(t * PI) * r]).slice(1, -1), [d, r]]
      front(k, 0, 0, 0, () => { k.at(0, -.3, 0, () => k.plate(D(2.55), .5, { m: 'metal', b: .14, low: true })); k.at(0, .1, 0, () => k.plate(D(2.2, .1), .24, { m: 'panel', b: .1 })); k.at(0, .32, 0, () => { k.plate([[.1, -1.9], [.62, -1.7], [.86, -.6], [.86, .6], [.62, 1.7], [.1, 1.9]], .16, { m: 'main', b: .06 }); for (const [z, s] of [[-1.05, 1], [1.05, -1]]) k.at(.44, .14, z, () => k.plate([[-.18, -.42 * s], [.22, .3 * s], [-.18, .3 * s]], .06, { m: 'ink', b: 0 })); k.at(.44, .14, 0, () => k.lathe([[.24, 0], [.24, .08], [0, .1]], { n: 10, m: 'glow' })) }) })
    }, [-.16, .3, -.1]))
  },
  head(k) {
    stack(k, [[-.4, .6, .62, -.08], [.5, .56, .6, -.02]], { m: 'rubber' })
    stack(k, [[.2, .4, .46, .24], [.5, .66, .74, .14], [1.0, .78, .88, .04], [1.4, .78, .88, 0]], { m: 'rubber', n: 16 })
    // the helmet, down to the ears, with a rim over the visor
    k.at(0, 1.3, -.08, () => k.at(0, 0, 0, () => dome(k, 1.06, 1.12, { m: 'main', n: 22 }), [0, 0, 0], [1, 1, 1.12]))
    skin(k, rows(9, (i, t) => { const a = PI * .62 + t * PI * .76, s = Math.sin(a), c = Math.cos(a); return [[s * .9, .5, c * 1.0 - .05], [s * 1.08, .5, c * 1.2 - .08], [s * 1.06, 1.26, c * 1.18 - .08], [s * .9, 1.26, c * 1.0 - .05]] }), { m: 'main', soft: true })
    k.at(0, 1.34, -.08, () => k.at(0, 0, 0, () => k.lathe([[1.0, -.08], [1.14, -.06], [1.14, .1], [1.04, .14]], { n: 22, m: 'metal', hi: [2] }), [0, 0, 0], [1, 1, 1.12]))
    front(k, 0, 2.02, .74, () => k.plate(both([[.4, -.2], [.12, 0], [.1, .42], [0, .5]]), .2, { m: 'panel', b: .04 }), -.62)
    // the wide visor and the mask with its two drums
    skin(k, rows(9, (i, t) => { const a = (t - .5) * PI * .92, s = Math.sin(a), c = Math.cos(a); return [[s * .7, .72, c * .84], [s * .98, .72, c * 1.12], [s * 1.08, 1.3, c * 1.22], [s * .8, 1.3, c * .9]] }), { m: 'glass', soft: true })
    k.at(0, .5, .84, () => { k.box(.6, .52, .5, { m: 'metal', b: .14 }); k.mirror(() => k.at(.4, -.14, .08, () => k.lathe([[.2, -.1], [.3, 0], [.3, .28], [.2, .34], [0, .34]], { axis: 'z', n: 12, m: 'frame', hi: [2] }), [.2, .5, 0])) })
  },
  pad(k) { k.at(.1, .2, 0, () => dome(k, 1.0, .62, { m: 'main', n: 16 }), [0, 0, -.35]) },
  upper(k, a) { cloth(k, [[-.35, 0, .64, .7, .7], [.2, 0, .86, .88, .86], [a, 0, .68, .72, .7]]) },
  fore(k, b) { cloth(k, [[-.2, 0, .68, .72, .72], [.6, 0, .74, .78, .74], [b - .1, 0, .56, .6, .58]]); for (const y of [.78, 1.3]) stack(k, [[-y - .15, .74, .78], [-y - .1, .82, .86], [-y + .1, .82, .86], [-y + .16, .76, .8, 0, true]], { m: 'rubber' }) },
}
/** The gun: a frame with a ram behind, a drum, a ribbed coil, and four claws. */
const eraser = k => {
  k.at(0, .1, -1.35, () => k.box(.7, .5, 2.0, { m: 'main', b: .12 })); k.at(0, .44, -1.8, () => k.box(.9, .16, 1.6, { m: 'metal', b: .05 }))
  k.at(-.5, -.12, -1.5, () => k.at(0, 0, -.9, () => { k.box(.5, .74, 2.6, { m: 'main', b: .14 }); k.at(-.26, 0, 0, () => k.box(.05, .26, 1.7, { m: 'ink', b: 0 })); k.at(0, 0, -1.5, () => k.rod(.24, .5, { m: 'rubber' })); k.at(-.3, 0, 1.0, () => k.lathe([[.28, .1], [.28, 0], [0, -.04]], { axis: 'x', n: 12, m: 'metal' })) }), [-.48, 0, 0])
  k.lathe([[0, -.5], [.4, -.5], [.76, -.34], [.8, -.2], [.8, 1.1], [.7, 1.3], [.4, 1.4]], { axis: 'z', n: 18, m: 'metal', hi: [2, 4] }); k.lathe([[.78, .1], [.86, .14], [.86, .7], [.78, .74]], { axis: 'z', n: 18, m: 'panel' })
  // the carrying frame on top
  slice(k, [[-1.4, .3], [-.9, 1.2], [1.0, 1.2], [1.5, .7], [1.3, .55], [.85, .96], [-.7, .96], [-1.1, .3]], .3, { m: 'main', b: .06 })
  k.lathe([[.4, 1.3], [.5, 1.4], [.5, 3.3]], { axis: 'z', n: 14, m: 'rubber' }); for (let i = 0; i < 5; i++) k.at(0, 0, 1.55 + i * .38, () => k.lathe([[.5, 0], [.68, .04], [.68, .2], [.5, .24]], { axis: 'z', n: 16, m: 'main', hi: [1] }))
  k.at(0, .74, 2.3, () => k.box(.3, .16, 2.2, { m: 'metal', b: .05 })); k.lathe([[.5, 3.3], [.86, 3.36], [.86, 3.6], [.5, 3.86], [.36, 3.9], [.36, 4.3], [0, 4.3]], { axis: 'z', n: 16, m: 'metal', hi: [1] })
  k.at(0, 0, 4.95, () => ball(k, .74, { m: 'glow', n: 16 }))
  for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => taper(k, [[0, .3, 4.0, .2], [0, .92, 4.4, .24, .18], [0, 1.16, 5.1, .2, .15], [0, 1.0, 5.9, .14, .1], [0, .62, 6.7, .03]], { m: 'main', n: 8 }), [0, 0, PI / 4 + i * PI / 2])
  // the lever for the other hand
  k.mirror(() => k.tube([[.34, .1, 1.7], [.42, 1.0, 2.1], [.42, 1.9, 2.3]], .12, { m: 'metal', step: 2 })); k.at(-.6, 1.9, 2.3, () => k.lathe([[0, 0], [.17, 0], [.17, 1.2], [0, 1.2]], { axis: 'x', n: 10, m: 'rubber' }))
  hose(k, [[-.5, -1.2, -3.5], [-.55, -2.2, -4.0], [-.2, -2.6, -3.3], [.5, -1.6, -2.7], [.9, -.4, -2.6]], .2, { n: 16 })
}
models['ra2.allied.chrono-legionnaire'] = { paint: { main: '#e4e9ec', panel: '#2f62d8', trim: '#77858a', frame: '#3c434b', metal: '#9fabb8', rubber: '#2a2d35', glow: '#86f6ff', accent: '#ffffff', ink: '#101218', glass: '#ffbd72' }, build: (rig, u) => trooper(rig, u, chrono, { two: { at: [-1.0, -.35, 1.35], rot: [-.02, .5, 0], draw: eraser, grip: { at: [0, .62, -1.5], bar: [0, 1, 0] }, grip2: { at: [0, 1.9, 2.3], bar: [1, 0, 0], back: [0, 1, .3], pole: [1, -.4, -.4] }, mouth: [[0, 0, 5.9]] } }) }

// ---------------------------------------------------------------- Desolator: an orange suit under a lead tunic, a skull of a helmet with lit eyes, and a green cannon on the shoulder
const deso = {
  hand: k => hand(k, { m: 'metal', back: 'metal', k: .86 }), fist: k => fist(k, { m: 'metal', back: 'metal', k: .86 }),
  bones: { ...MAN, scale: .32, hip: [1.0, 4.35], a: 1.86, b: 1.82, foot: [1.7, 1.05, -.85], waist: 4.75, shoulder: [2.25, 2.55, 0], chest: -.24, look: -.34 },
  thigh(k, a) { cloth(k, [[-.4, 0, .9, .96, .92], [.6, 0, 1.0, 1.04, 1.0], [a, .02, .84, .9, .84]]) },
  shin(k, b) {
    cloth(k, [[-.2, .02, .84, .9, .84], [.6, 0, .8, .84, .8], [b, 0, .6, .64, .64]])
    stack(k, [[-b - .2, .78, .84], [-b * .55, .9, .96], [-.35, .84, .9, 0, true]], { m: 'panel', n: 10, soft: false })
    front(k, 0, .42, .6, () => k.plate(both([[.4, -.2], [.66, .1], [.66, .9], [.4, 1.15]]), .4, { m: 'panel', b: .14 }), -.08)
    for (const y of [-.52, -b + .16]) stack(k, [[y - .16, .92, .98], [y - .12, .98, 1.06], [y + .1, .98, 1.06], [y + .14, .92, .98]], { m: 'frame', n: 10, soft: false })
  },
  boot(k, h) { boot(k, h, { m: 'panel', cap: 'metal', w: .82, l: 1.75 }) },
  pelvis(k) {
    cloth(k, [[-.35, 0, 1.5, 1.1, 1.05], [.4, 0, 1.6, 1.16, 1.12], [1.0, 0, 1.2, .96, 1.0]], { n: 16 })
    // the apron of the tunic, with rivets along its hem
    const S = cloth(k, [[-.25, 0, 1.62, 1.2, 1.12], [.7, 0, 1.76, 1.36, 1.2], [1.5, 0, 1.84, 1.5, 1.3]], { m: 'trim', n: 18, b: 0, a: 0 })
    cover(k, S, { u: [-.02, q => 1.75 + .55 * Math.sin(q * PI)], v: [-1.05, 1.05], h: .16, m: 'trim', na: 4, nb: 8 })
    for (let i = 0; i < 6; i++) { const v = -.85 + i * .34; on(k, S, 1.58 + .42 * Math.cos(v * 1.2), v, .16, () => k.lathe([[.12, 0], [.1, .08], [0, .1]], { n: 8, m: 'metal' })) }
    stack(k, [[-.1, 1.74, 1.3], [-.02, 1.82, 1.38], [.36, 1.8, 1.36], [.42, 1.72, 1.28, 0, true]], { m: 'frame', n: 18 })
    for (const v of [-.7, -.24, .24, .7]) k.at(Math.sin(v) * 1.8, .18, Math.cos(v) * 1.36, () => k.box(.66, .6, .34, { m: 'frame', b: .1 }), [0, v, 0])
    k.at(-1.78, -.5, .1, () => k.box(.5, 1.7, .9, { m: 'frame', b: .16 }), [0, 0, -.06])
  },
  torso(k) {
    const S = cloth(k, [[-3.15, 0, .8, .7, .7], [-2.9, 0, 1.7, 1.05, 1.0], [-2.4, 0, 2.1, 1.36, 1.2], [-1.4, 0, 1.96, 1.4, 1.26], [-.5, 0, 1.68, 1.24, 1.14], [.1, 0, 1.64, 1.2, 1.12]], { m: 'panel', n: 20 })
    cover(k, S, { u: [1.1, 4.7], v: [-.62, .62], h: .18, m: 'trim', na: 5, nb: 6 }); k.mirror(() => on(k, S, 1.6, .9, .1, () => k.lathe([[.2, 0], [.18, .1], [0, .14]], { n: 10, m: 'metal' })))
    hose(k, [[.35, 3.05, 1.7], [.62, 2.4, 1.95], [.5, 1.5, 1.8], [1.0, .75, 1.6]], .23, { m: 'accent', rib: 'rubber', n: 12 })
  },
  back(k) { k.at(0, 1.5, -1.75, () => { k.mirror(() => k.at(.62, 0, 0, () => k.lathe([[0, -1.3], [.4, -1.2], [.6, -.9], [.6, .9], [.4, 1.2], [0, 1.3]], { n: 14, m: 'metal' }))); k.box(2.0, .5, .9, { m: 'frame', b: .12 }) }) },
  head(k) {
    stack(k, [[-.4, .7, .72, -.05], [.5, .66, .68, 0]], { m: 'rubber' })
    // a cap like a bullet, pulled down over the brow, narrow at the jaw
    stack(k, [[.2, .56, .6, .3], [.5, .78, .86, .16], [.95, 1.0, 1.12, .04], [1.45, 1.02, 1.12, -.04], [1.95, .78, .86, -.12], [2.25, .4, .46, -.18], [2.34, .1, .12, -.2]], { m: 'panel', n: 18 })
    // eyes that slant to the nose, under a hard brow
    k.mirror(() => { k.at(.5, 1.06, .96, () => { k.at(0, 0, -.02, () => k.box(.8, .42, .24, { m: 'ink', b: .06 })); k.at(0, -.02, .1, () => k.box(.6, .23, .14, { m: 'glow', b: .05 })); k.at(0, .26, .08, () => k.box(.9, .17, .36, { m: 'panel', b: .05 })) }, [0, .42, .34]) })
    // the mask: a cage of bars that comes to a point
    front(k, 0, 1.0, .98, () => k.plate(both([[.26, -.05], [.5, .3], [.42, .8], [.2, 1.02]]), .4, { m: 'metal', b: .14 }), .1)
    front(k, 0, .84, 1.36, () => k.one(() => { for (const x of [-.27, -.09, .09, .27]) k.at(x, 0, .22, () => k.box(.09, .08, .56, { m: 'ink', b: 0 })) }), .1)
    k.at(.34, .22, 1.1, () => k.lathe([[.24, 0], [.3, .06], [.3, .3], [0, .3]], { axis: 'z', n: 12, m: 'accent' }), [.5, .3, 0])
    front(k, 0, 2.02, .7, () => { for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => k.plate([[-.07, .07], [.07, .07], [.17, .32], [-.17, .32]], .1, { m: 'accent', b: 0 }), [0, i * PI * 2 / 3, 0]) }, -.7)
  },
  pad(k) { k.at(.25, .22, 0, () => { dome(k, 1.22, .74, { m: 'panel', n: 18 }); k.lathe([[1.1, -.16], [1.5, -.34], [1.56, -.22], [1.2, .12]], { n: 18, m: 'frame', hi: [2] }); k.lathe([[1.1, -.16], [0, -.1]], { n: 18, m: 'rubber' }) }, [0, 0, -.2], [1.05, 1, 1.12]) },
  upper(k, a) { cloth(k, [[-.35, 0, .74, .78, .78], [.3, 0, .98, 1.02, .98], [a, 0, .78, .84, .8]]) },
  fore(k, b) {
    cloth(k, [[-.25, 0, .78, .84, .84], [.4, 0, .84, .88, .86], [1.0, 0, .7, .74, .72]])
    stack(k, [[-b + .02, .74, .78], [-1.2, .82, .86], [-.75, .94, .98, 0], [-.62, .86, .9, 0, true]], { m: 'metal', n: 10, soft: false }); stack(k, [[-1.05, .9, .95], [-1.0, .95, 1.0], [-.8, .97, 1.02], [-.74, .92, .97]], { m: 'frame', n: 10, soft: false })
  },
}
/** The cannon: an engine behind the shoulder, three swollen tanks around the barrel, and a lit eye in a ring of bolts. */
const rad = k => {
  k.at(0, .1, -1.6, () => { block(k, 1.5, 1.7, 1.7, 'panel', { c: .3, y: -.85 }); k.mirror(() => k.at(.76, 0, 0, () => k.lathe([[.5, 0], [.5, .14], [.34, .2], [.3, .1], [0, .1]], { axis: 'x', n: 14, m: 'metal', hi: [1] }))) })
  k.lathe([[.62, -.8], [.62, .2], [.5, .5], [.5, 3.0]], { axis: 'z', n: 14, m: 'rubber' }); k.lathe([[.6, -.4], [.72, -.34], [.72, -.1], [.6, -.04]], { axis: 'z', n: 16, m: 'metal' })
  for (const a of [PI / 2, PI / 2 + 2.1, PI / 2 - 2.1]) k.at(Math.cos(a) * .5, Math.sin(a) * .5, 0, () => k.lathe([[0, .1], [.3, .14], [.52, .5], [.66, 1.3], [.62, 2.1], [.4, 2.6], [.3, 2.66], [.3, 2.95], [0, 3.0]], { axis: 'z', n: 14, m: 'metal', soft: true }))
  k.lathe([[.6, 2.7], [1.0, 2.84], [1.1, 2.96], [1.1, 3.7], [.98, 3.84], [.76, 3.84], [.7, 3.5], [0, 3.5]], { axis: 'z', n: 20, m: 'metal', hi: [1, 3] })
  k.lathe([[.76, 3.5], [.66, 3.74], [.36, 3.94], [0, 4.0]], { axis: 'z', n: 18, m: 'glow', soft: true })
  k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.cos(a) * 1.08, Math.sin(a) * 1.08, 3.32, () => ball(k, .16, { m: 'metal', n: 8, rings: 5 })) } })
  // the sight over the head and the handle on top
  k.at(-.35, 1.42, -.9, () => { slice(k, [[-1.4, -.3], [1.3, -.3], [1.6, .1], [1.2, .34], [-1.2, .34]], .7, { m: 'panel', b: .1 }); k.at(0, .02, 1.42, () => k.box(.46, .3, .3, { m: 'glow', b: .06 }), [-.3, 0, 0]); k.at(.3, -.5, -.3, () => k.box(.5, .7, .6, { m: 'metal', b: .1 })) })
  // the notched plate below, with the bar for the hand
  slice(k, [[1.3, -.7], [3.0, -.7], [3.0, -1.35], [2.6, -1.35], [2.6, -1.6], [2.95, -1.6], [2.9, -2.1], [2.5, -2.1], [2.5, -2.35], [2.8, -2.35], [2.7, -3.0], [2.0, -3.1], [1.9, -1.4]], .62, { m: 'metal', b: .08 })
  k.at(0, -1.9, 1.5, () => { k.rod(.0001, .001); k.lathe([[0, -.7], [.18, -.7], [.18, .7], [0, .7]], { n: 10, m: 'rubber' }); for (const y of [-.6, .6]) k.at(0, y, .3, () => k.box(.3, .22, .9, { m: 'metal', b: .05 })) })
}
models['ra2.iraq.desolator'] = { paint: { main: '#e0562a', panel: '#66785a', trim: '#434f3e', frame: '#7c6238', metal: '#a9b6a4', rubber: '#2c2f2a', glow: '#62ff48', accent: '#efe08a', ink: '#0f120e', glass: '#9adf8a' }, build: (rig, u) => trooper(rig, u, deso, { left: { at: [1.75, 3.75, .1], rot: [-.04, -.1, 0], draw: rad, swing: .08, grip: { at: [0, -1.9, 1.5], pole: [.9, -1, -.2] }, mouth: [[0, 0, 4.0]] }, right: { at: [-2.75, -.5, .35] } }) }

// ---------------------------------------------------------------- Robot Tank: three blue feet like boots around a small round hull that hovers, and a high square turret with two long barrels, a dish and a mast
models['ra2.allied.robot-tank'] = { paint: { main: '#b9c0d3', panel: '#2450cf', trim: '#7e8570', frame: '#3e4149', metal: '#8f97a6', rubber: '#26272c', glow: '#8fe9ff', accent: '#f1f4f8', ink: '#101218', glass: '#a9ddf5' }, build(rig) {
  const root = afloat(rig, .75, .16, 1.2)
  rig.add('drive', root, k => {
    for (const a of [1.08, -1.08, PI]) k.at(0, 0, 0, () => {
      // the arm, and the boot at its end: high at the ankle, its toe down and outwards
      slice(k, [[1.4, 1.1], [1.4, 2.15], [3.1, 2.5], [3.7, 1.9], [3.2, 1.2]], 1.5, { m: 'main', b: .14 })
      slice(k, [[2.6, 1.55], [3.0, 2.75], [3.9, 2.85], [5.5, .95], [5.6, .3], [5.0, .0], [4.2, .35], [3.4, 1.2]], 2.1, { m: 'panel', b: .2 })
      k.at(0, 2.05, 4.62, () => { k.at(0, .02, .1, () => k.plate(rect(1.3, 1.5, .2), .2, { m: 'main', b: .06 })); k.at(0, .2, .32, () => k.one(() => { for (const x of [-.42, -.14, .14, .42]) k.at(x, 0, 0, () => k.box(.12, .1, .8, { m: 'ink', b: 0 })) })) }, [.87, 0, 0])
      k.at(0, 2.9, 3.3, () => { slice(k, [[-.55, -.3], [.5, -.3], [.1, .7], [-.6, .75]], 1.2, { m: 'main', b: .1 }) })
      k.mirror(() => k.tube([[.95, 1.5, 1.7], [1.35, 1.9, 2.4], [1.1, 2.1, 3.3]], .15, { m: 'rubber' }))
    }, [0, a, 0])
  })
  rig.add('body', root, k => {
    k.lathe([[0, .45], [.7, .5], [1.4, .9], [2.0, 1.35], [2.25, 1.7], [2.25, 2.05], [1.95, 2.35], [1.3, 2.5], [0, 2.5]], { n: 12, m: 'main', hi: [5] })
    k.lathe([[0, .3], [.62, .34], [.7, .6], [0, .6]], { n: 12, m: 'frame' })
    // three white flasks between the two front feet
    for (const x of [-1.0, 0, 1.0]) k.at(x, .55, 2.25 - Math.abs(x) * .18, () => { k.lathe([[0, 0], [.3, .04], [.44, .22], [.46, 1.3], [.34, 1.62], [0, 1.72]], { n: 14, m: 'accent', soft: true }); k.lathe([[.45, .5], [.52, .53], [.52, .78], [.45, .81]], { n: 14, m: 'metal' }) })
  })
  const tur = rig.node(root, [0, 2.5, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.5, 0], [1.5, .22], [1.0, .4], [.9, 1.0], [0, 1.0]], { n: 16, m: 'frame', hi: [1] })
    // the turret: a tall block, wedge in front, stepped behind
    hull(k, [sec(-2.4, [1.0, 2.7], [1.5, 2.3, 1.3], [1.2, 1.0]), sec(-1.2, [1.15, 2.95], [1.7, 2.45, 1.2], [1.3, .85]), sec(.8, [1.1, 2.9], [1.7, 2.4, 1.2], [1.3, .85]), sec(1.9, [.9, 2.35], [1.4, 2.0, 1.3], [1.1, 1.0])], { m: 'trim' })
    k.at(0, 2.9, -.3, () => { k.plate(rect(1.7, 1.9, .3), .34, { m: 'main', b: .1 }); k.at(0, .34, .1, () => k.plate(rect(1.0, 1.0, .2), .16, { m: 'metal', b: .05 })) })
    k.mirror(() => k.at(1.62, 1.8, -.2, () => { k.box(.5, .9, 1.8, { m: 'main', b: .12 }); k.at(.27, 0, 0, () => k.one(() => { for (const z of [-.5, 0, .5]) k.at(0, 0, z, () => k.box(.06, .5, .2, { m: 'ink', b: 0 })) })) }))
    // dish and mast
    k.at(-.85, 3.35, -1.35, () => { k.lathe([[.16, -.7], [.16, .3], [0, .3]], { n: 8, m: 'frame' }); k.at(0, .42, .1, () => { k.lathe([[0, 0], [.6, .1], [1.0, .42], [1.0, .5], [.56, .26], [0, .18]], { n: 18, m: 'accent', hi: [3] }); k.lathe([[.08, .1], [.08, .62], [.15, .66], [0, .8]], { n: 8, m: 'panel' }) }, [.95, -.2, 0]) })
    k.at(.75, 3.1, -1.5, () => { k.lathe([[.3, -.4], [.3, .3], [.14, .5], [.13, 3.0], [0, 3.05]], { n: 8, m: 'rubber' }) }); k.at(1.15, 2.9, -.9, () => k.lathe([[.1, -.2], [.1, 1.5], [0, 1.55]], { n: 8, m: 'rubber' }))
  })
  const gun = rig.add('main', tur, k => k.at(0, 1.75, 1.5, () => {
    k.box(1.7, 1.0, 1.2, { m: 'frame', b: .16 })
    k.moving('recoil', [0, 0, 0], () => k.mirror(() => k.at(.42, 0, 0, () => { k.lathe([[.4, .3], [.42, .5], [.42, 2.0], [.3, 2.2], [.27, 2.3], [.27, 5.0], [.38, 5.1], [.38, 6.0], [.26, 6.05], [.2, 6.05], [.2, 5.7], [0, 5.7]], { axis: 'z', n: 14, m: 'metal', hi: [3, 7] }); k.lathe([[.4, 2.9], [.4, 3.2], [.28, 3.25]], { axis: 'z', n: 14, m: 'trim' }) })))
  }))
  rig.main = { ...gun, mouth: [[.42, 1.75, 7.5], [-.42, 1.75, 7.5]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Siege Chopper: six long black blades over two red engine drums, a hunched glass nose, stub wings that droop, and a howitzer laid down along the tail
models['ra2.soviet.siege-chopper'] = { paint: { main: '#8d8258', panel: '#cf2a20', trim: '#5d5a3c', frame: '#3b3932', metal: '#a29d8b', rubber: '#2b2a2c', glow: '#ffb84a', accent: '#efe9d8', ink: '#13110f', glass: '#b8d8dc' }, build(rig) {
  const root = afloat(rig, 3.6, .18, .9)
  rig.add('body', root, k => {
    const S = form([[0, .95, -8.0, .36, .36, .32], [0, .75, -5.8, .6, .6, .54], [0, .45, -3.4, 1.05, .98, .9], [0, .25, -1.2, 1.6, 1.4, 1.15, 2.4], [0, .1, 1.0, 1.75, 1.45, 1.25, 2.4], [0, -.15, 3.0, 1.5, 1.15, 1.05, 2.3], [0, -.6, 4.9, 1.0, .66, .7, 2.2], [0, -.85, 5.9, .42, .3, .4]])
    hide(k, S, { m: 'main', n: 18, seg: 3 }); spots(k, S, [[3.4, 1.2, .5, .4], [4.4, -1.5, .5, .4], [2.2, -1.1, .4, .6], [1.6, .6, .4, .6], [5.4, 1.9, .4, .4]], 'trim')
    // the cockpit: one bubble with ribs
    const C = form([[0, .95, 1.1, .9, .7, .6], [0, .85, 2.4, 1.16, .92, .7, 2.3], [0, .35, 3.7, 1.04, .9, .6, 2.3], [0, -.25, 4.8, .7, .56, .5], [0, -.6, 5.3, .3, .3, .3]])
    hide(k, C, { m: 'glass', n: 16, seg: 3 })
    for (const u of [.95, 1.75, 2.6]) cover(k, C, { u: [u - .06, u + .06], v: [-1.75, 1.75], h: .09, m: 'main', na: 1, nb: 10, b: .03 }); cover(k, C, { u: [.9, 3.4], v: [-.07, .07], h: .1, m: 'main', na: 6, nb: 1, b: .03 })
    k.at(0, -.98, 5.7, () => { ball(k, .42, { m: 'frame', n: 12 }); k.at(0, .02, .28, () => k.lathe([[.2, 0], [.2, .2], [0, .2]], { axis: 'z', n: 10, m: 'glow' })) })
    // stub wings with folded landing pads at the tips
    k.mirror(() => {
      skin(k, [[1.0, -.05, 3.0, -2.6, 1.7], [2.4, -.4, 2.2, -2.2, 1.0], [3.6, -.85, 1.3, -1.5, .6], [4.3, -1.15, .6, -.9, .34]].map(([x, y, a, b, t]) => [[x, y - t * .3, a], [x, y + t * .2, a - .1], [x, y + t * .5, lerp(a, b, .35)], [x, y + t * .3, lerp(a, b, .75)], [x, y, b], [x, y - t * .5, lerp(a, b, .6)], [x, y - t * .5, lerp(a, b, .2)]]), { m: 'main', soft: true })
      k.at(4.0, -1.42, -.15, () => { k.lathe([[0, -.16], [.62, -.16], [.7, -.08], [.7, .06], [.3, .2], [0, .2]], { n: 14, m: 'metal', hi: [2] }) })
      k.at(3.1, -.3, .1, () => k.plate(rect(.7, 1.8, .2), .2, { m: 'panel', b: .06 }), [0, 0, -.42])
      // an engine: a red cowl around a dark mouth, the exhaust bent up and out behind it
      k.at(2.35, 1.7, .5, () => {
        k.lathe([[1.2, -.3], [1.3, -.2], [1.3, 1.95], [1.22, 2.25], [1.0, 2.35]], { axis: 'z', n: 18, m: 'panel', hi: [3] }); k.lathe([[.5, -2.1], [.7, -2.0], [1.05, -1.4], [1.2, -.4], [1.16, -.2]], { axis: 'z', n: 18, m: 'main', soft: true })
        k.lathe([[1.0, 2.35], [.94, 1.7], [0, 1.6]], { axis: 'z', n: 18, m: 'ink' }); k.lathe([[.5, 1.6], [.5, 2.0], [.3, 2.35], [0, 2.46]], { axis: 'z', n: 12, m: 'metal', soft: true })
        k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.cos(a) * .72, Math.sin(a) * .72, 1.82, () => k.box(.44, .09, .12, { m: 'metal', b: 0 }), [0, 0, a]) } })
        k.tube([[0, 0, -1.8], [.05, .1, -2.7], [.35, .6, -3.4], [.7, 1.15, -3.7]], .46, { m: 'metal' }); k.at(.7, 1.15, -3.7, () => k.lathe([[.44, 0], [.6, .1], [.6, .3], [.44, .3], [.4, .06], [0, .06]], { n: 14, m: 'frame' }), [-.4, 0, -.5])
        k.tube([[.7, -.7, -1.0], [1.2, -.75, -1.3], [1.5, -.5, -1.7]], .3, { m: 'metal' })
      })
      k.at(1.3, 1.2, .3, () => k.box(1.3, 1.0, 2.4, { m: 'frame', b: .2 }))
    })
    // the pylon of the rotor
    k.loft([{ y: .9, p: scaled(rect(1.5, 3.4, .4), 1, 1) }, { y: 2.5, p: rect(1.1, 1.7, .3) }, { y: 2.9, p: rect(.8, 1.0, .2), hi: true }], { m: 'trim' })
    k.lathe([[.36, 2.8], [.36, 4.3], [0, 4.3]], { n: 12, m: 'metal' })
    // the tail: a tall fin, one tailplane on the right
    slice(k, [[-6.0, 1.1], [-7.0, 3.7], [-8.3, 3.8], [-8.0, 1.0]], .34, { m: 'panel', b: .1 }); slice(k, [[-6.75, 2.5], [-7.0, 3.1], [-8.12, 3.1], [-8.05, 2.5]], .4, { m: 'accent', b: .06 })
    k.at(-.2, .95, -7.1, () => k.plate([[0, .8], [-2.8, -.2], [-2.9, -1.3], [0, -.8]], .26, { m: 'panel', b: .08, low: true }), [0, 0, .12])
    slice(k, [[-7.8, .9], [-8.3, 1.0], [-9.1, 1.7], [-8.7, 1.8]], .4, { m: 'main', b: .08 })
  })
  // the howitzer, breech between the engines and muzzle at the fin
  rig.add('secondary', root, k => k.at(0, 2.35, -1.9, () => {
    k.at(0, 0, -.4, () => { block(k, 1.2, 1.2, 2.4, 'metal', { c: .2, y: -.6 }); k.mirror(() => k.at(.66, 0, 0, () => k.box(.2, .7, 1.7, { m: 'frame', b: .06 }))) })
    k.at(0, 0, 0, () => { k.lathe([[.44, 1.4], [.46, 2.4], [.36, 2.6], [.33, 4.3], [.5, 4.4], [.5, 5.2], [.34, 5.25], [.24, 5.25], [.24, 4.9], [0, 4.9]], { axis: 'z', n: 14, m: 'metal', hi: [4, 6] }); k.one(() => { for (const x of [-.44, .44]) k.at(x * 1.1, 0, 4.8, () => k.box(.1, .3, .4, { m: 'ink', b: 0 })) }) }, [0, PI, 0])
    k.at(0, -.5, -3.0, () => k.box(.4, 1.0, .5, { m: 'frame', b: .08 }))
  }, [.13, 0, 0]))
  const blades = spinner(rig, root, [0, 4.25, .2], 5)
  rig.add('drive', blades, k => { k.lathe([[0, -.1], [.7, -.05], [.8, .1], [.7, .3], [.34, .42], [.3, .6], [0, .64]], { n: 12, m: 'metal', hi: [2] }); k.around(6, () => { k.at(0, .1, 0, () => { k.at(0, 0, 1.2, () => k.box(.3, .22, 1.3, { m: 'metal', b: .06 })); k.at(0, .04, 1.6, () => k.plate([[-.28, 0], [.28, 0], [.32, 4.5], [-.32, 4.5]], .13, { m: 'rubber', b: .03, low: true }), [.02, 0, .1]) }) }, .1) })
  const tail = spinner(rig, root, [.42, 2.0, -7.3], 9, [0, 0, -PI / 2])
  rig.add('drive', tail, k => { k.lathe([[0, -.3], [.22, -.3], [.22, .14], [0, .16]], { n: 10, m: 'metal' }); k.around(4, () => k.plate([[-.16, .1], [.16, .1], [.18, 1.7], [-.18, 1.7]], .1, { m: 'rubber', b: .02, low: true })) })
  const gun = rig.add('main', root, k => k.moving('recoil', [0, 0, 3], () => k.mirror(() => k.at(2.0, -.72, 2.9, () => {
    k.box(.9, .7, 1.5, { m: 'frame', b: .14 }); k.at(.24, .02, .7, () => k.lathe([[.17, 0], [.17, .5], [.12, .6], [.12, 2.2], [.19, 2.25], [.19, 2.6], [0, 2.6]], { axis: 'z', n: 10, m: 'rubber' })); k.at(-.2, -.16, .7, () => k.lathe([[.26, 0], [.26, 1.1], [.18, 1.2], [.18, 1.5], [0, 1.55]], { axis: 'z', n: 10, m: 'metal' }))
  }))))
  rig.main = { ...gun, mouth: [[2.24, -.7, 6.2], [-2.24, -.7, 6.2]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Chaos Drone: a round pot with a golden lid and purple gas nozzles all around, on four big wheels at the ends of long arms
models['ra2.yuri.chaos-drone'] = { paint: { main: '#dccb9b', panel: '#8a2fc0', trim: '#e0aa34', frame: '#575058', metal: '#a3a1a8', rubber: '#302d31', glow: '#e08bff', accent: '#d6402e', ink: '#151116', glass: '#b9f07a' }, build(rig) {
  const at = [[2.95, 3.35, 1.3, 1.15], [2.95, -3.35, 1.3, 1.15]]
  wheels(rig, { at, look(k, r, w) {
    tyre(k, r, w, { blocks: 12 }); k.lathe([[r * .66, w * .36], [r * .6, w * .48], [r * .5, w * .48], [r * .42, w * .2], [r * .24, w * .2], [r * .2, w * .4], [0, w * .44]], { axis: 'x', n: 14, m: 'metal', hi: [1] }); k.lathe([[r * .66, -w * .4], [0, -w * .4]], { axis: 'x', n: 14, m: 'frame' })
    k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(w * .26, Math.cos(a) * r * .34, Math.sin(a) * r * .34, () => k.box(.1, r * .24, .12, { m: 'frame', b: 0 }), [a, 0, 0]) } })
  } })
  rig.add('body', null, k => {
    k.mirror(() => { for (const f of [1, -1]) k.at(0, 0, 0, () => {
      // the arm from a drum at the hull to the inside of its wheel, and the guard over the wheel
      k.at(1.25, 1.75, 1.35 * f, () => k.lathe([[0, -.2], [.62, -.2], [.72, -.08], [.72, .7], [.6, .84], [.4, .84], [.36, .6], [0, .6]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }))
      skin(k, [[1.75, 1.9, 1.5], [2.05, 1.45, 3.2]].map(([x, y, z]) => [[x - .24, y - .3, z * f], [x - .24, y + .3, z * f], [x + .24, y + .3, z * f], [x + .24, y - .3, z * f]]), { m: 'main' })
      k.at(2.2, 1.3, 3.35 * f, () => k.lathe([[0, -.3], [.36, -.3], [.36, .3], [0, .3]], { axis: 'x', n: 12, m: 'metal' }))
      skin(k, rows(7, (i, t) => { const a = -1.15 + t * 2.0, R = [1.52, 1.74], p = r => [1.3 + Math.cos(a) * r, 3.35 * f - Math.sin(a) * r * f]; const [y0, z0] = p(R[0]), [y1, z1] = p(R[1]); return [[2.3, y0, z0], [2.3, y1, z1], [3.62, y1, z1], [3.62, y0, z0]] }), { m: 'main', hi: [1] })
      k.tube([[2.05, 1.6, 3.1 * f], [2.1, 2.6, 3.0 * f], [2.6, 2.9, 3.1 * f]], .13, { m: 'metal', step: 3 })
      // two red cartridges at the root of the arm
      for (const d of [0, .42]) k.at(1.9 + d * .5, 2.35, (1.75 + d) * f, () => { k.lathe([[0, -.1], [.2, -.1], [.2, .5], [0, .5]], { n: 10, m: 'trim' }); k.lathe([[.21, .5], [.21, .82], [.12, .92], [0, .92]], { n: 10, m: 'accent' }) }, [.5 * f, 0, -.55])
    }) })
    // the belly: a drum of gas across, in hoops
    k.at(0, 1.45, 0, () => { k.lathe([[0, -1.9], [.72, -1.9], [.9, -1.7], [.9, 1.7], [.72, 1.9], [0, 1.9]], { axis: 'x', n: 16, m: 'trim', hi: [1, 3] }); k.mirror(() => { for (const x of [.5, 1.45]) k.lathe([[.88, x - .1], [.98, x - .06], [.98, x + .06], [.88, x + .1]], { axis: 'x', n: 16, m: 'frame' }) }) })
    k.at(0, 1.6, 0, () => k.box(2.0, 1.1, 3.6, { m: 'frame', b: .2 })); k.at(0, 2.5, -2.55, () => block(k, 1.7, 1.3, 1.1, 'metal', { c: .2, y: -.7 }))
    // the pot, its lid, and the ring of nozzles
    k.lathe([[1.5, 2.1], [2.55, 2.45], [2.75, 2.62], [2.6, 2.82], [2.35, 2.9], [2.25, 4.0], [2.5, 4.1], [2.55, 4.28], [2.4, 4.42]], { n: 24, m: 'main', hi: [2, 6] }); k.at(0, 4.38, 0, () => dome(k, 2.36, 1.45, { m: 'trim', n: 24 }))
    k.around(8, () => k.at(0, 3.42, 2.05, () => { k.lathe([[.62, .1], [.56, .5], [.46, .95], [.56, 1.05], [.56, 1.25], [.4, 1.25], [.36, .9], [0, .9]], { axis: 'z', n: 12, m: 'panel', hi: [4] }); k.lathe([[.36, .92], [0, .92]], { axis: 'z', n: 12, m: 'ink' }) }, [-.12, 0, 0]), PI / 8)
  })
  rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Magnetron: a hull like the shell of a snail that slopes down to two long prongs, four short tracks, and a turret with two purple coils under a shark's fin
models['ra2.yuri.magnetron'] = { paint: { main: '#d9c896', panel: '#8a2fc0', trim: '#a08c5c', frame: '#4b4740', metal: '#b3b2c4', rubber: '#2d2b2e', glow: '#e79bff', accent: '#f1ead2', ink: '#141015', glass: '#d7a8ff' }, build(rig) {
  const pods = [[2.75, 2.5], [2.75, -3.1]]
  pods.forEach(([half, z]) => tracks(rig, { half, z, l: 5.0, w: 1.5, n: 4, r: .5, front: [.5, .5], back: [.5, .5], rollers: 0, pad: .5 }))
  rig.add('body', null, k => {
    const S = form([[0, 1.35, -5.4, 1.7, 2.7, .6, 2.8], [0, 1.35, -4.0, 2.15, 3.3, .6, 2.6], [0, 1.35, -1.6, 2.4, 3.6, .6, 2.4], [0, 1.35, .8, 2.36, 3.45, .6, 2.3], [0, 1.25, 3.0, 2.1, 2.7, .55, 2.2], [0, 1.05, 4.9, 1.7, 1.6, .5, 2.2], [0, .85, 6.3, 1.35, .42, .4, 2.2]])
    hide(k, S, { m: 'main', n: 22, seg: 3 })
    // the nose: a round window over a purple grille
    cover(k, S, { u: [3.95, 5.75], v: [q => -.5 + q * 0, q => .5 + q * 0], h: .14, m: 'panel', na: 6, nb: 4 }); for (let i = 0; i < 5; i++) cover(k, S, { u: [4.5 + i * .25, 4.6 + i * .25], v: [-.42, .42], h: .3, m: 'main', na: 1, nb: 4, b: .03 })
    on(k, S, 3.95, 0, .1, () => { k.lathe([[.62, 0], [.62, .2], [.48, .28], [.42, .2]], { n: 16, m: 'metal', hi: [1] }); k.lathe([[.46, .16], [0, .3]], { n: 16, m: 'glass' }) })
    // the lid behind the window, and the spine
    cover(k, S, { u: [2.7, 3.6], v: [-.52, .52], h: .22, m: 'trim', tip: .42, na: 4, nb: 6 })
    // ribs you can look between, on both flanks
    for (const s of [1, -1]) for (const [u, a] of [[2.15, 0], [2.7, .04], [3.25, .1]]) { const v = [s * (.72 + a), s * (1.32 + a * .5)].sort((x, y) => x - y); cover(k, S, { u: [u - .2, u + .2], v, h: .1, m: 'frame', na: 2, nb: 4, b: .03 }); cover(k, S, { u: [u - .13, u + .13], v: [v[0] + .05, v[1] - .05], h: .13, m: 'ink', na: 2, nb: 4, b: .02 }) }
    k.mirror(() => {
      // guards over the tracks, the front one running out into a long prong
      const guard = (z, f) => k.at(2.75, 0, z, () => { k.loft([{ y: 1.86, p: rect(1.75, 4.9, .2) }, { y: 2.1, p: rect(1.75, 4.9, .2) }, { y: 2.34, p: rect(1.4, 4.2, .2), hi: true }], { m: 'main' }); k.at(0, 1.45, f * 2.55, () => k.box(1.8, .3, 1.1, { m: 'main', b: .08 }), [f * .85, 0, 0]) })
      guard(2.5, 1); guard(-3.1, -1)
      k.at(2.35, .95, 4.6, () => k.plate([[-.75, -1.0], [.85, -1.4], [.8, .4], [.1, 4.3], [-.16, 4.3], [-.75, .8]], .34, { m: 'metal', b: .1, low: true }))
      k.at(1.85, 1.0, 5.1, () => k.box(.9, .5, 1.6, { m: 'main', b: .12 }))
      // the engine on its flank, with fat pipes up to the box behind
      k.at(2.65, 2.85, -2.4, () => { k.lathe([[0, -1.3], [.6, -1.3], [.72, -1.15], [.72, .7], [.5, .95], [.36, 1.7], [0, 1.7]], { axis: 'z', n: 14, m: 'panel', hi: [1] }); for (const z of [-.8, -.4, 0, .4]) k.lathe([[.7, z - .1], [.8, z - .06], [.8, z + .06], [.7, z + .1]], { axis: 'z', n: 14, m: 'metal' }) })
      for (const d of [0, .6]) k.tube([[2.3, 2.9, -3.6 - d * .4], [2.5, 3.6, -4.2 - d * .5], [1.9, 4.3, -5.0 - d * .3]], .28, { m: 'metal' })
      k.at(2.9, 2.5, 1.4, () => k.box(.7, .5, 1.0, { m: 'panel', b: .1 }))
    })
    // the box behind, open like a crate
    k.at(0, 3.0, -6.0, () => { block(k, 3.6, 2.1, 1.7, 'frame', { c: .3 }); k.at(0, 1.3, -.05, () => { block(k, 3.9, .8, 1.9, 'panel', { c: .3 }) }); k.at(0, .9, -.84, () => k.box(2.4, 1.3, .3, { m: 'ink', b: .06 })); for (const x of [-.8, 0, .8]) k.at(x, .9, -.95, () => k.box(.24, 1.5, .3, { m: 'metal', b: .06 })) })
    k.at(0, 1.6, -5.9, () => block(k, 3.0, 1.6, 1.3, 'frame', { c: .3 }))
  })
  const tur = rig.node(null, [0, 4.9, -1.3])
  rig.add('turret', tur, k => {
    k.lathe([[1.7, -.2], [1.7, .12], [1.5, .3], [1.3, .34], [1.2, .7], [0, .8]], { n: 20, m: 'metal', hi: [1] })
    // the fin: a hood that rises behind the coils and leans forward to a point
    const F = form([[0, .2, -.35, 1.35, 1.35, 1.0, 2.2], [0, 1.1, -.25, 1.3, 1.3, .8, 2.1], [0, 2.0, .15, .95, .95, .5], [0, 2.8, .75, .5, .5, .3], [0, 3.35, 1.45, .06, .06, .06]])
    hide(k, F, { m: 'main', n: 18, seg: 3 }); cover(k, F, { u: [.2, 3.3], v: [-.2, .2], h: .16, m: 'trim', na: 6, nb: 1 })
    k.mirror(() => { hose(k, [[.6, 2.3, -.2], [1.15, 2.9, -.9], [1.5, 2.0, -1.2], [1.2, .9, -.4]], .17, { n: 12, rib: 'rubber' }); on(k, F, .9, PI / 2, 0, () => { k.lathe([[.5, 0], [.5, .16], [.36, .24], [0, .24]], { n: 14, m: 'panel', hi: [1] }) }) })
  })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, .9, 0], () => k.mirror(() => k.at(.86, .95, .3, () => {
    k.lathe([[.4, -.4], [.5, -.2], [.5, 2.5]], { axis: 'z', n: 14, m: 'frame' }); for (let i = 0; i < 5; i++) k.at(0, 0, .1 + i * .46, () => k.lathe([[.5, 0], [.76, .06], [.76, .3], [.5, .36]], { axis: 'z', n: 16, m: 'panel', hi: [1] }))
    // the pole of the magnet: round at the root, cut away on the inside
    k.lathe([[.6, 2.4], [.68, 2.5], [.68, 2.75], [.5, 2.9], [.46, 3.7], [0, 3.7]], { axis: 'z', n: 14, m: 'metal', hi: [1] })
    k.at(.06, 0, 3.6, () => k.at(0, -.36, 0, () => k.plate([[-.4, 0], [.42, 0], [.42, 1.4], [.1, 2.3], [-.4, .9]], .72, { m: 'metal', b: .16, low: true })))
  }))))
  rig.main = { ...gun, mouth: [[0, .95, 5.9]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Mastermind: a huge brain under a glass dome with purple rings, on a flat tank with sides like a boat, horns around the glass and fat hoses over it
/** A brain: two halves of thick folds. */
export const brain = (k, r, { m = 'accent', deep = 'glow' } = {}) => k.mirror(() => k.at(r * .44, 0, 0, () => {
  k.at(0, 0, 0, () => ball(k, r * .92, { m: deep, n: 16 }), [0, 0, 0], [.54, .84, 1.08])
  // folds that wind over it from the brow to the neck
  const P = (a, b) => { const y = Math.sin(a), z = Math.cos(a); return [r * .54 * Math.sin(b) * (1 - .25 * z * z), r * .84 * y * Math.cos(b * .92), r * 1.02 * z * (1 - .14 * Math.sin(b))] }
  for (let j = 0; j < 6; j++) { const b = -.5 + j * .37, n = 12; k.tube(rows(n, (i, t) => P(-.35 + t * 3.8, b + Math.sin(i * 2.3 + j * 1.7) * .17)), r * .15, { m, n: 7, step: 3 }) }
}))
models['ra2.yuri.mastermind'] = { paint: { main: '#dccb9e', panel: '#8a2fc0', trim: '#8f8259', frame: '#4d4840', metal: '#b9b9ca', rubber: '#2e2b2e', glow: '#b8486a', accent: '#f58fa2', ink: '#141015', glass: '#d9f7e4' }, build(rig) {
  const t = tracks(rig, { half: 3.35, l: 11.6, w: 1.9, n: 6, r: .72, front: [.55, .66], back: [.6, .7], pad: .62, rollers: 0 })
  rig.add('body', null, k => {
    // the deck, and the side walls that bow down in the middle and kick up behind
    hull(k, [sec(-5.8, [2.0, 3.3], [2.5, 2.9, 1.6], [1.8, 1.2]), sec(-4.4, [2.1, 3.35], [2.5, 2.9, 1.2], [1.8, .8]), sec(3.4, [2.1, 3.1], [2.5, 2.7, 1.1], [1.8, .7]), sec(5.0, [2.0, 2.8], [2.4, 2.4, 1.3], [1.7, .9])], { m: 'main' })
    k.mirror(() => {
      k.at(3.35, 0, 0, () => { slice(k, [[-7.3, 4.1], [-6.6, 3.0], [-5.2, 2.55], [5.3, 2.4], [5.75, 2.3], [5.75, 2.75], [5.3, 3.0], [2.0, 3.0], [-3.4, 3.1], [-5.4, 3.45], [-6.9, 4.5]], 2.3, { m: 'main', b: .14 }) })
      k.at(4.4, 0, 0, () => { slice(k, [[-7.6, 4.4], [-6.0, 2.9], [-3.8, 1.75], [-1.0, 1.35], [2.0, 1.45], [4.6, 2.0], [5.8, 2.75], [2.0, 2.9], [-3.4, 3.0], [-5.6, 3.5], [-7.2, 4.7]], .34, { m: 'main', b: .12 }); for (const [z, r] of [[1.6, .36], [-.2, .46], [-2.0, .36]]) k.at(.18, 2.2, z, () => k.lathe([[r, 0], [r, .12], [r * .7, .2], [0, .2]], { axis: 'x', n: 14, m: 'metal', hi: [1] })) })
      k.at(4.62, 2.55, -4.9, () => k.box(.16, .3, 2.2, { m: 'panel', b: .05 }), [.5, 0, 0])
      // the front guards, each bent down over the end of its track
      k.at(3.35, 2.35, 6.3, () => k.box(2.3, .34, 1.5, { m: 'main', b: .1 }), [.62, 0, 0]); k.at(3.35, 2.66, 5.2, () => { k.box(1.5, .5, 1.2, { m: 'trim', b: .12 }) }, [.1, 0, 0])
      // horns around the glass
      for (const [x, z, a] of [[2.75, 2.2, .55], [3.0, -1.0, 1.35]]) k.at(x, 2.9, z, () => slice(k, [[-.8, 0], [.8, 0], [.5, 1.2], [.55, 2.4], [-.1, 1.8], [-.5, 1.0]], .5, { m: 'main', b: .12 }), [0, PI + a, 0])
      k.at(3.0, 3.1, 3.6, () => { dome(k, .72, .62, { m: 'panel', n: 14 }); k.lathe([[.84, -.1], [.84, .08], [.7, .14]], { n: 14, m: 'metal' }) })
      // two purple engines behind
      k.at(1.5, 4.1, -5.6, () => { k.lathe([[0, -.5], [.44, -.5], [.5, -.8], [.7, -.8], [.84, -.6], [.84, 1.0], [.7, 1.2], [0, 1.2]], { axis: 'z', n: 14, m: 'panel', hi: [1, 3] }) }, [-.3, 0, 0])
    })
    // the ramp in front with four hooks
    skin(k, [[[-2.2, 2.5, 4.8], [2.2, 2.5, 4.8], [2.2, 2.9, 4.9], [-2.2, 2.9, 4.9]], [[-2.2, .75, 6.6], [2.2, .75, 6.6], [2.2, 1.0, 6.9], [-2.2, 1.0, 6.9]], [[-2.2, .3, 7.6], [2.2, .3, 7.6], [2.2, .55, 7.8], [-2.2, .55, 7.8]]], { m: 'main' })
    for (const x of [-1.8, -.6, .6, 1.8]) k.at(x, 0, 0, () => slice(k, [[7.0, .55], [7.7, .3], [8.3, .35], [8.45, 1.2], [8.15, 1.25], [8.05, .75], [7.3, 1.1]], .34, { m: 'frame', b: .08 }))
    k.at(0, 3.0, 3.4, () => { k.plate(rect(2.2, 1.4, .2), .3, { m: 'trim', b: .1 }); k.at(0, .3, 0, () => k.one(() => { for (const x of [-.6, -.2, .2, .6]) k.at(x, 0, 0, () => k.box(.14, .1, 1.0, { m: 'ink', b: 0 })) })) })
  })
  const tur = rig.node(null, [0, 3.0, -.7])
  rig.add('turret', tur, k => {
    k.lathe([[3.2, 0], [3.2, .4], [2.95, .6], [2.95, .95], [2.75, 1.1], [0, 1.1]], { n: 28, m: 'main', hi: [1, 3] }); k.lathe([[3.0, .5], [3.16, .56], [3.16, .86], [3.0, .92]], { n: 28, m: 'panel' })
    // the plate with bolts before the glass, and the block behind with the hoses that arch over it
    k.at(0, .5, 2.85, () => { slice(k, [[-.4, 0], [.5, 0], [.3, 1.0], [-.5, 1.7], [-.9, 1.6]], 1.5, { m: 'main', b: .14 }); k.mirror(() => k.at(.34, .75, .42, () => k.lathe([[.2, 0], [.2, .12], [0, .16]], { axis: 'z', n: 10, m: 'metal' }), [-.5, 0, 0])) })
    k.at(0, 0, -3.1, () => { block(k, 3.0, 2.9, 1.3, 'trim', { c: .3 }) })
    skin(k, rows(7, (i, th) => { const a = .5 + th * 1.35, y = 1.0 + Math.sin(a) * 2.62, z = Math.cos(a) * 2.62 - .1 - th * .2, o = 1.2; return [[-.95, y, z], [-.95, y + .3 * Math.sin(a), z + .3 * Math.cos(a)], [.95, y + .3 * Math.sin(a), z + .3 * Math.cos(a)], [.95, y, z]] }).slice(2), { m: 'trim', hi: [1] })
    for (const x of [-.66, 0, .66]) { const H = [[x, 3.6, .7 - Math.abs(x) * .2], [x * 1.05, 4.3, -.3], [x * 1.1, 4.25, -1.8], [x * 1.2, 3.4, -3.0], [x * 1.3, 2.4, -3.6]]; k.tube(H, .34, { m: 'metal', step: 4, n: 9 }); for (const [i, a] of [[1, .2], [2, -.45], [3, -.95]]) k.at(H[i][0], H[i][1], H[i][2], () => k.lathe([[.3, -.16], [.44, -.12], [.44, .12], [.3, .16]], { axis: 'z', n: 10, m: 'frame' }), [a, 0, 0]) }
    k.mirror(() => k.tube([[2.1, .9, -2.3], [2.5, 2.0, -2.9], [1.5, 2.6, -3.3]], .24, { m: 'metal' }))
  })
  // the glass itself and what is in it
  const gun = rig.add('main', tur, k => {
    k.at(0, 2.05, .1, () => brain(k, 1.78))
    k.clear(() => k.at(0, 1.05, 0, () => dome(k, 2.72, 2.75, { m: 'glass', n: 28 })), { cells: 0, full: .2 })
    // the two purple rings around the glass
    k.at(0, 1.05, 0, () => { for (const [a, h] of [[.12, .2], [.8, .1]]) { const R = Math.cos(a) * 2.74, y = Math.sin(a) * 2.72; k.lathe([[R - .06, y - h], [R + .1, y - h * .8], [R + .02 - .1 * a, y + h * .8], [R - .16, y + h]], { n: 28, m: 'panel', hi: [1] }) } })
  })
  rig.main = { ...gun, mouth: [[0, 3.4, 1.6]] }; rig.sockets = {}
  return { tur, t }
} }

// ---------------------------------------------------------------- Slave Miner: a foundry on tracks: four fat kettles with chimneys and purple rims, on a long truck with a barred cab and a round lookout
models['ra2.yuri.slave-miner'] = { paint: { main: '#d8c897', panel: '#8a2fc0', trim: '#a18d5b', frame: '#4f4a40', metal: '#77757a', rubber: '#2d2a2b', glow: '#ff9d3c', accent: '#f3ead0', ink: '#141012', glass: '#f3ead0' }, build(rig) {
  for (const [z, l, n] of [[5.2, 3.6, 3], [.6, 4.9, 4], [-4.6, 4.9, 4]]) tracks(rig, { half: 2.75, z, l, w: 1.4, n, r: .44, front: [.42, .44], back: [.42, .44], rollers: 0, pad: .46 })
  rig.add('body', null, k => {
    // the long bed with a rail
    hull(k, [sec(-7.6, [2.9, 3.1], [3.3, 2.7, 2.0], [2.2, 1.4]), sec(-6.8, [3.1, 3.2], [3.5, 2.8, 1.8], [2.2, 1.0]), sec(3.4, [3.1, 3.2], [3.5, 2.8, 1.8], [2.2, 1.0])], { m: 'main' })
    k.mirror(() => { k.at(3.4, 2.95, -2.2, () => { k.box(.34, 1.0, 10.4, { m: 'main', b: .1 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(.18, .08, -4.2 + i * 1.68, () => k.box(.06, .26, 1.0, { m: 'ink', b: 0 })) }) }); k.at(3.52, 2.15, -2.2, () => k.box(.2, .36, 10.6, { m: 'trim', b: .06 })) })
    // the cab: a square half with a purple door on the right, a round barred bay on the left
    k.at(-1.55, 1.3, 5.2, () => { block(k, 3.3, 4.6, 4.2, 'main', { c: .5, t: .86 }); k.at(-.1, 1.7, 2.06, () => { k.box(1.7, 2.9, .24, { m: 'panel', b: .08 }); k.at(0, .8, .13, () => k.box(.9, .6, .08, { m: 'ink', b: .03 })) }); k.at(-1.66, 2.6, .3, () => { k.box(.12, .9, 1.4, { m: 'ink', b: .03 }); k.one(() => { for (const z of [-.45, 0, .45]) k.at(-.08, 0, z, () => k.box(.1, 1.0, .14, { m: 'main', b: 0 })) }) }); k.at(-1.7, 1.1, -.5, () => k.box(.36, 1.4, 1.9, { m: 'panel', b: .1 })); k.at(0, 4.55, -.2, () => k.grille(1.5, 1.5, 4)) })
    const O = scaled(oval(1.75, 1.75, 8, PI / 8), 1, 1)
    k.at(1.6, 1.0, 5.6, () => {
      k.loft([{ y: 0, p: scaled(O, .92) }, { y: .5, p: O }, { y: 1.6, p: O }, { y: 1.75, p: scaled(O, .96) }], { m: 'trim' }); k.loft([{ y: 1.7, p: scaled(O, .96) }, { y: 4.2, p: scaled(O, .98) }, { y: 4.5, p: scaled(O, 1.04) }, { y: 4.7, p: scaled(O, .9), hi: true }], { m: 'main' })
      for (const a of [0, PI / 4, PI / 2, -PI / 4]) k.at(0, 3.0, 0, () => k.at(0, 0, 1.6, () => { k.box(1.0, 1.15, .14, { m: 'ink', b: .03 }); k.one(() => { for (const x of [-.32, 0, .32]) k.at(x, 0, .1, () => k.box(.12, 1.2, .1, { m: 'main', b: 0 })) }) }), [0, a, 0])
    })
    k.at(1.6, .9, 7.5, () => { slice(k, [[-.6, 0], [.5, -.3], [.7, -.05], [.5, 1.2], [-.5, 1.4]], 1.9, { m: 'trim', b: .12 }) }); k.at(-1.6, 1.0, 7.3, () => k.box(2.4, .9, .7, { m: 'frame', b: .12 }))
    k.at(-2.6, 5.1, 6.9, () => k.lathe([[0, -.3], [.36, -.3], [.4, .2], [.3, .2], [0, .1]], { axis: 'z', n: 12, m: 'accent' }))
    // shields between the cab and the kettles
    k.mirror(() => k.at(2.75, 0, 2.7, () => slice(k, [[-1.0, 2.8], [1.0, 2.8], [1.0, 6.3], [.2, 6.3]], .5, { m: 'main', b: .12 })))
    // the kettles
    for (const z of [.35, -4.0]) k.mirror(() => k.at(1.55, 3.0, z, () => {
      k.lathe([[1.62, 0], [1.68, .3], [1.62, 1.1], [1.36, 1.9], [1.02, 2.5], [.98, 2.7]], { n: 20, m: 'metal', soft: true }); k.lathe([[.98, 2.5], [1.24, 2.56], [1.24, 3.0], [1.02, 3.1]], { n: 20, m: 'main', hi: [1] })
      k.lathe([[.86, 3.0], [.84, 5.1]], { n: 18, m: 'metal' }); k.lathe([[.84, 4.6], [1.12, 4.7], [1.12, 5.6], [1.0, 5.72], [.76, 5.72], [.74, 4.9], [0, 4.9]], { n: 18, m: 'panel', hi: [1, 2] }); k.lathe([[.75, 4.95], [0, 4.95]], { n: 18, m: 'ink' })
    }))
    k.at(0, 4.2, -1.8, () => { k.box(1.0, .5, 5.2, { m: 'frame', b: .1 }) }); k.mirror(() => { k.tube([[1.55, 5.2, -.9], [1.55, 5.2, -2.8]], .3, { m: 'trim', step: 1 }); k.tube([[2.2, 4.4, -5.5], [2.5, 4.9, -6.6], [2.5, 3.4, -7.0]], .32, { m: 'trim' }) })
    k.at(0, 3.0, -6.9, () => block(k, 3.4, 1.7, 1.0, 'main', { c: .2 }))
  })
  // the lookout on the cab turns, its gun in the slit
  const tur = rig.node(null, [1.6, 5.7, 5.4])
  rig.add('turret', tur, k => { k.lathe([[1.15, 0], [1.15, 1.1], [1.0, 1.4], [.7, 1.52], [0, 1.52]], { n: 18, m: 'main', hi: [1] }); skin(k, rows(6, (i, t) => { const a = -1.1 + t * 2.2, s = Math.sin(a), c = Math.cos(a); return [[s * 1.1, .45, c * 1.1], [s * 1.24, .45, c * 1.24], [s * 1.24, .85, c * 1.24], [s * 1.1, .85, c * 1.1]] }), { m: 'ink' }) })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, .65, 1], () => k.mirror(() => k.at(.28, .65, .9, () => k.lathe([[.22, 0], [.22, .5], [.15, .6], [.15, 1.7], [.23, 1.75], [.23, 2.1], [0, 2.1]], { axis: 'z', n: 10, m: 'rubber' })))))
  rig.main = { ...gun, mouth: [[.28, .65, 3.0], [-.28, .65, 3.0]] }; rig.sockets = {}
  return { tur }
} }
