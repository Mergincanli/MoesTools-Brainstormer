// Command & Conquer: Tiberian Dawn. GDI in sand and gold, Nod in pale grey with red.
import { rect, both, scaled } from '../shape.js'
import { dome, fin, hull, sec, skin, lerp } from '../forms.js'
import { afloat, spinner, tracks, trooper, tyre, wheels } from '../frames.js'
import { cover, form, hide, taper } from '../beasts.js'
import { MAN, band, block, boot, cloth, face, front, hose, palm, slice, spots, stack } from './ra2.js'

export const models = {}
const PI = Math.PI
/** A soft body given from its front to its back. */
const along = st => form([...st].reverse())
const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0))
/** A flat patch of paint on a roof: corners [x, z] at height y. */
const patch = (k, y, p, m, h = .07) => k.at(0, y, 0, () => k.plate(p, h, { m, b: 0 }))

// ---------------------------------------------------------------- Orca: a golden drop with a huge dark window, a turbine as wide as its body at each side, and a long tail that ends in a ring with two upright fins
models['cnc-td.gdi.orca'] = { paint: { main: '#d3ab4c', frame: '#4b4a48', trim: '#8f7434', panel: '#b88f3a', metal: '#6b737c', rubber: '#2c2e33', glow: '#fff3c4', accent: '#e9cf8a', ink: '#121316', glass: '#7f9db4' }, build(rig) {
  const root = afloat(rig, 6.0, .22, 1.0)
  rig.add('body', root, k => {
    // the body: a drop in front, high shoulders, then the long boom
    const S = along([[0, -1.0, 5.7, .5, .2, .35, 2.4], [0, -.85, 4.9, 1.25, .3, .75, 2.5], [0, -.5, 3.1, 1.66, .5, 1.15, 2.5], [0, -.05, 1.0, 1.7, 1.0, 1.35, 2.5], [0, .25, -.9, 1.5, 1.6, 1.3, 2.5], [0, .6, -2.8, .98, 1.15, .95, 2.4], [0, 1.0, -5.0, .62, .68, .6, 2.4], [0, 1.3, -7.0, .42, .42, .42, 2.3]])
    hide(k, S, { m: 'main', n: 22, seg: 4 })
    for (const u of [2.7, 1.9, .9]) band(k, S, u, .035, 'panel', .05)
    // the window: from the tip of the nose to the shoulders, in a dark frame that forks at the back
    const C = along([[0, -.8, 5.5, .5, .2, .2, 2.2], [0, -.45, 4.7, 1.06, .74, .3, 2.2], [0, .1, 3.2, 1.4, 1.36, .5, 2.2], [0, .75, 1.5, 1.32, 1.5, .7, 2.2], [0, 1.3, .1, 1.0, 1.02, .7, 2.2], [0, 1.6, -.75, .5, .4, .5, 2.2]])
    hide(k, C, { m: 'glass', n: 20, seg: 4 })
    for (const s of [1, -1]) { cover(k, C, { u: [.05, 4.98], v: [s * 1.3, s * 1.75], h: .13, m: 'frame', na: 14, nb: 1 }); cover(k, C, { u: [.25, 2.9], v: [q => s * (.02 + .7 * (1 - q)), q => s * (.24 + .7 * (1 - q))], h: .09, m: 'frame', na: 8, nb: 1 }) }
    cover(k, C, { u: [4.4, 5], v: [-1.5, 1.5], h: .1, m: 'frame', na: 2, nb: 8 }); cover(k, C, { u: [2.7, 4.6], v: [-.11, .11], h: .09, m: 'frame', na: 6, nb: 1 })
    // the round cap on its back
    k.at(0, 1.98, -1.55, () => k.lathe([[.55, -.4], [.72, -.1], [1.0, .02], [1.0, .26], [.84, .4], [.4, .48], [0, .48]], { n: 18, m: 'main', hi: [3] }), [-.16, 0, 0], [.9, 1, 1.15])
    // the chin: a lip in gold, and a dark ball with eyes and two short tubes under it
    skin(k, [[[-1.1, -1.35, 4.3], [1.1, -1.35, 4.3], [1.15, -.95, 4.3], [-1.15, -.95, 4.3]], [[-1.0, -1.45, 5.2], [1.0, -1.45, 5.2], [1.05, -1.0, 5.3], [-1.05, -1.0, 5.3]], [[-.6, -1.35, 5.95], [.6, -1.35, 5.95], [.6, -1.05, 6.0], [-.6, -1.05, 6.0]]], { m: 'panel', hi: [2] })
    k.at(0, -1.75, 4.75, () => { k.box(1.15, .62, 1.1, { m: 'rubber', b: .16 }); k.mirror(() => k.at(.3, -.04, .45, () => { k.lathe([[.24, 0], [.24, .3], [.16, .34], [0, .3]], { axis: 'z', n: 10, m: 'metal' }) })); k.at(0, .1, .62, () => k.lathe([[.15, 0], [.12, .1], [0, .12]], { axis: 'z', n: 8, m: 'glow' })) })
    // the stub wings: thick slabs low at the front
    k.mirror(() => { skin(k, [[[1.2, -1.25, 1.5], [1.2, -1.25, 4.0], [1.2, -.45, 3.8], [1.2, -.45, 1.7]], [[3.5, -1.55, 1.9], [3.5, -1.55, 3.7], [3.5, -1.05, 3.55], [3.5, -1.05, 2.05]]], { m: 'main', hi: [2] }); k.at(2.5, -.76, 2.75, () => k.lathe([[.34, 0], [.34, .08], [.26, .12], [0, .12]], { n: 12, m: 'panel', hi: [1] }), [0, 0, -.2]) })
    // the tail: a ring with a fan in it, bars to both sides, and a fin that stands on the end of each
    k.at(0, 1.35, -7.9, () => {
      k.lathe([[.72, -.42], [1.02, -.42], [1.16, -.2], [1.16, .24], [1.02, .42], [.78, .42], [.72, .1], [.72, -.42]], { n: 20, m: 'main', hi: [3] }); k.lathe([[.74, -.1], [0, -.1]], { n: 16, m: 'ink' }); k.lathe([[.26, -.1], [.26, .16], [.14, .28], [0, .28]], { n: 10, m: 'metal' })
      k.one(() => k.around(8, () => k.at(0, .04, .46, () => k.box(.2, .06, .52, { m: 'metal', b: 0 }), [0, 0, .5])))
      k.mirror(() => {
        skin(k, [[[1.0, -.16, -.5], [1.0, -.16, .42], [1.0, .16, .38], [1.0, .16, -.46]], [[3.05, -.1, -.5], [3.05, -.1, .1], [3.05, .12, .06], [3.05, .12, -.46]]], { m: 'main', hi: [2] })
        k.at(3.15, .1, -.2, () => slice(k, [[.42, -.75], [.62, -.1], [.3, .5], [-.1, 2.1], [-.62, 2.15], [-.6, .3], [-.42, -.8]], .32, { m: 'main', b: .08 }), [0, 0, -.1])
      })
    }, [.08, 0, 0])
    // what holds the turbines
    k.mirror(() => k.at(1.9, .95, -.7, () => k.box(1.2, .6, 1.3, { m: 'frame', b: .14 }), [0, 0, -.06]))
  })
  // the turbines: short wide drums, open on top, with a fan sunk into them
  for (const s of [1, -1]) {
    const at = [s * 3.95, 1.0, -.7], rot = [.1, 0, s * -.1]
    rig.add('drive', root, k => k.at(...at, () => {
      k.lathe([[1.25, -1.05], [1.55, -1.05], [1.74, -.85], [1.8, -.1], [1.8, .42]], { n: 24, m: 'metal' }); k.lathe([[1.8, .42], [1.9, .5], [1.9, .8], [1.76, 1.02], [1.5, 1.1], [1.36, .95], [1.3, .3]], { n: 24, m: 'metal', hi: [2, 3] })
      k.lathe([[1.32, .1], [0, .1]], { n: 24, m: 'ink' }); k.lathe([[0, -.95], [1.3, -.95]], { n: 20, m: 'ink' })
      k.bolts(row(8, i => [Math.sin(i / 8 * PI * 2 + .2) * 1.88, .6, Math.cos(i / 8 * PI * 2 + .2) * 1.88]), .09, { m: 'accent' })
      k.at(s * 1.78, -.35, 0, () => k.box(.1, .9, .1, { m: 'ink', b: 0 }))
    }, rot))
    const g = spinner(rig, root, at, s * 7, rot)
    rig.add('drive', g, k => { k.lathe([[.42, .1], [.42, .5], [.24, .72], [0, .74]], { n: 12, m: 'metal', hi: [1] }); k.around(11, () => k.at(0, .42, .82, () => k.box(.3, .08, .98, { m: 'frame', b: .02 }), [0, 0, .55])) })
  }
  rig.main = rig.add('main', root, k => k.mirror(() => k.at(3.15, -1.86, 2.8, () => {
    // the rocket pods under the wings: seven tubes in a drum
    k.at(0, .42, -.1, () => k.box(.5, .4, 1.1, { m: 'frame', b: .06 }))
    k.lathe([[0, -1.35], [.42, -1.35], [.62, -1.1], [.62, 1.2], [.68, 1.24], [.68, 1.55], [.58, 1.62], [0, 1.6]], { axis: 'z', n: 16, m: 'rubber', hi: [4] })
    k.one(() => { for (let i = 0; i < 7; i++) { const a = i * PI / 3, r = i < 6 ? .4 : 0; k.at(Math.sin(a) * r, Math.cos(a) * r, 1.6, () => k.lathe([[.15, 0], [.15, .1], [.09, .1], [0, .02]], { axis: 'z', n: 8, m: 'metal' })) } })
  })))
  rig.main.mouth = [[3.15, -1.86, 4.5], [-3.15, -1.86, 4.5]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Mobile Construction Vehicle: a very long pale box with a black and yellow zigzag down its roof, behind a small yellow cab between two forward fenders
models['cnc-td.shared.mobile-construction-vehicle'] = { paint: { main: '#c3c7cb', frame: '#41454c', trim: '#868c94', panel: '#f0bd22', metal: '#aab1b8', rubber: '#2b2c30', glow: '#fff7d6', accent: '#eceff1', ink: '#17181b', glass: '#5d93a8' }, build(rig) {
  const LX = 3.55
  wheels(rig, { steer: 5, at: [[LX, 6.3, 1.35, 1.35], [LX, -3.6, 1.35, 1.5], [LX, -6.7, 1.35, 1.5]], look(k, r, w) {
    tyre(k, r, w, { blocks: 12 }); k.lathe([[r * .64, w * .36], [r * .6, w * .5], [r * .48, w * .54], [r * .42, w * .4], [r * .24, w * .42], [r * .2, w * .6], [0, w * .62]], { axis: 'x', n: 18, m: 'metal', hi: [1] }); k.lathe([[0, -w * .4], [r * .64, -w * .4]], { axis: 'x', n: 14, m: 'frame' })
  } })
  rig.add('body', null, k => {
    // the frame underneath
    k.at(0, 1.05, -.6, () => k.box(3.6, .9, 15.4, { m: 'frame', b: .15 })); for (const z of [-3.6, -6.7]) k.at(0, 1.35, z, () => k.box(6, .6, .6, { m: 'frame', b: .1 }))
    // the box: six-sided from the front, flat on top
    const at = (z, d = 0) => [[-2.9 + d, 1.7 + d], [2.9 - d, 1.7 + d], [4.3 - d, 2.75], [4.3 - d, 3.5], [3.0 - d, 6.0 - d], [-3.0 + d, 6.0 - d], [-4.3 + d, 3.5], [-4.3 + d, 2.75]].map(([x, y]) => [x, y, z])
    skin(k, [at(-8.9, .25), at(-8.65), at(2.7), at(2.95, .12)], { m: 'main', hi: i => i !== 1, by: [0, 1, 0] })
    // the front wall leans under slanted stripes
    const wall = [[-2.86, 1.82], [2.86, 1.82], [4.16, 2.8], [4.16, 3.46], [2.9, 5.86], [-2.9, 5.86], [-4.16, 3.46], [-4.16, 2.8]]
    skin(k, [wall.map(([x, y]) => [x, y, 2.9]), wall.map(([x, y]) => [x, y, 3.06])], { m: 'ink' })
    const inside = ([x, y]) => { const w = y < 2.8 ? lerp(2.86, 4.16, (y - 1.82) / .98) : y < 3.46 ? 4.16 : lerp(4.16, 2.9, (y - 3.46) / 2.4); return [Math.max(-w + .02, Math.min(w - .02, x)), y] }
    for (let i = -4; i < 5; i++) { const L = [], R = []; for (const y of [1.84, 2.8, 3.46, 4.6, 5.84]) { const c = i * 1.9 + (y - 3.8) * .62; L.push(inside([c - .48, y])); R.push(inside([c + .48, y])) } for (let j = 0; j < 4; j++) { const q = [L[j], R[j], R[j + 1], L[j + 1]]; if (Math.max(R[j][0] - L[j][0], R[j + 1][0] - L[j + 1][0]) > .1) skin(k, [3.0, 3.13].map(z => q.map(([x, y], n) => [x + (n === 1 || n === 2 ? .02 : 0), y, z])), { m: 'panel' }) } }
    // the zigzag on the roof
    const mid = z => { const P = [[2.7, .75], [.6, .75], [-1.0, -.75], [-4.2, -.75], [-5.8, .55], [-8.6, .55]]; for (let i = 0; i + 1 < P.length; i++) if (z <= P[i][0] && z >= P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], (P[i][0] - z) / (P[i][0] - P[i + 1][0])); return P[z > 0 ? 0 : 5][1] }
    const cut = [2.7, 1.6, .6, -.2, -1.0, -2.05, -3.1, -4.2, -5.0, -5.8, -7.2, -8.6], half = 1.0
    skin(k, cut.map(z => [[mid(z) - half - .18, 5.95, z], [mid(z) - half - .18, 6.09, z], [mid(z) + half + .18, 6.09, z], [mid(z) + half + .18, 5.95, z]]), { m: 'frame' })
    for (let i = 0; i + 1 < cut.length; i++) { const a = cut[i] - (i ? 0 : .05), b = cut[i + 1]; patch(k, 6.06, [[mid(a) - half, a], [mid(a) + half, a], [mid(b) + half, b], [mid(b) - half, b]], i % 2 ? 'ink' : 'panel', .08) }
    // plates on the roof with a round hatch on each, and seams
    for (const [x, z] of [[-1.95, 1.2], [2.35, -2.4], [-2.2, -7.2], [2.2, -7.6]]) k.at(x, 6.0, z, () => { k.lathe([[.66, 0], [.66, .12], [.54, .18], [.46, .1], [0, .1]], { n: 16, m: 'trim', hi: [1] }); k.at(0, .1, 0, () => k.lathe([[.32, 0], [.32, .1], [0, .12]], { n: 12, m: 'ink' })) })
    k.one(() => { for (const z of [-.9, -5.0]) k.mirror(s => { const m = mid(z) * s, x0 = m + half + .2; k.at((x0 + 2.95) / 2, 6.01, z, () => k.box(2.95 - x0, .05, .1, { m: 'ink', b: 0 })) }) })
    // the slanted sides: seams, and a yellow grab bar in front and behind
    k.mirror(() => {
      k.one(() => { for (const z of [-3.0]) k.at(3.66, 4.76, z, () => k.box(.06, 2.7, .1, { m: 'ink', b: 0 }), [0, 0, .48]) })
      for (const z of [.1, -6.0]) k.at(3.72, 4.7, z, () => { k.box(.3, .5, 3.5, { m: 'panel', b: .12 }); for (const e of [-1.5, 1.5]) k.at(.02, 0, e, () => k.box(.46, .74, .44, { m: 'panel', b: .1 })) }, [0, 0, .48])
      k.at(4.3, 3.12, -2.9, () => k.box(.08, .16, 11.2, { m: 'trim', b: 0 }))
      for (const z of [-3.6, -6.7]) k.at(3.55, 2.62, z, () => k.box(1.5, .3, 2.6, { m: 'frame', b: .08 }))
      k.at(3.5, 1.5, -.3, () => block(k, 1.4, 1.2, 3.2, 'frame', { c: .2, y: -.6 }))
    })
    // the yellow cab: a box with a slanted window, on a flat deck
    {
      hull(k, [sec(3.0, [2.2, 3.1], [2.5, 2.9, 1.7], [2.2, 1.3]), sec(6.6, [2.2, 3.1], [2.5, 2.9, 1.7], [2.2, 1.3]), sec(7.5, [1.5, 2.8], [1.7, 2.6, 1.6], [1.5, 1.2])], { m: 'panel' })
      const c = (z, y0, y1, w0, w1) => [[-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z]]
      skin(k, [c(3.5, 2.9, 5.35, 1.42, 1.25), c(5.3, 2.9, 5.5, 1.45, 1.25)], { m: 'panel', hi: [2] }); skin(k, [c(5.28, 2.9, 5.5, 1.45, 1.25), [[-1.45, 2.9, 7.2], [1.45, 2.9, 7.2], [1.4, 4.0, 6.7], [-1.4, 4.0, 6.7]]], { m: 'panel' })
      k.at(0, 5.42, 4.6, () => k.plate(rect(2.7, 2.3, .3), .2, { m: 'panel', b: .08 }), [-.06, 0, 0])
      // the slanted window in two panes, and the side windows
      const w = Math.atan2(1.4, 1.5); for (const s of [1, -1]) k.at(s * .64, 4.76, 6.05, () => k.box(1.08, .12, 1.5, { m: 'glass', b: .04 }), [w, 0, 0])
      k.mirror(() => { k.at(1.4, 4.45, 5.0, () => k.box(.12, .95, 1.1, { m: 'glass', b: .03 }), [0, 0, .07]); k.at(1.45, 3.5, 4.7, () => k.box(.06, .1, 1.7, { m: 'ink', b: 0 })) })
      k.at(0, 3.35, 7.05, () => { k.box(2.1, .95, .3, { m: 'ink', b: .06 }); k.one(() => { for (const y of [-.27, 0, .27]) k.at(0, y, .14, () => k.box(1.8, .12, .12, { m: 'trim', b: .02 })) }) }, [-.42, 0, 0])
      k.at(0, 1.75, 7.75, () => { k.box(3.2, .75, .5, { m: 'metal', b: .14 }); k.one(() => { for (const x of [-.9, -.3, .3, .9]) k.at(x, 0, .24, () => k.box(.34, .4, .08, { m: 'ink', b: 0 })) }) })
      // the fenders over the front wheels reach further forward than the cab
      k.mirror(() => {
        slice2(k, 3.3, [[3.2, 3.4], [6.6, 3.4], [8.4, 2.75], [8.6, 1.5], [8.1, 1.35], [7.85, 2.2], [7.0, 2.85], [5.6, 2.85], [4.75, 2.2], [4.5, 1.2], [3.2, 1.2]], 2.2, 'panel')
        k.at(3.3, 3.36, 5.4, () => k.plate(rect(1.5, 2.6, .25), .18, { m: 'panel', b: .07 })); k.at(3.3, 3.1, 7.62, () => k.box(1.6, .3, .8, { m: 'glow', b: .08 }), [.34, 0, 0]); k.at(3.3, 2.2, 8.52, () => k.box(1.7, .6, .2, { m: 'accent', b: .05 }), [-.16, 0, 0])
        k.at(4.42, 2.5, 4.0, () => k.box(.12, .9, .9, { m: 'ink', b: .03 }))
      })
      // the engine: bright pipes beside the cab, and a tall exhaust
      k.at(2.35, 3.5, 4.4, () => { for (const z of [-.75, -.25, .25, .75]) k.tube([[-.7, -.2, z], [-.35, .55, z], [.35, .6, z], [.7, -.1, z]], .19, { m: 'metal' }) }); k.at(1.85, 3.3, 6.0, () => k.lathe([[.3, 0], [.3, 1.5], [.36, 1.55], [.36, 1.9], [.26, 1.95], [0, 1.9]], { n: 12, m: 'metal', hi: [2] }))
      k.at(-2.3, 3.4, 4.1, () => k.lathe([[.4, 0], [.4, .9], [.3, 1.05], [0, 1.05]], { n: 12, m: 'metal', hi: [1] }))
    }
  })
  rig.main = { group: rig.node(null, [0, 3, 0]), move: {}, mouth: [[0, 3, 9]] }
  rig.sockets = {}
} }
/** A standing plate at x. */
function slice2(k, x, p, th, m) { k.at(x, 0, 0, () => slice(k, p, th, { m, b: .12 })) }

/** The grey of Nod's machines. */
const NOD = { main: '#cdd0da', frame: '#4b4e59', trim: '#d3262b', panel: '#a3a8b6', metal: '#8d929f', rubber: '#26272c', glow: '#ff4536', accent: '#eef0f5', ink: '#131418', glass: '#35a4b8' }

// ---------------------------------------------------------------- SSM Launcher: a low flat tractor with a slanted cab in front, and two red-nosed missiles that lean on posts behind it
models['cnc-td.nod.ssm-launcher'] = { paint: NOD, build(rig) {
  const t = tracks(rig, { half: 3.15, l: 12.4, w: 1.5, n: 6, r: .74, front: [.62, .68], back: [.62, .62], pad: .72, rollers: 2, hub: (k, q) => { k.lathe([[0, 0], [q - .04, 0], [q, .04], [q, .4], [q - .12, .46], [q * .72, .46], [q * .66, .3], [q * .3, .3], [q * .26, .52], [0, .56]], { axis: 'x', m: 'metal', n: 16, hi: [3] }); k.one(() => { for (let i = 0; i < 6; i++) k.at(.34, 0, 0, () => k.at(0, q * .48, 0, () => k.box(.1, q * .3, .14, { m: 'metal', b: 0 })), [i * PI / 3, 0, 0]) }) } }), y = t.top
  rig.add('body', null, k => {
    k.at(0, 1.35, 0, () => k.box(4.7, 1.3, 11.0, { m: 'frame', b: .2 }))
    // the flat deck over the tracks, its rim hanging down
    const d = both([[2.6, 6.75], [3.9, 6.2], [4.05, 5.4], [4.05, -6.0], [3.7, -6.5]])
    k.loft([{ y: y - .25, p: scaled(d, .97) }, { y: y - .15, p: d }, { y: y + .5, p: d }, { y: y + .66, p: scaled(d, .97, .98), hi: true }], { m: 'main' })
    k.mirror(() => { for (const z of [-4.3, -.6, 3.6]) k.tube([[4.05, y + .1, z - .5], [4.25, y + .16, z - .4], [4.25, y + .16, z + .4], [4.05, y + .1, z + .5]], .09, { m: 'frame', step: 2 }) })
    // the cab: as wide as the deck, a long slope with two wide windows in it
    const Y = y + .6, cab = (z, w0, w1, h) => [[-w0, Y, z], [w0, Y, z], [w0 - .1, Y + h * .45, z], [w1, Y + h, z], [-w1, Y + h, z], [-w0 + .1, Y + h * .45, z]]
    skin(k, [cab(.9, 3.1, 2.6, 2.6), cab(3.2, 3.2, 2.7, 2.7), cab(5.3, 3.2, 2.9, 1.25), cab(6.1, 3.0, 2.85, .5)], { m: 'main', hi: [2, 4] })
    const a = Math.atan2(1.45, 2.1)
    k.at(0, Y + 1.98, 4.25, () => { k.box(5.3, .14, 1.75, { m: 'frame', b: .05 }); for (const s of [1, -1]) k.at(s * 1.28, .1, 0, () => k.box(2.3, .1, 1.35, { m: 'glass', b: .04 })) }, [a, 0, 0])
    k.mirror(() => { k.at(2.2, Y + .62, 5.86, () => { k.box(1.05, .42, .2, { m: 'ink', b: .05 }); for (const x of [-.24, .24]) k.at(x, 0, .1, () => k.lathe([[.16, 0], [.14, .08], [0, .1]], { axis: 'z', n: 10, m: 'accent' })) }, [-.72, 0, 0]); k.at(3.05, Y + 1.5, 2.1, () => { k.box(.12, 1.5, 1.2, { m: 'panel', b: .05 }); k.at(.06, .35, 0, () => k.box(.08, .42, .7, { m: 'ink', b: 0 })) }, [0, 0, .12]) })
    k.at(.9, Y + 2.68, 2.0, () => { k.plate(rect(1.5, 1.4, .3), .2, { m: 'panel', b: .07 }); k.tube([[-.4, .2, 0], [-.35, .45, 0], [.35, .45, 0], [.4, .2, 0]], .07, { m: 'frame', step: 2 }) })
    // the louvred box beside it and the tank on the other side
    k.at(2.75, Y, -.1, () => { block(k, 1.7, 1.7, 1.9, 'main', { c: .18 }); k.at(.84, .85, 0, () => k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, -.65 + i * .26, () => k.box(.1, 1.1, .12, { m: 'ink', b: 0 })) })) }); k.at(-2.75, Y, -.1, () => block(k, 1.7, 1.3, 1.9, 'panel', { c: .3 }))
    // the trough at the back: a wall on both sides of the bed
    k.mirror(() => { slice2(k, 3.05, [[-1.5, Y - .1], [-1.8, Y + 1.25], [-5.9, Y + 1.25], [-6.3, Y + .9], [-6.3, Y - .1]], .8, 'panel'); k.at(3.46, Y + .6, -3.9, () => k.box(.06, .1, 3.8, { m: 'ink', b: 0 })) })
    k.at(0, Y + .06, -3.8, () => k.box(4.9, .16, 4.6, { m: 'frame', b: .04 }))
    // the posts
    k.mirror(() => { k.at(1.5, Y, -1.5, () => { k.box(.55, 5.4, .62, { m: 'frame', b: .1 }); k.at(0, .3, 0, () => k.box(1.0, .6, 1.1, { m: 'panel', b: .12 })) }) })
  })
  const node = rig.node(null, [0, y + 3.35, -1.6], [-.5, 0, 0])
  rig.main = rig.add('main', node, k => k.moving('recoil', [0, 0, 0], () => k.mirror(() => k.at(1.5, .4, 0, () => {
    // the rail, then the missile: white with a long red nose, four red fins behind and four small ones before the middle
    k.at(0, -.72, -.3, () => k.box(.5, .3, 6.4, { m: 'frame', b: .08 })); for (const z of [-2.7, 0, 2.2]) k.at(0, -.5, z, () => k.box(.7, .3, .4, { m: 'metal', b: .06 }))
    k.lathe([[0, -4.0], [.36, -4.0], [.42, -3.8], [.56, -3.5], [.56, 2.6]], { axis: 'z', n: 16, m: 'accent' }); k.lathe([[.56, 2.6], [.5, 3.4], [.34, 4.4], [.14, 5.2], [0, 5.4]], { axis: 'z', n: 16, m: 'trim', soft: true })
    k.lathe([[.55, -1.2], [.6, -1.16], [.6, -.9], [.55, -.86]], { axis: 'z', n: 16, m: 'metal' }); k.lathe([[.55, 2.3], [.6, 2.34], [.6, 2.6], [.55, 2.64]], { axis: 'z', n: 16, m: 'metal' })
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => { fin(k, [[-4.2, .4], [-2.5, .4], [-3.3, 1.55], [-4.3, 1.6]], .16, { m: 'trim' }); fin(k, [[.2, .45], [2.0, .45], [1.0, 1.25], [.3, 1.28]], .14, { m: 'trim' }) }, [0, 0, PI / 4 + i * PI / 2])
  }))))
  rig.main.mouth = [[1.5, .4, 5.5], [-1.5, .4, 5.5]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Stealth Tank: a hunched body between four big wheels under angular hoods, blue crystals for hubs, red and blue hoses over its shoulders, and a flat box with two launch tubes on top
models['cnc-td.nod.stealth-tank'] = { paint: { ...NOD, main: '#c6c9d5', panel: '#989dad', trim: '#cf2b30', glass: '#7d8ea6', accent: '#4d92dd', metal: '#e6e8ee', glow: '#ffb347' }, build(rig) {
  const X = 3.7, Z = 4.0
  wheels(rig, { at: [[X, Z, 1.62, 1.7], [X, -Z, 1.62, 1.7]], look(k, r, w) {
    tyre(k, r, w, { blocks: 0 }); k.one(() => { for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2; for (const s of [1, -1]) k.at(s * w * .24, Math.cos(a) * r * .97, Math.sin(a) * r * .97, () => k.box(w * .5, .34, r * .24, { m: 'rubber', b: .05 }), [a, 0, 0]) } })
    // the crystal: a cut stone in a dark ring
    k.lathe([[r * .66, w * .3], [r * .78, w * .5], [r * .78, w * .6], [r * .66, w * .66]], { axis: 'x', n: 20, m: 'panel', hi: [2] }); k.lathe([[r * .7, w * .56], [r * .62, w * .76], [r * .36, w * .96], [r * .16, w * 1.0], [0, w * 1.0]], { axis: 'x', n: 7, m: 'accent', hi: [2] }); k.lathe([[0, -w * .52], [r * .4, -w * .52], [r * .5, -w * .44], [r * .64, -w * .44]], { axis: 'x', n: 16, m: 'panel' })
  } })
  rig.add('body', null, k => {
    k.mirror(() => {
      for (const s of [1, -1]) k.at(X, 0, s * Z, () => k.at(0, 0, 0, () => {
        // the hood over a wheel: flat on top, cut at the corners, low at the outer end
        slice(k, [[-2.5, 1.5], [-2.35, 3.0], [-1.5, 3.95], [1.1, 3.95], [2.2, 3.25], [2.3, 2.75], [1.75, 2.65], [1.4, 3.0], [.8, 3.4], [-1.0, 3.4], [-1.75, 2.6], [-1.9, 1.5]], 2.3, { m: 'main', b: .14 })
        k.at(0, 3.93, -.25, () => k.plate(rect(1.5, 1.9, .3), .16, { m: 'panel', b: .06 }))
        k.mirror(() => k.at(1.16, 3.35, -.1, () => slice(k, [[-1.4, -.25], [-1.1, .4], [.9, .4], [1.7, -.15], [1.4, -.35], [.7, .05], [-.9, .05]], .16, { m: 'panel', b: .04 })))
        k.at(0, 3.62, 1.72, () => k.box(1.5, .1, .24, { m: 'ink', b: 0 }), [.57, 0, 0])
      }, [0, s > 0 ? 0 : PI, 0]))
      // the shoulders: thick beams from the body to the hoods
      for (const s of [1, -1]) skin(k, [[[1.6, 2.1, s * .4], [1.6, 2.1, s * 2.5], [1.7, 4.3, s * 2.1], [1.7, 4.5, s * .4]], [[3.0, 2.2, s * 1.5], [3.0, 2.2, s * 3.6], [3.0, 3.9, s * 3.1], [3.0, 4.1, s * 1.3]]], { m: 'panel', hi: [2] })
      // the hoses run over them, a red and a blue one side by side, held by clamps
      for (const s of [1, -1]) { for (const [d, m] of [[0, 'trim'], [.46, 'accent']]) k.tube([[1.5, 4.7, s * (.8 + d)], [2.3, 4.72, s * (1.5 + d)], [2.95, 4.35, s * (2.4 + d)], [3.3, 4.2, s * (3.3 + d * .8)], [4.1, 4.16, s * (3.6 + d)], [4.75, 3.7, s * (3.65 + d)], [4.86, 2.9, s * (3.7 + d)]], .24, { m, n: 8 }); k.at(2.75, 4.5, s * 2.35, () => k.box(.36, .5, 1.3, { m: 'main', b: .08 }), [0, s * -.75, -.5]); k.at(4.3, 4.12, s * 3.85, () => k.box(.34, .4, 1.3, { m: 'main', b: .08 }), [0, 0, -.6]) }
      // plates at the side, with slanted slots
      skin(k, [[[1.7, 1.7, -1.7], [1.7, 1.7, 1.7], [1.7, 4.4, 1.4], [1.7, 4.4, -1.4]], [[3.1, 1.9, -1.35], [3.1, 1.9, 1.35], [2.7, 3.9, 1.0], [2.7, 3.9, -1.0]]], { m: 'main', hi: [2] }); k.at(2.96, 2.9, 0, () => k.one(() => { for (const z of [-.6, -.1, .4]) k.at(0, 0, z, () => k.box(.1, 1.2, .22, { m: 'ink', b: 0 }), [.3, 0, 0]) }), [0, 0, .2])
      k.at(2.1, 1.7, 0, () => k.box(2.4, .5, 6.2, { m: 'frame', b: .12 }))
    })
    // the body: a wedge, open in front, where a white cage stands over a red cockpit
    hull(k, [sec(-4.6, [1.2, 3.2], [1.7, 2.8, 1.6], [1.3, 1.1]), sec(-3.2, [1.6, 4.6], [2.0, 3.2, 1.3], [1.5, .8]), sec(1.0, [1.6, 4.7], [2.0, 3.2, 1.3], [1.5, .8]), sec(1.9, [1.6, 3.2], [2.0, 2.7, 1.3], [1.5, .8]), sec(4.2, [1.1, 1.9], [1.5, 1.7, 1.1], [1.1, .9])], { m: 'main' })
    k.at(0, 3.42, 2.45, () => {
      k.box(2.7, .3, 2.6, { m: 'ink', b: .05 }); k.at(0, .16, -.3, () => k.box(1.9, .2, 1.5, { m: 'trim', b: .06 })); k.at(0, .3, -.5, () => k.box(1.0, .3, .5, { m: 'frame', b: .1 }))
      k.mirror(() => k.at(1.22, .34, 0, () => k.box(.34, .5, 2.8, { m: 'metal', b: .08 }))); k.at(0, .5, 0, () => k.box(.26, .3, 2.7, { m: 'metal', b: .06 })); for (const z of [-.2, 1.25]) k.at(0, .46, z, () => k.box(2.6, .34, .3, { m: 'metal', b: .07 }))
    }, [.72, 0, 0])
    k.at(0, 3.4, -4.1, () => k.grille(2.0, 1.3, 5), [-.75, 0, 0]); k.mirror(() => k.at(.9, 1.9, -4.75, () => k.box(.7, .4, .3, { m: 'trim', b: .06 })))
    k.mirror(() => k.at(.95, 1.75, 4.1, () => k.box(.5, .3, .3, { m: 'glow', b: .06 })))
  })
  const node = rig.node(null, [0, 4.55, -.7])
  rig.main = rig.add('main', node, k => {
    // the launcher: a flat box with every corner cut
    k.at(0, .1, -.2, () => k.box(2.8, .5, 3.2, { m: 'frame', b: .08 }))
    const p = rect(4.7, 5.2, 1.25), q = rect(4.3, 4.7, 1.2)
    k.loft([{ y: .25, p: scaled(p, .92) }, { y: .45, p }, { y: .95, p }, { y: 1.5, p: scaled(q, .84, .84, 0, -.2) }, { y: 1.58, p: scaled(q, .8, .8, 0, -.2), hi: true }], { m: 'main' })
    k.at(0, 1.56, -.6, () => k.plate(rect(2.2, 2.2, .5), .14, { m: 'panel', b: .06 }))
    k.mirror(() => { k.at(.8, .95, 2.42, () => { k.lathe([[.56, -.6], [.56, .22], [.48, .3], [.4, .3], [.36, .1]], { axis: 'z', n: 16, m: 'panel', hi: [1] }); k.lathe([[.4, .1], [0, .1]], { axis: 'z', n: 16, m: 'ink' }); k.lathe([[.27, .08], [.2, .24], [0, .32]], { axis: 'z', n: 10, m: 'trim', soft: true }) }); for (const z of [-1.0, .7]) k.at(2.34, .7, z, () => k.box(.1, .3, .5, { m: 'ink', b: .02 })) })
  })
  rig.main.mouth = [[.8, .95, 2.8], [-.8, .95, 2.8]]; rig.main.move = {}
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Recon Bike: a heavy motorbike with a wide pale fairing and a long clear windscreen, its rider behind it, and a pair of double rocket boxes held out at the back
models['cnc-td.nod.recon-bike'] = { paint: { ...NOD, main: '#d6d9e1', frame: '#3f424c', trim: '#e0262b', panel: '#7c7764', metal: '#8f95a3', rubber: '#232428', glow: '#fff8df', accent: '#d9a07c', glass: '#a9cdd6' }, build(rig) {
  const wheel = (k, r, w) => {
    tyre(k, r, w, { blocks: 18, wall: .7 }); k.mirror(() => { k.lathe([[r * .7, w * .34], [r * .7, w * .44], [r * .4, w * .56], [r * .4, w * .62], [0, w * .62]], { axis: 'x', n: 18, m: 'frame', hi: [1] }); k.lathe([[r * .24, w * .5], [r * .24, w * .78], [r * .16, w * .86], [0, w * .86]], { axis: 'x', n: 10, m: 'metal', hi: [1] }) })
  }
  wheels(rig, { at: [[0, 3.35, 1.5, 1.3]], look: wheel }); wheels(rig, { at: [[0, -3.5, 1.42, 1.2]], steer: 99, look: wheel })
  rig.add('body', null, k => {
    // the engine and the frame, dark, low between the wheels
    slice(k, [[1.7, 3.0], [1.5, 1.2], [.9, .75], [-1.3, .75], [-1.9, 1.3], [-2.1, 2.7], [-.6, 2.5]], 1.5, { m: 'frame', b: .14 })
    k.mirror(() => {
      k.at(.86, 1.25, .3, () => { k.lathe([[0, -.9], [.38, -.9], [.46, -.78], [.46, .78], [.38, .9], [0, .9]], { axis: 'z', n: 12, m: 'metal', hi: [1, 3] }) }); k.at(.95, .82, -.55, () => k.box(.8, .16, .55, { m: 'metal', b: .05 }))
      // the fork in front and the swing arm behind
      k.at(.98, 0, 0, () => { slice(k, [[3.65, 1.7], [3.4, 1.1], [3.0, 1.2], [2.2, 3.2], [2.9, 3.4]], .26, { m: 'metal', b: .07 }); slice(k, [[-3.85, 1.25], [-3.8, 1.75], [-2.2, 2.6], [-1.4, 2.3], [-1.6, 1.3], [-3.3, 1.05]], .3, { m: 'metal', b: .08 }) })
      // the fairing: a plate at each side of the wheel, with pipes let into it
      k.at(1.06, 0, 0, () => slice(k, [[4.75, 3.15], [4.55, 2.75], [3.5, 2.8], [2.6, 2.2], [1.9, 1.5], [.5, 1.6], [-.35, 2.5], [-.1, 3.5], [1.2, 3.95], [4.3, 3.65]], .6, { m: 'main', b: .14 }))
      k.at(1.4, 2.95, 1.7, () => { k.box(.12, .95, 1.7, { m: 'ink', b: .05 }); for (const y of [-.22, .22]) k.at(.12, y, -.1, () => k.lathe([[0, -1.0], [.15, -1.0], [.18, -.9], [.18, .75], [.13, .8], [.13, .6], [0, .6]], { axis: 'z', n: 8, m: 'metal' })) }, [-.06, .05, 0])
      k.at(1.38, 2.2, 2.35, () => k.one(() => { for (const z of [-.2, .05, .3]) k.at(0, 0, z, () => k.box(.08, .42, .1, { m: 'ink', b: 0 }), [.6, 0, 0]) }))
    })
    // the cowl over the wheel with its lamp
    skin(k, [[[-1.0, 3.2, 4.95], [1.0, 3.2, 4.95], [.85, 3.6, 4.85], [-.85, 3.6, 4.85]], [[-1.2, 3.15, 4.2], [1.2, 3.15, 4.2], [1.0, 3.95, 4.1], [-1.0, 3.95, 4.1]], [[-1.2, 3.1, .3], [1.2, 3.1, .3], [1.05, 4.1, .3], [-1.05, 4.1, .3]]], { m: 'main', hi: [2] })
    k.at(0, 3.62, 4.66, () => { k.box(1.3, .72, .7, { m: 'main', b: .16 }); k.at(0, 0, .34, () => k.box(.98, .48, .12, { m: 'glow', b: .1 })) }, [-.35, 0, 0]); k.bolts([[-.85, 3.86, 4.0], [.85, 3.86, 4.0]], .1, { m: 'frame' })
    // the windscreen: long and low, clear, with a pale rim
    const W = along([[0, 3.7, 4.25, .5, .16, .2, 2.2], [0, 3.75, 3.4, .92, .72, .2, 2.2], [0, 3.8, 2.1, 1.05, 1.34, .2, 2.2], [0, 3.85, .75, .98, 1.72, .2, 2.2]]); k.clear(() => hide(k, W, { m: 'glass', n: 18, a: .01 }), { full: .5 })
    for (const s of [1, -1]) cover(k, W, { u: [.02, 2.9], v: [s * 1.2, s * 1.6], h: .1, m: 'main', na: 8, nb: 1 }); cover(k, W, { u: [.01, .2], v: [-1.5, 1.5], h: .09, m: 'main', na: 1, nb: 10 }); cover(k, W, { u: [2.68, 3], v: [-1.5, 1.5], h: .09, m: 'main', na: 1, nb: 8 })
    k.at(0, 4.05, 1.5, () => k.box(1.5, .3, 1.7, { m: 'frame', b: .08 })); k.at(-1.05, 4.3, .75, () => k.rod(.12, 2.1, { m: 'rubber', axis: 'x' }))
    // the seat, and the pack behind the rider that carries the rockets
    k.at(0, 2.7, -1.1, () => k.box(1.15, .4, 1.9, { m: 'rubber', b: .12 })); skin(k, [[[-.75, 2.3, -1.7], [.75, 2.3, -1.7], [.6, 4.75, -2.15], [-.6, 4.75, -2.15]], [[-.95, 2.4, -2.7], [.95, 2.4, -2.7], [.75, 4.9, -2.7], [-.75, 4.9, -2.7]], [[-.7, 2.9, -3.7], [.7, 2.9, -3.7], [.55, 4.1, -3.45], [-.55, 4.1, -3.45]]], { m: 'metal', hi: [2] })
    k.one(() => { for (const y of [3.0, 3.45, 3.9]) k.mirror(() => k.at(.84 - (y - 3) * .09, y, -2.7, () => k.box(.12, .16, .9, { m: 'ink', b: 0 }))) }); k.at(0, 3.35, -4.35, () => slice(k, [[1.0, .35], [-.35, .15], [-.75, -.2], [-.4, -.35], [1.0, -.25]], .95, { m: 'main', b: .1 }))
    k.at(0, 3.2, -5.05, () => k.box(.6, .22, .16, { m: 'trim', b: .04 }))
    k.mirror(() => { k.at(1.35, 4.25, -2.6, () => k.box(1.6, .55, .75, { m: 'frame', b: .12 }), [0, 0, .24]) })
  })
  // the rider: grey-brown jacket, a round helmet with a dark visor, hands on the bar
  rig.add('gear', null, k => {
    const T = form([[0, 2.75, -1.35, .62, .5, .4, 2.5], [0, 3.3, -1.4, .66, .5, .44, 2.5], [0, 4.1, -1.15, .88, .55, .46, 2.5], [0, 4.55, -.95, .6, .42, .36, 2.4], [0, 4.8, -.85, .28, .26, .24]], [1, 0, 0]); hide(k, T, { m: 'panel', n: 14 })
    cover(k, T, { u: [.9, 2.7], v: [-2.4, 2.4], h: .12, m: 'frame', nb: 12 })
    k.mirror(() => { taper(k, [[.8, 4.3, -1.0, .36], [1.25, 3.75, -.6, .31], [1.15, 3.95, .25, .26], [.85, 4.25, .62, .2]], { m: 'panel', n: 9 }); k.at(.85, 4.3, .72, () => k.box(.4, .42, .5, { m: 'rubber', b: .1 })); taper(k, [[.4, 2.75, -1.35, .46], [1.05, 3.0, -.3, .45], [1.38, 2.75, .45, .38], [1.35, 1.9, -.05, .33], [1.3, 1.45, -.3, .3]], { m: 'panel', n: 9 }); taper(k, [[1.35, 1.95, -.05, .36], [1.3, 1.2, -.42, .3]], { m: 'rubber', n: 9 }); k.at(1.32, 1.02, -.22, () => k.box(.56, .34, 1.05, { m: 'rubber', b: .1 })) })
    k.at(0, 5.3, -.72, () => { k.at(0, -.12, .16, () => k.box(.62, .6, .6, { m: 'accent', b: .16 })); k.at(0, .02, 0, () => dome(k, .62, .62, { m: 'metal', n: 18 }), [-.08, 0, 0], [1, 1, 1.12]); k.lathe([[.62, -.38], [.68, -.3], [.66, .04]], { n: 18, m: 'metal', from: PI * .3 }); k.at(0, -.02, .5, () => k.box(.94, .4, .36, { m: 'ink', b: .12 })); k.at(0, -.42, .44, () => k.box(.7, .26, .5, { m: 'metal', b: .1 })) })
  })
  const node = rig.node(null, [0, 4.75, -2.6], [-.06, 0, 0])
  rig.main = rig.add('main', node, k => k.moving('recoil', [0, 0, 0], () => k.mirror(() => k.at(2.35, 0, .1, () => {
    // a box with two tubes side by side, the red noses inside
    k.box(1.9, 1.12, 2.7, { m: 'main', b: .24 }); k.at(0, 0, -.7, () => k.box(2.02, 1.24, .4, { m: 'metal', b: .2 })); k.at(0, 0, 1.3, () => k.box(1.74, .98, .2, { m: 'frame', b: .12 }))
    for (const x of [-.44, .44]) k.at(x, 0, 1.36, () => { k.lathe([[.42, 0], [.42, .16], [.32, .16], [.3, .04]], { axis: 'z', n: 14, m: 'metal', hi: [1] }); k.lathe([[.31, .05], [.26, .24], [.1, .36], [0, .38]], { axis: 'z', n: 12, m: 'trim', soft: true }) })
  }))))
  rig.main.mouth = [[2.35, 0, 1.7], [-2.35, 0, 1.7]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- the people
/** An open hand: the fingers point to +Z, the back of the hand is at +X. */
const open = (k, m, s = .74) => k.at(0, 0, 0, () => { k.at(.1, 0, 0, () => k.box(.46, 1.2, 1.1, { m, b: .13 })); k.one(() => { [-.45, -.15, .15, .45].forEach((y, i) => k.at(.1, y, .5, () => k.at(0, 0, .5, () => k.box(.34, .27, [.8, 1.05, 1.1, .95][i], { m, b: .09 })), [-y * .5, .06, 0])) }); k.at(-.05, .6, -.1, () => k.at(0, .4, .25, () => k.box(.34, .3, .8, { m, b: .1 })), [-.7, 0, 0]) }, [0, 0, 0], s)
/** A steel helmet: a round pot with a rim. low: how far it comes down over the ears. */
const pot = (k, m, { low = 0, rim = m, z = -.08 } = {}) => { k.at(0, 1.52, z, () => { k.at(0, 0, 0, () => dome(k, 1.06, 1.0, { m, n: 22 }), [0, 0, 0], [1, 1, 1.12]); if (low) skin(k, row(9, (i, t) => { const a = PI * .36 + t * PI * 1.28, s = Math.sin(a), c = Math.cos(a) * 1.14; return [[s * .98, -low, c * .98], [s * 1.16, -low, c * 1.16], [s * 1.08, .06, c * 1.08], [s * .95, .06, c * .95]] }), { m, soft: true }); k.at(0, -.02, .04, () => k.lathe([[1.0, -.1], [1.16, -.1], [1.16, .02], [1.04, .1]], { n: 22, m: rim, hi: [1] }), [.05, 0, 0], [1, 1, 1.12]) }, [-.1, 0, 0]) }

// ---------------------------------------------------------------- Grenadier: a soldier in sand with a blue belt, a round helmet, grenades all over the straps of his pack, one arm out in front and the other back to throw
const egg = (k, m = 'glass', s = 1) => k.at(0, 0, 0, () => { k.lathe([[0, -.62], [.3, -.58], [.5, -.3], [.54, .05], [.42, .42], [.24, .56]], { n: 10, m, soft: true }); k.one(() => { for (const y of [-.28, .06]) k.lathe([[.5, y - .05], [.57, y - .04], [.57, y + .05], [.5, y + .06]], { n: 10, m: 'rubber' }) }); k.lathe([[.24, .5], [.24, .78], [.16, .84], [0, .84]], { n: 8, m: 'metal' }); k.at(.2, .4, 0, () => k.box(.14, .9, .24, { m: 'metal', b: .04 }), [0, 0, .28]) }, [0, 0, 0], s)
const SAND = [[-.4, 0, .84, .9, .86], [.6, 0, .98, 1.02, .98]]
const grenadier = {
  hand: palm('accent').hand, fist: k => open(k, 'accent', .86),
  bones: { ...MAN, chest: -.42, look: .3, foot: [1.75, 1.25, -1.15] },
  thigh(k, a) { const S = cloth(k, [...SAND, [a, .02, .82, .88, .84]]); spots(k, S, [[.8, 1.1, .4, .7], [1.4, -.6, .34, .7]], 'panel'); k.at(.98, -.95, .05, () => k.box(.32, .85, .95, { m: 'panel', b: .1 })) },
  shin(k, b) { const S = cloth(k, [[-.25, .02, .82, .88, .82], [.35, .04, .94, .98, .92], [b - .55, .02, .74, .8, .76]]); spots(k, S, [[.7, .4, .3, .7]], 'panel'); stack(k, [[-b - .2, .62, .68, -.04], [-b + .55, .7, .74], [-b + .72, .76, .8], [-b + .82, .7, .74, 0, true]], { m: 'rubber' }) },
  boot(k, h) { boot(k, h, { m: 'rubber', w: .7, l: 1.7 }) },
  pelvis(k) {
    const S = cloth(k, [[-.3, 0, 1.46, 1.06, 1.02], [.4, 0, 1.58, 1.18, 1.1], [1.0, 0, 1.2, .98, 1.0]], { n: 18 }); spots(k, S, [[.7, .9, .4, .3]], 'panel')
    // the blue belt
    stack(k, [[-.3, 1.66, 1.24], [-.22, 1.76, 1.34], [.72, 1.76, 1.34], [.8, 1.66, 1.24, 0, true]], { m: 'trim', n: 18 }); k.at(0, .24, 1.34, () => k.box(.62, .56, .14, { m: 'metal', b: .06 }))
    k.at(-1.7, -.35, .4, () => k.box(.56, .9, .8, { m: 'frame', b: .12 }), [0, -.2, 0]); k.at(1.25, -.4, 1.0, () => k.box(.74, .8, .5, { m: 'frame', b: .1 }), [0, .6, 0])
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .8, .66, .66], [-2.95, 0, 1.56, .95, .92], [-2.45, 0, 1.92, 1.22, 1.12], [-1.5, 0, 1.8, 1.28, 1.14], [-.6, 0, 1.6, 1.16, 1.06], [.1, 0, 1.5, 1.08, 1.02]], { n: 20 })
    spots(k, S, [[2.4, .95, .5, .26], [3.6, -.3, .5, .24], [1.5, -.75, .34, .24], [2.6, 2.7, .7, .5]], 'panel')
    k.lathe([[.62, 2.85], [.88, 2.9], [.96, 3.2], [.78, 3.36]], { n: 14, m: 'main', soft: true })
    // the straps, with grenades on them
    k.mirror(() => cover(k, S, { u: [.9, 4.9], v: [.66, 1.0], h: .16, m: 'frame', b: .04, na: 6, nb: 1 })); cover(k, S, { u: [3.9, 4.25], v: [-1.7, 1.7], h: .14, m: 'frame', b: .04, na: 1, nb: 10 })
    for (const [x, y, r] of [[1.15, 2.05, .15], [1.05, .95, -.12], [-1.15, 1.95, -.15], [-1.05, .85, .1]]) k.at(x, y, 1.42 - Math.abs(y - 1.4) * .12, () => egg(k, 'glass', .86), [0, x * .3, r])
  },
  back(k) { k.at(0, 1.55, -1.75, () => { block(k, 2.7, 2.7, 1.3, 'frame', { c: .3, y: -1.4 }); k.at(0, 1.5, -.05, () => k.lathe([[0, -1.6], [.46, -1.6], [.56, -1.45], [.56, 1.45], [.46, 1.6], [0, 1.6]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] })); k.mirror(() => { k.at(.68, -.45, -.72, () => k.box(.95, 1.1, .4, { m: 'frame', b: .1 })); k.at(1.6, -.4, .1, () => k.box(.5, 1.3, .9, { m: 'frame', b: .12 })) }) }) },
  head(k) {
    face(k); stack(k, [[1.0, .8, .84, -.16], [1.5, .84, .88, -.14]], { m: 'rubber' }); pot(k, 'metal')
    k.mirror(() => k.tube([[.88, 1.4, .1], [.8, .4, .28], [.36, .02, .7]], .06, { m: 'frame', step: 3 }))
  },
  pad() {},
  upper(k, a) { const S = cloth(k, [[-.35, 0, .66, .72, .72], [.1, 0, .88, .9, .88], [a * .6, 0, .86, .9, .86], [a, 0, .74, .78, .76]]); spots(k, S, [[1.2, PI + .5, .5, .8]], 'panel') },
  fore(k, b) { const S = cloth(k, [[-.2, 0, .72, .76, .76], [.6, 0, .82, .84, .82], [b - .4, 0, .68, .7, .7]]); stack(k, [[-b + .34, .7, .72], [-b + .4, .78, .8], [-b + .72, .8, .82], [-b + .78, .72, .74, 0, true]], { m: 'panel' }); spots(k, S, [[.7, PI, .3, .8]], 'panel') },
}
models['cnc-td.gdi.grenadier'] = { paint: { main: '#d8b667', panel: '#b08a42', trim: '#2f5fd0', frame: '#77502c', metal: '#9c8340', rubber: '#33291f', glow: '#fff1c0', accent: '#e9ad84', ink: '#15110d', glass: '#5c6b34' }, build: (rig, u) => trooper(rig, u, grenadier, {
  right: { at: [-3.1, 3.7, -.9], rot: [-.5, .3, .1], draw: k => k.at(0, .55, 0, () => egg(k, 'glass', 1.25)), grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [-1, 0, -.3], pole: [-1, -.7, -.5] }, mouth: [[0, .6, .6]], swing: 0 },
  left: { at: [2.5, 3.5, 2.7], rot: [-.55, .5, -.4], swing: 0 } }) }

// ---------------------------------------------------------------- Chem Warrior: a Nod soldier in grey town camouflage under a deep helmet and a gas mask, two tanks on his back, and a long sprayer with a green end
const chem = {
  ...palm('accent'),
  bones: { ...MAN, chest: .34 },
  thigh(k, a) { const S = cloth(k, [...SAND, [a, .02, .84, .9, .84]]); spots(k, S, [[.8, .9, .4, .7], [1.35, -.7, .34, .7]], 'panel'); k.at(.98, -.95, .05, () => k.box(.32, .85, .95, { m: 'main', b: .1 })) },
  shin(k, b) { const S = cloth(k, [[-.25, .02, .84, .9, .84], [.35, .04, .96, 1.0, .92], [b - .7, .02, .76, .82, .78]]); spots(k, S, [[.6, .3, .34, .7]], 'panel'); front(k, 0, .2, .84, () => k.plate(both([[.4, -.2], [.66, .15], [.5, .85], [0, 1.0]]), .3, { m: 'rubber', b: .1 }), -.08); stack(k, [[-b - .2, .64, .7, -.04], [-b + .7, .72, .76], [-b + .9, .78, .82], [-b + 1.0, .7, .74, 0, true]], { m: 'rubber' }) },
  boot(k, h) { boot(k, h, { m: 'rubber', w: .72, l: 1.7 }) },
  pelvis(k) {
    const S = cloth(k, [[-.3, 0, 1.46, 1.06, 1.02], [.4, 0, 1.58, 1.18, 1.1], [1.0, 0, 1.2, .98, 1.0]], { n: 18 }); spots(k, S, [[.7, -.9, .4, .3]], 'panel')
    stack(k, [[-.16, 1.6, 1.18], [-.1, 1.68, 1.26], [.36, 1.68, 1.26], [.42, 1.6, 1.18, 0, true]], { m: 'rubber', n: 18 }); for (const v of [-.75, -.26, .26, .75]) k.at(Math.sin(v) * 1.7, .0, Math.cos(v) * 1.3, () => k.box(.66, .74, .42, { m: 'frame', b: .1 }), [0, v, 0])
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .84, .7, .7], [-2.95, 0, 1.56, .95, .92], [-2.45, 0, 1.92, 1.22, 1.12], [-1.5, 0, 1.8, 1.28, 1.14], [-.6, 0, 1.6, 1.16, 1.06], [.1, 0, 1.5, 1.08, 1.02]], { n: 20 }); spots(k, S, [[1.4, .5, .3, .24], [1.3, -.6, .3, .24]], 'panel')
    // the black vest with pouches
    cover(k, S, { u: [2.0, 4.95], v: [-1.75, 1.75], h: .22, m: 'frame', b: .08, na: 6, nb: 12 }); k.mirror(() => { cover(k, S, { u: [.95, 2.2], v: [.5, .95], h: .2, m: 'frame', b: .05, na: 3, nb: 2 }); k.at(.95, .95, 1.42, () => k.box(.82, 1.0, .4, { m: 'rubber', b: .1 }), [0, .3, 0]) }); k.at(0, 1.98, 1.5, () => k.box(1.5, .5, .24, { m: 'rubber', b: .08 }))
    k.lathe([[.62, 2.8], [.94, 2.88], [1.0, 3.2], [.8, 3.4]], { n: 14, m: 'panel', soft: true })
  },
  back(k) {
    // two tanks side by side, their valves joined, and the hose to the gun
    k.at(0, 1.5, -1.5, () => k.box(2.2, 2.4, .5, { m: 'frame', b: .1 }))
    k.mirror(() => k.at(.88, 1.6, -2.3, () => { k.lathe([[0, -1.75], [.5, -1.7], [.8, -1.4], [.84, -1.2], [.84, 1.2], [.7, 1.55], [.34, 1.78], [0, 1.8]], { n: 16, m: 'trim', soft: true }); for (const y of [-.8, .75]) k.lathe([[.82, y - .14], [.92, y - .1], [.92, y + .1], [.82, y + .14]], { n: 16, m: 'metal', hi: [1] }); k.at(0, 1.75, 0, () => k.lathe([[.22, 0], [.22, .4], [.32, .44], [.32, .66], [0, .7]], { n: 10, m: 'metal' })) }))
    k.tube([[.88, 3.65, -2.3], [.5, 4.0, -2.3], [-.5, 4.0, -2.3], [-.88, 3.65, -2.3]], .14, { m: 'metal' }); hose(k, [[-1.4, .2, -2.2], [-2.7, -.3, -1.6], [-2.9, -.6, .2], [-1.9, -.4, 1.6]], .22, { m: 'glow', rib: 'trim', n: 14 })
  },
  head(k) {
    stack(k, [[-.45, .6, .64, -.08], [.4, .58, .62, -.02]], { m: 'rubber' }); stack(k, [[.1, .5, .56, .2], [.4, .72, .82, .1], [1.0, .84, .96, .02], [1.5, .82, .94, -.02]], { m: 'rubber', n: 16 })
    // the mask: two round glasses, a snout, and a filter at its left side
    k.mirror(() => k.at(.38, 1.02, .88, () => { k.lathe([[.36, 0], [.36, .14], [.27, .2], [.24, .12]], { axis: 'z', n: 14, m: 'metal', hi: [1] }); k.lathe([[.26, .1], [.12, .17], [0, .18]], { axis: 'z', n: 12, m: 'glass', soft: true }) }, [0, .36, 0]))
    k.at(0, .42, .9, () => { k.lathe([[.4, -.2], [.42, .2], [.32, .4], [0, .42]], { axis: 'z', n: 12, m: 'frame', hi: [1] }); k.at(0, 0, .42, () => k.lathe([[.22, 0], [.2, .08], [0, .08]], { axis: 'z', n: 10, m: 'metal' })) }, [.2, 0, 0]); k.at(.62, .3, .8, () => k.lathe([[.4, -.1], [.46, 0], [.46, .3], [.36, .4], [0, .4]], { axis: 'z', n: 14, m: 'frame', hi: [2] }), [.1, .8, 0]); k.at(-.62, .3, .8, () => k.lathe([[.4, -.1], [.46, 0], [.46, .3], [.36, .4], [0, .4]], { axis: 'z', n: 14, m: 'frame', hi: [2] }), [.1, -.8, 0])
    pot(k, 'main', { low: .62 })
  },
  pad() {},
  upper(k, a) { const S = cloth(k, [[-.35, 0, .66, .72, .72], [.1, 0, .88, .9, .88], [a * .6, 0, .86, .9, .86], [a, 0, .74, .78, .76]]); spots(k, S, [[1.0, PI + .5, .4, .8], [1.7, PI - .8, .4, .7]], 'panel') },
  fore(k, b) { const S = cloth(k, [[-.2, 0, .72, .76, .76], [.6, 0, .82, .84, .82], [b - .3, 0, .66, .7, .68]]); spots(k, S, [[.8, PI, .4, .8]], 'panel') },
}
/** The sprayer: a long thick pipe on a black stock, green where the gas comes out. */
const sprayer = k => {
  k.at(0, .28, 0, () => { k.lathe([[0, -2.4], [.3, -2.4], [.42, -2.25], [.42, 1.2], [.5, 1.3], [.5, 1.75], [.42, 1.85], [.42, 3.2]], { axis: 'z', n: 14, m: 'metal', hi: [1, 4] }); k.lathe([[.42, 3.2], [.6, 3.3], [.62, 4.7], [.52, 4.8], [.4, 4.8], [.36, 4.1], [0, 4.1]], { axis: 'z', n: 14, m: 'glow' }); for (const z of [-1.4, -.4]) k.lathe([[.4, z], [.48, z + .04], [.48, z + .2], [.4, z + .24]], { axis: 'z', n: 14, m: 'trim' }) })
  slice(k, [[-1.2, .0], [2.2, .0], [2.2, -.38], [1.4, -.5], [-.2, -.42], [-1.2, -.3]], .56, { m: 'rubber', b: .1 }); k.at(0, -.75, -.1, () => k.box(.44, 1.1, .5, { m: 'rubber', b: .1 }), [.25, 0, 0]); k.at(0, -.85, 1.7, () => k.box(.46, 1.0, .5, { m: 'rubber', b: .1 }))
}
models['cnc-td.nod.chem-warrior'] = { paint: { main: '#c3c7d1', panel: '#6f7686', trim: '#3fa535', frame: '#3d4049', metal: '#a2a8b2', rubber: '#26272d', glow: '#8cf03c', accent: '#dba27e', ink: '#101114', glass: '#a5d2d8' }, build: (rig, u) => trooper(rig, u, chem, { two: { at: [-1.2, .55, 1.75], rot: [-.04, .34, 0], draw: sprayer, grip: [0, -.8, -.1], grip2: { at: [0, -.8, 1.7], bar: [0, 1, 0], back: [1, 0, .2] }, mouth: [[0, .28, 4.9]] } }) }

// ---------------------------------------------------------------- Engineer: a stout man in a yellow hard hat and a white shirt with braces, a red wrench in one hand and a red toolbox in the other
const engineer = {
  ...palm('accent'),
  bones: { ...MAN, chest: .12, look: -.1, shoulder: [2.05, 2.55, 0], stride: 5 },
  thigh(k, a) { cloth(k, [[-.4, 0, .9, .96, .9], [.6, 0, 1.0, 1.04, 1.0], [a, .02, .86, .92, .86]]); k.at(1.0, -.9, .05, () => k.box(.3, .95, 1.0, { m: 'main', b: .1 })) },
  shin(k, b) { cloth(k, [[-.25, .02, .86, .92, .86], [.35, .04, .94, .98, .92], [b - .55, .02, .84, .9, .86], [b - .4, .02, .8, .86, .82]]); stack(k, [[-b - .2, .64, .7, -.04], [-b + .7, .7, .76]], { m: 'rubber' }) },
  boot(k, h) { boot(k, h, { m: 'rubber', w: .74, l: 1.7 }) },
  pelvis(k) {
    cloth(k, [[-.35, 0, 1.6, 1.24, 1.06], [.4, 0, 1.64, 1.22, 1.12], [1.0, 0, 1.24, 1.0, 1.0]], { n: 18 }); stack(k, [[-.14, 1.7, 1.34], [-.06, 1.78, 1.42], [.34, 1.78, 1.42], [.42, 1.7, 1.34, 0, true]], { m: 'frame', n: 18 }); k.at(0, .14, 1.42, () => k.box(.6, .48, .14, { m: 'metal', b: .06 }))
    k.mirror(() => { k.at(1.22, -.2, 1.12, () => k.box(.8, .95, .5, { m: 'frame', b: .1 }), [0, .55, 0]); k.at(1.84, -.25, 0, () => k.box(.4, .9, .9, { m: 'frame', b: .1 })) }); k.at(-1.5, .55, .95, () => k.box(.2, 1.0, .2, { m: 'metal', b: .04 }), [0, .5, .1])
  },
  torso(k) {
    // a white shirt over a good belly
    const S = cloth(k, [[-3.2, 0, .8, .66, .66], [-2.95, 0, 1.56, .95, .92], [-2.45, 0, 1.94, 1.24, 1.12], [-1.4, .04, 1.84, 1.44, 1.14], [-.5, .06, 1.76, 1.48, 1.08], [.1, 0, 1.64, 1.26, 1.04]], { n: 20, m: 'metal' })
    k.mirror(() => cover(k, S, { u: [.85, 4.95], v: [.5, .78], h: .14, m: 'frame', b: .04, na: 8, nb: 1 })); k.mirror(() => cover(k, S, { u: [.85, 4.95], v: [PI - .62, PI - .34], h: .14, m: 'frame', b: .04, na: 6, nb: 1 }))
    k.lathe([[.6, 2.85], [.84, 2.88], [.94, 3.14], [.76, 3.26]], { n: 14, m: 'metal', soft: true }); k.one(() => { for (const y of [.5, 1.1, 1.7]) k.at(0, y, 1.5 - Math.max(0, y - .9) * .16, () => k.lathe([[.09, 0], [.07, .06], [0, .07]], { axis: 'z', n: 8, m: 'frame' })) }); k.at(1.05, 1.9, 1.28, () => k.box(.7, .66, .12, { m: 'metal', b: .05 }), [-.1, .42, 0])
  },
  head(k) {
    face(k)
    // a short dark beard around the mouth
    stack(k, [[-.06, .3, .28, .52], [.12, .5, .5, .42], [.42, .6, .62, .32], [.52, .54, .56, .3]], { m: 'rubber', n: 14 }); k.at(0, .74, 1.06, () => k.box(.62, .13, .16, { m: 'rubber', b: .04 })); k.at(0, .56, 1.0, () => k.box(.34, .12, .16, { m: 'accent', b: .03 })); stack(k, [[.9, .82, .84, -.16], [1.5, .84, .88, -.12]], { m: 'rubber' })
    // the hard hat: a peak in front and three ridges over the crown
    k.at(0, 1.56, -.1, () => { k.at(0, 0, 0, () => dome(k, 1.06, 1.0, { m: 'panel', n: 22 }), [0, 0, 0], [1, 1, 1.12]); k.at(0, -.04, .1, () => k.lathe([[1.0, -.08], [1.2, -.08], [1.2, .04], [1.04, .12]], { n: 22, m: 'panel', hi: [1] }), [0, 0, 0], [1, 1, 1.12]); k.at(0, -.06, 1.1, () => k.plate(both([[.8, -.2], [.66, .22], [.36, .4]]), .14, { m: 'panel', b: .05 }), [.02, 0, 0]); for (const x of [-.4, 0, .4]) k.at(x, 0, 0, () => slice(k, row(9, (i, t) => { const a = -.18 + t * (PI + .1), q = Math.sqrt(1 - x * x * .7); return [Math.cos(a) * 1.24 * q, Math.max(.05, Math.sin(a) * 1.12 * q)] }).concat([[-1.0, 0], [1.0, 0]]), .2, { m: 'panel', b: .05 })) }, [-.1, 0, 0])
  },
  pad() {},
  upper(k, a) { cloth(k, [[-.35, 0, .7, .76, .76], [.1, 0, .92, .94, .92], [a * .7, 0, .88, .92, .88]], { m: 'metal' }); stack(k, [[-a - .1, .66, .7], [-a * .6, .68, .72]], { m: 'accent' }) },
  fore(k, b) { cloth(k, [[-.2, 0, .68, .72, .72], [.6, 0, .74, .78, .74], [b, 0, .5, .54, .52]], { m: 'accent' }) },
}
/** A pipe wrench: a red handle, steel jaws. */
const wrench = k => { k.at(0, .7, 0, () => k.box(.46, 2.9, .54, { m: 'trim', b: .1 })); k.at(0, 2.2, .1, () => { k.box(.54, .9, .74, { m: 'trim', b: .1 }); k.at(0, .7, .2, () => k.box(.4, .9, .4, { m: 'metal', b: .06 })); k.at(0, 1.1, .55, () => k.box(.4, .36, 1.1, { m: 'metal', b: .06 })); k.at(0, .42, .72, () => k.box(.4, .3, .66, { m: 'metal', b: .06 })) }) }
const toolbox = k => { k.at(0, -1.75, 0, () => { k.box(1.3, 1.35, 3.0, { m: 'trim', b: .14 }); k.at(0, .66, 0, () => k.box(1.42, .3, 3.1, { m: 'trim', b: .1 })); k.at(.7, .2, 0, () => k.one(() => { for (const z of [-.9, .9]) k.at(0, .2, z, () => k.box(.14, .5, .34, { m: 'metal', b: .04 })) })) }); for (const z of [-.8, .8]) k.at(0, -.5, z, () => k.box(.2, 1.1, .2, { m: 'metal', b: .04 })); k.at(0, 0, -.95, () => k.rod(.18, 1.9, { m: 'rubber' })) }
models['cnc-td.shared.engineer'] = { paint: { main: '#c9a866', panel: '#f7c21d', trim: '#d92f24', frame: '#6b4426', metal: '#e9ecec', rubber: '#3a2a20', glow: '#fff3c4', accent: '#e6aa82', ink: '#15110f', glass: '#9ec3d6' }, build: (rig, u) => trooper(rig, u, engineer, {
  right: { at: [-3.1, .5, 1.5], rot: [.3, .5, .42], draw: wrench, grip: { at: [0, 0, 0], bar: [0, 1, 0], pole: [-1, -.7, -.3] }, swing: .1 }, left: { at: [3.0, -.7, .9], rot: [0, -.25, 0], draw: toolbox, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, -.2, 0], pole: [1, 0, -.6] }, swing: .2 } }) }
