// The clothes, the webbing and the gear of the United States Army, 1942 to 1945, drawn after museum pieces. The weapon crews and the men of other games are dressed from here too.
// Colours, in the order all men of people.js have: main the jacket, panel the trousers, trim webbing and leggings, frame leather and wood, metal dark steel and studs, rubber the helmet, accent skin, ink, glass or glow a badge.
//
//   coat: fieldJacket41(), legs: woolTrousers(), head(k) { face(k); helmetM1(k, { net: 'ink' }) }, belt(k, S) { cartridgeBelt(k, S); canteen(k, S); firstAid(k, S) }, back(k, S) { haversack(k, S) }, chest(k, S) { packStraps(k, S) }
//
// Places on a man: [y, v], y the height (0 the waist, 2.3 the shoulder), v the angle (0 in front, above 0 to his left, PI the back).
import { BELT, CM, along, around, blots, boot, button, chinStrap, cloth, coats, cm, face, hang, lay, patch, pen, pocket, ribbon, round, sack, shell, skirt, strap, surf, trousers, trunk } from './people.js'
import { lerp, sub, unit } from '../../forms.js'
import { headShape } from './body.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// ================================================================ tools
/** A flat piece of cloth sewn on a surface S: its corners [y, v], h thick (in the man's units), m its slot: pocket flaps, lapels, loops, badges. */
export function flat(k, S, pts, { m = 'main', h = .035, size = .26 } = {}) {
  const at = ([y, v], d) => { const u = S.to(y), n = S.normal(u, v); return (S.out ? S.out(u, v) : S(u, v)).map((x, i) => x + n[i] * d) }
  let a = 0; pts.forEach(([y, v], i) => { const [y1, v1] = pts[(i + 1) % pts.length]; a += v * y1 - v1 * y }); const P = a > 0 ? pts : [...pts].reverse()
  k.one(() => {
    patch(k, S, P, m, { d: h, size })
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(...sub(at(p, 0), at(q, 0))) / size)); for (let j = 0; j < n; j++) { const [s, t] = [j / n, (j + 1) / n].map(w => [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]); k.quad(at(s, -.02), at(t, -.02), at(t, h), at(s, h)) } })
  })
}
/** A line of stitches: thin and even. */
export const seam = (k, S, pts, w = .022) => pen(k, S, pts, w, { even: true, seg: 3 })
const line = (P, t) => { const s = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/** A collar that is folded over, on a trunk S. fold: the line where it turns over, edge: its lower edge, both as [y, v] from the front of the left side to the back (v = PI). off: how far the fold stands off the neck, h: how thick it is. */
export function foldCollar(k, S, fold, edge, { m = 'main', off = .1, h = .035, n = 10 } = {}) {
  const on = ([y, v], d) => { const t = clamp((y - 2.2) / .2, 0, 1), u = S.to(Math.min(y, 2.33)), a = S.normal(u, v), g = unit([lerp(a[0], Math.sin(v), t), a[1] * (1 - t), lerp(a[2], Math.cos(v), t)]), p = S(u, v).map((x, i) => x + g[i] * d); if (y > 2.33) { p[1] += y - 2.33; p[0] *= 1 - (y - 2.33) * .3 } return p }
  const at = (p, q, d) => { const s = q < .5 ? 1 : -1, t = q < .5 ? q * 2 : 2 - q * 2, a = line(fold, t), b = line(edge, t), w = [lerp(a[0], b[0], p), lerp(a[1], b[1], p) * s]; if (s < 0) w[1] = 2 * PI + w[1]; return on(w, lerp(off, .03, p ** .7) + .03 * Math.sin(p * PI) + d) }
  k.one(() => {
    surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: n * 2 }); surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: n * 2 })
    for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 4, qs: 1, turn: q === 1 })
    // its inner side, down to the neck
    surf(k, (p, q) => { const s = q < .5 ? 1 : -1, t = q < .5 ? q * 2 : 2 - q * 2, [y, v] = line(fold, t); return on([y - p * .3, s < 0 ? 2 * PI - v : v], lerp(off + h, .0, p)) }, { m, ps: 2, qs: n * 2, turn: true })
  })
}
/** A box in centimetres with worn edges, on the back side of which z = 0. */
const box = (k, x, y, z, w, h, l, m, b = .2, rot) => k.at(x, y, z + l / 2, () => k.box(w, h, l, { m, b }), rot)
/** A flat plate in centimetres seen from the front: corners [x, y], from z on, h thick. */
const plate = (k, pts, z, h, m, b = .2) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** The snap of the webbing, a dark dome in a ring. */
const snap = (k, x, y, z, { m = 'metal', r = .9 } = {}) => k.at(x, y, z, () => k.lathe([[r, 0], [r, .25], [r * .6, .55], [0, .6]], { axis: 'z', n: 8, m }))

// ================================================================ helmets
/**
 * The M1 helmet. net: the slot of a net, or null; strap: the web strap 'back' (hooked up behind, as most wore it), 'chin' or null; leather: the slot of the strap of the liner, which lies over the front, null for none. dress(k, H): a badge. mesh: how many cords run each way
 */
export function helmetM1(k, { m = 'rubber', net: cord = null, strap: st = 'back', web = 'trim', leather = 'frame', mesh = 14, dress } = {}) {
  let H; cm(k, () => {
    H = shell(k, { top: 30.2, e: 2.25, z: -.7, tilt: .05, m, id: 72, size: a => [round(19.2, 18.8, 18.4, 18.2, 18)(a), round(12.3, 11.9, 11.3, 12, 12.6)(a)], rim: a => [round(17.6, 15.6, 12.9, 12.6, 13.9)(a), round(2.5, 1.1, .7, .9, 1.5)(a)] })
    if (cord) helmetNet(k, H, { m: cord, n: mesh, id: 72 })
    const band = (P, w, slot) => ribbon(k, Array.from({ length: 21 }, (_, i) => { const [a, t] = line(P, i / 20), n = H.normal(a, Math.min(.95, t)); return [H(a, t).map((x, j) => x + n[j] * .08), n] }), w, .3, { m: slot })
    if (leather) { band([[-1.42, 1], [-1.1, .945], [-.6, .895], [0, .875], [.6, .895], [1.1, .945], [1.42, 1]], 1.1, leather); const p = H(.42, .885), n = H.normal(.42, .885); k.at(p[0] + n[0] * .3, p[1] + n[1] * .3, p[2] + n[2] * .3, () => k.box(1.6, 1.7, .5, { m: web === 'trim' ? 'metal' : web, b: .1 }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) }
    if (st === 'back') { band([[1.5, .99], [1.85, .93], [2.4, .885], [PI, .87], [2 * PI - 2.4, .885], [2 * PI - 1.85, .93], [2 * PI - 1.5, .99]], 1.7, web); const p = H(PI + .3, .872), n = H.normal(PI + .3, .872); k.at(p[0] + n[0] * .4, p[1] + n[1] * .4, p[2] + n[2] * .4, () => k.box(2.2, 2.4, .5, { m: 'metal', b: .1 }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) }
    else if (st) chinStrap(k, { m: web, back: st === 'para' ? -6.5 : null }); if (st === 'para') k.at(0, 3.0, 9.1, () => k.lathe([[2.9, -.6], [2.5, .4], [1.5, 1.0], [0, 1.2]], { axis: 'z', n: 10, m: web }), [.35, 0, 0], [1.15, .72, 1])
    dress?.(k, H)
  }); return H
}
/** A net of cord over a helmet H, as it hangs over a dome: flat lines in the colour of the cord. n: how many run each way, w: how thick. id: that of the helmet below, so that no pen line comes between them. */
export function helmetNet(k, H, { m = 'trim', n = 14, w = .34, id } = {}) {
  if (id !== undefined) k.piece = id - 1
  const at = (x, z) => { const t = Math.min(.985, Math.hypot(x, z)), a = Math.atan2(x, z), d = H.normal(a, Math.max(.03, t)); return { p: H(a, t).map((q, c) => q + d[c] * .14), d } }
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m })
    for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      const c = ((i + .5) / n * 2 - 1) * .99, l = Math.sqrt(1 - c * c), N = Math.max(3, Math.round(l * 18)), P = Array.from({ length: N + 1 }, (_, j) => { const r = (j / N * 2 - 1) * l; return at((c + r) * .7071 * s, (c - r) * .7071) })
      const R = P.map(({ p, d }, j) => { const f = unit(sub((P[j + 1] ?? P[j]).p, (P[j - 1] ?? P[j]).p)), o = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]]; return [p.map((x, e) => x + o[e] * w / 2), p.map((x, e) => x - o[e] * w / 2), d] })
      for (let j = 0; j < N; j++) k.quad(R[j][0], R[j][1], R[j + 1][1], R[j + 1][0], [R[j][2], R[j][2], R[j + 1][2], R[j + 1][2]])
    } })
}
/** A cover for the helmet, cut from printed cloth by the man himself and tucked under the rim: blots of two colours and creases. Give it to helmetM1 as dress. */
export function clothCover(k, H, { spots = ['panel', 'trim'] } = {}) {
  const A = [[-.3, .5, .3, .17, .3], [.55, .7, .26, .13, -.4], [-1.15, .66, .3, .16, .2], [1.35, .42, .34, .16, .5], [-2.1, .5, .34, .17, -.3], [2.25, .7, .3, .14, .2], [3.0, .42, .36, .15, 0], [.2, .22, .6, .11, .4]], B = [[.15, .84, .24, .08, .1], [-.75, .36, .3, .12, .6], [1.0, .86, .24, .08, 0], [-1.65, .84, .26, .09, .2], [2.0, .3, .4, .12, .3], [-2.75, .8, .3, .1, 0], [.95, .5, .2, .1, .9]]
  blots(k, H, A, spots[0], { id: 72 }); blots(k, H, B, spots[1], { id: 72 })
  for (const P of [[[-.9, .2], [-.5, .42], [-.45, .62]], [[.5, .16], [.8, .4], [.7, .58]], [[-1.7, .3], [-1.45, .55], [-1.5, .8]], [[1.7, .5], [1.5, .72], [1.6, .9]], [[-2.6, .3], [-2.4, .6]], [[2.7, .5], [2.6, .8]], [[-.1, .72], [.05, .9]], [[-1.0, .74], [-.9, .93]], [[.45, .8], [.4, .95]]]) ribbon(k, Array.from({ length: 7 }, (_, i) => { const [a, t] = line(P, i / 6), n = H.normal(a, Math.min(.95, t)); return [H(a, t).map((x, j) => x + n[j] * .2), n] }), .3, .05, { m: 'ink', id: 72 })
}
/**
 * A man's face after days in the field: that of people.js with lines under the eyes and beside the mouth, and a beard of three days. who, look, hair, bare, beard ('moustache'): as in face(). stubble: how thick the beard is, 0 to 1. tired: false leaves the lines out.
 */
export function fieldFace(k, { who = 'a', stubble = .8, tired = true, hair = 'frame', ...o } = {}) {
  face(k, { who, hair, id: 70, ...o }); const H = headShape(who), on = (x, y, d = .1) => [x, y, H.front(x, y)[2] + d]
  // the neck, down into the collar, of one piece with the face
  cm(k, () => { k.piece = 69; k.one(() => surf(k, (p, q) => { const [y, w, f, b] = [[2.2, 5.7, 3.7, -8.6], [.8, 6.45, 3.5, -9.2], [-1.4, 6.7, 2.2, -9.7], [-3.4, 6.9, 1.7, -9.2], [-5.6, 6.6, .9, -7.6]].reduce((a, r, i) => a.map((x, j) => x + r[j] * Math.max(0, 1 - Math.abs(p * 4 - i))), [0, 0, 0, 0]), v = q * 2 * PI; return [Math.sin(v) * w, y, (f + b) / 2 + Math.cos(v) * (f - b) / 2] }, { m: 'accent', ps: 4, qs: 16, ink: p => p > .7 ? [0, .2, .98] : null })) })
  cm(k, () => { k.piece = 69; k.one(() => {
    k.lathe([[0, 0], [0, 0]], { m: hair }); let r = 7; const next = () => (r = (r * 16807) % 2147483647) / 2147483647, dash = (p, q, w) => { const f = unit([q[1] - p[1], p[0] - q[0], 0]).map(x => x * w / 2), n = [p[0] * .12, 0, 1], c = [p.map((x, i) => x + f[i]), q.map((x, i) => x + f[i]), q.map((x, i) => x - f[i]), p.map((x, i) => x - f[i])]; const u = sub(c[1], c[0]), v = sub(c[3], c[0]); if (u[0] * v[1] - u[1] * v[0] < 0) c.reverse(); k.quad(...c, n) }
    for (let i = 0; i < 230 * stubble; i++) { const x = (next() - .5) * 13, y = 3.5 + next() * 4.5, X = Math.abs(x); if ((y > 5.2 && y < 7 && X < 2.9) || y > 4.2 + X * .55 + (X < 3 ? 9 : 0) || y < X * .5 - .8 || (y < 4.6 && X < 3 && next() > .5)) continue; const p = on(x, y); const e = on(x + (next() - .5) * .25, y - .5); if (p[2] < 1.2 || Math.abs(p[2] - e[2]) > .5) continue; dash(p, e, .2) }
    if (tired) for (const s of [1, -1]) for (const L of [[[1.8, 12.4], [2.7, 11.9], [3.8, 11.85], [4.8, 12.3]], [[2.1, 8.9], [2.9, 7.9], [3.2, 6.9]]]) for (let i = 0; i + 1 < L.length; i++) dash(on(s * L[i][0], L[i][1]), on(s * L[i + 1][0], L[i + 1][1]), .24)
  }) })
}

// ================================================================ clothes
const BODYFOLDS = [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.3, .85, .8, -.12, .055, .11, .7], [.28, -.9, .8, .12, .055, .11, .7], [.3, 2.3, .9, -.2, .05, .11, .7], [.32, -2.3, .9, .2, .05, .11, .7]]
/** The rows of a jacket that a belt pulls in: loose over the belt. It ends at the root of the neck. */
const bloused = fat => [[-2.35, .04, .47, .37, .45, 2], ...trunk(fat).slice(2)].map(r => { const y = -r[0], d = y > .2 && y < .7 ? .035 : y < .05 && y > -.05 ? -.02 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] })
/** What shows in the open neck of a jacket: the wool shirt with its own collar, and the skin of the throat. low: how far down the opening goes. tie: the slot of a tie. */
export function shirtNeck(k, S, { m = 'panel', low = 1.3, wide = .4, skin = 'accent', stud = 'frame' } = {}) {
  flat(k, S, [[low - .04, 0], [1.95, wide], [2.4, wide + .3], [2.4, -wide - .3], [1.95, -wide]], { m, h: .012, size: .3 })
  // the skin of the throat and the root of the neck: it falls inwards, so that the chin never meets it; its lines go by one direction, as those of the neck, so that no ring is drawn around the throat
  if (skin) {
    const at = (v, y, d) => { const u = S.to(y), n = S.normal(u, v); return (S.out ? S.out(u, v) : S(u, v)).map((x, i) => x + n[i] * d) }
    patch(k, S, [[1.98, .0], [2.2, .24], [2.41, .8], [2.41, -.8], [2.2, -.24]], skin, { d: .034, size: .22, id: 70 })
    surf(k, (p, q) => {
      const v = q * 2 * PI, f = Math.max(0, Math.cos(v)) ** 2, a = at(v, 2.41, .034 + .036 * f); if (p < .05) { const b = at(v, 2.41 - .2 * f, .034 + .006 * f), w = p / .05; return b.map((x, i) => lerp(x, a[i], w)) }
      return [a[0] * (1 - p), a[1] + .05 * Math.min(1, (p - .05) * 100) + .04 * p - Math.max(0, p - .5) * .5, .05 + (a[2] - .05) * (1 - p)]
    }, { m: skin, ps: [0, .05, .06, .3, .5, 1], qs: 20, turn: true, id: 70, ink: () => [0, .2, .98] })
  }
  foldCollar(k, S, [[2.12, .12], [2.36, .5], [2.44, 1.3], [2.44, 2.2], [2.44, PI]], [[1.8, .32], [2.06, .66], [2.28, 1.3], [2.34, 2.2], [2.35, PI]], { m, off: .035, h: .025 })
  seam(k, S, [[1.96, .03], [low + .02, .03]]); button(k, S, 1.72, 0, { m: stud, r: .65, d: .02 })
}
/** The straps on the shoulders of a US jacket, with their button near the neck. */
const loops = (k, S, { m, stud }) => k.mirror(() => { flat(k, S, [[2.22, 1.36], [2.27, 1.55], [2.22, 1.74], [1.93, 1.75], [1.93, 1.36]], { m, h: .05 }); button(k, S, 2.2, 1.55, { m: stud, r: .75, d: .05 }) })
/**
 * The field jacket of 1941, second pattern: olive drab poplin, collar and lapels open over the wool shirt, six buttons on a flap (the edge at his right), two slanted pockets without flaps, loops on the shoulders, a tab with a button at each cuff, a pleat behind each arm, a band sewn across the small of the back, tabs at the hips.
 */
export const fieldJacket41 = ({ m = 'main', shirt = 'panel', stud = 'frame', fat = .03, patchOn = null } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .36; flat(k, S, [[y + .08, -.75], [y + .08, -1.75], [y, -1.95], [y - .08, -1.75], [y - .08, -.75]], { m, h: .035 }); button(k, S, y, -1.62, { m: stud, r: .75, d: .035 }); button(k, S, y, -.55, { m: stud, r: .75 }); return S },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: BODYFOLDS, open: true })
      shirtNeck(k, S, { m: shirt, stud })
      k.mirror(() => flat(k, S, [[1.28, -.02], [1.62, .3], [2.0, .4], [2.2, .36], [1.93, .66], [1.86, .58], [1.72, .84], [1.5, .5]], { m, h: .06, size: .22 }))
      foldCollar(k, S, [[2.16, .3], [2.32, .74], [2.38, 1.35], [2.38, 2.2], [2.38, PI]], [[1.88, .66], [2.02, .92], [2.2, 1.3], [2.24, 2.2], [2.25, PI]], { m, off: .1, h: .04 })
      // the flap over the zipper: its edge at his right, the stitches at his left, the buttons between
      pen(k, S, [[1.28, -.1], [.6, -.1], [0, -.1]], .04, { even: true }); seam(k, S, [[1.26, .12], [.6, .12], [0, .12]]); for (const y of [1.2, .8, .4]) button(k, S, y, 0, { m: stud, r: .9 })
      k.mirror(() => { flat(k, S, [[.92, .56], [.94, .66], [.2, .98], [.17, .88]], { m, h: .03 }); pen(k, S, [[.93, .66], [.2, .98]], .04, { even: true }) }); loops(k, S, { m, stud })
      k.mirror(() => pen(k, S, [[1.85, 2.2], [1.2, 2.42], [.42, 2.5]], .036, { even: true })); for (const y of [.4, .18]) seam(k, S, [[y, 2.0], [y, PI], [y, 2 * PI - 2.0]], .028)
      return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(.86, .0, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.5, .75, .7, .25, .03, .1], [-.5, -.85, .7, -.25, .03, .1]] })
      pen(k, S, [[-.1, -.1], [-.5, -.1], [-.85, -.1]], .036, { even: true }); seam(k, S, [[-.1, .12], [-.5, .12], [-.84, .12]]); button(k, S, -.68, 0, { m: stud, r: .9 }); seam(k, S, [[-.78, .14], [-.78, PI], [-.78, 2 * PI - .14]])
      k.mirror(() => { flat(k, S, [[-.52, 1.75], [-.52, 2.15], [-.6, 2.24], [-.68, 2.15], [-.68, 1.75]], { m, h: .03 }); for (const v of [2.1, 2.4]) button(k, S, -.6, v, { m: stud, r: .75, d: v < 2.3 ? .03 : 0 }) }); return S
    },
  }
}
/**
 * The canvas leggings of 1938: they fit the leg, close at the outer side with a cord between hooks and eyelets, and end in a small skirt over the top of the shoe, held by a web strap under its arch. y: their upper end, from the knee. For trousers({ wear: leggings() }).
 */
export const leggings = ({ m = 'trim', y = .98, cord = 'frame', hook = 'metal' } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .08, 0, .37, .39, .42, 2], [y, 0, .385, .405, .435, 2], [y + .3, -.01, .375, .385, .44, 2], [b - .75, 0, .33, .345, .385, 2], [b - .32, .01, .28, .31, .325, 2], [b - .1, .02, .285, .33, .325, 2], [b + .05, .03, .27, .33, .3, 2]], { m, n: 16, seg: 2, id: 66, folds: [[-b + .3, .2, 1.1, .1, .03, .06, .6], [-b + .55, PI, 1.0, -.1, .025, .06, .5], [-b + .42, -1.2, .9, .12, .03, .06, .6]] })
  pen(k, S, [[-y - .02, 1.62], [-1.6, 1.62], [-b, 1.58]], .05, { even: true }); const n = 9
  k.one(() => { for (let i = 0; i < n; i++) { const h = -y - .1 - i * (b - y - .16) / (n - 1); pen(k, S, [[h, 1.36], [h - .05, 1.86]], .034, { m: cord, even: true, seg: 1, d: .03 }) } }); k.one(() => { for (let i = 0; i < n; i++) lay(k, S, -y - .1 - i * (b - y - .16) / (n - 1), 1.42, () => k.box(.8, .6, .4, { m: hook, b: 0 })) })
}, { foot: k => {
  // the skirt over the shoe, and the strap under its arch
  cloth(k, [[-.24, .0, .24, .3, .26, 2], [-.1, .01, .285, .35, .33, 2], [.05, .03, .31, .47, .38, 2.1], [.17, .05, .335, .62, .41, 2.2], [.19, .05, .31, .59, .38, 2.2]], { m, n: 18, seg: 2, id: 66 })
  cm(k, () => { k.mirror(() => k.at(5.5, -6.2, 2.4, () => k.box(.5, 7.6, 2.2, { m, b: 0 }), [0, 0, .06])); k.at(6.0, -4.4, 2.4, () => k.box(.7, 2.4, 3.2, { m: hook, b: 0 })) })
} })
/** Wool serge trousers, light shade: straight and roomy, bloused over leggings, or over the tall boots of the parachute troops and Rangers (tall). */
export const woolTrousers = ({ m = 'panel', web = 'trim', shoe = 'frame', y = .98, fat = .02, cord, boots = {}, tall = false } = {}) => tall ? trousers({ m, fat, to: 1.44, puff: .08, boots: { m: shoe, lace: 'ink', ...boots }, wear: jumpBoots({ m: shoe }) }) : trousers({ m, fat, to: y - .06, puff: .07, boots: { m: shoe, cap: false, lace: 'ink', ...boots }, wear: leggings({ m: web, y, cord }) })

/** The wool flannel shirt, worn alone in warm weather, tucked into the trousers: collar open, a band with buttons in front, two breast pockets with flaps, buttoned cuffs. legs: the slot of the trousers, of which the waist is seen under the belt. */
export const woolShirt = ({ m = 'main', legs = 'panel', stud = 'frame', fat = .0 } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper: A.upper,
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .34; pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .03, { even: true, seg: 6 }); for (const h of [.08, .22]) button(k, S, y - h, -1.9, { m: stud, r: .7 }); return S },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: [...BODYFOLDS, [.16, .5, .6, .06, .05, .1], [.16, -.5, .6, -.06, .05, .1]], open: true }); shirtNeck(k, S, { m, low: 1.86, stud })
      foldCollar(k, S, [[2.02, .06], [2.2, .36], [2.34, .74], [2.4, 1.35], [2.4, 2.2], [2.4, PI]], [[1.78, .42], [1.92, .66], [2.12, .92], [2.23, 1.35], [2.26, 2.2], [2.27, PI]], { m, off: .08, h: .035 })
      k.mirror(() => pen(k, S, [[1.9, .085], [.9, .085], [0, .085]], .028, { even: true })); for (const y of [1.6, 1.15, .7, .25]) button(k, S, y, 0, { m: stud, r: .75 })
      k.mirror(() => { pocket(k, S, [1.6, .82], [.3, .96], { m, flap: .3, point: .1, stud: null, h: .035 }); button(k, S, 1.36, .63, { m: stud, r: .75, d: .08 }) })
      pen(k, S, [[1.78, 2.0], [1.72, PI], [1.78, 2 * PI - 2.0]], .026, { even: true }); return S
    },
    pelvis(k) { const S = cloth(k, [[-.04, .02, .93, .67, .59, 2.3], [.04, .02, .97, .7, .63, 2.3], [.2, .02, .98, .7, .66, 2.3], [.42, .02, 1.0, .69, .7, 2.3]], { m: legs, n: 22, id: 63 }); pen(k, S, [[-.2, 0], [-.4, 0]], .03, { even: true }); return S },
  }
}
/** The work suit of herringbone twill, second pattern (from the end of 1942), its jacket: straight hem, no waistband, two very large pockets on the breast with a straight flap, dark star buttons, worn over the shirt with the collar open. */
export const hbtJacket = ({ m = 'main', shirt = 'panel', stud = 'metal', long = .98, fat = .055, patchOn = null } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .34; pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .034, { even: true, seg: 6 }); button(k, S, y - .14, -1.9, { m: stud, r: .95 }); return S },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: BODYFOLDS, open: true }); shirtNeck(k, S, { m: shirt, stud: 'frame', low: 1.62 })
      foldCollar(k, S, [[1.78, .06], [2.1, .34], [2.32, .72], [2.38, 1.35], [2.38, 2.2], [2.38, PI]], [[1.66, .4], [1.78, .66], [2.06, .94], [2.21, 1.35], [2.24, 2.2], [2.25, PI]], { m, off: .09, h: .04 })
      pen(k, S, [[1.74, -.1], [.9, -.1], [0, -.1]], .04, { even: true }); seam(k, S, [[1.6, .1], [.9, .1], [0, .1]]); for (const y of [1.5, 1.0, .5]) button(k, S, y, 0, { m: stud, r: 1.1 })
      k.mirror(() => { pocket(k, S, [1.56, .3], [.2, 1.24], { m, flap: .22, point: 0, stud: null, h: .05 }); button(k, S, 1.36, .72, { m: stud, d: .09 }) })
      k.mirror(() => pen(k, S, [[1.8, 2.3], [1.0, 2.42], [.05, 2.45]], .03, { even: true })); return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .04, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.55, .75, .7, .3, .04, .1], [-.55, -.85, .7, -.3, .04, .1], [-.55, 2.7, .8, .2, .045, .1]] })
      pen(k, S, [[-.1, -.1], [-.5, -.1], [-long + .01, -.1]], .036, { even: true }); button(k, S, -.52, 0, { m: stud, r: 1.1 }); seam(k, S, [[.09 - long, .14], [.09 - long, PI], [.09 - long, 2 * PI - .14]]); return S
    },
  }
}
/** The trousers of the work suit, second pattern: a very large pocket with a straight flap outside on each hip and thigh. */
export const hbtTrousers = ({ m = 'main', web = 'trim', shoe = 'frame', stud = 'metal', y = .98, fat = .045, cord } = {}) => { const T = trousers({ m, fat, to: y - .06, puff: .07, boots: { m: shoe, cap: false, lace: 'ink' }, wear: leggings({ m: web, y, cord }) }); return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); pocket(k, S, [-.5, -1.66], [.7, 2.2], { m, flap: .24, point: 0, stud: null, h: .07 }); button(k, S, -.7, 1.45, { m: stud, d: .11 }); return S } } }

/** A pocket of the jump suit that bulges, in centimetres from the middle of its upper edge: a flap that is a little deeper at one side, a press stud near each lower corner, a pleat, and a rim of canvas around it (edge, null for none). */
export const bellows = (k, w, h, d, { m = 'main', stud = 'ink', flap = .42, edge = null } = {}) => {
  const x = w / 2, y = -h * flap; if (edge) plate(k, [[-x - .5, 0], [x + .5, 0], [x + .7, -h + 2.5], [x - 1.5, -h - .9], [-x + 1.5, -h - .9], [-x - .7, -h + 2.5]], 0, 1, edge, .2)
  sack(k, w, h, d, { m, e: 6, top: .95, low: .92, n: 12 }); plate(k, [[-x - .2, 1], [x + .2, 1], [x + .3, y + 1.6], [x * .2, y - 1], [-x - .3, y + .6]], d * .84, .8, m, .25); box(k, 0, (y - h) / 2 - .3, d * .98, .45, h + y - 2.6, .35, 'ink', 0)
  for (const [a, b] of [[-.68, 2.2], [.68, 2.9]]) snap(k, a * x, y + b, d * .84 + .8, { m: stud, r: .85 })
}
/**
 * The jump jacket of 1942 as riggers made it stronger for Normandy: two breast pockets that slant down to the middle, two straight ones below, all with bulging sides and two press studs, a cloth belt with a buckle, loops on the shoulders, a deep pleat in the back, cuffs with two press studs, canvas on the elbows and around the lower pockets.
 */
export const jumpJacket = ({ m = 'main', dark = 'panel', shirt = 'panel', stud = 'ink', fat = .05, long = 1.24, patchOn = null, flagOn = null } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (dark) { patch(k, S, [[-a + .42, -.8], [-a + .34, 0], [-a + .42, .8], [-a - .1, .8], [-a - .1, -.8]], dark, { id: s > 0 ? 61 : 62, d: .03, size: .3 }); pen(k, S, [[-a, -.8], [-a + .42, -.8], [-a + .42, .8], [-a, .8]], .026, { even: true, d: .035 }) } if (s > 0) patchOn?.(k, S); else flagOn?.(k, S); return S },
    fore(k, b, s, bent) {
      const S = A.fore(k, b, s, bent); if (dark) { patch(k, S, [[.1, -.85], [.1, .85], [-.42, .85], [-.56, .6], [-.56, -.6], [-.42, -.85]], dark, { id: s > 0 ? 61 : 62, d: .03, size: .3 }); pen(k, S, [[.06, .85], [-.42, .85], [-.56, .5], [-.56, -.5], [-.42, -.85], [.06, -.85]], .026, { even: true, d: .035 }) }
      const y = -b + .36; pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .03, { even: true, seg: 6 }); for (const h of [.09, .24]) button(k, S, y - h, -1.9, { m: stud, r: .8 }); return S
    },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: BODYFOLDS, open: true }); shirtNeck(k, S, { m: shirt })
      foldCollar(k, S, [[1.82, .08], [2.1, .36], [2.32, .74], [2.38, 1.35], [2.38, 2.2], [2.38, PI]], [[1.68, .42], [1.8, .7], [2.06, .96], [2.21, 1.35], [2.24, 2.2], [2.25, PI]], { m, off: .09, h: .04 })
      pen(k, S, [[1.8, -.1], [.9, -.1], [0, -.1]], .04, { even: true }); seam(k, S, [[1.7, .12], [.9, .12], [0, .12]]); loops(k, S, { m, stud })
      k.mirror(() => lay(k, S, 1.42, .66, () => bellows(k, 16.5, 17.5, 3.4, { m, stud }), { turn: .36 }))
      pen(k, S, [[2.0, PI], [1.0, PI], [0, PI]], .05, { even: true }); strap(k, S, [[.14, 0], [.14, PI], [.14, 2 * PI]], 4.6, { m, h: .5, d: .3, seg: 10 }); return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .07, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .04, .09, .6], [-.6, 2.5, .8, .25, .045, .1], [-.66, -2.4, .8, -.25, .045, .1], [-.95, .1, .7, .1, .03, .1]] })
      pen(k, S, [[-.1, -.1], [-.6, -.1], [-long + .01, -.1]], .036, { even: true }); pen(k, S, [[-.1, PI], [-.7, PI], [-long + .01, PI]], .04, { even: true }); k.mirror(() => lay(k, S, -.3, .78, () => bellows(k, 17.5, 17, 4, { m, stud, edge: dark }), { turn: .05 })); return S
    },
  }
}
/** The tall laced boots of the parachute troops: shafts with a row of laces, a cap over the toes. y: their upper end, from the knee. For trousers({ wear: jumpBoots() }). */
export const jumpBoots = ({ m = 'frame', y = 1.5, lace = 'ink' } = {}) => (k, b) => {
  const S = cloth(k, [[y - .16, 0, .33, .35, .38, 2], [y, 0, .355, .375, .41, 2], [y + .3, .0, .325, .345, .38, 2], [b - .22, .02, .285, .32, .32, 2], [b + .06, .05, .3, .42, .33, 2]], { m, n: 16, seg: 2, folds: [[-b + .24, 0, 1.6, .06, .035, .07], [-b + .34, PI, 1.4, .05, .03, .07]] })
  k.mirror(() => pen(k, S, [[-y, .4], [-b, .36]], .03, { even: true })); k.one(() => { const n = 7; for (let i = 0; i < n; i++) { const h = -y - .08 - i * (b - y - .1) / (n - 1); pen(k, S, [[h, -.36], [h - .03, 0], [h, .36]], .045, { m: lace, even: true, seg: 1, d: .03 }) } })
}
/** The jump trousers: a bulging pocket with two press studs outside on each thigh, tapes around the leg that hold it down, their ends loose, canvas on the knees, bloused over tall laced boots. dark: the canvas, null for none. knife: fn(k), the trench knife strapped to the right calf. */
export const jumpTrousers = ({ m = 'main', dark = 'panel', band = 'trim', boot: shoe = 'frame', y = 1.5, knife = null } = {}) => {
  const B = jumpBoots({ m: shoe, y }), T = trousers({ m, fat: .05, to: y - .04, puff: .07, boots: { m: shoe, lace: 'ink' }, wear(k, b, s, S) {
    if (dark && S) { patch(k, S, [[.24, -.95], [.24, .95], [-.62, .85], [-.7, 0], [-.62, -.85]], dark, { id: 63, d: .035, size: .3 }); pen(k, S, [[.2, .95], [-.62, .85], [-.7, 0], [-.62, -.85], [.2, -.95]], .028, { even: true, d: .04 }) } B(k, b); if (knife && s < 0) hang(k, S, -.55, 1.5, () => knife(k), { off: 1.2 })
  } })
  return { ...T, thigh(k, a, s) {
    const S = T.thigh(k, a, s); if (dark) { patch(k, S, [[-a + .62, -.85], [-a + .66, 0], [-a + .62, .85], [-a - .2, .95], [-a - .2, -.95]], dark, { id: 63, d: .035, size: .3 }); pen(k, S, [[-a, -.92], [-a + .62, -.85], [-a + .66, 0], [-a + .62, .85], [-a, .92]], .028, { even: true, d: .04 }) }
    lay(k, S, -.46, 1.35, () => bellows(k, 19, 24, 5.6, { m, flap: .32, edge: dark })); if (band) { strap(k, S, [[-1.0, 1.1], [-1.03, 0], [-1.0, -1.1], [-1.0, -PI], [-1.0, -4.0], [-1.0, -4.9]], 1.9, { m: band, h: .4, d: .3, seg: 3 }); lay(k, S, -1.0, 1.35, () => { k.at(0, 0, 6.2, () => k.box(9.5, 1.9, .5, { m: band, b: 0 })); k.at(3, 0, 6.6, () => { k.box(2.4, 2.2, 1.2, { m: band, b: .3 }); for (const q of [.3, -.12]) k.at(0, 0, .2, () => k.at(0, -5.5, 0, () => k.box(1.5, 11, .35, { m: band, b: 0 })), [0, 0, q]) }) }) } return S
  } }
}

// ================================================================ webbing and gear
/** The cartridge belt of 1923: ten pockets for clips, five on each side, each with a pointed flap and a snap, a web belt with two brass ends in front. n: 6 with { pw: 9.4, ph: 17, pd: 4 }: the belt of the BAR man. */
export function cartridgeBelt(k, S, { m = 'trim', n = 10, pw = 7.1, ph = 8.6, pd = 2.7, y = BELT, metal = 'metal' } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 6.4, { m, h: .5, d: .25, seg: 10 })
  lay(k, S, y, 0, () => { for (const s of [1, -1]) { box(k, s * 1.5, 0, 0, .9, 6.2, .9, metal, .1); box(k, s * 3.0, 0, 0, .8, 6.8, .7, metal, .1) } for (const q of [2.6, -2.6]) box(k, 0, q, 0, 3.4, .9, .9, metal, .1) }, { off: .7 })
  let L = 0, was = null; for (let i = 0; i <= 48; i++) { const p = S(S.to(y), i / 48 * 2 * PI); if (was) L += Math.hypot(...sub(p, was)); was = p } L /= CM
  const step = Math.min((pw + .35) / L, .4 / (n / 2 - 1))
  for (const s of [1, -1]) for (let i = 0; i < n / 2; i++) lay(k, S, y, around(S, y, s * ((5 + pw / 2) / L + i * step)), () => k.at(0, ph / 2 - .3, 0, () => {
    sack(k, pw - .2, ph, pd, { m, e: 5, top: .98, low: .94, n: 10 }); const w = pw / 2; plate(k, [[-w, .7], [w, .7], [w, -ph * .36], [0, -ph * .6], [-w, -ph * .36]], pd * .94, .6, m, .15); box(k, 0, .3, 0, pw - .2, .8, pd + .3, m, .15); snap(k, 0, -ph * .42, pd * .94 + .6, { m: metal, r: .85 })
  }), { off: .5 })
}
/** The hook of thick wire that carries a pouch in the eyelets of a belt. */
const wire = (k, m = 'metal') => { k.at(0, 1.6, .6, () => k.lathe([[0, -2.6], [.38, -2.6], [.38, 2.6], [0, 2.6]], { axis: 'x', n: 5, m })); for (const x of [-2.4, 2.4]) box(k, x, .6, .3, .7, 2.4, .7, m, 0) }
/** The water bottle in its cover of 1910, hooked to the belt: two flaps with a snap each, the dark cap above. at: where on the belt, .25 is the left hip, .5 the back (the manual: left rear). */
export const canteen = (k, S, { m = 'trim', at = .36, cap = 'ink', drop = .22 } = {}) => hang(k, S, BELT - drop, around(S, BELT, at), () => {
  wire(k); k.at(0, -1.4, 0, () => {
    k.at(0, 0, 0, () => sack(k, 14.2, 18, 8.6, { m, e: 2.5, top: .58, low: .82, n: 14 })); k.at(0, -.4, 4.3, () => { k.lathe([[2.3, -1.6], [2.3, 2.2], [2, 2.7], [0, 2.8]], { n: 10, m: cap }); k.lathe([[3.1, -1.8], [2.6, .2]], { n: 10, m: cap }) })
    k.mirror(() => { plate(k, [[.35, -.6], [3.6, -1], [5.4, -4.4], [5.2, -8.4], [3.4, -10], [1.2, -9.4], [.35, -6]], 8.0, .7, m, .15); snap(k, 3.2, -7.8, 8.7) }); plate(k, [[-.3, -9.6], [.3, -9.6], [.3, -17.6], [-.3, -17.6]], 8.2, .3, 'ink', 0)
  })
}, { off: .9 })
/** The bandage pouch of 1942 with its wide flap (the manual: right front). */
export const firstAid = (k, S, { m = 'trim', at = -.15, drop = .24, off = .9 } = {}) => hang(k, S, BELT - drop, around(S, BELT, at), () => { wire(k); k.at(0, -.6, 0, () => { sack(k, 11.6, 7.6, 3.4, { m, e: 6, top: .98, low: .94, n: 10 }); plate(k, [[-5.9, .6], [5.9, .6], [5.9, -2.6], [4, -4.8], [-4, -4.8], [-5.9, -2.6]], 3.2, .6, m, .15); snap(k, 0, -3.1, 3.8) }) }, { off })
/** The pistol belt of 1936: a web belt with three rows of eyelets and a flat buckle, for pouches on wire hooks. */
export function pistolBelt(k, S, { m = 'trim', y = BELT, metal = 'metal', n = 11 } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 5.8, { m, h: .5, d: .3, seg: 10 })
  k.one(() => { for (let i = 0; i < n * 2; i++) lay(k, S, y, around(S, y, (i < n ? 1 : -1) * (.045 + (i % n) * .4 / n)), () => { for (const q of [2, 0, -2]) k.at(0, q, 0, () => k.lathe([[.42, 0], [.3, .25], [0, .25]], { axis: 'z', n: 5, m: 'ink' })) }, { off: .8 }) })
  lay(k, S, y, 0, () => { plate(k, [[-3.6, -2.9], [3.6, -2.9], [3.6, 2.9], [-3.6, 2.9]], 0, .5, metal, .1); plate(k, [[-2.2, -1.7], [2.2, -1.7], [2.2, 1.7], [-2.2, 1.7]], .4, .4, m, 0); box(k, 0, 0, .6, 1, 4.6, .8, metal, .1) }, { off: .8 })
}
/** The case for three long magazines of the .45 submachine gun: a plain canvas bag with a rounded flap and one snap, on the belt. */
export const smgCase = (k, S, { m = 'rubber', at = .13, h = 26 } = {}) => hang(k, S, BELT + .16, around(S, BELT, at), () => { sack(k, 13.4, h, 6.4, { m, e: 5, top: .96, low: .96, n: 12 }); plate(k, [[-6.8, .7], [6.8, .7], [6.8, -5], [4, -7.6], [-4, -7.6], [-6.8, -5]], 6.2, .7, m, .15); snap(k, 0, -5.8, 6.9, { r: 1.2 }) }, { off: 1.0 })
/** The pouch of the wire cutters of 1938: narrow, with a pointed flap, on the belt. */
export const cutterPouch = (k, S, { m = 'trim', at = -.25 } = {}) => hang(k, S, BELT - .16, around(S, BELT, at), () => { wire(k); k.at(0, -.6, 0, () => { sack(k, 9, 21, 3.6, { m, e: 5, top: .98, low: .8, n: 10 }); plate(k, [[-4.7, .6], [4.7, .6], [4.7, -3.4], [0, -7], [-4.7, -3.4]], 3.5, .6, m, .15); snap(k, 0, -4.6, 4.1) }) }, { off: .9 })
/** The hand axe of 1910, its head in a canvas cover on the belt, the handle down. */
export const handAxe = (k, S, { m = 'trim', at = -.36, wood = 'frame' } = {}) => hang(k, S, BELT - .16, around(S, BELT, at), () => { wire(k); k.at(0, -1, 0, () => {
  plate(k, [[-4.6, 0], [4.8, 0], [7.4, 1], [7.8, -9.4], [4.4, -8], [-4.6, -8]], .4, 3.4, m, .4); plate(k, [[-1.4, .4], [2.6, .4], [2.6, -6.6], [.6, -8.2], [-1.4, -6.6]], 3.7, .5, m, .1); snap(k, .6, -5.4, 4.2); k.at(-1.2, 0, 2, () => k.tube([[0, -7, 0], [.3, -18, 0], [-.4, -27, 0], [.6, -34, 0]], 1.35, { m: wood, n: 7, step: 2 }))
}) }, { off: .9 })
/** A canvas bag for charges with a wide flap and two tabs, slung over the right shoulder to the left hip (flip: the other way). T: the trunk, for its strap. */
export const chargeBag = (k, S, { m = 'trim', at = .27, w = 27, h = 25, d = 9 } = {}) => hang(k, S, BELT - .06, around(S, BELT, at), () => {
  sack(k, w, h, d, { m, e: 5, top: .96, low: .95, n: 14 }); plate(k, [[-w / 2 - .4, .8], [w / 2 + .4, .8], [w / 2 + .4, -h * .5], [w / 2 - 2, -h * .58], [-w / 2 + 2, -h * .58], [-w / 2 - .4, -h * .5]], d * .92, .8, m, .25); k.at(0, .2, d * .46, () => k.box(w * .95, 1.5, d * .92, { m, b: .5 }))
  for (const x of [-w * .25, w * .25]) { box(k, x, -h * .55, d + .5, 2.4, h * .34, .6, m, .1); box(k, x, -h * .68, d + .8, 3.4, 2.4, .7, 'metal', .1) }
}, { off: 2.2 })
/** The web sling of a bag, from the right shoulder to the left hip in front and behind. flip: the other way. */
export const slingStrap = (k, S, { m = 'trim', w = 3.8, d = .9, flip = false } = {}) => { const f = flip ? 1 : -1; strap(k, S, [[2.24, 1.36 * f], [1.86, .84 * f], [1.36, .34 * f], [.78, -.3 * f], [.3, -.95 * f], [.0, -1.5 * f]], w, { m, h: .45, d, seg: 4 }); strap(k, S, [[2.24, 1.36 * f], [1.9, 2.3 * f], [1.2, PI * f], [.5, 4.0 * f], [.0, 4.72 * f]], w, { m, h: .45, d, seg: 4 }) }
/** The web suspenders of 1936, which carry the belt: wide over the shoulders, narrow with a buckle in front, crossed behind. */
export function suspenders(k, S, { m = 'trim', x = .5 } = {}) {
  k.mirror(() => {
    strap(k, S, [[.06, x * .96], [.5, x], [1.0, x + .02]], 2.6, { m, h: .5, d: .5, seg: 3 }); strap(k, S, [[.95, x + .02], [1.5, x * 1.2], [1.95, x * 1.7], [2.22, 1.42], [2.0, 2.2], [1.6, 2.62], [1.0, PI - .02]], 4.8, { m, h: .5, d: .6, seg: 3 }); strap(k, S, [[1.0, PI], [.5, PI + .22], [.05, PI + .4]], 2.6, { m, h: .5, d: .5, seg: 3 })
    lay(k, S, .95, x + .02, () => { box(k, 0, 1.5, 0, 5.8, .8, 1, 'metal', 0); box(k, 0, -1.5, 0, 4.4, .8, 1, 'metal', 0); for (const q of [1, -1]) box(k, q * 2.4, 0, 0, .8, 3.4, 1, 'metal', 0) }, { off: .7 })
  })
}
/** The pouch for two magazines of the carbine, on the belt: a rounded flap with one snap. */
export const carbinePouch = (k, S, { m = 'trim', at = .1 } = {}) => hang(k, S, BELT + .3, around(S, BELT, at), () => { sack(k, 9.2, 11.6, 4, { m, e: 5, top: .98, low: .94, n: 10 }); plate(k, [[-4.8, .7], [4.8, .7], [4.8, -4.6], [2.8, -6.8], [-2.8, -6.8], [-4.8, -4.6]], 3.8, .7, m, .15); snap(k, 0, -5.2, 4.5) }, { off: 1.0 })
/** The field bag of 1936, the musette of the airborne: a square canvas bag, a flap with two web tabs and buckles, on the back or at the hip. In centimetres from the middle of its upper edge. */
export const fieldBag = (k, { m = 'trim' } = {}) => { sack(k, 29, 27, 10, { m, e: 7, top: .97, low: .96, n: 14 }); k.at(0, .2, 5, () => k.box(28.4, 1.4, 10, { m, b: .4 })); plate(k, [[-14.8, .9], [14.8, .9], [15, -13], [13, -15.4], [-13, -15.4], [-15, -13]], 9.6, .8, m, .25); k.mirror(() => { box(k, 8.4, -12.5, 10.4, 2.6, 15, .5, m, 0); box(k, 8.4, -16.4, 10.8, 3.8, 2.6, .8, 'metal', .1); box(k, 12.8, .8, 4.4, 2.6, 2.8, 1, 'metal', .1) }) }
/** A coil of thin rope tied in its middle, as it hung at the belt of a parachutist: n turns. */
export const ropeCoil = (k, { m = 'trim', n = 4, l = 22 } = {}) => { k.one(() => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * 2.1, -l / 2, 2 + (i % 2) * 1.1, () => k.tube(Array.from({ length: 9 }, (_, j) => { const a = j / 8 * 2 * PI; return [Math.sin(a) * 1.5, Math.cos(a) * l * .5, Math.sin(a) * 1.8 + 1] }), .85, { m, n: 5, step: 1 })) }); k.at(0, -l * .42, 3, () => k.box(n * 2.2 + 1.4, 3, 5.4, { m, b: .7 })) }
/** The T-handled shovel of 1910 in its web cover, hung on the belt by a wire hook, the handle down. */
export const shovel1910 = (k, { m = 'trim', wood = 'frame' } = {}) => {
  plate(k, [[-3, 2], [3, 2], [8.6, 0], [9.2, -11], [7, -18], [2.6, -21.4], [-2.6, -21.4], [-7, -18], [-9.2, -11], [-8.6, 0]], 0, 2.2, m, .5); plate(k, [[-9.3, -4], [9.3, -4], [9.4, -7], [-9.4, -7]], 2, .5, m, 0); box(k, 0, -5.5, 2.4, 3.4, 2.4, .8, 'metal', .1)
  k.at(0, 0, 1.4, () => { k.lathe([[1.5, -45], [1.5, -19]], { n: 9, m: wood }); k.at(-5.6, -45.6, 0, () => k.lathe([[0, 0], [1.5, .3], [1.75, 5.6], [1.5, 10.9], [0, 11.2]], { axis: 'x', n: 9, m: wood })) })
}
/** The trench knife M3 in its scabbard with two thongs for the leg, in centimetres: the guard at y = 0, the grip of leather rings up. */
export const trenchKnife = (k, { m = 'rubber', grip = 'frame', steel = 'metal' } = {}) => { plate(k, [[-1.8, .4], [1.8, .4], [1.8, -14], [.6, -18.6], [-.6, -18.6], [-1.8, -14]], .3, 1.6, m, .3); box(k, 0, .8, .2, 5.4, .8, 2, steel, .1); k.at(0, 1, 1.2, () => k.lathe([[1.35, 0], [1.6, 5], [1.3, 9.6]], { n: 8, m: grip })); k.at(0, 10.6, 1.2, () => k.lathe([[0, .9], [1.5, .8], [1.5, 0]].reverse(), { n: 8, m: steel })); for (const y of [-3, -13]) box(k, 0, y, 0, 5, 1.2, 2.3, grip, .1) }
/** The leather holster of 1916 for the .45 pistol, on the belt: a long flap with a stud, narrow below. */
export const holster = (k, S, { m = 'frame', at = -.24 } = {}) => hang(k, S, BELT - .14, around(S, BELT, at), () => { wire(k); k.at(0, -.4, 0, () => { plate(k, [[-6.2, 0], [5.2, 0], [5.6, -9], [2.4, -16], [1.8, -25], [0, -27], [-3.4, -26], [-4.2, -16], [-6.4, -9]], .3, 3.6, m, .8); plate(k, [[-6.5, .9], [5.5, .9], [5.9, -8], [3.4, -12.6], [-.4, -14.4], [-4, -12.6], [-6.8, -8]], 3.6, .7, m, .3); snap(k, -.4, -12, 4.3, { m: 'metal', r: .8 }); box(k, -.6, -20, 3.4, 6.4, 1.2, .6, m, 0) }) }, { off: .9 })
/** The small web pouch for two magazines of the pistol. */
export const pistolPouch = (k, S, { m = 'trim', at = .12 } = {}) => hang(k, S, BELT + .26, around(S, BELT, at), () => { sack(k, 9.4, 12, 2.8, { m, e: 5, top: .98, low: .94, n: 10 }); plate(k, [[-4.9, .7], [4.9, .7], [4.9, -4], [2.6, -6], [-2.6, -6], [-4.9, -4]], 2.7, .6, m, .15); snap(k, 0, -4.6, 3.3) }, { off: 1.0 })
/** The bag of the assault gas mask M7 by itself, black rubber cloth, its mouth rolled shut and clipped: at a place of hang(). */
export const assaultMask = (k, { m = 'metal', web = 'trim' } = {}) => { sack(k, 28, 28, 8, { m, e: 5, top: .9, low: .94, n: 14 }); k.at(0, .4, 4.2, () => k.lathe([[0, -14], [2.2, -13.8], [2.5, 0], [2.2, 13.8], [0, 14]], { axis: 'x', n: 8, m })); for (const x of [-9.5, 9.5]) { box(k, x, -.8, 5.4, 2.4, 5, 2.6, web, .2); box(k, x, -3.2, 7.6, 2.8, 1.2, .8, 'metal', .1) } pleat(k, [[-12, -6], [-7, -9.4], [-2, -10.4]], 8.2); pleat(k, [[3, -5.6], [7, -8.6]], 8.2); pleat(k, [[4, -20], [9, -17.4], [12, -13]], 8.4) }
/** The bag of the assault gas mask M7, high on the breast; a web strap around the neck and one around the body hold it. */
export function maskBag(k, S, { m = 'metal', web = 'trim', at = .04, y = 1.5 } = {}) {
  k.mirror(() => strap(k, S, [[y - .1, .56], [1.86, .66], [2.2, 1.2], [2.3, 2.0], [2.3, PI]], 3.2, { m: web, h: .4, d: .9, seg: 3 })); strap(k, S, [[y - .95, .5], [y - .98, PI], [y - .95, 2 * PI - .5]], 3.2, { m: web, h: .4, d: 1.1, seg: 8 })
  hang(k, S, y, at, () => assaultMask(k, { m, web }), { off: 1.4 })
}
/** A crease on a bag, as a thin dark line. pts: [x, y] in centimetres, z: how far out. */
const pleat = (k, pts, z) => k.one(() => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; k.at((a + c) / 2, (b + d) / 2, z, () => k.box(Math.hypot(c - a, d - b), .45, .4, { m: 'ink', b: 0 }), [0, 0, Math.atan2(d - b, c - a)]) } })
/** The short bayonet M1 (or the long one of 1942) in its olive scabbard, in centimetres: the guard at y = 0, the grip up. The ring looks to +X. */
export const bayonet = (k, { m = 'rubber', grip = 'ink', steel = 'metal', l = 27 } = {}) => {
  plate(k, [[-1.7, -.6], [1.7, -.6], [1.6, -l + 3], [.6, -l], [-.6, -l], [-1.6, -l + 3]], .4, 1.7, m, .3); box(k, 0, -1.6, .2, 4, 2.6, 2.2, steel, .2); box(k, .6, .2, .5, 6.2, .8, 1.6, steel, .1); plate(k, [[-1.5, .6], [1.5, .6], [1.6, 5], [1.35, 9.6], [-1.35, 9.6], [-1.4, 4]], .2, 2.3, grip, .5); box(k, 0, 10.4, .3, 3, 1.8, 2.1, steel, .3)
}
/**
 * The haversack of 1928, packed light: narrow and long, a flap with bound edges that comes down over it, on the flap the round-edged pouch of the meat can with its own flap and snap. shovel: the T-handled one in its carrier, hung from the flap, its handle down. blade: the bayonet at the left side, its grip at the shoulder.
 */
export const haversack = (k, S, { m = 'trim', shovel = true, blade = true, wood = 'frame', y = 1.88 } = {}) => hang(k, S, y, PI, () => {
  sack(k, 27, 37, 8.6, { m, top: .92, low: .82, n: 14 }); k.at(0, .1, 4.2, () => k.box(25, 1.6, 8.4, { m, b: .5 }))
  plate(k, [[-12.6, .8], [12.6, .8], [13.4, -8], [13.4, -25], [11, -28.4], [-11, -28.4], [-13.4, -25], [-13.4, -8]], 8.4, .8, m, .25)
  // the straps that bind the sides
  for (const s of [1, -1]) for (const h of [-9, -20]) { box(k, s * 13.0, h, 1.6, 1.1, 2.4, 7, m, 0); box(k, s * 13.4, h, 4.0, 1.2, 3.4, 1.6, 'metal', .1) }
  k.at(0, -2.4, 9, () => { sack(k, 18.4, 17, 4, { m, e: 5, top: .98, low: .9, n: 12 }); plate(k, [[-9.8, .7], [9.8, .7], [9.8, -5.2], [7.4, -7.4], [2.2, -9], [-2.2, -9], [-7.4, -7.4], [-9.8, -5.2]], 3.9, .7, m, .2); snap(k, 0, -7, 4.6, { r: 1.2 }) })
  if (shovel) k.at(0, -20.5, 9.8, () => k.at(0, 0, 0, () => shovel1910(k, { m, wood }), [.05, 0, 0]))
  if (blade) k.at(-14.6, -5, 3.6, () => k.at(0, 0, 0, () => bayonet(k), [0, -PI / 2 + .25, .03]))
}, { off: 1 })
/** The straps of the haversack: over the shoulders, down the breast to the belt, a buckle on each, and a second strap that runs back under the arm. S: the trunk. */
export function packStraps(k, S, { m = 'trim', x = .56, w = 4.4, side = true } = {}) {
  k.mirror(() => {
    strap(k, S, [[.06, x * .94], [.9, x], [1.7, x * 1.25], [2.2, 1.45], [2.0, 2.2], [1.72, 2.66]], w, { m, h: .5, d: .7, seg: 3 }); if (side) strap(k, S, [[.98, x + .06], [.72, 1.2], [.42, 1.9], [.26, 2.5]], 2.4, { m, h: .45, d: .6, seg: 3 })
    lay(k, S, .98, x, () => { box(k, 0, 1.7, 0, w + 1.4, .7, 1, 'metal', 0); box(k, 0, -1.7, 0, w + 1.4, .7, 1, 'metal', 0); for (const s of [1, -1]) box(k, s * (w / 2 + .5), 0, 0, .7, 3.6, 1, 'metal', 0) }, { off: .8 })
  })
}
/** A cotton bandolier for the rifle: six pockets with a clip each on a thin strap, from his left shoulder to his right hip. flip: the other way. d: how far off the cloth. */
export function bandolier(k, S, { m = 'trim', flip = false, d = 1.2, pw = 7.4, ph = 11 } = {}) {
  const f = flip ? -1 : 1, P = [[2.24, 1.4 * f], [1.86, .86 * f], [1.36, .36 * f], [.78, -.24 * f], [.3, -.9 * f], [.1, -1.6 * f]], B = [[2.24, 1.4 * f], [1.9, 2.3 * f], [1.2, PI * f], [.5, 4.0 * f], [.1, 4.68 * f]]
  strap(k, S, B, 2.4, { m, h: .35, d, seg: 3 }); strap(k, S, [[2.24, 1.4 * f], [2.0, 1.05 * f], [1.86, .86 * f]], 2.4, { m, h: .35, d, seg: 3 })
  along(k, S, P, 6, (_, i) => k.at(0, 0, 0, () => { sack(k, ph, pw, 2.2, { m, e: 4, top: .94, low: .94, n: 10 }); box(k, 0, -pw + .5, .6, ph, .5, 1.7, 'ink', 0) }, [0, 0, (i % 2 ? .05 : -.05)]), { d: d - .2, from: .2, to: .97 })
}
/** The fragmentation grenade Mk 2 in centimetres, its middle at 0: deep blocks, the lever down its side, the ring. m: its body, top: the fuze. */
export const mk2 = (k, { m = 'rubber', top = 'metal' } = {}) => {
  k.lathe([[0, -4.5], [1.5, -4.4], [2.5, -3], [2.9, -.6], [2.8, 1.2], [2.1, 3.2], [1.3, 4]], { n: 10, m, soft: true }); k.one(() => { for (const y of [-2.7, -1, .7, 2.3]) { const r = 2.95 - ((y + .4) * .36) ** 2 * .55; k.lathe([[r - .15, y - .22], [r + .1, y], [r - .15, y + .22]], { n: 10, m: 'ink' }) } })
  k.lathe([[1.3, 3.8], [1.4, 5.6], [0, 5.8]], { n: 8, m: top }); k.tube([[.2, 6.1, 0], [2.3, 5.9, 0], [3.5, 3, 0], [3.7, -1.4, 0]], .5, { m: top, n: 5, step: 2 }); k.at(-1.6, 5, 1.2, () => k.lathe([[1.1, -.2], [1.5, 0], [1.1, .2]], { axis: 'z', n: 10, m: top }))
}

// ================================================================ badges for the left shoulder: patchOn of a jacket. S is the upper arm
/** The Fourth Infantry Division: four green ivy leaves on a square of khaki that stands on its corner. */
export const ivy = (k, S, { cloth: c = 'trim', leaf = 'rubber', y = -.42, v = -PI / 2 } = {}) => lay(k, S, y, v, () => {
  plate(k, [[0, 4.6], [4.6, 0], [0, -4.6], [-4.6, 0]], 0, .35, c, 0); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, .34, () => k.plate([[0, -.3], [1.0, -1.1], [.8, -2.2], [1.1, -2.6], [0, -4.0], [-1.1, -2.6], [-.8, -2.2], [-1.0, -1.1]].map(([a, b]) => [a, b]), .2, { m: leaf, b: 0 }), [PI / 2, 0, i * PI / 2]) })
}, { off: .3 })
/** The 82nd Airborne Division: two white letters A in a blue disc on a red square, the blue tab above. */
export const allAmerican = (k, S, { red = 'glow', blue = 'metal', white = 'glass', y = -.4, v = -PI / 2 } = {}) => lay(k, S, y, v, () => {
  k.box(6.6, 6.8, .4, { m: red, b: 0 }); k.at(0, -.1, .2, () => k.lathe([[2.75, 0], [2.75, .2], [0, .2]], { axis: 'z', n: 16, m: blue })); k.one(() => { for (const s of [1, -1]) { k.at(s * .32, -.1, .5, () => k.box(.42, 3.7, .2, { m: white, b: 0 })); k.at(s * 1.75, -.75, .5, () => k.box(.42, 2.2, .2, { m: white, b: 0 })); k.at(s * 1.4, 1, .5, () => k.box(.45, 1.7, .2, { m: white, b: 0 }), [0, 0, s * .75]); k.at(s * 1, -.3, .5, () => k.box(1.3, .42, .2, { m: white, b: 0 })) } })
  k.at(0, 4.7, 0, () => k.box(6.4, 2, .4, { m: blue, b: 0 })); k.one(() => { for (let i = 0; i < 8; i++) k.at((i - 3.5) * .72, 4.7, .3, () => k.box(.36, 1.0, .2, { m: white, b: 0 })) })
}, { off: .5 })
/** The flag of the landing on the right sleeve S, its stars to the rear, as it was then (never turned around as today). The right arm is drawn as the mirror of the left: rear -1 for a left sleeve. red, white, blue: its slots. */
export const sleeveFlag = (k, S, { red = 'glow', white = 'glass', blue = 'metal', y = -.6, v = -PI / 2, rear = 1 } = {}) => lay(k, S, y, v, () => { k.box(11, 7.6, .4, { m: white, b: 0 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 3.3 - i * 2.2, .22, () => k.box(11, 1.05, .2, { m: red, b: 0 })) }); k.at(3.1 * rear, 1.7, .4, () => k.box(4.8, 4.2, .3, { m: blue, b: 0 })) }, { off: .5 })
/** The blue diamond of the Rangers with its gold edge, and below it the one chevron of a private first class (stripe: false leaves it out). */
export const rangers = (k, S, { blue = 'metal', gold = 'trim', white = 'glass', stripe = true, y = -.36, v = -PI / 2 } = {}) => {
  lay(k, S, y, v, () => { const d = (a, b, z, h, m) => plate(k, [[-a, 0], [0, -b], [a, 0], [0, b]], z, h, m, 0); d(5.6, 3.5, 0, .4, gold); d(4.8, 2.9, .3, .3, blue); k.one(() => { for (let i = 0; i < 7; i++) k.at((i - 3) * 1.02, 0, .7, () => k.box(.5, 1.1, .2, { m: white, b: 0 })) }) }, { off: .5 })
  if (stripe) lay(k, S, y - .48, v, () => { plate(k, [[-4.2, -2.6], [0, .6], [4.2, -2.6], [4.2, -.4], [0, 2.9], [-4.2, -.4]], 0, .35, 'ink', 0); plate(k, [[-3.7, -1.8], [0, 1.1], [3.7, -1.8], [3.7, -.8], [0, 2.1], [-3.7, -.8]], .3, .25, gold, 0) }, { off: .5 })
}
