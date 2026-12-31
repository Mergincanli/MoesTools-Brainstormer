// The late eight-wheeled armoured cars of the German army: Sd.Kfz. 234. One hull and one long fender on each side for all; what stands on the roof tells them apart.
import { rect } from '../../shape.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { kwk38, onPlate, plateTurret, slats, visor, wireMesh } from './de-leichter-spaehwagen.js'
import { mark } from './marks.js'
import { aerial, arc, coat, jerrycan, patches, periscope, roundHatch, shell, slice, tool } from './armour.js'
import { M, beam, box, brick, gunTube, headlamp, kit, leafSpring, mg42, painted, panel, pipe, plain, put, real, roll, seam, seat, stencil, tire, widthRod } from './rolling.js'

export const models = {}
const PI = Math.PI
/** Dark yellow with olive green and red-brown patches. */
const YELLOW = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const R = ([x, y, z]) => [-x, y, z], add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ the car
/** The corners of the left half of the hull, [x, y, z] in metres, measured from side views; z = 0 lies in the middle of the wheels. */
export const H234 = { nose: [.74, 1.114, 2.99], glacis: [.56, 1.38, 2.62], drive: [.575, 1.574, 1.96], roofF: [.4, 1.82, 1.815], roofM: [.78, 1.82, .705], fold: [1.03, 1.595, .705], roofR: [.55, 1.82, -.343], slope: [.7, 1.623, -.458], foldR: [.949, 1.415, -.458], sideR: [.82, 1.38, -.458], deck: [.55, 1.553, -2.637], tail: [.78, 1.04, -2.883], noseLow: [.42, .65, 2.74], chin: [.4, .53, 2.53], tailLow: [.5, .67, -2.78] }
/** Where the turrets turn: over the front half. */
const TURN = { z: .55, r: .62 }
/** The hull of the Sd.Kfz. 234: a long flat glacis, sides that lean in above one fold, a low engine deck behind. It is open under the turret. Returns its plates: glacis, hood, driver, back, deck, tail, side and rear (each left and right). */
export function hull234(k, h = H234) {
  const ids = { side: [], rear: [] }, inner = 'frame', flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], { inner, ...o })
  k.mirror(() => {
    // above the fold: one plate from the nose to the seam, one behind it, one beside the engine
    const f = panel(k, [h.roofF, h.drive, h.glacis, h.nose, h.fold, h.roofM], { inner, hi: [5] }), s = panel(k, [h.roofM, h.fold, h.foldR, h.slope, h.roofR], { inner, hi: [4] }), e = panel(k, [h.slope, h.sideR, h.tail, h.deck], { inner, hi: [3] }); ids.side.push(f); ids.rear.push(s); (ids.engine ??= []).push(e)
    panel(k, [h.slope, h.foldR, h.sideR], { out: [0, 0, -1] })
    // below it: the sides draw in to the tub between the wheels
    const A = [.86, 1.114, 1.4], B = [.86, 1.114, -1.4], a = [.5, .65, 1.4], b = [.5, .65, -1.4]
    panel(k, [h.nose, A, a, h.noseLow], { inner, out: [1, -.5, .3] }); panel(k, [A, B, b, a], { inner, out: [1, -.6, 0] }); panel(k, [B, h.tail, h.tailLow, b], { inner, out: [1, -.6, -.2] })
    panel(k, [h.noseLow, a, b, h.tailLow, [.4, .5, -2.55], [.48, .4, -2.2], [.48, .4, 2.2], h.chin], { inner, out: [1, 0, 0] })
    const { z, r } = TURN, bay = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * PI; return [Math.sin(t) * r, h.roofM[1], z - Math.cos(t) * r] })
    panel(k, [[0, 1.82, h.roofF[2]], h.roofF, h.roofM, h.roofR, [0, 1.82, h.roofR[2]], ...bay], { inner, out: [0, 1, 0], hi: [1, 2] })
  })
  ids.driver = flat(h.roofF, h.drive, { out: [0, .3, 1], hi: [3] }); ids.hood = flat(h.drive, h.glacis, { out: [0, 1, .3], hi: [1] }); ids.glacis = flat(h.glacis, h.nose, { out: [0, 1, 1], hi: [1] }); flat(h.nose, h.noseLow, { out: [0, -.4, 1] }); flat(h.noseLow, h.chin, { out: [0, -.6, 1] })
  flat(h.chin, [.48, .4, 2.2], { out: [0, -1, .3], m: 'frame' }); flat([.48, .4, 2.2], [.48, .4, -2.2], { out: [0, -1, 0], m: 'frame' }); flat([.48, .4, -2.2], [.4, .5, -2.55], { out: [0, -1, -.3], m: 'frame' }); flat([.4, .5, -2.55], h.tailLow, { out: [0, -.5, -1], m: 'frame' })
  ids.back = flat(h.roofR, h.slope, { out: [0, .3, -1], hi: [3] }); ids.deck = flat(h.slope, h.deck, { out: [0, 1, 0], hi: [1] }); ids.tail = flat(h.deck, h.tail, { out: [0, .4, -1], hi: [3] }); flat(h.tail, h.tailLow, { out: [0, -.5, -1] })
  return ids
}
/** The upper edge of the fender [z, y] from front to back, how far in it meets the hull, and its lower edge with the arches over the wheels. */
const TOP = [[2.57, .94], [2.27, 1.2], [1.75, 1.34], [.76, 1.525], [-.46, 1.385], [-2.27, 1.2], [-2.64, .9]], INNER = [.68, .8, .885, 1.0, .9, .75, .74]
const LOW = [[2.51, .87], [2.263, 1.114], [1.76, 1.114], [1.46, .843], [1.235, .843], [.956, 1.114], [-.951, 1.114], [-1.239, .843], [-1.465, .843], [-1.732, 1.114], [-2.267, 1.114], [-2.54, .85]]
const OUT = 1.18
/** The height of the fender at the length z, on its flat upper side. */
export const fenderTop = z => { const i = Math.max(0, TOP.findIndex((p, j) => j + 1 < TOP.length && z <= p[0] && z >= TOP[j + 1][0])), [a, b] = [TOP[i], TOP[i + 1]], t = (a[0] - z) / (a[0] - b[0]); return { y: lerp(a[1], b[1], t), n: unit([0, a[0] - b[0], a[1] < b[1] ? b[1] - a[1] : b[1] - a[1]]), in: lerp(INNER[i], INNER[i + 1], t) } }
/** The long fenders in one piece from the first to the last wheel, with lockers in them: two that hang down between the wheels, one square and one long lid above the gap. */
export function fenders234(k) {
  k.mirror(() => {
    const c = .045, face = [...TOP.map(([z, y]) => [OUT, y - c, z]), ...[...LOW].reverse().map(([z, y]) => [OUT, y, z])]
    k.one(() => {
      panel(k, face, { out: [1, 0, 0], th: .016, inner: 'frame' })
      for (let i = 0; i + 1 < TOP.length; i++) {
        const [a, b] = [TOP[i], TOP[i + 1]], up = [0, 1, i === 0 ? .8 : i === 5 ? -.8 : 0], q = (x, [z, y], d = 0) => [x, y + d, z]
        panel(k, [q(OUT, a, -c), q(OUT, b, -c), q(OUT - c, b), q(OUT - c, a)], { out: [1, 1, 0], th: .012, hi: [2] }); panel(k, [q(OUT - c, a), q(OUT - c, b), q(INNER[i + 1], b, .015), q(INNER[i], a, .015)], { out: up, th: .012, inner: 'frame' })
      }
      // the underside, so that the lockers are closed boxes
      const inn = y => lerp(.5, .84, Math.min(1, Math.max(0, (y - .65) / .464)))
      for (let i = 0; i + 1 < LOW.length; i++) { const [a, b] = [LOW[i], LOW[i + 1]]; panel(k, [[OUT, a[1], a[0]], [OUT, b[1], b[0]], [inn(b[1]), b[1], b[0]], [inn(a[1]), a[1], a[0]]], { out: [0, -1, (a[1] - b[1]) * (a[0] > b[0] ? -1 : 1) * 2], th: .012, m: i === 2 || i === 3 || i === 4 || i === 6 || i === 7 || i === 8 ? 'main' : 'frame' }) }
    })
    const X = OUT + .001, door = P => P.forEach((a, i) => { const b = P[(i + 1) % P.length]; seam(k, [X, a[1], a[0]], [X, b[1], b[0]], [1, 0, 0], .011) }), latch = (z, y, t = 0) => k.at(X, y, z, () => { k.at(0, 0, 0, () => brick(k, .006, .105, .115, { m: 'ink' })); k.at(.004, .02, 0, () => brick(k, .008, .045, .1, {})); k.at(.006, -.022, 0, () => box(k, .014, .05, .03, { m: 'metal', b: .003 })) }, [t, 0, 0]), hinge = (z, y, l) => k.at(X, y, z, () => box(k, .014, .03, l, { b: .003 }))
    door([[1.69, 1.27], [.96, 1.405], [.96, 1.15], [1.24, .875], [1.455, .875], [1.69, 1.09]]); latch(1.06, 1.32, .18); hinge(1.35, .885, .2)
    door([[.9, 1.415], [.47, 1.415], [.47, 1.17], [.9, 1.17]]); latch(.68, 1.325); hinge(.685, 1.175, .38); door([[.42, 1.415], [-.38, 1.325], [-.38, 1.17], [.42, 1.17]]); latch(.3, 1.325, -.1); hinge(.02, 1.175, .7)
    door([[-.99, 1.245], [-1.71, 1.165], [-1.71, 1.09], [-1.46, .875], [-1.245, .875], [-.99, 1.12]]); latch(-1.15, 1.145, -.1); hinge(-1.35, .885, .2)
    seam(k, [X, 1.35, -.42], [X, 1.12, -.42], [1, 0, 0], .009); k.one(() => { for (let i = 0; i < 4; i++) k.at(X, 1.14 + i * .06, -.455, () => lx(k, [[.011, 0], [0, .009]], { n: 5 })) })
  })
}
/** The wheel of the heavy cars: a disc with three oval holes at its rim, ten nuts around it and a flat hub with a ring of small bolts. */
export function heavyWheel(k, r, w) {
  const h = w / 2, q = r * .575; tire(k, r, w, { tread: 'bar', rim: .565, n: 13 })
  lx(k, [[q * 1.0, h * .55], [q * 1.04, h * .8], [q * .98, h * .86], [q * .88, h * .42], [q * .82, h * .42], [q * .78, h * .56], [q * .5, h * .6], [q * .45, h * .88], [q * .17, h * .9], [q * .14, h * 1.08], [0, h * 1.1]], { m: 'main', n: 20, hi: [1, 6] })
  k.one(() => ring(3, a => k.at(h * .575, 0, 0, () => k.at(0, q * .735, 0, () => lx(k, [[1, .003], [0, .003]], { n: 10, m: 'ink' }), [0, 0, 0], [1, q * .07, q * .2]), [a, 0, 0]), .6))
  k.one(() => { ring(10, a => k.at(h * .59, Math.cos(a) * q * .6, Math.sin(a) * q * .6, () => lx(k, [[.018, 0], [0, .022]], { n: 5 }))); ring(8, a => k.at(h * .89, Math.cos(a) * q * .3, Math.sin(a) * q * .3, () => lx(k, [[.0125, 0], [0, .014]], { n: 4, m: 'metal' }))) })
  lx(k, [[0, -h * .5], [q, -h * .72]], { m: 'frame', n: 10 })
}
/** Arms, springs and shafts to the eight wheels. */
const under = k => k.mirror(() => {
  for (const z of [2, .705, -.705, -2]) { for (const y of [.44, .6]) beam(k, [.44, y, z], [.84, lerp(y, .52, .4), z], .045, .2, { m: 'frame', b: 0 }); beam(k, [.4, .52, z], [.92, .52, z], .07, .07, { m: 'frame', b: 0 }) }
  for (const z of [1.35, -1.35]) { k.at(.68, .72, z, () => leafSpring(k, 1.24, { arch: .06, n: 3, w: .075 })); k.at(.6, .7, z, () => lx(k, [[.09, 0], [.09, .16], [0, .19]], { m: 'main', n: 7 })) }
})
/** A tow hook that looks to +Z. */
const hook = k => { brick(k, .08, .07, .07); k.tube([[0, 0, .02], [0, -.02, .1], [0, .035, .15], [0, .11, .13], [0, .125, .07]], .022, { m: 'main', n: 5, step: 1 }) }
const lie = (k, z, x, fn, turn = 0) => { const f = fenderTop(z); put(k, [x, f.y + .006, z], f.n, () => k.at(0, 0, 0, fn, [0, turn, 0])) }
/** A petrol can lying in its rack on the fender. */
const canRack = (k, z, x, m) => lie(k, z, x, () => {
  k.at(0, .09, -.21, () => jerrycan(k, { m }), [0, -PI / 2, -PI / 2], 1 / M)
  k.one(() => { for (const d of [.12, -.1]) { beam(k, [-.19, .005, d], [-.19, .2, d], .03, .012, { m: 'frame', b: 0 }); beam(k, [.19, .005, d], [.19, .2, d], .03, .012, { m: 'frame', b: 0 }); beam(k, [-.195, .203, d], [.195, .203, d], .03, .01, { m: 'frame', b: 0 }) } })
})
/** Visors, the lid in the hood, number, lamps, bumper, hooks and the marker rods. */
export function front234(k, ids, { no = '1542940' } = {}) {
  const D = ids.driver, H = ids.hood, at = (P, x, y, d = .002) => [x, y + P.n[1] * d, P.c[2] - (y - P.c[1]) * P.n[1] / P.n[2] + P.n[2] * d]
  put(k, at(D, .02, 1.695), D.n, () => visor(k, .3, .13))
  put(k, at(H, -.21, 1.475), H.n, () => { k.plate(rect(.46, .43, .03), .018, { b: .006 }); for (const s of [1, -1]) k.at(s * .15, .02, .2, () => box(k, .1, .025, .06, { b: .006 })); k.at(0, .02, -.17, () => box(k, .1, .018, .025, { m: 'metal', b: .003 })); k.at(.13, .018, -.05, () => k.lathe([[.045, 0], [.045, .012], [0, .02]], { n: 12 })) }, [0, 1, 0])
  put(k, at(H, .3, 1.47), H.n, () => k.lathe([[.05, 0], [.05, .012], [0, .02]], { n: 12 }))
  const G = ids.glacis; put(k, at(G, 0, 1.245), G.n, () => { box(k, .56, .012, .115, { m: 'accent', b: .003 }); const id = k.piece; k.at(0, .008, 0, () => stencil(k, 'WH-' + no, .07, { m: 'ink', on: id, gap: .28 })) })
  k.mirror(s => {
    const F = ids.side[s > 0 ? 0 : 1], P = { n: F.n.map((v, i) => (i ? v : Math.abs(v))), c: F.c.map((v, i) => (i ? v : Math.abs(v))) }
    put(k, onPlate(P, 1.71, 1.5, .002), P.n, () => visor(k, .27, .12), [0, 1, -.05])
    for (const [y, z] of [[1.56, 1.83], [1.6, .86]]) put(k, onPlate(P, y, z, .002), P.n, () => { k.at(0, .012, 0, () => box(k, .05, .025, .07, { b: .008 })); pipe(k, [[-.03, .01, -.02], [-.03, .05, .0], [.03, .05, 0], [.03, .01, -.02]], .009) })
    // the lamp stands before the wheel on the end of the fender
    k.at(.93, 1.11, 2.68, () => { headlamp(k, .085, { mask: true }); beam(k, [0, -.07, -.02], [0, -.2, -.05], .035, .05) })
    lie(k, 2.36, 1.1, () => widthRod(k, .3)); k.at(.42, .83, 2.83, () => hook(k))
    beam(k, [.55, .88, 2.84], [.55, .885, 3.0], .05, .06)
  })
  // the bumper: one tube, its ends run back to the fenders
  pipe(k, [[1.13, .9, 2.52], [1.1, .885, 2.78], [.98, .88, 2.96], [.8, .88, 3.01], [.4, .88, 3.03], [-.4, .88, 3.03], [-.8, .88, 3.01], [-.98, .88, 2.96], [-1.1, .885, 2.78], [-1.13, .9, 2.52]], .043, 'main', 7)
}
/** What lies on the fenders: cans, extinguisher and shovel at the left, a jack block, crowbar and box at the right. cans: their colours. */
export function gear234(k, { cans = ['main', 'panel'] } = {}) {
  k.mirror(s => {
    canRack(k, 2.0, .965, cans[s > 0 ? 0 : 1]); canRack(k, 1.5, .98, cans[s > 0 ? 1 : 0]); if (s > 0) canRack(k, -1.5, .96, cans[0]); canRack(k, -1.97, .95, cans[s > 0 ? 1 : 0])
    const P = { c: [.78, 1.82, .705], n: unit([.514, .571, .1855]) }, Q = { c: [.78, 1.82, .705], n: unit([.807, .897, -.195]) }
    if (s > 0) { kit(k, onPlate(P, 1.6, 1.12, .01), P.n, () => tool(k, 'extinguisher', .85), [0, .12, -1]); kit(k, onPlate(Q, 1.545, .15, .012), Q.n, () => tool(k, 'shovel', 1.02), [0, .14, 1]) }
    else { put(k, onPlate(P, 1.6, 1.12, .06), P.n, () => box(k, .3, .11, .14, { m: 'trim', b: .01 }), [0, 1, 0]); kit(k, onPlate(Q, 1.56, .15, .012), Q.n, () => tool(k, 'bar', .95), [0, .14, 1]); lie(k, -1.2, .96, () => { k.at(0, .06, 0, () => box(k, .2, .12, .34, { m: 'trim', b: .012 })); k.at(0, .125, .05, () => box(k, .21, .012, .03, { m: 'frame', b: 0 })) }) }
  })
}
/** The deck over the engine: a cross lid, two long lids with hinges, slats between them; the visors that look back; lids at the sides; the tail with its round-cornered hatch and number; the drums of the exhaust on the ends of the fenders. */
export function rear234(k, ids, { no = '1542940' } = {}) {
  const D = ids.deck, top = (x, z, fn, turn = 0) => put(k, [x, D.c[1] - (z - D.c[2]) * D.n[2] / D.n[1] + .002, z], D.n, () => k.at(0, 0, 0, fn, [0, turn, 0]), [0, 0, 1])
  top(0, -.72, () => { k.plate(rect(1.02, .36, .03), .03, { b: .008 }); k.at(.22, .03, 0, () => { k.lathe([[.13, 0], [.13, .03], [.1, .045], [0, .045]], { n: 18, hi: [1] }) }); for (const x of [-.4, -.12]) k.at(x, .03, .14, () => box(k, .09, .025, .07, { b: .006 })); k.at(-.26, .035, -.1, () => box(k, .12, .015, .025, { m: 'metal', b: .003 })) })
  top(0, -1.12, () => { k.plate(rect(.44, .34, .02), .055, { b: .012 }); for (const s of [1, -1]) k.at(s * .1, .055, 0, () => box(k, .03, .02, .24, { b: .005 })) })
  top(0, -1.72, () => slats(k, .4, .74, 11)); top(0, -2.32, () => { k.plate(rect(.42, .34, .02), .03, { b: .008 }); k.at(0, .03, 0, () => k.lathe([[.08, 0], [.08, .012], [0, .02]], { n: 14 })) })
  for (const s of [1, -1]) top(s * .41, -1.72, () => { k.plate([[-.18, .72], [.18, .72], [s > 0 ? .16 : .18, -.78], [s > 0 ? -.18 : -.16, -.78]], .028, { b: .008 }); for (const z of [.5, 0, -.52]) k.at(s * .15, .03, z, () => { box(k, .09, .025, .09, { b: .006 }); k.at(s * .04, .01, 0, () => brick(k, .03, .03, .11)) }); for (const z of [.3, -.34]) k.at(-s * .12, .03, z, () => { pipe(k, [[0, 0, -.05], [0, .035, -.045], [0, .035, .045], [0, 0, .05]], .008, 'metal', 5) }) })
  put(k, add(ids.back.c, ids.back.n, .002).map((v, i) => (i === 0 ? .27 : v)), ids.back.n, () => visor(k, .28, .12)); k.at(-.32, 1.64, -.62, () => box(k, .3, .1, .16, { b: .012 }))
  const T = ids.tail; put(k, add(T.c, T.n, .002), T.n, () => {
    k.at(0, 0, .02, () => k.loft([{ y: 0, p: rect(.98, .42, .1) }, { y: .02, p: rect(.95, .39, .1), hi: true }], {})); k.at(.0, .022, .0, () => { box(k, .54, .012, .115, { m: 'accent', b: .003 }); const id = k.piece; k.at(0, .008, 0, () => stencil(k, 'WH-' + no, .068, { m: 'ink', on: id, gap: .28 })) })
    for (const s of [1, -1]) { k.at(s * .3, .03, .235, () => box(k, .12, .035, .06, { b: .008 })); k.at(s * .44, .03, -.12, () => box(k, .05, .03, .06, { m: 'metal', b: .005 })); k.at(s * .6, .03, -.2, () => { k.lathe([[.04, 0], [.045, .05], [0, .055]], { n: 12, m: s > 0 ? 'trim' : 'main' }) }) }
  })
  k.mirror(s => {
    const E = ids.engine[s > 0 ? 0 : 1], P = { n: E.n.map((v, i) => (i ? v : Math.abs(v))), c: E.c.map((v, i) => (i ? v : Math.abs(v))) }, S = ids.rear[s > 0 ? 0 : 1], Q = { n: S.n.map((v, i) => (i ? v : Math.abs(v))), c: S.c.map((v, i) => (i ? v : Math.abs(v))) }
    put(k, onPlate(Q, 1.735, -.12, .002), Q.n, () => visor(k, .27, .12), [0, 1, 0])
    // lids along the engine
    for (const [a, b] of [[-.62, -1.2], [-1.26, -1.86]]) { const p = [onPlate(P, 1.55 - (-.6 - a) * .03, a, .012), onPlate(P, 1.55 - (-.6 - b) * .03, b, .012), onPlate(P, 1.34 - (-.6 - b) * .06, b, .012), onPlate(P, 1.34 - (-.6 - a) * .06, a, .012)]; panel(k, p, { out: P.n, th: .014, hi: [0] }); for (const t of [.2, .8]) put(k, mix(p[0], p[1], t), P.n, () => box(k, .05, .03, .08, { b: .006 }), [0, 0, 1]) }
    k.at(.72, .82, -2.88, () => hook(k), [0, PI, 0])
    // the drum of the exhaust: a hood on the hull, a bent pipe, the drum across the end of the fender, a short tail pipe
    const e = onPlate(P, 1.43, -2.33); put(k, e, P.n, () => k.loft([{ y: 0, p: [[-.09, -.09], [.09, -.09], [.09, .05], [.055, .09], [-.055, .09], [-.09, .05]] }, { y: .09, p: [[-.075, -.09], [.075, -.09], [.075, .03], [.045, .06], [-.045, .06], [-.075, .03]], hi: true }], {}), [0, 1, 0])
    pipe(k, [add(e, [.02, .0, 0]), add(e, [.09, -.02, -.01]), add(e, [.12, -.1, -.05]), [.93, 1.2, -2.45]], .035, 'trim', 8)
    k.at(.79, 1.12, -2.55, () => lx(k, [[0, 0], [.17, 0], [.185, .012], [.19, .03], [.19, .34], [.185, .358], [.17, .37], [0, .37]], { m: 'trim', n: 20, hi: [2, 5] })); k.at(.79, 1.12, -2.55, () => k.one(() => { for (const x of [.07, .3]) lx(k, [[.19, x], [.197, x + .004], [.197, x + .026], [.19, x + .03]], { m: 'frame', n: 20 }) }))
    pipe(k, [[1.0, 1.22, -2.68], [1.0, 1.28, -2.76], [1.0, 1.28, -2.86]], .026, 'trim', 7)
  })
}
/** Inside, through an open turret: floor, seats and rounds. */
const cabin = k => { k.at(0, .6, .5, () => box(k, .96, .03, 1.9, { m: 'frame', b: .005 })); for (const x of [.28, -.28]) k.at(x, .62, .25, () => seat(k, { h: .62, back: .3, w: .36 })) }
/** All eight wheels, the arms, the hull with its fenders and gear. fn: what more belongs to the hull. */
export function car234(rig, { camo, no, cans, open = false }, fn) {
  roll(rig, [2, .705, -.705, -2].map(z => [.985, z, .525, .27]), heavyWheel, { steer: 0 })
  rig.add('drive', null, k => real(k, () => under(k)))
  rig.add('body', null, k => coat(k, { camo }, () => real(k, () => { const ids = hull234(k); if (open) plain(k, () => cabin(k)); fenders234(k); front234(k, ids, { no }); gear234(k, { cans }); rear234(k, ids, { no }); fn?.(k, ids) })))
  return rig.node(null, [0, 1.825 * M, TURN.z * M])
}

// ---------------------------------------------------------------- the turrets. Their foot lies at y = 0, z = 0 is the middle of the ring.
/** The closed turret of the Puma: narrow in front, wider and wider to the back, where it bends round into a broad flat plate. Returns the places [point, normal] of its left side and its back. */
export function pumaTurret(k) {
  const bend = (w, c, z0, z1) => { const p = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; p.push([c + (w - c) * Math.cos(a), z0 - (z0 - z1) * Math.sin(a)]) } return p }
  const low = [[.44, .965], [.51, .93], ...bend(.82, .5, -.36, -.86)], high = [[.36, .72], [.41, .69], ...bend(.62, .37, -.26, -.63)], h = .545
  shell(k, [slice(low, 0), slice(high, h)], { b: .02 })
  const wall = (i, t, u) => { const a = [low[i][0], 0, low[i][1]], b = [low[i + 1][0], 0, low[i + 1][1]], c = [high[i][0], h, high[i][1]], d = [high[i + 1][0], h, high[i + 1][1]], n = unit(cross(sub(d, a), sub(c, b))); return { at: mix(mix(a, b, t), mix(c, d, t), u), n: n[0] < 0 ? n.map(v => -v) : n } }
  const back = { at: [0, h * .5, lerp(-.86, -.63, .5)], n: unit([0, .23, -.545]) }
  // the roof: two round hatches side by side, three periscopes, the round fan cover, lifting hooks, aerial
  for (const s of [1, -1]) k.at(s * .27, h, -.18, () => k.at(0, 0, 0, () => { roundHatch(k, .4, { h: .05, hinge: 1 }); k.at(-.02, .09, .12, () => periscope(k, { s: .6, turning: false })) }, [0, s * 1.2, 0], 1 / M))
  for (const [x, z] of [[.2, .4], [-.2, .4], [-.4, .16]]) k.at(x, h, z, () => { box(k, .11, .12, .1, { b: .012 }); k.at(0, .035, .046, () => brick(k, .085, .045, .012, { m: 'glass' })) })
  k.at(0, h, .2, () => k.lathe([[.085, 0], [.085, .02], [.07, .035], [0, .04]], { n: 16, hi: [1] }))
  k.mirror(() => { for (const [x, z, a] of [[.375, .62, .4], [.46, -.5, 2.4]]) k.at(x, h - .02, z, () => { k.at(0, 0, 0, () => pipe(k, [[0, 0, -.02], [0, .05, 0], [0, .06, .04], [0, .03, .07]], .013), [0, a, 0]) }) })
  put(k, back.at.map((v, i) => (i === 0 ? -.33 : v + (i === 1 ? .06 : 0))), back.n, () => k.lathe([[.05, 0], [.05, .015], [.03, .025], [0, .025]], { n: 14, hi: [1] }))
  // smoke tubes in threes on both sides in front
  k.mirror(() => { const w = wall(1, .16, .72); put(k, w.at, w.n, () => { box(k, .09, .05, .3, { m: 'main', b: .01 }) }, [0, 1, -.35]); for (let i = 0; i < 3; i++) k.at(...add(add(w.at, w.n, .09), [0, .12 - i * .1, -.06 + i * .055]), () => { k.lathe([[0, -.1], [.042, -.1], [.045, -.09], [.045, .1], [.05, .105], [.05, .13], [.038, .13]], { axis: 'z', n: 10, hi: [4] }); k.lathe([[.039, .125], [0, .125]], { axis: 'z', m: 'ink', n: 9 }) }, [-.85, .45, 0]) })
  return { side: wall(1, .52, .5), back, h }
}
/** The cast pig's snout of the Puma with the 5 cm KwK 39/1 along +Z, held at 0. Returns the muzzle. */
export function pumaGun(k) {
  k.lathe([[.2, .55], [.255, .62], [.268, .72], [.268, .86], [.255, .95], [.225, 1.02], [.18, 1.1], [.135, 1.17], [.108, 1.24], [.1, 1.3]], { axis: 'z', n: 24, soft: true }); k.lathe([[.1, 1.29], [.1, 1.42], [.094, 1.43], [.06, 1.43]], { axis: 'z', n: 18, hi: [1] })
  k.mirror(() => k.at(.25, .06, .78, () => k.lathe([[.03, 0], [.03, .03], [0, .036]], { axis: 'x', n: 8 }))); k.at(.17, .13, .985, () => k.lathe([[.026, -.03], [.026, .012], [.014, .014], [.014, 0]], { axis: 'z', n: 10 }))
  k.moving('recoil', [0, 0, .35], () => {
    gunTube(k, [[1.38, .058], [1.6, .054], [2.96, .042]], { bore: .025 })
    // the brake: a flared neck, one wide window at each side, a ring in front
    const L = p => k.lathe(p, { axis: 'z', n: 14, m: 'main', hi: [1] }); L([[.042, 2.93], [.06, 2.95], [.062, 2.99], [.054, 3.02], [.074, 3.075], [.076, 3.12], [.025, 3.125]]); L([[.025, 3.25], [.074, 3.255], [.074, 3.3], [.062, 3.335], [.025, 3.335]])
    for (const s of [0, PI]) arc(k, [.052, .072], [3.11, 3.26], [s - .75, s + .75], { n: 4 }); k.lathe([[.034, 3.11], [.034, 3.26]], { axis: 'z', n: 9, m: 'ink' }); k.lathe([[.026, 3.336], [0, 3.32]], { axis: 'z', n: 9, m: 'ink' })
  })
  return [0, 0, 3.335]
}

// Sd.Kfz. 234/2 Puma: eight wheels under one long fender with lockers, on it a closed turret that widens to the back, three smoke tubes at each side, a pig's snout and a long thin 5 cm gun with a muzzle brake.
models['de-sdkfz-234-2-puma'] = {
  family: 'de-sdkfz-234', real: true, paint: YELLOW,
  build(rig, u) {
    const army = u.army ?? 'de', camo = [patches({ size: 1.6, cover: .4, seed: 23, long: 1.1 }), patches({ size: 1.3, cover: .3, seed: 8, long: 1.1, m: 'trim' })], tur = car234(rig, { camo })
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 1, 4] }, () => real(k, () => {
      const T = pumaTurret(k); k.mirror(() => kit(k, add(T.side.at, T.side.n, .003), T.side.n, () => mark(k, army, .15 * M))); kit(k, add(T.back.at, T.back.n, .003), T.back.n, () => mark(k, army, .13 * M)); kit(k, [.5, T.h - .01, -.42], [0, 1, 0], () => aerial(k, .6, { r: .022 }))
    })))
    let m; const g = rig.add('main', tur, k => coat(k, { camo, off: [2, 0, 1] }, () => real(k, () => k.at(0, .265, 0, () => { m = pumaGun(k) }))))
    rig.add('secondary', tur, k => real(k, () => k.at(-.215, .27, .9, () => k.lathe([[.026, 0], [.026, .16], [.015, .17], [.015, .22], [.009, .22]], { axis: 'z', m: 'frame', n: 10 }))))
    rig.main = { ...g, mouth: [[0, .265 * M, m[2] * M]] }
    return { tur }
  },
}

/** The open turret of the Sd.Kfz. 234/1 ("hanging mount"): six flat plates, no higher than a hand's breadth over the roof, a cage of wire mesh over its front two thirds, a rack for kit behind. */
export function hangingTurret(k) {
  const h = .29, low = [[.3, .93], [.68, .6], [.5, -.59]], high = [[.25, .66], [.55, .43], [.39, -.4]], T = plateTurret(k, low, high, h, { slots: [[0, .15, .86], [.185, .08, .8]] })
  // slits to look out in the slanting front plates, on ribs that keep off splashes
  k.mirror(() => { const p = T.left[0], at = t => add(mix([.49, 0, .765], [.4, h, .545], t), p.n, .002); put(k, at(.56), p.n, () => { box(k, .15, .03, .07, { b: .008 }); k.at(0, .017, 0, () => brick(k, .11, .006, .016, { m: 'ink' })) }, [0, 1, 0]) })
  k.mirror(() => { const p = T.left[1], at = (z, t) => { const s = (lerp(.6, .43, t) - z) / (lerp(.6, .43, t) - lerp(-.59, -.4, t)); return [lerp(lerp(.68, .5, s), lerp(.55, .39, s), t), h * t, z] }; for (const z of [.2, -.2]) put(k, add(at(z, .9), p.n, .004), p.n, () => { box(k, .09, .025, .045, { b: .006 }) }, [0, 1, 0]) })
  // the plate that closes the back third, and the cage: slanted in front, upright at the sides, a flat top, a seam in the middle
  panel(k, [[.42, h, -.05], [-.42, h, -.05], [-.385, h, -.4], [.385, h, -.4]].map(([x, y, z]) => [z > -.1 ? Math.sign(x) * .452 : x, y, z]), { out: [0, 1, 0], inner: 'frame', th: .014, hi: [0] })
  const H = h + .2, a = [.245, h + .008, .655], b = [.54, h + .008, .43], c = [.455, h + .008, -.05], A = [.215, H, .45], B = [.47, H, .27], C = [.4, H, -.05], mid = (p, q) => mix(p, q, .5), o = { step: .06, w: .011, rim: .026 }
  k.mirror(() => { wireMesh(k, [a, b, B, A], o); wireMesh(k, [b, mid(b, c), mid(B, C), B], o); wireMesh(k, [mid(b, c), c, C, mid(B, C)], o); wireMesh(k, [[.012, H, .45], A, B, C, [.012, H, -.05]], o) })
  k.mirror(() => wireMesh(k, [[.012, a[1], -.05], c, C, [.012, H, -.05]], o)); for (const s of [1, -1]) k.at(s * .4, H + .012, .1, () => pipe(k, [[0, 0, -.05], [0, .03, -.04], [0, .03, .04], [0, 0, .05]], .009, 'main', 5))
  // the rack behind: a frame of rods with a roll and a box in it
  for (const y of [.26, .06]) pipe(k, [[.44, y, y > .1 ? -.42 : -.55], [.44, y, -.84], [-.44, y, -.84], [-.44, y, y > .1 ? -.42 : -.55]], .013, 'main', 5); for (const x of [-.42, -.21, 0, .21, .42]) beam(k, [x, .06, -.84], [x, .26, -.84], .025, .012, { b: 0 }); panel(k, [[.44, .05, -.55], [-.44, .05, -.55], [-.44, .05, -.84], [.44, .05, -.84]], { out: [0, 1, 0], th: .012 })
  k.at(-.16, .15, -.7, () => k.lathe([[0, -.24], [.07, -.24], [.082, -.22], [.085, 0], [.082, .22], [.07, .24], [0, .24]], { axis: 'x', m: 'trim', n: 12 })); k.at(.28, .14, -.7, () => box(k, .24, .16, .2, { m: 'panel', b: .015 }))
  return { T, h, side: (z = -.05) => { const p = T.left[1]; return { at: [.54, h * .5, z].map((v, i) => (i === 0 ? p.c[0] - (p.n[1] * (h * .5 - p.c[1]) + p.n[2] * (z - p.c[2])) / p.n[0] : v)), n: p.n, id: p.id } } }
}

// Sd.Kfz. 234/1: the same long eight-wheeler, but low: on it only a flat open turret of six plates under a cage of wire mesh, with a thin 2 cm cannon and a machine gun side by side.
models['de-sdkfz-234-1'] = {
  family: 'de-sdkfz-234', real: true, paint: YELLOW,
  build(rig, u) {
    const army = u.army ?? 'de', camo = [patches({ size: 1.25, cover: .36, seed: 12, long: 1 }), patches({ size: 1.1, cover: .24, seed: 40, long: 1, m: 'trim' })], tur = car234(rig, { camo, no: '1735162', cans: ['panel', 'main'], open: true })
    rig.add('turret', tur, k => coat(k, { camo, off: [3, 0, 2] }, () => real(k, () => {
      const T = hangingTurret(k); k.mirror(() => { const w = T.side(); kit(k, add(w.at, w.n, .002), w.n, () => painted(k, w.id, () => mark(k, army, .105 * M))) }); kit(k, [.33, T.h - .005, -.33], [0, 1, 0], () => aerial(k, 1, { r: .022 }))
    })))
    let m; const g = rig.add('main', tur, k => real(k, () => k.at(0, .18, .03, () => { m = kwk38(k, { shield: false, tail: .12 }) }))); rig.add('secondary', tur, k => real(k, () => k.at(.185, .15, .4, () => mg42(k, { drum: false, bipod: false }))))
    rig.main = { ...g, mouth: [[0, .18 * M, (m[2] + .03) * M]] }
    return { tur }
  },
}
