// The lorries of the German army and what was built on them: the Opel Blitz, the armoured Maultier with its rockets, and the heavy tracked carrier sWS.
// EVERYTHING HERE IS IN METRES inside real(k, ...): +X is the LEFT side, +Z the front, y = 0 the ground. Colours: main = dark yellow, panel and trim = camouflage (trim is also wood), metal = canvas.
import { Kit, SLOTS, rect } from '../../shape.js'
import { cross, sub, unit } from '../../forms.js'
import { begin, gear, notek, patches } from './armour.js'
import { mark } from './marks.js'
import { husk } from './de-kubelwagen.js'
import { M, axle, beam, bent, bow, box, brick, chassis, dashboard, headlamp, kit, leafSpring, mg42, painted, panel, pipe, plain, put, real, rivets, roll, seam, seat, steeringWheel, tire, widthRod, windscreen } from './rolling.js'
import { pane } from './uk-command-truck.js'
import { serial } from './uk-cromwell.js'

export const models = {}
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** Dark yellow with olive green and red-brown; the canvas is in the slot metal. */
const DE = { main: '#c0a566', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#7f7f63', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }

// ---------------------------------------------------------------- small helpers
const PROBE = []; for (let i = 0; i <= 3; i++) for (let j = 0; i + j <= 3; j++) PROBE.push([i / 3, j / 3, 1 - (i + j) / 3])
const flatTri = (a, b, c) => { const [x, y, z] = cross(sub(b, a), sub(c, a)); return x * x + y * y + z * z < 1e-18 }
/** Draws without the empty triangles that a turned shape leaves on its axis: the same picture for fewer of them. */
export const lean = (k, fn) => { if (Object.getOwnPropertyDescriptor(k, 'tri')) return fn(); const draw = Kit.prototype.tri; k.tri = (a, b, c, ...o) => { if (!flatTri(a, b, c)) draw.call(k, a, b, c, ...o) }; try { return fn() } finally { delete k.tri } }
/** Camouflage with a smooth outline over round sheet metal, drawn inside real(): where a face lies wholly in one colour it stays one face, so it costs little. camo: patches(), bands(). Small parts take one colour. */
export function spray(k, camo, fn) {
  if (!camo.length) return lean(k, () => fn(k))
  const main = SLOTS.indexOf('main'), draw = Kit.prototype.tri, place = p => { const m = k.m.elements; return [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]) }, mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), half = (a, b, t) => ({ p: mix(a.p, b.p, t), n: mix(a.n, b.n, t), q: mix(a.q, b.q, t) })
  const put = (P, l, h) => { const up = P.map(v => { const n = unit(v.n); return v.p.map((x, i) => x + n[i] * h) }); k.s = SLOTS.indexOf(l.m); for (let i = 1; i + 1 < P.length; i++) draw.call(k, up[0], up[i], up[i + 1], [P[0].n, P[i].n, P[i + 1].n], undefined, 0) }
  const lay = (T, l, h, deep) => {
    let on = 0; for (const c of PROBE) if (l.f(...[0, 1, 2].map(i => T[0].q[i] * c[0] + T[1].q[i] * c[1] + T[2].q[i] * c[2])) > 0) on++
    const L = [0, 1, 2].map(i => Math.hypot(...sub(T[i].q, T[(i + 1) % 3].q))), m = Math.max(...L); if (m < l.grain * 2.4) { if (!on) return; if (on === PROBE.length) return put(T, l, h) }
    if (m > .55 && deep < 9) { const i = L.indexOf(m), [a, b, c] = [T[i], T[(i + 1) % 3], T[(i + 2) % 3]], o = half(a, b, .5); lay([a, o, c], l, h, deep + 1); return lay([o, b, c], l, h, deep + 1) }
    const d = T.map(v => l.f(...v.q)), P = []; T.forEach((v, j) => { const o = (j + 1) % 3; if (d[j] > 0) P.push(v); if (d[j] > 0 !== d[o] > 0) P.push(half(v, T[o], d[j] / (d[j] - d[o]))) }); if (P.length > 2) put(P, l, h)
  }
  const within = (T, l, n) => { for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) if (!(l.f(...[0, 1, 2].map(q => (T[0].q[q] * i + T[1].q[q] * j + T[2].q[q] * (n - i - j)) / n)) > 0)) return false; return true }
  k.tri = (a, b, c, n, ink, hi = 0) => {
    if (flatTri(a, b, c)) return; if (k.s !== main || hi) return draw.call(k, a, b, c, n, ink, hi)
    const f = n ?? cross(sub(b, a), sub(c, a))
    const N = Array.isArray(f[0]) ? f : [f, f, f], T = [a, b, c].map((p, i) => ({ p, n: N[i], q: place(p) })), e = [0, 1, 2].map(i => Math.hypot(...sub(T[i].q, T[(i + 1) % 3].q)))
    const long = Math.max(...e), thin = Math.hypot(...cross(sub(T[1].q, T[0].q), sub(T[2].q, T[0].q))) / long < .04, big = thin ? Math.min(long, .2) : long, q = [0, 1, 2].map(i => (T[0].q[i] + T[1].q[i] + T[2].q[i]) / 3)
    // a face that lies wholly in one patch takes its colour; only a face on the edge of a patch gets it laid on
    const from = camo.findLastIndex(l => (big < .22 ? l.f(...q) > 0 : within(T, l, Math.max(3, Math.ceil(big / l.grain * 1.25)))))
    if (from >= 0) k.s = SLOTS.indexOf(camo[from].m); draw.call(k, a, b, c, n, ink, hi)
    if (big >= .22 && N[0][1] / (Math.hypot(...N[0]) || 1) > -.7) camo.forEach((l, i) => { if (i > from) lay(T, l, .004 * (i + 1) / Math.hypot(...k.m.elements.slice(0, 3)), 0) }); k.s = main
  }
  try { fn(k) } finally { delete k.tri }
}
/** Small rivets in a row from a to b on a surface that looks along n: four faces each. */
export const dots = (k, a, b, count, n, r = .013) => k.one(() => { for (let i = 0; i < count; i++) put(k, a.map((v, j) => v + (b[j] - v) * (count > 1 ? i / (count - 1) : 0)), n, () => { begin(k); const P = [[r, 0, 0], [0, 0, -r], [-r, 0, 0], [0, 0, r]]; P.forEach((p, j) => k.tri(p, P[(j + 1) % 4], [0, r * .8, 0], [0, 1, 0])) }) })
/** Rounds the corners of a flat outline [[x, y]...] by r (one for all, or a list). */
export const rounded = (P, r, n = 3) => P.flatMap((p, i) => {
  const q = Array.isArray(r) ? r[i] : r, a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; if (!q) return [p]
  const to = (c, d) => { const v = [c[0] - p[0], c[1] - p[1]], l = Math.hypot(...v); return [p[0] + v[0] / l * d, p[1] + v[1] / l * d] }, s = to(a, q), e = to(b, q)
  return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, u = 1 - t; return [u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]] })
})
/** A long closed outline seen from above with round corners: from the back b to the front f, w half as wide, r its front and rb its rear corners. It starts in the middle of the back. */
const loopOf = (b, f, w, r, rb = r) => { const o = [[0, b]]; for (const [x, z, a, q] of [[w, b, PI, rb], [w, f, PI / 2, r], [-w, f, 0, r], [-w, b, -PI / 2, rb]]) for (let i = 0; i <= 4; i++) { const t = a - i / 4 * PI / 2; o.push([x - Math.sign(x) * q + Math.sin(t) * q, z - (z === f ? 1 : -1) * q + Math.cos(t) * q]) } return [...o, [0, b]] }
/** A German number plate: black on white, with its rim. two: in two lines, as at the back. of: WH for the army, WL for the air force. */
export function plateWH(k, no, { w = .5, h = .1, two = false, of = 'WH' } = {}) {
  box(k, w, .012, h, { m: 'accent', b: .002 }); const id = k.piece; k.one(() => { for (const s of [1, -1]) { k.at(0, .007, s * (h / 2 - .005), () => brick(k, w, .003, .008, { m: 'ink', low: false })); k.at(s * (w / 2 - .004), .007, 0, () => brick(k, .008, .003, h, { m: 'ink', low: false })) } })
  if (two) { k.at(0, .006, h * .22, () => letters(k, of, h * .32, id)); k.at(0, .006, -h * .2, () => letters(k, no, h * .32, id)) } else k.at(0, .006, 0, () => letters(k, of + '-' + no, h * .62, id))
}
/** Black letters and figures for plates. */
function letters(k, text, h, on) {
  const all = [...text], step = h * .775, W = all.length * step, way = k.m.determinant() < 0 ? -1 : 1, bar = h * .16
  all.forEach((c, i) => { const x = (W / 2 - (i + .5) * step) * way; if (c === 'W') k.at(x, .008, 0, () => k.one(() => { for (const [a, b] of [[-.5, -.22], [-.22, 0], [0, .22], [.22, .5]]) { const up = a === -.5 || a === 0, p = [a * h * .62, up ? h / 2 : -h / 2], q = [b * h * .62, up ? -h / 2 : h / 2]; if (a === 0) { p[1] = h * .3; p[0] = 0; q[1] = -h / 2 } if (b === 0) q[1] = h * .3; if (a === 0) q[0] = b * h * .62; strip(k, p, q, bar * .8) } })); else if (c === '-') k.at(x, .008, 0, () => k.one(() => strip(k, [-h * .18, 0], [h * .18, 0], bar))); else k.at(x, 0, 0, () => serial(k, c, h, { m: 'ink', on })) })
}
const strip = (k, [x0, z0], [x1, z1], w) => { const d = Math.hypot(x1 - x0, z1 - z0), e = [(x1 - x0) / d * w / 2, (z1 - z0) / d * w / 2]; panel(k, [[x0 - e[1], 0, z0 + e[0]], [x1 - e[1], 0, z1 + e[0]], [x1 + e[1], 0, z1 - e[0]], [x0 + e[1], 0, z0 - e[0]]], { out: [0, 1, 0], th: .002, m: 'ink', inner: null }) }

// ================================================================ the Opel Blitz 3,6-36 S. z of its axles
const F = 2.25, A = -1.35
/** The wheel of the three-ton Opel, 190-20: a disc that bulges out in front (behind, the outer one of two is turned in) with eight round openings near the rim, eight nuts, and in front a cap with one nut in the middle of a flange, for its front wheels are not driven. */
export const blitzWheel = ({ rear = false, tread = 'block', bare = false, lugs = 22 } = {}) => (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .6, rim = [[q, h * .5], [q * 1.05, h * .84], [q * .98, h * .9], [q * .93, h * .76], [q * .9, h * .1]]; tire(k, r, w, { tread, rim: .59, n: lugs }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame', n: 18 }); if (bare) return
  const D = rear ? [[q * .88, h * .0], [q * .64, -h * .42], [q * .46, -h * .44], [q * .34, -h * .42], [q * .3, h * .3], [q * .24, h * .42], [0, h * .44]] : [[q * .88, h * .06], [q * .66, h * .58], [q * .52, h * .72], [q * .4, h * .74], [q * .385, h * .84], [q * .34, h * .84], [q * .32, h * .72], [q * .19, h * .76], [q * .175, h * 1.12], [q * .15, h * 1.18], [0, h * 1.18]]
  lx(k, [...rim, ...D], { m: 'main', hi: [1] }); const [[ra, xa], [rb, xb]] = D, n = [ra - rb, 0, 0].map((_, i) => (i ? 0 : ra - rb)), s = xb - xa, l = Math.hypot(s, ra - rb)
  k.one(() => ring(8, a => { const m = (ra + rb) / 2, nx = (ra - rb) / l, nr = s / l; put(k, [(xa + xb) / 2 + nx * .003, Math.cos(a) * m + Math.cos(a) * nr * .003, Math.sin(a) * m + Math.sin(a) * nr * .003], [nx, Math.cos(a) * nr, Math.sin(a) * nr], () => k.at(0, 0, 0, () => k.lathe([[1, 0], [0, 0]], { n: 12, m: 'ink' }), [0, 0, 0], [q * .155, 1, q * .12]), [0, -Math.sin(a), Math.cos(a)]) }))
  k.one(() => ring(8, a => k.at(rear ? -h * .44 : h * .7, Math.cos(a) * q * .5, Math.sin(a) * q * .5, () => lx(k, [[r * .036, 0], [r * .034, r * .045], [r * .02, r * .055], [0, r * .055]], { n: 6, m: 'metal' })), PI / 8)); if (!rear) lx(k, [[q * .105, h * 1.17], [q * .1, h * 1.36], [0, h * 1.38]], { n: 6, m: 'metal' })
})
/** Half the width of the body at z: narrow at the radiator, wide at the cab. */
const bonnet = z => .4 + (F + .467 - z) * .281, grilleZ = y => F + .707 - (y - .63) * .109, jointZ = y => F + .567 - (y - .67) * .125
/** Everything of the Opel from the bumper to the back of its cab: grille, bonnet, fenders, lamps, cab, steps, tools. no: its number, of: whose (see plateWH). cab: false leaves the steel cab away, for a body with a cab of its own. */
export function blitzFront(k, { no = '743216', of = 'WH', tools = true, cab = true } = {}) {
  // the shell of the radiator: a flat face around the grille, bent round to its sides and to the bonnet
  const G = (w, top, r, z) => { const P = rounded([[w, .635], [w, top], [-w, top], [-w, .635]], [0, r, r, 0], 5); return P.map(([x, y]) => [x, y + (1 - (x / w) ** 2) * .022 * (y > top - r * .6 ? 1 : 0), z(y)]) }
  husk(k, [G(.305, 1.385, .075, y => grilleZ(y) - .03), G(.308, 1.388, .078, grilleZ), G(.338, 1.418, .1, grilleZ), G(.372, 1.445, .12, y => grilleZ(y) - .02), G(.394, 1.462, .13, y => grilleZ(y) - .06), G(.4, 1.468, .13, jointZ)], { mid: [0, .8, 2.7], crease: .8 }); const shell = k.piece
  panel(k, G(.31, 1.39, .075, y => grilleZ(y) - .045), { out: [0, .1, 1], th: .01, m: 'ink', inner: null })
  const slope = [0, -1, .109]; k.one(() => { for (let i = 0; i < 15; i++) { const x = (i - 7) * .0405, y = 1.387 + (1 - (x / .305) ** 2) * .02 - (Math.abs(i - 7) > 5.5 ? .02 : 0); beam(k, [x, .635, grilleZ(.635) - .012], [x, y, grilleZ(y) - .012], .017, .02, { up: [0, 0, 1], b: 0 }) } }); beam(k, [-.3, 1.17, grilleZ(1.17) - .034], [.3, 1.17, grilleZ(1.17) - .034], .02, .02, { b: 0 }); beam(k, [-.31, .643, grilleZ(.64) - .006], [.31, .643, grilleZ(.64) - .006], .03, .03, { b: 0 })
  // where the maker's name was are two plain strips, both rising to the left side of the lorry, like a flash of lightning
  for (const [a, b] of [[[-.02, 1.257], [.155, 1.32]], [[-.15, 1.258], [.022, 1.32]]]) panel(k, [[a[0], a[1] + .024], [b[0], b[1] + .024], [b[0] + .006, b[1] - .024], [a[0] + .006, a[1] - .024]].map(([x, y]) => [x, y, grilleZ(y) + .012]), { out: [0, 0, 1], th: .012 })
  k.at(0, 1.483, F + .5, () => { k.lathe([[.045, 0], [.045, .012], [.062, .018], [.064, .034], [.045, .05], [0, .055]], { n: 14, hi: [3] }) })
  // the bonnet and the plates below it: narrow in front, as wide as the cab behind
  const N = [[F + .467, 1.472], [F + .2, 1.48], [F - .15, 1.49], [F - .57, 1.5]], half = ([z, y]) => { const w = bonnet(z); return [[w, .66], [w, 1.0], [w - .004, y - .17], [w - .014, y - .1], [w - .045, y - .05], [w - .1, y - .024], [w * .55, y], [0, y + .016]].map(([x, h]) => [x, h, h < 1.1 && z > F + .4 ? jointZ(h) : z]) }
  husk(k, N.map(p => { const h = half(p); return [...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])] }), { mid: [0, .7], crease: .9 })
  const top = z => 1.488 + (F + .2 - z) * .026; seam(k, [0, top(F + .4) + .008, F + .4], [0, top(F - .52) + .01, F - .52], [0, 1, 0], .01)
  k.mirror(s => {
    const side = (z, y, d = 0) => [bonnet(z) + d, y, z], n = [1, 0, .281], fore = [-.281, 0, 1]
    // the lower edge of the lid, its two latches, and the louvres: high ribs that lean back
    seam(k, side(F + .5, 1.03), side(F - .5, 1.04), n, .011); for (const z of [F + .36, F - .38]) put(k, side(z, 1.045, .004), n, () => { box(k, .022, .03, .075, { b: .006 }); k.at(0, .018, .035, () => box(k, .06, .014, .016, { m: 'main', b: .004 })) })
    k.one(() => { for (let i = 0; i < 20; i++) { const z = F + .33 - i * .038; beam(k, side(z, 1.135, .006), side(z - .03, 1.335, .003), .013, .024, { up: [1, 0, 0], b: 0 }) } }); seam(k, [bonnet(F - .57) + .004, .75, F - .565], [bonnet(F - .57) - .002, 1.4, F - .565], [1, 0, .2], .012)
    // the fender: a broad round arch from the bumper to the step, its outer edge bent down
    const L = [[.545, .655], [.5, .8], [.43, .905], [.32, 1.0], [.17, 1.065], [.0, 1.092], [-.14, 1.075], [-.28, 1.005], [-.41, .885], [-.53, .73], [-.63, .575], [-.685, .475]].map(([z, y]) => [z + F, y]), out = z => (z > F + .1 ? .915 - ((z - F - .1) / .46) ** 2.2 * .075 : .915)
    husk(k, L.map(([z, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d, x0 = Math.min(bonnet(z), .7) - .012, x1 = out(z); return [[x0, .012], [lerp(x0, x1, .35), 0], [x1 - .2, .006], [x1 - .1, .028], [x1 - .035, .07], [x1 - .004, .125], [x1, .15]].map(([x, h]) => [x, y - ny * h, z - nz * h]) }), { mid: [.7, .5, F], th: .012, inner: 'frame', crease: .9 })
    pipe(k, L.slice(0, 9).map(([z, y]) => [Math.min(bonnet(z), .7) + .004, y + .004, z]), .009, 'ink', 5)
    // lamps on their feet
    k.at(.625, 1.02, F + .5, () => { headlamp(k, .092, { rim: 'main' }); beam(k, [0, -.08, -.02], [.0, -.15, -.07], .05, .035) }); k.at(.785, .655, F + .63, () => widthRod(k, .47))
    // the step, and the panel between it and the door
    k.at(.835, .462, F - 1.115, () => { k.plate(rounded([[-.12, -.43], [.075, -.43], [.09, .43], [-.12, .43]], [0, .04, 0, 0]), .028, { b: .006 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(-.06 + i * .038, .03, 0, () => brick(k, .012, .005, .78, { m: 'frame' })) }) }); panel(k, [[.77, .71, F - .62], [.77, .71, F - 1.54], [.73, .48, F - 1.54], [.73, .48, F - .68]], { out: [1, -.1, 0] })
  })
  // the bumper: a channel, slightly bowed, its ends bent back to the fenders; on it a shelf up to the shell
  const B = [[-.835, .4], [-.84, .5], [-.825, .575], [-.77, .625], [-.6, .665], [-.3, .695], [0, .705], [.3, .695], [.6, .665], [.77, .625], [.825, .575], [.84, .5], [.835, .4]].map(([x, z]) => [x, z + F])
  husk(k, B.map(([x, z], i) => { const a = B[Math.max(0, i - 1)], b = B[Math.min(B.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d; return [[-.06, .656], [-.012, .656], [0, .642], [0, .535], [-.012, .52], [-.05, .52]].map(([o, y]) => [x + nx * o, y, z + nz * o]) }), { mid: [0, .58, F + .3], crease: .8, th: .008, inner: 'frame' }); const bump = k.piece
  panel(k, [...B.map(([x, z]) => [x * .97, .652, z - .03])], { out: [0, 1, 0], th: .006, inner: 'frame' })
  put(k, [0, .588, F + .711], [0, 0, 1], () => plateWH(k, no, { w: .47, h: .095, of }))
  // the towing jaw with its pin; the distance lamp left of the shell on its bracket
  k.at(0, .452, F + .69, () => { box(k, .1, .05, .1, { m: 'frame', b: .01 }); for (const y of [.03, -.03]) k.at(0, y, .07, () => box(k, .08, .016, .09, { m: 'frame', b: .005 })); k.at(0, 0, .085, () => k.lathe([[0, -.15], [.013, -.145], [.013, .055], [.024, .06], [.024, .078], [0, .08]], { n: 8, m: 'frame' })) })
  beam(k, [.385, .8, F + .52], [.49, .82, F + .55], .05, .03); kit(k, [.49, .82, F + .56], [0, 1, 0], () => notek(k), undefined, .8)

  if (!cab) { if (tools) blitzTools(k); return { shell, bump } }
  // the cab: its front leans back in one wide pane, the roof is a low dome that rises to the back
  const R = [[.7, .7, .705, 1.675, .79, .05, .02], [1.4, 1.4, .703, 1.69, .79, .07, .03], [1.5, 1.5, .702, 1.686, .786, .11, .05], [1.66, 1.66, .7, 1.632, .775, .13, .06], [1.84, 1.84, .7, 1.56, .757, .15, .07], [1.88, 1.9, .704, 1.53, .742, .19, .12], [1.915, 1.955, .722, 1.48, .705, .24, .19], [1.945, 1.995, .765, 1.4, .635, .27, .22], [1.965, 2.014, .85, 1.27, .5, .2, .2], [1.98, 2.02, 1.03, 1.1, .3, .03, .03], [1.982, 2.02, 1.065, 1.0651, .28, .00001, .00001]]
  husk(k, R.map(([yf, yb, b, f, w, r, rb]) => loopOf(b, f, w, r, rb).map(([x, z]) => [x, lerp(yb, yf, Math.max(0, Math.min(1, (z - .85) / .6))), z])), { mid: [0, 1.2, 1.2], crease: .95 })
  const cx = y => (y < 1.5 ? .79 : .786 - (y - 1.5) * .085), sz = y => 1.686 - (y - 1.5) * .371
  // the screen, its two wipers, the windows of the doors with the small pane in front
  pane(k, rounded([[.655, 1.525], [.622, 1.838], [-.622, 1.838], [-.655, 1.525]], [.05, .09, .09, .05], 4).map(([x, y]) => [x, y, sz(y) + .002]), [0, .37, 1], .024); for (const x of [.33, -.2]) { beam(k, [x, 1.535, sz(1.535) + .02], [x + .1, 1.55, sz(1.55) + .026], .012, .012, { m: 'ink', b: 0 }); beam(k, [x - .1, 1.548, sz(1.548) + .022], [x + .17, 1.565, sz(1.565) + .022], .012, .014, { m: 'ink', b: 0 }) }
  pane(k, rounded([[.16, 1.6], [.16, 1.76], [-.16, 1.76], [-.16, 1.6]], .035).map(([x, y]) => [x, y, .7 - .001]), [0, 0, -1], .02)
  k.mirror(s => {
    pane(k, rounded([[F - .735, 1.47], [F - .75, 1.55], [F - .85, 1.785], [F - 1.44, 1.785], [F - 1.44, 1.47]], [.05, .03, .09, .05, .05]).map(([z, y]) => [cx(y), y, z]), [1, .085, 0], .02); beam(k, [cx(1.475) + .014, 1.475, F - 1.0], [cx(1.78) + .014, 1.78, F - 1.0], .022, .012, { b: 0 })
    // the door: its joint, two hinges in front, the handle behind, the raised line below the window, the gutter over it
    const J = [[F - .59, 1.41], [F - .625, .73], [F - 1.485, .73], [F - 1.485, 1.82]].map(([z, y]) => [cx(y) + .001, y, z]); for (let i = 0; i < 3; i++) seam(k, J[i], J[i + 1], [1, 0, 0], .012); for (const y of [.86, 1.31]) k.at(.8, y, F - .6 - (1.41 - y) * .05, () => k.lathe([[0, -.05], [.014, -.045], [.014, .045], [0, .05]], { n: 8 })); k.at(.81, 1.3, F - 1.385, () => box(k, .022, .024, .12, { m: 'metal', b: .006 }))
    beam(k, [.792, 1.385, F - .58], [.792, 1.385, F - 1.545], .012, .022, { b: 0 }); pipe(k, [[.79, 1.4, F - .575], [cx(1.55) + .001, 1.55, F - .62], [cx(1.7), 1.7, F - .7], [cx(1.8), 1.8, F - .8], [cx(1.835) + .001, 1.838, F - .95], [cx(1.84) + .002, 1.842, F - 1.25], [cx(1.84) + .002, 1.842, F - 1.54]], .012, 'main', 5)
    // the arm that shows the way, upright on its bracket; the mirror; the flap that lets in air
    k.at(.775, 1.37, F - .515, () => { box(k, .055, .3, .05, { b: .01 }); for (const x of [-.012, .012]) k.at(x, 0, .026, () => brick(k, .006, .27, .006, { m: 'frame' })) }); pipe(k, [[.79, 1.52, F - .52], [.8, 1.56, F - .53], [.96, 1.61, F - .56], [1.09, 1.64, F - .6]], .011, 'main', 5); k.at(1.1, 1.645, F - .61, () => { k.lathe([[0, .03], [.055, .022], [.078, .0], [.08, -.012]].reverse(), { axis: 'z', n: 16 }); k.lathe([[.076, -.012], [0, -.014]].reverse(), { axis: 'z', n: 16, m: 'glass' }) }); put(k, [bonnet(F - .53) + .006, 1.08, F - .53], [1, 0, .28], () => k.plate(rounded([[-.04, -.09], [.04, -.09], [.03, .1], [-.03, .1]], .015), .012, { b: .004 }))
  })
  if (tools) blitzTools(k); return { shell, bump }
}
/** Spade on the left and pick on the right of the bonnet, each lying in a bracket on the fender. */
function blitzTools(k) {
  for (const s of [1, -1]) { const x = z => s * (bonnet(z) + .075), a = [x(F + .52), 1.115, F + .52], b = [x(F - .42), 1.15, F - .42]; beam(k, [s * .62, 1.05, F + .06], [x(F + .05), 1.12, F + .05], .03, .02); beam(k, [s * .67, 1.05, F - .06], [x(F - .05), 1.125, F - .05], .03, .02); k.at(x(F), 1.128, F, () => box(k, .05, .045, .05, { b: .008 }))
    pipe(k, [a, b], .017, 'trim', 7); if (s > 0) put(k, b, [1, 0, .28], () => { k.at(0, .0, 0, () => k.plate(rounded([[-.13, -.075], [.04, -.09], [.04, .09], [-.13, .075]], [.04, 0, 0, .04]).map(([u, v]) => [v, u]), .014, { m: 'frame', b: .003 })) }, [.28, 0, -1]); else k.at(...b, () => { k.at(0, 0, 0, () => k.loft([{ y: -.24, p: rect(.02, .015) }, { y: -.05, p: rect(.04, .045, .008) }, { y: .06, p: rect(.045, .05, .008) }, { y: .22, p: rect(.05, .018) }], { m: 'frame' }), [0, -.28, 0]) }) }
}
/** What carries the Opel: its six wheels, the frame, axles, springs, shaft and the spare wheel flat below the tail. exhaust: 'right', back along the frame with a long silencer; 'left', for a load of fuel: out to the left at once, to a short silencer across below the step, its mouth at the side. */
export function blitzChassis(rig, { spare = true, exhaust = 'right' } = {}) {
  roll(rig, [[.77, F, .445, .195]], blitzWheel()); roll(rig, [[.927, A, .445, .19]], blitzWheel({ rear: true }), { steer: 99 }); roll(rig, [[.7, A, .445, .19]], blitzWheel({ tread: 'road', bare: true }), { steer: 99 })
  rig.add('drive', null, k => real(k, () => {
    chassis(k, F + .5, -2.42, .42, .635, { h: .17, cross: [F + .3, .75, -.4, -1.9, -2.4] }); k.at(0, .42, F, () => axle(k, .7, { live: false, r: .045 })); k.at(0, .445, A, () => axle(k, .62, { r: .055 }))
    for (const s of [1, -1]) { k.at(s * .46, .5, F, () => leafSpring(k, 1.0, { arch: .09, n: 4, w: .06 })); k.at(s * .49, .56, A, () => leafSpring(k, 1.3, { arch: .1, n: 5, w: .07 })) }
    k.at(0, .5, 0, () => k.lathe([[0, A + .2], [.04, A + .2], [.04, 1.3], [0, 1.3]], { axis: 'z', m: 'frame', n: 8 })); k.at(0, .66, F - .15, () => box(k, .5, .5, .95, { m: 'frame', b: .05 })); if (exhaust === 'right') { k.at(-.62, .5, .1, () => k.lathe([[0, -.35], [.085, -.33], [.085, .33], [0, .35]], { axis: 'z', m: 'frame', n: 12 })); pipe(k, [[-.62, .5, -.2], [-.64, .5, -.45], [-.72, .48, -.6], [-.8, .46, -.66]], .028, 'frame', 7) }
    else { pipe(k, [[.3, .56, F - .3], [.5, .5, F - .42], [.66, .41, F - .56], [.7, .39, F - .75], [.7, .385, F - 1.38]], .026, 'trim', 7); k.at(.66, .385, F - 1.46, () => { lx(k, [[0, -.26], [.07, -.25], [.078, -.23], [.078, .17], [.07, .19], [.034, .19], [.034, .235], [.027, .235], [.027, .2]], { m: 'trim', n: 14, hi: [2] }); lx(k, [[.027, .2], [0, .2]], { m: 'ink', n: 10 }) }) }
    if (spare) k.at(0, .4, -2.12, () => { k.at(0, 0, 0, () => blitzWheel({ tread: 'block' })(k, .445, .19), [0, 0, -PI / 2]); k.at(0, .13, 0, () => box(k, .1, .16, .5, { m: 'frame', b: .01 })) })
  }))
}

// ================================================================ beds and tilts
/** The simple wooden bed of the German army from 1941: a floor on bearers, low sides of four boards that fold down on iron straps, latches at the corners. z0, z1: its front and back, w half its width, y the top of its floor, h how high the boards are. straps: how many on a side. */
export function plankBed(k, z0, z1, { w = 1.13, y = 1.18, h = .5, boards = 4, straps = 4, rear = 3, latch = true } = {}) {
  const l = z0 - z1, c = (z0 + z1) / 2; k.at(0, y - .045, c, () => box(k, w * 2, .09, l, { b: .012 })); plain(k, () => k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * w * 2 / 9.4, y + .004, c, () => brick(k, w * 2 / 9.4 - .012, .012, l - .08, { m: 'trim' })) }))
  const wall = (len, inside) => { for (let i = 0; i < boards; i++) k.at(0, (i + .5) * h / boards, 0, () => box(k, .03, h / boards - .006, len, { b: .006 })) }
  for (const s of [1, -1]) k.at(s * (w - .015), y, c, () => { wall(l); for (let i = 0; i < straps; i++) k.at(s * .021, h / 2 - .03, (i / (straps - 1) - .5) * (l - .12), () => { box(k, .014, h + .02, .045, { b: .003 }); k.at(s * .006, -h / 2 - .03, 0, () => k.lathe([[0, -.045], [.02, -.04], [.02, .04], [0, .045]], { axis: 'z', n: 8 })) }) })
  for (const s of [1, -1]) k.at(0, y, s > 0 ? z0 - .015 : z1 + .015, () => { k.at(0, 0, 0, () => wall(w * 2 - .06), [0, PI / 2, 0]); if (s < 0) for (let i = 0; i < rear; i++) k.at((i / (rear - 1) - .5) * (w * 2 - .3), h / 2 - .03, -.021, () => { box(k, .045, h + .02, .014, { b: .003 }); k.at(0, -h / 2 - .03, -.006, () => k.lathe([[0, -.045], [.02, -.04], [.02, .04], [0, .045]], { axis: 'x', n: 8 })) }) })
  if (latch) for (const s of [1, -1]) for (const [z, d] of [[z0, 1], [z1, -1]]) { k.at(s * (w - .06), y + h * .84, z + d * .014, () => { box(k, .12, .05, .02, { b: .004 }); k.at(s * .05, .01, d * .03, () => k.rod(.012, .09, { axis: 'x', m: 'metal', n: 6 })) }); k.at(s * (w + .012), y + h * .84, z - d * .05, () => box(k, .02, .06, .08, { b: .004 })) }
}
/** The half outline of a tilt from its lower edge to the ridge: straight sides, round shoulders, a roof like a low gable. */
const tent = (w, y0, top) => [[w, y0], [w, y0 + .16], [w - .012, top - .29], [w - .03, top - .2], [w - .085, top - .125], [w - .19, top - .085], [w * .5, top - .035], [0, top]]
/** A canvas tilt over bows: w half its width, y0 its lower edge over the boards, top its ridge, bows: the z of the bows from front to back. shape: its half outline, see tent(). rolled: its rear wall is rolled up, so you look in; else it hangs down. The cloth sinks between the bows and is tied to hooks. */
export function tilt(k, { w = 1.165, y0 = 1.57, top = 2.56, bows = [.67, -.23, -1.13, -2.03, -2.93], rolled = true, m = 'metal', inside = 'frame', sag = .03, hook = .07, shape = tent } = {}) {
  const S = []; bows.forEach((z, i) => { S.push([z, 0, 0]); const q = bows[i + 1]; if (q !== undefined) for (const [t, e] of [[.25, 1], [.5, 0], [.75, 1]]) S.push([lerp(z, q, t), Math.sin(t * PI), e]) })
  const ringAt = ([z, s, e]) => { const h = shape(w, y0, top).map(([x, y], i) => [x - s * .02 * (i > 0 && i < 6 ? 1 : 0), y - s * sag * (i > 3 ? 1 : 0) + (i ? 0 : e * .035), z]); return [...h, ...h.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])] }
  husk(k, S.map(ringAt), { mid: [0, lerp(y0, top, .3)], crease: 1.0, th: .012, inner: inside, m }); const body = k.piece
  panel(k, ringAt([bows[0] - .006, 0, 0]), { out: [0, 0, 1], th: .008, m, inner: inside }); const zb = bows[bows.length - 1]
  // the seams over the bows, the ropes to their hooks
  for (const z of bows.slice(1, -1)) k.one(() => { const h = ringAt([z, 0, 0]).slice(1, -1); for (let i = 0; i + 1 < h.length; i++) { const a = h[i], b = h[i + 1], n = [b[1] - a[1], a[0] - b[0], 0].map(v => -v); seam(k, a, b, n[1] * 1 + n[0] * a[0] > 0 ? n : n.map(v => -v), .012, 'frame') } })
  k.one(() => { for (const [z, , e] of S) if (!e) for (const s of [1, -1]) { beam(k, [s * (w + .012), y0 + .05, z], [s * (w + .012), y0 - hook, z], .012, .012, { m: 'accent', b: 0 }) } })
  if (rolled) {
    const y = top - .3, g = shape(w, y0, top).slice(2).map(([x, h]) => [x - .004, h - .004, zb + .006]); panel(k, [...g, ...g.slice(0, -1).reverse().map(([x, h, z]) => [-x, h, z])], { out: [0, 0, -1], th: .008, m, inner: inside })
    k.at(-w + .06, y, zb - .05, () => { const l = w * 2 - .12, r = .068; lx(k, [[0, 0], [r * .8, 0], [r, .03], [r * .93, l * .25], [r * 1.05, l * .5], [r * .93, l * .75], [r, l - .03], [r * .8, l], [0, l]], { m, n: 12, soft: true }); k.one(() => { for (const x of [.18, .5, .82]) lx(k, [[r * .9, l * x - .018], [r * 1.12, l * x - .018], [r * 1.12, l * x + .018], [r * .9, l * x + .018]], { m: 'frame', n: 12 }) }) })
    plain(k, () => { for (const z of [zb + .03, bows[bows.length - 2]]) { const h = shape(w - .03, y0 - .3, top - .02), P = h.map(([x, y]) => [x, y, z]); pipe(k, [...P, ...P.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])], .014, 'trim', 5) } })
  } else panel(k, ringAt([zb + .004, 0, 0]), { out: [0, 0, -1], th: .008, m, inner: inside })
  return body
}
/** A crate of wood with its battens and two rope handles, its foot at y = 0, w x h x l. */
export const crate = (k, w, h, l, m = 'trim') => k.at(0, h / 2, 0, () => { box(k, w, h, l, { m, b: .01 }); k.one(() => { for (const q of [-.34, .34]) k.at(0, 0, l * q, () => brick(k, w + .026, h + .02, .05, { m })) }); for (const s of [1, -1]) k.at(0, .02, s * (l / 2 + .006), () => brick(k, .13, .028, .016, { m: 'frame' })) })

// Opel Blitz 3,6-36 S of 1943, the standard three-ton lorry: a round cab with one wide pane, a bonnet that widens from a tall narrow grille of upright bars, round fenders that stand free, single wheels with eight holes in front and twins behind, and the low wooden bed of the simplified pattern under a dark canvas tilt; spade and pick lie along the bonnet.
models['de-opel-blitz-cargo'] = {
  family: 'de-opel-blitz', real: true, paint: DE, paints: { dak: { main: '#cdb384', panel: '#b39a68' } },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.5, cover: .28, seed: 6, long: 1.5 })] : [patches({ size: 1.25, cover: .36, seed: 12, long: 1.3 }), patches({ size: 1.1, cover: .26, seed: 27, long: 1.2, m: 'trim' })]
    blitzChassis(rig)
    const g = rig.add('body', null, k => spray(k, camo, () => real(k, () => {
      blitzFront(k, { no: '743216' }); const z0 = F - 1.58, z1 = F - 5.215
      plankBed(k, z0, z1); tilt(k, { bows: [z0 + .005, z0 - .905, z0 - 1.815, z0 - 2.725, z1 - .005] }); blitzUnder(k, z0, z1)
      plain(k, () => { k.at(.62, 1.19, -2.5, () => crate(k, .5, .34, .74, 'main')); k.at(.6, 1.53, -2.46, () => crate(k, .46, .28, .68)); k.at(-.02, 1.19, -2.42, () => crate(k, .56, .3, .8)); k.at(-.66, 1.19, -2.52, () => crate(k, .5, .38, .7, 'main')); k.at(-.1, 1.49, -2.3, () => crate(k, .5, .3, .7, 'main')); k.at(-.64, 1.57, -2.3, () => crate(k, .46, .26, .66)); k.at(0, 1.6, -1.6, () => box(k, 2.0, .8, .9, { m: 'frame', b: 0 })) })
    })))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.7 * M, 3 * M]] }
    return {}
  },
}
/** The fender over the twin wheels of the Opel, half a circle with a rib along its edge and a flap behind. wide: where its outer edge is. */
function twinFender(k, wide = 1.055) {
  const f = bow([A, .445], .635, 1.62, -1.62, 13); bent(k, f, .57, wide, .012, { soft: true, inner: 'frame' }); pipe(k, f.map(([z, y]) => [wide, y - .004, z]), .01, 'main', 5); panel(k, [[.6, .44, f[13][0] + .004], [1.04, .44, f[13][0] + .004], [1.04, .2, f[13][0] - .02], [.6, .2, f[13][0] - .02]], { out: [0, 0, -1], th: .008, m: 'rubber' }); for (const t of [.5, -.5]) beam(k, [.45, .7, A + t], [.62, .445 + Math.sqrt(.635 ** 2 - t * t) - .02, A + t], .03, .03, { m: 'frame' })
}
/** Below the bed of the Opel: its bearers and struts, boxes behind the cab, round fenders over the twin wheels, plates and lamps at the tail. */
export function blitzUnder(k, z0, z1, { no = '743216', boxes = true } = {}) {
  for (const z of [z0 - .05, -.8, A - .67, z1 + .3]) k.at(0, 1.05, z, () => box(k, 2.16, .09, .08, { m: 'frame', b: .008 }))
  k.mirror(s => {
    k.at(.44, .98, (z0 + z1) / 2, () => box(k, .06, .06, z0 - z1 - .1, { m: 'frame', b: .006 })); for (const z of [z0 - .05, -.72, A - .67]) { beam(k, [.45, .66, z], [.45, 1.0, z], .06, .05, { m: 'frame' }); beam(k, [.45, .72, z], [.98, 1.02, z], .045, .045, { m: 'frame' }) } beam(k, [.45, .74, -2.2], [.45, .98, z1 + .12], .05, .05, { m: 'frame' })
    twinFender(k)
    if (boxes) k.at(.79, .84, s > 0 ? .12 : .2, () => { const l = s > 0 ? .74 : .9; box(k, .44, .32, l, { b: .012 }); k.at(.221, .0, 0, () => { box(k, .012, .27, l - .07, { b: .004 }); k.at(.012, .07, 0, () => box(k, .014, .03, .09, { m: 'metal', b: .003 })); k.one(() => { for (const z of [-.26, .26]) k.at(.01, -.135, z, () => brick(k, .014, .03, .08)) }) }); for (const z of [-.3, .3]) k.at(0, .2, z * l / .8, () => box(k, .05, .1, .04, { m: 'frame', b: 0 })) })
  })
  // the tail: the two-line plate and the lamp for the convoy left, round lamps, the jaw to tow with
  k.at(0, .68, z1 + .52, () => { box(k, .12, .1, .1, { m: 'frame', b: .01 }); k.at(0, 0, -.07, () => k.lathe([[0, -.09], [.035, -.09], [.05, -.04], [.035, 0], [0, 0]], { axis: 'z', m: 'frame', n: 10 })) }); k.at(0, .67, z1 + .56, () => box(k, .9, .16, .03, { m: 'frame', b: .006 }))
  beam(k, [.86, 1.05, z1 + .08], [.86, .98, z1 + .05], .1, .02, { m: 'frame' }); put(k, [.86, .88, z1 + .04], [0, 0, -1], () => plateWH(k, no, { w: .32, h: .2, two: true })); k.at(.58, .97, z1 + .05, () => { box(k, .17, .075, .05, { m: 'frame', b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .037, -.008, -.027, () => brick(k, .024, .03, .006, { m: 'glass' })) }) }); for (const s of [-.62, -.86]) k.at(s, .97, z1 + .06, () => { k.lathe([[0, .03], [.036, .025], [.042, -.03], [.034, -.036]].reverse(), { axis: 'z', n: 12, m: 'main' }); k.lathe([[.035, -.03], [0, -.036]].reverse(), { axis: 'z', n: 12, m: 'trim' }) })
}

// ================================================================ the Opel as a tanker for airfields
/** The open cab of the Opel tanker: a low cowl, two flat steel doors, an upright screen in two panes, a canvas roof that rises to a bow behind the seats and falls from there onto the body. */
export function blitzOpenCab(k) {
  const W = .8, both = h => [...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])], C = (z, w) => both([[w, .66], [w, 1.0], [w - .004, 1.37], [w - .014, 1.435], [w - .05, 1.478], [w - .14, 1.496], [w * .5, 1.505], [0, 1.512]].map(([x, y]) => [x, y, z]))
  husk(k, [C(F - .562, bonnet(F - .562) + .012), C(F - .6, .755), C(F - .64, .793), C(F - .7, W)], { mid: [0, .8], crease: .9, th: .015, inner: 'frame' })
  k.at(0, 1.09, F - .71, () => brick(k, W * 2 - .04, .8, .012, { m: 'frame' })); k.at(0, .735, F - 1.06, () => brick(k, W * 2 - .04, .03, .74, { m: 'frame' })); k.at(0, 1.4, F - .735, () => dashboard(k, 1.3, .15, { dials: 4, at: .3 })); k.at(.37, 1.47, F - .93, () => steeringWheel(k, .215, { tilt: .75, column: .5 })); pipe(k, [[.05, .76, F - .85], [.04, 1.0, F - .9], [.05, 1.2, F - .96]], .01, 'frame', 5); k.at(.05, 1.215, F - .963, () => k.lathe([[0, -.025], [.025, 0], [0, .025]], { n: 8, m: 'ink' }))
  k.at(0, .95, F - 1.17, () => box(k, 1.42, .3, .4, { m: 'frame', b: .01 })); k.at(0, 1.14, F - 1.17, () => box(k, 1.44, .11, .44, { m: 'trim', b: .035 })); k.at(0, 1.4, F - 1.37, () => box(k, 1.44, .42, .1, { m: 'trim', b: .035 }), [-.1, 0, 0])
  k.mirror(s => {
    // the door, its hinges in front, the handle in its three-cornered dent; the post behind it
    panel(k, [[W, 1.5, F - .695], [W, .73, F - .695], [W, .73, F - 1.32], [W, 1.5, F - 1.32]], { out: [1, 0, 0], th: .028, hi: [3] }); panel(k, [[W - .002, 1.56, F - 1.325], [W - .002, .68, F - 1.325], [W - .002, .68, F - 1.43], [W - .002, 1.56, F - 1.43]], { out: [1, 0, 0], th: .03 }); for (const [a, b] of [[[F - .697, 1.49], [F - .697, .73]], [[F - .697, .73], [F - 1.322, .73]], [[F - 1.322, .73], [F - 1.322, 1.5]]]) seam(k, [W + .001, a[1], a[0]], [W + .001, b[1], b[0]], [1, 0, 0], .012)
    for (const y of [.86, 1.34]) k.at(W + .008, y, F - .7, () => k.lathe([[0, -.05], [.014, -.045], [.014, .045], [0, .05]], { n: 8 })); plain(k, () => { panel(k, [[1.345, 1.1], [1.345, 1.24], [1.21, 1.2], [1.215, 1.1]].map(([y, z]) => [W + .004, y, F - z]), { out: [1, 0, 0], th: .004, m: 'ink', inner: null }); k.at(W + .016, 1.335, F - 1.165, () => box(k, .018, .022, .13, { m: 'metal', b: .005 })) })
    // the arm that shows the way, upright on the cowl
    k.at(W + .03, 1.39, F - .645, () => { box(k, .05, .32, .05, { b: .01 }); for (const x of [-.012, .012]) k.at(x, 0, .026, () => brick(k, .006, .28, .006, { m: 'frame' })); for (const y of [-.1, .1]) k.at(-.03, y, 0, () => brick(k, .05, .02, .03, { m: 'frame' })) })
  })
  k.at(0, 1.5, F - .6, () => windscreen(k, 1.52, .575, { panes: 2, bar: .034, th: .03, fold: 0 })); plain(k, () => { for (const x of [.62, -.12]) beam(k, [x, 2.05, F - .575], [x - .24, 1.74, F - .575], .012, .012, { m: 'ink', b: 0 }) })
  // the search lamp on the left post, the mirror on the right
  pipe(k, [[W + .03, 1.53, F - .63], [W + .05, 1.7, F - .62], [W + .05, 1.78, F - .62]], .012, 'frame', 5); k.at(W + .05, 1.84, F - .61, () => { k.lathe([[0, -.07], [.045, -.05], [.064, .01], [.068, .035], [.06, .035]], { axis: 'z', n: 14 }); k.lathe([[.06, .03], [0, .04]], { axis: 'z', n: 14, m: 'glow' }) }); pipe(k, [[-W - .03, 1.53, F - .63], [-W - .12, 1.68, F - .62]], .01, 'frame', 5); k.at(-W - .14, 1.72, F - .62, () => { k.lathe([[0, .03], [.055, .022], [.078, .0], [.08, -.012]].reverse(), { axis: 'z', n: 14 }); k.lathe([[.076, -.012], [0, -.014]].reverse(), { axis: 'z', n: 14, m: 'glass' }) })
  // the canvas
  const T = [[F - .55, 2.045, 2.08, 2.1, 2.108, 2.116], [F - .75, 2.05, 2.1, 2.128, 2.14, 2.148], [F - .97, 2.06, 2.13, 2.17, 2.185, 2.192], [F - 1.2, 2.08, 2.18, 2.228, 2.25, 2.258], [F - 1.33, 2.1, 2.2, 2.25, 2.275, 2.284], [F - 1.4, 2.09, 2.19, 2.24, 2.268, 2.276], [F - 1.6, 1.94, 2.06, 2.11, 2.14, 2.15], [F - 1.82, 1.945, 1.985, 2.01, 2.04, 2.068]]
  husk(k, T.map(([z, ...y]) => both([.792, .785, .735, .45, 0].map((x, i) => [x, y[i], z]))), { m: 'metal', mid: [0, 1.6], crease: .9, th: .014, inner: 'frame' }); k.mirror(s => panel(k, [[1.5, 1.435], [1.5, 1.32], [1.72, 1.255], [1.95, 1.225], [2.12, 1.2], [2.14, 1.44], [2.02, 1.62], [1.93, 1.64], [1.93, 1.435]].map(([y, z]) => [.783, y, F - z]), { out: [1, 0, 0], th: .014, m: 'metal', inner: 'frame' }))
  k.at(0, 0, 0, () => pipe(k, both([[.77, 1.5, F - 1.3], [.765, 2.1, F - 1.3], [.72, 2.2, F - 1.3], [.45, 2.245, F - 1.3], [0, 2.255, F - 1.3]]), .014, 'trim', 5)); for (const s of [1, -1]) put(k, [s * .36, 2.158, F - 1.6], [0, .86, -.5], () => { k.lathe([[.115, .0], [.11, .012], [.09, .012]], { n: 16, m: 'frame' }); k.lathe([[.095, .01], [0, .01]], { n: 16, m: 'glass' }) })
}
/** The sheet body of the Opel tanker: as wide as the lorry, round in front, behind and along the roof, with a flat dome over the tank. z from the front axle: -1.42 to -5.11. */
export function tankBody(k, { no = '743216', of = 'WH' } = {}) {
  const B = 1.12, arch = z => { const q = .58 ** 2 - (z + F - A) ** 2; return q > 0 ? Math.max(.7, .445 + Math.sqrt(q)) : .7 }, N = 9, E = Math.sqrt(.58 ** 2 - .255 ** 2)
  // a cross-section: w half its width there, d how much lower its roof is
  const S = (z, w = B, d = 0, low = arch(z), g = 0) => { const h = [[w, low], [w, 1.06], [w, 1.4], [w, 1.58], [w - .004, 1.67], [w - .018, 1.745], [w - .045, 1.81], [w - .09, 1.868], [w - .15, 1.91], [w - .24, 1.943], [w - .38, 1.98], [w * .46, 2.018], [w * .23, 2.045], [0, 2.055]].map(([x, y]) => [x + (x ? g : 0), y - d * Math.max(0, Math.min(1, (y - 1.05) / .7)) + (y > 1.9 ? g : 0), F + z]); return [...h, ...h.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])] }
  const way = [...Array.from({ length: N + 1 }, (_, i) => A - F + E * Math.cos(i / N * PI))], R = [S(-1.42, 1.0, .06), S(-1.45, 1.07, .02), S(-1.5, 1.107, .005), S(-1.56), S(-2.58), ...way.map(z => S(z)), S(-4.7), S(-4.78), S(-4.91, 1.108, .018), S(-5.01, 1.068, .06), S(-5.075, .995, .135), S(-5.11, .9, .24)]
  husk(k, R, { mid: [0, 1.2], crease: .8, th: .014, inner: 'frame' }); panel(k, [...R[0]], { out: [0, 0, 1], th: .01, inner: 'frame' })
  const e = R[R.length - 1]; panel(k, [...e, [-.4, .7, e[0][2]], [-.35, .87, e[0][2]], [.35, .87, e[0][2]], [.4, .7, e[0][2]]], { out: [0, 0, -1], th: .012, inner: 'frame' })
  k.at(0, .83, F - 2.25, () => brick(k, B * 2 - .06, .02, 1.4, { m: 'frame' })); k.at(0, 1.06, F - 3.93, () => brick(k, B * 2 - .06, .02, 1.9, { m: 'frame' }))
  // two ridges where the cabinet with the pump meets the tank, one behind, and the dome with its lids
  for (const z of [-2.55, -2.61]) pipe(k, S(z, B, 0, .7, .004), .014, 'main', 5); pipe(k, S(-4.7, B, 0, .7, .002), .009, 'main', 5)
  const D = (z, w, t) => { const h = [[w, 1.95], [w - .012, t - .07], [w - .05, t - .025], [w - .15, t - .006], [w * .4, t], [0, t + .004]].map(([x, y]) => [x, Math.max(1.95, y), F + z]); return [...h, ...h.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])] }
  husk(k, [D(-1.78, .5, 2.02), D(-1.9, .57, 2.09), D(-2.05, .61, 2.16), D(-2.25, .63, 2.205), D(-2.45, .635, 2.22), D(-4.05, .635, 2.22), D(-4.28, .63, 2.2), D(-4.48, .6, 2.14), D(-4.6, .56, 2.08), D(-4.68, .5, 2.02)], { mid: [0, 1.9], crease: .9 })
  for (const z of [-2.78, -3.72]) k.at(0, 2.222, F + z, () => { k.lathe([[.235, 0], [.235, .02], [.21, .022], [.205, .05], [.18, .062], [0, .066]], { n: 18, hi: [3] }); beam(k, [-.2, .075, 0], [.2, .075, 0], .03, .02, { m: 'metal', b: 0 }); k.at(0, .09, 0, () => k.lathe([[.05, -.02], [.05, .02], [0, .024]], { n: 8, m: 'metal' })); k.at(0, .03, .23, () => brick(k, .1, .05, .05, { m: 'frame' })) }); k.at(.36, 2.24, F - 3.25, () => k.lathe([[.05, -.02], [.05, .05], [.06, .055], [.06, .08], [0, .085]], { n: 10 }))
  const low = (y, z) => [B + .001, y, F + z], line = (a, b, w = .011) => seam(k, low(...a), low(...b), [1, 0, 0], w), catchAt = (y, z) => k.at(B + .012, y, F + z, () => { brick(k, .022, .075, .026, { m: 'frame' }); k.at(.012, .02, 0, () => brick(k, .014, .02, .05, { m: 'frame' })) }), hang = (y, z, l = .2, sag = .09) => pipe(k, [0, .25, .5, .75, 1].map(t => [B + .014, y - Math.sin(t * PI) * sag - t * .02, F + z - t * l]), .0065, 'frame', 4)
  const slits = (y, z) => { for (let i = 0; i < 5; i++) { k.at(B + .002, y - i * .037, F + z, () => brick(k, .006, .016, .17, { m: 'ink' })); k.at(B + .007, y + .013 - i * .037, F + z, () => brick(k, .016, .012, .18)) } }, hatch = (z0, z1, y0, y1) => { line([y0, z0], [y1, z0]); line([y0, z1], [y1, z1]); line([y0, z0], [y0, z1]); line([y1, z0], [y1, z1]) }
  k.mirror(s => plain(k, () => {
    // the cabinet in front: a flap above, hung in the roof, and a door below that falls outward; behind it the seam and two small lids
    line([1.4, -1.5], [1.4, -2.53], .016); line([1.4, -2.63], [1.4, -4.69], .012); line([.8, -1.53], [1.84, -1.53]); line([.8, -2.5], [1.84, -2.5]); line([.8, -1.53], [.8, -2.5]); for (const z of [-1.75, -2.28]) { catchAt(1.4, z); k.at(B + .006, .8, F + z, () => k.lathe([[0, -.05], [.014, -.045], [.014, .045], [0, .05]], { axis: 'z', n: 7 })); k.at(B - .045, 1.845, F + z, () => k.lathe([[0, -.05], [.014, -.045], [.014, .045], [0, .05]], { axis: 'z', n: 7 })) } hang(1.38, -1.92)
    slits(1.3, -1.79); slits(1.3, -2.24); if (s < 0) { slits(1.68, -1.79); slits(1.68, -2.24) }
    for (const [a, b] of [[-2.74, -3.04], [-4.24, -4.6]]) { hatch(a, b, .84, 1.18); catchAt(1.12, a - .05); hang(1.06, a - .06, .17, .1); k.at(B + .012, .9, F + b + .05, () => brick(k, .022, .05, .03, { m: 'frame' })) }
    // the lip of the wheel arch; the boards on the roof and the rail to hold on to
    pipe(k, [[B + .004, .7, F - 1.5], ...way.map(z => [B + .004, arch(z), F + z]), [B + .004, .7, F - 4.9]], .012, 'main', 5); for (const z of [-2.8, -3.6, -4.4]) k.at(.79, 2.02, F + z, () => brick(k, .03, .13, .04, { m: 'frame' })); k.at(.81, 2.05, F - 3.6, () => box(k, .024, .12, 1.8, { m: 'trim', b: .004 })); pipe(k, [[.95, 1.9, F - 1.95], [.955, 1.985, F - 1.98], [.955, 1.985, F - 2.38], [.95, 1.9, F - 2.41]], .011, 'frame', 5)
  }))
  k.mirror(() => bent(k, bow([A, .445], .588, PI * .36, -PI * .36, 9), .55, B - .016, .01, { soft: true, m: 'frame' }))
  // below: on the left two rails on posts, on the right a long locker with three lids on chains
  plain(k, () => { for (const y of [.4, .56]) pipe(k, [[1.06, y, F - 1.5], [1.06, y, F - 3.06]], .016, 'main', 6); for (const z of [-1.52, -2.03, -2.54, -3.04]) { k.at(1.05, .545, F + z, () => brick(k, .022, .33, .04)); beam(k, [1.05, .66, F + z], [.45, .66, F + z], .04, .03, { m: 'frame', b: 0 }) } })
  k.at(-.86, .55, F - 2.24, () => { box(k, .44, .3, 1.5, { b: .012 }); k.at(0, -.155, 0, () => brick(k, .47, .016, 1.52)) }); plain(k, () => { for (const z of [-1.74, -2.24, -2.74]) { const x = -1.081, P = [[.68, .235], [.42, .235], [.42, -.235], [.68, -.235]]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; seam(k, [x, p[0], F + z + p[1]], [x, q[0], F + z + q[1]], [-1, 0, 0], .01) }); k.at(x - .012, .64, F + z + .08, () => brick(k, .022, .07, .026, { m: 'frame' })); pipe(k, [0, .25, .5, .75, 1].map(t => [x - .012, .62 - Math.sin(t * PI) * .1, F + z + .08 - t * .2]), .0065, 'frame', 4) } })
  // the back: one wide flap, arched on top; the plate left, lamps, the jaw to tow with in its cut
  const zb = F - 5.111, top = S(0, .9, .24).slice(3, 24).map(([x, y]) => [x * .945, 1.1 + (y - 1.1) * .945]), flap = [[.85, 1.0], ...top, [-.85, 1.0]]; plain(k, () => {
    flap.forEach(([x, y], i) => { const [u, v] = flap[(i + 1) % flap.length]; seam(k, [x, y, zb], [u, v, zb], [0, 0, -1], .013) }); for (const x of [-.55, 0, .55]) k.at(x, 1.0, zb - .012, () => { brick(k, .03, .08, .022, { m: 'frame' }); k.at(0, .02, -.012, () => brick(k, .055, .02, .014, { m: 'frame' })) }); for (const x of [-.62, .62]) put(k, [x, 1.3, zb], [0, 0, -1], () => k.lathe([[.045, 0], [.04, .012], [0, .014]], { n: 14, m: 'accent' })); k.at(0, 1.32, zb - .02, () => pipe(k, [[-.09, 0, .02], [-.09, 0, -.03], [.09, 0, -.03], [.09, 0, .02]], .01, 'frame', 5)); for (const x of [-.72, .72]) k.at(x, 1.62 - .05, zb - .004, () => brick(k, .09, .03, .018, { m: 'frame' }))
    put(k, [.6, .83, zb - .012], [0, 0, -1], () => plateWH(k, no, { w: .32, h: .2, two: true, of })); k.at(.6, .965, zb - .012, () => { box(k, .17, .045, .026, { m: 'frame', b: .005 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .037, -.004, -.015, () => brick(k, .024, .024, .006, { m: 'glass' })) }) }); for (const x of [-.5, -.72]) k.at(x, .86, zb - .01, () => { k.lathe([[0, .03], [.042, .025], [.046, -.03], [.038, -.036]].reverse(), { axis: 'z', n: 12, m: 'main' }); k.lathe([[.039, -.03], [0, -.036]].reverse(), { axis: 'z', n: 12, m: x < -.6 ? 'trim' : 'frame' }) })
  })
  k.at(0, .66, F - 4.95, () => { box(k, .9, .15, .05, { m: 'frame', b: .006 }); k.at(0, 0, -.06, () => box(k, .13, .11, .12, { m: 'frame', b: .01 })); k.at(0, 0, -.12, () => k.lathe([[0, -.1], [.035, -.1], [.052, -.04], [.035, 0], [0, 0]], { axis: 'z', m: 'frame', n: 10 })) })
}
// The tanker of the air force for its airfields (Kfz. 385) on the Opel Blitz 3,6-36 S, 1941 to 1944: the nose of the lorry with an open cab of its own, flat doors, an upright screen and a canvas roof that rises to the back; behind it a sheet body as wide as the lorry, round like a loaf, over the tank, with a cabinet for the pump in front (slits, two ridges round the body behind it), a flat dome on the roof, round wheel arches, rails below on the left and a locker with three lids on the right; its silencer lies below the left step, far from the tank.
models['de-opel-blitz-fuel'] = {
  family: 'de-opel-blitz', real: true, paint: DE, paints: { dak: { main: '#cdb384', panel: '#b39a68' } },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.5, cover: .28, seed: 9, long: 1.5 })] : [patches({ size: 1.3, cover: .34, seed: 33, long: 1.3 }), patches({ size: 1.15, cover: .25, seed: 47, long: 1.2, m: 'trim' })]
    blitzChassis(rig, { exhaust: 'left' }); const plate = { no: '323851', of: 'WL' }, g = rig.add('body', null, k => spray(k, camo, () => real(k, () => { blitzFront(k, { ...plate, tools: false, cab: false }); blitzOpenCab(k); tankBody(k, plate) })))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.7 * M, 3 * M]] }; return {}
  },
}

// ================================================================ the Opel with the closed box body
/** A red cross on a white disc on a flat wall at `at` that looks along n, r the half width of the disc. Red is the slot trim. */
const redCross = (k, at, n, r = .22, up = [0, 1, 0]) => plain(k, () => put(k, at, n, () => { k.lathe([[r, 0], [r, .004], [0, .005]], { n: 28, m: 'accent' }); const a = r * .2, b = r * .64; panel(k, [[a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a], [-a, b]].map(([x, z]) => [x, .009, z]), { out: [0, 1, 0], th: .003, m: 'trim', inner: null }) }, up))
/** The standard closed body of the German army on the Opel: wooden walls, a low curved roof with a moulding, a narrow door and two windows on the left, a door with a window and one more window on the right, lockers behind. z0, z1: its front and back. rear(k, z1): draws what is on the back wall. */
export function boxBody(k, z0 = F - 1.63, z1 = F - 5.18, { rear } = {}) {
  const W = 1.04, y0 = .86, y1 = 2.5, dz = Math.sqrt(.635 ** 2 - (y0 - .445) ** 2), arc = Array.from({ length: 11 }, (_, i) => { const z = dz * (1 - i / 5); return [A + z, .445 + Math.sqrt(.635 ** 2 - z * z)] }), roof = x => y1 + .05 + .12 * (1 - (Math.abs(x) / W) ** 2.2)
  for (const s of [1, -1]) panel(k, [[z0, y1], [z0, y0], ...arc, [z1, y0], [z1, y1]].map(([z, y]) => [s * W, y, z]), { out: [s, 0, 0], th: .03, inner: 'frame' })
  for (const [z, n] of [[z0, 1], [z1, -1]]) panel(k, [[W, y0], [W, y1], [.68, 2.56], [.2, 2.62], [-.2, 2.62], [-.68, 2.56], [-W, y1], [-W, y0]].map(([x, y]) => [x, y, z]), { out: [0, 0, n], th: .03, inner: 'frame' })
  for (const [a, b] of [[z0, A + .5], [A - .5, z1]]) k.at(0, y0 + .03, (a + b) / 2, () => brick(k, W * 2 - .05, .04, a - b - .04, { m: 'frame' })); k.at(0, 1.1, A, () => brick(k, W * 2 - .05, .03, 1.0, { m: 'frame' }))
  // the roof with its edge, and the band below it
  const X = [1.078, 1.08, 1.06, .9, .68, .45, .2, 0], Y = X.map((x, i) => (i ? roof(Math.min(W, x)) + (i < 2 ? -.012 : 0) : y1 - .012)), R = z => { const h = X.map((x, i) => [x, Y[i], z]); return [...h, ...h.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])] }
  husk(k, [R(z0 + .035), R((z0 * 2 + z1) / 3), R((z0 + z1 * 2) / 3), R(z1 - .035)], { mid: [0, 2.3], crease: .7, th: .03, inner: 'frame', caps: [true, true] }); const top = k.piece
  for (const q of [.25, .75]) pipe(k, R(lerp(z0, z1, q)).map(([x, y, z]) => [x, y + .003, z]), .007, 'main', 4)
  for (const s of [1, -1]) k.at(s * (W + .008), 2.425, (z0 + z1) / 2, () => brick(k, .016, .13, z0 - z1 + .02)); for (const [z, n] of [[z0, 1], [z1, -1]]) k.at(0, 2.425, z + n * .008, () => brick(k, W * 2, .13, .016))
  // the angle irons at the corners, and along the bottom
  for (const s of [1, -1]) for (const [z, n] of [[z0, -1], [z1, 1]]) k.at(s * (W + .004), (y0 + 2.36) / 2, z + n * .02, () => brick(k, .012, 2.36 - y0, .045)); plain(k, () => { for (const s of [1, -1]) for (const [z, n] of [[z0, -1], [z1, 1]]) dots(k, [s * (W + .01), y0 + .1, z + n * .02], [s * (W + .01), 2.3, z + n * .02], 7, [s, 0, 0], .01) })
  const f = z => F - z, flat = (s, P) => P.map(([z, y]) => [s * (W + .001), y, f(z)]), door = (s, a, b, lo, hi, hinge) => plain(k, () => { const P = flat(s, [[a, lo], [a, hi], [b, hi], [b, lo]]); P.forEach((p, i) => seam(k, p, P[(i + 1) % 4], [s, 0, 0], .012)); for (const t of [.12, .5, .88]) k.at(s * (W + .008), lerp(lo, hi, t), f(hinge ? a : b), () => k.lathe([[0, -.045], [.013, -.04], [.013, .04], [0, .045]], { n: 7, m: 'metal' })) })
  const grip = (s, z, y) => plain(k, () => { k.at(s * (W + .006), y, f(z), () => brick(k, .01, .1, .06, { m: 'metal' })); k.at(s * (W + .026), y + .01, f(z + .015), () => box(k, .018, .024, .11, { m: 'metal', b: .005 })) }), win = (s, a, b, lo, hi, two) => plain(k, () => { pane(k, rounded(flat(s, [[a, lo], [a, hi], [b, hi], [b, lo]]).map(p => [p[2], p[1]]), .03).map(([z, y]) => [s * W, y, z]), [s, 0, 0], .03); if (two) k.at(s * (W + .016), lerp(lo, hi, .52), f((a + b) / 2), () => brick(k, .014, .035, b - a - .03, { m: 'frame' })) })
  door(1, 1.69, 2.22, .9, 2.19, false); grip(1, 1.76, 1.56); win(1, 2.33, 2.83, 1.77, 2.3, true); win(1, 3.53, 4.04, 1.77, 2.3); door(1, 4.51, 5.1, 1.0, 2.2, true); grip(1, 5.02, 1.6)
  door(-1, 2.25, 2.97, .89, 2.34, true); grip(-1, 2.9, 1.5); win(-1, 2.36, 2.86, 1.74, 2.28); win(-1, 3.49, 4.1, 1.74, 2.28, true); door(-1, 4.52, 5.0, 1.0, 2.2, true); grip(-1, 4.92, 1.6); plain(k, () => pipe(k, [[-W, 1.25, f(3.06)], [-W - .045, 1.27, f(3.06)], [-W - .045, 1.63, f(3.06)], [-W, 1.65, f(3.06)]], .012, 'metal', 5))
  rear?.(k, z1); return { top, roof }
}
/** Below the box body of the Opel: the fenders with their lip outside the wall, a long tool box on each side, the jaw to tow with. */
export function boxUnder(k, z1 = F - 5.18) {
  k.mirror(s => { twinFender(k, 1.1); for (const z of [F - 1.75, -.72, A - .67, z1 + .2]) beam(k, [.45, .66, z], [.45, .86, z], .06, .05, { m: 'frame' }); k.at(.45, .82, (F - 1.7 + z1) / 2, () => box(k, .07, .08, F - 1.7 - z1, { m: 'frame', b: .006 })) })
  for (const [s, c, l] of [[1, 2.1, .92], [-1, 2.28, .8]]) k.at(s * .82, .715, F - c, () => { box(k, .4, .26, l, { b: .012 }); k.at(s * .204, 0, 0, () => { box(k, .012, .2, l - .07, { b: .004 }); k.at(s * .012, .06, 0, () => box(k, .014, .03, .09, { m: 'metal', b: .003 })) }); for (const z of [-.3, .3]) k.at(0, .14, z, () => brick(k, .05, .04, .04, { m: 'frame' })) })
  k.at(0, .68, z1 + .5, () => { box(k, .9, .15, .04, { m: 'frame', b: .006 }); k.at(0, 0, -.06, () => box(k, .12, .1, .1, { m: 'frame', b: .01 })); k.at(0, 0, -.12, () => k.lathe([[0, -.09], [.035, -.09], [.05, -.04], [.035, 0], [0, 0]], { axis: 'z', m: 'frame', n: 10 })) })
}
// Ambulance on the Opel Blitz 3,6-36 S with the standard closed body, about 1941 to 1943: the round steel cab of the lorry and close behind it a tall straight box of wood with a low curved roof, small windows, a back wall that opens in two leaves for the stretchers, and red crosses on white discs on its sides, its doors and its roof.
models['de-opel-blitz-ambulance'] = {
  family: 'de-opel-blitz', real: true, paint: { ...DE, trim: '#b5271f' }, paints: { dak: { main: '#cdb384', panel: '#b39a68' } },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.5, cover: .28, seed: 14, long: 1.5 })] : [patches({ size: 1.3, cover: .34, seed: 21, long: 1.3 })], no = '806214'
    blitzChassis(rig); const g = rig.add('body', null, k => spray(k, camo, () => real(k, () => {
      blitzFront(k, { no, tools: false }); boxUnder(k)
      const { roof } = boxBody(k, undefined, undefined, { rear: (k, z) => plain(k, () => {
        // two leaves, each on three hinges at the corner; the plate low on the left one
        const e = z - .001, line = (a, b) => seam(k, [...a, e], [...b, e], [0, 0, -1], .013); line([0, .9], [0, 2.36]); for (const s of [1, -1]) { line([s * .99, .9], [s * .99, 2.36]); line([s * .99, .9], [0, .9]); for (const y of [1.05, 1.62, 2.2]) k.at(s * .99, y, z - .012, () => { k.lathe([[0, -.06], [.015, -.055], [.015, .055], [0, .06]], { n: 7, m: 'metal' }); k.at(-s * .05, 0, .004, () => brick(k, .1, .04, .012)) }); redCross(k, [s * .55, 2.02, e], [0, 0, -1], .19); k.at(s * .5, 1.0, z - .03, () => pipe(k, [[-.1, 0, .03], [-.1, 0, -.01], [.1, 0, -.01], [.1, 0, .03]], .01, 'metal', 5)) }
        k.at(0, 1.5, z - .012, () => { brick(k, .07, .2, .02, { m: 'metal' }); k.at(.05, .02, -.02, () => box(k, .15, .026, .02, { m: 'metal', b: .006 })) }); for (const y of [.94, 2.3]) k.at(0, y, z - .012, () => brick(k, .06, .05, .02, { m: 'metal' }))
        put(k, [.76, 1.2, z - .008], [0, 0, -1], () => plateWH(k, no, { w: .32, h: .2, two: true })); k.at(.76, 1.41, z - .03, () => { box(k, .17, .05, .045, { m: 'frame', b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .037, -.004, -.025, () => brick(k, .024, .024, .006, { m: 'glass' })) }) }); k.at(-.84, 1.2, z - .02, () => { k.lathe([[0, .03], [.042, .025], [.046, -.03], [.038, -.036]].reverse(), { axis: 'z', n: 12, m: 'frame' }); k.lathe([[.039, -.03], [0, -.036]].reverse(), { axis: 'z', n: 12, m: 'trim' }) })
      }) })
      redCross(k, [1.041, 1.43, F - 3.18], [1, 0, 0]); redCross(k, [-1.041, 1.43, F - 3.98], [-1, 0, 0])
      // the cross for airmen on the roof: it follows the curve
      const zc = F - 3.4, lay = (m, h, span, n, half) => { begin(k, m); for (let i = 0; i < n; i++) { const a = -half + i / n * half * 2, b = a + half * 2 / n, p = (x, z) => [x, roof(x) + h, zc + z], [u, v] = [span(a), span(b)]; k.quad(p(a, u), p(b, v), p(b, -v), p(a, -u), [0, 1, 0]) } }
      plain(k, () => k.one(() => { lay('accent', .012, x => Math.sqrt(Math.max(0, .5 ** 2 - x * x)), 24, .5); lay('trim', .018, () => .1, 8, .33); lay('trim', .018, () => .33, 4, .1) }))
    })))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.7 * M, 3 * M]] }; return {}
  },
}

// ================================================================ the Maultier: a lorry on the running gear of a light Carden tank. z from the middle of the vehicle
const L2 = (k, fn) => lean(k, () => real(k, fn))
const L = f => (k, q) => lean(k, () => real(k, () => f(k, q / M))), toUnits = a => a.map(v => v * M)
/** One open link of the narrow track, in metres: a sharp bar across it on the ground side, two rails and a web, two guide horns for the wheels. 28 triangles. */
export const maultierLink = (k, w, p) => {
  const a = w / 2, F = (P, n) => { const c = cross(sub(P[1], P[0]), sub(P[2], P[0])); k.quad(...(c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0 ? [...P].reverse() : P)) }; begin(k, 'metal')
  const z0 = p * .02, z1 = p * .4, zm = p * .21, y = .008, h = .034; F([[-a, y, z0], [a, y, z0], [a, h, zm], [-a, h, zm]], [0, 1, -1]); F([[-a, y, z1], [a, y, z1], [a, h, zm], [-a, h, zm]], [0, 1, 1]); for (const s of [1, -1]) F([[s * a, y, z0], [s * a, y, z1], [s * a, h, zm], [s * a, h, zm - .001]], [s, 0, 0])
  const strip = (x0, x1, l) => { for (const s of [1, -1]) F([[x0, s * .011, l], [x1, s * .011, l], [x1, s * .011, -l], [x0, s * .011, -l]], [0, s, 0]) }; for (const s of [1, -1]) { strip(s * a * .66, s * a * .98, p * .5); F([[s * a * .98, -.012, p * .5], [s * a * .98, .012, p * .5], [s * a * .98, .012, -p * .5], [s * a * .98, -.012, -p * .5]], [s, 0, 0]); for (const t of [1, -1]) F([[s * a * .5 + t * .009, -.005, p * .34], [s * a * .5 + t * .009, -.005, -p * .42], [s * a * .5 + t * .004, -.066, -p * .13], [s * a * .5 + t * .004, -.066, p * .06]], [t, 0, 0]) } F([[-w * .06, .011, p * .5], [w * .06, .011, p * .5], [w * .06, .011, -p * .5], [-w * .06, .011, -p * .5]], [0, 1, 0])
}
const roadWheel = (k, r) => { const q = r * .85, h = .031; lx(k, [[q, -h], [r, -h], [r, h], [q, h]], { m: 'rubber', n: 18 }); lx(k, [[q, h - .004], [q * .95, h + .008], [q * .9, h - .024], [q * .28, h - .014], [q * .26, h + .02], [0, h + .022]], { n: 18, hi: [0] }); lx(k, [[0, -h + .004], [q, -h]], { m: 'frame', n: 14 }); k.one(() => ring(5, a => k.at(h - .016, Math.cos(a) * q * .6, Math.sin(a) * q * .6, () => lx(k, [[q * .16, .003], [0, .003]], { m: 'ink', n: 10 })), .3)) }
const toothed = (k, r) => {
  for (const x of [-.075, .075]) k.at(x, 0, 0, () => { lx(k, [[0, -.014], [r - .008, -.014], [r - .008, .014], [r * .66, .014]], { n: 20 }); if (x > 0) k.one(() => ring(17, a => k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.014, p: rect(.022, .036) }, { y: .024, p: rect(.018, .012) }], { m: 'metal', low: false, top: false }), [a, 0, 0]))) })
  lx(k, [[r * .67, .088], [r * .6, .094], [r * .54, .07], [r * .36, .066], [r * .33, .1], [r * .26, .104], [0, .1]], { n: 20, hi: [0, 4] }); lx(k, [[r * .5, -.07], [r * .5, .07]], { m: 'frame', n: 12 }); k.one(() => { ring(12, a => k.at(.089, Math.cos(a) * r * .8, Math.sin(a) * r * .8, () => lx(k, [[.011, 0], [0, .01]], { n: 5, m: 'metal' }))); ring(8, a => k.at(.102, Math.cos(a) * r * .2, Math.sin(a) * r * .2, () => lx(k, [[.01, 0], [0, .01]], { n: 5, m: 'metal' }))) })
}
const tailWheel = (k, r) => { const q = r * .84; lx(k, [[q, .014], [r, .014], [r, .058], [q, .058], [q, .014]], { n: 20, hi: [2] }); lx(k, [[q, -.058], [r, -.058], [r, -.014]], { n: 18, m: 'frame' }); lx(k, [[q, .03], [0, .03]], { m: 'ink', n: 18 }); lx(k, [[0, -.05], [q, -.05]], { m: 'frame', n: 16 }); k.one(() => ring(5, a => k.at(.036, 0, 0, () => k.at(0, q * .6, 0, () => k.loft([{ y: -q * .42, p: rect(.03, .1) }, { y: q * .44, p: rect(.03, .13) }], { low: false, top: false })), [a, 0, 0]))); lx(k, [[q * .42, .036], [q * .4, .06], [q * .25, .07], [q * .22, .12], [q * .12, .13], [0, .13]], { n: 14, hi: [1] }) }
/** A coil spring from a to b, drawn as one ribbed roll. */
export const spring = (k, a, b, r = .037, n = 9, sides = 6) => put(k, a, sub(b, a), () => { const l = Math.hypot(...sub(b, a)), p = [[r * .72, 0]]; for (let i = 0; i < n; i++) p.push([r, (i + .5) * l / n], [r * .72, (i + 1) * l / n]); k.lathe(p, { n: sides, m: 'metal' }) }, [0, 0, 1])
/** The whole running gear of a Maultier on both sides: four wheels in two bogies with slanting springs, the drive in front, the big idler behind. z moves it, half is the middle of a track, camo paints the arms. It stands on y = 0. */
export function maultierGear(rig, { z = 0, half = .885, camo = [] } = {}) {
  const Y = .282, R = .236, P = [[-.6, 1], [-1.755, -1]].map(([a, s]) => [a + z, s])
  return gear(rig, {
    half: half * M, w: .25 * M, pitch: .083 * M, in: .024 * M, link: (k, w, p) => real(k, () => maultierLink(k, w / M, p / M)), sag: .012,
    road: [{ at: toUnits(P.flatMap(([p, s]) => [p - s * .26, p + s * .362])), y: Y * M, r: R * M, look: L(roadWheel) }],
    sprocket: { at: toUnits([z + .3, .53]), r: .208 * M, look: L(toothed) }, idler: { at: toUnits([z - 2.58, .485]), r: .232 * M, look: L(tailWheel) },
    rollers: { at: P.map(([p, s]) => toUnits([p - s * .14, .607])), r: .112 * M, look: L((k, r) => { lx(k, [[r * .8, -.03], [r, -.03], [r, .03], [r * .8, .03]], { m: 'rubber', n: 18 }); lx(k, [[r * .82, .026], [r * .7, .01], [r * .34, .014], [r * .3, .05], [0, .05]], { n: 14 }); lx(k, [[0, -.028], [r * .82, -.028]], { m: 'frame', n: 12 }) }) },
    still: k => spray(k, camo, () => real(k, () => {
      for (const [p, s] of P) {
        const at = ([a, b]) => [a, b, p], turn = (x, pts) => pts.map(([a, b]) => [x, .335 + b, p + s * a])
        // the bell crank: from the hub of one wheel up to the return roller, with an eye for the pivot and one for the spring
        for (const x of [.105, -.085]) { panel(k, turn(x, [[-.33, -.075], [-.253, .1], [-.205, .168], [-.2, .29], [-.17, .318], [-.135, .312], [-.09, .24], [-.072, .15], [-.02, .08], [.055, .035], [.05, -.045], [-.12, -.035], [-.205, -.055], [-.253, -.105], [-.31, -.105]]), { out: [Math.sign(x), 0, 0], th: .024, inner: 'main' }); panel(k, turn(x, [[-.02, .05], [.03, .06], [.37, .0], [.4, -.04], [.37, -.085], [.02, -.055], [-.04, -.02]]), { out: [Math.sign(x), 0, 0], th: .02, inner: 'main' }) }
        const eye = turn(.15, [[-.067, .17]])[0], end = turn(.15, [[.385, -.012]])[0]; spring(k, eye, end); const e2 = turn(-.12, [[-.067, .17]])[0], d2 = turn(-.12, [[.385, -.012]])[0]; spring(k, e2, d2, .037, 3, 5)
        k.at(...eye, () => lx(k, [[.05, -.05], [.052, -.012], [.04, .0], [0, .0]], { n: 10 })); k.at(...end, () => { lx(k, [[0, -.05], [.034, -.045], [.034, .03], [.018, .034], [.016, .06], [0, .06]], { n: 8, m: 'metal' }) })
        // pivot with its big nut, hubs with their nuts
        k.at(.09, .335, p, () => { lx(k, [[.064, 0], [.064, .05], [.05, .055]], { n: 14, hi: [1] }); lx(k, [[.05, .05], [.05, .09], [.03, .094], [.028, .07], [0, .07]], { n: 6, m: 'metal' }) }); k.at(-.3, .335, p, () => lx(k, [[.045, 0], [.045, .4]], { n: 10, m: 'frame' }))
        for (const a of [-.26, .362]) k.at(.04, Y, p + s * a, () => { lx(k, [[.05, 0], [.046, .06], [.034, .065], [.034, .09], [.02, .115], [0, .115]], { n: 8 }) }); k.at(.04, .607, p - s * .14, () => lx(k, [[.026, 0], [.026, .08], [.014, .084], [.014, .1], [0, .1]], { n: 8, m: 'metal' }))
      }
      pipe(k, [[-.2, .56, z + .25], [-.2, .53, z - .35], [-.2, .5, z - 1.0], [-.2, .5, z - 1.8], [-.2, .49, z - 2.5]], .042, 'main', 8); k.at(-.3, .485, z - 2.58, () => lx(k, [[.04, 0], [.04, .32]], { n: 8, m: 'frame' })); k.at(-.4, .53, z + .3, () => lx(k, [[.075, 0], [.06, .34]], { n: 10, m: 'frame' }))
    })),
  })
}

// ---------------------------------------------------------------- the armoured hull of the rocket Maultier: the corners of its left half
const H = { roof: [.645, 2.146, 1.17], roofB: [.665, 2.11, .25], foot: [.78, 1.8, 1.43], deck: [.9, 1.68, .03], deckB: [.905, 1.602, -2.21], fold: [1.06, 1.385, 1.187], foldB: [1.06, 1.313, -2.398], low: [1.06, .94, 1.187], lowB: [1.06, .895, -2.67], noseT: [.41, 1.7, 2.985], noseM: [.664, 1.24, 3.054], noseB: [.333, .807, 3.12], deep: [.633, .81, 1.187] }
const flip = ([x, y, z]) => [-x, y, z], out3 = (p, n, d) => p.map((v, i) => v + n[i] * d), foldY = (z, d = 0) => 1.385 - (1.187 - z) * .0201 + d, noseZ = y => 2.985 + (1.7 - y) * .151
/** A flap over a slit, held up: it lies on a plate, +Z is up; w x h is the slit. up: how far it is raised, in radians. */
const visor = (k, w, h, up = .5) => { k.at(0, .004, -h * .2, () => { brick(k, w, .012, h, { m: 'ink' }); for (const s of [1, -1]) k.at(s * (w / 2 + .004), .004, 0, () => brick(k, .012, .02, h, {})) }); k.at(0, .02, h * .62, () => { k.at(0, 0, 0, () => { k.at(0, 0, -h * .62, () => { k.plate(rounded([[w * .56, -h * .66], [w * .56, h * .66], [-w * .56, h * .66], [-w * .56, -h * .66]], .025, 2), .018, { b: .004 }); k.at(0, .019, -h * .25, () => brick(k, w * .56, .006, .01, { m: 'ink' })) }); k.at(0, -.022, -h * 1.02, () => box(k, w * .8, .05, h * .3, { b: .006 })) }, [up, 0, 0]); for (const s of [1, -1]) k.at(s * w * .5, .0, 0, () => k.rod(.011, w * .2, { axis: 'x', n: 6 })) }) }
/** The closed armoured hull: a six-sided nose with vanes, a long bonnet, a low cab, a flat deck behind it. Returns the ids of its faces: left, right, tail. no: its number. */
export function maultierHull(k, { no = '198597' } = {}) {
  const ids = {}, N = [0, .149, .989]
  k.mirror(s => {
    const side = panel(k, [H.roof, H.roofB, H.deck, H.deckB, H.foldB, H.fold], { hi: [5] }), engine = panel(k, [H.noseT, H.foot, H.roof, H.fold, H.noseM], { hi: [4] }), n = side.n, e = engine.n; ids[s > 0 ? 'left' : 'right'] = side.id; ids.n = n
    panel(k, [H.fold, H.foldB, H.lowB, H.low], { hi: [] }); panel(k, [H.noseM, H.fold, H.deep, H.noseB], { out: [1, -.6, .1] }); panel(k, [H.fold, H.low, [.72, .94, 1.187], H.deep], { out: [0, 0, 1] })
    // the hood over the outlet beside the engine: it stands off below and is open there
    const S = (z, y) => { const q = [0, y, z]; q[0] = H.noseT[0] - (e[1] * (y - H.noseT[1]) + e[2] * (z - H.noseT[2])) / e[0]; return q }, a = S(1.6, 1.755), b = S(2.38, 1.705), c = out3(S(2.38, 1.318), e, .15), d = out3(S(1.68, 1.4), e, .14), f = S(2.33, 1.3), g = S(1.66, 1.385)
    panel(k, [a, b, c, d], { out: e, th: .014, hi: [0, 2] }); panel(k, [b, f, c], { out: [0, 0, 1], th: .01 }); panel(k, [a, d, g], { out: [0, 0, -1], th: .01 }); seam(k, out3(S(2.62, 1.7), e, .012), out3(S(2.6, 1.27), e, .012), e, .009)
    // the lockers: a door that opens down on a long hinge, a strip over it against rain, a lock in its niche
    for (const [z0, z1] of [[.813, -.025], [-.37, -1.146], [-1.47, -2.215]]) { const c = (z0 + z1) / 2, l = z0 - z1, y = foldY(c); k.at(1.06, 0, c, () => k.at(0, y, 0, () => {
      k.at(.004, -.222, 0, () => box(k, .014, .285, l, { b: .003 })); k.at(.016, -.045, -.02, () => box(k, .03, .022, l + .09, { b: .004 })); k.at(.014, -.352, 0, () => k.lathe([[0, -l / 2], [.011, -l / 2], [.011, l / 2], [0, l / 2]], { axis: 'z', n: 6 })); k.one(() => { for (let i = 0; i < 6; i++) k.at(.026, -.352, (i - 2.5) * l / 6, () => brick(k, .004, .024, .01, { m: 'ink' })) })
      k.at(.012, -.15, 0, () => { brick(k, .006, .14, .17, { m: 'frame' }); k.at(.012, .02, .0, () => box(k, .014, .07, .035, { b: .003 })); k.at(.016, -.035, 0, () => lx(k, [[.026, 0], [.026, .018], [0, .018]], { n: 10, m: 'metal' })) })
    }), [-.0201, 0, 0]) }
    // the flap at the side of the cab, the rail to climb in, rivets along the edges
    const T = (z, y) => [.645 + (2.146 - y) * .5453, y, z]; put(k, T(.85, 1.955), n, () => visor(k, .3, .12, .55)); pipe(k, [T(1.1, 1.97), out3(T(1.09, 1.955), n, .07), out3(T(1.12, 1.76), n, .07), T(1.13, 1.7)], .013)
    const row = (p, q, c) => dots(k, p, q, c, n); row(T(1.13, foldY(1.13, .03)), T(-2.34, foldY(-2.34, .03)), 24); row([.88, 1.657, -.02], [.895, 1.577, -2.17], 15); row(T(1.1, 2.11), T(.3, 2.08), 6); row(T(.21, 2.02), T(.04, 1.72), 3); row(T(-2.23, 1.54), T(-2.36, foldY(-2.36, .06)), 3); for (const z of [-.36, -.42]) row(T(z, 1.62), T(z, 1.4), 4); row(T(1.12, 2.06), T(1.15, 1.45), 6)
    // the fender: flat, then bent down in front, with a skirt; the step on its irons below it
    const line = [[2.85, .945], [2.63, 1.1], [1.187, 1.112]]; bent(k, line, .6, 1.1, .014, { wide: [[.6, 1.1], [.6, 1.1], [.83, 1.1]], inner: 'frame' }); panel(k, [[1.187, 1.112], [2.63, 1.1], [2.85, .95], [2.85, .925], [2.665, .895], [2.6, .955], [1.187, .955]].map(([z, y]) => [1.1, y, z]), { out: [1, 0, 0], th: .012, inner: 'frame' }); k.one(() => dots(k, [1.101, 1.03, 1.25], [1.101, 1.03, 1.66], 3, [1, 0, 0], .012))
    for (const z of [1.28, 1.6]) { beam(k, [1.0, .96, z + .03], [1.0, .53, z - .02], .02, .035, { up: [0, 0, 1], b: 0 }); beam(k, [.76, .96, z + .03], [.8, .53, z - .02], .02, .035, { up: [0, 0, 1], b: 0 }) } k.at(.9, .52, 1.42, () => box(k, .28, .022, .4, { b: .005 })); k.at(s > 0 ? .78 : .84, .655, .86, () => { box(k, .34, .3, .4, { b: .012 }); k.at(.172, 0, 0, () => box(k, .01, .25, .35, { b: .003 })) })
    // lamps on brackets between nose and fender, rods to see the corners by
    panel(k, [[.5, 1.0, 3.0], [.86, .985, 2.9], [.86, .985, 2.78], [.6, 1.03, 2.72]], { out: [0, 1, 0], th: .012 }); panel(k, [[.5, 1.0, 3.0], [.86, .985, 2.9], [.86, .955, 2.9], [.45, .9, 3.02]], { out: [0, 0, 1], th: .01 }); k.at(.85, 1.235, 2.88, () => { headlamp(k, .118, { rim: 'main' }); k.at(0, -.18, 0, () => k.lathe([[0, -.07], [.03, -.07], [.03, -.04], [.018, -.03], [.018, .05], [.034, .08], [0, .09]], { n: 10 })) }); k.at(1.04, 1.1, 2.56, () => widthRod(k, .5))
    // the mudguard behind, folded down over the end of the track
    panel(k, [[1.06, .895, -2.67], [.58, .895, -2.67], [.58, .71, -2.905], [1.06, .71, -2.905]], { out: [0, .75, -.6], th: .012 }); panel(k, [[1.06, .895, -2.67], [1.06, .71, -2.905], [1.06, .72, -2.86], [1.06, .84, -2.6]], { out: [1, 0, 0], th: .01 })
  })
  // a hair above the edges of the side plates, so the two never fight
  const lift = (P, n) => { const l = Math.hypot(...n); return P.map(p => out3(p, n, .004 / l)) }, flat = (a, b, o) => panel(k, lift([a, b, flip(b), flip(a)], o.lie ?? o.out), o); flat(H.roof, H.roofB, { out: [0, 1, 0], hi: [3] }); const front = flat(H.roof, H.foot, { out: [0, .6, .8] }), hood = flat(H.foot, H.noseT, { out: [0, 1, 0] }), wall = flat(H.roofB, H.deck, { out: [0, .4, -.9] }), top = flat(H.deck, H.deckB, { out: [0, 1, 0] })
  const tail = panel(k, lift([H.deckB, H.foldB, H.lowB, flip(H.lowB), flip(H.foldB), flip(H.deckB)], [0, .55, -.84]), { out: [0, .5, -.8] }); ids.tail = tail.id; ids.T = tail.n; flat(H.low, H.lowB, { out: [0, -1, 0], m: 'frame' }); flat(H.deep, H.noseB, { out: [0, -1, 0], m: 'frame' })
  plain(k, () => k.at(0, .855, -.72, () => brick(k, 1.42, .13, 3.6))); k.at(0, .7, -.7, () => box(k, 1.0, .2, 3.7, { m: 'frame', b: .01 }))
  // the nose: a plate with a wide opening, six vanes that stand askew before the radiator, a separate plate below with the hole for the crank
  const Q = (x, y, d = 0) => [x, y + N[1] * d, noseZ(y) + N[2] * d]; k.mirror(() => { panel(k, [H.noseT, H.noseM, H.noseB, Q(.31, .807), Q(.31, 1.0), Q(.31, 1.595), Q(0, 1.595), Q(0, 1.7)].map(p => out3(p, N, .004)), { out: N, th: .02, inner: 'ink' }) }); const low = panel(k, [Q(.312, .8, .012), Q(.312, 1.01, .012), Q(-.312, 1.01, .012), Q(-.312, .8, .012)], { out: N, th: .02 })
  panel(k, [[.36, .95, 2.88], [.36, 1.64, 2.8], [-.36, 1.64, 2.8], [-.36, .95, 2.88]], { out: [0, 0, 1], m: 'ink', inner: null, th: .005 }); for (const x of [-.257, -.157, -.06, .05, .15, .25]) beam(k, [x, 1.0, noseZ(1.0) - .045], [x, 1.6, noseZ(1.6) - .045], .012, .095, { up: [.32, 0, 1], b: 0 })
  k.one(() => { for (const [x, y] of [[-.28, 1.63], [0, 1.625], [.28, 1.63], [.345, 1.52], [.345, 1.3], [.345, 1.07], [-.345, 1.52], [-.345, 1.3], [-.345, 1.07], [.27, .97], [0, .97], [-.27, .97]]) put(k, Q(x, y, y < .98 ? .012 : .004), N, () => { k.lathe([[.012, 0], [.011, .005], [0, .005]], { n: 8, m: 'metal' }) }) }); put(k, Q(0, .905, .014), N, () => { k.lathe([[.02, .0], [0, .001]], { n: 10, m: 'ink' }); brick(k, .06, .003, .012, { m: 'ink' }) })
  put(k, Q(0, 1.648, .008), N, () => plateWH(k, no, { w: .46, h: .082 }))
  // the bonnet: two lids with a strip between them, their hinges; the feet of the lamp for convoys at the left, of the aerial at the right
  const B = (x, z) => [x, 1.8 - (z - 1.43) * .0643, z], up = hood.n; seam(k, B(0, 1.46), B(0, 2.62), up, .02, 'frame'); seam(k, B(-.49, 2.62), B(.49, 2.62), up, .01); for (const s of [1, -1]) { seam(k, B(s * .37, 2.62), B(s * .58, 1.5), up, .009); for (const [x, z] of [[.5, 1.74], [.385, 2.43]]) put(k, B(s * x, z), up, () => { k.plate(rounded([[-.075, -.03], [.075, -.03], [.075, .03], [-.075, .03]], .025, 2), .014, { b: .003 }); k.at(0, .02, 0, () => k.lathe([[0, -.02], [.018, -.02], [.018, .02], [0, .02]], { axis: 'z', n: 8 })) }) } put(k, B(-.06, 2.56), up, () => brick(k, .035, .03, .025, { m: 'frame' }))
  put(k, [.607, 1.4, 2.93], [.836, .497, .231], () => box(k, .1, .016, .13, { b: .004 })); beam(k, [.61, 1.405, 2.93], [.755, 1.44, 2.94], .06, .025); kit(k, [.755, 1.44, 2.94], [0, 1, 0], () => notek(k), undefined, .75); put(k, [-.7, 1.79, 1.5], [0, 1, 0], () => { box(k, .12, .09, .1, { b: .01 }); k.at(0, .045, 0, () => { k.lathe([[.034, 0], [.034, .02], [.022, .03], [.016, .1], [0, .105]], { m: 'rubber', n: 10 }); k.lathe([[.006, .1], [.003, 1.15], [0, 1.15]], { m: 'metal', n: 5 }) }) })
  // the two flaps before the crew, held up
  for (const x of [-.31, .31]) put(k, [x, 1.955, 1.3135], front.n, () => visor(k, .41, .135, .5))
  // the roof with its hatch, the back of the cab with two hooks
  const R = (x, z) => [x, 2.146 - (1.17 - z) * .0391, z], r = [[.3, .82], [-.3, .82], [-.3, .3], [.3, .3]].map(([x, z]) => R(x, z)); for (let i = 0; i < 4; i++) seam(k, r[i], r[(i + 1) % 4], [0, 1, 0]); for (const s of [1, -1]) { for (const z of [.42, .7]) k.at(...R(s * .32, z), () => box(k, .07, .025, .05, { b: .005 })); put(k, [s * .5, 1.95, .17], wall.n, () => pipe(k, [[0, 0, .03], [0, .05, .03], [0, .06, .0], [0, .05, -.12]], .01, 'metal')) } dots(k, [.6, 2.115, .28], [-.6, 2.115, .28], 9, [0, 1, 0], .012)
  // the deck: a hatch that slides on low posts, with two cranks; rivets around the edge
  const D = (x, z, h = 0) => [x, 1.68 + (z - .03) * .0348 + h, z]; panel(k, [D(.4, -.06, .006), D(.4, -.9, .006), D(-.4, -.9, .006), D(-.4, -.06, .006)], { out: [0, 1, 0], m: 'ink', inner: null, th: .004 }); for (const s of [1, -1]) { for (const z of [-.1, -.45, -.8]) k.at(...D(s * .5, z, .03), () => k.lathe([[.026, -.03], [.026, .035], [0, .035]], { n: 10, m: 'frame' })); beam(k, D(s * .5, -.02, .07), D(s * .5, -.92, .07), .075, .014, { b: 0 }) } panel(k, [D(.46, -.04, .1), D(.46, -.46, .1), D(-.46, -.46, .1), D(-.46, -.04, .1)], { out: [0, 1, 0], th: .014 }); panel(k, [D(.46, -.48, .1), D(.46, -.92, .1), D(-.46, -.92, .1), D(-.46, -.48, .1)], { out: [0, 1, 0], th: .014 }); for (const [x, z, a] of [[.36, -.16, .5], [.36, -.7, -.7], [-.36, -.4, .9]]) k.at(...D(x, z, .1), () => { k.lathe([[.022, 0], [.018, .03], [0, .034]], { n: 8, m: 'metal' }); pipe(k, [[-.09, .02, 0], [0, .035, 0], [.05, .035, 0], [.08, .06, 0], [.13, .06, 0]], .011, 'metal', 5) }, [0, a, 0]); k.mirror(() => dots(k, D(.86, -.03), [.865, 1.604, -2.17], 14, [0, 1, 0], .012))
  // the back: one large door with four hinges and a bar, a tow jaw below; the number on the left mudguard
  const V = (x, y, d = 0) => { const p = [x, y, -2.21 - (1.602 - y) * .6506]; return out3(p, tail.n, d) }, W = [V(.52, 1.5), V(.52, 1.0), V(-.52, 1.0), V(-.52, 1.5)]; for (let i = 0; i < 4; i++) seam(k, W[i], W[(i + 1) % 4], tail.n, .012); const vb = (x, y, w, h, l, o) => put(k, V(x, y, h / 2), tail.n, () => box(k, w, h, l, { b: .006, ...o })); for (const s of [1, -1]) for (const y of [1.1, 1.41]) { vb(s * .52, y, .1, .035, .07); vb(s * .52, y, .03, .06, .05) } vb(.02, 1.3, .4, .02, .05); vb(.2, 1.3, .03, .05, .06, { m: 'metal' }); for (const [x, y] of [[.33, 1.16], [-.33, 1.16], [-.3, 1.42]]) put(k, V(x, y), tail.n, () => k.lathe([[.026, 0], [.022, .04], [0, .045]], { n: 8 })); for (const s of [1, -1]) dots(k, V(s * .8, 1.56), V(s * .97, .95), 7, tail.n, .012); dots(k, V(.72, 1.575), V(-.72, 1.575), 9, tail.n, .012)
  k.at(0, .72, -2.66, () => { box(k, .16, .14, .16, { m: 'frame', b: .012 }); k.at(0, 0, -.1, () => k.lathe([[0, -.1], [.04, -.1], [.055, -.04], [.04, 0], [0, 0]], { axis: 'z', m: 'frame', n: 10 })) }); put(k, [.8, .806, -2.795], [0, .786, -.618], () => plateWH(k, no, { w: .36, h: .2, two: true })); put(k, [-.8, .83, -2.77], [0, .786, -.618], () => { box(k, .16, .07, .09, { m: 'frame', b: .008 }); k.at(0, .036, -.01, () => { for (const x of [-.045, .0, .045]) k.at(x, 0, 0, () => brick(k, .03, .008, .04, { m: x ? 'trim' : 'glass' })) }) })
  return ids
}

// ---------------------------------------------------------------- the ten-barrelled launcher
/** The foot of the launcher: a low cone on the deck with its sight slit, a yoke that reaches up from it, the crank arm with its rod at the left, a post in a rubber sleeve at the right. It turns around x = z = 0, y = 0 is the deck. */
export function launcherFoot(k) {
  k.lathe([[.51, 0], [.51, .016], [.48, .022], [.15, .285], [.1, .3], [0, .3]], { n: 28, hi: [0] }); panel(k, [[.2, .09, .455], [.13, .315, .215], [-.13, .315, .215], [-.2, .09, .455]], { out: [0, .7, .7], th: .08, hi: [1] }); panel(k, [[.055, .15, .403], [.045, .24, .307], [-.045, .24, .307], [-.055, .15, .403]], { out: [0, .7, .7], m: 'ink', inner: null, th: .004 }); k.at(0, .31, .13, () => box(k, .05, .11, .18, { b: .01 }))
  k.mirror(s => {
    const line = [[.14, .115], [.4, .105], [.5, .13], [.57, .19], [.61, .28], [.622, .4], [.622, .7], [.6, .74]], push = [.2, .17, .14, .09, .04, .01, 0, 0], half = [.1, .095, .09, .085, .08, .075, .072, .05]
    k.at(0, 0, -.36, () => bent(k, line, 0, 0, .052, { wide: line.map((_, i) => [-half[i] - push[i], half[i] - push[i]]), hi: [5] }), [0, PI / 2, 0]); k.at(.565, .68, -.36, () => lx(k, [[.056, 0], [.056, .085], [.044, .1], [0, .1]], { n: 14, hi: [1] }))
    if (s > 0) { k.at(.2, .256, .23, () => lx(k, [[.03, 0], [.03, .36], [.018, .362], [0, .33]], { n: 10 })); beam(k, [.53, .256, .22], [.53, .335, .48], .035, .045); beam(k, [.56, .33, .47], [.575, .625, .235], .022, .04, { up: [0, 0, 1] }) } else { k.at(.47, .1, .12, () => { k.lathe([[.045, 0], [.045, .22], [.075, .222], [.075, .234], [.034, .236]], { n: 14, hi: [2] }); k.lathe([[.034, .236], [.034, .38]], { n: 12, m: 'rubber' }); k.lathe([[.036, .38], [.036, .44], [.024, .45], [.024, .5], [0, .5]], { n: 12 }) }); k.at(.47, .57, .14, () => box(k, .08, .09, .06, { b: .01 })) }
  })
}
/** A thin lead: a pipe with few faces. */
const wire = (k, pts, r, m, n = 4) => k.tube(pts, r, { m, n, step: 2 })
const TUBES = [1, -1].flatMap(r => [-2, -1, 0, 1, 2].map(i => [i * .22, r * .11 - .03]))
/** Two rows of five smooth tubes along +Z in their frame, held at the yoke (0, 0, 0): the leads for the electric lighters, a box for them at each side, the open rear ends. Returns the mouths. */
export function rocketTubes(k, camo = []) {
  // each tube takes the yellow and one other colour, in turn
  const sprayOn = (i, fn) => plain(k, () => spray(k, camo.length ? [camo[i % camo.length]] : [], fn))
  const wall = (z, ear, low, th = .014) => panel(k, [[.56, low], [.56, ear * .4], [.52, ear], [.43, ear - .05], [.33, .1], [.22, .06], [.11, .1], [0, .06], [-.11, .1], [-.22, .06], [-.33, .1], [-.43, ear - .05], [-.52, ear], [-.56, ear * .4], [-.56, low]].map(([x, y]) => [x, y, z]), { out: [0, 0, 1], th, inner: 'main' })
  for (const [i, [x, y]] of TUBES.entries()) k.at(x, y, 0, () => {
    sprayOn(i, () => k.lathe([[.088, -.35], [.099, -.35], [.099, .885], [.105, .886], [.105, .95], [.089, .95]], { axis: 'z', n: 14, hi: [4] })); k.lathe([[.089, .95], [.089, .62]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.089, .62], [0, .62]], { axis: 'z', n: 14, m: 'ink' }); k.lathe([[0, -.31], [.088, -.35]], { axis: 'z', n: 14, m: 'ink' })
    for (const a of [2.6, 3.68]) k.at(Math.sin(a) * .079, Math.cos(a) * .079, .78, () => brick(k, .016, .016, .33, { m: 'frame' })); k.at(0, 0, -.352, () => k.at(0, 0, 0, () => brick(k, .05, .165, .008, {}), [0, 0, x > 0 ? .5 : -.5]))
    const s = y > 0 ? 1 : -1, e = s * .118; wire(k, [[.03, e, -.05], [.03, e, -.38]], .012, 'main', 5); wire(k, [[.03, e, -.37], [.03, e, -.44], [.03, e * .7, -.45], [.025, e * .45, -.36]], .007, 'metal', 4); if (s < 0) { wire(k, [[-.05, e, .36], [-.05, e, -.3]], .009, 'frame', 4) }
  })
  wall(-.265, .2, -.24); wall(-.055, .16, -.2); wall(.062, .16, -.2); wall(.32, .21, -.25); wall(.47, -.04, -.24)
  k.mirror(s => {
    k.at(.56, .0, .003, () => box(k, .03, .24, .12, { b: .006 })); k.at(.575, .035, .185, () => { box(k, .04, .19, .19, { b: .012 }); k.one(() => { for (const a of [-.08, 0, .08]) for (const b of [-.08, .08]) k.at(.021, a, b, () => lx(k, [[.007, 0], [0, .006]], { n: 5, m: 'metal' })) }); for (const [a, b] of [[-.1, -.03], [-.1, .04]]) k.at(0, a, b, () => k.lathe([[.012, 0], [.012, -.03], [0, -.03]].reverse(), { n: 6, m: 'metal' })) })
    wire(k, [[.575, .09, .27], [.6, .11, .34], [.6, .06, .43], [.59, -.04, .44], [.58, -.12, .38], [.55, -.2, .3]], .01, 'metal', 5); wire(k, [[.575, .02, .28], [.6, .01, .35], [.6, -.06, .37], [.57, -.14, .3], [.53, -.23, .24]], .01, 'metal', 5); wire(k, [[.575, .12, .17], [.545, .165, .17], [.44, .194, .17], [.33, .165, .16], [.22, .193, .1], [.22, .2, -.04]], .01, 'metal', 5); wire(k, [[.575, .12, .21], [.545, .165, .23], [.44, .194, .23], [.33, .165, .23], [.22, .194, .22], [.11, .165, .18], [0, .194, .1], [0, .2, -.04]], .01, 'metal', 5)
    k.at(.565, -.03, -.27, () => { box(k, .03, .05, .07, { b: .006 }); beam(k, [0, .02, -.03], [.02, .09, -.06], .016, .02) }); beam(k, [.52, -.245, .32], [.5, -.24, .5], .012, .06); for (const x of [.11, .33]) beam(k, [x, -.235, .2], [x, -.235, .62], .012, .05, { b: 0 })
  })
  return TUBES.map(([x, y]) => [x, y, .95])
}

// 15 cm Panzerwerfer 42 on Maultier of 1943-44 (Sd.Kfz. 4/1), built by Opel: a closed armoured body with a six-sided nose full of upright vanes, a low cab with raised flaps, three locker doors a side, lorry wheels in front, four small wheels in two sprung bogies on a narrow open track behind, and on the rear deck ten smooth tubes in two rows of five in a yoke.
models['de-panzerwerfer-42'] = {
  family: 'de-maultier', real: true, paint: DE,
  build(rig, u) {
    const army = u.army ?? 'de', camo = [patches({ size: .85, cover: .42, seed: 5, long: 1.35 }), patches({ size: .8, cover: .33, seed: 31, long: 1.35, m: 'trim' })], top = 1.627, pivot = -1.47
    roll(rig, [[.79, 2.12, .445, .2]], blitzWheel({ lugs: 15 })); maultierGear(rig, { camo })
    rig.add('drive', null, k => real(k, () => { k.at(0, .43, 2.12, () => axle(k, .72, { live: false, r: .045 })); chassis(k, 2.66, -2.4, .42, .66, { h: .16, cross: [2.6, 1.0, -.6, -2.3] }); for (const s of [1, -1]) { k.at(s * .46, .52, 2.12, () => leafSpring(k, 1.0, { arch: .09, n: 4, w: .06 })); beam(k, [s * .7, .4, 2.0], [s * .3, .5, 1.3], .04, .04, { m: 'frame' }) } k.at(0, .62, 2.0, () => box(k, .5, .4, .8, { m: 'frame', b: .04 })); k.at(0, .55, .3, () => k.lathe([[0, -.16], [.13, -.12], [.15, 0], [.13, .12], [0, .16]], { axis: 'z', m: 'frame', n: 12 })) }))
    rig.add('body', null, k => spray(k, camo, () => real(k, () => {
      const ids = maultierHull(k), [nx, ny] = ids.n; for (const s of [1, -1]) kit(k, [s * .888, 1.703, .36], [s * Math.abs(nx), ny, 0], () => painted(k, s > 0 ? ids.left : ids.right, () => mark(k, army, .27)))
    })))
    // the gun against aircraft swings on an arm around a post on the cab
    rig.add('secondary', rig.node(null, [0, 2.12 * M, .5 * M]), k => L2(k, () => { k.lathe([[.07, 0], [.07, .015], [.03, .025], [.027, .24], [.042, .245], [.042, .285], [.03, .3], [0, .3]], { n: 12, hi: [5] }); beam(k, [0, .265, 0], [0, .265, .5], .03, .03); beam(k, [0, .1, .02], [0, .25, .4], .022, .022); k.at(0, .265, .47, () => { k.lathe([[.018, 0], [.018, .06], [.03, .065], [.03, .085], [0, .085]], { n: 8, m: 'frame' }); k.at(0, .135, -.12, () => mg42(k, { bipod: false })) }) }))
    const tur = rig.node(null, toUnits([0, top, pivot])); rig.add('turret', tur, k => spray(k, camo, () => real(k, () => launcherFoot(k)))); let mouths
    const g = rig.add('main', rig.node(tur, toUnits([0, .68, -.36]), [-.29, 0, 0]), k => spray(k, camo, () => real(k, () => { mouths = rocketTubes(k, camo) }))); rig.main = { ...g, mouth: mouths.map(toUnits) }
    return { tur }
  },
}

// ================================================================ the heavy tracked carrier sWS. z from the middle of its side plan
/** Two links of its wide dry-pin track that take turns, in metres: both have a bar across and knuckles with dark gaps between, only the first has the two horns that lead the wheels. */
export const swsLinks = [true, false].map(horned => (k, w, p) => {
  const a = w / 2, F = (P, n) => { const c = cross(sub(P[1], P[0]), sub(P[2], P[0])); k.quad(...(c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0 ? [...P].reverse() : P)) }, y = .012, h = .045, z = p * .34, t = p * .16
  begin(k, 'frame'); F([[-a, y, p / 2], [a, y, p / 2], [a, y, -p / 2], [-a, y, -p / 2]], [0, 1, 0]); F([[-a, -.02, p / 2], [a, -.02, p / 2], [a, -.02, -p / 2], [-a, -.02, -p / 2]], [0, -1, 0]); for (const s of [1, -1]) F([[s * a, y, p / 2], [s * a, -.02, p / 2], [s * a, -.02, -p / 2], [s * a, y, -p / 2]], [s, 0, 0])
  begin(k, 'metal'); F([[-a, y, z], [a, y, z], [a, h, t], [-a, h, t]], [0, 0, 1]); F([[-a, y, -z], [a, y, -z], [a, h, -t], [-a, h, -t]], [0, 0, -1]); F([[-a, h, t], [a, h, t], [a, h, -t], [-a, h, -t]], [0, 1, 0]); for (const s of [1, -1]) F([[s * a, y, z], [s * a, h, t], [s * a, h, -t], [s * a, y, -z]], [s, 0, 0])
  if (horned) for (const s of [1, -1]) for (const [m, d] of [['metal', s], ['frame', -s]]) { begin(k, m); const x = s * .095 + d * .02, u = s * .095 + d * .008; F([[x, -.02, .036], [x, -.02, -.036], [u, -.105, -.026], [u, -.105, .026]], [d, 0, 0]) }
  else { begin(k, 'ink'); for (const x of [-.38, -.19, 0, .19, .38]) F([[x * w - .02, y + .002, p / 2], [x * w + .02, y + .002, p / 2], [x * w + .02, y + .002, z * 1.02], [x * w - .02, y + .002, z * 1.02]], [0, 1, 0]) }
})
/** One pressed disc of its road wheels: a dish with a flat rim, five kidney-shaped openings, a hub like a star with five dark gaps. plain: only its shape, for the discs behind. */
const swsDisc = (k, r, x, { simple = false } = {}) => k.at(x, 0, 0, () => {
  const q = r * .9, h = .031; lx(k, [[q, -h], [r, -h], [r, h], [q, h]], { m: 'rubber', n: 22 }); if (simple) return void lx(k, [[q, h - .006], [q * .8, h - .03], [0, h - .03]], { n: 16 }), lx(k, [[0, -h + .01], [q, -h]], { m: 'frame', n: 14 })
  lx(k, [[q, h - .004], [q * .97, h + .006], [q * .86, h + .002], [q * .74, h - .022], [q * .38, h - .03], [q * .34, h - .02], [q * .2, h - .016]], { n: 22, hi: [0] }); lx(k, [[q * .2, h - .02], [q * .19, h + .035], [q * .1, h + .045], [q * .09, h + .02], [0, h + .02]], { n: 12, m: 'frame' }); lx(k, [[0, -h + .01], [q, -h]], { m: 'frame', n: 16 })
  k.one(() => { ring(5, a => k.at(h - .024, 0, 0, () => k.at(0, q * .66, 0, () => lx(k, [[1, 0], [0, 0]], { n: 10, m: 'ink' }), [0, 0, 0], [1, q * .1, q * .16]), [a, 0, 0]), .3); ring(5, a => k.at(h - .013, Math.cos(a) * q * .27, Math.sin(a) * q * .27, () => lx(k, [[q * .065, 0], [0, 0]], { n: 7, m: 'ink' })), .3) }); k.one(() => ring(5, a => k.at(h - .02, Math.cos(a) * q * .27, Math.sin(a) * q * .27, () => lx(k, [[.013, 0], [0, .013]], { n: 5, m: 'metal' })), .3 + PI / 5))
})
/** Its driving wheel: two toothed rings at the edges of the track, joined by six channel-shaped spokes that run in to a hub deep between them. */
const swsSprocket = (k, r) => {
  for (const s of [1, -1]) k.at(s * .2, 0, 0, () => { lx(k, [[r * .83, -.013], [r, -.013], [r, .013], [r * .83, .013], [r * .83, -.013]], { n: 28, hi: s > 0 ? [2] : [] }); if (s > 0) k.one(() => { ring(14, a => k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.012, p: rect(.024, .055) }, { y: .044, p: rect(.02, .014) }], { m: 'main', low: false, top: false }), [a, 0, 0])); ring(14, a => k.at(.013, Math.cos(a) * r * .91, Math.sin(a) * r * .91, () => lx(k, [[.014, 0], [0, .013]], { n: 5, m: 'metal' })), PI / 14) }) })
  lx(k, [[r * .84, -.19], [r * .28, .0], [0, .0]], { m: 'frame', n: 18 }); ring(6, a => k.at(0, 0, 0, () => { for (const z of [-1, 1]) beam(k, [.19, r * .87, z * r * .1], [.05, r * .22, z * r * .06], .012, .06, { up: [1, 0, 0], b: 0 }); panel(k, [[.165, r * .86, r * .1], [.165, r * .86, -r * .1], [.025, r * .24, -r * .06], [.025, r * .24, r * .06]], { out: [1, 0, 0], th: .008, inner: null }) }, [a, 0, 0]), .1)
  lx(k, [[r * .3, -.02], [r * .3, .1], [r * .27, .112], [r * .24, .112], [r * .23, .06]], { n: 20, hi: [1] }); lx(k, [[r * .23, .06], [r * .1, .055], [r * .09, .09], [0, .09]], { n: 14, m: 'frame' })
}
/** Its tail wheel: a double rim with six round spokes and a hub that stands out. */
const swsIdler = (k, r) => {
  for (const s of [1, -1]) lx(k, [[r * .8, s * .045 - .022], [r, s * .045 - .022], [r, s * .045 + .022], [r * .8, s * .045 + .022], [r * .8, s * .045 - .022]], { n: 24, hi: s > 0 ? [2] : [] }); lx(k, [[r * .82, -.05], [0, -.05]], { n: 18, m: 'ink' }); lx(k, [[0, -.066], [r * .82, -.066]], { n: 14, m: 'frame' })
  k.one(() => ring(6, a => k.at(.03, 0, 0, () => k.lathe([[.042, r * .1], [.024, r * .84]], { n: 7 }), [a, 0, 0]), .15)); lx(k, [[.075, -.04], [.075, .07], [.055, .1], [.055, .14], [.04, .15], [.04, .165], [0, .165]], { n: 14, hi: [1] })
}
/** The whole running gear of the sWS: five axles with three pairs of discs outside and two double discs between them, the driving wheel in front, the tail wheel behind, two tracks half a metre wide. z moves it. It stands on y = 0. */
export function swsGear(rig, { z = 0 } = {}) {
  return gear(rig, {
    half: .975 * M, w: .498 * M, pitch: .092 * M, in: .02 * M, link: swsLinks.map(f => (k, w, p) => real(k, () => f(k, w / M, p / M))), sag: .012, rest: toUnits([z + .207, z - .767, z - 1.767]),
    road: [{ at: toUnits([z + .207, z - .767, z - 1.767]), y: .44 * M, r: .375 * M, look: L((k, r) => { swsDisc(k, r, .15); swsDisc(k, r, -.155, { simple: true }); lx(k, [[.06, -.12], [.06, .13]], { n: 8, m: 'frame' }) }) }, { at: toUnits([z - .273, z - 1.273]), y: .44 * M, r: .375 * M, look: L((k, r) => { swsDisc(k, r, .032); lx(k, [[r * .9, -.063], [r, -.063], [r, -.003]], { m: 'rubber', n: 18 }) }) }],
    sprocket: { at: toUnits([z + 1.113, .6]), r: .405 * M, look: L(swsSprocket) }, idler: { at: toUnits([z - 2.56, .625]), r: .345 * M, look: L(swsIdler) },
    still: k => lean(k, () => real(k, () => { for (const q of [.207, -.273, -.767, -1.273, -1.767, -2.56]) { const y = q < -2 ? .625 : .44; k.at(-.4, y, z + q, () => lx(k, [[.045, 0], [.045, .36]], { n: 8, m: 'frame' })); if (q > -2) beam(k, [-.33, .62, z + q + .28], [-.33, y, z + q], .05, .09, { m: 'frame' }) } k.at(-.42, .6, z + 1.113, () => lx(k, [[.13, 0], [.1, .3]], { n: 12, m: 'frame' })) })),
  })
}
/** Its front wheel, 270-20: a closed dish that stands in a dark gap inside the rim, eight nuts around a hub that tapers far out; a cross-country tread. */
const swsFront = (k, r, w) => lean(k, () => { const h = w / 2, q = r * .55; tire(k, r, w, { tread: 'block', rim: .54, n: 26 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'frame', n: 18 }); lx(k, [[q, h * .5], [q * 1.05, h * .82], [q * .97, h * .88], [q * .88, h * .74], [q * .83, h * .6]], { m: 'main', hi: [1] }); lx(k, [[q * .84, h * .59], [q * .72, h * .44], [0, h * .44]], { m: 'ink', n: 20 }); lx(k, [[q * .73, h * .44], [q * .725, h * .52], [q * .68, h * .6], [q * .56, h * .66], [q * .36, h * .7], [q * .33, h * .76]], { m: 'main', hi: [1] }); lx(k, [[q * .33, h * .74], [q * .29, h * .98], [q * .17, h * 1.2], [q * .14, h * 1.55], [q * .1, h * 1.56], [q * .09, h * 1.48], [0, h * 1.48]], { m: 'main', n: 16, hi: [3] }); k.one(() => ring(8, a => k.at(h * .68, Math.cos(a) * q * .46, Math.sin(a) * q * .46, () => lx(k, [[.02, 0], [.018, .024], [0, .028]], { n: 6, m: 'metal' })), PI / 8)) })

/** Half the width of the bonnet at z, and how high its middle is. */
const swsHalf = z => .665 + (2.86 - z) * .2677, swsTop = z => 1.617 + (2.86 - z) * .0925, swsFace = y => 3.2 - (y - .87) * .125
/** The front of the sWS up to its bed: a round sheet nose with a deep-set grille, flat fenders with angular fronts, bumper, bonnet, and the open cab with its screen. no: its number. roof: the canvas over the cab. */
export function swsFrontBody(k, { no = '383203', roof = true } = {}) {
  const ringOf = (w, top, r, z) => rounded([[w, .872], [w, top], [-w, top], [-w, .872]], [0, r, r, 0], 5).map(([x, y]) => [x, y + (y > top - r * .5 ? (1 - (x / w) ** 2) * .022 : 0), typeof z === 'function' ? z(y) : z])
  const face = ringOf(.5, 1.525, .1, swsFace), G = [.37, 1.07, 1.485], N = [0, .124, .992]
  const n = face.length / 2, halfFace = face.slice(0, n), f3 = (x, y, d = 0) => [x, y, swsFace(y) + d]
  k.one(() => { husk(k, [face, ringOf(.583, 1.567, .15, y => swsFace(y) - .022), ringOf(.637, 1.597, .19, y => swsFace(y) - .085), ringOf(.66, 1.612, .2, y => swsFace(y) - .17), ringOf(.665, 1.617, .19, 2.86)], { mid: [0, 1.1, 2.6], crease: .8 }); for (const s of [1, -1]) panel(k, [...halfFace, f3(0, 1.547), f3(0, G[2]), f3(G[0], G[2]), f3(G[0], G[1]), f3(0, G[1]), f3(0, .872)].map(([x, y, z]) => [s * x, y, z]), { out: N, th: .035 }) }); const shell = k.piece
  panel(k, [f3(.39, 1.05, -.075), f3(.39, 1.505, -.075), f3(-.39, 1.505, -.075), f3(-.39, 1.05, -.075)], { out: N, m: 'ink', inner: null, th: .004 }); k.one(() => { for (let i = 0; i < 17; i++) beam(k, f3((i - 8) * .043, G[1], -.045), f3((i - 8) * .043, G[2], -.045), .01, .014, { up: [0, 0, 1], b: 0 }) }); put(k, f3(0, 1.0, .002), N, () => k.lathe([[.022, 0], [0, .001]], { n: 12, m: 'ink' })); put(k, f3(-.33, .965, .008), N, () => plateWH(k, no, { w: .47, h: .098 }))
  // the bonnet: wider and higher towards the cab, with round shoulders; its long hinges, two small lids, louvres and hooks
  const slice = z => rounded([[swsHalf(z), 1.24], [swsHalf(z), swsTop(z)], [-swsHalf(z), swsTop(z)], [-swsHalf(z), 1.24]], [0, .17, .17, 0], 5).map(([x, y]) => [x, y + (y > swsTop(z) - .1 ? (1 - (x / swsHalf(z)) ** 2) * .03 : 0), z]); husk(k, [2.865, 2.4, 1.875].map(slice), { mid: [0, 1.3], crease: .9 }); husk(k, [1.875, 1.755].map(z => slice(z).map(([x, y, q]) => [x * 1.006, y + .008, q])), { mid: [0, 1.3], crease: .9, th: .02, inner: 'frame' })
  for (const s of [1, -1]) { beam(k, [s * .14, swsTop(2.84) + .03, 2.84], [s * .14, swsTop(1.89) + .03, 1.89], .03, .014, { b: 0 }); k.at(s * .43, swsTop(2.02) + .025, 2.02, () => k.plate(rounded([[-.15, -.07], [.15, -.07], [.15, .07], [-.15, .07]], .03, 2), .012, { b: .004 }), [.09, 0, 0]) }
  k.mirror(s => {
    const side = (z, y, d = 0) => [swsHalf(z) + d, y, z], out = [1, 0, .268], fore = [-.268, 0, 1]; k.one(() => { for (let i = 0; i < 13; i++) { const z = 2.63 - i * .042; put(k, side(z, 1.405, .001), out, () => k.at(0, 0, 0, () => k.loft([{ y: 0, p: [[-.018, -.075], [.018, -.075], [.018, .075], [-.018, .075]] }, { y: .02, p: [[-.004, -.06], [.004, -.06], [.004, .06], [-.004, .06]] }], {}), [0, 0, 0])) } })
    for (const z of [2.79, 2.0]) { put(k, side(z, 1.33, .004), out, () => { box(k, .03, .02, .05, { b: .004 }); k.at(0, .014, -.035, () => box(k, .018, .018, .075, { m: 'metal', b: .004 })) }) } seam(k, side(2.86, 1.29, .001), side(1.89, 1.29, .001), out, .009)
    // the fender: flat to the bed, its front plate leans out to the bumper, a lip along its edge
    const Y = 1.267, lip = [[.83, Y], [2.99, Y], [3.165, .875], [3.055, .875], [2.915, 1.137], [.83, 1.137]]; panel(k, [[.62, Y, 2.99], [1.25, Y, 2.99], [1.25, Y, .83], [.9, Y, .83], [.9, Y, 1.8], [.65, Y, 2.86]], { out: [0, 1, 0], th: .014, inner: 'frame' }); const front = panel(k, [[.6, Y, 2.99], [1.25, Y, 2.99], [1.25, .875, 3.165], [.6, .875, 3.165]], { out: [0, .4, .9], th: .014, inner: 'frame', hi: [0] }); panel(k, lip.map(([z, y]) => [1.25, y, z]), { out: [1, 0, 0], th: .014, inner: 'frame', hi: [0] })
    // the bumper: two channels with a gap for the coupling
    const w = 1.25; bent(k, [[3.16, .7], [3.215, .71], [3.225, .73], [3.225, .855], [3.21, .877], [3.06, .877]], .125, w, .012, { inner: 'frame', hi: [2] }); panel(k, [[w, .7, 3.16], [w, .72, 3.22], [w, .866, 3.22], [w, .877, 3.06], [w, .74, 3.06]], { out: [1, 0, 0], th: .012 })
    // the lamps on the fenders; a small round lamp on the wall of the cab, the pivot of the screen
    k.at(1.05, 1.42, 2.93, () => { headlamp(k, .098, { rim: 'main' }); k.at(0, -.12, 0, () => k.lathe([[0, -.035], [.035, -.03], [.018, -.015], [.018, .04], [0, .04]], { n: 8 })) }); put(k, [.955, 1.46, 1.815], [1, 0, .15], () => k.lathe([[.045, 0], [.045, .02], [.05, .024], [.045, .035], [0, .04]], { n: 14, hi: [2] })); k.at(.965, 1.66, 1.79, () => k.lathe([[0, -.11], [.014, -.1], [.014, .1], [.024, .105], [.024, .125], [0, .13]], { n: 8 }))
    // the wall of the open cab: low, cut out behind the bonnet, with eyes for the canvas
    panel(k, [[.955, Y, 1.76], [.955, 1.7, 1.76], [.957, 1.64, 1.75], [.962, 1.5, 1.68], [1.1, 1.49, .85], [1.1, Y, .85]], { th: .018, inner: 'frame', hi: [3], out: [1, 0, .15] }); for (const z of [1.55, 1.28, 1.01]) put(k, [1.1 - (z - .85) * .166, 1.455, z], [1, 0, .16], () => box(k, .012, .012, .05, { m: 'metal', b: .003 })); seam(k, [.96, 1.27, 1.66], [.962, 1.49, 1.66], [1, 0, .16], .01)
  })
  k.at(.79, Y0, 2.9, () => { k.lathe([[.03, 0], [.018, .012], [.018, .2], [0, .2]], { n: 8 }); kit(k, [0, .15, 0], [0, 1, 0], () => notek(k), undefined, .85) }); for (const s of [1, -1]) k.at(s * 1.2, Y0, 2.95, () => widthRod(k, .42))
  // the coupling in front with its pin
  k.at(0, .79, 3.14, () => { box(k, .23, .17, .1, { m: 'frame', b: .01 }); for (const y of [.055, -.055]) k.at(0, y, .1, () => box(k, .13, .025, .14, { m: 'frame', b: .006 })); k.at(0, 0, .12, () => k.lathe([[0, -.12], [.016, -.115], [.016, .1], [.032, .105], [.032, .125], [0, .13]], { n: 10, m: 'metal' })) })
  // tools on the right fender: a spade and an axe in their brackets
  for (const z of [2.62, 1.75]) k.at(-1.13, Y0 + .012, z, () => box(k, .2, .024, .05, { b: .004 })); pipe(k, [[-1.17, Y0 + .035, 2.45], [-1.17, Y0 + .035, 1.62]], .017, 'trim', 7); k.at(-1.17, Y0 + .03, 2.6, () => k.plate(rounded([[-.09, -.15], [.09, -.15], [.07, .15], [-.07, .15]], [.03, .03, .05, .05]), .014, { m: 'frame', b: .003 })); pipe(k, [[-1.05, Y0 + .035, 2.66], [-1.05, Y0 + .035, 1.95]], .016, 'trim', 7); k.at(-1.06, Y0 + .035, 2.64, () => box(k, .16, .03, .075, { m: 'frame', b: .006 }))

  // inside: floor, bulkhead, instruments, wheel at the left, levers, two seats and the wall behind them
  plain(k, () => {
    panel(k, [[.94, 1.06, 1.8], [1.08, 1.06, .85], [-1.08, 1.06, .85], [-.94, 1.06, 1.8]], { out: [0, 1, 0], m: 'frame', th: .012 }); panel(k, [[.93, 1.06, 1.87], [.93, 1.66, 1.87], [-.93, 1.66, 1.87], [-.93, 1.06, 1.87]], { out: [0, 0, -1], m: 'frame', th: .012 }); k.at(0, 1.6, 1.77, () => dashboard(k, 1.7, .17, { dials: 5, at: .4, m: 'panel' })); k.at(.45, 1.58, 1.55, () => steeringWheel(k, .22, { tilt: .95, column: .55 })); for (const [x, z] of [[.12, 1.45], [.02, 1.5], [.2, 1.38]]) { pipe(k, [[x, 1.06, z], [x, 1.3, z - .04], [x, 1.5, z - .1]], .011, 'metal', 5); k.at(x, 1.51, z - .1, () => k.lathe([[0, -.02], [.022, 0], [0, .024]], { n: 8, m: 'ink' })) }
    for (const x of [.48, -.45]) k.at(x, 1.06, 1.1, () => seat(k, { w: x > 0 ? .5 : .85, h: .22, back: .4, l: .44 }))
  })
  panel(k, [[1.08, 1.2, .855], [1.08, 1.49, .855], [.84, 1.74, .855], [-.84, 1.74, .855], [-1.08, 1.49, .855], [-1.08, 1.2, .855]], { out: [0, 0, 1], th: .016, hi: [1, 2, 3] })
  k.at(0, 1.735, 1.79, () => windscreen(k, 1.9, .55, { panes: 2, bar: .042, th: .034, fold: -.19 })); for (const x of [.45, -.5]) beam(k, [x, 2.2, 1.725], [x - .16, 1.98, 1.772], .012, .012, { m: 'ink', b: 0 })
  if (roof) swsRoof(k); return { shell }
}
const Y0 = 1.267
/** The gable of its bed: straight walls, sharp eaves, a roof with two flat slopes. Eight points from the lower edge to the ridge. */
const gable = (w, y0, top) => [[w, y0], [w + .008, y0 + .16], [w + .004, top - .46], [w, top - .345], [w - .03, top - .3], [w * .62, top - .2], [w * .28, top - .1], [0, top]]
/** The canvas over the cab: from the top bar of the screen up to the gable of the bed, hanging a little between them, its edges loose at the sides. */
function swsRoof(k) {
  const A = [[.99, 2.225], [.985, 2.275], [.95, 2.297], [.62, 2.305], [.3, 2.31], [0, 2.315]], B = [[1.16, 2.33], [1.165, 2.43], [1.12, 2.49], [.72, 2.59], [.33, 2.69], [0, 2.775]], T = [0, .04, .2, .4, .6, .8, 1]
  const rows = T.map((t, i) => { const h = A.map(([x, y], j) => { const [X, Y] = B[j], hang = Math.sin(t * PI) * (j < 2 ? .02 : .05) + (i % 2 && j > 1 && j < 5 ? .014 : 0) - (j < 1 && i % 2 ? .035 : 0); return [lerp(x, X, t), lerp(y, Y, t) - hang, lerp(1.735, .815, t)] }); return [...h, ...h.slice(0, -1).reverse().map(flip)] })
  husk(k, rows, { m: 'metal', inner: 'frame', th: .012, mid: [0, 2.0], crease: 1.0 }); const hem = A.slice(0, 1).concat(A.slice(2)).map(([x, y]) => [x, y, 1.742]); panel(k, [...hem.map(([x, y, z]) => [x, y + .002, z]), ...hem.slice(0, -1).reverse().map(flip), [-.985, 2.215, 1.752], [.985, 2.215, 1.752]], { out: [0, 0, 1], m: 'metal', inner: null, th: .006 })
}
/** Below and behind the bed of the sWS: the deep frame, bearers, the big rear plate with the coupling, a flat chest, plates and lamps; a tank at the left behind the front wheel. */
function swsUnder(k, { no = '383203' } = {}) {
  k.at(0, .69, -.9, () => box(k, 1.24, .5, 4.4, { m: 'frame', b: .02 })); k.at(0, .83, 2.15, () => box(k, 1.24, .2, 1.8, { m: 'frame', b: .015 })); k.at(0, 1.03, -1.15, () => box(k, 1.1, .16, 3.85, { m: 'frame', b: 0 })); for (const z of [.7, -.18, -1.15, -2.1, -2.95]) k.at(0, 1.06, z, () => box(k, 2.4, .11, .09, { m: 'frame', b: .008 }))
  k.at(.72, .98, 1.8, () => { lx(k, [[0, 0], [.13, .0], [.155, .02], [.155, .38], [.13, .405], [0, .41]], { n: 18, m: 'frame', hi: [3] }); k.at(.4, 0, 0, () => lx(k, [[.03, 0], [.03, .05], [0, .055]], { n: 8, m: 'metal' })); for (const x of [.1, .3]) lx(k, [[.158, x - .015], [.162, x - .015], [.162, x + .015], [.158, x + .015]], { n: 18 }) })
  // the rear plate, the chest above it, coupling and number
  panel(k, [[.6, .96, -3.12], [.6, .5, -3.12], [.5, .42, -3.12], [-.5, .42, -3.12], [-.6, .5, -3.12], [-.6, .96, -3.12]], { out: [0, 0, -1], th: .03 }); for (const [x, y] of [[.5, .87], [.43, .87], [.5, .57], [-.5, .57]]) k.at(x, y, -3.123, () => k.lathe([[.017, 0], [0, -.001]].reverse(), { axis: 'z', n: 8, m: 'ink' })); k.at(.0, 1.06, -3.02, () => box(k, 1.15, .15, .2, { b: .01 })); k.at(0, .68, -3.13, () => { k.lathe([[0, -.2], [.06, -.2], [.085, -.12], [.06, -.02], [.13, -.02], [.13, 0], [0, 0]], { axis: 'z', m: 'frame', n: 14 }); k.at(0, 0, -.15, () => k.lathe([[0, -.1], [.018, -.09], [.018, .1], [.03, .105], [0, .13]], { n: 8, m: 'metal' })); for (const s of [1, -1]) beam(k, [s * .06, .0, -.06], [s * .28, .02, -.02], .03, .04, { m: 'frame' }) })
  put(k, [.92, .93, -3.13], [0, 0, -1], () => plateWH(k, no, { w: .44, h: .11 })); beam(k, [.92, 1.08, -3.05], [.92, .98, -3.11], .3, .014, { m: 'frame' }); k.at(.88, 1.045, -3.12, () => { box(k, .2, .08, .06, { m: 'frame', b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .042, -.008, -.032, () => brick(k, .028, .032, .006, { m: 'glass' })) }) }); k.at(-.75, 1.045, -3.1, () => { k.lathe([[0, .03], [.05, .025], [.056, -.03], [.046, -.038]].reverse(), { axis: 'z', n: 14 }); k.lathe([[.046, -.032], [0, -.038]].reverse(), { axis: 'z', n: 12, m: 'trim' }) })
}

// sWS of 1944, the heavy tracked carrier of Büssing-NAG and Tatra with its load bed: a round sheet nose with a deep-set grille between flat angular fenders, an open cab under canvas, a long wooden bed under a tilt with sharp eaves, single wheels in front, and behind them two half-metre tracks with a tall spoked driving wheel, three discs outside and two between them.
models['de-sws-supply'] = {
  family: 'de-sws', real: true, paint: { ...DE, metal: '#8a8768' },
  build(rig, u) {
    const camo = [patches({ size: 1.45, cover: .37, seed: 9, long: 1.35 }), patches({ size: 1.3, cover: .27, seed: 21, long: 1.3, m: 'trim' })], z0 = .8, z1 = -3.09
    swsGear(rig); roll(rig, [[1.05, 2.573, .515, .27]], swsFront)
    rig.add('drive', null, k => lean(k, () => real(k, () => { k.at(0, .5, 2.573, () => axle(k, .9, { live: false, r: .05 })); k.at(0, .62, 2.66, () => k.at(0, 0, 0, () => leafSpring(k, 1.5, { arch: .11, n: 5, w: .08 }), [0, PI / 2, 0])); for (const s of [1, -1]) beam(k, [s * .8, .48, 2.5], [s * .3, .6, 1.4], .05, .06, { m: 'frame' }) })))
    const g = rig.add('body', null, k => spray(k, camo, () => real(k, () => {
      swsFrontBody(k); swsUnder(k); plankBed(k, z0, z1, { w: 1.225, y: 1.2, h: .49, boards: 5, straps: 4, rear: 2 })
      // the wall between cab and bed: boards up to the roof, with a small window
      const G = gable(1.2, 1.69, 2.785), wall = [...G, ...G.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; panel(k, wall.map(([x, y]) => [x, y, z0 + .012]), { out: [0, 0, 1], th: .03 }); k.one(() => { for (let i = 0; i < 9; i++) { const y = 1.77 + i * .1, x = y < 2.45 ? 1.2 : 1.2 * (2.785 - y) / .32; if (x > .1) seam(k, [-x, y, z0 + .012], [x, y, z0 + .012], [0, 0, 1], .008) } }); panel(k, rounded([[.19, 1.98], [.19, 2.22], [-.19, 2.22], [-.19, 1.98]], .03, 2).map(([x, y]) => [x, y, z0 + .022]), { out: [0, 0, 1], th: .008, m: 'ink', inner: null }); for (const x of [.75, -.75]) beam(k, [x, 1.72, z0 + .03], [x, 2.55, z0 + .03], .06, .03, { up: [0, 0, 1] })
      tilt(k, { w: 1.252, y0: 1.66, top: 2.83, bows: [z0 - .03, -.17, -1.145, -2.12, z1 - .005], shape: gable, sag: .025, hook: .06 })
      // on the tailgate a pick and its handle, a grab rail to climb in; what it carries
      pipe(k, [[-.72, 1.66, z1 - .02], [-.72, 1.86, z1 - .03], [-.68, 1.91, z1 - .03], [-.5, 1.91, z1 - .03], [-.46, 1.86, z1 - .03], [-.46, 1.66, z1 - .02]], .017, 'frame', 7); pipe(k, [[.3, 1.55, z1 - .05], [-.32, 1.55, z1 - .05]], .017, 'trim', 7); k.at(.24, 1.55, z1 - .05, () => k.loft([{ y: -.2, p: rect(.016, .02) }, { y: -.03, p: rect(.045, .04, .008) }, { y: .03, p: rect(.045, .04, .008) }, { y: .2, p: rect(.016, .03) }], { m: 'frame' }))
      plain(k, () => { k.at(.78, 1.21, -2.55, () => crate(k, .62, .4, .85, 'main')); k.at(.76, 1.61, -2.5, () => crate(k, .56, .32, .78)); k.at(.02, 1.21, -2.5, () => crate(k, .66, .36, .9)); k.at(.0, 1.57, -2.45, () => crate(k, .6, .34, .8, 'main')); k.at(-.78, 1.21, -2.6, () => crate(k, .6, .46, .8, 'main')); k.at(-.76, 1.67, -2.5, () => crate(k, .54, .3, .74)); k.at(.4, 1.93, -2.4, () => crate(k, .8, .26, .6)); k.at(0, 1.62, -1.6, () => box(k, 2.2, .84, .9, { m: 'frame', b: 0 })) })
    })))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.85 * M, 3.4 * M]] }
    return {}
  },
}
