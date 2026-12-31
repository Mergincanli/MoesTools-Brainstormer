// Units of Tempest Rising. The Veti: dark metal with gold edges, stepped like an old temple, with fire inside. The GDF: blue and pale grey. The Dynasty: dark red and worn grey.
import { rect, oval, both, inset, scaled } from '../shape.js'
import { blade, inlay, ball, dome, hull, lerp, sec, sheet, skin } from '../forms.js'
import { afloat, fist, hand, spinner, tracks, trooper, tyre, wheels } from '../frames.js'
import { cover } from '../beasts.js'
import { MAN, block, boot, cloth, face, front, hose, slice, stack } from './ra2.js'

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

// ---------------------------------------------------------------- the GDF: blue plates and pale grey ones, gold edges, black between them
const GDF = { main: '#3c6cb4', frame: '#33363e', trim: '#e6a42c', panel: '#c5cad1', metal: '#878e98', rubber: '#2b2c30', glow: '#ffe3b8', accent: '#8a6a50', ink: '#121317', glass: '#4d6a80' }
const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0))
/** A standing plate at x. */
const plateAt = (k, x, p, th, m, b = .12) => k.at(x, 0, 0, () => slice(k, p, th, { m, b }))

// ---------------------------------------------------------------- Sentinel: a high blue car on fat tyres with a gold scoop on its bonnet, a gold brow over the windscreen, a many-barrelled gun on the roof and a hoop of black pipe at the back
models['tempest-rising.gdf.sentinel'] = { paint: { ...GDF, glow: '#ff9a86', accent: '#7a5a42' }, build(rig) {
  wheels(rig, { at: [[3.05, 3.55, 1.62, 1.7], [3.05, -3.45, 1.62, 1.7]], look(k, r, w) {
    tyre(k, r, w, { blocks: 0, wall: .54 }); k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; for (const s of [1, -1]) k.at(s * w * .25, Math.cos(a) * r * .985, Math.sin(a) * r * .985, () => k.box(w * .47, .14, r * .36, { m: 'rubber', b: .04 }), [a, 0, 0]) } })
    k.lathe([[r * .56, w * .3], [r * .54, w * .46], [r * .44, w * .46], [r * .4, w * .34], [r * .2, w * .36], [r * .18, w * .52], [0, w * .54]], { axis: 'x', n: 16, m: 'metal', hi: [1] }); k.lathe([[0, -w * .4], [r * .56, -w * .4]], { axis: 'x', n: 14, m: 'frame' })
    k.at(w * .5, r * .3, 0, () => k.box(.12, r * .34, .26, { m: 'main', b: .04 }))
  } })
  rig.add('body', null, k => {
    // the ladder below, axles and steps
    k.at(0, 1.75, 0, () => k.box(2.9, .7, 9.6, { m: 'frame', b: .14 })); for (const z of [3.55, -3.45]) k.at(0, 1.62, z, () => { k.box(4.6, .42, .46, { m: 'metal', b: .1 }); k.lathe([[0, -.5], [.5, -.3], [.5, .3], [0, .5]], { axis: 'z', n: 12, m: 'frame' }) })
    k.mirror(() => { k.at(2.75, 1.45, .05, () => { k.box(1.0, .2, 2.9, { m: 'frame', b: .06 }); k.at(.1, .13, 0, () => k.box(.62, .08, 2.4, { m: 'main', b: .03 })); for (const z of [-1.2, 1.2]) k.at(-.7, .3, z, () => k.box(.9, .2, .2, { m: 'metal', b: .04 }), [0, 0, -.6]) }) })
    // the bonnet: blue sides that slope to a flat dark top
    hull(k, [sec(.9, [1.75, 3.85], [2.35, 3.5, 2.3], [1.9, 1.9]), sec(4.4, [1.65, 3.6], [2.25, 3.25, 2.3], [1.8, 1.9]), sec(5.35, [1.5, 3.3], [2.1, 3.05, 2.35], [1.7, 2.05])], { m: 'main' })
    k.at(0, 3.72, 2.75, () => k.plate(both([[1.5, -1.7], [1.42, 1.6], [.9, 1.95]]), .12, { m: 'frame', b: .04 }), [.072, 0, 0])
    k.at(0, 3.86, 2.5, () => { k.loft([{ y: -.1, p: both([[.95, -1.5], [.82, 1.5]]) }, { y: .42, p: both([[.88, -1.45], [.74, 1.2]]) }, { y: .5, p: both([[.8, -1.4], [.66, 1.12]]), hi: true }], { m: 'trim' }); k.at(0, .48, -.12, () => k.one(() => { for (let i = 0; i < 6; i++) k.at(0, .03, -.95 + i * .38, () => k.box(1.14, .1, .2, { m: 'panel', b: .03 })) })) }, [.05, 0, 0])
    // the front: a dark grille, two clusters of lamps, a bright bar round them, and the winch below
    k.at(0, 2.72, 5.4, () => { k.box(3.7, 1.05, .3, { m: 'ink', b: .06 }); k.one(() => { for (let i = -3; i < 4; i++) k.at(i * .26, 0, .18, () => k.box(.13, .8, .12, { m: 'metal', b: .02 })) }); k.mirror(() => k.at(1.42, .02, .2, () => { k.box(.8, .78, .2, { m: 'panel', b: .08 }); k.at(0, 0, .1, () => k.box(.58, .54, .12, { m: 'glow', b: .06 })) })) })
    k.mirror(() => k.tube([[.2, 3.3, 5.75], [1.6, 3.3, 5.72], [2.05, 3.0, 5.6], [2.05, 2.3, 5.6], [1.7, 1.95, 5.72], [.2, 1.95, 5.8]], .12, { m: 'panel', step: 3 })); k.at(0, 1.75, 5.55, () => { k.box(3.4, .55, .5, { m: 'metal', b: .1 }); k.at(0, -.1, .4, () => { k.lathe([[0, -.55], [.4, -.55], [.4, .55], [0, .55]], { axis: 'x', n: 12, m: 'main' }); k.at(0, -.45, .12, () => k.box(.34, .5, .26, { m: 'metal', b: .06 })) }) })
    // dark arches over the wheels, a gold rolled bag above the front one
    k.mirror(() => { for (const z of [3.55, -3.45]) k.at(2.55, 0, z, () => slice(k, [[-2.15, 1.9], [-1.5, 3.25], [1.5, 3.25], [2.1, 2.2], [1.95, 2.05], [1.3, 2.95], [-1.3, 2.95], [-1.9, 1.8]], 1.5, { m: z > 0 ? 'main' : 'frame', b: .08 })); k.at(2.75, 3.62, 2.9, () => { k.lathe([[0, -.95], [.3, -.95], [.36, -.8], [.36, .8], [.3, .95], [0, .95]], { axis: 'z', n: 12, m: 'accent', hi: [1, 3] }); for (const z of [-.5, .5]) k.lathe([[.35, z - .1], [.42, z - .08], [.42, z + .08], [.35, z + .1]], { axis: 'z', n: 12, m: 'trim' }) }); k.at(2.5, 4.1, 1.5, () => { k.box(.5, .7, .16, { m: 'main', b: .05 }); k.at(-.2, -.3, 0, () => k.box(.4, .12, .12, { m: 'metal', b: 0 })) }) })
    // the cab, black, with its windows
    const c = (z, y0, y1, w0, w1) => [[-w0, y0, z], [w0, y0, z], [w0 + .02, 3.75, z], [w1, y1, z], [-w1, y1, z], [-w0 - .02, 3.75, z]]
    skin(k, [c(-1.9, 2.2, 5.35, 2.3, 1.75), c(.35, 2.2, 5.4, 2.3, 1.75), [[-2.3, 2.2, 1.55], [2.3, 2.2, 1.55], [2.2, 3.75, 1.55], [1.95, 4.0, 1.45], [-1.95, 4.0, 1.45], [-2.2, 3.75, 1.55]]], { m: 'frame', hi: [2, 4] })
    k.at(0, 4.55, 1.1, () => { k.box(3.35, .12, 1.35, { m: 'glass', b: .04 }); k.at(0, .06, 0, () => k.box(.16, .1, 1.3, { m: 'frame', b: 0 })) }, [.92, 0, 0])
    k.mirror(() => { for (const [z, l] of [[-.05, 1.25], [-1.32, .85]]) k.at(2.12, 4.45, z, () => k.box(.1, .95, l, { m: 'glass', b: .04 }), [0, 0, .33]); k.at(2.33, 3.0, -.35, () => { k.box(.12, 1.2, 1.7, { m: 'frame', b: .06 }); k.at(.05, .1, -.5, () => k.box(.1, .14, .4, { m: 'metal', b: 0 })) }) })
    // the gold brow with a lamp at each corner
    k.at(0, 5.42, .55, () => { k.loft([{ y: -.14, p: both([[1.9, -.5], [1.98, .35], [1.5, .8]]) }, { y: .16, p: both([[1.86, -.5], [1.92, .3], [1.45, .72]]) }, { y: .26, p: both([[1.75, -.45], [1.8, .2], [1.35, .6]]), hi: true }], { m: 'trim' }); k.mirror(() => k.at(1.5, .28, .32, () => k.box(.62, .22, .42, { m: 'panel', b: .06 }), [0, .35, 0])) }, [.05, 0, 0])
    // the bed: blue boxes along both sides, a dark cover with a gold line, and the hoop
    hull(k, [sec(-5.4, [1.6, 3.9], [2.2, 3.5, 2.4], [1.8, 2.1]), sec(-1.8, [1.7, 3.9], [2.3, 3.5, 2.3], [1.8, 1.9])], { m: 'main' })
    k.at(0, 4.35, -3.5, () => { k.box(2.7, 1.1, 3.4, { m: 'frame', b: .1 }); k.at(0, .57, -.1, () => { k.one(() => { for (const x of [-.7, -.25, .25, .7]) k.at(x, 0, .2, () => k.box(.14, .08, 2.4, { m: 'metal', b: 0 })) }); k.at(0, .02, -1.3, () => k.box(2.4, .1, .24, { m: 'trim', b: .02 })) }) })
    k.mirror(() => {
      k.at(1.92, 4.45, -3.0, () => k.loft([{ y: -.75, p: rect(1.1, 2.7, .2) }, { y: .3, p: rect(1.1, 2.7, .2) }, { y: .6, p: scaled(rect(1.1, 2.7, .2), .7, .9, -.1) }, { y: .66, p: scaled(rect(1.1, 2.7, .2), .62, .86, -.1), hi: true }], { m: 'main' }))
      k.at(2.45, 4.0, -4.3, () => { k.box(.75, 1.2, 1.1, { m: 'accent', b: .14 }); k.at(.38, 0, 0, () => k.one(() => { for (const y of [-.3, .1]) k.at(0, y, 0, () => k.box(.08, .14, .8, { m: 'trim', b: 0 })) })) }); k.at(2.5, 3.85, -3.0, () => k.box(.7, .8, .95, { m: 'rubber', b: .1 }))
      k.at(1.75, 3.0, -5.46, () => k.box(.6, .5, .16, { m: 'glow', b: .05 }))
      k.tube([[1.55, 4.6, -3.2], [1.6, 5.9, -3.7], [1.55, 6.15, -4.5], [1.5, 6.15, -4.75], [.7, 6.15, -5.0], [0, 6.15, -5.0]], .15, { m: 'rubber', step: 4 }); k.tube([[1.5, 6.1, -4.75], [1.55, 4.9, -5.1], [1.6, 3.8, -5.15]], .15, { m: 'rubber', step: 2 })
    })
    // three whips with gold sockets
    for (const [x, y, z, h] of [[-2.3, 3.5, 4.3, 2.7], [-1.95, 5.0, -2.1, 4.2], [2.0, 5.0, -4.2, 2.4]]) k.at(x, y, z, () => { k.lathe([[.2, 0], [.2, .7], [.12, .8], [0, .8]], { n: 10, m: 'trim' }); k.lathe([[.075, .7], [.05, h], [0, h + .04]], { n: 6, m: 'rubber' }) }, [-.06, 0, 0])
  })
  const tur = rig.node(null, [0, 5.42, -.95], [0, 0, 0], .88)
  rig.add('turret', tur, k => {
    k.lathe([[1.35, -.1], [1.35, .16], [1.15, .26], [0, .26]], { n: 20, m: 'frame', hi: [1] })
    // a blue wedge with a dark lid and a green light in its cheek
    skin(k, [[[-.95, .3, -1.6], [.95, .3, -1.6], [.8, 1.25, -1.5], [-.8, 1.25, -1.5]], [[-1.15, .28, -.6], [1.15, .28, -.6], [.9, 1.6, -.6], [-.9, 1.6, -.6]], [[-1.1, .28, .7], [1.1, .28, .7], [.75, 1.5, .5], [-.75, 1.5, .5]], [[-.6, .4, 1.5], [.6, .4, 1.5], [.5, 1.0, 1.4], [-.5, 1.0, 1.4]]], { m: 'main', hi: [2] })
    k.at(0, 1.56, -.6, () => k.plate(rect(1.15, 1.7, .2), .16, { m: 'frame', b: .05 })); k.mirror(() => { k.at(1.12, .9, .15, () => k.box(.14, .55, .24, { m: 'trim', b: .03 }), [0, .1, .24]); k.at(1.12, .7, -.9, () => k.box(.35, .7, .9, { m: 'metal', b: .1 })) })
  })
  rig.main = rig.add('main', tur, k => k.at(0, .74, 1.3, () => {
    k.at(0, 0, .1, () => k.box(.86, .8, 1.0, { m: 'frame', b: .14 })); k.at(.55, -.05, .1, () => k.box(.4, .6, .9, { m: 'metal', b: .1 }))
    k.moving('spin', [0, 0, 0], () => { k.lathe([[0, .5], [.42, .5], [.42, .85], [.2, .9]], { axis: 'z', n: 12, m: 'metal' }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.at(Math.sin(a) * .25, Math.cos(a) * .25, .8, () => k.lathe([[.12, 0], [.12, 2.7], [.06, 2.7], [0, 2.6]], { axis: 'z', n: 7, m: 'metal' })) } for (const z of [1.7, 3.1]) k.lathe([[.3, z], [.43, z + .03], [.43, z + .26], [.3, z + .3]], { axis: 'z', n: 12, m: 'frame', hi: [1] }) })
  }))
  rig.main.mouth = [[0, .74, 4.9]]
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Shieldmaiden: a long pale hovercraft on a skirt of brown bags, pointed in front, two blue nacelles with big square exhausts behind, and a blue laser turret with a red eye between them
models['tempest-rising.gdf.shieldmaiden'] = { paint: { ...GDF, rubber: '#75604d', panel: '#cfd3d6', glow: '#ff4a3a', metal: '#7b828c' }, build(rig) {
  const root = afloat(rig, .12, .07, 1.3), O = both([[1.5, 7.9], [2.9, 6.6], [3.9, 2.0], [4.1, -2.0], [4.1, -6.4], [3.3, -7.6]])
  rig.add('drive', root, k => {
    // the skirt: one bag beside the other all the way round
    k.loft([{ y: .2, p: scaled(O, .86, .92) }, { y: 1.9, p: scaled(O, .94, .97) }], { m: 'ink' })
    for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.2)), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++) { const q = (j + .5) / n; k.at(lerp(a[0], b[0], q) * .95, 0, lerp(a[1], b[1], q) * .97, () => k.loft([{ y: .02, p: oval(l / n * .4, .42, 8, PI / 8) }, { y: .55, p: oval(l / n * .53, .72, 8, PI / 8) }, { y: 1.3, p: oval(l / n * .53, .7, 8, PI / 8) }, { y: 1.85, p: oval(l / n * .44, .45, 8, PI / 8) }], { m: 'rubber', soft: true }), [0, -t, 0]) } }
  })
  rig.add('body', root, k => {
    k.loft([{ y: 1.6, p: scaled(O, 1.0) }, { y: 1.72, p: scaled(O, 1.03, 1.02) }, { y: 1.98, p: scaled(O, 1.03, 1.02) }, { y: 2.12, p: scaled(O, .98, .99), hi: true }], { m: 'metal' })
    // white armour along the front half, folded outwards
    k.mirror(() => skin(k, [[[1.45, 2.05, 7.7], [1.75, 2.05, 7.95], [1.65, 2.6, 7.7], [1.3, 2.6, 7.5]], [[2.4, 2.05, 6.3], [3.15, 2.0, 6.5], [2.75, 3.1, 6.0], [2.2, 3.1, 5.9]], [[2.9, 2.05, 2.2], [4.2, 1.95, 2.2], [3.55, 3.4, 2.0], [2.7, 3.4, 2.0]], [[2.9, 2.05, -.6], [4.35, 1.95, -.6], [3.7, 3.2, -.7], [2.8, 3.2, -.7]]], { m: 'panel', hi: [2] }))
    k.mirror(() => k.at(3.95, 2.6, 2.2, () => k.box(.1, .9, .1, { m: 'ink', b: 0 }), [0, 0, .5]))
    // the hull: it rises from a low nose to a flat deck
    hull(k, [sec(-7.0, [1.9, 4.2], [2.6, 3.5, 2.2], [2.4, 2.0]), sec(-1.0, [2.0, 4.5], [2.8, 3.6, 2.2], [2.5, 2.0]), sec(3.2, [1.8, 4.4], [2.55, 3.5, 2.2], [2.4, 2.0]), sec(5.8, [1.3, 3.3], [1.95, 2.9, 2.2], [1.8, 2.0]), sec(7.2, [.95, 2.6], [1.4, 2.4, 2.1], [1.3, 2.0])], { m: 'panel' })
    // the nose: blue cheeks, a black window between them, a gold bar between two posts
    k.mirror(() => { sheet(k, [[.75, 4.2, 3.9], [1.5, 4.15, 3.8], [1.36, 2.98, 6.6], [.62, 3.05, 6.6]], .16, { m: 'main' }); k.at(1.62, 2.85, 7.15, () => { k.box(.75, 1.15, .95, { m: 'main', b: .16 }); k.at(0, .1, .46, () => k.one(() => { for (const y of [-.25, 0, .25]) k.at(0, y, 0, () => k.box(.5, .1, .12, { m: 'panel', b: .02 })) })) }, [-.25, 0, .1]) })
    k.at(0, 3.86, 4.86, () => k.box(1.6, .14, 1.35, { m: 'ink', b: .05 }), [.42, 0, 0]); k.at(-1.3, 3.0, 7.25, () => k.lathe([[0, 0], [.18, 0], [.18, 2.6], [0, 2.6]], { axis: 'x', n: 10, m: 'trim' }))
    // the deck: a blue plate with a cross, gold marks, windows at the side
    cross8(k, 0, 4.42, 2.5, .95); k.mirror(() => { k.at(1.42, 4.52, 1.0, () => k.box(.3, .3, .7, { m: 'main', b: .06 })); k.at(1.35, 4.5, 3.0, () => k.box(.3, .3, .6, { m: 'main', b: .06 })); k.at(2.35, 4.05, .9, () => k.box(.14, .5, 2.2, { m: 'ink', b: .04 }), [0, 0, .7]); k.at(2.62, 3.62, -.2, () => k.box(.16, .22, 1.9, { m: 'trim', b: .03 }), [0, 0, .3]); k.at(1.05, 4.5, 1.4, () => k.box(.1, .08, 3.4, { m: 'ink', b: 0 })) }); k.at(.5, 4.5, 1.15, () => k.box(.7, .14, .5, { m: 'trim', b: .04 }))
    // the nacelles: a dark wing out from the hull, a blue block with a cross on its slanted face, and a pale square exhaust behind
    k.mirror(() => {
      skin(k, [[[2.2, 2.1, .6], [3.6, 2.1, .3], [3.1, 2.7, .2], [2.2, 3.4, .5]], [[2.2, 2.1, -2.0], [4.1, 2.1, -2.0], [3.9, 4.3, -2.3], [2.2, 4.7, -2.3]], [[2.2, 2.1, -6.4], [4.1, 2.1, -6.4], [3.9, 4.4, -6.4], [2.2, 4.7, -6.4]]], { m: 'metal', hi: [2] })
      k.at(3.15, 4.6, -3.75, () => { k.loft([{ y: -.9, p: rect(2.2, 3.0, .4) }, { y: .4, p: rect(2.3, 3.1, .5) }, { y: .85, p: rect(1.7, 2.5, .5) }, { y: .92, p: rect(1.6, 2.4, .5), hi: true }], { m: 'main' }); cross8(k, 0, .9, 0, .82) }, [0, 0, -.32])
      k.at(3.2, 4.85, -7.0, () => { k.loft([{ y: -1.0, p: rect(1.5, 3.6, .2) }, { y: .7, p: rect(1.6, 3.8, .25) }, { y: 1.05, p: rect(1.2, 3.5, .2) }, { y: 1.12, p: rect(1.1, 3.4, .2), hi: true }], { m: 'panel' }); k.at(0, .1, -1.88, () => k.box(1.1, 1.2, .16, { m: 'ink', b: .05 })); k.at(.8, .1, -.4, () => k.one(() => { for (const y of [-.4, -.05, .3]) k.at(0, y, 0, () => k.box(.1, .16, 1.4, { m: 'ink', b: 0 })) })) }, [.24, 0, -.12])
      // three bent pipes at the side
      for (const z of [-.95, -1.75, -2.55]) k.tube([[3.0, 3.7, z], [3.9, 3.75, z - .1], [4.35, 3.1, z - .3], [4.2, 2.2, z - .5]], .3, { m: 'rubber', n: 8, step: 4 })
      k.one(() => { for (let i = 0; i < 4; i++) k.at(3.0 + i * .02, 2.6 + i * .32, .25 - i * .4, () => k.box(1.0, .14, .4, { m: 'ink', b: 0 })) })
    })
    k.at(0, 4.45, -1.9, () => k.plate(rect(3.4, 3.9, .5), .26, { m: 'frame', b: .1 }))
  })
  const tur = rig.node(root, [0, 4.7, -2.3])
  rig.add('turret', tur, k => {
    k.lathe([[1.6, -.05], [1.6, .2], [1.3, .34], [1.1, .7], [0, .7]], { n: 22, m: 'metal', hi: [1] })
    // the long block behind, with a dark grille in its roof
    hull(k, [sec(-4.6, [.8, 2.0], [1.15, 1.7, .7], [.9, .4]), sec(-3.9, [.95, 2.45], [1.4, 2.0, .6], [1.1, .3]), sec(-.9, [.95, 2.5], [1.4, 2.0, .6], [1.1, .35]), sec(-.2, [.8, 2.2], [1.2, 1.8, .7], [.9, .5])], { m: 'main' })
    k.at(0, 2.46, -2.9, () => { k.plate(rect(1.5, 1.8, .15), .1, { m: 'ink', b: 0 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .1, -.7 + i * .35, () => k.box(1.3, .12, .16, { m: 'metal', b: .02 })) }) }); k.mirror(() => k.at(1.02, 1.5, .5, () => slice(k, [[-1.0, -1.0], [.5, -.8], [.9, .1], [.3, .8], [-.7, .7]], .34, { m: 'main', b: .1 })))
  })
  // the barrel: a short fat drum that looks up a little, with a red lens in a dark face
  rig.main = rig.add('main', tur, k => k.at(0, 1.5, .4, () => k.moving('recoil', [0, 0, 0], () => {
    k.lathe([[0, -1.2], [.8, -1.2], [.95, -1.0], [.95, .9], [1.08, 1.0], [1.08, 1.5], [.9, 1.7], [.68, 1.7], [.6, 1.4]], { axis: 'z', n: 12, m: 'main', hi: [5] }); k.lathe([[.64, 1.42], [0, 1.42]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[.46, 1.4], [.42, 1.6], [.2, 1.74], [0, 1.76]], { axis: 'z', n: 14, m: 'glow', soft: true })
    k.at(0, .98, .1, () => k.box(.9, .24, 1.2, { m: 'panel', b: .07 })); k.at(.62, .86, 1.2, () => k.box(.4, .4, .7, { m: 'panel', b: .08 })); k.at(.62, .86, 1.56, () => k.box(.24, .24, .1, { m: 'glow', b: .03 }))
  }), [-.2, 0, 0]))
  rig.main.mouth = [[0, 1.9, 2.3]]
  rig.sockets = {}
  return { tur }
} }
/** A blue plate with eight sides and a cross cut into it, r wide. */
function cross8(k, x, y, z, r) { k.at(x, y, z, () => { k.plate(rect(r * 2, r * 2, r * .5), .2, { m: 'main', b: .07 }); k.at(0, .2, 0, () => k.one(() => { for (const s of [1, -1]) k.at(0, 0, 0, () => k.box(r * .24, .06, r * 1.7, { m: 'ink', b: 0 }), [0, s * PI / 4, 0]) })) }) }

// ---------------------------------------------------------------- the Dynasty: dark red and worn grey, gold seams, and Tempest glowing red in every slot
const DYN = { main: '#92292d', frame: '#3b3735', trim: '#c8963a', panel: '#9a958e', metal: '#7d7a77', rubber: '#47433f', glow: '#ff5230', accent: '#ff9a6a', ink: '#141010', glass: '#ff7a50' }

// ---------------------------------------------------------------- Voltaic Tank: a drum of Tempest across the back of a round turret, thick ribbed pipes from it, and a huge gun that ends in two jaws far in front of the hull
models['tempest-rising.dynasty.voltaic-tank'] = { paint: DYN, build(rig) {
  const t = tracks(rig, { half: 3.25, l: 13.2, w: 1.9, n: 5, r: .66, front: [.62, .52], back: [.95, .72], pad: .74, rollers: 1, hub: (k, q) => k.lathe([[0, 0], [q, 0], [q, .5], [q * .8, .62], [q * .5, .62], [q * .44, .5], [0, .5]], { axis: 'x', n: 14, m: 'metal', hi: [2] }) }), y = t.top
  rig.add('body', null, k => {
    // the hull: a long slope in front between the tracks, plates over them
    hull(k, [sec(-6.1, [2.1, 2.9], [2.4, 2.6, 1.4], [2.0, 1.0]), sec(-4.8, [2.2, 3.5], [2.5, 3.0, 1.2], [2.1, .7]), sec(1.6, [2.2, 3.5], [2.5, 3.0, 1.2], [2.1, .7]), sec(5.9, [2.0, 2.1], [2.3, 1.9, 1.2], [2.0, .9]), sec(6.5, [1.8, 1.6], [2.1, 1.5, 1.1], [1.8, 1.0])], { m: 'panel' })
    const a = Math.atan2(1.4, 4.3); k.at(0, 2.9, 3.6, () => { k.plate(both([[1.5, -1.9], [1.75, 2.4], [1.3, 2.7]]), .2, { m: 'main', b: .07 }); k.at(0, .2, 1.4, () => k.one(() => { for (const x of [-1, -.1, .8]) for (const z of [-.7, -.3, .1, .5]) k.at(x + .1, 0, z, () => k.box(.66, .08, .15, { m: 'ink', b: 0 })) })); k.at(0, .2, -.75, () => k.box(2.7, .12, .2, { m: 'glow', b: .03 })) }, [a, 0, 0])
    k.mirror(() => {
      // a beam beside the slope, a lamp at its foot
      slice2(k, 2.45, [[6.5, 1.4], [6.3, 2.2], [1.6, 3.95], [-.8, 3.95], [-.8, 3.2], [1.4, 3.1], [5.9, 1.4]], .7, 'panel')
      k.at(3.35, 0, 0, () => slice(k, [[3.7, y + .1], [3.4, y + .62], [-1.0, y + 1.0], [-5.6, y + .95], [-6.2, y + .5], [-6.0, y + .1]], 1.7, { m: 'panel', b: .12 })); k.at(3.35, 0, 0, () => slice(k, [[3.5, y + .5], [3.3, y + .72], [-.5, y + 1.08], [-1.2, y + 1.08], [-1.2, y + .4], [3.5, y + .3]], 1.5, { m: 'main', b: .06 })); k.at(3.3, y + .52, 3.75, () => { k.box(1.0, .7, .3, { m: 'frame', b: .08 }); k.at(0, 0, .14, () => k.one(() => { for (const x of [-.26, 0, .26]) k.at(x, 0, 0, () => k.box(.18, .44, .1, { m: 'glow', b: .02 })) })) })
      k.at(4.2, y + .62, -1.7, () => { k.box(.1, .26, 2.6, { m: 'glow', b: .03 }) }); k.at(4.21, y + .3, 1.6, () => k.box(.1, .16, 3.4, { m: 'trim', b: .02 }))
      // fins like teeth on the plate
      for (let i = 0; i < 3; i++) k.at(3.1, y + .8 - i * .07, 1.0 + i * .75, () => slice(k, [[-.3, 0], [.4, 0], [-.1, .62]], .7, { m: 'frame', b: .04 }))
      // three straps that hang over the track behind
      for (const z of [-2.0, -2.95, -3.9]) k.at(4.18, 0, z, () => k.at(0, y - .1, 0, () => { k.box(.34, 1.3, .84, { m: 'panel', b: .1 }); k.at(.02, -.62, 0, () => k.box(.3, .24, .7, { m: 'frame', b: .05 })) }, [0, 0, -.1]))
    })
    k.at(0, 3.1, -5.6, () => k.grille(2.8, 1.0, 4), [-.45, 0, 0]); k.at(0, 3.42, -1.2, () => k.lathe([[2.75, 0], [2.75, .22], [2.5, .34], [0, .34]], { n: 26, m: 'frame', hi: [1] }))
  })
  const tur = rig.node(null, [0, 3.72, -1.2])
  rig.add('turret', tur, k => {
    // the round turret: a red bowl with grey cheeks, three lit slits in each
    const p = both([[1.3, 2.5], [2.3, 1.7], [2.85, .2], [2.6, -1.6], [1.7, -2.7]])
    k.loft([{ y: 0, p: scaled(p, .9) }, { y: .4, p }, { y: 1.05, p: scaled(p, .95) }, { y: 1.75, p: scaled(p, .68, .7) }, { y: 1.95, p: scaled(p, .5, .55), hi: true }], { m: 'main', soft: false })
    k.mirror(() => { k.at(2.5, .92, -.55, () => { k.at(0, 0, 0, () => k.plate(rect(1.5, 2.5, .4), .26, { m: 'panel', b: .08 }), [0, 0, -1.02]); k.at(.2, .13, 0, () => k.one(() => { for (const z of [-.6, 0, .6]) k.at(0, 0, z, () => k.box(.16, 1.0, .28, { m: 'glow', b: .03 }), [.12, 0, .55]) })) }); k.at(1.95, 1.02, 1.3, () => k.box(.24, .2, 1.4, { m: 'trim', b: .04 }), [.1, -.75, 0]); for (const yy of [.55, .95]) k.at(1.95 - (yy - .5) * .5, yy, 1.95, () => k.box(.3, .26, .16, { m: 'glow', b: .04 }), [0, .85, 0]) })
    // the drum on a saddle, its long axis across
    k.at(0, 1.9, -2.7, () => k.box(2.4, 1.5, 1.7, { m: 'frame', b: .2 }))
    k.at(0, 3.0, -2.95, () => {
      k.lathe([[0, -2.35], [1.05, -2.35], [1.3, -2.1], [1.3, 2.1], [1.05, 2.35], [0, 2.35]], { axis: 'x', n: 18, m: 'main', hi: [1, 3] }); k.mirror(() => { k.lathe([[1.28, 1.5], [1.42, 1.56], [1.42, 1.9], [1.28, 1.96]], { axis: 'x', n: 18, m: 'panel', hi: [1] }); k.lathe([[.95, 2.32], [.8, 2.5], [.4, 2.5], [.35, 2.36], [0, 2.36]], { axis: 'x', n: 14, m: 'metal' }) })
      k.at(0, 0, 0, () => k.at(0, 1.22, 0, () => { k.plate(rect(2.7, 1.5, .1), .22, { m: 'trim', b: .05 }); k.at(0, .1, 0, () => k.plate(rect(2.4, 1.2, .08), .2, { m: 'panel', b: .05 })) }), [-.1, 0, 0])
      k.at(0, -.15, 1.18, () => { k.box(2.5, .95, .3, { m: 'frame', b: .08 }); k.at(0, 0, .14, () => k.one(() => { for (const x of [-.86, -.29, .29, .86]) k.at(x, 0, 0, () => k.box(.42, .7, .12, { m: 'glow', b: .03 })) })) })
    })
    // the pipes from the ends of the drum over to the root of the gun
    k.mirror(() => { for (const [d, e] of [[0, 0], [.42, .34]]) { const P = [[2.45, 3.0 - e * .5, -2.95], [3.0 - e * .2, 2.7 - e, -2.4], [2.9 - e * .3, 2.35 - e * .6, -1.2], [2.0, 2.45 - e * .5, -.3 + d * .6], [1.0, 1.95, .3 + d * .7]]; hose(k, P, .25, { m: 'panel', rib: 'frame', n: 13, step: 4 }) } })
    k.at(0, 1.98, -.3, () => k.lathe([[.6, 0], [.6, .3], [.45, .45], [0, .45]], { n: 14, m: 'panel', hi: [1] }))
  })
  rig.main = rig.add('main', tur, k => k.at(0, 1.45, 1.2, () => k.moving('recoil', [0, 0, 0], () => {
    // a red root with a ring of fire, a grey middle with slits, and the two jaws
    k.lathe([[.95, -.5], [.95, .5]], { axis: 'z', n: 16, m: 'frame' }); k.lathe([[.9, .1], [1.05, .16], [1.05, .5], [.9, .56]], { axis: 'z', n: 16, m: 'glow' })
    const g = (z, w, a, b) => [[-w, a, z], [w, a, z], [w * 1.08, (a + b) / 2, z], [w * .62, b, z], [-w * .62, b, z], [-w * 1.08, (a + b) / 2, z]]
    skin(k, [g(.4, .72, -.65, .72), g(.8, .9, -.75, .95), g(3.0, .9, -.75, .95), g(3.3, .8, -.68, .85)], { m: 'main', hi: [2, 4] })
    skin(k, [g(3.1, .7, -.6, .76), g(5.4, .7, -.6, .76)], { m: 'panel', hi: [2, 4] }); k.at(0, .78, 4.3, () => { k.box(.8, .18, 1.9, { m: 'panel', b: .05 }); k.one(() => { for (const z of [-.6, -.2, .2, .6]) k.at(0, .08, z, () => k.box(.56, .1, .2, { m: 'glow', b: .02 }), [0, .3, 0]) }) })
    k.mirror(() => {
      k.at(.74, .1, 4.3, () => k.box(.16, .2, 1.8, { m: 'glow', b: .03 })); for (const z of [3.6, 4.4]) k.at(.92, -.3, z, () => { k.lathe([[0, -.1], [.28, -.1], [.32, 0], [.32, .3], [.24, .4], [0, .4]], { axis: 'x', n: 10, m: 'panel', hi: [2] }) })
      // a jaw: broad at the root, its tip bent in
      skin(k, [[[.12, -.72, 5.2], [.86, -.72, 5.2], [1.0, .1, 5.2], [.7, .95, 5.2], [.12, .95, 5.2]], [[.2, -.72, 6.4], [.95, -.72, 6.4], [1.1, .1, 6.4], [.78, .9, 6.4], [.2, .9, 6.4]], [[.24, -.62, 8.3], [.78, -.62, 8.3], [.92, .05, 8.3], [.66, .6, 8.3], [.24, .6, 8.3]], [[.2, -.4, 9.0], [.5, -.4, 9.0], [.6, 0, 9.0], [.46, .3, 9.0], [.2, .3, 9.0]]], { m: 'main', hi: [2] })
      k.at(1.0, .32, 6.9, () => k.box(.14, .2, 2.7, { m: 'trim', b: .03 }), [0, -.06, 0])
    })
    k.at(0, .1, 6.6, () => k.box(.5, .9, 3.4, { m: 'ink', b: .05 })); k.at(0, .52, 6.7, () => k.box(.24, .3, 3.0, { m: 'glow', b: .04 })); k.at(0, .05, 8.3, () => k.box(.3, .5, .3, { m: 'glow', b: .06 }))
  })))
  rig.main.mouth = [[0, 1.5, 10.3]]
  rig.sockets = {}
  return { tur }
} }
function slice2(k, x, p, th, m) { plateAt(k, x, p, th, m, .1) }

// ---------------------------------------------------------------- Tempest Sphere: a grey iron ball as high as a house, with a round dark plate on each of its six sides, red and gold crescents around their hollow hubs, and small red lamps in threes between them
models['tempest-rising.dynasty.tempest-sphere'] = { paint: { ...DYN, main: '#8d8a78', frame: '#48443f', panel: '#c8963a', trim: '#a5262c', metal: '#a9adb2', glow: '#ff3b28' }, build(rig) {
  const R = 4.7
  const ballLook = k => k.at(0, 0, 0, () => {
    ball(k, R, { m: 'metal', n: 32, rings: 16 })
    const at = (a, d = 0) => [Math.sin(a) * R * (1 + d), Math.cos(a) * R * (1 + d)], band = (a, b, m, d, o = {}) => k.lathe([at(b, 0), at(b, d * .6), at(lerp(b, a, .08), d), ...row(o.steps ?? 0, (i, t) => at(lerp(b, a, .3 + t * .4), d)), at(lerp(b, a, .92), d), at(a, d * .6), at(a, 0)], { n: 36, m, hi: [1], ...o })
    const D = PI / 180, sides = [[0, 0], [PI / 2, 0], [PI, 0], [-PI / 2, 0], [0, 1], [0, -1]]
    /** A piece of a ring on the ball: from angle a to b out from the hub, from way f to g around it. */
    const crescent = (a, b, f, g, m, d) => { const P = (q, w, h) => { const [r, y] = at(q, h), W = lerp(f, g, w); return [Math.sin(W) * r, y, Math.cos(W) * r] }, N = 12; skin(k, row(N + 1, (i, w) => { const e = 1 - Math.max(0, 1 - Math.min(w, 1 - w) * 9) * .55, c = lerp(b, a, e); return [P(b, w, 0), P(b, w, d), P(c, w, d), P(c, w, 0)] }), { m, soft: false }) }
    sides.forEach(([ry, up], s) => k.at(0, 0, 0, () => k.at(0, 0, 0, () => {
      band(38 * D, 45 * D, 'main', .035); band(17 * D, 38 * D, 'frame', .012, { steps: 3 }); k.one(() => { for (const a of [21.5, 26]) k.lathe([at((a + .7) * D, .01), at((a + .7) * D, .017), at(a * D, .017), at(a * D, .01)], { n: 30, m: 'ink' }) })
      // the crescent goes most of the way round, red with a gold rim and lamps in it
      const from = [.4, 2.2, 3.4, 5.0, 1.2, 4.1][s]; crescent(29.5 * D, 37 * D, from, from + 4.1, 'trim', .034); crescent(37 * D, 39 * D, from + .1, from + 4.0, 'panel', .046)
      for (const w of [.5, .72, 2.0, 3.4, 3.62]) { const a = 33 * D, [r, y] = at(a, .036); k.at(Math.sin(from + w) * r, y, Math.cos(from + w) * r, () => k.box(.34, .2, .56, { m: 'glow', b: .05 }), [a, from + w, 0]) }
      // the hub: a hole with a bright ring in four parts
      band(12.5 * D, 17 * D, 'metal', .05); k.lathe([at(12.6 * D, .012), at(8 * D, .012), at(3 * D, .012), [0, R * 1.012]], { n: 24, m: 'ink' }); k.lathe([at(12.4 * D, .02), at(12.4 * D, .03), at(10.4 * D, .022), at(10.4 * D, .015)], { n: 24, m: 'frame' })
      k.one(() => { for (let i = 0; i < 4; i++) { const w = i * PI / 2 + .4, [r, y] = at(14.8 * D, .052); k.at(Math.sin(w) * r, y, Math.cos(w) * r, () => k.box(.12, .1, .46, { m: 'ink', b: 0 }), [14.8 * D, w, 0]) } })
    }, [PI / 2, 0, 0]), up ? [-up * PI / 2, 0, 0] : [0, ry, 0]))
    // the corners: a dark plate with three sides, a round red lamp housing on it
    for (const x of [1, -1]) for (const yy of [1, -1]) for (const z of [1, -1]) k.at(0, 0, 0, () => {
      k.at(0, 0, 0, () => { k.lathe([at(9.2 * D, -.02), at(9.2 * D, .012), at(8.4 * D, .02), at(5 * D, .02)], { n: 20, m: 'frame' }); k.lathe([at(6.2 * D, 0), at(6.2 * D, .03), at(5.4 * D, .04), at(2 * D, .04), [0, R * 1.04]], { n: 18, m: 'trim', hi: [1] }); for (let i = 0; i < 3; i++) { const w = i * PI * 2 / 3 + .5, [r, y] = at(3.1 * D, .042); k.at(Math.sin(w) * r, y, Math.cos(w) * r, () => k.box(.2, .14, .38, { m: 'glow', b: .03 }), [0, w, 0]) } }, [Math.acos(yy / Math.sqrt(3)), Math.atan2(x, z), 0])
    })
  }, [.5, .62, .2])
  wheels(rig, { at: [[0, 0, R, R]], steer: 99, look: ballLook })
  const n = rig.node(null, [0, R, 0]); rig.main = { group: n, move: {}, mouth: [[0, 0, R + .3]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- the people
/** Thin cord around a limb that hangs down: turns round it from y0 to y1, r away from its middle. */
const wound = (k, y0, y1, r, turns, m, w = .07, from = 0) => k.tube(row(Math.ceil(turns * 6) + 1, (i, t) => { const a = from + t * turns * PI * 2, q = typeof r === 'function' ? r(t) : r; return [Math.sin(a) * q, lerp(y0, y1, t), Math.cos(a) * q] }), w, { m, n: 5, step: 2 })
/** A hand with one finger that points along +Z. */
const pointing = (k, m, s = .8) => k.at(0, 0, 0, () => { k.box(.7, 1.05, .9, { m, b: .14 }); k.at(.05, .3, .85, () => k.box(.36, .34, 1.3, { m, b: .1 })); k.one(() => { for (const y of [-.3, 0]) k.at(-.1, y - .08, .52, () => k.box(.62, .3, .42, { m, b: .08 })) }); k.at(-.2, .6, .1, () => k.box(.4, .34, .8, { m, b: .1 }), [-.4, 0, 0]) }, [0, 0, 0], s)

// ---------------------------------------------------------------- Line Officer: a red peaked cap over a steel gas mask, a long blue coat with red facings, orange hoses down his chest, a red shoulder plate, and a heavy pistol held up
const officer = {
  hand: k => hand(k, { m: 'rubber', back: null, k: .76 }), fist: k => pointing(k, 'rubber', .74),
  bones: { ...MAN, chest: .26, look: -.12, foot: [1.55, 1.15, -.95] },
  thigh(k, a) { cloth(k, [[-.4, 0, .84, .9, .86], [.6, 0, 1.06, 1.04, 1.0], [a - .1, .02, .9, .96, .9]], { m: 'accent' }) },
  shin(k, b) { cloth(k, [[-.3, .02, .86, .92, .86], [.15, .04, .84, .9, .84]], { m: 'accent' }); stack(k, [[-b - .2, .66, .72, -.04], [-1.2, .74, .8], [-.4, .84, .9], [-.1, .88, .94, .02], [0, .8, .86, .02, true]], { m: 'frame' }); for (const y of [-.7, -1.25]) stack(k, [[y - .1, .8, .86], [y, .88, .94], [y + .12, .84, .9]], { m: 'rubber' }) },
  boot(k, h) { boot(k, h, { m: 'frame', cap: 'metal', w: .72, l: 1.7 }) },
  pelvis(k) { cloth(k, [[-.4, 0, 1.4, 1.02, 1.0], [.5, 0, 1.5, 1.1, 1.08], [1.0, 0, 1.1, .9, .95]], { n: 16, m: 'accent' }) },
  tail(k) {
    // half of the coat: blue, its front edge turned back in red with a gold line
    const S = cloth(k, [[-.4, 0, 1.62, 1.2, 1.14], [.3, 0, 1.94, 1.42, 1.32], [1.6, .04, 2.24, 1.7, 1.55], [3.2, .08, 2.5, 2.0, 1.75]], { m: 'main', n: 6, seg: 1, a: 2.95, b: 3 })
    cover(k, S, { u: [.0, 3], v: [q => .3 + .3 * q * q, PI + .03], h: .16, m: 'main', b: .06, na: 8, nb: 10, tip: .08, sink: .05 }); cover(k, S, { u: [.0, 2.97], v: [q => .24 + .3 * q * q, q => .62 + .52 * q], h: .3, m: 'trim', b: .05, na: 8, nb: 2, tip: .08 }); cover(k, S, { u: [.0, 2.98], v: [q => .6 + .52 * q, q => .68 + .54 * q], h: .32, m: 'panel', b: .03, na: 8, nb: 1, tip: .08 })
    cover(k, S, { u: [2.86, 3], v: [q => 1.1, PI], h: .24, m: 'panel', b: .03, na: 1, nb: 8, tip: .08 }); for (const u of [.9, 1.7, 2.4]) k.at(...S(u, .4 + .1 * u, .34), () => k.lathe([[.13, 0], [.1, .1], [0, .12]], { axis: 'z', n: 8, m: 'panel' }))
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .8, .68, .68], [-2.95, 0, 1.56, .98, .94], [-2.45, 0, 1.96, 1.26, 1.14], [-1.5, 0, 1.84, 1.32, 1.16], [-.6, 0, 1.62, 1.2, 1.08], [.1, 0, 1.56, 1.16, 1.06]], { n: 20 })
    // the red front with gold edges, then the black harness with an orange cell
    cover(k, S, { u: [1.0, 4.9], v: [-.3, .3], h: .16, m: 'trim', b: .05, na: 6, nb: 4 }); for (const s of [1, -1]) cover(k, S, { u: [1.0, 4.9], v: [s * .3, s * .41], h: .19, m: 'panel', b: .03, na: 6, nb: 1 })
    k.lathe([[.64, 2.8], [.9, 2.88], [.98, 3.3], [.84, 3.42]], { n: 16, m: 'trim', soft: true }); k.mirror(() => cover(k, S, { u: [.95, 4.9], v: [.82, 1.12], h: .16, m: 'frame', b: .04, na: 6, nb: 1 }))
    k.at(0, 1.05, 1.52, () => { k.box(1.35, 1.0, .5, { m: 'frame', b: .12 }); k.at(0, -.62, .06, () => { k.lathe([[0, -.95], [.3, -.95], [.36, -.8], [.36, .8], [.3, .95], [0, .95]], { axis: 'x', n: 12, m: 'metal', hi: [1, 3] }); k.at(0, 0, .28, () => k.box(.8, .42, .2, { m: 'glow', b: .05 })) }) })
    stack(k, [[-.42, 1.74, 1.32], [-.34, 1.82, 1.4], [.02, 1.82, 1.4], [.1, 1.74, 1.32, 0, true]], { m: 'rubber', n: 18 }); for (const v of [-1.15, -.72, -.25, .25, .72, 1.15]) k.at(Math.sin(v) * 1.84, -.2, Math.cos(v) * 1.42, () => k.box(.66, .82, .46, { m: 'frame', b: .1 }), [0, v, 0])
    k.mirror(() => k.at(1.95, -.05, .1, () => { k.lathe([[0, -.5], [.34, -.5], [.4, -.4], [.4, .4], [.34, .5], [0, .5]], { n: 12, m: 'metal', hi: [1, 3] }); k.lathe([[.4, -.14], [.46, -.1], [.46, .1], [.4, .14]], { n: 12, m: 'glow' }) }))
    // the hoses: from the mask, out over the breast and in to the cell
    k.mirror(() => k.tube([[.42, 3.1, 1.1], [.72, 2.5, 1.62], [1.12, 1.6, 1.68], [1.1, .8, 1.66], [.86, .42, 1.58]], .17, { m: 'glow', n: 8 }))
  },
  back(k) { k.at(0, 1.7, -1.55, () => { block(k, 2.2, 2.3, .9, 'frame', { c: .25, y: -1.2 }); k.mirror(() => k.at(.62, .1, -.55, () => k.lathe([[0, -1.1], [.4, -1.1], [.5, -.95], [.5, .95], [.4, 1.1], [0, 1.1]], { n: 12, m: 'metal', hi: [1, 3] }))) }) },
  head(k) {
    face(k, {}); stack(k, [[.9, .8, .84, -.16], [1.5, .84, .88, -.12]], { m: 'rubber' })
    // the mask: a steel muzzle over nose and mouth with a filter at each side, straps to the back
    k.at(0, .52, .5, () => { k.loft([{ y: -.55, p: both([[.42, -.3], [.4, .35], [.2, .52]]) }, { y: .0, p: both([[.74, -.4], [.6, .42], [.26, .72]]) }, { y: .42, p: both([[.7, -.4], [.5, .4], [.2, .58]]) }, { y: .56, p: both([[.6, -.4], [.4, .32], [.14, .44]]), hi: true }], { m: 'metal' }); k.at(0, -.1, .66, () => k.box(.4, .4, .2, { m: 'frame', b: .06 })); k.mirror(() => k.at(.56, -.2, .32, () => k.lathe([[.3, -.1], [.36, 0], [.36, .26], [.26, .34], [0, .34]], { axis: 'z', n: 12, m: 'frame', hi: [2] }), [.2, .85, 0])) }); k.mirror(() => k.at(.82, .72, -.1, () => k.box(.12, .26, 1.1, { m: 'frame', b: .03 })))
    // the cap: a wide red plate that rises in front, a gold cord, a badge, and a black peak
    stack(k, [[1.36, .9, .98, -.02], [1.72, .94, 1.02, -.02]], { m: 'trim', n: 18 }); stack(k, [[1.38, .93, 1.01, -.02], [1.5, .97, 1.05, -.02], [1.56, .93, 1.01, -.02]], { m: 'panel', n: 18 })
    k.at(0, 1.72, 0, () => stack(k, [[-.1, .92, 1.0], [.28, 1.3, 1.38], [.42, 1.34, 1.42], [.56, 1.2, 1.28, 0, true], [.62, .8, .86]], { m: 'trim', n: 20 }), [-.17, 0, 0])
    k.at(0, 1.9, 1.12, () => { k.lathe([[.3, 0], [.3, .08], [.2, .16], [0, .16]], { axis: 'z', n: 10, m: 'panel', hi: [1] }) }, [-.35, 0, 0]); k.at(0, 1.38, .92, () => k.plate(both([[.86, -.3], [.78, .22], [.46, .5]]), .1, { m: 'rubber', b: .04 }), [.34, 0, 0])
  },
  pad(k, s) { if (s > 0) { k.at(.12, .12, 0, () => { k.at(0, 0, 0, () => dome(k, 1.12, .72, { m: 'trim', n: 14 }), [0, 0, 0], [1, 1, 1.1]); k.lathe([[1.0, -.2], [1.2, -.14], [1.2, .06], [1.08, .14]], { n: 14, m: 'panel', hi: [2] }) }, [0, 0, -.6]); k.at(.8, -.55, 0, () => k.box(.24, .9, 1.3, { m: 'trim', b: .1 }), [0, 0, .06]) } else k.at(.05, .14, 0, () => k.at(0, 0, 0, () => dome(k, .98, .5, { m: 'panel', n: 14 })), [0, 0, -.5]) },
  upper(k, a) { cloth(k, [[-.35, 0, .68, .74, .74], [.1, 0, .9, .92, .9], [a * .6, 0, .86, .9, .86], [a, 0, .74, .78, .76]]) },
  fore(k, b) { cloth(k, [[-.2, 0, .72, .76, .76], [.6, 0, .8, .82, .8], [b - .5, 0, .72, .74, .72]]); stack(k, [[-b + .1, .7, .72], [-b + .16, .84, .86], [-b + .68, .88, .9], [-b + .74, .78, .8, 0, true]], { m: 'trim' }); stack(k, [[-b + .66, .86, .88], [-b + .7, .92, .94], [-b + .8, .92, .94], [-b + .84, .84, .86]], { m: 'panel' }) },
}
/** The pistol: long, square and heavy. The grip is at 0. */
const magnum = k => {
  k.at(0, 0, 0, () => k.box(.46, 1.2, .62, { m: 'frame', b: .1 }), [.16, 0, 0]); slice(k, [[-.7, .5], [-.6, 1.12], [2.5, 1.12], [2.5, .56], [.9, .44]], .6, { m: 'metal', b: .1 }); k.at(0, .86, 2.4, () => k.lathe([[.3, 0], [.36, .06], [.36, .7], [.26, .76], [.18, .76], [.16, .3], [0, .3]], { axis: 'z', n: 10, m: 'frame', hi: [1] }))
  k.at(.31, .86, .9, () => k.box(.06, .2, 1.3, { m: 'glow', b: 0 })); k.at(-.31, .86, .9, () => k.box(.06, .2, 1.3, { m: 'glow', b: 0 })); k.at(0, 1.2, -.3, () => k.box(.2, .2, .4, { m: 'frame', b: .04 })); k.tube([[0, .42, .5], [0, -.05, .85], [0, .1, 1.05], [0, .5, 1.05]], .08, { m: 'frame', step: 2 })
}
models['tempest-rising.dynasty.line-officer'] = { paint: { main: '#4e5b90', panel: '#d9a53a', trim: '#ab2530', frame: '#3a3740', metal: '#a9acb3', rubber: '#242329', glow: '#ff8a28', accent: '#cdb48e', ink: '#120f12', glass: '#ffd9b0' }, build: (rig, u) => trooper(rig, u, officer, {
  right: { at: [-2.9, 1.25, 1.9], rot: [-.24, .02, .05], draw: magnum, grip: { at: [0, 0, 0], bar: [0, 1, 0], pole: [-1, -.8, -.4] }, mouth: [[0, .86, 3.2]], swing: .05 }, left: { at: [2.75, 1.05, 2.3], rot: [.1, -.35, -1.2], swing: .1 } }) }

// ---------------------------------------------------------------- Drone Operator: a man in blue armour with green goggles and a gold-framed pack as tall as his back, and his four-armed drone hovering beside him
const operator = {
  hand: k => hand(k, { m: 'frame', back: 'panel', k: .78 }), fist: k => pointing(k, 'frame', .78),
  bones: { ...MAN, chest: .3, look: -.3, foot: [1.6, 1.15, -1.0] },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .84, .9, .86], [.6, 0, .98, 1.02, .98], [a, .02, .82, .88, .82]]); cover(k, S, { u: [.5, 1.7], v: [-.6, .75], h: .14, m: 'main', b: .05 }); k.at(1.0, -1.0, .05, () => { k.box(.4, 1.2, .95, { m: 'panel', b: .12 }); k.at(.21, -.1, 0, () => k.box(.06, .5, .5, { m: 'main', b: .02 })) }); stack(k, [[-.62, 1.02, 1.06], [-.56, 1.08, 1.12], [-.36, 1.08, 1.12], [-.3, 1.02, 1.06]], { m: 'trim' }) },
  shin(k, b) { cloth(k, [[-.25, .02, .82, .88, .82], [.35, .04, .84, .9, .86], [b, .02, .6, .66, .66]], { m: 'frame' }); front(k, 0, .48, .66, () => k.plate(both([[.44, -.25], [.72, .1], [.72, .7], [.4, 1.0]]), .4, { m: 'trim', b: .12 }), -.08); front(k, 0, -.5, .58, () => k.plate(both([[.66, -.1], [.8, .3], [.66, 1.15], [.4, 1.45]]), .42, { m: 'main', b: .12 }), -.03); stack(k, [[-b - .2, .66, .72, -.04], [-b + .3, .76, .82], [-b + .4, .7, .76, 0, true]], { m: 'panel' }) },
  boot(k, h) { boot(k, h, { m: 'rubber', cap: 'metal', w: .74, l: 1.7 }) },
  pelvis(k) { cloth(k, [[-.35, 0, 1.46, 1.06, 1.02], [.4, 0, 1.58, 1.18, 1.1], [1.0, 0, 1.2, .98, 1.0]], { n: 18, m: 'frame' }); stack(k, [[-.1, 1.6, 1.2], [-.02, 1.68, 1.28], [.34, 1.68, 1.28], [.42, 1.6, 1.2, 0, true]], { m: 'trim', n: 18 }); front(k, 0, .0, 1.1, () => k.plate(both([[.5, 0], [.36, .8], [0, 1.1]]), .28, { m: 'main', b: .08 }), .12); k.mirror(() => { k.at(1.25, .05, 1.05, () => k.box(.7, .8, .5, { m: 'main', b: .1 }), [0, .6, 0]); k.at(1.7, -.35, .1, () => k.box(.4, 1.0, 1.0, { m: 'main', b: .1 }), [0, 0, .12]) }) },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .8, .66, .66], [-2.95, 0, 1.56, .95, .92], [-2.45, 0, 1.92, 1.22, 1.12], [-1.5, 0, 1.76, 1.26, 1.14], [-.6, 0, 1.5, 1.1, 1.04], [.1, 0, 1.46, 1.06, 1.02]], { n: 20, m: 'frame' })
    // the breastplate in two blue halves with gold between and below
    front(k, 0, 2.86, 1.02, () => k.plate(both([[.5, -.05], [1.5, .1], [1.72, .8], [1.4, 1.6], [.6, 1.95]]), .4, { m: 'trim', b: .1 }), -.12); k.mirror(() => front(k, .84, 2.78, 1.36, () => k.plate([[-.68, .15], [.55, .15], [.76, .75], [.44, 1.42], [-.38, 1.72], [-.68, 1.6]], .24, { m: 'main', b: .1 }), -.12))
    front(k, 0, .98, 1.12, () => k.plate(both([[.84, 0], [.7, .7], [.4, .95]]), .26, { m: 'main', b: .08 }), .02); k.at(-.72, 2.2, 1.68, () => k.box(.6, .3, .12, { m: 'panel', b: .04 }), [-.12, 0, 0]); k.at(.8, 1.72, 1.7, () => k.box(.34, .24, .12, { m: 'glow', b: .03 }), [-.12, 0, 0])
    k.lathe([[.64, 2.8], [.92, 2.88], [1.0, 3.25], [.84, 3.38]], { n: 16, m: 'main', soft: true }); k.mirror(() => cover(k, S, { u: [.6, 2.4], v: [.75, 1.15], h: .3, m: 'panel', b: .06, na: 3, nb: 1 })); k.tube([[.5, 2.9, 1.2], [1.0, 2.3, 1.9], [1.5, 1.2, 1.6], [1.7, .4, 1.0]], .1, { m: 'glow', n: 6 })
  },
  back(k) {
    // the pack: two tall blue boxes in a gold frame, its lid pale, with an antenna and a red light
    k.at(0, 1.7, -2.15, () => {
      k.at(0, 0, .1, () => k.box(3.3, 4.2, 1.6, { m: 'frame', b: .16 })); k.mirror(() => { k.at(.84, -.1, -.78, () => { k.box(1.3, 3.5, .5, { m: 'main', b: .14 }); k.at(0, 1.0, -.26, () => k.box(.8, .5, .1, { m: 'panel', b: .03 })); k.at(0, -.8, -.26, () => k.box(.8, .14, .1, { m: 'ink', b: 0 })) }); k.at(1.72, -.1, .1, () => { k.box(.36, 3.3, 1.1, { m: 'main', b: .1 }); k.at(.18, .2, 0, () => k.box(.08, .9, .6, { m: 'ink', b: .02 })) }); k.at(1.68, 0, -.62, () => k.box(.3, 4.3, .3, { m: 'trim', b: .06 })); k.at(1.68, 0, .8, () => k.box(.26, 4.3, .26, { m: 'trim', b: .06 })) })
      k.at(0, 2.2, .08, () => { k.box(3.7, .4, 1.9, { m: 'trim', b: .1 }); k.at(0, .24, 0, () => k.box(3.0, .24, 1.3, { m: 'panel', b: .08 })) })
      k.at(-1.2, 2.5, -.2, () => { k.lathe([[.2, 0], [.2, .4], [.11, .5], [.09, 2.2], [0, 2.2]], { n: 8, m: 'metal' }); k.at(0, 2.2, 0, () => k.lathe([[.1, 0], [.15, .06], [.15, .7], [0, .8]], { n: 8, m: 'glow' })) }); k.at(1.1, 2.6, .1, () => { k.lathe([[.3, 0], [.3, .3], [0, .5]], { n: 10, m: 'metal', soft: true }) })
    })
  },
  head(k) {
    face(k)
    // a hood of plates: blue crown, dark ear pieces with a gold ring, and two green glasses
    stack(k, [[.75, .86, .7, -.34], [1.3, .96, 1.0, -.1], [1.5, .98, 1.06, -.06], [1.9, .82, .9, -.08], [2.2, .46, .52, -.1], [2.28, .2, .24, -.1]], { m: 'main', n: 18 }); k.at(0, 1.86, .1, () => slice(k, [[.9, -.36], [.66, .2], [-.1, .56], [-1.0, .3], [-1.3, -.5], [-.9, -.4], [-.1, .2], [.6, -.2]], .42, { m: 'panel', b: .06 }))
    k.mirror(() => { k.at(.9, 1.0, -.08, () => { k.lathe([[.44, 0], [.44, .2], [.32, .3], [0, .3]], { axis: 'x', n: 14, m: 'frame', hi: [1] }); k.lathe([[.3, .28], [.24, .36], [0, .36]], { axis: 'x', n: 10, m: 'trim' }) }); k.at(.36, 1.14, .86, () => { k.lathe([[.36, -.1], [.36, .2], [.28, .28], [.24, .2]], { axis: 'z', n: 14, m: 'frame', hi: [1] }); k.lathe([[.27, .18], [.14, .27], [0, .28]], { axis: 'z', n: 12, m: 'glow', soft: true }) }, [0, .26, 0]); k.at(.78, .5, .35, () => k.box(.18, .5, .7, { m: 'main', b: .05 }), [-.3, -.2, 0]) }); k.at(0, 1.5, .92, () => k.box(1.3, .24, .3, { m: 'main', b: .08 })); k.tube([[.95, .8, .2], [.85, .35, .7], [.4, .3, .98]], .07, { m: 'frame', step: 3 })
  },
  pad(k) { k.at(.3, .05, 0, () => { k.loft([{ y: -.5, p: rect(1.5, 1.7, .4) }, { y: .2, p: rect(1.6, 1.8, .45) }, { y: .56, p: rect(1.1, 1.3, .35) }, { y: .62, p: rect(1.0, 1.2, .35), hi: true }], { m: 'panel' }); k.at(.72, -.15, 0, () => k.box(.14, .4, .9, { m: 'main', b: .04 })) }, [0, 0, -.36]) },
  upper(k, a) { cloth(k, [[-.35, 0, .62, .68, .68], [.1, 0, .8, .82, .8], [a, 0, .7, .74, .72]], { m: 'main' }); stack(k, [[-a * .92, .76, .8], [-a * .86, .88, .92], [-a * .5, .92, .96], [-a * .44, .84, .88, 0, true]], { m: 'panel', n: 10, soft: false }) },
  fore(k, b) { cloth(k, [[-.2, 0, .66, .7, .7], [.6, 0, .72, .76, .72], [b, 0, .5, .54, .52]], { m: 'frame' }); stack(k, [[-b + .2, .7, .74], [-b + .3, .82, .86], [-.55, .92, .96], [-.45, .84, .88, 0, true]], { m: 'main', n: 10, soft: false }); stack(k, [[-b + .3, .86, .9], [-b + .36, .9, .94], [-b + .52, .92, .96], [-b + .58, .88, .92]], { m: 'panel', n: 10, soft: false }) },
}
/** The sidearm: short and thick, a gold stripe on it. */
const sidearm = k => { k.at(0, 0, 0, () => k.box(.46, 1.1, .6, { m: 'frame', b: .1 }), [.16, 0, 0]); slice(k, [[-.6, .45], [-.5, 1.15], [1.7, 1.15], [1.9, .9], [1.9, .5], [.8, .36]], .64, { m: 'panel', b: .1 }); k.at(0, .84, 1.8, () => k.lathe([[.28, 0], [.28, .5], [.2, .56], [.14, .56], [.12, .2], [0, .2]], { axis: 'z', n: 10, m: 'frame', hi: [1] })); k.mirror(() => k.at(.33, .84, .7, () => k.box(.06, .2, 1.1, { m: 'trim', b: 0 }))) }
models['tempest-rising.gdf.drone-operator'] = { paint: { ...GDF, main: '#4058b0', panel: '#c3c8d2', rubber: '#4a3f3a', glow: '#58f0a0', accent: '#e2ab88', glass: '#ff5a4a' }, build(rig, u) {
  const o = trooper(rig, u, operator, { right: { at: [-2.3, 1.3, 2.3], rot: [-.05, .1, 0], draw: sidearm, grip: [0, 0, 0], mouth: [[0, .84, 2.4]] }, left: { at: [2.7, 3.2, 2.0], rot: [-1.0, .1, 0], swing: .05 } })
  // the drone: a blue wedge with a grey back, four arms, a cross of blades on each, two missiles below and red eyes in front
  const root = afloat(rig, 3.35, .1, 1.8), d = rig.node(root, [2.15, 0, -.1], [0, -.1, 0], .34)
  rig.second = rig.add('secondary', d, k => {
    skin(k, [[[-.5, -.3, 2.2], [.5, -.3, 2.2], [.4, .1, 2.2], [-.4, .1, 2.2]], [[-1.0, -.55, 1.0], [1.0, -.55, 1.0], [.8, .55, 1.0], [-.8, .55, 1.0]], [[-1.35, -.5, -.5], [1.35, -.5, -.5], [1.05, .8, -.5], [-1.05, .8, -.5]], [[-.9, -.4, -2.0], [.9, -.4, -2.0], [.7, .6, -2.0], [-.7, .6, -2.0]]], { m: 'main', hi: [2] })
    k.at(0, .84, -1.0, () => { k.box(1.3, .3, 1.6, { m: 'panel', b: .08 }); k.one(() => { for (const z of [-.5, 0, .5]) k.at(0, .16, z, () => k.box(1.0, .06, .22, { m: 'ink', b: 0 })) }) }, [-.08, 0, 0]); k.mirror(() => { k.at(1.12, .2, .2, () => k.box(.4, .6, 1.2, { m: 'trim', b: .1 }), [0, -.14, .2]); k.at(.4, -.05, 2.2, () => k.box(.4, .3, .2, { m: 'glass', b: .06 })) })
    for (const [x, z] of [[2.5, 1.7], [-2.5, 1.7], [2.4, -2.2], [-2.4, -2.2]]) { k.tube([[x * .36, 0, z * .4], [x * .7, .25, z * .7], [x, .45, z]], .26, { m: 'main', step: 2 }); k.at(x, .1, z, () => { k.lathe([[.2, -.7], [.34, -.4], [.36, .6], [.24, .8], [0, .8]], { n: 10, m: 'frame' }); k.lathe([[.35, .2], [.42, .24], [.42, .44], [.35, .48]], { n: 10, m: 'trim' }) }) }
    k.mirror(() => k.at(.95, -.85, .3, () => { k.lathe([[0, -1.1], [.3, -1.1], [.34, -1.0], [.34, .8], [.2, 1.2], [0, 1.3]], { axis: 'z', n: 10, m: 'panel', hi: [1] }); k.at(0, .4, 0, () => k.box(.24, .4, .7, { m: 'frame', b: .05 })) }))
  })
  rig.second.mouth = [[.95, -.85, 1.7], [-.95, -.85, 1.7]]
  for (const [x, z] of [[2.5, 1.7], [-2.5, 1.7], [2.4, -2.2], [-2.4, -2.2]]) { const g = spinner(rig, d, [x, 1.0, z], x * z > 0 ? 9 : -9); rig.add('secondary', g, k => k.one(() => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => k.box(.2, .1, 2.7, { m: 'panel', b: .02 }), [0, a + .5, 0]) })) }
  return o
} }

// ---------------------------------------------------------------- Enlightened: a bent man in rust-brown rags whose back carries a glowing heap of red and orange fruit bigger than himself, a silver hood with one lit pane for a face, and red vines around his limbs
const thrall = {
  hand: k => hand(k, { m: 'metal', back: null, k: .8 }), fist: k => fist(k, { m: 'metal', back: null, k: .82 }),
  bones: { ...MAN, scale: .31, hip: [1.05, 3.95], a: 1.85, b: 1.75, h: .85, foot: [1.95, 1.5, -1.5], waist: 4.35, neck: 2.5, headZ: 2.95, look: -.12, shoulder: [2.1, 2.4, .1], arm: [2.0, 2.05], chest: .14, bow: .62, stride: 5, lift: .6 },
  thigh(k, a) { cloth(k, [[-.4, 0, .92, .98, .94], [.6, 0, 1.08, 1.1, 1.04], [a, .02, .92, .98, .9]], { m: 'panel' }); wound(k, -.5, -a + .1, t => 1.08 - t * .12, 1.7, 'trim', .09) },
  shin(k, b) { cloth(k, [[-.25, .02, .9, .98, .9], [.3, .04, .86, .92, .86]], { m: 'panel' }); stack(k, [[-b - .2, .66, .72, -.04], [-1.0, .74, .8], [-.35, .84, .9], [-.24, .76, .82, 0, true]], { m: 'frame' }); wound(k, -.4, -b + .1, t => .96 - t * .16, 1.6, 'trim', .09, 1) },
  boot(k, h) { boot(k, h, { m: 'frame', w: .74, l: 1.75 }) },
  pelvis(k) { const S = cloth(k, [[-.4, 0, 1.56, 1.12, 1.06], [.4, 0, 1.7, 1.26, 1.16], [1.1, 0, 1.5, 1.2, 1.1]], { n: 18, m: 'main' }); stack(k, [[-.02, 1.7, 1.26], [.06, 1.78, 1.34], [.34, 1.76, 1.32], [.4, 1.68, 1.24]], { m: 'frame', n: 18 }) },
  tail(k) { const S = cloth(k, [[-.3, 0, 1.5, 1.14, 1.1], [.3, 0, 1.76, 1.34, 1.24], [1.2, .04, 1.96, 1.6, 1.4], [2.2, .06, 2.1, 1.8, 1.5]], { m: 'main', n: 6, seg: 1, a: 2.95, b: 3 }); cover(k, S, { u: [.0, q => 2.7 + .3 * Math.sin(q * 11)], v: [q => .12 + .24 * q, PI + .03], h: .16, m: 'main', b: .06, na: 6, nb: 10, tip: .1, sink: .05 }) },
  torso(k) {
    const S = cloth(k, [[-3.0, 0, .9, .72, .72], [-2.75, 0, 1.6, 1.0, .95], [-2.3, 0, 1.94, 1.24, 1.14], [-1.4, 0, 1.84, 1.3, 1.16], [-.5, 0, 1.66, 1.2, 1.08], [.1, 0, 1.58, 1.14, 1.06]], { n: 20 }); cover(k, S, { u: [1.4, 4.9], v: [-.5, .5], h: .12, m: 'frame', b: .05, na: 5, nb: 3 })
    for (const s of [1, -1]) k.tube([[s * 1.6, 2.5, -.4], [s * 1.75, 2.3, .9], [s * .7, 1.5, 1.5], [-s * .8, .8, 1.5], [-s * 1.75, .3, .4]], .1, { m: 'trim', n: 6, step: 5 }); k.at(0, 2.5, .7, () => k.lathe([[.95, -.5], [.82, .3], [.66, .9], [.55, 1.3]], { n: 14, m: 'frame', soft: true }), [.95, 0, 0])
  },
  back(k) {
    // the heap: large fruit in the middle, small ones around, dark red leaves sticking out
    const c = [0, 3.0, -1.9], put = (a, e, d, r, m) => { const p = [c[0] + Math.cos(e) * Math.sin(a) * d * 1.18, c[1] + Math.sin(e) * d, c[2] + Math.cos(e) * Math.cos(a) * d * .95]; k.at(...p, () => ball(k, r, { m, n: 9, rings: 6 })) }
    k.at(...c, () => ball(k, 1.7, { m: 'trim', n: 14, rings: 8 }))
    k.one(() => { for (let i = 0; i < 46; i++) { const e = Math.asin(1 - (i + .5) / 46 * 1.75), a = i * 2.39996, m = e > .55 ? (i % 3 ? 'glow' : 'accent') : e > -.05 ? (i % 4 ? 'accent' : 'glow') : i % 2 ? 'trim' : 'accent'; put(a, e, 1.72 + (i % 5) * .07, .42 + ((i * 7) % 5) * .075, m) } })
    for (const [a, e] of [[.6, .7], [2.4, .5], [-1.4, .9], [-2.6, .3], [1.6, -.1], [3.1, 1.1], [-.7, .2]]) k.at(c[0] + Math.cos(e) * Math.sin(a) * 2.15, c[1] + Math.sin(e) * 2.0, c[2] + Math.cos(e) * Math.cos(a) * 1.85, () => blade(k, [[0, 0, 0, .34, .1], [0, .12, .5, .42, .1], [0, .5, 1.0, .2, .08], [0, .8, 1.25, .02, .03]], { m: 'trim' }), [-e, a, 0])
    // loops of vine from the heap to the shoulders
    k.mirror(s => k.tube([[1.3, 4.3, -1.7], [2.7, 4.5 + s * .3, -1.0], [3.3, 3.2, -.2], [2.7, 2.0, .2], [1.8, 1.6, -.4]], .1, { m: 'trim', n: 6, step: 5 }))
  },
  head(k) {
    stack(k, [[-.5, .5, .54, -.1], [.35, .5, .56, -.02]], { m: 'frame' }); stack(k, [[.05, .3, .36, .36], [.24, .5, .56, .24], [.6, .66, .74, .1], [1.0, .7, .78, .02]], { m: 'metal', n: 14 }); k.at(0, .42, .82, () => k.box(.4, .08, .1, { m: 'frame', b: 0 }))
    // the hood: a silver bell with folds, wide at its cheeks, the pane set into its front
    const f = (y, w, d, dz, s = 1) => [[0, d], [w * .5, d * .82], [w, d * .1 * s], [w * .72, -d * .72], [0, -d]].flatMap(([x, z], i) => (i === 0 || i === 4 ? [[x, y, z + dz]] : [[x, y, z + dz]])).concat([[-w * .72, -d * .72], [-w, d * .1 * s], [-w * .5, d * .82]].map(([x, z]) => [x, y, z + dz]))
    skin(k, [f(.62, 1.1, 1.2, .06), f(.82, 1.42, 1.34, .06), f(1.3, 1.12, 1.22, 0), f(1.95, .82, .96, -.12), f(2.35, .42, .5, -.2)], { m: 'metal', hi: i => i === 0, by: [0, 1, 0] })
    k.at(0, 1.3, 1.14, () => { const h = r => row(6, i => [Math.sin(i * PI / 3 + PI / 6) * r, Math.cos(i * PI / 3 + PI / 6) * r]); front(k, 0, 0, -.1, () => { k.plate(h(.66), .26, { m: 'frame', b: .06 }); k.at(0, .2, 0, () => k.plate(h(.5), .16, { m: 'glow', b: .05 })) }, -.12) })
  },
  pad() {},
  upper(k, a) { cloth(k, [[-.35, 0, .72, .78, .78], [.1, 0, .96, .98, .96], [a * .6, 0, .92, .96, .92], [a, 0, .78, .82, .8]]); wound(k, -.3, -a + .1, t => 1.0 - t * .1, 2, 'trim', .09) },
  fore(k, b) { cloth(k, [[-.2, 0, .76, .8, .8], [.6, 0, .84, .86, .84], [b - .4, 0, .72, .74, .72]]); wound(k, -.3, -b + .3, t => .92 - t * .1, 1.6, 'trim', .09, 2); stack(k, [[-b, .5, .52], [-b + .6, .56, .58]], { m: 'metal' }) },
}
models['tempest-rising.veti.enlightened'] = { paint: { main: '#a9602a', panel: '#7a4522', trim: '#d4301f', frame: '#4e2f1f', metal: '#d9d4c6', rubber: '#3a2519', glow: '#ffc23c', accent: '#ff7420', ink: '#160b07', glass: '#ffb04a' }, build: (rig, u) => trooper(rig, u, thrall, { right: { at: [-2.5, -.2, 2.9], rot: [.7, .15, -.2], swing: .4 }, left: { at: [2.4, .3, 3.3], rot: [.5, -.2, .2], swing: .4 } }) }
