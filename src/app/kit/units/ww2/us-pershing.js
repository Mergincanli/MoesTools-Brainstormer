// The Pershing, from the manual of its time and museum pieces. Sizes are written in metres and turned into units by m() and M. z = 0 is the middle of the hull, +X its left side.
// To be used again: pershingGear (wheels and tracks), pershingHull and pershingDeck (hull, fenders with their boxes, the back), pershingTurret with pershingWall (where its side is) and pershingRoof (hatches, racks, spare links), pershingShield (the gun shield), dualWheel (a double road wheel on a torsion bar).
import { oval, rect } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { stencil } from './rolling.js'
import { mastBase } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Olive drab of 1945. trim is canvas and wood. */
const OLIVE = { main: '#69683f', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
const X = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o })

// ---------------------------------------------------------------- the running gear
/**
 * A double road wheel, as on every American tank with torsion bars: two dishes with rubber tyres and a gap for the guide horns. r: over the rubber, w: over both, tyre: how thick the rubber is, deep: how far the dish lies back, bolts: in the ring around the hub, cap: how far the hub stands out.
 */
export function dualWheel(k, r, { w = .8, gap = .2, tyre = .1, deep = .13, bolts = 8, cap = .1, n = 16, hub = .3 } = {}) {
  const h = w / 2, a = (w - gap) / 2, q = r - tyre
  X(k, [[q, -h], [r, -h + .02], [r, -h + a]], { m: 'rubber', n: 11 }); X(k, [[r, h - a], [r, h - .03], [r - .03, h], [q, h]], { m: 'rubber', n }); X(k, [[0, h - a], [r, h - a]].map(([x, y]) => [x, y]).reverse(), { m: 'rubber', n: 9 })
  X(k, [[q, h - .005], [q - .05, h + .005], [q - .09, h - deep], [r * (hub + .1), h - deep * .8], [r * hub, h - deep * .2]], { n, hi: [0] })
  X(k, [[r * hub, h - deep], [r * hub, h - deep * .2], [r * hub * .8, h], [r * hub * .5, h + .02], [r * hub * .42, h + cap], [0, h + cap]], { n: 12, hi: [1, 4] })
  X(k, [[0, -h + .02], [q, -h]], { m: 'frame', n: 10 }); if (bolts) A.studs(k, bolts, r * (hub + .16), h - deep * .85, .036)
}
/** A small roller with a rubber rim that carries the upper run. */
export const smallRoller = (k, r, { w = .5 } = {}) => { const h = w / 2; X(k, [[r, -h], [r, h - .02], [r - .02, h], [r * .7, h]], { m: 'rubber', n: 12 }); X(k, [[r * .7, h - .01], [r * .42, h - .06], [r * .36, h + .03], [0, h + .05]], { n: 10, hi: [2] }); X(k, [[0, -h], [r, -h]], { m: 'frame', n: 8 }) }
/** The steel track of the war years (T81): a cast bar across, two hollows, a high horn in the middle and square ends. */
const steelLink = A.castLink({ guides: 1, pockets: 2, high: .11, thick: .06 })
/** Six double wheels on torsion bars, the front one a little ahead, an idler of the same kind close to it, the toothed wheel at the back, five rollers. */
export const pershingGear = rig => {
  const at = [2.03, 1.12, .36, -.39, -1.14, -1.89].map(z => z * M), r = .335 * M, y = r + .165
  return A.gear(rig, {
    half: 1.397 * M, w: .6 * M, pitch: .262, in: .06, link: steelLink, sag: .014,
    road: [{ at, y, r, look: k => dualWheel(k, r, { w: .82, bolts: 8 }) }],
    idler: { at: [2.58 * M, .845 * M], r: .335 * M, look: k => dualWheel(k, r, { w: .82, bolts: 8, cap: .06 }) },
    sprocket: { at: [-2.6 * M, .74 * M], r: .34 * M, look: k => {
      const R = .33 * M
      for (const x of [.33, -.33]) { X(k, [[R * .5, x - .045], [R, x - .045], [R, x + .045], [R * .5, x + .045]], { n: 20, hi: [1] }); k.one(() => { for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2; k.at(x, Math.cos(t) * R, Math.sin(t) * R, () => k.loft([{ y: -.05, p: rect(.09, .22) }, { y: .11, p: rect(.08, .1) }], { low: false }), [t, 0, 0]) } }) }
      X(k, [[R * .62, -.36], [R * .62, .2], [R * .5, .38], [R * .46, .3], [R * .3, .26], [R * .26, .36], [0, .38]], { n: 14, hi: [1, 4] }); A.studs(k, 10, R * .74, .375, .036)
    } },
    rollers: { at: [1.44, .7, -.05, -.8, -1.55].map(z => [z * M, 1.085 * M]), r: .15 * M, look: k => smallRoller(k, .15 * M) },
    // the arms of the torsion bars, the shock absorbers and the stops above them
    still: k => {
      for (const [i, z] of at.entries()) { const d = i === 0 ? -1 : 1; k.at(-.46, 0, 0, () => { A.prism(k, [[z - .16, y - .12], [z + .16, y - .12], [z + d * .72 + .16, y + .24], [z + d * .72 - .16, y + .36], [z - .14, y + .14]], { m: 'frame', w: .16, b: 0 }) }) }
      for (const [i, z] of at.entries()) if (i < 2 || i > 3) k.tube([[-.5, y + .12, z + (i < 2 ? -.2 : .2)], [-.5, 1.06 * M, z + (i < 2 ? -.62 : .62)]], .11, { n: 7, m: 'frame' })
    },
  })
}

// ---------------------------------------------------------------- the hull
/** Half the hull between the fenders, how high its roof lies. */
const HALF = 1.1 * M, TOP = 1.71 * M
/** The front in one casting: a long slope, a sharp lip, the belly below it; its shoulders are round. Then the welded box behind it, which falls to the back. */
export function pershingHull(k) {
  // [z, y] around the nose; the ends of the casting are lower and lie further back
  const P = (d, b) => m([[1.2, 1.72 - d], [2.0, 1.7 - d], [2.12, 1.63 - d], [2.94 - b, .9], [2.95 - b, .83], [2.86 - b, .77], [2.4 - b, .45], [1.2, .45]])
  skin(k, [[1.1, .3, .1], [1.085, .16, .05], [1.03, .07, .02], [.9, .015, 0], [.5, 0, 0], [-.5, 0, 0], [-.9, .015, 0], [-1.03, .07, .02], [-1.085, .16, .05], [-1.1, .3, .1]].map(([x, d, b]) => P(d, b).map(([z, y]) => [x * M, y, z])), { soft: true, hi: (i, j) => j === 3 || j === 4 })
  A.prism(k, m([[1.3, 1.71], [1.3, .45], [-2.38, .45], [-2.86, .8], [-2.92, 1.42], [-2.35, 1.55], [-1.75, 1.71]]), { w: HALF * 2, b: .05 })
  // the hump of the fan between the two men in front
  A.prism(k, [[1.5, 1.7, .31], [1.62, 1.785, .27], [2.06, 1.785, .25], [2.16, 1.72, .28], [2.46, 1.3, .4], [2.3, 1.2, .4]].map(m), { b: .045 })
  k.mirror(() => {
    // the drums of the last gears beside the back
    k.at(HALF - .05, .74 * M, -2.6 * M, () => X(k, [[.52, 0], [.5, .16], [.36, .26], [.3, .5]], { n: 16, m: 'main' }))
    // the fender: flat on top, bent down at both ends, with a skirt along its outer edge
    const F = m([[3.13, 1.06], [3.06, 1.26], [2.93, 1.4], [2.72, 1.475], [2.3, 1.485], [1.8, 1.43], [-2.12, 1.42], [-2.5, 1.335], [-2.83, 1.155], [-3.05, .91], [-3.13, .73]]), a = HALF - .03, b = 1.757 * M
    k.one(() => skin(k, F.map(([z, y]) => [[a, y, z], [b, y, z], [b, y - .06, z - Math.sign(z) * .02], [a, y - .06, z - Math.sign(z) * .02]]), {}))
    const S = m([[3.06, 1.03], [2.34, 1.09], [1.8, 1.14], [-1.75, 1.13], [-2.25, .95]]); k.at(b - .03, 0, 0, () => A.prism(k, [...F, ...S.reverse()], { w: .06, b: .02 })); const id = k.piece; A.on(k, [b, 1.29 * M, -.72 * M], [1, 0, 0], () => k.at(0, .014, 0, () => stencil(k, 'USA 30119907', .15, { on: id })))
    k.one(() => { for (const z of [2.0, .1, -1.6]) for (const y of [1.36, 1.28, 1.2]) k.at(b, y * M, z * M, () => X(k, [[.04, 0], [0, .04]], { n: 4 })) })
    k.one(() => { for (const z of [2.0, .1, -1.6]) A.on(k, [b + .002, 1.28 * M, z * M + .07], [1, 0, 0], () => { A.begin(k, 'ink'); k.quad([-.012, .004, .2], [.012, .004, .2], [.012, .004, -.2], [-.012, .004, -.2], [0, 1, 0]) }) })
  })
}
/** The boxes on both fenders, with lids, hinges and handles: [from, to] along the hull. */
const BOXES = [[-2.24, -1.07], [-1.03, .9], [.94, 1.84]]
/** Lamps, hatches, bow gun, boxes, engine grilles and the back with its exhaust and the clamp for the gun. */
export function pershingDeck(k, { army, star } = {}) {
  const N = [0, .738, .675], front = (x, t, fn, up) => A.on(k, [x * M, lerp(1.66, .9, t) * M, lerp(2.09, 2.94, t) * M], N, fn, up)
  // the bow gun on the right in its raised ring, two pairs of towing lugs, the edge lid of the fan
  front(-.7, .42, () => { k.lathe([[.62, -.12], [.52, .04], [.42, .1], [.4, .06]], { n: 20, soft: true }); A.ballMount(k, { r: .36, gun: .62, lean: .74 }) })
  for (const s of [1, -1]) front(s * .37, .84, () => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => A.prism(k, [[-.18, -.05], [.2, -.05], [.12, .14], [-.02, .2], [-.18, .16]], { w: .07, b: .015 })) })
  if (star) front(0, .52, () => A.wrapMark(k, army, star))
  k.mirror(s => {
    // the hatches of driver and bow gunner, with a periscope and a rail before it
    k.at(.7 * M, TOP, 1.62 * M, () => { k.plate(oval(.56, .46, 20), .07, { b: .025 }); k.at(0, .06, 0, () => k.plate(oval(.48, .38, 20), .06, { b: .03 })); k.at(.1, .1, .1, () => A.periscope(k, { s: .85 })); k.at(.42, .08, -.2, () => A.brick(k, .14, .14, .34)) })
    front(.68, .02, () => A.handle(k, .5, .13)); front(1.0, .16, () => k.at(0, -.02, 0, () => A.liftEye(k, .13), [0, PI / 2, 0]))
    // two lamps on the shoulder under a bent guard
    k.at(1.0 * M, 1.4 * M, 2.42 * M, () => { k.at(0, .02, 0, () => A.lamp(k, .16, { foot: .2, cover: s < 0 })); k.at(.3, .02, -.03, () => A.lamp(k, .1, { foot: .22 })); k.at(.14, .02, .02, () => A.lampGuard(k, .62, .62, .56)) })
    // the boxes
    for (const [a, b] of BOXES) {
      const l = (b - a) * M, x0 = HALF, x1 = 1.63 * M, c = (x0 + x1) / 2, w = x1 - x0
      k.at(c, 1.41 * M, (a + b) / 2 * M, () => {
        k.box(w, .36, l, { foot: true, b: .03 }); k.at(.0, .35, 0, () => k.plate(rect(w + .05, l - .03, .03), .06, { b: .025 }))
        k.one(() => { for (let i = 0, n = Math.max(2, Math.round(l / .75)); i < n; i++) k.at(-w / 2 + .09, .41, (i + .5) * l / n - l / 2, () => A.brick(k, .16, .05, .17)) })
        k.one(() => { for (let i = 0, n = Math.max(1, Math.round(l / 1.5)); i < n; i++) A.on(k, [w / 2, .22, (i + .5) * l / n - l / 2], [1, 0, 0], () => A.handle(k, .3, .07)) })
      })
    }
    // a handle and tie rings on the front fender, tail lamps, the towing shackles
    k.at(1.45 * M, 1.485 * M, 2.35 * M, () => A.handle(k, .34, .09)); k.at(1.05 * M, 1.22 * M, -2.93 * M, () => { k.lathe([[0, -.2], [.11, -.2], [.11, .06], [0, .06]], { axis: 'z', n: 10, m: 'main' }); k.at(0, 0, -.2, () => k.lathe([[.08, -.012], [0, -.012]].reverse(), { axis: 'z', n: 8, m: 'ink' })) })
    A.on(k, [.72 * M, .78 * M, -2.86 * M], [0, -.1, -1], () => { A.brick(k, .34, .22, .26, { foot: true }); k.at(0, .18, 0, () => A.shackle(k, { w: .26, l: .36, r: .055 })) })
  })
  // the engine deck: grilles behind the turret, a plain plate, and grilles on the slope at the back
  k.mirror(() => {
    for (const z of [-.82, -1.36]) k.at(.62 * M, TOP + .01, z * M, () => { A.louvre(k, .82 * M, .54 * M, { n: 7, cross: 1, rim: .07 }); k.at(.5, .07, 0, () => A.brick(k, .24, .08, .2)) })
    const s = Math.atan(.27); for (const [z, l] of [[-2.27, .4], [-2.68, .38]]) k.at(.56 * M, lerp(1.62, 1.42, (-z - 2.05) / .86) * M + .015, z * M, () => { A.louvre(k, .92 * M, l * M, { n: 6, cross: 0, rim: .06 }); k.at(.62, .06, 0, () => { A.brick(k, .4, .1, .22); k.at(.1, .09, .02, () => A.brick(k, .14, .1, .14)) }) }, [-s, 0, 0])
    k.at(.2, TOP, -1.94 * M, () => k.lathe([[.2, 0], [.18, .05], [0, .07]], { n: 12, m: 'main' }))
  })
  // the back: a wide oval cover with bolts all round, through which the gears come out
  A.on(k, [0, 1.06 * M, -2.885 * M], [0, -.096, -1], () => { k.plate(oval(.72 * M, .34 * M, 30), .07, { b: .03 }); k.one(() => { for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * PI * 2; k.at(Math.cos(a) * .67 * M, .07, Math.sin(a) * .295 * M, () => k.lathe([[.04, 0], [0, .045]], { n: 5 })) } }); k.at(.42 * M, .07, -.02, () => A.handle(k, .3, .09), [0, PI / 2, 0]) })
  // the exhaust: two pipes that end in one wide mouth over that cover
  A.on(k, [0, 1.4 * M, -2.92 * M], [0, .06, -1], () => {
    k.mirror(() => k.at(.15, .1, -.06, () => k.lathe([[.2, -.42], [.23, -.1], [.2, .12], [.1, .2], [0, .22]], { axis: 'z', n: 12, soft: true })))
    k.at(0, .22, -.34, () => { k.plate(A.oblong(.8, .34, .15, 3), .24, { b: .04 }); k.at(0, .242, 0, () => k.plate(A.oblong(.64, .2, .09, 3), .01, { m: 'ink', b: 0 })) })
  })
  // the pintle, and the clamp for the barrel, standing up
  k.at(0, .72 * M, -2.93 * M, () => { k.box(.44, .3, .34, { b: .04 }); k.at(0, .02, -.24, () => k.lathe([[.07, -.05], [.15, -.05], [.15, .05], [.07, .05], [.07, -.05]], { n: 10, m: 'metal' })) })
  k.at(0, 1.51 * M, -2.5 * M, () => { k.mirror(() => k.tube([[.44, -.04, 0], [.4, .2, 0], [.14, .34, 0]], .055, { n: 6, step: 2 })); k.at(0, .56, 0, () => k.lathe([[.17, -.07], [.25, -.07], [.25, .07], [.17, .07], [.17, -.07]], { axis: 'z', n: 14, hi: [2] })); k.at(.26, .6, 0, () => k.rod(.06, .2, { axis: 'y', n: 6, m: 'metal' })) })
  k.at(1.22 * M, 1.42 * M + .03, 2.02 * M, () => A.tool(k, 'crank', .7))
}

// ---------------------------------------------------------------- the turret. Its frame: y = 0 is the roof of the hull, z = 0 the middle of its ring.
/** One side of its plan, from the front to the back, in metres. */
const PLAN = [[0, .7], [.5, .7], [.74, .67], [.83, .56], [.95, .32], [1.04, .04], [1.06, -.24], [1.02, -.58], [.95, -.98], [.87, -1.34], [.77, -1.6], [.56, -1.74], [.28, -1.77], [0, -1.77]]
const floorAt = z => .03 + Math.max(0, -.72 - z) ** 1.3 * .19, roofAt = z => (z > 0 ? .87 - z * .2 : z > -.9 ? .88 : .88 + (z + .9) * .07)
/** Its slices from low to high: [how far in, height]. Height: from the floor (0) to the roof (1). */
const ROWS = [[.15, 0], [.04, .09], [0, .3], [.012, .62], [.045, .87], [.1, .96], [.22, 1]]
const row = ([d, h]) => PLAN.map(([x, z]) => { const l = Math.hypot(x, z + .4) || 1, X1 = Math.max(0, x - d * x / l * 1.05), Z1 = z - d * (z + .4) / l; return [X1 * M, lerp(floorAt(z), roofAt(z), h) * M, Z1 * M] })
/** Half the width of the turret at height y and z (in units, in its own frame). */
export const pershingWall = (y, z) => {
  const at = r => { for (let i = 0; i + 1 < r.length; i++) if (z <= r[i][2] && z >= r[i + 1][2] && r[i][2] - r[i + 1][2] > 1e-6) { const t = (r[i][2] - z) / (r[i][2] - r[i + 1][2]); return [lerp(r[i][0], r[i + 1][0], t), lerp(r[i][1], r[i + 1][1], t)] } return [0, 0] }
  const L = ROWS.map(r => at(row(r))), i = Math.max(0, Math.min(L.length - 2, L.findIndex(l => l[1] > y) - 1)); return lerp(L[i][0], L[i + 1][0], (y - L[i][1]) / (L[i + 1][1] - L[i][1]))
}
/** The large casting: flat in front, swelling to the hatches, a deep bustle; on its right side the bulge that carries the cupola. */
export function pershingTurret(k) {
  k.lathe([[.93 * M, -.03], [.93 * M, .12]], { n: 28, m: 'frame' })
  k.one(() => { A.shell(k, ROWS.map(r => { const h = row(r); return [...h, ...h.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])] }), { soft: true }); k.at(-.66 * M, .42 * M, -.5 * M, () => k.lathe([[.4, -.5], [.72, -.3], [.8, 0], [.82, .45], [.86, .72], [.84, .8], [0, .8]], { n: 22, soft: true })) })
}
/** What is on it: cupola right, loader's hatch left, fan, periscopes, the foot of the aerial, the heavy machine gun, spare links on the left, the rack with bags on the right, eyes. */
export function pershingRoof(k, { army, star = .4 } = {}) {
  const R = z => roofAt(z) * M, at = (x, z, fn, r) => k.at(x * M, R(z), z * M, fn, r)
  at(-.62, -.5, () => k.at(0, -.03, 0, () => A.visionCupola(k, { r: .84 }), [0, 0, 0], [1, .68, 1]))
  at(.46, -.55, () => { k.plate(oval(.6, .56, 22), .08, { b: .03 }); k.at(0, .07, 0, () => k.plate(oval(.5, .47, 22), .08, { b: .035 })); k.mirror(() => k.at(.18, .13, -.1, () => A.brick(k, .09, .09, .6))); k.at(0, .16, -.56, () => k.rod(.07, .66, { axis: 'x', n: 8, m: 'main' })); k.at(0, .15, .22, () => A.periscope(k, { s: .8, turning: false })) }, [0, .25, 0])
  at(.68, .02, () => A.mushroom(k, .25, .15)); at(-.62, .3, () => A.periscope(k, { s: 1.1, turning: false }), [.2, 0, 0]); at(.5, .28, () => A.periscope(k, { s: .95 }), [.2, 0, 0]); at(-.3, .34, () => k.at(0, 0, 0, () => A.brick(k, .06, .2, .2, { m: 'frame', foot: true })))
  at(0, -1.2, () => A.browning(k, { h: .42 })); at(.42, -1.5, () => mastBase(k))
  k.at(-.02, R(.42) - .02, .42 * M, () => A.liftEye(k, .1), [0, PI / 2, 0])
  // the canvas between turret and shield, in its bolted frame
  k.at(0, .4 * M, .7 * M, () => { k.at(0, .02, 0, () => A.on(k, [0, 0, -.04], [0, 0, 1], () => { k.at(0, 0, -.05, () => { k.plate(A.oblong(1.5 * M, .74 * M, .22), .1, { b: .03 }); k.plate(A.oblong(1.36 * M, .66 * M, .2), .22, { m: 'frame', b: .04 }) }) })) })
  // left side: two racks with spare links and the handles below them
  const link = (k2, w, p) => { A.brick(k2, w, .12, p * .9, { m: 'frame' }); for (const s of [1, -1]) k2.at(s * w * .32, .07, 0, () => A.brick(k2, w * .2, .1, p * .7, { m: 'metal' })) }
  for (const [z, n] of [[-.62, 1], [-1.0, 1], [-1.34, 1]]) { const y = .46 * M, x = pershingWall(y, z * M), d = pershingWall(y, z * M - .2) - pershingWall(y, z * M + .2); A.on(k, [x, y, z * M], [1, .06, d / .4], () => { for (let i = 0; i < 4; i++) k.at(0, .1, (i - 1.5) * .27, () => k.one(() => link(k, .5, .27))); k.at(0, .04, .6, () => A.brick(k, .5, .1, .07)); k.at(0, .04, -.6, () => A.brick(k, .5, .1, .07)) }) }
  { const y = .36 * M, z = .12 * M, x = pershingWall(y, z); A.on(k, [x, y, z], [1, .05, .28], () => { k.plate(A.oblong(.5, .54, .1), .09, { b: .035 }); k.at(0, .09, .22, () => A.brick(k, .4, .1, .09)) }) }
  // right side: a rail that holds two canvas bags
  { const y = .36 * M; A.on(k, [-pershingWall(y, -.32 * M) - .06, y, -.22 * M], [-1, .0, .05], () => { k.at(0, .1, -.06, () => A.brick(k, 1.9, .3, .06)); k.at(0, .24, .02, () => A.brick(k, 1.96, .05, .22)); for (const q of [-.94, 0, .94]) k.at(q, .1, .02, () => A.brick(k, .06, .34, .3)); for (const q of [-.46, .46]) k.at(q, .12, .0, () => k.at(0, 0, .28, () => k.loft([{ y: -.2, p: rect(.8, .46, .1) }, { y: -.05, p: rect(.86, .6, .14) }, { y: .1, p: rect(.82, .56, .14) }, { y: .18, p: rect(.64, .4, .12) }], { m: 'trim' }))); for (const q of [-.7, -.22, .22, .7]) k.at(q, .22, .28, () => A.brick(k, .06, .2, .62, { m: 'frame' })) }) }
  // lifting eyes on the bustle, a rail and brackets behind
  k.mirror(() => { const y = .62 * M, z = -1.42 * M; A.on(k, [pershingWall(y, z) - .02, y, z], [1, .1, -.3], () => A.liftEye(k, .15), [0, .3, 1]) })
  k.mirror(() => A.on(k, [.38 * M, .52 * M, -1.755 * M], [0, .05, -1], () => { k.box(.22, .16, .62, { b: .03 }); k.at(0, .16, .2, () => A.brick(k, .3, .1, .1)); k.at(0, .16, -.2, () => A.brick(k, .3, .1, .1)) })); A.on(k, [0, .66 * M, -1.75 * M], [0, .05, -1], () => A.handle(k, 1.1, .16))
  if (star) A.wrapMark(k, army, star, (u, v) => { const y = .5 * M + v, z = -1.18 * M + u; return [-pershingWall(y, z), y, z] })
}
/** The cast shield: a broad roll with round ends, the thick neck of the gun in its middle; the hole of the sight on the right, of the machine gun on the left. Its frame: the pivot of the gun. */
export function pershingShield(k) {
  const P = m([[-.3, -.3], [-.05, -.335], [.12, -.31], [.27, -.22], [.35, -.07], [.35, .08], [.27, .22], [.12, .31], [-.05, .335], [-.3, .3]])
  skin(k, [[.7, .62], [.69, .8], [.655, .92], [.58, .98], [.4, 1], [-.4, 1], [-.58, .98], [-.655, .92], [-.69, .8], [-.7, .62]].map(([x, q]) => P.map(([z, y]) => [x * M, y * q, z > 0 ? z * (q * .8 + .2) : z])), { soft: true })
  k.lathe([[.36, .5], [.33, .64], [.29, .7], [.27, .9], [.23, .92]], { axis: 'z', n: 18, hi: [3] })
  A.on(k, [-.5 * M, .1 * M, .3 * M], [0, .3, 1], () => { k.lathe([[.1, 0], [.09, .03], [.06, .04]], { n: 12 }); k.lathe([[.065, .035], [0, .036]], { n: 10, m: 'ink' }) }); A.on(k, [.44 * M, .1 * M, .3 * M], [0, .2, 1], () => { k.lathe([[.1, 0], [.08, .08], [.05, .09]], { n: 10 }); k.lathe([[.045, .05], [.045, .2], [0, .2]], { n: 7, m: 'frame' }) })
  k.mirror(() => k.at(.5 * M, .325 * M, .0, () => A.liftEye(k, .13))); k.mirror(() => k.at(.7 * M, 0, -.06, () => X(k, [[.34, -.03], [.32, .05], [.2, .07], [.18, .03], [0, .03]], { n: 16, hi: [1] })))
}
/** The 90 mm gun M3 with its brake of one wide chamber. tip: where it ends before the pivot. */
export function gun90(k, { tip = 3.95 * M } = {}) {
  pershingShield(k); let end = tip
  k.moving('recoil', [0, 0, .8], () => { const l = .84, z = tip - l; A.barrel(k, [[.7, .22], [2.5, .205], [2.56, .19], [z - .42, .148], [z - .4, .185], [z - .24, .185], [z - .22, .15], [z, .15]], { open: false, n: 14 }); end = A.brake(k, z, .15, { form: 'single', R: .275, l, bore: .1 }) })
  return { mouth: [[0, 0, end]] }
}

// M26 Pershing, 1945: a long low hull whose nose is one sloping casting with a hump in the middle, six large double wheels in a row that do not overlap, the toothed wheel at the back, boxes all along wide fenders with bent ends; far forward a big round cast turret with a broad roll for a gun shield and a long 90 mm gun with one wide chamber at its end.
models['us-pershing-m26'] = { family: 'us-pershing', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  pershingGear(rig)
  rig.add('body', null, k => { pershingHull(k); pershingDeck(k, { ...o, star: .52 }) })
  const tur = rig.node(null, [0, 1.72 * M, .76 * M]), g = rig.node(tur, [0, .4 * M, .8 * M])
  rig.add('turret', tur, k => { pershingTurret(k); pershingRoof(k, o) })
  rig.main = rig.add('main', g, k => gun90(k))
  return { tur }
} }
