// The Super Heavy Tank T28, first called the 105 mm Gun Motor Carriage T95. Sizes are in metres: the dimension sketch and the cutaway of 1945, and seven photographs solved together; z = 0 is the middle of the hull, +X the left side.
// To be used again: hvssTrack (one or more tracks side by side with level springs), padShoe (a shoe with a bent bar on both halves), craneArm (the small hand crane), eyeCupola (the American cupola with six long blocks).
import { Matrix4 } from 'three'
import { rect } from '../../shape.js'
import { skin, lerp, unit } from '../../forms.js'
import * as A from './armour.js'
import { real, put, kit, panel, brick, box, beam, seam, painted, headlamp, browning50, gunTube } from './rolling.js'
import { words } from './us-jeep.js'
import { beltWay, belt } from './us-lvt.js'

export const models = {}
const PI = Math.PI, M = A.M
/** Olive drab No. 7 of 1946, a little glossy. */
const OD7 = { main: '#65643f', frame: '#47473a', trim: '#a08a5a', panel: '#565637', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
const lathX = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o }), lathZ = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o })
/** A bolt head as a flat point, r wide and h high: along y, x or z. Cheap, for what is there by the hundred. */
const stud = (k, r, h, way = 'y', n = 5) => { A.begin(k); const q = (a, y) => { const u = Math.sin(a) * r, v = Math.cos(a) * r; return way === 'y' ? [u, y, v] : way === 'x' ? [y, v, u] : [v, u, y] }; for (let i = 0; i < n; i++) k.tri(q(i / n * PI * 2, 0), q((i + 1) / n * PI * 2, 0), way === 'y' ? [0, h, 0] : way === 'x' ? [h, 0, 0] : [0, 0, h]) }
const pipe = (k, P, r, m = 'main', n = 4) => k.tube(P, r, { m, n, step: 1 })
const ringOf = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ---------------------------------------------------------------- four tracks
/** One shoe 19 1/2 inches wide: two halves with a bent bar on each, connectors at both ends, the guide in the middle. w: wide, p: from pin to pin; shut: the outer end cannot be seen and is left plain. */
export const padShoe = (k, p, { w = .495, shut = false } = {}) => {
  const a = w / 2 - .034, b = p * .43, y = .022, h = .03, q = (...c) => k.quad(...c)
  A.begin(k, 'frame'); q([-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b]); q([-a, -.018, b], [a, -.018, b], [a, y, b], [-a, y, b]);
  A.begin(k, 'metal'); for (const s of [1, -1]) for (const [x0, z0, x1, z1] of [[.03, .3, .105, .3], [.105, .3, .2, -.3]]) { const P = [s * x0, z0 * p], Q = [s * x1, z1 * p], t = p * .11, [u, v] = s > 0 ? [P, Q] : [Q, P]; if (z0 !== z1) q([u[0], y, u[1] + t], [v[0], y, v[1] + t], [v[0], y + h, v[1]], [u[0], y + h, u[1]]); q([v[0], y, v[1] - t], [u[0], y, u[1] - t], [u[0], y + h, u[1]], [v[0], y + h, v[1]]) }
  // the connectors over the joint between two shoes, the guide to the inside
  A.begin(k, 'frame')
  const z = p / 2, c = p * .4, e = .026; for (const s of shut ? [-1] : [1, -1]) { const x = s * w / 2, i = x - s * .03, [u, v] = s > 0 ? [i, x] : [x, i], f = c * .62; q([u, e, z + f], [v, e, z + f], [v, e, z - f], [u, e, z - f]); q([u, -.01, z + c], [v, -.01, z + c], [v, e, z + f], [u, e, z + f]); q([v, -.01, z - c], [u, -.01, z - c], [u, e, z - f], [v, e, z - f]); const o = [[x, -.02, z + c], [x, -.02, z - c], [x, e, z - f], [x, e, z + f]]; q(...(s > 0 ? o : o.reverse()), [s, 0, 0]) }
  q([-.022, .034, z + c], [.022, .034, z + c], [.022, .034, z - c], [-.022, .034, z - c]); for (const s of [1, -1]) { const o = [[s * .016, -.01, z + .03], [s * .016, -.01, z - .03], [s * .006, -.115, z - .012], [s * .006, -.115, z + .012]]; q(...(s > 0 ? o : o.reverse())) }
}
const WHEEL = [.324, .26], PAIRS = [2.11, .62, -.88, -2.39], ROAD = PAIRS.flatMap(z => [z + .42, z - .42])
/** The line of the pins: along the ground, round the toothed wheel, over the rollers, round the idler. */
const LINE = (() => {
  const c = [], arc = ([z, y, r], a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); c.push([z + Math.sin(a) * r, y + Math.cos(a) * r]) } }, t = .034, f = ROAD[0], b = ROAD[7]
  c.push([0, WHEEL[0] - .26 - t + .004]); arc([b, WHEEL[0], .26 + t], PI, PI + .5, 4); arc([-3.4, .79, .322], PI + .66, PI * 2.02, 12); for (const [z, y] of [[-2.9, 1.055], [-2.34, 1.075], [-1.64, 1.072], [-.9, 1.05], [-.12, 1.072], [.6, 1.05], [1.36, 1.072], [2.21, 1.058], [2.75, 1.02]]) c.push([z, y]); arc([3.06, .665, .275 + t], .12, PI - .72, 10); arc([f, WHEEL[0], .26 + t], PI - .6, PI, 4); return c
})()
/** A wheel of two with rubber tyres, a dish with a ring of bolts and a cap. far: the outer face is hidden, so it is drawn plain. */
const roadPair = (k, r, { rim = r * .78, hub = .07, bolts = 8, w = .15, gap = .045, far = false, n = 14 } = {}) => {
  const x = gap + w; if (far) { lathX(k, [[r, -x], [r, x]], { m: 'rubber', n: 10 }); lathX(k, [[0, -x - .001], [rim, -x - .001]], { n: 10 }); return }
  lathX(k, [[r, gap], [r, x - .012], [r - .012, x], [rim, x]], { m: 'rubber', n }); lathX(k, [[r, -x], [r, -gap]], { m: 'rubber', n: 9 }); lathX(k, [[0, gap], [r, gap]], { m: 'rubber', n: 8 })
  lathX(k, [[rim, x + .002], [rim - .016, x + .004], [rim - .03, x - .055], [hub + .012, x - .04], [hub, x + .012], [0, x + .02]], { n, hi: [0, 4] }); if (bolts) k.one(() => ringOf(bolts, a => k.at(x - .05, Math.cos(a) * (rim + hub) * .46, Math.sin(a) * (rim + hub) * .46, () => stud(k, .014, .02, 'x'))))
}
/** The level springs between two wheels: arms, the ringed spring, its bracket and the guide shoe. */
const springSet = k => { for (const d of [1, -1]) A.prism(k, [[d * .06, .0], [d * .1, .17], [d * .26, .2], [d * .46, .05], [d * .46, -.05], [d * .36, -.05]], { w: .07, b: 0 }); k.at(0, .2, 0, () => lathZ(k, [[.05, -.2], [.085, -.18], [.085, .18], [.05, .2]], { n: 7 })); k.at(0, .06, 0, () => brick(k, .3, .12, .24)) }
/** Tracks on such springs, side by side: halves = the middle of each, from the inside out. Only the outermost has the full wheels outside. */
export const hvssTrack = (rig, halves = [1.289, 1.874]) => halves.forEach((half, i) => {
  const last = i === halves.length - 1, far = !last, at = z => [z, WHEEL[0]]
  belt(rig, { way: beltWay(LINE, 1), n: 102, half, link: (k, p) => padShoe(k, p, { shut: far }), wheels: [
    { at: ROAD.map(at), r: .26, look: k => roadPair(k, .26, { far }) }, { at: [[3.06, .665]], r: .275, look: k => roadPair(k, .275, { far, bolts: 10, rim: .225, hub: .075 }) },
    { at: [[-3.4, .79]], r: .32, look: k => { for (const x of [-.18, .18]) k.one(() => ringOf(13, a => k.at(x, Math.cos(a) * .3, Math.sin(a) * .3, () => { A.begin(k, 'metal'); k.tri([-.016, -.03, .04], [-.016, -.03, -.04], [-.016, .04, 0]); k.tri([.016, -.03, -.04], [.016, -.03, .04], [.016, .04, 0]) }, [a, 0, 0]))); lathX(k, [[0, -.2], [.27, -.2], [.27, .2], [0, .2]], { n: 12 }) } },
  ] })
  if (last) rig.add('drive', null, k => { k.piece = 150; real(k, () => k.mirror(() => { for (const z of PAIRS) k.at(half, WHEEL[0], z, () => springSet(k)) })) })
})

// ---------------------------------------------------------------- the hull
const SKIRT = 2.26, JOINT = 1.6, TOP = 2.11, EDGE = 1.29, STERN = -3.72
/** How far out the sloping side is at height y; how high the deck is at z. */
const out = y => SKIRT - (y - EDGE) * 1.6, deck = z => TOP - Math.max(0, -1.07 - z) * .137
const SN = unit([.53, .85, 0])
/** Puts fn on the sloping side: y = how high, z = where, s = the side. */
const onSlope = (k, s, y, z, fn, up) => put(k, [out(y) * s, y, z], [SN[0] * s, SN[1], 0], fn, up)
/** The casting seen from above, left side first: [x, z] of its upper band and of its foot. */
const BAND = [[.95, .45], [1.24, .53], [1.44, .74], [1.52, 1.1], [1.43, 1.45], [1.2, 1.74], [.9, 1.93], [.62, 2.07], [.33, 2.15], [0, 2.17], [-.33, 2.11], [-.62, 1.92], [-.9, 1.77], [-1.11, 1.58], [-1.18, 1.33], [-1.1, 1.12], [-.96, .98], [-.95, .45]]
const MID = [[1.3, .45], [1.42, .7], [1.52, .95], [1.57, 1.24], [1.46, 1.52], [1.24, 1.79], [.96, 1.98], [.66, 2.11], [.35, 2.18], [0, 2.18], [-.35, 2.17], [-.68, 2.07], [-1.0, 1.93], [-1.27, 1.71], [-1.46, 1.44], [-1.57, 1.24], [-1.5, .9], [-1.3, .45]]
const FOOT = [[1.55, .45], [1.58, .9], [1.59, 1.25], [1.6, 1.54], [1.52, 1.76], [1.36, 1.97], [1.12, 2.11], [.85, 2.18], [.45, 2.2], [0, 2.2], [-.45, 2.2], [-.85, 2.18], [-1.12, 2.11], [-1.36, 1.97], [-1.52, 1.76], [-1.6, 1.54], [-1.58, .9], [-1.55, .45]]
const inset = (P, d) => P.map(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], 0]); const q = i && i < P.length - 1 ? d : 0; return [x - t[1] * q, z + t[0] * q] })
/** Where the band of the casting is, t from 0 (left, behind) to 17 (right, behind), and the way it looks. */
const onBand = t => { const i = Math.min(BAND.length - 2, Math.floor(t)), a = BAND[i], b = BAND[i + 1], f = t - i, d = unit([b[0] - a[0], 0, b[1] - a[1]]); return { x: lerp(a[0], b[0], f), z: lerp(a[1], b[1], f), n: [d[2], 0, -d[0]] } }
/** White capitals along that band, s apart. */
function bandWords(k, text, t0, t1, y, h) { const all = [...text]; let L = 0; const st = [[t0, 0]]; for (let i = 1; i <= 60; i++) { const a = onBand(lerp(t0, t1, (i - 1) / 60)), b = onBand(lerp(t0, t1, i / 60)); L += Math.hypot(a.x - b.x, a.z - b.z); st.push([lerp(t0, t1, i / 60), L]) } all.forEach((c, i) => { if (c === ' ') return; const d = (i + .5) / all.length * L, j = st.findIndex(q => q[1] >= d), p = onBand(st[j][0]), N = p.n.map(v => (t1 > t0 ? -v : -v)); const s = Math.sign(N[0] * p.x + N[2] * (p.z - 1)) || 1, n = N.map(v => v * s); put(k, [p.x + n[0] * .006, y, p.z + n[2] * .006], n, () => words(k, c, h, { on: k.cast, wide: .62, w: h * .2 })) }) }

/** The casting with the belly below it, the sloping sides, the deck and the stern. */
function hull(k) {
  const row = (P, y, d = 0) => inset(P, d).map(([x, z]) => [x, y, z]), mix = (P, Q, t) => P.map((p, i) => [lerp(p[0], Q[i][0], t), lerp(p[1], Q[i][1], t)])
  const low = FOOT.map(([x, z]) => [Math.max(-.99, Math.min(.99, x)), z]), R = [row(low, .88), row(low, 1.2), row(FOOT, 1.25), row(mix(FOOT, MID, .25), 1.4), row(mix(FOOT, MID, .7), 1.56), row(MID, 1.7), row(mix(MID, BAND, .55), 1.84, .02), row(BAND, 1.96), row(BAND, 2.05, .01), row(BAND, 2.095, .04), row(BAND, TOP, .1)]
  k.one(() => {
    skin(k, R, { soft: true }); const t = R[10]; A.begin(k); for (let i = 1; i + 1 < t.length; i++) k.tri(t[0], t[i + 1], t[i], [0, 1, 0])
    panel(k, [[-out(TOP), TOP, .46], [out(TOP), TOP, .46], [out(TOP), TOP, -1.07], [-out(TOP), TOP, -1.07]], { th: .04, out: [0, 1, 0] })
    const e = deck(STERN); for (const s of [1, -1]) { panel(k, [[SKIRT, EDGE, .93], [JOINT, 1.703, 1.24], [out(TOP), TOP, 1.2], [out(TOP), TOP, -1.07], [out(e), e, STERN], [SKIRT, EDGE, STERN]].map(([x, y, z]) => [x * s, y, z]), { th: .04, out: [s, 1, 0] }) }
  }); k.cast = k.piece
  // the belly between the tracks
  A.prism(k, [[2.05, 1.36], [2.05, .885], [2.195, .885], [2.13, .765], [1.98, .65], [1.5, .5], [-3.36, .5], [-3.56, 1.3], [1.0, 1.3]], { w: 2.0, b: .012 })
  k.mirror(() => {
    // the three-cornered front of the outer part, and the joint between the two parts
    panel(k, [[SKIRT - .01, EDGE, .93], [JOINT, 1.703, 1.24], [JOINT, EDGE, 1.54]], { th: .03, out: [.3, .2, 1] }); panel(k, [[JOINT, 1.703, 1.24], [JOINT, EDGE, 1.54], [1.3, EDGE, 1.54], [1.3, 1.85, 1.2]], { th: .03, out: [.2, .1, 1] })
    painted(k, k.cast, () => seam(k, [JOINT, 1.7025, 1.23], [JOINT, 1.7025, STERN], SN, .012))
  })
}
/** The front boxes of one side and its skirt. */
function side(k, s) {
  const bolt = (y, z, r = .02) => k.at(SKIRT, y, z, () => stud(k, r, .01, 'x')), a = 1.0, c = (a + SKIRT) / 2
  k.at(c, 0, 0, () => A.prism(k, [[3.53, EDGE], [3.745, .975], [3.69, .945], [3.42, 1.14], [1.2, 1.14], [1.2, EDGE]], { w: SKIRT - a - .008, b: .008 }))
  k.at(SKIRT - .05, 0, 0, () => A.prism(k, [[3.53, EDGE - .004], [3.735, .975], [3.0, .545], [STERN + .05, .545], [STERN, .6], [STERN, EDGE - .002]], { w: .1, b: .008 })); const id = k.piece
  k.at(a + .03, 0, 0, () => A.prism(k, [[3.5, 1.2], [3.72, .98], [3.0, .545], [1.95, .545], [1.95, 1.2]], { w: .06, b: .006 }))
  // the joint between inner and outer part, over the top and down the front; the joint of the two lengths of skirt
  painted(k, id - 0, () => seam(k, [SKIRT, EDGE - .01, 1.87], [SKIRT, .55, 1.87], [1, 0, 0], .01)); seam(k, [JOINT, EDGE + .001, 3.52], [JOINT, EDGE + .001, 1.56], [0, 1, 0], .012); const NF = unit([0, .215, .315]); seam(k, [JOINT, EDGE - .008, 3.537], [JOINT, .985, 3.741], NF, .014)
  // the plate that closes the lower front corner, with a bar along its edge
  panel(k, [[3.28, 1.02], [3.39, .78], [3.09, .565], [2.85, .565], [2.85, 1.02]].map(([z, y]) => [SKIRT + .014, y, z]), { th: .016, out: [1, 0, 0] }); beam(k, [SKIRT + .012, 1.02, 3.3], [SKIRT + .012, .755, 3.42], .024, .03, { b: 0 }); beam(k, [SKIRT + .012, .99, 3.36], [SKIRT + .012, .78, 3.455], .02, .05, { b: 0 })
  k.one(() => { k.at(.014, 0, 0, () => { for (const [y, z] of [[.99, 2.88], [.99, 3.0], [.99, 3.13], [.99, 3.24], [.72, 2.88], [.59, 2.98], [.59, 3.07], [.78, 3.3], [.68, 3.2]]) bolt(y, z, .013) })
    // the strips beside each pair of wheels and the roses round the rollers between them
    for (const z of PAIRS) for (const d of [.18, -.18]) { for (const y of [.825, .755, .685, .615]) bolt(y, z + d); if (z > -2) bolt(.825, z + Math.sign(d) * .09) }
    for (const z of [1.39, -.11, -1.63]) for (const [y, d] of [[1.01, .055], [1.01, -.055], [.915, .11], [.915, -.11], [.82, .155], [.82, .05], [.82, -.05], [.82, -.155], [.71, .11], [.71, -.11], [.62, .065], [.62, -.065]]) bolt(y, z + d)
    for (const [y, z] of [[.98, 2.76], [.98, 2.58], [.88, 2.67], [.82, 2.76], [.82, 2.58], [1.07, 2.38], [1.07, 2.26], [.97, 2.42], [.97, 2.22], [1.055, -2.36], [1.055, -2.46], [.97, -2.29], [.97, -2.53], [.88, -2.32], [.88, -2.5], [.98, -2.86], [.98, -2.99], [.815, -2.86], [.815, -2.99]]) bolt(y, z); ringOf(18, t => bolt(.795 + Math.cos(t) * .215, -3.46 + Math.sin(t) * .215, .014)) })
  // the plugs in the middle of the roses, the round opening over the toothed wheel
  k.one(() => { for (const [y, z] of [[.69, 1.39], [.69, -.11], [.69, -1.63], [.9, -2.925]]) k.at(SKIRT, y, z, () => lathX(k, [[.03, 0], [.03, .006], [.016, .007]], { n: 8 })) }); k.at(SKIRT, .795, -3.46, () => { lathX(k, [[.135, .002], [.135, .01], [.118, .01], [.112, .003]], { n: 16 }); lathX(k, [[.116, .003], [0, .004]], { n: 16, m: 'ink' }); lathX(k, [[.05, .004], [.04, .012], [0, .012]], { n: 10, m: 'frame' }) })
  // the brackets of the springs below the skirt
  for (const z of PAIRS) { k.at(SKIRT - .03, .527, z, () => box(k, .15, .04, .5, { b: .01 })); k.one(() => { for (const d of [-.2, 0, .2]) k.at(SKIRT + .02, .547, z + d, () => stud(k, .014, .014)) }) }
  // on the nose: the two ears that bolt the outer track to the hull, with the nut and its handle
  put(k, [JOINT, 1.1, 3.66], NF, () => { k.one(() => { for (const x of [-.06, .06]) k.at(x, 0, -.01, () => A.prism(k, [[-.1, 0], [-.09, .05], [-.03, .15], [.03, .15], [.1, .05], [.13, 0]], { w: .09, b: .01 })) }); k.at(0, .095, -.01, () => { lathX(k, [[0, -.17], [.04, -.17], [.04, -.105]], { n: 6, m: 'metal' }); lathX(k, [[.045, .105], [.045, .16], [.02, .165], [0, .165]], { n: 8, m: 'metal' }) }); k.at(-.18, .1, 0, () => box(k, .022, .035, .24, { m: 'metal', b: .006 })); k.at(.16, .01, .14, () => pipe(k, [[-.02, 0, 0], [-.19, .06, .05]], .014)) })
  // clamps for the crane and the tools on top of the box
  k.one(() => { for (const [x, z] of [[2.11, 2.99], [1.83, 3.05], [1.51, 2.56], [1.5, 2.88], [1.41, 3.02], [1.05, 2.64], [1.12, 2.96], [2.0, 2.6], [1.85, 2.38], [1.3, 3.38], [1.08, 3.3], [2.05, 3.36]]) for (const d of [-.034, .034]) k.at(x + d, EDGE + .024, z, () => brick(k, .03, .05, .1, { low: false })) })
  // the long rod with its turnbuckle
  k.at(2.14, EDGE + .05, 0, () => { k.at(0, 0, 1.15, () => k.rod(.021, 1.2, { n: 8, m: 'frame' })); k.at(0, 0, 2.3, () => lathZ(k, [[.03, 0], [.035, .03], [.035, .1], [.03, .12]], { n: 8 })); for (const z of [1.02, 2.45]) k.at(0, 0, z, () => { brick(k, .03, .05, .2); k.at(0, -.02, z > 2 ? .1 : -.06, () => brick(k, .09, .06, .05)) }); k.one(() => { for (const z of [1.3, 2.1]) k.at(0, -.02, z, () => brick(k, .06, .07, .03)) }) })
  return id
}
/** A strap bent over a lamp, a third leg to the back. */
const hoop = (k, w = .25, h = .4) => { k.tube([[-w / 2, 0, 0], [-w / 2, h * .55, 0], [-w * .32, h * .88, 0], [0, h, 0], [w * .32, h * .88, 0], [w / 2, h * .55, 0], [w / 2, 0, 0]], .012, { n: 4, step: 1 }); k.tube([[0, h, 0], [0, h * .84, -.1], [0, 0, -.16]], .012, { n: 4, step: 1 }) }
/** A lamp on its foot; mark: the small marker lamp on top of it; cover: the blackout hood. */
const noseLamp = (k, { mark = true, cover = false } = {}) => { k.lathe([[.05, 0], [.05, .02], [.035, .04], [.035, .1]], { n: 8 }); k.at(0, .18, 0, () => headlamp(k, .088, cover ? { mask: true } : {})); if (mark) k.at(0, .305, 0, () => { lathZ(k, [[0, -.05], [.045, -.045], [.045, .045], [.036, .05], [0, .05]], { n: 10 }); k.at(0, 0, .052, () => brick(k, .06, .026, .006, { m: 'frame' })) }); hoop(k) }
/** One of the lugs on the slope through which the outer part is bolted on: a tapered foot, a hub and, when hooked, two horns for the cable. */
function lug(k, s, z, hooked) { k.at(JOINT * s, 0, z, () => { A.prism(k, [[-.15, 1.68], [-.1, 1.76], [-.05, 1.87], [.05, 1.87], [.1, 1.76], [.15, 1.68]], { w: .11, b: 0 }); k.at(0, 1.835, 0, () => { lathX(k, [[0, -.1], [.03, -.1], [.05, -.055], [.05, .055], [.03, .115], [0, .115]], { n: 8, hi: [2] }); if (hooked) k.at(-s * .09, .0, 0, () => k.one(() => { for (const d of [1, -1]) A.prism(k, [[0, .01], [0, .065], [d * .09, .05], [d * .165, -.02], [d * .15, -.06], [d * .125, -.02], [d * .07, .01]], { w: .05, b: 0 }) })) }) }) }
/** The hand crane: two plates with windows, open between them, a drum with its crank, a wheel at the tip and the block on its ropes. It stands on y = 0 and reaches out along +X; drop: how far the block hangs below the foot. */
export function craneArm(k, { drop = .28 } = {}) {
  const P = [[[0, 0], [.14, 0], [.14, .195], [0, .127]], [[.14, 0], [.29, 0], [.29, .063], [.14, .063]], [[.14, .11], [.29, .19], [.29, .268], [.14, .195]], [[.29, 0], [.39, 0], [.39, .316], [.29, .268]], [[.39, 0], [.495, 0], [.495, .055], [.39, .055]], [[.39, .2], [.495, .2], [.495, .367], [.39, .316]], [[.495, 0], [.533, 0], [.533, .14], [.495, .367]], [[.533, .14], [.81, .39], [.775, .503], [.495, .367]]]
  for (const z of [.085, -.085]) k.one(() => { A.begin(k); for (const q of P) for (const [d, o] of [[z + .007, 1], [z - .007, -1]]) { const c = q.map(([x, y]) => [x, y, d]); k.quad(...(o > 0 ? c : c.reverse()), [0, 0, o]) } })
  const strip = (a, b, m = 'main') => { const d = unit([b[0] - a[0], b[1] - a[1], 0]), n = [-d[1], d[0], 0], q = (o, i) => [[a[0] + n[0] * i, a[1] + n[1] * i, o * .092], [b[0] + n[0] * i, b[1] + n[1] * i, o * .092]]; A.begin(k, m); const [u, v] = q(1, .004), [w, x] = q(-1, .004); k.quad(u, v, x, w, n); const [e, f] = q(1, -.004), [g, h] = q(-1, -.004); k.quad(e, g, h, f, n.map(t => -t)) }
  strip([0, .131], [.2, .228]); strip([.56, .4], [.775, .507]); strip([.81, .385], [.533, .136]); strip([0, 0], [0, .127]); strip([.533, .14], [.533, 0]); strip([.02, .004], [.52, .004], 'frame')
  for (const z of [.088, -.088]) for (const [a, b] of [[[0, .12], [.775, .496]]]) beam(k, [...a, z + Math.sign(z) * .012], [...b, z + Math.sign(z) * .012], .024, .012, { b: 0 })
  // drum, crank and stop
  k.at(.38, .33, 0, () => lathZ(k, [[.05, -.08], [.05, -.07], [.032, -.065], [.032, .065], [.05, .07], [.05, .08]], { n: 10, m: 'metal' })); k.at(.3, .42, 0, () => { lathZ(k, [[0, -.05], [.05, -.05], [.05, .05], [0, .05]], { n: 9 }); beam(k, [0, .0, .06], [-.05, .12, .06], .024, .03); beam(k, [.03, .0, -.02], [.14, .06, -.02], .05, .03) }); pipe(k, [[.52, .41, 0], [.6, .55, .0]], .012, 'metal', 5)
  // the wheel at the tip, its ropes, the block
  k.at(.86, .44, 0, () => { lathZ(k, [[0, -.05], [.085, -.05], [.085, -.018], [.066, 0], [.085, .018], [.085, .05], [0, .05]], { n: 12, hi: [1, 4] }); k.at(-.06, .0, 0, () => brick(k, .12, .1, .13)) }); const y = -drop; for (const [x, a] of [[.93, .05], [.81, -.05], [.87, 0]]) pipe(k, [[x, .42, a * .3], [.9 + a, y + .03, a * .3]], .006, 'metal', 3)
  k.at(.9, y, 0, () => { lathZ(k, [[0, -.045], [.07, -.045], [.07, .045], [0, .045]], { n: 10 }); k.at(0, -.08, 0, () => A.prism(k, [[-.03, .04], [.03, .04], [.02, -.05], [-.02, -.05]], { w: .05, b: 0 })); pipe(k, [[0, -.12, 0], [.03, -.15, 0], [.02, -.19, 0], [-.02, -.19, 0], [-.035, -.165, 0]], .012, 'metal', 5) })
}
/** The low cast cupola with six long blocks behind bars and a domed lid hinged at the back. Its foot is at y = 0. */
export function eyeCupola(k) {
  k.lathe([[.43, -.01], [.42, .012], [.395, .02], [.315, .135], [.29, .165], [.255, .178], [.24, .17], [.225, .178], [.2, .215], [.13, .24], [0, .25]], { n: 18, soft: true, hi: [] }); const n = unit([0, .55, .83])
  k.one(() => ringOf(6, a => k.at(0, 0, 0, () => put(k, [0, .078, .358], n, () => { A.begin(k); const o = (w, h, y) => [[-w, -h * .4], [-w * .8, -h], [w * .8, -h], [w, -h * .4], [w, h * .4], [w * .8, h], [-w * .8, h], [-w, h * .4]].map(([x, z]) => [x, y, z]), a = o(.122, .042, .002), b = o(.1, .027, .008); a.forEach((p, i) => { const j = (i + 1) % 8; k.quad(p, b[i], b[j], a[j]) }); A.begin(k, 'ink'); for (let i = 1; i < 7; i++) k.tri(b[0], b[i + 1], b[i], [0, 1, 0]); A.begin(k, 'glass'); k.quad([-.08, .0085, .011], [.08, .0085, .011], [.08, .0085, -.007], [-.08, .0085, -.007], [0, 1, 0]) }), [0, a, 0]), PI / 6))
  pipe(k, [[-.05, .235, 0], [-.05, .285, 0], [.05, .285, 0], [.05, .235, 0]], .007, 'main', 5); k.at(0, .13, -.3, () => { box(k, .26, .09, .13, { b: .015 }); k.at(0, .03, -.05, () => lathX(k, [[0, -.17], [.035, -.17], [.035, .17], [0, .17]], { n: 9 })); k.at(0, .05, .09, () => brick(k, .12, .05, .12)) }); k.at(.12, .2, .17, () => brick(k, .05, .02, .03, { m: 'frame' }))
}
/** What stands on the roof. */
function roof(k, { mast }) {
  const Y = TOP + .002
  k.at(.79, Y, 1.1, () => eyeCupola(k)); k.at(-.66, Y, -.42, () => eyeCupola(k), [0, .1, 0])
  // the sight's low ring, the domed cover of the fan, the caps
  k.at(-.68, Y, 1.3, () => { k.lathe([[.25, 0], [.25, .018], [.235, .022], [.19, .022], [.18, .012], [.15, .03], [0, .045]], { n: 18, hi: [1] }); k.one(() => ringOf(14, a => k.at(Math.sin(a) * .212, .022, Math.cos(a) * .212, () => stud(k, .01, .01)))) })
  k.at(.67, Y, -.79, () => k.lathe([[.19, 0], [.19, .04], [.235, .045], [.24, .065], [.2, .095], [.1, .125], [0, .132]], { n: 16, soft: true, hi: [2] })); for (const [x, z] of [[.83, -.37], [.14, -.66], [.05, .54]]) k.at(x, Y, z, () => { k.lathe([[.085, 0], [.085, .055], [.08, .06], [0, .06]], { n: 14, hi: [1] }); k.one(() => ringOf(4, a => k.at(Math.sin(a) * .055, .06, Math.cos(a) * .055, () => stud(k, .009, .008)))) })
  if (mast) k.at(.83, Y + .06, -.37, () => { k.lathe([[.045, 0], [.04, .03], [.022, .05], [.022, .09]], { n: 9, m: 'rubber' }); k.lathe([[.011, .08], [.011, .36], [.016, .37], [.016, .4], [0, .41]], { n: 6, m: 'frame' }) })
  // the ring of the heavy machine gun on four posts, open behind
  for (const [x, z] of [[-.38, .0], [-1.03, .0], [-.38, -.97], [-1.03, -.97]]) { const y0 = Math.min(TOP, x < -.95 ? TOP - (-x - .95) / 1.6 : TOP); k.at(x, y0 - .01, z, () => { brick(k, .05, .04, .12); k.at(0, .235, 0, () => brick(k, .045, .45, .06)) }) }
  k.at(-.705, 2.56, -.485, () => { k.lathe([[.475, -.045], [.52, -.045], [.55, -.02], [.55, .0], [.515, .012], [.475, .012], [.475, -.045]], { n: 24, hi: [3] }); k.at(.53, -.01, .2, () => brick(k, .1, .05, .09, { m: 'frame' })); k.at(-.56, -.02, .15, () => k.rod(.018, .2, { n: 6, m: 'frame' })) })
  // the engine: two domed covers with ribs in a sunken frame, the bar between them, bolts all round
  const e = z => deck(z), slope = Math.atan(.137), W = 1.09, zA = -1.1, zB = -3.66
  panel(k, [[out(TOP) - .01, TOP - .07, -1.0], [-out(TOP) + .01, TOP - .07, -1.0], [-1.14, e(zB) - .1, zB], [1.14, e(zB) - .1, zB]], { th: .01, out: [0, 1, 0], m: 'ink' })
  const frame = (P, hi = []) => panel(k, P.map(([x, z]) => [x, e(z) + .022, z]), { th: .1, out: [0, 1, .137], hi })
  frame([[.92, -1.03], [-.92, -1.03], [-.92, -1.2], [.92, -1.2]]); k.mirror(() => { frame([[.92, -1.03], [1.14, -1.7], [1.0, -1.7], [.86, -1.2]]); frame([[1.14, -1.7], [1.16, zB], [1.02, zB], [1.0, -1.7]]) }); frame([[1.06, -2.4], [-1.06, -2.4], [-1.06, -2.5], [1.06, -2.5]])
  k.mirror(() => panel(k, [[1.13, e(-1.7) + .0, -1.7], [1.15, e(zB), zB], [out(e(zB)), e(zB), zB], [out(e(-1.7)), e(-1.7), -1.7]], { th: .03, out: [0, 1, .137] })); k.mirror(() => panel(k, [[.9, TOP - .002, -1.0], [out(TOP), TOP - .002, -1.0], [out(TOP), TOP, -1.07], [out(e(-1.7)), e(-1.7), -1.7], [1.1, e(-1.7), -1.7]], { th: .03, out: [0, 1, .137] }))
  for (const [z0, z1, w] of [[-1.24, -2.34, .9], [-2.56, -3.5, .9]]) { const P = [[0, -.06], [.03, -.01], [.1, .012], [-.1, .012], [-.03, -.01], [0, -.06]].map(([d, y], i) => { const z = i < 3 ? z0 - d : z1 - d; return [z, e(z) + y + .01] }); A.prism(k, P, { w: w * 2, b: .012 }); k.one(() => { for (const x of [-.61, -.3, .02, .34, .65]) beam(k, [x, e(z0 - .1) + .026, z0 - .1], [x, e(z1 + .1) + .026, z1 + .1], .05, .02, { b: 0 }) }) }
  k.one(() => { const on = (x, z) => k.at(x, e(z) + .022, z, () => stud(k, .015, .014)); for (const x of [-.75, -.45, -.15, .15, .45, .75]) on(x, -1.1); for (const s of [1, -1]) { for (const z of [-1.25, -1.5, -1.8, -2.05, -2.3, -2.7, -2.95, -3.2, -3.45]) on(s * (z > -1.7 ? lerp(.9, 1.07, (-1.03 - z) / .67) : 1.08), z) } for (const x of [-.8, -.4, 0, .4, .8]) on(x, -2.45) }); for (const x of [.2, -.75]) kit(k, [x, e(-2.45) + .02, -2.45], [0, 1, 0], () => A.liftEye(k, .07))
}
/** The stern: a wide lip, the drums of the last gears, the armoured box with its slot, towing cables and hook. */
function stern(k) {
  const z = STERN
  k.mirror(() => {
    panel(k, [[SKIRT - .1, EDGE - .03, z + .001], [SKIRT - .04, EDGE + .03, z + .001], [out(deck(z)), deck(z), z + .001], [1.05, deck(z), z + .001], [1.05, EDGE - .03, z + .001]], { th: .05, out: [0, 0, -1] }); seam(k, [1.555, EDGE - .02, z - .001], [1.555, deck(z) - .01, z - .001], [0, 0, -1], .01)
    k.at(1.25, 1.42, z, () => { k.at(0, .1, 0, () => k.lathe([[.085, -.1], [.085, 0], [.07, .05], [.035, .08], [0, .088]], { n: 14, soft: true })) }); put(k, [.97, 1.37, -3.55], [0, .2, -1], () => { k.lathe([[.055, 0], [.055, .12], [.045, .13], [0, .13]], { n: 12, hi: [1] }); k.at(0, .132, 0, () => brick(k, .06, .012, .016)) })
    k.at(0, .765, -3.385, () => { lathX(k, [[0, .48], [.3, .48], [.345, .52], [.365, .58], [.365, 1.0], [.35, 1.03], [.35, 1.05]], { n: 20, soft: true, hi: [] }); k.one(() => ringOf(20, a => k.at(1.03, Math.cos(a) * .33, Math.sin(a) * .33, () => stud(k, .016, .03, 'x')))) })
    // the towing eyes, the cable looped over its peg, the pins with their chains along the slope
    k.at(.4, .8, -3.46, () => { k.one(() => { for (const x of [-.04, .04]) k.at(x, 0, -.05, () => A.prism(k, [[.06, .07], [.06, -.07], [-.03, -.06], [-.07, 0], [-.03, .06]], { w: .03, b: 0 })) }); k.at(0, 0, -.07, () => lathX(k, [[0, -.08], [.022, -.08], [.022, .08], [0, .08]], { n: 7, m: 'metal' })); k.at(0, -.1, -.08, () => pipe(k, [[-.04, .09, 0], [-.055, 0, 0], [0, -.05, 0], [.055, 0, 0], [.04, .09, 0]], .02, 'metal', 5)) })
    k.at(.7, 1.31, -3.53, () => k.at(0, 0, -.05, () => box(k, .05, .05, .1, { b: .008 }), [0, 0, .5])); k.tube([[.38, .7, -3.56], [.2, .68, -3.6], [.05, .76, -3.62], [.25, 1.0, -3.6], [.48, 1.28, -3.6], [.62, 1.36, -3.6], [.72, 1.34, -3.6], [.72, 1.2, -3.6], [.55, .98, -3.58], [.36, .78, -3.58]], .014, { m: 'frame', n: 5, step: 2 })
    for (const t of [.2, .88]) k.at(lerp(out(deck(z)), SKIRT, t) + .01, lerp(deck(z), EDGE, t) + .005, z - .02, () => { k.at(0, 0, -.06, () => k.rod(.02, .16, { n: 7, m: 'metal' })); pipe(k, [[0, 0, -.06], [-.05, -.06, -.04], [-.06, -.13, -.035]], .006, 'metal', 3) })
    k.at(1.6, 0, -3.48, () => { A.prism(k, [[-.15, 1.68], [-.12, 1.8], [-.06, 1.88], [.05, 1.88], [.11, 1.8], [.15, 1.68]], { w: .12, b: .01 }); k.at(0, 1.825, -.0, () => lathX(k, [[0, -.13], [.045, -.13], [.045, -.06], [.062, -.06], [.062, .06], [.045, .06], [.045, .13], [0, .13]], { n: 10, m: 'metal' })) })
  })
  // the lip over the whole width of the engine, flaring at its foot
  A.prism(k, [[z + .1, deck(z) + .012], [z + .02, deck(z) + .012], [z + .03, 1.57], [z - .02, 1.5], [z - .02, 1.45], [z + .16, 1.45]], { w: 2.2, b: .01 }); k.mirror(() => k.at(1.13, 1.6, z + .02, () => brick(k, .025, .34, .1))); k.mirror(() => k.at(.84, 1.545, z + .0, () => lathZ(k, [[.012, -.012], [0, -.013]].reverse(), { n: 7, m: 'ink' })))
  put(k, [0, 1.33, -3.57], [0, .22, -1], () => { k.at(0, .09, 0, () => box(k, .37, .2, .29, { b: .03 })); k.at(0, .195, -.06, () => box(k, .29, .012, .065, { m: 'ink', b: .004 })); k.one(() => { for (const s of [1, -1]) for (const y of [.1, -.02]) k.at(s * .205, .01, y, () => k.lathe([[.018, 0], [.018, .015], [0, .02]], { n: 6 })) }); k.mirror(() => k.at(.2, .0, .04, () => brick(k, .05, .03, .26))) })
  k.at(0, .74, -3.48, () => { box(k, .26, .12, .16, { b: .012 }); k.at(0, 0, -.12, () => { box(k, .1, .07, .12, { b: .01 }); k.at(0, .0, -.1, () => k.lathe([[.03, -.03], [.06, -.025], [.06, .025], [.03, .03], [.03, -.03]], { n: 10, m: 'metal' })); k.at(.0, .06, -.05, () => brick(k, .05, .07, .05, { m: 'metal' })) }) })
}
/** The left slope: lugs, the steel cable, tools, six spare shoes. */
function leftSlope(k) {
  for (const [z, h] of [[.99, 1], [-.13, 0], [-1.25, 1]]) lug(k, 1, z, h); const at = (y, z, fn, up) => onSlope(k, 1, y, z, fn, up)
  k.tube([[1.5, 1.86, 1.12], [1.49, 1.9, .99], [1.46, 1.87, .6], [1.42, 1.86, .2], [1.45, 1.9, -.13], [1.43, 1.87, -.6], [1.46, 1.87, -1.0], [1.49, 1.9, -1.25], [1.45, 1.86, -1.7], [1.46, 1.84, -2.3], [1.49, 1.82, -2.75]], .019, { m: 'metal', n: 5, step: 2 }); k.at(1.49, 1.825, -2.84, () => k.at(0, 0, 0, () => k.lathe([[.022, -.016], [.05, -.016], [.05, .016], [.022, .016], [.022, -.016]], { n: 10, m: 'metal' }), [0, 0, -.55]))
  // spare shoes in their tray
  at(1.44, -2.42, () => { k.at(0, .03, -.2, () => box(k, .96, .07, .05, { b: .006 })); k.one(() => { for (let i = 0; i < 6; i++) { k.at((i - 2.5) * .155, .045, .03, () => brick(k, .135, .055, .42, { m: 'frame' })); for (const z of [.2, -.14]) k.at((i - 2.5) * .155, .075, z + .0, () => brick(k, .1, .03, .07, { m: 'metal' })); k.at((i - 2.5) * .155 + .078, .07, .03, () => brick(k, .02, .05, .05, { m: 'metal' })) } }); k.at(0, .085, .04, () => brick(k, .96, .015, .03)) })
  // the big wrench below them, the axe, the shovel, the crowbar, the pick, each in its straps
  const tool = (y, z, name, l, turn = 0) => at(y, z, () => k.at(0, .03, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.tool(k, name, l)), [0, turn, 0])); at(1.325, -2.3, () => { k.at(0, .035, 0, () => { k.at(0, 0, 0, () => lathX(k, [[0, -.5], [.017, -.5], [.017, .5], [0, .5]], { n: 7, m: 'metal' })); k.at(-.53, 0, 0, () => k.lathe([[.03, -.022], [.065, -.022], [.065, .022], [.03, .022], [.03, -.022]], { n: 10, m: 'metal' })) }); k.one(() => { for (const x of [-.35, .3]) k.at(x, .03, 0, () => brick(k, .035, .06, .06)) }) })
  at(1.47, -.15, () => { k.at(0, .035, .02, () => lathX(k, [[0, -.3], [.016, -.3], [.016, .36], [0, .36]], { n: 7, m: 'trim' })); k.at(-.4, .04, .0, () => A.prism(k, [[-.13, 0], [-.11, .02], [.09, .02], [.12, 0]], { w: .07, m: 'metal', b: 0 })) })
  at(1.53, .5, () => { k.at(.0, .035, 0, () => { lathX(k, [[0, -.16], [.017, -.16], [.017, .22], [0, .22]], { n: 7, m: 'trim' }); k.at(-.3, 0, 0, () => skin(k, [[[.14, .02, .03], [.14, .0, -.03]], [[.05, .05, .1], [.05, .0, -.1]], [[-.12, .03, .1], [-.12, .01, -.1]], [[-.17, .02, .02], [-.17, .0, -.02]]].map(([a, b]) => [a, [a[0], .06, 0], b, [a[0], -.01, 0]]), { m: 'metal' })); k.at(.27, 0, 0, () => brick(k, .03, .03, .11, { m: 'metal' })) }) })
  at(1.56, -.65, () => { k.at(0, .028, 0, () => lathX(k, [[0, -.42], [.013, -.42], [.013, .36], [0, .38]], { n: 6, m: 'metal' })) }); at(1.39, -.95, () => { k.at(0, .03, 0, () => lathX(k, [[0, -.28], [.015, -.28], [.015, .3], [0, .3]], { n: 6, m: 'metal' })); k.at(-.34, .03, 0, () => brick(k, .13, .05, .045, { m: 'metal' })) })
  k.one(() => { for (const [y, z] of [[1.47, .0], [1.47, -.34], [1.53, .42], [1.53, .66], [1.56, -.38], [1.56, -.92], [1.39, -.78], [1.39, -1.12]]) at(y, z, () => { k.at(0, .03, 0, () => brick(k, .03, .055, .06)) }) }); for (const [y, z] of [[1.72, -.5], [1.66, -.72], [1.36, -1.52]]) at(y, z, () => k.at(0, .03, 0, () => brick(k, .09, .045, .03, { m: 'frame' }), [0, .5, 0]))
}
/** The right slope: lugs, three eyes to tie the vehicle down, the two horns of the heater, a rolled sheet. */
function rightSlope(k) {
  for (const [z, h] of [[.99, 1], [-.13, 0], [-1.25, 1]]) lug(k, -1, z, h); const at = (y, z, fn, up) => onSlope(k, -1, y, z, fn, up)
  for (const [y, z] of [[1.5, -1.6], [1.43, .36], [1.68, -.66]]) at(y, z, () => k.at(0, .09, 0, () => { k.at(0, 0, 0, () => lathX(k, [[.045, -.022], [.105, -.022], [.105, .022], [.045, .022], [.045, -.022]], { n: 10, hi: [2] })); k.at(0, -.07, 0, () => { for (const d of [1, -1]) k.at(0, 0, d * .075, () => brick(k, .044, .08, .06)) }) }, [0, .25, 0]))
  for (const z of [.3, .78]) put(k, [-1.2, 1.95, z], [-.45, .9, 0], () => { k.lathe([[.15, 0], [.15, .016], [.1, .018], [.075, .05], [.085, .09], [.135, .125], [.14, .13]], { n: 13, hi: [1] }); k.lathe([[.13, .124], [.07, .06], [0, .05]], { n: 12, m: 'ink' }); k.one(() => ringOf(8, a => k.at(Math.sin(a) * .128, .016, Math.cos(a) * .128, () => stud(k, .011, .01)))) })
  at(1.5, -2.42, () => { k.at(-.43, .11, 0, () => k.lathe([[0, 0], [.09, 0], [.11, .03], [.113, .43], [.11, .83], [.09, .86], [0, .86]], { axis: 'x', n: 11, m: 'trim', soft: true })); k.one(() => { for (const x of [-.25, .25]) k.at(x, .11, 0, () => lathX(k, [[.118, -.016], [.118, .016]], { n: 11, m: 'frame' })) }); k.at(0, .03, -.13, () => brick(k, .9, .07, .03)) })
  at(1.33, -2.45, () => { k.at(0, .035, 0, () => lathX(k, [[0, -.6], [.014, -.6], [.014, .6], [0, .6]], { n: 6, m: 'metal' })); for (const x of [-.62, .6]) k.at(x, .035, 0, () => brick(k, .12, .05, .09)) })
}

// T28 super heavy tank, pilot no. 1 with the number 45 at Aberdeen Proving Ground, 3 October 1946: no turret, a huge ball round the 105 mm gun, two tracks side by side on each side behind deep bolted skirts, hand cranes on the left.
models['us-t95-super-heavy'] = { family: 'us-t95', real: true, paint: OD7, build(rig) {
  hvssTrack(rig)
  rig.add('body', null, k => real(k, () => {
    hull(k); let left; k.mirror(s => { const id = side(k, s); if (s > 0) left = id }); roof(k, { mast: true }); stern(k); leftSlope(k); rightSlope(k)
    // the seat of the gun shield with the bolts of its frame, the towing lugs on the bow
    k.at(0, 1.58, 2.17, () => { k.at(0, 0, 0, () => k.plate(A.oblong(1.34, 1.14, .5, 4), .05, { b: .015 }), [PI / 2, 0, 0]) })
    k.one(() => { for (const [x, y] of [[-.2, .955], [0, .95], [.2, .955], [-.38, 1.0], [.38, 1.0], [-.55, 1.1], [.55, 1.1], [-.68, 1.25], [.68, 1.25], [-.74, 1.45], [.74, 1.45], [-.75, 1.68], [.75, 1.68], [-.71, 1.84], [.71, 1.84]]) k.at(x, y, Math.abs(x) > .6 ? 2.15 : 2.19, () => brick(k, .035, .035, .025)) })
    k.mirror(() => k.at(.44, .84, 2.2, () => { k.one(() => { for (const x of [-.055, .055]) k.at(x, 0, 0, () => A.prism(k, [[-.04, .1], [.05, .08], [.07, .0], [.03, -.1], [-.08, -.1]], { w: .032, b: .005 })) }); k.at(0, .03, .03, () => lathX(k, [[0, -.09], [.016, -.09], [.016, .09], [0, .09]], { n: 6, m: 'metal' })) }))
    // lamps, the siren, the cranes
    k.at(1.44, EDGE, 3.4, () => noseLamp(k)); k.at(1.7, EDGE, 3.4, () => noseLamp(k, { mark: false, cover: true })); k.at(-1.55, EDGE, 3.38, () => noseLamp(k)); k.at(-1.16, EDGE, 2.3, () => { k.at(0, .11, 0, () => lathZ(k, [[0, -.12], [.06, -.11], [.07, .0], [.085, .03], [.085, .07], [.06, .085], [0, .085]], { n: 12, hi: [3] })); k.at(0, .03, 0, () => brick(k, .09, .06, .1)); hoop(k, .22, .28) }); k.at(-1.15, EDGE, 1.72, () => { k.at(0, .06, 0, () => k.lathe([[0, -.06], [.07, -.06], [.07, .03], [.05, .06], [0, .065]], { n: 11 })) })
    for (const z of [2.66, 2.84]) k.at(1.28, EDGE + .07, z, () => brick(k, .5, .14, .03)); k.at(1.0, EDGE + .14, 2.75, () => craneArm(k, { drop: -.14 }))
    const r = deck(-3.05); for (const z of [-2.96, -3.14]) k.at(1.22, r + .03, z, () => brick(k, .46, .1, .03)); k.at(.95, r + .07, -3.05, () => craneArm(k)); k.mirror(s => k.at(1.42 * s, deck(-2.95) + .05, -2.95, () => s < 0 && brick(k, .2, .12, .22)))
    // white letters on the casting, the number on the slope, the black 45 on its white field
    bandWords(k, 'SUPER HEAVY TANK', 6.15, 3.2, 2.03, .058); bandWords(k, 'SUPER HEAVY TANK', 15.8, 11.6, 2.03, .056)
    const lean = new Matrix4().set(1, 0, -.22, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); for (const [t, y, h] of [['U.S.A.', 2.035, .075], ['40226809', 1.965, .085]]) onSlope(k, 1, y, -.55, () => { k.m = k.m.clone().multiply(lean); words(k, t, h, { on: k.cast, wide: .56, w: h * .17 }) })
    put(k, [SKIRT, 1.125, -.51], [1, 0, 0], () => { painted(k, left, () => { A.begin(k, 'accent'); k.quad([-.125, .003, .15], [.125, .003, .15], [.125, .003, -.15], [-.125, .003, -.15], [0, 1, 0]) }); words(k, '45', .24, { on: left, m: 'ink', wide: .3, w: .036 }) })
  }))
  const tur = rig.node(null, [0, 1.55 * M, 2.0 * M]), ring = rig.node(tur, [0, 0, 0], [-.015, 0, 0]); let tip
  rig.add('turret', ring, k => real(k, () => {
    // the ball: nearly as high as wide, with a flat face round the gun, and the eye of the sight on its right
    const sq = (w, h, y, z, e = 2.6) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * PI * 2, c = Math.cos(a), s = Math.sin(a), q = v => Math.sign(v) * Math.abs(v) ** (2 / e); return [q(s) * w, y + q(c) * h, z] })
    skin(k, [sq(.5, .41, .0, .22), sq(.6, .485, .0, .27, 2.7), sq(.645, .52, .01, .36, 2.8), sq(.655, .53, .015, .5, 2.8), sq(.635, .515, .02, .64, 2.7), sq(.57, .465, .02, .76, 2.6), sq(.46, .39, .02, .84, 2.4), sq(.33, .31, .01, .885, 2.1), sq(.27, .27, .0, .9, 2), sq(.12, .12, 0, .905, 2)], { soft: true }); lathZ(k, [[.272, .898], [.264, .908], [.12, .908]].reverse(), { n: 26, m: 'panel' })
    k.at(-.285, .24, .76, () => { lathZ(k, [[.062, -.06], [.062, .07], [.052, .075], [.044, .07]], { n: 12 }); lathZ(k, [[.046, .06], [0, .055]], { n: 10, m: 'ink' }) })
  }))
  rig.main = rig.add('main', ring, k => { real(k, () => k.moving('recoil', [0, 0, 0], () => {
    const e = 5.365; gunTube(k, [[.6, .126], [1.5, .12], [3.0, .104], [4.66, .088], [4.7, .088]], { bore: .0525, n: 20 }); lathZ(k, [[.088, 4.68], [.116, 4.69], [.116, 4.75], [.1, 4.76]], { n: 20, hi: [1] }); k.one(() => ringOf(6, a => k.at(0, 0, 4.72, () => k.at(0, .117, 0, () => brick(k, .03, .012, .05)), [0, 0, a])))
    // the brake: a neck, two baffles wide to the sides, the windows between them go right through
    const el = (w, h, z, p = 2.5) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, q = v => Math.sign(v) * Math.abs(v) ** (2 / p); return [q(Math.sin(a)) * w, q(Math.cos(a)) * h, z] })
    const hole = (z, s) => lathZ(k, s > 0 ? [[.056, z + .002], [0, z + .002]] : [[0, z - .002], [.056, z - .002]], { n: 12, m: 'ink' })
    skin(k, [el(.1, .1, 4.75, 2), el(.118, .125, 4.86, 2), el(.1, .13, 4.9, 2.2)], { soft: true }); hole(4.9, 1)
    skin(k, [el(.145, .14, 4.97), el(.162, .15, 5.01), el(.162, .15, 5.045)], { soft: true }); hole(4.97, -1); hole(5.045, 1)
    skin(k, [el(.155, .145, 5.17), el(.166, .152, 5.2), el(.166, .152, 5.27), el(.148, .138, e - .035), el(.112, .112, e, 2.2), el(.0525, .0525, e, 2), el(.05, .05, e - .1, 2)], { soft: false, hi: [] }); hole(5.17, -1); hole(e - .1, 1)
    for (const s of [1, -1]) k.at(0, s * .122, 5.03, () => box(k, .2, .05, .3, { b: .012 })); tip = [0, 0, e]
  })); return { mouth: [tip.map(v => v * M)] } })
  // the heavy machine gun on its ring
  const mg = rig.node(null, [-.705 * M, 2.575 * M, -.485 * M], [0, .12, 0]); rig.add('secondary', mg, k => real(k, () => { k.at(0, 0, .5, () => { box(k, .14, .05, .12, { m: 'frame', b: .01 }); k.lathe([[.03, .02], [.025, .12]], { n: 8, m: 'frame' }); for (const s of [1, -1]) k.at(s * .055, .17, 0, () => brick(k, .012, .12, .16, { m: 'frame' })); k.at(0, .2, .08, () => browning50(k)) }) }))
  return { tur }
} }
