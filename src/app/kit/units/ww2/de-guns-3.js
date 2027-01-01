// German guns of the third set: the recoilless gun of the paratroopers and the giant railway gun. All in metres inside real(): +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { ShapeUtils, Vector2 } from 'three'
import { arc, begin, coat, patches } from './armour.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { M, beam, bent, box, brick, gunTube, handWheel, painted, panel, pipe, plain, put, real, rivets, roll } from './rolling.js'
import { bar, flank } from './uk-gun-17pdr.js'

export const models = {}
const PI = Math.PI
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const SAND = { main: '#c9ae7c' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', m: 'main', n: 20, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', m: 'main', n: 18, ...o })
/** A turned part along X that starts at the side s (1 = left) of x = 0 and grows outwards. */
const out = (k, s, prof, o) => k.at(0, 0, 0, () => lx(k, prof, o), [0, 0, 0], [s, 1, 1])
/** A face that looks along n, whatever way its corners run; N: a normal for each corner. */
const face = (k, a, b, c, d, n, N) => { if (dot(cross(sub(c, a), sub(d, b)), n) < 0) { [a, b, c, d] = [d, c, b, a]; if (N) N = [...N].reverse() } k.quad(a, b, c, d, N ?? n) }
/** A bent sheet th thick through rows of points [x, y, z], every row with as many; its outer face looks away from the line [x0, *, z0]. Both faces and the rim are drawn. */
export function bentSheet(k, rows, th, { m = 'main', from = [0, 0] } = {}) {
  const R = rows.length, C = rows[0].length, nrm = rows.map((r, i) => r.map((p, j) => { const n = unit(cross(sub(rows[Math.min(R - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]), sub(r[Math.min(C - 1, j + 1)], r[Math.max(0, j - 1)]))); return n[0] * (p[0] - from[0]) + n[2] * (p[2] - from[1]) < 0 ? n.map(v => -v) : n }))
  const inn = rows.map((r, i) => r.map((p, j) => p.map((v, q) => v - nrm[i][j][q] * th)))
  k.one(() => {
    begin(k, m)
    for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) { const Q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], N = Q.map(([a, b]) => nrm[a][b]); face(k, ...Q.map(([a, b]) => rows[a][b]), N[0].map((v, q) => v + N[2][q]), N); face(k, ...Q.map(([a, b]) => inn[a][b]), N[0].map((v, q) => -v - N[2][q]), N.map(n => n.map(v => -v))) }
    const rim = (a, b, c, d, inside) => face(k, a, b, c, d, sub(a, inside))
    for (let i = 0; i + 1 < R; i++) { rim(rows[i][0], rows[i + 1][0], inn[i + 1][0], inn[i][0], rows[i][1]); rim(rows[i][C - 1], rows[i + 1][C - 1], inn[i + 1][C - 1], inn[i][C - 1], rows[i][C - 2]) }
    for (let j = 0; j + 1 < C; j++) { rim(rows[0][j], rows[0][j + 1], inn[0][j + 1], inn[0][j], rows[1][j]); rim(rows[R - 1][j], rows[R - 1][j + 1], inn[R - 1][j + 1], inn[R - 1][j], rows[R - 2][j]) }
  })
}

/** Soft patches of camouflage that lie on a turned part along Z without a line: list = [[z, angle, half length, half width]...] (angle 0 = up, PI / 2 = left), R(z): its radius there. id: the piece it lies on (k.piece after the part). N, rings: how fine (fewer on big guns). */
export function daub(k, R, list, { m = 'panel', id = k.piece, h = .0016, N = 24, rings = 5 } = {}) {
  painted(k, id, () => { begin(k, m); for (const [z, a, l, w] of list) { const P = Array.from({ length: rings + 1 }, (_, i) => i / rings).map(f => Array.from({ length: N }, (_, i) => { const t = i / N * PI * 2, e = f * (1 + .13 * Math.sin(t * 2 + z * 40) + .09 * Math.sin(t * 3 + a)), c = z + Math.cos(t) * l * e, r = R(c) + h, b = a + Math.sin(t) * w * e / R(z); return { p: [Math.sin(b) * r, Math.cos(b) * r, c], n: [Math.sin(b), Math.cos(b), 0] } })); for (let q = 0; q < rings; q++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, Q = [P[q][i], P[q][j], P[q + 1][j], P[q + 1][i]]; face(k, ...Q.map(v => v.p), Q[0].n.map((v, x) => v + Q[2].n[x]), Q.map(v => v.n)) } } })
}
/** The radius of a profile [[z, radius]...] at z. */
export const along = way => z => { for (let i = 0; i + 1 < way.length; i++) if (z <= way[i + 1][0]) return lerp(way[i][1], way[i + 1][1], Math.max(0, (z - way[i][0]) / (way[i + 1][0] - way[i][0]))); return way[way.length - 1][1] }

// ================================================================ the recoilless gun
/** The wheel of the 7.5 cm LG 40: a closed disc of light metal with six hollows pressed into it on both sides, so that six broad ribs stay between them, and a narrow solid tyre with one groove. */
export const ribWheel = (k, R, W) => real(k, () => {
  const r = R / M, h = W / M / 2, a = r - .04, H = .024, D = .009, q0 = .05, q1 = a - .032, e = a - .022, T = PI / 18
  lx(k, [[a, -h * .9], [r - .012, -h], [r, -h * .8], [r, -.006], [r - .006, -.004], [r - .006, .004], [r, .006], [r, h * .8], [r - .012, h], [a, h * .9]], { m: 'rubber', n: 40 })
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    lx(k, [[a, h * .88], [a - .008, h * .95], [a - .018, h * .8], [e, H]], { n: 36, hi: [1] })
    k.one(() => {
      const at = (q, t, x) => [x, Math.cos(t) * q, Math.sin(t) * q], X = [1, 0, 0]; begin(k, 'main')
      for (let j = 0; j < 36; j++) { const t = j * T, u = t + T; face(k, at(q1, t, H), at(e, t, H), at(e, u, H), at(q1, u, H), X); face(k, at(.03, t, H), at(q0, t, H), at(q0, u, H), at(.03, u, H), X) }
      for (let i = 0; i < 6; i++) {
        const c = i * 6 * T, rim = [[q0, 0], [q0, 1], [q0 + .008, 2], [q1 - .012, 2], [q1, 1], [q1, 0], [q1, -1], [q1 - .012, -2], [q0 + .008, -2], [q0, -1]], low = [[q0 + .01, 0], [q0 + .01, .6], [q0 + .016, 1.25], [q1 - .02, 1.45], [q1 - .012, .85], [q1 - .012, 0], [q1 - .012, -.85], [q1 - .02, -1.45], [q0 + .016, -1.25], [q0 + .01, -.6]], m = (q0 + q1) / 2
        for (const t of [2, 3]) face(k, at(q0, c + t * T, H), at(q1, c + t * T, H), at(q1, c + (t + 1) * T, H), at(q0, c + (t + 1) * T, H), X)
        for (const t of [1, -1]) for (const [q, w] of [[q0, q0 + .008], [q1, q1 - .012]]) { const A = at(q, c + t * T, H), B = at(q, c + 2 * t * T, H), C = at(w, c + 2 * t * T, H); if (dot(cross(sub(B, A), sub(C, A)), X) > 0) k.tri(A, B, C, X); else k.tri(A, C, B, X) }
        rim.forEach(([q, t], j) => { const n = (j + 1) % 10, [Q, U] = rim[n], [v, w] = low[j], [V, O] = low[n], A = at(q, c + t * T, H), B = at(Q, c + U * T, H), C = at(V, c + O * T, D), E = at(v, c + w * T, D), N = cross(sub(B, A), sub(E, A)), g = N[0] < 0 ? -1 / Math.hypot(...N) : 1 / Math.hypot(...N); face(k, A, B, C, E, N.map(z => z * g)); const F = at(m, c, D); if (dot(cross(sub(C, E), sub(F, E)), X) > 0) k.tri(E, C, F, X); else k.tri(E, F, C, X) })
      }
    })
    lx(k, [[.045, H], [.043, .032], [.032, .036], [.032, s > 0 ? .05 : .042], [0, s > 0 ? .05 : .042]], { n: 20, hi: [1] })
  }, [0, 0, 0], [s, 1, 1])
})
/** A hand wheel of that gun around Y: a disc with three long holes and a black knob. */
const holeWheel = (k, r = .08) => {
  k.lathe([[0, -.02], [.02, -.02], [.022, -.006], [r - .012, -.006], [r - .003, -.008], [r, 0], [r - .003, .008], [r - .012, .006], [.022, .006], [.02, .016], [0, .018]], { m: 'main', n: 28, hi: [5, 6] })
  k.one(() => { for (const y of [.0075, -.0075]) for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const p = (q, t) => { const a = i * PI * 2 / 3 + .5 + t * 1.25, w = .5 - Math.abs(t - .5), d = (.5 - w) * .012; return [Math.sin(a) * (q > 0 ? r * .74 - d : r * .4 + d), y, Math.cos(a) * (q > 0 ? r * .74 - d : r * .4 + d)] }; begin(k, 'ink'); face(k, p(0, j / 5), p(1, j / 5), p(1, (j + 1) / 5), p(0, (j + 1) / 5), [0, y, 0]) } })
  k.at(0, .006, r * .84, () => k.lathe([[.008, 0], [.01, .006], [.014, .012], [.014, .036], [.009, .042], [0, .043]], { m: 'rubber', n: 12 }))
}

// 7.5 cm LG 40 of a paratroop battery, the kind captured at El Alamein in autumn 1942, ready to fire on its wheels and three legs: a short fat tube that swells before a square block, a pipe that widens behind it and is open, two cheeks on a small drum, closed wheels with six ribs, two thin legs behind and one in front.
models['de-lg-40-75mm'] = {
  family: 'de-lg-40', real: true, paint: DE, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [] : [patches({ size: .42, cover: .4, seed: 4, long: 1.15, m: 'panel' })], T = [0, .733, -.125], UP = .1, q = (x, y, z) => [x, T[1] + y, z]
    roll(rig, [[.487, .235, .2, .07]], ribWheel, { steer: 99 })
    rig.add('body', null, k => real(k, () => coat(k, { camo }, () => {
      // the bed: a flat plate with an eye at each corner, the axle under its front edge with a crank to each wheel
      k.at(...q(0, -.36, .0), () => { k.plate([[-.1, -.12], [.1, -.12], [.118, -.08], [.118, .12], [.09, .14], [-.09, .14], [-.118, .12], [-.118, -.08]], .022, { b: .004 }) })
      for (const s of [1, -1]) {
        k.at(...q(s * .112, -.385, .138), () => { k.lathe([[.0, 0], [.026, 0], [.026, .052], [.013, .054], [.012, .046], [0, .046]], { n: 16, hi: [1] }) }); k.at(...q(s * .1, -.38, -.1), () => k.lathe([[0, 0], [.02, 0], [.02, .045], [0, .05]], { n: 12 }))
        k.at(...q(0, -.375, .138), () => { out(k, s, [[.026, 0], [.026, .25], [.03, .255], [.03, .285], [.0255, .29], [.0255, .345], [.034, .35], [.034, .4], [.03, .405], [0, .405]], { n: 16, hi: [6] }) }); rivets(k, q(s * .375, -.34, .138), q(s * .375, -.34, .138), 1, [0, 1, 0], .012, 'metal')
        // the crank goes down and forward to the hub; the nut outside
        pipe(k, [q(s * .385, -.375, .138), q(s * .41, -.39, .15), q(s * .425, -.5, .215), q(s * .435, -.533, .235)], .0165, 'main', 10); k.at(...q(0, -.533, .235), () => { out(k, s, [[.02, .415], [.024, .42], [.024, .45], [0, .45]], { n: 14 }); out(k, s, [[.018, .53], [.018, .548], [.023, .55], [.023, .572], [.017, .575], [.017, .59], [0, .592]], { n: 14, hi: [3] }) })
        // a bent stay runs from the bed out to the axle and is held there by a pin with a lever
        pipe(k, [q(s * .11, -.3, -.11), q(s * .15, -.285, -.1), q(s * .235, -.3, -.02), q(s * .305, -.345, .09), q(s * .325, -.36, .125)], .0135, 'main', 9); k.at(...q(s * .33, -.37, .138), () => { box(k, .045, .05, .05, { b: .006 }); k.at(0, .024, 0, () => k.lathe([[.009, 0], [.009, .03], [0, .032]], { n: 8, m: 'metal' })); pipe(k, [[0, .05, 0], [-s * .03, .056, -.02], [-s * .075, .056, -.03]], .006, 'metal', 6) })
        k.at(...q(s * .1, -.3, -.11), () => box(k, .05, .05, .05, { b: .008 }))
      }
      // the front leg: a fork on the axle, a tube, a foot plate with a lip
      const F0 = q(0, -.4, .16), F1 = [0, .05, .655]; k.at(...q(0, -.38, .145), () => lx(k, [[0, -.035], [.034, -.035], [.034, .035], [0, .035]], { n: 16 })); beam(k, F0, F0.map((v, i) => lerp(v, F1[i], .3)), .05, .035, { b: .006 }); pipe(k, [F0.map((v, i) => lerp(v, F1[i], .27)), F1], .0175, 'main', 12); k.at(...F0.map((v, i) => lerp(v, F1[i], .2)), () => k.at(0, .03, 0, () => box(k, .02, .03, .06, { b: .004 }), [.52, 0, 0]))
      k.at(0, .03, .67, () => { k.plate([[-.05, -.035], [.05, -.035], [.05, .045], [-.05, .045]], .01, { b: .002 }); panel(k, [[-.05, .005, .045], [.05, .005, .045], [.045, -.028, .055], [-.045, -.028, .055]], { out: [0, 0, 1], th: .008 }); k.at(0, .012, 0, () => box(k, .035, .03, .06, { b: .006 })) })
      // the two rear legs, spread: small hooks on them, a plate that digs in; the right one carries the towing eye
      for (const s of [1, -1]) {
        const A = q(s * .112, -.395, .138), B = [s * .485, .055, -.572], d = unit(sub(B, A)), at = t => A.map((v, i) => lerp(v, B[i], t)), w = unit([d[2], 0, -d[0]]); pipe(k, [A, B], .0185, 'main', 12); for (const t of [.02, .97]) put(k, at(t), d, () => k.lathe([[.0185, -.03], [.024, -.03], [.024, .03], [.0185, .03]], { n: 14 }))
        for (const t of [.3, .72]) { const p = at(t); pipe(k, [[p[0], p[1] + .015, p[2]], [p[0] + w[0] * .012, p[1] + .04, p[2] + w[2] * .012], [p[0] + w[0] * .03, p[1] + .04, p[2] + w[2] * .03]], .0055, 'metal', 6) }
        k.at(B[0], .05, B[2], () => { panel(k, [[-.05, .035, -.01], [.05, .035, -.01], [.05, -.045, -.035], [.03, -.078, -.045], [-.03, -.078, -.045], [-.05, -.045, -.035]], { out: [0, .3, -1], th: .009 }); k.at(0, .02, .012, () => box(k, .03, .035, .05, { b: .006 })); if (s < 0) { k.at(0, .05, -.02, () => { lz(k, [[0, -.055], [.017, -.055], [.017, .05], [0, .05]], { n: 12 }); k.at(0, 0, .03, () => box(k, .032, .032, .02, { m: 'metal', b: .004 })); k.at(0, 0, -.1, () => k.lathe([[.037, 0], [.049, -.012], [.061, 0], [.049, .012], [.037, 0]], { n: 26 })) }) } else pipe(k, [[-.012, .03, -.012], [-.012, .065, -.018], [.012, .065, -.018], [.012, .03, -.012]], .006, 'metal', 6) }, [0, Math.atan2(-d[0], -d[2]), 0])
      }
    })))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => coat(k, { camo }, () => {
      // the drum, and the two cheeks that grow out of it: they meet in a V in front and lean back to the trunnions
      k.at(0, T[1], 0, () => {
        k.one(() => {
          k.lathe([[.118, -.338], [.132, -.338], [.132, -.318], [.122, -.308], [.1205, -.285], [.1195, -.262], [.119, -.24], [.111, -.238], [.108, -.3], [0, -.3]], { m: 'main', n: 44, hi: [2] })
          const rows = [[-.242, -.1179, .1179], [-.2, -.098, .1172], [-.15, -.078, .107], [-.11, -.083, .096], [-.08, -.108, .082], [-.055, -.14, .063], [-.032, -.165, .034], [-.01, -.172, -.02], [.012, -.158, -.075], [.028, -.14, -.108]]
          for (const s of [1, -1]) bentSheet(k, rows.map(([y, z0, z1]) => Array.from({ length: 11 }, (_, j) => { const z = lerp(z0, z1, j / 10), c = Math.sqrt(Math.max(0, .1182 ** 2 - z * z)), f = Math.min(1, Math.max(0, (y + .24) / .13)), flat = z < .02 ? .1182 : Math.sqrt(Math.max(0, .1182 ** 2 - (z - .02) ** 2)); return [s * lerp(c, Math.max(c, flat), f * f * (3 - 2 * f)), y, z] })), .011)
        })
        // in front where they meet: a lug with two ears; two oval holes in the cheeks
        for (const x of [.011, -.011]) k.at(x, -.262, .124, () => box(k, .012, .04, .026, { b: .003 })); k.at(0, -.222, .116, () => lz(k, [[.014, 0], [.014, .012], [0, .014]], { n: 6, m: 'metal' }))
        for (const s of [1, -1]) put(k, [s * .1085, -.15, .062], [s * .93, 0, .36], () => { k.lathe([[.021, 0], [.019, .005], [.013, .005], [.012, .001]], { n: 18 }); k.lathe([[.0125, .0015], [0, .002]], { n: 14, m: 'ink' }) })
        for (const s of [1, -1]) {
          // the trunnion cap: a boss with a bright pin, a hinge behind it, a bolt with a toothed nut in front of it
          k.at(0, 0, T[2], () => { out(k, s, [[.036, .106], [.036, .135], [.03, .14], [.024, .14], [.024, .143], [0, .144]], { n: 26, hi: [1] }); out(k, s, [[.0235, .1435], [0, .145]], { n: 20, m: 'metal' }); k.at(0, -.006, -.047, () => { out(k, s, [[.021, .104], [.021, .134], [.0, .135]], { n: 18, hi: [1] }); out(k, s, [[.0105, .1355], [0, .136]], { n: 12, m: 'ink' }) }); k.at(s * .124, -.01, .043, () => { box(k, .02, .07, .018, { b: .003 }); k.lathe([[.006, .02], [.006, .05], [0, .05]], { n: 8, m: 'metal' }); k.at(0, .046, 0, () => { k.lathe([[.018, 0], [.0215, .003], [.0215, .019], [.018, .022], [.01, .022], [.009, .03], [0, .031]], { n: 9, hi: [2] }) }) }) })
        }
        // right: two rails with the box for spare parts
        for (const z of [-.033, .033]) k.at(-.124, -.26, z, () => { box(k, .014, .12, .02, { b: .003 }); rivets(k, [-.007, .035, 0], [-.007, -.035, 0], 2, [-1, 0, 0], .005, 'metal') }); k.at(-.168, -.262, 0, () => { box(k, .066, .15, .112, { b: .008 }); k.at(0, .078, 0, () => box(k, .072, .02, .118, { b: .005 })); k.at(-.035, .055, 0, () => box(k, .006, .03, .022, { m: 'metal', b: 0 })); for (const z of [-.038, .038]) k.at(-.034, -.005, z, () => brick(k, .004, .12, .008)) })
        // the gear that lifts the gun sits between the cheeks; the one that turns it lies across behind. Each has its hand wheel at the left
        k.at(0, -.125, .0, () => { lz(k, [[.03, -.06], [.034, -.055], [.034, .052], [.04, .056], [.04, .068], [.034, .072], [.018, .072], [.018, .08], [0, .081]], { n: 20, hi: [3] }); lz(k, [[.016, .0815], [0, .082]], { n: 12, m: 'metal' }) }); k.at(0, -.1, .035, () => out(k, 1, [[.02, 0], [.02, .17], [.013, .175], [.013, .186], [0, .186]], { n: 14 })); k.at(0, -.125, 0, () => lx(k, [[0, -.115], [.022, -.115], [.022, .115], [0, .115]], { n: 14 }))
        put(k, [.2, -.095, .05], [1, 0, 0], () => holeWheel(k, .08), [0, 1, .5]); k.at(0, -.24, -.107, () => { lx(k, [[0, -.07], [.032, -.07], [.036, -.064], [.036, .1], [.04, .104], [.04, .125], [.034, .13], [.02, .13], [.02, .165], [.012, .17], [.012, .186], [0, .186]], { n: 20, hi: [4] }) }); put(k, [.2, -.24, -.107], [1, 0, 0], () => holeWheel(k, .08), [0, -1, .35])
        k.at(0, -.185, -.03, () => { k.lathe([[.045, -.11], [.045, .0], [.038, .01], [0, .012]], { n: 18, hi: [1] }) }); k.at(0, -.185, -.085, () => box(k, .09, .09, .08, { b: .01 }))
        // the sight on the left trunnion: a clamp, the drum with its scale, the short upright ring for the telescope, a brown knob behind
        k.at(.158, .012, T[2] + .01, () => { box(k, .024, .055, .085, { m: 'frame', b: .004 }); for (const z of [-.012, .018]) k.at(0, .027, z, () => k.lathe([[.007, 0], [.007, .016], [0, .018]], { n: 10, m: 'frame' })) })
        k.at(0, .022, T[2] + .005, () => { lx(k, [[0, .168], [.034, .168], [.036, .19], [.047, .194], [.047, .232], [.052, .234], [.052, .25], [.046, .254], [.012, .254], [.012, .26], [0, .26]], { m: 'frame', n: 28, hi: [6] }); lx(k, [[.0475, .202], [.0475, .226]], { m: 'metal', n: 28 }) })
        k.at(.205, .06, T[2] + .012, () => { k.lathe([[.036, 0], [.038, .006], [.038, .016], [.027, .018], [.027, .055], [.019, .055], [.018, .02]], { m: 'frame', n: 22, hi: [1] }); k.lathe([[.0185, .03], [0, .03]], { m: 'ink', n: 14 }); k.at(0, .038, -.027, () => box(k, .02, .036, .012, { m: 'ink', b: 0 })) })
        k.at(.205, .035, T[2] - .03, () => lz(k, [[0, -.082], [.02, -.082], [.0245, -.076], [.0245, -.045], [.022, -.042], [.022, -.0], [0, 0]], { n: 18, m: 'trim', hi: [1] })); k.at(.205, .042, T[2] + .062, () => { lz(k, [[0, 0], [.008, 0], [.008, .03], [0, .03]], { n: 8, m: 'frame' }); k.at(0, 0, .036, () => box(k, .05, .012, .014, { m: 'frame', b: .003 }), [0, 0, .5]) })
      })
    })))
    const B = .05, g = rig.add('main', rig.node(tur, T.map(v => v * M), [-UP, 0, 0]), k => real(k, () => coat(k, { camo, off: [0, 4, 1] }, () => {
      const E = .668, L = E - 1.143
      k.at(0, B, 0, () => {
        // the tube, slim in front, swollen over the chamber; the clamp for the road on it
        const way = [[-.05, .09], [.05, .09], [.055, .087], [.1, .087], [.135, .085], [.165, .077], [.195, .067], [.215, .063], [.25, .0605], [.254, .058], [.36, .0565], [E - .004, .0515], [E, .0495]]; plain(k, () => { gunTube(k, way, { n: 32, bore: .0375 }); if (camo.length) daub(k, along(way), [[.14, -.75, .075, .075], [.16, 1.5, .08, .07], [.3, .3, .045, .07], [.29, 3, .05, .06], [.48, -1.5, .06, .06], [.58, .5, .08, .07], [.44, 2.4, .045, .05]], { id: k.piece - 1 }) })
        k.at(0, 0, .364, () => { lz(k, [[.057, -.016], [.064, -.016], [.064, .016], [.057, .016]], { n: 26, hi: [1] }); for (const s of [1, -1]) { k.at(s * .022, .068, 0, () => { box(k, .024, .024, .03, { b: .004 }); lx(k, [[0, s > 0 ? .012 : -.02], [.008, s > 0 ? .012 : -.02], [.008, s > 0 ? .02 : -.012], [0, s > 0 ? .02 : -.012]], { n: 6, m: 'metal' }) }); put(k, [s * .0625, .012, 0], [s, .15, 0], () => k.lathe([[.0075, 0], [.0075, .006], [0, .008]], { n: 6, m: 'metal' })) } k.at(0, -.07, 0, () => { box(k, .022, .026, .03, { b: .004 }); lx(k, [[0, -.018], [.009, -.018], [.009, .018], [0, .018]], { n: 8, m: 'metal' }) }) })
        // the breech ring: round in front with the bright catch ring, square behind; a boss at each side for the trunnion
        lz(k, [[.108, -.06], [.106, -.045], [.1, -.03], [.099, .03], [.096, .034], [.088, .034]], { n: 34, hi: [3] }); lz(k, [[.0885, .0345], [.0955, .0348]].reverse(), { n: 34, m: 'metal' }); lz(k, [[.0995, .008], [.1005, .01], [.1005, .018], [.0995, .02]], { n: 34, m: 'metal' })
        k.at(.078, .078, .012, () => { lz(k, [[0, -.05], [.017, -.05], [.017, .03], [.011, .032], [.011, .052], [.015, .054], [.015, .06], [0, .061]], { n: 14, m: 'main' }); lz(k, [[.0115, .034], [.0115, .051]], { n: 12, m: 'metal' }); lz(k, [[.0155, .054], [.0155, .06], [0, .062]], { n: 12, m: 'metal' }) })
        for (const s of [1, -1]) { k.at(s * .086, -B, 0, () => box(k, .04, .062, .075, { b: .01 })); k.at(0, -B, 0, () => out(k, s, [[.028, .09], [.028, .11], [0, .11]], { n: 16 })) }
        flank(k, 0, [[-.057, .114], [-.168, .114], [-.194, .09], [-.194, .063], [-.174, .06], [-.174, -.045], [-.181, -.053], [-.181, -.073], [-.165, -.086], [-.057, -.086]], .232, { b: .005 })
        // right: the face of the sliding block in its bay, its catch, the handle
        k.at(-.116, 0, 0, () => { const P = [[-.169, -.083], [-.169, .056], [-.166, .088], [-.12, .088], [-.116, .076], [-.08, .076], [-.075, .07], [-.075, -.083]]; k.one(() => P.forEach((a, i) => { const b = P[(i + 1) % P.length]; beam(k, [-.001, a[1], a[0]], [-.001, b[1], b[0]], .004, .004, { m: 'ink', b: 0 }) })); k.at(-.002, -.006, -.089, () => brick(k, .004, .025, .019, { m: 'ink' })); k.at(-.003, -.004, -.083, () => brick(k, .006, .02, .005, { m: 'metal' })); k.at(0, -.068, -.14, () => out(k, -1, [[.018, 0], [.018, .018], [.015, .021], [0, .022]], { n: 18, hi: [1] })); pipe(k, [[-.018, -.06, -.138], [-.024, -.03, -.127], [-.026, .0, -.114], [-.024, .016, -.108], [-.012, .02, -.105]], .0062, 'main', 8) })
        // left: the bay is open there, bright inside
        k.at(.1165, 0, 0, () => { k.at(0, .0, -.131, () => brick(k, .003, .125, .07, { m: 'ink' })); k.at(.001, -.03, -.118, () => brick(k, .004, .06, .034, { m: 'metal' })); k.at(.006, .077, -.1, () => box(k, .03, .02, .05, { m: 'metal', b: .003 })); k.at(.004, -.068, -.12, () => box(k, .012, .012, .06, { m: 'metal', b: 0 })) })
        // on top: the long lever in its fork, a plunger, the dovetail for the other sight with a small tube before it
        k.at(-.022, 0, 0, () => { k.at(0, .124, -.13, () => box(k, .078, .022, .11, { b: .004 })); flank(k, -.021, [[-.155, .13], [-.15, .15], [-.115, .158], [-.085, .15], [-.075, .13]], .014, { b: .002 }); flank(k, .021, [[-.155, .13], [-.15, .15], [-.115, .158], [-.085, .15], [-.075, .13]], .014, { b: .002 }); k.at(0, .142, -.1, () => lx(k, [[0, -.033], [.0085, -.033], [.0085, .033], [0, .033]], { n: 12, m: 'metal' })); flank(k, 0, [[-.078, .132], [-.07, .15], [-.1, .168], [-.14, .182], [-.158, .176], [-.15, .16], [-.118, .145]], .026, { b: .004 }); pipe(k, [[0, .172, -.145], [-.002, .178, -.17], [-.008, .184, -.215], [-.014, .188, -.285]], .0095, 'main', 10) })
        k.at(-.094, .113, -.075, () => { k.lathe([[.009, 0], [.009, .014], [.016, .016], [.016, .021], [.01, .022], [0, .022]], { n: 14, m: 'metal' }) })
        k.at(.073, .121, -.09, () => { box(k, .05, .014, .105, { m: 'frame', b: .002 }); for (const x of [-.014, .014]) k.at(x, .012, -.008, () => box(k, .014, .014, .084, { m: 'frame', b: .002 })); for (const x of [-.014, .014]) for (const z of [-.036, .0]) k.at(x, .019, z, () => k.lathe([[.004, 0], [0, .001]], { n: 8, m: 'metal' })); k.at(.006, .024, .062, () => { lz(k, [[.007, -.022], [.0125, -.022], [.0125, .022], [.007, .022]], { n: 14, m: 'frame' }); lz(k, [[.0075, .0215], [0, .0215]], { n: 10, m: 'ink' }); k.at(0, -.014, 0, () => box(k, .014, .014, .03, { m: 'frame', b: 0 })) }) })
        // below: the toothed arc
        for (const x of [0]) { const A = Array.from({ length: 9 }, (_, i) => { const a = PI - .75 + i / 8 * 1.5; return [Math.sin(a) * .125, Math.cos(a) * .125 - B + .01] }); flank(k, x, [[.07, -.07], ...A.reverse().map(([z, y]) => [z, y]).reverse(), [-.07, -.07]], .03, { b: .002 }); k.one(() => { for (let i = 0; i < 14; i++) { const a = PI - .7 + i * .108; k.at(x, Math.cos(a) * .128 - B + .01, Math.sin(a) * .128, () => brick(k, .03, .009, .007, { m: 'metal' }), [a, 0, 0]) } }) }
        // the open pipe behind, through which the gas blows out
        plain(k, () => { const pipe = [[.0735, L], [.0775, L], [.0795, L + .004], [.079, L + .06], [.0785, L + .115], [.076, L + .135], [.0675, L + .185], [.065, L + .205], [.0645, L + .27], [.07, L + .275], [.07, L + .305]]; lz(k, pipe, { n: 30, hi: [1] }); if (camo.length) daub(k, along(pipe.slice(2).map(([r, z]) => [z, r])), [[L + .09, -1.3, .07, .1], [L + .12, 1.1, .085, .085], [L + .1, 3.1, .05, .07]]) }); lz(k, [[0, L + .25], [.045, L + .25], [.0725, L + .12], [.0735, L + .0005]], { n: 30, m: 'ink' }); rivets(k, [-.0655, .02, L + .22], [-.0655, .02, L + .22], 1, [-1, .2, 0], .007, 'ink')
      })
    })))
    rig.main = { ...g, mouth: [[0, B * M, .668 * M]] }
    return { tur }
  },
}

// ================================================================ the giant railway gun
/** A straight piece of railway track from z0 to z1, the ground at y = 0, the top of its rails at y = RAIL: wooden sleepers, two rails 1.435 m apart. */
export const RAIL = .28
export function railTrack(k, z0, z1, { gap = .74 } = {}) {
  const n = Math.round((z1 - z0) / gap); k.one(() => { for (let i = 0; i < n; i++) k.at(0, .065, z0 + (i + .5) * (z1 - z0) / n, () => brick(k, 2.5, .13, .26, { m: 'trim' })) })
  for (const s of [1, -1]) { const l = z1 - z0, at = (y, w, h, m) => k.at(s * .753, y, (z0 + z1) / 2, () => box(k, w, h, l, { m, b: 0 })); at(.142, .14, .024, 'frame'); at(.19, .03, .09, 'frame'); at(.256, .074, .048, 'metal'); k.one(() => { for (let i = 0; i < n; i++) k.at(s * .753, .14, z0 + (i + .5) * (z1 - z0) / n, () => brick(k, .3, .03, .12, { m: 'frame' })) }) }
}
/** A railway wheel, its tread at y = 0, at the side s: a dished disc in the colour m, a bright tread, the flange inside. */
const railWheel = (k, s, r = .47, m = 'main') => k.at(0, r, 0, () => plain(k, () => { out(k, s, [[r - .06, .66], [r + .03, .674], [r + .034, .692], [r + .003, .712], [r, .82], [r - .055, .824]], { m: 'metal', n: 20, hi: [1, 4] }); out(k, s, [[r - .055, .818], [r - .085, .775], [.16, .8], [.14, .85], [0, .85]], { m, n: 16 }) }))
/** A bogie of the K5 with six axles around z = 0, the top of its rails at y = 0; its free end, with the buffers, points to +Z. Two long side frames, a guide with the axle box and a leaf spring for every wheel. two: every second wheel has the colour of the patches. */
export const AXLES = [3.67, 2.235, .8, -.8, -2.235, -3.67]
export function sixAxleBogie(k, { two = false } = {}) {
  const Y0 = .87, Y1 = 1.24
  for (const s of [1, -1]) {
    k.at(s * .955, (Y0 + Y1) / 2, -.1, () => box(k, .05, Y1 - Y0, 9.05, { b: .01 })); for (const y of [Y0 + .02, Y1 - .02]) k.at(s * .995, y, -.1, () => box(k, .11, .04, 9.05, { b: .008 }))
    for (let z = 4.1; z > -4.5; z -= 1.19) k.at(s * .985, (Y0 + Y1) / 2, z, () => brick(k, .03, .28, .05))
    AXLES.forEach((z, i) => k.at(0, 0, z, () => {
      const m = two && i % 2 ? 'panel' : 'main'; railWheel(k, s, .47, m)
      plain(k, () => {
        // the guide: two arms that come together below, a tie between their feet; the round box of the axle in it
        for (const e of [1, -1]) panel(k, [[Y0, .37], [Y0, .2], [.34, .12], [.26, .13], [.26, .2]].map(([y, w]) => [s * 1.0, y, e * w]), { out: [s, 0, 0], th: .05, m }); k.at(s * 1.0, .275, 0, () => brick(k, .06, .05, .5, { m })); k.at(s * 1.02, .47, 0, () => { k.at(0, 0, 0, () => brick(k, .15, .28, .24, { m })); out(k, s, [[.115, .07], [.115, .12], [.08, .135], [0, .135]], { m, n: 12, hi: [1] }) })
        // the leaf spring over the box, its two hangers
        const L = l => [[-l, .83 - (1 - l / .5) * .1], [-l * .5, .745], [0, .69], [l * .5, .745], [l, .83 - (1 - l / .5) * .1]]; flank(k, s * 1.05, [...L(.5).map(([w, y]) => [w, y + .035]), ...L(.5).reverse()], .075, { m: 'metal', b: 0 }); flank(k, s * 1.05, [...L(.36).map(([w, y]) => [w, y - .002]), ...L(.36).reverse().map(([w, y]) => [w, y - .045])], .07, { m: 'metal', b: 0 }); k.at(s * 1.05, .68, 0, () => brick(k, .1, .13, .1, { m }))
        for (const d of [1, -1]) k.at(s * 1.05, .81, d * .53, () => brick(k, .05, .17, .06, { m: 'metal' }))
      })
    }))
  }
  // what ties the two frames together: sheets with openings between them, cross bars
  for (const [z, l] of [[3.55, 1.7], [1.2, 1.5], [-1.2, 1.5], [-3.55, 1.7]]) k.at(0, Y1 - .02, z, () => box(k, 1.92, .03, l, { b: .006 })); for (const z of AXLES) k.at(0, .47, z, () => lx(k, [[.09, -.7], [.09, .7]], { m: 'frame', n: 8 })); k.at(0, 1.0, 0, () => box(k, 1.9, .34, 1.1, { b: .02 }))
  // the inner end: a tall sheet; the outer end: a thick head with two buffers, a hook and steps
  k.at(0, .88, -4.62, () => box(k, 2.06, .74, .06, { b: .012 })); k.at(0, 1.05, 4.46, () => box(k, 2.5, .42, .14, { b: .02 }))
  for (const s of [1, -1]) { k.at(s * .875, 1.07, 4.53, () => plain(k, () => lz(k, [[.17, 0], [.17, .03], [.115, .04], [.11, .24], [.085, .25], [.085, .38], [.2, .395], [.23, .41], [.23, .44], [.19, .465], [0, .475]], { m: two ? 'panel' : 'main', n: 20, hi: [6, 7] }))); k.at(s * 1.1, .46, 4.3, () => { box(k, .34, .03, .36, { b: .006, m: 'frame' }); for (const x of [-.15, .15]) k.at(x, .22, .1, () => brick(k, .03, .42, .03, { m: 'frame' })) }) }
  k.at(0, 1.05, 4.53, () => { box(k, .22, .22, .08, { b: .015 }); pipe(k, [[0, 0, .03], [0, -.01, .24], [0, .09, .32], [0, .17, .28]], .04, 'metal', 6) }); pipe(k, [[0, 1.0, 4.78], [0, .7, 4.84], [0, .52, 4.76]], .035, 'metal', 6)
}
/** Gothic letters as strokes of a broad pen, 1 high: [x0, y0, x1, y1] each. */
const PEN = { L: [[.18, .9, .18, .12], [.18, .14, .04, .02], [.1, .14, .54, .04], [.2, .86, .46, .98], [.46, .98, .46, .62], [.02, .8, .18, .92]], e: [[.1, .6, .1, .12], [.1, .14, .32, .0], [.1, .7, .31, .58], [.31, .6, .31, .44], [.31, .46, .12, .3]], o: [[.1, .6, .1, .12], [.1, .14, .32, .0], [.32, .58, .32, .1], [.1, .7, .32, .57]], p: [[.1, .72, .1, -.28], [.1, .7, .33, .57], [.33, .58, .33, .1], [.12, .13, .32, .0]], l: [[.1, 1, .1, .12], [.1, .14, .24, .02]], d: [[.1, .6, .1, .12], [.1, .14, .32, .0], [.33, .58, .33, .1], [.04, .98, .33, .6], [.1, .7, .26, .6]] }
/** A word in Gothic letters, h high, laid on a wall with put(k, at, normal, fn, up): it lies on the local X and Z, its top towards +Z. id: the piece of the wall (then no lines go around the letters). Returns how long it is. */
export function gothic(k, text, { h = .36, m = 'accent', id = k.piece, w = .075 } = {}) {
  const WID = { L: .62, e: .44, o: .47, p: .49, l: .31, d: .5 }, long = [...text].reduce((n, c) => n + WID[c], 0); let x = -long / 2
  painted(k, id, () => { begin(k, m); for (const c of text) { PEN[c].forEach(([a, b, u, v], i) => { const P = (px, py, e) => [-(x + px + e * w) * h, .012 + i * .001, (py + e * w * .7 - .5) * h]; face(k, P(a, b, -1), P(a, b, 1), P(u, v, 1), P(u, v, -1), [0, 1, 0]) }); x += WID[c] } }); return long * h
}
/** The top and the bottom of the girder of the K5, [z, y] from the front to the back, y = 0 on the rails. */
const TOP = [[10.61, 2.79], [-.5, 3.0], [-4.33, 3.03], [-7.28, 2.71], [-10.61, 2.68]], LOW = [[10.61, 1.56], [5.92, 1.43], [1.56, .65], [-1.25, .655], [-4.69, 1.38], [-10.61, 1.45]]
const level = way => z => { for (let i = 0; i + 1 < way.length; i++) if (z >= way[i + 1][0]) return lerp(way[i][1], way[i + 1][1], (way[i][0] - z) / (way[i][0] - way[i + 1][0])); return way[way.length - 1][1] }
/** The dark patches on the left wall of "Leopold" as it stands in the museum: outlines of [z, height, z, height...], height 0 = the lower edge of the wall, 1 = the upper edge. */
const LEOPOLD = [[10.58, 0.57, 10.44, 0.53, 10.06, 0.47, 9.88, 0.19, 9.63, 0, 10.58, 0], [8.81, 1, 8.83, 0.72, 9.16, 0.63, 9.17, 0.42, 8.78, 0.36, 8.29, 0.51, 8.11, 0.06, 8.07, 0, 6.29, 0, 6.42, 0.1, 6.61, 0.35, 6.63, 0.55, 6.8, 0.56, 7.07, 0.47, 8.07, 0.66, 8.21, 1], [7.1, 1, 7.07, 0.87, 6.1, 0.81, 5.25, 0.71, 4.63, 0.8, 4.42, 0.67, 4.69, 0.52, 4.49, 0.39, 4.25, 0.43, 4.05, 0.39, 4.24, 0.26, 4.68, 0.27, 4.91, 0.04, 4.67, 0, 3.87, 0, 3.43, 0.18, 2.82, 0.27, 2.77, 0.58, 2.4, 0.54, 2.33, 0.45, 2.08, 0.35, 1.76, 0.4, 1.44, 0.38, 1.19, 0.61, 1.57, 0.81, 1.61, 0.9, 2.27, 0.91, 2.33, 0.77, 2.68, 0.81, 3.67, 0.77, 3.75, 0.85, 3.75, 1], [2.56, 0, 2.49, 0.23, 2.24, 0.21, 2.17, 0.12, 1.92, 0.17, 1.84, 0.32, 1.5, 0], [1.17, 1, 0.9, 0.83, 0.76, 0.63, 0.43, 0.6, -0.04, 0.38, 0.3, 0.24, 0.57, 0.24, 0.47, 0, -0.71, 0, -1.04, 0.19, -0.9, 0.34, -0.99, 0.37, -1.38, 0.24, -1.72, 0.28, -1.96, 0.09, -1.96, 0, -5.26, 0, -5.25, 0.17, -5.1, 0.34, -5.28, 0.44, -5.31, 0.58, -5.17, 0.65, -4.78, 0.54, -4.74, 0.72, -4.6, 0.62, -4.55, 0.41, -4.17, 0.23, -3.42, 0.24, -3.01, 0.47, -2.73, 0.48, -2.76, 0.56, -2.96, 0.62, -2.92, 0.82, -2.45, 0.89, -2.1, 0.79, -2.36, 0.58, -1.6, 0.44, -0.8, 0.46, -0.94, 0.5, -0.91, 0.56, -0.68, 0.59, -0.15, 0.93, -0.1, 1], [-3.55, 1, -3.9, 0.7, -4.32, 0.71, -4.58, 1], [-5.77, 1, -5.9, 0.68, -6.39, 0.6, -6.28, 0.5, -6.36, 0.29, -6.23, 0.23, -6.13, 0.4, -5.87, 0.39, -5.8, 0.14, -5.93, 0, -6.52, 0, -6.54, 0.17, -7.17, 0.04, -7.25, 0.31, -7.04, 0.31, -6.71, 0.48, -6.73, 0.61, -6.96, 0.77, -6.29, 1], [-7.94, 1, -7.93, 0.73, -8.26, 0.54, -8.23, 0.44, -8.32, 0.27, -8.36, 0, -9.68, 0, -9.16, 0.62, -8.83, 0.64, -8.61, 1], [-10.12, 1, -10.17, 0.73, -10.58, 0.66, -10.58, 1], [-9.91, 0.53, -10.13, 0.6, -10.22, 0.4, -10.58, 0.37, -10.58, 0, -10.04, 0, -10.04, 0.4, -9.92, 0.45]]
/** These patches on a wall of the K5: s = 1 the left one, -1 the right one (turned round). */
function patchwork(k, x, s, top, low, id) {
  const E = 10.6, C = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), bends = [...TOP, ...LOW].map(p => p[0]), T2 = F => ShapeUtils.triangulateShape(F.map(p => new Vector2(...p)), [])
  painted(k, id, () => { begin(k, 'panel'); for (const L of LEOPOLD) {
    const R = Array.from({ length: L.length / 2 }, (_, i) => [L[i * 2] * s, L[i * 2 + 1]]), N = R.length, F = []
    R.forEach((b, i) => { const a = R[(i + N - 1) % N], c = R[(i + 1) % N], d = R[(i + 2) % N], edge = b[1] === c[1] && (b[1] === 0 || b[1] === 1); F.push(b); if (edge) F.push(...bends.filter(z => (z - b[0]) * (z - c[0]) < 0).sort((p, q) => (p - q) * (c[0] - b[0])).map(z => [z, b[1]])); else F.push([C(a[0], b[0], c[0], d[0], .5), C(a[1], b[1], c[1], d[1], .5)]) })
    const P = F.map(([z, u]) => { z = Math.min(E, Math.max(-E, z)); return [x, lerp(low(z), top(z), Math.min(1, Math.max(0, u))), z] })
    for (const t of T2(P.map(p => [p[2], p[1]]))) { const [a, b, c] = t.map(i => P[i]), q = cross(sub(b, a), sub(c, a)); if (Math.abs(q[0]) > 1e-6) { if (q[0] * s > 0) k.tri(a, b, c, [s, 0, 0]); else k.tri(a, c, b, [s, 0, 0]) } }
  } })
}
/** The box girder between the two bogies, y = 0 on the rails: smooth walls with a belly in the middle, a deck, a deep trough for the breech, ladders, lids, sockets along its edge. */
export function k5Girder(k, { name, camo = false } = {}) {
  const W = 1.12, I = .64, top = level(TOP), low = level(LOW), A = 5.5, B = -5.9, E = 10.61
  for (const s of [1, -1]) {
    const zs = [E, 8.3, 5.92, 3.7, 1.56, .2, -1.25, -3, -4.33, -4.69, -6, -7.28, -9, -E]
    plain(k, () => { k.one(() => { begin(k, 'main'); for (let i = 0; i + 1 < zs.length; i++) { const [a, b] = [zs[i], zs[i + 1]]; face(k, [s * W, low(a), a], [s * W, top(a), a], [s * W, top(b), b], [s * W, low(b), b], [s, 0, 0]) } }); const id = k.piece; if (camo) patchwork(k, s * (W + .008), s, top, low, id); if (name) put(k, [s * W, 2.05, -.07], [s, 0, 0], () => gothic(k, name, { h: .46, id }), [0, 1, 0]) })
    // the lips along its edges, and the sockets for the posts of a railing
    for (const way of [LOW]) for (let i = 0; i + 1 < way.length; i++) beam(k, [s * (W + .035), way[i][1] + .015, way[i][0]], [s * (W + .035), way[i + 1][1] + .015, way[i + 1][0]], .09, .04, { b: .006 }); for (let i = 0; i + 1 < TOP.length; i++) beam(k, [s * (W + .025), TOP[i][1] - .02, TOP[i][0]], [s * (W + .025), TOP[i + 1][1] - .02, TOP[i + 1][0]], .07, .07, { b: .008 })
    for (let z = 10.2; z > -5; z -= 1.42) k.at(s * (W + .08), top(z) - .02, z, () => brick(k, .07, .24, .09))
    // the deck beside the trough, the inner wall of the trough
    k.one(() => { begin(k, 'main'); for (const [a, b] of [[A, -.5], [-.5, -4.33], [-4.33, B]]) face(k, [s * W, top(a), a], [s * I, top(a), a], [s * I, top(b), b], [s * W, top(b), b], [0, 1, 0]) }); k.one(() => { begin(k, 'frame'); for (const [a, b] of [[A, -.5], [-.5, -4.33], [-4.33, B]]) face(k, [s * I, .9, a], [s * I, top(a), a], [s * I, top(b), b], [s * I, .9, b], [-s, 0, 0]) })
    // lids: an oval plate, two bars, a large one with a frame, a small hatch
    if (s > 0) {
      k.at(s * W, 2.27, 8.54, () => { plain(k, () => out(k, s, [[.315, .008], [.315, .02], [.285, .02], [.285, .008]], { m: 'frame', n: 28 })); for (const e of [-.1, .1]) k.at(s * .014, 0, e, () => brick(k, .006, .035, .09, { m: 'ink' })) })
      for (const z of [7.18, 7.48]) { k.at(s * (W + .03), 2.2, z, () => box(k, .05, .52, .05, { b: .01 })); for (const y of [2.0, 2.4]) k.at(s * (W + .05), y, z, () => box(k, .06, .09, .1, { b: .012 })) }
    }
    k.at(s * (W + .012), 1.9, -2.95, () => { for (const e of [1, -1]) { k.at(0, 0, e * .75, () => brick(k, .018, 1.14, .035, { m: 'frame' })); k.at(0, e * .57, 0, () => brick(k, .018, .035, 1.5, { m: 'frame' })) } for (const y of [-.4, .4]) k.at(s * .02, y, .66, () => box(k, .04, .12, .1, { b: .01 })); k.at(s * .02, -.3, -.6, () => box(k, .03, .2, .05, { b: .008 })) })
    k.at(s * W, 1.1, .3, () => box(k, .05, .05, .7, { b: .01 }))
    // the ladder at the back, down to the frame of the bogie
    ladder(k, [s * (W + .14), .95, -8.25], [s * (W + .1), 3.1, -7.62], .44, 8, s)
  }
  // in front: the wall with a door, a ladder, a window; the plate behind
  panel(k, [[-W, 1.56, E], [W, 1.56, E], [W, 2.79, E], [-W, 2.79, E]], { out: [0, 0, 1], th: .03 }); panel(k, [[-W, 1.45, -E], [W, 1.45, -E], [W, 2.68, -E], [-W, 2.68, -E]], { out: [0, 0, -1], th: .03 })
  k.at(.1, 2.1, E, () => { put(k, [0, 0, 0], [0, 0, 1], () => k.plate(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2, c = Math.cos(a), d = Math.sin(a); return [Math.sign(d) * Math.abs(d) ** .55 * .26, Math.sign(c) * Math.abs(c) ** .55 * .44] }), .03, { b: .01 })); k.at(-.2, 0, .035, () => box(k, .05, .14, .03, { m: 'metal', b: .008 })) }); k.at(-.66, 2.12, E, () => { box(k, .36, .42, .05, { b: .012 }); k.at(0, 0, .027, () => brick(k, .27, .32, .008, { m: 'ink' })) })
  ladder(k, [.78, 1.42, E + .12], [.78, 2.85, E + .1], .4, 5, 0); ladder(k, [-.98, 1.42, E + .12], [-.98, 2.85, E + .1], .26, 5, 0)
  // floor, ends of the trough, the deck before it and behind it, the underside
  k.one(() => { begin(k, 'frame'); face(k, [-I, .9, A], [I, .9, A], [I, .9, B], [-I, .9, B], [0, 1, 0]); face(k, [-I, .9, A], [I, .9, A], [I, top(A), A], [-I, top(A), A], [0, 0, -1]); face(k, [-I, .9, B], [I, .9, B], [I, top(B), B], [-I, top(B), B], [0, 0, 1]) })
  for (const P of [[E, 8, A], [B, -7.28, -9, -E]]) k.one(() => { begin(k, 'main'); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; face(k, [-W, top(a), a], [W, top(a), a], [W, top(b), b], [-W, top(b), b], [0, 1, 0]) } })
  bent(k, LOW.slice().reverse(), -W, W, .03); for (const s of [1, -1]) k.at(s * I, 0, 0, () => { for (const [a, b] of [[A, -.5], [-.5, -4.33], [-4.33, B]]) beam(k, [0, top(a) + .02, a], [0, top(b) + .02, b], .05, .05, { b: .008 }) })
  // the rest for the barrel on the road stands at the front edge
  k.at(0, 2.82, 9.85, () => { k.at(0, .04, 0, () => box(k, 1.5, .09, .6, { b: .015 })); for (const s of [1, -1]) { bar(k, [[s * .3, .06], [s * .68, .06], [s * .66, .2], [s * .5, .3], [s * .5, .46], [s * .38, .46], [s * .33, .28]], -.1, .1, { b: .015 }); k.at(s * .44, .47, 0, () => k.lathe([[.06, 0], [.06, .05], [.03, .07], [0, .08]], { m: 'metal', n: 10 })) } })
}
/** A ladder from a to b, w wide. s: the side it hangs on (rungs along Z), 0: on an end (rungs along X). */
const ladder = (k, a, b, w, n, s) => { const d = e => (s ? [0, 0, e * w / 2] : [e * w / 2, 0, 0]), at = (p, e) => p.map((v, i) => v + d(e)[i]); for (const e of [1, -1]) beam(k, at(a, e), at(b, e), .045, .045, { b: 0 }); for (let i = 0; i < n; i++) { const p = a.map((v, j) => lerp(v, b[j], (i + .6) / n)); beam(k, at(p, 1), at(p, -1), .035, .035, { b: 0 }) } }
/** The stand of the brakeman on the free end of the front bogie (z = 0 is the middle of the bogie): two posts with a bar and handles, a brake crank, a plate, the round casting over the hook. */
export const k5Stand = k => k.at(0, 1.24, 0, () => {
  for (const s of [1, -1]) { beam(k, [s * 1.0, 0, 4.3], [s * .92, .88, 4.3], .09, .09, { b: .012 }); pipe(k, [[s * .92, .86, 4.3], [s * .92, 1.0, 4.3], [s * 1.0, 1.05, 4.3], [s * 1.0, 1.2, 4.3], [s * .92, 1.22, 4.3]], .024, 'main', 6); pipe(k, [[s * 1.0, .2, 4.3], [s * 1.09, .22, 4.3], [s * 1.07, .58, 4.3], [s * .97, .6, 4.3]], .018, 'metal', 6); panel(k, [[s * .99, 0, 4.24], [s * .74, 0, 4.24], [s * .97, .24, 4.24]], { out: [0, 0, 1], th: .03 }) }
  k.at(0, .86, 4.3, () => box(k, 1.88, .09, .09, { b: .012 })); pipe(k, [[-.28, 0, 4.18], [-.28, 1.0, 4.18], [-.28, 1.03, 4.18], [-.1, 1.05, 4.22], [-.1, 1.17, 4.22]], .024, 'metal', 6); k.at(.1, .5, 4.02, () => box(k, .2, .96, .16, { b: .02 }))
  k.at(.62, .6, 3.55, () => box(k, .04, .56, .5, { b: .01 })); for (const z of [3.34, 3.76]) k.at(.62, .18, z, () => brick(k, .035, .34, .035))
  // the casting: a thick half ring that stands on the head
  k.at(0, .1, 4.5, () => { k.at(0, 0, 0, () => bar(k, [...Array.from({ length: 11 }, (_, i) => { const a = -.15 + i / 10 * (PI + .3); return [Math.cos(a) * .47, Math.sin(a) * .47 + .04] }), ...Array.from({ length: 9 }, (_, i) => { const a = PI + .05 - i / 8 * (PI + .1); return [Math.cos(a) * .26, Math.sin(a) * .22] })], 0, .22, { b: .03 })); for (const s of [1, -1]) k.at(s * .2, .36, .22, () => lz(k, [[.07, 0], [.07, .03], [0, .031]], { m: 'ink', n: 12 })) })
})
/** A railing along [x, y, z] points: posts h high, two thin bars. */
export function railing(k, P, h = .92, { bars = [1, .5], m = 'metal' } = {}) { for (const [x, y, z] of P) k.at(x, y + h / 2, z, () => brick(k, .045, h, .045, { m })); for (let i = 0; i + 1 < P.length; i++) for (const t of bars) beam(k, P[i].map((v, j) => v + (j === 1 ? h * t : 0)), P[i + 1].map((v, j) => v + (j === 1 ? h * t : 0)), .034, .034, { m, b: 0 }) }
/** What stands on the rear bogie of the K5, y = 0 on the rails, z as in the girder: the house for the generator with a roof to walk on, two exhaust pipes at the right, the crane that lifts the shells. */
export function k5House(k) {
  const a = -10.86, b = -14.54, c = (a + b) / 2, l = a - b
  k.at(0, 2.2, c, () => box(k, 2.24, .94, l, { b: .03 })); k.at(0, 1.5, c, () => box(k, 2.0, .5, l - .1, { b: .02 })); k.at(0, 2.73, c - .3, () => box(k, 2.56, .05, l + .66, { b: .01 }))
  for (const s of [1, -1]) {
    k.at(s * 1.02, 1.56, -12.2, () => { box(k, .06, .17, 2.1, { m: 'metal', b: .01 }); for (let i = 0; i < 9; i++) k.at(s * .032, 0, -.92 + i * .23, () => brick(k, .006, .11, .1, { m: 'ink' })) }); for (const z of [-11.55, -12.45, -13.35]) k.at(s * 1.125, 2.2, z, () => box(k, .02, .78, .84, { b: .006 })); for (const z of [-11.9, -12.8]) k.at(s * 1.15, 1.9, z, () => brick(k, .03, .03, .16, { m: 'metal' }))
    for (const z of [-14.02, -14.32]) k.at(s * 1.18, 2.12, z, () => { k.at(0, -.14, 0, () => k.lathe([[.1, 0], [.12, .04], [.12, .2], [.05, .24], [0, .24]], { m: 'frame', n: 12 })) }); k.at(s * 1.15, 2.32, -14.17, () => box(k, .1, .1, .6, { b: .012 }))
    railing(k, [-10.95, -12.35, -13.75, -15.1].map(z => [s * 1.2, 2.75, z]), .9, { bars: [1] })
  }
  railing(k, [[1.2, 2.75, -15.1], [0, 2.75, -15.1], [-1.2, 2.75, -15.1]], .9, { bars: [1] }); k.at(0, 1.95, -14.57, () => { box(k, 1.1, .9, .05, { b: .01 }); k.at(.4, 0, -.04, () => brick(k, .04, .16, .05, { m: 'metal' })) })
  // the pipes: a silencer below, a cover of mesh above it
  for (const [z, x, y] of [[-10.98, -1.24, 4.5], [-10.72, -1.05, 4.1]]) k.at(x, 0, z, () => plain(k, () => { k.at(0, 1.45, 0, () => k.lathe([[0, 0], [.13, .03], [.13, .97], [.06, 1.06]], { m: 'trim', n: 14 })); k.at(0, 2.5, 0, () => k.lathe([[.075, 0], [.075, y - 2.55], [.04, y - 2.52]], { m: 'frame', n: 12 })); pipe(k, [[0, y - .1, 0], [0, y + .14, 0], [0, y + .24, .05]], .04, 'metal', 8) }))
  // the crane: a box, a post, a winch with two drums, a boom, the hook with the frame for a shell
  k.at(0, 2.76, -14.38, () => {
    k.at(0, .21, 0, () => box(k, .6, .42, .6, { b: .03 })); k.at(0, .42, 0, () => k.lathe([[.2, 0], [.16, .06], [.16, .42], [.24, .5], [.24, .58], [0, .58]], { n: 18 })); k.at(0, 1.12, .1, () => { box(k, .36, .42, .74, { b: .04 }); lx(k, [[.05, -.5], [.05, .5]], { m: 'metal', n: 8 }); for (const s of [1, -1]) k.at(s * .3, .02, .5, () => lx(k, [[0, -.1], [.19, -.1], [.19, -.07], [.1, -.06], [.1, .06], [.19, .07], [.19, .1], [0, .1]], { m: 'metal', n: 16 })); k.at(-.5, 0, -.12, () => handWheel(k, .25), [0, 0, PI / 2]) })
    const A = [0, 1.18, .1], B = [0, 2.95, 1.78]; beam(k, A, B, .2, .24, { b: .02 }); k.at(...B, () => lx(k, [[0, -.13], [.14, -.13], [.14, .13], [0, .13]], { m: 'metal', n: 14 })); beam(k, [0, 1.5, .6], [0, 2.78, 1.84], .012, .012, { m: 'ink', b: 0 }); beam(k, [0, 2.9, 1.9], [0, 1.9, 1.9], .016, .016, { m: 'ink', b: 0 }); k.at(0, 1.68, 1.9, () => k.lathe([[0, 0], [.07, .05], [.085, .14], [.05, .24], [0, .26]], { m: 'metal', n: 12 }))
    for (const e of [1, -1]) { beam(k, [0, 1.7, 1.9], [0, 1.28, 1.9 + e * .5], .025, .025, { m: 'metal', b: 0 }); pipe(k, [[0, 1.28, 1.9 + e * .5], [0, 1.0, 1.9 + e * .55], [0, .62, 1.9 + e * .46]], .03, 'metal', 6) } for (const y of [1.24, .86]) beam(k, [0, y, 1.38], [0, y, 2.42], .04, .04, { m: 'metal', b: 0 })
  })
}
/** The table behind the breech with a shell and a charge on it, along Z; y = 0 is the deck. */
export const k5Tray = k => { for (const s of [1, -1]) { k.at(s * .2, .3, 0, () => box(k, .05, .09, 1.9, { b: .01 })); for (const z of [.75, -.75]) k.at(s * .2, .13, z, () => brick(k, .06, .27, .06)) } k.at(0, .46, -.1, () => plain(k, () => { lz(k, [[0, -.62], [.14, -.62], [.14, .05], [.13, .2], [.09, .42], [.03, .58], [0, .6]], { m: 'metal', n: 18 }); lz(k, [[.15, -.5], [.15, -.42]], { m: 'accent', n: 18 }) })) }
/** Where the K5 tilts: above the rails and behind the middle. */
export const K5 = [0, 3.37, -2.885]
/** The barrel of the K5 with its cradle around the trunnions, along +Z, 21.5 m long: three steps with a collar each, a long sleeve with two arms below that hold the recoil cylinders, a round breech with its block at the right. camo: dark patches. Returns the muzzle. */
export function k5Gun(k, { camo = false } = {}) {
  const Y = .12, way = [[5, .535], [5.86, .53], [9.5, .435], [9.56, .375], [12.76, .315], [12.82, .265], [18.3, .235], [18.5, .235]]
  k.at(0, Y, 0, () => {
    k.moving('recoil', [0, 0, 0], () => plain(k, () => {
      lz(k, [...way.map(([z, r]) => [r, z]), [.25, 18.52], [.25, 18.7], [.155, 18.7], [.145, 18.2], [0, 18.2]], { n: 28, hi: [9] }); const id = k.piece; for (const [z, r] of [[5.9, .545]]) lz(k, [[r - .04, z - .1], [r, z - .08], [r, z + .07], [r - .05, z + .09]], { n: 28, hi: [1] })
      lz(k, [[.157, 18.702], [0, 18.703]], { m: 'ink', n: 20 })
      if (camo) daub(k, along(way), [[17.7, .3, .85, .2], [16.1, 1.5, .8, .17], [14.2, -1.3, .9, .2], [13.75, .5, .6, .22], [11.6, 2.0, .8, .25], [10.9, -.7, .9, .3], [8.5, 1.2, .75, .35], [7.5, -1.6, 1.0, .36], [6.9, .5, .7, .34]], { id, h: .01, N: 18, rings: 3 })
      // the breech: a thick cylinder, a round hole with a step behind, the block and its housing at the right, a gear box on top
      const br = [[-2.72, .56], [.3, .56]]; lz(k, [[.2, -2.64], [.21, -2.74], [.5, -2.75], [.56, -2.7], [.56, .3], [.5, .34], [.5, .6]], { n: 32, hi: [2, 4] }); const ib = k.piece; lz(k, [[0, -2.64], [.2, -2.641]], { m: 'ink', n: 20 }); if (camo) daub(k, along(br), [[-1.9, .9, .6, .5], [-1.5, -1.1, .6, .4]], { id: ib, h: .01, N: 18, rings: 3 })
      for (const z of [-2.5, -.95]) lz(k, [[.555, z - .04], [.575, z - .03], [.575, z + .03], [.555, z + .04]], { n: 32 }); k.at(-.5, 0, -1.9, () => { box(k, .34, .56, .62, { b: .03 }); k.at(-.18, .05, .1, () => { box(k, .05, .3, .2, { m: 'metal', b: .012 }); pipe(k, [[-.03, .1, 0], [-.07, -.1, -.06], [-.06, -.3, -.1]], .025, 'metal', 7) }); k.at(-.01, .0, -.316, () => brick(k, .26, .44, .01, { m: 'ink' })) }); k.at(.2, .55, -1.95, () => k.at(0, 0, 0, () => { box(k, .34, .2, .8, { b: .025 }); k.at(.2, .02, -.25, () => lx(k, [[0, -.04], [.045, -.04], [.045, .08], [0, .085]], { m: 'metal', n: 12 })) }, [0, 0, -.35]))
    }))
    // the sleeve of the cradle: cover plates with a seam, a broad ring in front with an edge, another one behind it
    plain(k, () => { lz(k, [[.56, .5], [.64, .54], [.64, .84], [.6, .9], [.575, .92], [.575, 3.35], [.6, 3.37], [.6, 3.5], [.58, 3.52], [.58, 4.8], [.66, 4.83], [.66, 4.98], [.6, 5.02], [.57, 5.04]], { n: 34, hi: [1, 5, 9] }); const id = k.piece; if (camo) daub(k, () => .583, [[4.35, .3, .4, .4], [4.1, 1.1, .5, .4], [4.15, -1.6, .5, .45], [1.9, 1.6, .8, .5], [1.6, -.9, .6, .5]], { id, h: .008, N: 20, rings: 5 }) })
    for (const s of [1, -1]) { k.at(s * .575, .05, 2.1, () => box(k, .025, .05, 2.5, { b: .006 })); rivets(k, [s * .592, -.06, 1.0], [s * .592, -.06, 3.1], 7, [s, 0, 0], .018) } k.at(0, .585, 2.1, () => box(k, .22, .03, 2.5, { b: .008 }))
  })
  // two arms below with an opening in each, and the cylinders of the brake between them
  for (const s of [1, -1]) {
    panel(k, [[5.02, .12], [5.02, -.74], [2.6, -1.62], [2.6, -1.25], [3.28, .12], [3.66, .12], [3.52, -.62], [3.6, -.8], [3.78, -.82], [4.3, -.56], [4.52, -.3], [4.62, .12]].map(([z, y]) => [s * .62, y, z]), { out: [s, 0, 0], th: .1 })
    beam(k, [s * .56, -.72, 5.0], [s * .56, -1.6, 2.62], .26, .07, { b: .012 })
    k.at(s * .24, -1.12, 0, () => lz(k, [[0, -1.6], [.15, -1.58], [.15, 3.35], [.17, 3.37], [.17, 3.6], [.1, 3.64], [.06, 3.66], [.06, 3.85], [0, 3.87]], { n: 18, hi: [3] }))
    // the trunnions
    out(k, s, [[.3, .5], [.3, .66]], { n: 20 }); k.at(s * .53, .02, .22, () => box(k, .2, .62, 1.3, { b: .05 }))
  }
  // a cover with slats over the trunnions
  const dark = camo ? 'panel' : 'main'; k.at(0, Y, 0, () => { arc(k, [.57, .63], [-.72, .44], [-1.15, 1.15], { n: 12, m: dark }); for (const a of [-.95, -.6, -.25, .25, .6, .95]) k.at(Math.sin(a) * .64, Math.cos(a) * .64, -.14, () => box(k, .05, .03, .9, { m: 'metal', b: .006 }), [0, 0, -a]) })
  k.at(0, -.66, 4.86, () => box(k, 1.0, .1, .22, { b: .015 })); k.at(0, -1.12, 3.2, () => box(k, .96, .36, .14, { b: .02 }))
  return [0, Y, 18.7]
}
/** The two bearings of the K5 on the edge of its girder, y = 0 on the rails: a foot with sloping sides, a round boss with a dark hole, ribs that spread from it like a fan. */
export const k5Bearings = (k, m = 'main') => { const [, Y, Z] = K5; for (const s of [1, -1]) plain(k, () => {
  flank(k, s * .8, [[Z + .95, Y - .36], [Z + .9, Y - .24], [Z + .34, Y + .38], [Z - .34, Y + .38], [Z - .9, Y - .24], [Z - .95, Y - .36]], .22, { m, b: .02 }); k.at(s * .9, Y - .31, Z, () => box(k, .46, .1, 1.94, { m, b: .015 }))
  for (const e of [1, -1]) beam(k, [s * .98, Y - .26, Z + e * .9], [s * .98, Y + .36, Z + e * .33], .3, .07, { m, b: .012 }); k.at(s * .98, Y + .38, Z, () => box(k, .32, .07, .74, { m, b: .012 }))
  for (const a of [-1.15, -.6, 0, .6, 1.15]) beam(k, [s * .96, Y - .22 * Math.cos(a), Z + .22 * Math.sin(a)], [s * .96, Y - .27, Z + .27 * Math.tan(a)], .2, .05, { m: 'metal', b: .01 })
  k.at(0, Y + .06, Z, () => { out(k, s, [[.27, .8], [.27, 1.15], [.25, 1.17], [.17, 1.17], [.16, 1.05]], { m, n: 24, hi: [1, 3] }); out(k, s, [[.165, 1.06], [0, 1.061]], { m: 'ink', n: 18 }) })
}) }

// 28 cm K5 (E) "Leopold", which shelled the beach-head of Anzio in spring 1944: a barrel as long as the whole car, in three steps, over a smooth box girder with a belly, two bogies with six axles each that stand out in front and behind, a house for the generator at the back with a crane on its roof, all on a short piece of track.
models['de-k5-railway'] = {
  family: 'de-k5', real: true, paint: { ...DE, panel: '#4d4f52', trim: '#5c4636' }, paints: { dak: SAND },
  build(rig, u) {
    const painted2 = u.army !== 'dak', none = { m: 'panel', grain: 1e3, f: () => -1 }, camo = painted2 ? [none, none, none, { ...patches({ size: 2.7, cover: .44, seed: 11, long: 1.3, m: 'panel' }), grain: .8 }] : [], UP = .3
    rig.add('body', null, k => { real(k, () => { railTrack(k, -16.4, 16.4); k.at(0, RAIL, 0, () => coat(k, { camo }, () => {
      k.at(0, 0, 10.1, () => { sixAxleBogie(k, { two: painted2 }); k5Stand(k) }); k.at(0, 0, -10.22, () => sixAxleBogie(k, { two: painted2 }), [0, PI, 0])
      k5Girder(k, { name: 'Leopold', camo: painted2 }); k5House(k); k.at(0, 2.72, -7.9, () => k5Tray(k))
      for (const s of [1, -1]) railing(k, [[-5.2, 2.93], [-7.28, 2.7], [-8.9, 2.69], [-10.5, 2.68]].map(([z, y]) => [s * 1.16, y, z]), .9, { bars: [1] })
      // the front pintle turns the whole gun a little to each side: a drum across the bogie; a plain turntable behind
      k.at(0, 1.33, 10.05, () => { lx(k, [[0, -1.16], [.2, -1.16], [.27, -1.12], [.27, 1.12], [.2, 1.16], [0, 1.16]], { n: 24, hi: [2] }); for (const s of [1, -1]) k.at(0, 0, 0, () => out(k, s, [[.09, 1.15], [.09, 1.2], [0, 1.21]], { m: 'metal', n: 12 })); box(k, 1.5, .36, .9, { b: .02 }) }); k.at(0, 1.24, -10.22, () => k.lathe([[.85, 0], [.85, .16], [.7, .2], [0, .2]], { n: 30 }))
      // trunnion bearings
      k5Bearings(k, painted2 ? 'panel' : 'main')
    }))
    }) })
    const g = rig.add('main', rig.node(null, [0, (K5[1] + RAIL) * M, K5[2] * M], [-UP, 0, 0]), k => real(k, () => coat(k, { camo, off: [0, 5, 2] }, () => { k5Gun(k, { camo: painted2 }) })))
    rig.main = { ...g, mouth: [[0, .12 * M, 18.7 * M]] }
    return {}
  },
}
