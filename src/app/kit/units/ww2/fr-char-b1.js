// The French heavy tank Char B1 bis. All in metres inside real(): +X is the left of the tank, +Z its front, z = 0 the middle of the hull, y = 0 the ground.
// Measured from five photographs of three museum tanks at once, the markings from a photograph of May 1945.
import { cross, lerp, sub, unit } from '../../forms.js'
import { gear } from './armour.js'
import { skin } from './it-guns.js'
import { bar, begin, face, flank, round } from './uk-gun-17pdr.js'
import { M, beam, bent, box, brick, gunTube, painted, panel, pipe, put, real } from './rolling.js'
import { cut, studs } from './su-guns.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 18, ...o })
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** Cheap bolts in a circle on a wheel, x: where its face is, s: the way it looks. */
const boltRing = (k, n, R, x, r = .012, s = 1, m = 'main') => k.one(() => ring(n, a => studs(k, [x, Math.cos(a) * R, Math.sin(a) * R], [x, 0, 0], 1, [s, 0, 0], r, m)))
/** The dusty olive drab of the Free French tanks of 1945; the rust of their silencers in panel. */
export const OLIVE = { main: '#7d7f58', frame: '#47452f', trim: '#a08a5c', panel: '#74523a', metal: '#918a78', rubber: '#353432', glow: '#ffc54a', accent: '#f4f0e4', ink: '#14140f', glass: '#a9c6cc' }

// ---------------------------------------------------------------- letters as their painters drew them, on a field 2 wide and 4 high
const SIGNS = { V: '04-10-24', E: '24-04-00-20 02-12', R: '00-04-24-22-02 12-20', C: '23-24-04-00-20-21', O: '00-20-24-04-00', S: '24-04-02-22-20-00', G: '23-24-04-00-20-22-12', 2: '03-04-24-22-00-20', 8: '00-20-24-04-00 02-22' }
/** Painted letters h high on a surface with +Z up. on: the id of the plate below. */
export function words(k, text, h, { m = 'accent', on, w = h * .15, step = 3.05, lift = .003 } = {}) {
  const u = h / 4, all = [...text], W = (all.length * step - (step - 2)) * u
  painted(k, on, () => k.one(() => { begin(k, m); all.forEach((c, i) => { const x0 = W / 2 - i * step * u; for (const l of (SIGNS[c] ?? '').split(' ')) { const P = l.split('-').map(q => [x0 - q[0] * u, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2], p = (q, s, t) => [q[0] + e[0] * s - e[1] * t, lift, q[1] + e[1] * s + e[0] * t]; face(k, p(a, -1, 1), p(b, 1, 1), p(b, 1, -1), p(a, -1, -1), [0, 1, 0]) } } }) }))
}

// ================================================================ the running gear
/** One link, in metres, its outer face at +Y: a wide shoe with one round hump across and ends like a spoon, a narrow tongue with two notches in front, the chain with its holes below. */
export function linkB1(k, w = .5, p = .213) {
  const s = w / .5, r = .17 * p, arc = [[-1, 0], [-.72, .74], [0, 1], [.72, .74], [1, 0]], U = [[-.25, 0], [-.228, .7], [-.19, 1], [.19, 1], [.228, .7], [.25, 0]]
  skin(k, U.map(([x, e]) => arc.map(([t, h]) => [x * s, .008 + (.084 * h - .006) * e, t * r * (.55 + .45 * e)])), [0, 1, 0], { m: 'metal' })
  // the flange behind it, rounded at its corners, and the tongue
  begin(k, 'metal'); face(k, [-.21, .03, -.54 * p], [.21, .03, -.54 * p], [.238, .026, -.38 * p], [-.238, .026, -.38 * p], [0, 1, 0]); face(k, [-.238, .026, -.38 * p], [.238, .026, -.38 * p], [.242, .02, -.1 * p], [-.242, .02, -.1 * p], [0, 1, 0]); face(k, [-.242, .02, .1 * p], [.242, .02, .1 * p], [.2, .014, .36 * p], [-.2, .014, .36 * p], [0, 1, 0]); face(k, [-.2, .014, .36 * p], [.2, .014, .36 * p], [.178, .008, .53 * p], [-.178, .008, .53 * p], [0, 1, 0]); face(k, [-.2, .006, -.5 * p], [.2, .006, -.5 * p], [.17, .0, .5 * p], [-.17, .0, .5 * p], [0, -1, 0])
  begin(k, 'frame'); for (const [t, y] of [[-.2, .0262], [.2, .0205]]) face(k, [-.238, y, (t - .045) * p], [.238, y, (t - .045) * p], [.238, y, (t + .045) * p], [-.238, y, (t + .045) * p], [0, 1, 0])
  begin(k, 'ink'); face(k, [-.236, .002, .3 * p], [.236, .002, .3 * p], [.226, .002, .49 * p], [-.226, .002, .49 * p], [0, 1, 0]); for (const x of [-.1, .1]) face(k, [x - .013, .0165, .33 * p], [x + .013, .0165, .33 * p], [x + .013, .0115, .535 * p], [x - .013, .0115, .535 * p], [0, 1, .2])
  for (const x of [-.13, .13]) k.at(x, -.018, 0, () => brick(k, .05, .062, p * .84, { m: 'frame', low: false }))
  begin(k, 'ink'); { const c = [.1565, -.018, -.2 * p], r = .019, P = i => [c[0], c[1] + Math.cos(i * PI / 3) * r, c[2] + Math.sin(i * PI / 3) * r]; face(k, P(0), P(1), P(2), P(3), [1, 0, 0]); face(k, P(3), P(4), P(5), P(0), [1, 0, 0]) }
  k.at(.155, -.018, .28 * p, () => studs(k, [0, 0, 0], [0, 0, 0], 1, [1, 0, 0], .014, 'metal'))
}
/** The front wheel: a smooth disc of steel with two rings of bolts. */
function idlerB1(k) {
  lx(k, [[.30, -.165], [.35, -.158], [.36, -.13], [.36, .13], [.35, .158], [.30, .165]], { m: 'main', n: 32, hi: [1, 3] })
  for (const s of [1, -1]) { k.at(0, 0, 0, () => { lx(k, [[.302, .164], [.285, .15], [.2, .147], [.195, .16], [.09, .164], [.085, .176], [0, .178]], { n: 26, hi: [3] }); boltRing(k, 18, .325, .163, .012); boltRing(k, 14, .24, .149, .011) }, [0, s > 0 ? 0 : PI, 0]) }
}
/** The driving wheel behind: a toothed ring, and before it the smooth round cover with the hub plate. */
function sprocketB1(k) {
  lx(k, [[0, -.12], [.33, -.12], [.345, -.1], [.345, .05], [.3, .06]], { m: 'metal', n: 28 })
  k.one(() => ring(19, a => k.at(0, 0, 0, () => { k.at(-.02, .358, 0, () => k.loft([{ y: -.02, p: [[-.05, -.034], [.05, -.034], [.05, .034], [-.05, .034]] }, { y: .032, p: [[-.05, -.016], [.05, -.016], [.05, .016], [-.05, .016]] }], { m: 'metal', low: false })) }, [a, 0, 0])))
  lx(k, [[.318, .05], [.323, .06], [.323, .168], [.313, .182], [.285, .186], [.11, .196], [.105, .212], [.03, .216], [0, .216]], { n: 32, hi: [2, 5] }); boltRing(k, 16, .3, .184, .013); boltRing(k, 6, .082, .213, .011)
  lx(k, [[.3, -.13], [.3, -.17], [.1, -.19], [0, -.19]], { n: 18 })
}
/** A small road wheel of steel. */
const wheelB1 = (k, r) => { lx(k, [[r * .76, .075], [r, .075], [r, -.075]], { m: 'metal', n: 14, hi: [0] }); lx(k, [[r * .78, .07], [r * .5, .045], [r * .36, .085], [0, .09]], { n: 10 }); lx(k, [[0, -.055], [r * .98, -.055]], { n: 10, m: 'frame' }) }
/** The track all around the hull: sixteen small wheels a side, 63 links. */
export const gearB1 = rig => {
  const L = f => (k, a) => real(k, () => f(k, a / M)), u = a => a.map(v => v * M)
  return gear(rig, {
    half: 1.0 * M, w: .5 * M, pitch: .213 * M, in: .05 * M, sag: .006, link: (k, w, p) => real(k, () => linkB1(k, w / M, p / M)),
    road: [{ at: u(Array.from({ length: 14 }, (_, i) => 1.971 - .291 * i)), y: .265 * M, r: .13 * M, look: L(wheelB1) }, { at: [2.245 * M], y: .325 * M, r: .13 * M, look: L(wheelB1) }, { at: [-2.1 * M], y: .29 * M, r: .13 * M, look: L(wheelB1) }],
    idler: { at: [2.68 * M, .82 * M], r: .36 * M, look: k => real(k, () => idlerB1(k)) }, sprocket: { at: [-2.62 * M, .842 * M], r: .36 * M, look: k => real(k, () => sprocketB1(k)) },
    rollers: { at: [.9, -.35, -1.6].map(z => [z * M, 1.425 * M]), r: .06 * M },
  })
}

// ================================================================ the side plates that stand before the wheels
const SX = 1.215, PLATE = [[2.41, .357], [2.858, .672], [2.878, .949], [2.68, 1.13], [.816, 1.473], [-1.529, 1.485], [-2.183, 1.363], [-2.112, .667], [-2.307, .428], [-2.243, .336], [-2.2, .29], [2.2, .29]]
/** How high the upper edge of the plate is at z. */
const edgeY = z => { const L = PLATE.slice(3, 7); let i = 0; while (i + 2 < L.length && z < L[i + 1][0]) i++; return lerp(L[i][1], L[i + 1][1], (z - L[i][0]) / (L[i + 1][0] - L[i][0])) }
/** One side: s = 1 the left with the grille of the cooling air, s = -1 the right with the door of the crew. */
export function sideB1(k, s) {
  const left = s > 0, P = (z, y, h = 0) => [s * (SX + h), y, z], n = [s, 0, 0], rect = (z0, z1, y0, y1) => [P(z0, y0), P(z1, y0), P(z1, y1), P(z0, y1)], rows = (a, b, count, r = .0125) => studs(k, P(...a), P(...b), count, n, r)
  const grille = [.045, -1.3, .69, 1.385], win = left ? [2.2, 1.95, .82, .975] : [2.06, 1.82, .86, 1.015], dip = (win[3] - win[2]) * .45, mid = (win[0] + win[1]) / 2
  // the window the mud falls out of: flat above, round below
  const mud = [P(win[0], win[3]), ...Array.from({ length: 7 }, (_, i) => { const t = i / 6 * PI; return P(mid + Math.cos(t) * (win[0] - win[1]) / 2, win[2] + dip - Math.sin(t) * dip) }), P(win[1], win[3])]
  const hole = (c, r, q = r, N = 12) => Array.from({ length: N }, (_, i) => P(c[0] + Math.cos(i / N * PI * 2) * r, c[1] + Math.sin(i / N * PI * 2) * q)), nose = [2.52, .84]
  const { id } = cut(k, PLATE.map(p => P(...p)), [mud, left ? rect(...grille) : hole(nose, .062)], { th: .03, out: n, hi: [1, 2, 3, 4, 5] })
  // what lies behind it
  flank(k, s * .9, [[2.2, .48], [2.2, 1.15], [.8, 1.4], [-1.52, 1.41], [-2.1, 1.3], [-2.05, .62], [-2.15, .48]], .4, { m: 'frame', b: 0 })
  k.at(s * .01, 0, 0, () => { begin(k, 'ink'); const q = -.1; face(k, P(2.24, .76, q), P(1.78, .76, q), P(1.78, 1.05, q), P(2.24, 1.05, q), n) })
  k.at(0, 0, 0, () => gutterMud(k, P, win, s))
  // the seams: one all along, the upright ones with their bolts
  const line = (a, b, w = .008) => { const d = unit(sub(P(...b), P(...a))), e = cross(n, d).map(x => x * w / 2), q = v => add(P(...v), n, .002); begin(k, 'ink'); face(k, add(q(a), e), add(q(b), e), add(q(b), e, -1), add(q(a), e, -1), n) }
  painted(k, id, () => { line([2.83, .632], [-2.13, .632]); if (left) { for (const z of [1.83, 1.1]) line([z, .636], [z, edgeY(z) - .005]); line([1.4, .628], [1.4, .29]) } else { for (const z of [1.5, -.28, -1.3]) line([z, .636], [z, edgeY(z) - .005]); line([-.05, .628], [-.05, .29]) } })
  for (const [a, b, c] of [[2.6, .9, 11], [.74, -1.45, 14], [-1.6, -2.13, 4]]) rows([a, edgeY(a) - .05], [b, edgeY(b) - .05], c)
  rows([2.3, .668], [-2.06, .668], left ? 21 : 19, .011); rows([2.1, .345], [-2.05, .345], 9, .014); rows([2.4, .59], [1.2, .59], 5, .011)
  for (const z of left ? [1.875, 1.785, 1.145, 1.055, .11, -1.365, -1.62] : [1.6, 1.42, .98, -.08, -.235, -.325, -1.255, -1.345, -1.6]) rows([z, .76], [z, edgeY(z) - .14], 6, .011)
  if (left) { rows([-.02, 1.425], [-1.24, 1.425], 9, .01) }
  // the nose: a fillet with four bolts, many flush screws, the lid (left) or the rim of the hole (right) for the spanner that tightens the track
  flank(k, s * (SX + .005), [[2.64, 1.125], [2.63, 1.085], [2.34, 1.138], [2.35, 1.178]], .014, { b: 0 }); rows([2.6, 1.112, .012], [2.38, 1.152, .012], 4, .011)
  painted(k, id, () => k.one(() => { begin(k, 'frame'); for (const [z0, y, c] of [[2.78, .93, 7], [2.74, .9, 7], [2.76, .70, 8], [2.7, .665, 6]]) for (let i = 0; i < c; i++) { const z = z0 - i * .055, q = .008, e = (i * 37 % 10 / 10 - .5) * .016; face(k, P(z - q, y - e, .002), P(z + q, y + e, .002), P(z + q, y + e + .004, .002), P(z - q, y - e + .004, .002), n) } }))
  if (left) { put(k, P(2.685, .804), n, () => { k.plate([[-.125, .012], [-.05, .06], [.05, .06], [.125, .012], [.125, -.012], [.05, -.06], [-.05, -.06], [-.125, -.012]], .012, { b: .005 }); studs(k, [-.1, .012, 0], [.1, .012, 0], 2, [0, 1, 0], .01) }) } else {
    put(k, P(...nose), n, () => { k.one(() => { begin(k, 'main'); const R = (a, r, q, y) => [Math.cos(a) * r, y, Math.sin(a) * q], N = 16; for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, w = t => .1 + .035 * Math.abs(Math.cos(t)) ** 4; face(k, R(a, w(a), .078, .012), R(b, w(b), .078, .012), R(b, .062, .062, .012), R(a, .062, .062, .012), [0, 1, 0]); face(k, R(a, w(a), .078, .012), R(b, w(b), .078, .012), R(b, w(b) + .006, .083, 0), R(a, w(a) + .006, .083, 0), [Math.cos((a + b) / 2), .2, Math.sin((a + b) / 2)]) } }); k.at(0, -.05, 0, () => k.lathe([[.07, 0], [.045, .0], [.04, .02], [0, .02]], { n: 12, m: 'frame' })) })
  }
  // the lid below the mud window, two boxes with a roller to help the track over its edge, two eyes to lift the plate
  put(k, left ? P(2.035, .75) : P(1.885, .765), n, () => { k.plate(Array.from({ length: 16 }, (_, i) => [Math.sin(i / 16 * PI * 2) * .08, Math.cos(i / 16 * PI * 2) * .056]), .01, { b: .004 }); studs(k, [0, .01, 0], [0, .01, 0], 1, [0, 1, 0], .012) })
  for (const [z, y] of left ? [[1.705, .81], [-1.994, .83]] : [[1.55, .84], [-1.97, .8]]) stepBox(k, P(z, y), n)
  for (const [z, y] of [[1.53, 1.25], [-2.05, 1.315]]) put(k, P(z, y), n, () => { k.at(0, .004, 0, () => brick(k, .12, .008, .11)); k.at(0, .02, 0, () => brick(k, .05, .035, .07)); k.at(0, .02, 0, () => brick(k, .052, .02, .035, { m: 'ink' })); studs(k, [-.045, .008, 0], [.045, .008, 0], 2, [0, 1, 0], .009) })
  // four flaps to clean the wheels, hinged below
  for (const [z, y] of left ? [[1.832, .462], [.672, .478], [-.495, .472], [-1.685, .48]] : [[1.9, .465], [.745, .475], [-.46, .48], [-1.66, .485]]) put(k, P(z, y), n, () => {
    k.at(0, .007, 0, () => brick(k, .3, .014, .15)); k.at(0, .012, .078, () => brick(k, .32, .018, .018)); k.one(() => { for (const x of [-.1, .1]) k.at(x, .014, -.075, () => k.at(-.03, 0, 0, () => lx(k, [[0, 0], [.014, 0], [.014, .06], [0, .06]], { n: 6 }))) }); studs(k, [-.14, .012, .1], [.14, .012, .1], 2, [0, 1, 0], .012)
  })
  if (left) grilleB1(k, P, grille); else doorB1(k, P, n)
  return id
}
/** The sloping plate inside the mud window. */
function gutterMud(k, P, win, s) { begin(k, 'frame'); const q = (win[0] + win[1]) / 2; face(k, P(win[0], win[2] + .03, -.02), P(win[1], win[2] + .03, -.02), P(win[1], win[3], -.09), P(win[0], win[3], -.09), [s, 1, 0]); studs(k, P(q, win[3] + .04), P(q, win[3] + .04), 1, [s, 0, 0], .012) }
/** A frame with two uprights and a roller between them. */
function stepBox(k, at, n) {
  put(k, at, n, () => { k.at(0, .006, 0, () => brick(k, .235, .012, .275)); k.at(0, .0135, .0, () => brick(k, .13, .004, .17, { m: 'ink' })); k.one(() => { for (const x of [-.078, .078]) { k.at(x, .028, 0, () => brick(k, .03, .034, .235)); studs(k, [x, .045, .09], [x, .045, -.09], 2, [0, 1, 0], .012) } for (const z of [.055, -.055]) k.at(-.07, .03, z, () => lx(k, [[.015, 0], [.015, .14]], { n: 6, m: 'metal' })) }); studs(k, [-.1, .012, .125], [.1, .012, .125], 2, [0, 1, 0], .01) })
}
/** Twelve slats that lean outwards, short ribs between them, a flat frame with bolts around. */
function grilleB1(k, P, [z0, z1, y0, y1]) {
  const n = [1, 0, 0], H = (y1 - y0) / 12; begin(k, 'ink'); face(k, P(z0, y0, -.042), P(z1, y0, -.042), P(z1, y1, -.042), P(z0, y1, -.042), n)
  k.one(() => { for (let i = 0; i < 12; i++) { const y = y0 + (i + .5) * H; begin(k, 'main'); const a = [-.04, H * .2], b = [-.004, H * .02], c = [-.004, -H * .4], d = [-.04, -H * .2]; for (const [p, q, N] of [[a, b, [.5, 1, 0]], [b, c, [1, 0, 0]], [c, d, [-.4, -1, 0]]]) face(k, P(z0, y + p[1], p[0]), P(z1, y + p[1], p[0]), P(z1, y + q[1], q[0]), P(z0, y + q[1], q[0]), unit(N)) } })
  k.one(() => { for (let i = 0; i < 11; i++) for (const t of i % 2 ? [.17, .5, .83] : [.33, .67]) { const z = lerp(z0, z1, t), y = y0 + (i + 1) * H; begin(k, 'frame'); face(k, P(z - .008, y - H * .5, -.03), P(z + .008, y - H * .5, -.03), P(z + .008, y + H * .2, -.03), P(z - .008, y + H * .2, -.03), n) } })
}
/** The heavy door of the crew in the right side: its two hinges in front, a strip over the upper gap, a small round hole for the key. */
function doorB1(k, P, n) {
  const z0 = .86, z1 = .05, y0 = .69, y1 = 1.415; panel(k, [P(z0, y0, .016), P(z1, y0, .016), P(z1, y1, .016), P(z0, y1, .016)], { out: n, th: .02, hi: [1, 2] })
  k.one(() => { begin(k, 'ink'); for (const [a, b, c, d] of [[z0 + .012, z1 - .012, y0 - .012, y0], [z0 + .012, z1 - .012, y1, y1 + .01], [z1, z1 - .012, y0, y1], [z0 + .012, z0, y0, y1]]) face(k, P(a, c, .003), P(b, c, .003), P(b, d, .003), P(a, d, .003), n) })
  k.at(0, 0, 0, () => beam(k, P(z0 + .02, y1 + .025, .008), P(z1 - .03, y1 + .025, .008), .02, .022, { b: 0 })); k.at(...P(z0 + .045, .9 + .15, .01), () => brick(k, .03, .74, .05))
  k.one(() => { for (const y of [1.28, .77]) { k.at(...P(z0 + .02, y - .075, .035), () => k.lathe([[0, 0], [.024, 0], [.024, .15], [0, .15]], { n: 9, hi: [1] })); k.at(...P(z0 - .055, y, .024), () => brick(k, .018, .09, .12)) } })
  put(k, P(.63, .93, .017), n, () => { k.lathe([[.036, 0], [.034, .006], [.022, .006]], { n: 12 }); k.lathe([[.022, .005], [0, .005]], { n: 10, m: 'ink' }) })
}

// ================================================================ the hull between the tracks
const glacis = y => 1.637 + (1.7 - y) * 1.313, NG = unit([0, 1.313, 1]), G = (x, y, h = 0) => add([x, y, glacis(y)], NG, h)
/** The tub, the closed left half of the nose and the recess of the big gun on the right. Returns the ids of the front plates for paint. */
export function hullB1(k) {
  flank(k, 0, [[1.57, 1.69], [1.57, .43], [-2.45, .43], [-2.64, .55], [-2.84, .78], [-2.86, .82], [-2.86, 1.45], [-1.35, 1.735], [-1.35, 1.69]], 1.33, { b: .012 })
  // the roof with its edges that lean down to the fenders
  k.one(() => { begin(k); for (const s of [1, -1]) face(k, [s * .69, 1.69, 1.645], [s * .69, 1.69, -1.4], [s * .62, 1.752, -1.4], [s * .62, 1.752, 1.567], [s * .6, .8, 0]); face(k, [.62, 1.752, 1.567], [-.62, 1.752, 1.567], [-.62, 1.752, -1.4], [.62, 1.752, -1.4], [0, 1, 0]); face(k, [.69, 1.69, 1.645], [-.69, 1.69, 1.645], [-.62, 1.752, 1.567], [.62, 1.752, 1.567], [0, .7, .7]); face(k, [.69, 1.69, -1.4], [-.69, 1.69, -1.4], [-.62, 1.752, -1.4], [.62, 1.752, -1.4], [0, 0, -1]) })
  for (const s of [1, -1]) { studs(k, [s * .655, 1.722, 1.3], [s * .655, 1.722, -1.3], 18, [s * .6, .8, 0], .011); studs(k, [s * .57, 1.752, 1.35], [s * .57, 1.752, -1.3], 14, [0, 1, 0], .01) }
  // the left half of the nose: one flat plate down to its edge, the plate under it
  flank(k, .294, [[1.628, 1.707], [2.93, .715], [2.66, .43], [1.5, .43]], .758, { b: .01 }); const nose = k.piece
  studs(k, G(.635, 1.28), G(.635, 1.05), 3, NG, .014); studs(k, G(.04, .755), G(.44, .755), 4, NG, .015); studs(k, G(.02, .9), G(.02, .8), 2, NG, .015); studs(k, G(.3, .955), G(.3, .79), 4, NG, .012)
  studs(k, [-.02, .625, 2.845], [.62, .625, 2.845], 7, [0, -.69, .73], .014); studs(k, [-.02, .52, 2.746], [-.02, .46, 2.69], 2, [0, -.69, .73], .014)
  // the strip of bolts that joins both halves, with its round foot
  const strip = [[-.135, 1.5], [-.045, 1.5], [-.045, 1.0], [-.02, .975], [-.01, .945], [-.025, .915], [-.055, .905], [-.135, .905]]; panel(k, strip.map(([x, y]) => G(x, y, .016)), { out: NG, th: .016, hi: [0, 1] }); studs(k, G(-.09, 1.46, .016), G(-.09, 1.0, .016), 7, NG, .014); studs(k, G(-.045, .945, .016), G(-.045, .945, .016), 1, NG, .014)
  // the right half: the upper plate, a raised frame around the hood, the cheek beside the recess
  panel(k, [G(-.69, 1.7, .004), G(-.085, 1.7, .004), G(-.085, 1.11, .004), G(-.69, 1.11, .004)], { out: NG, th: .05, hi: [2] }); const plate = k.piece
  panel(k, [G(-.535, 1.5, .016), G(-.135, 1.5, .016), G(-.135, 1.11, .016), G(-.535, 1.11, .016)], { out: NG, th: .014, hi: [0, 3] })
  studs(k, G(-.65, 1.66), G(-.65, 1.2), 7, NG, .014); studs(k, G(-.55, 1.675), G(-.15, 1.675), 4, NG, .013); studs(k, G(-.5, 1.475, .016), G(-.18, 1.475, .016), 5, NG, .013); studs(k, G(-.515, 1.43, .016), G(-.515, 1.18, .016), 4, NG, .013)
  panel(k, [[-.69, 1.685, 1.55], [-.69, 1.685, 1.615], [-.69, 1.1, 2.395], [-.69, .98, 2.66], [-.69, .6, 2.76], [-.69, .43, 2.6], [-.69, .43, 1.5]], { out: [-1, 0, 0], th: .03, inner: 'frame' })
  begin(k, 'ink'); face(k, [-.66, .44, 1.62], [-.09, .44, 1.62], [-.09, 1.5, 1.62], [-.66, 1.5, 1.62], [0, 0, 1]); face(k, [-.088, .44, 1.62], [-.088, .44, 2.6], [-.088, 1.1, 2.36], [-.088, 1.5, 1.8], [-1, 0, 0]); face(k, [-.66, .445, 1.6], [-.09, .445, 1.6], [-.09, .445, 2.62], [-.66, .445, 2.62], [0, 1, 0])
  hoodB1(k)
  // the cross tubes
  for (const [y, z, r] of [[.69, 2.79, .058], [.475, 2.64, .05]]) k.at(-.68, y, z, () => lx(k, [[0, 0], [r, 0], [r, .595], [0, .595]], { n: 14, hi: [1] }))
  // the housings of the front wheels beside it, the towing eyes
  k.mirror(() => {
    flank(k, .715, [[2.2, 1.16], [2.5, 1.06], [2.8, .9], [2.86, .74], [2.78, .5], [2.55, .43], [2.2, .43]], .06, { b: .012 })
    k.at(.6, .69, 2.9, () => { for (const x of [-.062, .03]) k.at(x, 0, 0, () => lx(k, [[0, 0], [.078, 0], [.078, .032], [0, .032]], { n: 14, hi: [1] })); flank(k, 0, [[-.06, .075], [.0, .075], [.0, -.075], [-.14, -.075], [-.14, .03]], .15, { b: .01 }); lx(k, [[0, -.085], [.028, -.085], [.028, .085], [0, .085]], { n: 8, m: 'metal' }) })
  })
  // the round port of the left half, shut by a lid
  const port = .93; put(k, G(.575, port), NG, () => { k.plate([[-.135, -.095], [-.1, -.125], [.1, -.125], [.135, -.095], [.1, .03], [.035, .125], [-.035, .125], [-.1, .03]], .018, { b: .006 }); k.at(0, .018, 0, () => k.lathe([[.112, 0], [.114, .03], [.106, .04], [0, .042]], { n: 22, hi: [1] })); k.at(0, .03, .12, () => box(k, .055, .04, .045, { b: .008 })); studs(k, [-.112, .018, -.098], [.112, .018, -.098], 2, [0, 1, 0], .012) })
  return { nose, plate }
}
/** The cast hood that bulges over the breech of the 75, with the long slot its barrel moves in. */
function hoodB1(k) {
  const xc = -.325, W = .19, rows = [[1.478, 0], [1.468, .05], [1.44, .115], [1.39, .18], [1.31, .24], [1.2, .285], [1.08, .31], [.95, .33], [.8, .33], [.68, .3]], f = y => (y > 1.11 ? glacis(y) : lerp(2.28, glacis(1.11), (y - .68) / .43) - .06), front = rows.map(([y, d]) => [y, Math.min(glacis(y) + d, 2.56 - Math.max(0, .95 - y) * .15)])
  const C = [[-1, 0], [-.94, .38], [-.82, .72], [-.62, .94], [-.3, 1.02], [0, 1.03], [.3, 1.02], [.62, .94], [.82, .72], [.94, .38], [1, 0]]
  skin(k, front.map(([y, z]) => C.map(([c, d]) => [xc + c * W, y, lerp(f(y) - .01, z, d)])), [0, .2, 1]); const id = k.piece
  const at = y => { let i = 0; while (i + 2 < front.length && y < front[i + 1][0]) i++; const [a, b] = [front[i], front[i + 1]], t = (y - a[0]) / (b[0] - a[0]); return lerp(f(y) - .01, lerp(a[1], b[1], t), 1.03) + .005 }
  // the slot: dark, with a round head and foot and a narrow rim
  const r = .078, half = y => { const d = Math.min(1.31 - y, y - .86); return d >= r ? r : Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) }, Y = [1.31, 1.303, 1.287, 1.26, 1.232, 1.15, 1.05, .938, .91, .883, .867, .86]
  painted(k, id, () => k.one(() => { begin(k, 'ink'); for (let i = 0; i + 1 < Y.length; i++) { const [a, b] = [Y[i], Y[i + 1]], p = (y, s) => [xc + s * half(y), y, at(y)]; face(k, p(a, -1), p(a, 1), p(b, 1), p(b, -1), [0, .2, 1]) } }))
  studs(k, [xc, 1.36, at(1.36)], [xc, 1.36, at(1.36)], 1, [0, .5, .8], .007, 'ink'); for (const s of [1, -1]) studs(k, [xc + s * .1, 1.24, at(1.24)], [xc + s * .1, .97, at(.97)], 2, [0, .2, 1], .007, 'ink')
}
/** The box of the driver on the left: a cast front with a thick shutter, two upright slits, a round lid on top. Returns the id of the shutter. */
export function driverB1(k) {
  flank(k, .322, [[2.11, 1.31], [1.955, 1.84], [1.9, 1.852], [1.4, 1.868], [1.36, 1.74], [1.5, 1.6]], .72, { b: .018 }); const box0 = k.piece, face0 = [2.11, 1.31], a = Math.atan2(.155, .53), F = (x, y, h = 0) => [x, y, face0[0] - (y - 1.31) * .2925 + h], n = unit([0, .2925, 1]); let id
  // the strip that bolts its foot to the front plate
  panel(k, [G(-.04, 1.374, .03), G(.69, 1.374, .03), G(.69, 1.318, .03), G(-.04, 1.318, .03)], { out: NG, th: .03, hi: [0, 2] }); studs(k, G(.015, 1.346, .03), G(.62, 1.346, .03), 6, NG, .015)
  // the shutter: a thick arch over the dark opening, its two arms hang down beside it
  k.at(0, 1.31, 2.11, () => { k.at(0, 0, 0, () => {
    const Q = (x, y) => [x, (y - 1.31) / Math.cos(a)], V = (x, y, h) => [...Q(x, y), h], arch = [[.225, 1.825], [.56, 1.825], [.56, 1.6], [.53, 1.57], [.51, 1.57], [.497, 1.6], [.497, 1.69], [.288, 1.69], [.288, 1.6], [.275, 1.57], [.255, 1.57], [.225, 1.6]].map(p => Q(...p)); bar(k, arch, -.02, .075, { b: .012 }); id = k.piece
    // the sides of the shutter slope back to the face of the box
    k.one(() => { begin(k); for (const [x, e] of [[.228, .172], [.557, .613]]) { const s = Math.sign(e - x); face(k, V(x, 1.823, .068), V(x, 1.603, .068), V(e, 1.56, .001), V(e, 1.823, .001), [s, 0, .8]); face(k, V(x, 1.603, .068), V(x + s * -.03, 1.575, .06), V(x + s * -.02, 1.56, .001), V(e, 1.56, .001), [s * .3, -1, .5]); face(k, V(x, 1.823, .068), V(e, 1.823, .001), V(x, 1.823, .001), V(x, 1.823, .001), [0, 1, 0]) } })
    begin(k, 'ink'); face(k, V(.288, 1.692, .012), V(.497, 1.692, .012), V(.497, 1.565, .012), V(.288, 1.565, .012), [0, 0, 1]); k.at(.3925, Q(0, 1.56)[1], .03, () => brick(k, .2, .02, .06)); k.at(.3925, Q(0, 1.672)[1], .035, () => brick(k, .206, .034, .03))
    k.one(() => { begin(k, 'ink'); for (const x of [.205, .555]) { const y = Q(0, 1.475)[1]; face(k, [x - .009, y - .062, .003], [x + .009, y - .062, .003], [x + .009, y + .062, .003], [x - .009, y + .062, .003], [0, 0, 1]) } })
  }, [-a, 0, 0]) })
  studs(k, F(.14, 1.445), F(.14, 1.445), 1, n, .014); studs(k, F(.607, 1.445), F(.607, 1.445), 1, n, .014)
  // the hinges at both upper corners, the lid with the periscope in it, the bolts and the slit of the left side
  k.one(() => { for (const [x, l] of [[.022, .145], [.6, .09]]) k.at(x, 1.815, 1.965, () => lx(k, [[0, 0], [.03, 0], [.03, l], [0, l]], { n: 9, hi: [1] })) }); for (const x of [.068, .62]) k.at(x, 1.815, 1.965, () => lx(k, [[.031, 0], [.031, .034]], { n: 9, m: 'frame' }))
  k.at(.37, 1.855, 1.66, () => { k.lathe([[.215, 0], [.215, .014], [.2, .024], [0, .026]], { n: 24, hi: [1] }); k.at(.0, .02, .05, () => k.lathe([[.052, 0], [.05, .012], [.034, .016], [.034, .075], [.026, .085], [0, .087]], { n: 12, hi: [3] })) }, [-.02, 0, 0])
  studs(k, [.681, 1.725, 1.9], [.681, 1.725, 1.42], 5, [1, 0, 0], .015); studs(k, [.681, 1.45, 1.98], [.681, 1.64, 1.94], 2, [1, 0, 0], .013); begin(k, 'ink'); face(k, [.6825, 1.575, 1.84], [.6825, 1.575, 1.72], [.6825, 1.587, 1.72], [.6825, 1.587, 1.84], [1, 0, 0]); return { shutter: id, box: box0 }
}
/** The fenders: thin sheets over each track whose outer strip is bent down, a second sheet laid over the first behind the bend, the end bent down, clips with wing nuts. */
export function fendersB1(k) {
  const L = [[2.2, 1.5], [.87, 1.708], [-1.8, 1.712], [-3.05, 1.462], [-3.19, 1.32]], X = 1.147, Q = (x, [z, y], h = 0) => [x, y + h - Math.max(0, x - X) * .54, z]
  k.mirror(() => {
    bent(k, L, .69, X, .012, { inner: 'frame', hi: [3] })
    k.one(() => { begin(k); for (let i = 0; i + 1 < L.length; i++) face(k, Q(X, L[i], .0005), Q(X, L[i + 1], .0005), Q(1.25, L[i + 1]), Q(1.25, L[i]), [.45, .9, 0]); begin(k, 'frame'); for (let i = 0; i + 1 < L.length; i++) face(k, Q(X, L[i], -.012), Q(X, L[i + 1], -.012), Q(1.248, L[i + 1], -.004), Q(1.248, L[i], -.004), [-.45, -.9, 0]); for (const [p, n] of [[L[0], 1], [L[4], -1]]) { begin(k); face(k, Q(X, p), Q(1.25, p), Q(1.248, p, -.006), Q(X, p, -.012), [0, 0, n]) } })
    k.one(() => { const a = [.8, 1.7082], b = [.55, 1.7085]; begin(k); face(k, Q(.7, a, .011), Q(X, a, .011), Q(X, b, .004), Q(.7, b, .004), [0, 1, 0]); face(k, Q(X, a, .011), Q(1.25, a, .011), Q(1.25, b, .004), Q(X, b, .004), [.45, .9, 0]); begin(k, 'ink'); face(k, Q(.7, a, .0015), Q(X, a, .0015), Q(X, a, .011), Q(.7, a, .011), [0, .3, 1]); face(k, Q(X, a, .0015), Q(1.25, a, .0015), Q(1.25, a, .011), Q(X, a, .011), [0, .3, 1]) })
    for (const z of [1.72, 1.2, .37, -.13]) { const y = z > .87 ? lerp(1.708, 1.5, (z - .87) / 1.33) : 1.711; k.at(.92, y, z, () => { k.one(() => { pipe(k, [[-.14, 0, 0], [-.12, .012, 0], [-.07, .045, 0], [0, .008, 0], [.07, .045, 0], [.12, .012, 0], [.14, 0, 0]], .0075, 'frame', 4); for (const x of [-.035, .035]) { k.at(x, .04, 0, () => brick(k, .009, .05, .009, { m: 'metal', low: false })); k.at(x, .066, 0, () => brick(k, .045, .02, .008, { m: 'metal' })) } }) }, [0, 0, 0]) }
  })
}
/** The two hoops on the left fender between the turret and the silencer: one plain, one whose upper bar is held by two screws. */
function hoopsB1(k) {
  const bar2 = (a, b, w = .018, h = .009) => beam(k, a, b, w, h, { b: 0 })
  k.at(.93, 1.711, -.74, () => k.one(() => { for (const s of [1, -1]) bar2([s * .08, 0, 0], [s * .078, .212, 0]); bar2([.087, .212, 0], [-.087, .212, 0]) }))
  k.at(.94, 1.711, -1.29, () => { k.one(() => { for (const s of [1, -1]) bar2([s * .092, 0, 0], [s * .09, .2, 0]); bar2([.115, .204, 0], [-.115, .204, 0]) }); k.one(() => { for (const s of [1, -1]) k.at(s * .09, .2, 0, () => k.lathe([[.006, 0], [.006, .024], [.012, .026], [.012, .034], [0, .036]], { n: 6, m: 'metal' })) }) })
}
/** The engine deck and the back: two fields of slats, the raised lid with two handles, hooks, towing eyes. */
export function sternB1(k) {
  const a = Math.atan2(.285, 1.51), D = (x, z, h = 0) => [x, 1.735 + (z + 1.35) * .1887 + h * Math.cos(a), z - h * Math.sin(a)], n = unit([0, 1, -.1887]), on = (x, z, fn) => put(k, D(x, z), n, fn)
  for (const [x0, x1, z0, z1] of [[.24, -.02, -1.72, -2.05], [.38, -.02, -2.1, -2.45]]) on((x0 + x1) / 2, (z0 + z1) / 2, () => { const w = x0 - x1, l = z0 - z1; k.at(0, .004, 0, () => brick(k, w + .03, .008, l + .03)); k.at(0, .0095, 0, () => brick(k, w, .003, l, { m: 'ink' })); k.one(() => { const c = Math.round(w / .036); for (let i = 0; i < c; i++) k.at((i - (c - 1) / 2) * w / c, .014, 0, () => brick(k, .019, .012, l)) }) })
  on(-.36, -1.98, () => { k.at(0, .012, 0, () => box(k, .36, .024, .76, { b: .008 })); k.at(0, .032, 0, () => box(k, .29, .02, .68, { b: .008 })); k.one(() => { for (const z of [.24, -.24]) pipe(k, [[-.05, .03, z], [-.05, .07, z], [.05, .07, z], [.05, .03, z]], .008, 'frame', 5) }); studs(k, [-.11, .042, .3], [-.11, .042, -.3], 4, [0, 1, 0], .012); studs(k, [.11, .042, .3], [.11, .042, -.3], 4, [0, 1, 0], .012) })
  for (const x of [.6, -.61]) studs(k, D(x, -1.45), D(x, -2.78), 12, n, .012); studs(k, D(.5, -2.8), D(-.5, -2.8), 9, n, .012); studs(k, D(.5, -2.56), D(-.15, -2.56), 6, n, .011); studs(k, D(-.16, -2.62), D(-.56, -2.62), 4, n, .011)
  // the back plate: bolts all round, four hooks for the towing chain, the round plug, the eyes below
  const B = (x, y) => [x, y, -2.861], b = [0, 0, -1]; studs(k, B(.58, 1.4), B(-.58, 1.4), 10, b, .014); studs(k, B(.58, .87), B(-.58, .87), 9, b, .014); for (const s of [1, -1]) studs(k, B(s * .625, 1.34), B(s * .625, .93), 6, b, .014)
  for (const [x, y] of [[.24, 1.37], [.12, 1.2], [-.26, 1.37], [-.38, 1.2]]) k.at(x, y, -2.86, () => { pipe(k, [[0, 0, .01], [0, -.005, -.05], [0, -.05, -.075], [-.005, -.1, -.065], [-.02, -.14, -.07], [-.055, -.155, -.075], [-.085, -.13, -.08], [-.085, -.1, -.085]], .0125, 'main', 6) })
  put(k, B(-.5, 1.0), b, () => k.lathe([[.062, 0], [.06, .012], [.05, .016], [0, .018]], { n: 16, hi: [1] }))
  k.mirror(() => k.at(.56, .78, -2.9, () => { for (const x of [-.062, .03]) { k.at(x, 0, -.06, () => lx(k, [[0, 0], [.07, 0], [.07, .032], [0, .032]], { n: 13, hi: [1] })); k.at(x + .016, 0, .0, () => brick(k, .032, .14, .12)) } k.at(0, 0, .035, () => box(k, .2, .19, .03, { b: .006 })); k.at(0, 0, -.06, () => lx(k, [[0, -.085], [.03, -.085], [.03, .085], [0, .085]], { n: 8, m: 'metal' })) }))
  // the foot of the aerial behind the turret, its rod taken down
  k.at(-.5, 1.752, -1.15, () => { k.lathe([[.06, 0], [.06, .02], [.035, .03], [.032, .11], [.042, .12], [.042, .19], [.03, .2], [0, .2]], { n: 12, hi: [1, 5] }); k.lathe([[.016, .2], [.014, .3], [0, .3]], { n: 7, m: 'metal' }) })
}
/** The two long silencers over the fenders with the pipe that joins them behind the turret. */
export function exhaustB1(k) {
  const A = [.95, 1.805, -1.8], E = [.95, 1.565, -3.05], d = sub(E, A), l = Math.hypot(...d), y = unit(d)
  k.mirror(() => {
    put(k, A, y, () => { k.lathe([[.088, -.01], [.1, 0], [.1, l - .01], [.094, l], [.07, l], [.07, l - .1]], { n: 18, m: 'panel', hi: [2] }); k.lathe([[.07, l - .09], [0, l - .09]], { n: 14, m: 'ink' }); k.at(0, 0, 0, () => k.lathe([[.045, l - .1], [.055, l - .1], [.055, l + .03], [.042, l + .03], [.042, l - .06]], { n: 14, m: 'panel' })); k.one(() => { for (const t of [.05, l - .09]) { k.at(0, t, 0, () => k.lathe([[.1, -.022], [.108, -.022], [.108, .022], [.1, .022]], { n: 18, hi: [1] })) } }) }, [1, 0, 0])
    for (const t of [.05, l - .09]) { const p = add(A, y, t); k.at(p[0], p[1] - .1, p[2], () => brick(k, .12, .03, .05)) }
    pipe(k, [[0, 1.8, -1.54], [.74, 1.8, -1.54], [.84, 1.802, -1.56], [.91, 1.805, -1.63], [.945, 1.806, -1.72], [.95, 1.805, -1.81]], .086, 'panel', 12)
    k.at(.6, 1.8, -1.54, () => lx(k, [[.086, -.02], [.094, -.02], [.094, .02], [.086, .02]], { n: 14, hi: [1] }))
  })
}

// ================================================================ the cast turret APX 4, in the same measures as the hull
export const TURRET = [.12, 1.752, .52], TRUNNION = [-.12, 2.13, 1.22]
// seen from above, the left half from the front to the back: at the belt and under the roof. Three flat sides with round corners between them.
const BELT = [[0, .855], [.28, .855], [.345, .84], [.5, .68], [.63, .52], [.675, .42], [.705, .08], [.69, -.34], [.66, -.43], [.52, -.62], [.39, -.79], [.33, -.845], [0, -.85]], ROOF = [[0, .80], [.24, .80], [.29, .785], [.37, .63], [.44, .47], [.465, .38], [.485, .05], [.465, -.28], [.44, -.345], [.36, -.44], [.285, -.535], [.235, -.57], [0, -.575]]
const LEVELS = [[0, 1.925, .965], [0, 1.94, .99], [0, 1.975, 1], [0, 2.02, .995], [.1, 2.06, 1], [.5, 2.215, 1], [.84, 2.345, 1], [.97, 2.41, .995], [1, 2.447, .95], [1, 2.467, .84], [1, 2.485, .45], [1, 2.49, .03]]
const ease = t => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q) }
/** A place on the side of the turret (left: s = 1) at z (from the middle of the ring) and at height y, with the way it looks. */
function onTurret(s, z, y) {
  const x = (L, z) => { let i = 2; while (i + 3 < L.length && L[i + 1][1] > z) i++; return lerp(L[i][0], L[i + 1][0], (z - L[i][1]) / (L[i + 1][1] - L[i][1])) }, t = y => lerp(.1, .84, (y - 2.06) / .285), f = (z, y) => lerp(x(BELT, z), x(ROOF, z), t(y)), e = .03, dz = (f(z + e, y) - f(z - e, y)) / e / 2, dy = (f(z, y + e) - f(z, y - e)) / e / 2
  return [[TURRET[0] + s * f(z, y), y, TURRET[2] + z], unit([s, -dy, -dz])]
}
export function turretB1(k) {
  const [X, , Z] = TURRET
  k.at(X, 0, Z, () => { k.lathe([[.655, 1.755], [.685, 1.765], [.69, 1.825], [.675, 1.845], [.645, 1.85], [.64, 1.93], [.5, 1.93]], { n: 34, hi: [1, 2] }) })
  const half = BELT.length, ids = Array.from({ length: half * 2 - 1 }, (_, i) => (i < half ? [i, 1] : [half * 2 - 2 - i, -1]))
  skin(k, LEVELS.map(([t, y, q]) => ids.map(([i, s]) => { const x = lerp(BELT[i][0], ROOF[i][0], t) * q, z = lerp(BELT[i][1], ROOF[i][1], t) * q + (q < .9 ? (1 - q) * .1 : 0); return [X + s * x, y - .1 * t * ease((z - .2) / .6), Z + z] })), [0, .1, -1]); const id = k.piece
  const on = (s, z, y, fn, h = 0) => { const [p, n] = onTurret(s, z, y); put(k, add(p, n, h), n, fn) }
  for (const s of [1, -1]) {
    // a hood over the slit in the back half, the hooks to lift it, the disc of the hinge of the rear lid
    on(s, .03, 2.262, () => { k.at(0, .012, 0, () => box(k, .15, .05, .035, { b: .012 })); k.at(0, .005, -.03, () => brick(k, .1, .008, .012, { m: 'ink' })) })
    for (const [z, y] of [[.36, 2.27], [-.5, 2.25]]) on(s, z, y, () => { k.lathe([[.032, -.01], [.028, .012], [0, .014]], { n: 9 }); pipe(k, [[0, 0, -.01], [0, .035, -.012], [0, .055, .008], [0, .045, .032], [0, .025, .036]], .0125, 'main', 6) })
    const L = [X + s * .47, 2.03, Z - .765], n = unit([s * .8, .1, -.6]); put(k, L, n, () => { k.lathe([[.056, -.03], [.056, .012], [.046, .022], [0, .024]], { n: 14, hi: [1] }); k.at(0, .024, 0, () => brick(k, .05, .004, .01, { m: 'ink' })) })
  }
  // the lid in the back the commander sat on, its two hinges below
  const R0 = [2.05, -.845], R1 = [2.37, -.625], rn = unit([0, .22, -.32]), rc = [X, (R0[0] + R1[0]) / 2, Z + (R0[1] + R1[1]) / 2 - .005]; put(k, rc, rn, () => { k.plate(lidForm(.25, .175, .2, .05), .024, { b: .01 }); k.at(0, .024, .06, () => box(k, .12, .03, .05, { b: .01 })); k.at(0, .05, .06, () => brick(k, .05, .02, .02)); k.one(() => { for (const x of [-.16, .16]) k.at(x - .045, .012, -.2, () => lx(k, [[0, 0], [.026, 0], [.026, .09], [0, .09]], { n: 8, hi: [1] })) }) })
  // the block of the machine gun left of the gun, the dark slots beside both
  flank(k, .185, [[1.25, 2.385], [1.345, 2.378], [1.385, 2.325], [1.392, 2.05], [1.388, 1.935], [1.28, 1.925]], .345, { b: .012 }); mgB1(k)
  begin(k, 'ink'); for (const x of [.0155, .346]) face(k, [x, 1.95, 1.3925], [x + .01, 1.95, 1.3925], [x + .01, 2.33, 1.3885], [x, 2.33, 1.3885], [0, 0, 1])
  face(k, [-.27, 1.95, 1.382], [.0125, 1.95, 1.382], [.0125, 2.35, 1.335], [-.27, 2.35, 1.335], [0, 0, 1])
  cupolaB1(k); return id
}
/** The cast boss of the machine gun: one facet slopes down from a round head to the blunt nose, two lean back beside it, a hollow under it; the sight's hole above the barrel. */
function mgB1(k) {
  k.at(.193, 0, 0, () => {
    const U = [[.147, 2.28, 1.42], [.095, 2.215, 1.492], [.06, 2.16, 1.54], [.044, 2.125, 1.56]], top = [[2.345, 1.375], [2.282, 1.446], [2.215, 1.515], [2.165, 1.556]], D = [[.058, 2.075, 1.55], [.092, 2.03, 1.488], [.125, 1.985, 1.47], [.15, 1.952, 1.466]], low = [[2.085, 1.562], [2.035, 1.508], [1.985, 1.476], [1.952, 1.466]]
    const O = [[.147, 2.28, 1.42], [.1445, 2.235, 1.407], [.142, 2.18, 1.4], [.141, 2.125, 1.398], [.142, 2.06, 1.408], [.144, 2.015, 1.425], [.147, 1.98, 1.446], [.15, 1.952, 1.466]], I = [...U, ...D], C = [-1, -.9, -.7, -.35, 0, .35, .7, .9, 1]
    const sheet = (E, M, arc) => E.map(([x, y, z], i) => C.map(c => { const q = arc && !i ? 1 - Math.sqrt(1 - c * c) : c * c; return [c * x, lerp(M[i][0], y, q), lerp(M[i][1], z, q)] }))
    k.one(() => {
      skin(k, sheet(U, top, true), [0, .7, .7]); skin(k, sheet(D, low), [0, -.4, .9])
      for (const s of [1, -1]) { const m = p => [s * p[0], p[1], p[2]]; skin(k, I.map((p, i) => [m(p), m(p.map((v, j) => lerp(v, O[i][j], .5) - (j === 2 ? .006 : 0))), m(O[i])]), [s * .7, 0, .7]); begin(k); for (let i = 0; i + 1 < O.length; i++) { const [a, b] = [m(O[i]), m(O[i + 1])], r = p => [p[0], p[1], 1.38]; face(k, a, b, r(b), r(a), [s, 0, 0]) } }
      begin(k); const N = [0, .05, 1]; face(k, [-.044, 2.125, 1.56], [0, 2.165, 1.556], [.044, 2.125, 1.56], [0, 2.12, 1.5665], N); face(k, [-.044, 2.125, 1.56], [0, 2.12, 1.5665], [0, 2.085, 1.562], [-.058, 2.075, 1.55], N); face(k, [.044, 2.125, 1.56], [0, 2.12, 1.5665], [0, 2.085, 1.562], [.058, 2.075, 1.55], N)
    })
    begin(k, 'ink'); face(k, [-.15, 1.9515, 1.466], [.15, 1.9515, 1.466], [.15, 1.9515, 1.385], [-.15, 1.9515, 1.385], [0, -1, 0])
    put(k, [-.022, 2.136, 1.558], unit([0, .06, 1]), () => { k.lathe([[.036, 0], [.034, .01], [.018, .014], [.016, .008]], { n: 16, hi: [1] }); k.lathe([[.017, .006], [.017, .011], [.0115, .012], [.0115, .075], [.0085, .076]], { n: 9, m: 'metal' }); k.lathe([[.0085, .0755], [0, .0755]], { n: 9, m: 'ink' }) })
    put(k, [-.03, 2.222, 1.512], unit([0, .73, .69]), () => k.one(() => { k.lathe([[.031, -.004], [.029, .003], [.023, .0035]], { n: 14 }); k.lathe([[.0235, .003], [0, .003]], { n: 14, m: 'ink' }) }))
  })
}
const lidForm = (w0, h, w1, r) => [[-w0 + r, -h], [w0 - r, -h], [w0, -h + r], [w1, h - r], [w1 - r, h], [-w1 + r, h], [-w1, h - r], [-w0, -h + r]]
/** The dome of the commander: a cast cap that turns, with a slit in a raised frame in front and shutters at its sides. */
function cupolaB1(k) {
  k.at(.24, 2.44, .44, () => {
    k.lathe([[.345, 0], [.345, .03], [.33, .045]], { n: 28, hi: [1] }); k.one(() => ring(12, a => studs(k, [Math.sin(a) * .325, .043, Math.cos(a) * .325], [0, 0, 0], 1, [0, 1, 0], .009)))
    k.at(0, .04, 0, () => k.lathe([[.315, 0], [.305, .03], [.29, .1], [.268, .175], [.225, .24], [.15, .28], [.07, .293], [0, .296]], { n: 26, soft: true }))
    k.at(0, .155, .262, () => { k.at(0, 0, 0, () => { box(k, .26, .15, .1, { b: .03 }); k.at(0, .01, .046, () => brick(k, .17, .05, .012)); k.at(0, .008, .05, () => brick(k, .135, .02, .012, { m: 'ink' })) }, [-.22, 0, 0]) })
    for (const s of [1, -1]) k.at(0, 0, 0, () => { k.at(0, .15, .28, () => { k.at(0, 0, 0, () => { box(k, .15, .13, .05, { b: .014 }); k.at(0, .062, .012, () => box(k, .19, .03, .045, { b: .01 })) }, [-.24, 0, 0]) }) }, [0, s * 1.75, 0])
    for (const a of [.75, -.75, 2.6, -2.6]) k.at(Math.sin(a) * .262, .235, Math.cos(a) * .262, () => k.lathe([[.022, -.02], [.022, .012], [0, .022]], { n: 7 }))
  })
}
/** The 47 mm gun in its cast shield, for a joint at TRUNNION. Returns the z of its muzzle. */
export function gun47B1(k) {
  const end = 2.3
  k.at(-.123, 0, 0, () => {
    flank(k, 0, [[1.02, 2.492], [1.06, 2.5], [1.3, 2.425], [1.43, 2.37], [1.515, 2.27], [1.525, 2.02], [1.46, 1.955], [1.38, 1.945], [1.3, 2.0], [1.3, 2.34], [1.14, 2.42], [1.02, 2.45]], .262, { b: .03 })
    k.at(0, 2.465, 1.06, () => box(k, .28, .022, .11, { b: .009 }), [.2, 0, 0]); for (const s of [1, -1]) { flank(k, s * .124, [[1.06, 2.49], [1.3, 2.43], [1.3, 1.97], [1.26, 1.96], [1.25, 2.3], [1.06, 2.44]], .03, { b: .008 }); studs(k, [s * .132, 2.28, 1.41], [s * .132, 2.28, 1.41], 1, [s, 0, 0], .015) }
    studs(k, [-.07, 2.35, 1.462], [.07, 2.35, 1.462], 2, [0, .6, .8], .015); studs(k, [-.095, 1.99, 1.51], [.095, 1.99, 1.51], 2, [0, -.4, .9], .014)
  })
  k.at(-.12, 2.13, 0, () => {
    lz(k, [[.109, 1.5], [.109, 1.545], [.102, 1.553], [.076, 1.556], [.068, 1.575], [.066, 1.62], [.058, 1.64], [.05, 1.64]], { n: 22, hi: [1, 5] }); k.one(() => ring(4, a => studs(k, [Math.sin(a) * .09, Math.cos(a) * .09, 1.555], [0, 0, 0], 1, [0, 0, 1], .012), PI / 4))
    k.moving('recoil', [0, 0, 0], () => { gunTube(k, [[1.5, .046], [1.72, .045], [end - .075, .034], [end - .07, .042], [end - .006, .042], [end, .038]], { bore: .0235, n: 16 }) })
  }); return end
}
export const TRUNNION75 = [-.325, 1.25, 2.15]
/** The short 75 mm gun low in the right of the hull: a thick smooth sleeve round the barrel. */
export function gun75B1(k) {
  const end = 2.8
  k.at(TRUNNION75[0], TRUNNION75[1], 0, () => k.moving('recoil', [0, 0, 0], () => { gunTube(k, [[2.1, .075], [2.42, .08], [2.5, .094], [end - .01, .098], [end, .094]], { bore: .0375, n: 20 }); lz(k, [[.06, end + .001], [.058, end + .003], [.04, end + .003]], { n: 16 }) })); return end
}
/** What the tank Vercors carried in May 1945 on its hull: the star, G8, its name between the two slits, a small white mark above the opening, three spare links on the nose. */
function vercorsHull(k, { nose, plate, shutter, box: face0 }) {
  // the star, broader than high: it fills the plate from its upper edge to the bolts of the frame
  put(k, G(-.345, 1.579), NG, () => painted(k, plate, () => { begin(k, 'accent'); const P = (i, r) => [Math.sin(i * PI / 5) * .266 * r, .0225, Math.cos(i * PI / 5) * .198 * r]; for (let i = 0; i < 10; i += 2) face(k, [0, .0225, 0], P(i - 1, .382), P(i, 1), P(i + 1, .382), [0, 1, 0]) }))
  put(k, G(.482, 1.212), NG, () => words(k, 'G8', .28, { on: nose, w: .034, step: 2.7 }))
  for (let i = 0; i < 3; i++) put(k, G(.08, .835 + i * .152, .05), NG, () => k.one(() => linkB1(k)))
  const n = unit([0, .2925, 1]); put(k, [.378, 1.487, 2.0585], n, () => words(k, 'VERCORS', .053, { w: .0115, step: 3.25, lift: .004, on: face0 }))
  put(k, [.355, 1.762, 1.978], n, () => painted(k, shutter, () => { begin(k, 'accent'); face(k, [-.025, .08, -.038], [.025, .08, -.038], [.025, .08, .038], [-.025, .08, .038], [0, 1, 0]) }))
}
/** Its number and its name on the left of the turret. */
function vercorsTurret(k, { turret: on }) { const [p, n] = onTurret(1, -.25, 2.26); put(k, add(p, n, .013), n, () => { k.at(0, 0, .035, () => words(k, '22', .165, { w: .03, step: 2.9, on })); k.at(.01, 0, -.1, () => words(k, 'VERCORS', .072, { w: .0135, on })) }) }

// Char B1 bis, No 22 "Vercors" of the 13e Régiment de Dragons, La Rochelle, May 1945: the track all around the hull, a 75 mm gun low in the right half of the nose beside the driver's box, a small cast turret with a 47 mm gun and a dome.
models['fr-char-b1-bis'] = {
  family: 'fr-char-b1', real: true, paint: { ...OLIVE },
  build(rig) {
    const at = p => p.map(v => v * M), from = (p, fn) => k => real(k, () => k.at(-p[0], -p[1], -p[2], () => fn(k))), ids = {}
    gearB1(rig)
    rig.add('body', null, k => real(k, () => { sideB1(k, 1); sideB1(k, -1); Object.assign(ids, hullB1(k)); Object.assign(ids, driverB1(k)); fendersB1(k); hoopsB1(k); sternB1(k); exhaustB1(k); vercorsHull(k, ids) }))
    rig.second = rig.add('secondary', rig.node(null, at(TRUNNION75), [.23, 0, 0]), from(TRUNNION75, gun75B1)); rig.second.mouth = [at([0, 0, 2.8 - TRUNNION75[2]])]
    const tur = rig.node(null, at(TURRET)); rig.add('turret', tur, from(TURRET, k => { ids.turret = turretB1(k); vercorsTurret(k, ids) }))
    const g = rig.add('main', rig.node(tur, at(sub(TRUNNION, TURRET))), from(TRUNNION, gun47B1)); rig.main = { ...g, mouth: [at([0, 0, 2.3 - TRUNNION[2]])] }; return { tur }
  },
}
