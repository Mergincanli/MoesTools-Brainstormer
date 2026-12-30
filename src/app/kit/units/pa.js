// Units of Planetary Annihilation: flat blue plates on dark machinery, cut at sharp angles.
import { both } from '../shape.js'
import { skin } from '../forms.js'
import { afloat } from '../air.js'

export const models = {}
const PI = Math.PI
const BLUE = { main: '#2f86df', frame: '#3a424e', trim: '#8fc3f2', panel: '#1b58a8', metal: '#929ba6', rubber: '#23272e', glow: '#8ff2ff', accent: '#e4f3ff', ink: '#090c12', glass: '#7fd8ff' }
/** A block that is cut at an angle on all sides. */
const chunk = (k, p, h, t = .78, m = 'main') => k.loft([{ y: 0, p }, { y: h * .55, p }, { y: h * .94, p: p.map(([x, z]) => [x * t, z * t]) }, { y: h, p: p.map(([x, z]) => [x * (t - .05), z * (t - .05)]), hi: true }], { m })

// ---------------------------------------------------------------- Kaiju: a long hover warship with a forked bow and stern, skirts at its sides and four turrets
models['pa.shared.kaiju'] = { paint: BLUE, build(rig) {
  const root = afloat(rig, 3.6, .14, .8)
  rig.add('body', root, k => {
    // the deck house runs the whole length, the skirts slope away from it
    k.loft([{ y: -1.4, p: both([[1.7, 7.2], [2.6, 5], [2.6, -5], [1.7, -6.6]]) }, { y: .2, p: both([[2.0, 7.8], [3.0, 5.2], [3.0, -5.2], [2.0, -7]]) }, { y: 1.0, p: both([[1.5, 7.0], [2.4, 4.6], [2.4, -4.8], [1.5, -6.4]]) }], { m: 'frame' })
    k.at(0, .95, 3.4, () => chunk(k, both([[1.2, 3.4], [2.1, 1.0], [2.1, -1.4]]), .8)); k.at(0, .95, -.9, () => chunk(k, both([[2.2, 2.6], [2.5, 1.2], [2.5, -1.6], [1.9, -2.4]]), 1.3)); k.at(0, .95, -5.0, () => chunk(k, both([[2.0, 1.4], [2.1, -.6], [1.3, -1.9]]), .8))
    // the bridge with its aerials
    k.at(0, 2.2, -1.2, () => { chunk(k, both([[1.1, 1.3], [1.5, .3], [1.5, -1.0], [1.0, -1.5]]), 1.0, .74, 'panel'); k.at(0, .5, 1.22, () => k.box(1.3, .22, .16, { m: 'glow', b: .03 }), [-.3, 0, 0]); for (const [x, z, h] of [[-.6, -.6, 2.3], [.5, -.9, 1.7], [.1, -.2, 1.3]]) k.at(x, .95, z, () => k.lathe([[.13, 0], [.07, h], [0, h]], { n: 6, m: 'metal' })) })
    k.mirror(() => {
      // two prongs in front, two behind
      const prong = (l, w, drop) => k.loft([{ y: -1.3, p: [[-w * .5, 0], [w * .7, 0], [w * .5, l * .55], [0, l * .8]] }, { y: -.1, p: [[-w * .6, 0], [w, 0], [w * .72, l * .6], [0, l]] }, { y: .8, p: [[-w * .5, 0], [w * .7, 0], [w * .5, l * .55], [0, l * .85]] }, { y: .9, p: [[-w * .4, .1], [w * .6, .1], [w * .4, l * .5], [0, l * .75]], hi: true }], { m: 'main' })
      k.at(1.9, .2, 5.0, () => prong(6.4, 1.6), [.05, .1, 0]); k.at(2.0, .2, -4.4, () => k.at(0, 0, 0, () => prong(6.0, 1.5), [0, 0, 0], [-1, 1, 1]), [-.03, PI - .1, 0])
      // the skirts, in two pieces with a gap, each with a darker lower edge and lights
      for (const [z0, z1, c] of [[.5, 6.0, 1.0], [-6.2, -.1, -1.0]]) { const a = c > 0 ? 1.6 : .7, b = c > 0 ? .7 : 1.6; skin(k, [[[2.5, .75, z0], [2.5, 1.0, z0], [2.5, 1.0, z1], [2.5, .75, z1]], [[4.6, -.8, z0 + b * .4], [4.7, -.5, z0 + b * .4], [4.7, -.5, z1 - a * .7], [4.6, -.8, z1 - a * .7]], [[5.0, -2.2, z0 + b], [5.15, -2.1, z0 + b], [5.15, -2.1, z1 - a * 1.4], [5.0, -2.2, z1 - a * 1.4]]], { m: 'main', hi: [] }); k.at(4.94, -1.2, (z0 + z1) / 2, () => k.box(.2, .5, (z1 - z0) * .46, { m: 'panel', b: .05 }), [0, 0, .25]); k.at(3.7, .3, (z0 + z1) / 2, () => k.box(.8, .16, (z1 - z0) * .4, { m: 'panel', b: .05 }), [0, 0, -.68]) }
      k.at(4.55, -.5, .2, () => k.box(.5, 1.1, .5, { m: 'frame', b: .1 }), [0, 0, .3])
    })
  })
  // what it floats on: a row of pads that glow
  rig.add('drive', root, k => { k.at(0, -1.5, 0, () => k.loft([{ y: -.6, p: both([[1.4, 5.8], [2.4, 4.4], [2.4, -4.6], [1.4, -5.8]]) }, { y: .2, p: both([[1.9, 6.6], [3.0, 4.8], [3.0, -5], [1.9, -6.4]]) }], { m: 'rubber' })); k.mirror(() => { for (const z of [-4.2, -1.4, 1.6, 4.4]) k.at(3.1, -2.0, z, () => { k.lathe([[.8, .3], [1.0, 0], [.85, -.2]], { n: 12, m: 'metal' }); k.lathe([[.8, -.18], [0, -.3]], { n: 12, m: 'glow' }) }) }) })
  // the guns: two twin turrets on the middle line and a smaller one on each side
  const turret = (k, s, l) => { k.lathe([[1.15 * s, 0], [1.15 * s, .3 * s], [.9 * s, .4 * s]], { n: 12, m: 'frame' }); k.at(0, .3 * s, 0, () => chunk(k, both([[.6, 1.3], [1.15, .5], [1.05, -.9], [.6, -1.3]]).map(([x, z]) => [x * s, z * s]), 1.0 * s, .72)); k.mirror(() => k.at(.42 * s, .78 * s, 1.0 * s, () => { k.box(.44 * s, .5 * s, .8 * s, { m: 'frame', b: .06 }); k.rod(.17 * s, l, { m: 'metal', n: 8 }); k.at(0, 0, l - .3, () => k.lathe([[.24 * s, 0], [.24 * s, .4], [.13 * s, .42]], { axis: 'z', n: 8, m: 'metal' })) })) }
  rig.main = rig.add('main', root, k => { k.at(0, 1.72, 4.0, () => turret(k, 1.05, 3.4)); k.mouth([0, 2.5, 8.4]) }); rig.main.mouth = [[.42, 2.5, 8.4], [-.42, 2.5, 8.4]]; rig.main.move = {}
  rig.add('rear', root, k => k.at(0, 1.72, -5.2, () => turret(k, .95, 3.0), [0, PI, 0]))
  rig.second = rig.add('secondary', root, k => k.mirror(() => k.at(2.75, 1.0, 1.2, () => turret(k, .62, 1.9), [0, .5, 0]))); rig.second.mouth = [[3.6, 1.5, 3], [-3.6, 1.5, 3]]; rig.second.move = {}
  rig.sockets = {}
} }
