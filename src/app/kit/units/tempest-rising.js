// Units of Tempest Rising. The Veti: dark metal with gold edges, stepped like an old temple, with fire inside.
import { rect, oval, both, inset } from '../shape.js'
import { blade, inlay, ball, dome } from '../forms.js'
import { afloat } from '../air.js'

export const models = {}
const PI = Math.PI
const VETI = { main: '#57423f', frame: '#2f2527', trim: '#c9953f', panel: '#7c5444', metal: '#8d7660', rubber: '#221b1c', glow: '#ffd23a', accent: '#ff7a2b', ink: '#0e0a0a', glass: '#ffb12e' }
/** A step of a temple: a dark slab with a gold edge around its top. */
const step = (k, p, h, m = 'main', edge = .22) => { k.loft([{ y: 0, p: inset(p, -.12) }, { y: h * .72, p }], { m }); k.at(0, h * .66, 0, () => k.loft([{ y: 0, p: inset(p, -.1) }, { y: h * .3, p: inset(p, -.1) }, { y: h * .38, p: inset(p, edge * .5), hi: true }], { m: 'trim' })); k.at(0, h, 0, () => k.loft([{ y: 0, p: inset(p, edge) }, { y: h * .1, p: inset(p, edge) }], { m })) }

// ---------------------------------------------------------------- Thunderhead: a square platform with spikes all around, that carries a ball of lightning
models['tempest-rising.veti.thunderhead'] = { paint: VETI, build(rig) {
  const root = afloat(rig, 4.4, .16, .7)
  rig.add('body', root, k => {
    const sq = rect(8.2, 8.2, 2.1)
    k.loft([{ y: -1.9, p: rect(4.6, 4.6, 1.2) }, { y: -.9, p: rect(7.4, 7.4, 1.9) }, { y: -.3, p: sq }], { m: 'frame' }); k.at(0, -.3, 0, () => step(k, sq, 1.0))
    // four corners, each a thick block with a lit slit
    k.around(4, () => k.at(0, .7, 4.35, () => {
      k.loft([{ y: 0, p: both([[2.1, .5], [2.5, -.3], [2.0, -1.3], [.9, -1.5]]) }, { y: 1.0, p: both([[2.0, .3], [2.35, -.4], [1.9, -1.2], [.9, -1.4]]) }, { y: 1.35, p: both([[1.6, -.1], [1.9, -.5], [1.6, -1.1], [.9, -1.3]]) }, { y: 1.42, p: both([[1.5, -.2], [1.8, -.5], [1.5, -1.0], [.9, -1.2]]), hi: true }], { m: 'main' })
      k.at(0, .5, .4, () => k.box(1.9, .26, .18, { m: 'glow', b: .04 }), [-.15, 0, 0]); k.mirror(() => { k.at(1.65, .95, .12, () => k.box(.3, .5, .5, { m: 'trim', b: .06 })); k.at(1.35, 1.32, -.7, () => k.box(.4, .3, .9, { m: 'trim', b: .08 }), [0, .2, 0]) })
    }), PI / 4)
    // the ring that holds the ball: eight brackets that lean in
    k.lathe([[3.3, .6], [3.4, 1.1], [3.0, 1.5], [2.6, 1.5]], { n: 8, m: 'frame', from: 0 })
    k.around(8, i => { blade(k, [[0, .9, 3.6, .5, .34], [0, 1.7, 3.35, .52, .34], [0, 2.45, 2.85, .34, .26]], { m: i % 2 ? 'main' : 'panel' }); k.at(0, 1.62, 3.62, () => k.box(.5, .5, .16, { m: i % 2 ? 'trim' : 'glow', b: .04 }), [-.35, 0, 0]) })
  })
  // spikes around the edge: long ones on the corners, shorter ones between them, and a pod in the middle of each side
  rig.add('drive', root, k => {
    k.around(8, i => { const l = i % 2 ? 8.4 : 7.6; const S = blade(k, [[0, -.3, 4.2, 1.05, .55], [0, -.45, 5.5, .8, .42], [0, -.85, l, .03, .05]], { m: 'main', cut: undefined }); inlay(k, S, { u: [.15, 1.5], w: .2, m: 'trim' }) }, PI / 8)
    k.around(4, () => k.at(0, -.2, 4.7, () => {
      k.loft([{ y: -.9, p: both([[.9, 1.0], [1.2, -.6]]) }, { y: .1, p: both([[1.1, 1.5], [1.5, -.6]]) }, { y: .5, p: both([[.8, 1.0], [1.3, -.6]]) }], { m: 'main' }); k.at(0, -.05, 1.42, () => k.box(1.0, .26, .2, { m: 'glow', b: .04 })); k.mirror(() => k.at(1.1, .4, .3, () => k.box(.24, .26, 1.6, { m: 'trim', b: .06 }), [0, -.2, 0])); k.one(() => { for (const x of [-.6, -.2, .2, .6]) k.at(x, .46, .2, () => k.box(.16, .16, .8, { m: 'metal', b: .03 })) })
    }))
    k.around(8, () => blade(k, [[0, -1.2, 3.6, .5, .4], [0, -1.8, 4.6, .36, .3], [0, -2.5, 5.2, .02, .04]], { m: 'frame' }), 0)
  })
  rig.main = rig.add('main', root, k => k.at(0, 2.3, 0, () => {
    ball(k, 2.25, { m: 'glow' })
    k.one(() => { for (let i = 0; i < 8; i++) k.at(0, 0, 0, () => k.tube([[-1.5, 1.75, .3], [-.6, 2.1, .75], [-.3, 2.05, 1.05], [.7, 1.6, 1.55], [.8, 1.0, 1.95]], .09, { m: 'accent', n: 5, step: 1 }), [[.1, -.8, 1.2, 2.2, -.4, .6, 1.7, 2.8][i], i * .8, 0]) })
    k.clear(() => ball(k, 2.6, { m: 'glass', n: 28, rings: 14 }), { full: .18 }); k.mouth([0, 0, 2.6])
  }))
  rig.main.mouth = [[0, 2.3, 2.6]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Vimana: a flying stepped pyramid with four arms, fire in its seams and a gold dome on top
models['tempest-rising.veti.vimana'] = { paint: { ...VETI, main: '#4b3a3c', panel: '#6a4a42', glass: '#e0aa45' }, build(rig) {
  const root = afloat(rig, 6.2, .2, .5)
  // a kite with four corners: the nose is the longest
  const kite = s => both([[0, 7.0 * s], [.95 * s, 5.6 * s], [2.3 * s, 2.7 * s], [5.6 * s, .3 * s], [5.9 * s, -.9 * s], [2.7 * s, -2.6 * s], [1.1 * s, -5.0 * s], [0, -5.4 * s]])
  rig.add('body', root, k => {
    k.loft([{ y: -2.6, p: kite(.24) }, { y: -1.5, p: kite(.62) }, { y: -.5, p: kite(.96) }, { y: 0, p: kite(1) }], { m: 'frame' })
    let y = 0; for (const [s, h, m] of [[1, .8, 'main'], [.8, 1.0, 'main'], [.61, 1.05, 'panel'], [.44, 1.1, 'main'], [.3, 1.0, 'panel']]) { const Y = y; k.at(0, Y, 0, () => step(k, kite(s), h, m, .26)); y += h }
    // carved bands on the front, and fire in the seam along the spine
    k.mirror(() => { for (const [x, Y, z, a, l] of [[2.6, .84, 2.4, -.78, 1.4], [2.1, 1.84, 1.8, -.78, 1.0], [3.6, .84, -1.2, .72, 1.4]]) k.at(x, Y, z, () => { k.box(.34, .3, l, { m: 'trim', b: .07 }); k.at(.42, 0, 0, () => k.box(.2, .22, l * .66, { m: 'accent', b: .04 })) }, [0, a, 0]) })
    for (const [Y, z, l] of [[.86, 5.3, 1.7], [1.86, 4.1, 1.5], [2.9, 2.95, 1.2], [4.0, 1.95, .8]]) k.at(0, Y, z, () => { k.box(.7, .2, l + .3, { m: 'frame', b: .05 }); k.at(0, .1, 0, () => k.box(.34, .16, l, { m: 'glow', b: .04 })) })
    // the tower: a head with long plates hanging down at its sides, and the gold dome
    k.at(0, 4.8, -.2, () => {
      k.loft([{ y: 0, p: oval(1.5, 1.7, 8, PI / 8) }, { y: 1.0, p: oval(1.25, 1.4, 8, PI / 8) }, { y: 1.5, p: oval(1.5, 1.6, 8, PI / 8) }, { y: 1.9, p: oval(1.35, 1.45, 8, PI / 8), hi: true }], { m: 'main' })
      k.around(6, () => blade(k, [[0, 1.9, 1.1, .3, .3], [0, 1.7, 1.75, .42, .26], [0, .5, 2.2, .36, .22], [0, -1.1, 2.55, .2, .16], [0, -2.0, 2.6, .02, .03]], { m: 'panel' }), PI / 6)
      k.around(6, () => k.at(0, .75, 1.42, () => k.box(.4, .7, .2, { m: 'accent', b: .05 })))
      k.lathe([[1.3, 1.8], [1.62, 1.95], [1.62, 2.2], [1.3, 2.35]], { n: 12, m: 'trim', hi: [2] }); k.at(0, 2.7, 0, () => ball(k, 1.32, { m: 'glass', n: 24 }))
    })
  })
  // four arms with tips that turn up, and fire below them
  rig.add('drive', root, k => {
    const arm = (l, w) => { const S = blade(k, [[0, .1, -1.4, w, .6], [0, -.05, l * .4, w * .9, .55], [0, .15, l * .8, w * .62, .46], [0, 1.0, l, .34, .34], [0, 2.1, l + .15, .03, .05]], { m: 'main' }); inlay(k, S, { u: [.4, 2.4], w: .3, m: 'trim' }); k.at(0, -.55, l * .5, () => { k.lathe([[.42, .3], [.62, .1], [.62, -.3], [.46, -.4]], { n: 10, m: 'metal' }); k.lathe([[.46, -.3], [.52, -.8], [.3, -1.5], [0, -2.4]], { n: 8, m: 'glow' }); k.lathe([[.5, -.36], [.62, -.7], [.36, -1.0], [.2, -1.0]], { n: 8, m: 'accent' }) }, [-.5, 0, 0]) }
    k.mirror(() => k.at(5.6, 0, -.3, () => arm(2.9, .95), [0, PI / 2 + .12, 0])); k.at(0, -.1, 5.6, () => arm(3.0, .85)); k.at(0, -.1, -4.6, () => arm(2.4, .85), [0, PI, 0])
  })
  rig.main = { group: root, move: {}, mouth: [[0, .5, 8]] }
  rig.sockets = {}
} }
