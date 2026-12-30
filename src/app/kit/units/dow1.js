// Units of Warhammer 40,000: Dawn of War.
import { both } from '../shape.js'
import { blade, inlay, skin } from '../forms.js'
import { afloat } from '../air.js'
import { form, hide, cover, on, taper } from '../beasts.js'

export const models = {}
const PI = Math.PI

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
