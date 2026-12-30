// What the Protoss send on foot (StarCraft II): tall warriors on three-jointed legs, and machines of bent gold shells around blue light.
import { rect, oval, both, scaled, inset } from '../shape.js'
import { lerp, sub, dot, cross, unit, skin, blade, inlay, ball, fin, CUTS } from '../forms.js'
import { trooper, walk, afloat } from '../frames.js'
import { form, hide, cover, on, taper } from '../beasts.js'

export const models = {}
const PI = Math.PI
const GOLD = { main: '#d8a546', frame: '#6d4a26', trim: '#f0cf7c', panel: '#1f6fd6', metal: '#8f8d97', rubber: '#3b2c22', glow: '#7feaff', accent: '#fff3cf', ink: '#130e0a', glass: '#49b8f2' }
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, 0, 0])
/** Turns a plate to the outer side: x goes down, z stays forward, the thickness goes out. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** Rings of an oval that stand on each other: [y, half width, half depth, z, worn]. */
const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 12), 1, 1, 0, z), hi })), { soft: true, ...o })
/** An oval jewel in a rim, facing up. */
const gem = (k, w, l, { m = 'glow', rim = 'frame', e = .2, h = .16 } = {}) => { k.loft([{ y: -.15, p: oval(w + e, l + e, 14) }, { y: h * .7, p: oval(w + e, l + e, 14) }, { y: h, p: oval(w + e * .5, l + e * .5, 14), hi: true }], { m: rim }); k.loft([{ y: h * .5, p: oval(w, l, 14) }, { y: h + .1, p: oval(w * .62, l * .66, 14) }], { m, soft: true }) }
/** A plate with a field let into it: outline p, facing up. */
const field = (k, p, h, d, { rim = 'main', m = 'panel', b = .1 } = {}) => { k.plate(p, h, { m: rim, b }); k.at(0, h - .02, 0, () => k.plate(inset(p, d), .07, { m, b: .03 })) }
/** Where an arm goes: elbow and hand from the waist. The hand, and what comes out of it, looks along the forearm. */
const pose = (elbow, hand, more = {}) => { const d = hand.map((x, i) => x - elbow[i]), l = Math.hypot(...d); return { at: hand, rot: [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), more.roll ?? 0], swing: .16, ...more } }

// ---------------------------------------------------------------- what every Protoss warrior has
/** The long face without a mouth: a high skull that runs back, deep eyes, a pointed chin. up: how far it looks up. */
const face = (k, { m = 'metal', eye = 'glow', skull = true } = {}) => {
  hide(k, form([[0, -1.0, 1.25, .2, .3, .14], [0, -.35, 1.3, .42, .7, .24], [0, .45, 1.15, .7, 1.1, .3], [0, 1.15, .8, .9, 1.1, .5], [0, 1.85, .0, .92, .9, .7], [0, 2.1, -.95, .7, .7, .66], [0, 2.0, -1.8, .3, .3, .3]]), { m, n: 14 })
  if (skull) k.one(() => { for (const x of [-.36, 0, .36]) k.tube([[x * .8, 1.05, 1.36 - Math.abs(x) * .2], [x, 1.75, .82 - Math.abs(x) * .2], [x * .9, 2.3, .1]], .05, { m: 'rubber', n: 4, step: 3 }) })
  k.mirror(() => {
    blade(k, [[.08, .42, 1.46, .12, .16], [.46, .72, 1.28, .2, .22], [.92, .98, .7, .1, .14]], { m, ref: [0, 1, 0], seg: 3 })
    k.at(.4, .28, 1.32, () => k.loft([{ y: 0, p: [[-.32, .1], [.0, -.16], [.4, -.1], [.12, .2]] }, { y: .2, p: [[-.28, .09], [.0, -.12], [.35, -.08], [.1, .16]] }], { m: eye }), [PI / 2, .42, 0])
  })
}
/** The foot: a long instep from the raised heel down to two great toes with claws. h: how high the heel is. */
const paw = (k, h, { m = 'main', claw = 'trim', w = 1, l = 1, cuff = true, toes = [-.34, .34] } = {}) => {
  hide(k, form([[0, .55, -.1, .7 * w, .55, .6], [0, -.1, -.1, .85 * w, .8, .75], [0, -h * .5, .35, .84 * w, .75, .62], [0, -h + .62, 1.0 * l, 1.05 * w, .55, .5], [0, -h + .42, 1.5 * l, .9 * w, .3, .3]]), { m, n: 12 })
  if (cuff) k.at(0, -h * .32, .16, () => stack(k, [[-.42, 1.05 * w, 1.0, .16], [.1, 1.1 * w, 1.02, 0], [.42, .95 * w, .9, -.05, true]], { m, soft: false, n: 10 }), [-.5, 0, 0])
  for (const t of toes) k.at(Math.sin(t) * 1.3 * w, -h, .8 * l, () => {
    hide(k, form([[0, .62, -.1, .44 * w, .34, .5], [0, .66, .5, .52 * w, .34, .6], [0, .48, 1.0, .5 * w, .3, .46]]), { m, n: 10 })
    skin(k, [[[-.52 * w, .02, .95], [-.46 * w, .62, .85], [0, .92, .75], [.46 * w, .62, .85], [.52 * w, .02, .95]], [[-.02, 0, 2.05], [-.02, .02, 2.04], [0, .04, 2.03], [.02, .02, 2.04], [.02, 0, 2.05]]], { m: claw, hi: [1, 2] })
  }, [0, t, 0])
}
/** A fist of four thick fingers. */
const knuckles = (k, { m = 'metal', s = 1.1 } = {}) => k.at(0, 0, 0, () => {
  k.at(.1, 0, -.05, () => k.box(1.05, 1.15, 1.05, { m, b: .2 }))
  for (const y of [-.36, .12, .56]) k.at(-.02, y, .5, () => k.box(1.15, .42, .5, { m, b: .14 }))
  k.at(-.62, .1, .1, () => k.box(.4, .5, .85, { m, b: .13 }), [0, .3, 0])
}, [0, 0, 0], s)
/** An open hand that hangs along +Z: two broad fingers and a thumb on each side. */
const palm = (k, { m = 'metal', s = 1, spread = .22, curl = .5 } = {}) => k.at(0, 0, 0, () => {
  k.at(.05, 0, -.05, () => k.box(.66, 1.3, 1.15, { m, b: .2 }))
  for (const [y, z, t, l] of [[.36, .5, spread, 1], [-.34, .5, -spread, 1], [.72, -.1, .8, .7], [-.72, -.1, -.8, .7]]) k.at(0, y, z, () => taper(k, [[0, 0, -.1, .3], [-.1, 0, .6 * l, .27], [-.1 - curl * .5, 0, 1.15 * l, .2], [-.1 - curl, 0, 1.6 * l, .05]], { m, n: 7, seg: 2 }), [-t, 0, 0])
}, [0, 0, 0], s)
/** The cords that hang from the back of the head: a thick braid with rings. */
const braid = (k, pts, r, { m = 'metal', ring = 'main', n = 4, tip = 'trim' } = {}) => {
  const S = blade(k, pts.map(([x, y, z], i) => { const q = r * (1 - .3 * i / (pts.length - 1)); return [x, y, z, q, q] }), { cut: CUTS.round, m })
  for (let i = 0; i < n; i++) { const u = (i + .6) / n * S.n; skin(k, [u - .09, u + .09].map(v => CUTS.round.map(([a, b]) => S(v, a * 1.22, b * 1.22))), { m: ring }) }
  const [x, y, z] = pts[pts.length - 1]; if (tip) blade(k, [[x, y + .2, z, r * .85, r * .85], [x, y - .7, z - .05, r * 1.05, r * 1.05], [x, y - 1.7, z + .15, .03, .03]], { m: tip })
}

/** Cloth: rows of points from the top down, every row with as many. m: its outer side (away from the middle of the body), back: its inner side, hem: the last strip of it. */
const cloth = (k, rows, { m = 'panel', back = m, hem, hems = 1, side: edge, th = .13, seg = 3 } = {}) => {
  const R = [], F = (l, t) => { const i = Math.min(l.length - 2, Math.floor(t)), f = t - i, g = (a, b, c, d) => .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3), w = j => l[Math.max(0, Math.min(l.length - 1, i + j))]; return [0, 1, 2].map(q => g(w(-1)[q], w(0)[q], w(1)[q], w(2)[q])) }
  const N = (rows.length - 1) * seg, M = (rows[0].length - 1) * seg, C = Array.from({ length: M + 1 }, (_, j) => rows.map(r => F(r, j / seg)))
  for (let i = 0; i <= N; i++) R.push(C.map(c => F(c, i / seg)))
  const nr = R.map((r, i) => r.map((_, j) => unit(cross(sub(r[Math.min(M, j + 1)], r[Math.max(0, j - 1)]), sub(R[Math.min(N, i + 1)][j], R[Math.max(0, i - 1)][j]))))), mid = R[N >> 1][M >> 1], n0 = nr[N >> 1][M >> 1], s = mid[0] * n0[0] + mid[2] * n0[2] < 0 ? -1 : 1
  const at = (i, j, d) => R[i][j].map((x, q) => x + nr[i][j][q] * s * d), put = (P, V) => { if (dot(cross(sub(P[2], P[0]), sub(P[3], P[1])), V[0]) < 0) { P.reverse(); V.reverse() } k.quad(...P, V) }
  for (const [d, mat] of [[th / 2, m], [-th / 2, back]]) for (const [test, q] of [[(i, j) => !(hem && i >= N - hems) && !(edge && (j < 1 || j >= M - 1)), mat], ...(hem || edge ? [[(i, j) => (hem && i >= N - hems) || (edge && (j < 1 || j >= M - 1)), d > 0 || back === m ? hem ?? edge : mat]] : [])]) {
    k.loft([{ y: 0, p: [[0, 0]] }], { m: q, top: false, low: false })
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) if (test(i, j)) { const e = Math.sign(d) * s; put([at(i, j, d), at(i + 1, j, d), at(i + 1, j + 1, d), at(i, j + 1, d)], [nr[i][j], nr[i + 1][j], nr[i + 1][j + 1], nr[i][j + 1]].map(v => v.map(x => x * e))) }
  }
  // the rim that closes it
  k.loft([{ y: 0, p: [[0, 0]] }], { m: edge ?? hem ?? m, top: false, low: false })
  const ring = [...Array.from({ length: M }, (_, j) => [0, j]), ...Array.from({ length: N }, (_, i) => [i, M]), ...Array.from({ length: M }, (_, j) => [N, M - j]), ...Array.from({ length: N }, (_, i) => [N - i, 0])]
  ring.forEach(([i, j], q) => { const [a, b] = ring[(q + 1) % ring.length], P = [at(i, j, th / 2), at(a, b, th / 2), at(a, b, -th / 2), at(i, j, -th / 2)], n = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))), V = n.map(x => (dot(n, sub(R[i][j], mid)) < 0 ? -x : x)); put(P, [V, V, V, V]) })
}

// ---------------------------------------------------------------- Zealot: a broad golden warrior with horns that rise from his chest, great shoulder shells, and a blade of blue fire at each wrist
const zealot = {
  bones: { scale: .322, hip: [1.45, 7.3], a: 2.95, b: 2.8, h: 2.15, foot: [2.1, .45, -2.0], waist: 7.65, neck: 3.25, headZ: .55, shoulder: [2.75, 2.75, 0], arm: [2.3, 2.4], chest: .1, bow: .1, stride: 6.4, lift: .9, toe: 3.2 },
  thigh(k, a) {
    stack(k, [[-a - .1, .74, .8], [-a * .6, 1.1, 1.15, .05], [-.1, 1.28, 1.36, .05], [.55, 1.0, 1.1]], { m: 'main' })
    // the hip plate with a line of light
    k.at(.62, .1, .1, () => { const S = blade(k, [[-.1, .95, 0, .5, .2], [.42, .5, 0, 1.0, .3], [.6, -.5, .05, 1.0, .3], [.42, -1.5, .1, .4, .2]], { ref: [0, 0, 1], m: 'main' }); inlay(k, S, { u: [.8, 2.5], w: .3, m: 'glow' }) })
  },
  shin(k, b) {
    stack(k, [[-b, .7, .75], [-b * .5, .84, .95, -.05], [0, .78, .85]], { m: 'main' })
    k.mirror(() => k.at(.86, 0, -.1, () => { k.lathe([[.58, -.3], [.62, .1], [.5, .22]], { axis: 'x', n: 14, m: 'main', hi: [1] }); k.lathe([[.42, .2], [.36, .3], [0, .3]], { axis: 'x', n: 12, m: 'frame' }) }))
    // the great knee
    front(k, 0, .75, .95, () => { const p = both([[0, -.85], [.72, -.35], [.98, .5], [.86, 1.4], [.4, 2.0], [0, 2.1]]); field(k, p, .4, .26); k.at(0, .42, .62, () => gem(k, .3, .58, { m: 'trim', rim: 'main', e: .12, h: .14 })) }, -.12)
    k.mirror(() => front(k, .34, -b * .62, .74, () => k.box(.2, .16, 1.3, { m: 'glow', b: .04 }), .04))
  },
  boot(k, h) { paw(k, h); k.mirror(() => k.at(.98, -.05, -.1, () => { k.lathe([[.5, -.3], [.54, .1], [.44, .2]], { axis: 'x', n: 14, m: 'main', hi: [1] }); k.lathe([[.36, .18], [.3, .27], [0, .27]], { axis: 'x', n: 12, m: 'frame' }) })) },
  pelvis(k) {
    stack(k, [[-1.0, 1.0, .9], [-.4, 1.6, 1.25], [.4, 1.45, 1.1]], { m: 'frame', n: 10 })
    k.mirror(() => blade(k, [[.35, .3, 1.05, .3, .28], [1.2, .35, .9, .42, .32], [1.75, .1, 0, .42, .32], [1.3, .2, -1.0, .36, .28]], { m: 'main', up: [0, 1, 0] }))
    // the shield in front
    front(k, 0, .45, 1.3, () => { const p = both([[.5, -.35], [.88, .3], [.7, 1.4], [.3, 2.2], [0, 2.4]]); field(k, p, .36, .2); k.at(0, .38, .5, () => gem(k, .32, .5, { m: 'trim', rim: 'main', e: .1, h: .14 })) }, -.1)
  },
  torso(k) {
    stack(k, [[-.1, 1.15, .95], [.7, 1.1, .92], [1.4, 1.6, 1.15]], { m: 'main', n: 10, soft: false })
    for (const y of [.25, .75]) front(k, 0, y, .86, () => k.plate(both([[.72, -.28], [.8, .0], [0, .34]]), .22, { m: 'trim', b: .07 }), -.04)
    // the chest: a wide plate that slopes to the neck
    const p = both([[1.3, -1.55], [2.35, -1.15], [2.65, .1], [2.0, 1.1], [.9, 1.55]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: 1.1, p: s(.66) }, { y: 1.7, p: s(.94, .05) }, { y: 2.5, p: s(1, .05) }, { y: 3.05, p: s(.82, -.05) }, { y: 3.3, p: s(.62, -.1), hi: true }], { m: 'main' })
    k.mirror(() => front(k, 1.12, 2.62, 1.42, () => k.plate([[-1.0, -.2], [.9, -.35], [1.15, .3], [.6, 1.1], [-.6, 1.25], [-1.0, .7]], .3, { m: 'main', b: .1 }), -.04))
    // the blue collar and the jewel under it
    k.at(0, 3.05, .42, () => k.lathe([[1.3, -.5], [1.72, -.2], [1.62, .22], [1.2, .42], [1.05, .2]], { n: 18, m: 'panel', hi: [2] }), [.42, 0, 0])
    front(k, 0, 2.35, 1.75, () => { const q = both([[0, -.75], [.78, .1], [0, 1.25]]); field(k, q, .34, .24, { rim: 'trim' }); k.at(0, .36, .16, () => k.plate(scaled(both([[0, -.36], [.32, 0], [0, .46]]), 1), .1, { m: 'glow', b: .03 })) }, -.06)
    // the horns: up from the chest, over the shoulder
    k.mirror(() => { const H = blade(k, [[1.15, 2.1, 1.5, .4, .3], [1.75, 3.2, 1.5, .5, .42], [2.4, 4.5, .9, .5, .44], [2.85, 5.5, -.1, .42, .36], [3.05, 6.2, -1.2, .03, .05]], { ref: [1, 0, .3], seg: 5 }); inlay(k, H, { u: [1.1, 3.4], w: .34, m: 'glow', h: .06, low: true }); inlay(k, H, { u: [1.1, 3.4], w: .34, m: 'glow', h: .06 }) })
  },
  back(k) {
    k.at(0, 2.0, -1.6, () => k.at(0, 0, 0, () => field(k, both([[0, -1.5], [1.1, -.9], [1.2, .4], [.5, 1.5]]), .4, .28), [-PI / 2, 0, 0]))
    braid(k, [[0, 4.4, -1.5], [.2, 3.6, -2.7], [.5, 1.6, -3.1], [.8, -.8, -2.7], [1.1, -2.6, -2.5]], .5)
  },
  head(k) {
    k.at(0, .35, -.15, () => {
      face(k)
      // the band around his skull: low over the eyes, up at the sides to a point behind
      k.mirror(() => { blade(k, [[.0, .86, 1.5, .2, .2], [.62, 1.12, 1.2, .26, .2], [1.06, 1.65, .45, .34, .22], [.86, 2.5, -.3, .4, .24], [.0, 3.5, -.75, .1, .16]], { m: 'main', ref: [0, 1, .4], seg: 5 }); blade(k, [[1.1, 1.8, .3, .4, .22], [1.12, .95, .35, .4, .2], [.72, .1, .75, .24, .16], [.4, -.6, 1.15, .1, .1]], { m: 'main', ref: [0, 0, 1] }); blade(k, [[.9, 2.2, -.3, .5, .2], [.86, 1.9, -1.3, .5, .2], [.5, 1.9, -2.1, .3, .16]], { m: 'main', ref: [0, 1, 0] }) })
      k.at(0, 2.75, -.75, () => gem(k, .26, .5, { e: .16 }), [PI / 2 - .75, 0, 0])
      k.at(0, -.75, 1.3, () => k.loft([{ y: -.65, p: oval(.16, .18, 8) }, { y: -.1, p: oval(.34, .3, 8) }, { y: .2, p: oval(.27, .26, 8), hi: true }], { m: 'main' }))
    }, [-.22, 0, 0], 1.05)
  },
  pad(k) {
    // a shell that falls over the arm, blue, with a jewel, on a wider golden one
    blade(k, [[-1.2, .75, 0, 1.2, .34], [.3, 1.0, 0, 1.75, .4], [1.5, .35, 0, 1.75, .4], [2.1, -.9, 0, 1.2, .3]], { m: 'main', ref: [0, 0, -1], cut: CUTS.bar })
    const S = blade(k, [[-.7, 1.15, 0, 1.0, .3], [.4, 1.35, 0, 1.4, .36], [1.5, .75, 0, 1.36, .36], [2.1, -.25, 0, .8, .26]], { m: 'panel', ref: [0, 0, -1] })
    k.at(...S(1.7, 0, .9, 0), () => gem(k, .5, .74, { rim: 'trim' }), [0, 0, -.62])
    for (const z of [-1, 1]) blade(k, [[.4, 1.5, z * 1.3, .3, .2], [1.6, 1.15, z * 1.25, .34, .22], [2.7, 1.5, z, .03, .05]], { m: 'trim', ref: [0, 0, 1] })
  },
  upper(k, a) { stack(k, [[-a, .78, .82], [-a * .5, .95, 1.0], [.1, .8, .85]], { m: 'main' }); stack(k, [[-a * .62, 1.0, 1.05], [-a * .4, 1.04, 1.08]], { m: 'frame' }) },
  fore(k, b) {
    // the gauntlet: it swells to the wrist, with a plate that stands over the elbow
    stack(k, [[-b + .1, 1.05, 1.1], [-b * .6, 1.12, 1.16], [-b * .1, .82, .86], [.3, .6, .66, 0, true]], { m: 'main', n: 8, soft: false })
    front(k, 0, 1.0, .86, () => { field(k, both([[.2, -.7], [.78, .1], [1.0, 2.4], [.42, 3.4]]), .42, .26, { m: 'frame' }); for (const z of [.7, 2.1]) k.at(0, .42, z, () => gem(k, .32, .4, { rim: 'trim', e: .12 })) }, -.05)
  },
  hand: knuckles,
}
/** A blade of light out of the wrist: a white core in blue fire. */
const psi = k => {
  skin(k, [[1.0, .16, .5], [2.2, .2, .72], [4.6, .12, .46], [7.2, .02, .03]].map(([z, w, h]) => [[-w, 0, z], [0, h, z - .3], [w, 0, z], [0, -h, z + .2]]), { m: 'glow', hi: [] })
  skin(k, [[1.0, .3, .2], [2.4, .36, .26], [4.6, .24, .16], [6.4, .02, .02]].map(([z, w, h]) => [[-w, 0, z], [0, h, z], [w, 0, z], [0, -h, z]]), { m: 'accent', hi: [] })
  k.clear(() => skin(k, [[.6, .3, .5], [1.8, .42, 1.05], [3.6, .34, .9], [6.2, .16, .45], [8.2, .02, .03]].map(([z, w, h]) => [[-w, 0, z], [0, h, z - .4], [w, 0, z], [0, -h, z + .3]]), { m: 'glass' }), { full: .4 })
}
models['sc2.protoss.zealot'] = { paint: GOLD, build: (rig, u) => trooper(rig, u, zealot, {
  right: pose([-4.1, .9, -.3], [-4.7, .0, 1.9], { draw: psi, grip: { at: [0, 0, 0], pole: [-1, -.1, -.5] }, mouth: [[0, 0, 6]] }),
  left: pose([4.1, .7, -.3], [4.9, -.8, 1.5], { draw: psi, grip: { at: [0, 0, 0], pole: [1, -.1, -.5] }, mouth: [[0, 0, 6]] }),
}) }

// ---------------------------------------------------------------- Adept: a slim warrior in a split skirt, with a high arch of gold and light over one shoulder and a long shield on the other arm
const adept = {
  bones: { scale: .318, hip: [.95, 7.6], a: 3.05, b: 2.85, h: 2.1, foot: [1.25, .7, -1.8], waist: 7.9, neck: 3.35, headZ: .3, shoulder: [1.75, 2.75, 0], arm: [2.35, 2.2], chest: .06, bow: .03, stride: 6.4, lift: .8, toe: 2.4 },
  thigh(k, a) { stack(k, [[-a, .56, .62], [-a * .5, .84, .92], [.2, .9, 1.0]], { m: 'frame' }) },
  shin(k, b) { stack(k, [[-b, .5, .58], [-b * .5, .66, .74, -.05], [.1, .6, .66]], { m: 'frame' }); front(k, 0, .5, .55, () => k.plate(both([[0, -.5], [.55, .0], [.6, .8], [.3, b * .9], [0, b]]), .36, { m: 'main', b: .12 }), -.03) },
  boot: (k, h) => paw(k, h, { w: .86, l: .9 }),
  pelvis(k) {
    stack(k, [[-1.0, 1.0, .85], [-.2, 1.4, 1.05], [.5, 1.05, .85]], { m: 'frame' })
    // the hips: broad shells that sweep round to a point in front
    k.mirror(s => {
      const H = blade(k, [[.55, .5, -1.1, .3, .2], [1.45, .35, -.7, .6, .28], [1.85, -.1, .25, .8, .32], [1.35, -.7, 1.2, .72, .3], [.72, -1.7, 1.5, .46, .22], [.45, -3.0, 1.35, .04, .06]], { m: 'main', ref: [0, 1, 0], seg: 5 }); inlay(k, H, { u: [2.7, 4.4], w: .3, m: 'frame', low: true })
      if (s < 0) { const T = blade(k, [[1.5, .0, .2, .8, .3], [1.95, -.9, .55, 1.15, .36], [2.0, -2.0, .8, .95, .32], [1.8, -2.9, 1.0, .3, .16]], { m: 'main', ref: [-.35, 0, 1] }); k.at(...T(1.2, .1, -.9, -.02), () => k.at(0, 0, 0, () => gem(k, .3, .42), [0, 0, -PI / 2 + .1])) }
    })
  },
  torso(k) {
    stack(k, [[-.3, 1.05, .85], [.6, .8, .68, .04], [1.4, 1.0, .82, .06], [2.2, 1.35, 1.0, .06], [2.85, 1.2, .8], [3.3, .55, .5, .05], [3.9, .42, .42, .1]], { m: 'frame', n: 14 })
    k.mirror(() => {
      // the breast plate in two halves
      front(k, .1, 2.75, .98, () => k.plate([[0, .15], [.55, -.35], [1.25, -.1], [1.2, .75], [.5, 1.35], [.05, .9]], .42, { m: 'main', b: .14 }), -.1)
      blade(k, [[.25, 1.55, .95, .12, .14], [.75, 1.2, .85, .2, .16], [1.0, .5, .4, .16, .12]], { m: 'main' })
    })
    front(k, 0, 2.55, 1.35, () => { const q = both([[0, -.55], [.42, .1], [0, .85]]); k.plate(q, .24, { m: 'trim', b: .07 }); k.at(0, .2, .02, () => k.plate(scaled(q, .6), .12, { m: 'glow', b: .03 })) }, -.12)
    // the collar
    k.mirror(() => blade(k, [[.4, 3.5, .7, .34, .16], [1.1, 3.35, .55, .56, .22], [1.75, 3.0, .1, .62, .24], [1.5, 3.2, -.8, .5, .2]], { m: 'main', ref: [0, 1, .6] }))
  },
  back(k) { braid(k, [[0, 4.9, -1.2], [0, 3.6, -1.5], [.1, 1.4, -1.4], [.1, -.6, -1.7]], .36, { ring: 'trim' }) },
  tail(k) {
    // half a skirt, dark, with a blue lower half, open in front and behind. It is longer in front
    const ring = (y, r, z, f = 0) => [.12, .62, 1.25, 1.95, 2.6].map((a, i) => [Math.sin(a) * r * (i ? 1 : .8) + .12, y + (i === 0 ? f : 0) + (i === 4 ? .5 : 0), Math.cos(a) * r * .92 + z])
    cloth(k, [ring(.2, 1.15, 0), ring(-1.6, 1.75, .1), ring(-3.4, 2.05, .15)], { m: 'frame', back: 'panel' })
    cloth(k, [ring(-3.3, 2.0, .15), ring(-5.0, 2.35, .15, -.3), ring(-6.6, 2.75, .2, -.5)].map(r => r.slice(0, 4)), { m: 'panel', back: 'panel', side: 'frame', hem: 'frame' })
  },
  head(k) {
    k.at(0, .55, -.1, () => {
      face(k, { skull: false })
      // a hood of gold that comes to a point over the brow, with a jewel
      const C = blade(k, [[0, .95, 1.62, .5, .26], [0, 1.7, 1.25, .95, .4], [0, 2.6, .35, 1.0, .5], [0, 2.95, -.9, .8, .44], [0, 2.6, -2.1, .2, .16]], { m: 'main', seg: 5 }); k.at(...C(.75, 0, -.9, -.02), () => { const q = both([[0, -.62], [.36, 0], [0, .62]]); k.plate(scaled(q, 1.5), .16, { m: 'trim', b: .06 }); k.at(0, .1, 0, () => k.plate(q, .16, { m: 'glow', b: .04 })) }, [.95, 0, 0])
      k.mirror(() => { blade(k, [[.55, 1.5, 1.2, .5, .24], [.98, 1.1, .6, .55, .24], [1.05, .4, .2, .5, .22], [.72, -.45, .7, .26, .16], [.4, -1.0, 1.1, .05, .08]], { m: 'main', ref: [0, 0, 1] }); blade(k, [[.95, 1.6, .3, .6, .24], [.95, 1.5, -.8, .7, .24], [.6, 1.3, -1.8, .3, .2]], { m: 'main', ref: [0, 1, 0] }) })
    }, [-.2, 0, 0], .92)
  },
  pad(k, s) {
    const S = blade(k, [[-.6, .55, .1, .8, .24], [.35, .7, .1, 1.05, .3], [1.15, .2, .1, 1.0, .3], [1.5, -.7, .1, .5, .2]], { m: 'main', ref: [0, 0, -1] })
    if (s < 0) k.at(...S(1.2, .2, .9, 0), () => { k.plate([[-.5, -.5], [.5, -.6], [.5, .75]], .16, { m: 'glow', b: .04 }) }, [0, 0, -.35])
    if (s > 0) k.at(1.7, .5, -.75, () => {
      // the shield: long, in three layers, a point at its foot
      const p = [[-1.15, -.9], [-.3, -1.5], [1.1, -1.35], [1.75, -.3], [1.75, 3.4], [1.05, 5.2], [-.2, 5.9], [-1.3, 4.6], [-1.6, 2.0]]
      outer(k, 0, 0, 0, () => k.at(0, 0, 0, () => { k.plate(p, .42, { m: 'main', b: .14, low: true }); k.at(0, .4, 0, () => k.plate(inset(p, .42), .16, { m: 'frame', b: .04 })); k.at(0, .5, 0, () => k.plate(inset(p, .6), .3, { m: 'main', b: .14 })); k.at(.1, .78, 2.0, () => k.plate([[-.75, -2.4], [.8, -2.0], [.95, 1.6], [.1, 2.4], [-.8, 1.4]], .24, { m: 'trim', b: .1 })); k.at(.1, 1.0, 2.0, () => k.plate([[-.25, -.9], [.3, -.6], [.25, .8], [-.2, .5]], .1, { m: 'glow', b: .03 })) }, [0, PI / 2, 0]), .1)
    }, [0, -.95, .3])
  },
  upper(k, a) { stack(k, [[-a, .44, .48], [-a * .4, .56, .6], [.1, .52, .56]], { m: 'frame' }) },
  fore(k, b) { stack(k, [[-b, .5, .54], [0, .46, .5]], { m: 'frame' }); stack(k, [[-b + .1, .72, .76], [-b * .5, .8, .86], [-b * .1, .62, .66], [.25, .4, .7, .1, true]], { m: 'main', n: 8, soft: false }); front(k, 0, .1, .7, () => { const q = both([[0, -.6], [.5, .3], [.42, 1.3], [0, 1.8]]); k.plate(q, .28, { m: 'main', b: .1 }); k.at(0, .26, .1, () => k.plate(scaled(q, .52, .6), .1, { m: 'glow', b: .03 })) }, 0) },
  hand: k => palm(k, { s: .78 }),
}
/** The arch over her right shoulder: a horseshoe of gold, lit inside, with a floating disc in it that throws the glaive. */
const arch = k => k.at(-2.75, 4.75, -.75, () => {
  const A = (r, o) => Array.from({ length: 8 }, (_, i) => { const a = lerp(-2.35, 1.75, i / 7), e = i === 0 ? .7 : 1; return [Math.sin(a) * r * .92, Math.cos(a) * r * 1.18, 0, ...o.map(x => x * e)] })
  const G = blade(k, A(2.1, [.62, .5]), { m: 'main', ref: [0, 0, 1], cut: CUTS.bar, seg: 5 })
  blade(k, A(1.55, [.42, .16]), { m: 'glow', ref: [0, 0, 1], cut: CUTS.bar, seg: 5 })
  for (const u of [2.6, 3.9]) for (const e of [1, -1]) k.at(...G(u, e * .98, 0), () => k.at(0, 0, 0, () => k.plate([[0, -.34], [.26, 0], [0, .34], [-.26, 0]], .12, { m: 'glow', b: .03 }), [e * PI / 2, 0, 0]))
  // the block it stands on
  k.at(.9, -2.35, 0, () => k.loft([{ y: -.6, p: rect(1.7, 1.0, .25) }, { y: .1, p: rect(2.3, 1.3, .3) }, { y: .5, p: rect(2.1, 1.1, .3), hi: true }], { m: 'main' }), [0, 0, .2])
  k.at(-.05, -.1, .1, () => { for (const e of [0, PI]) k.at(0, 0, 0, () => { k.lathe([[.95, 0], [.95, .16], [.8, .28], [.6, .28]], { axis: 'z', n: 10, m: 'main', hi: [1] }); k.lathe([[.62, .24], [.4, .24]], { axis: 'z', n: 10, m: 'glow' }); k.lathe([[.42, .2], [.36, .34], [.2, .36]], { axis: 'z', n: 10, m: 'main' }); k.lathe([[.22, .32], [0, .4]], { axis: 'z', n: 10, m: 'glow' }) }, [0, e, 0]) })
}, [0, -.22, .06])
models['sc2.protoss.adept'] = { paint: { ...GOLD, frame: '#3d3b4b', metal: '#d3cfdc', panel: '#2f7fe0', rubber: '#2b2a35' }, build(rig, u) {
  const t = trooper(rig, u, adept, { right: pose([-2.75, .7, -.1], [-2.75, -1.35, .85], { grip: { at: [0, 0, 0], pole: [-1, 0, -.6] } }), left: pose([2.7, .75, -.3], [2.9, -1.2, .7], { grip: { at: [0, 0, 0], pole: [1, 0, -.6] } }) })
  rig.main = { group: t.p.wear('main', t.p.chest, 1, arch), move: {}, mouth: [[-2.75, 4.7, .4]] }
  return t
} }

// ---------------------------------------------------------------- High Templar: he floats, feet hanging, between two pairs of great curved shoulder wings, in long blue strips of cloth and a cape
const mystic = {
  bones: { scale: .33, hip: [1.0, 6.9], a: 2.7, b: 2.6, h: 2.0, foot: [1.2, .3, -.6], waist: 7.2, neck: 3.3, headZ: .45, shoulder: [2.05, 2.7, 0], arm: [2.4, 2.3], chest: .05, bow: .04, fly: true, float: 2.4, stride: 6, lift: .6, toe: 2.4 },
  thigh(k, a) { stack(k, [[-a, .6, .66], [-a * .5, .9, .98], [.3, .95, 1.05]], { m: 'metal' }) },
  shin(k, b) { stack(k, [[-b, .62, .7, .05], [-b * .55, .84, .92, -.12], [.1, .64, .7]], { m: 'metal' }); stack(k, [[-b - .1, 1.0, 1.05], [-b * .62, .98, 1.02], [-b * .5, .84, .9, 0, true]], { m: 'main', n: 10, soft: false }) },
  boot: (k, h) => paw(k, h, { w: .92, l: .9 }),
  pelvis(k) {
    stack(k, [[-.9, 1.0, .85], [-.2, 1.4, 1.05], [.5, 1.15, .9]], { m: 'metal' })
    front(k, 0, .75, .86, () => { const p = both([[1.05, -.4], [1.2, .2], [.75, 1.3], [0, 1.85]]); k.plate(p, .5, { m: 'main', b: .16 }); k.at(0, .46, 0, () => k.plate(scaled(p, .6, .6, 0, .12), .14, { m: 'trim', b: .06 })) }, -.08)
    k.mirror(() => blade(k, [[.9, .35, .95, .3, .22], [1.5, .3, .2, .36, .26], [1.1, .3, -.9, .3, .22]], { m: 'main', ref: [0, 1, 0] }))
    const mid = [[.1, .55, 1.3], [-1.6, .6, 1.75], [-3.4, .62, 1.75], [-5.0, .64, 1.6]].map(([y, w, z]) => [-w, 0, w].map(x => [x, y, z - Math.abs(x) * .1])); cloth(k, mid, { m: 'panel' })
    front(k, 0, -4.35, 1.68, () => gem(k, .32, .32, { m: 'trim', rim: 'main', e: .14 }), .08)
  },
  torso(k) {
    stack(k, [[-.3, 1.15, .9], [.6, .95, .78], [1.4, 1.2, .9]], { m: 'metal' })
    const p = both([[1.0, -1.35], [1.8, -.9], [2.05, .1], [1.5, 1.0], [.6, 1.4]]), z = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .7, p: z(.5, .1) }, { y: 1.5, p: z(.88, .05) }, { y: 2.5, p: z(1) }, { y: 3.1, p: z(.74, -.05) }, { y: 3.4, p: z(.5, -.05), hi: true }], { m: 'main' })
    // blue glass in the chest
    front(k, 0, 2.35, 1.4, () => { const q = both([[.3, -.75], [.52, -.2], [.4, .65], [0, 1.05]]); k.plate(scaled(q, 1.35, 1.25, 0, -.02), .2, { m: 'trim', b: .07 }); k.at(0, .16, 0, () => k.plate(q, .16, { m: 'glow', b: .05 })); k.mirror(() => k.at(.98, -.08, -.05, () => { k.plate(oval(.32, .66, 10), .2, { m: 'trim', b: .06 }); k.at(0, .16, 0, () => k.plate(oval(.17, .48, 10), .14, { m: 'glow', b: .04 })) }, [0, 0, -.28])) }, -.1)
    // two long strips from the shoulders
    k.mirror(() => { cloth(k, [[2.9, 1.5, .4], [1.0, 1.7, .5], [-1.6, 1.75, .52], [-4.4, 1.8, .56]].map(([y, z, w], i) => [-1, 0, 1].map(e => [1.55 + i * .14 + e * w, y, z - (e > 0 ? .25 : 0)])), { m: 'panel' }); front(k, 1.98, -3.85, 1.84, () => gem(k, .32, .32, { m: 'trim', rim: 'main', e: .14 }), .04) })
  },
  back(k) {
    braid(k, [[0, 4.6, -1.5], [.1, 3.4, -2.1], [.1, 1.2, -2.0], [0, -.8, -1.9]], .42)
    cloth(k, [[2.9, 1.5, -1.35, .4], [.8, 1.9, -1.75, .35], [-2.2, 2.35, -2.3, .4], [-5.6, 2.9, -2.9, .5]].map(([y, w, z, c]) => [-1, -.5, 0, .5, 1].map(e => [e * w, y - Math.abs(e) * .2, z + Math.abs(e) * c])), { m: 'panel', hem: 'main', side: 'main' })
    // golden branches on the cape
    k.mirror(() => { for (const [x, X, l] of [[.4, .75, 2.6], [1.25, 1.75, 3.3], [2.1, 2.25, 2.4]]) k.tube([[x * 1.05, -5.0, -2.98 + x * .16], [X * .9, -5 + l * .5, -2.72 + X * .15], [x * .72, -5 + l, -2.35 + x * .15]], .1, { m: 'main', n: 5, step: 5 }) })
  },
  head(k) {
    k.at(0, .45, -.1, () => {
      face(k)
      k.mirror(() => { blade(k, [[.0, .8, 1.5, .26, .22], [.6, 1.0, 1.28, .3, .22], [1.02, 1.5, .55, .34, .22], [.82, 2.5, -.1, .36, .22], [.0, 3.5, -.5, .08, .14]], { m: 'main', ref: [0, 1, .4], seg: 5 }); blade(k, [[1.02, 1.7, .4, .36, .2], [1.0, .75, .6, .42, .2], [.66, -.2, .95, .28, .16], [.34, -.8, 1.2, .1, .1]], { m: 'main', ref: [0, 0, 1] }); blade(k, [[1.0, 1.2, .2, .4, .16], [1.35, 2.0, -.1, .3, .16], [1.3, 3.0, -.4, .03, .05]], { m: 'main', ref: [0, 0, 1] }) })
      front(k, 0, 1.35, 1.42, () => { const q = both([[0, -.6], [.44, 0], [0, .62]]); k.plate(scaled(q, 1.45), .24, { m: 'main', b: .08 }); k.at(0, .2, 0, () => k.plate(q, .14, { m: 'glow', b: .04 })) }, .42)
      k.at(0, -.85, 1.25, () => k.loft([{ y: -.7, p: oval(.16, .18, 8) }, { y: -.1, p: oval(.32, .3, 8) }, { y: .2, p: oval(.27, .26, 8), hi: true }], { m: 'main' }))
    }, [-.2, 0, 0], .98)
  },
  pad(k) {
    // the outer wing: low on the chest, then out and up to a point
    const W = blade(k, [[-1.0, -.7, 1.3, .5, .2], [.1, -.35, 1.15, 1.0, .3], [1.35, .35, .55, 1.2, .34], [2.5, 1.5, .0, .95, .3], [3.1, 2.7, -.3, .55, .22], [3.35, 4.0, -.6, .03, .05]], { m: 'main', up: [0, 0, 1], seg: 5 })
    inlay(k, W, { u: [.5, 3.6], w: [-.6, .56], m: 'frame', h: .05 }); inlay(k, W, { u: [2.3, 3.5], w: [.0, .5], m: 'glow', h: .12 }); inlay(k, W, { u: [.5, 3.6], w: [-.6, .56], m: 'frame', h: .05, low: true })
    // the inner wing: up beside the head, its tip bent in, lit on its inner side
    const V = blade(k, [[-.7, .5, -.7, .5, .3], [.45, 1.3, -.75, .85, .34], [1.0, 2.8, -.9, .75, .32], [.6, 4.2, -1.1, .55, .26], [-.6, 5.1, -1.2, .03, .05]], { m: 'main', up: [0, 0, 1], seg: 5 })
    inlay(k, V, { u: [1.2, 3.8], w: [.1, .82], m: 'glow', h: .06 }); inlay(k, V, { u: [1.2, 3.8], w: [.1, .82], m: 'glow', h: .06, low: true })
  },
  upper(k, a) { stack(k, [[-a, .62, .66], [-a * .45, .82, .86], [.1, .7, .74]], { m: 'metal' }) },
  fore(k, b) {
    stack(k, [[-b, .62, .66], [0, .66, .7]], { m: 'metal' }); stack(k, [[-b + .1, .86, .9], [-b * .55, .96, 1.0], [-.1, .84, .9, 0, true]], { m: 'main', n: 8, soft: false })
    front(k, 0, .7, .7, () => { const p = both([[0, -1.0], [.62, -.1], [.95, 1.2], [.8, 2.4]]); k.plate(p, .36, { m: 'main', b: .1 }); k.at(0, .34, 0, () => k.plate(both([[0, -.45], [.4, .1], [.62, 1.2], [.5, 2.1]]), .07, { m: 'frame', b: .02 })); k.at(0, .38, 0, () => k.plate(both([[0, .3], [.4, 1.2], [.32, 1.9]]), .1, { m: 'glow', b: .03 })) }, .1)
  },
  hand: k => palm(k, { s: .98, spread: .26, curl: .7 }),
}
models['sc2.protoss.high-templar'] = { paint: { ...GOLD, main: '#d0a24a', frame: '#77706a', metal: '#a3a2ae', panel: '#2b3fd6', glow: '#7cc6ff' }, build: (rig, u) => trooper(rig, u, mystic, {
  right: pose([-3.1, .7, -.2], [-3.7, -1.2, .8], { grip: { at: [0, 0, 0], pole: [-1, 0, -.4] } }), left: pose([3.1, .8, -.1], [3.4, -.7, 1.7], { grip: { at: [0, 0, 0], pole: [1, 0, -.4] } }),
}) }

// ---------------------------------------------------------------- Dark Templar: a bent grey hunter in wraps and steel, the skull of a beast on one shoulder, and a long staff with a green blade at each end
const hunter = {
  bones: { scale: .335, hip: [1.35, 5.75], a: 2.7, b: 2.6, h: 1.95, foot: [2.35, 1.3, -2.7], waist: 6.1, neck: 2.75, headZ: 1.65, shoulder: [2.35, 2.75, .1], arm: [2.4, 2.45], chest: .12, bow: .4, stride: 6.6, lift: .9, toe: 2.9 },
  thigh(k, a) { stack(k, [[-a, .7, .76], [-a * .5, 1.05, 1.12], [.4, 1.02, 1.12]], { m: 'rubber' }); for (const [y, w] of [[-a * .78, .9], [-a * .5, 1.1], [-a * .22, 1.14]]) k.at(0, y, 0, () => stack(k, [[-.14, w, w * 1.06], [.16, w * .97, w * 1.03]], { m: 'frame' }), [.18, 0, .14]) },
  shin(k, b) {
    stack(k, [[-b, .62, .7], [-b * .5, .84, .92, -.1], [.1, .74, .8]], { m: 'rubber' }); for (const y of [-b * .38, -b * .62]) k.at(0, y, -.05, () => stack(k, [[-.12, .9, .98], [.14, .87, .95]], { m: 'frame' }), [.14, 0, -.14])
    // the knee: a pointed shield with a green stone
    front(k, 0, .75, .8, () => { field(k, both([[0, -.9], [.7, -.3], [.95, .6], [.6, 1.5], [0, 1.9]]), .4, .26, { rim: 'main', m: 'trim' }); k.at(0, .42, .5, () => gem(k, .3, .42, { e: .16 })) }, -.14)
  },
  boot(k, h) {
    paw(k, h, { m: 'metal', claw: 'metal', cuff: false })
    front(k, 0, .75, .5, () => { field(k, both([[.3, -.7], [.95, -.1], [1.05, .9], [.75, 1.9], [0, 2.3]]), .5, .28, { rim: 'main', m: 'trim' }); k.at(0, .5, .75, () => gem(k, .42, .6, { m: 'main', e: .16 })) }, -.62)
  },
  pelvis(k) {
    stack(k, [[-.9, 1.1, .95], [-.2, 1.55, 1.2], [.6, 1.25, 1.0]], { m: 'rubber' })
    const L = [[.55, 1.45, 1.1], [-.5, 1.3, 1.5], [-1.8, .85, 1.75], [-3.1, .12, 1.7]].map(([y, w, z]) => [-1, -.5, 0, .5, 1].map(e => [e * w, y, z - Math.abs(e) * w * .35])); cloth(k, L, { m: 'panel' })
    front(k, 0, -.75, 1.68, () => gem(k, .36, .6, { rim: 'main' }), -.06)
    k.mirror(() => blade(k, [[.2, .6, 1.15, .28, .22], [1.3, .6, .7, .32, .24], [1.4, .55, -.6, .3, .22]], { m: 'main', ref: [0, 1, 0] }))
  },
  torso(k) {
    // lean, bare and grey, with steel over the breast
    hide(k, form([[0, -.2, -.1, 1.2, .95, .95], [0, .8, 0, 1.12, .95, .9], [0, 1.8, .05, 1.7, 1.25, 1.2], [0, 2.7, 0, 1.95, 1.3, 1.2], [0, 3.4, .1, 1.1, .9, .9]]), { m: 'metal', n: 14 })
    k.mirror(() => { front(k, .1, 2.95, 1.12, () => k.plate([[0, 0], [.7, -.5], [1.7, -.2], [1.6, .8], [.7, 1.5], [0, 1.3]], .34, { m: 'main', b: .12 }), -.12); blade(k, [[.35, 1.25, .92, .16, .14], [.9, 1.0, .72, .22, .16], [1.15, .5, .2, .1, .1]], { m: 'main' }) })
    front(k, 0, 2.7, 1.5, () => k.plate(both([[0, -.8], [.42, -.2], [.32, 1.0], [0, 1.6]]), .24, { m: 'frame', b: .08 }), -.12)
  },
  back(k) {
    // a tall collar of steel and bone at both sides of the head
    for (const s of [1, -1]) { const h = s < 0 ? 1 : .85, C = blade(k, [[s * 1.5, 1.9, -.5, .8, .2], [s * 1.75, 3.2, -.45, 1.15, .26], [s * 1.7, 3.2 + 1.7 * h, -.6, 1.1, .26], [s * 1.4, 3.2 + 3.2 * h, -.95, .7, .2], [s * 1.05, 3.2 + 4.3 * h, -1.3, .04, .06]], { m: 'main', ref: [-s * .8, 0, .6], seg: 4 }); for (const low of [true, false]) { inlay(k, C, { u: [.7, 3.6], w: .66, m: 'frame', h: .04, low }); inlay(k, C, { u: [.95, 1.95], w: .36, m: 'trim', h: .12, low }); inlay(k, C, { u: [2.1, 3.1], w: .36, m: 'trim', h: .12, low }) } }
    // the cape, torn at its hem
    cloth(k, [[2.9, -1.0, 1.5, .5], [.9, -1.9, 1.75, .3], [-1.4, -2.3, 2.0, .25], [-3.6, -2.5, 2.2, .2]].map(([y, z, w, c], i) => [-1, -.66, -.33, 0, .33, .66, 1].map((e, j) => [e * w - .3, y - (i === 3 ? [.2, -.6, .5, -.4, .3, -.7, .1][j] : 0), z + Math.abs(e) * c])), { m: 'panel' })
  },
  head(k) {
    k.at(0, .3, -.35, () => {
      face(k, { m: 'metal', skull: false })
      // the helmet: a ridged skull of steel and bone that rises to a point behind
      const C = blade(k, [[0, .62, 1.66, .34, .2], [0, 1.35, 1.35, .78, .36], [0, 2.3, .55, .98, .46], [0, 3.3, -.6, .7, .4], [0, 4.2, -1.7, .05, .08]], { m: 'trim', seg: 5 }); inlay(k, C, { u: [.4, 3.6], w: .2, m: 'metal', low: true, h: .16 })
      k.mirror(() => { blade(k, [[.35, .95, 1.55, .3, .2], [.95, 1.3, .8, .44, .22], [1.12, 1.7, -.2, .5, .22], [.9, 2.3, -1.4, .1, .1]], { m: 'main', ref: [0, 1, 0] }); blade(k, [[1.05, 1.2, .3, .46, .2], [.95, .2, .6, .4, .2], [.55, -.7, 1.1, .2, .14]], { m: 'main', ref: [0, 0, 1] }); taper(k, [[.3, -.75, 1.35, .16], [.42, -1.0, 1.85, .12], [.3, -.8, 2.3, .015]], { m: 'trim', n: 6 }) })
    }, [-.12, 0, 0], .98)
  },
  pad(k, s) {
    if (s < 0) k.at(.35, .55, .15, () => {
      // the skull of a beast, its snout to the outside
      const S = form([[-1.1, .35, -.1, .9, .6, .5], [-.2, .55, 0, 1.35, .7, .6], [.9, .3, .1, 1.3, .7, .6], [1.9, -.35, .25, .8, .5, .5], [2.8, -1.1, .4, .42, .3, .3]], [0, 0, -1]); hide(k, S, { m: 'trim', n: 14, seg: 4 })
      for (const z of [1, -1]) { on(k, S, 2.45, -z * .95, -.02, () => k.loft([{ y: 0, p: oval(.36, .5, 9) }, { y: .06, p: oval(.3, .42, 9) }], { m: 'ink' })); on(k, S, 3.55, -z * .7, -.02, () => k.loft([{ y: 0, p: oval(.1, .24, 6) }, { y: .06, p: oval(.08, .2, 6) }], { m: 'ink' })); blade(k, [[.5, .95, z * .7, .26, .2], [1.35, .85, z * .95 + .15, .24, .2], [1.9, .35, z * 1.05 + .2, .04, .06]], { m: 'trim', ref: [0, 0, 1] }); taper(k, [[.2, .7, z * 1.1, .26], [-.1, 1.2, z * 1.7, .2], [-.5, 2.0, z * 1.8, .02]], { m: 'trim', n: 7 }) }
      blade(k, [[-1.2, -.1, 0, 1.0, .2], [.1, .1, 0, 1.6, .24], [1.3, -.4, 0, 1.4, .24], [1.9, -1.3, 0, .7, .2]], { m: 'main', ref: [0, 0, -1] })
    }); else k.at(.2, .2, 0, () => { const S = blade(k, [[-1.0, .5, 0, .9, .24], [.2, .75, 0, 1.3, .3], [1.2, .3, 0, 1.25, .3], [1.75, -.8, 0, .6, .22]], { m: 'main', ref: [0, 0, -1] }); inlay(k, S, { u: [.5, 2.7], w: .66, m: 'trim', h: .05 }); k.at(...S(1.6, 0, .9, .04), () => gem(k, .4, .55), [0, 0, -.5]) })
  },
  upper(k, a) { stack(k, [[-a, .6, .64], [-a * .5, .84, .88], [.1, .74, .78]], { m: 'rubber' }); for (const y of [-a * .3, -a * .6]) k.at(0, y, 0, () => stack(k, [[-.12, .9, .94], [.13, .88, .92]], { m: 'frame' }), [.12, 0, .16]) },
  fore(k, b) { stack(k, [[-b, .6, .64], [0, .66, .7]], { m: 'rubber' }); stack(k, [[-b + .15, .84, .9], [-b * .5, .92, .98], [-.2, .74, .8, 0, true]], { m: 'main', n: 8, soft: false }); front(k, 0, .5, .72, () => k.plate(both([[.3, -.5], [.85, 0], [.85, 1.7], [.5, 2.3]]), .3, { m: 'main', b: .1 }), .02) },
  hand: k => palm(k, { s: .95, curl: .8 }),
}
/** The staff, along Y, with a blade of green light at each end: a straight one above, a long bent one below. */
const scythe = k => {
  k.lathe([[0, -4.3], [.3, -4.2], [.24, -2.2], [.24, 3.0], [.3, 4.0], [0, 4.1]], { n: 8, m: 'frame' })
  for (const y of [-3.4, -2.0, 1.5, 2.8]) k.lathe([[.24, y - .55], [.42, y - .4], [.34, y + .4], [.24, y + .55]], { n: 8, m: 'trim', hi: [1] })
  blade(k, [[0, 3.6, 0, .26, .3], [0, 4.6, .05, .44, .5], [0, 5.7, .25, .4, .46], [0, 6.4, .5, .1, .14]], { m: 'main' }); blade(k, [[0, -3.9, 0, .28, .32], [0, -5.0, .05, .48, .6], [0, -6.2, .3, .44, .5], [0, -6.9, .6, .1, .14]], { m: 'main' })
  const light = pts => blade(k, pts, { m: 'glow', ref: [0, 1, 0] })
  light([[0, 5.2, -.4, .62, .2], [0, 5.35, -1.8, .7, .2], [0, 5.3, -3.2, .5, .16], [0, 5.0, -4.2, .03, .04]])
  light([[0, -5.6, .5, .62, .2], [0, -6.0, 2.0, .86, .22], [0, -5.9, 3.8, .82, .2], [0, -5.0, 5.4, .5, .16], [0, -3.9, 6.5, .03, .04]])
}
models['sc2.protoss.dark-templar'] = { paint: { main: '#8f8da3', frame: '#3a3646', trim: '#cfc4b0', panel: '#2f8fb0', metal: '#bcb7bf', rubber: '#5f566a', glow: '#06c72e', accent: '#d8ffd6', ink: '#0c0b10', glass: '#25d944' }, build: (rig, u) => trooper(rig, u, hunter, {
  right: { at: [-4.7, 1.3, 1.7], rot: [.16, -1.5, 0], draw: scythe, grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [0, 0, -1], pole: [-1, -.2, -.8] }, mouth: [[0, -4.5, 6]], swing: .1 },
  left: pose([3.8, .5, .4], [4.0, -.3, 2.6], { grip: { at: [0, 0, 0], pole: [1, 0, -.4] } }),
}) }

/** What draws the legs of a machine: every piece hangs down from its joint (-Y), its outer side looks along +Z. S: how large it is. */
const limbs = (o, S = 1) => Object.fromEntries(Object.entries({ foot() {}, ...o }).map(([n, fn]) => [n, (k, l) => k.at(0, 0, 0, () => fn(k, l / S), [0, 0, 0], S)]))
/** Four legs, one at each corner. x, z: the hip, X, Z: how far out the foot stands. */
const four = (o, S = 1) => corners(Object.fromEntries(Object.entries({ h: .06, Zb: o.Z, ...o }).map(([n, v]) => [n, v * S])))
const corners = ({ x, y, z, X, Z, Zb, a, b, h }) => [[1, 1, 0], [-1, 1, .5], [1, -1, .5], [-1, -1, 0]].map(([s, f, at]) => ({ s, hip: [s * x, y, f * z], foot: [s * X, f * (f > 0 ? Z : Zb)], a, b, h, at }))

// ---------------------------------------------------------------- Stalker: a hunched machine under two tall wing cases with blue stones, on four legs like blades
models['sc2.protoss.stalker'] = { paint: { main: '#9396b2', frame: '#3f4156', trim: '#bcc0d8', panel: '#2f93bd', metal: '#6a6c86', rubber: '#2c2d3b', glow: '#5fe9f2', accent: '#e2fbff', ink: '#0b0c13', glass: '#5fe9f2' }, build(rig, u) {
  const S = .86, frame = walk(rig, u.side, { legs: four({ x: .75, y: 2.45, z: .6, X: 3.05, Z: 2.75, Zb: 2.6, a: 2.2, b: 4.0 }, S), stride: 3.6, lift: .9, bob: .1, rams: false, make: limbs({
    hip(k) { k.lathe([[0, -.55], [.5, -.45], [.6, 0], [.5, .45], [0, .55]], { axis: 'x', n: 12, m: 'metal', hi: [1] }) },
    thigh(k, a) { stack(k, [[-a, .34, .4], [-a * .72, .44, .52], [-a * .66, .3, .36], [-a * .38, .3, .34], [-a * .32, .48, .56], [0, .4, .46]], { m: 'metal', n: 8, soft: false }) },
    knee(k) { k.lathe([[0, -.5], [.42, -.46], [.42, .46], [0, .5]], { axis: 'x', n: 10, m: 'frame' }) },
    shin(k, b) {
      const L = blade(k, [[0, 1.75, -.1, .03, .05], [0, 1.0, .16, .5, .26], [0, .1, .36, .84, .36], [0, -1.0, .4, .56, .34], [0, -2.0, .3, .42, .3], [0, -2.9, .2, .58, .3], [0, -b, 0, .03, .05]], { ref: [1, 0, 0], m: 'main', seg: 4 })
      blade(k, [[0, 1.95, -.06, .03, .05], [0, 1.1, .3, .62, .2], [0, .45, .5, .98, .2], [0, -.35, .54, .3, .16]], { m: 'panel' })
      inlay(k, L, { u: [4.0, 5.7], w: .5, m: 'frame', h: .05 })
      front(k, 0, .15, .5, () => { k.plate(both([[0, -.85], [.6, -.2], [.62, .4], [0, 1.15]]), .36, { m: 'main', b: .12 }); k.at(0, .34, .08, () => gem(k, .3, .46, { e: .17, rim: 'trim' })) }, .02)
    },
  }, S) })
  rig.add('body', frame, k => {
    // the belly, and the bent back that carries the shells
    k.at(0, 2.4, 0, () => k.loft([{ y: -.7, p: oval(.6, .7, 10) }, { y: -.1, p: oval(1.15, 1.2, 10) }, { y: .5, p: oval(1.0, 1.1, 10) }], { m: 'metal' }))
    hide(k, form([[0, 2.4, -.2, .85, .8, .8], [0, 3.6, -.7, 1.2, 1.0, 1.3], [0, 5.0, -.6, 1.15, .9, 1.3], [0, 6.2, -.1, .8, .7, .9], [0, 6.9, .2, .3, .3, .4]]), { m: 'frame', n: 14 })
    k.one(() => { for (const [y, z] of [[3.4, .72], [4.6, .85], [5.5, .8]]) k.at(0, y, z, () => k.box(1.3, .28, .3, { m: 'metal', b: .08 })) })
    k.mirror(() => {
      // the wing case: a point above, broad at the shoulder, a long point behind
      const W = blade(k, [[.5, 8.3, .55, .03, .06], [1.05, 7.1, .25, .8, .34], [1.6, 5.7, -.2, 1.3, .44], [1.75, 4.2, -.75, 1.2, .42], [1.65, 2.9, -1.35, .8, .32], [1.4, 1.6, -2.0, .03, .06]], { ref: [0, -.25, -1], seg: 5 })
      inlay(k, W, { u: [.7, 4.7], w: [-.62, .3], m: 'frame', h: .04 }); inlay(k, W, { u: [2.0, 4.5], w: [-.5, .22], m: 'panel', h: .1 }); inlay(k, W, { u: [2.6, 4.4], w: [.52, .84], m: 'panel', h: .05, side: .6 })
      k.at(...W(1.75, -.1, .9, .02), () => gem(k, .4, .62, { rim: 'trim', e: .22 }), [0, 0, -PI / 2 + .36])
      // its front flange, with windows of light
      const F = blade(k, [[.42, 7.9, .7, .1, .16], [.78, 6.9, 1.0, .34, .24], [1.05, 5.8, 1.12, .42, .26], [1.2, 4.7, .95, .4, .26], [1.0, 3.5, .7, .1, .12]], { ref: [1, 0, -.4], m: 'trim' })
      for (const [a, b] of [[.7, 1.35], [1.5, 2.15], [2.3, 3.1]]) { inlay(k, F, { u: [a, b], w: .5, m: 'panel', h: .05, blunt: true, low: true }); inlay(k, F, { u: [a, b], w: .5, m: 'panel', h: .05, blunt: true }) }
      // blue cheeks beside the head
      const C = blade(k, [[.55, 5.2, 1.3, .3, .2], [.95, 4.4, 1.35, .5, .24], [.95, 3.4, 1.2, .46, .24], [.6, 2.6, 1.0, .1, .1]], { ref: [1, 0, -.5], m: 'main' }); inlay(k, C, { u: [.5, 2.5], w: .55, m: 'panel', h: .05, low: true }); inlay(k, C, { u: [.5, 2.5], w: .55, m: 'panel', h: .05 })
      // two small claws below it
      blade(k, [[.4, 2.3, .8, .2, .2], [.75, 1.75, 1.5, .24, .22], [.5, 1.45, 2.0, .22, .2]], { m: 'metal' }); blade(k, [[.5, 1.7, 2.0, .2, .2], [.5, 1.1, 2.25, .24, .2], [.26, .2, 2.2, .02, .03]], { m: 'panel' })
    })
  }, { scale: S })
  // the head: a hood with a pointed brow, two green eyes and a blue beard
  const head = rig.node(frame, [0, 4.1 * S, 1.5 * S])
  rig.main = rig.add('main', head, k => {
    hide(k, form([[0, .4, -.9, .55, .6, .6], [0, .45, 0, .82, .75, .7], [0, .1, .75, .74, .62, .6], [0, -.35, 1.15, .4, .36, .36]]), { m: 'main', n: 12 })
    const B = blade(k, [[0, 1.35, -.6, .1, .1], [0, 1.2, .2, .62, .22], [0, .6, .95, .74, .22], [0, -.1, 1.35, .3, .16], [0, -.35, 1.45, .03, .05]], { m: 'trim' }); inlay(k, B, { u: [1.3, 2.6], w: .34, m: 'panel', low: true, h: .06 }); inlay(k, B, { u: [1.3, 2.6], w: .34, m: 'panel', h: .06 })
    k.mirror(() => { blade(k, [[.55, .95, .3, .22, .18], [.86, .3, .7, .24, .2], [.62, -.4, 1.05, .2, .16], [.2, -.75, 1.2, .03, .05]], { m: 'main', ref: [0, 0, 1] }); k.at(.36, -.2, 1.26, () => k.box(.3, .14, .16, { m: 'accent', b: .04 }), [.2, .4, -.4]) })
    blade(k, [[0, -.4, .95, .5, .3], [0, -1.0, 1.05, .46, .24], [0, -1.8, .95, .28, .16], [0, -2.5, .7, .03, .05]], { m: 'panel' })
    k.mouth([0, 0, 1.6])
  }, { scale: S })
  rig.main.mouth = [[0, 0, 1.6]]; rig.main.move = {}; rig.sockets = {}
  return { tur: head }
} }

// ---------------------------------------------------------------- Immortal: four thick legs with blue spikes on the knees, a tall hooded cockpit, and a great double gun under a gold shell on each shoulder
models['sc2.protoss.immortal'] = { paint: { ...GOLD, main: '#d3a24c', trim: '#ecca80', panel: '#1f86c4', metal: '#94754a', glow: '#5fe0ff' }, build(rig, u) {
  const joint = (k, r, w) => { k.lathe([[0, -w], [r * .8, -w], [r, -w * .8], [r, w * .8], [r * .8, w], [0, w]], { axis: 'x', n: 12, m: 'main', hi: [1, 3] }); k.mirror(() => k.lathe([[r * .62, w - .02], [r * .5, w + .1], [0, w + .1]], { axis: 'x', n: 12, m: 'frame' })) }
  const frame = walk(rig, u.side, { legs: four({ x: 1.35, y: 2.55, z: 1.15, X: 3.75, Z: 3.25, Zb: 3.0, a: 2.15, b: 2.75, h: 1.2 }), stride: 3.8, lift: .9, bob: .1, rams: false, make: limbs({
    hip: k => joint(k, .62, .75),
    thigh(k, a) { k.at(0, 0, -.1, () => fin(k, [[.1, .35], [-.55, 0], [-.5, -a * .9], [.2, -a]], 1.0, { m: 'frame' })); k.one(() => { for (const y of [-.5, -.95, -1.4]) k.at(0, y, -.55, () => k.box(.8, .24, .5, { m: 'metal', b: .06 })) }); fin(k, [[.3, .55], [.75, .2], [.95, -a * .55], [.7, -a * .98], [.1, -a], [.05, .4]], 1.5, { m: 'main', b: .16 }) },
    knee: k => joint(k, .66, .86),
    shin(k, b) {
      fin(k, [[.3, .5], [.95, .1], [1.05, -.9], [.8, -1.9], [.4, -b], [-.35, -b], [-.6, -1.5], [-.5, -.2]], 1.25, { m: 'main', b: .2 }); k.at(0, 0, 0, () => fin(k, [[-.3, -.5], [-.75, -1.0], [-.7, -1.7], [-.3, -2.3]], .8, { m: 'frame' }))
      // the blue spike over the knee, in a lit socket
      k.at(0, .15, .86, () => k.loft([{ y: -.5, p: rect(.8, .5, .12) }, { y: .15, p: rect(.95, .7, .14) }], { m: 'glow' })); blade(k, [[0, 0, .92, .42, .3], [0, .6, 1.1, .44, .3], [0, 1.2, 1.0, .32, .22], [0, 1.75, .75, .03, .05]], { m: 'panel' })
    },
    foot(k, h) { joint(k, .52, .72); fin(k, [[.35, .5], [.8, .2], [.85, -.4], [.4, -.5], [-.1, -.1], [-.2, .4]], 1.1, { m: 'main', b: .14 }); fin(k, [[-.2, -.1], [.62, -.25], [.5, -h * .7], [.1, -h], [-.2, -h * .65]], .8, { m: 'metal', b: .1 }) },
  }) })
  rig.add('body', frame, k => {
    // the hull between the legs: a keel with a blue shield in front
    k.loft([{ y: 1.5, p: both([[.5, 1.2], [.9, .7], [.9, -.9], [.4, -1.3]]) }, { y: 2.3, p: both([[1.0, 1.7], [1.5, .9], [1.5, -1.2], [.8, -1.8]]) }, { y: 3.3, p: both([[1.1, 1.6], [1.6, .9], [1.6, -1.1], [.9, -1.7]]) }, { y: 3.75, p: both([[.8, 1.2], [1.2, .7], [1.2, -.8], [.7, -1.2]]), hi: true }], { m: 'main' })
    front(k, 0, 3.4, 1.5, () => { const p = both([[1.15, -.35], [1.2, .5], [.78, 2.1], [.5, 2.5]]); field(k, p, .5, .28, { m: 'panel', b: .14 }) }, -.02)
    k.mirror(() => blade(k, [[1.0, 3.3, 1.5, .3, .24], [1.5, 2.9, .8, .4, .3], [1.6, 2.9, -.6, .4, .3], [1.0, 3.2, -1.6, .3, .24]], { m: 'trim', up: [0, 1, 0] }))
    k.at(0, 3.7, 0, () => { k.lathe([[1.15, 0], [1.15, .22], [.95, .3]], { n: 18, m: 'frame', hi: [1] }); k.lathe([[.86, .2], [.86, .5]], { n: 18, m: 'glow' }) })
  })
  const tur = rig.node(frame, [0, 4.15, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.15, 0], [1.3, .16], [1.25, .42], [.9, .5]], { n: 16, m: 'main', hi: [2] })
    // the cockpit: ribs of blue glass between two tall shells
    hide(k, form([[0, .3, .1, .8, .7, .7], [0, 1.2, .15, 1.15, .9, 1.05], [0, 2.3, .0, .95, .9, .85], [0, 3.3, -.35, .45, .6, .4]]), { m: 'glow', n: 14 })
    k.one(() => { for (const [y, w, z] of [[.75, .98, 1.02], [1.2, 1.1, 1.18], [1.65, 1.05, 1.12], [2.1, .92, 1.0], [2.55, .74, .82]]) k.tube([[-w, y + .14, .3], [-w * .7, y, z * .82], [0, y - .14, z], [w * .7, y, z * .82], [w, y + .14, .3]], .075, { m: 'ink', n: 4, step: 3 }) })
    k.mirror(() => blade(k, [[.7, .1, .7, .3, .3], [1.25, 1.2, .55, .62, .36], [1.15, 2.4, .1, .72, .36], [.7, 3.5, -.45, .5, .3], [.4, 4.1, -.8, .2, .2]], { m: 'main', ref: [0, .2, 1], seg: 5 }))
    blade(k, [[0, -.05, .95, .3, .22], [0, .9, 1.3, .34, .26], [0, 1.8, 1.24, .26, .24], [0, 2.7, .9, .22, .2], [0, 3.1, .6, .2, .2]], { m: 'main' }); k.at(0, 2.0, 1.36, () => k.box(.5, .16, .2, { m: 'ink', b: .03 }), [-.3, 0, 0]); k.at(0, 3.2, .52, () => k.box(.44, .7, .3, { m: 'glow', b: .08 }), [-.5, 0, 0])
    // the fin behind, cut flat
    k.at(0, 0, -.75, () => fin(k, [[.3, .2], [.35, 3.4], [.1, 4.75], [-.5, 4.75], [-.95, 3.0], [-.9, .5]], 1.15, { m: 'main', b: .16 })); k.mirror(() => k.at(.6, 3.6, -.95, () => k.box(.08, 1.3, .44, { m: 'frame', b: .03 }), [.05, 0, 0]))
    // the arms that hold the guns
    k.mirror(() => k.at(1.0, 1.9, -.5, () => { k.lathe([[.4, 0], [.4, .9]], { axis: 'x', n: 8, m: 'frame' }); k.at(.5, 0, 0, () => k.lathe([[.55, -.16], [.55, .16]], { axis: 'x', n: 8, m: 'metal' })) }))
  })
  rig.main = rig.add('main', tur, k => k.mirror(() => k.at(2.75, 2.05, 0, () => {
    // the gold shell: over the top and down the outer side
    const S = blade(k, [[0, -.1, -2.0, .5, .5, .5], [0, .5, -1.5, .95, .75, .7], [0, .9, -.4, 1.05, .7, .7], [0, .95, .55, .95, .5, .5], [.05, .75, 1.25, .75, .26, .3]], { m: 'main', cut: CUTS.bar, seg: 5 })
    blade(k, [[.85, .9, -1.5, .5, .3], [1.12, .1, -.6, .85, .3], [1.08, .0, .4, .7, .28], [.9, .3, 1.15, .3, .2]], { m: 'main', up: [1, 0, 0] })
    k.at(1.3, -.05, -.35, () => { k.lathe([[.55, 0], [.55, .3], [.42, .42]], { axis: 'x', n: 8, m: 'trim', hi: [1] }); k.lathe([[.4, .36], [.3, .46], [0, .46]], { axis: 'x', n: 8, m: 'glow' }) }); k.at(...S(2.6, .2, .95, .0), () => k.box(.5, .12, .9, { m: 'panel', b: .04 }), [.1, 0, 0])
    // the double gun
    k.at(-.05, -.25, .5, () => fin(k, [[-1.5, .5], [1.25, .85], [1.4, -.95], [.8, -1.2], [-.6, -1.1], [-1.4, -.5]], 1.3, { m: 'metal', b: .14 }))
    for (const y of [.28, -.82]) k.at(-.05, y, 1.45, () => k.moving('recoil', [0, 0, 0], () => {
      k.lathe([[.4, 0], [.4, .4], [.5, .45], [.5, .75], [.4, .8], [.4, 1.0]], { axis: 'z', n: 8, m: 'frame' }); k.one(() => { for (const e of [1, -1]) k.at(e * .46, 0, .6, () => k.box(.12, .22, .3, { m: 'glow', b: .02 })) })
      k.lathe([[.46, .95], [.6, 1.05], [.62, 1.75], [.52, 1.95], [.38, 1.95]], { axis: 'z', n: 8, m: 'main', hi: [2, 3] }); k.lathe([[.4, 1.9], [.3, 2.02], [0, 2.04]], { axis: 'z', n: 8, m: 'glow' })
    }))
    k.mouth([-.05, -.25, 3.5])
  }, [0, 0, 0], .94)))
  rig.main.mouth = [[2.7, 1.8, 3.3], [-2.7, 1.8, 3.3]]; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Colossus: a tall egg of gold shells with a pointed cap, on a ringed neck between four very long thin legs
models['sc2.protoss.colossus'] = { paint: { ...GOLD, main: '#cfa352', trim: '#ecd08d', panel: '#2a8fc4', metal: '#8a7048', frame: '#54402c', rubber: '#3a2d22', glow: '#5fdcff' }, build(rig, u) {
  const eye = (k, r, w) => { k.lathe([[0, -w], [r, -w], [r, w], [0, w]], { axis: 'x', n: 10, m: 'main' }); k.mirror(() => k.lathe([[r * .62, w - .02], [r * .4, w + .08], [0, w + .08]], { axis: 'x', n: 10, m: 'glow' })) }
  const Z = .88, frame = walk(rig, u.side, { legs: four({ x: .55, y: 3.75, z: .5, X: 3.0, Z: 2.8, a: 2.9, b: 5.3 }, Z), stride: 4.6, lift: 1.3, bob: .12, rams: false, make: limbs({
    hip: k => eye(k, .4, .44),
    thigh(k, a) { const S = blade(k, [[0, .2, .1, .26, .3], [0, -.7, -.18, .38, .4], [0, -a * .6, .0, .24, .28], [0, -a - .1, .2, .22, .3]], { m: 'main' }); inlay(k, S, { u: [.5, 1.7], w: .5, m: 'frame', h: .04 }); k.at(0, -.3, -.3, () => fin(k, [[.2, .3], [-.2, .1], [-.62, -.9], [.1, -.5]], .5, { m: 'metal', b: .1 })) },
    shin(k, b) {
      const S = blade(k, [[0, .9, -.05, .3, .26], [0, -.2, .16, .44, .3], [0, -1.2, .2, .34, .28], [0, -2.0, .12, .24, .24], [0, -b * .56, .1, .3, .24], [0, -b * .72, -.12, .03, .05]], { m: 'main' }); inlay(k, S, { u: [1.4, 3.6], w: .46, m: 'frame', h: .04 }); inlay(k, S, { u: [1.4, 3.6], w: .46, m: 'frame', h: .04, low: true })
      // the shield on the knee: a drop with its point up, blue light in it
      k.at(0, 0, .12, () => { front(k, 0, .35, .22, () => { const p = both([[0, -1.75], [.42, -1.0], [.82, -.1], [.78, .7], [.4, 1.4], [0, 1.65]]); k.plate(p, .3, { m: 'panel', b: .1 }); k.at(0, .24, .12, () => k.plate(scaled(p, .84, .84), .22, { m: 'main', b: .1 })); k.at(0, .44, .2, () => { k.plate(scaled(p, .56, .52), .1, { m: 'rubber', b: .03 }); k.at(0, .08, 0, () => k.plate(scaled(p, .42, .4), .12, { m: 'glow', b: .04 })); k.at(0, .16, -.05, () => k.plate(both([[.12, -.75], [.2, 0], [.1, .8]]), .1, { m: 'main', b: .03 })) }) }, -.08); k.mirror(() => blade(k, [[.62, .9, .1, .2, .3], [.7, .1, .05, .2, .5], [.4, -.9, .0, .1, .2]], { m: 'panel', ref: [0, 0, 1] })) })
      k.at(0, -b * .57, .12, () => eye(k, .3, .32))
      const L = blade(k, [[0, -b * .52, .2, .2, .2], [0, -b * .7, .22, .3, .26], [0, -b * .86, .1, .22, .22], [0, -b, 0, .03, .04]], { m: 'main' }); inlay(k, L, { u: [.5, 2.2], w: .46, m: 'frame', h: .04 }); inlay(k, L, { u: [.5, 2.2], w: .46, m: 'frame', h: .04, low: true })
    },
  }, Z) })
  rig.add('body', frame, k => {
    // the joint of all the legs, with claws below, and the ringed neck
    k.loft([{ y: 2.9, p: rect(.6, .6, .2) }, { y: 3.5, p: rect(1.7, 1.6, .5) }, { y: 4.1, p: rect(1.9, 1.8, .5) }, { y: 4.5, p: rect(1.3, 1.2, .4), hi: true }], { m: 'main' }); k.around(4, () => { blade(k, [[0, 3.9, .8, .3, .2], [0, 3.3, 1.0, .3, .22], [0, 2.5, .75, .03, .05]], { m: 'main' }); k.at(0, 4.1, .92, () => k.box(.5, .14, .12, { m: 'glow', b: .03 })) })
    k.lathe(Array.from({ length: 13 }, (_, i) => [i % 2 ? .6 : .78, 4.4 + i * .17]), { n: 16, m: 'frame' })
  }, { scale: Z })
  const tur = rig.node(frame, [0, 6.1 * Z, 0])
  rig.add('turret', tur, k => k.at(0, 0, 0, () => {
    const S = form([[0, -.1, 0, .6, .6, .6], [0, .7, .1, 1.35, 1.2, 1.3], [0, 2.1, .1, 1.8, 1.7, 1.6], [0, 3.5, -.1, 1.6, 1.5, 1.35], [0, 4.7, -.25, .95, .95, .85], [0, 5.3, -.3, .3, .3, .3]]); hide(k, S, { m: 'rubber', n: 18, seg: 4 })
    // gold shells: one over the back, one round each shoulder, blue between them
    cover(k, S, { u: [.4, 4.7], v: [-.95, .95], h: .26, m: 'main', bulge: .1 }); cover(k, S, { u: [1.0, 3.9], v: [-.16, .16], h: .5, m: 'panel' })
    for (const e of [1, -1]) { cover(k, S, { u: [q => 2.15 + .3 * Math.abs(q - .5), q => 4.15 - .5 * q], v: [e * 1.02, e * 2.3], h: .34, m: 'main', bulge: .16 }); cover(k, S, { u: [1.15, 2.0], v: [e * 1.02, e * 2.0], h: .2, m: 'panel' }); cover(k, S, { u: [.35, 1.1], v: [e * 1.02, e * 2.35], h: .28, m: 'main', bulge: .06 }); k.one(() => { for (const u of [3.05, 3.3]) on(k, S, u, e * 1.95, .5, () => k.box(.5, .1, .12, { m: 'ink', b: 0 }), .3) }) }
    // in front: a field of light under a pointed arch, a dark ribbed one and a golden one, with a spear in the middle
    cover(k, S, { u: [.45, q => 3.35 - 2.2 * Math.abs(q - .5)], v: [PI - .72, PI + .72], h: .1, m: 'glow', na: 8, nb: 8, worn: false })
    k.mirror(() => {
      const e = (u, v, d) => S(u, PI - v, d), R = blade(k, [[...e(3.45, 0, .1), .2, .16], [...e(2.95, .36, .12), .22, .2], [...e(2.1, .78, .1), .26, .22], [...e(1.1, .92, .06), .26, .22], [...e(.35, .8, .04), .16, .14]], { m: 'frame', ref: [1, .5, .5], seg: 5 })
      k.one(() => { for (let q = 1; q < 10; q++) { const v = .3 + q * .36; skin(k, [v - .035, v + .035].map(w => [[-1.04, -1], [-1.04, 1], [1.04, 1], [1.04, -1]].map(([a, b]) => R(w, a * .9, b * .9))), { m: 'ink' }) } })
      blade(k, [[...e(3.6, -.02, .2), .06, .1], [...e(2.85, .15, .3), .17, .16], [...e(1.9, .36, .32), .18, .16], [...e(.9, .56, .26), .18, .16], [...e(.3, .6, .1), .05, .06]], { m: 'main', ref: [1, .3, .3] })
    })
    blade(k, [[0, 2.35, 1.72, .04, .06], [0, 1.6, 1.86, .2, .18], [0, .8, 1.86, .36, .24], [0, .15, 1.6, .34, .26]], { m: 'main' }); k.at(0, -.05, 1.45, () => { ball(k, .44, { m: 'main', n: 12, rings: 8 }); for (const [x, y] of [[-.2, .1], [.2, .1], [0, -.2]]) k.at(x, y, .38, () => k.lathe([[.12, 0], [.07, .09], [0, .1]], { axis: 'z', n: 8, m: 'accent' })); k.mirror(() => taper(k, [[.3, -.1, .1, .1], [.55, -.6, .3, .07], [.5, -1.1, .35, .01]], { m: 'metal', n: 5 })) })
    // the head: a lamp in a dark ring under a pointed cap
    k.at(0, 4.35, .55, () => { k.at(0, 0, .1, () => { k.lathe([[.72, -.4], [.86, .0], [.78, .34], [.56, .42]], { axis: 'z', n: 16, m: 'frame', hi: [2] }); k.lathe([[.58, .3], [.46, .5], [.2, .62], [0, .65]], { axis: 'z', n: 14, m: 'glow', soft: true }) }, [-.12, 0, 0], [1, 1.12, 1]) })
    blade(k, [[0, 3.9, -.75, .8, .3], [0, 4.7, -.45, .98, .42], [0, 5.5, -.1, .66, .4], [0, 6.2, .12, .3, .26], [0, 6.9, .15, .02, .03]], { m: 'main' })
    k.mirror(() => { blade(k, [[.85, 4.0, .75, .22, .2], [1.0, 4.7, .45, .28, .24], [.7, 5.4, .15, .26, .2], [.2, 6.1, .15, .05, .06]], { m: 'main', ref: [0, 0, 1] }) })
    // the lamps at its sides, and the lances that stand out from them
    k.mirror(() => {
      k.at(1.75, 2.85, .1, () => { k.lathe([[.86, -.2], [.9, .22], [.72, .4]], { axis: 'x', n: 16, m: 'main', hi: [1] }); k.lathe([[.74, .34], [.6, .46], [.42, .46]], { axis: 'x', n: 16, m: 'glow' }); k.lathe([[.44, .4], [.4, .74], [.24, .84], [0, .84]], { axis: 'x', n: 10, m: 'main', hi: [1] }) }, [0, -.1, .1])
      const A = blade(k, [[2.4, 2.95, .0, .24, .24], [3.0, 3.7, -.55, .32, .28], [3.6, 4.4, -1.05, .26, .22], [4.2, 5.2, -1.6, .03, .04]], { m: 'main', ref: [0, 0, 1] }); inlay(k, A, { u: [.4, 1.8], w: .5, m: 'frame', h: .04 }); inlay(k, A, { u: [.4, 1.8], w: .5, m: 'frame', h: .04, low: true })
      taper(k, [[2.4, 2.7, -.1, .13], [3.4, 2.75, -.5, .1], [4.2, 2.85, -.8, .05]], { m: 'metal', n: 6 })
    })
  }, [.04, 0, 0], .93), { scale: Z })
  // the two heat lances, low at its sides
  rig.main = rig.add('main', tur, k => k.mirror(() => k.at(1.5, .68, .5, () => {
    ball(k, .4, { m: 'main', n: 12, rings: 8 }); const L = blade(k, [[0, 0, -.1, .26, .28], [.1, .02, .9, .32, .3], [.12, .04, 1.9, .22, .2], [.12, .05, 2.7, .1, .1]], { m: 'main' }); inlay(k, L, { u: [.7, 2.2], w: .44, m: 'glow', h: .06 }); k.mouth([.12, .05, 2.8])
  }, [.02, .1, 0], .84)), { scale: Z })
  rig.main.mouth = [[1.7, .65, 2.8], [-1.7, .65, 2.8]]; rig.main.move = {}; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Observer: a golden ball with one great blue eye, held between two bent prongs, with long blades and dark fins edged in light
models['sc2.protoss.observer'] = { paint: { ...GOLD, main: '#d2a750', trim: '#ecd08d', frame: '#5a4128', panel: '#2f86c8', rubber: '#4a3b39', glow: '#5fe4ff' }, build(rig) {
  const root = afloat(rig, 3.6, .2, 1); root.scale.setScalar(.7)
  rig.add('body', root, k => {
    k.lathe([[0, -1.6], [.8, -1.45], [1.35, -.8], [1.55, 0], [1.42, .8], [1.14, 1.35], [1.02, 1.45]], { axis: 'z', n: 12, m: 'main', hi: [5] })
    k.lathe([[1.6, -.32], [1.68, -.2], [1.68, .16], [1.6, .28]], { axis: 'z', n: 12, m: 'frame' })
    // slots in the shell, and lit marks beside the eye
    for (const a of [-.42, .42, PI - .42, PI + .42]) k.at(0, 0, 0, () => k.at(0, 1.33, .88, () => k.box(.24, .16, .7, { m: 'ink', b: .03 }), [.52, 0, 0]), [0, 0, a])
    k.mirror(() => k.at(1.2, 0, 1.06, () => k.plate([[-.12, -.5], [.12, -.5], [.3, 0], [.12, .5], [-.12, .5], [.04, 0]], .16, { m: 'glow', b: .03 }), [PI / 2, 0, -.7]))
    // the eye
    k.lathe([[1.0, 1.3], [1.12, 1.42], [1.08, 1.66], [.94, 1.7]], { axis: 'z', n: 20, m: 'panel', hi: [1] }); k.lathe([[.96, 1.6], [.86, 1.82], [.52, 1.98], [0, 2.04]], { axis: 'z', n: 20, m: 'glow', soft: true })
    k.mirror(() => {
      // a prong: it stands up beside the top blade, bends out round the ball and comes in again below
      blade(k, [[.5, 3.15, .55, .26, .26], [.62, 2.1, .75, .38, .4], [1.05, 1.5, .85, .38, .42], [1.95, .65, .7, .4, .44], [2.05, -.4, .65, .4, .44], [1.4, -1.25, .75, .38, .4], [.62, -1.7, .8, .36, .34], [.42, -2.2, .7, .26, .24]], { ref: [0, 0, 1], cut: CUTS.bar, flat: true, seg: 2, m: 'main' })
      k.at(1.78, .1, .62, () => k.box(.9, .4, .5, { m: 'metal', b: .1 }))
    })
    // the long blades: left, right, above, and a short one below
    const spike = (l, w) => blade(k, [[0, 1.2, 0, w * .9, .3], [0, 1.2 + l * .35, 0, w, .3], [0, 1.2 + l * .8, 0, w * .7, .2], [0, 1.2 + l, 0, w * .2, .06]], { m: 'main', ref: [1, 0, 0], cut: CUTS.roof, flat: true, seg: 1 })
    k.at(0, 0, -.1, () => spike(3.6, .56), [-.05, 0, 0]); k.at(0, 0, -.1, () => spike(2.2, .5), [0, 0, PI]); for (const e of [1, -1]) k.at(0, -.1, -.15, () => spike(3.4, .5), [0, 0, e * -1.68])
    // the engine
    k.lathe([[.9, -1.35], [1.0, -1.5], [.9, -1.9], [.66, -1.95]].reverse(), { axis: 'z', n: 14, m: 'frame' }); k.lathe([[0, -1.8], [.7, -1.75]], { axis: 'z', n: 14, m: 'glow' })
  })
  // the fins behind it: dark leaves with a line of light all round and a golden tip
  rig.add('drive', root, k => {
    const leaf = l => { const p = both([[.34, l], [.72, l * .78], [.78, l * .42], [.36, 0]]); k.at(0, -.17, 0, () => k.plate(p, .34, { m: 'panel', b: .1, low: true })); for (const e of [0, PI]) k.at(0, 0, 0, () => k.at(0, .15, 0, () => { k.plate(scaled(p, .86, .8, 0, l * .06), .07, { m: 'glow', b: 0 }); k.at(0, .05, 0, () => k.plate(scaled(p, .62, .72, 0, l * .09), .08, { m: 'rubber', b: 0 })) }), [0, 0, e]); k.at(0, -.24, l * .86, () => k.plate(both([[.2, l * .22], [.42, l * .1], [.6, -.05]]), .48, { m: 'main', b: .1, low: true })) }
    for (const [x, y, z, a, b, r, l] of [[0, .8, -1.1, -1.15, 0, 0, 3.7], [0, -.8, -1.1, 1.15, 0, 0, 2.3]]) k.at(x, y, z, () => k.at(0, 0, 0, () => leaf(l), [0, 0, PI / 2]), [a, PI, r + b])
    k.mirror(() => { k.at(.9, .45, -.95, () => leaf(3.5), [-.16, 1.95, .35]); k.at(.8, -.5, -1.0, () => leaf(2.4), [.42, 2.15, -.2]) })
  })
  rig.main = { group: root, move: {}, mouth: [[0, 0, 2]] }; rig.sockets = {}
} }

// ---------------------------------------------------------------- Sentry: a flat golden beetle with one lamp in its nose, two horns beside it, a great ball of light on its back and four pods with tails of light
models['sc2.protoss.sentry'] = { paint: { ...GOLD, main: '#d6a64a', trim: '#efce86', frame: '#63472a', panel: '#2b8fd0', metal: '#a07c45', glow: '#66dcff', glass: '#5a6cf5', accent: '#e9f6ff' }, build(rig) {
  const root = afloat(rig, 1.9, .18, 1); root.scale.setScalar(.72)
  rig.add('body', root, k => {
    // the bowl the ball lies in, and the jaw in front with a notch
    k.loft([{ y: -1.2, p: both([[0, 2.0], [1.3, 1.7], [1.7, .2], [1.2, -2.2], [0, -2.7]]) }, { y: -.4, p: both([[0, 3.1], [2.0, 2.4], [2.5, .2], [1.9, -2.7], [0, -3.4]]) }, { y: .35, p: both([[0, 2.9], [1.9, 2.2], [2.4, .2], [1.9, -2.6], [0, -3.3]]) }, { y: .75, p: both([[0, 2.4], [1.6, 1.9], [2.05, .2], [1.6, -2.2], [0, -2.8]]), hi: true }], { m: 'main' })
    k.at(0, -.72, 2.2, () => k.loft([{ y: -.62, p: both([[.42, 1.9], [1.5, 1.35], [1.9, -.6], [0, -.8]]) }, { y: .0, p: both([[.42, 2.15], [1.75, 1.45], [2.2, -.6], [0, -.8]]) }, { y: .36, p: both([[.42, 1.75], [1.5, 1.2], [1.9, -.6], [0, -.8]]), hi: true }], { m: 'trim' }))
    k.mirror(() => blade(k, [[1.5, -.75, 2.6, .5, .42], [1.15, -.85, 3.6, .56, .4], [.85, -1.15, 4.4, .4, .32], [.75, -1.7, 4.85, .05, .06]], { m: 'trim', cut: CUTS.bar })); k.at(0, -.7, 3.6, () => k.box(1.0, .6, .8, { m: 'frame', b: .1 }))
    // the cowl: a golden back between blue sides, under an arch with a ribbed crest behind it
    hide(k, form([[0, .35, 3.5, .5, .5, .5], [0, .65, 2.9, .8, .7, .7], [0, 1.0, 1.9, 1.0, .85, .9], [0, 1.25, .9, .95, .8, .9]]), { m: 'panel', n: 16 })
    blade(k, [[0, .95, 3.45, .42, .2], [0, 1.4, 2.8, .5, .24], [0, 1.95, 1.8, .52, .26], [0, 2.2, .8, .4, .24]], { m: 'main' }); k.one(() => { for (const z of [2.0, 1.75, 1.5]) k.at(0, 2.2 - (z - 1.5) * .2, z, () => k.box(.5, .08, .12, { m: 'ink', b: 0 }), [.25, 0, 0]) })
    k.mirror(() => {
      const A = blade(k, [[.55, .1, 3.7, .3, .3], [1.05, .7, 3.1, .34, .32], [1.4, 1.5, 2.0, .36, .34], [1.05, 2.35, .85, .36, .34], [0, 2.8, .45, .34, .32]], { m: 'main', ref: [1, -.4, 0], cut: CUTS.bar, seg: 4 }); inlay(k, A, { u: [.9, 3.6], w: .34, m: 'glow', h: .05, low: true }); inlay(k, A, { u: [.9, 3.6], w: .34, m: 'glow', h: .05 })
      const R = blade(k, [[1.5, .4, 1.5, .2, .4], [1.65, 1.5, 1.3, .24, .44], [1.25, 2.45, .5, .26, .46], [0, 3.05, .05, .26, .46]], { m: 'frame', ref: [0, 0, 1], cut: CUTS.bar, seg: 4 }); k.one(() => { for (let q = 1; q < 9; q++) { const v = q * .33; skin(k, [v - .03, v + .03].map(w => [[-1.04, -.7], [-1.04, 1.03], [1.04, 1.03], [1.04, -.7]].map(([a, b]) => R(w, a, b))), { m: 'ink' }) } })
      // the horn: out from under the cowl, then up to a point
      const H = blade(k, [[1.0, -.1, 2.9, .4, .34], [1.95, .1, 2.8, .56, .42], [3.0, .75, 2.4, .62, .46], [3.6, 1.8, 1.95, .56, .4], [3.6, 2.8, 1.65, .36, .28], [3.3, 3.8, 1.5, .02, .03]], { m: 'main', ref: [0, 0, 1], seg: 4 }); inlay(k, H, { u: [1.2, 3.9], w: .4, m: 'trim', h: .05 }); inlay(k, H, { u: [1.4, 3.6], w: .5, m: 'frame', h: .05, low: true })
      // the fender below it
      blade(k, [[1.5, -.7, 3.0, .4, .2], [2.3, -.65, 2.2, .62, .26], [2.75, -.55, 1.1, .5, .22], [2.9, -.45, .2, .1, .1]], { m: 'main', ref: [0, 1, 0] })
      blade(k, [[1.1, -1.25, 2.6, .2, .16], [2.6, -1.35, 1.4, .34, .22], [3.1, -1.25, -.4, .3, .2], [3.0, -1.0, -1.8, .03, .05]], { m: 'main', ref: [1, .3, 0] })
    })
    // the tail: a tall fin with a crystal at its top
    const T = blade(k, [[0, .2, -2.9, .6, .4], [0, 1.6, -3.3, .52, .4], [0, 2.9, -3.2, .4, .34], [0, 3.8, -2.8, .3, .26]], { m: 'main' }); inlay(k, T, { u: [.6, 2.3], w: .4, m: 'glow', h: .05 }); inlay(k, T, { u: [.6, 2.3], w: .4, m: 'glow', h: .05, low: true })
    blade(k, [[0, 3.0, -3.2, .3, .3], [0, 4.2, -2.75, .62, .3], [0, 6.0, -2.0, .02, .04]], { m: 'main' }); front(k, 0, 4.5, -2.36, () => k.loft([{ y: -.1, p: both([[0, -.95], [.44, .1], [0, 1.0]]) }, { y: .3, p: both([[0, -.5], [.18, .1], [0, .5]]) }], { m: 'glow' }), .42)
  })
  // the ball: a second one turns in it
  rig.add('gear', root, k => k.at(0, 2.45, -1.6, () => k.at(0, 0, 0, () => {
    ball(k, 1.1, { m: 'glow', n: 18 }); k.one(() => { for (const r of [[.5, 0, .3], [-.6, 0, -.5]]) k.at(0, 0, 0, () => k.lathe([[1.12, -.12], [1.2, -.1], [1.2, .1], [1.12, .12]], { n: 24, m: 'accent' }), r) })
    k.at(0, 0, 0, () => k.lathe([[1.62, -.14], [1.74, -.12], [1.74, .12], [1.62, .14]], { n: 28, m: 'accent' }), [.1, 0, .06])
    k.clear(() => ball(k, 2.15, { m: 'glass', n: 28, rings: 14 }), { full: .3 })
  }, [0, 0, 0], 1.1)))
  // four pods, each with a lit end and a tail of light like a hook
  rig.add('drive', root, k => k.mirror(() => {
    const pod = (pts, tip) => {
      const P = blade(k, pts, { m: 'main', ref: [0, 1, 0], seg: 4 }); inlay(k, P, { u: [1.5, 2.9], w: .6, m: 'panel', h: .05 }); inlay(k, P, { u: [1.8, 2.8], w: .36, m: 'glow', h: .1 }); inlay(k, P, { u: [1.5, 2.9], w: .6, m: 'panel', h: .05, low: true }); inlay(k, P, { u: [1.8, 2.8], w: .36, m: 'glow', h: .1, low: true })
      // the tail: up from the pod to a point far behind, and back down to a barb
      const [x, y, z] = pts[3], [X, Y, Z] = tip, at = (f, u) => [lerp(x, X, f), y + u, lerp(z, Z, f)], ref = [X - x, 0, Z - z]
      blade(k, [[...at(-.35, .3), .3, .14], [...at(.5, .75), .42, .14], [...at(1.5, 1.25), .3, .1], [...at(2.1, 1.6), .03, .04]], { m: 'glow', ref: [0, 1, 0] }); blade(k, [[...at(2.0, 1.58), .06, .06], [...at(1.45, .7), .36, .12], [...at(1.0, -.2), .3, .1], [...at(.7, -1.0), .03, .04]], { m: 'glow', ref })
    }
    pod([[2.1, -.55, 1.6, .5, .3], [3.1, -.4, .2, .78, .42], [3.95, -.1, -1.4, .7, .38], [4.45, .1, -2.5, .34, .2]], [5.0, 0, -3.5])
    pod([[1.7, .55, .2, .4, .3], [2.6, .85, -1.0, .66, .38], [3.2, 1.15, -2.3, .6, .34], [3.5, 1.35, -3.2, .3, .2]], [3.9, 0, -4.1])
  }))
  // the lamp in the nose
  rig.main = rig.add('main', root, k => k.at(0, .3, 3.55, () => { k.lathe([[.66, -.5], [.96, -.2], [.92, .16], [.66, .3]], { axis: 'z', n: 18, m: 'main', hi: [2] }); k.lathe([[.68, .2], [.58, .44], [.3, .58], [0, .62]], { axis: 'z', n: 18, m: 'glow', soft: true }) }, [-.12, 0, 0]))
  rig.main.mouth = [[0, .35, 4.2]]; rig.main.move = {}; rig.sockets = {}
} }

// ---------------------------------------------------------------- Disruptor: an orange ball of fire in a dark ring, with three loose shields around it: a white one with a blue eye below, and a wing with a red slit on each side
models['sc2.protoss.disruptor'] = { paint: { main: '#dfe7ee', frame: '#3b3f4a', trim: '#ff3d24', panel: '#2a9dbb', metal: '#767c8a', rubber: '#262932', glow: '#ff9a24', accent: '#4fe6ec', ink: '#0b0c10', glass: '#ff9320' }, build(rig) {
  const root = afloat(rig, 3.2, .2, .9); root.scale.setScalar(.84)
  rig.add('body', root, k => {
    // the shell of the core, open in front and behind
    k.lathe([[1.55, -1.45], [2.1, -.95], [2.32, -.2], [2.3, .5], [2.02, 1.15], [1.66, 1.35], [1.5, 1.1], [1.5, -1.2]], { axis: 'z', n: 16, m: 'frame', hi: [3] })
    k.lathe([[1.72, 1.28], [1.62, 1.44], [1.4, 1.4], [1.36, 1.1]], { axis: 'z', n: 16, m: 'metal' }); k.lathe([[1.36, -1.25], [1.72, -1.4]], { axis: 'z', n: 16, m: 'metal' })
    // small orange windows in the ring
    k.one(() => { for (const a of [-.42, -.14, .14, .42, 2.2, 2.45, 2.7, -2.2, -2.45, -2.7]) k.at(0, 0, 0, () => k.at(0, 1.92, 1.22, () => k.box(.26, .3, .14, { m: 'glow', b: .02 }), [-.75, 0, 0]), [0, 0, a]) })
    // the claw over its top: broken white plates that end in a beak at one side, and a leg edged in fire at the other
    const W = blade(k, [[1.0, 2.35, .7, .5, .3], [-.1, 2.75, .75, .95, .5], [-1.35, 2.3, .8, 1.05, .52], [-2.4, 1.2, .85, .85, .44], [-2.95, -.1, .9, .44, .3], [-3.1, -1.1, .9, .03, .05]], { m: 'main', ref: [0, 0, -1], seg: 4 })
    for (const u of [1.0, 1.95, 2.9]) skin(k, [u - .05, u + .05].map(v => [[-1.02, -.6], [-1.02, .5], [-.5, 1.03], [.5, 1.03], [1.02, .5], [1.02, -.6]].map(([a, b]) => W(v, a, -b))), { m: 'metal' }); inlay(k, W, { u: [.4, 4.2], w: .7, m: 'frame', h: .06 })
    const E = blade(k, [[.2, 2.65, .6, .6, .36], [1.4, 2.35, .7, .8, .46], [2.35, 1.3, .75, .74, .44], [2.6, .0, .75, .5, .34], [2.45, -1.1, .7, .2, .2]], { m: 'metal', ref: [0, 0, -1], cut: CUTS.bar, seg: 4 }); inlay(k, E, { u: [.5, 3.7], w: [.55, .88], m: 'glow', h: .07 }); inlay(k, E, { u: [.5, 3.7], w: [-.88, -.55], m: 'glow', h: .07 })
  })
  rig.main = rig.add('main', root, k => {
    ball(k, 1.02, { m: 'glow', n: 18 }); k.one(() => { k.lathe([[1.0, -.1], [1.1, -.08], [1.1, .08], [1.0, .1]], { n: 24, m: 'trim' }) }); k.at(0, 0, 0, () => k.lathe([[.34, .98], [.42, 1.08], [.3, 1.12], [.28, .98]], { axis: 'z', n: 12, m: 'main' }))
    k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, .74, .86, () => k.box(.13, .42, .1, { m: 'main', b: .02 }), [-.7, 0, 0]), [0, 0, i * PI / 2]) })
    k.clear(() => ball(k, 1.62, { m: 'glass', n: 24, rings: 12 }), { full: .42 }); k.mouth([0, 0, 1.7])
  })
  rig.main.mouth = [[0, 0, 1.7]]; rig.main.move = {}
  // the shields: they hang free around it
  const plate = (k, p, h, eye) => {
    // white rim over a blue one, a dark field, and what lies in it
    k.at(0, -h - .16, 0, () => k.plate(scaled(p, 1.03, 1.03), .3, { m: 'panel', b: .1, low: true })); k.at(0, -h, 0, () => k.plate(p, h, { m: 'main', b: .14 })); k.at(0, -.03, 0, () => k.plate(inset(p, .42), .1, { m: 'frame', b: .04 })); k.at(0, .06, 0, () => eye()); k.at(0, -h - .2, 0, () => k.plate(inset(p, .3), .3, { m: 'metal', b: .08, low: true }))
  }
  rig.add('sides', root, k => {
    k.at(0, -1.55, 2.35, () => plate(k, [[-3.15, -1.35], [-1.0, -1.05], [1.3, -1.5], [2.5, -1.2], [3.15, .2], [2.5, 1.7], [.9, 2.2], [-.9, 1.85], [-2.3, .5]], .42, () => {
      k.at(.05, 0, .3, () => { k.plate([[-1.75, -.7], [-.4, -1.05], [.9, -.8], [1.75, .1], [1.0, 1.0], [-.3, 1.1], [-1.2, .5]], .24, { m: 'metal', b: .1 }); k.at(0, .2, .02, () => { k.loft([{ y: 0, p: [[-1.25, -.4], [-.3, -.72], [.6, -.55], [1.28, .12], [.7, .68], [-.2, .74], [-.85, .35]] }, { y: .24, p: scaled([[-1.25, -.4], [-.3, -.72], [.6, -.55], [1.28, .12], [.7, .68], [-.2, .74], [-.85, .35]], .72) }], { m: 'accent' }) }) })
      k.one(() => { for (const [x, z, a] of [[1.95, -.7, .5], [2.25, -.05, .15], [2.1, .65, -.35], [1.55, 1.2, -.8], [.8, 1.55, -1.3]]) k.at(x, .02, z, () => k.box(.62, .14, .44, { m: 'metal', b: .05 }), [0, a, 0]) })
    }), [PI / 2 - .3, 0, .06])
    // the right one (seen from the front) hangs higher and further forward than the left one
    for (const [x, y, z, yaw, roll] of [[-3.7, .5, -.1, -.35, .2], [3.75, 1.7, .3, -.1, -.75]]) k.at(x, y, z, () => k.at(0, 0, 0, () => plate(k, both([[0, -2.5], [.75, -1.7], [1.25, -.3], [1.05, 1.0], [0, 2.1]]), .36, () => {
      k.plate(both([[.2, -1.35], [.62, -.7], [.58, .75], [.2, 1.1]]), .26, { m: 'metal', b: .1 }); k.at(0, .24, 0, () => { k.plate(both([[.08, -1.05], [.2, -.3], [.14, .75]]), .14, { m: 'trim', b: .04 }) })
      k.mirror(() => k.at(.78, .02, -.5, () => k.plate([[-.08, -.8], [.1, -.55], [.16, .3], [-.02, .5]], .14, { m: 'accent', b: .03 })))
    }), [0, roll, 0]), [PI / 2 - .1, yaw, 0])
  })
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Archon: a giant of white energy without legs, in dark armour with a tall hood and shoulder plates, great fists, all in blue fire
models['sc2.protoss.archon'] = { paint: { main: '#5f594f', frame: '#33302e', trim: '#9b9282', panel: '#36b4e6', metal: '#d3e8ff', rubber: '#23201f', glow: '#7ff0ff', accent: '#ffffff', ink: '#0a0a10', glass: '#3d78ff' }, build(rig) {
  const root = afloat(rig, .4, .16, .7); root.scale.setScalar(.74)
  rig.add('body', root, k => {
    // the armour that hangs below the belt
    k.mirror(() => { const A = blade(k, [[.35, 3.3, .35, .2, .16], [.95, 2.6, .5, .5, .24], [.8, 1.8, .55, .44, .22], [.35, 1.1, .5, .05, .08]], { m: 'main' }); for (const low of [true, false]) inlay(k, A, { u: [.7, 2.2], w: .5, m: 'glow', h: .06, low }) })
    const D = blade(k, [[0, 2.5, .8, .1, .16], [0, 1.6, .9, .82, .28], [0, .7, .7, .5, .22], [0, -.2, .4, .03, .05]], { m: 'main' }); for (const low of [true, false]) inlay(k, D, { u: [.6, 2.4], w: .55, m: 'glow', h: .06, low })
    // the belt: a shield with a boss, points at both sides
    stack(k, [[3.1, .6, .6], [3.9, 1.35, 1.05], [4.5, 1.15, .95]], { m: 'main', n: 10, soft: false })
    k.mirror(() => { const B = blade(k, [[.3, 3.5, 1.1, .4, .24], [1.1, 4.0, .95, .5, .28], [1.8, 4.5, .4, .4, .26], [2.4, 4.9, .1, .03, .05]], { m: 'main', ref: [0, 1, 0] }); inlay(k, B, { u: [1.0, 2.2], w: .3, m: 'glow', low: true, h: .06 }); inlay(k, B, { u: [1.0, 2.2], w: .3, m: 'glow', h: .06 }) })
    front(k, 0, 4.1, 1.1, () => { k.plate(both([[0, -.95], [.62, -.4], [.6, .5], [0, 1.6]]), .4, { m: 'main', b: .14 }); k.at(0, .38, .0, () => gem(k, .26, .48, { m: 'trim', rim: 'frame', e: .16 })) }, -.05)
    // the body of light between belt and breast
    stack(k, [[4.3, .9, .75], [5.0, .82, .7], [5.7, 1.15, .85]], { m: 'metal' })
    // the breast plate, open below, with a stone and two lamps
    const p = both([[1.1, -1.2], [2.0, -.8], [2.2, .2], [1.4, 1.1], [0, 1.45]])
    k.loft([{ y: 5.7, p: scaled(p, .56) }, { y: 6.4, p: scaled(p, .86) }, { y: 7.2, p }, { y: 7.7, p: scaled(p, .72), hi: true }], { m: 'main' })
    front(k, 0, 6.9, 1.35, () => { k.plate(both([[0, -1.0], [.5, -.5], [.52, .4], [0, 1.05]]), .34, { m: 'trim', b: .1 }); k.at(0, .32, 0, () => gem(k, .2, .46, { m: 'main', rim: 'frame', e: .14 })) }, -.06)
    k.mirror(() => front(k, 1.55, 6.9, 1.15, () => { k.plate(both([[0, -1.15], [.52, -.1], [0, 1.45]]), .34, { m: 'main', b: .1 }); k.at(0, .32, .02, () => k.plate(both([[0, -.72], [.28, -.05], [0, .85]]), .12, { m: 'glow', b: .03 })) }, -.04))
    k.mirror(() => {
      // the shoulder: a plate far out, blue on top, with a tall lit fin at its end
      const S = blade(k, [[.9, 7.45, 0, 1.0, .26], [2.2, 7.8, .05, 1.35, .32], [3.5, 7.35, .1, 1.45, .32], [4.35, 6.6, .1, .9, .24]], { m: 'main', ref: [0, 0, -1] }); inlay(k, S, { u: [.4, 2.4], w: .62, m: 'panel', h: .06 }); inlay(k, S, { u: [.5, 2.2], w: [.2, .42], m: 'glow', h: .12 })
      const F = blade(k, [[3.7, 7.2, -.1, 1.15, .22], [4.0, 8.2, -.15, 1.0, .24], [3.75, 9.2, -.3, .62, .2], [3.35, 9.9, -.45, .2, .12]], { m: 'main', ref: [-.35, 0, 1], seg: 4 }); for (const low of [true, false]) inlay(k, F, { u: [.2, 2.05], w: .8, m: 'panel', h: .07, low, blunt: true })
    })
  })
  const tur = rig.node(root, [0, 7.5, .3])
  rig.add('turret', tur, k => {
    k.at(0, .55, .25, () => face(k, { m: 'metal', eye: 'panel', skull: false }), [-.12, 0, 0], [.88, 1.05, .85])
    // the hood: a dark shell behind the head, its rim in two lines of light, a stone on its point
    hide(k, form([[0, -.6, -.7, .9, .6, .5], [0, .8, -.8, 1.2, .8, .7], [0, 2.1, -.65, 1.0, .75, .7], [0, 3.1, -.3, .4, .4, .4]]), { m: 'frame', n: 14 })
    k.mirror(() => {
      const H = blade(k, [[.45, -.95, 1.35, .2, .3], [1.05, .1, 1.0, .3, .6], [1.25, 1.2, .6, .3, .72], [.95, 2.3, .35, .28, .66], [.0, 3.45, .2, .2, .4]], { m: 'main', ref: [.6, 0, .8], seg: 5 }); for (const low of [true, false]) { inlay(k, H, { u: [.5, 3.7], w: [.2, .7], m: 'glow', h: .07, low }) }
      const O = blade(k, [[1.2, -.4, .3, .2, .3], [1.75, .8, -.1, .3, .66], [1.65, 2.0, -.4, .3, .66], [.9, 3.0, -.5, .24, .5], [.1, 3.5, -.45, .1, .2]], { m: 'main', ref: [.5, 0, .85], seg: 5 }); for (const low of [true, false]) inlay(k, O, { u: [.4, 3.6], w: .6, m: 'panel', h: .06, low })
    })
    k.at(0, 3.95, .15, () => { for (const e of [0, PI]) k.at(0, 0, 0, () => front(k, 0, 0, 0, () => { k.plate(both([[0, -.85], [.46, 0], [0, .75]]), .22, { m: 'main', b: .08 }); k.at(0, .2, 0, () => gem(k, .15, .24, { m: 'trim', rim: 'frame', e: .1, h: .1 })) }), [0, e, 0]) })
  })
  // the arms of light, with a dark cuff and a fist on each
  rig.main = rig.add('main', root, k => {
    const armOf = (P, H, R) => { taper(k, P, { m: 'metal', n: 10, seg: 4 }); k.at(...H, () => { knuckles(k, { m: 'metal', s: 1.5 }); k.at(0, 0, -1.0, () => k.lathe([[.95, -.9], [1.3, -.5], [1.42, .55], [1.15, .62], [.8, .2]], { axis: 'z', n: 8, m: 'main', hi: [2] })); for (const e of [1, -1]) k.at(e * 1.25, 0, -.8, () => k.box(.2, .9, .9, { m: 'panel', b: .06 })) }, R) }
    armOf([[2.5, 6.9, 0, .72], [3.3, 6.0, .3, .74], [3.9, 5.0, 1.0, .62], [4.2, 4.7, 2.0, .5]], [4.35, 4.5, 3.1], [.15, .1, .2]); k.at(0, 0, 0, () => armOf([[2.5, 6.9, 0, .72], [3.7, 6.2, -.1, .74], [4.8, 5.7, .1, .62], [5.4, 5.5, .8, .5]], [5.8, 5.4, 1.8], [.05, .35, .2]), [0, 0, 0], [-1, 1, 1])
    k.mouth([0, 4.8, 3.4])
  })
  rig.main.mouth = [[4.35, 4.5, 4], [-5.9, 5.4, 2.8]]; rig.main.move = {}
  // the fire: tongues that rise around him
  rig.add('gear', root, k => {
    // x, y, z: its foot, r: how thick, a: how far it leans out, l: how long, c: how its tip curls
    const tongue = (x, y, z, r, a, l, c, m = 'glass') => { const s = Math.sin(a), q = Math.cos(a); hide(k, form([[x * .8, y - r * .6, z * .8, .05, .05, .05], [x, y + .1 * l, z, r * .85, r * .7, r * .7], [x + s * l * .32, y + q * l * .32, z - .1, r, r * .75, r * .75], [x + s * l * .56 + c * .5, y + q * l * .56, z - .2, r * .7, r * .55, r * .55], [x + s * l * .8 + c * .15, y + q * l * .8, z - .1, r * .36, r * .32, r * .32], [x + s * l + c * 1.2, y + q * l, z - .3, .03, .03, .03]]), { m, n: 14, seg: 4 }) }
    k.clear(() => {
      for (const t of [[-1.1, 2.2, -1.5, 1.9, -.12, 10.6, -.4], [1.3, 2.6, -1.6, 1.8, .16, 9.4, .5], [-2.6, 2.4, -1.2, 1.6, -.46, 8.4, .7], [2.8, 2.4, -1.2, 1.6, .5, 8.0, -.7], [-3.4, 3.2, -.8, 1.1, -.95, 4.8, .9], [3.4, 3.2, -.8, 1.1, .95, 4.8, -.9], [0, 1.6, -2.6, 1.5, .06, 7.6, -.5], [-2.3, 6.2, -1.6, 1.0, -.4, 6.2, -.8], [2.5, 6.2, -1.6, 1.0, .36, 5.8, .8], [-4.3, 2.0, -1.4, 1.3, -.42, 6.4, -.7], [4.3, 2.0, -1.4, 1.3, .42, 6.4, .7]]) tongue(...t)
      for (const e of [1, -1]) tongue(e * 5.0, 4.4, .2, .75, e * .5, 3.4, e * .5)
      tongue(0, .6, -.4, 1.5, 0, 6.2, .3, 'panel')
    }, { full: .4 })
  })
  rig.sockets = {}
  return { tur }
} }
