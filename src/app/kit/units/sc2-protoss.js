// The ships of the Protoss (StarCraft II): gold or silver shells around blue light.
import { rect, oval, both, inset } from '../shape.js'
import { lerp, sec, hull, fin, skin, blade, inlay, ball, dome, hoop, sail, CUTS } from '../forms.js'
import { afloat } from '../air.js'

export const models = {}
const PI = Math.PI
const GOLD = { main: '#d8a546', frame: '#6d4a26', trim: '#f0cf7c', panel: '#1f6fd6', metal: '#a98a55', rubber: '#3b2c22', glow: '#7feaff', accent: '#fff3cf', ink: '#130e0a', glass: '#49b8f2' }
const SILVER = { main: '#b9b7ab', frame: '#565a63', trim: '#e2dfd0', panel: '#1d95b4', metal: '#8b8f93', rubber: '#2f3238', glow: '#66e8ff', accent: '#eaf8ff', ink: '#0d0f13', glass: '#3fc4f5' }
/** A lamp in a rim, facing up. */
const lamp = (k, w, l, m = 'glow') => { k.loft([{ y: -.1, p: oval(w * 1.35, l * 1.25, 12) }, { y: .06, p: oval(w * 1.35, l * 1.25, 12) }, { y: .12, p: oval(w * 1.15, l * 1.1, 12), hi: true }], { m: 'frame' }); k.loft([{ y: .1, p: oval(w, l, 12) }, { y: .18, p: oval(w * .7, l * .75, 12) }], { m, soft: true }) }

// ---------------------------------------------------------------- Void Ray: a slim core with a crystal in front, two long prongs beside it, two finned wheels behind
models['sc2.protoss.void-ray'] = { paint: SILVER, build(rig) {
  const root = afloat(rig, 5.4, .2, .9)
  rig.add('body', root, k => {
    // the core
    hull(k, [sec(-3.6, [.3, .6], [.55, .3, -.2], [.3, -.5]), sec(-2.2, [.62, 1.05], [1.1, .4, -.3], [.6, -.8]), sec(-.2, [.6, .95], [1.15, .3, -.35], [.6, -.85]), sec(2.4, [.42, .5], [.85, .1, -.3], [.42, -.65]), sec(4.4, [.2, .22], [.42, .02, -.2], [.2, -.4])])
    k.at(0, 1.02, -1.3, () => k.loft([{ y: -.2, p: both([[.5, -1.5], [.66, -.6], [.5, 1], [.2, 1.9]]) }, { y: .24, p: both([[.36, -1.2], [.5, -.5], [.36, .8], [.12, 1.5]]), hi: true }], { m: 'panel' }))
    k.at(0, 1.25, -1.4, () => lamp(k, .3, .5))
    k.mirror(() => { k.at(1.08, .02, .6, () => k.box(.16, .2, 3.4, { m: 'glow', b: .04 }), [0, .12, 0]); k.at(.62, .75, 1.3, () => k.plate([[0, -1], [.34, -.8], [.3, .9], [0, 1.4]], .16, { m: 'frame' }), [.18, 0, -.6]) })
  })
  // the crystal, in a collar
  rig.main = rig.add('main', root, k => {
    k.lathe([[.52, 4.2], [.78, 4.5], [.8, 5.3], [.66, 5.45]], { axis: 'z', n: 12, m: 'frame', hi: [2] })
    k.lathe([[.81, 4.7], [.87, 4.74], [.87, 5.02], [.81, 5.06]], { axis: 'z', n: 12, m: 'panel' })
    k.lathe([[.3, 3.4], [.58, 4.6], [.62, 5.5], [.4, 6.5], [0, 7.9]], { axis: 'z', n: 6, m: 'glow' })
    k.mouth([0, 0, 7.8])
  })
  rig.main.mouth = [[0, 0, 7.8]]; rig.main.move = {}
  // two long prongs, thick behind and pointed in front, that lean over the core
  rig.add('sides', root, k => k.mirror(() => {
    const S = blade(k, [[2.35, .1, -4, .35, .4, .3, -.35], [2.75, .25, -2.9, 1, .75, .55, -.4], [2.9, .2, -.8, 1.12, .85, .6, -.42], [2.6, .05, 2.2, .8, .6, .45, -.42], [2.05, -.1, 5, .36, .28, .24, -.4], [1.7, -.18, 6.6, .03, .05, .05, -.4]])
    inlay(k, S, { u: [.5, 3.1], w: .52, m: 'panel', h: .07 }); inlay(k, S, { u: [3.2, 4.5], w: .3, m: 'frame', h: .05 })
    k.at(...S(1.75, 0, .9, .06), () => lamp(k, .3, .62), [-.03, .02, -.42])
    // the step at its back, and what holds it to the core
    blade(k, [[2.5, .75, -4.7, .2, .16], [2.75, .95, -3.6, .62, .3], [2.75, .9, -2.2, .5, .22]], { m: 'trim' })
    for (const z of [-2.4, .3]) blade(k, [[.8, -.1, z + .2, .34, .24], [1.6, -.25, z, .3, .2], [2.5, -.1, z - .1, .4, .26]], { m: 'frame', ref: [0, 0, 1] })
  }))
  // behind: an arm on each side with a wheel, lit in the middle, with fins around it
  rig.add('drive', root, k => k.mirror(() => {
    blade(k, [[.35, .35, -2.9, .36, .3], [1.1, .75, -4, .3, .26], [2.1, 1.05, -5, .34, .3]], { m: 'frame', ref: [0, 1, 0] })
    k.at(2.5, 1.15, -5.3, () => {
      k.lathe([[.5, -.5], [1.02, -.36], [1.22, 0], [1.05, .3], [.72, .42]], { axis: 'x', n: 18, hi: [2] }); k.lathe([[.74, .36], [.7, .5], [.58, .52]], { axis: 'x', n: 18, m: 'frame' }); k.lathe([[.6, .42], [.42, .56], [0, .62]], { axis: 'x', n: 16, m: 'glow', soft: true })
      for (const [a, l, w, m] of [[-.5, 4.6, 1.15, 'main'], [-1.45, 3.1, .62, 'main'], [-2.3, 3.0, .44, 'metal'], [-3.05, 2.5, .38, 'metal']]) k.at(0, 0, 0, () => {
        const S = blade(k, [[0, .7, 0, .16, w * .7], [0, 1.5, -.06, .2, w * .62], [.05, l * .66, -.1, .14, w * .42], [.1, l, -.28, .03, .04]], { m }), P = m === 'main'
        if (P) k.at(0, 0, 0, () => skin(k, [.35, 1, 1.6, 2.5].map((u, i) => { const h = [.02, .36, .32, .02][i]; return [S(u, 1, -h, 0), S(u, 1.6, -h, 0), S(u, 1.6, h, 0), S(u, 1, h, 0)] }), { m: 'panel' }))
      }, [a, 0, 0])
    }, [0, -.12, 0])
  }))
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Mothership: three wings around a city under a glass dome, with small discs that float around it
models['sc2.protoss.mothership'] = { paint: { ...GOLD, main: '#d19a3c', panel: '#1b62b8' }, build(rig) {
  const root = afloat(rig, 5.2, .22, .6)
  rig.add('body', root, k => {
    // the ring the wings hang on, and the keel below it
    k.lathe([[0, -1.7], [1.2, -1.5], [3.1, -.5], [3.7, -.1], [3.6, .5], [3.2, .7]], { n: 24, m: 'frame' })
    k.lathe([[3.5, .25], [3.85, .4], [3.85, .72], [3.55, .86], [3.2, .8]], { n: 32, m: 'trim', hi: [2] })
    k.lathe([[0, -4.1], [.34, -3], [.62, -2], [.95, -1.6]], { n: 6, m: 'trim' })
    k.around(3, () => blade(k, [[.9, -1.4, 0, .3, .3], [1.7, -2.1, 0, .26, .26], [1.3, -3.2, 0, .03, .05]], { ref: [0, 0, 1] }), PI / 6)
    // the city: a tower with a lit eye on every side, between tall ribs
    k.lathe([[2.5, .6], [2.1, 1], [1.35, 1.3], [1.05, 2.1], [1.2, 2.5], [.9, 2.9], [.42, 3.1], [0, 3.15]], { n: 12, m: 'main', hi: [4] })
    k.around(6, i => {
      blade(k, i % 2 ? [[0, .6, 2.9, .4, .3], [0, 1.4, 2.35, .42, .36], [0, 2.3, 1.85, .3, .3], [0, 3.1, 1.75, .03, .04]] : [[0, .6, 2.2, .4, .3], [0, 1.6, 1.55, .36, .3], [0, 2.7, 1.2, .26, .26], [0, 3.6, 1.3, .03, .04]], { m: i % 2 ? 'trim' : 'main' })
      k.at(0, i % 2 ? 1.5 : 1.1, i % 2 ? 2.62 : 2.25, () => { k.loft([{ y: -.2, p: oval(.36, .56, 10) }, { y: .12, p: oval(.3, .5, 10), hi: true }], { m: 'frame' }); k.at(0, .1, 0, () => k.loft([{ y: 0, p: oval(.2, .38, 10) }, { y: .1, p: oval(.12, .26, 10) }], { m: 'glow' })) }, [PI / 2 - .5, 0, 0])
    })
    k.lathe([[.5, 3.0], [.58, 3.2], [.3, 3.35]], { n: 12, m: 'trim' }); k.at(0, 3.4, 0, () => ball(k, .36, { m: 'glow' }))
    k.at(0, .75, 0, () => k.clear(() => dome(k, 3.5, 3.55, { m: 'glass' }), { cells: 1.15, full: .1 }))
  })
  // the wings
  const HALF = [[0, 2.4], [2.3, 1.9], [3.4, 2.7], [4.4, 3.7], [3.7, 5.0], [2.3, 6.5], [.9, 7.7], [0, 7.9]]
  rig.add('drive', root, k => k.around(3, () => k.at(0, .35, 0, () => {
    k.loft([{ y: -.62, p: inset(both(HALF), .55) }, { y: -.1, p: both(HALF) }, { y: .06, p: both(HALF) }], { m: 'frame' })
    k.mirror(() => {
      // blue fields with lines of light
      k.at(0, .04, 0, () => {
        k.plate([[.5, 3.7], [2.6, 2.7], [3.7, 3.8], [3.0, 5.0], [.5, 5.5]], .12, { m: 'panel', b: .03 }); k.plate([[.5, 5.75], [2.5, 5.4], [1.5, 6.6], [.5, 7.2]], .12, { m: 'panel', b: .03 })
        k.one(() => { for (const [x, z, l, a] of [[1.3, 4.6, 1.3, PI / 2 + .15], [2.6, 4.2, 1.2, PI / 2 + .3], [1.95, 4.05, .9, .2], [2.3, 3.4, 1.0, PI / 2 + .4], [1.2, 6.0, 1.0, PI / 2 + .3], [1.2, 6.4, .7, .1]]) k.at(x, .11, z, () => k.box(.09, .06, l, { m: 'glow', b: 0 }), [0, a, 0]) })
      })
      // the gold rim, that ends in a claw at the gap between two wings
      blade(k, [[.3, .1, 8.0, .26, .26], [1.8, .15, 7.0, .34, .32], [3.1, .2, 5.7, .36, .34], [4.2, .22, 4.7, .38, .36], [5.0, .12, 4.5, .36, .32], [5.7, -.15, 4.9, .26, .22], [6.1, -.45, 5.5, .03, .05]], { ref: [-.5, 0, -1] })
      blade(k, [[4.8, .12, 4.3, .3, .34], [4.0, .2, 3.2, .3, .32], [3.1, .3, 2.2, .3, .3]], { m: 'trim', ref: [1, 0, -.6] })
      k.at(3.6, .3, 5.2, () => k.lathe([[.62, -.2], [.62, .18], [.42, .34], [.4, .42], [.16, .52], [0, .52]], { n: 14, m: 'trim', hi: [1] }))
    })
    // the spine, the loop at its end and the arm that rises from it
    blade(k, [[0, .4, 3.4, .42, .3], [0, .34, 5.4, .36, .32], [0, .2, 7.2, .4, .3]], { m: 'trim' })
    k.at(0, .05, 8.3, () => hoop(k, 1.0, .24, .24, { n: 20, m: 'main' }))
    const A = blade(k, [[0, .1, 9.3, .3, .3], [0, .9, 9.0, .5, .36], [0, 2.0, 7.9, .62, .46], [0, 2.7, 6.5, .5, .4], [0, 2.75, 5.3, .26, .24], [0, 2.35, 4.6, .03, .04]])
    inlay(k, A, { u: [1.1, 3.2], w: .4, m: 'panel' })
  })))
  // the discs
  rig.add('gear', root, k => { for (const [a, r, y, s] of [[.55, 8.7, 1.2, 1], [1.5, 8.8, .4, .85], [2.65, 8.6, 1.5, .9], [3.7, 8.9, .5, 1], [4.75, 8.6, 1.4, .85], [5.8, 8.9, .7, .9]]) k.at(Math.sin(a) * r, y, Math.cos(a) * r, () => {
    k.lathe([[.5, -.14], [.86, -.1], [.95, .05], [.8, .16], [.62, .16]], { n: 18, m: 'main', hi: [2] }); k.lathe([[.66, .08], [0, .1]], { n: 18, m: 'panel' }); k.lathe([[0, -.16], [.55, -.14]], { n: 18, m: 'frame' })
    k.tube([[-.34, .13, .1], [-.1, .13, .34], [.05, .13, 0], [.16, .13, -.32], [.36, .13, -.1]], .07, { m: 'glow', n: 5, step: 4 })
  }, [0, a, 0], s) })
  rig.main = { group: root, move: {}, mouth: [[0, -4, 0]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Warp Prism: a ball of light under a gold hood, between wings of honeycomb light
models['sc2.protoss.warp-prism'] = { paint: { ...GOLD, main: '#cfa356', trim: '#ecd08d', panel: '#4c55ee', glass: '#2fb4ee' }, build(rig) {
  const root = afloat(rig, 4.6, .24, .9)
  rig.add('body', root, k => {
    k.at(0, 0, .5, () => { ball(k, 1.5, { m: 'glow' }); k.at(0, 0, 0, () => k.lathe([[1.42, -.34], [1.66, -.3], [1.72, 0], [1.66, .3], [1.42, .34]], { axis: 'z', n: 24, m: 'frame' })); k.at(0, 0, -.9, () => k.lathe([[0, -1.3], [.7, -1.1], [1.35, -.3], [1.5, .1]], { axis: 'z', n: 16, m: 'frame' })) })
    // the hood, with a violet lamp
    const H = blade(k, [[0, 1.1, -2.3, .3, .3], [0, 1.85, -1.1, .8, .4], [0, 2.05, .5, 1.12, .42], [0, 1.45, 2.05, 1.0, .4], [0, .45, 3.0, .56, .3], [0, -.25, 3.35, .04, .06]], { seg: 5 })
    blade(k, [[0, .95, -2.2, .5, .2], [0, 1.6, -1.1, 1.0, .24], [0, 1.75, .5, 1.34, .26], [0, 1.15, 2.05, 1.2, .24], [0, .3, 2.9, .74, .2], [0, -.3, 3.25, .1, .06]], { m: 'frame', seg: 5 })
    inlay(k, H, { u: [.4, 1.9], w: .3, m: 'panel' })
    k.at(...H(2.75, 0, .9, .03), () => { k.loft([{ y: -.1, p: oval(.52, .92, 12) }, { y: .1, p: oval(.46, .84, 12), hi: true }], { m: 'trim' }); k.at(0, .08, 0, () => k.loft([{ y: 0, p: oval(.3, .62, 12) }, { y: .1, p: oval(.18, .44, 12) }], { m: 'panel' })) }, [.72, 0, 0])
    k.mirror(() => {
      blade(k, [[.35, 1.7, -1.7, .3, .24], [1.0, 1.3, -.6, .36, .3], [1.62, .5, .4, .34, .3], [1.75, -.4, 1.2, .3, .3]], { m: 'trim', ref: [0, 0, 1] })
      // the lower jaws
      const J = blade(k, [[1.5, -.9, -1.8, .3, .3], [1.85, -1.05, -.2, .52, .4], [1.7, -1.05, 1.6, .52, .38], [1.15, -.85, 3.1, .32, .26], [.75, -.65, 4.0, .03, .05]], { ref: [1, .5, 0] })
      inlay(k, J, { u: [1.4, 3.1], w: .44, m: 'frame' }); k.at(...J(2.3, .1, .9, .08), () => k.box(.2, .1, .8, { m: 'glow', b: .03 }), [0, -.3, -.5])
    })
  })
  // the wings: honeycomb sails between gold ribs. Two large ones beside it, two behind them, and a narrow one above
  const wing = (k, C, rib, tip) => {
    // C: the corners [low front, low back, high back, high front]; the sail bulges outwards
    const [a, b, c, d] = C, P = (u, w, o = .5) => { const v = w * (1 - .2 * Math.sin(PI * u)), q = u + .16 * Math.sin(PI * v) * u; return [0, 1, 2].map(i => lerp(lerp(a[i], b[i], q), lerp(d[i], c[i], q), v) + (i === 0 ? o * Math.sin(PI * u) * Math.sin(PI * Math.min(1, v * 1.1)) : 0)) }
    sail(k, Array.from({ length: 7 }, (_, i) => Array.from({ length: 7 }, (_, j) => P(i / 6, j / 6))), { cells: .62, full: .5 })
    const line = (f, w, m = 'main', end = 1) => blade(k, Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [...f(t), w * (1 - .35 * t * end), w * (1 - .35 * t * end)] }), { m, ref: [0, 1, .3] })
    line(t => P(0, t), rib); line(t => P(1, t), rib * .7, 'main', 0); line(t => P(t, 1), rib * .75); line(t => P(t, 0), rib * .8, 'trim', 0)
    // the spike the front rib ends in
    const e = P(0, 1), f = P(0, .8), g = e.map((x, i) => x + (x - f[i]) * tip); blade(k, [[...f, rib * .8, rib * .8], [...e, rib * .66, rib * .66], [...g, .03, .03]], { m: 'trim', ref: [0, 1, .3] })
  }
  rig.add('drive', root, k => {
    k.mirror(() => {
      wing(k, [[1.9, -1.0, 1.4], [2.5, -1.3, -2.4], [3.9, 1.6, -4.4], [3.4, 3.9, -1.9]], .27, 1.2)
      wing(k, [[1.2, .5, -1.8], [1.7, -.7, -3.7], [2.9, 1.3, -6.6], [2.1, 4.3, -5.0]], .22, .5)
      blade(k, [[2.3, -1.1, 1.7, .4, .36], [2.7, -1.35, -.4, .44, .4], [2.6, -1.25, -2.6, .3, .3], [2.5, -.9, -4.2, .03, .05]], { m: 'main', ref: [1, .3, 0] })
    })
    wing(k, [[.55, 1.9, -1.1], [-.55, 1.9, -1.1], [-.16, 5.0, -4.0], [.16, 5.0, -4.0]], .16, .7)
  })
  rig.sockets = {}
} }

/** Points on a circle that lies flat: a from 0 (in front), r out. */
const round = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r]

// ---------------------------------------------------------------- Oracle: a cage of bent blades around a green ball, standing upright on two long points
models['sc2.protoss.oracle'] = { paint: { ...SILVER, main: '#8f93a3', frame: '#3d4152', trim: '#c3c6d2', panel: '#2f6fae', metal: '#6f7484', glow: '#58f06a', accent: '#8fe9ff', glass: '#57e86b', ink: '#0b0c12' }, build(rig) {
  const root = afloat(rig, 7.4, .24, .8)
  rig.main = rig.add('main', root, k => { ball(k, 1.75, { m: 'glow' }); k.clear(() => ball(k, 2.15, { m: 'glass' }), { full: .16 }); k.mouth([0, 0, 2.2]) })
  rig.main.mouth = [[0, 0, 2.2]]; rig.main.move = {}
  rig.add('body', root, k => {
    // the ring it hangs in, on both sides of the ball: a large outer shell with a lit inner edge
    k.mirror(() => {
      const arc = (r, z, w, h, o, from = .32, to = 2.75, lean = .5) => blade(k, Array.from({ length: 8 }, (_, i) => { const t = i / 7, a = lerp(from, to, t), f = Math.sin(PI * Math.min(1, t * 1.25 + .12)); return [Math.sin(a) * r + .2, Math.cos(a) * r * 1.12, z - lean * Math.sin(a), w * (.35 + .65 * f), h * (.35 + .65 * f)] }), { ref: [0, 0, 1], ...o })
      const S = arc(3.35, -.1, .95, .62, { seg: 5 }); arc(2.55, 0, 1.0, .16, { m: 'frame' }); arc(2.5, .62, .2, .2, { m: 'glow' }); inlay(k, S, { u: [1.6, 3.2], w: .4, m: 'frame', low: true }); inlay(k, S, { u: [3.9, 5.6], w: .4, m: 'frame', low: true })
      arc(3.85, -.75, .5, .34, { m: 'metal' }, .7, 2.3)
      // horns on its shoulders, and the hoops behind them
      blade(k, [[1.2, 3.3, -.4, .5, .4], [2.0, 3.7, -.8, .5, .42], [2.5, 4.5, -1.1, .36, .3], [2.5, 5.4, -1.2, .2, .18], [2.35, 6.2, -1.3, .02, .03]], { ref: [0, 0, 1] })
      blade(k, [[.7, 3.5, -1.2, .28, .24], [1.0, 4.7, -2.1, .3, .22], [1.9, 4.6, -3.0, .28, .22], [2.6, 3.2, -3.1, .28, .22], [2.9, 1.7, -2.4, .2, .2]], { m: 'trim', ref: [0, .4, 1] })
      blade(k, [[1.5, 2.6, -1.9, .36, .3], [1.75, 4.2, -2.6, .26, .22], [1.7, 5.7, -3.1, .02, .03]], { m: 'metal', ref: [1, 0, 0] })
      // the long points below
      const L = blade(k, [[2.2, -1.6, .5, .5, .4], [1.65, -2.9, 1.0, .72, .5], [1.15, -4.2, 1.1, .52, .4], [.95, -5.6, .8, .26, .22], [.9, -7, .5, .02, .03]], { ref: [1, 0, -.3] })
      inlay(k, L, { u: [.7, 2.1], w: .34, m: 'accent', h: .04 }); inlay(k, L, { u: [.7, 2.1], w: .34, m: 'accent', h: .04, low: true })
      blade(k, [[2.6, -2.3, -.2, .36, .3], [2.3, -3.6, .1, .34, .3], [2.6, -4.6, .3, .03, .04]], { m: 'metal', ref: [1, 0, 0] })
    })
    // the mask in front: a long blue shield with a lamp, that comes to a beak
    const M = blade(k, [[0, 3.75, -1.6, .7, .3], [0, 3.95, .1, 1.05, .42], [0, 3.2, 1.75, 1.12, .44], [0, 1.6, 2.75, .8, .4], [0, -.2, 3.1, .62, .36], [0, -1.8, 2.9, .5, .3], [0, -3.1, 2.4, .02, .04]], { seg: 5, m: 'main' })
    inlay(k, M, { u: [1.15, 4.6], w: .62, m: 'panel', h: .06, side: .9 })
    k.at(...M(2.15, 0, .9, .06), () => { k.loft([{ y: -.1, p: oval(.5, .78, 12) }, { y: .1, p: oval(.44, .7, 12), hi: true }], { m: 'trim' }); k.at(0, .08, 0, () => k.loft([{ y: 0, p: oval(.32, .54, 12) }, { y: .16, p: oval(.18, .36, 12) }], { m: 'accent', soft: true })) }, [.95, 0, 0])
    k.mirror(() => blade(k, [[.95, 3.6, 1.2, .2, .2], [1.12, 2.2, 2.5, .24, .24], [.75, .4, 3.05, .22, .22], [.9, -1.3, 2.9, .26, .24], [.55, -2.6, 2.6, .02, .04]], { m: 'trim', ref: [1, 0, 0] }))
  })
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Tempest: a huge crescent, open in front, with a ball of lightning in its middle
models['sc2.protoss.tempest'] = { paint: { ...GOLD, panel: '#2a5fd0', glass: '#4aa8ff' }, build(rig) {
  const root = afloat(rig, 5.2, .22, .6), R = 6.2
  rig.add('body', root, k => {
    k.mirror(() => {
      // the arm of the crescent, from the back to its point in front
      const row = [[PI, .62, .8], [2.6, .72, .86], [2.1, .86, .92], [1.62, 1.2, .9], [1.2, 1.42, .74], [.8, 1.1, .52], [.45, .6, .34], [.17, .05, .06]]
      const S = blade(k, row.map(([a, w, h]) => [...round(a, R + w * .35), w, h * .62, h]), { up: [0, 1, 0], seg: 5, m: 'main' })
      // its inner wall, ribbed, with a lit edge above it
      const I = blade(k, row.slice(0, 7).map(([a, w, h]) => [...round(a, R - w * .62, -.12), .22, h * .66, h * .8]), { up: [0, 1, 0], seg: 5, m: 'trim' })
      blade(k, row.slice(0, 7).map(([a, w, h]) => [...round(a, R - w * .5, h * .58), .12, .1]), { up: [0, 1, 0], seg: 5, m: 'glow' })
      k.one(() => { for (let i = 0; i < 9; i++) { const a = lerp(2.75, .95, i / 8), w = lerp(.68, 1.25, Math.min(1, i / 6)); k.at(...round(a, R - w * .62 - .24, -.3), () => k.box(.07, 1.0, .5, { m: 'metal', b: .02 }), [0, a + PI / 2, .25]) } })
      inlay(k, S, { u: [.4, 2.9], w: .4, m: 'panel', h: .07 }); inlay(k, S, { u: [4.2, 6.2], w: .42, m: 'trim', h: .06 })
      // the corner where the arm turns: a hook outwards and a lamp
      blade(k, [[...round(1.75, R + .5, .1), .8, .5], [...round(1.55, R + 1.7, .1), .62, .4], [...round(1.32, R + 2.7, .05), .02, .04]], { ref: [0, 0, 1] })
      k.at(...S(2.75, .1, .9, .08), () => lamp(k, .5, .5, 'glow'))
      // the engines behind, each between two horns
      k.at(...round(2.5, R + 1.0, .75), () => { k.lathe([[.5, 0], [.86, .4], [1.02, .95], [1.02, 1.15], [.8, 1.2]], { n: 10, hi: [3] }); for (const i of [0, 1, 2]) k.lathe([[.88 - i * .2, 1.1 + i * .3], [.84 - i * .2, 1.4 + i * .3], [.6 - i * .2, 1.42 + i * .3]], { n: 10, m: i % 2 ? 'glow' : 'panel' }); k.lathe([[.34, 1.95], [0, 2.3]], { n: 10, m: 'glow' }) }, [-.62, 2.5 - PI, 0])
      for (const [a, r, l, y] of [[2.26, R + .9, 2.7, .5], [2.72, R + 1.2, 3.1, .5], [1.98, R + 1.0, 1.7, .4]]) { const [x, , z] = round(a, r), [X, , Z] = round(a + .06, r + l * .75); blade(k, [[x, y, z, .5, .34], [lerp(x, X, .5), y + l * .3, lerp(z, Z, .5), .42, .28], [X, y + l * .85, Z, .02, .03]], { ref: [Math.cos(a), 0, -Math.sin(a)] }) }
      // spikes below, that point at the ball
      blade(k, [[1.1, -.6, -R + .2, .3, .26], [1.5, -1.5, -R + 1.6, .22, .2], [1.7, -2.3, -R + 3.2, .02, .03]], { m: 'metal' })
    })
    // the head, on the back of the crescent, with a tall fin
    const H = blade(k, [[0, 1.4, -R - 2.6, .3, .3], [0, 1.25, -R - 1, .95, .6, .7], [0, .95, -R + .5, 1.05, .62, .8], [0, .3, -R + 1.9, .62, .4], [0, -.35, -R + 2.9, .02, .05]], { seg: 5 })
    inlay(k, H, { u: [1.1, 2.9], w: .4, m: 'panel' }); k.at(...H(2.35, 0, .9, .05), () => lamp(k, .26, .5), [.38, 0, 0])
    k.mirror(() => blade(k, [[.6, 1.5, -R - .4, .24, .2], [1.0, 2.2, -R - 1.4, .3, .2], [1.15, 3.6, -R - 2.9, .02, .03]], { m: 'trim' }))
    fin(k, [[-R + .2, 1.4], [-R - 1.3, 3.0], [-R - 3.6, 4.6], [-R - 2.5, 2.4], [-R - 2.0, 1.3]], .34); fin(k, [[-R - .5, 1.9], [-R - 1.5, 2.9], [-R - 2.7, 3.7], [-R - 2.0, 2.3], [-R - 1.6, 1.8]], .44, { m: 'panel' })
  })
  // the ball, with lightning in it
  rig.main = rig.add('main', root, k => k.at(0, .1, .3, () => {
    ball(k, .95, { m: 'glow' })
    k.one(() => { for (let i = 0; i < 7; i++) k.at(0, 0, 0, () => k.tube([[0, 0, .8], [.22, .1, 1.2], [-.12, -.08, 1.55], [.1, .06, 2.0]], .06, { m: 'accent', n: 4, step: 1 }), [[.2, 1.0, -.7, .5, -1.1, -.2, .9][i], i * .9 + .3, 0]) })
    k.clear(() => ball(k, 2.15, { m: 'glass', n: 28, rings: 14 }), { full: .22 }); k.mouth([0, 0, 2.2])
  }))
  rig.main.mouth = [[0, .1, 2.5]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Carrier: a long gold pod of open shells, blue inside, with its small fighters beside it
const fighter = k => {
  k.mirror(() => { k.at(.95, 0, 0, () => { k.lathe([[.3, -.85], [.55, -.7], [.62, -.2], [.62, .45], [.5, .7]], { axis: 'z', n: 8, hi: [3] }); k.lathe([[.42, .62], [.42, .74], [0, .8]], { axis: 'z', n: 8, m: 'glow' }); k.at(0, .56, -.1, () => k.box(.3, .12, .7, { m: 'panel', b: .03 })) }); blade(k, [[.95, 0, -.3, .3, .1], [1.6, .05, -.7, .2, .08], [2.0, .1, -1.1, .02, .03]], { m: 'trim', ref: [0, 0, 1] }) })
  k.box(1.3, .42, .7, { m: 'main' }); k.at(0, .26, 0, () => k.box(.5, .14, .5, { m: 'panel', b: .04 })); k.at(0, -.1, .3, () => k.rod(.13, .6, { m: 'metal' }))
}
models['sc2.protoss.carrier'] = { paint: { ...GOLD, main: '#cda14f' }, build(rig) {
  const root = afloat(rig, 6, .2, .5)
  rig.add('body', root, k => {
    // the core, dark with blue light: it shows between the shells
    k.at(0, 0, 0, () => k.lathe([[0, -5.6], [1.2, -5.2], [1.7, -3.4], [1.75, 0], [1.45, 3], [.7, 6], [0, 7]], { axis: 'z', n: 14, m: 'frame', soft: true }))
    k.mirror(() => { for (const [z, w] of [[-2.6, 1.3], [-.4, 1.4], [1.8, 1.3]]) k.at(1.55 - (z > 1 ? .12 : 0), .1, z, () => k.box(.4, .5, w, { m: 'glow', b: .06 })); for (const z of [-1.5, .7, 3.0]) k.at(1.5 - (z > 2 ? .25 : 0), 0, z, () => k.box(.6, 2.2, .3, { m: 'main', b: .08 })) })
    // the roof: a long shell to a pointed nose, with a second one over it
    const T = blade(k, [[0, 1.5, -5.6, .8, .5, .3], [0, 1.95, -4, 2.1, .75, .4], [0, 1.95, -1, 2.35, .8, .4], [0, 1.6, 2.4, 2.0, .7, .4], [0, .95, 5.2, 1.25, .5, .35], [0, .2, 8, .05, .08]], { seg: 6, cut: CUTS.lens })
    for (const s of [1, -1]) { inlay(k, T, { u: [1.4, 4.2], w: s > 0 ? [.62, .86] : [-.86, -.62], m: 'glow', h: .04, side: .5 }) } inlay(k, T, { u: [2.6, 4.5], w: .24, m: 'panel' })
    const B = blade(k, [[0, 2.5, -5.2, .3, .3], [0, 3.0, -4, 1.15, .5], [0, 3.05, -1.6, 1.3, .52], [0, 2.75, .6, .8, .4], [0, 2.35, 2.2, .02, .05]], { m: 'trim', seg: 5 }); inlay(k, B, { u: [.8, 2.9], w: .36, m: 'main' }); k.at(...B(2.3, 0, .9, .07), () => lamp(k, .3, .56), [.05, 0, 0])
    // the bridge, with horns
    k.at(0, 3.5, -3.4, () => { k.loft([{ y: 0, p: rect(1.3, 1.9, .3) }, { y: .5, p: rect(1.1, 1.6, .3) }, { y: .8, p: rect(.7, 1.1, .2), hi: true }], { m: 'main' }); k.at(0, .4, .84, () => k.box(.7, .22, .14, { m: 'glow', b: .03 })); k.mirror(() => blade(k, [[.5, .3, -.2, .22, .2], [1.0, 1.0, .2, .22, .18], [1.0, 1.9, 1.0, .02, .03]], { m: 'trim' })); k.at(0, .7, -.5, () => k.lathe([[.3, 0], [.36, .8], [.2, 1.0]], { n: 8, m: 'metal' })) })
    // the keel: a lower shell, and long ribs that run below it to the front
    blade(k, [[0, -1.4, -5.2, .5, .3, .4], [0, -1.8, -3, 1.5, .3, .6], [0, -1.7, 1, 1.45, .3, .6], [0, -1.1, 4.4, .9, .25, .42], [0, -.45, 7.2, .04, .06]], { seg: 5, m: 'main' })
    k.mirror(() => {
      // the side shells, open like the wing cases of a beetle
      const W = blade(k, [[1.5, 1.2, -5.4, .3, .3, .3, .5], [2.75, 1.1, -3.6, 1.05, .4, .3, .75], [3.0, .75, -.8, .95, .4, .3, .85], [2.55, .4, 2.2, .7, .34, .28, .8], [1.65, .1, 5, .4, .24, .2, .7], [.75, -.05, 7.3, .02, .05, .05, .6]], { seg: 6, m: 'main' }); inlay(k, W, { u: [.8, 3.6], w: .4, m: 'trim' })
      blade(k, [[1.6, -1.2, -5.2, .2, .2], [2.7, -1.5, -3.2, .44, .3], [2.75, -1.45, -.4, .42, .3], [2.0, -1.15, 2.6, .34, .24], [1.0, -.8, 5.6, .02, .04]], { seg: 5, m: 'trim', ref: [1, .5, 0] })
      // the clasp around the middle, with a round lamp
      blade(k, [[1.9, 2.0, .5, .4, .26], [3.0, 1.2, .4, .5, .3], [3.35, 0, .3, .52, .32], [2.9, -1.3, .1, .44, .3], [1.9, -2.2, -.3, .02, .05]], { ref: [0, 0, 1], seg: 5, m: 'main' })
      k.at(3.5, .1, .3, () => { k.lathe([[.55, 0], [.55, .16], [.42, .24]], { axis: 'x', n: 14, m: 'trim', hi: [1] }); k.lathe([[.4, .2], [0, .28]], { axis: 'x', n: 14, m: 'glow' }) })
    })
  })
  // the engines, round and blue, behind at both sides
  rig.add('drive', root, k => k.mirror(() => k.at(2.7, .2, -5.1, () => {
    blade(k, [[-1.6, .5, .9, .5, .4], [-.7, .3, .5, .6, .5], [.1, 0, 0, .6, .6]], { m: 'frame', ref: [0, 1, 0] })
    k.lathe([[.5, -.9], [.98, -.6], [1.12, .1], [.98, .7], [.6, .95]], { axis: 'x', n: 14, m: 'main', hi: [3] }); k.lathe([[.66, .9], [.62, 1.04], [.5, 1.04]], { axis: 'x', n: 14, m: 'trim' }); k.lathe([[.54, .98], [0, 1.1]], { axis: 'x', n: 14, m: 'glow' })
    blade(k, [[.2, .3, -.6, .5, .4], [.3, .5, -1.6, .34, .28], [.4, .8, -2.7, .02, .04]], { m: 'trim' })
    k.at(-.5, 0, -.9, () => k.lathe([[.7, 0], [.62, -.4], [0, -.3]].reverse(), { axis: 'z', n: 12, m: 'glow' }))
  })))
  rig.main = rig.add('main', root, k => { for (const [x, y, z] of [[6.0, -.4, 2.6], [6.4, -.2, -.8], [-6.0, -.4, 2.6], [-6.4, -.2, -.8]]) k.at(x, y, z, () => fighter(k), [0, 0, 0], .72) })
  rig.main.mouth = [[6, -.4, 3.2], [-6, -.4, 3.2]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Phoenix: a gold bird with a long beak and blue wings
models['sc2.protoss.phoenix'] = { paint: { ...GOLD, main: '#cbb07a', trim: '#e9d9ac', frame: '#665238', panel: '#2fa9cf', accent: '#d9fbff', glass: '#2b5de0' }, build(rig) {
  const root = afloat(rig, 5.2, .24, 1.1)
  rig.add('body', root, k => {
    const N = blade(k, [[0, .7, -4.2, .5, .4, .4], [0, 1.05, -2.6, 1.15, .7, .7], [0, .95, -.4, 1.3, .8, .75], [0, .55, 2.0, .95, .62, .6], [0, 0, 4.2, .55, .4, .38], [0, -.7, 6.4, .26, .22, .2], [0, -.95, 7.2, .1, .1, .1]], { seg: 5 })
    inlay(k, N, { u: [2.9, 4.5], w: .3, m: 'frame', h: .03 })
    // a tortoise-like shield on its back around a blue gem
    k.mirror(() => { blade(k, [[.35, 1.7, -2.6, .3, .2], [.95, 1.75, -1.2, .36, .22], [.95, 1.5, .6, .34, .22], [.4, 1.0, 2.5, .02, .05]], { m: 'trim' }); blade(k, [[1.0, .6, -3.2, .3, .3], [1.5, .75, -1.4, .4, .4], [1.35, .45, 1.2, .34, .34], [.75, 0, 3.6, .02, .05]], { m: 'main' }) })
    k.at(0, 1.62, .35, () => { k.loft([{ y: -.2, p: oval(.72, 1.05, 12) }, { y: .16, p: oval(.64, .96, 12), hi: true }], { m: 'frame' }); k.at(0, .12, 0, () => k.loft([{ y: 0, p: oval(.48, .8, 12) }, { y: .26, p: oval(.28, .5, 12) }], { m: 'glass', soft: true })) }, [.16, 0, 0])
    // the tail: a fan of long feathers that rise behind it
    for (const [x, r, l, y, m] of [[0, 0, 4.4, 3.4, 'main'], [.75, .22, 4.8, 3.0, 'main'], [-.75, -.22, 4.8, 3.0, 'main'], [1.35, .42, 3.4, 1.9, 'trim'], [-1.35, -.42, 3.4, 1.9, 'trim']]) { const X = x + r * l * .8; const F = blade(k, [[x * .7, .9, -2.4, .5, .24], [lerp(x, X, .5), .9 + y * .35, -2.4 - l * .5, .56, .22], [X, .9 + y, -2.6 - l, .02, .03]], { m }); if (m === 'main' && x) k.at(...F(.95, 0, .9, .04), () => lamp(k, .2, .2, 'glass'), [.5, 0, 0]) }
  })
  // the wings: they bend down and forward, blue between a gold front and a gold back edge
  rig.add('drive', root, k => k.mirror(() => {
    const F = t => [lerp(1.3, 8.6, t), .55 + 1.1 * Math.sin(PI * t * .8) - 2.4 * t * t, lerp(.6, 1.2, t) + 1.2 * Math.sin(PI * t * .9) - 1.8 * t * t], B = t => [lerp(1.2, 8.7, t), .45 + .95 * Math.sin(PI * t * .8) - 2.4 * t * t, lerp(-3.0, .6, t ** .8) - .5 * Math.sin(PI * t) - 1.6 * t * t]
    const R = Array.from({ length: 11 }, (_, i) => { const t = i / 10, f = F(t), b = B(t), th = .2 * (1 - t) + .05; return [[f[0], f[1] - th, f[2]], [f[0], f[1] + th, f[2]], [b[0], b[1] + th, b[2]], [b[0], b[1] - th, b[2]]] })
    skin(k, R, { m: 'panel', paint: (i, j) => (j === 2 || j === 3 ? 'frame' : 'panel') })
    blade(k, [0, .2, .4, .6, .8, 1].map((t, i) => [...F(t), .5 * (1 - t * .7), .34 * (1 - t * .7)]).concat([[9.6, -2.4, -.9, .02, .03]]), { ref: [0, 0, 1], m: 'main', seg: 3 }); blade(k, [0, .25, .5, .75, .95].map(t => [...B(t), .34 * (1 - t * .6), .22]), { ref: [0, 0, 1], m: 'trim', seg: 3 })
    // lines of light on the blue
    k.one(() => { for (const v of [.36, .64]) k.tube([.14, .35, .55, .78].map(t => { const f = F(t), b = B(t); return [f[0], lerp(f[1], b[1], v) + .2 * (1 - t) + .1, lerp(f[2], b[2], v)] }), .09, { m: 'glow', n: 5, step: 4 }) })
    blade(k, [[5.6, .75, -.9, .3, .2], [6.0, 1.1, -2.0, .22, .16], [6.3, 1.6, -3.0, .02, .03]], { m: 'trim' })
    // the two guns above the roots of the wings
    k.at(2.1, 1.5, -.7, () => { k.loft([{ y: -.9, p: rect(.6, 1.3, .15) }, { y: 0, p: rect(.8, 1.6, .15) }], { m: 'frame' }); k.lathe([[.3, -1.5], [.52, -1.3], [.56, .6], [.44, 1.2]], { axis: 'z', n: 8, hi: [2] }); k.lathe([[.3, 1.0], [.3, 2.1], [.4, 2.15], [.4, 2.4], [.2, 2.4]], { axis: 'z', n: 8, m: 'metal' }); k.lathe([[.22, 2.36], [0, 2.44]], { axis: 'z', n: 8, m: 'glow' }) }, [-.06, 0, 0])
  }))
  rig.main = { group: root, move: {}, mouth: [[2.1, 1.5, 1.8], [-2.1, 1.5, 1.8]] }
  rig.sockets = {}
} }
