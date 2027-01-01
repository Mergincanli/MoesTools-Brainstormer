// Soviet men with a rifle, 1941 to 1942: a rifleman of the first summer, a sapper, a man of a penal company and a sniper. Their clothes come from su-dress.js.
import { held, rest } from './de-dress.js'
import { around, BELT, CM, face, gear, hang, lay, patch, pen, ribbon, roll, soldier, STAND, strap, surf } from './people.js'
import { lerp, unit } from '../../forms.js'
import { acrossBack, belt, breadBag, coatRoll, flask, free, maskBag, maskBand, mosin, pilotka, riflePouches, sharovary, spade, ssh39, svt40, tunic35 } from './su-dress.js'
import { sewn } from './us-dress.js'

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
