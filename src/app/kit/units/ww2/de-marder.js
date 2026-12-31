// The Marder family: a PaK 40 in an open box of thin plates on an old tank hull. Marder I on the French Hotchkiss, Marder III Ausf. M on the Czech 38(t). Measured from drawings and period photos. One metre is 1.7, +X is the left side, z = 0 the middle of the tracks.
// Made to be used again: pak40 (the gun from its trunnions on), wallsM1 (the box of the Marder I), hullM3 and wallsM3 (hull and gun room of the Ausf. M; the Grille and the Flakpanzer 38(t) stand on the same hull).
import { rect } from '../../shape.js'
import { sheet as folded } from '../../forms.js'
import * as A from './armour.js'
import { YELLOW, gearH, lowerH, fendersH, noseKitH } from './fr-hotchkiss.js'
import { castSkin, gear38, wheel38 } from './de-panzer-38t.js'

export const models = {}
const PI = Math.PI
/** A thin plate through corners, with both its faces: the worn edge must stay thinner than the plate. */
const sheet = (k, p, h, o) => folded(k, p, h, { b: h * .4, ...o })
/** Puts fn on a sheet through three of its corners: at (0..1 between them), Y pointing out from the vehicle. */
const flat = (k, [a, b, c], u, v, fn, up) => { const p = a.map((x, i) => x + (b[i] - x) * u + (c[i] - x) * v), s = (q, r) => q.map((x, i) => x - r[i]), [m, n] = [s(b, a), s(c, a)]; let w = [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]]; if (w[0] * p[0] + w[2] * p[2] < 0) w = w.map(x => -x); A.on(k, p, w, fn, up) }

// ================================================================ the gun
/** The 7.5 cm PaK 40 as it sits in a self-propelled mount, from its trunnions on: y = 0 is the axis of the bore, tip: where the muzzle brake ends. The cradle below it, the breech, the guard behind it, the gunner's side with sight and hand wheels on the left. */
export function pak40(k, { tip = 5.7 } = {}) {
  A.prism(k, [[-1.5, -.16], [1.05, -.16], [1.05, -.42], [-1.5, -.34]], { w: .36, b: .03 }); A.prism(k, [[.9, -.1], [1.5, -.1], [1.66, -.2], [1.66, -.4], [1.5, -.52], [.9, -.52]], { w: .44, b: .04 })
  k.lathe([[.16, -.1], [.185, 0], [.185, 1.2], [.16, 1.24]], { axis: 'z', n: 14, hi: [2] }); k.at(-.46, -.24, 0, () => k.rod(.09, .92, { axis: 'x', m: 'main', n: 9 }))
  // the guard behind the breech, and what the gunner turns
  k.mirror(() => k.at(.3, 0, 0, () => A.prism(k, [[-.75, -.3], [-.75, .22], [-1.62, .22], [-1.78, .02], [-1.62, -.3]], { w: .035, b: 0 })))
  k.at(.5, -.1, -.35, () => { A.brick(k, .2, .34, .4); for (const [x, y, z] of [[.1, -.08, -.34], [.22, -.34, -.2]]) k.at(x, y, z, () => { k.lathe([[.13, -.025], [.17, -.025], [.17, .025], [.13, .025], [.13, -.025]], { axis: 'z', n: 12, m: 'metal' }); k.one(() => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => A.brick(k, .28, .035, .03, { m: 'metal' }), [0, 0, a]) }) }); k.at(-.02, .34, -.02, () => { A.brick(k, .11, .26, .16, { m: 'frame' }); k.at(0, .1, -.3, () => k.rod(.045, .34, { m: 'frame', n: 7 })) }) })
  let e; k.moving('recoil', [0, 0, 0], () => {
    k.at(0, -.02, -.52, () => { k.box(.46, .5, .72, { b: .05 }); k.at(0, .06, -.355, () => { k.lathe([[.11, -.012], [0, -.012]].reverse(), { axis: 'z', n: 12, m: 'ink' }) }); k.at(-.235, .02, -.12, () => A.brick(k, .03, .34, .26, { m: 'metal' })); k.at(.2, .27, -.1, () => k.rod(.035, .4, { m: 'metal', n: 6 })) })
    A.barrel(k, [[-.2, .15], [1.7, .145], [1.72, .13], [3.2, .115], [tip - .74, .1]], { open: false }); e = A.brake(k, tip - .76, .1, { R: .19, l: .76, bore: .07 })
  })
  return { mouth: [[0, 0, e]] }
}

// ================================================================ Marder I on the Hotchkiss
/** The corners of the box: low inner and outer front, the widest point, the upper edge from front to back, the widest point behind, the foot behind. */
const C1 = { P1: [.5, 1.66, 2.45], P2: [1.55, 1.66, 1.6], K: [1.96, 2.13, 1.0], T1: [.5, 3.6, 1.25], T2: [1.62, 3.55, .38], TM: [1.6, 3.47, -1], TR: [1.6, 3.24, -2.76], KR: [1.96, 2.13, -3.3], P3: [1.5, 1.6, -3.1] }
const over = (p, x) => [x, p[1], p[2]]
/** The box of a Marder I: an arrow-shaped front, walls that lean in above and below their widest line, a back with a double door. */
export function wallsM1(k, th = .06) {
  const { P1, P2, K, T1, T2, TM, TR, KR, P3 } = C1
  k.mirror(s => {
    sheet(k, [P1, P2, K, T2, T1], th); sheet(k, [K, KR, TR, TM, T2], th); sheet(k, [P2, K, KR, P3], th)
    // the back: a door leaf on each side, a fixed corner beside it, grilles under them
    sheet(k, [KR, TR, over(TR, 0), over(KR, 0)], th); sheet(k, [KR, P3, over(P3, 0), over(KR, 0)], th)
    flat(k, [over(KR, 0), over(KR, 1), over(TR, 0)], .52, .52, () => { k.plate(rect(.98, 1.02), .045, { b: .018 }); k.one(() => { for (const z of [-.34, .34]) k.at(.46, .06, z, () => A.brick(k, .24, .06, .13)) }); if (s > 0) k.at(-.36, .05, .05, () => A.handle(k, .22), [0, PI / 2, 0]) })
    flat(k, [over(P3, 0), over(P3, 1), over(KR, 0)], .7, .5, () => A.louvre(k, 1.1, .4, { n: 3, cross: 6, rim: .06, h: .05 }))
    flat(k, [over(KR, 0), over(KR, 1), over(TR, 0)], 1.4, .52, () => A.tool(k, 'shovel', .62), [.34, 1, 0])
    // bolts along the upper edge, a rib inside
    k.one(() => { for (const [a, b, n] of [[T2, TM, 3], [TM, TR, 3]]) for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = a.map((x, q) => x + (b[q] - x) * t); A.on(k, [p[0] + .05, p[1] - .16, p[2]], [1, .27, 0], () => k.lathe([[.05, 0], [0, .05]], { n: 6 })) } })
    k.one(() => { for (const z of [-.2, -1.7]) k.at(1.66, 2.8, z, () => A.brick(k, .08, 1.3, .08), [0, 0, .25]) })
  })
}
/** The front between the walls: the driver's plate with his visor, the round ledge over it that carries the shield, the floor, the racks for the rounds, the cover of the engine. */
function insideM1(k) {
  A.prism(k, [[2.4, 1.7], [2.32, 2.13], [1.2, 2.13], [1.2, 1.6], [2.4, 1.6]], { w: 1.9, b: .04 }); k.mirror(() => sheet(k, [[.93, 1.68, 2.4], [1.5, 1.68, 1.72], [1.5, 2.13, 1.66], [.93, 2.13, 2.32]], .05))
  k.at(0, 2.1, 0, () => k.plate([[-1.5, 1.3], [-1.42, 1.8], [-1.0, 2.36], [-.5, 2.7], [0, 2.82], [.5, 2.7], [1.0, 2.36], [1.42, 1.8], [1.5, 1.3]], .07, { b: .025 }))
  A.on(k, [-.36, 1.94, 2.36], [0, .18, .98], () => { k.plate(rect(.56, .3, .04), .06, { b: .02 }); k.at(0, .065, -.03, () => A.brick(k, .36, .03, .06, { m: 'ink' })); k.at(0, .08, .05, () => A.brick(k, .42, .08, .07)) })
  for (const x of [-.12, .5]) A.on(k, [x, 1.79, 2.76], [0, .985, .175], () => k.lathe([[.27, 0], [.27, .02], [.215, .05], [.215, .085], [.18, .1], [0, .105]], { n: 16, hi: [1, 3] }))
  k.at(0, 1.9, -.95, () => k.plate(rect(3.1, 4.4), .05, { m: 'frame', b: 0 })); A.prism(k, [[-1.3, 1.9], [-1.3, 2.5], [-2.9, 2.42], [-2.9, 1.9]], { w: 1.7, b: .04 }); k.at(0, 2.5, -2.05, () => A.louvre(k, 1.2, .8, { n: 5, cross: 1 }), [.05, 0, 0])
  k.mirror(s => {
    k.at(1.24, 1.92, -1.95, () => { k.box(.6, .82, 1.8, { b: .03, foot: true }); k.one(() => { for (const x of [-.15, .15]) for (let i = 0; i < 5; i++) k.at(x, .822, -.72 + i * .36, () => { k.lathe([[.135, .0], [.135, .02], [.1, .02]], { n: 9, m: 'metal' }); k.lathe([[.1, .004], [0, .005]], { n: 8, m: i + x > 3 ? 'ink' : 'metal' }) }) }) })
    k.at(1.36, 1.94, -.35, () => A.bin(k, .4, .6, .9, { straps: 0 })); if (s > 0) k.at(.95, 1.94, .1, () => { k.rod(.045, .5, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .5, 0, () => k.lathe([[.18, 0], [.2, .03], [.18, .08], [0, .09]], { n: 12, m: 'trim' })) })
  })
  // the pedestal that carries the gun
  k.at(0, 1.92, 1.1, () => { k.lathe([[.55, 0], [.55, .08], [.4, .14], [.34, .5], [0, .52]], { n: 16, hi: [1] }) }); k.mirror(() => k.at(.36, 0, 0, () => A.prism(k, [[.6, 2.3], [1.7, 2.3], [1.4, 2.9], [1.1, 3.02], [.85, 2.9]], { w: .09, b: .02 })))
}
/** On the outside: a tow rope coiled over the nose in many turns, a flat drum on the right fender and spare links on the left, racks with rods below the wide line, the silencer across the back, a machine gun and a scissor telescope on the right edge. */
function kitM1(k, { army }) {
  noseKitH(k, { lamp: 'none' }); k.at(-1.36, 1.64, 2.2, () => { k.lathe([[.3, 0], [.3, .2], [.27, .24], [.08, .24], [.08, .32], [0, .33]], { n: 18, hi: [1, 3] }) }); k.at(1.34, 1.61, 2.14, () => A.spareTrack(k, 3, A.castLink({ guides: 1, pockets: 2 }), .46, .2, { bar: false, along: 'z' }))
  // the rope: turns that lie on each other over the round nose, its two eyes at the hooks
  const top = z => 1.79 - Math.max(0, z - 2.75) * .1 - Math.max(0, z - 3.05) * 1.3
  k.one(() => { for (const [a, b, z, h, t] of [[.82, .33, 2.98, .05, .1], [.7, .27, 2.93, .13, -.14], [.88, .25, 3.02, .1, .02], [.56, .2, 2.96, .2, .3]]) k.tube(Array.from({ length: 17 }, (_, i) => { const w = i / 16 * PI * 2 + t, x = Math.cos(w) * a, q = z + Math.sin(w) * b; return [x, top(q) + h + Math.sin(w * 3 + t * 9) * .018, q] }), .04, { n: 6, m: 'metal', step: 1 }) })
  for (const s of [1, -1]) A.cable(k, [[s * .46, .93, 3.62], [s * .52, 1.2, 3.6], [s * .62, 1.5, 3.44], [s * .74, 1.78, 3.1]], { r: .042, step: 3, m: 'metal' })
  const { P2, K, KR, P3 } = C1
  k.mirror(s => {
    k.one(() => { k.at(1.88, 1.98, -2.9, () => k.rod(.032, 3.2, { m: 'metal', n: 6 })); for (const [x, y] of [[1.79, 1.86], [1.72, 1.77], [1.65, 1.68]]) k.at(x, y, -3.0, () => k.rod(.036, 2.3, { m: s > 0 ? 'trim' : 'metal', n: 6 })) }); k.one(() => { for (const z of [-2.8, -1.9, -.9, .1]) k.at(1.76, 1.84, z, () => A.brick(k, .06, .42, .07), [0, 0, -.72]) }); if (s > 0) k.at(1.72, 1.76, .3, () => A.tool(k, 'shovel', .62), [0, 0, -.72])
    flat(k, [K, KR, [1.6, 3.5, 1.08]], .5, .52, () => A.wrapMark(k, army, .3))
  })
  k.at(0, 1.3, -3.42, () => { k.lathe([[0, -.72], [.14, -.72], [.18, -.66], [.18, .66], [.14, .72], [0, .72]], { axis: 'x', m: 'main', n: 13, hi: [1, 3] }); k.one(() => { for (const x of [-.44, .44]) { k.at(x, 0, 0, () => k.lathe([[.18, -.03], [.2, -.03], [.2, .03], [.18, .03]], { axis: 'x', m: 'frame', n: 13 })); k.at(x, 0, .22, () => A.brick(k, .1, .14, .3, { m: 'frame' })) } }); k.tube([[.7, 0, 0], [.92, 0, 0], [.98, 0, -.06], [.98, 0, -.24]], .06, { n: 7, m: 'frame', step: 2 }) })
  k.mirror(() => { k.at(.42, 0, 0, () => { A.prism(k, [[-3.04, 1.02], [-3.28, .98], [-3.28, .86], [-3.04, .78]], { w: .1, b: .02 }) }); k.at(.72, .9, -3.12, () => k.lathe([[0, -.24], [.05, -.22], [.12, -.02], [.12, .1]], { axis: 'z', n: 10 })) })
  // the edge: the machine gun, the telescope
  k.at(-1.52, 3.52, .02, () => { k.one(() => { for (const a of [.45, -.45]) k.at(0, .12, 0, () => A.brick(k, .06, .34, .06, { m: 'frame' }), [a, 0, 0]) }); k.at(0, .32, 0, () => A.mg34(k)) }); k.at(-1.05, 3.3, .72, () => { k.rod(.035, .5, { axis: 'y', m: 'frame', n: 6 }); for (const s of [1, -1]) k.at(s * .035, .4, 0, () => { k.lathe([[0, 0], [.045, 0], [.045, .44], [.06, .46], [.06, .56], [0, .58]], { n: 7, m: 'frame' }) }, [0, 0, s * -.16]) })
  k.at(1.52, 3.22, -2.66, () => A.aerial(k, 1.6))
}
/** The shield that moves with the gun: a round middle like half a drum, a wide flat wing on each side of it that sweeps back beside the front of the box. Its frame is that of the gun, at y = 3.1, z = 1. */
function shieldM1(k) {
  const p = (x, y, z) => [x, y - 3.1, z - 1]
  k.mirror(() => { sheet(k, [p(.5, 3.58, 1.98), p(1.12, 3.56, .98), p(1.34, 2.19, 1.64), p(.5, 2.19, 2.5)], .05); k.one(() => { for (const [x, y, z] of [[.62, 3.44, 1.83], [1.04, 3.42, 1.16], [1.22, 2.32, 1.72], [.62, 2.32, 2.32]]) A.on(k, p(x, y, z), [.7, .32, .64], () => k.lathe([[.045, 0], [0, .045]], { n: 6 })) }) })
  k.at(0, 0, 1.12, () => { k.at(0, .48, 0, () => k.plate(Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 + i / 12 * PI; return [Math.sin(a) * .6, Math.cos(a) * .6] }), .04, { b: .012 })) })
  k.at(0, 0, 1.6, () => k.lathe([[.26, 0], [.26, .16], [.21, .2]], { axis: 'z', n: 16, hi: [1] }))
}
/** The round middle of that shield, drawn outside of coat() so that its camouflage stays smooth. */
function drumM1(k, camo) {
  const n = 14, side = (r, d) => Array.from({ length: n + 1 }, (_, i) => { const a = d * (-PI / 2 + i / n * PI); return [Math.sin(a) * r, Math.cos(a) * r] }), P = [...side(.61, 1), ...side(.56, -1)]
  k.at(0, 0, 1.12, () => castSkin(k, Array.from({ length: 7 }, (_, i) => P.map(([x, z]) => [x, -.91 + i * .235, z])), { camo, off: [4, 1, 4.12] }))
}
// Marder I on the Hotchkiss: the small French running gear and round cast nose, and on it a folded box of thin plates, pointed in front, wider than the tracks and lower towards the back; a shield with a round middle and swept wings, and a gun that reaches far past the nose. (The Marder I on the Lorraine tractor is another vehicle: leaf springs, engine in the middle, gun room at the back.)
models['de-marder-1-h39'] = { family: 'de-marder', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.bands({ width: .62, gap: 1.7, slant: .35, wave: 1.2, seed: 9 }), A.bands({ width: .5, gap: 1.82, slant: .35, wave: 1.2, seed: 9, m: 'trim', at: 1.15 })].map(l => ({ ...l, grain: .9 })), army = u.army ?? 'de'
  gearH(rig)
  rig.add('body', null, k => A.coat(k, { camo }, () => { lowerH(k); fendersH(k); wallsM1(k); insideM1(k); kitM1(k, { army }) }))
  const tur = rig.node(null, [0, 3.1, 1.0])
  rig.main = rig.add('main', tur, k => { let r; A.coat(k, { camo, off: [4, 1, 3] }, () => { shieldM1(k); r = pak40(k, { tip: 5.4 }) }); drumM1(k, camo); return r })
  return { gun: tur }
} }

// ================================================================ Marder III Ausf. M on the 38(t), Sd.Kfz. 138: engine in the middle, gun room at the very back
/** A row of rivets from a to b on a plate that looks along n. */
const row = (k, a, b, count, n, r = .04) => k.one(() => { for (let i = 0; i < count; i++) A.on(k, a.map((x, q) => x + (b[q] - x) * (count > 1 ? i / (count - 1) : 0)), n, () => k.lathe([[r, 0], [0, r * .9]], { n: 5 })) })
/** The hull of the Ausf. M: a long flat front plate, the driver's hump on its right, a level deck over the engine, boxes along it; fenders with ribs. */
export function hullM3(k) {
  A.prism(k, [[1.25, 2.47], [3.32, 1.56], [3.38, 1.46], [3.24, .78], [3.0, .7], [-3.1, .7], [-3.7, 1.0], [-4.24, 1.72], [-4.24, 1.86], [-.95, 1.86], [-.95, 2.47]], { w: 2.3, b: .045 })
  // the hump: a steep plate with the visor, a round lid of two halves on it
  A.shell(k, [A.slice([[0, .76], [.5, .76], [.52, -.75], [0, -.75]], 1.9), A.slice([[0, .56], [.47, .56], [.5, -.7], [0, -.7]], 2.5)].map(r => r.map(([x, y, z]) => [x - .62, y, z + 1.42])), { b: .05 })
  for (const [at, n, w] of [[[-.62, 2.3, 2.065], [0, .29, .957], .62], [[-1.16, 2.16, 1.42], [-1, .04, 0], .46]]) A.on(k, at, n, () => { k.plate(A.oblong(w, .24, .06), .09, { b: .035 }); k.at(0, .092, -.01, () => A.brick(k, w * .6, .02, .045, { m: 'ink' })); k.at(0, .1, .07, () => A.brick(k, w * .94, .06, .07)) })
  k.at(-.62, 2.5, 1.42, () => { k.lathe([[.41, 0], [.41, .04], [.37, .07], [0, .075]], { n: 20, hi: [1] }); k.at(0, .078, 0, () => A.brick(k, .76, .012, .03, { m: 'ink' })); k.one(() => { for (const z of [-.4, .4]) k.at(0, .05, z, () => A.brick(k, .2, .08, .12)) }) })
  // the lid over the drive, rivets round the front plate
  const g = (x, z, fn, up) => A.on(k, [x, 2.47 - (z - 1.25) * .4396, z], [0, .915, .402], fn, up)
  g(-.05, 2.86, () => { k.plate(A.oblong(1.1, .5, .07), .035, { b: .014 }); k.one(() => { for (const x of [-.42, .42]) k.at(x, .04, .25, () => A.brick(k, .16, .06, .1)) }) }); const e = z => [2.47 - (z - 1.25) * .4396, z]; row(k, [-1.06, ...e(3.2)], [1.06, ...e(3.2)], 11, [0, .915, .402]); for (const x of [1.08, -1.08]) row(k, [x, ...e(x > 0 ? 1.5 : 2.2)], [x, ...e(3.0)], x > 0 ? 7 : 4, [0, .915, .402])
  k.mirror(s => {
    // the fender: two ribs, a flap in front that bends down
    k.at(1.49, 0, 0, () => A.prism(k, [[3.1, 2.04], [3.42, 1.99], [3.64, 1.86], [3.72, 1.7], [3.68, 1.68], [3.58, 1.82], [3.38, 1.93], [3.07, 1.98], [.8, 1.8], [-.95, 1.76], [-.95, 1.82], [.8, 1.86]], { w: .68, b: 0 })); k.one(() => { for (const x of [1.36, 1.62]) k.at(x, 1.965, 1.98, () => A.brick(k, .06, .035, 2.3), [.0815, 0, 0]) }); k.at(1.49, 2.045, 3.05, () => A.brick(k, .64, .02, .08))
    // beside the engine: on the right a box that hangs over the fender, on the left a plate that runs in from the gun room, with the hole of the air intake
    if (s < 0) { k.at(1.42, 0, 0, () => A.prism(k, [[-.9, 2.45], [1.0, 2.45], [1.0, 2.05], [-.9, 2.05]], { w: .62, b: .03 })); k.at(1.2, 0, 0, () => A.prism(k, [[-.9, 2.1], [1.0, 2.1], [1.0, 1.84], [-.9, 1.8]], { w: .12, b: 0 })); row(k, [1.735, 2.24, -.2], [1.735, 2.24, .3], 3, [1, 0, 0], .025) } else {
      const p = [[1.1, -.92], [1.79, -.92], [1.3, 1.0], [1.1, 1.0]], n = [.969, 0, .247]; k.loft([{ y: 1.82, p }, { y: 2.42, p }, { y: 2.46, p: [[1.1, -.92], [1.75, -.92], [1.27, .97], [1.1, .97]], hi: true }]); row(k, [1.7, 2.465, -.8], [1.24, 2.465, .9], 6, [0, 1, 0], .03)
      A.on(k, [1.6, 2.02, -.18], n, () => { k.plate(rect(.66, .28), .02, { m: 'ink', b: 0 }); for (const z of [.15, -.15]) k.at(0, .03, z, () => A.brick(k, .7, .06, .03)) }); for (const d of [0, .07]) k.tube([[1.66 - d, 2.53, -.7], [1.2 - d, 2.53, 1.2]], .03, { n: 5, m: 'trim' })
    }
    row(k, [1.15, 1.98, 1.6], [1.15, 1.95, 1.05], 3, [1, 0, 0])
    k.at(1.0, 0, 0, () => A.prism(k, [[3.28, 1.36], [3.52, 1.3], [3.52, 1.08], [3.26, 1.0]], { w: .1, b: .02 })); A.on(k, [1.0, 1.2, 3.5], [0, 0, 1], () => A.shackle(k, { w: .2, l: .32, r: .04 }))
    // lids over the engine
    k.at(.55, 2.47, .14, () => { k.plate(rect(1.0, .98, .05), .045, { b: .018 }); k.one(() => { for (const z of [-.3, .3]) k.at(.42, .05, z, () => A.brick(k, .2, .06, .12)) }); k.at(-.3, .05, 0, () => A.handle(k, .2, .07), [0, PI / 2, 0]) })
  })
  row(k, [-1.0, 1.36, 3.37], [1.0, 1.36, 3.37], 8, [0, -.2, .98]); k.at(.55, 2.48, .98, () => { k.plate(rect(1.0, .44, .05), .04, { b: .015 }) })
}
const C3 = { K: [1.75, 2.46, -1.5], T: [1.2, 3.86, -2.1], U: [1.2, 3.88, -2.45], R: [1.32, 3.58, -3.7], S: [1.41, 3.33, -4.03], B: [1.75, 2.46, -4.32], I: [1.15, 2.46, -.86], J: [.62, 3.84, -1.5] }
/** The gun room: straight plates below, above them walls that lean in, two front plates folded back from the shield, open on top and low behind. */
export function wallsM3(k, th = .06) {
  const { K, T, U, R, S, B, I, J } = C3
  k.at(0, 1.77, -2.63, () => k.plate(rect(3.5, 3.36), .06, { m: 'main', b: 0 }))
  k.mirror(s => {
    sheet(k, [[1.79, 1.76, -.92], [1.79, 1.76, -4.34], [1.79, 2.47, -4.34], [1.79, 2.47, -.92]], th); sheet(k, [[1.79, 1.76, -.92], [1.79, 2.47, -.92], [1.1, 2.47, -.92], [1.1, 1.76, -.92]], th); k.at(0, 2.42, 0, () => k.plate([[1.05, -.9], [1.78, -.9], [1.78, -1.58], [1.2, -1.0]], .05, { b: .015 }))
    sheet(k, [K, B, S, R, U, T], th); sheet(k, [K, T, J, I], th)
    // rivets along every joint
    const L = [1, .39, 0], F = [.63, .5, .59]; row(k, [1.79, 2.4, -1.0], [1.79, 2.4, -4.26], 14, [1, 0, 0]); row(k, [1.79, 1.83, -1.0], [1.79, 1.83, -4.26], 12, [1, 0, 0]); row(k, [1.72, 2.54, -1.64], [1.72, 2.54, -4.2], 11, L); row(k, [1.68, 2.62, -1.68], [1.21, 3.8, -2.2], 8, L); row(k, [1.66, 2.6, -1.48], [1.2, 3.78, -1.98], 8, F)
    row(k, [1.38, 3.36, -3.92], [1.24, 3.74, -2.9], 4, L)
    // the low back with a flap folded over it
    sheet(k, [[1.79, 1.76, -4.34], [1.79, 2.47, -4.34], [0, 2.47, -4.34], [0, 1.76, -4.34]], th); sheet(k, [B, [1.6, 2.86, -4.2], [0, 2.86, -4.2], [0, 2.46, -4.32]], th); row(k, [.3, 2.4, -4.35], [1.6, 2.4, -4.35], 5, [0, 0, -1])
  })
}
/** What stands in the gun room: a chequered floor, racks for rounds, the gunner's seat, the carriage of the gun. */
function insideM3(k) {
  k.at(0, 1.83, -2.7, () => k.plate(rect(3.4, 3.1), .03, { m: 'frame', b: 0 })); k.at(0, 1.86, -1.8, () => k.lathe([[.62, 0], [.62, .1], [.5, .16], [0, .16]], { n: 18, hi: [1] })); k.mirror(() => k.at(.4, 0, 0, () => A.prism(k, [[-2.4, 1.95], [-1.3, 1.95], [-1.45, 2.8], [-1.62, 3.08], [-1.86, 3.08], [-2.1, 2.6]], { w: .09, b: .02 })))
  k.mirror(s => { for (const z of [-3.2, -3.62, -4.0]) k.at(1.42, 1.86, z, () => { k.lathe([[.14, 0], [.14, .6], [.12, .66], [.09, .72], [.09, .86], [.02, 1.12], [0, 1.12]], { n: 10, m: s > 0 ? 'metal' : 'main', hi: [3] }) }); k.at(1.42, 2.4, -3.6, () => A.brick(k, .4, .08, 1.2, { m: 'frame' })); if (s < 0) k.at(1.36, 1.86, -2.5, () => A.bin(k, .56, .56, .72, { straps: 0 })) })
  k.at(.86, 1.86, -2.62, () => { k.rod(.05, .44, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .44, 0, () => k.lathe([[.2, 0], [.22, .03], [.2, .09], [0, .1]], { n: 12, m: 'trim' })) })
}
/** On the outside: links on the front, the prop for the barrel, slats and the pipe on the right, the perforated silencer at the back, the rail over the open roof. */
function kitM3(k, { army }) {
  const link = A.castLink({ guides: 1, pockets: 2 }), g = (x, z, fn, up) => A.on(k, [x, 2.47 - (z - 1.25) * .4396, z], [0, .915, .402], fn, up)
  g(.86, 2.3, () => A.spareTrack(k, 9, link, .4, .18, { bar: false, along: 'z' })); A.on(k, [0, 1.12, 3.33], [0, -.2, .98], () => { A.spareTrack(k, 8, link, .42, .18, { bar: false }); k.at(0, .18, .02, () => A.brick(k, 1.6, .05, .06)) })
  // the prop: a post on two webs, a level bar beside it, a fork for the barrel
  k.at(.0, 2.47, 1.02, () => { k.at(0, .03, 0, () => A.brick(k, .62, .06, .2)); A.prism(k, [[-.07, .05], [.07, .05], [.05, .4], [-.05, .4]], { w: .2, b: .02 }); k.mirror(() => sheet(k, [[.09, .05, .02], [.3, .05, .02], [.09, .36, .02]], .035)); k.lathe([[.08, .3], [.07, .56], [.1, .58], [.1, .64], [.06, .66]], { n: 9, hi: [2] }); for (const y of [.12]) k.at(.3, y, .05, () => k.rod(.035, .85, { axis: 'x', m: 'metal', n: 6 })); k.tube([[-.18, .92, 0], [-.19, .78, 0], [-.13, .66, 0], [0, .61, 0], [.13, .66, 0], [.19, .78, 0], [.18, .92, 0]], .05, { n: 6, step: 2 }) })
  A.on(k, [-1.8, 2.13, -1.72], [-1, 0, 0], () => { k.plate(rect(1.7, .5), .02, { m: 'ink', b: 0 }); for (const z of [-.2, -.07, .06, .19]) k.at(0, .03, z, () => k.box(1.74, .1, .085, { b: .025 }), [-.3, 0, 0]); for (const x of [-.87, .87]) k.at(x, .02, 0, () => A.brick(k, .06, .1, .54)) })
  k.tube([[-1.8, 1.92, -2.5], [-1.92, 1.9, -2.7], [-1.92, 1.92, -3.4], [-1.92, 1.96, -4.3], [-1.8, 2.0, -4.56], [-1.2, 2.02, -4.62], [-.7, 2.02, -4.62]], .085, { n: 8, m: 'frame', step: 3 })
  k.at(0, 2.04, -4.64, () => { k.lathe([[0, -.7], [.18, -.7], [.22, -.64], [.22, .56], [.18, .62], [0, .62]], { axis: 'x', n: 14, m: 'main', hi: [1, 3] }); k.one(() => { for (let r = 0; r < 4; r++) { const a = -.5 + r * .55; for (let i = 0; i < 9; i++) k.at(-.54 + i * .13, Math.cos(a) * .222, -Math.sin(a) * .222, () => k.at(0, 0, 0, () => k.lathe([[.036, 0], [0, .006]], { n: 5, m: 'ink' }), [-a, 0, 0])) } }); k.tube([[.6, -.02, 0], [.86, -.02, 0], [.94, -.04, -.08]], .06, { n: 7, m: 'frame', step: 2 }); k.mirror(() => k.at(.42, -.02, .16, () => A.brick(k, .1, .18, .3, { m: 'frame' }))) }); A.on(k, [0, 1.42, -4.02], [0, -.55, -.83], () => { k.lathe([[.24, 0], [.24, .04], [.1, .07], [0, .07]], { n: 16, hi: [1] }); k.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI * 2; return [Math.cos(a) * .72, .05, Math.sin(a) * .26] }), .036, { n: 5, m: 'metal', step: 1 }) })
  // the rail over the roof, the aerial, tools
  k.tube([[-1.17, 3.78, -2.5], [-1.17, 4.1, -2.52], [-1.05, 4.18, -2.52], [0, 4.2, -2.52], [1.05, 4.18, -2.52], [1.17, 4.1, -2.52], [1.17, 3.78, -2.5]], .048, { n: 6, step: 2 })
  A.on(k, [-1.33, 3.52, -2.62], [-1, .39, 0], () => A.brick(k, .14, .16, .16)); k.at(-1.45, 3.48, -2.62, () => A.aerial(k, 1.7)); k.at(1.5, 1.99, 2.1, () => A.tool(k, 'shovel', .8), [.08, 0, 0]); k.at(-1.7, 1.93, 1.5, () => A.tool(k, 'bar', .8), [.08, 0, 0])
  k.at(1.5, 1.97, 1.42, () => { k.box(.5, .3, .7, { b: .03, foot: true }); k.one(() => { for (let i = 0; i < 5; i++) for (const y of [.09, .17, .25]) A.on(k, [.253, y - .02, -.26 + i * .13], [1, 0, 0], () => k.lathe([[.03, 0], [0, .006]], { n: 5, m: 'ink' })) }) }, [.06, 0, 0])
  k.at(1.3, 2.03, 2.86, () => A.notek(k)); k.mirror(s => { A.on(k, [1.56, 2.95, -3.1], [1, .39, 0], () => A.wrapMark(k, army, .3)) }); k.mirror(() => { A.on(k, [.8, 1.24, -3.98], [0, -.6, -.8], () => A.shackle(k, { w: .2, l: .34, r: .04 })); k.at(1.49, 0, 0, () => A.prism(k, [[-4.36, 1.76], [-4.42, 1.4], [-4.38, 1.4], [-4.3, 1.74]], { w: .56, b: 0 })) })
}
/** The shield that turns with the gun: two leaning plates that slide behind the front of the gun room, a round cut for the barrel. Its frame is that of the gun, at y = 3.24, z = -1.7. */
function shieldM3(k) {
  const p = (x, y, z) => [x, y - 3.24, z + 1.7]
  k.mirror(s => { sheet(k, [p(.24, 2.56, -.44), p(1.1, 2.5, -.95), p(.62, 3.79, -1.5), p(.24, 3.82, -1.06)], .05); if (s > 0) A.on(k, p(.52, 3.42, -1.04), [.5, .42, .75], () => { k.plate(rect(.2, .26, .02), .035, { b: .012 }); k.at(0, .04, 0, () => A.brick(k, .11, .01, .15, { m: 'ink' })) }) })
  sheet(k, [p(.24, 3.6, -.95), p(-.24, 3.6, -.95), p(-.24, 3.82, -1.06), p(.24, 3.82, -1.06)], .05); sheet(k, [p(.24, 2.56, -.44), p(-.24, 2.56, -.44), p(-.24, 2.76, -.54), p(.24, 2.76, -.54)], .05)
  k.at(0, 0, .72, () => k.lathe([[.24, -.1], [.27, -.1], [.27, .05], [.22, .08]], { axis: 'z', n: 16, hi: [2] })); for (const x of [.55, .95]) k.mirror(() => A.on(k, p(x, 2.62, -.64 - (x - .55) * .6), [.4, .4, .8], () => A.handle(k, .14, .07)))
}
// Marder III Ausf. M: gun and open gun room at the very back, so the long flat front lies empty but for the driver's hump on the right and the prop for the barrel; four large wheels on leaf springs, the drive wheel high in front, rows of rivets, a perforated silencer behind.
models['de-marder-3-m'] = { family: 'de-marder', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.patches({ size: 1.25, cover: .36, seed: 14, long: 1.5 }), A.patches({ size: 1.3, cover: .27, seed: 45, long: 1.3, m: 'trim' })], army = u.army ?? 'de'
  gear38(rig, { sprocket: [3.17, 1.28, .5], idler: [-3.31, .94, .44], wheel: (k, r) => wheel38(k, r, { rim: 32, hub: 16, bolt: .024, cap: .34 }) })
  rig.add('body', null, k => A.coat(k, { camo }, () => { hullM3(k); wallsM3(k); insideM3(k); kitM3(k, { army }) }))
  const tur = rig.node(null, [0, 3.24, -1.7])
  rig.main = rig.add('main', tur, k => { let r; A.coat(k, { camo, off: [9, 3.4, 6] }, () => { shieldM3(k); r = pak40(k, { tip: 5.05 }) }); return r })
  return { gun: tur }
} }
