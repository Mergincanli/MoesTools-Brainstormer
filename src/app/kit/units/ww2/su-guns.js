// Soviet towed guns, ready to fire: trails open, the crew away. All in metres inside real(); +X is the left of the gun (where the layer sits), +Z its muzzle, y = 0 the ground.
// Drawn from photographs of museum guns, measured by several cameras at once; the main sizes are those of the service manuals.
import { ShapeUtils, Vector2 } from 'three'
import { rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { gear } from './armour.js'
import { begin, bar, bore, face, flank, round } from './uk-gun-17pdr.js'
import { M, beam, box, brick, gunTube, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 28, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 20, ...o })
/** Soviet protective green 4BO, a little lighter than on a tank: a gun is small in its picture. */
export const GREEN = { main: '#626f4a', frame: '#454b39', trim: '#94794e', panel: '#3c4229', metal: '#8a887a', rubber: '#353432', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
/** Runs fn(a, i) n times around the X axis. */
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A nut on a stud that looks along +X, r its half width. */
const nutX = (k, x, a, R, r, m = 'metal') => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [r * .92, r * .8], [r * .42, r * .9], [r * .38, r * 1.6], [0, r * 1.65]], { n: 6, m }))

/**
 * A flat plate with real openings in it: P = its corners [x, y, z], H = a list of openings, each a list of corners in the same plane. th thick to the back; out: the way it looks. hi: edges of P that are worn.
 */
export function cut(k, P, H, { m = 'main', th = .014, out = [0, 0, 1], hi = [], edge = .02 } = {}) {
  const c = mean(P), N = P.length; let n = [0, 0, 0]; P.forEach((a, i) => { n = add(n, cross(sub(a, c), sub(P[(i + 1) % N], c))) }); n = unit(n); if (dot(n, out) < 0) n = n.map(x => -x)
  const u = unit(sub(P[1], P[0])), v = cross(n, u), flat = p => new Vector2(dot(sub(p, c), u), dot(sub(p, c), v)), way = q => (ShapeUtils.area(q.map(flat)) > 0 ? q : [...q].reverse())
  const A = way(P), B = H.map(h => way(h).reverse()), all = [A, ...B].flat(), T = ShapeUtils.triangulateShape(A.map(flat), B.map(h => h.map(flat)))
  k.one(() => {
    begin(k, m); const t3 = (a, b, d, q) => (dot(cross(sub(b, a), sub(d, a)), q) < 0 ? k.tri(a, d, b, q) : k.tri(a, b, d, q)), low = p => add(p, n, -th)
    for (const t of T) { const [a, b, d] = t.map(i => all[i]); t3(a, b, d, n); t3(low(a), low(b), low(d), n.map(x => -x)) }
    for (const L of [A, ...B]) L.forEach((a, i) => { const b = L[(i + 1) % L.length]; if (Math.hypot(...sub(b, a)) < 1e-6) return; face(k, a, b, low(b), low(a), cross(sub(b, a), n)) })
    for (const i of hi) { const a = P[i], b = P[(i + 1) % N], e = unit(sub(b, a)); let w = cross(n, e); const s = P === A || A[0] === P[0] ? 1 : -1; w = w.map(x => x * s * edge); const l = n.map(x => x * .004), q = [add(a, l), add(b, l), add(add(b, l), w), add(add(a, l), w)]; if (dot(cross(sub(q[2], q[0]), sub(q[3], q[1])), n) < 0) q.reverse(); k.quad(...q, n, undefined, 1) }
  })
  return { n, c, id: k.piece }
}
/** The corners of a box with round corners in the plane of a plate: at(x, y) gives the place. */
export const pane = (at, x0, x1, y0, y1, r = .012, n = 3) => [[x1 - r, y1 - r, 0], [x1 - r, y0 + r, 1], [x0 + r, y0 + r, 2], [x0 + r, y1 - r, 3]].flatMap(([x, y, q]) => round([x, y], r, q * PI / 2, (q + 1) * PI / 2, n)).map(([x, y]) => at(x, y))

/**
 * A turned shape along +Z with windows cut through its wall: muzzle brakes. prof: [[radius, z]...], inner: the radius of the hole inside. ports: bands from front to back, [{ z0, z1, at: [angles, 0 = up, PI / 2 = left], w: half the width as an angle, r: how round its corners are, 0 = square slots }].
 */
export function ported(k, prof, ports, inner, { m = 'main', n = 28 } = {}) {
  const R = z => { for (let i = 0; i + 1 < prof.length; i++) if (z <= prof[i + 1][1] + 1e-9 && prof[i + 1][1] > prof[i][1]) return lerp(prof[i][0], prof[i + 1][0], Math.max(0, (z - prof[i][1]) / (prof[i + 1][1] - prof[i][1]))); return prof.at(-1)[0] }
  const at = (a, z, r = R(z)) => [Math.sin(a) * r, Math.cos(a) * r, z], nz = z => { const e = .003, d = (R(z + e) - R(z - e)) / (2 * e); return -d }
  const wall = (a, b, z, y) => { const P = [at(a[0], z), at(b[0], z), at(b[1], y), at(a[1], y)], N = [[a[0], z], [b[0], z], [b[1], y], [a[1], y]].map(([q, v]) => unit([Math.sin(q), Math.cos(q), nz(v)])); face(k, ...P, mean(N), N); face(k, ...[at(a[0], z, inner), at(b[0], z, inner), at(b[1], y, inner), at(a[1], y, inner)], mean(N).map(x => -x)) }
  k.one(() => {
    begin(k, m); let from = prof[0][1]; const zs = [...ports].sort((p, q) => p.z0 - q.z0)
    const full = (z, y) => { const cuts = [z, ...prof.map(p => p[1]).filter(q => q > z + 1e-6 && q < y - 1e-6), y]; for (let i = 0; i + 1 < cuts.length; i++) for (let j = 0; j < n; j++) { const a = j / n * PI * 2, b = (j + 1) / n * PI * 2; wall([a, a], [b, b], cuts[i], cuts[i + 1]) } }
    for (const { z0, z1, at: C, w, r = .02 } of zs) {
      if (z0 > from) full(from, z0); from = z1; const S = r ? 10 : 1, mid = R((z0 + z1) / 2), q = Math.min(r, (z1 - z0) / 2), half = z => { const d = Math.min(z - z0, z1 - z); return w - (d < q ? (q - Math.sqrt(Math.max(0, q * q - (q - d) ** 2))) / mid : 0) }, Z = !r ? [z0, z1] : Array.from({ length: S + 1 }, (_, i) => z0 + (z1 - z0) * (i < 5 ? [0, .15, .45, .85, 1.4][i] * q / (z1 - z0) : i > 5 ? 1 - [0, .15, .45, .85, 1.4][S - i] * q / (z1 - z0) : .5)).sort((a, b) => a - b)
      const T = [...C].sort((a, b) => a - b)
      T.forEach((c, i) => {
        const d = i + 1 < T.length ? T[i + 1] : T[0] + PI * 2, G = []; for (let j = Math.ceil((c + w + .01) / (PI * 2 / n)); j * PI * 2 / n < d - w - .01; j++) G.push(j * PI * 2 / n)
        for (let s = 0; s < S; s++) { const z = Z[s], y = Z[s + 1]; if (y - z < 1e-6) continue; const A = v => c + half(v), B = v => d - half(v); for (let j = 0; j + 1 < G.length + 2; j++) { const a = j ? [G[j - 1], G[j - 1]] : [A(z), A(y)], b = j < G.length ? [G[j], G[j]] : [B(z), B(y)]; wall(a, b, z, y) }
          for (const [f, e] of [[A, -1], [B, 1]]) { const a = f(z); face(k, at(f(z), z), at(f(y), y), at(f(y), y, inner), at(f(z), z, inner), [Math.cos(a) * e, -Math.sin(a) * e, 0]) } }
        for (const [z, e] of [[z0, 1], [z1, -1]]) { const h = half(z), g = w; for (const [a, b] of [[c - g, c + g]]) for (let j = 0; j < 4; j++) { const u = lerp(a, b, j / 4), v = lerp(a, b, (j + 1) / 4); face(k, at(u, z), at(v, z), at(v, z, inner), at(u, z, inner), [0, 0, e]) } }
      })
    }
    full(from, prof.at(-1)[1])
  })
}

// ================================================================ the 45 mm gun M-42
/** The disc wheel of the late 45 mm gun on its sponge tyre: a smooth hollow disc with a raised ring round its five nuts, a stepped rim, a long hub with a six-sided cap. */
export function carWheel(k, r, w) {
  const h = w / 2, q = r * .68; tire(k, r, w, { tread: 'none', rim: .66 }); ribTread(k, r, h, 34)
  lx(k, [[0, -h * .7], [q * .3, -h * .7], [q * .9, -h * .2], [q, -h * .74]], { m: 'main' })
  lx(k, [[q, h * .62], [q * 1.03, h * .8], [q * .985, h * .88], [q * .94, h * .8], [q * .925, h * .52], [q * .885, h * .5], [q * .87, h * .3], [q * .8, h * .22], [q * .6, h * .16], [q * .38, h * .22], [q * .36, h * .34], [q * .31, h * .36], [q * .29, h * .26], [q * .17, h * .28]], { m: 'main', hi: [1, 10], n: 34 })
  k.one(() => ring(5, a => nutX(k, h * .27, a, q * .235, r * .032, 'main')))
  // twelve small rivets join the disc to its rim
  k.one(() => ring(12, a => k.at(h * .24, Math.cos(a) * q * .815, Math.sin(a) * q * .815, () => lx(k, [[r * .022, 0], [r * .018, r * .012], [0, r * .016]], { n: 6, m: 'main' })), PI / 12))
  lx(k, [[q * .17, h * .2], [q * .165, h * .8], [q * .125, h * .84], [q * .12, h * 1.2], [q * .1, h * 1.26]], { m: 'main', n: 16, hi: [1] }); lx(k, [[q * .105, h * 1.22], [q * .1, h * 1.5], [0, h * 1.52]], { m: 'main', n: 6, hi: [1] })
}

const S45 = { y0: .37, z0: .285, k: .54, w: 1.08, fold: .296 }
/** Where a point of the shield of the 45 mm gun lies: flat in the middle, the wings swept back from their folds. */
const on45 = (x, y) => [x, y, S45.z0 - (y - S45.y0) * S45.k - Math.max(0, Math.abs(x) - S45.fold) * S45.w]
const N45 = unit([0, S45.k, 1]), W45 = s => unit([s * S45.w, S45.k, 1])

/** The gun: a long thin tube with a thicker sleeve behind, a small swell at the muzzle, a flat-topped breech that is cut open from above. z = 0 the trunnions, y = 0 the bore. */
function tube45(k) {
  gunTube(k, [[-.42, .054], [.68, .053], [.7, .0445], [1.5, .0405], [2.235, .037], [2.24, .042], [2.3, .043], [2.315, .04]], { bore: .024, n: 20 })
  // the breech: a long block, its top runs narrow into the tube
  k.at(0, 0, 0, () => { const y0 = -.128, y1 = .05, w = .074; bar(k, [[-w, y0], [w, y0], [w, y1], [-w, y1]], -.68, -.42, { b: .007 })
    bar(k, [[-w, y0], [w, y0], [w, y1], [.044, y1], [.044, -.008], ...round([0, -.01], .044, PI / 2, PI * 1.5, 8), [-.044, y1], [-w, y1]], -.775, -.68, { b: .006 })
    // the neck in front of it: from square to round
    k.at(0, 0, -.421, () => k.loft([{ y: 0, p: [[w, .1], [w, -.036], [.06, -y1 + .001], [-.06, -y1 + .001], [-w, -.036], [-w, .1], [-.05, -y0], [.05, -y0]] }, { y: .13, p: Array.from({ length: 8 }, (_, i) => { const a = PI / 8 * (5 - 2 * i); return [Math.sin(a) * .05, -Math.cos(a) * .05] }) }], { m: 'main', top: false, low: false }), [PI / 2, 0, 0]) })
  k.at(0, -.01, -.681, () => { lz(k, [[.028, -.004], [.04, -.004], [.04, 0]].reverse(), { m: 'metal', n: 16 }); lz(k, [[0, -.006], [.03, -.006]], { m: 'ink', n: 14 }) })
  // the wedge in the lower part, the opening lever and its springs on the right side
  k.at(0, -.088, -.777, () => box(k, .1, .05, .012, { m: 'metal', b: .003 }))
  k.at(-.09, -.045, -.42, () => { lz(k, [[0, -.13], [.026, -.13], [.028, -.12], [.028, .1], [.02, .115], [0, .115]], { m: 'main', n: 12 }); k.at(-.004, 0, .03, () => box(k, .062, .07, .06, { b: .008 })); k.at(.0, .005, .16, () => k.rod(.008, .16, { m: 'metal', n: 6 })) })
  k.at(-.082, -.08, -.66, () => { lx(k, [[0, -.026], [.026, -.026], [.026, .01], [0, .01]], { m: 'metal', n: 12 }); beam(k, [-.022, 0, 0], [-.022, .1, .015], .016, .028, { m: 'frame' }); beam(k, [-.016, .004, .02], [-.016, .02, .2], .014, .02, { m: 'frame' }) }); for (const [y, a, b] of [[.0, -.75, -.7], [-.02, -.62, -.52]]) beam(k, [-.079, y - .03, a], [-.079, y, b], .012, .02, { m: 'metal' })
  return 2.315
}
/** What the gun slides on: a trough with two bright rails, its six-sided front plate with three nuts; behind, the plate that guards the layer from the recoil. */
function cradle45(k) {
  bar(k, [[-.052, -.075], [.052, -.075], [.056, -.12], [.04, -.165], [-.04, -.165], [-.056, -.12]], -.36, .67, { b: .006 }); for (const s of [1, -1]) { k.at(s * .042, -.068, .16, () => box(k, .03, .026, 1.02, { b: .005 })); k.at(s * .058, -.082, .16, () => box(k, .012, .016, 1.0, { m: 'metal', b: 0 })); rivets(k, [s * .05, -.14, -.25], [s * .05, -.14, .6], 8, [s, -.3, 0], .008) }
  bar(k, [[.034, -.05], [.066, -.082], [.066, -.128], [.04, -.176], [-.04, -.176], [-.066, -.128], [-.066, -.082], [-.034, -.05]], .655, .695, { b: .006 }); for (const [x, y, r] of [[0, -.115, .021], [.046, -.1, .013], [-.046, -.1, .013]]) k.at(x, y, .694, () => { lz(k, [[r, 0], [r, .012], [r * .6, .014], [r * .55, .03], [0, .032]], { m: 'metal', n: 6 }) })
  k.at(0, -.115, -.42, () => { lz(k, [[0, -.08], [.032, -.08], [.036, -.07], [.036, .08], [0, .08]], { m: 'main', n: 12 }); k.at(0, -.045, 0, () => box(k, .03, .04, .06, { b: .006 })) })
  const g = [[-.74, .085], [-.96, .085], [-.995, .072], [-1.01, .04], [-1.01, -.06], [-.995, -.092], [-.96, -.105], [-.74, -.105]].map(([z, y]) => [.112, y, z]); panel(k, g, { out: [1, 0, 0], th: .012, hi: [0, 1, 2, 3] }); beam(k, [.1, -.1, -.3], [.106, -.06, -.76], .014, .05); beam(k, [.05, -.1, -.3], [.1, -.1, -.3], .04, .04)
}
/** A leaf hinge on a plate at (x, y), its pin across. */
const hinge = (k, at, n, up, w = .06) => put(k, at, n, () => { k.at(0, .005, 0, () => box(k, w, .008, .068, { b: 0 })); k.at(-w / 2, .012, 0, () => k.rod(.009, w, { axis: 'x', m: 'main', n: 6 })); k.one(() => { for (const x of [-.018, .018]) for (const z of [-.023, .023]) k.at(x, .008, z, () => k.lathe([[.008, 0], [0, .007]], { n: 5, m: 'main' })) }) }, up)
/** A bent hook on the front of the shield: a strap that stands off and folds outwards at its top. */
const hook = (k, at, n) => put(k, at, n, () => { k.at(0, .005, -.055, () => box(k, .044, .007, .03, { b: 0 })); beam(k, [0, .006, -.045], [0, .035, .04], .036, .006, { b: 0, up: [0, 1, 0] }); beam(k, [0, .032, .042], [0, .085, .04], .04, .007, { b: 0, up: [0, 0, 1] }); rivets(k, [-.012, .009, -.058], [.012, .009, -.058], 2, [0, 1, 0], .007) })
/** The shield, which folds down along the line of its hinges: a flat middle with a cup in its upper edge and the window of the sight, wings swept back. */
function shield45(k) {
  const o = on45, f = S45.fold, up = [...round([-.055, 1.135], .03, 0, PI * .3, 3), ...round([.022, 1.16], .05, PI * 1.28, PI * .72, 7), ...round([.13, 1.155], .05, -PI * .42, 0, 4)]
  // upper part: hinge line, left edge up, the raised left half, the cup, the lower right half
  const top = [[f, .85], [f + .008, 1.196], [f - .012, 1.206], ...up.reverse(), [-f + .008, 1.166], [-f, .85]]
  cut(k, top.map(p => o(...p)), [pane(o, .185, .272, .94, .985), pane(o, .205, .272, .888, .905, .007, 2)], { out: N45, hi: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] })
  // the shutter that slides in the window
  panel(k, [[.18, .982], [.277, .982], [.277, .886], [.18, .886]].map(([x, y]) => add(o(x, y), N45, -.018)).map((p, i) => (i < 2 ? add(p, [0, -.05, .027]) : p)), { out: N45, th: .006 })
  // lower part with the opening for the gun
  const low = [[f, .844], [f - .003, .4], ...round([f - .04, .4], .037, PI / 2, PI, 3), ...round([-f + .04, .4], .037, PI, PI * 1.5, 3), [-f + .003, .4], [-f, .844]], hole = [...round([0, .685], .07, -PI / 2, PI / 2, 9), [.072, .6], [.085, .58], [.075, .42], [-.075, .42], [-.085, .58], [-.072, .6]]
  cut(k, low.map(p => o(...p)), [hole.map(p => o(...p))], { out: N45 })
  for (const s of [1, -1]) {
    const w = s > 0 ? [[f + .008, 1.196], [.345, 1.212], [.385, 1.192], [.43, 1.2], [.458, 1.2], [.468, 1.178], [.462, 1.15], [.449, 1.1], [.443, 1.03], [.446, .96], [.444, .925]] : [[f - .008, 1.164], [.33, 1.176], [.372, 1.16], [.392, 1.135], [.408, 1.09], [.412, 1.04], [.42, .985], [.43, .945], [.432, .925]], n = W45(s)
    // the hinge line climbs to the outside, for the wing folds down with the middle
    panel(k, [[f, .88], ...w].map(([x, y]) => o(s * x, y)), { out: n, th: .014, hi: w.slice(0, -2).map((_, i) => i + 1) })
    panel(k, [[f, .874], [w.at(-1)[0], .919], [.447, .88], [.47, .79], [.487, .69], [.489, .6], [.482, .515], [.3, .445]].map(([x, y]) => o(s * x, y)), { out: n, th: .014, hi: [2, 3, 4, 5] })
    for (const x of [.335, .405]) hinge(k, add(o(s * x, .877 + (x - f) * .3), n, .002), n, [0, 1, -.54]); hook(k, add(o(s * .43, .8), n, .002), n)
    for (const [a, b, c] of [[[.312, 1.13], [.312, 1.09], 2], [[.312, .82], [.312, .62], 4], [[.312, .56], [.312, .48], 3], [[.34, .8], [.34, .74], 2], [[.42, .74], [.4, .62], 2], [[.36, .58], [.36, .58], 1]]) rivets(k, o(s * a[0], a[1]), o(s * b[0], b[1]), c, n, .009)
    for (const [a, b, c] of [[[.275, 1.13], [.275, 1.09], 2], [[.275, .82], [.275, .62], 4], [[.275, .54], [.275, .46], 3], [[.12, 1.07], [.12, 1.07], 1], [[.15, .7], [.15, .7], 1]]) rivets(k, o(s * a[0], a[1]), o(s * b[0], b[1]), c, N45, .009)
    // a round washer with its nut on each side of the gun, a small square hole below it
    put(k, o(s * .141, .555), N45, () => { k.lathe([[.036, 0], [.036, .005], [.018, .006], [.018, .02], [.009, .022], [.009, .03], [0, .031]], { m: 'main', n: 16 }) }); put(k, o(s * .145, .5), N45, () => k.at(0, .003, 0, () => box(k, .03, .008, .03, { m: 'ink', b: 0 })))
    hook(k, add(o(s > 0 ? .135 : -.15, .77), N45, .002), N45)
    // behind: the stays, from the wing down to the saddle
    pipe(k, [add(o(s * .38, .84), n, -.03), [s * .17, .58, -.12]], .011, 'main', 6); put(k, add(o(s * .38, .84), n, -.016), n.map(x => -x), () => box(k, .05, .012, .05, { b: 0 }))
  }
  for (const x of [-.235, 0, .225]) hinge(k, add(o(x, .847), N45, .002), N45, [0, 1, -.54])
  // behind the right half a flat box for the sight; beside the window the rails of its shutter
  put(k, add(o(-.145, 1.03), N45, -.014), N45.map(x => -x), () => { k.at(0, .03, 0, () => box(k, .23, .06, .12, { b: .006 })); k.at(0, .064, .05, () => box(k, .24, .008, .03, { b: 0 })) }); for (const x of [.172, .285]) put(k, add(o(x, .99), N45, -.014), N45.map(q => -q), () => k.at(0, .008, 0, () => box(k, .014, .016, .24, { b: 0 })))
}
/** One leg of the trail, for the left side: a drawn tube with clips, its cast end with a flat eye, a handle and a folded spade. */
function leg45(k, s, open = .53) {
  const at = [.345, .385, -.2], l = 2.3, y1 = .168
  k.at(.345, .39, -.16, () => { k.lathe([[0, -.095], [.05, -.095], [.05, .095], [.03, .105], [.03, .125], [0, .125]], { m: 'main', n: 14, hi: [2] }) })
  k.at(...at, () => {
    lz(k, [[0, -.05], [.05, -.05], [.052, 0], [.052, .3], [.047, .31], [.047, .72], [.041, .73], [.0385, l - .28], [0, l - .28]], { m: 'main', n: 14, hi: [1] })
    for (const z of [.33, .98, 1.32, 1.62, 1.86]) lz(k, [[.036, z], [.047, z], [.047, z + .022], [.036, z + .022]], { m: 'main', n: 14 }); for (const z of [1.33, 1.87]) k.at(-.0, -.055, z, () => box(k, .022, .03, .022, { b: 0 })); k.at(.0, .06, .99, () => box(k, .04, .04, .035, { b: .005 })); k.at(.045, .045, .99, () => box(k, .03, .02, .03, { m: 'metal', b: 0 })); k.at(0, .058, .33, () => box(k, .05, .03, .06, { b: .005 }))
    // the end: a ridge along the top, a flat wedge with the round eye, a rib to the outside
    k.at(0, 0, l - .42, () => {
      flank(k, 0, [[.0, .045], [.3, .035], [.34, .02], [.34, -.045], [.16, -.05], [.0, -.04]], .07, { b: .008 }); flank(k, -.012, [[-.02, .06], [.2, .058], [.27, .036], [.27, .02], [-.02, .02]], .034, { b: .006 })
      const eye = [[-.055, .16], [.06, .16], ...Array.from({ length: 9 }, (_, i) => { const a = PI * .5 - i / 8 * PI; return [.012 + Math.sin(a) * .054, .43 + Math.cos(a) * .054] })]
      k.at(0, -.02, 0, () => k.plate(eye, .036, { b: .007 })); k.at(.012, .017, .43, () => { k.lathe([[.027, .0], [.037, .0], [.036, .006], [.027, .006]], { m: 'main', n: 16 }); k.lathe([[.028, .001], [0, .002]], { m: 'ink', n: 14 }) })
      panel(k, [[-.05, .0, .1], [-.13, -.01, .33], [-.12, -.02, .36], [-.04, .0, .34]], { out: [0, 1, 0], th: .02 }); pipe(k, [[-.05, .0, .08], [-.075, .09, .1], [-.09, .12, .16], [-.105, .11, .24], [-.115, .0, .29]], .011, 'main', 7)
      // the pin and its ear that lock both legs together: on the inner side
      if (s > 0) { k.at(.055, .01, .1, () => box(k, .06, .05, .07, { b: .008 })); k.at(.05, .035, .07, () => lx(k, [[0, -.03], [.016, -.03], [.016, .05], [.026, .052], [.026, .075], [0, .08]], { m: 'metal', n: 10 })) } else { k.at(.06, .01, .1, () => box(k, .07, .05, .05, { b: .01 })); k.at(.09, .01, .1, () => lx(k, [[.02, 0], [.022, .03], [.006, .075], [0, .076]], { m: 'metal', n: 10 })) }
      // the spade: a blade folded like a roof, with a flange round it
      const q = (x, y, z) => [x, y, z]; for (const e of [1, -1]) { panel(k, [q(0, -.035, .3), q(e * .115, -.035, .25), q(e * .12, -.11, .2), q(e * .1, -.15, .18), q(0, -.165, .24)], { out: [e * .4, 0, 1], th: .014, hi: [0] }); panel(k, [q(e * .118, -.035, .26), q(e * .122, -.12, .21), q(e * .095, -.12, .13), q(e * .06, -.04, .1)], { out: [e, 0, 0], th: .012 }) } k.at(0, -.035, .2, () => box(k, .2, .014, .18, { b: .004 }))
    })
  }, [Math.asin((at[1] - y1) / l), PI - open, 0])
}
/** The carriage below: a hollow beam, on each end a sprung stub axle in its housing with the round spring drum; the fixed strip of armour and the flap that hangs from it. */
function carriage45(k) {
  k.at(0, .39, -.02, () => box(k, .74, .12, .17, { b: .014 })); k.at(0, .46, 0, () => k.lathe([[.15, 0], [.15, .025], [.12, .035], [0, .035]], { m: 'main', n: 22, hi: [1] }))
  k.mirror(s => {
    k.at(.44, .4, 0, () => box(k, .16, .1, .13, { b: .014 })); k.at(.44, .46, 0, () => box(k, .12, .03, .09, { b: .006 })); rivets(k, [.4, .475, .025], [.48, .475, .025], 3, [0, 1, 0], .011, 'metal'); rivets(k, [.4, .475, -.025], [.48, .475, -.025], 3, [0, 1, 0], .011, 'metal')
    k.at(.475, .315, 0, () => { lz(k, [[0, -.1], [.04, -.1], [.058, -.085], [.058, .1], [.05, .108], [.016, .108], [.016, .102], [0, .102]], { m: 'main', n: 18, hi: [4] }); lz(k, [[.017, .109], [0, .11]], { m: 'ink', n: 6 }) })
    k.at(0, .38, 0, () => lx(k, [[0, .5], [.036, .5], [.036, .57], [.05, .575], [.05, .63], [0, .63]], { m: 'main', n: 16 }))
    k.at(.545, .42, -.02, () => { k.lathe([[0, 0], [.009, 0], [.009, .13], [.013, .135], [.013, .15], [0, .155]], { m: 'metal', n: 8 }); k.at(0, .0, 0, () => box(k, .03, .03, .04, { m: 'metal', b: .005 })) })
    for (const y of [.3, .47]) k.at(.345, y, -.13, () => box(k, .12, .022, .14, { b: .006 }))
    leg45(k, s)
  })
  // the strip of armour in front of the axle, higher at both ends, and the flap below it on two hinges
  panel(k, [[.5, .31], [.5, .455], [.455, .455], [.455, .435], [.34, .435], [.34, .42], [-.34, .42], [-.34, .435], [-.455, .435], [-.455, .455], [-.5, .455], [-.5, .31]].map(([x, y]) => [x, y, .12]), { out: [0, 0, 1], th: .012 }); for (const s of [1, -1]) { rivets(k, [s * .36, .4, .12], [s * .36, .34, .12], 2, [0, 0, 1], .011); beam(k, [s * .3, .38, .11], [s * .3, .38, .06], .04, .06) }
  const f = panel(k, [[.478, .3], [.478, .15], [.462, .115], [.44, .105], [-.44, .105], [-.462, .115], [-.478, .15], [-.478, .3]].map(([x, y]) => [x, y, .125 + (.3 - y) * .24]), { out: [0, 0, 1], th: .012, hi: [7] }); for (const x of [.42, .33, -.33, -.42]) put(k, [x, .303, .128], f.n, () => { k.at(0, .005, 0, () => box(k, .03, .01, .07, { b: 0 })); k.at(-.022, .012, .004, () => k.rod(.009, .044, { axis: 'x', m: 'main', n: 6 })) }, [0, 1, 0]); put(k, [-.3, .23, .143], f.n, () => { k.at(0, .005, -.01, () => box(k, .05, .008, .04, { b: 0 })); beam(k, [0, .008, .0], [0, .04, .035], .035, .006, { b: 0 }) }, [0, 1, 0])
}
/** What turns on it below the shield: the cheeks with the trunnions, the toothed arc, both hand wheels on their shafts and the telescope, all at the left. */
function layer45(k) {
  k.at(0, .52, -.02, () => box(k, .27, .05, .28, { b: .012 })); for (const s of [1, -1]) { flank(k, s * .105, [[.12, .5], [.1, .62], [.04, .745], [-.04, .745], [-.1, .66], [-.2, .5]], .03, { b: .006 }); k.at(s * .12, .71, 0, () => lx(k, [[.036, 0], [.036, s * .02], [.02, s * .024], [0, s * .024]].map(p => p), { m: 'main', n: 14 })); beam(k, [s * .13, .53, .1], [s * .2, .5, .2], .03, .03) }
  // gear boxes, shafts and the two solid wheels
  k.at(.17, .56, -.16, () => box(k, .1, .11, .13, { b: .014 })); pipe(k, [[.15, .57, -.14], [.31, .72, -.42]], .019, 'main', 9); const a = unit([.16, .15, -.28]); put(k, [.31, .72, -.42], a, () => { k.lathe([[0, -.012], [.03, -.012], [.056, 0], [.062, .004], [.06, .012], [.05, .01], [.02, .004], [.016, .03], [0, .032]], { m: 'main', n: 22, hi: [3] }); k.at(.042, .008, 0, () => k.lathe([[.01, 0], [.013, .04], [0, .045]], { m: 'trim', n: 8 })) })
  k.at(.25, .5, -.2, () => box(k, .09, .09, .12, { b: .014 })); pipe(k, [[.26, .5, -.2], [.285, .5, -.44]], .017, 'main', 9); put(k, [.286, .5, -.44], [.1, 0, -1], () => { k.lathe([[0, -.014], [.04, -.014], [.07, 0], [.078, .004], [.076, .014], [.064, .012], [.024, .004], [.02, .02], [0, .022]], { m: 'main', n: 24, hi: [3] }); k.at(0, .01, .052, () => k.lathe([[.011, 0], [.014, .045], [0, .05]], { m: 'trim', n: 8 })) })
  // the telescope on its upright arm; its head looks through the window
  k.at(.2, 0, -.13, () => { flank(k, 0, [[.03, .6], [.02, .9], [-.03, .9], [-.03, .6]], .035, { b: .005 }) }); k.at(.2, .93, -.18, () => { k.at(0, -.01, .04, () => box(k, .06, .06, .07, { m: 'frame', b: .008 })); lz(k, [[0, -.17], [.02, -.17], [.027, -.15], [.027, -.1], [.019, -.09], [.019, .11], [.023, .115], [.023, .14], [0, .14]], { m: 'frame', n: 12, hi: [2] }); lz(k, [[.02, .141], [0, .142]], { m: 'glass', n: 12 }); k.at(.035, -.01, -.02, () => lx(k, [[0, 0], [.018, 0], [.018, .025], [0, .028]], { m: 'metal', n: 10 })) })
}
// 45 mm M-42, the anti-tank gun of 1942 with the disc wheels of the later ones: low and small, a very long thin tube with a sleeve behind and only a swell at its end, a shield that leans far back with a cup in its upper edge, folded wings and a row of hinges across it, two thin trails with folded spades. 4.89 m on the road, bore 0.71 m high.
models['su-45mm-m1942'] = {
  family: 'su-45mm-gun', real: true, paint: GREEN,
  build(rig) {
    const Y = .71, up = .02; let end = 0
    roll(rig, [[.67, 0, .38, .155]], (k, r, w) => carWheel(k, r, w), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage45(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { shield45(k); layer45(k) }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, 0, () => { cradle45(k); k.moving('recoil', [0, 0, 0], () => { end = tube45(k) }) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end) * M, Math.cos(up) * end * M]] }; return { tur }
  },
}

// ================================================================ the 76 mm gun ZiS-3
/** The lorry wheel of the GAZ-AA on a sponge tyre: a disc with five windows that get narrow to the middle, a raised flange with five nuts, a cap like half a ball. windows: how many, holes: their size. */
export function lorryWheel(k, r, w, { windows = 5, wide = .285 } = {}) {
  const h = w / 2, q = r * .665; tire(k, r, w, { tread: 'none', rim: .65 }); ribTread(k, r, h)
  lx(k, [[q * .5, -h * .3], [q * .93, -h * .3], [q, -h * .7]], { m: 'frame' }); lx(k, [[0, -h * .8], [q * .3, -h * .8], [q * .34, -h * .1]], { m: 'main', n: 18 })
  lx(k, [[q, h * .62], [q * 1.03, h * .78], [q * .985, h * .86], [q * .955, h * .8], [q * .95, h * .5], [q * .91, h * .46], [q * .87, h * .3]], { m: 'main', hi: [1] })
  // the disc, bent out to the middle, with real windows
  const x = t => lerp(h * .55, h * .28, Math.max(0, Math.min(1, (t - .42) / .45))), at = (a, t) => [x(t), Math.cos(a) * q * t, Math.sin(a) * q * t], T = [.44, .475, .51, .62, .8, .865, .88], half = [0, 0, .13, .215, wide, wide * .86, 0], N = windows
  k.one(() => { begin(k, 'main'); ring(N, c => { const d = PI * 2 / N; for (let i = 0; i + 1 < T.length; i++) for (let j = 0; j < 5; j++) { const A = (t, u) => at(lerp(c + half[t], c + d - half[t], u), T[t]), P = [A(i, j / 5), A(i, (j + 1) / 5), A(i + 1, (j + 1) / 5), A(i + 1, j / 5)]; face(k, ...P, [1, 0, 0]); face(k, ...P.map(p => [p[0] - .008, p[1], p[2]]), [-1, 0, 0]) }
    for (const [i, s] of [[1, 1], [5, -1]]) for (let j = 0; j < 1; j++) { const a = i === 1 ? 2 : 5; if (s > 0) face(k, at(c - half[a], T[1]), at(c + half[a], T[1]), at(c + half[a], T[2]), at(c - half[a], T[2]), [1, 0, 0]); else face(k, at(c - half[a], T[5]), at(c + half[a], T[5]), at(c + half[a], T[6]), at(c - half[a], T[6]), [1, 0, 0]) } }) })
  lx(k, [[q * .46, h * .5], [q * .455, h * .66], [q * .43, h * .7], [q * .24, h * .72], [q * .21, h * .6]], { m: 'main', n: N * 4, hi: [1] }); k.one(() => ring(5, a => nutX(k, h * .7, a, q * .335, r * .034, 'main'), PI / 5))
  lx(k, [[q * .2, h * .5], [q * .2, h * .95], [q * .17, h * 1.16], [q * .1, h * 1.3], [0, h * 1.35]], { m: 'main', n: 18, soft: true })
}
/** The tread of the Soviet sponge tyre: three grooves round the middle and notches in both shoulders. */
export function ribTread(k, r, h, n = 36) {
  k.one(() => { begin(k, 'ink'); for (const x of [-.2, 0, .2]) lx(k, [[r * 1.002, h * x - .003], [r * 1.002, h * x + .003]], { m: 'ink', n: 36 }) })
  k.one(() => { begin(k, 'ink'); for (const s of [1, -1]) ring(n, a => { const b = a + (s > 0 ? 0 : PI / n), at = (x, R, d) => [s * x * h, Math.cos(b + d) * R, Math.sin(b + d) * R], e = .8 / n, L = [[.42, r * 1.003], [.64, r * 1.002], [.9, r * .955], [.985, r * .9]]; for (let j = 0; j < 3; j++) { const [p, o] = [L[j], L[j + 1]]; face(k, at(p[0], p[1], -e), at(p[0], p[1], e), at(o[0] + .012, o[1], e), at(o[0] + .012, o[1], -e), [s * (j ? .6 : 0), Math.cos(b), Math.sin(b)]) } }) })
}
const onZ = (x, y) => [x, y, .05 - (y - .63) * .4], NZ = unit([0, .4, 1])

/** The gun: z = 0 the axle, y = 0 the bore. All of this runs back at a shot: the tube with its brake, the yoke in front, the cylinder above. long: the 57 mm tube of the ZiS-2 in its place, 4.16 m with the breech and without a brake. */
function tube76(k, long = false) {
  if (long) gunTube(k, [[-.28, .066], [.1, .064], [.42, .06], [.9, .055], [.91, .0505], [2.2, .0455], [3.59, .042], [3.605, .039]], { bore: .0285, n: 22 }); else gunTube(k, [[-.28, .066], [.42, .064], [.43, .06], [.9, .06], [.91, .0525], [2.28, .0445]], { bore: .038, n: 22 })
  lz(k, [[.066, .56], [.075, .565], [.075, .665], [.066, .67]], { m: 'main', hi: [1] }); k.at(0, .078, .615, () => { box(k, .05, .05, .06, { b: .006 }); k.at(.045, -.01, 0, () => box(k, .03, .03, .05, { b: .004 })) })
  // the brake: a collar, a neck that grows, two windows on each side and a thick ring in front
  if (!long) {
    lz(k, [[.044, 2.27], [.0555, 2.275], [.0555, 2.325], [.053, 2.33]], { m: 'main', hi: [1] }); k.at(.0, .055, 2.3, () => box(k, .02, .012, .03, { b: 0 }))
    ported(k, [[.053, 2.325], [.057, 2.37], [.068, 2.43], [.073, 2.5], [.074, 2.67], [.072, 2.695], [.062, 2.707]], [{ z0: 2.425, z1: 2.492, at: [PI / 2, -PI / 2], w: .62, r: .018 }, { z0: 2.52, z1: 2.648, at: [PI / 2, -PI / 2], w: .72, r: .024 }], .046)
    lz(k, [[.062, 2.707], [.05, 2.709], [.05, 2.716], [.042, 2.716], [.04, 2.69]], { m: 'main', n: 24 }); lz(k, [[.041, 2.69], [0, 2.69]].map(([r]) => [r, 2.33]), { m: 'ink' }); lz(k, [[.0445, 2.335], [0, 2.336]], { m: 'ink' })
  }
  // the breech: a tall block whose upper back edge is cut off, open from above
  const w = .1, side = [[-.2, -.15], [-.2, .085], [-.47, .085], [-.555, .0], [-.555, -.15]]
  flank(k, 0, [[-.2, -.15], [-.2, .085], [-.36, .085], [-.36, -.15]], w * 2, { b: .01 })
  for (const s of [1, -1]) flank(k, s * (w + .048) / 2, [[-.355, -.15], [-.355, .085], [-.47, .085], [-.555, .0], [-.555, -.15]], w - .048, { b: .009 }); flank(k, 0, [[-.355, -.15], [-.355, -.05], [-.553, -.05], [-.553, -.15]], .1, { b: 0 }); k.at(0, 0, -.555, () => k.loft([{ y: 0, p: [[-.049, .15], [.049, .15], ...round([0, .0], .049, PI / 2, -PI / 2, 8).map(([x, y]) => [x, y])] }, { y: .19, p: [[-.049, .15], [.049, .15], ...round([0, .0], .049, PI / 2, -PI / 2, 8).map(([x, y]) => [x, y])] }], { m: 'main' }), [PI / 2, 0, 0])
  k.at(0, .0, -.361, () => { box(k, .094, .15, .012, { m: 'metal', b: 0 }) ; lz(k, [[.036, -.01], [.046, -.01], [.046, 0]].reverse(), { m: 'metal', n: 16 }); lz(k, [[0, -.012], [.037, -.012]], { m: 'ink', n: 16 }) })
  for (const x of [-.03, .03]) k.at(x, -.12, -.556, () => lz(k, [[0, -.004], [.01, -.004], [.01, 0]], { m: 'ink', n: 8 })); k.at(-.07, .088, -.36, () => box(k, .02, .008, .12, { m: 'ink', b: 0 }))
  // on the right side the opening lever, its link and the spring case
  k.at(-.104, -.1, -.4, () => { lx(k, [[0, -.045], [.032, -.045], [.032, .0], [0, .0]], { m: 'main', n: 14 }); beam(k, [-.03, 0, 0], [-.03, .19, -.02], .018, .034, { m: 'metal' }); beam(k, [-.018, .0, .0], [-.018, .09, .19], .014, .026) }); k.at(-.12, .0, -.12, () => lz(k, [[0, -.12], [.018, -.12], [.024, -.1], [.024, .1], [0, .1]], { m: 'main', n: 12 })); k.at(-.104, -.02, -.34, () => box(k, .012, .05, .1, { m: 'metal', b: 0 }))
  // the yoke round the tube in front: a triangle with a hole in each side, its foot on the slide, its top on the bolt of the upper cylinder
  for (const s of [1, -1]) cut(k, [[-.075, 1.07], [-.075, .84], [-.03, .86], [.08, .93], [.165, .955], [.17, 1.02], [.12, 1.035], [-.03, 1.045]].map(([y, z]) => [s * (y > .05 ? .04 : .066), y, z]), [[[.055, .955], [.055, .985], [.03, 1.005], [-.02, 1.005], [-.035, .98], [-.03, .94], [.0, .925]].map(([y, z]) => [s * (y > .05 ? .041 : .066), y, z])], { out: [s, 0, 0], th: .014 })
  bar(k, [[-.07, -.08], [.07, -.08], [.07, .02], [.05, .09], [.042, .165], [.02, .185], [-.02, .185], [-.042, .165], [-.05, .09], [-.07, .02]], .975, 1.005, { b: .006 }); put(k, [0, .09, 1.007], [0, 0, 1], () => k.plate([[-.028, -.012], [.028, -.012], [.028, .012], [-.028, .012]], .003, { m: 'ink', b: 0 })); lz(k, [[.068, .995], [.068, 1.02], [.055, 1.025], [.0525, 1.025]], { m: 'main' }); k.at(0, .143, .99, () => lz(k, [[.026, 0], [.026, .025], [.02, .03], [.02, .055], [.012, .056], [.01, .075], [0, .077]], { m: 'metal', n: 6 }))
  bar(k, [[-.085, -.085], [.085, -.085], [.09, -.12], [-.09, -.12]], .5, 1.075, { b: .006 }); for (const s of [1, -1]) { beam(k, [s * .06, -.03, .615], [s * .07, -.09, .6], .035, .12); rivets(k, [s * .075, -.083, .7], [s * .075, -.083, .84], 2, [0, 1, 0], .008, 'metal') }
  // the cylinder above: a neck and a nut in front, a sleeve of sheet round the body, a thinner end behind the shield
  k.at(0, .143, 0, () => { lz(k, [[0, -.335], [.02, -.335], [.022, -.325], [.034, -.32], [.036, -.3], [.036, -.14], [.05, -.135], [.056, -.12], [.056, .02], [.061, .025], [.061, .77], [.058, .79], [.045, .8], [.045, .84], [.034, .85], [.034, .99], [0, .99]], { m: 'main', n: 22, hi: [2, 10, 15] }); lz(k, [[.0615, .7], [.064, .705], [.064, .72], [.0615, .725]], { m: 'main', n: 22 }); lz(k, [[.012, -.337], [0, -.336]].reverse().map(([r, z]) => [r, z]), { m: 'ink', n: 8 }) })
  k.at(0, .11, -.2, () => { box(k, .07, .05, .1, { b: .008 }); for (const x of [-.02, .02]) k.at(x, .06, 0, () => k.lathe([[.012, 0], [.012, .014], [0, .016]], { n: 6, m: 'main' })) })
  return long ? 3.605 : 2.716
}
/** The cradle that stays: a long trough with the round-edged cap and big nut of the brake in front, and two rails that stick out far behind the breech. */
function cradle76(k) {
  const oct = (w, a, b, c) => [[w, a], [w, a - c], [w - c * .9, b], [-w + c * .9, b], [-w, a - c], [-w, a]]
  bar(k, oct(.075, -.12, -.215, .05), -.3, 1.03, { b: .006 }); for (const s of [1, -1]) k.at(s * .083, -.125, .3, () => box(k, .022, .022, 1.5, { b: .005 }))
  bar(k, [[.05, -.075], [.086, -.105], [.086, -.165], [.045, -.232], [-.045, -.232], [-.086, -.165], [-.086, -.105], [-.05, -.075]], 1.02, 1.075, { b: .01 }); bar(k, [[.05, -.078], [.083, -.106], [.083, -.164], [.044, -.228], [-.044, -.228], [-.083, -.164], [-.083, -.106], [-.05, -.078]], .84, 1.02, { b: 0 }); k.at(0, -.152, 1.075, () => { lz(k, [[.032, 0], [.032, .006], [.026, .008], [.024, .026], [0, .028]], { m: 'metal', n: 6 }); k.at(0, 0, .029, () => box(k, .036, .006, .003, { m: 'ink', b: 0 }), [0, 0, .4]) })
  // behind: two channels tied by blocks, with a long bolt across the end
  for (const s of [1, -1]) { k.at(s * .07, -.17, -.66, () => { box(k, .016, .07, .76, { b: .004 }); k.at(s * .008, .035, 0, () => box(k, .034, .012, .76, { m: 'metal', b: .003 })) }) } k.at(0, -.2, -.66, () => box(k, .14, .014, .74, { b: .003 })); bar(k, [[-.075, -.14], [.075, -.14], [.075, -.235], [-.075, -.235]], -1.0, -.9, { b: .01 }); k.at(0, -.2, -.95, () => lx(k, [[0, -.13], [.022, -.13], [.022, -.1], [.03, -.098], [.03, .1], [0, .1]], { m: 'main', n: 12 })); k.at(0, -.165, -.66, () => { lz(k, [[0, -.3], [.02, -.3], [.02, .3], [0, .3]], { m: 'main', n: 10 }) })
  // the plate between the layer and the gun, with a slot for the firing lever
  cut(k, [[.1, -.44], [.1, -.68], [.075, -.73], [.03, -.745], [-.15, -.745], [-.19, -.72], [-.2, -.68], [-.2, -.42], [-.12, -.36], [.05, -.4]].map(([y, z]) => [.14, y, z]), [[[.0, -.5], [.0, -.57], [-.045, -.57], [-.045, -.5]].map(([y, z]) => [.14, y, z])], { out: [1, 0, 0], th: .01, hi: [0, 1, 2, 3, 4] }); beam(k, [.075, -.17, -.45], [.132, -.15, -.5], .05, .04); beam(k, [.075, -.17, -.3], [.13, -.15, -.42], .04, .04); k.at(.15, -.1, -.66, () => { beam(k, [0, .03, .03], [.02, -.03, -.02], .012, .03, { m: 'metal' }) })
}
/** The shield: one flat plate that leans back, in two halves riveted together above the gun, square shoulders, a round step over each wheel; behind it two satchels, a box and the shutter of the sight. low: how much lower the window sits, .18 on the ZiS-2. */
function shield76(k, low = 0) {
  const o = onZ, half = (s, inner) => [[0, 1.375], ...round([.745 - .035, 1.375 - .035], .035, 0, PI / 2, 4), ...round([.745 - .015, .92 + .015], .015, PI / 2, PI, 2), ...round([.655, .82], .1, 0, -PI / 2, 5), ...round([.55 - .012, .652], .012, PI / 2, PI, 1), ...round([.55, .59], .05, 0, -PI / 2, 3).map(([x, y]) => [x - .0, y]), ...round([.475, .605], .02, PI / 2, PI, 2), ...inner].map(([x, y]) => o(s * x, y))
  const arch = round([0, 1.075], .1, PI / 2, 0, 6), L = half(1, [[.3, .585], [.262, .62], [.25, .66], [.25, .83], [.235, .85], [.12, .87], [.1, .9], ...arch]), R = half(-1, [[.2, .585], [.17, .62], [.17, .86], [.115, .89], [.1, .92], ...arch])
  k.one(() => { cut(k, L, [pane(o, .19, .31, 1.15 - low, 1.3 - low, .012, 2)], { out: NZ, hi: [0, 1, 2, 3, 4], th: .012 }); cut(k, R, [], { out: NZ, hi: [0, 1, 2, 3, 4], th: .012 }) })
  k.at(0, 0, 0, () => { begin(k, 'ink'); const a = o(.0, 1.374), b = o(.0, 1.176); face(k, ...[[-.0025, 1.374], [.0025, 1.374], [.0025, 1.176], [-.0025, 1.176]].map(p => add(o(...p), NZ, .003)), NZ) })
  for (const s of [1, -1]) { rivets(k, o(s * .02, 1.355), o(s * .02, 1.2), 5, NZ, .0085); rivets(k, o(s * .058, 1.34), o(s * .058, 1.215), 4, NZ, .0085); for (const [x, y] of [[.09, 1.17], [.12, 1.1]]) rivets(k, o(s * x, y), o(s * x, y), 1, NZ, .0085) }
  for (const x of [.168, .332]) rivets(k, o(x, 1.33 - low), o(x, 1.09 - low), 4, NZ, .0085); for (const [x, y] of [[.43, 1.15], [.565, 1.14], [.5, .95], [.3, .72], [.47, .7], [.4, .62], [-.5, 1.12], [-.4, 1.13], [.25, 1.34]]) rivets(k, o(x, y), o(x, y), 1, NZ, .0085)
  const back = NZ.map(x => -x), B = (x, y, d = .013) => add(o(x, y), NZ, -d)
  put(k, B(0, 1.275), back, () => k.at(0, .004, 0, () => box(k, .15, .008, .2, { b: 0 }))); for (const s of [1, -1]) { rivets(k, B(s * .02, 1.355, .02), B(s * .02, 1.2, .02), 4, back, .009); rivets(k, B(s * .055, 1.33, .02), B(s * .055, 1.23, .02), 3, back, .009) }
  put(k, B(0, 1.075), back, () => k.at(0, 0, 0, () => { const N = 9; k.one(() => { for (let i = 0; i < N; i++) { const a = lerp(-PI * .5, PI * .5, i / N), b = lerp(-PI * .5, PI * .5, (i + 1) / N); beam(k, [Math.sin(a) * .106, .02, Math.cos(a) * .106], [Math.sin(b) * .106, .02, Math.cos(b) * .106], .012, .04, { b: 0 }) } }) }))
  // the shutter of the sight between two rails, one of them toothed, and its catch
  put(k, B(.25, 1.13 - low), back, () => { k.at(0, .008, -.035, () => box(k, .135, .008, .19, { b: 0 })); k.at(0, .025, -.03, () => k.lathe([[.008, -.015], [.008, .02], [0, .022]], { n: 6, m: 'main' })); k.at(.0, .014, .055, () => box(k, .12, .012, .02, { b: 0 })); for (const x of [-.078, .078]) k.at(x, .012, .02, () => box(k, .02, .024, .33, { b: .003 })); k.one(() => { for (let i = 0; i < 13; i++) k.at(-.066, .02, -.13 + i * .024, () => brick(k, .012, .016, .011)) }); k.at(-.045, .02, -.07, () => box(k, .04, .02, .04, { m: 'metal', b: .003 })) })
  // the round satchel at the right, the square one at the far left, a box below it
  put(k, B(-.335, 1.09), back, () => { const p = q => [[-.09 * q, 0], [.09 * q, 0], [.09 * q, .06 * q], [.05 * q, .11 * q], [-.05 * q, .11 * q], [-.09 * q, .06 * q]].map(([x, y]) => [x, -y]); k.at(0, 0, -.13, () => k.loft([{ y: 0, p: p(.9) }, { y: .02, p: p(.95) }, { y: .22, p: p(1) }], { m: 'main' }), [PI / 2, 0, 0]); k.at(0, 0, .09, () => k.loft([{ y: 0, p: p(1.06) }, { y: .03, p: p(1.06) }, { y: .036, p: p(.98), hi: 1 }], { m: 'main' }), [PI / 2, 0, 0]); k.at(.0, .118, .055, () => { box(k, .022, .012, .05, { m: 'metal', b: 0 }); pipe(k, [[-.012, .004, -.02], [-.014, .008, -.055], [.014, .008, -.055], [.012, .004, -.02]], .004, 'metal', 5) }) })
  put(k, B(.6, 1.07), back, () => { k.at(0, .055, -.02, () => k.loft([{ y: -.13, p: rect(.145, .1, .015) }, { y: .13, p: rect(.165, .11, .015) }], { m: 'main' }), [PI / 2, 0, 0]); k.at(0, .057, .13, () => box(k, .18, .12, .035, { b: .012 })) }); put(k, B(.43, .72), back, () => { k.at(0, .055, 0, () => box(k, .16, .1, .17, { b: .01 })); k.at(0, .058, .088, () => box(k, .17, .112, .018, { b: .004 })) })
  // the stays in front: from a riveted corner plate down to the saddle
  k.mirror(s => { const t = o(.462, 1.035); put(k, t, NZ, () => { k.at(0, .002, 0, () => k.plate([[-.055, .03], [.02, .045], [.03, .03], [.012, -.05], [-.01, -.05]].map(([x, y]) => [-x * 1, y]), .007, { b: 0 })); rivets(k, [-.012, .009, .025], [-.0, .009, -.03], 3, [0, 1, 0], .007) }); const e = add(t, NZ, .035); beam(k, add(t, NZ, .006), e, .02, .05, { b: .003 }); pipe(k, [e, [.215, .745, .22]], .0135, 'main', 8); k.at(.215, .745, .22, () => box(k, .05, .05, .05, { b: .008 })) })
}
/** All that turns below the shield: the saddle with its two cheeks, the small armour box in front of it, the lifting gear at the left, the slanting spring cylinders, the wheels and the sight of the layer. */
function saddle76(k) {
  k.at(0, .56, .02, () => { k.lathe([[.17, -.05], [.17, 0], [.15, .02], [0, .02]], { n: 24, m: 'main' }); k.at(0, .03, .02, () => box(k, .3, .06, .42, { b: .012 })) })
  k.mirror(s => {
    flank(k, .125, [[.24, .58], [.24, .68], [.1, .74], [.02, .82], [-.06, .82], [-.12, .74], [-.2, .6], [-.2, .58]], .035, { b: .008 }); k.at(.125, .775, -.02, () => lx(k, [[0, .0], [.05, .0], [.05, .03], [.034, .036], [.034, .05], [0, .05]], { m: 'main', n: 16 }))
    // the cheek of the armour box
    panel(k, [[.415, .93], [.3, .965], [.288, .745], [.345, .585], [.362, .585], [.418, .77]].map(([z, y]) => [.165, y, z]), { out: [1, 0, 0], th: .008, hi: [0] }); beam(k, [.12, .66, .2], [.158, .68, .3], .03, .05)
    // a spring cylinder that lifts the front of the gun
    k.at(.105, .555, .13, () => { lz(k, [[0, -.12], [.034, -.12], [.036, -.1], [.036, .1], [.03, .12], [.018, .135], [.012, .14], [.012, .2], [0, .202]], { m: 'main', n: 14, hi: [3] }) }, [.42, 0, 0])
  })
  panel(k, [[.158, .775, .418], [.158, .588, .362], [-.158, .588, .362], [-.158, .775, .418], [-.12, .775, .418], [-.09, .735, .406], [.09, .735, .406], [.12, .775, .418]], { out: [0, -.2, 1], th: .008, hi: [4, 6] })
  // the lifting gear in its round case, a shaft back to the large wheel
  k.at(.205, .77, .17, () => { lz(k, [[0, -.06], [.042, -.06], [.045, -.05], [.045, .055], [.032, .06], [.032, .066], [.018, .066], [.016, .074], [0, .075]], { m: 'main', n: 18, hi: [3] }); k.at(0, -.09, 0, () => k.lathe([[0, -.07], [.03, -.07], [.045, -.045], [.045, .03], [.03, .05], [0, .05]], { m: 'main', n: 16, hi: [2] })); k.at(.03, -.08, .03, () => box(k, .05, .05, .05, { b: .008 })) }); pipe(k, [[.21, .7, .12], [.25, .74, -.3]], .015, 'main', 8)
  k.at(.255, .75, -.32, () => { lz(k, [[0, -.05], [.045, -.05], [.05, -.04], [.05, .04], [0, .05]], { m: 'main', n: 16 }); lx(k, [[0, -.02], [.03, -.02], [.03, .05], [.022, .055], [.022, .09]], { m: 'main', n: 14 }) })
  k.at(.35, .755, -.34, () => { lx(k, [[0, -.02], [.05, -.018], [.115, -.004], [.124, .002], [.124, .012], [.115, .016], [.06, .004], [.05, .012], [.03, .014], [.026, .03], [0, .032]], { m: 'main', n: 30, hi: [4] }); k.at(.014, .055, .06, () => lx(k, [[.011, 0], [.014, .05], [0, .056]], { m: 'trim', n: 8 })) })
  k.at(.2, .66, -.36, () => { box(k, .09, .09, .12, { b: .014 }) }); pipe(k, [[.22, .655, -.36], [.245, .665, -.56]], .016, 'main', 8); put(k, [.247, .666, -.575], [.12, .05, -1], () => { k.lathe([[0, -.012], [.04, -.01], [.074, 0], [.082, .005], [.08, .014], [.07, .013], [.03, .004], [.024, .012], [.018, .026], [0, .027]], { m: 'main', n: 26, hi: [3] }); k.at(.05, .012, .0, () => k.lathe([[.01, 0], [.013, .045], [0, .05]], { m: 'trim', n: 8 })) }); beam(k, [.12, .64, -.15], [.2, .66, -.32], .06, .07)
  // the panorama sight on its bracket: two drums across, the neck and the head above
  beam(k, [.14, .82, -.05], [.24, .9, -.34], .04, .05); k.at(.25, .93, -.38, () => { k.at(0, -.03, .02, () => box(k, .06, .1, .1, { b: .012 })); lx(k, [[0, -.06], [.05, -.06], [.054, -.05], [.054, -.03], [.045, -.028], [.045, .01], [.058, .012], [.058, .035], [.05, .04], [0, .04]], { m: 'frame', n: 20, hi: [2, 6] }); k.at(.075, -.01, 0, () => lx(k, [[0, -.03], [.02, -.03], [.024, .02], [0, .024]], { m: 'frame', n: 12 })); k.at(-.0, .05, 0, () => { k.lathe([[.026, 0], [.026, .02], [.018, .03], [.018, .1], [.026, .105], [.032, .11], [.032, .135], [.024, .14], [0, .142]], { m: 'frame', n: 14, hi: [5] }); k.at(0, .12, .03, () => box(k, .034, .036, .024, { m: 'frame', b: .004 })); k.at(0, .12, .044, () => box(k, .024, .024, .004, { m: 'glass', b: 0 })) }); k.at(.0, -.02, -.055, () => lz(k, [[0, -.09], [.018, -.09], [.021, -.075], [.016, -.06], [.016, .0], [0, .0]], { m: 'frame', n: 12 }), [-.35, 0, 0]) })
}
/** One leg of the trail, for the left side: a thick tube, a riveted shoe at its end with a folded spade, a tall bent lever to steer by and a low handle. The right one has the eye of the coupling and the rammer in its clips. */
function leg76(k, s, open = .49) {
  const at = [.43, .47, -.26], l = 3.02, y1 = .2
  k.at(.43, .47, -.22, () => { k.lathe([[0, -.115], [.05, -.115], [.05, .115], [.034, .125], [.034, .14], [0, .142]], { m: 'main', n: 16, hi: [2] }); for (const y of [-.095, .095]) k.at(-.03, y, .05, () => box(k, .16, .03, .16, { b: .01 })) })
  k.at(...at, () => {
    lz(k, [[0, -.06], [.066, -.06], [.075, -.02], [.075, .1], [.064, .14], [.062, .16], [.062, l - .2], [0, l - .2]], { m: 'main', n: 18, hi: [2] }); rivets(k, [.0, .076, .0], [.0, .076, .09], 2, [0, 1, 0], .009)
    k.at(.066, .0, 1.02, () => cut(k, [[.045, -.055, .04], [-.045, -.055, .04], [-.045, .045, .04], [.045, .045, .04]], [pane((x, y) => [x + .005, y + .015, .04], -.022, .022, -.02, .02, .018, 3), pane((x, y) => [x + .005, y - .03, .04], -.022, .022, -.02, .02, .018, 3)], { out: [0, 0, 1], th: .08, m: 'main' })) // the plate with two holes that locks both legs
    k.at(0, .062, 1.9, () => { for (const x of [-.022, .022]) k.at(x, .025, 0, () => box(k, .01, .05, .05, { b: 0 })) })
    // the shoe: sheet folded round the tube, drawn out below to the spade, with a row of rivets
    k.at(0, 0, l - .5, () => {
      flank(k, 0, [[.0, -.05], [.1, .02], [.34, .058], [.47, .05], [.5, .0], [.47, -.09], [.37, -.13], [.25, -.12]], .13, { b: .01 }); for (const e of [1, -1]) { rivets(k, [e * .067, -.04, .07], [e * .067, .03, .24], 5, [e, 0, 0], .009); rivets(k, [e * .067, -.09, .26], [e * .067, .02, .44], 4, [e, 0, 0], .009); k.at(e * .085, .0, .42, () => box(k, .05, .022, .16, { b: .005 })) }
      pipe(k, [[-.03, .05, .08], [-.035, .13, .1], [-.04, .15, .15], [-.045, .14, .3], [-.045, .06, .36]], .0125, 'main', 7)
      // the steering lever in its socket
      pipe(k, [[.02, .04, .3], [.02, .1, .4], [.02, .15, .49]], .026, 'main', 10); pipe(k, [[.02, .13, .455], [.02, .28, .72], [.02, .315, .79], [.02, .3, .86], [.02, .19, .99]], .0185, 'main', 9); k.at(.02, .19, .99, () => lz(k, [[.0185, -.002], [.012, .012], [0, .016]], { m: 'main', n: 9 }), [.7, 0, 0]); k.at(.02, .155, .5, () => lz(k, [[.018, 0], [.03, .0], [.03, .02], [.018, .02]], { m: 'main', n: 12 }), [-1.05, 0, 0])
      const q = (x, y, z) => [x, y, z]; for (const e of [1, -1]) { panel(k, [q(0, -.05, .56), q(e * .13, -.055, .49), q(e * .13, -.11, .45), q(e * .03, -.2, .5), q(0, -.21, .52)], { out: [e * .5, 0, 1], th: .012, hi: [0] }); panel(k, [q(e * .066, -.05, .24), q(e * .13, -.056, .34), q(e * .13, -.056, .48), q(e * .0, -.04, .55), q(0, -.04, .3)], { out: [0, 1, 0], th: .014 }) }
      if (s < 0) { // the coupling, on the right leg: two arms and an eye
        for (const e of [1, -1]) beam(k, [.04 + e * .05, .0, .46], [.05 + e * .012, -.02, .66], .03, .05, { b: .006 }); k.at(.055, -.025, .73, () => k.lathe([[.045, -.024], [.075, -.024], [.082, -.012], [.082, .012], [.075, .024], [.045, .024], [.045, -.024]], { m: 'metal', n: 20 }))
        k.at(-.05, .075, .1, () => lz(k, [[0, -1.75], [.02, -1.75], [.022, -1.74], [.022, -1.62], [.0135, -1.6], [.0135, .1], [0, .1]], { m: 'main', n: 10 })); for (const z of [-1.35, -.35]) k.at(-.045, .06, z, () => box(k, .05, .06, .03, { m: 'metal', b: .004 }))
      } else k.at(.06, .01, .44, () => { lx(k, [[0, 0], [.024, 0], [.024, .05], [.012, .06], [.012, .085], [0, .087]], { m: 'metal', n: 10 }) })
    })
  }, [Math.asin((at[1] - y1) / l), PI - open, 0])
}
/** The carriage below: a beam with the sprung stub axles, the pointed cases of the springs that look forward, the flap that hangs down in front, and the lever of the wheels in its clips. */
function carriage76(k) {
  k.at(0, .47, .0, () => box(k, .9, .13, .22, { b: .018 })); k.at(0, .42, .1, () => box(k, 1.0, .05, .12, { b: .01 }))
  k.mirror(s => {
    k.at(.56, .42, 0, () => { box(k, .16, .14, .2, { b: .02 }); k.at(.0, .085, .02, () => k.lathe([[.05, -.02], [.05, .02], [.034, .026], [.034, .04], [0, .042]], { m: 'main', n: 14 })) }); k.at(0, .42, 0, () => lx(k, [[0, .6], [.05, .6], [.05, .645], [.066, .65], [.066, .68], [0, .68]], { m: 'main', n: 18 }))
    k.at(.565, .43, .2, () => { lz(k, [[0, -.16], [.05, -.16], [.056, -.15], [.056, .06], [.05, .075], [.04, .085], [.026, .09], [.024, .13], [.008, .175], [0, .177]], { m: 'main', n: 18, hi: [3] }); k.at(0, .05, .0, () => box(k, .04, .03, .05, { b: .005 })) })
    beam(k, [.3, .5, -.02], [.43, .5, -.18], .12, .1)
    leg76(k, s)
  })
  // the flap below the axle and the long rod with its crank
  const f = panel(k, [[.6, .4], [.6, .17], [.57, .14], [-.57, .14], [-.6, .17], [-.6, .4]].map(([x, y]) => [x, y, .2 + (.4 - y) * .2]), { out: [0, 0, 1], th: .008, hi: [5] }); for (const x of [-.45, 0, .45]) put(k, [x, .4, .203], f.n, () => { k.at(-.045, .01, 0, () => k.rod(.012, .09, { axis: 'x', m: 'main', n: 8 })); k.at(0, .004, -.02, () => box(k, .07, .008, .04, { b: 0 })) }); rivets(k, [-.5, .2, .243], [.5, .2, .243], 6, f.n, .009)
  pipe(k, [[-.42, .375, .235], [.36, .375, .235], [.38, .36, .235], [.38, .28, .25]], .012, 'main', 7); for (const x of [-.36, .28]) k.at(x, .375, .23, () => box(k, .025, .05, .05, { b: .004 }))
}
// 76 mm ZiS-3 of 1942-45 with the wheels of the GAZ lorry: low, one flat shield with square shoulders and a round step over each wheel, a cylinder lying on the barrel, a trough with a big nut below it, a two-window brake that grows out of the tube, two thick trail legs with tall bent levers. 6.1 m on the road, 1.65 m wide, 1.375 m high.
models['su-zis-3-76'] = {
  family: 'su-zis-3', real: true, paint: GREEN,
  build(rig) {
    const Y = .885, up = .03; let end = 0
    roll(rig, [[.695, 0, .407, .163]], (k, r, w) => lorryWheel(k, r, w), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage76(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { shield76(k); saddle76(k) }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, 0, () => { cradle76(k); k.moving('recoil', [0, 0, 0], () => { end = tube76(k) }) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end) * M, Math.cos(up) * end * M]] }; return { tur }
  },
}

// ================================================================ the 152 mm gun-howitzer ML-20
/** A sheet bent along an open line of [x, y] and drawn out along +Z: troughs, half tubes round a cylinder. th: how thick, to the right of the way the line runs. z0 and z1 may be functions of a point: slanting ends. */
export function gutter(k, line, z0, z1, th = .012, { m = 'main', soft = true } = {}) {
  const L = line.length, dir = (i, j) => unit([line[j][0] - line[i][0], line[j][1] - line[i][1], 0]), N = line.map((_, i) => { const a = dir(Math.max(0, i - 1), Math.max(1, i)), b = dir(Math.min(L - 2, i), Math.min(L - 1, i + 1)), t = unit(add(a, b)); return [-t[1], t[0], 0] }), out = (i, z) => [...line[i], typeof z === 'function' ? z(line[i]) : z], inn = (i, z) => add(out(i, z), N[i], -th)
  k.one(() => { begin(k, m); for (let i = 0; i + 1 < L; i++) { const j = i + 1, n = mean([N[i], N[j]]), q = soft ? [N[i], N[j], N[j], N[i]] : undefined
    face(k, out(i, z0), out(j, z0), out(j, z1), out(i, z1), n, q); face(k, inn(i, z0), inn(j, z0), inn(j, z1), inn(i, z1), n.map(x => -x), q?.map(v => v.map(x => -x))); face(k, out(i, z1), out(j, z1), inn(j, z1), inn(i, z1), [0, 0, 1]); face(k, out(i, z0), out(j, z0), inn(j, z0), inn(i, z0), [0, 0, -1]) }
    for (const [i, e] of [[0, -1], [L - 1, 1]]) { const d = e < 0 ? dir(1, 0) : dir(L - 2, L - 1); face(k, out(i, z0), out(i, z1), inn(i, z1), inn(i, z0), d) } })
}
const Y152 = 1.6, T152 = [1.48, -.41], z152 = y => (y > 1.5 ? -.235 - (y - 1.5) * .57 : -.235 - (1.5 - y) * .08), on152 = (x, y) => [x, y, z152(y)], N152 = unit([0, .57, 1]), V152 = unit([0, -.08, 1])

/** The tube of the ML-20 with its slotted brake and the breech with the screw and its dark carrier. z = 0 the axle, y = 0 the bore. */
function tube152(k) {
  gunTube(k, [[-.78, .142], [.835, .1375], [.84, .141], [1.15, .141], [1.158, .1255], [1.82, .1185], [1.828, .1135], [3.06, .1025]], { bore: .076, n: 30 }); lz(k, [[.1435, -.42], [.1435, -.4]], { m: 'main', n: 30 }); lz(k, [[.124, 1.16], [.127, 1.161], [.1195, 1.826], [.113, 1.828]], { m: 'main', n: 30 })
  // the brake: a smooth collar, twelve slots in each side, a round lip
  const slots = Array.from({ length: 12 }, (_, i) => ({ z0: 3.262 + i * .0365, z1: 3.262 + i * .0365 + .02, at: [PI / 2, -PI / 2], w: .84, r: 0 }))
  ported(k, [[.103, 3.05], [.119, 3.056], [.121, 3.07], [.121, 3.19], [.116, 3.2], [.116, 3.235], [.1195, 3.245], [.1185, 3.7], [.112, 3.74], [.1, 3.76]], slots, .083, { n: 26 }); lz(k, [[.1, 3.76], [.079, 3.752], [.079, 3.7]], { m: 'main', n: 26 }); lz(k, [[.0835, 3.09], [0, 3.091]], { m: 'ink', n: 18 }); rivets(k, [.0, .121, 3.13], [.0, .121, 3.13], 1, [0, 1, 0], .012); for (const a of [2.1, -2.1]) put(k, [Math.sin(a) * .121, Math.cos(a) * .121, 3.13], [Math.sin(a), Math.cos(a), 0], () => k.lathe([[.012, 0], [.01, .008], [0, .009]], { n: 6, m: 'main' }))
  // the breech: the ring that holds the tube, the block behind it, the round belly of the carrier
  const o = (w, a, b, c, d = .05) => [[-w, b + d], [-w + d, b], [w - d, b], [w, b + d], [w, a - c], [w - c, a], [-w + c, a], [-w, a - c]]
  bar(k, o(.212, .158, -.215, .06), -.985, -.77, { b: .012 }); bar(k, o(.2, .15, -.205, .045), -1.135, -.98, { b: .008 }); for (const s of [1, -1]) { k.at(s * .2, .06, -.9, () => { k.plate([[-.018 - .0, -.03], [.018, -.03], [.018, .03], [-.018, .03]], .006, { m: 'ink', b: 0 }) }, [0, 0, -s * PI / 2]); k.at(s * .185, .131, -.885, () => box(k, .03, .012, .05, { m: 'ink', b: 0 }), [0, 0, -s * PI / 4]) }
  // the right side is keyed together: a cut that goes down in steps
  for (const [y0, y1, z0, z1] of [[.07, .078, -1.05, -.985], [-.0, .078, -1.055, -1.047], [-.0, .008, -1.055, -.93], [-.07, .008, -.935, -.927], [-.07, -.062, -1.0, -.93]]) k.at(-.2135 + (z1 < -.98 ? .012 : 0), (y0 + y1) / 2, (z0 + z1) / 2, () => brick(k, .004, y1 - y0, z1 - z0, { m: 'ink' }))
  k.at(-.06, .152, -1.06, () => { box(k, .11, .006, .022, { m: 'ink', b: 0 }); k.at(0, 0, -.035, () => box(k, .03, .006, .07, { m: 'ink', b: 0 })) }); k.at(-.06, .09, -1.136, () => box(k, .03, .11, .006, { m: 'ink', b: 0 }))
  bar(k, [[-.19, -.02], [.175, -.02], [.175, .0], [.12, .02], [-.13, .03], [-.17, .06], [-.19, .05]].map(([x, y]) => [x, y]).reverse().map(([x, y]) => [x, y + .0]).reverse(), -1.2, -1.13, { m: 'panel', b: 0 })
  k.at(-.01, 0, 0, () => { bar(k, [[-.175, -.13], [-.12, -.18], [-.05, -.2], [.05, -.2], [.12, -.18], [.165, -.13], [.165, .0], [-.175, .0]], -1.215, -1.13, { m: 'panel', b: .01 }); k.at(.0, -.06, -1.217, () => { box(k, .11, .1, .012, { m: 'panel', b: .003 }); k.at(0, .0, -.008, () => box(k, .02, .085, .01, { m: 'metal', b: 0 })) }); k.at(-.1, -.05, -1.217, () => box(k, .04, .02, .014, { m: 'metal', b: .003 })) })
  k.at(.13, .015, -1.185, () => { k.lathe([[.026, -.03], [.026, .015], [.013, .02], [.013, .035], [.018, .045], [.021, .075], [.017, .1], [0, .11]], { m: 'panel', n: 12, soft: true }) }); k.at(.1, -.05, -1.2, () => lz(k, [[0, -.02], [.03, -.02], [.03, .02]], { m: 'metal', n: 14 }))
  // the claw that ties the tube to the brakes in the trough
  for (const [a, b] of [[.85, 1.15], [-.62, -.4]]) bar(k, [[-.205, -.2], [.205, -.2], [.205, -.178], [.13, -.135], [.06, -.12], [-.06, -.12], [-.13, -.135], [-.205, -.178]], a, b, { b: .006 }); for (const s of [1, -1]) k.at(s * .13, -.14, 1.165, () => { lx(k, [[0, -.02], [.028, -.02], [.028, .02], [0, .02]], { m: 'main', n: 14 }); box(k, .02, .06, .05, { b: .004 }) })
  return 3.76
}
/** The trough that lies in the trunnions: riveted sides, a cast cap with a saddle and a big screw in front, open behind the breech; its two arms push down on the spring cylinders. y and z as on the ground, the gun level. */
function cradle152(k) {
  const U = (w, a, b) => [[w, a], [w, b + .1], [w - .025, b + .045], [w - .075, b + .01], [w - .13, b], [-w + .13, b], [-w + .075, b + .01], [-w + .025, b + .045], [-w, b + .1], [-w, a]]
  bar(k, U(.215, 1.41, 1.165).reverse(), -.7, 1.15, { b: 0 }); gutter(k, U(.219, 1.4, 1.115), p => -1.86 + (1.4 - p[1]) * .62, -.68, .016); for (const s of [1, -1]) { k.at(s * .207, 1.402, -1.27, () => box(k, .034, .012, 1.16, { m: 'metal', b: 0 }))
    rivets(k, [s * .216, 1.375, -.62], [s * .216, 1.375, 1.05], 17, [s, 0, 0], .009); rivets(k, [s * .216, 1.352, .0], [s * .216, 1.352, 1.1], 11, [s, 0, 0], .009); rivets(k, [s * .22, 1.37, -1.72], [s * .22, 1.37, -.78], 9, [s, 0, 0], .009); for (const z of [.52, .6]) rivets(k, [s * .216, 1.32, z], [s * .216, 1.26, z], 3, [s, 0, 0], .009); rivets(k, [s * .222, 1.35, -1.55], [s * .222, 1.2, -1.55], 4, [s, 0, 0], .009)
    // the cast blocks at the end, between them a pin
    k.at(s * .226, 1.27, -1.65, () => { box(k, .024, .2, .1, { b: .006 }); k.at(0, .02, -.09, () => box(k, .02, .13, .05, { b: .005 })); k.at(s * .008, -.075, .0, () => lx(k, [[0, -.02], [.028, -.02], [.028, .02], [0, .02]], { m: 'main', n: 14 })) }) ; for (const y of [1.35, 1.3]) k.at(s * .222, y, -1.79, () => box(k, .02, .024, .05, { b: .004 })) }
  // the cap: a riveted flange, then a casting that gets smaller
  const f = q => [[-.25 * q, 1.395], [-.25 * q, 1.29], [-.215 * q, 1.205], [-.155 * q, 1.165 + (1 - q) * .1], [.155 * q, 1.165 + (1 - q) * .1], [.215 * q, 1.205], [.25 * q, 1.29], [.25 * q, 1.395], [.21 * q, 1.42 - (1 - q) * .15], [.12 * q, 1.4 - (1 - q) * .15], [.05 * q, 1.375 - (1 - q) * .1], [-.05 * q, 1.375 - (1 - q) * .1], [-.12 * q, 1.4 - (1 - q) * .15], [-.21 * q, 1.42 - (1 - q) * .15]]
  bar(k, f(1), 1.13, 1.17, { b: .006 }); k.at(0, 0, 1.165, () => k.loft([{ y: 0, p: f(.96).map(([x, y]) => [x, -y]) }, { y: .11, p: f(.93).map(([x, y]) => [x, -y]), hi: 1 }, { y: .16, p: f(.82).map(([x, y]) => [x, -(y * .9 + .13)]) }], { m: 'main' }), [PI / 2, 0, 0])
  for (const [x, y] of [[-.235, 1.36], [.235, 1.36], [-.235, 1.3], [.235, 1.3], [-.2, 1.215], [.2, 1.215], [-.12, 1.18], [.12, 1.18]]) k.at(x, y, 1.17, () => lz(k, [[.014, 0], [.014, .014], [0, .016]], { n: 6, m: 'main' }))
  k.at(0, 1.285, 1.32, () => { lz(k, [[.042, -.02], [.042, .01], [.036, .014], [.036, .035], [.018, .036], [.018, .02], [0, .02]], { m: 'main', n: 16, hi: [1] }); lz(k, [[.018, .0205], [0, .0205]], { m: 'ink', n: 8 }) }); for (const [x, y] of [[.11, 1.235], [-.11, 1.235]]) k.at(x, y, 1.32, () => lz(k, [[.02, -.02], [.02, .012], [.01, .013], [.01, .03], [0, .031]], { m: 'metal', n: 6 })); for (const s of [1, -1]) k.at(s * .2, 1.44, 1.12, () => { box(k, .03, .05, .06, { b: .006 }); lx(k, [[0, -.03], [.022, -.03], [.022, .03], [0, .03]], { m: 'main', n: 12 }) })
  // the toothed arc below, seen between the cheeks
  for (const s of [1, -1]) k.at(s * .1, 1.2, -.42, () => flank(k, 0, [...bow152(.42, .5, 2.5), ...bow152(.34, 2.5, .5)], .05, { m: 'frame', b: 0 }))
  // the arms to the spring cylinders
  k.mirror(s => { flank(k, .262, [[-.5, 1.42], [-.5, 1.52], [-.4, 1.57], [-.28, 1.56], [-.1, 1.545], [.1, 1.57], [.2, 1.57], [.235, 1.54], [.235, 1.49], [.16, 1.47], [.05, 1.48], [-.05, 1.43], [-.14, 1.38]], .05, { b: .01 }); for (const [z0, z1, y0, y1] of [[-.27, -.1, 1.565, 1.55], [-.1, .2, 1.55, 1.578]]) beam(k, [.27, y0, z0], [.27, y1, z1], .1, .014, { b: 0 }); k.at(.215, 1.535, .19, () => lx(k, [[0, -.02], [.035, -.02], [.035, .2], [.022, .205], [0, .205]], { m: 'main', n: 16 })) })
}
const bow152 = (r, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.cos(t + PI * .5) * r, -Math.sin(t) * r + .28] })
/** A spring cylinder in its shell of sheet that is open behind, held by two straps; the rod stands in a fork below. y = 0 its lower end. */
function spring152(k) {
  k.lathe([[0, .0], [.07, .0], [.076, .01], [.076, 1.7], [.083, 1.705], [.083, 1.728], [.077, 1.735], [0, 1.735]], { m: 'main', n: 22, hi: [5] }); k.one(() => { for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; k.at(Math.cos(a) * .035, 1.736, Math.sin(a) * .035, () => k.lathe([[.009, 0], [0, .001]], { m: 'ink', n: 6 })) } })
  const arc = (r, a, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(-a, a, i / n); return [Math.sin(t) * r, -Math.cos(t) * r] })
  k.at(0, 0, 0, () => { k.one(() => { gutter(k, arc(.1, 2.5), -1.66, -1.15, .007); gutter(k, arc(.1, 1.62), -1.15, -.63, .007); gutter(k, arc(.1, 2.3), -.63, -.3, .007); gutter(k, arc(.1, 1.75), -.3, .07, .007) }); for (const z of [-1.53, -.5]) gutter(k, arc(.107, 1.35), z - .02, z + .02, .008) }, [PI / 2, 0, 0])
  for (const y of [1.53, .5]) { k.lathe([[.08, -.018], [.084, -.018], [.084, .018], [.08, .018]].map(([r, z]) => [r, y + z]), { m: 'main', n: 20 }); for (const s of [1, -1]) k.at(s * .1, y, -.01, () => { box(k, .03, .034, .05, { b: .004 }); k.at(s * .012, 0, .0, () => lz(k, [[0, -.045], [.01, -.045], [.01, .045], [0, .045]], { m: 'metal', n: 6 })) }) }
  k.lathe([[0, -.13], [.028, -.13], [.028, 0]], { m: 'metal', n: 12 }); k.at(0, -.15, 0, () => box(k, .1, .07, .07, { b: .01 }))
}
/** The shield: two halves riveted together above an arch for the tube, bent once, swept wide at the shoulder; behind it struts, a hood, a satchel at the right. */
function shield152(k) {
  const inner = [[.185, 1.73], [.2, 1.68], [.24, 1.6], [.285, 1.53], [.33, 1.46], [.362, 1.39]], ys = [1.6, 1.53, 1.46, 1.39], at = y => inner.find(q => q[1] === y)[0], side = y => lerp(.7, .735, Math.min(1, (y - .95) / .55))
  for (const s of [1, -1]) {
    const o = ([x, y]) => on152(s * x, y), arch = round([0, 1.73], .185, 0, PI / 2, 8)
    k.one(() => { cut(k, [[0, 2.0], [.68, 2.0], [.735, 1.95], [side(1.6), 1.6], [.24, 1.6], [.2, 1.68], ...arch.slice().reverse()].map(o), [], { out: N152, hi: [0, 1, 2], th: .012 })
      for (let i = 0; i < 3; i++) { const a = ys[i], b = ys[i + 1], m = unit([0, a - b, 0].map((_, j) => (j === 1 ? z152(b) - z152(a) : j === 2 ? a - b : 0))), P = [[at(a), a], [side(a), a], [side(b), b], [at(b), b]].map(o), up = i ? unit(add(unit([0, .57 - .2 * i, 1]), [0, 0, 0])) : N152, dn = i < 2 ? unit([0, .57 - .2 * (i + 1), 1]) : V152; begin(k, 'main'); face(k, ...P, m, [up, up, dn, dn]); face(k, ...P.map(p => add(p, m, -.012)), m.map(x => -x), [up, up, dn, dn].map(v => v.map(x => -x))); for (const [p, q, n] of [[1, 2, [s, 0, 0]], [3, 0, [-s, 0, 0]]]) face(k, P[p], P[q], add(P[q], m, -.012), add(P[p], m, -.012), n) }
      cut(k, (s < 0 ? [[.362, 1.39], [side(1.39), 1.39], [.7, .95], [.362, .95]] : [[.362, 1.39], [side(1.39), 1.39], [.7, .95], [.57, .95], [.56, 1.09], [.362, 1.09]]).map(o), [], { out: V152, hi: [1, 2], th: .012 }) })
    rivets(k, o([.43, 1.965]), o([.3, 1.765]), 6, N152, .0115); rivets(k, o([.07, 1.98]), o([.07, 1.93]), 3, N152, .009); rivets(k, o([.03, 1.98]), o([.03, 1.93]), 3, N152, .009); for (const a of [.45, .85, 1.25]) rivets(k, o([Math.sin(a) * .215, 1.73 + Math.cos(a) * .215]), o([0, 1.8]), 1, N152, .009); for (const [x, y, n] of [[.66, 1.68, N152], [.4, 1.66, N152], [.62, 1.36, V152], [.45, 1.36, V152], [.66, 1.2, V152]]) rivets(k, o([x, y]), o([x, y]), 1, n, .0115); rivets(k, o([.46, 1.07 + (s > 0 ? .08 : 0)]), o([.56, 1.07 + (s > 0 ? .08 : 0)]), 5, V152, .008)
    // the strut: down along the back of the shield, then away from it to the rear edge of the cheek
    const b = ([x, y], d) => add(o([x, y]), N152, -d); beam(k, b([.44, 1.98], .025), b([.27, 1.775], .025), .012, .05, { up: N152 }); beam(k, b([.45, 1.985], .018), b([.28, 1.785], .018), .05, .01, { up: N152, b: 0 }); beam(k, b([.27, 1.775], .02), [s * .305, 1.56, -.72], .012, .06, { up: [0, .3, 1] }); rivets(k, b([.445, 1.97], .025), b([.3, 1.79], .025), 5, N152.map(x => -x), .01)
  }
  { const a = .0025; k.one(() => { begin(k, 'ink'); face(k, ...[[-a, 1.999], [a, 1.999], [a, 1.918], [-a, 1.918]].map(([x, y]) => add(on152(x, y), N152, .003)), N152) }) }
  // behind: the plate over the seam, the hood round the arch
  const back = N152.map(x => -x), B = (x, y, d = .012) => add(on152(x, y), N152, -d); put(k, B(0, 1.955), back, () => k.at(0, .003, 0, () => box(k, .26, .008, .075, { b: 0 }))); for (const y of [1.975, 1.935]) rivets(k, B(-.11, y, .019), B(.11, y, .019), 6, back, .0085)
  const M1 = Array.from({ length: 13 }, (_, i) => lerp(PI * .55, -PI * .55, i / 12)); k.at(...on152(0, 1.73), () => gutter(k, M1.map(a => [Math.sin(a) * .188, Math.cos(a) * .188]), -.17, 0, .008), [.12, 0, 0]); k.at(...B(0, 1.73, .012), () => { for (let i = 0; i < 12; i++) { const p = r => a => [Math.sin(a) * r, Math.cos(a) * r, 0]; k.one(() => { begin(k, 'main'); face(k, p(.186)(M1[i]), p(.186)(M1[i + 1]), p(.222)(M1[i + 1]), p(.222)(M1[i]), [0, 0, -1]) }) } }, [-Math.atan(.57), 0, 0])
  // the satchel: flat on the shield, round behind, a lid that hangs over
  k.at(-.51, 1.42, -.32, () => { const p = q => [[-.15 * q, .04], [.15 * q, .04], [.15 * q, -.07], [.09 * q, -.135 * q], [-.09 * q, -.135 * q], [-.15 * q, -.07]].map(([x, y]) => [x, y]).reverse(); k.loft([{ y: 0, p: p(.9) }, { y: .02, p: p(.97) }, { y: .27, p: p(1) }], { m: 'main' }); k.at(0, .265, 0, () => k.loft([{ y: 0, p: p(1.05) }, { y: .035, p: p(1.05), hi: 1 }, { y: .045, p: p(.96) }], { m: 'main' }), [.12, 0, 0]); k.at(0, .245, -.142, () => { box(k, .03, .06, .012, { m: 'metal', b: 0 }); k.at(0, -.045, -.004, () => box(k, .018, .03, .012, { m: 'metal', b: 0 })) }) }, [-.35, 0, 0])
  // the shutter of the sight with its lever at the left, a box in front and one behind
  put(k, B(.5, 1.79), back, () => { k.at(0, .006, 0, () => box(k, .16, .01, .16, { b: 0 })); for (const x of [-.09, .09]) k.at(x, .012, 0, () => box(k, .016, .02, .22, { b: .003 })); k.at(.0, .02, .05, () => box(k, .05, .02, .02, { m: 'metal', b: 0 })) }); { const q = (x, y, d) => add(on152(x, y), N152, d); pipe(k, [q(.45, 1.68, .012), q(.55, 1.68, .02), q(.565, 1.72, .02), q(.57, 1.78, .012)], .008, 'metal', 6); k.at(...q(.56, 1.765, .012), () => box(k, .02, .06, .02, { b: 0 }), [-.5, 0, 0]) }
  k.at(.47, 1.13, z152(1.13) + .085, () => { box(k, .23, .12, .15, { b: .01 }); k.at(0, .05, 0, () => box(k, .245, .03, .165, { b: .005 })) }); k.at(.62, 1.04, z152(1.04) - .03, () => { box(k, .1, .11, .04, { b: .005 }); k.at(0, 0, -.022, () => box(k, .04, .05, .006, { m: 'metal', b: 0 })) })
}
/** All that turns on the big bolt: two riveted cheeks with the trunnions, the cross wall with its arch, the cast head in front with its lid, the two hand wheels and the sight. */
function saddle152(k) {
  k.mirror(s => {
    const P = [[-.27, 1.36], [-.27, 1.5], [-.33, 1.57], [-.5, 1.58], [-.68, 1.57], [-.755, 1.49], [-.78, 1.33], [-.75, 1.22], [-.705, 1.12], [-.6, .97], [-.52, .86], [-.5, .72], [.45, .72], [.42, .82], [.336, .9], [.2, 1.04], [-.007, 1.21]]
    flank(k, .325, P, .022, { b: 0 }); const edge = [[-.27, 1.36], [-.007, 1.21], [.2, 1.04], [.336, .9], [.42, .82], [.45, .72]]; for (let i = 0; i + 1 < edge.length; i++) beam(k, [.337, edge[i][1], edge[i][0]], [.337, edge[i + 1][1], edge[i + 1][0]], .075, .014, { up: [0, 1, .8], b: 0 })
    const rear = [[-.725, 1.56], [-.768, 1.47], [-.785, 1.33], [-.755, 1.21], [-.71, 1.11], [-.605, .96], [-.525, .85]]; for (let i = 0; i + 1 < rear.length; i++) beam(k, [.33, rear[i][1], rear[i][0]], [.33, rear[i + 1][1], rear[i + 1][0]], .06, .014, { up: [0, .2, -1], b: 0 }); rivets(k, [.337, 1.52, -.72], [.337, 1.3, -.745], 5, [1, 0, 0], .0115); rivets(k, [.337, 1.22, -.72], [.337, 1.0, -.59], 5, [1, 0, 0], .0115); rivets(k, [.337, 1.14, .02], [.337, .92, .28], 5, [1, 0, 0], .0105)
    k.at(.335, 1.48, -.41, () => lx(k, [[.13, -.02], [.13, .012], [.1, .02], [.1, .05], [.082, .056], [.07, .05], [.03, .05], [.03, .066], [0, .066]], { m: 'main', n: 26, hi: [1, 3] })); k.at(.335, 1.0, .12, () => lx(k, [[.09, -.01], [.09, .02], [.075, .028], [.075, .055], [.05, .062], [0, .062]], { m: 'main', n: 22, hi: [1, 3] }))
  })
  // the cross wall with its arch, the floor, the casting that carries the bolt
  k.at(0, 0, .28, () => cut(k, [[-.315, .74], [.315, .74], [.315, .95], [.25, 1.08], [-.25, 1.08], [-.315, .95]].map(([x, y]) => [x, y, 0]), [[[-.2, .8], [.2, .8], [.2, .92], [.15, .99], [-.15, .99], [-.2, .92]].map(([x, y]) => [x, y, 0])], { th: .04 })); k.at(0, .7, -.02, () => box(k, .66, .09, .98, { b: .012 })); k.at(0, 1.02, -.3, () => { k.lathe([[.0, -.28], [.12, -.28], [.12, -.02], [.09, 0], [0, 0]], { m: 'frame', n: 20 }) })
  bar(k, [[-.18, .735], [.18, .735], [.18, .828], [-.18, .828]], .28, .7, { b: .01 }); bar(k, [[-.245, .62], [.245, .62], [.245, .745], [.235, .75], [-.235, .75], [-.245, .745]], .3, .685, { b: .01 }); k.at(0, 0, .69, () => { for (let i = 0; i < 7; i++) k.at((i - 3) * .066, 0, 0, () => flank(k, 0, [[0, .625], [.052, .635], [.046, .7], [.02, .738], [0, .74]], .018, { b: 0 })); k.at(0, .628, .012, () => box(k, .49, .02, .07, { b: .004 })); for (const x of [-.215, 0, .2]) k.at(x, .69, .0, () => lz(k, [[.022, 0], [.022, .03], [.018, .036], [0, .036]], { n: 6, m: 'main' })) })
  k.at(0, .825, .55, () => { k.lathe([[.078, 0], [.078, .1], [.084, .102], [.084, .118], [.076, .124], [.03, .118], [0, .118]], { m: 'main', n: 24, hi: [3] }); k.at(-.135, .065, .03, () => k.lathe([[0, -.05], [.035, -.037], [.05, 0], [.035, .037], [0, .05]], { m: 'main', n: 12, soft: true })); for (const x of [-.13, .13]) k.at(x, .002, .11, () => k.lathe([[.018, 0], [.018, .016], [0, .018]], { m: 'main', n: 6 })) }); k.at(.12, .78, .702, () => box(k, .08, .045, .006, { m: 'main', b: 0 }))
  // the foot of each spring cylinder
  k.mirror(s => { k.at(.3, .62, .56, () => { box(k, .15, .05, .16, { b: .01 }); k.at(0, .035, .0, () => box(k, .12, .05, .05, { b: .008 })); k.at(.0, .05, .03, () => lx(k, [[0, -.07], [.014, -.07], [.014, .07], [0, .07]], { m: 'metal', n: 8 })) }); beam(k, [.2, .68, .45], [.3, .63, .52], .12, .08) })
  // right: the big wheel with its four holes that lifts the gun, in front of a round case
  k.at(-.35, 1.12, -.54, () => { lx(k, [[0, 0], [.05, 0], [.075, -.02], [.075, -.07], [.055, -.08], [.03, -.082], [.022, -.12], [.022, -.24], [0, -.24]].map(([r, x]) => [r, x]).reverse(), { m: 'main', n: 22 }) }); k.at(-.585, 1.12, -.54, () => { disc152(k, .185, 4, .055, .105); k.at(-.03, -.13, .1, () => lx(k, [[0, -.075], [.016, -.07], [.012, .0], [0, .01]], { m: 'metal', n: 8 })) }, [0, PI / 2, 0])
  // left: the small one that turns it, looking back
  k.at(.5, 1.07, -.5, () => { disc152(k, .118, 4, .031, .067); k.at(.055, -.055, -.0, () => lz(k, [[0, -.06], [.012, -.055], [.009, 0], [0, 0]], { m: 'metal', n: 8 })) }); pipe(k, [[.5, 1.07, -.48], [.5, 1.05, -.28], [.46, .98, -.1]], .018, 'main', 8); k.at(.46, .93, -.08, () => { k.lathe([[0, -.16], [.05, -.16], [.055, -.06], [.075, -.05], [.075, .03], [.05, .05], [0, .055]], { m: 'main', n: 18, hi: [4] }) }); beam(k, [.33, .98, -.1], [.46, .98, -.1], .08, .1)
  k.at(.39, .73, -.1, () => box(k, .14, .1, .3, { b: .015 }))
  // the sight of the layer: a bracket, two drums across, the panorama above
  beam(k, [.34, 1.4, -.55], [.6, 1.41, -.5], .1, .02); k.at(.45, 1.5, -.55, () => { k.at(0, -.045, 0, () => box(k, .1, .09, .11, { m: 'frame', b: .012 })); lx(k, [[0, -.12], [.03, -.12], [.03, -.06], [.05, -.055], [.05, .05], [.034, .055], [.034, .1], [.055, .102], [.055, .13], [0, .132]], { m: 'frame', n: 20, hi: [3, 7] }); lz(k, [[0, -.12], [.04, -.12], [.045, -.11], [.045, -.06], [0, -.06]], { m: 'frame', n: 18, hi: [2] }); k.at(-.0, .05, 0, () => { k.lathe([[.034, 0], [.034, .03], [.022, .04], [.022, .12], [.034, .125], [.034, .15], [.028, .16], [.028, .19], [0, .195]], { m: 'frame', n: 14, hi: [5] }); k.at(0, .175, .03, () => box(k, .04, .04, .024, { m: 'frame', b: .004 })); k.at(0, .175, .044, () => box(k, .026, .026, .004, { m: 'glass', b: 0 })) }); k.at(.0, .06, -.05, () => lz(k, [[0, -.08], [.02, -.08], [.024, -.06], [.016, -.04], [.016, .02], [0, .02]], { m: 'frame', n: 12 }), [-.3, 0, 0]) })
}
/** A hand wheel cut from a disc: N round holes of radius h at R from the middle; it looks along -Z. */
function disc152(k, r, N, h, R) {
  k.one(() => { begin(k, 'main'); const S = r > .15 ? 14 : 8, W = PI / N; ring(N, c => { const q = i => c - W + i / S * W * 2, hole = i => { const t = c + PI + i / S * PI * 2; return [Math.cos(c) * R + Math.cos(t) * h, Math.sin(c) * R + Math.sin(t) * h] }, rim = i => { const t = c - PI + i / S * PI * 2; if (Math.abs(t - c) <= PI / 2) { const a = lerp(-W, W, (t - c + PI / 2) / PI) + c; return [Math.cos(a) * (r - .012), Math.sin(a) * (r - .012)] } const e = t < c ? -1 : 1, d = (Math.abs(t - c) - PI / 2) / (PI / 2), v = lerp(r - .012, 0, d); return [Math.cos(c + e * W) * v, Math.sin(c + e * W) * v] }
      for (let i = 0; i < S; i++) { const [a, b] = [hole(i), hole(i + 1)], [d, e] = [rim(i), rim(i + 1)]; for (const [z, n] of [[-.006, -1], [.006, 1]]) face(k, [...a, z], [...b, z], [...e, z], [...d, z], [0, 0, n]); face(k, [...a, -.006], [...b, -.006], [...b, .006], [...a, .006], [Math.cos(c) * R - a[0], Math.sin(c) * R - a[1], 0]) } }) }, N)
  lz(k, [[r - .014, -.006], [r - .006, -.016], [r + .004, -.01], [r + .006, .004], [r - .006, .014], [r - .014, .006]], { m: 'main', n: 34, hi: [1] }); lz(k, [[0, -.03], [.02, -.03], [.024, -.012], [.03, -.006]], { m: 'main', n: 12 }); lz(k, [[.03, .006], [.024, .03], [0, .03]], { m: 'main', n: 12 })
}
/** The steel wheel of the ML-20: two sponge tyres side by side, a deep rim, a disc that swells out to a flange with ten nuts and a long hub; round it twenty bolts, held in pairs by short straps, and two bow-shaped hand grips. */
export const twinWheel = (k, R, W) => k.at(0, 0, 0, () => {
  const r = .605, w = W / R * r, t = w * .485, c = (w - t) / 2, q = r * .69, e = w / 2; for (const x of [c, -c]) k.at(x, 0, 0, () => { tire(k, r, t, { tread: 'none', rim: .69 }); ribTread(k, r, t / 2, 44) }); lx(k, [[q * 1.06, -.06], [q * 1.06, .06]], { m: 'rubber', n: 28 })
  lx(k, [[q * 1.0, e - .024], [q * 1.03, e - .008], [q * .99, e - .002], [q * .955, e - .014], [q * .935, e - .05], [q * .9, e - .06], [q * .885, .05], [q * .84, .034], [q * .72, .03], [q * .58, .03], [q * .52, .045], [q * .42, .1], [q * .36, .122], [q * .31, .125]], { m: 'main', n: 40, hi: [1, 9] }); lx(k, [[q * .31, .12], [q * .305, .145], [q * .28, .15], [q * .15, .152]], { m: 'main', n: 26, hi: [1] }); k.one(() => ring(10, a => nutX(k, .15, a, q * .25, .0135, 'main')))
  lx(k, [[q * .16, .15], [q * .155, .19], [q * .12, .196], [q * .12, e - .02], [q * .1, e - .006], [0, e - .005]], { m: 'main', n: 18, hi: [1, 3] }); k.one(() => ring(20, a => k.at(.034, Math.cos(a) * q * .655, Math.sin(a) * q * .655, () => lx(k, [[.0125, 0], [.011, .011], [0, .0125]], { n: 6, m: 'main' }))))
  // the straps, each over two bolts, and the grips that stand on two of them
  const on = (a, R, x) => [x, Math.cos(a) * R, Math.sin(a) * R], step = PI / 10; k.one(() => ring(10, c => { const a = c + step / 2, A = t => a + t * step * .74, N = 4; begin(k, 'main'); for (let i = 0; i < N; i++) { const t = -1 + i / N * 2, u = t + 2 / N; face(k, on(A(t), q * .615, .037), on(A(u), q * .615, .037), on(A(u), q * .695, .037), on(A(t), q * .695, .037), [1, 0, 0]); for (const [R, e] of [[q * .615, -1], [q * .695, 1]]) face(k, on(A(t), R, .037), on(A(u), R, .037), on(A(u), R, .03), on(A(t), R, .03), [0, Math.cos(a) * e, Math.sin(a) * e]) } for (const e of [1, -1]) face(k, on(A(e), q * .615, .037), on(A(e), q * .695, .037), on(A(e), q * .695, .03), on(A(e), q * .615, .03), [0, -Math.sin(a) * e, Math.cos(a) * e]) }))
  for (const c of [0, PI]) { const a = c + step * 6.5; pipe(k, [on(a - step * .5, q * .67, .04), on(a - step * .62, q * .74, .062), on(a - step * .4, q * .815, .07), on(a + step * .4, q * .815, .07), on(a + step * .62, q * .74, .062), on(a + step * .5, q * .67, .04)], .0095, 'main', 6) }
  lx(k, [[0, -e + .02], [.06, -e + .02], [.07, -.16], [.21, -.15], [.22, -.13], [.22, -.02], [q * .84, 0], [q * .885, -.04], [q * .9, -e + .06], [q * .96, -e + .02], [q, -e + .024]], { m: 'main', n: 32, hi: [4] })
}, [0, 0, 0], R / .605)
/** The left leg of the trail (mirror it for the right one): a riveted box that gets low to the end, with rails, clips and boxes on its outer side, and a cast shoe with two windows. */
function leg152(k, open) {
  const top = z => .9 + z * .135, low = z => .46 + z * .082, w = .24
  k.at(.57, 0, -.42, () => {
    k.at(0, .68, .02, () => { k.lathe([[0, -.27], [.045, -.27], [.045, .27], [.03, .28], [0, .28]], { m: 'main', n: 16, hi: [2] }); for (const y of [-.2, .19]) k.at(0, y, .0, () => k.lathe([[0, -.035], [.085, -.035], [.085, .035], [0, .035]], { m: 'main', n: 18, hi: [2] })) })
    k.at(0, 0, -.05, () => {
      flank(k, 0, [[0, low(0)], [0, top(0)], [-4.05, top(-4.05)], [-4.05, low(-4.05)]], w, { b: .008 }); for (const [f, d] of [[top, .006], [low, -.006]]) beam(k, [0, f(-.02) + d, -.02], [0, f(-4.0) + d, -4.0], w + .05, .014, { b: 0 })
      for (const e of [1, -1]) { const X = e * (w / 2 + .001), n = e > 0; rivets(k, [X, low(-.1) + .035, -.1], [X, low(-3.9) + .035, -3.9], 24, [e, 0, 0], .0115); if (n) rivets(k, [X, top(-.1) - .035, -.1], [X, top(-3.9) - .035, -3.9], 18, [e, 0, 0], .0115); rivets(k, [e * (w / 2 + .0), top(-.05) + .013, -.05], [e * (w / 2 + .0), top(-3.9) + .013, -3.9], 24, [0, 1, 0], .0095); for (const z of [-.06, -.12]) rivets(k, [X, low(z) + .09, z], [X, top(z) - .09, z], 6, [e, 0, 0], .0115); beam(k, [e * (w / 2 + .004), low(0) + .035, -.02], [e * (w / 2 + .004), low(-4) + .035, -4.0], .008, .075, { b: 0 }) }
      const X = (w / 2 + .004), on = (z, u, fn) => k.at(X, lerp(low(z), top(z), u), z, fn)
      // the outer side: a tool case, catches with wing nuts, a board in two holders, two long rails
      on(-.42, .72, () => { k.at(.035, 0, 0, () => box(k, .07, .13, .15, { b: .008 })); k.at(.075, .03, 0, () => box(k, .012, .03, .1, { m: 'metal', b: 0 })) }); for (const [z, u] of [[-.2, .42], [-2.15, .55]]) on(z, u, () => { k.at(.008, 0, 0, () => box(k, .016, .05, .17, { b: 0 })); k.at(.035, 0, 0, () => { box(k, .04, .03, .03, { m: 'main', b: .004 }); k.at(.025, 0, 0, () => box(k, .012, .07, .02, { b: 0 }), [.5, 0, 0]) }) })
      on(-1.3, .55, () => { k.at(.012, 0, 0, () => box(k, .024, .3, .055, { b: .003 })); for (const z of [-.12, .1]) k.at(.01, .05, z, () => box(k, .02, .05, .07, { b: .004 })); k.at(.035, .04, 0, () => box(k, .03, .02, .05, { m: 'metal', b: 0 })) }); on(-2.55, .35, () => k.at(.014, 0, 0, () => box(k, .028, .05, .16, { b: .003 })))
      on(-3.05, .5, () => { for (const z of [-.11, .11]) { k.at(.018, 0, z, () => box(k, .036, .22, .03, { b: .004 })); for (const y of [-.06, .06]) k.at(.032, y, z, () => box(k, .03, .02, .05, { b: 0 })) } k.at(.008, .0, 0, () => box(k, .016, .19, .2, { b: 0 })); k.at(.03, -.115, 0, () => box(k, .06, .024, .27, { b: .003 })); rivets(k, [.001, .08, .165], [.001, -.08, .165], 4, [1, 0, 0], .0115); rivets(k, [.001, .08, -.165], [.001, -.08, -.165], 4, [1, 0, 0], .0115) })
      for (const [a, b] of [[-3.28, -3.62], [-3.68, -4.0]]) { const p = z => [X + .035, top(z) - .02, z]; pipe(k, [[X, top(a) - .05, a], p(a - .01), p(b + .01), [X, top(b) - .05, b]], .0105, 'main', 6) }
      // on top: the claw that holds the trough on the road, a raised board, small stops
      k.at(0, top(-1.95) + .015, -1.95, () => { box(k, .19, .02, .2, { b: .003 }); k.at(0, .035, .02, () => { lx(k, [[0, -.1], [.024, -.1], [.024, .1], [0, .1]], { m: 'main', n: 12 }); k.at(0, .035, -.06, () => box(k, .15, .03, .15, { b: .006 }), [.35, 0, 0]) }) }, [-.13, 0, 0]); k.at(-.02, 0, 0, () => flank(k, 0, [[-2.35, top(-2.35)], [-2.45, top(-2.45) + .05], [-2.95, top(-2.95) + .055], [-3.3, top(-3.3)]], .15, { b: .004 })); for (const [z, a] of [[-1.05, 1], [-2.25, 0], [-3.45, 0]]) k.at(0, top(z) + .03, z, () => { box(k, .05, .05, .035, { b: .005 }); if (a) k.at(0, .03, 0, () => lx(k, [[0, -.06], [.016, -.06], [.016, .06], [0, .06]], { m: 'metal', n: 8 })) }); beam(k, [-.15, top(-3.75) + .018, -3.72], [.15, top(-3.75) + .018, -3.78], .035, .014, { b: 0 })
      // the shoe: a sole on the ground, a slanting deck with two windows, a post with a roller
      const W = .17, deck = z => lerp(top(-4.0), .17, Math.max(0, (-4.05 - z) / .45)), at = (x, z) => [x, deck(z), z]
      cut(k, [at(-w / 2, -3.96), at(w / 2, -3.96), at(W, -4.12), at(W, -4.5), at(-W, -4.5), at(-W, -4.12)], [[at(-.13, -4.44), at(-.025, -4.44), at(-.025, -4.2), at(-.09, -4.2)], [at(.13, -4.44), at(.025, -4.44), at(.025, -4.2), at(.09, -4.2)]], { out: [0, 1, 0], th: .02 }); for (const e of [1, -1]) { cut(k, [at(e * W, -4.12), at(e * W, -4.5), [e * W, .03, -4.5], [e * W, .03, -4.24], [e * W, low(-4.12), -4.12]], [], { out: [e, 0, 0], th: .02, hi: [0] }); panel(k, [at(e * w / 2, -3.96), at(e * W, -4.12), [e * W, low(-4.12), -4.12], [e * w / 2, low(-3.96), -3.96]], { out: [e, 0, .4], th: .02 }) }
      panel(k, [[-W, .172, -4.5], [W, .172, -4.5], [W, .03, -4.52], [-W, .03, -4.52]], { out: [0, 0, -1], th: .02 }); k.at(0, .018, -4.42, () => k.plate([[-.2, -.14], [-.14, -.2], [.14, -.2], [.2, -.14], [.18, .32], [-.18, .32]].map(([x, z]) => [x, -z]).map(([x, z]) => [x, z]), .02, { m: 'main', b: 0 })); k.at(0, .1, -4.2, () => box(k, .3, .1, .5, { m: 'frame', b: 0 }))
      k.at(-.05, top(-4.02) + .05, -4.02, () => { for (const e of [1, -1]) flank(k, e * .035, [[-.05, -.06], [-.045, .05], [-.02, .08], [.02, .08], [.045, .05], [.05, -.06]], .016, { b: 0 }); k.at(0, .035, 0, () => { lx(k, [[0, -.03], [.034, -.03], [.034, .03], [0, .03]], { m: 'metal', n: 14 }); lx(k, [[0, -.055], [.014, -.055], [.014, .055], [0, .055]], { m: 'metal', n: 8 }) }) })
      for (const e of [1, -1]) pipe(k, [[e * .15, .12, -4.5], [e * .15, .12, -4.58], [e * .05, .12, -4.59], [e * .04, .12, -4.5]], .0095, 'metal', 6)
    })
  }, [0, -open, 0])
}
/** The carriage that stays: a cast bridge with its bow in front full of holes and teeth, the sprung axle, the hinges of the trail. */
function carriage152(k) {
  k.at(0, .52, -.06, () => box(k, .84, .18, .8, { b: .03 })); k.at(0, .6, .05, () => { box(k, 1.44, .1, .12, { b: .012 }); k.at(0, -.1, 0, () => box(k, 1.0, .06, .1, { m: 'frame', b: .01 })) })
  // the bow
  const c = -.08, R = .66, A = .74, p = (a, r, y) => [Math.sin(a) * r, y, c + Math.cos(a) * r], N = 12; k.one(() => { begin(k, 'main'); for (let i = 0; i < N; i++) { const a = lerp(-A, A, i / N), b = lerp(-A, A, (i + 1) / N), m = (a + b) / 2, na = [Math.sin(a), 0, Math.cos(a)], nb = [Math.sin(b), 0, Math.cos(b)]; face(k, p(a, R, .53), p(b, R, .53), p(b, R, .63), p(a, R, .63), [Math.sin(m), 0, Math.cos(m)], [na, nb, nb, na]); face(k, p(a, R + .03, .645), p(b, R + .03, .645), p(b, R + .03, .63), p(a, R + .03, .63), [Math.sin(m), 0, Math.cos(m)], [nb, na, na, nb].reverse()); face(k, p(a, R + .03, .645), p(b, R + .03, .645), p(b, R - .3, .645), p(a, R - .3, .645), [0, 1, 0]); face(k, p(a, R + .03, .63), p(b, R + .03, .63), p(b, R, .63), p(a, R, .63), [0, -1, 0]); face(k, p(a, R, .53), p(b, R, .53), p(b, R - .3, .53), p(a, R - .3, .53), [0, -1, 0]) } for (const s of [1, -1]) face(k, p(s * A, R, .53), p(s * A, R - .3, .53), p(s * A, R - .3, .645), p(s * A, R, .645), [s * Math.cos(A), 0, -Math.sin(A)]) })
  for (const [a, r] of [[-.62, .024], [-.42, .034], [.42, .034], [.62, .024]]) put(k, p(a, R + .001, .582), [Math.sin(a), 0, Math.cos(a)], () => { k.lathe([[r + .008, 0], [r + .006, .005], [r, .005]], { m: 'main', n: 14 }); k.lathe([[r, .003], [0, .003]], { m: 'ink', n: 14 }) }); k.one(() => { for (let i = 0; i < 26; i++) { const a = lerp(-A, A, (i + .5) / 26); if (Math.abs(a) > .36) k.at(...p(a, R - .1, .67), () => brick(k, .02, .05, .04), [0, a, 0]) } })
  k.at(.0, .57, .58, () => { lz(k, [[0, 0], [.034, 0], [.034, .08], [.026, .085], [.026, .13], [0, .131]], { m: 'main', n: 14 }); k.at(0, -.0, .15, () => lz(k, [[.018, -.03], [.018, .04], [.014, .046], [0, .046]], { m: 'metal', n: 6 })) }, [.2, 0, 0])
  k.mirror(() => {
    k.at(.56, .555, .2, () => { box(k, .06, .27, .06, { b: .006 }); k.at(0, -.12, .034, () => box(k, .03, .05, .012, { m: 'ink', b: 0 })) }); beam(k, [.42, .6, .12], [.56, .62, .18], .1, .06); k.at(.72, .6, .05, () => lx(k, [[0, -.02], [.06, -.02], [.066, 0], [.066, .05], [.09, .055], [.09, .075], [0, .075]], { m: 'main', n: 20 }))
    for (const y of [.5, .86]) beam(k, [.36, y, -.36], [.57, y, -.42], .13, .05, { b: .008 }); k.at(.43, .68, -.36, () => box(k, .12, .34, .14, { b: .012 })); leg152(k, .45)
  })
}
// 152 mm gun-howitzer ML-20 of 1937-46, on the steel wheels with twin tyres that nearly all of them had (the first ones had spoked wheels): a long tube with a brake of twelve slots, a riveted trough below it, two spring cylinders that lean back beside it, a shield with an arch, two very long box trails. 2.35 m wide, 2.27 m high over the cylinders.
models['su-ml-20-m1937'] = {
  family: 'su-ml-20', real: true, paint: GREEN,
  build(rig) {
    const up = .12, [ty, tz] = T152; let end = 0
    roll(rig, [[.94, 0, .605, .455]], (k, r, w) => twinWheel(k, r, w), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage152(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { shield152(k); saddle152(k); k.mirror(() => k.at(.302, .73, .495, () => spring152(k), [-.421, 0, 0])) }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, ty, tz, () => k.at(0, -ty, -tz, () => { cradle152(k); k.moving('recoil', [0, 0, 0], () => k.at(0, Y152, 0, () => { end = tube152(k) })) }), [-up, 0, 0])))
    const [y, z] = [Y152 - ty, end - tz]; rig.main = { ...g, mouth: [[0, (ty + y * Math.cos(up) + z * Math.sin(up)) * M, (tz + z * Math.cos(up) - y * Math.sin(up)) * M]] }; return { tur }
  },
}

/** Rivets in a row from a to b like rivets(), but each only five triangles: for a machine with hundreds of them. */
export function studs(k, a, b, count, n, r = .012, m = 'main') {
  const N = unit(n), u = unit(cross(N, Math.abs(N[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cross(N, u), Q = Array.from({ length: 5 }, (_, i) => { const t = i / 5 * PI * 2; return u.map((x, j) => x * Math.cos(t) + v[j] * Math.sin(t)) })
  k.one(() => { begin(k, m); for (let i = 0; i < count; i++) { const c = count > 1 ? add(a, sub(b, a), i / (count - 1)) : a, top = add(c, N, r * .8); Q.forEach((d, j) => { const e = Q[(j + 1) % 5], n = unit(add(add(d, e), N, 1.6)), A = add(c, d, r), B = add(c, e, r); if (dot(cross(sub(B, A), sub(top, A)), n) < 0) k.tri(B, A, top, n); else k.tri(A, B, top, n) }) } })
}

// ================================================================ the 203 mm howitzer B-4
const T203 = [1.9, .1], X203 = .955
/** A link of the B-4 (w wide, p long, in units): a wide shoe with cut corners and a raised middle, two fingers in front that reach between the three knuckles of the next one. */
const link203 = (k, w, p) => {
  const b = (x, y, z, a, h, l) => k.at(x, y, z, () => brick(k, a, h, l, { m: 'rubber', low: false })), P = [[.5, .13], [.44, .3], [-.44, .3], [-.5, .13], [-.5, -.13], [-.44, -.26], [.44, -.26], [.5, -.13]].map(([x, z]) => [x * w, z * p])
  k.loft([{ y: -.03, p: P }, { y: .03, p: P }], { m: 'rubber', low: false }); b(0, .03, .02 * p, w * .48, .035, p * .5); for (const s of [1, -1]) b(s * w * .175, .004, p * .42, w * .12, .062, p * .36); for (const x of [-.35, 0, .35]) b(x * w, -.004, -p * .38, w * .2, .05, p * .28)
  for (const s of [1, -1]) k.at(s * w * .452, -.008, -p * .4, () => lx(k, s > 0 ? [[.03, -.01], [0, .004]] : [[0, -.004], [.03, .01]], { m: 'ink', n: 5 }))
}
const wheel203 = {
  /** The big wheel in front: a rim and six flat spokes. */
  idler(k, r) { for (const s of [1, -1]) lx(k, [[r * .86, s * .09 - .02], [r, s * .09 - .02], [r, s * .09 + .02], [r * .86, s * .09 + .02], [r * .86, s * .09 - .02]], { m: 'main', n: 26, hi: s > 0 ? [2] : [] }); lx(k, [[r * .9, -.08], [r * .9, .08]], { m: 'frame', n: 26 }); k.one(() => ring(6, a => k.at(0, 0, 0, () => k.at(0, r * .52, 0, () => { box(k, .13, r * .74, .022, { b: 0 }); k.at(.075, 0, 0, () => box(k, .014, r * .74, .06, { b: 0 })) }), [a, 0, 0]))); lx(k, [[r * .24, -.1], [r * .24, .12], [r * .17, .13], [r * .15, .17], [0, .172]], { m: 'main', n: 16, hi: [2] }) },
  /** The drum behind that drives: teeth between two discs, outside a smooth cover. */
  drum(k, r) { k.one(() => ring(11, a => k.at(0, 0, 0, () => k.at(0, r * .93, 0, () => brick(k, .1, r * .2, r * .2, { m: 'metal', low: false })), [a, 0, 0]))); lx(k, [[0, -.2], [r * .8, -.2], [r * .8, .15], [r * .76, .205], [r * .7, .212], [r * .3, .216], [0, .216]], { m: 'main', n: 30, hi: [3] }) },
  road(k, r) { lx(k, [[0, -.11], [r, -.11], [r, -.03]], { m: 'main', n: 16 }); lx(k, [[r, .03], [r, .11], [r * .86, .118], [r * .8, .1], [r * .5, .1], [r * .42, .15], [r * .2, .165], [0, .165]], { m: 'main', n: 18, hi: [1, 5] }); k.one(() => ring(6, a => k.at(.1, Math.cos(a) * r * .64, Math.sin(a) * r * .64, () => lx(k, [[.009, 0], [0, .008]], { m: 'main', n: 5 })))) },
  roller(k, r) { lx(k, [[0, -.12], [r, -.12], [r, -.05]], { m: 'main', n: 12 }); lx(k, [[0, .06], [r, .06], [r, .14], [r * .84, .146], [r * .78, .13], [r * .2, .134], [r * .16, .152], [0, .152]], { m: 'main', n: 16, hi: [2] }) },
}
/** The two long plates of a track with the springs that keep it tight, x = 0 in the middle of the track, for the left side. */
function bogie203(k) {
  const P = [[1.255, .623], [.705, .702], [0, .69], [-.727, .65], [-.86, .575], [-1.04, .54], [-1.13, .47], [-1.13, .38], [-1.04, .34], [-.92, .355], [-.666, .294], [-.01, .272], [.737, .308], [1.255, .468]]
  for (const x of [.232, -.232]) { const e = x > 0 ? 1 : -1, X = x + e * .011; flank(k, x, P, .02, { b: 0 }); if (e > 0) { studs(k, [X, .665, -.65], [X, .672, .7], 15, [e, 0, 0], .009); studs(k, [X, .645, .82], [X, .6, 1.2], 5, [e, 0, 0], .009); studs(k, [X, .32, -.62], [X, .298, -.05], 7, [e, 0, 0], .009); studs(k, [X, .298, .05], [X, .33, .7], 7, [e, 0, 0], .009); for (const z of [-.42, -.33, .28, .36]) studs(k, [X, .6, z], [X, .4, z], 5, [e, 0, 0], .009) }
    // the tension spring in its tube
    k.at(x + e * .055, .54, 0, () => { lz(k, [[0, .55], [.022, .55], [.022, .7], [.03, .7], [.03, .73], [.066, .74], [.066, 1.245], [0, 1.245]].slice(e > 0 ? 0 : 5, e > 0 ? 8 : 7), { m: 'main', n: e > 0 ? 16 : 8, hi: [5] }); k.at(e * .068, 0, 1.06, () => box(k, .006, .09, .2, { b: 0 })) }); k.at(x + e * .045, .545, 1.262, () => box(k, .16, .17, .03, { b: .006 })) }
  const X = .243; k.at(X, .485, 0, () => { lx(k, [[.09, 0], [.09, .012], [.072, .018], [.072, .032], [.055, .036]], { m: 'main', n: 20, hi: [3] }); lx(k, [[.05, .03], [.048, .075], [0, .078]], { m: 'main', n: 6, hi: [1] }) }); for (const z of [-.55, .25]) k.at(X + .035, .556, z, () => { box(k, .08, .012, .2, { b: 0 }); k.at(-.01, -.03, 0, () => box(k, .05, .05, .012, { b: 0 })) })
  // the brake of the drum: an open casting with a round end that holds the axle, above it a casting shaped like a violin, a rod to the lever on the plate
  const on = (L, x = .29) => L.map(([z, y]) => [x, y, z]); cut(k, on([[-1.165, .44], [-1.15, .5], [-1.1, .545], [-.93, .57], [-.8, .6], [-.8, .315], [-.92, .322], [-1.09, .338], [-1.15, .385]]), [[[-1.142, .44], [-1.125, .492], [-1.112, .5], [-1.112, .382], [-1.125, .39]], [[-1.088, .522], [-.945, .545], [-1.02, .482]], [[-1.088, .362], [-.945, .345], [-1.02, .402]], [[-.935, .52], [-.935, .37], [-1.008, .44]]].map(L => on(L)), { out: [1, 0, 0], th: .03 })
  k.at(.285, .44, -1.066, () => lx(k, [[.05, -.02], [.05, .016], [.032, .022], [.032, .034], [0, .036]], { m: 'main', n: 14, hi: [1] })); k.at(.285, .415, -.865, () => lx(k, [[.042, 0], [.042, .012], [.02, .02], [.02, .04], [0, .042]], { m: 'main', n: 12 }))
  k.at(0, .668, -.74, () => { flank(k, .275, [[-.07, .065], [-.05, .108], [0, .122], [.052, .104], [.066, .06], [.044, .01], [.06, -.045], [.048, -.1], [0, -.12], [-.05, -.1], [-.062, -.05], [-.044, .005]], .034, { b: .006 }); for (const [y, a] of [[.052, .034], [-.055, .024]]) k.at(.293, y, 0, () => lx(k, [[a, 0], [0, .001]], { m: 'ink', n: 12 })) })
  k.at(X, .62, -.19, () => { lx(k, [[.034, 0], [.034, .02], [.02, .025], [0, .026]], { m: 'main', n: 12 }); k.at(.014, -.07, -.02, () => box(k, .014, .14, .035, { b: 0 }), [.2, 0, 0]) }); pipe(k, [[X + .025, .485, -.23], [X + .05, .36, -.88]], .011, 'main', 6)
  // what ties both plates, and the arms of the rollers above
  for (const [y, z] of [[.6, .85], [.36, .85]]) k.at(-.23, y, z, () => k.rod(.025, .46, { axis: 'x', m: 'frame', n: 5 })); k.at(0, .485, 0, () => box(k, .46, .22, .3, { m: 'frame', b: 0 })); for (const z of [-.6, .6]) { k.at(-.0, .72, z, () => box(k, .05, .16, .07, { m: 'frame', b: 0 })); k.at(0, .7, z + .13, () => k.plate([[-.1, -.02], [.1, -.02], [.06, .09], [-.06, .09]], .02, { b: 0 }), [-PI / 2, 0, 0]) }
}
const top203 = z => { const L = [[-5.3, .53], [-4.49, .593], [-3.76, .723], [-3.04, .803], [-1.71, .9], [-1.23, .964], [-.98, 1.0], [2, 1.0]]; for (let i = 0; i + 1 < L.length; i++) if (z <= L[i + 1][0]) return lerp(L[i][1], L[i + 1][1], (z - L[i][0]) / (L[i + 1][0] - L[i][0])); return 1 }
/** The lower carriage: a riveted box with a round bow, the axle, the long trail with its spades and coupling, the crane, the plate where a man stands. */
function carriage203(k) {
  const B = [[-.5, -1.0], [.5, -1.0], [.54, -.5], [.54, .8], [.44, 1.02], [.25, 1.14], [-.25, 1.14], [-.44, 1.02], [-.54, .8], [-.54, -.5]].map(([x, z]) => [x, z])
  k.loft([{ y: .62, p: B.map(([x, z]) => [x * .97, z]) }, { y: .66, p: B }, { y: .84, p: B, hi: 1 }, { y: .86, p: B.map(([x, z]) => [x * .94, z * .97]) }, { y: 1.0, p: B.map(([x, z]) => [x * .94, z * .97]) }], { m: 'main' }); const F = B.slice(3, 9).map(([x, z]) => [-x, z]); for (let i = 0; i + 1 < F.length; i++) { const [a, c] = [F[i], F[i + 1]], n = unit([c[1] - a[1], 0, a[0] - c[0]].map(v => -v)), q = n[2] < 0 ? n.map(v => -v) : n; for (const y of [.69, .81]) studs(k, [lerp(a[0], c[0], .12), y, lerp(a[1], c[1], .12)], [lerp(a[0], c[0], .88), y, lerp(a[1], c[1], .88)], i === 2 ? 5 : 2, q, .013) }
  k.mirror(() => { for (const y of [.69, .81]) studs(k, [.54, y, -.42], [.54, y, .72], 10, [1, 0, 0], .012); k.at(.56, .86, .5, () => { lx(k, [[0, -.03], [.04, -.03], [.04, .03], [.026, .036], [.026, .05], [0, .052]], { m: 'main', n: 14 }) }); beam(k, [.5, .66, .0], [.76, .5, .0], .24, .2, { b: .02 }); k.at(0, .485, 0, () => lx(k, [[.075, .5], [.075, .76], [0, .76]], { m: 'frame', n: 14 })); beam(k, [.5, .6, -.75], [.7, .42, -.95], .1, .12, { m: 'frame' }) }); k.at(0, .57, -.1, () => box(k, .8, .12, 1.7, { m: 'frame', b: .02 }))
  k.at(-.09, .585, 1.12, () => { lx(k, [[0, -.17], [.022, -.17], [.022, -.14], [.03, -.135], [.03, -.11], [.02, -.1], [.02, .1], [.03, .11], [.03, .135], [.022, .14], [.022, .17], [0, .17]], { m: 'main', n: 12 }); for (const x of [-.12, .12]) k.at(x, .03, -.02, () => box(k, .03, .06, .05, { b: .004 })) })
  // the trail: two deep side plates, a deck, a bottom
  const S = [[-.7, .6], [-.7, 1.02], [-.98, 1.0], [-1.23, .964], [-1.71, .9], [-3.04, .803], [-3.76, .723], [-4.49, .593], [-5.2, .54], [-5.2, .355], [-4.48, .305], [-4.235, .235], [-4.0, .235], [-3.75, .345], [-2.91, .4], [-2.19, .487], [-1.46, .54]], W = .44
  k.one(() => { begin(k, 'main'); const tri = (a, b, c, n) => (dot(cross(sub(b, a), sub(c, a)), n) < 0 ? k.tri(a, c, b, n) : k.tri(a, b, c, n)), V = S.map(([z, y]) => new Vector2(z, y)), T = ShapeUtils.triangulateShape(V, []); for (const s of [1, -1]) for (const t of T) tri(...t.map(i => [s * W, S[i][1], S[i][0]]), [s, 0, 0]); S.forEach(([z, y], i) => { const [z2, y2] = S[(i + 1) % S.length]; if (i) face(k, [W, y, z], [W, y2, z2], [-W, y2, z2], [-W, y, z], i < 8 ? [0, 1, 0] : i === 8 ? [0, 0, -1] : [0, -1, 0]) }) })
  k.mirror(s => {
    const X = W + .001; for (const [a, b, n] of [[-1.05, -1.7, 6], [-1.75, -3.0, 10], [-3.1, -3.9, 6]]) { studs(k, [X, top203(a) - .035, a], [X, top203(b) - .035, b], n, [1, 0, 0], .011) } studs(k, [X, .57, -1.5], [X, .52, -2.15], 6, [1, 0, 0], .011); studs(k, [X, .515, -2.25], [X, .43, -2.88], 6, [1, 0, 0], .011); beam(k, [W, top203(-1) + .004, -1.02], [W, top203(-1.7) + .004, -1.71], .03, .016, { b: 0 }); beam(k, [W, .904, -1.71], [W, .807, -3.04], .03, .016, { b: 0 }); beam(k, [W, .807, -3.04], [W, .727, -3.76], .03, .016, { b: 0 })
    // the riveted plates that make the rear stronger
    panel(k, [[-3.02, .775], [-3.38, .735], [-3.38, .395], [-3.02, .415]].map(([z, y]) => [W + .008, y, z]), { out: [1, 0, 0], th: .008 }); for (let j = 0; j < 4; j++) studs(k, [W + .009, .725 - j * .085, -3.06 - (j % 2) * .035], [W + .009, .70 - j * .083, -3.34], 4, [1, 0, 0], .0125)
    panel(k, [[-3.95, .67], [-4.72, .56], [-4.72, .33], [-4.48, .315], [-4.24, .245], [-4.0, .245], [-3.6, .5]].map(([z, y]) => [W + .008, y, z]), { out: [1, 0, 0], th: .008 }); for (let j = 0; j < 3; j++) studs(k, [W + .009, .62 - j * .09, -3.98 - j * .02], [W + .009, .515 - j * .075, -4.68], 6, [1, 0, 0], .0125); studs(k, [W + .009, .31, -4.02], [W + .009, .29, -4.38], 4, [1, 0, 0], .0125); panel(k, [[-4.76, .545], [-5.18, .51], [-5.18, .37], [-4.76, .34]].map(([z, y]) => [W + .006, y, z]), { out: [1, 0, 0], th: .006 }); for (const z of [-4.82, -5.12]) studs(k, [W + .007, .5, z], [W + .007, .39, z], 3, [1, 0, 0], .0115); k.at(W + .02, .45, -4.97, () => box(k, .035, .1, .16, { b: .008 }))
    k.at(W, .52, -4.36, () => { k.at(.012, 0, 0, () => box(k, .014, .15, .2, { b: 0 })); lx(k, [[.055, .015], [.055, .035], [.045, .04], [.03, .04]], { m: 'main', n: 16, hi: [1] }); lx(k, [[.032, .038], [0, .039]], { m: 'ink', n: 12 }) }); k.at(W, .47, -2.92, () => lx(k, [[.05, 0], [.05, .02], [.03, .026], [.03, .05], [.016, .055], [0, .056]], { m: 'main', n: 14 }))
    // the blocks on the deck that hold a load
    for (const [z, x] of [[-3.75, .39], [-5.08, .3]]) for (const d of [-.05, .05]) k.at(x, top203(z) + .04, z + d, () => box(k, .1, .09, .035, { b: .006 }))
    // the arm of the folded spade
    k.at(W, .25, -4.12, () => { lx(k, [[.09, 0], [.09, .012], [.06, .018], [.06, .06], [.045, .066], [0, .067]], { m: 'main', n: 18, hi: [3] }) }); beam(k, [W + .045, .25, -4.12], [W + .045, .165, -3.78], .03, .075, { b: .006 })
  })
  k.at(0, .447, -5.2, () => { bar(k, [[.38, .092], [.43, .06], [.44, .0], [.43, -.06], [.38, -.092], [-.38, -.092], [-.43, -.06], [-.44, .0], [-.43, .06], [-.38, .092]].reverse(), -.09, .02, { b: .025 }); k.at(0, 0, -.1, () => box(k, .24, .15, .08, { b: .02 })); k.at(0, 0, -.14, () => { k.lathe([[0, -.13], [.06, -.13], [.06, -.1], [.05, -.095], [.1, -.075], [.1, .075], [.06, .095], [.075, .11], [.075, .125], [0, .125]], { m: 'main', n: 20, hi: [5, 8] }) }) })
  // the small spade that is always down, the large one that is folded forward
  for (const x of [-.36, 0, .36]) flank(k, x, [[-4.12, .26], [-4.4, .3], [-4.42, .1], [-4.36, .03], [-4.3, .03]], .02, { b: 0 }); panel(k, [[.42, .3, -4.42], [-.42, .3, -4.42], [-.42, .02, -4.35], [.42, .02, -4.35]], { out: [0, 0, -1], th: .025, from: [0, .2, -4.1] })
  const G = [[-3.83, .2], [-3.79, .09], [-3.6, .1], [-2.86, .355], [-3.35, .405], [-3.75, .375], [-3.81, .33]]; flank(k, 0, G.map(([z, y]) => [lerp(-3.4, z, .93), lerp(.25, y, .88)]), .84, { b: 0 }); k.mirror(() => { for (let i = 0; i < G.length; i++) { const a = G[i], b = G[(i + 1) % G.length]; beam(k, [.45, a[1], a[0]], [.45, b[1], b[0]], .07, .018, { b: 0, up: [0, 1, .3] }) } k.at(.425, .24, -3.42, () => { lx(k, [[.045, 0], [.045, .012], [.03, .016]], { m: 'main', n: 14 }); lx(k, [[.03, .014], [0, .0145]], { m: 'ink', n: 12 }) }) })
  // on the deck: a raised round lid, a low board, a roller
  k.at(0, top203(-2.8) + .0, -2.8, () => { k.lathe([[.19, -.02], [.19, .06], [.175, .075], [0, .075]], { m: 'main', n: 26, hi: [1] }) }, [-.07, 0, 0]); for (const z of [-2.45, -2.3]) k.at(0, top203(z) + .045, z, () => { for (const x of [-.12, .12]) k.at(x, 0, 0, () => box(k, .03, .1, .06, { b: .006 })); if (z > -2.4) k.at(-.15, .02, 0, () => k.rod(.024, .3, { axis: 'x', m: 'main', n: 10 })) }); k.at(0, top203(-4.1) + .012, -4.1, () => box(k, .5, .03, .5, { b: .006 }), [-.18, 0, 0]); k.at(-.15, top203(-3.4) + .012, -3.4, () => box(k, .2, .025, .34, { b: .006 }), [-.11, 0, 0]); studs(k, [-.38, top203(-1.8), -1.8], [-.38, top203(-3.0), -3.0], 8, [0, 1, 0], .01); studs(k, [.38, top203(-1.8), -1.8], [.38, top203(-3.0), -3.0], 8, [0, 1, 0], .01)
  // right: a round cover with its lever, a frame for a jack, the plate for a man on its post
  k.at(-W, 0, 0, () => { k.at(0, .635, -2.58, () => { lx(k, [[0, -.075], [.14, -.075], [.158, -.062], [.158, 0]], { m: 'main', n: 28, hi: [1] }); k.at(-.077, 0, 0, () => k.plate([[-.03, -.02], [0, -.04], [.03, -.02], [.03, .02], [0, .04], [-.03, .02]], .004, { b: 0 }), [0, 0, PI / 2]); beam(k, [-.03, -.05, -.12], [-.03, -.11, -.33], .025, .04) })
    k.at(-.03, .72, -1.92, () => { for (const z of [-.095, .095]) k.at(0, 0, z, () => box(k, .06, .3, .02, { b: 0 })); k.at(-.01, -.15, 0, () => box(k, .09, .016, .25, { b: 0 })); studs(k, [-.001, .11, .13], [-.001, -.12, .13], 6, [-1, 0, 0], .01) }); k.at(-.03, .93, -1.54, () => { box(k, .06, .2, .09, { b: .01 }); k.at(-.03, .06, 0, () => k.lathe([[.03, -.1], [.03, .1]], { m: 'main', n: 12 })) }) })
  k.at(-.7, 1.092, -1.54, () => { k.at(.07, 0, 0, () => box(k, .46, .018, .5, { b: 0 })); k.one(() => { begin(k, 'ink'); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = -.11 + i * .09, z = -.18 + j * .09; face(k, [x - .03, .0105, z - .012], [x + .03, .0105, z - .012], [x + .03, .0105, z + .012], [x - .03, .0105, z + .012], [0, 1, 0]) } }); beam(k, [.23, -.03, 0], [.08, -.02, 0], .08, .03) })
  // left: the crane. Its foot turns in a bracket on the side, the arm leans in over the trail and ends in a roller
  { const A = [.5, .66, -1.55], K = [.2, 1.64, -1.56], H = [-.24, 2.46, -1.62], u = unit(sub(K, A)), v = unit(sub(H, K)); for (const y of [.66, .9]) k.at(W + .03, y, -1.55, () => { box(k, .1, .06, .12, { b: .01 }) }); k.at(...add(A, u, -.03), () => k.lathe([[0, -.05], [.05, -.05], [.05, .3], [.04, .32], [0, .32]], { m: 'main', n: 16, hi: [2] }), [0, 0, Math.atan2(-u[0], u[1])]); pipe(k, [A, K], .035, 'main', 12); pipe(k, [add(K, v, .05), H], .028, 'main', 12); k.at(...add(A, u, .46), () => { k.lathe([[.036, -.03], [.052, -.03], [.052, .03], [.036, .03]], { m: 'main', n: 14 }); k.at(.05, 0, .02, () => k.rod(.012, .1, { axis: 'z', m: 'metal', n: 6 })) }, [0, 0, Math.atan2(-u[0], u[1])])
    k.at(...K, () => { for (const z of [-.035, .035]) k.at(0, .02, z, () => k.at(0, 0, 0, () => box(k, .08, .16, .016, { b: 0 }), [0, 0, .4])); lz(k, [[0, -.055], [.034, -.055], [.034, .055], [0, .055]], { m: 'main', n: 14 }) }); k.at(...add(H, v, .03), () => { for (const z of [-.03, .03]) k.at(0, 0, z, () => box(k, .09, .13, .014, { b: 0 }), [0, 0, .5]); k.at(-.01, .02, 0, () => lz(k, [[0, -.05], [.012, -.05], [.012, -.022], [.052, -.022], [.04, 0], [.052, .022], [.012, .022], [.012, .05], [0, .05]], { m: 'metal', n: 16 })) })
    pipe(k, [add(H, [-.06, .05, 0]), add(A, u, .52)], .005, 'metal', 4) }
}
/** The upper carriage, turning on the lower one: two cheeks like girders, the winch in front, both shields with their seats and foot boxes, the lifting gear. */
function cheeks203(k) {
  k.at(0, 1.01, 0, () => k.loft([{ y: 0, p: [[-.6, -.72], [.6, -.72], [.64, .3], [.6, .95], [.45, 1.12], [-.45, 1.12], [-.6, .95], [-.64, .3]] }, { y: .035, p: [[-.6, -.72], [.6, -.72], [.64, .3], [.6, .95], [.45, 1.12], [-.45, 1.12], [-.6, .95], [-.64, .3]], hi: 1 }], { m: 'main' }))
  k.mirror(s => {
    const P = [[-.6, 1.04], [-.6, 1.33], [-.34, 1.7], [-.13, 1.87], [.0, 1.9], [.2, 1.9], [.31, 1.86], [.36, 1.72], [.44, 1.56], [.57, 1.42], [.76, 1.28], [1.02, 1.14], [1.08, 1.04]]; flank(k, .455, P, .12, { b: .006 })
    const X = .5155; for (const L of [[[-.56, 1.34], [-.33, 1.65], 6], [[-.56, 1.1], [-.56, 1.3], 4], [[-.5, 1.09], [.3, 1.09], 10], [[-.1, 1.15], [-.1, 1.5], 6], [[.27, 1.15], [.27, 1.7], 9], [[.34, 1.6], [.5, 1.42], 4]]) studs(k, [X, L[0][1], L[0][0]], [X, L[1][1], L[1][0]], L[2], [1, 0, 0], .012)
    // the front of the girder gets wide to the foot
    const E = [[.31, 1.86, .4], [.355, 1.72, .395], [.44, 1.56, .375], [.57, 1.42, .345], [.76, 1.28, .3], [1.02, 1.14, .25], [1.075, 1.045, .24]]; k.one(() => { begin(k, 'main'); for (let i = 0; i + 1 < E.length; i++) { const [z, y, x] = E[i], [w, v, u] = E[i + 1], n = unit([0, w - z, y - v]), d = n.map(q => q * .012); face(k, add([x, y, z], d), add([.525, y, z], d), add([.525, v, w], d), add([u, v, w], d), n); face(k, add([x, y, z], d), add([u, v, w], d), [u, v, w - .03], [x, y, z - .03], [-1, 0, 0]); face(k, add([.525, y, z], d), add([.525, v, w], d), [.525, v, w - .03], [.525, y, z - .03], [1, 0, 0]) } })
    for (let i = 0; i + 1 < E.length - 1; i++) { const [z, y] = E[i], [w, v] = E[i + 1], n = unit([0, w - z, y - v]), L = Math.hypot(w - z, v - y), c = Math.max(2, Math.round(L / .06)); for (const x of [.44, .5]) studs(k, add([x, lerp(y, v, .5 / c), lerp(z, w, .5 / c)], n, .012), add([x, lerp(y, v, 1 - .5 / c), lerp(z, w, 1 - .5 / c)], n, .012), c, n, .0125) }
    // the bearing of the gun: a cap over the trunnion, the strap that hangs down over it
    k.at(.5, T203[0], T203[1], () => { lx(k, [[.15, -.02], [.15, .03], [.14, .036], [.12, .036], [.115, .06], [.06, .075], [.05, .1], [0, .105]], { m: 'main', n: 24, hi: [1, 4] }); k.at(.045, -.2, .0, () => k.at(0, 0, 0, () => k.plate([...round([0, -.07], .06, PI / 2, PI * 1.5, 6), [-.05, .1], [.05, .1]].map(([x, y]) => [y, x]), .03, { b: .005 }), [0, 0, -PI / 2])) }); k.at(.455, 1.94, .22, () => box(k, .13, .1, .14, { b: .015 }))
    // ribs in front, below the girder
    for (const x of [.21, .335, .465]) flank(k, x, [[1.04, .83], [1.2, .84], [1.2, .9], [1.12, 1.02], [1.05, 1.04]], .02, { b: 0 }); k.at(.337, .835, 1.12, () => box(k, .29, .02, .17, { b: 0 })); k.at(.337, .94, 1.06, () => box(k, .28, .2, .02, { b: 0 }))
    // the shaft of the winch with a square end
    k.at(0, 1.085, 1.3, () => { lx(k, [[0, .26], [.024, .26], [.024, .57], [.036, .575], [.036, .64], [.026, .65], [.026, .66], [0, .66]], { m: 'main', n: 12 }); k.at(.685, 0, 0, () => box(k, .06, .032, .032, { m: 'metal', b: .003 })) }); beam(k, [.52, 1.06, 1.0], [.6, 1.085, 1.29], .05, .07); beam(k, [.44, 1.08, 1.05], [.4, 1.085, 1.29], .04, .06)
  })
  // the winch: two drums full of rope on a riveted middle piece, wheels with cranks outside
  k.at(0, 1.265, 1.45, () => { lx(k, [[.0, -.068], [.15, -.068], [.15, .068], [0, .068]], { m: 'main', n: 22 }); for (const x of [-.045, .045]) k.one(() => ring(6, a => put(k, [x, Math.cos(a) * .15, Math.sin(a) * .15], [0, Math.cos(a), Math.sin(a)], () => k.lathe([[.011, 0], [0, .01]], { n: 6, m: 'main' })), .2))
    k.mirror(() => { const N = 4, q = .131 / N, L = [[.17, .072], [.17, .08]]; for (let i = 0; i < N; i++) L.push([.152, .083 + i * q], [.161, .083 + (i + .4) * q]); L.push([.152, .214], [.17, .222], [.17, .24], [.15, .242], [.145, .225]); lx(k, L, { m: 'main', n: 18, hi: [L.length - 4] }); lx(k, [[.15, .226], [0, .227]], { m: 'panel', n: 18 }); k.at(.232, 0, 0, () => { for (const a of [.5, 2.6, 4.7]) k.at(0, 0, 0, () => k.at(0, .08, 0, () => box(k, .014, .14, .03, { b: 0 })), [a, 0, 0]); lx(k, [[.05, 0], [.05, .018], [.03, .024], [.03, .036], [0, .037]], { m: 'main', n: 14, hi: [1] }); k.at(.004, -.075, .06, () => lx(k, [[.024, 0], [0, .001]], { m: 'ink', n: 10 })) }); cut(k, [[-.02, .11], [.03, .06], [.02, -.02], [-.2, -.2], [-.36, -.2], [-.36, .16], [-.2, .15]].map(([z, y]) => [.262, y, z]), [[[-.06, .04], [-.2, .1], [-.28, .1], [-.28, -.1], [-.2, -.12]].map(([z, y]) => [.262, y, z])], { out: [1, 0, 0], th: .02 }) }) }); bar(k, [[-.24, 1.05], [.24, 1.05], [.24, 1.34], [-.24, 1.34]], 1.0, 1.12, { b: .01 }); k.at(0, 1.18, 1.22, () => box(k, .12, .16, .2, { b: .01 })); k.at(0, 1.0, 1.22, () => k.lathe([[.05, -.16], [.05, .1]], { m: 'main', n: 14 }))
  // the lifting gear: right a small round case with a square one on it, left a large smooth drum
  k.at(-.52, 1.18, .78, () => { lx(k, [[0, -.1], [.15, -.1], [.17, -.085], [.19, -.08], [.19, 0]], { m: 'main', n: 22, hi: [2] }); k.one(() => ring(10, a => k.at(-.082, Math.cos(a) * .165, Math.sin(a) * .165, () => lx(k, [[0, -.014], [.011, -.012], [.011, 0]], { m: 'main', n: 6 })))); k.at(-.16, .0, -.03, () => { box(k, .14, .17, .19, { b: .02 }); k.at(-.02, -.1, .0, () => k.lathe([[.028, -.05], [.028, 0]], { m: 'main', n: 10 })) }) }); k.at(.52, 1.175, .64, () => lx(k, [[.215, -.01], [.215, .1], [.2, .12], [.1, .135], [0, .137]], { m: 'main', n: 26, hi: [2] })); k.at(.52, 1.345, .9, () => lx(k, [[.075, 0], [.075, .1], [.06, .11], [.045, .11], [.04, .13], [0, .131]], { m: 'main', n: 18, hi: [1] })); k.at(.565, 1.11, 1.04, () => box(k, .1, .16, .1, { b: .008 }))
  // the shaft with the wheel that meshes with the arc under the gun
  k.at(0, 1.38, -.3, () => { lx(k, [[0, -.42], [.035, -.42], [.035, .42], [0, .42]], { m: 'frame', n: 12 }) })
}
/** Shield, seat and foot box of one man; for the left side. a, b: the edges of the shield, r: how high it stands above the right one. */
function place203(k, s, a, b, r) {
  const L = [[1.415, 2.02], [1.29, 2.03], [1.17, 2.0], [1.09, 1.94], [1.066, 1.84], [1.066, 1.7], [1.06, 1.57], [1.02, 1.48], [.95, 1.41], [.88, 1.385]].map(([z, y]) => [z, y + r]), N = L.map((_, i) => { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], v = unit([0, p[0] - q[0], q[1] - p[1]]); return v.map(x => -x) })
  k.one(() => { begin(k, 'main'); for (let i = 0; i + 1 < L.length; i++) { const p = (x, j, d) => add([x, L[j][1], L[j][0]], N[j], d), j = i + 1, n = mean([N[i], N[j]]); face(k, p(a, i, 0), p(b, i, 0), p(b, j, 0), p(a, j, 0), n, [N[i], N[i], N[j], N[j]]); face(k, p(a, i, -.012), p(b, i, -.012), p(b, j, -.012), p(a, j, -.012), n.map(x => -x), [N[i], N[i], N[j], N[j]].map(v => v.map(x => -x))); face(k, p(b, i, 0), p(b, j, 0), p(b, j, -.012), p(b, i, -.012), [1, 0, 0]); face(k, p(a, i, 0), p(a, j, 0), p(a, j, -.012), p(a, i, -.012), [-1, 0, 0]) } const e = L.length - 1; for (const [q, n] of [[0, [0, 0, 1]], [e, [0, 0, -1]]]) face(k, [a, L[q][1], L[q][0]], [b, L[q][1], L[q][0]], add([b, L[q][1], L[q][0]], N[q], -.012), add([a, L[q][1], L[q][0]], N[q], -.012), n) })
  for (const x of [a + .06, b - .06]) for (let i = 1; i < 6; i++) beam(k, add([x, L[i][1], L[i][0]], N[i], -.03), add([x, L[i + 1][1], L[i + 1][0]], N[i + 1], -.03), .012, .035, { up: N[i], b: 0 }); for (const y of [1.9, 1.75, 1.6]) for (const x of [lerp(a, b, .25), lerp(a, b, .7)]) studs(k, [x, y + r, 1.075], [x + .05, y + r, 1.075], 2, [0, 0, 1], .009)
  // the seat and the two rails that hold the man
  const m = (a + b) / 2, y = 1.46 + r * .4; k.at(m, y, .67, () => k.plate([[-.2, -.23], [-.14, -.27], [.14, -.27], [.2, -.23], [.2, .24], [-.2, .24]], .02, { m: 'main', b: 0 })); k.at(m, y - .06, .7, () => box(k, .1, .09, .5, { b: .01 })); k.at(m, y - .16, .8, () => { k.lathe([[.045, -.12], [.045, .1]], { m: 'main', n: 14 }); k.lathe([[.06, -.09], [.06, -.05]], { m: 'main', n: 14 }) }); beam(k, [.5, y - .1, .78], [m, y - .1, .78], .07, .06, { m: 'frame' })
  pipe(k, [[b - .03, 1.72 + r * .5, 1.05], [b - .03, 1.755 + r * .3, .6], [b - .03, 1.75 + r * .3, .48], [b - .03, 1.68, .41], [b - .03, 1.52, .4], [b - .04, y, .46], [b - .06, y, .56]], .015, 'main', 8); pipe(k, [[a + .1, 1.7 + r * .5, 1.05], [a + .1, 1.735 + r * .3, .72], [a + .1, 1.69, .62], [a + .1, y + .02, .58]], .013, 'main', 7)
  // the foot box: a floor that rises to the front, a wall outside, a strut up to the seat
  const u = b - .06; k.at(0, 0, 0, () => { panel(k, [[.52, 1.04, -.55], [.86, 1.04, -.2], [u, 1.04, 0], [u, 1.05, .32], [.52, 1.05, .45]], { out: [0, 1, 0], th: .012 }); cut(k, [[u, 1.045, .0], [u, 1.05, .32], [u, 1.14, .47], [u, 1.36, .56], [u, 1.36, .3]], [], { out: [1, 0, 0], th: .012, hi: [3] }); panel(k, [[.52, 1.05, .45], [u, 1.05, .32], [u, 1.14, .47], [.52, 1.14, .52]], { out: [0, .3, -1], th: .012 }); panel(k, [[.52, 1.14, .52], [u, 1.14, .47], [u, 1.36, .56], [.52, 1.36, .6]], { out: [0, .3, -1], th: .012 }) }); beam(k, [u - .01, 1.44, .3], [.6, 1.05, -.5], .014, .06, { b: 0 }); pipe(k, [[.54, 1.36, .5], [.8, 1.05, .0]], .012, 'main', 6)
}
/** A hand wheel: a round rim, spokes, a hub, a grip; it looks along +Y (see put). */
export function rimWheel(k, r, { n = 4, t = .0135, grip = true, m = 'main' } = {}) {
  k.lathe(Array.from({ length: 6 }, (_, i) => { const a = i / 5 * PI * 2; return [r - Math.cos(a) * t, -Math.sin(a) * t] }), { m, n: 22, soft: true }); k.one(() => ring(n, a => beam(k, [Math.cos(a) * .02, -.012, Math.sin(a) * .02], [Math.cos(a) * r * .97, 0, Math.sin(a) * r * .97], .024, .013, { b: 0 }))); k.lathe([[0, -.035], [.026, -.035], [.03, -.01], [.03, .014], [.018, .02], [0, .022]], { m, n: 14, hi: [3] }); if (grip) k.at(r * .96, .01, 0, () => k.lathe([[.009, 0], [.014, .02], [.016, .08], [.01, .09], [0, .09]], { m: 'panel', n: 9 }))
}
/** What each man turns: left two wheels and the sight, right one wheel. */
function tools203(k) {
  const [a, b] = [[.875, 1.884, -.14], [.665, 1.91, -.77]]; put(k, a, [1, 0, -.12], () => rimWheel(k, .19), [0, 1, 0]); pipe(k, [[.86, 1.884, -.14], [.7, 1.884, -.125]], .018, 'main', 9); pipe(k, [[.7, 1.86, -.125], [.7, 1.26, -.13]], .02, 'main', 9); k.at(.7, 1.88, -.125, () => box(k, .07, .08, .07, { b: .012 })); k.at(.68, 1.21, -.13, () => { box(k, .12, .12, .11, { b: .02 }); k.at(.05, -.01, -.07, () => lz(k, [[0, -.02], [.035, -.02], [.035, .03], [0, .03]], { m: 'main', n: 14 })) }); beam(k, [.52, 1.86, -.12], [.68, 1.86, -.12], .06, .06); beam(k, [.52, 1.2, -.13], [.64, 1.2, -.13], .08, .1)
  pipe(k, [[.7, 1.2, -.18], [.7, 1.2, -.56]], .018, 'main', 9); k.at(.7, 1.21, -.55, () => lz(k, [[0, -.36], [.03, -.36], [.03, -.33], [.055, -.32], [.06, -.3], [.06, -.02], [.05, 0], [0, .0]], { m: 'main', n: 18, hi: [4] })); k.at(.6, 1.12, -.7, () => box(k, .2, .13, .26, { b: .02 }))
  const h = [.8, 1.4, .6], d = unit(sub(b, h)); pipe(k, [h, add(b, d, -.02)], .02, 'main', 9); put(k, b, d, () => rimWheel(k, .19), [0, 1, 0]); k.at(...h, () => box(k, .1, .1, .12, { b: .015 })); beam(k, [.52, 1.38, .62], [.78, 1.4, .6], .06, .07); { const c = lerp3(h, b, .66); k.at(...c, () => box(k, .07, .08, .06, { b: .01 })); beam(k, [.52, c[1] - .1, c[2] + .05], [c[0], c[1] - .02, c[2]], .05, .05) }
  // a case for the charges' table on the cheek, a tall sliding bar in front
  k.at(.6, 1.44, -.34, () => { box(k, .17, .1, .32, { b: .008 }); k.at(0, .055, 0, () => box(k, .185, .02, .335, { b: .004 })); k.at(.0, -.09, 0, () => box(k, .12, .1, .22, { m: 'frame', b: .02 })) }); k.at(.545, 1.47, .3, () => { box(k, .05, .86, .07, { b: .006 }); k.at(.03, .3, 0, () => k.rod(.012, .1, { axis: 'x', m: 'metal', n: 8 })) })
  // the panorama sight on its arm
  beam(k, [.5, 1.95, -.05], [.56, 2.0, -.3], .06, .09); k.at(.62, 2.09, -.3, () => { k.at(-.05, -.05, 0, () => box(k, .1, .16, .1, { b: .015 })); lx(k, [[0, -.08], [.045, -.08], [.06, -.06], [.075, -.05], [.075, -.01], [.06, 0], [.056, .03], [0, .03]], { m: 'main', n: 22, hi: [3] }); k.at(.05, .09, .03, () => lx(k, [[0, -.08], [.03, -.08], [.03, .03], [0, .03]], { m: 'main', n: 14 })); k.at(.0, .06, -.04, () => { k.lathe([[.022, -.05], [.022, .1], [.034, .105], [.034, .13], [.026, .14], [.042, .21], [0, .21]], { m: 'panel', n: 14, hi: [3] }) }, [-.4, 0, .1]); k.at(.03, .07, -.1, () => lz(k, [[0, -.05], [.022, -.05], [.02, .06], [0, .06]], { m: 'panel', n: 12 }), [.3, 0, 0]); k.at(.0, .02, .09, () => lz(k, [[0, -.04], [.03, -.04], [.034, .05], [.024, .052], [0, .045]], { m: 'panel', n: 14 })) })
  // right
  const c = [-.96, 1.525, -.53], g = [-.72, 1.33, .5], e = unit([-1, .05, .2]); put(k, c, e, () => rimWheel(k, .19), [0, 1, 0]); pipe(k, [add(c, e, -.02), [-.8, 1.48, -.42]], .018, 'main', 9); k.at(-.78, 1.47, -.4, () => box(k, .09, .1, .1, { b: .015 })); pipe(k, [[-.77, 1.46, -.4], g], .02, 'main', 9); k.at(...g, () => box(k, .1, .1, .12, { b: .015 })); beam(k, [-.52, 1.33, .5], g, .06, .07); beam(k, [-.52, 1.44, -.38], [-.78, 1.46, -.4], .05, .06); pipe(k, [[-.56, 1.31, -.46], [-.76, 1.3, -.48], [-.77, 1.2, -.7]], .014, 'main', 7); k.at(-.7, 1.3, -.475, () => box(k, .1, .06, .06, { b: .01 }))
  k.at(-.56, 1.24, -.1, () => box(k, .06, .3, .1, { b: .01 }))
}
const lerp3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
/** The guard over the right trunnion: a plate like a bean with an edge. */
function guard203(k) { const P = [[-.295, 2.086], [-.28, 2.16], [-.249, 2.215], [-.2, 2.27], [-.129, 2.312], [-.04, 2.34], [.052, 2.345], [.13, 2.325], [.192, 2.275], [.22, 2.21], [.205, 2.154], [.17, 2.11], [.115, 2.104], [.05, 2.1], [-.006, 2.08], [-.08, 2.04], [-.126, 1.998], [-.17, 1.965], [-.216, 1.978], [-.26, 2.02]]; flank(k, -.6, P, .02, { b: .004 }); beam(k, [-.6, 2.02, .02], [-.6, 1.98, .06], .03, .16); k.one(() => { for (const [z, y] of [[-.15, 2.1], [-.09, 2.14], [-.01, 2.17], [.08, 2.175]]) k.at(-.611, y, z, () => lx(k, [[0, -.008], [.011, 0]], { m: 'main', n: 6 })) }) }

/** What runs back: the thick tube with the collar of four lugs and the breech, the upper cylinder whose end is held by it. z as on the ground, y = 0 the bore. */
function tube203(k) {
  gunTube(k, [[-1.0, .235], [1.38, .228], [1.4, .206], [1.41, .206], [1.7, .2], [1.72, .19], [1.95, .177], [1.965, .165], [3.66, .127], [3.68, .134], [3.76, .134]], { bore: .1016, n: 32 }); lz(k, [[.206, 1.41], [.216, 1.415], [.216, 1.69], [.2, 1.7]], { m: 'main', n: 32 })
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.at(Math.sin(a) * .205, Math.cos(a) * .205, 1.545, () => k.at(0, 0, 0, () => k.loft([{ y: 0, p: rect(.24, .25, .01) }, { y: .035, p: rect(.2, .25, .01), hi: 1 }], { m: 'main' })), [0, 0, -a]) }
  // the breech: a tall block, cut off below, round on top where the upper cylinder ends
  const y = v => v - 1.92, arc = round([0, y(2.24)], .19, -PI / 2, PI / 2, 10), side = [[-.33, y(1.6)], [-.33, y(2.18)], ...round([-.14, y(2.24)], .19, -PI / 2, 0, 6), ...round([.14, y(2.24)], .19, 0, PI / 2, 6), [.33, y(2.18)], [.33, y(1.6)], [.22, y(1.375)], [-.22, y(1.375)]]
  bar(k, side.reverse(), -1.2, -.93, { b: .016 }); bar(k, [[-.33, y(2.12)], [-.33, y(2.18)], ...round([-.14, y(2.24)], .19, -PI / 2, 0, 6), ...round([.14, y(2.24)], .19, 0, PI / 2, 6), [.33, y(2.18)], [.33, y(2.12)]].reverse(), -1.28, -1.19, { b: .012 }); bar(k, [[-.315, y(1.63)], [.315, y(1.63)], [.33, y(1.66)], [.33, y(2.07)], [.315, y(2.09)], [-.315, y(2.09)], [-.33, y(2.07)], [-.33, y(1.66)]], -1.29, -1.19, { b: .012 })
  // the end of the upper cylinder in its round hole, the lock and the handle of the breech
  k.at(0, y(2.29), -1.281, () => { lz(k, [[.105, -.002], [.082, .05], [.082, .0]].reverse(), { m: 'main', n: 20 }); lz(k, [[0, -.004], [.098, -.004]], { m: 'ink', n: 20 }); lz(k, [[0, -.02], [.05, -.02], [.055, -.012], [.055, 0]], { m: 'main', n: 18, hi: [1] }); for (const x of [-.02, .02]) k.at(x, 0, -.021, () => lz(k, [[0, -.001], [.009, 0]], { m: 'ink', n: 7 })) })
  k.at(.0, y(1.87), -1.292, () => { k.at(.05, .06, -.0, () => lz(k, [[0, -.05], [.014, -.05], [.014, 0]], { m: 'metal', n: 10 })); k.at(.12, .0, -.012, () => { box(k, .15, .035, .03, { b: .004 }); k.at(.12, 0, 0, () => lx(k, [[0, -.07], [.012, -.07], [.012, .1], [0, .1]], { m: 'metal', n: 9 })) }); k.at(-.0, -.13, -.004, () => box(k, .4, .012, .012, { m: 'ink', b: 0 })); for (const x of [-.24, .24]) k.at(x, -.19, -.002, () => lz(k, [[0, -.002], [.016, -.001]], { m: 'ink', n: 10 })) }); k.at(.2, y(2.11), -1.25, () => { pipe(k, [[0, 0, 0], [-.05, 0, -.06], [.2, .01, -.07]], .013, 'metal', 8); k.at(-.04, .05, -.06, () => k.lathe([[.012, -.05], [.017, .02], [.015, .06], [0, .065]], { m: 'panel', n: 10 })) })
  k.at(-.335, y(1.83), -1.24, () => { box(k, .025, .3, .05, { b: .004 }); k.at(-.012, 0, .04, () => k.lathe([[.014, -.14], [.014, .14]], { m: 'main', n: 10 })) }); beam(k, [-.335, y(2.03), -.98], [-.335, y(2.1), -.76], .02, .06); k.at(.33, y(1.78), -1.08, () => lx(k, [[.018, 0], [0, .004]], { m: 'ink', n: 6 })); k.at(-.33, y(1.78), -1.08, () => lx(k, [[0, -.004], [.018, 0]], { m: 'ink', n: 6 }))
  // the upper cylinder: a flange with bolts, a neck, a wide cap over its two chambers
  k.at(0, y(2.345), 0, () => { lz(k, [[.1, -.95], [.105, -.94], [.118, -.93], [.118, -.62], [.112, -.61], [.112, .3]], { m: 'main', n: 22, hi: [2] }); lz(k, [[.112, .3], [.112, .56], [.122, .57], [.122, 1.02], [.13, 1.03], [.13, 1.07], [.105, 1.075], [.1, 1.2]], { m: 'main', n: 22, hi: [3, 5] }); k.one(() => ring(14, a => k.at(Math.sin(a) * .116, Math.cos(a) * .116, 1.075, () => lz(k, [[.011, 0], [.011, .02], [0, .021]], { m: 'main', n: 6 })))); k.at(-.085, .015, 0, () => { const q = r => [...round([.085, 0], r, 0, PI, 9), ...round([-.085, 0], r, PI, PI * 2, 9)]; k.at(0, 0, 1.2, () => k.loft([{ y: 0, p: q(.15).map(([x, y]) => [x, -y]) }, { y: .02, p: q(.165).map(([x, y]) => [x, -y]) }, { y: .2, p: q(.165).map(([x, y]) => [x, -y]) }, { y: .235, p: q(.145).map(([x, y]) => [x, -y]), hi: 1 }, { y: .245, p: q(.11).map(([x, y]) => [x, -y]) }], { m: 'main' }), [PI / 2, 0, 0]) }); pipe(k, [[-.19, -.04, -.1], [-.2, -.04, 1.2]], .02, 'main', 8) })
  return 3.76
}
/** What stays when it fires: the ring of the cradle with its trunnions, the saddle above, two cylinders below with one nose in front and the brake between them, the toothed arc. */
function cradle203(k) {
  lz(k, [[.24, -.92], [.29, -.92], [.29, -.86], [.272, -.84], [.272, -.25], [.29, -.23], [.29, .5], [.272, .52], [.272, 1.1], [.286, 1.12], [.286, 1.16], [.236, 1.165], [.236, 1.1]], { m: 'main', n: 32, hi: [1, 5, 9] }); const y = v => v - 1.92
  lx(k, [[0, -.56], [.075, -.56], [.075, -.5], [.12, -.49], [.13, -.27]].map(([r, x]) => [r, x]), { m: 'main', n: 22 }); lx(k, [[.13, .27], [.12, .49], [.075, .5], [.075, .56], [0, .56]], { m: 'main', n: 22 }); for (const s of [1, -1]) k.at(s * .32, 0, 0, () => box(k, .13, .26, .3, { b: .02 }))
  // the saddle that carries the upper cylinder
  bar(k, [[-.2, .2], [.2, .2], [.15, .315], [.13, .33], [-.13, .33], [-.15, .315]], .58, 1.05, { b: .008 }); for (const s of [1, -1]) k.at(s * .15, .285, .815, () => box(k, .06, .02, .5, { b: .003 })); bar(k, [[-.17, .2], [.17, .2], [.12, .315], [-.12, .315]], -.86, -.66, { b: .008 }); for (const s of [1, -1]) for (const z of [.68, .95]) beam(k, [s * .21, .2, z], [s * .14, .32, z], .02, .05, { b: 0 })
  { const a = [.27, .2, .5], b = [.27, .2, -.82]; for (const z of [.48, -.05, -.8]) k.at(.255, .16, z, () => box(k, .03, .11, .035, { b: .005 }), [0, 0, .3]); pipe(k, [[.285, .205, .55], [.285, .205, -.86]], .013, 'metal', 8) }
  // below: two cylinders whose cone ends run into one nose, the brake in the middle
  for (const s of [1, -1]) k.at(s * .22, y(1.595), 0, () => { lz(k, [[0, -.55], [.1, -.55], [.115, -.53], [.115, .95], [.108, 1.01], [.085, 1.09], [.055, 1.17]], { m: 'main', n: 20, hi: [2] }); for (const z of [-.3, .4]) k.at(-s * .03, .1, z, () => box(k, .14, .12, .12, { b: .01 })) }); k.at(0, y(1.645), 1.02, () => k.loft([{ y: 0, p: rect(.5, .12, .05) }, { y: .12, p: rect(.48, .1, .045) }, { y: .25, p: rect(.38, .065, .03), hi: 1 }, { y: .27, p: rect(.32, .045, .02) }], { m: 'main' }), [PI / 2, 0, 0])
  k.at(0, y(1.5), 0, () => { lz(k, [[0, -.75], [.09, -.75], [.115, -.72], [.115, 1.0], [.1, 1.01], [.098, 1.05], [.05, 1.055], [.05, 1.09], [0, 1.092]], { m: 'main', n: 22, hi: [3] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .073, Math.cos(a) * .073, 1.05, () => lz(k, [[.012, 0], [.012, .016], [0, .017]], { m: 'main', n: 6 })))) })
  // the arc: two rows of teeth round the trunnions
  const R = .66, A0 = 2.7, A1 = 4.25, N = 22; k.at(0, 0, 0, () => { flank(k, 0, [...Array.from({ length: 11 }, (_, i) => { const t = lerp(A0, A1, i / 10); return [Math.sin(t) * -R, Math.cos(t) * R] }), ...Array.from({ length: 11 }, (_, i) => { const t = lerp(A1, A0, i / 10); return [Math.sin(t) * -(R - .1), Math.cos(t) * (R - .1)] })].map(([z, v]) => [-z, v]), .12, { m: 'frame', b: 0 }); k.one(() => { for (let i = 0; i < N; i++) { const t = lerp(A0, A1, (i + .5) / N); k.at(0, Math.cos(t) * (R + .012), Math.sin(t) * (R + .012), () => brick(k, .11, .035, .035, { m: 'metal', low: false }), [t, 0, 0]) } }) }); for (const z of [-.5, .1]) k.at(0, y(1.45), z, () => box(k, .1, .2, .14, { m: 'frame', b: .01 }))
}
// 203 mm howitzer B-4 of 1931-44 on its own two tracks, as made at the Barricades and the Bolshevik works: a huge plain tube with a collar of four lugs, one thick cylinder above it with a wide cap, two below; two riveted cheeks with a winch in front, a curved shield, a seat and a foot box on each side; a wide riveted trail with the crane for the shells on its left. 9.4 m long, 2.5 m wide, line of fire 1.92 m high.
models['su-b-4-m1931'] = {
  family: 'su-b-4', real: true, paint: GREEN,
  build(rig) {
    const up = .16, [ty, tz] = T203, L = f => (k, q) => real(k, () => f(k, q / M)); let end = 0
    gear(rig, { half: X203 * M, w: .46 * M, pitch: .17 * M, in: .03 * M, link: link203, sag: .008, road: [{ at: [-.53, -.145, .23, .62].map(z => z * M), y: .205 * M, r: .135 * M, look: L(wheel203.road) }], sprocket: { at: [-1.066 * M, .445 * M], r: .305 * M, look: L(wheel203.drum) }, idler: { at: [1.087 * M, .54 * M], r: .345 * M, look: L(wheel203.idler) }, rollers: { at: [[-.6 * M, .775 * M], [.6 * M, .8 * M]], r: .08 * M, look: L(wheel203.roller) }, still: k => real(k, () => bogie203(k)) })
    rig.add('body', null, k => real(k, () => carriage203(k))); const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { cheeks203(k); place203(k, 1, .7, 1.26, .05); k.at(0, 0, 0, () => place203(k, 1, .5, 1.12, 0), [0, 0, 0], [-1, 1, 1]); tools203(k); guard203(k) }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, ty, tz, () => k.at(0, 0, -tz, () => { cradle203(k); k.moving('recoil', [0, 0, 0], () => { end = tube203(k) }) }), [-up, 0, 0]))); const z = end - tz; rig.main = { ...g, mouth: [[0, (ty + z * Math.sin(up)) * M, (tz + z * Math.cos(up)) * M]] }; return { tur }
  },
}

// ================================================================ the 76 mm gun F-22
/** The tread of the Soviet gun tyre GK: a row of chevrons round the middle between two grooves, and round-ended notches in both shoulders. n: how many of each. */
export function arrowTread(k, r, h, n = 40) {
  k.one(() => { begin(k, 'ink'); for (const x of [-.34, .34]) lx(k, [[r * 1.002, h * x - .003], [r * 1.002, h * x + .003]], { m: 'ink', n: 36 }) })
  k.one(() => { begin(k, 'ink'); ring(n, a => { const p = (x, d) => [h * x, Math.cos(a + d) * r * 1.004, Math.sin(a + d) * r * 1.004], s = PI / n, w = s * .5, nn = [0, Math.cos(a), Math.sin(a)]; face(k, p(-.28, 0), p(0, s * .8), p(0, s * .8 + w), p(-.28, w), nn); face(k, p(.28, 0), p(0, s * .8), p(0, s * .8 + w), p(.28, w), nn) })
    for (const s of [1, -1]) ring(n, a => { const at = (x, R, d) => [s * x * h, Math.cos(a + d) * R, Math.sin(a + d) * R], L = [[.5, r * 1.003, .35], [.64, r * 1.002, 1], [.9, r * .955, .9], [.985, r * .9, .5]], e = 1 / n; for (let j = 0; j < 3; j++) { const [p, o] = [L[j], L[j + 1]]; face(k, at(p[0], p[1], -e * p[2]), at(p[0], p[1], e * p[2]), at(o[0] + .012, o[1], e * o[2]), at(o[0] + .012, o[1], -e * o[2]), [s * (j ? .6 : 0), Math.cos(a), Math.sin(a)]) } }) })
}
/** The tall steel wheel of the F-22: a smooth disc that swells out to the hub, sixteen bolts held in pairs by straps, two bow-shaped grips opposite each other, a flange with eight bolts, a hub with a notched ring and a pointed cap. */
export function discWheel(k, r, w, { rim = .825, lugs = 40, dish = .062, nose = 1, dome = 6, cap = 'trim' } = {}) {
  const h = w / 2, q = r * rim, X = t => h * .1 + Math.max(0, 1 - Math.max(0, (t - .3)) / .46) ** 1.7 * dish
  tire(k, r, w, { tread: 'none', rim: rim - .01 }); arrowTread(k, r, h, lugs)
  lx(k, [[q, h * .7], [q * 1.03, h * .86], [q * .99, h * .95], [q * .955, h * .88], [q * .94, h * .62], [q * .905, h * .56], [q * .89, h * .3], [q * .85, h * .16], ...[.76, .68, .6, .52, .44, .36, .32].map(t => [q * t, X(t)])], { m: 'main', n: 40, hi: [1], soft: false })
  lx(k, [[q * .32, X(.32)], [q * .318, X(.32) + .012], [q * .3, X(.32) + .016], [q * .2, X(.32) + .018]], { m: 'main', n: 30, hi: [1] }); k.one(() => ring(8, a => nutX(k, X(.32) + .014, a, q * .262, .012, 'main'), PI / 8))
  const H = X(.32) + .016; lx(k, [[q * .2, H], [q * .195, H + .04 * nose], [q * .165, H + .046 * nose], [q * .165, H + .062 * nose], [q * .135, H + .068 * nose], [q * .075, H + .098 * nose], [q * .066, H + .1 * nose]], { m: 'main', n: 22, hi: [1] }); lx(k, [[q * .066, H + .098 * nose], [q * .066, H + .116 * nose], [q * .05, H + .126 * nose], [0, H + .128 * nose]], { m: cap, n: 12 }); k.one(() => ring(dome, a => k.at(H + .054 * nose, Math.cos(a) * q * .182, Math.sin(a) * q * .182, () => lx(k, [[.011, -.008], [.011, .008], [0, .009]], { n: 4, m: 'metal' }))))
  // the bolts in pairs, a strap over each pair, and the two grips
  const on = (a, R, x) => [x, Math.cos(a) * R, Math.sin(a) * R], step = PI / 8, Rb = q * .622, x0 = X(.622); k.one(() => ring(16, a => k.at(x0 + .004, Math.cos(a) * Rb, Math.sin(a) * Rb, () => lx(k, [[.0135, 0], [.012, .011], [0, .013]], { n: 6, m: 'main' })), step / 2))
  k.one(() => ring(8, c => { begin(k, 'main'); const N = 3, A = t => c + t * step * .68, R0 = Rb - .018, R1 = Rb + .018, x = x0 + .005; for (let i = 0; i < N; i++) { const t = -1 + i / N * 2, u = t + 2 / N; face(k, on(A(t), R0, x), on(A(u), R0, x), on(A(u), R1, x), on(A(t), R1, x), [1, 0, 0]); for (const [R, e] of [[R0, -1], [R1, 1]]) face(k, on(A(t), R, x), on(A(u), R, x), on(A(u), R, x - .008), on(A(t), R, x - .008), [0, Math.cos(c) * e, Math.sin(c) * e]) } }))
  for (const c of [PI * .25, PI * 1.25]) pipe(k, [on(c - step * .5, Rb, x0 + .008), on(c - step * .56, Rb + .05, x0 + .03), on(c - step * .3, Rb + .078, x0 + .038), on(c + step * .3, Rb + .078, x0 + .038), on(c + step * .56, Rb + .05, x0 + .03), on(c + step * .5, Rb, x0 + .008)], .0085, 'main', 6)
  lx(k, [[0, -h * .5], [.07, -h * .5], [.08, -h * .2], [q * .5, -h * .1], [q * .88, -h * .3], [q * .92, -h * .7], [q, -h * .72]], { m: 'main', n: 28 })
}
// drawn with the axle .59 m high as first measured, then all set down on its tyres of 1.09 m
const D22 = -.045, B22 = [1.03, -.41], on22 = (x, y) => [x, y, .5625 - y * .5187], N22 = unit([0, .5187, 1])

/** The gun: z = 0 the trunnions, y = 0 the bore. A very long plain tube in a smooth sleeve, a swell at the muzzle, a breech with bevelled shoulders and a deep round tray behind. */
function tube22(k) {
  gunTube(k, [[1.3, .061], [1.36, .0605], [3.46, .0515], [3.475, .058], [3.55, .058], [3.562, .054]], { bore: .038, n: 22 })
  lz(k, [[.099, -.1], [.099, -.02], [.094, .0], [.0935, .5], [.086, .9], [.0705, 1.28], [.0735, 1.285], [.0735, 1.33], [.0605, 1.335]], { m: 'main', n: 26, hi: [5] })
  // the breech: a block with wide bevels, its lower back edge cut off; two bright cheeks and the tray between them
  const y0 = -.125, y1 = .108, w = .121, c = .05, o = [[-w, y0 + .02], [-w + .02, y0], [w - .02, y0], [w, y0 + .02], [w, y1 - c], [w - c, y1], [-w + c, y1], [-w, y1 - c]]
  bar(k, o, -.2, -.055, { b: .008 }); k.at(0, 0, -.056, () => k.loft([{ y: 0, p: o.map(([x, y]) => [x * .97, -y * .97]) }, { y: .06, p: [[-.095, .05], [-.05, .095], [.05, .095], [.095, .05], [.1, -.04], [.045, -.096], [-.045, -.096], [-.1, -.04]] }], { m: 'main', soft: false }), [PI / 2, 0, 0])
  for (const s of [1, -1]) { // each cheek, seen from behind: outside bevelled, inside hollow
    const P = [[s * .05, y1], [s * (w - c), y1], [s * w, y1 - c], [s * w, y0 + .02], [s * (w - .02), y0], [s * .0, y0], [s * .0, -.088], [s * .03, -.08], [s * .049, -.055], [s * .052, .0]]; bar(k, s > 0 ? P : P.reverse(), -.325, -.198, { b: .006 }) }
  panel(k, [[-.117, .05], [-.117, y0 + .025], [.117, y0 + .025], [.117, .05], [.054, .05], [.052, .0], [.047, -.056], [.03, -.081], [0, -.09], [-.03, -.081], [-.047, -.056], [-.052, .0], [-.054, .05]].map(([x, y]) => [x, y, -.328 + Math.max(0, -.03 - y) * .25]), { m: 'metal', out: [0, 0, -1], th: .003 }); for (const s of [1, -1]) k.at(s * .083, .052, -.327, () => lz(k, [[0, -.006], [.02, -.006], [.02, 0]], { m: 'ink', n: 12 }))
  k.at(.088, -.055, -.327, () => lz(k, [[0, -.006], [.017, -.006], [.017, 0]], { m: 'ink', n: 12 }))
  // the wedge with its big screw, closed behind the bore
  k.at(0, .01, -.215, () => box(k, .1, .18, .02, { m: 'metal', b: 0 })); k.at(0, .0, -.226, () => { lz(k, [[0, -.014], [.02, -.014], [.022, -.006], [.038, -.006], [.038, 0]], { m: 'metal', n: 18 }); k.at(0, 0, -.015, () => box(k, .007, .036, .003, { m: 'ink', b: 0 })) })
  // on top the flat with its rib, the long arm at the right that closes the wedge; the opening lever on its round axle
  k.at(0, y1 + .003, -.14, () => box(k, .1, .008, .11, { b: 0 })); beam(k, [-.07, y1 + .012, -.1], [-.1, y1 + .01, -.24], .024, .018, { m: 'frame' }); beam(k, [-.1, y1 + .01, -.24], [-.112, y1 - .03, -.36], .024, .018, { m: 'frame' }); k.at(.085, y1 + .004, -.25, () => k.lathe([[.017, 0], [.017, .014], [0, .016]], { m: 'metal', n: 12 }))
  k.at(-.121, -.075, -.15, () => { lx(k, [[0, -.05], [.03, -.05], [.034, -.045], [.034, .0], [0, .0]], { m: 'metal', n: 16 }); beam(k, [-.03, .02, .0], [-.04, .1, .012], .03, .04, { m: 'metal' }); k.at(-.042, .09, .012, () => k.lathe([[0, 0], [.016, 0], [.019, .01], [.018, .13], [.009, .134], [.009, .155], [0, .157]], { m: 'trim', n: 10 }), [0, 0, 0]) }); k.at(-.122, -.1, -.24, () => box(k, .01, .06, .05, { m: 'metal', b: 0 }))
  return 3.562
}
/** The cradle below it, y = 0 the bore: a riveted trough with two bright rails, open behind the breech, its two locking hooks at the end; in front the caps of the brake (right) and of the recuperator with its flange (left); below it the toothed arc. */
function cradle22(k) {
  const t = -.118, U = (w, d) => [[w, t], [w, t - .065], ...round([0, t - .065], w, PI / 2, PI * 1.5, 12).map(([x, y]) => [x, t - .065 + (y - t + .065) * d / w]), [-w, t - .065], [-w, t]]
  gutter(k, U(.126, .09), -.72, 1.36, .012); k.at(0, t - .008, .7, () => box(k, .22, .012, 1.3, { m: 'frame', b: 0 })); k.at(0, -.19, 1.352, () => box(k, .2, .12, .012, { m: 'main', b: 0 }))
  for (const s of [1, -1]) { k.at(s * .113, t + .006, -.36, () => box(k, .034, .014, .72, { m: 'metal', b: .003 })); k.at(s * .131, t - .03, .68, () => box(k, .012, .07, 1.36, { b: .004 })); k.at(s * .134, t + .004, .68, () => box(k, .02, .01, 1.36, { b: 0 }))
    const X = s * .138; rivets(k, [X, t - .024, .1], [X, t - .024, 1.24], 18, [s, 0, 0], .009); for (const z of [.16, .86, 1.3]) for (const [a, b] of [[-.018, -.014], [.018, -.014], [-.018, -.046], [.018, -.046]]) rivets(k, [X, t + b, z + a], [X, t + b, z + a], 1, [s, 0, 0], .0115)
    for (const [z, n] of [[.2, 3], [.85, 4]]) for (const a of [2.05, 2.35]) rivets(k, [s * Math.sin(a) * .128, t - .065 + Math.cos(a) * .093, z], [s * Math.sin(a) * .128, t - .065 + Math.cos(a) * .093, z + .035 * (n - 1)], n, [s * Math.sin(a), Math.cos(a), 0], .0095); rivets(k, [s * .128, t - .05, -.66], [s * .128, t - .05, -.1], 9, [s, 0, 0], .0095)
    // the hook that locks the cradle on the road
    k.at(s * .118, 0, -.745, () => { flank(k, 0, [[.1, t - .08], [-.02, t - .05], [-.05, t - .1], [-.045, t - .17], [-.07, t - .2], [-.06, t - .225], [.0, t - .225], [.015, t - .19], [.01, t - .13], [.1, t - .14]], .035, { b: .006 }) }) }
  // the front: at the left a cylinder with a flange of eight holes and a square plug, at the right a cast cap on a hinge
  k.at(.064, -.19, 0, () => { lz(k, [[.055, 1.35], [.055, 1.44], [.06, 1.445], [.06, 1.5], [.055, 1.506], [0, 1.506]], { m: 'main', n: 22, hi: [3] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .04, Math.cos(a) * .04, 1.5065, () => lz(k, [[.007, 0], [0, .001]], { m: 'ink', n: 7 })))); k.at(0, 0, 1.52, () => { lz(k, [[.02, -.02], [.02, 0], [0, 0]], { m: 'metal', n: 12 }); k.at(0, 0, .012, () => box(k, .024, .024, .03, { m: 'metal', b: .003 })) }) })
  k.at(-.064, 0, 1.36, () => k.loft([{ y: 0, p: [...round([.03, .165], .03, 0, PI / 2, 3), ...round([.03, .225], .03, PI / 2, PI, 3), ...round([-.03, .22], .034, PI, PI * 1.5, 3), ...round([-.03, .16], .034, PI * 1.5, PI * 2, 3)] }, { y: .05, p: [...round([.03, .165], .03, 0, PI / 2, 3), ...round([.03, .225], .03, PI / 2, PI, 3), ...round([-.03, .22], .034, PI, PI * 1.5, 3), ...round([-.03, .16], .034, PI * 1.5, PI * 2, 3)] }, { y: .085, p: [...round([.022, .17], .022, 0, PI / 2, 3), ...round([.022, .22], .022, PI / 2, PI, 3), ...round([-.024, .215], .024, PI, PI * 1.5, 3), ...round([-.024, .165], .024, PI * 1.5, PI * 2, 3)], hi: 1 }], { m: 'main', soft: true }), [PI / 2, 0, 0]); for (const y of [-.145, -.24]) k.at(-.128, y, 1.37, () => { box(k, .016, .03, .05, { b: .003 }); k.at(-.006, 0, .02, () => k.lathe([[.009, -.02], [.009, .02], [0, .022]], { m: 'metal', n: 7 })) })
  // the foot of the sleeve rides on the trough; a short pin on each side stops the visor
  bar(k, [[-.07, -.11], [.07, -.11], [.045, -.05], [-.045, -.05]], 1.27, 1.33, { b: .005 }); for (const s of [1, -1]) k.at(s * .14, t + .0, .07, () => lz(k, [[0, -.05], [.014, -.05], [.014, .03], [.02, .032], [.02, .05], [0, .052]], { m: 'metal', n: 10 }))
  // the spring buffer and the clip on the right rim of the trough
  k.at(-.145, t - .05, -.3, () => { lz(k, [[0, -.09], [.03, -.09], [.03, .09], [0, .09]], { m: 'main', n: 14 }); k.at(-.012, -.04, 0, () => lz(k, [[0, -.12], [.008, -.12], [.008, .1], [0, .1]], { m: 'metal', n: 7 })) }); k.at(-.136, t - .06, -.5, () => { box(k, .014, .08, .12, { b: .004 }); k.at(-.009, 0, 0, () => lx(k, [[.024, 0], [0, -.001]].reverse(), { m: 'ink', n: 12 })) })
  // the arc with its teeth
  const arc = (r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const q = lerp(a, b, i / n); return [Math.sin(q) * r, -.02 - Math.cos(q) * r] }); flank(k, -.01, [...arc(.47, -.75, .62), ...arc(.4, .62, -.75)], .05, { m: 'frame', b: 0 }); k.one(() => { for (let i = 0; i < 34; i++) { const q = lerp(-.74, .61, i / 33); k.at(-.01, -.02 - Math.cos(q) * .474, Math.sin(q) * .474, () => brick(k, .05, .018, .009, { m: 'metal' }), [-q, 0, 0]) } })
}
/** The shield: tall, leaning back, its wide shoulders over the wheels, its foot bent and cut narrow; an arch for the tube with a riveted rim, behind it the visor that goes up and down with the gun; a flap over the sight at the left, here closed. */
function shield22(k) {
  const o = on22, T = 1.765, arch = round([0, 1.54], .158, PI / 2, 0, 8), side = [[0, T], ...round([.855 - .07, T - .07], .07, 0, PI * .42, 4), ...round([.836 - .05, 1.272 + .05], .05, PI * .55, PI, 4), ...round([.66, 1.222], .05, 0, -PI * .42, 3), [.56, .8], [.17, .8], [.157, 1.0], ...arch]
  for (const s of [1, -1]) {
    cut(k, side.map(([x, y]) => o(s * x, y)), [], { out: N22, hi: [0, 1, 2, 3, 4], th: .012 }); const low = ([x, y]) => [s * x, y, o(0, .8)[2] + (.8 - y) * .34], f = panel(k, [[.56, .795], [.445, .645], [.235, .645], [.18, .7], [.17, .795]].map(low), { out: [0, .34, 1], th: .012, hi: [1] }); for (const [x, y] of [[.33, .73], [.36, .73], [.33, .7], [.36, .7]]) rivets(k, low([x, y]), low([x, y]), 1, f.n, .009)
    // the rim round the arch, a strip with a row of rivets on each side of the seam
    const rim = (r, y) => [...round([0, 1.54], r, PI / 2, 0, 8).map(([x, q]) => [x, q]), ...(y ? [] : [])], A = rim(.16), B = rim(.208); k.one(() => { begin(k, 'main'); const q = (p, d = .006) => add(o(s * p[0], Math.min(p[1], T - .006)), N22, d); for (let i = 0; i < 8; i++) { face(k, q(A[i]), q(A[i + 1]), q(B[i + 1]), q(B[i]), N22); face(k, q(B[i]), q(B[i + 1]), q(B[i + 1], 0), q(B[i], 0), [s, 0, 0]) } face(k, q([.16, 1.54]), q([.208, 1.54]), q([.208, .84]), q([.164, .84]), N22); face(k, q([.208, 1.54]), q([.208, .84]), q([.208, .84], 0), q([.208, 1.54], 0), [s, 0, 0]) })
    rivets(k, o(s * .185, 1.5), o(s * .182, .88), 11, N22, .0085); for (let i = 0; i < 6; i++) { const a = lerp(PI * .42, .12, i / 5); rivets(k, o(s * Math.sin(a) * .186, Math.min(T - .02, 1.54 + Math.cos(a) * .186)), o(0, 1), 1, N22, .0085) }
    for (const [x, y] of [[.48, 1.47], [.455, 1.415], [.505, 1.415], [.43, 1.36], [.34, 1.25], [.3, 1.02], [.42, .98], [.33, 1.4]]) rivets(k, o(s * x, y), o(s * x, y), 1, N22, .0095)
  }
  // the flap over the sight: its seam, two latches with their slots, two knobs
  const sm = [[.24, T - .004], [.236, 1.62], ...round([.276, 1.55], .04, -PI / 2, -PI, 3), [.826, 1.51]], q = (x, y, d = .004) => add(o(x, y), N22, d); k.one(() => { for (let i = 0; i + 1 < sm.length; i++) { const [a, b] = [sm[i], sm[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * .0035, (b[0] - a[0]) / l * .0035]; begin(k, 'ink'); face(k, q(a[0] - n[0], a[1] - n[1]), q(b[0] - n[0], b[1] - n[1]), q(b[0] + n[0], b[1] + n[1]), q(a[0] + n[0], a[1] + n[1]), N22) } })
  for (const x of [.4, .76]) { put(k, o(x, 1.6), N22, () => { k.at(0, .006, 0, () => box(k, .062, .012, .03, { b: .003 })); k.at(0, .013, 0, () => box(k, .05, .004, .012, { m: 'ink', b: 0 })) }); put(k, o(x + .02, 1.53), N22, () => k.lathe([[.013, 0], [.013, .014], [.018, .016], [.018, .024], [0, .026]], { m: 'metal', n: 9 })) }
  const back = N22.map(x => -x), b = (x, y, d = .013) => add(o(x, y), N22, -d); panel(k, [[.25, T - .01], [.8, T - .01], [.81, 1.48], [.27, 1.48]].map(([x, y]) => b(x, y)), { out: back, th: .006 }); for (const [x, y] of [[.3, 1.49], [.33, 1.49], [.3, 1.52], [.33, 1.52], [.7, 1.49], [.73, 1.49]]) rivets(k, b(x, y, .02), b(x, y, .02), 1, back, .009)
  // what hangs behind: two strips beside the seam, the round-bottomed can at the right, two tool boxes at the left
  for (const s of [1, -1]) { beam(k, b(s * .2, T - .02, .02), b(s * .2, 1.08, .02), .026, .012, { up: N22, b: 0 }); rivets(k, b(s * .2, T - .05, .028), b(s * .2, 1.12, .028), 9, back, .008) }
  put(k, b(-.352, 1.315), back, () => { const p = e => [[-.087 * e, 0], [.087 * e, 0], [.087 * e, .05 * e], [.055 * e, .1 * e], [-.055 * e, .1 * e], [-.087 * e, .05 * e]].map(([x, y]) => [x, -y]); k.at(0, 0, -.13, () => k.loft([{ y: 0, p: p(.86) }, { y: .02, p: p(.94) }, { y: .24, p: p(1) }], { m: 'main' }), [PI / 2, 0, 0]); k.at(0, 0, .11, () => k.loft([{ y: 0, p: p(1.07) }, { y: .03, p: p(1.07) }, { y: .036, p: p(.98), hi: 1 }], { m: 'main' }), [PI / 2, 0, 0]); k.at(0, .108, .07, () => { box(k, .024, .012, .05, { m: 'metal', b: 0 }); k.at(0, 0, -.045, () => box(k, .012, .01, .05, { m: 'metal', b: 0 })) }) })
  for (const [x, y, w, h] of [[.49, 1.06, .11, .24], [.315, 1.04, .12, .19]]) put(k, b(x, y), back, () => { k.at(0, .055, 0, () => box(k, w, .1, h, { b: .008 })); k.at(0, .06, h / 2 - .015, () => box(k, w + .012, .112, .035, { b: .004 })); k.at(0, .112, h / 2 - .05, () => { box(k, .022, .01, .05, { m: 'metal', b: 0 }) }) })
  // the stays: bent tubes from a three-cornered foot on the shield down to the trunnions
  k.mirror(s => { const e = [s > 0 ? .49 : .475, 1.435]; put(k, b(s * e[0] * s, e[1]), back, () => k.at(0, 0, 0, () => k.plate([[-.045, -.045], [.045, -.045], [.03, .05], [-.03, .05]], .01, { b: 0 }))); pipe(k, [b(e[0], e[1], .01), b(e[0] - .006, e[1] - .008, .06), [.42, 1.33, -.33], [.3, 1.17, -.4], [.262, 1.1, -.4], [.255, 1.04, -.395]], .019, 'main', 8) })
  // the small bracket with a clamp low on the front, right
  put(k, o(-.5, .9), N22, () => { k.at(0, .006, 0, () => box(k, .05, .012, .05, { b: 0 })); k.at(0, .03, -.02, () => lz(k, [[.018, -.07], [.022, -.07], [.022, .05], [.018, .05]], { m: 'main', n: 12 })) })
}
/** The visor: a plate with a round head that lies behind the arch and is moved by the cradle. */
function visor22(k, drop = 0) { const o = (x, y) => add(on22(x, y - drop), N22, -.016), y1 = 1.752; panel(k, [[-.19, 1.14], [-.19, y1 - .12], ...round([-.09, y1 - .1], .1, -PI / 2, 0, 4), ...round([.09, y1 - .1], .1, 0, PI / 2, 4), [.19, y1 - .12], [.19, 1.14], ...round([0, 1.14], .1, PI / 2, -PI / 2, 8)].map(([x, y]) => o(x, y)), { out: N22, th: .008 }); for (const s of [1, -1]) { put(k, add(o(s * .11, 1.495), N22, -.01), N22.map(x => -x), () => { k.at(0, .012, 0, () => box(k, .04, .024, .04, { b: .004 })); k.at(-.026, .024, 0, () => k.rod(.011, .052, { axis: 'x', m: 'main', n: 8 })) }); pipe(k, [add(o(s * .11, 1.48), N22, -.034), add(o(s * .107, 1.38), N22, -.03), add(o(s * .09, 1.31), N22, -.05), add(o(s * .09, 1.14), N22, -.05)], .009, 'main', 6) } }
/** What turns below the shield: the two cheeks with the trunnions, at the right the casting with the elevating wheel, at the left the traversing wheel on its long shaft and the sight; in front the two cylinders that carry the weight of the tube. */
function saddle22(k) {
  const [Y, Z] = B22
  k.at(0, .66, -.02, () => { k.lathe([[.24, -.04], [.24, .0], [.21, .02], [0, .02]], { m: 'main', n: 26 }) }); k.at(0, .7, -.08, () => box(k, .42, .07, .5, { b: .012 }))
  k.mirror(s => {
    flank(k, .175, [[Z - .1, Y - .02], [Z - .06, Y + .06], [Z + .02, Y + .075], [Z + .09, Y + .03], [-.12, .93], [.2, .775], [.22, .7], [.2, .66], [-.3, .66], [Z - .07, .8]], .03, { b: .007 }); beam(k, [.18, 1.06, Z + .06], [.18, .79, .2], .055, .014, { b: 0 })
    flank(k, .243, [[Z - .065, Y + .02], [Z - .045, Y + .05], [Z + .03, Y + .06], [Z + .055, Y + .01], [Z + .05, Y - .06], [-.2, .82], [-.16, .7], [Z + .02, .7], [Z - .05, .8], [Z - .075, .93]], .03, { b: .008 }); k.at(.25, Y, Z, () => lx(k, [[.07, -.01], [.07, .02], [.052, .026], [.052, .046], [.03, .05], [.024, .03], [0, .03]], { m: 'main', n: 22, hi: [1, 3] })); k.at(.258, Y + .03, Z - .06, () => lx(k, [[.014, 0], [.014, .012], [0, .014]], { m: 'metal', n: 6 }))
    // a cylinder with its collar and its dark end, tipping forward
    k.at(.151, .698, .526, () => { lz(k, [[.046, -.6], [.053, -.59], [.053, -.38], [.06, -.375], [.06, -.3], [.052, -.295], [.049, -.07], [.049, -.065], [.046, -.06]], { m: 'main', n: 20, hi: [3] }); lz(k, [[.046, -.06], [.046, -.012], [.04, -.006], [.024, -.005], [.022, .014], [0, .016]], { m: 'frame', n: 18, hi: [1] }); k.at(0, 0, .016, () => box(k, .022, .022, .012, { m: 'metal', b: 0 })); lz(k, [[0, -.6], [.046, -.6]], { m: 'frame', n: 18 }) }, [.17, 0, 0])
  })
  // the yoke between both, and the axle of the gear behind it
  bar(k, [[-.11, .735], [-.06, .72], [.06, .72], [.11, .735], [.11, .78], [.06, .75], [-.06, .75], [-.11, .78]], .17, .215, { b: .006 }); k.at(0, .8, -.02, () => lx(k, [[0, -.17], [.032, -.17], [.032, .17], [0, .17]], { m: 'main', n: 14 })); k.at(0, .7, .1, () => k.lathe([[.085, 0], [.085, .03], [.05, .036], [.05, .05], [0, .052]], { m: 'main', n: 20, hi: [1] }))
  // right: the gear in its round case, the wheel with four spokes, one of them broad
  const wheel = (r = .128) => { k.lathe([[r - .016, 0], [r - .004, -.01], [r + .012, -.006], [r + .014, .006], [r - .002, .013], [r - .016, 0]], { m: 'panel', n: 32, hi: [3] }); k.one(() => { for (const [a, w] of [[.5, .02], [PI * .5 + .5, .02], [PI * 1.5 + .5, .02]]) k.at(0, .0, 0, () => k.at(0, 0, r / 2, () => box(k, w, .012, r - .02, { m: 'panel', b: 0 })), [0, a, 0]) }); k.at(0, -.005, 0, () => k.plate([[-.014, .01], [.014, .01], [.055, r - .015], [-.055, r - .015]], .011, { m: 'panel', b: 0 }), [0, PI + .5, 0]); k.lathe([[0, -.014], [.026, -.014], [.026, .01], [.014, .012], [.014, .024], [0, .025]], { m: 'panel', n: 14 }); k.at(Math.sin(.5) * (r - .004), .008, Math.cos(.5) * (r - .004), () => k.lathe([[.009, 0], [.013, .01], [.0165, .04], [.012, .082], [0, .086]], { m: 'trim', n: 9 })) }
  k.at(-.31, .9, -.35, () => { lx(k, [[0, -.02], [.05, -.02], [.055, -.01], [.055, .05], [0, .06]], { m: 'main', n: 18 }) }); put(k, [-.372, .925, -.37], [-1, 0, -.1], () => wheel()); k.at(-.29, .76, -.24, () => lz(k, [[0, -.1], [.07, -.1], [.076, -.09], [.076, .07], [.05, .09], [0, .09]], { m: 'main', n: 20, hi: [1] })); beam(k, [-.2, .74, -.42], [-.36, .74, -.3], .1, .05)
  // left: the long shaft to the gear of the traverse, the wheel looks back
  k.at(.3, .81, -.56, () => box(k, .07, .07, .1, { b: .012 })); beam(k, [.22, .79, -.44], [.3, .81, -.56], .06, .06); pipe(k, [[.3, .815, -.6], [.364, .92, -.965]], .017, 'main', 9); put(k, [.366, .925, -.985], unit([.16, .2, -.95]), () => wheel()); k.at(.3, .72, -.35, () => box(k, .12, .1, .22, { b: .014 }))
  // the sight: an arm up from the trunnion, the round cover of its joint, a second arm down to the spring; the drum of the range at the far left, a dark dial that looks back, the panorama with its funnel
  panel(k, [[Y + .05, Z - .03], [Y + .03, Z + .03], [1.2, -.58], [1.285, -.62], [1.295, -.7], [1.21, -.715]].map(([y, z]) => [.235, y, z]), { out: [1, 0, 0], th: .03 }); k.at(.25, 1.255, -.672, () => lx(k, [[0, -.05], [.05, -.05], [.055, -.045], [.055, .05], [0, .055]], { m: 'main', n: 22, hi: [1] })); beam(k, [.318, 1.25, -.675], [.325, 1.11, -.77], .03, .05); beam(k, [.19, 1.25, -.68], [.19, 1.1, -.74], .02, .035); k.at(.335, 1.11, -.785, () => lx(k, [[0, -.04], [.02, -.04], [.02, .05], [0, .05]], { m: 'metal', n: 12 }))
  panel(k, [[.3, 1.31, -.68], [.37, 1.31, -.68], [.37, 1.55, -.66], [.3, 1.55, -.66]], { out: [0, 0, -1], th: .016 })
  k.at(.338, 1.275, -.74, () => { box(k, .09, .09, .12, { m: 'main', b: .016 }); k.at(.06, .01, .03, () => lx(k, [[0, -.05], [.06, -.05], [.062, .03], [.074, .034], [.074, .09], [.06, .092], [.055, .06], [0, .058]], { m: 'panel', n: 26, hi: [3] })); lz(k, [[0, -.165], [.05, -.165], [.054, -.155], [.054, -.13], [.03, -.125], [.03, -.05], [0, -.05]], { m: 'frame', n: 20, hi: [1] }); k.at(-.025, .03, -.165, () => lz(k, [[0, -.05], [.011, -.05], [.011, 0], [0, 0]], { m: 'metal', n: 8 }))
    k.lathe([[0, -.16], [.02, -.16], [.03, -.145], [.03, -.075], [.022, -.07], [.022, .05], [.045, .055], [.045, .065], [.026, .07], [.024, .12], [.03, .125], [.03, .16], [0, .162]], { m: 'frame', n: 14, hi: [7] }); k.at(0, .1, 0, () => box(k, .075, .024, .024, { m: 'metal', b: 0 })); k.at(0, .16, .005, () => k.lathe([[0, 0], [.02, 0], [.024, .02], [.036, .115], [.031, .115], [.02, .03]], { m: 'metal', n: 14, hi: [3] })) })
}
/** One leg of the trail, for the left side: a riveted box that gets lower to its end, a flap for tools and straps outside, a bow to hold, a bent lever with a dark grip, a spade in a block below. The right one carries the long casting that locks the gun on the road. */
function leg22(k, s, open) {
  const w = .118, top = z => .612 + z * .0665, low = z => .415 + z * .0498, E = -3.62
  k.at(.35, 0, -.21, () => {
    k.at(0, .55, 0, () => { k.lathe([[0, -.17], [.032, -.17], [.032, .115], [.02, .12], [0, .12]], { m: 'main', n: 16, hi: [2] }); for (const y of [-.14, .085]) { k.at(0, y, .01, () => k.plate(round([0, 0], .075, -PI / 2, PI / 2, 8).concat([[.085, -.09], [-.085, -.09]]), .03, { b: .006 })) } })
    k.at(0, 0, 0, () => {
      flank(k, 0, [[-.06, low(-.06)], [-.06, top(-.06)], [E, top(E)], [E, low(E)]], w, { b: .006 })
      for (const e of [1, -1]) { const X = e * (w / 2 + .001); rivets(k, [X, low(-.12) + .022, -.12], [X, low(E + .5) + .022, E + .5], 42, [e, 0, 0], .0085); rivets(k, [X, top(-.12) - .024, -.12], [X, top(-2.3) - .024, -2.3], 22, [e, 0, 0], .0095); rivets(k, [e * (w / 2 - .022), top(-.1) + .001, -.1], [e * (w / 2 - .022), top(-2.6) + .001, -2.6], 18, [0, 1, 0], .008) }
      for (const z of [-.13, -.2]) rivets(k, [w / 2, low(z) + .05, z], [w / 2, top(z) - .05, z], 3, [1, 0, 0], .0095)
      // outside: two straps with their buckles, a hook and an angle that hold the cleaning rods
      for (const z of [-.95, -2.0]) k.at(w / 2 + .006, (top(z) + low(z)) / 2 + .02, z, () => { box(k, .012, .09, .03, { m: 'metal', b: 0 }); k.at(.006, -.06, 0, () => box(k, .006, .07, .026, { m: 'trim', b: 0 })) }); k.at(w / 2 + .02, low(-1.35) + .1, -1.35, () => { box(k, .04, .05, .012, { b: 0 }); k.at(0, -.03, -.06, () => box(k, .05, .012, .09, { b: 0 })) }); k.at(w / 2 + .015, low(-2.55) + .09, -2.55, () => box(k, .03, .04, .06, { b: .004 }))
      // the bow, the lever with its clip
      const T = top(-3.0); pipe(k, [[0, top(-2.86), -2.86], [0, T + .075, -2.88], [0, T + .085, -2.92], [0, T + .08, -3.06], [0, T + .066, -3.09], [0, top(-3.1), -3.11]], .0135, 'frame', 7); pipe(k, [[0, top(-3.6) + .055, -3.68], [0, top(-3.4) + .05, -3.38], [0, top(-3.3) + .055, -3.26], [0, top(-3.2) + .09, -3.19], [0, top(-3.2) + .16, -3.17]], .02, 'frame', 9); k.at(0, top(-3.2) + .15, -3.172, () => k.lathe([[0, 0], [.024, 0], [.028, .01], [.028, .17], [.02, .19], [0, .193]], { m: 'trim', n: 12 }), [.1, 0, 0]); for (const z of [-3.33, -3.55]) k.at(0, top(z) + .03, z, () => { box(k, .05, .06, .035, { b: .006 }); k.at(0, .022, 0, () => lz(k, [[.022, -.014], [.032, -.014], [.032, .014], [.022, .014]], { m: 'metal', n: 12 })) })
      // the end: a wedge with the spade folded below and a slanting lip behind
      flank(k, 0, [[E + .02, top(E)], [E - .1, top(E) - .02], [E - .1, top(E) - .05], [E + .02, low(E)]], w + .05, { b: .006 }); flank(k, 0, [[-3.22, low(-3.2) + .03], [-3.66, low(-3.6) + .03], [-3.66, .14], [-3.6, .049], [-3.36, .049], [-3.25, .11]], .2, { b: .01 }); panel(k, [[-.17, .2, -3.62], [.17, .2, -3.62], [.17, .125, -3.67], [.12, .047, -3.69], [-.12, .047, -3.69], [-.17, .125, -3.67]], { out: [0, 0, -1], th: .014, hi: [0] }); for (const e of [1, -1]) { for (const z of [-3.32, -3.54]) k.at(e * .104, .135, z, () => box(k, .014, .14, .04, { b: .003 })); k.at(e * .108, .19, -3.43, () => lz(k, [[0, -.13], [.012, -.13], [.012, .13], [0, .13]], { m: 'metal', n: 8 })); k.at(e * .07, .225, -3.45, () => box(k, .06, .016, .3, { b: .003 })) }
      if (s < 0) { // the lock: a stand with a pin, a casting with windows, its bolt
        const a = -.86, b = -1.6, y = top(a); k.at(0, top(-.8), -.8, () => { box(k, .1, .012, .12, { b: 0 }); k.lathe([[.03, 0], [.03, .1], [.024, .105], [0, .106]], { m: 'metal', n: 14, hi: [1] }) }, [.066, 0, 0]); k.at(0, 0, 0, () => { flank(k, 0, [[a, y + .05], [a - .09, y + .075], [b + .14, top(b) + .085], [b + .02, top(b) + .05], [b, top(b) + .01], [b + .1, top(b) + .004], [a - .08, y + .012], [a, y + .015]], .05, { b: .006 }); for (const z of [-1.0, -1.38]) for (const e of [1, -1]) k.at(e * .026, top(z) + .046, z, () => box(k, .003, .042, .04, { m: 'ink', b: 0 })); k.at(0, top(b) + .045, b, () => { box(k, .05, .06, .03, { b: .005 }); k.at(0, .0, -.01, () => lz(k, [[0, -.13], [.012, -.13], [.016, -.12], [.014, -.05], [.009, -.04], [.009, 0]], { m: 'trim', n: 9 })) }) })
        // the eye of the coupling at the end
        for (const e of [1, -1]) beam(k, [e * .045, top(E) - .04, E], [e * .018, top(E) - .05, E - .2], .03, .045, { b: .006 }); k.at(0, top(E) - .05, E - .27, () => k.lathe([[.045, -.022], [.075, -.022], [.082, -.01], [.082, .01], [.075, .022], [.045, .022], [.045, -.022]], { m: 'metal', n: 20 }))
      } else { k.at(0, top(-.62), -.62, () => { k.lathe([[.034, 0], [.034, .03], [.024, .035], [.024, .09], [.03, .092], [.03, .11], [0, .112]], { m: 'metal', n: 14, hi: [1] }); beam(k, [0, .04, -.05], [.06, .03, -.16], .02, .02, { m: 'metal' }) }); k.at(0, top(E) + .0, E - .05, () => { box(k, .06, .05, .12, { b: .01 }); k.at(0, .03, -.03, () => k.lathe([[.014, 0], [.014, .05], [0, .052]], { m: 'metal', n: 8 })) }) }
    }, [0, -open, 0])
  })
}
/** The carriage below: the box of the axle with a ribbed casting over its spring in front, low plates on both sides that go on below the shield, and the cranked axle ends. */
function carriage22(k) {
  k.at(0, .53, -.08, () => box(k, .72, .2, .34, { b: .02 })); bar(k, [[-.34, .42], [.34, .42], [.34, .58], [-.34, .58]], .06, .17, { b: .01 }); k.at(0, .615, .13, () => box(k, .5, .07, .1, { b: .012 })); for (const x of [-.16, -.1, .1, .16]) rivets(k, [x, .6, .181], [x, .63, .181], 2, [0, 0, 1], .009)
  k.at(0, 0, .168, () => { for (let i = 0; i < 9; i++) k.at((i - 4) * .078, 0, 0, () => flank(k, 0, [[0, .425], [.012, .42], [.075, .58], [.0, .6]], .014, { b: 0 })); k.at(0, .586, .035, () => box(k, .68, .016, .09, { b: .003 })); k.at(0, .5, .03, () => lz(k, [[0, -.02], [.032, -.02], [.032, .03], [.02, .036], [.02, .05], [0, .052]], { m: 'main', n: 14 })) })
  k.at(0, .655, .2, () => { box(k, .07, .06, .05, { b: .008 }); pipe(k, [[-.018, -.02, .02], [-.018, -.07, .035], [0, -.085, .038], [.018, -.07, .035], [.018, -.02, .02]], .007, 'metal', 6) })
  k.mirror(s => {
    const f = panel(k, [[.34, .66], [.53, .66], [.56, .62], [.56, .34], [.34, .385]].map(([x, y]) => [x, y, .18]), { out: [0, 0, 1], th: .01, hi: [3] }); rivets(k, [.37, .62, .18], [.37, .44, .18], 4, f.n, .0095); rivets(k, [.45, .58, .18], [.49, .58, .18], 2, f.n, .0095)
    // the axle end: a crank, the tube, its collar at the brakeless hub
    flank(k, .43, [[-.12, .44], [-.12, .6], [0, .66], [.07, .62], [.07, .5], [0, .44]], .1, { b: .014 }); k.at(0, .59, 0, () => lx(k, [[0, .36], [.052, .36], [.052, .54], [.075, .56], [.078, .6], [.07, .69], [0, .69]], { m: 'main', n: 18, hi: [3] })); k.at(.4, .655, -.17, () => box(k, .16, .03, .14, { b: .006 }))
    leg22(k, s, .5)
  })
}
// 76 mm F-22 of 1936, with the steel wheels of the series of 1937-39, as the Red Army still had it in 1941: no brake at the muzzle, a very long tube in a smooth sleeve, both recoil cylinders in a riveted trough below it, tall disc wheels, a high shield with wide shoulders and an arch in which a visor moves, two short cylinders that point forward between the wheels, riveted box trails. 7.12 m on the road, 1.93 m wide, bore about 1.03 m high.
models['su-f-22'] = {
  family: 'su-zis-3', real: true, paint: GREEN,
  build(rig) {
    const [Y, Z] = B22, up = .06; let end = 0
    roll(rig, [[.76, 0, .545, .17]], (k, r, w) => discWheel(k, r, w), { steer: 99 }); rig.add('body', null, k => real(k, () => k.at(0, D22, 0, () => carriage22(k))))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => k.at(0, D22, 0, () => { shield22(k); visor22(k); saddle22(k) })))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y + D22, Z, () => k.at(0, .03, 0, () => { cradle22(k); k.moving('recoil', [0, 0, 0], () => { end = tube22(k) }) }), [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + D22 + Math.cos(up) * .03 + Math.sin(up) * end) * M, (Z + Math.cos(up) * end) * M]] }; return { tur }
  },
}

// 57 mm ZiS-2 of 1943-45, such as the gun built in 1943 that stands on Sapun Mountain in Sevastopol: carriage, shield and cylinders of the ZiS-3, but a smooth thin tube of 4.16 m with no brake at all and a lower window in the shield. 7.03 m on the road, 1.66 m wide, bore .875 m high.
models['su-zis-2'] = {
  family: 'su-zis-3', real: true, paint: GREEN,
  build(rig) {
    const Y = .88, up = .03; let end = 0
    roll(rig, [[.695, 0, .407, .163]], (k, r, w) => lorryWheel(k, r, w), { steer: 99 }); rig.add('body', null, k => real(k, () => carriage76(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => { shield76(k, .18); saddle76(k) }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, 0, () => { cradle76(k); k.moving('recoil', [0, 0, 0], () => { end = tube76(k, true) }) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end) * M, Math.cos(up) * end * M]] }; return { tur }
  },
}
