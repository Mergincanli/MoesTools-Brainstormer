// Soviet riflemen, 1941 to 1943: a rifleman of the first summer, a sapper, a man of a penal company, a sniper, the gunner with the DP, a rifle grenadier, a thrower of fire bottles, a motor rifleman and a veteran of 1943. Their clothes come from su-dress.js.
import { form, hide } from '../../beasts.js'
import { carrySling, held, pale, rest } from './de-dress.js'
import { slungRifle } from './de-dress-special.js'
import { around, BELT, CM, face, gear, hand, hang, lay, patch, pen, ribbon, roll, soldier, STAND, strap, surf } from './people.js'
import { fin, lerp, unit } from '../../forms.js'
import { acrossBack, belt, breadBag, coatRoll, flask, free, grenadeBag, maskBag, maskBand, mosin, pilotka, riflePouches, sharovary, spade, ssh36, ssh39, ssh40, svt40, svtPouches, tunic35, tunic43 } from './su-dress.js'
import { M, put } from './rolling.js'
import { openCase, spare } from './de-grw-34.js'
import { inRed, ivan } from './su-maxim.js'
import { nagantHolster } from './su-officers.js'
import { sewn } from './us-dress.js'
import { posed } from './us-mortar.js'
import { quiltedJacket } from './su-submachine-gunners.js'
import { looseSack } from './su-partisans.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** The value at p of a list [[p, value]], run through softly. */
const row = (R, p) => { const i = Math.max(0, R.findIndex((r, j) => j === R.length - 1 || p < R[j + 1][0])); if (i >= R.length - 1) return R.at(-1)[1]; const f = (p - R[i][0]) / (R[i + 1][0] - R[i][0]); return lerp(R[i][1], R[i + 1][1], clamp(f * f * (3 - 2 * f), 0, 1)) }
/** A block, its upper edge at y, its back at z, w wide, h high, d deep, in centimetres. */
const block = (k, x, y, z, w, h, d, m, b = .2, rot) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }), rot)
/** A flat piece h thick: pts [x, y] in the plane of the breast. */
const plate = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])

// ================================================================ the tools of the sapper, in centimetres
/** The large sapper's spade, 110 long, as a gun of soldier(): its middle is the right hand, the blade in its canvas cover behind him (-Z). wood: the shaft, m: the cover, web: its strap. */
const bigSpade = { len: 110, trigger: false, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [.84, -.55, 0], thick: 1.9 }, grip2: null, muzzle: 30, draw(k, { wood = 'trim', m = 'panel', web = 'frame', stud = 'metal' } = {}) {
  k.lathe([[0, -54], [1.75, -54], [1.75, 29], [1.5, 30.6], [0, 31]], { axis: 'z', n: 9, m: wood })
  k.at(0, 0, 0, () => {
    plate(k, [[-10.6, -49], [10.6, -49], [11.6, -52], [11.4, -68], [9.4, -75], [4.8, -79.4], [0, -80.6], [-4.8, -79.4], [-9.4, -75], [-11.4, -68], [-11.6, -52]], -1.5, 3, m, .6)
    for (const z of [1.5, -2.1]) { plate(k, [[-11.2, -56.4], [11.2, -56.4], [11.2, -58.8], [-11.2, -58.8]], z, .6, web, .1); plate(k, [[-1.3, -46.6], [1.3, -46.6], [1.3, -60.4], [-1.3, -60.4]], z + (z > 0 ? .5 : -.3), .5, web, .1) } block(k, 0, -55.8, 2.5, 3.6, 3.4, .5, stud, .1)
    for (const s of [1, -1]) block(k, s * 3.4, -44, -1, 5.6, 7, 2, m, .5); block(k, 0, -42.6, -2, 4.2, 6.6, 4, stud, .5)
  }, [PI / 2, 0, 0])
} }
/** The box mine of 1940 (TMD-40), of bare planks: 60 long, 16 wide, 11 high, its loose lid outward, two cross battens near each end of it. Carried on its side in a loop of rope that runs around it twice: 0 is the hand, the box hangs under it. */
const boxMine = (k, { m = 'trim', rope = 'panel', nail = 'metal' } = {}) => {
  const Y = -14, H = 16
  // the box, and the lid outward and a little shorter
  k.at(-.6, Y - H / 2, 0, () => k.box(9.8, H, 60, { m, b: .15 })); k.at(4.9, Y - H / 2, 0, () => k.box(1.2, H - .6, 58.6, { m, b: .15 }))
  for (const s of [1, -1]) { k.at(6.0, Y - H / 2, s * 22.4, () => k.box(1.1, H - .8, 5.2, { m, b: .15 })); k.at(6.0, Y - H / 2, s * 12.2, () => k.box(1.1, H - .8, 4.2, { m, b: .15 })); for (const y of [-3, 3 - H]) for (const e of [-1.3, 1.3]) k.at(6.5, Y + y, s * 22.4 + e, () => k.lathe([[.38, 0], [.28, .22], [0, .28]], { axis: 'x', n: 5, m: nail })) }
  // the seam of the two boards of the lid and the grain
  free(k, 'ink', () => { for (const [a, b, y, w] of [[-9.8, 9.8, -8.2, .16], [-7, 4, -4.6, .08], [-2, 8.6, -11.9, .08], [-29, -25.4, -8.2, .16], [25.4, 29, -8.2, .16]]) k.quad([5.54, Y + y - w, b], [5.54, Y + y + w, b], [5.54, Y + y + w, a], [5.54, Y + y - w, a], [1, 0, 0]); for (const s of [1, -1]) for (const y of [-1.7, 1.7 - H]) k.quad(...[[-5.4, .09], [4.2, .09], [4.2, -.09], [-5.4, -.09]].map(([x, d]) => [x * s, Y + y + d, s * 30.04]), [0, 0, s]) }, 71)
  // the rope: once around at each side of the middle, and up to the hand
  for (const z of [-6.6, 6.6]) { k.tube([[-6.2, Y + .5, z], [-6.3, Y - H / 2, z], [-6.2, Y - H - .5, z], [0, Y - H - .9, z], [6.2, Y - H - .5, z], [6.3, Y - H / 2, z], [6.2, Y + .5, z], [0, Y + .9, z], [-6.2, Y + .5, z]], .62, { m: rope, n: 6, step: 2 }); k.at(0, Y + 1.4, z, () => k.lathe([[0, -1.3], [1.0, -.8], [1.25, 0], [1.0, .8], [0, 1.3]], { axis: 'y', n: 7, m: rope })) }
  k.tube([[0, Y + 1.2, -6.6], [0, Y + 6, -5.6], [0, -2.6, -4.4], [0, .1, -2.6], [0, .1, 2.6], [0, -2.6, 4.4], [0, Y + 6, 5.6], [0, Y + 1.2, 6.6]], .72, { m: rope, n: 6, step: 3 })
}
/** The sapper's axe on the belt: head in a canvas cover with a strap, handle down. */
const axe = (k, { m = 'panel', wood = 'trim', web = 'frame', stud = 'metal' } = {}) => {
  for (const x of [-3, 4]) block(k, x, 4.4, 0, 2.4, 7, .7, m, .1); plate(k, [[-8.4, .6], [8.8, -.6], [10.4, -3], [10.6, -11], [9, -13.4], [3.4, -10.4], [-8.4, -10]], .4, 3.6, m, .5); plate(k, [[-8.6, -3.4], [10.6, -3.8], [10.6, -6], [-8.6, -5.8]], 3.8, .6, web, .1); block(k, -1.4, -2.8, 4.2, 3, 3.2, .5, stud, .1)
  k.at(-3.6, -9.6, 2.2, () => k.lathe([[1.5, 0], [1.35, -8], [1.5, -22], [1.9, -29], [1.5, -31.6], [0, -32]].reverse(), { axis: 'y', n: 8, m: wood }), [0, 0, 0], [1.15, 1, .8])
}
/** A coil of smooth wire for snares and fuses, tied twice with cord, on a loop at the belt. r: its radius. */
const wireCoil = (k, { m = 'metal', cord = 'panel', r = 9.4 } = {}) => {
  for (const [q, z, e] of [[0, 1.4, 0], [-.9, 2.4, .5], [.7, 2.2, -.4], [.1, 3.3, .3]]) k.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * 2 * PI; return [Math.sin(a) * (r + q) + e, -r - 1.6 + Math.cos(a) * (r + q), z] }), .42, { m, n: 5, step: 1 })
  block(k, 0, 4.6, 0, 1.5, 9, .6, cord, .1); for (const a of [2.2, 4.1]) k.at(Math.sin(a) * r, -r - 1.6 + Math.cos(a) * r, 2.4, () => k.lathe([[2.0, -.8], [2.4, 0], [2.0, .8]], { axis: 'y', n: 8, m: cord }), [0, 0, -a - PI / 2]); block(k, 0, -.4, .4, 1.7, 3.2, 4.2, cord, .3)
}

/** The satchel charge: a soft canvas bag that sags around the blocks of explosive in it, a flap thrown over, rope drawn tight around its belly, a fuse with its brass lighter out at the side. 0 is the hand in its strap, the weight of the bag pulls the strap straight. In centimetres. */
const satchelCharge = (k, { m = 'panel', rope = 'trim', web = m, cap = 'frame' } = {}) => {
  const top = -17, sg = (x, e) => Math.sign(x) * Math.abs(x) ** e, dip = x => 2.9 * Math.max(0, 1 - (x / 12.4) ** 2), W = [[0, 12.3], [.1, 12.5], [.4, 12.9], [.58, 12.5], [.64, 12.5], [.84, 13.5], [.95, 12.7], [1, 11]], D = [[0, 1.5], [.1, 3.5], [.3, 5.1], [.5, 5.9], [.6, 5.5], [.64, 5.5], [.84, 7.1], [.95, 6], [1, 3.8]]
  // p from the mouth down, q once around: the corners hang on the strap, the mouth gives way between them, the blocks press through the cloth below
  const at = (p, q, d = 0) => { const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), x = (row(W, p) + d) * sg(s, .55), block = .65 * clamp(p * 2.2 - .5, 0, 1) * Math.abs(Math.sin(x * PI / 8.6 + PI / 2)) ** .6 * Math.abs(c), z = (row(D, p) + d) * sg(c, .7) + Math.sign(c) * block; return [x, top - dip(x) * (1 - p) ** 1.4 - 23 * p - .8 * Math.sin(x * .32 + 1) * p * p, z] }
  surf(k, (p, q) => at(p, q), { m, ps: [0, .05, .13, .26, .4, .52, .58, .64, .7, .8, .9, .96, 1], qs: 40, id: 66 }); surf(k, (p, q) => { const e = at(1, q); return [e[0] * (1 - p), e[1] - .9 * p, e[2] * (1 - p)] }, { m, ps: 2, qs: 40, id: 66 })
  surf(k, (p, q) => { const e = at(0, q); return [e[0], e[1] + .1, e[2] * (1 - p)] }, { m, ps: 1, qs: 40, id: 66, turn: true, dim: .6 })
  // the flap, over the mouth and half down the front, one corner hangs lower
  const flap = (p, q) => { const u = q * 2 - 1, low = .47 + .05 * u - .09 * Math.abs(u) ** 4; if (p < .2) { const e = at(.02, (u < 0 ? 1 : 0) + Math.asin(clamp(u, -1, 1) ** 1) / (2 * PI) * .98); return [u * 12.4, e[1] + .8, lerp(-1.6, 1.6, p / .2)] } const r = (p - .2) / .8 * low, x = u * 12.5, s = sg(clamp(x / (row(W, r) + .5), -1, 1), 1 / .55), e = at(r, (Math.asin(clamp(s, -1, 1)) / (2 * PI) + 1) % 1, .5); return [e[0], e[1], Math.max(e[2], .9)] }
  surf(k, flap, { m, ps: [0, .2, .28, .4, .55, .7, .85, 1], qs: 24, id: 67 })
  // the rope in the waist it makes itself, twice around, its knot in front
  for (const p of [.59, .635]) k.tube(Array.from({ length: 29 }, (_, i) => at(p, i / 28, .35)), .55, { m: rope, n: 5, step: 1 }); k.at(-3.4, top - 14.2, 6.3, () => k.lathe([[0, -1.5], [1.2, -.8], [1.2, .8], [0, 1.5]], { axis: 'x', n: 7, m: rope })); k.tube([[-3.6, top - 14.6, 6.6], [-4.6, top - 17.4, 7.4], [-4.4, top - 20.4, 8]], .5, { m: rope, n: 5, step: 2 }); k.tube([[-3, top - 14.6, 6.6], [-1.8, top - 16.6, 7.5], [-1.5, top - 18.8, 7.9]], .5, { m: rope, n: 5, step: 2 })
  // the strap, sewn to the two corners, straight from there to the hand
  for (const s of [1, -1]) { const n = unit([16.6, 9.2 * s, 0]); ribbon(k, [[12.2, top - 5], [12.5, top - .6], [7.4, (top - 1) * .575], [2.9, -2.1], [1.6, -.35], [0, .1]].map(([x, y], i) => [[s * x, y, 0], i < 2 ? [s, .05, 0] : i > 4 ? [0, 1, 0] : [s * n[0], n[1] * s, 0]]), 3.2, .5, { m: web, id: 68, under: true }) }
  // the fuse and its lighter
  k.tube([[6.4, top - 2, 1.2], [7.6, top + 2.6, 3.6], [10.4, top + 1.6, 6.2], [11.2, top - 3.4, 6.9]], .45, { m: 'metal', n: 5, step: 3 }); k.at(11.2, top - 3.2, 6.9, () => k.lathe([[.75, 0], [.75, -4.4], [.5, -4.8], [.5, -6], [0, -6.2]].reverse(), { axis: 'y', n: 7, m: cap }))
}
/** A piece of rope for a belt, twice around and knotted in front, its ends hanging. */
const ropeBelt = (k, S, { m = 'trim' } = {}) => {
  for (const [y, d] of [[BELT + .035, .2], [BELT - .035, .35]]) strap(k, S, Array.from({ length: 13 }, (_, i) => [y + .012 * Math.sin(i * 2.4), -PI + i / 12 * 2 * PI]), 1.25, { m, h: 1.2, d, seg: 3 })
  lay(k, S, BELT, -.16, () => { k.at(0, .2, .9, () => k.lathe([[0, -1.9], [1.5, -1], [1.6, 1], [0, 1.9]], { axis: 'x', n: 7, m })); k.tube([[-.4, -.6, 1.2], [-1.4, -5, 1.4], [-1.0, -10.6, .9]], .62, { m, n: 5, step: 3 }); k.tube([[.6, -.6, 1.1], [1.5, -3.8, 1.3], [2.4, -7.4, .9]], .62, { m, n: 5, step: 3 }); for (const [x, y] of [[-1.0, -10.8], [2.5, -7.6]]) k.at(x, y, .9, () => k.lathe([[0, -1.6], [.95, -1.4], [.7, 0]], { axis: 'y', n: 6, m })) })
}
/** A patch sewn on by hand, with its stitches. pts: corners [y, v] */
const sewnPatch = (k, S, pts, m, { id } = {}) => { patch(k, S, pts, m, { d: .026, id, size: .2 }); const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = 5; for (let j = 0; j < n; j++) { const t = (j + .5) / n, a = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], w = e => a.map((x, u) => lerp(c[u], x, e)); pen(k, S, [w(.93), w(1.09)], .014, { even: true, d: .034, seg: 1 }) } }) }

/** The badge of a good sniper (from May 1942) on the right breast: a golden shield, on it a red round in a white ring; its signs are too small to show and are left out. */
const sniperBadge = (k, S, { gold = 'rubber', red = 'trim', white = 'glass', y = 1.74, v = -.52 } = {}) => {
  const B = sewn(k, S, y, v, { id: 93 }), ring = r => Array.from({ length: 14 }, (_, i) => { const t = i / 14 * 2 * PI; return [Math.sin(t) * r, .5 + Math.cos(t) * r] })
  B.area([[0, 3], [1.9, 2.3], [2.05, .4], [1.5, -1.6], [0, -2.9], [-1.5, -1.6], [-2.05, .4], [-1.9, 2.3]], gold, .25, { size: 1.2 }); B.area(ring(1.5), white, .36, { size: 1.2 }); B.area(ring(1.0), red, .46, { size: 1.2 }); B.area([[-.9, -1.1], [.9, -1.1], [0, -2.2]], red, .36, { size: 1.2 })
}

// ================================================================ the light machine gun, in centimetres as in su-dress.js: Z to the muzzle, 0 the trigger, Y up from the middle of the bore, X to his left
/** Wood or steel with round sides through [z, top, low, half width, squareness]. */
const stock = (k, rows, { m = 'frame', n = 12, seg = 1 } = {}) => hide(k, form(rows.map(([z, a, b, w, e = 2.8]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, e])), { m, n, seg })
const turned = (k, prof, m = 'metal', o = {}) => k.lathe(prof, { axis: 'z', n: 10, m, ...o })
const slab = (k, pts, th, m = 'metal', o = {}) => fin(k, pts, th, { m, b: Math.min(.4, th * .16), ...o })
const part = (k, x, y, z, w, h, l, m = 'metal', rot, b) => k.at(x, y, z, () => k.box(w, h, l, { m, b: b ?? Math.min(.25, Math.min(w, h, l) * .2) }), rot)
/** A long dark slot in a tube of the radius r, at the angle a around it (0 above, PI / 2 his left). */
const slit = (k, r, a, z, w, l) => k.at(0, 0, 0, () => k.at(0, r, z, () => k.lathe([[1, 0], [0, .05]], { axis: 'y', n: 8, m: 'ink' }), [0, 0, 0], [w / 2, 1, l / 2]), [0, 0, -a])
/** The pan of the DP with 47 rounds, lying around 0, its foot at y = 0: a flat drum 27 across, a rim, two rings of small pressed teeth, a raised disc with a screw and a ring to lift it by. */
export const dpPan = (k, { m = 'metal' } = {}) => k.one(() => {
  k.lathe([[0, 0], [12.6, 0], [13.5, .5], [13.5, 1.5], [13.1, 1.7], [13.1, 2.0], [12.2, 2.35]], { axis: 'y', n: 32, m }); pale(k, () => k.lathe([[12.2, 2.35], [6.2, 2.55], [5.9, 2.9], [0, 3.0]], { axis: 'y', n: 32, m }))
  const tooth = (a, r, w, l) => { const p = [[-w, -l], [w, -l], [w, l], [-w, l]].map(([x, z]) => { const R = r + z; return [Math.sin(a) * R + Math.cos(a) * x, 2.58, Math.cos(a) * R - Math.sin(a) * x] }); k.quad(p[3], p[2], p[1], p[0], [0, 1, 0]) }
  for (let i = 0; i < 24; i++) { tooth(i / 24 * 2 * PI, 10.9, .26, .75); if (i % 2) tooth(i / 24 * 2 * PI, 7.8, .24, .6) }
  k.lathe([[1.9, 2.9], [1.8, 3.4], [.7, 3.5], [0, 3.4]], { axis: 'y', n: 10, m }); k.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 2 * PI; return [-3.2 + Math.cos(a) * 1.25, 3.25, 2.8 + Math.sin(a) * 1.25] }), .22, { m, n: 4, step: 1 })
})
/**
 * The DP-27, the light machine gun of the infantry: 127 cm long, a wooden butt like that of a shotgun with a round bulge below, a flat receiver, the pan of 47 rounds on top, a jacket with long slots, below it the tube of the gas piston, a bare barrel with a cone at its muzzle, the legs on a clamp far forward.
 * legs: 'shut' (folded back under the jacket) or 'down'. strap: the slot of its leather sling where it hangs free under the gun, null for none (then carrySling() of de-dress.js with a: [2.2, -1.5, 52], b: [2.6, -7, -25]). pan: false without the pan.
 */
export const dp27 = { len: 127, butt: [0, -7.5, -34.4], finger: [-.4, -6.9, .8], grip: { at: [0, -6.1, -8.6], bar: [0, .8, .6], thick: 1.95, wood: { at: [0, -5.9, -8.6], dir: [0, -.2, .98], w: 1.9, h: 2.8 } }, grip2: { at: [0, -4.6, 40], thick: 2.7 }, muzzle: 92.4, draw(k, { legs = 'shut', strap: st = null, pan = true } = {}) {
  // the butt: flat on top, a dip for the thumb, the bulge below, the button of the sling on its top
  stock(k, [[-34.5, -2.0, -12.6, 1.6, 3], [-33.9, -1.6, -13.0, 2.0, 3], [-31, -1.5, -13.3, 2.2, 3], [-28.4, -1.5, -15.0, 2.25, 2.8], [-25, -1.5, -15.2, 2.25, 2.7], [-22.6, -1.5, -13.6, 2.2, 2.7], [-20.6, -1.5, -11, 2.15, 2.8], [-16.5, -1.45, -9.3, 2.1, 2.8], [-13.6, -1.5, -9.2, 2.0, 2.7], [-11.6, -2.7, -9.0, 1.9, 2.6], [-8.4, -3.0, -7.9, 1.9, 2.6], [-6, -1.6, -6.4, 1.9, 2.8], [-4.5, .1, -5.5, 1.95, 3]], { n: 14 })
  slab(k, [[-35, -2.0], [-34.2, -1.8], [-34.2, -12.9], [-35, -12.7]], 3.9); k.at(0, -1.5, -28.7, () => k.lathe([[.5, 0], [.5, .5], [1.1, .7], [1.1, 1.1], [0, 1.3]], { axis: 'y', n: 8, m: 'metal' })); k.at(2.2, -7, -25, () => k.lathe([[.6, 0], [.6, .5], [1.0, .7], [.9, 1.1], [0, 1.2]], { axis: 'x', n: 8, m: 'metal' }))
  // the receiver, the trigger frame below it with its guard, the round knob of the bolt at the right
  stock(k, [[-4.9, .5, -3.6, 1.9, 5], [-4, .7, -3.8, 2.1, 5], [33, .7, -3.6, 2.1, 5], [33.4, .5, -3.4, 1.9, 5]], { m: 'metal', n: 16 }); part(k, 0, -4.1, 3.3, 3.0, 1.1, 16.6); k.tube([[0, -4.6, -2], [0, -6.8, -1.7], [0, -8.2, .1], [0, -8.4, 2.4], [0, -7.4, 4], [0, -4.6, 4.8]], .42, { m: 'metal', n: 5, step: 3 }); part(k, 0, -6.1, .9, .6, 2.6, .7, 'metal', [.25, 0, 0]); part(k, 0, -4.6, -5.4, 2.4, 2.4, 1.6)
  k.one(() => { part(k, -2.15, -2.9, 21, .3, .8, 21); part(k, 2.15, -2.9, 21, .3, .8, 21) }); part(k, -2.4, -3.6, 29.9, 1.6, 1.0, 1.0); pale(k, () => k.at(-3.5, -4.4, 29.9, () => k.lathe([[0, -1.1], [1.0, -.8], [1.15, .2], [.6, 1.1], [0, 1.2]], { axis: 'x', n: 8, m: 'metal' })))
  // the rear sight between two ears, and the catch of the pan before it
  part(k, 0, 1.9, 5.4, 2.0, 2.3, 9.2); part(k, 0, 3.4, 5.6, 1.5, .8, 7); for (const s of [1, -1]) slab(k, [[1.2, 1.2], [1.8, 4.7], [0, 4.7], [-.4, 3.8], [-.2, 1.2]].map(([z, y]) => [z, y]), .5, 'metal'); part(k, 0, 3.9, .9, 2.9, 1.7, .6)
  if (pan) k.at(0, .8, 24.6, () => dpPan(k)); part(k, 0, 1.6, 38.6, 2.2, 1.7, 2.2)
  // the jacket with its slots, the tube of the piston under it, the clamp of the legs, the foresight between its ears
  turned(k, [[1.7, 33], [1.95, 33.3], [1.95, 64.4], [1.75, 65], [.9, 65]], 'metal', { n: 14 }); k.one(() => { for (const z of [37, 42.4, 47.8, 58.4]) for (const a of [.62, 1.5, -.62, -1.5]) slit(k, 1.93, a, z, .85, 4) })
  k.at(0, -3.35, 0, () => { turned(k, [[0, 33], [.95, 33], [.95, 60], [1.15, 60.2], [1.15, 62.6], [.75, 62.8], [.75, 65], [0, 65]], 'metal', { n: 8 }) }); for (const z of [34.4, 63.2]) part(k, 0, -2.3, z, 1.6, 1.8, 1.8)
  part(k, 0, -.6, 53.7, 4.5, 4.9, 2.6, 'metal', undefined, 1.1); part(k, 0, -4.4, 53.9, 3.0, 2.4, 2.2); k.at(2.1, -1.5, 53.7, () => k.lathe([[.5, 0], [.5, .6], [.95, .8], [.9, 1.2], [0, 1.3]], { axis: 'x', n: 8, m: 'metal' }))
  part(k, 0, 2.3, 62.6, 1.2, 1.2, 2.6); part(k, 0, 3.5, 62.6, .4, 1.8, .6); for (const s of [1, -1]) slab(k, [[61.4, 2.2], [63.8, 2.2], [63.8, 4.6], [63.2, 5.3], [62, 5.3], [61.4, 4.6]], .45, 'metal', { b: .05 }); for (const s of [1, -1]) part(k, s * .95, 3.7, 62.6, .4, 3.0, 2.2, 'metal', [0, 0, -s * .12])
  // the bare barrel and the cone
  turned(k, [[0, 64], [.9, 64], [.85, 78.8], [1.15, 78.9], [1.15, 81.2], [1.0, 81.6], [1.9, 92], [1.9, 92.4], [1.45, 92.4], [.7, 86], [0, 86]], 'metal', { n: 12 })
  // the legs: tubes with a foot like a small spade and its spike
  const leg = l => { k.lathe([[.0, 0], [.72, -.2], [.72, -l + 8], [.95, -l + 7.6], [.95, -l + 5], [.6, -l + 4.6], [0, -l + 4.4]].reverse(), { axis: 'y', n: 7, m: 'metal' }); slab(k, [[-.4, -l + 5.6], [.5, -l + 5.6], [1.5, -l + 2.6], [.5, -l + .4], [0, -l - 1.4], [-.5, -l + .6], [-1.6, -l + 1.8]], 1.2) }
  if (legs === 'shut') for (const [x, y, r] of [[-1.05, -5.1, .02], [1.05, -5.1, -.02]]) k.at(x, y, 54, () => leg(37), [PI / 2 - .005, 0, r]); else for (const s of [1, -1]) k.at(s * .9, -5, 54, () => leg(38), [-.1, 0, s * .42])
  if (st) ribbon(k, Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [[2.9, lerp(-7, -1.5, t) - Math.sin(t * PI) * 10, lerp(-25, 53, t)], [1, 0, 0]] }), 3, .4, { m: st, under: true })
} }
/** The canvas bag for three pans of the DP, its straight upper edge at 0: round below as they are, a flap with one leather strap and its frame, the strap for the shoulder sewn to both sides. In centimetres. */
export const panBag = (k, { m = 'panel', web = 'frame', steel = 'metal' } = {}) => {
  const arc = (r, y0, y1) => [[-r, y0], [r, y0], ...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [Math.cos(a) * r, y1 - Math.sin(a) * r] })]
  plate(k, arc(14.6, -.6, -14.8), .2, 13.6, m, 2.2); plate(k, [[-14.9, .1], [14.9, .1], [14.9, -6.4], [12.6, -9.4], [5, -11.4], [-5, -11.4], [-12.6, -9.4], [-14.9, -6.4]], 12.9, 1.5, m, .6); k.at(0, .1, 7, () => k.box(29.6, 1.1, 14.2, { m, b: .5 }))
  plate(k, [[-1.35, -4.6], [1.35, -4.6], [1.35, -17.4], [0, -18.8], [-1.35, -17.4]], 14.2, .55, web, .1); for (const s of [1, -1]) part(k, s * 1.6, -13.4, 15.1, .5, 3, .6, steel); for (const y of [-12.1, -14.7]) part(k, 0, y, 15.1, 3.6, .5, .6, steel); for (const s of [1, -1]) part(k, s * 14.9, -6, 6.8, .8, 11, 3.4, m)
}

// ================================================================ the rifle grenade launcher, in centimetres
/** The grenade of the launcher of Dyakonov, 4 across and 11.7 long, its foot at y = 0: grey steel with a net of grooves, smooth rings at the foot, a blunt point with a small hole in it. */
export const dyakonovGrenade = (k, { m = 'metal' } = {}) => {
  pale(k, () => k.lathe([[0, 0], [2.0, 0], [2.0, 1.4], [1.85, 1.5], [1.85, 1.9], [2.02, 2.0], [2.02, 2.7], [1.9, 2.8], [1.9, 7.6], [2.0, 7.7], [2.0, 8.3], [1.7, 9.6], [1.05, 11.2], [.7, 11.7], [.35, 11.7], [.35, 11.3], [0, 11.3]], { axis: 'y', n: 14, m }))
  k.one(() => { for (const y of [3.5, 4.75, 6, 7.1]) for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; k.at(Math.sin(a) * 1.92, y, Math.cos(a) * 1.92, () => k.box(.84, .84, .2, { m, b: 0 }), [0, a, 0]) } })
}
/** What the launcher of Dyakonov adds to the rifle mosin of su-dress.js, in the centimetres of the rifle, drawn after it: the launcher (a short thick tube on a neck behind the foresight), the clamp of the leg at z = 48, the quadrant at z = 18 with its round drum at the left. m: its olive paint. */
export const dyakonov = (k, { m = 'rubber', steel = 'metal' } = {}) => {
  k.lathe([[1.05, 78.6], [1.5, 78.6], [1.5, 81.2], [1.35, 81.4], [1.35, 84.6], [1.5, 85], [2.3, 87.6], [2.65, 88.2], [2.65, 91], [2.4, 91.3], [2.3, 111.7], [2.2, 112.2], [1.95, 112.2], [1.95, 104]], { axis: 'z', n: 16, m, hi: [7] }); k.at(0, 0, 104, () => k.lathe([[2.0, 0], [0, .1]], { axis: 'z', n: 12, m: 'ink' }))
  stock(k, [[46.4, 1.6, -3.4, 2.5, 2.6], [49.6, 1.6, -3.4, 2.5, 2.6]], { m, n: 14 }); part(k, 0, -4.6, 48, 1.8, 3, 2.4, m); k.at(0, -4.9, 48, () => k.lathe([[0, -2.3], [.7, -2.2], [.7, 2.2], [0, 2.3]], { axis: 'x', n: 7, m: steel })); k.tube([[2.4, -4.9, 48], [4.4, -5, 48.6], [6.4, -6.6, 49.4]], .5, { m, n: 6, step: 2 })
  stock(k, [[16.8, 2.2, -6.4, 2.75, 3.2], [19.4, 2.2, -6.4, 2.75, 3.2]], { m, n: 14 }); k.at(0, -2.2, 18.1, () => { k.lathe([[0, 2.6], [1.1, 2.6], [1.1, 3.4], [3.6, 3.5], [3.8, 3.8], [3.8, 6.0], [3.5, 6.3], [.9, 6.35], [.8, 6.7], [0, 6.7]], { axis: 'x', n: 18, m, hi: [6] }); k.at(-3.4, .6, .4, () => k.box(1.2, 3.4, 5.6, { m: steel, b: .2 }), [.3, 0, 0]); for (const [x, y] of [[-3.2, 3.2], [-2.4, -4.4]]) k.at(x, y, 0, () => pale(k, () => k.lathe([[0, -2.0], [.5, -1.9], [.5, 1.9], [0, 2.0]], { axis: 'z', n: 6, m: steel }))) }); k.tube([[0, -6.4, 18.1], [0, -8.2, 18.1], [-2, -9.2, 18.1]], .45, { m, n: 5, step: 2 })
}
/** The leg of the launcher, from its joint at 0 straight down l centimetres to the ground: a bare tube that slides in a green one, a screw with a handle, two short bent feet to the sides and a spike between them. */
export const dyakonovLeg = (k, l = 58, { m = 'rubber', steel = 'metal' } = {}) => {
  k.lathe([[0, -l + 2], [.5, -l + 3.4], [1.25, -l + 5.4], [1.5, -l + 6], [1.5, -27], [1.75, -26.8], [1.75, -23.6], [1.15, -23.4]], { axis: 'y', n: 10, m }); pale(k, () => k.lathe([[1.1, -24], [1.1, -1]], { axis: 'y', n: 9, m: steel })); k.lathe([[1.1, -5.4], [1.9, -5.2], [1.9, 1.2], [0, 1.4]], { axis: 'y', n: 10, m })
  k.tube([[0, -25.2, -1.4], [0, -25.2, -3.4], [0, -27.6, -5.4], [0, -30.6, -6.4]], .5, { m, n: 6, step: 2 })
  k.at(0, -l + 17, 0, () => { part(k, 0, 0, 0, 10.6, 3.4, 3.4, m, undefined, .8); for (const s of [1, -1]) { k.at(s * 3.7, 0, 1.6, () => k.lathe([[1.25, 0], [1.1, .6], [0, .7]], { axis: 'z', n: 8, m })); k.tube([[s * 3.9, -.6, 0], [s * 8.4, -6, 0], [s * 13.4, -11.4, 0], [s * 14.6, -13.6, 0], [s * 14.8, -17, 0]], 1.25, { m, n: 8, step: 3 }) } })
}

// ================================================================ bottles against tanks, in centimetres
/** A bottle of fire mixture after the instruction of August 1941, its foot at y = 0, 27 high: a common bottle of half a litre with a cork, a paper label, two long matches held to its side by two rubber rings, their heads at the foot. lit: one of them burns. label, match: false leaves them out. */
export const fireBottle = (k, { m = 'glass', paper = 'trim', rubber = 'ink', wood = 'frame', flame = 'glow', label = true, match = true, lit = false } = {}) => {
  k.lathe([[0, .6], [2.6, .2], [3.3, 0], [3.5, .5], [3.5, 14.6], [3.2, 16.2], [2.2, 18.4], [1.55, 20], [1.4, 23.6], [1.75, 23.8], [1.75, 25], [1.5, 25.2], [0, 25.2]], { axis: 'y', n: 14, m, soft: true }); k.lathe([[1.1, 25], [1.2, 26.9], [0, 27.1]], { axis: 'y', n: 8, m: paper })
  if (label) surf(k, (p, q) => { const a = (q - .5) * 2.7; return [Math.sin(a) * 3.58, lerp(10.4, 3, p), Math.cos(a) * 3.58] }, { m: paper, ps: 1, qs: 8 })
  if (match) { for (const y of [11.6, 2.2]) k.lathe([[3.5, -.28], [3.85, -.2], [3.85, .2], [3.5, .28]].map(([r, h]) => [r, h + y]), { axis: 'y', n: 14, m: rubber }); for (const a of [1.75, -1.75]) k.at(Math.sin(a) * 4.0, 0, Math.cos(a) * 4.0, () => { k.lathe([[0, -.4], [.42, 0], [.42, 13.6], [0, 13.8]], { axis: 'y', n: 5, m: wood }) }) }
  if (lit) k.at(Math.sin(1.75) * 4.1, -.6, Math.cos(1.75) * 4.1, () => k.lathe([[0, -6.4], [.5, -4.4], [1.15, -2], [1.2, -.6], [.7, .8], [0, 1.4]], { axis: 'y', n: 7, m: flame, soft: true }))
}
/** The canvas bag for three bottles, open, its flap thrown back behind it: n necks look out. Its upper edge is at 0. */
export const bottleBag = (k, { m = 'trim', n = 2 } = {}) => {
  const W = 12.4, at = (p, q, d = 0) => { const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), sg = (x, e) => Math.sign(x) * Math.abs(x) ** e, w = W + d + .8 * Math.sin(p * PI) - p * p * .6, z = 4.9 + d + .9 * Math.sin(p * PI); return [w * sg(s, .55), -p * 21 + (p > .99 ? 0 : .5 * Math.cos(a * 3) * (1 - p)), 5.4 + z * sg(c, .7)] }
  surf(k, at, { m, ps: [0, .08, .3, .6, .88, 1], qs: 28, id: 80 }); surf(k, (p, q) => { const e = at(1, q); return [e[0] * (1 - p), e[1] - .5 * p, lerp(e[2], 5.4, p)] }, { m, ps: 1, qs: 28, id: 80 }); surf(k, (p, q) => { const e = at(0, q, -.3); return [e[0] * (1 - p * .02), e[1] - 5 * p, e[2]] }, { m, ps: 1, qs: 28, id: 81, turn: true, dim: .5 }); k.at(0, -4.6, 5.4, () => k.box(W * 1.72, .4, 7.4, { m: 'ink', b: 0 }))
  for (const x of [W / 3, -W / 3]) k.at(x, -3.4, 5.4, () => k.box(.5, 5, 8.2, { m, b: .1 })); const P = [-8.1, 0, 8.1].slice(0, n); P.forEach((x, i) => k.at(x, -19.6, 5.4, () => fireBottle(k, { label: false, match: false }), [.05 - i * .08, 0, .04 - i * .05]))
  // the flap hangs down behind; the loops for the strap of the shoulder
  plate(k, [[-12.2, .6], [12.2, .6], [12.6, -9.6], [11.4, -10.8], [-11.4, -10.8], [-12.6, -9.6]], -.7, .8, m, .3); for (const s of [1, -1]) part(k, s * 12.7, -4.6, 5.4, .8, 11, 3.6, m)
}
/** The bottle as the gun of soldier(), held by its neck with the body up, to throw. */
const thrown = { len: 27, trigger: false, grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [.87, .09, -.5], thick: 1.5 }, grip2: null, muzzle: 20, draw: k => k.at(0, 21.4, 0, () => fireBottle(k, { lit: true }), [PI, .6, 0]) }

/** The bayonet of the SVT-40 in its steel scabbard, hung from the belt: wooden handle up, a leather loop. In centimetres. */
export const svtBayonet = (k, { wood = 'frame', steel = 'metal', leather = 'frame' } = {}) => {
  plate(k, [[-2.2, 4.6], [2.2, 4.6], [1.9, -6], [-1.9, -6]], .2, .7, leather, .1); k.at(0, -3, 2.2, () => { k.lathe([[0, -27.4], [.8, -26.8], [1.5, -24], [1.6, 0], [1.75, .2], [1.75, 1.1], [0, 1.2]], { axis: 'y', n: 8, m: steel }) }, [0, 0, 0], [1, 1, .6]); k.at(0, -1.4, 2.2, () => { part(k, .4, 0, 0, 5.4, .7, 1.3, steel); part(k, 0, 4.6, 0, 2.5, 8.6, 1.7, wood, undefined, .4); part(k, 0, 9.4, 0, 2.6, 1.3, 1.5, steel) }); block(k, 0, -7.2, 3.1, 4.0, 1.5, .5, leather, .1)
}

/** The medal For Courage as it was worn until June 1943 and by many long after, on the left breast: a silver disc of 37 mm on a small red ribbon. Its letters are too small to show. */
export const courageMedal = (k, S, { silver = 'metal', ribbon: band = 'trim', y = 1.62, v = .5 } = {}) => lay(k, S, y, v, () => {
  block(k, 0, 1.5, 0, 2.7, 1.8, .55, band, .1); pale(k, () => { k.at(0, -2.9, .2, () => k.lathe([[1.95, 0], [1.95, .45], [1.6, .55], [1.5, .42], [0, .46]], { axis: 'z', n: 16, m: silver })); k.at(0, -.7, .3, () => k.box(.7, 1.0, .3, { m: silver, b: 0 })) })
}, { off: .5 })
/** The stripes for wounds on the right breast (from July 1942), each 43 by 5 mm: slots from the lowest up, dark red for a light wound, golden for a heavy one. */
export const woundStripes = (k, S, { slots = ['trim', 'glass'], y = 1.68, v = -.3, m = 'panel' } = {}) => lay(k, S, y, v, () => { const h = slots.length * 1.15 + .5; block(k, 0, h / 2, 0, 5.1, h, .3, m, .1); slots.forEach((c, i) => block(k, 0, -h / 2 + .25 + (i + 1) * 1.15 - .2, .3, 4.4, .8, .3, c, .05)) }, { off: .4 })

/** @type {Record<string, any>} */
export const models = {}

// A conscript of a rifle division, July 1941, at bayonet drill before his train leaves for the front: side cap with the red star, tunic of 1935 with raspberry tabs, puttees and ankle boots, two leather pouches, the gas mask at his left side, his coat rolled over the left shoulder. The spike is fixed, as it always was, and he holds the rifle forward with both hands.
models['su-inf-rifleman-1941'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#978a5f', panel: '#6f6b48', trim: '#86142a', frame: '#5f3b27', metal: '#34322e', rubber: '#766a58', glow: '#7d1229', accent: '#d8a581', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.44, .5, .97], rot: [-.23, .37, 0], right: [-.5, -.5, -.85], left: [.77, -.62, .16] }, bones: { hip: [.54, 4.92], waist: 5.82, foot: [.8, 1.5, -1.25], bow: .2, chest: .55 }, look: .16,
    gun: held(mosin, { bar: [-.08, .78, .62], back: [-.99, -.11, 0] }, { back: [-.37, -.93, 0] }), gunOptions: { bayonet: true, sag: 8, out: -6, strap: 'panel' }, coat: tunic35({ arm: 'trim', step: [.16, -.06] }), legs: sharovary({ wear: 'puttees', wrap: 'panel' }),
    head(k) { face(k, { who: 'c', beard: .6 }); pilotka(k, { star: 'trim' }) },
    belt(k, S) { belt(k, S); riflePouches(k, S); maskBag(k, S); flask(k, S, { at: -.4 }); spade(k, S, { at: -.27 }); breadBag(k, S, { at: .46 }) },
    chest(k, S) { maskBand(k, S); coatRoll(k, S, { m: 'rubber', r: 6.8 }) },
  }),
}
// A sapper of a rifle division in the retreat to the Dnieper, August 1941: helmet of 1939, tunic of 1935 with the black tabs of the engineers, edged with blue, puttees. He goes to lay mines on a road: the large spade in its cover over the right shoulder, a box mine of bare planks at its rope in the left hand, axe and wire on the belt, the rifle across his back.
models['su-inf-engineer-rifle'] = {
  family: 'su-engineers', real: true,
  paint: { main: '#928659', panel: '#6b6a49', trim: '#b48f5e', frame: '#5f3b27', metal: '#34322e', rubber: '#48503a', glow: '#7d1229', accent: '#d4a07b', ink: '#15120f', glass: '#27407c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.98, 1.03, 1.25], rot: [.81, -.02, 0], right: [-.6, -1.46, -.6], free: true }, bones: { ...STAND, foot: [.66, .8, -.75], bow: .08, chest: .16 }, look: .14,
    gun: bigSpade, left: { at: [1.52, -1.25, .4], rot: [0, 0, 0], draw: k => k.at(0, 0, 0, () => boxMine(k), [0, 0, 0], CM), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .05, 0], pole: [.5, -.4, -1] }, swing: .02 },
    coat: tunic35({ arm: 'metal', edge: 'glass', liner: null }), legs: sharovary({ wear: 'puttees', wrap: 'panel' }),
    head(k) { face(k, { who: 'b', beard: .7 }); ssh39(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); riflePouches(k, S); rest(k, S, BELT, around(S, BELT, -.25), () => axe(k), { w: 18, h: 14, off: 1.4, lean: .15 }); rest(k, S, BELT, around(S, BELT, .4), () => wireCoil(k), { w: 18, h: 20, off: .4 }) },
    back(k, S) { acrossBack(k, S, mosin, { m: 'panel', z: -.84, tip: 0 }) },
  }),
}
// A man of a penal company before Stalingrad, September 1942, weeks after the order that made these companies: shorn and bareheaded, a worn-out tunic with bare places where the tabs were, a rope for a belt, breeches mended with other cloth, puttees. He runs forward, the SVT-40 in the right hand at its balance, a satchel charge ready in the left.
models['su-inf-penal-svt40'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#a3976f', panel: '#77704f', trim: '#a08a5e', frame: '#5f3b27', metal: '#36332f', rubber: '#5a4736', glow: '#7d1229', accent: '#cf9b76', ink: '#15120f', glass: '#bfae80' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.42, -.93, .62], rot: [-.24, .09, 0], right: [-.55, -.75, -.45], free: true }, bones: { hip: [.54, 5], waist: 5.9, foot: [.7, 1.5, -1.35], bow: .26, chest: .42 }, look: .1,
    gun: { ...svt40, trigger: false, grip: { at: [0, -3.6, 24], bar: [-.18, .08, .98], back: [-.93, -.33, -.15], thick: 2.5 } }, gunOptions: { sag: 11 },
    left: { at: [1.62, -.85, .9], rot: [-.1, .25, 0], draw: k => k.at(0, 0, 0, () => satchelCharge(k), [0, PI / 2, 0], CM), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .05, 0], pole: [.5, -.4, -1] }, swing: .04 },
    coat: tunic35({ tabs: 'torn', liner: null, over(k, S) { sewnPatch(k, S, [[1.02, .98], [.98, 1.42], [.62, 1.4], [.66, .96]], 'panel', { id: 65 }) } }),
    legs: (L => ({ ...L, thigh(k, a, s) { const S = L.thigh(k, a, s); if (s > 0) sewnPatch(k, S, [[-1.06, .36], [-1.0, 1.1], [-1.5, 1.2], [-1.62, .34]], 'panel'); else { sewnPatch(k, S, [[-1.3, -.62], [-1.38, .02], [-1.74, -.06], [-1.7, -.72]], 'panel'); sewnPatch(k, S, [[-.5, 2.5], [-.46, 3.5], [-1.22, 3.44], [-1.3, 2.6]], 'panel') } return S } }))(sharovary({ wear: 'puttees', wrap: 'panel' })),
    head(k) { face(k, { who: 'd', beard: .95, bare: 'shorn', tired: 1 }) },
    belt(k, S) { ropeBelt(k, S) }, chest() {},
  }),
}
// A sniper of a rifle division in the ruins of Stalingrad, October 1942: side cap, tunic of 1935 with the khaki tabs of the field, high boots, field glasses, the tent cape rolled up at the small of his back to lie on. He stands behind a wall and aims: the eye a hand behind the short telescope, which sits on its mount at the left of the receiver; the bolt handle is long and bent down so that it clears the telescope.
models['su-inf-sniper-mosin'] = {
  family: 'su-snipers', real: true,
  paint: { main: '#8d8259', panel: '#666544', trim: '#86142a', frame: '#5d3926', metal: '#33312d', rubber: '#b1934a', glow: '#7d1229', accent: '#d2a07c', ink: '#15120f', glass: '#e8e2cf' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.86, 1.86, -.09], rot: [0, .09, .04], right: [-.75, .15, -.55], left: [.98, -1.2, .4] }, bones: { hip: [.54, 5.14], waist: 6.04, foot: [.7, 1.05, -.95], chest: .75, bow: .2, headZ: .76, neck: 2.12 }, look: .04,
    gun: held(mosin, { bar: [-.35, .74, .58], back: [-.6, -.62, .5] }, { back: [-.65, -.75, 0] }), gunOptions: { scope: true, sag: 9, strap: 'panel' },
    coat: tunic35({ tabs: 'field' }), legs: sharovary(),
    head: k => k.at(-.06, 0, 0, () => { face(k, { who: 'a', beard: .4 }); pilotka(k, { star: 'trim' }) }, [.1, 0, .33]),
    belt(k, S) { belt(k, S); riflePouches(k, S); flask(k, S, { at: -.3 }); hang(k, S, BELT + .02, PI, () => k.at(0, -1, 6.2, () => roll(k, 40, 5.4, { m: 'panel', ties: [-.6, .6], tie: 'frame' })), { off: .8 }) },
    chest(k, S) { gear.binoculars(k, S, { y: 1.0, web: 'frame' }); sniperBadge(k, S) },
  }),
}

// The gunner of a rifle squad in a rifle regiment on the edge of Stalingrad, October 1942: helmet of 1940, tunic of 1935 with the khaki tabs of the field, high boots, a belt of canvas. The DP hangs on its leather sling over his left shoulder; he goes forward with it at the hip, the left hand around the folded legs, a bag with three pans at his left side, the Nagant in its holster at the right.
const DP_HIP = { place: [-1.3, .62, .72], rot: [.05, .02, 0], right: [-.75, -.55, -.6], left: [.75, -.66, .09] }, DP_BONES = { foot: [.7, 1.25, -1.15], bow: .12, chest: .34 }
const DP = held(dp27, { bar: [.05, .86, .5], back: [-.93, -.1, .3] }, { bar: [.34, -.03, .94], back: [-.06, -1, -.01] })
models['su-inf-machine-gunner'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#948a60', panel: '#6c6a49', trim: '#8b8559', frame: '#6a4029', metal: '#35332f', rubber: '#4b5139', glow: '#7d1229', accent: '#d3a07b', ink: '#15120f', glass: '#e9e3d0' },
  build: (rig, u) => soldier(rig, u, {
    pose: DP_HIP, bones: DP_BONES, gun: DP, look: .1, coat: tunic35({ tabs: 'field', step: [.16, -.06] }), legs: sharovary(),
    head(k) { face(k, { who: 'b', beard: .7 }); ssh40(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S, { web: 'panel' }); rest(k, S, BELT, around(S, BELT, -.27), () => nagantHolster(k), { w: 15, h: 23, off: .5 }); rest(k, S, BELT - .1, around(S, BELT, .29), () => panBag(k, { m: 'trim' }), { w: 29, h: 29, off: .8, lean: .2 }); spade(k, S, { at: -.44 }) },
    chest(k, S) { maskBand(k, S, { m: 'trim', low: [1.38, 2.3] }); carrySling(k, S, { pose: DP_HIP, gun: DP, bones: DP_BONES, over: [[1.5, .56], [1.86, .8], [2.27, 1.45], [2.0, 2.5], [1.4, 3.2], [.8, 3.95]], a: [3.2, -1.5, 53], b: [3.2, -7, -25], m: 'frame', w: 3.2 }) },
  }),
}

// A rifle grenadier of a rifle division behind the border river, last week of June 1941: helmet of 1939, tunic of 1935 with raspberry tabs, puttees, pouches and mask. He kneels at the left of the Dyakonov launcher, the rifle with its butt on the ground and its leg under the barrel; the left hand steadies the tube, the right one pushes a grenade with its grooved body into it. The box with more of them stands open beside him, with its strap to carry it.
const DYAK = (a => { const c = Math.cos(a), s = Math.sin(a), O = [0, .336, -.5], at = (z, y = 0, x = 0) => [x / 100, O[1] + (z * s + y * c) / 100, O[2] + (z * c - y * s) / 100]; return { a, O, at, way: [0, s, c], mouth: at(112.2), leg: at(48, -5), tilt: [0, .93, .368] } })(32 * PI / 180)
models['su-inf-rifle-grenadier'] = {
  family: 'su-riflemen', real: true, paint: { main: '#978a5f', panel: '#6f6b48', trim: '#86142a', frame: '#67402a', metal: '#35342f', rubber: '#555b36', glow: '#86142a', accent: '#d8a581', ink: '#15120f', glass: '#efece2', calm: true },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = DYAK, B = W.at(113.2), g = rig.add('main', tur, k => inRed(spare(k), () => { k.at(...W.O, () => { mosin.draw(k, { strap: 'panel', sag: 5, out: 2 }); dyakonov(k) }, [-W.a, 0, 0], .01); k.at(...W.leg, () => dyakonovLeg(k, W.leg[1] * 100), [0, 0, 0], .01); put(k, B, W.tilt, () => k.at(0, 0, 0, () => dyakonovGrenade(k), [0, 0, 0], .01)) }))
    rig.add('turret', tur, k => inRed(k, () => posed(k, ivan({
      who: 'd', beard: .5, hat: q => ssh39(q, { web: 'trim' }), coat: tunic35(), legsOf: sharovary({ wear: 'puttees', wrap: 'panel' }), on: [[riflePouches, {}], [maskBag, { at: .3 }], [flask, { at: -.3 }]], extra(q, S) { maskBand(q, S) },
      at: [.43, .48, -.24], turn: -.3, tip: .1, lean: .42, side: .1, look: -.62, nod: .3,
      legs: [{ foot: [.6, .12], way: [.1, 1], knee: [.25, 1, .6] }, { down: [0, 1], shin: [.1, -1], dug: true }],
      arms: [{ at: W.at(84), bar: W.way, elbow: [.6, -1, 0], r: 1.6 }, { at: B.map((v, i) => v + W.tilt[i] * .066), bar: W.tilt, elbow: [-.9, -.8, -.2], r: 2.0 }],
    }))))
    rig.add('body', tur, k => inRed(k, () => k.at(.84, 0, .42, () => {
      openCase(k, .2, .25, .2, { m: 'panel', inner: 'trim', lid: 2.5, lidH: .035, th: .014, inside(q, y) { for (const x of [-.056, 0, .056]) for (const z of [-.056, 0, .056]) if (x + z < .1) q.at(x, y + .14, z, () => pale(q, () => q.lathe([[2.0, 0], [2.0, 5.3], [1.7, 6.6], [1.05, 8.2], [.7, 8.7], [0, 8.6]], { axis: 'y', n: 9, m: 'metal' })), [0, 0, 0], .01) } })
      k.at(0, 0, 0, () => ribbon(k, [[-7, 22, 10.2], [-7.4, 15, 10.9], [-5, 8.6, 11.3], [0, 6.2, 11.5], [5, 8.6, 11.3], [7.4, 15, 10.9], [7, 22, 10.2]].map(q => [q, [0, 0, 1]]), 2.6, .35, { m: 'frame', under: true }), [0, 0, 0], .01)
    }, [0, -.5, 0])))
    rig.main = { ...g, mouth: [W.mouth.map(v => v * M)] }
    return { tur }
  },
}

// A tank hunter of a rifle regiment west of Moscow, October 1941: the wide helmet of 1936, quilted jacket with a belt, breeches, high boots, the rifle across his back. He stands up to throw, as the instruction of that August shows it: the left arm points at the tank, the right one is drawn far back with a bottle, one of its two matches lit; two more bottles look out of the open canvas bag at his left side.
models['su-inf-molotov'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#7c724d', panel: '#948a60', trim: '#b5aa80', frame: '#63402b', metal: '#34322e', rubber: '#525a3b', glow: '#ff9c33', accent: '#d9a783', ink: '#15120f', glass: '#5f7340' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-2.5, 2.3, -2.85], rot: [.5, .1, 0], right: [-.5, -1, .1], free: true }, bones: { hip: [.54, 5.02], waist: 5.92, foot: [.72, 1.45, -1.3], bow: -.04, chest: .78 }, look: .05,
    gun: thrown, left: { at: [.78, 2.05, 3.95], rot: [-.04, -.22, 1.15] }, hand: (k, o) => hand(k, o.trigger === undefined ? { ...o, way: 'open' } : o),
    coat: quiltedJacket(), legs: sharovary({ m: 'panel' }),
    head(k) { face(k, { who: 'a', beard: .8 }); ssh36(k) },
    belt(k, S) { belt(k, S); riflePouches(k, S, { sides: [-1] }); rest(k, S, BELT - .12, around(S, BELT, .25), () => bottleBag(k), { w: 25, h: 21, off: 1, lean: .15 }) },
    chest(k, S) { maskBand(k, S, { m: 'trim' }) }, back(k, S) { acrossBack(k, S, mosin, { m: 'frame' }) },
  }),
}

// A rifleman of a motor rifle brigade in a tank corps, west of Voronezh, July 1942: helmet of 1940, a tunic of 1935 bleached by the summer with the khaki tabs of the field, its collar open, breeches, high boots, a belt of canvas with the two pouches of the SVT-40, its bayonet, a bag for grenades, the gas mask; no roll and no sack, they stay on the lorry. He has stopped half crouched, the butt at his hip, and pushes a fresh magazine home.
const LOAD = { place: [-1.2, .62, .72], rot: [-.42, .2, 0], right: [-.7, -.85, -.6], left: [.7, -.9, -.1] }, LOADED = { hip: [.54, 4.86], waist: 5.76, foot: [.82, 1.35, -1.05], bow: .24, chest: .3 }
const reloading = { ...held(svt40, { bar: [.05, .8, .6], back: [-.95, -.1, .28] }), trigger: false, grip2: { at: [0, -18.6, 14.2], bar: [.1, .97, .2], back: [.5, -.1, .85], thick: 2.1 }, draw(k, o) {
  svt40.draw(k, { ...o, box: false }); k.at(0, -5.6, 0, () => { slab(k, [[9.6, -3.4], [19, -3.2], [19.4, -13.9], [18.6, -14.6], [10.4, -14.2], [9.8, -13.5]], 2.7, 'metal', { b: .35 }); for (const s of [1, -1]) part(k, s * 1.4, -9.2, 14.4, .3, 8.4, 1.0) })
} }
models['su-inf-motor-rifleman'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#ab9f75', panel: '#77744f', trim: '#86142a', frame: '#6a412b', metal: '#36342f', rubber: '#4e553c', glow: '#7d1229', accent: '#cf9a74', ink: '#15120f', glass: '#efe9d8' },
  build: (rig, u) => soldier(rig, u, {
    pose: LOAD, bones: LOADED, gun: reloading, gunOptions: { strap: 'panel', sag: 22, out: -6 }, look: .2,
    coat: tunic35({ tabs: 'field', open: true, step: [.18, -.05] }), legs: sharovary(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: .55, look: .1 }); ssh40(k, { web: 'panel' }) }, [.3, 0, 0]),
    belt(k, S) { belt(k, S, { web: 'panel' }); svtPouches(k, S); rest(k, S, BELT, around(S, BELT, .235), () => svtBayonet(k), { w: 6, h: 30, off: .4 }); maskBag(k, S, { at: .35 }); flask(k, S, { at: -.44 }); grenadeBag(k, S, { at: -.335 }) },
    chest(k, S) { maskBand(k, S, { low: [1.5, 2.6] }) },
  }),
}

// An old soldier of a rifle regiment on the march to the Dnieper, September 1943: helmet of 1940, the new tunic with a standing collar and the field boards edged with raspberry, a medal and two stripes for wounds, breeches with patched knees, high boots, two pouches, a grenade bag, flask and spade, the sack on his back. The rifle hangs on his right shoulder without its spike, his hand on the sling, as the infantry of that month marched.
const MARCH = slungRifle(mosin, {
  at: [-1.37, -.62, -.94], rot: [-PI / 2 - .07, 0, .03], hand: [-.8, 1.3, .86], back: [-.6, .1, .8], pole: [-.7, -1, -.5], slot: 'panel', w: 2.8,
  path: [[-1.44, 2.66, -1.0], [-1.16, 2.5, -.6], [-.92, 2.31, .0], [-.8, 1.9, .62], [-.8, 1.3, .84], [-.95, .7, .86], [-1.24, .1, .78], [-1.4, -.7, .52], [-1.4, -1.68, -.16]],
})
models['su-inf-rifleman-1943'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#877f55', panel: '#696845', trim: '#86142a', frame: '#64402b', metal: '#35332f', rubber: '#474e37', glow: '#7d1229', accent: '#c9936d', ink: '#15120f', glass: '#d3ab4c' },
  build: (rig, u) => soldier(rig, u, {
    ...MARCH, bones: { foot: [.62, 1.2, -1.2], hip: [.54, 5.16], waist: 6.06, bow: .1, chest: .1 }, look: .3, left: { at: [1.5, -.86, .86], rot: [PI / 2 - .5, -.15, .1] },
    coat: tunic43({ edge: 'trim', stud: 'glass', white: null, step: [.16, -.06] }), legs: sharovary(),
    head(k) { face(k, { who: 'b', beard: ['moustache', .75], tired: .95 }); ssh40(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); riflePouches(k, S); grenadeBag(k, S, { at: .235 }); flask(k, S, { at: .34 }); spade(k, S, { at: .45 }) },
    chest(k, S) { courageMedal(k, S); woundStripes(k, S) }, back(k, S) { looseSack(k, S, { m: 'panel' }) },
  }),
}
