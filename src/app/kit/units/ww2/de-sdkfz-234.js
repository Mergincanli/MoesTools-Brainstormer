// The late eight-wheeled armoured cars of the German army: Sd.Kfz. 234. One hull and one long fender on each side for all; what stands on the roof tells them apart.
import { Kit, SLOTS, rect } from '../../shape.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { onPlate, slats, visor } from './de-leichter-spaehwagen.js'
import { mark } from './marks.js'
import { aerial, arc, coat, jerrycan, patches, periscope, roundHatch, shell, slice, tool } from './armour.js'
import { castSkin } from './de-panzer-38t.js'
import { M, beam, box, brick, gunTube, headlamp, kit, leafSpring, mg42, painted, panel, pipe, plain, put, real, roll, seam, seat, stencil, tire, widthRod } from './rolling.js'

export const models = {}
const PI = Math.PI
/** Dark yellow with olive green and red-brown patches. */
const YELLOW = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const R = ([x, y, z]) => [-x, y, z], add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ the car
/** The corners of the left half of the hull, [x, y, z] in metres, measured from twelve photographs of seven cars; z = 0 lies in the middle of the wheels. */
export const H234 = { nose: [.715, 1.095, 2.925], glacis: [.614, 1.345, 2.6], drive: [.635, 1.55, 1.96], roofF: [.535, 1.765, 1.82], roofM: [.81, 1.765, .715], fold: [1.01, 1.47, .73], roofR: [.655, 1.765, -.34], slope: [.735, 1.545, -.45], foldR: [.86, 1.36, -.45], sideR: [.79, 1.34, -.45], deck: [.52, 1.475, -2.66], tail: [.735, 1.065, -2.85], tailV: [.72, .95, -2.875], noseLow: [.42, .65, 2.6], chin: [.4, .53, 2.42], tailLow: [.5, .69, -2.55] }
/** Where the turret turns: over the front half. */
const TURN = .55
/** The hull of the Sd.Kfz. 234: a long flat glacis, sides that lean in above one fold, a low engine deck behind. It is open under the turret. Returns its plates: glacis, hood, driver, back, deck, tail, side and rear (each left and right). */
export function hull234(k, h = H234, z = TURN) {
  const ids = { side: [], rear: [] }, inner = 'frame', flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], { inner, ...o })
  k.mirror(() => {
    // above the fold: one plate from the nose to the seam, one behind it, one beside the engine
    const f = panel(k, [h.roofF, h.drive, h.glacis, h.nose, h.fold, h.roofM], { inner, hi: [5] }), s = panel(k, [h.roofM, h.fold, h.foldR, h.slope, h.roofR], { inner, hi: [4] }), e = panel(k, [h.slope, h.sideR, h.tail, h.deck], { inner, hi: [3] }); ids.side.push(f); ids.rear.push(s); (ids.engine ??= []).push(e)
    panel(k, [h.slope, h.foldR, h.sideR], { out: [0, 0, -1] })
    // below it: the sides draw in to the tub between the wheels
    const A = [.86, 1.114, 1.4], B = [.86, 1.114, -1.4], a = [.5, .65, 1.4], b = [.5, .65, -1.4]
    panel(k, [h.nose, A, a, h.noseLow], { inner, out: [1, -.5, .3] }); panel(k, [A, B, b, a], { inner, out: [1, -.6, 0] }); panel(k, [B, h.tail, h.tailV, h.tailLow, b], { inner, out: [1, -.6, -.2] })
    panel(k, [h.noseLow, a, b, h.tailLow, [.4, .5, -2.4], [.48, .4, -2.2], [.48, .4, 2.2], h.chin], { inner, out: [1, 0, 0] })
    const r = .62, bay = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * PI; return [Math.sin(t) * r, h.roofM[1], z - Math.cos(t) * r] })
    panel(k, [[0, h.roofF[1], h.roofF[2]], h.roofF, h.roofM, h.roofR, [0, h.roofR[1], h.roofR[2]], ...bay], { inner, out: [0, 1, 0], hi: [1, 2] })
  })
  ids.driver = flat(h.roofF, h.drive, { out: [0, .3, 1], hi: [3] }); ids.hood = flat(h.drive, h.glacis, { out: [0, 1, .3], hi: [1] }); ids.glacis = flat(h.glacis, h.nose, { out: [0, 1, 1], hi: [1] }); flat(h.nose, h.noseLow, { out: [0, -.4, 1] }); flat(h.noseLow, h.chin, { out: [0, -.6, 1] })
  flat(h.chin, [.48, .4, 2.2], { out: [0, -1, .3], m: 'frame' }); flat([.48, .4, 2.2], [.48, .4, -2.2], { out: [0, -1, 0], m: 'frame' }); flat([.48, .4, -2.2], [.4, .5, -2.4], { out: [0, -1, -.3], m: 'frame' }); flat([.4, .5, -2.4], h.tailLow, { out: [0, -.5, -1], m: 'frame' })
  ids.back = flat(h.roofR, h.slope, { out: [0, .3, -1], hi: [3] }); ids.deck = flat(h.slope, h.deck, { out: [0, 1, 0], hi: [1] }); ids.tail = flat(h.deck, h.tail, { out: [0, .4, -1], hi: [3] }); flat(h.tail, h.tailV, { out: [0, 0, -1] }); flat(h.tailV, h.tailLow, { out: [0, -.5, -1] })
  return ids
}
/** The upper edge of the fender [z, y] from front to back, how far in it meets the hull, and its lower edge with the arches over the wheels. */
const TOP = [[2.62, .935], [2.29, 1.22], [1.75, 1.34], [.76, 1.53], [-.46, 1.39], [-2.25, 1.215], [-2.6, .9]], INNER = [.68, .775, .83, .945, .785, .69, .69]
const LOW = [[2.575, .875], [2.245, 1.12], [1.745, 1.12], [1.45, .85], [1.21, .85], [.93, 1.11], [-.965, 1.1], [-1.255, .838], [-1.48, .838], [-1.725, 1.1], [-2.255, 1.1], [-2.535, .86]]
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
    door([[1.7, 1.275], [.93, 1.42], [.93, 1.2], [1.21, .885], [1.43, .885], [1.7, 1.16]]); latch(1.04, 1.33, .18); hinge(1.32, .893, .2)
    door([[.86, 1.42], [.39, 1.42], [.39, 1.19], [.86, 1.19]]); latch(.625, 1.34); hinge(.625, 1.197, .4); door([[.34, 1.42], [-.41, 1.335], [-.41, 1.175], [.34, 1.19]]); latch(.21, 1.335, -.1); hinge(-.03, 1.19, .66)
    door([[-1.02, 1.265], [-1.73, 1.19], [-1.73, 1.165], [-1.475, .87], [-1.27, .87], [-1.02, 1.165]]); latch(-1.19, 1.165, -.1); hinge(-1.37, .88, .2)
    seam(k, [X, 1.34, -.47], [X, 1.105, -.47], [1, 0, 0], .009); k.one(() => { for (let i = 0; i < 4; i++) k.at(X, 1.125 + i * .06, -.5, () => lx(k, [[.011, 0], [0, .009]], { n: 5 })) })
  })
}
/** The wheel of the heavy cars: a bulging disc with five notches at its rim, five large nuts and five small holes by turns, and in the middle, sunk in a ring, a cap with ten small bolts. */
export function heavyWheel(k, r, w) {
  const h = w / 2, q = r * .575, on = (x, R, a, fn, s) => k.at(h * x, Math.cos(a) * q * R, Math.sin(a) * q * R, fn, [a, 0, 0], s); tire(k, r, w, { tread: 'bar', rim: .565, n: 13 })
  lx(k, [[q * 1.0, h * .55], [q * 1.04, h * .8], [q * .98, h * .86], [q * .9, h * .5], [q * .86, h * .42], [q * .81, h * .42], [q * .775, h * .62], [q * .67, h * .73], [q * .47, h * .74], [q * .455, h * .7], [q * .45, h * .46], [q * .37, h * .46], [q * .36, h * .84], [q * .29, h * .9], [q * .14, h * .96], [0, h * .98]], { m: 'main', n: 22, hi: [1, 6] })
  k.one(() => { ring(5, a => on(.655, .775, a, () => lx(k, [[1, .003], [0, .003]], { n: 8, m: 'ink' }), [1, q * .075, q * .19]), .33); ring(5, a => on(.745, .57, a, () => lx(k, [[.019, .002], [0, .002]], { n: 7, m: 'ink' })), PI / 5) })
  k.one(() => { ring(5, a => on(.74, .57, a, () => lx(k, [[.026, 0], [.024, .026], [0, .03]], { n: 6 }))); ring(10, a => on(.9, .285, a, () => lx(k, [[.0125, 0], [0, .014]], { n: 4, m: 'metal' }))); k.at(h * .97, 0, 0, () => lx(k, [[.026, 0], [.026, .016], [0, .02]], { n: 6, m: 'metal' })) })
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
/** Visors, the lid in the hood, number, lamps, horn, mirror, bumper, hooks and the marker rods. */
export function front234(k, ids, { no = '1542940' } = {}) {
  const D = ids.driver, H = ids.hood, at = (P, x, y, d = .002) => [x, y + P.n[1] * d, P.c[2] - (y - P.c[1]) * P.n[1] / P.n[2] + P.n[2] * d]
  put(k, at(D, .06, 1.645), D.n, () => visor(k, .37, .125))
  put(k, at(H, -.25, 1.457), H.n, () => { k.plate([[-.27, -.2], [.25, -.2], [.25, .2], [-.21, .2]], .008, { b: 0 }); for (const x of [-.13, .15]) k.at(x, .012, .19, () => box(k, .08, .018, .035, { b: .004 })) }, [0, 1, 0])
  const G = ids.glacis; put(k, at(G, 0, 1.262), G.n, () => { box(k, .5, .012, .095, { m: 'accent', b: .003 }); const id = k.piece; k.at(0, .008, 0, () => stencil(k, 'WH-' + no, .06, { m: 'ink', on: id, gap: .28 })) })
  k.mirror(s => {
    const F = ids.side[s > 0 ? 0 : 1], P = { n: F.n.map((v, i) => (i ? v : Math.abs(v))), c: F.c.map((v, i) => (i ? v : Math.abs(v))) }
    put(k, onPlate(P, 1.612, 1.57, .002), P.n, () => visor(k, .27, .12), [0, 1, -.05])
    for (const [y, z] of [[1.6, 1.83], [1.63, .85]]) put(k, onPlate(P, y, z, .002), P.n, () => { k.at(0, .012, 0, () => box(k, .05, .025, .07, { b: .008 })); pipe(k, [[-.03, .01, -.02], [-.03, .05, .0], [.03, .05, 0], [.03, .01, -.02]], .009) })
    // the lamp stands before the wheel on the end of the fender, the marker rod at its corner; a horn and a mirror only at the left
    k.at(.89, 1.09, 2.63, () => { headlamp(k, .098, { mask: true }); beam(k, [0, -.08, -.03], [0, -.16, -.03], .05, .06) }); k.at(1.12, fenderTop(2.5).y, 2.5, () => widthRod(k, .44), [-.12, 0, 0])
    if (s > 0) { k.at(.735, 1.0, 2.74, () => k.lathe([[0, -.06], [.03, -.05], [.045, 0], [.045, .02], [.03, .026], [0, .02]], { axis: 'z', n: 12 })); k.at(1.05, fenderTop(2.5).y + .33, 2.43, () => { k.lathe([[0, -.012], [.062, -.01], [.066, 0], [.06, .008], [0, .008]], { axis: 'z', n: 14, hi: [1] }); beam(k, [0, 0, -.01], [.055, 0, .0], .012, .012, { m: 'metal', b: 0 }) }, [0, PI + .25, 0]) }
    k.at(.4, .78, 2.7, () => hook(k)); beam(k, [.55, .87, 2.74], [.55, .875, 2.97], .05, .06); beam(k, [1.17, .885, 2.66], [1.187, .9, 2.42], .012, .05, { b: 0 })
  })
  // the bumper: one thick tube, its ends run back to the corners of the fenders
  pipe(k, [[1.2, .885, 2.64], [.92, .88, 2.86], [.72, .875, 2.945], [.45, .875, 2.98], [-.45, .875, 2.98], [-.72, .875, 2.945], [-.92, .88, 2.86], [-1.2, .885, 2.64]], .05, 'main', 8)
}
/** Two clamps on a rail, as they hold tools on a plate (see put). l: how long the rail is. */
const clamps = (k, l = .2) => { beam(k, [0, .008, -l / 2], [0, .008, l / 2], .03, .016, { m: 'frame', b: 0 }); for (const z of [-l * .36, l * .3]) { brick2(k, -.02, z); brick2(k, .025, z + .02) } }
const brick2 = (k, x, z) => k.at(x, .03, z, () => brick(k, .03, .045, .022, { m: 'frame' }))
/** What lies on the fenders and hangs on the hull. At the left: cans in racks, a box, the extinguisher (or one long box), the shovel, the foot of an aerial. At the right: cans, a box of sheet metal along the engine that slopes from the deck to the fender, with the jack, an axe and the crank on it. bin: the high chest with a lid behind at the left (Puma), instead of two more cans. */
export function gear234(k, { cans = ['main', 'panel'], bin = false } = {}) {
  k.mirror(s => {
    canRack(k, 2.0, .95, cans[s > 0 ? 0 : 1]); canRack(k, 1.5, .97, cans[s > 0 ? 1 : 0])
    const P = { c: [.81, 1.765, .715], n: unit([.8, .545, .2]) }, Q = { c: [.81, 1.765, .715], n: unit([.8, .545, -.114]) }
    if (s > 0) {
      if (bin) lie(k, 1.02, 1.05, () => { k.at(0, .085, 0, () => box(k, .15, .17, .4, { m: 'trim', b: .01 })); k.at(0, .16, 0, () => box(k, .165, .025, .415, { m: 'trim', b: .006 })); for (const z of [.12, -.12]) k.at(.08, .14, z, () => box(k, .014, .06, .03, { m: 'metal', b: .003 })) })
      else { kit(k, onPlate(P, 1.61, 1.02, .012), P.n, () => tool(k, 'extinguisher', .85), [0, .12, -1]); lie(k, 1.13, 1.03, () => { k.at(0, .055, 0, () => box(k, .14, .11, .26, { m: 'trim', b: .01 })) }) }
      kit(k, onPlate(Q, 1.535, -.02, .012), Q.n, () => tool(k, 'shovel', .92), [0, .1, 1])
      k.at(.9, 0, -1.075, () => { k.at(0, 1.4, 0, () => box(k, .3, .2, .2, { b: .012 })); kit(k, [0, 1.5, 0], [0, 1, 0], () => aerial(k, 1.5, { r: .03 })) })
      if (bin) return chest(k); canRack(k, -1.475, .95, cans[0]); canRack(k, -1.93, .94, cans[1])
    } else { kit(k, onPlate(P, 1.605, 1.0, .012), P.n, () => tool(k, 'extinguisher', .85), [0, .12, -1]); lie(k, 1.13, 1.03, () => { k.at(0, .05, 0, () => box(k, .2, .1, .2, { m: 'trim', b: .012 })) }); slopeBox(k) }
  })
}
/** The high chest beside the engine: a lid that overhangs, two catches. */
function chest(k) {
  const a = [1.06, 1.5, -1.25], b = [1.08, 1.485, -2.28], c = [1.125, 1.205, -2.26], d = [1.105, 1.31, -1.25], e = [.68, 1.475, -1.25], f = [.585, 1.465, -2.28], o = panel(k, [a, b, c, d], { out: [1, 0, 0], th: .014 }); panel(k, [a, e, [.7, 1.31, -1.25], d], { out: [0, 0, 1], th: .014 }); panel(k, [b, f, [.7, 1.205, -2.26], c], { out: [0, 0, -1], th: .014 })
  panel(k, [add(a, [.012, .012, .012]), add(b, [.012, .012, -.012]), add(f, [0, .012, -.012]), add(e, [0, .012, .012])], { out: [0, 1, 0], th: .016, hi: [0] }); beam(k, add(a, [.012, -.012, .012]), add(b, [.012, -.012, -.012]), .012, .045, { b: 0 })
  for (const t of [.2, .8]) put(k, mix(mix(a, b, t), mix(d, c, t), .24), o.n, () => { box(k, .035, .02, .1, { m: 'metal', b: .004 }); k.at(0, .014, -.03, () => brick(k, .022, .012, .03, { m: 'frame' })) }, [0, 1, 0])
}
/** The box beside the engine at the right: its lid slopes from the edge of the deck down to the fender; tools are clamped on it. */
function slopeBox(k) {
  const a = [.745, 1.543, -.475], b = [.885, 1.394, -.465], c = [.9, 1.222, -2.27], d = [.705, 1.462, -2.31], P = panel(k, [a, b, c, d], { out: [1, 1, 0], th: .014, hi: [3] })
  panel(k, [a, d, [.558, 1.483, -2.31], [.73, 1.545, -.475]], { out: [0, 1, 0], th: .014 }); panel(k, [d, c, [.66, 1.222, -2.27], [.558, 1.483, -2.31]], { out: [0, 0, -1], th: .014 }); seam(k, mix(a, b, .1), mix(d, c, .08), P.n, .01)
  const up = unit([-.6, .75, 0]); for (const z of [-2.08, -.62]) put(k, onPlate(P, lerp(1.45, 1.345, (z + .62) / -1.46), z, .002), P.n, () => clamps(k, .17), up)
  kit(k, onPlate(P, 1.375, -1.6, .012), P.n, () => tool(k, 'jack', .8), [0, 0, 1]); kit(k, onPlate(P, 1.465, -.98, .012), P.n, () => tool(k, 'axe', .8), [0, .07, 1]); kit(k, onPlate(P, 1.385, -.95, .012), P.n, () => tool(k, 'crank', .5), [0, .07, 1])
}
/** The deck over the engine: a low cap, two raised louvres side by side, a long louvre between lids with hinges; the visor that looks back; the tail with its round-cornered hatch and number; the drums of the exhaust, which slope down with the ends of the fenders. */
export function rear234(k, ids, { no = '1542940' } = {}) {
  const D = ids.deck, top = (x, z, fn, turn = 0) => put(k, [x, D.c[1] - (z - D.c[2]) * D.n[2] / D.n[1] + .002, z], D.n, () => k.at(0, 0, 0, fn, [0, turn, 0]), [0, 0, 1])
  top(.28, -.7, () => k.lathe([[.085, 0], [.085, .02], [.07, .032], [0, .036]], { n: 14, hi: [1] })); top(0, -.93, () => box(k, 1.1, .04, .07, { b: .01 }))
  for (const s of [1, -1]) top(s * .27, -1.19, () => { k.plate(rect(.5, .46, .01), .05, { b: .008 }); k.at(0, .05, 0, () => slats(k, .44, .4, 6)) })
  top(0, -1.84, () => { k.plate(rect(.56, .82, .01), .014, { b: .004 }); k.at(0, .014, 0, () => slats(k, .5, .76, 10)) })
  for (const s of [1, -1]) top(s * .43, -1.84, () => { k.plate([[-.12, .41], [.12, .41], [s > 0 ? .06 : .12, -.41], [s > 0 ? -.12 : -.06, -.41]], .018, { b: .005 }); for (const z of [.26, -.26]) { k.at(-s * .11, .024, z, () => { box(k, .1, .02, .07, { b: .005 }); k.at(0, .012, 0, () => brick(k, .02, .02, .085)) }) } k.at(0, .018, 0, () => pipe(k, [[0, 0, -.05], [0, .03, -.045], [0, .03, .045], [0, 0, .05]], .008, 'metal', 5)) })
  top(0, -2.4, () => k.plate(rect(.94, .2, .02), .01, { b: 0 }))
  put(k, add(ids.back.c, ids.back.n, .002).map((v, i) => (i === 0 ? -.3 : v)), ids.back.n, () => visor(k, .36, .12))
  const T = ids.tail; put(k, add(T.c, T.n, .002), T.n, () => {
    k.at(0, 0, .0, () => k.loft([{ y: 0, p: rect(.84, .39, .09) }, { y: .016, p: rect(.82, .37, .09), hi: true }], {})); k.at(.0, .018, .015, () => { box(k, .6, .012, .1, { m: 'accent', b: .003 }); const id = k.piece; k.at(0, .008, 0, () => stencil(k, 'WH-' + no, .068, { m: 'ink', on: id, gap: .28 })) })
    for (const s of [1, -1]) { k.at(s * .24, .026, -.19, () => { box(k, .055, .03, .09, { b: .006 }); k.at(0, .018, -.02, () => brick(k, .03, .02, .03)) }); k.at(s * .2, .02, -.236, () => k.lathe([[.022, 0], [.022, .07], [.028, .075], [.028, .1], [0, .104]], { n: 8, m: 'metal' }), [.5, 0, 0]) } k.at(.33, .024, .13, () => box(k, .03, .02, .05, { m: 'metal', b: .004 }))
  })
  k.mirror(s => {
    const E = ids.engine[s > 0 ? 0 : 1], P = { n: E.n.map((v, i) => (i ? v : Math.abs(v))), c: E.c.map((v, i) => (i ? v : Math.abs(v))) }, S = ids.rear[s > 0 ? 0 : 1], Q = { n: S.n.map((v, i) => (i ? v : Math.abs(v))), c: S.c.map((v, i) => (i ? v : Math.abs(v))) }
    put(k, onPlate(Q, 1.652, -.08, .002), Q.n, () => visor(k, .27, .115), [0, 1, 0]); put(k, onPlate(P, 1.41, -2.6, .002), P.n, () => { k.at(0, .012, -.02, () => box(k, .06, .025, .05, { b: .006 })); pipe(k, [[-.028, .01, -.01], [-.028, .03, .045], [.028, .03, .045], [.028, .01, -.01]], .01) }, [0, 1, 0])
    k.at(.56, .84, -2.715, () => hook(k), [0, PI, 0])
    // the exhaust: a rounded hood on the hull, open below, a pipe, the drum, its short tail pipe
    const e = onPlate(P, 1.375, -2.43), dome = q => [[-.085 * q, 0], [.085 * q, 0], [.085 * q, .06 * q], [.05 * q, .105 * q], [-.05 * q, .105 * q], [-.085 * q, .06 * q]].map(([x, z]) => [x, z]); put(k, e, P.n, () => k.at(0, 0, 0, () => { k.loft([{ y: 0, p: dome(1) }, { y: .07, p: dome(1) }, { y: .11, p: dome(.86) }, { y: .135, p: dome(.5), hi: true }], {}); k.at(0, -.002, .048, () => brick(k, .13, .004, .075, { m: 'ink' })) }, [PI / 2, 0, 0], [1, 1, -1]), [0, 1, 0])
    const a = [.955, 1.232, -2.505], b = [.995, .935, -2.79], d = unit(sub(b, a)), l = Math.hypot(...sub(b, a)); pipe(k, [add(e, [.05, .03, -.005]), add(e, [.09, -.03, -.015]), add(e, [.2, -.1, -.05]), add(a, d, .03)], .036, 'trim', 8)
    put(k, a, d, () => { k.lathe([[0, 0], [.118, 0], [.138, .014], [.142, .034], [.142, l - .034], [.138, l - .014], [.118, l], [0, l]], { n: 22, hi: [2, 5] }); k.one(() => { for (const y of [.08, l - .09]) k.lathe([[.142, y], [.147, y + .003], [.147, y + .022], [.142, y + .025]], { n: 22, m: 'frame' }) }) })
    k.at(...add(mix(a, b, .52), [0, .045, 0]), () => { k.lathe([[.029, 0], [.029, .235]], { axis: 'z', n: 9, m: 'trim' }); k.lathe([[.029, .235], [.022, .235], [.02, .2]], { axis: 'z', n: 9, m: 'metal' }); k.lathe([[.021, .215], [0, .215]], { axis: 'z', n: 9, m: 'ink' }) }, [0, PI, 0])
  })
}
/** Inside, through an open turret: floor, seats and rounds. */
const cabin = k => { k.at(0, .6, .5, () => box(k, .96, .03, 1.9, { m: 'frame', b: .005 })); for (const x of [.3, -.3]) k.at(x, .62, .4, () => seat(k, { h: .62, back: .3, w: .36 })) }
/** All eight wheels, the arms, the hull with its fenders and gear. fn: what more belongs to the hull. */
export function car234(rig, { camo, no, cans, bin, turn = TURN, open = false }, fn) {
  roll(rig, [2, .705, -.705, -2].map(z => [.985, z, .525, .27]), heavyWheel, { steer: 0 })
  rig.add('drive', null, k => real(k, () => under(k)))
  rig.add('body', null, k => coat(k, { camo }, () => real(k, () => { const ids = hull234(k, H234, turn); if (open) plain(k, () => cabin(k)); fenders234(k); front234(k, ids, { no }); gear234(k, { cans, bin }); rear234(k, ids, { no }); fn?.(k, ids) })))
  return rig.node(null, [0, (H234.roofF[1] + .013) * M, turn * M])
}

// ---------------------------------------------------------------- the turrets. Their foot lies at y = 0, z = 0 is the middle of the ring.
/** More points on a smooth line through P. */
const smooth = (P, n = 3) => { const at = i => P[Math.max(0, Math.min(P.length - 1, i))], o = []; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1].map(q => { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map(p => p[q]); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t) })) } return [...o, P[P.length - 1]] }
/** The half outline of the Puma's turret at its foot and at its roof, [x, z] from front to back: a flat front, sides that bulge out, a flat back with sharp corners. */
const FOOT2 = smooth([[.55, 1.0], [.705, .6], [.8, .27], [.83, 0], [.795, -.25], [.7, -.53], [.57, -.83]]), ROOF2 = smooth([[.38, .77], [.5, .53], [.585, .28], [.612, .05], [.582, -.16], [.5, -.39], [.41, -.59]]), HIGH2 = .51
/** A place on the left wall of the Puma's turret at the length z, u of the way up: { at, n }. */
const wall2 = (z, u) => { const Q = FOOT2.map((p, i) => mix(p, ROOF2[i], u)), i = Q.findIndex((p, j) => j + 1 < Q.length && z <= p[1] && z >= Q[j + 1][1]), [a, b] = [Q[i], Q[i + 1]], n = unit(cross([ROOF2[i][0] - FOOT2[i][0], HIGH2, ROOF2[i][1] - FOOT2[i][1]], [b[0] - a[0], 0, b[1] - a[1]])); return { at: [lerp(a[0], b[0], (a[1] - z) / (a[1] - b[1])), HIGH2 * u, z], n: n[0] < 0 ? n.map(v => -v) : n } }
/** Camouflage whose outline stays smooth over many narrow faces (coat() gives each small face one colour). camo, off: as for coat(); in units, not metres. */
export function fineCoat(k, { camo = [], off = [0, 0, 0] } = {}, fn) {
  const main = SLOTS.indexOf('main'), draw = Kit.prototype.tri, e = () => k.m.elements, place = p => { const m = e(); return [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i] + off[i]) }, half = (a, b, t) => ({ p: mix(a.p, b.p, t), n: mix(a.n, b.n, t), q: mix(a.q, b.q, t) })
  const lay = (T, l, h, deep) => {
    const L = [0, 1, 2].map(i => Math.hypot(...sub(T[i].q, T[(i + 1) % 3].q))), m = Math.max(...L); if (m > .5 && deep < 8) { const i = L.indexOf(m), [a, b, c] = [T[i], T[(i + 1) % 3], T[(i + 2) % 3]], o = half(a, b, .5); lay([a, o, c], l, h, deep + 1); return lay([o, b, c], l, h, deep + 1) }
    const d = T.map(v => l.f(...v.q)), P = []; T.forEach((v, j) => { const o = (j + 1) % 3; if (d[j] > 0) P.push(v); if (d[j] > 0 !== d[o] > 0) P.push(half(v, T[o], d[j] / (d[j] - d[o]))) }); if (P.length < 3) return
    const up = P.map(v => add(v.p, unit(v.n), h)); k.s = SLOTS.indexOf(l.m); for (let i = 1; i + 1 < P.length; i++) draw.call(k, up[0], up[i], up[i + 1], [P[0].n, P[i].n, P[i + 1].n], undefined, 0)
  }
  k.tri = (a, b, c, n, ink, hi = 0) => {
    draw.call(k, a, b, c, n, ink, hi); if (k.s !== main || hi) return; const f = n ?? cross(sub(b, a), sub(c, a)); if (Math.hypot(...(n ? [1] : f)) < 1e-10) return
    const N = Array.isArray(f[0]) ? f : [f, f, f], T = [a, b, c].map((p, i) => ({ p, n: N[i], q: place(p) })); camo.forEach((l, i) => lay(T, l, .004 * (i + 1) / Math.hypot(...e().slice(0, 3)), 0)); k.s = main
  }
  try { fn() } finally { delete k.tri }
}
/** The walls and the roof of the Puma's turret; they are drawn on their own, so that the camouflage runs smoothly over them. */
export const pumaShell = k => shell(k, [slice(FOOT2, 0), slice(ROOF2, HIGH2)], { b: .018 })
/** What sits on the closed turret of the Puma (see pumaShell): a narrow front, sides that bulge out, a flat back plate. Returns the places { at, n } of the crosses on its left side and its back. */
export function pumaTurret(k) {
  const h = HIGH2, face = { at: [0, h * .5, .885], n: unit([0, .23, h]) }, back = { at: [0, h * .5, -.71], n: unit([0, .24, -h]) }
  // the bolted ring round the mantlet, with an eye at each side, and the slot of the sight
  put(k, face.at, face.n, () => { k.lathe([[.2, 0], [.262, 0], [.262, .03], [.252, .042], [.2, .042]], { n: 26, hi: [2] }); k.one(() => ring(8, a => k.at(Math.sin(a) * .24, .042, Math.cos(a) * .24, () => k.lathe([[.013, 0], [0, .012]], { n: 6 })), .39)); for (const s of [1, -1]) k.at(s * .268, .02, .03, () => box(k, .035, .05, .09, { b: .008 })) }, [0, 1, 0]); put(k, [.345, h * .56, .858], face.n, () => brick(k, .012, .008, .05, { m: 'ink' }), [0, 1, 0])
  // the roof: two round hatches side by side, each with its periscope
  for (const s of [1, -1]) k.at(s * .27, h, .04, () => { k.at(0, 0, 0, () => roundHatch(k, .36, { h: .045, hinge: 1, grip: false }), [0, s > 0 ? -.5 : PI + .5, 0], 1 / M); k.at(0, .035, .1, () => { box(k, .13, s > 0 ? .11 : .07, .1, { b: .01 }); k.at(0, .012, .05, () => brick(k, .09, .035, .006, { m: 'glass' })); k.at(0, .012, -.05, () => brick(k, .08, .03, .006, { m: 'ink' })) }) })
  k.at(.17, h, -.42, () => k.lathe([[.05, 0], [.05, .014], [.036, .022], [0, .024]], { n: 14, hi: [1] }))
  k.mirror(() => { const w = wall2(.66, .88); put(k, w.at, w.n, () => pipe(k, [[0, 0, .05], [0, .04, .04], [0, .045, -.01], [0, .02, -.04]], .012), [0, 1, 0]); put(k, [.33, h * .9, -.62], back.n, () => pipe(k, [[0, 0, .03], [0, .04, .03], [0, .045, -.01], [0, .02, -.035]], .012), [0, 1, 0]) })
  put(k, [-.24, h * .52, -.703], back.n, () => { k.lathe([[.055, 0], [.055, .02], [.034, .03], [0, .03]], { n: 14, hi: [1] }); k.at(0, .03, 0, () => k.lathe([[.016, 0], [0, .012]], { n: 6, m: 'metal' })) })
  // smoke tubes in threes on both sides in front: they look up, forward and out
  k.mirror(() => { const w = wall2(.56, .74); put(k, w.at, w.n, () => box(k, .1, .05, .26, { b: .01 }), [0, 1, -.75]); for (let i = 0; i < 3; i++) { const p = wall2(.655 - i * .085, .6 + i * .15); put(k, add(p.at, p.n, .085), [.4, .84, .38 - i * .04], () => { k.lathe([[0, -.1], [.042, -.1], [.045, -.09], [.045, .085], [.049, .09], [.049, .11], [.04, .11], [.038, .06]], { n: 12, hi: [4] }); k.lathe([[.039, .07], [0, .07]], { m: 'ink', n: 10 }) }) } })
  return { side: wall2(.04, .58), back, h }
}
/** How high the bore of the Puma lies over the foot of the turret. */
const GUN2 = .22
const SNOUT2 = [[.885, .283, 1.0, -.184, .245], [.955, .276, 1.04, -.182, .243], [1.05, .25, 1.09, -.168, .226], [1.12, .217, 1.15, -.152, .2], [1.185, .17, 1.2, -.138, .165], [1.24, .134, 1.245, -.124, .138], [1.31, .106, 1.31, -.108, .11], [1.4, .097, 1.4, -.098, .098], [1.475, .095, 1.475, -.095, .095], [1.49, .084, 1.49, -.084, .084], [1.49, .05, 1.49, -.05, .05]]
/** The cast snout of the Puma: a wide rim that leans back with the turret and drops steeply to a short sleeve. at: where the bore lies (m), off: see coat(). */
export function pumaSnout(k, at, { camo = [], off = [0, 0, 0] } = {}) {
  const rim = ([zt, yt, zb, yb, w], q = 1, dz = 0) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * PI * 2, c = Math.cos(a) * q, y = (yt + yb) / 2 + c * (yt - yb) / 2; return [Math.sin(a) * w * q + at[0], y + at[1], lerp(zb, zt, (c + 1) / 2) + dz + at[2]].map(v => v * M) })
  castSkin(k, SNOUT2.map(p => rim(p)), { camo, off }); castSkin(k, [rim(SNOUT2[0], .82, -.05), rim(SNOUT2[0], .84, -.004), rim(SNOUT2[0])], { m: 'frame' })
}
/** The 5 cm KwK 39/1 of the Puma along +Z, held at 0, with its two-chamber muzzle brake, and the sleeve of the machine gun beside it. Returns the muzzle. */
export function pumaGun(k) {
  k.at(-.195, .02, 0, () => k.lathe([[.085, .98], [.07, 1.1], [.045, 1.2], [.026, 1.21]], { axis: 'z', n: 14, hi: [2] })); k.at(.15, .14, 0, () => k.lathe([[.03, 1.0], [.03, 1.135], [.016, 1.14], [.014, 1.12]], { axis: 'z', n: 10 }))
  k.moving('recoil', [0, 0, .35], () => {
    gunTube(k, [[1.4, .05], [1.6, .048], [3.065, .04]], { bore: .025 })
    // the brake: a ring, a neck, then a drum with a small and a large window right through it
    const L = p => k.lathe(p, { axis: 'z', n: 16, m: 'main', hi: [1] }), win = (r0, r1, z0, z1, a) => { for (const s of [0, PI]) arc(k, [r0, r1], [z0, z1], [s - PI / 2 + a, s + PI / 2 - a], { n: 6 }) }
    L([[.04, 3.05], [.051, 3.055], [.051, 3.085], [.045, 3.09], [.045, 3.13], [.058, 3.165], [.024, 3.166]]); win(.044, .06, 3.163, 3.223, .62); L([[.024, 3.221], [.062, 3.221], [.067, 3.235], [.067, 3.255], [.024, 3.256]]); win(.05, .067, 3.253, 3.365, .5); L([[.027, 3.363], [.067, 3.363], [.067, 3.381], [.056, 3.391], [.05, 3.4], [.027, 3.4]]); k.lathe([[.028, 3.401], [0, 3.385]], { axis: 'z', n: 9, m: 'ink' })
  })
  return [0, 0, 3.4]
}

// Sd.Kfz. 234/2 Puma: eight wheels under one long fender with lockers, on it a closed turret with bulging sides and a flat back, three smoke tubes at each side, a pig's snout and a long thin 5 cm gun with a muzzle brake; a high chest beside the engine at the left.
models['de-sdkfz-234-2-puma'] = {
  family: 'de-sdkfz-234', real: true, paint: YELLOW,
  build(rig, u) {
    const army = u.army ?? 'de', camo = [patches({ size: 1.6, cover: .4, seed: 23, long: 1.1 }), patches({ size: 1.3, cover: .3, seed: 8, long: 1.1, m: 'trim' })], tur = car234(rig, { camo, bin: true })
    rig.add('turret', tur, k => fineCoat(k, { camo, off: [0, 1, 4] }, () => real(k, () => pumaShell(k))))
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 1, 4] }, () => real(k, () => {
      const T = pumaTurret(k); k.mirror(() => kit(k, add(T.side.at, T.side.n, .003), T.side.n, () => mark(k, army, .15 * M))); kit(k, add(T.back.at, T.back.n, .003), T.back.n, () => mark(k, army, .13 * M)); kit(k, [0, T.h - .01, -.555], [0, 1, 0], () => aerial(k, 1.1, { r: .026 })); put(k, [0, T.h * .84, -.66], T.back.n, () => box(k, .035, .02, .15, { b: .004 }), [0, 1, 0])
    })))
    let m; const g = rig.add('main', tur, k => coat(k, { camo, off: [2, 0, 1] }, () => real(k, () => k.at(0, GUN2, 0, () => { m = pumaGun(k) })))); rig.add('main', tur, k => pumaSnout(k, [0, GUN2, 0], { camo, off: [2, 0, 1] }))
    rig.add('secondary', tur, k => real(k, () => k.at(-.195, GUN2 + .02, 1.17, () => k.lathe([[.024, 0], [.024, .1], [.015, .11], [.015, .15], [.009, .15]], { axis: 'z', m: 'frame', n: 10 }))))
    rig.main = { ...g, mouth: [[0, GUN2 * M, m[2] * M]] }
    return { tur }
  },
}

/** The corners of the left half of the open turret, its foot and its upper edge: six flat plates, two in front that meet in a ridge on the middle line, one on each side, two behind. */
const HANG = { h: .285, a: [[0, .97], [.715, .505], [.705, -.53], [0, -.82]], b: [[0, .73], [.525, .389], [.525, -.42], [0, -.63]] }
/** Wire mesh between the four corners a, b (one edge) and d, c (the other): bars both ways without an ink line. nu, nv: how many fields. */
function veil(k, [a, b, c, d], nu, nv, w = .01) {
  const n = unit(cross(sub(c, a), sub(d, b))), at = (u, v) => mix(mix(a, b, u), mix(d, c, u), v)
  k.clear(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { top: false, low: false }); k.s = SLOTS.indexOf('main')
    const bar = (p, q) => { const t = unit(cross(n, sub(q, p))).map(x => x * w / 2), Q = [add(p, t, -1), add(p, t), add(q, t), add(q, t, -1)]; for (const s of [1, -1]) { const m = n.map(x => x * s); k.quad(...(cross(sub(Q[2], Q[0]), sub(Q[3], Q[1])).reduce((x, y, i) => x + y * m[i], 0) < 0 ? [...Q].reverse() : Q), m) } }
    for (let i = 1; i < nu; i++) bar(at(i / nu, 0), at(i / nu, 1)); for (let i = 1; i < nv; i++) bar(at(0, i / nv), at(1, i / nv))
  }, { cells: 0, full: .92 })
}
/** The open turret of the Sd.Kfz. 234/1 ("hanging mount"): six flat plates with slots for the cannon, the machine gun and the sight; on them two folding halves of wire mesh in steel frames that meet over the middle; behind two boxes of sheet metal. Measured from five photographs of cars with this mount. */
export function hangingTurret(k) {
  const { h, a, b } = HANG, P = (i, t) => [lerp(a[i][0], b[i][0], t), h * t, lerp(a[i][1], b[i][1], t)], F = (x, y) => [x, y, .97 - .65 * x - .842 * y], o = { inner: 'frame', th: .016, from: [0, -.2, 0] }, own = []
  const gun = [F(.048, h), F(.048, .1), F(.024, .068), F(0, .068)], cut = (x0, x1, y) => { const q = (x1 - x0) * .3; return [F(x1, h), F(x1, y + q), F(x1 - q, y), F(x0 + q, y), F(x0, y + q), F(x0, h)] }
  k.mirror(s => {
    const f = panel(k, [F(0, 0), P(1, 0), P(1, 1), ...(s > 0 ? cut(.287, .36, .06) : cut(.313, .335, .085)), ...gun], { ...o, hi: [2, 9] }), side = panel(k, [P(1, 0), P(2, 0), P(2, 1), P(1, 1)], { ...o, hi: [2] }), r = panel(k, [P(2, 0), P(3, 0), P(3, 1), P(2, 1)], { ...o, hi: [2] }); own.push(side)
    // the rolled lip of the gun slot, and the hinges of the mesh
    const e = v => add(v, f.n, .008); pipe(k, [e(F(.055, h)), e(F(.055, .098)), e(F(.027, .058)), e(F(0, .058))], .011, 'main', 6)
    for (const [z, y] of [[.3, .262], [-.27, .262], [-.3, .2]]) put(k, [lerp(.71, .525, y / h), y, z], side.n, () => { box(k, .035, .025, .06, { b: .005 }); k.at(0, .012, 0, () => brick(k, .05, .012, .014)) }, [0, 1, 0])
    // the box behind: an upright front, a flat lid, ends like a wedge
    const d = unit([-.705, 0, -.29]), n = [-d[2], 0, d[0]], at = (u, out, y) => add(add([.5, y, -.4], d, u), n, out), L = .51, box4 = [at(0, .165, h), at(L, .165, h), at(L, .165, .065), at(0, .165, .065)]
    panel(k, box4, { out: n, th: .012 }); for (const [u, w] of [[0, -1], [L, 1]]) panel(k, [at(u, .005, h), at(u, .165, h), at(u, .165, .065), at(u, .13, .065)], { out: d.map(v => v * w), th: .012 }); panel(k, [at(0, .165, .065), at(L, .165, .065), at(L, .12, .065), at(0, .12, .065)], { out: [0, -1, 0], th: .012 })
    panel(k, [at(-.012, -.01, h + .014), at(L + .012, -.01, h + .014), at(L + .012, .18, h + .014), at(-.012, .18, h + .014)], { out: [0, 1, 0], th: .018, hi: [2] })
    k.one(() => { for (let i = 0; i < 4; i++) beam(k, at(.05 + i * .137, .167, .08), at(.05 + i * .137, .167, h - .03), .014, .008, { b: 0 }); beam(k, at(.03, .167, h - .06), at(L - .03, .167, h - .06), .008, .014, { b: 0 }) })
    // the mesh: front, side and top in frames; the half at the right lies over the other in the middle
    const up = s > 0 ? 0 : .014, y0 = h + .012, A = [.518, y0, .385], A2 = [.068, y0, .678], C = [.518, y0, -.35], S = [.36, .42, .34], S2 = [.012, .43 + up, .45], T = [.35, .41, -.28], T2 = [.012, .42 + up, -.3], rod = (...v) => pipe(k, v, .011, 'main', 5), bar = (p, q) => beam(k, p, q, .022, .022, { b: .003 }), m0 = mix(A, A2, .8), m1 = mix(S, S2, .7)
    veil(k, [A, A2, S2, S], 9, 4); veil(k, [A, C, T, S], 13, 4); veil(k, [S, S2, T2, T], 6, 12)
    bar(A, A2); bar(A, C); bar(A, S); bar(S, S2); bar(S, T); bar(S2, T2); bar(A2, S2); bar(C, T); bar(mix(A, C, .5), mix(S, T, .5)); bar(m0, m1); bar(T, T2)
    rod([.34, .432, -.17], [.335, .436, .1], [.28, .44, .24], [.17, .443 + up, .26], [.08, .443 + up, .16], [.05, .435 + up, -.26])
  })
  return { h, side: (z = -.06) => { const p = own[0]; return { at: [.707 - .182 * .46, h * .46, z], n: p.n.map((v, i) => (i ? v : Math.abs(v))), id: p.id } } }
}
/** The 2 cm KwK 38 as it hangs in this turret, along +Z, held at 0: a cradle on a cross tube, a thick sleeve that ends just before the plates, a smooth barrel. Returns the muzzle. */
export function hangingGun(k) {
  box(k, .1, .13, .56, { m: 'frame', b: .012 }); k.at(0, .02, -.36, () => box(k, .075, .09, .2, { m: 'frame', b: .01 })); k.at(0, .08, .02, () => box(k, .05, .035, .3, { m: 'metal', b: .006 })); k.at(.14, .05, -.05, () => box(k, .19, .05, .15, { m: 'frame', b: .008 }), [0, 0, .25])
  k.mirror(() => k.at(.085, -.01, .12, () => k.lathe([[0, 0], [.12, 0], [.13, .012], [.12, .024], [.05, .03], [0, .03]], { axis: 'x', n: 16, m: 'frame', hi: [2] }))); pipe(k, [[-.5, -.04, .16], [.5, -.04, .16]], .028, 'frame', 8)
  k.moving('recoil', [0, 0, .25], () => {
    k.lathe([[0, .27], [.044, .27], [.044, .86], [.05, .87], [.05, .915], [.042, .925], [.026, .93], [.024, 1.43], [.027, 1.435], [.027, 1.465], [.012, 1.466], [.012, 1.44]], { axis: 'z', m: 'frame', n: 14, hi: [3, 7] }); k.lathe([[.013, 1.45], [0, 1.45]], { axis: 'z', m: 'ink', n: 8 })
  })
  return [0, 0, 1.465]
}

// Sd.Kfz. 234/1: the same long eight-wheeler, but low: on it only a flat open turret of six plates that comes to a ridge in front, under two halves of wire mesh, with a thin 2 cm cannon and a machine gun side by side and two boxes behind.
models['de-sdkfz-234-1'] = {
  family: 'de-sdkfz-234', real: true, paint: YELLOW,
  build(rig, u) {
    const army = u.army ?? 'de', camo = [patches({ size: 1.25, cover: .36, seed: 12, long: 1 }), patches({ size: 1.1, cover: .24, seed: 40, long: 1, m: 'trim' })], tur = car234(rig, { camo, no: '1735162', cans: ['panel', 'main'], open: true, turn: .75 })
    rig.add('turret', tur, k => coat(k, { camo, off: [3, 0, 2] }, () => real(k, () => {
      const T = hangingTurret(k); k.mirror(() => { const w = T.side(); kit(k, add(w.at, w.n, .002), w.n, () => painted(k, w.id, () => mark(k, army, .115 * M))) })
    })))
    const y = .175; let m; const g = rig.add('main', tur, k => real(k, () => k.at(0, y, 0, () => { m = hangingGun(k) }))); rig.add('secondary', tur, k => real(k, () => k.at(.323, y, .2, () => mg42(k, { drum: false, bipod: false }))))
    rig.main = { ...g, mouth: [[0, y * M, m[2] * M]] }
    return { tur }
  },
}
