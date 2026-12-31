// Units of MechWarrior and BattleTech: walking tanks of slabs and round joints, each known by its own outline.
import { rect, oval, both, scaled } from '../shape.js'
import { sec, hull, fin, skin, ball, dome, canopy, wing } from '../forms.js'
import { walk, trooper } from '../frames.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
export const front = (k, x, y, z, fn, tilt = 0, yaw = 0) => k.at(x, y, z, () => k.at(0, 0, 0, fn, [PI / 2 + tilt, 0, 0]), [0, yaw, 0])
/** Turns a plate to the outer side (+X): x goes down, z stays forward. */
export const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
export const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .12, ...o })
/** Slabs with cut corners on top of each other: [y, width, depth, z, worn]. */
export const pile = (k, rows, { c = .24, m = 'main', x = 0 } = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(rect(w, d, Math.min(w, d) * c), 1, 1, x, z), hi })), { m })
/** The same with round corners. */
export const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 14), 1, 1, 0, z), hi })), { soft: true, ...o })
/** A round joint across the unit, with a slot in its cap. w: half as wide. */
export const disc = (k, r, w, m = 'main', slot = true) => { k.lathe([[0, -w], [r * .9, -w], [r, -w + .1], [r, w - .1], [r * .9, w], [r * .74, w], [r * .74, w - .1], [0, w - .1]], { axis: 'x', n: 20, m, hi: [1, 3] }); k.mirror(() => { k.lathe([[r * .7, w - .12], [r * .66, w + .04], [0, w + .04]], { axis: 'x', n: 16, m: 'metal', hi: [0] }); if (slot) k.at(w + .05, 0, 0, () => k.box(.06, r * .16, r * 1.0, { m: 'ink', b: 0 }), [.7, 0, 0]) }) }
/** The end of a barrel or a tube, facing +Z: a rim and a hole. */
export const bore = (k, x, y, z, r, m = 'metal', hole = 'ink') => k.at(x, y, z, () => { k.lathe([[r * .9, -.2], [r, -.12], [r, .06], [r * .7, .06], [r * .62, -.06]], { axis: 'z', n: 12, m, hi: [2] }); k.lathe([[r * .66, -.05], [0, -.05]], { axis: 'z', n: 12, m: hole }) })
/** A field of launch tubes in a frame, facing +Z. */
export const rack = (k, w, h, cols, rows, { r = .24, m = 'frame', tip = 'metal', hole = 'ink', b = .16, skip } = {}) => { k.box(w, h, .3, { m, b: .08 }); k.at(0, 0, .16, () => k.one(() => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (!skip?.(i, j)) { const x = (i - (cols - 1) / 2) * (w - b * 2) / cols, y = (j - (rows - 1) / 2) * (h - b * 2) / rows; k.at(x, y, 0, () => { k.lathe([[r * 1.0, -.04], [r, .08], [r * .74, .08]], { axis: 'z', n: 10, m: tip }); k.lathe([[r * .76, .05], [0, .05]], { axis: 'z', n: 10, m: hole }) }) } })) }
/** Dark slots above each other on a surface that faces up. */
export const slots = (k, w, n, gap = .3, m = 'ink') => k.one(() => { for (let i = 0; i < n; i++) k.at(0, 0, (i - (n - 1) / 2) * gap, () => k.box(w, .06, gap * .42, { m, b: 0 })) })
/** A plate with a cross of ribs on it. */
const crossed = (k, w, l, m = 'trim') => { k.plate(rect(w, l, w * .16), .22, { m, b: .07 }); const a = Math.atan2(w, l), d = Math.hypot(w, l) * .74; for (const t of [a, -a]) k.at(0, .24, 0, () => k.box(.15, .1, d, { m: 'frame', b: .02 }), [0, t, 0]) }

/** A pane of glass on the slanted cheek of a hull made of sec(...): from z0 to z1, and across it from a to b (0 at the roof, 1 at the side). [a, b] can differ at both ends. */
const pane = (k, secs, z0, z1, [a, b], [c, d] = [a, b], { m = 'glass', h = .07 } = {}) => k.mirror(() => {
  const at = (z, t) => { const i = Math.max(1, secs.findIndex(r => r[0][2] >= z)), u = (z - secs[i - 1][0][2]) / (secs[i][0][2] - secs[i - 1][0][2]), q = j => secs[i - 1][j].map((x, n) => x + (secs[i][j][n] - x) * u), A = q(1), B = q(2); return A.map((x, n) => x + (B[n] - x) * t) }
  const ring = (z, t0, t1) => { const A = at(z, t0), B = at(z, t1), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [(A[1] - B[1]) / l, (B[0] - A[0]) / l], o = (P, e) => [P[0] + n[0] * e, P[1] + n[1] * e, P[2]]; return [o(A, h), o(B, h), o(B, -.2), o(A, -.2)] }
  skin(k, [ring(z0, a, b), ring((z0 + z1) / 2, (a + c) / 2, (b + d) / 2), ring(z1, c, d)], { m, hi: [] })
})

/** Two legs. hip: [x, y, z], foot: [x, z left, z right], bend: -1 for a knee behind. make: the pieces of a leg. */
export const legs = (rig, o, make) => walk(rig, 'soviet', { stride: o.stride ?? 5, duty: .6, lift: o.lift ?? 1.1, bob: o.bob ?? .14, sway: o.sway ?? .25, tilt: .015, rams: false, make, legs: [1, -1].map((s, i) => ({ s, hip: [s * o.hip[0], o.hip[1], o.hip[2] ?? 0], foot: [s * o.foot[0], o.foot[1 + i]], a: o.a, b: o.b, h: o.h, w: o.w ?? 1, bend: o.bend ?? 1, yaw: s * (o.toe ?? .12), at: i * .5 })) })
/**
 * An arm on the torso that swings along on the move. at: the shoulder, out, fwd and turn: how it hangs, bend: the elbow, a: the length of the upper arm.
 * D: { pad, upper(k, a), fore(k) } hang down from their joints. gun(k): what is drawn as a weapon on the lower arm. Returns the joints and the weapon.
 */
export function arm(rig, tur, s, { at, out = .14, fwd = 0, turn = 0, bend = .3, a, swing = .12, stride = 5, tag = 'main' }, D) {
  const sh = rig.node(tur, [s * at[0], at[1], at[2]], [-fwd, s * turn, s * out]), el = rig.node(sh, [0, -a, 0], [-bend, 0, 0]), put = (t, n, fn) => rig.add(t, n, k => k.at(0, 0, 0, () => fn(k, a), [0, 0, 0], [s, 1, 1]))
  if (D.pad) put('turret', sh, D.pad); put('turret', sh, D.upper); if (D.fore) put('turret', el, D.fore)
  const gun = D.gun && put(tag, el, D.gun)
  if (swing) rig.tick.push(o => { sh.rotation.x = -fwd + s * Math.sin((o.roll ?? 0) / stride * 2 * PI) * swing * Math.min(1, o.moving ?? 0) })
  return { sh, el, gun: gun && { ...gun, dir: [0, -1, 0] } }
}
/** A shut hand at the end of an arm that hangs down: the fingers at the front. */
export const fist = (k, y, c = 1, m = 'frame') => k.at(0, y, 0, () => { k.at(-.1, -.5, 0, () => k.box(1.05, 1.1, 1.5, { m, b: .16 })); k.one(() => { for (let i = 0; i < 4; i++) k.at(-.3, -.95, .57 - i * .38, () => { k.box(1.15, .62, .34, { m: 'metal', b: .1 }); k.at(-.52, .4, 0, () => k.box(.36, .7, .34, { m: 'metal', b: .1 })) }) }); k.at(-.5, -.35, .85, () => k.box(.5, .8, .4, { m: 'metal', b: .1 }), [0, 0, .3]) }, [0, 0, 0], c)

// ---------------------------------------------------------------- Atlas: a skull for a head between two huge round shoulders, a big gun on its right hip, legs like towers
models['mechwarrior.inner-sphere.atlas'] = { paint: { main: '#8d7a5e', frame: '#35322f', trim: '#b7a684', panel: '#55606b', metal: '#7d7b76', rubber: '#24221f', glow: '#ff3b1f', accent: '#ece6d4', ink: '#0b0908', glass: '#ff5a2a' }, build(rig) {
  const frame = legs(rig, { hip: [2.0, 7.0], foot: [2.55, .6, -.5], a: 2.9, b: 3.15, h: 1.35 }, {
    hip: k => disc(k, 1.1, 1.0, 'frame', false),
    thigh(k, a) {
      pile(k, [[-a - .2, 1.4, 1.5], [.4, 1.5, 1.6]], { m: 'frame' })
      pile(k, [[-a + .6, 2.0, 2.1, .1], [-a + .95, 2.45, 2.5, .1], [-.1, 2.6, 2.6, 0], [.75, 2.35, 2.2, -.1], [.9, 2.1, 2.0, -.1, true]])
      front(k, .05, -.55, 1.2, () => crossed(k, 1.9, 1.75), -.03)
    },
    knee(k) { disc(k, .85, 1.15, 'panel'); front(k, 0, .15, .85, () => { k.plate(both([[.85, -1.0], [1.05, -.2], [.9, .9]]), .42, { m: 'trim', b: .12 }); k.at(0, .42, -.05, () => k.plate(rect(1.1, 1.0, .2), .16, { m: 'panel', b: .06 })) }, -.12) },
    shin(k, b) {
      pile(k, [[-b - .1, 1.4, 1.5], [-.2, 1.5, 1.6]], { m: 'frame' })
      pile(k, [[-b + .35, 2.5, 2.7, .05], [-b + .9, 2.6, 2.8, 0], [-1.0, 2.35, 2.45, -.05], [-.55, 2.1, 2.0, -.1, true]])
      front(k, 0, -b * .52, 1.28, () => { k.plate(both([[.55, -.9], [.8, -.6], [.8, .8], [.6, 1.0]]), .26, { m: 'trim', b: .08 }); k.at(0, .27, .1, () => slots(k, .9, 3, .34)) }, -.07)
      k.mirror(() => outer(k, 1.2, -b * .5, -.1, () => k.plate(rect(1.5, 1.5, .3), .2, { m: 'panel', b: .06 })))
    },
    foot(k, h) {
      disc(k, .7, 1.0, 'frame', false)
      const p = both([[1.0, -1.5], [1.35, -1.0], [1.35, .9], [1.15, 1.3]])
      k.loft([{ y: -h, p }, { y: -h + .5, p }, { y: -h + .95, p: scaled(p, .8, .74) }, { y: -.1, p: scaled(p, .6, .5) }], { m: 'frame' })
      // three thick toes and a cuff over the ankle
      for (const [x, t] of [[-.92, -.1], [0, 0], [.92, .1]]) k.at(x, -h, 1.55, () => slice(k, [[-.9, .1], [1.1, 0], [1.1, .45], [.3, .95], [-.9, 1.05]], .82, { m: 'trim' }), [0, t, 0])
      pile(k, [[-h + .85, 2.5, 2.3, -.1], [-h + 1.35, 2.6, 2.4, -.05], [-h + 1.6, 2.2, 2.0, -.1, true]])
    },
  })
  rig.add('body', frame, k => {
    pile(k, [[6.0, 2.2, 2.0], [6.7, 3.4, 2.6], [7.5, 3.6, 2.8], [8.1, 3.0, 2.4]], { m: 'frame' })
    // the wedge in front and the belt
    front(k, 0, 7.3, 1.2, () => { k.plate(both([[1.1, -.7], [1.0, .2], [.55, 1.6]]), .5, { m: 'main', b: .14 }); k.at(0, .5, 0, () => k.plate(both([[.5, -.6], [.45, .3], [.25, 1.1]]), .2, { m: 'trim', b: .06 })) }, -.04)
    pile(k, [[7.45, 5.0, 3.3], [7.7, 5.3, 3.6], [8.15, 5.3, 3.6], [8.35, 4.9, 3.2, 0, true]], { m: 'main', c: .3 })
    k.mirror(() => front(k, 1.75, 7.9, 1.68, () => k.plate(rect(1.2, .6, .12), .2, { m: 'panel', b: .06 }), 0, .1))
  })
  const tur = rig.node(frame, [0, 8.2, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.7, -.1], [1.7, .5], [1.5, .6]], { n: 16, m: 'frame' })
    pile(k, [[.3, 3.8, 2.9], [.9, 4.7, 3.6, .1], [2.4, 5.6, 4.1, .1], [3.7, 5.6, 3.8], [4.3, 5.0, 3.2, -.2], [4.45, 4.7, 2.9, -.2, true]], { c: .26 })
    // the breast plate, with a row of square hatches and lights under it
    skin(k, [[[-1.9, .75, 1.9], [1.9, .75, 1.9], [2.25, 1.3, 2.0], [2.35, 2.9, 2.0], [-2.35, 2.9, 2.0], [-2.25, 1.3, 2.0]], [[-1.35, .95, 2.75], [1.35, .95, 2.75], [1.65, 1.35, 3.0], [1.6, 2.75, 2.75], [-1.6, 2.75, 2.75], [-1.65, 1.35, 3.0]]], { m: 'trim' })
    front(k, 0, 2.15, 2.86, () => { for (const x of [-.95, 0, .95]) k.at(x, 0, 0, () => crossed(k, .8, .75, 'main')) }, .16)
    k.mirror(() => k.at(.85, 1.28, 2.98, () => k.lathe([[.22, -.1], [.22, .1], [0, .14]], { axis: 'z', n: 10, m: 'accent' })))
    k.mirror((s) => {
      // cheeks beside the head, full of launch tubes
      k.at(1.95, 3.65, 1.35, () => { pile(k, [[-1.0, 1.7, 1.9], [.5, 1.7, 1.9], [.95, 1.3, 1.4, -.1, true]]); k.at(0, -.2, .95, () => rack(k, 1.4, 1.35, 3, 3, { r: .19, m: 'panel', tip: 'frame' }), [-.12, 0, 0]) }, [-.12, .16, -.12])
      // ribs at the waist and the big round joint of the arm
      k.at(2.35, 1.35, 1.5, () => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, i * .27, 0, () => k.box(.9, .14, .8, { m: 'frame', b: .03 }), [0, .5, .3]) }))
      k.at(2.7, 3.1, -.1, () => k.lathe([[1.15, 0], [1.15, .8], [.9, 1.0], [0, 1.0]], { axis: 'x', n: 16, m: 'frame', hi: [1] }))
    })
    // the back: heat sinks and two rear lasers
    k.at(0, 2.6, -2.0, () => { k.box(3.4, 2.6, .9, { m: 'panel', b: .2 }); k.mirror(() => { k.at(.85, .1, -.46, () => k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .8 - i * .4, 0, () => k.box(1.1, .16, .12, { m: 'ink', b: 0 })) })); k.at(.5, -1.0, -.4, () => k.lathe([[.24, 0], [.24, -.7], [0, -.7]], { axis: 'z', n: 10, m: 'metal' })) }) })
    // missiles on its left hip
    k.at(2.75, .95, 1.3, () => { k.box(1.3, 1.7, 1.8, { m: 'main', b: .2 }); k.at(0, 0, .9, () => rack(k, 1.0, 1.4, 2, 3, { r: .2, m: 'panel', tip: 'frame' })) })
  })
  // the head: a skull
  const head = rig.node(tur, [0, 5.0, .75], [.08, 0, 0])
  rig.add('turret', head, k => {
    k.at(0, -.9, -.3, () => k.lathe([[1.4, -.6], [1.4, .5], [1.1, .7]], { n: 14, m: 'frame' }))
    k.at(0, .15, -.1, () => ball(k, 1.5, { m: 'accent' }), [0, 0, 0], [1, .98, 1.05])
    // the face: brow, sockets that glow, a nose, cheekbones and teeth
    k.mirror(() => {
      k.at(.6, .02, 1.12, () => { k.box(.86, .72, .6, { m: 'ink', b: .1 }); k.at(.02, -.02, .29, () => k.box(.5, .32, .12, { m: 'glow', b: .04 })) }, [0, .3, .14])
      k.at(.66, .54, 1.18, () => k.box(1.05, .3, .5, { m: 'accent', b: .1 }), [.2, .32, .22])
      k.at(1.02, -.62, .85, () => k.box(.5, .5, .9, { m: 'accent', b: .12 }), [0, .3, .3])
      k.at(1.45, -.1, -.1, () => k.lathe([[.5, 0], [.5, .22], [.36, .32], [0, .32]], { axis: 'x', n: 14, m: 'panel', hi: [1] }))
    })
    front(k, 0, -.38, 1.36, () => k.plate([[0, -.32], [.24, .2], [-.24, .2]], .12, { m: 'ink', b: 0 }), -.1)
    k.at(0, -.98, .72, () => { k.box(1.66, .8, 1.2, { m: 'frame', b: .12 }); k.one(() => { for (let i = 0; i < 5; i++) for (const y of [.17, -.2]) k.at((i - 2) * .31, y, .6 - Math.abs(i - 2) * .05, () => k.box(.26, .32, .2, { m: 'accent', b: .05 })) }) })
    k.at(0, -1.5, .7, () => k.box(1.3, .3, 1.1, { m: 'accent', b: .1 }))
    // the dish at its right ear and two aerials
    k.at(-1.5, .9, -.4, () => { k.lathe([[.2, -.3], [.62, 0], [.68, .12], [.56, .12], [.1, -.1], [0, -.1]], { axis: 'z', n: 16, m: 'trim', hi: [1, 2] }); k.at(0, 0, 0, () => ball(k, .16, { m: 'glow', n: 8, rings: 5 })) })
    for (const [x, h] of [[1.15, 1.9], [-1.0, 1.3]]) k.at(x, .9, -.9, () => k.lathe([[.08, 0], [.05, h], [0, h]], { n: 6, m: 'metal' }), [-.12, 0, x > 0 ? -.1 : .1])
  })
  const D = {
    pad(k) { k.at(.65, .35, 0, () => { dome(k, 1.9, 1.75, { m: 'main', n: 18 }); k.lathe([[1.75, -.95], [2.02, -.85], [2.02, -.1], [1.85, .1]], { n: 18, m: 'trim', hi: [0, 2] }); k.lathe([[1.8, -.9], [0, -.6]], { n: 18, m: 'frame' }); k.at(0, 1.5, 0, () => k.box(.5, .5, 2.6, { m: 'panel', b: .12 })); front(k, 0, .75, 1.5, () => k.plate(rect(1.2, .9, .16), .24, { m: 'panel', b: .06 }), .62) }, [0, 0, -.2]) },
    upper(k, a) { pile(k, [[-a - .2, 1.3, 1.4], [0, 1.4, 1.5]], { m: 'frame' }); pile(k, [[-a + .35, 1.7, 1.8], [-a + .7, 1.95, 2.05], [-.6, 1.95, 2.05]], { m: 'main' }) },
    fore(k) {
      k.lathe([[0, -.95], [.7, -.95], [.8, -.85], [.8, .85], [.7, .95], [0, .95]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] })
      pile(k, [[-3.0, 1.7, 1.9, .05], [-2.6, 2.05, 2.3, .05], [-1.0, 2.2, 2.4, 0], [-.45, 1.8, 1.9, 0, true]])
      front(k, 0, -1.75, 1.12, () => crossed(k, 1.5, 1.6), 0)
      fist(k, -2.9, 1.15)
    },
    // a laser along the outside of the lower arm
    gun(k) { k.at(1.25, -1.6, 0, () => { k.box(.7, 2.4, 1.3, { m: 'panel', b: .16 }); k.at(0, -1.2, 0, () => bore(k, 0, 0, 0, .32, 'metal', 'glow'), [PI / 2, 0, 0]) }) },
  }
  const pose = { at: [4.05, 3.3, -.1], a: 2.6, out: .3, fwd: -.05, bend: .42, turn: -.1 }
  const L = arm(rig, tur, 1, { ...pose, tag: 'secondary' }, D); arm(rig, tur, -1, { ...pose, tag: 'secondary' }, D)
  rig.second = { ...L.gun, mouth: [[1.25, -2.9, 0]] }
  // the cannon on its right hip
  const gun = rig.add('main', tur, k => { k.at(-2.7, 1.15, .9, () => { k.box(1.5, 1.7, 2.2, { m: 'main', b: .22 }); k.at(-.1, .95, -.1, () => k.box(.9, .4, 1.6, { m: 'panel', b: .1 })); k.moving('recoil', [0, 0, 1], () => k.at(0, 0, 1.0, () => { k.lathe([[.62, 0], [.62, 1.5], [.78, 1.6], [.78, 2.2], [.6, 2.3], [.46, 2.3], [.42, 1.5], [0, 1.5]], { axis: 'z', n: 14, m: 'metal', hi: [3] }); k.lathe([[.68, .5], [.68, .9]], { axis: 'z', n: 14, m: 'frame' }) })) }) })
  rig.main = { ...gun, mouth: [[-2.7, 1.15, 4.2]] }
  return { tur }
} }

/** A foot of toes that spread out: each [angle, length]. w: how wide a toe is. */
const talon = (k, h, toes, { w = .9, m = 'main', tip = 'frame', up = .9, r = .7 } = {}) => {
  disc(k, r, r * 1.15, 'frame', false)
  stack(k, [[-h, 1.15, 1.15], [-h + .5, 1.15, 1.15], [-.1, r * .8, r * .8]], { m: 'frame', n: 10, soft: false })
  for (const [t, l] of toes) k.at(0, -h, 0, () => { slice(k, [[.3, .05], [l, 0], [l, .42], [l * .58, up], [.35, up * 1.25]], w, { m }); k.at(0, 0, 0, () => slice(k, [[l - .5, .02], [l + .28, 0], [l + .22, .3], [l - .4, .56]], w * .78, { m: tip })) }, [0, t, 0])
}

// ---------------------------------------------------------------- Catapult: an egg with a glass nose on bird legs, and two big missile boxes held up beside it like ears
models['mechwarrior.liao.catapult'] = { paint: { main: '#c9992c', frame: '#2f3134', trim: '#8c8f90', panel: '#565b5f', metal: '#a3a6a8', rubber: '#232426', glow: '#62e0b0', accent: '#e8dcb4', ink: '#0b0b0c', glass: '#ff8a2e' }, build(rig) {
  const frame = legs(rig, { hip: [2.75, 6.6], foot: [3.0, .95, -.35], a: 2.7, b: 3.7, h: 1.35, bend: -1, toe: .1, sway: .3 }, {
    hip(k) { disc(k, 1.38, .95); k.lathe([[1.3, -.5], [1.44, -.42], [1.44, .3], [1.3, .38]], { axis: 'x', n: 20, m: 'panel', hi: [0, 2] }) },
    thigh(k, a) { pile(k, [[-a, 1.5, 1.5], [-.4, 1.7, 1.8]], { m: 'frame' }); pile(k, [[-a + .5, 1.8, 1.9], [-a + .8, 2.0, 2.1], [-.9, 2.0, 2.2]], { m: 'panel' }) },
    knee(k) { disc(k, 1.0, 1.05); front(k, 0, .15, .7, () => k.plate(both([[.6, -.8], [.8, 0], [.6, .8]]), .4, { m: 'panel', b: .1 }), .2) },
    shin(k, b) {
      pile(k, [[-b - .1, 1.3, 1.4], [-.3, 1.3, 1.4]], { m: 'frame' })
      // a heavy cuff that gets wider to the foot, with bars down its front
      pile(k, [[-b + .25, 2.2, 2.3, .1], [-b + .8, 2.5, 2.7, .12], [-1.5, 2.0, 2.2, .05], [-1.0, 1.6, 1.7, 0, true]])
      front(k, 0, -b * .6, 1.3, () => { k.plate(both([[.62, -1.0], [.95, .75], [.8, 1.0]]), .22, { m: 'trim', b: .08 }); k.at(0, .24, 0, () => slots(k, .95, 5, .32)) }, -.13)
      k.mirror(() => outer(k, 1.1, -b * .62, 0, () => k.plate(rect(1.4, 1.3, .3), .24, { m: 'panel', b: .07 }), -.1))
    },
    foot: (k, h) => talon(k, h, [[.3, 2.7], [-.3, 2.7], [1.25, 1.6], [-1.25, 1.6], [PI, 1.5]], { w: .95, m: 'panel', tip: 'trim', up: .95 }),
  })
  rig.add('body', frame, k => {
    k.at(0, 6.65, 0, () => { k.lathe([[0, -1.9], [.85, -1.9], [.85, 1.9], [0, 1.9]], { axis: 'x', n: 14, m: 'frame' }); pile(k, [[-1.05, 2.0, 1.9], [-.5, 2.7, 2.5], [.6, 2.7, 2.5], [1.0, 2.1, 2.1]], { m: 'panel' }); front(k, 0, -.1, 1.2, () => { k.plate(rect(1.7, 1.0, .2), .22, { m: 'main', b: .07 }); k.at(0, .23, 0, () => slots(k, 1.1, 3, .28)) }) })
    k.lathe([[1.0, 7.4], [1.0, 8.2]], { n: 14, m: 'frame' })
  })
  const tur = rig.node(frame, [0, 8.0, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.6, -.15], [1.6, .3], [1.3, .5]], { n: 18, m: 'panel', hi: [1] })
    // the egg: a hunched back that runs down into the nose
    const egg = [sec(-4.2, [.9, 2.5], [1.4, 2.1, 1.2], [.9, .7]), sec(-3.0, [1.5, 3.7], [2.3, 2.7, .8], [1.4, .1]), sec(-.8, [1.6, 4.3], [2.7, 2.8, .7], [1.5, -.1]), sec(1.6, [1.45, 4.1], [2.65, 2.6, .6], [1.4, -.25]), sec(3.6, [1.15, 3.3], [2.2, 2.1, .4], [1.15, -.3]), sec(5.2, [.8, 2.1], [1.55, 1.4, .2], [.85, -.25]), sec(6.0, [.5, 1.15], [1.05, .85, .1], [.6, -.15])]
    hull(k, egg, { m: 'main' })
    // the belly, a second shell in grey
    hull(k, [sec(-3.2, [1.5, .9], [2.35, .8, .3], [1.2, -.35]), sec(1.6, [1.7, .85], [2.6, .7, .15], [1.4, -.55]), sec(4.2, [1.2, .7], [1.95, .45, .05], [1.0, -.55]), sec(5.6, [.7, .45], [1.3, .3, 0], [.7, -.42])], { m: 'panel', hi: [] })
    // the window: panes down both cheeks and one in the middle
    pane(k, egg, 2.5, 3.75, [.04, .74], [.04, .8]); pane(k, egg, 3.95, 5.1, [.04, .84], [.04, .8])
    // the front pane, between two bars
    skin(k, [[[-.66, 3.42, 3.75], [.66, 3.42, 3.75], [.66, 3.1, 3.75], [-.66, 3.1, 3.75]], [[-.56, 2.24, 5.15], [.56, 2.24, 5.15], [.56, 1.9, 5.15], [-.56, 1.9, 5.15]]], { m: 'glass', hi: [] })
    // vents and a hatch on the back, an aerial
    k.at(0, 3.95, -1.7, () => { k.plate(rect(1.9, 1.7, .3), .24, { m: 'panel', b: .08 }); k.at(0, .24, 0, () => slots(k, 1.3, 4, .34)) }, [.16, 0, 0])
    k.at(0, 4.05, .9, () => k.lathe([[.62, 0], [.62, .22], [.45, .34], [0, .34]], { n: 14, m: 'trim', hi: [1] }), [.14, 0, 0])
    k.at(-1.2, 3.8, -2.4, () => k.lathe([[.08, 0], [.05, 2.4], [0, 2.4]], { n: 6, m: 'metal' }), [-.2, 0, .1])
    // two lasers low at each side of the nose
    k.mirror(() => k.at(2.35, .7, 2.5, () => { k.box(1.2, 1.2, 2.2, { m: 'trim', b: .18 }); bore(k, .12, .22, 1.2, .3, 'metal', 'glow'); bore(k, .12, -.32, 1.2, .24, 'metal', 'glow') }))
    // the short arms out to the boxes
    k.mirror(() => { k.at(2.3, 2.75, -1.2, () => k.lathe([[.95, 0], [.95, .5], [.75, .6], [.75, 1.6]], { axis: 'x', n: 16, m: 'frame', hi: [1] })); k.at(4.75, 2.7, -.9, () => { disc(k, 1.0, 1.25, 'main'); k.at(0, .6, 0, () => k.box(1.9, 1.3, 2.4, { m: 'panel', b: .2 })) }) })
  })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 5, 0], () => k.mirror(() => k.at(4.8, 5.15, -.4, () => {
    // the box: ribs around it, a hatch folded back on its roof
    k.box(3.0, 3.3, 3.9, { m: 'trim', b: .2 })
    for (const z of [-1.45, 1.6]) k.at(0, 0, z, () => k.box(3.2, 3.5, .5, { m: 'main', b: .12 }))
    k.at(0, 0, 1.9, () => rack(k, 2.7, 3.0, 3, 5, { r: .27, m: 'frame', tip: 'metal', hole: 'ink' }))
    k.mirror(() => outer(k, 1.5, 0, .05, () => crossed(k, 2.4, 2.2, 'panel')))
    k.at(0, 1.68, .1, () => k.plate(rect(2.4, 2.4, .3), .2, { m: 'accent', b: .07 }))
    k.at(0, 0, -2.0, () => k.box(2.5, 2.6, .4, { m: 'panel', b: .12 }))
  }, [-.06, 0, 0]))))
  rig.main = { ...gun, mouth: [[4.8, 5.3, 2.0], [-4.8, 5.3, 2.0]] }
  return { tur }
} }

// ---------------------------------------------------------------- Raven: a flat body that ends in a long beak, on thin bird legs, with a pair of lasers on its right side only
models['mechwarrior.liao.raven'] = { paint: { main: '#93a07c', frame: '#33382f', trim: '#bcc6a5', panel: '#5a6a4c', metal: '#a2a69a', rubber: '#bf3a2a', glow: '#ff7a4a', accent: '#f0eee0', ink: '#0c0d0a', glass: '#e8b83c' }, build(rig) {
  const frame = legs(rig, { hip: [2.2, 7.5], foot: [2.7, 1.1, -.9], a: 3.2, b: 4.6, h: 1.05, bend: -1, toe: .12, stride: 5.6, lift: 1.4 }, {
    hip(k) { disc(k, 1.12, .8); pile(k, [[-.9, 1.1, 1.7], [.2, 1.3, 2.2], [1.0, .9, 1.7, 0, true]], { m: 'panel', x: -.3 }) },
    thigh(k, a) { pile(k, [[-a, .9, 1.0], [0, 1.0, 1.2]], { m: 'frame' }); pile(k, [[-a + .7, 1.1, 1.2], [-a + 1.1, 1.3, 1.5], [-.7, 1.35, 1.7], [-.3, 1.1, 1.4, 0, true]]) },
    knee(k) { disc(k, .72, .78); slice(k, [[-.2, -.5], [-.75, -.2], [-.95, 1.2], [-.4, 1.35], [.15, .5]], .9, { m: 'panel' }) },
    shin(k, b) {
      pile(k, [[-b - .1, .7, .8], [0, .8, .9]], { m: 'frame' })
      pile(k, [[-b + .5, .95, 1.0], [-b + 1.0, 1.1, 1.25], [-1.6, 1.2, 1.5, -.05], [-.75, 1.0, 1.1, 0, true]])
      front(k, 0, -b * .5, .66, () => { k.plate(rect(.7, 2.3, .16), .2, { m: 'trim', b: .06 }); k.at(0, .21, .75, () => k.box(.68, .05, .3, { m: 'rubber', b: 0 })); k.at(0, .21, .4, () => k.box(.68, .05, .3, { m: 'accent', b: 0 })) }, -.03)
    },
    foot: (k, h) => talon(k, h, [[.42, 2.3], [-.42, 2.3], [PI - .5, 1.5], [PI + .5, 1.5]], { w: .72, up: .75, r: .55, tip: 'frame' }),
  })
  rig.add('body', frame, k => { k.at(0, 7.5, 0, () => { k.lathe([[0, -1.6], [.7, -1.6], [.7, 1.6], [0, 1.6]], { axis: 'x', n: 12, m: 'frame' }); pile(k, [[-.9, 1.9, 2.0], [-.3, 2.5, 2.8], [.5, 2.6, 3.0], [.9, 2.0, 2.2]], { m: 'panel' }) }); k.lathe([[.9, 8.2], [.9, 8.9]], { n: 14, m: 'frame' }) })
  const tur = rig.node(frame, [0, 8.8, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.4, -.2], [1.4, .2], [1.2, .3]], { n: 16, m: 'frame' })
    // the back is wide and flat; the beak starts at the windows and drops to its tip
    const back = [sec(-4.9, [1.1, 1.9], [1.6, 1.55, .75], [1.0, .4]), sec(-3.9, [1.65, 2.6], [2.3, 2.0, .6], [1.5, .1]), sec(-.4, [1.7, 2.85], [2.45, 2.0, .5], [1.6, 0]), sec(1.8, [1.35, 2.6], [2.1, 1.75, .5], [1.4, .02]), sec(3.6, [.95, 2.0], [1.55, 1.3, .4], [1.0, .05]), sec(6.0, [.5, 1.05], [.85, .72, .15], [.55, -.05]), sec(8.2, [.24, .25], [.42, .1, -.2], [.26, -.32])]
    hull(k, back, { m: 'main' })
    // the hinge of the beak and its tip
    hull(k, [sec(6.5, [.5, .98], [.84, .66, .1], [.55, -.12]), sec(7.0, [.44, .8], [.74, .52, .04], [.48, -.16])], { m: 'rubber', hi: [] }); hull(k, [sec(7.02, [.45, .82], [.75, .53, .03], [.49, -.17]), sec(7.4, [.4, .66], [.66, .42, -.02], [.42, -.22])], { m: 'accent', hi: [] })
    // slanted eyes: long panes on both sides of a ridge
    pane(k, back, 1.9, 3.2, [-.1, .86], [-.05, .84]); pane(k, back, 3.35, 4.9, [-.05, .8], [.1, .55])
    // the hump behind them: a flat turtle deck in darker plates
    hull(k, [sec(-4.3, [1.0, 2.75], [1.35, 2.5, 2.2], [1.3, 2.0]), sec(-2.6, [1.15, 3.2], [1.55, 2.9, 2.5], [1.5, 2.3]), sec(-.4, [1.1, 3.2], [1.5, 2.95, 2.6], [1.45, 2.4]), sec(.9, [.8, 2.95], [1.2, 2.75, 2.5], [1.15, 2.4])], { m: 'panel' })
    k.at(0, 3.2, -1.6, () => slots(k, 1.4, 5, .42))
    for (const [x, z, h, a] of [[-.7, -3.0, 3.0, -.45], [.5, -3.4, 2.2, -.35]]) k.at(x, 2.9, z, () => k.lathe([[.09, 0], [.05, h], [0, h]], { n: 6, m: 'metal' }), [a, 0, 0])
    // the engine at the tail
    k.mirror(() => k.at(.75, 1.2, -4.9, () => { k.lathe([[.5, .4], [.55, 0], [.5, -.4], [.36, -.4], [.36, 0], [0, 0]], { axis: 'z', n: 12, m: 'frame', hi: [2] }) }))
    // under its right wing: six missile tubes; at its left side the jammer, a drum with a box
    k.at(-2.75, .75, .3, () => { k.box(1.3, 1.6, 2.6, { m: 'panel', b: .18 }); k.at(0, 0, 1.3, () => rack(k, 1.1, 1.45, 2, 3, { r: .2, m: 'frame', tip: 'trim' })); outer(k, -.66, 0, -.2, () => k.at(0, 0, 0, () => k.plate(rect(1.0, 1.2, .14), .1, { m: 'glass', b: .04 }), [0, 0, PI])) })
    k.at(2.9, 1.25, -.6, () => { k.box(1.5, 1.8, 3.0, { m: 'panel', b: .2 }); k.at(.5, .95, -.2, () => { k.lathe([[.85, 0], [.85, .3], [.6, .62], [0, .7]], { n: 16, m: 'trim', hi: [1] }) }); bore(k, 0, .1, 1.6, .5, 'trim', 'ink'); outer(k, .74, 0, -.1, () => { k.plate(rect(1.1, 1.7, .2), .14, { m: 'trim', b: .05 }); k.at(0, .15, 0, () => slots(k, .8, 4, .34)) }) })
  })
  // the pair of lasers on the right
  const gun = rig.add('main', tur, k => { k.at(-3.0, 2.35, -.9, () => { k.box(1.35, 1.7, 2.6, { m: 'trim', b: .2 }); k.at(0, 0, -.2, () => k.box(1.55, 1.2, 1.4, { m: 'frame', b: .14 })); k.at(.7, -.2, 0, () => k.box(1.0, .9, 1.4, { m: 'frame', b: .1 })); k.moving('recoil', [0, 0, 1], () => { for (const y of [.42, -.42]) k.at(-.05, y, 1.2, () => { k.lathe([[.34, 0], [.34, 1.1], [.27, 1.2], [.27, 2.5], [.36, 2.6], [.36, 3.1], [.2, 3.1], [.2, 2.7], [0, 2.7]], { axis: 'z', n: 10, m: 'metal', hi: [4] }); k.lathe([[.21, 2.75], [0, 2.75]], { axis: 'z', n: 10, m: 'glow' }) }) }) }) })
  rig.main = { ...gun, mouth: [[-3.05, 2.77, 3.4], [-3.05, 1.93, 3.4]] }
  return { tur }
} }

// ---------------------------------------------------------------- Dire Wolf: a round ball of a cockpit under a heavy hood, great drums for shoulders, and an arm full of barrels on each side
models['mechwarrior.clan.dire-wolf'] = { paint: { main: '#59603a', frame: '#2b2d2c', trim: '#868d8f', panel: '#434a2f', metal: '#a0a4a5', rubber: '#1f2020', glow: '#37f0a0', accent: '#c9cdb4', ink: '#0a0b09', glass: '#ff8a24' }, build(rig) {
  const frame = legs(rig, { hip: [2.75, 6.5], foot: [3.15, .9, -.4], a: 2.8, b: 3.5, h: 1.45, bend: -1, toe: .14, sway: .35 }, {
    hip(k) { disc(k, 1.45, 1.05, 'trim'); k.lathe([[1.4, -.7], [1.52, -.6], [1.52, .1], [1.4, .2]], { axis: 'x', n: 20, m: 'main', hi: [0, 2] }) },
    thigh(k, a) { pile(k, [[-a, 1.6, 1.6], [-.4, 1.8, 2.0]], { m: 'frame' }); pile(k, [[-a + .5, 1.9, 2.0], [-a + .8, 2.15, 2.3], [-.9, 2.15, 2.4]]) },
    knee(k) { disc(k, 1.05, 1.15, 'trim'); front(k, 0, .1, .75, () => k.plate(both([[.7, -.8], [.9, 0], [.7, .8]]), .4, { m: 'panel', b: .1 }), .2) },
    shin(k, b) {
      pile(k, [[-b - .1, 1.4, 1.5], [-.3, 1.4, 1.5]], { m: 'frame' })
      pile(k, [[-b + .2, 1.9, 2.0, .1], [-b + .7, 2.3, 2.5, .1], [-1.5, 2.55, 2.8, .05], [-.75, 2.1, 2.1, 0], [-.6, 1.9, 1.9, 0, true]])
      front(k, 0, -b * .64, 1.36, () => { k.plate(both([[.95, -.85], [.8, .7], [.6, .9]]), .2, { m: 'trim', b: .07 }); k.at(0, .22, -.1, () => slots(k, 1.1, 4, .32)) }, .06)
    },
    foot(k, h) { talon(k, h, [[0, 2.7], [1.0, 2.0], [-1.0, 2.0], [PI, 1.7]], { w: 1.15, m: 'trim', tip: 'frame', up: 1.05, r: .75 }); pile(k, [[-h + .8, 1.7, 1.9], [-h + 1.35, 1.9, 2.0], [-h + 1.55, 1.5, 1.6, 0, true]]) },
  })
  rig.add('body', frame, k => { k.at(0, 6.5, 0, () => { k.lathe([[0, -1.9], [.9, -1.9], [.9, 1.9], [0, 1.9]], { axis: 'x', n: 14, m: 'frame' }); pile(k, [[-1.25, 2.1, 1.9], [-.5, 2.9, 2.7], [.8, 2.9, 2.7], [1.15, 2.3, 2.2]], { m: 'panel' }); front(k, 0, .1, 1.3, () => { k.plate(both([[1.1, -.6], [1.1, .1], [.7, .9]]), .3, { m: 'main', b: .1 }); k.at(0, .3, .05, () => slots(k, 1.1, 3, .28)) }) }); k.lathe([[1.2, 7.4], [1.2, 8.4]], { n: 14, m: 'frame' }) })
  const tur = rig.node(frame, [0, 8.3, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.9, -.2], [1.9, .3], [1.5, .5]], { n: 18, m: 'frame' })
    hull(k, [sec(-4.2, [1.9, 4.3], [2.5, 3.6, 1.2], [1.5, .6]), sec(-3.0, [2.5, 5.2], [3.3, 4.2, 1.0], [2.0, .1]), sec(-.6, [2.7, 5.5], [3.6, 4.3, .9], [2.2, 0]), sec(1.7, [2.7, 5.3], [3.5, 4.2, .9], [2.0, .1])], { m: 'main' })
    k.at(0, 2.5, 1.9, () => k.box(4.6, 4.3, .6, { m: 'frame', b: .1 }))
    // the hood: a thick visor over the ball, with cheeks at both sides that carry vents
    hull(k, [sec(-.4, [2.6, 5.75], [3.5, 5.2, 4.5], [3.3, 4.2]), sec(2.2, [2.5, 5.55], [3.45, 5.0, 4.4], [3.2, 4.1]), sec(3.7, [1.6, 5.1], [2.4, 4.85, 4.5], [2.2, 4.3])], { m: 'main' })
    k.at(0, 5.6, .7, () => k.plate(both([[.55, -2.2], [.5, 1.6], [.3, 2.9]]), .2, { m: 'trim', b: .06 }), [.1, 0, 0])
    k.mirror(() => { k.at(2.85, 0, 0, () => slice(k, [[1.2, .3], [2.6, .5], [3.5, 1.4], [3.5, 3.4], [2.6, 4.4], [1.2, 4.4]], 1.15, { m: 'main', b: .16 })); front(k, 2.85, 2.4, 3.44, () => { k.plate(rect(.8, 1.9, .16), .16, { m: 'trim', b: .05 }); k.at(0, .17, 0, () => slots(k, .56, 5, .34)) }) })
    // the ball: rings around it, a hexagon for a nose, orange glass above that
    k.at(0, 2.3, 3.15, () => {
      ball(k, 2.0, { m: 'trim', n: 24, rings: 12 })
      k.lathe([[1.98, -.32], [2.1, -.24], [2.1, .02], [1.98, .1]], { axis: 'z', n: 24, m: 'panel', hi: [0, 2] })
      k.lathe([[1.0, 1.6], [1.0, 1.95], [.78, 2.15], [0, 2.2]], { axis: 'z', n: 6, m: 'main', hi: [1] }); k.lathe([[.42, 2.1], [.42, 2.34], [.24, 2.42], [0, 2.42]], { axis: 'z', n: 6, m: 'panel', hi: [1] })
      k.at(0, 0, 0, () => { k.at(0, 0, 0, () => { k.at(0, 1.62, 0, () => dome(k, 1.24, .52, { m: 'glass', n: 16 })); k.lathe([[1.2, 1.5], [1.36, 1.56], [1.3, 1.7], [1.18, 1.72]], { n: 16, m: 'main', hi: [1] }); for (const a of [0, PI / 3, -PI / 3]) k.at(0, 0, 0, () => k.at(0, 2.02, 0, () => k.box(.13, .26, 2.0, { m: 'main', b: .04 })), [0, a, 0]) }, [.86, 0, 0]) })
      k.at(0, -1.75, .95, () => k.box(.9, .6, 1.2, { m: 'frame', b: .12 }), [.4, 0, 0])
    })
    // shoulder drums
    k.mirror(() => { k.at(3.3, 3.9, -.7, () => k.lathe([[1.05, 0], [1.05, .7]], { axis: 'x', n: 16, m: 'frame' })); k.at(4.85, 3.9, -.7, () => { disc(k, 1.6, 1.0); k.lathe([[1.56, -.35], [1.68, -.28], [1.68, .28], [1.56, .35]], { axis: 'x', n: 20, m: 'trim', hi: [0, 2] }) }) })
    // the missile rack on its left shoulder
    k.at(2.35, 6.2, -.7, () => { k.box(2.4, 1.7, 2.8, { m: 'panel', b: .2 }); k.at(0, 0, 1.4, () => rack(k, 2.15, 1.45, 4, 2, { r: .22, m: 'frame', tip: 'trim' })); k.at(0, .86, 0, () => k.plate(rect(1.6, 1.8, .2), .14, { m: 'trim', b: .05 })) })
    // the back: engine grilles
    k.mirror(() => k.at(1.1, 3.0, -4.15, () => { k.box(1.5, 1.9, .5, { m: 'panel', b: .12 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .6 - i * .4, -.26, () => k.box(1.1, .18, .08, { m: 'ink', b: 0 })) }) }))
  })
  // the arms: from the drum down to a pod with four lasers around a cannon
  const gun = rig.add('main', tur, k => k.mirror(() => {
    k.at(4.95, 2.4, -.7, () => { k.box(1.4, 2.6, 1.7, { m: 'frame', b: .2 }); k.at(.1, .1, 0, () => k.box(1.6, 1.3, 2.0, { m: 'main', b: .18 })) })
    k.at(5.05, .75, 0, () => {
      disc(k, 1.05, 1.15, 'trim')
      skin(k, [[-2.3, .8, .85], [-1.7, 1.05, 1.2], [1.0, 1.15, 1.3], [2.5, 1.0, 1.1]].map(([z, w, h]) => both([[w * .6, h], [w, h * .6], [w, -h * .6], [w * .6, -h]]).map(([x, y]) => [x, y, z])), { m: 'main', hi: [0, 6] })
      k.mirror(() => outer(k, 1.08, .1, .9, () => k.plate(rect(1.1, 2.2, .24), .18, { m: 'panel', b: .06 }), .02))
      k.at(0, 0, 2.6, () => k.lathe([[1.0, -.2], [1.0, .5], [.8, .65], [0, .65]], { axis: 'z', n: 8, m: 'frame', hi: [1] }))
      k.moving('recoil', [0, 0, 0], () => {
        for (const x of [-.68, .68]) for (const y of [-.68, .68]) k.at(x, y, 2.5, () => { k.box(.72, .72, 1.5, { m: 'trim', b: .14 }); bore(k, 0, 0, .84, .3, 'metal', 'glow') })
        k.at(0, 0, 3.0, () => k.lathe([[.38, 0], [.38, 1.7], [.5, 1.8], [.5, 2.3], [.38, 2.4], [.26, 2.4], [.26, 1.8], [0, 1.8]], { axis: 'z', n: 12, m: 'metal', hi: [3] }))
      })
    })
  }))
  rig.main = { ...gun, mouth: [[5.05, .75, 5.3], [-5.05, .75, 5.3]] }
  return { tur }
} }

// ---------------------------------------------------------------- Executioner: a deep chest with the head sunk between two humps, a shield on its right shoulder, and a long rifle for a left arm
models['mechwarrior.clan.executioner'] = { paint: { main: '#e09a26', frame: '#2f3436', trim: '#3f7f6c', panel: '#39535a', metal: '#b8bdbd', rubber: '#232526', glow: '#6fd8ff', accent: '#f0d488', ink: '#0a0c0c', glass: '#3fa0ff' }, build(rig) {
  const frame = legs(rig, { hip: [1.95, 7.5], foot: [2.5, .7, -.6], a: 3.1, b: 3.4, h: 1.35 }, {
    hip: k => disc(k, 1.15, 1.05, 'panel', false),
    thigh(k, a) {
      pile(k, [[-a - .2, 1.4, 1.5], [.4, 1.5, 1.6]], { m: 'frame' })
      pile(k, [[-a + .55, 2.0, 2.1, .1], [-a + 1.0, 2.5, 2.6, .12], [-.2, 2.6, 2.7, 0], [.7, 2.2, 2.2, -.1], [.95, 1.9, 1.9, -.1, true]], { c: .3 })
      k.mirror(() => front(k, .95, -.75, 1.12, () => k.plate(rect(.34, 1.9, .1), .3, { m: 'trim', b: .08 }), -.02, .3))
    },
    knee(k) { disc(k, .8, 1.0, 'frame'); front(k, 0, .35, .95, () => { k.plate(both([[.95, -1.35], [1.1, -.2], [.85, 1.1]]), .5, { m: 'main', b: .16 }); k.at(0, .5, -.2, () => k.plate(rect(1.0, 1.1, .22), .16, { m: 'panel', b: .06 })) }, -.1) },
    shin(k, b) {
      pile(k, [[-b - .1, 1.5, 1.6], [-.2, 1.5, 1.6]], { m: 'frame' })
      pile(k, [[-b + .3, 2.2, 2.5, .1], [-b + .9, 2.7, 3.0, 0], [-1.4, 2.65, 3.0, -.2], [-.8, 2.1, 2.2, -.2, true]], { c: .3 })
      front(k, 0, -b * .6, 1.36, () => { k.plate(both([[.7, -.9], [.95, .6], [.7, .95]]), .28, { m: 'trim', b: .09 }); k.at(0, .28, .1, () => k.plate(rect(.8, .8, .16), .14, { m: 'accent', b: .05 })) }, -.04)
    },
    foot(k, h) {
      disc(k, .75, 1.0, 'frame', false)
      // a big round boot in steps
      const p = both([[.9, -1.7], [1.45, -1.1], [1.55, .7], [1.25, 1.9], [.6, 2.5]])
      k.loft([{ y: -h, p }, { y: -h + .5, p }, { y: -h + .62, p: scaled(p, .94), hi: true }], { m: 'panel' })
      k.loft([{ y: -h + .55, p: scaled(p, .88, .86) }, { y: -h + .95, p: scaled(p, .84, .78, 0, -.05) }, { y: -.1, p: scaled(p, .6, .44, 0, -.25), hi: true }], { m: 'main' })
    },
  })
  rig.add('body', frame, k => {
    pile(k, [[6.6, 2.4, 2.2], [7.4, 3.4, 2.8], [8.2, 3.0, 2.5], [8.7, 2.6, 2.2]], { m: 'frame' })
    // the loin plate: dark, between two long tusks
    front(k, 0, 7.6, 1.3, () => k.plate(both([[1.05, -.8], [.9, .6], [.45, 1.5]]), .4, { m: 'panel', b: .12 }), -.05)
    k.mirror(() => { front(k, 1.05, 7.55, 1.42, () => k.plate([[-.28, -1.05], [.5, -.95], [.42, .5], [.02, 2.0], [-.3, 1.4]], .42, { m: 'main', b: .12 }), -.1, .14); k.at(1.95, 8.15, 0, () => pile(k, [[-.5, 1.0, 2.4], [.2, 1.3, 2.9], [.5, 1.0, 2.5, 0, true]], { m: 'main' })) })
  })
  const tur = rig.node(frame, [0, 8.6, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.5, -.2], [1.6, .6], [1.4, .8]], { n: 16, m: 'frame' })
    pile(k, [[.4, 3.4, 2.8], [1.3, 4.8, 3.9, .1], [2.6, 5.6, 4.4, .1], [3.9, 5.4, 4.2, -.1], [4.6, 4.6, 3.4, -.3], [4.75, 4.3, 3.1, -.3, true]], { c: .28 })
    // the jaw of the chest: a dark bow of plates, green at its rim
    skin(k, [[[-1.5, .75, 1.6], [1.5, .75, 1.6], [2.3, 1.9, 1.9], [2.2, 3.0, 2.0], [-2.2, 3.0, 2.0], [-2.3, 1.9, 1.9]], [[-1.05, .95, 2.7], [1.05, .95, 2.7], [1.7, 1.9, 3.1], [1.55, 2.85, 2.95], [-1.55, 2.85, 2.95], [-1.7, 1.9, 3.1]]], { m: 'panel' })
    k.mirror(() => { front(k, 1.7, 2.0, 2.72, () => k.plate([[-.35, -.95], [.42, -.8], [.5, .3], [-.05, 1.05], [-.4, .4]], .3, { m: 'main', b: .1 }), -.05, .55); k.at(.5, 2.35, 3.05, () => { k.lathe([[.2, -.1], [.2, .12], [.1, .12], [.1, 0], [0, 0]], { axis: 'z', n: 10, m: 'metal' }) }) })
    front(k, 0, 1.75, 2.98, () => { k.plate(both([[.85, -.5], [.95, .1], [.6, .55]]), .24, { m: 'trim', b: .08 }) }, -.08)
    // the collar that the head sits in, and the two humps behind it
    k.at(0, 3.35, 2.0, () => { pile(k, [[-.5, 3.2, 1.5], [.1, 3.4, 1.7], [.35, 3.0, 1.4, 0, true]], { m: 'main' }); k.at(0, -.1, .86, () => k.box(1.5, .5, .14, { m: 'panel', b: .05 })) }, [.12, 0, 0])
    k.mirror(() => {
      k.at(2.0, 4.5, -.9, () => { slice(k, [[1.5, -.6], [1.7, .2], [.7, 1.25], [-.6, 1.4], [-1.6, .9], [-1.7, -.6]], 1.25, { m: 'main', b: .2 }); k.at(0, 0, 0, () => slice(k, [[1.76, .2], [.78, 1.22], [.5, .9], [1.4, 0]], .8, { m: 'trim', b: .08 })); k.at(.65, .35, -.2, () => outer(k, 0, 0, 0, () => { k.plate(rect(1.1, 1.8, .24), .14, { m: 'panel', b: .05 }); k.at(0, .14, 0, () => slots(k, .8, 4, .36)) })) }, [0, 0, -.12])
      k.at(2.6, 3.3, -.1, () => k.lathe([[1.1, 0], [1.1, .5], [.85, .6], [.85, 1.1]], { axis: 'x', n: 16, m: 'frame', hi: [1] }))
      // jump jets at the back
      k.at(1.1, 1.8, -2.2, () => { k.box(1.5, 2.4, 1.2, { m: 'panel', b: .2 }); k.at(0, -1.2, -.1, () => k.lathe([[.4, .2], [.55, -.4], [.62, -.55], [.45, -.55], [.35, 0], [0, 0]], { n: 12, m: 'metal', hi: [2] })) })
    })
    // two machine guns under the right shoulder
    for (const y of [2.75, 2.25]) k.at(-2.55, y, 1.9, () => k.lathe([[.2, 0], [.2, .8], [.12, .8], [.12, .5], [0, .5]], { axis: 'z', n: 8, m: 'metal' }))
  })
  // the head: a low helmet with a blue mask
  rig.add('turret', rig.node(tur, [0, 5.0, 1.15]), k => {
    const p = both([[.75, 1.2], [1.2, .5], [1.2, -.7], [.8, -1.2]])
    k.loft([{ y: -.9, p: scaled(p, .9) }, { y: -.2, p }, { y: .5, p }, { y: 1.0, p: scaled(p, .74, .72, 0, -.12) }, { y: 1.1, p: scaled(p, .68, .66, 0, -.12), hi: true }], { m: 'main' })
    front(k, 0, .1, 1.16, () => { k.plate(both([[.62, -.62], [.66, -.1], [.36, .2], [.3, .85]]), .18, { m: 'frame', b: .06 }); k.at(0, .18, 0, () => k.plate(both([[.52, -.54], [.54, -.12], [.3, .14], [.24, .74]]), .14, { m: 'glass', b: .04 })) }, .06)
    k.mirror(() => { k.at(1.0, -.25, .75, () => k.box(.5, 1.0, .7, { m: 'panel', b: .12 }), [0, .5, 0]); k.at(.55, -.85, 1.0, () => k.box(.5, .5, .5, { m: 'accent', b: .1 }), [0, .3, 0]) })
  })
  const upper = (k, a) => { pile(k, [[-a - .2, 1.2, 1.3], [.1, 1.3, 1.4]], { m: 'frame' }); pile(k, [[-a + .4, 1.5, 1.6], [-a + .7, 1.7, 1.8], [-.7, 1.7, 1.8]], { m: 'panel' }) }, elbow = k => disc(k, .85, .9, 'main')
  // its right arm: a slab like a shield at the shoulder, a fist with two lasers under it
  const R = arm(rig, tur, -1, { at: [4.0, 3.3, 0], a: 2.6, out: .1, fwd: -.1, bend: 1.15, turn: .06, tag: 'secondary', swing: .08 }, {
    pad(k) { k.at(.2, 0, 0, () => k.lathe([[0, -.9], [1.15, -.9], [1.25, -.75], [1.25, .7], [0, .8]], { axis: 'x', n: 16, m: 'panel', hi: [1] })); k.at(1.15, -.1, 0, () => { slice(k, [[-1.5, -1.9], [1.3, -1.9], [1.8, -1.3], [1.8, 1.5], [1.2, 2.2], [-1.4, 2.2], [-2.0, 1.5], [-2.0, -1.3]], .75, { m: 'main', b: .2 }); k.at(.38, 0, 0, () => slice(k, [[-1.0, -1.3], [.9, -1.3], [1.2, -.9], [1.2, .9], [.8, 1.4], [-1.0, 1.4], [-1.35, 1.0], [-1.35, -.9]], .22, { m: 'main', b: .1 })); for (const z of [1.75, -1.95]) k.at(-.1, .1, z, () => k.box(.95, 2.6, .24, { m: 'trim', b: .08 })) }, [0, 0, .06]) },
    upper,
    fore(k) { elbow(k); pile(k, [[-2.6, 1.6, 1.8], [-2.2, 1.9, 2.1], [-.9, 1.9, 2.0], [-.6, 1.6, 1.6, 0, true]]); k.at(0, 0, .3, () => fist(k, -2.5, 1.1, 'main')) },
    gun(k) { k.at(0, -1.6, -1.35, () => { pile(k, [[-1.9, 1.9, .9], [1.0, 1.9, .9]], { m: 'panel' }); k.mirror(() => k.at(.46, -1.8, 0, () => { k.lathe([[.42, 0], [.42, .9], [.28, .9], [.28, .7], [0, .7]], { axis: 'z', n: 12, m: 'metal', hi: [1] }); k.lathe([[.29, .74], [0, .74]], { axis: 'z', n: 12, m: 'glow' }) }, [PI / 2, 0, 0])) }) },
  })
  rig.second = { ...R.gun, mouth: [[-.46, -4.3, -1.35], [.46, -4.3, -1.35]] }
  // its left arm: a drum at the shoulder and the long rifle
  const L = arm(rig, tur, 1, { at: [4.0, 3.3, 0], a: 2.6, out: .12, fwd: -.1, bend: 1.35, turn: -.05, swing: .08 }, {
    pad(k) { disc(k, 1.35, 1.05, 'main'); k.lathe([[1.3, -.4], [1.44, -.32], [1.44, .3], [1.3, .38]], { axis: 'x', n: 20, m: 'trim', hi: [0, 2] }) },
    upper,
    fore(k) { elbow(k); pile(k, [[-1.7, 1.5, 1.7], [-1.3, 1.8, 2.0], [-.5, 1.7, 1.8, 0, true]], { m: 'panel' }) },
    gun(k) {
      k.moving('recoil', [0, 0, 0], () => k.at(0, -1.4, .1, () => {
        k.box(1.9, 1.7, 1.5, { m: 'main', b: .2 }); k.at(0, .1, 1.4, () => k.box(1.5, 1.3, 1.6, { m: 'frame', b: .16 })); k.at(0, .75, 1.0, () => k.box(.8, .4, 2.0, { m: 'trim', b: .1 }))
        // a square barrel with bands around it
        k.at(0, .1, 3.7, () => { k.box(1.05, 1.1, 3.6, { m: 'metal', b: .24 }); for (const [z, l] of [[-1.25, .5], [.1, .3], [1.3, .3]]) k.at(0, 0, z, () => k.box(1.3, 1.36, l + .22, { m: 'accent', b: .16 })); k.at(0, .58, .3, () => k.box(.5, .14, 2.6, { m: 'frame', b: .04 })) })
        k.at(0, .1, 6.15, () => { k.box(1.35, 1.35, .9, { m: 'metal', b: .2 }); bore(k, 0, 0, .48, .44) })
      }, [PI / 2, 0, 0]))
    },
  })
  rig.main = { ...L.gun, mouth: [[0, -8.0, .2]] }
  return { tur }
} }

// ---------------------------------------------------------------- Hatchetman: lean, with a long crested head like a lizard's, a ball beside it, and a hatchet as big as its chest in the right hand
models['mechwarrior.steiner.hatchetman'] = { paint: { main: '#3d62ad', frame: '#2c3038', trim: '#c3c9d2', panel: '#28427c', metal: '#9299a3', rubber: '#202329', glow: '#ff5a2a', accent: '#e9e4d2', ink: '#0a0b0e', glass: '#e0452a' }, build(rig) {
  const frame = legs(rig, { hip: [1.75, 7.9], foot: [2.3, .8, -.8], a: 3.3, b: 3.75, h: 1.1, stride: 5.6 }, {
    hip(k) { k.at(.15, 0, 0, () => ball(k, 1.15, { m: 'main' })); k.at(.9, 0, 0, () => k.lathe([[.62, 0], [.62, .36], [.5, .46], [0, .46]], { axis: 'x', n: 14, m: 'trim', hi: [1] })) },
    thigh(k, a) {
      pile(k, [[-a - .1, .95, 1.0], [0, 1.0, 1.1]], { m: 'frame' })
      pile(k, [[-a + .5, 1.3, 1.4, .1], [-a + 1.0, 1.55, 1.75, .1], [-1.3, 1.5, 1.7, .05], [-.8, 1.1, 1.2, 0, true]])
      front(k, 0, -a * .56, .92, () => { k.plate(rect(.8, 1.5, .2), .2, { m: 'trim', b: .06 }); k.at(0, .2, -.2, () => slots(k, .5, 3, .26)) }, -.02)
    },
    knee(k) { disc(k, .66, .85, 'panel'); slice(k, [[.4, -.7], [.95, -.4], [1.15, .5], [1.35, 1.0], [.6, .95], [.3, .5]], .85, { m: 'main', b: .12 }) },
    shin(k, b) {
      pile(k, [[-b - .1, .9, 1.0], [0, .95, 1.05]], { m: 'frame' })
      // a blade of a shin, with ribs and a fin behind
      slice(k, [[.75, -.45], [1.0, -1.2], [.85, -b + .9], [.55, -b + .2], [-.5, -b + .25], [-.8, -b * .5], [-.6, -.5]], 1.35, { m: 'main', b: .2 })
      k.mirror(() => k.at(.7, -b * .5, .05, () => outer(k, 0, 0, 0, () => k.plate(rect(1.9, 1.0, .24), .14, { m: 'panel', b: .05 }))))
      front(k, 0, -b * .52, .93, () => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, -.7 + i * .45, () => k.box(.8, .16, .24, { m: 'trim', b: .05 })) }), .06)
      slice(k, [[-.6, -b * .3], [-1.3, -b * .38], [-1.35, -b * .75], [-.7, -b * .7]], .4, { m: 'trim', b: .08 })
    },
    foot(k, h) {
      disc(k, .6, .8, 'frame', false)
      // a long narrow foot, with a fin at each side of the heel
      slice(k, [[-.9, -h], [2.9, -h], [2.9, -h + .35], [1.6, -h + .85], [.5, .25], [-.5, .2], [-.95, -h + .6]], 1.2, { m: 'main', b: .16 })
      slice(k, [[1.2, -h + .02], [3.0, -h + .02], [2.95, -h + .4], [1.75, -h + .92]], .7, { m: 'trim', b: .08 })
      k.mirror(() => k.at(.5, -h, -.4, () => slice(k, [[-.2, 0], [1.5, 0], [1.5, .3], [.3, .8], [-.2, .7]], .55, { m: 'panel', b: .1 }), [0, 2.0, 0]))
    },
  })
  rig.add('body', frame, k => {
    pile(k, [[7.1, 1.7, 1.7], [7.8, 2.5, 2.3], [8.4, 2.4, 2.2], [9.0, 1.8, 1.7]], { m: 'frame' })
    front(k, 0, 7.8, 1.05, () => { k.plate(both([[.75, -.8], [.85, .2], [.5, 1.3]]), .4, { m: 'main', b: .12 }); k.at(0, .4, -.15, () => k.plate(rect(.7, .8, .16), .14, { m: 'trim', b: .05 })) }, -.05)
    // the belt: a wide ring of plates
    k.lathe([[1.75, 8.25], [2.05, 8.35], [1.95, 8.8], [1.7, 8.95]], { n: 12, m: 'trim', hi: [2] })
    for (const a of [.6, -.6, 1.5, -1.5, 2.5, -2.5, PI]) k.at(0, 8.2, 0, () => front(k, 0, 0, 1.72, () => k.plate(both([[.5, -.35], [.42, .75]]), .2, { m: 'panel', b: .06 }), -.24), [0, a, 0])
  })
  const tur = rig.node(frame, [0, 8.9, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.25, -.1], [1.35, .5], [1.2, .7]], { n: 14, m: 'frame' })
    // the chest: narrow at the waist, wide at the shoulders, folded down the middle
    const p = both([[0, 1.95], [1.5, 1.5], [2.1, .3], [2.0, -1.0], [1.2, -1.6]]), s = (c, d = 1, z = 0) => scaled(p, c, c * d, 0, z)
    k.loft([{ y: .4, p: s(.6) }, { y: 1.2, p: s(.82) }, { y: 2.5, p: s(1.08, 1.04, .1) }, { y: 3.5, p: s(1.08, 1, 0) }, { y: 4.1, p: s(.86, .9, -.2) }, { y: 4.25, p: s(.78, .82, -.2), hi: true }], { m: 'main' })
    k.mirror(() => { front(k, .92, 1.95, 1.76, () => k.plate([[-.6, -.85], [.75, -.95], [.65, .3], [.1, .85], [-.55, .75]], .22, { m: 'trim', b: .07 }), -.18, .32); k.at(2.0, 2.9, .95, () => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, -i * .28, 0, () => k.box(.5, .12, .7, { m: 'ink', b: 0 }), [0, .9, 0]) })) })
    // ribbed sleeves out to the shoulders
    k.mirror(() => k.at(2.0, 3.3, -.2, () => { k.lathe([[.85, 0], [.95, .1], [.85, .22], [.95, .34], [.85, .46], [.95, .58], [.85, .7], [.85, 1.2]], { axis: 'x', n: 14, m: 'frame' }) }))
    // jets and a pack behind
    k.at(0, 2.7, -1.75, () => { k.box(2.4, 2.2, .9, { m: 'panel', b: .2 }); k.mirror(() => k.at(.65, -1.1, -.1, () => k.lathe([[.36, .2], [.5, -.35], [.56, -.5], [.4, -.5], [.3, 0], [0, 0]], { n: 12, m: 'metal', hi: [2] }))) })
  })
  // the head: the snout hangs over the chest, the crest runs back and up
  rig.add('turret', rig.node(tur, [0, 4.75, .4], [-.06, 0, 0]), k => {
    k.lathe([[.9, -1.0], [.8, .3]], { n: 12, m: 'frame' })
    hull(k, [sec(-2.0, [.3, 2.35], [.62, 1.9, 1.3], [.4, .9]), sec(-1.0, [.55, 2.2], [1.05, 1.6, .5], [.8, -.1]), sec(.3, [.62, 1.75], [1.2, 1.1, .1], [.9, -.45]), sec(1.5, [.5, 1.1], [.98, .6, .05], [.75, -.3]), sec(2.7, [.32, .2], [.62, -.1, -.4], [.45, -.55])], { m: 'main' })
    // the jaw, and the visor between it and the snout
    hull(k, [sec(-.2, [.8, -.55], [1.0, -.65, -.95], [.7, -1.25]), sec(1.6, [.7, -.65], [.86, -.75, -1.05], [.6, -1.35]), sec(2.4, [.42, -.8], [.52, -.86, -1.1], [.36, -1.3])], { m: 'trim' }); hull(k, [sec(-.6, [.7, -.1], [.92, -.2, -.6], [.7, -.8]), sec(1.5, [.6, -.2], [.8, -.3, -.7], [.6, -.85]), sec(2.35, [.36, -.4], [.46, -.45, -.75], [.36, -.9])], { m: 'glass', hi: [] })
    k.mirror(() => k.at(.62, .75, 1.5, () => k.box(.34, .16, .7, { m: 'glass', b: .04 }), [.42, -.2, -.6]))
    slice(k, [[2.3, .35], [1.2, 1.25], [.2, 1.95], [-1.2, 2.6], [-2.9, 3.6], [-2.4, 2.7], [-1.9, 2.1], [0, 1.4], [1.4, .7]], .42, { m: 'trim', b: .1 })
    k.mirror(() => k.at(.5, 1.95, -1.3, () => slice(k, [[.6, -.1], [-.3, .55], [-2.0, 1.1], [-.7, 0]], .32, { m: 'trim', b: .07 }), [0, -.22, -.2]))
    // the ball on its left side
    k.at(1.45, .75, -.2, () => { ball(k, .82, { m: 'trim' }); k.lathe([[.8, -.12], [.9, -.08], [.9, .08], [.8, .12]], { n: 18, m: 'panel', hi: [1] }); k.at(0, .1, .74, () => k.box(.6, .18, .24, { m: 'ink', b: .04 })) })
  })
  // the cannon beside the head
  const gun = rig.add('main', tur, k => k.at(-1.9, 3.95, .0, () => { k.lathe([[0, -1.3], [.8, -1.3], [.9, -1.1], [.9, .7], [.75, .9]], { axis: 'z', n: 16, m: 'panel', hi: [1, 3] }); k.moving('recoil', [0, 0, 0], () => k.lathe([[.6, .6], [.6, 1.7], [.76, 1.8], [.76, 2.3], [.6, 2.4], [.42, 2.4], [.4, 1.7], [0, 1.7]], { axis: 'z', n: 14, m: 'metal', hi: [3] })) }))
  rig.main = { ...gun, mouth: [[-1.9, 3.95, 2.4]] }
  const D = {
    pad(k) { k.at(.25, 0, 0, () => { ball(k, 1.18, { m: 'main' }); k.lathe([[1.12, -.4], [1.26, -.3], [1.26, .1], [1.12, .2]], { n: 18, m: 'trim', hi: [2] }) }, [0, 0, -.4]) },
    upper(k, a) { pile(k, [[-a - .1, .85, .95], [0, .95, 1.05]], { m: 'frame' }); pile(k, [[-a + .4, 1.05, 1.2], [-a + .7, 1.25, 1.4], [-1.0, 1.3, 1.45]]) },
    fore(k) { disc(k, .68, .72, 'panel'); pile(k, [[-2.7, 1.1, 1.2], [-2.3, 1.45, 1.6], [-.9, 1.3, 1.5], [-.5, 1.0, 1.1, 0, true]]); front(k, 0, -1.6, .74, () => k.plate(rect(.8, 1.3, .2), .2, { m: 'trim', b: .06 })); fist(k, -2.6, .95) },
    // the laser on the lower arm
    gun(k) { k.at(.82, -1.6, 0, () => { k.box(.5, 1.7, .8, { m: 'trim', b: .12 }); k.at(0, -.85, 0, () => bore(k, 0, 0, 0, .24, 'metal', 'glow'), [PI / 2, 0, 0]) }) },
  }
  const L = arm(rig, tur, 1, { at: [3.35, 3.3, -.2], a: 2.7, out: .22, fwd: -.05, bend: .4, tag: 'secondary', swing: .16 }, D)
  rig.second = { ...L.gun, mouth: [[.82, -2.7, 0]] }
  // the right hand holds the hatchet out to the side: a thick shaft, a block, and the blade that flares out of it
  const R = arm(rig, tur, -1, { at: [3.35, 3.3, -.2], a: 2.7, out: .26, fwd: .05, bend: .75, tag: 'secondary', swing: .1 }, { ...D, fore(k) { disc(k, .68, .72, 'panel'); pile(k, [[-2.7, 1.1, 1.2], [-2.3, 1.45, 1.6], [-.9, 1.3, 1.5], [-.5, 1.0, 1.1, 0, true]]); k.at(0, 0, 0, () => fist(k, -2.6, .95), [0, 1.3, 0]) } })
  rig.add('front', R.el, k => k.at(-.1, -3.15, 0, () => {
    k.rod(.32, 3.6, { m: 'frame', n: 10 }); k.at(0, 0, 1.5, () => k.rod(.44, .5, { m: 'metal', n: 10 })); k.at(0, 0, -.5, () => k.rod(.44, .5, { m: 'metal', n: 10 }))
    k.at(0, 0, 3.7, () => { slice(k, [[-1.1, -.5], [-.6, -.95], [1.3, -.95], [1.3, 1.0], [.4, 1.3], [-1.1, .5]], 1.0, { m: 'panel', b: .16 }); k.at(.0, .1, .1, () => slice(k, [[-.4, -.4], [.9, -.4], [.9, .6], [.2, .7], [-.4, .3]], 1.2, { m: 'trim', b: .08 })); slice(k, [[-.6, -.85], [1.2, -.85], [1.8, -2.7], [.4, -3.1], [-1.4, -2.65]], .5, { m: 'metal', b: .2 }); slice(k, [[-1.4, -2.6], [.4, -3.05], [1.8, -2.65], [2.0, -3.15], [.4, -3.6], [-1.65, -3.1]], .26, { m: 'accent', b: .12 }) })
  }, [-.55, -1.35, 0]))
  return { tur }
} }

// ---------------------------------------------------------------- Firestarter: a slim soldier with a round helmet, fuel bottles stacked on its shoulders like drums, and a flame gun for each lower arm
models['mechwarrior.inner-sphere.firestarter'] = { paint: { main: '#b2452b', frame: '#313235', trim: '#d4d2ca', panel: '#63666a', metal: '#a5a8aa', rubber: '#232426', glow: '#ff8a1e', accent: '#f2c14a', ink: '#0c0b0b', glass: '#ffb52e' }, build(rig) {
  const frame = legs(rig, { hip: [1.35, 7.4], foot: [1.75, .75, -.75], a: 3.1, b: 3.4, h: 1.05, stride: 5.6, lift: 1.3 }, {
    hip: k => disc(k, .85, .75, 'panel', false),
    thigh(k, a) { pile(k, [[-a - .1, .95, 1.0], [.2, 1.0, 1.1]], { m: 'frame' }); pile(k, [[-a + .45, 1.2, 1.3, .05], [-a + 1.0, 1.45, 1.6, .05], [-.6, 1.6, 1.75], [.1, 1.35, 1.4, 0, true]], { m: 'trim' }); front(k, 0, -a * .5, .82, () => k.plate(rect(.8, 1.4, .2), .16, { m: 'panel', b: .05 }), -.03) },
    knee(k) { disc(k, .68, .82, 'main'); front(k, 0, .1, .62, () => k.plate(both([[.55, -.75], [.7, 0], [.45, .75]]), .36, { m: 'main', b: .1 }), -.12) },
    shin(k, b) {
      pile(k, [[-b - .1, .9, 1.0], [0, 1.0, 1.1]], { m: 'frame' })
      pile(k, [[-b + .35, 1.3, 1.45, .05], [-b + 1.0, 1.5, 1.8, -.05], [-1.2, 1.55, 1.9, -.12], [-.65, 1.2, 1.4, -.05, true]], { m: 'trim' })
      front(k, 0, -b * .55, .84, () => { k.plate(both([[.4, -1.0], [.55, -.7], [.5, .9], [.34, 1.1]]), .22, { m: 'main', b: .07 }) }, -.05)
      k.mirror(() => outer(k, .74, -b * .5, -.2, () => { k.plate(rect(1.6, .9, .2), .14, { m: 'panel', b: .05 }) }))
    },
    foot(k, h) {
      disc(k, .55, .75, 'frame', false)
      slice(k, [[-1.0, -h], [2.0, -h], [2.0, -h + .4], [.95, -h + .85], [.4, .15], [-.5, .1], [-1.0, -h + .7]], 1.25, { m: 'main', b: .16 })
      k.at(0, -h + .02, 0, () => k.plate(both([[.7, -1.15], [.85, -.6], [.85, .9], [.55, 2.2]]), .3, { m: 'frame', b: .06 }))
    },
  })
  rig.add('body', frame, k => {
    pile(k, [[6.6, 1.5, 1.5], [7.3, 2.2, 2.0], [7.9, 2.1, 1.9], [8.5, 1.6, 1.5]], { m: 'frame' })
    front(k, 0, 7.35, .95, () => { k.plate(both([[.62, -.8], [.7, .2], [.4, 1.2]]), .34, { m: 'main', b: .1 }) }, -.05)
    // a skirt of short plates
    k.at(0, 8.1, 0, () => { for (let i = 0; i < 10; i++) k.at(0, 0, 0, () => front(k, 0, -.1, 1.52, () => k.plate(both([[.44, -.45], [.62, .5]]), .16, { m: i % 2 ? 'trim' : 'panel', b: .05 }), -.42), [0, (i + .5) / 10 * PI * 2, 0]); k.lathe([[1.35, .1], [1.62, .28], [1.62, .55], [1.4, .7]], { n: 20, m: 'main', hi: [1, 2] }) })
  })
  const tur = rig.node(frame, [0, 8.5, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.15, -.1], [1.15, .4]], { n: 14, m: 'frame' })
    pile(k, [[.2, 2.3, 1.9], [1.1, 2.9, 2.4, .05], [2.4, 3.8, 2.8, .1], [3.2, 3.7, 2.6, 0], [3.7, 2.8, 2.0, -.1], [3.8, 2.6, 1.8, -.1, true]], { c: .26 })
    k.mirror(() => { front(k, .98, 2.5, 1.42, () => k.plate([[-.7, -.85], [.6, -.75], [.75, .2], [.1, .75], [-.7, .55]], .28, { m: 'trim', b: .09 }), .06, .16); k.at(1.35, 1.1, .9, () => { k.box(.6, .8, 1.0, { m: 'panel', b: .12 }); bore(k, 0, 0, .55, .22, 'metal', 'glow') }, [0, .1, 0]) })
    // the flame thrower in the middle of the belly
    k.at(0, 1.25, 1.1, () => { k.lathe([[.85, -.2], [.92, .2], [.78, .42], [.56, .46], [.56, .9], [.66, .98], [.66, 1.3], [.5, 1.4], [.36, 1.4], [.32, .9], [0, .9]], { axis: 'z', n: 16, m: 'metal', hi: [1, 6] }); k.lathe([[.34, 1.0], [0, 1.0]], { axis: 'z', n: 12, m: 'glow' }) })
    // on the back: two drums of fuel and the flamer that looks backwards
    k.at(0, 2.2, -1.5, () => { k.mirror(() => k.at(.72, 0, -.15, () => { k.lathe([[0, -1.15], [.5, -1.1], [.62, -.85], [.62, .85], [.5, 1.1], [0, 1.15]], { n: 14, m: 'accent', hi: [1, 3] }); k.lathe([[.62, -.2], [.7, -.14], [.7, .14], [.62, .2]], { n: 14, m: 'frame' }) })); k.at(0, -.75, -.6, () => k.lathe([[.4, .5], [.4, -.5], [.5, -.6], [.5, -.95], [.3, -.95], [.3, -.5], [0, -.5]], { axis: 'z', n: 12, m: 'metal', hi: [2] })) })
    k.mirror(() => k.at(1.8, 2.75, -.1, () => k.lathe([[.62, 0], [.62, .75]], { axis: 'x', n: 12, m: 'frame' })))
  })
  // the head: a crash helmet with a brim, the face dark under it
  rig.add('turret', rig.node(tur, [0, 4.55, .25]), k => {
    k.lathe([[.72, -.95], [.72, -.2]], { n: 12, m: 'frame' })
    k.lathe([[.95, -.5], [1.05, -.2], [1.05, .2]], { n: 18, m: 'panel' }); k.at(0, -.42, .55, () => pile(k, [[-.3, 1.0, 1.1], [.1, 1.3, 1.2], [.3, 1.2, 1.1]], { m: 'trim' }))
    k.at(0, .12, .7, () => k.box(1.8, .62, 1.1, { m: 'ink', b: .1 })); k.mirror(() => k.at(.44, .1, 1.24, () => k.box(.6, .34, .12, { m: 'glass', b: .04 }), [0, .2, 0]))
    k.at(0, .52, -.06, () => { dome(k, 1.36, 1.3, { m: 'main' }); k.lathe([[1.3, -.2], [1.5, -.14], [1.5, .1], [1.34, .2]], { n: 26, m: 'trim', hi: [1, 2] }) }); front(k, 0, 1.15, 1.06, () => k.plate(both([[.4, -.42], [.55, .3]]), .2, { m: 'trim', b: .06 }), -.42)
    k.mirror(() => k.at(1.2, -.1, -.05, () => k.lathe([[.5, 0], [.5, .24], [.36, .34], [0, .34]], { axis: 'x', n: 12, m: 'panel', hi: [1] })))
    k.at(1.2, .3, -.5, () => k.lathe([[.08, 0], [.05, 2.6], [0, 2.6]], { n: 6, m: 'metal' }), [-.2, 0, -.18])
  })
  const D = {
    pad(k) {
      // a ring of fuel bottles around the shoulder, caps up
      k.at(.6, 0, 0, () => { k.lathe([[.9, -1.1], [.9, .7], [.6, .8], [0, .8]], { n: 14, m: 'frame' }); k.around(7, i => k.at(0, 0, 1.0, () => { k.lathe([[0, -1.0], [.34, -.95], [.42, -.78], [.42, .72], [.3, .95], [.2, 1.0]], { n: 10, m: i % 2 ? 'trim' : 'panel', hi: [1] }); k.lathe([[.24, .94], [.24, 1.22], [.16, 1.28], [0, 1.28]], { n: 8, m: 'glow' }) })); k.lathe([[1.36, -.32], [1.5, -.24], [1.5, .12], [1.36, .2]], { n: 20, m: 'main', hi: [0, 2] }) })
    },
    upper(k, a) { k.at(.5, 0, 0, () => { pile(k, [[-a - .1, .9, 1.0], [-.6, 1.0, 1.1]], { m: 'frame' }); pile(k, [[-a + .3, 1.1, 1.2], [-1.3, 1.25, 1.35]], { m: 'panel' }) }) },
    fore(k) { k.at(.5, 0, 0, () => { disc(k, .72, .72, 'main'); pile(k, [[-1.9, 1.3, 1.5], [-1.5, 1.55, 1.75], [-.7, 1.45, 1.6], [-.4, 1.1, 1.2, 0, true]]) }) },
    // two pipes on top of each other, the mouth still hot
    gun(k) { k.at(.5, -1.8, 0, () => k.moving('recoil', [0, 0, 0], () => { k.box(1.2, .6, 1.5, { m: 'frame', b: .1 }); for (const [z, r, l] of [[.3, .44, 2.3], [-.45, .3, 1.7]]) k.at(0, 0, z, () => { k.lathe([[r, 0], [r, l - .7], [r * 1.24, l - .6], [r * 1.24, l], [r * .8, l], [r * .8, l - .3], [0, l - .3]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); k.lathe([[r * .8, l - .26], [0, l - .22]], { axis: 'z', n: 12, m: 'glow' }) }, [PI / 2, 0, 0]) })) },
  }
  const L = arm(rig, tur, 1, { at: [2.3, 2.75, -.1], a: 2.2, out: .3, fwd: -.05, bend: 1.0, turn: .3, stride: 5.6 }, D), R = arm(rig, tur, -1, { at: [2.3, 2.75, -.1], a: 2.2, out: .3, fwd: -.05, bend: .75, turn: .3, tag: 'secondary', stride: 5.6 }, D)
  rig.main = { ...L.gun, mouth: [[.5, -4.2, .3]] }; rig.second = { ...R.gun, mouth: [[-.5, -4.2, .3]] }
  return { tur }
} }

// ---------------------------------------------------------------- Phoenix Hawk LAM, half way between machine and aircraft: the nose and wings of a fighter on two armoured bird legs, with arms that hang under the wings
models['mechwarrior.inner-sphere.phoenix-hawk-lam'] = { paint: { main: '#d6dadd', frame: '#383c43', trim: '#f2f3f1', panel: '#3c66b4', metal: '#8f969f', rubber: '#24272c', glow: '#ffb23a', accent: '#c93a2b', ink: '#0b0d10', glass: '#2f4a63' }, build(rig) {
  const frame = legs(rig, { hip: [1.7, 7.6], foot: [2.35, 1.3, -.7], a: 3.0, b: 4.6, h: 1.25, bend: -1, stride: 6, lift: 1.4, toe: .1 }, {
    hip(k) { disc(k, 1.05, .8, 'panel') },
    thigh(k, a) { pile(k, [[-a, 1.0, 1.1], [0, 1.2, 1.3]], { m: 'frame' }); pile(k, [[-a + .4, 1.25, 1.4], [-a + .9, 1.5, 1.7], [-.6, 1.5, 1.7], [-.3, 1.2, 1.4, 0, true]], { m: 'panel' }) },
    knee(k) { disc(k, .8, .85, 'metal') },
    shin(k, b) {
      // the shell of an engine: round as a boat, with a dark air slot at its knee
      pile(k, [[-b - .1, 1.1, 1.2], [-.4, 1.1, 1.2]], { m: 'frame' })
      stack(k, [[-b + .15, .82, .9, .12], [-b * .72, 1.15, 1.3, .12], [-b * .42, 1.22, 1.42, .08], [-.75, .98, 1.1, .1], [-.2, .62, .68, .16, true]], { m: 'main', n: 12, soft: false })
      stack(k, [[-b * .74, 1.18, 1.33, .12], [-b * .64, 1.25, 1.42, .11], [-b * .6, 1.2, 1.36, .11, true]], { m: 'panel', n: 12, soft: false })
      front(k, 0, -b * .34, 1.36, () => { k.plate(both([[.4, -.9], [.55, .6], [0, 1.0]]), .16, { m: 'trim', b: .05 }); k.at(0, .16, -.35, () => k.box(.5, .06, .6, { m: 'accent', b: 0 })) }, .06)
      slice(k, [[-1.1, -b * .4], [-2.1, -b * .62], [-2.1, -b * .84], [-1.0, -b * .74]], .3, { m: 'panel', b: .08 })
    },
    foot(k, h) {
      disc(k, .6, .75, 'frame', false)
      for (const s of [1, -1]) k.at(s * .42, -h, 0, () => slice(k, [[-.2, .15], [2.3, 0], [2.5, .4], [1.6, .95], [.3, 1.2], [-.3, .9]], .8, { m: 'main', b: .14 }), [0, s * .16, 0])
      slice(k, [[.1, -h + .5], [-1.5, -h], [-1.7, -h + .4], [-.3, .1]], .8, { m: 'panel', b: .12 }); pile(k, [[-h + .7, 1.3, 1.3], [-.1, 1.15, 1.15]], { m: 'frame' })
    },
  })
  rig.add('body', frame, k => { k.at(0, 7.6, -.1, () => { k.lathe([[0, -1.2], [.62, -1.2], [.62, 1.2], [0, 1.2]], { axis: 'x', n: 12, m: 'frame' }); pile(k, [[-1.0, 1.5, 1.6], [-.3, 2.1, 2.3], [.7, 2.0, 2.2], [1.0, 1.5, 1.7]], { m: 'panel' }) }); k.lathe([[.8, 8.5], [.8, 9.3]], { n: 12, m: 'frame' }) })
  const tur = rig.node(frame, [0, 9.2, 0], [.05, 0, 0])
  const st = [[1.4, 1.25, 1.7, -4.2, 1.1], [4.2, 1.5, .2, -4.0, .7], [8.4, 1.75, -2.6, -4.4, .34]]
  rig.add('turret', tur, k => {
    k.lathe([[1.1, -.2], [1.1, .3]], { n: 14, m: 'frame' })
    // the fighter: a long nose, a chest that is wider, engines behind
    hull(k, [sec(-4.8, [.9, 2.2], [1.5, 1.8, .7], [1.0, .4]), sec(-3.0, [1.1, 2.6], [1.9, 2.0, .4], [1.3, 0]), sec(1.0, [1.0, 2.5], [1.8, 1.9, .3], [1.2, -.1]), sec(3.0, [.78, 2.2], [1.3, 1.6, .35], [.9, 0]), sec(5.6, [.5, 1.45], [.86, .95, .1], [.55, -.2]), sec(8.0, [.2, .5], [.38, .3, -.1], [.24, -.25]), sec(8.9, [.05, .12], [.1, .08, 0], [.06, -.06])], { m: 'main' })
    hull(k, [sec(7.2, [.32, .84], [.56, .56, .0], [.36, -.24]), sec(8.0, [.22, .53], [.4, .32, -.11], [.26, -.27]), sec(8.95, [.05, .15], [.12, .1, -.02], [.08, -.08])], { m: 'accent', hi: [] })
    canopy(k, [[2.3, .6, .55, 2.15], [3.2, .78, .85, 1.95], [4.5, .68, .72, 1.6], [5.7, .34, .2, 1.32]], [3.15, 4.4], { rib: 'trim' })
    k.mirror(() => {
      // air intakes beside the cockpit, a stripe on the nose
      k.at(1.75, 1.0, 2.3, () => { skin(k, [[[-.7, -.8, -2.4], [.6, -.6, -2.4], [.6, .7, -2.4], [-.7, .9, -2.4]], [[-.6, -.8, .7], [.7, -.55, .4], [.7, .65, .4], [-.6, .9, .9]]], { m: 'panel' }); skin(k, [[[-.42, -.6, .4], [.5, -.4, .2], [.5, .5, .2], [-.42, .7, .5]], [[-.42, -.6, .84], [.5, -.4, .56], [.5, .5, .6], [-.42, .7, .96]]], { m: 'ink', hi: [] }) })
      // the wings, blue at the tips, with drooping ends
      wing(k, st); const tip = [[7.0, 1.68, -1.5, -4.3, .46], [8.45, 1.77, -2.55, -4.45, .4]]; wing(k, tip, { m: 'panel' }); k.at(8.45, 1.75, -3.3, () => fin(k, [[1.1, .25], [.6, -1.0], [-1.6, -1.2], [-1.9, .5], [-.6, .6]], .28, { m: 'accent', b: .08 }), [0, 0, .5])
      k.at(5.0, 1.86, -1.9, () => k.plate([[-1.5, 1.2], [1.6, -.6], [1.6, -1.2], [-1.5, .4]], .16, { m: 'accent', b: .04 }), [0, 0, .02])
      // tail fins that lean out, and the two engines
      k.at(1.5, 2.2, -4.0, () => fin(k, [[1.4, -.2], [-.4, 2.9], [-1.7, 3.1], [-1.7, -.2]], .3, { m: 'main', b: .1 }), [0, 0, -.38]); k.at(2.35, 4.2, -4.9, () => fin(k, [[.1, -.1], [-.42, .85], [-.82, .95], [-.82, -.1]], .36, { m: 'panel', b: .08 }), [0, 0, -.38])
      k.at(.85, 1.15, -4.7, () => { k.lathe([[.78, .5], [.82, -.4], [.7, -1.2], [.56, -1.2], [.5, -.5], [0, -.5]], { axis: 'z', n: 14, m: 'metal', hi: [2] }); k.lathe([[.5, -.9], [0, -.9]], { axis: 'z', n: 12, m: 'glow' }) })
    })
  })
  // the large laser on its back, at the right
  const gun = rig.add('main', tur, k => k.at(-1.05, 3.35, -1.0, () => {
    k.at(0, -.6, -.4, () => k.box(.9, .9, 1.6, { m: 'frame', b: .12 }))
    slice(k, [[-2.4, -.5], [1.6, -.6], [1.9, -.1], [1.6, .55], [-1.9, .75], [-2.5, .4]], 1.25, { m: 'panel', b: .2 }); k.at(0, .66, -.4, () => k.box(.8, .2, 2.2, { m: 'trim', b: .06 }))
    k.moving('recoil', [0, 0, 0], () => k.at(0, 0, 1.7, () => { k.lathe([[.44, 0], [.44, 1.2], [.36, 1.3], [.36, 2.9], [.5, 3.0], [.5, 3.6], [.34, 3.6], [.3, 3.2], [0, 3.2]], { axis: 'z', n: 12, m: 'metal', hi: [4] }); k.lathe([[.32, 3.28], [0, 3.28]], { axis: 'z', n: 12, m: 'glow' }) }))
  }))
  rig.main = { ...gun, mouth: [[-1.05, 3.35, 4.4]] }
  const D = {
    pad(k) { k.at(.2, 0, 0, () => { pile(k, [[-1.0, 1.4, 1.6], [-.4, 1.8, 2.1], [.4, 1.8, 2.1], [.8, 1.3, 1.6, 0, true]]) }) },
    upper(k, a) { k.at(.2, 0, 0, () => { pile(k, [[-a - .1, .9, 1.0], [-.5, 1.0, 1.1]], { m: 'frame' }); pile(k, [[-a + .3, 1.1, 1.2], [-1.1, 1.3, 1.4]], { m: 'panel' }) }) },
    fore(k) { k.at(.2, 0, 0, () => { disc(k, .68, .7, 'metal'); pile(k, [[-2.9, 1.3, 1.5], [-2.4, 1.7, 1.9], [-1.0, 1.6, 1.8], [-.4, 1.1, 1.3, 0, true]]); front(k, 0, -1.7, .9, () => k.plate(rect(.9, 1.6, .2), .16, { m: 'trim', b: .05 })); fist(k, -2.8, .95) }) },
    gun(k) { k.at(1.15, -2.0, 0, () => { k.box(.5, 1.5, .9, { m: 'panel', b: .12 }); for (const z of [.24, -.24]) k.at(0, -.7, z, () => k.lathe([[.17, 0], [.17, .9], [.1, .9], [.1, .7], [0, .7]], { axis: 'z', n: 8, m: 'metal' }), [PI / 2, 0, 0]) }) },
  }
  const L = arm(rig, tur, 1, { at: [2.7, .3, .2], a: 2.1, out: .2, fwd: .05, bend: .95, turn: .1, tag: 'secondary', stride: 6 }, D); arm(rig, tur, -1, { at: [2.7, .3, .2], a: 2.1, out: .22, fwd: -.05, bend: .7, turn: .1, tag: 'secondary', stride: 6 }, D)
  rig.second = { ...L.gun, mouth: [[1.15, -3.6, .24], [1.15, -3.6, -.24]] }
  return { tur }
} }

// ---------------------------------------------------------------- Elemental: an egg of armour with a black slit and ribs for a chest, two tall missile boxes that stand out behind it like wings, a laser for a right arm and a claw at the left
const egg = {
  bones: { scale: .42, hip: [1.35, 3.95], a: 1.65, b: 1.75, h: 1.0, foot: [1.95, .9, -.6], waist: 4.2, neck: 3.5, shoulder: [2.75, 3.1, -.1], arm: [2.2, 2.3], chest: .1, stride: 5.2, lift: .8 },
  thigh(k, a) { stack(k, [[-a - .1, .86, .9], [-a * .45, 1.08, 1.14], [.3, .95, 1.0]], { m: 'main' }); k.at(0, -a + .1, 0, () => k.lathe([[.9, -.18], [1.02, -.1], [1.02, .14], [.9, .22]], { n: 14, m: 'frame' })) },
  shin(k, b) {
    // boots like bells, a round disc at the calf and a cap on the knee
    stack(k, [[-b - .3, 1.45, 1.55, .05], [-b * .6, 1.28, 1.36, 0], [-.3, 1.05, 1.1], [0, .85, .9, 0, true]], { m: 'main' })
    front(k, 0, -.1, .86, () => { k.plate(both([[.5, -.55], [.72, 0], [.5, .6]]), .36, { m: 'trim', b: .12 }) }, -.12); front(k, 0, -b * .72, 1.3, () => k.plate(both([[.55, -.6], [.7, .5]]), .14, { m: 'panel', b: .05 }), -.12)
    k.mirror(() => k.at(1.2, -b * .55, 0, () => k.lathe([[.42, -.1], [.42, .16], [.3, .22], [0, .22]], { axis: 'x', n: 12, m: 'trim', hi: [1] })))
  },
  boot(k, h) {
    const p = both([[.9, -1.3], [1.35, -.8], [1.35, .8], [1.05, 1.9], [.5, 2.3]])
    k.loft([{ y: -h, p }, { y: -h + .36, p }], { m: 'rubber' })
    k.loft([{ y: -h + .34, p: scaled(p, .95) }, { y: -h + .8, p: scaled(p, .9) }, { y: -h + 1.25, p: scaled(p, .66, .5, 0, -.1), hi: true }], { m: 'main', soft: true })
  },
  pelvis(k) { stack(k, [[-.9, .8, .9], [-.2, 1.7, 1.4], [.5, 1.75, 1.45]], { m: 'frame' }); front(k, 0, .1, 1.15, () => { k.plate(both([[.95, -.5], [.8, .4], [.3, 1.25]]), .4, { m: 'main', b: .12 }); k.at(0, .4, .1, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 0, -.3 + i * .34, () => k.box(1.1 - i * .26, .06, .14, { m: 'ink', b: 0 })) })) }, -.1) },
  torso(k) {
    // the shell, all in one: no neck and no head
    k.lathe([[1.7, .1], [2.0, .5], [1.9, .8]], { n: 16, m: 'frame' })
    const R = [[.6, 1.75, 1.55, .05], [1.3, 2.15, 1.95, .1], [2.5, 2.7, 2.3, .15], [3.6, 2.75, 2.35, .15], [4.6, 2.35, 2.15, .2], [5.4, 1.7, 1.65, .15], [5.95, .9, .95, .05], [6.1, .3, .35, 0]]
    stack(k, R, { m: 'main', n: 20 })
    // the slit under a heavy brow
    k.at(0, 4.35, .28, () => { k.lathe([[2.3, -.42], [2.46, -.36], [2.42, .34], [2.26, .42]], { n: 28, m: 'ink' }); k.lathe([[2.2, .28], [2.46, .34], [2.36, .56], [1.9, 1.05]], { n: 28, m: 'main', hi: [1] }); front(k, 0, .34, 2.4, () => k.plate(both([[.55, -.3], [.3, .1], [0, .42]]), .16, { m: 'main', b: .05 }), -.1) }, [.06, 0, 0], [.98, 1, .92])
    k.mirror(() => { k.at(.85, 4.32, 2.33, () => k.box(.72, .24, .14, { m: 'glow', b: .04 }), [0, .36, 0]) })
    // the ribs: a breast bone and arcs that hang from it, in a dark field
    front(k, 0, 2.5, 2.2, () => k.plate(both([[.5, -1.35], [1.65, -1.1], [1.8, -.3], [1.35, .8], [.6, 1.45]]), .3, { m: 'frame', b: .1 }), -.04)
    k.at(0, 2.5, 2.48, () => { k.at(0, .05, .06, () => k.box(.3, 2.5, .28, { m: 'trim', b: .08 }), [.04, 0, 0]); k.mirror(() => { for (let i = 0; i < 4; i++) k.tube([[.1, .95 - i * .5, .1], [.75, .86 - i * .5, .06], [1.4 - i * .16, 1.12 - i * .52, -.22]], .13, { m: 'trim', n: 6, step: 3 }) }) })
    k.mirror(() => { k.at(2.1, 3.6, 1.7, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(0, -i * .3, 0, () => k.box(.7, .13, .3, { m: 'ink', b: 0 }), [0, .7, .1]) })) })
  },
  back(k) {
    // the boxes: narrow at the foot, wide on top, a round mouth near the upper edge and a small one under it
    k.mirror(() => k.at(2.2, 4.3, -3.2, () => {
      const p = [[-1.0, -2.7], [1.75, -2.9], [1.75, -1.4], [.35, 2.3], [-.7, 2.3], [-1.0, 1.6]]
      k.at(0, 0, 1.05, () => k.at(0, 0, 0, () => k.plate(p, 2.6, { m: 'main', b: .16, low: true }), [PI / 2, 0, 0], [1, 1, 1]))
    }, [0, 0, -.1]))
    k.mirror(() => k.at(2.2, 4.3, -3.2, () => k.at(0, 0, 3.66, () => {
      front(k, 0, 0, -.02, () => k.plate([[-.75, -2.4], [1.45, -2.55], [1.45, -1.35], [.25, 1.8], [-.55, 1.8]], .12, { m: 'panel', b: .05 }))
      k.at(.38, 1.55, .1, () => { k.lathe([[.86, -.05], [.86, .2], [.7, .28], [.62, .28], [.62, .02]], { axis: 'z', n: 16, m: 'trim', hi: [1, 2] }); k.lathe([[.64, .06], [0, .06]], { axis: 'z', n: 16, m: 'ink' }) }); k.at(.05, -.1, .1, () => { k.lathe([[.4, -.05], [.4, .14], [.26, .14], [.26, .02]], { axis: 'z', n: 12, m: 'trim', hi: [1] }); k.lathe([[.28, .04], [0, .04]], { axis: 'z', n: 12, m: 'ink' }) })
    }), [0, 0, -.1]))
    // the jump jets between them
    k.at(0, 2.6, -2.3, () => { k.box(2.4, 2.6, 1.0, { m: 'panel', b: .25 }); k.at(0, .3, -.5, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(0, i * .4, 0, () => k.box(1.6, .18, .1, { m: 'ink', b: 0 })) })); k.mirror(() => k.at(.65, -1.3, -.1, () => k.lathe([[.4, .3], [.52, -.4], [.6, -.55], [.42, -.55], [.3, 0], [0, 0]], { n: 12, m: 'metal', hi: [2] }))) })
  },
  pad(k) { k.at(.35, .1, 0, () => { dome(k, 1.35, 1.2, { m: 'main', n: 18 }); k.lathe([[1.28, -.6], [1.46, -.5], [1.46, .02], [1.32, .12]], { n: 18, m: 'panel', hi: [2] }); k.lathe([[1.28, -.6], [0, -.4]], { n: 18, m: 'frame' }) }, [0, 0, -.5]) },
  upper(k, a) { stack(k, [[-a, .72, .74], [-a * .5, .84, .88], [.1, .8, .84]], { m: 'frame' }); k.at(0, -a * .62, 0, () => k.lathe([[.86, -.3], [.98, -.2], [.98, .2], [.86, .3]], { n: 14, m: 'panel', hi: [0, 2] })) },
  fore(k, b) { ball(k, .72, { m: 'frame', n: 12, rings: 8 }); stack(k, [[-b + .02, .72, .76], [-b * .72, 1.02, 1.08], [-b * .3, .98, 1.04], [-.15, .74, .78, 0, true]], { m: 'main' }); k.at(0, -b * .55, 0, () => k.lathe([[1.0, -.16], [1.12, -.1], [1.12, .1], [1.0, .16]], { n: 14, m: 'panel' })) },
}
/** The claw at its left hand: three hooks that close on each other. */
const claw = k => { k.lathe([[0, -.7], [.62, -.6], [.7, -.3], [.62, .1], [0, .2]], { axis: 'z', n: 12, m: 'frame', hi: [1] }); for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => slice(k, [[-.1, .3], [.5, .62], [1.3, .72], [1.95, .3], [2.05, -.05], [1.5, .22], [.9, .26], [.3, .02]], .46, { m: 'metal', b: .1 }), [0, 0, i / 3 * PI * 2 + .3]) }
/** The laser: a fluted drum with a lens. The arm goes into its back. */
const beam = k => { k.lathe([[0, -.6], [.8, -.6], [.98, -.4], [.98, .2], [.9, .3]], { axis: 'z', n: 14, m: 'panel', hi: [1] }); k.lathe([[.86, .2], [.86, 2.6], [1.0, 2.7], [1.0, 3.2], [.8, 3.45], [.56, 3.45], [.5, 3.1], [0, 3.1]], { axis: 'z', n: 16, m: 'main', hi: [4] }); k.one(() => { for (let i = 0; i < 8; i++) k.at(0, 0, 1.4, () => k.at(0, .9, 0, () => k.box(.2, .16, 2.0, { m: 'trim', b: .04 })), [0, 0, i / 8 * PI * 2]) }); k.at(0, 0, 3.16, () => ball(k, .5, { m: 'glow', n: 12, rings: 8 })) }
models['mechwarrior.clan.elemental'] = { paint: { main: '#7d93a4', frame: '#2f353c', trim: '#b9c6cf', panel: '#4a6176', metal: '#a9b1b8', rubber: '#24282d', glow: '#ff3f2a', accent: '#e8d9a0', ink: '#0a0c0f', glass: '#ff5a3a' }, build: (rig, u) => trooper(rig, u, egg, { right: { at: [-4.1, .75, 1.7], rot: [.62, -.12, 0], draw: beam, grip: { at: [0, 0, -.5], bare: true, reach: 0, back: [0, 1, 0], bar: [1, 0, 0] }, mouth: [[0, 0, 3.6]], swing: .22 }, left: { at: [4.0, .35, 2.0], rot: [.7, .1, 0], draw: claw, grip: { at: [0, 0, -.6], bare: true, reach: 0, back: [0, 1, 0], bar: [1, 0, 0] }, swing: .22 } }) }
