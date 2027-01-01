// The American 75 mm pack howitzer: a small gun that comes apart, for mules, gliders and parachutes.
import { ShapeUtils, Vector2 } from 'three'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { begin } from './armour.js'
import { M, beam, bent, box, brick, panel, pipe, put, real, roll } from './rolling.js'
import { US, shell } from './us-dodge-wc.js'

export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }), lz = (k, p, o) => k.lathe(p, { axis: 'z', n: 18, ...o }), tri = (k, a, b, c, n) => (dot(cross(sub(b, a), sub(c, a)), n) < 0 ? k.tri(a, c, b, n) : k.tri(a, b, c, n))
const quad = (k, a, b, c, d, n, hi = 0) => (dot(cross(sub(c, a), sub(d, b)), n) < 0 ? k.quad(d, c, b, a, n, undefined, hi) : k.quad(a, b, c, d, n, undefined, hi))
/** A flat plate with round holes that one can look through. at(a, b, d): the place of the point a, b at the depth d. O: its outline [a, b]. H: the holes [a, b, r, r2]. th: how thick. hi: edges that are worn. shut false: its outer edges are hidden, leave them out. */
export function pierced(k, at, O, H = [], th = .012, { m = 'main', hi = [], n = 14, edge = .007, shut = true } = {}) {
  const N = unit(sub(at(0, 0, 0), at(0, 0, 1))), Q = H.map(([a, b, r, q = r]) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [a + Math.cos(t) * r, b + Math.sin(t) * q] })), A = [...O, ...Q.flat()], T = ShapeUtils.triangulateShape(O.map(p => new Vector2(...p)), Q.map(h => h.map(p => new Vector2(...p)))), way = ShapeUtils.area(O.map(p => new Vector2(...p))) > 0 ? 1 : -1, back = N.map(v => -v)
  k.one(() => {
    begin(k, m); for (const t of T) { const P = t.map(i => A[i]); tri(k, ...P.map(p => at(...p, 0)), N); tri(k, ...P.map(p => at(...p, th)), back) }
    const o = at(0, 0, 0), out = (x, y) => unit(sub(at(x, y, 0), o))
    if (shut) O.forEach((p, i) => { const q = O[(i + 1) % O.length], w = out((q[1] - p[1]) * way, (p[0] - q[0]) * way); quad(k, at(...p, 0), at(...q, 0), at(...q, th), at(...p, th), w); if (hi.includes(i)) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(p[1] - q[1]) / l * way * edge, (q[0] - p[0]) / l * way * edge]; quad(k, at(...p, -.002), at(...q, -.002), at(q[0] + u[0], q[1] + u[1], -.002), at(p[0] + u[0], p[1] + u[1], -.002), N, 1) } })
    Q.forEach((h, j) => h.forEach((p, i) => { const q = h[(i + 1) % n], c = H[j]; quad(k, at(...p, 0), at(...q, 0), at(...q, th), at(...p, th), out(c[0] - (p[0] + q[0]) / 2, c[1] - (p[1] + q[1]) / 2)) }))
  })
}
const side = (s, x) => (z, y, d) => [s * (x - d), y, z], front = z => (x, y, d) => [x, y, z - d]
/** A plate that stands across the gun: an outline [x, y] from z0 to z1. */
const slab = (k, P, z0, z1, o) => k.at(0, 0, z0, () => k.loft([{ y: 0, p: P.map(([x, y]) => [x, -y]) }, { y: z1 - z0, p: P.map(([x, y]) => [x, -y]) }], { m: 'main', ...o }), [PI / 2, 0, 0])
/** A bar around a loop of points [y, z] in the middle: a lifting handle. */
const loop = (k, x, P, r, m = 'main') => pipe(k, P.map(([y, z]) => [x, y, z]), r, m, 6)
const eye = (k, r, t) => lx(k, Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [r + Math.cos(a) * t, Math.sin(a) * t] }), { n: 16, soft: true })

// ================================================================ what stands still. Metres; the axle lies at y = .355, z = 0
const R = .355, PIVOT = [0, .601, -.317]
/** The wheel: a 6.00-16 tyre, a deep rim with a disc far inside it, six long openings near its edge, sixteen small studs and the valve on the inner face of the rim beside it, a flange with six bolts and a thick round hub with a crowned nut. */
export const packWheel = (k, r) => k.at(0, 0, 0, () => {
  const h = .08, x = -.031
  packTyre(k)
  lx(k, [[.2, h * .4], [.206, h * .78], [.213, h * .84], [.222, h * .86], [.224, h * .96], [.216, h * 1.0], [.206, h * .92], [.2, h * .6], [.19, h * .35], [.19, x + .012]], { n: 26, hi: [4] })
  lx(k, [[.19, x - .008], [.19, -h * .4], [.206, -h * .8], [.222, -h * .9], [.222, -h * 1.02], [.206, -h * .98]], { n: 22 })
  // the disc with its openings: each a round hole pulled long along the rim
  k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => pierced(k, (u, v, d) => [x + s * (.006 - d), v, u], sector(.105, .192, PI / 6), [[0, .158, .043, .026]], .006, { n: 10, shut: false }), [i / 6 * PI * 2 + PI / 2, 0, 0]) })
  lx(k, [[.121, x], [.119, x + .012], [.066, x + .014], [.06, x + .02], [.057, .022], [.055, .035], [.048, .037], [.042, .026], [.03, .026]], { n: 22, hi: [5] }); lx(k, [[.03, .026], [.028, .046], [.014, .048], [.012, .06], [0, .062]], { n: 8, m: 'metal' }); k.at(.04, 0, 0, () => k.at(0, -.036, 0, () => k.rod(.004, .072, { axis: 'y', m: 'metal', n: 5 }), [0, 0, 0]), [.5, 0, 0])
  k.one(() => ring(16, a => k.at(.012, 0, 0, () => k.at(0, .19, 0, () => k.lathe([[.0075, 0], [.006, .006], [0, .008]], { n: 6, m: 'metal' }), [PI, 0, 0]), [a, 0, 0]), PI / 2)); k.at(-.002, 0, 0, () => k.at(0, .19, 0, () => k.lathe([[.007, 0], [.0045, .012], [.0045, .03], [0, .032]], { n: 6, m: 'metal' }), [PI, 0, -.5]), [PI / 2 + PI / 16 * 5, 0, 0])
  k.one(() => ring(6, a => k.at(x + .012, Math.cos(a) * .087, Math.sin(a) * .087, () => lx(k, [[.013, 0], [.012, .012], [0, .014]], { n: 6, m: 'metal' })), PI / 6))
  lx(k, [[.03, -.143], [.056, -.143], [.066, -.135], [.066, x - .03], [.075, x - .016], [.121, x - .012], [.121, x]], { n: 20 }); k.one(() => ring(6, a => k.at(x - .012, Math.cos(a) * .09, Math.sin(a) * .09, () => lx(k, [[0, -.02], [.014, -.018], [.015, 0]], { n: 6, m: 'metal' })), PI / 6))
}, [0, 0, 0], r / R)
/** Its tyre: a rib in the middle and broad bars from it over the shoulders with narrow gaps, those of one side set between those of the other, so that it rolls the same both ways. */
function packTyre(k) {
  const r = .341, n = 34, wide = PI / n * 1.44
  k.one(() => {
    lx(k, [[.215, -.062], [.232, -.074], [.262, -.08], [.3, -.08], [.317, -.072], [.331, -.059], [r, -.046], [r, .046], [.331, .059], [.317, .072], [.3, .08], [.262, .08], [.232, .074], [.215, .062]], { m: 'rubber', n: 34, soft: true }); lx(k, [[r, -.016], [R, -.014], [R, .014], [r, .016]], { m: 'rubber', n: 34 }); begin(k, 'rubber')
    for (const s of [1, -1]) ring(n, a => {
      // across: from the rib in the middle over the shoulder; slanting a little
      const P = [[.013, R, 0], [.054, R - .003, .2], [.079, .318, .4]], at = (i, e, d) => { const [x, q, l] = P[i], b = a + (e + l * .35) * wide; return [s * (x - (i === 2 ? d * .3 : 0)), Math.cos(b) * (q - d), Math.sin(b) * (q - d)] }, dir = b => [0, Math.cos(b), Math.sin(b)], up = [dir(a), unit([s * .5, Math.cos(a), Math.sin(a)])]
      for (const i of [0, 1]) { quad(k, at(i, -.5, 0), at(i, .5, 0), at(i + 1, .5, 0), at(i + 1, -.5, 0), up[i]); for (const e of [-.5, .5]) quad(k, at(i, e, 0), at(i + 1, e, 0), at(i + 1, e, .014), at(i, e, .014), [0, -Math.sin(a) * e, Math.cos(a) * e]) }
    }, s > 0 ? 0 : PI / n)
  })
}
const sector = (r0, r1, half) => { const n = 4, a = i => -half + i / n * half * 2; return [...Array.from({ length: n + 1 }, (_, i) => [Math.sin(a(i)) * r1, Math.cos(a(i)) * r1]), ...Array.from({ length: 3 }, (_, i) => [Math.sin(half - i * half) * r0, Math.cos(half - i * half) * r0])] }
/** The axle in its sleeve: at the left the bearing drum, the hand wheel that slides the whole gun along the axle, and the rubber bellows; below it the handle that locks the sleeve. */
export function packAxle(k) {
  k.at(-.42, R, 0, () => k.rod(.022, .84, { axis: 'x', m: 'metal', n: 12 })); k.at(0, R, 0, () => { lx(k, [[.022, -.236], [.034, -.236], [.034, .222], [.022, .222]], { n: 16 }); lx(k, [[.03, .222], [.07, .224], [.072, .23], [.072, .25], [.06, .266], [.04, .268], [.04, .288]], { n: 22, hi: [2] }) })
  k.at(.303, R, 0, () => { lx(k, [[.09, 0], [.098, -.007], [.105, 0], [.098, .007], [.09, 0]], { n: 24 }); lx(k, [[0, -.008], [.034, -.008], [.034, .008], [0, .008]], { n: 12 }); k.one(() => ring(4, a => k.at(0, 0, 0, () => k.at(0, .062, 0, () => brick(k, .008, .07, .018)), [a, 0, 0]))) })
  k.at(0, R, 0, () => lx(k, Array.from({ length: 15 }, (_, i) => [i % 2 ? .05 : .034, .315 + i * .0068]), { n: 14, m: 'rubber' }))
  // hand grip of the lock, the ear it turns on
  k.at(-.03, R, .034, () => { box(k, .035, .022, .02, { b: .004 }) }); beam(k, [.01, R - .02, .01], [.012, R - .082, .012], .02, .018); beam(k, [-.12, R - .03, .012], [-.12, R - .085, .012], .016, .02); k.at(-.125, R - .072, .012, () => k.rod(.007, .14, { axis: 'x', m: 'metal', n: 7 })); k.at(-.1, R - .072, .012, () => k.rod(.012, .085, { axis: 'x', n: 8 }))
}
const F = { top: [[-.345, .634], [-.37, .618], [-.4, .572], [-.435, .517], [-.471, .479], [-.52, .463], [-.6, .466], [-.911, .478], [-1.258, .488]], low: [[-1.258, .32], [-.9, .286], [-.341, .244], [-.147, .261], [-.07, .285]] }
const B = { top: [[-1.3, .458], [-1.872, .365], [-2.475, .272]], low: [[-2.319, .198], [-1.689, .272], [-1.262, .315]] }
/** The front half of the trail: two channels with a high horn each for the rockers, four round holes and a larger one in their walls, a coil spring in each. */
export function frontTrail(k) {
  const X = .2255, W = .092, holes = [[-1.062, .384, .053], [-.902, .378, .053], [-.74, .373, .053], [-.571, .369, .053], [-.293, .369, .064]]
  for (const s of [1, -1]) {
    const O = [...F.low, [.052, .3], [.052, .468], [-.111, .472], [-.174, .479], [-.224, .491], [-.252, .524], [-.268, .58], [-.288, .62], [-.317, .637], ...F.top]
    pierced(k, side(s, X), O, holes, .009, { hi: [6, 7, 8, 9, 10, 14, 15, 16, 17, 18, 19, 20, 21] })
    const q = [s * (X - W), s * X].sort((a, b) => a - b); bent(k, F.top, ...q, .009); bent(k, F.low, ...q, .009)
    // the wall in front with a notch for the toothed arc of the rocker, the bearing of the axle and the clamp below it
    pierced(k, front(.058), [[X - W, .4], [X, .4], [X, .468], [X - .008, .468], [.186, .42], [.172, .42], [X - W + .008, .468], [X - W, .468]].map(([x, y]) => [s * x, y]), [], .012, { hi: [2, 6] }); k.at(s * (X - W / 2), R, .004, () => k.loft([{ y: -W / 2, p: hex(.05, .052) }, { y: W / 2, p: hex(.05, .052) }], { m: 'main' }), [0, 0, PI / 2]); k.at(s * (X - W / 2), R - .055, .0, () => { box(k, W, .03, .09, { b: .01 }); k.at(0, -.017, 0, () => box(k, .034, .012, .07, { m: 'frame', b: .002 })) })
    // the pin the rocker turns on, rivets
    k.at(s * (X - .06), PIVOT[1], PIVOT[2], () => k.at(0, 0, 0, () => lx(k, [[0, -.03], [.024, -.03], [.024, .062], [.028, .062], [.028, .072], [.014, .075], [.012, .07], [0, .07]], { n: 16, hi: [4] }), [0, 0, 0], [s, 1, 1]))
    const n = [s, 0, 0], v = (z, y) => [s * (X + .001), y, z], dots = P => k.one(() => { for (const p of P) put(k, v(...p), n, () => k.lathe([[.0085, 0], [0, .006]], { n: 5 })) })
    dots([[-1.225, .458], [-1.185, .458], [-1.145, .457], [-1.225, .42], [-1.143, .42], [-1.225, .38], [-1.143, .378], [-1.225, .34], [-1.185, .337], [-1.145, .334], [-.355, .565], [-.337, .55], [-.312, .548], [-.29, .562], [-.12, .44], [-.07, .44], [-.12, .3], [-.02, .44], [-.08, .3]])
    // the coil spring that carries the weight of the barrel, the crank of the elevating gear with its knob
    k.at(s * .18, .392, -.47, () => k.at(0, 0, 0, () => { const N = 18, l = .49; lz(k, [[.034, 0], ...Array.from({ length: N * 2 }, (_, i) => [i % 2 ? .034 : .025, .004 + i * l / N / 2]), [.034, l], [.02, l + .03], [0, l + .03]], { n: 9, m: 'metal' }); lz(k, [[0, -.09], [.009, -.09], [.009, 0]], { n: 6, m: 'frame' }) }, [.07, PI, 0]))
    const a = s > 0 ? -.105 : .105; k.at(s * .232, .352, -.429, () => { lx(k, [[0, -.012], [.017, -.012], [.017, .012], [0, .012]], { n: 10 }); beam(k, [s * .006, 0, 0], [s * .006, .012, a], .01, .02); k.at(s * .008, .012, a, () => k.at(0, 0, 0, () => lx(k, [[0, 0], [.013, 0], [.013, .016], [.009, .02], [.009, .042], [.022, .056], [.02, .068], [0, .071]], { n: 12, m: 'metal' }), [0, 0, 0], [s, 1, 1])) })
    // on top: two forked brackets that hold the cradle on the road
    for (const [z, h] of [[-1.1, .048], [-.83, .036]]) k.at(s * .185, .484, z, () => { box(k, .055, .01, .085, { b: .003 }); for (const [d, y] of [[.022, h], [-.022, h * .72]]) k.at(0, y / 2, d, () => box(k, .022, y, .014, { b: .003 })); k.at(0, .012, 0, () => box(k, .022, .02, .045, { b: .003 })) })
  }
  // the shaft of the cranks with its gear box, the slanting shaft to the upper gear box, the shaft with the two pinions that drive the rockers
  k.at(-.235, .352, -.429, () => k.rod(.012, .47, { axis: 'x', m: 'metal', n: 8 })); k.at(-.075, .358, -.429, () => box(k, .055, .075, .075, { b: .012 })); pipe(k, [[-.08, .385, -.4], [-.1, .475, -.15]], .011, 'metal', 6); k.at(-.105, .49, -.17, () => k.at(0, 0, 0, () => { lz(k, [[0, 0], [.024, 0], [.028, .015], [.028, .11], [.033, .112], [.033, .125], [.026, .13], [0, .13]], { n: 16, hi: [4] }); k.one(() => ring(6, a => k.at(Math.cos(a) * .025, Math.sin(a) * .025, .127, () => lz(k, [[.004, 0], [0, .004]], { n: 5, m: 'metal' })))) }, [-.06, 0, 0]))
  beam(k, [-.12, .5, -.06], [-.12, .42, -.05], .05, .055, { up: [0, 0, 1] }); k.at(-.2, .44, -.05, () => k.rod(.02, .4, { axis: 'x', n: 12 }))
  // plates between the two channels: in front with a deep bay and three holes, a floor, one at the back
  pierced(k, front(-.2), [[-.134, .29], [.134, .29], [.134, .565], [.105, .53], [.06, .505], [0, .497], [-.06, .505], [-.105, .53], [-.134, .565]], [[0, .415, .045, .052], [.088, .415, .027], [-.088, .415, .027]], .01, { hi: [3, 4, 5, 6] }); pierced(k, (x, z, d) => [x, .262 + d, z], [[-.134, -.2], [.134, -.2], [.134, -.45], [.07, -.415], [0, -.402], [-.07, -.415], [-.134, -.45]], [], .008); pierced(k, front(-1.2), [[-.134, .325], [.134, .325], [.134, .47], [.09, .455], [-.09, .455], [-.134, .47]], [], .01)
}
const hex = (a, b) => [[-a, -b * .5], [-a * .5, -b], [a * .5, -b], [a, -b * .5], [a, b * .5], [a * .5, b], [-a * .5, b], [-a, b * .5]]
/** The back half of the trail: two channels that grow lower to the end, six round holes in each wall, the hinge on top of the joint, a plate with two holes between them, the spade with its two feet. draw: the bar with the towing eye. */
export function rearTrail(k, { draw = true } = {}) {
  const X = .2175, W = .077
  for (const s of [1, -1]) {
    const O = [...B.low, [-1.262, .43], ...B.top, [-2.48, .244], [-2.42, .2]]
    pierced(k, side(s, X), O, [[-1.468, .361, .046], [-1.61, .343, .042], [-1.754, .322, .0395], [-1.889, .304, .036], [-2.025, .284, .034], [-2.152, .264, .031], [-1.359, .402, .018], [-1.292, .347, .015]], .009, { hi: [3, 4, 5] })
    const q = [s * (X - W), s * X].sort((a, b) => a - b); bent(k, [[-1.262, .43], ...B.top], ...q, .009); bent(k, B.low, ...q, .009)
    k.one(() => { for (const [z, y] of [[-1.325, .425], [-1.392, .42], [-1.325, .385], [-1.392, .378], [-1.33, .345], [-1.392, .345], [-1.33, .432], [-2.45, .24], [-2.405, .252], [-2.4, .222], [-2.36, .258], [-2.35, .23], [-2.345, .212]]) put(k, [s * (X + .001), y, z], [s, 0, 0], () => k.lathe([[.0085, 0], [0, .006]], { n: 5 })) }); put(k, [s * X, .248, -2.281], [s, 0, 0], () => k.lathe([[.022, 0], [.022, .006], [.012, .012], [0, .013]], { n: 10, m: 'metal' }))
    // the hinge: two curved ears, the end of its pin
    for (const x of [.2, .145]) k.at(s * x, 0, 0, () => pierced(k, side(s, .009), [[-1.33, .455], [-1.29, .492], [-1.27, .512], [-1.248, .51], [-1.236, .49], [-1.16, .488], [-1.16, .478], [-1.3, .455]], [], .018)); k.at(s * .135, .49, -1.262, () => k.at(0, 0, 0, () => lx(k, [[0, 0], [.019, 0], [.019, .085], [.013, .088], [.012, .083], [0, .083]], { n: 12, hi: [2] }), [0, 0, 0], [s, 1, 1])); k.at(s * .05, .5, -1.255, () => k.at(0, 0, 0, () => lx(k, [[.01, -.02], [.01, 0], [.02, 0], [.02, .1]], { n: 12 }), [0, 0, 0], [s, 1, 1]))
    // the side of the spade
    pierced(k, side(s, .229), [[-2.319, .198], [-2.326, .143], [-2.4, .07], [-2.47, .012], [-2.504, .0], [-2.45, .12], [-2.416, .199]], [], .008, { hi: [4, 5] })
  }
  k.at(0, .5, -1.255, () => { k.rod(.024, .032, { axis: 'x', n: 12 }); k.at(0, .04, 0, () => eye(k, .02, .006)) }); k.at(-.016, .5, -1.255, () => k.rod(.024, .032, { axis: 'x', n: 12 }))
  // the blade of the spade, with a wide bay between its feet, and the lip bent back above it
  const z = y => lerp(-2.504, -2.416, Math.max(0, y) / .199), foot = [[.229, .016], [.215, 0], [.15, 0], [.122, .02], [.085, .056], [.04, .072], [0, .074]]
  panel(k, [[.229, .199], ...foot, ...foot.slice(0, -1).reverse().map(([x, y]) => [-x, y]), [-.229, .199]].map(([x, y]) => [x, y, z(y)]), { out: [0, 0, -1], th: .01, hi: [1, 2, 11] }); panel(k, [[.229, .199, -2.416], [.229, .272, -2.477], [-.229, .272, -2.477], [-.229, .199, -2.416]], { out: [0, -.6, -.8], th: .009, hi: [1] })
  // between the channels: the hinge plate, the plate with two holes and hollow edges, flat bars, the sections of the cleaning staff at the left
  pierced(k, front(-1.31), [[-.14, .33], [.14, .33], [.14, .445], [.07, .43], [-.07, .43], [-.14, .445]], [], .01); const y = q => .305 + (q + 1.65) * .155, floor = (x, q, d) => [x, y(q) - d, q]
  pierced(k, floor, [[-.14, -1.5], [-.07, -1.545], [.07, -1.545], [.14, -1.5], [.14, -1.8], [.07, -1.755], [-.07, -1.755], [-.14, -1.8]], [[.066, -1.65, .036], [-.066, -1.65, .036]], .008, { hi: [5] }); for (const q of [-1.42, -1.96, -2.07]) { k.at(0, y(q) + .012, q, () => box(k, .28, .008, .032, { b: .002 })); k.at(.09, y(q) + .024, q, () => box(k, .09, .02, .018, { b: .003 })) } for (const x of [.07, .105]) pipe(k, [[x, y(-1.4) + .03, -1.4], [x, y(-2.13) + .03, -2.13]], .011, 'trim', 7)
  k.at(-.14, .255, -2.281, () => k.rod(.021, .28, { axis: 'x', n: 12 })); k.at(0, .235, -2.42, () => box(k, .28, .01, .06, { b: .002 }))
  if (draw) {
    for (const s of [1, -1]) pipe(k, [[s * .118, .27, -2.27], [s * .12, .285, -2.34], [s * .045, .295, -2.5], [s * .038, .29, -2.56]], .013, 'main', 7)
    for (const s of [1, -1]) k.at(s * .03, 0, 0, () => pierced(k, side(s, .005), [[-2.5, .31], [-2.62, .305], [-2.66, .27], [-2.65, .235], [-2.57, .185], [-2.53, .2], [-2.5, .26]], [], .01)); k.at(-.045, .235, -2.605, () => k.rod(.012, .09, { axis: 'x', m: 'metal', n: 6 })); k.at(-.045, .255, -2.53, () => k.rod(.009, .09, { axis: 'x', m: 'metal', n: 6 }))
    // the curved neck and the eye
    pierced(k, side(1, .016), [[-2.56, .285], [-2.62, .285], [-2.68, .25], [-2.72, .19], [-2.735, .15], [-2.735, .118], [-2.69, .118], [-2.685, .15], [-2.66, .19], [-2.61, .215], [-2.56, .22]], [], .032, { hi: [1, 2, 3] }); k.at(0, .13, -2.7, () => { lz(k, [[0, -.05], [.019, -.05], [.019, .03], [.012, .034], [0, .034]], { n: 10, m: 'metal' }) }); k.at(0, .13, -2.803, () => k.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [.057 + Math.cos(a) * .015, Math.sin(a) * .015] }), { m: 'metal', n: 20, soft: true }))
  }
}

// ================================================================ what goes up and down. Its middle is the pin of the rockers, Z runs along the barrel, the bore lies at y = .113
const BORE = .113
/** The rocker at one side: a plate with three round holes, a toothed arc in front, an arm for the spring, the hook that holds the cradle. */
function rocker(k, s) {
  const r = .352, arc = Array.from({ length: 13 }, (_, i) => { const a = -.36 - i / 12 * 1.13; return [Math.cos(a) * r, Math.sin(a) * r] }), bay = Array.from({ length: 9 }, (_, i) => { const a = -1.9 + i / 8 * 3.5; return [.0 + Math.cos(a) * .072, -.222 + Math.sin(a) * .072] })
  const O = [[-.024, .012], [-.008, .027], [.015, .03], [.045, .048], [.085, .046], [.098, .032], [.066, .028], [.054, .014], [.066, .002], [.33, -.016], [.368, -.05], [.386, -.09], [.384, -.118], [.362, -.132], ...arc.slice(0), ...bay, [-.045, -.17], [-.066, -.155], [-.056, -.125]]
  pierced(k, side(s, .192), O, [[.207, -.088, .046], [.052, -.094, .046], [.14, -.212, .024]], .018, { hi: [8, 9, ...arc.map((_, i) => 14 + i).slice(0, 12)] })
  k.one(() => { for (let i = 0; i < 20; i++) { const a = -.4 - i / 19 * 1.04; k.at(s * .166, Math.sin(a) * .336, Math.cos(a) * .336, () => brick(k, .018, .009, .026), [-a, 0, 0]) } })
  // the ledge along its upper edge, the shaft end, the hook with its lever, the pin of the cradle that it holds
  beam(k, [s * .186, .001, .07], [s * .186, -.014, .33], .03, .01); k.at(s * .195, -.104, .363, () => k.at(0, 0, 0, () => lx(k, [[0, -.05], [.021, -.05], [.021, .034], [.016, .038], [.012, .036], [.01, .03], [0, .03]], { n: 14, hi: [2] }), [0, 0, 0], [s, 1, 1]))
  pierced(k, side(s, .208), [[.388, -.125], [.392, -.08], [.368, -.035], [.353, -.004], [.356, .022], [.332, .026], [.318, -.004], [.328, -.045], [.342, -.085], [.342, -.125]], [], .012, { hi: [1, 2] }); k.at(s * .205, .03, .345, () => box(k, .03, .012, .034, { b: .003 }), [-.3, 0, 0]); k.at(s * .15, -.008, .363, () => k.at(0, 0, 0, () => lx(k, [[.016, 0], [.016, .05], [.011, .054], [0, .054]], { n: 12, m: 'metal' }), [0, 0, 0], [s, 1, 1])); pierced(k, side(s, .163), [[.372, .015], [.372, -.14], [.36, -.155], [.345, -.14], [.345, .015]], [], .01)
}
// across it the cradle is not even: at the left it hangs lower, around the thick cylinder
const CUT = [[.108, .008], [.11, -.02], [.1, -.055], [.08, -.077], [.05, -.087], [0, -.084], [-.04, -.073], [-.072, -.051], [-.096, -.014], [-.108, .008]]
/** The cradle: a long trough with five ribs around it and a rail along each side, and in front of it the heads of the two cylinders. */
export function packCradle(k) {
  slab(k, CUT, .15, 1.235); for (const z of [1.172, .98, .774, .575]) slab(k, CUT.map(([x, y]) => [x * 1.055, y > 0 ? y : y * 1.12 - .002]), z - .007, z + .007)
  for (const s of [1, -1]) {
    k.at(s * .107, .024, .695, () => box(k, .022, .034, 1.09, { b: .004 })); beam(k, [s * .109, .008, .15], [s * .109, .008, 1.24], .024, .006, { b: 0 }); k.one(() => { for (const z of [1.036, .675, .312]) put(k, [s * .118, .027, z], [s, 0, 0], () => { k.lathe([[.008, 0], [.008, .006], [0, .008]], { n: 6, m: 'metal' }) }) })
    put(k, [s * .11, -.02, 1.121], [s, -.55, 0], () => k.lathe([[.019, -.004], [.0185, .005], [0, .005]], { n: 14, m: 'ink' })); put(k, [s * .107, -.02, .27], [s, -.55, 0], () => k.lathe([[.018, -.004], [.0175, .005], [0, .005]], { n: 12, m: 'ink' }))
    // the feet that stand on the trail on the road, the wing that carries the front pin
    beam(k, [s * .062, -.07, .715], [s * .088, -.118, .715], .034, .03, { up: [0, 0, 1] }); k.at(s * .09, -.122, .72, () => box(k, .034, .022, .046, { b: .004 }))
    pierced(k, side(s, .098), [[.15, .008], [.15, -.03], [.36, -.05], [.36, .008]], [], .006)
  }
  slab(k, [[.172, .008], [.172, -.014], [.13, -.035], [.075, -.092], [.05, -.1], [0, -.097], [-.05, -.085], [-.13, -.035], [-.172, -.014], [-.172, .008]], .352, .366)
  // the front: a dark opening in front of the thick cylinder, the nut of the piston rod in its block
  k.at(.047, -.037, 1.235, () => { lz(k, [[.04, -.004], [.04, .006], [.029, .008], [.028, .0]], { n: 20, hi: [1] }); lz(k, [[.028, .003], [0, .003]], { n: 16, m: 'ink' }) }); k.at(-.03, -.014, 1.245, () => box(k, .062, .062, .03, { b: .006 })); k.at(-.03, -.022, 1.258, () => lz(k, [[.021, 0], [.021, .016], [.017, .02], [0, .022]], { n: 6, m: 'metal' })); k.at(-.072, -.008, 1.24, () => box(k, .022, .05, .02, { b: .004 })); k.at(.012, .0, 1.24, () => box(k, .03, .03, .02, { b: .004 })); k.at(-.01, .034, 1.262, () => box(k, .1, .012, .07, { b: .003 }))
}
/** What jumps back: the barrel, the sleigh below it that slides on the rails, the domed sleigh above it with its two lifting handles, the breech ring with its wedge and lever. Returns the muzzle. */
export function packHowitzer(k) {
  // the barrel: the muzzle is bored out wide
  k.at(0, BORE, 0, () => { lz(k, [[.07, .1], [.078, .12], [.078, .33], [.064, .42], [.058, .7], [.056, 1.19], [.0575, 1.2], [.0565, 1.396], [.054, 1.402], [.049, 1.402]], { n: 26, hi: [7] }); lz(k, [[.049, 1.402], [.049, 1.3], [.038, 1.295]], { n: 20, m: 'frame' }); lz(k, [[.038, 1.296], [0, 1.296]], { n: 14, m: 'ink' }) })
  // the lower sleigh: a foot on each rail, a slope inwards, an upright wall with a low middle, a raised front with a round hole
  for (const s of [1, -1]) {
    const x = (a, y, z) => [s * a, y, z], row = z => [x(.114, .043, z), x(.112, .052, z), x(.094, .056, z), x(.074, .08, z), x(.078, .1, z)]
    shell(k, [1.268, 1.05, .7, .35, .06].map(row), { soft: true, hi: [0], th: .008 })
    pierced(k, side(s, .086), [[.02, .085], [1.255, .085], [1.262, .062], [1.27, .062], [1.268, .09], [1.2, .168], [1.075, .168], [1.07, .15], [1.02, .148], [1.0, .131], [.6, .142], [.3, .152], [.12, .154], [.12, .17], [.02, .17]], [[1.09, .115, .019], [.325, .098, .017]], .012, { hi: [4, 5, 11, 13] })
    // the flare in front, ribs, clamps and hooks, three bolts, the plate with the maker's name
    pierced(k, side(s, .116), [[1.225, .043], [1.275, .043], [1.28, .055], [1.245, .062]], [], .03); for (const [z, y, w, h, l] of [[.995, .136, .018, .036, .045], [1.155, .15, .02, .07, .018], [1.155, .11, .026, .016, .03], [.6, .138, .016, .034, .036], [.575, .105, .012, .07, .012], [.27, .15, .02, .06, .02], [.25, .125, .024, .016, .05], [.085, .125, .02, .085, .11], [.18, .1, .014, .085, .012]]) k.at(s * (.086 + w / 2 - .004), y, z, () => box(k, w, h, l, { b: .003 }))
    k.one(() => { for (const z of [1.185, 1.145, 1.1]) put(k, [s * .106, .062, z], [s * .6, .8, 0], () => k.lathe([[.011, 0], [.011, .008], [.007, .009], [.006, .004], [0, .004]], { n: 9, m: 'metal' })) })
  }
  // it is dark behind its holes and in the long gap below the upper sleigh
  for (const s of [1, -1]) { pierced(k, side(s, .07), [[1.0, .125], [1.0, .166], [.34, .166], [.34, .145]], [], .002, { m: 'ink' }); for (const [z, y] of [[1.09, .115], [.325, .098]]) k.at(s * .0795, y, z, () => k.at(0, 0, 0, () => lx(k, [[.0205, 0], [0, 0]], { n: 12, m: 'ink' }), [0, 0, 0], [s, 1, 1])) }
  k.at(-.112, .062, .955, () => { box(k, .022, .014, .07, { b: .003 }); k.at(-.012, 0, 0, () => box(k, .004, .006, .05, { m: 'ink', b: 0 })) })
  k.at(.0865, .118, .47, () => box(k, .003, .03, .085, { m: 'metal', b: 0 }))
  // the upper sleigh: flat in front, rising to a high back, falling steeply to the breech
  const A = [[1.27, .186, .078, .166, .72], [1.12, .19, .084, .166, .72], [1.03, .214, .083, .164, .76], [.93, .245, .083, .163, .84], [.8, .276, .085, .163, .92], [.66, .295, .087, .163, 1], [.52, .306, .089, .164, 1], [.38, .312, .09, .166, 1], [.275, .311, .091, .168, 1]]
  const N = 12, dome = ([z, c, w, f, e]) => Array.from({ length: N + 1 }, (_, i) => { const a = i / N * PI, q = Math.cos(a), h = Math.sin(a); return [w * Math.sign(q) * Math.abs(q) ** e, f + (c - f) * h ** Math.min(1, e + .08), z] }), rim = dome([0, .306, .09, .17, 1]).map(([x, y]) => [x, y, .165 + (y - .17) * .66])
  shell(k, [...A.map(dome), rim], { soft: true, th: .008, inner: 'frame' })
  // its back end is cut off slanting and open: a dark hollow, below it a sloping floor; over it the strap that is the rear handle
  panel(k, dome([.268, .305, .086, .168, 1]), { out: [0, 0, -1], th: .004, m: 'ink' }); panel(k, [[.07, .252, .24], [.086, .196, .158], [-.086, .196, .158], [-.07, .252, .24]], { out: [0, .6, -.8], th: .006 }); panel(k, [[.09, .197, .16], [.09, .184, .06], [-.09, .184, .06], [-.09, .197, .16]], { out: [0, 1, 0], th: .012 })
  bent(k, [[.31, .3], [.296, .311], [.19, .31], [.166, .3], [.146, .258], [.122, .19]], -.012, .012, .011)
  for (const s of [1, -1]) {
    shell(k, [...A.slice(1), [.06, 0, .091, .171]].map(([z, , w, f]) => [[s * (w - .006), f + .009, z], [s * (w + .012), f + .004, z], [s * (w + .018), f - .002, z], [s * (w + .018), f - .01, z]]), { soft: true, th: .006 })
    // the round holes in its flanks, a rib, the hooks that hold it on the lower sleigh
    put(k, [s * .0632, .2712, .357], [s * .843, .537, 0], () => { k.lathe([[.023, -.006], [.0225, .0025], [.019, .0035]], { n: 16 }); k.lathe([[.0192, .0032], [0, .0032]], { n: 14, m: 'ink' }) })
    pierced(k, side(s, .099), [[.07, .172], [.125, .172], [.125, .208], [.115, .208]], [], .01); k.at(s * .092, .172, 1.165, () => box(k, .022, .046, .034, { b: .004 })); k.at(s * .1, .158, .19, () => box(k, .018, .07, .045, { b: .004 })); k.at(s * .096, .196, .2, () => box(k, .014, .03, .02, { b: .003 }))
  }
  k.at(0, .186, 1.19, () => box(k, .12, .016, .15, { b: .005 })); loop(k, 0, [[.186, 1.105], [.232, 1.107], [.25, 1.125], [.251, 1.16], [.248, 1.195], [.232, 1.214], [.186, 1.217]], .0085); k.at(0, .318, .328, () => { box(k, .055, .016, .055, { b: .004 }); k.at(0, .012, 0, () => k.lathe([[.012, 0], [.012, .012], [0, .014]], { n: 6, m: 'metal' })) })
  k.at(.062, BORE + .07, 1.3, () => { k.lathe([[.012, -.03], [.01, -.012], [0, -.012]], { n: 8, m: 'metal' }); k.at(0, .008, 0, () => eye(k, .018, .0055), [0, .5, 0]) }, [0, 0, -.7])
  // the breech ring; on it the eye, the knob of the pivot, the lever with its upright handle; the wedge comes out at the right
  // two thick jaws that stand out to the back, between them at the left the open end of the slot, at the right the end of the wedge
  const jaw = (y0, y1, z, up) => { const P = (d, e = 0) => [[-.093 + d, .125], [-.093 + d, z + .026 + e], [-.066, z + e], [.066, z + e], [.093 - d, z + .026 + e], [.093 - d, .125]]; k.loft(up ? [{ y: y0, p: P(0) }, { y: y1 - .012, p: P(0) }, { y: y1, p: P(.012, .012) }] : [{ y: y0, p: P(.008, .008) }, { y: y0 + .008, p: P(0) }, { y: y1, p: P(0) }], { m: 'main' }) }
  jaw(.162, .205, -.075, true); jaw(.021, .064, -.058); k.at(0, .113, .085, () => box(k, .184, .1, .08, { b: 0 })); k.at(-.012, .113, .022, () => box(k, .13, .1, .055, { m: 'metal', b: 0 }))
  pierced(k, front(-.05), [[-.093, .05], [.093, .05], [.093, .072], [.072, .078], ...Array.from({ length: 9 }, (_, i) => { const a = -.3 - i / 8 * (PI - .6); return [Math.cos(a) * .06, .112 + Math.sin(a) * .058] }), [-.072, .1], [-.093, .1]], [], .02)
  k.at(.014, .212, .066, () => { k.lathe([[.013, -.01], [.011, .01], [0, .01]], { n: 8, m: 'metal' }); k.at(0, .028, 0, () => eye(k, .0185, .0055)) }); k.at(-.045, .204, -.03, () => k.lathe([[.012, 0], [.009, .006], [.009, .016], [.017, .022], [.016, .03], [0, .032]], { n: 12, m: 'metal' })); k.at(.05, .206, .0, () => box(k, .05, .005, .03, { m: 'metal', b: 0 }))
  k.at(-.089, .113, -.0, () => box(k, .012, .1, .1, { b: 0 })); k.at(-.0965, .112, .0, () => box(k, .006, .102, .088, { b: .002 }))
  pierced(k, side(-1, .1), [[-.034, .152], [.012, .155], [.018, .14], [-.002, .1], [-.002, .078], [-.014, .07], [-.026, .076]], [], .001, { m: 'ink' }); beam(k, [-.1005, .148, -.026], [-.1005, .078, -.012], .003, .007, { m: 'metal', b: 0 }); k.at(-.0955, .085, .095, () => box(k, .003, .014, .022, { m: 'ink', b: 0 }))
  beam(k, [-.045, .212, -.02], [-.158, .212, .055], .024, .014, { m: 'metal' }); k.at(-.165, .2, .062, () => k.lathe([[0, -.012], [.012, -.012], [.012, .026], [.024, .028], [.024, .034], [.013, .036], [.0135, .13], [.01, .134], [0, .134]], { n: 12, m: 'metal', hi: [3] }))
  return [0, BORE, 1.402]
}
/** The sight at the left on its bracket: a post in a clamp, a round mount with its knobs, the panoramic telescope with its turning head and the eyepiece to the back. up: how far the gun looks up, so that the telescope stands upright. */
export function packSight(k, up) {
  k.at(.15, 0, .15, () => {
    beam(k, [-.035, .03, 0], [0, .06, 0], .03, .04); k.lathe([[0, .045], [.022, .045], [.024, .055], [.024, .088], [.018, .092], [0, .092]], { n: 14, hi: [3] }); k.lathe([[0, .03], [.0125, .03], [.0125, .29], [.01, .294], [0, .294]], { n: 10 }); k.at(.02, .07, -.03, () => lx(k, [[0, 0], [.013, 0], [.013, .035], [0, .038]], { n: 10, m: 'metal' })); k.at(-.02, -.012, -.035, () => lx(k, [[0, 0], [.02, 0], [.02, .055], [.015, .06], [0, .06]], { n: 12 })); beam(k, [0, .02, -.03], [0, .055, -.005], .03, .03)
    k.at(.012, .215, -.01, () => k.at(0, 0, 0, () => {
      lx(k, [[0, -.01], [.047, -.006], [.05, .0], [.05, .012], [.044, .018], [0, .018]], { n: 20, hi: [2] }); box(k, .035, .1, .03, { b: .006 }); k.at(.018, -.03, -.05, () => lz(k, [[0, -.03], [.017, -.03], [.019, -.02], [.019, .01], [.012, .014], [.012, .05], [0, .05]], { n: 12, m: 'frame' })); k.at(.02, .0, .0, () => k.rod(.01, .055, { axis: 'z', m: 'metal', n: 8 })); k.at(.02, .04, .035, () => lx(k, [[0, -.01], [.013, -.01], [.013, .02], [0, .022]], { n: 10, m: 'frame' })); k.at(.024, -.03, .01, () => lx(k, [[0, 0], [.016, 0], [.018, .02], [0, .022]], { n: 10, m: 'metal' }))
      // the telescope: its foot, the wheel for the bearing, the scale, the head, the bent eyepiece
      k.at(.022, .055, -.015, () => { k.lathe([[0, -.03], [.014, -.03], [.016, .0], [.021, .004], [.021, .034], [.015, .04], [.015, .058], [.019, .06], [.019, .074], [0, .076]], { n: 14, m: 'frame', hi: [3] }); k.at(.0, .018, .0, () => lx(k, [[0, .018], [.013, .018], [.014, .034], [0, .036]], { n: 10, m: 'metal' })); k.at(0, .096, 0, () => { box(k, .034, .044, .036, { m: 'frame', b: .007 }); k.at(0, .0, .018, () => lz(k, [[.014, 0], [.014, .006], [.011, .006], [.0, .004]], { n: 12, m: 'glass' })); k.at(0, .022, 0, () => k.lathe([[.013, 0], [.013, .014], [0, .016]], { n: 10, m: 'metal' })) }); k.at(0, -.012, -.01, () => lz(k, [[0, -.09], [.013, -.09], [.02, -.085], [.017, -.066], [.0105, -.06], [.0105, 0]], { n: 12, m: 'rubber' }), [.4, 0, 0]) })
    }, [up, 0, 0]))
  })
}

// 75 mm pack howitzer M1A1 on carriage M8, with the bar for towing, as the one at the First Division Museum in Cantigny: a tiny low gun without a shield. A short barrel with a wide mouth lies between two long steel sleighs, the upper one with a humped back; below it a ribbed trough; a narrow trail of two channels full of round holes, made of two halves; two small tyres on deep rims.
models['us-gun-75mm-pack-m1a1'] = {
  family: 'us-gun-75mm-pack', real: true, paint: US,
  build(rig) {
    const UP = .49
    roll(rig, [[.555, 0, R, .16]], packWheel, { steer: 99 })
    rig.add('body', null, k => real(k, () => { packAxle(k); frontTrail(k); rearTrail(k) }))
    const tur = rig.node(null, [0, 0, 0]), e = rig.node(tur, PIVOT.map(x => x * M), [-UP, 0, 0])
    rig.add('turret', e, k => real(k, () => { for (const s of [1, -1]) rocker(k, s); k.at(-.2, -.104, .363, () => k.rod(.013, .4, { axis: 'x', m: 'metal', n: 10 })); packCradle(k); packSight(k, UP) }))
    let at; const g = rig.add('main', e, k => real(k, () => k.moving('recoil', [0, 0, 0], () => { at = packHowitzer(k) }))); rig.main = { ...g, mouth: [at.map(x => x * M)] }
    // it swings three degrees to each side, no more
    rig.tick.push(o => { tur.rotation.y = Math.max(-.05, Math.min(.05, o.aim ?? 0)) })
    return {}
  },
}

