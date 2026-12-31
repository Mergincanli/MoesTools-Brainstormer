// The German 8 cm mortar with its crew. Here too: crewman(), a man in any posture for every weapon team, and mortarBomb(), the finned bomb of every mortar.
// Everything is in metres, inside real(): +X is the left of the weapon, +Z where it points, y = 0 the ground.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { SLOTS } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { M, beam, box, brick, pipe, put, real } from './rolling.js'
import { BELT, around, hand, hang, helmets, trousers, wraps } from './people.js'
import { brotbeutel, cap43, feldflasche, gunnersBox, helmetBand, koppel, maskStrap, maskTin, pistolHolster, riflePouch, shortSpade, tiredFace, tunic, yStraps } from './de-dress.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ a man in any posture
/** One unit of the man (people.js) in metres. */
const MAN = .1765
/** The middle joint and the end of a limb from a to b with the lengths l1 and l2; it bends to pole. front: the way the bend looks. */
const bend = (a, b, l1, l2, pole) => { const d = sub(b, a), n = unit(d), l = Math.max(Math.abs(l1 - l2) + .3, Math.min(l1 + l2 - .015, Math.hypot(...d))), x = (l1 * l1 - l2 * l2 + l * l) / 2 / l, h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = unit(add(pole, n, -dot(pole, n))); return { mid: add(add(a, n, x), p, h), end: add(a, n, l), front: p } }
/** A leg with its knee on the ground, h below the hip. */
const kneel = (hip, h, { down: [x, z], shin: [u, w] = [-x, -z], dug = false }, dir) => { const d = unit(dir([x, 0, z])), e = unit(dir([u, 0, w])), g = v => v / MAN, y = Math.min(h - g(.075), 2.33), mid = add(add(hip, d, Math.sqrt(2.34 ** 2 - y * y)), [0, -1, 0], y), up = g(dug ? .16 : .04), end = add(add(mid, e, Math.sqrt(2.16 ** 2 - up * up)), [0, up, 0]); return { mid, end, front: unit(add(d, [0, -1, 0], .6)), toe: dug ? unit(add([0, -1, 0], e, -.1)) : unit(add(e, [0, -.12, 0])) } }
/** Leaves out triangles without a surface, as at the tip of a turned shape. */
export const spare = k => { if (!k.spare) { const tri = k.tri; k.spare = true; k.tri = function (a, b, c, ...o) { const n = cross(sub(b, a), sub(c, a)); return n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-14 ? undefined : tri.call(this, a, b, c, ...o) } } return k }
/**
 * A man who kneels, squats, sits or lies, in metres (inside real). at: the middle between his hips; turn: which way he looks (0: forward, above 0 to his left).
 * tip, lean: how far his hips and his chest bend forward (PI / 2: he lies on his belly); side: how far the chest leans over to his right; twist: how far the chest turns to his left.
 * look, nod, tilt: his head, to his left, down and over to his right; it does not follow the chest.
 * legs: [left, right], each { at: the ankle (.106 over the ground on a flat foot), knee: the way the knee points, toe: the way the toes point }, or for a knee on the ground { down: [x, z] the way the thigh goes, shin: [x, z] the way the shin goes behind it (default: back), dug: the toes stand in the ground }. arms: [left, right], each { at, bar, back, elbow, r, trigger }: the middle of what the hand holds, the way of that bar, the way the back of the hand looks,
 * where the elbow goes, how thick the bar is in centimetres, and the way of a finger on a trigger. A hand out of reach pulls its shoulder along, and then falls short.
 * coat, trousers: from people.js. head(k), belt(k, S), chest(k, S), back(k, S): as for soldier(). glove: the colour of the hands.
 */
export function crewman(k, { at, turn = 0, tip = 0, lean = .1, side = 0, twist = 0, look = 0, nod = 0, tilt = 0, legs, arms, coat: C, trousers: L, head, glove = 'accent', belt, chest, back }) {
  spare(k)
  const c = Math.cos(turn), n0 = Math.sin(turn), dir = ([x, y, z]) => [x * c - z * n0, y, x * n0 + z * c], own = p => dir(sub(p, at)).map(v => v / MAN)
  const waist = [0, .9 * Math.cos(tip), .9 * Math.sin(tip)], trunk = new Matrix4().makeRotationFromEuler(new Euler(lean, 0, side, 'YXZ')).multiply(new Matrix4().makeRotationY(twist)), up = p => add(waist, new Vector3(...p).applyMatrix4(trunk).toArray())
  const bone = (a, b, front, s, fn) => put(k, a, sub(a, b), () => k.at(0, 0, 0, fn, [0, 0, 0], [s, 1, 1]), front)
  k.at(...at, () => {
    k.at(...waist, () => { L.seat(k); const S = C.pelvis(k); belt?.(k, S) }, [tip, 0, 0])
    k.at(...waist, () => k.at(0, 0, 0, () => { const S = C.torso(k); chest?.(k, S); back?.(k, S) }, [0, twist, 0]), [lean, 0, side])
    k.at(...up([0, 2.48, .08]), () => head(k), [nod, look, tilt])
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const F = legs[i], J = F.down ? kneel([s * .52, 0, .05], at[1] / MAN, F, dir) : bend([s * .52, 0, .05], own(F.at), 2.34, 2.16, dir(F.knee)), f = F.down ? J.toe : unit(dir(F.toe)), shin = sub(J.mid, J.end)
      bone([s * .52, 0, .05], J.mid, J.front, s, () => L.thigh(k, 2.34, s)); bone(J.mid, J.end, J.front, s, () => L.shin(k, 2.16, s))
      if (F.shoe !== false) put(k, J.end, unit(add(shin, f, -dot(shin, f))), () => k.at(0, 0, 0, () => L.boot(k), [0, 0, 0], [s, 1, 1]), f)
      const H = arms[i], y = unit(dir(H.bar)), b = dir(H.back), x = unit(add(b, y, -dot(b, y))).map(v => v * s), z = cross(x, y), w = add(add(own(H.at), z, -.55), x, s * .12)
      let sh = up([s * 1.0, 1.83, -.02]); const far = Math.hypot(...sub(w, sh)) - 3.1; if (far > 0) sh = add(sh, unit(sub(w, sh)), Math.min(.42, far))
      const A = bend(sh, w, 1.68, 1.5, dir(H.elbow ?? [s * .8, -.7, -.5])); bone(sh, A.mid, A.front, s, () => C.upper(k, 1.68, s)); bone(A.mid, A.end, A.front, s, () => C.fore(k, 1.5, s))
      if (!H.bare) put(k, add(add(A.end, z, .55), x, -s * .12), y, () => k.at(0, 0, 0, () => hand(k, { m: glove, bar: H.r ?? 1.9, trigger: H.trigger ?? false }), [0, 0, 0], [s, 1, 1]), z)
    }
  }, [0, turn, 0], MAN)
}

// ================================================================ the same man with a body that bends: his back, his knees and elbows are round, and his coat lies on his lap
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Runs fn and then moves every corner that it drew: f takes a place [x, y, z] of this frame to its new place. gone(p): corners whose triangles are left out, because nobody can see them. */
export function warp(k, fn, f, gone) {
  const end = () => k.lathe([[0, 0], [0, 0]]), was = {}, V = (a, i) => new Vector3(a[i], a[i + 1], a[i + 2]); end(); for (const [n, s] of Object.entries(k.subs)) was[n] = s.p.length; fn(); end()
  const m = k.m.clone(), inv = m.clone().invert(), out = m.clone().invert().transpose(), back = m.clone().transpose(), turned = (v, q) => { const e = q.elements; return new Vector3(e[0] * v.x + e[4] * v.y + e[8] * v.z, e[1] * v.x + e[5] * v.y + e[9] * v.z, e[2] * v.x + e[6] * v.y + e[10] * v.z) }, d = 2e-3
  for (const [n, s] of Object.entries(k.subs)) {
    const from = was[n] ?? 0; let w = from
    for (let t = from; t < s.p.length; t += 9) {
      const P = [0, 3, 6].map(q => V(s.p, t + q).applyMatrix4(inv).toArray()); if (gone && P.some(gone)) continue
      P.forEach((p, q) => {
        const i = t + q * 3, o = f(p), J = [[d, 0, 0], [0, d, 0], [0, 0, d]].map(e => sub(f(add(p, e)), o)), C = [cross(J[1], J[2]), cross(J[2], J[0]), cross(J[0], J[1])], to = (a, j) => { const v = turned(V(a, i), back), r = turned(new Vector3(...[0, 1, 2].map(x => v.x * C[0][x] + v.y * C[1][x] + v.z * C[2][x])), out).normalize(); a[j] = r.x; a[j + 1] = r.y; a[j + 2] = r.z }
        const j = w + q * 3, r = new Vector3(...o).applyMatrix4(m), same = s.k[i] === s.n[i] && s.k[i + 1] === s.n[i + 1] && s.k[i + 2] === s.n[i + 2]; to(s.n, j); if (same) for (let x = 0; x < 3; x++) s.k[j + x] = s.n[j + x]; else to(s.k, j)
        s.p[j] = r.x; s.p[j + 1] = r.y; s.p[j + 2] = r.z; if (j !== i) { for (let x = 0; x < 3; x++) s.i[j + x] = s.i[i + x]; s.w[j / 3] = s.w[i / 3] }
      }); w += 9
    }
    for (const a of [s.p, s.n, s.k, s.i]) a.length = w; s.w.length = w / 3
  }
  end()
}
/** Tells the paint that these are people, as soldier() does: a finer line, and no scratches of worn steel. */
export const people = (k, fn) => { const own = Object.hasOwn(k, 'tri'), was = k.tri; k.tri = function (a, b, c, n, ink, hi) { return was.call(this, a, b, c, n, ink, hi > .2 && hi < .9 ? hi : hi ? .8 : .3) }; try { fn() } finally { if (own) k.tri = was; else delete k.tri } }
/** How a limb with its joint at the depth l bends there by a radians, so that the skin stays whole. */
const knee = (l, a, r = .44) => ([x, y, z]) => { const t = -y - l, q = a * ease(t, -r, r), c = Math.cos(q), s = Math.sin(q), h = y + l; return [x, h * c - z * s - l, h * s + z * c] }
/**
 * A man who sits, kneels, squats, lies or rides, in metres (inside real), as crewman() has him, but with a body that bends. at: the middle between his hips, turn: which way he looks (0: forward, above 0 to his left).
 * tip, roll: how far his hips lean forward (below 0: he sits back) and over to his right; lean, side, twist: the same for his breast, and how far it turns to his left: the back bends evenly from one to the other. look, nod, tilt: his head.
 * legs: as for crewman(). arms: [left, right], each { at, bar, back, elbow, r, way, glove }: way: of hand(); without back the hand goes on in the line of the forearm; shrug: how far that shoulder comes forward.
 * floor: how high the ground or the seat is under him, in metres: his coat spreads out on it. lap: how much of the skirt of the coat is left over (1: all). soft: false for a coat that is not bent over the thighs.
 * coat, trousers, head, belt, chest, back: as for soldier(). gear(k): what lies beside his hips, in metres around the middle between them, turned with him.
 */
export function figure(k, { at, turn = 0, tip = 0, roll = 0, lean = .1, side = 0, twist = 0, look = 0, nod = 0, tilt = 0, legs, arms, coat: C, trousers: L, head, glove = 'accent', belt, chest, back, gear, floor = null, lap = .86, soft = true, bare = true }) {
  spare(k)
  const c0 = Math.cos(turn), n0 = Math.sin(turn), dir = ([x, y, z]) => [x * c0 - z * n0, y, x * n0 + z * c0], own = p => dir(sub(p, at)).map(v => v / MAN), quat = (x, y, z) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ')), by = (q, v) => new Vector3(...v).applyQuaternion(q).toArray()
  const Qp = quat(tip, 0, roll), Qc = quat(lean, 0, side).multiply(quat(0, twist, 0)), waist = by(Qp, [0, .9, 0])
  // the way of his back: a frame for every height above the belt
  const N = 40, H = 2.8, spine = []; { let c = waist; for (let i = 0; i <= N; i++) { const q = Qp.clone().slerp(Qc, ease(i / N * H, -.15, 1.75)); if (i) c = add(c, by(Qp.clone().slerp(Qc, ease((i - .5) / N * H, -.15, 1.75)), [0, H / N, 0])); spine.push({ c, x: by(q, [1, 0, 0]), y: by(q, [0, 1, 0]), z: by(q, [0, 0, 1]) }) } }
  const up = ([x, y, z]) => { const u = clamp(y / H * N, 0, N - 1e-6), i = Math.floor(u), t = u - i, a = spine[i], b = spine[i + 1], e = y < 0 ? y : 0; return [0, 1, 2].map(j => lerp(a.c[j], b.c[j], t) + lerp(a.x[j], b.x[j], t) * x + lerp(a.z[j], b.z[j], t) * z + a.y[j] * e) }
  const bent = (a, J, l1, l2, s, one, two, gone) => { const y1 = unit(sub(a, J.mid)), y2 = unit(sub(J.mid, J.end)), off = add(y2, y1, -dot(y1, y2)); put(k, a, y1, () => k.at(0, 0, 0, () => warp(k, () => { one(); k.at(0, -l1, 0, two) }, knee(l1, Math.acos(clamp(dot(y1, y2), -1, 1))), gone), [0, 0, 0], [s, 1, 1]), Math.hypot(...off) > .2 ? off : J.front) }
  people(k, () => k.at(...at, () => {
    const D = [], hips = [1, -1].map(s => by(Qp, [s * .52, 0, .05])), Js = legs.map((F, i) => { const J = F.down ? kneel(hips[i], at[1] / MAN - (F.on ?? 0) / MAN, F, dir) : bend(hips[i], own(F.at), 2.34, 2.16, dir(F.knee)); D[i] = by(Qp.clone().invert(), unit(sub(J.mid, hips[i]))); return J })
    // the skirt of his coat: in front it goes along the thighs, behind it hangs down or lies on the seat
    const low = floor === null ? -99 : (floor - at[1]) / MAN + .04
    const lie = p => {
      const [x, y, z] = p, r = Math.max(0, -y - .2), m = ease(x, -.42, .42), d = unit(D[0].map((v, j) => lerp(D[1][j], v, m))), flex = Math.acos(clamp(-d[1], -1, 1)), w = ease(z, -.05, .62) * ease(flex, .1, .5); let q = p
      if (w > 0 && r > 0) { const zh = .73 * Math.max(0, 1 - Math.abs(x / 1.02) ** 2.3) ** .43, l = r * lap, bow = .34, a = clamp(l / bow, 0, 1), f1 = a * a / 2 * bow, f2 = Math.min(l, bow) - f1, rest = Math.max(0, l - bow), g = ease(l, 0, bow), o = (z - zh) * .8, nrm = unit(add([0, 0, 1 - g], add([0, 1, 0], d, -d[1]), g)); q = [x + d[0] * (f1 + rest), -.2 - f2 + d[1] * (f1 + rest), zh + d[2] * (f1 + rest)]; q = add(q, nrm, o); q = p.map((v, j) => lerp(v, q[j], w)) }
      // nothing goes into a thigh
      for (const i of [0, 1]) { const b = [i ? -.52 : .52, -.9, .05], v = sub(q, b), t = clamp(dot(v, D[i]), 0, 2.34), n = sub(v, D[i].map(e => e * t)), l = Math.hypot(...n), R0 = lerp(.6, .46, t / 2.34), R1 = R0 + .22; if (l < R1 && l > 1e-4 && flex > .15) q = add(q, n, ((R0 + l / R1 * (R1 - R0)) / l - 1) * ease(-y, .22, .6)) }
      const g = by(Qp, add(q, [0, .9, 0])); if (g[1] < low + .25) { const lost = low + .25 - g[1], e = .25 * Math.exp(-lost / .25), a = Math.atan2(g[0], g[2] + .3); return [g[0] + Math.sin(a) * lost * .8, low + e, g[2] + Math.cos(a) * lost * .8] } return g
    }
    let S; const axis = ([x, y, z]) => Math.abs(x) < .03 && Math.abs(z - .02) < .05 && y < -.3
    if (soft) warp(k, () => { S = C.pelvis(k) }, lie, axis); else k.at(...waist, () => { S = C.pelvis(k) }, [tip, 0, roll])
    k.at(...waist, () => { if (!soft || bare) L.seat(k); belt?.(k, S) }, [tip, 0, roll])
    warp(k, () => { const T = C.torso(k); chest?.(k, T); back?.(k, T) }, up, ([x, y, z]) => y < -.02 && Math.abs(x) < .03 && Math.abs(z) < .05)
    k.at(...up([0, 2.48, .08]), () => head(k), [nod, look, tilt])
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const F = legs[i], J = Js[i], f = F.down ? J.toe : unit(dir(F.toe)), shin = sub(J.mid, J.end), mid = ([x, , z]) => Math.abs(x) < .02 && Math.abs(z) < .07
      bent(hips[i], J, 2.34, 2.16, s, () => L.thigh(k, 2.34, s), () => L.shin(k, 2.16, s), p => mid(p) || (soft && p[1] > -.02 && p[1] < 0 && false))
      if (F.shoe !== false) put(k, J.end, unit(add(shin, f, -dot(shin, f))), () => k.at(0, 0, 0, () => L.boot(k), [0, 0, 0], [s, 1, 1]), f)
      const G = arms[i], y = unit(dir(G.bar)); let sh = up([s * 1.0, 1.83, -.02 + (G.shrug ?? 0)]), x, z, w, A; const pole = dir(G.elbow ?? [s * .8, -.7, -.5]), wrist = () => { w = add(add(own(G.at), z, -.55), x, s * .12) }, reach = () => { const far = Math.hypot(...sub(w, sh)) - 3.1; return bend(far > 0 ? add(sh, unit(sub(w, sh)), Math.min(.42, far)) : sh, w, 1.68, 1.5, pole) }
      if (G.back) { const b = dir(G.back); x = unit(add(b, y, -dot(b, y))).map(v => v * s); z = cross(x, y); wrist(); A = reach() } else { let v = sub(own(G.at), sh); for (let n = 0; n < 5; n++) { z = unit(add(v, y, -dot(v, y))); x = cross(y, z); wrist(); A = reach(); v = sub(A.end, A.mid) } }
      const far = Math.hypot(...sub(w, sh)) - 3.1; if (far > 0) sh = add(sh, unit(sub(w, sh)), Math.min(.42, far))
      const bow = 1 - clamp(dot(unit(sub(A.mid, sh)), unit(sub(A.end, A.mid))), 0, 1), q = .25 + .75 * Math.min(1, bow * 1.3); bent(sh, A, 1.68, 1.5, s, () => C.upper(k, 1.68, s, q), () => C.fore(k, 1.5, s, q), mid)
      if (!G.bare) put(k, add(add(A.end, z, .55), x, -s * .12), y, () => k.at(0, 0, 0, () => hand(k, { m: G.glove ?? glove, bar: G.r ?? 1.9, ...(G.way ? { way: G.way } : {}) }), [0, 0, 0], [s, 1, 1]), z)
    }
    if (gear) k.at(0, 0, 0, () => gear(k), [0, 0, 0], 1 / MAN)
  }, [0, turn, 0], MAN))
}

// ================================================================ what a mortar needs
/**
 * A mortar bomb that flies along +Y, its middle at 0: a drop of steel with a fuze, a tail tube and fins. r: how thick, l: how long over all, belly: where it is thickest (0..1 from the tail), fins: how many, m: its colour, nose: that of the fuze, tail: that of the fins, band: a painted ring.
 */
export function mortarBomb(k, { r = .0405, l = .33, belly = .66, fins = 8, m = 'frame', nose = 'metal', tail = 'metal', band = null, boom = .3 } = {}) {
  const y = t => (t - .5) * l, rr = t => { const a = boom, q = t < belly ? (t - a) / (belly - a) : 1 - (t - belly) / (.93 - belly); return t < belly ? r * lerp(.42, 1, Math.sin(q * PI / 2)) : r * lerp(.36, 1, Math.sin(q * PI / 2)) }, T = [0, .2, .42, .68, 1].map(q => lerp(boom, belly, q)).concat([.2, .5, .78, 1].map(q => lerp(belly, .93, q)))
  k.lathe([[0, y(boom)], ...T.map(t => [rr(t), y(t)])], { m, n: 12, soft: true }); k.lathe([[r * .36, y(.93)], [r * .3, y(.985)], [r * .14, y(1)], [0, y(1)]], { m: nose, n: 10 }); if (band) k.lathe([[r * .99, y(belly - .05)], [r * 1.03, y(belly - .04)], [r * 1.03, y(belly + .02)], [r * .99, y(belly + .03)]], { m: band, n: 12 })
  k.lathe([[0, y(0)], [r * .32, y(0)], [r * .32, y(boom)], [r * .42, y(boom + .02)]], { m: tail, n: 8 }); k.one(() => ring(fins, a => k.at(0, 0, 0, () => k.at(0, y(.09), r * .62, () => brick(k, .0035, l * .17, r * .66, { m: tail })), [0, a, 0])))
}
/** A tube along +Y from its foot at 0: way = [[y, r]...] up to the muzzle, bore: the hole. bare: the slot of the worn steel ring at the muzzle, or null. */
export function mortarTube(k, way, bore, { m = 'main', n = 18, bare = 'metal' } = {}) { const [l, r] = way[way.length - 1]; k.lathe([[0, way[0][0]], ...way.map(([y, q]) => [q, y])], { m, n, hi: [] }); k.lathe([[r, l], [r * .985, l + .004], [bore, l + .004]], { m: bare ?? m, n }); k.lathe([[bore, l + .004], [bore * .96, l - .14], [0, l - .14]], { m: 'ink', n }) }
/** A steel or wooden box that lies open, its foot at y = 0: w wide, h high, l long, th thick; what is in it is drawn by inside(k), from its floor. lid: how far the lid stands open (radians), hung on its back edge (-Z). */
export function openCase(k, w, h, l, { m = 'main', inner = 'ink', lid = 1.9, lidH = .03, th = .012, inside, catches = 'metal' } = {}) {
  k.at(0, th / 2, 0, () => brick(k, w, th, l, { m: inner })); for (const s of [1, -1]) { k.at(s * (w - th) / 2, h / 2, 0, () => box(k, th, h, l, { m, b: .003 })); k.at(0, h / 2, s * (l - th) / 2, () => box(k, w, h, th, { m, b: .003 })); k.at(s * w * .3, h * .72, l / 2 + .004, () => brick(k, .03, .045, .012, { m: catches })) }
  k.at(0, h, -l / 2, () => { k.at(0, lidH / 2, l / 2, () => { box(k, w, lidH, l, { m, b: .004 }); k.at(0, -lidH * .5, 0, () => brick(k, w * .9, .004, l * .88, { m: inner })) }) }, [-lid, 0, 0]); inside?.(k, th)
}

// ================================================================ the weapon
/** Where things are on the mortar when it stands at 62 degrees: the foot of the tube, its way, the muzzle, the cross slide and the head of the legs. */
const EL = 62 * PI / 180, FOOT = [0, .125, -.36], WAY = [0, Math.sin(EL), Math.cos(EL)], LONG = 1.143
const onTube = (d, off = 0, x = 0) => [x, FOOT[1] + WAY[1] * d - WAY[2] * off, FOOT[2] + WAY[2] * d + WAY[1] * off]
export const GRW = { muzzle: onTube(LONG), way: WAY, wheel: onTube(.72, .115, -.2), sight: onTube(.74, .1, .22) }
/** The 8 cm GrW 34 without its crew. m: its paint, steel: bare metal and the grips. */
export function grw34(k, { m = 'trim', steel = 'metal' } = {}) {
  // the base plate leans towards the tube: an oblong with a rim, ribs below, the cup in its middle and the carrying handle behind
  const plate = [[-.28, -.17], [-.21, -.235], [.21, -.235], [.28, -.17], [.28, .235], [-.28, .235]]
  k.at(0, .085, -.36, () => {
    k.plate(plate, .022, { m, b: .007 }); k.at(0, .02, 0, () => k.lathe([[.115, 0], [.105, .012], [.062, .02], [.058, .04], [.035, .05], [0, .05]], { m, n: 18, hi: [1] }))
    for (const [x, z, w, l] of [[0, .222, .54, .02], [0, -.225, .4, .02], [.27, .03, .02, .38], [-.27, .03, .02, .38]]) k.at(x, .026, z, () => box(k, w, .014, l, { m, b: .003 }))
    for (const a of [.6, -.6, 2.2, -2.2]) k.at(0, .024, 0, () => k.at(0, 0, .15, () => box(k, .016, .014, .1, { m, b: .003 })), [0, a, 0])
    for (const x of [-.18, 0, .18]) k.at(x, -.035, -.02, () => box(k, .018, .07, .36, { m: steel, b: .003 })); for (const z of [-.16, .13]) k.at(0, -.035, z, () => box(k, .44, .07, .018, { m: steel, b: .003 }))
    pipe(k, [[-.075, .02, -.215], [-.075, .075, -.225], [-.06, .09, -.228], [.06, .09, -.228], [.075, .075, -.225], [.075, .02, -.215]], .0085, m, 7)
  }, [.2, 0, 0])
  put(k, FOOT, WAY, () => {
    mortarTube(k, [[0, .024], [.028, .03], [.032, .044], [.05, .056], [.128, .056], [.13, .0485], [1.05, .0485], [1.052, .053], [1.066, .053], [1.068, .0485], [1.1, .0485], [1.102, .054], [1.135, .054], [1.139, .052]], .0407, { m })
    // the collar with its clamp
    k.lathe([[.05, .655], [.066, .66], [.066, .78], [.05, .785]], { m, n: 18, hi: [1] }); k.one(() => { for (const s of [1, -1]) k.at(s * .068, .72, .0, () => box(k, .03, .075, .03, { m, b: .004 })) }); pipe(k, [[.075, .74, 0], [.095, .77, -.01], [.1, .83, -.02]], .008, steel, 6)
    k.at(0, 0, 0, () => { k.one(() => { for (const y of [.69, .75]) k.at(0, y, .066, () => k.lathe([[.011, 0], [.009, .01], [0, .012]], { axis: 'z', n: 6, m: steel })) }) })
  }, [0, 0, 1])
  // the slide across, in front of the tube: its tube with the end pieces, the block above it, the fluted wheel at the right, the sight at the left
  const S = onTube(.72, .115), at = (x, y, z) => add(S, [x, y, z]), up = [0, Math.sin(1.1), -Math.cos(1.1)]
  k.at(...S, () => {
    k.lathe([[0, -.155], [.03, -.155], [.03, -.12], [.022, -.115], [.022, .115], [.03, .12], [.03, .155], [0, .155]], { axis: 'x', m, n: 12, hi: [1, 5] }); k.lathe([[.024, -.07], [.035, -.065], [.035, .065], [.024, .07]], { axis: 'x', m, n: 12 })
    k.at(0, .045, -.045, () => { box(k, .15, .05, .1, { m, b: .008 }); k.at(0, .035, .01, () => box(k, .1, .03, .055, { m, b: .006 })); k.at(0, .052, .01, () => brick(k, .07, .008, .02, { m: 'glass' })) }, [.45, 0, 0]); for (const s of [1, -1]) beam(k, [s * .05, .01, -.01], [s * .055, .0, -.12], .022, .04, { m })
    k.at(-.155, 0, 0, () => { k.lathe([[0, 0], [.016, 0], [.016, -.02], [.044, -.024], [.046, -.032], [.046, -.056], [.04, -.062], [0, -.062]].map(([r, x]) => [r, x]).reverse(), { axis: 'x', m: steel, n: 14, hi: [4] }); k.one(() => ring(7, a => k.at(-.044, Math.cos(a) * .045, Math.sin(a) * .045, () => brick(k, .03, .012, .012, { m: steel }), [a, 0, 0]))) })
    // the sight: a bracket, the drum of the bearings, the small telescope
    k.at(.19, .01, .0, () => { box(k, .07, .03, .035, { m: steel, b: .004 }); k.at(.03, .055, 0, () => { k.lathe([[0, -.035], [.026, -.035], [.026, .0], [.032, .003], [.032, .016], [.022, .02], [0, .02]], { m: steel, n: 12, hi: [3] }); k.at(0, .045, -.045, () => { k.lathe([[0, 0], [.013, 0], [.016, .006], [.016, .03], [.012, .034], [.012, .085], [.0165, .09], [.0165, .11], [0, .11]], { axis: 'z', m: steel, n: 10 }); k.lathe([[.012, .111], [0, .113]], { axis: 'z', m: 'glass', n: 10 }) }); k.at(.03, -.01, 0, () => k.lathe([[.014, 0], [.014, .018], [0, .02]], { axis: 'x', m: steel, n: 8 })) }) })
  })
  // the screw that lifts it, the head of the legs, the sleeve of the screw below
  const H = at(0, -.2, .1), low = at(0, -.46, .235); k.at(0, 0, 0, () => pipe(k, [S, H], .0145, steel, 8)); put(k, at(0, -.075, .037), sub(S, H), () => k.lathe([[.02, -.03], [.026, -.026], [.026, .03], [.018, .045]], { m, n: 10 })); pipe(k, [H, low], .0185, m, 9); put(k, low, sub(low, H), () => k.lathe([[.021, -.03], [.021, .005], [0, .006]], { m, n: 9 }))
  put(k, H, [0, .3, 1], () => { k.plate([[-.085, .0], [-.06, -.04], [.06, -.04], [.085, .0], [.06, .04], [-.06, .04]], .05, { m, b: .006 }); k.one(() => { for (const x of [-.055, 0, .055]) k.at(x, .05, 0, () => k.lathe([[.015, 0], [.012, .009], [0, .01]], { m: steel, n: 7 })) }) }); k.at(...add(H, [0, .045, -.02]), () => k.lathe([[.024, -.03], [.03, -.02], [.03, .02], [.02, .03]], { m, n: 10 }))
  k.mirror(() => {
    const a = add(H, [.07, -.02, .01]), f = [.36, .012, .56], l = sub(f, a), p = t => add(a, l, t); put(k, a, sub(a, f), () => k.lathe([[.018, -.1], [.024, -.09], [.024, -.03], [.03, -.02], [.03, .015], [0, .02]], { m, n: 10 }))
    pipe(k, [a, p(.72)], .0185, m, 9); pipe(k, [p(.7), p(.97)], .0145, m, 8); put(k, p(.72), sub(a, f), () => { k.lathe([[.021, -.022], [.026, -.018], [.026, .02], [.02, .024]], { m, n: 9 }); k.at(0, 0, .03, () => box(k, .014, .03, .03, { m: steel, b: .003 })); k.at(0, 0, .05, () => k.lathe([[.006, -.03], [.006, .03], [0, .03]], { axis: 'x', m: steel, n: 6 })) }, [0, 0, 1])
    // the foot: a wide saucer, hollow above, on the end of the leg
    k.at(f[0], .016, f[2], () => { k.lathe([[0, 0], [.05, .001], [.082, .017], [.086, .023], [.08, .023], [.05, .01], [.026, .012], [.021, .045], [.015, .055]], { m, n: 16, hi: [3] }) }, [.12, 0, -.12])
  })
  // the fat handle that levels it, from the head of the left leg across to the right: a smooth sleeve and a knurled cap
  const h0 = add(H, [.085, -.05, .035]), h1 = add(H, [-.15, -.075, .075]), d = unit(sub(h1, h0)); k.at(...h0, () => k.lathe([[0, -.022], [.016, -.016], [.023, 0], [.016, .016], [0, .022]], { m, n: 8 })); put(k, h0, d, () => k.lathe([[.012, 0], [.014, .035], [.024, .045], [.026, .05], [.026, .165], [.023, .17]], { m, n: 12, hi: [3] })); put(k, add(h1, d, -.065), d, () => { k.lathe([[.02, 0], [.029, .004], [.029, .056], [.025, .062], [0, .063]], { m: steel, n: 12, hi: [2] }); k.one(() => ring(8, a => k.at(Math.sin(a) * .029, .03, Math.cos(a) * .029, () => brick(k, .007, .046, .006, { m: steel }), [0, a, 0]))) })
}

// ================================================================ the crew
/** Draws fn with other slots: for a man on a vehicle whose cloth, skin and leather have other slots than those of a soldier. map: { metal: 'frame', ... }, from the slot of the soldier to that of the vehicle. */
export const inSlots = (k, map, fn) => { const own = Object.hasOwn(k, 'tri'), was = k.tri, to = SLOTS.map(m => SLOTS.indexOf(map[m] ?? m)); k.tri = function (...a) { const s = this.s; this.s = to[s]; try { return was.apply(this, a) } finally { this.s = s } }; try { fn() } finally { if (own) k.tri = was; else delete k.tri } }
/** A place in centimetres for a thing that lies or hangs beside a man: at in metres, rot its turn. For gear() of figure(). */
export const beside = (k, at, rot, fn) => k.at(...at, () => fn(k), rot, .01)
/**
 * What a German of the later war wears at his weapon: tunic() of de-dress.js, the face of a tired man, helmet, belt and straps. Give it to figure() with a posture.
 * year, rank, rolled, coat: the blouse. boots: 'gaiters' or 'boots'. who, beard, tired, moustache: his face. dress(k, H): what is on the helmet. ammo: 'mg' (the box of the gunner and the pistol), 'pistol', 'rifle' or null. hung: false leaves out what hangs on the belt behind: bread bag, bottle, mask and spade.
 */
export const landser = ({ year = 43, rank = 0, rolled = false, coat = {}, boots = 'gaiters', web = 'panel', who = 'a', beard = .6, tired = 1, moustache = false, hair = 'frame', helmet: H = {}, cap = false, dress, ammo = 'pistol', straps = true, sling = false, hung = {}, more = {}, ...posture }) => {
  const at = (k, S, s, fn, { y = BELT, off = .6, swing = 0, turn = 0 } = {}) => hang(k, S, y, around(S, BELT, s), () => k.at(0, 0, 0, () => fn(k), [swing, 0, 0]), { off, turn }), G = { bag: true, bottle: true, tin: true, spade: true, ...hung }
  return {
    coat: tunic({ year, rank, rolled, piping: 'trim', pipeLight: true, ...coat }), trousers: boots === 'boots' ? trousers({ m: 'main', to: .94, fat: .02, wear: wraps.jackboots({ m: 'metal', y: .92 }), boots: { m: 'metal', cap: false, laces: false } }) : trousers({ m: 'main', to: 1.5, fat: .02, wear: wraps.anklets({ m: web, strap: 'metal' }), boots: { m: 'metal', cap: false } }),
    head: k => { tiredFace(k, { who, beard, tired, moustache, hair }); cap ? cap43(k, { m: 'main' }) : helmets.stahlhelm(k, { m: 'panel', dress, ...H }) },
    belt(k, S) {
      koppel(k, S); if (ammo === 'mg') at(k, S, -.17, gunnersBox, { swing: -.3 }); if (ammo === 'mg' || ammo === 'pistol') at(k, S, .16, pistolHolster, { swing: -.3 }); if (ammo === 'rifle') riflePouch(k, S)
      if (hung) { if (G.bag) at(k, S, -.4, brotbeutel, { y: BELT - .06, swing: G.swing ?? 0 }); if (G.bottle) at(k, S, -.31, k => feldflasche(k), { y: BELT - .2, off: G.bag ? 3.4 : .6, swing: G.swing ?? 0 }); if (G.tin) at(k, S, .37, k => k.at(-9, 0, 0, () => maskTin(k), [0, .1, .8]), { y: BELT + .1, off: 1.2 }); if (G.spade) at(k, S, .275, k => shortSpade(k, { bayonet: ammo === 'rifle' }), { swing: G.swing ?? 0 }) }
      more.belt?.(k, S)
    },
    chest(k, S) { if (straps) yStraps(k, S); if (sling) maskStrap(k, S); more.chest?.(k, S) }, back: more.back, ...posture,
  }
}
/** The steel box for three 8 cm bombs, standing upright: pressed in a cross. */
export const bombCase = (k, { m = 'trim' } = {}) => { k.at(0, .2, 0, () => { box(k, .33, .4, .12, { m, b: .012 }); for (const s of [1, -1]) for (const a of [.66, -.66]) k.at(0, 0, s * .061, () => box(k, .018, .4, .008, { m, b: .002 }), [0, 0, a]) }); pipe(k, [[-.06, .4, 0], [-.055, .43, 0], [.055, .43, 0], [.06, .4, 0]], .008, 'metal', 6) }

// The 8 cm mortar of 1934 on its square plate with the handle behind: a long smooth tube with two rings at the muzzle, a cross slide with a fluted wheel, a slanted fat handle between two thin legs on saucers. The gunner in the field cap kneels at the sight on its left, the loader in the helmet lets a red-brown bomb into the tube from the right.
models['de-grw-34-81mm'] = {
  family: 'de-grw-34', real: true,
  paint: { main: '#767b69', panel: '#626652', trim: '#bd9f5e', frame: '#7a4230', metal: '#38393b', rubber: '#8a7d6c', glow: '#fff0c4', accent: '#d9a986', ink: '#15120f', glass: '#d6e4df' },
  paints: { dak: { main: '#a99a6b', panel: '#8d8358', trim: '#c4a873', rubber: '#b39c69' } },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = GRW, g = rig.add('main', tur, k => real(k, () => grw34(spare(k))))
    rig.add('turret', tur, k => real(k, () => figure(k, landser({
      who: 'b', beard: .8, cap: true, boots: 'boots', straps: false,
      hung: { spade: false }, at: [.46, .285, -.44], turn: -.42, tip: .2, lean: 1.12, twist: -.05, look: .32, nod: -.05, side: -.1,
      legs: [{ at: [.7, .106, .14], knee: [.5, .9, .3], toe: [.05, -.05, 1] }, { down: [.05, 1], shin: [.25, -1], dug: true }],
      arms: [{ at: add(W.sight, [.05, .03, .0]), bar: [0, 1, 0], elbow: [.7, -1, 0], r: 1.6 }, { at: [.113, .42, .247], bar: [-.29, .48, -.38], elbow: [-.2, -1, -.2], r: 1.2 }],
    }))))
    const B = add(W.muzzle, W.way, .13)
    rig.add('body', tur, k => real(k, () => {
      figure(k, landser({
        who: 'd', beard: .5, rank: 1, dress: helmetBand,
        at: [-.45, .475, -.19], turn: .78, tip: .12, lean: .26, twist: 0, look: .2, nod: .02,
        legs: [{ at: [-.43, .106, .21], knee: [0, .9, .6], toe: [.12, -.05, 1] }, { down: [-.3, 1], shin: [-.45, -1], dug: true }],
        arms: [{ at: add(B, W.way, .03), bar: W.way, elbow: [.3, -1, .3], r: 3.6 }, { at: add(B, W.way, -.02), bar: W.way, elbow: [-.8, -.8, 0], r: 3.2 }],
      }))
      put(k, B, W.way, () => mortarBomb(k))
      k.at(-.95, 0, .22, () => openCase(k, .42, .12, .36, { m: 'trim', inner: 'metal', lid: 1.95, inside: (q, y) => { for (const x of [-.12, 0, .12]) q.at(x, y + .042, 0, () => mortarBomb(q), [PI / 2, 0, 0]); q.at(0, .12, -.18, () => q.at(-.06, -.003, .2, () => brick(q, .17, .003, .12, { m: 'glass' })), [-1.95, 0, 0]) } }), [0, .5, 0])
      k.at(-1.2, 0, -.24, () => bombCase(k), [0, 1.0, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
