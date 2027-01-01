// The clothes, the leather and the canvas of the Red Army, 1941 to 1945, drawn after museum pieces and period photographs. Riflemen, crews, scouts, partisans and the men of other games are dressed from here.
// Colours, in the order all men of people.js have: main the tunic and the trousers, panel the canvas of the bags, trim puttees or the wool of the coat, frame brown leather, wood and hair, metal steel and black leather,
// rubber the helmet, accent skin, ink, glow the raspberry red of the infantry (tabs, the edge of a shoulder board, a star), glass the white band in the collar.
//
//   coat: tunic35(), legs: sharovary({ wear: 'puttees' }), head(k) { face(k); pilotka(k) }, belt(k, S) { belt(k, S); riflePouches(k, S); flask(k, S); spade(k, S) }, chest(k, S) { coatRoll(k, S) }
//
// Places on a man: [y, v], y the height (0 the waist, 2.3 the shoulder), v the angle (0 in front, above 0 to his left, PI the back). at: how far around the belt a thing hangs, 0 the buckle, .25 his left side, .5 behind, below 0 to his right.
import { Euler, Matrix4, Vector3 } from 'three'
import { around, BELT, button, chinStrap, cloth, CM, cm, coats, flex, gear, lay, patch, pen, ribbon, round, sack, scope, shell, shoulderBoard, skirt, sleeve, strap, surf, trousers, trunk, wraps } from './people.js'
import { fin, lerp, sub, cross, unit } from '../../forms.js'
import { cover, form, hide } from '../../beasts.js'
import { SLOTS } from '../../shape.js'
import { fallCollar, pale, rest } from './de-dress.js'
import { elbow, flat, seam, sewn } from './us-dress.js'

const basis = new Matrix4(), spin = new Euler(), PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
// ---------------------------------------------------------------- small shapes in centimetres: X to the right as you look at it, Y up, Z out of the cloth
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const plate = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A box whose back lies on z; x and y are the middle of its upper edge. */
const block = (k, x, y, z, w, h, d, m, b = .2, rot) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }), rot)
const stud = (k, x, y, z, m = 'metal', r = .7) => k.at(x, y, z, () => k.lathe([[r, 0], [r * .8, .45], [0, .55]], { axis: 'z', n: 7, m }))
/** A frame with one prong. */
const buckle = (k, x, y, z, w, h, m = 'metal') => { for (const s of [1, -1]) { block(k, x, y + s * h / 2 + .25, z, w, .5, .5, m, 0); block(k, x + s * (w / 2 - .25), y + h / 2, z, .5, h, .5, m, 0) } block(k, x, y + .2, z + .3, w * .8, .4, .35, m, 0) }
/** The plain red star of five points, r centimetres from its middle to a point, h thick, around 0 and facing Z. Its shade is held down, or the red would come out pink. */
export const star = (k, r = 1.7, m = 'glow', h = .35) => free(k, m, () => { const P = Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, q = i % 2 ? r * .42 : r; return [-Math.sin(a) * q, Math.cos(a) * q] }), n = [0, .35, .94]; P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % 10]; k.tri([0, 0, h], [x, y, h], [u, v, h], n, [0, 0, 1]); k.quad([x, y, 0], [u, v, 0], [u, v, h], [x, y, h], n) }) })

/** The gun g with all that it has in trim, its sling, in another slot: for a man whose trim is red. */
export const slungIn = (g, slot) => ({ ...g, draw(k, o) {
  const own = Object.hasOwn(k, 'tri'), was = k.tri, a = SLOTS.indexOf('trim'), b = SLOTS.indexOf(slot)
  k.tri = function (...c) { const s = this.s; if (s === a) this.s = b; try { return was.apply(this, c) } finally { this.s = s } }; try { g.draw(k, o) } finally { if (own) k.tri = was; else delete k.tri }
} })

// ================================================================ on the head
/** Runs fn on a helmet H at the angle a and at t (0 the crown, 1 the rim), X to the right, Z out of it. */
export const onHelmet = (k, H, a, t, fn) => { const n = H.normal(a, t), p = H(a, t), Y = Math.asin(clamp(n[1], -1, 1)), W = Math.atan2(n[0], n[2]); k.at(...p, () => k.at(0, 0, 0, fn, [-Y, 0, 0]), [0, W, 0]) }
const rivet = (k, H, a, t, m) => onHelmet(k, H, a, t, () => k.lathe([[.62, 0], [.5, .35], [0, .48]], { axis: 'z', n: 7, m }))
const helm = fn => (k, o = {}) => { let H; cm(k, () => { H = fn(k, o); o.dress?.(k, H) }); return H }
const helmetStrap = (k, { strap: st = true, web, buckle: b = 'metal' }) => { if (st) chinStrap(k, { m: web, y: 13.6, buckle: b, at: .4 }) }
/** The helmet of 1936: a high dome with a small ridge on its crown over the air holes, a visor in front and wide flares over the ears that run out level. strap: the canvas chin strap, web: its slot. star: the slot of a plain star in front. dress(k, H): what else is on it. */
export const ssh36 = helm((k, { m = 'rubber', web = 'trim', star: st = null, id = 72, ...o } = {}) => {
  const H = shell(k, { top: 30.4, e: 2.2, z: -.7, tilt: .03, bend: 1.25, m, id, bead: .5, size: a => [round(20.8, 20.4, 19.9, 19.4, 19.2)(a), round(11.4, 11, 10.4, 11.1, 11.8)(a)], rim: a => [round(17.2, 16.7, 15.2, 13.8, 13.3, 13.3, 13.6)(a), round(5.2, 4.7, 5.2, 5.9, 4.8, 3.5, 3.1)(a)] })
  // the ridge that covers the air holes
  k.at(0, 30.1, -1, () => { const R = [[-6, -.6, .3], [-4.2, .9, 1.2], [0, 1.5, 1.5], [3.8, .9, 1.2], [5.6, -.6, .3]]; surf(k, (p, q) => { const t = p * 4, i = Math.min(3, Math.floor(t)), f = t - i, [z, h, w] = [0, 1, 2].map(j => lerp(R[i][j], R[i + 1][j], f)), a = (q - .5) * PI; return [Math.sin(a) * w, Math.cos(a) * h - .3 - z * z * .03, z] }, { m, ps: 8, qs: 8, id: id + 3 }) })
  for (const a of [1.45]) k.mirror(() => rivet(k, H, a, .7, m)); rivet(k, H, PI, .7, m); if (st) onHelmet(k, H, 0, .46, () => star(k, 2.4, st, .2)); helmetStrap(k, { web, ...o }); return H
})
/** The helmet of 1939, a plain round dome with a short visor; three rivets high up, two at the sides and one behind. star: the slot of a plain star in front. */
export const ssh39 = helm((k, o = {}) => dome(k, { ...o, rivets: [[1.25, .43], [-1.25, .43], [PI, .43]] }))
/** The helmet of 1940: the same dome, six rivets low around it. */
export const ssh40 = helm((k, o = {}) => dome(k, { ...o, rivets: [.62, 1.57, 2.52].flatMap(a => [[a, .72], [-a, .72]]) }))
function dome(k, { m = 'rubber', web = 'trim', star: st = null, id = 72, rivets, tilt = .04, ...o }) {
  const H = shell(k, { top: 30.4, e: 2.1, z: -.6, tilt, m, id, size: a => [round(19.6, 19, 18.4, 18, 17.8)(a), round(11.9, 11.6, 10.9, 11.5, 12.1)(a)], rim: a => [round(17.5, 16.4, 13.6, 12.6, 13.6)(a), round(2.9, 1.6, 1.0, 1.1, 1.7)(a)] })
  for (const [a, t] of rivets) rivet(k, H, a, t, m); if (st) onHelmet(k, H, 0, .5, () => star(k, 2.4, st, .2)); helmetStrap(k, { web, ...o }); return H
}
/** How far a line from o along d goes until it leaves the head that face() drew before, in the centimetres of the head. */
const skull = k => {
  const { H, m } = k.skin ?? {}; if (!H) return () => 0; const M = k.m.clone().invert().multiply(m), v = new Vector3(), W = H.V.map(p => v.set(...p).applyMatrix4(M).toArray()), F = H.F.filter(f => W[f[0]][1] > 14)
  return (o, d) => { let far = 0; for (const [a, b, c] of F) { const p = W[a], u = sub(W[b], p), w = sub(W[c], p), q = cross(d, w), g = dot(u, q); if (Math.abs(g) < 1e-9) continue; const s = sub(o, p), a1 = dot(s, q) / g, r = cross(s, u), b1 = dot(d, r) / g; if (a1 > -1e-6 && b1 > -1e-6 && a1 + b1 < 1 + 1e-6) far = Math.max(far, dot(w, r) / g) } return far }
}
/**
 * The side cap, pilotka: a low soft boat of cloth. Its lower edge is pulled down in front and at the back and rises in a bow over the ears; its two sides lean together to a ridge that is curved from front to back, with a fold between them; the flap that is turned up around it is nearly as high as the cap and drops to a V in front, where the small star sits.
 * star: its slot, or null for a cap without one. side: how far it is pulled over to his right brow. hair: the slot of the hair that shows below it on the high side. Draw it after face(): it lies on that head.
 */
export function pilotka(k, { m = 'main', star: st = 'glow', side = .17, id = 72, hair = 'frame' } = {}) {
  const head = k.skin
  cm(k, () => {
    const C = Math.cos(side), D = Math.sin(side), far = skull(k), Z0 = -1.6, soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
    // the lower edge and the ridge at the angle a, before the cap is pulled aslant
    const low = a => { const s = Math.sin(a), c = Math.cos(a); return [s * 8.5, lerp(20.0, c > 0 ? 17.3 : 16.6, c * c), Z0 + c * 10.3] }, ridge = a => { const s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** .85 * 3.5, lerp(27.1, c > 0 ? 22.5 : 22.3, c * c) + .25 * Math.sin(a * 2 + .8), Z0 + c * (c > 0 ? 9.3 : 9.2)] }
    const turned = ([x, y, z]) => [x * C - (y - 21) * D + .35, 21 + x * D + (y - 21) * C, z]
    // a place on the side of the cap, p from the edge to the ridge, d off it; it never goes into the skull
    const P = (p, q, d = 0) => { const a = q * 2 * PI, L = low(a), R = ridge(a), b = Math.sin(clamp(p, 0, 1) * PI) * (.55 + .12 * Math.sin(a * 5 + 1)), s = Math.sin(a), c = Math.cos(a), Q = turned([lerp(L[0], R[0], p) + s * b, lerp(L[1], R[1], p), lerp(L[2], R[2], p) + c * b * .6]), X = Q[0], Y = Q[2] - Z0, r = Math.hypot(X, Y) || 1e-6, l = Math.max(r, Q[1] < 24.9 ? far([0, Q[1], Z0], [X / r, 0, Y / r]) + .38 : 0) + d; return [X / r * l, Q[1], Z0 + Y / r * l] }
    const top = q => { const a = Math.abs(((q + .5) % 1) - .5) * 2 * PI; return .68 + .15 * soft(0, .75, a) - .07 * soft(2.5, PI, a) }, flap = (p, q) => P(p * top(q), q, .36 + .16 * Math.sin(p * PI))
    surf(k, (p, q) => P(lerp(.5, 1, p), q), { m, ps: 5, qs: 30, id, turn: true }); surf(k, flap, { m, ps: 5, qs: 30, id: id + 1, turn: true }); surf(k, (p, q) => { const a = flap(1, q), b = P(top(q), q, 0); return a.map((x, i) => lerp(x, b[i], p)) }, { m, ps: 1, qs: 30, id: id + 1, turn: true })
    // the fold between the two sides, and the dark under the edge
    surf(k, (p, q) => { const a = q * PI, A = P(1, q / 2), B = P(1, 1 - q / 2), u = Math.abs(p * 2 - 1), dip = 1.55 * Math.sin(a) ** .6 * (1 - u ** 1.4); return A.map((x, i) => lerp(x, B[i], p) - (i === 1 ? dip : 0)) }, { m, ps: 6, qs: 14, id, turn: true })
    surf(k, (p, q) => { const a = flap(0, q); return [a[0] * (1 - .12 * p), a[1] + .5 * p, Z0 + (a[2] - Z0) * (1 - .12 * p)] }, { m: 'ink', ps: 1, qs: 30 })
    // face() draws no hair where a hat will be: here is what the high side leaves free
    if (head?.H && hair) { const M = k.m.clone().invert().multiply(head.m), v = new Vector3(), at = (i, d) => v.set(...head.H.V[i].map((x, j) => x + head.H.N[i][j] * d)).applyMatrix4(M).toArray(); free(k, hair, () => { for (const t of head.H.F) { const y = t.map(i => head.H.V[i][1]), z = t.map(i => head.H.V[i][2]); if (Math.max(...y) >= 21.5 && Math.min(...y) < 23.6 && Math.max(...z) < 7.4) k.tri(...t.map(i => at(i, .1)), t.map(i => head.H.N[i])) } }, 70) }
    if (st) { const p = flap(.53, 0), n = unit(cross(sub(flap(.53, .02), flap(.53, .98)), sub(flap(.75, 0), flap(.3, 0)))); k.at(p[0] + n[0] * .1, p[1] + n[1] * .1, p[2] + n[2] * .1, () => k.at(0, 0, 0, () => star(k, 1.6, st, .4), [-Math.asin(n[1]), 0, side]), [0, Math.atan2(n[0], n[2]), 0]) }
  })
}

// ================================================================ tunics and coats
const FOLDS = [[1.42, 1.3, .8, .55, .04, .11, .7], [1.42, -1.3, .8, -.55, .04, .11, .7], [.66, 1.35, .9, -.35, .045, .11, .7], [.6, -1.35, .9, .35, .045, .11, .7], [.24, .62, .7, .12, .045, .1, .6], [.26, -.66, .7, -.12, .045, .1, .6], [.3, 2.3, .9, -.2, .045, .11, .6], [.32, -2.3, .9, .2, .045, .11, .6]]
const HEM = l => [[-.16, .9, .8, .1, .04, .09, .5], [-.18, -2.3, .9, -.1, .045, .09, .5], [-l * .42, .7, .7, .35, .045, .11, .6], [-l * .44, -.8, .7, -.35, .045, .11, .6], [-l * .46, 2.4, .8, .3, .045, .11, .6], [-l * .5, -2.5, .8, -.3, .045, .11, .6], [-l * .76, 1.5, .7, .3, .035, .11, 0], [-l * .76, -1.5, .7, -.3, .035, .11, 0]]
/** The skirt of a tunic: squarer to its hem, so that a thigh that goes forward stays under it. */
const hem = (long, wide, fat) => skirt(long, wide, fat).map(([y, z, w, f, b, e]) => { const t = clamp((y + .1) / long, 0, 1); return [y, z, w + .03 * t, f + .03 * t, b, e + .9 * t] })
/** The folds of a skirt, and where a thigh that comes forward (step: [left, right], how far; below 0: one that goes back) lifts it, so that it lies over the leg. */
const skirted = (long, step = [0, 0]) => [...HEM(long), ...[1, -1].flatMap((s, i) => step[i] ? [[-long - .05, s * (step[i] > 0 ? .72 : 2.3), 1.35, 0, Math.abs(step[i]), .85, 0]] : [])]
/** The trunk in a tunic that hangs a little over the belt. */
const loose = fat => trunk(fat).map(r => { const y = -r[0], d = y > .2 && y < .7 ? .03 : y < .05 && y > -.05 ? -.02 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] })
/** The breast pocket: a bag of cloth with a flap that comes to a blunt point, one small button on it. */
export function breastPocket(k, S, [y1, y0], [v0, v1], { m = 'main', stud: st = 'metal', deep = .026, flap: f = .32, point = .075 } = {}) {
  const a = S.to(y1), b = S.to(y0), c = lerp(a, b, f), mid = (v0 + v1) / 2
  cover(k, S, { u: [a, q => b - .03 * (bell(q / .1) + bell((1 - q) / .1)) * (b - a)], v: [v0, v1], h: deep, m, b: .02, na: 2, nb: 3, sink: .03, worn: false })
  cover(k, S, { u: [a - .03, q => c + (b - a) * point * (1 - Math.abs(q * 2 - 1) * 1.1)], v: [v0 - .015, v1 + .015], h: deep + .026, m, b: .018, na: 2, nb: 6, sink: .02, worn: false }); if (st) button(k, S, lerp(y1, y0, f + point * .1) + .04, mid, { m: st, r: .7, d: deep + .02 })
}
/** The sleeves of a tunic: gathered into a cuff of one hand's breadth, closed with two buttons, and a second layer sewn on the elbows (elbows: false for none). */
const sleeves = ({ m, stud: st, fat = .01, elbows = true, pipe = null }) => {
  const A = sleeve({ m, fat: .01, gather: .022, cuff() {} }), line = (k, S, P) => pen(k, S, P, .013, { even: true, d: .028 })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (elbows) line(k, S, [[-a + .1, -.95], [-a + .42, -.8], [-a + .62, 0], [-a + .42, .8], [-a + .1, .95]]); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .39; elbow(k, S, s, m); if (elbows) line(k, S, [[-.02, -.95], [-.32, -.8], [-.5, 0], [-.32, .8], [-.02, .95]]); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], pipe ? .05 : .016, { even: true, seg: 6, m: pipe ?? 'ink', d: pipe ? .034 : .022 }); for (const h of [.09, .26]) button(k, S, y - h, -1.9, { m: st, r: .7 }); return S },
  }
}
const along = (V, t) => { const s = clamp(t, 0, 1) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/**
 * A collar that is folded over and shut at the throat, as fallCollar() of de-dress.js draws it, with a round lower edge behind and a dark gap between it and the neck. fold, edge, m, h, wide, puff, more: as there. pipe: the slot of the piping along its edge. band: the slot of the white band that is sewn in: it lies on the inner edge of the fold and shows half a centimetre of itself.
 */
function shutCollar(k, S, { fold, edge, m = 'main', h = .035, wide = .43, id = 91, puff = .05, band = null, pipe = null, more } = {}) {
  const Q = [0, .04, .1, .18, .28, .39, .5, .6, .69, .77, .85, .92, 1], root = (a, y, w) => [Math.sin(a) * w, y, .018 + Math.cos(a) * (w - .03)]
  const at = (p, q, d = 0) => { const [a, y] = along(fold, q), [ye, ve] = along(edge, q), A = root(a, y, wide), u = S.to(ye), B = S(u, ve, .045), n = S.normal(u, ve), o = unit([Math.sin(a), .75, Math.cos(a)]), g = unit(o.map((x, i) => x * (1 - p) + n[i] * p)), r = Math.sin(p * PI) * puff + (p < .12 ? -.03 * (1 - p / .12) : 0); return A.map((x, i) => lerp(x, B[i], p) + g[i] * (r + d)) }
  // the skin of the neck runs down behind this; lift: how far over the fold, r: how far from the middle of the neck
  const inner = (q, lift, r) => { const [a, y] = along(fold, q); return root(a, y + lift, r) }
  k.mirror(() => {
    surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: Q, id }); surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: Q, id }); surf(k, (p, q) => at(q, 0, h * (1 - p)), { m, ps: 1, qs: 4, id, turn: true })
    if (pipe) { surf(k, (p, q) => at(1 + .004 * p, q, lerp(-.008, h + .012, p)), { m: pipe, ps: 1, qs: Q, id: id + 3, turn: true }); surf(k, (p, q) => at(lerp(1.004, .95, p), q, h + .012), { m: pipe, ps: 1, qs: Q, id: id + 3, turn: true }) }
    if (band) { surf(k, (p, q) => inner(q, lerp(.008, .038, p), wide + lerp(.004, -.006, p)), { m: band, ps: 1, qs: Q, id, turn: true }); surf(k, (p, q) => inner(q, lerp(.038, -.05, p), lerp(wide - .006, .35, p)), { m: band, ps: 1, qs: Q, id, turn: true }) }
    surf(k, (p, q) => inner(q, lerp(.012, -.1, p), lerp(wide, .3, p)), { m, ps: 2, qs: Q, id, turn: true, dim: .9 }); more?.(at)
  })
}
/** Draws the trunk of a coat whose collar is shut: what would stand up over the fold of the collar goes in behind the neck, so that no cloth shows between the collar and the skin. */
const throated = (k, fold, fn) => {
  const F = Array.from({ length: 33 }, (_, i) => along(fold, i / 32)), top = a => { const i = Math.max(1, F.findIndex(q => q[0] >= a)), [p, q] = [F[i - 1], F[i]], t = clamp((a - p[0]) / (q[0] - p[0] || 1), 0, 1); return lerp(p[1], q[1], t) - .05 }; let S
  flex(k, Object.assign(q => { const a = Math.min(PI, Math.abs(Math.atan2(q[0], q[2] - .018))), y = top(a), r = Math.hypot(q[0], q[2]); return q[1] <= y ? q : [q[0] * Math.min(1, .25 / r), y, q[2] * Math.min(1, .25 / r)] }, { turn: (q, n) => n }), () => { S = fn() }); return S
}
/** A leaf of a collar as fallCollar() gives it: the place that lies x along it (to the back) and y above the middle of its front edge, in centimetres, d off it. from: [p, q], where 0 is. */
export function onLeaf(at, from = [.5, .03]) {
  const A = at(...from), dir = unit(sub(at(from[0] + .02, from[1] + .3), A)), up = unit(sub(at(from[0] - .2, from[1] + .12), at(from[0] + .2, from[1] + .12))), out = unit(cross(dir, up)), side = cross(out, dir)
  return (x, y, d = 0) => {
    let p = from[0], q = from[1] + x * CM * .8; const e = 1e-3, R = (p, q) => { const o = sub(at(p, q), A); return [dot(o, dir) - x * CM, dot(o, side) - y * CM] }
    for (let i = 0; i < 7; i++) { const [a, b] = R(p, q), [c, f] = R(p + e, q), [g, h] = R(p, q + e), pa = (c - a) / e, pb = (f - b) / e, qa = (g - a) / e, qb = (h - b) / e, D = pa * qb - pb * qa || 1e-9; p = clamp(p - (a * qb - b * qa) / D, 0, 1); q = clamp(q - (pa * b - pb * a) / D, 0, 1) }
    return at(p, q, d)
  }
}
/** The tab on the collar of a tunic to the end of 1942: a slanting field of 8 by 3.2 cm with a dark edge. m: its slot, edge: that of the edge or null. shape: 'coat' is the diamond of the greatcoat. Called for each leaf with at, as fallCollar() gives it. */
export function leafTab(k, at, { m = 'glow', edge = 'ink', shape = 'tunic', id = 91, dim = 0, from = [.5, .04], l = 8, w = 3.2, more } = {}) {
  const L = onLeaf(at, from), coat = shape === 'coat', field = (g, d, slot) => surf(k, (p, q) => { const y = lerp(w / 2 + g, -w / 2 - g, p), t = lerp(-g, l + g, q); return coat ? L(l / 2 + (q * 2 - 1) * (l / 2 + g * 1.4) * (1 - Math.abs(p * 2 - 1) * .98), y, d) : L(t + y * .22, y, d) }, { m: slot, ps: coat ? 4 : 2, qs: 5, id, dim })
  if (edge) field(.32, .012, edge); field(0, edge ? .02 : .014, m); more?.(L)
}
/**
 * The tab of the greatcoat: a kite of cloth, 11 by 9 centimetres, that stands on its tip in the corner of the collar. Its two long sides are sewn down along the edges of the collar, the two upper ones are bowed in a little. at: the leaf of the collar. m: its slot, edge: that of the line along the upper sides (black on a coloured tab) or null.
 */
export const coatTab = (k, at, { m = 'panel', edge = 'ink', id = 91, side = .68, wide = .25, line = .07 } = {}) => {
  const on = (g, d, slot) => surf(k, (p, q) => { const u = p * (1 + g), v = q * (1 + g), a = u * (1 - .1 * Math.sin(Math.min(1, v) * PI) * Math.min(1, u)) - .03 * u * v, b = v * (1 - .1 * Math.sin(Math.min(1, u) * PI) * Math.min(1, v)) - .03 * u * v; return at(clamp(.965 - side * a, .02, .985), .012 + wide * b, d) }, { m: slot, ps: 5, qs: 5, id, turn: true }); if (edge) on(line, .01, edge); on(0, edge ? .018 : .014, m)
}
/**
 * The tunic of 1935 for the ranks, worn to 1943: pulled over the head, a collar that is folded over and hooked at the throat, tabs on it, its buttons hidden under the strip on the breast, two pockets with flaps, no boards on the shoulders, cuffs with two buttons.
 * tabs: 'colour' (raspberry with a black edge: infantry before August 1941), 'field' (khaki, from August 1941 on), 'torn' (cut off: a darker field is left) or null. arm: the slot of a coloured tab (another branch), rank: a list of slots for small signs on it. liner: the white band in the collar. pockets, elbows: false for none. open: the collar unhooked. step: [left, right], how far a thigh that comes forward lifts the skirt. pipe: the slot of the piping on the edge of the collar and above the cuffs (commanders, to August 1941). over(k, S): what else is on the breast.
 */
export const tunic35 = ({ m = 'main', tabs = 'colour', arm = 'glow', edge = 'ink', field = 'panel', stud: st = 'metal', liner = 'glass', pockets = true, elbows = true, open = false, long = 1.46, fat = .04, step, tab = {}, pipe = null, over } = {}) => ({
  ...sleeves({ m, stud: st, elbows, pipe }),
  torso(k) {
    const h = .032, shutFold = [[.03, 2.19], [.36, 2.23], [.72, 2.3], [1.12, 2.385], [1.6, 2.45], [2.35, 2.49], [PI, 2.49]], body = () => cloth(k, loose(fat), { m, n: 26, seg: 2, id: 65, folds: FOLDS, open: true }), S = open ? body() : throated(k, shutFold, body)
    if (open) { patch(k, S, [[2.37, -.62], [2.37, .62], [2.2, .34], [1.86, .02], [2.2, -.3]], 'accent', { d: .02, id: 70 }) }
    const lines = open ? { fold: [[.34, 2.16], [.62, 2.25], [1.0, 2.35], [1.45, 2.43], [1.9, 2.47], [2.5, 2.49], [PI, 2.49]], edge: [[1.86, .42], [1.95, .54], [2.06, .72], [2.15, 1.0], [2.22, 1.5], [2.21, 2.3], [2.15, PI]], wide: .445 } : { fold: shutFold, edge: [[1.84, .25], [1.95, .37], [2.06, .53], [2.15, .82], [2.19, 1.36], [2.165, 2.1], [2.12, PI]], wide: .425 }
    ;(open ? fallCollar : shutCollar)(k, S, { ...lines, puff: .018, m, h, band: liner, pipe, more(at) { const on = (p, q, d = 0) => at(p, q, h + d); if (tabs) leafTab(k, on, tabs === 'colour' ? { m: arm, edge, ...tab } : tabs === 'field' ? { m: field, edge: null, ...tab } : { m, edge: null, dim: .55, ...tab }) } })
    // the strip with its hidden buttons
    flat(k, S, [[open ? 1.86 : 2.12, -.095], [open ? 1.86 : 2.12, .1], [1.08, .095], [1.08, -.09]], { m, h: .022 }); seam(k, S, [[1.17, -.09], [1.17, .095]], .015)
    if (pockets) for (const s of [1, -1]) breastPocket(k, S, [1.6, .84], s > 0 ? [.22, .92] : [-.92, -.22], { m, stud: st })
    pen(k, S, [[1.86, 1.9], [1.78, PI], [1.86, 2 * PI - 1.9]], .016, { even: true }); over?.(k, S); return S
  },
  pelvis(k) { return cloth(k, hem(long, .16, fat), { m, n: 22, seg: 2, id: 65, folds: skirted(long, step) }) },
})
/** The field board of 1943 on both shoulders. m: its cloth, edge: the colour of the branch, stripes: how many bars of a corporal or a sergeant lie across it, bar: their slot. */
export const boards43 = (k, S, { m = 'main', edge = 'glow', stud: st = 'trim', stripes = 0, bar = 'glow' } = {}) => k.mirror(() => { shoulderBoard(k, S, { m, edge, stud: st, w: 5.4 }); for (let i = 0; i < stripes; i++) lay(k, S, 2.06 + i * .055, 1.53, () => k.box(4.6, .62, .3, { m: bar, b: 0 }), { off: 1.35 }) })
/**
 * The tunic of 1943: a standing collar with two buttons and a white band inside, three buttons on the strip down the breast, field boards with a coloured edge. pockets: on the breast (officers and women; the ranks only at the very end of the war). stripes: bars across the board (1 to 3). boards: null for none. The rest as tunic35().
 */
export const tunic43 = ({ m = 'main', edge = 'glow', stud: st = 'trim', white = 'glass', long = 1.5, fat = .045, pockets = false, elbows = true, boards = {}, stripes = 0, step, over } = {}) => ({
  ...sleeves({ m, stud: st, elbows }),
  torso(k) {
    const S = cloth(k, loose(fat), { m, n: 24, seg: 2, id: 65, folds: FOLDS, open: true }), at = (p, q, d) => { const a = q * 2 * PI, c = Math.cos(a), r = lerp(.52, .445, p) + d; return [Math.sin(a) * r, lerp(2.13, 2.5, p) - lerp(.1, .13, p) * c, -.01 + c * (r - .02)] }
    k.one(() => { surf(k, (p, q) => at(p, q, .03), { m, ps: 2, qs: 22 }); surf(k, (p, q) => at(1, q, .03 - .05 * p), { m, ps: 1, qs: 22 }); surf(k, (p, q) => at(1 - p, q, -.02), { m, ps: 2, qs: 22 }) })
    if (white) surf(k, (p, q) => { const v = at(1, q, .005 - .015 * p); v[1] += .035 * (1 - p); return v }, { m: white, ps: 1, qs: 22 })
    k.at(.02, 0, 0, () => { for (const p of [.22, .74]) { const [, y, z] = at(p, 0, .03); k.at(.03, y, z, () => k.lathe([[.036, 0], [.03, .028], [0, .03]], { axis: 'z', n: 7, m: st })) } })
    flat(k, S, [[2.14, -.1], [2.14, .12], [1.02, .1], [1.02, -.09]], { m, h: .03 }); seam(k, S, [[1.12, -.09], [1.12, .1]], .016); for (const y of [1.98, 1.6, 1.22]) button(k, S, y, .01, { m: st, r: .8, d: .035 })
    if (pockets) for (const s of [1, -1]) breastPocket(k, S, [1.6, .84], s > 0 ? [.22, .92] : [-.92, -.22], { m, stud: st }); if (boards) boards43(k, S, { m, edge, stud: st, stripes, ...boards })
    pen(k, S, [[1.86, 1.9], [1.78, PI], [1.86, 2 * PI - 1.9]], .016, { even: true }); over?.(k, S); return S
  },
  pelvis(k) { return cloth(k, hem(long, .17, fat), { m, n: 22, seg: 2, id: 65, folds: skirted(long, step) }) },
})

/** The rows of the wide sleeves of a coat with a cuff turned back, deep: how high the cuff is in the man's units. */
/**
 * The greatcoat of the ranks: grey-brown wool down to below the knee, closed with hooks, so no buttons show; the left side lies far over the right one; a broad folded collar, cuffs turned back, upright openings of the pockets, a half belt behind with two buttons, open behind so that the legs can walk.
 * tabs: 'colour' (raspberry diamonds with a black edge, to 1941), 'field' (khaki diamonds) or null. boards: true for the field boards of 1943. long: how far below the belt. step: [left, right], how far the front of each half comes forward.
 */
export const greatcoat = ({ m = 'main', tabs = 'field', arm = 'glow', field = 'panel', stud: st = 'metal', boards = null, edge = 'glow', long = 3.2, fat = .11, over } = {}) => {
  const C = coats.greatcoat({ m, fat, long })
  return {
    upper: C.upper,
    fore(k, b, s, bent) { const S = C.fore(k, b, s, bent); elbow(k, S, s, m); return S },
    torso(k) {
      const h = .05, fold = [[.03, 2.2], [.36, 2.26], [.72, 2.36], [1.12, 2.47], [1.6, 2.56], [2.35, 2.62], [PI, 2.63]], S = throated(k, fold, () => cloth(k, trunk(fat), { m, n: 26, seg: 2, id: 65, folds: [...FOLDS.slice(0, 4), [.56, 2.3, .8, -.2, .04, .1, .5], [.6, -2.3, .8, .2, .04, .1, .5]], open: true }))
      shutCollar(k, S, { m, h, puff: .03, wide: .47, fold, edge: [[1.7, .34], [1.82, .52], [1.95, .72], [2.06, 1.0], [2.12, 1.45], [2.09, 2.15], [2.03, PI]], more(at) { if (tabs) coatTab(k, (p, q, d = 0) => at(p, q, h + d), { m: tabs === 'colour' ? arm : field }) } })
      pen(k, S, [[2.0, -.12], [1.5, -.34], [.8, -.36], [0, -.36]], .024, { even: true, d: .03 }); if (boards) boards43(k, S, { m, edge, stud: st })
      pen(k, S, [[2.0, PI], [1.1, PI], [0, PI]], .018, { even: true }); over?.(k, S); return S
    },
    pelvis(k) {
      const w = .95 + fat, f = .69 + fat, b = .61 + fat; cloth(k, [[-.1, .02, w, f, b, 2.3], [.22, .02, w, f, b, 2.3]], { m, n: 18, id: 65 })
      // what hangs on the belt lies on the skirt of the coat, which tail() draws: here is its shape, without a line of it
      const own = Object.hasOwn(k, 'tri'), was = k.tri; k.tri = () => {}
      try { return cloth(k, [[-.1, .02, w, f, b, 2.3], [.12, .02, w, f, b, 2.3], [.6, .02, w + .2, f + .27, b + .24, 2.6], [1.7, .02, w + .36, f + .66, b + .34, 2.8]], { m, n: 18, id: 65 }) } finally { if (own) k.tri = was; else delete k.tri }
    },
    // two halves from under the belt down, each swings with its leg; the left one laps over the right one, which goes on far below it, so no gap opens
    tail(k) {
      const right = k.m.determinant() < 0, A = right ? -.7 : -.42, B = PI + .1, on = (p, q, d = 0) => {
        const a = lerp(A, B, q), sq = x => Math.sign(x) * Math.abs(x) ** lerp(1, .78, Math.min(1, p * 1.3)), s = sq(Math.sin(a)), c = sq(Math.cos(a)), g = clamp(p / .16, 0, 1), W = lerp(.97, 1.12, g) + fat, r = 1 + p * .17 + (.05 * Math.sin(a * 5 + .4) + .022 * Math.sin(a * 11 + 1)) * p ** .8, D = d - (right ? .07 * clamp(1 - q * 4, 0, 1) + .06 * clamp(q * 6 - 5, 0, 1) : 0)
        return [s * (W * r + D), -.12 - p * (long - .12), .02 + (c > 0 ? c * lerp(.75, .88, g) * r + .68 * Math.sin(Math.min(1, p * 1.15) * PI / 2) * c ** .42 : c * lerp(.71, .88, g) * r) + D * c]
      }
      surf(k, (p, q) => on(p, q), { m, ps: 6, qs: 22, id: 65 }); surf(k, (p, q) => on(p, q, -.05), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => on(1, q, -.05 * p), { m, ps: 1, qs: 22, id: 65 }); for (const q of [0, 1]) surf(k, (p, r) => on(p, q, -.05 * r), { m, ps: 6, qs: 1, turn: q === 1, id: 65 })
      const line = (L, w) => free(k, 'ink', () => { for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]].map(([p, q]) => [on(p, q, .012), on(p, q + w, .012)]); k.quad(a[0], b[0], b[1], a[1]) } }, 65), run = (q, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => [lerp(a, b, i / n), q])
      if (!right) line(run(.001, 0, 1, 10), .006); if (!right) line(run(.955, .3, 1, 6), .005); if (!right) line(run(.972, 0, .3, 3), .003)
    },
  }
}
/** The quilted jacket, telogreika: thick, sewn in upright rolls of a hand's width, a small standing collar, five buttons, no pocket on the breast. m: its cloth. open: the top button undone. */
export const telogreika = ({ m = 'main', stud: st = 'frame', long = 1.12, fat = .1, collarOf = m, over } = {}) => {
  // rolls: n of them around, h high; in each seam the cloth is drawn in and lies in its own shade, no line of the pen
  const quilt = (k, rows, n, h, o, from = 0, to = 1) => { const S = cloth(k, rows, { m, n: 20, seg: 1.4, ...o }), at = (p, q) => S(lerp(from, to, p) * S.n, q * 2 * PI, h * Math.abs(Math.cos(q * n * PI)) ** .6 + .004); surf(k, at, { m, ink: (p, q) => S.normal(lerp(from, to, p) * S.n, q * 2 * PI), ps: Math.round(S.n * (to - from) * 1.2), qs: Array.from({ length: n * 3 + 1 }, (_, i) => { const r = i % 3; return i === 0 ? 0 : i === n * 3 ? 1 : (Math.floor(i / 3) + [.28, .5, .72][r]) / n }), id: o.id }); free(k, m, () => { const N = 9, away = [.35, -.9, -.25]; for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const w = .011 + .004 * Math.sin(i * 5 + j * 2.1), P = [[j, -1], [j + 1, -1], [j + 1, 1], [j, 1]].map(([a, s]) => [lerp(from + .01, to - .01, a / N) * S.n, (i + .5) / n * 2 * PI + s * (a % N ? w : .004)]); k.quad(...P.map(a => S(...a, .02)), away, P.map(a => S.normal(...a))) } }, o.id); return Object.assign((u, v, d = 0) => S(u, v, d + h * .8), S, { out: undefined }) }
  const A = coats.telogreika({ m })
  return {
    upper: (k, a, s) => { const id = s > 0 ? 61 : 62; return quilt(k, [[-.29, 0, .14, .15, .15], [-.2, 0, .3, .31, .31], [0, 0, .4, .43, .43], [.45, 0, .41, .45, .43], [1.1, 0, .39, .41, .4], [a, .03, .38, .4, .39], [a + .16, .05, .31, .31, .31], [a + .25, .05, .1, .1, .1]], 8, .05, { id, folds: [[-a + .5, PI - .15, 2.1, .2, .05, .12, .6], [-a + .16, PI, 2.3, .06, .07, .11, .6]] }, .24, .84) },
    fore: (k, b, s) => { const id = s > 0 ? 61 : 62, S = quilt(k, [[-.35, .03, .06, .06, .06], [-.31, .03, .22, .22, .22], [-.18, .04, .34, .36, .33], [.06, .03, .38, .41, .38], [.5, 0, .36, .375, .37], [1.0, 0, .32, .32, .32], [b - .02, 0, .28, .28, .28], [b + .06, 0, .235, .235, .235]], 8, .045, { id, folds: [[-.16, PI, 2.3, -.06, .07, .1, .6], [-.5, PI + .15, 2.0, -.2, .05, .11, .5]] }, .42, .84); pen(k, S, [[-b + .3, 0], [-b + .3, PI], [-b + .3, 2 * PI]], .02, { even: true, seg: 6 }); return S },
    torso(k) {
      const S = quilt(k, trunk(fat), 18, .052, { id: 65, open: true, folds: [] }, .34, 1)
      const at = (p, q, d) => { const a = lerp(.05, 2 * PI - .05, q), c = Math.cos(a), r = lerp(.56, .49, p) + d; return [Math.sin(a) * r, lerp(2.12, 2.5, p) - lerp(.1, .14, p) * c, -.01 + c * (r - .02)] }; k.one(() => { surf(k, (p, q) => at(p, q, .05), { m: collarOf, ps: 2, qs: 22 }); surf(k, (p, q) => at(1, q, .05 - .09 * p), { m: collarOf, ps: 1, qs: 22 }); surf(k, (p, q) => at(1 - p, q, -.04), { m: collarOf, ps: 2, qs: 22 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, .05 - .09 * r), { m: collarOf, ps: 2, qs: 1, turn: q === 1 }) })
      flat(k, S, [[2.12, -.12], [2.12, .1], [0, .1], [0, -.12]], { m, h: .02 }); for (const y of [2.02, 1.56, 1.1, .64, .2]) button(k, S, y, 0, { m: st, r: 1.05, d: .02 }); over?.(k, S); return S
    },
    pelvis(k) { const S = quilt(k, skirt(long, .1, fat), 18, .052, { id: 65, folds: [] }, 0, 1); flat(k, S, [[-.12, -.12], [-.12, .1], [-long + .04, .1], [-long + .04, -.12]], { m, h: .02 }); return S },
  }
}
/**
 * The tent cape worn as a cloak: a square of canvas drawn together with a cord around the neck and thrown back over the shoulders, so that both arms are free. Its folds fan out from the neck, one corner of the square hangs down behind him, and its hood lies as an empty bag on his back. Draw it in chest(k, S) or back(k, S): it lies outside everything on his back. long: how far its sides hang below the waist, tip: how much further the corner, wind: how far it blows out behind, hood: false without it.
 */
export function capeWorn(k, { m = 'panel', cord = 'frame', long = 1.75, tip = 1.15, wind = .25, hood = true, id = 86 } = {}) {
  // rows from the neck down: height, half width, depth behind the middle, how far around it goes to the front, where its middle is. The last three hang longer behind him
  const R = [[2.4, .56, .5, 2.72, -.02], [2.27, .82, .62, 2.55, -.04], [2.17, 1.18, .74, 2.2, -.1], [1.98, 1.5, .86, 1.86, -.2], [1.6, 1.64, .97, 1.5, -.3], [1.0, 1.6, 1.06, 1.3, -.34], [.2, 1.52, 1.16, 1.2, -.34], [-long * .4, 1.54, 1.28 + wind * .3, 1.14, -.3], [-long * .75, 1.6, 1.36 + wind * .7, 1.08, -.26], [-long, 1.64, 1.4 + wind, 1.04, -.24]]
  // the folds: broad backs and narrow valleys, none as wide as the next, each begins at its own height
  const V = [[-.86, .1, .16], [-.56, .12, .3], [-.3, .085, .08], [-.07, .12, .22], [.2, .1, .34], [.43, .125, .12], [.7, .1, .24], [.92, .08, .1]], deep = (q, p) => V.reduce((s, [c, w, from]) => s + bell((q + .03 * Math.sin(p * 4 + c * 9) * p - c) / (w * (.55 + .45 * p))) * clamp((p - from) / .5, 0, 1), 0)
  const at = (p, q, d = 0) => { const [y, w, z, A, m0] = along(R, p), u = q * 2 - 1, a = u * A, s = Math.sin(a), c = Math.cos(a), g = clamp((p - .1) / .8, 0, 1), F = .09 - .2 * deep(u, p), f = 1 + g * F, low = clamp((p - .55) / .45, 0, 1) ** 1.3; return [s * w * f + s * d, y - low * (tip * (1 - Math.abs(u + .08) * 1.15) + .03 * Math.sin(u * 7 + 1)), m0 - c * z * f - c * d - low * tip * .1 * c] }
  surf(k, (p, q) => at(p, q, 0), { m, ps: 15, qs: 64, id, turn: true }); surf(k, (p, q) => at(p, q, -.04), { m, ps: 7, qs: 30, id, dim: .5 }); surf(k, (p, q) => at(1, q, -.04 * p), { m, ps: 1, qs: 64, id, turn: true }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, -.04 * r), { m, ps: 15, qs: 1, id, turn: q === 0 })
  // a stroke of the pen in the deepest valleys, thin at both ends
  free(k, 'ink', () => { for (const [i, a, b] of [[1, .5, .93], [3, .4, .8], [5, .34, .9], [6, .62, .97]]) { const N = 9, mid = Array.from({ length: N + 1 }, (_, j) => { const p = lerp(a, b, j / N), c = V[i][0]; return [p, (c - .03 * Math.sin(p * 4 + c * 9) * p + 1) / 2] }), W = j => .0045 * Math.sin(PI * clamp(j / N, .04, .96)); for (let j = 0; j < N; j++) { const [[p, q], [r, s]] = [mid[j], mid[j + 1]], e = at(p, q, 1), o = at(p, q); k.quad(at(r, s - W(j + 1), .012), at(r, s + W(j + 1), .012), at(p, q + W(j), .012), at(p, q - W(j), .012), unit(sub(e, o))) } } }, id)
  // the hood: an empty bag that hangs from the neck, pointed below, its opening above, outside the sheet
  if (hood) {
    const H = (p, q, e = 0) => { const a = (q * 2 - 1) * 1.55, c = Math.cos(a), low = .07 + .37 * clamp(c, 0, 1) ** .7, s = p * low, A = along(R, s)[3], b = Math.sin(Math.min(1, p * 1.04) * PI) ** .62, [x, y, z] = at(s, (a / A + 1) / 2, .03 + (b * (.2 + .2 * c) + .06 * (1 - p)) * (1 + .09 * Math.sin(a * 6 + 1) * p) + e); return [x * (1 - .16 * p * p), y + .05 * (1 - p), z] }
    surf(k, (p, q) => H(p, q), { m, ps: [0, .06, .14, .25, .38, .52, .66, .8, .91, 1], qs: 22, id: id + 1, turn: true })
    // its edge, rolled in
    surf(k, (p, q) => { const a = H(0, q), b = H(0, q, -.13), t = p * PI; return [0, 1, 2].map(i => lerp(a[i], b[i], (1 - Math.cos(t)) / 2) + (i === 1 ? .055 * Math.sin(t) : 0)) }, { m, ps: 3, qs: 22, id: id + 1 }); surf(k, (p, q) => { const b = H(0, q, -.13); return [b[0] * (1 - .1 * p), b[1] - .22 * p, b[2] + .05 * p] }, { m, ps: 1, qs: 22, id: id + 1, dim: .9 })
    free(k, 'ink', () => { for (const q of [.3, .47, .68]) for (let j = 0; j < 4; j++) { const [p, r] = [j, j + 1].map(x => lerp(.42, .86, x / 4)), w = x => .004 * Math.sin(PI * clamp(x / 4, .05, .95)); k.quad(H(r, q - w(j + 1), .012), H(r, q + w(j + 1), .012), H(p, q + w(j), .012), H(p, q - w(j), .012), unit(sub(H(p, q, 1), H(p, q)))) } }, id + 1)
  }
  // the cord, tied at the throat
  if (cord) { const L = [at(.03, 0, .02), at(.03, 1, .02)]; k.tube([L[0], [-.12, 2.12, .56], [0, 2.09, .6], [.12, 2.12, .56], L[1]], .02, { m: cord, n: 5, step: 3 }); for (const x of [-.03, .05]) k.tube([[0, 2.09, .6], [x * 2, 1.98, .66], [x * 4, 1.84, .67]], .016, { m: cord, n: 4, step: 2 }) }
}
/** The badge of the Guards (from May 1942) on the right breast, 46 by 34 millimetres: a golden wreath around a white field with a red star, over its upper half a red banner that flies to the left from a golden staff, as you look at it. Its letters are too small to show. */
export const guardsBadge = (k, S, { gold = 'trim', red = 'glow', white = 'glass', y = 1.74, v = -.5, s = 1 } = {}) => {
  const B = sewn(k, S, y, v, { id: 93 }), put = P => P.map(p => p.map(q => q * s)), ring = (a, b, y0, n = 14) => put(Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI; return [.1 + Math.sin(t) * a, y0 + Math.cos(t) * b] })), flag = g => put([[-1.9 - g, .15 - g], [-1.5 - g, .9], [-1.42 - g, 1.62 + g], [-.4, 2.1 + g], [.6, 1.84 + g], [1.55 + g, 2.2 + g], [1.2 + g, .28 - g], [.2, .42 - g], [-.85, .42 - g]])
  B.area(ring(1.78, 1.62, -.5), gold, .25, { size: 1.1 }); B.area(ring(1.3, 1.15, -.42, 14), white, .34, { size: 1.1 }); B.area(put(Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, q = i % 2 ? .38 : .92; return [.1 + Math.sin(a) * q, Math.cos(a) * q - .55] })), red, .42, { size: .9 })
  B.area(flag(.13), gold, .42, { size: 1.1 }); B.area(flag(0), red, .5, { size: 1.1 }); B.area(put([[1.62, 2.5], [1.86, 2.5], [.62, -1.25], [.44, -1.2]]), gold, .58, { size: 1.1 })
}

// ================================================================ trousers, puttees, boots
/** Puttees: a band of wool wound from the ankle to the knee, each turn half over the one before, its end tied below the knee. y: their upper end, from the knee. Give it as wear of trousers(). */
export const puttees = ({ m = 'trim', y = .62, tie = m, turns = 7 } = {}) => {
  const J = wraps.puttees({ m, y }); return Object.assign((k, b) => {
    const S = cloth(k, [[y - .05, 0, .36, .38, .42, 2], [y, 0, .4, .42, .465, 2], [y + .5, 0, .385, .395, .45, 2], [b - .62, .01, .33, .35, .39, 2], [b - .3, .02, .3, .33, .345, 2], [b - .1, .02, .29, .33, .33, 2], [b + .02, .03, .27, .31, .3, 2]], { m, n: 16, seg: 1, id: 66 }), w = (b - y - .06) / turns, at = (i, p, q, d) => { const h = Math.min(b - .02, y + .02 + (i + p + q) * w); return S(S.to(-h), q * 2 * PI + 1.9, d) }
    for (let i = -1; i < turns; i++) { const ps = i < 0 ? [.0, 1] : [0, 1], top = (p, q) => i < 0 ? lerp(1 - q, 1, p) : p; if (i === turns - 1) continue; surf(k, (p, q) => at(i, top(p, q), q, .006 + .024 * top(p, q)), { m, ps, qs: 16, id: 66 }); surf(k, (p, q) => at(i, 1, q, .03 - .034 * p), { m, ps: 1, qs: 16, id: 66 }); free(k, 'ink', () => { for (let j = 0; j < 16; j++) { const Q = [[j / 16, .001], [(j + 1) / 16, .001]].flatMap(([q]) => [[at(i, 1.0, q, .008)], [at(i, 1.06, q, .008)]]).map(x => x[0]); k.quad(Q[0], Q[1], Q[3], Q[2]) } }, 66) }
    if (tie) { strap(k, S, [[-y - .1, 0], [-y - .1, PI], [-y - .1, 2 * PI]], 1.5, { m: tie, h: .3, d: .6, seg: 6 }) }
  }, { foot: J.foot, boots: J.boots })
}
/** The high boots, sapogi: black, one piece from the toes to the calf, the shafts of the ranks in soft folds over the ankle. */
export const highBoots = ({ m = 'metal', y = .62 } = {}) => wraps.jackboots({ m, y })
/**
 * The wide trousers of the ranks, sharovary: very full at hip and thigh, close at the knee, with a second layer of cloth in the shape of a long diamond on each knee. wear: 'boots' (high ones) or 'puttees' over ankle boots. boot: the slot of the leather, wrap: that of the puttees. knees: false for none. m: their cloth.
 */
export const sharovary = ({ m = 'main', wear = 'boots', boot = 'metal', wrap = 'trim', knees = true, tie, fat = .03 } = {}) => {
  const J = wear === 'puttees' ? puttees({ m: wrap, tie }) : highBoots({ m: boot }), line = (k, S, P) => pen(k, S, P, .013, { even: true, d: .03, seg: 4 })
  const T = trousers({ m, cut: 'full', fat, to: .6, puff: .1, boots: { m: boot, cap: false, laces: wear === 'puttees' }, wear: Object.assign((k, b, s, S) => { if (S && knees) line(k, S, [[.13, -.77], [-.06, -.7], [-.44, -.1], [-.46, 0], [-.44, .1], [-.06, .7], [.13, .77]]); J(k, b, s) }, { foot: J.foot, boots: J.boots }) })
  return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); if (knees) line(k, S, [[-a - .13, -.77], [-a + .1, -.72], [-a + .6, -.1], [-a + .63, 0], [-a + .6, .1], [-a + .1, .72], [-a - .13, .77]]); return S } }
}

// ================================================================ leather and canvas on the belt. Each hangs itself: at is its place around the belt
/** The belt of the ranks: brown leather (web: canvas with leather at its ends, from 1941 on) with a steel frame and one prong. */
export function belt(k, S, { m = 'frame', web = null, metal = 'metal', w = 4.4 } = {}) {
  gear.belt(k, S, { m: web ?? m, w, buckle: 'prong', metal }); if (web) strap(k, S, [[BELT, -.5], [BELT, 0], [BELT, .42]], w + .1, { m, h: .62, d: .55, seg: 4 })
  // the loose end of the belt lies under its loop at his left
  strap(k, S, [[BELT + .012, .17], [BELT, .34], [BELT - .006, .56]], w * .94, { m, h: 1.0, d: .55, seg: 2 }); lay(k, S, BELT, .4, () => k.box(1.3, w + .7, .7, { m, b: .15 }), { off: 1.4 })
}
/** One leather pouch for rifle clips: two pockets side by side on one back, each with its flap and its strap to a brass stud. */
export function clipPouch(k, { m = 'frame', metal = 'metal' } = {}) {
  block(k, 0, 5.2, 0, 15.4, 7, .8, m, .2); for (const x of [-3.9, 3.9]) { k.at(x, 1.6, 0, () => { block(k, 0, 0, .3, 7, 10.2, 4.2, m, .7); block(k, 0, .7, .3, 7.5, 5.8, 5.0, m, 1.0); block(k, 0, -3.6, 4.6, 1.7, 5.4, .55, m, .1); stud(k, 0, -7.6, 5.1, metal, .65) }) }
}
/** Two pouches for clips, one on each side of the buckle (sides: [1] his left one alone). */
export const riflePouches = (k, S, { m = 'frame', at = .115, sides = [1, -1], metal } = {}) => { for (const s of sides) rest(k, S, BELT, around(S, BELT, s * at), () => clipPouch(k, { m, metal }), { w: 14, h: 9, off: .5 }) }
/** The leather pouch for two magazines of the SVT-40: a wide flap whose ends bend down like the bows of a boat, a strap from it over the front to a stud. */
export function svtPouch(k, { m = 'frame', metal = 'metal' } = {}) {
  block(k, 0, 4.6, 0, 15, 6, .8, m, .2); block(k, 0, .4, .2, 15.4, 13.4, 4.6, m, .8); plate(k, [[-9.4, -.4], [-8.2, 1.9], [-3, 2.6], [3, 2.6], [8.2, 1.9], [9.4, -.4], [8.4, -3.2], [6.4, -3.6], [-6.4, -3.6], [-8.4, -3.2]], 4.5, .7, m, .2); block(k, 0, 2.7, .3, 16.6, 1.3, 4.8, m, .5); for (const s of [1, -1]) plate(k, [[s * 7.8, 1.8], [s * 9.2, -.5], [s * 8.2, -3], [s * 7.6, -3]], .8, 3.8, m, .2)
  block(k, 0, -2.2, 5.1, 2.7, 10.4, .55, m, .1); stud(k, 0, -8.6, 5.5, metal, .8); block(k, 0, -8.1, 4.7, 13.6, .25, .2, 'ink', 0)
}
export const svtPouches = (k, S, { m = 'frame', at = .125, sides = [1, -1], metal } = {}) => { for (const s of sides) rest(k, S, BELT, around(S, BELT, s * at), () => svtPouch(k, { m, metal }), { w: 15, h: 13, off: .5 }) }
/** A canvas bag with a flap, w wide, h high and d deep in centimetres: soft sides, an even edge on the flap, buttons: their x. */
function canvasBag(k, w, h, d, { m = 'panel', flap: f = .55, buttons = [0], tabs = false, stud: st = 'metal', leather = 'frame', e = 5, round: r = 2 } = {}) {
  sack(k, w, h, d, { m, e, top: .96, low: .95, n: 14 }); k.at(0, .2, d / 2, () => k.box(w * .97, 1.4, d * .98, { m, b: .5 })); const W = w * .5 + .1, y = -h * f
  plate(k, [[-W + .3, .8], [W - .3, .8], [W, y * .5], [W, y + r], [W - r * .5, y + r * .2], [W - r * 1.2, y], [-W + r * 1.2, y], [-W + r * .5, y + r * .2], [-W, y + r], [-W, y * .5]], d * 1.0, .55, m, .15)
  for (const x of buttons) { if (tabs) block(k, x, y + 4, d * 1.0 + .5, 2, 6.4, .5, leather, .1); stud(k, x, y + (tabs ? -1 : 1.6), d * 1.0 + (tabs ? .95 : .5), st, .75) }
}
/** The canvas bag of the gas mask at the left hip; a broad band over the right shoulder, under the belt, carries it by its two sides: maskBag(k, S) with the skirt as S draws the bag, maskBand(k, S) with the trunk the band. low: where the band goes under the belt in front and behind, above the two sides of the bag (the breast is turned against the hips, so it differs from man to man). */
export const maskBag = (k, S, { m = 'panel', at = .27, drop = .16, w = 25, h = 25, d = 9, stud: st = 'metal' } = {}) => rest(k, S, BELT - drop, around(S, BELT, at), () => { canvasBag(k, w, h, d, { m, flap: .42, buttons: [-6, 6], stud: st }); for (const s of [1, -1]) k.at(s * (w / 2 + .1), -5.5, d * .45, () => k.box(.7, 13, 3.4, { m, b: .15 })) }, { w, h, off: .9, lean: .17 })
export const maskBand = (k, S, { m = 'panel', w = 3.6, d = .9, low = [1.14, 2.25] } = {}) => strap(k, S, [[-.04, low[0]], [.42, lerp(low[0], .5, .45)], [1.0, .46], [1.42, .02], [1.78, -.46], [2.02, -.98], [2.1, -1.5], [1.98, -2.06], [1.52, -2.66], [.86, -3.2], [.36, lerp(-3.2, low[1] - 2 * PI, .6)], [-.04, low[1] - 2 * PI]], w, { m, h: .4, d, seg: 3 })
/** The small canvas bag for bread and dry food, on two loops behind his right hip. */
export const breadBag = (k, S, { m = 'panel', at = -.36, stud: st = 'metal' } = {}) => rest(k, S, BELT, around(S, BELT, at), () => { for (const x of [-8, 8]) block(k, x, 4.6, 0, 2.6, 8, .7, m, .1); k.at(0, -2.6, 0, () => canvasBag(k, 22, 20, 5.5, { m, flap: .6, buttons: [-6, 6], stud: st, round: 4 })) }, { w: 22, h: 22, off: .4 })
/** The flask in its cloth cover, on the belt. */
export const flask = (k, S, { m = 'panel', at = -.24, cap = 'metal' } = {}) => rest(k, S, BELT - .04, around(S, BELT, at), () => gear.flask(k, { m, cap }), { w: 13, h: 22, off: 1.1, lean: .2 })
/** The small spade, handle down in its canvas cover. */
export const spade = (k, S, { m = 'panel', at = .4, wood = 'frame', steel = 'metal' } = {}) => rest(k, S, BELT, around(S, BELT, at), () => gear.spade(k, { m, wood, steel }), { w: 15, h: 22, off: 1.5, lean: .14 })
/** The canvas bag for two stick grenades (n: 2) or three round ones (n: 3), a flap on each pocket. */
export const grenadeBag = (k, S, { m = 'panel', at = -.2, n = 2, stud: st = 'metal' } = {}) => rest(k, S, BELT, around(S, BELT, at), () => { const w = n === 3 ? 6.6 : 7.6, h = n === 3 ? 12 : 21; for (const x of [-w * (n - 1) / 2, w * (n - 1) / 2]) block(k, x, 4.6, 0, 3, 8, .7, m, .1); for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * w, -1.4, 0, () => canvasBag(k, w - .1, h, 6, { m, flap: n === 3 ? .5 : .32, buttons: [0], stud: st, round: 1.4 })) }, { w: 16, h: 20, off: .4 })
/** The drum of the submachine gun in its round canvas bag. */
export const drumPouch = (k, S, { m = 'panel', web = 'frame', at = .16 } = {}) => rest(k, S, BELT - .06, around(S, BELT, at), () => gear.drumPouch(k, { m, web }), { w: 16, h: 18, off: .4 })

// ================================================================ on the shoulders and the back
/** The greatcoat rolled up long, over the left shoulder, its ends tied together at the right hip (flip: the other way). r: how thick. The tent cape is the thinner roll: capeRoll(). */
export const coatRoll = (k, S, { m = 'trim', tie = 'frame', r = 7.6, flip = false } = {}) => gear.capeRoll(k, S, { m, tie, r, flip })
export const capeRoll = (k, S, { m = 'panel', tie = 'frame', r = 5, flip = false } = {}) => gear.capeRoll(k, S, { m, tie, r, flip })
/** The sack of the ranks, veshmeshok: a plain bag, its neck drawn shut in the loop of its own shoulder straps. */
export const backSack = (k, S, { m = 'panel', web = m } = {}) => gear.sidor(k, S, { m, web })

/**
 * A rifle on its own sling across the back: butt at his right hip, muzzle over the left shoulder, bolt outward. Draw it in back(k, S) with nothing bulky under it. g: the gun, o: its options, slots: [front, rear] [z, y] of the sling on it in centimetres. t: how far it leans, y: how high its middle lies, z: how far behind the spine. m: slot of the sling, w: its width.
 */
export function acrossBack(k, S, g, { o = {}, slots = [[57.6, -3], [-19.6, -12]], t = .72, x = 0, y = .95, z = -.98, tip = .06, m = 'trim', w = 2.8 } = {}) {
  const c = Math.cos(t), s = Math.sin(t), Z = unit([s, c, tip]), X = unit(cross([c, -s, 0], Z)), Y = cross(Z, X), mid = 24 * CM, O = [x - Z[0] * mid, y - Z[1] * mid, z - Z[2] * mid], on = ([a, b]) => O.map((q, i) => q + (Z[i] * a + Y[i] * b) * CM)
  spin.setFromRotationMatrix(basis.makeBasis(new Vector3(...X), new Vector3(...Y), new Vector3(...Z)), 'YXZ'); k.at(...O, () => cm(k, () => g.draw(k, { ...o, strap: null })), [spin.x, spin.y, spin.z])
  const [F, B] = slots.map(on), V = [[2.12, 2.05], [2.22, 1.5], [2.02, .95], [1.62, .45], [1.1, -.02], [.62, -.5], [.24, -1.05], [.04, -1.6]], N = 28, P = Array.from({ length: N + 1 }, (_, i) => { const f = i / N * (V.length - 1), j = Math.min(V.length - 2, Math.floor(f)), e = f - j, q = n => V[clamp(n, 0, V.length - 1)], r = n => .5 * (2 * q(j)[n] + (q(j + 1)[n] - q(j - 1)[n]) * e + (2 * q(j - 1)[n] - 5 * q(j)[n] + 4 * q(j + 1)[n] - q(j + 2)[n]) * e * e + (3 * q(j)[n] - q(j - 1)[n] - 3 * q(j + 1)[n] + q(j + 2)[n]) * e ** 3), u = S.to(r(0)); return [S(u, r(1), .05), S.normal(u, r(1))] })
  ribbon(k, [[F, unit([.3, .8, -.4])], [F.map((q, i) => lerp(q, P[0][0][i], .5) + (i === 1 ? .04 : 0)), unit([.2, 1, -.3])], ...P, [B.map((q, i) => lerp(q, P[N][0][i], .5)), unit([-1, .1, -.1])], [B, unit([-1, .1, -.3])]], w * CM, .4 * CM, { m, under: true })
}

// ================================================================ weapons, in centimetres: Z to the muzzle, 0 the trigger, Y up from the middle of the bore, X to his left
const wood = (k, rows, { m = 'frame', n = 12, seg = 1 } = {}) => hide(k, form(rows.map(([z, a, b, w, e = 2.8]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, e])), { m, n, seg })
const turned = (k, prof, m = 'metal', o = {}) => k.lathe(prof, { axis: 'z', n: 10, m, ...o })
const slab = (k, pts, th, m = 'metal', o = {}) => fin(k, pts, th, { m, b: Math.min(.4, th * .16), ...o })
const part = (k, x, y, z, w, h, l, m = 'metal', rot, b) => k.at(x, y, z, () => k.box(w, h, l, { m, b: b ?? Math.min(.25, Math.min(w, h, l) * .2) }), rot)
/** A dark hole in the side of a gun, s: 1 its left, -1 its right side. h and l: how high and how long. */
const hole = (k, s, x, y, z, h, l, m = 'ink') => k.at(s * x, y, z, () => k.lathe(s > 0 ? [[1, .08], [0, .08]] : [[0, -.08], [1, -.08]], { axis: 'x', n: 9, m }), [0, 0, 0], [1, h / 2, l / 2])
/** The sling of a rifle: canvas with leather at its ends, from the point a under the butt to b under the fore end, [z, y], sagging by sag. x: how far beside the gun. taut: it runs over [z, y, x] places instead. */
export const gunSling = (k, a, b, { sag = 7, m = 'trim', leather = 'frame', x = -.6, w = 2.8, via } = {}) => {
  if (m === null) return; const N = 16, at = t => via ? (() => { const s = t * (via.length - 1), i = Math.min(via.length - 2, Math.floor(s)), f = s - i; return [0, 1, 2].map(j => lerp(via[i][j], via[i + 1][j], f * f * (3 - 2 * f) * .3 + f * .7)) })() : [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), x * Math.sin(t * PI)]
  const run = (t0, t1, n, slot, d) => ribbon(k, Array.from({ length: n + 1 }, (_, i) => { const t = lerp(t0, t1, i / n), p = at(t), q = at(Math.min(1, t + .01)), o = at(Math.max(0, t - .01)), T = unit([q[2] - o[2], q[1] - o[1], q[0] - o[0]]); return [[p[2], p[1], p[0]], unit(cross(T, [1, 0, 0]))] }), w + d, .35 + d, { m: slot, under: true })
  run(.12, .86, N, m, 0); run(0, .14, 3, leather, .1); run(.84, 1, 3, leather, .1)
}
/**
 * SVT-40, the self-loading rifle of 1940: 122.6 cm long, one slim stock with a hump of a pistol grip, a steel cover over the bolt behind and a bright bolt in the open port, four long slots in the wood of the hand guard, before it a steel sleeve with two rows of round holes, a thin barrel with a hooded foresight and a brake with six slots, a box for ten rounds.
 * strap: the slot of its canvas sling, null for none. sag, via: as in gunSling(), out: how far its middle swings to the side (- to his right). box: false without the magazine.
 */
export const svt40 = { len: 122.6, butt: [0, -9, -34.5], finger: [-.4, -7.9, .6], grip: { at: [0, -5.6, -10.2], bar: [0, .74, .67], thick: 1.9, wood: { at: [0, -5.5, -9.5], dir: [0, .47, .88], w: 1.85, h: 2.9 } }, grip2: { at: [0, -.8, 31], thick: 2.5 }, muzzle: 88.1, draw(k, { strap: st = 'trim', box = true, sag = 8, via, out = -.6 } = {}) {
  wood(k, [[-34.4, -3.9, -15.2, 1.7], [-33.6, -3.6, -15.5, 2.1], [-25, -3.5, -13.4, 2.25], [-17.5, -3.6, -11.3, 2.15], [-14.4, -3.6, -10.8, 1.95], [-12, -3.0, -10.6, 1.8], [-9.6, -2.3, -8.7, 1.75], [-7, -1.6, -7.1, 1.85], [-4.4, -.9, -6.6, 2.05], [6, -.8, -6.4, 2.35], [20, -.3, -6.0, 2.35], [30, 0, -4.9, 2.3], [53.6, -.1, -2.9, 1.95]]); slab(k, [[-35, -3.6], [-34.2, -3.6], [-34.2, -15.6], [-35, -15.4]], 3.9, 'metal')
  // the receiver: a round cover with a rib behind, the open port with the bright bolt, the charging handle at the right
  wood(k, [[-5.6, 1.4, -1.6, 1.5, 2.2], [-5, 1.7, -1.6, 1.68, 2.2], [3, 1.7, -1.6, 1.7, 2.2], [11.2, 1.7, -1.6, 1.7, 2.2]], { m: 'metal' }); part(k, 0, 1.85, 3.4, 1.0, .5, 14.6); for (const s of [1, -1]) part(k, s * 1.62, .1, 3.4, .3, .5, 14.4); pale(k, () => wood(k, [[11.2, .9, -1.6, 1.45, 2.4], [22, .9, -1.6, 1.45, 2.4]], { m: 'metal' })); hole(k, -1, 1.5, .3, 15, 1.2, 6.4)
  part(k, -2.6, .3, 19.8, 2.6, 1.0, 1.1); k.at(-3.9, .3, 19.8, () => k.lathe([[0, -.7], [.75, -.6], [.75, .6], [0, .7]], { axis: 'x', n: 8, m: 'metal' })); part(k, 0, .9, 21.6, 3.2, 2.3, 1.4); slab(k, [[22, 1.7], [28.4, 1.9], [28, 2.6], [24, 3.1], [22, 2.9]], 1.7, 'metal')
  // the hand guard with its slots, the steel sleeve with its holes
  wood(k, [[21.8, 1.7, -.5, 1.95, 2.4], [30, 2.0, -.5, 2.0, 2.4], [53.6, 2.0, -.5, 1.8, 2.4]]); k.one(() => { for (const s of [1, -1]) for (const z of [39.6, 43.2, 46.8, 50.2]) hole(k, s, 1.9, .95, z, .85, z < 40 ? 1.7 : 2.4) }); wood(k, [[53.4, 2.2, -3.1, 2.05, 2.7], [55, 2.2, -3.1, 2.05, 2.7]], { m: 'metal' })
  wood(k, [[54.8, 2.0, -.1, 1.7, 2.3], [71.6, 1.9, -.1, 1.45, 2.3]], { m: 'metal' }); wood(k, [[54.8, -.2, -2.4, 1.6, 2.5], [69, -.2, -1.8, 1.3, 2.5]], { m: 'metal' }); k.one(() => { for (const s of [1, -1]) { for (let i = 0; i < 7; i++) hole(k, s, 1.66 - i * .03, .9, 57 + i * 2.1, .85, .95); for (let i = 0; i < 5; i++) hole(k, s, 1.56 - i * .05, -1.1, 57.6 + i * 2.3, .8, .9) } })
  part(k, 0, 1.3, 72.6, 2.3, 2.4, 2.6); turned(k, [[0, 68], [.95, 68], [.9, 81.6], [1.25, 82], [1.3, 87.6], [1.0, 88.1], [.55, 88.1], [.5, 86], [0, 86]]); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, .15, 82.8 + i * .82, () => k.box(2.75, 1.3, .36, { m: 'ink', b: 0 })) })
  // the foresight in its hood, the lug of the bayonet, the cleaning rod
  part(k, 0, 1.5, 79.4, 1.2, 2.0, 2.6); k.at(0, 3.3, 79.4, () => turned(k, [[1.05, -.95], [1.25, -.95], [1.25, .95], [1.05, .95]], 'metal', { n: 12 })); part(k, 0, 2.6, 79.4, .4, 1.6, .5); part(k, 0, -1.5, 78.6, 1.2, 1.4, 2); k.at(0, -2.3, 0, () => turned(k, [[0, 54], [.32, 54], [.32, 84.6], [0, 84.8]], 'metal', { n: 5 }))
  if (box) { slab(k, [[9.6, -5.8], [19, -5.6], [19.4, -13.9], [18.6, -14.6], [10.4, -14.2], [9.8, -13.5]], 2.7, 'metal', { b: .35 }); for (const s of [1, -1]) part(k, s * 1.4, -9.8, 14.4, .3, 7.4, 1.0) }
  k.tube([[0, -6.4, -4.6], [0, -9.1, -3.6], [0, -9.8, 0], [0, -9.2, 3.8], [0, -6.4, 5]], .42, { m: 'metal', n: 5, step: 3 }); part(k, 0, -8, .4, .7, 2.6, .8, 'metal', [.25, 0, 0]); part(k, 0, -13.2, -22, .9, 1.4, 2.6)
  gunSling(k, [-22, -14], [50, -3.4], { sag, m: st, via, x: out })
} }
/**
 * Mosin-Nagant 91/30, the rifle of the ranks: 123 cm long, a straight thin bolt handle that stands out to the right, two bands, slots with leather loops for the canvas sling, a foresight in a round hood, the cleaning rod under the muzzle.
 * bayonet: the spike with four edges beside the muzzle (166 cm in all; it was carried fixed). scope: the marksman's rifle: the short PU telescope on a mount screwed to the left of the receiver, the bolt handle long and bent down. strap: slot of the sling, null for none, sag and via as in gunSling().
 */
export const mosin = { len: 123.3, butt: [0, -10.8, -37], finger: [-.3, -7.4, .4], grip: { at: [0, -6.5, -9.4], bar: [0, .78, .62], thick: 1.95, wood: { at: [0, -6.1, -9.4], dir: [0, .2, .98], w: 1.85, h: 2.5 } }, grip2: { at: [0, -1.7, 28], thick: 2.2 }, muzzle: 86.3, draw(k, { bayonet = false, scope: sc = false, strap: st = 'trim', sag = 7, via, out = -.6 } = {}) {
  wood(k, [[-36.8, -5.4, -15.9, 1.8], [-35.8, -5.1, -16.1, 2.1], [-27, -4.6, -14.2, 2.15], [-19, -4.0, -11.9, 2.05], [-15.6, -3.7, -10.3, 1.95], [-12.6, -4.3, -9.1, 1.8], [-8.6, -3.7, -8.3, 1.75], [-4.4, -1.9, -7.2, 1.9], [0, -1.0, -6.5, 2.1], [14, -.4, -5.8, 2.25], [22, -.1, -4.8, 2.2], [34, 0, -3.3, 2.05], [56, 0, -2.7, 1.8], [75.6, 0, -2.1, 1.5]]); slab(k, [[-37.4, -5.2], [-36.6, -5.1], [-36.6, -16.2], [-37.4, -16]], 3.9)
  wood(k, [[31, .95, -.3, 1.55, 2.3], [75.4, .9, -.3, 1.4, 2.3]]); for (const s of [1, -1]) hole(k, s, 2.22, -1.7, 19.6, .55, 9.5); for (const [z, w, h] of [[35.2, 4.3, 5.0], [67.6, 3.7, 4.0]]) part(k, 0, 1.3 - h / 2, z, w, h, 1.5, 'metal', undefined, .7)
  // the receiver with the bright bolt, its handle and the knob behind; the box of the magazine; the guard
  wood(k, [[-1.6, .5, -2.2, 1.5, 2.3], [2, 1.0, -2.2, 1.75, 2.3], [12.6, 1.1, -2.2, 1.8, 2.3]], { m: 'metal' }); wood(k, [[12.4, 1.65, -2.2, 1.85, 2.3], [19.4, 1.65, -2.2, 1.8, 2.3], [21, 1.35, -1.6, 1.5, 2.1], [31.2, 1.2, -1.2, 1.4, 2.1]], { m: 'metal' })
  pale(k, () => { turned(k, [[0, -3.9], [.85, -3.8], [1.05, -3.3], [1.05, -1.9], [.75, -1.7], [.75, -.6], [1.0, -.4], [1.0, 12.6], [0, 12.6]]); part(k, -.2, 1.15, 5, 1.0, .5, 12); const B = sc ? [[-1, .5, 6.3], [-2.5, .5, 6.3], [-3.4, -1.0, 6.4], [-3.6, -4.2, 6.6]] : [[-1, .4, 6.3], [-3.2, .3, 6.3], [-5.3, .2, 6.3]]; k.tube(B, .48, { m: 'metal', n: 6, step: 2 }); const [x, y, z] = B[B.length - 1]; k.at(x, y - (sc ? .5 : 0), z, () => k.lathe([[0, -1.05], [.75, -.75], [1.05, 0], [.75, .75], [0, 1.05]], { axis: sc ? 'y' : 'x', n: 8, m: 'metal' })) })
  slab(k, [[2.4, -5.6], [15.6, -4.8], [12.4, -6.6], [7.6, -8.2], [2.6, -8.8]], 1.9); k.tube([[0, -6.4, -3.4], [0, -8.4, -2.9], [0, -9.1, -.8], [0, -8.9, 2.0], [0, -8.2, 3]], .4, { m: 'metal', n: 5, step: 3 }); part(k, 0, -7.4, .2, .6, 2.4, .7, 'metal', [.2, 0, 0])
  // the rear sight, the barrel with the foresight in its hood, the cleaning rod
  slab(k, [[22, 1.0], [31.4, .9], [31.2, 1.6], [28, 2.3], [22.4, 1.9]], 1.7); part(k, 0, 2.2, 26, 2.3, .7, 1.5); turned(k, [[0, 74], [1.0, 74], [.9, 85.7], [.8, 86.3], [.42, 86.3], [.42, 84], [0, 84]]); part(k, 0, 1.0, 82.4, 1.3, 1.5, 3.2); k.at(0, 2.35, 82.4, () => turned(k, [[.95, -1.1], [1.15, -1.1], [1.15, 1.1], [.95, 1.1]], 'metal', { n: 12 })); part(k, 0, 1.9, 82.4, .35, 1.6, .5); k.at(0, -1.75, 0, () => turned(k, [[0, 74], [.32, 74], [.32, 82.6], [.45, 82.8], [.45, 84.4], [0, 84.6]], 'metal', { n: 5 }))
  if (bayonet) { turned(k, [[1.0, 78.6], [1.35, 78.6], [1.35, 80.4], [1.2, 80.6], [1.2, 84.8], [1.35, 85], [1.35, 86.2], [1.0, 86.2]], 'metal', { n: 10 }); k.tube([[-.8, -.5, 85.4], [-1.6, -.6, 86.6], [-1.7, -.6, 89]], .5, { m: 'metal', n: 6, step: 2 }); pale(k, () => k.at(-1.7, -.6, 0, () => k.lathe([[0, 88], [.72, 88.6], [.68, 100], [.5, 122], [.2, 128.6], [0, 129.2]], { axis: 'z', n: 4, m: 'metal' }))) }
  if (sc) {
    k.at(0, 5.1, 0, () => turned(k, [[0, -3.1], [1.2, -3.1], [1.25, -3.9], [1.65, -3.9], [1.65, -.4], [1.35, .4], [1.35, 8.6], [1.65, 9.4], [1.65, 12.4], [1.3, 12.4], [1.3, 11.4], [0, 11.4]], 'metal', { n: 12 })); k.at(0, 5.1, 11.5, () => k.lathe([[0, 0], [1.25, 0]], { axis: 'z', n: 12, m: 'glass' })); k.at(0, 6.2, 4.6, () => k.lathe([[1.0, 0], [1.0, 1.1], [.85, 1.3], [.85, 2.0], [0, 2.1]], { axis: 'y', n: 9, m: 'metal' })); k.at(1.1, 5.1, 4.6, () => k.lathe([[1.0, 0], [1.0, .9], [.8, 1.7], [0, 1.8]], { axis: 'x', n: 9, m: 'metal' }))
    // the mount: a plate screwed to the left of the receiver, two arms up to the rings around the tube
    part(k, 2.15, -.2, 8.2, .8, 3.4, 9.6, 'metal', undefined, .3); part(k, 2.5, 2.3, 7.2, .8, 2.6, 7.4, 'metal', undefined, .3); for (const z of [2.2, 7.4]) { part(k, 2.05, 4.2, z, .9, 2.8, 1.7, 'metal', undefined, .3); k.at(0, 5.1, z, () => turned(k, [[1.3, -.85], [1.8, -.85], [1.8, .85], [1.3, .85]], 'metal', { n: 12 })) } for (const z of [4.6, 11.4]) k.at(2.5, -.4, z, () => k.lathe([[.8, 0], [.75, .5], [0, .6]], { axis: 'x', n: 8, m: 'metal' }))
  }
  // the slots with their leather loops, the sling
  for (const s of [1, -1]) { hole(k, s, 1.98, -8.1, -19.6, 1.0, 3.2); hole(k, s, 1.72, -1.3, 57.6, .8, 3) } gunSling(k, [-19.6, -12.2], [57.6, -3.0], { sag, m: st, via, x: out })
} }
