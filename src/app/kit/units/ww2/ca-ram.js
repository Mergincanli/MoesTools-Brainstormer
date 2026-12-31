// What Canada built on its Ram tank and its Grizzly: the Kangaroo and the Sexton, from museum pieces, a plan and photographs of 1944. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the running gear, +X its left side.
// The Sexton is drawn in metres inside real(). To be used again (Sexton Mk I, the command Sexton without a gun): ramGear with late: true, heavyBogie, oneNose (the nose in one casting), sextonHull, sextonShield, sextonDeck, sextonBack, sextonRoom.
// To be used again (Ram II with its turret, command tank): ramHull (the round one-piece casting; open: false closes the ring), ramSide (a place on its curved side), ramDeck (engine deck, boxes over the tracks, lamps, back), ramBowGun (the small machine gun housing), ramHatch (the hatch of the driver).
import { rect } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { boltedNose } from './us-sherman.js'
import { earlyBogie } from './us-m7-priest.js'
import { beam, box, brick, handWheel, kit, painted, panel, pipe, put, real, seam, stencil } from './rolling.js'
import { serial } from './uk-cromwell.js'
import { boxBrake, cradle25, gun25 } from './uk-gun-25pdr.js'
import { flank } from './uk-gun-17pdr.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Khaki green. trim is canvas and wood, panel and glow the blue and the green of the regiment's sign; the thick glass of the driver is green too. */
const KHAKI = { main: '#5d6440', frame: '#434638', trim: '#9c8a5c', panel: '#2f4f8c', metal: '#8a8578', rubber: '#3a3937', glow: '#3f8a48', accent: '#f0eee0', ink: '#14140f', glass: '#4f9a6b' }

// ---------------------------------------------------------------- the running gear
/** The dry-pin track that Canada cast: short steel shoes, each with a raised bar that waves across it, and a flat horn on both edges. */
export function dryPinLink(k, w, p) {
  const b = w * .37, q = p * .46, T = [[-1, -.2], [-.72, -.2], [-.3, .24], [.3, .24], [.72, -.2], [1, -.2]].map(([x, z]) => [x * b, z * p]), d = p * .13
  A.begin(k, 'frame'); k.quad([-b, .03, q], [b, .03, q], [b, .03, -q], [-b, .03, -q], [0, 1, 0]); for (const e of [1, -1]) k.quad(...(e > 0 ? [[-b, -.05, q], [b, -.05, q], [b, .03, q], [-b, .03, q]] : [[b, -.05, -q], [-b, -.05, -q], [-b, .03, -q], [b, .03, -q]]), [0, 0, e]); k.quad([-b, -.05, -q], [b, -.05, -q], [b, -.05, q], [-b, -.05, q], [0, -1, 0])
  A.begin(k, 'metal'); for (let i = 0; i + 1 < T.length; i++) { const [a, c] = [T[i], T[i + 1]]; k.quad([a[0], .085, a[1] + d], [c[0], .085, c[1] + d], [c[0], .085, c[1] - d], [a[0], .085, a[1] - d], [0, 1, 0]); for (const e of [1, -1]) { const u = [a[0], .03, a[1] + e * d * 1.5], v = [c[0], .03, c[1] + e * d * 1.5], x = [c[0], .085, c[1] + e * d], y = [a[0], .085, a[1] + e * d]; k.quad(...(e > 0 ? [u, v, x, y] : [v, u, y, x]), [0, .4, e]) } }
  for (const s of [1, -1]) {
    k.at(s * w * .44, 0, 0, () => A.brick(k, w * .12, .1, p * .62, { m: 'metal' }))
    const x = s * w * .46, t = .018, L = [[-p * .4, -.03], [p * .4, -.03], [p * .17, -.2], [0, -.17], [-p * .17, -.2]]; for (const e of [1, -1]) { const F = L.map(([z, y]) => [x + e * t, y, z]), O = (e > 0 ? F : [...F].reverse()); A.begin(k, 'metal'); k.tri(O[0], O[2], O[1], [e, 0, 0]); k.tri(O[0], O[3], O[2], [e, 0, 0]); k.tri(O[0], O[4], O[3], [e, 0, 0]) } for (const [i, j] of [[1, 2], [4, 0]]) { const a = L[i], c = L[j], n = i === 1 ? 1 : -1; k.quad([x + t, a[1], a[0]], [x - t, a[1], a[0]], [x - t, c[1], c[0]], [x + t, c[1], c[0]], [0, 0, n]) }
  }
}
/** The same shoe with fewer corners, for a vehicle that has much else to show. */
export function dryPinLite(k, w, p) {
  const b = w * .37, q = p * .46, T = [[-1, -.2], [-.36, .22], [.36, .22], [1, -.2]].map(([x, z]) => [x * b, z * p]), d = p * .14
  A.begin(k, 'frame'); k.quad([-b, .03, q], [b, .03, q], [b, .03, -q], [-b, .03, -q], [0, 1, 0]); k.quad([-b, -.05, q], [b, -.05, q], [b, .03, q], [-b, .03, q], [0, 0, 1])
  A.begin(k, 'metal'); for (let i = 0; i < 3; i++) { const [a, c] = [T[i], T[i + 1]]; k.quad([a[0], .085, a[1] + d], [c[0], .085, c[1] + d], [c[0], .085, c[1] - d], [a[0], .085, a[1] - d], [0, 1, 0]); k.quad([a[0], .03, a[1] + d * 1.5], [c[0], .03, c[1] + d * 1.5], [c[0], .085, c[1] + d], [a[0], .085, a[1] + d], [0, .4, 1]); k.quad([c[0], .03, c[1] - d * 1.5], [a[0], .03, a[1] - d * 1.5], [a[0], .085, a[1] - d], [c[0], .085, c[1] - d], [0, .4, -1]) }
  for (const s of [1, -1]) {
    const g = [s * w * .38, s * w * .5], h = p * .3; A.begin(k, 'metal'); k.quad(...(s > 0 ? [[g[0], .05, h], [g[1], .05, h], [g[1], .05, -h], [g[0], .05, -h]] : [[g[1], .05, h], [g[0], .05, h], [g[0], .05, -h], [g[1], .05, -h]]), [0, 1, 0]); k.quad(...(s > 0 ? [[g[1], -.05, h], [g[1], -.05, -h], [g[1], .05, -h], [g[1], .05, h]] : [[g[1], -.05, -h], [g[1], -.05, h], [g[1], .05, h], [g[1], .05, -h]]), [s, 0, 0]); for (const e of [1, -1]) { const [a, b] = s * e > 0 ? g : [g[1], g[0]]; k.quad([a, -.05, e * h], [b, -.05, e * h], [b, .05, e * h], [a, .05, e * h], [0, 0, e]) }
    const x = s * w * .46, t = .018, L = [[-p * .38, -.03], [p * .38, -.03], [p * .12, -.2], [-p * .12, -.2]]; A.begin(k, 'metal'); for (const e of [1, -1]) { const F = L.map(([z, y]) => [x + e * (y < -.1 ? .004 : t), y, z]); k.quad(...(e > 0 ? [F[0], F[3], F[2], F[1]] : F), [e, 0, 0]) }
  }
}
/** The heavy Canadian bogie of 1943 and later: a broad box over the springs with a ribbed plate in front of it that narrows downwards, two bolts at its foot, double arms to the wheels, and an arm that carries the return roller up and behind it. The axles are at y = 0. */
export function heavyBogie(k) {
  for (const d of [1, -1]) {
    // the lower arm with its slot holes, the sliding shoe on it, the hub nut
    A.prism(k, [[d * .12, .36], [d * .12, .1], [d * .62, -.1], [d * .8, -.12], [d * .87, 0], [d * .78, .11], [d * .6, .12]], { w: .74, b: .02 }); k.at(.34, .26, d * .42, () => A.brick(k, .14, .1, .44), [d * .36, 0, 0]); k.at(0, .3, d * .4, () => A.brick(k, .6, .13, .4), [d * .3, 0, 0])
    k.at(.36, 0, d * .743, () => k.lathe([[.11, 0], [.1, .05], [.06, .11], [0, .12]], { axis: 'x', n: 7 }))
  }
  // the box over the springs, higher in the middle; the plate in front with its four ribs
  A.prism(k, [[-.46, 1.02], [.46, 1.02], [.47, .66], [.34, .56], [.2, .06], [-.2, .06], [-.34, .56], [-.47, .66]], { w: .62, b: .03 }); A.prism(k, [[-.34, 1.04], [.34, 1.04], [.34, .62], [.21, .02], [-.21, .02], [-.34, .62]], { w: .78, b: .03 })
  k.one(() => { for (const [a, b] of [[-.3, -.17], [-.1, -.06], [.1, .06], [.3, .17]]) k.at(.41, .62, (a + b) / 2, () => A.brick(k, .1, .84, .055), [(a - b) * 1.2, 0, 0]) }); k.at(.4, .11, 0, () => { A.brick(k, .06, .16, .38); k.one(() => { for (const z of [-.1, .1]) k.at(.03, 0, z, () => k.lathe([[.045, 0], [0, .03]], { axis: 'x', n: 5, m: 'frame' })) }) })
  // the arm behind it for the roller, and the bent skid the track slides on
  for (const x of [.27, -.27]) k.at(x, 0, 0, () => A.prism(k, [[-.4, 1.0], [-.44, .8], [-.8, .93], [-.92, .99], [-.9, 1.1], [-.8, 1.12]], { w: .07, b: 0 }))
  k.at(.3, 1.03, -.83, () => k.lathe([[.09, 0], [.09, .06], [.05, .09], [0, .09]], { axis: 'x', n: 7 }))
}
/** The upright springs of the first American tanks with the Canadian track and its flat drive wheel of 17 teeth. The first wheel is a closed dish, the others have open spokes. late: the heavy bogies of 1943 with their roller behind, all wheels with spokes. */
export const ramGear = (rig, { late = false } = {}) => {
  const c = [2.71, .285, -2.15], r = .432, y = .59, lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o }), first = c[0] + .725
  const wheel = open => k => { const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o, ...(late ? { n: 12 } : {}) })
    lx(k, [[r - .1, -.19], [r, -.19], [r, .17], [r - .03, .19], [r - .1, .19]], { m: 'rubber' }); lx(k, [[0, -.18], [r - .1, -.18]], { n: 10 })
    if (open) { lx(k, [[r - .1, .12], [r - .1, .19], [r - .15, .17], [r - .15, .06]], { hi: [1] }); lx(k, [[r - .15, .07], [0, .07]], { n: 10, m: 'ink' }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.13, 0, 0, () => k.at(0, r * .5, 0, () => A.brick(k, .1, r * .5, .13)), [i / 5 * PI * 2, 0, 0]) }); lx(k, late ? [[r * .34, .06], [r * .3, .18], [0, .2]] : [[r * .34, .06], [r * .32, .17], [r * .16, .2], [0, .2]], { n: 10, hi: [1] }) } else { lx(k, [[r - .1, .18], [r - .15, .1], [r * .34, .06], [r * .3, .15], [0, .17]], { hi: [0] }); A.studs(k, 8, r * .5, .08, .02) }
  }
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .196, in: .055, link: late ? dryPinLite : dryPinLink, sag: .014,
    road: late ? [{ at: c.flatMap(q => [q + .725, q - .725]), y, r, look: wheel(true) }] : [{ at: [first], y, r, look: wheel(false) }, { at: c.flatMap(q => [q + .725, q - .725]).filter(q => q !== first), y, r, look: wheel(true) }],
    sprocket: { at: [4.27, 1.34], r: .5, look: k => {
      const P = Array.from({ length: 17 }, (_, i) => [[-.36, .455], [-.1, .56], [.1, .56], [.36, .455]].map(([d, q]) => { const t = (i + d) / 17 * PI * 2; return [Math.sin(t) * q, Math.cos(t) * q] })).flat()
      for (const x of [.29, -.29]) k.at(x, 0, 0, () => A.prism(k, P, { w: .05, b: 0 })); lx(k, [[.3, -.26], [.3, .26]], { m: 'frame' }); lx(k, [[.33, .31], [.32, .345], [.13, .345], [.11, .325], [0, .325]], { n: 18, hi: [0] }); A.studs(k, 9, .225, .345, .042); A.studs(k, 13, .385, .315, .018)
    } },
    idler: { at: [-4.13, 1.3], r: .47, look: late ? k => {
      // a plain dish with a rolled rim, low ribs and a round hub cap
      lx(k, [[0, -.17], [.47, -.17], [.47, .17], [.43, .17], [.4, .1], [.22, .15], [.21, .2], [.15, .23], [.09, .3], [0, .33]], { n: 16, hi: [1, 2] }); A.studs(k, 6, .18, .215, .02); k.one(() => { for (let i = 0; i < 6; i++) k.at(.12, 0, 0, () => k.at(0, .31, 0, () => A.brick(k, .05, .2, .045)), [i / 3 * PI, 0, 0]) })
    } : k => A.spoked(k, .47, { x: [-.16, .16], rim: .08, spokes: 6, arm: .08, hub: .34, bolts: 6, dome: .1, n: 14 }) },
    rollers: { at: c.map(q => (late ? [q - .83, 1.62] : [q, 1.6])), r: .16, look: k => lx(k, [[0, -.18], [.16, -.18], [.16, .18], [.1, .14], [.05, .2], [0, .2]], { n: 10, hi: [1] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => (late ? heavyBogie(k) : earlyBogie(k))); k.at(-.36, 1.3, -4.13, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}

// ---------------------------------------------------------------- the hull
/** The casting in slices from back to front: [z, half width, its lower edge, height of the upright side, half width of the roof, height of the roof]. */
const S = [[-2.72, 1.08, 1.25, 1.35, .94, 1.42], [-2.67, 1.22, 1.21, 1.39, .97, 1.5], [-2.52, 1.3, 1.19, 1.42, .96, 1.585], [-2.14, 1.315, 1.18, 1.46, .93, 1.69], [-1.2, 1.315, 1.18, 1.49, .88, 1.86], [-.84, 1.315, 1.18, 1.5, .86, 1.88], [.4, 1.315, 1.18, 1.5, .84, 1.88], [.56, 1.24, 1.18, 1.5, .82, 1.88], [.8, 1.03, 1.18, 1.5, .78, 1.88], [1.08, .92, 1.15, 1.5, .73, 1.865], [1.22, .885, 1.14, 1.48, .71, 1.79], [1.45, .85, 1.12, 1.42, .7, 1.615], [1.75, .825, 1.1, 1.34, .7, 1.45], [2.02, .81, 1.08, 1.25, .7, 1.31], [2.14, .8, 1.08, 1.17, .72, 1.23]]
const at = z => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < z) i++; const [a, b] = [S[i], S[i + 1]], t = (z - a[0]) / (b[0] - a[0]); return a.map((v, q) => lerp(v, b[q], t)) }
/** The round shoulder between the side and the roof: how far in, how far up. */
const BOW = [[0, 0], [.1, .34], [.3, .64], [.62, .89], [1, 1]]
const edge = z => { const [, w, , ys, wr, yr] = at(z); return BOW.map(([u, v]) => [lerp(w, wr, u), lerp(ys, yr, v)]) }
/** Height of the roof at z, in metres. */
export const ramRoof = z => at(z)[5]
/** The place on its left side at z that lies d metres (along the skin) above y = 1.2. */
const climb = (z, d) => { const w = at(z)[1], P = [[w, 1.2], ...edge(z)]; for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (d <= l || i + 2 === P.length) return [lerp(P[i][0], P[i + 1][0], d / l), lerp(P[i][1], P[i + 1][1], d / l)]; d -= l } }
/** Something painted that follows the curved side: s = 1 left, -1 right; z in metres, d above the lower edge along the skin, r in units. */
export const ramSide = (k, army, s, z, d, r) => A.wrapMark(k, army, r, (u, v) => { const p = z + s * -u / M, [x, y] = climb(p, d + v / M); return [s * x * M, y * M, p * M] })
/** The cast cover of the port in each side, behind the bin: a hood that swells out towards its foot. */
const portCover = k => { const z = -.2, [x, y] = climb(z, .2), o = (w, h, r, d, up) => ({ y: d * M, p: A.oblong(w * M, h * M, r * M, 3).map(([a, b]) => [a, b + up * M]) }); A.on(k, [x * M, y * M, z * M], [1, .12, 0], () => k.loft([o(.27, .34, .1, -.05, 0), o(.26, .33, .1, .015, -.004), o(.21, .26, .09, .07, -.03), o(.15, .15, .06, .115, -.07), o(.09, .09, .04, .122, -.07)], { soft: true })) }
/** The sharp lower edge of the casting, so that only its shoulders look round. */
const foot = ([, w, low]) => [[w - .03, low], [w, low + .02], [w, low + .05]]
const HOLE = [-.03, .74]
/** One casting with round shoulders and a round end, narrow in front between the boxes over the tracks; the three bolted parts of the nose. open: the hole of the turret ring with the room below. Returns the id of the casting, for figures on it. */
export function ramHull(k, { open = true, nose = boltedNose } = {}) {
  nose(k)
  const ring = r => { const L = [...foot(r), ...edge(r[0])]; return [...L, ...[...L].reverse().map(([x, y]) => [-x, y])].map(([x, y]) => m([x, y, r[0]])) }, [z0, z1] = [-.84, .8]
  k.one(() => {
    if (!open) return skin(k, S.map(ring), { soft: true })
    skin(k, S.filter(r => r[0] <= z0).map(ring), { soft: true }); skin(k, S.filter(r => r[0] >= z1).map(ring), { soft: true })
    // the two sides, and the roof between them with half of the hole cut out of each
    k.mirror(() => {
      skin(k, S.filter(r => r[0] >= z0 && r[0] <= z1).map(r => { const E = edge(r[0]), w = r[1], z = r[0] === z0 ? z0 - .012 : r[0] === z1 ? z1 + .012 : r[0]; return [...foot(r), ...E, [r[4] - .04, r[5] - .001], [r[4] - .04, r[5] - .05], [r[4] + .02, r[5] - .1], [w - .09, r[3]], [w - .09, r[2]]].map(([x, y]) => m([x, y, z])) }), { soft: true })
      const P = [[z0 - .012, 0], [z0 - .012, .862], [.4, .842], [.56, .822], [z1 + .012, .782], [z1 + .012, 0]]; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; P.push([HOLE[0] + Math.cos(a) * HOLE[1], Math.sin(a) * HOLE[1]]) }
      k.at(0, 1.88 * M - .03, 0, () => A.prism(k, P.map(([z, x]) => [z * M, x * M, .03]), { b: 0 }), [0, 0, -PI / 2], [-1, 1, 1])
    })
  })
  // the tub between the tracks
  const id = k.piece, w = 2.72
  A.prism(k, m([[2.1, 1.24], [2.2, .47], [open ? .78 : -1, .47], [open ? .78 : -1, 1.24]]), { w, b: 0 }); A.prism(k, m([[-.82, 1.24], [-.82, .47], [-2.2, .5], [-2.46, .8], [-2.46, 1.24]]), { w, b: 0 })
  if (open) { k.mirror(() => k.at(.79 * M, 0, 0, () => A.prism(k, m([[.8, 1.24], [.8, .47], [-.84, .47], [-.84, 1.24]]), { w: .02 * M, b: 0 }))); k.at(0, .52 * M, 0, () => A.brick(k, w - .02, .1, 1.7 * M, { m: 'frame' })) } else k.at(0, .85 * M, 0, () => k.box(w, .76 * M, 2.4 * M, { b: 0 }))
  return id
}
/** The room below the ring: benches along both sides, a rack with rifles, boxes; the ring itself with its bolts and a rail to hold on to. */
export function ramRoom(k) {
  k.at(0, 1.88 * M, HOLE[0] * M, () => { k.lathe(m([[.72, -.06], [.72, .015], [.745, .03], [.8, .03], [.815, .0]]).reverse(), { n: 32, hi: [1] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * PI * 2; k.at(Math.sin(a) * .772 * M, .03 * M, Math.cos(a) * .772 * M, () => k.lathe([[.035, 0], [0, .035]], { n: 4 })) } }) })
  k.mirror(s => {
    k.at(1.0 * M, 1.22 * M, 0, () => A.brick(k, .46 * M, .08, 1.62 * M, { m: 'frame', foot: true })); k.at(.6 * M, 1.02 * M, -.02 * M, () => { k.box(.36 * M, .1, 1.5 * M, { m: 'trim', b: .02 }); for (const z of [-.6, 0, .6]) k.at(0, -.35, z * M, () => A.brick(k, .3, .6, .1, { m: 'frame' })) })
    for (const [z, h, q] of s > 0 ? [[.42, .3, 'main'], [-.5, .36, 'trim']] : [[.3, .36, 'trim'], [-.4, .3, 'main']]) k.at(.98 * M, 1.26 * M, z * M, () => k.box(.5, h * M, .6, { foot: true, m: q, b: .03 }))
  })
}
/** The hatch of the driver at the right: a frame in the slope with thick glass, its lid folded up. */
export function ramHatch(k) {
  k.at(-.42 * M, 1.6 * M, 1.3 * M, () => { A.prism(k, m([[-.22, .28], [.06, .255], [.17, -.03], [.2, -.12], [-.1, -.14]]), { w: .46 * M, b: .05 }); A.on(k, m([0, .11, .118]), [0, .4, .92], () => { k.plate(A.oblong(.68, .4, .07), .03, { b: .01 }); k.at(0, .03, 0, () => k.plate(rect(.54, .28), .012, { m: 'glass', b: 0 })) }) })
  k.at(-.42 * M, 1.875 * M, 1.43 * M, () => { k.plate(A.oblong(.8, .56, .07), .09, { b: .03 }); k.at(0, .09, -.02, () => A.brick(k, .44, .05, .26)); for (const x of [-.32, .32]) k.tube([[x, 0, .22], [x * .9, -.46, .16]], .03, { n: 5, m: 'metal' }); k.at(0, 0, -.28, () => k.lathe([[.06, -.38], [.06, .38]], { axis: 'x', n: 7 })) }, [-.12, 0, 0])
}
/** The housing of the machine gun at the left: a long low casting with round ends, two slits to look through and a flat lid. */
export function ramBowHouse(k) {
  k.at(.38 * M, 1.62 * M, 1.12 * M, () => {
    const o = (w, l, y, r = .16) => A.oblong(w * M, l * M, r * M, 3).map(([x, z]) => [x, y * M, z]); k.one(() => skin(k, [o(.76, .56, -.12, .2), o(.75, .55, .1, .2), o(.72, .5, .15, .18), o(.7, .48, .28, .17), o(.66, .44, .31, .15), o(.5, .3, .32, .1)], { soft: true }))
    k.at(-.02 * M, .315 * M, -.02 * M, () => { k.plate(A.oblong(.5 * M, .3 * M, .1), .05, { b: .02 }); for (const x of [-.26, .26]) k.at(x, .06, -.24, () => A.brick(k, .16, .08, .12)) })
    for (const x of [.1, .26]) k.at(x * M, .22 * M, .238 * M, () => { k.box(.13 * M, .1 * M, .04, { b: .015 }); k.at(0, 0, .02, () => A.brick(k, .15, .05, .03, { m: 'ink' })) }); k.at(-.18 * M, .2 * M, .2 * M, () => k.lathe([[.21, 0], [.2, .06], [.15, .09], [.12, .06]], { axis: 'z', n: 14, hi: [1] }))
  })
}
/** The .30 machine gun in its ball: z = 0 is the ball. */
export function ramBowGun(k) { k.lathe([[.0, -.05], [.12, -.04], [.135, .05], [.1, .12], [.06, .14]], { axis: 'z', n: 12, m: 'frame', soft: true }); k.lathe([[.055, .1], [.055, .66], [.035, .69], [.035, .84], [0, .84]], { axis: 'z', n: 8, m: 'frame', hi: [1] }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .045, .22 + i * .11, () => A.brick(k, .035, .03, .06, { m: 'ink' })) }); return { mouth: [[0, 0, .86]] } }
/** 157 on green over blue: the First Canadian Armoured Carrier Regiment. a: how wide. */
const regiment = (k, a, on) => painted(k, on, () => k.one(() => { for (const [m, e] of [['glow', 1], ['panel', -1]]) { A.begin(k, m); const h = a * .42; const z = e > 0 ? [h, 0] : [0, -h]; k.quad([-a / 2, .006, z[0]], [a / 2, .006, z[0]], [a / 2, .006, z[1]], [-a / 2, .006, z[1]], [0, 1, 0]) } serial(k, '157', a * .4) }))
/** The white 8 of the vehicle: two rings, h high. */
const eight = (k, h, on) => painted(k, on, () => k.one(() => { A.begin(k, 'accent'); for (const [z, r, q] of [[.21, .27, .175], [-.18, .33, .225]]) for (let i = 0; i < 16; i++) { const P = (t, d) => { const a = t / 16 * PI * 2; return [Math.sin(a) * d * h * .92, .012, (z + Math.cos(a) * d) * h] }; k.quad(P(i, r), P(i + 1, r), P(i + 1, q), P(i, q), [0, 1, 0]) } }))
/** Boxes and mudguards over the tracks, lamps, the engine deck, the back. army and star: the signs; number: figures on the back, on: the id of the casting below them. */
export function ramDeck(k, { army, star = .4, number = 'CT160141', on } = {}) {
  const F = Math.atan(.18), roof = (x, z, fn, r = [0, 0, 0]) => k.at(x * M, ramRoof(z) * M + .005, z * M, fn, [z < -1.15 ? -F + r[0] : r[0], r[1], r[2]])
  k.at(0, 1.235 * M, 2.16 * M, () => { k.box(2.7, .1, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .18, .05, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.55, 0, 0])
  const guards = []
  k.mirror(s => {
    // a long box over the track that ends in a sloping mudguard, a taller bin at its back end
    k.at(1.115 * M, 0, 0, () => { A.prism(k, m([[.44, 1.15], [.44, 1.46], [2.16, 1.46], [3.04, 1.09], [3.03, 1.055], [2.5, 1.2], [2.2, 1.21]]), { w: .6 * M, b: .03 }); guards.push(k.piece) }); k.at(1.12 * M, 1.47 * M, .73 * M, () => { k.box(.54 * M, .26 * M, .56 * M, { foot: true, b: .03 }); k.at(0, .26 * M, 0, () => k.box(.57 * M, .07, .59 * M, { foot: true, b: .025 })); k.at(.275 * M, .24 * M, 0, () => A.brick(k, .05, .2, .12, { m: 'metal' })) })
    k.at(1.415 * M, 1.37 * M, 1.7 * M, () => A.brick(k, .04, .18, .12, { m: 'metal' })); k.at(1.2 * M, 1.42 * M, 2.28 * M, () => A.handle(k, .4, .2))
    // the lamp in its cage beside the nose, the lugs with shackles
    k.at(.66 * M, 1.2 * M, 2.4 * M, () => { A.brick(k, .4, .1, .5); A.lampGuard(k, .44, .5, .5); k.at(0, .02, .02, () => A.lamp(k, .15, { foot: .08, cover: true })) }); k.at(.46 * M, .74 * M, 4.9, () => { A.prism(k, [[-.14, .2], [.2, .1], [.26, -.04], [.14, -.12], [-.14, -.14]], { w: .1, b: 0 }); k.at(0, -.02, .16, () => A.shackle(k, { w: .22, l: .36, r: .05 }), [-1.35, 0, 0]) })
    // the deck: two doors over the engine, caps, the angle irons that hold the load, the lugs at the back corners
    roof(.36, -1.84, () => { k.plate(rect(.68 * M, .84 * M, .06), .05, { b: .02 }); k.at(.3, .05, -.5, () => A.handle(k, .3)); k.one(() => { for (const z of [-.44, .44]) k.at(.56, .06, z, () => A.brick(k, .22, .08, .15)) }) }); roof(.8, -1.16, () => k.lathe([[.22, 0], [.21, .06], [.13, .1], [0, .11]], { n: 13, hi: [0] }))
    roof(.86, -1.8, () => A.prism(k, [[-.9, -.12], [.9, -.12], [.9, .12], [-.9, .12]], { w: .05, b: 0 })); roof(.78, -2.5, () => k.at(0, .1, 0, () => { A.prism(k, [[-.12, -.2], [.12, -.2], [.08, .14], [-.08, .14]], { w: .1, b: .01 }) }))
    // the back below the casting: a flat plate at each side, the air cleaner behind it, the lug
    k.at(.72 * M, 1.1 * M, -2.665 * M, () => { k.box(.36 * M, .34 * M, .05, { b: .02 }); const id = k.piece; A.on(k, [0, 0, -.026], [0, 0, -1], () => (s > 0 ? regiment(k, .34, id) : eight(k, .42, id))) }); k.at(.62 * M, 1.06 * M, -2.5 * M, () => k.lathe([[.2, -.3], [.2, .24]], { n: 12, m: 'frame' })); A.on(k, m([.58, .66, -2.36]), [0, -.4, -1], () => { A.brick(k, .26, .2, .22, { foot: true }); k.at(0, .15, 0, () => A.shackle(k, { w: .22, l: .32 })) })
    k.at(.2 * M, .92 * M, -2.47 * M, () => { k.box(.385 * M, .56 * M, .07, { b: .02 }); for (const y of [-.28, .28]) k.at(.3, y, -.05, () => A.brick(k, .24, .08, .05)) }); k.at(.12 * M, 1.2 * M, -2.58 * M, () => A.brick(k, .3, .1, .5, { m: 'frame' })); k.at(1.02 * M, 1.28 * M, -2.7 * M, () => k.lathe([[0, -.06], [.07, -.06], [.07, .06]], { axis: 'z', n: 8, m: 'ink' }))
    for (const z of [.9, -2.3]) k.at(edge(z)[4][0] * M, ramRoof(z) * M - .03, z * M, () => A.liftEye(k, .13), [0, PI / 2, 0])
  })
  k.mirror(() => portCover(k)); if (star) for (const s of [1, -1]) ramSide(k, army, s, -.6, .3, star)
  // the armoured mouth for the air behind the ring, with its grille on top
  roof(0, -1.08, () => { A.prism(k, [[-.42, -.04], [.3, -.02], [.24, .14], [-.38, .3]], { w: 1.04 * M, b: .03 }); k.at(0, .235, -.08, () => A.louvre(k, .92 * M, .3 * M, { kind: 'mesh', n: 3, cross: 9, rim: .05 }), [.25, 0, 0]) })
  // what the regiment painted in front: its sign on the left guard, an 8 on the right one, the star for the flyers on the deck
  A.on(k, m([1.115, 1.275, 2.62]), [0, .92, .387], () => regiment(k, .52, guards[0])); A.on(k, m([-1.115, 1.215, 2.76]), [0, .92, .387], () => eight(k, .6, guards[1]))
  roof(0, -1.84, () => { k.at(0, .06, 0, () => { A.wrapMark(k, army, .62); painted(k, k.piece, () => k.lathe([[.66, 0], [.66, .004], [.75, .004], [.75, 0]].reverse(), { n: 30, m: 'accent' })) }) })
  if (number) k.at(0, 1.345 * M, -2.723 * M, () => A.on(k, [0, 0, 0], [0, 0, -1], () => serial(k, number, .235, { on })))
}
/** What the infantry left on the back: rolls of canvas along both sides, packs, helmets, a can. The star between them stays free. */
export function ramLoad(k) {
  for (const [x, z, l, r] of [[-.86, -1.78, .95, .25], [.86, -1.7, .7, .22]]) k.at(x * M, ramRoof(z) * M + .12, z * M, () => A.bedroll(k, l * M, r, 'trim'), [0, PI / 2, .18])
  const pack = (x, y, z, r) => k.at(x * M, y * M, z * M, () => { k.box(.46, .4, .3, { m: 'trim', foot: true, b: .06 }); k.at(0, .32, .02, () => k.box(.5, .12, .34, { m: 'trim', b: .04 })); k.at(0, .16, .17, () => A.brick(k, .26, .2, .06, { m: 'trim' })) }, r), tin = (x, y, z, r = [0, 0, 0]) => k.at(x * M, y * M, z * M, () => { k.lathe([[.3, 0], [.3, .02], [.19, .05], [.17, .13], [.1, .19], [0, .2]], { n: 14, soft: true }) }, r)
  pack(.93, 1.825, -.62, [0, 1.3, -.2]); pack(-.93, 1.825, .02, [0, -1.5, .2]); k.at(.8 * M, 1.64 * M, -2.22 * M, () => A.jerrycan(k), [-.2, .1, 0]); for (const z of [-1.55, -1.85, -2.12]) tin(-.72, ramRoof(z) + .16, z, [-.1, 0, .12])
  A.cable(k, m([[-1.02, 1.74, -2.2], [-1.03, 1.8, -1.7], [-1.0, 1.84, -1.2], [-1.02, 1.835, -.6], [-1.01, 1.83, -.1]]), { r: .045, step: 2 })
}
// Ram Kangaroo, 1944: a tank without a turret. One round low casting with a wide open ring on its roof, benches below it, a small machine gun housing at the left of the front and the lid of the driver at the right, the bolted nose, long boxes with sloping mudguards over the tracks.
models['ca-ram-kangaroo'] = { family: 'ca-ram', real: true, paint: KHAKI, paints: { uk: { main: '#565c3c', frame: '#3f4234' } }, build(rig, u) {
  ramGear(rig)
  rig.add('body', null, k => { const on = ramHull(k); ramRoom(k); ramHatch(k); ramBowHouse(k); ramDeck(k, { army: u.army, on }); ramLoad(k); k.at(.72 * M, 1.85 * M, .84 * M, () => A.aerial(k, 2.4)) })
  // the gun in the bow is all it has: it turns in its ball, not the vehicle's roof
  const g = rig.node(null, m([.2, 1.82, 1.375])); rig.main = rig.add('main', g, k => ramBowGun(k)); rig.tick.push(q => { g.rotation.y = Math.max(-.5, Math.min(.5, q.aim ?? 0)) })
  return { tur: g }
} }

// ---------------------------------------------------------------- the Sexton, in metres inside real()
/** Its khaki green. frame is also the black of the camouflage, panel and glow the red and the blue of the artillery sign. */
const SEXTON = { main: '#706d48', frame: '#34362d', trim: '#a3905f', panel: '#b03a2c', metal: '#8f8a7b', rubber: '#3a3937', glow: '#2b4f9e', accent: '#f0eee0', ink: '#14140f', glass: '#b6d0d2' }
const W = 1.3175, IN = .82, G = [.15, 2.142, 1.3], R = .44
/** The black clouds of 1943 and 1944, painted over the upper edges and along the foot: balls [x, y, z, r] in metres; x = 9: on both sides. */
const CLOUDS = [[9, 2.42, 1.3, .3], [9, 2.52, .86, .3], [9, 2.38, .5, .22], [9, 2.24, .2, .15], [9, 1.2, 1.55, .26], [9, 1.16, 1.12, .27], [9, 1.22, .66, .38], [9, 1.12, .24, .24], [9, 1.68, -1.02, .29], [9, 1.5, -1.5, .27], [9, 1.52, -1.95, .24], [9, 1.74, -2.3, .27], [9, 1.95, -2.62, .28], [9, 1.3, 2.62, .24], [9, 1.36, 2.24, .2],
  [-.72, 2.5, 1.34, .34], [-.28, 2.4, 1.34, .26], [-1.05, 1.74, 1.6, .24], [.98, 2.4, 1.3, .4], [.8, 1.66, 1.66, .26], [-.3, 1.4, 2.1, .34], [.25, 1.46, 1.9, .3], [.55, .98, 2.86, .26], [-.55, 1.66, -2.8, .3], [.1, 1.7, -2.8, .24], [.7, 1.66, -2.8, .3], [.3, 1.8, -1.9, .34], [-.4, 1.84, -1.5, .3]]
const clouds = { m: 'frame', grain: .42, f: (x, y, z) => { let f = -9; const a = Math.abs(x) / M; for (const [c, h, l, r] of CLOUDS) { const d = c === 9 ? (a - W) * .8 : x / M - c, q = r - Math.hypot(d, y / M - h, z / M - l); if (q > f) f = q } return f * M } }
/** The nose in one casting: bolted along its upper edge, a slope down to a round crest, bulging at both ends over the last gears, hollow between them below; two pairs of lugs in the hollow. */
export function oneNose(k) {
  const end = [[2.3, 1.262], [2.55, 1.16], [2.79, 1.035], [2.93, .92], [2.985, .77], [2.95, .61], [2.83, .495], [2.58, .435], [2.2, .435]], mid = [[2.3, 1.262], [2.55, 1.16], [2.78, 1.035], [2.9, .935], [2.905, .84], [2.82, .74], [2.72, .62], [2.52, .49], [2.2, .435]]
  const S = [[-.79, 1, .1], [-.77, 1, .035], [-.72, 1, 0], [-.6, 1, 0], [-.48, .62, 0], [-.38, .12, 0], [-.3, 0, 0]], c = [2.45, .84], ring = ([x, t, d]) => end.map(([z, y], i) => { let q = [lerp(mid[i][0], z, t), lerp(mid[i][1], y, t)]; const l = Math.hypot(q[0] - c[0], q[1] - c[1]); if (d && i > 1 && i < 8) q = q.map((v, j) => lerp(v, c[j], d / l)); return [x, q[1], q[0]] })
  skin(k, [...S, ...S.map(([x, t, d]) => [-x, t, d]).reverse()].map(ring), { soft: true })
  for (const s of [1, -1]) { for (const x of [.36, .45]) flank(k, s * x, [[2.76, .74], [2.9, .72], [2.93, .66], [2.9, .6], [2.72, .56]], .028, { b: .004 }); k.at(s * .405 - .08, .665, 2.89, () => k.rod(.016, .16, { axis: 'x', m: 'metal', n: 8 })) }
}
/** The welded hull: the slope before the driver, the long mudguards with their boxes, side plates that run on to the back in one line (high round the gun, a dip along the engine, boxes at the end), the front plate that leans back, the wall before the engine. open: the hatch of the driver stands up. Returns the ids of the plates, for signs on them. */
export function sextonHull(k, { open = true } = {}) {
  const id = {}, th = .022
  // the tub between the tracks
  A.prism(k, [[2.28, 1.2], [2.36, .46], [-2.2, .5], [-2.46, .78], [-2.46, 1.24], [1.6, 1.24]], { w: 1.6, b: 0 })
  // the slope between the guards, with the bolts of the nose along its foot
  panel(k, [[-IN, 1.281, 2.307], [IN, 1.281, 2.307], [IN, 1.548, 1.705], [-IN, 1.548, 1.705]], { out: [0, 1, .5], th: .03 }); id.slope = k.piece; k.at(0, 1.284, 2.3, () => { box(k, 1.58, .05, .09, { b: .008 }); k.one(() => { for (let i = 0; i < 17; i++) k.at((i - 8) * .09, .024, .0, () => k.lathe([[.026, 0], [0, .028]], { n: 6 })) }) }, [.42, 0, 0])
  for (const s of [1, -1]) {
    // the side: one plate from the front to the back, a seam where the wall of the engine meets it
    id[s] = panel(k, [[1.713, 1.19], [1.713, 1.53], [1.32, 2.449], [.658, 2.449], [.218, 2.188], [-.983, 2.188], [-.983, 1.709], [-2.245, 1.573], [-2.245, 1.888], [-2.915, 1.888], [-2.915, 1.19]].map(([z, y]) => [s * W, y, z]), { out: [s, 0, 0], th, hi: [1, 2, 3, 4, 6, 8] }).id
    seam(k, [s * W, 1.2, -.983], [s * W, 1.7, -.983], [s, 0, 0], .012); seam(k, [s * W, 1.53, 1.713], [s * W, 1.2, 1.713], [s, 0, 0], .012)
    // the guard: outer and inner wall, top, the flap that hangs down in front of the track
    const o = s * W, i = s * IN; panel(k, [[1.713, 1.19], [1.713, 1.53], [2.7, 1.349], [2.86, 1.13], [2.76, 1.06], [2.62, 1.19]].map(([z, y]) => [o, y, z]), { out: [s, 0, 0], th, hi: [1, 2] }); panel(k, [[1.713, 1.53], [2.8, 1.33], [2.955, 1.08], [2.66, 1.06], [2.3, 1.2], [1.713, 1.5]].map(([z, y]) => [i, y, z]), { out: [-s, 0, 0], th })
    id['g' + s] = panel(k, [[o, 1.53, 1.713], [i, 1.53, 1.713], [i, 1.33, 2.8], [o, 1.349, 2.7]], { out: [0, 1, 0], th, hi: [2] }).id; id['f' + s] = panel(k, [[o, 1.349, 2.7], [i, 1.33, 2.8], [i, 1.08, 2.955], [o, 1.13, 2.86]], { out: [0, .5, 1], th, hi: [2] }).id
    put(k, [s * 1.07, 1.443, 2.27], [0, .983, .185], () => { box(k, .44, .05, .62, { b: .01 }); k.at(s * -.232, .012, 0, () => k.rod(.014, .56, { axis: 'z', m: 'main', n: 6 }), [0, 0, 0]); k.at(s * .23, .0, .0, () => box(k, .05, .04, .07, { m: 'metal', b: .006 })) }); 
    // the strip that hides the rough top of the wall: wide in the front corner
    const F = [[.42, 1.31], [W, 1.31], [W, .66], [1.19, .67], [1.18, .92], [1.14, 1.06], [1.04, 1.14], [.8, 1.18], [.42, 1.22]]; if (s < 0) F[0][0] = F[8][0] = .3; else F[0][0] = F[8][0] = .82; panel(k, F.map(([x, z]) => [s * x, 2.45, z]), { out: [0, 1, 0], th: .02 })
    // the box at the back with its lid, the shelf before it
    panel(k, [[o, 1.888, -2.245], [i, 1.888, -2.245], [i, 1.888, -2.915], [o, 1.888, -2.915]], { out: [0, 1, 0], th, hi: [0, 3] }); id['b' + s] = panel(k, [[o, 1.19, -2.915], [i, 1.19, -2.915], [i, 1.888, -2.915], [o, 1.888, -2.915]], { out: [0, 0, -1], th, hi: [2] }).id
    panel(k, [[o, 1.5, -2.245], [i, 1.5, -2.245], [i, 1.888, -2.245], [o, 1.888, -2.245]], { out: [0, 0, 1], th }); panel(k, [[i, 1.19, -2.245], [i, 1.888, -2.245], [i, 1.888, -2.915], [i, 1.19, -2.915]], { out: [-s, 0, 0], th }); panel(k, [[o, 1.69, -.983], [i, 1.69, -.983], [i, 1.54, -2.245], [o, 1.54, -2.245]], { out: [0, 1, 0], th })
    k.at(s * 1.07, 1.19, -.6, () => brick(k, .5, .02, 4.62, { m: 'frame' }))
  }
  // the front plate in three parts: right with the hatch, below the gun, left with the notch of the sight
  const z = y => 1.713 - (y - 1.53) * .4277, n = [0, .393, .919], p = (x, y, d = 0) => [x, y + n[1] * d, z(y) + n[2] * d], q = P => P.map(([x, y]) => p(x, y)), a = G[0] - .4, b = G[0] + .4, H = [-.72, -.3, 1.6, 1.93]
  id.right = panel(k, q([[-W, 1.53], [H[0], 1.53], [H[0], H[3]], [H[1], H[3]], [H[1], 1.53], [a, 1.53], [a, 2.449], [-W, 2.449]]), { out: n, th, hi: [6] }).id; panel(k, q([[H[0], 1.53], [H[1], 1.53], [H[1], H[2]], [H[0], H[2]]]), { out: n, th }); panel(k, q([[a, 1.53], [b, 1.53], [b, 1.74], [a, 1.74]]), { out: n, th })
  id.left = panel(k, q([[b, 1.53], [W, 1.53], [W, 2.449], [.79, 2.449], [.79, 2.25], [.72, 2.16], [.6, 2.3], [.6, 2.449], [b, 2.449]]), { out: n, th, hi: [2, 7] }).id
  // the flap of that notch, folded aside on its pin
  put(k, p(.99, 2.16, .004), n, () => { k.plate([[-.18, -.1], [.19, -.1], [.24, -.05], [.24, .02], [.08, .12], [-.17, .12]].map(([x, y]) => [-x, y]), .018, { b: .004 }); k.at(.2, .018, -.06, () => k.lathe([[.03, 0], [.03, .012], [0, .016]], { n: 8 })); k.at(-.16, .01, .13, () => box(k, .06, .03, .04, { b: .005 })) }, [0, 1, 0])
  // the frame of the driver's hatch, its thick lid with a raised slit piece
  put(k, p((H[0] + H[1]) / 2, (H[2] + H[3]) / 2, .002), n, () => { for (const [x, y, w, l] of [[0, .195, .5, .05], [0, -.195, .5, .05], [.235, 0, .05, .4], [-.235, 0, .05, .4]]) k.at(x, .012, y, () => box(k, w, .024, l, { b: .005 })); k.at(0, -.05, 0, () => brick(k, .42, .004, .34, { m: 'ink', low: false })) })
  const lid = () => { k.plate(A.oblong(.5, .4, .05), .035, { b: .008 }); k.at(0, .035, 0, () => { k.plate([[-.16, -.07], [-.05, -.12], [.05, -.12], [.16, -.07], [.16, .07], [.05, .12], [-.05, .12], [-.16, .07]], .035, { b: .01 }); k.at(0, .036, .01, () => box(k, .2, .03, .09, { b: .006 })); k.at(0, .052, -.0, () => brick(k, .16, .006, .03, { m: 'ink' })) }); for (const x of [-.17, .17]) k.at(x, .03, .205, () => k.at(-.04, 0, 0, () => k.lathe([[0, 0], [.02, 0], [.02, .08], [0, .08]], { axis: 'x', n: 7 }))) }
  if (open) { const y = 2.0, h = p((H[0] + H[1]) / 2, y, .22); put(k, h, [0, .985, -.17], lid, [0, 0, -1]); pipe(k, [[h[0] + .02, y - .01, h[2] + .1], [h[0] + .02, 1.6, h[2] + .18]], .009, 'metal', 5) } else put(k, p((H[0] + H[1]) / 2, (H[2] + H[3]) / 2, .02), n, lid)
  // the round foot of the shield that grows out of the plate, with its rim
  { const N = 20, P = []; for (let i = 0; i <= N; i++) { const t = lerp(-PI * .5, PI * .5, i / N), x = G[0] + Math.sin(t) * R, f = G[2] + Math.cos(t) * R; P.push([x, f]) } k.one(() => { A.begin(k); for (let i = 0; i < N; i++) { const [u, v] = [P[i], P[i + 1]], y0 = ([, f]) => Math.max(1.53, 1.53 + (1.713 - f) / .4277); const a0 = Math.min(1.755, y0(u)), a1 = Math.min(1.755, y0(v)); if (a0 >= 1.754 && a1 >= 1.754) continue; k.quad([u[0], a0, u[1]], [v[0], a1, v[1]], [v[0], 1.755, v[1]], [u[0], 1.755, u[1]], [[u[0] - G[0], 0, u[1] - G[2]], [v[0] - G[0], 0, v[1] - G[2]], [v[0] - G[0], 0, v[1] - G[2]], [u[0] - G[0], 0, u[1] - G[2]]]) } })
    k.at(G[0], 0, G[2], () => A.arc(k, [R - .1, R + .02], [1.735, 1.765], [-.86, .86], { axis: 'y', n: 14 })) }
  // the wall before the engine with its clips
  id.wall = panel(k, [[-W, 1.6, -.983], [W, 1.6, -.983], [W, 2.188, -.983], [-W, 2.188, -.983]], { out: [0, 0, -1], th, hi: [2] }).id; k.one(() => { for (const [x, y] of [[-.95, 2.12], [-.4, 2.06], [-.1, 2.12], [.3, 2.05], [.55, 2.12], [1.0, 2.1], [-.75, 1.95], [.75, 1.94]]) k.at(x, y, -1.0, () => box(k, .045, .035, .04, { b: .004 })) })
  return id
}
/** The two bent plates that turn with the gun and close the gap beside it: a quarter of a drum each, a cheek along the gun, a flat top. The middle of the turning circle is x = 0, z = 0. */
export function sextonShield(k) {
  const g = .165, a = Math.asin(g / R), y0 = 1.768, y1 = 2.45
  for (const s of [1, -1]) {
    const P = Array.from({ length: 9 }, (_, i) => { const t = lerp(a, PI * .5, i / 8); return [s * Math.sin(t) * R, Math.cos(t) * R] }), foot = z => Math.max(y0, 1.53 + (1.713 - G[2] - z) / .4277 - .04)
    k.one(() => { A.begin(k); for (let i = 0; i < 8; i++) { const [u, v] = [P[i], P[i + 1]]; for (const [d, w] of [[1, 0], [-1, .02]]) { const f = ([x, z], y) => [x * (1 - w / R), y, z * (1 - w / R)], N = [u, v, v, u].map(([x, z]) => [x * d, 0, z * d]), Q = [f(u, foot(u[1])), f(v, foot(v[1])), f(v, y1), f(u, y1)]; if (s * d < 0) { Q.reverse(); N.reverse() } k.quad(...Q, N) } } }); const shell = k.piece
    panel(k, [[s * g, y0, P[0][1]], [s * g, y1, P[0][1]], [s * g, y1, -.04], [s * g, y0, .16]], { out: [-s, 0, 0], th: .02, hi: [0] }); panel(k, [...P, [s * g, 0]].map(([x, z]) => [x, y1 + .004, z]), { out: [0, 1, 0], th: .018 })
    k.piece = shell; for (const [t, y] of [[.7, 2.36], [.7, 1.9], [1.1, 2.1]]) put(k, [s * Math.sin(t) * R, y, Math.cos(t) * R], [s * Math.sin(t), 0, Math.cos(t)], () => k.lathe([[.018, 0], [.016, .006], [0, .008]], { n: 8 }))
  }
}
/** What stands round the gun: the carriers of the trunnions on their beam, the sight with its cone, two hand wheels with the seat of the layer; it turns with the gun. x = 0, z = 0 as in sextonShield. */
export function sextonLayer(k) {
  for (const s of [1, -1]) { flank(k, s * .215, [[-.05, 2.2], [.05, 2.2], [.16, 2.0], [.2, 1.5], [-.26, 1.5], [-.2, 1.9]], .045, { b: .008 }); k.at(s * .24, 2.12, -.06, () => k.lathe([[0, 0], [.07, 0], [.07, s * .05], [.04, s * .06], [0, s * .06]], { axis: 'x', n: 14 })); beam(k, [s * .215, 1.62, -.2], [s * .215, 1.44, -.52], .06, .09) }
  k.at(.36, 2.2, -.2, () => { k.at(0, 0, -.02, () => k.lathe([[.1, 0], [.1, .02], [.035, .2], [.022, .21], [0, .21]], { axis: 'x', m: 'metal', n: 18, hi: [0] })); box(k, .05, .2, .24, { b: .01 }); k.at(0, .1, -.02, () => { k.lathe([[.035, 0], [.028, .06], [.05, .07], [.05, .13], [.03, .15], [0, .15]], { m: 'main', n: 12, hi: [2] }); k.at(0, .1, -.04, () => k.lathe([[0, -.1], [.024, -.1], [.02, 0]], { axis: 'z', m: 'rubber', n: 8 })); k.at(0, .17, .02, () => box(k, .04, .08, .05, { m: 'metal', b: .006 })) }) }); beam(k, [.22, 2.1, -.1], [.36, 2.16, -.2], .05, .05)
  put(k, [.44, 1.84, -.44], [.12, .2, -1], () => handWheel(k, .12, 'main')); put(k, [.34, 1.9, -.52], [-.2, .3, -1], () => handWheel(k, .1, 'main')); pipe(k, [[.44, 1.84, -.42], [.4, 1.82, -.2], [.25, 1.8, -.1]], .022); pipe(k, [[.2, 1.5, -.46], [.42, 1.42, -.74]], .022)
  k.at(.46, 1.5, -.8, () => { k.lathe([[.02, -.26], [.02, 0]], { n: 8 }); k.lathe([[.15, 0], [.17, .015], [.17, .05], [.14, .065], [0, .06]], { m: 'rubber', n: 15, hi: [2] }) })
}
/** The open room: floor boards, the shelves over the tracks, the beam under the gun, the pit and the seat of the driver with his levers and dials, the lockers for shells and charges, the wireless, tins and tubes on the walls. */
export function sextonRoom(k) {
  const f = 'frame'
  k.at(0, .93, -.2, () => box(k, 1.6, .03, 1.52, { m: 'metal', b: 0 })); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, .947, .42 - i * .24, () => brick(k, 1.58, .006, .012, { m: 'ink' })); k.at(-.05, .947, -.2, () => brick(k, .012, .006, 1.5, { m: 'ink' })) }); k.at(0, .7, 1.1, () => box(k, 1.6, .02, 1.1, { m: f, b: 0 })); panel(k, [[-.8, .93, .56], [.8, .93, .56], [.8, .7, .56], [-.8, .7, .56]], { out: [0, 0, 1], th: .02 })
  for (const s of [1, -1]) { panel(k, [[s * W, 1.215, 1.7], [s * .8, 1.215, 1.7], [s * .8, 1.215, -.97], [s * W, 1.215, -.97]], { out: [0, 1, 0], th: .02 }); panel(k, [[s * .8, .7, 1.7], [s * .8, 1.215, 1.7], [s * .8, 1.215, -.97], [s * .8, .7, -.97]], { out: [-s, 0, 0], th: .02 }) }
  panel(k, [[-W, .93, -.96], [W, .93, -.96], [W, 1.62, -.96], [-W, 1.62, -.96]], { out: [0, 0, 1], th: .02 })
  k.at(0, 1.3, .66, () => box(k, 1.84, .2, .2, { b: .015 }))
  // the driver: seat, levers, wheel-less; the row of dials before him
  k.at(-.46, .98, .98, () => { box(k, .4, .09, .36, { m: f, b: .02 }); k.at(0, .28, -.2, () => box(k, .38, .4, .07, { m: f, b: .02 }), [-.14, 0, 0]); k.at(0, -.14, 0, () => brick(k, .3, .2, .3, { m: f })) }); for (const x of [-.36, -.52]) { pipe(k, [[x, .72, 1.42], [x, 1.16, 1.3]], .014, 'metal'); k.at(x, 1.16, 1.3, () => k.lathe([[0, -.05], [.022, -.04], [.022, .06], [0, .07]], { m: 'rubber', n: 7 })) }
  k.at(-.66, 1.42, 1.62, () => { box(k, .4, .15, .05, { m: f, b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .09, .01, -.026, () => k.lathe([[0, -.006], [.032, -.006], [.032, 0]], { axis: 'z', m: 'accent', n: 10 })) }) }, [-.2, 0, 0])
  // the lockers at the right: one on the shelf, one beside it down to the floor, open racks with the rounds in them
  k.at(-1.055, 1.68, -.68, () => { box(k, .48, .92, .54, { b: .015 }); k.at(0, .465, 0, () => { box(k, .44, .03, .48, { b: .008 }); k.at(0, .02, .2, () => box(k, .08, .02, .03, { m: 'metal', b: 0 })) }) }); k.at(-.43, 1.52, -.815, () => { box(k, .74, 1.18, .28, { b: .015 }); k.at(0, .595, 0, () => { box(k, .7, .03, .24, { b: .008 }) }) })
  for (const [x, z, w, y0, r, c, pitch] of [[-1.055, -.408, .42, 1.3, 4, 4, .1], [-.43, -.673, .68, 1.3, 4, 6, .11]]) { k.at(x, y0 + .23, z, () => brick(k, w, .46, .004, { m: 'ink' })); k.one(() => { for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) k.at(x + (j - (c - 1) / 2) * pitch, y0 + .06 + i * .115, z, () => k.lathe([[.042, 0], [0, .02]], { axis: 'z', m: (i + j) % 5 ? 'trim' : 'metal', n: 6 })) }) }
  // the wireless in its housing at the left, its front corner cut off, a lattice before the sets; the round seat on the wall
  k.one(() => { A.begin(k); const P = [[W - .03, -.18], [.98, -.18], [.8, -.42], [.8, -.96], [W - .03, -.96]], y = [1.215, 2.13]; for (let i = 0; i < 4; i++) { const [a, b] = [P[i], P[i + 1]], n = [a[1] - b[1], 0, b[0] - a[0]], t = n[0] * ((a[0] + b[0]) / 2 - 1.05) + n[2] * ((a[1] + b[1]) / 2 + .57) < 0 ? -1 : 1, Q = [[a[0], y[0], a[1]], [b[0], y[0], b[1]], [b[0], y[1], b[1]], [a[0], y[1], a[1]]]; if (t > 0) Q.reverse(); k.quad(...Q, n.map(v => v * t)) } }); panel(k, [[W - .03, -.17], [.97, -.17], [.79, -.41], [.79, -.96], [W - .03, -.96]].map(([x, z]) => [x, 2.14, z]), { out: [0, 1, 0], th: .02 })
  put(k, [.795, 1.68, -.7], [-1, 0, 0], () => { brick(k, .46, .01, .72, { m: 'ink' }); for (const y of [-.2, .05]) k.at(0, .012, y, () => { box(k, .4, .02, .2, { m: f, b: .004 }); k.one(() => { for (const x of [-.12, .0, .12]) k.at(x, .012, .02, () => k.lathe([[.034, 0], [.03, .006], [0, .008]], { m: 'metal', n: 9 })) }) }); k.one(() => { for (const x of [-.18, -.06, .06, .18]) k.at(x, .03, 0, () => brick(k, .012, .012, .72)); for (const y of [-.24, -.08, .08, .24]) k.at(0, .034, y, () => brick(k, .46, .012, .012)) }) })
  k.at(.38, 1.42, -.86, () => { k.lathe([[.15, 0], [.17, .015], [.17, .05], [.14, .065], [0, .06]], { m: 'rubber', n: 15, hi: [2] }); k.at(0, -.04, -.06, () => box(k, .08, .06, .12, { b: .008 })) })
  // on top of the wireless a fire extinguisher and the foot of the aerial; on the walls a satchel, a tube, an extinguisher
  k.at(1.13, 2.2, -.88, () => { k.lathe([[0, 0], [.04, .01], [.055, .04], [.055, .24], [.03, .29], [.022, .4], [0, .4]], { axis: 'z', m: 'metal', n: 9 }); for (const z of [.08, .2]) k.at(0, -.03, z, () => box(k, .13, .05, .03, { b: 0 })) })
  k.at(1.24, 2.05, .3, () => pipe(k, [[0, .0, .6], [0, -.02, -.4]], .03)); k.at(-1.27, 2.0, .1, () => pipe(k, [[0, .0, .7], [0, .0, -.42]], .03)); k.at(1.24, 2.26, .82, () => k.lathe([[0, 0], [.05, .01], [.055, .04], [.055, .26], [.03, .3], [0, .3]], { axis: 'z', m: 'metal', n: 10 })); k.at(1.22, 1.72, .72, () => { box(k, .12, .3, .22, { m: 'trim', b: .02 }); k.at(-.062, .06, 0, () => box(k, .01, .14, .2, { m: 'trim', b: 0 })) }); k.at(1.24, 1.9, 1.1, () => box(k, .1, .3, .3, { m: f, b: .015 })); k.at(-1.24, 1.62, 1.0, () => box(k, .1, .16, .24, { m: 'trim', b: .015 }))
}
/** The deck over the engine: plates with rows of bolts, the lattice before the wall, four armoured caps, the tools in their clips, low rails at both sides, the reel for the telephone wire. */
export function sextonDeck(k) {
  const y = z => 1.862 - (-.983 - z) * .102, n = [0, .995, .1], on = (x, z, fn, s) => put(k, [x, y(z) + .001, z], n, fn, undefined, s)
  panel(k, [[-IN, y(-.983), -.983], [IN, y(-.983), -.983], [IN, y(-2.35), -2.35], [-IN, y(-2.35), -2.35]], { out: [0, 1, 0], th: .02 }); panel(k, [[-IN, y(-2.35), -2.35], [IN, y(-2.35), -2.35], [IN, 1.656, -2.81], [-IN, 1.656, -2.81]], { out: [0, 1, 0], th: .02, hi: [2] })
  for (const s of [1, -1]) panel(k, [[s * IN, y(-.983), -.983], [s * IN, 1.6, -.983], [s * IN, 1.5, -2.245], [s * IN, y(-2.245), -2.245]], { out: [s, 0, 0], th: .02 })
  seam(k, [-IN, y(-1.63), -1.63], [IN, y(-1.63), -1.63], n, .014); k.one(() => { for (const z of [-1.55, -1.71, -2.3]) for (let i = 0; i < 8; i++) on((i - 3.5) * .21, z, () => k.lathe([[.018, 0], [0, .014]], { n: 5 })) })
  on(0, -1.14, () => { k.plate(A.oblong(.84, .32, .02), .012, { b: 0 }); k.at(0, .012, 0, () => { brick(k, .78, .004, .27, { m: 'ink' }); k.one(() => { for (let i = -5; i <= 5; i++) for (const d of [1, -1]) k.at(i * .072, .012, 0, () => brick(k, .008, .012, .31, { m: 'metal' }), [0, d * .55, 0]) }); k.one(() => { for (const x of [-.4, .4]) k.at(x, .012, 0, () => brick(k, .03, .03, .32)); for (const z of [-.15, .15]) k.at(0, .012, z, () => brick(k, .83, .03, .03)) }) }) })
  // the caps: a hood with a hinge and a pin on a flat foot
  const cap = () => { k.lathe([[.1, 0], [.1, .02], [.075, .07], [0, .092]], { n: 10, soft: true }); k.at(0, .03, -.11, () => box(k, .1, .05, .06, { b: .008 })); k.at(0, .04, .1, () => k.rod(.012, .1, { axis: 'z', m: 'metal', n: 6 })) }
  on(-.6, -1.16, cap); on(.58, -1.16, cap); for (const s of [1, -1]) k.at(s * 1.06, 1.68, -1.12, cap); for (const x of [-.55, .55]) on(x, -1.5, () => k.lathe([[.04, .001], [0, .003]], { n: 10, m: 'ink' }))
  // the tools, all across the deck
  const t = (name, x, z, turn = 1, s = .95) => on(x, z, () => k.at(0, 0, 0, () => A.tool(k, name, s / M), [0, turn * PI / 2, 0]))
  t('axe', -.28, -1.42); t('sledge', .3, -1.4, -1); t('crank', .28, -1.53); t('shovel', .1, -1.8, -1); t('shovel', -.02, -1.95); t('pick', .56, -2.08, -1); t('bar', .1, -2.22)
  // rails: two bars on three posts at each side; the clips behind them
  for (const s of [1, -1]) { const X = s * (W - .02), h = z => 1.709 - (-.983 - z) * .1078; for (const d of [.13, .27]) pipe(k, [[X, h(-1.0) + d, -1.0], [X, h(-2.24) + d, -2.24]], .014); for (const z of [-1.03, -1.42, -1.83, -2.2]) k.at(X, h(z) + .13, z, () => brick(k, .02, .3, .02)); k.one(() => { for (const z of [-1.45, -1.75, -2.05]) k.at(s * 1.03, 1.71 - (-.983 - z) * .119, z, () => box(k, .05, .05, .1, { b: .005 })) }) }
  // the reel on its two feet, right of the middle
  k.at(-.575, 2.06, -2.0, () => { k.lathe([[0, -.17], [.25, -.17], [.25, -.155], [.1, -.15], [.1, .15], [.25, .155], [.25, .17], [0, .17]], { axis: 'x', n: 22, hi: [1, 6] }); k.lathe([[.17, -.148], [.17, .148]], { axis: 'x', n: 12, m: 'frame' }); for (const s of [1, -1]) { k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(s * .172, Math.cos(a) * .16, Math.sin(a) * .16, () => k.lathe([[.034, 0], [0, s * .002]], { axis: 'x', n: 7, m: 'ink' })) } }); flank(k, s * .2, [[-.17, -.31], [.17, -.31], [.04, .03], [-.04, .03]], .014, { b: 0 }); k.at(s * .2, 0, 0, () => k.lathe([[.035, 0], [.035, s * .02], [0, s * .025]], { axis: 'x', n: 8, m: 'metal' })) } })
}
/** The back: the plate with its square cut before the engine doors, the rail over it, cans in racks on the boxes, flaps over the tracks, the coupling for the trailer. ids: from sextonHull. */
export function sextonBack(k, ids = {}) {
  ids.back = panel(k, [[-.82, .98], [-.44, .98], [-.44, 1.25], [-.4, 1.285], [.4, 1.285], [.44, 1.25], [.44, .98], [.82, .98], [.82, 1.656], [-.82, 1.656]].map(([x, y]) => [x, y, -2.81]), { out: [0, 0, -1], th: .022, hi: [8] }).id; for (const s of [1, -1]) panel(k, [[s * .82, .98, -2.81], [s * .82, 1.656, -2.81], [s * .82, 1.72, -2.3], [s * .82, 1.2, -2.3], [s * .82, .98, -2.5]], { out: [s, 0, 0], th: .02 }); put(k, [0, 1.52, -2.811], [0, 0, -1], () => k.lathe([[.026, .001], [0, .002]], { n: 10, m: 'ink' }))
  // the doors in the back of the tub with hinges, handles and the bar between them; the mounts of the last wheels; a dark ceiling over them
  k.at(0, .86, -2.47, () => { for (const s of [1, -1]) { k.at(s * .2, 0, 0, () => box(k, .385, .62, .03, { b: .008 })); for (const y of [-.17, .2]) k.at(s * .4, y, -.02, () => { box(k, .1, .05, .03, { b: .005 }); k.lathe([[0, -.05], [.022, -.05], [.022, .05], [0, .05]], { n: 7 }) }); k.at(s * .04, .02, -.03, () => pipe(k, [[0, -.05, .01], [0, -.05, -.02], [0, .05, -.02], [0, .05, .01]], .008, 'main', 5)) } k.at(0, 0, -.02, () => box(k, .06, .62, .02, { b: .004 })) }); k.at(0, 1.3, -2.62, () => brick(k, 1.6, .02, .34, { m: 'frame' }))
  for (const s of [1, -1]) { k.at(s * .6, .765, -2.43, () => { k.lathe([[0, -.15], [.085, -.15], [.085, .15], [0, .15]], { axis: 'x', n: 12 }); k.at(s * -.1, 0, .06, () => box(k, .14, .26, .16, { b: .02 })) }); for (const x of [.5, .57]) flank(k, s * x, [[-2.3, .7], [-2.56, .68], [-2.58, .58], [-2.5, .52], [-2.3, .54]], .024, { b: .004 }) }
  k.at(0, .6, -2.5, () => { box(k, .22, .13, .05, { b: .01 }); k.at(0, 0, -.03, () => { k.lathe([[.05, 0], [.05, -.03], [.03, -.05], [.03, -.09]].reverse(), { axis: 'z', n: 10, m: 'metal' }); k.at(0, 0, -.12, () => { box(k, .06, .1, .08, { m: 'metal', b: .012 }); k.at(0, -.05, -.01, () => k.lathe([[0, -.03], [.025, -.03], [.025, 0]], { n: 8, m: 'metal' })) }) }) })
  // the rail between the boxes
  for (const y of [1.76, 1.85]) pipe(k, [[-.82, y, -2.79], [.82, y, -2.79]], .012); for (const x of [-.5, 0, .5]) k.at(x, 1.755, -2.79, () => brick(k, .025, .2, .025))
  for (const s of [1, -1]) {
    // the rack with its can and straps, the flap, the big loop to lift it by, lamp and handle
    const x = s * 1.07, z = -2.925; k.at(x, 1.28, z - .1, () => { box(k, .4, .025, .2, { b: .004 }); k.at(0, .04, -.095, () => brick(k, .4, .06, .012)); k.at(0, .015, 0, () => k.at(0, 0, 0, () => A.jerrycan(k), [0, PI / 2, 0], [1 / M, 1.06 / M, 1 / M])); k.at(0, .22, -.092, () => brick(k, .035, .42, .008, { m: 'trim' })); k.at(0, .43, .0, () => brick(k, .035, .008, .19, { m: 'trim' })); k.at(0, .2, -.093, () => brick(k, .36, .035, .008, { m: 'trim' })) }); for (const q of [-.19, .19]) k.at(x + q, 1.42, z - .02, () => brick(k, .025, .3, .04))
    panel(k, [[s * W, 1.19, -2.915], [s * .84, 1.19, -2.915], [s * .84, 1.12, -3.12], [s * W, 1.12, -3.12]], { out: [0, 1, -.3], th: .014, hi: [2] }); panel(k, [[s * W, 1.12, -3.12], [s * .84, 1.12, -3.12], [s * .84, 1.07, -3.17], [s * W, 1.07, -3.17]], { out: [0, 1, -1], th: .012 })
    k.tube([[s * (W + .02), 1.77, -2.71], [s * (W + .02), 1.95, -2.71], [s * (W + .02), 2.02, -2.8], [s * (W + .02), 1.95, -2.89], [s * (W + .02), 1.77, -2.89]], .022, { n: 6, step: 3 }); k.at(s * (W + .03), 1.3, -2.86, () => { k.lathe([[0, -.05], [.028, -.04], [.028, .04], [0, .05]], { axis: 'z', n: 8 }); k.at(0, 0, -.052, () => k.lathe([[.0, -.002], [.024, -.002], [.024, 0]], { axis: 'z', n: 8, m: 'panel' })) }); k.at(x, 1.905, -2.6, () => { k.lathe([[.02, 0], [.02, .02], [0, .02]], { n: 6 }); k.at(0, .025, 0, () => box(k, .1, .012, .03, { b: 0 })) })
  }
}
/** The lamps behind their bent bars, the loops at the front corners, grips on the walls, the hatch for shells in the left side, the tow cable on the slope, aerials, a canvas roll and a net at the back, the signs. */
export function sextonGear(k, { army, ids, number = '234046', star = .2, sign = '74' } = {}) {
  const Z = y => 1.713 - (y - 1.53) * .4277, n = [0, .393, .919], front = (x, y, d = 0) => [x, y + n[1] * d, Z(y) + n[2] * d]
  for (const s of [1, -1]) {
    k.at(s * .6, 1.17, 2.6, () => { k.at(0, .0, 0, () => brick(k, .06, .16, .08)); k.at(0, .14, .03, () => { k.lathe([[0, -.1], [.07, -.08], [.105, .01], [.11, .05], [.098, .055]], { axis: 'z', n: 16, hi: [3] }); k.lathe([[.1, .052], [0, .062]], { axis: 'z', m: 'glass', n: 16 }); if (s < 0) k.at(0, .05, .05, () => box(k, .2, .09, .06, { b: .01 })) }) })
    { const P = [[2.34, 1.29], [2.44, 1.41], [2.6, 1.44], [2.76, 1.36], [2.9, 1.12], [2.93, .97]], x = i => s * (.46 - i * .012), w = .055; for (let i = 0; i + 1 < P.length; i++) beam(k, [x(i), P[i][1], P[i][0]], [x(i + 1), P[i + 1][1], P[i + 1][0]], w, .014, { b: 0 }) }
    // the wide loop at the corner of the front plate, the side lamp in it
    k.tube([front(s * 1.23, 1.58), front(s * 1.23, 1.66, .14), front(s * 1.21, 1.86, .17), front(s * 1.16, 1.98, .1), front(s * 1.14, 2.0, 0)], .024, { n: 6, step: 3 }); k.at(s * 1.24, 1.6, 1.82, () => { k.lathe([[0, -.09], [.035, -.07], [.045, 0], [.04, .01]], { axis: 'z', n: 10 }); k.lathe([[.04, .008], [0, .014]], { axis: 'z', n: 10, m: 'glass' }) }); k.at(s * (W + .02), 1.616, 1.56, () => k.lathe([[0, -.07], [.03, -.06], [.03, .06], [0, .07]], { axis: 'z', n: 8 }))
    k.one(() => { for (const [x, y] of [[1.24, 2.4], [.95, 1.84]]) if (s > 0 || y > 2) put(k, front(s * x, y, .0), n, () => box(k, .03, .05, .05, { b: .004 })) })
  }
  const grip = (s, z, y, l = .36) => pipe(k, [[s * (W - .01), y, z + l / 2], [s * (W + .045), y, z + l / 2], [s * (W + .045), y, z - l / 2], [s * (W - .01), y, z - l / 2]], .013, 'main', 4)
  for (const z of [-.04, -.67]) for (const y of [1.93, 1.56]) grip(-1, z, y); grip(1, -.05, 1.915)
  put(k, [W + .002, 1.42, -.04], [1, 0, 0], () => { box(k, .4, .03, .43, { b: .006 }); for (const y of [-.15, .15]) k.at(-.2, .012, y, () => { box(k, .1, .025, .045, { b: .004 }); k.at(-.03, .01, 0, () => k.lathe([[0, -.05], [.02, -.05], [.02, .05], [0, .05]], { axis: 'z', n: 5 })) }) }, [0, 1, 0]); grip(1, -.05, 1.54, .34)
  // the cable in one bend over the slope, its eyes on the lugs
  kit(k, [0, 0, 0], [0, 1, 0], () => A.cable(k, m([[-.42, 1.33, 2.22], [-.55, 1.5, 1.92], [-.25, 1.56, 1.8], [.3, 1.55, 1.82], [.62, 1.5, 1.95], [.5, 1.4, 2.15], [.1, 1.43, 2.08], [-.1, 1.36, 2.24]]), { r: .035, step: 3, eyes: false }))
  k.at(1.13, 2.14, -.34, () => { k.lathe([[.06, 0], [.06, .02], [.045, .04], [.02, .12], [0, .12]], { n: 10, m: 'rubber' }); k.lathe([[.008, .12], [.005, .9], [0, .9]], { n: 5, m: 'frame' }) }); k.at(1.24, 1.98, -1.02, () => { box(k, .06, .16, .06, { b: .008 }); k.lathe([[.018, .08], [.018, .22], [.008, .24], [.005, .62], [0, .62]], { n: 6, m: 'frame' }) })
  // a roll of canvas on the left shelf, the net on the right one
  const roll = (x, y, z, l, r, c) => k.at(x, y, z, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.bedroll(k, l * M, r * M, c)), [0, PI / 2, .12]); roll(1.06, 1.6, -1.72, .92, .135, 'trim'); roll(-1.07, 1.6, -1.78, .7, .12, 'trim')
  // the star on the right half of the front plate and on both sides, the number, the red and blue sign of the guns
  const starOn = (at, dir, r, id) => put(k, at, dir, () => painted(k, id, () => k.at(0, .002, 0, () => A.wrapMark(k, army, r), [0, 0, 0], [1, .1, 1])))
  if (star) { starOn(front(-.98, 2.16), n, star * .8, ids.right); for (const s of [1, -1]) starOn([s * W, s > 0 ? 1.76 : 1.68, s > 0 ? -.44 : .62], [s, 0, 0], star, ids[s]) }
  if (number) for (const s of [1, -1]) put(k, [s * W, s > 0 ? 1.99 : 1.745, s > 0 ? .82 : -.12], [s, 0, 0], () => { serial(k, number, .125, { on: ids[s] }); k.at(.39, 0, 0, () => stencil(k, 'S', .125, { on: ids[s] })) })
  const guns = (id, h) => painted(k, id, () => k.one(() => { for (const [c, e] of [['panel', 1], ['glow', -1]]) { A.begin(k, c); k.quad([-h, .003, e > 0 ? h : 0], [h, .003, e > 0 ? h : 0], [h, .003, e > 0 ? 0 : -h], [-h, .003, e > 0 ? 0 : -h], [0, 1, 0]) } k.at(0, .002, 0, () => serial(k, sign, h * 1.05)) }))
  if (sign) { put(k, front(.9, 1.78, .003), n, () => guns(ids.left, .11)); put(k, [-.64, 1.5, -2.814], [0, 0, -1], () => guns(ids.back, .11)) }
}
// Sexton Mk II, late type, Montreal, 1944, as the First Polish Armoured Division had it in Normandy: a high open box that leans back in front, the short 25-pounder left of the middle between two round shields, the driver's hatch at its right, a nose in one casting, side walls that dip along the engine and end in two high boxes with cans, black clouds over khaki.
models['ca-sexton'] = { family: 'ca-ram', real: true, paint: SEXTON, paints: { us: { main: '#66683f' } }, build(rig, u) {
  ramGear(rig, { late: true }); let ids
  rig.add('body', null, k => { A.coat(k, { camo: [clouds] }, () => real(k, () => { oneNose(k); ids = sextonHull(k); sextonDeck(k); sextonBack(k, ids) })); real(k, () => { sextonRoom(k); sextonGear(k, { army: u.army, ids }) }) })
  const tur = rig.node(null, m([G[0], 0, G[2]])), up = .1, y = G[1], z = -.058
  rig.add('turret', tur, k => A.coat(k, { camo: [clouds], off: m([G[0], 0, G[2]]) }, () => real(k, () => sextonShield(k)))); rig.add('turret', tur, k => real(k, () => { k.piece = 60; sextonLayer(k) })); let end = 0
  const g = rig.add('main', tur, k => real(k, () => k.at(0, y, z, () => { cradle25(k); k.moving('recoil', [0, 0, 0], () => { end = gun25(k, { end: boxBrake }) }) }, [-up, 0, 0])))
  rig.main = { ...g, mouth: [[0, (y + end * Math.sin(up)) * M, (z + end * Math.cos(up)) * M]] }; rig.tick.push(q => { tur.rotation.y = Math.max(-.26, Math.min(.44, q.aim ?? 0)) }); return { tur }
} }
