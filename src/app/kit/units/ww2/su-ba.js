// The Soviet cannon armoured cars BA-10 and BA-11: an engine in front under an armoured hood, a conical turret with the 45 mm gun over the two rear axles, spare wheels that turn freely beside the hull, overall tracks for the four rear wheels.
// Metres inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground. Measured from scale plans and works photographs.
import * as A from './armour.js'
import { M, axle, beam, bent, box, brick, chassis, headlamp, leafSpring, panel, pipe, put, real, roll, seam, tire } from './rolling.js'
import { cross, lerp, skin, sub, unit } from '../../forms.js'
import { oval, rect } from '../../shape.js'
import { GREEN } from './su-t-34.js'
import { dtMount, gun45, shaped, studsAt, towerScope } from './su-bt.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 22, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })
const both = half => [...half, ...[...half].reverse().map(([x, y, z]) => [-x, y, z])], mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), up = (p, n, d) => p.map((v, i) => v + n[i] * d)

// ================================================================ wheels
/** A tyre with a herringbone tread. r: over the tread, w: its width, rim: where the rim begins, n: bars. */
export function herringTyre(k, r, w, { rim = .69, n = 30, t = r * .035 } = {}) {
  const h = w / 2, R = r - t, q = r * rim; k.one(() => {
    lx(k, [[q, -h * .7], [r * .8, -h], [R * .93, -h * .96], [R, -h * .66], [R, h * .66], [R * .93, h * .96], [r * .8, h], [q, h * .7]], { m: 'rubber', soft: true, n: 24 }); A.begin(k, 'rubber')
    const P = [[-1, .9, -.9], [-.68, 1, -.55], [0, 1, .55], [.68, 1, -.55], [1, .9, -.9]], step = PI * 2 / n, b = step * .27
    ring(n, a => {
      const at = ([x, f, s], d, o) => { const c = a + s * step * .9 + d * b, e = R * f + o; return [x * h, Math.cos(c) * e, Math.sin(c) * e] }
      for (let i = 0; i + 1 < P.length; i++) { const u = P[i], v = P[i + 1], x = (u[0] + v[0]) / 2, N = unit([Math.abs(x) > .7 ? Math.sign(x) * 1.2 : 0, Math.cos(a), Math.sin(a)]); k.quad(at(u, -1, t), at(u, 1, t), at(v, 1, t), at(v, -1, t), N); for (const d of [-1, 1]) { const Q = [at(u, d, 0), at(u, d, t), at(v, d, t), at(v, d, 0)], g = [0, -Math.sin(a) * d, Math.cos(a) * d]; const c = cross(sub(Q[2], Q[0]), sub(Q[3], Q[1])); k.quad(...(c[1] * g[1] + c[2] * g[2] < 0 ? Q.reverse() : Q), g) } }
    })
  })
}
const nuts = (k, n, R, x, r, from = 0) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [r * .9, r * .8], [0, r]], { n: 5 })), from))
const ovals = (k, n, R, x, ry, rz, from = 0) => k.one(() => ring(n, a => k.at(x, 0, 0, () => k.at(0, R, 0, () => lx(k, [[1, 0], [0, 0]], { n: 10, m: 'ink' }), [0, 0, 0], [1, ry, rz]), [a, 0, 0]), from))
/** The wheels of the ZiS-6 lorry under the BA-11. front: the disc bulges out with a round cap; rear and spare: a deep dish. hub: with the eight bolts of a driven axle. far: the inner one of two. */
const zis = ({ front = false, hub = true, far = false } = {}) => (k, r, w) => {
  const h = w / 2, q = r * .7; herringTyre(k, r, w, { n: far ? 20 : 30 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame', n: 16 }); if (far) { lx(k, [[q, h * .7], [q * .9, h * .3], [0, h * .3]], { m: 'frame', n: 16 }); return }
  if (front) {
    lx(k, [[q, h * .55], [q * 1.03, h * .84], [q * .97, h * .9], [q * .93, h * .5], [q * .84, h * .24], [q * .76, h * .3], [q * .56, h * .74], [q * .46, h * .84], [q * .24, h * .86], [q * .22, h * 1.16], [q * .17, h * 1.3], [0, h * 1.36]], { hi: [1] })
    nuts(k, 6, q * .37, h * .85, r * .04); ovals(k, 2, q * .72, h * .44, q * .09, q * .15, .5)
  } else {
    lx(k, [[q, h * .55], [q * 1.03, h * .84], [q * .97, h * .9], [q * .94, h * .3], [q * .9, -h * .4], [q * .62, -h * .66], [q * .5, -h * .5], [q * .26, -h * .48], [q * .25, h * .1], [q * .2, h * .16], [0, h * .16]], { hi: [1] })
    nuts(k, 6, q * .4, -h * .49, r * .04); ovals(k, 2, q * .74, -h * .5, q * .1, q * .14, .5); if (hub) nuts(k, 8, q * .18, h * .12, r * .018)
  }
}

// ================================================================ the overall track: a chain of steel plates for the rear wheels, carried on the hull
/** One link as it hangs: Y points away from the hull, +Z up, the chain runs along X. p: from link to link. */
export function overall(k, p = .236) {
  const tongue = (y, z0, z1, w = .105) => { const s = Math.sign(z1 - z0), P = [[-w / 2, z0], [w / 2, z0], [w / 2, z1 - s * .035], [w * .28, z1], [-w * .28, z1], [-w / 2, z1 - s * .035]]; k.at(0, y, 0, () => { k.plate(P, .014, { m: 'metal', b: 0 }); k.at(0, .014, (z0 + z1) / 2 + s * .012, () => k.plate(A.oblong(w * .56, Math.abs(z1 - z0) * .62, w * .2, 1), .007, { m: 'metal', b: 0 })) }); studsAt(k, [[0, y + .02, lerp(z0, z1, .38)], [0, y + .02, lerp(z0, z1, .72)]], [0, 1, 0], .011, 5) }
  k.one(() => { tongue(.05, -.015, -.15); tongue(.012, .0, .12); beam(k, [0, .05, 0], [0, .125, .085], .085, .012, { m: 'frame', up: [0, -.7, .7] }); k.at(-p / 2, .066, -.004, () => k.rod(.011, p, { axis: 'x', m: 'frame', n: 5 })) })
}
/** Links along a line on the hull: pts [[x, y, z], ...] with the way the wall looks at each: nor(p). off: where the first one is. */
export function hangTracks(k, pts, nor, { p = .236, off = 0 } = {}) {
  let left = off; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(...sub(b, a)); let s = left; for (; s < l; s += p) { const q = mix(a, b, s / l); put(k, q, nor(q), () => overall(k, p)) } left = s - l }
}

// ================================================================ hulls
/** The side of a hull between an upper line T and a fold F, both [[x, y, z], ...] from front to back: at(z, y) gives the place and the way the plate looks there. */
function sideOf(T, F) {
  const on = (L, z) => { let i = 0; while (i + 2 < L.length && L[i + 1][2] > z) i++; const a = L[i], b = L[i + 1]; return mix(a, b, (a[2] - z) / (a[2] - b[2])) }
  const P = (z, y) => { const a = on(T, z), b = on(F, z); return mix(b, a, (y - b[1]) / (a[1] - b[1])) }
  return (z, y) => { const p = P(z, y), n = unit(cross(sub(P(z, y + .05), p), sub(P(z + .05, y), p))); return { p, n: n[0] < 0 ? n.map(v => -v) : n } }
}
/** A lid on such a side: its outline [[z, y], ...], th proud of the plate, with a worn rim. */
function lidOn(k, side, L, th = .016) { const c = side(L.reduce((s, q) => s + q[0], 0) / L.length, L.reduce((s, q) => s + q[1], 0) / L.length).n; return panel(k, L.map(([z, y]) => up(side(z, y).p, c, th)), { out: c, th: th + .01, inner: null, hi: L.map((_, i) => i), edge: .012 }) }
/** Bolts and a grip on such a side. */
const boltsOn = (k, side, L, r = .013) => { for (const [z, y, d = .0] of L) { const { p, n } = side(z, y); studsAt(k, [up(p, n, d)], n, r, 5) } }
const gripOn = (k, side, z, y, l = .11, d = 0) => { const { p, n } = side(z, y); put(k, up(p, n, d), n, () => { pipe(k, [[-l / 2, -.005, 0], [-l / 2, .03, 0], [l / 2, .03, 0], [l / 2, -.005, 0]], .008, 'main', 5) }) }
/** Rounded corners for an outline [[z, y], ...]. */
const round = (L, r = .05) => L.flatMap((p, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], t = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * Math.min(.4, r / d), p[1] + (q[1] - p[1]) * Math.min(.4, r / d)] }, u = t(a), v = t(b), m = [(u[0] + v[0] + p[0] * 2) / 4, (u[1] + v[1] + p[1] * 2) / 4]; return [u, m, v] })

// ================================================================ the conical turret with the 45 mm gun
/** A place on a cone around the Y axis: a = 0 front, PI / 2 left; radius r0 at y = 0, r1 at y = h. */
const onCone = (r0, r1, h) => (a, y, d = 0) => { const s = (r0 - r1) / h, n = unit([Math.sin(a), s, Math.cos(a)]), r = r0 - s * y; return { p: up([Math.sin(a) * r, y, Math.cos(a) * r], n, d), n } }

// ================================================================ BA-11
const B11 = (() => {
  const T = [[.285, 1.27, 2.28], [.30, 1.283, 2.2], [.465, 1.425, 1.1], [.555, 1.494, .54], [.505, 1.735, .37], [.515, 1.80, .23], [.67, 1.822, -.28], [.78, 1.645, -.67]]
  const F = [[.455, .775, 2.541], [.512, .775, 2.2], [.736, .775, 1.1], [.84, .878, .54], [.866, .911, .37], [.89, .938, .23], [.977, 1.035, -.28], [1.045, 1.11, -.67]]
  const C = [[.39, .54, 2.665], [.42, .455, 2.42], [.48, .455, 1.1], [.53, .455, .54], [.55, .455, .37], [.56, .455, .23], [.61, .455, -.28], [.64, .70, -.67]]
  return { T, F, C, side: sideOf(T, F), y: 1.64, ring: -1.494, H: .53, cone: onCone(.765, .5, .53), axes: [1.983, -1.022, -2.069] }
})()
/** The cone of the rear body, seen from above: half outlines at three heights, from its front to the back. */
const TAIL = [
  [1.635, [[.78, -.67], [.78, -1.42], [.735, -1.74], [.61, -1.99], [.42, -2.165], [.22, -2.25], [0, -2.275]]],
  [1.11, [[1.045, -.67], [1.045, -1.4], [.985, -1.82], [.82, -2.14], [.56, -2.37], [.29, -2.48], [0, -2.51]]],
  [.73, [[.64, -.67], [.64, -1.4], [.66, -1.9], [.62, -2.3], [.49, -2.54], [.25, -2.65], [0, -2.675]]],
]
/** The same outlines with a second corner close behind the first, so that the round shading does not run over the front edge. */
const crisp = L => L.map(([y, [[x, z], ...P]]) => [y, [[x, z], [x, z - .02], ...P]])
function hull11(k) {
  const { T, F, C } = B11; skin(k, T.map((t, i) => both([t, F[i], C[i]])))
  const S = crisp(TAIL).map(([y, P]) => [...P, ...[...P].reverse().slice(1).map(([x, z]) => [-x, z])].map(([x, z]) => [x, y, z])); skin(k, S.reverse(), { soft: true })
  k.at(0, .6, -1.5, () => brick(k, .9, .3, 1.7, { m: 'frame' }))
  // the hump of the roof meets the ring of the turret
  k.at(0, B11.y - .012, B11.ring, () => k.lathe([[.775, -.02], [.775, .006], [.76, .012]], { n: 40 }))
}
/** Slats in a frame in front of the radiator, on a plate: w wide, h high, n slats. */
function slats(k, w, h, n) {
  k.plate(rect(w, h), .006, { m: 'ink', b: 0 }); for (const s of [1, -1]) { k.at(s * w / 2, .018, 0, () => box(k, .03, .036, h + .03, { b: .005 })); k.at(0, .018, s * h / 2, () => box(k, w + .03, .036, .03, { b: .005 })) }
  for (let i = 0; i < n; i++) k.at(0, .02, (i + .5) / n * (h - .03) - (h - .03) / 2, () => brick(k, w - .02, .008, h / n * .95), [.62, 0, 0])
}
function details11(k) {
  const { side } = B11, n0 = unit([0, .385, .73]), plate = (x, y) => [x, y, 2.28 + (1.27 - y) * .5274]
  put(k, plate(0, .88), n0, () => slats(k, .475, .585, 10)); studsAt(k, [-1, 1].flatMap(s => [[s * .275, .68], [s * .275, .88], [s * .265, 1.08]].map(([x, y]) => plate(x, y))), n0, .012)
  // hood: cap of the radiator, lid over the clutch, slit
  const top = (x, z) => [x, 1.27 + (2.28 - z) * .1287, z], nt = unit([0, 1, .1287]); put(k, top(0, 2.14), nt, () => { k.plate(oval(.09, .075, 16), .014, { b: .004 }); k.at(0, .014, 0, () => A.brick(k, .05, .016, .02)) }); put(k, top(-.125, .78), nt, () => k.plate(A.oblong(.2, .28, .03), .01, { b: .003 })); put(k, top(.0, .6), nt, () => box(k, .3, .016, .03, { b: .004 }))
  seam(k, top(-.455, 1.1), top(.455, 1.1), nt, .01); studsAt(k, [-.4, -.2, 0, .2, .4].flatMap(x => [top(x, 1.13), top(x, 1.07)]), nt, .01, 5)
  // windscreen plate: the machine gun on the right, the visor of the driver on the left
  const nw = unit([0, .17, .241]), ws = (x, y) => [x, y, .54 - (y - 1.494) * .705]; put(k, ws(-.28, 1.6), nw, () => dtMount(k, { r: .088, bolts: 0, gun: .32, lean: -.61 }))
  put(k, ws(.25, 1.612), nw, () => { k.plate(A.oblong(.375, .19, .035, 3), .016, { b: .005 }); k.at(0, .016, -.005, () => k.plate(A.oblong(.325, .14, .025, 2), .008, { b: .003 })); k.at(0, .025, -.01, () => { k.plate(A.oblong(.21, .045, .018), .016, { b: .004 }); k.at(0, .017, 0, () => brick(k, .17, .003, .016, { m: 'ink' })) }) })
  k.mirror(s => {
    // hatch in the hood, door, joints
    lidOn(k, side, round([[2.05, 1.085], [2.0, 1.225], [1.27, 1.30], [1.245, 1.02], [1.34, .97], [1.47, .985], [1.72, 1.06]], .04)); gripOn(k, side, 1.68, 1.11, .1, .016); boltsOn(k, side, [[1.9, 1.195, .016], [1.96, 1.19, .016], [1.38, 1.245, .016], [1.44, 1.24, .016]])
    lidOn(k, side, round([[.205, 1.62], [.13, 1.725], [-.235, 1.735], [-.325, 1.66], [-.285, 1.12], [-.2, 1.045], [.19, 1.10], [.235, 1.17]], .07), .02); gripOn(k, side, .02, 1.61, .11, .02); boltsOn(k, side, [[-.245, 1.43, .02]], .02)
    boltsOn(k, side, [[.16, 1.56, .02], [.13, 1.53, .02], [.17, 1.51, .02], [.255, 1.55], [.285, 1.52], [.25, 1.5], [.17, 1.2, .02], [.14, 1.23, .02], [.17, 1.25, .02], [.265, 1.24], [.295, 1.21], [.262, 1.19]], .011)
    const a = side(1.1, .785), b = side(1.1, 1.42); seam(k, a.p, b.p, a.n, .01); const c = side(-.66, 1.12), d = side(-.66, 1.655); seam(k, c.p, d.p, c.n, .012); boltsOn(k, side, [1.2, 1.35, 1.5, 1.62].map(y => [-.62, y]), .012); boltsOn(k, side, [[.8, 1.36], [.55, 1.36], [1.04, .95], [1.04, 1.2]], .011)
    // lamp, tow hook, step, shackle of the stub axle and the spare wheel
    k.at(.49, .985, 2.2, () => { headlamp(k, .105); pipe(k, [[.0, -.1, -.02], [-.02, -.17, -.05]], .016, 'main', 6) })
    k.at(.475, .8, 2.47, () => { k.at(-.02, 0, -.06, () => box(k, .03, .075, .2, { b: .006 })); pipe(k, [[0, 0, 0], [0, -.045, .07], [0, -.03, .135], [0, .03, .14], [0, .05, .1]], .018, 'main', 6) })
    k.at(.66, .5, .03, () => { box(k, .12, .016, .16, { m: 'metal', b: .004 }); k.at(-.03, .1, 0, () => { box(k, .025, .2, .03, { b: .004 }); k.at(0, .1, 0, () => lx(k, [[0, -.02], [.03, -.02], [.03, .02], [0, .02]], { n: 8 })) }) })
    k.at(.5, .688, .87, () => { lx(k, [[.05, 0], [.05, .42], [.03, .5]], { n: 12, m: 'frame' }); lx(k, [[.1, .1], [.1, .17], [.06, .2]], { n: 12 }) })
    k.at(.985, .688, .87, () => zis({ hub: false })(k, .45, .19))
    if (s < 0) { // the horn in front of the mudguard, the aerial
      put(k, [.985, .8, -.57], [.35, -.62, .7], () => k.lathe([[.0, -.14], [.055, -.14], [.06, -.1], [.045, -.06], [.045, .04], [.07, .1], [.1, .14], [.085, .15], [.04, .06], [0, .06]], { n: 14, hi: [6] })); pipe(k, [[.96, .9, -.66], [.985, .88, -.62], [.985, .84, -.6]], .018, 'main', 5)
      const e = side(.615, 1.4); k.at(e.p[0] + .05, 1.36, .615, () => { k.lathe([[0, -.06], [.05, -.045], [.055, .0], [.04, .05], [.02, .06], [0, .06]], { n: 12, m: 'rubber', soft: true }); k.lathe([[.008, .05], [.005, .95], [0, .95]], { n: 5, m: 'frame' }) })
    } else { pipe(k, [[.69, .66, .5], [.7, .66, -.42]], .012, 'trim', 5) }
  })
}
/** The mudguards: round ones in front with a tail behind the wheel, wide ones at the back that lean against the cone of the body and run round its corners. */
function guards11(k) {
  const L = [[2.44, .85], [2.415, .93], [2.34, .995], [2.2, 1.035], [2.02, 1.047], [1.84, 1.015], [1.7, .94], [1.58, .82], [1.48, .67], [1.4, .53], [1.345, .475]], W = [.62, .67, .73, .8, .87, .925, .945], D = [.05, .022, .004, 0, .008, .04, .085]
  const rows = L.map(([z, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d], q = i === 0 ? .8 : 1; return W.map((x, j) => [.785 + (x - .785) * (i === 0 ? .86 : i === 1 ? .95 : 1), y - n[1] * D[j] * q, z - n[0] * D[j] * q]) })
  const R = [[[1.045, 1.11, -.67], [1.125, 1.0, -.60], [1.165, .85, -.52]], [[1.01, 1.185, -1.06], [1.12, 1.04, -1.06], [1.185, .83, -1.06]], [[1.005, 1.19, -1.42], [1.12, 1.04, -1.45], [1.19, .82, -1.45]], [[.95, 1.17, -1.78], [1.105, 1.02, -1.9], [1.19, .805, -1.95]], [[.80, 1.12, -2.13], [1.08, .98, -2.26], [1.185, .78, -2.4]], [[.69, 1.06, -2.29], [1.02, .95, -2.43], [1.15, .745, -2.57]], [[.60, 1.01, -2.38], [.86, .92, -2.52], [.98, .715, -2.64]], [[.49, .98, -2.40], [.49, .87, -2.56], [.49, .69, -2.665]]]
  k.mirror(s => {
    shaped(k, rows, { th: .016, soft: true }); // the apron between the front mudguard and the hull
    panel(k, [[.63, .985, 2.3], [.63, 1.02, 2.02], [.63, .93, 1.74], [.6, .78, 1.72], [.52, .78, 2.34]], { out: [0, 1, 0], th: .014, inner: 'frame' })
    shaped(k, R, { th: .018, soft: true }); panel(k, [[.49, .98, -2.38], [.49, .87, -2.56], [.49, .69, -2.665], [.49, .69, -2.4]], { out: [-1, 0, 0], th: .012 }); k.at(.49, .68, -2.64, () => { pipe(k, [[0, .55, .2], [0, .28, .07], [0, .0, .02]], .011, 'main', 5); pipe(k, [[-.02, .06, .0], [-.02, .02, -.06], [-.02, -.05, -.06], [-.02, -.07, -.02]], .016, 'main', 5) })
    k.at(1.165, .82, -.535, () => box(k, .05, .05, .02, { m: 'metal', b: .004 })); k.at(1.19, .78, -2.5, () => box(k, .02, .06, .07, { m: 'metal', b: .004 })); for (const z of [-.95, -1.45]) k.at(1.02, 1.205, z, () => box(k, .05, .012, .07, { m: 'metal', b: .003 }), [0, 0, -.5])
    // width rod on the front mudguard
    pipe(k, [[.8, 1.04, 2.02], [1.02, 1.2, 2.06]], .009, 'metal', 5); k.at(1.03, 1.208, 2.062, () => k.lathe([[0, -.016], [.016, 0], [0, .016]], { n: 7, soft: true }))
  })
  // lamps: a small red one on the left, a white one on the right
  put(k, [.62, .775, -2.61], [.05, .1, -1], () => { k.lathe([[.045, 0], [.045, .05], [.038, .055]], { n: 14, hi: [1] }); k.lathe([[.038, .05], [0, .056]], { n: 12, m: 'panel' }) }); put(k, [-.66, .82, -2.585], [-.05, .1, -1], () => { k.lathe([[.03, 0], [.062, .03], [.064, .06], [.054, .066]], { n: 16, hi: [2] }); k.lathe([[.054, .06], [0, .07]], { n: 14, m: 'glass' }) })
  // the flap below the body with its wavy lower edge, slits and plug of the second driver in the wall above
  panel(k, [[.49, .8, -2.56], [.52, .6, -2.57], [.535, .33, -2.58], [.5, .29, -2.58], [.34, .31, -2.58], [.17, .265, -2.58], [0, .25, -2.58], [-.17, .265, -2.58], [-.34, .31, -2.58], [-.5, .29, -2.58], [-.535, .33, -2.58], [-.52, .6, -2.57], [-.49, .8, -2.56]], { out: [0, 0, -1], th: .012 })
  const nb = unit([0, .43, -1]), bk = (x, y) => [x, y, -2.292 - (1.635 - y) * .431 + x * x * .5]; put(k, bk(0, .735), nb, () => k.plate([[-.45, -.01], [.45, -.01], [.3, .035], [0, .055], [-.3, .035]], .004, { m: 'ink', b: 0 }))
  put(k, bk(-.19, 1.5), nb, () => { k.plate(A.oblong(.15, .03, .012), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .12, .003, .014, { m: 'ink' })) }); studsAt(k, [[-.28, 1.52], [-.28, 1.48], [-.1, 1.52], [-.1, 1.48]].map(q => bk(...q)), nb, .01, 5); put(k, bk(.03, 1.56), nb, () => k.lathe([[.036, 0], [.034, .012], [.02, .024], [0, .027]], { n: 12 }))
}
function under11(k) {
  chassis(k, 2.35, -2.5, .38, .55, { cross: [1.98, .4, -.6, -1.5] }); for (const z of B11.axes) k.at(0, .46, z, () => axle(k, .66, { live: z < 0 })); for (const s of [1, -1]) { k.at(s * .46, .44, 1.983, () => leafSpring(k, 1.05)); k.at(s * .5, .42, -1.545, () => { k.at(0, 0, 0, () => leafSpring(k, 1.05, { arch: .03, n: 4, w: .08 })); k.at(0, .0, 0, () => box(k, .12, .15, .13, { m: 'frame', b: .01 })) }) }
  k.at(0, .46, -1.0, () => lz(k, [[.035, -.9], [.035, 1.7]], { m: 'metal', n: 8 }))
}
/** The round cheek of the gun on a turret whose walls lean in: its ends follow the walls. half(y): how wide it is there, r: how round; the trunnions at 0. */
function coneCheek(k, half, { r = .232, foot = .11, lift = .006 } = {}) {
  const E = [[0, .84, .085], [.01, .9, .06], [.045, .955, .03], [.095, .985, .01], [.16, 1, 0]], N = 13
  const P = (s, [d, f, dz]) => { const q = [[r + lift, -foot]]; for (let i = 0; i <= N; i++) { const a = -.1 + i / N * (PI + .12); const c = Math.max(0, Math.min(1, a / 1.1)), g = 1 - (1 - f) * c; q.push([Math.cos(a) * r * g + lift * (1 - i / N), Math.sin(a) * r * g - dz * c]) } q.push([-r * f * .97, -foot * .8]); return q.map(([y, z]) => [s * (half(y) + .004 - d), y, z]) }
  skin(k, [...E.map(e => P(-1, e)), ...[...E].reverse().map(e => P(1, e))], { soft: true })
}
/** The turret of the BA-11: a tall cone whose front runs straight to the gun, one wide lid over the back half with a port for flags, the cap of the sight on the left, a fan on the right. */
function turret11(k) {
  const { H, cone } = B11, arcOf = (r, x0) => { const a0 = Math.asin(x0 / r), out = []; for (let i = 0; i <= 11; i++) { const a = lerp(a0, PI, i / 11); out.push([i === 11 ? 0 : Math.sin(a) * r, Math.cos(a) * r]) } return out }
  A.shell(k, [A.slice([[0, .66], [.47, .66], [.51, .6], ...arcOf(.765, .64)], 0), A.slice([[0, .55], [.37, .55], [.395, .5], ...arcOf(.5, .385)], H)], { b: .012 }); coneSkin(k, .765, .5, H, 1.02); const id = k.piece
  k.at(0, .295, .624, () => coneCheek(k, y => .513 - (y + .295) * .217))
  k.mirror(() => {
    const a = [.648, .01, .43], b = [.392, H - .01, .326]; beam(k, a, b, .05, .012, { up: [.8, .42, .42], b: .003 }); studsAt(k, [.12, .3, .5, .7, .88].map(t => up(mix(a, b, t), unit([.8, .42, .42]), .005)), [.8, .42, .42], .01, 5)
    block(k, cone(PI / 2 + .02, .18)); const g = cone(PI - .6, .45); put(k, g.p, g.n, () => pipe(k, [[-.06, 0, 0], [-.06, .03, 0], [.06, .03, 0], [.06, 0, 0]], .007, 'main', 5)); studsAt(k, [[PI - .55, .05], [PI - .48, .05]].map(q => cone(...q).p), cone(PI - .5, .05).n, .012)
    const e = cone(PI - .72, .22); put(k, e.p, e.n, () => k.lathe([[.03, 0], [.03, .006], [.012, .008]], { n: 9 }))
  })
  block(k, cone(PI, .29)); { const a = cone(PI, .01), b = cone(PI, .17); seam(k, a.p, b.p, a.n, .01); const c = cone(PI, .42), d = cone(PI, .52); seam(k, c.p, d.p, c.n, .01) }
  // roof
  const lid = []; for (let i = 0; i <= 16; i++) { const a = PI / 2 - .11 + i / 16 * (PI + .22); lid.push([Math.sin(a) * .462, Math.cos(a) * .462]) } k.at(0, H, 0, () => {
    k.plate(lid, .02, { b: .006 }); k.at(.0, .02, -.23, () => { k.lathe([[.095, 0], [.095, .01], [.085, .014]], { n: 18, hi: [1] }); k.at(0, .01, 0, () => k.plate([[0, .11], [.045, .06], [.066, 0], [.055, -.045], [0, -.07], [-.055, -.045], [-.066, 0], [-.045, .06]], .016, { b: .005 })); k.at(0, .026, -.01, () => k.lathe([[.014, 0], [.014, .012], [0, .014]], { n: 7 })) })
    for (const x of [-.26, .26]) k.at(x, .018, .07, () => { box(k, .05, .03, .1, { b: .006 }); k.at(-.035, .005, .03, () => k.rod(.014, .07, { axis: 'x', m: 'metal', n: 6 })) })
    k.at(.277, 0, .26, () => towerScope(k, { h: .32, r: .056, foot: .1 })); k.at(-.286, 0, .217, () => { k.lathe([[.135, 0], [.135, .012], [.12, .03], [.07, .046], [0, .05]], { n: 22, soft: true }); studsAt(k, [0, 1, 2].map(i => [Math.sin(i * 2.09) * .122, .014, Math.cos(i * 2.09) * .135]), [0, 1, 0], .012) }); seam(k, [-.35, .0, .375], [.35, .0, .375], [0, 1, 0], .008); studsAt(k, [[.0, 0, .33], [.0, 0, .2], [-.12, 0, .45], [.12, 0, .45]], [0, 1, 0], .011)
  })
  return id
}
/** A round wall without facets over the cone of a turret, from a0 on the left round the back to a0 on the right. */
function coneSkin(k, r0, r1, h, a0, n = 26) {
  const s = (r0 - r1) / h, at = (a, y) => { const r = r0 - s * y + .004; return [Math.sin(a) * r, y, Math.cos(a) * r] }, N = a => unit([Math.sin(a), s, Math.cos(a)]); k.one(() => { A.begin(k); for (let i = 0; i < n; i++) { const a = lerp(a0, PI * 2 - a0, i / n), b = lerp(a0, PI * 2 - a0, (i + 1) / n); k.quad(at(b, .004), at(b, h - .012), at(a, h - .012), at(a, .004), [N(b), N(b), N(a), N(a)]) } })
}
/** A vision block on a wall: an oblong foot, a raised plate with a round plug, a bar with four bolts above it. */
const block = (k, { p, n }) => put(k, p, n, () => { k.plate(A.oblong(.1, .21, .045, 3), .014, { b: .004 }); k.at(0, .012, 0, () => k.plate(A.oblong(.07, .175, .032, 3), .018, { b: .005 })); k.at(0, .03, -.035, () => { k.lathe([[.026, 0], [.026, .006], [.019, .009]], { n: 12, hi: [1] }); k.lathe([[.019, .007], [0, .007]], { n: 10, m: 'ink' }) }); k.at(0, .008, .145, () => brick(k, .1, .012, .014)); studsAt(k, [[-.065, .005, .16], [.065, .005, .16], [-.065, .005, .13], [.065, .005, .13]], [0, 1, 0], .009, 5) })

/** BA-11, series car of 1940 with slats before the radiator: a long sloping nose, sides that lean in like a tent, the conical turret far back over two axles with twin wheels, round spare wheels beside the doors, two rows of track links hung round the tail. */
models['su-ba-11'] = { family: 'su-ba', real: true, paint: GREEN, build(rig) {
  const { axes, y, ring: rz } = B11; roll(rig, [[.79, axes[0], .46, .2]], zis({ front: true })); roll(rig, axes.slice(1).map(z => [.955, z, .46, .195]), zis(), { steer: 9 }); roll(rig, axes.slice(1).map(z => [.735, z, .46, .195]), zis({ far: true }), { steer: 9 })
  rig.add('body', null, k => real(k, () => {
    under11(k); hull11(k); details11(k); guards11(k)
    const row = (h, o) => { const x = .78 + (1.635 - h) * .486, P = [[x, h, -.66], [x, h, -1.4]]; for (let i = 1; i < 24; i++) { const a = PI / 2 + i / 24 * PI; P.push([Math.sin(a) * x, h, -1.4 + Math.cos(a) * (x + .09)]) } P.push([-x, h, -1.4], [-x, h, -.66]); hangTracks(k, P, ([px, , pz]) => (pz > -1.4 ? [Math.sign(px), .486, 0] : unit([px / x, .46, (pz + 1.4) / (x + .09)])), { off: o }) }
    row(1.42, .06); row(1.285, .178)
  }))
  const tur = rig.node(null, [0, y * M, rz * M]), g = rig.node(tur, [0, .295 * M, .624 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gun45(k, { end: 1.35 }))), mouth: [[0, 0, 1.35 * M]] }; rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  rig.add('turret', tur, k => real(k, () => { turret11(k) }))
  return { tur }
} }

// ================================================================ BA-10
/** The wheels of the GAZ-AAA lorry under the BA-10: a pressed disc with five windows and five nuts. front: the disc lies near the outer edge; rear and spare: deep inside. axle: the dark end of the driven axle. far: the inner one of two. */
const gaz = ({ front = false, axle: end = true, far = false } = {}) => (k, r, w) => {
  const h = w / 2, q = r * .68; tire(k, r, w, { tread: 'bar', rim: .66, n: far ? 16 : 32 }); lx(k, [[0, -h * .6], [q, -h * .74]], { m: 'frame', n: 16 }); if (far) { lx(k, [[q, h * .7], [q * .9, h * .3], [0, h * .3]], { m: 'frame', n: 16 }); return }
  const d = front ? h * .42 : -h * .42, e = front ? h * .78 : -h * .14; lx(k, [[q, h * .6], [q * 1.02, h * .84], [q * .97, h * .9], [q * .93, h * .5], [q * .9, d], [q * .56, d], [q * .46, e], [q * .2, e], [q * .18, e + h * .2], [0, e + h * .2]], { hi: [1] })
  nuts(k, 5, q * .33, e, r * .045, .3); k.one(() => ring(5, a => k.at(d + .003 * r, 0, 0, () => put(k, [0, q * .735, 0], [1, 0, 0], () => { const u = q * .17, v = q * .13; k.plate([[-u * .55, -v], [u * .55, -v], [u, v * .45], [u * .8, v], [-u * .8, v], [-u, v * .45]], .002 * r, { m: 'ink', b: 0 }) }, [0, 1, 0]), [a, 0, 0]), .3 + PI / 5))
  lx(k, front ? [[q * .2, e], [q * .2, h * 1.12], [q * .16, h * 1.2], [q * .1, h * 1.22], [q * .09, h * 1.34], [0, h * 1.34]] : end ? [[q * .15, e], [q * .15, h * .5], [q * .09, h * .55], [q * .08, h * .8], [0, h * .8]] : [[q * .13, e], [q * .13, h * .2], [0, h * .24]], { n: 12, m: end ? 'frame' : 'main' })
}
const B10 = (() => {
  const T = [[.285, 1.265, 1.93], [.315, 1.285, 1.8], [.505, 1.39, 1.0], [.58, 1.43, .685], [.575, 1.735, .40], [.60, 1.765, .24], [.655, 1.80, -.164], [.70, 1.665, -.54], [.69, 1.63, -.72]]
  const F = [[.33, .66, 2.12], [.37, .665, 1.8], [.555, .72, 1.0], [.61, .80, .685], [.655, .873, .40], [.68, .89, .24], [.735, .89, -.164], [.78, .90, -.54], [.775, .90, -.72]]
  const C = [[.30, .50, 2.03], [.33, .46, 1.8], [.42, .42, 1.0], [.46, .42, .685], [.48, .43, .40], [.49, .44, .24], [.50, .455, -.1], [.50, .72, -.54], [.50, .74, -.72]]
  return { T, F, C, side: sideOf(T, F), y: 1.665, ring: -1.2, H: .545, cone: onCone(.655, .545, .545), axes: [1.85, -.88, -1.82] }
})()
const TAIL10 = [
  [1.655, [[.70, -.49], [.705, -1.22], [.665, -1.49], [.54, -1.72], [.36, -1.86], [.18, -1.92], [0, -1.935]]],
  [1.05, [[.805, -.66], [.825, -1.28], [.785, -1.62], [.64, -1.90], [.43, -2.06], [.21, -2.125], [0, -2.14]]],
  [.72, [[.58, -.66], [.60, -1.3], [.60, -1.7], [.58, -2.0], [.45, -2.165], [.22, -2.235], [0, -2.25]]],
]
/** A place on the nose: u from the ridge (0) to the left corner (1), v from its foot (0) to its top (1). */
const nose = (u, v) => mix(mix([0, .64, 2.205], [.33, .66, 2.12], u), mix([0, 1.275, 1.985], [.285, 1.265, 1.93], u), v), NN = unit(cross(sub(nose(1, 0), nose(0, 0)), sub(nose(0, 1), nose(0, 0))))
function hull10(k) {
  const { T, F, C } = B10; skin(k, T.map((t, i) => both([t, F[i], C[i]]))); const S = crisp(TAIL10).map(([y, P]) => [...P, ...[...P].reverse().slice(1).map(([x, z]) => [-x, z])].map(([x, z]) => [x, y, z])); skin(k, S.reverse(), { soft: true })
  panel(k, [[0, 1.275, 1.985], T[0], [-T[0][0], T[0][1], T[0][2]]], { out: [0, 1, 0], th: .02, inner: null }); k.at(0, B10.y - .012, B10.ring, () => k.lathe([[.67, -.02], [.67, .006], [.65, .014]], { n: 36 })); k.at(0, .62, -1.35, () => brick(k, .9, .26, 1.5, { m: 'frame' }))
  const up3 = (u, v, d) => up(nose(u, v), NN, d), door = [[.1, .04], [.14, .015], [.66, .015], [.71, .04], [.74, .9], [.69, .93], [.14, .93], [.1, .9]]
  k.mirror(() => {
    panel(k, [nose(0, 0), nose(1, 0), nose(1, 1), nose(0, 1)], { out: NN, th: .02, inner: null }); panel(k, door.map(([u, v]) => up3(u, v, .024)), { out: NN, th: .024, inner: null, hi: [0, 1, 2, 3, 4, 5, 6, 7], edge: .014 })
    studsAt(k, [[.87, .12], [.87, .16], [.87, .5], [.87, .54], [.87, .84], [.87, .88], [.62, .84, 1], [.62, .88, 1], [.62, .5, 1], [.62, .54, 1], [.62, .12, 1], [.62, .16, 1]].map(([u, v, d = 0]) => up3(u, v, d * .024)), NN, .012, 5)
    // the apron below the doors, with its row of rivets
    panel(k, [[0, .645, 2.215], [.335, .665, 2.128], [.33, .60, 2.14], [0, .58, 2.228]], { out: NN, th: .016, inner: null }); panel(k, [[0, .585, 2.222], [.33, .605, 2.134], [.30, .50, 2.03], [0, .48, 2.1]], { out: [0, -.5, 1], th: .012, inner: null }); studsAt(k, [0.06, .12, .18, .24, .3].map(x => [x, .625 + x * .06, 2.217 - x * .26]), NN, .011, 5)
  })
  seam(k, up3(.012, .0, .012), up3(.012, 1, .012), [0, .3, 1], .014)
}
function details10(k) {
  const { side } = B10, top = (x, z) => [x, 1.285 + (1.8 - z) * .13, z], nt = unit([0, 1, .13])
  put(k, top(0, 1.7), nt, () => { k.plate(oval(.1, .1, 18), .012, { b: .004 }); k.at(0, .012, 0, () => box(k, .1, .016, .018, { b: .004 })); studsAt(k, [[-.085, .0, .085], [.085, 0, .085]], [0, 1, 0], .01, 5) })
  for (const [z, x] of [[1.25, .43], [.86, .52]]) { seam(k, top(-x, z), top(x, z), nt, .009); studsAt(k, [-.8, -.4, 0, .4, .8].map(q => top(q * x, z + .03)), nt, .011, 5) }
  // windscreen plate: the machine gun in its six-sided plate on the right, the visor of the driver on the left
  const nw = unit([0, .285, .305]), ws = (x, y) => [x, y, .685 - (y - 1.43) * .934]; put(k, ws(-.27, 1.575), nw, () => { k.plate(oval(.16, .155, 6), .014, { b: .004 }); k.at(0, .012, 0, () => dtMount(k, { r: .122, bolts: 6, gun: .32, lean: -.75 })) })
  put(k, ws(.235, 1.58), nw, () => visor(k, .345, .2)); studsAt(k, [[.03, 1.68], [.03, 1.64], [.45, 1.69], [.45, 1.47], [.03, 1.49], [-.5, 1.69], [-.5, 1.47]].map(q => ws(...q)), nw, .012, 5)
  seam(k, [-.60, 1.767, .235], [.60, 1.767, .235], [0, 1, .1], .01); k.at(0, 1.803, -.17, () => studsAt(k, [-.55, -.3, 0, .3, .55].map(x => [x, 0, 0]), [0, 1, 0], .012, 5))
  k.mirror(s => {
    // hatch in the hood, the two strips of the air outlet
    lidOn(k, side, round([[1.79, 1.165], [1.29, 1.20], [1.285, .85], [1.79, .835]], .05), .02); gripOn(k, side, 1.47, .885, .12, .02); boltsOn(k, side, [[1.7, 1.13, .02], [1.66, 1.135, .02], [1.42, 1.15, .02], [1.38, 1.155, .02], [1.7, 1.215], [1.66, 1.22], [1.42, 1.25], [1.38, 1.255]])
    lidOn(k, side, round([[1.205, 1.325], [1.055, 1.345], [1.055, .75], [1.205, .74]], .03), .042); lidOn(k, side, [[1.015, 1.35], [.965, 1.355], [.965, .745], [1.015, .74]], .04)
    boltsOn(k, side, [[.9, 1.34], [.86, 1.345], [.74, 1.36], [.7, 1.365], [.57, 1.42], [.56, 1.5], [.52, 1.6], [.49, 1.56], [.47, 1.66], [.44, 1.62], [1.88, .78], [1.9, 1.0], [.9, .8], [.72, .9]], .012)
    // the door: seams over the whole side, hinges by their bolts, flap with its slit, lock
    for (const z of [.355, -.238]) { const a = side(z, .9), b = side(z, z > 0 ? 1.735 : 1.765); seam(k, a.p, b.p, a.n, .011) } const lo = side(.355, .89), ro = side(-.238, .895); seam(k, lo.p, ro.p, lo.n, .01)
    for (const y of [1.56, 1.06]) { boltsOn(k, side, [[.395, y], [.425, y - .035], [.395, y - .07]], .013); boltsOn(k, side, [[.315, y], [.285, y - .035], [.315, y - .07]], .013) }
    { const a = side(.065, 1.575); put(k, up(a.p, a.n, .0), a.n, () => visor(k, .345, .185)) } { const a = side(-.175, 1.31); put(k, a.p, a.n, () => { k.lathe([[.026, 0], [.026, .008], [.016, .02], [0, .022]], { n: 10 }) }) } boltsOn(k, side, [[-.29, 1.6], [-.29, 1.35], [-.29, 1.1], [-.4, 1.05], [-.47, 1.05]], .012)
    // lamp, tow hook, spare wheel, step, spade
    k.at(.475, 1.105, 1.985, () => { headlamp(k, .122); pipe(k, [[-.03, -.11, -.03], [-.07, -.17, -.06], [-.13, -.17, -.07]], .014, 'main', 6) })
    k.at(.35, .74, 2.05, () => { box(k, .03, .08, .16, { b: .006 }); pipe(k, [[.005, 0, .07], [.02, -.02, .15], [.02, .03, .19], [.02, .07, .16]], .015, 'main', 6) })
    k.at(.46, .58, .9, () => { lx(k, [[.045, 0], [.045, .24], [.03, .3]], { n: 12, m: 'frame' }); lx(k, [[.1, .1], [.1, .14], [.06, .16]], { n: 12 }) }); k.at(.745, .58, .9, () => gaz({ axle: false })(k, .405, .165))
    k.at(.0, 0, .06, () => { put(k, [.545, .66, 0], [1, -.5, 0], () => { k.plate([[-.075, .05], [.075, .05], [.02, -.06], [-.02, -.06]], .014, { b: .003 }); studsAt(k, [[-.05, .014, .03], [.05, .014, .03]], [0, 1, 0], .01, 5) }); beam(k, [.57, .64, 0], [.72, .45, 0], .035, .016); k.at(.765, .445, 0, () => { box(k, .15, .014, .2, { m: 'frame', b: .003 }); for (const z of [-.095, .095]) k.at(0, .012, z, () => brick(k, .15, .02, .008)) }) })
    if (s > 0) { put(k, [.665, .735, -.24], [1, -.42, 0], () => { k.plate([[-.09, .08], [.06, .08], [.11, 0], [.06, -.08], [-.09, -.08]], .012, { m: 'frame', b: .003 }) }); pipe(k, [[.675, .735, -.16], [.655, .735, .45]], .014, 'trim', 6) }
  })
  // bumper: two bowed bands on two arms
  const bow2 = x => [x, 0, 2.365 - .1 * (x / .78) ** 2], xs = [-.78, -.5, -.2, .2, .5, .78]; for (const y of [.515, .605]) { for (let i = 0; i + 1 < xs.length; i++) { const a = bow2(xs[i]), b = bow2(xs[i + 1]); beam(k, [a[0], y, a[2]], [b[0], y, b[2]], .012, .055, { b: 0 }) } for (const s of [1, -1]) k.at(s * .78, y, 2.25, () => k.lathe([[.022, -.0275], [.022, .0275]], { n: 8 })) }
  for (const s of [1, -1]) { beam(k, [s * .33, .56, 2.34], [s * .31, .56, 1.95], .035, .05, { m: 'frame' }); k.at(s * .33, .56, 2.356, () => box(k, .05, .15, .03, { b: .006 })) }
}
/** A flap with a slit in a wall: a pressed plate with round corners, a bar in two clamps over the slit, bolts. */
function visor(k, w, h) { k.plate(A.oblong(w, h, .035, 3), .026, { b: .008 }); k.at(0, .027, -.01, () => { brick(k, .15, .003, .012, { m: 'ink' }); for (const x of [-.085, .085]) k.at(x, .006, 0, () => box(k, .03, .012, .05, { b: .003 })); k.at(0, .012, -.022, () => brick(k, .15, .012, .012)) }); studsAt(k, [-1, 1].flatMap(s => [[s * w * .37, .026, h * .33], [s * w * .27, .026, h * .33], [s * w * .38, .026, -h * .3]]), [0, 1, 0], .011, 5) }
function guards10(k) {
  const L = [[2.24, .79, .56, .83], [2.245, .86, .46, .855], [2.18, .94, .38, .872], [2.04, 1.0, .35, .88], [1.86, 1.02, .37, .88], [1.68, .99, .41, .88], [1.5, .9, .45, .88], [1.34, .78, .52, .88], [1.235, .68, .64, .88], [1.13, .60, .80, .878], [1.07, .558, .845, .872]], W = [0, .25, .5, .72, .86, .95, 1], D = [.05, .016, 0, .006, .026, .055, .095]
  const rows = L.map(([z, y, a, b], i) => { const p = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(n[0] - p[0], n[1] - p[1]), g = [(n[1] - p[1]) / d, -(n[0] - p[0]) / d], f = i < 1 ? .5 : i > 8 ? .25 : 1; return W.map((t, j) => [lerp(a, b, t), y - g[1] * D[j] * f, z - g[0] * D[j] * f]) })
  const R = [[-.42, .74], [-.64, 1.05], [-2.0, 1.05], [-2.16, 1.03], [-2.3, .95], [-2.4, .82], [-2.465, .66]]
  k.mirror(s => {
    shaped(k, rows, { th: .014, soft: true }); bent(k, R, .5, 1.03, .012, { inner: 'frame' }); pipe(k, [[1.03, .735, -.425], [1.03, 1.045, -.643], [1.03, 1.045, -2.0], [1.03, 1.025, -2.16], [1.03, .945, -2.295], [1.03, .815, -2.395], [1.03, .66, -2.46]], .011, 'main', 5)
    k.at(.79, 0, 0, () => A.prism(k, [[-.43, .76], [-.285, .655], [-.275, .605], [-.5, .605], [-.5, .74]], { w: .46, b: .01 })); studsAt(k, [-.8, -1.2, -1.6, -1.95].map(z => [.99, 1.05, z]), [0, 1, 0], .012, 5); beam(k, [.8, .94, -2.318], [1.02, .94, -2.318], .03, .012, { up: [0, .4, -.9], b: 0 })
    for (const z of [-.75, -1.95]) panel(k, [[.6, 1.03, z], [1.0, 1.03, z], [.6, .85, z]], { out: [0, 0, 1], th: .01, inner: 'main' })
    // tow hook on the corner of the tail
    { const n = unit([.72, .3, -.66]), p = [.685, 1.145, -1.84]; put(k, p, n, () => { k.plate([[-.09, .05], [.08, .03], [.08, -.03], [-.09, -.05]], .014, { b: .004 }); studsAt(k, [[-.06, .014, .02], [-.06, .014, -.02], [.0, .014, 0]], [0, 1, 0], .012, 5); pipe(k, [[.06, .012, 0], [.11, .04, 0], [.15, .05, -.01], [.16, .09, .0], [.13, .1, .01]], .014, 'main', 6) }) }
  })
  put(k, [.77, .97, -2.27], [0, .25, -1], () => { k.lathe([[.03, 0], [.045, .03], [.045, .06], [.038, .065]], { n: 14, hi: [1] }); k.lathe([[.038, .06], [0, .066]], { n: 12, m: 'panel' }) })
  panel(k, [[.47, .74, -2.15], [.22, .735, -2.235], [0, .735, -2.25], [-.22, .735, -2.235], [-.47, .74, -2.15], [-.46, .47, -2.05], [.46, .47, -2.05]], { out: [0, 0, -1], th: .014 })
  const nb = unit([0, .34, -1]), bk = (x, y) => [x, y, -1.935 - (1.655 - y) * .339 + x * x * .9 - .012]; seam(k, bk(0, .76), bk(0, 1.63), nb, .009); for (const x of [-.24, .24]) put(k, bk(x, 1.5), unit([x * 1.6, .34, -1]), () => { k.plate(A.oblong(.13, .03, .012), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .1, .003, .013, { m: 'ink' })); studsAt(k, [[-.09, 0, .02], [.09, 0, .02], [-.09, 0, -.02], [.09, 0, -.02]], [0, 1, 0], .01, 5) })
}
function under10(k) {
  chassis(k, 2.0, -2.15, .36, .58, { cross: [1.85, .5, -.5, -1.35] }); for (const z of B10.axes) k.at(0, .405, z, () => axle(k, .62, { live: z < 0 })); for (const s of [1, -1]) k.at(s * .5, .4, -1.35, () => { leafSpring(k, .98, { arch: .02, n: 4, w: .07 }); box(k, .12, .16, .12, { m: 'frame', b: .01 }) }); pipe(k, [[-.56, .44, 1.85], [0, .36, 1.85], [.56, .44, 1.85]], .035, 'frame', 6)
  k.at(0, .42, -.9, () => lz(k, [[.03, -.8], [.03, 1.4]], { m: 'metal', n: 8 })); k.at(-.2, .36, .1, () => lz(k, [[0, -.25], [.07, -.25], [.07, .25], [0, .25]], { m: 'frame', n: 10 }))
}
/** The turret of the BA-10: steep round walls, the gun in its broad cheek, a stepped foot with the cap of the sight on the left, a wide lid that opens forward. */
function turret10(k) {
  const { H, cone } = B10, arcOf = (r, x0) => { const a0 = Math.asin(x0 / r), out = []; for (let i = 0; i <= 11; i++) { const a = lerp(a0, PI, i / 11); out.push([i === 11 ? 0 : Math.sin(a) * r, Math.cos(a) * r]) } return out }
  A.shell(k, [A.slice([[0, .66], [.46, .66], [.50, .6], ...arcOf(.655, .575)], 0), A.slice([[0, .57], [.41, .57], [.435, .52], ...arcOf(.545, .48)], H)], { b: .012 }); coneSkin(k, .655, .545, H, 1.09); const id = k.piece
  k.at(0, .295, .65, () => coneCheek(k, y => .503 - (y + .295) * .12, { foot: .12 }))
  const slit = ({ p, n }) => put(k, p, n, () => { k.plate(A.oblong(.13, .035, .012), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .105, .003, .016, { m: 'ink' })) }), dots = (L, r = .013) => { for (const [a, y] of L) { const q = cone(a, y); studsAt(k, [q.p], q.n, r, 5) } }
  k.mirror(() => {
    const n = unit([.95, .2, .2]), a = [.585, .01, .315], b = [.488, H - .01, .27]; beam(k, a, b, .06, .012, { up: n, b: .003 }); studsAt(k, [.1, .37, .64, .9].map(t => up(mix(a, b, t), n, .006)), n, .013, 5); studsAt(k, [[.508, .12, .53], [.49, .3, .5]], [1, .1, .2], .013, 5)
    const s = PI / 2 + .22; slit(cone(s, .435)); dots([[s - .15, .475], [s + .15, .475], [s - .15, .395], [s + .15, .395]]); const g = cone(s, .255); put(k, g.p, g.n, () => { k.lathe([[.03, 0], [.03, .006], [.022, .01]], { n: 12 }); k.lathe([[.022, .008], [0, .008]], { n: 10, m: 'ink' }) }); dots([[s, .31], [s, .2], [s - .09, .27], [s + .09, .27]])
    dots([[1.2, .24], [1.3, .1], [1.22, .1], [1.45, .27], [1.48, .13], [2.15, .3], [2.2, .12], [2.27, .12]]); const o = cone(2.42, H - .01), c = cone(2.42, .01); beam(k, c.p, o.p, .05, .01, { up: o.n, b: .002 }); dots([[2.34, .48], [2.34, .27], [2.34, .07]], .011)
    const e = [Math.sin(1.75) * .5, H, Math.cos(1.75) * .5]; k.at(...e, () => pipe(k, [[0, -.005, -.05], [0, .035, -.05], [0, .035, .05], [0, -.005, .05]], .008, 'main', 5))
  })
  { const q = cone(PI, .29); put(k, q.p, q.n, () => { k.at(0, -.01, 0, () => k.plate(A.oblong(.3, .34, .05, 3), .035, { b: .009 })); studsAt(k, [-1, 1].flatMap(s => [[s * .12, .025, .13], [s * .12, .025, 0], [s * .12, .025, -.13]]), [0, 1, 0], .012, 5); k.at(0, .025, 0, () => { k.lathe([[.06, 0], [.06, .014], [.045, .022]], { n: 16, hi: [1] }); k.lathe([[.045, .018], [0, .018]], { n: 12, m: 'ink' }) }) }) }
  const lid = []; for (let i = 0; i <= 18; i++) { const a = PI / 2 - .2 + i / 18 * (PI + .4); lid.push([Math.sin(a) * .47, Math.cos(a) * .47 - .03]) }
  k.at(0, H, 0, () => {
    k.plate(lid, .022, { b: .007 }); k.at(0, .022, -.14, () => { k.lathe([[.115, 0], [.115, .01], [.1, .016], [0, .018]], { n: 20, hi: [1] }); k.at(.0, .014, .0, () => box(k, .02, .016, .1, { b: .004 })) }); for (const x of [-.25, .25]) k.at(x, .018, .085, () => { box(k, .05, .03, .1, { b: .006 }); k.at(-.035, .005, .03, () => k.rod(.014, .07, { axis: 'x', m: 'metal', n: 6 })) })
    k.at(.26, 0, .285, () => { k.lathe([[.165, -.02], [.16, .014], [.11, .034], [.11, .05], [.072, .056], [.072, .165], [.066, .17], [.052, .17], [.052, .255], [.046, .26], [0, .26]], { n: 20, hi: [5, 8] }); k.at(0, .215, .051, () => brick(k, .05, .04, .004, { m: 'glass' })); studsAt(k, [0, 1, 2, 3, 4, 5].map(i => [Math.sin(i * 1.05) * .13, .024, Math.cos(i * 1.05) * .13]), [0, 1, 0], .01, 5) })
    k.at(-.26, 0, .28, () => { k.lathe([[.11, 0], [.11, .012], [.09, .028], [.04, .04], [0, .043]], { n: 18, soft: true }) }); seam(k, [-.42, 0, .44], [.42, 0, .44], [0, 1, 0], .008); studsAt(k, [[0, 0, .36], [0, 0, .2], [-.38, 0, .36], [.4, 0, .12]], [0, 1, 0], .011, 5)
  })
  return id
}

/** BA-10 of the first series (BA-10A), as one stood in Lublin in September 1939: a lorry-like car with a long smooth hood and two pressed doors before the radiator, upright sides, a steep round turret at the back, spare wheels behind the front mudguards, flat rear mudguards with the track links standing on them. */
models['su-ba-10'] = { family: 'su-ba', real: true, paint: GREEN, build(rig) {
  const { axes, y, ring: rz } = B10; roll(rig, [[.7025, axes[0], .405, .165]], gaz({ front: true })); roll(rig, axes.slice(1).map(z => [.893, z, .405, .165]), gaz(), { steer: 9 }); roll(rig, axes.slice(1).map(z => [.70, z, .405, .165]), gaz({ far: true }), { steer: 9 })
  rig.add('body', null, k => real(k, () => {
    under10(k); hull10(k); details10(k); guards10(k)
    k.mirror(() => {
      const x = h => .70 + (1.655 - h) * .19, P = (h, e) => { const q = x(h) + .012, L = [[q, h, -.74], [q + .01, h, -1.3]]; for (let i = 1; i < e; i++) { const a = PI / 2 + i / 7 * .95; L.push([Math.sin(a) * (q + .01), h, -1.3 + Math.cos(a) * .8]) } return L }, nor = ([, , z]) => (z > -1.3 ? [1, .19, 0] : unit([1, .22, (z + 1.3) * 1.6]))
      for (const [h, o, e] of [[1.355, .05, 7], [1.205, .145, 3]]) hangTracks(k, P(h, e), nor, { p: .19, off: o }); const d = unit([0, .22, .31]); for (const t of [.3, .8]) put(k, [.9, lerp(.76, 1.04, t) + .02, lerp(-.434, -.633, t)], d, () => k.at(0, -.03, 0, () => overall(k, .19), [0, PI / 2, 0]))
    })
  }))
  const tur = rig.node(null, [0, y * M, rz * M]), g = rig.node(tur, [0, .295 * M, .65 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gun45(k, { end: 1.42 }))), mouth: [[0, 0, 1.42 * M]] }; rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  rig.add('turret', tur, k => real(k, () => { turret10(k) }))
  return { tur }
} }
