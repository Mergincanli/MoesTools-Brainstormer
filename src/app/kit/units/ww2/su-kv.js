// The KV family: hull, running gear, turrets and guns of the Soviet heavy tanks of 1940 to 1943.
// Everything is in METRES inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 the middle of the 6.75 m long hull. Measured from the section in a wartime British report and from photographs.
import * as A from './armour.js'
import { M, beam, bent, box, kit, panel, pipe, put, real, rivets, seam } from './rolling.js'
import { both, rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import { wrapFigures } from './us-sherman.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })

/** The Soviet green 4BO, light enough to read, a little bluish. */
export const GREEN = { main: '#65745a', frame: '#434a42', trim: '#a08a5c', panel: '#a83a2a', metal: '#8b897e', rubber: '#3a3a39', glow: '#ffd27a', accent: '#f1efe4', ink: '#12140f', glass: '#b6d0d2' }

// ================================================================ small things
/** One bolt head on a surface, Y out of it. */
export const bolt = (k, r = .016, m = 'main') => k.lathe([[r, 0], [r * .9, r * .7], [0, r * .8]], { n: 6, m })
/** n bolt heads in a circle of radius R on a surface. */
export const boltRing = (k, n, R, r = .016, from = 0, m = 'main') => k.one(() => ring(n, a => k.at(Math.sin(a) * R, 0, Math.cos(a) * R, () => bolt(k, r, m)), from))
/** A flat dark patch on a surface: Y points out of it. */
export const dark = (k, w, l, m = 'ink') => { A.begin(k, m); k.quad([-w / 2, .003, l / 2], [w / 2, .003, l / 2], [w / 2, .003, -l / 2], [-w / 2, .003, -l / 2], [0, 1, 0]) }
/** A low ridge along X, w wide, l long, h high: 6 triangles. */
export const ridge = (k, w, l, h, m = 'metal') => { A.begin(k, m); const a = w / 2, b = l / 2, c = a * .95, e = l * .18; k.quad([-a, 0, b], [a, 0, b], [c, h, e], [-c, h, e]); k.quad([a, 0, -b], [-a, 0, -b], [-c, h, -e], [c, h, -e]); k.quad([-c, h, e], [c, h, e], [c, h, -e], [-c, h, -e]); k.tri([a, 0, b], [a, 0, -b], [c, h, 0]); k.tri([-a, 0, -b], [-a, 0, b], [-c, h, 0]) }

// ================================================================ the running gear
/** The two links of the KV track, in turn: one with the tall horn, one cast in two halves with a low hump. Three lips in a zigzag, open windows between them, a narrow wing at each end. */
export const kvLinks = [true, false].map(horned => k => real(k, () => {
  const Q = (m, list) => { A.begin(k, m); for (const [x, y, z, w, l] of list) k.quad([x - w / 2, y, z + l / 2], [x + w / 2, y, z + l / 2], [x + w / 2, y, z - l / 2], [x - w / 2, y, z - l / 2], [0, 1, 0]) }
  // the body with its two wings: faces, ends, inner side
  A.begin(k, 'frame'); const a = .235, w = .345, y1 = .018, y0 = -.018, z = .075, c = .05
  k.quad([-a, y1, z], [a, y1, z], [a, y1, -z], [-a, y1, -z]); k.quad([-w, y0, -c], [w, y0, -c], [w, y0, c], [-w, y0, c]); k.quad([-a, y0, z], [a, y0, z], [a, y1, z], [-a, y1, z]); k.quad([a, y0, -z], [-a, y0, -z], [-a, y1, -z], [a, y1, -z])
  for (const s of [1, -1]) { const P = [[s * a, y1 - .004, c], [s * w, y1 - .004, c], [s * w, y1 - .004, -c], [s * a, y1 - .004, -c]]; k.quad(...(s > 0 ? P : P.reverse()), [0, 1, 0]); const E = [[s * w, y0, c], [s * w, y0, -c], [s * w, y1, -c], [s * w, y1, c]]; k.quad(...(s > 0 ? E : E.reverse()), [s, 0, 0]) }
  k.quad([a, y0, z], [a, y0, -z], [a, y1, -z], [a, y1, z])
  for (const s of [1, -1]) k.at(s * .165, .016, .056, () => ridge(k, .2, .034, .012)); k.at(0, .016, -.055, () => ridge(k, .14, .034, .012)); A.begin(k, 'metal'); k.quad([.25, -.022, -.036], [.25, -.022, -.076], [.25, .022, -.076], [.25, .022, -.036], [1, 0, 0]); k.quad([.232, .022, -.036], [.25, .022, -.036], [.25, .022, -.076], [.232, .022, -.076], [0, 1, 0])
  Q('ink', [[.168, .0195, -.012, .06, .082], [-.168, .0195, -.012, .06, .082], [0, .0195, .012, .09, .07]])
  const [p, q, r, h] = horned ? [.032, .052, .022, .125] : [.034, .046, .026, .055]; A.begin(k, 'frame')
  for (const s of [1, -1]) { const S = [[s * p, y0, q], [s * p, y0, -q], [s * p * .5, -h, -r], [s * p * .5, -h, r]], F = [[-p, y0, s * q], [p, y0, s * q], [p * .5, -h, s * r], [-p * .5, -h, s * r]]; k.quad(...(s > 0 ? S.reverse() : S)); k.quad(...(s > 0 ? F.reverse() : F)) } k.quad([-p * .5, -h, r], [-p * .5, -h, -r], [p * .5, -h, -r], [p * .5, -h, r], [0, -1, 0])
}))
/** Upright ribs between hub and rim: from radius r0 (x0 high) to r1 (x1 high), foot at x, th thick. */
export const vanes = (k, n, [r0, x0], [r1, x1], x, th = .018, from = 0) => k.one(() => ring(n, a => k.at(0, 0, 0, () => { const t = th / 2; A.begin(k); k.quad([x, r0, t], [x0, r0, t], [x1, r1, t], [x, r1, t], [0, 0, 1]); k.quad([x, r1, -t], [x1, r1, -t], [x0, r0, -t], [x, r0, -t], [0, 0, -1]); k.quad([x0, r0, t], [x0, r0, -t], [x1, r1, -t], [x1, r1, t], [1, 0, 0]) }, [a, 0, 0]), from))
/** n round dark holes on the circle R of a wheel, each r wide, at x. */
export const holes = (k, n, R, r, x, from = 0, sides = 9) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, .003], [0, .003]], { m: 'ink', n: sides })), from))
/**
 * A road wheel of the KV: two steel-rimmed discs with a gap for the horns, the rubber lies inside round the hub. kind:
 *   'ribs'  cast, sixteen ribs from the hub to the rim (1942)
 *   'star'  cast, eight broad spokes with deep hollows between them (1942)
 *   'disc'  pressed, flat, twelve round holes near the rim and a big bolted hub (1940-41)
 *   'holed' cast, light: ribs in eight pairs with a round hole in each pair, a smooth domed hub (KV-1S, 1943)
 *   'short' the same with eight long ribs, and a short one on both sides of each hole (KV-85)
 */
export function kvWheel(k, kind = 'ribs') {
  const R = .3
  lx(k, [[R - .012, -.18], [R, -.17], [R, -.068], [.12, -.068]], { m: 'metal', n: 18 }); lx(k, [[.0, -.175], [.288, -.175]], { m: 'frame', n: 12 }); lx(k, [[.1, -.07], [.1, .07]], { m: 'rubber', n: 8 }); lx(k, [[.12, .068], [R, .068], [R, .168]], { m: 'metal', n: 18 })
  if (kind === 'disc') {
    lx(k, [[R, .168], [.292, .178], [.274, .178], [.268, .116], [.2, .116], [.194, .15], [.122, .156]], { m: 'main', n: 18, hi: [1] })
    holes(k, 12, .236, .022, .117, 0, 6); vanes(k, 12, [.196, .15], [.27, .15], .112, .012, PI / 12); k.one(() => ring(6, a => k.at(.152, Math.cos(a) * .162, Math.sin(a) * .162, () => lx(k, [[.021, 0], [0, .014]], { n: 6 }))))
    lx(k, [[.124, .15], [.124, .184], [.112, .192], [.1, .188], [0, .208]], { n: 14, hi: [1] }); return
  }
  if (kind === 'holed' || kind === 'short') {
    lx(k, [[R, .168], [.29, .178], [.272, .178], [.262, .124], [.1, .12]], { m: 'main', n: 18, hi: [1] }); if (kind === 'holed') for (const q of [-.225, .225]) vanes(k, 8, [.1, .18], [.268, .152], .12, .014, q); else { vanes(k, 8, [.1, .18], [.268, .152], .12, .016, PI / 8); for (const q of [-.16, .16]) vanes(k, 8, [.165, .145], [.268, .152], .12, .012, q) }
    k.one(() => { A.begin(k, 'ink'); ring(8, a => { const P = Array.from({ length: 7 }, (_, i) => { const b = i / 7 * PI * 2; return [.1245, Math.cos(a) * .212 + Math.cos(b) * .026, Math.sin(a) * .212 + Math.sin(b) * .026] }); for (let i = 1; i < 6; i++) k.tri(P[0], P[i], P[i + 1], [1, 0, 0]) }) })
    lx(k, [[.122, .12], [.122, .17], [.108, .18], [.096, .18], [.07, .21], [0, .22]], { n: 12, hi: [1] }); k.one(() => ring(3, a => k.at(.206, Math.cos(a) * .062, Math.sin(a) * .062, () => lx(k, [[.01, 0], [0, .008]], { n: 4, m: 'metal' })))); return
  }
  if (kind === 'star') {
    lx(k, [[R, .168], [.292, .178], [.27, .178], [.262, .16], [.258, .1]], { m: 'main', n: 18, hi: [1] })
    k.one(() => ring(8, a => k.at(0, 0, 0, () => { A.begin(k); const [y0, y1, w0, w1, x0, x1] = [.098, .264, .046, .008, .182, .162]; k.quad([x0, y0, w0], [x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [1, .1, 0]); for (const q of [1, -1]) { const P = [[.09, y0, q * w0], [x0, y0, q * w0], [x1, y1, q * w1], [.09, y1, q * w1]]; k.quad(...(q > 0 ? P : P.reverse()), [0, .2, q]) } }, [a, 0, 0])))
    lx(k, [[.258, .102], [.1, .092]], { m: 'ink', n: 14 }); vanes(k, 8, [.17, .13], [.264, .14], .09, .012, PI / 8)
  } else {
    lx(k, [[R, .168], [.292, .178], [.272, .178], [.264, .16], [.26, .096], [.1, .086]], { m: 'main', n: 18, hi: [1] })
    vanes(k, 16, [.1, .186], [.264, .15], .088, .016)
  }
  lx(k, [[.108, .09], [.108, .19], [.098, .2], [.078, .2], [.074, .19], [0, .202]], { n: 12, hi: [1] }); k.one(() => ring(3, a => k.at(.196, Math.cos(a) * .045, Math.sin(a) * .045, () => lx(k, [[.011, 0], [0, .01]], { n: 5, m: 'metal' }))))
}
/** A return roller: two small dishes, six short ribs, a bolted cap. rubber: the tyred one of 1940-41. */
export function kvRoller(k, rubber = false) {
  const R = .19, t = rubber ? 'rubber' : 'metal'
  lx(k, [[.05, -.15], [.18, -.15], [R, -.14], [R, -.06], [.05, -.06]], { m: t, n: 14 }); lx(k, [[.05, .06], [R, .06], [R, .142], [.18, .15]], { m: t, n: 16, hi: [2] }); lx(k, [[.18, .149], [.158, .149], [.15, .1], [.07, .1]], { n: 16, hi: [0] }); lx(k, [[.06, -.07], [.06, .07]], { m: 'frame', n: 8 })
  vanes(k, 6, [.07, .15], [.154, .13], .096, .02); lx(k, [[.08, .1], [.08, .156], [0, .168]], { n: 10 }); k.one(() => ring(6, a => k.at(.162, Math.cos(a) * .055, Math.sin(a) * .055, () => lx(k, [[.012, 0], [0, .009]], { n: 4, m: 'metal' }))))
}
/** The idler in front: a rim, six flat spokes with windows between them, a domed hub cap with bolts. */
export function kvIdler(k) {
  const R = .355
  lx(k, [[.1, -.17], [.33, -.17], [R, -.16], [R, -.062], [.1, -.062]], { m: 'main', n: 22 }); lx(k, [[.302, .062], [R, .062], [R, .16], [.346, .17], [.33, .17], [.322, .152], [.302, .13]], { n: 24, hi: [3] })
  k.one(() => ring(6, a => k.at(0, 0, 0, () => k.loft([{ y: .1, p: [[.09, -.075], [.132, -.075], [.132, .075], [.09, .075]] }, { y: .19, p: [[.09, -.05], [.13, -.05], [.13, .05], [.09, .05]] }, { y: .255, p: [[.09, -.058], [.13, -.058], [.13, .058], [.09, .058]] }, { y: .31, p: [[.09, -.12], [.13, -.12], [.13, .12], [.09, .12]] }], { low: false, top: false }), [a, 0, 0])))
  vanes(k, 6, [.13, .16], [.326, .15], .125, .014); lx(k, [[.0, .0], [.3, .0]].map(([r]) => [r, .02]), { m: 'ink', n: 16 })
  lx(k, [[.142, .09], [.142, .15], [.132, .158], [.112, .158], [.106, .2], [.09, .216], [.03, .222], [0, .23]], { n: 18, hi: [1, 4] }); k.one(() => ring(6, a => k.at(.156, Math.cos(a) * .127, Math.sin(a) * .127, () => lx(k, [[.013, 0], [0, .012]], { n: 6 })), PI / 6))
}
/** The drive wheel at the back: sixteen teeth on two rings, a large flat cover with bolts all round. */
export function kvSprocket(k) {
  for (const x of [-.13, .13]) { lx(k, [[.1, x - .022], [.352, x - .022], [.366, x - .012], [.366, x + .012], [.352, x + .022], [.3, x + .022]], { n: 20, hi: [3] }); k.one(() => ring(16, a => k.at(x, 0, 0, () => k.loft([{ y: .352, p: rect(.036, .08) }, { y: .428, p: rect(.026, .026) }], { low: false, m: 'metal' }), [a, 0, 0]))) }
  lx(k, [[.29, -.13], [.29, .15]], { m: 'frame', n: 18 }); lx(k, [[.318, .15], [.318, .162], [.308, .17], [.13, .172], [.12, .178], [0, .18]], { n: 24, hi: [1] })
  k.one(() => ring(8, a => k.at(.168, Math.cos(a) * .285, Math.sin(a) * .285, () => lx(k, [[.014, 0], [0, .012]], { n: 5 })))); k.one(() => ring(16, a => k.at(.152, Math.cos(a) * .336, Math.sin(a) * .336, () => lx(k, [[.0135, 0], [0, .012]], { n: 4 })), PI / 16))
}
/** Where the axles are: the right side; on the left each wheel stands .125 m further forward, because the torsion bars lie side by side. */
export const KVAXLES = [2.21, 1.295, .385, -.53, -1.385, -2.15]
/** Passes only one side of A.gear on to the rig: so the two sides of a tank with torsion bars can stand a little apart. */
export const oneSide = (rig, s) => ({ node: (...a) => rig.node(...a), tick: rig.tick, add: () => {}, chain: (tag, g, n, make, place) => (place(0, n, 0)[0] * s > 0 ? rig.chain(tag, g, n, make, place) : { set() {} }) })
/** The whole running gear of a KV. wheels: the kind of kvWheel, or six kinds from front to back. rubber: rollers with tyres (1940-41). split: every second link is the one cast in two halves (from the spring of 1942), else all have the tall horn. w: how wide the track is (.65 from the end of 1942 on the KV-1S). */
export function kvGear(rig, { wheels = 'ribs', rubber = false, split = true, w = .7 } = {}) {
  const thin = w === .7 ? kvLinks : kvLinks.map(f => k => k.at(0, 0, 0, () => f(k), [0, 0, 0], [w / .7, 1, 1]))
  const kinds = Array.isArray(wheels) ? wheels : Array(6).fill(wheels), y = .355 * M, look = fn => k => real(k, () => fn(k)); let out
  for (const s of [1, -1]) {
    const at = KVAXLES.map(z => (z + (s > 0 ? .125 : 0)) * M)
    out = A.gear(oneSide(rig, s), {
      half: 1.3 * M, w: w * M, pitch: .16 * M, in: .027 * M, link: split ? thin : thin[0], sag: .022, road: [...new Set(kinds)].map(q => ({ at: at.filter((_, i) => kinds[i] === q), y, r: .3 * M, look: look(k => kvWheel(k, q)) })),
      sprocket: { at: [-2.86 * M, .8 * M], r: .372 * M, look: look(kvSprocket) }, idler: { at: [2.95 * M, .845 * M], r: .355 * M, look: look(kvIdler) }, rollers: { at: [1.7, -.09, -1.8].map(z => [z * M, .925 * M]), r: .19 * M, look: look(k => kvRoller(k, rubber)) },
    })
    // the arms with their round housings, the stops above them, the axles of the rollers
    rig.add('drive', null, k => real(k, () => k.at(0, 0, 0, () => {
      for (const z of at.map(z => z / M)) {
        k.at(.9, .645, z + .4, () => { lx(k, [[.125, 0], [.125, .02], [.092, .03], [.092, .135], [0, .145]], { n: 10 }); k.one(() => ring(3, a => k.at(.143, Math.cos(a) * .045, Math.sin(a) * .045, () => lx(k, [[.013, 0], [0, .01]], { n: 4 })))) })
        beam(k, [1.0, .635, z + .36], [1.1, .37, z + .02], .07, .1, { b: 0 }); k.at(.95, .79, z + .02, () => { A.prism(k, [[-.075, -.12], [.075, -.12], [.075, .02], [.1, .1], [-.1, .1], [-.075, .02]], { w: .11, b: 0 }) })
      }
      for (const z of [1.7, -.09, -1.8]) k.at(.9, .925, z, () => lx(k, [[.1, 0], [.09, .04], [.06, .06], [.055, .3]], { n: 10 }))
      k.at(.88, .845, 2.95, () => lx(k, [[.1, 0], [.09, .3]], { n: 10 })); k.at(.88, .8, -2.86, () => lx(k, [[.29, 0], [.29, .1], [.2, .16], [.18, .3]], { n: 18, hi: [1] })); beam(k, [.98, .85, 2.86], [.98, .87, 2.52], .06, .09)
    }, [0, 0, 0], [s, 1, 1])))
  }
  return out
}

// ================================================================ the hull
/** Its sizes: roof, half width, shelf over the tracks, floor, the middle of the turret ring. */
export const KV = { roof: 1.655, half: .9, shelf: 1.36, out: 1.665, floor: .45, ring: .495 }
/** A place on the driver's plate (32 degrees), on the lower front plate (25) and on the upper back plate (29) for put(). */
export const onDriver = (x, y, d = 0) => [[x, y + d * .5, 2.325 - (y - 1.36) * .53 + d * .866], [0, .468, .884]]
/** The same on the rounded nose below the glacis. */
export const onNose = (x, y, d = 0) => [[x, y - d * .5, 3.345 - (1.05 - y) * .57 + d * .87], [0, -.495, .869]]
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up)
/** The hull: straight walls from end to end, the wedge of the bow, the driver's plate that stands up behind it, the rounded back. round: the back edge of the deck is a bend (cheaper: a corner). extra: the thick second plate of the summer of 1941, with a recess for the driver's plug and a notch for the machine gun. */
export function kvHull(k, { round = true, extra = false } = {}) {
  const back = round ? [[-2.86, 1.655], [-3.02, 1.65], [-3.13, 1.62], [-3.2, 1.56], [-3.235, 1.48]] : [[-3.12, 1.655]]
  A.prism(k, [[2.16, 1.655], ...back, [-3.29, 1.344], [-3.1, 1.3], [-3.06, 1.1], [-3.136, 1.05], [-3.215, .93], [-3.226, .815], [-3.205, .67], [-3.13, .55], [-3.02, .479], [-2.82, .45], [2.73, .45], [2.91, .49], [3.1, .66], [3.33, 1.05], [3.356, 1.107], [3.335, 1.19], [3.26, 1.24], [2.325, 1.36]].map(([z, y]) => [z, y, KV.half]), { b: .012 })
  // the thicker plate in the glacis and the edge of the bow
  put(k, [0, 1.3, 2.79], [0, .991, .134], () => k.plate([[-.86, -.42], [.86, -.42], [.86, .4], [-.86, .4]], .03, { b: .012 }))
  // the driver's plate stands a little above the roof, with a second plate on it
  if (extra) at(k, onDriver(0, 1.525), () => { const N = Array.from({ length: 11 }, (_, i) => { const a = -2.62 + i * .524; return [-.443 + Math.sin(a) * .208, -.006 + Math.cos(a) * .208] }); k.plate([[-.82, -.185], [-.55, -.185], ...N, [-.34, -.185], [-.178, -.185], [-.178, .085], [.178, .085], [.178, -.185], [.82, -.185], [.79, .195], [-.79, .195]], .05, { b: .012 }) })
  else at(k, onDriver(0, 1.525), () => { k.at(0, 0, 0, () => k.plate([[-.86, -.185], [.86, -.185], [.86, .1], [.78, .205], [-.78, .205], [-.86, .1]], .035, { b: .01 })) })
}
/** The six-cornered foot of a towing eye with its two rivets (1940-41). */
export const sixFoot = k => { k.plate([[-.1275, 0], [-.07, -.07], [.07, -.07], [.1275, 0], [.07, .07], [-.07, .07]], .022, { b: .006 }); k.one(() => { for (const x of [-.09, .09]) k.at(x, .021, 0, () => bolt(k, .017)) }) }
/** What sits on the front: the driver's lid with its slit in the middle, the ball of the machine gun in a bolted ring on the left, the lamp and the horn on the right, the periscope under its hood, the foot of the aerial, two eyes for the cable. aerial: its height, 0: none. strips: the x of extra bars of armour on the driver's plate (1942). bolts: how many hold the bent edge of the bow (1941). extra: the plug and the gun sit in the second plate of kvHull({ extra: true }). eyes: 'round' or 'six' for the foot of the towing eyes, a six-cornered plate with two rivets (1941). */
export function kvFront(k, { aerial = 1.05, lamp = true, strips = [], bolts = 0, extra = false, eyes = 'round' } = {}) {
  for (const x of strips) at(k, onDriver(x, 1.55, .035), () => k.plate(rect(.1, .37), .028, { b: .007 }))
  if (extra) at(k, onDriver(0, 1.465, 0), () => { k.plate(A.oblong(.32, .19, .035), .062, { b: .014 }); k.at(0, .0625, -.045, () => dark(k, .12, .014)) })
  else at(k, onDriver(0, 1.5, .035), () => { k.plate(A.oblong(.36, .25, .04), .02, { b: .006 }); k.at(0, .02, 0, () => k.plate(A.oblong(.31, .2, .035), .035, { b: .012 })); k.at(0, .056, -.045, () => dark(k, .11, .014)); k.at(0, .02, .125, () => k.lathe([[0, -.13], [.016, -.13], [.016, .13], [0, .13]], { axis: 'x', n: 6 })) })
  at(k, onDriver(.43, 1.52, .035), () => {
    k.lathe([[.196, 0], [.196, .016], [.186, .024], [.14, .026]], { n: 22, hi: [1] }); k.at(0, .02, 0, () => boltRing(k, 8, .167, .013, PI / 8)); k.lathe([[.138, .02], [.13, .06], [.1, .1], [.05, .122], [0, .125]], { n: 18, soft: true })
    k.at(0, .06, 0, () => { k.lathe([[.034, .02], [.032, .1], [.022, .11], [.022, .21], [0, .21]], { n: 8, m: 'frame' }) }, [-.55, 0, 0])
  })
  if (extra) k.at(.443, 1.352, 2.3, () => k.plate([[-.2, -.04], [.2, -.04], [.19, .07], [.14, .13], [.06, .16], [-.06, .16], [-.14, .13], [-.19, .07]], .05, { b: .01 }))
  // the hood of the driver's periscope on the edge of the roof
  k.at(-.24, 1.66, 2.05, () => { A.prism(k, [[-.14, 0], [.15, 0], [.15, .085], [.1, .11], [-.06, .1], [-.14, .04]], { w: .2, b: .014 }); put(k, [0, .05, .152], [0, 0, 1], () => dark(k, .14, .045)) })
  if (lamp) { at(k, onDriver(-.51, 1.56, .035), () => box(k, .05, .05, .2, { b: .008 })); k.at(-.51, 1.565, 2.36, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.lamp(k, .19, { foot: 0, cover: false }))); k.at(strips.length ? -.54 : -.7, 1.44, 2.36, () => { lz(k, [[0, -.06], [.05, -.05], [.052, 0], [.06, .02], [.04, .035], [0, .03]], { n: 12, hi: [3] }) }) }
  k.at(.74, 1.36, 2.42, () => { box(k, .1, .09, .1, { b: .012 }); if (aerial) k.lathe([[.026, .04], [.022, .12], [.008, .15], [.004, aerial], [0, aerial]], { n: 5, m: 'frame' }); else k.lathe([[.026, .04], [.02, .12], [0, .125]], { n: 7 }) })
  for (const s of [1, -1]) at(k, onNose(s * .5, .82), () => { if (eyes === 'six') sixFoot(k); else k.lathe([[.13, 0], [.12, .02], [.06, .026]], { n: 14 }); A.prism(k, [[-.055, 0], [.055, 0], [.06, .07], [.035, .115], [-.035, .115], [-.06, .07]], { w: .055, b: .01 }); k.at(0, .065, 0, () => lx(k, [[0, -.035], [.026, -.035], [.026, .035], [0, .035]], { n: 8, m: 'metal' })) })
  // the lip that joins the two plates of the bow, and its edge over the lower one
  at(k, onNose(0, 1.025), () => k.plate(rect(1.786, .15), .016, { b: .005 })); if (bolts) k.one(() => { for (let i = 0; i < bolts; i++) at(k, onNose(-.82 + 1.64 * i / (bolts - 1), .99, .016), () => k.lathe([[.024, 0], [.022, .008], [0, .009]], { n: 8 })) })
  k.at(0, 1.12, 3.345, () => lx(k, [[0, -.905], [.045, -.905], [.045, .905], [0, .905]], { n: 10 }))
}
/** The roof in front of and beside the turret: the round lid over the radio operator on the left, the bars that guard the turret ring. guard: they came in 1941. */
export function kvRoof(k, { guard = true } = {}) {
  k.at(.42, 1.655, 1.78, () => { k.lathe([[.3, 0], [.3, .012], [.285, .02], [.262, .02]], { n: 24, hi: [1] }); k.lathe([[.256, 0], [.256, .032], [.244, .042], [0, .046]], { n: 24, hi: [1] }); k.at(0, .044, 0, () => bolt(k, .024)) }); k.at(-.62, 1.655, 1.72, () => k.lathe([[.06, 0], [.06, .02], [.05, .028], [0, .03]], { n: 12, hi: [1] }))
  if (!guard) return
  k.mirror(() => { k.at(.892, 1.69, .33, () => box(k, .055, .13, 1.62, { b: .008 })); k.one(() => { for (const z of [.95, -.3]) k.at(.921, 1.64, z, () => put(k, [0, 0, 0], [1, 0, 0], () => dark(k, .1, .035))) }); beam(k, [.62, 1.69, 1.42], [.05, 1.69, 1.62], .035, .075) })
}
/** The deck over engine and gears: the big lid with its dome, the long nets for the air, two exhaust hoods, the seam, two round lids, the lifting eyes. rear: false leaves out what lies behind the seam (for the sloping deck of the KV-1S). */
export function kvDeck(k, { dome = true, rear = true } = {}) {
  k.at(0, 1.655, -1.1, () => { k.plate(A.oblong(.98, 1.06, .1), .022, { b: .008 }); k.at(0, .02, 0, () => k.plate(A.oblong(.86, .94, .1), .035, { b: .016 })); if (dome) k.lathe([[.36, .05], [.31, .085], [.2, .115], [.08, .125], [0, .125]], { n: 22, soft: true }); k.at(0, .118, 0, () => k.lathe([[.06, 0], [.06, .02], [0, .026]], { n: 10, hi: [1] })); for (const x of [-.24, .24]) k.at(x, .055, .5, () => box(k, .1, .04, .09, { b: .01 })) })
  k.mirror(() => {
    k.at(.69, 1.655, -1.02, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, .26 * M, 1.14 * M, { kind: 'mesh', n: 11, cross: 3, rim: .07, h: .09 })))
    k.one(() => { for (let i = 0; i < 6; i++) k.at(.85, 1.655, -.45 - i * .24, () => bolt(k, .016)); for (let i = 0; i < 3; i++) k.at(.55, 1.655, -.5 - i * .5, () => bolt(k, .016)) })
    // the exhausts: a short flattened pipe that opens to the back
    k.at(.4, 1.655, -1.74, () => { k.plate(A.oblong(.3, .24, .05), .014, { b: .004 }); const R = (z, y, w, h) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2; return [Math.cos(a) * w, y + Math.sin(a) * h, z] }); skin(k, [R(.1, .02, .1, .03), R(.07, .06, .115, .055), R(-.02, .078, .12, .05), R(-.15, .08, .13, .045)], { soft: true }); k.at(0, .08, -.1505, () => { A.begin(k, 'ink'); ring(10, (a, i) => { const p = j => [Math.cos(j / 10 * PI * 2) * .11, Math.sin(j / 10 * PI * 2) * .032, -.004]; k.tri([0, 0, -.004], p(i + 1), p(i), [0, 0, -1]) }) }) })
    if (!rear) return k.at(.8, 1.655, -.36, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07)))
    k.at(.44, 1.655, -2.4, () => { k.lathe([[.3, 0], [.3, .01], [.29, .016], [.262, .016]], { n: 24, hi: [1] }); k.lathe([[.256, 0], [.256, .024], [.244, .034], [0, .036]], { n: 24, hi: [1] }); k.at(0, .034, 0, () => bolt(k, .026)); k.at(0, .014, .28, () => box(k, .16, .035, .06, { b: .008 })) })
    for (const z of [-1.96, -.36]) k.at(.8, 1.655, z, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07))); k.at(.72, 1.655, -2.86, () => bolt(k, .018))
  })
  if (!rear) return
  seam(k, [-.89, 1.655, -1.93], [.89, 1.655, -1.93], [0, 1, 0], .012); seam(k, [-.89, 1.655, -2.8], [.89, 1.655, -2.8], [0, 1, 0], .01); rivets(k, [-.8, 1.655, -1.98], [.8, 1.655, -1.98], 7, [0, 1, 0], .014)
}
/** The back: the net below the bend where the air of the fan comes out, the curved sheet that throws it up, two eyes for the cable. eyes: as in kvFront. */
export function kvBack(k, { eyes = 'round' } = {}) {
  put(k, [0, 1.215, -3.1], [0, .1, -1], () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, 1.68 * M, .17 * M, { kind: 'mesh', n: 3, cross: 15, rim: .05, h: .05 }), [0, 0, 1]))
  bent(k, [[-3.12, 1.13], [-3.2, 1.115], [-3.28, 1.14], [-3.35, 1.2]].reverse(), -.84, .84, .012)
  k.mirror(() => { k.at(.5, .8, -3.22, () => { put(k, [0, 0, 0], [0, 0, -1], () => { if (eyes === 'six') sixFoot(k); else k.lathe([[.12, 0], [.11, .018], [.06, .022]], { n: 12 }) }); k.at(0, 0, 0, () => A.prism(k, [[.01, -.055], [-.075, -.055], [-.125, -.02], [-.125, .02], [-.075, .055], [.01, .055]], { w: .06, b: .01 })); k.at(0, 0, -.075, () => lx(k, [[0, -.04], [.027, -.04], [.027, .04], [0, .04]], { n: 9, m: 'metal' })) }); rivets(k, [.85, 1.0, -3.17], [.85, .62, -3.2], 4, [0, 0, -1], .014) })
}
/** The mudguards over the whole length, bent down at both ends, with their brackets: open triangles, solid ones beside the turret. boxes: what lies on them, [side, z, length] each. line: another side view, out: how far they reach out. brackets: [z, open, how high, how far out]. cheek: the plate between them and the bow, [z, y] each. */
export function kvGuards(k, { boxes = [], brackets = [[1.66, 1], [.93, 0], [.24, 0], [-1.4, 1], [-2.5, 1]], out = KV.out, line = [[3.3, 1.26], [3.16, 1.315], [2.95, 1.35], [2.7, 1.36], [-2.55, 1.36], [-2.85, 1.35], [-3.1, 1.3], [-3.3, 1.2], [-3.42, 1.08]], cheek = [[2.3, 1.352], [2.95, 1.352], [3.16, 1.315], [3.3, 1.262], [3.24, 1.2]] } = {}) {
  k.mirror(() => {
    bent(k, line, .9, out, .014, { inner: 'frame' })
    k.at(out - .006, 1.349, .07, () => box(k, .014, .035, 5.3, { b: 0 }))
    // the cheek that closes the gap to the bow
    panel(k, cheek.map(([z, y]) => [.905, y, z]), { out: [-1, 0, 0], th: .012 }); beam(k, [.93, 1.245, 3.27], [.93, 1.13, 3.1], .05, .014)
    for (const [z, open, high = 1.57, reach = 1.42] of brackets) {
      if (open) { beam(k, [.92, 1.585, z], [1.5, 1.372, z], .03, .014); k.at(.908, 1.47, z, () => box(k, .014, .24, .034, { b: 0 })); k.at(1.22, 1.366, z, () => box(k, .62, .012, .034, { b: 0 })) } else panel(k, [[.9, 1.36, z], [reach, 1.36, z], [.9, high, z]], { out: [0, 0, 1], th: .016 })
    }
  })
  for (const [s, z, l] of boxes) { k.at(s * 1.35, 1.367, z, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.bin(k, .42 * M, .24 * M, l * M, { straps: 0, lidH: .07 }))); k.one(() => { for (const d of [-.28, .28]) k.at(s * 1.567, 1.5, z + d * l, () => box(k, .016, .075, .05, { m: 'metal', b: 0 })) }) }
}
/** A towing cable that hangs along one side of the hull, its eyes on the mudguard. */
export function kvCable(k, s, { z0 = 2.0, z1 = -2.1 } = {}) {
  A.cable(k, [[1.2, 1.4, z0], [1.0, 1.43, z0 - .3], [.95, 1.5, z0 - .75], [.95, 1.5, Math.max(.2, z1 + 1.3)], [.95, 1.48, Math.max(-.8, z1 + .8)], [1.0, 1.42, z1 + .4], [1.16, 1.39, z1]].map(([x, y, z]) => [x * s, y, z]), { r: .017, eyes: false, step: 3 })
  for (const [z, d] of [[z0, 1], [z1, -1]]) k.at(s * 1.2, 1.395, z + d * .08, () => k.tube([[0, 0, -d * .12], [.045, 0, -d * .02], [.03, 0, d * .06], [-.03, 0, d * .06], [-.045, 0, -d * .02], [0, 0, -d * .12]], .015, { n: 5, m: 'metal', step: 2 }))
}

// ================================================================ the cast turret of 1942
// Its frame: y = 0 is the roof of the hull, z = 0 the middle of the turret ring.
const CAST = [
  [.045, [[0, .955], [.58, .955], [.675, .87], [.79, .46], [.855, .02], [.83, -.38], [.7, -.68], [.42, -.87], [0, -.915]]],
  [.12, [[0, .935], [.57, .935], [.665, .85], [.775, .45], [.838, .02], [.815, -.4], [.69, -.71], [.41, -.905], [0, -.955]]],
  [.225, [[0, .905], [.555, .905], [.65, .82], [.755, .435], [.815, .01], [.8, -.42], [.68, -.745], [.41, -.96], [0, -1.02]]],
  [.262, [[0, .895], [.55, .895], [.64, .81], [.742, .43], [.802, .01], [.788, -.5], [.68, -.95], [.42, -1.27], [0, -1.39]]],
  [.33, [[0, .875], [.54, .875], [.625, .79], [.725, .42], [.783, .01], [.775, -.5], [.68, -.98], [.425, -1.34], [0, -1.475]]],
  [.42, [[0, .85], [.525, .85], [.605, .765], [.702, .41], [.76, .01], [.755, -.48], [.665, -.96], [.42, -1.33], [0, -1.47]]],
  [.87, [[0, .715], [.45, .715], [.505, .645], [.582, .36], [.64, 0], [.638, -.43], [.565, -.86], [.355, -1.2], [0, -1.34]]],
]
/** A point of a wall that is made of slices [[y, half outline]...]: a counts the corners from the front (0) to the back, y is its height; s: the side. */
export const wallPoint = (S, s, a, y) => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < y) i++; const [y0, P] = S[i], [y1, Q] = S[i + 1], t = (y - y0) / (y1 - y0), j = Math.min(P.length - 2, Math.floor(a)), u = a - j, q = (R, n) => lerp(R[j][n], R[j + 1][n], u); return [s * lerp(q(P, 0), q(Q, 0), t), y, lerp(q(P, 1), q(Q, 1), t)] }
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
/** Puts fn on such a wall: Y points out of it, +Z up. */
export const onSlices = (k, S, s, a, y, fn, up) => { const p = wallPoint(S, s, a, y), q = wallPoint(S, s, a + .1, y), r = wallPoint(S, s, a, y + .05), d = (u, v) => u.map((x, i) => x - v[i]); let n = cross(d(q, p), d(r, p)); if (n[0] * s < 0) n = n.map(x => -x); put(k, p, n, fn, up) }
/** The turret of the KV-1 cast in one piece, with its rolled roof: round back, deep overhang. Returns the id of the wall, for numbers on it. */
export function castTurret(k) {
  k.lathe([[.8, 0], [.8, .05]], { n: 30, m: 'frame' })
  A.shell(k, CAST.map(([y, P]) => A.slice(P, y)), { soft: true, b: 0 }); const id = k.piece
  k.at(0, .866, 0, () => k.plate(both(CAST[CAST.length - 1][1].map(([x, z], i) => [x * .985, z * .99])), .02, { b: .006 }))
  k.mirror(() => {
    // the round cheeks beside the gun, and the bar that keeps bullets from sliding into them
    k.at(0, .475, .8, () => lx(k, [[.372, .24], [.375, .3], [.362, .4], [.32, .49], [.24, .555], [.13, .59], [0, .6]], { n: 26, soft: true }))
    put(k, [.63, .5, .765], [.86, .25, .45], () => box(k, .05, .05, .32, { b: .012 }))
    // a loop of round steel on the edge of the roof, to lift the turret by
    pipe(k, [[.585, .872, .165], [.625, .89, .163], [.672, .905, .145], [.684, .909, .085], [.672, .905, .025], [.627, .89, .007], [.587, .872, .005]], .0115, 'main', 6)
  }); return id
}
const WELD = [
  [.045, [[0, .955], [.6, .955], [.69, .9], [.852, .1], [.842, -.35], [.56, -.8], [0, -.86]]],
  [.262, [[0, .895], [.57, .895], [.652, .84], [.805, .08], [.796, -.35], [.54, -.8], [0, -.86]]],
  [.268, [[0, .893], [.57, .893], [.65, .838], [.803, .08], [.794, -.36], [.625, -1.5], [0, -1.515]]],
  [.872, [[0, .71], [.455, .71], [.515, .66], [.645, .05], [.637, -.38], [.485, -1.33], [0, -1.345]]],
]
/** The corners of a plate of the welded turret for A.onWall and wallNumber: i = 2 the front half of the side, 3 the middle, 4 the back half, 5 the back; s: the side. */
export const weldWall = (s, i) => { const [y0, L] = WELD[2], [y1, T] = WELD[3], p = ([x, z], y) => [s * x, y, z]; return i === 5 ? [p(L[5], y0), [-s * L[5][0], y0, L[5][1]], [-s * T[5][0], y1, T[5][1]], p(T[5], y1)] : [p(L[i], y0), p(L[i + 1], y0), p(T[i + 1], y1), p(T[i], y1)] }
/** The turret of the first half of 1942, welded from flat plates, with a straight back. Returns the id of its walls. */
export function weldedTurret(k) {
  A.shell(k, WELD.map(([y, P]) => A.slice(P, y)), { b: 0 }); const id = k.piece
  k.at(0, .866, 0, () => k.plate(both([[0, .75], [.47, .75], ...WELD[3][1].slice(2)]), .022, { b: .007 }))
  k.mirror(() => {
    k.at(0, .475, .8, () => lx(k, [[.372, .24], [.375, .3], [.362, .42], [.32, .5], [.24, .56], [.13, .595], [0, .605]], { n: 26, soft: true }))
    // the welded edges: front, back and where the side plate is joined
    beam(k, [.655, .27, .85], [.517, .866, .665], .03, .03); beam(k, [.628, .275, -1.5], [.487, .866, -1.33], .022, .022)
    put(k, [.612, .5, .8], [.75, .25, .6], () => box(k, .05, .05, .32, { b: .012 }))
  }); return id
}
/** White figures on a flat plate with corners as from weldWall, at (u, v) on it, h high in metres. Draw it outside of real(). s: the side of the vehicle. */
export function wallNumber(k, text, [P, Q, R, S], [u, v], h, { s = 1, on, wide = .55 * h, w = .16 * h, gap = .22 * h, m = 'accent' } = {}) {
  const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), c = mix(mix(P, Q, u), mix(S, R, u), v), e = P.map((x, i) => (Q[i] - x) * s), l = Math.hypot(...e), d = e.map(x => x / l), g = mix(P, Q, u).map((x, i) => mix(S, R, u)[i] - x), t = g[0] * d[0] + g[1] * d[1] + g[2] * d[2], f = g.map((x, i) => x - d[i] * t), n = Math.hypot(...f), up = f.map(x => x / n)
  wrapFigures(k, text, h * M, (a, b) => c.map((x, i) => x * M + d[i] * a + up[i] * b), { on, m, wide: wide * M, w: w * M, gap: gap * M })
}
/** What roof and walls of the KV-1 turret carry. wall(s, a, y, fn): puts fn on the wall. caps: the two tall periscope caps; hatch: the radius of its lid. */
export function kvTurretFittings(k, { y = .886, wall = (s, fn, h) => onSlices(k, CAST, s, 4.05, h, fn), ball = [0, .565, -1.42, .26], hatch = .3, rear = [.3, -1.02], side = [.5, -.2], caps = [.33, .27] } = {}) {
  k.at(0, y, -.705, () => { k.lathe([[hatch + .075, 0], [hatch + .075, .02], [hatch + .06, .032], [hatch + .012, .032]], { n: 28, hi: [1] }); k.lathe([[hatch, .01], [hatch, .044], [hatch - .014, .056], [0, .062]], { n: 28, hi: [1] }); k.at(0, .058, .08, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .24, .08))); boltRing(k, 12, hatch + .042, .011, .2); k.at(0, .025, -hatch - .04, () => box(k, .2, .05, .1, { b: .012 })) })
  k.at(.02, y, .4, () => { k.lathe([[.15, 0], [.15, .016], [.135, .03], [.1, .052], [.04, .064], [0, .065]], { n: 20, soft: true }) })
  k.mirror(s => {
    // tall caps over the periscopes; hoods over the vision blocks
    k.at(caps[0], y, caps[1], () => { k.lathe([[.115, 0], [.115, .016], [.1, .022], [.098, .05], [.08, .17], [.064, .2], [.03, .212], [0, .214]], { n: 16, soft: true }); k.at(0, .125, .084, () => k.lathe([[.032, 0], [0, .004]], { axis: 'z', n: 9, m: 'glass' }), [-.14, 0, 0]) }); k.at(caps[0], y + .01, caps[1], () => boltRing(k, 6, .128, .01))
    for (const [x, z, a] of [[side[0], side[1], PI / 2], [rear[0], rear[1], PI + .35 * 0]]) k.at(x, y, z, () => { A.prism(k, [[-.13, 0], [.1, 0], [.1, .07], [.05, .095], [-.07, .08], [-.13, .03]], { w: .22, b: .012 }); put(k, [0, .04, .102], [0, 0, 1], () => dark(k, .16, .034)) }, [0, a, 0])
  })
  for (const s of [1, -1]) { wall(s, () => { k.at(0, .006, 0, () => box(k, .15, .02, .05, { b: .004 })); k.at(0, .017, 0, () => dark(k, .1, .016)) }, .64); wall(s, () => k.lathe([[.045, 0], [.042, .014], [.03, .018], [.028, .034], [0, .042]], { n: 10 }), .5) }
  // the machine gun in the back
  const [bx, by, bz, tilt] = ball; put(k, [bx, by, bz], [0, tilt, -1], () => { k.lathe([[.19, -.01], [.19, .022], [.176, .034], [.135, .036]], { n: 22, hi: [1] }); k.at(0, .03, 0, () => boltRing(k, 8, .157, .014)); k.lathe([[.128, .03], [.122, .075], [.092, .118], [.045, .138], [0, .14]], { n: 18, soft: true }) }); k.at(bx, by, bz - .1, () => { lz(k, [[0, 0], [.022, 0], [.024, .1], [.034, .12], [.034, .2]].map(([r, z]) => [r, z - .2]), { n: 8, m: 'frame' }) })
}
/** The hole of the sight on the left of the gun, and of the machine gun on its right. */
const shieldHoles = (k, [sx, sy, sz] = [.185, .06, .4], [mx, my, mz] = [-.185, .03, .4], gun = true) => { k.at(sx, sy, sz, () => { lz(k, [[.05, -.12], [.05, .012], [.036, .02]], { n: 10 }); lz(k, [[.037, .019], [0, .021]], { n: 9, m: 'ink' }) }); k.at(mx, my, mz, () => { lz(k, [[.046, -.12], [.046, .012], [.03, .02]], { n: 10 }); lz(k, [[.031, .019], [0, .021]], { n: 8, m: 'ink' }); if (gun) lz(k, [[.018, .02], [.018, .08], [0, .08]], { n: 6, m: 'frame' }) }) }
/** The shield of the KV-1: a plate bent round the trunnions, three bolts at each side, the cast collar with its bolted lid below the barrel, the hole of the machine gun on the right and of the sight on the left. y = 0 is the bore, z = 0 the trunnions. */
export function kvShield(k) {
  k.at(0, -.09, 0, () => { lx(k, [[.35, -.29], [.4, -.29], [.412, -.28], [.412, .28], [.4, .29], [.35, .29]], { n: 30, hi: [1, 3] }) })
  k.one(() => { for (const s of [1, -1]) for (const a of [.42, .0, -.42]) put(k, [s * .238, -.09 + Math.sin(a) * .412, Math.cos(a) * .412], [0, Math.sin(a), Math.cos(a)], () => bolt(k, .024)) })
  const R = (z, w, t, b) => A.oblong(w * 2, t + b, Math.min(w, (t + b) / 2) * .72, 3).map(([x, y]) => [x, y + (t - b) / 2, z])
  skin(k, [R(.28, .235, .2, .33), R(.4, .225, .17, .315), R(.47, .19, .135, .29), R(.535, .165, .12, .27), R(.55, .14, .1, .25)], { soft: true })
  k.at(0, -.17, .548, () => put(k, [0, 0, 0], [0, 0, 1], () => { k.plate(A.oblong(.27, .13, .03), .022, { b: .006 }); k.at(0, .022, 0, () => { k.one(() => { for (const x of [-.1, .1]) for (const z of [-.035, .035]) k.at(x, 0, z, () => bolt(k, .016)) }) }) }))
  shieldHoles(k)
}
/** The 76 mm ZiS-5 behind its shield. tip: where the barrel ends. */
export function gunZiS5(k, { tip = 2.127 } = {}) { kvShield(k); k.moving('recoil', [0, 0, .6], () => A.barrel(k, [[.5, .078], [.6, .075], [tip - .1, .055], [tip - .1, .063], [tip, .063]], { n: 16, bore: .04 })) }
/** The mount of the KV-8: the 45 mm gun in a thick jacket that makes it look like a larger one, a box of sheet steel over its cradle, the round hood of the flame thrower with its upright slot on the right. y = 0 is the bore. tip: where the jacket ends. */
export function gunKV8(k, { tip = 1.36 } = {}) {
  k.at(0, -.09, 0, () => { lx(k, [[.35, -.29], [.4, -.29], [.412, -.28], [.412, .28], [.4, .29], [.35, .29]], { n: 30, hi: [1, 3] }) })
  k.one(() => { for (const s of [1, -1]) for (const a of [.5, -.55]) put(k, [s * .255, -.09 + Math.sin(a) * .412, Math.cos(a) * .412], [0, Math.sin(a), Math.cos(a)], () => bolt(k, .02)) })
  A.prism(k, [[.3, .13], [.52, .11], [.545, .085], [.545, -.23], [.52, -.26], [.3, -.29]].map(([z, y]) => [z, y, .125]), { b: .01 }); k.one(() => { for (const x of [-.095, .095]) for (const y of [.06, -.2]) k.at(x, y, .545, () => lz(k, [[.014, 0], [0, .012]], { n: 5 })) }); lz(k, [[.1, .54], [.1, .555], [.09, .565], [.07, .565]], { n: 16, hi: [1] })
  // the flame thrower: a plate, the hood, its slot with the nozzle in it
  k.at(-.205, -.13, .33, () => { lz(k, [[.112, -.06], [.114, .03], [.105, .085], [.075, .125], [.035, .142], [0, .145]], { n: 20, soft: true }); k.at(0, -.03, .098, () => put(k, [0, 0, .035], [0, -.25, 1], () => { k.plate(A.oblong(.062, .13, .03, 2), .012, { m: 'ink', b: 0 }) })); lz(k, [[0, .1], [.02, .1], [.02, .165], [.012, .168], [.0, .16]], { n: 8, m: 'metal' }) }); k.at(-.205, .045, .4, () => put(k, [0, 0, 0], [0, .33, .94], () => bolt(k, .024)))
  shieldHoles(k, [.175, .02, .39], [.225, -.1, .4])
  k.moving('recoil', [0, 0, .6], () => A.barrel(k, [[.5, .068], [tip - .03, .064], [tip, .056]], { n: 16, bore: .027 }))
}
/** A turret joint, its gun joint and the gun: trunnion = the bore above the trunnions in the frame of the turret; more: further mouths of the gun. at: where the ring is. */
export function kvMount(rig, trunnion, gun, tip, { more = [], at: ringAt = [0, KV.roof, KV.ring] } = {}) {
  const tur = rig.node(null, ringAt.map(v => v * M)), g = rig.node(tur, trunnion.map(v => v * M)); rig.main = { ...rig.add('main', g, k => real(k, () => gun(k))), mouth: [[0, 0, tip * M], ...more.map(p => p.map(v => v * M))] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); return { tur, g }
}

// ================================================================ the tall turret of the KV-2
const TALL = [[0, .955], [.615, .955], [.885, .125], [.868, -.4], [.8, -1.345], [0, -1.345]], TALLROOF = z => 1.352 + (z - .2) * .016
/** The corners of a plate of the KV-2 turret for A.onWall and wallNumber: i = 0 the front, 1 the front part of the side, 2 the middle, 3 the back part, 4 the back; s: the side. */
export const tallWall = (s, i) => { const p = ([x, z], up) => [s * x, up ? TALLROOF(z) : i > 2 ? .19 : .09, z]; if (i === 0 || i === 4) { const [x, z] = TALL[i ? 4 : 1], q = [[x, z], [-x, z]]; return [p(q[0]), p(q[1]), p(q[1], 1), p(q[0], 1)] } return [p(TALL[i]), p(TALL[i + 1]), p(TALL[i + 1], 1), p(TALL[i], 1)] }
/** The lowered turret of the KV-2: upright plates, a step under its back, the door with two heavy hinges and the machine gun beside it. Returns the id of its walls. */
export function tallTurret(k) {
  k.lathe([[.84, 0], [.84, .1]], { n: 30, m: 'main' })
  const low = [...TALL.slice(0, 3), [.862, -.78], [.8, -.9], [0, -.9]]
  A.shell(k, [A.slice(low, .09), A.slice(low, .188), A.slice(TALL, .19), A.slice(TALL, (x, z) => TALLROOF(z))], { b: .014 }); const id = k.piece
  const F = [0, 0, 1], B = [0, 0, -1], roof = (x, z, fn, a = 0) => k.at(x, TALLROOF(z), z, fn, [0, a, 0])
  k.mirror(() => {
    // cheeks, the bar beside them, the hook on the corner, bolts down the edges
    k.at(0, .865, .755, () => lx(k, [[.455, .3], [.46, .34], [.452, .4], [.42, .46], [.35, .5], [.22, .52], [0, .525]], { n: 28, soft: true }))
    put(k, [.545, .88, .955], F, () => { k.at(0, .03, 0, () => box(k, .055, .06, .56, { b: .012 })) }); put(k, [.63, 1.235, .945], [.9, 0, .42], () => A.prism(k, [[-.09, 0], [.05, 0], [.055, .05], [.03, .095], [-.01, .085], [0, .05], [-.03, .035], [-.09, .035]], { w: .04, b: .008 }))
    k.one(() => { for (const y of [.18, .4, .58, 1.18]) put(k, [.575, y, .955], F, () => bolt(k, .02)); for (let i = 0; i < 7; i++) put(k, [.76, .28 + i * .17, -1.345], B, () => bolt(k, .018)) }); beam(k, [.612, .1, .95], [.612, 1.35, .95], .02, .02)
    // caps over the periscopes with a loop behind them, hoods over the vision blocks
    roof(.47, .62, () => { k.lathe([[.1, 0], [.1, .018], [.084, .024], [.08, .1], [.066, .15], [.036, .172], [0, .176]], { n: 14, soft: true }); k.at(0, .1, .074, () => lz(k, [[.028, 0], [0, .004]], { n: 9, m: 'glass' }), [-.12, 0, 0]); pipe(k, [[0, 0, -.14], [0, .1, -.15], [0, .12, -.19], [0, .12, -.36], [0, .1, -.4], [0, 0, -.41]], .013, 'main', 5) })
    for (const [x, z, a] of [[.72, -.3, PI / 2], [.42, -1.16, PI]]) roof(x, z, () => { A.prism(k, [[-.13, 0], [.1, 0], [.1, .07], [.05, .095], [-.07, .08], [-.13, .03]], { w: .22, b: .012 }); put(k, [0, .04, .102], F, () => dark(k, .16, .034)) }, a)
  })
  for (const s of [1, -1]) { const W = tallWall(s, 1); for (const v of [.67, .29]) A.onWall(k, W, .72, v, () => pipe(k, [[-.17, 0, 0], [-.168, .06, 0], [-.14, .07, 0], [.14, .07, 0], [.168, .06, 0], [.17, 0, 0]], .013, 'main', 5)); A.onWall(k, W, .82, .785, () => { box(k, .15, .016, .045, { b: .004 }); k.at(0, .009, 0, () => dark(k, .1, .016)) }); A.onWall(k, W, .74, .58, () => k.lathe([[.044, 0], [.04, .016], [.022, .03], [0, .033]], { n: 10 })) }
  A.prism(k, [[.94, 1.355], [1.13, 1.3], [1.13, 1.28], [.94, 1.33]], { w: .68, b: .004 })
  // the round lid on the right, the fan, an eye at the back
  roof(-.33, -.25, () => { k.lathe([[.36, 0], [.36, .02], [.345, .03], [.305, .03]], { n: 28, hi: [1] }); k.lathe([[.298, .01], [.298, .044], [.284, .056], [0, .06]], { n: 28, hi: [1] }); k.at(0, .056, .06, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .24, .08))); k.at(0, .03, -.32, () => box(k, .22, .055, .12, { b: .012 })) })
  roof(.05, .42, () => k.lathe([[.15, 0], [.15, .016], [.13, .034], [.08, .056], [0, .064]], { n: 18, soft: true })); A.prism(k, [[-1.34, 1.24], [-1.34, 1.34], [-1.33, 1.345], [-1.335, 1.4], [-1.36, 1.418], [-1.385, 1.4], [-1.395, 1.26]].map(([z, y]) => [z, y]), { w: .045, b: .008 }); k.at(0, 1.378, -1.361, () => lx(k, [[.0, -.0235], [.014, -.023], [.014, .023], [0, .0235]], { n: 9, m: 'ink' }))
  // the door: seen from behind its hinges are on the right, the handle on the left, beside the machine gun. Two bolts at each corner, in notches of the edge
  put(k, [-.02, .825, -1.345], B, () => {
    k.plate(A.oblong(.74, .86, .02), .055, { b: .022 }); const P = [[.3, .325], [.3, -.29], [.19, .378], [-.21, .378], [.19, -.365], [-.21, -.365], [-.325, .205], [-.325, -.205], [.3, .017]]
    for (const [x, z] of P) k.at(x, .0555, z, () => k.lathe([[.036, -.003], [.036, .0], [0, .001]], { n: 12, m: 'frame' })); k.one(() => { for (const [x, z] of P) k.at(x, .056, z, () => bolt(k, .021)) })
    k.at(0, .055, 0, () => k.lathe([[.044, 0], [.038, .012], [0, .018]], { n: 14 })); pipe(k, [[.2, .05, .062], [.235, .095, .06], [.235, .095, -.056], [.2, .05, -.058]], .012, 'main', 5)
    for (const z of [-.308, .3]) { k.at(-.455, 0, z, () => k.plate(A.oblong(.125, .215, .03), .1, { b: .016 })); k.at(-.36, .045, z, () => { k.plate(A.oblong(.15, .1, .04), .05, { b: .014 }); }); k.at(-.415, .0, z, () => box(k, .03, .212, .13, { b: .008 })) }
  })
  put(k, [.505, 1.02, -1.345], B, () => { k.lathe([[.155, 0], [.155, .024], [.142, .036], [.112, .038]], { n: 22, hi: [1] }); k.at(0, .034, 0, () => boltRing(k, 6, .131, .016)); k.lathe([[.108, .03], [.103, .07], [.08, .108], [.04, .124], [0, .126]], { n: 16, soft: true }) }); k.at(.505, 1.02, -1.46, () => lz(k, [[0, -.2], [.022, -.2], [.022, 0]], { n: 7, m: 'frame' }))
  return id
}
/** The 152 mm howitzer M-10T: a bent shield with bolts, the faceted box round the recoil gear, the short thick barrel. y = 0 is the bore, z = 0 the trunnions. tip: the end of the barrel. */
export function gunM10(k, { tip = 1.85 } = {}) {
  k.at(0, -.08, 0, () => { lx(k, [[.4, -.33], [.48, -.33], [.492, -.315], [.492, .315], [.48, .33], [.4, .33]], { n: 32, hi: [1, 3] }) })
  k.one(() => { for (const s of [1, -1]) for (const a of [.62, .28, -.12, -.52]) put(k, [s * .285, -.08 + Math.sin(a) * .492, Math.cos(a) * .492], [0, Math.sin(a), Math.cos(a)], () => bolt(k, .026)) })
  const R = (z, w, t, b, c, d) => both([[w - c, t], [w, t - c], [w, -b + d], [w - d * .62, -b]]).map(([x, y]) => [x, y, z])
  skin(k, [R(.2, .29, .24, .47, .09, .16), R(.48, .285, .195, .425, .08, .16), R(.755, .272, .165, .375, .07, .15), R(.775, .252, .147, .355, .068, .145)], { hi: i => i === 2, by: [0, 0, 1] })
  k.one(() => { k.at(.13, -.1, .775, () => put(k, [0, 0, 0], [0, 0, 1], () => bolt(k, .018))); k.at(.17, -.15, .775, () => put(k, [0, 0, 0], [0, 0, 1], () => bolt(k, .018))); for (const s of [1, -1]) put(k, [s * .28, -.1, .55], [s, 0, 0], () => bolt(k, .024)) })
  lz(k, [[.165, .76], [.165, .79], [.155, .8], [.13, .8]], { n: 18, hi: [1] }); k.at(.2, .07, .775, () => lz(k, [[0, .002], [.03, 0]].reverse(), { n: 10, m: 'ink' }))
  k.at(-.29, .13, .44, () => { lz(k, [[.034, -.06], [.034, .02], [0, .022]], { n: 9 }); lz(k, [[.022, .023], [0, .024]], { n: 8, m: 'ink' }) })
  k.moving('recoil', [0, 0, .8], () => A.barrel(k, [[.7, .138], [1.0, .135], [tip - .02, .126], [tip, .118]], { n: 20, bore: .076 }))
}

// ================================================================ the added armour of the summer of 1941
/** A flat plate from its outer corners in space (any way round, all in one plane), th thick to the inside; out: roughly where it looks. */
export function slab(k, P, out, th = .035, b = .008, m = 'main') {
  const d = (u, v) => u.map((x, i) => x - v[i]), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], one = v => { const l = Math.hypot(...v); return v.map(x => x / l) }; let n = one(cross(d(P[1], P[0]), d(P[2], P[0]))); if (dot(n, out) < 0) n = n.map(x => -x)
  const z = one(d(Math.abs(n[1]) > .95 ? [0, 0, 1] : [0, 1, 0], n.map(x => x * (Math.abs(n[1]) > .95 ? n[2] : n[1])))), x = cross(n, z); put(k, P[0].map((v, i) => v - n[i] * th), n, () => k.plate(P.map(p => [dot(d(p, P[0]), x), dot(d(p, P[0]), z)]), th, { b, m }), z)
}
/** The welded turret of 1941: wider at the back than that of 1942. Slices as in WELD. */
const OLD = [
  [.045, [[0, .955], [.6, .955], [.735, .89], [.935, .02], [.925, -.34], [.64, -.82], [0, -.88]]],
  [.262, [[0, .895], [.575, .895], [.69, .835], [.877, 0], [.87, -.36], [.62, -.82], [0, -.88]]],
  [.268, [[0, .893], [.575, .893], [.688, .833], [.875, -.002], [.868, -.37], [.82, -1.465], [0, -1.48]]],
  [.872, [[0, .715], [.47, .715], [.575, .66], [.702, -.13], [.697, -.42], [.677, -1.275], [0, -1.29]]],
]
/** The corners of the two screens on the side of that turret for A.onWall: low front, low back, high back, high front. */
export const screens41 = s => [[[.88, .115, 1.0], [1.06, .095, .005], [.815, .915, -.145], [.7, .915, .735]], [[1.03, .265, -.02], [.94, .265, -1.575], [.8, .895, -1.395], [.815, .9, -.145]]].map(W => W.map(([x, y, z]) => [x * s, y, z]))
/** Where the large bolts sit on them: u from front to back, v from low to high. */
const SCREWS = [[[.235, .905], [.21, .47], [.205, .095], [.505, .67], [.553, .272], [.8, .88], [.82, .46], [.848, .085]], [[.05, .8], [.34, .88], [.645, .89], [.95, .87], [.09, .15], [.33, .15], [.6, .15], [.945, .17]]]
/** A large hexagon bolt, its head lies on the surface. */
export const hexBolt = (k, r = .043, h = .046) => k.lathe([[r, 0], [r * .96, h], [0, h]], { n: 6 })
/** The welded turret of 1941 with its screens: two plates on each side, sixteen bolts, cut-outs for the vision slit and the pistol port, a strip round the front corner. */
export function screenedTurret(k) {
  A.shell(k, OLD.map(([y, P]) => A.slice(P, y)), { b: 0 })
  k.at(0, .866, 0, () => k.plate(both([[0, .75], [.49, .75], ...OLD[3][1].slice(2)]), .022, { b: .007 }))
  A.prism(k, [[.7, .9], [1.03, .88], [1.03, .868], [.7, .886]], { w: .68, b: 0 })
  const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
  for (const s of [1, -1]) {
    const [F, B] = screens41(s), on = ([P, Q, R, S], u, v) => mix(mix(P, Q, u), mix(S, R, u), v), f = (u, v) => on(F, u, v)
    // the cheeks beside the gun and the thin bar next to them
    k.at(0, .475, .8, () => lx(k, s > 0 ? [[.37, .335], [.378, .36], [.37, .43], [.335, .5], [.25, .555], [.13, .58], [0, .585]] : [[0, -.585], [.13, -.58], [.25, -.555], [.335, -.5], [.37, -.43], [.378, -.36], [.37, -.335]], { n: 26, soft: true })); put(k, [s * .6, .56, .87], [0, .3, 1], () => box(k, .022, .09, .27, { b: .006 }))
    slab(k, [f(0, 0), f(1, 0), f(1, .15), f(.985, .2), f(.945, .33), f(.93, .41), f(.945, .455), f(1, .47), f(1, .535), f(.9, .535), f(.875, .56), f(.875, .6), f(.9, .625), f(1, .625), f(1, 1), f(0, 1)], [s, 0, 0], .034)
    // what is dark behind the cut-outs
    for (const P of [[[.92, .13], [1.02, .13], [1.02, .48], [.92, .48]], [[.86, .52], [1.02, .52], [1.02, .64], [.86, .64]]]) slab(k, P.map(([u, v]) => f(u, v)).map(([x, y, z]) => [x - s * .03, y, z - .005]), [s, 0, 0], .004, 0, 'ink')
    const x = (y, z) => { const [a, b, c] = [B[1], B[2], B[3]], u = a.map((q, i) => b[i] - q), v = a.map((q, i) => c[i] - q), m = cross(u, v); return [a[0] - (m[1] * (y - a[1]) + m[2] * (z - a[2])) / m[0], y, z] }
    slab(k, [x(.1, -.02), x(.1, -.27), x(.265, -.31), B[1], B[2], x(.895, -.17)], [s, 0, 0], .034)
    SCREWS.forEach((L, i) => k.one(() => { for (const [u, v] of L) A.onWall(k, i ? B : F, u, v, () => hexBolt(k)) }))
    // the strip that is welded round the corner, with its step
    slab(k, [[.625, .915], [.7, .915], [.88, .115], [.56, .115], [.58, .43], [.61, .45]].map(([a, y]) => [s * a, y, .737 + (.915 - y) * .331]), [0, .3, 1], .034); beam(k, [s * .7, .91, .735], [s * .88, .12, .998], .022, .022)
  }
}
/** The screens beside the driver and the turret ring: two thick plates on each side of the hull with four bolts each, the raised block that guards the ring. */
export function kvScreens(k) {
  k.mirror(() => {
    for (const L of [[[2.05, 1.653], [.9, 1.653], [.9, 1.364], [2.24, 1.364]], [[.8, 1.653], [-.25, 1.653], [-.25, 1.364], [.8, 1.364]]]) k.at(.959, 0, 0, () => A.prism(k, L, { w: .122, b: .008 }))
    k.one(() => { for (const z of [1.99, 1.66, 1.35, 1.06, .76, .44, .14, -.16]) put(k, [1.02, 1.515, z], [1, 0, 0], () => hexBolt(k, .04, .042)) })
    k.at(.95, 0, 0, () => A.prism(k, [[1.28, 1.65], [1.07, 1.74], [-.36, 1.74], [-.36, 1.65]], { w: .05, b: .008 }))
  })
}
/** The 76 mm F-32 of 1941 behind its shield: a wide bent plate, a cast housing with a flat face as tall as the shield, a smooth barrel in its upper part that ends just before the bow. y = 0 is the bore, z = 0 the trunnions. */
export function gunF32(k, { tip = 1.56 } = {}) {
  const c = -.14, R = .392, on = (x, y, fn) => { const a = Math.asin((y - c) / R); put(k, [x, y, Math.cos(a) * R], [0, Math.sin(a), Math.cos(a)], fn) }
  k.at(0, c, 0, () => lx(k, [[R - .06, -.33], [R - .01, -.33], [R, -.32], [R, .32], [R - .01, .33], [R - .06, .33]], { n: 30, hi: [1, 3] }))
  k.one(() => { for (const [x, y] of [[.275, .035], [.24, -.11], [.24, -.3], [-.225, .03], [-.24, -.31]]) on(x, y, () => bolt(k, .03)); for (const x of [.07, -.08]) on(x, .165, () => bolt(k, .018)) })
  const O = (z, w, t, b) => A.oblong(w * 2, t + b, w * .66, 3).map(([x, y]) => [x, y + (t - b) / 2, z])
  skin(k, [O(.27, .215, .12, .4), O(.46, .208, .116, .4), O(.6, .2, .11, .38), O(.662, .188, .1, .345), O(.69, .16, .074, .3)], { soft: true })
  on(.2, .04, () => { k.lathe([[.052, 0], [.05, .008], [.042, .01]], { n: 12 }); k.lathe([[.043, .004], [0, .005]], { n: 12, m: 'ink' }) }); on(-.285, -.09, () => k.lathe([[.022, .003], [0, .004]], { n: 9, m: 'ink' }))
  k.moving('recoil', [0, 0, .6], () => A.barrel(k, [[.5, .078], [.9, .072], [tip - .02, .062], [tip, .06]], { n: 16, bore: .04 }))
}

// ================================================================ the light hull and the small cast turret of the KV-1S (from the factory drawings of 1942)
/** The edge of the shelves and their side view on the KV-1S and KV-85. */
export const KVS = { out: 1.63, line: [[3.2, 1.24], [3.1, 1.295], [2.95, 1.345], [2.75, 1.36], [-2.7, 1.36], [-3.0, 1.335], [-3.22, 1.265], [-3.4, 1.17]], brackets: [[2.2, 0], [.95, 0], [-.22, 0], [-1.5, 0], [-2.95, 0, 1.48]], slope: .147 }
/** The shelves of the KV-85: in front they end in steep flaps. */
export const KV85 = { out: 1.63, line: [[3.47, .97], [3.42, 1.08], [3.36, 1.17], [3.28, 1.26], [3.2, 1.325], [3.1, 1.375], [3.0, 1.395], [2.6, 1.395], [2.2, 1.375], [1.7, 1.36], [-2.85, 1.36], [-3.0, 1.315], [-3.15, 1.235], [-3.29, 1.15]], brackets: [[2.2, 0, 1.63, 1.54], [1.24, 0, 1.6, 1.5], [-.02, 0, 1.55, 1.3], [-1.2, 0], [-2.75, 0, 1.52, 1.54]], cheek: [[2.3, 1.35], [3.0, 1.385], [3.1, 1.365], [3.2, 1.315], [3.28, 1.25], [3.345, 1.16], [3.335, 1.1], [2.34, 1.33]] }
/** Runs fn on the sloping deck: z = 0 is where it begins, -z runs down to the back, y = 0 its surface. */
export const onSlope = (k, fn) => k.at(0, 1.655, -1.95, fn, [-KVS.slope, 0, 0])
/** The hull of the KV-1S: as kvHull in front, but the deck falls behind the engine and ends in a rounded lip. */
export function kvHullS(k) {
  A.prism(k, [[2.16, 1.655], [-1.95, 1.655], [-3.08, 1.488], [-3.2, 1.455], [-3.3, 1.385], [-3.375, 1.29], [-3.43, 1.17], [-3.405, 1.13], [-3.3, 1.16], [-3.08, 1.13], [-3.06, 1.08], [-3.136, 1.03], [-3.215, .93], [-3.226, .815], [-3.205, .67], [-3.13, .55], [-3.02, .479], [-2.82, .45], [2.73, .45], [2.91, .49], [3.1, .66], [3.33, 1.05], [3.356, 1.107], [3.335, 1.19], [3.26, 1.24], [2.325, 1.36]].map(([z, y]) => [z, y, KV.half]), { b: .012 })
  put(k, [0, 1.3, 2.79], [0, .991, .134], () => k.plate([[-.86, -.42], [.86, -.42], [.86, .4], [-.86, .4]], .03, { b: .012 })); at(k, onDriver(0, 1.525), () => k.plate([[-.896, -.185], [.896, -.185], [.896, .168], [-.896, .168]], .03, { b: .01 }))
}
/** The front of the KV-1S and KV-85: the plug in the driver's plate under a half-round drip bar, the gun in its bolted ring with a collar below it, two hoods on the edge of the roof, lamp and horn on the right, the aerial between two triangular plates on the left, two eyes for the cable. port: no ball, but a fixed tube for the machine gun low on the right of the plug (KV-85). */
export function kvFrontS(k, { aerial = 1.05, port = false } = {}) {
  at(k, onDriver(0, 1.435, .03), () => { k.plate(A.oblong(.35, .165, .02), .03, { b: .01 }); k.at(0, .031, -.03, () => dark(k, .11, .014)); k.at(0, .01, .09, () => k.lathe([[0, -.15], [.014, -.15], [.014, .15], [0, .15]], { axis: 'x', n: 6 })) })
  at(k, onDriver(0, 1.535, .03), () => pipe(k, Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - .5) * PI; return [Math.sin(a) * .25, .008, Math.cos(a) * .105 - .03] }), port ? .02 : .012, 'main', 5))
  if (port) { k.at(-.31, 1.41, 2.26, () => { lz(k, [[.066, -.04], [.066, .14], [.058, .15], [.03, .15]], { n: 16, hi: [1] }); lz(k, [[.032, .1505], [0, .1515]], { n: 12, m: 'ink' }) }) }
  else at(k, onDriver(.48, 1.445, .03), () => { k.lathe([[.186, 0], [.186, .014], [.176, .022], [.136, .024]], { n: 22, hi: [1] }); k.at(0, .018, 0, () => boltRing(k, 8, .16, .014)); k.lathe([[.134, .02], [.126, .06], [.098, .098], [.05, .12], [0, .123]], { n: 18, soft: true }); k.at(0, .06, 0, () => k.lathe([[.034, .02], [.032, .1], [.022, .11], [.022, .21], [0, .21]], { n: 8, m: 'frame' }), [-.55, 0, 0]) })
  if (!port) k.at(.48, 1.353, 2.32, () => k.plate([[-.2, -.06], [.2, -.06], [.185, .05], [.13, .11], [.05, .14], [-.05, .14], [-.13, .11], [-.185, .05]], .035, { b: .01 }))
  for (const x of port ? [.11, .43] : [-.28, .26]) k.at(x, 1.655, 2.0, () => { A.prism(k, [[-.1, 0], [.09, 0], [.085, .05], [.05, .06], [-.06, .055], [-.1, .02]], { w: .26, b: .01 }); put(k, [0, .022, .092], [0, .06, 1], () => dark(k, .2, .034)) })
  at(k, onDriver(-.53, 1.5, .03), () => box(k, .05, .05, .16, { b: .008 })); k.at(-.53, 1.505, 2.36, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.lamp(k, .19, { foot: 0, cover: false }))); k.at(-.74, 1.575, 2.27, () => lz(k, [[0, -.06], [.05, -.05], [.052, 0], [.062, .02], [.042, .035], [0, .03]], { n: 12, hi: [3] }))
  k.at(.76, 1.36, 2.42, () => { for (const a of [.5, -.5]) k.at(a * .11, 0, 0, () => A.prism(k, [[-.09, -.01], [.09, -.01], [-.02, .15], [-.09, .15]], { w: .014, b: 0 })); k.lathe([[.026, .0], [.022, .12], [.008, .15], [.004, aerial], [0, aerial]], { n: 5, m: 'frame' }) })
  for (const s of [1, -1]) at(k, onNose(s * .5, .82), () => towEye(k)); at(k, onNose(0, 1.025), () => k.plate(rect(1.786, .15), .016, { b: .005 })); k.at(0, 1.12, 3.345, () => lx(k, [[0, -.905], [.045, -.905], [.045, .905], [0, .905]], { n: 10 }))
}
/** A cast towing eye on its round foot, on a plate; shackle: it carries one. */
export const towEye = (k, { shackle = true } = {}) => { k.lathe([[.125, 0], [.115, .02], [.06, .026]], { n: 14 }); A.prism(k, [[-.055, 0], [.055, 0], [.06, .07], [.035, .12], [-.035, .12], [-.06, .07]], { w: .055, b: .01 }); if (shackle) k.at(0, .078, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.shackle(k, { w: .2, l: .4, r: .036 }))); else k.at(0, .07, 0, () => lx(k, [[0, -.035], [.027, -.035], [.027, .035], [0, .035]], { n: 8, m: 'metal' })) }
/** Roof, deck and back of the KV-1S: the lid of the radio operator, a bar under the edge beside the turret, the falling deck with its two lids and rows of bolts, hand rails, the net under the lip and the bent sheet below it. ring: the bar beside the turret, lid: the one over the radio operator. */
export function kvDeckS(k, { ring: bar = true, lid = true } = {}) {
  if (lid) k.at(.42, 1.655, 1.72, () => { k.lathe([[.285, 0], [.285, .012], [.27, .02], [.25, .02]], { n: 24, hi: [1] }); k.lathe([[.245, 0], [.245, .03], [.232, .04], [0, .044]], { n: 24, hi: [1] }); k.at(0, .042, 0, () => bolt(k, .022)) })
  kvDeck(k, { rear: false }); seam(k, [-.89, 1.655, -1.95], [.89, 1.655, -1.95], [0, 1, 0], .014)
  k.mirror(() => {
    if (bar) { k.at(.925, 1.61, .65, () => box(k, .05, .085, 1.36, { b: .01 })); k.at(.925, 1.595, 1.345, () => box(k, .05, .13, .025, { b: 0 })) }
    if (lid) beam(k, [.86, 1.7, 1.49], [.86, 1.7, 2.14], .018, .012); if (lid) k.one(() => { for (const z of [1.53, 2.1]) k.at(.86, 1.675, z, () => box(k, .014, .05, .03, { b: 0 })) })
    // rails of round steel over the edge of the deck and in front of the turret
    pipe(k, [[.86, 1.655, -.2], [.86, 1.7, -.22], [.86, 1.7, -1.45], [.86, 1.655, -1.47]], .011, 'main', 5)
    onSlope(k, () => { pipe(k, [[.86, 0, .2], [.86, .05, .18], [.86, .05, -1.02], [.86, 0, -1.04]], .011, 'main', 5)
      k.at(.42, 0, -.5, () => { k.lathe([[.285, 0], [.285, .01], [.275, .016], [.25, .016]], { n: 24, hi: [1] }); k.lathe([[.245, 0], [.245, .02], [.235, .03], [0, .032]], { n: 24, hi: [1] }); k.at(0, .03, 0, () => bolt(k, .024)) })
      k.at(.3, 0, -.85, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07))); k.one(() => { for (let i = 0; i < 6; i++) k.at(.07 + i * .145, 0, -.06, () => bolt(k, .016)); for (let i = 0; i < 4; i++) k.at(.14 + i * .2, 0, -1.02, () => bolt(k, .016)); for (let i = 1; i < 5; i++) k.at(.79, 0, -.06 - i * .22, () => bolt(k, .016)) }) })
    k.at(.5, .8, -3.2, () => put(k, [0, 0, 0], [0, 0, -1], () => towEye(k)))
  })
  put(k, [0, 1.04, -3.1], [0, .05, -1], () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, 1.68 * M, .12 * M, { kind: 'mesh', n: 2, cross: 15, rim: .05, h: .05 }), [0, 0, 1])); bent(k, [[-3.42, 1.03], [-3.33, .985], [-3.24, .965], [-3.14, .975]], -.84, .84, .012); k.at(0, .968, -3.24, () => box(k, 1.7, .016, .016, { b: 0 }))
}
/** A drum for fuel that lies on the shelf: its middle at [s * x, z], l long, r its radius, bands: where the straps lie, plug: it has a filler. */
export function kvDrum(k, s, z, { l = 1.05, r = .172, x = 1.33, bands = [-.27, .27], plug = true } = {}) {
  k.at(s * x, 1.362 + .03 + r, z, () => { lz(k, [[0, -l / 2 + .03], [r - .02, -l / 2 + .018], [r, -l / 2 + .012], [r, l / 2 - .012], [r - .02, l / 2 - .018], [0, l / 2 - .03]], { n: 14 }); k.one(() => { for (const d of [-l / 2 + .006, l / 2 - .03, ...bands.map(b => b * l)]) lz(k, [[r, d], [r + .01, d + .01], [r + .01, d + .022], [r, d + .032]], { n: 14 }) })
    for (const d of [-l * .25, l * .25]) k.at(0, -r - .008, d, () => box(k, .26, .05, .05, { b: .008 })); if (plug) k.at(0, r - .004, l * .08, () => k.lathe([[.03, 0], [.028, .03], [0, .034]], { n: 6 })) })
}
/** The turret of the KV-1S: y = 0 the roof of the hull, z = 0 the middle of the ring. Slices for wallPoint and onSlices: 1 and 2 the inner edge of the cheek, 5 its end, 9 the widest place, 13 the back corner, 17 the middle of the back. */
export const CASTS = (() => {
  const top = [[0, .655], [.355, .655], [.357, .655], [.5, .655], [.6, .655], [.655, .655], [.69, .6], [.735, .36], [.772, .17], [.79, 0], [.775, -.2], [.762, -.31], [.75, -.47], [.728, -.734], [.66, -.84], [.46, -.945], [.22, -1.03], [0, -1.052]]
  const low = [[0, .9], [.355, .9], [.357, 1.245], [.514, 1.205], [.63, 1.115], [.7, 1.02], [.745, .89], [.835, .6], [.9, .25], [.938, 0], [.925, -.22], [.917, -.33], [.9, -.5], [.866, -.838], [.8, -1.0], [.6, -1.175], [.3, -1.29], [0, -1.345]]
  const foot = [[0, .9], [.355, .9], [.357, .985], [.5, .955], [.61, .9], [.71, .8], [.79, .68], [.88, .47], [.965, .22], [.995, 0], [.965, -.22], [.94, -.33], [.865, -.5], [.76, -.67], [.62, -.82], [.43, -.94], [.2, -1.0], [0, -1.018]]
  const at = (y, f, g = (y - .25) / .55) => [y, low.map(([x, z], i) => [lerp(x, top[i][0], g), lerp(z, top[i][1], i > 1 && i < 6 ? 1 - f : g)])], mid = (y, t, rear) => [y, foot.map(([x, z], i) => { const l = rear && i > 11; return [x && lerp(x, low[i][0] + .03 * (1 - t), l ? rear : t), lerp(z, low[i][1], l ? rear : t)] })]
  return [[.045, foot], mid(.11, .45, .05), mid(.166, .72, .06), mid(.17, .74, .93), mid(.2, .86, .99), [.25, low], at(.34, 1.04), at(.44, 1.06), at(.55, 1.02), at(.65, .88), at(.715, .68), at(.762, .42), [.8, top]]
})()
/** The cast turret of the KV-1S with its flat roof. Returns the id of the wall, for numbers on it. */
export function castTurretS(k) {
  A.shell(k, CASTS.map(([y, P]) => A.slice(P, y)), { soft: true, b: 0 }); const id = k.piece, W = (s, a, y, d = .004) => { const p = wallPoint(CASTS, s, a, y); return [p[0] + s * d, p[1], p[2]] }
  k.at(0, .796, 0, () => k.plate(both([[0, .66], [.66, .66], ...CASTS[CASTS.length - 1][1].slice(6)].map(([x, z]) => [x * .985, z * .99])), .018, { b: .006 }))
  // the welds where the bow with the cheeks is joined
  for (const s of [1, -1]) { pipe(k, [W(s, 5.1, .7), W(s, 5.2, .6), W(s, 5.5, .42), W(s, 5.45, .25), W(s, 5.2, .12)], .0075, 'main', 4); pipe(k, [W(s, 5.5, .41), W(s, 6.2, .3), W(s, 7.1, .19), W(s, 7.9, .08)], .0075, 'main', 4) }
  // the bent sheet over the gun
  A.prism(k, [[.66, .822], [.86, .828], [1.1, .795], [1.1, .782], [.86, .815], [.66, .8]], { w: .72, b: 0 })
  return id
}
/** What the turret of the KV-1S carries: the cupola with five windows and no lid, the round lid of the loader with its spring bar, fan, periscope cap, slits, pistol ports, the machine gun on its boss in the back. */
export function turretSFittings(k, { y = .814 } = {}) {
  k.at(.303, y, -.445, () => kvCupola(k))
  k.at(-.417, y, -.124, () => { k.lathe([[.29, 0], [.29, .012], [.275, .02], [.258, .02]], { n: 26, hi: [1] }); k.lathe([[.25, 0], [.25, .032], [.238, .044], [0, .05]], { n: 26, hi: [1] }); k.at(0, .046, .06, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .22, .07))); k.at(.24, .03, 0, () => box(k, .12, .05, .2, { b: .01 })); k.at(.285, .03, -.26, () => lz(k, [[0, -.3], [.02, -.3], [.02, .3], [0, .3]], { n: 8 })); k.at(.285, .03, -.58, () => box(k, .08, .05, .05, { b: .01 })) })
  k.at(0, y, .38, () => k.lathe([[.138, 0], [.138, .02], [.12, .045], [.06, .062], [0, .064]], { n: 20, soft: true }))
  k.at(.417, y, .324, () => { k.lathe([[.12, 0], [.12, .014], [.1, .02], [.098, .06], [.084, .15], [.066, .185], [.03, .2], [0, .202]], { n: 16, soft: true }); k.at(0, .012, 0, () => boltRing(k, 6, .11, .01)); k.at(0, .12, .084, () => lz(k, [[.03, 0], [0, .004]], { n: 9, m: 'ink' }), [-.14, 0, 0]) })
  k.at(0, y, -.838, () => k.lathe([[.09, 0], [.09, .018], [.078, .026], [0, .028]], { n: 14, hi: [1] })); for (const [x, z, a] of [[-.476, .55, 0], [-.376, -.75, .25]]) k.at(x, y + .012, z, () => box(k, .14, .03, .07, { b: .008 }), [0, a, 0])
  for (const s of [1, -1]) {
    onSlices(k, CASTS, s, 9, .505, () => dark(k, .15, .018)); onSlices(k, CASTS, s, 9, .33, () => k.lathe([[.05, 0], [.046, .018], [.028, .034], [0, .04]], { n: 12, soft: true }))
    // hooks to lift it by
    onSlices(k, CASTS, s, 6.1, .64, () => A.prism(k, [[-.07, 0], [.05, 0], [.055, .05], [.03, .09], [-.01, .08], [0, .045], [-.03, .032], [-.07, .03]], { w: .04, b: .008 })); onSlices(k, CASTS, s, 15, .66, () => A.prism(k, [[-.06, 0], [.045, 0], [.05, .045], [.025, .08], [-.01, .07], [0, .04], [-.03, .03], [-.06, .028]], { w: .036, b: .008 }))
  }
  const B = [.355, .535, -1.215], n = [.12, .38, -1]
  put(k, B, n, () => { k.lathe([[.27, -.12], [.245, -.01], [.215, .035], [.2, .045], [.15, .047]], { n: 24, soft: true, hi: [3] }); k.at(0, .044, 0, () => boltRing(k, 6, .172, .015)); k.lathe([[.13, .04], [.124, .08], [.096, .118], [.05, .14], [0, .143]], { n: 18, soft: true }) }); k.at(.355, .55, -1.34, () => lz(k, [[0, -.22], [.022, -.22], [.022, -.1], [.03, -.08], [.03, 0]], { n: 8, m: 'frame' }))
}
/** The cupola of the KV-1S and the first KV-85s: a low cast block with five windows under hoods, without a hatch. Its front window looks to +Z. */
export function kvCupola(k) {
  k.lathe([[.348, 0], [.348, .03], [.335, .045], [.3, .05]], { n: 28, hi: [1] }); k.lathe([[.318, .04], [.285, .13], [.25, .158], [.1, .172], [0, .174]], { n: 10, from: 0, hi: [1] }); k.one(() => ring(5, a => k.at(Math.sin(a) * .17, .164, Math.cos(a) * .17, () => bolt(k, .013)), .6))
  for (const a of [0, 1.22, -1.22, 2.58, -2.58]) k.at(0, 0, 0, () => k.at(0, 0, .262, () => { A.prism(k, [[-.05, .04], [.062, .04], [.05, .145], [.03, .16], [-.05, .165]], { w: .215, b: .008 }); put(k, [0, .1, .058], [0, .12, 1], () => dark(k, .17, .05, 'glass')) }), [0, a, 0])
}
/** A rail of round steel along the wall of a turret: a = corners of its slices from and to (see wallPoint), y its height, out: how far it stands off. feet: the numbers of its points that have a foot. */
export function wallRail(k, S, s, a0, a1, y, { out = .055, n = 7, r = .011, feet = [] } = {}) {
  const P = Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)), p = wallPoint(S, s, a, y), q = wallPoint(S, s, a + .05, y), d = [(q[2] - p[2]) * -s, (q[0] - p[0]) * s], l = Math.hypot(...d) || 1; return [p, [p[0] + d[0] / l * out, y + .012, p[2] + d[1] / l * out]] }); pipe(k, [P[0][0], ...P.map(p => p[1]), P[n - 1][0]], r, 'main', 5); for (const i of feet) pipe(k, P[i], r, 'main', 4)
}
/** The mount of the KV-1S: a bent plate as wide as the gap between the cheeks with three bolts at each side, the cast collar with its bolted lid below the barrel. y = 0 is the bore, z = 0 the trunnions. */
export function kvShieldS(k) {
  const c = -.065, R = .378, on = (x, y, fn) => { const a = Math.asin((y - c) / R); put(k, [x, y, Math.cos(a) * R], [0, Math.sin(a), Math.cos(a)], fn) }
  k.at(0, c, 0, () => lx(k, [[R - .06, -.352], [R, -.352], [R, .352], [R - .06, .352]], { n: 30 })); k.one(() => { for (const [x, y] of [[.27, .035], [.27, -.115], [.27, -.275], [-.27, .035], [-.27, -.055], [-.27, -.275]]) on(x, y, () => bolt(k, .03)) })
  const O = (z, w, t, b) => A.oblong(w * 2, t + b, w * .8, 3).map(([x, y]) => [x, y + (t - b) / 2, z])
  skin(k, [O(.22, .235, .24, .35), O(.4, .225, .2, .345), O(.52, .21, .17, .33), O(.6, .188, .145, .305), O(.645, .158, .115, .27)], { soft: true })
  put(k, [0, -.175, .64], [0, 0, 1], () => { k.plate(A.oblong(.3, .155, .04), .012, { m: 'frame', b: 0 }); k.at(0, .01, 0, () => k.plate(A.oblong(.26, .12, .03), .024, { b: .007 })); k.at(0, .033, 0, () => k.one(() => { for (const x of [-.1, .1]) for (const z of [-.035, .035]) k.at(x, 0, z, () => bolt(k, .015)) })) })
  on(.215, -.03, () => k.lathe([[.036, .004], [0, .005]], { n: 12, m: 'ink' })); on(-.27, -.13, () => k.lathe([[.022, .004], [0, .005]], { n: 9, m: 'ink' }))
}

// ================================================================ KV-85: the turret of the IS-85 on a hull with a wider ring
/** That turret in slices, for wallPoint and onSlices: 2 to 6 the bulb of the cheek, 7 the front corner of the side, 10 the widest place, 13 the back corner, 17 the middle of the back. y = 0 the foot, z = 0 the middle of the ring. */
export const CAST85 = (() => {
  const foot = [[.71, .82], [.83, .55], [.92, .27], [.955, 0], [.945, -.33], [.86, -.98], [.78, -1.07], [.62, -1.15], [.42, -1.21], [.25, -1.23], [0, -1.24]], edge = [[.76, .87, .195], [.88, .58, .155], [.99, .28, .115], [1.03, 0, .09], [1.02, -.35, .1], [.94, -1.09, .16], [.86, -1.2, .175], [.7, -1.31, .2], [.48, -1.41, .215], [.29, -1.46, .225], [0, -1.48, .23]]
  const top = [[.66, .74], [.73, .42], [.79, .16], [.82, -.05], [.81, -.35], [.755, -.83], [.7, -.97], [.58, -1.05], [.44, -1.1], [.25, -1.145], [0, -1.16]], bulb = [[.35, .35], [.42, .351], [.52, .338], [.6, .3], [.665, .235], [.712, .13], [.728, 0]]
  return [.02, .075, .11, .15, .19, .225, .245, .36, .5, .62, .7, .755].map(y => {
    const side = edge.map(([x, z, h], i) => { const t = y < h ? (y - .02) / (h - .02) : (y - h) / (.755 - h), e = y < h ? Math.sqrt(1 - (1 - t) * (1 - t)) : t - .09 * Math.sin(t * PI), [a, b] = y < h ? [foot[i], edge[i]] : [edge[i], top[i]]; return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)] })
    const d = Math.min(.335, Math.abs(y - .385)), r = x => { for (let i = 1; i < bulb.length; i++) if (x <= bulb[i][0]) { const [a, b] = [bulb[i - 1], bulb[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])) } return 0 }, z = x => 1.06 + Math.sqrt(Math.max(0, r(x) ** 2 - d * d)); let m = .728; while (r(m) < d) m -= .002
    const end = Math.max(m, side[0][0] - .035)
    return [y < .385 ? y : .385 + (y - .385) * 1.08, [[0, .98], [.346, .98], ...[0, .42, .72, .92].map(t => [lerp(.348, m, t), z(lerp(.35, m, t))]), [end, 1.03], ...side]]
  })
})()
/** Where the wall of slices S has depth z at height y on side s, as a number for wallPoint. */
const atDepth = (S, s, z, y, a = 2.02, b = 16) => { for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (wallPoint(S, s, m, y)[2] > z) a = m; else b = m } return a }
// its roof falls to the front: the height at z
const roof85 = z => .805 - Math.max(0, z - .05) * .087
/** A small lifting hook: a pad with a bent finger. Up is the wall's outside. */
const finger = k => { k.plate(A.oblong(.085, .15, .02), .012, { b: 0 }); pipe(k, [[0, .004, -.055], [0, .035, -.05], [0, .05, .01], [0, .045, .045], [0, .012, .06]], .017, 'main', 6) }
/** The cast turret of the KV-85 with its roof, cheeks that swell round the mount, the weld behind them, hooks, plugs. Returns the id of the wall. */
export function castTurret85(k) {
  const S = CAST85, n = S.length - 1; k.lathe([[1.0, -.075], [1.0, .04]], { n: 30, m: 'frame' })
  A.shell(k, S.map(([y, P], i) => A.slice(P, i < n ? y : (x, z) => roof85(z) - .018)), { soft: true, b: 0 }); const id = k.piece, rim = S[n][1].map(([x, z]) => [x * .975, z * .985]), plate = P => k.plate(both(P), .02, { b: .006 })
  k.at(0, .787, 0, () => plate([[0, .045], [.77, .045], ...rim.slice(10)])); k.at(0, .787, .05, () => plate([[0, .87], [.58, .87], [.645, .69], [.715, .37], [.772, .1], [.775, 0]]), [.087, 0, 0])
  k.at(.42, 0, -.55, () => k.lathe([[.38, .42], [.435, .62], [.462, .74], [.462, .805]], { n: 26, soft: true }))
  for (const s of [1, -1]) {
    pipe(k, [.7, .58, .45, .3, .17, .1].map(y => { const p = wallPoint(S, s, atDepth(S, s, s > 0 ? lerp(1.17, 1.0, (y - .1) / .6) : lerp(1.18, 1.12, (y - .1) / .6), y), y); return [p[0] + s * .001, p[1], p[2] + .002] }), .0085, 'main', 4)
    for (const [z, y] of [[s > 0 ? 1.2 : 1.13, .53], [.95, .6]]) onSlices(k, S, s, atDepth(S, s, z, y), y, () => finger(k)); onSlices(k, S, s, atDepth(S, s, .3, .52), .52, () => k.lathe([[.052, 0], [.048, .012], [0, .018]], { n: 14, hi: [1] }))
  }
  onSlices(k, S, 1, 16.72, .66, () => finger(k)); return id
}
/** What that turret carries: the cupola with six slits and a flat lid of two halves, the loader's lid with its spring, the fan, one tall and one low periscope, the ball for the machine gun in the back. */
export function turret85Fittings(k) {
  const up = (x, z, fn) => k.at(x, roof85(z), z, fn, [z > .05 ? .087 : 0, 0, 0])
  k.at(.42, .8, -.55, () => {
    k.lathe([[.46, -.03], [.452, .03], [.446, .1], [.425, .16], [.385, .205], [.33, .235], [.3, .242]], { n: 28, soft: true }); k.one(() => ring(6, a => k.at(0, .068, 0, () => k.at(0, 0, .443, () => box(k, .125, .028, .02, { m: 'ink', b: 0 })), [0, a, 0]), .07))
    k.lathe([[.306, .228], [.306, .254], [.296, .262], [.262, .262]], { n: 26, hi: [1] }); k.lathe([[.256, .24], [.256, .264], [.246, .272], [0, .276]], { n: 24, hi: [1] }); seam(k, [-.245, .2735, -.03], [.245, .2735, -.03], [0, 1, 0], .012); k.at(0, .275, .1, () => { k.lathe([[.062, 0], [.062, .016], [0, .02]], { n: 10 }); k.at(0, .028, 0, () => box(k, .1, .036, .08, { b: .01 })) })
    k.one(() => { for (const a of [.7, 2.44, 3.84, 5.58]) k.at(Math.sin(a) * .278, .264, Math.cos(a) * .278, () => box(k, .05, .022, .03, { b: 0 }), [0, a, 0]) })
  })
  up(-.36, -.38, () => { k.lathe([[.262, 0], [.262, .008], [.25, .014]], { n: 24 }); k.lathe([[.24, 0], [.24, .024], [.228, .032], [0, .035]], { n: 24, hi: [1] }); k.at(0, .03, .05, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06))) })
  k.at(0, .852, -.11, () => { pipe(k, [[-.48, 0, 0], [.1, 0, 0]], .019, 'main', 7); k.at(-.44, -.02, -.05, () => box(k, .12, .04, .16, { b: .008 })); k.at(.1, -.02, 0, () => box(k, .04, .05, .06, { b: .008 })) })
  up(-.12, .42, () => { k.lathe([[.19, 0], [.19, .022], [.175, .045], [.14, .078], [.08, .1], [0, .106]], { n: 20, soft: true }); k.one(() => ring(4, a => k.at(Math.sin(a) * .185, .01, Math.cos(a) * .185, () => box(k, .07, .03, .05, { b: 0 }), [0, a, 0]), PI / 4)) })
  up(-.42, .37, () => { k.lathe([[.09, 0], [.09, .012], [.07, .018], [.07, .05], [.058, .06], [0, .062]], { n: 16, hi: [1, 3] }); boltRing(k, 6, .08, .01) })
  up(.42, .46, () => { k.lathe([[.11, 0], [.11, .014], [.084, .022], [.082, .09], [.074, .14], [.052, .176], [.024, .19], [0, .192]], { n: 16, soft: true }); boltRing(k, 6, .1, .01); put(k, [0, .11, .081], [0, .1, 1], () => dark(k, .055, .045)) })
  up(.45, .17, () => { k.lathe([[.06, 0], [.06, .02], [.036, .028], [.03, .05], [.012, .056], [.012, .13], [.02, .135], [0, .15]], { n: 8 }) })
  put(k, [.43, .46, -1.35], [.1, .38, -1], () => { k.lathe([[.27, -.15], [.245, -.04], [.222, .006], [.212, .03], [.15, .034]], { n: 24, soft: true, hi: [3] }); k.at(0, .032, 0, () => boltRing(k, 8, .178, .015)); k.lathe([[.14, .026], [.132, .07], [.1, .115], [.05, .135], [0, .138]], { n: 20, soft: true }); k.at(0, .118, -.045, () => lz(k, [[.026, -.02], [.026, .03], [.016, .03]], { n: 8, m: 'frame' })) })
  // the bent sheet that bridges the gap over the mask
  bent(k, [[1.375, .655], [1.32, .712], [1.23, .752], [1.12, .765], [1.0, .752], [.9, .738]], -.345, .345, .016, { soft: true, inner: 'frame' })
}
/** The 85 mm D-5T in its narrow mask: a flange with four great bolts, a short sleeve, a thin plain barrel with a low ring at the muzzle. y = 0 is the bore, z = 0 the trunnions. */
export function gunD5T(k, { tip = 3.455 } = {}) {
  const Q = [[-.06, .3], [.08, .305], [.19, .28], [.28, .22], [.345, .14], [.378, .05], [.384, -.06], [.345, -.19], [.255, -.29], [.11, -.34], [-.06, -.345]], W = .318, at = y => { for (let i = 1; i < Q.length; i++) if (Q[i][1] <= y) { const [a, b] = [Q[i - 1], Q[i]]; return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])) } return .39 }
  A.prism(k, Q, { w: W * 2, b: .008 }); for (const [x, r] of [[-.24, .026], [.24, .034]]) put(k, [x, .12, at(.12)], [0, .35, 1], () => { k.lathe([[r + .012, -.03], [r + .012, .006], [r, .009]], { n: 12 }); k.lathe([[r, .008], [0, .009]], { n: 10, m: 'ink' }) }); for (const s of [1, -1]) put(k, [s * .14, .222, at(.222)], [0, .6, .8], () => bolt(k, .02))
  lz(k, [[.19, .33], [.19, .405], [.175, .42], [.13, .422]], { n: 24, hi: [1] }); k.one(() => ring(4, a => k.at(Math.cos(a) * .2, Math.sin(a) * .2, .35, () => { lz(k, [[.045, 0], [.045, .03], [.03, .045]], { n: 9 }); lz(k, [[.03, .03], [.028, .062], [0, .066]], { n: 6 }) }), PI / 4))
  k.moving('recoil', [0, 0, .5], () => { lz(k, [[.138, .4], [.138, .54], [.132, .57], [.1, .575], [.09, .6]], { n: 20, hi: [1] }); A.barrel(k, [[.56, .084], [1.0, .079], [2.2, .067], [tip - .115, .06], [tip - .11, .068], [tip - .01, .068], [tip, .062]], { n: 16, bore: .0425 }) })
}
/** Low strips on the roof that keep splashes off the wider ring, and the hinges of the front flaps. */
const splash85 = k => { const P = [[-.88, 1.27], [-.43, 1.72], [.43, 1.72], [.88, 1.27]]; for (let i = 1; i < 4; i++) beam(k, [P[i - 1][0], 1.68, P[i - 1][1]], [P[i][0], 1.68, P[i][1]], .05, .018)
  k.mirror(() => { beam(k, [.96, 1.272, 3.283], [1.62, 1.272, 3.283], .02, .02); k.one(() => { for (const x of [1.03, 1.28, 1.52]) put(k, [x, 1.235, 3.318], [0, .66, .75], () => box(k, .03, .012, .1, { b: 0 })) }) }) }
/** The round walls that carry the wider ring beside the hull, down to the shelves. */
export const kvCollar = (k, z = .525, R = 1.07) => k.mirror(() => { const a = Math.asin(.888 / R), P = Array.from({ length: 13 }, (_, i) => { const t = lerp(a, PI - a, i / 12); return [Math.sin(t) * R, Math.cos(t) * R] }); k.at(0, 1.35, z, () => k.plate(P, .318, { b: .01 })) })

// ================================================================ the tanks
/** KV-1 with the 76 mm ZiS-5, Chelyabinsk, summer 1942: the cast turret with a round back and a deep overhang, six wheels with ribs, a rounded back edge of the deck. The number is the one of the tank at Aberdeen. */
models['su-kv-1'] = { family: 'su-kv', real: true, paint: GREEN, build(rig) {
  kvGear(rig, { wheels: 'ribs' })
  rig.add('body', null, k => real(k, () => { kvHull(k); kvFront(k); kvRoof(k); kvDeck(k); kvBack(k); kvGuards(k); kvCable(k, 1); kvCable(k, -1) }))
  const { tur } = kvMount(rig, [0, .565, .848], k => gunZiS5(k), 2.127)
  rig.add('turret', tur, k => {
    let id; real(k, () => { id = castTurret(k); kvTurretFittings(k) })
    for (const s of [1, -1]) wrapFigures(k, '22', .3 * M, (u, v) => { const a = 5.2 + s * u / M / .47; return wallPoint(CAST, s, a, .6 + v / M).map(x => x * M) }, { on: id, wide: .17 * M, w: .042 * M, gap: .06 * M })
  })
  return { tur }
} }

/** KV-8, Chelyabinsk, spring 1942: a KV-1 with the welded turret, a 45 mm gun in a thick jacket and beside it the round hood of the flame thrower. Number and wheels are those of tank 43 of the 507th flame thrower battalion. */
models['su-kv-8'] = { family: 'su-kv', real: true, paint: GREEN, build(rig) {
  kvGear(rig, { wheels: 'star' })
  rig.add('body', null, k => real(k, () => { kvHull(k, { round: false }); kvFront(k, { strips: [-.78, -.65] }); kvRoof(k); kvDeck(k); kvBack(k); kvGuards(k); kvCable(k, 1) }))
  const { tur } = kvMount(rig, [0, .565, .848], k => gunKV8(k), 1.36, { more: [[-.205, -.13, .5]] })
  rig.add('turret', tur, k => {
    let id; real(k, () => { id = weldedTurret(k); kvTurretFittings(k, { y: .888, wall: (s, fn, h) => A.onWall(k, weldWall(s, 3), .35, (h - .268) / .604, fn), ball: [0, .565, -1.432, .28] }) })
    for (const s of [1, -1]) wallNumber(k, '43', weldWall(s, 2), [.56, .54], .39, { s, on: id }); wallNumber(k, '4', weldWall(1, 5), [.16, .52], .27, { on: id }); wallNumber(k, '3', weldWall(1, 5), [.84, .52], .27, { on: id })
  })
  return { tur }
} }

/** KV-2 with the lowered turret, Leningrad, spring 1941: an upright box as high as the hull, a door in its back, the short 152 mm howitzer; flat wheels with round holes, boxes on the shelves, no marks. */
models['su-kv-2'] = { family: 'su-kv', real: true, paint: GREEN, build(rig) {
  kvGear(rig, { wheels: 'disc', rubber: true, split: false })
  rig.add('body', null, k => real(k, () => { kvHull(k); kvFront(k, { bolts: 11 }); kvRoof(k, { guard: false }); kvDeck(k); kvBack(k); kvGuards(k, { boxes: [[-1, -.58, 1.2], [-1, -1.95, .96], [1, -1.95, .96]] }); kvCable(k, 1, { z1: -1.0 }) }))
  const { tur } = kvMount(rig, [0, .945, .755], k => gunM10(k), 1.85)
  rig.add('turret', tur, k => real(k, () => { tallTurret(k) }))
  return { tur }
} }

/** KV-1 with added armour (called KV-1E), Kirov Works, Leningrad, July 1941: thick plates on large bolts stand out from the turret sides and beside the driver, a second driver's plate, the short 76 mm F-32. The tank of the museum at Parola as it was when the Red Army lost it, without marks. */
models['su-kv-1e'] = { family: 'su-kv', real: true, paint: GREEN, build(rig) {
  kvGear(rig, { wheels: 'disc', rubber: true, split: false })
  rig.add('body', null, k => real(k, () => { kvHull(k, { extra: true }); kvFront(k, { bolts: 11, extra: true, eyes: 'six' }); kvRoof(k, { guard: false }); kvScreens(k); kvDeck(k); kvBack(k, { eyes: 'six' }); kvGuards(k, { boxes: [[1, -.84, .95]], brackets: [[2.1, 1], [.85, 1], [-1.4, 1], [-2.6, 1]] }) }))
  const { tur } = kvMount(rig, [0, .615, .83], k => gunF32(k), 1.56)
  rig.add('turret', tur, k => real(k, () => {
    screenedTurret(k); kvTurretFittings(k, { y: .888, wall: () => {}, ball: [0, .655, -1.352, .31], side: [.69, -.145], rear: [.33, -1.18], caps: [.46, .275] })
    k.mirror(() => { for (const [x, z] of [[.62, .13], [.69, -.92]]) pipe(k, [[x - .03, .885, z + .11], [x + .04, .92, z + .11], [x + .15, .945, z + .1], [x + .165, .948, z + .06], [x + .165, .948, z - .06], [x + .15, .945, z - .1], [x + .04, .92, z - .11], [x - .03, .885, z - .11]], .0105, 'main', 5) })
  }))
  return { tur }
} }

/** KV-1S, Chelyabinsk, spring 1943: the light KV with a deck that falls to the back, a small rounded turret with a low cupola, light wheels with holes, drums for fuel on the shelves. Tank 2 at the head of a column of the 6th Guards Tank Regiment. */
models['su-kv-1s'] = { family: 'su-kv', real: true, paint: GREEN, build(rig) {
  kvGear(rig, { wheels: 'holed', w: .65 })
  rig.add('body', null, k => real(k, () => { kvHullS(k); kvFrontS(k); kvDeckS(k); kvGuards(k, KVS); for (const [s, z] of [[1, .35], [1, -.86], [1, -2.18], [-1, -.86], [-1, -2.18]]) kvDrum(k, s, z) }))
  const { tur } = kvMount(rig, [0, .485, .87], k => { kvShieldS(k); k.moving('recoil', [0, 0, .6], () => A.barrel(k, [[.6, .076], [.72, .074], [2.03, .055], [2.03, .063], [2.13, .063]], { n: 16, bore: .04 })) }, 2.13)
  rig.add('turret', tur, k => {
    let id; real(k, () => { id = castTurretS(k); turretSFittings(k); wallRail(k, CASTS, 1, 7.1, 14.6, .685, { n: 12 }); wallRail(k, CASTS, -1, 6.4, 9.6, .685, { n: 6 }); wallRail(k, CASTS, -1, 10.1, 15.2, .685, { n: 9 }) })
    for (const s of [1, -1]) wrapFigures(k, '2', .5 * M, (u, v) => wallPoint(CASTS, s, 7.35 + s * u / M / .22, .43 + v / M * .96).map(x => x * M), { on: id, wide: .29 * M, w: .075 * M })
  })
  return { tur }
} }

/** KV-85, Chelyabinsk, October 1943: the hull of the KV-1S without a ball for the machine gun in front, round walls that carry a wider ring, the large cast turret of the IS-85 with its cupola, the long thin 85 mm gun without a brake. Tank 31 of the 34th Guards Tank Regiment, lower Dnieper, November 1943. */
models['su-kv-85'] = { family: 'su-kv', real: true, paint: GREEN, build(rig) {
  kvGear(rig, { wheels: 'short', w: .65 })
  rig.add('body', null, k => real(k, () => { kvHullS(k); kvFrontS(k, { port: true }); kvDeckS(k, { ring: false, lid: false }); kvCollar(k); kvGuards(k, KV85); splash85(k); for (const s of [1, -1]) { kvDrum(k, s, -.565, { l: 1.0, x: 1.42, bands: [.06], plug: false }); kvDrum(k, s, -2.0, { x: 1.42, bands: [-.3, .27], plug: false }) } }))
  const { tur } = kvMount(rig, [0, .385, 1.07], k => gunD5T(k), 3.455, { at: [0, KV.roof + .06, .525] })
  rig.add('turret', tur, k => {
    let id; real(k, () => { id = castTurret85(k); turret85Fittings(k); wallRail(k, CAST85, 1, 9.9, 16.9, .71, { out: .07, n: 13, feet: [4, 8] }); wallRail(k, CAST85, -1, 11.1, 16.5, .71, { n: 10, feet: [5] }) })
    for (const s of [1, -1]) wrapFigures(k, '31', .41 * M, (u, v) => { const y = .475 + v / M, z = .63 - s * u / M; return wallPoint(CAST85, s, atDepth(CAST85, s, z, y), y).map(x => x * M) }, { on: id, wide: .21 * M, w: .06 * M, gap: .05 * M })
  })
  return { tur }
} }
