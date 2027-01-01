// The British rocket launcher on two wheels, set down to fire. Real metres inside real(); +X is its left side, +Z the way it fires (and its tow bar), y = 0 the ground.
import { lerp } from '../../forms.js'
import { begin } from './uk-gun-17pdr.js'
import { M, beam, bent, brick, box, panel, painted, pipe, put, real, rivets, roll, tire } from './rolling.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, GREEN = { main: '#636949', frame: '#41453a', trim: '#e2a736', panel: '#c0392b', metal: '#b9bab4', rubber: '#3a3937', glow: '#ffc54a', accent: '#1f7a55', ink: '#14140f', glass: '#e9ebe2' }
/** Main measures: the trunnion of the tubes, how far they are raised, the middle of a tube in a row, the heights of the rows over the trunnion, mouth and back end of a tube, its radius. */
export const MATTRESS = { at: [0, 1.015, .052], up: PI / 6, rows: [0, 1, 2, 3, 4].map(j => .214 + .16 * j), cols: [.44, .28, .12, -.12, -.28, -.44], mouth: .1, back: -1.28, plates: [-.045, -.885], r: .0725 }
const T = MATTRESS, lz = (k, p, o) => k.lathe(p, { axis: 'z', ...o })

/** A small painted mark on a tube of radius R along Z, at angle t and at z: w and h half its sides, d = 1: a diamond. hi: light, as worn metal. */
const mark = (k, R, t, z, w, h, { d = 0, hi = 0 } = {}) => { const C = Math.cos(t), S = Math.sin(t), p = (u, v) => [S * R + C * u, C * R - S * u, z + v], P = d ? [p(-w, 0), p(0, h), p(w, 0), p(0, -h)] : [p(-w, -h), p(-w, h), p(w, h), p(w, -h)]; k.quad(...P, [S, C, 0], undefined, hi) }
/** The head of a 3-inch rocket as it stands out of a tube whose mouth is at z = 0: yellow, a green ring in the middle, a red one at the shoulder, a grey cap on the fuse, two rows of small black letters. n: how many sides. */
export function rocketHead(k, n = 12) {
  const r = .064, ids = []; lz(k, [[r, -.02], [r, .115]], { m: 'trim', n }); ids.push(k.piece); lz(k, [[r + .0008, .115], [r + .0008, .139]], { m: 'accent', n }); lz(k, [[r, .139], [r, .235], [.0625, .254]], { m: 'trim', n, soft: true }); ids.push(k.piece)
  lz(k, [[.0625, .254], [.055, .275]], { m: 'panel', n }); lz(k, [[.055, .275], [.04, .297], [.03, .3]], { m: 'trim', n }); lz(k, [[.035, .297], [.035, .308], [.028, .312], [.028, .372], [.021, .389], [0, .39]], { m: 'metal', n: 10, hi: [4] })
  for (const [z, c, on] of [[.215, '1101111101', 1], [.17, '110110111', 1], [.07, '11111', 0]]) painted(k, ids[on], () => { begin(k, 'ink'); for (const s of [1, -1]) [...c].forEach((q, i) => { if (q === '1') mark(k, r + .0014, s * 1.25 + (i - c.length / 2) * .13, z, i % 3 ? .0023 : .003, .0065) }) })
}
/** A tube, open in front: its bore is dark. dots: the sides (angles, 0 = up, PI / 2 = +X) on which the rows of punched dents of its inner spiral show. */
export function rocketTube(k, { n = 14, dots = [], full = true } = {}) {
  const { mouth: a, back: b, r } = T, q = r - .006; lz(k, [[r, b], [r, a], [q, a], [q, a - .1]], { n, hi: [1] }); const id = k.piece; lz(k, [[q - .001, a - .06], [0, a - .06]], { m: 'ink', n: 10 })
  if (full) lz(k, [[0, b + .05], [q, b + .05], [q, b], [r, b]], { n, m: 'frame' })
  if (dots.length) painted(k, id, () => { begin(k); for (const w of dots) for (let i = 0; i < 44; i++) { const z = lerp(b + .03, a - .03, i / 43); if (T.plates.every(q => Math.abs(z - q) > .03)) mark(k, r + .0014, w + (z - (a + b) / 2) * .42, z, .0045, .0045, { d: 1, hi: 1 }) } })
}
/** The pack of 30 tubes around its trunnion, along +Z: five rows of six, each row two threes with a gap, in two plates of steel, with its sight on the left. loaded: which tubes hold a rocket. Returns the mouths. */
export function mattressPack(k, { loaded = () => true } = {}) {
  const mouth = [], top = T.rows[4], a = T.mouth
  T.rows.forEach((y, j) => T.cols.forEach((x, i) => {
    const s = Math.sign(x), edge = i === 0 || i === 5, dots = [...(j === 4 ? [-.5, .5] : []), ...(edge ? [s * 1.25, s * 1.85] : [])]
    k.at(x, y, 0, () => { rocketTube(k, { dots }); if (loaded(i, j)) k.at(0, 0, a, () => rocketHead(k)) }); mouth.push([x, y, a + .4])
    // the small lock under each mouth
    k.at(x + s * .05, y - .062, T.plates[0] + .035, () => brick(k, .022, .03, .035, { m: edge || !j ? 'main' : 'frame' }))
  }))
  // the two plates that hold them, their edges bent back; the deep apron under the lowest row in front
  for (const [z, y0] of [[T.plates[0], .02], [T.plates[1], .115]]) {
    const h = top + .085, P = [[.535, y0], [.535, h], [-.535, h], [-.535, y0]].map(([x, y]) => [x, y, z]); panel(k, P, { out: [0, 0, 1], th: .01 })
    for (const s of [1, -1]) k.at(s * .532, (h + y0) / 2, z - .014, () => { brick(k, .008, h - y0, .045); k.at(s * .001, 0, .024, () => brick(k, .009, h - y0, .004, { m: 'metal' })) }); k.at(0, h - .003, z - .014, () => brick(k, 1.07, .008, .045))
    for (const s of [1, -1]) rivets(k, [s * .521, y0 + .07, z + .001], [s * .521, h - .1, z + .001], 5, [0, 0, 1], .011)
  }
  rivets(k, [-.5, .115, T.plates[0] + .001], [.5, .115, T.plates[0] + .001], 9, [0, 0, 1], .009); put(k, [.2, .065, T.plates[0] + .001], [0, 0, 1], () => brick(k, .085, .004, .07, { m: 'glass' }))
  // what they lie on: two long rails, cross pieces, cheeks down to the trunnion
  for (const s of [1, -1]) { k.at(s * .3, .085, -.48, () => brick(k, .05, .09, .84)); k.at(s * .49, .085, -.48, () => brick(k, .035, .05, .84)); panel(k, [[s * .33, .1, -.06], [s * .33, .1, -.42], [s * .33, -.055, -.06], [s * .33, -.055, .05], [s * .33, .03, .05]], { out: [s, 0, 0], th: .018 }) }
  for (const z of [-.2, -.55, -.85]) k.at(0, .065, z, () => brick(k, 1.0, .05, .05, { m: 'frame' })); pipe(k, [[-.4, 0, 0], [.4, 0, 0]], .034, 'main', 10)
  // behind: a pipe down each side for the wires, joined to every row, and the leads that hang out of the tubes
  for (const s of [1, -1]) { pipe(k, [[s * .505, T.rows[0] - .05, -1.23], [s * .525, top + .03, -1.23]], .011, 'frame', 5); for (const y of T.rows) k.at(s * .512, y - .055, -1.23, () => lz(k, [[0, -.024], [.021, -.02], [.021, .02], [0, .024]], { n: 7 })) }
  k.one(() => { T.rows.forEach((y, j) => T.cols.forEach((x, i) => { const d = ((i * 7 + j * 5) % 4 - 1.5) * .012; k.tube([[x, y, T.back + .04], [x + d, y - .02, T.back - .035], [x + d * 2, y - .085, T.back - .05]], .0055, { m: 'ink', n: 3, step: 2 }); k.at(x + d * 2, y - .1, T.back - .05, () => brick(k, .018, .035, .018, { m: 'metal' })) })) })
  // the flat tie across the top on the left
  beam(k, [.5, top + .09, T.plates[0] - .01], [.4, top + .09, T.plates[1] + .01], .035, .01, { b: 0 })
  // the sight on the left behind: its arm on the plate, the knob, the head with its eyepiece, the white table
  k.at(.565, -.06, -.71, () => {
    k.at(-.005, .86, -.08, () => brick(k, .045, .05, .23));
    k.at(0, .79, 0, () => brick(k, .06, .16, .1)); k.at(.03, .77, -.06, () => { k.lathe([[.024, 0], [.024, .06], [.03, .065], [.03, .09], [0, .094]], { axis: 'x', m: 'metal', n: 10 }) }); k.at(0, .9, .02, () => brick(k, .05, .07, .07, { m: 'frame' })); k.at(.0, .96, .03, () => { k.lathe([[.034, -.03], [.034, .04], [.022, .05], [.022, .1], [.03, .105], [.03, .125], [0, .13]], { m: 'frame', n: 10 }); lz(k, [[0, -.09], [.016, -.09], [.013, 0]], { m: 'ink', n: 8 }) })
    for (const s of [1, -1]) k.at(0, 1.0, .03 + s * .05, () => brick(k, .02, .03, .04, { m: 'frame' })); k.at(.034, .87, -.1, () => { brick(k, .006, .08, .1, { m: 'glass' }); k.at(-.005, 0, 0, () => brick(k, .006, .092, .112, { m: 'frame' })) })
  })
  return mouth
}
/** The tread of its road tyre: four grooves in a small zigzag between five ribs, and short cuts all along both shoulders. */
function zigzag(k, r, h) {
  const N = 52, on = (q, a, x) => [x, Math.cos(a) * q, Math.sin(a) * q], A = i => i / N * PI * 2
  k.one(() => {
    begin(k, 'ink')
    for (const x of [-.42, -.14, .14, .42]) for (let i = 0; i < N; i++) { const [a, b] = [A(i), A(i + 1)], [p, q] = i % 2 ? [.035, -.035] : [-.035, .035], t = (a + b) / 2; k.quad(on(r * 1.005, a, h * (x + p - .03)), on(r * 1.005, b, h * (x + q - .03)), on(r * 1.005, b, h * (x + q + .03)), on(r * 1.005, a, h * (x + p + .03)), [0, Math.cos(t), Math.sin(t)]) }
    for (const s of [1, -1]) for (let i = 0; i < N * 1.5; i++) { const a = i / N / 1.5 * PI * 2, e = .009, P = [on(r * .999, a - e, s * h * .66), on(r * .999, a + e, s * h * .66), on(r * .963, a + e, s * h * .86), on(r * .963, a - e, s * h * .86)]; k.quad(...(s < 0 ? P.reverse() : P), [s * .5, Math.cos(a) * .87, Math.sin(a) * .87]) }
  })
}
/** Its wheel: a road tyre with zigzag grooves, a deep dish, the long sleeve of the hub with its big nut. */
export const mattressWheel = (k, r, w) => real(k, () => {
  r /= M; w /= M; const h = w / 2, lx = (p, o) => k.lathe(p, { axis: 'x', n: 22, ...o }); tire(k, r, w, { tread: 'none', rim: .52 }); zigzag(k, r, h); lx([[0, -h * .6], [.12, -h * .6], [r * .53, -h * .76]], { m: 'frame', n: 16 })
  lx([[r * .525, h * .66], [r * .54, h * .8], [r * .5, h * .84], [r * .47, h * .6], [r * .455, h * .1], [r * .4, -h * .1], [r * .2, -h * .16], [.062, -h * .1], [.058, h * .52], [.047, h * .56], [.047, h * .78], [.034, h * .8]], { hi: [1, 9] }); lx([[.032, h * .78], [.032, h * .98], [.026, h * 1.03], [0, h * 1.03]], { n: 6 })
  k.one(() => { for (let i = 0; i < 6; i++) k.at(-h * .13, Math.cos(i / 3 * PI) * .115, Math.sin(i / 3 * PI) * .115, () => lx([[.017, 0], [.015, .018], [0, .02]], { n: 6 })) })
})
/** A channel from a to b, h high, w wide, open to the side `to` (+1 = to +X). */
function channel(k, a, b, h, w, to, up = [0, 1, 0]) {
  const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), c = a.map((v, i) => (v + b[i]) / 2), t = d.map(v => v / l), q = up[0] * t[0] + up[1] * t[1] + up[2] * t[2], u = up.map((v, i) => v - t[i] * q)
  put(k, c, u, () => k.one(() => { k.at(-to * w / 2, 0, 0, () => brick(k, .012, h, l)); for (const s of [1, -1]) k.at(0, s * (h / 2 - .006), 0, () => brick(k, w, .012, l)) }), d)
}
/** The trailer without tubes and wheels: axle, sloping rails, the beam in front with its lugs, the tow bar with its jack, the mudguards, the two base plates that dig in behind. */
export function mattressTrailer(k) {
  // the axle with its clamps; the rails that slope down behind; their cross pieces
  pipe(k, [[-.74, .39, 0], [.74, .39, 0]], .042, 'main', 12); for (const s of [1, -1]) for (const x of [.24, .54]) k.at(s * x, .39, 0, () => { k.lathe([[.05, -.025], [.056, -.02], [.056, .02], [.05, .025]], { axis: 'x', n: 12 }); k.at(0, -.06, 0, () => brick(k, .035, .05, .03)) })
  const R = z => .765 + (z - .052) * .5774
  for (const s of [1, -1]) {
    channel(k, [s * .43, R(.36), .36], [s * .43, R(-.8), -.8], .1, .05, -s); panel(k, [[s * .455, R(.16), .16], [s * .455, .36, .05], [s * .455, .36, -.06], [s * .455, R(-.22), -.22]], { out: [s, 0, 0], th: .014 }); panel(k, [[s * .405, R(.17), .17], [s * .405, 1.05, .1], [s * .405, 1.05, 0], [s * .405, R(-.14), -.14]], { out: [s, 0, 0], th: .016 }); k.at(s * .405, 1.015, .052, () => k.lathe([[.05, 0], [.05, s * .03], [.03, s * .036], [0, s * .036]].map(([r, x]) => [r, x]), { axis: 'x', n: 14 }))
  }
  for (const [z, d] of [[.2, -.02], [-.35, 0], [-.76, 0]]) k.at(0, R(z) + d, z, () => brick(k, .84, .075, .05)); k.at(0, R(-.76), -.76, () => brick(k, .1, .12, .09))
  // the screw that raises the tubes, in its sleeve, and the gear box in front of it
  pipe(k, [[0, .36, -.62], [0, .52, -.5]], .042, 'main', 10); pipe(k, [[0, .5, -.51], [0, .7, -.37]], .024, 'metal', 8); k.at(0, .56, .12, () => box(k, .2, .2, .2, { m: 'frame', b: .012 })); pipe(k, [[0, .56, .12], [0, .4, -.6]], .016, 'frame', 6); pipe(k, [[.1, .6, .12], [.36, .63, .16]], .02, 'main', 7)
  // the beam in front; at both ends it climbs to a plate with a hole
  const B = [[.33, .93], [.46, 1.03], [.62, 1.055], [.79, 1.085]]; k.at(0, .93, .33, () => { brick(k, .68, .012, .07); k.at(0, 0, .035, () => brick(k, .68, .08, .012)) }); k.at(0, .895, .33, () => brick(k, .68, .012, .07)); rivets(k, [-.24, .93, .372], [.24, .93, .372], 4, [0, 0, 1], .011); k.at(-.12, .935, .374, () => brick(k, .08, .045, .004, { m: 'metal' }))
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) { const [a, b] = [B[i], B[i + 1]]; beam(k, [s * a[0], a[1], .365], [s * b[0], b[1], .365], .012, i ? .085 : .08, { b: 0 }) }
    put(k, [s * .74, 1.077, .372], [0, 0, 1], () => { k.lathe([[.026, 0], [.026, .001], [0, .001]], { n: 12, m: 'ink' }); k.lathe([[.026, 0], [.036, .004], [.036, 0]].reverse(), { n: 12 }) })
    // the big ring that carries the bars, a pin with a square socket beside it
    k.at(s * .41, 1.055, .37, () => { lz(k, [[.034, -.06], [.034, .05], [.031, .056], [.02, .056], [.02, .0]], { n: 14, hi: [1] }); lz(k, [[.021, .02], [0, .02]], { n: 10, m: 'ink' }) }); k.at(s * .575, 1.035, .37, () => { lz(k, [[.03, 0], [.03, .05], [.024, .056], [.024, .078], [0, .08]], { n: 12, hi: [1] }); k.at(0, 0, .08, () => brick(k, .02, .02, .003, { m: 'ink' })) })
  }
  // on the left: two bent rods to lock it with; the loose bar for the cranks lies in a clamp
  for (const [x0, x1, y0, y1, z] of [[.43, .69, 1.05, .955, .42], [.55, .8, .985, .88, .40]]) pipe(k, [[x0, y0 + .035, z], [x1 - .05, y0 + .01, z + .01], [x1, y0 - .03, z + .01], [x1 - .01, y1 + .02, z + .01], [x1 - .06, y1, z + .01], [x0 + .03, y1 + .05, z]], .009, 'main', 5)
  pipe(k, [[.0, 1.075, .4], [.88, 1.035, .4]], .0165, 'main', 8); k.at(.905, 1.034, .4, () => brick(k, .06, .022, .022, { m: 'metal' })); k.at(.205, 1.02, .4, () => { brick(k, .05, .09, .045, { m: 'frame' }); pipe(k, [[-.01, -.07, .03], [.012, .09, .03]], .009, 'metal', 5); pipe(k, [[-.028, .087, .03], [.05, .093, .03]], .008, 'metal', 5) }, [0, 0, -.12])
  // the tow bar: two legs of channel steel with a bend, from the discs to the block with the eye
  const up = [0, .69, .72], P0 = [.475, 1.02, .345], P1 = [.45, .79, .425], P2 = [.052, .245, .925], on = (t, s = 1, y = 0) => [s * lerp(P1[0], P2[0], t), lerp(P1[1], P2[1], t) + y * .72, lerp(P1[2], P2[2], t) + y * .69]
  for (const s of [1, -1]) {
    const q = p => [p[0] * s, p[1], p[2]]; channel(k, q(P0), q([P1[0], P1[1] - .03, P1[2] - .03]), .115, .055, -s, [0, 0, 1]); channel(k, q([P1[0] + .004, P1[1] + .022, P1[2] - .02]), q(P2), .125, .055, -s, up)
    k.at(s * .475, .862, .345, () => k.lathe(s > 0 ? [[.056, -.01], [.056, .03], [.05, .036], [.016, .036]] : [[.016, -.036], [.05, -.036], [.056, -.03], [.056, .01]], { axis: 'x', n: 20, m: 'main', hi: [s > 0 ? 1 : 1] })); k.at(s * .5, .862, .345, () => { k.lathe([[.018, -.013], [.018, .013]], { axis: 'x', n: 8, m: 'ink' }); k.lathe([[0, -.016], [.011, -.016], [.011, .016], [0, .016]], { axis: 'x', n: 8, m: 'metal' }) }); pipe(k, [[s * .44, .875, .36], [s * .31, .88, .36]], .02, 'main', 8)
    // a loose tube under each leg, a pin that holds it
    const t = (u, d = .1) => { const p = on(u, s, -d); return [p[0] + s * .035, p[1], p[2]] }; pipe(k, [t(.38), t(.93, .075)], .021, 'main', 9); put(k, t(.38), [0, .7, -.7], () => k.lathe([[.0225, 0], [.013, .002], [0, -.004]], { n: 9, m: 'ink' })); pipe(k, [on(.4, s, -.02), t(.42, .1), [t(.42)[0] + s * .06, t(.42)[1], t(.42)[2]]], .009, 'metal', 5)
  }
  // between the legs: the cross piece, its four ears with a shaft, the jack with its bright screw
  const C = on(.26, 1, .045), y0 = C[1], z0 = C[2]; put(k, [0, y0, z0], up, () => { k.at(0, 0, 0, () => brick(k, .66, .014, .075)); k.at(0, -.035, .035, () => brick(k, .66, .07, .012)) }); for (const x of [-.24, -.15, .07, .15]) beam(k, [x, y0 - .02, z0 + .02], [x, y0 - .09, z0 + .1], .014, .05, { b: 0 }); pipe(k, [[-.28, y0 - .075, z0 + .085], [.18, y0 - .075, z0 + .085]], .016, 'main', 7)
  const J = [0, y0 - .075, z0 + .085], E = [0, .3, .965], j = t => [0, lerp(J[1], E[1], t), lerp(J[2], E[2], t)]; k.at(...J, () => box(k, .1, .085, .1, { b: .01 }), [.75, 0, 0]); pipe(k, [j(.1), j(.4)], .017, 'metal', 8); pipe(k, [j(.17), j(.24)], .026, 'metal', 8); pipe(k, [j(.36), j(1)], .043, 'main', 12); put(k, j(.36), [0, J[1] - E[1], J[2] - E[2]], () => k.lathe([[.046, 0], [.046, .006], [.018, .006]], { n: 12 }))
  // the block at the tip: the eye that turns in it, a stub with a ball under it
  k.at(0, .245, .955, () => {
    k.at(0, -.0, .03, () => box(k, .115, .13, .15, { b: .01 })); for (const s of [1, -1]) rivets(k, [s * .058, .03, .0], [s * .058, -.035, .05], 2, [s, 0, 0], .012); k.at(0, .085, .06, () => { lz(k, [[0, -.09], [.03, -.085], [.034, -.03], [.034, .085], [.026, .09], [.022, .12]], { n: 12, hi: [2] }) }); for (const z of [-.0, .125]) k.at(0, .07, z, () => { brick(k, .1, .014, .016, { m: 'metal' }); for (const s of [1, -1]) k.at(s * .05, -.0, 0, () => brick(k, .014, .1, .016, { m: 'metal' })) })
    k.at(0, .085, .235, () => k.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [.05 + Math.cos(a) * .0165, -Math.sin(a) * .0165] }), { n: 20, soft: true }), [0, 0, 1.2])
    k.at(0, -.03, .1, () => { lz(k, [[.036, 0], [.036, .075], [.026, .085], [.011, .09], [.011, .115]], { n: 12 }); k.at(0, 0, .128, () => lz(k, [[0, -.022], [.016, -.016], [.022, 0], [.016, .016], [0, .022]], { n: 10, soft: true, m: 'metal' })) })
  }, [.8, 0, 0])
  pipe(k, [[.09, .27, .9], [.12, .2, .93], [.1, .12, .95]], .006, 'metal', 4); k.at(.1, .1, .95, () => pipe(k, [[-.028, .02, 0], [-.03, -.05, 0], [0, -.075, 0], [.03, -.05, 0], [.028, .02, 0]], .009, 'metal', 5))
  // the mudguards, folded from flat plate, three ribs along the top; the plate behind the wheel goes far down
  const G = [[.275, .7], [.2, .8], [-.17, .93], [-.49, .73], [-.5, .45], [-.41, .3]]
  for (const s of [1, -1]) {
    bent(k, G, s > 0 ? .6 : -.93, s > 0 ? .93 : -.6, .01, { inner: 'frame' }); for (let i = 0; i + 1 < G.length; i++) for (const [x, e] of [[.927, .03], [.603, .025]]) { const [a, b] = [G[i], G[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * e / 2, -(b[0] - a[0]) / l * e / 2].map(v => v * (x > .7 ? 1 : -1)); beam(k, [s * x, a[1] - n[1], a[0] - n[0]], [s * x, b[1] - n[1], b[0] - n[0]], .007, e, { b: 0, up: [0, n[1], n[0]].map(v => v || 1e-4) }) }
    for (const x of [.68, .765, .85]) for (const d of [-.011, .011]) k.at(s * (x + d), lerp(.8, .93, .5) + .001, .015, () => brick(k, .006, .009, .3), [.338, 0, 0]); rivets(k, [s * .9, .765, .23], [s * .64, .765, .23], 2, [0, .6, .8], .011)
    // what holds it: an angle at its front corner, a bar behind; the pin at the back
    beam(k, [s * .6, .81, .19], [s * .585, .96, .07], .03, .012); beam(k, [s * .6, .85, .02], [s * .45, R(.02), .02], .03, .03); beam(k, [s * .6, .6, -.49], [s * .45, R(-.45), -.45], .03, .03); k.at(s * .86, .55, -.53, () => lz(k, [[0, -.03], [.012, -.03], [.012, .03]], { n: 7, m: 'metal' }))
    // the base plate of a 3-inch mortar that digs in behind, on its arm
    beam(k, [s * .45, R(-.76), -.76], [s * .62, .18, -.86], .045, .06); beam(k, [s * .43, .5, -.55], [s * .6, .22, -.82], .03, .03)
    k.at(s * .64, .128, -.96, () => { box(k, .36, .014, .43, { b: 0 }); for (const x of [-.12, 0, .12]) k.at(x, .009, 0, () => brick(k, .02, .008, .4)); k.at(0, .03, .1, () => { k.lathe([[.05, -.02], [.05, .01], [.036, .03], [0, .034]], { n: 12 }); brick(k, .14, .03, .04) }); for (const q of [1, -1]) { panel(k, [[-.18, 0, q * .213], [-.18, -.12, q * .213], [-.1, -.055, q * .213], [.1, -.055, q * .213], [.18, -.12, q * .213], [.18, 0, q * .213]], { out: [0, 0, q], th: .01 }); panel(k, [[q * .178, 0, -.21], [q * .178, -.12, -.21], [q * .178, -.05, -.1], [q * .178, -.05, .1], [q * .178, -.12, .21], [q * .178, 0, .21]], { out: [q, 0, 0], th: .01 }) } }, [.03, 0, 0])
  }
}

// Projector, Rocket, 3-inch, No. 8 Mk 1 ("Land Mattress"), A.C. Cars, 1945: a block of 30 tubes, five rows of six with a gap down the middle, full of yellow rockets with green and red rings, over a low trailer with two car wheels and angular mudguards.
models['uk-rocket-land-mattress'] = {
  family: 'uk-land-mattress', real: true, paint: GREEN,
  build(rig) {
    const at = v => v.map(x => x * M), tur = rig.node(null, [0, 0, 0]), g = rig.node(tur, at(T.at), [-T.up, 0, 0])
    roll(rig, [[.815, 0, .39, .21]], mattressWheel, { steer: 9 }); rig.add('body', null, k => real(k, () => mattressTrailer(k)))
    rig.main = rig.add('main', g, k => { let m; real(k, () => { m = mattressPack(k) }); return { mouth: m.map(at) } })
    // it turns only a little on its trailer (assumed: 10 degrees to each side)
    rig.tick.push(o => { tur.rotation.y = Math.max(-.17, Math.min(.17, o.aim ?? 0)) }); return { tur }
  },
}
