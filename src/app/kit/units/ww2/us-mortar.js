// American mortars with their crew. Here too: posed(), a man in any posture in the clothes of the single soldiers, and yank(), what an American of a weapon crew wears.
// In metres, inside real(): +X is the left of the weapon, +Z where it points, y = 0 the ground.
import { Euler, Matrix4, Vector3 } from 'three'
import { rect } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { M, beam, box, brick, pipe, put, real } from './rolling.js'
import { button, cloth, coats, cuffed, hand, pen, skirt, surf, trousers, trunk } from './people.js'
import { canteen, elbow, fieldFace, fieldJacket41, firstAid, flat, foldCollar, helmetM1, holster, ivy, openCollar, pistolBelt, pistolPouch, shirtNeck, suspenders, woolTrousers } from './us-dress.js'
import { buckleBoots } from './us-officers.js'
import { mortarBomb, mortarTube, openCase, spare } from './de-grw-34.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))

// ================================================================ the weapon
const EL = 61 * PI / 180, FOOT = [0, .062, -.2], WAY = [0, Math.sin(EL), Math.cos(EL)], onTube = (d, off = 0, x = 0) => [x, FOOT[1] + WAY[1] * d - WAY[2] * off, FOOT[2] + WAY[2] * d + WAY[1] * off]
/** Where things are on the 60 mm mortar: the way of the tube, the muzzle, the sight, the bare left leg. */
export const M2 = { way: WAY, muzzle: onTube(.73), sight: onTube(.45, .05, .135), leg: [.082, .248, .185] }
/** The 60 mm mortar M2 without its crew. m: its paint, steel: bare metal. */
export function mortarM2(k, { m = 'rubber', steel = 'metal' } = {}) {
  // the base plate: an oblong tray with a notched rim, a raised frame in it, two short spades behind
  k.at(0, .032, -.205, () => {
    k.at(0, 0, -.02, () => { k.plate(rect(.33, .4, .02), .014, { m, b: .004 }); for (const [x, z, w, l] of [[0, .195, .33, .014], [0, -.195, .33, .014], [.16, 0, .014, .4], [-.16, 0, .014, .4]]) k.at(x, .02, z, () => box(k, w, .024, l, { m, b: .003 })); k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 5; i++) { k.at(s * .149, .02, -.15 + i * .075, () => brick(k, .012, .012, .014, { m })); if (i < 4) k.at(-.1 + i * .066, .02, s * .184, () => brick(k, .014, .012, .012, { m })) } }) })
    k.at(0, .013, -.02, () => { k.plate(rect(.23, .28, .05), .01, { m, b: .004 }) }); k.at(0, .022, 0, () => k.lathe([[.055, 0], [.045, .012], [.036, .022], [0, .022]], { m, n: 14 })); pipe(k, [[.05, .02, -.03], [.05, .035, -.03], [-.05, .035, -.03], [-.05, .02, -.03]], .008, m, 6)
    for (const s of [1, -1]) k.at(s * .13, -.022, -.17, () => k.loft([{ y: -.02, p: rect(.03, .02) }, { y: .018, p: rect(.07, .03) }], { m })); k.at(0, -.012, .12, () => box(k, .26, .022, .012, { m, b: .002 }))
  }, [.06, 0, 0])
  put(k, FOOT, WAY, () => mortarTube(k, [[-.012, .012], [.005, .022], [.02, .024], [.03, .04], [.075, .04], [.078, .0365], [.727, .0365]], .0305, { m, bare: steel, n: 16 }), [0, 0, 1])
  // the clamp around the tube: a plate with two large bolts; in front of it the bare screw of the traverse, its wheel with a handle at the right, the sight at the left
  const S = onTube(.45, .074); put(k, onTube(.45), WAY, () => { k.lathe([[.037, -.032], [.047, -.03], [.047, .03], [.037, .032]], { m, n: 14, hi: [1] }); k.at(0, 0, .046, () => { box(k, .13, .05, .026, { m, b: .005 }); for (const s of [1, -1]) k.at(s * .034, .004, .012, () => k.lathe([[.016, 0], [.016, .008], [.012, .012], [0, .012]], { axis: 'z', m: steel, n: 9 })) }) }, [0, 0, 1])
  k.at(...S, () => {
    k.lathe([[0, -.105], [.013, -.105], [.013, .1], [0, .1]], { axis: 'x', m: steel, n: 9 }); k.one(() => { for (let i = 0; i < 10; i++) { const x = -.082 + i * .018; if (Math.abs(x) > .025) k.at(x, 0, 0, () => k.lathe([[.013, -.005], [.0175, 0], [.013, .005]], { axis: 'x', m: steel, n: 9 })) } }); for (const s of [1, -1]) k.at(s * .09, .01, -.018, () => box(k, .018, .05, .06, { m, b: .004 })); k.at(0, 0, 0, () => k.lathe([[.018, -.026], [.025, -.022], [.025, .022], [.018, .026]], { axis: 'x', m, n: 10 }))
    k.at(-.125, 0, 0, () => { k.lathe([[.034, -.01], [.045, -.012], [.047, 0], [.045, .012], [.034, .01], [.034, -.01]], { axis: 'x', m, n: 16 }); k.at(.002, 0, 0, () => k.lathe([[0, 0], [.036, 0], [.036, .008], [0, .008]], { axis: 'x', m, n: 12 })); k.lathe([[0, -.012], [.012, -.012], [.012, .03], [0, .03]], { axis: 'x', m: steel, n: 8 }); pipe(k, [[-.01, -.02, .03], [-.03, -.022, .033], [-.062, -.026, .036]], .0085, 'frame', 7) })
    // the sight M4: a block with a lens, the open sight standing on it
    k.at(.135, .012, -.01, () => { box(k, .05, .055, .05, { m: steel, b: .006 }); k.at(0, -.005, .025, () => k.lathe([[.018, 0], [.018, .014], [.012, .014], [0, .012]], { axis: 'z', m: steel, n: 10 })); k.at(.0, .055, .0, () => box(k, .022, .06, .012, { m: steel, b: .002 })); k.at(0, .062, .007, () => brick(k, .006, .04, .002, { m: 'ink' })); k.at(-.026, .045, 0, () => box(k, .01, .05, .03, { m: steel, b: .002 })); k.at(.03, 0, 0, () => k.lathe([[.015, 0], [.015, .016], [0, .018]], { axis: 'x', m: steel, n: 8 })); k.at(0, -.04, 0, () => k.lathe([[0, -.012], [.013, -.012], [.013, .012]], { m: steel, n: 8 })) })
  })
  // the elevating screw in its tube with the crank below, the head of the legs, the arm to the left leg
  const H = add(S, [0, -.105, .045]), low = add(S, [0, -.31, .132]), d = unit(sub(low, H)); pipe(k, [S, H], .0125, m, 8); pipe(k, [add(H, d, -.03), low], .0165, m, 9); put(k, low, d, () => { k.lathe([[.019, -.02], [.019, .006], [.008, .008], [.008, .03], [0, .03]], { m, n: 9 }); pipe(k, [[0, .028, 0], [0, .034, .03], [0, .036, .045], [0, .07, .047]], .0075, steel, 6) })
  k.at(...H, () => { box(k, .07, .042, .05, { m, b: .006 }); for (const s of [1, -1]) k.at(s * .046, -.004, .004, () => k.lathe([[0, -.024], [.021, -.024], [.021, .024], [0, .024]], { axis: 'z', m, n: 10, hi: [] })) })
  const foot = s => [s * .225, .02, .39], at = (s, t) => mix(add(H, [s * .046, -.01, .004]), foot(s), t)
  for (const s of [1, -1]) {
    const bare = s > 0 ? steel : m; pipe(k, [at(s, 0), at(s, .66)], .0135, bare, 8); pipe(k, [at(s, .6), at(s, .97)], .0115, s > 0 ? steel : m, 8); put(k, at(s, .72), sub(at(s, 0), foot(s)), () => { k.lathe([[.0145, -.05], [.0175, -.046], [.0175, .046], [.0145, .05]], { m: 'frame', n: 9 }); if (s > 0) k.at(0, .17, 0, () => { k.lathe([[.0145, -.028], [.021, -.026], [.021, -.004], [.017, 0], [.021, .004], [.021, .026], [.0145, .028]], { m, n: 9 }) }) })
    k.at(...foot(s), () => { k.lathe([[0, -.02], [.008, -.004], [.048, -.004], [.05, 0], [.046, .006], [.018, .008], [.016, .04], [0, .042]], { m, n: 14, hi: [2] }) }, [.1, 0, -s * .1])
  }
  const c0 = add(H, d, .1), c1 = at(1, .46); put(k, c0, d, () => k.lathe([[.0175, -.012], [.022, -.01], [.022, .01], [.0175, .012]], { m, n: 9 })); pipe(k, [c0, mix(add(c0, [.02, .012, .02]), c1, .3), add(mix(c0, c1, .75), [0, .0, .01]), c1], .009, m, 6)
}
/** The high explosive bomb of the 60 mm mortar: olive, brown grooves around its widest part, yellow letters on the slope below them (as strokes), on two sides. */
export const bomb60 = (k, { ink = 'glass', ...o } = {}) => { mortarBomb(k, { r: .0305, l: .245, belly: .64, fins: 8, m: 'rubber', nose: 'metal', tail: 'metal', band: 'frame', ...o }); k.one(() => { for (const s of [0, PI]) for (const [y, n] of [[.012, 3], [-.006, 2]]) for (let i = 0; i <= n; i++) { const a = s + (i - n / 2) * .3, R = y > 0 ? .0302 : .0287; k.at(Math.sin(a) * R, y, Math.cos(a) * R, () => brick(k, .0055, .011, .002, { m: ink }), [0, a, 0]) } }) }
/** A tube of black fibre in which one bomb is packed, its lid closed with tape, along +Y. */
export const fibreTube = (k, { r = .04, l = .3, m = 'ink', tape = 'trim' } = {}) => { k.lathe([[0, 0], [r, 0], [r, l - .07], [r * 1.06, l - .068], [r * 1.06, l - .004], [r * .9, l], [0, l]], { m, n: 12, hi: [3] }); k.lathe([[r * 1.07, l - .085], [r * 1.09, l - .083], [r * 1.09, l - .055], [r * 1.07, l - .053]], { m: tape, n: 12 }) }

// ================================================================ a man in any posture
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/**
 * What fn draws is bent. f(p) moves a place, f.turn(p, n) turns a direction there, both in the frame of here and now: a back that stoops, a skirt that lies on the thighs, toes.
 * skip(a, b, c): leaves out a triangle that nobody sees.
 */
export function flex(k, f, fn, skip) {
  const inv = k.m.clone().invert(), own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri; let was, to, back
  const go = (e, p) => [0, 1, 2].map(i => e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2] + e[i + 12]), way = (e, p) => [0, 1, 2].map(i => e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2])
  k.tri = function (a, b, c, n, ink, hi) {
    if (this.m !== was) { was = this.m; const t = inv.clone().multiply(was); to = [...t.elements]; back = [...t.invert().elements] }
    const Q = [go(to, a), go(to, b), go(to, c)]; if (skip?.(...Q)) return; if (!f) return tri.call(this, a, b, c, n, ink, hi)
    const P = Q.map(q => go(back, f(q))), all = v => v && (Array.isArray(v[0]) ? v : [v, v, v]).map((x, i) => way(back, f.turn(Q[i], way(to, x)))); return tri.call(this, ...P, all(n), all(ink), hi)
  }
  try { fn() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c] }, ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, z * c - x * s] }
/** The spine: from the waist up to the neck it bends forward by h and turns to his left by w, evenly. */
const spine = (h, w) => { const L = 2.2, z0 = -.25, r = h / L, bow = y => (y <= 0 || Math.abs(h) < 1e-4 ? [y, 0] : y < L ? [Math.sin(r * y) / r, (1 - Math.cos(r * y)) / r] : [Math.sin(h) / r + (y - L) * Math.cos(h), (1 - Math.cos(h)) / r + (y - L) * Math.sin(h)]), t = y => w * step(-.2, 1.7, y), a = y => r * clamp(y, 0, L); return Object.assign(p => { const q = ry(p, t(p[1])), [y, z] = bow(p[1]), o = rx([q[0], 0, q[2] - z0], a(p[1])); return [o[0], o[1] + y, o[2] + z + z0] }, { turn: (p, n) => rx(ry(n, t(p[1])), a(p[1])) }) }
/** The skirt of a jacket below the belt: where a thigh is raised, it lies on that thigh. D: the ways of the two thighs, [left, right], in the frame of the hips with the waist at 0. y0: where it begins to give way, R: how thick the thigh is. */
const lap = (D, y0 = -.22, R = .68) => {
  const T = D.map((d, i) => { const s = i ? -1 : 1, H = [s * HIP, -.9, .02], up = step(.55, 1.15, Math.atan2(d[2], -d[1])), l = unit(add([1, 0, 0], d, -d[0])); return { s, H, d, l, n: cross(l, d).map(v => -v), up } })
  const front = x => .72 * Math.max(0, 1 - Math.abs(x / 1.02) ** 2.3) ** .43, on = (p, q) => { const h = y0 - p[1], a = clamp((p[0] - q.s * HIP) / R, -1.1, 1.1), r = R + clamp(p[2] - front(p[0]), -.05, .06), o = [0, 1, 2].map(i => q.n[i] * Math.cos(a) + q.l[i] * Math.sin(a)); return [add(add(q.H, q.d, dot(sub([q.s * HIP, y0, p[2]], q.H), q.d) + h * .5), o, r), o] }
  const at = p => { if (p[1] > y0) return null; const w = step(-.45, .45, p[0]), v = step(-.5, .45, p[2]) * step(0, .35, y0 - p[1]), k = v * lerp(T[1].up, T[0].up, w); if (k < .01) return null; const [A, a] = on(p, T[0]), [B, b] = on(p, T[1]); return { k, p: mix(B, A, w), n: unit(mix(b, a, w)) } }
  return Object.assign(p => { const q = at(p); return q ? mix(p, q.p, q.k) : p }, { turn: (p, n) => { const q = at(p); return q ? mix(n, q.n.map(v => v * Math.hypot(...n)), q.k * .8) : n } })
}
/** Toes that bend up by a behind the ball of the foot. */
const toes = a => { const o = [-.46, .7], at = z => a * clamp((z - o[1]) / .2), on = (p, q) => { const w = rx([p[0], p[1] - o[0], p[2] - o[1]], -at(q)); return [w[0], w[1] + o[0], w[2] + o[1]] }; return Object.assign(p => (p[2] > o[1] ? on(p, p[2]) : p), { turn: (p, n) => (p[2] > o[1] ? rx(n, -at(p[2])) : n) }) }
/** The middle joint and the end of a limb from a to b with the lengths l1 and l2; it bends to pole. front: the way the bend looks. */
const joint = (a, b, l1, l2, pole) => { const d = sub(b, a), n = unit(d), l = Math.max(Math.abs(l1 - l2) + .3, Math.min(l1 + l2 - .012, Math.hypot(...d))), x = (l1 * l1 - l2 * l2 + l * l) / 2 / l, h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = unit(add(pole, n, -dot(pole, n))); return { mid: add(add(a, n, x), p, h), end: add(a, n, l), front: p, bent: Math.acos(clamp((l1 * l1 + l2 * l2 - l * l) / 2 / l1 / l2, -1, 1)) } }
/** One unit of a man in metres, and the lengths of his bones in those units, as in people.js. */
const MAN = .1765, HIP = .54, THIGH = 2.44, SHIN = 2.38, ARM = 1.7, FORE = 1.48
/** Tells the paint that this is a man: a fine line and no scratches, as on the single soldiers. */
const soft = (k, fn) => { spare(k); const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri; k.tri = function (a, b, c, n, ink, hi) { return tri.call(this, a, b, c, n, ink, hi ? .8 : .3) }; try { fn() } finally { Object.defineProperty(k, 'tri', own) } }
/**
 * A man who kneels, squats, sits, stands or lies, in metres (inside real). at: the middle between his hip joints; turn: which way he looks (0: forward, above 0 to his left).
 * tip: how far his hips lean forward (PI / 2: he lies on his belly), lean: how far his chest does: the back bends in between. side: the chest leans over to his right, twist: it turns to his left. look, nod, tilt: his head, to his left, down and over to his right; it does not follow the chest.
 * legs: [left, right]. A foot on the ground: { foot: [x, z] the ball of the foot, way: [x, z] where the toes point, heel: how far the heel is raised (below 0: he stands on the heel, and foot is the place of the heel), knee: the way the knee points }.
 *   A knee on the ground: { down: [x, z] where the thigh goes, shin: [x, z] where the shin goes behind it (default: back), dug: the toes stand in the ground }. A leg that lies: { at: the ankle, knee, toe, up: the way the top of the foot looks }.
 * arms: [left, right], each { at: the middle of what the hand holds, bar: the way of that bar, back: the way the back of the hand looks (left out: the hand goes on in the way of the forearm, its thumb where bar points; bow: a way in which it bends at the wrist), r: how thick the bar is in centimetres, way: 'grip', 'hold', 'trigger', 'fist' or 'open', elbow: the way of the elbow, or on: the place where it rests, trigger }. A hand out of reach pulls its shoulder along, and then falls short.
 * coat, legsOf: his clothes, from us-dress.js or uk-dress.js. head(k), belt(k, S), chest(k, S), back(k, S): as for soldier().
 */
export function posed(k, { at, turn = 0, tip = 0, lean = .1, side = 0, twist = 0, look = 0, nod = 0, tilt = 0, legs, arms, coat: C, legsOf: L, head, belt, chest, back, glove = 'accent' }) {
  const c = Math.cos(turn), n0 = Math.sin(turn), dir = ([x, y, z]) => [x * c - z * n0, y, x * n0 + z * c], own = p => dir(sub(p, at)).map(v => v / MAN), flat = ([x, z]) => unit(dir([x, 0, z]))
  const h0 = lerp(tip, lean, .3), S0 = spine(lean - h0, twist), waist = rx([0, .9, 0], tip), trunk = new Matrix4().makeRotationFromEuler(new Euler(h0, 0, side, 'YXZ')), up = p => add(waist, new Vector3(...S0(p)).applyMatrix4(trunk).toArray())
  const bone = (a, b, front, s, fn, skip, f = null) => put(k, a, sub(a, b), () => k.at(0, 0, 0, () => flex(k, f, fn, skip), [0, 0, 0], [s, 1, 1]), front), under = y => (a, b, c) => Math.max(a[1], b[1], c[1]) < y, over = y => (a, b, c) => Math.min(a[1], b[1], c[1]) > y
  // the bend of a knee or an elbow: cloth over a round bone, of one piece with both halves
  const cap = (at, a, b, [w, d], m, id) => { const y = unit(add(unit(a), unit(b), 1)), q = cross(a, b), x = Math.hypot(...q) < .12 * Math.hypot(...a) * Math.hypot(...b) ? null : unit(q); if (x) k.at(...at, () => { const z = cross(x, y); surf(k, (p, q) => { const t = p * PI * .62, v = q * 2 * PI, l = Math.sin(t), P = [Math.cos(v) * l * w, -Math.cos(t) * d, Math.sin(v) * l * d]; return [0, 1, 2].map(i => x[i] * P[0] + y[i] * P[1] + z[i] * P[2]) }, { m, ps: 3, qs: 11, id }) }) }
  const LEG = legs.map((F, i) => {
    const s = i ? -1 : 1, hip = [s * HIP, 0, .02], g = v => v / MAN
    if (F.down) {
      const d = flat(F.down), e = flat(F.shin ?? F.down.map(v => -v)), y = Math.min(at[1] / MAN - g(.1), THIGH - .01), mid = add(add(hip, d, Math.sqrt(THIGH ** 2 - y * y)), [0, -1, 0], y), up2 = g(F.dug ? .17 : .072) - g(.1), end = add(add(mid, e, Math.sqrt(SHIN ** 2 - up2 * up2)), [0, up2, 0]), a = 1.36
      return { s, hip, mid, end, front: unit(add(d, [0, -1, 0], .6)), f: F.dug ? add(e.map(v => -v * Math.cos(a)), [0, -Math.sin(a), 0]) : unit(add(e, [0, -.1, 0])), u: F.dug ? add(e.map(v => -v * Math.sin(a)), [0, Math.cos(a), 0]) : unit(add([0, -1, 0], e, -.1)), toe: F.dug ? 1.3 : 0 }
    }
    if (F.at) { const J = joint(hip, own(F.at), THIGH, SHIN, dir(F.knee)), f = unit(dir(F.toe)), u = F.up ? dir(F.up) : sub(J.mid, J.end); return { s, hip, ...J, f, u: unit(add(u, f, -dot(u, f))), toe: 0 } }
    const q = F.heel ?? 0, d = flat(F.way), f = add(d.map(v => v * Math.cos(q)), [0, -Math.sin(q), 0]), u = add(d.map(v => v * Math.sin(q)), [0, Math.cos(q), 0]), J = joint(hip, add(add(own([F.foot[0], 0, F.foot[1]]), u, g(.106)), f, g(q < 0 ? .06 : -.13)), THIGH, SHIN, dir(F.knee)); return { s, hip, ...J, f, u, toe: Math.max(0, q) }
  })
  const thighs = LEG.map(({ hip, mid }) => unit(rx(sub(mid, hip), -tip)))
  soft(k, () => k.at(...at, () => {
    k.at(...waist, () => { L.seat(k); let S; flex(k, lap(thighs), () => { S = C.pelvis(k) }); belt?.(k, S) }, [tip, 0, 0])
    k.at(...waist, () => flex(k, S0, () => { const S = C.torso(k); chest?.(k, S); back?.(k, S) }), [h0, 0, side])
    // the neck of face() stays with the chest when the head turns: see k.neck in people.js
    const bend = clamp(lean - nod - .05, 0, 1), J = up([0, 2.36 + .1 * bend, -.04 + .32 * bend])
    k.neck = { at: up([0, 2.03, -.02]), up: unit(sub(up([0, 2.4, 0]), up([0, 2, 0]))), front: unit(sub(up([0, 2.03, .3]), up([0, 2.03, 0]))), m: k.m.clone() }; try { k.at(...J, () => head(k), [nod - .12, look, tilt]) } finally { k.neck = undefined }
    for (const { s, hip, mid, end, front, f, u, toe } of LEG) { bone(hip, mid, front, s, () => L.thigh(k, THIGH, s), (a, b, c) => under(-THIGH - .02)(a, b, c) || over(.34)(a, b, c)); bone(mid, end, front, s, () => L.shin(k, SHIN, s), over(.0)); cap(mid, sub(hip, mid), sub(end, mid), [.4, .43], L.cloth ?? 'panel', 63); const v = unit(sub(mid, end)); k.shin = [dot(v, cross(u, f)) * s, dot(v, u), dot(v, f)]; try { put(k, end, u, () => k.at(0, 0, 0, () => flex(k, toe ? toes(toe) : null, () => L.boot(k), over(.12)), [0, 0, 0], [s, 1, 1]), f) } finally { k.shin = undefined } }
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const H = arms[i], y = unit(dir(H.bar)), P0 = own(H.at); let x, z; const aim = b => { x = unit(add(b, y, -dot(b, y))).map(v => v * s); z = cross(x, y) }
      const s0 = up([s * 1.09, 1.74 + (H.lift ?? 0), -.06]); let sh, A, w; const reach = () => { w = add(add(P0, z, -.55), x, s * .12); sh = s0; const far = Math.hypot(...sub(w, sh)) - ARM - FORE + .05; if (far > 0) sh = add(sh, unit(sub(w, sh)), Math.min(.42, far)); A = joint(sh, w, ARM, FORE, H.on ? sub(own(H.on), sh.map((v, j) => (v + w[j]) / 2)) : dir(H.elbow ?? [s * .5, -1, -.3])) }
      // the hand goes on in the way of the forearm, unless back tells otherwise
      if (H.back) { aim(dir(H.back)); reach() } else { let f = sub(P0, s0); for (let j = 0; j < 4; j++) { aim(cross(y, f).map(v => v * s)); reach(); f = sub(A.end, A.mid) } if (H.bow) { aim(cross(y, add(unit(f), dir(H.bow))).map(v => v * s)); reach() } } const q = clamp((PI - A.bent) / 2); bone(sh, A.mid, A.front, s, () => C.upper(k, ARM, s, q), under(-ARM - .04)); 
      // the end of the sleeve turns to the hand, the hand bends to the forearm: see cuffed() and k.wrist in people.js
      const y2 = unit(sub(A.mid, A.end)), z2 = unit(add(A.front, y2, -dot(A.front, y2))), h = [dot(z, cross(y2, z2)) * s, dot(z, y2), dot(z, z2)]; let bare = false
      const cuff = Object.assign(p => { const e = step(FORE - .5, FORE - .06, -p[1]), t = bare ? 1 - .3 * e : 1, a = p[0] * t, b = p[2] * t; return e ? [a, p[1] + e * (.075 * (1 + h[1]) + clamp((h[0] * a + h[2] * b) / clamp(1 - h[1], .7, 2), -.16, .16)), b] : p }, { turn: (p, n) => n })
      bone(A.mid, A.end, A.front, s, () => cuffed(k, FORE, null, () => { C.fore(k, FORE, s, q); bare = !!k.bareArm }), over(.03), cuff); cap(A.mid, sub(sh, A.mid), sub(A.end, A.mid), [.335, .345], C.cloth ?? 'main', s > 0 ? 61 : 62)
      k.wrist = { at: A.end, to: y2, m: k.m.clone() }; try { put(k, add(add(A.end, z, .55), x, -s * .12), y, () => k.at(0, 0, 0, () => hand(k, { m: glove, bar: H.r ?? 1.9, trigger: H.trigger ?? false, ...(H.way ? { way: H.way } : {}) }), [0, 0, 0], [s, 1, 1]), z) } finally { k.wrist = undefined }
    }
  }, [0, turn, 0], MAN))
}

// ================================================================ the crew
/** What an American of a weapon crew wears in the summer of 1944: the light field jacket open over the wool shirt, wool trousers in tall canvas leggings, the steel helmet, a web belt with the pistol at his right, its pouch, the bottle and the bandage. who, beard, hair: his face. net: the net on the helmet. braces: the web suspenders. patchOn: the badge on his left shoulder. at...: where a thing hangs, as a part of the way around the belt (0 the buckle, .25 his left side), or null. Give it to posed() with a posture. */
export const yank = ({ who = 'a', stubble = .8, beard = 'none', hair = 'frame', net = null, helmetStrap = 'back', braces = false, patchOn = ivy, gun = -.24, clips = .12, bottle = -.38, aid = -.12, extra, look2 = 0, ...posture }) => ({
  coat: fieldJacket41({ patchOn }), legsOf: woolTrousers({ boots: { laces: false } }), head(k) { fieldFace(k, { who, stubble, beard, hair, look: look2 }); helmetM1(k, { net, strap: helmetStrap }) },
  belt(k, S) { pistolBelt(k, S); if (gun !== null) holster(k, S, { at: gun }); if (clips !== null) pistolPouch(k, S, { at: clips }); if (bottle !== null) canteen(k, S, { at: bottle }); if (aid !== null) firstAid(k, S, { at: aid }) },
  chest(k, S) { if (braces) suspenders(k, S); extra?.(k, S) }, ...posture,
})
/** The colours of the single riflemen, for men and weapon: main the jacket, panel the trousers, trim webbing, frame leather, metal steel, rubber the helmet and the paint of the weapon. glass: brass and yellow letters. */
export const YANK = { main: '#97936b', panel: '#6b5837', trim: '#ab9a6a', frame: '#5e402c', metal: '#5b5d5a', rubber: '#595e3e', glow: '#ffffff', accent: '#dba986', ink: '#15120f', glass: '#d9b13e' }

// The small mortar: a thin smooth tube hardly longer than an arm on a flat oblong tray with a rim, two short legs on round discs, the left one of bare steel, a crank below and an open screw across with its little wheel. The gunner squats at the sight on its left, the loader kneels at its right and drops a bomb in; more lie ready on a canvas.
models['us-mortar-60mm-m2'] = {
  family: 'us-mortar', real: true, paint: YANK,
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M2, B = add(W.muzzle, W.way, .055), g = rig.add('main', tur, k => real(k, () => { mortarM2(spare(k)); put(k, B, W.way, () => bomb60(k)) }))
    rig.add('turret', tur, k => real(k, () => posed(k, yank({
      who: 'c', at: [.47, .25, -.42], turn: -.42, tip: .1, lean: .78, twist: 0, look: -.7, nod: .5,
      legs: [{ foot: [.6, .12], way: [-.05, 1], knee: [.4, 1, .3] }, { down: [-.3, 1], shin: [.2, -1] }],
      arms: [{ at: W.leg, bar: [-.41, .7, -.58], elbow: [.9, -.6, 0], r: 1.6 }, { at: add(W.sight, [.03, -.03, -.05]), bar: [.2, 1, 0], elbow: [-.2, -1, -.3], r: 1.8 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, yank({
        who: 'b', net: 'trim', at: [-.5, .4, -.32], turn: .5, tip: .05, lean: .28, twist: -.1, look: .5, nod: .1,
        legs: [{ down: [.3, 1], shin: [.0, -1] }, { down: [-.3, 1], shin: [-.2, -1] }],
        arms: [{ at: add(B, W.way, .035), bar: W.way, elbow: [.5, -1, 0], r: 2.7 }, { at: [-.6, .47, .06], bar: [.35, 1, .2], elbow: [-1, -.6, -.2], r: 2.7 }],
      })); put(k, [-.6, .47, .06].map((v, i) => v + unit([.35, 1, .2])[i] * .02), [.35, 1, .2], () => bomb60(k))
      // the canvas with bombs on it, the wooden box with those still packed
      k.at(-.78, 0, .3, () => { k.plate(rect(.36, .5, .03), .012, { m: 'main', b: .004 }); for (let i = 0; i < 3; i++) k.at(0, .044, -.13 + i * .12, () => k.at(0, 0, 0, () => bomb60(k), [0, 0, PI / 2 - .03]), [0, (i % 2) * .08 - .04, 0]) }, [0, .35, 0])
      k.at(-1.0, 0, -.22, () => openCase(k, .36, .2, .28, { m: 'trim', inner: 'trim', lid: 1.85, lidH: .025, th: .016, inside: (q, y) => { for (const x of [-.11, 0, .11]) for (const z of [-.06, .06]) q.at(x, y, z, () => fibreTube(q, { l: .26 })) } }), [0, .7, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}

// ================================================================ the large one
const EL81 = 62 * PI / 180, BALL = [0, .088, -.44], UP = [0, Math.sin(EL81), Math.cos(EL81)], at81 = (d, off = 0, x = 0) => [x, BALL[1] + UP[1] * d - UP[2] * off, BALL[2] + UP[2] * d + UP[1] * off]
/** The way down of the elevating screw, from the yoke to the head of the legs. */
const DOWN = unit([0, -1, .17])
/** Where things are on the 81 mm mortar: the way of the tube, the muzzle (at 1.257 m), the sight, the crank for the height, the wheel for the side. */
export const M1 = { way: UP, muzzle: at81(1.257), sight: add(at81(.8, .125), [.165, .03, 0]), crank: add(add(at81(.8, .125), DOWN, .27), [.105, .0, -.03]), wheel: add(at81(.8, .125), [-.175, 0, 0]) }
/** The sight M4 of the American mortars on its bracket: a block with a short collimator standing on it, two levels, two knurled knobs. Its foot (at the side of the weapon) is at 0, it stands off to +X. */
export const sightM4 = (k, { m = 'metal' } = {}) => {
  k.at(.012, 0, 0, () => box(k, .03, .062, .034, { m, b: .004 })); k.at(.045, .008, 0, () => box(k, .05, .046, .046, { m, b: .006 })); k.at(.045, .05, 0, () => k.lathe([[0, -.02], [.021, -.02], [.021, .002], [.015, .008], [0, .008]], { m, n: 12 }))
  // the collimator: two ears with the glass between them
  for (const x of [-.011, .011]) k.at(.045 + x, .085, 0, () => box(k, .006, .062, .026, { m, b: .002 })); k.at(.045, .092, 0, () => brick(k, .017, .034, .014, { m: 'ink' })); k.at(.045, .118, 0, () => brick(k, .03, .006, .028, { m }))
  for (const [p, a, q] of [[[.07, .008, 0], 'x', .015], [[.045, .006, .024], 'z', .013], [[.012, -.03, 0], 'y', .012]]) k.at(...p, () => { const s = a === 'y' ? -1 : 1; k.lathe([[0, 0], [q * .7, 0], [q * .7, s * .006], [q, s * .007], [q, s * .022], [0, s * .024]], { axis: a, m, n: 9 }) })
  k.at(.045, .032, -.026, () => k.lathe([[0, -.02], [.006, -.02], [.006, .02], [0, .02]], { axis: 'x', m: 'accent', n: 7 }))
}
/** A fine chain from a to b that hangs down by sag: small links, each turned to the next. */
export const chain = (k, a, b, sag, { m = 'metal', n = 26, w = .009 } = {}) => k.one(() => { const at = t => add(mix(a, b, t), [0, -4 * sag * t * (1 - t), 0]); for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n); put(k, mix(p, q, .5), sub(q, p), () => brick(k, i % 2 ? w : .003, Math.hypot(...sub(q, p)) * 1.25, i % 2 ? .003 : w, { m }), [0, 0, 1]) } })
/**
 * The 81 mm mortar M1 without its crew: the smooth tube on its ball, the wide pressed plate with a rim and ribs, across the tube the yoke with the screw for the side (its wheel at the right, the sight at the left), below it the screw for the height in its gear case with the crank, two legs on large discs with a chain between them; the left leg has a sleeve on bare steel with a rod to the middle, which levels the sight.
 * m: its paint, steel: bare metal.
 */
export function mortarM1(k, { m = 'rubber', steel = 'metal' } = {}) {
  // ---- the plate, wider than it is long, leaning back a little: the rim, a raised field in it, ribs at both sides, the middle with its lugs and the socket
  k.at(0, .034, -.455, () => {
    const W = .64, L = .46; k.plate(rect(W, L, .05), .012, { m, b: .003 }); const loop = (w, l, c, y) => { const P = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i < 4; i++) { const a = (a0 + i / 3) * PI / 2; P.push([sx * (w / 2 - c) + Math.cos(a) * c, y, sz * (l / 2 - c) + Math.sin(a) * c]) } P.push(P[0]); return P }
    pipe(k, loop(W - .012, L - .012, .05, .016), .0125, m, 6); pipe(k, loop(W - .09, L - .09, .035, .008), .0075, m, 5)
    k.at(0, .01, 0, () => k.plate(rect(W - .15, L - .15, .03), .012, { m, b: .004 })); for (const s of [1, -1]) for (let i = 0; i < 3; i++) k.at(s * (.125 + i * .046), .0165, 0, () => box(k, .015, .012, .2 - i * .02, { m, b: .004 }))
    k.at(0, .016, 0, () => { k.loft([{ y: 0, p: rect(.19, .17) }, { y: .02, p: rect(.15, .13) }], { m }); k.lathe([[.042, .018], [.05, .022], [.046, .04], [.034, .042], [.03, .026], [0, .022]], { m, n: 14 }) })
    k.one(() => { for (const s of [1, -1]) for (const x of [-.055, 0, .055]) k.at(x, .034, s * .052, () => k.loft([{ y: -.004, p: rect(.03, .024) }, { y: .026, p: rect(.008, .014) }], { m })); for (const x of [-.055, .055]) k.at(x, .034, 0, () => k.lathe([[.026, 0], [.022, .014], [.014, .008], [0, .006]], { m, n: 9 })) })
    // lugs along the rim, two carrying loops, the spades below
    k.one(() => { for (const s of [1, -1]) for (const x of [-.2, -.07, .07, .2]) k.at(x, .02, s * (L / 2 - .022), () => brick(k, .03, .012, .014, { m })) }); for (const s of [1, -1]) { pipe(k, [[s * (W / 2 - .006), .014, -.05], [s * (W / 2 + .02), .02, -.045], [s * (W / 2 + .02), .02, .045], [s * (W / 2 - .006), .014, .05]], .006, steel, 5); k.at(s * .2, -.022, -L / 2 + .05, () => k.loft([{ y: -.03, p: rect(.05, .02) }, { y: .02, p: rect(.12, .03) }], { m })) } k.at(0, -.016, .16, () => box(k, .5, .022, .014, { m, b: .002 }))
  }, [.05, 0, 0])
  // ---- the tube: the ball, the cap that is screwed on, then smooth up to the muzzle
  put(k, BALL, UP, () => mortarTube(k, [[-.03, .012], [-.022, .024], [0, .03], [.02, .027], [.032, .036], [.045, .052], [.05, .0545], [.13, .0545], [.136, .0475], [1.257, .0475]], .0407, { m, bare: steel, n: 20 }), [0, 0, 1])
  // ---- the clamp in two halves around the tube, its bolt with a bar at the right, the two shock absorbers before it
  put(k, at81(.8), UP, () => {
    k.lathe([[.048, -.034], [.06, -.032], [.062, -.02], [.058, -.012], [.058, .012], [.062, .02], [.06, .032], [.048, .034]], { m, n: 18, hi: [2, 5] }); for (const s of [1, -1]) { k.at(s * .062, 0, .012, () => box(k, .028, .056, .034, { m, b: .004 })); k.at(s * .052, .0, .062, () => k.lathe([[0, -.062], [.012, -.062], [.012, -.05], [.021, -.048], [.021, .048], [.013, .052], [.013, .066], [0, .068]], { m, n: 11, hi: [3] })) }
    k.at(-.075, .006, .01, () => { k.lathe([[0, .012], [.011, .012], [.011, -.03], [.007, -.032], [0, -.032]].map(([q, x]) => [q, x]).reverse(), { axis: 'x', m: steel, n: 8 }); pipe(k, [[-.022, -.02, -.03], [-.022, .03, .05]], .0055, steel, 6); for (const p of [[-.022, -.02, -.03], [-.022, .03, .05]]) k.at(...p, () => k.lathe([[0, -.009], [.009, 0], [0, .009]], { m: steel, n: 7 })) })
  }, [0, 0, 1])
  // ---- the yoke: a bridge with two large slotted screws, the bare screw for the side below it, its nut in the middle
  const S = at81(.8, .125); k.at(...S, () => {
    const lean = PI / 2 - EL81
    k.at(0, 0, 0, () => {
      k.at(0, .042, -.012, () => box(k, .15, .03, .052, { m, b: .006 })); for (const s of [1, -1]) { beam(k, [s * .068, .044, -.01], [s * .138, .016, -.006], .046, .024, { m }); k.at(s * .135, .0, -.004, () => box(k, .028, .058, .054, { m, b: .005 })); k.at(s * .034, .046, .014, () => { k.lathe([[.02, 0], [.02, .006], [.017, .009], [0, .009]], { axis: 'z', m, n: 12, hi: [1] }); k.at(0, 0, .0095, () => brick(k, .03, .004, .0015, { m: 'ink' }), [0, 0, s * .5]) }) } k.at(0, .052, -.012, () => box(k, .04, .03, .04, { m, b: .006 }))
    }, [-lean * .6, 0, 0])
    k.lathe([[0, -.15], [.0135, -.15], [.0135, .14], [0, .14]], { axis: 'x', m: steel, n: 9 }); k.one(() => { for (let i = 0; i < 15; i++) { const x = -.112 + i * .016; if (Math.abs(x) > .036) k.at(x, 0, 0, () => k.lathe([[.013, -.005], [.0185, 0], [.013, .005]], { axis: 'x', m: steel, n: 9 })) } })
    k.lathe([[.0135, -.036], [.027, -.034], [.027, .034], [.0135, .036]], { axis: 'x', m, n: 14, hi: [1, 2] }); k.at(-.012, .02, .02, () => k.lathe([[.009, 0], [.009, .01], [0, .012]], { axis: 'z', m: steel, n: 7 }))
    // the wheel for the side with its grip
    k.at(-.163, 0, 0, () => { k.lathe([[0, -.012], [.03, -.012], [.039, -.014], [.041, 0], [.039, .012], [.02, .014], [.014, .02], [0, .02]], { axis: 'x', m, n: 18, hi: [2, 4] }); k.at(-.012, .024, .008, () => k.lathe([[0, -.05], [.009, -.05], [.009, -.044], [.006, -.04], [.006, 0], [0, 0]], { axis: 'x', m: steel, n: 8 })) })
    k.at(.15, .012, 0, () => sightM4(k, { m: steel }))
  })
  // ---- the screw for the height, the gear case with its crank at the left, the tube that the screw goes down into
  const D = t => add(S, DOWN, t); put(k, D(0), DOWN, () => {
    k.at(0, .044, 0, () => box(k, .036, .034, .036, { m, b: .005 })); k.lathe([[0, .02], [.021, .02], [.021, .05], [.025, .056], [.025, .07], [.017, .074], [0, .074]], { m, n: 12 }); k.lathe([[0, .07], [.013, .07], [.013, .2], [0, .2]], { m: steel, n: 9 }); k.one(() => { for (let i = 0; i < 9; i++) k.at(0, .084 + i * .0135, 0, () => k.lathe([[.0125, -.005], [.0175, 0], [.0125, .005]], { m: steel, n: 9 })) })
    k.lathe([[.012, .196], [.036, .198], [.039, .204], [.039, .226], [.033, .232], [.031, .29], [.026, .3], [.0235, .305], [.0235, .56], [.019, .566], [0, .566]], { m, n: 14, hi: [2, 3] }); k.lathe([[.0235, .468], [.0295, .47], [.0295, .494], [.0235, .496]], { m, n: 12 })
  }, [0, 0, 1])
  k.at(...D(.268), () => { k.lathe([[0, 0], [.022, 0], [.022, .046], [.016, .05], [0, .05]], { axis: 'x', m, n: 11, hi: [2] }); k.lathe([[0, .05], [.008, .05], [.008, .066], [0, .066]], { axis: 'x', m: steel, n: 8 }); pipe(k, [[.06, 0, 0], [.066, -.006, -.014], [.072, .004, -.034], [.078, .012, -.05]], .0065, m, 6); k.at(.078, .012, -.05, () => k.lathe([[0, -.004], [.008, -.004], [.011, .008], [.011, .026], [.007, .03], [0, .03]], { axis: 'x', m: steel, n: 8 })) })
  // ---- the head and the legs
  const H = D(.33), foot = s => [s * .3, .026, H[2] + .19], leg = (s, t) => mix(add(H, [s * .036, .0, .002]), foot(s), t)
  k.at(...H, () => { box(k, .07, .058, .05, { m, b: .008 }); for (const s of [1, -1]) k.at(s * .034, -.004, .0, () => box(k, .034, .046, .044, { m, b: .008 }), [0, 0, s * .5]); k.at(0, .0, .026, () => { k.lathe([[.015, 0], [.015, .01], [.009, .014], [0, .014]], { axis: 'z', m: steel, n: 8 }) }) })
  for (const s of [1, -1]) {
    pipe(k, [leg(s, .02), leg(s, s > 0 ? .3 : .93)], s > 0 ? .0145 : .0175, s > 0 ? steel : m, 10); if (s > 0) { pipe(k, [leg(s, .28), leg(s, .62)], .0205, m, 10); pipe(k, [leg(s, .6), leg(s, .94)], .0155, m, 9); for (const [t, q, l, c] of [[.3, .023, .016, m], [.5, .0245, .03, m], [.63, .0225, .012, m], [.7, .0245, .036, m]]) put(k, leg(s, t), sub(foot(s), leg(s, 0)), () => k.lathe([[.015, -l], [q, -l * .85], [q, l * .85], [.015, l]], { m: c, n: 11 })) }
    put(k, leg(s, .91), sub(foot(s), leg(s, 0)), () => k.lathe([[.014, -.02], [.021, -.016], [.021, .002], [.015, .012]], { m, n: 9 })); k.at(...foot(s), () => k.lathe([[0, -.03], [.007, -.012], [.012, -.004], [.05, -.006], [.052, 0], [.046, .006], [.02, .012], [.017, .04], [0, .042]], { m, n: 16, hi: [4] }), [.12, 0, -s * .1])
  }
  pipe(k, [add(D(.482), [.028, 0, 0]), leg(1, .64)], .0075, m, 6); k.at(...add(D(.482), [.03, 0, 0]), () => k.lathe([[0, -.011], [.012, -.011], [.012, .011], [0, .011]], { axis: 'z', m, n: 8 })); chain(k, leg(1, .8), leg(-1, .8), .07)
}
/** The high explosive bomb M43 of the 81 mm mortar, 33 cm long: olive with yellow letters around its belly, a pointed fuze of light metal, fins of bare steel. */
export const bomb81 = (k, { ink = 'glass', nose = 'metal', ...o } = {}) => { mortarBomb(k, { r: .0405, l: .335, belly: .64, fins: 9, m: 'rubber', nose, tail: 'metal', ...o }); k.one(() => { for (const s of [0, PI]) for (const [y, n] of [[.03, 4], [.012, 3], [-.006, 4]]) for (let i = 0; i <= n; i++) { if ((i * 7 + n) % 5 === 3) continue; const a = s + (i - n / 2) * .24, R = .0405 * (y > .02 ? .995 : y > 0 ? .975 : .94); k.at(Math.sin(a) * R, y, Math.cos(a) * R, () => brick(k, .0065, .011, .002, { m: ink }), [0, a, 0]) } }) }
/** The wool sweater with a high neck of the last winter: a slit with five buttons from the breast to the chin, worn open over the shirt, ribs at the neck, the wrists and the hem. m: the wool, shirt: the collar and shirt below, stud: buttons. A coat for posed() and soldier(). */
export const woolSweater = ({ m = 'main', shirt = 'panel', stud = 'frame', fat = .04 } = {}) => {
  const A = coats.feldbluse({ m }), ribs = (k, S, y0, y1, n, w = .014) => k.one(() => { for (let i = 0; i < n; i++) { const v = i / n * 2 * PI + .05; pen(k, S, [[y0, v], [y1, v]], w, { even: true, seg: 1 }) } })
  return {
    upper: (k, a, s, bent) => A.upper(k, a, s, bent),
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent); elbow(k, S, s, m); ribs(k, S, -b + .3, -b + .1, 12); return S },
    torso(k) {
      const S = cloth(k, trunk(fat).map(q => { const y = -q[0], d = y > .1 && y < .7 ? .03 : 0; return [q[0], q[1], q[2] + d, q[3] + d, q[4] + d, q[5]] }), { m, n: 26, seg: 2, id: 65, open: true, folds: [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.3, .85, .8, -.12, .055, .11, .7], [.28, -.9, .8, .12, .055, .11, .7], [.3, 2.3, .9, -.2, .05, .11, .7]] })
      shirtNeck(k, S, { m: shirt, stud, low: 1.36, wide: .3 })
      // the two edges of the slit, the open halves of the neck fallen aside
      k.mirror(() => { flat(k, S, [[1.3, -.01], [1.6, .13], [1.96, .3], [2.16, .42], [2.1, .56], [1.9, .46], [1.6, .28], [1.26, .13]], { m, h: .05, size: .2 }) }); flat(k, S, [[1.34, -.1], [1.34, .1], [1.0, .1], [1.0, -.1]], { m, h: .055 }); foldCollar(k, S, ...openCollar({ neck: 2.6, start: [2.08, .4], tip: [2.0, .66], fall: .24 }), { m, off: .05, h: .045 })
      for (const y of [1.24, 1.08]) button(k, S, y, 0, { m: stud, r: .75, d: .06 }); for (const [y, v] of [[1.48, -.17], [1.72, -.29], [1.94, -.4]]) button(k, S, y, v, { m: stud, r: .75, d: .055 }); return S
    },
    pelvis(k) { const S = cloth(k, skirt(.56, -.02, fat), { m, n: 24, seg: 2, id: 65 }); pen(k, S, [[-.24, 0], [-.24, PI], [-.24, 2 * PI]], .016, { even: true, seg: 9 }); ribs(k, S, -.27, -.52, 30); return S },
  }
}
/** The colours of a crew in wool sweaters in March 1945. */
export const YANK45 = { ...YANK, main: '#786b49', panel: '#6a5334', trim: '#a29468', frame: '#613f2a', metal: '#686a66', rubber: '#53583a' }

// The mortar of the heavy weapons company of a battalion, 36th Infantry Division, near Haguenau in Alsace, 9 March 1945: the thick smooth tube as high as a man's breast on a wide ribbed plate, a bridge with a bare screw across it, a second screw below in its case, two legs on large discs with a chain between them. Two men in brown wool sweaters: the gunner sits on the ground at the left with his eye near the sight and a hand at the crank, the loader stands at the right, bowed over the muzzle, and lets the bomb go with both hands. Bombs on the lid of their crate, black tubes round about.
models['us-mortar-81mm-m1'] = {
  family: 'us-mortar', real: true, paint: YANK45,
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M1, B = add(W.muzzle, W.way, .075), g = rig.add('main', tur, k => real(k, () => { mortarM1(spare(k)); put(k, B, W.way, () => bomb81(k, { nose: 'trim' })) })), boots = () => trousers({ m: 'panel', fat: .03, to: 1.44, puff: .1, wear: buckleBoots(), boots: buckleBoots().boots })
    rig.add('turret', tur, k => real(k, () => posed(k, yank({
      who: 'd', coat: woolSweater(), gun: null, aid: null, at: [.54, .125, -.16], turn: -.62, tip: -.12, lean: .34, twist: -.2, look: -.72, nod: .16,
      legs: [{ foot: [.82, .3], way: [.25, 1], heel: 0, knee: [.7, 1, .1] }, { foot: [.42, .36], way: [-.1, 1], heel: 0, knee: [.1, 1, .1] }],
      arms: [{ at: add(W.sight, [.075, .008, 0]), bar: [0, 1, .2], elbow: [.6, -1, 0], r: 1.4 }, { at: W.crank, bar: [1, 0, 0], elbow: [-.2, -1, -.4], r: 1.3 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, yank({
        who: 'b', coat: woolSweater(), legsOf: boots(), clips: .1, at: [-.52, .885, -.26], turn: .72, tip: .14, lean: .5, twist: 0, look: .1, nod: .5,
        legs: [{ foot: [-.28, -.2], way: [.7, 1], knee: [.7, .1, 1] }, { foot: [-.62, -.06], way: [.3, 1], knee: [.2, .1, 1] }],
        arms: [{ at: add(W.muzzle, W.way, -.075), bar: W.way, elbow: [.3, -1, -.6], r: 4.9 }, { at: add(B, W.way, .02), bar: W.way, elbow: [-1, -.8, 0], r: 3.8 }],
      }))
      // the crate with the bombs for the next rounds on its lid, tubes on the ground
      k.at(-1.0, 0, -.62, () => { k.at(0, .13, 0, () => brick(k, .3, .22, .62, { m: 'trim', low: false })); for (const z of [-.24, .24]) k.at(0, .13, z, () => brick(k, .32, .25, .05, { m: 'trim', low: false })); for (let i = 0; i < 3; i++) k.at(-.09 + i * .095, .285, .02 + (i % 2) * .03, () => mortarBomb(k, { fins: 6, m: 'rubber', nose: 'trim', tail: 'metal' }), [PI / 2, 0, 0]) }, [0, .35, 0])
      for (const [x, z, a] of [[-.93, -.02, 1.35], [-.99, .11, 1.5], [-.62, -.86, .4]]) k.at(x, .05, z, () => fibreTube(k, { r: .048, l: .4 }), [PI / 2, 0, a])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
