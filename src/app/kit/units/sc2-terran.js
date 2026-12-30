// The ships of the Terrans (StarCraft II): dark steel in blocks, with plates in the colour of the team and orange lamps.
import { rect, both } from '../shape.js'
import { sec, hull, fin, nozzle } from '../forms.js'
import { afloat } from '../air.js'

export const models = {}
const PI = Math.PI
export const STEEL = { main: '#6b7078', frame: '#3a3d44', trim: '#8c929b', panel: '#2f55c4', metal: '#9aa0a6', rubber: '#25272c', glow: '#ffa632', accent: '#cfd8e6', ink: '#0b0c10', glass: '#ffc062' }
/** A block with cut corners: w wide, h high, l long, standing on y = 0. t: how much narrower its top is. */
const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))
/** A row of small lamps along Z. */
const lamps = (k, n, step, w = .12, h = .16, l = .34) => k.one(() => { for (let i = 0; i < n; i++) k.at(0, 0, (i - (n - 1) / 2) * step, () => k.box(w, h, l, { m: 'glow', b: .02 })) })

// ---------------------------------------------------------------- Battlecruiser: a hammer head with the big gun in it, a thin neck, a high stern, and engines on arms
models['sc2.terran.battlecruiser'] = { paint: STEEL, build(rig) {
  const root = afloat(rig, 5.4, .16, .5)
  rig.add('body', root, k => {
    // the neck: ribs and pipes, with the reactor in a cage
    hull(k, [sec(-4, [.9, 1.0], [1.5, .5, -.4], [.9, -.9]), sec(-1, [.75, .9], [1.25, .4, -.4], [.8, -.85]), sec(3.4, [.7, .7], [1.2, .3, -.4], [.7, -.8])], { m: 'frame' })
    k.at(0, .75, .2, () => { block(k, 1.7, .4, 3.4, 'metal', { c: .2 }); k.at(0, .4, 0, () => k.box(.9, .16, 2.5, { m: 'glow', b: .05 })); for (const z of [-1.2, -.4, .4, 1.2]) k.at(0, .42, z, () => k.box(1.5, .34, .24, { m: 'main', b: .06 })) })
    k.mirror(() => { k.tube([[1.15, .5, -3], [1.6, .3, -1], [1.6, .2, 1.6], [1.2, .1, 3.2]], .2, { m: 'metal' }); k.tube([[1.0, -.5, -3], [1.45, -.6, 0], [1.1, -.5, 3]], .2, { m: 'metal' }); for (const z of [-1.9, 0, 1.9]) k.at(1.3, -.05, z, () => k.box(.5, 1.3, .5, { m: 'main', b: .1 })); k.at(1.62, -.1, .95, () => lamps(k, 2, .5)) })
    // the bow: a block across, two jaws ahead of it, and a gap for the gun
    k.at(0, -1.2, 4.6, () => block(k, 3.4, 2.5, 3, 'main', { c: .5 })); k.at(0, 1.2, 4.3, () => block(k, 1.9, .5, 2.2, 'trim', { c: .4 }))
    k.mirror(() => {
      k.at(3.0, -1.15, 5.7, () => {
        k.loft([{ y: 0, p: [[-1.6, -1.7], [1.7, -1.3], [2.1, .2], [1.8, 1.7], [-.9, 2.2], [-1.6, 1.4]] }, { y: .5, p: [[-1.7, -1.9], [1.9, -1.5], [2.35, .2], [2.0, 1.9], [-.9, 2.45], [-1.7, 1.5]] }, { y: 1.55, p: [[-1.7, -1.9], [1.9, -1.5], [2.35, .2], [2.0, 1.9], [-.9, 2.45], [-1.7, 1.5]] }, { y: 2.0, p: [[-1.4, -1.6], [1.5, -1.2], [1.9, .2], [1.6, 1.5], [-.8, 2.0], [-1.4, 1.2]] }, { y: 2.08, p: [[-1.3, -1.5], [1.4, -1.1], [1.8, .2], [1.5, 1.4], [-.75, 1.9], [-1.3, 1.1]], hi: true }], { m: 'main' })
        // the blue shield on top, and lamps along the edge
        k.at(.45, 2.02, .15, () => k.loft([{ y: 0, p: [[-1.1, -.9], [.8, -1], [1.25, .1], [.8, 1.1], [-.7, 1.2], [-1.3, .2]] }, { y: .34, p: [[-1.1, -.9], [.8, -1], [1.25, .1], [.8, 1.1], [-.7, 1.2], [-1.3, .2]] }, { y: .5, p: [[-.8, -.65], [.6, -.75], [.95, .1], [.6, .8], [-.5, .9], [-.95, .15]], hi: true }], { m: 'panel' }))
        k.at(.5, 1.0, 2.22, () => k.at(0, 0, 0, () => lamps(k, 3, .62), [0, PI / 2 + .16, 0])); k.at(2.2, 1.0, 1.0, () => lamps(k, 2, .55), [0, -.2, 0])
        k.at(-.2, -.2, -.2, () => k.box(2.2, .5, 2.4, { m: 'frame', b: .12 }))
      })
      k.at(1.35, .2, 6.1, () => k.box(.5, 1.9, 1.6, { m: 'frame', b: .12 }))
    })
    // the stern: a high block with a sloped bridge on top
    k.at(0, -1.1, -6.1, () => block(k, 4.6, 2.6, 4.4, 'main', { c: .8 })); k.at(0, 1.4, -6.3, () => block(k, 3.9, 1.0, 3.8, 'frame', { c: .7 }))
    k.at(0, 2.3, -6.4, () => {
      k.loft([{ y: 0, p: both([[1.5, 2.5], [2.3, 1.5], [2.5, -1.2], [1.7, -2.1]]) }, { y: 1.0, p: both([[1.4, 2.3], [2.2, 1.4], [2.4, -1.2], [1.6, -2.0]]) }, { y: 1.7, p: both([[1.0, 1.4], [1.7, .8], [1.9, -1.0], [1.2, -1.7]]) }, { y: 1.78, p: both([[.9, 1.3], [1.6, .75], [1.8, -.95], [1.1, -1.6]]), hi: true }], { m: 'main' })
      k.at(0, .62, 2.34, () => k.box(2.3, .26, .2, { m: 'glow', b: .04 }), [-.1, 0, 0]); k.at(0, 1.72, -.3, () => k.grille(1.9, 1.7, 5, { m: 'metal' })); k.mirror(() => k.at(1.9, 1.32, -.1, () => k.box(.14, .5, 1.5, { m: 'panel', b: .04 }), [0, .1, .55]))
      k.at(-1.3, 1.7, -1.2, () => k.lathe([[.12, 0], [.08, 1.7], [0, 1.75]], { n: 6, m: 'metal' }))
    })
    k.mirror(() => { k.at(2.32, .4, -5.6, () => { k.box(.3, 1.4, 2.4, { m: 'panel', b: .08 }); k.at(.16, -.2, 0, () => lamps(k, 3, .6)) }); k.at(1.1, -.2, -8.3, () => k.at(0, 0, 0, () => nozzle(k, .85), [0, PI, 0])) })
  })
  // the engines: two arms down from the stern, each with a long pod above and one below
  rig.add('drive', root, k => k.mirror(() => {
    k.at(3.4, -.2, -5.4, () => k.loft([{ y: -1.6, p: rect(1.4, 2.6, .3) }, { y: 1.0, p: rect(1.8, 3.0, .3) }, { y: 1.5, p: rect(1.4, 2.4, .3) }, { y: 1.58, p: rect(1.3, 2.3, .3), hi: true }], { m: 'main' }), [0, 0, -.35])
    k.at(4.0, 1.0, -5.3, () => k.box(.3, 1.5, 1.9, { m: 'panel', b: .08 }), [0, 0, .5])
    for (const [x, y, z, s] of [[5.0, 1.4, -5.0, 1], [5.3, -1.7, -5.2, 1.05]]) k.at(x, y, z, () => {
      k.lathe([[.55, -2.6], [.82, -2.3], [.86, -.4], [.72, .2], [.72, 1.4], [.5, 1.8]], { axis: 'z', n: 10, hi: [1, 4] }); k.lathe([[.88, -1.6], [.98, -1.5], [.98, -.9], [.88, -.8]], { axis: 'z', n: 10, m: 'frame' })
      k.lathe([[.34, 1.6], [.34, 2.5], [.46, 2.6], [.46, 3.0], [.2, 3.05]], { axis: 'z', n: 10, m: 'metal' }); k.at(0, .74, -.1, () => k.box(.7, .24, 1.7, { m: 'panel', b: .06 })); k.at(.8, 0, .7, () => lamps(k, 2, .5))
      k.around(4, () => fin(k, [[-2.5, .5], [-1.0, .7], [-1.4, 1.0], [-2.5, 1.4], [-3.2, 1.4], [-3.0, 1.0]], .16, { m: 'main' }), PI / 4); k.at(0, 0, -2.4, () => k.at(0, 0, 0, () => k.lathe([[.5, 0], [.44, .5], [0, .3]], { axis: 'z', n: 10, m: 'glow' }), [0, PI, 0]))
    }, [0, 0, 0], s)
    k.at(5.1, -.2, -5.2, () => k.box(.7, 2.4, 1.5, { m: 'frame', b: .12 }), [0, 0, .1])
  }))
  // the big gun: a round mouth in the middle of the bow
  rig.main = rig.add('main', root, k => {
    k.lathe([[1.0, 5.4], [1.3, 5.6], [1.3, 6.7], [1.1, 6.95], [.86, 6.95], [.8, 6.3]], { axis: 'z', n: 18, m: 'metal', hi: [2] }); k.lathe([[.84, 6.4], [0, 6.4]], { axis: 'z', n: 18, m: 'ink' }); k.lathe([[.62, 6.4], [.5, 6.62], [0, 6.7]], { axis: 'z', n: 18, m: 'glow' }); k.around(1, () => {}); k.mouth([0, 0, 7])
  })
  rig.main.mouth = [[0, 0, 7]]; rig.main.move = {}
  // small turrets
  rig.add('roof', root, k => { for (const [x, y, z] of [[2.1, .95, 4.0], [-2.1, .95, 4.0], [0, 1.72, 4.0]]) k.at(x, y, z, () => { k.lathe([[.42, 0], [.42, .3], [.28, .46], [0, .46]], { n: 10, m: 'trim', hi: [2] }); k.at(0, .3, .2, () => k.mirror(() => k.at(.13, 0, 0, () => k.rod(.08, .9, { m: 'metal' })))) }) })
  rig.sockets = {}
} }
