// Everything that walks: legs for any hull, bird walkers, mechs with arms, and six-legged frames.
// A leg is a chain of joints: hip, thigh, shin, foot. A segment hangs down from its joint (-Y) and its armour faces +Z.
import { rect, oval, both, scaled, star } from './shape.js'
import { Vector3, Quaternion, Euler } from 'three'

export const bodies = {}, drives = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sideOf = f => (f === 'allied' || f === 'empire' ? f : 'soviet')

// ------------------------------------------------------------------ outlines and small helpers
/** The outlines of the three badges: a shield with its nose forward, a hexagon with a point forward, a petal with a notch in its tip. */
const shield = (w, l) => both([[w * .36, -l * .5], [w * .5, -l * .38], [w * .5, l * .1], [w * .33, l * .36], [0, l * .5]])
const hexa = (w, l) => [[0, l / 2], [w / 2, l / 4], [w / 2, -l / 4], [0, -l / 2], [-w / 2, -l / 4], [-w / 2, l / 4]]
const petal = (w, l) => both([[0, l * .87], [w * .24, l], [w * .5, l * .62], [w * .46, l * .22], [w * .28, 0]])
/** Turns a plate to the front: x stays across, z goes down, and the thickness comes forward. up: z goes up. */
const front = (k, x, y, z, fn, tilt = 0, up = false) => k.at(x, y, z, () => (up ? k.at(0, 0, 0, fn, [0, PI, 0]) : fn()), [PI / 2 + tilt, 0, 0])
/** Turns a plate to the outer side: x goes down, z stays forward, and the thickness goes out. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A shape cut from a side view: corners [z, y], th thick, around x = 0. */
const slice = (k, pts, th, o = {}) => outer(k, -th / 2, 0, 0, () => k.plate(pts.map(([z, y]) => [-y, z]), th, { low: true, b: .1, ...o }))
/** Pairs of cut marks in a rim, in the middle of the sides [n...] of its outline. */
const cuts = (k, p, y, h, sides, gap = .13) => k.one(() => { for (const i of sides) { const a = p[i], b = p[(i + 1) % p.length], t = Math.atan2(b[0] - a[0], b[1] - a[1]); for (const d of [-gap, gap]) k.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, () => k.at(0, 0, d, () => k.box(.09, h, .06, { m: 'ink', b: 0 })), [0, t, 0]) } })
/** Three blades side by side, each a step shorter, the tips cut at 30 degrees. They run along +Z. */
const feathers = (k, { n = 3, l = 2, w = .45, h = .14, step = .4, fan = 0, m = 'main', b = .05 } = {}) => { for (let i = 0; i < n; i++) k.at(i * w * 1.06, -i * .015, 0, () => k.plate([[0, 0], [w, 0], [w, l - i * step - w * 1.3], [0, l - i * step]], h, { m: Array.isArray(m) ? m[i % m.length] : m, b }), [0, i * fan, 0]) }
/** A cream petal in a purple frame, folded along its middle. It runs along +Z. */
const leaf = (k, w, l, o = {}) => {
  const p = petal(w, l), h = o.h ?? .16
  k.at(0, 0, -.06, () => k.plate(petal(w + .3, l + .2), h, { m: o.edge ?? 'frame', b: .05 }))
  k.at(0, h * .8, 0, () => k.loft([{ y: 0, p }, { y: h * .5, p }, { y: h * .5 + (o.fold ?? .16), p: scaled(p, .34, .74, 0, l * .1), hi: true }], { m: o.m ?? 'main' }))
}
/** The five-fold flower. */
const flower = (k, r, h = .14, m = 'trim') => {
  const p = both([[0, r * .84], [r * .2, r], [r * .38, r * .68], [r * .2, r * .24], [0, r * .1]])
  k.around(5, () => k.plate(p, h, { m, b: .04 }))
  k.at(0, h * .5, 0, () => k.plate(star(r * .42, r * .13), h * .7, { m: 'accent', b: 0 }))
}
/** Free triangles of one surface: k.quad and k.tri inside fn. */
const sheet = (k, m, fn) => k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() })
/** A folded roof with n corners that turn up. R: out to a corner, h: how high the middle is, lift: how far the corners rise. */
const eaves = (k, R, h, { n = 6, lift = .5, th = .2 } = {}) => {
  const at = (i, r, y, y2, dy = 0) => { const a = i * PI / n, c = i % 2 ? Math.cos(PI / n) : 1; return [Math.sin(a) * r * c, (i % 2 ? y2 : y) + dy, Math.cos(a) * r * c] }
  const A = (i, d) => at(i, R * .3, h, h, d), B = (i, d) => at(i, R * .68, h * .36 + lift * .1, h * .3, d), C = (i, d) => at(i, R, lift, 0, d), D = (i, d) => at(i, R * .93, lift * .82 + h * .04, h * .06, d)
  const ring = fn => { for (let i = 0; i < n * 2; i++) fn(i, i + 1) }
  sheet(k, 'main', () => ring((i, j) => { k.quad(B(i), B(j), A(j), A(i)); k.quad(D(i), D(j), B(j), B(i)) }))
  sheet(k, 'frame', () => ring((i, j) => { k.quad(C(i), C(j), D(j), D(i), undefined, undefined, 1); k.quad(C(i, -th), C(j, -th), C(j), C(i)); k.quad(B(i, -th * 1.6), B(j, -th * 1.6), C(j, -th), C(i, -th)); k.quad(A(i, -h * .7), A(j, -h * .7), B(j, -th * 1.6), B(i, -th * 1.6)) }))
}
const pin = (k, x, r = .3, m = 'trim') => k.at(x, 0, 0, () => k.lathe([[r, 0], [r, .1], [r * .7, .18], [0, .18]], { axis: 'x', n: 10, m, hi: [1] }))

// ------------------------------------------------------------------ the segments of a leg, for each side
// kind: 'man' and 'multi' have the knee in front (or on top), 'bird' has it behind.
const limbs = { soviet: {}, allied: {}, empire: {} }

limbs.soviet = {
  hip(k, kind) {
    if (kind === 'multi') { k.lathe([[0, -.85], [.8, -.85], [.92, -.72], [.92, .72], [.8, .85], [0, .85]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); k.mirror(() => pin(k, .84, .5)); return }
    k.lathe([[0, -.8], [.95, -.8], [1.06, -.68], [1.06, .55], [.95, .68], [0, .68]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] })
    k.lathe([[.98, .6], [1.14, .6], [1.14, .82], [1.02, .92], [.8, .92]], { axis: 'x', n: 16, m: 'trim', hi: [2] })
    k.lathe([[.8, .8], [.7, 1.0], [.4, 1.14], [0, 1.18]], { axis: 'x', n: 12, m: 'main', soft: true })
  },
  thigh(k, a) {
    const p = shield(2.15, 2.35), s = c => scaled(p, c, c, 0, .06)
    k.loft([{ y: -a, p: rect(1.05, 1.15, .2) }, { y: .1, p: rect(1.25, 1.35, .25) }], { m: 'frame' })
    k.loft([{ y: -a + .74, p: s(.84) }, { y: -a + 1.05, p: s(.95) }, { y: -.3, p: s(1) }, { y: .34, p: s(.92) }, { y: .5, p: s(.8), hi: true }], { m: 'main', soft: true })
    k.loft([{ y: -a + .5, p: s(.84) }, { y: -a + .74, p: s(.9) }, { y: -a + .82, p: s(.84), hi: true }], { m: 'trim' })
    cuts(k, s(.9), -a + .63, .26, [1, 7])
  },
  knee(k, kind) {
    k.lathe([[0, -.95], [.66, -.95], [.82, -.8], [.82, .8], [.66, .95], [0, .95]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] })
    k.mirror(() => pin(k, .92, .42))
    const cap = () => { k.plate(scaled(shield(1.9, 1.9), 1), .3, { m: 'trim', b: .08 }); k.at(0, .24, 0, () => { const p = shield(1.6, 1.6); k.loft([{ y: 0, p }, { y: .22, p }, { y: .42, p: scaled(p, .72), hi: true }], { m: 'main' }) }) }
    if (kind === 'bird') k.at(0, .05, -.62, cap, [-PI / 2, 0, 0])
    else front(k, 0, .2, .6, cap, -.22)
  },
  shin(k, b, kind) {
    const p = shield(2.1, 2.25), s = (c, dz = 0) => scaled(p, c, c, 0, dz), z = kind === 'bird' ? -.05 : 0
    k.loft([{ y: -b, p: rect(1, 1.05, .2) }, { y: 0, p: rect(1, 1.1, .2) }], { m: 'frame' })
    k.loft([{ y: -b + .4, p: s(kind === 'bird' ? .84 : 1.04) }, { y: -b + .95, p: s(kind === 'bird' ? .92 : 1.02) }, { y: -b * .5, p: s(.86) }, { y: -.75, p: s(.78, z) }, { y: -.62, p: s(.68, z), hi: true }], { m: 'main', soft: true })
    const e = kind === 'bird' ? .92 : 1.12
    k.loft([{ y: -b + (kind === 'bird' ? .3 : .12), p: s(e - .12) }, { y: -b + .42, p: s(e) }, { y: -b + .52, p: s(e - .08), hi: true }], { m: 'trim' })
    cuts(k, s(e), -b + .36, .24, [1, 7])
    // a second slab over the first, a bolt in each corner
    front(k, 0, -b * .45, .78, () => { k.plate(shield(1.3, b * .4), .26, { m: 'panel', b: .07 }); k.bolts([[-.42, .26, -.32], [.42, .26, -.32], [-.42, .26, .1], [.42, .26, .1]], .1, { m: 'trim' }) }, -.13)
  },
  foot(k, h, kind) {
    const round = kind === 'multi', p = round ? oval(1.5, 1.5, 12, PI / 12) : scaled(shield(2.9, 3.9), 1, 1, 0, .4), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: -h, p: s(.95) }, { y: -h + .06, p: s(1) }, { y: -h + .32, p: s(1) }], { m: 'rubber' })
    k.loft([{ y: -h + .3, p: s(.95) }, { y: -h + .62, p: s(.93) }, { y: -h + .72, p: s(.86), hi: true }], { m: 'main' })
    k.loft([{ y: -h + .7, p: s(.72) }, { y: -.12, p: s(.42) }, { y: 0, p: s(.34), hi: true }], { m: 'frame' })
    k.lathe([[0, -.5], [.55, -.42], [.62, 0], [.5, .45], [0, .5]], { axis: 'x', n: 12, m: 'metal' })
    // toe caps
    if (round) k.around(3, () => k.at(0, -h + .32, 1.32, () => k.box(.95, .62, .7, { m: 'metal', b: .12 })), 0)
    else for (const [x, z, t] of [[0, 2.0, 0], [.86, 1.55, .42], [-.86, 1.55, -.42]]) k.at(x, -h + .36, z, () => k.box(.78, .7, .95, { m: 'metal', b: .13 }), [0, t, 0])
  },
}

limbs.allied = {
  hip(k, kind) {
    if (kind === 'multi') { k.lathe([[0, -.7], [.62, -.7], [.7, -.62], [.7, .62], [.62, .7], [0, .7]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] }); k.mirror(() => pin(k, .7, .34)); return }
    k.lathe([[0, -.6], [.86, -.6], [.94, -.5], [.94, .4], [.86, .5], [0, .5]], { axis: 'x', n: 20, m: 'frame', hi: [1, 3] })
    k.lathe([[.9, .44], [.9, .62], [.8, .72], [.52, .72], [.52, .6], [0, .6]], { axis: 'x', n: 20, m: 'main', hi: [1] })
    k.lathe([[.42, .56], [.42, .76], [.3, .84], [0, .84]], { axis: 'x', n: 14, m: 'trim', hi: [1] })
  },
  thigh(k, a) {
    const p = both([[.42, -.95], [.78, -.35], [.66, .5], [0, 1.2]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.lathe([[.4, -a], [.46, -a + .2], [.5, 0]], { n: 10, m: 'frame' })
    k.loft([{ y: -a + .55, p: s(.6, .12) }, { y: -a * .48, p: s(.92, .04) }, { y: -.1, p: s(1) }, { y: .42, p: s(.84, -.06) }, { y: .52, p: s(.72, -.08), hi: true }], { m: 'main' })
    k.mirror(() => outer(k, .7, .1, -.62, () => k.at(0, 0, 0, () => feathers(k, { l: a * .8, w: .32, h: .13, step: .34, m: 'panel' }), [0, PI / 2, 0]), 0))
  },
  knee(k, kind) {
    k.lathe([[0, -.58], [.6, -.58], [.7, -.48], [.7, .48], [.6, .58], [0, .58]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] })
    k.mirror(() => { k.at(.52, 0, 0, () => k.lathe([[.62, 0], [.62, .16], [.52, .24], [.36, .24], [.36, .16], [0, .16]], { axis: 'x', n: 18, m: 'main', hi: [1] })); pin(k, .66, .28) })
    // a blade over the knee
    if (kind === 'bird') slice(k, [[-.3, -.75], [-.8, -.35], [-1.05, .2], [-1.5, 1.05], [-.72, .72], [-.3, .5]], .62, { b: .2 })
    else slice(k, [[.3, -.8], [.86, -.35], [1.0, .35], [1.18, 1.3], [.55, .78], [.28, .5]], .62, { b: .2 })
  },
  shin(k, b, kind) {
    k.lathe([[.3, -b], [.34, -b * .5], [.46, 0]], { n: 10, m: 'frame' })
    slice(k, [[.3, -.35], [.82, -.55], [.74, -b * .45], [.34, -b + .3], [.05, -b + .16], [-.18, -b * .62], [-.34, -.5]], .86, { b: .24 })
    k.mirror(() => { for (let i = 0; i < 3; i++) calf(k, .3 - i * .1, i, b) })
    // a dark cuff over the ankle, cut to a point, and three slots below the knee
    slice(k, [[.42, -b + .28], [.62, -b * .62], [.3, -b * .72], [-.02, -b * .62], [.02, -b + .22]], .96, { m: 'frame', b: .2 })
    k.mirror(() => k.one(() => { for (let i = 0; i < 3; i++) k.at(.44, -.95 - i * .28, .42 - i * .03, () => k.box(.05, .13, .42, { m: 'trim', b: 0 }), [.5, 0, 0]) }))
  },
  foot(k, h, kind) {
    const claw = [[-.25, .12], [.45, .22], [1.45, -h + .62], [2.35, -h], [1.35, -h], [.7, -h + .2], [-.2, -h + .34]]
    k.lathe([[0, -.52], [.46, -.52], [.54, -.44], [.54, .44], [.46, .52], [0, .52]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] })
    k.mirror(() => pin(k, .5, .24))
    for (const t of kind === 'multi' ? [-.5, .5] : [-.36, .36]) k.at(Math.sin(t) * .5, 0, 0, () => { slice(k, claw, .72, { b: .2 }); k.at(0, 0, .02, () => slice(k, [[1.3, -h + .56], [1.72, -h + .5], [2.62, -h], [1.62, -h]], .5, { m: 'metal', b: .12 })) }, [0, t, 0])
    k.at(0, 0, 0, () => slice(k, claw.map(([z, y]) => [z * .72, y]), .66, { b: .18, m: 'panel' }), [0, PI, 0])
    k.at(0, -h + .16, .2, () => k.box(1.1, .32, 1.5, { m: 'rubber', b: .06 }))
  },
}
/** One of the three blades behind an allied shin. */
function calf(k, x, i, b) { k.at(x, 0, 0, () => slice(k, [[-.1, -.5 - i * .42], [-.55 - i * .06, -.62 - i * .42], [-1.05 + i * .1, -.2 - i * .5], [-.92 + i * .1, -.95 - i * .5], [-.3, -b * .5 - i * .28]], .2, { m: i === 1 ? 'panel' : 'main', b: .06 })) }

limbs.empire = {
  hip(k) {
    k.lathe([[0, -.6], [.82, -.6], [.94, -.45], [.94, .42], [.82, .56], [0, .56]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
    k.lathe([[.7, .5], [.7, .68], [.56, .8], [0, .8]], { axis: 'x', n: 6, m: 'main', hi: [1] })
    outer(k, .8, 0, 0, () => k.one(() => flower(k, .42, .1)))
  },
  thigh(k, a) {
    k.lathe([[.4, -a], [.62, -a * .45], [.66, .15]], { n: 6, m: 'frame' })
    k.mirror(() => k.at(0, 0, 0, () => outer(k, .5, .2, 0, () => k.at(0, 0, 0, () => leaf(k, 1.15, a * .74, { fold: .12 }), [0, PI / 2, 0]), .1)))
    front(k, 0, .42, .5, () => leaf(k, 1.45, a * .98), -.05)
    front(k, 0, .52, .8, () => leaf(k, 1.05, a * .52), -.12)
  },
  knee(k, kind) {
    k.lathe([[0, -.62], [.5, -.62], [.64, -.5], [.64, .5], [.5, .62], [0, .62]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
    k.mirror(() => pin(k, .6, .28))
    const up = () => leaf(k, 1.25, 1.9, { fold: .22 })
    if (kind === 'bird') k.at(0, -.6, -.42, () => up(), [-PI / 2 - .3, 0, 0])
    else front(k, 0, -.62, .5, up, .32, true)
  },
  shin(k, b) {
    k.lathe([[.3, -b], [.42, -b * .6], [.56, -b * .3], [.5, 0]], { n: 6, m: 'frame' })
    k.mirror(() => outer(k, .36, -.45, -.06, () => k.at(0, 0, 0, () => leaf(k, .95, b * .6, { fold: .1 }), [0, PI / 2, 0]), .12))
    front(k, 0, -.42, .42, () => leaf(k, 1.3, b * .8), -.1)
  },
  foot(k, h) {
    k.lathe([[0, -.5], [.42, -.5], [.52, -.4], [.52, .4], [.42, .5], [0, .5]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
    k.mirror(() => k.at(.36, 0, 0, () => { slice(k, [[-.5, -h], [1.35, -h], [2.3, -h + .62], [1.35, -h + .62], [.35, .12], [-.45, .1]], .66, { b: .16 }); k.at(0, 0, 0, () => slice(k, [[-.35, -h], [1.45, -h], [1.75, -h + .2], [-.35, -h + .2]], .74, { m: 'frame', b: .04 })) }, [0, .14, 0]))
    slice(k, [[.1, -.1], [-.4, -.1], [-1.35, -h + .5], [-1.7, -h], [-.95, -h], [-.3, -h + .3]], .62, { m: 'frame', b: .14 })
    front(k, 0, .3, .5, () => leaf(k, .9, 1.0, { fold: .1 }), -.75)
  },
}

// ------------------------------------------------------------------ walking
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), E = new Euler(), P = new Vector3(), Q = new Quaternion(), turn = (axis, a) => new Quaternion().setFromAxisAngle(axis, a)
/** Two bones a and b that must reach a point f forward and g down. bend: 1 = knee in front, -1 = behind. Gives the angles of thigh and shin. */
function reach(a, b, f, g, bend) {
  const d = clamp(Math.hypot(f, g), Math.abs(a - b) + .05, a + b - .01), to = Math.atan2(f, g), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1))
  const one = to + bend * A, two = Math.atan2(Math.sin(to) * d - a * Math.sin(one), Math.cos(to) * d - a * Math.cos(one))
  return [-one, one - two]
}
/**
 * Legs that plant their feet and step in turns.
 * legs: [{ s: 1 or -1, hip: [x, y, z], foot: [x, z], a, b, h, w, bend, kind, at, yaw }]: a and b are the lengths of thigh and shin, h the height of the
 * ankle, at the moment in the step (0..1), yaw where the toes point; without yaw the whole leg swings out to its foot.
 * make: how the pieces of a leg look, { hip, thigh, knee, shin, foot }, instead of those of a side; rams: false leaves out the pistons. Both can also stand on one leg.
 * Returns the frame: the joint that carries the body.
 */
export function walk(rig, side, { legs, stride = 4, duty = .6, lift = 1, bob = .1, sway = 0, tilt = 0, make: limb = limbs[sideOf(side)], rams = true }) {
  const frame = rig.node(null), loose = [], n = legs.length
  const put = (node, fn, no) => { const { group } = rig.add('drive', node, k => { k.piece = no * 31 % 240; fn(k) }); loose.push([group, node]); return group }
  const all = legs.map((l, i) => {
    const { s, a, b, h, w = 1, kind, make = limb } = l, bend = l.bend ?? 1, hip = rig.node(frame, l.hip), thigh = rig.node(hip), shin = rig.node(thigh, [0, -a, 0]), foot = rig.node(shin, [0, -b, 0])
    put(hip, k => k.at(0, 0, 0, () => make.hip?.(k, kind), [0, 0, 0], [s * w, w, w]), i * 5 + 1)
    put(thigh, k => k.at(0, 0, 0, () => make.thigh(k, a, kind), [0, 0, 0], [s * w, 1, w]), i * 5 + 2)
    put(shin, k => { k.at(0, 0, 0, () => make.knee?.(k, kind), [0, 0, 0], [s * w, w, w]); k.at(0, 0, 0, () => make.shin(k, b, kind), [0, 0, 0], [s * w, 1, w]) }, i * 5 + 3)
    put(foot, k => k.at(0, 0, 0, () => make.foot(k, h / w, kind), [0, 0, 0], [s * w, w, w]), i * 5 + 4)
    // the pistons: a sleeve on the thigh and a rod on the shin, that always point at each other
    const p = [-a * .42, -bend * .92 * w], q = [-b * .4, -bend * .88 * w], out = l.yaw === undefined
    const rest = out ? reach(a, b, Math.hypot(l.foot[0] - l.hip[0], l.foot[1] - l.hip[2]), l.hip[1] - h, bend) : reach(a, b, l.foot[1] - l.hip[2], Math.hypot(l.hip[1] - h, l.foot[0] - l.hip[0]), bend)
    const long = Math.hypot(-a + q[0] * Math.cos(rest[1]) - q[1] * Math.sin(rest[1]) - p[0], q[0] * Math.sin(rest[1]) + q[1] * Math.cos(rest[1]) - p[1])
    const sleeve = rig.node(thigh, [0, ...p]), rod = rig.node(shin, [0, ...q]), pair = (k, r, fn) => k.mirror(() => k.at(.36 * w, 0, 0, () => fn(r)))
    if (l.rams ?? rams) put(sleeve, k => { pair(k, .2 * w, r => k.lathe([[0, -long * .62], [r, -long * .62], [r * 1.15, -long * .6], [r * 1.15, -long * .5], [r, -long * .48], [r, .1], [0, .1]], { n: 8, m: 'metal', hi: [1] })); k.lathe([[.2 * w, -.5 * w], [.2 * w, .5 * w]], { axis: 'x', n: 8, m: 'frame' }) }, i * 5 + 5)
    if (l.rams ?? rams) put(rod, k => { pair(k, .12 * w, r => k.lathe([[r, 0], [r, long * .72]], { n: 8, m: 'accent' })); k.lathe([[0, -.52 * w], [.22 * w, -.52 * w], [.22 * w, .52 * w], [0, .52 * w]], { axis: 'x', n: 8, m: 'frame' }) }, i * 5 + 6)
    return { ...l, to: l.foot, bend, hip, thigh, shin, foot, sleeve, rod, p, q, out, home: new Vector3(...l.hip), aim: out ? Math.atan2(l.foot[0] - l.hip[0], l.foot[1] - l.hip[2]) : l.yaw, toe: 2.5 * w }
  })
  rig.feet = all.map(l => ({ node: l.foot, s: l.s, w: .92 * (l.w ?? 1), h: l.h })); rig.soles = all.map(l => l.foot)
  const back = new Quaternion(), want = new Quaternion(), inv = new Quaternion()
  let hull
  rig.tick.push(o => {
    const t = o.t ?? 0, go = clamp(o.moving ?? 0, 0, 1), c = (o.roll ?? 0) / stride, half = duty * stride / 2, lean = n === 2 ? legs[0].s * Math.cos((c - duty / 2) * 2 * PI) : 0
    // the body breathes a little; on the move it rises over the standing leg and leans to it, and it never goes lower than at rest
    frame.position.set(Math.sin(t * .9) * .035 * (1 - go) + lean * sway * go, .03 + .03 * Math.sin(t * 1.7) + go * bob * (.5 + .5 * Math.cos((c - duty / 2) * 2 * PI * (n === 2 ? 2 : n === 4 ? 4 : 2))), 0)
    frame.rotation.set(Math.sin(t * 1.1) * .004 * (1 - go), 0, Math.sin(t * .9) * .004 * (1 - go) - lean * tilt * go)
    // a hull from another file stands beside the frame, not on it: it moves along
    hull ??= [rig.sockets.front?.node].find(h => h && h.parent === rig.group && h !== frame && !h.position.lengthSq()) ?? false
    if (hull) { hull.position.copy(frame.position); hull.rotation.copy(frame.rotation) }
    back.copy(frame.quaternion).invert()
    for (const l of all) {
      const u = ((c + l.at) % 1 + 1) % 1, down = u < duty, v = down ? u / duty : (u - duty) / (1 - duty), e = v * v * (3 - 2 * v)
      const z = (down ? .5 - v : e - .5) * 2 * half * go, nod = down ? 0 : Math.sin(v * 2 * PI) * .32 * go, up = down ? 0 : Math.sin(v * PI) * lift * go + Math.abs(Math.sin(nod)) * l.toe
      P.set(l.to[0], l.h + up, l.to[1] + z).sub(frame.position).applyQuaternion(back).sub(l.home)
      let yaw = l.yaw, side = 0, f, g
      if (l.out) { yaw = Math.atan2(P.x, P.z); f = Math.hypot(P.x, P.z); g = -P.y } else { P.applyQuaternion(turn(Y, -yaw)); side = Math.atan2(P.x, -P.y); f = P.z; g = Math.hypot(P.x, P.y) }
      const [one, two] = reach(l.a, l.b, f, g, l.bend)
      l.hip.rotation.set(0, yaw, side); l.thigh.rotation.x = one; l.shin.rotation.x = two
      // the foot stays level and keeps its direction
      Q.copy(frame.quaternion).multiply(l.hip.quaternion).multiply(turn(X, one + two)).invert()
      l.foot.quaternion.copy(Q).multiply(want.setFromEuler(E.set(nod, l.aim, 0, 'YXZ')))
      const cs = Math.cos(two), sn = Math.sin(two), y = -l.a + l.q[0] * cs - l.q[1] * sn - l.p[0], w = l.q[0] * sn + l.q[1] * cs - l.p[1]
      l.sleeve.rotation.x = Math.atan2(-w, -y); l.rod.rotation.x = Math.atan2(-w, -y) - two
    }
    // pulled apart, every piece goes straight down, whichever way its joint is turned
    if (o.apart) for (const [g, node] of loose) { inv.identity(); for (let q = node; q && q !== rig.group; q = q.parent) inv.premultiply(q.quaternion); g.userData.q = inv.clone().invert() }
  })
  return frame
}

const turnOut = { soviet: .16, allied: .2, empire: .12 }
/** Two bird legs. x: how far out the hips are. */
const birdLegs = (rig, f, { x, y, w = 1, a = 3, b = 3.5, foot = x + .3, z = 0, stride = 5 }) => walk(rig, f, {
  stride, duty: .6, lift: .9, bob: .2, sway: .2, tilt: .018,
  legs: [1, -1].map((s, i) => ({ s, hip: [s * x, y, z], foot: [s * foot, z + (i ? -.35 : .55)], a, b, h: .85 * w, w, bend: -1, kind: 'bird', at: i * .5, yaw: s * turnOut[sideOf(f)] })),
})

// ------------------------------------------------------------------ legs for any hull
drives['legs-multi'] = (rig, u, { l = 11.4 } = {}) => {
  const f = sideOf(u.side), top = 4.5, half = 2.5, tw = 1.9, y = top - 2.05
  const set = { soviet: { x: 3.75, a: 2.25, b: 3, h: .95, w: .98, legs: [[.37, 2.3, 1.2, 0], [-.37, 2.3, -1.2, .5]] }, allied: { x: 3.4, a: 2.9, b: 4.3, h: .8, w: 1.0, legs: [[.37, 3.5, 2.2, 0], [0, 4, -.3, .5], [-.37, 3.5, -2.6, 0]] }, empire: { x: 3.5, a: 3.2, b: 4.9, h: .8, w: 1.0, legs: [[.37, 3.7, 2.3, 0], [-.37, 3.7, -2.3, .5]] } }[f]
  const four = set.legs.length === 2, legs = []
  // four legs step one after the other; six step three at a time
  for (const s of [1, -1]) set.legs.forEach(([z, dx, dz, at], i) => legs.push({ s, hip: [s * set.x, y, z * l], foot: [s * (set.x + dx), z * l + dz], a: set.a, b: set.b, h: set.h, w: set.w, kind: 'multi', at: (four ? at + (s > 0 ? 0 : .75) : at + (s > 0 ? 0 : .5)) % 1 }))
  const frame = walk(rig, f, { legs, stride: four ? 3.6 : 3.2, duty: four ? .76 : .56, lift: .9, bob: .07 })
  rig.add('drive', frame, k => {
    // the subframe under the hull, with an arm to every hip
    const w = 2.35, e = l * .42
    k.at(0, y - .45, 0, () => k.loft([{ y: 0, p: rect(w * 1.7, e * 1.9, .7) }, { y: .3, p: rect(w * 2, e * 2, .7) }, { y: 1.0, p: rect(w * 2, e * 2, .7) }], { m: 'frame' }))
    for (const [z] of set.legs) k.mirror(() => k.at(w - .3, y, z * l, () => {
      const len = set.x - w + .5
      if (f === 'soviet') { k.at(len / 2, 0, 0, () => k.box(len, 1.1, 1.7, { m: 'frame', b: .14 })); k.at(len * .3, .56, 0, () => k.box(len * .5, .2, 1.3, { m: 'trim', b: .06 })) }
      else if (f === 'allied') k.at(0, -.42, 0, () => k.plate([[0, -.95], [len, -.55], [len + .1, .55], [0, .95]], .86, { m: 'main', b: .16, low: true }))
      else k.lathe([[.72, 0], [.6, len]], { axis: 'x', n: 6, m: 'frame' })
    }))
  })
  return { top, half, tw, out: half + tw / 2 }
}

drives['legs-biped'] = (rig, u, { half = 3.3, tw = 1.55 } = {}) => {
  const f = sideOf(u.side), out = Math.min(half + tw / 2, 3.45), top = 7, w = f === 'soviet' ? 1.25 : 1.3, y = 5.55, x = out + (f === 'soviet' ? 1.15 : .95)
  const frame = birdLegs(rig, f, { x, y, w, a: f === 'soviet' ? 2.75 : 3.1, b: f === 'soviet' ? 3.2 : 3.7, foot: x + .35, z: -.3, stride: 5 })
  rig.add('drive', frame, k => {
    k.at(0, y, -.3, () => k.box(x * 2 - .6, 1.0, 1.5, { m: 'frame', b: .16 }))
    k.at(0, top - 2.25, -.3, () => k.lathe([[1.6, 0], [2.3, .15], [2.3, .5], [2.1, .62], [0, .62]], { n: f === 'empire' ? 6 : 20, m: f === 'empire' ? 'frame' : 'trim', hi: [2] }))
  })
  return { top, half: out - .95, tw: 1.9, out }
}


// ------------------------------------------------------------------ mechs with arms
/**
 * The bones of a mech: legs, a waist that turns, and two arms. The main gun is in its right hand (-X), the other arm holds the second one.
 * o: { hipX, hipY, footX, a, b, h, w, waist, shoulder: [x, y, z], arm: { len, out, back, fore } }. Returns { hips, tur, right, left }.
 */
function mech(rig, u, o) {
  const f = sideOf(u.side), legs = !u.base || u.base === 'legs-biped'
  let hips
  if (legs) hips = walk(rig, f, { stride: 4.6, duty: .6, lift: .8, bob: .16, sway: .22, tilt: .02, legs: [1, -1].map((s, i) => ({ s, hip: [s * o.hipX, o.hipY, 0], foot: [s * o.footX, i ? -.55 : .75], a: o.a, b: o.b, h: o.h, w: o.w, kind: 'man', at: i * .5, yaw: s * (i ? .3 : .16) })) })
  else { const d = rig.drive(u, { half: 2.5, l: 8.6, tw: 1.5 }); hips = rig.node(null, [0, d.top + .7 - o.hipY, 0]); rig.add('body', hips, k => { k.at(0, o.hipY - 1.5, 0, () => k.loft([{ y: 0, p: rect(d.out * 2 - .4, 8, 1) }, { y: .7, p: rect(d.out * 2, 8.4, 1) }, { y: .95, p: rect(d.out * 2 - .5, 7.9, 1), hi: true }], { m: 'main' })); k.at(0, o.hipY - .6, 0, () => k.lathe([[2.3, 0], [2.3, .3], [2.1, .45], [0, .45]], { n: f === 'empire' ? 6 : 20, m: 'trim', hi: [1] })) }) }
  const tur = rig.node(hips, [0, o.waist, 0]), arms = {}
  for (const [name, s] of [['left', 1], ['right', -1]]) {
    const a = o.arm, top = rig.node(tur, [s * o.shoulder[0], o.shoulder[1], o.shoulder[2]], [a.back * (s > 0 ? .8 : 1), 0, s * a.out]), hand = rig.node(top, [0, -a.len, 0])
    hand.quaternion.copy(top.quaternion).invert().multiply(new Quaternion().setFromEuler(new Euler(s > 0 ? .16 : 0, s > 0 ? -.2 : 0, 0, 'YXZ')))
    arms[name] = { s, top, hand, x: top.rotation.x, q: hand.quaternion.clone() }
  }
  rig.tick.push(p => {
    // the chest turns against the legs, the arms swing a little, and the gun arm takes the kick
    const go = clamp(p.moving ?? 0, 0, 1), c = (p.roll ?? 0) / 4.6 * 2 * PI, t = p.t ?? 0, kick = p.kick ?? 0, sw = Math.sin(c) * go
    tur.rotation.y = (p.aim ?? 0) + sw * .07; tur.rotation.x = -kick * .04
    for (const { s, top, hand, x, q } of Object.values(arms)) { const d = sw * s * (s > 0 ? .16 : .05) + Math.sin(t * 1.3 + s) * .012 + (s < 0 ? kick * .22 : 0); top.rotation.x = x + d; hand.quaternion.copy(q).premultiply(turn(X, -d)) }
  })
  return { hips, tur, legs, ...arms }
}
const mirrored = (k, s, fn) => k.at(0, 0, 0, fn, [0, 0, 0], [s, 1, 1])

bodies['soviet humanoid-mech'] = (rig, u) => {
  const m = mech(rig, u, { hipX: 1.55, hipY: 5.1, footX: 2.45, a: 2.35, b: 2.55, h: 1.0, w: 1.02, waist: 6.0, shoulder: [3.75, 2.75, .1], arm: { len: 2.25, out: .2, back: .35 } })
  rig.add('body', m.hips, k => {
    // the pelvis: an iron block, a belt, and slabs that hang from it
    k.at(0, 4.5, 0, () => k.loft([{ y: -.35, p: shield(1.3, 1.7) }, { y: .5, p: shield(2.1, 2.5) }, { y: 1.2, p: shield(2.9, 2.9) }, { y: 1.5, p: shield(2.7, 2.7) }], { m: 'frame' }))
    k.at(0, 5.72, 0, () => k.lathe([[1.7, 0], [1.75, .1], [1.75, .36], [1.6, .46], [0, .46]], { n: 18, m: 'trim', hi: [2] }))
    front(k, 0, 5.75, 1.3, () => { k.plate(both([[.85, 0], [.95, 1.1], [.5, 1.75], [0, 1.95]]), .32, { m: 'main', b: .1 }); k.at(0, .3, .72, () => k.plate(star(.46), .1, { m: 'trim', b: .02 }), [0, PI, 0]) }, -.12)
    k.at(0, 5.65, -1.35, () => k.plate(both([[.9, 0], [1.0, 1.1], [.6, 1.5]]), .3, { m: 'panel', b: .1 }), [-PI / 2 - .2, 0, PI])
  })
  rig.add('turret', m.tur, k => {
    // the chest: a cast barrel on the plan of the shield, with a boiler door in front
    const p = both([[1.7, -2.05], [2.6, -1.6], [3.0, -.3], [2.75, 1.0], [1.5, 1.95], [0, 2.3]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.lathe([[1.5, .1], [1.35, .45], [1.5, .8]], { n: 14, m: 'frame' })
    k.loft([{ y: .55, p: s(.6, .1) }, { y: 1.15, p: s(.84, .12) }, { y: 2.0, p: s(1, .06) }, { y: 2.9, p: s(1) }, { y: 3.5, p: s(.86, -.08) }, { y: 3.68, p: s(.76, -.1), hi: true }], { m: 'main', soft: true })
    k.loft([{ y: .42, p: s(.6, .1) }, { y: .62, p: s(.68, .1) }, { y: .72, p: s(.64, .1), hi: true }], { m: 'trim' })
    front(k, 0, 1.95, 2.18, () => {
      k.lathe([[1.12, -.3], [1.12, .16], [1, .26], [.82, .26], [.82, .1], [0, .1]], { n: 16, m: 'trim', hi: [1] })
      k.at(0, .1, 0, () => k.plate(star(.82), .2, { m: 'main', b: .06 }), [0, PI, 0])
    }, -.06)
    // the furnace slots on both sides of the door
    k.mirror(() => k.at(2.02, 1.95, 1.78, () => { k.box(1.05, 1.15, .3, { m: 'frame', b: .1 }); k.one(() => { for (const y of [-.3, 0, .3]) k.at(0, y, .15, () => k.box(.74, .15, .06, { m: 'glow', b: 0 })) }) }, [-.08, .7, 0]))
    // the head: a low dome in a collar, with one long eye
    k.at(0, 3.5, .55, () => {
      k.lathe([[1.4, 0], [1.4, .3], [1.24, .42], [0, .42]], { n: 16, m: 'frame', hi: [1] })
      const h = shield(2.1, 2.3), r = c => scaled(h, c, c, 0, .1)
      k.loft([{ y: .3, p: r(.94) }, { y: .62, p: r(1) }, { y: 1.1, p: r(.95) }, { y: 1.5, p: r(.74) }, { y: 1.68, p: r(.5), hi: true }], { m: 'main', soft: true })
      k.loft([{ y: .98, p: scaled(h, 1.08, 1.1, 0, .16) }, { y: 1.16, p: scaled(h, 1.08, 1.1, 0, .16) }, { y: 1.24, p: scaled(h, 1, 1.02, 0, .14), hi: true }], { m: 'trim' })
      k.loft([{ y: .66, p: scaled(h, 1.01, 1.01, 0, .13).filter(([, z]) => z > .1) }, { y: .96, p: scaled(h, 1.0, 1.0, 0, .13).filter(([, z]) => z > .1) }], { m: 'glow' })
      k.at(0, 1.6, -.1, () => slice(k, [[-.7, 0], [.55, 0], [.3, .42], [-.6, .34]], .34, { m: 'trim', b: .08 }))
    })
    // the back: two drums, two stacks, a box between them
    k.at(0, 2.3, -2.15, () => k.box(2.1, 2.2, 1.0, { m: 'frame', b: .16 }))
    k.mirror(() => {
      k.at(1.35, 1.3, -2.55, () => { k.lathe([[0, 0], [.6, 0], [.72, .12], [.72, 1.95], [.6, 2.1], [0, 2.1]], { n: 14, m: 'panel', hi: [1, 3] }); for (const y of [.45, 1.5]) k.at(0, y, 0, () => k.lathe([[.7, 0], [.8, .02], [.8, .22], [.7, .24]], { n: 14, m: 'trim' })) })
      k.at(1.45, 3.1, -1.75, () => { k.lathe([[.36, 0], [.36, 1.5], [.5, 1.6], [.5, 2.15], [.36, 2.15]], { n: 12, m: 'metal', hi: [1] }); k.lathe([[.36, 2.15], [.36, 1.9], [0, 1.9]], { n: 12, m: 'ink' }) }, [-.2, 0, -.12])
      k.bolts([[2.0, 3.5, .62], [2.12, 3.5, .3], [2.2, 3.5, -.02], [2.24, 3.5, -.34]], .1, { m: 'trim' })
    })
  })
  for (const a of [m.left, m.right]) {
    rig.add('turret', a.top, k => { k.piece = a.s > 0 ? 90 : 140; mirrored(k, a.s, () => {
      k.lathe([[0, -1.1], [.8, -1.1], [.8, .5], [0, .5]], { axis: 'x', n: 14, m: 'frame' })
      k.loft([{ y: -2.2, p: rect(1.05, 1.15, .2) }, { y: -.3, p: rect(1.3, 1.4, .25) }], { m: 'frame' })
      k.loft([{ y: -1.75, p: rect(1.45, 1.55, .3) }, { y: -1.45, p: rect(1.6, 1.7, .3) }, { y: -.7, p: rect(1.6, 1.7, .3) }], { m: 'panel' })
      // the shoulder: a cast bowl with a gold rim and cut marks
      const p = oval(1.62, 1.95, 12, PI / 12), s = (c, dx = 0) => scaled(p, c, c, .3 + dx)
      k.at(0, .1, 0, () => {
        k.loft([{ y: -.82, p: s(1.02) }, { y: -.78, p: s(1.1) }, { y: -.46, p: s(1.1) }, { y: -.36, p: s(1.03), hi: true }], { m: 'trim' })
        cuts(k, s(1.1), -.62, .36, [0, 2, 4, 6, 8, 10])
        k.loft([{ y: -.42, p: s(1) }, { y: .1, p: s(.99) }, { y: .72, p: s(.84, -.04) }, { y: 1.12, p: s(.58, -.1) }, { y: 1.24, p: s(.42, -.14), hi: true }], { m: 'main', soft: true })
        // a second slab over the top, held by four bolts
        k.loft([{ y: .82, p: s(.76, -.08) }, { y: 1.12, p: s(.72, -.08) }, { y: 1.36, p: s(.5, -.12) }, { y: 1.46, p: s(.42, -.12), hi: true }], { m: 'panel' })
        for (const t of [.4, 1.2, 1.94, 2.74]) k.at(.25 + Math.sin(t) * 1.12, .98, Math.cos(t) * 1.34, () => k.bolts([[0, 0, 0]], .13, { dir: 'z', m: 'trim' }), [0, t, 0])
      }, [0, 0, -.2])
    }) })
    rig.add('turret', a.hand, k => { k.piece = a.s > 0 ? 115 : 165; mirrored(k, a.s, () => {
      k.lathe([[0, -.85], [.62, -.85], [.76, -.7], [.76, .7], [.62, .85], [0, .85]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] })
      pin(k, .82, .4)
      const q = rect(1.75, 1.75, .45), r = c => scaled(q, c)
      k.at(0, 0, .2, () => {
        k.loft([{ y: 0, p: r(.78) }, { y: .35, p: r(.98) }, { y: 1.5, p: r(1.06) }, { y: 1.66, p: r(.98), hi: true }], { m: 'main' })
        k.loft([{ y: 1.6, p: r(1.0) }, { y: 1.95, p: r(1.0) }, { y: 2.05, p: r(.92), hi: true }], { m: 'trim' })
        k.at(1.0, .85, 0, () => k.at(0, 0, 0, () => k.bolts([[-.3, 0, -.4], [.3, 0, -.4], [-.3, 0, .4], [.3, 0, .4]], .1, { m: 'trim' }), [0, 0, -PI / 2]))
      }, [PI / 2, 0, 0])
      if (a.s > 0 && !u.second) fist(k)
    }) })
  }
  rig.sockets = {
    main: { node: m.right.hand, at: [0, 0, 2.55], scale: .74 }, secondary: { node: m.left.hand, at: [0, .05, 2.4], scale: .62 }, coax: { node: m.right.hand, at: [-.95, .75, .9], scale: .42 }, roof: { node: m.left.top, at: [.38, 1.6, 0], rot: [0, 0, -.12], scale: .66 },
    front: { node: m.tur, at: [0, .72, 1.95], scale: .64 }, rear: { node: m.tur, at: [0, 2.3, -2.7], scale: .72 }, sides: { node: m.tur, at: [5.55, 2.7, 0], scale: .7 }, inside: { node: m.tur, at: [0, 3.6, -1.9], scale: .7 },
  }
  return { tur: m.tur }
}
/** A hand of three blunt fingers and a thumb, half closed. */
function fist(k) {
  k.at(0, 0, 2.2, () => k.box(1.3, 1.25, .7, { m: 'frame', b: .14 }))
  for (const x of [-.46, 0, .46]) { k.at(x, .42, 2.85, () => k.box(.42, .5, .95, { m: 'metal', b: .1 }), [.25, 0, 0]); k.at(x, -.05, 3.25, () => k.box(.4, .85, .45, { m: 'metal', b: .1 }), [.2, 0, 0]) }
  k.at(-.62, -.35, 2.8, () => k.box(.42, .45, .95, { m: 'metal', b: .1 }), [0, .3, 0])
}

bodies['allied humanoid-mech'] = (rig, u) => {
  const m = mech(rig, u, { hipX: 1.35, hipY: 5.5, footX: 2.25, a: 2.6, b: 2.9, h: .86, w: 1.12, waist: 6.25, shoulder: [3.35, 2.75, -.15], arm: { len: 2.35, out: .26, back: .42 } })
  rig.add('body', m.hips, k => {
    k.at(0, 5.1, 0, () => k.loft([{ y: -.4, p: rect(.9, 1.3, .2) }, { y: .3, p: rect(1.7, 2, .4) }, { y: 1.05, p: rect(2.1, 2.2, .5) }], { m: 'frame' }))
    k.at(0, 6.0, 0, () => k.lathe([[1.15, 0], [1.3, .08], [1.3, .3], [1.15, .4], [0, .4]], { n: 20, m: 'metal', hi: [2] }))
    // a keel in front and three stepped blades on each hip
    slice(k, [[1.0, 6.05], [1.55, 5.7], [1.25, 4.6], [.75, 3.75], [.7, 5.0], [.6, 5.9]], .95, { b: .22 })
    k.mirror(() => k.at(1.62, 6.05, .55, () => k.at(0, 0, 0, () => k.at(0, 0, -1.5, () => feathers(k, { l: 2.3, w: .56, h: .2, step: .42, m: ['main', 'main', 'panel'] }), [0, PI / 2, 0]), [0, 0, -PI / 2 + .3])))
  })
  rig.add('turret', m.tur, k => {
    // the chest: a wedge with a keel, narrow at the waist and wide at the shoulders
    const p = both([[1.2, -1.75], [2.35, -1.35], [2.75, -.1], [1.75, 1.15], [0, 2.35]]), s = (c, dz = 0, cz = c) => scaled(p, c, cz, 0, dz)
    k.lathe([[1.0, .1], [.9, .5], [1.1, 1.1]], { n: 14, m: 'frame' })
    k.one(() => { for (const y of [.3, .55, .8]) k.at(0, y, 0, () => k.lathe([[1.0, 0], [1.14, .05], [1.0, .1]], { n: 14, m: 'metal' })) })
    k.loft([{ y: .7, p: s(.46, .05) }, { y: 1.3, p: s(.66, .1) }, { y: 2.45, p: s(1, .08) }, { y: 3.1, p: s(.94, -.1) }, { y: 3.4, p: s(.72, -.3) }, { y: 3.48, p: s(.62, -.34), hi: true }], { m: 'main' })
    // chest plates, cut like feathers, and the round eye off centre
    k.mirror(() => k.at(.18, 2.55, 2.12, () => k.at(0, 0, 0, () => k.at(0, 0, 0, () => feathers(k, { l: 2.0, w: .44, h: .2, step: .32, m: 'panel' }), [0, PI / 2, 0]), [PI / 2 + .12, 0, 0]), [0, .66, -.12]))
    k.at(-1.02, 1.85, 1.42, () => {
      k.lathe([[.72, -.4], [.72, .14], [.6, .24], [.52, .24]], { axis: 'z', n: 18, m: 'frame', hi: [1] })
      k.lathe([[.54, .06], [.4, .26], [0, .32]], { axis: 'z', n: 16, m: 'trim', soft: true })
      k.at(0, 0, .3, () => k.lathe([[.16, 0], [.16, .03], [0, .03]], { axis: 'z', n: 10, m: 'ink' }))
    }, [.22, -.62, 0])
    // the head: a hooked beak, a brow, a yellow eye on each side, crests swept back
    k.at(0, 3.3, .35, () => {
      k.lathe([[.78, 0], [.62, .42]], { n: 14, m: 'frame' })
      slice(k, [[-.95, .3], [.9, .3], [1.25, .55], [.5, 1.3], [-.4, 1.52], [-1.05, 1.2]], 1.25, { b: .3 })
      const c = both([[.5, -1], [1, -.3], [.8, .6], [.3, 1]]), beak = (y, w, h, d, o) => ({ y, p: scaled(c, w, h, 0, d), ...o })
      k.at(0, .72, 0, () => k.loft([beak(.4, .46, .5, 0), beak(1.25, .4, .4, .02), beak(1.85, .24, .3, .28), beak(2.12, .07, .12, .66)], { m: 'trim' }), [PI / 2, 0, 0])
      k.mirror(() => {
        k.at(.5, .82, .72, () => slice(k, [[-.35, -.12], [.42, -.2], [.2, .14], [-.4, .2]], .3, { m: 'glow', b: .04 }), [0, .3, 0])
        k.at(.46, 1.12, .5, () => slice(k, [[-.6, -.1], [.75, -.2], [.4, .14], [-.6, .3]], .4, { m: 'main', b: .1 }), [0, .3, 0])
        for (let i = 0; i < 3; i++) k.at(.5 - i * .04, 1.0 + i * .22, -.55, () => slice(k, [[0, -.18], [-1.7 + i * .3, .2], [-2.15 + i * .3, .62], [-.1, .26]], .2, { m: i === 1 ? 'panel' : 'main', b: .06 }), [0, -.22, 0])
      })
    }, [0, 0, 0], 1.2)
    // the back: two engine pods under swept fins
    k.at(0, 2.2, -1.75, () => k.box(1.5, 1.9, .9, { m: 'frame', b: .16 }))
    k.mirror(() => {
      k.at(1.25, 2.55, -1.85, () => {
        k.lathe([[0, 1.0], [.45, .95], [.72, .55], [.78, -.9], [.7, -1.15], [.5, -1.15]], { axis: 'y', n: 16, m: 'main', hi: [4] })
        k.lathe([[.62, -1.05], [.62, -1.35], [.82, -1.9], [.68, -1.9], [.48, -1.4], [0, -1.4]], { axis: 'y', n: 14, m: 'metal' })
        k.lathe([[.79, .1], [.84, .14], [.84, .36], [.78, .4]], { n: 16, m: 'trim' })
      }, [.42, 0, 0])
      k.at(1.0, 3.0, -1.9, () => slice(k, [[.3, -.3], [-1.0, -.2], [-2.5, 1.7], [-1.75, 1.6], [-.3, .75]], .24, { b: .08 }), [0, -.32, -.3])
    })
  })
  for (const a of [m.left, m.right]) {
    rig.add('turret', a.top, k => { k.piece = a.s > 0 ? 90 : 140; mirrored(k, a.s, () => {
      k.lathe([[0, -1.0], [.72, -1.0], [.72, .5], [0, .5]], { axis: 'x', n: 16, m: 'frame' })
      k.lathe([[.62, -2.35], [.62, -.2]], { n: 12, m: 'frame' })
      slice(k, [[-.55, -.7], [.75, -.6], [.7, -1.4], [.2, -1.95], [-.4, -1.7]], 1.3, { m: 'main', b: .2 })
      // the shoulder: a wedge under a ring, and three long blades that sweep up and back
      k.at(.2, .1, 0, () => {
        const p = both([[.75, -1.55], [1.15, -.9], [1.05, .6], [0, 1.75]]), s = c => scaled(p, c)
        k.at(.35, -.1, 0, () => k.loft([{ y: -.75, p: s(.98) }, { y: 0, p: s(1.08) }, { y: .6, p: s(.88) }, { y: .85, p: s(.66), hi: true }], { m: 'main' }), [0, 0, -.18])
        for (let i = 0; i < 3; i++) k.at(.75 + i * .34, .55 - i * .34, .55 - i * .1, () => slice(k, [[0, -.25], [-1.6, -.1], [-3.5 + i * .5, 1.35 - i * .2], [-2.3 + i * .45, 1.3 - i * .15], [-.4, .55]], .26, { m: i === 1 ? 'trim' : 'main', b: .08 }), [0, -.2 - i * .1, -.35 - i * .22])
        k.at(1.22, -.18, .45, () => k.lathe([[.5, -.2], [.5, .12], [.4, .2], [.3, .2], [.3, .12], [0, .12]], { axis: 'x', n: 16, m: 'trim', hi: [1] }), [0, 0, -.18])
      })
    }) })
    rig.add('turret', a.hand, k => { k.piece = a.s > 0 ? 115 : 165; mirrored(k, a.s, () => {
      k.lathe([[0, -.72], [.6, -.72], [.7, -.62], [.7, .62], [.6, .72], [0, .72]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] })
      pin(k, .72, .32)
      // the forearm: a long wedge with an elbow blade and slots
      slice(k, [[-.25, -.45], [.4, -.72], [2.2, -.62], [2.35, .5], [.9, .86], [-.4, .78], [-1.5, 1.25], [-.85, .45]], 1.25, { b: .24 })
      k.one(() => { for (let i = 0; i < 3; i++) k.at(.64, .05, .75 + i * .42, () => k.box(.06, .55, .2, { m: 'ink', b: 0 }), [.35, 0, 0]) })
      k.at(0, -.05, 2.2, () => k.box(1.15, 1.0, .4, { m: 'frame', b: .1 }))
      if (a.s > 0) {
        // the shield arm: three blades one over the other
        for (let i = 0; i < 3; i++) k.at(.78 + i * .13, .3 - i * .5, .4 - i * .3, () => slice(k, [[-1.9 + i * .3, .45], [-1.3 + i * .2, -.3], [2.3 - i * .1, -.36], [3.5 - i * .35, .35], [2.2, .5]], .2, { m: i === 1 ? 'panel' : 'main', b: .06 }))
        if (!u.second) talons(k)
      }
    }) })
  }
  rig.sockets = {
    main: { node: m.right.hand, at: [0, 0, 2.5], scale: .68 }, secondary: { node: m.left.hand, at: [0, 0, 2.45], scale: .58 }, coax: { node: m.right.hand, at: [-.85, .3, 1.0], scale: .4 }, roof: { node: m.tur, at: [1.6, 3.2, -.5], scale: .52 },
    front: { node: m.tur, at: [0, 1.1, 1.75], scale: .62 }, rear: { node: m.tur, at: [0, 2.2, -2.3], scale: .66 }, sides: { node: m.tur, at: [5.0, 2.7, .3], scale: .62 }, inside: { node: m.tur, at: [0, 3.3, -1.7], scale: .6 },
  }
  return { tur: m.tur }
}
/** A hand of three talons around a thumb. */
function talons(k) {
  const c = [[-.1, -.2], [.55, -.28], [1.35, -.75], [.95, .02], [.4, .3], [-.1, .26]]
  for (const [x, t] of [[-.36, -.14], [0, 0], [.36, .14]]) k.at(x, .2, 2.5, () => slice(k, c, .3, { m: 'metal', b: .08 }), [0, t, 0])
  k.at(-.1, -.4, 2.45, () => slice(k, c.map(([z, y]) => [z * .8, -y * .6]), .34, { m: 'metal', b: .08 }), [0, .2, 0])
}

bodies['empire humanoid-mech'] = (rig, u) => {
  const m = mech(rig, u, { hipX: 1.25, hipY: 5.5, footX: 2.15, a: 2.55, b: 2.85, h: .86, w: 1.06, waist: 6.2, shoulder: [3.15, 2.85, 0], arm: { len: 2.35, out: .24, back: .38 } })
  rig.add('body', m.hips, k => {
    k.at(0, 5.0, 0, () => k.loft([{ y: -.3, p: hexa(1, 1.2) }, { y: .4, p: hexa(1.9, 2.1) }, { y: 1.1, p: hexa(2.1, 2.2) }], { m: 'frame' }))
    k.at(0, 5.95, 0, () => k.lathe([[1.25, 0], [1.4, .1], [1.4, .3], [1.2, .42], [0, .42]], { n: 6, from: 0, m: 'trim', hi: [2] }))
    // the skirt: two rows of plates, the lower edge turned up
    const skirt = (r, y, w, l, lean, from) => k.around(5, () => k.at(0, y, r, () => leaf(k, w, l, { fold: .1 }), [PI / 2 - lean, 0, 0]), from)
    skirt(1.0, 5.9, 1.5, 2.15, .42, PI)
    skirt(1.12, 6.05, 1.25, 1.25, .6, 0)
  })
  rig.add('turret', m.tur, k => {
    // the chest: a hexagon on a narrow waist, the flower in its middle
    const p = both([[1.0, -1.75], [2.5, -.95], [2.7, .25], [1.45, 1.5], [0, 1.85]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.lathe([[1.05, .1], [.86, .6], [1.05, 1.2]], { n: 6, from: 0, m: 'frame' })
    k.loft([{ y: .85, p: s(.52) }, { y: 1.5, p: s(.76, .06) }, { y: 2.55, p: s(1.04, .06) }, { y: 2.75, p: s(1.04, .04) }, { y: 2.85, p: s(.97, .02), hi: true }], { m: 'frame' })
    k.mirror(() => {
      k.at(.14, 2.72, 1.86, () => k.plate([[0, 0], [1.9, 0], [1.75, .8], [1.0, 1.55], [.1, 1.25]], .26, { b: .1 }), [PI / 2 + .24, 0, 0])
      k.at(2.5, 2.6, -.2, () => leaf(k, 1.5, 1.7, { fold: .12 }), [PI / 2 + .3, PI / 2 + .1, 0])
    })
    k.loft([{ y: 2.78, p: s(.92) }, { y: 3.2, p: s(.76, -.1) }, { y: 3.42, p: s(.62, -.15) }, { y: 3.5, p: s(.55, -.16), hi: true }], { m: 'main' })
    front(k, 0, 1.95, 1.72, () => { k.plate(hexa(1.9, 1.95), .26, { m: 'frame', b: .1 }); k.at(0, .26, 0, () => { k.plate(hexa(1.5, 1.56), .1, { m: 'main', b: .03 }); k.at(0, .1, 0, () => flower(k, .72, .14), [0, PI, 0]) }) }, .14)
    // the head: a dark mask under a wide folded brim, and a tall crest
    k.at(0, 3.4, .25, () => {
      k.lathe([[.8, 0], [.62, .4]], { n: 6, from: 0, m: 'frame' })
      k.loft([{ y: .25, p: hexa(.9, 1.3) }, { y: .7, p: hexa(1.25, 1.65) }, { y: 1.0, p: hexa(1.3, 1.6) }], { m: 'frame' })
      k.mirror(() => k.at(.3, .78, .62, () => k.box(.56, .2, .16, { m: 'glow', b: 0 }), [0, .52, .24]))
      for (const [i, [t, w]] of [[PI * .28, 1.25], [-PI * .28, 1.25], [PI * .62, 1.4], [-PI * .62, 1.4], [PI, 1.4]].entries()) k.at(0, 1.05, 0, () => k.at(0, 0, .5, () => leaf(k, w, 1.05, { fold: .08, h: .12 }), [i > 1 ? .34 : .2, 0, 0]), [0, t, 0])
      k.lathe([[.98, 1.0], [.98, 1.2], [.72, 1.62], [.3, 1.86], [0, 1.9]], { n: 6, from: 0, m: 'main', hi: [3] })
      k.mirror(() => k.at(.14, 1.25, .86, () => k.at(0, 0, 0, () => k.plate([[0, -.1], [.32, 0], [.62, 1.25], [1.3, 2.5], [.55, 1.75], [.05, .7]].map(([x, z]) => [x, -z]), .2, { m: 'trim', b: .06 }), [PI / 2 - .12, 0, 0])))
      k.at(0, 1.3, .96, () => k.lathe([[.26, -.1], [.26, .1], [.16, .2], [0, .2]], { axis: 'z', n: 6, m: 'trim', hi: [1] }))
    })
    // the back: a hexagonal core with two upswept petals
    k.at(0, 2.2, -1.55, () => k.at(0, 0, 0, () => k.lathe([[1.0, 0], [1.0, .6], [.8, .8], [.6, .8], [.6, .6], [0, .6]], { n: 6, m: 'frame', hi: [1] }), [-PI / 2, 0, 0]))
    k.at(0, 2.2, -2.2, () => k.lathe([[.55, 0], [.4, .16], [0, .2]], { n: 6, m: 'glow' }), [-PI / 2, 0, 0])
    k.mirror(() => { k.at(1.0, 2.6, -1.5, () => leaf(k, 1.15, 3.3, { fold: .12 }), [-.62, PI - .95, 0]); k.at(.9, 2.0, -1.6, () => leaf(k, 1.0, 2.5, { fold: .12 }), [-.12, PI - .75, 0]) })
  })
  for (const a of [m.left, m.right]) {
    rig.add('turret', a.top, k => { k.piece = a.s > 0 ? 90 : 140; mirrored(k, a.s, () => {
      k.lathe([[0, -1.0], [.7, -1.0], [.7, .45], [0, .45]], { axis: 'x', n: 6, m: 'frame' })
      k.lathe([[.55, -2.35], [.74, -1.4], [.66, -.2]], { n: 6, m: 'frame' })
      outer(k, .55, -.9, 0, () => k.at(0, 0, 0, () => leaf(k, 1.15, 1.35, { fold: .1 }), [0, PI / 2, 0]), .06)
      // the shoulder: three folded plates that overlap like roof tiles, each with its edge turned up
      for (let i = 0; i < 3; i++) {
        const w = 2.7 - i * .1, l = 1.55, q = [[-w * .42, 0], [w * .42, 0], [w * .54, l * .72], [w * .3, l], [0, l * .84], [-w * .3, l], [-w * .54, l * .72]]
        k.at(.05 + i * .62, .78 - i * .62, 0, () => k.at(0, 0, 0, () => { k.at(0, -.1, 0, () => k.plate(scaled(q, 1.1, 1.09, 0, -.03), .2, { m: 'frame', b: .06 })); k.at(0, .08, 0, () => k.plate(q, .2, { m: 'main', b: .08 })) }, [0, PI / 2, 0]), [0, 0, -.42 - i * .2])
      }
      k.at(.25, .86, 0, () => k.lathe([[.5, -.1], [.5, .2], [.34, .36], [0, .36]], { n: 6, m: 'trim', hi: [1] }), [0, 0, -.35])
    }) })
    rig.add('turret', a.hand, k => { k.piece = a.s > 0 ? 115 : 165; mirrored(k, a.s, () => {
      k.lathe([[0, -.66], [.56, -.66], [.68, -.54], [.68, .54], [.56, .66], [0, .66]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
      pin(k, .66, .3)
      k.lathe([[.58, .1], [.78, 1.1], [.66, 2.2], [.56, 2.35], [0, 2.35]], { axis: 'z', n: 6, m: 'frame', hi: [2] })
      // petals around the forearm, open to the back
      k.at(0, .62, 2.05, () => leaf(k, 1.25, 2.7, { fold: .14 }), [.16, PI, 0])
      k.at(.62, -.05, 2.0, () => k.at(0, 0, 0, () => leaf(k, 1.15, 2.3, { fold: .12 }), [.12, PI, 0]), [0, 0, -PI / 2])
      if (a.s > 0 && !u.second) claws(k)
    }) })
  }
  rig.sockets = {
    main: { node: m.right.hand, at: [0, 0, 2.4], scale: .7 }, secondary: { node: m.left.hand, at: [0, 0, 2.4], scale: .58 }, coax: { node: m.right.hand, at: [.75, -.3, 1.2], scale: .4 }, roof: { node: m.tur, at: [1.5, 3.3, -.55], scale: .52 },
    front: { node: m.tur, at: [0, .95, 1.4], scale: .6 }, rear: { node: m.tur, at: [0, 2.2, -2.4], scale: .66 }, sides: { node: m.tur, at: [5.3, 2.2, 0], scale: .62 }, inside: { node: m.tur, at: [0, 3.3, -1.5], scale: .6 },
  }
  return { tur: m.tur }
}
/** Four slim fingers that open like a flower. */
function claws(k) {
  k.at(0, 0, 2.3, () => { k.lathe([[.6, 0], [.5, .3], [0, .3]], { axis: 'z', n: 6, m: 'trim' }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, .36, .2, () => slice(k, [[0, -.18], [.55, .1], [1.35, -.2], [.6, .42], [0, .2]], .34, { m: 'main', b: .08 })), [0, 0, PI / 4 + i * PI / 2]) })
}

// ------------------------------------------------------------------ bird walkers
/** Bird legs and the pod that turns on them. o: { x, y, w, a, b, ring }: ring is the height where the pod stands. */
function perch(rig, u, o) {
  const f = sideOf(u.side), legs = !u.base || u.base === 'legs-biped'
  let hips
  if (legs) hips = birdLegs(rig, f, o)
  else { const d = rig.drive(u, { half: 2.5, l: 8.6, tw: 1.5 }); hips = rig.node(null, [0, d.top + 1.3 - o.ring, 0]); rig.add('body', hips, k => { k.at(0, o.ring - 1.9, 0, () => k.loft([{ y: 0, p: rect(d.out * 2 - .4, 8, 1) }, { y: .7, p: rect(d.out * 2, 8.4, 1) }, { y: .95, p: rect(d.out * 2 - .5, 7.9, 1), hi: true }], { m: 'main' })); k.at(0, o.ring - 1, 0, () => k.lathe([[2.1, 0], [1.8, .9], [0, .9]], { n: f === 'empire' ? 6 : 20, m: 'frame' })) }) }
  const tur = rig.node(hips, [0, o.ring, 0])
  rig.tick.push(p => { const go = clamp(p.moving ?? 0, 0, 1), c = (p.roll ?? 0) / 5 * 2 * PI, t = p.t ?? 0; tur.rotation.x = Math.sin(c * 2) * .025 * go + Math.sin(t * 1.3) * .006 - (p.kick ?? 0) * .05 })
  return { hips, tur, legs }
}

bodies['soviet chicken-walker'] = (rig, u) => {
  const m = perch(rig, u, { x: 2.35, y: 5.0, w: 1.12, a: 2.45, b: 2.95, foot: 2.6, ring: 6.2, stride: 4.6 })
  if (m.legs) rig.add('body', m.hips, k => {
    k.at(0, 5.0, 0, () => k.lathe([[.95, -1.7], [.95, 1.7]], { axis: 'x', n: 14, m: 'frame' }))
    k.at(0, 5.3, 0, () => k.loft([{ y: 0, p: oval(1.5, 1.5, 16) }, { y: .7, p: oval(1.9, 1.9, 16) }], { m: 'frame' }))
    k.at(0, 5.95, 0, () => k.lathe([[2.0, 0], [2.12, .08], [2.12, .3], [1.95, .4], [0, .4]], { n: 18, m: 'trim', hi: [2] }))
    k.mirror(() => k.at(1.3, 5.05, 0, () => k.lathe([[.96, -.12], [1.08, -.06], [1.08, .16], [.96, .22]], { axis: 'x', n: 14, m: 'trim' })))
  })
  rig.add('turret', m.tur, k => {
    // the pod: an iron stove, cast in one piece
    const p = both([[1.5, -2.5], [2.3, -2.0], [2.6, -.4], [2.35, 1.2], [1.35, 2.45], [0, 2.95]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .15, p: s(.74, -.1) }, { y: .7, p: s(.93) }, { y: 1.35, p: s(1) }, { y: 2.2, p: s(.93, -.08) }, { y: 2.8, p: s(.76, -.18) }, { y: 2.95, p: s(.68, -.2), hi: true }], { m: 'main', soft: true })
    k.loft([{ y: .98, p: s(1) }, { y: 1.02, p: s(1.045) }, { y: 1.3, p: s(1.05) }, { y: 1.38, p: s(1), hi: true }], { m: 'trim' })
    cuts(k, s(1.05), 1.16, .32, [1, 2, 7, 8])
    // three armoured windows under a brow
    for (const [x, z, t] of [[0, 2.66, 0], [1.72, 1.72, .86], [-1.72, 1.72, -.86]]) k.at(x, 1.98, z, () => { k.box(1.0, .82, .4, { m: 'frame', b: .1 }); k.at(0, -.02, .19, () => k.box(.72, .46, .08, { m: 'glass', b: .02 })); k.at(0, .42, .2, () => k.box(1.12, .16, .62, { m: 'main', b: .05 }), [.25, 0, 0]) }, [-.22, t, 0])
    // cheek slabs with a bolt in each corner
    k.mirror(() => k.at(2.5, 1.95, -.65, () => { k.plate([[-.62, -1.1], [.55, -1.1], [.62, .7], [.2, 1.1], [-.62, 1.1]], .26, { m: 'panel', b: .08 }); k.bolts([[-.4, .26, -.85], [.34, .26, -.85], [-.4, .26, .82], [.36, .26, .5]], .1, { m: 'trim' }) }, [0, .04, -PI / 2 + .16]))
    // the hatch, a star, two stacks and two drums
    k.at(-.8, 2.9, -.75, () => { k.lathe([[.8, 0], [.8, .32], [.7, .42], [.52, .42]], { n: 14, m: 'main', hi: [1] }); k.lathe([[.54, .36], [.54, .5], [.42, .58], [0, .62]], { n: 12, m: 'panel', hi: [1] }); k.at(0, .62, 0, () => k.box(.5, .1, .12, { m: 'metal', b: .03 })) })
    k.at(.75, 2.95, .25, () => k.plate(star(.62), .1, { m: 'trim', b: .03 }))
    k.at(0, 1.4, -2.55, () => k.box(2.3, 1.5, .7, { m: 'frame', b: .14 }))
    k.mirror(() => {
      k.at(1.1, 2.3, -2.35, () => { k.lathe([[.34, 0], [.34, 1.2], [.46, 1.28], [.46, 1.8], [.34, 1.8]], { n: 12, m: 'metal', hi: [1] }); k.lathe([[.34, 1.8], [.34, 1.55], [0, 1.55]], { n: 12, m: 'ink' }) }, [-.3, 0, -.1])
      k.at(.78, .85, -3.15, () => { k.lathe([[0, -.72], [.48, -.72], [.56, -.62], [.56, .62], [.48, .72], [0, .72]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] }); for (const x of [-.36, .36]) k.at(x, 0, 0, () => k.lathe([[.54, -.08], [.62, -.08], [.62, .08], [.54, .08]], { axis: 'x', n: 14, m: 'trim' })) })
    })
    // the cradle for the gun under the chin, with a lamp beside it
    k.at(0, .12, 1.35, () => k.box(1.7, 1.0, 1.7, { m: 'frame', b: .2 }))
    k.at(1.45, .55, 2.1, () => { k.lathe([[0, -.4], [.36, -.3], [.44, .16], [.44, .28], [.34, .28]], { axis: 'z', n: 12, m: 'frame', hi: [2] }); k.lathe([[.35, .22], [.22, .34], [0, .38]], { axis: 'z', n: 12, m: 'glow', soft: true }) }, [0, .3, 0])
  })
  rig.sockets = {
    main: { node: m.tur, at: [0, -.02, 2.2], scale: .82 }, secondary: { node: m.tur, at: [-2.95, .75, .2], scale: .55 }, coax: { node: m.tur, at: [-1.3, .35, 1.9], scale: .42 }, roof: { node: m.tur, at: [0, 2.95, -.4], scale: .75 },
    front: { node: m.tur, at: [0, .7, 2.75], scale: .7 }, rear: { node: m.tur, at: [0, 1.4, -2.9], scale: .75 }, sides: { node: m.tur, at: [2.75, 1.1, .1], scale: .75 }, inside: { node: m.tur, at: [0, 2.9, -1.4], scale: .75 },
  }
  return { tur: m.tur }
}

bodies['allied chicken-walker'] = (rig, u) => {
  const m = perch(rig, u, { x: 2.1, y: 5.2, w: 1.16, a: 3.0, b: 3.7, foot: 2.5, ring: 6.2, stride: 5.4 })
  if (m.legs) rig.add('body', m.hips, k => {
    k.at(0, 5.2, 0, () => k.lathe([[.7, -1.6], [.8, -1.2], [.8, 1.2], [.7, 1.6]], { axis: 'x', n: 14, m: 'frame' }))
    k.at(0, 5.4, 0, () => k.lathe([[1.0, 0], [1.5, .45], [1.62, .5], [1.62, .74], [1.45, .84], [0, .84]], { n: 20, m: 'metal', hi: [3] }))
  })
  rig.add('turret', m.tur, k => {
    // the pod is the head of a bird of prey: long, low, and hooked at the end. The outlines are cut across: [x, down]
    const c = both([[.55, -1], [1, -.3], [.86, .5], [.4, 1]]), at = (y, w, h, d, o) => ({ y, p: scaled(c, w, h, 0, d), ...o })
    k.at(0, 1.45, 0, () => {
      k.loft([at(-3.0, .7, .55, -.1), at(-2.2, 1.35, 1.1, -.05), at(-.4, 1.95, 1.42, 0), at(1.1, 1.75, 1.25, .06), at(2.2, 1.12, .92, .16)], { m: 'main' })
      k.loft([at(2.15, .94, .74, .18), at(3.3, .56, .56, .3), at(4.0, .26, .34, .56), at(4.28, .08, .14, .86)], { m: 'trim' })
    }, [PI / 2, 0, 0])
    k.mirror(() => {
      // brow, eye, and the line of the beak
      k.at(1.12, 1.85, 1.62, () => slice(k, [[-1.9, .12], [1.35, -.38], [1.1, .02], [-.4, .5], [-2.4, .85]], .42, { b: .12 }), [0, -.36, -.2])
      k.at(1.38, 1.38, 1.75, () => { slice(k, [[-.62, -.3], [.62, -.36], [.75, .02], [-.62, .3]], .3, { m: 'frame', b: .05 }); k.at(.1, 0, 0, () => slice(k, [[-.4, -.16], [.5, -.2], [.42, .02], [-.42, .16]], .22, { m: 'glow', b: .03 })) }, [0, -.42, -.1])
      k.at(.66, 1.0, 3.0, () => slice(k, [[-.8, .04], [.7, -.14], [.7, -.02], [-.8, .16]], .1, { m: 'ink', b: 0 }), [0, -.42, 0])
      // three blades sweep back from each cheek
      for (let i = 0; i < 3; i++) k.at(1.72 + i * .1, 1.75 - i * .5, -.2 - i * .1, () => slice(k, [[.7, -.24], [-1.7, -.16], [-3.7 + i * .55, .95 - i * .3], [-2.4 + i * .45, .95 - i * .25], [-.2, .34]], .24, { m: i === 1 ? 'panel' : 'main', b: .08 }), [0, -.24 - i * .05, -.15 - i * .16])
      // an engine under the tail
      k.at(.72, .75, -2.4, () => { k.lathe([[.6, 0], [.6, .9], [.48, 1.2], [0, 1.2]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[0, -.35], [.36, -.35], [.46, -.7], [.6, -.7], [.62, -.1], [.6, .1]], { axis: 'z', n: 14, m: 'metal' }) })
    })
    // the roof: a canopy, a sensor off centre, and a crest of three blades
    k.at(0, 2.55, .85, () => { const g = both([[.55, -1.1], [.72, -.2], [.42, .95], [0, 1.15]]); k.loft([{ y: -.12, p: scaled(g, 1.2) }, { y: .06, p: scaled(g, 1.2) }, { y: .12, p: scaled(g, 1.08), hi: true }], { m: 'frame' }); k.loft([{ y: .08, p: g }, { y: .34, p: scaled(g, .6, .66, 0, -.08) }], { m: 'glass' }) }, [.16, 0, 0])
    k.at(0, 2.75, -1.1, () => { slice(k, [[.6, 0], [-.7, -.1], [-2.3, 1.3], [-1.5, 1.2], [-.2, .6]], .3, { b: .1 }); k.mirror(() => k.at(.36, -.08, -.1, () => slice(k, [[.5, 0], [-.6, -.1], [-1.9, .85], [-1.2, .8], [-.2, .42]], .24, { m: 'panel', b: .08 }), [0, -.14, -.2])) })
    k.at(0, .3, .9, () => k.box(1.3, .8, 1.9, { m: 'frame', b: .2 }))
    k.at(0, .2, 0, () => k.lathe([[1.36, -.2], [1.36, .2]], { n: 20, m: 'trim' }))
  })
  rig.sockets = {
    main: { node: m.tur, at: [0, .02, 1.7], scale: .74 }, secondary: { node: m.tur, at: [-2.3, .75, .5], scale: .5 }, coax: { node: m.tur, at: [-1.05, .3, 1.5], scale: .4 }, roof: { node: m.tur, at: [0, 2.72, -.6], scale: .62 },
    front: { node: m.tur, at: [0, .45, 2.1], scale: .6 }, rear: { node: m.tur, at: [0, 1.4, -2.9], scale: .66 }, sides: { node: m.tur, at: [2.15, 1.2, .1], scale: .66 }, inside: { node: m.tur, at: [0, 2.6, -1.2], scale: .62 },
  }
  return { tur: m.tur }
}

bodies['empire chicken-walker'] = (rig, u) => {
  const m = perch(rig, u, { x: 2.0, y: 5.3, w: 1.1, a: 3.1, b: 3.7, foot: 2.3, ring: 6.3, stride: 5.4 })
  if (m.legs) rig.add('body', m.hips, k => {
    k.at(0, 5.3, 0, () => k.lathe([[.6, -1.5], [.82, -.9], [.82, .9], [.6, 1.5]], { axis: 'x', n: 6, m: 'frame' }))
    k.at(0, 5.5, 0, () => k.lathe([[.9, 0], [1.5, .5], [1.6, .58], [1.6, .78], [1.4, .86], [0, .86]], { n: 6, from: 0, m: 'trim', hi: [3] }))
  })
  rig.add('turret', m.tur, k => {
    // the pod: a lacquered lantern under a roof of petals with upturned edges
    const p = hexa(4.3, 4.7), s = c => scaled(p, c)
    k.loft([{ y: .05, p: s(.5) }, { y: .5, p: s(.8) }, { y: 1.1, p: s(.94) }, { y: 1.95, p: s(.78) }], { m: 'frame' })
    k.around(6, i => k.at(0, 1.05, 1.86, () => {
      if (i !== 0) k.at(0, 0, 0, () => k.at(0, -.02, 0, () => { k.plate([[-.72, -.62], [.72, -.62], [.86, .1], [.5, .72], [0, .56], [-.5, .72], [-.86, .1]], .24, { m: 'main', b: .08 }) }), [PI / 2, 0, 0])
    }), PI / 6)
    // the roof: folded, every corner turned up, with a second small one on top
    k.at(0, 1.92, 0, () => eaves(k, 3.35, 1.0, { lift: .62, th: .22 }))
    k.at(0, 2.62, 0, () => eaves(k, 2.0, .62, { lift: .42, th: .18 }))
    k.at(0, 2.95, 0, () => { k.lathe([[.95, 0], [.95, .36], [.8, .46], [0, .46]], { n: 6, from: 0, m: 'frame', hi: [1] }); k.at(0, .46, 0, () => flower(k, .72, .12)) })
    // the eye: one round red lens between four petals
    k.at(0, 1.1, 2.0, () => {
      k.lathe([[1.0, -.5], [1.0, .16], [.86, .28], [.7, .28], [.7, .14], [0, .14]], { axis: 'z', n: 6, from: PI / 6, m: 'main', hi: [1] })
      k.lathe([[.66, .1], [.56, .34], [.3, .48], [0, .52]], { axis: 'z', n: 14, m: 'trim', soft: true })
      k.at(.16, .2, .44, () => k.lathe([[.14, 0], [.14, .04], [0, .04]], { axis: 'z', n: 8, m: 'accent' }))
    })
    // a tall crest behind, and two petals that hang at the back like a tail
    k.at(0, 2.5, -1.7, () => { k.lathe([[.42, 0], [.42, .4], [.24, .6], [0, .6]], { n: 6, m: 'frame' }); slice(k, [[.4, .3], [.55, 1.3], [.1, 2.7], [-1.25, 4.1], [-.75, 2.6], [-.7, 1.3], [-.42, .3]], .3, { m: 'trim', b: .1 }) }, [-.12, 0, 0])
    k.mirror(() => k.at(.55, 1.2, -1.95, () => leaf(k, 1.15, 2.0, { fold: .12 }), [.2, PI - .22, 0]))
    k.at(0, .15, 1.0, () => k.loft([{ y: -.4, p: hexa(1.1, 1.6) }, { y: .4, p: hexa(1.5, 2.1) }], { m: 'frame' }))
  })
  rig.sockets = {
    main: { node: m.tur, at: [0, -.12, 1.75], scale: .76 }, secondary: { node: m.tur, at: [-2.35, .5, .3], scale: .5 }, coax: { node: m.tur, at: [-1.1, .1, 1.5], scale: .4 }, roof: { node: m.tur, at: [0, 3.4, 0], scale: .6 },
    front: { node: m.tur, at: [0, .3, 2.1], scale: .6 }, rear: { node: m.tur, at: [0, 1.1, -2.2], scale: .66 }, sides: { node: m.tur, at: [2.15, 1.0, 0], scale: .62 }, inside: { node: m.tur, at: [0, 2.8, -.9], scale: .6 },
  }
  return { tur: m.tur }
}

// ------------------------------------------------------------------ six-legged frames
/** Six legs around a low body, three on each side; two sets of three step in turns. o: { r, y, angles, a, b, h, w, reach }. */
function spider(rig, u, o) {
  const f = sideOf(u.side), legs = []
  for (const s of [1, -1]) o.angles.forEach((t, i) => { const x = Math.sin(t), z = Math.cos(t), q = o.r + o.reach; legs.push({ s, hip: [s * x * o.r, o.y, z * o.r], foot: [s * x * q, z * q * 1.06], a: o.a, b: o.b, h: o.h, w: o.w, kind: 'multi', at: (i + (s > 0 ? 0 : 1)) % 2 * .5 }) })
  const hull = walk(rig, f, { legs, stride: 3, duty: .56, lift: .85, bob: .08 }), tur = rig.node(hull, [0, o.top, 0])
  rig.tick.push(p => { tur.rotation.x = -(p.kick ?? 0) * .03 })
  return { hull, tur }
}
/** Runs fn on every hip of a frame, turned outwards. */
const atHips = (k, o, fn) => k.mirror(() => { for (const t of o.angles) k.at(0, o.y, 0, fn, [0, t, 0]) })

bodies['soviet spider-frame'] = (rig, u) => {
  const o = { r: 3.55, y: 2.75, angles: [.62, 1.57, 2.55], a: 2.0, b: 2.95, h: .92, w: .92, reach: 2.45, top: 4.42 }, m = spider(rig, u, o)
  rig.add('body', m.hull, k => {
    // a cast bowl, a gold rim with cut marks, and a thick arm to every hip
    k.lathe([[0, 1.15], [1.5, 1.15], [2.4, 1.5], [2.9, 2.1], [3.0, 2.9]], { n: 24, m: 'frame', soft: true })
    k.lathe([[3.0, 3.0], [3.3, 3.02], [3.4, 3.1], [3.4, 3.4], [3.3, 3.5], [3.0, 3.5]], { n: 24, m: 'trim', hi: [3] })
    k.around(6, () => k.one(() => { for (const x of [-.14, .14]) k.at(x, 3.25, 3.38, () => k.box(.09, .36, .1, { m: 'ink', b: 0 })) }))
    k.lathe([[3.25, 3.4], [3.2, 3.75], [2.85, 4.15], [2.5, 4.32], [2.35, 4.36], [0, 4.36]], { n: 24, m: 'main', soft: true, hi: [3] })
    atHips(k, o, () => { k.at(0, 0, 2.75, () => k.box(1.7, 1.15, 1.7, { m: 'main', b: .18 })); k.at(0, .6, 2.95, () => { k.box(1.2, .2, .9, { m: 'panel', b: .06 }); k.bolts([[-.42, .08, -.26], [.42, .08, -.26], [-.42, .08, .26], [.42, .08, .26]], .1, { m: 'trim' }) }) })
    // the back: two stacks and two drums; the front: a lamp and a driver's slot
    k.mirror(() => {
      k.at(.62, 3.6, -3.05, () => { k.lathe([[.36, 0], [.36, 1.25], [.5, 1.34], [.5, 1.9], [.36, 1.9]], { n: 12, m: 'metal', hi: [1] }); k.lathe([[.36, 1.9], [.36, 1.65], [0, 1.65]], { n: 12, m: 'ink' }) }, [-.42, 0, -.1])
      k.at(.78, 2.35, -3.25, () => { k.lathe([[0, -.72], [.52, -.72], [.6, -.62], [.6, .62], [.52, .72], [0, .72]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] }); for (const x of [-.36, .36]) k.at(x, 0, 0, () => k.lathe([[.58, -.08], [.67, -.08], [.67, .08], [.58, .08]], { axis: 'x', n: 14, m: 'trim' })) })
      k.at(.95, 2.45, 2.75, () => { k.lathe([[0, -.4], [.34, -.3], [.42, .14], [.42, .26], [.32, .26]], { axis: 'z', n: 12, m: 'frame', hi: [2] }); k.lathe([[.33, .2], [.2, .3], [0, .34]], { axis: 'z', n: 12, m: 'glow', soft: true }) }, [0, .3, 0])
    })
    k.at(0, 2.3, 2.85, () => { k.box(1.15, .8, .5, { m: 'main', b: .14 }); k.at(0, .06, .24, () => k.box(.8, .2, .08, { m: 'glass', b: .02 })) }, [-.2, 0, 0])
  })
  rig.add('turret', m.tur, k => {
    k.lathe([[2.3, -.12], [2.3, .12], [2.18, .22], [1.9, .22]], { n: 22, m: 'trim', hi: [1] })
    const p = both([[1.25, -2.2], [1.9, -1.7], [2.15, -.6], [2.1, .5], [1.5, 1.6], [0, 1.95]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .16, p: s(.9) }, { y: .5, p: s(1) }, { y: 1.0, p: s(.96) }, { y: 1.4, p: s(.8, -.08) }, { y: 1.62, p: s(.62, -.14) }, { y: 1.7, p: s(.55, -.16), hi: true }], { m: 'main', soft: true })
    k.at(-.62, 1.62, -.62, () => { k.lathe([[.72, 0], [.72, .32], [.64, .4], [.48, .4]], { n: 14, m: 'main', hi: [1] }); k.around(5, () => k.at(0, .2, .7, () => k.box(.34, .18, .16, { m: 'glass', b: .04 }))); k.lathe([[.5, .34], [.5, .48], [.4, .56], [0, .6]], { n: 12, m: 'panel', hi: [1] }) })
    k.at(.66, 1.68, .1, () => k.plate(star(.62), .1, { m: 'trim', b: .03 }))
    k.at(0, .8, -2.2, () => k.box(2.3, .85, .8, { m: 'panel', b: .12 }))
    k.mirror(() => { k.at(.7, .85, -2.62, () => k.box(.2, .3, .1, { m: 'trim', b: .03 })); k.bolts([[1.3, 1.44, .75], [1.44, 1.44, .45], [1.52, 1.44, .15], [1.55, 1.44, -.15]], .09, { m: 'trim' }) })
  })
  rig.sockets = {
    main: { node: m.tur, at: [0, .88, 1.7], scale: .88 }, secondary: { node: m.tur, at: [2.0, 1.0, -.4], scale: .5 }, coax: { node: m.tur, at: [-1.25, .75, 1.15], scale: .4 }, roof: { node: m.tur, at: [0, 1.7, -.4], scale: .8 },
    front: { node: m.hull, at: [0, 2.3, 3.0], scale: .72 }, rear: { node: m.hull, at: [0, 3.0, -3.4], scale: .75 }, sides: { node: m.hull, at: [3.35, 3.3, 0], scale: .62 }, inside: { node: m.hull, at: [0, 4.3, -2.3], scale: .7 },
  }
  return { tur: m.tur }
}

bodies['allied spider-frame'] = (rig, u) => {
  const o = { r: 3.2, y: 2.75, angles: [.66, 1.62, 2.5], a: 2.7, b: 4.1, h: .8, w: 1.0, reach: 3.3, top: 4.15 }, m = spider(rig, u, o)
  rig.add('body', m.hull, k => {
    // a disc with a sharp edge, cut into panels, and a tail of blades
    k.lathe([[0, 1.55], [1.3, 1.55], [2.1, 1.95], [2.7, 2.55]], { n: 24, m: 'frame', hi: [1] })
    k.lathe([[2.5, 2.5], [3.35, 2.98], [3.45, 3.08], [3.35, 3.2], [2.45, 3.72], [2.3, 3.8], [0, 3.8]], { n: 24, m: 'main', hi: [1, 4] })
    k.around(6, () => k.at(0, 3.47, 2.86, () => k.box(.09, .06, 1.02, { m: 'ink', b: 0 }), [.53, 0, 0]), .5)
    k.lathe([[2.0, 3.76], [2.0, 3.96], [1.9, 4.04], [0, 4.04]], { n: 24, m: 'frame' })
    atHips(k, o, () => k.at(0, -.42, 1.6, () => k.plate([[-.95, 0], [.95, 0], [.6, 1.9], [-.6, 1.9]], .84, { m: 'main', b: .16, low: true })))
    k.at(-.5, 3.66, 2.42, () => feathers(k, { l: 1.15, w: .3, h: .12, step: .24, m: 'trim' }), [.5, 0, 0])
    // blades and engines behind
    k.mirror(() => {
      k.at(.12, 3.34, -2.5, () => k.at(0, 0, 0, () => feathers(k, { l: 2.7, w: .6, h: .2, step: .5, fan: .1, m: ['main', 'panel', 'main'] }), [-.2, PI, 0]), [0, 0, 0])
      k.at(.95, 2.6, -2.55, () => { k.lathe([[.62, 0], [.62, .7], [.5, 1.1], [0, 1.1]], { axis: 'z', n: 14, m: 'panel' }); k.lathe([[0, -.3], [.38, -.3], [.48, -.6], [.62, -.6], [.64, -.05], [.62, .1]], { axis: 'z', n: 14, m: 'metal' }) })
    })
    k.at(0, 2.3, 2.3, () => slice(k, [[-.6, -.5], [.6, -.35], [1.35, .1], [.9, .5], [-.6, .75]], 1.5, { m: 'frame', b: .3 }))
    k.mirror(() => k.at(.36, 2.42, 3.28, () => k.box(.4, .16, .2, { m: 'glow', b: .03 }), [0, .3, 0]))
  })
  rig.add('turret', m.tur, k => {
    // the mount: a ring, two swept cheeks with the gun between them, and one yellow eye
    k.lathe([[1.75, -.14], [1.85, 0], [1.85, .22], [1.7, .34], [0, .34]], { n: 24, m: 'trim', hi: [2] })
    k.lathe([[1.55, .3], [1.45, .62], [0, .62]], { n: 20, m: 'frame' })
    k.mirror(() => {
      k.at(1.2, .3, 0, () => slice(k, [[1.75, .1], [2.2, .62], [1.1, 1.3], [-.9, 1.62], [-2.7, 1.95], [-2.0, 1.2], [-2.35, .75], [-1.5, .1]], .62, { b: .2 }), [0, -.06, -.1])
      for (let i = 0; i < 3; i++) k.at(1.5 + i * .02, .75 + i * .3, -.9 - i * .1, () => slice(k, [[.5, -.13], [-1.1 + i * .2, -.13], [-1.5 + i * .2, .14], [.5, .14]], .16, { m: 'panel', b: .04 }), [0, -.06, -.1])
    })
    slice(k, [[1.1, .5], [1.1, 1.15], [.4, 1.5], [-1.5, 1.5], [-1.9, .9], [-1.5, .5]], 1.7, { b: .22 })
    k.at(-.05, 1.42, -.6, () => k.lathe([[.62, 0], [.62, .14], [.52, .22], [0, .22]], { n: 18, m: 'panel', hi: [1] }))
    k.at(-1.32, 1.5, .55, () => { k.lathe([[.36, -.5], [.44, -.3], [.44, .16], [.36, .24], [.3, .24]], { axis: 'z', n: 16, m: 'frame', hi: [2] }); k.lathe([[.31, .16], [.2, .28], [0, .3]], { axis: 'z', n: 14, m: 'trim', soft: true }) }, [.06, 0, 0])
  })
  rig.sockets = {
    main: { node: m.tur, at: [0, .95, 1.2], scale: .82 }, secondary: { node: m.tur, at: [1.95, 1.0, -.2], scale: .48 }, coax: { node: m.tur, at: [1.3, .9, 1.4], scale: .38 }, roof: { node: m.tur, at: [0, 1.62, -.6], scale: .7 },
    front: { node: m.hull, at: [0, 2.3, 3.2], scale: .66 }, rear: { node: m.hull, at: [0, 2.9, -3.3], scale: .7 }, sides: { node: m.hull, at: [3.2, 3.15, .2], scale: .55 }, inside: { node: m.hull, at: [0, 3.8, -2.1], scale: .6 },
  }
  return { tur: m.tur }
}

bodies['empire spider-frame'] = (rig, u) => {
  const o = { r: 3.0, y: 2.8, angles: [.56, 1.57, 2.58], a: 3.0, b: 4.5, h: .76, w: .9, reach: 3.3, top: 4.1 }, m = spider(rig, u, o)
  rig.add('body', m.hull, k => {
    // a hexagon with a narrow waist, a folded petal over every gap between the legs
    const p = hexa(5.6, 6.2), s = c => scaled(p, c)
    k.loft([{ y: 1.5, p: s(.42) }, { y: 2.1, p: s(.72) }, { y: 2.7, p: s(.86) }, { y: 3.2, p: s(.98) }, { y: 3.42, p: s(1) }, { y: 3.54, p: s(.94), hi: true }], { m: 'frame' })
    k.loft([{ y: 3.5, p: s(.88) }, { y: 3.8, p: s(.7) }, { y: 3.9, p: s(.62), hi: true }], { m: 'main' })
    atHips(k, o, () => { k.at(0, 0, 1.7, () => k.lathe([[.85, 0], [.66, 1.4]], { axis: 'z', n: 6, m: 'frame' })); k.at(0, .62, 1.5, () => leaf(k, 1.5, 2.0, { fold: .14 }), [.16, 0, 0]) })
    for (const t of [0, PI]) k.at(0, 3.5, 0, () => { k.at(0, 0, 1.5, () => leaf(k, 1.9, 1.9, { fold: .14 }), [.24, 0, 0]); k.at(0, -.36, 2.9, () => leaf(k, 1.5, 1.2, { fold: .1 }), [-.3, 0, 0]) }, [0, t, 0])
    k.mirror(() => k.at(.42, 2.45, 2.62, () => k.box(.5, .18, .14, { m: 'glow', b: .02 }), [.1, .5, .2]))
    // two long petals behind, like a tail
    k.mirror(() => k.at(.7, 2.9, -2.6, () => leaf(k, 1.0, 2.5, { fold: .12 }), [-.42, PI - .3, 0]))
  })
  rig.add('turret', m.tur, k => {
    // the mount stands in a red flower: the one bright part
    k.at(0, -.16, 0, () => { const p = both([[0, 2.0], [.5, 2.42], [.98, 1.62], [.62, .5], [0, .3]]); k.around(5, () => k.at(0, 0, 0, () => k.plate(p, .22, { m: 'trim', b: .08 }), [-.09, 0, 0]), PI) })
    k.lathe([[1.35, -.1], [1.35, .3], [1.2, .44], [0, .44]], { n: 6, from: 0, m: 'frame', hi: [1] })
    k.mirror(() => {
      k.at(.98, .3, 0, () => slice(k, [[1.2, 0], [1.5, .7], [.6, 1.35], [-1.0, 1.55], [-2.1, 2.2], [-1.75, 1.1], [-1.2, 0]], .5, { b: .14 }), [0, 0, -.08])
      k.at(1.3, .95, -.1, () => k.at(0, 0, 0, () => k.lathe([[.42, 0], [.42, .12], [.3, .22], [0, .22]], { n: 6, m: 'frame', hi: [1] }), [0, 0, -PI / 2]))
    })
    slice(k, [[1.0, .4], [1.0, 1.1], [.3, 1.42], [-1.1, 1.3], [-1.3, .4]], 1.5, { m: 'frame', b: .2 })
    k.at(0, 1.42, -1.35, () => leaf(k, 1.2, 1.9, { fold: .14 }), [.16, 0, 0])
    k.at(0, 1.3, -1.3, () => slice(k, [[.3, 0], [.1, 1.4], [-1.0, 3.3], [-1.5, 3.3], [-1.0, 1.5], [-.7, 0]], .3, { m: 'trim', b: .1 }))
  })
  rig.sockets = {
    main: { node: m.tur, at: [0, .92, 1.0], scale: .84 }, secondary: { node: m.tur, at: [1.75, .9, -.1], scale: .48 }, coax: { node: m.tur, at: [-1.1, .75, 1.2], scale: .38 }, roof: { node: m.tur, at: [0, 1.62, -.5], scale: .62 },
    front: { node: m.hull, at: [0, 2.5, 2.9], scale: .64 }, rear: { node: m.hull, at: [0, 2.9, -2.9], scale: .7 }, sides: { node: m.hull, at: [2.9, 3.5, 0], scale: .52 }, inside: { node: m.hull, at: [0, 3.85, -1.9], scale: .6 },
  }
  return { tur: m.tur }
}

// a side without shapes of its own walks like the first one
for (const plan of ['humanoid-mech', 'chicken-walker', 'spider-frame']) bodies[plan] = bodies[`soviet ${plan}`]
