// Heavy German guns on wheels, ready to fire, with nobody behind them, and the heavy mortar with two men. All in metres inside real(): +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { cross, lerp, sub, unit } from '../../forms.js'
import { begin, coat, patches } from './armour.js'
import { M, beam, bent, box, brick, gunTube, handWheel, panel, pipe, plain, put, real, rivets, roll } from './rolling.js'
import { bar, face, flank, round } from './uk-gun-17pdr.js'
import { figure, landser, spare } from './de-grw-34.js'
import { bomb120 } from './su-mortar.js'

export const models = {}
const PI = Math.PI
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const GREY = { ...DE, main: '#747e86', frame: '#3b3e41', trim: '#8a6a48', panel: '#5c666e', metal: '#a3a5a4' }
const SAND = { main: '#c9ae7c', panel: '#a8935f', frame: '#454037' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', m: 'main', n: 20, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', m: 'main', n: 18, ...o }), ly = (k, prof, o) => k.lathe(prof, { m: 'main', n: 16, ...o })
/** A turned part along X that starts at the side s (1 = left) of x = 0 and grows outwards. */
const out = (k, s, prof, o) => k.at(0, 0, 0, () => lx(k, prof, o), [0, 0, 0], [s, 1, 1])
/** The points t of the way from a to b. */
const between = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
/** A turned part from a to b: its profile [[radius, along]...] in metres from a; along may also count back from b when it is given as [radius, along, 1]. */
const turned = (k, a, b, prof, o) => { const d = sub(b, a), l = Math.hypot(...d); put(k, a, d, () => ly(k, prof.map(([r, y, end]) => [r, end ? l + y : y]), o)) }
/** A rod from a to b, r thick. */
const rod = (k, a, b, r, o) => turned(k, a, b, [[0, 0], [r, 0], [r, 0, 1], [0, 0, 1]], { n: 10, ...o })

// ================================================================ wheels
/** Solid rubber for a gun wheel: its profile across with n grooves, from the radius ri to r, half the width h. */
function rubber(k, r, ri, h, n, o) {
  const p = [[ri, -h * .84], [r * .965, -h], [r, -h * .84]], g = h * .05
  for (let i = 0; i < n; i++) { const x = lerp(-h, h, (i + 1) / (n + 1)); p.push([r, x - g * 1.6], [r - h * .17, x - g], [r - h * .17, x + g], [r, x + g * 1.6]) }
  p.push([r, h * .84], [r * .965, h], [ri, h * .84]); lx(k, p, { m: 'rubber', n: 48, ...o })
}
/** The pressed or cast disc of a wheel between the radii q of rings, with N holes: wide(q) is half the angle a hole takes at the radius q, x(q) how far the disc stands out. A raised lip follows each hole. Seen from both sides. */
function webbed(k, rings, N, wide, x, { from = 0, back = .03, m = 'main' } = {}) {
  const at = (q, a, d = 0) => [x(q) - d, Math.cos(a) * q, Math.sin(a) * q], S = PI / N
  for (const [d, t] of [[1, 0], [-1, back]]) k.one(() => {
    begin(k, m)
    for (let i = 0; i < N; i++) for (const s of [1, -1]) for (let j = 0; j + 1 < rings.length; j++) {
      const [p, q] = [rings[j], rings[j + 1]], c = from + i * 2 * S, e = u => c + s * Math.max(wide(u), 0), f = c + s * S, mid = u => lerp(wide(u), S, .5), n = [d, 0, 0]
      if (wide(p) <= 0 && wide(q) <= 0) { face(k, at(p, c, t), at(p, c + s * S / 2, t), at(q, c + s * S / 2, t), at(q, c, t), n); face(k, at(p, c + s * S / 2, t), at(p, f, t), at(q, f, t), at(q, c + s * S / 2, t), n) }
      else { const g = u => c + s * mid(Math.max(u, 0)); face(k, at(p, e(p), t), at(p, g(p), t), at(q, g(q), t), at(q, e(q), t), n); face(k, at(p, g(p), t), at(p, f, t), at(q, f, t), at(q, g(q), t), n) }
      if (d > 0 && (wide(p) > 0 || wide(q) > 0)) { const a = at(p, e(p)), b = at(q, e(q)), v = [0, -Math.sin(c) * -s, Math.cos(c) * -s]; face(k, a, b, at(q, e(q), back), at(p, e(p), back), v) }
    }
  })
}
/** An arm of a pressed wheel: stations [radius, half its width, height] along the angle c, round across, lying on the disc x(q). */
function arm(k, c, st, x, N = 8) {
  const P = st.map(([q, w, h]) => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N - .5) * PI, b = x(q) - .004, z = Math.sin(t) * w; return { p: [b + (h - b) * Math.cos(t) ** .75, Math.cos(c) * q - Math.sin(c) * z, Math.sin(c) * q + Math.cos(c) * z], n: [Math.cos(t), -Math.sin(c) * Math.sin(t) * .9, Math.cos(c) * Math.sin(t) * .9] } }))
  begin(k, 'main'); for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < N; j++) { const Q = [P[i][j], P[i][j + 1], P[i + 1][j + 1], P[i + 1][j]]; face(k, ...Q.map(v => v.p), [0, 1, 2].map(i2 => Q[0].n[i2] + Q[1].n[i2]), Q.map(v => unit(v.n))) }
}
/** Bolt heads in a circle on a wheel's face at x. */
const ringBolts = (k, n, R, x, r, { m = 'main', from = 0, h = r * .9 } = {}) => k.one(() => { for (let i = 0; i < n; i++) { const a = from + i / n * PI * 2; k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [r * .9, h], [0, h * 1.1]], { n: 6, m })) } })

// ================================================================ the heavy infantry gun
/** The cast wheel of the sIG 33: rubber with four grooves, a rim with ten bolts, five high arms that run out of the hub and five low ribs between them, ten pear-shaped holes, a long hub with a nut and a towing ring. */
const castStar = (k, R, W, grooves = 4, n = 48) => real(k, () => {
  const r = R / M, h = W / M / 2, x = q => lerp(-.012, .004, Math.min(1, Math.max(0, (q / r - .3) / .45)))
  rubber(k, r, r * .81, h, grooves, { n })
  lx(k, [[r * .74, -h * .5], [r * .8, -h * .9], [r * .815, -h * .8]], { n: 40 }); lx(k, [[r * .74, h * .05], [r * .745, h * .62], [r * .8, h * .72], [r * .815, h * .84]].reverse(), { n: 40, hi: [0, 1] })
  const wide = q => { const t = q / r; return t < .49 || t > .715 ? 0 : t < .53 ? .05 : .16 - .03 * (t - .53) / .18 - (t > .68 ? .05 : 0) + .1 * (t - .53) / .18 - .07 * (1 - Math.min(1, (t - .53) / .12)) }
  webbed(k, [.2, .36, .485, .5, .53, .6, .66, .69, .712, .72, .75].map(q => q * r), 10, wide, x, { from: PI / 10 })
  for (let i = 0; i < 5; i++) { const c = i * PI * .4; k.one(() => arm(k, c, [[.12, .088, .1], [.25, .07, .092], [.45, .062, .07], [.66, .056, .048], [.745, .05, .03]].map(([q, w, z]) => [q * r, w, z]), x)); k.one(() => arm(k, c + PI / 5, [[.28, .02, .0], [.4, .05, .022], [.6, .044, .026], [.745, .034, .02]].map(([q, w, z]) => [q * r, w, z]), x, 6)) }
  k.at(0, 0, 0, () => {
    lx(k, [[.15, -.01], [.14, .05], [.115, .092], [.09, .108], [.078, .11], [.078, .125], [.07, .135], [0, .135]], { n: 28, hi: [4, 5], soft: false }); lx(k, [[.055, .13], [.055, .165], [.046, .172], [0, .172]], { n: 20, hi: [1] }); lx(k, [[.042, .17], [.042, .2], [.034, .206], [0, .206]], { n: 6 }); lx(k, [[.024, .2], [.024, .222], [0, .225]], { n: 8, m: 'metal' })
  }, [0, 0, 0], r > .6 ? 1.25 : 1)
  lx(k, [[.1, -.07], [.13, -.05], [.14, -.03]], { n: 24 }); ringBolts(k, 10, r * .775, h * .68, .0135, { from: PI / 10 })
})
/** What the gun stands on, drawn level and then leant back around the axle until its tail lies on the ground. */
const AX = .55, LEAN = -.052, TR = [1.06, -.25]
export function sigCarriage(k) {
  const T = [[.02, .52], [.03, .8], [-.06, .93], [-.5, .87], [-1.5, .6], [-2.2, .4], [-2.66, .37], [-2.72, .3], [-2.72, .17], [-2.2, .18], [-1.2, .33], [-.45, .4]], top = z => { for (let i = 2; i < 6; i++) if (z <= T[i][0] && z >= T[i + 1][0]) return lerp(T[i][1], T[i + 1][1], (T[i][0] - z) / (T[i][0] - T[i + 1][0])); return .4 }, low = z => (z > -.45 ? .4 : z > -1.2 ? lerp(.4, .33, (-.45 - z) / .75) : lerp(.33, .18, Math.min(1, (-1.2 - z)))), X = .262
  k.mirror(s => {
    // a side plate, its flange with rivets above, an angle along its foot, the braces between
    flank(k, X, T, .016, { b: 0 }); for (let i = 2; i < 6; i++) { beam(k, [X + .012, T[i][1], T[i][0]], [X + .012, T[i + 1][1], T[i + 1][0]], .075, .014, { b: 0 }); if (i > 2 && i < 5) rivets(k, [X + .02, T[i][1] + .008, T[i][0] - .06], [X + .02, T[i + 1][1] + .008, T[i + 1][0] + .06], i === 3 ? 11 : 8, [0, 1, .27], .009) }
    for (const [a, b] of [[[.4, -.45], [.33, -1.2]], [[.33, -1.2], [.18, -2.2]]]) beam(k, [X + .022, a[0] + .01, a[1]], [X + .022, b[0] + .01, b[1]], .045, .014, { b: 0 })
    for (const [z0, z1] of [[-.62, -.62], [-.95, -.72], [-.95, -1.18], [-1.62, -1.3], [-1.62, -1.86], [-2.14, -1.98]]) beam(k, [X + .016, top(z1) - .02, z1], [X + .016, low(z0) + .02, z0], .02, .035, { b: 0, up: [0, .3, 1] })
    // the trunnion bearing: a bracket with two walls on the plate, a cap with a hinge behind
    for (const x of [.235, .315]) flank(k, x, [[-.02, .84], [-.1, 1.0], [TR[1] + .085, 1.1], [TR[1] + .05, 1.145], [TR[1] - .05, 1.145], [TR[1] - .1, 1.09], [-.42, .96], [-.5, .84], [-.44, .66], [-.3, .58]], .016, { b: .003 }); k.at(.335, TR[0], TR[1], () => { lx(k, [[.075, -.02], [.075, .012], [.06, .02], [.045, .02], [.045, .008], [0, .008]], { n: 22, hi: [1] }) }); k.at(.275, 1.06, TR[1] - .12, () => { box(k, .07, .13, .05, { b: .01 }); k.at(-.045, .03, -.02, () => k.rod(.014, .09, { axis: 'x', m: 'metal', n: 8 })) })
    // the spring that holds the barrel up: a tube beside the trail in its saddle, a rod forward to the bent lever
    const a = [.365, .74, -.5], b = [.365, .41, -1.62]; turned(k, a, b, [[0, -.02], [.05, -.02], [.066, .0], [.066, .05], [.058, .06], [.058, -.1, 1], [.066, -.095, 1], [.066, -.01, 1], [.05, 0, 1], [0, 0, 1]], { n: 18, hi: [1] }); turned(k, b, between(a, b, 1.05), [[.036, -.01], [.036, 0, 1], [.028, .008, 1], [0, .008, 1]], { n: 6, m: 'metal' }); turned(k, between(a, b, -.16), a, [[0, 0], [.02, 0], [.024, .02], [.024, 0, 1]], { n: 10, m: 'metal' }); pipe(k, [between(a, b, -.15), [.37, .9, -.2], [.35, 1.02, -.2]], .024, 'main', 8)
    // the hook further back, the bar to lift by
    k.at(.352, .44, -1.93, () => { k.one(() => { const P = [[-.066, .078], ...round([0, 0], .06, -PI * .2, PI * .68, 9)]; P.forEach((p, i) => { if (i) beam(k, [...P[i - 1], 0], [...p, 0], .09, .013, { up: [p[0], p[1], 0], b: 0 }) }) }) }, [-.265, 0, 0])
    pipe(k, [[.28, .26, -1.72], [.38, .24, -1.72], [.385, .2, -1.95], [.28, .22, -1.95]], .014, 'main', 7)
    // the tail: a long grip on the lid, the end of the cross bar
    pipe(k, [[.215, .38, -2.06], [.215, .46, -2.09], [.215, .475, -2.16], [.215, .45, -2.5], [.215, .43, -2.56], [.215, .36, -2.58]], .015, 'main', 7); k.at(.27, .26, -2.5, () => out(k, 1, [[.05, 0], [.05, .015], [.034, .02], [.034, .05], [0, .052]], { n: 14 }))
  })
  // plates across: the front wall, a floor in two steps, the saddle on top, the wall before the tail, the lid of the box with its crossed ribs
  panel(k, [[X, .52, .02], [X, .9, .0], [-X, .9, .0], [-X, .52, .02]], { out: [0, 0, 1], th: .014 }); rivets(k, [-X + .03, .87, .006], [X - .03, .87, .006], 7, [0, 0, 1], .01)
  panel(k, [[X, .41, -.45], [X, .34, -1.2], [-X, .34, -1.2], [-X, .41, -.45]], { out: [0, -1, 0], th: .012 }); panel(k, [[X, .34, -1.2], [X, .19, -2.2], [-X, .19, -2.2], [-X, .34, -1.2]], { out: [0, -1, 0], th: .012 }); panel(k, [[X, .53, .0], [X, .41, -.45], [-X, .41, -.45], [-X, .53, .0]], { out: [0, -1, 0], th: .012 })
  k.at(0, .675, -1.24, () => { box(k, .86, .016, .2, { b: .004 }); const arch = [...round([.365, -.155], .068, PI * .52, -PI * .52, 9)], half = [[0, -.008], [.445, -.008], [.445, -.19], [.425, -.2], ...arch, [.29, -.16], [.275, -.045], [0, -.045]]; for (const z of [-.096, .086]) for (const s of [1, -1]) k.at(0, 0, 0, () => bar(k, half, z, z + .01, { b: 0 }), [0, 0, 0], [s, 1, 1]) }, [-.265, 0, 0]); rivets(k, [-.24, .688, -1.22], [.24, .688, -1.22], 8, [0, 1, .27], .01)
  panel(k, [[X, top(-1.3) - .02, -1.3], [X, .33, -1.36], [-X, .33, -1.36], [-X, top(-1.3) - .02, -1.3]], { out: [0, 0, -1], th: .012 }); beam(k, [X - .03, .55, -1.33], [-X + .03, .36, -1.375], .03, .014, { b: 0, up: [0, 0, 1] })
  const L = [[-1.66, .557], [-2.05, .452]], y = z => lerp(L[0][1], L[1][1], (L[0][0] - z) / .39); panel(k, [[X - .015, L[0][1], L[0][0]], [X - .015, L[1][1], L[1][0]], [-X + .015, L[1][1], L[1][0]], [-X + .015, L[0][1], L[0][0]]], { out: [0, 1, .27], th: .014, hi: [0] }); for (const s of [1, -1]) beam(k, [s * .2, y(-1.7) + .004, -1.7], [-s * .2, y(-2.01) + .004, -2.01], .03, .008, { b: 0 }); k.at(0, .5, -1.65, () => panel(k, [[X, .05, 0], [X, -.26, 0], [-X, -.26, 0], [-X, .05, 0]], { out: [0, 0, 1], th: .012 }))
  // the closed tail, its catch and number plate, the lug with its pin, the spade
  box3(k, [[X + .056, .433, -2.07], [X + .056, .402, -2.63]], .02); k.at(0, .424, -2.36, () => box(k, .2, .014, .2, { b: .003 }), [-.055, 0, 0]); k.at(0, .42, -2.5, () => { k.at(-.07, .01, 0, () => lx(k, [[0, 0], [.016, 0], [.016, .14], [0, .14]], { n: 8, m: 'metal' })); k.at(0, .012, .03, () => box(k, .05, .03, .08, { b: .006 })) })
  panel(k, [[X + .01, .39, -2.62], [X + .01, .3, -2.73], [-X - .01, .3, -2.73], [-X - .01, .39, -2.62]], { out: [0, .6, -1], th: .014, hi: [1] }); panel(k, [[X + .01, .3, -2.73], [X + .01, .16, -2.73], [-X - .01, .16, -2.73], [-X - .01, .3, -2.73]], { out: [0, 0, -1], th: .014 })
  for (const v of [.3, .21]) k.at(0, v, -2.81, () => { k.loft([{ y: -.014, p: [[-.07, .08], [.07, .08], [.05, -.05], [.03, -.075], [-.03, -.075], [-.05, -.05]] }, { y: .014, p: [[-.07, .08], [.07, .08], [.05, -.05], [.03, -.075], [-.03, -.075], [-.05, -.05]], hi: true }], {}) }); k.at(0, 0, -2.835, () => ly(k, [[.018, .18], [.018, .33], [.03, .335], [.03, .35], [0, .352]], { n: 10, m: 'metal' })); pipe(k, [[0, .35, -2.835], [.04, .39, -2.82], [.1, .38, -2.77]], .009, 'metal', 5)
  bent(k, [[-2.42, .17], [-2.66, .12], [-2.78, .0], [-2.8, -.03]], -.37, .37, .018, { hi: [2] }); k.mirror(() => { flank(k, .3, [[-2.3, .2], [-2.5, .26], [-2.72, .24], [-2.77, .02], [-2.64, .1], [-2.42, .15]], .014, { b: .002 }); k.at(.36, .1, -2.62, () => k.at(0, 0, 0, () => brick(k, .03, .05, .26), [-.45, 0, 0])) })
}
/** A flat deck: two corners of its left edge [x, y, z], mirrored to the right, th thick. */
const box3 = (k, [a, b], th) => panel(k, [a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]]], { out: [0, 1, 0], th, hi: [0, 2] })
/** The axle with its springs, the brakes, the shield of two narrow leaves, and what the gunners turn. */
export function sigFront(k) {
  k.at(-.84, AX, 0, () => lx(k, [[0, 0], [.05, 0], [.05, 1.68], [0, 1.68]], { n: 14 })); k.at(0, AX, -.02, () => box(k, .62, .17, .2, { b: .03 }))
  k.mirror(s => {
    k.at(.35, AX, 0, () => lx(k, [[.06, 0], [.085, .015], [.085, .15], [.07, .165], [.07, .3], [.09, .31], [.09, .36], [.05, .375]], { n: 20, hi: [1, 2, 6] })); k.at(.68, AX, 0, () => { lx(k, [[.05, 0], [.17, .0], [.18, .01], [.18, .085], [.165, .09], [0, .09]], { n: 28, hi: [2, 3] }); ringBolts(k, 6, .12, -.002, .013) })
    // the lever of the brake on the axle
    beam(k, [.62, AX + .02, -.06], [.62, AX + .2, -.16], .03, .035); k.at(.58, AX + .2, -.16, () => k.rod(.016, .1, { axis: 'x', m: 'metal', n: 8 })); pipe(k, [[.6, AX + .2, -.16], [.5, AX + .1, -.34], [.3, AX + .02, -.45]], .011, 'metal', 5)
  })
  // the shield leans back; each leaf has a wavy outer edge, a bar with a hinge on top and a lip bolted on below; the left one a long window for the sight
  const z = y => .635 - (y - .96) * .44, P = (x, y, h = 0) => [x, y + h * .403, z(y) + h * .915], N = unit([0, .44, 1]), edge = [[.52, .52], [.52, 1.14], [.506, 1.28], [.486, 1.4], [.49, 1.48], [.512, 1.57], [.524, 1.64], [.512, 1.69], [.48, 1.712], [.425, 1.715]]
  k.mirror(s => {
    const E = edge.map(([x, y]) => P(x, y)), o = { out: N, th: .011 }
    if (s > 0) k.one(() => { panel(k, [P(.185, .52), ...E.slice(0, 2), P(.515, 1.2), P(.3, 1.2), P(.185, 1.2)], o); panel(k, [P(.42, 1.2), P(.515, 1.2), ...E.slice(2), P(.41, 1.715), P(.41, 1.63)], { ...o, hi: [5, 6, 7, 8] }); panel(k, [P(.185, 1.2), P(.3, 1.2), P(.255, 1.63), P(.255, 1.715), P(.185, 1.72)], o); panel(k, [P(.255, 1.63), P(.41, 1.63), P(.41, 1.715), P(.255, 1.715)], { ...o, hi: [2] }) })
    else panel(k, [P(.185, .52), ...E, P(.185, 1.72)], { ...o, hi: [6, 7, 8, 9, 10] })
    for (const y of [1.68, 1.72]) beam(k, P(.19, y, -.02), P(.44, y, -.02), .022, y > 1.7 ? .026 : .012, { b: 0 }); k.at(...P(.2, 1.735, -.005), () => k.rod(.011, .23, { axis: 'x', m: 'main', n: 6 })); beam(k, P(.186, .56, -.018), P(.186, 1.66, -.018), .022, .02, { b: 0, up: N })
    panel(k, [P(.19, .56, .012), P(.515, .56, .012), P(.515, .48, .012), P(.19, .48, .012)], o); rivets(k, P(.215, .54, .013), P(.49, .54, .013), 6, N, .01); rivets(k, P(.205, .64, .001), P(.205, 1.66, .001), 9, N, .0085)
    rivets(k, P(.34, 1.67, .001), P(.48, 1.67, .001), 4, N, .011); for (const y of [1.44, 1.51]) rivets(k, P(.44, y, .001), P(s > 0 ? .47 : .36, y, .001), s > 0 ? 1 : 2, N, .012); for (const y of [.7, 1.12]) put(k, P(.43, y, .006), N, () => { box(k, .06, .014, .05, { b: .003 }); k.at(0, .018, .01, () => box(k, .03, .03, .016, { b: .003 })) })
    // behind: two stays from a plate each down to one foot on the cheek
    for (const x of [.245, .45]) { put(k, P(x, 1.56, -.013), N.map(v => -v), () => { box(k, .07, .012, .06, { b: .002 }); k.one(() => { for (const a of [-.025, .025]) for (const b of [-.02, .02]) k.at(a, .006, b, () => ly(k, [[.007, 0], [0, .006]], { n: 5 })) }) }); pipe(k, [P(x, 1.55, -.02), P(x, 1.5, -.07), [lerp(x, .39, .72), 1.03, .04], [lerp(x, .39, .8), .93, -.02]], .019, 'main', 8) } k.at(.375, .91, -.04, () => box(k, .12, .06, .1, { b: .012 })); k.at(.31, .9, -.04, () => k.rod(.022, .16, { axis: 'x', m: 'metal', n: 10 }))
    // a round tin for the left gunner, a tall one on the right leaf
    if (s > 0) k.at(...P(.4, 1.12, -.075), () => { ly(k, [[0, -.07], [.055, -.07], [.06, -.06], [.06, .05], [.064, .052], [.064, .068], [.05, .076], [0, .078]], { n: 18, hi: [4, 5] }) }, [-.1, 0, 0]); else k.at(...P(.35, 1.45, -.085), () => { ly(k, [[0, -.13], [.05, -.13], [.055, -.12], [.055, .1], [.06, .102], [.06, .135], [.045, .143], [0, .143]], { n: 18, hi: [4, 5] }) }, [-.41, 0, 0])
  })
  // left: the drum with the ranges, the sight on its post, the lever that sets the angle, the star that shifts the gun sideways
  k.at(.36, 1.06, -.12, () => {
    lx(k, [[0, 0], [.05, 0], [.05, .05], [.1, .052], [.104, .06], [.104, .135], [.096, .142], [.07, .142], [.064, .12], [0, .12]], { n: 26, hi: [4, 5] }); k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(.121, Math.cos(a) * .038, Math.sin(a) * .038, () => lx(k, [[.009, 0], [0, .008]], { n: 6, m: 'metal' })) } })
    k.at(.05, .0, -.13, () => { ly(k, [[0, -.17], [.028, -.17], [.03, -.16], [.03, -.09], [.045, -.08], [.05, -.06], [.05, .0], [.04, .015], [.03, .02], [.03, .07], [.045, .075], [.045, .12], [.034, .13], [.03, .14]], { n: 16, hi: [6, 10] }); beam(k, [0, .0, 0], [0, .0, .13], .05, .05); k.at(.045, -.02, 0, () => lx(k, [[.045, 0], [.05, .006], [.05, .03], [.04, .035], [0, .035]], { n: 16, hi: [1, 2] })); k.at(.02, .1, -.045, () => lz(k, [[0, -.05], [.02, -.05], [.02, -.01], [.012, 0]], { n: 10, m: 'metal' }))
      k.at(0, .14, 0, () => { ly(k, [[.032, 0], [.034, .02], [.034, .08], [.024, .1], [.022, .2], [.03, .21], [.03, .25], [.02, .27], [0, .272]], { m: 'frame', n: 14, hi: [2, 5] }); k.at(0, .23, .02, () => lz(k, [[.018, 0], [.022, .018], [0, .02]], { n: 10, m: 'glass' })); k.at(0, .06, -.02, () => lz(k, [[0, -.08], [.018, -.08], [.014, -.045], [.014, 0]], { n: 10, m: 'frame' })) }) })
  }); k.at(.3, .93, -.5, () => { ly(k, [[0, -.05], [.026, -.05], [.026, .04], [.02, .05], [.016, .16], [0, .165]], { n: 10 }); k.at(0, .0, 0, () => box(k, .07, .05, .06, { b: .01 })) })
  k.at(.31, .53, -.62, () => { lx(k, [[.03, -.04], [.03, .03], [.022, .036], [0, .036]], { n: 12, m: 'metal' }); k.at(.03, 0, 0, () => { for (const a of [.35, .35 + PI / 2]) k.at(0, 0, 0, () => k.loft([-.15, -.12, -.03, .03, .12, .15].map((y, i) => ({ y, p: [[-.009, [-.01, -.02, -.014, -.014, -.02, -.01][i]], [.009, [-.01, -.02, -.014, -.014, -.02, -.01][i]], [.009, [.01, .02, .014, .014, .02, .01][i]], [-.009, [.01, .02, .014, .014, .02, .01][i]]] })), {}), [a, 0, 0]) }) })
  // right: the large wheel that raises the barrel, on its shaft
  k.at(-.3, .56, -.5, () => { lx(k, [[0, -.17], [.02, -.17], [.02, 0]], { n: 10, m: 'metal' }); k.at(-.0, 0, 0, () => box(k, .1, .11, .11, { b: .02 })) }); put(k, [-.47, .56, -.5], [-1, 0, 0], () => handWheel(k, .15, 'main', 4))
}
/** The barrel with its breech, and the trough below it that does not jump back. y = 0, z = 0: the trunnions; the bore lies UP above them. Returns where the muzzle is. */
export function sigBarrel(k, { tip = 1.99, UP = .17 } = {}) {
  const S = [[-.155, -.045], [-.155, -.005], [-.135, .02], [.135, .02], [.155, -.005], [.155, -.045], [.1, -.14], [-.1, -.14]], L = tip - .1
  // the trough, its lid of cast steel in front with two clips and a nut, the rails, the slides with five bolts each that hold the barrel, the riveted foot of the trunnions
  k.at(0, UP - .165, 0, () => {
    bar(k, S, -.12, L - .16, { b: .004 }); const E = [[-.172, -.06], [-.172, .005], [-.13, .04], [.13, .04], [.172, .005], [.172, -.06], [.115, -.158], [-.115, -.158]]; bar(k, E, L - .17, L + .03, { b: .008 }); bar(k, E.map(([x, y]) => [x * .96, y * .96]), L + .028, L + .06, { b: .02 })
    k.at(-.02, -.02, L + .058, () => lz(k, [[.018, 0], [.018, .014], [.008, .018], [0, .018]], { n: 6, m: 'metal' }))
    for (const s of [1, -1]) {
      k.at(s * .12, .032, (L - .1) / 2, () => box(k, .05, .03, L - .18, { b: .004 })); k.at(s * .168, .012, L - .155, () => { box(k, .03, .11, .035, { b: .006 }); k.at(0, .055, .0, () => k.at(-.014, 0, 0, () => k.rod(.016, .03, { axis: 'x', m: 'metal', n: 8 }))); pipe(k, [[.01, .05, 0], [.014, .0, .03], [.006, -.05, .05]], .008, 'metal', 5) })
      k.at(s * .135, .058, L - .26, () => lz(k, [[0, -.17], [.024, -.17], [.024, -.005], [.034, .0], [.034, .025], [.02, .035], [0, .035]], { n: 12, hi: [3, 4] }))
      k.at(s * .128, .05, L - .62, () => { box(k, .075, .05, .42, { b: .006 }); k.at(-s * .01, .04, -.005, () => { const T = [[.05, -.03], [.05, .0], [.02, .036], [-.05, .036], [-.05, -.03]]; k.at(0, 0, 0, () => k.at(0, 0, 0, () => bar(k, T, -.17, .17, { b: .004 }), [0, 0, 0], [s, 1, 1])); k.one(() => { for (let i = 0; i < 5; i++) put(k, [s * .032, .018, -.132 + i * .066], [s * .77, .64, 0], () => ly(k, [[.025, -.004], [.025, .008], [.014, .012], [.014, .018], [0, .019]], { n: 10 })) }) }) })
      rivets(k, [s * .157, -.027, .24], [s * .157, -.027, L - .3], 10, [s, 0, 0], .008)
      flank(k, s * .2, [[-.1, -.06], [-.07, .05], [-.04, .075], [.06, .075], [.16, .03], [.36, .0], [.36, -.1], [.05, -.12]], .055, { b: .006 })
    }
  })
  for (const s of [1, -1]) out(k, s, [[.045, .2], [.045, .3], [0, .3]], { n: 16 })
  const q = k.moving('recoil', [0, 0, 0], () => k.at(0, UP, 0, () => {
    // the tube: a thick ring before the breech, two soft steps, a plain muzzle with the grooves of its rifling
    gunTube(k, [[.34, .138], [.64, .138], [.655, .128], [.67, .124], [1.18, .12], [1.19, .117], [1.53, .115], [1.535, .111], [tip - .012, .11], [tip, .104]], { bore: .0752, n: 28 }); k.one(() => { begin(k, 'ink'); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, e = .05, r = .0748, p = (b, z) => [Math.cos(b) * r, Math.sin(b) * r, z]; face(k, p(a - e, tip - .004), p(a + e, tip - .004), p(a + e, tip - .2), p(a - e, tip - .2), [-Math.cos(a), -Math.sin(a), 0]) } })
    // the breech: a block with sloping shoulders and a lid that stands out behind, in it a round bay for the shell; the closed wedge with its two holes and the lever at the right
    const B = [[-.185, -.15], [-.185, .07], [-.125, .155], [.125, .155], [.185, .07], [.185, -.15]]; bar(k, B, .1, .5, { b: .012 }); bar(k, [[-.187, .06], [-.187, .1], [-.128, .165], [.128, .165], [.187, .1], [.187, .06]], .02, .2, { b: .008 }); for (const s of [1, -1]) bar(k, [[s * .187, -.17], [s * .187, .07], [s * .125, .07], [s * .105, .02], [s * .1, -.06], [s * .125, -.17]].slice(...(s > 0 ? [0] : [0])), .02, .11, { b: .004 })
    k.at(0, 0, .098, () => { lz(k, [[0, -.001], [.105, 0]].reverse(), { n: 26, m: 'metal' }); k.at(0, 0, -.001, () => lz(k, [[0, -.02], [.014, -.02], [.014, -.008], [.03, -.006], [.034, 0]], { n: 14, m: 'frame' })) }); for (const x of [-.045, .055]) k.at(x, .066, .03, () => box(k, .05, .03, .02, { b: .006 }))
    k.at(-.19, .0, .22, () => { box(k, .03, .15, .17, { m: 'metal', b: .006 }); k.at(-.02, .03, -.02, () => { lx(k, [[0, -.02], [.028, -.02], [.028, 0]], { n: 12, m: 'metal' }); pipe(k, [[-.02, 0, 0], [-.03, .07, -.01], [-.03, .14, -.02]], .012, 'metal', 6); k.at(-.03, .14, -.02, () => ly(k, [[0, 0], [.02, .004], [.022, .09], [0, .095]], { n: 10 })) }) })
  }))
  return { mouth: [[0, UP * M, tip * M]] }
}
// 15 cm sIG 33 of the infantry regiment "Grossdeutschland", about 1940 to 1941: a short barrel as thick as a stove pipe over an angular trough of the same length, two narrow shield leaves that lean back with a gap between them, a deep riveted box trail with a spring tube along each side, cast wheels with five high arms.
models['de-sig-33-150mm'] = {
  family: 'de-sig-33', real: true, paint: GREY, paints: { dak: SAND },
  build(rig) {
    roll(rig, [[.84, 0, AX, .15]], (k, R, W) => castStar(k, R, W), { steer: 99 })
    const lean = fn => k => real(k, () => k.at(0, AX, 0, () => k.at(0, -AX, 0, () => fn(k)), [LEAN, 0, 0]))
    rig.add('body', null, lean(k => { sigCarriage(k); sigFront(k) }))
    const c = Math.cos(LEAN), s = Math.sin(LEAN), tip = rig.node(null, [0, (AX + (TR[0] - AX) * c - TR[1] * s) * M, ((TR[0] - AX) * s + TR[1] * c) * M], [-.12, 0, 0])
    rig.main = rig.add('main', tip, k => { let r; real(k, () => { r = sigBarrel(k) }); return r })
    return {}
  },
}

// ================================================================ 12 cm GrW 42
const GW = (a => { const way = [0, Math.sin(a), Math.cos(a)], foot = [0, .045, -.46]; return { foot, way, on: (d, off = 0, x = 0) => [x, foot[1] + way[1] * d - way[2] * off, foot[2] + way[2] * d + way[1] * off] } })(58 * PI / 180)
const plus = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), around = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** Where things are on the 12 cm GrW 42: the way of the tube, the muzzle, the sight, the fluted wheel that turns it, the crank that raises it. */
export const GRW42 = { way: GW.way, on: GW.on, muzzle: GW.on(1.865), sight: GW.on(1.3, -.03, .215), wheel: GW.on(1.3, .15, .235), crank: [.135, .885, .398] }
/** The round plate of the 12 cm GrW 42, its cup at 0: a pressed dish 1 m wide with a rolled rim, four pillows between the weld seams, a wavy seam around them, four wire handles and two hooks. */
export function plate42(k, { m = 'main' } = {}) {
  const BAYS = [57, 155, 237, 336].map(d => (180 - d) * PI / 180), turnTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), pillow = (q, a) => Math.max(0, ...BAYS.map(b => { const e = ((q - .265) / .125) ** 2 + (turnTo(a, b) * (.55 + q) / .36) ** 2; return e < 1 ? (1 - e) ** .6 : 0 }))
  const base = q => q < .36 ? -.034 + .012 * (1 - Math.min(1, q / .14)) : -.034 + .078 * ((q - .36) / .12) ** 1.4, at = (q, a) => [Math.sin(a) * q, base(Math.min(q, .48)) + .07 * pillow(q, a), Math.cos(a) * q]
  const R = [.06, .145, .175, .22, .265, .31, .355, .39, .435, .48], N = 36, nor = (q, a) => { const d = .012, u = sub(at(q + d, a), at(Math.max(.01, q - d), a)), v = sub(at(q, a + d / q), at(q, a - d / q)); return unit(cross(u, v)) }
  begin(k, m); for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < N; j++) { const a = j / N * PI * 2, b = (j + 1) / N * PI * 2, P = [[R[i], a], [R[i], b], [R[i + 1], b], [R[i + 1], a]]; face(k, ...P.map(p => at(...p)), [0, 1, 0], P.map(p => nor(...p))) }
  ly(k, [[.47, .04], [.478, .052], [.49, .058], [.502, .054], [.508, .042], [.504, .028], [.488, .022], [.4, -.075]].reverse(), { m, n: 33, hi: [] }); ly(k, [[.088, -.03], [.084, -.004], [.072, .004], [.066, .022], [.05, .03], [.04, .024], [0, .018]], { m, n: 16 })
  // the seams of the welder
  const seam = P => k.tube(P, .008, { m, n: 3, step: 1 })
  k.one(() => { for (const b of BAYS) seam(Array.from({ length: 15 }, (_, i) => { const t = i / 14 * PI * 2, q = .265 + .134 * Math.cos(t), p = at(q, b + Math.sin(t) * .39 / (.55 + q)); return [p[0], p[1] + .006, p[2]] })); seam(Array.from({ length: 37 }, (_, i) => { const a = i / 36 * PI * 2, q = .418 + .022 * Math.cos(4 * (a - BAYS[0])), p = at(q, a); return [p[0], p[1] + .006, p[2]] })) })
  around(4, a => k.at(0, 0, 0, () => pipe(k, [[-.06, .03, .45], [-.058, .085, .44], [.058, .085, .44], [.06, .03, .45]], .0075, m, 5), [0, a, 0]), 0)
  for (const a of [1.15, -2.0]) k.at(Math.sin(a) * .43, .05, Math.cos(a) * .43, () => bent(k, [[-.05, 0], [-.045, .035], [-.02, .05], [.01, .045], [.022, .02]], -.025, .025, .006, { m }), [0, a, 0])
}
/** The 12 cm GrW 42 in its place, without its crew: the German copy of the Soviet mortar of 1938. m: its paint, steel: bare metal, red: primer where the paint is worn off. */
export function grw42(k, { m = 'main', steel = 'metal', red = 'trim' } = {}) {
  const { way, on, foot } = GW, T = o => ({ m, n: 12, ...o }), up0 = [0, 0, 1]
  k.at(...foot, () => plate42(k, { m }), [.13, 0, 0])
  // the tube: a ball in the cup, a cone, the thick collar worn down to the red, a ring, the bare edge of the muzzle
  put(k, foot, way, () => {
    ly(k, [[0, -.01], [.02, -.01], [.034, .014], [.034, .033], [.044, .05], [.07, .165], [.0735, .18]], T({ n: 20 })); ly(k, [[.0735, .18], [.079, .184], [.079, .285], [.0725, .292]], T({ n: 20, m: red })); ly(k, [[.0725, .292], [.0725, .405], [.0765, .41], [.0765, .435], [.0715, .44], [.0705, 1.07], [.0695, 1.08], [.068, 1.82], [.0715, 1.828], [.0715, 1.845]], T({ n: 20 })); ly(k, [[.0715, 1.845], [.0715, 1.861], [.069, 1.865], [.06, 1.865]], { m: steel, n: 20 }); ly(k, [[.06, 1.865], [.058, 1.72], [0, 1.72]], { m: 'ink', n: 20 })
  }, up0)
  // the clamp with the lever behind and the two spring tubes in front
  put(k, on(1), way, () => {
    ly(k, [[.071, -.05], [.081, -.046], [.081, -.02], [.077, -.016], [.077, .016], [.081, .02], [.081, .046], [.071, .05]], T({ n: 20 })); k.at(0, 0, -.084, () => { box(k, .042, .07, .032, { m, b: .004 }); pipe(k, [[0, 0, 0], [0, 0, -.05]], .0085, steel, 6); pipe(k, [[-.04, 0, -.05], [.05, 0, -.05]], .008, steel, 6) })
    for (const s of [1, -1]) { k.at(s * .047, 0, .102, () => ly(k, [[0, -.275], [.022, -.273], [.0275, -.266], [.0275, -.246], [.0245, -.24], [.0245, -.05], [.03, -.046], [.03, .046], [.0245, .05], [.0245, .2], [.0275, .204], [.0275, .226], [.016, .23], [.016, .3]], T({ n: 9 }))); k.at(s * .052, 0, .074, () => box(k, .036, .09, .055, { m, b: .004 })) }
    k.at(0, -.44, .076, () => { box(k, .07, .03, .03, { m, b: .004 }); pipe(k, [[0, 0, .01], [0, .01, .07], [0, .05, .11]], .009, m, 6) })
  }, up0)
  put(k, on(1.3), way, () => k.loft([{ y: -.03, p: [[-.072, 0], [.072, 0], [.068, .09], [.05, .115], [-.05, .115], [-.068, .09]] }, { y: .03, p: [[-.074, 0], [.074, 0], [.068, .086], [.05, .11], [-.05, .11], [-.068, .086]] }], { m }), up0)
  // the screw across in its open frame, the fluted wheel at the left end and the nut in the middle
  const S = on(1.3, .15), H = plus(S, [0, -.235, .115]), up = unit(sub(S, H)), F = s => [s * .43, .028, .915]
  put(k, S, up, () => { k.at(0, .036, 0, () => box(k, .37, .012, .062, { m, b: .003 })); for (const s of [1, -1]) k.at(s * .178, .002, 0, () => box(k, .016, .078, .062, { m, b: .004 })) }, up0)
  for (const s of [1, -1]) turned(k, plus(S, [s * .028, 0, 0]), plus(S, [s * .168, 0, 0]), [[0, 0], ...Array.from({ length: 13 }, (_, i) => [i % 2 ? .0175 : .013, i / 12]).map(([r, t]) => [r, t * .14]), [0, .14]], { m: steel, n: 7, hi: [] })
  k.at(...S, () => lx(k, [[.016, -.042], [.029, -.038], [.029, .038], [.016, .042]], T({ n: 11 })))
  k.at(...plus(S, [.186, 0, 0]), () => { lx(k, [[.013, 0], [.013, .03], [.03, .032], [.03, .036], [.041, .038], [.041, .06], [.036, .064], [0, .064]], { m, n: 20, hi: [6] }); k.one(() => around(10, a => k.at(.049, Math.sin(a) * .0405, Math.cos(a) * .0405, () => brick(k, .02, .01, .009, { m }), [-a, 0, 0]))) })
  // the screw that raises it, its long closed tube and the crank
  pipe(k, [S, plus(S, up, -.075)], .021, m, 9); turned(k, plus(H, up, .05), plus(S, up, -.07), [[.018, 0], ...Array.from({ length: 11 }, (_, i) => [i % 2 ? .022 : .018, .005 + i * .0115]), [.018, .13]], { m: steel, n: 10, hi: [] })
  put(k, H, up, () => {
    ly(k, [[0, -.05], [.036, -.048], [.046, -.038], [.046, .03], [.048, .032], [.048, .05], [.04, .056], [0, .058]], T({ n: 16 })); k.at(.05, 0, -.012, () => put(k, [0, 0, 0], [1, 0, -.3], () => ly(k, [[.019, -.02], [.019, .012], [.012, .016], [.011, .03], [0, .03]], T({ n: 9 })), [0, 1, 0])); pipe(k, [[.066, .002, -.017], [.078, .004, -.021], [.079, .03, -.026], [.08, .056, -.0315]], .0085, m, 6); put(k, [.075, .055, -.03], [1, 0, -.3], () => ly(k, [[0, 0], [.0125, .002], [.0145, .03], [.0125, .062], [0, .064]], { m: steel, n: 9, soft: true }))
    ly(k, [[0, -.54], [.026, -.538], [.031, -.53], [.031, -.1], [.036, -.092], [.036, -.045]], T({ n: 14 })); k.at(0, -.062, .008, () => box(k, .15, .05, .06, { m, b: .008 }))
  }, up0)
  // two legs on round discs with a spike; the left one hangs on a jointed strut with a clamp that levels the sight
  const hip = s => plus(plus(H, up, -.062), [s * .075, 0, .01]); for (const s of [1, -1]) {
    const a = hip(s), b = F(s), d = unit(sub(b, a)); put(k, a, [0, 0, 1], () => ly(k, [[0, -.036], [.028, -.036], [.028, .036], [.018, .042], [0, .042]], T({ n: 11 }))); pipe(k, [a, plus(b, d, -.02)], .0175, m, 9); k.at(...b, () => ly(k, [[0, -.075], [.006, -.07], [.022, -.02], [.068, -.016], [.073, -.011], [.068, -.006], [.024, .004], [.02, .03], [0, .034]], T({ n: 12 })), [.1, 0, -s * .12])
  }
  const a = plus(plus(H, up, -.4), [.03, 0, 0]), b = between(hip(1), F(1), .5), e = plus(between(a, b, .45), [0, .035, 0]), leg = sub(F(1), hip(1)); put(k, plus(H, up, -.4), up, () => ly(k, [[.031, -.02], [.038, -.016], [.038, .016], [.031, .02]], T())); rod(k, a, e, .015, T({ n: 8 })); rod(k, e, b, .012, T({ n: 8 })); k.at(...e, () => lz(k, [[0, -.022], [.02, -.02], [.02, .02], [0, .022]], T({ n: 9 }))); put(k, b, leg, () => { ly(k, [[.0175, -.03], [.027, -.028], [.027, .028], [.0175, .03]], T()); pipe(k, [[0, 0, -.02], [0, 0, -.07]], .008, steel, 5); pipe(k, [[-.03, 0, -.07], [.03, 0, -.07]], .007, steel, 5) })
  sight42(k, GRW42.sight, on(1.3, .06, .07), { m, steel })
}
/** The sight of the German mortars on its arm from the place `from`: a standing drum with its scale, a lying one with two knobs, the short tube to look into and the open frame on top. */
export function sight42(k, at, from, { m = 'main', steel = 'metal' } = {}) {
  rod(k, from, plus(at, [0, -.085, 0]), .013, { m, n: 8 }); k.at(...at, () => {
    ly(k, [[0, -.105], [.017, -.103], [.017, -.06], [.031, -.056], [.031, -.036], [.027, -.032], [.027, -.008], [0, -.006]], { m: steel, n: 16, hi: [4] }); k.at(0, .004, 0, () => box(k, .04, .034, .05, { m: steel, b: .004 })); lx(k, [[0, -.05], [.016, -.048], [.016, -.03], [.011, -.028], [.011, .03], [.022, .032], [.022, .052], [0, .054]], { m: steel, n: 14, hi: [6] })
    k.at(.01, .008, 0, () => lz(k, [[0, -.085], [.0125, -.088], [.017, -.082], [.017, -.06], [.0125, -.056], [.0125, .03]], { m: steel, n: 12, hi: [2] })); k.at(0, .046, .006, () => { box(k, .036, .006, .07, { m: steel }); for (const z of [-.03, .032]) for (const x of [-.0155, .0155]) k.at(x, .018, z, () => brick(k, .005, .034, .006, { m: steel })); k.at(0, .034, 0, () => box(k, .036, .006, .07, { m: steel })) })
  })
}
/** The two wheels that carry the 12 cm GrW 42, the middle of the axle at 0, the towing eye ahead along +Z: an axle of tube, a fork of tube that runs together in the towing eye, a cross tube with the sockets for the legs, hooks for the plate, wheels with six round holes and six bolts. m: paint, steel, tyre. */
export function cart42(k, { m = 'main', steel = 'metal', tyre = 'rubber' } = {}) {
  const T = o => ({ m, n: 10, ...o }), HX = .56
  lx(k, [[0, -.47], [.034, -.47], [.034, .47], [0, .47]], T({ n: 14 }))
  for (const s of [1, -1]) {
    k.at(s * HX, 0, 0, () => k.at(0, 0, 0, () => {
      lx(k, [[.285, -.05], [.31, -.074], [.375, -.078], [.402, -.06], [.404, 0], [.402, .06], [.375, .078], [.31, .074], [.285, .05]], { m: tyre, n: 28, hi: [] }); k.one(() => { for (const t of [1, -1]) around(16, a => k.at(t * .046, Math.cos(a) * .3965, Math.sin(a) * .3965, () => brick(k, .044, .026, .064, { m: tyre }), [a, 0, 0]), t > 0 ? 0 : .14) })
      lx(k, [[.25, -.045], [.297, -.058], [.297, -.046], [.262, -.03]], T({ n: 26, hi: [1] })); lx(k, [[.262, .03], [.297, .046], [.297, .058], [.27, .053], [.25, .02]], T({ n: 26, hi: [2] }))
      const hole = r => { const t = (r - .195) / .041; return Math.abs(t) < 1 ? Math.asin(Math.sqrt(1 - t * t) * .041 / r) : Math.abs(t) < 1.01 ? .001 : 0 }; webbed(k, [.055, .154, .164, .195, .226, .236, .252], 6, hole, r => .052 - Math.max(0, r - .12) ** 2 * 1.8, { m, back: .006 })
      lx(k, [[.07, .05], [.07, .056], [.046, .06], [.04, .066], [.034, .085], [.02, .092], [0, .094]], T({ n: 14 })); ringBolts(k, 6, .1, .052, .012, { m, h: .018, from: .2 }); lx(k, [[.06, -.1], [.075, -.06], [.075, .03]], T({ n: 14 }))
    }, [0, 0, 0], [s, 1, 1]))
    // the fork: from the bracket on the axle over the cross tube to the trunk
    pipe(k, [[s * .27, .035, .0], [s * .27, .17, .12], [s * .235, .215, .42], [s * .2, .2, .7], [s * .07, .13, 1.0], [0, .115, 1.1]], .021, m, 6); flank(k, s * .292, [[-.05, -.03], [.05, -.03], [.14, .15], [.12, .19], [.08, .18]], .012); rod(k, [s * .3, 0, .0], [s * .245, 0, .0], .046, T({ n: 14 }))
    rod(k, [s * .2, .19, .02], [s * .2, .19, .2], .028, T({ n: 12 })); k.at(s * .2, .19, .021, () => lz(k, [[.021, 0], [0, .001]].reverse(), { m: 'ink', n: 12 })); k.at(s * .2, .19, .199, () => lz(k, [[.021, 0], [0, .003]], { m: 'ink', n: 12 }))
    // behind: an arm with a hook that holds the rim of the plate
    pipe(k, [[s * .2, -.01, -.02], [s * .2, -.03, -.2], [s * .23, -.045, -.34]], .017, m, 8); k.at(s * .23, -.045, -.34, () => { box(k, .05, .05, .05, { m, b: .006 }); bent(k, [[-.02, .02], [-.07, .03], [-.085, .005], [-.07, -.02]], -.02, .02, .01, { m }) })
  }
  rod(k, [-.33, .17, .12], [.33, .17, .12], .021, T())
  // the trunk, the block with its cross bolt, the shank and the ring; a pin with a handle; the strap that holds the tube
  turned(k, [0, .115, 1.06], [0, .1, 1.46], [[0, 0], [.03, 0], [.044, .03], [.034, 0, 1], [0, 0, 1]], T({ n: 12 })); k.at(0, .1, 1.49, () => { lx(k, [[0, -.085], [.022, -.083], [.022, -.065], [.05, -.062], [.05, .062], [.022, .065], [.022, .083], [0, .085]], T({ n: 16 })) }); k.at(0, .098, 1.64, () => box(k, .05, .03, .24, { m: steel, b: .006 })); k.at(0, .098, 1.815, () => ly(k, [[.045, -.017], [.066, -.017], [.073, 0], [.066, .017], [.045, .017], [.037, 0], [.045, -.017]], { m: steel, n: 18, hi: [] })); pipe(k, [[0, .13, 1.3], [0, .17, 1.3], [.05, .172, 1.3]], .009, steel, 6)
  k.at(0, .225, .78, () => { const P = Array.from({ length: 11 }, (_, i) => { const a = PI + i / 10 * PI; return [Math.cos(a) * .08, .05 + Math.sin(a) * .08] }); k.at(0, 0, 0, () => bent(k, P, -.025, .025, .01, { m }), [0, PI / 2, 0]); for (const s of [1, -1]) k.at(s * .095, .05, 0, () => box(k, .03, .03, .05, { m, b: .004 })); pipe(k, [[.095, .06, 0], [.095, .11, 0], [.15, .125, 0]], .0085, steel, 6) }); rod(k, [-.2, .2, .78], [.2, .2, .78], .016, T({ n: 8 }))
}
// The 12 cm Granatwerfer 42 with two men of its crew on the Eastern Front in the summer of 1944, dark yellow with the red primer showing on the collar of the tube. The gunner in the helmet bends to the sight at the left, one hand on the wheel and one on the crank; the loader in the peaked field cap lifts the red-brown bomb over the muzzle. The cart that carries the mortar stands empty behind them with its towing eye on the ground.
models['de-grw-42-120mm'] = {
  family: 'de-grw-42', real: true,
  paint: { main: '#767b69', panel: '#626652', trim: '#bd9f5e', frame: '#7a4230', metal: '#38393b', rubber: '#8a7d6c', glow: '#fff0c4', accent: '#d9a986', ink: '#15120f', glass: '#d6e4df', calm: true },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = GRW42, over = d => W.on(1.865 + d), g = rig.add('main', tur, k => real(k, () => { grw42(spare(k), { m: 'trim', red: 'frame' }); put(k, over(.21), W.way, () => bomb120(k, { m: 'frame', powder: 'rubber' })) }))
    rig.add('turret', tur, k => real(k, () => posed42(k, landser({
      who: 'c', beard: .7, boots: 'boots', straps: false, ammo: null, hung: null,
      at: [.5, .7, -.4], turn: -.3, tip: .25, lean: .78, look: -.05, nod: .2,
      legs: [{ foot: [.6, .06], way: [.1, 1], knee: [.2, .3, 1] }, { foot: [.62, -.52], way: [.3, 1], knee: [.1, .3, 1] }],
      arms: [{ at: W.wheel, bar: [0, 1, 0], elbow: [0, -1, .5], r: 3.4 }, { at: W.crank, bar: [-.95, .31, -.04], elbow: [0, -.5, -1], r: 1.6 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed42(k, landser({
        who: 'b', beard: .5, rank: 1, cap: true, straps: false, hung: null,
        at: [-.55, .83, .2], turn: 1.0, tip: 0, lean: .08, look: .9, nod: -.25,
        legs: [{ foot: [-.36, .36], way: [.6, 1], knee: [.4, .3, 1] }, { foot: [-.68, -.02], way: [-.1, 1], knee: [0, .3, 1] }],
        arms: [{ at: over(.24), bar: plus(W.way, [-.35, .24, -.38]), elbow: [-1, -.5, -1], r: 4.8 }, { at: over(.12), bar: plus(W.way, [-.35, 0, 0]), elbow: [-1, 0, 0], r: 4.4 }],
      }))
      k.at(.55, .404, -1.72, () => cart42(k, { m: 'trim', tyre: 'metal' }), [.17, -PI / 2 + .2, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
/** A man of figure() whose feet are given as places on the ground: foot [x, z], way the toes look [x, z]. */
const posed42 = (k, { legs, ...o }) => figure(k, { ...o, legs: legs.map(F => F.foot ? { at: [F.foot[0], .106, F.foot[1]], knee: F.knee, toe: unit([F.way[0], -.03, F.way[1]]) } : F) })

// ================================================================ 15 cm sFH 18 and 10 cm sK 18
const HR = .62, HT = [1.52, -.44], SPREAD = .5
/** The pressed wheel of the heavy German guns on two solid rubber tyres side by side: a shallow disc with eight round holes, a raised lip at the rim, a long hub with a nut. Radius and width in units, as roll() gives them. */
export const heavyWheel = (k, R, W, { lugs = false } = {}) => real(k, () => {
  const r = R / M, h = W / M / 2, x = q => .052 + Math.max(0, .2 - q) * .12 - Math.max(0, q - .41) * .3, c = .367, hr = .057, wide = q => { const t = (q - c) / hr; return Math.abs(t) < 1 ? Math.asin(Math.sqrt(1 - t * t) * hr / q) : 0 }
  for (const s of [1, -1]) k.at(s * h * .515, 0, 0, () => { const w = h * .485, p = [[r * .885, -w], [r * .97, -w], [r, -w * .86]]; for (const g of [-.36, .36]) p.push([r, w * (g - .1)], [r - .02, w * (g - .06)], [r - .02, w * (g + .06)], [r, w * (g + .1)]); p.push([r, w * .86], [r * .97, w], [r * .885, w]); lx(k, p, { m: 'rubber', n: 36, hi: [] }); if (lugs) k.one(() => around(34, a => k.at(s * h * .33, Math.cos(a) * r, Math.sin(a) * r, () => brick(k, h * .3, .028, .06, { m: 'rubber' }), [a, 0, 0]), s > 0 ? 0 : PI / 34)) })
  lx(k, [[.42, -.03], [.48, -.1], [.54, -h * .96], [.551, -h * .96], [.551, -h * .8]], { n: 36 }); lx(k, [[.551, h * .8], [.551, h * .98], [.535, h * .99], [.523, h * .9], [.515, .07], [.48, .03]], { n: 36, hi: [1] }); ringBolts(k, 16, .497, .046, .011, { from: PI / 16, h: .016 })
  webbed(k, [.13, .22, .306, .317, .343, .367, .391, .416, .428, .485], 8, wide, x, { from: PI / 8, back: .02 })
  lx(k, [[.15, .045], [.125, .062], [.105, .1], [.095, .145], [.085, .152], [.085, .163], [.062, .167], [.062, .188], [.05, .197], [0, .197]], { n: 24, hi: [5] }); lx(k, [[.04, .192], [.04, .21], [.03, .217], [0, .217]], { n: 6, m: 'metal' }); pipe(k, [[.18, .05, -.03], [.2, .085, -.03], [.2, .1, 0], [.2, .085, .03], [.18, .05, .03]], .009, 'metal', 5); lx(k, [[.27, -.16], [.29, -.15], [.29, -.03], [.2, -.02]], { n: 30 }); lx(k, [[0, -.19], [.16, -.19], [.27, -.16]], { n: 24 })
})
/** The outline of one trail from the side, [[y below, y above]] at each place along it. */
const TRAIL = [[0, .41, .87], [-.35, .4, .87], [-1.3, .32, .71], [-4.2, .09, .36]], trailAt = z => { for (let i = 0; i + 1 < TRAIL.length; i++) { const [a, b] = [TRAIL[i], TRAIL[i + 1]]; if (z <= a[0] && z >= b[0]) { const t = (a[0] - z) / (a[0] - b[0]); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)] } } return TRAIL[TRAIL.length - 1].slice(1) }
/** One riveted trail of the heavy carriage, its hinge at z = 0, straight back; its outer side is +X. */
function heavyTrail(k) {
  const s = 1, X = .125, L = TRAIL, side = [...L.map(([z, a, b]) => [z, b]), ...[...L].reverse().map(([z, a]) => [z, a])]
  flank(k, 0, side, X * 2, { b: .004 })
  // angles along all four edges with their rivets, strips across, the plates at the front and the rear
  for (const q of [1, -1]) for (const e of [0, 1]) for (let i = 1; i + 1 < L.length; i++) { const a = [q * (X + .004), L[i][1 + e] + (e ? -.028 : .028), L[i][0]], b = [q * (X + .004), L[i + 1][1 + e] + (e ? -.028 : .028), L[i + 1][0]]; beam(k, a, b, .01, .052, { b: 0 }); if (q === s || e) rivets(k, [q * (X + .009), a[1], a[2] - .05], [q * (X + .009), b[1], b[2] + .05], i === 1 ? 8 : 22, [q, 0, 0], .0095) }
  for (const q of [1, -1]) for (const z of [-.1, -.36, -1.3, -2.15, -3.05, -3.9]) { const [a, b] = trailAt(z); k.at(q * (X + .006), (a + b) / 2, z, () => box(k, .012, b - a - .03, z > -.5 ? .1 : .06, { b: .002 })); if (q === s) rivets(k, [q * (X + .013), a + .07, z], [q * (X + .013), b - .07, z], 3, [q, 0, 0], .0095) }
  // the tube that lies along the upper edge, its clips; lids, loops and a clip on top
  const on = (z, u = 0, x = 0) => [x, trailAt(z)[1] + u, z]
  for (const [a, b] of [[-.45, -1.35], [-2.5, -3.7]]) { turned(k, on(a, -.035, s * (X + .045)), on(b, -.035, s * (X + .045)), [[0, 0], [.028, 0], [.03, .01], [.03, -.01, 1], [.028, 0, 1], [0, 0, 1]], { n: 10 }); for (const t of [.12, .88]) { const p = on(lerp(a, b, t), -.035, s * (X + .03)); k.at(...p, () => box(k, .05, .075, .03, { b: .003 })) } }
  for (const [z, l] of [[-1.75, .5], [-3.35, .6]]) k.at(...on(z, .006), () => box(k, .17, .014, l, { b: .003 }), [-.085, 0, 0]); for (const z of [-1.05, -2.6, -3.85]) k.at(...on(z, 0, -s * .03), () => pipe(k, [[-.04, 0, 0], [-.04, .05, 0], [.04, .05, 0], [.04, 0, 0]], .009, 'metal', 5)); k.at(...on(-2.36, .03, s * .05), () => box(k, .05, .06, .05, { b: .006 }))
  for (const z of [-2.75, -3.6]) { const [a] = trailAt(z); pipe(k, [[s * .06, a, z + .04], [s * .06, a - .06, z + .03], [s * .06, a - .065, z - .03], [s * .06, a - .02, z - .05]], .012, 'metal', 6) }
  // the chequered step that folds up
  k.at(s * (X + .1), .36, -1.0, () => { box(k, .19, .014, .24, { b: .002 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(-.07 + i * .035, .009, 0, () => brick(k, .006, .006, .2, {})) }); for (const z of [-.1, .1]) k.at(-.08, .05, z, () => box(k, .02, .1, .016, {})) })
  // the tail: a round plate on each side with the eye of the coupling, a hook bar low on the outside
  for (const q of [1, -1]) k.at(q * (X + .012), .24, -4.12, () => lx(k, [[0, -.014], [.1, -.014], [.1, .01], [.06, .014], [.05, .005], [0, .005]], { n: 20 }))
  rod(k, [s * (X + .05), .15, -3.3], [s * (X + .05), .12, -4.1], .018, { m: 'main', n: 8 }); k.at(s * (X + .05), .15, -3.3, () => lx(k, [[.03, -.01], [.045, -.01], [.045, .01], [.03, .01], [.03, -.01]], { n: 12 }))
}
/** The spade of the heavy carriage in the ground behind a trail: a wide plate with cut corners, two bent ribs, two round grips above and the pin with its knob that holds it. The middle of the plate at 0, the trail in front of it (+Z). */
export function heavySpade(k) {
  const P = [[-.545, .02], [-.545, .3], [-.44, .4], [.44, .4], [.545, .3], [.545, .02]]; bar(k, P, -.012, .012, { b: .003 })
  for (const s of [1, -1]) {
    flank(k, s * .2, [[.3, .44], [.3, .36], [.02, .34], [-.0, .02], [-.16, .02], [-.2, .14], [-.19, .28], [-.12, .4], [.02, .47]], .02, { b: .003 }); rivets(k, [s * .24, .08, -.012], [s * .24, .34, -.012], 4, [0, 0, -1], .01); rivets(k, [s * .5, .08, -.012], [s * .5, .28, -.012], 3, [0, 0, -1], .01)
    flank(k, s * .36, [[0, .02], [0, .36], [-.07, .26], [-.1, .02]], .014, { b: .002 }); pipe(k, [[s * .21, .44, .28], [s * .33, .45, .27], [s * .37, .45, .2], [s * .37, .45, -.02], [s * .33, .45, -.09], [s * .21, .42, -.1]], .016, 'main', 8)
  }
  k.at(0, .43, .14, () => { box(k, .4, .02, .3, { b: .004 }); ly(k, [[.06, .01], [.056, .03], [.04, .04], [.034, .12], [.026, .125], [.026, .135], [.036, .145], [.038, .165], [.026, .185], [0, .19]], { n: 16, hi: [] }) })
}
/** The carriage of the 15 cm sFH 18 and the 10 cm sK 18 without wheels and gun: axle, springs, ring, two triangular cheeks, two spread trails with their spades. All in metres, the axle at z = 0. up: how far the barrel is raised, for the two cylinders that balance it. */
export function heavyCarriage(k, up) {
  const c = Math.cos(up), s0 = Math.sin(up)
  // the axle, the block in its middle, the brakes
  k.at(0, HR, 0, () => box(k, 1.36, .15, .17, { b: .02 })); k.at(0, HR, .1, () => { box(k, .96, .05, .05, { b: .008 }); k.at(0, .01, .03, () => { box(k, .3, .34, .1, { b: .015 }); k.at(0, -.03, .06, () => box(k, .1, .2, .05, { b: .01 })); k.at(0, .02, .085, () => lz(k, [[.03, 0], [.03, .03], [0, .034]], { n: 12 })); for (const s of [1, -1]) k.at(s * .1, .0, .05, () => lz(k, [[.05, 0], [.05, .02], [.035, .026], [0, .026]], { n: 14 })) }) })
  rod(k, [-.74, .4, .3], [.74, .4, .3], .024, { m: 'main', n: 10 }); rod(k, [-.5, .74, .2], [.5, .74, .2], .03, { m: 'main', n: 10 })
  k.mirror(s => {
    k.at(.56, HR, 0, () => { box(k, .15, .22, .2, { b: .012 }); for (const z of [-.06, .06]) k.at(0, .1, z, () => ly(k, [[.03, 0], [.03, .05], [.022, .055], [.022, .1], [.03, .105], [.03, .125], [0, .13]], { n: 8 })) }); k.at(.66, .4, .3, () => { box(k, .05, .09, .07, { b: .008 }); beam(k, [0, 0, 0], [.02, .28, -.13], .025, .04, {}); beam(k, [-.03, 0, 0], [-.07, .18, -.24], .025, .035, {}) })
    k.at(.5, .74, .2, () => { lx(k, [[0, -.16], [.045, -.16], [.045, .0], [.03, .01], [0, .01]], { n: 12 }); k.at(.05, 0, 0, () => put(k, [0, 0, 0], [1, 0, 0], () => handWheel(k, .085, 'main', 3))) })
    // the hinge of the trail
    k.at(.4, .64, -.2, () => { ly(k, [[0, -.28], [.07, -.28], [.07, -.22], [.05, -.215], [.05, .215], [.07, .22], [.07, .27], [.04, .285], [0, .285]], { n: 16 }); box(k, .2, .36, .14, { b: .015 }) })
  })
  // the round table and its ring, the plate on it that reaches forward to the feet of the cylinders
  k.at(0, .8, -.24, () => ly(k, [[.3, -.09], [.44, -.08], [.47, -.02], [.47, .03], [.45, .04], [.45, .055], [.49, .06], [.49, .1], [.44, .12], [0, .12]], { n: 40, hi: [6] }))
  k.at(0, .9, 0, () => k.plate([[-.42, .3], [-.42, .66], [-.24, .72], [.24, .72], [.42, .66], [.42, .3], [.42, -.55], [.3, -.95], [-.3, -.95], [-.42, -.55]], .035, { b: .006, low: true }))
  k.at(0, .96, .55, () => { box(k, .5, .1, .12, { b: .012 }); k.at(0, .03, .05, () => lz(k, [[.05, 0], [.05, .05], [.036, .07], [0, .075]], { n: 14 })) })
  const on = (a, u) => [HT[0] + s0 * a + c * u, HT[1] + c * a - s0 * u]
  k.mirror(s => {
    // a cheek: a plate with a bent edge all round, a tall post under the trunnion, ribs, the long arm forward to the foot of the cylinder
    const X = .335, C = [[-.72, .93], [-.56, 1.56], [-.52, 1.63], [-.36, 1.64], [-.26, 1.58], [.5, 1.16], [.66, 1.13], [.68, .93]]; flank(k, X, C, .016, { b: .002 }); for (let i = 0; i + 1 < C.length; i++) { const [a, b] = [C[i], C[i + 1]]; beam(k, [X + .03, a[1], a[0]], [X + .03, b[1], b[0]], .06, .016, { b: 0 }) }
    for (const [a, b] of [[[-.36, 1.48], [-.3, .95]], [[-.52, 1.48], [-.55, .95]], [[-.34, 1.42], [.08, .95]]]) beam(k, [X + .03, a[1], a[0]], [X + .03, b[1], b[0]], .045, .016, { b: 0 }); rivets(k, [X + .01, 1.06, .5], [X + .01, 1.42, -.16], 8, [1, 0, 0], .0095); rivets(k, [X + .01, 1.0, .5], [X + .01, 1.0, -.6], 10, [1, 0, 0], .0095); rivets(k, [X + .01, 1.02, -.66], [X + .01, 1.46, -.56], 5, [1, 0, 0], .0095)
    k.at(X, HT[0], HT[1], () => { lx(k, [[.09, -.03], [.09, .05], [.082, .058], [.06, .058], [.056, .064], [.056, .08], [.044, .084], [.03, .075], [0, .075]], { n: 24, hi: [1] }) })
    // the cylinder that balances the barrel: fork and eye below, a wide lower sleeve, the closed upper tube, its rod to the cradle
    const foot = [X, 1.1, .6], [y, z] = on(.43, .17), head = [X - .03, y, z], d = unit(sub(head, foot)), a = plus(foot, d, .1), b = plus(a, d, .69)
    for (const q of [-.045, .045]) k.at(X + q, 1.06, .6, () => flank(k, 0, [[-.05, -.12], [-.045, .06], [0, .085], [.045, .06], [.05, -.12]], .025, { b: .004 })); k.at(X, 1.1, .6, () => lx(k, [[0, -.075], [.03, -.07], [.03, .07], [0, .075]], { n: 12, m: 'metal' })); rod(k, foot, a, .04, { m: 'main', n: 10 })
    turned(k, a, b, [[0, 0], [.07, 0], [.101, .02], [.104, .03], [.104, .2], [.101, .212], [.0975, .214], [.0975, -.03, 1], [.09, -.008, 1], [.05, 0, 1], [0, 0, 1]], { n: 26, hi: [4] }); turned(k, b, plus(head, d, .02), [[.02, 0], ...Array.from({ length: 11 }, (_, i) => [i % 2 ? .034 : .026, i * .012]), [.026, 0, 1]], { m: 'metal', n: 10, hi: [] }); k.at(...head, () => lx(k, [[0, -.05], [.045, -.045], [.045, .045], [0, .05]], { n: 14 }))
    // behind the cheek: the frame under the cradle
    flank(k, .2, [[-.6, .93], [-.6, 1.24], [-.8, 1.22], [-1.5, 1.04], [-1.55, .98], [-1.4, .94], [-.95, .93]], .014, { b: .002 }); beam(k, [.2, 1.23, -.72], [.2, 1.05, -1.48], .05, .014, { b: 0 }); rivets(k, [.208, 1.17, -.75], [.208, 1.01, -1.45], 9, [1, 0, 0], .009)
  })
  // at the left: the narrow guard plate, two lidded tins on the table, the wheels that raise the barrel, the sight on its post
  k.at(.54, 1.36, -.66, () => { box(k, .3, .5, .01, { b: .002 }); for (const y of [-.16, .16]) beam(k, [-.17, y, .02], [.1, y, .02], .03, .02, {}) }); for (const [z, h] of [[.02, .15], [-.3, .2]]) k.at(.56, .9, z, () => { k.loft([{ y: 0, p: [[-.09, -.08], [.02, -.08], [.085, -.05], [.1, 0], [.085, .05], [.02, .08], [-.09, .08]] }, { y: h, p: [[-.09, -.08], [.02, -.08], [.085, -.05], [.1, 0], [.085, .05], [.02, .08], [-.09, .08]] }], { m: 'main' }); k.at(0, h, 0, () => box(k, .2, .014, .17, { b: .003 })) })
  rod(k, [.56, 1.21, -.55], [.56, 1.21, -1.04], .022, { m: 'metal', n: 8 }); k.at(.48, 1.2, -.84, () => { box(k, .16, .17, .15, { b: .012 }); k.at(.03, .1, 0, () => ly(k, [[.05, 0], [.05, .03], [.03, .04], [0, .04]], { n: 12 })) })
  k.at(.56, 1.21, -1.02, () => { lx(k, [[0, -.05], [.06, -.05], [.08, -.02], [.17, .0], [.175, .008], [.17, .016], [.06, .02], [.035, .05], [.035, .09]], { n: 30, hi: [4] }); k.at(.1, 0, 0, () => { lx(k, [[.132, -.014], [.15, -.014], [.156, 0], [.15, .014], [.132, .014], [.126, 0], [.132, -.014]], { n: 26, m: 'frame', hi: [] }); for (let i = 0; i < 5; i++) { const a = i * PI * .4; k.at(0, 0, 0, () => k.at(0, .075, 0, () => box(k, .012, .12, .045, { m: 'frame', b: .004 })), [a, 0, 0]) } lx(k, [[.04, -.016], [.04, .016], [.02, .024], [0, .024]], { n: 14, m: 'frame' }); k.at(.01, .03, .139, () => lx(k, [[.012, 0], [.016, .03], [.014, .09], [0, .095]], { n: 8, m: 'trim' })) }) })
  k.at(.45, 1.42, -.84, () => { ly(k, [[.03, -.14], [.03, -.02], [.045, -.015], [.045, .015], [.026, .02], [.022, .13], [.032, .135], [.032, .16], [0, .165]], { n: 12 }); lx(k, [[0, -.05], [.05, -.05], [.05, .0], [.07, .005], [.07, .04], [.06, .048], [.03, .05], [.03, .08], [0, .082]], { n: 22, m: 'frame', hi: [4] }); beam(k, [-.1, -.02, .12], [0, -.02, 0], .04, .04, {}); k.at(0, .2, 0, () => { box(k, .05, .07, .055, { m: 'frame', b: .006 }); lx(k, [[0, -.05], [.03, -.05], [.03, -.02], [.02, -.015]], { n: 12, m: 'frame' }); ly(k, [[.022, .035], [.022, .13], [.028, .135], [.028, .17], [0, .175]], { n: 12, m: 'frame' }); k.at(0, .15, .027, () => lz(k, [[.018, 0], [0, .002]], { n: 12, m: 'glass' })); rod(k, [0, .0, -.02], [0, .03, -.13], .013, { m: 'frame', n: 8 }) }) })
  pipe(k, [[.36, 1.3, -.88], [.34, 1.38, -.98], [.33, 1.48, -1.0], [.33, 1.66, -.97]], .02, 'frame', 7); pipe(k, [[.36, 1.38, -.84], [.36, 1.52, -.74], [.36, 1.7, -.66]], .016, 'frame', 6)
  // at the right: the box of the traverse behind, its long rod to the cheek, a lever
  k.at(-.5, 1.1, -1.28, () => { box(k, .13, .3, .17, { b: .012 }); k.at(-.066, .07, 0, () => lx(k, [[.045, -.02], [.045, 0], [.02, .006], [0, .006]].map(([r, x]) => [r, -x]).reverse(), { n: 16 })); beam(k, [0, -.1, .05], [.12, -.18, .2], .08, .05, {}) }); rod(k, [-.5, 1.16, -1.2], [-.48, 1.2, -.66], .02, { m: 'metal', n: 8 }); turned(k, [-.5, 1.166, -1.12], [-.49, 1.19, -.85], [[.02, 0], [.032, .01], [.032, -.01, 1], [.02, 0, 1]], { n: 10 }); beam(k, [-.4, 1.05, -.62], [-.42, 1.36, -.74], .03, .03, {}); pipe(k, [[-.42, 1.36, -.74], [-.43, 1.4, -.78], [-.43, 1.4, -.9]], .012, 'metal', 6)
  // the trails, spread, with their spades in the ground
  k.mirror(() => k.at(.4, 0, -.2, () => { k.at(0, 0, 0, () => heavyTrail(k)); k.at(0, 0, -4.34, () => heavySpade(k)) }, [0, -SPREAD, 0]))
}
/** What the gun of the heavy carriage lies in, the trunnions at 0, the barrel on the axis: the riveted trough with its round cap below, the bracket around the barrel, the thick cylinder on top of it. */
export function heavyCradle(k) {
  const Y = -.335, W = .108, H = .105
  bar(k, [[-W, Y - H], [-W, Y + H], [W, Y + H], [W, Y - H]], -.6, 1.56, { b: .004 })
  // behind the breech the trough is open: the barrel slides back there for the road
  bar(k, [[-W, Y - H], [-W, Y + H], [-.088, Y + H], ...round([0, Y + .03], .088, -PI / 2, -PI * 1.5, 10), [.088, Y + H], [W, Y + H], [W, Y - H]], -1.45, -.6, { b: 0 }); k.mirror(() => { k.at(W + .03, Y - .02, -1.43, () => { box(k, .07, .2, .03, { b: .004 }); for (const y of [-.05, .03]) k.at(0, y, .05, () => box(k, .06, .012, .08, {})) }) }); k.mirror(() => { beam(k, [W + .006, Y + H - .03, -1.4], [W + .006, Y + H - .03, 1.5], .012, .06, { b: 0 }); beam(k, [W + .006, Y - H + .02, -1.4], [W + .006, Y - H + .02, 1.5], .01, .04, { b: 0 }); rivets(k, [W + .012, Y + H - .03, -1.35], [W + .012, Y + H - .03, 1.45], 30, [1, 0, 0], .0085); rivets(k, [W + .012, Y - H + .02, -1.35], [W + .012, Y - H + .02, 1.45], 24, [1, 0, 0], .0075); k.at(.1, Y + H + .01, 0, () => k.at(0, 0, .04, () => box(k, .03, .03, 2.9, { b: .004 }))) })
  k.at(0, Y, 0, () => { lz(k, [[.1, 1.54], [.128, 1.545], [.128, 1.575], [.118, 1.58], [.118, 1.66], [.112, 1.7], [.09, 1.745], [.055, 1.77], [.035, 1.775], [.035, 1.79], [.022, 1.794], [.022, 1.81], [0, 1.812]], { n: 28, hi: [2] }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.sin(a) * .119, Math.cos(a) * .119, 1.576, () => lz(k, [[.01, 0], [.009, .012], [0, .014]], { n: 6 })) } k.at(0, .135, 1.5, () => box(k, .05, .05, .07, { b: .008 })) })
  // the bracket: a cheek on each side with the trunnion, a bridge over the barrel, lugs, the saddle of the cylinder
  k.mirror(() => { flank(k, .2, [[-.2, -.3], [-.13, .03], [-.1, .22], [.24, .22], [.46, .2], [.47, .15], [.28, .12], [.3, -.02], [.42, -.1], [.5, -.3]], .026, { b: .004 }); k.at(.14, Y + H, .15, () => box(k, .12, .04, .68, { b: .004 })); k.at(.2, 0, 0, () => lx(k, [[.11, 0], [.11, .02], [.07, .03], [.07, .11]], { n: 20 })); rivets(k, [.214, -.27, -.14], [.214, -.27, .44], 6, [1, 0, 0], .01); beam(k, [.218, .19, .2], [.218, -.24, .3], .02, .03, {}); beam(k, [.218, .18, -.06], [.218, -.24, -.14], .02, .03, {}); k.at(.25, .17, .43, () => { box(k, .12, .07, .07, { b: .01 }) }); for (const z of [-.06, .2]) k.at(.12, .25, z, () => lx(k, [[.034, -.03], [.034, .03], [.02, .034], [0, .034]], { n: 12 })) })
  box3(k, [[.21, .235, -.1], [.21, .235, .24]], .03); for (const z of [-.06, .2]) k.at(0, .24, z, () => flank(k, 0, [[-.03, 0], [-.03, .05], [.03, .05], [.03, 0]], .22, { b: .004 }))
  k.mirror(() => { flank(k, .07, [[-.14, .2], [-.16, .3], [.4, .3], [.36, .24], [.26, .2]], .018, { b: .003 }); flank(k, .085, [[.34, .24], [.37, .4], [.4, .4], [.43, .24]], .016, { b: .003 }); flank(k, .095, [[-.12, .24], [-.1, .37], [-.07, .37], [-.04, .24]], .016, { b: .003 }); k.at(.12, .31, .09, () => lx(k, [[.055, -.06], [.055, .01], [.03, .016], [.03, .034], [0, .036]], { n: 16 })) })
  k.at(0, .36, 0, () => { lz(k, [[0, -.45], [.03, -.45], [.034, -.44], [.034, -.34], [.05, -.335], [.05, -.31], [.085, -.3], [.1, -.28], [.108, -.255], [.108, -.24], [.104, -.235], [.104, .36], [.114, .365], [.114, .41], [.104, .415], [.104, 1.02], [.109, 1.024], [.109, 1.06], [.1, 1.066], [.05, 1.07], [.05, 1.09], [.066, 1.095], [.066, 1.125], [.058, 1.16], [.036, 1.19], [0, 1.2]], { n: 30, hi: [11] }); k.at(.05, -.03, -.3, () => lz(k, [[0, -.07], [.014, -.068], [.014, -.02], [.02, -.018], [.02, 0]], { n: 10, m: 'metal' })); k.at(.0, .112, .37, () => box(k, .06, .03, .05, { b: .006 })); k.at(.05, .085, -.2, () => ly(k, [[.018, 0], [.018, .03], [0, .034]], { n: 8 })) })
}
/** The breech of both guns from z0 back to z1: a block with cut corners, open at the left for the sliding wedge, a round bay for the shell behind, the crank with its lever on top. */
export function heavyBreech(k, z0, z1) {
  const a = z1 + .1, B = (x0, x1, y0, y1, f, g, o) => bar(k, [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], f, g, { b: .006, ...o }), O = (w, h, q) => [[-w, -h + q], [-w, h - q], [-w + q, h], [w - q, h], [w, h - q], [w, -h + q], [w - q, -h], [-w + q, -h]]
  bar(k, O(.21, .222, .05), a + .26, z0, { b: .01 }); bar(k, [[-.21, .078], [-.21, .17], [-.16, .222], [.16, .222], [.21, .17], [.21, .078]], z1, a + .262, { b: .01 }); bar(k, [[.21, -.078], [.21, -.17], [.16, -.222], [-.16, -.222], [-.21, -.17], [-.21, -.078]], z1, a + .262, { b: .01 }); B(-.21, -.11, -.08, .08, z1, a + .262)
  // the wedge with the plate at its right end, the bay, the striker
  B(-.2, .15, -.077, .077, a, a + .25, { m: 'metal', b: .004 }); k.at(.0, 0, a - .001, () => { lz(k, [[0, -.0015], [.072, 0]].reverse(), { n: 24, m: 'metal' }); lz(k, [[.03, 0], [.03, -.012], [.018, -.016], [0, -.016]].map(([r, z]) => [r, z]).reverse(), { n: 14, m: 'frame' }) }); k.at(-.212, -.02, (z1 + a + .262) / 2, () => { box(k, .014, .19, .2, { b: .004 }); k.at(-.01, 0, 0, () => box(k, .012, .1, .12, { b: .004 })) })
  k.at(.02, .222, a + .1, () => { box(k, .24, .024, .2, { b: .006 }); k.at(0, .012, 0, () => { box(k, .12, .07, .07, { b: .01 }); lx(k, [[0, -.12], [.03, -.118], [.03, -.075], [.046, -.07], [.046, .07], [.034, .075], [.034, .12], [0, .122]], { n: 16 }) }, [0, 0, 0]); beam(k, [-.13, .05, 0], [-.14, .07, -.3], .035, .025, { m: 'main' }); pipe(k, [[-.14, .07, -.29], [-.14, .09, -.33], [-.14, .2, -.35]], .013, 'metal', 8) }); pipe(k, [[.2, -.15, z1 + .06], [.235, -.17, z1 + .06], [.235, -.25, z1 - .0], [.12, -.26, z1 - .04]], .016, 'main', 6); k.at(.12, .222, a + .02, () => box(k, .07, .035, .05, { b: .005 })); k.at(-.13, .222, a + .05, () => ly(k, [[.022, 0], [.02, .09], [0, .095]], { n: 10, m: 'metal' }))
}
/** A heavy gun on that carriage. prof: its barrel from the breech block forward [[z, r]...], bore: half the calibre, back: how far the breech reaches behind the trunnions, up: how far the barrel is raised. */
function heavy18(rig, { prof, bore, back, up, lugs, body = fn => fn }) {
  roll(rig, [[.88, 0, HR, .3]], (k, R, W) => heavyWheel(k, R, W, { lugs }), { steer: 99 })
  rig.add('body', null, body(k => real(k, () => heavyCarriage(k, up))))
  const gun = rig.node(null, [0, HT[0] * M, HT[1] * M], [-up, 0, 0]), tip = prof[prof.length - 1][0]
  const g = rig.add('main', gun, body(k => {
    real(k, () => heavyCradle(k)); k.moving('recoil', [0, 0, 0], () => real(k, () => {
      gunTube(k, prof, { bore, n: 30 }); heavyBreech(k, -back + .42, -back)
      lz(k, [[.13, -.1], [.175, -.095], [.175, 0], [.16, .01], [.13, .015]], { n: 30, hi: [2] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; put(k, [Math.sin(a) * .1752, Math.cos(a) * .1752, -.045], [Math.sin(a), Math.cos(a), 0], () => ly(k, [[.014, 0], [0, .0006]], { n: 10, m: 'ink' })) } })
      for (const z of [.3, 1.66]) k.at(0, -.17, z, () => { box(k, .15, .14, .2, { b: .01 }); k.mirror(() => k.at(.1, -.04, 0, () => { box(k, .09, .05, .2, { b: .008 }); for (const q of [-.06, .06]) k.at(.02, .025, q, () => ly(k, [[.012, 0], [.011, .012], [0, .014]], { n: 6 })) })) })
    }))
  }))
  rig.main = { ...g, mouth: [[0, 0, tip * M]] }; return {}
}
// 15 cm sFH 18 of an artillery regiment on a barrack square in Berlin in March 1941, trails spread and spades in the ground, dark grey: a thick plain barrel without a muzzle brake, one thick cylinder above it and a riveted trough below, a slanting cylinder on each side of it, no shield but a narrow plate at the gunner, pressed wheels with eight round holes on two solid rubber tyres each.
models['de-sfh-18-150mm'] = {
  family: 'de-sfh-18', real: true, paint: GREY, paints: { dak: SAND },
  build: rig => heavy18(rig, { up: .25, back: .67, bore: .075, prof: [[-.25, .17], [-.1, .165], [.01, .146], [.65, .142], [.69, .13], [1.77, .127], [1.775, .11], [2.05, .108], [3.72, .0955], [3.755, .0955], [3.77, .092]] }),
}
// 10 cm sK 18 on a square in Posen in January 1940 at the oath of the recruits, dark grey with soft patches of dark brown: the carriage and the wheels of the 15 cm howitzer, here with blocks on the tyres for the snow, but a barrel a metre longer and much slimmer, in two steps, without a muzzle brake.
models['de-sk-18'] = {
  family: 'de-sfh-18', real: true, paint: { ...GREY, panel: '#5d5048' }, paints: { dak: SAND },
  build: rig => heavy18(rig, { up: .3, back: .67, bore: .0525, lugs: true, body: fn => k => coat(k, { camo: [patches({ size: 1.9, cover: .36, seed: 5 })] }, fn), prof: [[-.25, .17], [-.1, .165], [.01, .142], [.65, .136], [.69, .13], [1.72, .127], [1.725, .131], [1.84, .131], [1.845, .12], [2.77, .114], [2.84, .1], [4.71, .0745], [4.77, .0745], [4.79, .072]] }),
}

// ================================================================ 21 cm Mörser 18
const QT = [1.8, -2.37], QA = .08, QC = .97
/** The round plate the 21 cm Mörser 18 stands on when it fires, its middle at 0: a flat dish 2.2 m wide with a turned-up rim, walls like the spokes of a wheel between two rings, the pivot under the carriage. */
export function firingPlate(k) {
  ly(k, [[0, 0], [1.03, 0], [1.1, .03], [1.115, .05], [1.11, .065], [1.085, .06], [1.02, .03], [0, .03]], { n: 40, hi: [3] })
  k.one(() => around(18, a => k.at(0, 0, 0, () => flank(k, 0, [[.5, .03], [.5, .19], [.78, .17], [1.07, .06], [1.03, .03]], .014, { b: 0 }), [0, a, 0])))
  ly(k, [[.56, .03], [.56, .2], [.52, .205], [.5, .2], [.5, .12], [.3, .14], [.3, .3], [.26, .32], [.26, .42], [0, .42]], { n: 28, hi: [1] }); ly(k, [[.83, .03], [.83, .15], [.815, .15], [.815, .03]], { n: 32 }); around(6, a => k.at(Math.sin(a) * .42, .13, Math.cos(a) * .42, () => ly(k, [[.03, 0], [.03, .03], [0, .034]], { n: 6 })))
}
/** The plate under the tail of the 21 cm Mörser 18, flat on the ground, its middle at 0: bent up in front and behind, with walls across it and the links to the tail. */
export function tailPlate(k) {
  bent(k, [[.5, .2], [.42, .02], [-.42, .02], [-.52, .2]], -.66, .66, .016, { b: 0 })
  for (const s of [1, -1]) for (const x of [.22, .6]) flank(k, s * x, [[.44, .02], [.34, .2], [-.3, .2], [-.44, .02]], .016, { b: 0 }); for (const z of [-.2, .2]) k.at(0, .11, z, () => box(k, 1.2, .17, .016, { b: 0 }))
  for (const s of [1, -1]) for (const z of [-.24, .24]) { beam(k, [s * .24, .14, z], [s * .3, .6, z * .8], .03, .05, {}); k.at(s * .24, .2, z, () => lx(k, [[0, -.04], [.04, -.04], [.04, .04], [0, .04]], { n: 10 })) }
}
/** A walkway of steel grid, l long and w wide, its near end at 0, along -Z. */
const grid = (k, w, l) => { k.one(() => { for (const x of [-w / 2, w / 2]) k.at(x, 0, -l / 2, () => brick(k, .02, .05, l, {})); for (const x of [-w / 4, 0, w / 4]) k.at(x, .008, -l / 2, () => brick(k, .014, .018, l, {})); const n = Math.round(l / .12); for (let i = 0; i <= n; i++) k.at(0, .012, -i / n * l, () => brick(k, w, .02, .04, {})) }); k.at(0, -.012, -l / 2, () => brick(k, w, .006, l, { m: 'frame' })) }
/** What the 21 cm Mörser 18 stands on in its firing place, without wheels and gun: the round plate, the lower carriage with its walkways, the tail with its springs on a plate of its own, the frame in front with the mudguards, and the upper carriage that slides back on it. In metres, the ground at 0, the axle of the lifted wheels at z = 0. */
export function mrsCarriage(k) {
  // the round plate; two small rollers run on it when the whole gun is turned around
  k.at(0, 0, -1.42, () => firingPlate(k)); k.mirror(() => k.at(.3, .28, -.66, () => { lx(k, [[0, -.025], [.07, -.025], [.07, .025], [0, .025]], { n: 14, m: 'metal' }); for (const x of [-.036, .036]) beam(k, [x, 0, 0], [x, .2, -.04], .012, .04, { b: 0 }) })); k.at(0, 0, -4.95, () => tailPlate(k))
  // the lower carriage: two deep riveted sides with a floor, closed in front and open behind
  const X = .45, top = z => lerp(.98, 1.1, (-.72 - z) / 3.63), low = z => (z > -1.9 ? .45 : lerp(.45, .66, (-1.9 - z) / 2.45))
  k.at(0, .47, -1.3, () => box(k, .86, .03, 1.2, { b: 0 })); k.at(0, .575, -3.12, () => box(k, .86, .03, 2.44, { b: 0 }), [.0855, 0, 0]); k.at(0, .72, -.74, () => box(k, .88, .52, .03, { b: .004 })); k.at(0, .95, -1.35, () => box(k, .86, .04, 1.25, { b: .004 }))
  k.mirror(s => {
    flank(k, X, [[-.72, .45], [-.72, .98], [-4.35, 1.1], [-4.35, .66], [-1.9, .45]], .024, { b: .004 }); beam(k, [X + .035, .975, -.74], [X + .035, 1.095, -4.33], .07, .016, { b: 0 }); beam(k, [X + .018, .93, -.74], [X + .018, 1.05, -4.33], .012, .07, { b: 0 }); rivets(k, [X + .025, .925, -.8], [X + .025, 1.045, -4.28], 28, [1, 0, 0], .011); beam(k, [X + .018, .49, -.76], [X + .018, .49, -1.9], .012, .07, { b: 0 }); beam(k, [X + .018, .49, -1.9], [X + .018, .7, -4.33], .012, .07, { b: 0 }); rivets(k, [X + .025, .49, -1.95], [X + .025, .695, -4.28], 20, [1, 0, 0], .011)
    for (const z of [-1.15, -2.95, -3.65, -4.28]) { k.at(X + .018, (top(z) + low(z)) / 2, z, () => box(k, .012, top(z) - low(z) - .1, .09, { b: .002 })); for (const q of [-.025, .025]) rivets(k, [X + .025, low(z) + .12, z + q], [X + .025, top(z) - .14, z + q], 4, [1, 0, 0], .01) }
    // two long tubes with their forks, a round lid in front, a jack
    rod(k, [X + .09, .6, -1.95], [X + .09, .74, -4.12], .034, { m: 'main', n: 12 }); k.at(X + .07, .745, -4.16, () => box(k, .12, .1, .12, { b: .008 })); k.at(X + .07, .6, -1.93, () => box(k, .1, .09, .05, { b: .008 })); rod(k, [X + .1, .8, -2.35], [X + .1, .9, -4.1], .02, { m: 'main', n: 8 }); for (const t of [.05, .55, 1]) k.at(...between([X + .1, .8, -2.35], [X + .1, .9, -4.1], t), () => lz(k, [[.02, -.05], [.034, -.045], [.034, .045], [.02, .05]], { n: 10 }))
    k.at(X + .01, .79, -1.5, () => { lx(k, [[.17, 0], [.17, .02], [.155, .035], [.05, .05], [.05, .09], [0, .1]], { n: 26, hi: [1] }); ringBolts(k, 8, .145, .035, .012) }); turned(k, [X + .12, .14, -1.02], [X + .12, .82, -1.02], [[0, 0], [.09, 0], [.09, .02], [.045, .035], [.045, .3], [.06, .31], [.06, -.02, 1], [0, 0, 1]], { n: 14 })
    // the walkway on its legs, the two small treads for the gunners
    k.at(.8, .47, -1.62, () => grid(k, .38, 2.55), [.055, 0, 0]); for (const z of [-1.8, -3.0, -4.0]) { const y = .47 + (-1.62 - z) * .055; beam(k, [X, y + .06, z], [.97, y - .03, z], .03, .04, { b: 0 }); pipe(k, [[.96, y, z], [.96, .12, z]], .014, 'main', 6) }
    k.at(.66, 1.0, -2.05, () => grid(k, .26, .34)); k.at(.66, 1.0, -2.82, () => grid(k, .26, .34)); for (const z of [-2.2, -2.97]) beam(k, [X, .8, z], [.76, .98, z], .03, .03, { b: 0 })
  })
  // the tail: two deep beams with a deck, hinged to the carriage and held by two long springs
  k.mirror(s => {
    const T = [[-4.36, 1.02], [-4.72, .9], [-5.3, .9], [-5.75, 1.02], [-6.1, .96], [-6.5, .87], [-7.02, .84], [-7.02, .66], [-6.3, .52], [-5.4, .5], [-4.7, .56], [-4.36, .68]]; flank(k, .38, T, .05, { b: .006 }); rivets(k, [.407, .62, -4.8], [.407, .6, -6.2], 9, [1, 0, 0], .011); rivets(k, [.407, .84, -4.85], [.407, .84, -5.5], 6, [1, 0, 0], .011)
    k.at(.42, .84, -4.42, () => lx(k, [[0, -.05], [.08, -.05], [.08, .05], [.05, .07], [0, .07]], { n: 18 }))
    const a = [.5, 1.05, -4.36], b = [.5, .98, -5.42]; turned(k, a, b, [[0, 0], ...Array.from({ length: 35 }, (_, i) => [i % 2 ? .068 : .042, .02 + i * .0297]), [0, 0, 1]], { n: 9, hi: [] }); k.at(...a, () => box(k, .12, .13, .06, { b: .01 })); k.at(.46, .98, -5.47, () => { lx(k, [[0, -.08], [.07, -.08], [.07, .08], [.05, .1], [0, .1]], { n: 16 }) }); k.at(.44, .8, -4.78, () => { beam(k, [.02, .22, .0], [.03, -.12, .06], .03, .05, {}); k.at(.03, -.14, .06, () => { lx(k, [[.0, -.03], [.11, -.03], [.11, .02], [.09, .03], [.06, .03], [.05, .02], [0, .02]], { n: 16 }) }) })
    // a hand wheel, the upright lever, the block with its cross bolt
    k.at(.5, .76, -5.78, () => { lx(k, [[.03, -.12], [.03, .0], [.1, -.005], [.115, -.02], [.135, -.01], [.135, .02], [.115, .03], [.1, .012], [.03, .02], [.03, .05], [0, .055]], { n: 18 }) }); beam(k, [.47, .5, -6.18], [.47, 1.12, -6.02], .05, .06, { b: .01 }); beam(k, [.44, 1.02, -6.05], [.42, .74, -6.42], .03, .03, {})
    k.at(.45, .68, -6.5, () => { box(k, .07, .06, .4, { b: .01 }); for (const z of [-.15, .16]) k.at(0, 0, z, () => lx(k, [[0, -.05], [.045, -.05], [.045, .05], [0, .05]], { n: 10 })) }); pipe(k, [[.24, .86, -6.86], [.24, .98, -6.84], [.24, .99, -6.95], [.24, .86, -6.98]], .014, 'metal', 6)
  })
  k.at(0, .6, -5.35, () => box(k, .72, .04, 1.4, { b: 0 })); k.at(0, .85, -6.6, () => box(k, .74, .035, .84, { b: .004 })); k.one(() => { for (let i = 0; i < 7; i++) k.at(.16, .872, -6.3 - i * .06, () => brick(k, .3, .012, .02, {})) }); k.at(0, .74, -7.03, () => box(k, .84, .2, .03, { b: .005 })); k.at(0, .84, -6.9, () => k.plate([[-.42, -.14], [-.42, .1], [.42, .1], [.42, -.14], [.2, -.3], [-.2, -.3]], .025, { b: .004 })); k.at(0, .86, -7.06, () => ly(k, [[.06, 0], [.1, 0], [.1, .05], [.06, .05], [.06, 0]], { n: 20 }))
  k.at(.16, .98, -6.0, () => { k.at(0, 0, 0, () => k.loft([{ y: -.13, p: [[-.17, -.1], [.17, -.1], [.17, .1], [-.17, .1]] }, { y: .12, p: [[-.15, -.07], [.15, -.07], [.15, .08], [-.15, .08]] }], { m: 'main' })); k.at(.17, .0, 0, () => { lx(k, [[.15, 0], [.15, .02], [.14, .026], [0, .026]], { n: 6 }); lx(k, [[.035, .02], [.035, .07], [0, .08]], { n: 10 }); around(3, a => pipe(k, [[.06, 0, 0], [.07, Math.cos(a) * .12, Math.sin(a) * .12]], .012, 'metal', 5)) }) }); k.at(-.2, .96, -6.05, () => box(k, .2, .22, .26, { b: .015 })); k.at(0, .98, -5.15, () => lz(k, [[0, -.5], [.05, -.5], [.05, -.3], [.085, -.28], [.085, .3], [.05, .32], [.05, .5], [0, .5]], { n: 16 }))
  // in front: two beams with the gear that lifts the wheels, rollers and hooks for the barrel wagon, the long bar
  k.at(0, .82, .05, () => box(k, .74, .1, 1.5, { b: .01 })); k.at(0, .9, .32, () => box(k, .5, .1, .5, { b: .012 })); k.at(0, .9, .6, () => lz(k, [[.14, 0], [.14, .04], [.12, .05], [0, .05]], { n: 20 })); rod(k, [-.98, QC, 0], [.98, QC, 0], .085, { m: 'main', n: 16 }); rod(k, [-.8, .6, -.45], [.8, .6, -.45], .1, { m: 'main', n: 16 }); rod(k, [-.78, .98, .92], [.78, .98, .92], .036, { m: 'main', n: 12 }); turned(k, [-.36, 1.22, -.3], [.36, 1.22, -.3], [[0, 0], [.12, 0], [.13, .02], [.13, .05], [.105, .06], [.105, -.06, 1], [.13, -.05, 1], [.13, -.02, 1], [.12, 0, 1], [0, 0, 1]], { n: 22, hi: [] }); turned(k, [-.3, 1.05, .74], [.3, 1.05, .74], [[0, 0], [.05, 0], [.05, 0, 1], [0, 0, 1]], { n: 14, hi: [] })
  k.mirror(s => {
    beam(k, [.42, .84, -.74], [.42, .88, .8], .07, .18, { b: .01 }); pipe(k, [[.78, .98, .92], [.8, 1.02, .72], [.62, 1.05, .62], [.45, 1.0, .5]], .034, 'main', 8); k.at(.34, 1.05, .74, () => { k.at(0, 0, 0, () => flank(k, 0, [[-.09, -.12], [-.1, .02], [-.05, .09], [.05, .09], [.09, .04], [.05, .0], [.02, .03], [-.03, .01], [-.02, -.05], [.06, -.12]], .05, { b: .006 })) }); k.at(.52, 1.05, .74, () => lx(k, [[0, -.12], [.06, -.12], [.06, .06], [.085, .065], [.085, .12], [0, .12]], { n: 16 })); beam(k, [.68, 1.02, .76], [.68, 1.28, .68], .07, .09, { b: .012 }); k.at(.68, 1.28, .68, () => lx(k, [[0, -.07], [.05, -.07], [.05, .07], [0, .07]], { n: 12 }))
    k.at(.42, 1.2, .58, () => bar(k, [[-.1, -.12], [-.1, .12], [-.04, .12], [-.02, .05], [.02, .05], [.04, .12], [.1, .12], [.1, -.12]], -.03, .03, { b: .005 })); pipe(k, [[.38, 1.0, .5], [.44, 1.16, .2], [.6, 1.34, .05], [.72, 1.28, -.25], [.6, 1.02, -.5]], .035, 'main', 8)
    // the toothed arc that swings the wheel up, the drum of the brake
    k.at(.74, QC, -.05, () => { lx(k, [[.27, -.03], [.33, -.03], [.33, .03], [.27, .03], [.27, -.03]], { n: 26 }); k.one(() => { for (let i = 0; i < 20; i++) { const a = PI * .55 + i / 19 * PI * .9; k.at(0, Math.cos(a) * .345, Math.sin(a) * .345, () => brick(k, .05, .03, .024, {}), [a, 0, 0]) } }); for (const a of [.5, 2.6, 4.7]) k.at(0, 0, 0, () => k.at(0, .18, 0, () => box(k, .04, .24, .07, { b: .006 })), [a, 0, 0]) }); k.at(.98, QC, 0, () => lx(k, [[0, -.14], [.2, -.14], [.33, -.1], [.345, -.08], [.345, .03], [.3, .05]], { n: 24 }))
    // the mudguard: a round arch with a straight flap in front and behind, a bent tube at each corner
    const A = 1.02, P = [[1.06, 1.18], [.93, 1.45], ...Array.from({ length: 13 }, (_, i) => { const a = lerp(A, -A, i / 12); return [Math.sin(a) * .95, QC + Math.cos(a) * .95] }), [-.93, 1.45], [-1.06, 1.18]]; bent(k, P, .93, 1.33, .045); for (const q of [1, -1]) { pipe(k, [[1.3, 1.44, q * .96], [1.0, 1.45, q * .965], [.88, 1.42, q * .93], [.84, 1.25, q * .8], [.74, 1.1, q * .7]], .024, 'main', 7); k.at(1.13, 1.15, q * 1.085, () => lz(k, [[.03, -.02], [.05, -.02], [.05, .03], [.03, .03], [.03, -.02]], { n: 12 })) }
  })
  // the upper carriage: two tall sides with a broad flange, a strut behind the trunnion, gussets, the riveted plate across behind
  k.mirror(s => {
    const Q = .39, U = [[-.95, 1.02], [-.95, 1.3], [-1.35, 1.38], [-2.18, 1.78], [-2.28, 1.9], [-2.46, 1.9], [-2.58, 1.8], [-3.1, 1.66], [-4.3, 1.42], [-4.48, 1.4], [-4.48, 1.14], [-4.3, 1.12]]; flank(k, Q, U, .024, { b: .004 }); for (let i = 1; i < 9; i++) if (i !== 4) { const [a, b] = [U[i], U[i + 1]]; beam(k, [Q + .05, a[1], a[0]], [Q + .05, b[1], b[0]], .1, .018, { b: 0 }) } rivets(k, [Q + .05, 1.664, -3.14], [Q + .05, 1.43, -4.26], 12, [0, 1, -.2], .011); rivets(k, [Q + .012, 1.56, -3.3], [Q + .012, 1.32, -4.4], 9, [1, 0, 0], .011)
    beam(k, [Q + .03, 1.06, -.96], [Q + .03, 1.16, -4.46], .05, .05, { b: 0 }); for (const [z, y] of [[-1.35, 1.34], [-2.02, 1.66], [-3.02, 1.64]]) k.at(Q + .04, (y + 1.08) / 2, z, () => box(k, .06, y - 1.08, .025, { b: .003 })); rod(k, [Q + .07, 1.74, -2.66], [Q + .06, 1.2, -3.5], .055, { m: 'main', n: 12 }); flank(k, Q + .1, [[-3.25, 1.12], [-3.42, 1.44], [-3.66, 1.38], [-3.66, 1.13]], .014, { b: .003 }); flank(k, Q + .1, [[-1.3, 1.06], [-1.1, 1.32], [-1.55, 1.4], [-1.75, 1.1]], .014, { b: .003 })
    k.at(Q, QT[0], QT[1], () => lx(k, [[.13, -.04], [.13, .06], [.12, .07], [.075, .07], [.07, .09], [.05, .1], [0, .1]], { n: 24, hi: [1] }))
    // the long cylinder that balances the barrel stands on a fork
    const c = Math.cos(.5), n = Math.sin(.5), H = [.5, .34], head = [.52, QT[0] + n * H[0] + c * H[1], QT[1] + c * H[0] - n * H[1]], foot = [.57, 1.38, -.98], d = unit(sub(head, foot)); k.at(...foot, () => { lx(k, [[0, -.1], [.05, -.1], [.05, .1], [0, .1]], { n: 12 }); for (const x of [-.07, .07]) flank(k, x, [[-.08, -.3], [-.07, .04], [0, .08], [.07, .04], [.08, -.3]], .025, { b: .004 }) }); turned(k, foot, head, [[0, .03], [.07, .04], [.1, .08], [.1, .42], [.116, .43], [.116, -.1, 1], [.105, -.06, 1], [.06, -.04, 1], [.05, 0, 1], [0, 0, 1]], { n: 20, hi: [3] }); k.at(...head, () => lx(k, [[0, -.07], [.06, -.065], [.06, .08], [0, .085]], { n: 14 }))
  })
  k.at(0, 1.27, -4.47, () => { box(k, .8, .26, .03, { b: .004 }); k.at(0, .13, .05, () => box(k, .84, .02, .14, { b: .003 })) }); rivets(k, [-.36, 1.411, -4.43], [.36, 1.411, -4.43], 11, [0, 1, 0], .011)
  // at the left: the hand wheel and its round case on one column, the sight on its box; a small crank behind
  k.at(.62, 1.35, -2.42, () => { lx(k, [[0, -.1], [.19, -.1], [.21, -.085], [.21, -.03], [.19, -.015], [.06, .0], [.06, .1], [0, .11]], { n: 30, hi: [2] }); ringBolts(k, 10, .17, -.014, .011) }); turned(k, [.62, 1.35, -2.62], [.78, 1.35, -2.62], [[0, 0], [.06, 0], [.06, .05], [.035, .06], [.035, 0, 1], [0, 0, 1]], { n: 12 }); k.at(.62, 1.35, -2.52, () => box(k, .1, .1, .22, { b: .012 })); k.at(.8, 1.35, -2.62, () => { lx(k, [[.2, -.016], [.222, -.016], [.23, 0], [.222, .016], [.2, .016], [.193, 0], [.2, -.016]], { n: 32, m: 'main', hi: [] }); for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .11, 0, () => box(k, .012, .18, .035, { b: .004 })), [i * PI * .4, 0, 0]); lx(k, [[0, -.02], [.04, -.02], [.04, .03], [0, .035]], { n: 12 }) })
  k.at(.64, 1.16, -2.52, () => k.loft([{ y: -.3, p: [[-.05, -.09], [.05, -.09], [.05, .09], [-.05, .09]] }, { y: .14, p: [[-.035, -.04], [.035, -.04], [.035, .04], [-.035, .04]] }], { m: 'main' })); k.at(.52, 1.88, -2.55, () => { box(k, .2, .22, .24, { b: .02 }); k.at(.1, .03, .06, () => lx(k, [[.075, 0], [.075, .04], [.06, .05], [.03, .05], [.03, .08], [0, .084]], { n: 20, m: 'frame' })) }); k.at(.66, 2.06, -2.46, () => { ly(k, [[.03, -.14], [.03, -.03], [.045, -.025], [.045, .015], [.026, .02], [.026, .08]], { n: 12, m: 'frame' }); k.at(0, .12, 0, () => box(k, .06, .09, .07, { m: 'frame', b: .008 })); lx(k, [[0, -.07], [.04, -.07], [.04, -.02], [.02, -.015]], { n: 12, m: 'frame' }); k.at(0, .16, 0, () => ly(k, [[.024, 0], [.024, .12], [.032, .125], [.032, .17], [0, .175]], { n: 12, m: 'frame' })); k.at(0, .305, .033, () => lz(k, [[.02, 0], [0, .002]], { n: 12, m: 'glass' })); rod(k, [0, .12, -.03], [0, .15, -.16], .014, { m: 'frame', n: 8 }) }); k.at(.44, 1.36, -3.72, () => { lx(k, [[0, 0], [.03, 0], [.03, .07], [0, .075]], { n: 10 }); pipe(k, [[.06, 0, 0], [.06, .12, .02], [.14, .12, .02]], .012, 'metal', 6) })
}
/** What the barrel of the 21 cm Mörser 18 lies in, the trunnions at 0: the long box below it, two yokes around it, the curved arms to the balancing cylinders, the thick cylinder on top. */
export function mrsCradle(k) {
  const Y = QA; k.at(0, Y, 0, () => {
    const B = [[-.27, -.29], [-.27, -.56], [-.2, -.67], [.2, -.67], [.27, -.56], [.27, -.29]]; bar(k, [...B].reverse(), -1.12, 1.42, { b: .006 }); k.at(0, -.46, 1.425, () => { k.at(0, .03, 0, () => box(k, .44, .3, .02, { b: .004 })); lz(k, [[.09, 0], [.09, .03], [.07, .04], [.04, .04], [.04, .06], [0, .065]], { n: 18 }); for (const x of [-.18, .18]) rivets(k, [x, -.06, .01], [x, .15, .01], 4, [0, 0, 1], .011) })
    k.mirror(() => { beam(k, [.28, -.33, -1.1], [.28, -.33, 1.4], .014, .07, { b: 0 }); rivets(k, [.288, -.33, -1.05], [.288, -.33, 1.36], 20, [1, 0, 0], .011); k.at(.23, -.275, .15, () => box(k, .07, .04, 2.5, { b: .005 })); k.at(.13, -.48, -1.13, () => { box(k, .07, .26, .05, { b: .006 }) }); k.at(.275, -.44, -.98, () => { box(k, .05, .13, .14, { b: .008 }); k.at(.03, 0, 0, () => lx(k, [[.05, 0], [.05, .04], [.025, .05], [.025, .1], [0, .105]], { n: 12 })) }) }); k.at(0, -.44, -1.122, () => box(k, .2, .22, .01, { m: 'ink', b: 0 })); k.at(.3, -.2, 1.06, () => lx(k, [[0, -.09], [.1, -.09], [.1, -.06], [.085, -.05], [.085, .02], [.1, .03], [.1, .055], [.07, .06], [.045, .05], [.045, .07], [0, .075]], { n: 18 }))
    // the yokes and the plates between them, the bridge under the cylinder
    const A = [[-.33, -.32], [-.33, .2], [-.2, .35], [.2, .35], [.33, .2], [.33, -.32], [.262, -.32], ...round([0, 0], .262, PI / 2, -PI / 2, 12), [-.262, -.32]]; bar(k, [...A].reverse(), -.48, -.36, { b: .006 }); bar(k, [...A].reverse(), .06, .2, { b: .006 }); k.mirror(() => { k.at(.315, -.07, -.15, () => box(k, .03, .5, .46, { b: .004 })); rivets(k, [.332, -.26, -.42], [.332, .14, -.42], 5, [1, 0, 0], .012); rivets(k, [.332, -.26, .13], [.332, .14, .13], 5, [1, 0, 0], .012); k.at(.31, -Y, 0, () => lx(k, [[.14, 0], [.14, .03], [.09, .04], [.09, .08]], { n: 22 })); flank(k, .12, [[-.5, .33], [-.46, .47], [-.36, .47], [-.3, .38], [.02, .38], [.08, .47], [.18, .47], [.22, .33]], .025, { b: .004 })
      // the curved arm
      const C = [[.57, .2], [.55, .32], [.47, .38], [.36, .36], [.26, .26], [.2, .1], [.12, -.04], [.02, -.18], [-.1, -.16], [-.1, .0], [.03, .07], [.1, .2], [.2, .36], [.32, .46], [.46, .49], [.6, .42], [.66, .26]].map(([z, y]) => [z * .93, y - .1]); flank(k, .44, C, .05, { b: .008 }) })
    k.at(.345, .3, -.12, () => box(k, .014, .46, .3, { b: .003 }))
    // the thick cylinder: the front half slimmer, collars, the valve and its tube behind
    k.at(0, .5, 0, () => { lz(k, [[0, -.96], [.03, -.96], [.03, -.87], [.055, -.865], [.055, -.77], [.11, -.755], [.11, -.7], [.165, -.68], [.165, -.3], [.172, -.295], [.172, -.22], [.162, -.215], [.162, .1], [.172, .105], [.172, .19], [.15, .2], [.15, .9], [.14, .935], [.07, .94], [.07, .97], [0, .975]], { n: 28, hi: [8, 12] }); ringFace(k, 12, .125, .932, .012); for (const x of [-.07, .07]) k.at(x, .15, -.52, () => ly(k, [[.022, 0], [.022, .06], [.03, .065], [.03, .09], [0, .095]], { n: 10 })) })
  })
}
/** Bolt heads in a circle on a face that looks along +Z. */
const ringFace = (k, n, R, z, r) => k.one(() => around(n, a => k.at(Math.sin(a) * R, Math.cos(a) * R, z, () => lz(k, [[r, 0], [r * .9, r], [0, r * 1.1]], { n: 6 }))))
// 21 cm Mörser 18 of an army coastal battery at Eigerøy in Norway in 1941, ready to fire, dark grey: the round plate lies on the ground and the cast wheels with five high arms are cranked up under their mudguards; a barrel as thick as a man in two steps, a fat cylinder above it, a long cylinder on each side that holds it up, the upper carriage that slides back on the lower one, two springs on the tail.
models['de-moerser-18-210mm'] = {
  family: 'de-moerser-18', real: true, paint: GREY, paints: { dak: SAND },
  build(rig) {
    const up = .5, axle = rig.node(null, [0, (QC - .78) * M, 0]); roll(rig, [[1.1, 0, .78, .29]], (k, R, W) => castStar(k, R, W, 5, 36), { steer: 99, node: axle })
    rig.add('body', null, k => real(k, () => mrsCarriage(k)))
    const gun = rig.node(null, [0, QT[0] * M, QT[1] * M], [-up, 0, 0]), tip = 5.04, g = rig.add('main', gun, k => {
      real(k, () => mrsCradle(k)); k.moving('recoil', [0, 0, 0], () => real(k, () => k.at(0, QA, 0, () => {
        gunTube(k, [[-.98, .25], [-.64, .25], [-.635, .268], [-.52, .268], [-.515, .234], [2.56, .218], [2.6, .214], [2.61, .184], [tip - .03, .172], [tip, .166]], { bore: .1055, n: 32 }); k.at(0, 0, 0, () => heavyBreech(k, -.97 / 1.2, -1.475 / 1.2), [0, 0, 0], 1.2); k.one(() => { begin(k, 'ink'); for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, e = .045, r = .105, p = (b, z) => [Math.cos(b) * r, Math.sin(b) * r, z]; face(k, p(a - e, tip - .004), p(a + e, tip - .004), p(a + e, tip - .2), p(a - e, tip - .2), [-Math.cos(a), -Math.sin(a), 0]) } })
        for (const z of [-.75, .9]) k.at(0, -.25, z, () => box(k, .3, .1, .3, { b: .01 }))
      })))
    })
    rig.main = { ...g, mouth: [[0, QA * M, tip * M]] }; return {}
  },
}
