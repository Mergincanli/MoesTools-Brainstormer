// The heavier foot of the Terrans and their machines on legs and wheels (StarCraft II).
import { rect, oval, both, scaled } from '../shape.js'
import { sec, hull, fin, skin, ball, dome } from '../forms.js'
import { hand, trooper, tyre, walk, wheels } from '../frames.js'
import { STEEL } from './sc2-terran.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, 0, 0])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .12, ...o })
const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))
/** Rings that stand on each other: [y, half width, half depth, z, worn]. */
const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 12), 1, 1, 0, z), hi })), { soft: true, ...o })
/** A block that lies along Z, its cross-section cut at the corners: w wide, h high, l long, from z = 0 on. */
const beam = (k, w, h, l, m = 'main', { c = .24, t = .9 } = {}) => { const p = s => rect(w * s, h * s, Math.min(w, h) * c); k.at(0, 0, 0, () => k.loft([{ y: 0, p: p(t) }, { y: l * .08, p: p(1) }, { y: l * .92, p: p(1) }, { y: l, p: p(t), hi: true }], { m }), [PI / 2, 0, 0]) }
/** An open pipe along Z. */
const pipe = (k, r, l, m = 'metal', n = 12) => { k.lathe([[r * .82, 0], [r * .82, l * .7], [r, l * .74], [r, l], [r * .66, l]], { axis: 'z', n, m, hi: [3] }); k.lathe([[r * .66, l], [r * .62, l * .8], [0, l * .8]], { axis: 'z', n, m: 'ink' }) }
const plan = both([[.9, -1.35], [1.15, -.8], [1.15, .5], [1.05, 1.45], [.6, 2.0]])

// ---------------------------------------------------------------- Marauder: nearly black and as wide as a door, a hump with stacks on its back, a tiny head sunk between two barrels, a launcher on each forearm
const heavy = {
  bones: { scale: .43, hip: [1.7, 4.0], a: 1.7, b: 1.7, h: .95, foot: [2.55, 1.0, -.8], waist: 4.45, neck: 2.75, headZ: 1.35, shoulder: [3.45, 3.0, -.1], arm: [2.2, 2.0], chest: 0, stride: 5, lift: .7 },
  thigh(k, a) { stack(k, [[-a - .1, .95, 1.0], [-a * .5, 1.2, 1.26], [.3, 1.1, 1.12]], { m: 'main', n: 8, soft: false }) },
  shin(k, b) {
    const r = (c, z = 0) => scaled(rect(2.5, 2.7, .6), c, c, 0, z)
    k.loft([{ y: -b - .3, p: r(1.12, .1) }, { y: -b * .5, p: r(1) }, { y: .1, p: r(.86) }, { y: .5, p: r(.7), hi: true }], { m: 'main' })
    front(k, 0, .35, 1.12, () => k.plate(both([[.55, -.4], [.8, .3], [.62, 1.3], [.3, 1.7]]), .42, { m: 'trim', b: .14 }), -.1)
  },
  boot(k, h) {
    k.loft([{ y: -h, p: scaled(plan, 1.12, 1.1) }, { y: -h + .32, p: scaled(plan, 1.14, 1.12) }], { m: 'rubber' })
    k.loft([{ y: -h + .3, p: scaled(plan, 1.06, 1.05) }, { y: -h + .8, p: scaled(plan, 1.0, .98) }, { y: .25, p: scaled(plan, .76, .5, 0, -.25), hi: true }], { m: 'main' })
    // the toes in the colour of the team
    k.loft([{ y: -h + .34, p: scaled(plan, 1.12, .5, 0, 1.15) }, { y: -h + .86, p: scaled(plan, 1.04, .46, 0, 1.12) }, { y: -h + 1.2, p: scaled(plan, .72, .26, 0, .95), hi: true }], { m: 'panel' })
  },
  pelvis(k) {
    k.loft([{ y: -1.2, p: rect(1.6, 1.8, .4) }, { y: -.3, p: rect(3.2, 2.6, .7) }, { y: .5, p: rect(3.4, 2.7, .7) }], { m: 'frame' })
    front(k, 0, .4, 1.35, () => { k.plate(both([[.9, 0], [.95, 1.5], [.5, 2.1]]), .42, { m: 'main', b: .12 }); k.at(0, .42, .4, () => k.plate(both([[.68, -.2], [.62, .5], [.3, .75]]), .14, { m: 'panel', b: .05 })) }, -.12)
  },
  torso(k) {
    const p = both([[1.9, -1.9], [2.8, -1.3], [3.0, 0], [2.5, 1.3], [1.3, 2.0], [0, 2.15]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .35, p: s(.6) }, { y: 1.1, p: s(.86, .08) }, { y: 2.1, p: s(1, .08) }, { y: 2.9, p: s(.96) }, { y: 3.3, p: s(.78, -.1), hi: true }], { m: 'main' })
    // the lip under the head, with a slot in it
    front(k, 0, 2.35, 1.95, () => { k.plate(both([[1.05, -.3], [1.2, .5], [.8, 1.25], [0, 1.45]]), .5, { m: 'frame', b: .16 }); k.at(0, .5, .35, () => k.box(1.1, .08, .2, { m: 'ink', b: 0 })) }, -.2)
    // two fat barrels lie over the chest beside the head, with three lit holes in each and hoops of light behind
    k.mirror(() => k.at(1.55, 2.75, .2, () => {
      k.lathe([[.55, -.6], [.86, 0], [.92, 1.4], [.8, 2.0], [.56, 2.25], [0, 2.3]], { axis: 'z', n: 14, m: 'main', soft: true })
      k.one(() => { for (let i = 0; i < 3; i++) k.at(Math.sin(i * PI * 2 / 3) * .27, Math.cos(i * PI * 2 / 3) * .27, 2.2, () => ball(k, .16, { m: 'glow', n: 8, rings: 5 })) })
      for (const z of [-.1, .3, .7]) k.lathe([[.86, z], [.97, z + .04], [.97, z + .18], [.86, z + .22]], { axis: 'z', n: 14, m: 'glow' })
    }, [.34, .14, 0]))
  },
  back(k) {
    // the hump with its ladder of slats, higher than the head, and two hexagon drums and two stacks beside it
    k.at(0, 0, -1.7, () => {
      block(k, 3.6, 3.3, 1.9, 'frame', { c: .4, y: .6 })
      slice(k, [[1.2, 2.8], [1.35, 4.6], [.75, 5.4], [-.6, 5.5], [-1.5, 4.6], [-1.6, 2.2]], 1.75, { m: 'main', b: .2 })
      k.at(0, 4.75, 1.22, () => k.one(() => { for (let i = 0; i < 5; i++) k.at(0, -.36 * i + .3, 0, () => k.box(.8, .2, .24, { m: 'trim', b: .04 })) }), [-.12, 0, 0])
      k.mirror(() => {
        k.at(2.05, 4.0, -.1, () => { k.lathe([[0, -.7], [1.1, -.7], [1.22, -.5], [1.22, .2], [1.0, .45], [.86, .45]], { n: 6, m: 'panel', hi: [2, 3] }); k.lathe([[.9, .44], [.9, .3], [0, .3]], { n: 6, m: 'ink' }); k.around(6, () => k.at(0, .38, .5, () => k.box(.16, .1, .56, { m: 'metal', b: 0 }))) }, [.22, 0, -.2])
        k.at(1.0, 5.0, -.8, () => k.lathe([[0, 0], [.4, 0], [.4, 1.3], [.54, 1.4], [.54, 2.0], [.36, 2.0], [.36, 1.6], [0, 1.6]], { n: 10, m: 'metal', hi: [4] }), [-.35, 0, -.55])
      })
    })
  },
  head(k) {
    k.at(0, .35, 0, () => {
      stack(k, [[-.5, .82, .9], [.1, .98, 1.06], [.6, .86, .96, -.05], [.95, .5, .6, -.1], [1.04, .28, .36, -.1, true]], { m: 'main' })
      slice(k, [[1.02, .3], [.9, .75], [.2, 1.2], [-.8, .9], [-.5, .5]], .4, { m: 'trim' })
      k.mirror(() => { k.at(.4, .08, .98, () => k.box(.52, .2, .2, { m: 'glow', b: .04 }), [0, .36, .2]); k.at(.95, .1, -.05, () => k.box(.24, .8, .8, { m: 'panel', b: .08 })) })
      k.at(0, .36, 1.02, () => k.box(1.3, .2, .24, { m: 'trim', b: .06 }), [.3, 0, 0])
      k.at(0, -.38, .95, () => k.box(.8, .5, .36, { m: 'frame', b: .1 }))
    })
  },
  pad(k, s) {
    // slabs like roofs; the left one is the larger
    const w = s > 0 ? 1.06 : .9
    k.at(.75, .2, 0, () => {
      const p = both([[1.3, -1.75], [1.75, -1.0], [1.75, .8], [1.2, 1.7]])
      k.loft([{ y: -1.3, p: scaled(p, .98, 1, .3) }, { y: -1.15, p: scaled(p, 1.06, 1.06, .3) }, { y: -.2, p: scaled(p, 1.05, 1.05, .2) }, { y: .75, p: scaled(p, .84, .86, 0) }, { y: 1.15, p: scaled(p, .5, .56, -.2) }, { y: 1.24, p: scaled(p, .4, .46, -.24), hi: true }], { m: 'main' })
      k.loft([{ y: -1.42, p: scaled(p, 1.02, 1.03, .3) }, { y: -1.12, p: scaled(p, 1.1, 1.1, .3) }, { y: -1.0, p: scaled(p, 1.06, 1.06, .3), hi: true }], { m: 'trim' })
      k.at(.95, .55, 0, () => k.plate(rect(.9, 1.9, .3), .12, { m: 'accent', b: .04 }), [0, 0, -.62])
    }, [0, 0, -.24], w)
  },
  upper(k, a) { stack(k, [[-a, .82, .86], [-a * .5, 1.02, 1.06], [.1, .9, .94]], { m: 'frame' }) },
  fore(k, b) { stack(k, [[-b, .78, .8], [-b * .4, .96, 1.0], [.1, .8, .84]], { m: 'frame' }) },
}
/** The forearm: a fat sleeve with a blue shield on its outer side, the launcher's mouth over the fist. */
const launcher = s => k => {
  k.at(0, .1, -2.1, () => beam(k, 2.0, 2.2, 3.2, 'main', { c: .3 }))
  k.at(s * 1.15, .15, -.6, () => { slice(k, [[-1.9, -.7], [-1.4, -1.3], [1.4, -1.3], [1.9, -.7], [1.9, .8], [1.4, 1.35], [-1.4, 1.35], [-1.9, .8]], .5, { m: 'main', b: .16 }); k.at(s * .26, 0, 0, () => slice(k, [[-1.4, -.8], [1.2, -.8], [1.2, .85], [-1.4, .85]], .16, { m: 'panel', b: .05 })); k.at(s * .36, 0, 1.35, () => k.box(.1, 1.5, .18, { m: 'glow', b: .02 })) })
  k.at(0, .62, 1.0, () => pipe(k, .66, 1.3, 'metal'))
  k.at(0, -.55, 1.45, () => { k.box(1.3, 1.1, 1.3, { m: 'frame', b: .22 }); k.one(() => { for (const x of [-.42, 0, .42]) k.at(x, -.1, .6, () => k.box(.36, .8, .5, { m: 'frame', b: .1 })) }) })
}
models['sc2.terran.marauder'] = { paint: { ...STEEL, main: '#535860', frame: '#2f3238', trim: '#7a808a', panel: '#2b58d2', metal: '#7d828a', glow: '#ff8a2a', accent: '#c9cfd8' }, build: (rig, u) => trooper(rig, u, heavy, {
  right: { at: [-4.5, .55, 1.75], rot: [.12, .1, 0], draw: launcher(-1), grip: { at: [0, .1, -1.9], bare: true }, mouth: [[0, .62, 2.3]], swing: .12 },
  left: { at: [4.6, .35, 1.3], rot: [.22, -.06, 0], draw: launcher(1), grip: { at: [0, .1, -1.9], bare: true }, mouth: [[0, .62, 2.3]], swing: .12 },
}) }

// ---------------------------------------------------------------- Reaper: a slim fighter in a gas mask who carries two engines wider than himself, and a pistol in each hand
const jumper = {
  bones: { scale: .36, hip: [1.0, 4.35], a: 1.85, b: 1.85, h: .85, foot: [1.45, 1.0, -.7], waist: 4.75, neck: 3.0, headZ: .35, shoulder: [2.15, 2.35, 0], arm: [1.95, 2.0], chest: .1, stride: 5.4, lift: .8 },
  thigh(k, a) { stack(k, [[-a + .05, .72, .78], [-a * .55, 1.02, 1.06], [.25, .92, .98]], { m: 'frame' }) },
  shin(k, b) {
    stack(k, [[-b, .62, .7], [-b * .55, .84, .92], [-.3, .8, .86]], { m: 'panel' })
    // two plates over the knee
    front(k, 0, .72, .7, () => { k.plate(both([[.5, -.1], [.92, .3], [.86, .95], [.4, 1.3]]), .34, { m: 'trim', b: .1 }); k.at(0, .2, .55, () => k.plate(both([[.36, 0], [.52, .3], [.3, .75]]), .26, { m: 'main', b: .08 })) }, -.06)
  },
  boot(k, h) {
    k.loft([{ y: -h, p: scaled(plan, .82, .92) }, { y: -h + .28, p: scaled(plan, .84, .94) }], { m: 'rubber' })
    k.loft([{ y: -h + .26, p: scaled(plan, .78, .88) }, { y: -h + .72, p: scaled(plan, .74, .82) }, { y: .3, p: scaled(plan, .54, .4, 0, -.2), hi: true }], { m: 'main' })
    k.loft([{ y: -h + .26, p: scaled(plan, .84, .42, 0, .98) }, { y: -h + .7, p: scaled(plan, .78, .38, 0, .95) }, { y: -h + .95, p: scaled(plan, .5, .22, 0, .8), hi: true }], { m: 'trim' })
  },
  pelvis(k) {
    stack(k, [[-.9, .95, .9], [-.2, 1.42, 1.15], [.4, 1.4, 1.12]], { m: 'frame' })
    k.lathe([[1.42, .1], [1.55, .16], [1.55, .52], [1.42, .58]], { n: 12, m: 'main' })
  },
  torso(k) {
    stack(k, [[.3, 1.3, 1.02], [1.0, 1.5, 1.2], [2.0, 1.9, 1.42], [2.7, 1.75, 1.3], [3.0, 1.2, 1.0, 0, true]], { m: 'main' })
    front(k, 0, 1.7, 1.12, () => { k.plate(both([[.95, -.2], [1.0, .5], [.5, 1.1], [0, 1.25]]), .3, { m: 'trim', b: .1 }); k.at(0, .31, .5, () => k.box(.08, .04, 1.1, { m: 'ink', b: 0 })) }, .06)
    // the padded collar around the mask, and the straps of the pack
    k.at(0, 2.75, .1, () => k.lathe([[1.1, -.35], [1.55, -.2], [1.66, .3], [1.45, .8], [1.05, .85]], { n: 16, m: 'panel', soft: true }), [.24, 0, 0])
    // the hoses from the mask to the pack
    k.mirror(() => k.one(() => { for (let i = 0; i < 6; i++) { const t = i / 5; k.at(.45 + t * 1.75, 2.35 - t * .85 + t * t * .2, 1.75 - t * t * .9, () => k.lathe([[.3, -.17], [.38, 0], [.3, .17]], { axis: 'z', n: 8, m: i % 2 ? 'metal' : 'trim' }), [.5, 1.0 + t * .4, 0]) } }))
  },
  back(k) {
    // the core of the pack stands over the head, with a grille of light and two short stacks
    k.at(0, 0, -2.0, () => {
      block(k, 3.4, 3.8, 1.7, 'frame', { c: .4, y: .5 })
      k.at(0, 3.7, .15, () => block(k, 3.6, 1.5, 2.1, 'panel', { c: .4 })); k.at(0, 4.35, 1.2, () => { k.box(1.2, .56, .2, { m: 'glow', b: .05 }); k.one(() => { for (const x of [-.4, 0, .4]) k.at(x, 0, .1, () => k.box(.12, .56, .1, { m: 'frame', b: 0 })) }) })
      k.mirror(() => {
        k.at(1.05, 5.15, .4, () => k.lathe([[0, 0], [.46, 0], [.5, .2], [.42, .6], [.3, .6], [.3, .4], [0, .4]], { n: 8, m: 'metal', hi: [3] }), [.4, 0, 0])
        // an engine at each side: a square cowl with a black top, a burning throat below, a blue fin outside
        k.at(3.7, 1.9, .15, () => {
          const p = rect(2.7, 3.0, .55)
          k.loft([{ y: 0, p: scaled(p, .74, .74) }, { y: .8, p }, { y: 2.6, p }, { y: 3.0, p: scaled(p, .9) }], { m: 'main' })
          k.loft([{ y: 2.95, p: scaled(p, .94) }, { y: 3.3, p: scaled(p, .9) }, { y: 3.55, p: scaled(p, .66), hi: true }], { m: 'frame' })
          k.at(0, 3.5, 0, () => k.plate(rect(.36, 1.5, .1), .12, { m: 'accent', b: .03 }), [0, .5, 0])
          k.at(0, 1.3, 1.46, () => k.box(1.6, .9, .16, { m: 'panel', b: .06 }))
          k.lathe([[.98, .1], [1.06, -.1], [.9, -.6], [.76, -.6], [.7, -.1], [0, -.1]], { n: 14, m: 'metal', hi: [2] })
          k.lathe([[.68, -.5], [.52, -1.5], [.2, -2.5], [0, -2.9]], { n: 10, m: 'glow', soft: true })
          k.at(1.42, 1.6, -.1, () => slice(k, [[-1.0, 1.0], [.9, 1.0], [1.0, -.4], [.3, -2.9], [-.4, -2.9], [-1.1, -.6]], .42, { m: 'panel', b: .12 }))
        }, [0, 0, -.06])
        k.at(1.95, 2.9, .1, () => k.box(1.2, 1.2, 1.2, { m: 'frame', b: .2 }))
      })
    })
  },
  head(k) {
    k.at(0, .55, .05, () => {
      stack(k, [[-.5, .7, .8], [.1, .98, 1.06], [.7, .94, 1.02, -.05], [1.15, .6, .7, -.12], [1.3, .26, .3, -.15, true]], { m: 'rubber' })
      k.mirror(() => k.at(.42, .2, .98, () => k.plate([[-.36, -.1], [.34, -.24], [.4, .1], [-.1, .28]], .16, { m: 'glow', b: .02 }), [PI / 2, .35, 0]))
      slice(k, [[1.05, .55], [.7, 1.15], [-.3, 1.45], [-1.0, .9], [-.3, 1.1], [.6, .75]], .34, { m: 'frame' })
      // the snout of the mask, with its holes
      k.at(0, -.42, .85, () => { k.lathe([[.68, 0], [.66, .3], [.42, .6], [0, .62]], { axis: 'z', n: 8, m: 'trim', hi: [2] }); k.one(() => { for (const [x, y] of [[0, .18], [.2, 0], [-.2, 0], [0, -.18]]) k.at(x, y, .56, () => k.lathe([[.08, 0], [.08, .1], [0, .1]], { axis: 'z', n: 6, m: 'ink' })) }) }, [.2, 0, 0])
    })
  },
  pad(k) { k.at(.3, .1, 0, () => { dome(k, 1.1, .95, { m: 'panel', n: 12 }); k.lathe([[1.02, -.35], [1.16, -.3], [1.16, .02], [1.06, .08]], { n: 12, m: 'main' }) }, [0, 0, -.35]) },
  upper(k, a) { stack(k, [[-a, .56, .6], [-a * .5, .72, .76], [.1, .68, .7]], { m: 'frame' }) },
  fore(k, b) { stack(k, [[-b + .1, .66, .7], [-b * .5, .84, .9], [-.1, .66, .7, 0, true]], { m: 'main', n: 8, soft: false }) },
}
/** The big pistol: a brick with two barrels, the grip at 0. */
const pistol = k => {
  slice(k, [[-.9, .3], [-.7, 1.15], [2.0, 1.15], [2.5, .8], [2.5, .05], [1.9, -.3], [.5, -.3], [-.5, .1]], 1.15, { m: 'trim', b: .18 })
  k.at(0, .62, 1.0, () => { k.box(1.22, .5, 1.5, { m: 'frame', b: .1 }) }); k.at(0, 1.18, .7, () => k.box(.5, .2, 1.5, { m: 'metal', b: .06 }))
  k.at(0, .72, 2.3, () => pipe(k, .36, .7, 'metal', 10)); k.at(0, .14, 2.3, () => pipe(k, .22, .5, 'metal', 8))
  k.at(0, -.45, -.05, () => k.box(.56, 1.3, .66, { m: 'rubber', b: .12 }), [.12, 0, 0]); k.at(0, -.5, 1.1, () => k.box(.5, .8, .6, { m: 'frame', b: .1 }))
}
models['sc2.terran.reaper'] = { paint: { ...STEEL, main: '#7f858d', frame: '#4c5058', trim: '#a9afb8', panel: '#2b5ad6', rubber: '#26282d', glow: '#ffb03a', accent: '#d5dae2' }, build: (rig, u) => trooper(rig, u, jumper, {
  right: { at: [-2.75, .55, 2.25], rot: [.06, .12, 0], draw: pistol, grip: [0, -.4, -.05], mouth: [[0, .72, 3.0]] }, left: { at: [2.85, .75, 1.95], rot: [.02, -.16, 0], draw: pistol, grip: [0, -.4, -.05], mouth: [[0, .72, 3.0]] },
}) }

// ---------------------------------------------------------------- Ghost: a lean figure in a pale suit, dark breastplate and boots, blue eyes in a mask, and a rifle longer than he is tall
const sniper = {
  bones: { scale: .325, hip: [.95, 4.55], a: 2.0, b: 2.0, h: .8, foot: [1.5, 1.2, -.9], waist: 4.95, neck: 3.1, headZ: .1, shoulder: [2.05, 2.55, 0], arm: [2.2, 2.3], chest: .42, stride: 5.6, lift: .8 },
  thigh(k, a) { stack(k, [[-a, .66, .72], [-a * .5, .98, 1.04], [.2, .92, .96]], { m: 'accent' }); k.at(.74, -a * .45, 0, () => k.box(.4, 1.4, .7, { m: 'panel', b: .12 }), [0, 0, .08]) },
  shin(k, b) {
    // tall boots with a wide cuff and studs
    stack(k, [[-b, .72, .8], [-b * .5, .86, .94], [-.2, 1.0, 1.06], [.15, 1.1, 1.14], [.3, .98, 1.02, 0, true]], { m: 'main', n: 10 })
    front(k, 0, .35, .82, () => { k.plate(both([[.4, -.2], [.66, .2], [.5, 1.0], [0, 1.35]]), .3, { m: 'trim', b: .1 }) }, -.05)
    k.lathe([[.86, -b * .72], [.96, -b * .7], [.94, -b * .52], [.84, -b * .5]], { n: 10, m: 'frame' })
  },
  boot(k, h) { k.loft([{ y: -h, p: scaled(plan, .76, .94) }, { y: -h + .28, p: scaled(plan, .78, .96) }], { m: 'rubber' }); k.loft([{ y: -h + .26, p: scaled(plan, .72, .9) }, { y: -h + .66, p: scaled(plan, .7, .82) }, { y: .25, p: scaled(plan, .56, .4, 0, -.2), hi: true }], { m: 'main' }) },
  pelvis(k) {
    stack(k, [[-1.0, .8, .78], [-.3, 1.28, 1.0], [.4, 1.2, .94]], { m: 'accent' })
    k.lathe([[1.24, .05], [1.38, .1], [1.38, .5], [1.24, .56]], { n: 12, m: 'main' }); k.at(0, .3, 1.02, () => k.box(.7, .5, .3, { m: 'frame', b: .08 })); k.mirror(() => k.at(1.3, .05, .35, () => k.box(.4, .8, .7, { m: 'main', b: .1 })))
    front(k, 0, -.05, .85, () => k.plate(both([[.5, 0], [.4, .6], [.16, .95]]), .24, { m: 'main', b: .08 }))
  },
  torso(k) {
    stack(k, [[.2, 1.14, .9], [1.0, 1.3, 1.0], [1.9, 1.78, 1.25], [2.7, 1.7, 1.15], [3.05, 1.0, .9]], { m: 'accent' })
    // the breastplate, cut away under the ribs
    front(k, 0, 2.95, 1.0, () => { const p = both([[1.0, -.05], [1.72, .3], [1.6, 1.05], [.9, 1.5], [.3, 1.35], [0, 1.42]]); k.plate(p, .42, { m: 'frame', b: .14 }); k.at(0, .42, .5, () => k.plate(both([[.18, -.2], [.34, .1], [0, .45]]), .08, { m: 'accent', b: 0 })) }, .02)
    k.mirror(() => k.at(1.15, 1.05, .75, () => k.box(.5, 1.1, .5, { m: 'panel', b: .12 }), [0, .5, .1])); k.at(0, 2.9, 0, () => k.lathe([[.95, -.1], [1.12, 0], [1.0, .42], [.8, .46]], { n: 12, m: 'frame' }))
  },
  back(k) {
    k.at(0, 1.2, -1.35, () => { block(k, 1.9, 1.9, .9, 'frame', { c: .24 }); k.mirror(() => k.at(.95, .3, -.2, () => k.lathe([[0, 0], [.34, 0], [.4, .1], [.4, 1.2], [0, 1.4]], { n: 10, m: 'main' }))) })
    // the ribbed hose hangs in a loop
    const at = i => { const a = -.7 + i / 11 * 4.1; return [1.3 + Math.sin(a) * 1.35, .9 - Math.cos(a) * 1.55, -1.45] }
    k.tube(Array.from({ length: 12 }, (_, i) => at(i)), .22, { m: 'frame', step: 2 }); k.one(() => { for (let i = 1; i < 11; i++) { const p = at(i), q = at(i + .1); k.at(...p, () => k.lathe([[.24, -.12], [.33, -.06], [.33, .06], [.24, .12]], { axis: 'x', n: 8, m: 'metal' }), [0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])]) } })
  },
  head(k) {
    k.at(0, .75, 0, () => {
      stack(k, [[-.75, .62, .72], [-.1, .98, 1.08], [.6, 1.06, 1.16, -.05], [1.15, .82, .92, -.1], [1.45, .36, .42, -.14, true]], { m: 'panel' })
      // the pale stripe over the crown, the dark mask, two lenses that shine
      slice(k, [[1.2, .5], [.85, 1.15], [0, 1.62], [-.95, 1.2], [-1.2, .3], [-.7, .8], [0, 1.2], [.7, .8]], .62, { m: 'accent' })
      front(k, 0, .35, .9, () => k.plate(both([[.86, -.05], [.8, .5], [.4, 1.15], [0, 1.25]]), .32, { m: 'frame', b: .12 }), .1)
      k.mirror(() => { k.at(.38, .1, 1.14, () => k.lathe([[.32, 0], [.32, .16], [.24, .24], [0, .26]], { axis: 'z', n: 10, m: 'glow' }), [0, .22, 0]); k.at(1.02, 0, -.05, () => k.lathe([[.42, 0], [.42, .16], [.3, .26], [0, .26]], { axis: 'x', n: 10, m: 'frame' })) })
      k.at(0, -.55, 1.12, () => k.lathe([[.34, 0], [.34, .24], [.22, .34], [0, .34]], { axis: 'z', n: 8, m: 'main', hi: [1] }), [.25, 0, 0])
    })
  },
  pad(k) { k.at(.25, .12, 0, () => { dome(k, 1.05, .8, { m: 'panel', n: 12 }); k.lathe([[.96, -.4], [1.12, -.32], [1.12, .02], [1.0, .08]], { n: 12, m: 'frame' }) }, [0, 0, -.4]) },
  upper(k, a) { stack(k, [[-a, .54, .58], [-a * .45, .78, .82], [.1, .72, .74]], { m: 'accent' }) },
  fore(k, b) { stack(k, [[-b + .1, .5, .54], [-b * .6, .74, .8], [-b * .15, .82, .86], [0, .7, .72, 0, true]], { m: 'frame', n: 10 }) },
}
/** The long rifle: a slim body with a scope, and a silencer like a club. */
const longRifle = k => {
  slice(k, [[-3.0, .4], [-2.2, .5], [1.6, .52], [2.2, .3], [2.2, -.2], [.8, -.34], [-.5, -.3], [-2.0, -.3], [-3.1, -.75]], .72, { m: 'main' })
  k.at(0, .1, 2.0, () => { k.box(.86, .8, 1.2, { m: 'panel', b: .14 }); k.at(0, 0, .55, () => k.rod(.24, 3.0, { m: 'metal' })) })
  k.at(0, .1, 5.0, () => k.lathe([[.26, 0], [.5, .15], [.52, 2.9], [.4, 3.1], [.26, 3.1], [.26, 2.7], [0, 2.7]], { axis: 'z', n: 10, m: 'main', hi: [1, 3] })); k.at(0, .1, 5.5, () => k.lathe([[.5, 0], [.58, .04], [.58, .3], [.5, .34]], { axis: 'z', n: 10, m: 'panel' }))
  k.at(0, 1.05, -.1, () => { k.lathe([[0, -1.1], [.34, -1.1], [.38, -.6], [.26, -.3], [.26, .5], [.42, .9], [.42, 1.3], [0, 1.3]], { axis: 'z', n: 10, m: 'frame', hi: [6] }); k.at(0, 0, 1.3, () => k.lathe([[.34, 0], [0, .06]], { axis: 'z', n: 10, m: 'glow' })) }); k.at(0, .7, 0, () => k.box(.3, .4, .8, { m: 'metal', b: .06 }))
  k.at(0, -.7, .95, () => k.box(.46, 1.1, .7, { m: 'frame', b: .1 }), [.16, 0, 0]); k.at(0, -.45, -.1, () => k.box(.42, 1.1, .5, { m: 'rubber', b: .1 }))
}
models['sc2.terran.ghost'] = { paint: { ...STEEL, main: '#5c6880', frame: '#30353f', trim: '#8996ad', panel: '#2c4fb8', metal: '#7e8896', glow: '#45c8ff', accent: '#dfe9f2', rubber: '#23262c' }, build: (rig, u) => trooper(rig, u, sniper, { two: { at: [-1.3, 1.15, 1.75], rot: [-.06, .26, 0], draw: longRifle, grip: [0, -.5, -.1], grip2: [0, -.3, 2.4], mouth: [[0, .1, 8.1]] } }) }

// ---------------------------------------------------------------- Widow Mine: a barrel with a burning canister in its top, two tall aerials, blue plates hung around it, on four thin legs that end in high blades
models['sc2.terran.widow-mine'] = { paint: { ...STEEL, main: '#868a8c', frame: '#4a4c50', trim: '#b9bcba', panel: '#2b5ad8', metal: '#a2a5a4', glow: '#ff9d3c', accent: '#e8b83a', glass: '#fff0b4' }, build(rig) {
  const make = {
    hip(k) { ball(k, .5, { m: 'frame', n: 12, rings: 7 }) },
    thigh(k, a) { k.loft([{ y: -a, p: rect(.44, .5, .1) }, { y: -.1, p: rect(.56, .64, .12) }], { m: 'main' }) },
    knee(k) { k.lathe([[0, -.42], [.46, -.42], [.52, -.34], [.52, .34], [.46, .42], [0, .42]], { axis: 'x', n: 14, m: 'trim', hi: [1, 3] }); k.mirror(() => k.at(.42, 0, 0, () => k.lathe([[.26, 0], [.26, .08], [0, .08]], { axis: 'x', n: 10, m: 'glow' }))) },
    shin(k, b) { k.loft([{ y: -b, p: rect(.42, .46, .1) }, { y: -.1, p: rect(.5, .54, .1) }], { m: 'main' }) },
    foot(k, h) {
      // the joint, and a bowed blade taller than the leg itself
      k.lathe([[0, -.44], [.5, -.44], [.56, -.36], [.56, .36], [.5, .44], [0, .44]], { axis: 'x', n: 14, m: 'trim', hi: [1, 3] }); k.mirror(() => k.at(.44, 0, 0, () => k.lathe([[.28, 0], [.28, .08], [0, .08]], { axis: 'x', n: 10, m: 'glow' })))
      slice(k, [[.5, 1.9], [1.05, .9], [1.15, -.7], [.95, -h + .5], [.5, -h], [0, -h], [.35, -h + 1.5], [.5, .2], [.1, 1.7]], 1.35, { m: 'main', b: .16 })
      const out = [[.45, 1.75], [1.02, .85], [1.12, -.75], [1.02, -h + 1.2]]
      skin(k, out.map(([z, y]) => [[-.5, y, z + .02], [.5, y, z + .02], [.5, y + .05, z + .2], [-.5, y + .05, z + .2]]), { m: 'panel' })
      k.at(0, .35, 1.2, () => k.box(.36, .12, .16, { m: 'accent', b: .02 }))
    },
  }
  const legs = []; for (const s of [1, -1]) for (const [z, fz, at] of [[1, 3.3, 0], [-1, -3.3, .5]]) legs.push({ s, hip: [s * 1.35, 3.35, z * 1.35], foot: [s * 3.6, fz], a: 1.75, b: 1.7, h: 2.1, at: (at + (s > 0 ? 0 : .5)) % 1 })
  const root = walk(rig, null, { make, legs, rams: false, stride: 3.2, duty: .6, lift: .7, bob: .08 })
  rig.add('body', root, k => k.at(0, .3, 0, () => {
    // the barrel, narrow below, with an eight-sided collar
    k.loft([{ y: 1.9, p: oval(.9, .9, 8, PI / 8) }, { y: 2.7, p: oval(1.55, 1.55, 8, PI / 8) }, { y: 5.0, p: oval(1.8, 1.8, 8, PI / 8) }, { y: 5.5, p: oval(1.5, 1.5, 8, PI / 8) }], { m: 'frame' })
    k.loft([{ y: 5.3, p: oval(1.5, 1.5, 8, PI / 8) }, { y: 5.6, p: oval(2.2, 2.2, 8, PI / 8) }, { y: 6.0, p: oval(2.15, 2.15, 8, PI / 8) }, { y: 6.25, p: oval(1.7, 1.7, 8, PI / 8), hi: true }], { m: 'main' }); k.loft([{ y: 5.62, p: oval(2.26, 2.26, 8, PI / 8) }, { y: 5.86, p: oval(2.26, 2.26, 8, PI / 8) }], { m: 'panel' })
    // the canister
    k.lathe([[1.25, 6.1], [1.25, 6.45], [1.05, 6.5]], { n: 16, m: 'trim', hi: [1] }); k.lathe([[1.12, 6.4], [1.12, 7.8]], { n: 18, m: 'glass' }); k.lathe([[1.12, 7.75], [1.28, 7.8], [1.28, 8.15], [1.0, 8.4], [0, 8.4]], { n: 16, m: 'main', hi: [2] }); k.at(0, 8.36, 0, () => dome(k, .72, .4, { m: 'glow', n: 14 })); k.lathe([[.5, 8.62], [.56, 8.7], [.3, 8.8], [0, 8.8]], { n: 12, m: 'trim' })
    // the plates that hang around it
    for (const a of [.9, -.9, PI - .7, PI + .7]) k.at(0, 0, 0, () => k.at(0, 5.6, 1.95, () => { front(k, 0, 0, 0, () => { k.plate(both([[.95, 0], [1.05, 1.5], [.62, 2.35], [0, 2.75]]), .34, { m: 'main', b: .1 }); k.at(0, .3, .12, () => k.plate(both([[.78, 0], [.86, 1.3], [.5, 1.95], [0, 2.25]]), .16, { m: 'panel', b: .05 })); k.at(0, .46, .5, () => k.plate([[-.2, -.1], [.2, -.1], [0, .2]], .05, { m: 'accent', b: 0 })) }, -.34) }), [0, a, 0])
    // the front: a lit slat, a square hatch with a cross, the round eye below
    k.at(0, 5.0, 1.95, () => { k.box(1.15, 1.2, .5, { m: 'main', b: .1 }); k.at(0, 0, .2, () => k.box(.74, 1.0, .2, { m: 'glow', b: .02 })); k.at(0, -.1, .3, () => k.box(.34, .6, .1, { m: 'trim', b: .02 })) }, [-.16, 0, 0])
    k.at(0, 3.75, 2.15, () => { k.box(1.85, 1.6, .7, { m: 'trim', b: .14 }); k.at(0, 0, .35, () => { for (const t of [PI / 4, -PI / 4]) k.at(0, 0, 0, () => k.box(.22, 1.5, .1, { m: 'ink', b: 0 }), [0, 0, t]) }) }, [-.06, 0, 0])
    k.at(0, 2.4, 1.45, () => { k.lathe([[1.1, -.4], [1.16, .5], [1.0, .74], [.76, .74], [.7, .5], [0, .5]], { axis: 'z', n: 18, m: 'main', hi: [1, 2] }); k.at(0, 0, .5, () => k.lathe([[.7, 0], [.5, .18], [0, .28]], { axis: 'z', n: 16, m: 'glow', soft: true })) }, [.2, 0, 0])
    // a drum at each side with a yellow ring, and the aerials
    k.mirror(() => {
      k.at(1.6, 4.3, 0, () => { k.lathe([[.95, 0], [1.05, .3], [1.0, .75], [.8, .95], [.6, .95], [.56, .8], [0, .8]], { axis: 'x', n: 16, m: 'main', hi: [3] }); k.lathe([[1.06, .3], [1.14, .34], [1.12, .7], [1.0, .74]], { axis: 'x', n: 16, m: 'accent' }); k.at(.8, 0, 0, () => k.lathe([[.5, 0], [.5, .06], [0, .1]], { axis: 'x', n: 14, m: 'glow' })) })
      k.at(1.75, 5.7, -.75, () => { k.box(.7, .8, .8, { m: 'frame', b: .12 }); slice(k, [[.38, 0], [.26, 4.0], [.08, 4.5], [-.2, 4.5], [-.36, 3.9], [-.5, 0]], .5, { m: 'panel', b: .1 }); k.at(0, .75, .34, () => k.box(.24, .8, .2, { m: 'glow', b: .03 })); k.at(0, 4.15, -.04, () => k.box(.56, .7, .62, { m: 'trim', b: .08 })) }, [-.05, 0, -.17])
    })
  }))
  rig.main = { group: root, move: {}, mouth: [[0, 9, 0]] }; rig.sockets = {}
} }

// ---------------------------------------------------------------- Cyclone: a tall hooded cockpit between two blue missile boxes, over four big wheels in armoured arms
models['sc2.terran.cyclone'] = { paint: { ...STEEL, main: '#5c5f63', frame: '#37393d', trim: '#93969a', panel: '#2a53c6', metal: '#a4a39c', rubber: '#24262a', glass: '#f0bb3c', glow: '#ff5a3c' }, build(rig) {
  const at = [[2.9, 3.35, 2.0, 2.0], [2.8, -3.5, 1.9, 1.9]]
  wheels(rig, { at, look(k, r, w) {
    tyre(k, r, w, { blocks: 0 })
    k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; for (const s of [-1, 1]) k.at(s * w * .24, Math.cos(a + s * .13) * r, Math.sin(a + s * .13) * r, () => k.box(w * .44, .24, r * .4, { m: 'rubber', b: .05 }), [a + s * .13, 0, 0]) } })
    k.mirror(() => k.lathe([[r * .64, w * .36], [r * .62, w * .52], [r * .5, w * .56], [r * .42, w * .4], [r * .3, w * .42], [r * .26, w * .54], [0, w * .56]], { axis: 'x', n: 18, m: 'metal', hi: [1] }))
  } })
  rig.add('body', null, k => {
    // the low frame, and an arm with a mud guard over each wheel
    k.loft([{ y: 1.1, p: rect(2.6, 6.4, .5) }, { y: 1.6, p: rect(3.3, 7.4, .6) }, { y: 2.7, p: rect(3.2, 7.0, .6) }, { y: 3.0, p: rect(2.6, 6.2, .5), hi: true }], { m: 'frame' })
    k.mirror(() => at.forEach(([x, z, r], i) => {
      const f = i ? -1 : 1
      k.at(x - .1, 0, z, () => {
        slice(k, (q => f > 0 ? q : q.map(([a, b]) => [-a, b]).reverse())([[-r * .95, r + .5], [-r * .55, r * 2 + .1], [r * .55, r * 2 + .1], [r * .9, r * 1.72], [r * 1.12, r * 1.86], [r * .8, r * 2 + .72], [-r * .8, r * 2 + .72], [-r * 1.2, r + .75]]), 2.0, { m: 'main', b: .18 })
        k.at(.1, r * 2 + .68, 0, () => { k.plate(rect(1.5, r * 1.25, .3), .22, { m: 'panel', b: .08 }) }); k.at(.1, r * 2.08, f * r * 1.02, () => k.plate(rect(1.5, r * .42, .15), .16, { m: 'panel', b: .05 }), [f * .92, 0, 0])
      })
      // the blue shield that covers the outer face of the wheel
      k.at(x + 1.28, r + .25, z, () => { slice(k, [[-r * .62, -r * .5], [r * .3, -r * .72], [r * .86, -r * .1], [r * .74, r * .7], [r * .3, r * 1.16], [-r * .5, r * 1.16], [-r * .9, r * .5]].map(([a, b]) => [a * f * .86, b * .88]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])), .34, { m: 'panel', b: .1 }); k.at(.17, 0, 0, () => { k.lathe([[.62, 0], [.56, .12], [.34, .16], [0, .16]], { axis: 'x', n: 14, m: 'trim' }); for (const [y, q] of [[1.2, -.4], [1.2, .4]]) k.at(0, y, q, () => k.box(.1, .5, .2, { m: 'frame', b: .02 })) }) })
      k.at(x - 1.5, r + .9, z * .82, () => k.box(1.5, 1.1, 1.6, { m: 'main', b: .2 }))
    }))
    // struts with lamps in front of the cockpit
    k.mirror(() => k.at(1.0, 2.4, 3.5, () => { block(k, 1.1, 1.5, 1.2, 'trim', { c: .22, y: -.7 }); k.at(0, .5, .6, () => k.box(.6, .2, .14, { m: 'accent', b: .03 })) }, [.12, 0, 0]))
    k.at(0, 2.9, -3.4, () => block(k, 2.8, 1.2, 2.2, 'main', { c: .4 }))
  })
  const tur = rig.node(null, [0, 3.1, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.5, -.1], [1.5, .3], [1.2, .5], [1.1, 1.0], [0, 1.0]], { n: 16, m: 'frame', hi: [1] })
    // the hood of the cockpit, an egg on its end; the gold window runs down its front
    const r = (z, w, y0, y1) => both([[w * .5, y1], [w * .92, y1 - (y1 - y0) * .22], [w, y0 + (y1 - y0) * .5], [w * .78, y0 + .2], [w * .4, y0]]).map(([x, y]) => [x, y, z])
    skin(k, [r(-2.4, .9, 1.6, 4.4), r(-1.5, 1.45, 1.0, 5.4), r(.2, 1.5, .8, 5.7), r(1.3, 1.25, .9, 5.1), r(2.1, .8, 1.2, 3.7)], { m: 'main' })
    // a blue arch on each side of the glass
    k.mirror(() => k.at(.74, 0, 0, () => slice(k, [[2.35, 1.4], [2.5, 2.6], [2.0, 4.6], [.9, 5.85], [-1.2, 6.1], [-1.2, 5.6], [.6, 5.3], [1.6, 4.2], [2.0, 2.6], [1.9, 1.5]], .46, { m: 'panel', b: .12 })))
    skin(k, [[2.32, 2.0], [2.42, 2.9], [1.98, 4.4], [1.1, 5.4]].map(([z, y]) => [[-.52, y, z - .5], [-.52, y, z], [.52, y, z], [.52, y, z - .5]]), { m: 'glass' }); k.at(0, 3.45, 2.3, () => k.box(1.05, .16, .16, { m: 'panel', b: .03 }), [-.25, 0, 0])
    k.at(0, 1.35, 2.1, () => block(k, 1.7, .9, 1.0, 'panel', { c: .3, y: -.4 })); k.at(1.05, 2.3, 1.75, () => ball(k, .22, { m: 'glow', n: 10, rings: 6 }))
    k.at(0, 5.75, -.6, () => { block(k, 1.0, .6, 1.8, 'trim', { c: .2 }) })
    // the arms to the boxes, the aerial
    k.mirror(() => { k.at(1.9, 3.3, -.3, () => k.box(1.6, 1.4, 2.0, { m: 'frame', b: .2 })); k.at(1.45, 5.2, -1.4, () => { block(k, 1.0, 1.1, 1.8, 'main', { c: .2 }); k.at(0, 1.2, .4, () => k.box(.6, .2, .4, { m: 'glow', b: .04 })) }) })
    k.at(1.2, 5.9, -1.9, () => { k.loft([{ y: 0, p: rect(.44, .44, .1) }, { y: 3.4, p: rect(.24, .24, .05) }], { m: 'panel' }); k.at(0, 3.3, 0, () => k.box(.3, .3, .3, { m: 'trim', b: .05 })) })
  })
  const holes = []; for (const c of [-1, 1]) for (let i = 0; i < 5; i++) holes.push([c * .37, (i - 2) * .66 + c * .15])
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 3.3, 0], () => k.mirror(() => k.at(3.35, 3.5, -.1, () => {
    const oct = (w, h, c = .3) => { const e = Math.min(w, h) * c * 1.5; return [[-w / 2 + e, -h / 2], [w / 2 - e, -h / 2], [w / 2, -h / 2 + e], [w / 2, h / 2 - e], [w / 2 - e, h / 2], [-w / 2 + e, h / 2], [-w / 2, h / 2 - e], [-w / 2, -h / 2 + e]] }
    // lofted along Z, front plate pale with ten tubes
    k.at(0, 0, -1.9, () => { k.loft([{ y: 0, p: oct(1.8, 3.8) }, { y: .3, p: oct(2.2, 4.4) }, { y: 3.3, p: oct(2.3, 4.8) }, { y: 3.7, p: oct(2.2, 4.7), hi: true }], { m: 'panel' }); k.at(0, 3.62, 0, () => k.loft([{ y: 0, p: oct(1.7, 4.2) }, { y: .18, p: oct(1.66, 4.14) }], { m: 'metal' })) }, [PI / 2, 0, 0])
    k.one(() => { for (const [x, y] of holes) k.at(x, y, 1.86, () => k.lathe([[.23, 0], [.23, .06], [0, .06]], { axis: 'z', n: 10, m: 'ink' })) })
    k.at(1.13, 0, -.3, () => { for (const y of [-1.0, 0, 1.0]) k.at(0, y, 1.2, () => k.box(.12, .34, .5, { m: 'frame', b: .03 })) })
    k.at(0, 2.2, -.5, () => block(k, 1.5, .7, 2.4, 'main', { c: .25 })); k.at(0, .3, -2.2, () => k.box(1.5, 2.6, .8, { m: 'main', b: .2 }))
  }, [0, 0, -.05]))))
  rig.main = { ...gun, mouth: [[3.6, 4, 2], [-3.6, 4, 2], [2.9, 3, 2], [-2.9, 3, 2]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Thor: a hill of armour with a small gold cockpit low in its chest, twin cannons for arms, and four great barrels on its back
models['sc2.terran.thor'] = { paint: { ...STEEL, main: '#83868a', frame: '#45474c', trim: '#abaeb0', panel: '#2b57cf', metal: '#5b5a58', glass: '#d9a24a', glow: '#ff9d2e' }, build(rig) {
  const make = {
    hip(k) { k.lathe([[0, -1.0], [1.15, -1.0], [1.3, -.8], [1.3, .8], [1.15, 1.0], [0, 1.0]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] }); k.at(.95, 0, 0, () => k.lathe([[.7, 0], [.7, .2], [.5, .32], [0, .32]], { axis: 'x', n: 14, m: 'main' })) },
    thigh(k, a) { k.loft([{ y: -a, p: rect(1.3, 1.5, .3) }, { y: .2, p: rect(1.7, 2.0, .4) }], { m: 'frame' }); slice(k, [[1.1, .5], [1.35, -a * .4], [.9, -a + .3], [-.8, -a + .4], [-1.0, -.2], [-.3, .7]], 1.95, { m: 'main', b: .2 }) },
    knee(k) { k.lathe([[0, -1.0], [.8, -1.0], [.92, -.86], [.92, .86], [.8, 1.0], [0, 1.0]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }) },
    shin(k, b) {
      const p = c => rect(2.0 * c, 2.2 * c, .45)
      k.loft([{ y: -b - .1, p: p(1.05) }, { y: -b * .55, p: p(1.12) }, { y: -.7, p: p(.96) }, { y: -.2, p: p(.7), hi: true }], { m: 'main' })
      front(k, 0, -.5, 1.0, () => { k.plate(both([[.72, -.4], [.95, .3], [.8, 1.7], [.4, 2.1]]), .36, { m: 'trim', b: .12 }); k.at(0, .34, .75, () => { k.plate(rect(1.15, 1.1, .2), .14, { m: 'panel', b: .05 }); k.one(() => { for (const x of [-.18, .18]) k.at(x, .15, 0, () => k.box(.1, .04, .5, { m: 'ink', b: 0 })) }) }) }, -.12)
    },
    foot(k, h) {
      k.at(0, -h, -.35, () => k.loft([{ y: 0, p: rect(2.3, 2.6, .5) }, { y: .5, p: rect(2.4, 2.7, .5) }, { y: 1.3, p: rect(1.6, 1.7, .4), hi: true }], { m: 'frame' }))
      // two long toes
      k.mirror(() => k.at(.68, -h, .5, () => slice(k, [[-.4, 0], [2.6, 0], [2.7, .3], [1.4, 1.1], [.2, 1.45], [-.4, 1.2]], 1.15, { m: 'main', b: .16 }), [0, .1, 0])); k.at(0, -h, -1.6, () => slice(k, [[.6, 0], [-.9, 0], [-.7, .5], [.4, 1.1]], 1.3, { m: 'main' }))
    },
  }
  const root = walk(rig, null, { make, rams: true, stride: 5.6, duty: .62, lift: .9, bob: .2, sway: .2, tilt: .015, legs: [1, -1].map((s, i) => ({ s, hip: [s * 2.3, 5.5, -.3], foot: [s * 3.1, i ? -.9 : .9], a: 2.5, b: 2.7, h: 1.15, w: 1.1, bend: -1, at: i * .5, yaw: s * .14 })) })
  rig.add('body', root, k => { k.at(0, 5.0, -.2, () => { k.loft([{ y: -.9, p: rect(1.8, 2.0, .5) }, { y: 0, p: rect(3.4, 2.8, .7) }, { y: 1.1, p: rect(3.6, 3.0, .7) }], { m: 'frame' }); front(k, 0, .7, 1.4, () => k.plate(both([[.8, 0], [.8, 1.0], [.4, 1.9]]), .4, { m: 'main', b: .14 }), -.1) }) })
  const tur = rig.node(root, [0, 6.1, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.7, -.2], [1.9, 0], [1.9, .5], [1.6, .7]], { n: 18, m: 'metal' })
    // the chest: widest at the shoulders, falling forward to the cockpit
    hull(k, [sec(-3.2, [1.5, 4.2], [2.3, 3.4, 1.8], [1.4, 1.1]), sec(-1.8, [2.0, 5.1], [3.3, 3.9, 1.6], [1.9, .7]), sec(.6, [1.8, 5.0], [3.3, 3.7, 1.5], [1.9, .5]), sec(2.4, [1.3, 3.9], [2.5, 2.9, 1.2], [1.5, .2]), sec(3.6, [.95, 2.7], [1.6, 2.1, .8], [1.0, -.1])], { m: 'main' })
    // the collar in the colour of the team, and dark vents in it
    k.mirror(() => { skin(k, [[[1.2, 4.0, 2.35], [2.5, 3.05, 2.45], [2.5, 2.6, 2.6], [1.3, 3.4, 2.75]], [[1.95, 4.95, .7], [3.35, 3.85, .7], [3.55, 3.4, .8], [2.05, 4.5, 1.0]], [[2.1, 5.15, -1.7], [3.45, 4.0, -1.8], [3.65, 3.5, -1.8], [2.2, 4.7, -1.6]]], { m: 'panel' }); k.at(2.35, 4.2, -.4, () => k.grille(1.0, 1.7, 5, { m: 'metal' }), [0, 0, -.65]) })
    // the crest
    slice(k, [[3.1, 3.3], [2.5, 4.3], [1.0, 5.6], [-1.6, 6.0], [-2.8, 5.2], [-2.8, 4.4], [.6, 4.6]], 1.9, { m: 'trim', b: .24 }); k.at(0, 5.72, .1, () => k.plate(rect(1.3, 1.9, .3), .16, { m: 'panel', b: .06 }), [.13, 0, 0]); k.at(0, 4.6, 2.35, () => k.plate(rect(1.1, 1.0, .2), .14, { m: 'panel', b: .05 }), [.86, 0, 0]); k.mirror(() => k.at(.62, 6.0, -.9, () => k.box(.26, .5, 1.6, { m: 'frame', b: .06 })))
    // the cockpit: gold glass over a blue chin
    skin(k, [[2.9, 1.0, 2.4], [3.6, .95, 1.9], [4.15, .8, 1.1], [4.2, .7, .5]].map(([z, w, y]) => [[-w, y, z - .9], [-w * .72, y + .3, z], [w * .72, y + .3, z], [w, y, z - .9]]), { m: 'glass' })
    k.at(0, .1, 3.7, () => k.at(0, 0, 0, () => slice(k, [[.8, .3], [.9, -.3], [.2, -1.1], [-1.0, -1.0], [-1.0, .4]], 1.9, { m: 'panel', b: .2 }))); k.at(0, -.35, 4.45, () => k.box(.8, .7, .4, { m: 'trim', b: .1 })); k.mirror(() => k.at(1.1, 1.0, 3.5, () => slice(k, [[.8, 1.4], [1.0, -.4], [.2, -1.4], [-1.0, -1.0], [-.9, 1.4]], .5, { m: 'main', b: .14 }), [0, -.12, 0]))
    // the struts to the arms, and the hanging pods beside the cockpit
    k.mirror(() => { k.at(3.9, 2.7, -.6, () => k.box(2.6, 1.7, 2.2, { m: 'frame', b: .3 })); k.at(2.75, .9, 1.7, () => { block(k, 1.2, 2.9, 1.4, 'trim', { c: .3, y: -1.5 }); k.at(0, .4, .72, () => k.box(.3, 1.3, .12, { m: 'frame', b: .03 })) }, [.08, 0, 0]) })
  })
  // the arms: a box at the shoulder, two long barrels one above the other in blue sleeves
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 2, 0], () => k.mirror(() => k.at(5.9, 2.2, -.2, () => {
    k.at(0, .7, -.4, () => { block(k, 2.3, 2.6, 2.7, 'main', { c: .4, y: -1.1 }); k.at(1.2, .3, 0, () => slice(k, [[-1.2, -1.2], [1.2, -1.2], [1.3, .6], [.7, 1.2], [-.7, 1.2], [-1.3, .6]], .36, { m: 'panel', b: .1 })); k.at(0, .1, 1.36, () => { k.box(1.3, 1.1, .2, { m: 'ink', b: .03 }); k.one(() => { for (const y of [-.3, 0, .3]) k.at(0, y, .1, () => k.box(1.2, .1, .12, { m: 'trim', b: 0 })) }) }) })
    k.at(0, -1.3, .1, () => {
      for (const y of [.62, -.62]) k.at(0, y, 0, () => {
        beam(k, 1.5, 1.24, 3.9, 'panel', { c: .26 }); for (const z of [.5, 3.1]) k.at(0, 0, z, () => beam(k, 1.72, 1.36, .8, 'trim', { c: .26, t: .96 })); k.at(0, 0, 3.8, () => { k.lathe([[.46, 0], [.46, 1.3], [.6, 1.4], [.6, 2.2], [.42, 2.2]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); k.lathe([[.42, 2.2], [.4, 1.8], [0, 1.8]], { axis: 'z', n: 12, m: 'ink' }) })
      })
      k.at(0, 0, -.6, () => k.box(1.5, 2.2, 1.6, { m: 'frame', b: .24 })); k.at(.88, 0, 2.2, () => k.box(.2, .5, 1.6, { m: 'frame', b: .05 }))
    }, [.1, 0, 0])
  }))))
  rig.main = { ...gun, mouth: [[5.9, .95, 6.0], [-5.9, .95, 6.0], [5.9, -.3, 6.0], [-5.9, -.3, 6.0]] }
  // the four barrels on the back
  const far = rig.add('secondary', tur, k => k.mirror(() => {
    k.at(3.0, 3.6, -2.75, () => k.box(3.0, 1.8, 1.9, { m: 'frame', b: .3 }))
    for (const [x, l] of [[2.1, 4.7], [4.0, 3.9]]) k.at(x, 3.6, -2.9, () => k.at(0, 0, 0, () => { block(k, 1.7, 2.6, 1.8, 'metal', { c: .36 }); k.lathe([[.7, 2.2], [.62, l - .9], [.86, l - .8], [.92, l + .1], [.74, l + .2], [.5, l + .2]], { n: 10, m: 'metal', hi: [4] }); k.lathe([[.5, l + .2], [.48, l - .3], [0, l - .3]], { n: 12, m: 'ink' }); k.at(0, 1.7, .92, () => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, i * .3 - .4, 0, () => k.box(.5, .16, .1, { m: 'glow', b: 0 })) })) }, [.16, 0, x > 3 ? -.1 : 0]))
  }))
  rig.second = { ...far, mouth: [[2.2, 8.6, -2], [-2.2, 8.6, -2]] }; rig.sockets = {}
  return { tur }
} }
