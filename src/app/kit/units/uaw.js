// Units of Universe at War: Earth Assault. The Hierarchy: dark red and black shells with fire inside. Novus: slim white machines lit in cyan. The Masari: dark green and gold.
import { rect, oval, both, scaled } from '../shape.js'
import { ball, blade, CUTS, dome, fin, inlay, lerp, skin, cross, dot, sub, unit } from '../forms.js'
import { afloat, trooper, walk } from '../frames.js'
import { cover, form, hide, on, taper } from '../beasts.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0, yaw = 0) => k.at(x, y, z, () => k.at(0, 0, 0, fn, [PI / 2 + tilt, 0, 0]), [0, yaw, 0])
/** Turns a plate to the outer side (+X): x goes down, z stays forward. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .1, ...o })
/** Rings of an oval that stand on each other: [y, half width, half depth, z, worn]. */
const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 14), 1, 1, 0, z), hi })), { soft: true, ...o })
/** Slabs with cut corners on top of each other: [y, width, depth, z, worn]. */
const pile = (k, rows, { c = .24, m = 'main', x = 0 } = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(rect(w, d, Math.min(w, d) * c), 1, 1, x, z), hi })), { m })
/** Two legs on the bones of walk(). hip: [x, y, z], foot: [x, z left, z right], bend: -1 for a knee behind. */
const legs = (rig, o, make) => walk(rig, 'soviet', { stride: o.stride ?? 5, duty: .6, lift: o.lift ?? 1, bob: o.bob ?? .14, sway: o.sway ?? .22, tilt: .015, rams: false, make, legs: [1, -1].map((s, i) => ({ s, hip: [s * o.hip[0], o.hip[1], o.hip[2] ?? 0], foot: [s * o.foot[0], o.foot[1 + i]], a: o.a, b: o.b, h: o.h, w: o.w ?? 1, bend: o.bend ?? 1, yaw: s * (o.toe ?? .12), at: i * .5 })) })
/** Points on an arc in the XZ plane, for blade(): r wide, from a0 to a1 (0 is ahead, a quarter turn is +X), each with the sizes o. */
const arc = (r, y, a0, a1, n, o) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [Math.sin(a) * r, y, Math.cos(a) * r, ...o] })
/** Where an arm goes: elbow and hand from the waist. The hand looks along the forearm. */
const pose = (elbow, hand, more = {}) => { const d = hand.map((x, i) => x - elbow[i]), l = Math.hypot(...d); return { at: hand, rot: [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), more.roll ?? 0], swing: .16, ...more } }
/** An open hand along +Z with four fingers and a thumb; the back of it is at +X. */
const palm = (k, { m = 'accent', s = 1, spread = .1, curl = .35, nail } = {}) => k.at(0, 0, 0, () => {
  k.at(.02, 0, -.1, () => k.box(.42, 1.0, 1.05, { m, b: .14 }))
  k.one(() => { for (let i = 0; i < 4; i++) { const t = (i - 1.5) * spread, l = [.86, 1.05, 1.0, .74][i]; k.at(0, (i - 1.5) * -.27, .34, () => taper(k, [[0, 0, -.1, .17], [-.06, 0, .5 * l, .16], [-.06 - curl * .5, 0, .95 * l, .14], [-.06 - curl, 0, 1.3 * l, .06]], { m, n: 6, seg: 2 }), [t, 0, 0]) } })
  k.at(-.08, .48, -.2, () => taper(k, [[0, 0, -.15, .2], [-.12, .3, .3, .18], [-.25, .42, .75, .07]], { m, n: 6, seg: 2 }))
}, [0, 0, 0], s)

// ================================================================ Novus
const NOVUS = { main: '#e3e8ef', frame: '#434b59', trim: '#b4bfcd', panel: '#2d6fd0', metal: '#8b97a8', rubber: '#23272f', glow: '#6ff0ff', accent: '#ffffff', ink: '#0c0f15', glass: '#4fc4f5' }
/** The white end of an axle that faces +X: a dark ring in a round cap. */
const cap = (k, r, x, { m = 'main', ring = 'frame', n = 20 } = {}) => {
  k.lathe([[r, x - .2], [r, x], [r * .9, x + .1], [r * .7, x + .1]], { axis: 'x', n, m, hi: [1] }); k.lathe([[r * .72, x + .08], [r * .72, x + .02], [r * .46, x + .02], [r * .46, x + .08]], { axis: 'x', n, m: ring })
  k.lathe([[r * .48, x + .02], [r * .48, x + .1], [r * .36, x + .16], [0, x + .16]], { axis: 'x', n, m, hi: [1] })
}

// ---------------------------------------------------------------- Field Inverter: two thick bird legs, a drum for a waist, and over it a great horseshoe lit in cyan that runs out in two rails
models['uaw.novus.field-inverter'] = { paint: NOVUS, build(rig) {
  const frame = legs(rig, { hip: [1.85, 4.75, .3], foot: [2.35, 1.2, .0], a: 2.05, b: 3.4, h: 1.2, bend: -1, toe: .14, stride: 4.6, lift: .9 }, {
    hip(k) { k.lathe([[0, -.95], [1.0, -.95], [1.1, -.84], [1.1, .7], [0, .7]], { axis: 'x', n: 20, m: 'main', hi: [1] }); k.lathe([[1.08, -.5], [1.14, -.46], [1.14, -.22], [1.08, -.18]], { axis: 'x', n: 20, m: 'frame' }); cap(k, 1.1, .82) },
    thigh(k, a) {
      const ring = (y, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a0, a1, i / n); return [Math.cos(t) * r, y + Math.sin(t) * r] })
      k.at(.1, 0, 0, () => slice(k, [...ring(0, 1.02, 0, PI, 7), ...ring(-a, .84, PI, 2 * PI, 7)], 1.25, { m: 'main', b: .14 }))
      k.at(.76, -a, 0, () => k.lathe([[.5, 0], [.5, .12], [.4, .18], [0, .18]], { axis: 'x', n: 14, m: 'frame', hi: [1] }))
    },
    shin(k, b) {
      // a tall slab, wide at the ankle, that stands up behind the knee with a cap on it
      pile(k, [[-b - .15, 1.7, 1.3, .15], [-b + .25, 2.05, 1.65, .1], [-b * .5, 1.95, 1.7, 0], [.5, 1.45, 1.3, -.12], [1.0, 1.2, 1.0, -.2, true]], { c: .2 })
      k.at(0, .95, -.2, () => { k.lathe([[.5, 0], [.5, .2]], { n: 14, m: 'frame' }); k.lathe([[.56, .18], [.56, .42], [.42, .56], [0, .56]], { n: 14, m: 'main', hi: [1] }) })
      front(k, 0, -b + .72, .88, () => { k.plate(both([[.34, -.7], [.52, .52]]), .12, { m: 'frame', b: .04 }); k.at(0, .12, 0, () => k.box(.3, .22, .95, { m: 'main', b: .08 })) }, -.02)
      k.mirror(() => outer(k, .96, -b + .75, -.2, () => { k.plate([[-1.1, -.45], [-1.1, .1], [.35, .42], [.55, -.45]], .14, { m: 'frame', b: .05 }) }, .08))
      k.at(0, -b * .55, -.95, () => k.box(.8, 1.7, .3, { m: 'frame', b: .1 }))
    },
    foot(k, h) {
      k.lathe([[0, -.7], [.5, -.7], [.5, .7], [0, .7]], { axis: 'x', n: 12, m: 'frame' })
      // the cuff over the ankle, two broad toes that split at the tip, and a spur behind
      k.loft([{ y: -h + .3, p: both([[.95, -.85], [1.35, -.5], [1.35, .55], [1.0, 1.15]]) }, { y: -h + .85, p: both([[.95, -.8], [1.35, -.45], [1.35, .5], [.95, 1.0]]) }, { y: -h + 1.2, p: both([[.8, -.6], [1.1, -.35], [1.1, .3], [.75, .65]]), hi: true }], { m: 'main' })
      k.at(0, -h + .16, .1, () => k.box(1.5, .32, 1.5, { m: 'frame', b: .06 }))
      for (const s of [1, -1]) k.at(s * .66, -h, 1.0, () => { for (const e of [1, -1]) k.at(e * .27, 0, 0, () => slice(k, [[-.35, 0], [1.75, 0], [1.75, .16], [.95, .78], [.1, 1.02], [-.35, .9]], .5, { m: 'main', b: .1 })); k.at(0, .7, .55, () => k.box(.62, .22, .5, { m: 'frame', b: .06 }), [.42, 0, 0]) }, [0, s * .1, 0])
      k.at(0, -h, -.75, () => slice(k, [[.3, .1], [.3, .95], [-.2, .9], [-1.0, .3], [-1.05, 0], [-.4, 0]], .9, { m: 'main', b: .12 }))
    },
  })
  rig.add('body', frame, k => {
    pile(k, [[4.0, 1.3, 1.5, .2], [4.35, 1.9, 2.1, .2], [5.2, 1.9, 2.1, .2], [5.45, 1.5, 1.7, .2]], { m: 'frame' }); k.at(0, 4.65, 1.28, () => k.box(1.1, .7, .3, { m: 'main', b: .1 }))
    k.at(0, 5.4, .2, () => k.lathe([[.85, 0], [.85, .3], [0, .3]], { n: 16, m: 'metal' }))
  })
  const tur = rig.node(frame, [0, 5.55, .2])
  rig.add('turret', tur, k => {
    // the drum
    k.at(0, .98, 0, () => {
      k.lathe([[0, -1.75], [.8, -1.75], [1.02, -1.55], [1.02, 1.2], [0, 1.2]], { axis: 'z', n: 22, m: 'main', hi: [1] }); k.lathe([[1.0, -.9], [1.07, -.86], [1.07, -.62], [1.0, -.58]], { axis: 'z', n: 22, m: 'frame' })
      k.lathe([[1.1, 1.1], [1.14, 1.2], [1.14, 1.5], [1.0, 1.6], [.86, 1.6]], { axis: 'z', n: 22, m: 'frame', hi: [3] }); k.lathe([[.9, 1.5], [.9, 1.72], [.7, 1.95], [.35, 2.08], [0, 2.1]], { axis: 'z', n: 20, m: 'main', soft: true })
      k.mirror(() => k.at(.98, 0, .3, () => k.box(.2, .5, 1.1, { m: 'trim', b: .08 })))
    })
    // the yoke: a half ring that holds the crown at both sides
    const Y = blade(k, Array.from({ length: 9 }, (_, i) => { const a = lerp(-1.62, 1.62, i / 8), q = Math.cos(a * .9); return [Math.sin(a) * 2.75, 4.55 - Math.cos(a) * 2.62, -.1, lerp(.62, 1.05, q), lerp(.34, .46, q), lerp(.34, .62, q)] }), { m: 'main', ref: [0, 0, 1], cut: CUTS.bar, seg: 3 })
    k.mirror(() => { inlay(k, Y, { u: [4.75, 6.6], w: .5, m: 'frame', low: Y(5, 0, 1)[1] < Y(5, 0, -1)[1], blunt: true }) })
    k.at(0, 1.95, -.1, () => k.lathe([[.95, -.35], [.95, .1], [.7, .25]], { n: 18, m: 'frame' }))
  })
  // the crown
  const gun = rig.add('main', tur, k => k.at(0, 4.62, -.1, () => k.moving('recoil', [0, 0, 0], () => {
    const R = 2.75, tray = (a0, a1, n, w, u, d, m = 'main') => blade(k, arc(R, 0, a0, a1, n, [w, u, d]), { m, up: [0, 1, 0], cut: CUTS.bar, seg: 3 })
    const lit = (a0, a1, n) => { tray(a0, a1, n, .4, .1, .42, 'frame'); blade(k, arc(R, .3, a0, a1, n, [.32, .3, .3]), { m: 'glow', up: [0, 1, 0], cut: CUTS.round, seg: 3 }); k.one(() => { for (let i = 0; i <= n * 3; i++) { const a = lerp(a0, a1, (i + .5) / (n * 3 + 1)); k.at(Math.sin(a) * R, -.16, Math.cos(a) * R, () => k.box(1.0, .52, .12, { m: 'metal', b: .02 }), [0, a + PI / 2, 0]) } }) }
    // behind: light on a white tray
    tray(1.95, 2 * PI - 1.95, 6, .62, -.12, .62); lit(2.0, 2 * PI - 2.0, 6)
    tray(PI - .32, PI + .32, 2, .66, .52, .66)
    k.mirror(() => {
      k.at(R - .1, 0, 0, () => { k.lathe([[0, -.75], [.8, -.75], [.95, -.62], [.95, .6], [0, .6]], { axis: 'x', n: 20, m: 'main', hi: [1] }); k.lathe([[.93, .1], [1.0, .14], [1.0, .4], [.93, .44]], { axis: 'x', n: 20, m: 'frame' }); cap(k, .95, .72) })
      lit(.86, 1.3, 2)
      blade(k, [[Math.sin(.95) * R, 0, Math.cos(.95) * R, .5, .5, .55], [Math.sin(.72) * R, 0, Math.cos(.72) * R, .66, .62, .7], [1.42, 0, 2.62, .66, .62, .7], [1.2, 0, 3.4, .56, .5, .66], [1.2, 0, 4.0, .46, .3, .6]], { m: 'main', up: [0, 1, 0], cut: CUTS.bar, seg: 3 })
      // a rail: a white tray, a dark comb in it, and the light along its top
      k.at(1.2, 0, 3.5, () => {
        slice(k, [[0, -.6], [3.0, -.6], [3.75, -.2], [3.75, .06], [0, .06]], .86, { m: 'main', b: .12 }); k.at(0, .22, 1.85, () => k.box(.56, .5, 3.5, { m: 'frame', b: .06 }))
        k.one(() => { for (let i = 0; i < 9; i++) k.at(0, .3, .42 + i * .37, () => k.box(.84, .62, .13, { m: 'metal', b: .02 })) })
        k.at(0, .68, .2, () => k.lathe([[0, 0], [.26, 0], [.33, .1], [.33, 3.25], [.2, 3.5], [0, 3.56]], { axis: 'z', n: 12, m: 'glow' }))
      })
    })
  }), [.03, 0, 0]))
  rig.main = { ...gun, mouth: [[1.2, 5.1, 7.2], [-1.2, 5.1, 7.2]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Vertigo: a long white needle with an open beak full of blue light, two pairs of thin split wings, and a fan of blades behind a round engine
models['uaw.novus.vertigo'] = { paint: { ...NOVUS, main: '#f1f4f8', panel: '#3a7fb4', frame: '#46526a', trim: '#c3cedb' }, build(rig) {
  const root = afloat(rig, 5.2, .25, .9)
  /** A flat strut through points [x, y, z, half width, half height]. up: where its flat side looks. */
  const strut = (k, pts, m = 'main', up = [0, 1, 0]) => blade(k, pts, { m, up, cut: CUTS.bar, seg: 3 })
  rig.add('body', root, k => {
    // the upper hull: one long blade, cut at both ends
    const S = blade(k, [[0, .1, 7.9, .24, .12, .12], [0, .2, 5.6, .42, .32, .2], [0, .38, 2.6, .6, .5, .24], [0, .55, -.6, .78, .62, .3], [0, .66, -3.0, .7, .6, .3], [0, .78, -5.4, .5, .42, .26], [0, .86, -7.6, .3, .22, .18]], { m: 'main', cut: CUTS.roof.map(([x, y]) => [x, y * (y > 0 ? 1 : 1.2)]), seg: 4, hi: [0, 4] })
    k.mirror(() => inlay(k, S, { u: [2.0, 4.4], w: [.3, .72], side: .55, m: 'trim', h: .05, blunt: true }))
    // the light between the two hulls: wider than the hull, so that it shows from above
    k.mirror(() => { blade(k, [[.14, -.12, 6.6, .14, .1], [.44, -.1, 3.6, .3, .2], [.72, -.02, .6, .34, .24], [.86, .06, -1.0, .16, .14]], { m: 'glow', cut: CUTS.round, seg: 3 }) })
    blade(k, [[0, -.1, .8, .8, .34], [0, .05, -1.6, .95, .5], [0, .2, -4.4, .5, .4]], { m: 'frame', cut: CUTS.bar, seg: 3 })
    // the front wings: two flat struts side by side that meet in a point, hanging out and down
    k.mirror(() => { strut(k, [[.3, -.28, 4.3, .24, .13], [1.6, -.62, 4.0, .23, .12], [3.3, -1.1, 3.7, .16, .08]]); strut(k, [[.3, -.32, 3.3, .2, .12], [1.6, -.64, 3.45, .18, .11], [2.9, -1.0, 3.62, .1, .07]]); k.at(.5, -.3, 3.8, () => k.box(.55, .42, 1.5, { m: 'frame', b: .12 })) })
    // the main wings: a broad front spar and a rear one around a hole, then one long point
    k.mirror(() => {
      k.at(1.1, -.05, -.7, () => k.loft([{ y: -.4, p: [[-.4, -1.3], [.6, -1.1], [.75, .9], [-.4, 1.4]] }, { y: .2, p: [[-.4, -1.4], [.7, -1.2], [.9, 1.0], [-.4, 1.55]] }, { y: .4, p: [[-.4, -1.2], [.5, -1.0], [.7, .8], [-.4, 1.3]], hi: true }], { m: 'frame' }))
      strut(k, [[1.3, .02, .35, .52, .22], [2.6, -.12, .0, .44, .2], [3.8, -.38, -.3, .5, .18], [5.2, -.8, -.3, .32, .13], [7.0, -1.3, .0, .06, .05]]); strut(k, [[1.3, -.05, -1.75, .4, .18], [2.6, -.2, -1.35, .32, .16], [4.0, -.42, -.6, .2, .12]])
      k.at(1.45, .38, -.6, () => k.box(.5, .12, .9, { m: 'glow', b: .05 }))
    })
    // the engine: a wheel of light at each side
    k.at(0, .2, -2.9, () => { k.mirror(() => {
      k.lathe([[1.1, 0], [1.24, .5], [1.24, .95], [1.1, 1.08], [.96, 1.08]], { axis: 'x', n: 22, m: 'main', hi: [2] }); k.lathe([[.98, 1.04], [.94, 1.2], [.66, 1.24], [.62, 1.08]], { axis: 'x', n: 22, m: 'glow' })
      k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(1.2, Math.cos(a) * .8, Math.sin(a) * .8, () => k.box(.12, .14, .3, { m: 'panel', b: 0 }), [a + PI / 2, 0, 0]) } })
      k.lathe([[.64, 1.06], [.64, 1.34], [.5, 1.5], [0, 1.5]], { axis: 'x', n: 18, m: 'main', hi: [1, 2] })
    }) })
    // the fan behind it: four broad blades with cut ends, and two short spikes below the tail
    k.mirror(() => {
      const F = strut(k, [[1.3, .3, -3.2, .42, .17], [2.4, 1.0, -5.1, .5, .16], [3.7, 1.8, -7.4, .4, .12]], 'main', [-.5, 1, 0]); inlay(k, F, { u: [.4, 1.8], w: .42, m: 'trim', h: .05, blunt: true })
      const G = strut(k, [[.75, 1.0, -3.4, .4, .16], [1.05, 2.4, -5.0, .46, .15], [1.45, 3.9, -6.8, .34, .11]], 'main', [1, .1, 0]); inlay(k, G, { u: [.4, 1.8], w: .42, m: 'trim', h: .05, blunt: true })
      strut(k, [[1.3, -.2, -3.3, .36, .16], [2.2, -.9, -4.9, .42, .14], [3.3, -1.7, -6.9, .3, .1]], 'main', [.5, 1, 0]); strut(k, [[.6, -.2, -4.0, .24, .13], [.95, -.45, -5.6, .2, .11], [1.35, -.7, -7.2, .1, .07]])
    })
    k.at(0, .1, -4.3, () => { k.lathe([[.4, -.3], [.54, -.3], [.62, 0], [.54, .8]], { axis: 'z', n: 14, m: 'frame' }); taper(k, [[0, 0, .1, .42], [0, 0, -.8, .32], [0, 0, -2.2, .03]], { m: 'glow', n: 10 }) })
  })
  // the lower jaw: the gun that fires between the two hulls
  const gun = rig.add('main', root, k => k.moving('recoil', [0, 0, 0], () => {
    const J = blade(k, [[0, -.62, 6.5, .2, .1, .1], [0, -.66, 4.6, .42, .2, .22], [0, -.66, 1.6, .74, .26, .36], [0, -.54, -1.4, .86, .3, .42], [0, -.3, -3.8, .4, .26, .28]], { m: 'panel', cut: CUTS.bar, seg: 4 }); inlay(k, J, { u: [.2, 3.4], w: .5, m: 'main', low: true })
  }))
  rig.main = { ...gun, mouth: [[0, -.2, 6.9]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- The Founder: a tall silver man-machine with a mask for a face, a line of light from brow to belly, needles at his ears and white tubes behind his knees
const tubes = (k, l, r = .27, gap = .62) => { for (const y of [0, -gap]) k.at(0, y, 0, () => { k.lathe([[r * .8, 0], [r * .9, -.3]].reverse(), { axis: 'z', n: 12, m: 'glow' }); k.lathe([[r * .7, -.26], [r, -.34], [r, -l + .1], [r * .8, -l], [0, -l]].reverse(), { axis: 'z', n: 12, m: 'accent', hi: [1] }); k.lathe([[r * 1.04, -l * .62], [r * 1.04, -l * .5]].reverse(), { axis: 'z', n: 12, m: 'metal' }) }) }
const founder = {
  bones: { scale: .42, hip: [.82, 6.95], a: 3.1, b: 2.95, h: 1.05, foot: [1.3, .75, -.75], waist: 7.35, neck: 3.4, headZ: .12, shoulder: [1.9, 2.75, -.05], arm: [2.2, 2.2], chest: .08, look: -.3, stride: 6, lift: .7, toe: 2.1 },
  thigh(k, a) {
    stack(k, [[-a - .05, .54, .6], [-a * .62, .74, .8, .04], [-a * .2, .92, .98, .06], [.35, .84, .88], [.7, .5, .55]], { m: 'main' })
    // the light down the outer side
    outer(k, .72, -.95, .08, () => k.plate([[-1.35, -.12], [-1.35, .16], [1.85, .22], [1.85, -.1]], .3, { m: 'glow', b: .05 }), .07)
    front(k, -.1, -.35, .92, () => k.plate(both([[.34, -.7], [.42, .1], [.2, 1.55], [0, 1.75]]), .16, { m: 'trim', b: .06 }), -.12)
  },
  shin(k, b) {
    k.at(0, .05, .05, () => { k.lathe([[0, -.62], [.56, -.62], [.62, -.54], [.62, .54], [.56, .62], [0, .62]], { axis: 'x', n: 18, m: 'main', hi: [1, 3] }); k.mirror(() => { k.lathe([[.46, .6], [.44, .72], [.26, .72], [.24, .6]], { axis: 'x', n: 16, m: 'glow' }); k.lathe([[.27, .6], [.27, .76], [0, .78]], { axis: 'x', n: 14, m: 'accent' }) }) })
    front(k, 0, .42, .5, () => k.plate(both([[.36, -.1], [.44, .4], [.22, .95]]), .24, { m: 'trim', b: .08 }), -.1)
    stack(k, [[-b, .38, .44, .02], [-b * .72, .46, .54, -.02], [-b * .36, .66, .76, -.1], [-.3, .56, .6, -.04]], { m: 'trim' }); front(k, 0, -.75, .52, () => k.plate(both([[.42, -.2], [.46, .3], [.24, 1.6]]), .2, { m: 'main', b: .08 }), .06)
    k.at(.25, -.5, -.62, () => tubes(k, 2.1, .29, .66), [-.05, -.7, 0])
  },
  boot(k, h) {
    k.lathe([[0, -.38], [.36, -.36], [.36, .36], [0, .38]], { axis: 'x', n: 12, m: 'frame' })
    const p = both([[.34, -.75], [.44, -.4], [.42, .3], [.54, .95], [.34, 1.75], [0, 2.2]])
    k.loft([{ y: -h, p }, { y: -h + .22, p: scaled(p, 1.04) }, { y: -h * .5, p: scaled(p, .84, .7, 0, -.02) }, { y: .12, p: scaled(p, .72, .36, 0, -.06), hi: true }], { m: 'main', soft: true })
  },
  pelvis(k) {
    stack(k, [[-.95, .5, .6], [-.6, 1.0, .82], [0, 1.24, .88], [.45, 1.02, .76]], { m: 'trim', n: 18 }); front(k, 0, .35, .74, () => k.plate(both([[.7, -.1], [.62, .4], [.18, 1.2]]), .22, { m: 'frame', b: .08 }), -.06)
    k.mirror(() => outer(k, 1.05, .12, 0, () => k.plate(oval(.42, .6, 12), .22, { m: 'main', b: .08 }), .1))
  },
  torso(k) {
    stack(k, [[.1, .92, .7], [.7, .86, .68, .02], [1.4, 1.1, .8, .02], [2.2, 1.5, .85], [2.85, 1.55, .74, -.05], [3.2, .8, .55, -.05]], { m: 'trim', n: 18 }); stack(k, [[2.9, .42, .46], [3.8, .36, .4, .05]], { m: 'frame' })
    // the chest: a white shell over the shoulders, grey below it, and dark blue down the middle that spreads over the ribs
    k.mirror(() => {
      front(k, .42, 1.55, .74, () => k.plate([[-.36, -.6], [.42, -.65], [.4, .3], [.16, 1.35], [-.36, 1.4]], .2, { m: 'panel', b: .07 }), -.1, .26)
      skin(k, [[[-.02, 2.6, .6], [-.02, 2.6, 1.0], [-.02, 1.75, 1.08], [-.02, 1.7, .7]], [[.8, 2.6, .6], [.8, 2.6, .98], [.72, 1.6, 1.08], [.72, 1.5, .7]], [[1.2, 2.6, .5], [1.2, 2.6, .86], [1.3, 1.25, .94], [1.3, 1.2, .5]], [[1.85, 2.5, .0], [2.0, 2.5, .3], [1.75, 1.35, .5], [1.6, 1.3, .1]]], { m: 'main', paint: i => (i < 1 ? 'panel' : 'main') })
      skin(k, [[[-.02, 3.22, .42], [-.02, 3.16, .66], [-.02, 2.46, 1.14], [-.02, 2.4, .7]], [[.72, 3.26, .36], [.72, 3.18, .6], [.86, 2.46, 1.1], [.86, 2.4, .7]], [[1.3, 3.24, .2], [1.35, 3.14, .46], [1.6, 2.44, .86], [1.6, 2.38, .4]], [[1.95, 3.1, -.35], [2.05, 3.0, -.1], [2.15, 2.5, .3], [2.0, 2.4, -.1]]], { m: 'accent', hi: [0], paint: i => (i < 1 ? 'panel' : 'accent') })
    })
    front(k, 0, 1.5, .84, () => k.plate([[-.16, -1.7], [.16, -1.7], [.14, 1.3], [0, 1.5], [-.14, 1.3]], .3, { m: 'glow', b: .04 }), -.05)
  },
  back(k) { k.at(0, 1.9, -.85, () => k.box(1.5, 1.6, .5, { m: 'panel', b: .16 })); k.mirror(() => k.at(.98, 2.75, -.75, () => tubes(k, 2.0, .3, .68), [1.0, .45, 0])) },
  head(k) {
    k.at(0, .1, 0, () => {
      const S = form([[0, -.1, .14, .36, .42, .34], [0, .35, .1, .56, .6, .56], [0, .95, .02, .7, .74, .78], [0, 1.45, -.04, .66, .7, .78], [0, 1.85, -.1, .38, .42, .46], [0, 1.95, -.12, .05, .05, .05]], [1, 0, 0])
      hide(k, S, { m: 'panel', n: 18 }); for (const v of [PI + .3, PI - .3]) cover(k, S, { u: [2.75, 4.6], v: [v - .1, v + .1], h: .07, m: 'accent', b: .02 })
      // the face: a white brow and nose, dark slits, a grey mask with cheeks that come to a point, and light where the mouth would be
      front(k, 0, 1.32, .6, () => k.plate(both([[.16, -.24], [.46, -.08], [.52, .2], [.17, .3], [.11, .62], [0, .66]]), .3, { m: 'accent', b: .07 }), -.06)
      k.mirror(() => { k.at(.33, .98, .78, () => k.box(.36, .17, .12, { m: 'ink', b: .03 }), [0, .35, -.1]); k.at(.36, .98, .84, () => k.box(.2, .09, .1, { m: 'glow', b: .02 }), [0, .35, -.1]); skin(k, [[[.12, .84, .98], [.12, -.14, .98], [.1, .3, .5]], [[.66, .96, .52], [.44, .1, .56], [.4, .4, .2]], [[.74, .7, .0], [.6, .3, .0], [.5, .5, -.1]]], { m: 'trim' }) })
      skin(k, [[[-.13, .66, .9], [.13, .66, .9], [0, .6, .5]], [[-.19, .1, 1.04], [.19, .1, 1.04], [0, .1, .5]], [[-.13, -.24, .92], [.13, -.24, .92], [0, -.2, .5]]], { m: 'glow' })
      // the needles
      k.mirror(() => k.at(.64, 1.0, -.08, () => { k.lathe([[.38, 0], [.38, .16], [.28, .24]], { axis: 'x', n: 14, m: 'accent', hi: [1] }); k.lathe([[.29, .2], [.2, .34]], { axis: 'x', n: 12, m: 'glow' }); k.lathe([[.18, .3], [.12, .45]], { axis: 'x', n: 10, m: 'frame' }); k.lathe([[.11, .42], [.09, 1.5], [0, 1.7]], { axis: 'x', n: 8, m: 'accent' }) }))
    }, [0, 0, 0], .94)
  },
  pad(k) { k.at(.1, .02, 0, () => { ball(k, .7, { m: 'main', n: 16 }); cover(k, form([[0, -.72, 0, .1, .1, .1], [0, 0, 0, .74, .74, .74], [0, .74, 0, .1, .1, .1]]), { u: [.55, 1.75], v: [.2, 2.9], h: .12, m: 'panel' }) }) },
  upper(k, a) { stack(k, [[-a, .36, .4], [-a * .55, .5, .54], [.1, .5, .54]], { m: 'main' }) },
  fore(k, b) {
    k.lathe([[0, -.46], [.42, -.42], [.46, 0], [.42, .42], [0, .46]], { axis: 'x', n: 14, m: 'trim' }); k.mirror(() => k.lathe([[.34, .4], [.3, .54], [0, .56]], { axis: 'x', n: 12, m: 'glow' }))
    stack(k, [[-b, .3, .34], [-b * .7, .46, .5], [-b * .3, .54, .58], [-.2, .42, .44, 0, true]], { m: 'main' }); outer(k, .46, -b * .5, 0, () => k.plate([[-.85, -.1], [-.85, .1], [.85, .14], [.85, -.14]], .16, { m: 'glow', b: .04 }), -.03)
    k.at(.1, -.4, .5, () => k.at(0, 0, 0, () => tubes(k, 1.0, .2, .46), [0, PI + .2, 0]))
  },
  hand: k => palm(k, { m: 'frame', s: .92, spread: .16, curl: .5 }),
}
models['uaw.novus.the-founder'] = { paint: { ...NOVUS, main: '#c6cfda', trim: '#98a4b4', panel: '#2347a6', frame: '#3a4150' }, build(rig, u) {
  const t = trooper(rig, u, founder, { right: pose([-2.75, .85, .1], [-3.0, -.95, 1.15], { roll: .3, grip: { at: [0, 0, 0], back: [-1, .1, 0], pole: [-1, 0, -.6] } }), left: pose([2.75, .85, -.1], [3.15, -.85, 1.05], { roll: -.3, grip: { at: [0, 0, 0], back: [1, .1, 0], pole: [1, 0, -.6] } }) })
  rig.main = { ...rig.main, mouth: [[0, 0, .8]] }
  return t
} }

// ================================================================ The Hierarchy
const BLOOD = { main: '#9a2c22', frame: '#4a1a18', trim: '#c4523a', panel: '#74201c', metal: '#a3abc6', rubber: '#241012', glow: '#ffb636', accent: '#fff0b4', ink: '#0d0606', glass: '#6bff4a' }

// ---------------------------------------------------------------- Habitat Walker: a red fortress on four legs like the wing cases of a beetle, with a skull in front that runs up into two great horns, a skirt with sharp corners, and two blue towers behind
models['uaw.hierarchy.habitat-walker'] = { paint: BLOOD, build(rig) {
  const feet = [[1, 1, 0], [-1, -1, .5], [-1, 1, .25], [1, -1, .75]]
  const frame = walk(rig, 'soviet', { stride: 4, duty: .78, lift: 1.1, bob: .1, rams: false, legs: feet.map(([s, z, at]) => ({ s, hip: [s * 1.35, 4.0, z * 1.25], foot: [s * 5.1, z * 4.6], a: 2.95, b: 4.3, h: .7, bend: 1, at })), make: {
    hip(k) { ball(k, .95, { m: 'panel', n: 16 }) },
    thigh(k, a) {
      // the arm: two swollen joints with a collar between them
      hide(k, form([[0, .3, 0, .5, .5, .5], [0, -.4, 0, .82, .8, .8], [0, -a * .42, 0, .56, .6, .6], [0, -a * .5, 0, .6, .64, .64], [0, -a * .8, 0, .72, .76, .76], [0, -a - .2, 0, .6, .6, .6]]), { m: 'main', n: 12 }); k.lathe([[.6, -a * .56], [.78, -a * .54], [.78, -a * .44], [.6, -a * .42]], { n: 14, m: 'frame' })
    },
    knee(k) { k.lathe([[0, -.95], [.7, -.9], [.85, -.7], [.85, .7], [.7, .9], [0, .95]], { axis: 'x', n: 14, m: 'frame', hi: [2] }) },
    shin(k, b) {
      // the shell: long, bent, wider than the arm by far. It stands up over the knee and its edges are cut into scales
      const S = form([[0, 1.6, .05, .5, .3, .5, 2.3], [0, .8, .35, 1.05, .6, .75, 2.3], [0, -.6, .6, 1.34, .75, .85, 2.3], [0, -2.2, .55, 1.36, .7, .8, 2.3], [0, -3.6, .25, 1.1, .55, .7, 2.3], [0, -b - .55, -.05, .62, .35, .5, 2.3]])
      hide(k, S, { m: 'frame', n: 16, seg: 3 })
      for (const s of [1, -1]) for (const [a, c] of [[.1, 1.05], [1.0, 1.95], [1.9, 2.85], [2.8, 3.75], [3.7, 4.75]]) cover(k, S, { u: [q => Math.max(.02, a - .35 + .5 * q), q => Math.min(4.96, c - .35 + .5 * q)], v: [s * .3, s * 1.95], h: .16, m: 'main', bulge: .05, tip: .14, b: .05, na: 3, nb: 4 })
      cover(k, S, { u: [.05, 4.9], v: [q => -.34 * Math.sin(PI * (.2 + q * .7)), q => .34 * Math.sin(PI * (.2 + q * .7))], h: .3, m: 'trim', bulge: .12, na: 10, nb: 3 })
      on(k, S, 1.7, 0, .36, () => { k.lathe([[.55, -.1], [.6, .1], [.5, .2], [.34, .2]], { n: 16, m: 'frame', hi: [1] }); k.lathe([[.36, .1], [.2, .24], [0, .26]], { n: 14, m: 'glow', soft: true }) })
      k.mirror(() => taper(k, [[.42, 1.0, .3, .3], [.55, 1.9, .1, .22], [.42, 2.6, -.25, .03]], { m: 'main', n: 7 }))
    },
    foot(k, h) { hide(k, form([[0, .5, 0, .5, .5, .5], [0, -.1, 0, .62, .6, .6], [0, -h, .1, .5, .5, .5]]), { m: 'frame', n: 10 }) },
  } })
  rig.add('body', frame, k => {
    // the cross that the legs hang on
    k.lathe([[0, 3.0], [.7, 3.05], [1.35, 3.45], [1.55, 4.05], [1.3, 4.55], [0, 4.6]], { n: 16, m: 'panel', soft: true })
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) blade(k, [[x * .3, 3.75, z * .3, .7, .55], [x * 1.0, 3.9, z * .95, .62, .55], [x * 1.5, 4.0, z * 1.4, .5, .5]], { m: 'main', up: [0, 1, 0], cut: CUTS.round, seg: 2 })
    k.at(0, 3.6, 1.5, () => ball(k, .42, { m: 'main', n: 12 }))
    // the waist: a dark throat with pale ribs, over a red lip
    k.lathe([[1.5, 4.2], [1.75, 4.9], [2.2, 6.3], [2.6, 7.7]], { n: 20, m: 'rubber' }); k.lathe([[1.55, 4.2], [1.95, 4.4], [2.0, 4.75], [1.65, 4.95]], { n: 20, m: 'main', soft: true })
    k.one(() => { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * PI * 2; blade(k, [[Math.sin(a) * 1.8, 4.85, Math.cos(a) * 1.8, .13, .12], [Math.sin(a) * 2.25, 6.2, Math.cos(a) * 2.25, .15, .14], [Math.sin(a) * 2.65, 7.65, Math.cos(a) * 2.65, .13, .12]], { m: 'metal', cut: CUTS.bar, ref: [Math.cos(a), 0, -Math.sin(a)], seg: 1, hi: [] }) } })
  })
  const tur = rig.node(frame, [0, 7.4, 0])
  rig.add('turret', tur, k => {
    // the skirt: flat faces between sharp corners
    const P = both([[.9, 2.5], [2.3, 2.25], [4.1, .35], [3.0, -1.6], [1.9, -3.2]]), s = (c, dz = 0, e = c) => scaled(P, c, e, 0, dz)
    k.loft([{ y: .35, p: s(.58) }, { y: -.12, p: s(.93) }, { y: .05, p: s(1) }, { y: .28, p: s(.985) }], { m: 'frame' })
    k.loft([{ y: .26, p: s(1) }, { y: .42, p: s(.97) }, { y: 1.5, p: s(.76, -.08) }, { y: 2.35, p: s(.58, -.2) }, { y: 2.75, p: s(.5, -.25) }, { y: 2.9, p: s(.43, -.25), hi: true }], { m: 'main' })
    // plates on its faces, each with a red lamp
    k.mirror(() => { for (const [a, b] of [[[2.3, 2.25], [4.1, .35]], [[4.1, .35], [3.0, -1.6]]]) { const A = (t, c, y, d = 0) => { const x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), n = unit([b[1] - a[1], 0, a[0] - b[0]]), e = n[0] * x + n[2] * z < 0 ? -1 : 1; return [x * c + n[0] * e * d, y + d * .5, z * c + n[2] * e * d] }
      const q = d => [A(.14, .96, .55, d), A(.86, .96, .55, d), A(.76, .8, 1.35, d), A(.24, .8, 1.35, d)]; skin(k, [q(-.1), q(.14)], { m: 'trim' }); const c = A(.5, .885, .92, .16), n = unit([b[1] - a[1], 0, a[0] - b[0]]), e = n[0] * c[0] + n[2] * c[2] < 0 ? -1 : 1
      k.at(...c, () => k.at(0, 0, 0, () => { k.lathe([[.34, -.1], [.36, .06], [.24, .1]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.25, .06], [.12, .14], [0, .15]], { axis: 'z', n: 12, m: 'glow', soft: true }) }, [-.55, 0, 0]), [0, Math.atan2(n[0] * e, n[2] * e), 0]) } })
    // the two towers that let the heat out: blue steel in a red pod
    k.mirror(() => k.at(1.55, 2.4, -1.75, () => {
      hide(k, form([[0, -.7, .9, .5, .4, .4], [0, .1, .5, .85, .7, .7], [0, .8, -.1, .8, .75, .7], [0, 1.2, -.5, .5, .5, .5]]), { m: 'panel', n: 12 })
      k.at(0, .7, -.1, () => { k.lathe([[.62, 0], [.66, .5], [.56, .62], [.6, 1.1], [.5, 1.2], [.52, 1.7], [.4, 1.95], [.28, 1.95], [.28, 1.6], [0, 1.6]], { n: 14, m: 'metal', hi: [5, 7] }); for (const y of [.55, 1.15]) k.lathe([[.6, y - .06], [.72, y], [.6, y + .1]], { n: 14, m: 'frame' }); k.around(5, () => taper(k, [[0, .3, .6, .12], [0, .9, .86, .09], [0, 1.5, .84, .02]], { m: 'metal', n: 5, seg: 2 })) }, [-.32, 0, -.3])
    }))
    // the skull: a long hood in front, that splits into two horns
    k.mirror(() => {
      const H = blade(k, [[.4, 1.75, 4.0, .34, .3], [.55, 2.4, 3.65, .58, .6], [.58, 3.4, 2.6, .6, .95], [.62, 4.5, 1.3, .54, 1.0], [.68, 5.7, .1, .42, .85], [.64, 7.0, -1.05, .1, .16]], { m: 'main', seg: 4 }); inlay(k, H, { u: [1.4, 4.4], w: .42, m: 'trim', h: .1 })
      // the dark, lit inside of each horn
      blade(k, [[.16, 3.3, 2.5, .1, .5], [.2, 4.5, 1.15, .1, .65], [.3, 5.7, .05, .08, .5], [.45, 6.5, -.7, .04, .1]], { m: 'metal', cut: CUTS.bar })
      // cheeks, eyes and the sharp brow over them
      blade(k, [[.85, 2.7, 2.7, .4, .55], [1.22, 1.5, 3.1, .46, .6], [1.08, .1, 3.4, .36, .46], [.5, -.85, 3.9, .08, .14]], { m: 'panel', ref: [0, 0, 1] })
      k.at(.6, .98, 4.12, () => k.loft([{ y: -.2, p: [[-.48, .22], [-.14, -.3], [.62, -.46], [.46, .16]] }, { y: .16, p: [[-.43, .18], [-.11, -.24], [.54, -.38], [.4, .13]] }], { m: 'glow' }), [PI / 2, .3, 0]); blade(k, [[.06, 1.25, 4.4, .2, .2], [.7, 1.6, 4.12, .26, .22], [1.5, 2.25, 3.3, .06, .08]], { m: 'trim', ref: [0, 1, 0] })
    })
    blade(k, [[0, 2.3, 4.0, .2, .2], [0, 1.2, 4.45, .32, .26], [0, .4, 4.5, .4, .3]], { m: 'trim' })
    // the mouth: a white lamp over a jaw of steel teeth
    k.at(0, .1, 4.2, () => { k.lathe([[.6, -.2], [.6, .3], [.46, .4]], { axis: 'z', n: 14, m: 'metal', hi: [1] }); k.lathe([[.48, .28], [.26, .5], [0, .55]], { axis: 'z', n: 14, m: 'accent', soft: true }) })
    k.at(0, -.7, 3.7, () => { k.loft([{ y: -.9, p: both([[.42, -.5], [.5, .35], [.25, .65]]) }, { y: .5, p: both([[.8, -1.0], [.92, .25], [.5, .9]]) }], { m: 'frame' }); k.one(() => { for (const x of [-.57, -.19, .19, .57]) taper(k, [[x, .4, .72 - Math.abs(x) * .4, .19], [x * .9, -.35, .78 - Math.abs(x) * .4, .15], [x * .75, -1.2, .52 - Math.abs(x) * .3, .02]], { m: 'metal', n: 6, seg: 2 }) }) })
    // long feelers on the brow
    for (const [x, y, z, l] of [[-1.05, 3.6, 2.2, 2.3], [-1.15, 2.9, 2.7, 1.9], [-1.1, 4.3, 1.4, 2.1], [1.1, 3.8, 1.9, 2.0]]) taper(k, [[x, y, z, .15], [x * 1.25, y + l * .5, z + .15, .11], [x * 1.3, y + l, z + .1, .02]], { m: 'panel', n: 5, seg: 2 })
  })
  // the cannons on both sides of the skull
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 0, 0], () => k.mirror(() => k.at(2.15, 1.05, 2.0, () => {
    k.loft([{ y: -.6, p: rect(1.3, 1.2, .3) }, { y: .45, p: rect(1.3, 1.0, .3) }, { y: .7, p: rect(1.0, .7, .25), hi: true }], { m: 'panel' })
    for (const [x, y] of [[-.3, .2], [.32, .2], [0, -.32]]) k.at(x, y, .4, () => { k.lathe([[.3, 0], [.3, .7], [.22, .8], [.17, .8]], { axis: 'z', n: 12, m: 'frame', hi: [2] }); k.lathe([[.18, .7], [0, .72]], { axis: 'z', n: 10, m: 'glow' }) })
  }, [0, .4, 0]))))
  rig.main = { ...gun, mouth: [[2.6, 1.15, 3.1], [-2.6, 1.15, 3.1]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Orlok: a black hunchback of iron: a shell that comes down over the chest to a lit beak, red hoses under it, one arm of four long claws and one with a burning mouth, a green light on the shoulder
models['uaw.hierarchy.orlok-the-eternal'] = { paint: { main: '#3f3e47', frame: '#26252b', trim: '#5d5c68', panel: '#e63a2e', metal: '#b4bccb', rubber: '#1b1a1f', glow: '#ffa23a', accent: '#fff0c4', ink: '#0a090b', glass: '#58ff4c' }, build(rig) {
  const frame = legs(rig, { hip: [1.35, 5.75, 0], foot: [2.15, .75, -.55], a: 2.5, b: 2.4, h: 1.05, toe: .2, stride: 5, sway: .3 }, {
    hip(k) { ball(k, .8, { m: 'frame', n: 14 }); k.at(.35, .1, .35, () => k.lathe([[.62, 0], [.7, .12], [.58, .24]], { axis: 'x', n: 16, m: 'glow' }), [0, -.5, 0]) },
    thigh(k, a) {
      hide(k, form([[0, .4, 0, .6, .6, .6], [0, -a, 0, .5, .5, .5]]), { m: 'frame', n: 10 })
      // two long plates that hang down over the knee
      const S = form([[0, .95, .1, .5, .6, .6, 2.3], [0, .2, .15, 1.02, .95, .9, 2.3], [0, -1.2, .2, 1.12, 1.0, .85, 2.3], [0, -2.4, .3, .8, .7, .5, 2.3], [0, -3.1, .35, .3, .3, .2, 2.3]])
      cover(k, S, { u: [.1, q => 3.75 - .5 * Math.abs(q * 2 - 1)], v: [-.55, 1.15], h: .3, m: 'main', bulge: .16, na: 6 }); cover(k, S, { u: [.4, 3.0], v: [1.2, 2.9], h: .22, m: 'main', bulge: .1 }); cover(k, S, { u: [.4, 2.8], v: [-2.6, -.6], h: .2, m: 'trim', bulge: .08 })
      cover(k, S, { u: [1.1, 2.7], v: [.05, .6], h: .46, m: 'trim', bulge: .1, na: 3, nb: 3 })
    },
    knee(k) { k.lathe([[0, -.62], [.42, -.62], [.42, .62], [0, .62]], { axis: 'x', n: 14, m: 'metal' }); k.mirror(() => k.lathe([[.3, .58], [.3, .7], [0, .7]], { axis: 'x', n: 12, m: 'glow' })) },
    shin(k, b) {
      k.lathe([[.34, -1.5], [.34, 0]], { n: 12, m: 'metal' }); k.at(0, -.75, 0, () => k.lathe([[.42, -.2], [.5, -.1], [.5, .1], [.42, .2]], { n: 12, m: 'glow' }))
      // the boot: a flame of iron with its point up behind the knee
      const p = [[-1.35, 1.35], [-.7, .1], [-.05, -.7], [.75, -1.25], [1.25, -b + .1], [1.15, -b - .55], [-1.0, -b - .55], [-1.2, -b + .4], [-1.45, -.6]]; slice(k, p, 1.35, { m: 'main', b: .28 }); k.mirror(() => k.at(.72, 0, 0, () => slice(k, [[-1.2, .3], [-.5, -.5], [.55, -1.35], [.8, -b], [-.7, -b], [-1.15, -1.0]], .3, { m: 'trim', b: .12 })))
    },
    foot(k, h) {
      k.at(0, -h + .55, .1, () => k.box(1.3, .8, 2.3, { m: 'frame', b: .2 })); k.at(0, -h + .62, 1.12, () => k.box(.42, .62, .3, { m: 'glow', b: .06 }))
      // rollers for toes and heels
      const roll = (x, z, r, w) => k.at(x, -h + r, z, () => k.lathe([[0, -w], [r * .8, -w], [r, -w * .6], [r, w * .6], [r * .8, w], [0, w]], { axis: 'x', n: 16, m: 'main', hi: [1, 3] }))
      for (const s of [1, -1]) { roll(s * .74, 1.05, .62, .3); roll(s * .82, -.95, .52, .24) }
    },
  })
  rig.add('body', frame, k => {
    k.loft([{ y: 4.6, p: both([[.3, -.5], [.35, .3], [.12, .7]]) }, { y: 5.6, p: both([[1.0, -.9], [1.1, .4], [.4, 1.1]]) }, { y: 6.35, p: both([[1.3, -1.0], [1.35, .5], [.6, 1.15]]) }, { y: 6.5, p: both([[1.1, -.8], [1.15, .4], [.5, .9]]), hi: true }], { m: 'main' }); k.lathe([[1.1, 6.4], [1.2, 6.5], [1.2, 6.75], [1.0, 6.85], [0, 6.85]], { n: 18, m: 'metal', hi: [2] })
    front(k, 0, 6.3, 1.05, () => k.plate(both([[.5, 0], [.42, .7], [.08, 1.6]]), .22, { m: 'trim', b: .08 }), -.22)
  })
  const tur = rig.node(frame, [0, 6.8, 0])
  rig.add('turret', tur, k => {
    // the belly: a dark bowl with a steel rim and the red heart in it
    k.at(0, .1, .1, () => { stack(k, [[0, .95, .8], [.5, 1.7, 1.3, .1], [1.2, 2.2, 1.7, .1], [2.0, 2.3, 1.8, 0]], { m: 'frame', n: 18 }); k.lathe([[1.1, .1], [1.3, .12], [1.42, .34], [1.25, .4]], { n: 20, m: 'metal' }) })
    k.at(0, .92, 1.42, () => { k.lathe([[.62, -.2], [.62, .14], [.46, .24], [.4, .1]], { axis: 'z', n: 16, m: 'metal', hi: [1] }); k.lathe([[.44, .05], [.3, .26], [0, .34]], { axis: 'z', n: 14, m: 'panel', soft: true }) }, [.25, 0, 0])
    // red hoses full of beads, slung from the beak to the sides
    k.mirror(() => [[2.0, 1.75, 1.05, .0], [2.05, 1.5, .75, .05], [1.95, 1.15, .5, .1]].forEach(([x, y, d, o]) => {
      const pts = [[.35, y + .15, 1.95], [.95, y - d * .35, 2.0 - o], [1.6, y - d * .25, 1.55], [x + .1, y + .25, .8]]; k.tube(pts, .15, { m: 'frame', step: 4 }); const at = t => { const i = Math.min(2, Math.floor(t * 3)), f = t * 3 - i; return pts[i].map((q, j) => lerp(q, pts[i + 1][j], f)) }; k.one(() => { for (let i = 0; i < 6; i++) { const [a, b, c] = at((i + .5) / 6); k.at(a, b, c + .06, () => ball(k, .23, { m: 'panel', n: 8, rings: 5 })) } })
    }))
    // the hunch: from the small of the back over the top and down to the beak
    const S = form([[0, .6, -1.5, 1.1, .5, .6, 2.3], [0, 1.9, -2.3, 2.1, .7, .9, 2.3], [0, 3.3, -1.7, 2.5, .9, 1.2, 2.3], [0, 3.95, -.1, 2.35, .8, 1.3, 2.3], [0, 3.35, 1.5, 1.7, .7, 1.0, 2.2], [0, 2.3, 2.45, .95, .5, .6, 2.1], [0, 1.35, 2.75, .28, .22, .25]])
    hide(k, S, { m: 'main', n: 20, seg: 3 })
    for (const [a, b, w] of [[.15, 1.0, 1.35], [1.05, 1.95, 1.4], [2.0, 2.9, 1.4]]) for (const s of [1, -1]) cover(k, S, { u: [a, b], v: [s * .06, s * w], h: .16, m: 'main', bulge: .06, tip: .06 })
    cover(k, S, { u: [2.95, 5.75], v: [q => -.75 + .35 * q, q => .75 - .35 * q], h: .2, m: 'trim', fold: .2, na: 7 }); for (const s of [1, -1]) cover(k, S, { u: [3.0, 5.2], v: [s * .82, s * 1.5], h: .16, m: 'main', bulge: .06 })
    // the lit beak, and two round steel eyes on the hump
    on(k, S, 5.15, 0, .16, () => k.plate([[0, -1.15], [-.3, -.1], [-.85, .72], [0, .4], [.85, .72], [.3, -.1]], .26, { m: 'glow', b: .08 }))
    k.mirror(() => on(k, S, 3.35, 1.02, .1, () => { k.lathe([[.5, -.1], [.52, .16], [.4, .26], [.3, .12]], { n: 16, m: 'metal', hi: [1] }); k.lathe([[.32, .1], [0, .1]], { n: 14, m: 'ink' }) }))
    // the shoulder shells, two layers, with fire under their edges
    k.mirror(() => k.at(2.95, 2.75, -.15, () => {
      ball(k, .95, { m: 'frame', n: 14 })
      const P = form([[-.9, .95, 0, 1.0, .3, .4], [.2, 1.05, 0, 1.55, .5, .5], [1.2, .45, 0, 1.6, .5, .5], [1.75, -.75, 0, 1.3, .4, .4], [1.7, -1.75, 0, .7, .2, .2]], [0, 0, -1])
      hide(k, P, { m: 'main', n: 16, seg: 3 }); cover(k, P, { u: [.35, q => 2.1 - .3 * Math.abs(q * 2 - 1)], v: [-1.2, 1.2], h: .26, m: 'main', bulge: .14, tip: .12 }); cover(k, P, { u: [2.12, 2.42], v: [-1.35, 1.35], h: .16, m: 'glow', b: .04, na: 1 }); cover(k, P, { u: [2.5, q => 3.7 - .4 * Math.abs(q * 2 - 1)], v: [-1.25, 1.25], h: .26, m: 'main', bulge: .1 })
    }))
  })
  // an arm: a steel joint under the shoulder and a heavy sleeve, then the hand. D draws it from the elbow down (-Y, the front at +Z)
  const limb = (s, tag, tilt, bend, D) => {
    const sh = rig.node(tur, [s * 3.35, 2.4, -.1], [-.12, 0, s * tilt]), el = rig.node(sh, [0, -2.15, 0], [-bend, s * -.1, s * -tilt])
    rig.add('turret', sh, k => { k.lathe([[.55, -.5], [.6, -1.0], [.5, -1.1], [.5, -1.9], [.4, -2.2]].reverse(), { n: 14, m: 'metal' }); k.lathe([[.72, -.4], [.78, -.7], [.66, -.85]].reverse(), { n: 14, m: 'main' }); k.at(0, -2.15, 0, () => k.lathe([[0, -.72], [.6, -.7], [.72, -.55], [.72, .55], [.6, .7], [0, .72]], { axis: 'x', n: 16, m: 'main', hi: [1, 3] })) })
    rig.tick.push(o => { sh.rotation.x = -.12 + s * Math.sin((o.roll ?? 0) / 5 * 2 * PI) * .12 * Math.min(1, o.moving ?? 0) })
    return rig.add(tag, el, k => k.at(0, 0, 0, () => D(k), [0, 0, 0], [s, 1, 1]))
  }
  // his right arm grinds: a long case that ends in four blades around a burning core
  const claw = limb(-1, 'secondary', .3, .62, k => {
    const S = form([[0, .5, -.05, .62, .6, .6, 2.3], [0, -.4, 0, .95, .95, .95, 2.3], [0, -1.8, 0, 1.0, 1.0, 1.0, 2.3], [0, -2.7, 0, .8, .8, .8, 2.3]]); hide(k, S, { m: 'frame', n: 14 })
    k.lathe([[.62, -2.6], [.62, -2.85], [.3, -2.95], [0, -2.95]].reverse(), { n: 14, m: 'glow' })
    k.around(4, i => { blade(k, [[0, .35, .62, .5, .18], [0, -.8, 1.02, .66, .24], [0, -2.0, 1.16, .56, .26], [0, -3.4, 1.28, .36, .22], [0, -5.0, .95, .04, .05]], { m: 'main', ref: [1, 0, 0], seg: 3 }); blade(k, [[0, -2.2, .86, .34, .14], [0, -3.4, 1.0, .27, .12], [0, -4.6, .84, .05, .05]], { m: 'glow' }) }, PI / 4)
  })
  // his left arm burns: a drum with rings of light in its mouth, short claws around it and a long blade on its outer side
  limb(1, 'front', .3, .95, k => {
    const S = form([[0, .5, 0, .66, .66, .66, 2.3], [0, -.5, 0, .98, .98, .98, 2.3], [0, -2.1, 0, .98, .98, .98, 2.3]]); hide(k, S, { m: 'main', n: 16 }); for (const [a, b] of [[.35, 1.0], [1.05, 1.9]]) cover(k, S, { u: [a, b], v: [-1.2, 1.2], h: .16, m: 'trim', bulge: .05 })
    k.lathe([[1.0, -1.5], [1.08, -1.55], [1.08, -1.75], [1.0, -1.8]].reverse(), { n: 18, m: 'glow' })
    k.lathe([[.98, -2.0], [1.08, -2.15], [1.08, -2.6], [.96, -2.7], [.86, -2.7]].reverse(), { n: 18, m: 'frame', hi: [1] }); k.lathe([[.88, -2.6], [0, -2.64]].reverse(), { n: 18, m: 'glow' }); for (const q of [.5]) k.lathe([[q + .08, -2.6], [q + .05, -2.72], [q - .05, -2.72], [q - .08, -2.6]].reverse(), { n: 18, m: 'frame' })
    k.around(3, () => blade(k, [[0, -2.0, 1.05, .34, .14], [0, -3.0, 1.12, .28, .12], [0, -3.9, .8, .03, .04]], { m: 'main' }), PI / 3)
    outer(k, 1.0, -.6, 0, () => { k.plate([[-1.5, -.5], [-.2, -.9], [1.6, -.75], [3.2, .1], [1.6, .6], [-.4, .7]], .26, { m: 'main', b: .1 }); k.at(0, .2, 0, () => k.plate([[-1.0, -.3], [1.4, -.45], [2.3, .05], [1.2, .35], [-.4, .4]], .16, { m: 'trim', b: .06 })) }, 0)
  })
  // the gun on his left shoulder, with the green light in it
  const gun = rig.add('main', tur, k => k.at(1.85, 4.55, .1, () => {
    k.lathe([[.7, -.7], [.8, -.3], [.8, 0], [.6, .12], [0, .12]], { n: 16, m: 'trim', hi: [2] })
    k.moving('recoil', [0, 0, 0], () => { k.at(0, .62, 0, () => { slice(k, [[-1.3, -.2], [-1.0, .5], [.1, .85], [.9, .72], [1.25, .3], [1.25, -.45], [.4, -.6], [-.9, -.55]], 1.3, { m: 'main', b: .2 }); k.at(0, .1, 1.2, () => { k.lathe([[.55, -.1], [.6, .1], [.48, .24], [.42, .1]], { axis: 'z', n: 16, m: 'metal', hi: [1] }); k.lathe([[.45, .06], [.3, .3], [0, .4]], { axis: 'z', n: 14, m: 'glass', soft: true }) }); k.mirror(() => k.at(.68, .1, .1, () => k.box(.14, .4, 1.1, { m: 'glass', b: .04 }))); k.at(0, .86, -.1, () => k.box(.4, .14, .9, { m: 'glass', b: .04 })) }) })
  }))
  rig.main = { ...gun, mouth: [[1.85, 5.25, 1.7]] }; rig.second = { ...claw, move: {}, mouth: [[0, -4.6, .4]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Phase Tank: a red cloak of iron that hovers: two wide wings hang down to the ground at its sides, a tall crest sweeps up behind a toothed beak, and a white-hot gun hides under it
models['uaw.hierarchy.phase-tank'] = { paint: { ...BLOOD, main: '#a02a26', trim: '#c96a55', panel: '#7d2220' }, build(rig) {
  const root = afloat(rig, .55, .12, 1)
  rig.add('body', root, k => {
    // a wing: stations from the shoulder out and down, each [x, y front, y back, z front, z back]
    const wing = (st, th, o) => skin(k, st.map(([x, y, e, a, b], i) => { const p = st[Math.max(0, i - 1)], q = st[Math.min(st.length - 1, i + 1)], n = unit([p[1] - q[1], q[0] - p[0], 0]), t = d => [x - n[0] * d, y - n[1] * d]; const f = (z, yy, d) => [x - n[0] * d, yy - n[1] * d, z]; return [f(a, y, th * .5), f(a - .16, y, 0), f(lerp(a, b, .5), lerp(y, e, .4), 0), f(b + .14, e, 0), f(b, e, th * .5), f(b + .3, e, th), f(lerp(a, b, .5), lerp(y, e, .4), th), f(a - .3, y, th)] }), o)
    k.mirror(() => {
      wing([[.5, 3.45, 3.5, 2.2, -2.5], [1.8, 3.4, 3.75, 2.3, -3.0], [2.95, 3.0, 3.9, 2.4, -3.7], [3.6, 2.2, 2.6, 2.45, -3.1]], .34, { m: 'main', hi: [0] })
      // the ridge, and the skirt below it that spreads to the rear
      blade(k, [[3.55, 2.3, 2.6, .1, .16], [3.7, 2.35, 1.0, .16, .22], [3.75, 2.5, -1.2, .16, .22], [3.7, 2.8, -3.1, .06, .1]], { m: 'trim', up: [.7, 1, 0] })
      wing([[3.5, 2.3, 2.6, 2.3, -3.0], [4.05, 1.4, 1.5, 2.4, -3.3], [4.5, .5, .5, 2.5, -3.8], [4.75, -.25, -.25, 2.55, -4.3]], .26, { m: 'panel', hi: [0] })
      wing([[4.5, .78, .78, 2.62, -3.76], [4.88, -.28, -.28, 2.7, -4.5]], .34, { m: 'main', hi: [0] })
      // lights along the shoulder
      for (const z of [1.6, .7, -.2, -1.1, -2.0]) { const t = (2.4 - z) / 6.1; k.at(2.98, 3.0 + .7 * t * t + .08, z, () => k.at(0, 0, 0, () => k.box(.24, .16, .5, { m: 'accent', b: .05 }), [0, .25, 0]), [0, 0, -.62]) }
    })
    // the dark belly between them
    hide(k, form([[0, 2.0, 1.9, .5, .6, .4], [0, 2.3, .8, 1.5, 1.0, .8, 2.4], [0, 2.4, -1.2, 1.8, 1.0, .9, 2.4], [0, 2.6, -3.0, 1.0, .7, .5]]), { m: 'frame', n: 14 })
    k.mirror(() => k.at(1.2, 1.5, -1.0, () => k.lathe([[.2, -.5], [.62, -.4], [.7, 0], [.5, .4]], { n: 14, m: 'metal' }))); k.mirror(() => k.at(1.2, 1.02, -1.0, () => k.lathe([[0, 0], [.5, 0], [.56, .06]], { n: 12, m: 'glow' })))
    // two layers of plates with a wavy edge under the crest
    k.mirror(() => { for (const [x, y, m, w] of [[1.25, 3.55, 'panel', .75], [.95, 4.0, 'trim', .55]]) blade(k, [[x * .3, y - .55, 2.7, .3, .12], [x, y - .2, 1.2, w, .2], [x * 1.12, y + .1, -.8, w, .22], [x * .95, y + .55, -2.6, w * .7, .18], [x * .5, y + .9, -3.9, .04, .06]], { m, up: [.35, 1, 0], seg: 4 }) })
    // the crest: a beak in front that rises to a tall horn behind
    const C = blade(k, [[0, 2.95, 3.5, .1, .1, .1], [0, 3.6, 2.4, .5, .42, .3], [0, 4.35, .8, .78, .62, .5], [0, 5.05, -1.0, .72, .7, .6], [0, 5.85, -2.8, .42, .5, .6], [0, 6.75, -4.6, .06, .1, .14]], { m: 'main', cut: CUTS.roof, seg: 5 })
    inlay(k, C, { u: [1.2, 4.4], w: [.12, .5], side: .72, m: 'trim', h: .06 }); inlay(k, C, { u: [1.2, 4.4], w: [-.5, -.12], side: .72, m: 'trim', h: .06 })
    // the slits beside the beak, full of teeth, with a light at their top
    k.mirror(() => {
      blade(k, [[.3, 3.1, 3.0, .08, .1], [.68, 3.62, 1.9, .2, .24], [.98, 4.12, .8, .2, .26], [1.0, 4.5, -.2, .06, .1]], { m: 'ink', up: [.8, 1, 0] }); k.one(() => { for (const [x, y, z] of [[.5, 3.42, 2.45], [.66, 3.62, 2.0], [.8, 3.82, 1.55], [.93, 4.02, 1.1]]) taper(k, [[x - .1, y - .12, z, .12], [x + .02, y + .14, z + .05, .09], [x + .1, y + .4, z, .015]], { m: 'accent', n: 5, seg: 2 }) }); k.at(1.05, 4.42, .4, () => ball(k, .2, { m: 'accent', n: 10 }))
    })
    // the tail: a thin stalk with a forked tip
    taper(k, [[0, 2.5, -3.0, .26], [0, 1.9, -4.9, .2], [0, 2.3, -6.2, .16], [0, 3.4, -6.7, .13]], { m: 'panel', n: 8 }); k.at(0, 3.5, -6.7, () => { k.box(.5, .4, .36, { m: 'main', b: .1 }); k.mirror(() => taper(k, [[.17, .1, 0, .13], [.2, .5, 0, .1], [.14, .85, .05, .02]], { m: 'main', n: 6 })) })
  })
  const gun = rig.add('main', root, k => k.at(0, 2.15, 2.0, () => k.moving('recoil', [0, 0, 0], () => {
    k.lathe([[0, -.7], [.75, -.6], [.9, -.1], [.82, .4], [.62, .5]], { axis: 'z', n: 18, m: 'metal', hi: [3] }); k.lathe([[.66, .4], [.5, .68], [.24, .84], [0, .88]], { axis: 'z', n: 16, m: 'accent', soft: true }); k.lathe([[.64, .42], [.7, .56], [.56, .64]], { axis: 'z', n: 16, m: 'glow' })
    k.mirror(() => blade(k, [[.7, -.3, -.2, .24, .22], [.92, -.45, .8, .24, .2], [.66, -.6, 1.75, .04, .06]], { m: 'main', ref: [0, 1, 0] })); blade(k, [[0, .72, -.2, .3, .16], [0, .8, .7, .22, .14], [0, .55, 1.4, .04, .05]], { m: 'panel' })
  })))
  rig.main = { ...gun, mouth: [[0, 2.15, 3.2]] }
  rig.sockets = {}
} }

// ================================================================ The Masari
/** A face: chin, cheeks, a nose, eyes with brows, a mouth. */
const face = (k, { m = 'accent', brow = 'rubber', lips = 'glass' } = {}) => {
  stack(k, [[-.55, .44, .48, -.08], [.5, .42, .48, -.02]], { m })
  k.one(() => { stack(k, [[.2, .24, .28, .4], [.34, .42, .52, .26], [.7, .64, .78, .1], [1.15, .74, .88, .02], [1.6, .72, .86, -.03], [1.9, .5, .62, -.06]], { m, n: 16 }); k.at(0, .98, .9, () => k.loft([{ y: -.2, p: both([[.14, -.1], [.12, .17], [0, .22]]) }, { y: .3, p: both([[.07, -.1], [.05, .04], [0, .06]]) }], { m })) })
  k.mirror(() => { k.at(.31, 1.1, .84, () => { k.box(.27, .16, .1, { m: 'glow', b: .02 }); k.at(-.02, 0, .05, () => k.box(.12, .16, .06, { m: 'ink', b: .02 })); k.at(.02, .1, .03, () => k.box(.36, .06, .1, { m: 'ink', b: 0 })) }, [0, .34, .06]); k.at(.33, 1.33, .82, () => k.box(.38, .07, .12, { m: brow, b: .02 }), [0, .34, -.12]) }); k.at(0, .58, .9, () => k.box(.3, .11, .12, { m: lips, b: .03 }))
}
/** Cloth with a thickness: rows of points from the top down, every row with as many. m: its two sides, edge: its sides and hem. open: sides without an edge. */
const drape = (k, rows, { m = 'main', edge = m, th = .14, seg = 3, open = false, wide = 1 } = {}) => {
  const F = (l, t) => { const i = Math.min(l.length - 2, Math.floor(t)), f = t - i, w = j => l[Math.max(0, Math.min(l.length - 1, i + j))], [a, b, c, d] = [w(-1), w(0), w(1), w(2)]; return [0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)) }
  const N = (rows.length - 1) * seg, M = (rows[0].length - 1) * seg, C = Array.from({ length: M + 1 }, (_, j) => rows.map(r => F(r, j / seg))), R = Array.from({ length: N + 1 }, (_, i) => C.map(c => F(c, i / seg)))
  const n = R.map((r, i) => r.map((_, j) => unit(cross(sub(r[Math.min(M, j + 1)], r[Math.max(0, j - 1)]), sub(R[Math.min(N, i + 1)][j], R[Math.max(0, i - 1)][j])))))
  const lay = (a, b, d, q) => { k.loft([{ y: 0, p: [[0, 0]] }], { m: q, top: false, low: false }); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const rim = i >= N - wide || (!open && (j < wide || j >= M - wide)); if (rim !== b) continue; for (const e of [1, -1]) { const V = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], P = V.map(([x, y]) => R[x][y].map((c, z) => c + n[x][y][z] * d * e)), Q = V.map(([x, y]) => n[x][y].map(c => c * e)); if (dot(cross(sub(P[2], P[0]), sub(P[3], P[1])), Q[0]) < 0) { P.reverse(); Q.reverse() } k.quad(...P, Q) } } }
  if (edge === m) { lay(0, false, th / 2, m); lay(0, true, th / 2, m) } else { lay(0, false, th / 2, m); lay(0, true, th * .8, edge) }
  k.loft([{ y: 0, p: [[0, 0]] }], { m: edge, top: false, low: false }); const mid = R[N >> 1][M >> 1], ring = [...Array.from({ length: M }, (_, j) => [0, j]), ...Array.from({ length: N }, (_, i) => [i, M]), ...Array.from({ length: M }, (_, j) => [N, M - j]), ...Array.from({ length: N }, (_, i) => [N - i, 0])]
  ring.forEach(([i, j], q) => { const [a, b] = ring[(q + 1) % ring.length], d = edge === m ? th / 2 : th * .8, at = (x, y, e) => R[x][y].map((c, z) => c + n[x][y][z] * d * e), P = [at(i, j, 1), at(a, b, 1), at(a, b, -1), at(i, j, -1)]; let V = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))); if (dot(V, sub(R[i][j], mid)) < 0) { P.reverse(); V = unit(V.map(x => -x)); V = dot(V, sub(R[i][j], mid)) < 0 ? V.map(x => -x) : V } k.quad(...P, V) })
}
/** A plate in a golden rim, facing up: p its outline, e how wide the rim is. */
const edged = (k, p, h, e = .12, { m = 'main', rim = 'trim' } = {}) => { k.plate(p, h, { m: rim, b: .06 }); const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), f = p.map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]), t = Math.max(.2, 1 - e * 1.5 / l); return [c[0] + (x - c[0]) * t, c[1] + (z - c[1]) * t] }); k.at(0, h * .7, 0, () => k.plate(f, h * .62, { m, b: .05 })) }
/** A flat ribbon of gold in a plane that looks along +Z: [x, y, z, half width]. */
const ribbon = (k, pts, m = 'trim', h = .13) => blade(k, pts.map(([x, y, z, w]) => [x, y, z, w, h]), { m, up: [0, 0, 1], cut: CUTS.bar, seg: 4 })

// ---------------------------------------------------------------- Queen Altea: a tall green gown with looped skirts and a long train, hands folded, and behind her head a great crown of pale gold branches with a loop on top
const altea = {
  bones: { scale: .3, hip: [.6, 5.0], a: 2.2, b: 2.1, h: .85, foot: [.75, .5, -.4], waist: 5.6, neck: 2.95, headZ: .12, shoulder: [1.42, 2.3, 0], arm: [1.75, 1.7], chest: .04, look: -.18, stride: 3, lift: .3, toe: 1.6 },
  thigh(k, a) { stack(k, [[-a, .5, .55], [.2, .62, .66]], { m: 'main' }) }, shin(k, b) { stack(k, [[-b, .35, .4], [.1, .5, .55]], { m: 'main' }) },
  boot(k, h) { k.loft([{ y: -h, p: both([[.3, -.5], [.4, .2], [.3, 1.0], [0, 1.25]]) }, { y: -h * .4, p: both([[.28, -.45], [.34, .1], [.2, .6], [0, .8]]) }], { m: 'trim' }) },
  pelvis(k) {
    // the gown, and what is looped over it: every loop is a green cloth on a wider one of gold
    const G = form([[0, .45, 0, .92, .7, .66], [0, -.35, .02, 1.3, .92, 1.0], [0, -1.6, .05, 1.62, 1.25, 1.4], [0, -3.2, .05, 2.05, 1.7, 1.9], [0, -4.6, .05, 2.5, 2.15, 2.4], [0, -5.55, .05, 2.85, 2.5, 2.8]])
    hide(k, G, { m: 'main', n: 28, seg: 3 })
    cover(k, G, { u: [.1, 4.92], v: [q => -.2 - .06 * q, q => .2 + .06 * q], h: .1, m: 'frame', na: 8, nb: 2, b: .03 }); k.one(() => { for (let i = 0; i < 9; i++) on(k, G, .7 + i * .47, 0, .12, () => k.plate([[0, -.2], [.26, 0], [0, .2], [-.26, 0]], .05, { m: 'metal', b: 0 })) })
    for (const s of [1, -1]) cover(k, G, { u: [4.6, 4.97], v: [s * .3, s * 2.4], h: .12, m: 'trim', na: 1, nb: 10, b: .03 })
    const loop = (a, b, u0, u1, h, dip = 1.1) => { const hem = e => q => u1 + e + dip * Math.sin(PI * q) ** .8; cover(k, G, { u: [u0, hem(0)], v: [a, b], h: h * .72, m: 'trim', na: 6, nb: 9, b: .04, bulge: .1 }); const t = .1 / Math.abs(b - a); cover(k, G, { u: [u0 + .02, hem(-.24)], v: [lerp(a, b, t), lerp(b, a, t)], h, m: 'panel', na: 6, nb: 9, b: .04, bulge: .16 }) }
    loop(.5, 2.1, .3, 2.6, .24); loop(-.5, -2.1, .3, 2.6, .24); loop(.22, 1.3, .15, 1.5, .4, .95); loop(-.22, -1.3, .15, 1.5, .4, .95)
    // the train
    drape(k, [[-.2, 1.0, -.8], [-1.8, 1.5, -1.5], [-3.6, 2.0, -2.5], [-5.0, 2.5, -3.9], [-5.42, 2.9, -5.6], [-5.5, 2.3, -7.4]].map(([y, w, z]) => [-1, -.5, 0, .5, 1].map(e => [e * w, y - Math.abs(e) * (y > -5 ? .15 : 0) + (Math.abs(e) === .5 ? .16 : 0), z + e * e * .35 + (y < -5.45 ? e * e * 1.2 : 0)])), { m: 'panel', edge: 'trim' })
    // the belt with its pearl
    k.at(0, .32, 0, () => { stack(k, [[-.24, 1.08, .84], [-.16, 1.16, .92], [.16, 1.06, .84], [.24, .98, .76, 0, true]], { m: 'trim', n: 20 }); k.at(0, -.1, .86, () => { k.lathe([[.4, -.1], [.42, .12], [.3, .2]], { axis: 'z', n: 16, m: 'trim', hi: [1] }); k.lathe([[.31, .14], [.2, .28], [0, .33]], { axis: 'z', n: 14, m: 'glow', soft: true }) }) })
  },
  torso(k) {
    const S = form([[0, .1, 0, .92, .7, .64], [0, .8, .02, .9, .7, .62], [0, 1.6, .1, 1.18, .95, .74], [0, 2.2, .06, 1.3, .8, .74], [0, 2.7, -.04, .8, .5, .5], [0, 2.95, -.02, .46, .46, .46]], [1, 0, 0])
    k.one(() => { hide(k, S, { m: 'main', n: 20 }); k.mirror(() => k.at(.5, 1.72, .62, () => ball(k, .5, { m: 'main', n: 14 }))) }); cover(k, S, { u: [.05, q => 2.7 - .9 * Math.sin(PI * q)], v: [PI - .42, PI + .42], h: .08, m: 'frame', b: .03, na: 5, nb: 4 })
    cover(k, S, { u: [q => 2.35 + 1.1 * Math.abs(q * 2 - 1), 4.4], v: [PI - .62, PI + .62], h: .09, m: 'accent', b: .02, na: 4, nb: 6 })
    // the collar: a V that rises around the neck, and the branches that grow from it
    k.at(0, 2.95, 0, () => {
      k.mirror(() => {
        blade(k, [[0, -1.0, 1.0, .2, .12], [.55, -.35, .95, .28, .13], [1.15, .1, .45, .34, .14], [1.35, .4, -.35, .34, .14], [.8, .6, -1.0, .3, .14]], { m: 'trim', ref: [.5, .8, .4], cut: CUTS.bar })
        ribbon(k, [[.7, -.15, .2, .34], [1.7, .5, -.35, .32], [2.7, .72, -.6, .3], [3.3, .3, -.65, .26], [3.95, -.5, -.65, .15]]); ribbon(k, [[2.7, .6, -.61, .26], [2.95, 1.2, -.63, .19], [2.9, 1.95, -.65, .22]], 'trim', .09); ribbon(k, [[2.95, 1.1, -.63, .16], [3.45, 1.18, -.63, .14], [3.95, 1.1, -.63, .03]], 'trim', .07)
        ribbon(k, [[.9, .1, -.35, .3], [1.9, 1.25, -.6, .34], [3.1, 2.05, -.65, .36], [4.35, 2.35, -.65, .42]]); ribbon(k, [[1.15, .9, -.7, .28], [1.65, 2.1, -.75, .3], [2.3, 3.0, -.75, .3], [3.3, 3.75, -.72, .34]]); ribbon(k, [[2.05, 2.75, -.73, .15], [2.5, 2.4, -.71, .14], [2.85, 1.95, -.68, .16]], 'trim', .08)
      })
      // the loop on top
      blade(k, Array.from({ length: 9 }, (_, i) => { const a = lerp(-2.65, 2.65, i / 8); return [Math.sin(a) * .85, 3.75 + Math.cos(a) * .95 - (i === 0 || i === 8 ? .5 : 0), -.75, .27, .15] }), { m: 'trim', up: [0, 0, 1], cut: CUTS.bar, seg: 3 }); ribbon(k, [[0, .8, -1.05, .6], [0, 2.0, -.95, .55], [0, 2.9, -.8, .5]])
    })
    // her folded hands
    k.at(-.42, .72, 1.42, () => palm(k, { s: .66, curl: .3, spread: .03 }), [.22, PI / 2 - .25, .15]); k.at(.42, .6, 1.24, () => palm(k, { s: .66, curl: .3, spread: .03 }), [.16, -PI / 2 + .25, PI - .15])
  },
  head(k) {
    face(k)
    k.at(0, 0, -.02, () => {
      // the helmet of pale gold: ribs that stand up from the brow, a round stone, drums at the ears and bands beside the face
      stack(k, [[.3, .7, .5, -.42], [1.2, .9, .72, -.28], [1.6, .96, .98, -.06], [2.1, .9, .92, -.1], [2.8, .62, .64, -.2], [3.1, .4, .4, -.24, true]], { m: 'trim', n: 18 }); stack(k, [[1.38, .92, 1.02, .02], [1.46, 1.02, 1.12, .02], [1.7, 1.0, 1.08, 0], [1.76, .9, 1.0, 0, true]], { m: 'trim', n: 20 })
      for (const a of [-1.0, -.5, 0, .5, 1.0]) k.at(Math.sin(a) * .86, 1.7, Math.cos(a) * .84 - .06, () => blade(k, [[0, 0, .1, .17, .14], [0, .75, .06, .2, .16], [0, 1.5, -.18, .13, .12], [0, 1.75, -.3, .05, .06]], { m: 'trim' }), [0, a, 0])
      k.at(0, 1.62, 1.08, () => ball(k, .26, { m: 'trim', n: 12 })); k.mirror(() => { k.at(.92, 1.1, .1, () => k.lathe([[0, -.1], [.36, -.05], [.4, .12], [.28, .3], [0, .32]], { axis: 'x', n: 14, m: 'trim', hi: [2] })); blade(k, [[.8, 1.3, .55, .16, .1], [.72, .6, .6, .13, .09], [.55, -.1, .55, .04, .04]], { m: 'trim', ref: [0, 0, 1] }) })
    })
  },
  pad(k) { k.at(.12, .02, 0, () => { ball(k, .74, { m: 'panel', n: 16 }); k.at(.12, -.62, 0, () => k.lathe([[.5, -.12], [.6, 0], [.5, .12]], { n: 16, m: 'trim' }), [0, 0, .2]) }) },
  upper(k, a) { stack(k, [[-a, .29, .32], [-a * .5, .36, .4], [.1, .38, .4]], { m: 'accent' }); stack(k, [[-a * .82, .38, .42], [-a * .8, .42, .46], [-a * .6, .44, .48], [-a * .57, .4, .44, 0, true]], { m: 'panel' }) },
  fore(k, b) { stack(k, [[-b, .22, .24], [-b * .4, .32, .34], [.05, .3, .32]], { m: 'accent' }); for (const y of [.94, .8, .66]) k.at(0, -b * y, 0, () => k.lathe([[.3, -.08], [.38, 0], [.3, .08]], { n: 12, m: 'trim' })) },
}
models['uaw.masari.queen-altea'] = { paint: { main: '#3f7a2c', panel: '#4e9434', trim: '#f2e6b8', frame: '#33452f', metal: '#8fa583', rubber: '#5a3d22', glow: '#fff6cf', accent: '#efbf98', ink: '#12150c', glass: '#b8433a' }, build: (rig, u) => trooper(rig, u, altea, { right: { at: [-.82, .82, 1.2], swing: .02, grip: { at: [0, 0, 0], bare: true, reach: .1, pole: [-1, -.4, -.5] } }, left: { at: [.82, .7, 1.05], swing: .02, grip: { at: [0, 0, 0], bare: true, reach: .1, pole: [1, -.4, -.5] } } }) }

// ---------------------------------------------------------------- Seer: a dancer in a golden bodice with antlers on her shoulders, a tall horn on her brow, loose green sleeves, and a long green skirt open over one leg in a golden boot
const seer = {
  bones: { scale: .3, hip: [.7, 5.2], a: 2.3, b: 2.25, h: .8, foot: [.72, -.35, .75], waist: 5.75, neck: 2.9, headZ: .12, shoulder: [1.42, 2.25, 0], arm: [1.75, 1.75], chest: .05, look: -.22, stride: 3.6, lift: .5, toe: 1.8 },
  thigh(k, a) { stack(k, [[-a - .05, .46, .5], [-a * .5, .62, .68, .04], [.1, .76, .82], [.6, .5, .55]], { m: 'accent' }) },
  shin(k, b) { stack(k, [[-b - .1, .36, .42, -.02], [-b * .6, .44, .52, -.06], [-.35, .56, .64, -.04], [-.1, .58, .64, 0, true]], { m: 'trim' }); front(k, 0, .75, .4, () => k.plate(both([[0, -.35], [.36, .5], [.4, 1.1], [.16, 1.9], [0, 2.1]]), .3, { m: 'trim', b: .1 }), .02); k.one(() => { for (const y of [-.9, -1.4]) k.at(0, y, .02, () => k.lathe([[.5, -.06], [.6, 0], [.5, .06]], { n: 14, m: 'metal' })) }) },
  boot(k, h) { k.loft([{ y: -h, p: both([[.26, -.6], [.36, -.2], [.38, .5], [.26, 1.2], [0, 1.6]]) }, { y: -h * .55, p: both([[.3, -.55], [.36, -.15], [.32, .4], [.2, .9], [0, 1.2]]) }, { y: .08, p: both([[.28, -.42], [.34, -.1], [.3, .2], [.16, .36], [0, .42]]), hi: true }], { m: 'trim', soft: true }) },
  pelvis(k) {
    stack(k, [[-.75, .7, .6], [-.35, 1.1, .82], [.1, 1.1, .8], [.4, .86, .62]], { m: 'accent', n: 18 }); 
    // the golden belt dips to a point in front
    const B = form([[0, .5, 0, .9, .68, .64], [0, .1, .02, 1.16, .88, .86], [0, -.6, .02, 1.3, .98, .98]]); cover(k, B, { u: [q => .55 - .1 * Math.cos((q - .5) * 6), q => 1.15 + .5 * Math.exp(-(((q - .5) * 7) ** 2))], v: [-PI + .01, PI - .01], h: .14, m: 'trim', na: 2, nb: 24, b: .05 }); k.at(0, -.3, 1.04, () => k.plate([[-.18, 0], [0, -.3], [.18, 0], [0, .42]], .12, { m: 'glow', b: .03 }), [PI / 2, 0, 0])
    // the skirt goes from the slit over her right leg around the left and the back
    const row = (y, w, z, a0, c, dip) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = lerp(a0, 4.75, t); return [Math.sin(a) * w + c, y - dip * Math.sin(PI * Math.min(1, t * 1.15 + .02)), Math.cos(a) * z + (i % 2 ? -.03 : .04) * w] })
    drape(k, [row(-.1, 1.36, 1.1, -.95, 0, 0), row(-1.4, 1.6, 1.36, -.55, .02, .05), row(-2.7, 1.9, 1.7, -.12, .08, .1), row(-3.7, 2.25, 2.05, .3, .15, .3), row(-4.3, 2.6, 2.4, .62, .22, .85)], { m: 'main', edge: 'trim', seg: 3 })
  },
  torso(k) {
    const S = form([[0, .1, 0, .84, .62, .6], [0, .8, .02, .76, .6, .55], [0, 1.6, .1, 1.08, .86, .7], [0, 2.2, .04, 1.26, .72, .72], [0, 2.65, -.04, .74, .46, .48], [0, 2.95, -.02, .4, .42, .42]], [1, 0, 0]); hide(k, S, { m: 'accent', n: 20 })
    // the bodice: gold over breasts and belly, bare at the waist
    cover(k, S, { u: [0, q => 2.9 - .5 * Math.sin(PI * q) ** 2], v: [q => PI - .42 - .75 * Math.max(0, q * 1.5 - .5) - .3 * Math.max(0, .35 - q) * 2, q => PI + .42 + .75 * Math.max(0, q * 1.5 - .5) + .3 * Math.max(0, .35 - q) * 2], h: .14, m: 'trim', na: 8, nb: 8, b: .05 }); k.mirror(() => k.at(.46, 1.72, .64, () => ball(k, .5, { m: 'trim', n: 14 }))); front(k, 0, 1.45, .96, () => k.plate(both([[0, -.5], [.16, 0], [.07, 1.1], [0, 1.4]]), .14, { m: 'metal', b: .04 }), .04)
    k.at(0, 3.02, .02, () => k.lathe([[.46, -.12], [.54, -.04], [.54, .08], [.46, .14]], { n: 16, m: 'trim' }))
    // the antlers: a beam from the breast over each shoulder, with three points
    k.mirror(() => { const h = (p, m = 'trim') => taper(k, p.map(([x, y, z, r]) => [x, y, z, r, r * .8]), { m, n: 8, seg: 4 }); h([[.25, 2.1, .9, .16], [.9, 2.45, .72, .26], [1.7, 2.75, .35, .3], [2.35, 3.2, .1, .26], [2.6, 4.1, -.05, .19], [2.45, 5.2, -.1, .02]]); h([[1.55, 2.7, .4, .24], [1.95, 3.3, .45, .2], [2.0, 4.1, .45, .14], [1.8, 4.8, .4, .02]]); h([[2.0, 2.95, .1, .24], [2.75, 3.15, -.35, .2], [3.1, 3.8, -.55, .15], [3.1, 4.7, -.6, .02]]) })
  },
  head(k) {
    face(k, { brow: 'rubber' })
    // black hair drawn back into a knot
    stack(k, [[.55, .7, .5, -.4], [1.0, .86, .68, -.3], [1.5, .86, .92, -.1], [1.85, .66, .74, -.12], [2.05, .3, .36, -.16]], { m: 'rubber', n: 18 }); k.at(0, 1.5, -1.0, () => ball(k, .42, { m: 'rubber', n: 12 })); k.mirror(() => { blade(k, [[.5, 1.75, .66, .2, .1], [.78, 1.3, .55, .22, .1], [.76, .75, .5, .1, .06]], { m: 'rubber', ref: [0, 0, 1] }); k.at(.82, .55, .12, () => k.lathe([[0, -.34], [.15, -.2], [.12, .1], [0, .16]], { n: 8, m: 'trim' })) })
    // the diadem and the horn that bows forward from it
    stack(k, [[1.42, .84, .98, .02], [1.5, .92, 1.06, .02], [1.72, .88, 1.02, 0], [1.78, .8, .92, 0, true]], { m: 'trim', n: 20 }); k.at(0, 1.62, 1.04, () => ball(k, .17, { m: 'glow', n: 10 }))
    blade(k, [[0, 1.72, .92, .24, .12], [0, 2.3, 1.0, .17, .13], [0, 3.1, .92, .12, .12], [0, 4.1, .55, .02, .03]], { m: 'trim' }); blade(k, [[0, 1.85, .5, .18, .12], [0, 2.15, -.1, .2, .12], [0, 1.9, -.8, .14, .1]], { m: 'trim' })
  },
  pad(k) { drape(k, [[-.1, .5, -.5], [.35, .3, -.55], [.62, -.4, -.58], [.6, -1.1, -.5]].map(([x, y, w]) => [-1, -.4, .4, 1].map(e => [x + .1, y, e * -w])), { m: 'main', seg: 2, th: .12 }) },
  upper(k, a) { stack(k, [[-a, .27, .3], [-a * .5, .34, .38], [.1, .36, .4]], { m: 'accent' }); stack(k, [[-a * .95, .46, .56, -.1], [-a * .75, .54, .62, -.08], [-a * .5, .42, .46, 0, true]], { m: 'main' }) },
  fore(k, b) { stack(k, [[-b, .2, .22], [-b * .4, .29, .32], [.05, .28, .3]], { m: 'accent' }); k.at(0, -b * .93, 0, () => k.lathe([[.24, -.1], [.32, 0], [.24, .1]], { n: 12, m: 'trim' }))
    // the loose sleeve, open below
    stack(k, [[-b * .8, .42, .6, -.2], [-b * .66, .5, .72, -.2], [-b * .3, .48, .58, -.1], [.1, .38, .42]], { m: 'main' }); stack(k, [[-b * .82, .4, .58, -.2], [-b * .82, .5, .68, -.2], [-b * .74, .52, .72, -.2]], { m: 'trim' }); k.at(0, -b * .83, -.2, () => stack(k, [[-.02, .4, .56], [.05, .4, .56]], { m: 'frame' })) },
  hand: k => palm(k, { s: .72, spread: .2, curl: .25 }),
}
models['uaw.masari.seer'] = { paint: { main: '#468a52', panel: '#5fa06c', trim: '#e2c25c', frame: '#2a4636', metal: '#b08a34', rubber: '#2a2024', glow: '#fff3a8', accent: '#dda077', ink: '#120f0c', glass: '#a8423a' }, build: (rig, u) => trooper(rig, u, seer, { right: pose([-2.35, 1.05, .3], [-3.0, 1.75, 1.75], { roll: 1.2, swing: .1, grip: { at: [0, 0, 0], back: [-.4, -1, 0], pole: [-.8, -1, -.4] } }), left: pose([2.4, .75, -.1], [3.2, -.35, 1.0], { swing: .12, grip: { at: [0, 0, 0], back: [.8, .6, 0], pole: [1, -.2, -.7] } }) }) }

// ---------------------------------------------------------------- Sky Lord: a dark green knight in gold-edged plates that hangs in the air between two shining wheels with fans of long feathers, a beaked helmet, and a cannon as long as its leg for a right arm
const lord = {
  bones: { scale: .74, hip: [.95, 5.2], a: 2.3, b: 2.4, h: 1.0, foot: [1.35, .5, -.7], waist: 5.6, neck: 3.1, headZ: .25, shoulder: [1.85, 2.5, 0], arm: [1.9, 1.9], chest: .1, look: -.12, stride: 5.6, lift: .6, toe: 2, fly: true, float: 2.6 },
  thigh(k, a) {
    stack(k, [[-a, .42, .48], [-a * .5, .6, .68], [.2, .7, .76]], { m: 'frame' }); front(k, .12, .35, .55, () => edged(k, both([[.45, -.4], [.66, .3], [.5, 1.2], [0, 1.95]]), .26, .13), -.02); outer(k, .52, .1, -.1, () => edged(k, [[-.5, -.4], [.4, -.55], [1.6, .05], [.5, .5], [-.4, .5]], .22, .12), .08)
  },
  shin(k, b) {
    k.at(0, 0, .1, () => { k.lathe([[0, -.6], [.42, -.58], [.5, -.4], [.5, .4], [.42, .58], [0, .6]], { axis: 'x', n: 14, m: 'metal' }); k.mirror(() => k.lathe([[.3, .54], [.24, .68], [0, .7]], { axis: 'x', n: 12, m: 'glow' })) })
    // a tall greave that rises to a point over the knee
    stack(k, [[-b, .5, .56], [-b * .6, .62, .74, -.1], [-.3, .5, .56]], { m: 'main', n: 12 }); front(k, 0, .95, .5, () => edged(k, both([[0, -.3], [.42, .5], [.58, 1.4], [.5, 2.5], [.2, 3.2], [0, 3.3]]), .3, .14), .04); k.mirror(() => outer(k, .52, -.25, -.15, () => edged(k, [[-.35, -.1], [.3, -.62], [1.9, -.45], [2.1, .3], [.4, .35]], .2, .12), .02)); front(k, 0, -.75, .86, () => k.plate(both([[.09, -.5], [.12, .5], [0, .8]]), .12, { m: 'glow', b: .03 }), .04)
  },
  boot(k, h) {
    k.at(0, 0, 0, () => ball(k, .42, { m: 'frame', n: 12 })); skin(k, [[[-.42, -h, -.85], [.42, -h, -.85], [.3, -.1, -.6], [-.3, -.1, -.6]], [[-.62, -h, .1], [.62, -h, .1], [.44, .25, .1], [-.44, .25, .1]], [[-.6, -h, .9], [.6, -h, .9], [.3, -h + .75, .8], [-.3, -h + .75, .8]], [[-.04, -h, 2.3], [.04, -h, 2.3], [.03, -h + .1, 2.28], [-.03, -h + .1, 2.28]]], { m: 'main', hi: [1, 3] })
    blade(k, [[0, .5, .35, .3, .1], [0, 0, .75, .28, .12], [0, -h + .62, 1.35, .16, .1], [0, -h + .12, 2.35, .03, .04]], { m: 'trim' })
  },
  pelvis(k) { stack(k, [[-.9, .4, .5], [-.4, .95, .75], [.2, .85, .66]], { m: 'frame' }); front(k, 0, .35, .66, () => edged(k, both([[.62, 0], [.5, .7], [0, 2.0]]), .28, .13), -.14); k.mirror(() => outer(k, .85, .3, 0, () => edged(k, [[-.2, -.6], [.8, -.5], [1.9, .1], [.8, .55], [-.2, .5]], .24, .13), .35)) },
  torso(k) {
    stack(k, [[0, .72, .6], [.7, .66, .56], [1.4, 1.0, .8], [2.3, 1.5, .95], [3.0, .8, .6]], { m: 'frame', n: 16 }); for (const [y, w] of [[.25, .74], [.6, .7], [.95, .76]]) k.at(0, y, .02, () => stack(k, [[-.12, w, w * .84], [.0, w + .1, w * .84 + .1], [.14, w, w * .84]], { m: 'main' }))
    // breast plates that cross like a folded cloth
    k.mirror(() => { front(k, .62, 2.35, .84, () => edged(k, [[-.55, -.55], [.95, -.75], [1.15, .1], [.45, .95], [-.5, 1.25]], .34, .14), -.16, .3); k.tube([[.12, .95, .95], [.6, 1.6, 1.18], [1.3, 2.5, .9], [1.5, 3.05, .2]], .13, { m: 'trim', step: 3 }) }); front(k, 0, 2.0, 1.16, () => { k.plate([[-.26, 0], [0, -.42], [.26, 0], [0, .62]], .2, { m: 'trim', b: .05 }); k.at(0, .14, 0, () => k.plate([[-.14, 0], [0, -.24], [.14, 0], [0, .38]], .14, { m: 'glow', b: .03 })) }, -.1)
    k.at(0, 3.05, 0, () => k.lathe([[.9, -.3], [.98, -.1], [.8, .3], [.6, .34]], { n: 14, m: 'main', hi: [1] }))
  },
  back(k) {
    k.mirror(() => {
      // the arm that holds a wing, and its wheel of light
      blade(k, [[.7, 2.4, -.8, .5, .3], [1.5, 3.3, -1.35, .55, .4], [2.5, 4.0, -1.5, .5, .4]], { m: 'main', cut: CUTS.bar })
      k.at(2.75, 4.1, -1.35, () => {
        k.at(0, 0, 0, () => { k.lathe([[0, -.75], [.4, -.75], [.95, -.6], [1.12, -.1], [1.05, .25], [.86, .36], [.7, .36]], { axis: 'z', n: 20, m: 'main', hi: [4] }); k.lathe([[1.08, -.05], [1.2, .02], [1.2, .2], [1.04, .27]], { axis: 'z', n: 20, m: 'trim' }); k.lathe([[.74, .3], [.66, .46], [.4, .46], [.36, .3]], { axis: 'z', n: 18, m: 'glow' }); k.lathe([[.4, .28], [.4, .54], [.26, .66], [0, .66]], { axis: 'z', n: 14, m: 'trim', hi: [2] }) })
        // feathers: long blades with slanted tips, gold on their front edge. Those above curl outward, the lowest is the broadest
        const quill = (a, l, w, c, z) => k.at(0, 0, z, () => {
          const F = blade(k, [[.7, 0, 0, w * .4, .13], [l * .3, c * .35, 0, w * .62, .15], [l * .58, c * .8, -.06, w * .95, .15], [l * .8, c * 1.1, -.12, w * 1.15, .13], [l * 1.04, c * 1.3 + w * 1.05, -.18, .02, .03]], { m: 'main', up: [0, 0, 1], cut: CUTS.lens, seg: 2, flat: true })
          for (const low of [false, true]) inlay(k, F, { u: [.3, 3.9], w: [.36, .98], side: .4, m: 'trim', h: .07, blunt: true, low }); inlay(k, F, { u: [1.1, 3.3], w: [-.62, .1], m: 'panel', h: .06 })
        }, [0, .5, a])
        quill(1.62, 3.4, .42, -.7, -.1); quill(1.12, 4.2, .46, -.6, -.3)
        quill(.55, 4.8, .44, .4, -.12); quill(.14, 5.3, .46, .4, -.32); quill(-.27, 5.7, .48, .35, -.5); quill(-.68, 6.2, .52, .3, -.2); quill(-1.1, 6.8, .74, .2, -.38)
      }, [0, -.1, 0])
    })
  },
  head(k) {
    // a closed helmet: a golden beak of a face, and a crest that sweeps up behind
    stack(k, [[-.3, .42, .46], [.5, .4, .44]], { m: 'frame' }); hide(k, form([[0, .15, .2, .4, .4, .4], [0, .7, .1, .72, .7, .74], [0, 1.4, 0, .76, .8, .8], [0, 2.0, -.15, .48, .5, .5], [0, 2.3, -.25, .06, .06, .06]]), { m: 'main', n: 16 })
    skin(k, [[[-.1, -.25, .85], [.1, -.25, .85], [.08, -.2, .4], [-.08, -.2, .4]], [[-.4, .5, .98], [.4, .5, .98], [.45, .5, .3], [-.45, .5, .3]], [[-.2, 1.0, 1.18], [.2, 1.0, 1.18], [.5, 1.05, .4], [-.5, 1.05, .4]], [[-.08, 1.95, .75], [.08, 1.95, .75], [.1, 1.95, .3], [-.1, 1.95, .3]]], { m: 'trim' }); k.mirror(() => { k.at(.46, 1.0, .74, () => k.box(.4, .15, .16, { m: 'glow', b: .03 }), [0, .75, .3]); blade(k, [[.66, .4, .3, .3, .12], [.86, 1.3, .1, .4, .13], [.8, 2.4, -.35, .28, .1], [.95, 3.3, -.75, .02, .03]], { m: 'main', ref: [0, 0, 1] }); blade(k, [[.72, .5, .62, .08, .1], [.9, 1.3, .5, .08, .1], [.84, 2.4, -.05, .07, .09], [.96, 3.3, -.7, .02, .03]], { m: 'trim', ref: [0, 0, 1] }) })
    blade(k, [[0, 1.75, .7, .15, .16], [0, 2.4, .25, .16, .3], [0, 3.0, -.4, .11, .26], [0, 3.5, -1.2, .02, .03]], { m: 'trim' })
  },
  pad(k) { const P = form([[-.5, .55, 0, .8, .2, .3], [.3, .6, 0, 1.1, .35, .4], [1.0, .1, 0, 1.0, .35, .4], [1.35, -.8, 0, .55, .2, .3]], [0, 0, -1]); hide(k, P, { m: 'main', n: 14 }); cover(k, P, { u: [2.3, q => 2.98 - .4 * Math.abs(q * 2 - 1)], v: [-1.4, 1.4], h: .14, m: 'trim', na: 2 }); taper(k, [[.5, .8, -.2, .24], [.95, 1.5, -.35, .18], [1.05, 2.3, -.7, .02]], { m: 'trim', n: 7 }) },
  upper(k, a) { stack(k, [[-a, .42, .46], [.1, .52, .56]], { m: 'frame' }) },
  fore(k, b) { stack(k, [[-b, .36, .4], [-b * .5, .56, .6], [0, .46, .5]], { m: 'main' }); outer(k, .44, .35, 0, () => edged(k, [[-.55, 0], [.2, -.5], [1.5, -.42], [1.8, 0], [1.5, .42], [.2, .5]], .22, .12), .02) },
  hand: k => palm(k, { m: 'metal', s: .98, spread: .18, curl: .55 }),
}
/** The cannon that is its right arm: a swollen sleeve with fins on its back, and a split barrel with light in it. The grip is at 0. */
const lance = k => {
  hide(k, form([[0, .1, -2.0, .55, .6, .6], [0, .15, -1.2, 1.0, 1.05, .95], [0, .05, .1, 1.08, 1.05, 1.0], [0, -.05, 1.3, .85, .8, .8], [0, -.1, 2.0, .7, .7, .7]]), { m: 'main', n: 16 })
  k.moving('recoil', [0, 0, 0], () => {
    for (const [z, w] of [[1.5, 1.0], [2.7, .92]]) k.at(0, -.05, z, () => k.loft([{ y: 0, p: rect(w * 1.75, w * 1.6, .5) }, { y: .18, p: rect(w * 1.85, w * 1.7, .5) }, { y: 1.0, p: rect(w * 1.6, w * 1.5, .45), hi: true }], { m: 'main' }), [PI / 2, 0, 0])
    k.at(0, -.05, 1.5, () => k.loft([{ y: 0, p: rect(1.9, 1.75, .5) }, { y: .16, p: rect(1.9, 1.75, .5) }], { m: 'trim' }), [PI / 2, 0, 0]); k.at(0, -.05, 2.7, () => k.loft([{ y: 0, p: rect(1.76, 1.62, .5) }, { y: .16, p: rect(1.76, 1.62, .5) }], { m: 'trim' }), [PI / 2, 0, 0])
    // the barrel: a long upper and lower half with light between them
    slice(k, [[3.4, .08], [6.6, .08], [6.9, .3], [6.2, .62], [3.4, .72]], 1.3, { m: 'main', b: .14 }); slice(k, [[3.4, -.18], [6.2, -.18], [6.5, -.34], [5.9, -.62], [3.4, -.78]], 1.2, { m: 'main', b: .14 }); k.at(0, -.05, 4.7, () => k.box(.95, .3, 2.7, { m: 'glow', b: .06 })); k.at(0, .7, 4.9, () => k.box(.4, .14, 2.4, { m: 'trim', b: .05 })); k.mirror(() => { k.at(.66, .34, 5.0, () => k.box(.1, .14, 2.6, { m: 'trim', b: .03 })); k.at(.6, -.42, 4.8, () => k.box(.1, .14, 2.2, { m: 'trim', b: .03 })) })
  })
  for (const [z, l] of [[-1.3, 1.0], [-.5, 1.3], [.4, 1.2], [1.2, .9]]) blade(k, [[0, .7, z, .14, .3], [0, 1.1 + l * .3, z - .3, .1, .24], [0, .95 + l * .85, z - .85, .02, .03]], { m: 'trim' }); k.mirror(() => k.at(1.02, .05, -.3, () => { k.lathe([[.46, -.1], [.5, .06], [.36, .16]], { axis: 'x', n: 14, m: 'trim', hi: [1] }); k.lathe([[.38, .1], [.2, .2], [0, .22]], { axis: 'x', n: 12, m: 'glow' }) }))
}
models['uaw.masari.sky-lord'] = { paint: { main: '#4d5f3c', panel: '#6f8650', trim: '#dcb850', frame: '#2c3427', metal: '#9a8a58', rubber: '#1c211a', glow: '#ffec7e', accent: '#fff6cc', ink: '#0d100a', glass: '#ffe26a' }, build: (rig, u) => trooper(rig, u, lord, { right: { at: [-2.95, .35, .9], rot: [.42, -.1, 0], draw: lance, grip: { at: [0, .1, -1.2], bare: true, reach: .3, pole: [-1, -.2, -.6] }, swing: .08, mouth: [[0, -.05, 6.9]] }, left: pose([2.6, .7, -.2], [2.95, -.95, .8], { grip: { at: [0, 0, 0], pole: [1, 0, -.6] } }) }) }
