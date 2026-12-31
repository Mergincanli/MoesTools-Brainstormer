// Units of Warhammer 40,000: Dawn of War.
import { both, oval, rect, scaled } from '../shape.js'
import { ball, blade, cross, CUTS, dome, fin, hull, inlay, lerp, sec, skin, sub, unit } from '../forms.js'
import { afloat, trooper, walk } from '../frames.js'
import { form, hide, cover, limb, on, taper } from '../beasts.js'
import { loop } from '../rig.js'
import { face, hose, palm } from './ra2.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, 0, 0])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .1, ...o })
/** Rings of an oval that stand on each other: [y, half width, half depth, z, worn edge]. */
const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 14), 1, 1, 0, z), hi })), { soft: true, ...o })

// ---------------------------------------------------------------- Talos: a floating torture engine: a spiked shell, a scorpion's tail with a gun, and two great claws
models['dow1.dark-eldar.talos'] = { paint: { main: '#2f4348', frame: '#3a2c30', trim: '#7f9a98', panel: '#c79d93', metal: '#aeb0a8', rubber: '#241d20', glow: '#a6ff3e', accent: '#a8322c', ink: '#0a0b0c', glass: '#7dff4a' }, build(rig) {
  const root = afloat(rig, 5.6, .22, .8)
  rig.add('body', root, k => {
    // the flesh below the shell
    hide(k, form([[0, .2, -2.6, .9, .8, .8], [0, .1, -.8, 1.9, 1.2, 1.4], [0, .1, 1.4, 1.8, 1.1, 1.5], [0, .3, 2.8, .8, .7, .9]]), { m: 'panel', n: 16 })
    k.one(() => { for (const z of [-1.4, -.6, .2, 1.0, 1.8]) k.at(0, -.1, z, () => k.tube(Array.from({ length: 9 }, (_, i) => { const a = PI + i / 8 * PI, r = 1.75 - Math.abs(z - .2) * .16; return [Math.cos(a) * r, Math.sin(a) * 1.5, 0] }), .13, { m: 'metal', n: 6, step: 2 })) })
    // the shell: a high dome in overlapping plates, that comes down to a hood in front
    const S = form([[0, .5, -3.4, 1.0, .9, .2, 2.2], [0, .9, -2.2, 2.5, 1.9, .3, 2.2], [0, 1.0, 0, 3.0, 2.4, .3, 2.2], [0, .9, 2.0, 2.4, 1.9, .3, 2.2], [0, .6, 3.4, 1.1, .9, .2, 2.2]])
    hide(k, S, { m: 'frame', n: 20, seg: 4 })
    for (const s of [1, -1]) { cover(k, S, { u: [2.5, q => 3.95 - .5 * q], v: [s * .05, s * 1.0], h: .24, m: 'main', bulge: .1 }); cover(k, S, { u: [2.4, q => 3.7 - .8 * q], v: [s * 1.05, s * 1.62], h: .34, m: 'main', bulge: .08 }); cover(k, S, { u: [.9, q => 2.55 - .2 * q], v: [s * .05, s * .95], h: .34, m: 'main', bulge: .12, tip: .12 }); cover(k, S, { u: [.8, q => 2.5 - .3 * q], v: [s * 1.0, s * 1.62], h: .4, m: 'main', bulge: .1, tip: .1 }); cover(k, S, { u: [.15, 1.1], v: [s * .05, s * 1.5], h: .4, m: 'main' }) }
    // a pale rim with hooks along the edge of the shell
    k.mirror(() => { blade(k, [[.5, .5, 3.7, .2, .2], [1.9, .75, 2.9, .3, .26], [3.05, .95, .8, .32, .28], [3.0, .9, -1.4, .3, .26], [1.5, .6, -3.4, .2, .2]], { m: 'trim', up: [0, 1, 0] }); for (const [z, x, l] of [[2.4, 2.4, 1.5], [.4, 3.2, 1.9], [-1.7, 2.9, 1.7]]) taper(k, [[x, .9, z, .3], [x + l * .5, .75, z + .2, .24], [x + l * .9, 1.15, z + .7, .14], [x + l, 1.7, z + 1.1, .02]], { m: 'trim', n: 7 }) })
    // spikes and jars of green poison on its back
    for (const [u, v, l] of [[1.2, .5, 1.3], [1.2, -.5, 1.3], [1.9, .95, 1.1], [1.9, -.95, 1.1], [2.7, .42, .9], [2.7, -.42, .9], [1.7, 0, 1.6]]) on(k, S, u, v, .4, () => taper(k, [[0, -.2, 0, .2], [0, l * .6, -.1, .13], [0, l, -.35, .015]], { m: 'metal', n: 6, ref: [1, 0, 0] }))
    for (const [u, v] of [[1.55, .72], [1.55, -.72], [2.3, .62], [2.3, -.62], [2.25, 0]]) on(k, S, u, v, .42, () => { k.lathe([[.34, -.2], [.34, .16], [.26, .22]], { n: 10, m: 'metal', hi: [1] }); k.lathe([[.24, .15], [.24, .85], [.14, .95]], { n: 10, m: 'glow' }); k.lathe([[.28, .85], [.28, 1.05], [.1, 1.12], [0, 1.12]], { n: 10, m: 'metal' }) })
    // the mask below the hood
    k.at(0, -.1, 3.35, () => { const M = blade(k, [[0, 1.0, .1, .5, .3], [0, .4, .42, .72, .34], [0, -.5, .4, .5, .3], [0, -1.35, .1, .03, .05]], { m: 'accent' }); inlay(k, M, { u: [.6, 2.6], w: .3, m: 'metal' }); k.mirror(() => k.at(.32, .42, .72, () => k.box(.3, .12, .12, { m: 'glow', b: .02 }), [0, .2, -.35])) })
    // chains and hooks that hang below
    k.mirror(() => { for (const [x, z, l] of [[.5, -1.6, 1.5], [.9, .4, 1.8], [.4, 1.9, 1.2]]) taper(k, [[x, -1.3, z, .09], [x, -1.3 - l, z, .09], [x + .1, -1.6 - l, z + .25, .08], [x + .1, -1.4 - l, z + .5, .015]], { m: 'metal', n: 6 }) })
  })
  // the tail: rings of bone, over the back to the front, with the gun at its end
  rig.main = rig.add('main', root, k => {
    const P = [[0, .6, -3.0, .75, .7], [0, 1.0, -4.6, .7, .66], [0, 2.8, -5.8, .62, .6], [0, 4.9, -5.4, .54, .54], [0, 6.2, -3.9, .5, .5], [0, 6.5, -2.4, .46, .46]], T = form(P.map(p => [...p, p[4]]))
    hide(k, T, { m: 'panel', n: 12, seg: 4 }); for (let u = .3; u < 4.8; u += .36) cover(k, T, { u: [u, u + .22], v: [-2.6, 2.6], h: .16, m: 'metal', na: 1, nb: 9, b: .04 })
    for (const u of [1, 2, 3, 4]) on(k, T, u, 0, .1, () => taper(k, [[0, 0, 0, .18], [0, .7, .2, .1], [0, 1.05, .5, .01]], { m: 'trim', n: 6 }), 0)
    k.at(0, 6.45, -2.2, () => { k.at(0, .1, .3, () => k.loft([{ y: -.6, p: both([[.4, -1.0], [.62, -.2], [.4, 1.2]]) }, { y: .1, p: both([[.6, -1.1], [.9, -.2], [.5, 1.5]]) }, { y: .6, p: both([[.3, -.8], [.5, -.2], [.25, .8]]) }], { m: 'main' })); k.mirror(() => { k.at(.3, .1, 1.3, () => { k.rod(.2, 1.5, { m: 'metal' }); k.at(0, 0, 1.4, () => k.lathe([[.28, 0], [.28, .3], [.12, .34]], { axis: 'z', n: 10, m: 'metal' })) }); taper(k, [[.8, .1, .1, .22], [1.2, .2, 1.0, .16], [1.0, .1, 2.0, .015]], { m: 'trim', n: 6 }) }); k.at(0, .66, .3, () => k.box(.3, .24, .9, { m: 'glow', b: .06 })); k.mouth([0, .1, 3.1]) }, [.12, 0, 0])
  })
  rig.main.mouth = [[0, 6.3, .9]]; rig.main.move = {}
  // two great arms in front, with a claw and a hooked blade, and small ones behind them
  rig.add('front', root, k => { for (const s of [1, -1]) k.at(0, 0, 0, () => {
    taper(k, [[1.5, .2, 1.8, .7], [2.5, .1, 2.6, .66], [3.0, -.7, 3.1, .5]], { m: 'panel', n: 12 })
    const A = form([[2.95, -.3, 2.9, .5, .5, .5], [3.2, -1.2, 3.5, .95, .95, .8], [3.1, -2.6, 4.0, .85, .8, .7], [2.8, -3.6, 4.2, .4, .4, .4]], [0, 0, 1]); hide(k, A, { m: 'main', n: 14 }); for (const [u, v] of [[.9, 1.6], [1.4, 1.1], [1.9, 1.6], [1.2, 2.4]]) on(k, A, u, v, 0, () => taper(k, [[0, 0, 0, .14], [0, .5, 0, .01]], { m: 'metal', n: 5 }))
    k.at(2.8, -3.6, 4.2, () => { k.lathe([[.5, -.3], [.6, -.1], [.5, .2]], { n: 10, m: 'metal' }); if (s > 0) for (const t of [-.75, -.25, .25, .75]) taper(k, [[Math.sin(t) * .3, -.1, .1, .2], [Math.sin(t) * .9, -.6, .8, .17], [Math.sin(t) * .8, -1.5, 1.0, .1], [Math.sin(t) * .5, -2.0, .6, .012]], { m: 'metal', n: 7 }); else blade(k, [[0, 0, -.2, .3, .16], [0, -.7, .9, .5, .13], [0, -1.7, 2.0, .46, .1], [0, -1.6, 3.3, .3, .07], [0, -.6, 4.2, .02, .03]], { m: 'metal', ref: [0, 1, 0] }) })
    taper(k, [[2.2, -.2, -.6, .44], [3.4, -.8, -.4, .34], [3.6, -2.0, .3, .26], [3.2, -2.8, .9, .14]], { m: 'main', n: 10 }); for (const t of [-.4, .4]) taper(k, [[3.25, -2.7, .8, .13], [3.1 + t, -3.3, 1.3, .1], [2.8 + t * .5, -3.9, 1.3, .01]], { m: 'metal', n: 6 })
  }, [0, 0, 0], [s, 1, 1]) })
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Tomb Spyder: a metal shell on six hanging legs of flat plates, a head full of green eyes, two pincers
models['dow1.necrons.tomb-spyder'] = { paint: { main: '#9a9b8c', frame: '#3b3d39', trim: '#c4c4b2', panel: '#6d705f', metal: '#7f8279', rubber: '#262825', glow: '#58ff74', accent: '#e6ffe0', ink: '#0a0c0a', glass: '#4dff6a' }, build(rig) {
  const root = afloat(rig, 5.4, .2, .7)
  rig.add('body', root, k => {
    // the inner works, and the shell over them: high in front, long and low behind, cut into plates
    hide(k, form([[0, .1, -4.0, .8, .5, .6, 3], [0, .2, -2.0, 1.7, .9, 1.0, 3], [0, .1, .6, 1.9, 1.0, 1.1, 3], [0, 0, 2.6, 1.2, .9, .9, 3]]), { m: 'frame', n: 14 })
    k.mirror(() => k.one(() => { for (const z of [-3, -2.3, -1.6, -.9]) k.at(1.5 + (z + 3) * .12, .1, z, () => k.box(.4, 1.0, .3, { m: 'metal', b: .06 }), [0, 0, .2]) }))
    const S = form([[0, .5, -5.4, 1.2, .5, .1, 2.4], [0, 1.0, -4.0, 2.4, 1.2, .1, 2.4], [0, 1.2, -1.6, 3.0, 1.7, .1, 2.4], [0, 1.2, .8, 2.7, 1.6, .1, 2.4], [0, .95, 2.4, 1.5, 1.1, .1, 2.4]])
    hide(k, S, { m: 'panel', n: 20, seg: 4 })
    for (const s of [1, -1]) for (const [a, b] of [[.2, 1.12], [1.18, 2.12], [2.18, 3.1]]) { cover(k, S, { u: [a, b], v: [s * .22, s * .92], h: .2, m: 'main', bulge: .05 }); cover(k, S, { u: [a, b + .05], v: [s * .98, s * 1.6], h: .26, m: 'main', bulge: .05 }) }
    for (const s of [1, -1]) cover(k, S, { u: [3.15, 3.95], v: [s * .1, s * 1.45], h: .24, m: 'trim', bulge: .06 })
    // the spine: a raised bar with ribs and a green line
    for (const [u, l] of [[.8, 1.2], [1.6, 1.4], [2.5, 1.4]]) on(k, S, u, 0, .3, () => { k.box(.9, .5, l, { m: 'frame', b: .12 }); k.at(0, .3, 0, () => k.box(.3, .16, l * .8, { m: 'glow', b: .04 })); k.mirror(() => { for (const z of [-.3, .3]) k.at(.5, .05, z * l, () => k.box(.24, .7, .26, { m: 'trim', b: .06 })) }) })
    // the head: a round mask with green eyes
    k.at(0, .05, 3.5, () => {
      k.lathe([[.6, -1.1], [1.15, -.7], [1.3, 0], [1.1, .5], [.7, .8], [0, .9]], { axis: 'z', n: 14, m: 'main', hi: [2] }); k.lathe([[1.36, -.32], [1.44, -.2], [1.38, .06]], { axis: 'z', n: 14, m: 'trim' })
      for (const [x, y, r] of [[.42, .22, .27], [-.42, .22, .27], [0, -.3, .24], [.56, -.38, .17], [-.56, -.38, .17], [0, .62, .17]]) k.at(x, y, .82 - (x * x + y * y) * .55, () => { k.lathe([[r * 1.35, -.2], [r * 1.35, .06], [r * 1.05, .1]], { axis: 'z', n: 10, m: 'frame' }); k.lathe([[r, .04], [r * .6, .16], [0, .2]], { axis: 'z', n: 10, m: 'glow', soft: true }) })
      k.mirror(() => blade(k, [[.5, -1.0, .2, .2, .16], [.55, -1.5, .8, .16, .13], [.2, -1.7, 1.4, .02, .03]], { m: 'metal' }))
    })
  })
  // the legs: flat plates, one below the other, that end in points
  rig.add('drive', root, k => k.mirror(() => { for (const [z, x, f, l, t] of [[1.5, 2.1, 1.0, 5.0, -.35], [-.8, 2.5, .1, 5.2, 0], [-3.0, 2.3, -1.0, 4.8, .4]]) {
    k.at(x, .4, z, () => { k.lathe([[0, -.6], [.6, -.55], [.6, .45], [.42, .6], [0, .6]], { axis: 'x', n: 12, m: 'metal', hi: [2] }); k.lathe([[.34, .58], [0, .68]], { axis: 'x', n: 10, m: 'glow' }) }, [0, t, 0])
    const L = blade(k, [[x + .4, .7, z, .55, .26], [x + 1.6, .55, z + f * .5, .74, .3], [x + 2.2, -.6, z + f * .8, .7, .28], [x + 2.0, -2.4, z + f, .54, .24], [x + 1.5, -l + .8, z + f * 1.1, .34, .18], [x + 1.1, -l + .1, z + f * 1.1, .02, .04]], { m: 'main', ref: [0, 0, -1], seg: 4 }); inlay(k, L, { u: [1.3, 2.6], w: .36, m: 'panel', blunt: true }); inlay(k, L, { u: [2.75, 3.8], w: .34, m: 'panel', blunt: true })
    for (const u of [1.1, 2.62, 3.86]) skin(k, [u - .07, u + .07].map(q => [L(q, -1.12, -1.3), L(q, -1.12, 1.25), L(q, 1.12, 1.25), L(q, 1.12, -1.3)]), { m: 'frame' })
  } }))
  // the pincers in front
  rig.main = rig.add('main', root, k => k.mirror(() => {
    blade(k, [[1.2, .4, 2.6, .5, .42], [2.3, .5, 3.7, .5, .42], [2.7, .3, 4.8, .44, .38]], { m: 'main', ref: [0, 1, 0] })
    k.at(2.75, .3, 4.9, () => k.lathe([[0, -.5], [.55, -.44], [.55, .44], [0, .5]], { n: 12, m: 'metal', hi: [1] }))
    blade(k, [[2.8, .3, 5.0, .42, .34], [3.7, .35, 6.2, .5, .36], [3.4, .3, 7.6, .36, .28], [2.3, .2, 8.6, .02, .04]], { m: 'main', ref: [0, 1, 0] }); blade(k, [[2.5, .3, 5.1, .32, .3], [2.4, .25, 6.2, .36, .28], [2.2, .2, 7.2, .24, .22], [1.7, .15, 8.0, .02, .04]], { m: 'trim', ref: [0, 1, 0] })
    k.at(1.05, 1.5, 2.9, () => { k.rod(.34, 1.4, { m: 'frame', n: 10 }); k.at(0, 0, 1.2, () => k.lathe([[.4, 0], [.44, .5], [.3, .6]], { axis: 'z', n: 10, m: 'metal' })); k.at(0, 0, 1.7, () => k.lathe([[.28, 0], [0, .1]], { axis: 'z', n: 10, m: 'glow' })) })
  }))
  rig.main.mouth = [[1.05, 1.5, 4.7], [-1.05, 1.5, 4.7]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Basilisk: a flat hull between two tall six-sided track walls, a high split shield that leans back, and a howitzer longer than the whole vehicle
/** A pair of tracks around more than four corners. C: circles [z, y, radius], from the lower one behind over the top to the lower one in front. */
const belts = (rig, C, { half, w, pad = .66 }) => {
  const path = loop(C), n = Math.round(path.length / pad), sets = [1, -1].map(s => rig.chain('drive', rig.node(null), n, k => k.one(() => {
    k.loft([{ y: -.1, p: rect(w, pad * .86) }, { y: .08, p: rect(w, pad * .8) }], { m: 'rubber' }); for (const x of [-w * .27, w * .27]) k.loft([{ y: .07, p: scaled(rect(w * .42, pad * .46), 1, 1, x) }, { y: .2, p: scaled(rect(w * .36, pad * .3), 1, 1, x) }], { m: 'metal', low: false })
  }), (i, m, shift) => { const [y, z, t] = path.at((i + shift) / m); return [s * half, y, z, PI / 2 - t] }))
  rig.tick.push(o => sets.forEach((x, i) => x.set(((o.roll ?? 0) + (i ? -1 : 1) * (o.turned ?? 0) * half) / pad)))
}
models['dow1.imperial-guard.basilisk'] = { paint: { main: '#4c6a3c', panel: '#c8953a', trim: '#8f9a78', frame: '#34372f', metal: '#7e8482', rubber: '#4a3f36', glow: '#ffb43c', accent: '#e8e2cc', ink: '#0f110c', glass: '#6fc4d8' }, build(rig) {
  belts(rig, [[-3.5, .7, .5], [-5.6, 2.1, .5], [-4.1, 3.55, .5], [4.5, 3.6, .5], [5.7, 2.75, .5], [3.4, .7, .5]], { half: 3.65, w: 1.6 })
  rig.add('drive', null, k => k.mirror(() => k.at(3.65, 0, 0, () => slice(k, [[-3.6, .3], [3.5, .3], [6.0, 2.6], [4.7, 3.95], [-4.2, 3.95], [-5.95, 2.1]], 1.3, { m: 'frame' }))))
  rig.add('body', null, k => {
    // the walls outside the tracks: six corners, bolts, holes with gear in them, and a row of bogies below
    k.mirror(() => {
      k.at(4.45, 0, 0, () => slice(k, [[-3.5, .5], [3.4, .5], [5.72, 2.68], [4.5, 3.78], [-4.1, 3.72], [-5.65, 2.1]], .36, { m: 'main', b: .1 }))
      k.at(4.64, 0, 0, () => {
        slice(k, [[-5.3, 2.12], [-4.0, 3.5], [-1.9, 3.5], [-2.5, 2.9], [-1.7, 2.3], [-3.0, 1.9], [-3.5, 1.2], [-4.2, 1.2]], .08, { m: 'panel', b: .02 })
        slice(k, [[.9, 3.52], [4.35, 3.55], [5.3, 2.7], [3.9, 2.3], [3.4, 1.4], [2.0, 1.7], [1.5, 2.7]], .08, { m: 'panel', b: .02 })
        for (const [z, y, l, h] of [[-3.3, 2.75, 1.1, .6], [2.8, 2.5, 2.1, .62]]) k.at(.05, y, z, () => k.box(.1, h, l, { m: 'ink', b: .02 }))
        k.at(.16, 2.5, 2.8, () => k.lathe([[0, -.75], [.22, -.75], [.27, -.55], [.27, .75], [0, .75]], { axis: 'z', n: 10, m: 'metal' }))
        k.at(.12, 2.75, -.5, () => { k.box(.3, 1.15, 2.2, { m: 'main', b: .08 }); k.at(.22, .02, 0, () => k.lathe([[0, -.85], [.34, -.85], [.4, -.7], [.4, .7], [.34, .85], [0, .85]], { axis: 'z', n: 10, m: 'panel', hi: [1, 3] })); for (const z of [-.45, .45]) k.at(.38, .02, z, () => k.box(.5, .9, .18, { m: 'frame', b: .04 })) })
        k.one(() => { for (const z of [-3.1, -1.85, -.6, .65, 1.9, 3.1]) { k.at(.1, 1.05, z, () => k.box(.36, .72, .8, { m: 'trim', b: .1 })); k.at(.26, .92, z, () => k.lathe([[.2, 0], [.2, .14], [0, .16]], { axis: 'x', n: 8, m: 'frame' })) } })
        k.bolts([[.04, 3.5, -1.2], [.04, 3.5, .4], [.04, 1.85, .4], [.04, 1.85, -1.3], [.04, 2.1, -5.1], [.04, 1.75, 4.2]], .11, { dir: 'x' })
      })
    })
    // the hull: a slanted front between the tracks, flat behind
    hull(k, [sec(-5.4, [2.5, 4.05], [2.82, 3.85, 2.0], [2.3, 1.6]), sec(-4.4, [2.5, 4.1], [2.82, 3.9, 1.4], [2.3, 1.1]), sec(2.4, [2.5, 4.2], [2.82, 4.0, 1.3], [2.3, 1.0]), sec(4.0, [2.45, 3.68], [2.82, 3.45, 1.4], [2.3, 1.05]), sec(5.7, [2.4, 3.1], [2.82, 2.9, 2.3], [2.4, 1.95]), sec(6.05, [2.3, 2.7], [2.7, 2.6, 2.4], [2.4, 2.2])], { m: 'main' })
    // the front: a hatch at one side, the gun in a box at the other, and a slab of the second colour below
    const slope = (x, z, fn) => k.at(x, 4.2 - (z - 2.4) * .333, z, fn, [.322, 0, 0])
    slope(-1.2, 4.1, () => { k.plate(rect(1.7, 1.7, .24), .22, { m: 'main', b: .08 }); k.at(0, .2, 0, () => { k.plate(rect(1.15, .95, .14), .12, { m: 'panel', b: .04 }); k.at(0, .16, .24, () => k.box(.8, .28, .3, { m: 'glass', b: .05 })) }) })
    skin(k, [[[-2.35, 2.12, 5.86], [-2.6, 2.42, 6.1], [-.4, 2.42, 6.1], [-.9, 2.12, 5.86]], [[-2.2, 1.1, 4.1], [-2.55, 1.35, 4.06], [-1.4, 1.35, 4.06], [-1.4, 1.1, 4.1]]].map(r => r.map(([x, y, z]) => [x, y - .05, z + .06])), { m: 'panel' })
    k.at(-1.25, 4.2, 1.5, () => { k.lathe([[.95, 0], [1.02, .12], [.95, .34], [.78, .4], [0, .44]], { n: 16, m: 'main', hi: [2] }); k.at(0, .46, .4, () => k.box(.8, .3, .26, { m: 'glass', b: .05 })); k.at(0, .44, -.1, () => k.box(.9, .1, .18, { m: 'frame', b: .03 })) })
    k.at(1.25, 3.3, 5.0, () => { k.box(1.5, 1.35, 1.1, { m: 'main', b: .16 }); k.at(0, .03, .55, () => k.lathe([[.56, -.1], [.6, .06], [.46, .26], [0, .3]], { axis: 'z', n: 14, m: 'frame', hi: [1] })) })
    k.mirror(() => k.at(2.15, 2.75, 5.95, () => k.lathe([[.26, 0], [.28, .16], [.22, .22], [0, .22]], { axis: 'z', n: 10, m: 'accent' })))
    // the platform behind, inside a frame of bars, with the shells
    k.at(0, 3.75, -6.1, () => { k.box(4.8, .24, 1.9, { m: 'frame', b: .06 }); const B = [[2.2, .8], [2.2, -.8], [-2.2, -.8], [-2.2, .8]]; for (const [x, z] of B) k.tube([[x, 0, z], [x, 1.9, z]], .13, { m: 'metal' }); B.slice(1).forEach(([x, z], i) => k.tube([[B[i][0], 1.9, B[i][1]], [x, 1.9, z]], .13, { m: 'metal' })); for (const x of [-1.4, -.55]) k.at(x, .1, -.05, () => { k.lathe([[.36, 0], [.36, .95], [0, .95]], { n: 10, m: 'panel' }); k.lathe([[.32, .95], [.24, 1.35], [0, 1.65]], { n: 10, m: 'metal', soft: true }) }) })
    k.at(0, 4.08, -3.4, () => k.plate(rect(4.2, 3.6, .3), .14, { m: 'frame', b: .05 }))
  })
  // the gun carriage: it stands in the middle of the hull
  const tur = rig.node(null, [0, 4.05, -1.4])
  rig.add('turret', tur, k => {
    k.lathe([[2.3, 0], [2.3, .24], [2.1, .36], [0, .36]], { n: 24, m: 'frame', hi: [1] })
    k.mirror(() => {
      k.at(1.05, 0, 0, () => slice(k, [[-1.6, .2], [1.1, .2], [.6, 2.1], [-.2, 2.5], [-1.0, 2.0]], .44, { m: 'main', b: .1 })); k.at(1.3, 1.65, -.15, () => k.lathe([[.6, -.05], [.6, .16], [.48, .26], [0, .26]], { axis: 'x', n: 16, m: 'metal', hi: [1] }))
      // the shield: two tall plates that bend back, with a cheek at their outer side
      const at = [[.0, 1.1], [1.4, .75], [2.9, -.05], [4.0, -1.05], [4.7, -2.1]], P = (x, w, dz) => at.map(([y, z], i) => [x + w * i / 4, y, z + dz]), t = .26
      const slab = (a, b, m, d = 0) => skin(k, a.map((p, i) => { const q = b[i]; return [[p[0], p[1], p[2] - t], [p[0], p[1] + d, p[2] + d], [q[0], q[1] + d, q[2] + d], [q[0], q[1], q[2] - t]] }), { m })
      const mid = P(2.05, -.15, .05); slab(P(.82, 0, .25), mid, 'main'); slab(mid, P(3.2, -.5, -.95), 'panel')
      slab(P(.76, 0, .3), P(1.02, 0, .28), 'trim', .08); slab(mid.slice(3).map(p => [p[0] - .8, p[1], p[2] + .1]), mid.slice(3).map(p => [p[0] - .02, p[1], p[2] + .02]), 'panel', .05); k.bolts([[1.75, .5, 1.12], [1.75, 1.6, .85], [1.72, 2.7, .3], [1.66, 3.6, -.45]], .13, { dir: 'z' })
      k.tube([[1.7, .4, -1.7], [1.95, 2.3, -.4]], .15, { m: 'metal' })
    })
  })
  const joint = rig.node(tur, [0, 1.65, -.15], [-.5, 0, 0])
  const gun = rig.add('main', joint, k => {
    k.lathe([[0, -.98], [.5, -.98], [.5, .98], [0, .98]], { axis: 'x', n: 14, m: 'frame' })
    // the cradle below the barrel and the two cylinders over it
    k.at(0, -.56, .7, () => k.box(.95, .5, 4.0, { m: 'main', b: .12 })); k.mirror(() => k.at(.36, .9, -.1, () => { k.rod(.27, 3.0, { m: 'metal' }); k.at(0, 0, 2.9, () => k.lathe([[.33, 0], [.33, .3], [.2, .36], [0, .36]], { axis: 'z', n: 10, m: 'panel' })) }))
    k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, -2.5, () => { k.box(1.4, 1.45, 1.2, { m: 'frame', b: .16 }); k.at(0, 0, -.88, () => k.lathe([[0, 0], [.42, 0], [.52, .3]], { axis: 'z', n: 14, m: 'metal' })); k.at(-.84, .1, -.1, () => k.box(.3, .3, .9, { m: 'metal', b: .06 })) })
      k.lathe([[0, -2.1], [.78, -2.1], [.84, -1.9], [.8, 2.6], [.94, 2.7], [.94, 3.4], [.8, 3.52]], { axis: 'z', n: 16, m: 'main', hi: [4] })
      k.lathe([[.94, 2.86], [1.02, 2.92], [1.02, 3.2], [.94, 3.26]], { axis: 'z', n: 16, m: 'panel' })
      k.lathe([[.7, 3.4], [.66, 6.6], [.76, 6.66], [.76, 7.05], [.62, 7.12]], { axis: 'z', n: 16, m: 'main', hi: [2] })
      k.lathe([[.58, 7.0], [.53, 11.6], [.66, 11.66], [.66, 12.7], [.55, 12.8], [.38, 12.8], [.38, 12.2], [0, 12.2]], { axis: 'z', n: 16, m: 'frame', hi: [3] })
    })
  })
  rig.main = { ...gun, mouth: [[0, 0, 12.8]] }
  // the heavy bolter in the front of the hull
  const side = rig.node(null, [1.25, 3.33, 5.6])
  rig.second = { ...rig.add('secondary', side, k => k.moving('recoil', [0, 0, 0], () => { k.box(.5, .52, 1.0, { m: 'metal', b: .08 }); k.at(0, .02, .4, () => k.lathe([[.2, 0], [.2, .7], [.29, .74], [.29, 1.1], [.16, 1.16], [.16, .96], [0, .96]], { axis: 'z', n: 10, m: 'metal' })) })), mouth: [[0, .02, 1.56]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Hell Talon: two huge pale wings like jagged knives, swept forward far past the nose, on a small red body full of black pipes with a spike of a tail
models['dow1.chaos.hell-talon'] = { paint: { main: '#b4bea8', panel: '#8c2b2c', trim: '#c0903e', frame: '#2f2f37', metal: '#74757e', rubber: '#1f1f26', glow: '#ff7a2c', accent: '#d9dccb', ink: '#0d0b0d', glass: '#4d7078' }, build(rig) {
  const root = afloat(rig, 4.6, .24, .9)
  const W = [[3.57, 8.9], [4.35, 7.2], [3.98, 7.25], [4.7, 5.2], [5.5, -1.75], [4.5, -1.5], [5.3, -5.4], [2.96, -7.9], [2.1, -7.9], [2.75, -4.9], [2.5, -2.8], [1.7, -2.4], [1.7, 1.2], [2.6, 1.5]]
  const wing = (k, fn) => k.mirror(() => k.at(2.0, .55, 0, () => k.at(-2.0, 0, 0, fn), [0, 0, -.27]))
  rig.add('body', root, k => {
    // the wings: two plates with a dark gap between them, red blocks and red tips
    wing(k, () => {
      k.at(0, .1, 0, () => k.plate(W, .26, { m: 'main', b: .08 })); k.at(0, -.12, 0, () => k.plate(W.map(([x, z]) => [lerp(x, 3.4, .06), z * .98]), .24, { m: 'rubber', b: 0 })); k.at(0, -.36, 0, () => k.plate(W, .26, { m: 'main', b: .07, low: true }))
      const on = (p, m, h = .07) => k.at(0, .35, 0, () => k.plate(p, h, { m, b: .025 }))
      on([[3.55, 8.4], [4.0, 6.85], [3.86, 6.6], [4.1, 5.3], [3.1, 4.6]], 'panel'); on([[4.35, 4.5], [4.75, 1.4], [3.7, .7], [3.0, 2.0], [3.05, 3.6]].map(([x, z]) => [x - .05, z - .5]), 'panel')
      on([[4.05, -2.0], [3.8, -4.9], [3.2, -4.5], [3.0, -2.6], [3.4, -1.6]].map(([x, z]) => [x + .3, z]), 'panel')
      for (const z of [.9, 1.5]) k.at(0, 0, z * -1.25, () => on([[3.0, .55], [5.0, 1.15], [5.0, .75], [3.0, .15]], 'panel', .05))
      k.at(0, .36, 0, () => k.strokes(0, [[3.0, -6.2, 1.4, .3], [4.1, -5.6, 1.1, -.9], [4.75, 1.8, 2.2, .1]], .07))
      // a brass turntable with bolts at the root, and an air scoop
      k.at(2.8, .38, -.55, () => { k.lathe([[.86, -.05], [.86, .1], [.76, .2], [.5, .2], [.44, .08], [0, .08]], { n: 16, m: 'trim', hi: [1] }); k.at(0, .08, 0, () => k.plate(oval(.4, .4, 12), .06, { m: 'ink', b: 0 })); k.at(0, .1, 0, () => k.lathe([[.2, 0], [.2, .16], [0, .2]], { n: 8, m: 'trim' })); k.bolts([0, 1, 2, 3, 4, 5].map(q => [Math.sin(q * PI / 3) * .64, .2, Math.cos(q * PI / 3) * .64]), .1, { m: 'frame' }) })
      k.at(3.85, .5, 2.6, () => k.loft([{ y: -.1, p: rect(.62, 1.1) }, { y: .42, p: scaled(rect(.52, .5), 1, 1, 0, .28) }], { m: 'main' })); k.at(3.85, .62, 3.0, () => k.box(.4, .28, .3, { m: 'ink', b: .02 }))
    })
    // the shoulders: red plates that run forward into the wings, with slots
    k.mirror(() => { k.at(1.9, .52, 0, () => { k.plate([[-1.5, 1.7], [.75, 2.7], [1.0, 1.2], [.7, -2.6], [-.9, -3.4]], .4, { m: 'panel', b: .1 }); k.at(-.05, .4, .7, () => k.one(() => { for (const z of [0, .42, .84]) k.at(z * .2, 0, z, () => k.box(1.1, .07, .2, { m: 'ink', b: 0 }), [0, -.42, 0]) })) }, [0, 0, -.27]) })
    hull(k, [sec(-4.2, [.5, .95], [.95, .7, -.4], [.6, -.7]), sec(-2.6, [.9, 1.0], [1.5, .6, -.7], [.9, -1.1]), sec(.4, [.9, .95], [1.5, .5, -.6], [.9, -1.0]), sec(2.0, [.62, .55], [1.0, .2, -.35], [.6, -.6]), sec(2.7, [.4, .15], [.62, .0, -.2], [.4, -.35])], { m: 'panel' })
    // the cockpit: a low pyramid of glass between red bars
    const A = [[-.5, .75, 2.05], [.5, .75, 2.05], [1.05, .95, .7], [.72, 1.05, -.55], [-.72, 1.05, -.55], [-1.05, .95, .7]], T = [[-.2, 1.42, .75], [.2, 1.42, .75], [.4, 1.62, .3], [.32, 1.62, -.4], [-.32, 1.62, -.4], [-.4, 1.62, .3]]
    skin(k, [A, T], { m: 'glass' }); A.forEach((p, i) => k.tube([p, T[i]], .11, { m: 'panel', n: 6 })); [...T, T[0]].forEach((p, i, l) => i && k.tube([l[i - 1], p], .1, { m: 'panel', n: 6 })); [...A, A[0]].forEach((p, i, l) => i && k.tube([l[i - 1], p], .13, { m: 'panel', n: 6 }))
    // the spine: it climbs behind the cockpit and ends in a long spike
    slice(k, [[-.3, 1.0], [-.5, 1.75], [-3.0, 2.15], [-6.2, 2.75], [-7.2, 3.3], [-6.7, 2.35], [-8.7, 2.3], [-8.7, 2.08], [-6.0, 1.6], [-4.8, .5], [-3.4, .3]], .8, { m: 'panel', b: .14 })
    k.mirror(() => { slice2(k, .46, [[-1.0, 1.6], [-5.8, 2.3], [-5.8, 2.05], [-1.0, 1.25]], .14, 'trim') })
    // engines: a tangle of black pipes over each shoulder, and thick tubes that point back
    k.mirror(() => {
      k.at(1.15, .9, -1.9, () => { k.box(1.0, .7, 2.2, { m: 'frame', b: .14 }) })
      for (const [z, h] of [[-.75, .95], [-1.3, 1.1], [-1.85, 1.1], [-2.4, .95]]) k.tube([[.45, 1.2, z], [.85, 1.2 + h * .72, z + .1], [1.6, 1.05 + h * .6, z + .12], [2.05, .75, z]], .24, { m: z === -1.3 || z === -2.4 ? 'metal' : 'rubber', n: 8, step: 4 })
      for (const [x, y, r, l] of [[1.1, .75, .46, 2.6], [1.75, .25, .38, 2.0], [1.0, -.2, .44, 2.3]]) k.at(x, y, -2.8, () => { k.lathe([[0, -l + .5], [r * .72, -l + .5], [r * .8, -l], [r * 1.05, -l], [r * 1.08, -l + .5], [r * .8, -l + .7], [r * .84, -.6], [r * 1.0, -.4], [r, 0]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); k.at(0, 0, -l + .16, () => k.lathe([[0, 0], [r * .7, .08]], { axis: 'z', n: 12, m: 'glow' })) })
      // bombs in two rows below
      for (const z of [-1.8, -.5, .8]) k.at(.95, -1.2, z, () => { k.lathe([[0, -.62], [.2, -.6], [.24, -.3], [.34, 0], [.34, .3], [0, .62]], { axis: 'z', n: 10, m: 'frame' }); k.at(0, .24, 0, () => k.box(.16, .4, .4, { m: 'metal', b: .03 })) })
      // the two lasers beside the nose
      k.at(.95, -.1, 2.2, () => { k.box(.4, .44, 1.0, { m: 'frame', b: .08 }); k.at(0, 0, .3, () => k.lathe([[.14, 0], [.14, 1.5], [.21, 1.54], [.21, 1.9], [.1, 1.94], [0, 1.9]], { axis: 'z', n: 10, m: 'metal' })) })
    })
  })
  const gun = rig.add('main', rig.node(root, [0, -.75, 1.6]), k => { ball(k, .55, { m: 'frame', n: 14 }); k.moving('recoil', [0, 0, 0], () => { k.at(0, -.1, .3, () => { k.box(.7, .6, 1.0, { m: 'metal', b: .1 }); for (const x of [-.18, .18]) k.at(x, 0, .4, () => k.lathe([[.17, 0], [.15, 1.7], [.24, 1.74], [.24, 2.2], [.13, 2.24], [.13, 2.0], [0, 2.0]], { axis: 'z', n: 10, m: 'frame', hi: [2] })) }) }) })
  rig.main = { ...gun, mouth: [[.18, -.1, 2.95], [-.18, -.1, 2.95]] }
  rig.sockets = {}
} }
/** A standing plate at x: corners [z, y]. */
function slice2(k, x, p, th, m) { k.at(x, 0, 0, () => slice(k, p, th, { m, b: .05 })) }

// ---------------------------------------------------------------- what people of these armies share
/** Something held in a fist, along Y: a grip of l, a guard and a blade that runs up. pts: [height, forward, half width, half thickness]. */
const sword = (k, pts, { grip = 'frame', guard = 'trim', m = 'metal', edge, l = 1.5, w = 1.0 } = {}) => {
  k.lathe([[0, -l - .32], [.26, -l - .26], [.3, -l], [.17, -l + .14], [.2, 0], [.17, .62], [0, .62]], { n: 8, m: grip }); k.lathe([[0, -l - .4], [.28, -l - .3], [.28, -l - .05], [0, -l + .05]], { n: 8, m: guard })
  k.at(0, .74, 0, () => { k.box(.44, .34, w * 2, { m: guard, b: .1 }) })
  const B = blade(k, pts.map(([y, z, a, b]) => [0, y, z, a, b]), { m, ref: [0, 0, 1], seg: 3 }); if (edge) for (const low of [false, true]) inlay(k, B, { u: [.12, B.n - .35], w: .26, m: edge, h: .04, low }); return B
}
/** Cloth: rows of points from the top down, every row with as many. m: the side away from the body, back: the other side, hem: its last strip. */
const drape = (k, rows, { m = 'panel', back = m, hem, th = .13, seg = 3 } = {}) => {
  const F = (l, t) => { const i = Math.min(l.length - 2, Math.floor(t)), f = t - i, w = j => l[Math.max(0, Math.min(l.length - 1, i + j))]; return [0, 1, 2].map(q => { const [a, b, c, d] = [w(-1)[q], w(0)[q], w(1)[q], w(2)[q]]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3) }) }
  const N = (rows.length - 1) * seg, M = (rows[0].length - 1) * seg, C = Array.from({ length: M + 1 }, (_, j) => rows.map(r => F(r, j / seg))), R = Array.from({ length: N + 1 }, (_, i) => C.map(c => F(c, i / seg)))
  const V = R.map((r, i) => r.map((_, j) => unit(cross(sub(r[Math.min(M, j + 1)], r[Math.max(0, j - 1)]), sub(R[Math.min(N, i + 1)][j], R[Math.max(0, i - 1)][j]))))), mid = R[N >> 1][M >> 1], n0 = V[N >> 1][M >> 1], s = mid[0] * n0[0] + mid[2] * n0[2] < 0 ? -1 : 1
  const at = (i, j, d) => R[i][j].map((x, q) => x + V[i][j][q] * s * d), put = (P, Q) => { const c = cross(sub(P[2], P[0]), sub(P[3], P[1])); if (c[0] * Q[0][0] + c[1] * Q[0][1] + c[2] * Q[0][2] < 0) { P.reverse(); Q.reverse() } k.quad(...P, Q) }
  for (const [d, mat] of [[th / 2, m], [-th / 2, back]]) for (const [a, b, q] of hem ? [[0, N - 1, mat], [N - 1, N, d > 0 ? hem : mat]] : [[0, N, mat]]) {
    k.loft([{ y: 0, p: [[0, 0]] }], { m: q, top: false, low: false })
    for (let i = a; i < b; i++) for (let j = 0; j < M; j++) { const e = Math.sign(d) * s; put([at(i, j, d), at(i + 1, j, d), at(i + 1, j + 1, d), at(i, j + 1, d)], [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]].map(v => v.map(x => x * e))) }
  }
  k.loft([{ y: 0, p: [[0, 0]] }], { m: hem ?? m, top: false, low: false })
  const ring = [...Array.from({ length: M }, (_, j) => [0, j]), ...Array.from({ length: N }, (_, i) => [i, M]), ...Array.from({ length: M }, (_, j) => [N, M - j]), ...Array.from({ length: N }, (_, i) => [N - i, 0])]
  ring.forEach(([i, j], q) => { const [a, b] = ring[(q + 1) % ring.length], P = [at(i, j, th / 2), at(a, b, th / 2), at(a, b, -th / 2), at(i, j, -th / 2)], n = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))), o = sub(R[i][j], mid), U = n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0 ? n.map(x => -x) : n; put(P, [U, U, U, U]) })
}
/** A small skull that looks along +Z. */
const skull = (k, r, m = 'trim', hole = 'ink') => { k.at(0, r * .2, 0, () => ball(k, r, { m, n: 12, rings: 6 }), [0, 0, 0], [.92, 1, .8]); k.at(0, -r * .72, r * .22, () => k.box(r * 1.0, r * .62, r * .9, { m, b: r * .16 })); k.mirror(() => k.at(r * .36, r * .05, r * .66, () => k.box(r * .42, r * .44, r * .3, { m: hole, b: r * .08 }), [0, .3, 0])); k.at(0, -r * .82, r * .68, () => k.box(r * .7, r * .12, r * .1, { m: hole, b: 0 })) }

// ---------------------------------------------------------------- Librarian: blue power armour with great bone shoulders, a tall hood of machinery with fat hoses around a bare head, a red cloth, a glowing sword and a bolt pistol
const psyker = {
  bones: { scale: .37, hip: [1.42, 4.35], a: 1.85, b: 1.9, h: .95, foot: [2.15, 1.1, -.9], waist: 4.8, neck: 3.3, headZ: .42, shoulder: [2.8, 2.75, -.05], arm: [2.2, 2.3], chest: .2, look: -.1, stride: 5.2, lift: .7 },
  thigh(k, a) { stack(k, [[-a - .1, .8, .86], [-a * .5, 1.14, 1.2], [.1, 1.1, 1.16], [.45, .8, .9, 0, true]], { m: 'main' }) },
  shin(k, b) {
    // a greave that opens like a bell, and a round plate on the knee
    stack(k, [[-b - .2, 1.36, 1.5, .02], [-b * .82, 1.36, 1.46, 0], [-b * .4, 1.16, 1.24, .02], [.05, .9, .96, .04, true]], { m: 'main', n: 12 }); stack(k, [[-b - .24, 1.42, 1.56, .02], [-b + .08, 1.44, 1.56, .02], [-b + .16, 1.38, 1.5, .02, true]], { m: 'trim', n: 12 })
    front(k, 0, .42, .78, () => { k.plate(both([[.55, -.35], [.86, .2], [.74, .95], [0, 1.4]]), .44, { m: 'main', b: .14 }); k.at(0, .4, .4, () => k.plate(oval(.42, .42, 12), .12, { m: 'trim', b: .04 })) }, -.08)
  },
  boot(k, h) {
    const p = both([[.9, -1.3], [1.16, -.7], [1.1, .5], [1.2, 1.2], [.78, 1.95]])
    k.loft([{ y: -h, p: scaled(p, 1) }, { y: -h + .28, p: scaled(p, 1.02) }], { m: 'frame' }); k.loft([{ y: -h + .26, p: scaled(p, .96) }, { y: -h + .7, p: scaled(p, .92) }, { y: .15, p: scaled(p, .74, .54, 0, -.2), hi: true }], { m: 'main' })
    k.loft([{ y: -h + .24, p: scaled(p, 1.02, .4, 0, 1.14) }, { y: -h + .68, p: scaled(p, .98, .38, 0, 1.12) }, { y: -h + .92, p: scaled(p, .74, .26, 0, .98), hi: true }], { m: 'main' })
  },
  pelvis(k) {
    k.loft([{ y: -1.05, p: rect(1.5, 1.7, .4) }, { y: -.25, p: rect(3.1, 2.4, .7) }, { y: .5, p: rect(2.9, 2.3, .7) }], { m: 'frame' })
    stack(k, [[-.12, 1.72, 1.34], [-.02, 1.8, 1.42], [.4, 1.8, 1.42], [.5, 1.7, 1.34, 0, true]], { m: 'trim', n: 16 })
    k.at(0, .2, 1.42, () => skull(k, .5, 'panel'))
    // the red cloth in front, with a gold hem, a strip of paper with a seal beside it
    drape(k, [[.0, .8, 1.5], [-1.4, .84, 1.75], [-3.2, .95, 1.95]].map(([y, w, z]) => [-1, -.35, .35, 1].map((e, i) => [e * w, y - (i % 2) * .06, z + (i % 2 ? .1 : -.06)])), { m: 'rubber', hem: 'trim' })
    for (const [x, l] of [[-1.32, 1.7], [-1.62, 1.25]]) drape(k, [[-.1, 1.32], [-l * .5, 1.62], [-l, 1.72]].map(([y, z]) => [-.17, .17].map(e => [x + e, y, z - .1])), { m: 'panel', seg: 2 }); k.at(-1.45, -.05, 1.42, () => k.lathe([[.3, 0], [.26, .14], [0, .16]], { axis: 'z', n: 10, m: 'rubber' }))
    // his book on the other hip, a pouch behind
    k.at(1.62, -.45, .95, () => { k.box(.42, 1.35, 1.1, { m: 'rubber', b: .08 }); k.at(0, 0, .06, () => k.box(.3, 1.2, 1.12, { m: 'panel', b: .02 })); k.at(.2, 0, 0, () => { k.box(.1, 1.0, .2, { m: 'trim', b: .02 }); k.box(.1, .2, .8, { m: 'trim', b: .02 }) }) }, [.06, .5, 0]); k.mirror(() => k.at(1.72, -.15, -.5, () => k.box(.6, .9, .9, { m: 'frame', b: .12 })))
  },
  torso(k) {
    k.loft([{ y: .2, p: rect(2.6, 2.2, .8) }, { y: 1.0, p: rect(2.9, 2.5, .9) }], { m: 'frame' }); k.one(() => { for (const y of [.4, .72]) k.at(0, y, 1.14, () => k.box(1.6, .16, .2, { m: 'metal', b: .04 })) })
    const p = both([[1.5, -1.7], [2.3, -1.15], [2.55, -.1], [2.2, 1.0], [1.2, 1.7], [0, 1.85]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .75, p: s(.68, .05) }, { y: 1.4, p: s(.92, .06) }, { y: 2.3, p: s(1.02, .02) }, { y: 2.95, p: s(.94) }, { y: 3.35, p: s(.72, -.05), hi: true }], { m: 'main' })
    // gold wings with a skull between them across the chest
    k.at(0, 2.25, 1.86, () => { skull(k, .44, 'trim'); k.mirror(() => { for (const [y, l, r] of [[.3, 1.6, .16], [-.02, 1.34, .02], [-.32, 1.0, -.14]]) k.at(.3, y, -.05, () => k.plate([[0, -.17], [l, -.24], [l - .22, .15], [0, .17]], .16, { m: 'trim', b: .05 }), [PI / 2, .24, r]) }) }, [-.06, 0, 0])
    // the gorget
    k.at(0, 3.05, .25, () => { k.lathe([[1.55, -.4], [1.75, -.15], [1.75, .22], [1.5, .42], [1.28, .3]], { n: 18, m: 'main', hi: [3] }); k.lathe([[1.4, .24], [0, .1]], { n: 18, m: 'frame' }) }, [.22, 0, 0])
    // hoses from the hood down to the breast
    k.mirror(() => { hose(k, [[1.42, 4.35, .55], [1.6, 3.75, 1.35], [1.45, 3.05, 1.95], [1.12, 2.62, 1.85]], .27, { m: 'metal', rib: 'frame', n: 9 }); k.at(1.42, 4.32, .5, () => ball(k, .36, { m: 'trim', n: 10, rings: 6 })); k.at(1.12, 2.62, 1.75, () => ball(k, .34, { m: 'trim', n: 10, rings: 6 })) })
  },
  back(k) {
    // the pack: a block with a ridge, and a round vent at each end of its arms
    k.at(0, 2.5, -2.1, () => {
      k.loft([{ y: -1.5, p: rect(1.7, 1.0, .25) }, { y: -.6, p: rect(2.6, 1.4, .3) }, { y: .9, p: rect(2.7, 1.4, .3) }, { y: 1.35, p: rect(2.0, .9, .25), hi: true }], { m: 'main' }); k.at(0, .1, -.72, () => k.box(1.3, 1.5, .2, { m: 'frame', b: .06 })); k.one(() => { for (const y of [-.35, .1, .55]) k.at(0, y, -.84, () => k.box(1.0, .2, .1, { m: 'metal', b: .02 })) })
      k.mirror(() => k.at(2.15, 1.95, -.1, () => { k.at(-.8, -.5, 0, () => k.box(1.6, .7, .8, { m: 'main', b: .14 }), [0, 0, .5]); k.at(.1, .1, 0, () => { ball(k, .92, { m: 'main', n: 16, rings: 8 }); k.lathe([[.5, .55], [.62, .72], [.6, .9], [.4, .92], [.36, .76], [0, .76]], { n: 12, m: 'metal', hi: [2] }) }, [-.5, 0, -.35]) }))
    })
    // the hood behind the head: ribs of steel between two blue arches, lit by his own power
    const arch = (z, w, h, y0, a, b, m) => blade(k, [[-w, y0, z + .1, a, b], [-w * 1.04, y0 + h * .5, z, a, b], [-w * .7, y0 + h * .88, z - .04, a, b], [0, y0 + h, z - .06, a, b], [w * .7, y0 + h * .88, z - .04, a, b], [w * 1.04, y0 + h * .5, z, a, b], [w, y0, z + .1, a, b]], { m, cut: CUTS.bar, ref: [0, 0, 1], seg: 3 })
    arch(.55, 1.3, 2.75, 3.25, .36, .2, 'main'); arch(-.05, 1.28, 2.7, 3.2, .26, .12, 'glow'); arch(-.5, 1.34, 2.8, 3.1, .26, .22, 'frame'); arch(-1.0, 1.2, 2.5, 3.1, .3, .2, 'main')
    k.at(0, 4.5, -.75, () => ball(k, 1.24, { m: 'frame', n: 14, rings: 8 }), [0, 0, 0], [1, 1.05, .5]); k.at(0, 6.05, .86, () => skull(k, .4, 'trim'), [-.15, 0, 0]); k.mirror(() => k.at(1.46, 4.55, .35, () => k.box(.36, 1.0, 1.0, { m: 'trim', b: .1 })))
  },
  head(k) { k.at(0, .1, .05, () => { face(k, { brow: 'frame' }); k.mirror(() => k.at(.3, 1.12, .92, () => k.box(.24, .14, .1, { m: 'glow', b: .02 }), [0, .34, 0])) }, [0, 0, 0], 1.02) },
  pad(k, s) {
    // a great shell of bone, with a red rim; on the right one a scroll with a skull
    if (s < 0) k.at(1.6, .62, 1.42, () => { k.at(0, -.05, -.06, () => k.box(1.3, 1.5, .16, { m: 'rubber', b: .05 })); k.at(0, 0, .08, () => skull(k, .46, 'trim')) }, [-.3, .85, 0])
    k.at(.5, .25, 0, () => { dome(k, 1.86, 1.5, { m: 'panel', n: 20 }); k.lathe([[1.8, -.6], [1.96, -.55], [1.92, .02], [1.8, .1]], { n: 20, m: 'panel' }); k.lathe([[1.76, -1.12], [2.06, -1.06], [2.14, -.8], [2.1, -.5], [1.9, -.42]], { n: 20, m: 'rubber', hi: [2] }); k.lathe([[0, -.4], [1.84, -.95]], { n: 20, m: 'frame' }) }, [0, 0, -.36], [.92, 1, 1.02])
  },
  upper(k, a) { stack(k, [[-a, .74, .8], [-a * .5, .96, 1.0], [.1, .86, .9]], { m: 'main' }) },
  fore(k, b) { k.lathe([[0, -.7], [.62, -.58], [.8, 0], [.62, .58], [0, .7]], { axis: 'x', n: 10, m: 'frame', soft: true }); stack(k, [[-b + .02, .84, .9], [-b * .7, 1.12, 1.18], [-b * .25, 1.04, 1.1], [-.1, .8, .84, 0, true]], { m: 'main', n: 12 }); stack(k, [[-b + .02, .92, .98], [-b + .1, .98, 1.04], [-b + .36, 1.02, 1.08], [-b + .44, .96, 1.02, 0, true]], { m: 'trim', n: 12 }) },
}
const boltPistol = k => {
  slice(k, [[-.75, .95], [2.0, .95], [2.1, .7], [2.05, .1], [-.7, .05], [-.9, .4]], .74, { m: 'frame' }); k.at(0, .98, .7, () => k.box(.4, .2, 2.0, { m: 'metal', b: .06 })); k.mirror(() => k.at(.38, .56, .6, () => k.box(.1, .3, 1.5, { m: 'trim', b: .03 })))
  k.at(0, .56, 1.9, () => k.lathe([[.3, 0], [.3, .5], [.42, .54], [.42, .95], [.3, 1.0], [.22, 1.0], [.22, .7], [0, .7]], { axis: 'z', n: 12, m: 'metal', hi: [3] })); k.at(0, -.45, 1.05, () => k.box(.46, 1.3, .66, { m: 'metal', b: .08 }), [.14, 0, 0]); k.at(0, -.4, 0, () => k.box(.46, 1.2, .56, { m: 'rubber', b: .1 }))
}
models['dow1.space-marines.librarian'] = { paint: { main: '#2c55a6', panel: '#dfd0a4', trim: '#d6a53c', frame: '#2b2e38', metal: '#a3a9b3', rubber: '#a82a22', glow: '#8ff0ff', accent: '#cf9a76', ink: '#0c0d12', glass: '#7fd8ff' }, build: (rig, u) => trooper(rig, u, psyker, {
  right: { at: [-4.6, .5, 1.7], rot: [-.12, 0, .55], draw: k => k.at(0, 0, 0, () => sword(k, [[.8, 0, .44, .2], [2.4, 0, .4, .18], [5.4, 0, .46, .16], [6.4, 0, .3, .12], [7.3, 0, .02, .03]], { edge: 'glow', w: .95 }), [0, .8, 0]), grip: { at: [0, 0, 0], pole: [-1, -.5, -.8] }, swing: .16 },
  left: { at: [2.5, 1.3, 3.0], rot: [.03, .1, 0], draw: boltPistol, grip: [0, -.2, 0], mouth: [[0, .56, 2.95]], swing: .1 } }) }

// ---------------------------------------------------------------- Harlequin: a slim dancer in a coat with long tails and a high collar, diamonds all over, a white grinning mask under a tall plume, a sword and a pistol
/** Diamonds in rows on cloth: u [from, to] along it, n rows, m around; every second row is shifted. */
const lozenges = (k, S, [a, b], n, c, m, { v = [0, PI * 2], h = .06, fill = .92 } = {}) => { const du = (b - a) / n, dv = (v[1] - v[0]) / c; for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) { const u0 = a + (i + .5) * du, v0 = v[0] + (j + (i % 2 ? .5 : 0) + .25) * dv, w = q => Math.max(.06, 1 - Math.abs(q * 2 - 1)) * fill; cover(k, S, { u: [q => u0 - du * w(q), q => u0 + du * w(q)], v: [v0 - dv * .5 * fill, v0 + dv * .5 * fill], h, m, b: .015, na: 1, nb: 4, sink: .03, worn: false }) } }
const jester = {
  ...palm('frame', .66),
  bones: { scale: .3, hip: [.72, 5.35], a: 2.45, b: 2.4, h: .85, foot: [1.6, 1.9, -1.0], waist: 5.75, neck: 3.05, headZ: .1, shoulder: [1.6, 2.5, 0], arm: [2.1, 2.1], chest: .3, look: -.25, stride: 6.4, lift: 1, toe: 2 },
  // one leg white with red diamonds, the other black with a white knee: legs are drawn left first
  thigh(k, a) { const right = k.m.determinant() < 0, S = limb([[-.4, 0, .74, .82, .86], [.5, 0, .84, .92, .94], [a, .02, .56, .62, .6]]); hide(k, S, { m: right ? 'accent' : 'rubber', n: 14, seg: 3 }); if (right) lozenges(k, S, [.35, 1.95], 4, 5, 'trim') },
  shin(k, b) {
    const right = k.m.determinant() < 0, S = limb([[-.2, .02, .56, .62, .6], [.55, -.04, .62, .6, .76], [b, 0, .4, .44, .44]]); hide(k, S, { m: right ? 'accent' : 'rubber', n: 14, seg: 3 }); if (right) lozenges(k, S, [.5, 1.2], 2, 5, 'trim')
    stack(k, [[-b - .25, .5, .56], [-1.35, .66, .74, -.02], [-1.2, .8, .9, 0], [-1.05, .76, .86, 0, true]], { m: right ? 'panel' : 'trim' })
    front(k, 0, .35, .52, () => { k.plate(both([[0, -.55], [.46, .1], [.3, .6], [0, .85]]), .24, { m: right ? 'panel' : 'glass', b: .08 }) }, -.06)
  },
  boot(k, h) { const right = k.m.determinant() < 0, p = both([[.34, -.72], [.46, -.3], [.42, .3], [.5, .8], [.26, 1.6]]); k.loft([{ y: -h, p: scaled(p, 1.05) }, { y: -h + .14, p: scaled(p, 1.06) }], { m: 'frame' }); k.loft([{ y: -h + .12, p }, { y: -h + .42, p: scaled(p, .94, .9) }, { y: .15, p: scaled(p, .9, .5, 0, -.2), hi: true }], { m: right ? 'panel' : 'trim', soft: true }); k.at(0, -h + .3, 1.5, () => taper(k, [[0, 0, -.2, .24], [0, .1, .2, .16], [0, .45, .4, .05]], { m: right ? 'panel' : 'trim', n: 8 })) },
  pelvis(k) {
    hide(k, limb([[-.5, 0, .95, .74, .74], [.2, 0, 1.14, .84, .9], [.9, 0, .9, .8, .86]]), { m: 'rubber', n: 16 })
    // a broad belt with a green stone, and a sash that hangs from it
    stack(k, [[-.1, 1.12, .92], [0, 1.2, 1.0], [.4, 1.18, .98], [.5, 1.08, .9, 0, true]], { m: 'metal', n: 16 }); k.at(0, .2, 1.0, () => { k.lathe([[.44, -.06], [.44, .1], [.34, .18], [0, .18]], { axis: 'z', n: 14, m: 'metal', hi: [1] }); k.at(0, 0, .12, () => k.lathe([[.3, 0], [.2, .14], [0, .18]], { axis: 'z', n: 12, m: 'glow', soft: true })) })
    drape(k, [[-.05, 0], [-1.6, .25], [-3.2, .1]].map(([y, z], i) => [-.36, 0, .36].map(e => [-.62 + e * (1 + i * .16), y - e * .3 * i, 1.02 + z - Math.abs(e) * .12])), { m: 'glass', hem: 'trim' })
  },
  torso(k) {
    const S = limb([[-2.95, 0, .5, .44, .44], [-2.7, 0, 1.14, .74, .74], [-2.2, 0, 1.4, .94, .92], [-1.5, .04, 1.26, .98, .9], [-.6, 0, .92, .76, .74], [.1, 0, 1.06, .84, .84]]); hide(k, S, { m: 'main', n: 18, seg: 3 })
    // the open coat: a dark vest below, broad lapels full of diamonds
    front(k, 0, 2.62, .78, () => k.plate(both([[.46, -.1], [.62, .5], [.3, 2.2]]), .22, { m: 'rubber', b: .05 }), -.08); k.one(() => { for (const y of [1.9, 1.45, 1.0]) k.at(0, y, 1.04 - (1.9 - y) * .1, () => ball(k, .12, { m: 'metal', n: 8, rings: 4 })) })
    k.mirror(() => front(k, .6, 2.72, .82, () => { const p = [[-.08, -.35], [.62, -.4], [.92, .3], [.5, .6], [-.16, 2.0], [-.34, 1.8]]; k.plate(p, .3, { m: 'trim', b: .07 }); for (const [x, z] of [[.34, .02], [.14, .56], [-.04, 1.1], [-.14, 1.56]]) k.at(x, .3, z, () => k.plate([[0, -.28], [.2, 0], [0, .28], [-.2, 0]], .05, { m: 'accent', b: .01 })) }, -.1))
    // the collar stands up behind the head and points out at both sides
    k.mirror(() => { blade(k, [[.0, 3.1, -.85, .62, .1], [.62, 3.2, -.72, .72, .12], [1.12, 3.3, -.1, .8, .12], [1.2, 3.12, .62, .5, .1], [1.0, 2.72, 1.05, .06, .05]], { m: 'main', ref: [0, 1, 0], seg: 4 }); blade(k, [[.0, 3.1, -.76, .52, .08], [.58, 3.2, -.62, .62, .1], [1.0, 3.28, -.1, .68, .1], [1.08, 3.1, .5, .4, .08]], { m: 'trim', ref: [0, 1, 0], seg: 4 }) })
  },
  back() {},
  // half a coat: from the hip round to the back, down to the calf, open in front
  tail(k) { drape(k, [[.35, 1.0, .88, 1], [-1.3, 1.85, 1.42, 1.06], [-3.0, 2.35, 1.75, 1.1], [-4.7, 2.85, 2.1, 1.12]].map(([y, w, d], i) => [.8, 1.2, 1.65, 2.2, 2.75, 3.12].map((t, j) => [Math.sin(t) * w + (j < 1 ? i * .12 : 0), y - (i === 3 ? [-.5, .1, .5, .1, .7, .2][j] : 0), Math.cos(t) * d - .15 * i])), { m: 'main', back: 'trim', hem: 'metal' }) },
  head(k) {
    // the mask: a long white face, slanted black eyes, a wide grin, red on the cheeks; behind it a tight hood
    hide(k, form([[0, .95, -1.0, .3, .3, .3], [0, 1.0, -.6, .72, .84, .7], [0, 1.0, .1, .82, 1.0, .9], [0, .95, .35, .78, .96, .9]]), { m: 'rubber', n: 14 })
    stack(k, [[-.5, .4, .42, -.05], [.4, .42, .48, 0]], { m: 'rubber' })
    k.one(() => { stack(k, [[-.32, .1, .12, .72], [-.05, .32, .36, .56], [.45, .6, .66, .34], [1.0, .78, .84, .2], [1.5, .74, .82, .12], [1.85, .46, .5, .1]], { m: 'accent', n: 16 }); blade(k, [[0, 1.3, .92, .12, .14], [0, .95, 1.12, .15, .16], [0, .62, 1.34, .12, .12], [0, .52, 1.2, .03, .04]], { m: 'accent' }) })
    k.mirror(() => {
      k.at(.36, 1.1, .92, () => k.plate([[-.24, .1], [.02, -.1], [.34, -.2], [.16, .1]], .1, { m: 'ink', b: .02 }), [PI / 2, .42, 0]); k.at(.36, 1.42, .88, () => k.box(.46, .08, .12, { m: 'trim', b: .02 }), [0, .4, .5])
      k.tube([[.02, .22, 1.0], [.26, .3, .94], [.46, .54, .76]], .07, { m: 'ink', n: 6, step: 4 }); k.at(.55, .72, .82, () => k.plate([[0, -.2], [.12, 0], [0, .2], [-.12, 0]], .06, { m: 'trim', b: .01 }), [PI / 2, .75, 0])
      k.at(.84, 1.0, -.05, () => blade(k, [[0, -.2, .1, .14, .08], [.05, .3, -.05, .16, .08], [.12, .95, -.3, .02, .03]], { m: 'accent' }))
    })
    // the plume: one stiff comb of hair from the brow over to the neck, with a pale band
    const N = 12, P = (t, r) => [-.15 - Math.sin(t) * r, 1.05 + Math.cos(t) * r], T = i => lerp(-.5, 2.1, i / N), far = t => 3.15 - Math.abs(t - .35) * .42, fan = (a, b, th, m, zig = 0) => slice(k, [...Array.from({ length: N + 1 }, (_, i) => P(T(i), a)), ...Array.from({ length: N * 2 + 1 }, (_, i) => { const t = T(N - i / 2); return P(t, b(t) - (i % 2 ? 0 : zig)) })], th, { m, b: .06 })
    fan(.7, far, .42, 'panel', .34); fan(.72, () => 1.42, .56, 'trim'); fan(1.72, () => 2.02, .5, 'accent')
    k.mirror(() => k.one(() => { for (let i = 1; i < N; i++) { const [z0, y0] = P(T(i), 2.06), [z1, y1] = P(T(i), far(T(i)) - .4); k.tube([[.2, y0, z0], [.2, y1, z1]], .045, { m: 'ink', n: 4 }) } }))
  },
  pad(k) { k.at(.1, .12, 0, () => { dome(k, .92, .7, { m: 'trim', n: 14 }); k.lathe([[.88, -.34], [1.0, -.28], [1.0, 0], [.9, .08]], { n: 14, m: 'metal', hi: [2] }) }, [0, 0, -.5]) },
  upper(k, a) { const S = limb([[-.3, 0, .5, .54, .54], [.2, 0, .62, .64, .62], [a, 0, .5, .52, .52]]); hide(k, S, { m: 'main', n: 12, seg: 3 }); lozenges(k, S, [.75, 1.85], 2, 4, 'accent') },
  fore(k, b) { hide(k, limb([[-.2, 0, .5, .54, .54], [.7, 0, .62, .62, .62], [b - .5, 0, .74, .74, .74]]), { m: 'main', n: 12 }); stack(k, [[-b + .15, .44, .46], [-b + .5, .5, .52]], { m: 'rubber' }); stack(k, [[-b + .34, .84, .84], [-b + .44, .9, .9], [-b + .8, .8, .8], [-b + .88, .74, .74, 0, true]], { m: 'trim' }) },
}
/** A pistol of the Eldar: a smooth swan's neck with a disc on top. */
const shuriken = k => {
  blade(k, [[0, .2, -.8, .2, .2], [0, .45, -.2, .32, .36], [0, .5, .9, .3, .3], [0, .45, 2.1, .2, .2], [0, .42, 3.1, .15, .14]], { m: 'accent' }); k.at(0, .78, .35, () => k.lathe([[.5, 0], [.54, .1], [.4, .22], [0, .24]], { n: 14, m: 'metal', hi: [1] })); k.at(0, .42, 3.0, () => k.lathe([[.18, 0], [.26, .1], [.26, .4], [.16, .46], [0, .4]], { axis: 'z', n: 10, m: 'metal' }))
  k.at(0, -.35, 0, () => k.box(.34, 1.1, .46, { m: 'frame', b: .1 }), [.14, 0, 0]); k.at(.0, .3, 1.3, () => ball(k, .2, { m: 'glow', n: 10, rings: 6 }), [0, 0, 0], [1.5, .8, 1.4])
}
models['dow1.eldar.harlequin'] = { paint: { main: '#2a9db0', panel: '#d93a86', trim: '#c9282c', frame: '#23242e', metal: '#d9ae48', rubber: '#2b2b3a', glow: '#4cf08a', accent: '#f2eddc', ink: '#0d0c12', glass: '#f0c53c' }, build: (rig, u) => trooper(rig, u, jester, {
  right: { at: [-4.2, 2.6, .2], rot: [-.35, .2, .75], draw: k => k.at(0, 0, 0, () => sword(k, [[.8, .1, .3, .14], [2.2, .25, .32, .13], [4.4, .1, .4, .12], [5.8, -.25, .26, .1], [6.8, -.7, .02, .03]], { w: .62, l: 1.1, m: 'accent', edge: 'metal', guard: 'metal' }), [0, .7, 0]), grip: { at: [0, 0, 0], pole: [-1, -.6, -.6] }, swing: .1 },
  left: { at: [2.2, 2.1, 3.4], rot: [-.06, .12, 0], draw: shuriken, grip: [0, -.2, 0], mouth: [[0, .42, 3.5]], swing: .1 } }) }

// ---------------------------------------------------------------- Kroot Carnivore: a lean yellow-green hunter with the beak of a bird, a mane of dark quills, clawed feet, and a rifle longer than he is tall with a hooked blade at both ends
const kroot = {
  ...palm('main', .8),
  bones: { scale: .33, hip: [.95, 5.5], a: 2.55, b: 2.75, h: 1.0, foot: [1.9, 1.7, -1.3], waist: 5.85, neck: 2.5, headZ: 1.15, shoulder: [1.8, 2.35, .25], arm: [2.4, 2.5], chest: .34, bow: .3, look: -.3, stride: 6.6, lift: 1, toe: 2.6 },
  thigh(k, a) { hide(k, limb([[-.5, 0, .8, .9, .9], [.4, .05, .98, 1.1, 1.05], [1.4, .02, .72, .84, .8], [a, 0, .54, .62, .58]]), { m: 'main', n: 12 }) },
  shin(k, b) {
    k.at(0, .05, .25, () => ball(k, .66, { m: 'main', n: 12, rings: 7 }), [0, 0, 0], [1, 1.15, .95]); hide(k, limb([[-.1, 0, .5, .6, .6], [.8, -.12, .56, .56, .82], [1.7, -.04, .4, .42, .5], [b, 0, .42, .46, .44]]), { m: 'main', n: 12 })
    // rags round the ankle, a spur on the calf
    for (const [y, w] of [[-b + .75, .56], [-b + .4, .58], [-b + .05, .56]]) k.at(0, y, 0, () => stack(k, [[-.15, w, w * 1.05], [.16, w * .96, w]], { m: 'panel', n: 10 }), [.12, 0, .1]); taper(k, [[0, -.7, -.6, .2], [0, -.55, -1.1, .13], [0, -.2, -1.5, .015]], { m: 'trim', n: 6 })
  },
  boot(k, h) {
    hide(k, form([[0, .25, -.15, .42, .4, .4], [0, -.35, 0, .52, .46, .5], [0, -h + .34, .55, .66, .34, .32]]), { m: 'main', n: 12 })
    for (const [t, l] of [[-.5, 1.5], [0, 1.8], [.5, 1.5], [PI - .2, .9]]) k.at(Math.sin(t) * .25, -h, .2, () => { taper(k, [[0, .42, 0, .36], [0, .5, l * .5, .3], [0, .26, l, .24]], { m: 'main', n: 8 }); taper(k, [[0, .3, l - .1, .2], [0, .28, l + .45, .13], [0, .03, l + .85, .015]], { m: 'frame', n: 6 }) }, [0, t, 0])
  },
  pelvis(k) {
    hide(k, limb([[-.6, 0, 1.0, .74, .74], [.2, 0, 1.22, .9, .92], [1.0, 0, .9, .8, .84]]), { m: 'main', n: 14 }); stack(k, [[-.15, 1.2, .96], [-.05, 1.28, 1.04], [.28, 1.26, 1.02], [.36, 1.18, .95, 0, true]], { m: 'panel', n: 14 })
    drape(k, [[0, .95], [-1.4, 1.25], [-2.7, 1.2]].map(([y, z], i) => [-.55, 0, .55].map((e, j) => [e, y - (i === 2 ? [.4, 0, .6][j] : 0), z - Math.abs(e) * .15])), { m: 'panel' }); drape(k, [[0, -.95], [-1.3, -1.25], [-2.4, -1.4]].map(([y, z], i) => [-.6, 0, .6].map((e, j) => [e, y - (i === 2 ? [.1, .5, 0][j] : 0), z])), { m: 'panel' })
    k.at(-1.3, -.35, .35, () => { k.box(.7, 1.0, 1.05, { m: 'panel', b: .16 }); k.at(-.1, .3, 0, () => k.box(.62, .44, 1.12, { m: 'rubber', b: .1 })) }, [0, -.3, 0]); k.at(1.3, -.3, .3, () => k.box(.55, .9, .7, { m: 'rubber', b: .12 }), [0, .3, 0])
  },
  torso(k) {
    const S = limb([[-2.9, .25, .56, .56, .56], [-2.6, .12, 1.3, .84, .9], [-1.9, .06, 1.55, 1.12, 1.1], [-1.1, .04, 1.2, .98, .94], [-.3, 0, .84, .74, .74], [.3, 0, .92, .78, .78]]); hide(k, S, { m: 'main', n: 16, seg: 3 })
    // wraps of leather round the ribs, a strap with a bone plate
    for (const u of [1.75, 2.25, 2.75, 3.25]) cover(k, S, { u: [u, u + .36], v: [0, PI * 2 - .001], h: .1, m: 'panel', b: .03, na: 1, nb: 16, sink: .05 })
    cover(k, S, { u: [.75, 1.05], v: [-2.2, 2.2], h: .16, m: 'rubber', b: .04, na: 1, nb: 14 }); on(k, S, 1.4, .3, .1, () => k.plate([[-.42, -.5], [.4, -.42], [.5, .3], [0, .62], [-.5, .3]], .16, { m: 'trim', b: .05 })); k.tube([[-1.35, 2.75, .35], [-.5, 1.9, 1.25], [.6, .9, 1.1], [1.0, .3, .5]], .16, { m: 'rubber', n: 6 })
    // the neck reaches forward
    hide(k, form([[0, 2.4, .1, .82, .7, .7], [0, 2.95, .75, .62, .6, .6], [0, 3.2, 1.3, .6, .6, .6]]), { m: 'main', n: 12 })
  },
  back(k) { k.at(.2, 1.4, -1.35, () => { k.box(1.5, 1.7, .7, { m: 'panel', b: .18 }); k.at(0, .95, -.05, () => k.lathe([[0, -1.1], [.32, -1.05], [.36, 0], [.32, 1.05], [0, 1.1]], { axis: 'x', n: 10, m: 'rubber' })) }) },
  head(k) {
    k.at(0, .75, .1, () => {
      // the skull runs into a deep hooked beak; the lower beak is short
      const S = form([[0, .1, -1.15, .4, .4, .5], [0, .35, -.5, .8, .74, .8], [0, .3, .4, .84, .74, .74], [0, .12, 1.05, .64, .7, .56], [0, -.1, 1.6, .46, .58, .46], [0, -.48, 2.05, .22, .38, .28], [0, -.92, 2.12, .03, .06, .05]], [1, 0, 0]); hide(k, S, { m: 'main', n: 14, seg: 4 })
      cover(k, S, { u: [q => 3.0 + .5 * Math.abs(q - .5), 5.75], v: [q => -1.55 + .1 * q, q => 1.55 - .1 * q], h: .08, m: 'accent', b: .03, na: 6, nb: 8, worn: false })
      hide(k, form([[0, -.55, .3, .58, .3, .4], [0, -.7, 1.1, .44, .22, .3], [0, -.75, 1.75, .2, .14, .2], [0, -.72, 1.95, .03, .04, .04]]), { m: 'accent', n: 10 })
      k.mirror(() => { k.at(.66, .4, .84, () => { k.lathe([[.38, -.1], [.38, .1], [.26, .16]], { axis: 'z', n: 12, m: 'ink' }); k.at(0, 0, .06, () => ball(k, .27, { m: 'glow', n: 10, rings: 6 })); k.at(.0, .0, .28, () => k.box(.09, .3, .1, { m: 'ink', b: .02 })) }, [0, .85, 0]); blade(k, [[.26, .95, 1.2, .16, .14], [.74, .9, .85, .2, .16], [1.0, .7, .2, .1, .1]], { m: 'main', ref: [0, 1, 0] }) })
      // the mane: rows of quills that stand up and sweep back
      for (const [x, z, y, l, dx] of [[0, .35, 1.02, 2.0, 0], [.28, .1, .98, 2.3, .22], [-.28, .1, .98, 2.3, -.22], [0, -.25, 1.05, 2.8, 0], [.45, -.35, .8, 2.7, .42], [-.45, -.35, .8, 2.7, -.42], [.16, -.7, .82, 3.0, .16], [-.16, -.7, .82, 3.0, -.16], [.6, -.6, .4, 2.6, .7], [-.6, -.6, .4, 2.6, -.7], [.3, -1.0, .35, 2.8, .36], [-.3, -1.0, .35, 2.8, -.36]]) taper(k, [[x, y - .3, z, .15], [x + dx * .5, y + l * .3, z - l * .36, .17], [x + dx * 1.1, y + l * .38, z - l * .8, .13], [x + dx * 1.6, y + l * .26, z - l * 1.15, .015]], { m: 'frame', n: 6, seg: 2 })
    }, [.1, 0, 0], 1.12)
  },
  pad(k, s) { if (s < 0) k.at(.2, .15, 0, () => { dome(k, .98, .66, { m: 'trim', n: 12 }); k.lathe([[.9, -.4], [1.04, -.34], [1.04, 0], [.94, .06]], { n: 12, m: 'panel', hi: [2] }); taper(k, [[.3, .5, .2, .2], [.6, 1.0, .3, .12], [.95, 1.3, .3, .015]], { m: 'trim', n: 6 }) }, [0, 0, -.5]) },
  upper(k, a) { hide(k, limb([[-.4, 0, .62, .68, .68], [.3, 0, .76, .8, .76], [1.2, 0, .58, .64, .6], [a, 0, .5, .54, .52]]), { m: 'main', n: 12 }) },
  fore(k, b) { hide(k, limb([[-.2, 0, .52, .56, .56], [.6, 0, .64, .66, .66], [b, 0, .42, .44, .44]]), { m: 'main', n: 12 }); for (const y of [-b + .35, -b + .75]) k.at(0, y, 0, () => stack(k, [[-.16, .58, .6], [.17, .6, .62]], { m: 'panel', n: 10 }), [.1, 0, .12]); for (const y of [-.5, -1.0]) taper(k, [[0, y, -.5, .16], [0, y + .1, -.95, .1], [0, y + .4, -1.3, .012]], { m: 'trim', n: 5 }) },
}
/** The long rifle: a wooden stock with an axe blade behind, a block of steel, a barrel in rags, a sickle under the muzzle. */
const longRifle = k => {
  slice(k, [[-.4, .24], [-.3, -.32], [-2.6, -.3], [-3.9, -.1], [-3.9, .32], [-2.6, .2]], .42, { m: 'panel' }); blade(k, [[0, 1.0, -4.5, .04, .06], [0, .55, -4.05, .3, .14], [0, -.2, -3.95, .42, .16], [0, -1.1, -4.15, .36, .14], [0, -2.0, -4.6, .03, .05]], { m: 'metal', ref: [0, 0, 1] })
  slice(k, [[-.6, .42], [2.2, .46], [2.5, .2], [2.4, -.34], [-.5, -.38], [-.8, 0]], .64, { m: 'metal' }); k.at(0, .52, .8, () => k.box(.34, .2, 1.8, { m: 'rubber', b: .05 })); k.at(0, -.5, 1.4, () => k.box(.42, .6, .8, { m: 'rubber', b: .08 })); k.at(-.34, .05, .9, () => k.box(.08, .3, 1.4, { m: 'ink', b: 0 }))
  k.at(0, .06, 2.3, () => k.rod(.2, 5.0, { m: 'metal' })); k.at(0, .06, 3.2, () => k.lathe([[.22, 0], [.34, .1], [.32, .6], [.37, .7], [.33, 1.3], [.38, 1.4], [.33, 2.0], [.22, 2.1]], { axis: 'z', n: 10, m: 'panel' }))
  k.at(0, .06, 6.2, () => k.box(.62, .68, 1.7, { m: 'metal', b: .12 })); k.at(0, .06, 7.0, () => k.lathe([[.26, 0], [.26, .4], [.18, .44], [.16, .2], [0, .2]], { axis: 'z', n: 10, m: 'ink' }))
  blade(k, [[0, -.1, 5.6, .34, .16], [0, -.5, 6.5, .44, .16], [0, -1.3, 7.2, .42, .15], [0, -2.4, 7.4, .3, .12], [0, -3.5, 7.0, .02, .03]], { m: 'trim', up: [1, 0, 0] }); k.tube([[.1, -.3, 5.4], [.2, -1.1, 5.2], [.1, -1.6, 5.35]], .1, { m: 'panel', n: 5 })
}
models['dow1.tau.kroot-carnivores'] = { paint: { main: '#98a63c', panel: '#7d4e2e', trim: '#d9cfa2', frame: '#263a2e', metal: '#8a918e', rubber: '#3d2c22', glow: '#ffc72e', accent: '#c9bb63', ink: '#0e0f0b', glass: '#b0522c' }, build: (rig, u) => trooper(rig, u, kroot, { two: { at: [-1.5, .35, 2.0], rot: [.1, .3, .12], draw: longRifle, grip: [0, -.15, -.7], grip2: [0, -.1, 2.7], mouth: [[0, .06, 7.4]] } }) }

// ---------------------------------------------------------------- Living Saint: a woman in dark armour edged with gold who hangs in the air on great white wings, a golden ring of rays behind her white hair, a red skirt in the wind and a burning sword
const saint = {
  bones: { scale: .34, hip: [.82, 5.3], a: 2.35, b: 2.3, h: .95, foot: [1.1, .4, -.4], waist: 5.6, neck: 2.95, headZ: .12, shoulder: [1.85, 2.5, 0], arm: [2.05, 2.05], chest: .16, look: -.2, fly: true, float: 2.6, stride: 6, lift: .7, toe: 2 },
  thigh(k, a) { hide(k, limb([[-.4, 0, .82, .9, .9], [.5, 0, .92, 1.0, .98], [a, .02, .62, .7, .68]]), { m: 'main', n: 14 }); front(k, 0, -.55, .86, () => k.plate(both([[0, -.5], [.5, -.2], [.42, .9], [0, 1.3]]), .2, { m: 'trim', b: .07 }), .1) },
  shin(k, b) {
    hide(k, limb([[-.2, .02, .66, .74, .7], [.5, -.02, .8, .82, .92], [b, 0, .52, .58, .56]]), { m: 'main', n: 14 }); stack(k, [[-b, .62, .7], [-b + .1, .68, .76], [-b + .3, .66, .74], [-b + .38, .6, .68, 0, true]], { m: 'trim' })
    front(k, 0, .4, .6, () => { k.plate(both([[0, -.62], [.62, .0], [.5, .7], [0, 1.25]]), .36, { m: 'trim', b: .12 }); k.at(0, .34, .12, () => k.plate(oval(.24, .3, 10), .12, { m: 'main', b: .04 })) }, -.1)
  },
  boot(k, h) { const p = both([[.42, -.75], [.54, -.35], [.5, .3], [.52, .8], [.18, 1.55]]); k.loft([{ y: -h, p: scaled(p, .9) }, { y: -h + .2, p }, { y: -h + .5, p: scaled(p, .94) }, { y: .15, p: scaled(p, .9, .52, 0, -.2), hi: true }], { m: 'main', soft: true }); k.loft([{ y: -h + .1, p: scaled(p, 1.04, .42, 0, .92) }, { y: -h + .42, p: scaled(p, 1.0, .4, 0, .9) }, { y: -h + .56, p: scaled(p, .7, .28, 0, .78), hi: true }], { m: 'trim' }) },
  pelvis(k) {
    hide(k, limb([[-.6, 0, 1.0, .8, .8], [.2, 0, 1.24, .98, 1.0], [1.0, 0, .9, .8, .86]]), { m: 'main', n: 16 }); stack(k, [[-.1, 1.24, 1.0], [0, 1.32, 1.08], [.34, 1.3, 1.06], [.42, 1.22, 1.0, 0, true]], { m: 'trim', n: 16 }); k.at(0, .1, 1.05, () => skull(k, .36, 'accent'))
    // the cloth in front, narrow and long
    drape(k, [[-.1, 1.1, .5], [-1.6, 1.45, .55], [-3.4, 1.25, .7], [-5.0, .5, .85]].map(([y, z, w], i) => [-1, 0, 1].map(e => [e * w * .8 - i * .06, y, z + (i % 2 ? .1 : -.04) * e])), { m: 'panel', back: 'accent', hem: 'trim' })
  },
  torso(k) {
    hide(k, limb([[-2.9, 0, .5, .46, .46], [-2.65, 0, 1.2, .78, .78], [-2.1, .06, 1.5, 1.1, 1.0], [-1.6, .08, 1.42, 1.16, .96], [-.8, 0, 1.0, .86, .8], [0, 0, 1.08, .88, .88], [.3, 0, 1.2, .96, .98]]), { m: 'main', n: 18, seg: 3 })
    // the breastplate with a gold edge, and red laces down the waist
    k.mirror(() => k.at(.56, 1.85, .72, () => ball(k, .66, { m: 'main', n: 14, rings: 8 }), [0, 0, 0], [1, .95, .9])); front(k, 0, 1.35, .98, () => { k.plate(both([[.5, -.1], [.42, .7], [.62, 1.4], [0, 1.7]]), .2, { m: 'panel', b: .06 }); for (const z of [.15, .55, .95]) k.at(0, .2, z, () => k.box(.6, .08, .12, { m: 'trim', b: .02 })) }, .02)
    k.mirror(() => k.tube([[.0, 2.3, 1.18], [.55, 1.18, 1.28], [1.15, 1.35, .95], [1.42, 2.0, .5]], .1, { m: 'trim', n: 6 })); k.at(0, 2.42, 1.02, () => k.plate(both([[0, -.44], [.3, 0], [0, .55]]), .16, { m: 'trim', b: .05 }), [PI / 2 - .2, 0, 0])
    k.lathe([[.98, 2.55], [1.08, 2.7], [.86, 3.15], [.7, 3.2], [.62, 3.0]], { n: 16, m: 'main', hi: [2] }); k.lathe([[.86, 3.08], [.94, 3.16], [.84, 3.28], [.68, 3.24]], { n: 16, m: 'trim' })
  },
  back(k) {
    // the halo: a ring with rays, long and short
    k.at(0, 4.35, -1.05, () => { k.lathe([[1.55, -.08], [1.62, .1], [1.95, .1], [2.02, -.08], [1.55, -.08]], { axis: 'z', n: 28, m: 'glow', hi: [1] }); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, l = i % 2 ? 1.0 : 1.75; k.at(Math.sin(a) * 1.9, Math.cos(a) * 1.9, 0, () => blade(k, [[0, 0, 0, .2, .1], [0, l * .5, 0, .16, .08], [0, l, 0, .02, .02]], { m: 'glow', seg: 2, ref: [1, 0, 0] }), [0, 0, -a]) } }, [-.08, 0, 0])
    // the wings: a gold arm that rises and bends out, short feathers on it, long ones behind them that turn from down to up and out
    k.mirror(() => k.at(0, 1.8, -1.35, () => k.at(0, -1.8, .95, () => {
      const A = [[.5, 1.8, -.95], [1.6, 3.3, -1.5], [2.9, 5.0, -1.8], [4.6, 6.2, -1.9], [6.4, 7.6, -1.8]], at = form(A.map(p => [...p, .3, .3, .3]))
      const row = (n, m, long, from, to, a0, a1, w, dz) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), u = lerp(from, to, t), [x, y, z] = at.at(u), f = lerp(a0, a1, t ** .8), l = long(t), c = Math.cos(f), s = Math.sin(f), d = dz - i * .035; blade(k, [[x, y, z + d, w * .7, .09], [x + c * l * .4, y + s * l * .4, z + d - .1, w, .1], [x + c * l * .8, y + s * l * .8, z + d - .3, w * .85, .08], [x + c * l, y + s * l, z + d - .5, .05, .03]], { m, seg: 2, ref: [-s, c, 0] }) } }
      row(12, 'accent', t => 2.6 + Math.sin(t * PI * .62) * 2.6, .3, 4, -1.55, .72, .5, -.22); row(9, 'metal', t => 1.7 + Math.sin(t * PI * .7) * 1.0, .4, 3.8, -1.4, .62, .46, .12)
      blade(k, A.map(([x, y, z], i) => [x, y, z + .3, [.34, .4, .42, .34, .06][i], [.3, .32, .32, .26, .05][i]]), { m: 'trim', cut: CUTS.lens, ref: [.7, -.7, 0], seg: 4 }); k.at(2.95, 5.1, -1.45, () => ball(k, .42, { m: 'trim', n: 12, rings: 6 }))
    }), [-.36, 0, 0]))
  },
  // the skirt streams back at both sides, red outside and white inside
  tail(k) { drape(k, [[.1, 1.1, .9, 0], [-1.7, 1.75, 1.25, -.3], [-3.6, 2.35, 1.55, -.9], [-5.3, 2.8, 1.7, -1.8]].map(([y, w, d, b], i) => [.75, 1.25, 1.8, 2.4, 3.1].map((t, j) => [Math.sin(t) * w, y + (i === 3 ? [.9, .1, -.5, .1, -.4][j] : 0), Math.cos(t) * d + b + (i * .12) * (j % 2 ? 1 : -1)])), { m: 'panel', back: 'accent', hem: 'trim' }) },
  head(k) {
    face(k, { skin: 'glass', brow: 'metal', fine: true })
    // white hair that falls to the shoulders, in locks from a parting
    stack(k, [[-.35, .7, .3, -.62], [.1, .86, .5, -.5], [.9, .92, .8, -.24], [1.5, .92, .96, -.12], [1.95, .78, .86, -.06], [2.15, .5, .56, -.06, true]], { m: 'metal', n: 16 });     k.mirror(() => { taper(k, [[.06, 2.12, .55, .16, .22], [.36, 1.86, .82, .2, .26], [.68, 1.4, .72, .17, .26], [.84, .8, .5, .1, .2]], { m: 'metal', ref: [1, 0, 0] }); taper(k, [[.42, 1.9, .5, .16, .2], [.78, 1.5, .55, .19, .32], [.9, .8, .3, .2, .4], [.98, .0, .15, .22, .4], [1.0, -.8, .2, .14, .26], [.86, -1.3, .4, .02, .04]], { m: 'metal', ref: [1, 0, 0] }) })
  },
  pad(k) { k.at(.25, .12, 0, () => { dome(k, 1.06, .92, { m: 'main', n: 16 }); k.lathe([[.98, -.5], [1.16, -.44], [1.18, -.12], [1.04, .02]], { n: 16, m: 'trim', hi: [2] }); k.lathe([[0, -.2], [1.0, -.48]], { n: 16, m: 'frame' }) }, [0, 0, -.4]) },
  upper(k, a) { hide(k, limb([[-.3, 0, .54, .6, .6], [.4, 0, .68, .72, .7], [a, 0, .54, .58, .58]]), { m: 'accent', n: 12 }) },
  fore(k, b) { hide(k, limb([[-.2, 0, .52, .58, .56], [.6, 0, .74, .76, .74], [b, 0, .5, .54, .54]]), { m: 'main', n: 12 }); stack(k, [[-b + .1, .6, .64], [-b + .2, .68, .72], [-b + .42, .68, .72], [-b + .5, .6, .64, 0, true]], { m: 'trim' }); front(k, 0, .3, .56, () => k.plate(both([[0, -.4], [.36, .1], [.26, .8], [0, 1.0]]), .22, { m: 'trim', b: .07 })) },
  ...palm('frame', .72),
  fist(k) { k.at(0, -.05, .15, () => { k.box(.36, .95, .9, { m: 'frame', b: .12 }); for (const [y, l] of [[-.36, .72], [-.12, .9], [.12, .92], [.36, .78]]) k.at(-.05, y, .4 + l / 2, () => k.box(.24, .2, l, { m: 'frame', b: .06 }), [y * -.35, -.12, 0]); k.at(-.1, .5, .15, () => k.box(.24, .24, .75, { m: 'frame', b: .07 }), [-.7, 0, 0]) }) },
}
/** Her sword, all in flames. */
const ardent = k => {
  sword(k, [[.8, 0, .4, .16], [2.0, 0, .36, .15], [5.4, 0, .4, .14], [6.4, 0, .26, .1], [7.2, 0, .02, .03]], { w: 1.05, m: 'metal', l: 1.3 })
  for (const s of [1, -1]) for (const [y, l, o] of [[1.0, 2.7, .3], [2.7, 3.0, .15], [4.6, 2.9, .3]]) { const tongue = (a, b, c, m) => blade(k, [[0, y, s * .2, .3 * a, c], [0, y + l * .3 * b, s * (.55 + o * .5), .46 * a, c], [0, y + l * .62 * b, s * (.42 + o), .3 * a, c * .8], [0, y + l * b, s * (.95 + o), .02, .02]], { m, ref: [0, 0, 1], seg: 2 }); tongue(1.25, 1, .12, 'rubber'); tongue(.72, .72, .2, 'glow') }
}
models['dow1.sisters-of-battle.living-saint'] = { paint: { main: '#4b4e5c', panel: '#b3221f', trim: '#dba83a', frame: '#2a2b33', metal: '#d8dae0', rubber: '#ff8420', glow: '#ffcf55', accent: '#f6f1e2', ink: '#120e10', glass: '#efc3a0' }, build: (rig, u) => { const t = trooper(rig, u, saint, {
  right: { at: [-3.8, .35, .9], rot: [0, -.55, 1.72], draw: k => k.at(0, 0, 0, () => ardent(k), [0, PI / 2 - .35, 0], [1, 1.12, 1.2]), grip: { at: [0, 0, 0], pole: [-1, -.6, -.6] }, mouth: [[0, 7, 0]], swing: .1 },
  left: { at: [3.6, .5, 1.6], rot: [-.35, .75, -.9], swing: .1 } }); rig.sockets = {}; return { tur: t.tur } } }

// ---------------------------------------------------------------- Bloodthirster: a red daemon as tall as a house, the head of a beast with great horns, black and brass armour, hooves, wide dark bat wings, a two-bladed axe and a whip
/** The skin of a bat's wing between two fingers that start at W: it hangs in and bellows back. */
const web = (k, W, A, B, { m = 'panel', sag = .24, puff = .7, th = .1 } = {}) => {
  const N = 6, M = 6, P = (i, j) => { const s = j / M, t = i / N, q = Math.sin(PI * s), f = t * (1 - sag * q * t); return [0, 1, 2].map(a => W[a] + (lerp(A[a], B[a], s) - W[a]) * f - (a === 2 ? puff * q * t : 0)) }
  const V = (i, j) => { const n = unit(cross(sub(P(Math.max(.5, i), Math.min(M, j + .4)), P(Math.max(.5, i), Math.max(0, j - .4))), sub(P(Math.min(N, i + .4), j), P(Math.max(0, i - .4), j)))); return n[2] < 0 ? n.map(x => -x) : n }
  for (const e of [1, -1]) { k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], R = C.map(c => { const v = V(...c); return P(...c).map((x, a) => x + v[a] * e * th / 2) }), Q = C.map(c => V(...c).map(x => x * e)), n = cross(sub(R[2], R[0]), sub(R[3], R[1])); if (n[0] * Q[2][0] + n[1] * Q[2][1] + n[2] * Q[2][2] < 0) { R.reverse(); Q.reverse() } k.quad(...R, Q) } }
}
const daemon = {
  bones: { scale: .8, hip: [1.5, 5.75], a: 2.7, b: 2.6, h: 1.9, foot: [2.9, 1.7, -2.0], waist: 6.2, neck: 3.2, headZ: 1.45, shoulder: [2.95, 2.95, .1], arm: [2.8, 2.8], chest: .2, bow: .2, look: -.25, stride: 6.6, lift: .9, toe: 2.4 },
  thigh(k, a) { hide(k, limb([[-.7, 0, 1.3, 1.4, 1.4], [.4, .1, 1.55, 1.7, 1.6], [1.6, .1, 1.15, 1.3, 1.2], [a, 0, .85, .95, .9]]), { m: 'main', n: 14 }); front(k, .35, -.35, 1.45, () => k.plate(both([[.5, -.7], [.95, .1], [.7, 1.2], [0, 1.9]]), .36, { m: 'frame', b: .12 }), .12) },
  shin(k, b) {
    hide(k, limb([[-.2, 0, .85, .95, .95], [.8, -.15, 1.0, .95, 1.25], [b, 0, .72, .78, .8]]), { m: 'main', n: 14 })
    // black greaves with a brass edge and a spike on the knee
    stack(k, [[-b - .1, .95, 1.02], [-b * .6, 1.16, 1.22, -.04], [-b * .28, 1.18, 1.26, -.06, true]], { m: 'frame', n: 10, soft: false }); stack(k, [[-b * .32, 1.2, 1.3, -.06], [-b * .26, 1.3, 1.38, -.06], [-b * .16, 1.28, 1.36, -.06], [-b * .1, 1.18, 1.26, -.06, true]], { m: 'trim', n: 10, soft: false }); taper(k, [[0, .1, .8, .5], [0, .35, 1.5, .32], [0, .85, 2.0, .02]], { m: 'trim', n: 8 })
  },
  boot(k, h) {
    // a long instep from the raised heel, a tuft of fur, a cloven hoof
    hide(k, form([[0, .4, -.2, .72, .7, .7], [0, -.3, -.25, .8, .75, .7], [0, -h * .55, .3, .74, .7, .6], [0, -h + .55, .85, .8, .6, .5]]), { m: 'main', n: 12 }); for (let i = 0; i < 7; i++) { const a = (i - 3) * .62; k.at(Math.sin(a) * .62, -h + .95, .75 + Math.cos(a) * .3, () => taper(k, [[0, .35, 0, .26], [0, -.1, .3, .2], [0, -.5, .42, .02]], { m: 'frame', n: 5, seg: 2 }), [0, a, 0]) }
    k.mirror(() => k.loft([{ y: -h, p: [[.06, -.1], [1.0, .0], [1.08, 1.1], [.6, 2.1], [.08, 1.9]] }, { y: -h + .4, p: [[.06, 0], [.92, .1], [.96, 1.0], [.5, 1.8], [.08, 1.65]] }, { y: -h + .95, p: [[.06, .2], [.7, .3], [.7, .8], [.36, 1.2], [.08, 1.2]], hi: true }], { m: 'rubber' }))
  },
  pelvis(k) {
    hide(k, limb([[-.8, 0, 1.5, 1.15, 1.15], [.1, 0, 1.85, 1.4, 1.4], [1.1, 0, 1.3, 1.2, 1.2]]), { m: 'main', n: 16 }); stack(k, [[-.35, 1.86, 1.42], [-.22, 1.98, 1.54], [.3, 1.94, 1.5], [.42, 1.82, 1.4, 0, true]], { m: 'trim', n: 16 }); k.at(0, -.05, 1.7, () => skull(k, .68, 'accent'))
    // plates and a black cloth below the belt
    drape(k, [[-.2, 1.3, .7], [-1.7, 1.75, .8], [-3.4, 1.65, .75]].map(([y, z, w], i) => [-1, 0, 1].map((e, j) => [e * w, y - (i === 2 ? [0, .8, .2][j] : 0), z - Math.abs(e) * .12])), { m: 'panel', hem: 'trim', th: .18 }); k.mirror(() => { for (const [t, l] of [[.72, 1.7], [1.35, 1.5]]) k.at(Math.sin(t) * 1.75, -.1, Math.cos(t) * 1.4, () => front(k, 0, 0, 0, () => { k.plate(both([[.62, -.1], [.74, .7], [.4, l], [0, l + .4]]), .24, { m: 'frame', b: .1 }); k.at(0, .2, l * .55, () => k.plate(oval(.24, .24, 8), .14, { m: 'trim', b: .04 })) }, -.28), [0, t, 0]) })
  },
  torso(k) {
    // a chest like a barrel, black and brass over it, bare red shoulders
    const S = limb([[-3.6, -.1, 1.0, .9, .9], [-3.1, -.1, 2.5, 1.5, 1.5], [-2.2, .1, 2.75, 1.85, 1.7], [-1.2, .1, 2.1, 1.6, 1.45], [-.3, 0, 1.5, 1.25, 1.2], [.4, 0, 1.55, 1.3, 1.25]]); hide(k, S, { m: 'main', n: 18, seg: 3 })
    for (const s of [1, -1]) { cover(k, S, { u: [q => 1.25 + .25 * q, q => 2.85 - .5 * q], v: [s * .06, s * 1.15], h: .26, m: 'frame', bulge: .2, na: 4, nb: 5 }); cover(k, S, { u: [q => 2.85 - .5 * q, q => 3.1 - .5 * q], v: [s * .04, s * 1.18], h: .32, m: 'trim', na: 1, nb: 5 }); cover(k, S, { u: [q => 1.08 + .25 * q, q => 1.3 + .25 * q], v: [s * .04, s * 1.18], h: .32, m: 'trim', na: 1, nb: 5 }) }
    for (const [u, w] of [[3.25, .75], [3.75, .66], [4.25, .6]]) cover(k, S, { u: [u, u + .36], v: [-w, w], h: .18, m: 'frame', b: .05, na: 1, nb: 5 }); k.at(0, 2.0, 2.05, () => skull(k, .62, 'trim'), [-.1, 0, 0])
    hide(k, form([[0, 2.5, -.1, 1.55, 1.1, 1.1], [0, 3.1, .8, 1.15, 1.0, 1.0], [0, 3.2, 1.6, .95, .9, .9]]), { m: 'main', n: 14 }); k.at(0, 2.95, .55, () => { k.lathe([[1.2, -.24], [1.36, -.2], [1.36, .2], [1.2, .24]], { n: 14, m: 'trim', hi: [2] }); k.around(7, i => k.at(0, 0, 1.3, () => taper(k, [[0, 0, -.1, .2], [0, .05, .45, .02]], { m: 'metal', n: 6, seg: 2 })), .2) }, [.85, 0, 0])
  },
  back(k) {
    // black hair down the neck, and the wings
    for (const [x, y, z, l] of [[0, 3.6, .2, 1.6], [.4, 3.3, -.2, 1.5], [-.4, 3.3, -.2, 1.5], [0, 2.9, -.9, 1.5], [.45, 2.4, -1.3, 1.3], [-.45, 2.4, -1.3, 1.3]]) taper(k, [[x, y - .3, z, .42], [x * 1.3, y + .2, z - l * .5, .34], [x * 1.7, y - .1, z - l * 1.1, .02]], { m: 'rubber', n: 6, seg: 2 })
    k.mirror(() => k.at(0, 2.2, -1.1, () => k.at(0, -2.2, 1.1, () => {
      const R = [1.2, 2.2, -1.1], E = [3.1, 3.4, -2.6], W = [3.7, 6.4, -2.7], T = [[5.6, 11.4, -2.6], [9.4, 10.0, -2.2], [10.6, 6.0, -1.9], [8.9, 1.7, -1.8]], F = [1.0, -1.6, -3.0]
      taper(k, [[...R, .8], [...E, .66], [3.7, 5.0, -2.75, .5], [...W, .46]], { m: 'main', n: 10 }); k.at(...W, () => { ball(k, .6, { m: 'main', n: 12, rings: 6 }); taper(k, [[0, .3, 0, .34], [-.35, 1.1, .3, .24], [-.2, 1.9, .8, .02]], { m: 'rubber', n: 7 }) })
      T.forEach((t, i) => { const d = sub(t, W), n = unit([-d[1], d[0], 0]), c = .07 * Math.hypot(...d) * (i < 3 ? 1 : .4), at = (f, o) => W.map((x, a) => x + d[a] * f + n[a] * c * o); taper(k, [[...at(0, 0), .36], [...at(.35, 1), .3], [...at(.7, .8), .22], [...at(1, 0), .15]], { m: 'main', n: 8 }); taper(k, [[...at(.96, .08), .18], [...at(1.07, -.2), .14], [...at(1.17, -.9), .015]], { m: 'rubber', n: 6 }); if (i) web(k, W, at(.99, 0), W.map((x, a) => x + (T[i - 1][a] - x) * .99)); if (i < 3) k.at(...at(.52, 1), () => ball(k, .32, { m: 'main', n: 9, rings: 5 })) })
      web(k, W, F, W.map((x, a) => x + (T[3][a] - x) * .99), { sag: .3 }); web(k, E, F, W, { sag: .0, puff: .1 })
    }), [-.42, 0, 0]))
  },
  head(k) {
    k.at(0, .5, .1, () => {
      // the face of a bull and a hound: a long snout, a mouth full of teeth, burning eyes
      const S = form([[0, .5, -1.0, .8, .9, .8], [0, .6, -.2, 1.15, 1.0, .9], [0, .35, .8, .98, .85, .5], [0, .0, 1.7, .74, .62, .3], [0, -.1, 2.3, .62, .48, .28], [0, -.1, 2.55, .4, .3, .2]]); hide(k, S, { m: 'main', n: 14, seg: 4 })
      const J = form([[0, -.7, .0, .9, .3, .5], [0, -1.15, 1.0, .72, .24, .4], [0, -1.2, 1.9, .5, .2, .36], [0, -1.05, 2.25, .3, .14, .24]]); hide(k, J, { m: 'main', n: 12, seg: 3 }); hide(k, form([[0, -.4, .3, .74, .5, .4], [0, -.6, 1.7, .5, .4, .4]]), { m: 'ink', n: 10 })
      k.mirror(() => {
        for (const [x, y, z, l] of [[.62, -.25, 1.3, .55], [.56, -.3, 1.75, .8], [.42, -.35, 2.2, .6]]) taper(k, [[x, y + .15, z, .16], [x * 1.05, y - l * .5, z + .08, .11], [x, y - l, z, .012]], { m: 'accent', n: 6 }); for (const [x, z, l] of [[.6, 1.1, .6], [.46, 1.6, .5], [.34, 2.05, .85]]) taper(k, [[x, -1.0, z, .15], [x * 1.1, -1.0 + l * .5, z + .05, .1], [x, -1.0 + l, z, .012]], { m: 'accent', n: 6 })
        k.at(.74, .74, 1.3, () => ball(k, .27, { m: 'glow', n: 10, rings: 6 }), [0, 0, 0], [1.1, .85, 1]); blade(k, [[.14, .85, 1.62, .26, .24], [.66, 1.05, 1.3, .3, .26], [1.1, 1.35, .6, .2, .18]], { m: 'rubber', ref: [0, 1, 0] }); k.at(.26, .28, 2.42, () => ball(k, .13, { m: 'ink', n: 8, rings: 4 }))
        // the horns: out from the temples, then up, with rings; a small pair below them
        const H = [[.8, 1.0, -.1, .52], [1.9, 1.35, -.2, .48], [2.75, 2.2, -.1, .38], [2.85, 3.4, .15, .24], [2.3, 4.5, .45, .02]]; taper(k, H, { m: 'accent', n: 10, seg: 4 }); const at = form(H.map(([x, y, z, r]) => [x, y, z, r, r, r]), [0, 0, 1]); for (const u of [.5, 1.1]) hide(k, at, { m: 'trim', a: u, b: u + .3, d: .09, n: 10, seg: 6 })
        taper(k, [[.9, .1, -.1, .26], [1.6, -.2, .2, .2], [1.9, -.1, .8, .02]], { m: 'accent', n: 7 })
      })
      // a brass crest on the brow
      k.at(0, 1.35, .72, () => { k.plate(both([[0, -.9], [.4, -.2], [.62, .7], [0, .4]]), .3, { m: 'trim', b: .08 }) }, [.5, 0, 0])
    }, [-.12, 0, 0], 1.12)
  },
  pad(k, s) { k.at(.45, .3, 0, () => { dome(k, 1.75, 1.2, { m: s < 0 ? 'frame' : 'main', n: 14 }); if (s < 0) { k.lathe([[1.62, -.7], [1.88, -.62], [1.88, -.1], [1.7, .06]], { n: 14, m: 'trim', hi: [2] }); for (const [x, y, z] of [[.4, 1.0, .3], [1.1, .7, .5], [1.0, .75, -.7], [.1, .9, -.9]]) k.at(x, y, z, () => taper(k, [[0, -.2, 0, .3], [x * .4, .5, z * .2, .18], [x * .8, 1.2, z * .4, .015]], { m: 'metal', n: 7 })) } }, [0, 0, -.42]) },
  upper(k, a) { hide(k, limb([[-.4, 0, 1.0, 1.1, 1.1], [.6, .1, 1.2, 1.35, 1.2], [1.8, 0, .9, 1.0, .95], [a, 0, .78, .86, .86]]), { m: 'main', n: 14 }) },
  fore(k, b) { hide(k, limb([[-.3, 0, .82, .9, .9], [.7, 0, 1.08, 1.1, 1.1], [b, 0, .66, .7, .7]]), { m: 'main', n: 14 }); stack(k, [[-b + .15, .9, .94], [-b + .3, 1.02, 1.06], [-b + 1.2, 1.12, 1.16], [-b + 1.35, 1.0, 1.04, 0, true]], { m: 'trim', n: 12 }); for (const t of [.3, 1.57, 2.8]) k.at(Math.sin(t) * 1.0, -b + .75, Math.cos(t) * 1.0, () => taper(k, [[0, 0, -.1, .24], [0, .15, .4, .15], [0, .4, .75, .015]], { m: 'metal', n: 6 }), [0, t, 0]) },
  ...palm('main', 1.05),
}
/** The axe, along Y: a handle of bone and leather, a skull of brass between two bent blades. */
const hellAxe = k => {
  k.lathe([[0, -3.4], [.34, -3.3], [.3, -2.8], [.27, 5.4], [0, 5.5]], { n: 8, m: 'accent' }); k.lathe([[0, -4.0], [.3, -3.7], [.46, -3.35], [.3, -3.1]], { n: 8, m: 'trim' }); for (const y of [-2.2, -1.2, 1.4, 2.4]) k.lathe([[.28, y - .3], [.42, y - .2], [.42, y + .2], [.28, y + .3]], { n: 8, m: 'rubber' })
  k.at(0, 4.7, 0, () => {
    k.box(.8, 1.7, 1.3, { m: 'trim', b: .16 })
    for (const s of [1, -1]) k.at(0, 0, 0, () => { slice(k, [[.5, .6], [1.5, 1.0], [2.0, 2.3], [2.5, 1.7], [2.95, .6], [2.95, -.7], [2.4, -1.9], [1.7, -2.7], [1.5, -1.2], [.5, -.6]], .46, { m: 'metal', b: .16 }); slice(k, [[1.5, .6], [2.0, .9], [2.2, 0], [1.9, -1.0], [1.5, -.7]], .56, { m: 'frame', b: .06 }) }, [0, s > 0 ? 0 : PI, 0])
    for (const s of [1, -1]) k.at(s * .4, .1, 0, () => skull(k, .52, 'accent'), [0, s * PI / 2, 0]); taper(k, [[0, .7, 0, .4], [0, 1.6, 0, .28], [0, 2.7, 0, .015]], { m: 'metal', n: 6, ref: [1, 0, 0] })
  })
}
/** The whip: a grip along Y, and a line of barbed links in a long curve. */
const lash = k => {
  k.lathe([[0, -1.2], [.3, -1.1], [.26, .9], [.4, 1.0], [.36, 1.3], [0, 1.4]], { n: 8, m: 'trim' }); const P = [[0, 1.2, 0], [.6, 3.2, 1.0], [1.6, 3.8, 3.0], [2.2, 2.2, 5.0], [2.0, -.6, 5.8], [1.2, -3.2, 5.0], [.6, -4.6, 3.6], [1.2, -5.2, 2.2]]
  const S = form(P.map(([x, y, z], i) => { const r = .26 - i * .016; return [x, y, z, r, r, r] })); hide(k, S, { m: 'rubber', n: 8, seg: 5 }); for (let i = 0; i < 13; i++) { const u = .5 + i * .5; hide(k, S, { m: 'metal', a: u, b: u + .16, d: .09, n: 8, seg: 8 }); on(k, S, u + .08, i * 2.2, .02, () => taper(k, [[0, 0, 0, .16], [0, .55, .1, .01]], { m: 'metal', n: 5, seg: 1 })) }
  k.at(...P[7], () => { ball(k, .5, { m: 'trim', n: 10, rings: 6 }); for (const [a, b] of [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) k.at(0, 0, 0, () => taper(k, [[0, 0, .3, .2], [0, 0, 1.0, .01]], { m: 'metal', n: 5, seg: 1 }), [a, b, 0]) })
}
models['dow1.chaos.bloodthirster'] = { paint: { main: '#c22e22', panel: '#3f4a5e', trim: '#d09a3c', frame: '#35333c', metal: '#b3b6bd', rubber: '#25222a', glow: '#ffc63a', accent: '#ecdfba', ink: '#140a0a', glass: '#ff7a2c' }, build: (rig, u) => { const t = trooper(rig, u, daemon, {
  right: { at: [-6.0, 1.7, 1.2], rot: [-.1, -.1, .85], draw: k => k.at(0, 0, 0, () => hellAxe(k), [0, .75, 0]), grip: { at: [0, 0, 0], pole: [-1, -.7, -.5] }, mouth: [[0, 5, 1]], swing: .12 },
  left: { at: [4.7, .6, 2.7], rot: [.3, .1, -.3], draw: lash, grip: { at: [0, 0, 0], pole: [1, -.6, -.6] }, swing: .1 } }); rig.sockets = {}; return { tur: t.tur } } }

// ---------------------------------------------------------------- Squiggoth: a green beast like a mountain, a great jaw full of teeth with four tusks, shoulders under grey and red plates, and an iron fort on its back with a fat lightning gun
const ivory = (k, pts, o = {}) => taper(k, pts, { m: 'accent', n: 10, seg: 4, ...o })
/** A plate of iron with bolts in its corners, lying down: w by l. */
const plank = (k, w, l, m = 'main', h = .22) => { k.plate(rect(w, l, Math.min(w, l) * .08), h, { m, b: .07 }); k.bolts([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [x * (w / 2 - .26), h, z * (l / 2 - .26)]), .13) }
/** A pointed iron stud with four faces. */
const stud = (k, r, h, m = 'metal') => k.loft([{ y: -.05, p: rect(r * 2, r * 2) }, { y: h * .15, p: rect(r * 1.9, r * 1.9) }, { y: h, p: rect(.05, .05) }], { m })
/** A row of checks along X, n wide and two high, facing +Z. */
const checks = (k, w, h, n) => { k.box(w, h, .16, { m: 'accent', b: .03 }); k.one(() => { for (let i = 0; i < n; i++) k.at(-w / 2 + (i + .5) * w / n, (i % 2 ? 1 : -1) * h * .235, .06, () => k.box(w / n, h * .47, .12, { m: 'ink', b: 0 })) }) }
const pillar = {
  thigh(k, a) { hide(k, limb([[-1.2, 0, 1.5, 1.7, 1.8], [.2, .1, 1.75, 2.0, 2.0], [a, 0, 1.4, 1.5, 1.5]]), { m: 'panel', n: 14, seg: 3 }) },
  shin(k, b) { const S = limb([[-.5, 0, 1.25, 1.35, 1.35], [.4, 0, 1.42, 1.5, 1.5], [b, .05, 1.4, 1.55, 1.45], [b + .4, .05, 1.5, 1.7, 1.5]]); hide(k, S, { m: 'panel', n: 14, seg: 3 }); k.one(() => { for (const y of [.1, .7]) k.tube([-.9, -.45, 0, .45, .9].map(x => [x * 1.3, -y - .1 * Math.cos(x * 3), 1.52 - x * x * .75]), .07, { m: 'ink', n: 4, step: 3 }) }) },
  foot(k, h) { k.loft([{ y: -h, p: oval(1.85, 1.95, 14) }, { y: -h + .5, p: oval(1.85, 1.95, 14) }, { y: .15, p: oval(1.5, 1.6, 14) }], { m: 'panel', soft: true }); for (const t of [-.72, 0, .72]) k.at(Math.sin(t) * 1.45, -h, Math.cos(t) * 1.5, () => k.loft([{ y: 0, p: both([[.52, -.3], [.46, .4], [.16, .75]]) }, { y: .5, p: both([[.48, -.3], [.38, .25], [.1, .45]]) }, { y: .95, p: both([[.26, -.3], [.2, -.05], [.05, .05]]), hi: true }], { m: 'accent' }), [0, t, 0]) },
}
models['dow1.orks.squiggoth'] = { paint: { main: '#8f8c86', panel: '#6c8044', trim: '#b8281e', frame: '#3d3834', metal: '#b9b5ab', rubber: '#8e2636', glow: '#8fe8ff', accent: '#efe4bf', ink: '#110e0c', glass: '#dc9a34' }, build(rig) {
  const L = (s, z, bend, at, dz) => ({ s, hip: [s * 2.75, 5.0, z], foot: [s * 3.25, z + dz], a: 2.4, b: 2.1, h: .95, bend, yaw: 0, at, make: pillar })
  const root = walk(rig, 'soviet', { stride: 6, duty: .64, lift: .9, bob: .14, sway: .1, rams: false, legs: [L(1, 3.5, -1, 0, .9), L(-1, 3.5, -1, .5, -.5), L(1, -4.0, 1, .5, -.5), L(-1, -4.0, 1, 0, .6)] })
  rig.add('body', root, k => {
    const B = form([[0, 5.6, -6.9, 1.2, .9, 1.0], [0, 5.9, -5.8, 2.7, 1.9, 2.1], [0, 6.0, -3.4, 3.7, 2.3, 2.7], [0, 5.9, -.2, 3.9, 2.4, 2.9], [0, 6.1, 3.0, 4.0, 2.7, 2.7], [0, 5.9, 5.0, 3.1, 2.3, 2.3], [0, 5.4, 6.4, 2.3, 1.7, 1.8]]); hide(k, B, { m: 'panel', n: 20, seg: 4 })
    taper(k, [[0, 5.9, -6.6, .8], [0, 5.0, -7.9, .55], [.3, 3.8, -8.7, .32], [.5, 3.2, -9.3, .06]], { m: 'panel', n: 9 })
    // iron over the shoulders: bands that lap over each other, grey and red, with spikes
    for (const [u, w, m, h, v] of [[4.55, .95, 'main', .34, 1.75], [3.75, 1.0, 'trim', .46, 1.85], [2.95, 1.0, 'main', .34, 1.95]]) for (const s of [1, -1]) { cover(k, B, { u: [u, u + w], v: [s * .04, s * v * .52], h, m, bulge: .06, na: 2, nb: 5 }); cover(k, B, { u: [u + .04, u + w - .04], v: [s * v * .54, s * v], h: h + .08, m: m === 'trim' ? 'main' : 'trim', bulge: .06, na: 2, nb: 5 }); for (const q of [.3, .75]) on(k, B, u + w * .5, s * v * q, h + .06, () => stud(k, .32, .75)) }
    // aprons of plates at its sides and over the haunches
    for (const s of [1, -1]) for (const [u, a, b, m] of [[2.0, 1.15, 1.72, 'main'], [1.1, 1.15, 1.72, 'trim'], [1.55, 1.76, 2.15, 'main'], [.55, .9, 1.5, 'main']]) { cover(k, B, { u: [u, u + .82], v: [s * a, s * b], h: .3, m, bulge: .05, na: 3, nb: 3 }); on(k, B, u + .41, s * (a + b) / 2, .34, () => stud(k, .3, .6)) }
    // straps under the belly
    for (const u of [1.35, 2.6]) for (const s of [1, -1]) cover(k, B, { u: [u, u + .3], v: [s * 1.6, s * (PI - .01)], h: .14, m: 'frame', na: 1, nb: 8 })
  })
  // the head hangs low in front
  rig.add('front', rig.node(root, [0, 5.0, 5.6], [.06, 0, 0]), k => {
    const H = form([[0, .5, -.6, 2.0, 1.6, 1.6], [0, .6, .8, 2.5, 1.7, 1.4], [0, .5, 2.3, 2.4, 1.45, .8], [0, .3, 3.6, 2.0, 1.1, .5], [0, .1, 4.5, 1.5, .8, .4], [0, 0, 4.9, .9, .5, .3]]), J = form([[0, -1.0, -.4, 2.0, .7, 1.0], [0, -1.7, .9, 2.35, .5, .9], [0, -2.2, 2.6, 2.4, .4, .8], [0, -2.1, 4.3, 2.1, .4, .75], [0, -1.9, 5.3, 1.4, .36, .6], [0, -1.8, 5.7, .7, .2, .3]])
    hide(k, H, { m: 'panel', n: 18, seg: 4 }); hide(k, J, { m: 'panel', n: 18, seg: 3 })
    // the mouth: red inside, a tongue, rows of teeth
    hide(k, form([[0, -.6, -.2, 1.8, 1.1, 1.0], [0, -.9, 1.6, 2.0, 1.2, 1.0], [0, -1.0, 3.4, 1.7, 1.0, 1.0], [0, -1.1, 4.4, 1.2, .7, .7]]), { m: 'rubber', n: 14 }); hide(k, form([[0, -1.5, 1.2, .9, .3, .3], [0, -1.35, 3.2, .95, .3, .3], [.1, -1.3, 4.8, .8, .26, .26], [.2, -1.75, 5.9, .5, .2, .2]]), { m: 'trim', n: 10 })
    k.mirror(() => {
      for (const [x, z, l] of [[2.05, 1.2, 1.0], [2.15, 2.1, 1.3], [2.05, 3.0, 1.1], [1.8, 3.9, 1.35], [1.3, 4.7, 1.1], [.55, 5.15, 1.0]]) taper(k, [[x, -1.85, z, .32], [x * .98, -1.85 + l * .55, z + .05, .22], [x * .92, -1.85 + l, z, .015]], { m: 'accent', n: 7 })
      for (const [x, z, l] of [[2.0, 1.6, .9], [1.95, 2.6, 1.1], [1.75, 3.5, .9], [1.25, 4.3, 1.0], [.5, 4.7, .8]]) taper(k, [[x, -.05, z, .3], [x, -.05 - l * .55, z + .05, .2], [x * .95, -.05 - l, z, .015]], { m: 'accent', n: 7 })
      // small mean eyes under heavy brows, holes of a snout
      blade(k, [[.5, 1.95, 3.3, .4, .3], [1.5, 1.95, 2.75, .5, .4], [2.4, 1.6, 1.8, .36, .3], [2.6, 1.1, .9, .1, .1]], { m: 'panel', ref: [0, 1, 0], seg: 3 }); k.at(.55, .55, 4.55, () => ball(k, .22, { m: 'ink', n: 8, rings: 4 }))
      // four tusks: horns that rise from the snout, and longer ones from the corners of the jaw
      ivory(k, [[1.5, 1.3, 3.3, .62], [2.0, 2.2, 4.0, .5], [2.2, 3.3, 4.3, .34], [2.0, 4.3, 4.0, .03]]); ivory(k, [[2.2, -1.9, 2.8, .66], [3.4, -2.1, 3.7, .6], [4.1, -1.6, 5.1, .44], [4.0, -.6, 6.2, .26], [3.6, .2, 6.7, .03]])
      const R = (x, y, z, r, rot) => k.at(x, y, z, () => k.lathe([[r, -.2], [r + .1, -.14], [r + .1, .14], [r, .2]], { n: 12, m: 'main' }), rot); R(2.55, -1.95, 3.0, .64, [0, 0, 1.3])
      taper(k, [[2.2, .9, .3, .6], [3.2, 1.3, -.2, .4], [3.9, 1.1, -.9, .04]], { m: 'panel', n: 8 })
    })
    for (const v of [1.12, -1.12]) on(k, H, 2.45, v, 0, () => { k.lathe([[.66, -.1], [.62, .1], [.44, .2]], { n: 12, m: 'frame' }); k.at(0, .1, 0, () => ball(k, .46, { m: 'glass', n: 12, rings: 6 }), [0, 0, 0], [1, .8, 1]); k.at(0, .36, .16, () => ball(k, .2, { m: 'ink', n: 8, rings: 4 })) })
    // a plate of iron on its brow, a band around the jaw
    cover(k, H, { u: [q => .9 + .5 * Math.abs(q - .5), q => 2.75 - 1.2 * Math.abs(q - .5)], v: [-.72, .72], h: .26, m: 'main', bulge: .06 }); on(k, H, 1.6, 0, .3, () => stud(k, .4, .9)); cover(k, J, { u: [3.1, 3.9], v: [1.9, 4.38], h: .28, m: 'trim', na: 2, nb: 10 }); for (const v of [2.5, PI, 3.78]) on(k, J, 3.5, v, .3, () => stud(k, .26, .5))
  })
  // the fort: a floor over the back, sloping walls of iron plates, a high tower behind
  rig.add('body', root, k => {
    const W = (y, x, zf, zb, c = .4) => ({ y, p: [[-x + c, zb], [x - c, zb], [x, zb + c], [x, zf - c], [x - c, zf], [-x + c, zf], [-x, zf - c], [-x, zb + c]] })
    k.loft([W(8.0, 2.6, 2.4, -5.6), W(8.5, 3.0, 2.8, -6.0), W(8.75, 3.1, 2.9, -6.1)], { m: 'frame' }); k.loft([W(8.7, 2.85, 2.6, -5.8), W(10.9, 3.35, 3.1, -6.3), { ...W(11.05, 3.25, 3.0, -6.2), hi: true }], { m: 'main' }); k.at(0, 11.0, -1.6, () => k.plate(rect(5.5, 8.0, .4), .12, { m: 'ink', b: 0 }))
    k.loft([W(11.0, 2.6, -2.4, -6.0), W(13.0, 2.9, -2.2, -6.3), { ...W(13.15, 2.8, -2.3, -6.2), hi: true }], { m: 'main' }); k.at(0, 13.1, -4.25, () => k.plate(rect(4.6, 2.9, .3), .12, { m: 'ink', b: 0 }))
    // plates bolted on the walls, some red; checks round the floor; spikes at the corners
    k.mirror(() => {
      const side = (x, y, z, fn) => k.at(x, y, z, fn, [0, PI / 2, 0]), lie = (w, l, m) => k.at(0, 0, 0, () => plank(k, w, l, m), [PI / 2 - .22, 0, 0])
      side(3.08, 9.75, 1.35, () => lie(2.3, 1.7, 'trim')); side(3.08, 9.7, -1.0, () => lie(2.0, 1.9, 'main')); side(3.08, 9.8, -3.3, () => lie(2.2, 1.7, 'trim')); side(3.08, 9.7, -5.2, () => lie(1.3, 1.8, 'main')); side(2.72, 12.0, -3.2, () => lie(1.5, 1.4, 'main')); side(2.72, 12.0, -5.0, () => lie(1.6, 1.5, 'trim'))
      for (const [y, x, z] of [[9.75, 3.3, 1.35], [9.8, 3.3, -3.3], [12, 2.95, -5.0]]) k.at(x, y, z, () => stud(k, .42, .9), [0, 0, -PI / 2 + .2])
      side(3.12, 8.55, -1.6, () => checks(k, 8.0, .62, 12))
      for (const [x, y, z, a] of [[3.3, 10.4, 3.0, .7], [3.3, 10.4, -6.2, 2.4], [2.8, 12.6, -6.2, 2.4], [2.8, 12.6, -2.3, .8]]) k.at(x, y, z, () => taper(k, [[0, 0, -.2, .42], [0, .2, .8, .28], [0, .5, 1.7, .02]], { m: 'metal', n: 7 }), [0, a, 0])
      // jagged edges on the wall, slits to shoot through, chains to the collar
      for (const [z, h] of [[2.2, .9], [.9, .7], [-.5, 1.0], [-1.7, .75]]) k.at(3.15, 11.0, z, () => slice(k, [[-.5, -.2], [.5, -.2], [.44, h], [0, h + .25], [-.44, h - .1]], .3, { m: z === .9 || z === -1.7 ? 'trim' : 'main' }))
      for (const [z, h] of [[-3.0, .8], [-4.2, 1.0], [-5.4, .8]]) k.at(2.75, 13.1, z, () => slice(k, [[-.48, -.2], [.48, -.2], [.4, h], [-.05, h + .2], [-.44, h - .1]], .3, { m: z === -4.2 ? 'trim' : 'main' }))
      k.at(1.6, 9.8, 2.95, () => { k.at(0, 0, 0, () => plank(k, 1.7, 1.6, 'trim'), [PI / 2 - .22, 0, 0]) }); k.at(1.8, 12.1, -2.28, () => k.box(1.0, .34, .3, { m: 'ink', b: .02 }))
      k.tube([[2.7, 10.6, 2.9], [3.0, 9.2, 4.2], [2.9, 8.0, 5.0]], .16, { m: 'frame', n: 6 })
    })
    k.at(0, 8.55, 2.92, () => checks(k, 5.0, .62, 8)); k.at(0, 9.8, 2.95, () => { k.box(1.2, 1.4, .3, { m: 'frame', b: .06 }) })
  })
  // the lightning gun on the front of the fort: a fat barrel in copper rings with a cage of prongs around a ball of light
  const tur = rig.node(root, [0, 11.1, .9])
  rig.add('turret', tur, k => { k.lathe([[1.7, 0], [1.7, .3], [1.5, .44], [0, .44]], { n: 18, m: 'frame', hi: [1] }); k.mirror(() => k.at(1.15, .3, 0, () => { slice(k, [[-1.1, 0], [1.0, 0], [.6, 1.7], [-.5, 1.9]], .4, { m: 'main' }); k.at(.24, 1.25, 0, () => k.lathe([[.44, 0], [.44, .14], [.3, .24], [0, .24]], { axis: 'x', n: 12, m: 'metal' })) })) })
  const gun = rig.add('main', rig.node(tur, [0, 1.75, 0], [-.2, 0, 0]), k => {
    k.at(0, .1, -1.6, () => { k.box(1.7, 1.8, 1.9, { m: 'trim', b: .2 }); k.mirror(() => k.at(.95, .1, 0, () => k.lathe([[0, -.7], [.42, -.7], [.5, -.55], [.5, .55], [.42, .7], [0, .7]], { axis: 'z', n: 12, m: 'metal', hi: [1, 3] }))); k.at(0, 1.05, -.1, () => k.lathe([[.5, 0], [.5, .3], [.34, .4], [.34, .6], [0, .9]], { n: 12, m: 'glow' })) })
    k.moving('recoil', [0, 0, 0], () => {
      k.lathe([[0, -.7], [.95, -.7], [1.0, -.5], [.95, 1.6], [.82, 1.7], [.82, 4.6], [.98, 4.7], [.98, 5.2], [.7, 5.3], [0, 5.2]], { axis: 'z', n: 16, m: 'main', hi: [2, 6] }); for (const z of [2.0, 2.65, 3.3, 3.95]) k.lathe([[.8, z - .1], [1.1, z], [1.16, z + .18], [1.1, z + .36], [.8, z + .46]], { axis: 'z', n: 16, m: 'glass' })
      for (let i = 0; i < 4; i++) k.at(0, 0, 5.1, () => taper(k, [[0, .78, -.1, .24], [0, 1.15, .7, .2], [0, 1.0, 1.5, .15], [0, .5, 2.1, .03]], { m: 'metal', n: 7 }), [0, 0, i * PI / 2 + PI / 4]); k.at(0, 0, 6.0, () => ball(k, .62, { m: 'glow', n: 14, rings: 8 }))
      k.tube([[.9, .2, -1.0], [1.35, .7, .3], [1.2, .6, 1.6], [.8, .3, 2.0]], .17, { m: 'frame', n: 6 })
    })
  })
  rig.main = { ...gun, mouth: [[0, 0, 7.1]] }
  // two heavy guns side by side on the tower
  const top = rig.node(root, [0, 13.2, -3.7])
  rig.second = { ...rig.add('secondary', top, k => { k.lathe([[.5, 0], [.4, .8], [.6, .9], [.6, 1.1], [0, 1.1]], { n: 12, m: 'frame' }); k.at(0, 1.4, 0, () => k.moving('recoil', [0, 0, 0], () => { k.box(1.7, .7, 1.7, { m: 'trim', b: .14 }); k.mirror(() => k.at(.45, .02, .7, () => { k.lathe([[.26, 0], [.26, 1.9], [.38, 1.96], [.38, 2.5], [.24, 2.56], [.24, 2.3], [0, 2.3]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); k.one(() => { for (const z of [.6, 1.0, 1.4]) k.at(0, .24, z, () => k.box(.16, .08, .22, { m: 'ink', b: 0 })) }) })); k.at(1.1, -.05, -.1, () => k.box(.6, .9, 1.0, { m: 'main', b: .1 })) })) }), mouth: [[.45, 1.42, 3.3], [-.45, 1.42, 3.3]] }
  rig.sockets = {}
  return { tur }
} }
