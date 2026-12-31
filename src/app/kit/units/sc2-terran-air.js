// The smaller aircraft of the Terrans (StarCraft II): grey steel in facets, dark glass, blue edges and orange fire.
import { rect, oval, both, scaled } from '../shape.js'
import { sec, hull, fin, wing, nozzle, skin, ball, hoop } from '../forms.js'
import { afloat, spinner } from '../frames.js'
import { STEEL } from './sc2-terran.js'

export const models = {}
const PI = Math.PI
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .12, ...o })
/** A block with cut corners: w wide, h high, l long, standing on y = 0. */
const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))
/** A rounded body along Z through ovals: [z, half width, half height, its middle's y]. */
const pod = (k, rows, { n = 14, m = 'main', soft = true, from = 0 } = {}) => k.at(0, 0, 0, () => k.loft(rows.map(([z, w, h, y = 0]) => ({ y: z, p: scaled(oval(w, h, n, from), 1, 1, 0, -y) })), { m, soft }), [PI / 2, 0, 0])
/** A plate lying flat to the side: its own up looks along +X. */
const aside = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A cross lying flat: r long from its middle, w half as wide as an arm. */
const cross = (r, w) => [[w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w], [-w, -r], [w, -r], [w, -w], [r, -w], [r, w]].reverse()
/** An engine that blows to the back. */
const jet = (k, x, y, z, r, o = {}) => k.at(x, y, z, () => nozzle(k, r, o), [0, PI, 0])
/** A wing with a second skin under it in the colour of the team, which looks out at the front edge. */
const lined = (k, st, d = .16, m = 'main') => { wing(k, st, { m }); wing(k, st.map(([x, y, a, b, t]) => [x + .06, y - d, a + .12, b - .04, t * .8]), { m: 'panel' }) }

// ---------------------------------------------------------------- Viking, as a fighter: a dark window between two fat missile drums, two prongs at the nose, drooping wings that each carry a tall blade
models['sc2.terran.viking'] = { paint: { ...STEEL, main: '#7f8280', frame: '#3c3e40', trim: '#c2c3bd', panel: '#3560d6', metal: '#5b5d5e', glow: '#ff7a4a', accent: '#e8b83a', glass: '#2a2e34' }, build(rig) {
  const root = afloat(rig, 4.6)
  rig.add('body', root, k => {
    hull(k, [sec(-3.6, [.8, 1.5], [1.4, .9, -.6], [.9, -1.2]), sec(-1.6, [1.2, 2.1], [1.8, 1.2, -.7], [1.2, -1.7]), sec(.8, [1.1, 1.9], [1.7, .9, -.7], [1.2, -1.8]), sec(2.6, [.85, 1.25], [1.4, .4, -.6], [1.0, -1.4]), sec(4.3, [.55, .25], [1.0, -.1, -.55], [.7, -.95])])
    // the window: a pale frame with dark panes
    skin(k, [[1.5, 1.0, 1.55, 2.05], [2.3, 1.0, 1.1, 1.9], [3.5, .8, .45, 1.05], [4.0, .6, .2, .5]].map(([z, w, y, t]) => [[-w, y, z], [-w * .62, t, z], [w * .62, t, z], [w, y, z]]), { m: 'trim' })
    skin(k, [[2.35, .95, 1.98], [3.4, .74, 1.2]].map(([z, w, t]) => [[-w * .56, t - .2, z], [-w * .56, t, z], [w * .56, t, z], [w * .56, t - .2, z]]), { m: 'glass' }); k.mirror(() => k.at(.79, 1.32, 2.7, () => slice(k, [[.75, -.42], [-.45, -.12], [-.4, .42], [.55, -.02]], .16, { m: 'glass', b: .03 }), [0, -.14, -.5]))
    // a ladder, the blue plate behind it, and two stacks with fire in their tops
    k.at(0, 2.0, 1.0, () => { block(k, 1.1, .3, 1.2, 'frame', { c: .15 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .32, (i - 1.5) * .26, () => k.box(.6, .12, .12, { m: 'trim', b: .02 })) }) }, [.12, 0, 0])
    k.at(0, 2.1, -.9, () => { k.plate(both([[.8, -1.1], [1.05, -.7], [1.05, .7], [.8, 1.1]]), .3, { m: 'panel', b: .1 }) }, [.05, 0, 0])
    k.mirror(() => k.at(.85, 1.5, -2.9, () => { k.loft([{ y: 0, p: rect(1.5, 1.9, .35) }, { y: 1.0, p: rect(1.4, 1.7, .35) }, { y: 2.3, p: scaled(rect(.85, .9, .2), 1, 1, 0, -.35), hi: true }], { m: 'main' }); k.at(0, 2.28, -.35, () => k.loft([{ y: 0, p: rect(.6, .62, .14) }, { y: .2, p: rect(.4, .42, .1) }], { m: 'glow' })) }, [-.1, 0, 0]))
    k.mirror(() => {
      // the prongs, blue on the outside
      k.at(1.35, 0, 0, () => { slice(k, [[1.4, .7], [3.4, .35], [6.3, -1.0], [5.9, -1.4], [3.6, -1.1], [1.4, -1.2]], .8, { m: 'main', b: .16 }); k.at(.4, -.2, .1, () => slice(k, [[1.4, .5], [3.4, .18], [5.9, -.95], [5.6, -1.2], [3.5, -.9], [1.4, -.9]], .3, { m: 'panel', b: .08 })) }, [0, .14, 0])
      // the air intake under it
      k.at(1.75, -1.0, .9, () => { block(k, 1.2, 1.3, 2.6, 'main', { c: .3, y: -.6 }); k.at(.1, 0, 1.3, () => k.grille(.9, .8, 4, { m: 'metal' }), [PI / 2, 0, 0]) })
    })
    jet(k, .85, .2, -3.4, .8); jet(k, -.85, .2, -3.4, .8)
  })
  rig.add('wings', root, k => k.mirror(() => {
    lined(k, [[1.5, .1, 1.5, -2.6, .9], [4.4, -.7, 1.1, -2.4, .7], [6.6, -1.75, .5, -2.2, .5], [8.3, -2.7, -.1, -1.7, .26]])
    // the blade: a long point low in front, a high one behind
    k.at(5.0, -.6, -.4, () => {
      const p = [[3.9, -2.4], [1.9, -.3], [.3, 2.2], [-.9, 4.2], [-1.9, 4.3], [-2.5, 3.2], [-2.0, .1], [-.9, -1.1], [1.6, -1.9]]
      slice(k, p, .55, { m: 'main', b: .16 }); k.mirror(() => k.at(.25, 0, 0, () => slice(k, [[1.2, -.4], [-.1, 1.7], [-1.1, 3.4], [-1.6, 3.0], [-1.3, .4], [-.4, -.7]], .16, { m: 'metal', b: .04 }))); k.at(0, .1, 0, () => slice(k, [[1.7, .1], [.4, 2.2], [.1, 2.0], [1.4, -.2]], .72, { m: 'trim', b: .04 }))
    }, [0, .06, -.2])
  }))
  rig.main = { ...rig.add('main', root, k => k.moving('recoil', [0, 1.35, 0], () => k.mirror(() => {
    // the drum: a pale cowl, a dark six-sided mouth with its missiles
    k.at(2.95, 1.35, -.6, () => {
      k.lathe([[0, -2.4], [.7, -2.4], [.9, -2.6], [1.3, -2.3], [1.36, -1.4]], { axis: 'z', n: 8, m: 'metal' }); k.lathe([[1.36, -1.6], [1.46, -1.4], [1.46, .9], [1.36, 1.05]], { axis: 'z', n: 8, m: 'trim', hi: [1, 2] }); k.lathe([[1.4, .95], [1.6, 1.15], [1.6, 1.9], [1.42, 2.1], [1.18, 2.1], [1.1, 1.7], [0, 1.7]], { axis: 'z', n: 6, m: 'main', hi: [2, 3] })
      k.lathe([[1.5, -1.45], [1.56, -1.35], [1.56, -.95], [1.5, -.85]], { axis: 'z', n: 8, m: 'panel' }); k.at(0, 1.4, -.1, () => k.box(.24, .16, .9, { m: 'ink', b: .03 }))
      k.one(() => { for (let i = 0; i < 7; i++) { const a = i / 6 * PI * 2, r = i < 6 ? .66 : 0; k.at(Math.cos(a) * r, Math.sin(a) * r, 1.66, () => { k.lathe([[.29, 0], [.29, .22], [.21, .22]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[.21, .2], [0, .2]], { axis: 'z', n: 10, m: 'ink' }) }) } })
    })
  }))), mouth: [[2.95, 5.9, 1.6], [-2.95, 5.9, 1.6]] }; rig.sockets = {}
} }

// ---------------------------------------------------------------- Liberator: a dark whale of a gunship with a long sloping snout, a great disc at each side and two horseshoe engines high at the stern
models['sc2.terran.liberator'] = { paint: { ...STEEL, main: '#5f6366', frame: '#36383c', trim: '#9b9fa1', panel: '#4168d8', metal: '#7c8083', glow: '#ffb45e', accent: '#e8432e', glass: '#ffc062' }, build(rig) {
  const root = afloat(rig, 5.4, .2, .8)
  const S = [sec(-5.2, [1.0, 1.6], [1.7, .9, -.6], [1.1, -1.3]), sec(-3.6, [1.3, 2.6], [2.2, 1.6, -.9], [1.4, -1.7]), sec(-.6, [1.2, 3.0], [2.3, 1.8, -1.0], [1.5, -1.9]), sec(2.4, [1.0, 2.3], [2.15, 1.2, -1.2], [1.4, -2.1]), sec(5.0, [.8, .95], [1.8, .2, -1.5], [1.2, -2.3]), sec(7.4, [.65, -.55], [1.4, -.95, -2.0], [1.05, -2.6]), sec(8.8, [.5, -1.3], [1.05, -1.6, -2.3], [.85, -2.7])]
  rig.add('body', root, k => {
    hull(k, S, { m: 'frame' })
    // the snout: a ridge in links down its middle, two long jaws beside it
    k.at(0, 0, 0, () => { const c = [[-2.6, 3.1], [-.4, 3.25], [2.5, 2.52], [5.1, 1.14], [7.4, -.44], [8.5, -1.35]]; for (let i = 0; i < 5; i++) { const [z0, y0] = c[i], [z1, y1] = c[i + 1], w = 1.2 - i * .13; skin(k, [[z0 + .08, y0, w], [z1 - .08, y1, w - .1]].map(([z, y, w]) => [[-w / 2, y - .5, z], [-w * .36, y + .08, z], [w * .36, y + .08, z], [w / 2, y - .5, z]]), { m: 'main', hi: [1] }) } })
    k.mirror(() => {
      const side = (rows, m, d = .16) => skin(k, rows.map(([z, xt, yt, xb, yb]) => [[xt - .3, yt, z], [xt + d * .6, yt + d, z], [xb + d, yb, z], [xb - .3, yb - .1, z]]), { m })
      side([[-.2, 1.35, 2.75, 2.3, 1.85], [2.3, 1.15, 2.05, 2.15, 1.25], [4.6, .95, 1.0, 1.85, .35], [6.9, .75, -.45, 1.35, -.8]], 'main')
      // the plates of its flank: blue ones, a pale one with three holes, the pale cheeks with a blue splash
      side([[.55, 2.35, 1.75, 2.4, -.1], [1.4, 2.3, 1.5, 2.45, -.3], [2.7, 2.15, 1.05, 2.35, -.35]], 'panel', .3); side([[.9, 2.35, -.4, 2.1, -1.55], [2.0, 2.3, -.55, 2.1, -1.7], [2.8, 2.2, -.65, 2.0, -1.75]], 'panel', .26)
      side([[3.0, 2.1, .85, 2.2, -.5], [4.3, 1.92, .4, 2.02, -.75]], 'trim', .26); k.one(() => { for (const [y, z] of [[.3, 3.45], [.2, 3.95], [-.2, 3.7]]) aside(k, 2.33 - (z - 3.4) * .14, y, z, () => k.lathe([[.15, 0], [.15, .1], [0, .1]], { n: 8, m: 'ink' })) })
      side([[5.0, 1.8, .1, 1.85, -1.7], [6.4, 1.56, -.6, 1.64, -2.1], [8.0, 1.25, -1.35, 1.28, -2.3]], 'trim', .24); side([[6.2, 1.66, -1.1, 1.7, -1.85], [7.3, 1.44, -1.45, 1.46, -2.05]], 'panel', .3)
      k.at(1.98, -1.35, 4.05, () => k.box(.3, .5, .8, { m: 'glow', b: .05 }), [0, .1, 0]); k.at(1.18, -2.2, 8.1, () => k.box(.3, .14, .7, { m: 'glow', b: .02 }), [0, .3, 0])
      // the block that hangs under the disc, with a lamp in its foot
      k.at(2.5, 0, -1.4, () => { slice(k, [[1.3, -.6], [1.5, -2.6], [1.2, -3.7], [-.5, -3.9], [-1.3, -3.0], [-1.6, -.6]], 1.3, { m: 'main', b: .2 }); k.at(.1, -3.3, 1.2, () => k.box(.6, .6, .5, { m: 'glow', b: .06 }), [.2, 0, 0]); k.at(.7, -3.3, -.4, () => ball(k, .16, { m: 'accent', n: 8, rings: 5 })) })
      // the neck of the engine, and the horseshoe itself, open to the back with the fire inside
      k.at(2.2, 1.6, -4.4, () => { block(k, 1.7, 1.9, 2.6, 'frame', { c: .4 }); jet(k, .2, -.9, -.6, .95) })
      k.at(2.55, 3.0, -5.0, () => {
        const u = [[-1.4, -2.3], [-1.4, 1.4], [-.8, 2.1], [.8, 2.1], [1.4, 1.4], [1.4, -2.3], [.62, -2.3], [.62, .3], [.35, .62], [-.35, .62], [-.62, .3], [-.62, -2.3]]
        k.plate(u, 1.9, { m: 'main', b: .16 }); k.at(0, 1.8, 0, () => k.plate(scaled(u, .94, .95), .26, { m: 'trim', b: .08 })); k.at(0, .4, -.7, () => k.box(1.3, .9, 2.0, { m: 'glow', b: .04 }))
        k.at(1.36, .95, .2, () => { k.box(.24, .9, 1.7, { m: 'metal', b: .08 }) }); k.at(1.38, 1.0, -1.4, () => { for (const y of [-.3, .3]) k.at(0, y, 0, () => k.box(.2, .16, 1.1, { m: 'accent', b: .02 })) }); k.at(.9, 1.2, 1.86, () => k.box(.4, .3, .3, { m: 'accent', b: .03 }), [0, .7, 0])
      }, [.04, 0, 0])
    })
    // the blunt end of the snout: two jaws with a gap between them, a lamp in each
    k.at(0, -2.0, 8.78, () => { k.box(.16, 1.1, .1, { m: 'ink', b: 0 }); k.mirror(() => { k.at(.45, -.05, 0, () => k.box(.4, .8, .16, { m: 'metal', b: .05 })); k.at(.45, -.52, .04, () => k.box(.4, .12, .12, { m: 'glow', b: .02 })) }) })
    // the bridge between the engines
    k.at(0, 2.5, -3.4, () => { block(k, 1.7, 1.2, 2.6, 'main', { c: .35 }); k.at(0, .95, 1.1, () => k.box(1.1, .2, .4, { m: 'glow', b: .03 })) })
  })
  // the discs
  const gun = rig.add('main', root, k => k.mirror(() => k.moving('recoil', [2.3, .5, -1.4], () => aside(k, 2.2, .5, -1.4, () => {
    k.lathe([[1.5, 0], [2.1, .1], [2.2, .3], [2.2, 1.1], [2.0, 1.35], [1.5, 1.4]], { n: 18, m: 'main', hi: [3] }); k.lathe([[1.55, 1.3], [1.5, 1.62], [1.3, 1.7], [1.1, 1.5], [0, 1.5]], { n: 18, m: 'frame', hi: [1] }); k.lathe([[.95, 1.45], [.86, 1.7], [0, 1.7]], { n: 14, m: 'metal' })
    // blue shields around the rim, but for the front
    k.one(() => { for (const a of [-1.35, -.45, .45, 1.35, 2.7]) k.at(0, 0, 0, () => k.at(0, .25, 2.1, () => k.plate([[-.86, -.1], [.86, -.1], [.7, .36], [-.7, .36]], 1.05, { m: 'panel', b: .08 })), [0, a + PI, 0]) })
    k.mirror(() => k.at(0, 1.72, 0, () => k.at(0, 0, 1.18, () => k.box(.24, .16, .5, { m: 'accent', b: .02 })))); k.at(0, 1.72, -1.18, () => k.box(.24, .16, .5, { m: 'accent', b: .02 })); k.at(0, 1.72, 0, () => k.box(.2, .1, 1.1, { m: 'ink', b: .02 }))
  }))))
  rig.main = { ...gun, mouth: [[4.0, 5.9, 0], [-4.0, 5.9, 0]] }; rig.sockets = {}
} }

// ---------------------------------------------------------------- Medivac: a flat grey ray with a cross on each wing, a double bubble of blue glass, a striped ramp under its chin, and four engines around a forked tail
models['sc2.terran.medivac'] = { paint: { ...STEEL, main: '#a2a6a5', frame: '#4a4d50', trim: '#e2e3dc', panel: '#3a63d4', metal: '#7f8384', rubber: '#25272c', glow: '#ff5648', accent: '#f2ae2e', glass: '#3a4a7c' }, build(rig) {
  const root = afloat(rig, 4.8, .22, .9)
  rig.add('body', root, k => {
    hull(k, [sec(-4.0, [1.1, 1.6], [1.8, .9, -.4], [1.2, -.9]), sec(-1.2, [1.4, 1.9], [2.5, .9, -.6], [1.8, -1.4]), sec(1.6, [1.3, 1.6], [2.6, .5, -.7], [2.0, -1.6]), sec(3.8, [1.0, .9], [2.1, .1, -.8], [1.8, -1.6]), sec(5.0, [.8, .15], [1.7, -.4, -.9], [1.6, -1.5])])
    // the bubbles in a blue frame
    pod(k, [[.3, .3, .25, 1.5], [.9, 1.0, .55, 1.45], [2.2, 1.2, .7, 1.25], [3.4, 1.0, .6, .9], [4.6, .75, .5, .35], [5.3, .3, .2, 0]], { m: 'panel', n: 16 }); pod(k, [[.7, .3, .3, 1.75], [1.1, .7, .62, 1.72], [2.1, .92, .8, 1.5], [3.0, .72, .64, 1.2], [3.35, .5, .45, 1.05]], { m: 'glass', n: 16 }); pod(k, [[3.3, .42, .36, 1.05], [3.7, .62, .56, .92], [4.4, .6, .5, .58], [5.0, .34, .28, .3], [5.2, .1, .1, .2]], { m: 'glass', n: 14 })
    // vents beside them, the spine with its lamps
    k.mirror(() => k.at(1.55, 1.2, 1.4, () => { block(k, .8, .4, 1.9, 'main', { c: .2 }); k.at(0, .4, 0, () => k.grille(.5, 1.3, 5, { m: 'ink' })) }, [.1, -.12, -.34]))
    k.at(0, 1.75, -1.0, () => { k.at(0, .1, .55, () => k.plate(cross(.5, .16), .16, { m: 'trim', b: .03 })) }, [.1, 0, 0]); k.at(0, 1.6, -2.8, () => { block(k, 1.3, .7, 2.2, 'frame', { c: .3 }); for (const x of [-.3, .3]) k.at(x, .68, .5, () => k.lathe([[.22, 0], [.2, .12], [0, .16]], { n: 10, m: 'accent' })); k.at(0, .7, -.3, () => k.box(.7, .1, .5, { m: 'metal', b: .02 })) })
    // the ramp under the chin with its hazard stripes
    k.at(0, -1.5, 4.1, () => { block(k, 4.0, 1.0, 2.6, 'main', { c: .3, y: -.5 }); k.at(0, .32, 1.24, () => k.box(3.3, .2, .2, { m: 'panel', b: .03 })); k.at(0, -.12, 1.27, () => { k.box(3.4, .4, .16, { m: 'accent', b: .02 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(-1.45 + i * .48, 0, .07, () => k.box(.2, .42, .08, { m: 'ink', b: 0 }), [0, 0, -.5]) }) }) })
    // probes at the chin
    k.mirror(() => k.at(1.45, -.55, 4.6, () => k.lathe([[.2, 0], [.2, .7], [.13, .8], [.13, 1.7], [.2, 1.75], [.18, 2.2], [0, 2.3]], { axis: 'z', n: 8, m: 'trim' }), [.12, .05, 0]))
    k.mirror(() => {
      // the tail: a boom, a slanted fin on its end
      k.at(1.25, 1.35, -5.6, () => { block(k, .85, .9, 6.0, 'trim', { c: .2 }); k.at(.44, .45, -.3, () => k.box(.1, .4, 1.2, { m: 'panel', b: .02 })); k.at(0, .5, 1.7, () => k.box(.92, .9, .24, { m: 'accent', b: .03 })) }, [-.06, .02, 0])
      k.at(1.75, 2.0, -8.0, () => { slice(k, [[1.4, -.2], [.4, 1.6], [-1.0, 3.7], [-2.2, 3.9], [-2.4, 3.3], [-1.6, .4], [-1.0, -1.5], [.1, -1.7]], .4, { m: 'main', b: .1 }); k.at(.2, 0, 0, () => slice(k, [[.6, .4], [-.9, 2.9], [-1.8, 3.1], [-1.3, .5], [-.6, -.8]], .12, { m: 'trim', b: .03 })) }, [0, 0, -.42])
    })
    k.at(0, 1.75, -7.9, () => k.box(2.6, .5, .7, { m: 'frame', b: .1 }))
  })
  rig.add('wings', root, k => k.mirror(() => {
    wing(k, [[2.0, .15, 3.2, -2.4, 1.3], [3.4, .1, 3.1, -2.1, 1.1], [5.0, -.4, 2.7, -1.5, .8]]); wing(k, [[4.95, -.4, 2.8, -1.5, .84], [6.3, -1.15, 2.6, -.9, .6], [7.4, -2.3, 2.7, .3, .4], [7.9, -3.4, 2.9, 1.6, .2]], { m: 'panel' })
    // the cross, on a blue one
    k.at(3.75, .56, .7, () => { k.plate(cross(1.2, .5), .16, { m: 'panel', b: .04 }); k.plate(cross(1.02, .33), .28, { m: 'trim', b: .04 }) }, [.05, .1, -.2])
    // red lamps, and a probe on the tip
    for (const [x, y, z, r] of [[4.9, .1, -.6, .3], [7.8, -3.0, 2.7, .24]]) k.at(x, y, z, () => { k.lathe([[r * 1.2, 0], [r * 1.1, .14], [0, .14]], { n: 10, m: 'frame' }); k.lathe([[r * .8, .1], [r * .8, .4], [0, .5]], { n: 10, m: 'glow' }) })
    k.at(7.3, -2.6, 2.4, () => k.lathe([[.22, -.6], [.22, .7], [.13, .8], [.13, 1.4], [.2, 1.45], [.18, 1.8], [0, 1.9]], { axis: 'z', n: 8, m: 'trim' }))
  }))
  rig.add('drive', root, k => k.mirror(() => {
    // small engines close to the body, big ones outside in blue shells
    k.at(2.7, 1.3, -2.7, () => {
      k.lathe([[.55, -1.8], [.84, -1.4], [.95, -.9], [1.0, .9], [.92, 1.2], [.72, 1.2], [.68, .9], [0, .9]], { axis: 'z', n: 16, m: 'main', hi: [3, 4] }); k.lathe([[.3, .85], [.24, 1.1], [0, 1.2]], { axis: 'z', n: 10, m: 'trim' }); k.one(() => { for (let i = 0; i < 10; i++) k.at(0, 0, .96, () => k.at(.48, 0, 0, () => k.box(.4, .08, .08, { m: 'ink', b: 0 })), [0, 0, i / 10 * PI * 2]) })
      k.one(() => { for (let i = 0; i < 10; i++) k.at(0, 0, .1, () => k.at(.98, 0, 0, () => k.box(.1, .24, .8, { m: 'accent', b: .02 })), [0, 0, i / 10 * PI * 2]) }); jet(k, 0, 0, -1.5, .62)
    })
    k.at(4.0, 1.4, -4.0, () => k.box(2.2, .5, 1.4, { m: 'frame', b: .12 }))
    k.at(5.5, 1.5, -4.0, () => {
      k.lathe([[1.0, -2.2], [1.3, -1.9], [1.3, -1.3]], { axis: 'z', n: 12, m: 'frame' }); k.lathe([[1.1, -1.4], [1.2, -1.2], [1.2, .6], [1.1, .8]], { axis: 'z', n: 12, m: 'trim' }); k.lathe([[1.15, .6], [1.45, .8], [1.5, 1.5], [1.3, 1.9], [.9, 1.9], [.72, 1.4]], { axis: 'z', n: 10, m: 'main', hi: [2, 3] }); k.lathe([[.74, 1.45], [.66, .9], [0, .9]], { axis: 'z', n: 10, m: 'ink' }); jet(k, 0, 0, -1.9, 1.05)
      for (const t of [-.82, 0, .82]) k.at(0, 0, 0, () => aside(k, 1.42, 0, -.5, () => k.plate([[-.62, -2.0 + Math.abs(t) * .5], [.62, -2.0 + Math.abs(t) * .5], [.62, 1.7 - Math.abs(t) * .5], [-.62, 1.7 - Math.abs(t) * .5]], .34, { m: 'panel', b: .1 })), [0, 0, t])
    })
  }))
  rig.main = { group: root, move: {}, mouth: [[0, 2.8, 5]] }; rig.sockets = {}
} }

// ---------------------------------------------------------------- Raven: a black shell with a red slit between two hexagon pods, from which two huge blades rise and lean back
models['sc2.terran.raven'] = { paint: { ...STEEL, main: '#4b4f56', frame: '#26282d', trim: '#a7acb2', panel: '#3560d8', metal: '#74797f', rubber: '#2e313a', glow: '#ff5a34', accent: '#ff9a3c' }, build(rig) {
  const root = afloat(rig, 4.2, .28, 1)
  rig.add('body', root, k => {
    // the shell: high and humped like a beetle, a ridge down its back
    pod(k, [[-3.0, .5, .7, .3], [-2.4, 1.1, 1.7, .8], [-1.0, 1.45, 2.4, 1.3], [.6, 1.4, 2.2, 1.05], [1.9, 1.15, 1.6, .4], [2.8, .75, 1.0, -.2], [3.2, .3, .4, -.5]], { m: 'rubber', n: 16 })
    skin(k, [[-2.7, 2.2], [-1.6, 3.55], [-.6, 3.85], [.8, 3.4], [2.0, 2.15], [3.0, .7], [3.4, -.5]].map(([z, y]) => [[-.34, y - .5, z], [-.22, y + .05, z], [.22, y + .05, z], [.34, y - .5, z]]), { m: 'main', hi: [1] })
    k.mirror(() => {
      const on = (rows, m, w = .13) => skin(k, rows.map(([z, x, y]) => [[x - .2, y - w, z], [x + .07, y - w, z], [x + .03, y + w, z], [x - .2, y + w, z]]), { m })
      on([[-1.3, .98, 3.05], [-.4, .98, 3.12], [-.2, 1.12, 2.8], [.7, 1.1, 2.62]], 'glow'); on([[.9, 1.02, 2.4], [1.6, .98, 1.8], [2.3, .82, 1.0]], 'panel', .2); on([[-1.6, 1.5, 1.1], [0, 1.5, .8], [1.4, 1.35, .3]], 'main', .16)
    })
    pod(k, [[-3.2, .9, .8, -.2], [-1.4, 1.3, .95, -.5], [1.2, 1.2, .8, -.8], [2.4, .8, .5, -.9]], { m: 'frame', n: 8, soft: false }); jet(k, 0, -.1, -3.0, .75)
    // a dish and an aerial behind the shell
    k.at(1.0, 2.7, -2.3, () => { k.at(0, -1.2, 0, () => k.rod(.12, 2.4, { m: 'metal', axis: 'y', n: 8 })); k.at(0, 1.4, .1, () => k.lathe([[0, -.12], [.4, -.06], [1.0, .24], [1.0, .32], [.4, .06], [.3, .1], [.24, .3], [0, .34]], { axis: 'z', n: 18, m: 'trim', hi: [2] }), [-.25, .2, 0]) }); k.at(-.7, 3.4, -2.1, () => { k.at(0, -1, 0, () => k.rod(.09, 2.8, { m: 'frame', axis: 'y', n: 8 }), [-.14, 0, 0]); k.at(0, 1.4, -.3, () => k.box(.2, .7, .2, { m: 'metal', b: .03 })) })
    k.mirror(() => {
      // the arm to the pod, with a red lamp and a probe
      k.at(2.0, -.5, .6, () => { k.box(2.2, .8, 1.5, { m: 'main', b: .16 }); k.at(0, .05, .76, () => k.box(.9, .24, .1, { m: 'glow', b: .02 }), [0, 0, .2]) }); k.at(1.9, -.2, -1.2, () => k.box(1.8, .5, .8, { m: 'metal', b: .1 }))
      k.at(2.1, -1.0, 1.4, () => k.lathe([[.2, 0], [.2, .8], [.11, .9], [.11, 1.8], [.19, 1.85], [.17, 2.3], [0, 2.4]], { axis: 'z', n: 8, m: 'trim' }), [.12, 0, 0])
      // the pod: a hexagon on its edge, a grille of fire in its nose
      k.at(3.8, -.2, .9, () => {
        const h = [[2.6, .35], [1.4, 1.75], [-1.4, 1.95], [-2.8, .55], [-1.9, -1.75], [.8, -2.1], [2.4, -1.15]]
        slice(k, h, 1.5, { m: 'trim', b: .24 }); k.at(.62, 0, 0, () => slice(k, h.map(([z, y]) => [z * .84, y * .82]), .5, { m: 'frame', b: .1 })); k.at(.88, 0, -.2, () => { for (const [z, y] of [[-.9, .3], [-.9, -.2], [-.9, -.7]]) k.at(0, y, z, () => k.box(.14, .26, .7, { m: 'main', b: .03 })); k.at(0, -.1, .7, () => k.box(.14, 1.5, .3, { m: 'metal', b: .04 }), [.3, 0, 0]) }); k.at(-.62, 0, 0, () => slice(k, h.map(([z, y]) => [z * .84, y * .82]), .5, { m: 'main', b: .1 }))
        k.at(0, -.4, 2.46, () => { k.box(1.15, 1.15, .3, { m: 'ink', b: .04 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .36 - i * .24, .14, () => k.box(.9 - i * .14, .12, .1, { m: 'glow', b: 0 }), [0, 0, -.16]) }) }, [-.12, 0, 0]); k.at(.5, -1.45, 1.4, () => ball(k, .2, { m: 'accent', n: 8, rings: 5 }))
        // a low vane outside
        wing(k, [[.4, -1.4, .6, -1.3, .3], [2.6, -1.9, -.4, -1.4, .14]], { m: 'main' })
      }, [0, .08, .06])
    })
  })
  rig.add('wings', root, k => k.mirror(() => k.at(3.7, 1.2, .5, () => {
    const p = [[1.7, -.2], [1.1, 1.8], [-2.7, 9.0], [-3.5, 10.4], [-4.7, 10.5], [-5.0, 9.6], [-3.0, 3.4], [-1.8, -.2]]
    slice(k, p, .5, { m: 'main', b: .14 })
    // blue laid into both faces, with a bright slot, and a pale tip
    k.mirror(() => k.at(.22, 0, 0, () => { slice(k, [[1.0, .2], [.5, 1.7], [-1.7, 6.0], [-2.6, 7.9], [-3.3, 7.6], [-2.4, 5.0], [-1.3, 2.4], [-.9, .2]], .16, { m: 'panel', b: .04 }); k.at(.09, 0, 0, () => slice(k, [[-.1, 1.7], [-1.9, 5.4], [-2.2, 5.3], [-.7, 1.7]], .12, { m: 'metal', b: .02 })) }))
    slice(k, [[-2.75, 8.9], [-3.5, 10.5], [-4.75, 10.6], [-5.1, 9.5], [-4.7, 8.75]], .62, { m: 'trim', b: .1 }); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 8.4 - i * .4, -3.4 + i * .17, () => k.box(.6, .16, 1.2, { m: 'frame', b: .02 }), [-.3, 0, 0]) })
  }, [-.08, 0, -.24], [1, .92, 1])))
  rig.main = { group: root, move: {}, mouth: [[0, 4, 3]] }; rig.sockets = {}
} }

// ---------------------------------------------------------------- Banshee: a shark-mouthed gunship hung between two flat ring fans, engines low beside its nose, a tall open ring for a tail
models['sc2.terran.banshee'] = { paint: { ...STEEL, main: '#868b84', frame: '#3b3e3f', trim: '#b2b6ad', panel: '#3a63dc', metal: '#5a5e5d', glow: '#ffa43a', accent: '#f4f2e6', glass: '#2b3036' }, build(rig) {
  const root = afloat(rig, 5.2, .26, 1.1)
  rig.add('body', root, k => {
    hull(k, [sec(-5.6, [.4, 1.7], [.65, 1.3, .5], [.4, .2]), sec(-2.8, [.9, 2.2], [1.6, 1.2, -.3], [1.0, -1.0]), sec(-.2, [1.1, 2.4], [1.95, 1.3, -.7], [1.3, -1.6]), sec(1.7, [1.0, 2.35], [1.85, 1.0, -.9], [1.25, -1.75]), sec(2.1, [1.3, .8], [1.75, .5, -.9], [1.2, -1.8]), sec(4.8, [.95, -.2], [1.3, -.45, -1.1], [1.0, -1.9]), sec(6.9, [.42, -.75], [.75, -1.0, -1.5], [.55, -1.9])])
    // the glass in two steps, in a heavy frame
    const g = [[1.7, 1.5, .7, 2.6], [2.9, 1.42, .3, 2.2], [4.4, 1.16, -.2, 1.15], [5.9, .8, -.65, -.1]], cut = (l, a, b) => l.map(([z, w, y, t]) => [[-w - a, y, z], [-w * .55 - b, t + b, z], [w * .55 + b, t + b, z], [w + a, y, z]])
    skin(k, cut(g, 0, 0), { m: 'glass' }); for (const [z, w, y, t, z2, w2, y2, t2] of [[1.45, 1.52, .7, 2.6, 1.95, 1.5, .65, 2.55], [3.95, 1.24, -.05, 1.5, 4.3, 1.18, -.17, 1.24], [5.65, .86, -.6, .15, 6.15, .74, -.7, -.3]]) skin(k, cut([[z, w, y, t], [z2, w2, y2, t2]], .1, .1), { m: 'trim' })
    k.mirror(() => skin(k, [[1.7, .83, 2.6], [2.9, .78, 2.2], [4.4, .64, 1.15], [5.9, .44, -.1]].map(([z, x, y]) => [[x - .22, y - .1, z], [x - .16, y + .1, z], [x + .06, y + .06, z], [x + .14, y - .22, z]]), { m: 'main' }))
    // the shark's teeth
    k.mirror(() => k.at(0, 0, 0, () => {
      skin(k, [[3.5, 1.52, -1.0, 1.24, -1.7], [4.9, 1.26, -1.1, 1.04, -1.78], [6.3, .92, -1.36, .74, -1.76]].map(([z, x, y, x2, y2]) => [[x - .3, y, z], [x + .05, y, z], [x2 + .05, y2, z], [x2 - .3, y2, z]]), { m: 'ink' })
      k.one(() => { for (let i = 0; i < 6; i++) { const u = i / 5, z = 3.75 + u * 2.35, x = 1.5 - u * .56 - .0, y = -1.06 - u * .22; k.at(x + .09, y, z, () => slice(k, [[-.23, .08], [.23, .08], [.04, -.44 + u * .1]], .14, { m: 'accent', b: 0 }), [0, .24, -.3]); if (i < 5) k.at(x - .12, y - .62 + u * .16, z + .24, () => slice(k, [[-.2, -.06], [.2, -.06], [.0, .32 - u * .08]], .14, { m: 'accent', b: 0 }), [0, .24, -.3]) } })
    }))
    k.mirror(() => {
      // orange vents behind the glass, blue plates on the shoulders
      k.at(1.72, 1.15, 1.0, () => { slice(k, [[.6, -.95], [.75, .7], [.4, 1.0], [-.55, 1.0], [-.65, -.8], [-.4, -1.05]], .5, { m: 'trim', b: .12 }); k.at(.26, 0, .04, () => { k.box(.12, 1.4, .8, { m: 'ink', b: .02 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.04, (i - 2) * .26, 0, () => k.box(.12, .15, .7, { m: 'glow', b: 0 })) }) }) }, [0, .08, .3])
      skin(k, [[-.05, 1.25, 2.4, 2.02, 1.3, 2.1, .1], [-1.6, 1.1, 2.4, 1.86, 1.35, 1.9, .2]].map(([z, a, b, c, d, e, f]) => [[a - .3, b - .2, z], [a, b + .1, z], [c + .1, d + .08, z], [e + .06, f, z], [e - .3, f, z]]), { m: 'panel' })
      k.at(1.15, 2.2, -2.6, () => { block(k, .8, .3, 1.5, 'frame', { c: .15 }); k.at(0, .3, 0, () => k.grille(.55, 1.1, 5, { m: 'metal' })) }, [0, .1, -.4])
      // the engines, low beside the nose: a blue collar, a dark mouth
      k.at(2.0, -1.0, .7, () => k.box(1.6, .7, 1.8, { m: 'frame', b: .16 }), [0, 0, -.3])
      k.at(3.2, -1.7, 1.2, () => {
        k.lathe([[.6, -3.0], [.8, -2.7], [.95, -1.9]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[.95, -2.0], [1.15, -1.8], [1.2, .8], [1.1, 1.0]], { axis: 'z', n: 10, m: 'main', hi: [1, 2] }); k.lathe([[1.16, .8], [1.32, 1.0], [1.32, 1.7], [1.1, 2.3], [.95, 2.4]], { axis: 'z', n: 8, m: 'panel', hi: [2] }); k.lathe([[.98, 2.3], [.94, 2.7], [.7, 2.8], [.62, 2.5], [0, 2.5]], { axis: 'z', n: 8, m: 'trim', hi: [1] }); k.at(0, 0, 2.55, () => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => k.box(.9, .2, .14, { m: 'ink', b: .02 }), [0, 0, a + .4]) }); jet(k, 0, 0, -2.7, .6)
        k.at(.6, .95, -.5, () => k.box(.5, .24, 1.1, { m: 'frame', b: .04 }), [0, 0, -.5]); k.at(1.18, .1, -.2, () => k.box(.14, .5, .5, { m: 'ink', b: .03 }))
        wing(k, [[.7, -.6, 1.0, -1.6, .4], [2.2, -1.6, -.1, -1.6, .2]], { m: 'panel' })
      })
      // the arm to the fan
      k.at(2.5, .6, -2.4, () => k.box(1.9, .6, 1.6, { m: 'main', b: .16 }), [0, 0, -.1])
    })
    // a pale round grid, and the blue knob
    k.at(0, 2.42, .7, () => { k.lathe([[.72, -.1], [.8, .08], [.66, .2], [0, .2]], { n: 14, m: 'trim', hi: [1] }); k.one(() => { for (let i = 0; i < 7; i++) { const a = i / 6 * PI * 2, r = i < 6 ? .38 : 0; k.at(Math.cos(a) * r, .16, Math.sin(a) * r, () => k.lathe([[.12, 0], [.12, .08], [0, .08]], { n: 8, m: 'ink' })) } }) }, [.08, 0, 0])
    k.at(0, 2.2, -2.2, () => { k.lathe([[.9, -.2], [.95, .3], [.7, .5]], { n: 12, m: 'main', hi: [1] }); k.lathe([[.76, .4], [.76, .7], [.5, .9], [0, .92]], { n: 12, m: 'panel', hi: [1, 2] }) })
    // the tail: a tall ring on a boom, blue at its back, small wings at its foot
    k.at(0, .75, -5.8, () => slice(k, [[1.6, 1.2], [-.6, 2.6], [-1.6, 1.4], [-1.6, .2], [1.6, -.7]], .8, { m: 'main', b: .16 })); k.at(0, 3.1, -8.0, () => { k.at(0, 0, 0, () => hoop(k, 1.95, .42, .36, { n: 16 }), [0, 0, PI / 2]); slice(k, [[-1.7, 1.2], [-1.2, 2.3], [-2.2, 2.7], [-2.9, 1.5], [-2.9, -.6], [-2.2, -.9]], .5, { m: 'panel', b: .1 }) }, [-.12, 0, 0], [1, 1.1, 1.1])
    k.mirror(() => { wing(k, [[.3, 1.1, -5.6, -7.9, .5], [2.6, 1.25, -6.8, -8.5, .34], [3.6, 1.5, -7.3, -8.7, .24]]); k.at(3.3, 1.0, -8.0, () => slice(k, [[.7, .4], [-.8, .6], [-1.3, -.9], [-.7, -1.2]], .24, { m: 'panel', b: .06 }), [0, 0, .2]); k.at(3.5, 1.5, -7.4, () => k.lathe([[.16, -.8], [.16, .6], [.09, .7], [.09, 1.7], [0, 1.75]], { axis: 'z', n: 8, m: 'metal' }), [0, PI, 0]) })
  })
  // the fans
  for (const s of [1, -1]) {
    const j = rig.node(root, [s * 5.0, .55, -2.4], [.05, 0, s * -.16])
    rig.add('ring', j, k => { hoop(k, 2.15, .42, .42, { n: 14 }); k.at(0, .3, 0, () => k.lathe([[1.84, 0], [2.0, .16], [2.3, .16], [2.42, 0]], { n: 14, m: 'trim' })); k.at(0, -.12, 0, () => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => k.box(3.8, .16, .26, { m: 'metal', b: .03 }), [0, a + .4, 0]) }); k.at(s * 2.3, -.15, -.3, () => slice(k, [[1.3, .5], [-1.0, .5], [-1.5, -.9], [-.9, -1.9], [.4, -.7]], .3, { m: 'panel', b: .07 }), [0, 0, s * .5]); k.at(-s * .4, .4, 2.1, () => k.box(1.1, .24, .7, { m: 'panel', b: .06 })) })
    const f = spinner(rig, j, [0, .1, 0], s * 8); rig.add('drive', f, k => { k.lathe([[.4, -.15], [.42, .15], [.24, .34], [0, .36]], { n: 10, m: 'trim' }); k.around(5, () => k.at(0, .05, .3, () => k.plate([[-.16, 0], [.16, 0], [.36, 1.4], [-.2, 1.4]], .08, { m: 'frame', b: .02 }), [0, 0, .28])) })
  }
  const t = spinner(rig, root, [0, 3.1, -8.0], 9, [0, 0, PI / 2]); rig.add('drive', t, k => { k.lathe([[.3, -.2], [.3, .2], [0, .24]], { n: 10, m: 'trim' }); k.around(4, () => k.at(0, 0, .2, () => k.plate([[-.12, 0], [.12, 0], [.3, 1.35], [-.16, 1.35]], .08, { m: 'frame', b: .02 }), [0, 0, .3])) })
  rig.main = { ...rig.add('main', root, k => k.moving('recoil', [0, -1.9, 4.4], () => k.at(0, -2.0, 4.0, () => { block(k, .8, .6, 1.3, 'metal', { c: .15, y: -.2 }); k.lathe([[.2, .5], [.2, 1.4], [.13, 1.5], [.13, 3.6], [.21, 3.65], [.19, 4.2], [.1, 4.2], [0, 4.0]], { axis: 'z', n: 8, m: 'metal' }) }, [.1, 0, 0]))), mouth: [[3.2, 3.5, 4.2], [-3.2, 3.5, 4.2]] }; rig.sockets = {}
} }
