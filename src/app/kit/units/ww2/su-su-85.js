// The gun carriers on the hull of the T-34 with a fighting room in front: SU-85, and the parts for SU-122 and SU-100.
// Metres inside real(k, ...), the frame of su-t-34.js: +X left, +Z front, y = 0 the ground. Measured with cameras fitted to four photographs and from the side view of the wartime manual.
import * as A from './armour.js'
import { M, box, brick, kit, painted, panel, pipe, put, real, rivets, seam, bent } from './rolling.js'
import { oval } from '../../shape.js'
import { skin } from '../../forms.js'
import { GREEN, T34, flatStar, spareLinks, t34Back, t34Deck, t34Drum, t34Gear, t34Guards, t34Hatch, t34Number, t34Rail, t34Tub, towHook } from './su-t-34.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

/** The fighting room: roof, its half width in front, the front plate (it runs in one piece from the nose to the roof, 50 degrees), the back wall. */
export const SU = { roof: 1.93, front: 1.164, back: -.08, foot: -.2, lean: .364, slope: 1.19 }
/** A place on the front plate and on the side wall (20 degrees), for put(). d: how far out. */
export const suFront = (x, y, d = 0) => [[x, y + d * .766, 2.12 - (y - 1.127) * SU.slope + d * .643], [0, .766, .643]]
export const suSide = (s, y, z, d = 0) => [[s * (T34.out - (y - T34.shelf) * SU.lean + d * .94), y + d * .342, z], [s * .94, .342, 0]]
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up), X = y => T34.out - (y - T34.shelf) * SU.lean, Z = y => suFront(0, y)[0][2]
/** The corners of a side wall for A.onWall. */
export const suWall = s => [[s * T34.out, T34.shelf, Z(T34.shelf)], [s * T34.out, T34.shelf, SU.foot], [s * X(SU.roof), SU.roof, SU.back], [s * X(SU.roof), SU.roof, SU.front]]

/** Tub, gear housings and the sloped back half of the hull. */
export function suHull(k) {
  t34Tub(k, { front: [[2.535, .778], [2.12, 1.127]], beam: [[2.46, .846], [2.545, .8], [2.6, .74], [2.59, .7], [2.5, .64], [2.36, .64]] })
  A.prism(k, [[-.1, T34.shelf, T34.out], [-.1, T34.roof, T34.half], [T34.back, T34.roof, T34.half], [-2.725, T34.shelf, T34.out]], { b: .012 })
}
/** The walls of the fighting room. pit: the round notch at the front edge of the roof for the panorama sight, [x, radius]. Returns the ids of the left and the right wall, for numbers. */
export function suRoom(k, { pit = [.51, .21] } = {}) {
  const { roof: H, front: F, back: B } = SU, x = X(H), [px, r] = pit ?? [], N = 9, cut = pit ? Array.from({ length: N }, (_, i) => PI * i / (N - 1)) : [], ids = {}
  // front: the notch dips into it; roof: the notch goes back into it
  panel(k, [suFront(-T34.out, T34.shelf)[0], suFront(T34.out, T34.shelf)[0], [x, H, F], ...cut.map(a => { const c = Math.cos(a), y = H - Math.sin(a) * r / SU.slope; return [px + c * r, y, Z(y)] }), [-x, H, F]], { out: [0, .77, .64], th: .045, hi: [1] })
  panel(k, [[x, H, F], ...cut.map(a => [px + Math.cos(a) * r, H, F - Math.sin(a) * r]), [-x, H, F], [-x, H, B], [x, H, B]], { out: [0, 1, 0], th: .02, hi: [0, N] })
  if (pit) {
    k.one(() => { A.begin(k, 'main'); const n = 14, y0 = H - r / SU.slope, top = a => (Math.cos(a) > 0 ? H - Math.cos(a) * r / SU.slope : H), P = (a, y) => [px + Math.sin(a) * r, y, F + Math.cos(a) * r]; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, m = (a + b) / 2; k.quad(P(b, y0), P(a, y0), P(a, top(a)), P(b, top(b)), [-Math.sin(m), 0, -Math.cos(m)]) } })
    k.at(px, H - r / SU.slope - .001, F, () => k.lathe([[r, 0], [0, .001]], { n: 14, m: 'frame' }))
  }
  for (const s of [1, -1]) {
    const [a, b, c, d] = suWall(s), P = s > 0 ? [a, b, c, d] : [d, c, b, a]; ids[s] = panel(k, P, { out: [s, .3, 0], th: .045, hi: s > 0 ? [2, 3] : [0, 3] }).id
    // the plug of a pistol port, a bar for riders, the weld
    at(k, suSide(s, 1.75, 1.06), () => k.lathe([[.05, 0], [.05, .012], [.04, .03], [.016, .075], [0, .078]], { n: 12, hi: [1] }))
    const q = (z, h) => suSide(s, 1.47, z, h)[0]; pipe(k, [q(.8, 0), q(.79, .045), q(.75, .058), q(.22, .058), q(.18, .045), q(.17, 0)], .012, 'main', 6)
  }
  panel(k, [[-x, H, B], [x, H, B], [X(1.5), 1.5, -.145], [T34.out, T34.shelf, SU.foot], [-T34.out, T34.shelf, SU.foot], [-X(1.5), 1.5, -.145]], { out: [0, .1, -1], th: .02, hi: [0] })
  return ids
}
/** The driver's place in the front plate: his hatch, the strip below, the plug of a pistol port in its square frame above, a round plug on the other side. */
export function suDriver(k, { x = .64 } = {}) {
  t34Hatch(k, suFront(x, 1.405)); at(k, suFront(x, 1.17), () => box(k, .62, .036, .03, { b: .008 }))
  at(k, suFront(.79, 1.765), () => { k.plate(A.oblong(.2, .23, .025), .022, { b: .006 }); k.at(0, .02, -.01, () => k.lathe([[.066, 0], [.06, .012], [.044, .014], [.042, .034], [.026, .05], [0, .054]], { n: 14, soft: false, hi: [1] })) })
  at(k, suFront(-.92, 1.6), () => { k.lathe([[.05, 0], [.05, .008], [.02, .012], [.018, .02], [0, .02]], { n: 12 }) })
}
/** Rounded mudguards in front, the shelf and the flaps at the back. */
export function suGuards(k) {
  t34Guards(k, { front: false }); const L = [[2.985, .78], [2.945, .89], [2.86, .99], [2.74, 1.07], [2.58, 1.12], [2.4, 1.137], [2.08, 1.139]]
  k.mirror(() => {
    bent(k, L, .905, 1.5, .014, { soft: true, inner: 'frame' })
    panel(k, [...L.map(([z, y]) => [.912, y - .004, z]), [.912, 1.12, 2.15], [.912, .9, 2.52], [.912, .8, 2.9]], { out: [-1, 0, 0], th: .012 })
    k.one(() => { for (const x of [.98, 1.12, 1.26, 1.4]) k.at(x, 1.14, 2.2, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) })
  })
}
/** Hooks, pegs and seven spare links on the front plate below the gun. */
export function suNose(k, { spare = 7 } = {}) {
  for (const s of [1, -1]) { at(k, suFront(s * .78, .98), () => towHook(k)); at(k, suFront(s * .8, 1.1), () => box(k, .09, .06, .05, { b: .01 })) }
  if (spare) at(k, suFront(-.05, .957), () => spareLinks(k, spare)); rivets(k, suFront(-1.24, 1.135)[0], suFront(-.94, 1.135)[0], 4, [0, .766, .643], .014); rivets(k, suFront(.94, 1.135)[0], suFront(1.24, 1.135)[0], 4, [0, .766, .643], .014)
}
/** The look-out of the commander: a low dome that fills the right front corner of the roof, with a tall periscope and two turning ones. */
export function suDome(k, { x = -.68, z = .83 } = {}) {
  k.at(x, SU.roof, z, () => {
    const o = (w, l, r) => A.oblong(w, l, r, 5); k.loft([{ y: -.05, p: o(.66, .68, .22) }, { y: .035, p: o(.655, .675, .22) }, { y: .1, p: o(.6, .62, .24) }, { y: .135, p: o(.5, .52, .24) }, { y: .15, p: o(.36, .38, .18) }], { soft: true })
    k.at(.02, .148, -.06, () => { k.lathe([[.21, 0], [.21, .014], [.195, .022], [0, .026]], { n: 24, hi: [1] }); seam(k, [-.19, .024, .03], [.19, .024, .03], [0, 1, 0], .01) })
    k.at(-.09, .14, .17, () => { k.lathe([[.085, 0], [.085, .03], [.064, .036], [.062, .19], [.054, .22], [.034, .235], [0, .238]], { n: 14, hi: [1] }); k.at(0, .15, .058, () => k.plate(oval(.026, .045, 10), .008, { m: 'ink', b: 0 }), [PI / 2, 0, 0]) })
    k.at(.14, .13, .17, () => scope(k)); k.at(.13, .155, -.12, () => scope(k), [0, PI * .8, 0], .8)
  })
}
/** A periscope under a square armoured hood. */
export const scope = k => { k.lathe([[.1, 0], [.1, .014], [.085, .02], [0, .02]], { n: 14, hi: [1] }); for (const s of [1, -1]) k.at(s * .072, .055, 0, () => box(k, .022, .075, .13, { b: .005 })); k.at(0, .095, .005, () => box(k, .17, .016, .15, { b: .005 })); k.at(0, .055, .0, () => box(k, .11, .07, .1, { m: 'frame', b: 0 })); k.at(0, .055, .052, () => brick(k, .1, .05, .006, { m: 'glass' })) }
/** What lies on the roof: the lid over the panorama sight, the two lids at the back and the door below them in the back wall, periscopes. */
export function suRoof(k) {
  const H = SU.roof; k.at(.5, H, .655, () => { k.plate(A.oblong(.5, .56, .03), .022, { b: .006 }); for (const z of [-.17, .17]) k.at(.25, .022, z, () => { box(k, .07, .03, .09, { b: .006 }) }); k.at(.272, .02, 0, () => k.rod(.014, .5, { axis: 'z', m: 'metal', n: 6 })); k.at(-.1, .022, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .26, .08), [1, 0, 0])) })
  k.at(.0, H, .13, () => { k.plate(A.oblong(.78, .38, .03), .022, { b: .006 }); seam(k, [0, .022, -.18], [0, .022, .18], [0, 1, 0], .012); for (const s of [1, -1]) { for (const z of [-.1, .1]) k.at(s * .39, .02, z, () => box(k, .09, .03, .06, { b: .006 })); k.at(s * .12, .022, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .22, .07), [1, 0, 0])) } })
  k.at(.86, H, .93, () => scope(k)); k.at(-.8, H, .1, () => scope(k), [0, PI, 0])
  put(k, [0, 1.8, -.105], [0, .16, -.987], () => { k.plate(A.oblong(.74, .17, .02), .018, { b: .005 }); for (const x of [-.22, .22]) k.at(x, .02, -.09, () => box(k, .1, .03, .05, { b: .006 })) })
}
/** On the mudguards: the tool box on the left with the lamp and the horn before it, the towing cable and a rolled sheet on the right. */
export function suStowage(k) {
  kit(k, [1.385, 1.14, .98], [0, 1, 0], () => A.bin(k, .19 * M, .2 * M, 1.22 * M, { straps: 0, lidH: .06 })); k.one(() => { for (const z of [.56, 1.38]) k.at(1.483, 1.29, z, () => box(k, .014, .07, .045, { m: 'frame', b: 0 })) })
  put(k, suSide(1, 1.5, 1.6)[0], [0, 1, 0], () => box(k, .1, .03, .06, { b: .006 })); k.at(1.235, 1.545, 1.62, () => { k.lathe([[0, -.1], [.05, -.085], [.095, -.01], [.11, .02], [.118, .025], [.118, .05], [.1, .054]], { axis: 'z', n: 18, hi: [4] }); k.lathe([[.1, .05], [.06, .058], [0, .062]], { axis: 'z', n: 16, m: 'glass' }) })
  k.at(1.36, 1.27, 1.68, () => { k.lathe([[0, -.1], [.045, -.09], [.05, 0], [.075, .02], [.08, .05], [.062, .06], [0, .056]], { axis: 'z', n: 14, hi: [4] }); k.at(0, -.09, -.02, () => box(k, .06, .1, .05, { b: .008 })) })
  A.cable(k, [[-1.4, 1.165, 2.0], [-1.43, 1.165, 1.4], [-1.42, 1.165, .5], [-1.43, 1.165, -.5], [-1.41, 1.165, -1.6]], { r: .02, eyes: false, step: 2 }); for (const [z, d] of [[2, 1], [-1.6, -1]]) k.at(-1.405, 1.17, z + d * .1, () => k.tube([[0, 0, -d * .12], [.045, 0, -d * .02], [.03, 0, d * .06], [-.03, 0, d * .06], [-.045, 0, -d * .02], [0, 0, -d * .12]], .016, { n: 5, m: 'metal', step: 2 })); k.one(() => { for (const z of [1.5, .3, -.9]) k.at(-1.42, 1.17, z, () => box(k, .09, .05, .035, { b: 0 })) })
  // a long saw in its flat case on the right wall
  at(k, suSide(-1, 1.24, .45), () => k.plate([[-.6, -.045], [.6, -.045], [.6, .03], [.4, .06], [-.4, .06], [-.6, .03]], .028, { m: 'frame', b: .006 }))
}

/** The bolted frame of the D-5S gun on the front plate and the fixed cast ring behind the moving part. x: the middle of the gun, y: its bore. */
export function mountD5S(k, { x = -.16, y = 1.6 } = {}) {
  const c = 1.475, P = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return [Math.cos(a) * .54, -Math.sin(a) * .54] }), hi = (1.915 - c) / .643
  at(k, suFront(x, c), () => {
    k.plate([[.47, hi], [.54, hi * .5], ...P, [-.54, hi * .5], [-.47, hi]], .024, { b: .006 }); k.at(0, .0245, -.03, () => k.plate(oval(.465, .5, 26), .002, { m: 'ink', b: 0 }))
    k.one(() => { for (let i = 0; i <= 10; i++) { const a = (i + .5) / 11 * PI; k.at(Math.cos(a) * .505, .024, -Math.sin(a) * .505, () => k.lathe([[.021, 0], [.021, .014], [0, .018]], { n: 6 })) } for (const s of [1, -1]) for (const v of [.12, .28, .44, .58]) k.at(s * (.505 - v * .06), .024, v, () => k.lathe([[.021, 0], [.021, .014], [0, .018]], { n: 6 })) })
  })
  // the casting grows out of the plate and the edge of the roof and ends in a ring inside the moving part
  const R = (w, up, low, z) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * PI * 2, c = Math.cos(a), v = y + c * (c > 0 ? up : low); return [x + Math.sin(a) * w, v, z ?? Z(v) - .01] })
  skin(k, [R(.475, .33, .36), R(.462, .335, .36).map(p => [p[0], p[1], p[2] + .09]), R(.43, .34, .35, 1.6).map(p => [p[0], p[1], Math.max(p[2], Z(p[1]) + .02)]), R(.385, .325, .33, 1.86).map(p => [p[0], p[1], Math.max(p[2], Z(p[1]) - .05)])], { soft: true })
}
/** The D-5S gun, 85 mm, with its round cast shield, the visor over it and the bolted flange. y = 0 is the bore, z = 0 the pivot (z = 1.5 on the hull); tip: where the barrel ends. */
export function gunD5S(k, { tip = 3.55, visor = true } = {}) {
  k.at(0, 0, 0, () => { k.lathe([[.38, .24], [.408, .25], [.413, .34], [.41, .46], [.402, .58], [.383, .7], [.345, .8], [.29, .865], [.24, .89], [.2, .9]], { axis: 'z', n: 32, soft: true }); k.lathe([[.4, .252], [.3, .254]].reverse(), { axis: 'z', n: 24, m: 'ink' }) }, [0, 0, 0], [1, .9, 1])
  k.lathe([[.215, .87], [.215, .935], [.205, .945], [.12, .945], [.12, .99], [.106, 1.0], [.08, 1.0]], { axis: 'z', n: 26, hi: [1, 4] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .17, Math.cos(a) * .17, .945, () => k.lathe([[.022, 0], [.022, .016], [0, .022]], { axis: 'z', n: 6 })), PI / 6))
  if (visor) { const V = (z, r, a1, y1) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12 * 2 - 1) * a1; return [Math.sin(a) * r, Math.cos(a) * r * .9 + y1, z] }), P = [V(.27, .418, 1.1, .002), V(.5, .424, 1.32, .004), V(.68, .43, 1.36, .004), V(.8, .432, 1.2, .002)]
    k.one(() => { const f = (th, out, m) => { A.begin(k, m); for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) { const q = [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]].map(([a, b, c]) => { const l = Math.hypot(a, b); return [a + a / l * th, b + b / l * th, c] }), n = q.map(([a, b]) => { const l = Math.hypot(a, b) * out; return [a / l, b / l, 0] }); if (out < 0) { q.reverse(); n.reverse() } k.quad(...q, n) } }; f(.018, 1, 'main'); f(.0, -1, 'frame'); for (const i of [3, 0]) { A.begin(k, 'main'); for (let j = 0; j < 12; j++) { const e = ([a, b, c], t) => { const l = Math.hypot(a, b); return [a + a / l * t, b + b / l * t, c] }, q = [e(P[i][j], 0), e(P[i][j + 1], 0), e(P[i][j + 1], .018), e(P[i][j], .018)]; if (i) q.reverse(); k.quad(...q, [0, 0, i ? 1 : -1]) } } })
    k.at(0, .318, .86, () => pipe(k, [[-.03, 0, 0], [-.03, .05, .01], [.03, .05, .01], [.03, 0, 0]], .012, 'main', 5)) }
  put(k, [.31, .2, .645], [.8, .42, .4], () => { k.lathe([[.036, -.02], [.034, .012], [.024, .014]], { n: 12 }); k.lathe([[.024, .013], [0, .014]], { n: 10, m: 'ink' }) })
  k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.95, .098], [1.3, .096], [2.2, .083], [tip - .16, .066], [tip - .155, .069], [tip, .069]], { n: 18, bore: .0425 }))
}

/** SU-85 of the Uralmash works, spring and summer 1944: the hull of the T-34 with a flat-roofed fighting room in front, one plate from the nose to the roof, the long 85 mm gun in a round shield right of the middle, a low dome in the right corner. */
models['su-su-85-d5s'] = { family: 'su-su-85', real: true, paint: GREEN, build(rig) {
  t34Gear(rig); let ids
  rig.add('body', null, k => {
    real(k, () => {
      suHull(k); suGuards(k); ids = suRoom(k); suDriver(k); suNose(k); suDome(k); suRoof(k); mountD5S(k); t34Deck(k); t34Back(k); suStowage(k)
      for (const s of [1, -1]) t34Drum(k, s, -.36); t34Drum(k, 1, -1.4); t34Drum(k, -1, -1.4)
      for (const s of [1, -1]) A.onWall(k, suWall(s), .84, .7, () => painted(k, ids[s], () => flatStar(k, .125)))
    })
    for (const s of [1, -1]) t34Number(k, '1021', suWall(s), [.5, .7], .235, { s, on: ids[s], wide: .105 * M, w: .034 * M, gap: .034 * M })
  })
  const g = rig.node(null, [-.16 * M, 1.6 * M, 1.5 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gunD5S(k))), mouth: [[0, 0, 3.55 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
} }
