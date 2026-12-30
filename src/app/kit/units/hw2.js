// Units of Halo Wars 2. The Banished: heavy grey plates that overlap, red shields, small yellow lamps. The UNSC: khaki plates on dark steel.
import { rect, both, scaled } from '../shape.js'
import { blade, inlay, ball, hoop, skin, fin, sec, hull, CUTS } from '../forms.js'
import { afloat } from '../air.js'
import { form, hide, cover, on, taper, limb, aim } from '../beasts.js'
import { trooper, wheels, tyre, walk, hand } from '../frames.js'
import { block, front } from './hw1.js'

export const models = {}
const PI = Math.PI
const BANISHED = { main: '#7f848b', frame: '#3b3e45', trim: '#a9adb3', panel: '#b3271f', metal: '#8e9196', rubber: '#26272c', glow: '#ffe23b', accent: '#ff5a3c', ink: '#0c0c10', glass: '#ff6a4a' }

// ---------------------------------------------------------------- Shroud: a flying beetle, broad in front with hanging legs, its tail raised behind
models['hw2.banished.shroud'] = { paint: BANISHED, build(rig) {
  const root = afloat(rig, 5.8, .2, .8)
  rig.add('body', root, k => {
    const S = form([[0, 4.1, -6.4, .5, .4, .4, 2.6], [0, 3.8, -5.5, 1.0, .8, .75, 2.6], [0, 2.9, -3.9, 1.3, .95, .85, 2.6], [0, 1.8, -1.9, 2.7, 1.6, 1.0, 2.4], [0, 1.15, 1.0, 3.7, 2.3, 1.3, 2.4], [0, .3, 3.8, 3.1, 1.7, 1.2, 2.4], [0, -.7, 5.4, 1.5, .9, .8, 2.4]])
    hide(k, S, { m: 'frame', n: 18, seg: 4 })
    // the tail: a ribbed neck with a blunt head, lamps at its end
    for (const u of [1.45, 1.85, 2.25]) cover(k, S, { u: [u - .16, u + .18], v: [-1.9, 1.9], h: .2, m: 'main', na: 2, nb: 8 })
    cover(k, S, { u: [.15, 1.2], v: [-1.5, 1.5], h: .3, m: 'main', bulge: .1 }); cover(k, S, { u: [.3, .95], v: [-.5, .5], h: .46, m: 'panel' })
    for (const s of [1, -1]) on(k, S, .55, s * 1.15, .3, () => k.box(.24, .16, .4, { m: 'glow', b: .04 }))
    // the shell: three rows of plates, one over the other, with red shields on the shoulders
    for (const s of [1, -1]) {
      cover(k, S, { u: [2.7, q => 4.25 - .3 * q], v: [s * .08, s * 1.0], h: .3, m: 'main', bulge: .12, tip: .1 }); cover(k, S, { u: [2.75, q => 4.0 - .5 * q], v: [s * 1.06, s * 1.85], h: .26, m: 'main', bulge: .1 })
      cover(k, S, { u: [3.9, q => 5.05 - .25 * q], v: [s * .42, s * 1.25], h: .42, m: 'panel', bulge: .14, tip: .08 }); cover(k, S, { u: [4.0, 5.1], v: [s * 1.3, s * 1.95], h: .34, m: 'main', bulge: .1 })
      cover(k, S, { u: [4.75, 5.75], v: [s * .04, s * .8], h: .26, m: 'trim', bulge: .08 }); cover(k, S, { u: [4.85, 5.8], v: [s * .85, s * 1.6], h: .24, m: 'main' })
      on(k, S, 3.4, s * 1.45, .34, () => k.box(.16, .12, .8, { m: 'glow', b: .03 }), -s * .3); on(k, S, 5.3, s * .95, .4, () => k.box(.16, .12, .6, { m: 'glow', b: .03 }), s * .3)
    }
    // the ring on its back that hides its friends
    on(k, S, 3.35, 0, .5, () => { k.lathe([[1.5, -.4], [1.6, 0], [1.4, .24]], { n: 20, m: 'frame' }); hoop(k, 1.25, .26, .2, { n: 20, m: 'main' }); k.lathe([[.95, .05], [0, .1]], { n: 18, m: 'ink' }); k.at(0, .1, 0, () => hoop(k, .62, .12, .1, { n: 16, m: 'glow' })); k.around(3, () => k.at(0, .2, .75, () => k.box(.3, .24, 1.1, { m: 'trim', b: .06 }))) }, 0)
    // the jet below its tail
    k.mirror(() => k.at(.75, 1.8, -4.0, () => { k.lathe([[.4, .6], [.62, .3], [.66, -.6], [.5, -.8]], { n: 10, axis: 'y', m: 'metal' }); k.lathe([[.5, -.74], [0, -.9]], { n: 10, m: 'glass' }) }, [.7, 0, 0]))
  })
  // six legs that hang below the shell: two long ones in front, two at each side
  rig.add('drive', root, k => k.mirror(() => {
    const leg = (x, y, z, out, fwd, l, w) => {
      const p = [x + out * .5, y - .9, z + fwd * .4], q = [x + out * .75, y - l * .62, z + fwd], e = [x + out * .35, y - l, z + fwd * 1.15]
      blade(k, [[x - out * .3, y + .4, z - .2, w * .9, w * .7], [...p, w * 1.1, w * .8]], { m: 'frame', ref: [0, -.2, -1] })
      const T = blade(k, [[p[0], p[1] + .5, p[2], w, w * .66], [...p.map((c, i) => (c + q[i]) / 2), w * 1.15, w * .74], [...q, w * .86, w * .6]], { m: 'main', ref: [0, -.2, -1] }); inlay(k, T, { u: [.5, 1.6], w: .5, m: 'panel' })
      k.at(...q, () => { k.lathe([[0, -w * .9], [w * .62, -w * .84], [w * .62, w * .84], [0, w * .9]], { axis: 'z', n: 10, m: 'metal' }); k.at(w * .62, 0, 0, () => k.box(.14, .3, .3, { m: 'glow', b: .03 })) })
      blade(k, [[q[0], q[1] + .2, q[2], w * .8, w * .56], [(q[0] + e[0]) / 2 + out * .16, (q[1] + e[1]) / 2, (q[2] + e[2]) / 2, w * .74, w * .5], [...e, w * .16, w * .14]], { m: 'main', ref: [0, -.2, -1] })
    }
    leg(1.2, -.4, 4.5, .5, 1.1, 4.0, .62); leg(2.7, .1, 2.6, 1.3, .5, 4.7, .86); leg(2.5, .3, -.2, 1.5, -.6, 4.2, .76)
    // small feelers in front, and lamps between them
    for (const [x, z, l] of [[.35, 5.2, 1.5], [.75, 4.6, 1.9]]) blade(k, [[x, -.9, z, .2, .2], [x + .1, -1.2 - l * .5, z + .4, .17, .17], [x, -1.0 - l, z + .2, .02, .03]], { m: 'metal' }); k.at(.62, -.75, 5.75, () => k.box(.3, .18, .2, { m: 'glow', b: .03 }), [0, .3, 0])
  }))
  rig.main = { group: root, move: {}, mouth: [[0, -.6, 5.8]] }
  rig.sockets = {}
} }

const UNSC = { main: '#6b774b', frame: '#3b3d3e', trim: '#9aa67a', panel: '#4e583c', metal: '#8d918f', rubber: '#292a2b', glow: '#8df0ff', accent: '#dcdcd2', ink: '#0d0e0d', glass: '#48587a' }
// ---------------------------------------------------------------- Colossus: a very tall thin walker with a torso like the nose of a jet, a railgun longer than itself on the left shoulder and two shields as long as its arm on the right
models['hw2.johnson.colossus'] = { paint: UNSC, build(rig, u) {
  const leg = {
    hip(k) { k.lathe([[0, -1.1], [.9, -1.1], [1.05, -.9], [1.05, .7], [.85, .95], [0, .95]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] }) },
    thigh(k, a) {
      k.lathe([[.6, -a], [.6, 0]], { n: 10, m: 'frame' }); k.at(.25, -a + .55, .1, () => k.loft([{ y: 0, p: rect(1.5, 1.7, .35) }, { y: 1.0, p: rect(1.95, 2.3, .5) }, { y: a - .3, p: rect(2.15, 2.6, .55) }, { y: a + .35, p: rect(1.6, 1.9, .5), hi: true }], { m: 'main' }))
      front(k, .25, -.35, 1.36, () => k.plate(both([[.7, -.4], [.8, .8], [.5, 1.6]]), .26, { m: 'trim', b: .08 }), -.02); k.at(1.3, -.9, .1, () => k.box(.2, 1.1, 1.3, { m: 'panel', b: .06 }))
    },
    knee(k) { k.lathe([[0, -.75], [.62, -.75], [.74, -.6], [.74, .6], [.62, .75], [0, .75]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); fin(k, [[.3, -.7], [.95, -.3], [1.05, .5], [.7, 1.1], [.3, .8]], .9, { m: 'main', b: .16 }) },
    shin(k, b) {
      k.lathe([[.36, -b], [.42, -b * .6], [.55, 0]], { n: 10, m: 'frame' }); fin(k, [[.2, -.5], [.85, -.7], [.72, -b * .5], [.48, -b + .5], [.1, -b + .3], [-.1, -b * .6]], 1.0, { m: 'main', b: .16 })
      k.mirror(() => k.at(.62, 0, 0, () => fin(k, [[.3, -.9], [-.7, -.7], [-1.15, -1.6], [-.6, -b * .72], [-.1, -b * .8]], .3, { m: 'panel', b: .08 }))); k.at(0, -b * .3, -.6, () => k.box(.5, 1.6, .5, { m: 'metal', b: .1 })); k.at(0, -1.5, .84, () => k.box(.3, .18, .1, { m: 'glow', b: .02 }))
    },
    foot(k, h) {
      k.lathe([[0, -.62], [.46, -.62], [.56, -.5], [.56, .5], [.46, .62], [0, .62]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] }); k.at(0, -.35, .35, () => k.box(1.5, .6, 1.0, { m: 'main', b: .14 }), [.4, 0, 0])
      k.mirror(() => k.at(.45, 0, .3, () => { fin(k, [[0, .1], [.8, -.05], [1.7, -h + .55], [2.4, -h], [1.3, -h], [.6, -h + .3], [0, -h + .35]], .58, { m: 'metal', b: .12 }); fin(k, [[.5, .22], [.95, .1], [1.75, -h + .75], [1.2, -h + .6]], .44, { m: 'main', b: .1 }) }, [0, .2, 0])); fin(k, [[0, 0], [-.6, .1], [-1.2, -h + .4], [-1.5, -h], [-.8, -h], [-.2, -h + .35]], .7, { m: 'metal', b: .12 })
    },
  }
  const f = walk(rig, u.side, { stride: 6, duty: .6, lift: 1.3, bob: .16, sway: .3, tilt: .02, rams: false, make: leg, legs: [1, -1].map((s, i) => ({ s, hip: [s * 1.75, 7.7, 0], foot: [s * 3.2, i ? -1.4 : 1.6], a: 3.3, b: 4.0, h: 1.0, bend: 1, yaw: s * .2, at: i * .5 })) })
  rig.add('body', f, k => {
    // the hips, and the long green piece that hangs between the legs
    block4(k, 0, 7.0, 0, 1.9, 1.5, 2.0, 'frame'); fin(k, [[-.9, 8.0], [1.2, 8.2], [1.5, 7.3], [1.0, 5.4], [.3, 4.9], [-.5, 5.5]], 1.25, { m: 'main', b: .2 }); fin(k, [[1.3, 8.3], [1.75, 7.4], [1.3, 6.0], [1.0, 6.0]], .7, { m: 'trim', b: .1 }); k.at(0, 5.0, .55, () => k.lathe([[0, -.85], [.42, -.85], [.5, -.7], [.5, .7], [.42, .85], [0, .85]], { axis: 'x', n: 12, m: 'metal', hi: [1, 3] }))
  })
  const tur = rig.node(f, [0, 8.4, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.1, -.2], [1.1, .4], [.85, .6], [.85, 1.4]], { n: 14, m: 'frame', hi: [1] })
    // the torso: broad shoulders that run into a low nose, a dark roof on it
    hull(k, [sec(-2.3, [1.7, 4.0], [2.3, 3.5, 2.0], [1.3, 1.3]), sec(-.6, [1.9, 4.2], [2.7, 3.6, 1.9], [1.4, 1.0]), sec(1.3, [1.25, 3.55], [1.9, 2.9, 1.5], [.95, .8]), sec(3.3, [.5, 2.05], [.85, 1.75, 1.1], [.45, .8])], { m: 'main' })
    skin(k, [[-.9, 1.05, 4.3], [.6, 1.0, 4.0], [1.9, .72, 3.25], [2.9, .34, 2.5]].map(([z, w, y]) => [[-w, y - .3, z], [-w, y - .02, z], [-w * .72, y + .12, z], [w * .72, y + .12, z], [w, y - .02, z], [w, y - .3, z]]), { m: 'glass' }); k.mirror(() => k.tube([[1.02, 4.32, -.95], [1.0, 3.98, .6], [.74, 3.22, 1.95], [.36, 2.5, 2.95]], .13, { m: 'trim', n: 6, step: 3 }))
    k.mirror(() => { k.at(1.75, 4.0, -.5, () => k.box(.62, .3, 1.5, { m: 'ink', b: .06 }), [.06, 0, -.55]); k.at(.55, 1.55, 3.25, () => k.box(.42, .26, .3, { m: 'glow', b: .05 }), [0, .3, 0]); k.at(1.95, 2.4, 1.2, () => k.box(.2, .8, 1.8, { m: 'panel', b: .06 }), [0, -.34, 0]) }); k.at(0, 1.3, 3.4, () => k.box(.8, .5, .5, { m: 'metal', b: .1 }))
    // two packs on its back with raised tips
    k.mirror(() => k.at(1.15, 4.3, -2.0, () => { block4(k, 0, -.2, 0, 1.7, 1.15, 1.8, 'metal'); k.at(0, .98, 0, () => k.box(.8, .16, .8, { m: 'ink', b: .03 })); k.at(1.15, .75, -.1, () => { k.box(.95, .2, 1.0, { m: 'metal', b: .06 }); k.at(.5, 0, 0, () => k.box(.2, .22, .8, { m: 'glow', b: .03 })) }, [0, 0, .75]) }))
    k.mirror(() => { k.lathe([[0, 2.2], [.8, 2.2], [.95, 2.4], [.95, 3.0], [.7, 3.2], [.7, 3.6]].map(([r, x]) => [r, x]), { axis: 'x', n: 14, m: 'frame' }) })
  }, {})
  rig.add('turret', rig.node(tur, [0, 0, 0]), k => {
    // the right arm: a square shoulder, a dark ram, and two long shields side by side
    k.at(-4.15, 3.0, 0, () => { block4(k, 0, -1.0, 0, 1.9, 2.1, 2.2, 'main'); k.at(-.96, 0, .1, () => k.box(.16, .9, 1.2, { m: 'panel', b: .05 })); k.at(0, 1.12, .2, () => k.box(1.0, .12, 1.0, { m: 'trim', b: .04 })); k.at(0, -2.2, .1, () => { k.lathe([[0, -1.4], [.62, -1.4], [.72, -1.2], [.72, .6], [.55, 1.2]], { n: 12, m: 'metal' }) }); k.at(-.6, -1.9, .1, () => k.box(1.2, .9, 1.4, { m: 'frame', b: .14 })) })
    for (const [z, d] of [[1.05, .12], [-.95, 0]]) k.at(-5.45 - d, 1.2, z, () => {
      const pl = (x, y0, y1, w, th, m) => k.at(x, 0, 0, () => fin(k, [[-w, y0 + .3], [-w + .25, y0], [w - .25, y0], [w, y0 + .3], [w, y1 - .4], [w - .4, y1], [-w + .3, y1], [-w, y1 - .3]], th, { m, b: .1 }))
      pl(0, -5.0, 1.4, .82, .42, 'main'); pl(-.1, -1.2, 3.9, .9, .62, 'metal'); pl(-.34, 1.6, 3.7, .74, .4, 'accent'); pl(-.24, -4.6, -1.5, .5, .3, 'panel'); k.at(-.36, 0, 0, () => k.one(() => { for (const y of [.9, .4, -.1]) k.at(0, y, 0, () => k.box(.1, .16, .9, { m: 'ink', b: 0 })) }))
    }, [.06, .08, -.16])
  })
  // one more plate on the outside of the right thigh
  rig.add('drive', f, k => k.at(-3.9, 7.0, .3, () => { fin(k, [[-1.0, 1.2], [1.0, 1.4], [1.25, .4], [.8, -2.6], [.1, -3.2], [-.7, -2.4], [-1.1, 0]], .42, { m: 'main', b: .12 }); k.at(-.26, .2, .05, () => fin(k, [[-.6, .7], [.7, .8], [.8, .1], [.45, -1.9], [-.35, -1.7]], .2, { m: 'trim', b: .06 })) }, [0, 0, -.2]))
  // the left arm: a square shoulder and a long housing with a thin barrel
  rig.second = rig.add('secondary', tur, k => {
    k.at(4.15, 3.0, 0, () => { block4(k, 0, -1.0, 0, 1.9, 2.1, 2.2, 'main'); k.at(.96, 0, .1, () => k.box(.16, .9, 1.2, { m: 'panel', b: .05 })); k.at(.15, -1.8, 0, () => k.lathe([[.6, -.9], [.6, .9]], { n: 12, m: 'metal' })) })
    k.at(4.35, .55, 0, () => { k.lathe([[0, -.9], [.78, -.9], [.9, -.75], [.9, .75], [.78, .9], [0, .9]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); fin(k, [[-.9, .3], [.2, 1.0], [3.4, .95], [4.2, .4], [3.9, -.1], [-.7, -.3]], 1.5, { m: 'main', b: .2 }); fin(k, [[-.4, -.2], [3.9, 0], [4.2, -.5], [2.9, -1.1], [.3, -1.0]], 1.15, { m: 'metal', b: .16 }); k.at(-.78, .45, 1.6, () => k.box(.14, .5, 1.9, { m: 'panel', b: .05 })); k.at(.78, .45, 1.6, () => k.box(.14, .5, 1.9, { m: 'panel', b: .05 })); k.moving('recoil', [0, 0, 4], () => { k.at(0, -.1, 4.0, () => { k.rod(.24, 2.8, { m: 'frame' }); k.at(0, 0, 2.6, () => k.lathe([[.36, 0], [.36, .4], [.2, .4], [.2, .1], [0, .1]], { axis: 'z', n: 10, m: 'metal' })) }) }); fin(k, [[3.9, -.3], [5.2, -.5], [4.6, -1.1], [4.0, -.9], [4.7, -.65]], .2, { m: 'metal', b: .04 }) })
  })
  rig.second = { ...rig.second, mouth: [[4.35, .45, 7.1]] }
  // the railgun over it: a breech, two rails, and a round dish at its side
  const gun = rig.add('main', rig.node(tur, [4.15, 5.35, 0]), k => {
    block4(k, 0, -1.3, -.2, 1.3, .9, 1.7, 'frame'); k.lathe([[.7, -.5], [.7, 0]], { n: 12, m: 'metal' })
    k.moving('recoil', [0, .7, 0], () => k.at(0, .85, 0, () => {
      fin(k, [[-3.6, .8], [-3.1, 1.05], [1.5, .95], [2.1, .6], [2.1, -.4], [1.2, -.85], [-2.4, -.85], [-3.6, -.3]], 1.5, { m: 'metal', b: .18 }); fin(k, [[-2.9, 1.0], [-2.4, 1.28], [.7, 1.2], [1.2, .95]], .9, { m: 'panel', b: .1 }); k.mirror(() => { k.at(.78, .1, -.8, () => k.box(.14, .7, 3.0, { m: 'frame', b: .05 })); k.at(.86, .15, -.9, () => k.box(.1, .24, 2.2, { m: 'glow', b: .03 })) })
      for (const [y, h] of [[.48, .52], [-.32, .52]]) k.at(0, y, 5.3, () => { k.box(1.05, h, 7.2, { m: 'frame', b: .12 }) }); k.at(0, .1, 5.0, () => k.box(.5, .5, 6.8, { m: 'glass', b: .05 })); for (const [z, m] of [[2.6, 'metal'], [5.2, 'metal']]) k.at(0, .08, z, () => k.box(1.4, 1.5, .62, { m, b: .14 })); k.at(0, .08, 8.7, () => { k.box(1.3, 1.45, .7, { m: 'trim', b: .16 }); k.at(0, 0, .3, () => k.box(.5, .4, .14, { m: 'glow', b: .03 })) })
      k.at(1.15, .9, .9, () => { k.lathe([[.28, -.6], [.34, 0]], { axis: 'x', n: 10, m: 'metal' }); k.lathe([[0, 0], [.5, .05], [1.05, .3], [1.15, .42], [1.0, .4], [.4, .2], [0, .2]], { axis: 'z', n: 18, m: 'accent' }) })
    }))
  })
  rig.main = { ...gun, mouth: [[0, .95, 9.2]] }
  rig.sockets = {}
  return { tur }
} }
/** A block with cut corners at x, y, z. */
function block4(k, x, y, z, w, h, l, m) { k.at(x, y, z, () => block(k, w, h, l, m, { c: Math.min(w, l) * .18, t: .86 })) }

// ---------------------------------------------------------------- Jackrabbit: a trike: two wheels far out in front on long armoured arms, one fat wheel behind, a narrow open cockpit, and a grenade launcher on a post at the back
models['hw2.unsc.jackrabbit'] = { paint: { ...UNSC, main: '#647a3c', trim: '#8aa258', panel: '#4b5b2e', glass: '#3f6f80', glow: '#fff1c4' }, build(rig) {
  wheels(rig, { at: [[1.6, 4.7, 1.45, 1.05], [0, -4.6, 1.75, 1.75]], steer: 3, look(k, r, w) {
    tyre(k, r, w, { blocks: 0 }); k.one(() => { for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2; for (const s of [-1, 1]) k.at(s * w * .24, Math.cos(a + s * .12) * r, Math.sin(a + s * .12) * r, () => k.box(w * .46, .2, r * .3, { m: 'rubber', b: .04 }), [a, 0, s * -.05]) } })
    for (const s of [1, -1]) k.lathe([[r * .64, w * .38 * s], [r * .6, w * .47 * s], [r * .5, w * .47 * s], [r * .44, w * .34 * s], [r * .2, w * .36 * s], [r * .17, w * .52 * s], [0, w * .54 * s]], { axis: 'x', n: 16, m: s > 0 ? 'trim' : 'trim' })
  } })
  rig.add('body', null, k => {
    // the arms to the front wheels: a plate on the outside with a white mark, a bar in front, and a dark beam inside
    k.mirror(() => {
      k.at(2.62, 0, 0, () => { fin(k, [[-.2, 2.1], [.5, 3.05], [1.7, 2.75], [4.6, 2.2], [5.2, 1.85], [5.2, 1.05], [2.6, .75], [.7, .8]], .55, { m: 'main', b: .14 }); k.at(.24, 0, 0, () => { for (const z of [2.9, 3.5]) fin(k, [[z, 2.1], [z + .3, 2.05], [z + .7, 1.5], [z + .25, 1.0], [z - .05, 1.0], [z + .4, 1.5]], .16, { m: 'accent', b: .03 }); fin(k, [[.6, 2.5], [1.6, 2.4], [2.3, 1.7], [1.7, 1.1], [.7, 1.2], [.2, 1.9]], .16, { m: 'trim', b: .05 }) }) })
      k.tube([[2.62, 2.0, 4.9], [2.62, 2.05, 6.3], [2.55, 1.6, 6.6], [2.62, 1.1, 6.3], [2.62, 1.0, 4.9]], .15, { m: 'metal', step: 3 }); k.at(2.62, 1.55, 5.6, () => k.box(.5, .5, .7, { m: 'glow', b: .1 })); k.at(2.1, 1.45, 4.7, () => k.lathe([[.3, -.2], [.3, .3]], { axis: 'x', n: 10, m: 'metal' }))
      k.at(1.9, 1.9, .9, () => k.box(1.5, 1.5, 1.7, { m: 'main', b: .26 }), [0, .1, 0]); k.tube([[.75, 1.7, 2.4], [.72, 1.75, 3.6], [.95, 1.5, 4.7]], .3, { m: 'frame', n: 6 }); k.tube([[.5, 2.2, 2.4], [.55, 2.2, 3.7]], .15, { m: 'metal' })
      // the mud guard on the back half of each front wheel
      skin(k, [.35, .8, 1.25, 1.7].map(a => { const p = r => [Math.cos(a) * r + 1.45, 4.7 - Math.sin(a) * r]; const [y0, z0] = p(1.62), [y1, z1] = p(1.82); return [[1.02, y0, z0], [1.02, y1, z1], [2.2, y1, z1], [2.2, y0, z0]] }), { m: 'main' })
    })
    // the tub, its nose and the cowl over the back wheel
    hull(k, [sec(-3.4, [.7, 3.3], [1.15, 2.9, 2.1], [.8, 1.8]), sec(-2.2, [1.15, 2.3], [1.5, 2.0, 1.1], [1.0, .8]), sec(.8, [1.15, 1.9], [1.5, 1.6, 1.0], [1.0, .7]), sec(1.5, [1.15, 2.9], [1.55, 2.5, 1.2], [1.0, .8]), sec(3.2, [.75, 2.15], [1.05, 1.9, 1.3], [.7, 1.1])], { m: 'main' })
    skin(k, [[3.35, .72, 2.1, 1.7], [2.5, 1.0, 2.75, 2.2], [1.5, 1.3, 3.35, 2.5], [.9, 1.35, 3.2, 2.4]].map(([z, w, y, l]) => [[-w - .1, l, z], [-w, y - .25, z], [-w * .7, y, z], [w * .7, y, z], [w, y - .25, z], [w + .1, l, z]]), { m: 'main', hi: [1, 3] }); fin(k, [[3.3, 2.15], [2.5, 2.8], [1.7, 3.3], [1.7, 3.1], [2.5, 2.6], [3.2, 2.0]], .7, { m: 'trim', b: .05 })
    skin(k, [[-2.6, .85, 3.7, 2.8], [-3.6, .95, 3.9, 3.1], [-4.7, .9, 3.8, 3.4], [-5.6, .6, 3.4, 3.2]].map(([z, w, y, l]) => [[-w - .15, l, z], [-w, y - .2, z], [-w * .7, y, z], [w * .7, y, z], [w, y - .2, z], [w + .15, l, z]]), { m: 'main', hi: [1, 3] })
    // the plates beside the back wheel
    k.mirror(() => { k.at(1.2, 0, 0, () => { fin(k, [[-3.0, 2.9], [-3.3, 1.2], [-4.0, 1.0], [-5.1, 1.2], [-5.4, 2.1], [-4.7, 2.7], [-3.6, 3.2]], .4, { m: 'main', b: .12 }); k.at(.2, 0, 0, () => fin(k, [[-3.6, 2.4], [-3.7, 1.6], [-4.8, 1.6], [-4.9, 2.1], [-4.4, 2.4]], .16, { m: 'trim', b: .05 })) }); k.at(1.35, 1.0, -2.2, () => { k.lathe([[.3, -1.0], [.36, -.8], [.36, .8], [.24, 1.0]], { axis: 'z', n: 10, m: 'metal' }) }) })
    // the open cockpit: the window, the bars, the seat
    skin(k, [[1.35, 1.02, 3.35], [-.45, .78, 4.75]].map(([z, w, y]) => [[-w, y - .06, z - .04], [-w, y + .06, z + .04], [w, y + .06, z + .04], [w, y - .06, z - .04]]), { m: 'glass' })
    k.mirror(() => { k.tube([[1.12, 3.25, 1.45], [.86, 4.8, -.5], [.95, 4.75, -1.6], [1.0, 3.6, -3.0]], .15, { m: 'metal', step: 5 }); k.tube([[1.25, 2.8, .9], [1.3, 3.5, -.3], [.92, 4.75, -1.4]], .12, { m: 'frame', step: 4 }) }); k.at(0, 4.82, -.55, () => k.box(1.8, .2, .55, { m: 'main', b: .07 })); k.tube([[-.95, 4.72, -1.6], [.95, 4.72, -1.6]], .14, { m: 'metal' })
    k.at(0, 2.35, -.3, () => k.box(1.9, .3, 2.6, { m: 'frame', b: .08 })); k.at(0, 3.2, -1.9, () => { k.box(1.6, 2.4, .5, { m: 'frame', b: .14 }); k.one(() => { for (const y of [-.7, -.2, .3, .8]) k.at(0, y, .27, () => k.box(1.3, .3, .1, { m: 'rubber', b: .04 })) }) }, [-.22, 0, 0])
    // the driver
    k.at(-.1, 2.6, -1.0, () => { hide(k, form([[0, 0, .1, .6, .5, .5], [0, .8, 0, .7, .45, .5], [0, 1.25, -.05, .5, .35, .4]], [1, 0, 0]), { m: 'trim', n: 10 }); k.at(0, 1.72, .08, () => { ball(k, .48, { m: 'main', n: 12 }); k.at(0, -.04, .3, () => k.box(.62, .3, .34, { m: 'accent', b: .08 })) }); k.mirror(() => { taper(k, [[.7, .95, 0, .24], [.95, .5, .6, .2], [.45, .55, 1.4, .16]], { m: 'trim', n: 7 }); taper(k, [[.35, .1, .2, .3], [.5, .45, 1.2, .27], [.5, -.05, 2.0, .2]], { m: 'panel', n: 7 }) }) })
    k.at(0, 3.75, -3.2, () => { block4(k, 0, 0, 0, 1.2, .5, 1.3, 'frame') })
  })
  const tur = rig.node(null, [0, 4.2, -3.2])
  rig.add('turret', tur, k => { k.lathe([[.5, 0], [.5, .2], [.3, .35], [.3, 1.2], [0, 1.2]], { n: 12, m: 'metal', hi: [1] }); k.mirror(() => k.at(.45, 1.35, 0, () => fin(k, [[-.35, -.6], [.35, -.6], [.3, .5], [-.3, .5]], .2, { m: 'metal' }))) })
  const gun = rig.add('main', tur, k => k.at(0, 1.65, 0, () => k.moving('recoil', [0, 0, 0], () => {
    // a drum of grenades, a slotted jacket and a short thick barrel
    fin(k, [[-1.6, .3], [-1.2, .62], [1.0, .6], [1.5, .3], [1.5, -.25], [.9, -.45], [-1.3, -.45], [-1.6, -.2]], .95, { m: 'main', b: .14 }); k.at(.55, -.05, -.65, () => { k.lathe([[0, -.2], [.95, -.2], [1.05, -.05], [1.05, .5], [.9, .68], [0, .68]], { axis: 'x', n: 18, m: 'main', hi: [1, 3] }); k.lathe([[.6, .66], [.5, .8], [0, .8]], { axis: 'x', n: 14, m: 'trim' }) }); k.at(0, .66, -.3, () => k.box(.5, .2, 1.6, { m: 'trim', b: .05 }))
    k.at(0, .05, 2.3, () => { k.box(.75, .75, 1.9, { m: 'main', b: .2 }); k.mirror(() => k.one(() => { for (const z of [-.5, .05, .6]) k.at(.38, .05, z, () => k.box(.06, .26, .32, { m: 'ink', b: 0 })) })) }); k.at(0, .05, 3.2, () => k.lathe([[.27, 0], [.27, .5], [.4, .6], [.4, 1.2], [.28, 1.25], [.22, 1.2], [.22, .7], [0, .7]], { axis: 'z', n: 12, m: 'frame', hi: [3] }))
  })))
  rig.main = { ...gun, mouth: [[0, 1.7, 4.5]] }
  rig.sockets = {}
  return { tur }
} }

/** A Grunt, two units high, with the cone of gas on its back. arm: how high its left hand goes. */
const grunt = (k, arm = 0) => {
  k.mirror(s => { taper(k, [[.28, .75, 0, .26], [.42, .42, .12, .24], [.36, .1, -.02, .17]], { m: 'accent', n: 8 }); k.at(.36, .08, .12, () => k.box(.34, .18, .55, { m: 'metal', b: .06 })); const h = s > 0 ? arm : 0; taper(k, [[.5, 1.35, .15, .22], [.78, 1.0 + h * .5, .35, .2], [.6, .85 + h, .8, .17]], { m: 'accent', n: 8 }); k.at(.55, 1.42, .08, () => ball(k, .27, { m: 'main', n: 10 })) })
  hide(k, form([[0, .6, .05, .36, .36, .36], [0, 1.0, .1, .52, .46, .42], [0, 1.45, .22, .5, .42, .4], [0, 1.65, .3, .24, .24, .2]], [1, 0, 0]), { m: 'main', n: 12 })
  k.at(0, 1.62, .55, () => { ball(k, .36, { m: 'accent', n: 12 }); k.at(0, -.08, .24, () => k.box(.36, .3, .34, { m: 'metal', b: .1 })); k.mirror(() => k.at(.18, .1, .28, () => k.box(.13, .12, .12, { m: 'glow', b: .02 }))) })
  k.at(0, 1.1, -.42, () => { k.lathe([[0, -.45], [.42, -.4], [.5, -.1], [.42, .5], [.2, 1.15], [.05, 1.5], [0, 1.5]], { n: 10, m: 'main' }); k.lathe([[.5, -.12], [.55, -.05], [.53, .1], [.46, .14]], { n: 10, m: 'metal' }); k.lathe([[.27, .95], [.29, 1.0], [.2, 1.25]], { n: 10, m: 'glow' }) }, [-.28, 0, 0])
}
// ---------------------------------------------------------------- Methane Wagon: two pairs of great tyres in front under red blades, a round platform with Grunts on it, and three gas barrels with lit rings that fan out behind
models['hw2.yapyap.methane-wagon'] = { paint: { ...BANISHED, main: '#b03029', frame: '#3b3c42', trim: '#c6ccd2', panel: '#7c2020', metal: '#90969d', rubber: '#2b2b30', glow: '#d9ff52', accent: '#a58a68', glass: '#9fe85a' }, build(rig) {
  const Z = 2.5, R = 2.1, at = [[2.0, Z, R, 1.25], [3.7, Z, R, 1.25]]
  wheels(rig, { at, steer: 99, look(k, r, w) {
    tyre(k, r, w, { blocks: 0, wall: .5 }); k.one(() => { for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2; for (const s of [-1, 1]) k.at(s * w * .22, Math.cos(a + s * .1) * r, Math.sin(a + s * .1) * r, () => k.box(w * .5, .24, r * .22, { m: 'rubber', b: .05 }), [a, s * .3, 0]) } })
    for (const s of [1, -1]) k.lathe([[r * .54, w * .36 * s], [r * .5, w * .46 * s], [r * .3, w * .42 * s], [r * .24, w * .52 * s], [0, w * .52 * s]], { axis: 'x', n: 14, m: 'frame' })
  } })
  rig.add('body', null, k => {
    /** A blade that follows the tyre from angle a to b (0 is in front, PI / 2 on top), between two radii. */
    const arc = (x, a, b, r0, r1, th, m, tip) => { const n = 7, P = (t, r) => { const q = a + (b - a) * t / n; return [Z + Math.cos(q) * r, R + Math.sin(q) * r] }; k.at(x, 0, 0, () => fin(k, [...(tip ? [tip] : []), ...Array.from({ length: n + 1 }, (_, i) => P(i, r1)), ...Array.from({ length: n + 1 }, (_, i) => P(n - i, r0))], th, { m, b: .1 })) }
    k.mirror(() => {
      for (const [x, w] of [[1.18, .4], [2.85, .5], [4.52, .42]]) {
        arc(x, .05, 2.7, 1.5, 2.35, w * .8, 'frame'); arc(x, .55, 1.5, 2.1, 2.62, w, 'main'); arc(x, 1.58, 2.3, 2.1, 2.62, w, 'main'); arc(x, .6, 1.35, 2.5, 2.8, w * .7, 'trim')
        // the red nose of the blade, bent down to a point before the tyre
        k.at(x, 0, 0, () => fin(k, [[Z + 1.85, R + 1.75], [Z + 2.55, R + 1.0], [Z + 2.75, R + .1], [Z + 2.45, R - 1.0], [Z + 2.2, R - .1], [Z + 1.95, R + .5]], w * 1.5, { m: 'main', b: .14 })); k.at(x, R + .75, Z + 2.62, () => k.box(w * 1.3, .9, .24, { m: 'trim', b: .06 }), [-.34, 0, 0])
      }
      // the ram low in front, and the arm that carries the wheels
      blade(k, [[2.85, 1.35, Z + 1.7, .6, .5], [2.85, .95, Z + 2.8, .5, .34], [2.85, .55, Z + 4.1, .03, .05]], { m: 'main' }); k.at(1.5, R, Z, () => k.lathe([[.55, -1.5], [.55, 2.2]], { axis: 'x', n: 12, m: 'frame' })); k.at(1.35, 2.1, .2, () => k.box(1.5, 1.4, 2.6, { m: 'frame', b: .2 }), [0, .2, 0])
      // the wing on the outside: red plates that end in grey tips
      const W = blade(k, [[4.6, 2.7, Z - .1, 1.5, .24], [5.4, 2.3, Z - .6, 1.35, .22], [6.2, 1.9, Z - 1.4, 1.0, .18], [7.1, 1.7, Z - 2.7, .2, .1]], { m: 'main', up: [0, 1, 0], seg: 2 }); inlay(k, W, { u: [.5, 2.2], w: .5, m: 'panel' })
      for (const [x, z, l] of [[5.7, Z + .3, 1.5], [6.4, Z - .9, 1.6]]) blade(k, [[x - .7, 2.15 - (x - 5.7) * .4, z - .3, .22, .2], [x + .2, 1.7 - (x - 5.7) * .3, z + .1, .26, .2], [x + l * .7, 1.45, z - .2, .03, .05]], { m: 'trim', up: [0, 1, 0] })
    })
    // the middle: a red nose in long plates under a grey cap
    hull(k, [sec(-3.8, [1.5, 2.7], [2.3, 2.3, 1.1], [1.4, .7]), sec(-1.6, [1.8, 2.8], [2.5, 2.4, 1.1], [1.6, .7]), sec(.6, [1.1, 3.2], [1.4, 2.7, 1.3], [.9, 1.0]), sec(3.0, [.6, 2.3], [.9, 2.0, 1.3], [.5, 1.0])], { m: 'frame' })
    skin(k, [[-.1, 1.15, 3.95], [.9, 1.1, 3.85], [2.4, .85, 2.95], [3.7, .4, 1.7]].map(([z, w, y]) => both([[0, y], [w * .6, y - .08], [w, y - .5], [w * .9, y - 1.0]]).map(([a, b]) => [a, b, z])), { m: 'main', hi: [] }); k.mirror(() => k.at(.42, 3.35, 2.0, () => k.box(.16, .12, 2.4, { m: 'panel', b: .03 }), [.62, -.08, 0])); fin(k, [[1.3, 3.75], [.7, 4.35], [-.5, 4.45], [-.9, 3.8]], 1.5, { m: 'trim', b: .2 }); fin(k, [[3.6, 1.75], [2.4, 3.0], [1.2, 3.8], [1.2, 3.6], [2.4, 2.8], [3.5, 1.6]], .3, { m: 'trim', b: .04 })
    // the platform
    k.at(0, 3.0, -1.9, () => { k.lathe([[2.2, -.6], [2.45, -.1], [2.45, .12], [2.25, .24], [0, .24]], { n: 24, m: 'metal', hi: [2] }); k.lathe([[1.9, .22], [1.95, .3], [1.75, .3]], { n: 24, m: 'frame' }); k.one(() => { for (const x of [-1.2, -.6, 0, .6, 1.2]) k.at(x, .25, 0, () => k.box(.12, .06, 2.6 - Math.abs(x) * .6, { m: 'frame', b: 0 })) }) })
    k.mirror(() => { k.tube([[2.2, 3.1, -1.0], [2.3, 4.2, -1.3], [2.3, 4.2, -2.3], [2.2, 3.1, -2.7]], .11, { m: 'trim', step: 3 }) })
    // the back: a dark collar with red plates, and the feet it glides on
    k.at(0, 2.2, -4.0, () => { k.loft([{ y: -1.3, p: both([[1.8, 1.2], [2.3, 0], [1.6, -1.5]]) }, { y: .3, p: both([[2.3, 1.2], [2.9, 0], [2.0, -1.9]]) }, { y: 1.3, p: both([[2.0, .9], [2.5, -.1], [1.7, -1.6]]), hi: true }], { m: 'frame' }); k.mirror(() => { k.at(1.75, 1.35, -.3, () => k.plate([[-.8, .9], [.9, .8], [1.2, -.2], [.3, -1.1], [-.7, -.8]], .3, { m: 'main', b: .1 }), [.1, .3, -.2]); k.at(1.7, -1.6, -.3, () => k.plate([[-.6, 1.2], [1.0, 1.0], [1.5, -.4], [.6, -1.6], [-.6, -1.4]], .4, { m: 'metal', b: .1 })) }) })
    // three barrels on ribbed necks
    for (const [p, d] of [[[0, 3.4, -4.3], [0, .82, -.58]], [[1.7, 2.9, -4.1], [.74, .5, -.46]], [[-1.7, 2.9, -4.1], [-.74, .5, -.46]]]) aim(k, p, d, [0, 1, .001], () => {
      k.lathe([[.75, -.6], [.7, 0], [.62, .8], [.8, 1.6]], { axis: 'z', n: 12, m: 'rubber', soft: true }); for (const z of [-.1, .25, .6, .95]) k.at(0, 0, z, () => k.lathe([[.66, -.12], [.8, 0], [.66, .12]], { axis: 'z', n: 12, m: 'frame' }))
      k.at(0, 0, 1.3, () => { k.lathe([[0, 0], [.8, 0], [1.15, .3], [1.2, .75]], { axis: 'z', n: 16, m: 'metal' }); k.lathe([[1.16, .7], [1.16, 1.3]], { axis: 'z', n: 16, m: 'glow' }); k.lathe([[1.2, 1.25], [1.24, 1.35], [1.24, 2.1], [1.0, 2.5], [.55, 2.6], [.55, 2.5]], { axis: 'z', n: 16, m: 'metal', hi: [1, 3] }); k.lathe([[.56, 2.5], [.4, 2.66], [0, 2.7]], { axis: 'z', n: 12, m: 'glow' }); for (const a of [.7, 2.3, 3.9, 5.5]) k.at(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 1.85, () => { ball(k, .36, { m: 'metal', n: 8, rings: 6 }) }) })
    })
  })
  rig.add('crew', null, k => { k.at(-.75, 3.24, -1.5, () => grunt(k, .9), [0, -.25, 0], 1.05); k.at(.95, 3.24, -2.2, () => grunt(k, .3), [0, .3, 0], 1.05) })
  rig.main = { group: rig.node(null), move: {}, mouth: [[0, 2.4, 4.6]] }
  rig.sockets = {}
} }

/** Four legs that swing out to their feet: hips at x, y, z, feet at X, Z in front and Zb behind. */
const four = ({ x, y, z, X, Z, Zb = Z, a, b, h, w = 1 }) => [[1, 1, 0], [-1, -1, .02], [-1, 1, .5], [1, -1, .52]].map(([s, q, at]) => ({ s, hip: [s * x, y, q * z], foot: [s * X, q > 0 ? Z : -Zb], a, b, h, w, bend: 1, at }))
// ---------------------------------------------------------------- Scarab: a shell as big as a house that slopes down to a lit cutting ring in front, a hooded tower behind, on four legs in thick scales with claws
models['hw2.banished.scarab'] = { paint: BANISHED, build(rig, u) {
  const leg = {
    hip(k) { ball(k, 1.5, { m: 'frame', n: 14 }); k.lathe([[1.1, -1.75], [1.35, -1.5], [1.35, 1.5], [1.1, 1.75]], { axis: 'x', n: 14, m: 'metal', hi: [0, 2] }) },
    thigh(k, a) {
      // a dark beam that rises to the knee
      const L = limb([[-.2, 0, 1.0, 1.0, 1.0, 3], [a * .4, .1, 1.05, 1.1, 1.0, 3], [a * .8, .1, .9, 1.0, .9, 3], [a + .2, 0, .7, .8, .8, 3]]); hide(k, L, { m: 'frame', n: 12 }); cover(k, L, { u: [.35, 1.9], v: [-.95, .95], h: .3, m: 'metal' }); cover(k, L, { u: [2.0, 2.8], v: [-.9, .9], h: .24, m: 'main' }); for (const s of [1, -1]) cover(k, L, { u: [.7, 1.8], v: [s * 1.25, s * 1.9], h: .2, m: 'rubber' })
      k.at(0, -a * .45, 1.4, () => k.box(.34, .8, .16, { m: 'glow', b: .04 }))
    },
    knee(k) { k.lathe([[0, -1.25], [.9, -1.25], [1.1, -1.05], [1.1, 1.05], [.9, 1.25], [0, 1.25]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }) },
    shin(k, b) {
      // the shell of the leg: rows of thick scales, red ones low on it, dark works inside
      const L = limb([[-2.0, -.1, .5, .7, .5], [-1.1, .3, 1.15, 1.5, .9], [1.2, .9, 1.65, 1.75, 1.35], [3.6, .9, 1.7, 1.75, 1.4], [5.6, .4, 1.35, 1.4, 1.2], [b - .5, 0, .8, .9, .9]]); hide(k, L, { m: 'frame', n: 16 })
      for (const s of [1, -1]) {
        cover(k, L, { u: [.15, q => 1.35 + .3 * q], v: [s * .04, s * 1.25], h: .36, m: 'main', tip: .1, bulge: .12 }); cover(k, L, { u: [q => 1.45 + .2 * q, q => 2.6 - .25 * q], v: [s * .05, s * 1.0], h: .42, m: s > 0 ? 'trim' : 'main', tip: .14, bulge: .12 }); cover(k, L, { u: [1.1, q => 2.4 + .3 * q], v: [s * 1.1, s * 2.05], h: .3, m: 'main', bulge: .1 })
        cover(k, L, { u: [q => 2.65 - .2 * q, q => 3.75 - .4 * q], v: [s * .05, s * 1.05], h: .38, m: s > 0 ? 'panel' : 'main', tip: .14, bulge: .12 }); cover(k, L, { u: [2.6, q => 4.0 - .3 * q], v: [s * 1.12, s * 1.95], h: .28, m: s > 0 ? 'main' : 'panel', bulge: .08 }); cover(k, L, { u: [3.75, q => 4.8 - .4 * q], v: [s * .05, s * 1.3], h: .32, m: s > 0 ? 'main' : 'panel', tip: .16 })
      }
      k.at(0, 1.5, -.1, () => blade(k, [[0, -.6, .4, .7, .5], [0, .5, .1, .62, .5], [0, 1.4, -.5, .1, .1]], { m: 'metal' }))
    },
    foot(k, h) { ball(k, .85, { m: 'frame', n: 12 }); for (const [t, l] of [[-.75, 1], [.75, 1], [PI, .85]]) k.at(0, 0, 0, () => { fin(k, [[0, .45], [.9, .5], [1.7 * l, .1], [2.1 * l, -h + .5], [1.9 * l, -h], [1.4 * l, -h], [1.1 * l, -h + .8], [.4, -.35]], .85, { m: 'frame', b: .14 }); fin(k, [[.6, .66], [1.5 * l, .4], [1.95 * l, -h + .9], [1.4 * l, -.1]], .5, { m: 'metal', b: .1 }) }, [0, t, 0]) },
  }
  const f = walk(rig, u.side, { legs: four({ x: 3.6, y: 5.9, z: 2.3, X: 9.4, Z: 6.7, Zb: 6.5, a: 5.0, b: 7.4, h: 1.7 }), stride: 8, lift: 2, bob: .2, rams: false, make: leg })
  const S = form([[0, 8.6, -6.4, 1.4, .9, 1.5], [0, 8.1, -5.2, 2.9, 1.7, 2.1], [0, 7.2, -2.4, 4.2, 2.3, 2.4], [0, 6.4, .6, 4.6, 2.3, 2.2], [0, 5.3, 3.6, 3.8, 1.9, 1.7], [0, 4.2, 5.6, 2.4, 1.3, 1.2], [0, 3.6, 6.8, 1.1, .8, .8]])
  rig.add('body', f, k => {
    hide(k, S, { m: 'frame', n: 22, seg: 3 })
    for (const s of [1, -1]) {
      // the shell in big plates, a red border along the dark spine
      cover(k, S, { u: [.5, 1.75], v: [s * .5, s * 1.7], h: .36, m: 'main', bulge: .14 }); cover(k, S, { u: [1.85, q => 3.05 - .2 * q], v: [s * .72, s * 1.75], h: .4, m: 'trim', bulge: .16, tip: .1 }); cover(k, S, { u: [q => 3.15 - .2 * q, q => 4.15 - .3 * q], v: [s * .55, s * 1.6], h: .42, m: 'main', bulge: .16, tip: .12 }); cover(k, S, { u: [q => 4.2 - .2 * q, q => 5.25 - .4 * q], v: [s * .6, s * 1.6], h: .36, m: 'main', bulge: .12, tip: .1 })
      cover(k, S, { u: [2.75, 5.15], v: [q => s * (.2 + .1 * q), q => s * (.58 + .14 * Math.sin(q * 11))], h: .5, m: 'panel', na: 10 }); cover(k, S, { u: [1.0, 2.0], v: [s * .3, s * .72], h: .5, m: 'panel' }); cover(k, S, { u: [2.2, 3.6], v: [s * 1.78, s * 2.4], h: .24, m: 'metal' })
      on(k, S, 3.6, s * 1.35, .55, () => k.box(.24, .14, 1.0, { m: 'glow', b: .04 }), s * .4); on(k, S, 2.3, s * 1.3, .6, () => k.box(.24, .14, .9, { m: 'glow', b: .04 }), -s * .3)
    }
    // the spine: a dark channel with ribs and lamps
    for (const u of [3.0, 3.4, 3.8, 4.2, 4.6]) on(k, S, u, 0, .1, () => k.box(1.1, .5, .8, { m: 'metal', b: .1 })); for (const s of [1, -1]) on(k, S, 4.4, s * .06, .42, () => k.box(.16, .16, .6, { m: 'glow', b: .03 }))
    // the ring in the middle of its back
    on(k, S, 2.2, 0, .55, () => { hoop(k, 1.75, .34, .3, { n: 26, m: 'trim' }); k.lathe([[1.5, -.1], [1.3, .1], [0, .12]], { n: 22, m: 'ink' }); k.one(() => { for (const x of [-.6, 0, .6]) k.at(x, .16, 0, () => k.box(.22, .2, 1.8, { m: 'metal', b: .04 })) }); for (const a of [.7, 2.4, 3.9, 5.6]) k.at(Math.sin(a) * 1.75, .34, Math.cos(a) * 1.75, () => k.box(.5, .1, .26, { m: 'glow', b: .03 }), [0, a, 0]) })
    // the tower behind it: a hood of plates over a dark head with lamps
    const T = form([[0, 9.0, -5.0, 2.0, 1.8, 1.7, 2.8], [0, 10.6, -4.8, 1.8, 1.7, 1.6, 2.8], [0, 12.2, -4.3, 1.55, 1.7, 1.5, 2.8], [0, 13.0, -4.0, 1.0, 1.2, 1.0, 2.8]].reverse(), [1, 0, 0]); hide(k, T, { m: 'frame', n: 16 })
    cover(k, T, { u: [1.0, 2.9], v: [.75, 2 * PI - .75], h: .34, m: 'main', nb: 12 }); cover(k, T, { u: [.1, .95], v: [-2.2, 2.2], h: .42, m: 'main', nb: 10, bulge: .1 }); cover(k, T, { u: [1.3, 2.8], v: [-.6, .6], h: .2, m: 'metal' }); for (const s of [1, -1]) { cover(k, T, { u: [1.35, 1.75], v: [s * .16, s * .36], h: .34, m: 'glow', b: .04 }); cover(k, T, { u: [1.6, 2.8], v: [s * .8, s * 1.4], h: .5, m: 'panel' }) }
    k.mirror(() => { k.at(1.75, 11.9, -3.5, () => k.lathe([[0, -1.0], [.5, -1.0], [.56, -.8], [.56, .8], [.4, 1.0], [0, .8]], { axis: 'z', n: 12, m: 'frame', hi: [3] })); blade(k, [[2.0, 9.2, -5.4, .7, .24], [3.1, 10.6, -6.2, .6, .2], [3.7, 12.2, -7.2, .03, .05]], { m: 'panel', ref: [0, .3, 1] }) })
    // two round engines at each side of the ring
    k.mirror(() => { for (const [x, y, z] of [[3.6, 9.2, -3.8], [4.3, 8.2, -1.2]]) aim(k, [x, y, z], [.75, .6, -.1], [0, 0, 1], () => { k.lathe([[.9, -.8], [1.0, -.3], [1.0, .5], [.8, .75], [.66, .75], [.6, .5], [0, .5]], { axis: 'z', n: 16, m: 'metal', hi: [2] }); k.lathe([[.5, .48], [.3, .62], [0, .64]], { axis: 'z', n: 12, m: 'panel' }) }) })
  })
  // the head: dark jaws around the cutting ring, two red tusks beside it
  rig.main = rig.add('main', f, k => {
    k.at(0, 3.4, 6.7, () => {
      k.loft([{ y: -1.1, p: both([[.7, 1.2], [1.2, .2], [.9, -1.4]]) }, { y: .3, p: both([[1.0, 1.4], [1.6, .2], [1.2, -1.6]]) }, { y: 1.0, p: both([[.7, .8], [1.2, 0], [.9, -1.6]]), hi: true }], { m: 'frame' }); k.mirror(() => k.at(1.0, -.1, 1.0, () => k.box(.7, 1.3, 1.3, { m: 'metal', b: .2 }), [.2, .3, 0]))
      k.at(0, -.35, 1.35, () => { k.lathe([[1.0, -.3], [1.05, .2], [.8, .42], [.72, .3]], { axis: 'z', n: 18, m: 'metal', hi: [1] }); k.lathe([[.76, .28], [.66, .46], [.5, .46], [.46, .2]], { axis: 'z', n: 18, m: 'glow' }); k.lathe([[.48, .2], [0, .12]], { axis: 'z', n: 14, m: 'ink' }) }, [.3, 0, 0]); k.at(0, .75, 1.1, () => k.box(.3, .16, 1.3, { m: 'glow', b: .05 }), [.55, 0, 0])
    })
    k.mirror(() => { const J = blade(k, [[2.2, 4.6, 5.5, .7, .4], [2.6, 3.5, 6.9, .75, .36], [2.4, 2.2, 8.1, .5, .26], [1.7, 1.3, 8.7, .04, .05]], { m: 'panel', ref: [0, .5, .5] }); inlay(k, J, { u: [.3, 1.6], w: .4, m: 'main' }) })
  })
  rig.main.mouth = [[0, 2.9, 8.7]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Skitterer: a small red wedge on four short legs, a barrel with yellow marks across its back, and a hose from it to the gun on each side
models['hw2.colony.skitterer'] = { paint: { ...BANISHED, main: '#8b9097', panel: '#bf2a22', trim: '#c3c8ce', glow: '#f4f06a' }, build(rig, u) {
  const leg = {
    hip(k) { ball(k, .62, { m: 'frame', n: 12 }) },
    thigh(k, a) { fin(k, [[.35, .3], [.62, -.3], [.55, -a + .2], [-.3, -a - .2], [-.5, -.6], [-.3, .3]], .8, { m: 'frame', b: .12 }); fin(k, [[.42, -.3], [.8, -.5], [1.0, -a * .6], [1.2, -a - .6], [.45, -a - .2]], 1.3, { m: 'panel', b: .14 }); fin(k, [[.9, -.7], [1.1, -.85], [1.18, -a * .85], [.95, -a * .85]], .6, { m: 'trim', b: .05 }) },
    knee(k) { k.lathe([[0, -.55], [.4, -.55], [.48, -.45], [.48, .45], [.4, .55], [0, .55]], { axis: 'x', n: 12, m: 'metal', hi: [1, 3] }) },
    shin(k, b) { fin(k, [[-.4, 0], [.4, .1], [.62, -b * .45], [.5, -b + .1], [-.4, -b + .1], [-.55, -b * .5]], .78, { m: 'frame', b: .14 }); fin(k, [[.35, -.4], [.75, -b * .4], [.7, -b + .3], [.3, -b + .4]], .56, { m: 'metal', b: .1 }); fin(k, [[.3, .5], [.72, .4], [.98, -.7], [.7, -1.25], [.4, -.6]], 1.15, { m: 'panel', b: .12 }); k.mirror(() => k.at(.4, -b * .5, .05, () => k.box(.1, .7, .22, { m: 'glow', b: .03 }))) },
    foot(k, h) { k.at(0, -h, .1, () => k.loft([{ y: 0, p: rect(1.15, 1.6, .24) }, { y: .3, p: rect(1.15, 1.6, .24) }, { y: h + .2, p: rect(.75, .9, .2) }], { m: 'metal' })); k.at(0, -h + .1, .95, () => k.box(.8, .3, .4, { m: 'frame', b: .06 })) },
  }
  const f = walk(rig, u.side, { legs: four({ x: 1.0, y: 2.7, z: .7, X: 4.5, Z: 3.7, Zb: 3.4, a: 2.7, b: 3.0, h: .65 }), stride: 3.4, lift: .8, bob: .1, rams: false, make: leg })
  rig.add('body', f, k => {
    const S = form([[0, 4.7, -2.0, 1.3, .7, 1.2, 2.8], [0, 4.6, -1.0, 1.75, .9, 1.5, 2.8], [0, 4.05, .4, 1.65, .9, 1.4, 2.8], [0, 3.1, 1.9, 1.05, .75, .85, 2.8], [0, 2.3, 2.8, .5, .4, .4, 2.6]]); hide(k, S, { m: 'frame', n: 18, seg: 3 })
    for (const s of [1, -1]) { cover(k, S, { u: [.6, 3.85], v: [s * .42, s * 1.5], h: .24, m: 'panel', na: 9 }); cover(k, S, { u: [.7, q => 2.6 - .5 * q], v: [s * .1, q => s * .95], h: .4, m: 'main', bulge: .06 }) }
    cover(k, S, { u: [1.5, 3.9], v: [p => -.42 + .2 * p, p => .42 - .2 * p], h: .48, m: 'trim', na: 8 }); cover(k, S, { u: [.8, 3.0], v: [-.14, .14], h: .6, m: 'frame', b: .04 })
    // the barrel across its back
    k.at(0, 6.1, -1.5, () => { k.lathe([[0, -1.6], [.5, -1.6], [.62, -1.4], [.86, -1.3], [.9, -1.15], [.9, 1.15], [.86, 1.3], [.62, 1.4], [.5, 1.6], [0, 1.6]], { axis: 'x', n: 16, m: 'frame', hi: [3, 5] }); k.mirror(() => { k.lathe([[.9, .22], [.96, .26], [.96, .5], [.9, .54]], { axis: 'x', n: 16, m: 'metal' }); for (const [a, x, w] of [[.3, .82, .34], [.75, .68, .3], [1.2, .82, .34]]) k.at(x, Math.cos(a) * .9, Math.sin(a) * .9, () => k.box(w, .12, .42, { m: 'glow', b: .03 }), [a, 0, 0]) }) }); k.at(0, 5.4, -1.5, () => k.box(2.0, .9, 1.2, { m: 'metal', b: .14 }))
    // small red claws under its chin
    k.mirror(() => blade(k, [[.75, 2.6, 1.7, .32, .26], [1.0, 2.1, 2.5, .3, .24], [.9, 1.4, 3.0, .2, .16], [.8, 1.1, 3.1, .03, .05]], { m: 'panel', ref: [0, .4, .6] }))
  })
  rig.main = rig.add('main', f, k => k.mirror(() => {
    k.at(1.9, 4.95, -.7, () => k.box(1.3, .6, .9, { m: 'frame', b: .12 }), [0, 0, .1]); k.tube([[1.5, 6.1, -1.5], [2.2, 6.9, -1.9], [3.1, 7.0, -1.9], [3.55, 6.5, -1.4], [3.55, 5.9, -.9]], .3, { m: 'rubber', n: 8 });
    k.at(2.7, 5.1, .4, () => k.moving('recoil', [0, 0, 0], () => { fin(k, [[-1.6, .5], [-.9, .85], [.6, .7], [2.6, .15], [2.7, -.15], [.8, -.1], [-1.2, -.25], [-1.6, 0]], .72, { m: 'trim', b: .12 }); fin(k, [[-1.3, -.15], [.8, -.05], [2.5, -.15], [2.3, -.5], [.4, -.75], [-1.2, -.6]], .54, { m: 'frame', b: .1 }); k.at(0, -.25, 2.45, () => k.box(.3, .24, .3, { m: 'glow', b: .05 })) }), [.2, 0, 0])
    k.at(3.55, 5.45, -.5, () => { k.lathe([[0, -.85], [.5, -.85], [.64, -.7], [.64, .75], [.5, .9], [0, .8]], { axis: 'z', n: 14, m: 'metal', hi: [1, 3] }); k.lathe([[.48, .84], [.3, .94], [0, .96]], { axis: 'z', n: 12, m: 'frame' }); for (const a of [-.1, .55, 1.2]) k.at(Math.sin(a) * .64, Math.cos(a) * .64, 0, () => k.box(.2, .12, .9, { m: 'glow', b: .03 }), [0, 0, -a]) }, [.2, 0, 0])
  }))
  rig.main = { ...rig.main, mouth: [[2.7, 4.3, 3.0], [-2.7, 4.3, 3.0]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Hunter Captain: one hunched giant in dark red plates over grey worms, a fan of five thick square slabs with red light in them behind its head, a cannon ringed by lit stubs and a jagged shield
const captain = {
  bones: { scale: .56, hip: [1.45, 3.5], a: 1.6, b: 1.5, h: 1.0, foot: [2.2, 1.35, -1.1], waist: 3.8, neck: 2.75, headZ: 1.95, look: .05, shoulder: [2.9, 2.75, .2], arm: [2.0, 2.1], chest: .1, bow: .4, stride: 5, lift: .7 },
  thigh(k, a) { const L = limb([[-.3, -.1, .8, .8, .8], [.3, .05, 1.1, 1.15, 1.05], [a * .7, .1, 1.0, 1.05, .95], [a + .1, 0, .7, .75, .75]]); hide(k, L, { m: 'panel', n: 12 }); cover(k, L, { u: [.2, 2.5], v: [-.8, .9], h: .3, m: 'main', bulge: .06 }); cover(k, L, { u: [.4, 2.2], v: [1.05, 2.2], h: .26, m: 'metal' }) },
  shin(k, b) {
    const L = limb([[-.25, 0, .6, .7, .6], [.3, .05, .9, .95, .9], [b * .7, 0, 1.05, 1.1, 1.1], [b + .2, 0, 1.1, 1.15, 1.2]]); hide(k, L, { m: 'panel', n: 12 }); cover(k, L, { u: [.05, q => 2.5 - 1.5 * Math.abs(q - .5)], v: [-.9, .9], h: .36, m: 'main', bulge: .06 }); for (const s of [1, -1]) cover(k, L, { u: [.8, 2.9], v: [s * 1.05, s * 2.3], h: .24, m: 'metal' })
  },
  boot(k, h) {
    const p = both([[.8, -1.4], [1.3, -.8], [1.35, .7], [1.0, 1.8], [.35, 2.0]]); k.loft([{ y: -h, p }, { y: -h + .5, p }, { y: -.1, p: scaled(p, .86, .8, 0, -.05) }, { y: .45, p: scaled(p, .74, .6, 0, -.15), hi: true }], { m: 'panel' }); k.at(0, -h * .45, 1.45, () => k.box(.2, 1.0, 1.1, { m: 'ink', b: .04 }), [-.5, 0, 0])
  },
  pelvis(k) { const S = form([[0, .6, 0, 1.4, 1.0, 1.0], [0, -.2, 0, 1.6, 1.1, 1.1], [0, -1.1, .1, .9, .9, .9]], [1, 0, 0]); hide(k, S, { m: 'panel', n: 14 }); front(k, 0, .3, 1.15, () => k.plate(both([[.9, -.4], [.8, .8], [.3, 1.7]]), .34, { m: 'main', b: .1 }), .1); k.mirror(() => k.at(1.5, -.3, 0, () => k.box(.4, 1.3, 1.5, { m: 'main', b: .12 }), [0, 0, .2])) },
  torso(k) {
    // ropes of worms, bare at the neck and belly, under slabs of plate
    const S = form([[0, 4.2, -.7, .5, .5, .5], [0, 3.8, -.55, 1.7, 1.3, 1.2], [0, 2.9, -.1, 2.5, 1.7, 1.7], [0, 1.6, .1, 2.0, 1.5, 1.4], [0, .3, 0, 1.25, 1.0, 1.0]], [1, 0, 0]); hide(k, S, { m: 'panel', n: 18 }); k.one(() => { for (const y of [.5, .9, 1.3]) k.at(0, y, .1, () => k.lathe([[1.5 + y * .3, -.12], [1.6 + y * .3, 0], [1.5 + y * .3, .12]], { n: 18, m: 'frame' }), [0, 0, 0], [1, 1, .8]) })
    cover(k, S, { u: [.1, 2.3], v: [1.5, 2 * PI - 1.5], h: .4, m: 'main', na: 6, nb: 12 }); cover(k, S, { u: [2.4, 3.4], v: [1.9, 2 * PI - 1.9], h: .3, m: 'metal', nb: 10 }); for (const s of [1, -1]) { cover(k, S, { u: [2.0, q => 3.0 - .5 * q], v: [s * .12, s * 1.25], h: .4, m: 'metal', bulge: .06 }) }
  },
  back(k) {
    // the slabs: a dark root, a red half, a lit gap, and a red end that is cut off
    for (const [x, y, t, l] of [[-1.7, 3.3, -.98, 4.9], [-1.0, 3.8, -.46, 5.6], [0, 3.9, 0, 4.2], [1.0, 3.8, .46, 5.6], [1.7, 3.3, .98, 4.9]]) aim(k, [x, y, -1.3], [Math.sin(t), Math.cos(t), -.42], [0, 0, 1], () => {
      k.at(0, 0, .1, () => k.box(.8, .7, 1.2, { m: 'frame', b: .1 })); fin(k, [[.5, -.36], [.5, .36], [l * .46, .46], [l * .5, -.42]], 1.0, { m: 'main', b: .12 }); k.at(0, 0, l * .54, () => k.box(.74, .6, .8, { m: 'glow', b: .1 })); fin(k, [[l * .6, -.42], [l * .57, .46], [l * .97, .36], [l * 1.04, -.02], [l * .98, -.34]], .92, { m: 'main', b: .12 }); k.at(0, .44, l * .78, () => k.box(.3, .16, l * .26, { m: 'metal', b: .04 }))
    })
  },
  head(k) {
    // a low red beak of a helmet, split down the middle, with small eyes under it
    taper(k, [[0, -.6, -1.6, 1.3], [0, -.1, -.4, 1.1], [0, .1, .4, .8]], { m: 'panel', n: 14 }); const H = form([[0, 1.0, -1.1, 1.0, .5, .4, 2.6], [0, 1.15, -.3, 1.5, .6, .5, 2.6], [0, .85, .7, 1.25, .55, .45, 2.6], [0, .15, 1.6, .75, .4, .4, 2.6], [0, -.5, 2.15, .3, .25, .25]]); hide(k, H, { m: 'frame', n: 16 })
    for (const s of [1, -1]) { cover(k, H, { u: [.1, 2.0], v: [s * .06, s * 1.7], h: .28, m: 'trim', bulge: .06 }); cover(k, H, { u: [2.06, 3.85], v: [s * .08, s * 1.5], h: .28, m: 'trim', bulge: .06 }) } cover(k, H, { u: [.4, 3.3], v: [-.2, .2], h: .4, m: 'main' })
    k.mirror(() => { k.at(1.05, .2, 1.35, () => k.box(.34, .26, .4, { m: 'glow', b: .08 }), [0, .5, 0]); blade(k, [[1.3, 1.2, -.2, .5, .26], [1.95, 1.25, -.4, .4, .2], [2.3, 1.7, -.9, .05, .06]], { m: 'main', ref: [0, 1, 0] }) })
  },
  pad(k, s) { k.at(.45, -.05, -.1, () => { const P = form([[0, .5, -1.2, .6, .4, .5, 3.4], [.1, .7, -.6, 1.0, .5, .7, 3.4], [.15, .65, .5, 1.0, .5, .8, 3.4], [.1, .3, 1.2, .6, .35, .5, 3.4]]); hide(k, P, { m: 'panel', n: 14 }); cover(k, P, { u: [.05, 1.4], v: [-1.3, 1.5], h: .3, m: 'main' }); cover(k, P, { u: [1.48, 2.95], v: [-1.3, 1.5], h: .3, m: s > 0 ? 'metal' : 'main' }) }, [0, 0, -.3]) },
  upper(k, a) { hide(k, limb([[-.1, 0, .72, .75, .75], [a * .5, 0, .85, .9, .9], [a, 0, .65, .7, .7]]), { m: 'panel', n: 11 }); k.one(() => { for (const t of [.55, .75, .95]) k.at(0, -a * t, 0, () => k.lathe([[.8, -.12], [.9, 0], [.8, .12]], { n: 12, m: 'frame' })) }) },
  fore(k, b) { const L = limb([[-.3, 0, .55, .6, .6], [.2, 0, .82, .88, .88], [b * .7, 0, .9, .95, .95], [b, 0, .7, .75, .75]]); hide(k, L, { m: 'panel', n: 11 }); cover(k, L, { u: [.2, 1.5], v: [-2.2, .4], h: .3, m: 'main', bulge: .05 }); cover(k, L, { u: [1.6, 2.7], v: [-2.6, .8], h: .2, m: 'metal' }) },
}
/** The cannon on its right arm: a dark drum in square red plates, lit stubs around its back, and a red light in its mouth. */
const drainer = k => {
  k.lathe([[0, -1.7], [.9, -1.6], [1.15, -1.0], [1.15, 1.0], [.9, 1.5]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[1.0, 1.2], [1.05, 1.6], [.75, 1.75], [.62, 1.4]], { axis: 'z', n: 16, m: 'metal' }); k.at(0, 0, 1.3, () => { ball(k, .68, { m: 'glow', n: 14 }); k.at(0, .05, .36, () => ball(k, .42, { m: 'accent', n: 10 })) })
  for (const [a, w] of [[0, 1.5], [PI / 2, 1.3], [PI, 1.3], [-PI / 2, 1.3]]) k.at(0, 0, 0, () => { fin(k, [[-1.0, 1.0], [-.7, 1.5], [.7, 1.62], [1.7, 1.45], [2.3, 1.1], [2.0, .85], [.4, 1.0]], w, { m: 'main', b: .14 }) }, [0, 0, a]); for (const a of [PI / 4, -PI / 4, PI * .75, -PI * .75]) k.at(0, 0, 0, () => fin(k, [[-.6, 1.0], [-.3, 1.4], [1.2, 1.4], [1.7, 1.0]], .7, { m: 'metal', b: .1 }), [0, 0, a])
  for (const a of [-1.5, -.78, 0, .78, 1.5]) aim(k, [Math.sin(a) * 1.1, Math.cos(a) * 1.1, -.9], [Math.sin(a), Math.cos(a), -.42], [0, 0, 1], () => { k.lathe([[.46, -.2], [.5, .5], [.4, .7], [0, .7]], { axis: 'z', n: 10, m: 'metal', hi: [1] }); k.lathe([[.4, .6], [.44, 1.5], [.34, 1.75], [0, 1.8]], { axis: 'z', n: 10, m: 'glow' }) })
}
/** The shield on its left arm: a crown with three steps, waisted, with four prongs below; red plates on a grey core. */
const crag = k => {
  const p = both([[.45, -2.7], [.9, -3.3], [1.75, -1.75], [1.45, -1.3], [2.2, -.5], [1.45, 0], [1.9, 2.0], [1.4, 2.9], [.95, 1.9], [.72, 3.4], [.2, 3.3], [.16, 2.2]].map(([x, z]) => [x * 1.12, z * 1.05]))
  front(k, 0, 0, 0, () => {
    k.plate(p, .3, { m: 'panel', b: .08 }); k.at(0, -.4, 0, () => k.box(1.6, .7, 1.6, { m: 'frame', b: .2 }))
    k.at(0, .28, 0, () => { k.plate(both([[.55, -2.3], [.95, -1.7], [.95, -.5], [.6, .1]]), .36, { m: 'main', b: .12 }); k.mirror(() => { k.plate([[1.05, -3.0], [1.75, -1.9], [1.5, -1.4], [1.1, -1.5]], .3, { m: 'main', b: .1 }); k.plate([[1.1, -1.3], [1.6, -1.1], [2.3, -.5], [1.5, 0], [1.05, -.4]], .32, { m: 'main', b: .1 }); k.plate([[.75, .25], [1.5, .2], [1.95, 2.0], [1.55, 2.8], [1.05, 1.6]], .3, { m: 'metal', b: .1 }) }); k.plate(both([[.55, .3], [.9, 1.7], [.7, 2.6], [.25, 2.0]]), .26, { m: 'metal', b: .08 }) })
  })
}
models['hw2.colony.hunter-captain'] = { paint: { main: '#9e2e23', frame: '#2c2d33', trim: '#bb4d37', panel: '#4b4e56', metal: '#7d8188', rubber: '#232429', glow: '#f41a10', accent: '#ffb49c', ink: '#0c0c10', glass: '#ff6a4a' }, build(rig, u) {
  const t = trooper(rig, u, captain, { right: { at: [-3.7, .85, 3.3], rot: [.12, .1, 0], draw: drainer, grip: { at: [0, 0, -1.3], bare: true, bar: [0, 1, 0] }, mouth: [[0, 0, 2.2]], swing: .12 }, left: { at: [2.7, -.1, 3.9], rot: [-.14, -.36, .5], draw: crag, grip: { at: [0, .2, -.9], bare: true, bar: [1, 0, 0], back: [0, 1, 0] }, swing: .12 } }); rig.sockets = {}; return { tur: t.tur }
} }

// ---------------------------------------------------------------- Jerome-092: a soldier in thick olive armour over a black suit, a gold visor under a peaked brim, a dark red stripe over the helmet, a pistol in each hand and a long laser on his back
const spartan = {
  bones: { scale: .36, hip: [1.05, 4.95], a: 2.15, b: 2.1, h: .95, foot: [1.55, 1.3, -1.3], waist: 5.4, neck: 3.3, headZ: .2, look: .04, shoulder: [2.3, 2.6, 0], arm: [2.0, 2.0], chest: .06, bow: .08, stride: 4.6, lift: .9 },
  thigh(k, a) { const L = limb([[-.3, 0, .85, .95, .95], [.5, .05, .95, 1.0, 1.0], [a * .8, .05, .72, .78, .75], [a + .1, 0, .6, .62, .62]]); hide(k, L, { m: 'frame', n: 13 }); cover(k, L, { u: [.25, 2.45], v: [-.75, 2.3], h: .2, m: 'main', bulge: .06 }); cover(k, L, { u: [1.0, 1.9], v: [.9, 1.9], h: .32, m: 'trim' }) },
  shin(k, b) {
    const L = limb([[-.3, 0, .55, .6, .6], [.4, -.05, .7, .72, .85], [b * .6, 0, .7, .76, .8], [b + .1, .05, .58, .66, .6]]); hide(k, L, { m: 'frame', n: 13 }); cover(k, L, { u: [.75, 2.95], v: [-1.6, 1.8], h: .2, m: 'main', bulge: .05 }); cover(k, L, { u: [1.05, 2.8], v: [p => -.55 + .15 * p, p => .55 - .15 * p], h: .34, m: 'trim' }); cover(k, L, { u: [1.2, 2.5], v: [2.1, 2 * PI - 1.9], h: .16, m: 'main' })
    front(k, 0, .12, .68, () => k.plate(both([[.36, -.5], [.56, -.1], [.46, .5], [.2, .68]]), .26, { m: 'trim', b: .09 }), -.1)
  },
  boot(k, h) { const p = both([[.5, -.95], [.68, -.5], [.72, .7], [.5, 1.55], [.25, 1.72]]); k.loft([{ y: -h, p }, { y: -h + .24, p }], { m: 'rubber' }); k.loft([{ y: -h + .22, p: scaled(p, .96, .96) }, { y: -h + .55, p: scaled(p, .9, .9, 0, -.02) }, { y: .1, p: scaled(p, .8, .55, 0, -.2), hi: true }], { m: 'main' }); k.at(0, -h + .55, .85, () => k.box(.75, .3, .8, { m: 'trim', b: .1 }), [.35, 0, 0]) },
  pelvis(k) {
    const S = form([[0, .7, 0, 1.15, .8, .85], [0, 0, 0, 1.35, .9, .95], [0, -.8, 0, .8, .7, .75]], [1, 0, 0]); hide(k, S, { m: 'frame', n: 14 }); k.lathe([[1.2, .1], [1.36, .18], [1.36, .55], [1.2, .62]], { n: 16, m: 'main' }, 0); front(k, 0, .25, .98, () => k.plate(both([[.62, -.35], [.55, .3], [.24, 1.15]]), .26, { m: 'main', b: .08 }), .06)
    k.mirror(() => { k.at(1.35, .15, .1, () => k.box(.4, .8, .8, { m: 'trim', b: .1 }), [0, 0, .12]); k.at(.85, .3, 1.0, () => k.box(.42, .5, .32, { m: 'metal', b: .07 }), [0, .4, 0]) })
  },
  torso(k) {
    const S = form([[0, 3.5, -.25, .7, .5, .6], [0, 3.15, -.2, 1.6, .85, 1.0], [0, 2.2, 0, 1.95, 1.15, 1.15], [0, 1.2, .02, 1.5, .95, .95], [0, .2, 0, 1.15, .8, .8]], [1, 0, 0]); hide(k, S, { m: 'frame', n: 18 })
    // the breastplate in two halves, a belt of plate below it, black ribs at the waist
    for (const s of [1, -1]) { cover(k, S, { u: [q => .75 - .1 * q, q => 2.35 - .25 * q], v: [s * .05, s * 1.45], h: .34, m: 'main', bulge: .1 }); cover(k, S, { u: [2.4, 2.8], v: [s * .12, s * 1.3], h: .3, m: s > 0 ? 'trim' : 'metal' }); cover(k, S, { u: [1.0, 1.7], v: [s * .55, s * 1.2], h: .46, m: 'trim', b: .05 }); cover(k, S, { u: [3.0, 3.7], v: [s * .55, s * 1.3], h: .16, m: 'main' }) } cover(k, S, { u: [2.95, 3.35], v: [-.4, .4], h: .2, m: 'rubber' }); cover(k, S, { u: [3.4, 3.8], v: [-.4, .4], h: .2, m: 'rubber' })
    cover(k, S, { u: [.85, 1.5], v: [-1.4, -1.1], h: .5, m: 'panel', b: .04 }); cover(k, S, { u: [.5, 2.9], v: [1.7, 2 * PI - 1.7], h: .3, m: 'main', nb: 12 })
    k.mirror(() => k.at(1.15, 3.35, -.15, () => k.box(.75, .4, 1.7, { m: 'trim', b: .12 }), [0, 0, -.35])); k.at(0, 3.3, 0, () => k.lathe([[.7, -.4], [.66, .4]], { n: 12, m: 'frame' }))
  },
  back(k) {
    k.at(0, 2.1, -1.5, () => k.box(1.9, 2.0, .7, { m: 'trim', b: .16 }))
    // the laser: a thick tube with a square body, slung from hip to shoulder
    aim(k, [.1, 2.3, -2.25], [-.42, .9, -.06], [0, 0, 1], () => { k.at(0, 0, -.3, () => k.box(.95, .95, 2.9, { m: 'metal', b: .16 })); k.lathe([[.4, 1.0], [.52, 1.1], [.52, 2.9], [.6, 3.0], [.6, 3.4], [.4, 3.5], [.34, 3.2], [0, 3.2]], { axis: 'z', n: 12, m: 'metal', hi: [4] }); k.lathe([[0, -2.6], [.46, -2.6], [.5, -1.6]], { axis: 'z', n: 12, m: 'frame' }); k.at(.5, 0, -.2, () => k.box(.1, .3, 1.8, { m: 'panel', b: .02 })); k.at(-.5, 0, -.2, () => k.box(.1, .3, 1.8, { m: 'panel', b: .02 })); k.at(.2, -.66, .8, () => k.box(.4, .4, 1.1, { m: 'frame', b: .08 })) })
  },
  head(k) {
    // the helmet: a round shell, a broad ridge over it, a jaw guard, and the visor deep under the brim
    ball(k, .8, { m: 'frame', n: 12 }); k.at(0, .85, .02, () => {
      const H = form([[0, .95, -.1, .3, .3, .35], [0, .8, -.08, .78, .72, .8], [0, .35, -.05, 1.0, .95, 1.05], [0, -.2, -.05, 1.0, .85, 1.02], [0, -.75, .05, .82, .75, .8], [0, -1.0, .1, .6, .6, .6]], [1, 0, 0]); hide(k, H, { m: 'frame', n: 20 })
      cover(k, H, { u: [.1, 1.6], v: [-3.1, 3.1], h: .14, m: 'main', nb: 18 }); cover(k, H, { u: [1.95, 4.4], v: [1.2, 2 * PI - 1.2], h: .14, m: 'main', nb: 14 }); cover(k, H, { u: [1.75, 3.5], v: [-1.15, 1.15], h: .16, m: 'glass', nb: 10, bulge: .1 }); cover(k, H, { u: [2.3, 2.75], v: [-.8, -.25], h: .29, m: 'accent', b: .02 })
      // the stripe over the crown
      k.at(0, 0, 0, () => fin(k, [[1.18, .55], [.9, 1.0], [.35, 1.3], [-.5, 1.27], [-1.1, .85], [-1.36, .1], [-1.0, .1], [0, .8], [.8, .4]], .6, { m: 'panel', b: .06 })); k.mirror(() => k.at(.4, 0, 0, () => fin(k, [[1.18, .5], [.9, .98], [.35, 1.24], [-.5, 1.21], [-1.1, .8], [-.8, .5], [0, .8], [.8, .4]], .2, { m: 'trim', b: .04 })))
      // the brim, the cheeks and the chin with its vents
      blade(k, [[-1.2, .22, .3, .26, .1], [-.85, .46, .95, .24, .1], [0, .56, 1.24, .26, .1], [.85, .46, .95, .24, .1], [1.2, .22, .3, .26, .1]], { m: 'main', ref: [0, .35, 1], cut: CUTS.bar })
      k.mirror(() => { blade(k, [[1.0, .1, .35, .24, .14], [.98, -.45, .62, .28, .16], [.62, -.9, .98, .24, .14]], { m: 'main', ref: [0, .3, 1], cut: CUTS.bar }); k.at(1.08, -.2, -.15, () => { k.lathe([[.34, -.1], [.34, .12], [.2, .2], [0, .2]], { axis: 'x', n: 12, m: 'metal' }); for (const y of [-.12, .12]) k.at(.2, y, .1, () => k.box(.1, .12, .16, { m: 'glow', b: .02 })) }) })
      k.at(0, -.86, .92, () => { k.box(.85, .5, .4, { m: 'main', b: .12 }); k.one(() => { for (const x of [-.22, 0, .22]) k.at(x, -.02, .2, () => k.box(.08, .3, .06, { m: 'ink', b: 0 })) }) }, [-.2, 0, 0])
    }, [-.3, 0, 0])
  },
  pad(k, s) { k.at(.3, .1, 0, () => { const P = form([[0, .45, -.95, .6, .35, .5, 2.8], [.05, .5, -.5, .85, .5, .8, 2.8], [.05, .5, .5, .85, .5, .8, 2.8], [0, .45, .95, .6, .35, .5, 2.8]]); hide(k, P, { m: 'main', n: 14 }); cover(k, P, { u: [.55, 2.45], v: [-.7, 1.5], h: .14, m: 'trim', bulge: .04 }); cover(k, P, { u: [1.1, 1.9], v: [.5, 1.3], h: .24, m: s < 0 ? 'panel' : 'metal' }) }, [0, 0, -.35]) },
  upper(k, a) { const L = limb([[-.1, 0, .6, .65, .65], [a * .5, 0, .66, .7, .7], [a, 0, .5, .54, .54]]); hide(k, L, { m: 'frame', n: 11 }); cover(k, L, { u: [.7, 1.65], v: [-2.6, .8], h: .16, m: 'main' }) },
  fore(k, b) { const L = limb([[-.2, 0, .46, .5, .5], [.3, 0, .64, .68, .68], [b * .75, 0, .6, .64, .64], [b, 0, .46, .5, .5]]); hide(k, L, { m: 'frame', n: 11 }); cover(k, L, { u: [.7, 2.8], v: [-2.8, 1.2], h: .2, m: 'main' }); cover(k, L, { u: [1.2, 2.4], v: [-1.7, -.2], h: .32, m: 'trim' }) },
  hand: (k, o) => hand(k, { m: 'frame', back: 'main', k: .9 }),
}
/** The pistol: a square bright slide, a sight over it, a dark frame with a ring for the finger. */
const magnum = k => {
  k.at(0, .95, .75, () => { k.loft([{ y: -.26, p: rect(.5, 2.7, .1) }, { y: .16, p: rect(.5, 2.7, .1) }, { y: .3, p: rect(.32, 2.5, .08), hi: true }], { m: 'metal' }); k.at(0, .42, -.35, () => k.box(.34, .3, 1.1, { m: 'frame', b: .07 })); k.at(0, .42, .24, () => k.box(.2, .18, .1, { m: 'glow', b: .02 })); k.at(0, 0, 1.4, () => k.rod(.14, .3, { m: 'ink' })); k.one(() => { for (const z of [-1.1, -.9, -.7]) k.at(0, .02, z, () => k.box(.54, .3, .08, { m: 'ink', b: 0 })) }) })
  k.at(0, .58, .7, () => k.box(.42, .34, 2.1, { m: 'frame', b: .07 })); fin(k, [[-.35, .6], [.3, .6], [.18, -.75], [-.5, -.75]], .42, { m: 'frame', b: .08 }); fin(k, [[.3, .5], [1.1, .5], [1.0, -.05], [.35, -.1], [.35, .06], [.88, .1], [.94, .4], [.3, .4]], .2, { m: 'frame', b: .02 })
}
models['hw2.cutter.jerome-092'] = { paint: { main: '#566345', frame: '#1f2124', trim: '#7f8c66', panel: '#7d2a22', metal: '#8f9498', rubber: '#17181a', glow: '#ffd98a', accent: '#fff1c4', ink: '#0c0d0e', glass: '#f0a21e' }, build: (rig, u) => trooper(rig, u, spartan, { right: { at: [-2.1, 2.1, 3.0], rot: [.02, -.16, .06], draw: magnum, grip: [0, 0, 0], mouth: [[0, .95, 2.4]], swing: .1 }, left: { at: [2.5, 1.5, 2.8], rot: [.04, .1, -.06], draw: magnum, grip: [0, 0, 0], mouth: [[0, .95, 2.4]], swing: .1 } }) }

// ---------------------------------------------------------------- Kinsano's Cyclops: a dark hunched walker with an open seat, two tall fins over it, two fuel drums with red lids behind it, and a flamer with a shark's mouth on each arm
const inferno = {
  bones: { scale: .64, hip: [1.6, 3.75], a: 1.7, b: 1.7, h: .95, foot: [2.3, 1.1, -1.0], waist: 4.25, neck: 3, shoulder: [3.7, 2.6, .2], arm: [1.9, 1.9], chest: .06, bow: .22, stride: 5, lift: .7 },
  thigh(k, a) {
    k.lathe([[0, -.75], [.8, -.75], [.95, -.6], [.95, .6], [.8, .75], [0, .75]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); k.at(.1, -a - .25, .1, () => block(k, 1.8, a + .75, 2.0, 'main', { c: .35, t: .9 }))
    front(k, .1, -.15, 1.12, () => { k.plate(rect(1.35, 1.5, .16), .26, { m: 'trim', b: .07 }); k.at(0, .26, 0, () => k.one(() => { for (const z of [-.45, -.15, .15, .45]) k.at(0, 0, z, () => k.box(.95, .16, .14, { m: 'metal', b: .02 })) })) }, -.04); k.at(1.05, -.7, .1, () => k.box(.24, 1.2, 1.2, { m: 'trim', b: .08 }))
  },
  shin(k, b) {
    k.lathe([[0, -.75], [.62, -.75], [.72, -.62], [.72, .62], [.62, .75], [0, .75]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); const p = both([[.6, .85], [.9, .5], [.95, -.8], [.6, -1.15]])
    k.loft([{ y: -b - .1, p: scaled(p, .9, .85) }, { y: -b * .55, p: scaled(p, 1.12, 1.1) }, { y: -.35, p: scaled(p, 1.0, 1.0) }, { y: .15, p: scaled(p, .75, .8), hi: true }], { m: 'main' }); front(k, 0, .3, .95, () => k.plate(both([[.5, -.35], [.72, .3], [.5, 1.0]]), .3, { m: 'trim', b: .1 }), -.12); front(k, 0, -b * .72, .9, () => k.plate([[0, -.35], [.32, .22], [-.32, .22]], .16, { m: 'panel', b: .03 }))
  },
  boot(k, h) {
    // a foot of two spread toes and a heel
    ball(k, .72, { m: 'metal', n: 12 }); for (const [t, l] of [[-.36, 2.5], [.36, 2.5], [PI, 1.5]]) k.at(0, 0, 0, () => { fin(k, [[-.2, .3], [.6, .35], [l * .7, -h + .75], [l, -h + .3], [l, -h], [.1, -h], [-.3, -.3]], .92, { m: 'main', b: .14 }); k.at(0, -h + .62, l * .66, () => k.box(.5, .24, .7, { m: 'trim', b: .06 }), [.5, 0, 0]) }, [0, t, 0])
  },
  pelvis(k) { block(k, 2.4, 1.3, 1.9, 'frame', { c: .4, y: -.7 }); front(k, 0, .7, 1.05, () => { k.plate(both([[1.0, -.4], [1.15, .5], [.75, 1.6], [.4, 2.0]]), .44, { m: 'trim', b: .14 }); k.at(0, .44, .65, () => k.plate([[0, -.42], [.38, .26], [-.38, .26]], .1, { m: 'panel', b: .02 })) }, .08) },
  torso(k) {
    // a broad wedge, open on top in front for the driver
    const R = [[.3, [1.0, 1.2], [1.3, .5], [1.3, -1.1], [.9, -1.4]], [1.1, [1.2, 2.5], [2.2, 1.6], [2.5, -1.4], [1.6, -2.0]], [2.3, [1.25, 3.0], [2.7, 2.1], [3.0, -1.6], [1.9, -2.3]], [3.0, [1.2, 2.6], [2.6, 1.9], [2.9, -1.5], [1.8, -2.2]]]
    k.loft(R.map(([y, ...h], i) => ({ y, p: both(h), hi: i === 3 })), { m: 'frame' }); k.at(0, 2.7, -1.0, () => block(k, 4.6, 1.5, 2.4, 'trim', { c: .5, t: .84 })); k.at(0, 3.02, 1.0, () => k.box(1.9, .1, 1.9, { m: 'ink', b: 0 }))
    // the nose: two cut plates and a lamp at each side
    front(k, 0, 2.15, 2.62, () => k.plate(both([[1.15, -.75], [1.5, -.1], [1.0, 1.2], [.5, 1.5]]), .4, { m: 'trim', b: .16 }), .3); k.mirror(() => { k.at(1.95, 1.25, 1.95, () => { k.lathe([[.5, -.4], [.5, .25], [.36, .4]], { axis: 'z', n: 12, m: 'metal', hi: [1] }); k.lathe([[.38, .3], [0, .42]], { axis: 'z', n: 12, m: 'accent' }) }, [.1, .4, 0]); })
    k.mirror(() => k.at(1.3, 0, 0, () => fin(k, [[2.8, 2.5], [2.6, 3.3], [.6, 3.95], [-.6, 4.3], [-.6, 3.0], [2.2, 2.2]], .5, { m: 'trim', b: .12 })))
    // the driver: red shoulders, a helmet with a gold visor
    k.at(0, 3.3, 1.25, () => { k.at(0, -.1, 0, () => k.box(1.6, .6, .8, { m: 'main', b: .22 })); k.at(0, .55, .05, () => { const H = form([[0, .72, -.05, .25, .25, .3], [0, .5, 0, .56, .56, .6], [0, .05, 0, .66, .66, .68], [0, -.4, .05, .52, .56, .5], [0, -.6, .05, .4, .42, .4]], [1, 0, 0]); hide(k, H, { m: 'panel', n: 16 }); cover(k, H, { u: [1.1, 2.9], v: [-1.05, 1.05], h: .06, m: 'glass', nb: 8 }) }, [-.35, 0, 0]); k.mirror(() => k.at(.95, -.05, .1, () => ball(k, .42, { m: 'panel', n: 10 }))) }, [0, 0, 0], 1.25)
    // the slabs that fall from the neck over the shoulders, a red diamond on each
    k.mirror(() => { k.at(2.75, 3.5, .35, () => { k.plate([[-1.2, -1.9], [1.1, -1.9], [1.7, -.6], [1.5, 1.3], [.4, 2.0], [-1.2, 1.5]], .4, { m: 'trim', b: .14 }); k.at(.45, .4, .3, () => { k.plate([[0, -.75], [.75, 0], [0, .75], [-.75, 0]], .08, { m: 'panel', b: .02 }); k.at(0, .08, 0, () => k.plate([[0, -.46], [.46, 0], [0, .46], [-.46, 0]], .05, { m: 'accent', b: .01 })) }); k.at(-.2, .4, -1.2, () => k.box(1.1, .24, .8, { m: 'main', b: .08 })) }, [.2, 0, -.42]) })
  },
  back(k) {
    k.at(0, 2.6, -2.6, () => block(k, 3.4, 2.0, 1.2, 'frame', { c: .3, y: -1.0 }))
    k.mirror(() => {
      // a drum: dark, with ribs, a red lid, and a ribbed hose from it down to the arm
      k.at(2.5, 2.0, -3.2, () => { k.lathe([[0, 0], [1.0, 0], [1.25, .25], [1.25, 1.2], [1.33, 1.28], [1.33, 1.6], [1.25, 1.68], [1.25, 3.3]], { n: 18, m: 'frame', hi: [3, 5] }); k.lathe([[1.25, 3.2], [1.36, 3.28], [1.36, 3.7], [1.05, 3.95], [.75, 3.95], [.7, 3.8], [0, 3.8]], { n: 18, m: 'panel', hi: [2] }); k.at(0, 3.85, 0, () => k.box(.7, .24, .7, { m: 'metal', b: .08 })); k.one(() => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.at(Math.sin(a) * 1.26, 2.45, Math.cos(a) * 1.26, () => k.box(.4, 1.1, .16, { m: 'trim', b: .04 }), [0, a, 0]) } }) })
      const H = [[3.7, 4.4, -3.2], [4.9, 4.5, -3.2], [5.6, 3.5, -3.0], [5.6, 2.0, -2.5], [4.9, 1.0, -1.6], [4.3, .9, -.8]]; k.tube(H, .33, { m: 'rubber', n: 8 }); k.at(3.75, 4.4, -3.2, () => k.lathe([[.5, -.2], [.5, .25], [.36, .35]], { axis: 'x', n: 10, m: 'metal' }))
      // the tall fins, leaning out and back, with a pale tip
      aim(k, [1.35, 4.0, -1.4], [.3, 1, -.34], [0, 0, 1], () => { fin(k, [[-.3, -.6], [-.3, .6], [2.1, .56], [3.5, .16], [3.5, -.2], [2.0, -.6]], .36, { m: 'trim', b: .08 }); fin(k, [[.4, -.36], [.4, .34], [1.9, .32], [2.5, 0], [1.8, -.38]], .5, { m: 'main', b: .05 }); fin(k, [[3.4, .2], [3.4, -.24], [3.95, -.2], [3.95, .02]], .42, { m: 'accent', b: .04 }) })
    })
  },
  pad(k) { k.lathe([[0, -.6], [.95, -.6], [1.1, -.4], [1.1, .5], [.95, .7], [.5, .76], [0, .76]], { axis: 'x', n: 16, m: 'metal', hi: [3] }) },
  upper(k, a) { k.lathe([[.62, .1], [.7, -.4], [.66, -a]], { n: 10, m: 'rubber' }); k.at(0, -a + .1, 0, () => block(k, 1.5, a - .5, 1.6, 'trim', { c: .34, t: .92 })); for (const s of [1, -1]) k.at(s * .8, -a * .55, 0, () => { k.box(.12, .6, .7, { m: 'accent', b: .02 }); k.at(s * .05, 0, 0, () => k.box(.1, .32, .4, { m: 'frame', b: .02 })) }) },
  fore(k, b) { k.lathe([[0, -.8], [.75, -.8], [.86, -.66], [.86, .66], [.75, .8], [0, .8]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); k.at(0, -b, 0, () => { k.loft([{ y: 0, p: rect(1.5, 1.6, .4) }, { y: b * .5, p: rect(1.9, 2.1, .5) }, { y: b, p: rect(1.6, 1.8, .45), hi: true }], { m: 'main' }) }) },
}
/** The flamer on an arm: a long case with a grin of white teeth painted on it, two pipes under it, and a flame at its mouth. */
const torch = k => {
  k.at(0, .75, -.2, () => { block(k, 1.7, 1.1, 2.6, 'main', { c: .35, t: .8 }); k.at(0, .5, 1.3, () => k.box(1.1, .3, .16, { m: 'panel', b: .04 })) }); k.at(0, .1, -.5, () => k.box(1.3, 1.3, 1.8, { m: 'metal', b: .2 }))
  fin(k, [[-.2, .55], [3.3, .42], [3.6, .1], [3.4, -.75], [.6, -1.0], [-.2, -.7]], 1.3, { m: 'main', b: .14 })
  fin(k, [[1.1, -.12], [2.3, .12], [3.38, .06], [3.24, -.6], [2.2, -.66], [1.3, -.5]], 1.4, { m: 'panel', b: .02 }); for (let i = 0; i < 5; i++) { const z = 1.35 + i * .4, t = -.02 + .05 * Math.min(i, 3), d = i === 0 ? .2 : .32; fin(k, [[z, t], [z + .36, t + .03], [z + .18, t - d]], 1.5, { m: 'accent', b: 0 }); fin(k, [[z + .12, -.6 + (i ? 0 : .1)], [z + .3, -.32], [z + .46, -.62]], 1.5, { m: 'accent', b: 0 }) }
  k.mirror(() => k.at(.68, .3, 2.75, () => { k.lathe([[.2, -.06], [.2, .06], [0, .06]], { axis: 'x', n: 10, m: 'accent' }); k.lathe([[.1, .05], [0, .1]], { axis: 'x', n: 8, m: 'ink' }) }))
  for (const y of [-.5, 0]) k.at(0, y, 3.4, () => k.rod(.24, .6, { m: 'frame' })); k.tube([[0, -.9, .6], [0, -1.35, 1.0], [0, -1.35, 2.6], [0, -.9, 3.0]], .16, { m: 'rubber', n: 7 })
  k.at(0, -.2, 4.1, () => { for (const [x, y, z, w] of [[0, 1.0, 1.5, .4], [.35, .55, 1.0, .3], [-.35, .7, 1.1, .3], [0, .1, 1.45, .3]]) taper(k, [[0, -.05, -.2, .2], [x * .5, y * .2, z * .35, w], [x * .9, y * .6, z * .7, w * .6], [x, y, z, .02]], { m: 'glow', n: 8 }); k.at(0, .08, .42, () => ball(k, .46, { m: 'accent', n: 10 })) })
}
models['hw2.kinsano.kinsanos-cyclops'] = { paint: { main: '#66763f', frame: '#2a2c2f', trim: '#4b4f54', panel: '#c8321f', metal: '#878c8f', rubber: '#1b1c1e', glow: '#ff9a1f', accent: '#f6efdc', ink: '#0c0d0e', glass: '#f2ac2c' }, build: (rig, u) => trooper(rig, u, inferno, { right: { at: [-4.7, -.3, 1.7], rot: [.14, -.14, 0], draw: torch, grip: { at: [0, .5, -.6], bare: true, bar: [0, 1, 0] }, mouth: [[0, 0, 4.4]], swing: .16 }, left: { at: [4.7, -.3, 1.9], rot: [.14, .1, 0], draw: torch, grip: { at: [0, .5, -.6], bare: true, bar: [0, 1, 0] }, mouth: [[0, 0, 4.4]], swing: .16 } }) }
