// Units of Supreme Commander: Forged Alliance. Aeon: pale silver shells and green on black machinery. Cybran: black iron with red veins.
// Seraphim: dark bronze with gold lines and white light. UEF: grey-blue slabs with cut corners.
import { rect, both, scaled, oval, inset } from '../shape.js'
import { blade, inlay, ball, dome, hoop, skin, fin, sec, hull, sheet, lerp, unit, cross, CUTS } from '../forms.js'
import { form, hide, cover, on } from '../beasts.js'
import { afloat, walk } from '../frames.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front (+Z): its z goes down. */
const front = (k, x, y, z, fn, tilt = 0, yaw = 0) => k.at(x, y, z, () => k.at(0, 0, 0, fn, [PI / 2 + tilt, 0, 0]), [0, yaw, 0])
/** Turns a plate to the outer side (+X): x goes down, z stays forward. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** Slabs with cut corners on top of each other: [y, width, depth, z, worn]. */
const pile = (k, rows, { c = .2, m = 'main', x = 0 } = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(rect(w, d, Math.min(w, d) * c), 1, 1, x, z), hi })), { m })
const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))
/** A joint along X with a worn rim. */
const pin = (k, r, w, m = 'metal', n = 14) => k.lathe([[0, -w], [r * .84, -w], [r, -w + .12], [r, w - .12], [r * .84, w], [0, w]], { axis: 'x', n, m, hi: [1, 3] })
/** A standing plate with a line that runs around inside its edge, on both faces: corners [z, y]. d: how far in the line is, w: how wide. */
const framed = (k, pts, th, { m = 'main', line = 'trim', d = .16, w = .14, b = .06 } = {}) => { fin(k, pts, th, { m, b }); fin(k, inset(pts, d), th + .1, { m: line, b: .02 }); fin(k, inset(pts, d + w), th + .18, { m, b: .03 }) }
/** A line on a soft body through places [u, v]. */
const vein = (k, S, pts, r = .09, o = {}) => k.tube(pts.map(([u, v]) => S(u, v, r * .3)), r, { m: 'trim', n: 6, step: 3, ...o })
/** A long body through slices with cut corners: [z, left, right, low, high, cut at the top, cut below]. */
const beam = (k, secs, o = {}) => skin(k, secs.map(([z, x0, x1, y0, y1, c = .2, d = c]) => [[x0 + d, y0, z], [x0, y0 + d, z], [x0, y1 - c, z], [x0 + c, y1, z], [x1 - c, y1, z], [x1, y1 - c, z], [x1, y0 + d, z], [x1 - d, y0, z]]), { hi: [2, 4], ...o })
/** Two legs. */
const pair = (rig, o, make) => walk(rig, 'soviet', { stride: o.stride ?? 5, duty: .6, lift: o.lift ?? 1.1, bob: o.bob ?? .14, sway: o.sway ?? .25, tilt: .015, rams: false, make, legs: [1, -1].map((s, i) => ({ s, hip: [s * o.hip[0], o.hip[1], o.hip[2] ?? 0], foot: [s * o.foot[0], o.foot[1 + i]], a: o.a, b: o.b, h: o.h, w: o.w ?? 1, bend: o.bend ?? 1, yaw: s * (o.toe ?? .1), at: i * .5 })) })

const AEON = { main: '#bfd3e2', frame: '#2a2f36', trim: '#2f9168', panel: '#8ea3c4', metal: '#7c8896', rubber: '#1b1e23', glow: '#f3ffff', accent: '#e6f2f8', ink: '#0a0c10', glass: '#7fe0cf' }
// ---------------------------------------------------------------- Galactic Colossus: a slim giant of pale plates over black machinery, one white eye in a small head, green arched shoulders, a burning core in its chest, forearms like searchlights and feet like flowers of claws
models['supcom.aeon.galactic-colossus'] = { paint: AEON, build(rig) {
  const leg = {
    hip(k) { pin(k, .62, .62, 'frame'); k.at(.72, .1, 0, () => fin(k, [[-.8, .5], [.7, .55], [.8, 0], [.3, -1.0], [-.5, -.9]], .24, { m: 'rubber', b: .07 }), [0, 0, .22]) },
    thigh(k, a) {
      pile(k, [[-a + .1, .8, .9], [-a + 1.2, 1.05, 1.15], [-a * .52, 1.36, 1.35], [-.6, 1.1, 1.2], [.1, .8, .9]], { m: 'frame' })
      // two long plates side by side, each with a fold in the middle
      k.mirror(() => { for (const [zs, d] of [[1, .5], [-1, .46]]) skin(k, [[-.35, .2, .4, .1], [-a * .48, .3, .68, .1], [-a * .56, .3, .68, .1], [-a + .75, .18, .42, .08]].map(([y, w, z]) => [[.36 - w + .02, y, zs * (z - .1)], [.36 - w * .86, y, zs * (z + d * .28)], [.36 + w * .6, y, zs * (z + d * .28)], [.36 + w, y, zs * (z - .2)], [.36 + w * .9, y, zs * (z - .4)]]), { m: 'main', hi: [2], paint: i => (i === 0 ? 'panel' : i === 1 ? 'accent' : 'main') }) })
      k.at(.66, -a * .5, 0, () => k.box(.2, 1.7, .7, { m: 'panel', b: .08 }))
    },
    knee(k) { pin(k, .5, .5, 'frame'); k.mirror(() => k.at(.56, -.05, .05, () => { k.lathe([[.56, -.1], [.56, .1], [.44, .2], [.2, .2], [.14, .28], [0, .28]], { axis: 'x', n: 14, m: 'main', hi: [1] }) })) },
    shin(k, b) {
      pile(k, [[-b, 1.2, 1.3], [-b * .5, 1.05, 1.2], [-.5, .8, .85], [.1, .74, .8]], { m: 'frame' }); k.one(() => { for (const y of [-.35, -.6, -.85]) k.at(0, y, 0, () => k.box(.98, .12, 1.02, { m: 'metal', b: .04 })) })
      // the pale cup around the leg, with a dark notch in front
      const R = [[-.95, .72, .8], [-1.35, .84, .95], [-2.2, .98, 1.08], [-2.72, .9, 1.0]].map(([y, w, d]) => both([[w * .4, d], [w * .84, d * .72], [w, .1], [w * .86, -d * .72], [w * .4, -d]]).map(([x, z]) => [x, y, z])); skin(k, R, { m: 'main', hi: [] })
      for (const s of [1, -1]) front(k, 0, -1.0, s * .93, () => k.plate([[-.44, 0], [.44, 0], [.1, 1.15], [-.1, 1.15]].map(([x, z]) => [s * x, z]), .3, { m: 'ink', b: .03 }), s > 0 ? -.13 : PI + .13)
      front(k, 0, -.86, .74, () => k.plate(both([[.34, 0], [.7, .24], [.62, .42], [.3, .2]]), .2, { m: 'accent', b: .05 }), -.1)
      k.at(1.0, -1.75, 0, () => k.box(.26, .9, 1.0, { m: 'rubber', b: .08 }))
      // the ribbed ankle between two pale posts
      k.one(() => { for (let i = 0; i < 4; i++) k.at(0, -b + .95 - i * .27, .08, () => k.box(1.0, .16, 1.42, { m: 'metal', b: .05 })) }); k.mirror(() => { k.at(.76, -b + .55, .1, () => k.box(.26, 1.3, .62, { m: 'main', b: .08 })) })
    },
    foot(k, h) {
      k.lathe([[.55, 0], [1.05, -.2], [1.2, -.4], [1.2, -.62], [.9, -.8], [0, -.8]].reverse(), { n: 18, m: 'rubber', hi: [2] }); k.at(0, -.3, 0, () => hoop(k, 1.12, .12, .1, { n: 18, m: 'metal' }))
      k.around(9, () => { fin(k, [[.95, -.34], [1.35, -.3], [1.75, -.62], [1.98, -h], [1.62, -h], [1.4, -.86], [.95, -.8]], .5, { m: 'main', b: .1 }); fin(k, [[1.12, -.22], [1.38, -.2], [1.72, -.5], [1.66, -.64], [1.1, -.5]], .24, { m: 'frame', b: .05 }) }, .1)
    },
  }
  const f = pair(rig, { hip: [1.42, 9.05], foot: [1.72, .5, -.4], a: 4.05, b: 4.05, h: 1.1, stride: 7, lift: 1.4, sway: .35, toe: .14 }, leg)
  rig.add('body', f, k => { k.at(0, 8.5, 0, () => pile(k, [[-.45, 1.0, 1.1], [0, 1.5, 1.4], [.8, 1.7, 1.5], [1.1, 1.4, 1.3]], { m: 'frame' })); k.one(() => { for (const y of [8.45, 8.7, 8.95]) k.at(0, y, .72, () => k.box(.8, .12, .2, { m: 'metal', b: .04 })) }); k.at(0, 9.1, 0, () => k.lathe([[0, 0], [1.05, 0], [1.05, .3], [.9, .42], [0, .42]], { n: 16, m: 'rubber', hi: [2] })) })
  const tur = rig.node(f, [0, 9.3, 0])
  rig.add('turret', tur, k => {
    // the black trunk; front is v = 0, the left side v = PI / 2
    const S = form([[0, 5.5, -.35, 1.1, .9, 1.0, 2.4], [0, 4.9, -.15, 2.2, 1.5, 1.5, 2.6], [0, 3.7, 0, 2.62, 1.75, 1.6, 2.6], [0, 2.3, 0, 2.3, 1.5, 1.4, 2.4], [0, 1.0, 0, 1.62, 1.1, 1.1, 2.4], [0, 0, 0, 1.4, .95, 1.0, 2.4]])
    hide(k, S, { m: 'frame', n: 20, seg: 3 })
    for (const s of [1, -1]) {
      const V = (a, b) => [s * a, s * b], C = (u, v, h, m = 'main', o = {}) => cover(k, S, { u, v, h, m, bulge: .08, b: .09, ...o })
      // breast plates, the ribs with two dark gaps, and the belly plates that meet in a wedge
      C([q => 1.42 + .1 * q, q => 2.2 - .3 * Math.abs(q - .45)], V(.48, 1.28), .42, 'main', { bulge: .16 }); on(k, S, 1.6, s * .56, .56, () => k.one(() => { for (const z of [-.2, 0, .2]) k.at(0, 0, z, () => k.box(.4, .08, .1, { m: 'ink', b: 0 })) }), s * -.3)
      C([2.3, 2.66], V(.86, 1.75), .34); C([2.8, 3.06], V(.96, 1.42), .3, 'accent', { bulge: .02 }); C([3.22, 3.48], V(.96, 1.4), .3, 'accent', { bulge: .02 }); C([2.5, 4.25], V(.72, .98), .32); C([3.6, 4.3], V(.98, 1.6), .28)
      C([q => 2.36 + .3 * (1 - q), 4.5], [p => s * .1, p => s * (.62 - .12 * p)], .3); C([2.9, 4.3], V(.2, .46), .4, 'panel', { bulge: .02 })
      // the back: long shells with a dark spine between them
      C([.9, 2.3], V(1.9, 3.0), .36, 'main', { bulge: .14 }); C([2.4, 3.6], V(1.95, 2.95), .3); C([3.7, 4.6], V(2.0, 2.9), .24, 'panel')
      on(k, S, 1.5, s * 2.6, .4, () => k.box(.4, .3, 1.0, { m: 'trim', b: .1 }))
    }
    // the core in its ring of struts
    k.at(0, 3.32, 1.62, () => { k.lathe([[0, 0], [.9, 0], [.9, .16], [.74, .28], [0, .1]], { axis: 'z', n: 20, m: 'rubber', hi: [2] }); k.at(0, 0, .2, () => { k.at(0, 0, .12, () => ball(k, .5, { m: 'glow', n: 16 })); for (const a of [.62, PI - .62, PI + .62, -.62, PI / 2, -PI / 2]) k.at(0, 0, 0, () => k.at(.86, 0, .05, () => k.box(.6, .17, .24, { m: 'main', b: .05 })), [0, 0, a]); k.at(0, 0, .02, () => k.lathe([[.74, 0], [.74, .16], [.6, .16], [.6, 0]], { axis: 'z', n: 20, m: 'main' })) }) })
    front(k, 0, 5.05, 1.42, () => k.plate(both([[1.5, -.42], [1.62, .16], [.9, .5], [.5, .36], [.12, .8]]), .34, { m: 'main', b: .1 }), -.34); front(k, 0, 5.2, 1.78, () => k.plate(rect(.12, 1.2), .06, { m: 'ink', b: 0 }), -.34)
    // the arch of the shoulders: pale at the neck, green further out
    k.mirror(() => {
      const ring = ([x, top, low, zf, zb]) => [[x, low, zf], [x + .06, lerp(low, top, .62), zf + .04], [x, top, zf - .5], [x, top, zb + .5], [x + .06, lerp(low, top, .6), zb - .04], [x, low, zb]], A = (r, o) => skin(k, r.map(ring), { hi: [1, 3], ...o })
      A([[.7, 5.95, 4.7, 1.3, -1.5], [2.0, 5.7, 4.5, 1.4, -1.4], [2.9, 5.1, 4.0, 1.25, -1.25]], { m: 'main' }); A([[2.75, 5.3, 4.05, 1.38, -1.38], [3.5, 4.78, 3.5, 1.2, -1.2], [4.02, 4.2, 3.15, .95, -.95], [4.14, 3.85, 3.15, .85, -.85]], { m: 'trim' })
      A([[1.5, 5.95, 4.62, 1.54, -1.54], [2.0, 5.86, 4.5, 1.54, -1.54]], { m: 'trim' }); k.at(2.42, 4.75, 1.36, () => k.box(.84, .7, .2, { m: 'trim', b: .06 }), [-.05, .1, -.42]); k.at(4.12, 3.9, 0, () => k.box(.2, 1.5, .34, { m: 'main', b: .06 }), [0, 0, .16])
      k.at(3.45, 3.52, 1.2, () => k.lathe([[.24, 0], [.24, .2], [0, .24]], { axis: 'z', n: 12, m: 'ink' })); for (const [x, z, h] of [[1.05, -.7, 1.0], [2.3, -.5, .8]]) k.at(x, 5.8, z, () => k.lathe([[.07, 0], [.05, h], [0, h]], { n: 6, m: 'trim' }))
    })
    // the small head with its one eye
    k.at(0, 6.05, .75, () => { k.lathe([[.95, -.9], [.8, -.5], [.72, -.2]], { n: 16, m: 'rubber' }); ball(k, .78, { m: 'frame', n: 18 }); k.at(0, .1, .2, () => dome(k, .8, .72, { m: 'rubber', n: 16 })); k.mirror(() => { k.at(.74, 0, .12, () => k.box(.34, .8, .7, { m: 'trim', b: .12 }), [0, .3, 0]); k.at(.4, .52, .46, () => k.box(.36, .16, .5, { m: 'main', b: .06 }), [.5, .4, -.5]) }); k.at(0, .86, -.05, () => k.box(.3, .3, .8, { m: 'main', b: .1 })) })
  })
  rig.main = rig.add('main', tur, k => k.at(0, 6.05, 1.4, () => { k.lathe([[.54, 0], [.54, .24], [.42, .34], [.42, .1], [0, .1]], { axis: 'z', n: 18, m: 'main', hi: [1] }); k.at(0, 0, .14, () => ball(k, .4, { m: 'glow', n: 16 })) }))
  rig.main.mouth = [[0, 6.05, 2.0]]
  rig.second = rig.add('secondary', tur, k => k.mirror(() => {
    // the arm: a bundle of black rams, and a forearm like a searchlight that holds a claw of light
    for (const [x, z] of [[3.2, .28], [3.7, .28], [3.2, -.28], [3.7, -.28]]) k.at(x, 1.5, z, () => k.lathe([[.26, 0], [.3, .1], [.3, 1.0], [.22, 1.06], [.22, 1.7], [0, 1.7]], { n: 8, m: 'rubber', hi: [2] })); k.at(3.45, 1.75, 0, () => k.box(1.2, .3, 1.2, { m: 'metal', b: .08 })); k.at(3.45, 2.45, 0, () => k.box(1.14, .16, 1.14, { m: 'metal', b: .05 }))
    k.at(3.48, .62, 0, () => {
      k.lathe([[0, -1.5], [.6, -1.5], [.86, -1.2], [.92, -.2], [.98, .9], [.98, 1.5]], { axis: 'z', n: 16, m: 'frame', hi: [1] }); k.at(0, .7, -.45, () => k.box(1.0, .8, 1.3, { m: 'rubber', b: .14 }))
      k.lathe([[1.0, 1.3], [1.14, 1.4], [1.14, 1.72], [1.02, 1.86], [.9, 1.86]], { axis: 'z', n: 16, m: 'main', hi: [2] }); k.lathe([[.9, 1.86], [.78, 1.74]], { axis: 'z', n: 16, m: 'trim' }); k.lathe([[.8, 1.76], [.5, 1.4], [0, 1.3]], { axis: 'z', n: 16, m: 'ink', soft: true })
      for (const [x, y, r] of [[-.22, -.24, .34], [.3, .3, .17], [-.1, .44, .15], [.42, -.2, .14]]) k.at(x, y, 1.5, () => ball(k, r, { m: 'glow', n: 12, rings: 6 }))
      for (const [a, m] of [[-.7, 'main'], [.95, 'panel'], [PI - .5, 'main']]) k.at(0, 0, 0, () => k.at(0, .92, .1, () => { k.box(.78, .26, 1.7, { m, b: .1 }); if (m === 'main') k.one(() => { for (const z of [-.45, -.15, .15, .45]) k.at(0, .14, z, () => k.box(.5, .06, .14, { m: 'ink', b: 0 })) }) }), [0, 0, a])
    }, [.12, -.08, 0])
  }))
  rig.second.mouth = [[3.4, .4, 2.0], [-3.4, .4, 2.0]]
  rig.sockets = {}
  return { tur }
} }

const SERAPHIM = { main: '#54728d', frame: '#27303b', trim: '#f2cf74', panel: '#3d5269', metal: '#8b94a0', rubber: '#171b21', glow: '#eefcff', accent: '#fff0c4', ink: '#090b0f', glass: '#a9dcec' }
// ---------------------------------------------------------------- Ythotha: thin and very tall, a chest like a vase with gold rings, two pairs of high shields that stand beside its floating eye, long arms that end in light, and shins like stilts
models['supcom.seraphim.ythotha'] = { paint: SERAPHIM, build(rig) {
  const leg = {
    hip(k) { pin(k, .6, .55, 'frame'); k.mirror(() => k.at(.56, 0, 0, () => k.lathe([[.42, 0], [.42, .1], [.24, .14], [0, .14]], { axis: 'x', n: 14, m: 'trim' }))) },
    thigh(k, a) {
      const T = blade(k, [[0, .55, -.05, .42, .4], [0, .1, 0, .72, .62], [0, -a * .35, .08, .7, .62], [0, -a * .7, .02, .56, .5], [0, -a + .2, -.02, .46, .42]], { cut: CUTS.bar }); inlay(k, T, { u: [.35, 2.3], w: .62, m: 'trim', h: .07, blunt: true }); inlay(k, T, { u: [.6, 2.1], w: .36, m: 'panel', h: .12, blunt: true }); inlay(k, T, { u: [2.5, 3.7], w: [-.5, -.16], m: 'trim', h: .07, blunt: true }); inlay(k, T, { u: [2.5, 3.7], w: [.16, .5], m: 'trim', h: .07, blunt: true })
      inlay(k, T, { u: [.6, 3.2], w: .4, m: 'trim', h: .07, blunt: true, low: true })
      // the spur on the outside above the knee
      k.at(.48, 0, -.1, () => framed(k, [[-.35, -a * .3], [.2, -a * .4], [.3, -a + .25], [-.25, -a + .1], [-1.0, -a + .85], [-.75, -a * .62]], .26, { d: .13, w: .12 }))
    },
    knee(k) { for (const x of [-.52, 0, .52]) k.at(x, 0, 0, () => pin(k, x ? .62 : .54, .22, x ? 'main' : 'trim')); k.mirror(() => k.at(.76, 0, 0, () => k.lathe([[.3, -.06], [.3, .06], [0, .08]], { axis: 'x', n: 12, m: 'trim' }))) },
    shin(k, b) { const T = blade(k, [[0, -.3, 0, .32, .38], [0, -b * .5, 0, .3, .36], [0, -b + .5, .05, .42, .46], [0, -b, .1, .38, .42]], { cut: CUTS.bar }); inlay(k, T, { u: [.2, 1.9], w: .4, m: 'trim', h: .07, blunt: true }); inlay(k, T, { u: [.2, 1.9], w: .3, m: 'trim', h: .07, blunt: true, low: true }); k.at(0, -b + .9, .42, () => k.box(.4, .36, .2, { m: 'glass', b: .05 })) },
    foot(k, h) {
      // a bright instep, a cross bar at the toes, and a high spur that stands up behind
      pin(k, .5, .42, 'frame', 12); fin(k, [[-.4, .3], [.35, .5], [1.2, -h + .55], [1.3, -h], [-.3, -h], [-.6, -h + .5]], .74, { m: 'main', b: .1 }); fin(k, [[.15, .42], [.42, .42], [1.15, -h + .7], [.9, -h + .62]], .5, { m: 'accent', b: .06 })
      k.at(0, -h, 1.35, () => k.plate(both([[0, .5], [.62, .34], [1.0, -.12], [.86, -.36], [0, -.3]]), .42, { m: 'main', b: .1 })); k.at(0, -h + .43, 1.38, () => k.plate(rect(.9, .16), .06, { m: 'trim', b: 0 }))
      k.at(.12, 0, 0, () => { fin(k, [[-.3, -h], [-.3, -h + .6], [-1.1, -h + .62], [-1.6, -h + 1.1], [-2.0, -h + 2.2], [-1.95, -h + 1.0], [-1.45, -h + .1], [-1.0, -h]], .5, { m: 'main', b: .1 }); fin(k, [[-.5, -h + .3], [-1.15, -h + .32], [-1.6, -h + .8], [-1.86, -h + 1.4], [-1.7, -h + .72], [-1.2, -h + .14]], .6, { m: 'trim', b: .03 }) }, [0, .42, 0])
    },
  }
  const f = pair(rig, { hip: [1.35, 9.1], foot: [1.6, .9, -.7], a: 3.75, b: 4.5, h: 1.0, stride: 7, lift: 1.4, sway: .3, toe: .12 }, leg)
  rig.add('body', f, k => {
    // the pelvis: a pointed shield with a spiral at each side
    k.loft([{ y: 7.3, p: both([[.2, .5], [.3, 0], [.2, -.4]]) }, { y: 8.1, p: both([[.5, .85], [.75, .2], [.5, -.6]]) }, { y: 8.9, p: both([[.6, .8], [1.0, .2], [.7, -.7]]) }, { y: 9.3, p: both([[.5, .6], [.8, .1], [.5, -.6]]), hi: true }], { m: 'main' })
    front(k, 0, 8.95, .86, () => { k.plate([[-.5, 0], [.5, 0], [.12, 1.3], [-.12, 1.3]], .12, { m: 'trim', b: .03 }); k.plate([[-.3, .12], [.3, .12], [.04, 1.0], [-.04, 1.0]], .18, { m: 'panel', b: .03 }) }, .2)
    k.mirror(() => k.at(.78, 8.75, .55, () => { k.lathe([[0, -.3], [.5, -.3], [.5, .1], [.38, .2], [0, .2]], { axis: 'z', n: 14, m: 'main', hi: [2] }); k.at(0, 0, .2, () => k.lathe([[.36, 0], [.36, .08], [.22, .08], [.22, 0]], { axis: 'z', n: 14, m: 'trim' })) }, [0, .5, 0]))
  })
  const tur = rig.node(f, [0, 9.2, 0])
  rig.add('turret', tur, k => {
    k.lathe([[.6, 0], [.52, .3], [.6, .62], [.8, .95]], { n: 18, m: 'glass' }); k.lathe([[.62, -.05], [.7, 0], [.7, .12], [.58, .16]], { n: 18, m: 'trim', hi: [1] })
    const S = form([[0, 3.5, .05, .8, .66, .66], [0, 3.1, .05, 1.35, 1.0, .95], [0, 2.5, 0, 2.02, 1.4, 1.25, 2.3], [0, 1.85, 0, 1.95, 1.42, 1.25, 2.3], [0, 1.15, 0, 1.42, 1.15, 1.0], [0, .7, 0, .86, .8, .74]])
    hide(k, S, { m: 'main', n: 24, seg: 4 })
    // gold rings around the neck, ripples over the belly, a loop on each shoulder
    const arc = (u, d, w, n = 9) => Array.from({ length: n }, (_, i) => { const q = i / (n - 1) * 2 - 1; return [u + d * q * q, q * w] })
    vein(k, S, arc(.62, -.1, PI, 17)); vein(k, S, arc(1.35, -.5, 1.3)); vein(k, S, arc(1.78, -.75, 1.15)); for (const [u, w] of [[4.55, .42], [4.0, .8], [3.4, 1.1]]) vein(k, S, arc(u, Math.min(.8, 4.9 - u), w), .09); vein(k, S, arc(2.6, .1, .5)); vein(k, S, arc(3.0, .2, .8))
    for (const s of [1, -1]) {
      vein(k, S, [[1.5, s * 1.12], [2.4, s * 1.08], [3.0, s * 1.22], [3.05, s * 1.42], [2.4, s * 1.44], [1.6, s * 1.4]]); vein(k, S, [[3.4, s * 1.7], [2.3, s * 1.75], [1.6, s * 1.9], [1.5, s * 2.3], [2.4, s * 2.4], [3.6, s * 2.3]])
      on(k, S, 2.28, s * .66, .02, () => { k.lathe([[.4, 0], [.4, .1], [.28, .12], [.24, .06]], { n: 16, m: 'trim' }); dome(k, .26, .14, { m: 'glow', n: 14 }) }); on(k, S, .55, s * .95, 0, () => k.lathe([[.17, 0], [.1, .5], [0, .8]], { n: 6, m: 'main' }))
    }
    vein(k, S, [[1.5, PI - .5], [2.6, PI - .3], [4, PI - .4]]); vein(k, S, [[1.5, PI + .5], [2.6, PI + .3], [4, PI + .4]])
    // the pool of light in its neck, and the eye that hangs over it with three small blades around
    k.at(0, 3.42, .08, () => { k.lathe([[.84, -.1], [.88, .1], [.7, .16]], { n: 20, m: 'main', hi: [1] }); dome(k, .72, .3, { m: 'glow', n: 20 }) }, [.12, 0, 0])
    k.mirror(() => k.at(.86, 4.45, -.05, () => framed(k, [[-.1, -.5], [.16, -.3], [.2, .3], [.05, .7], [-.12, .3]], .14, { d: .06, w: .06 }), [0, -.3, -.2])); k.at(0, 4.9, -.1, () => { fin(k, [[-.24, -.1], [.2, -.1], [.26, .4], [.02, 1.15], [-.24, .4]], .3, { m: 'main', b: .06 }); fin(k, [[-.1, .1], [.1, .1], [.12, .4], [.0, .75], [-.12, .4]], .4, { m: 'glow', b: .02 }) })
    // the cones of its shoulders, and the shields: a small one inside and a large one outside, on each side
    k.mirror(s => {
      k.at(1.8, 1.95, 0, () => { k.lathe([[.62, 0], [.42, .5], [.34, 1.2]], { axis: 'x', n: 14, m: 'accent' }); k.lathe([[.68, -.1], [.68, .06], [.6, .1]], { axis: 'x', n: 14, m: 'trim' }) }); k.at(3.35, 2.0, 0, () => k.box(1.1, .7, .8, { m: 'frame', b: .12 }))
      const A = [[-.55, 5.6], [.5, 5.9], [1.0, 3.9], [1.05, 1.7], [.45, .5], [-.6, .6], [-1.15, 1.9], [-1.0, 3.9]], B = [[-.75, 6.3], [.55, 6.6], [1.25, 4.4], [1.35, 2.2], [.5, .1], [-.2, .3], [-1.4, 2.0], [-1.25, 4.4]]
      k.at(2.98, 0, .1, () => { framed(k, A, .36, { d: .16, w: .22 }); k.mirror(() => { k.at(.24, 1.75, .1, () => { k.lathe([[.5, 0], [.5, .1], [.36, .12], [.32, .05]], { axis: 'x', n: 16, m: 'trim' }); k.lathe([[.34, .06], [.2, .16], [0, .2]], { axis: 'x', n: 14, m: 'glow' }) }); k.at(.26, 4.0, 0, () => fin(k, [[-.14, -.9], [.14, -.9], [.2, .4], [0, 1.1], [-.2, .4]], .08, { m: 'trim', b: .02 })) }) }, [0, .26, .12])
      k.at(4.0, 0, -.05, () => { framed(k, B, .42, { d: .18, w: .24 }); k.at(.2, 0, .05, () => { fin(k, [[-.3, 1.3], [.2, 1.0], [.55, 1.8], [.35, 3.0], [-.1, 3.3], [-.35, 2.3]], .28, { m: 'trim', b: .03 }); fin(k, [[-.18, 1.55], [.14, 1.3], [.38, 1.85], [.24, 2.8], [-.06, 3.0], [-.22, 2.3]], .4, { m: 'glow', b: .03 }) }) }, [0, .26, .18])
      // a small gun against aircraft on the outside
      k.at(3.95, 3.5, -.2, () => { k.lathe([[.44, 0], [.44, .3], [.3, .5], [.3, .8], [0, .9]], { axis: 'x', n: 12, m: 'main', hi: [1] }); k.at(.62, 0, 0, () => hoop(k, .36, .07, .09, { n: 12, m: 'trim' }), [0, 0, PI / 2]); k.at(.7, 0, 0, () => k.lathe([[.17, 0], [0, 1.3]], { axis: 'x', n: 8, m: 'accent' }), [0, 0, .12]) })
    })
  })
  rig.main = rig.add('main', tur, k => k.at(0, 4.42, .1, () => { ball(k, .56, { m: 'main', n: 18 }); k.at(0, 0, .3, () => { k.lathe([[.46, 0], [.42, .16], [.32, .2]], { axis: 'z', n: 18, m: 'trim' }); k.at(0, 0, .06, () => ball(k, .34, { m: 'glow', n: 16 })) }); k.at(0, .1, 0, () => k.lathe([[.58, -.05], [.58, .05]], { n: 18, m: 'panel' })) }))
  rig.main.mouth = [[0, 4.42, .9]]
  // the arms: two thin bars down to an elbow like a roll, and a long pod; the right one is open along its middle, full of light
  const pod = (k, open) => {
    for (const z of [-.24, .24]) k.at(0, .75, z, () => k.box(.34, 2.0, .26, { m: 'panel', b: .06 })); for (const x of [-.42, 0, .42]) k.at(x, -.1, 0, () => pin(k, x ? .6 : .5, .18, x ? 'main' : 'trim'))
    k.at(0, -.2, 0, () => {
      const top = open ? .5 : .08, P = [[0, top, -.6, .3, .3], [0, top + .02, .3, .62, .5], [0, top, 2.0, .66, .5], [0, top - .08, 3.8, .5, .38], [0, top - .2, 5.0, .22, .16]], T = blade(k, P, { cut: CUTS.lens })
      inlay(k, T, { u: [.6, 3.7], w: .72, m: 'trim', h: .06 }); inlay(k, T, { u: [.8, 3.4], w: .46, m: 'panel', h: .1 }); inlay(k, T, { u: [2.4, 3.1], w: .24, m: 'glow', h: .16 })
      const L = blade(k, P.map(([x, y, z, w, h]) => [x, y - (open ? 1.3 : .42), z, w * .92, h * .9]), { cut: CUTS.lens }); inlay(k, L, { u: [.6, 3.7], w: .6, m: 'trim', h: .06, low: true })
      if (open) { blade(k, [[0, -.14, -.2, .4, .4], [0, -.14, 1.2, .52, .5], [0, -.16, 3.2, .46, .42], [0, -.3, 5.1, .1, .1]], { cut: CUTS.round, m: 'glow' }); k.at(0, 0, -.3, () => k.box(1.0, 1.5, .8, { m: 'main', b: .16 })) } else { k.at(0, -.25, 4.75, () => ball(k, .36, { m: 'glow', n: 14 })); k.mirror(() => k.at(.62, -.15, .8, () => fin(k, [[-.6, .2], [.7, .1], [.9, -.2], [.1, -.35], [-.4, -1.0], [-.5, -.3]], .22, { m: 'main', b: .05 }), [0, 0, .2])) }
    }, [.5, 0, 0])
  }
  rig.second = rig.add('secondary', tur, k => { k.at(3.2, -.3, 0, () => pod(k, false), [0, -.06, 0]); k.at(-3.2, -.3, 0, () => pod(k, true), [0, .06, 0]) })
  rig.second.mouth = [[3.0, -3.0, 4.6], [-3.0, -3.0, 4.6]]
  rig.sockets = {}
  return { tur }
} }

const CYBRAN = { main: '#4b4a4f', frame: '#28272b', trim: '#e3231c', panel: '#69686e', metal: '#a3a1a5', rubber: '#1a191c', glow: '#ffffff', accent: '#ff7a5e', ink: '#0a090b', glass: '#ff8d74' }
// ---------------------------------------------------------------- Loyalist: a black bot on bird's legs with a lopsided head: a sloping snout beside two round lamps, a ball and a horn on top, a forked gun as long as itself on the right and a hooded blaster with three mouths on the left
models['supcom.cybran.loyalist'] = { paint: CYBRAN, build(rig) {
  const leg = {
    hip(k) { pin(k, .6, .6, 'frame'); k.at(.72, .2, .1, () => { framed(k, [[-1.0, .5], [-.1, 1.5], [.75, 1.2], [1.05, .2], [.5, -1.2], [-.4, -1.3], [-1.1, -.5]], .42, { m: 'trim', line: 'frame', d: .24, w: .1, b: .08 }); k.at(0, 0, 0, () => fin(k, inset([[-1.0, .5], [-.1, 1.5], [.75, 1.2], [1.05, .2], [.5, -1.2], [-.4, -1.3], [-1.1, -.5]], .36), .66, { m: 'main', b: .07 })) }, [0, 0, .12]) },
    thigh(k, a) { fin(k, [[-.5, .3], [.5, .3], [.65, -.6], [.4, -a - .2], [-.4, -a - .2], [-.7, -.7]], .95, { m: 'frame', b: .12 }); k.at(0, -a * .55, .5, () => k.box(.6, 1.0, .3, { m: 'main', b: .08 }), [-.1, 0, 0]) },
    knee(k) { pin(k, .56, .6, 'panel') },
    shin(k, b) { fin(k, [[-.5, .4], [.4, .2], [.62, -.7], [.5, -b + .2], [-.42, -b], [-.72, -b * .5]], .86, { m: 'main', b: .14 }); fin(k, [[.3, -.1], [.66, -.6], [.6, -b + .5], [.36, -b + .3]], .5, { m: 'panel', b: .08 }); k.at(0, -b + .35, 0, () => k.box(1.1, .5, 1.25, { m: 'frame', b: .12 })) },
    foot(k, h) {
      // a red cuff, two long toes that stand apart and a spike behind
      k.at(0, -.2, -.05, () => { k.loft([{ y: -.62, p: both([[.5, .9], [.86, .3], [.72, -.8]]) }, { y: .1, p: both([[.42, .8], [.76, .2], [.62, -.7]]) }, { y: .34, p: both([[.36, .7], [.62, .2], [.5, -.6]]), hi: true }], { m: 'trim' }) }); k.at(0, -.36, .75, () => k.box(.62, .5, .8, { m: 'main', b: .1 }), [.5, 0, 0])
      for (const s of [1, -1]) k.at(s * .36, 0, .3, () => { fin(k, [[-.5, -.35], [.5, -.3], [1.3, -h + .62], [2.1, -h + .42], [2.3, -h + .1], [2.1, -h], [.4, -h], [-.6, -h + .4]], .66, { m: 'main', b: .13 }); fin(k, [[1.35, -h + .56], [2.0, -h + .42], [2.16, -h + .2], [1.5, -h + .22]], .76, { m: 'panel', b: .06 }); fin(k, [[.3, -.22], [.62, -.24], [1.2, -h + .66], [.86, -h + .62]], .34, { m: 'panel', b: .05 }) }, [0, s * .34, 0])
      fin(k, [[-.3, -.2], [-.7, -.3], [-1.75, .28], [-1.2, -.62], [-.6, -h + .2]], .5, { m: 'panel', b: .1 })
    },
  }
  const f = pair(rig, { hip: [1.12, 4.3], foot: [1.5, .9, -.5], a: 1.85, b: 2.15, h: 1.05, bend: -1, stride: 4.4, lift: .9, sway: .2, toe: .16 }, leg)
  rig.add('body', f, k => {
    k.at(0, 3.3, 0, () => pile(k, [[0, 1.0, 1.0, 0], [.5, 1.5, 1.7, 0], [1.4, 1.8, 1.8, 0], [1.75, 1.5, 1.5, 0, 1]], { m: 'frame' })); k.at(0, 4.2, .9, () => k.box(1.2, .9, .4, { m: 'main', b: .1 }), [-.1, 0, 0])
    k.mirror(() => k.at(.44, 3.5, .95, () => k.loft([{ y: -.7, p: rect(.6, .3, .08) }, { y: 0, p: rect(.8, .8, .14) }, { y: .3, p: rect(.7, .6, .12), hi: true }], { m: 'panel' }), [-.35, .2, 0])); fin(k, [[-1.0, 4.6], [-.6, 4.8], [-.5, 3.6], [-1.3, 3.0], [-1.5, 3.5]], .9, { m: 'main', b: .1 })
  })
  const tur = rig.node(f, [0, 5.0, 0])
  rig.add('turret', tur, k => {
    k.lathe([[.85, -.1], [.95, .1], [.95, .3], [.7, .45], [.7, .9]], { n: 12, m: 'rubber', hi: [1] }); k.at(0, .75, -.2, () => pile(k, [[-.3, 1.5, 1.6], [.3, 2.5, 2.2], [.6, 2.9, 2.6]], { m: 'frame' }))
    // the head: a snout that slopes down to a blunt nose, right of the middle
    beam(k, [[-1.9, -1.45, .8, 1.2, 2.7, .3, .4], [-1.3, -1.6, 1.0, .9, 3.05, .3, .5], [.35, -1.55, .85, .75, 3.0, .28, .5], [1.0, -1.45, .7, .65, 2.75, .26, .4], [2.9, -1.05, .32, .5, 1.62, .18, .2], [3.25, -.95, .22, .6, 1.35, .16, .16]], { m: 'main' })
    beam(k, [[1.1, -1.5, .74, .5, 1.2, .2], [2.9, -1.12, .4, .32, .92, .16], [3.45, -.96, .22, .44, .82, .14]], { m: 'frame' })
    k.at(-.38, 2.28, 2.02, () => { k.box(1.0, .2, 1.5, { m: 'panel', b: .06 }); k.one(() => { for (const z of [-.3, -.05, .2]) k.at(0, .1, z - .2, () => k.box(.66, .06, .1, { m: 'ink', b: 0 })) }) }, [.55, 0, 0])
    k.at(.74, 0, 0, () => k.at(0, 0, 1.5, () => { fin(k, [[-.95, 2.5], [-.35, 2.62], [.2, 2.0], [1.05, 1.4], [1.1, .98], [.1, 1.0], [-.25, 1.45], [-.8, 1.5]], .3, { m: 'trim', b: .06 }) }, [0, -.17, 0])); k.at(-1.6, 1.9, .2, () => k.box(.2, 1.0, 1.7, { m: 'trim', b: .06 }), [0, 0, 0])
    k.at(-.2, 3.02, -.6, () => k.box(1.6, .2, 1.2, { m: 'trim', b: .06 }))
    // the block with the lamps, on its left
    beam(k, [[-1.75, .7, 2.2, 1.7, 2.7, .3], [-1.2, .7, 2.5, 1.45, 2.95, .34], [.55, .7, 2.5, 1.45, 2.95, .34], [.75, .7, 2.38, 1.55, 2.85, .3]], { m: 'frame' }); beam(k, [[-1.2, 1.3, 2.62, 2.35, 3.04, .3, .1], [.3, 1.3, 2.62, 2.35, 3.04, .3, .1]], { m: 'main' }); k.at(1.65, 2.12, .74, () => k.box(1.4, .86, .16, { m: 'ink', b: .05 }))
    for (const x of [1.3, 2.0]) k.at(x, 2.12, .72, () => k.lathe([[.36, 0], [.36, .16], [.24, .28], [0, .32]], { axis: 'z', n: 14, m: 'glow' }))
    // the ball and the horn
    k.at(1.75, 3.0, -1.0, () => { fin(k, [[-.6, -.2], [.6, -.2], [.3, .3], [.05, .5], [-.3, .5]], .7, { m: 'main', b: .1 }); fin(k, [[-.55, 0], [-.3, 0], [-.4, 1.5], [-.58, 1.6]], .3, { m: 'frame', b: .04 }); k.at(0, 1.05, .08, () => k.lathe([[0, -.72], [.5, -.56], [.74, 0], [.5, .56], [0, .72]], { n: 8, m: 'panel' })) })
    k.at(-1.55, 2.4, -1.2, () => { fin(k, [[-.55, -.4], [.5, -.4], [.45, .7], [.3, 1.4], [.62, 2.15], [-.1, 1.9], [-.45, 1.0]], .5, { m: 'main', b: .1 }); k.at(-.3, .3, 0, () => k.box(.3, .8, .7, { m: 'panel', b: .08 })) })
    // shoulders: a red one for the gun, a grey one for the blaster
    k.at(-2.0, 1.5, -.3, () => { k.box(.8, 1.0, 1.5, { m: 'trim', b: .14 }); k.at(-.05, 0, .1, () => k.box(.86, 1.08, .3, { m: 'metal', b: .08 })) }, [0, 0, .3]); k.at(-2.5, .75, -.2, () => k.box(.95, 1.1, 1.3, { m: 'main', b: .2 }), [0, 0, .2])
    k.at(2.75, 1.25, -.4, () => { k.box(1.0, .9, 1.2, { m: 'panel', b: .2 }) }, [0, 0, -.55]); k.at(2.95, .4, -.35, () => { k.lathe([[.3, -.8], [.3, .7]], { n: 8, m: 'rubber' }) }); k.at(2.95, -.35, -.3, () => { k.box(.95, .95, 1.0, { m: 'panel', b: .16 }); k.at(0, 0, .5, () => k.box(.5, .5, .14, { m: 'main', b: .05 })) })
  })
  // the disintegrator: a pale ribbed drum behind, a red body, and two long rails with fire between them that end in arrowheads
  rig.main = rig.add('main', rig.node(tur, [-2.75, -.2, 0]), k => {
    beam(k, [[-2.9, -.42, .42, -.35, .45, .2], [-2.5, -.62, .62, -.55, .62, .24], [-1.2, -.7, .7, -.62, .7, .26]], { m: 'metal' }); k.one(() => { for (const z of [-2.35, -1.95, -1.55]) k.at(0, .04, z, () => k.box(1.52, 1.0, .14, { m: 'frame', b: .03 })) }); k.mirror(() => k.one(() => { for (const z of [-2.15, -1.75, -1.35]) k.at(.7, 0, z, () => k.box(.12, .3, .14, { m: 'trim', b: .02 })) }))
    beam(k, [[-1.25, -.74, .74, -.7, .78, .28], [.9, -.74, .74, -.7, .78, .28], [1.9, -.52, .52, -.5, .58, .22]], { m: 'trim' }); beam(k, [[-1.0, -.5, .5, .5, .98, .16], [.8, -.5, .5, .5, .96, .16], [2.0, -.34, .34, .3, .68, .12]], { m: 'main' }); k.mirror(() => { k.at(.75, .02, -.1, () => k.one(() => { k.box(.08, .5, .16, { m: 'ink', b: 0 }); k.at(0, 0, .35, () => k.box(.08, .5, .16, { m: 'ink', b: 0 })) })) })
    fin(k, [[-1.0, -.55], [1.4, -.5], [1.1, -1.0], [.5, -1.35], [-.6, -1.2]], .9, { m: 'frame', b: .12 }); beam(k, [[1.7, -.6, .6, -.6, .66, .24], [2.5, -.56, .56, -.56, .62, .24]], { m: 'frame' })
    k.moving('recoil', [0, 0, 2], () => {
      for (const s of [1, -1]) k.at(0, .03, 0, () => k.at(0, 0, 0, () => {
        fin(k, [[2.3, .1], [2.5, .5], [5.2, .42], [5.5, .92], [5.8, .9], [6.9, .26], [6.9, .1], [6.0, .16], [5.7, .12]], .62, { m: 'main', b: .1 }); fin(k, [[2.6, .14], [2.75, .36], [5.4, .3], [5.75, .62], [6.5, .24], [5.7, .2], [5.4, .14]], .74, { m: 'metal', b: .04 }); k.mirror(() => k.one(() => { for (const z of [3.1, 3.7, 4.3, 4.9]) k.at(.37, .24, z, () => k.box(.05, .12, .14, { m: 'ink', b: 0 })) }))
      }, [0, 0, s > 0 ? 0 : PI]))
      k.at(0, .03, 4.0, () => k.box(.34, .26, 3.2, { m: 'accent', b: .06 }))
    })
  })
  rig.main.mouth = [[0, .03, 7.0]]
  // the electron bolter: a wide hood over three mouths
  rig.second = rig.add('secondary', rig.node(tur, [2.95, -1.35, .1]), k => {
    k.at(0, .55, -.35, () => k.lathe([[.42, -.3], [.36, .1], [.3, .5]], { n: 10, m: 'rubber' })); beam(k, [[-1.3, -.7, .7, -.5, .3, .24], [-.9, -.95, .95, -.6, .55, .34, .1], [.5, -1.0, 1.0, -.62, .4, .34, .1], [.8, -.9, .9, -.55, .25, .3, .1]], { m: 'main' }); beam(k, [[-.8, -1.02, 1.02, -.35, .1, .16], [.3, -1.06, 1.06, -.4, .1, .16]], { m: 'panel' })
    k.moving('recoil', [0, 0, 0], () => { for (const [x, d] of [[-.62, 0], [0, .16], [.62, 0]]) k.at(x, -.2, .7 + d, () => { k.lathe([[.4, 0], [.42, .5], [.3, .56], [.24, .3], [0, .3]], { axis: 'z', n: 3, m: 'metal', from: x ? PI / 2 : -PI / 2 }) }) })
  })
  rig.second.mouth = [[0, -.2, 1.3]]
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Monkeylord: six long bent legs with red strips, a black wedge of a body that climbs steeply to the back, and on its top a turret with a giant laser: a vented drum, a red coil in a cage and a long needle
models['supcom.cybran.monkeylord'] = { paint: { ...CYBRAN, metal: '#b3a99f', glow: '#ff7355' }, build(rig) {
  const leg = {
    hip(k) { for (const [y, r, m] of [[-.5, .9, 'metal'], [-.1, 1.05, 'panel'], [.3, .9, 'metal']]) k.at(0, y, 0, () => k.lathe([[0, 0], [r - .1, 0], [r, .1], [r, .3], [r - .1, .4], [0, .4]], { n: 14, m, hi: [3] })) },
    thigh(k, a) {
      const T = blade(k, [[0, .3, 0, .62, .5], [0, -a * .3, .1, .56, .5], [0, -a * .75, .06, .5, .46], [0, -a, 0, .46, .42]], { cut: CUTS.bar, m: 'main' }); inlay(k, T, { u: [.5, 2.75], w: .5, m: 'frame', h: .06, blunt: true }); for (const [u0, u1] of [[.6, 1.05], [1.3, 1.75], [2.0, 2.6]]) inlay(k, T, { u: [u0, u1], w: .32, m: 'trim', h: .12, blunt: true })
      k.mirror(() => k.at(.56, -a * .5, 0, () => k.box(.14, a * .7, .3, { m: 'metal', b: .04 })))
    },
    knee(k) { pin(k, .62, .44, 'metal'); k.mirror(() => k.at(.44, 0, 0, () => k.lathe([[.5, 0], [.5, .16], [.34, .24], [0, .24]], { axis: 'x', n: 12, m: 'panel', hi: [1] }))) },
    shin(k, b) {
      // it bends once more half way down, over a small joint
      const m = -b * .52, z = .5, T = blade(k, [[0, -.1, .02, .5, .42], [0, m * .55, z * .62, .52, .4], [0, m, z, .44, .36]], { cut: CUTS.bar, flat: true, seg: 2 }), L = blade(k, [[0, m, z, .46, .38], [0, -b * .8, z * .5, .42, .34], [0, -b, 0, .4, .34]], { cut: CUTS.bar, flat: true, seg: 2 })
      inlay(k, T, { u: [.25, 1.8], w: .55, m: 'frame', h: .05, blunt: true, seg: 3 }); inlay(k, T, { u: [.35, .9], w: .34, m: 'trim', h: .12, blunt: true, seg: 3 }); inlay(k, T, { u: [1.15, 1.7], w: .34, m: 'trim', h: .12, blunt: true, seg: 3 }); inlay(k, L, { u: [.3, 1.6], w: .36, m: 'trim', h: .1, blunt: true, seg: 3 })
      k.at(0, m, z - .02, () => { pin(k, .5, .5, 'metal', 12) })
    },
    foot(k, h) {
      pin(k, .5, .5, 'panel', 12); k.loft([{ y: -h, p: rect(.24, .3, .06) }, { y: -h * .66, p: scaled(rect(.8, .84, .2), 1, 1, 0, .02) }, { y: -h * .3, p: rect(1.12, 1.2, .26) }, { y: .1, p: rect(1.0, 1.06, .24) }, { y: .24, p: rect(.8, .86, .2), hi: true }], { m: 'frame' })
      k.at(0, -h * .32, .6, () => k.box(.5, .5, .14, { m: 'metal', b: .04 }), [.1, 0, 0]); k.at(0, -h * .32, -.6, () => k.box(.5, .5, .14, { m: 'metal', b: .04 }), [-.1, 0, 0])
    },
  }
  const f = walk(rig, 'soviet', { stride: 5, duty: .62, lift: 1.2, bob: .12, rams: false, make: leg, legs: [1, -1].flatMap(s => [[2.0, 1.7, 4.3, 5.2, 0], [2.3, -.5, 7.0, -.1, .5], [2.0, -2.5, 5.6, -5.4, 0]].map(([x, z, X, Z, at]) => ({ s, hip: [s * x, 3.9, z], foot: [s * X, Z], a: 3.7, b: 4.3, h: 1.35, at: (at + (s > 0 ? 0 : .5)) % 1 }))) })
  rig.add('body', f, k => {
    // the belly with the drums that hold the legs
    hull(k, [sec(3.0, [1.0, 4.2], [1.5, 3.8, 3.3], [1.0, 3.0]), sec(1.0, [1.5, 4.8], [2.1, 4.4, 3.3], [1.4, 2.7]), sec(-2.6, [1.5, 5.0], [2.1, 4.6, 3.4], [1.4, 2.8]), sec(-3.6, [1.0, 4.6], [1.4, 4.3, 3.7], [.9, 3.3])], { m: 'frame' })
    // the body: a wedge from a low lip in front to a high back
    hull(k, [sec(4.0, [.9, 4.0], [1.25, 3.8, 3.5], [.9, 3.3]), sec(3.0, [1.15, 4.75], [1.75, 4.3, 3.7], [1.2, 3.4]), sec(1.2, [1.15, 6.1], [2.0, 5.1, 4.3], [1.5, 3.9]), sec(-1.0, [1.15, 7.8], [2.05, 6.5, 5.2], [1.5, 4.4]), sec(-2.8, [1.05, 8.2], [1.85, 7.2, 5.9], [1.2, 5.0]), sec(-3.7, [.7, 7.6], [1.25, 7.0, 6.3], [.8, 5.8])], { m: 'main' })
    const up = .655 // how steep the slope of its back is
    k.at(0, 6.0, 1.45, () => {
      // two bright rails run down the slope, vents between them
      k.mirror(() => k.at(.82, .08, -.4, () => k.box(.2, .34, 4.6, { m: 'metal', b: .06 }))); k.at(0, .06, -1.5, () => k.box(1.3, .12, 1.6, { m: 'frame', b: .04 })); for (const z of [.2, 1.05]) k.at(0, .05, z, () => { k.box(1.1, .24, .62, { m: 'panel', b: .06 }); k.at(0, .13, 0, () => k.box(.7, .06, .34, { m: 'ink', b: 0 })) })
    }, [up, 0, 0])
    k.at(0, 4.42, 3.5, () => { k.box(1.7, .16, 1.0, { m: 'panel', b: .05 }); k.one(() => { for (const z of [-.3, -.05, .2]) k.at(0, .08, z, () => k.box(1.1, .08, .13, { m: 'ink', b: 0 })) }) }, [.62, 0, 0]); k.at(0, 3.35, 3.7, () => { k.lathe([[0, -.5], [.55, -.5], [.68, -.36], [.68, .36], [.55, .5], [0, .5]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }) })
    k.mirror(() => {
      // the flanks: a long black plate with a bright rim and a red window, and a red wing below it
      const at = [[3.0, 1.26, 4.67, 1.75, 4.3], [1.2, 1.26, 6.02, 2.0, 5.1], [-1.0, 1.26, 7.72, 2.05, 6.5], [-2.8, 1.16, 8.12, 1.85, 7.2], [-3.7, .81, 7.52, 1.25, 7.0]], P = (z, v, d) => { const i = z > 1.2 ? 0 : z > -1 ? 1 : z > -2.8 ? 2 : 3, t = (z - at[i][0]) / (at[i + 1][0] - at[i][0]), [, x0, y0, x1, y1] = at[i].map((a, j) => lerp(a, at[i + 1][j], t)); return [lerp(x0, x1, v) + d * .8, lerp(y0, y1, v) + d * .5, z + d * .2] }
      for (const [z0, z1, v0, v1, d, m] of [[2.7, 1.25, .12, .85, .14, 'frame'], [1.1, -.95, .1, .86, .14, 'frame'], [-1.05, -2.75, .1, .86, .14, 'frame'], [.35, -.8, .24, .74, .26, 'trim'], [-1.15, -1.85, .24, .74, .26, 'trim'], [2.3, 1.5, .26, .7, .24, 'panel'], [-2.1, -2.6, .24, .7, .24, 'panel']]) sheet(k, [P(z0, v0, d), P(z0 - .1, v1, d), P(z1 - .1, v1, d), P(z1, v0, d)], .2, { m })
      k.tube([3.0, 1.2, -1.0, -2.8, -3.6].map(z => P(z, 1.0, .06)), .12, { m: 'metal', n: 6, step: 3 })
      k.at(2.35, 0, 0, () => { fin(k, [[.6, 4.5], [-1.6, 5.6], [-2.2, 5.1], [-1.2, 4.2], [0, 3.9]], .3, { m: 'main', b: .08 }); k.at(.12, 0, 0, () => fin(k, [[.1, 4.5], [-1.45, 5.25], [-1.8, 5.0], [-1.1, 4.45], [-.1, 4.2]], .22, { m: 'trim', b: .05 })) }, [0, 0, .08])
      // the pipes behind
      k.at(1.35, 5.7, -3.4, () => k.lathe([[.0, 0], [.42, 0], [.42, -1.2], [.5, -1.3], [.5, -1.6], [.34, -1.7], [.28, -1.4], [0, -1.4]].reverse(), { axis: 'z', n: 12, m: 'panel', hi: [] }), [-.1, -.2, 0]); k.at(.95, 7.5, -3.3, () => k.lathe([[0, -1.1], [.3, -1.2], [.36, -1.1], [.36, 0], [0, 0]], { axis: 'z', n: 12, m: 'metal' }), [.6, -.1, 0])
    })
  })
  const tur = rig.node(f, [0, 8.1, -1.7])
  rig.add('turret', tur, k => {
    k.lathe([[1.35, -.6], [1.35, .1], [1.2, .22], [1.2, .42]], { n: 18, m: 'rubber', hi: [1] }); k.at(0, .4, -.1, () => pile(k, [[0, 2.5, 2.8], [.3, 2.8, 3.2, 0], [.55, 2.6, 3.0, 0, 1]], { m: 'main' }))
    k.at(0, .9, -.3, () => pile(k, [[0, 1.8, 2.8], [1.3, 1.8, 2.6], [1.75, 1.4, 2.0, -.1, 1]], { m: 'frame' })); k.mirror(() => k.at(1.2, .75, -.2, () => { fin(k, [[1.4, 0], [1.4, 1.5], [.4, 1.85], [-1.5, 1.7], [-2.1, 1.1], [-1.5, 0]], .7, { m: 'main', b: .12 }); k.at(.3, 0, 0, () => { fin(k, [[1.0, .3], [1.0, 1.3], [.5, 1.45], [.5, .3]], .2, { m: 'panel', b: .05 }); fin(k, [[.2, 1.5], [-1.3, 1.4], [-1.6, 1.1], [-.4, .3], [-.9, .3], [-.9, .1], [.2, .1], [-.7, 1.05], [.2, 1.1]], .2, { m: 'panel', b: .04 }) }) }, [0, 0, .08]))
    k.at(.3, 2.6, -.5, () => { pile(k, [[-.1, .7, .9], [.35, .5, .6]], { m: 'rubber' }); beam(k, [[-1.0, -.45, .45, .3, .9, .16], [.4, -.5, .5, .3, .98, .18], [.95, -.3, .3, .42, .8, .12]], { m: 'main' }); k.at(0, .66, .95, () => k.box(.4, .24, .12, { m: 'glow', b: .03 })); k.at(-.1, .98, -.3, () => k.box(.5, .1, .7, { m: 'metal', b: .03 })) })
    k.mirror(() => k.at(.9, 1.2, -1.7, () => k.lathe([[0, -.9], [.24, -.9], [.32, -.8], [.32, .1], [0, .1]], { axis: 'z', n: 10, m: 'metal' }), [.5, 0, 0]))
  })
  rig.main = rig.add('main', rig.node(tur, [0, 1.75, .9]), k => {
    k.lathe([[.98, 0], [.98, .5], [.84, .62], [.84, 1.0]], { axis: 'z', n: 18, m: 'rubber', hi: [1] })
    k.moving('recoil', [0, 0, 0], () => {
      // the drum with its slots, the cage around the coil, and the needle
      k.lathe([[.9, .8], [1.02, .9], [1.02, 2.3], [.9, 2.42], [.7, 2.42]], { axis: 'z', n: 18, m: 'metal', hi: [1, 3] }); k.one(() => { for (let i = 0; i < 9; i++) for (const z of [1.3, 1.9]) k.at(0, 0, z, () => k.at(0, 1.02, 0, () => k.box(.34, .06, .3, { m: 'ink', b: 0 })), [0, 0, i / 9 * PI * 2]) }); k.lathe([[.8, 2.4], [.8, 2.6], [.62, 2.9]], { axis: 'z', n: 14, m: 'panel' })
      k.lathe([[.6, 2.4], [.6, 6.4], [.2, 7.1]], { axis: 'z', n: 14, m: 'glow' }); for (let i = 0; i < 4; i++) k.at(0, 0, 3.55 + i * .82, () => k.lathe([[.58, -.08], [.68, -.06], [.68, .06], [.58, .08]], { axis: 'z', n: 14, m: 'rubber' }))
      for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => { fin(k, [[2.4, .5], [2.4, .9], [3.0, .98], [6.3, .94], [7.3, .42], [7.3, .16], [6.2, .66], [3.1, .7]], .3, { m: 'metal', b: .07 }); fin(k, [[3.1, .9], [6.2, .86], [6.6, .7], [6.1, .8], [3.1, .84]], .1, { m: 'frame', b: 0 }) }, [0, 0, i / 3 * PI * 2])
      k.lathe([[.3, 7.0], [.48, 7.25], [.42, 9.2], [.26, 9.5], [.2, 9.5], [.18, 10.1], [0, 10.4]], { axis: 'z', n: 12, m: 'panel', hi: [1] })
    })
  })
  rig.main.mouth = [[0, 0, 10.4]]
  // two bolters low on its front
  rig.second = rig.add('secondary', f, k => k.mirror(() => k.at(1.72, 4.75, 2.6, () => { k.box(.7, .6, 1.2, { m: 'main', b: .14 }); k.at(0, .02, .5, () => k.lathe([[.3, 0], [.34, .1], [.34, .5], [.2, .62], [.13, 1.5], [0, 1.5]], { axis: 'z', n: 10, m: 'metal', hi: [2] })) }, [-.06, .1, 0])))
  rig.second.mouth = [[1.9, 4.85, 4.7], [-1.9, 4.85, 4.7]]
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Mercy: a slim flying bomb: a steel cone for a nose, a ring of fat green charges behind it, a green shell that runs out into a long thin tail, and a pod with trailing feathers at each side
models['supcom.aeon.mercy'] = { paint: { ...AEON, main: '#c3cdd2', trim: '#28a35f', panel: '#1d7c4a', metal: '#98a3a8' }, build(rig) {
  const root = rig.node(afloat(rig, 5.4, .24, 1.2), [0, 0, 0], [.1, 0, 0])
  rig.add('body', root, k => {
    // the shell: silver, green plates over it; it opens in front over black machinery
    const S = form([[0, .15, -9.2, .03, .03, .03], [0, .1, -7.4, .6, .62, .55], [0, .05, -5.2, 1.14, 1.2, 1.0], [0, 0, -2.8, 1.5, 1.55, 1.25], [0, 0, -.6, 1.66, 1.62, 1.4]]), I = form([[0, 0, -1.2, 1.3, 1.25, 1.1], [0, 0, 1.4, 1.22, 1.15, 1.05], [0, 0, 3.6, 1.0, .95, .9], [0, 0, 5.4, .72, .7, .7]])
    hide(k, I, { m: 'frame', n: 18, seg: 4 }); hide(k, S, { m: 'main', n: 20, seg: 5 }); k.at(0, 0, -.62, () => k.lathe([[1.7, -.2], [1.76, .04], [1.5, .1], [1.34, -.1]], { axis: 'z', n: 20, m: 'main', hi: [1] }))
    cover(k, S, { u: [q => 2.12 + .5 * Math.abs(q * 2 - 1) ** 2, 4.02], v: [-.92, .92], h: .16, m: 'trim', nb: 10, na: 7 }); cover(k, S, { u: [q => 2.95 + .75 * Math.abs(q * 2 - 1) ** 2, 3.98], v: [-.62, .62], h: .27, m: 'panel', nb: 8 })
    // the scoop on its tail and a green band around it, a smooth silver oval on each flank
    cover(k, S, { u: [q => .75 + .5 * Math.abs(q * 2 - 1) ** 2, 1.95], v: [-.78, .78], h: .34, m: 'metal', bulge: .1, nb: 10, tip: .12 }); k.at(0, 1.36, -5.15, () => k.box(1.2, .34, .5, { m: 'ink', b: .08 }))
    for (const s of [1, -1]) { cover(k, S, { u: [.5, 2.2], v: [s * .92, s * 1.45], h: .12, m: 'trim', na: 7 }); cover(k, S, { u: [2.05, 3.25], v: [p => s * (1.55 - .52 * Math.sin(PI * p)), p => s * (1.55 + .3 * Math.sin(PI * p))], h: .2, m: 'accent', na: 8, worn: false }); cover(k, S, { u: [2.3, 3.9], v: [s * 1.95, s * 2.4], h: .12, m: 'trim' }) }
    // silver ribs over the machinery, small lamps between them
    for (let i = 0; i < 5; i++) { const v = i / 5 * PI * 2; cover(k, I, { u: [.2, 1.6], v: [v - .2, v + .2], h: .16, m: 'metal', nb: 2 }); on(k, I, .75, v + .62, .02, () => k.one(() => { for (const z of [-.42, 0, .42]) k.at(0, 0, z, () => k.box(.26, .12, .16, { m: 'glow', b: .02 })) })) }
    k.mirror(() => k.at(1.95, -.1, -2.3, () => k.box(1.5, .3, 1.7, { m: 'main', b: .1 }), [0, 0, -.06]))
    k.mirror(() => k.at(2.9, -.2, -2.4, () => {
      const P = form([[0, .05, -3.4, .1, .1, .1], [0, .05, -2.0, .56, .58, .5], [0, 0, .2, .76, .78, .66], [0, 0, 1.7, .74, .7, .62], [0, -.04, 2.2, .66, .6, .56], [0, -.12, 3.5, .03, .03, .03]])
      hide(k, P, { m: 'main', n: 14, seg: 3 }); cover(k, P, { u: [.45, 1.98], v: [-1.0, 1.0], h: .13, m: 'trim', nb: 7 }); cover(k, P, { u: [2.06, 3.35], v: [-.95, .95], h: .16, m: 'trim', nb: 7 }); on(k, P, 1.55, 0, .16, () => k.box(.4, .1, 1.3, { m: 'panel', b: .04 }))
      // the feathers that trail behind
      blade(k, [[.72, .3, 1.0, .1, .1], [.98, .5, -.8, .34, .12], [1.1, .78, -2.9, .3, .1], [1.05, 1.1, -5.2, .02, .02]], { m: 'main', cut: CUTS.lens, ref: [.5, .8, 0] }); blade(k, [[.7, -.4, .8, .1, .1], [1.0, -.62, -.8, .26, .1], [1.12, -.85, -2.6, .22, .08], [1.05, -1.0, -4.4, .02, .02]], { m: 'metal', cut: CUTS.lens, ref: [.6, -.7, 0] }); blade(k, [[-.1, .5, -1.6, .1, .1], [0, .72, -2.8, .2, .1], [0, .9, -4.3, .02, .02]], { m: 'panel', ref: [1, 0, 0] })
    }, [0, 0, 0]))
  })
  // what it carries: six charges around the neck and the cone in front of them
  rig.main = rig.add('main', root, k => {
    for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => {
      const B = form([[0, .85, 1.3, .06, .06, .06], [0, 1.2, 2.3, .54, .6, .4], [0, 1.28, 3.4, .68, .78, .5], [0, 1.0, 4.6, .5, .55, .4], [0, .6, 5.5, .05, .05, .05]]); hide(k, B, { m: 'trim', n: 12, seg: 3 })
      cover(k, B, { u: [2.2, 3.1], v: [-.75, .15], h: .08, m: 'ink', worn: false }); on(k, B, 2.85, -.3, .1, () => k.box(.36, .12, .3, { m: 'glow', b: .03 }))
    }, [0, 0, (i + .5) / 6 * PI * 2])
    k.lathe([[.74, 5.0], [.78, 5.5]], { axis: 'z', n: 14, m: 'rubber' }); k.lathe([[.7, 5.4], [1.02, 5.45], [1.08, 5.7], [.92, 6.3], [.5, 7.5], [0, 8.5]], { axis: 'z', n: 16, m: 'main', hi: [1] }); k.at(0, 0, 6.35, () => k.lathe([[.93, -.05], [.96, .02], [.9, .12]], { axis: 'z', n: 16, m: 'metal' }))
  })
  rig.main.mouth = [[0, 0, 8.4]]
  rig.sockets = {}
} }

const UEF = { main: '#6c8098', frame: '#2f3843', trim: '#3a62c4', panel: '#586b82', metal: '#a4b0bd', rubber: '#20262e', glow: '#ece6ff', accent: '#ffb83a', ink: '#0a0d12', glass: '#2d3644' }
// ---------------------------------------------------------------- Stinger: a gunship with a hanging snout and four upright engine boxes, two large ones beside its shoulders and two smaller ones beside a tall tail fin, and a bot that hangs from the clamp under its belly
models['supcom.uef.stinger'] = { paint: UEF, build(rig) {
  const root = afloat(rig, 7.3, .2, 1)
  rig.add('body', root, k => {
    // the body: a snout that hangs down, broad shoulders, a thin waist, and a tail that climbs
    beam(k, [[7.4, -.5, .5, -2.5, -1.6, .2], [7.0, -.95, .95, -2.7, -1.1, .3], [5.3, -1.3, 1.3, -2.6, .1, .5, .5], [4.0, -1.35, 1.35, -2.1, .75, .55, .6], [2.4, -1.3, 1.3, -1.35, .95, .4, .5], [1.0, -1.3, 1.3, -1.0, .95, .4], [-1.2, -1.15, 1.15, -.75, .9, .4], [-4.2, -.85, .85, -.5, .85, .3], [-7.0, -.8, .8, -.4, 1.1, .3], [-7.9, -.55, .55, -.1, .9, .2]], { m: 'main' })
    // the window: dark, with a bar across, and a split chin
    skin(k, [[7.25, .5, -1.25, .3], [6.5, .74, -.48, .5], [5.35, .82, .28, .42]].map(([z, w, y, d]) => [[-w - .28, y - d, z + .1], [-w, y + .06, z + .12], [w, y + .06, z + .12], [w + .28, y - d, z + .1]]), { m: 'glass', hi: [] }); k.at(0, -.52, 6.62, () => k.box(1.7, .16, .22, { m: 'metal', b: .04 }), [.7, 0, 0]); k.at(0, -1.9, 7.42, () => k.box(.26, 1.2, .3, { m: 'ink', b: .04 }), [-.15, 0, 0]); k.mirror(() => k.at(.46, -1.95, 7.35, () => k.box(.56, 1.3, .5, { m: 'panel', b: .12 }), [-.15, .2, 0]))
    k.mirror(() => { k.at(1.24, 0, 0, () => { fin(k, [[6.4, -1.35], [5.75, -.75], [5.6, -1.4]], .24, { m: 'ink', b: .03 }); fin(k, [[6.6, -1.85], [5.6, -1.85], [5.4, -2.15], [6.2, -2.25]], .22, { m: 'ink', b: .03 }); fin(k, [[5.0, -.4], [3.9, -.3], [3.7, -1.6], [4.9, -1.9]], .24, { m: 'panel', b: .06 }) }); k.at(1.4, -.55, 4.4, () => k.one(() => { for (const y of [-.2, 0, .2, .4]) k.at(0, y, 0, () => k.box(.1, .09, .6, { m: 'metal', b: 0 })) })) })
    // the deck: two long ridges with a trench between them, a blue panel, a lamp
    k.at(0, .92, 4.3, () => k.box(1.5, .24, 1.8, { m: 'panel', b: .08 }), [.17, 0, 0]); k.mirror(() => { k.at(.72, 0, 0, () => fin(k, [[3.1, .8], [2.7, 1.65], [1.4, 1.75], [-2.8, 1.1], [-3.0, .7]], .72, { m: 'main', b: .12 })); k.at(1.1, 1.28, 1.7, () => k.box(.12, .3, .34, { m: 'accent', b: .03 })); k.at(.72, 1.44, 2.86, () => k.box(.5, .5, .12, { m: 'ink', b: .03 }), [-.45, 0, 0]) }); k.at(0, .98, .4, () => k.box(.7, .16, 4.2, { m: 'rubber', b: .04 })); k.at(0, 1.02, -4.4, () => k.box(1.0, .2, 2.4, { m: 'trim', b: .06 }))
    // stub wings with a mouth in front and slats, then the box behind them
    k.mirror(() => {
      k.at(2.1, .1, 2.1, () => { beam(k, [[1.5, -.9, .75, -.42, .42, .16], [1.35, -.95, .85, -.6, .6, .2], [-1.4, -.95, .85, -.5, .5, .2], [-1.7, -.8, .7, -.35, .35, .16]], { m: 'main' }); k.at(0, 0, 1.46, () => k.box(1.15, .7, .12, { m: 'ink', b: .04 })); k.one(() => { for (const z of [-.8, -.35, .1, .55]) k.at(.05, .6, z, () => k.box(1.2, .1, .2, { m: 'ink', b: 0 })) }) }, [0, 0, -.12])
      k.at(1.6, -.75, 3.1, () => k.box(.9, .8, 1.5, { m: 'panel', b: .12 }), [0, -.15, 0]); k.at(2.7, -.75, 2.0, () => k.box(.8, .9, 1.4, { m: 'panel', b: .12 }))
      k.at(1.35, -.1, -1.6, () => { k.box(.8, .9, 2.4, { m: 'panel', b: .14 }); k.one(() => { for (const z of [-.7, -.3, .1, .5]) k.at(.41, .1, z, () => k.box(.06, .5, .16, { m: 'ink', b: 0 })) }) }); k.at(1.35, -.45, -4.5, () => { beam(k, [[1.1, -.5, .35, -.3, .5, .2], [.4, -.6, .5, -.6, .6, .2], [-1.2, -.6, .5, -.6, .6, .2]], { m: 'main' }); k.at(.5, -.05, -.4, () => k.box(.1, .6, 1.0, { m: 'ink', b: .03 })) })
      k.at(1.5, .7, -6.6, () => k.box(1.4, .7, 1.3, { m: 'frame', b: .12 }))
    })
    // the tail: a slope of slats and the tall fin
    fin(k, [[-4.4, .9], [-5.9, 2.4], [-7.4, 2.5], [-7.8, .7]], 1.3, { m: 'panel', b: .16 }); k.at(0, 1.72, -5.05, () => k.one(() => { for (const z of [-.6, -.2, .2, .6]) k.at(0, .1, z, () => k.box(.9, .12, .2, { m: 'ink', b: 0 })) }), [PI / 4, 0, 0]); fin(k, [[-5.0, 1.7], [-7.2, 4.9], [-8.1, 4.9], [-7.9, 1.6]], .42, { m: 'main', b: .1 }); fin(k, [[-6.0, 2.4], [-7.3, 4.4], [-7.8, 4.4], [-7.6, 2.4]], .54, { m: 'trim', b: .03 })
  })
  // the engines: boxes with cut corners, a slot around the top, a dark foot, and fire below
  const box = (k, h, w, d) => {
    const y = h / 2, R = (q, s = 1, c = .4) => rect(w * s, d * s, c)
    k.loft([{ y: -y * .5, p: R(0) }, { y: y - .75, p: R(0) }, { y: y - .62, p: R(0, .97) }], { m: 'main' }); k.loft([{ y: y - .66, p: R(0, .8) }, { y: y - .34, p: R(0, .8) }], { m: 'ink' }); k.loft([{ y: y - .36, p: R(0, .97) }, { y: y - .24, p: R(0, .97) }, { y, p: R(0, .78, .3) }, { y: y + .02, p: R(0, .7, .28), hi: true }], { m: 'main' }); k.at(0, y, 0, () => k.one(() => { for (const z of [-.3, -.1, .1, .3]) k.at(0, .03, z * d * .8, () => k.box(w * .56, .07, .1, { m: 'ink', b: 0 })) }))
    k.mirror(() => { for (const z of [-1, 1]) k.at(w * .36, y - .5, z * d * .36, () => k.box(w * .22, .4, d * .22, { m: 'main', b: .05 })) })
    k.loft([{ y: -y, p: R(0, .72, .3) }, { y: -y + .3, p: R(0, .8, .3) }, { y: -y * .5, p: R(0, .98) }], { m: 'frame' }); k.loft([{ y: -y * .74, p: R(0, .93) }, { y: -y * .66, p: R(0, .96) }], { m: 'metal' })
    // a frame with slats on the outer side and a ladder of vents on the front
    k.at(w / 2, y * .14, 0, () => { k.box(.2, h * .56, d * .62, { m: 'panel', b: .06 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(.11, h * (.2 - i * .067), 0, () => k.box(.08, h * .032, d * .4, { m: 'ink', b: 0 })) }) }); k.at(0, y * .08, d / 2, () => { k.box(w * .56, h * .54, .3, { m: 'panel', b: .08 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, h * (.18 - i * .072), .16, () => k.box(w * .36, h * .034, .08, { m: 'ink', b: 0 })) }) })
    k.at(0, -y - .02, 0, () => k.plate(rect(w * .52, d * .52, .2), .1, { m: 'glow', b: 0 }))
  }
  rig.add('drive', root, k => {
    k.mirror(() => { k.at(4.3, -.5, 1.9, () => box(k, 5.7, 2.5, 2.4)); k.at(3.0, 1.0, -6.6, () => box(k, 4.3, 1.8, 1.9)) })
    k.clear(() => k.mirror(() => { for (const [x, y, z, r, l] of [[4.3, -3.4, 1.9, .66, 1.7], [3.0, -1.2, -6.6, .5, 1.4]]) k.at(x, y, z, () => k.lathe([[0, -l], [r * .55, -l * .88], [r * .9, -l * .45], [r, 0]], { m: 'glow', n: 14, soft: true })) }), { cells: 0, full: .8 })
  })
  // the clamp and the friend in it
  rig.add('rear', root, k => {
    k.at(0, -1.2, -.8, () => { k.box(1.0, .8, 1.3, { m: 'frame', b: .12 }); k.mirror(() => k.at(.55, -.55, 0, () => fin(k, [[-.35, .5], [.35, .5], [.3, -.5], [0, -.75], [-.3, -.5]], .24, { m: 'accent', b: .05 }))) })
    k.at(0, -2.55, -.8, () => {
      pile(k, [[-1.0, 1.1, 1.0], [-.5, 1.5, 1.3, .1], [.3, 1.7, 1.4, .1], [.75, 1.0, .9, 0, 1]], { m: 'metal' }); k.at(0, .1, .72, () => k.box(.8, .3, .14, { m: 'glass', b: .04 })); k.at(-1.05, -.35, .7, () => { k.box(.5, .6, 1.6, { m: 'panel', b: .12 }); k.at(0, 0, .75, () => k.rod(.13, .8, { m: 'frame' })) }, [.15, 0, 0]); k.at(1.0, -.4, .2, () => k.box(.45, 1.2, .6, { m: 'panel', b: .12 }))
      k.mirror(s => { const z = s * .2; k.at(.5, -1.5, .05 + z, () => k.box(.56, 1.3, .8, { m: 'metal', b: .14 }), [.25, 0, 0]); k.at(.5, -2.55, -.25 + z, () => k.box(.5, 1.2, .62, { m: 'panel', b: .12 }), [-.3, 0, 0]); k.at(.5, -3.35, .05 + z, () => fin(k, [[-.55, -.4], [-.3, .4], [.1, .4], [.9, -.2], [.9, -.4]], .62, { m: 'metal', b: .1 }), [.4, 0, 0]) })
    })
  })
  rig.main = rig.add('main', rig.node(root, [0, -2.85, 5.3]), k => { k.lathe([[.6, .5], [.66, .1], [.5, -.25], [0, -.35]], { n: 14, m: 'frame' }); k.at(0, -.1, .3, () => { k.box(.7, .5, .9, { m: 'panel', b: .1 }); k.moving('spin', [0, 0, 0], () => { k.around(1, () => { for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; k.at(Math.cos(a) * .17, Math.sin(a) * .17, .4, () => k.rod(.09, 1.6, { m: 'metal', n: 6 })) } }); k.at(0, 0, 1.4, () => k.lathe([[.32, 0], [.32, .2], [0, .2]], { axis: 'z', n: 10, m: 'frame' })) }) }) })
  rig.main.mouth = [[0, -.1, 2.4]]
  rig.sockets = {}
} }

/** The joint of a hull in the water: the ground is the sea. On the way it rises a little and rocks. */
function rides(rig, scale = 1) {
  const hub = rig.node(rig.node(null, [0, 0, 0], [0, 0, 0], scale))
  rig.tick.push(o => { const t = o.t ?? 0, go = o.moving ?? 0; hub.position.y = (.06 + Math.sin(t * 1.6) * .05) * go; hub.rotation.z = Math.sin(t * 1.1) * .012 * go })
  return hub
}
/** White water around a hull with the half widths P = [[z, w]...] from bow to stern, x to the side. */
function foam(rig, P, { out = .7, bump = .32, n = 11, x = 0, scale = 1 } = {}) {
  const at = z => { const i = Math.max(0, Math.min(P.length - 2, P.findIndex((p, j) => j && p[0] <= z) - 1)), t = (z - P[i][0]) / (P[i + 1][0] - P[i][0]); return lerp(P[i][1], P[i + 1][1], t) }
  const z0 = P[0][0], z1 = P[P.length - 1][0], half = [[0, z0 + out * 1.7]]
  for (let i = 0; i < n; i++) for (const s of [.08, .3, .5, .7, .92]) { const z = lerp(z0 + out * .9, z1 - out * 2.6, (i + s) / n), b = Math.sin(s * PI) ** .8 * bump; half.push([at(Math.max(z1, Math.min(z0, z))) + out * (i < 2 ? 1.2 : i > n - 3 ? 1.5 : 1) - bump * .6 + b * 1.6, z]) }
  half.push([0, z1 - out * 2])
  rig.add('drive', rig.node(null, [0, 0, 0], [0, 0, 0], scale), k => k.at(x, 0, 0, () => k.plate(both(half), .16, { m: 'accent', b: .05 })))
}
// ---------------------------------------------------------------- Atlantis: a submarine as long as a street: a flat blunt bow that slopes up like a roof, a stepped tower with two masts, missile launchers in notches, and behind it a long hangar that stands open, lit by white bars, with a tail of slanted fins
models['supcom.uef.atlantis'] = { paint: { ...UEF, main: '#8095ae', panel: '#657a93', accent: '#e9f3f7', trim: '#3557c8' }, build(rig) {
  const hub = rides(rig, .84); foam(rig, [[14.2, 1.6], [11.5, 2.6], [7, 3.6], [2, 4.0], [-12, 3.9], [-15, 2.0]], { out: .8, n: 13, scale: .84 })
  rig.add('body', hub, k => {
    // the bow: a flat face, a roof that climbs to the deck; a dark band runs along the water
    hull(k, [sec(14.2, [1.5, 2.0], [1.75, 1.75, .3], [1.6, 0]), sec(9.0, [1.35, 4.7], [3.25, 1.75, .3], [3.1, 0]), sec(7.9, [1.4, 4.75], [3.5, 1.75, .3], [3.3, 0])], { m: 'main' })
    hull(k, [sec(7.95, [2.7, 2.5], [3.5, 1.75, .3], [3.3, 0]), sec(3.0, [3.0, 2.5], [3.95, 1.75, .3], [3.7, 0]), sec(-1.5, [3.0, 2.5], [3.95, 1.75, .3], [3.7, 0])], { m: 'panel' })
    beam(k, [[8.0, -1.42, 1.42, 2.3, 4.75, .12], [-1.4, -1.5, 1.5, 2.3, 4.75, .12]], { m: 'frame' })
    skin(k, [[14.32, 1.66], [14.2, 1.84], [8.0, 3.62], [3.0, 4.07], [-1.5, 4.07], [-13.2, 3.75]].map(([z, w]) => [[-w, .55, z], [-w, .95, z], [w, .95, z], [w, .55, z]]), { m: 'frame', hi: [] })
    // the block below the tower, between the two notches, and the shoulder behind them
    hull(k, [sec(4.9, [1.7, 4.85], [3.75, 1.9, 1.7], [3.4, 1.6]), sec(1.7, [1.7, 4.85], [3.95, 1.9, 1.7], [3.4, 1.6])], { m: 'main' }); hull(k, [sec(-.9, [1.75, 4.6], [3.95, 1.9, 1.7], [3.4, 1.6]), sec(-1.8, [1.75, 4.4], [3.95, 1.9, 1.7], [3.4, 1.6])], { m: 'main' })
    // plates on the roof of the bow and its flanks
    k.at(0, 3.55, 11.3, () => { for (const z of [-1.55, .2, 1.8]) k.at(0, 0, z, () => k.box(2.2, .16, 1.3, { m: z > 1 ? 'main' : 'panel', b: .06 })) }, [.482, 0, 0]); k.at(0, 4.8, 8.1, () => { k.box(2.1, .16, 1.2, { m: 'trim', b: .05 }) }); k.at(0, 4.82, 6.3, () => k.grille(1.7, 1.8, 6, { m: 'metal', rim: 'main' }))
    k.mirror(() => {
      sheet(k, [[2.02, 3.75, 10.2], [2.98, 2.1, 10.1], [3.42, 2.1, 8.3], [2.25, 3.75, 8.3]], .2, { m: 'panel' }); sheet(k, [[2.45, 3.12, 9.8], [2.95, 2.4, 9.8], [3.28, 2.4, 8.6], [2.72, 3.12, 8.6]], .2, { m: 'trim' })
      k.at(3.72, 1.42, 5.6, () => k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, -1.2 + i * .48, () => k.box(.3, .5, .3, { m: 'metal', b: .04 })) }), [0, .09, 0]); k.at(3.98, 1.42, .7, () => k.one(() => { for (let i = 0; i < 7; i++) k.at(0, 0, -1.4 + i * .48, () => k.box(.3, .5, .3, { m: 'metal', b: .04 })) }))
      sheet(k, [[2.35, 4.2, 4.6], [3.35, 2.75, 4.6], [3.42, 2.75, 2.0], [2.38, 4.2, 2.0]], .2, { m: 'panel' }); k.at(2.92, 3.62, 3.3, () => k.one(() => { for (const z of [-.8, -.3, .2, .7]) k.at(0, 0, z, () => k.box(.5, .16, .3, { m: 'glow', b: .03 })) }), [0, 0, -.96])
    })
    // the tower: three steps, slats, small windows, and two masts
    k.at(0, 4.7, 1.9, () => {
      pile(k, [[0, 3.6, 6.4], [.45, 3.5, 6.2], [.9, 2.9, 5.2, -.1, 1]], { c: .16, m: 'main' }); pile(k, [[.85, 2.7, 4.7, -.2], [2.9, 1.7, 2.9, -.45], [3.05, 1.55, 2.7, -.45, 1]], { c: .2, m: 'main' }); pile(k, [[3.0, 1.8, 2.7, -.5], [3.45, 1.7, 2.5, -.5], [4.0, 1.0, 1.5, -.55, 1]], { c: .24, m: 'panel' })
      k.at(0, 1.8, 1.72, () => k.one(() => { for (const y of [-.6, -.25, .1, .45]) k.at(0, y, y * -.33, () => k.box(1.3, .16, .24, { m: 'ink', b: 0 })) })); k.mirror(() => { k.at(1.16, 1.85, -.3, () => k.box(.2, 1.3, 1.7, { m: 'panel', b: .06 }), [0, 0, .24]); k.at(1.22, 1.9, -.3, () => k.one(() => { for (const y of [-.4, -.1, .2]) k.at(0, y, 0, () => k.box(.14, .12, 1.2, { m: 'ink', b: 0 })) }), [0, 0, .24]); k.at(.9, 3.22, -.5, () => k.one(() => { for (const z of [-.8, -.3, .2, .7]) k.at(0, 0, z, () => k.box(.1, .16, .3, { m: 'glow', b: 0 })) })) }); k.at(0, 3.24, .86, () => k.box(1.0, .18, .1, { m: 'glow', b: 0 }))
      for (const [x, z, h] of [[-.3, -.2, 2.6], [.3, -.9, 3.3]]) k.at(x, 3.9, z, () => { k.lathe([[.18, 0], [.14, .3], [.09, .36], [.07, h], [0, h + .05]], { n: 8, m: 'frame' }) })
    })
    // the hangar: a deck with two rows of hatches, sloping lids that stand out, and the bright hall below
    hull(k, [sec(-1.7, [2.9, 1.1], [3.95, .95, .3], [3.7, 0]), sec(-12.6, [2.7, 1.1], [3.75, .95, .3], [3.4, 0]), sec(-14.4, [1.2, 1.1], [1.7, .95, .3], [1.5, 0])], { m: 'main' }); beam(k, [[-1.7, -2.5, 2.5, .9, 4.0, .1], [-12.6, -2.4, 2.4, .9, 4.0, .1]], { m: 'rubber' })
    beam(k, [[-1.6, -1.95, 1.95, 3.7, 4.4, .2], [-12.9, -1.9, 1.9, 3.7, 4.4, .2]], { m: 'main' })
    k.mirror(() => {
      sheet(k, [[1.9, 4.34, -1.9], [4.15, 3.2, -2.3], [4.0, 3.2, -12.4], [1.9, 4.34, -12.9]], .28, { m: 'main' }); sheet(k, [[2.2, 4.32, -2.2], [2.75, 4.04, -2.3], [2.7, 4.04, -12.5], [2.2, 4.32, -12.6]], .16, { m: 'trim' })
      for (let i = 0; i < 4; i++) { k.at(3.05, 2.05, -3.4 - i * 2.7, () => k.box(.24, 2.2, .3, { m: 'glow', b: .04 }), [0, 0, -.32]) } k.at(3.35, 1.16, -7.2, () => k.box(.5, .16, 10.4, { m: 'metal', b: .04 }))
      for (const z of [-1.9, -12.5]) k.at(3.1, 2.2, z, () => k.box(1.5, 2.4, .5, { m: 'main', b: .1 }), [0, 0, -.2])
    })
    for (let i = 0; i < 6; i++) k.mirror(() => k.at(.84, 4.38, -2.9 - i * 1.75, () => { k.box(1.35, .22, 1.4, { m: 'panel', b: .06 }); k.at(0, .1, 0, () => k.box(.92, .08, .94, { m: i % 2 ? 'frame' : 'main', b: 0 })) }))
    // the stern: a block that gets thinner, three engines, and two long slanted fins
    beam(k, [[-12.5, -2.2, 2.2, .3, 4.1, .4], [-13.6, -1.7, 1.7, .3, 3.7, .4], [-14.6, -1.3, 1.3, .3, 3.0, .3]], { m: 'main' }); for (const [x, y] of [[-.75, 1.0], [.75, 1.0], [0, 2.1]]) k.at(x, y, -14.4, () => k.lathe([[0, -1.3], [.42, -1.2], [.56, -1.3], [.62, -1.1], [.62, 0]], { axis: 'z', n: 12, m: 'frame', hi: [2] }))
    k.mirror(() => skin(k, [[1.1, 2.7, -12.7, -15.0, .5], [3.0, 4.6, -13.9, -15.9, .4], [4.6, 6.4, -15.4, -16.9, .24]].map(([x, y, a, b, t]) => [[x - t * .5, y + t * .5, a - .4], [x, y, a], [x + t * .5, y - t * .5, a - .4], [x + t * .4, y - t * .4, b + .2], [x, y, b], [x - t * .4, y + t * .4, b + .2]]), { m: 'main', hi: [0, 5] }))
  })
  rig.main = rig.add('main', hub, k => k.mirror(() => { for (const [x, z] of [[2.42, 12.4], [2.95, 10.6]]) k.at(x, .75, z, () => { k.lathe([[.0, .1], [.24, .1], [.26, .36], [.4, .36], [.42, .1], [.42, -.3]], { axis: 'z', n: 12, m: 'metal' }); k.lathe([[.26, .3], [0, .2]], { axis: 'z', n: 12, m: 'ink' }) }, [0, .34, 0]) }))
  rig.main.mouth = [[2.6, .75, 13], [-2.6, .75, 13]]
  // the launchers in the notches: a stand and a box with four missiles
  rig.second = rig.add('secondary', hub, k => k.mirror(() => { for (const z of [6.4, .4]) k.at(2.3, 2.5, z, () => { k.lathe([[.62, 0], [.62, .2], [.4, .34], [.4, .7]], { n: 12, m: 'metal', hi: [1] }); k.at(0, 1.05, .1, () => { k.box(1.25, .9, 1.5, { m: 'trim', b: .12 }); for (const [x, y] of [[-.3, -.2], [.3, -.2], [-.3, .22], [.3, .22]]) k.at(x, y, .7, () => { k.lathe([[.18, 0], [.18, .16]], { axis: 'z', n: 8, m: 'ink' }); k.lathe([[.14, .1], [0, .5]], { axis: 'z', n: 8, m: 'accent' }) }) }, [-.5, .5, 0]) }) }))
  rig.second.mouth = [[2.6, 4, 7.4], [-2.6, 4, 7.4]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Plan B: two long pale prows side by side with open water between them, joined far behind by a black bridge with a tower like a helmet, upright frames on both sides of it and a curved roof over each corner of the stern
models['supcom.cybran.plan-b'] = { paint: { ...CYBRAN, panel: '#938a7c', metal: '#b5aa9a', accent: '#eaf1f3', glow: '#f4fbff' }, build(rig) {
  const hub = rides(rig), X = 3.9
  for (const x of [X, -X]) foam(rig, [[10.9, .45], [9.2, 1.0], [6.4, 1.5], [3, 1.7], [-5.6, 1.6], [-6.8, 1.0]], { out: .55, bump: .26, n: 10, x })
  rig.add('body', hub, k => {
    k.mirror(() => k.at(X, 0, 0, () => {
      // a prow of pale plates: a black groove along its top and each side, ribs across, red seams
      const P = [[10.9, .22, .55, .42], [9.2, .42, 1.3, .92], [6.4, .62, 2.05, 1.42], [3.4, .72, 2.4, 1.6], [1.6, .74, 2.5, 1.6]], R = ([z, tw, top, w], d = 0) => sec(z, [tw + d, top + d], [w + d, top * .3, .1], [w * .9 + d, 0]), at = z => { const i = Math.min(3, P.findIndex((p, j) => j < 4 && z >= P[j + 1][0])), t = (z - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i].map((x, j) => lerp(x, P[i + 1][j], t)) }
      hull(k, P.map(p => R(p)), { m: 'panel' }); for (const z of [9.2, 6.3, 4.2, 2.6]) skin(k, [R(at(z + .06), .03), R(at(z - .06), .03)], { m: 'trim', hi: [] }); skin(k, [R(at(1.95), .02), R(at(1.85), .12), R(at(1.62), .12)], { m: 'trim', hi: [] })
      skin(k, [8.2, 6.4, 4.2, 1.7].map((z, i) => { const [, tw, top] = at(z), w = tw * (i ? .42 : .3); return [[-w, top - .1, z], [-w, top + .05, z], [w, top + .05, z], [w, top - .1, z]] }), { m: 'ink', hi: [] }); for (let i = 0; i < 8; i++) { const z = 7.7 - i * .42, [, tw, top] = at(z); k.at(0, top + .05, z, () => k.box(tw * 1.9, .14, .17, { m: 'metal', b: .03 })) }
      for (const s of [1, -1]) skin(k, [[8.4, .06], [6.6, .2], [4.2, .24], [2.4, .2]].map(([z, h]) => { const [, tw, top, w] = at(z), f = .46, x = lerp(tw + .11, w, f), y = lerp(top - .08, top * .3, f); return [[s * (x - .3), y - h, z], [s * (x + .07 + h * .4), y - h, z], [s * (x + .07 - h * .4), y + h, z], [s * (x - .3), y + h, z]] }), { m: 'ink', hi: [] })
      // the black hull behind it
      beam(k, [[1.7, -1.35, 1.35, 0, 2.2, .4, .1], [1.2, -1.7, 1.7, 0, 2.35, .5, .1], [-1.4, -1.7, 1.7, 0, 2.35, .5, .1], [-5.6, -1.6, 1.6, 0, 2.0, .5, .1], [-6.7, -1.0, 1.0, 0, 1.4, .3, .1]], { m: 'main' }); for (const z of [.55, -.55]) k.at(0, 2.35, z, () => { k.box(1.7, .16, .8, { m: 'panel', b: .05 }); k.at(0, .07, 0, () => k.box(1.1, .06, .46, { m: 'ink', b: 0 })) })
      for (const s of [1, -1]) k.at(s * 1.66, 1.05, 0, () => { k.box(.24, 1.1, 1.8, { m: 'frame', b: .06 }); k.one(() => { for (const y of [-.32, 0, .32]) k.at(s * .12, y, 0, () => k.box(.1, .16, 1.4, { m: 'panel', b: 0 })) }) }); k.at(1.62, 1.1, -3.4, () => k.box(.2, .3, 3.0, { m: 'trim', b: .05 }))
    }))
    // the bridge between them, and the frames that stand on it
    beam(k, [[.2, -2.9, 2.9, .35, 1.5, .2], [-6.0, -2.9, 2.9, .35, 1.7, .2]], { m: 'frame' }); k.at(0, 1.62, -1.8, () => k.one(() => { for (const z of [-1.4, -.7, 0, .7, 1.4]) k.at(0, 0, z, () => k.box(5.6, .14, .3, { m: 'main', b: .03 })) }))
    k.mirror(() => {
      const F = [[1.2, 0], [1.0, 1.5], [-.6, 3.35], [-2.9, 3.5], [-3.7, 2.6], [-3.5, .4], [0, 0]]; k.at(1.85, 0, .3, () => { fin(k, F, .62, { m: 'main', b: .12 }); fin(k, [[1.12, .3], [.94, 1.44], [-.62, 3.24], [-2.8, 3.4], [-2.8, 3.62], [-.5, 3.48], [1.14, 1.6], [1.32, .3]], .26, { m: 'trim', b: .03 }) })
      k.at(3.95, 0, -1.5, () => { fin(k, [[.6, 1.9], [-.5, 3.3], [-2.6, 3.4], [-3.3, 2.6], [-3.3, 1.4], [.4, 1.4]], .66, { m: 'main', b: .12 }); fin(k, [[.62, 2.1], [-.45, 3.38], [-2.6, 3.5], [-2.6, 3.3], [-.55, 3.2], [.45, 2.0]], .26, { m: 'trim', b: .03 }) })
      // the humps behind the launchers, and the curved roofs on their posts
      k.at(2.95, 1.6, -4.5, () => pile(k, [[0, 1.6, 2.6], [.9, 1.5, 2.4], [1.5, .9, 1.7, 0, 1]], { m: 'main', c: .24 })); k.at(4.25, 1.8, -5.4, () => k.box(.7, 2.4, .7, { m: 'frame', b: .1 }), [0, 0, -.12])
      const W = [[2.7, 2.7, .34], [3.4, 3.75, .5], [4.5, 4.15, .5], [5.5, 3.5, .46], [6.1, 2.3, .3]]; skin(k, W.map(([x, y, t], i) => { const a = [.9, .5, -.1, -.75, -1.05][i], c = Math.cos(a), s = Math.sin(a), z = -5.4 - (x - 4.4) * .3; return [[x + s * t * .5, y - c * t * .5, z + .85], [x - s * t * .5, y + c * t * .5, z + .85], [x - s * t * .5, y + c * t * .5, z - .85], [x + s * t * .5, y - c * t * .5, z - .85]] }), { m: 'panel', hi: [] })
      skin(k, W.slice(0, 5).map(([x, y, t], i) => { const a = [.9, .5, -.1, -.75, -1.05][i], c = Math.cos(a), s = Math.sin(a), z = -5.4 - (x - 4.4) * .3, T = t * .5 + .06; return [[x, y, z + .2], [x - s * T, y + c * T, z + .2], [x - s * T, y + c * T, z - .2], [x, y, z - .2]] }), { m: 'trim', hi: [] })
    })
    // the tower: a helmet with two rows of lit windows and a dark gate at its foot
    skin(k, [[0, 1.7, 1.5, 2.1], [1.4, 1.62, 1.32, 1.85], [2.7, 1.45, 1.0, 1.65], [3.9, 1.12, .55, 1.4], [4.6, .8, .1, 1.1]].map(([y, w, f, b]) => both([[w * .55, f + .4], [w, f - .25], [w * .96, -b], [w * .5, -b - .5]]).map(([x, z]) => [x, y, z])), { m: 'main', hi: [], paint: (i, j) => (i === 2 ? 'frame' : 'main') })
    k.at(0, .72, 1.76, () => k.box(1.5, 1.45, .3, { m: 'ink', b: .05 }), [-.1, 0, 0]); for (const [y, z, w] of [[1.98, 1.52, 1.7], [3.02, 1.24, 1.4]]) { k.at(0, y + .28, z, () => k.box(w * 1.12, .16, .3, { m: 'metal', b: .04 })); k.at(0, y, z + .02, () => k.box(w, .3, .26, { m: 'glow', b: .04 }), [-.28, 0, 0]); k.mirror(() => k.at(w * .5 + .32, y, z - .3, () => k.box(.52, .3, .16, { m: 'glow', b: .03 }), [0, .98, 0])) }
    k.mirror(() => { k.at(.42, 0, 0, () => fin(k, [[.55, 3.6], [.1, 4.9], [-1.4, 5.15], [-1.9, 4.2]], .36, { m: 'main', b: .1 })); k.at(.95, 0, -2.6, () => fin(k, [[.6, 1.6], [.5, 4.4], [.1, 5.3], [-.35, 5.3], [-.7, 1.6]], .5, { m: 'main', b: .1 }), [0, 0, -.1]); k.at(1.4, 2.4, -1.4, () => k.box(.5, 1.6, 1.6, { m: 'frame', b: .12 })) }); fin(k, [[-.1, 4.2], [-.2, 4.72], [-1.5, 4.9], [-1.8, 4.2]], .5, { m: 'trim', b: .04 })
  })
  // a launcher in each frame: a box with one slot; the tubes for torpedoes lie low between the prows
  rig.main = rig.add('main', hub, k => k.mirror(() => k.at(2.9, 1.65, -1.6, () => { pile(k, [[0, 1.15, 1.5], [1.25, .95, 1.1, -.1], [1.4, .8, .95, -.1, 1]], { m: 'metal' }); k.at(0, .7, .7, () => k.box(.26, .9, .16, { m: 'ink', b: .03 }), [-.12, 0, 0]); k.at(0, 1.42, -.1, () => k.box(.5, .1, .6, { m: 'ink', b: 0 })) })))
  rig.main.mouth = [[2.9, 3.1, -1.4], [-2.9, 3.1, -1.4]]
  rig.second = rig.add('secondary', hub, k => k.mirror(() => k.at(2.6, .75, .4, () => { k.lathe([[0, .3], [.2, .3], [.24, .5], [.36, .5], [.38, .2], [.38, -.4]], { axis: 'z', n: 12, m: 'metal' }) })))
  rig.second.mouth = [[2.6, .75, 1.0], [-2.6, .75, 1.0]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Salem: a black destroyer with a red line round its deck, a twin gun on the bow, a tower with three red shelves and a square radar, and six crab legs with daggers for feet that lift it out of the water
models['supcom.cybran.salem'] = { paint: CYBRAN, build(rig) {
  const leg = {
    hip(k) { k.lathe([[0, -.75], [.6, -.75], [.74, -.6], [.74, .6], [.6, .75], [0, .75]], { n: 12, m: 'frame', hi: [1, 3] }) },
    thigh(k, a) { fin(k, [[-.5, .4], [.6, .4], [.66, -a * .6], [.45, -a - .3], [-.4, -a - .3], [-.62, -a * .5]], .95, { m: 'main', b: .13 }); fin(k, [[.35, .1], [.78, .1], [.8, -a * .6], [.6, -a + .1], [.3, -a * .8]], .56, { m: 'panel', b: .07 }) },
    knee(k) { pin(k, .58, .56, 'panel', 12); k.mirror(() => k.at(.56, 0, 0, () => k.lathe([[.26, 0], [.26, .06], [0, .08]], { axis: 'x', n: 10, m: 'ink' }))) },
    shin(k, b) { fin(k, [[-.45, .3], [.35, .5], [.75, -.3], [.6, -b + .2], [-.35, -b + .1], [-.5, -b * .5]], .9, { m: 'main', b: .13 }); k.mirror(() => k.at(.46, 0, 0, () => fin(k, [[-.2, -.5], [.4, -.5], [.3, -b + .5]], .12, { m: 'ink', b: .02 }))); k.at(0, -b, 0, () => k.box(.7, .5, .7, { m: 'metal', b: .1 })) },
    foot(k, h) { fin(k, [[-.55, .05], [.62, .25], [.76, -.4], [.36, -h * .72], [-.1, -h], [-.26, -h], [-.5, -h * .55]], .82, { m: 'main', b: .14 }); fin(k, [[.3, .02], [.82, .1], [.9, -.4], [.44, -h * .74], [.22, -h * .76]], .42, { m: 'panel', b: .05 }); k.mirror(() => k.at(.42, 0, 0, () => k.one(() => { for (const y of [-.35, -.65, -.95]) k.at(0, y, .1, () => k.box(.1, .12, .5, { m: 'ink', b: 0 })) }))) },
  }
  const f = walk(rig, 'soviet', { stride: 3.8, duty: .64, lift: .9, bob: .1, rams: false, make: leg, legs: [1, -1].flatMap(s => [[2.35, 4.9, 1.5, 4.2, 2.2, 1.9, 1.95, 0], [2.2, 4.5, -3.7, 5.3, -4.0, 2.4, 2.75, .5], [1.9, 4.6, -7.6, 4.7, -9.6, 2.4, 2.75, 0]].map(([x, y, z, X, Z, a, b, at]) => ({ s, hip: [s * x, y, z], foot: [s * X, Z], a, b, h: 1.8, at: (at + (s > 0 ? 0 : .5)) % 1 }))) })
  rig.add('body', f, k => {
    const D = [[10.4, .16, 6.35], [8.2, 1.5, 6.4], [6.4, 2.05, 6.35], [3.2, 2.1, 6.2], [1.6, 1.85, 6.1], [-.6, 2.35, 6.05], [-7.4, 2.25, 6.05], [-9.4, 1.5, 6.2]]
    hull(k, [sec(10.4, [.16, 6.35], [.62, 5.5, 5.0], [.3, 4.5]), sec(8.2, [1.5, 6.4], [2.15, 5.5, 4.4], [1.1, 3.4]), sec(6.4, [2.05, 6.35], [2.7, 5.5, 4.3], [1.4, 3.1]), sec(3.2, [2.1, 6.2], [2.7, 5.4, 4.3], [1.4, 3.0]), sec(1.6, [1.85, 6.1], [2.4, 5.4, 4.3], [1.3, 3.0]), sec(-.6, [2.35, 6.05], [2.75, 5.4, 4.3], [1.3, 3.0]), sec(-7.4, [2.25, 6.05], [2.65, 5.4, 4.4], [1.1, 3.4]), sec(-9.4, [1.5, 6.2], [1.7, 5.6, 4.9], [.7, 4.3])], { m: 'main', hi: [] })
    // the red line round the deck, that runs together to an arrow on the bow
    k.mirror(() => skin(k, D.map(([z, w, y]) => { const i = Math.max(-.1, w - .42); return [[i, y - .2, z], [i, y + .1, z], [w + .16, y + .1, z], [w + .3, y - .28, z]] }), { m: 'trim', hi: [] })); skin(k, [[10.5, .3, 6.2, 5.55], [9.3, .62, 6.5, 6.2], [8.5, .3, 6.55, 6.3]].map(([z, w, y, l]) => [[-w, l, z], [-w * .7, y, z], [w * .7, y, z], [w, l, z]]), { m: 'trim', hi: [] }); k.at(0, 6.55, 9.4, () => k.box(.2, .1, 1.6, { m: 'main', b: 0 }), [.06, 0, 0])
    k.mirror(() => {
      sheet(k, [[2.46, 5.98, 6.2], [2.8, 5.5, 6.2], [2.8, 5.45, 3.5], [2.5, 5.9, 3.5]], .2, { m: 'panel' }); sheet(k, [[1.98, 6.05, 8.0], [2.27, 5.5, 8.0], [2.74, 5.5, 6.55], [2.42, 6.0, 6.55]], .2, { m: 'panel' }); k.at(2.7, 4.85, 4.9, () => k.box(.26, .9, 2.8, { m: 'panel', b: .07 })); k.at(2.72, 4.9, -3.4, () => k.box(.24, .8, 4.6, { m: 'frame', b: .07 }))
      for (const z of [-1.7, -6.6]) k.at(2.6, 5.5, z, () => { k.box(.42, 1.9, .56, { m: 'metal', b: .08 }); k.at(.2, 0, 0, () => k.box(.1, 1.6, .16, { m: 'ink', b: 0 })) }, [0, 0, .06])
    })
    // the pod below the bow
    k.at(0, 3.0, 7.0, () => { k.box(.5, .7, .6, { m: 'metal', b: .08 }); beam(k, [[-.9, -.5, .5, -1.0, -.3, .2], [.9, -.5, .5, -1.0, -.3, .2], [1.4, -.36, .36, -.9, -.4, .16]], { m: 'panel' }) })
    // the house: a slope with slats in front, sloped sides with vents, long boxes on the deck beside it
    hull(k, [sec(3.1, [1.0, 6.4], [1.55, 6.3, 6.1], [1.5, 6.0]), sec(1.7, [1.15, 8.3], [1.75, 6.5, 6.1], [1.6, 6.0]), sec(-3.8, [1.35, 8.3], [1.85, 6.5, 6.1], [1.6, 6.0]), sec(-7.8, [.9, 7.3], [1.4, 6.4, 6.1], [1.3, 6.0])], { m: 'frame' })
    k.at(0, 7.4, 2.42, () => { k.box(1.3, .2, 1.9, { m: 'main', b: .06 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, .12, -.66 + i * .26, () => k.box(1.0, .1, .12, { m: 'panel', b: 0 })) }) }, [.93, 0, 0])
    k.mirror(() => {
      sheet(k, [[1.28, 8.05, 1.4], [1.76, 6.75, 2.0], [1.82, 6.75, .2], [1.36, 8.05, .2]], .2, { m: 'main' }); sheet(k, [[1.4, 7.9, -.1], [1.86, 6.8, -.1], [1.88, 6.8, -1.7], [1.42, 7.9, -1.7]], .16, { m: 'panel' }); k.at(1.76, 7.35, -.9, () => k.one(() => { for (const z of [-.5, -.25, 0, .25, .5]) k.at(0, 0, z, () => k.box(.12, .8, .12, { m: 'ink', b: 0 })) }), [0, 0, .4])
      k.at(2.1, 6.2, -4.4, () => { beam(k, [[2.7, -.5, .5, .1, .8, .2], [2.3, -.62, .62, 0, 1.0, .26], [-2.0, -.62, .62, 0, 1.0, .26], [-2.5, -.5, .5, .1, .8, .2]], { m: 'main' }); k.at(0, 1.0, -.9, () => { k.box(1.0, .2, 1.6, { m: 'panel', b: .06 }); k.at(0, .1, 0, () => k.box(.5, .06, .7, { m: 'ink', b: 0 })) }); k.at(0, .45, 2.66, () => k.box(.6, .4, .14, { m: 'ink', b: .03 })) })
      // the red posts at the stern
      k.at(1.6, 6.0, -8.9, () => { fin(k, [[.7, -.9], [.55, .6], [.1, 2.0], [-.7, 2.1], [-1.1, .6], [-.8, -1.0]], .7, { m: 'main', b: .12 }); fin(k, [[-.6, 2.2], [-.84, 2.14], [-1.24, .6], [-.95, -.9], [-.6, -.7], [-.8, .6]], .78, { m: 'trim', b: .05 }) }, [0, 0, -.18])
    })
    // the tower: three red shelves, a neck, a square radar with ribs, two peaks and two masts, and a bent strut behind
    pile(k, [[8.1, 2.5, 3.4, -2.4], [11.0, 1.8, 2.4, -2.9]], { m: 'main', c: .12 }); pile(k, [[10.9, 2.0, 2.4, -2.9], [12.1, 1.8, 2.1, -3.0], [12.3, 1.6, 1.9, -3.0, 1]], { m: 'panel', c: .14 })
    for (const [y, z, w] of [[8.65, -.7, 1.7], [9.6, -1.0, 1.85], [10.55, -1.3, 2.0]]) k.at(0, y, z, () => { const p = both([[.5, .75], [w * .72, .2], [w * .78, -1.5]]); k.plate(p, .46, { m: 'trim', b: .07, low: true }); k.mirror(() => k.at(w * .74, .2, -.35, () => k.box(.14, .18, 1.0, { m: 'ink', b: 0 }), [0, .05, 0])); k.at(0, .2, .72, () => k.box(.7, .18, .14, { m: 'ink', b: 0 })) })
    k.at(0, 12.2, -1.95, () => { beam(k, [[-.5, -1.35, 1.35, -.62, .7, .3], [.42, -1.35, 1.35, -.62, .7, .3], [.56, -1.2, 1.2, -.5, .58, .24]], { m: 'frame' }); k.one(() => { for (let i = 0; i < 6; i++) k.at(-.95 + i * .38, .04, .54, () => k.box(.16, 1.0, .16, { m: 'panel', b: .03 })) }) })
    k.mirror(() => k.at(.42, 12.2, -3.1, () => k.loft([{ y: 0, p: rect(.72, 1.3, .1) }, { y: 1.3, p: rect(.34, .6, .06) }, { y: 1.36, p: rect(.26, .5, .05), hi: true }], { m: 'main' })))
    for (const [x, z, h] of [[-.95, -2.7, 2.4], [-1.05, -3.4, 3.4]]) k.at(x, 11.9, z, () => k.lathe([[.17, 0], [.16, h * .4], [.09, h * .44], [.07, h], [0, h + .1]], { n: 6, m: 'frame' })); fin(k, [[-3.8, 12.1], [-4.7, 11.7], [-5.6, 9.6], [-6.2, 7.4], [-5.5, 7.4], [-4.9, 9.4], [-4.3, 11.0], [-3.8, 11.2]], .8, { m: 'main', b: .1 }); k.at(0, 8.9, -4.6, () => k.box(.5, 1.8, .9, { m: 'panel', b: .1 }), [.2, 0, 0])
  })
  const tur = rig.node(f, [0, 6.4, 5.6])
  rig.add('turret', tur, k => {
    k.lathe([[1.4, -.2], [1.4, .16], [1.2, .26]], { n: 18, m: 'rubber', hi: [1] }); k.at(0, .16, 0, () => { hull(k, [sec(1.3, [.95, 1.35], [1.4, 1.0, .2], [1.3, 0]), sec(.4, [1.0, 1.7], [1.5, 1.2, .2], [1.35, 0]), sec(-1.1, [.9, 1.5], [1.4, 1.1, .2], [1.3, 0]), sec(-2.4, [.55, .8], [.95, .6, .2], [.9, 0])], { m: 'main' }); k.at(0, 1.62, .1, () => { k.box(.7, .26, 1.7, { m: 'panel', b: .08 }) }, [-.06, 0, 0]); k.at(0, .95, 1.4, () => k.box(.62, 1.1, .4, { m: 'metal', b: .08 }), [-.3, 0, 0]) })
  })
  rig.main = rig.add('main', rig.node(tur, [0, .95, 1.1]), k => k.moving('recoil', [0, 0, 0], () => k.mirror(() => k.at(.86, 0, 0, () => { k.box(.8, .9, .7, { m: 'frame', b: .12 }); for (let i = 0; i < 4; i++) k.at(0, 0, .34 + i * .22, () => k.lathe([[.3, 0], [.44, .05], [.44, .13], [.3, .18]], { axis: 'z', n: 12, m: i % 2 ? 'frame' : 'panel' })); k.lathe([[.3, .3], [.3, 1.5], [.19, 1.65], [.17, 3.2], [.3, 3.3], [.3, 3.75], [.17, 3.85], [.12, 3.7], [0, 3.7]], { axis: 'z', n: 12, m: 'metal', hi: [4] }) }))))
  rig.main.mouth = [[.86, 0, 3.9], [-.86, 0, 3.9]]
  // the quick gun above it: two upright slabs with four short barrels
  rig.second = rig.add('secondary', rig.node(f, [0, 8.3, .5]), k => { k.at(0, 0, 0, () => k.box(1.9, .5, 1.5, { m: 'frame', b: .1 })); k.at(0, 1.0, -.1, () => pin(k, .62, 1.25, 'panel', 14)); k.moving('recoil', [0, 1, 0], () => k.mirror(() => k.at(.6, 1.2, .25, () => { fin(k, [[.4, -1.0], [.5, .7], [.2, 1.15], [-.4, 1.1], [-.5, -1.0]], .78, { m: 'main', b: .1 }); for (const y of [-.35, .42]) k.at(0, y, .4, () => { k.lathe([[.24, 0], [.24, .22], [.14, .3]], { axis: 'z', n: 8, m: 'panel' }); k.rod(.1, 1.5, { m: 'metal', n: 8 }) }) }))) })
  rig.second.mouth = [[.6, 1.62, 2.2], [-.6, 1.62, 2.2]]
  rig.sockets = {}
  return { tur }
} }

const crom = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
/** A rounded piece of a hull that lies in the water, through stations [z, right edge, left edge, height]. Returns S(u, t, d): the place at station u, t from the right edge (0) to the left (1), d above the skin. */
function shell(k, st, { m = 'main', seg = 4, n = 10 } = {}) {
  const N = st.length - 1, at = u => { const i = Math.min(N - 1, Math.max(0, Math.floor(u))), b = st[i], c = st[i + 1], a = st[i - 1] ?? b, d = st[i + 2] ?? c; return b.map((_, j) => crom(a[j], b[j], c[j], d[j], u - i)) }
  const S = (u, t, d = 0) => { const [z, r, l, h] = at(u), a = PI * t, w = Math.max(.02, (l - r) / 2), x = -Math.cos(a), y = Math.max(0, Math.sin(a)) ** .75, q = Math.hypot(x / w, y / Math.max(.05, h)) || 1; return [(l + r) / 2 + x * w + x / w / q * d, y * Math.max(.03, h) + y / Math.max(.05, h) / q * d, z] }
  skin(k, Array.from({ length: N * seg + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => S(i / seg, j / n))), { m, soft: true }); return Object.assign(S, { n: N })
}
/** A line on such a hull, and a plate on it from u0 to u1: t is [from, to] or a function of the way along. */
function line(k, S, pts, w = .13, m = 'trim') {
  const L = pts.slice(1).flatMap((q, i) => Array.from({ length: 5 }, (_, j) => pts[i].map((x, a) => lerp(x, q[a], j / 5)))).concat([pts[pts.length - 1]])
  skin(k, L.map(([u, t], i) => { const a = S(...L[Math.max(0, i - 1)]), b = S(...L[Math.min(L.length - 1, i + 1)]), p = S(u, t), q = S(u, t, 1), n = q.map((x, j) => x - p[j]), d = unit(b.map((x, j) => x - a[j])), s = unit(cross(n, d)); return [[-1, -.1], [-1, .09], [1, .09], [1, -.1]].map(([e, h]) => p.map((x, j) => x + s[j] * e * w + n[j] * h)) }), { m, hi: [] })
}
const plate = (k, S, u0, u1, t, { m = 'panel', h = .1, n = 7 } = {}) => skin(k, Array.from({ length: n + 1 }, (_, i) => { const q = i / n, u = lerp(u0, u1, q), [a, b] = typeof t === 'function' ? t(q) : t, T = [0, .5, 1].map(x => lerp(a, b, x)); return [...T.map(x => S(u, x, h)), ...[...T].reverse().map(x => S(u, x, -.08))] }), { m, hi: [] })
// ---------------------------------------------------------------- Uashavoh: a destroyer in three curved pieces that swim side by side, the longest one a spear in front on the left; gold veins and yellow plates on black, high blades on its back, four loose blades in the water around it and two white beam guns
models['supcom.seraphim.uashavoh'] = { paint: { ...SERAPHIM, main: '#33404f', frame: '#1f2731', trim: '#f7a437', panel: '#ffd45c', accent: '#e9f3f7' }, build(rig) {
  const hub = rides(rig), LOOSE = [[-3.7, 3.6, 3.6, .1], [-3.6, -7.6, 3.4, .12], [4.4, -7.0, 3.6, -.16], [4.7, -2.9, 3.6, -.2]]; foam(rig, [[11, .1], [8, 1.2], [5, 2.4], [1.5, 3.2], [-2, 3.5], [-5, 3.0], [-8, 1.6], [-11.2, .1]], { out: .6, bump: .3, n: 11 })
  rig.add('drive', null, k => { for (const [x, z, l, a] of LOOSE) k.at(x, 0, z, () => k.plate(oval(.85, l * .62, 18), .14, { m: 'accent', b: .05 }), [0, a, 0]) })
  rig.add('body', hub, k => {
    // the spear: from the bow along the left side
    const A = shell(k, [[11.2, -.06, .06, .1], [8.4, -.42, 1.15, 1.0], [5.4, -.12, 2.35, 1.6], [2.6, .75, 3.0, 1.75], [.2, 1.75, 3.35, 1.4], [-2.2, 2.8, 3.25, .3]])
    plate(k, A, .5, 1.95, q => [.42 - .2 * Math.sin(PI * q), .44 + .16 * Math.sin(PI * q)]); plate(k, A, 2.2, 4.4, q => [.8 - .2 * Math.sin(PI * q) ** .7, .82 + .1 * Math.sin(PI * q)]); for (const p of [[[.3, .75], [1.2, .72], [2.1, .68], [3.2, .55], [4.6, .5]], [[1.0, .86], [1.8, .84], [2.3, .72]], [[2.0, .3], [2.7, .3], [3.4, .2], [4.6, .3]], [[2.6, .3], [2.7, .56]], [[1.95, .22], [2.0, .5], [2.1, .7]]]) line(k, A, p)
    plate(k, A, 2.5, 4.7, [.05, .24], { m: 'trim', n: 9 })
    // the middle: it starts behind the spear and ends in the stern
    const B = shell(k, [[7.6, -.6, -.5, .1], [5.2, -1.5, -.35, 1.2], [2.2, -2.0, .5, 2.0], [-.8, -1.9, 1.7, 2.5], [-3.4, -1.75, 2.8, 2.5], [-6.2, -1.35, 2.0, 1.8], [-8.8, -.75, 1.1, 1.2], [-11.3, -.05, .05, .12]])
    plate(k, B, .5, 1.6, q => [.5 - .14 * Math.sin(PI * q), .52 + .18 * Math.sin(PI * q)]); plate(k, B, 3.35, 4.5, q => [.7 + .1 * q, .93 - .16 * Math.abs(q * 2 - 1)]); plate(k, B, 4.8, 5.7, q => [.62, .84 - .2 * q]); plate(k, B, 6.0, 6.85, q => [.5 - .2 * Math.sin(PI * q), .52 + .2 * Math.sin(PI * q)])
    for (const p of [[[.3, .8], [1.2, .78], [2.2, .74], [3.2, .72], [3.9, .62], [4.7, .58], [5.8, .56]], [[1.7, .3], [2.4, .42], [3.0, .46]], [[1.7, .3], [1.75, .6], [1.8, .85]], [[2.6, .74], [2.7, .95]], [[3.2, .72], [3.35, .96]], [[4.7, .58], [4.65, .8], [4.6, .96]], [[5.8, .3], [5.85, .56], [5.9, .85]], [[.6, .16], [1.7, .12], [3.0, .13], [4.4, .15], [5.8, .22], [6.6, .3]], [[3.2, .13], [3.3, .3], [3.9, .42], [4.6, .4], [5.2, .2]]]) line(k, B, p)
    plate(k, B, 1.3, 3.2, [.84, .97], { m: 'trim', n: 8 })
    // the shell on the right
    const C = shell(k, [[3.0, -2.15, -2.05, .1], [1.0, -3.2, -2.25, 1.2], [-1.8, -3.85, -2.4, 1.8], [-4.6, -3.55, -2.1, 1.6], [-7.4, -2.05, -1.8, .2]])
    plate(k, C, .4, 1.5, q => [.42 - .22 * Math.sin(PI * q), .44 + .24 * Math.sin(PI * q)]); for (const p of [[[.3, .3], [1.4, .24], [2.4, .3], [3.6, .4]], [[1.6, .2], [1.7, .5], [1.75, .85]], [[1.7, .6], [2.4, .66], [3.3, .6]], [[2.6, .3], [2.7, .8]], [[1.65, .24], [1.8, .1], [2.6, .09], [3.2, .33]]]) line(k, C, p); plate(k, C, 2.1, 2.9, q => [.16, .16 + .1 * Math.sin(PI * q)])
    plate(k, C, 1.0, 3.4, [.8, .97], { m: 'trim', n: 8 })
    // the back: a hump that rises to a head which looks forward over the deck
    const H = form([[.3, 1.3, -7.4, .1, .1, .1], [.3, 2.1, -5.4, .75, .9, .9], [.2, 2.6, -3.2, 1.05, 1.3, 1.1], [0, 2.1, -1.0, .8, .9, .7], [-.1, 1.5, .8, .3, .3, .3]]); hide(k, H, { m: 'main', n: 16, seg: 4 }); for (const v of [1, -1]) { line(k, H, [[3.7, 0], [2.9, v * .6], [2.0, v * .85], [.9, v * .7]]); line(k, H, [[2.0, v * .85], [1.95, v * 1.7]]); line(k, H, [[2.9, v * .6], [2.8, v * 1.6]]) } cover(k, H, { u: [.8, 1.7], v: [1.0, 1.6], h: .1, m: 'panel' }); cover(k, H, { u: [.8, 1.7], v: [-1.6, -1.0], h: .1, m: 'panel' })
    const E = blade(k, [[.1, 3.3, -4.2, .5, .3], [0, 3.8, -3.2, .85, .4], [-.1, 3.8, -2.0, .8, .32], [-.15, 3.55, -.9, .3, .14]], { cut: CUTS.lens }); inlay(k, E, { u: [.5, 2.8], w: .7, m: 'trim', h: .05 }); inlay(k, E, { u: [.7, 2.5], w: .42, m: 'main', h: .1 })
    // two high blades with rings on them, two small yellow ones behind
    const sail = (x, y, z, h, yaw, lean) => k.at(x, y, z, () => { framed(k, [[-.55, -.3], [-.75, h * .3], [-.35, h * .8], [.1, h], [.3, h * .75], [.62, h * .3], [.35, -.3]], .34, { d: .13, w: .13 }); k.mirror(() => { for (const [q, r] of [[.26, .3], [.56, .2]]) k.at(.24, h * q, -.05, () => { k.lathe([[r, -.05], [r, .06], [r * .6, .08], [r * .55, 0]], { axis: 'x', n: 12, m: 'trim' }); k.lathe([[r * .5, .02], [r * .3, .1], [0, .12]], { axis: 'x', n: 10, m: 'panel' }) }) }) }, [0, yaw, lean])
    sail(1.15, 1.7, -.3, 3.5, .2, .1); sail(-1.75, 1.5, -2.9, 3.9, .2, -.1); for (const [x, z, h] of [[-.75, -5.6, 2.5], [.1, -6.2, 2.2]]) k.at(x, 1.4, z, () => fin(k, [[-.5, 0], [-.35, h * .7], [-.1, h], [.35, h * .45], [.45, 0]], .32, { m: 'panel', b: .08 }), [0, .3, x < 0 ? .14 : -.14])
    // the loose blades that swim along
    for (const [x, z, l, a] of LOOSE) k.at(x, .1, z, () => { const s = Math.sign(x), F = form([[0, .8, -l * .5, .05, .12, .3], [0, .5, -l * .12, .42, 1.1, .5], [0, .45, l * .2, .36, .75, .45], [0, .3, l * .5, .05, .05, .3]]); k.at(0, 0, 0, () => { hide(k, F, { m: 'main', n: 12, seg: 4 }); for (const v of [1, -1]) { line(k, F, [[.4, v * .5], [1.1, v * 1.0], [2.0, v * 1.0], [2.7, v * .6]], .1); line(k, F, [[1.0, v * 1.0], [1.05, v * 1.8]], .09); line(k, F, [[1.9, v * 1.0], [1.85, v * 1.8]], .09) } line(k, F, [[2.2, -.9], [2.25, 0], [2.2, .9]], .1) }, [0, 0, s * -.2]) }, [0, a, 0])
  })
  // the beam guns: a white ball held by a hood and two claws
  rig.main = rig.add('main', hub, k => { for (const [x, y, z, s] of [[2.0, 1.35, 1.9, 1], [.15, .95, -8.3, .92]]) k.at(x, y, z, () => { k.lathe([[.75, -.3], [.72, .1], [.55, .26], [0, .3]], { n: 16, m: 'frame', hi: [1] }); k.at(0, 0, 0, () => hoop(k, .7, .08, .08, { n: 16, m: 'trim' })); k.at(0, .62, .55, () => ball(k, .42, { m: 'glow', n: 16 })); blade(k, [[0, .4, -1.2, .16, .12], [0, 1.05, -.6, .5, .26], [0, 1.28, .2, .46, .22], [0, 1.12, 1.15, .06, .06]], { cut: CUTS.lens, m: 'trim' }); k.mirror(() => blade(k, [[.3, .3, -.7, .12, .2], [.62, .5, 0, .16, .3], [.62, .55, .7, .13, .24], [.36, .56, 1.35, .03, .05]], { m: 'main' })) }, [0, 0, 0], s) })
  rig.main.mouth = [[2.0, 1.95, 3.4], [.15, 1.5, -6.8]]
  // the torpedo mouths under the bow of the spear
  rig.second = rig.add('secondary', hub, k => { for (const [x, z, a] of [[1.62, 6.9, .42], [2.42, 4.9, .3]]) k.at(x, .42, z, () => { k.lathe([[0, .2], [.18, .2], [.22, .42], [.32, .42], [.34, .1], [.34, -.4]], { axis: 'z', n: 12, m: 'trim' }) }, [0, a, 0]) })
  rig.second.mouth = [[1.8, .42, 7.4], [2.6, .42, 5.4]]
  rig.sockets = {}
} }
