// US engineers. Also the M3 submachine gun, the axe, the tool bag and the white castle, for whoever carries them.
import { fin, lerp, unit } from '../../forms.js'
import { limb } from '../../beasts.js'
import { CM, cloth, cm, hang, ribbon, sack, skirt, soldier, strap } from './people.js'
import { gasBrassard } from './us-airborne.js'
import { canteen, chargeBag, cutterPouch, fieldFace, fieldJacket41, firstAid, flat, handAxe, hbtJacket, hbtTrousers, helmetM1, padded, painted, pistolBelt, sewn, slingStrap, smgCase, softPocket, woolTrousers } from './us-dress.js'

export const models = {}
const PI = Math.PI

export { hbtJacket as workJacket, hbtTrousers as workTrousers }
/** The M3 submachine gun, the grease gun: a plain round tube with a lid over its port, a nut and a short thin barrel in front, a crank at the right, a stock bent from one wire, and a very long straight magazine far in front of the trigger. */
export const greaseGun = { len: 75, butt: [0, -4, -34], grip: { at: [0, -8.6, -6.2], bar: [0, .95, .3], thick: 1.8 }, grip2: { at: [0, -9.6, 15.4], bar: [0, 1, 0], thick: 2.2, back: [1, -.1, 0], pole: [.7, -.9, -.2] }, muzzle: 41, draw(k, { strap: st = 'trim', stock = 'out' } = {}) {
  const m = 'metal', turn = (prof, n = 14, slot = m) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = m, rot) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: .15 }), rot)
  turn([[0, -10.4], [2.6, -10.4], [2.9, -9.8], [2.9, 19.4], [2.5, 20], [2.5, 21], [3.1, 21.2], [3.1, 23.4], [1.9, 24], [1.9, 26.4], [1.1, 26.8]]); turn([[1.1, 26], [1.1, 41], [.6, 41], [.6, 40], [0, 40]], 9)
  fin(k, [[-9, -2.2], [19, -2.2], [19, -5.4], [11, -5.4], [7, -4.4], [-9, -4.6]], 3.4, { m, b: .4 }); fin(k, [[-8.6, -4], [-3.8, -4], [-6.4, -14.8], [-11.2, -14.6]], 3.2, { m, b: .7 }); fin(k, [[13, -4.8], [18, -4.8], [18, -8.4], [13, -8.4]], 3.6, { m, b: .3 }); fin(k, [[13.4, -8], [17.6, -8], [17.6, -30], [13.4, -30]], 2.8, { m, b: .3 })
  // the lid over the port, the sights, the crank
  box(-.8, 2.7, 9.6, 4, 1, 9.6); box(-2.75, 1.3, 9.6, .7, 2.2, 9.2); box(0, 3.6, -8, 1.3, 1.7, 1.6); box(0, 3.4, 18, .9, 1.7, 2.4); k.at(-3, -3, 7, () => k.lathe([[1.9, 0], [1.9, -.8], [0, -1]].reverse().map(([r, y]) => [r, y]), { axis: 'x', n: 9, m })); k.tube([[-3.6, -3, 7], [-3.8, -5.6, 5], [-5.4, -6.4, 4]], .55, { m, n: 5, step: 1 })
  k.tube([[0, -4.6, -3], [0, -8, -2], [0, -8.2, 3], [0, -5, 6]], .42, { m, n: 5, step: 1 }); k.tube([[0, -4.6, 0], [0, -6.8, .7]], .4, { m, n: 5, step: 1 })
  // the stock, one bent wire, drawn out or pushed in
  const q = stock === 'in' ? 21 : 0; k.tube([[2.2, -1.6, -6 + q], [2.2, -1.6, -29 + q], [2.1, -2.6, -33.4 + q], [2, -11, -34.2 + q], [1.2, -13, -34.2 + q], [-1.2, -13, -34.2 + q], [-2, -11, -34.2 + q], [-2.1, -2.6, -33.4 + q], [-2.2, -1.6, -29 + q], [-2.2, -1.6, -6 + q]].map(([x, y, z]) => [x * (q ? 1.42 : 1), y, z]), .6, { m, n: 5, step: 1 }); if (st) k.tube([[2.6, -1, -8], [3, -13, 0], [3, -14, 12], [2.6, -1.8, 22]], .75, { m: st, n: 4, step: 2 })
} }
/** The white castle with three towers, the sign of the engineers, painted flat and small on a helmet H at the angle a and the height t: give it to helmetM1 as dress. w: how wide, in centimetres. */
export const castle = (k, H, { m = 'glass', a = 0, t = .55, w = 5.4, id = 72 } = {}) => { const B = painted(k, H, a, t, id), s = w / 5.4, q = P => P.map(([x, y]) => [x * s, y * s]); B.area(q([[-2.7, -1.7], [2.7, -1.7], [2.7, .7], [-2.7, .7]]), m, .02); for (const [x, y, b] of [[-2.05, 1.7, .72], [0, 1.45, .62], [2.05, 1.7, .72]]) B.area(q([[x - b, .6], [x + b, .6], [x + b, y], [x - b, y]]), m, .02); B.area(q([[-.6, -1.7], [.6, -1.7], [.6, -.75], [0, -.2], [-.6, -.75]]), 'rubber', .1) }
/** A felling axe in centimetres, 88 long: its head at y = 0, the edge to +X, the bent handle down. */
export const axe = (k, { m = 'metal', wood = 'frame' } = {}) => {
  k.at(0, 0, -1.6, () => k.at(0, 0, 0, () => k.plate([[-4.2, -4], [3, -3.6], [9.6, -7], [11.4, 0], [9.6, 7], [3, 3.6], [-4.2, 4]].map(([x, y]) => [x, -y]), 3.2, { m, b: .8 }), [PI / 2, 0, 0])); k.tube([[0, 5.4, 0], [0, -12, 0], [-.6, -40, 0], [.8, -66, 0], [-1.6, -82, 0]], 1.65, { m: wood, n: 7, step: 2 })
}
/** A canvas tool bag with a hammer and a saw handle looking out of it. */
export const toolBag = (k, { m = 'trim', wood = 'frame', steel = 'metal' } = {}) => { k.at(-5, 0, 5, () => { k.lathe([[1.5, -8], [1.4, 7]], { n: 7, m: wood }); k.at(0, 8.6, 0, () => k.box(11, 3.4, 3.4, { m: steel, b: .5 })) }, [0, 0, .16]); k.at(7, 0, 5, () => k.at(0, 3, 0, () => k.box(6.4, 9, 2.2, { m: wood, b: .8 })), [0, 0, -.2]); sack(k, 28, 24, 11, { m, e: 6, top: .96, low: .96 }); k.at(0, 0, 5.5, () => k.box(27.4, 1.8, 11.2, { m, b: .5 })); for (const x of [-8, 8]) k.at(x, -11, 11.2, () => k.box(2.6, 21, .8, { m, b: 0 })); k.at(0, -13.6, 11.2, () => k.box(12, 11, 1.4, { m, b: .4 })) }

// A private of an engineer combat battalion in Normandy, July 1944, who blows a way through the hedges: the work suit of herringbone twill over the wool shirt, very large pockets on breast and hips; the white castle on both sides of the helmet, leather gloves, canvas leggings. On the belt the case with the long magazines, wire cutters and a hand axe in their covers, a bag of charges on its sling. The M3 at his hip, a plain tube with a wire stock pushed in, his left hand at the magazine.
models['us-inf-engineer-m3'] = {
  family: 'us-engineers', real: true,
  paint: { main: '#848463', panel: '#b9935f', trim: '#a8986b', frame: '#6b4a31', metal: '#474b4b', rubber: '#4d5238', glow: '#ffffff', accent: '#d6a07c', ink: '#15120f', glass: '#e9e4d2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.85, .36, .95], rot: [.05, .26, 0], right: [-.26, -.6, -.8], left: [.5, -1, -.2], palm: [-.99, -.05, .04] }, bones: { foot: [.72, .85, -.75], bow: .06, headZ: .32 }, look: -.2, glove: 'panel', gauntlet: 3.4,
    gun: { ...greaseGun, grip: { ...greaseGun.grip, bar: [-.05, .97, .2] }, grip2: { ...greaseGun.grip2, bar: [-.2, .97, -.06], back: [.25, 0, .97], pole: [.9, -.6, .1] } }, gunOptions: { stock: 'in', strap: null }, coat: hbtJacket({ shirt: 'rubber' }), legs: hbtTrousers(),
    head(k) { fieldFace(k, { who: 'b', stubble: .9 }); helmetM1(k, { strap: 'back', dress: (q, H) => { for (const a of [1.5, -1.5]) castle(q, H, { a }) } }) },
    belt(k, S) { pistolBelt(k, S); smgCase(k, S, { m: 'trim' }); firstAid(k, S, { at: -.14 }); cutterPouch(k, S); handAxe(k, S); chargeBag(k, S, { at: .28 }); canteen(k, S, { at: .43 }) },
    chest: (k, S) => slingStrap(k, S),
  }),
}

// ================================================================ the assault troops of the landing: the canvas vest, the bag of charges, the sleeve that shows gas
/** The surface through rows as those of a skirt, not drawn: to(y) finds a height on it. */
const surfaceOf = rows => { const S = limb(rows); return Object.assign(S, { y: u => S.at(u)[1], to: y => { let a = 0, b = S.n; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (S.at(c)[1] > y) a = c; else b = c } return (a + b) / 2 } }) }
/** A layer of cloth on a surface S, where f(y, v) is above 0, cut clean along that line: a vest over a jacket. y: from where to where, h: how far off the surface. Returns that surface, for what is sewn on it. */
export function overlay(k, S, f, { m = 'main', y: [y0, y1] = [0, 2.2], h = .05, ny = 14, nv = 40, id } = {}) {
  const T = Object.assign((u, v, d = 0) => S(u, v, d + h), S, { out: (u, v) => { const n = S.normal(u, v); return (S.out ? S.out(u, v) : S(u, v)).map((x, i) => x + n[i] * h) } }), at = (i, j) => { const y = lerp(y0, y1, i / ny), v = (j / nv * 2 - 1) * PI, u = S.to(y); return { p: T.out(u, v), n: S.normal(u, v), f: f(y, v) } }, mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
  const G = Array.from({ length: ny + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => at(i, j))); if (id !== undefined) k.piece = id - 1
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i < ny; i++) for (let j = 0; j < nv; j++) for (const t of [[G[i][j], G[i][j + 1], G[i + 1][j + 1]], [G[i][j], G[i + 1][j + 1], G[i + 1][j]]]) {
    const P = []; t.forEach((a, q) => { const b = t[(q + 1) % 3]; if (a.f > 0) P.push(a); if (a.f > 0 !== b.f > 0) { const e = a.f / (a.f - b.f); P.push({ p: mix(a.p, b.p, e), n: unit(mix(a.n, b.n, e)) }) } })
    for (let q = 2; q < P.length; q++) { const [a, b, c] = [P[0], P[q - 1], P[q]], u = b.p.map((x, i) => x - a.p[i]), w = c.p.map((x, i) => x - a.p[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (n[0] * a.n[0] + n[1] * a.n[1] + n[2] * a.n[2] > 0) k.tri(a.p, b.p, c.p, [a.n, b.n, c.n]); else k.tri(a.p, c.p, b.p, [a.n, c.n, b.n]) }
  } }); return T
}
/** A pocket of that vest: a loose bag with a half-round lid that is bound with tape and shut by a web tab with a buckle. [y, v]: the middle of its upper edge, side: 1 at his left, -1 at his right. w, h: its size, deep: how far it bulges, turn: how it slants (the inner end up), all in centimetres and radians. */
const vestPocket = (k, S, y, v, side, { w = 16, h = 19, deep = 4, turn = .3, m = 'rubber', edge = 'trim', metal = 'metal', lid = .62, id = 100 } = {}) => {
  const high = softPocket(k, S, y, v, { side, w, h, deep, turn: -turn, flap: 0, corner: 5, pleat: false, m, id }), T = padded(S, [high]), B = sewn(k, T, y, v * side, { id }), c = Math.cos(turn), s = Math.sin(turn), R = ([x, q]) => [(x * c + q * s) * side, -x * s + q * c], half = (W, H) => Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [-Math.cos(a) * W, -Math.sin(a) * H] })
  B.stroke([[-w / 2 + 1.1, -1], ...half(w / 2 - 1.1, h * lid), [w / 2 - 1.1, -1]].map(R), 1.3, edge, .4)
  const b = h * lid; B.stroke([[0, -b * .52], [0, -b - 3.6]].map(R), 2.4, edge, .6); B.stroke([[-1.7, -b - .4], [1.7, -b - .4]].map(R), 1.7, metal, .9); return high
}
/**
 * The assault vest of the landing in Normandy, worn over the jacket instead of belt and pack: canvas without sleeves, bound with tape, open above and shut on the breast by a web strap; two pockets with half-round lids on the breast, four larger ones around the hips, a line of eyelets with short cords at the waist, a pack sewn high on the back and a pocket below it.
 * vest(coat): a coat for soldier() with the vest over it. m: the canvas, edge: tape and web. long: how far down it goes.
 */
export const assaultVest = (coat, { m = 'rubber', edge = 'trim', metal = 'metal', cord = 'trim', long = 1.34 } = {}) => ({
  ...coat,
  torso(k) {
    const S = coat.torso(k), front = y => y < 1.2 ? .1 + .03 * y : .136 + .62 * ((y - 1.2) / .9) ** .8, hole = (y, v) => Math.hypot((y - 1.42) / .64, (Math.abs(v) - 1.57) / .56) - 1
    const T = overlay(k, S, (y, v) => Math.min((Math.abs(v) - front(y)) * 1.2, hole(y, v), (2.13 + .06 * (Math.abs(v) > 2.4 ? 1 : 0) - y) * 2), { m, y: [-.05, 2.2], ny: 12, nv: 40, id: 80 })
    // the tape along its edges
    for (const f of [1, -1]) { strap(k, T, [0, .6, 1.2, 1.45, 1.7, 1.95, 2.12].map(y => [y, front(y) * f]), 1.5, { m: edge, h: .25, d: .05, seg: 2 }); strap(k, T, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2 * PI; return [1.42 + Math.cos(a) * .64, (1.57 + Math.sin(a) * .56) * f] }), 1.4, { m: edge, h: .25, d: .05, seg: 1 }) }
    // the breast strap, the tabs with buckles on the shoulders
    strap(k, T, [[1.28, -.5], [1.26, 0], [1.28, .5]], 2.6, { m: edge, h: .3, d: .5, seg: 4 }); hang(k, T, 1.26, -.12, () => k.at(0, 0, 1.2, () => k.box(3.6, 3.4, .7, { m: metal, b: .2 }))); hang(k, T, 1.2, -.3, () => k.at(0, -4, .7, () => k.box(2.4, 6.4, .3, { m: edge, b: 0 })))
    for (const f of [1, -1]) { strap(k, T, [[2.0, 1.02 * f], [2.13, 1.2 * f], [2.12, 1.5 * f]], 3, { m: edge, h: .4, d: .2, seg: 3 }); hang(k, T, 2.05, 1.06 * f, () => k.at(0, 0, .8, () => k.box(3.8, 2.2, .7, { m: metal, b: .2 }))) }
    const pads = [1, -1].map(f => vestPocket(k, T, 1.04, .66, f, { w: 15.5, h: 17, deep: 3.4, turn: .42, m, edge, metal })), Q = padded(T, pads)
    // the band at the waist with its eyelets and the short cords
    for (const f of [1, -1]) { strap(k, T, [[.12, .14 * f], [.12, 1.6 * f], [.12, 3.0 * f]], 4.6, { m, h: .3, d: .15, seg: 5 }); for (const v of [.24, .4, .95]) { const B = sewn(k, T, .12, v * f); B.area(Array.from({ length: 8 }, (_, i) => [Math.cos(i / 4 * PI) * .95, Math.sin(i / 4 * PI) * .95]), metal, .75); B.area(Array.from({ length: 8 }, (_, i) => [Math.cos(i / 4 * PI) * .5, Math.sin(i / 4 * PI) * .5]), 'ink', .85) } }
    // the pack on the back: a loose bag with a lid, two tabs with buckles, a flap with two eyelets, the letters
    const pack = softPocket(k, T, 1.86, PI, { w: 30, h: 31, deep: 7.5, flap: 0, corner: 5, pleat: false, m, id: 110 }), B = sewn(k, padded(T, [pack]), 1.86, PI, { id: 110 }); B.stroke([[-13.8, -.4], [-14.2, -14], [-12.4, -15.8], [12.4, -15.8], [14.2, -14], [13.8, -.4]], 1.2, edge, 1.0)
    for (const x of [-9, 9]) { B.stroke([[x, -13], [x, -21]], 2.6, edge, .9); B.stroke([[x - 1.9, -17.6], [x + 1.9, -17.6]], 2.2, metal, 1.3) } B.area([[-5, -2.6], [5, -2.6], [5, -7.6], [-5, -7.6]], edge, .7); B.area([[-4.6, -3], [4.6, -3], [4.6, -7.2], [-4.6, -7.2]], m, 1.2); for (const x of [-2.8, 2.8]) B.area(Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 4 * PI) * .9, -5.1 + Math.sin(i / 4 * PI) * .9]), 'ink', 1.6); B.text('US', 0, -11.4, 3.4, 'ink', .9, { w: .62, gap: .7, thick: .16 })
    return Q
  },
  pelvis(k) {
    coat.pelvis(k); const S = surfaceOf(skirt(long, .1, .1)), a = v => Math.abs(v), T = overlay(k, S, (y, v) => Math.min((a(v) - .1 - .5 * Math.max(0, -y - long + .34) ** 1.4 * 2) * 1.2, (y + long - .02) * 3), { m, y: [-long, 0], h: 0, ny: 6, nv: 40, id: 80 })
    const edgeOf = f => [[-.08, .11], [-long + .34, .11], [-long + .14, .2], [-long + .04, .42], [-long + .03, 1.0], [-long + .03, 2], [-long + .03, PI]].map(([y, v]) => [y, v * f]); for (const f of [1, -1]) strap(k, T, edgeOf(f), 1.5, { m: edge, h: .3, d: .25, seg: 3 })
    const P = [1, -1].flatMap(f => [vestPocket(k, T, -.2, .72, f, { w: 17, h: 19, deep: 5, turn: .2, m, edge, metal, id: 103 }), vestPocket(k, T, -.2, 1.72, f, { w: 16, h: 19, deep: 5, turn: .1, m, edge, metal, id: 106 })]); P.push(softPocket(k, T, -.24, PI, { w: 25, h: 16, deep: 3, flap: .4, corner: 2, pleat: false, m, edge }))
    // two ends of cord tied in front, a web strap below them
    strap(k, T, [[-.62, -.3], [-.62, 0], [-.62, .3]], 2.2, { m: edge, h: .3, d: .4, seg: 3 }); for (const [v, l] of [[.2, 15], [-.2, 12]]) hang(k, T, -.04, v, () => k.tube([[0, 2.4, .8], [.3, -.4, 1.6], [.6, -l * .5, 1.4], [.2, -l, 1.4]], .42, { m: cord, n: 5, step: 2 })); return padded(T, P)
  },
})
/** A satchel charge in the hand, which holds its web sling short: a soft canvas bag full of blocks of TNT, its lid tied with two tapes, a fuse with its pull lighter that comes out under the lid. In centimetres from the middle of the hand, the bag hangs below; its wide side with the lid looks to +X. */
export const satchelCharge = (k, { m = 'rubber', web = 'trim', fuse = 'ink', steel = 'metal', w = 29, h = 32, d = 10.4, drop = 13 } = {}) => k.at(0, 0, 0, () => {
  for (const e of [1, -1]) ribbon(k, [[[0, -.4, 0], [0, 1, .01]], [[e * 3.2, -1.6, 0], [e * .5, 1, 0]], [[e * (w / 2 - 3.4), -drop + .4, 0], [e, .5, 0]], [[e * (w / 2 - .2), -drop - 4, 0], [e, .1, 0]], [[e * (w / 2 + .3), -drop - h * .5, 0], [e, 0, 0]], [[e * (w / 2 - .2), -drop - h * .86, 0], [e, -.1, 0]]], 4, .35, { m: web, under: true })
  k.at(0, -drop, 0, () => k.at(0, 0, 0, () => {
    const c = CM, S = cloth(k, [[0, .72, .3], [.05, .87, .72], [.2, .95, .9], [.55, 1, 1.06], [.86, .97, 1.02], [.96, .86, .8], [1, .62, .36]].map(([y, a, b]) => [y * h * c, 0, a * w / 2 * c, b * d / 2 * c, b * d / 2 * c, 3]), { m, n: 20, seg: 1.6, folds: [[-.75 * h * c, .7, .8, .3, .05, .1], [-.7 * h * c, -.8, .8, -.25, .05, .1], [-.55 * h * c, 1.6, .7, .1, .05, .12]] })
    flat(k, S, [[-.04 * h * c, -1.05], [-.04 * h * c, 1.05], [-.36 * h * c, 1.12], [-.41 * h * c, .95], [-.41 * h * c, -.95], [-.36 * h * c, -1.12]], { m, h: .045, size: .3 })
    const B = sewn(k, S, -.41 * h * c, 0); for (const x of [-7.6, 7.6]) { B.stroke([[x, 6], [x, .4]], 1.8, web, 1); B.area([[x - 1.4, 1], [x + 1.4, 1], [x + 1.4, -1.2], [x - 1.4, -1.2]], web, 1.5); B.stroke([[x - .6, -1], [x - 2.2, -7.6]], 1.6, web, .7); B.stroke([[x + .6, -1], [x + 1.6, -6.4]], 1.6, web, .9) }
  }, [0, 0, 0], 1 / CM))
  k.at(0, -drop, 0, () => { k.tube([[w * .2, -h * .36, d * .56], [w * .06, -h * .5, d * .68], [w * .02, -h * .66, d * .66]], .38, { m: fuse, n: 5, step: 2 }); k.at(w * .02, -h * .7, d * .66, () => k.lathe([[0, -3.4], [.6, -3.3], [.75, 0], [.6, 3], [0, 3.1]], { n: 7, m: steel })) })
}, [0, PI / 2, 0])

// A private of the 1st Engineer Combat Battalion with an assault section of the 1st Infantry Division on Omaha Beach, 6 June 1944, who runs bent low to the wall of a bunker: the canvas assault vest with its many pockets over the light field jacket, wool trousers, canvas leggings, the helmet under a net, the pale sleeve that shows gas on his left arm. A satchel charge hangs from his left hand by its sling, the M3 with its stock pushed in is held up in the right one.
models['us-inf-assault-engineer'] = {
  family: 'us-engineers', real: true,
  paint: { main: '#978c67', panel: '#6b5a3f', trim: '#a89a6d', frame: '#6b4a31', metal: '#45484a', rubber: '#595a39', glow: '#ffffff', accent: '#d6a07c', ink: '#15120f', glass: '#e9e4d2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { free: true, place: [-1.55, .45, 1.15], rot: [-.45, .02, 0], right: [-.4, -.9, -.5], palm: [-1, .05, 0] }, bones: { foot: [.74, 1.4, -1.2], waist: 5.6, hip: [.56, 4.68], bow: .26 }, look: .1,
    gun: greaseGun, gunOptions: { stock: 'in', strap: null }, coat: assaultVest(fieldJacket41({ patchOn: gasBrassard })), legs: woolTrousers(),
    left: { at: [2.0, -.5, 1.0], rot: [.05, -1.1, 0], grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, 0, 0], pole: [.4, -.3, -1] }, draw: k => cm(k, () => satchelCharge(k)) },
    head(k) { fieldFace(k, { who: 'c', stubble: .7 }); helmetM1(k, { net: 'trim', strap: 'chin', mesh: 13 }) },
  }),
}
