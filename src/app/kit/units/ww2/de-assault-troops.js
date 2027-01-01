// German assault troops: the man with the grenade bags, the night marksman, the camouflaged storm trooper and the sergeant with the Knight's Cross.
import { Euler, Quaternion, Vector3 } from 'three'
import { rect } from '../../shape.js'
import { MAN, soldier, trousers, wraps, helmets, guns, hang, lay, around, cloth, drape, flex, pen, ribbon, shards, strap, surf, cm, CM, BELT } from './people.js'
import { cap43, feldflasche, held, kit, mpPouch, pale, pistolHolster, rest, tiredFace, tunic } from './de-dress.js'
import { kneeling } from './su-partisans.js'
import { SPLINTER, armySmock, assaultBadge, buttonRibbon, dyedShell, dyedSurf, faceFringe, gathers, grenadeBundle, ironCross, leafy, neckCross } from './de-dress-special.js'
import { coveredHelmet, finely, smockOverBlouse } from './de-panzergrenadiers.js'
import { g43Pouch } from './de-jaeger.js'

export const models = {}
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, bell = x => Math.exp(-x * x), smooth = (V, t) => { const s = Math.min(Math.max(t, 0), 1) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const flat = (k, pts, z, h, m, b = 0) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** An upright box with slanting sides: rows [y, width, depth] from below to above, its back on z = 0. */
const taper = (k, rows, m, { c = .7, x = 0, y = 0, z = 0 } = {}) => k.at(x, y, z, () => k.loft(rows.map(([q, w, d]) => ({ y: q, p: rect(w, d, Math.min(c, w * .3, d * .3)).map(([a, b]) => [a, b + d / 2]) })), { m }))

// ================================================================ what assault troops carry
/** The stick grenade of 1924 in centimetres, upright: its handle from -24 to 5, the head above. cap: the steel cap at the end of the handle; without it the steel thread and the open end show: the cord with its porcelain bead has been torn out, as it is when he throws. from: only the handle up to this height, for one that looks out of a bag. m: the head, wood, steel: their slots. */
export const stickGrenade = (k, { m = 'rubber', wood = 'frame', steel = 'metal', cap = true, from = null } = {}) => {
  if (from === null) { k.lathe([[0, 5], [3.3, 5], [3.5, 5.4], [3.5, 12], [3.2, 12.6], [0, 12.7]], { n: 14, m }); k.lathe([[2.2, 4.2], [2.2, 5], [3.2, 5]], { n: 10, m }) }
  k.lathe([[0, -23.6], [1.5, -23.6], [1.75, -23.2], [1.75, -20.6], [1.5, -19.4], [1.65, -13], ...(from === null ? [[1.3, -3], [1.45, 3], [1.9, 3.2], [1.9, 5]] : [[1.5, from]])], { n: 9, m: wood })
  if (cap) k.lathe([[0, -24.6], [1.7, -24.4], [1.95, -24], [1.95, -21.6], [1.75, -21.4]], { n: 9, m: steel }); else { k.lathe([[1.25, -24.9], [1.55, -24.9], [1.55, -23], [1.85, -22.9], [1.85, -22]], { n: 9, m: steel }); k.lathe([[1.25, -24.8], [0, -24.8]].reverse(), { n: 8, m: 'ink' }) }
}
/**
 * One of the two bags for stick grenades of 1942, in centimetres from the middle of its upper edge, its back on z = 0: 25 by 40 cm of grey-green canvas, flat when empty, stuffed here with grenades whose heads bulge below. s: 1 the left one, -1 the right one (the strap to the other bag sits at its inner corner).
 * open: the flap is tucked behind and so many handles look out. m: canvas, web: the blackened leather of strap and buckle, loop: the brown web that joins the two, wood: the handles.
 */
export const grenadeBag = (k, { s = 1, open = 0, m = 'panel', loop = 'glass', web = 'metal', wood = 'frame', steel = 'metal', w = 20.5, h = 38 } = {}) => {
  const n = 20, heads = [-6.7, .2, 6.8], T = y => 4.6 + 2.9 * bell((y + h - 8) / 8) + (open ? 1.2 : -1.2) * bell((y - 1) / 6), W = y => w / 2 * (1 + .07 * bell((y + h - 9) / 8) - .05 * bell((y + 15) / 7)), ring = (y, q = 1) => Array.from({ length: n }, (_, j) => {
    const a = (j / (n - 1) - .5) * PI, S = Math.sin(a), C = Math.cos(a), x = Math.sign(S) * Math.abs(S) ** .62 * W(y) * q, f = Math.max(0, C) ** .5, bump = heads.reduce((t, c) => t + bell((x - c) / 2.1), 0) - .7
    return [x, y - (q < 1 ? 0 : .7 * Math.cos(x * .5) * bell((y + h) / 5)), C > 1e-6 ? Math.max(.1, T(y) * f * q * (1 + .42 * bump * bell((y + h - 9) / 5.5) + .13 * bump * bell((y + 12) / 9))) : 0]
  })
  drape(k, [...(open ? [ring(-1.6, .9), ring(.3, .97)] : [ring(.2, .8), ring(.1, .97)]), ring(-1), ring(-5), ring(-10), ring(-15), ring(-19), ring(-22.5), ring(-25.5), ring(-28), ring(-31), ring(-33.6), ring(-h + .6, .95), ring(-h - .1, .75), ring(-h - .2, .02)], { m, id: 93 })
  if (open) { k.at(0, -1.4, 2, () => k.box(w * .86, .2, 3, { m: 'ink', b: 0 })); for (let i = 0; i < open; i++) k.at([-6.2, .2, 6.2][i], -15 - [1.6, 0, 2.6][i], 1.7, () => stickGrenade(k, { wood, steel, from: -8 }), [[0, .03, 0][i], 0, PI + [-.05, .02, .06][i]]) }
  else {
    flat(k, [[-w / 2 + .3, .6], [w / 2 - .3, .6], [w / 2 + .1, -6.4], [w / 2 - 2.6, -9.6], [-w / 2 + 2.6, -9.6], [-w / 2 - .1, -6.4]], T(-6) + .1, .6, m, .15); k.at(0, .3, T(0) / 2 + .3, () => k.box(w - .6, .7, T(0) + .8, { m, b: .25 }))
    flat(k, [[-1.1, -16.4], [0, -17.6], [1.1, -16.4], [1.1, -5], [-1.1, -5]], T(-6) + .7, .5, web); pale(k, () => { for (const q of [1, -1]) { k.at(0, -12 + q * 1.4, T(-12) + 1.4, () => k.box(3.4, .6, .5, { m: steel, b: 0 })); k.at(q * 1.5, -12, T(-12) + 1.4, () => k.box(.6, 3, .5, { m: steel, b: 0 })) } })
  }
  // the end of the strap sewn on the inner corner
  k.at(-s * (w / 2 - 1.9), -1.4, T(-2) * .84 + .35, () => k.box(3.1, 4.4, .8, { m: loop, b: .1 }))
}
/** Both bags for stick grenades on their strap around the neck, one on each side of the breast. For chest(k, S). open: how many handles look out of the right one. y: where their upper edge hangs. */
export const grenadeBags = (k, S, { open = 3, m = 'panel', web = 'metal', loop = 'glass', y = 1.78, v = .68, tilt = .05, ...o } = {}) => {
  for (const s of [1, -1]) hang(k, S, 1.36, s * v, () => k.at(0, (y - 1.36) / CM, .4, () => grenadeBag(k, { s, m, web, loop, open: s < 0 ? open : 0, ...o }), [0, 0, -s * tilt]))
  const way = [[y - .02, .2, 4.4], [1.9, .27, 2.6], [2.08, .56, 2.6], [2.2, 1.2, 2.9], [2.25, 2.1, 3], [2.25, PI, 3.3]], all = [...way, ...way.slice(0, -1).reverse().map(([a, b, c]) => [a, 2 * PI - b, c])], N = 40
  ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const [a, b, up] = smooth(all, i / N), u = S.to(a); return [S.out(u, b).map((x, j) => x + S.normal(u, b)[j] * up * CM), S.normal(u, b)] }), 3 * CM, .4 * CM, { m: loop })
}
/**
 * The MP 40 with its stock folded forward, in the centimetres of guns.mp40: the two arms lie flat along the sides of the lower body, the shoulder piece is turned around its front end and holds it from below, just behind the housing of the magazine.
 */
export const mp40Shut = { ...guns.mp40, draw(k, o) {
  // the folded stock of people.js hangs down behind the magazine: left out
  flex(k, null, () => guns.mp40.draw(k, { ...o, shut: true }), (...P) => P.every(([x, y, z]) => Math.abs(x) > 1.6 && y < -3.5 && y > -9 && z > -8.6 && z < 18.6 && Math.abs(x) < 3.1) || P.every(([x, y, z]) => Math.abs(x) < 1.4 && y < -7.3 && z > 17.9 && z < 19.7))
  k.mirror(() => {
    k.at(2.25, -4.5, 2, () => k.box(.7, 1.15, 21.6, { m: 'metal', b: .2 })); k.at(1.9, -3.9, -8.8, () => k.lathe([[1.9, 0], [1.9, .7], [1.2, 1], [1.2, 1.5], [0, 1.6]], { axis: 'x', n: 10, m: 'metal' })); k.at(2.4, -4.5, 12.6, () => k.lathe([[.9, 0], [.8, .5], [0, .6]], { axis: 'x', n: 8, m: 'metal' }))
    k.tube([[2.35, -5.3, 18.4], [2.5, -4.9, 15.4], [2.5, -4.7, 12.6], [2.4, -5.8, 9.6], [1.9, -7.2, 7]], .42, { m: 'metal', n: 5, step: 2 })
  })
  k.at(0, -7.1, 7.2, () => k.box(3.9, .55, 1.7, { m: 'metal', b: .15 }), [.5, 0, 0]); k.at(0, -5.4, 18.6, () => k.box(4.9, 1, .5, { m: 'metal', b: .1 }))
} }
/** Wet clay smeared on a helmet H with the fingers and dried there (in dress(k, H)), so that the steel does not shine: each smear is the track of four fingers, thin where the hand lifts, across each other and never the same way. m: the clay, id: that of the helmet, so that no line runs around them, n: how many smears. */
export const claySmears = (k, H, { m = 'panel', id = 72, n = 9 } = {}) => {
  const r = (i, q) => ((Math.sin(i * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1, L = []
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI + .5 * r(i, 1), t = .3 + .5 * r(i, 2), turn = -.9 + 1.5 * r(i, 3) + (i % 3 === 0 ? 1.1 : 0), long = 5 + 4.5 * r(i, 4), c = Math.cos(turn), s = Math.sin(turn), place = (x, y) => { const q = Math.min(.97, Math.max(.06, t + (-x * s + y * c) / 21)); return [a + (x * c + y * s) / (12.5 * Math.max(.4, Math.sin(q * PI / 2))), q] }
    for (let f = 0; f < 4; f++) { const e = j => r(i * 7 + f, j), x0 = -long * (.55 + .45 * e(1)), x1 = long * (.4 + .6 * e(2)), y = (f - 1.5) * 1.75, N = 5, w = .95 + .35 * e(3), bow = .5 * (e(4) - .5); L.push([1, -1].flatMap(g => Array.from({ length: N + 1 }, (_, j) => { const q = (g > 0 ? j : N - j) / N; return place(x0 + (x1 - x0) * q, y + bow * Math.sin(q * 5) + g * w * Math.sin(PI * (.06 + .88 * q)) ** .7 * (1 - .35 * q) * (1 + .3 * Math.sin(j * 2.6 + f * 2 + g))) }))) }
  }
  shards(k, H, L, m, { id, d: .25 })
}
/**
 * Trousers in marching boots with a stick grenade pushed into one shaft: the handle is inside, the head stands just above the edge of the boot, which bulges there, and the cloth of the trousers gives way. J: the boots (wraps.jackboots({ y })), y: where their shaft ends, side: 1 the left one, -1 the right one, head, wood: the slots of the grenade, o: the other options of trousers().
 */
export const grenadeInBoot = ({ boots: J, y = .86, side = -1, head = 'rubber', wood = 'frame', ...o } = {}) => {
  const T = trousers({ ...o, wear: Object.assign(() => {}, { foot: J.foot, boots: J.boots }), boots: { m: 'metal', cap: false, laces: false } })
  return { ...T, shin(k, b, s) {
    if (s !== side) { T.shin(k, b, s); J(k, b, s); return }
    flex(k, ([X, Y, Z]) => [X - .92 * bell((Y + y - .2) / .3) * bell(Z / .25) * Math.max(0, X - .32), Y, Z], () => T.shin(k, b, s), null, .06)
    flex(k, ([X, Y, Z]) => [X + .085 * bell((Y + y + .04) / .34) * bell(Z / .2) * Math.min(1, Math.max(0, X - .1) / .2), Y, Z], () => J(k, b, s), null, .06)
    k.at(.395, -y, .02, () => cm(k, () => k.at(0, -1, 0, () => stickGrenade(k, { m: head, wood }))), [.03, 0, -.19])
  } }
}

// A man of an assault party of the infantry, southern Russia, late summer 1942: he throws. Sleeves turned up, the collar open, the field blouse with pleated pockets under two canvas bags full of stick grenades that hang from his neck; three handles look out of the open one.
// One grenade is in his right hand behind his head, its end open, one more in the right boot. The MP 40 with its stock folded is in his left hand, held by the housing of its magazine. Two canvas pouches for its long magazines, bread bag, bottle, mask tin and the short spade.
const COCKED = { place: [-1.55, 3.12, -1.22], rot: [-.9, .6, .3], right: [-1, -.35, .1], free: true }
const THROWN = { len: 36, trigger: false, grip: { at: [0, -17, 0], bar: [0, 1, 0], thick: 1.7, back: [-.7, 0, .7] }, muzzle: 0, draw: k => stickGrenade(k, { cap: false }) }
models['de-inf-assault-mp40'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#737a67', panel: '#74765c', trim: '#b5ae94', frame: '#70472d', metal: '#38393c', rubber: '#4b5650', glow: '#ffffff', accent: '#d8a47e', ink: '#15120f', glass: '#80715a' },
  build(rig, u) {
    const r = soldier(rig, u, {
      pose: COCKED, bones: { waist: 5.86, hip: [.56, 4.96], foot: [.84, 1.35, -1.35], bow: -.04, chest: .55 }, look: .02,
      gun: THROWN, left: { at: [1.2, .7, .6], rot: [.14, .04, -.1], draw: k => cm(k, () => mp40Shut.draw(k)), grip: { at: [0, -8 * CM, 23.6 * CM], bar: [0, 1, 0], back: [1, 0, .3], pole: [.6, -1, -.3], thick: 2 }, mouth: [[0, 0, 50 * CM]], swing: .1 },
      coat: tunic({ year: 40, open: true, inner: 'rubber', rolled: true, rank: 1, step: [.16, -.06], breast: false, eagle: null }), legs: grenadeInBoot({ m: 'main', to: .9, fat: .02, puff: .09, boots: wraps.jackboots({ y: .86 }) }),
      head(k) { tiredFace(k, { who: 'b', beard: .75 }); helmets.stahlhelm(k, { raw: false, id: 72, dress: (q, H) => claySmears(q, H, { m: 'glass' }) }) },
      ...kit({ ammo: null, sling: false, felt: 'glass', paintM: 'rubber', bayonet: false, extra: { chest: (k, S) => grenadeBags(k, S), belt(k, S) { for (const s of [1, -1]) rest(k, S, BELT, around(S, BELT, s * .15), () => mpPouch(k, { s }), { w: 15, h: 24, off: .6, turn: s * .4 }) } } }),
    })
    // the grenade is no gun: what fires is the machine pistol in the other hand
    const [throwing, mp] = r.holds; throwing.mouth = undefined; rig.main = mp; rig.second = undefined; return r
  },
}

// ================================================================ the night sight
/** The infrared sight ZG 1229 for the StG 44, in the centimetres of the gun: a scope 26 long whose rubber eyepiece stands over the pistol grip, a bracket with two legs and a lever that straddles the rear sight, and above it the lamp, 13 wide, behind black glass that lets no light through. m: its black steel, ring: the pale ring before the eyepiece, seat: the slot of the edge that shines. */
export const zg1229 = (k, { m = 'metal', ring = 'trim', glass = 'ink' } = {}) => {
  const turn = (pts, c = m, n = 14) => k.lathe(pts, { axis: 'z', n, m: c }), at = (x, y, z, w, h, l, c = m, r) => k.at(x, y, z, () => k.box(w, h, l, { m: c, b: .3 }), r)
  k.at(0, 10.6, 0, () => {
    turn([[0, -10], [1.7, -10], [1.9, -11.2], [2.4, -11.3], [2.9, -10.4], [2.3, -9.8], [3, -9], [2.35, -8.3], [3.05, -7.5], [2.4, -6.8], [2.6, -6.2]], m, 14); turn([[2.6, -6.2], [2.75, -6], [2.75, -3.6], [3.3, -3.4]])
    pale(k, () => turn([[3.3, -3.5], [3.75, -3.3], [3.75, -2.3], [3.4, -2.1]], ring)); turn([[3.4, -2.2], [3.5, -2], [3.5, 5.2], [3.2, 5.6], [2.8, 5.8], [2.8, 6.4], [3.15, 6.6], [3.15, 7.6], [2.85, 7.8], [2.95, 12.4], [3.3, 13], [3.3, 14.8], [2.8, 14.9], [2.6, 14]]); turn([[2.7, 13.7], [1.6, 14.1], [0, 14.2]], glass, 14)
    pale(k, () => turn([[3.2, 14.86], [3.1, 14.95], [2.75, 14.9]]))
    // the stub on its right side, where the cable of the picture tube goes in
    k.at(-3, -.4, 2, () => { k.lathe([[1.9, 0], [1.9, 1.4], [1.55, 1.7], [1.55, 5], [1.8, 5.2], [1.8, 6.4], [.7, 6.8], [.7, 7.6], [0, 7.6]], { axis: 'z', n: 10, m }) }, [.25, -PI / 2 + .2, 0])
    // the seat of the lamp and its clamp
    at(0, 3.9, 2.4, 4.4, 1.8, 8.6); at(0, 5.5, 2.6, 3, 2, 6); k.at(-1.6, 5.6, 3.6, () => k.lathe([[.9, 0], [.9, 1.4], [.5, 1.6], [0, 1.6]], { axis: 'z', n: 8, m }), [0, -PI / 2, 0])
  })
  // below: the plate on the gun, two legs beside the rear sight, the lever that locks it
  at(0, 6.6, 2.2, 3.4, 1.6, 11.6); k.mirror(() => at(1.95, 5, 10.4, .8, 4.2, 3)); k.mirror(() => at(2.1, 4.6, -2, .7, 3.8, 4)); k.tube([[-2.4, 5.2, 3.6], [-3.6, 5, 3.6], [-3.9, 4, .6], [-3.8, 3.2, -2.4]], .55, { m, n: 5, step: 2 })
  // the lamp: a cone behind, a drum, the wide rim in steps, the black glass
  k.at(0, 22, 0, () => {
    turn([[0, -4.4], [1.2, -4.4], [1.9, -4], [2.3, -3.5], [4.5, -.2], [4.75, .2], [4.75, 4.9], [5, 5.1], [5.9, 6], [5.9, 6.7], [6.5, 7], [6.5, 8.6], [6.2, 8.8], [6.2, 9.4], [5.7, 9.6], [5.5, 9]], m, 16); turn([[5.55, 9], [3.6, 9.5], [0, 9.8]], glass, 16); pale(k, () => turn([[5.95, 9.58], [5.75, 9.7], [5.45, 9.62]], m, 16)); at(0, -4.6, 2.6, 3, 1, 4.4)
  })
}
/** The StG 44 with that sight. */
export const nightStg44 = { ...guns.stg44, draw(k, o) { guns.stg44.draw(k, o); zg1229(k) } }
/**
 * What feeds the night sight, on a pack frame: the wooden box with the battery of the lamp between the shoulder blades, and below it, lying across, a gas mask tin with the small battery and the transformer, its lid with the plugs to his left. In centimetres, y = 0 the upper edge of the box, z = 0 the back of the man, outward +z.
 * wood: the box, tin, web: the straps, steel: the frame: their slots.
 */
export const nightPack = (k, { wood = 'trim', tin = 'rubber', web = 'panel', steel = 'metal' } = {}) => {
  const B = (x, y, z, w, h, l, m, r, b = .3) => k.at(x, y, z, () => k.box(w, h, l, { m, b }), r), W = 29, H = 21.5, D = 14.2, Z = 1.6
  // the frame: two uprights, three straps across it, two prongs under the tin
  k.mirror(() => { B(12.2, -16, .6, 2, 40, 1, steel, [0, 0, 0], .2); k.tube([[12.2, -35.4, .8], [12.2, -37, 3], [12.2, -36.4, 9.4], [12.2, -34.6, 11.4]], .55, { m: steel, n: 5, step: 2 }) }); for (const y of [1.6, -33.4]) B(0, y, .5, 25, 3.4, .5, web, [0, 0, 0], 0)
  // the box: boards on top of each other, a lid with its own edge
  B(0, -2.6 - 9.4, Z + D / 2, W, 19, D, wood, [0, 0, 0], .4); for (let i = 0; i < 3; i++) { const y = -7.4 - i * 4.7; B(0, y, Z + D, W - .8, .3, .16, 'frame', [0, 0, 0], 0); k.mirror(() => B(W / 2, y, Z + D / 2, .16, .3, D - .8, 'frame', [0, 0, 0], 0)) }; B(0, -1.4, Z + D / 2, W + .8, 2.8, D + .8, wood, [0, 0, 0], .5)
  k.mirror(() => { for (const y of [-6.4, -15.4]) k.at(W / 2, y, Z + 1.6, () => { k.box(1, 1.4, 1.2, { m: steel, b: .2 }) }) })
  // straps: one on edge over the box and the tin, one around the box
  const end = Z + D, w = 2.4, th = .45; B(0, .4, Z + D / 2, w, th, D + 1.8, web, [0, 0, 0], 0); B(0, -1.4, end + .7, w, 3.6, th, web, [0, 0, 0], 0); B(0, -12.6, end + .3, w, 20, th, web, [0, 0, 0], 0)
  B(0, -9.4, end + .5, W + .9, w, th, web, [0, 0, 0], 0); k.mirror(() => B(W / 2 + .3, -9.4, Z + D / 2, th, w, D + .9, web, [0, 0, 0], 0)); pale(k, () => { for (const [x, y] of [[5.4, -9.4], [0, -17]]) { const [a, b] = x ? [2.8, 3.4] : [3.4, 2.8]; k.at(x, y, end + .95, () => { k.box(a, .5, .5, { m: steel, b: 0, y: 0 }) }); for (const [dx, dy, p, q] of [[0, b / 2, a, .5], [0, -b / 2, a, .5], [a / 2, 0, .5, b], [-a / 2, 0, .5, b]]) B(x + dx, y + dy, end + .95, p, q, .5, steel, [0, 0, 0], 0) } })
  // the tin
  k.at(-1, -29.2, Z + 6.9, () => {
    k.lathe([[0, -15], [5.2, -15], [5.7, -14.6], [5.7, -13.4], [6, -13.2], [6, 5.4], [6.4, 5.7], [6.4, 6.5], [6.15, 6.7], [6.15, 11.8], [5.8, 12.3], [0, 12.5]], { axis: 'x', n: 16, m: tin })
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.at(-4.2, Math.cos(a) * 6, Math.sin(a) * 6, () => k.box(16, .5, .9, { m: tin, b: .15 }), [a, 0, 0]) }
    // its lid: the rim, the switch, two sockets
    pale(k, () => k.lathe([[4.3, 12.4], [4.3, 12.9], [3.8, 12.9], [3.8, 12.4]], { axis: 'x', n: 16, m: tin })); k.lathe([[1.5, 12.4], [1.5, 13.8], [1, 14.2], [0, 14.2]], { axis: 'x', n: 10, m: steel }); k.at(14, 1.6, 1.2, () => k.box(.9, 5, 1, { m: steel, b: .3 }), [.6, 0, .15]); for (const [y, z] of [[-2.4, -2.6], [-2.4, 2.6], [2.7, -2.4]]) k.at(0, y, z, () => k.lathe([[1.1, 12.4], [1.1, 14.6], [0, 14.7]], { axis: 'x', n: 8, m: steel }))
    for (const x of [-1, 8.6]) k.lathe([[6.1, x - 1.1], [6.45, x - 1], [6.45, x + 1], [6.1, x + 1.1]], { axis: 'x', n: 16, m: web })
    // from a plug in the lid a short cable goes up into the box
    k.tube([[14.4, -2.4, -2.6], [17.4, -1.6, -2.8], [17, 4.6, -1.6], [11.6, 8.2, -.6]], .42, { m: steel, n: 4, step: 3 })
  }, [0, PI, 0])
}
/**
 * Places on the weapon in the frame of the trunk, for a cable from the one to the other: tie([x, y, z]) in the centimetres of the gun. pose, gun, bones: as soldier() has them.
 */
export const gunTie = ({ pose: P, gun: g, bones = {} }) => {
  const B = { ...MAN, ...P.bones, ...bones }, turn = new Euler(...(P.rot ?? [0, 0, 0]), 'YXZ'), at = q => new Vector3(...q.map(x => x * CM)).applyEuler(turn), zero = new Vector3(...(P.butt ?? P.place)).sub(at(P.butt ? g.butt : g.grip.at ?? g.grip))
  const back = new Quaternion().setFromEuler(new Euler(B.bow, -B.chest, 0, 'YXZ')).invert(); return q => at(q).add(zero).applyQuaternion(back).toArray()
}
/**
 * The two cables of the night sight: from the lamp on the left of the gun, from the scope in a loop below it, both inside the left forearm to the belt, around his left hip and into the lid of the tin of nightPack(). tie: see gunTie(). hip: the way around the body as [height, angle, how far off]. pack: where the pack hangs on S: [height, how far off in centimetres].
 */
export const nightCables = (k, S, tie, { m = 'metal', hip = [[.5, .62, 1.8], [.24, 1.0, 1.7], [.15, 1.45, 1.8], [.14, 1.9, 2.6]], pack = [1.86, 1.4] } = {}) => {
  const u = S.to(pack[0]), n = S.normal(u, PI), o = S(u, PI).map((x, i) => x + n[i] * pack[1] * CM), plug = ([x, y, z]) => [o[0] - x * CM, o[1] + y * CM, o[2] - z * CM]
  for (const [d, gun, sag, [x, y, z]] of [[1, [[0, 22, -4.2], [1.6, 21.4, -8], [5.4, 15, -9.4], [7.6, 5, -7], [8.6, -5, -4]], .12, [-15.6, -26.5, 10.9]], [-1, [[-10.6, 8.2, 3.6], [-13.2, 5.6, 4], [-12.4, -3.4, 5.4], [-6.4, -10.6, 7], [1, -11.4, 6]], .16, [-15.6, -31.6, 5.9]]]) {
    const A = gun.map(tie), B = hip.map(([h, v, f]) => S(S.to(h + d * .045), v, (f + d * .2) * CM)), mid = A.at(-1).map((v, i) => lerp(v, B[0][i], .5) - (i === 1 ? sag : 0))
    k.tube([...A, mid, ...B, plug([x - 4.4, y + 1, z - 9]), plug([x - 3.6, y + .2, z - 1.6]), plug([x, y, z])], .42 * CM, { m, n: 5, step: 4 })
  }
}

// A veteran of a night fighting company of the army, Hungary, near Lake Balaton, March 1945: he has lowered the StG 44 and looks over the lamp into the dark. Field cap with the long peak, the smock in marsh cloth that is tied at breast and waist, wool trousers, canvas gaiters over laced boots, a long tired face.
// On the gun the scope with the lamp above it, from both a black cable around his left hip to the pack frame: the wooden battery box high on the back, the gas mask tin with the transformer across below it. One canvas pouch for bent magazines; bread bag and bottle stay behind, there is no room.
const LOOKOUT = { butt: [-.95, 1.55, .5], rot: [.45, .42, .1], right: [-.82, -.67, -.47], left: [1.09, -.54, .3] }
const NIGHT = { bones: { waist: 6.02, hip: [.54, 5.12], foot: [.78, .78, -.6], bow: .04, chest: .3 }, gun: held(nightStg44, { bar: [-.37, .83, .08], back: [-.75, -.06, .32] }, { at: [0, -.8, 24], thick: 3, bar: [.39, -.02, 1.12], back: [.11, -1.12, .23] }) }
models['de-inf-obersoldat-zg1229'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#a2916b', panel: '#56633f', trim: '#9a8664', frame: '#6a4029', metal: '#35363a', rubber: '#666d60', glow: '#ffffff', accent: '#cf9d7c', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: LOOKOUT, bones: NIGHT.bones, look: .12, gun: NIGHT.gun,
    coat: finely(armySmock({ belt: true, rain: 'panel', collar: 'rubber', bars: 'rubber', long: 1.3 }), .6), legs: trousers({ m: 'rubber', to: 1.5, fat: .03, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'panel', strap: 'metal' }) }),
    head(k) { tiredFace(k, { who: 'a', beard: .8, moustache: true }); k.at(0, -.06, .05, () => cap43(k, { m: 'rubber', bird: 'trim' }), [-.1, 0, -.05], 1.07) },
    ...kit({ ammo: 'stg44', ammoSides: [1], bag: false, bottle: false, tin: false, spade: null, bayonet: false, extra: { back(k, S) { hang(k, S, 1.86, PI, () => nightPack(k, { web: 'metal' }), { off: 1.4 }); nightCables(k, S, gunTie({ pose: LOOKOUT, ...NIGHT })) } } }),
  }),
}

// A man of an assault platoon, Russia, autumn 1943: the long army smock in splinter cloth, tied at the breast, its hood lying on his back, a helmet in a cover of the same cloth with leaves in its loops, and a fringe of cloth strips before his face. He creeps forward with the first pattern of the StG 44.
// Leather and canvas over the smock: a belt, two slanting pouches for the bent magazines, a bundle of grenade heads on the right hip, the assault pack with its rolled tent cloth.
models['de-inf-stormtrooper-camouflage'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#a59e7a', panel: '#46603f', trim: '#7c8a42', frame: '#694331', metal: '#38393b', rubber: '#676e5c', glow: '#ffffff', accent: '#cf9c78', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.0, .6, 1.6], rot: [-.14, .93, -.17], right: [-.57, -1.6, -.82], left: [.3, -1, .48] }, bones: { waist: 5.46, hip: [.56, 4.56], foot: [.86, 1.4, -1.1], bow: .2, chest: .345 }, look: -.06,
    gun: held(guns.stg44, { bar: [.35, .93, .36], back: [-.61, .475, -.63] }, { at: [0, 0, 28], thick: 3, bar: [.17, -.27, .985], back: [-.11, -.96, -.25] }), coat: finely(armySmock({ pat: SPLINTER, rain: 'panel', belt: true, hood: 'down', collar: 'rubber', bars: 'rubber', long: 1.35, lace: 'rubber' }), .6), legs: trousers({ m: 'rubber', to: 1.5, fat: .03, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'rubber', strap: 'metal' }) }),
    head(k) {
      tiredFace(k, { who: 'c', beard: .9 }); helmets.stahlhelm(k, { m: 'main', id: 72, raw: false, dress(q, H) {
        dyedShell(q, H, { pat: SPLINTER, ink: { b: 'frame', g: 'panel' }, rain: 'panel' }, { id: 72 }); faceFringe(q, H)
        leafy(q, H, [[.55, .5, .9], [1.6, .58, 1], [2.7, .52, 1], [3.6, .55, 1], [4.7, .58, 1], [5.7, .48, .9]], { loop: 'main' })
      } })
    },
    ...kit({ ammo: 'stg44', bag: false, bottle: false, tin: false, zelt: 'back', canvas: 'rubber', tent: { m: 'main', b: 'frame', g: 'panel' }, extra: { belt: (k, S) => hang(k, S, BELT, around(S, BELT, -.335), () => k.at(0, 2, 9.8, () => grenadeBundle(k), [0, 0, .1]), { off: .6 }) } }),
  }),
}

// A sergeant of the infantry who holds the Knight's Cross, Russia, winter 1943 to 1944: no parade dress, the wool blouse of every grenadier with pointed pocket flaps, silver braid around its dark green collar, the field cap with the long peak. The black cross hangs out of the closed collar over the top button, its middle blank.
// Below it the ribbon in the second buttonhole, the Iron Cross and the oval assault badge on the left pocket. Belt, magazine pouches on the right, the pistol on the left, marching boots; the StG 44 held low.
models['de-inf-knights-cross-stg44'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#717966', panel: '#3c4d42', trim: '#c9cbc3', frame: '#70402f', metal: '#38393b', rubber: '#77745c', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#7d6c5a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.43, .35, 1.5], rot: [.15, .51, .2], right: [-.69, -.6, -.72], left: [.84, -1, .27] }, bones: { foot: [.7, .46, -.4], bow: 0, chest: .24 }, look: -.14,
    gun: held(guns.stg44, { bar: [-.35, .93, .36], back: [-.83, -.44, .335] }, { at: [0, -.9, 23], thick: 3, bar: [.37, .4, .93], back: [.22, -.925, .31] }), coat: tunic({ year: 42, collar: 'panel', board: 'panel', piping: 'trim', tabs: 'trim', braid: 'trim', eagle: 'trim', eagleOn: 'panel', boards: { braid: 'trim', pips: 1 } }), legs: trousers({ m: 'main', to: .84, fat: .03, puff: .1, wear: wraps.jackboots({ y: .8 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'd', beard: .3, tired: .8 }); k.at(0, -.06, .05, () => cap43(k, { m: 'main', bird: 'trim' }), [-.1, 0, -.05], 1.07) },
    ...kit({ ammo: 'stg44', ammoSides: [-1], straps: false, tin: false, spade: null, bayonet: false, canvas: 'rubber', felt: 'glass', extra: {
      belt: (k, S) => hang(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k), { off: .6 }),
      chest(k, S) { neckCross(k, S); buttonRibbon(k, S); lay(k, S, 1.16, .74, () => ironCross(k, { r: 2.2 }), { d: .06 }); assaultBadge(k, S, .93, .5, { d: .06 }) },
    } }),
  }),
}

// ================================================================ the assault party of 1944
/** The egg hand grenade of 1939 in centimetres, upright: a body of two pressed halves with a seam around its middle, a flat top, the fuse with its two wings and the round cap to unscrew. loop: the slot of a piece of cord around its neck by which it hangs, or null; the cord goes up 4 cm. m: its paint, steel: the fuse, cap: the cap, whose colour tells how long it burns. */
export const eggGrenade = (k, { m = 'rubber', steel = 'metal', cap = steel, loop = null } = {}) => {
  k.lathe([[0, -4.3], [1.3, -4.15], [2.3, -3.2], [2.85, -1.6], [2.98, -.25], [3.25, -.15], [3.25, .15], [2.98, .25], [2.75, 1.9], [2.1, 3.5], [1.75, 3.6], [0, 3.6]], { n: 14, m })
  pale(k, () => { k.at(0, 3.9, 0, () => k.box(3.2, .4, 1.3, { m: steel, b: .1 })); for (const s of [1, -1]) k.at(s * 2.3, 4.45, 0, () => k.box(1.7, .32, 1.2, { m: steel, b: .1 }), [0, 0, s * .75]) })
  k.lathe([[.75, 3.9], [.75, 4.6], [1.35, 5], [1.4, 5.3], [1.15, 6], [.6, 6.45], [0, 6.5]], { n: 10, m: cap })
  if (loop) { k.tube([[-.9, 4.3, 0], [0, 4.3, .95], [.9, 4.3, 0], [.5, 6.4, -.9], [0, 8.4, -.9], [-.5, 6.4, -.9], [-.9, 4.3, 0]], .28, { m: loop, n: 4, step: 2 }) }
}
/** An egg grenade that hangs on a strap of the belt gear by a cord: one turn of the cord around the strap, its two ends down to the neck of the fuse. In centimetres around the middle of the strap, for hang(): the strap runs along Y. strap: how wide it is, lie: how far its face stands off the cloth, turn: how the grenade swings. m, cord: their slots. */
export const grenadeOnStrap = (k, { m = 'rubber', cord = 'trim', strap: w = 3.4, lie = 1.5, turn = 0 } = {}) => {
  const a = w / 2 + .3, z = lie + .35, d = { m: cord, n: 4, step: 1 }
  k.one(() => { for (const y of [0, .62]) k.tube([[-a, y, .1], [-a, y, lie], [-a + .5, y, z], [a - .5, y, z], [a, y, lie], [a, y, .1]], .3, d); for (const s of [1, -1]) k.tube([[s * .5, .3, z + .2], [s * .95, -1.4, z + .9], [s * 1.0, -2.9, z + 1.6]], .28, d) })
  k.at(0, .3, 0, () => k.at(0, -7.1, z + 1.5, () => { eggGrenade(k, { m }); k.tube([[-1.05, 4.25, 0], [0, 4.25, 1.05], [1.05, 4.25, 0], [0, 4.25, -1.05], [-1.05, 4.25, 0]], .28, { m: cord, n: 4, step: 2 }) }), [0, 0, turn])
}
/** The close combat knife, in centimetres from the middle of the belt: a plain wooden handle with three rivets above the belt, a small steel guard, a black steel sheath whose spring clip goes over the belt behind the handle. 27 cm in all. wood, m: the sheath, steel: their slots. */
export const closeKnife = (k, { wood = 'frame', m = 'metal', steel = 'metal' } = {}) => {
  const Z = 1.5; k.at(0, .2, .75, () => k.box(1.5, 7.6, .35, { m, b: .1 })); k.at(0, 3.9, .1, () => k.box(1.5, .35, 1.5, { m, b: .1 }))
  k.at(0, 0, Z, () => { k.lathe([[0, -19.2], [.55, -18.7], [1.1, -15.5], [1.42, -11], [1.5, -3.4], [0, -3.4]], { n: 10, m }) }, [0, 0, 0], [1, 1, .62])
  pale(k, () => k.at(0, -3.05, Z, () => k.box(3.1, .6, 1.5, { m: steel, b: .15 })))
  k.at(0, 0, Z, () => k.lathe([[1.0, -2.8], [1.12, -1], [1.35, 1.2], [1.15, 3.6], [1.3, 6], [1.45, 7.4], [1.1, 8.5], [0, 8.8]], { n: 10, m: wood }), [0, 0, 0], [1, 1, .78]); pale(k, () => { for (const y of [-1.5, 2.4, 6.6]) k.at(0, y, Z + .92, () => k.lathe([[.3, 0], [.25, .22], [0, .25]], { axis: 'z', n: 6, m: steel })) })
}

/**
 * The skirt of the camouflage smock over bent legs: the same cut as that of armySmock() with a belt over it, but laid over the thighs first and printed then, so that the print lies whole on the cloth. Give it as pelvis. shape(S): what lays it there, shape of kneeling(). The other options are those of armySmock().
 */
export const smockSkirt = (k, shape, { m = 'main', ink = { b: 'frame', g: 'panel' }, pat = SPLINTER, rain = 'panel', fat = .13, long = 1.2, n = 30, rows = 11, w = .012 } = {}) => {
  const folds = [[-.42, 2.4, .8, .1, .05, .12, 0], [-.44, -2.4, .8, -.1, .05, .12, 0], [-.44, -.9, .7, -.1, .05, .12, 0]], flat0 = cloth({ one() {}, held: true }, [[-.12, .02, .97 + fat, .72 + fat, .63 + fat, 2.3], [.02, .02, .94 + fat, .69 + fat, .6 + fat, 2.3], [.22, .02, 1.03 + fat, .76 + fat, .7 + fat, 2.3], [long * .5, .01, 1.1 + fat, .8 + fat, .8 + fat, 2.4], [long, 0, 1.13 + fat, .82 + fat, .84 + fat, 2.5]], { n: 22, seg: 1.4, folds })
  const S = shape(flat0), N = S.n, at = (p, q, d = 0) => S(Math.min(1, p) * N, PI + q * 2 * PI, d)
  dyedSurf(k, at, { m, ps: rows, qs: n, wide: 142, high: (long + .12) / CM, id: 65, turn: false }, { pat, ink, rain, move: [21, 39] })
  // the turned hem, and the dark of the inside behind it
  surf(k, (p, q) => at(1 - p * .16, q, -.05 - .06 * p), { m: 'ink', ps: 1, qs: n, turn: true }); surf(k, (p, q) => at(1, q, -.05 * p), { m, ps: 1, qs: n, id: 65 })
  pen(k, S, Array.from({ length: 9 }, (_, i) => [-long + .1, PI + i / 8 * 2 * PI]), w, { even: true, d: .035, seg: 5 }); gathers(k, S, -.1, -.42, [-1.0, -.6, 1.5, 2.3, 2.9, 3.5, 4.1, 4.7], w * 2); return S
}

// A grenadier of an assault party, Gothic Line north of Florence, September 1944: the others go forward and he covers them, on one knee, the butt of his Gewehr 43 in the shoulder, the muzzle a little low, and looks over the sights. The smock in splinter cloth over the field blouse, whose grey collar lies out over it, the cover of the helmet in the same cloth, field grey trousers, canvas gaiters over laced boots.
// Light kit without a pack: the pouch for his magazines left, the one for clips right, two egg grenades on a strap, the knife on the belt behind the clips, then bottle and bread bag, the folding spade with the bayonet.
const COVER = kneeling({ foot: [.78, 2.0], bones: { chest: .42, bow: .12 } })
models['de-inf-stosstruppen-g43'] = {
  family: 'de-assault-troops', real: true,
  paint: { main: '#aa9c76', panel: '#4f6440', trim: '#8f855f', frame: '#754832', metal: '#38393b', rubber: '#6a7164', glow: '#ffffff', accent: '#cf9b76', ink: '#15120f', glass: '#77806a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-1.06, 1.57, .4], rot: [.15, .32, .03], right: [-.94, -.33, -.03], left: [.22, -.97, -.1] }, bones: COVER.bones, look: .26, more: COVER.more,
    gun: held(guns.g43, { bar: [-.52, .72, .45], back: [-.5, -.69, .53], fixed: true }, { bar: [.62, -.23, .75], back: [-.37, -.93, .02], fixed: true }),
    coat: { ...smockOverBlouse(), pelvis: k => smockSkirt(k, COVER.shape, { long: 1.55 }) }, legs: COVER.legs(trousers({ m: 'rubber', fat: .03, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) }), { m: 'rubber' }),
    head(k) { tiredFace(k, { who: 'c', beard: .8 }); coveredHelmet(k) },
    ...kit({ ammo: 'rifle', ammoSides: [-1], canvas: 'trim', bottle: false, tin: false, spade: 'folding', buckle: 'rubber', lift: .7, extra: {
      // the knife has its place between the pouch and the bottle, which hangs a little further back
      belt(k, S) { rest(k, S, BELT, around(S, BELT, .15), () => g43Pouch(k), { w: 21, h: 13, off: .5 }); rest(k, S, BELT, around(S, BELT, -.267), () => closeKnife(k), { w: 3, h: 18, off: .3 }); rest(k, S, BELT - .22, around(S, BELT, -.352), () => feldflasche(k, { felt: 'glass', cup: 'metal', web: 'metal' }), { w: 12, h: 24, off: 3.4 }) },
      chest(k, S) { for (const [y, v, a] of [[1.66, .76, .06], [1.0, .67, -.05]]) hang(k, S, y, v, () => grenadeOnStrap(k, { m: 'glass', cord: 'trim', turn: a }), { off: 0 }) },
    } }),
  }),
}
