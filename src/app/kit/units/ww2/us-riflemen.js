// US riflemen: the ordinary infantry of the rifle squad, the man with the first bazooka, and the men of the rear area. Also the knitted cap, the open field jacket, loose trousers without leggings, the fuel can, the bazooka M1 with its rocket and a weapon across the back, for whoever wears or carries them.
import { CatmullRomCurve3, Euler, Quaternion, Vector3 } from 'three'
import { CM, STAND, button, cloth, cm, guns, patch, pen, ribbon, soldier, strap, surf, trousers, trunk } from './people.js'
import { limb } from '../../beasts.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { put } from './rolling.js'
import { bandolier, canteen, carbinePouch, cartridgeBelt, fieldFace, fieldJacket41, firstAid, flat, foldCollar, haversack, helmetM1, ivy, openCollar, packStraps, pistolBelt, seam, sewn, woolShirt, woolTrousers } from './us-dress.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), soft = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x) }

// A private of the Fourth Infantry Division in the hedgerows of Normandy, June 1944: the deep round helmet under a net, the light field jacket open over a brown wool shirt, brown wool trousers, tall laced leggings of canvas, ten pockets around the belt, the long haversack with its shovel, a cloth bandolier, the ivy leaves on his left shoulder, and the Garand at the low ready.
models['us-inf-rifleman-garand'] = {
  family: 'us-riflemen', real: true,
  paint: { main: '#97936b', panel: '#6b5837', trim: '#ab9a6a', frame: '#5e402c', metal: '#494b4a', rubber: '#50543a', glow: '#ffffff', accent: '#dba986', ink: '#15120f', glass: '#3a6434' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.73, 1.44, .51], rot: [.41, .41, .14], right: [-.95, -.33, 0], left: [.69, -.66, -.29], palm: [-.5, -.69, .52], palm2: [-.43, -.9, .05] }, bones: { foot: [.7, 1.0, -.8], bow: .08 }, look: -.02,
    gun: { ...guns.garand, grip: { ...guns.garand.grip, bar: [-.53, .72, .45], fixed: true }, grip2: { at: [0, -1.8, 22], bar: [.38, -.13, .92], thick: 2.6, fixed: true } }, coat: fieldJacket41({ patchOn: (k, S) => ivy(k, S, { leaf: 'glass' }) }), legs: woolTrousers(),
    head(k) { fieldFace(k, { who: 'a' }); helmetM1(k, { net: 'trim' }) },
    belt(k, S) { cartridgeBelt(k, S); canteen(k, S); firstAid(k, S) },
    chest(k, S) { packStraps(k, S); bandolier(k, S) },
    back: (k, S) => haversack(k, S),
  }),
}

// ================================================================ the first bazooka
/**
 * The bazooka M1 of 1942 in centimetres: 1.38 m of plain pipe; under it two round grips of reddish wood, the front one without anything, the rear one with the trigger in a bent strap of steel, and behind them the board for the shoulder, cut off slanting; a sheet over the part where the cheek lies, on its left front corner the rear sight, at the muzzle on the left a slotted plate as front sight, which hangs down: the slot for the shortest range is the upper one; on top near the breech the box of the contact with its wire, and around the breech a ring of wire on four stays.
 * In the right hand the rear grip; front: the front grip, for whoever holds it there. m: the slot of the pipe, loaded: the fins of a rocket look out behind.
 */
export const bazookaM1 = { len: 138, grip: { at: [0, -9.2, 0], bar: [0, 1, .04], thick: 2.0 }, grip2: { at: [0, -9.2, 27], bar: [0, 1, 0], thick: 2.0 }, muzzle: 61, shoulder: -41, r: 3.3, draw(k, { m = 'panel', wood = 'frame', steel = 'metal', sling = false, loaded = false } = {}) {
  const turn = (prof, slot = m, n = 16) => k.lathe(prof, { axis: 'z', n, m: slot }), wire = (P, r = .35, slot = steel) => k.tube(P, r, { m: slot, n: 5, step: 1 }), box = (x, y, z, w, h, l, slot = m, b = .2) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }))
  turn([[2.95, -77], [3.3, -77], [3.3, 61], [2.95, 61]]); k.lathe([[0, 59.4], [3.0, 59.4]].reverse(), { axis: 'z', n: 12, m: 'ink' }); k.lathe([[0, -75.8], [3.0, -75.8]], { axis: 'z', n: 12, m: 'ink' })
  // the sheet over the cheek with its screws
  turn([[3.3, -27], [3.62, -26.8], [3.62, 9.8], [3.3, 10]]); for (const z of [-24, -14, -2, 7.4]) k.mirror(() => k.at(3.1, 2.0, z, () => k.lathe([[.55, 0], [.35, .25], [0, .3]], { axis: 'x', n: 6, m: steel })))
  // the two grips and the trigger in its strap
  const grip = z => k.at(0, 0, z, () => { k.at(0, -9.2, 0, () => k.lathe([[0, -6.4], [1.5, -6.4], [1.95, -5.9], [2.05, 0], [2.1, 5.2], [2.1, 6.4]], { n: 12, m: wood, soft: true })); k.at(0, -3.6, 0, () => k.box(3.6, 1, 5.2, { m: steel, b: .2 })); for (const y of [-6.2, -12.8]) k.at(2.0, y, 0, () => k.lathe([[.45, 0], [.3, .2], [0, .22]], { axis: 'x', n: 6, m: 'ink' })) })
  grip(0); grip(27); for (const e of [-.55, .55]) wire([[e, -4, 3.2], [e, -4.4, 6.6], [e, -5.4, 7.2], [e, -10.6, 6.2], [e, -11.6, 5.2], [e, -11.9, 2]], .22); fin(k, [[2, -4.4], [3.9, -4.4], [3.4, -7.4], [4.1, -9.8], [3.4, -10], [2, -8]], 1.0, { m: steel, b: .2 })
  // the board: its front edge slants, its rear one stands against the shoulder
  fin(k, [[-16.6, -3.2], [-38.4, -3.2], [-39.2, -4.4], [-38.2, -14.2], [-36.2, -16.4], [-29.6, -17], [-27.8, -16.4]], 2.9, { m: wood, b: .6 }); box(0, -3.5, -28, 3.6, .7, 23, steel, .1)
  k.mirror(() => { k.at(1.42, -7.2, -28.4, () => k.lathe([[1.15, 0], [1.05, .3], [.6, .35], [.55, .1], [0, .1]], { axis: 'x', n: 10, m: steel })); for (const [z, y] of [[-22.4, -5.6], [-34.6, -6], [-31.4, -14.6]]) k.at(1.42, y, z, () => k.lathe([[.5, 0], [.35, .2], [0, .22]], { axis: 'x', n: 6, m: 'ink' })) })
  // the sights at the left: a small bent leaf on the sheet, a plate with slots that hangs down beside the muzzle
  box(4.0, 2.4, 9.2, 1.1, 2.0, 2.2); box(5.0, 4.4, 10, .35, 4.6, 2.6); k.at(3.6, -1.0, 56.6, () => k.box(1.6, 3.6, 5.4, { m, b: .3 })); for (const z of [54.6, 58.2]) box(4.3, -6.4, z, .45, 9, 1.1, m, .1); box(4.3, -11, 56.4, .45, 1.1, 4.7, m, .1); for (const y of [-4.4, -6.6, -8.8]) k.at(4.3, y, 56.4, () => k.box(.3, .35, 2.6, { m: steel, b: 0 }))
  // the box of the contact on top, its wire along the pipe to the grip, the bands
  k.at(0, 3.0, -59, () => k.loft([{ y: 0, p: [[-2.5, -4.6], [2.5, -4.6], [2.5, 4.6], [-2.5, 4.6]] }, { y: 2.4, p: [[-2.4, -4.4], [2.4, -4.4], [2.4, 4.4], [-2.4, 4.4]] }, { y: 3.5, p: [[-1.5, -3.6], [1.5, -3.6], [1.5, 3.6], [-1.5, 3.6]] }], { m })); wire([[1.1, 3.6, -54], [2.2, 2.9, -50], [2.6, 2.4, -46], [2.7, 2.3, -27.4]], .28); wire([[0, 3.6, -64], [0, 3.6, -71], [0, 4.4, -73]], .28)
  for (const z of [-44, -68]) turn([[3.3, z - .7], [3.6, z - .6], [3.6, z + .6], [3.3, z + .7]], steel); box(0, 3.9, -74.6, 2.0, 1.3, 3.4, steel)
  // the ring of wire around the breech on its four stays
  turn([[5.2, -80.6], [5.8, -80.3], [5.8, -79.7], [5.2, -79.4]], steel, 20); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => wire([[0, 3.3, -75], [0, 4.0, -77.4], [0, 5.5, -80]], .32), [0, 0, i / 4 * 2 * PI + PI / 4])
  if (loaded) for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => box(0, 2.1, -79, .25, 2, 7, m, 0), [0, 0, i / 6 * 2 * PI])
  if (sling) ribbon(k, Array.from({ length: 9 }, (_, i) => { const t = i / 8, z = lerp(-68, 25, t); return [[0, -3.6 - Math.sin(t * PI) * 20, z], [0, 1, 0]] }), 2.8, .4, { m: 'trim' })
} }
/** The rocket M6A1 of that launcher, 55 cm long, its point up at y = 0: a pointed head, a thin tube behind it, six long fins at its end. m: the olive of its steel, band: the slot of its ring of paint, null for none. */
export const rocketM6 = (k, { m = 'panel', band = 'trim', steel = 'metal' } = {}) => {
  k.lathe([[1.55, -46], [1.55, -25.6], [1.75, -25.2], [2.3, -22.4], [2.95, -19], [2.95, -11.4], [2.5, -8.2], [1.5, -3.6], [.35, -.3], [0, 0]], { n: 14, m, soft: true }); if (band) k.lathe([[2.96, -14.6], [3.02, -14.5], [3.02, -13.5], [2.96, -13.4]], { n: 14, m: band }); k.lathe([[1.55, -33], [1.8, -32.9], [1.8, -31.6], [1.55, -31.5]], { n: 10, m: steel })
  k.lathe([[0, -54.4], [1.5, -54.4], [1.6, -46]], { n: 10, m }); for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => k.at(0, -49.6, 2.3, () => k.box(.22, 10, 1.7, { m, b: 0 })), [0, i / 6 * 2 * PI, 0])
}
/**
 * A weapon g slung across the back, the muzzle up behind his left shoulder, its left side outward; its sling runs over that shoulder, down across the breast and under the right arm back to the butt. For chest(k, S) of soldier().
 * at: where the place mid of the weapon lies (in centimetres from its trigger), tilt: how far it leans to his left, ends: where the sling is fixed, in centimetres of the weapon.
 */
export const acrossBack = (k, S, g, { at = [.06, .98, -.88], tilt = .74, mid = 8, ends = [[1.6, -2.4, 34], [1.8, -8.4, -27.6]], m = 'trim', w = 2.8, options = {} } = {}) => {
  const c = Math.cos(tilt), s = Math.sin(tilt), on = ([x, y, z]) => [at[0] + (-y * c + (z - mid) * s) * CM, at[1] + (y * s + (z - mid) * c) * CM, at[2] - x * CM], lie = (y, v, d = 1.4) => S(S.to(y), v, d * CM)
  put(k, at, [-c, s, 0], () => cm(k, () => k.at(0, 0, -mid, () => g.draw(k, { strap: null, ...options }))), [s, c, 0])
  const T = [on(ends[0]), lie(2.2, 1.9, 2.4), lie(2.3, 1.42), lie(2.2, 1.0), lie(1.86, .66), lie(1.3, .2), lie(.8, -.3), lie(.4, -.86), lie(.16, -1.4, 1.8), lie(-.02, -1.95, 2.4), on(ends[1])], curve = new CatmullRomCurve3(T.map(p => new Vector3(...p)), false, 'centripetal'), n = 44, out = ([x, y, z]) => unit([x * .9, y > 2 ? (y - 1.9) * 2.4 : 0, z + .05])
  ribbon(k, Array.from({ length: n + 1 }, (_, i) => { const p = curve.getPoint(i / n).toArray(); return [p, out(p)] }), w * CM, .4 * CM, { m, under: true })
}
/** Where on the left arm S, near the height y, a badge in the slot glass lies between two of its bright stripes. r: half its height in centimetres. */
const still = (S, y, v, r) => { const x = S(S.to(y), v)[0], want = clamp((.62 - 2 * r * CM * 1.54) / 2, 0, .31) + r * CM * 1.54; let best = y, far = 9; for (let n = -4; n < 5; n++) { const q = ((want - .2 + n) / 1.1 - x) / 1.4; if (Math.abs(q - y) < far) { far = Math.abs(q - y); best = q } } return best }
/** The 88th Infantry Division: a plain blue leaf of four rounds, as two crossed figures 8 make it. */
export const blueDevils = (k, S, { blue = 'glass', y = -.32, v = -PI / 2 } = {}) => sewn(k, S, still(S, y, v, 3), v).area(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * PI, r = 1.55 + 1.55 * Math.abs(Math.cos(2 * a)) ** .7; return [Math.sin(a) * r, Math.cos(a) * r] }), blue, .14)

// A private of the 88th Infantry Division on the road into Rome, 4 June 1944, a hot day: the old bazooka M1 lies on his right shoulder, the next rocket is in his left hand, and he looks for the man who will load it. Bare helmet, no jacket: the brown wool shirt with its collar open, wool trousers, canvas leggings; on the web belt one pouch for the carbine, bandage and bottle. The carbine hangs across his back, its muzzle behind the left shoulder. On the left sleeve the blue leaf of four rounds.
models['us-inf-bazooka'] = {
  family: 'us-riflemen', real: true,
  paint: { main: '#857249', panel: '#65522f', trim: '#a99a6c', frame: '#603e2b', metal: '#474a48', rubber: '#50543a', glow: '#ffffff', accent: '#cf9a76', ink: '#15120f', glass: '#2c5390' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.98, 2.2, .0], rot: [-.17, .02, 0], right: [-1.2, -.9, 0], palm: [-.9, 0, .4], free: true }, bones: { foot: [.7, 1.1, -.9], hip: [.54, 5.16], waist: 6.06, bow: .05, chest: .05 }, look: .3,
    gun: bazookaM1, gunOptions: { m: 'rubber' },
    left: { at: [1.07, 1.95, 1.87], rot: [PI / 2 - 1.15, -.12, 0], draw: k => cm(k, () => rocketM6(k, { m: 'rubber' })), grip: { at: [0, -29 * CM, 0], bar: [0, 1, 0], back: [1, .1, .1], thick: 1.8, pole: [.5, -1, -.7] }, swing: .02 },
    coat: { ...woolShirt(), upper(k, ...a) { const S = woolShirt().upper(k, ...a); if (a[1] > 0) blueDevils(k, S); return S } }, legs: woolTrousers(),
    head(k) { fieldFace(k, { who: 'b', stubble: .9, tired: 1 }); helmetM1(k, { strap: 'back' }) },
    belt(k, S) { pistolBelt(k, S); carbinePouch(k, S, { at: .1 }); firstAid(k, S, { at: -.13 }); canteen(k, S, { at: .36 }) },
    chest(k, S) { acrossBack(k, S, guns.carbine, { at: [.02, .42, -.92], tilt: .7 }) },
  }),
}

// ================================================================ dress of the rear area
/** The knitted cap of 1941, the jeep cap: a ribbed crown that ends flat and is gathered above into a star, a band turned up that is low in front and high behind, and a short round visor, all of brown wool. Draw it on the head after the face. */
export const jeepCap = (k, { m = 'panel', id = 72 } = {}) => cm(k, () => {
  const N = 40, wide = a => 9.5 - 1.15 * Math.sin(a) ** 2 * (1 + .1 * Math.cos(a)) , deep = a => (Math.cos(a) > 0 ? 10.7 : 10.9)
  // the crown: p from its middle on top to its lower edge, a around it from the front; eight folds run in to the middle
  const C = (p, a) => { const r = p < .42 ? .76 * Math.sin(p / .42 * PI / 2) : .76 + .24 * soft((p - .42) / .5) ** .8, h = p < .42 ? 26.5 - 1.5 * (p / .42) ** 2.2 : lerp(25.0, 17.6, ((p - .42) / .58) ** 1.25), g = 1 + .05 * Math.sin(Math.min(1, Math.max(0, p - .42) * 2.2) * PI / 2), f = (p < .62 ? .55 * bell((p - .32) / .2) * (Math.cos(a * 8) - .4) : 0) + .1 * Math.sin(a * 3 + 1) * bell((p - .7) / .3), q = r * g; return [Math.sin(a) * wide(a) * q, h + f + .5 * Math.cos(a) * -1 * (p < .5 ? 1 : .4), -1.0 + Math.cos(a) * deep(a) * q] }
  surf(k, (p, q) => C(p, q * 2 * PI), { m, ps: [0, .08, .18, .28, .36, .42, .48, .58, .7, .84, 1], qs: N, id })
  // the band that is turned up: low above the visor, high at the nape
  const top = a => 18.6 + 3.5 * soft((1 - Math.cos(a)) / 1.55), low = a => 16.9 - 2.6 * soft((1 - Math.cos(a)) / 1.7), B = (p, a) => { const h = lerp(top(a), low(a), p), r = 1.085 + .025 * Math.sin(p * PI) - (p < .05 ? .035 : 0); return [Math.sin(a) * wide(a) * r, h, -1.0 + Math.cos(a) * deep(a) * r] }
  surf(k, (p, q) => B(p, q * 2 * PI), { m, ps: [0, .06, .3, .6, .9, 1], qs: N, id: id + 1 }); surf(k, (p, q) => { const a = q * 2 * PI, o = B(0, a); return [o[0] * lerp(.93, 1, p), o[1] - .1 * (1 - p), -1 + (o[2] + 1) * lerp(.93, 1, p)] }, { m, ps: 1, qs: N, id: id + 1 }); surf(k, (p, q) => { const o = B(1, q * 2 * PI); return [o[0] * (1 - .14 * p), o[1] + .2 * p, -1 + (o[2] + 1) * (1 - .14 * p)] }, { m: 'ink', ps: 1, qs: N })
  // the ribs of the knitting, faint
  const rib = (F, a, ps, w) => ribbon(k, ps.map(p => { const o = F(p, a), x = F(p, a + .02), y = F(p + .02, a), n = unit(cross(sub(y, o), sub(x, o))); return [o.map((v, i) => v + n[i] * .05), n] }), w, .01, { m: 'ink', id })
  for (let i = 0; i < 30; i++) { const a = (i + .5) / 30 * 2 * PI; rib(C, a, i % 2 ? [.5, .62, .74] : [.36, .44, .54, .66], .1); if (Math.cos(a) < .72) rib(B, a, [.12, .5, .9], .1) }
  // the visor: short, round, bent down at its sides, where it runs into the band; the same ribbed knitting lies over it
  const W = 1.16, V = d => (p, q) => { const g = lerp(-W, W, q), b = B(.62, g), w = Math.max(0, Math.cos(g / W * PI / 2)) ** .5, e = Math.min(1, w * 1.6); return [b[0] * (1 + .07 * p * w), b[1] - (.9 * p + .8 * p * p) * w - 1.5 * p * Math.sin(g) ** 2 * e - d * e, b[2] + 5.6 * p * w + .25 * e] }
  surf(k, V(0), { m, ps: [0, .3, .6, .85, 1], qs: 16, id: id + 2 }); surf(k, V(.7), { m: 'ink', ps: 2, qs: 16, turn: true }); surf(k, (p, q) => V(.7 * p)(1, q), { m, ps: 1, qs: 16, id: id + 2 })
  for (let i = 0; i < 17; i++) { const q = .5 + (i - 8) / 8 * .41; rib((p, a) => V(0)(p, a), q, [.14, .55, .96], .1) }
})
/** A surface through rows as cloth() has them, that draws nothing: something else is laid on it. */
const bare = rows => { const S = limb(rows), to = y => { let a = 0, b = S.n; for (let i = 0; i < 26; i++) { const c = (a + b) / 2; if (S.at(c)[1] > y) a = c; else b = c } return (a + b) / 2 }; return Object.assign(S, { to, y: u => S.at(u)[1], out: (u, v) => S(u, v) }) }
/** The surface S with a coat over it that is lift(y, v) off it: flat(), button() and pen() then lie on the coat. */
const over = (S, lift) => Object.assign((u, v, h = 0) => S(u, v, h + lift(S.at(u)[1], v)), S, { out: (u, v) => { const n = S.normal(u, v), h = lift(S.at(u)[1], v); return (S.out ? S.out(u, v) : S(u, v)).map((x, i) => x + n[i] * h) } })
/** A coat that hangs open on the surface J from the height y1 down to y0: gap(y, s) tells how far its front edge is from the middle, as an angle, s 1 at his left. inner: the slot of its lining, seen at the edges. */
function openFront(k, J, y1, y0, gap, { m = 'main', inner = 'main', rows = 12, n = 30, id = 65 } = {}) {
  const at = (y, v, d = 0) => { const u = J.to(y), p = J.out(u, v), o = J.normal(u, v); return p.map((x, i) => x + o[i] * d) }, V = (y, q) => lerp(gap(y, 1), 2 * PI - gap(y, -1), q), H = p => lerp(y1, y0, p), qs = [0, .015, .04, ...Array.from({ length: n - 3 }, (_, i) => .07 + .86 * i / (n - 4)), .96, .985, 1]
  surf(k, (p, q) => at(H(p), V(H(p), q)), { m, ps: rows, qs, id })
  for (const e of [0, 1]) { surf(k, (p, q) => at(H(p), V(H(p), e), -.045 * q), { m, ps: rows, qs: 1, turn: e === 0, id }); surf(k, (p, q) => { const y = H(p), v = V(y, e) + (e ? -1 : 1) * .55 * q; return at(y, v, -.045) }, { m: inner, ps: rows, qs: 3, turn: e === 0 }) }
}
/**
 * The field jacket of 1941 worn open over the wool shirt, as men wore it at work: both halves hang loose, the zipper and the buttons show at the edges, the lapels lie apart. The belt sits on the trousers below it. shirt, legs: the slots of the shirt and of the trousers. gap(y, s): how far each edge is from the middle, s 1 at his left. short: how much earlier the sleeves end, under the cuff of a glove.
 */
export const openJacket41 = ({ m = 'main', shirt = 'panel', legs = 'rubber', stud = 'frame', zip = 'metal', long = .8, patchOn = null, rankOn = null, short = 0, gap = (y, s) => .4 + .1 * soft((1.7 - y) / 1.6) + (s > 0 ? .34 : .12) * soft((.75 - y) / 1.0) } = {}) => {
  const A = fieldJacket41({ m, stud, patchOn, rankOn }), W = woolShirt({ m: shirt, legs, stud }), edge = (y, v) => { const s = Math.sin(v) >= 0 ? 1 : -1, a = Math.abs(Math.atan2(Math.sin(v), Math.cos(v))); return a - gap(y, s) }
  const lift = (y, v) => .075 + .045 * soft((1.9 - y) / 1.4) + .06 * soft((1.5 - y) / 1.5) * bell(edge(y, v) / .4) + .018 * Math.sin(v * 5 + y * 2.2) * soft((1.8 - y) / .8) + .02 * bell((y - .62 - .16 * Math.sin(v * 2)) / .13)
  return {
    upper: A.upper, fore: (k, b, s, bent) => A.fore(k, b - short, s, bent), cloth: m,
    torso(k) {
      const S = cloth(k, trunk(0).map(r => { const y = -r[0], d = y > .2 && y < .7 ? .03 : y < .05 && y > -.05 ? -.02 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] }), { m: shirt, n: 24, seg: 1.6, id: 67, folds: [[.3, .3, .5, -.1, .04, .1, .6], [.32, -.28, .5, .1, .04, .1, .6]], open: true }), J = over(S, lift)
      // the shirt: its collar open, a band with buttons down the front, the edges of the breast pockets
      patch(k, S, [[1.95, .0], [2.2, .24], [2.34, .5], [2.34, -.5], [2.2, -.24]], 'accent', { d: .03, size: .22, id: 70 }); foldCollar(k, S, ...openCollar({ neck: 2.62, start: [1.98, .05], tip: [1.72, .34], fall: .3 }), { m: shirt, h: .02, off: .02 })
      for (const [v, w] of [[-.09, .014], [.09, .009]]) pen(k, S, [[1.86, v], [.9, v], [.05, v]], w, { even: true }); for (const y of [1.56, 1.1, .64, .22]) button(k, S, y, 0, { m: stud, r: .75 }); openFront(k, J, 2.3, -.06, gap, { m, inner: m, rows: 15 })
      k.mirror(() => flat(k, J, [[1.22, .45], [1.6, .42], [2.0, .43], [2.2, .46], [1.95, .84], [1.87, .75], [1.72, 1.04], [1.48, .78]], { m, h: .05, size: .22 })); foldCollar(k, J, ...openCollar({ neck: 2.63, start: [2.13, .44], tip: [1.9, .9] }), { m, off: .05, h: .035 })
      const e = (y, s, d) => [y, s * (gap(y, s) + d)]; for (const s of [1, -1]) pen(k, J, [1.2, .8, .4, -.03].map(y => e(y, s, .035)), .03, { m: zip, even: true, d: .012 })
      seam(k, J, [1.2, .8, .4, -.03].map(y => e(y, 1, .2)), .014); for (const y of [1.05, .68, .3]) { const [a, v] = e(y, -1, .13); button(k, J, a, v, { m: stud, r: .9 }) }
      k.mirror(() => { flat(k, J, [[.92, .84], [.94, .94], [.22, 1.24], [.19, 1.14]], { m, h: .045, size: .1 }); flat(k, J, [[2.22, 1.36], [2.27, 1.55], [2.22, 1.74], [1.93, 1.75], [1.93, 1.36]], { m, h: .05 }); button(k, J, 2.2, 1.55, { m: stud, r: .75, d: .05 }); pen(k, J, [[1.85, 2.2], [1.2, 2.42], [.42, 2.5]], .017, { even: true }) }); for (const [y, d] of [[.46, .035], [.07, .06]]) pen(k, J, [[y, 2.0], [y, PI], [y, 2 * PI - 2.0]], .017, { even: true, seg: 6, d })
      return S
    },
    pelvis(k) {
      const S = W.pelvis(k), w = .13, K = bare([[-.12, .02, .9 + w, .65 + w, .57 + w, 2.3], [.12, .02, .99 + w, .72 + w, .66 + w, 2.3], [long * .55, .01, 1.08 + w, .74 + w, .77 + w, 2.3], [long, .0, 1.1 + w, .74 + w, .8 + w, 2.2], [long + .1, 0, 1.1 + w, .74 + w, .8 + w, 2.2]]), J = over(K, (y, v) => .05 * bell(edge(y, v) / .4) + .022 * Math.sin(v * 5 + .6 + y * 1.6))
      openFront(k, J, .06, -long, gap, { m, inner: m, rows: 6 }); const e = (y, s, d) => [y, s * (gap(y, s) + d)]; for (const s of [1, -1]) pen(k, J, [0, -.4, -long + .02].map(y => e(y, s, .035)), .03, { m: zip, even: true, d: .012 }); seam(k, J, [0, -.4, -long + .02].map(y => e(y, 1, .2)), .014); for (const y of [-.1, -.52]) { const [a, v] = e(y, -1, .13); button(k, J, a, v, { m: stud, r: .9 }) }
      k.mirror(() => { flat(k, J, [[-.5, 1.75], [-.5, 2.15], [-.58, 2.24], [-.66, 2.15], [-.66, 1.75]], { m, h: .03 }); button(k, J, -.58, 2.08, { m: stud, r: .7, d: .03 }) }); return S
    },
  }
}
/** Trousers of a man without leggings: straight legs that fall on the shoes and fold there. m: their cloth, shoe: the slot of the shoes, cap: a cap over the toes (the older service shoe), fly: the seams of the front (false under a jacket that covers them). */
export const looseTrousers = ({ m = 'rubber', shoe = 'frame', fat = .05, cap = true, to = 2.2, fly = true } = {}) => {
  const T = trousers({ m, fat, to, fly: false, puff: .02, boots: { m: shoe, cap, lace: 'ink', shaft: 3 } })
  return { ...T, cloth: m, seat(k) { const S = T.seat(k); if (fly) { seam(k, S, [[-.06, .12], [-.6, .12], [-.84, .09], [-.95, .02]], .008); k.mirror(() => seam(k, S, [[-.16, 1.02], [-.78, 1.34]], .012)); seam(k, S, [[-.06, PI], [-.7, PI], [-1.3, PI]], .012) } return S }, shin(k, b, s) {
    const f = fat, S = cloth(k, [[-.26, .03, .35 + f, .37 + f, .33 + f, 2], [0, .045, .435 + f, .455 + f, .44 + f, 2], [.6, .03, .425 + f, .435 + f, .445 + f, 2], [1.2, .02, .41 + f, .42 + f, .43 + f, 2], [1.75, .02, .4 + f, .415 + f, .42 + f, 2], [2.02, .04, .405 + f, .45 + f, .42 + f, 2], [2.2, .05, .4 + f, .47 + f, .42 + f, 2], [b + .08, .03, .39 + f, .47 + f, .47 + f, 2]], { m, n: 18, seg: 1.8, open: true, id: 63, folds: [[-.1, PI, 1.3, .12, .045, .11, .6], [-1.0, 1.2, 1.1, .26, .012, .16, .5], [-1.72, .2, 1.5, .1, .04, .1, .7], [-2.0, .1, 1.5, -.14, .05, .1, .8], [-1.86, PI, 1.2, .1, .035, .1, .5]] })
    surf(k, (p, q) => { const u = S.to(-b - .08), v = q * 2 * PI, o = S(u, v), c = S.at(u); return [lerp(o[0], c[0], .18 * p), o[1] + .03 * p, lerp(o[2], c[2], .18 * p)] }, { m, ps: 1, qs: 18, id: 63 }); return S
  } }
}
/** The American fuel can for five gallons, in centimetres: it hangs from the middle one of its three handles, which is at 0, its length along Z, the large screw cap to +Z. */
export const fuelCan = (k, { m = 'metal' } = {}) => {
  const T = 16.4, out = [[-14.4, -46.4], [14.4, -46.4], [16.8, -45], [17.4, -42.6], [17.4, -15], [16, -10], [10.4, -5.6], [-14.6, -5.6], [-16.8, -7.4], [-17.4, -10], [-17.4, -42.6], [-16.8, -45]], face = (x, d) => ({ y: x, p: out.map(([z, y]) => [z * (1 - d / 17), -26 + (y + 26) * (1 - d / 20)]) })
  put(k, [0, 0, 0], [1, 0, 0], () => k.loft([face(-T / 2, 1.5), face(-T / 2 + .5, .5), face(-T / 2 + 1.6, 0), face(T / 2 - 1.6, 0), face(T / 2 - .5, .5), face(T / 2, 1.5)], { m }), [0, 1, 0])
  // the seam around its middle, the rim it stands on, the pressed sign on both sides
  k.one(() => { for (let i = 0; i < out.length; i++) { const [a, b] = [out[i], out[(i + 1) % out.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at(0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2, () => k.box(.7, .7, l + .4, { m, b: 0 }), [-Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 0]) } })
  k.mirror(() => { const bar = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at(T / 2 + .05, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2, () => k.box(.7, 1.5, l + 1, { m, b: .3 }), [-Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 0]) }; const q = [[-5, -21.5], [5, -21.5], [5, -31.5], [-5, -31.5]]; q.forEach((p, i) => bar(p, q[(i + 1) % 4])); [[-13, -13.5], [12, -14.5], [13, -40.5], [-13, -40.5]].forEach((c, i) => bar(q[i], c)) })
  for (const x of [-4.6, 0, 4.6]) k.tube([[x, -6.4, -12.6], [x, -2.6, -12.2], [x, -.3, -9.4], [x, 0, -6], [x, 0, 4], [x, -.4, 6.6], [x, -2.8, 8.6], [x, -6.6, 8.8]], 1.05, { m, n: 7, step: 1.5 })
  k.at(0, -7.4, 13.2, () => { k.lathe([[4.3, -1.6], [4.3, .9], [4.7, 1], [4.7, 2.7], [4.2, 3.2], [0, 3.3]], { n: 14, m }); k.at(0, 3.4, 0, () => k.box(6.4, 1, 1.5, { m, b: .3 })) }, [.68, 0, 0])
}

/**
 * A weapon g that hangs on its web sling over his right shoulder, the muzzle up, one hand on the sling. Places as soldier() has them, from the waist: at: where the zero of the weapon is, rot: how it is turned, hand: where he holds the sling, back: the way the back of that hand looks, path: the sling from its front end to its rear end, as wide as w centimetres.
 * Gives { gun, pose } for soldier(); left: what the other hand does.
 */
export function slungWeapon(g, { at: O, rot, hand: H, back = [-.5, .1, .9], pole = [-.8, -1, -.5], path, slot = 'trim', w = 2.8 } = {}) {
  const q = new Quaternion().setFromEuler(new Euler(...rot, 'YXZ')).invert(), dir = v => new Vector3(...v).applyQuaternion(q).toArray(), own = p => dir(sub(p, O)).map(x => x / CM), curve = new CatmullRomCurve3(path.map(p => new Vector3(...p)), false, 'catmullrom', .5), n = path.length * 4, P = Array.from({ length: n + 1 }, (_, i) => curve.getPoint(i / n).toArray())
  const far = p => Math.hypot(...sub(p, H)), near = clamp(P.reduce((a, p, i) => (far(p) < far(P[a]) ? i : a), 0), 1, n - 1), face = p => unit([p[0] * .55, p[1] > 2 ? .9 : 0, p[2] + .05])
  return { pose: { free: true, place: H, rot, right: pole }, gun: { ...g, trigger: false, grip: { at: own(H), bar: dir(unit(sub(P[near - 1], P[near + 1]))), back: dir(back), thick: 1.1 }, draw(k, o) { g.draw(k, { ...o, strap: null }); ribbon(k, P.map(p => [own(p), dir(face(p))]), w, .35, { m: slot, under: true }) } } }
}
// The carbine on his right shoulder: behind the arm, the muzzle up beside the head, the web sling over the shoulder and down the breast, where he holds it.
const CARBINE = slungWeapon(guns.carbine, {
  at: [-1.26, .1, -.86], rot: [-PI / 2 - .02, 1.05, -PI / 2 - 1.05], hand: [-.9, 1.28, .84], back: [-.6, .1, .8], pole: [-.7, -1, -.5], slot: 'trim', w: 2.4,
  path: [[-1.34, 2.04, -.74], [-1.08, 2.27, -.42], [-.84, 2.4, -.05], [-.83, 2.31, .26], [-.95, 1.97, .52], [-.92, 1.64, .7], [-.9, 1.28, .82], [-.97, .88, .79], [-1.12, .46, .55], [-1.24, .12, .25], [-1.36, -.28, -.08], [-1.52, -.8, -.46], [-1.7, -1.32, -.81]],
})
// A private of a quartermaster service company at a fuel depot of the Red Ball road in France, September 1944, who carries cans to the trucks: no helmet and no pack, the brown knitted cap with its short visor, the light field jacket open over the brown wool shirt, trousers of grey-green work cloth that fall on brown shoes, no leggings, leather work gloves, a web belt with one small pouch. The carbine hangs on his shoulder, a full fuel can pulls at his left arm.
models['us-inf-rear-echelon'] = {
  family: 'us-riflemen', real: true,
  paint: { main: '#a09a72', panel: '#6a5133', trim: '#a69564', frame: '#66412b', metal: '#494f40', rubber: '#82835f', glow: '#ffffff', accent: '#8a5b40', ink: '#15120f', glass: '#a56d3c' },
  build: (rig, u) => soldier(rig, u, {
    ...CARBINE, bones: { ...STAND, foot: [.6, .78, -.62], hip: [.54, 5.26], waist: 6.16, bow: .03, chest: -.06 }, look: .2, glove: 'glass', gauntlet: 4.5,
    left: { at: [1.6, -1.72, .16], rot: [.04, .06, .03], draw: k => cm(k, () => fuelCan(k)), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .1, 0], thick: 1.3, pole: [.6, -.1, -1] }, swing: .03 },
    coat: openJacket41({ short: .12 }), legs: looseTrousers(),
    head(k) { fieldFace(k, { who: { nose: -.1, brow: .4, eye: .4, jaw: .2, chin: .45, cheek: .15, lips: -.5, lid: .4, iris: 'ink', brows: [.1, .85, .1], mouth: [2.55, .02] }, stubble: .25, tired: .5, hair: 'ink' }); jeepCap(k) },
    belt(k, S) { pistolBelt(k, S); carbinePouch(k, S, { at: .1 }) },
  }),
}
