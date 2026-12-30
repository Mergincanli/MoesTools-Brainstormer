// Units of Planetary Annihilation: flat blue plates on dark machinery, cut at sharp angles.
import { both, oval, rect, scaled } from '../shape.js'
import { ball, cross, fin, sec, hull, skin, sub, unit } from '../forms.js'
import { afloat } from '../air.js'
import { spinner, tracks, walk } from '../frames.js'

export const models = {}
const PI = Math.PI
const BLUE = { main: '#2f86df', frame: '#3a424e', trim: '#8fc3f2', panel: '#1b58a8', metal: '#929ba6', rubber: '#23272e', glow: '#8ff2ff', accent: '#e4f3ff', ink: '#090c12', glass: '#7fd8ff' }
/** A block that is cut at an angle on all sides. */
const chunk = (k, p, h, t = .78, m = 'main') => k.loft([{ y: 0, p }, { y: h * .55, p }, { y: h * .94, p: p.map(([x, z]) => [x * t, z * t]) }, { y: h, p: p.map(([x, z]) => [x * (t - .05), z * (t - .05)]), hi: true }], { m })

// ---------------------------------------------------------------- Kaiju: a long hover warship with a forked bow and stern, skirts at its sides and four turrets
models['pa.shared.kaiju'] = { paint: BLUE, build(rig) {
  const root = afloat(rig, 3.6, .14, .8)
  rig.add('body', root, k => {
    // the deck house runs the whole length, the skirts slope away from it
    k.loft([{ y: -1.4, p: both([[1.7, 7.2], [2.6, 5], [2.6, -5], [1.7, -6.6]]) }, { y: .2, p: both([[2.0, 7.8], [3.0, 5.2], [3.0, -5.2], [2.0, -7]]) }, { y: 1.0, p: both([[1.5, 7.0], [2.4, 4.6], [2.4, -4.8], [1.5, -6.4]]) }], { m: 'frame' })
    k.at(0, .95, 3.4, () => chunk(k, both([[1.2, 3.4], [2.1, 1.0], [2.1, -1.4]]), .8)); k.at(0, .95, -.9, () => chunk(k, both([[2.2, 2.6], [2.5, 1.2], [2.5, -1.6], [1.9, -2.4]]), 1.3)); k.at(0, .95, -5.0, () => chunk(k, both([[2.0, 1.4], [2.1, -.6], [1.3, -1.9]]), .8))
    // the bridge with its aerials
    k.at(0, 2.2, -1.2, () => { chunk(k, both([[1.1, 1.3], [1.5, .3], [1.5, -1.0], [1.0, -1.5]]), 1.0, .74, 'panel'); k.at(0, .5, 1.22, () => k.box(1.3, .22, .16, { m: 'glow', b: .03 }), [-.3, 0, 0]); for (const [x, z, h] of [[-.6, -.6, 2.3], [.5, -.9, 1.7], [.1, -.2, 1.3]]) k.at(x, .95, z, () => k.lathe([[.13, 0], [.07, h], [0, h]], { n: 6, m: 'metal' })) })
    k.mirror(() => {
      // two prongs in front, two behind
      const prong = (l, w, drop) => k.loft([{ y: -1.3, p: [[-w * .5, 0], [w * .7, 0], [w * .5, l * .55], [0, l * .8]] }, { y: -.1, p: [[-w * .6, 0], [w, 0], [w * .72, l * .6], [0, l]] }, { y: .8, p: [[-w * .5, 0], [w * .7, 0], [w * .5, l * .55], [0, l * .85]] }, { y: .9, p: [[-w * .4, .1], [w * .6, .1], [w * .4, l * .5], [0, l * .75]], hi: true }], { m: 'main' })
      k.at(1.9, .2, 5.0, () => prong(6.4, 1.6), [.05, .1, 0]); k.at(2.0, .2, -4.4, () => k.at(0, 0, 0, () => prong(6.0, 1.5), [0, 0, 0], [-1, 1, 1]), [-.03, PI - .1, 0])
      // the skirts, in two pieces with a gap, each with a darker lower edge and lights
      for (const [z0, z1, c] of [[.5, 6.0, 1.0], [-6.2, -.1, -1.0]]) { const a = c > 0 ? 1.6 : .7, b = c > 0 ? .7 : 1.6; skin(k, [[[2.5, .75, z0], [2.5, 1.0, z0], [2.5, 1.0, z1], [2.5, .75, z1]], [[4.6, -.8, z0 + b * .4], [4.7, -.5, z0 + b * .4], [4.7, -.5, z1 - a * .7], [4.6, -.8, z1 - a * .7]], [[5.0, -2.2, z0 + b], [5.15, -2.1, z0 + b], [5.15, -2.1, z1 - a * 1.4], [5.0, -2.2, z1 - a * 1.4]]], { m: 'main', hi: [] }); k.at(4.94, -1.2, (z0 + z1) / 2, () => k.box(.2, .5, (z1 - z0) * .46, { m: 'panel', b: .05 }), [0, 0, .25]); k.at(3.7, .3, (z0 + z1) / 2, () => k.box(.8, .16, (z1 - z0) * .4, { m: 'panel', b: .05 }), [0, 0, -.68]) }
      k.at(4.55, -.5, .2, () => k.box(.5, 1.1, .5, { m: 'frame', b: .1 }), [0, 0, .3])
    })
  })
  // what it floats on: a row of pads that glow
  rig.add('drive', root, k => { k.at(0, -1.5, 0, () => k.loft([{ y: -.6, p: both([[1.4, 5.8], [2.4, 4.4], [2.4, -4.6], [1.4, -5.8]]) }, { y: .2, p: both([[1.9, 6.6], [3.0, 4.8], [3.0, -5], [1.9, -6.4]]) }], { m: 'rubber' })); k.mirror(() => { for (const z of [-4.2, -1.4, 1.6, 4.4]) k.at(3.1, -2.0, z, () => { k.lathe([[.8, .3], [1.0, 0], [.85, -.2]], { n: 12, m: 'metal' }); k.lathe([[.8, -.18], [0, -.3]], { n: 12, m: 'glow' }) }) }) })
  // the guns: two twin turrets on the middle line and a smaller one on each side
  const turret = (k, s, l) => { k.lathe([[1.15 * s, 0], [1.15 * s, .3 * s], [.9 * s, .4 * s]], { n: 12, m: 'frame' }); k.at(0, .3 * s, 0, () => chunk(k, both([[.6, 1.3], [1.15, .5], [1.05, -.9], [.6, -1.3]]).map(([x, z]) => [x * s, z * s]), 1.0 * s, .72)); k.mirror(() => k.at(.42 * s, .78 * s, 1.0 * s, () => { k.box(.44 * s, .5 * s, .8 * s, { m: 'frame', b: .06 }); k.rod(.17 * s, l, { m: 'metal', n: 8 }); k.at(0, 0, l - .3, () => k.lathe([[.24 * s, 0], [.24 * s, .4], [.13 * s, .42]], { axis: 'z', n: 8, m: 'metal' })) })) }
  rig.main = rig.add('main', root, k => { k.at(0, 1.72, 4.0, () => turret(k, 1.05, 3.4)); k.mouth([0, 2.5, 8.4]) }); rig.main.mouth = [[.42, 2.5, 8.4], [-.42, 2.5, 8.4]]; rig.main.move = {}
  rig.add('rear', root, k => k.at(0, 1.72, -5.2, () => turret(k, .95, 3.0), [0, PI, 0]))
  rig.second = rig.add('secondary', root, k => k.mirror(() => k.at(2.75, 1.0, 1.2, () => turret(k, .62, 1.9), [0, .5, 0]))); rig.second.mouth = [[3.6, 1.5, 3], [-3.6, 1.5, 3]]; rig.second.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- what the robots and vehicles below share
/** The blue of the robots: strong blue plates, yellow marks, blue-grey machinery. */
const COBALT = { main: '#2d63e2', frame: '#4a5468', trim: '#ecc62c', panel: '#1f43ae', metal: '#b4becd', rubber: '#2b303c', glow: '#ffffff', accent: '#e8eef8', ink: '#0a0d16', glass: '#8fd4ff' }
/** The orange of the pictures of the TITANS edition: orange plates, red marks, white and slate machinery. */
const AMBER = { main: '#f39a1e', frame: '#4d5c7a', trim: '#e8402c', panel: '#c06c12', metal: '#eae6da', rubber: '#272c38', glow: '#fffbe8', accent: '#ffffff', ink: '#0c0e16', glass: '#ff9a4a' }
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0, yaw = 0) => k.at(x, y, z, () => k.at(0, 0, 0, fn, [PI / 2 + tilt, 0, 0]), [0, yaw, 0])
/** A shape cut from a side view: corners [z, y], th thick, its middle at x. */
const slice = (k, x, pts, th, m = 'main', b = .1) => k.at(x, 0, 0, () => fin(k, pts, th, { b, m }))
/** Slabs with cut corners on top of each other: [y, width, depth, z, worn]. */
const pile = (k, rows, { c = .22, m = 'main', x = 0 } = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(rect(w, d, Math.min(w, d) * c), 1, 1, x, z), hi })), { m })
/** An outline with eight corners, w wide and h high around the middle, its corners cut by c. */
const cut = (w, h, c, x = 0, y = 0) => rect(w, h, c).map(([a, b]) => [a + x, b + y])
/** A square bar from A to B, w wide and h high. */
const beam = (k, A, B, w, h = w, { m = 'metal', ref = [0, 1, 0], c = Math.min(w, h) * .22 } = {}) => {
  const t = unit(sub(B, A)), s = unit(cross(ref, t)), u = cross(t, s), ring = P => [[-w / 2 + c, h / 2], [w / 2 - c, h / 2], [w / 2, h / 2 - c], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2], [-w / 2 + c, -h / 2], [-w / 2, -h / 2 + c], [-w / 2, h / 2 - c]].map(([a, b]) => P.map((q, i) => q + s[i] * a + u[i] * b))
  skin(k, [ring(A), ring(B)], { m, hi: [1, 7] })
}
/** Such a bar along more points. */
const bars = (k, pts, w, h, o) => k.one(() => { for (let i = 0; i + 1 < pts.length; i++) beam(k, pts[i], pts[i + 1], w, h, o) })
/** Two legs on a frame that walks. hip and foot: [x, y, z] and [x, z left, z right]. bend -1: the joint is behind. */
const biped = (rig, o, make) => walk(rig, 'soviet', { stride: o.stride ?? 5, duty: .6, lift: o.lift ?? 1, bob: .12, sway: .2, tilt: .015, rams: false, make, legs: [1, -1].map((s, i) => ({ s, hip: [s * o.hip[0], o.hip[1], o.hip[2]], foot: [s * o.foot[0], o.foot[1 + i]], a: o.a, b: o.b, h: o.h, bend: o.bend ?? 1, yaw: s * (o.toe ?? .12), at: i * .5 })) })

// ---------------------------------------------------------------- Bluehawk: a big blue box with teeth around its lid, tipped forward on four legs, and two long slab feet in front with three yellow bars
models['pa.shared.bluehawk'] = { paint: COBALT, build(rig) {
  const make = {
    thigh(k, a, kind) {
      if (kind === 'front') { pile(k, [[-a - .1, .5, .6], [.2, .56, .66]], { m: 'metal' }); k.at(0, 0, -.42, () => pile(k, [[-a, .3, .3], [.1, .3, .3]], { m: 'frame' })) }
      else { pile(k, [[-a - .1, .7, .8], [-a * .5, .95, 1.1], [.45, .85, 1.0, 0, true]], { m: 'main' }) }
    },
    knee: (k, kind) => { const q = kind === 'front' ? .32 : .42; k.lathe([[0, -q], [q, -q], [q, q], [0, q]], { axis: 'x', n: 10, m: 'frame' }) },
    shin(k, b, kind) {
      if (kind !== 'front') { pile(k, [[-b, .62, .7], [-b + .5, .95, 1.05, .06], [-.2, .72, .8, 0], [.1, .6, .66, 0, true]], { m: 'main' }); return }
      // the slab: narrow above, wide below, blue at the sides and grey in front
      k.loft([[-b - .3, 1.15, .85, -.1], [-b + .12, 1.42, 1.2, 0], [-.7, 1.1, .95, .02], [.42, .66, .55, .08], [.52, .5, .4, .08, true]].map(([y, w, d, z, hi]) => ({ y, p: scaled(rect(w, d, .18), 1, 1, 0, z), hi })), { m: 'main' })
      front(k, 0, -b * .5 + .08, .46, () => { k.plate(both([[.27, -1.42], [.58, .78], [.5, 1.2]]), .3, { m: 'metal', b: .1 }); for (const [z, w, l] of [[-.5, .5, .2], [-.12, .58, .2], [.46, .66, .46]]) k.at(0, .29, z, () => k.box(w, .12, l, { m: 'trim', b: .03 })) }, -.1)
    },
    foot(k, h, kind) {
      const f = kind === 'front', q = f ? 1 : .74
      pile(k, [[-h, 1.3 * q, 1.2 * q, -.1], [-h + .38, 1.36 * q, 1.2 * q, -.1], [.1, .8 * q, .7 * q, -.1, true]], { m: 'frame' })
      k.one(() => { for (const x of [-.4, .4]) k.at(x * q, -h, .62 * q, () => pile(k, [[0, .64 * q, .7 * q], [.4 * q, .64 * q, .64 * q], [.56 * q, .5 * q, .44 * q, -.08, true]], { m: 'rubber' })) })
    },
  }
  const frame = walk(rig, 'soviet', { stride: 4.4, duty: .62, lift: .8, bob: .08, sway: .08, tilt: .008, rams: false, make, legs: [
    ...[1, -1].map((s, i) => ({ s, kind: 'front', hip: [s * 2.0, 4.0, .25], foot: [s * 2.5, 2.05], a: 1.35, b: 2.35, h: .72, bend: -1, yaw: s * .14, at: i * .5 })),
    ...[1, -1].map((s, i) => ({ s, kind: 'hind', hip: [s * 1.0, 3.3, -1.3], foot: [s * 1.6, -2.35], a: 1.5, b: 1.55, h: .62, bend: 1, yaw: s * .2, at: .25 + i * .5 }))] })
  const oct = r => [[r * .5, r], [r, r * .45], [r, -r * .55], [r * .6, -r], [-r * .7, -r], [-r, -r * .5], [-r, r * .5], [-r * .5, r]]
  rig.add('body', frame, k => {
    k.at(0, 4.2, .2, () => {
      // the yoke of the shoulders, in links
      slice(k, 0, oct(.92), 1.5, 'main'); slice(k, 0, oct(.7), 4.2, 'frame')
      k.mirror(() => { slice(k, 1.2, oct(.84), .72, 'metal'); slice(k, 2.02, [[.55, 1.02], [1.05, .4], [.95, -.7], [-.8, -.7], [-1.05, .3], [-.6, 1.02]], .86, 'main', .14); slice(k, 2.5, [[.4, .8], [.78, .3], [.7, -.62], [-.6, -.62], [-.8, .3], [-.4, .8]], .2, 'metal'); k.at(2.62, -.36, 0, () => k.box(.16, .62, .72, { m: 'trim', b: .05 })) })
      // the head hangs under it: a small box with one lamp and two prongs
      k.at(0, -.86, .82, () => { pile(k, [[-.55, .8, .9], [-.4, 1.05, 1.1], [.3, 1.05, 1.1], [.45, .85, .9, 0, true]], { m: 'metal' }); k.at(.2, -.05, .56, () => k.box(.5, .5, .14, { m: 'frame', b: .04 })); k.at(.2, -.05, .65, () => k.box(.34, .36, .1, { m: 'glow', b: .03 })); k.one(() => { for (const x of [-.22, .16]) beam(k, [x, .4, .35], [x, .95, .15], .15, .2, { ref: [1, 0, 0] }) }) })
    })
    // the dark trunk to the hind legs
    slice(k, 0, [[.6, 4.0], [-1.5, 4.1], [-2.0, 3.5], [-1.7, 2.7], [-.6, 2.6], [.4, 3.2]], 1.3, 'frame')
    k.mirror(() => k.at(.95, 3.3, -1.3, () => k.lathe([[0, -.5], [.52, -.5], [.52, .62], [0, .62]], { axis: 'x', n: 10, m: 'frame' })))
  })
  const tur = rig.node(frame, [0, 4.95, -.25])
  rig.add('turret', tur, k => {
    k.lathe([[.95, -.2], [.95, .12], [.7, .3], [0, .3]], { n: 12, m: 'frame' })
    // the two arms that hold the box from behind
    k.mirror(() => { slice(k, 1.62, [[.3, -.35], [-.9, -.6], [-2.1, 1.0], [-1.95, 1.5], [-1.45, 1.7], [-.2, .5]], .36, 'metal', .1); k.at(1.84, .5, -1.1, () => k.box(.12, .62, .5, { m: 'trim', b: .04 }), [.7, 0, 0]) })
    k.at(0, .5, -2.0, () => k.box(2.6, .55, .6, { m: 'frame', b: .1 }))
  })
  const PITCH = .56, W = 3.1, H = 2.35, L = 2.7
  rig.main = rig.add('main', tur, k => k.moving('recoil', [0, 1, 0], () => k.at(0, .3, .1, () => {
    pile(k, [[0, W * .84, L * .8, .1], [.4, W, L], [H - .12, W, L], [H, W - .2, L - .2, 0, true]], { m: 'main', c: .05 })
    k.at(0, H, 0, () => {
      // the lid: a yellow stripe, blocks along both sides, a row of wedges behind
      k.at(0, -.02, .12, () => k.plate(rect(.56, L * .84), .1, { m: 'trim', b: .03 }))
      k.mirror(() => k.one(() => { for (const z of [-.72, .02, .76]) k.at(W / 2 - .2, -.12, z, () => k.box(.62, .5, .42, { m: 'metal', b: .08 })) }))
      k.at(0, .02, -L / 2 + .16, () => { k.box(W, .3, .62, { m: 'frame', b: .06 }); k.one(() => { for (let i = 0; i < 5; i++) k.at((i - 2) * .58, .14, 0, () => k.plate(i % 2 ? [[-.27, -.26], [.1, -.26], [.27, .26], [-.1, .26]] : [[-.1, -.26], [.27, -.26], [.1, .26], [-.27, .26]], .2, { m: 'metal', b: .05 })) }) })
    })
    // the open frame on its front edge
    k.at(0, H - .02, L / 2 - .02, () => { const P = [[-1.62, -.75], [-1.5, .2], [-.8, 1.45], [.8, 1.45], [1.5, .2], [1.62, -.75]].map(([x, y]) => [x, y, .06]); bars(k, P, .34, .3, { ref: [0, 0, 1] }); beam(k, [-1.5, .06, .06], [1.5, .06, .06], .3, .26, { ref: [0, 0, 1] }) }, [.3, 0, 0])
    // a dark seam and a hatch on the front
    k.at(0, 1.0, L / 2 + .02, () => k.box(2.0, .1, .06, { m: 'ink', b: 0 }))
  }, [PITCH, 0, 0])))
  const dir = [0, Math.cos(PITCH), Math.sin(PITCH)]
  rig.main.dir = dir; rig.main.mouth = [[-.7, .3 + 2.6 * dir[1], .1 + 2.6 * dir[2]], [.7, .3 + 2.6 * dir[1], .1 + 2.6 * dir[2]]]
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Gil-E: a thin robot on long legs that bend back, a rifle longer than its body for a right arm and a big grey can on its back
models['pa.shared.gil-e'] = { paint: COBALT, build(rig) {
  const frame = biped(rig, { hip: [.92, 4.3, -.1], foot: [1.25, .6, -.1], a: 2.15, b: 1.9, h: .72, bend: -1, toe: .16, stride: 4.6, lift: .9 }, {
    thigh(k, a) {
      // the bone runs back to the joint; the long blue box hangs straight down in front of it
      pile(k, [[-a - .1, .42, .5], [.1, .5, .6]], { m: 'frame' })
      k.at(0, .3, .1, () => { pile(k, [[-2.4, .8, .95], [-2.25, .96, 1.1], [-.2, .96, 1.1], [0, .76, .9, 0, true]], { m: 'main' }); k.at(.42, -.7, -.1, () => k.box(.34, 1.4, .7, { m: 'metal', b: .1 })); front(k, 0, -2.05, .52, () => { k.plate(both([[.34, -.4], [.3, .1], [.16, .55]]), .22, { m: 'trim', b: .07 }) }); k.at(0, -1.88, .46, () => k.lathe([[0, -.4], [.3, -.4], [.3, .4], [0, .4]], { axis: 'x', n: 8, m: 'metal' })) }, [-.52, 0, 0])
      beam(k, [0, -1.65, .62], [0, -a, 0], .46, .5, { m: 'frame', ref: [1, 0, 0] })
    },
    knee: k => k.lathe([[0, -.42], [.4, -.42], [.46, -.3], [.46, .3], [.4, .42], [0, .42]], { axis: 'x', n: 12, m: 'metal' }),
    shin(k, b) { pile(k, [[-b - .05, .86, .8, .1], [-b + .25, 1.0, 1.0, .08], [-.45, .86, .8, .1], [-.1, .62, .56, .12, true]], { m: 'main' }); front(k, 0, -b * .56, .58, () => k.plate(both([[.12, -.55], [.12, .62]]), .1, { m: 'metal', b: .03 }), -.04); k.at(.5, -b * .55, .1, () => k.box(.1, .8, .5, { m: 'panel', b: .03 })) },
    foot(k, h) {
      pile(k, [[-h + .1, .8, .8, -.2], [.12, .6, .6, -.1, true]], { m: 'frame' })
      k.loft([{ y: -h, p: both([[.55, -.35], [.64, 1.15]]) }, { y: -h + .22, p: both([[.55, -.35], [.64, 1.2]]) }, { y: -h + .72, p: both([[.42, -.3], [.44, .4]]) }, { y: -h + .8, p: both([[.36, -.24], [.36, .32]]), hi: true }], { m: 'main' })
      k.mirror(() => k.at(.42, -h, -.62, () => pile(k, [[0, .36, .8], [.3, .36, .7], [.6, .24, .3, .2, true]], { m: 'metal' }), [0, -.45, 0]))
    },
  })
  rig.add('body', frame, k => {
    k.at(0, 4.3, -.1, () => { k.lathe([[0, -1.05], [.44, -1.05], [.44, 1.05], [0, 1.05]], { axis: 'x', n: 10, m: 'frame' }); pile(k, [[-.55, .6, .8, .05], [-.1, .95, 1.1], [.35, 1.05, 1.0], [.5, .8, .8, 0, true]], { m: 'metal' }); front(k, 0, -.2, .52, () => k.plate(both([[.3, -.35], [.34, .3], [.2, .62]]), .2, { m: 'main', b: .06 }), .04) })
  })
  const tur = rig.node(frame, [0, 4.75, 0])
  rig.add('turret', tur, k => {
    // a thin waist
    for (const [y, w, z] of [[-.05, .8, .06], [.2, .66, .1], [.46, .82, .06]]) k.at(0, y, z, () => pile(k, [[0, w, w * .9], [.24, w + .1, w * .96, 0, true]], { m: 'metal', c: .3 }))
    // the trunk: a hood that leans forward, with one lamp and two yellow plates under it
    pile(k, [[.62, 1.4, 1.2, -.05], [.95, 2.0, 1.9, .05], [1.5, 2.1, 2.15, .1], [2.0, 1.75, 1.7, -.05], [2.1, 1.5, 1.45, -.05, true]], { m: 'main', c: .24 })
    slice(k, 0, [[1.3, 1.62], [.65, 2.24], [-.7, 2.26], [-.85, 1.9], [.5, 1.88], [1.15, 1.35]], 1.0, 'metal')
    k.at(0, 1.28, 1.28, () => { k.box(.66, .7, .56, { m: 'metal', b: .1 }); k.at(0, .02, .3, () => k.box(.36, .5, .12, { m: 'glow', b: .04 })) })
    k.mirror(() => front(k, .56, .92, .95, () => k.plate([[-.24, -.3], [.3, -.3], [.24, .28], [-.1, .52]], .26, { m: 'trim', b: .07 }), -.1))
    // the can on its back, to the left of the middle
    k.at(.45, 1.35, -1.35, () => { pile(k, [[-.9, 1.1, .8], [.4, 1.2, .9]], { m: 'panel' }); pile(k, [[.3, .8, .7], [.7, 1.5, 1.4], [1.5, 1.5, 1.4], [1.66, 1.3, 1.2, 0, true]], { m: 'metal', c: .3 }); pile(k, [[1.6, .9, .8], [1.98, .9, .8], [2.05, .76, .68, 0, true]], { m: 'frame', c: .3 }) })
    // the left arm: a pad, a thin upper arm, and a heavy blue forearm with a hand
    k.at(1.5, 1.45, 0, () => pile(k, [[-.72, .8, 1.1, 0], [-.3, 1.0, 1.35], [.35, .95, 1.3], [.62, .6, .9, 0, true]], { m: 'metal', x: .05 }), [0, 0, -.12])
    beam(k, [1.65, .95, 0], [2.05, .05, -.05], .46, .5, { m: 'frame', ref: [0, 0, 1] })
    k.at(2.12, -.75, .05, () => {
      pile(k, [[-.72, .86, 1.1], [-.6, 1.0, 1.25], [.55, 1.0, 1.25], [.72, .8, 1.05, 0, true]], { m: 'main' }); k.at(.5, .35, 0, () => k.box(.26, 1.15, .6, { m: 'metal', b: .08 })); k.at(0, -.5, 0, () => k.box(1.04, .1, 1.3, { m: 'ink', b: 0 }))
      k.at(0, -1.0, .05, () => { k.box(.6, .4, .8, { m: 'frame', b: .1 }); k.one(() => { for (const z of [-.28, .04, .36]) k.at(.12, -.42, z, () => k.box(.3, .62, .24, { m: 'metal', b: .07 })) }); k.at(-.3, -.28, .3, () => k.box(.24, .5, .24, { m: 'metal', b: .07 })) })
    })
    // the right shoulder
    k.at(-1.45, 1.35, -.05, () => pile(k, [[-.62, .8, 1.1], [-.3, .95, 1.3], [.35, .95, 1.3], [.6, .6, .95, 0, true]], { m: 'metal' }), [0, 0, .1])
  })
  rig.main = rig.add('main', tur, k => k.at(-1.72, 1.05, .2, () => k.moving('recoil', [0, 0, 0], () => {
    slice(k, 0, [[-1.0, .28], [.2, .46], [1.9, .4], [2.1, .15], [2.0, -.25], [-1.1, -.3]], .72, 'metal', .1); slice(k, 0, [[-.9, -.1], [1.1, -.1], [.6, -.62], [-.6, -.7]], .84, 'main', .1)
    slice(k, 0, [[-.6, .42], [1.7, .38], [1.5, .66], [-.3, .72]], .4, 'frame', .07); slice(k, 0, [[1.0, -.35], [1.5, -.35], [1.35, -1.25], [.95, -1.25]], .4, 'metal', .07)
    // the barrel and its long slotted end
    k.at(0, .1, 1.9, () => { k.box(.7, .74, .5, { m: 'metal', b: .1 }) }); k.at(0, .1, 2.0, () => k.rod(.23, 3.1, { m: 'metal', n: 6 }))
    k.at(0, .1, 5.0, () => { k.lathe([[.24, -.12], [.4, 0], [.4, 1.35], [.34, 1.42], [.2, 1.42], [.2, 1.2], [0, 1.2]], { axis: 'z', n: 6, m: 'metal', hi: [3], from: 0 }); k.one(() => { for (const z of [.3, .68, 1.06]) { k.at(0, .05, z, () => k.box(.78, .22, .2, { m: 'ink', b: 0 })); k.at(0, .34, z, () => k.box(.26, .1, .2, { m: 'ink', b: 0 })) } }) })
    // the small lamp beside it that shoots missiles down
    k.at(-.82, .78, .5, () => { bars(k, [[.75, -.35, -.5], [.2, .1, -.5], [0, 0, -.1]], .3, .3, { m: 'frame', ref: [0, 0, 1] }); k.lathe([[0, -.7], [.18, -.7], [.24, -.62], [.24, .5], [.32, .58], [.32, .95], [.24, 1.02], [.2, 1.02]], { axis: 'z', n: 8, m: 'metal', hi: [2, 5] }); k.at(0, 0, .98, () => k.lathe([[.22, 0], [.16, .13], [0, .15]], { axis: 'z', n: 8, m: 'glow' })) })
  })))
  rig.main.mouth = [[-1.72, 1.15, 6.7]]
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Commander (the Alpha): a great block of a chest with one red eye, two slotted stacks behind its head line, square shoulders, and forearms like boxes behind curved shields: red lights on the gun, green on the builder
models['pa.shared.commander'] = { paint: { ...COBALT, rubber: '#ff2415', glow: '#ff4a38', accent: '#7df01e' }, build(rig) {
  const frame = biped(rig, { hip: [1.2, 4.9, -.1], foot: [2.4, .5, -.35], a: 2.15, b: 2.05, h: 1.0, bend: 1, toe: .22, stride: 5.6, lift: 1.1 }, {
    hip: k => k.lathe([[0, -.6], [.7, -.6], [.78, -.5], [.78, .5], [.7, .6], [0, .6]], { axis: 'x', n: 12, m: 'frame' }),
    thigh(k, a) { pile(k, [[-a - .1, .95, 1.0], [-a + .3, 1.3, 1.35, .04], [-.3, 1.4, 1.5, .04], [.35, 1.05, 1.1, 0, true]], { m: 'frame', c: .28 }); front(k, .05, -a * .5, .7, () => k.plate(both([[.34, -.7], [.42, .3], [.26, .66]]), .16, { m: 'metal', b: .06 }), -.03) },
    knee: k => { k.lathe([[0, -.62], [.56, -.62], [.62, -.52], [.62, .52], [.56, .62], [0, .62]], { axis: 'x', n: 12, m: 'frame' }) },
    shin(k, b) {
      // blue, wider to the foot, with a yellow block under the knee
      pile(k, [[-b - .1, 1.5, 1.6, .1], [-b + .3, 1.7, 1.85, .1], [-.6, 1.25, 1.35, .08], [-.1, 1.05, 1.1, .1, true]], { m: 'main' }); k.at(0, -.38, .72, () => k.box(.86, .62, .36, { m: 'trim', b: .1 }), [-.1, 0, 0]); k.at(0, -b * .55, -.92, () => k.box(.8, 1.2, .3, { m: 'frame', b: .08 }))
    },
    foot(k, h) {
      k.lathe([[.98, -h + .02], [.98, -h + .42], [.72, -.18], [.4, .02], [0, .06]], { n: 10, m: 'metal', hi: [3] })
      for (const [t, l] of [[-.62, 1.0], [.62, 1.0], [PI - .7, .6], [PI + .7, .6]]) k.at(0, -h, 0, () => k.at(0, 0, .8, () => k.loft([{ y: 0, p: [[-.42, -.1], [.42, -.1], [.46, l], [-.46, l]] }, { y: .24, p: [[-.42, -.1], [.42, -.1], [.46, l], [-.46, l]] }, { y: .55, p: [[-.34, -.1], [.34, -.1], [.34, l * .6], [-.34, l * .6]], hi: true }], { m: 'main' })), [0, t, 0])
    },
  })
  rig.add('body', frame, k => {
    pile(k, [[4.15, 1.0, 1.2], [4.5, 1.5, 1.5], [5.1, 1.6, 1.5], [5.3, 1.3, 1.2, 0, true]], { m: 'metal' }); front(k, 0, 4.6, .72, () => k.plate(both([[.5, -.4], [.56, .2], [.4, .42]]), .24, { m: 'main', b: .07 }))
    k.at(0, 4.9, -.1, () => k.lathe([[0, -1.3], [.5, -1.3], [.5, 1.3], [0, 1.3]], { axis: 'x', n: 10, m: 'frame' }))
    for (const [y, w] of [[5.25, 1.0], [5.6, 1.2]]) pile(k, [[y, w, w * .9], [y + .3, w + .12, w], [y + .36, w, w * .9, 0, true]], { m: 'metal', c: .3 })
  })
  const tur = rig.node(frame, [0, 5.95, 0])
  rig.add('turret', tur, k => {
    // the chest: wide in the middle, all its corners cut, the front leaning over
    const ring = (y, w, zf, zb, c, hi) => ({ y, hi, p: both([[w / 2 - c, zf], [w / 2, zf - c], [w / 2, zb + c * .8], [w / 2 - c * .8, zb]]) })
    k.loft([ring(.1, 2.3, 1.2, -1.0, .4), ring(.75, 3.3, 1.85, -1.5, .5), ring(1.65, 3.5, 2.15, -1.7, .5), ring(2.55, 3.1, 1.55, -1.5, .5), ring(2.68, 2.85, 1.4, -1.35, .45, true)], { m: 'main' })
    // the jaw under it, and the eye in a dark socket
    k.at(0, .42, 1.62, () => { pile(k, [[-.55, 1.1, .7], [-.4, 1.35, .9], [.38, 1.45, .8], [.5, 1.2, .6, 0, true]], { m: 'metal' }) })
    k.at(0, 2.08, 1.86, () => { k.lathe([[.52, -.2], [.52, .02], [.42, .1], [.32, .1], [.3, 0]], { axis: 'z', n: 8, m: 'panel', hi: [2] }); k.lathe([[.32, .02], [0, .02]], { axis: 'z', n: 8, m: 'ink' }); ball(k, .27, { m: 'rubber', n: 12, rings: 6 }) }, [-.58, 0, 0])
    k.mirror(() => {
      k.at(.88, 1.02, 1.98, () => k.box(.1, .95, .1, { m: 'ink', b: 0 }), [.22, 0, .2])
      // the stacks, with three slots each
      k.at(.72, 2.55, -.35, () => { pile(k, [[0, 1.1, 1.2], [1.35, 1.1, 1.2], [1.5, .94, 1.04, 0, true]], { m: 'metal', c: .12 }); k.one(() => { for (const y of [.36, .72, 1.08]) k.at(0, y, .6, () => k.box(.74, .2, .08, { m: 'ink', b: 0 })) }) }, [-.12, 0, 0])
      // the yellow joint and the shoulder: a block that rises outwards
      k.at(1.95, 1.3, 0, () => fin(k, [[-.95, -.75], [.95, -.75], [1.15, .1], [.8, .85], [-.8, .85], [-1.15, .1]], .85, { m: 'trim', b: .12 }))
      k.at(3.3, 1.75, 0, () => k.at(0, 0, -1.25, () => k.loft([{ y: 0, p: [[-1.0, -.62], [.7, -.79], [1.0, -.5], [1.0, .62], [.7, .93], [-1.0, .72]] }, { y: .15, p: [[-1.08, -.7], [.74, -.88], [1.12, -.54], [1.12, .68], [.74, 1.02], [-1.08, .8]] }, { y: 2.35, p: [[-1.08, -.7], [.74, -.88], [1.12, -.54], [1.12, .68], [.74, 1.02], [-1.08, .8]] }, { y: 2.55, p: [[-.95, -.58], [.68, -.74], [.96, -.46], [.96, .58], [.68, .88], [-.95, .68]], hi: true }].map(q => ({ ...q, p: q.p.map(([a, b]) => [a, -b]) })), { m: 'main' }), [PI / 2, 0, 0]))
      k.at(3.3, 1.72, 1.32, () => { k.box(1.2, .8, .14, { m: 'panel', b: .05 }); k.at(0, -.08, .06, () => k.box(.8, .12, .08, { m: 'ink', b: 0 })) })
      k.at(3.15, .6, 0, () => { pile(k, [[-1.3, .7, .8], [.5, .8, .9]], { m: 'frame' }); k.at(0, -.3, 0, () => k.box(1.0, .5, 1.1, { m: 'metal', b: .12 })) })
    })
  })
  // the forearms point forward: a box with its lights, and a curved shield outside
  const shield = k => k.at(-.02, .05, .1, () => skin(k, [[-1.35, .86], [-1.15, 1], [1.45, 1], [1.7, .86]].map(([z, q]) => [[.55, 1.55], [1.1, 1.2], [1.42, .5], [1.42, -.6], [1.1, -1.3], [.55, -1.7], [.5, -1.45], [.88, -1.12], [1.12, -.55], [1.12, .45], [.88, 1.0], [.5, 1.28]].map(([x, y]) => [x, y * q, z])), { m: 'main', hi: i => i !== 1, paint: (i, j) => (j >= 6 && j <= 10 ? 'trim' : 'main') }), [0, 0, 0], [1, .9, .9])
  const box = (k, long) => { k.at(0, 0, 0, () => k.at(0, 0, -1.2, () => k.loft([{ y: 0, p: cut(1.2, 1.3, .3) }, { y: .3, p: cut(1.5, 1.7, .32) }, { y: 2.3 + long, p: cut(1.5, 1.7, .32) }, { y: 2.45 + long, p: cut(1.3, 1.5, .28), hi: true }].map(q => ({ ...q, p: q.p.map(([a, b]) => [a, -b]) })), { m: 'panel' }), [PI / 2, 0, 0])); k.at(.7, .1, .2, () => k.box(.7, .6, 1.4, { m: 'frame', b: .1 })) }
  const lit = (k, z, m) => { k.at(0, 0, z, () => { k.box(1.25, 1.15, 1.3, { m: 'metal', b: .14 }); k.at(0, -.02, .66, () => k.box(1.25, .1, .06, { m: 'ink', b: 0 })); k.one(() => { for (const y of [.27, -.3]) k.at(0, y, .66, () => k.box(.84, .26, .12, { m, b: 0 })) }) }) }
  const at = [-3.2, -.95, .1]
  rig.main = rig.add('main', tur, k => k.at(...at, () => { k.at(0, 0, 0, () => shield(k), [0, 0, 0], [-1, 1, 1]); k.moving('recoil', [0, 0, 0], () => { k.at(0, 0, 0, () => box(k, .5), [0, 0, 0], [-1, 1, 1]); lit(k, 2.15, 'rubber'); k.at(0, .02, 2.86, () => k.box(.3, .1, .1, { m: 'ink', b: 0 })) }) }))
  rig.main.mouth = [[at[0], at[1], at[2] + 2.95]]; rig.main.move ??= {}
  // the missiles and torpedoes leave from the box under the gun
  rig.second = rig.add('secondary', tur, k => k.at(at[0], at[1] - 1.15, at[2] + .9, () => { k.box(.95, .7, 1.9, { m: 'metal', b: .12 }); k.at(0, 0, .96, () => { k.box(.7, .46, .06, { m: 'frame', b: 0 }); k.one(() => { for (const x of [-.18, .18]) k.at(x, 0, .03, () => k.lathe([[.14, 0], [.14, .06], [0, .06]], { axis: 'z', n: 8, m: 'ink' })) }) }) }))
  rig.second.mouth = [[at[0], at[1] - 1.15, at[2] + 1.95]]
  rig.add('turret', tur, k => k.at(-at[0], at[1], at[2], () => { shield(k); box(k, 0); lit(k, 1.7, 'accent'); k.at(0, -1.12, .8, () => { k.box(.95, .66, 1.5, { m: 'metal', b: .12 }); k.at(0, 0, 0, () => k.box(1.02, .2, .9, { m: 'trim', b: .05 })) }) }))
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Nyx: a tank without a gun: a long round tube lies across it on a turning ring, between two tall aerials, over two wide track pods with three white lamps each
models['pa.shared.nyx'] = { paint: { main: '#2348cc', frame: '#2b3454', trim: '#e0489c', panel: '#36a8ee', metal: '#c9c8c2', rubber: '#1d2338', glow: '#ffffff', accent: '#d6ef3c', ink: '#090b14', glass: '#8fd4ff' }, build(rig) {
  const half = 3.25, w = 2.2
  tracks(rig, { half, l: 9.6, w, n: 5, r: .5, front: [.28, .62], back: [.28, .62], rollers: 0, pad: .8, link: (k, q) => { k.loft([{ y: -.08, p: rect(q, .7) }, { y: .08, p: rect(q, .66) }], { m: 'rubber' }); k.loft([{ y: .07, p: rect(q * .96, .34) }, { y: .24, p: rect(q * .92, .24) }], { m: 'frame', low: false }) } })
  rig.add('body', null, k => {
    k.mirror(() => {
      // the pod: a hood with lamps in front, a light plate in a grey rim outside
      slice(k, half, [[4.35, 1.55], [3.2, 3.2], [2.9, 3.35], [-3.2, 3.35], [-4.35, 1.55], [-3.8, 1.35], [3.8, 1.35]], w + .16, 'main', .14)
      const P = [[4.5, .35], [4.72, .7], [3.25, 3.1], [-3.35, 3.1], [-4.72, .7], [-4.5, .35]]
      slice(k, half + w / 2 + .16, P, .3, 'metal', .08); slice(k, half + w / 2 + .3, P.map(([z, y]) => [z * .93, .62 + (y - .35) * .84]), .24, 'panel', .08)
      k.at(half + .05, 3.33, -.2, () => { k.plate(rect(w * .8, 5.4, .2), .16, { m: 'panel', b: .06 }); k.at(0, .15, .3, () => k.one(() => { for (const z of [-1.2, 1.0]) k.at(0, 0, z, () => k.box(w * .82, .06, .16, { m: 'ink', b: 0 })) })) })
      k.at(half, 2.86, 3.55, () => k.one(() => { for (const x of [-.68, 0, .68]) k.at(x, 0, 0, () => k.box(.5, .5, .4, { m: 'metal', b: .06 })) }), [-.62, 0, 0]); k.at(half, 2.86, 3.55, () => k.one(() => { for (const x of [-.68, 0, .68]) k.at(x, .02, .2, () => k.box(.36, .36, .08, { m: 'glow', b: .03 })) }), [-.62, 0, 0])
    })
    // the hull between them, low, with two ladders of slots in front
    hull(k, [sec(-3.9, [1.7, 2.4], [2.2, 2.0, 1.3], [1.7, 1.0]), sec(-2.8, [1.9, 3.2], [2.3, 2.7, 1.0], [1.8, .75]), sec(2.0, [1.9, 3.2], [2.3, 2.7, 1.0], [1.8, .75]), sec(3.3, [1.7, 2.3], [2.2, 1.9, 1.1], [1.7, .8])], { m: 'main' })
    k.mirror(() => k.at(.78, 1.75, 3.05, () => { pile(k, [[-.95, .8, .7], [.95, .8, .7], [1.05, .66, .56, 0, true]], { m: 'frame', c: .12 }); k.one(() => { for (const y of [-.55, 0, .55]) k.at(0, y, .36, () => k.box(.5, .3, .08, { m: 'ink', b: 0 })) }) }, [-.24, 0, 0]))
    k.at(0, 3.1, 0, () => k.lathe([[2.1, 0], [2.1, .3], [1.8, .5], [0, .5]], { n: 20, m: 'frame', hi: [1] }))
  })
  // the tube turns with the aim, and slowly by itself: it is the aerial
  const tur = rig.node(null, [0, 3.65, 0]), bar = rig.node(tur, [0, 0, 0], [0, PI / 2, 0])
  rig.add('turret', bar, k => {
    const O = (w0, h, y = 1.0) => [[-.5, -.5], [-.5, .16], [-.3, .5], [.3, .5], [.5, .16], [.5, -.5], [.3, -.5], [-.3, -.5]].map(([a, b]) => [a * w0, y + b * h])
    const run = (z0, z1, q, m, paint) => skin(k, [[z0, q * .93], [z0 + .12, q], [z1 - .12, q], [z1, q * .93]].map(([z, s]) => O(2.3 * s, 1.75 * s).map(([a, b]) => [a, b, z])), { m, hi: [], paint })
    k.lathe([[1.5, -.1], [1.5, .25], [1.2, .4], [0, .4]], { n: 16, m: 'frame', hi: [1] })
    run(-4.3, 4.3, .9, 'frame')
    for (const s of [1, -1]) k.at(0, 0, 0, () => {
      const lid = (i, j) => (j === 1 || j === 3 ? 'panel' : j === 2 ? 'panel' : 'main')
      run(2.75, 4.15, 1.02, 'main', lid); run(.95, 2.5, 1.02, 'main', lid)
      k.at(0, 1.84, 0, () => { for (const [z, l] of [[3.45, 1.36], [1.72, 1.5]]) k.at(0, .02, z, () => k.box(.42, .12, l, { m: 'trim', b: .04 })) })
      // grey boxes in a notch on the shoulder
      k.mirror(() => k.at(.98, 1.42, 1.5, () => { k.box(.34, .4, .9, { m: 'ink', b: .03 }); k.one(() => { for (const z of [-.22, .22]) k.at(.06, .04, z, () => k.box(.34, .3, .3, { m: 'metal', b: .05 })) }) }, [0, 0, -.5]))
      // the end: a grey rim, slots, two yellow-green lamps
      run(4.1, 4.45, 1.05, 'metal'); k.at(0, .97, 4.46, () => { k.box(1.86, 1.2, .1, { m: 'main', b: .04 }); k.at(0, 0, .05, () => k.box(.86, .84, .12, { m: 'metal', b: .05 })); k.one(() => { for (const x of [-.24, 0, .24]) k.at(x, 0, .12, () => k.box(.12, .62, .05, { m: 'ink', b: 0 })) }); k.mirror(() => k.at(.7, 0, .06, () => k.box(.24, .8, .1, { m: 'accent', b: .04 }))) })
    }, [0, s > 0 ? 0 : PI, 0])
    // the hump in the middle and the two aerials beside it
    pile(k, [[1.5, 1.7, 1.5], [1.95, 1.7, 1.5], [2.25, 1.0, .8, 0, true]], { m: 'metal' }); k.at(0, 2.22, 0, () => k.plate(rect(.5, .7, .1), .14, { m: 'trim', b: .05 }))
    k.mirror(() => k.at(1.42, .9, 0, () => { pile(k, [[-.6, .7, .8], [.5, .7, .8], [.62, .56, .64, 0, true]], { m: 'frame' }); k.lathe([[.24, .5], [.24, .8], [.17, .95], [.15, 5.0], [.1, 5.1], [0, 5.1]], { n: 8, m: 'rubber' }) }))
  })
  bar.rotation.y = PI / 2
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Atlas: a giant with two long prows for a head, side by side, fins between them, blades that sweep up and back from its shoulders, hanging hands, and two feet like gravestones
models['pa.shared.atlas'] = { paint: AMBER, build(rig) {
  const frame = biped(rig, { hip: [.95, 4.3, -.5], foot: [2.45, 1.7, .55], a: 1.5, b: 1.65, h: 2.95, bend: -1, toe: .2, stride: 7, lift: 1.5 }, {
    hip: k => ball(k, .72, { m: 'frame', n: 12, rings: 7 }),
    thigh(k, a) { pile(k, [[-a - .1, .9, .95], [-a * .5, 1.2, 1.25], [.3, 1.0, 1.0, 0, true]], { m: 'metal' }) },
    knee: k => k.lathe([[0, -.6], [.55, -.6], [.62, -.5], [.62, .5], [.55, .6], [0, .6]], { axis: 'x', n: 12, m: 'frame' }),
    shin(k, b) { pile(k, [[-b, .8, .9], [-.2, 1.0, 1.05], [.1, .7, .7, 0, true]], { m: 'frame' }) },
    foot(k, h) {
      // the gravestone: one tall block, with a white face let into it, cheeks below and two lamps above
      slice(k, 0, [[1.15, -h + .3], [1.25, -.9], [1.05, 1.15], [-.2, 1.4], [-1.05, .8], [-1.3, -.7], [-.7, -h + .3]], 2.0, 'main', .16)
      slice(k, 0, [[1.3, -h], [1.3, -h + .55], [-.8, -h + .55], [-.95, -h]], 1.75, 'frame', .08)
      k.mirror(() => { k.at(1.02, .15, -.1, () => { k.lathe([[.62, 0], [.62, .14], [.5, .2], [.42, .2], [.4, .1], [0, .1]], { axis: 'x', n: 14, m: 'metal', hi: [2] }); k.at(.13, 0, 0, () => k.box(.08, .16, .72, { m: 'trim', b: 0 }), [.6, 0, 0]) }); k.at(.98, -1.6, -.1, () => k.box(.14, .12, 1.7, { m: 'ink', b: 0 }), [.12, 0, 0]) })
    },
  })
  rig.node(null, [0, 0, 0], [0, 0, 0], .86).add(frame) // it is the largest of all, but it has to fit
  // the white faces of the feet: what it stamps with
  const stamp = k => {
    front(k, 0, -.05, 1.12, () => { k.plate([[-.62, -1.2], [.62, -1.2], [.72, -.9], [.72, .35], [.46, .75], [.46, 1.3], [-.46, 1.3], [-.46, .75], [-.72, .35], [-.72, -.9]], .3, { m: 'metal', b: .08 }); k.at(0, .3, .5, () => k.plate(rect(.62, .8, .12), .12, { m: 'metal', b: .04 })) }, -.05)
    front(k, 0, -2.3, 1.2, () => k.plate(rect(1.1, .8, .1), .22, { m: 'metal', b: .06 }), .02); k.at(0, -1.55, 1.24, () => k.box(.34, .7, .2, { m: 'ink', b: 0 }))
    k.mirror(() => { front(k, .74, -1.55, 1.12, () => { k.plate([[-.3, -.75], [.3, -1.05], [.3, 1.1], [-.3, 1.1]], .42, { m: 'main', b: .1 }); k.one(() => { for (const z of [.1, .32, .54]) k.at(0, .42, z, () => k.box(.34, .05, .1, { m: 'ink', b: 0 })) }) }); k.at(.56, 1.2, .98, () => k.box(.72, .42, .5, { m: 'main', b: .1 })); k.at(.62, 1.2, 1.25, () => k.box(.3, .18, .08, { m: 'glow', b: 0 })) })
  }
  rig.main = rig.add('main', rig.soles[0], stamp); rig.main.mouth = [[0, -2.8, 1.2]]; rig.add('main', rig.soles[1], stamp)
  rig.add('body', frame, k => {
    pile(k, [[3.5, 1.2, 1.1, -.5], [3.9, 1.9, 1.7, -.5], [4.7, 2.0, 1.7, -.5], [5.0, 1.4, 1.3, -.5, true]], { m: 'metal' }); front(k, 0, 4.25, .4, () => k.plate(both([[.5, -.4], [.6, .1], [.3, .75]]), .24, { m: 'main', b: .08 }))
  })
  const tur = rig.node(frame, [0, 1.05, -.4])
  rig.add('turret', tur, k => {
    // the spine: grey links with orange shells behind
    for (const [y, w] of [[3.95, 1.1], [4.6, 1.15], [5.25, 1.35], [5.95, 1.6]]) { pile(k, [[y, w * .84, .9], [y + .16, w, 1.1], [y + .46, w, 1.1], [y + .6, w * .84, .9, 0, true]], { m: 'metal' }); k.at(0, y + .3, -.72, () => k.box(w * .8, .46, .6, { m: 'main', b: .1 })) }
    slice(k, 0, [[1.5, 7.3], [1.5, 9.0], [.6, 9.6], [-1.6, 9.5], [-2.0, 7.7], [-1.0, 6.8], [.8, 6.7]], 1.7, 'frame', .16)
    k.mirror(() => {
      // a prow: orange in front, down to a pointed chin; grey behind, up to a spike
      slice(k, 1.28, [[3.35, 9.15], [3.5, 7.5], [2.5, 6.35], [.4, 6.9], [-.9, 7.9], [-1.0, 10.0], [.9, 10.25], [2.3, 9.75]], 1.5, 'main', .16)
      slice(k, 1.25, [[-.7, 7.5], [-.7, 10.35], [-3.9, 12.6], [-4.35, 12.55], [-4.1, 11.9], [-2.3, 9.3], [-1.6, 7.7]], 1.0, 'metal', .12)
      slice(k, 1.98, [[2.7, 9.2], [2.75, 7.9], [1.9, 7.2], [.7, 7.6], [.7, 9.4]], .2, 'panel', .07); slice(k, 2.1, [[1.9, 8.85], [1.9, 8.5], [1.1, 8.3], [.9, 8.55], [.9, 8.8]], .08, 'ink', 0)
      // its face: a white hood with a red lamp and white slits under it
      slice(k, 1.28, [[3.2, 9.5], [4.2, 9.25], [4.3, 8.35], [4.05, 8.15], [3.95, 6.85], [3.45, 6.85], [3.3, 7.5]], 1.12, 'metal', .1)
      k.at(1.28, 8.82, 4.24, () => k.box(.78, .5, .14, { m: 'trim', b: 0 }), [-.1, 0, 0]); k.at(1.28, 7.5, 3.99, () => { k.box(.74, 1.05, .12, { m: 'frame', b: .03 }); k.one(() => { for (const y of [-.33, 0, .33]) k.at(0, y, .06, () => k.box(.5, .18, .08, { m: 'glow', b: 0 })) }) }, [-.08, 0, 0])
      // the fins between the prows
      for (const [x, z, h, t] of [[.4, -.9, 3.2, .12], [.46, -2.1, 2.5, .3]]) k.at(x, 9.2, z, () => { slice(k, 0, [[.45, 0], [.3, h], [-.2, h + .15], [-.5, 0]], .34, 'metal', .07); slice(k, .2, [[.5, 0], [.36, h - .3], [.1, h - .3], [.16, 0]], .14, 'main', .04) }, [-t, 0, -.1])
      // the pod on the shoulder: a white block with slots in front, a long orange blade over it with a red edge
      beam(k, [1.6, 8.7, -.3], [3.4, 8.7, -.1], 1.2, 1.3, { m: 'frame' })
      slice(k, 3.95, [[2.0, 9.5], [2.15, 8.2], [1.2, 7.8], [-.2, 8.0], [-1.0, 9.0], [-2.6, 10.6], [-2.7, 11.1], [-1.2, 10.8], [.7, 10.0]], 1.45, 'metal', .12)
      k.at(3.95, 8.85, 2.14, () => { k.one(() => { for (const y of [-.36, -.08, .2]) k.at(0, y, 0, () => k.box(1.0, .14, .08, { m: 'ink', b: 0 })) }) }, [-.11, 0, 0])
      slice(k, 3.95, [[1.5, 9.65], [1.75, 10.15], [.6, 11.0], [-.4, 11.35], [-1.3, 11.9], [-4.3, 13.1], [-4.75, 12.7], [-3.6, 11.6], [-1.4, 10.8], [.4, 9.9]], 1.2, 'main', .12)
      slice(k, 4.6, [[1.35, 10.15], [1.5, 10.4], [.7, 11.0], [.1, 10.95]], .3, 'trim', .06); slice(k, 4.6, [[-.9, 11.3], [-1.0, 11.75], [-4.3, 13.2], [-4.8, 12.8], [-4.0, 12.1], [-1.6, 11.1]], .3, 'trim', .06)
    })
    slice(k, 0, [[3.0, 9.1], [3.0, 8.6], [1.6, 8.5], [.6, 8.9], [.6, 9.9], [1.3, 9.8], [2.0, 9.15]], .5, 'metal', .08)
  })
  for (const s of [1, -1]) {
    // the arms: they hang, with a round elbow, a spike behind it and a heavy hand
    const arm = rig.node(tur, [s * 4.05, 8.2, 0], [0, 0, s * .06])
    rig.add('turret', arm, k => k.at(0, 0, 0, () => {
      ball(k, .74, { m: 'frame', n: 12, rings: 7 }); beam(k, [0, .1, 0], [.35, -1.55, -.35], 1.25, 1.45, { m: 'main', ref: [1, 0, 0] })
      k.at(.36, -1.85, -.4, () => { k.lathe([[0, -.72], [.6, -.72], [.72, -.6], [.72, .6], [.6, .72], [.46, .72], [.44, .62], [0, .62]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); k.at(.68, 0, 0, () => k.box(.1, .2, .8, { m: 'trim', b: 0 }), [.6, 0, 0]) })
      k.at(.38, 0, 0, () => { slice(k, 0, [[.45, -2.1], [1.5, -4.2], [1.3, -4.7], [.3, -4.7], [-.75, -3.4], [-2.3, -1.9], [-2.2, -1.55], [-.6, -2.1]], 1.4, 'main', .15); slice(k, .74, [[.3, -2.6], [1.0, -4.0], [.4, -4.1], [-.3, -3.2]], .16, 'panel', .05) })
      // the hand
      k.at(.3, -4.75, .85, () => {
        pile(k, [[-1.0, 1.2, 1.5, .1], [-.75, 1.5, 1.8, .1], [.1, 1.5, 1.7, 0], [.4, 1.1, 1.2, 0, true]], { m: 'metal' })
        for (const z of [-.45, .15, .75]) { beam(k, [.38, -.8, z], [.42, -1.75, z + .16], .52, .5, { m: 'metal', ref: [1, 0, 0] }); beam(k, [.4, -1.6, z + .16], [-.2, -2.2, z + .26], .48, .46, { m: 'metal', ref: [0, 0, 1] }) }
        beam(k, [-.6, -.6, .8], [-.6, -1.6, 1.15], .5, .5, { m: 'metal', ref: [1, 0, 0] }); k.at(.76, -.3, .1, () => k.box(.12, .6, 1.0, { m: 'frame', b: .04 }))
      }, [-.2, 0, 0])
    }, [0, 0, 0], [s, 1, 1]))
    rig.tick.push(o => { arm.rotation.x = s * Math.sin((o.roll ?? 0) / 7 * 2 * PI) * .12 * Math.min(1, o.moving ?? 0) })
  }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Manhattan: a wedge of armour as broad as it is long, two high rails along its sides, a dome with a white visor on top, and an open, glowing core behind it
models['pa.shared.manhattan'] = { paint: { ...AMBER, glow: '#ff4010' }, build(rig) {
  tracks(rig, { half: 3.65, l: 6.6, w: 1.7, z: -1.9, n: 4, r: .55, front: [.2, .66], back: [.2, .66], rollers: 0, pad: .8, link: (k, q) => { k.loft([{ y: -.08, p: rect(q, .72) }, { y: .08, p: rect(q, .68) }], { m: 'rubber' }); k.loft([{ y: .07, p: rect(q * .94, .36) }, { y: .22, p: rect(q * .9, .26) }], { m: 'metal', low: false }) }, hub: (k, q) => k.lathe([[0, 0], [q, 0], [q, .4], [q - .12, .5], [q * .5, .5], [q * .5, .72], [0, .72]], { axis: 'x', n: 8, m: 'metal', hi: [2] }) })
  const G = [[4.9, .35], [5.0, .95], [1.5, 4.35], [.9, 4.4]] // the slope of the front
  const up = Math.atan2(G[2][1] - G[1][1], G[1][0] - G[2][0]), mid = [(G[1][0] + G[2][0]) / 2, (G[1][1] + G[2][1]) / 2], len = Math.hypot(G[1][0] - G[2][0], G[2][1] - G[1][1])
  rig.add('body', null, k => {
    slice(k, 0, [[4.7, .3], [4.75, .8], [1.3, 4.1], [-4.0, 4.0], [-4.6, 3.2], [-4.3, .9], [-3.6, .5]], 5.6, 'frame', .12)
    k.mirror(() => {
      // the flank in front of the track, and the apron between its wheels
      slice(k, 3.55, [[3.5, .3], [3.3, 2.0], [2.2, 3.2], [-4.3, 3.2], [-4.6, 2.5], [-3.9, 1.95], [.6, 1.95], [1.3, 1.3], [1.5, .3]], 1.75, 'main', .16); slice(k, 4.36, [[2.9, .6], [2.8, 1.9], [2.0, 2.7], [1.0, 2.5], [1.9, 1.3], [2.0, .6]], .3, 'panel', .08)
      slice(k, 4.42, [[-.6, .55], [-.3, 1.05], [-.9, 1.6], [-3.0, 1.6], [-3.5, 1.05], [-3.2, .55]], .5, 'main', .1); k.at(4.62, 1.35, -1.9, () => k.box(.3, .5, .7, { m: 'trim', b: .06 })); k.at(4.4, 2.5, -1.6, () => k.box(.2, .42, 2.0, { m: 'trim', b: .05 })); k.at(4.35, 2.5, -3.7, () => k.box(.5, .7, 1.1, { m: 'metal', b: .1 }))
      // the rail: it runs past the back, and steps down in front onto three ribs
      slice(k, 3.55, [[4.1, 2.35], [4.1, 3.05], [2.6, 3.95], [2.2, 4.2], [-5.6, 4.95], [-6.0, 4.75], [-5.1, 3.6], [2.0, 2.9], [2.6, 2.4]], .85, 'main', .12)
      slice(k, 3.55, [[4.2, 2.95], [4.2, 3.15], [2.62, 4.08], [2.22, 4.32], [-5.5, 5.07], [-5.6, 4.9], [2.2, 4.1], [2.6, 3.88]], .5, 'metal', .05)
      slice(k, 3.55, [[4.0, .3], [4.0, 2.5], [2.9, 2.6], [2.9, .3]], .7, 'metal', .06); for (const y of [.75, 1.45, 2.15]) k.at(3.55, y, 3.65, () => k.box(1.12, .46, .98, { m: 'main', b: .1 }))
    })
    // the slope: two great plates with a dark seam, folds in them, a bar on each side
    k.at(0, mid[1], mid[0], () => k.at(0, 0, 0, () => {
      // here x is across, +z runs down the slope, y stands off it
      const h = len / 2
      k.at(0, -.3, 0, () => k.plate(rect(6.2, len + .3, .2), .3, { m: 'frame', b: .06 }))
      k.mirror(() => {
        k.plate([[.1, -h + .5], [.95, -h + .5], [1.75, -h + 1.3], [2.0, h - .1], [1.7, h + .25], [.1, h + .25]], .34, { m: 'main', b: .1 })
        k.one(() => { for (const z of [-.35, .95]) for (const [x, zz, l, a] of [[.42, z, .72, PI / 2], [1.02, z + .3, .82, PI / 2 - .75], [1.6, z + .58, .62, PI / 2]]) k.at(x, .34, zz, () => k.box(.1, .06, l, { m: 'trim', b: 0 }), [0, a, 0]) })
        k.at(2.42, 0, .1, () => k.plate([[-.38, -h + .3], [-.02, -h + .3], [.22, h + .2], [-.14, h + .2]], .4, { m: 'main', b: .08 })); k.at(2.78, 0, .1, () => k.plate([[-.26, -h + .3], [-.02, -h + .3], [.24, h + .2], [.0, h + .2]], .3, { m: 'metal', b: .06 }))
        // white cheeks under the dome
        k.at(1.25, .3, -h + .55, () => k.plate([[-.55, -.5], [.75, -.5], [.75, .1], [.1, 1.25], [-.2, 1.25]], .26, { m: 'metal', b: .08 }))
      })
    }, [up, 0, 0]))
    k.at(0, .45, 4.95, () => k.box(6.6, .55, .5, { m: 'rubber', b: .1 }))
    // the dome on its dark ring, with the white visor
    k.at(0, 4.1, .55, () => {
      k.loft([{ y: 0, p: oval(2.05, 1.75, 8, PI / 8) }, { y: .3, p: oval(2.05, 1.75, 8, PI / 8) }, { y: .42, p: oval(1.85, 1.55, 8, PI / 8), hi: true }], { m: 'frame' })
      k.loft([{ y: .4, p: oval(1.65, 1.4, 8, PI / 8) }, { y: .62, p: oval(1.78, 1.52, 8, PI / 8) }, { y: 1.05, p: oval(1.55, 1.3, 8, PI / 8) }, { y: 1.42, p: oval(1.05, .85, 8, PI / 8), hi: true }], { m: 'main' }); k.loft([{ y: .6, p: oval(1.82, 1.56, 8, PI / 8) }, { y: .72, p: oval(1.78, 1.52, 8, PI / 8) }], { m: 'trim' })
      slice(k, 0, [[-1.5, .7], [-1.0, 1.5], [.75, 1.62], [1.5, 1.0], [1.85, .3], [1.5, .2], [.7, 1.2], [-.8, 1.2]], .62, 'metal', .08); k.at(0, .78, 1.7, () => { k.box(.5, 1.1, .06, { m: 'frame', b: 0 }); k.one(() => { for (const y of [-.38, -.12, .14, .4]) k.at(0, y, .05, () => k.box(.36, .15, .06, { m: 'accent', b: 0 })) }) }, [-.55, 0, 0])
    })
    // three white ribs on each side hold the back down
    k.mirror(() => { for (const z of [-.55, -1.45, -2.35]) bars(k, [[1.5, 4.55 - (z < -1 ? .1 : 0), z], [2.35, 4.75, z], [3.55, 4.75, z], [4.35, 3.6, z], [4.55, 2.95, z]], .52, .5, { m: 'metal', ref: [0, 0, 1] }) })
  })
  // the core: a well with a raised rim, the light of the bomb in it
  rig.main = rig.add('main', null, k => k.at(0, 3.85, -2.75, () => {
    const o = r => oval(r, r, 8, PI / 8)
    k.loft([{ y: 0, p: o(1.95) }, { y: .95, p: o(1.8) }, { y: 1.1, p: o(1.62), hi: true }], { m: 'frame', top: false }); k.lathe([[1.62, 1.1], [1.42, 1.1]], { n: 8, m: 'metal', from: PI / 8 }); k.lathe([[1.42, 1.1], [1.1, .4], [0, .4]], { n: 8, m: 'glow', from: PI / 8 })
    k.around(4, () => k.at(0, .62, 1.05, () => k.box(.5, .5, .34, { m: 'panel', b: .06 }))); k.at(0, .4, 0, () => { k.lathe([[.5, 0], [.5, .4], [.36, .52], [0, .52]], { n: 8, m: 'panel', hi: [1] }) })
  }))
  rig.main.mouth = [[0, 5.2, -2.75]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Icarus: a mechanical dragonfly: six wings of black solar cells with orange tips, a white barrel for a tail, two long aerials and thin rods that point forward
models['pa.shared.icarus'] = { paint: { ...AMBER, frame: '#5b6d9a', panel: '#141926', metal: '#cfcfca' }, build(rig) {
  const root = afloat(rig, 4.4, .22, 1.2)
  /** One wing along +Z from its root: l long, w wide, with n cells along it. */
  const panel = (k, l, w, n, flap) => {
    k.plate([[-w / 2, .2], [w / 2, .2], [w / 2, l], [-w / 2, l]], .2, { m: 'frame', b: .04, low: true })
    k.at(0, .17, .4 + (l - .5) / 2, () => k.plate(rect(w * .94, l - .5), .06, { m: 'panel', b: 0 }))
    k.one(() => { const c = (l - .5) / n; k.at(0, .25, .4 + (l - .5) / 2, () => k.box(.13, .08, l - .5, { m: 'metal', b: 0 })); for (let i = 1; i < n; i++) k.at(0, .25, .4 + i * c, () => k.box(w * .9, .08, .13, { m: 'metal', b: 0 })) })
    k.at(0, -.05, l - .06, () => k.plate([[-w / 2 - .07, 0], [w / 2 + .07, 0], [w / 2 + .07, .3], [w * .28, .72], [-w * .28, .72], [-w / 2 - .07, .3]], .34, { m: 'main', b: .08, low: true }))
    if (flap) k.at(flap * w * .5, .02, l * .62, () => k.plate([[0, -l * .3], [flap * .5, -l * .22], [flap * .62, l * .22], [0, l * .36]], .14, { m: 'frame', b: .04, low: true }), [0, 0, flap * .35])
  }
  rig.add('drive', root, k => k.mirror(() => {
    k.at(1.0, .12, .1, () => panel(k, 6.2, 1.95, 6, 1), [-.09, PI / 2 - .02, 0])
    k.at(.95, -.02, -.5, () => panel(k, 4.2, 1.6, 4), [-.05, PI / 2 + .5, 0]); k.at(.7, -.18, -.9, () => panel(k, 3.9, 1.5, 4), [-.02, PI / 2 + .98, 0])
    // the orange corner at the root
    k.at(1.0, .26, .1, () => k.plate([[-.15, -.75], [.95, -.86], [1.7, -.3], [1.35, .86], [-.15, .8]], .3, { m: 'main', b: .08 }), [0, 0, .08])
    // a thruster under it
    k.at(1.75, -.95, .1, () => { k.at(-.35, .45, 0, () => k.box(.4, .9, .5, { m: 'frame', b: .06 }), [0, 0, .5]); k.box(.95, 1.0, 1.35, { m: 'metal', b: .12 }); k.at(.44, 0, 0, () => k.box(.2, 1.1, 1.0, { m: 'main', b: .06 })); k.at(0, .1, .68, () => { k.box(.7, .6, .1, { m: 'frame', b: 0 }); k.one(() => { for (const x of [-.2, 0, .2]) k.at(x, 0, .05, () => k.box(.09, .46, .04, { m: 'ink', b: 0 })) }) }); k.at(0, -.52, 0, () => { k.lathe([[.4, .1], [.46, -.16], [.36, -.2]], { n: 10, m: 'frame' }); k.lathe([[.36, -.16], [0, -.3]], { n: 10, m: 'glow' }) }) })
  }))
  rig.add('body', root, k => {
    const six = (w, h, c) => cut(w, h, c)
    /** A block along Z through outlines [z, w, h, y]. */
    const along = (rows, m, o = {}) => skin(k, rows.map(([z, w, h, y = 0]) => six(w, h, Math.min(w, h) * .28).map(([a, b]) => [a, b + y, z])), { m, hi: [], ...o })
    // the barrel of the tail, with two bands of light, lifted a little
    k.at(0, .35, -1.6, () => { k.one(() => { along([[-4.1, 1.6, 1.4], [-3.75, 2.05, 1.85], [-1.1, 2.15, 1.95]], 'metal'); for (const z of [-3.05, -2.1]) along([[z - .24, 2.13, 1.93], [z + .24, 2.17, 1.97]], 'glow') }); along([[-1.3, 2.3, 2.1], [-.55, 2.2, 2.0]], 'frame') }, [.13, 0, 0])
    // the trunk
    along([[-2.2, 1.4, 1.3, .15], [-1.2, 1.7, 1.45, .1], [.5, 1.7, 1.3, .05], [1.3, 1.2, .9, 0]], 'metal'); k.mirror(() => { k.at(.72, .62, -1.1, () => k.box(.62, .5, 1.7, { m: 'main', b: .12 }), [0, 0, -.35]); k.at(.78, .62, .75, () => { k.box(.36, .42, 1.5, { m: 'metal', b: .1 }); k.at(0, -.12, .1, () => k.box(.46, .3, 1.1, { m: 'main', b: .06 })) }, [-.12, -.12, 0]) })
    // the head: a slate hood with two lit eyes over a white chin
    k.at(0, .1, 1.35, () => { pile(k, [[-.62, 1.2, 1.1], [-.4, 1.5, 1.4], [-.12, 1.5, 1.4, 0, true]], { m: 'metal', c: .3 }); pile(k, [[-.12, 1.55, 1.45], [.2, 1.45, 1.35, -.05], [.72, .8, .7, -.3, true]], { m: 'frame', c: .3 }); k.mirror(() => k.at(.33, .16, .66, () => k.box(.36, .32, .12, { m: 'glow', b: .03 }), [-.5, .32, 0])) })
    // one bent arm in front, a lamp at its end
    beam(k, [0, -.3, 1.7], [0, -1.05, 3.0], .72, .5, { m: 'metal', ref: [1, 0, 0] }); beam(k, [0, .02, 1.95], [0, -.72, 3.2], .5, .22, { m: 'main', ref: [1, 0, 0] }); beam(k, [0, -.9, 2.9], [0, -2.25, 3.55], .66, .5, { m: 'metal', ref: [1, 0, 0] }); k.at(0, -1.62, 3.55, () => k.box(.4, .5, .12, { m: 'glow', b: .03 }), [.45, 0, 0])
    // the two long aerials, up and back
    k.mirror(() => beam(k, [.3, .5, -.2], [.5, 4.3, -2.9], .24, .24, { m: 'rubber', ref: [1, 0, 0] })); k.at(0, .72, -.25, () => k.box(1.0, .5, .7, { m: 'frame', b: .1 }))
  })
  // the rods in front of the wings throw the lightning
  rig.main = rig.add('main', root, k => k.mirror(() => { k.at(1.35, -.12, .7, () => k.box(.62, .5, .7, { m: 'frame', b: .1 })); beam(k, [1.5, .0, .8], [1.62, -.3, 4.2], .22, .22, { m: 'rubber' }); beam(k, [1.2, -.22, .8], [1.26, -.42, 2.7], .22, .22, { m: 'rubber' }) }))
  rig.main.mouth = [[1.62, -.3, 4.3], [-1.62, -.3, 4.3]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Locusts: no body at all: a cloud of round blue specks, thick in the middle and thin at its edge, with a spark in it
models['pa.shared.locusts'] = { paint: { ...COBALT, main: '#2b5cf0', trim: '#5f9bff', panel: '#1b3bc0', glow: '#c9f4ff', glass: '#5fa8ff' }, build(rig) {
  const root = afloat(rig, 3.1, .16, 1.6)
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  /** n specks on their way around the middle: r from, to, how large in the middle and at the edge. The cloud leans, and thins out to a tail above and below. */
  const specks = (tag, n, r0, r1, big, small, speed) => rig.add(tag, spinner(rig, root, [0, 0, 0], speed), k => k.one(() => {
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + rnd() * .9, u = rnd(), q = r0 + (r1 - r0) * u, f = Math.sqrt(1 - y * y), s = (big + (small - big) * u) * (.7 + .6 * rnd())
      k.at(Math.sin(a) * f * q * 1.15 + y * y * y * 1.2, y * q * 1.1, Math.cos(a) * f * q, () => ball(k, s, { m: ['main', 'trim', 'main', 'panel', 'main', 'main'][i % 6], n: 8, rings: 5 }))
    }
  }))
  rig.main = specks('main', 34, .5, 1.3, .3, .2, .7); rig.main.mouth = [[0, 0, 1.2]]
  specks('body', 50, 1.2, 2.1, .27, .18, -.45); specks('drive', 32, 1.9, 2.9, .22, .15, .3)
  rig.add('body', root, k => bars(k, [[-.35, 1.9, .9], [.4, 1.1, 1.4], [-.15, .85, 1.5], [.5, -.1, 1.7], [-.3, -.3, 1.6], [.15, -1.4, 1.2]], .2, .16, { m: 'glow', ref: [0, 0, 1], c: .02 }))
  rig.sockets = {}
} }
