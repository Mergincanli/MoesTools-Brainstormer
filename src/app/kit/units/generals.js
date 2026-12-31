// Command & Conquer: Generals and Zero Hour: China in dark olive with red, the USA in sand, grey or green with blue, and the GLA with patched civilian trucks and bright green paint.
import { rect, both, scaled, star, oval } from '../shape.js'
import { ball, dome, fin, hull, lerp, nozzle, onWing, sec, sheet, skin, wing } from '../forms.js'
import { afloat, spinner, tracks, trooper, tyre, wheels } from '../frames.js'
import { cover, form, hide, on, taper } from '../beasts.js'
import { band, block, boot, cloth, face, front, MAN, palm, slice, spots, stack } from './ra2.js'

export const models = {}
const PI = Math.PI
/** A slanted pane or plate through corners [x, y, z], h thick towards n. */
const pane = (k, p, n, h = .1, m = 'glass') => skin(k, [p, p.map(a => a.map((x, i) => x + n[i] * h))], { m })
/** A dark band along the front edge of a wing, over its top. w: how wide. */
const lip = (k, st, w = .75) => skin(k, st.map(([x, y, a, , t]) => [[x, y - .06, a + .12], [x, y + t * .5 + .05, a - .14], [x, y + t * .47 + .06, a - w], [x, y, a - w]]), { m: 'frame' })

// ---------------------------------------------------------------- Overlord: a whale of a tank on four tracks, a turret as wide as the hull, a sloping cab between two long barrels with red bands and red slotted muzzles, and the twin Gattling on the roof
models['generals.china.overlord'] = { paint: { main: '#747a55', trim: '#8f9469', panel: '#d3211c', frame: '#454a38', metal: '#a3a694', rubber: '#2c2d28', glow: '#ffb03c', accent: '#d8d6bc', ink: '#12130e', glass: '#b9c4c4' }, build(rig) {
  const hub = (k, r) => { k.lathe([[0, 0], [r - .04, 0], [r, .05], [r, .42], [r - .12, .48], [r * .7, .48], [r * .62, .32], [r * .36, .32], [r * .3, .52], [0, .56]], { axis: 'x', m: 'trim', n: 14, hi: [3] }) }
  for (const z of [3.5, -3.35]) tracks(rig, { half: 3.75, z, l: 6.5, w: 1.5, n: 4, r: .62, front: [.66, .62], back: [.66, .62], rollers: 0, pad: .74, hub })
  rig.add('body', null, k => {
    // the hull hangs between the tracks; its nose runs down flat and ends in two points
    hull(k, [sec(-6.5, [2.3, 2.5], [2.85, 2.1, 1.4], [2.2, 1.0]), sec(-5.8, [2.5, 3.0], [2.9, 2.6, 1.3], [2.2, .8]), sec(2.4, [2.5, 3.0], [2.9, 2.6, 1.3], [2.2, .8]), sec(3.2, [2.45, 2.75], [2.9, 2.4, 1.3], [2.2, .8]), sec(6.5, [2.4, 1.75], [2.85, 1.5, 1.0], [2.2, .8])], { m: 'main' })
    k.mirror(() => {
      sheet(k, [[.25, 1.85, 6.3], [2.75, 1.85, 6.3], [2.75, 1.35, 7.5], [2.25, 1.35, 7.5], [.75, 1.5, 6.95]], .5, { m: 'main' })
      k.at(1.3, 2.3, 5.0, () => k.plate([[-.95, -1.2], [.95, -1.2], [.95, 1.0], [-.95, 1.0]], .2, { m: 'trim', b: .07 }), [.31, 0, 0])
      // the mud guards: a shelf over the inner half of the tracks, red beside the turret
      k.at(3.2, 2.62, 3.3, () => k.box(.8, .26, 5.8, { m: 'frame', b: .08 })); k.at(3.2, 2.62, -3.4, () => k.box(.8, .26, 6.0, { m: 'frame', b: .08 }))
      k.at(3.55, 2.86, -1.9, () => k.box(1.3, .3, 3.0, { m: 'panel', b: .1 }))
      k.at(1.5, 1.8, -6.6, () => k.box(1.3, .7, .3, { m: 'frame', b: .08 }))
    })
    // the driver's block with its two slits
    k.at(0, 2.7, 3.3, () => { slice(k, [[-1.0, 0], [-1.0, .85], [.2, .85], [.8, -.2]], 4.4, { m: 'trim' }); k.mirror(() => k.at(1.05, .42, .52, () => k.box(1.5, .4, .16, { m: 'ink', b: .03 }), [-.52, 0, 0])) })
  })
  const tur = rig.node(null, [0, 3.0, -2.0])
  rig.add('turret', tur, k => {
    k.lathe([[2.5, -.05], [2.5, .2], [2.3, .32], [0, .32]], { n: 26, m: 'frame', hi: [1] })
    // the back block: eight sided, as wide as the tank
    const p = both([[1.2, 1.5], [3.45, 1.5], [3.85, 1.0], [3.85, -2.3], [2.3, -4.5]])
    k.loft([{ y: .25, p: scaled(p, .9, .92, 0, -.1) }, { y: .7, p }, { y: 1.5, p }, { y: 1.88, p: scaled(p, .9, .9, 0, -.12) }, { y: 2.0, p: scaled(p, .87, .87, 0, -.14), hi: true }], { m: 'main' })
    k.mirror(() => {
      k.at(2.55, 1.99, -.7, () => { k.plate(rect(1.3, 2.7, .12), .12, { m: 'trim', b: .05 }); k.at(0, .1, 0, () => k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, -1.0 + i * .4, () => k.box(.95, .1, .18, { m: 'ink', b: 0 })) })) })
      k.at(3.86, 1.1, -.6, () => { k.lathe([[.5, 0], [.5, .16], [.34, .22], [.3, .1], [0, .1]], { axis: 'x', n: 14, m: 'trim', hi: [1] }) })
      k.at(3.86, 1.1, 0, () => k.box(.14, .7, .3, { m: 'frame', b: .04 }))
    })
    k.at(0, 2.0, -.75, () => k.plate(star(1.0), .08, { m: 'panel', b: 0 }), [0, 0, 0])
    // the cab: it stands higher than the block and slopes down between the guns
    hull(k, [sec(.4, [.95, 3.0], [1.35, 2.2, .7], [1.2, .3]), sec(1.7, [.95, 3.15], [1.35, 2.3, .7], [1.2, .3]), sec(5.0, [.98, 1.95], [1.3, 1.5, .6], [1.15, .2]), sec(6.0, [.98, 1.75], [1.3, 1.45, .6], [1.15, .3])], { m: 'trim' })
    k.at(0, 2.6, 3.4, () => { k.plate(rect(1.5, 2.2, .2), .1, { m: 'main', b: .04 }); k.at(0, .1, 0, () => { k.lathe([[.58, 0], [.58, .12], [.44, .2], [0, .22]], { n: 16, m: 'metal', hi: [1] }); k.box(1.4, .16, .2, { m: 'frame', b: .04 }); k.at(0, 0, 0, () => k.box(.2, .16, 1.4, { m: 'frame', b: .04 })) }) }, [.35, 0, 0])
    k.at(0, 1.15, 6.02, () => { k.box(2.1, .8, .2, { m: 'ink', b: .03 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(-.84 + i * .28, 0, .1, () => k.box(.13, .74, .16, { m: 'metal', b: 0 })) }) })
    k.mirror(() => k.at(.45, 1.86, 5.45, () => k.box(.5, .14, .34, { m: 'glow', b: .04 }), [.1, 0, 0]))
    // the commander's sight on a red foot
    k.at(0, 3.3, 1.35, () => { k.box(.6, .5, .6, { m: 'panel', b: .1 }); k.at(0, .62, -.15, () => { k.box(1.35, .95, .2, { m: 'metal', b: .07 }); k.at(0, 0, .11, () => k.box(1.05, .66, .06, { m: 'glass', b: .02 })) }, [-.35, .25, 0]) })
  })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 1.3, 2], () => k.mirror(() => k.at(2.42, 1.15, 1.3, () => {
    // a thick sleeve, a red band, a long barrel with seams, and the slotted muzzle
    k.lathe([[.92, 0], [.92, .3], [.8, .42], [.72, 2.6]], { axis: 'z', n: 16, m: 'main', hi: [1] })
    k.lathe([[.72, 2.5], [.86, 2.58], [.84, 3.2], [.66, 3.3]], { axis: 'z', n: 8, m: 'panel', hi: [1] })
    k.lathe([[.54, 3.2], [.49, 5.0], [.54, 5.02], [.54, 5.2], [.47, 5.22], [.43, 6.6], [.48, 6.62], [.48, 6.8], [.41, 6.82], [.38, 8.1]], { axis: 'z', n: 14, m: 'trim' })
    k.lathe([[.38, 7.8], [.6, 8.1], [.64, 8.3], [.54, 10.3], [.44, 10.4], [.3, 10.4], [.3, 10.1], [0, 10.1]], { axis: 'z', n: 12, m: 'panel', hi: [1, 4] })
    k.one(() => { for (const z of [8.65, 9.1, 9.55]) for (const a of [.35, 1.2, PI - .35, PI - 1.2, -.6, PI + .6]) k.at(Math.cos(a) * .57, Math.sin(a) * .57, z, () => k.box(.14, .4, .24, { m: 'ink', b: 0 }), [0, 0, a]) })
  }, [-.02, 0, 0]))))
  rig.main = { ...gun, mouth: [[2.42, 1.35, 11.7], [-2.42, 1.35, 11.7]] }
  const two = rig.add('secondary', tur, k => k.at(0, 1.98, -3.0, () => {
    // the Gattling: a low house with a slit, an arm at each side, a drum with four barrels in a red ring
    k.loft([{ y: 0, p: rect(2.5, 2.3, .4) }, { y: .75, p: rect(2.2, 2.0, .35) }, { y: .95, p: rect(1.8, 1.6, .3), hi: true }], { m: 'trim' }); k.at(0, .5, 1.05, () => k.box(1.3, .3, .2, { m: 'ink', b: .03 }), [-.2, 0, 0])
    k.at(0, 1.35, 0, () => k.box(2.2, .55, .8, { m: 'frame', b: .12 }))
    k.moving('recoil', [0, 1.4, 0], () => k.mirror(() => k.at(1.0, 1.55, .1, () => {
      k.lathe([[0, -1.0], [.4, -1.0], [.52, -.85], [.52, .7], [.42, .9], [0, .9]], { axis: 'z', n: 14, m: 'metal', hi: [1, 3] })
      for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.at(Math.cos(a) * .25, Math.sin(a) * .25, .8, () => k.lathe([[.15, 0], [.15, 2.2], [.07, 2.2], [0, 2.1]], { axis: 'z', n: 8, m: 'rubber' })) }
      k.lathe([[.3, 1.75], [.5, 1.8], [.5, 2.25], [.3, 2.3]], { axis: 'z', n: 12, m: 'panel', hi: [1] })
      k.at(-.1, .5, -.4, () => k.box(.5, .4, .9, { m: 'trim', b: .1 }))
    }, [-.16, 0, 0])))
  }))
  rig.second = { ...two, mouth: [[1.0, 3.8, -.3], [-1.0, 3.8, -.3]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Battle Bus: a long bush van with a flat nose, broken windows, rails of bright green along the roof, a rusty net full of cargo on it, the spare wheel on the grille and a bumper of tread plate
models['generals.gla.battle-bus'] = { paint: { main: '#cfb873', trim: '#a8743a', panel: '#2fbf2d', frame: '#57492f', metal: '#a4a295', rubber: '#312f2b', glow: '#fff3c0', accent: '#f4eed8', ink: '#14120e', glass: '#4c4f45' }, build(rig) {
  const look = (k, r, w) => { tyre(k, r, w, { blocks: 16 }); k.lathe([[r * .62, w * .2], [r * .62, w * .42], [r * .52, w * .44], [r * .46, w * .28], [r * .24, w * .3], [r * .2, w * .5], [0, w * .52]], { axis: 'x', n: 16, m: 'accent', hi: [1] }); k.lathe([[r * .46, w * .3], [r * .24, w * .32]], { axis: 'x', n: 16, m: 'frame' }); k.lathe([[r * .62, -w * .4], [0, -w * .4]], { axis: 'x', n: 14, m: 'frame' }) }
  wheels(rig, { at: [[2.2, 3.55, 1.2, 1.0], [2.2, -2.85, 1.2, 1.0]], look })
  rig.add('body', null, k => {
    const arch = (z, r = 1.5) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [z + Math.cos(a) * r, 1.2 + Math.sin(a) * r * .98] })
    slice(k, [[6.15, 1.75], [5.25, 1.5], ...arch(3.55), [1.9, 1.5], [-1.2, 1.5], ...arch(-2.85), [-4.5, 1.5], [-6.15, 1.8], [-6.4, 3.75], [3.05, 3.8], [5.95, 3.3], [6.15, 3.05]], 5.2, { m: 'main', b: .1 })
    k.at(0, 1.55, 0, () => k.box(3.4, .9, 11.6, { m: 'frame', b: .1 }))
    // the upper half leans in to the roof
    const ring = (y, w, z0, z1, c = .3, hi) => ({ y, p: [[-w + c, z0], [w - c, z0], [w, z0 + c], [w, z1 - c * .4], [w - c * .4, z1], [-w + c * .4, z1], [-w, z1 - c * .4], [-w, z0 + c]], hi })
    k.loft([ring(3.72, 2.58, -6.35, 3.05), ring(5.75, 2.12, -5.75, 1.6), ring(6.02, 1.9, -5.5, 1.35, .25, true)], { m: 'main' })
    const n = [.975, .22, 0], at = (z, t) => [lerp(2.58, 2.12, t), lerp(3.72, 5.75, t), z]
    k.mirror(s => {
      // windows shot to pieces: pale splinters around a black hole
      const jag = (z0, z1, m) => { const a = .16, b = .86, c = (z0 + z1) / 2, d = (a + b) / 2, N = 16; pane(k, Array.from({ length: N }, (_, i) => { const q = i / N * PI * 2 + .1, r = (i % 2 ? .97 : .66) + .14 * Math.sin(i * 5.3 + z0 * 3 + s), f = Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))); return at(c + Math.cos(q) / f * r * (z1 - z0) / 2 * .97, d + Math.sin(q) / f * r * (b - a) / 2 * .97) }), n, .12, m) }
      for (const [z0, z1] of [[-1.15, .72], [-3.2, -1.38], [-5.35, -3.43]]) { pane(k, [at(z0, .1), at(z1, .1), at(z1, .9), at(z0, .9)], n, .05, 'trim'); pane(k, [at(z0 + .1, .16), at(z1 - .1, .16), at(z1 - .1, .84), at(z0 + .1, .84)], n, .09, 'accent'); jag(z0 + .1, z1 - .1, 'ink') }
      pane(k, [at(.98, .1), at(2.55, .1), at(1.62, .88), at(.98, .88)], n, .05, 'frame'); pane(k, [at(1.1, .16), at(2.3, .16), at(1.55, .8), at(1.1, .8)], n, .09, 'ink')
      // a dark line under the windows, and plates of any size riveted over the holes
      k.at(2.62, 3.12, -.2, () => k.box(.1, .22, 12.0, { m: 'frame', b: .03 })); k.at(2.62, 2.88, -.2, () => k.box(.1, .14, 11.9, { m: 'accent', b: .02 }))
      const plate = (y, z, h, l, m, a = 0) => k.at(2.6, y, z, () => { k.box(.24, h, l, { m, b: .06 }); k.bolts([-1, 1].flatMap(i => [-1, 1].map(j => [.12, i * (h / 2 - .18), j * (l / 2 - .18)])), .09, { dir: 'x', m: 'frame' }) }, [a, 0, 0])
      plate(2.45, .45, 1.45, 1.95, 'metal', -.07); plate(3.35, -.85, .85, 1.0, 'trim', .1); plate(2.75, -5.35, 1.35, 1.35, 'trim', .03)
      // the green paint: along the roof and on the front wings
      k.at(2.0, 6.0, -1.9, () => k.box(.34, .26, 7.2, { m: 'panel', b: .07 }), [0, 0, -.5]); k.at(2.44, 3.6, 4.5, () => k.box(.42, .24, 2.9, { m: 'panel', b: .06 }), [.17, 0, -.2])
      k.at(2.85, 4.0, 2.75, () => { k.box(.5, .8, .2, { m: 'trim', b: .06 }); k.at(-.3, -.3, 0, () => k.box(.4, .12, .12, { m: 'frame', b: .02 })) }, [0, -.3, 0])
      k.at(1.95, 2.75, 6.15, () => k.lathe([[.36, 0], [.36, .12], [.26, .14], [0, .16]], { axis: 'z', n: 12, m: 'glow' }))
      // the door in the back is split
      k.at(1.2, 2.7, -6.32, () => k.box(2.0, 1.7, .16, { m: 'trim', b: .06 }), [.1, 0, 0]); k.at(.95, 4.7, -6.1, () => k.box(1.5, 1.1, .14, { m: 'ink', b: .05 }), [-.29, 0, 0])
    })
    // a steel plate with a slit where the windscreen was
    k.at(0, 4.76, 2.36, () => { k.plate([[-1.95, -1.0], [1.95, -1.0], [2.25, 1.0], [-2.25, 1.0]], .16, { m: 'trim', b: .06 }); k.at(0, .16, .05, () => { k.plate(rect(2.9, .95, .12), .1, { m: 'main', b: .04 }); k.at(0, .06, 0, () => k.plate(rect(2.3, .5, .06), .1, { m: 'glass', b: 0 })) }); k.bolts([[-1.75, .16, -.8], [1.75, .16, -.8], [-2.0, .16, .78], [2.0, .16, .78]], .11) }, [.965, 0, 0])
    k.at(0, 3.57, 4.5, () => {
      k.plate([[-2.05, -1.35], [2.05, -1.35], [1.95, 1.4], [-1.95, 1.4]], .16, { m: 'main', b: .07 }); k.at(0, .15, -.95, () => k.one(() => { for (const x of [-1.5, -.9, -.3, .3, .9, 1.5]) k.at(x, 0, 0, () => k.box(.44, .08, .3, { m: 'ink', b: 0 })) }))
      k.at(0, .15, .35, () => { k.plate(rect(2.1, 1.0, .1), .12, { m: 'trim', b: .05 }); k.at(0, .12, 0, () => k.one(() => { for (const x of [-.6, -.3, 0, .3, .6]) k.at(x, 0, 0, () => k.box(.14, .08, .55, { m: 'ink', b: 0 })) })) })
    }, [.17, 0, 0])
    // the nose: a dark grille behind the spare wheel, and the bumper bent to a point
    k.at(0, 2.55, 6.12, () => { k.box(3.1, 1.0, .16, { m: 'ink', b: .03 }); k.one(() => { for (const y of [-.32, 0, .32]) k.at(0, y, .1, () => k.box(3.0, .12, .1, { m: 'metal', b: 0 })) }) })
    k.at(-.35, 2.95, 6.62, () => { look(k, 1.18, .95) }, [0, -PI / 2, -.12])
    k.mirror(() => k.at(1.42, 1.45, 6.75, () => { k.box(3.0, .95, .34, { m: 'metal', b: .07 }); k.one(() => { for (let i = 0; i < 7; i++) for (const y of [-.22, .22]) k.at(-1.2 + i * .4 + (y > 0 ? .1 : -.1), y, .18, () => k.box(.09, .34, .04, { m: 'frame', b: 0 }), [0, 0, (i % 2 ? 1 : -1) * .75]) }) }, [0, .16, 0]))
    k.mirror(() => k.at(1.3, 1.5, 6.3, () => k.box(.4, .5, .9, { m: 'frame', b: .05 })))
    // the roof: slats in front, the net with its load behind
    k.at(0, 6.0, -.7, () => { k.plate(rect(2.2, 2.0, .1), .14, { m: 'trim', b: .05 }); k.at(0, .13, 0, () => k.one(() => { for (const z of [-.65, -.22, .22, .65]) k.at(0, 0, z, () => k.box(1.8, .08, .2, { m: 'ink', b: 0 })) })) })
    const lump = (x, z) => .72 * Math.pow(Math.max(0, 1 - Math.abs(x / 1.6) ** 3), .7) * Math.pow(Math.max(0, 1 - Math.abs(z / 1.75) ** 3), .7) * (1 + .3 * Math.sin(x * 3.4 + z * 2.6))
    k.at(0, 6.0, -3.75, () => {
      skin(k, Array.from({ length: 9 }, (_, i) => { const z = -1.7 + i * .425; return [[1.6, -.1, z], ...Array.from({ length: 9 }, (_, j) => { const x = 1.6 - j * .4; return [x, lump(x, z) * .9, z] }), [-1.6, -.1, z]] }), { m: 'rubber', soft: true })
      k.one(() => { for (let i = 0; i < 6; i++) { const q = -1.45 + i * .58; k.tube(Array.from({ length: 7 }, (_, j) => { const z = -1.8 + j * .6; return [q, lump(q, z) + .04, z] }), .1, { m: 'trim', n: 6, step: 2 }); k.tube(Array.from({ length: 7 }, (_, j) => { const x = -1.65 + j * .55; return [x, lump(x, q * 1.08) + .04, q * 1.08] }), .1, { m: 'trim', n: 6, step: 2 }) } })
    })
  })
  rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Technical: an old yellow pickup with a green roof and the spare wheel on its bonnet, the tailgate down, and a man in a headscarf behind a heavy machine gun on a post in the bed
models['generals.gla.technical'] = { paint: { main: '#dcaa48', trim: '#a9643a', panel: '#2fb52e', frame: '#59582f', metal: '#b9bbb6', rubber: '#2e2d2b', glow: '#fff6d0', accent: '#efe9d8', ink: '#14120f', glass: '#5f7078' }, build(rig) {
  wheels(rig, { at: [[2.15, 3.55, 1.25, 1.05], [2.15, -3.3, 1.25, 1.05]], look(k, r, w) { tyre(k, r, w, { blocks: 16 }); k.lathe([[r * .62, w * .2], [r * .62, w * .42], [r * .54, w * .46], [r * .48, w * .24], [r * .26, w * .3], [r * .2, w * .52], [0, w * .54]], { axis: 'x', n: 16, m: 'metal', hi: [1] }); k.lathe([[r * .62, -w * .4], [0, -w * .4]], { axis: 'x', n: 14, m: 'frame' }) } })
  const bed = 2.25
  rig.add('body', null, k => {
    const arch = (z, r = 1.55) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [z + Math.cos(a) * r, 1.25 + Math.sin(a) * r * .95] })
    k.at(0, 1.5, 0, () => k.box(3.2, .8, 11.2, { m: 'rubber', b: .1 }))
    slice(k, [[5.75, 1.7], [5.2, 1.6], ...arch(3.55), [1.9, 1.5], [-.75, 1.5], [-.75, 3.5], [2.6, 3.62], [5.5, 3.35], [5.75, 3.1]], 4.9, { m: 'main', b: .12 })
    k.mirror(s => {
      // the side of the bed and what runs along the whole flank: a ridge above, a pale strip, a dark sill, patches of rust
      k.at(2.27, 0, 0, () => slice(k, [[-.7, 1.5], [-1.65, 1.5], ...arch(-3.3), [-4.95, 1.6], [-5.75, 1.75], [-5.85, 3.5], [-.7, 3.5]], .38, { m: 'main', b: .1 }))
      k.at(2.4, 3.32, -.05, () => k.box(.3, .34, 11.0, { m: 'main', b: .12 })); k.at(2.47, 2.95, -.05, () => k.box(.12, .2, 11.3, { m: 'accent', b: .03 }))
      for (const [z, l, h, y] of s > 0 ? [[.55, 1.3, 1.1, 2.2], [-.2, .6, .8, 2.0], [5.35, .5, .7, 2.3]] : [[1.0, 1.0, 1.1, 2.2], [-5.35, .6, .8, 2.3]]) k.at(2.46, y, z, () => k.box(.08, h, l, { m: 'trim', b: .03 }))
      k.at(2.48, 2.45, .7, () => k.box(.1, .12, .5, { m: 'metal', b: .03 }))
      // round lips over the wheels
      for (const z of [3.55, -3.3]) k.one(() => skin(k, Array.from({ length: 11 }, (_, i) => { const a = -.12 + i / 10 * (PI + .24), c = Math.cos(a), q = Math.sin(a); return [[2.3, 1.25 + q * 1.42, z + c * 1.5], [2.62, 1.25 + q * 1.42, z + c * 1.5], [2.62, 1.25 + q * 1.62, z + c * 1.7], [2.3, 1.25 + q * 1.62, z + c * 1.7]] }), { m: 'rubber' }))
      // lamps in square frames
      k.at(1.86, 2.75, 5.76, () => { k.box(.95, 1.0, .14, { m: 'metal', b: .05 }); k.at(0, .06, .05, () => k.lathe([[.36, 0], [.36, .1], [.26, .16], [0, .18]], { axis: 'z', n: 14, m: 'glow', hi: [1] })) })
      k.at(2.27, 2.75, -5.88, () => k.box(.34, .8, .12, { m: 'panel', b: .03 })); k.at(2.75, 3.95, 1.95, () => { k.box(.5, .62, .18, { m: 'metal', b: .06 }); k.at(-.3, -.32, 0, () => k.box(.5, .12, .12, { m: 'rubber', b: .02 })) })
      k.tube([[2.2, 3.2, -5.75], [2.15, 2.4, -7.2]], .08, { m: 'trim', step: 1 })
    })
    // the bed: ribs on the floor, a wall to the cab, the tailgate down on its chains
    k.at(0, bed - .1, -3.3, () => { k.box(4.3, .2, 5.0, { m: 'frame', b: .03 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(-1.65 + i * .55, .12, 0, () => k.box(.24, .1, 4.9, { m: 'metal', b: 0 })) }) })
    k.at(0, 2.85, -.72, () => k.box(4.3, 1.2, .2, { m: 'trim', b: .04 }))
    k.at(0, 2.1, -6.6, () => { k.box(4.5, .26, 1.8, { m: 'main', b: .08 }); k.at(0, .14, 0, () => k.box(3.7, .08, 1.2, { m: 'trim', b: .02 })) }, [-.14, 0, 0])
    k.at(0, 1.5, -6.1, () => k.box(4.9, .55, .5, { m: 'metal', b: .1 }))
    // the grille, and a bumper as thick as a beam
    k.at(0, 2.75, 5.76, () => { k.box(2.7, .95, .14, { m: 'ink', b: .03 }); k.one(() => { for (const y of [-.32, -.11, .11, .32]) k.at(0, y, .09, () => k.box(2.6, .09, .1, { m: 'metal', b: 0 })) }) }); k.at(0, 3.3, 5.72, () => k.box(4.6, .16, .2, { m: 'metal', b: .04 }))
    k.at(0, 1.85, 6.05, () => { k.box(5.2, .72, .55, { m: 'metal', b: .12 }); k.at(0, 0, .28, () => k.box(1.3, .4, .06, { m: 'accent', b: .02 })) })
    // the bonnet with the spare wheel lying on it
    k.at(0, 3.56, 4.0, () => { k.plate(both([[2.1, -1.35], [2.0, 1.6]]), .2, { m: 'main', b: .1 }); k.at(0, .16, -1.12, () => k.one(() => { for (const x of [-1.5, -.9, -.3, .3, .9, 1.5]) k.at(x, 0, 0, () => k.box(.42, .1, .26, { m: 'ink', b: 0 })) })) }, [.09, 0, 0])
    k.at(.25, 4.15, 3.95, () => { k.at(0, 0, 0, () => { tyre(k, 1.3, .85, { blocks: 16 }); k.lathe([[.82, .1], [.82, .36], [.7, .38], [.62, .16], [.34, .2], [.28, .36], [0, .38]], { axis: 'x', n: 16, m: 'metal', hi: [1] }) }, [0, 0, PI / 2]) }, [.09, .3, 0])
    // the cab: panes all round, bullet holes in the screen, the roof green
    const R = (y, w, z0, z1) => ({ y, p: [[-w, z0], [w, z0], [w, z1], [-w, z1]] })
    k.loft([R(3.5, 2.32, -.72, 2.55), R(4.75, 1.96, -.5, 1.3)], { m: 'main' })
    k.loft([R(4.74, 2.0, -.6, 1.36), R(4.9, 2.02, -.62, 1.4), { ...R(5.06, 1.78, -.42, 1.1), hi: true }], { m: 'panel' })
    const F = (x, t) => [x * lerp(2.32, 1.96, t), lerp(3.5, 4.75, t), lerp(2.55, 1.3, t)], fn = [0, .707, .707]
    pane(k, [F(-.92, .1), F(.92, .1), F(.92, .92), F(-.92, .92)], fn, .08); k.one(() => { for (const [x, t] of [[-.5, .66], [.1, .4], [.55, .7]]) { const [a, b, c] = F(x, t); k.at(a, b + .06, c + .06, () => k.plate(star(.24, .08, 6), .05, { m: 'accent', b: 0 }), [PI / 4, 0, 0]) } })
    k.mirror(() => { const S = (z, t) => [lerp(2.32, 1.96, t), lerp(3.5, 4.75, t), z]; pane(k, [S(-.35, .1), S(2.05, .1), S(1.12, .9), S(-.35, .9)], [.96, .28, 0], .07) })
    pane(k, [[-1.7, 3.7, -.7], [1.7, 3.7, -.7], [1.5, 4.6, -.54], [-1.5, 4.6, -.54]], [0, .17, -.98], .07)
  })
  const tur = rig.node(null, [0, bed, -2.55])
  rig.add('turret', tur, k => {
    k.lathe([[.95, 0], [.95, .16], [.8, .24], [0, .24]], { n: 6, m: 'trim', hi: [1] }); k.lathe([[.3, .2], [.24, .5], [.22, 2.75], [0, 2.75]], { n: 10, m: 'metal' })
    // the gunner: olive coat, sand trousers, his scarf around head and neck
    k.at(0, 0, -1.75, () => {
      k.mirror(s => {
        const x = s > 0 ? 1.35 : 1.15, z = s > 0 ? 1.0 : -.7
        k.at(x, .85, z, () => boot(k, .85, { m: 'trim', w: .6, l: 1.45 }))
        hide(k, form([[x, .9, z - .1, .5, .5, .5], [x * .98, 2.2, z * .8, .7, .72, .7], [.95, 3.3, z * .5 + .2, .82, .84, .8], [.8, 4.9, 0, .92, .95, .95]]), { m: 'rubber', n: 12, seg: 2 })
      })
      const C = cloth(k, [[-7.55, 0, .7, .6, .6], [-7.3, 0, 1.6, .95, .95], [-6.7, 0, 1.9, 1.15, 1.1], [-5.6, 0, 1.7, 1.15, 1.1], [-4.7, 0, 1.6, 1.1, 1.05], [-3.9, 0, 1.85, 1.3, 1.25]], { m: 'frame', n: 16 }); band(k, C, 4, .14, 'rubber', .14)
      k.mirror(() => { hide(k, form([[1.75, 7.0, 0, .55, .6, .6], [2.15, 6.6, .3, .74, .74, .74], [2.05, 5.7, 1.5, .64, .64, .64]]), { m: 'frame', n: 12, seg: 3 }); hide(k, form([[2.05, 5.75, 1.4, .66, .66, .66], [1.6, 6.0, 2.4, .56, .56, .56], [1.0, 6.35, 3.3, .44, .44, .44]]), { m: 'frame', n: 12, seg: 3 }); k.at(.86, 6.42, 3.5, () => ball(k, .46, { m: 'trim', n: 10, rings: 7 })) })
      k.at(0, 7.45, .15, () => {
        k.at(0, 0, 0, () => face(k, { skin: 'trim' }))
        stack(k, [[1.12, .86, .95, -.04], [1.3, 1.02, 1.12, -.04], [1.75, 1.04, 1.14, -.08], [2.1, .84, .9, -.14], [2.35, .4, .44, -.18], [2.4, .1, .1, -.18]], { m: 'accent', n: 16 }); stack(k, [[1.34, 1.06, 1.16, -.05], [1.44, 1.14, 1.24, -.05], [1.6, 1.12, 1.22, -.06]], { m: 'metal', n: 16 })
        stack(k, [[-.6, 1.35, 1.2, .02], [-.3, 1.3, 1.25, .08], [.1, 1.0, 1.05, .1], [.42, .84, .95, .1]], { m: 'accent', n: 16 }); hide(k, form([[0, 1.6, -.95, .7, .2, .3], [.1, .6, -1.25, .8, .2, .3], [.15, -.6, -1.4, .6, .16, .2]], [1, 0, 0]), { m: 'accent', n: 10, seg: 3 })
      })
    }, [0, 0, 0], .4)
  })
  const gun = rig.add('main', tur, k => k.at(0, 3.05, .1, () => {
    k.at(0, -.42, 0, () => k.box(.8, .3, 1.0, { m: 'metal', b: .06 })); k.mirror(() => k.at(.42, -.2, 0, () => k.box(.14, .6, .7, { m: 'metal', b: .04 })))
    k.moving('recoil', [0, 0, 1], () => {
      // a fat grey drum of a receiver, a bundle of black barrels, a rusty muzzle, and a shorter tube on top
      k.lathe([[0, -.75], [.42, -.75], [.52, -.62], [.52, 1.05], [.42, 1.2], [0, 1.2]], { axis: 'z', n: 16, m: 'metal', hi: [1, 3] }); k.lathe([[.5, .1], [.57, .14], [.57, .4], [.5, .44]], { axis: 'z', n: 16, m: 'accent' })
      k.lathe([[.34, 1.1], [.34, 1.7], [.24, 1.75], [.24, 3.6], [0, 3.6]], { axis: 'z', n: 12, m: 'rubber' }); for (const a of [.6, 2.54, -PI / 2]) k.at(Math.cos(a) * .28, Math.sin(a) * .28, 1.1, () => k.rod(.1, 1.9, { m: 'rubber', n: 8 }))
      k.lathe([[.26, 3.4], [.4, 3.48], [.44, 4.2], [.36, 4.28], [.22, 4.28], [.22, 4.0], [0, 4.0]], { axis: 'z', n: 14, m: 'trim', hi: [1, 3] })
      k.at(0, .68, .2, () => { k.lathe([[0, 0], [.2, 0], [.24, .06], [.24, 1.4], [.18, 1.45], [0, 1.4]], { axis: 'z', n: 10, m: 'rubber' }); k.at(0, -.2, .5, () => k.box(.16, .3, .5, { m: 'metal', b: .04 })) })
      k.mirror(() => k.tube([[.2, 0, -.7], [.36, .0, -.95], [.36, -.3, -1.0]], .1, { m: 'rubber', step: 2 })); k.at(.78, -.1, .2, () => k.box(.5, .7, .9, { m: 'frame', b: .08 }))
    })
  }))
  rig.main = { ...gun, mouth: [[0, 3.05, 4.4]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Sentry Drone: a little sand tank with blue patches, two brackets that hold a hooded eye with one white lens, a holed machine gun with a blue muzzle under it, a grid at the back and a long whip of an aerial
models['generals.usa.sentry-drone'] = { paint: { main: '#d2c498', trim: '#a99d70', panel: '#2548da', frame: '#5d583f', metal: '#c3c4c2', rubber: '#4b4236', glow: '#ffffff', accent: '#f1efe6', ink: '#14130f', glass: '#dfe9ee' }, build(rig) {
  tracks(rig, { half: 2.15, l: 7.0, w: 1.25, n: 6, r: .46, front: [.12, .44], back: [.12, .42], rollers: 0, pad: .62, hub(k, r) { k.lathe([[0, 0], [r - .03, 0], [r, .04], [r, .34], [r - .1, .4], [r * .62, .4], [r * .5, .26], [r * .3, .26], [r * .26, .46], [0, .48]], { axis: 'x', m: 'trim', n: 12, hi: [3] }) } })
  rig.add('body', null, k => {
    // the hull, low between the tracks, with a black strip down its slanted front
    hull(k, [sec(-3.0, [1.0, 2.0], [1.45, 1.7, .8], [1.1, .5]), sec(.8, [1.0, 2.0], [1.45, 1.7, .8], [1.1, .4]), sec(3.0, [.95, 1.35], [1.4, 1.1, .7], [1.1, .4]), sec(3.7, [.9, .95], [1.3, .85, .6], [1.0, .5])], { m: 'main' })
    k.at(0, 1.72, 1.9, () => k.box(.62, .12, 2.5, { m: 'ink', b: .02 }), [.29, 0, 0]); k.at(0, 1.18, 3.38, () => k.box(.62, .12, .9, { m: 'ink', b: .02 }), [.5, 0, 0])
    k.mirror(() => {
      k.at(.72, 1.17, 3.42, () => k.one(() => { for (const x of [-.2, 0, .2]) k.at(x, .06, 0, () => k.box(.09, .06, .6, { m: 'ink', b: 0 })) }), [.5, 0, 0])
      // the shelf over a track: sand, then blue, then a dark hatch with a white peak
      sheet(k, [[1.25, 1.9, -3.3], [2.95, 1.75, -3.3], [2.95, 1.75, 2.0], [1.25, 1.9, 2.0]], .34, { m: 'trim' }); sheet(k, [[1.25, 1.9, 1.95], [2.95, 1.75, 1.95], [2.9, 1.42, 3.6], [1.25, 1.52, 3.6]], .34, { m: 'trim' })
      sheet(k, [[1.45, 1.98, -.1], [2.97, 1.84, -.1], [2.97, 1.84, 1.5], [1.45, 1.98, 1.5]], .14, { m: 'panel' })
      k.at(2.05, 1.76, 2.65, () => { k.box(1.1, .16, .9, { m: 'ink', b: .02 }); k.at(.05, .06, .25, () => k.loft([{ y: 0, p: [[-.42, -.3], [.42, -.3], [.3, .5], [-.3, .5]] }, { y: .42, p: [[-.06, -.26], [.06, -.26], [.05, -.1], [-.05, -.1]] }], { m: 'accent' })) }, [.2, 0, -.07])
      k.at(2.96, 1.55, -.6, () => k.box(.1, .3, 4.6, { m: 'main', b: .04 }))
    })
    // the deck at the back, blue on top, and the grid that stands on it
    k.at(0, 2.0, -2.9, () => { k.loft([{ y: -.6, p: rect(2.6, 1.6, .2) }, { y: .3, p: rect(3.3, 2.2, .3) }, { y: .45, p: rect(3.2, 2.1, .3), hi: true }], { m: 'main' }); k.at(0, .45, 0, () => k.plate(rect(2.7, 1.7, .2), .1, { m: 'panel', b: .04 })) })
    k.at(0, 2.5, -3.9, () => {
      const w = [-1.75, -1.0, 0, 1.0, 1.75], d = x => .16 * x * x, h = x => 1.7 - .1 * x * x
      k.one(() => { for (const t of [0, .33, .66, 1]) k.tube(w.map(x => [x, h(x) * t, d(x) - t * .25]), .085, { m: 'accent', step: 2, n: 6 }); for (const x of [-1.75, -.88, 0, .88, 1.75]) k.tube([[x, 0, d(x)], [x, h(x), d(x) - .25]], .085, { m: 'accent', n: 6 }) })
    })
    k.at(1.15, 2.4, -2.4, () => { k.lathe([[.2, 0], [.2, .3], [.12, .42], [0, .42]], { n: 10, m: 'metal' }); taper(k, [[0, .3, 0, .11], [0, 1.6, -.1, .1], [0, 3.0, -.55, .08], [0, 4.4, -1.5, .05]], { m: 'rubber', n: 6 }) })
  })
  const tur = rig.node(null, [0, 2.0, -.55])
  rig.add('turret', tur, k => {
    k.lathe([[1.3, -.05], [1.3, .16], [1.15, .24], [0, .24]], { n: 20, m: 'frame', hi: [1] })
    k.mirror(() => {
      // a bracket: a foot like a saddle with a shackle on it, and the post behind that carries the head
      k.at(1.32, 0, 0, () => { slice(k, [[-1.15, .1], [1.35, .1], [1.2, .5], [.75, .62], [.42, 1.75], [-.55, 1.75], [-.95, .62]], .5, { m: 'main', b: .1 }); k.at(.28, 1.0, -.08, () => { k.lathe([[.3, 0], [.3, .1], [.18, .1], [.18, 0]], { axis: 'x', n: 12, m: 'ink' }); k.lathe([[.18, 0], [.16, .04], [0, .05]], { axis: 'x', n: 12, m: 'trim' }) }) })
      k.at(1.12, 0, -.45, () => slice(k, [[-.5, .4], [.35, .4], [.25, 2.75], [-.35, 2.75]], .4, { m: 'trim', b: .08 }))
    })
    // the head: a loaf with a hood over the lens
    k.at(0, 2.75, .1, () => {
      const loaf = (y, w, a, b, hi) => ({ y, p: both([[w * .5, a], [w * .84, a - .16], [w, a - .6], [w, b + .6], [w * .8, b + .2], [w * .45, b]]), hi })
      k.loft([loaf(-.75, .95, 1.05, -.95), loaf(-.45, 1.2, 1.4, -1.25), loaf(.15, 1.26, 1.6, -1.32), loaf(.52, 1.18, 1.5, -1.2), loaf(.8, .95, 1.2, -.92), loaf(.95, .6, .8, -.55, true)], { m: 'main' })
      k.at(0, -.12, 1.42, () => { k.box(1.85, 1.0, .3, { m: 'trim', b: .1 }); k.at(0, 0, .12, () => { k.box(1.6, .78, .14, { m: 'glow', b: .05 }) }) }, [.08, 0, 0])
      k.at(0, .52, 1.5, () => k.box(2.0, .18, .5, { m: 'main', b: .06 }), [.2, 0, 0])
    }, [.12, 0, 0])
  })
  const gun = rig.add('main', tur, k => k.at(0, 1.25, .2, () => {
    k.box(1.5, .5, .9, { m: 'frame', b: .1 })
    k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, 1.0, () => { k.box(.8, .86, 2.4, { m: 'metal', b: .14 }); k.one(() => { for (const z of [-.45, .15, .75]) { k.mirror(() => k.at(.4, .02, z, () => k.lathe([[.22, 0], [.22, .03], [0, .03]], { axis: 'x', n: 12, m: 'ink' }))); k.at(0, .43, z, () => k.lathe([[.22, 0], [.22, .03], [0, .03]], { n: 12, m: 'ink' })) } }) })
      k.at(0, 0, 2.15, () => { k.box(.95, 1.0, .3, { m: 'accent', b: .08 }); k.lathe([[.2, .1], [.18, 1.2]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[.18, .95], [.32, 1.1], [.36, 1.3], [.34, 2.2], [.26, 2.3], [.15, 2.3], [.15, 2.1], [0, 2.1]], { axis: 'z', n: 10, m: 'panel', hi: [2, 4] }) })
    })
  }, [.02, 0, 0]))
  rig.main = { ...gun, mouth: [[0, 1.25, 4.7]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Aurora: a needle on a dart. Long swept edges that bend out to blue wing tips, a red ring behind the nose spike, two fins that lean apart, broad tailplanes, one jet, and one huge bomb under the belly
models['generals.usa.aurora-bomber'] = { paint: { main: '#cdd0d3', trim: '#8a8d98', panel: '#2546d6', frame: '#4c4f5a', metal: '#aab0b8', rubber: '#cf2f27', glow: '#ffb45a', accent: '#f4f5f4', ink: '#121319', glass: '#2f3a52' }, build(rig) {
  const root = afloat(rig, 3.4, .16, .8), W = [[.7, .05, 6.0, -5.5, .62], [2.1, .03, 2.5, -5.3, .5], [3.7, 0, -1.1, -4.9, .36], [7.1, -.08, -4.3, -5.7, .16]], mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
  rig.add('body', root, k => {
    const S = form([[0, .12, 8.6, .12, .12, .12], [0, .14, 7.2, .5, .46, .42], [0, .16, 5.2, .92, .78, .62], [0, .16, 2.6, 1.2, 1.05, .74, 2.2], [0, .14, -.5, 1.28, 1.16, .8, 2.3], [0, .12, -4.2, 1.2, 1.06, .78, 2.3], [0, .1, -7.4, .96, .86, .74]])
    hide(k, S, { m: 'main', n: 18, seg: 3 }); hide(k, S, { m: 'rubber', n: 18, seg: 6, a: .52, b: .92, d: .06 })
    k.at(0, .12, 8.3, () => k.lathe([[.16, 0], [.1, .8], [.05, 2.0], [0, 2.05]], { axis: 'z', n: 8, m: 'frame' }))
    // the canopy: one dark drop in a pale frame
    const C = form([[0, .72, 6.1, .16, .1, .1], [0, .84, 5.3, .5, .36, .3], [0, .98, 4.3, .58, .46, .3], [0, 1.08, 3.2, .3, .16, .2]]); hide(k, C, { m: 'glass', n: 14, seg: 4 }); cover(k, C, { u: [1.94, 2.06], v: [-1.6, 1.6], h: .06, m: 'accent', na: 1, nb: 8, b: .02 })
    // the spine and the plate on it
    skin(k, [[2.9, .16, .1], [1.8, .42, .26], [-3.2, .42, .3], [-6.6, .26, .2]].map(([z, w, h]) => { const y = z > 0 ? 1.12 : z > -4 ? 1.16 : .9; return [[-w, y - .2, z], [-w * .7, y + h, z], [w * .7, y + h, z], [w, y - .2, z]] }), { m: 'trim' }); k.at(0, 1.34, -.6, () => k.box(1.0, .2, 1.3, { m: 'accent', b: .05 }))
    k.mirror(() => {
      wing(k, W, { m: 'main' }); lip(k, W)
      const T = [mix(W[2], W[3], .5), mix(W[2], W[3], 1)].map(([x, y, a, b, t], i) => [x + i * .1, y, a + .14, b - .08, t + .14]); wing(k, T, { m: 'panel' })
      // flaps, an intake slot beside the cockpit, a fairing
      onWing(k, W, .5, .94, () => k.box(1.6, .12, .8, { m: 'trim', b: .04 })); onWing(k, W, .7, .9, () => k.box(.9, .12, .8, { m: 'trim', b: .04 }))
      k.at(1.42, .42, 3.1, () => k.box(.42, .16, 1.1, { m: 'ink', b: .03 }), [.06, .36, -.3]); hide(k, form([[1.75, .34, -1.6, .1, .08, .06], [1.75, .36, -2.6, .3, .26, .2], [1.75, .34, -4.2, .1, .08, .06]]), { m: 'accent', n: 10, seg: 3 })
      // the tailplanes, and the two fins with a blue half
      const H = [[.7, .06, -5.7, -8.3, .3], [2.5, .06, -6.5, -9.2, .24], [4.0, .06, -7.7, -8.9, .14]]; wing(k, H, { m: 'main' }); lip(k, H, .45)
      k.at(.72, .7, 0, () => { fin(k, [[-3.9, -.1], [-7.4, -.1], [-8.9, 2.9], [-7.9, 3.0]], .22, { m: 'accent' }); fin(k, [[-5.6, -.05], [-7.45, -.05], [-8.95, 2.95], [-8.4, 3.02]], .3, { m: 'panel' }) }, [0, 0, -.5])
    })
    k.at(0, .1, -7.0, () => { k.lathe([[.98, -.5], [.98, .3]], { axis: 'z', n: 16, m: 'frame' }); nozzle(k, .92, { len: 1.5 }) }, [0, PI, 0])
    k.at(0, -.85, -.9, () => k.box(.5, .6, 2.2, { m: 'frame', b: .08 }))
  })
  const gun = rig.add('main', root, k => k.moving('recoil', [0, -1.5, -.8], () => {
    hide(k, form([[0, -1.65, 2.3, .06, .06, .06], [0, -1.65, 1.7, .56, .56, .56], [0, -1.65, .6, .78, .78, .78], [0, -1.65, -2.2, .78, .78, .78], [0, -1.65, -3.5, .36, .36, .36]]), { m: 'trim', n: 16, seg: 3 }); hide(k, form([[0, -1.65, .75, .8, .8, .8], [0, -1.65, .3, .82, .82, .82]]), { m: 'panel', n: 16, seg: 1 })
    for (let i = 0; i < 4; i++) k.at(0, -1.65, 0, () => fin(k, [[-2.6, .4], [-3.8, .3], [-3.9, 1.0], [-3.3, 1.0]], .12, { m: 'frame' }), [0, 0, PI / 4 + i * PI / 2])
  }))
  rig.main = { ...gun, mouth: [[0, -2.5, -.6]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Combat Chinook: a long green box of a helicopter with a rotor on a tower at each end, and on both flanks an armoured gun box in sand colour, held by holed girders over the roof
models['generals.usa-air-force.combat-chinook'] = { paint: { main: '#4d7350', trim: '#6d9169', panel: '#2447dc', frame: '#2f3d32', metal: '#c3ced2', rubber: '#26292a', glow: '#ffffff', accent: '#e6dbab', ink: '#10130f', glass: '#c2d0d6' }, build(rig) {
  const root = afloat(rig, 3.3, .2, .8)
  rig.add('body', root, k => {
    const H = [sec(-7.0, [.75, 1.75], [1.1, 1.3, .7], [.7, .3], .2), sec(-5.0, [1.05, 1.85], [1.75, 1.0, -.6], [1.2, -1.0], .3), sec(-3.6, [1.05, 1.85], [1.8, .95, -.95], [1.35, -1.6], .3), sec(4.0, [1.05, 1.85], [1.8, .95, -.95], [1.35, -1.6], .3), sec(5.0, [1.0, 1.7], [1.75, .85, -.95], [1.3, -1.6], .3), sec(6.35, [.95, .4], [1.55, .1, -.95], [1.15, -1.55], .25), sec(7.6, [.6, -.3], [1.05, -.55, -.95], [.8, -1.25], .15)]
    hull(k, H, { m: 'main' })
    // the windscreen: four panes in dark frames, two more at each side
    k.mirror(s => {
      const n = [0, .72, .69], P = (x, t) => [x * lerp(1.12, 1.02, t), lerp(1.7, .4, t), lerp(5.0, 6.35, t)]
      pane(k, [P(0, .12), P(1.0, .12), P(1.0, .86), P(0, .86)], n, .08, 'frame'); for (const [a, b] of [[.05, .45], [.54, .94]]) pane(k, [P(a, .2), P(b, .2), P(b, .78), P(a, .78)], n, .15, 'metal')
      const side = q => [[1.8, .84 - q, 4.45 + q], [1.8, .08 + q, 4.45 + q], [1.66, .02 + q, 5.95 - q * 1.6], [1.77, .8 - q, 5.05 - q * .6]]; pane(k, side(0), [1, .12, .14], .08, 'frame'); pane(k, side(.11), [1, .12, .14], .15, 'metal')
      k.at(1.6, -.5, 5.9, () => k.box(.14, .5, .8, { m: 'ink', b: .04 }), [0, .16, 0]); k.at(.5, -.42, 7.05, () => k.box(.5, .1, .7, { m: 'trim', b: .03 }), [.52, 0, 0])
      // round windows, the blue line, and the fuel tank that swells along the foot of the side
      for (const z of [3.8, 2.7, -4.1]) k.at(1.78, .42, z, () => { k.lathe([[.34, 0], [.34, .1], [.24, .12], [.22, .04], [0, .04]], { axis: 'x', n: 14, m: 'metal', hi: [1] }); k.lathe([[.22, .05], [0, .06]], { axis: 'x', n: 12, m: 'glass' }) })
      skin(k, [[4.0, .3], [3.4, 1], [-4.4, 1], [-5.4, .3]].map(([z, q]) => [[1.7, -.15, z], [1.78 + .16 * q, -.2, z], [1.8 + .75 * q, -1.0, z], [1.8 + .7 * q, -1.35, z], [1.3, -1.6, z]]), { m: 'trim', hi: [1] })
      k.at(1.86, -.06, -.5, () => k.box(.22, .22, 9.4, { m: 'panel', b: .05 }))
      // wheels in pairs under it
      for (const z of [3.0, -4.6]) k.at(1.75, z > 0 ? -1.5 : -1.2, z, () => { k.at(0, -.3, 0, () => k.box(.24, .8, .3, { m: 'metal', b: .04 })); k.mirror(() => k.at(.26, -.75, 0, () => { k.lathe([[0, -.16], [.4, -.16], [.46, -.08], [.46, .08], [.4, .16], [.2, .16], [0, .2]], { axis: 'x', n: 14, m: 'rubber' }) })) })
      // the engine on the shoulder of the tail tower
      k.at(1.45, 2.45, -4.9, () => { k.lathe([[.5, -1.7], [.66, -1.5], [.74, .9], [.66, 1.2], [.52, 1.24]], { axis: 'z', n: 12, m: 'frame', hi: [3] }); k.lathe([[.52, 1.24], [.4, .9], [0, .9]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[.5, -1.7], [.4, -1.4], [0, -1.4]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[.76, -.7], [.8, -.66], [.8, .2], [.76, .24]], { axis: 'z', n: 12, m: 'panel' }) })
      // 74, as on the real ones
      const R = (z, y) => [lerp(1.05, .62, (y - 1.7) / 3.2) + .02, y, z], N = [.99, .13, 0], num = p => pane(k, p.map(([z, y]) => R(z, y)), N, .06, 'accent')
      const digits = [[[[0, 1], [.86, 1], [.86, .76], [0, .76]], [[.58, .8], [.86, .8], [.5, -.25], [.2, -.25]]], [[[1.72, 1], [2.0, 1], [2.0, -.25], [1.72, -.25]], [[1.1, .32], [2.24, .32], [2.24, .06], [1.1, .06]], [[1.1, .32], [1.38, .32], [1.72, 1], [1.46, 1]]]].flat()
      for (const d of digits) num(d.map(([a, b]) => [s > 0 ? -4.05 - a : -6.35 + a, 3.62 + b * .95]))
    })
    // the two towers: a block over the cockpit, a tall fin of a tower at the tail
    k.loft([{ y: 1.6, p: [[-1.05, 1.0], [1.05, 1.0], [1.05, 4.9], [-1.05, 4.9]] }, { y: 3.15, p: [[-.72, 2.1], [.72, 2.1], [.72, 4.55], [-.72, 4.55]] }, { y: 3.35, p: [[-.58, 2.3], [.58, 2.3], [.58, 4.35], [-.58, 4.35]], hi: true }], { m: 'main' }); k.at(0, 2.45, 4.75, () => k.box(.7, .9, .14, { m: 'trim', b: .04 }), [-.2, 0, 0])
    k.loft([{ y: 1.5, p: [[-1.05, -7.2], [1.05, -7.2], [1.05, -2.2], [-1.05, -2.2]] }, { y: 2.6, p: [[-.94, -7.3], [.94, -7.3], [.94, -3.2], [-.94, -3.2]] }, { y: 4.7, p: [[-.64, -6.7], [.64, -6.7], [.64, -4.0], [-.64, -4.0]] }, { y: 4.9, p: [[-.5, -6.5], [.5, -6.5], [.5, -4.2], [-.5, -4.2]], hi: true }], { m: 'main' })
    k.at(0, 1.86, -.7, () => k.box(1.3, .14, 3.0, { m: 'trim', b: .05 }))
    // the gun boxes: a slanted lid, two slits to shoot from, and girders with holes over the roof
    k.mirror(() => k.at(2.3, -.05, -1.3, () => {
      k.loft([{ y: -.95, p: rect(1.3, 4.5, .15) }, { y: .7, p: rect(1.3, 4.5, .15) }, { y: .95, p: scaled(rect(1.0, 4.2, .15), 1, 1, -.12), hi: true }], { m: 'accent' }); k.at(-.1, .95, 0, () => k.plate(rect(.8, 3.3, .1), .12, { m: 'accent', b: .05 }))
      for (const z of [-1.08, 1.08]) k.at(.62, .18, z, () => { k.box(.12, .8, 1.95, { m: 'accent', b: .05 }); k.at(.05, 0, 0, () => k.box(.06, .36, 1.6, { m: 'ink', b: 0 })) }); k.at(.62, -.62, 0, () => k.box(.1, .22, 4.2, { m: 'metal', b: .03 }))
      for (const z of [-2.25, 2.25]) k.one(() => { for (const y of [-.6, -.1, .4]) k.at(0, y, z * 1.0, () => k.box(.5, .2, .06, { m: 'ink', b: 0 })) })
    }))
    for (const z of [.75, -3.3]) {
      const G = [[2.35, .8], [2.35, 1.5], [1.6, 2.35], [-1.6, 2.35], [-2.35, 1.5], [-2.35, .8]]
      for (let i = 0; i < 5; i++) { const [a, b] = G[i], [c, d] = G[i + 1], l = Math.hypot(c - a, d - b); k.at((a + c) / 2, (b + d) / 2, z, () => { k.box(l + .2, .28, .4, { m: 'accent', b: .05 }); k.one(() => { const n = Math.max(1, Math.round(l / .5)); for (let j = 0; j < n; j++) k.at(-l / 2 + (j + .5) * l / n, 0, .2, () => k.box(.2, .15, .04, { m: 'ink', b: 0 })) }) }, [0, 0, Math.atan2(d - b, c - a)]) }
    }
  })
  const rotor = (y, z, speed, from) => { const n = spinner(rig, root, [0, y, z], speed); rig.add('drive', n, k => {
    k.lathe([[.3, -.3], [.3, .05], [.72, .1], [.78, .2], [.62, .38], [0, .46]], { n: 16, m: 'trim', hi: [3] })
    k.around(3, () => { k.at(0, .16, .5, () => k.box(.24, .16, 1.1, { m: 'metal', b: .04 })); k.at(0, .14, 1.1, () => k.plate([[-.22, 0], [.22, 0], [.62, 5.6], [-.62, 5.6]], .12, { m: 'rubber', b: .03, low: true }), [.015, 0, .1]) }, from)
  }) }
  rotor(3.6, 3.35, 4.4, .5); rotor(5.15, -5.35, -4.4, 1.35)
  rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Red Guard: a red cap with a star, red tabs on the collar, a red bedroll across the shoulders, plain olive cloth, and a rifle with a bayonet as long as an arm
const guard = {
  ...palm('accent'),
  bones: { ...MAN, chest: .34, look: -.2, foot: [1.35, 1.05, -.85] },
  thigh(k, a) { cloth(k, [[-.4, 0, .82, .88, .86], [.6, 0, .96, 1.0, .96], [a, .02, .8, .86, .8]]) },
  shin(k, b) {
    cloth(k, [[-.25, .02, .8, .86, .8], [.3, .04, .92, 1.0, .9], [.8, .02, .72, .76, .74]])
    stack(k, [[-b - .2, .58, .66, -.04], [-1.35, .62, .68], [-.72, .74, .8, 0], [-.62, .68, .74, 0, true]], { m: 'rubber' })
  },
  boot(k, h) { boot(k, h, { m: 'rubber', w: .66, l: 1.65 }) },
  pelvis(k) {
    const S = cloth(k, [[-.4, 0, 1.46, 1.06, 1.02], [.4, 0, 1.56, 1.18, 1.1], [1.15, 0, 1.76, 1.34, 1.24]], { n: 18 }); band(k, S, .55, .16, 'trim', .12)
    k.at(0, .13, 1.2, () => k.box(.62, .5, .2, { m: 'metal', b: .06 })); k.mirror(() => k.at(1.05, .02, 1.05, () => k.box(.75, .68, .46, { m: 'trim', b: .1 }), [0, .5, 0]))
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .7, .6, .6], [-2.98, 0, 1.5, .92, .9], [-2.5, 0, 1.86, 1.16, 1.1], [-1.6, 0, 1.8, 1.24, 1.14], [-.7, 0, 1.58, 1.14, 1.06], [0, 0, 1.46, 1.06, 1.02]], { n: 20 })
    // the buttons down the middle, two pockets, the open collar with its red tabs
    cover(k, S, { u: [1.1, 4.95], v: [-.06, .06], h: .07, m: 'frame', b: .02, na: 6, nb: 1 }); k.mirror(() => cover(k, S, { u: [2.3, 3.2], v: [.34, .84], h: .1, m: 'frame', b: .04, na: 2, nb: 2 }))
    k.lathe([[.62, 2.75], [.84, 2.86], [.82, 3.2], [.66, 3.24]], { n: 16, m: 'main', soft: true }); k.mirror(() => front(k, .5, 3.2, .86, () => k.plate([[-.34, .0], [.42, -.05], [.62, .5], [.1, .95]], .24, { m: 'panel', b: .05 }), -.2))
    // the leather strap from the right shoulder to the left hip
    cover(k, S, { u: [1.05, 4.95], v: [q => -.66 + q * 1.35, q => -.42 + q * 1.35], h: .15, m: 'trim', b: .03, na: 9, nb: 1 })
  },
  back(k) {
    k.at(0, 1.35, -1.5, () => block(k, 2.4, 2.3, 1.0, 'frame', { c: .3, y: -1.2 }))
    k.at(0, 2.95, -1.55, () => { k.lathe([[0, -2.35], [.5, -2.35], [.66, -2.2], [.66, 2.2], [.5, 2.35], [0, 2.35]], { axis: 'x', n: 16, m: 'panel', hi: [1, 3] }); k.mirror(() => { k.lathe([[.66, 1.1], [.73, 1.12], [.73, 1.38], [.66, 1.4]], { axis: 'x', n: 16, m: 'trim' }); k.lathe([[.34, 2.34], [.34, 2.4], [.2, 2.4], [.2, 2.34]], { axis: 'x', n: 14, m: 'ink' }) }) })
  },
  head(k) {
    face(k); stack(k, [[.7, .7, .62, -.28], [1.2, .82, .8, -.16], [1.6, .82, .86, -.12]], { m: 'rubber', n: 16 })
    // the cap: a band, a soft crown that bulges over it, a short peak
    stack(k, [[1.36, .9, 1.0, -.06], [1.44, .97, 1.07, -.06], [1.86, 1.0, 1.1, -.06], [2.06, 1.13, 1.22, -.12], [2.32, 1.05, 1.13, -.2], [2.52, .7, .78, -.26], [2.58, .3, .34, -.28, true]], { m: 'panel', n: 20 })
    k.at(0, 1.42, .86, () => k.plate(both([[.86, -.2], [.82, .26], [.48, .62], [0, .72]]), .16, { m: 'panel', b: .05, low: true }), [.26, 0, 0])
    front(k, 0, 1.92, 1.0, () => k.plate(star(.45, .19).map(([x, z]) => [x, -z]), .12, { m: 'glow', b: 0 }), -.02)
  },
  pad() {},
  upper(k, a) { cloth(k, [[-.35, 0, .62, .68, .68], [.1, 0, .84, .86, .84], [a * .6, 0, .8, .84, .8], [a, 0, .7, .74, .72]]) },
  fore(k, b) { cloth(k, [[-.2, 0, .7, .74, .74], [.5, 0, .76, .8, .76], [b - .5, 0, .62, .66, .64]]); stack(k, [[-b + .2, .6, .62], [-b + .28, .7, .72], [-b + .72, .72, .74], [-b + .78, .64, .66]], { m: 'panel' }) },
}
/** The old rifle: wood from end to end, a short magazine, and the bayonet under the barrel. */
const sks = k => {
  slice(k, [[-3.1, .1], [-3.15, -.85], [-1.5, -.38], [-.4, -.24], [2.9, -.12], [2.9, .3], [.3, .4], [-.6, .3], [-1.4, .12]], .56, { m: 'trim', b: .12 }); k.at(0, -.4, -.25, () => k.box(.42, .7, .5, { m: 'trim', b: .1 }), [.5, 0, 0])
  slice(k, [[-.7, .2], [-.6, .52], [1.3, .56], [1.4, .2]], .5, { m: 'rubber', b: .08 }); slice(k, [[.4, -.1], [1.5, -.1], [1.35, -.75], [.5, -.62]], .44, { m: 'rubber', b: .08 }); k.at(0, .5, 1.9, () => k.box(.4, .24, 1.5, { m: 'trim', b: .08 }))
  k.at(0, .24, 2.8, () => { k.lathe([[.17, 0], [.16, 2.2], [0, 2.2]], { axis: 'z', n: 10, m: 'rubber' }); k.at(0, .24, 1.9, () => k.box(.14, .42, .2, { m: 'rubber', b: .03 })) }); k.at(0, .02, 4.5, () => k.box(.36, .5, .4, { m: 'rubber', b: .06 }))
  skin(k, [[4.6, .1, .2], [5.1, .11, .22], [7.6, .09, .16], [8.5, .015, .02]].map(([z, w, h]) => [[-w, .02, z], [0, .02 + h, z], [w, .02, z], [0, .02 - h, z]]), { m: 'metal' })
}
models['generals.china.red-guard'] = { paint: { main: '#8b9a4c', panel: '#d92c22', trim: '#7d4a2b', frame: '#5f6d35', metal: '#dbe3e6', rubber: '#39484f', glow: '#ffd43c', accent: '#e9b083', ink: '#13130e', glass: '#c67a38' }, build: (rig, u) => trooper(rig, u, guard, { two: { at: [-1.05, .55, 1.55], rot: [-.1, .3, 0], draw: sks, grip: [0, -.4, -.2], grip2: [0, -.05, 2.2], mouth: [[0, .24, 5.1]] } }) }

// ---------------------------------------------------------------- Hacker: he sits on the ground with a green laptop on his knees, a knitted cap and glasses, red bands on both arms, and a radio pack with a long aerial on his back; on the move he gets up
const hacker = {
  ...palm('accent', .72),
  bones: { ...MAN, chest: 0, look: 0, bow: .12, foot: [1.3, .9, -.7], headZ: .62, shoulder: [1.9, 2.55, .1] },
  thigh(k, a) { cloth(k, [[-.4, 0, .82, .88, .86], [.6, 0, .94, .98, .94], [a, .02, .78, .84, .78]], { m: 'frame' }) },
  shin(k, b) { cloth(k, [[-.25, .02, .78, .84, .78], [.35, .04, .86, .92, .86], [1.0, .02, .7, .74, .72]], { m: 'frame' }); stack(k, [[-b - .2, .58, .66, -.04], [-1.4, .62, .68], [-.86, .74, .8, 0], [-.76, .68, .74, 0, true]], { m: 'metal' }) },
  boot(k, h) { boot(k, h, { m: 'metal', w: .66, l: 1.65 }) },
  pelvis(k) { const S = cloth(k, [[-.4, 0, 1.44, 1.06, 1.02], [.4, 0, 1.54, 1.16, 1.1], [1.1, 0, 1.6, 1.2, 1.16], [1.4, 0, 1.2, .9, .9]], { n: 18, m: 'frame' }); band(k, S, .6, .16, 'rubber', .12); k.at(0, .12, 1.18, () => k.box(.6, .48, .2, { m: 'metal', b: .06 })) },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .7, .6, .6], [-2.98, 0, 1.46, .92, .9], [-2.5, 0, 1.8, 1.14, 1.1], [-1.6, 0, 1.72, 1.2, 1.12], [-.7, 0, 1.54, 1.12, 1.06], [0, 0, 1.44, 1.06, 1.02]], { n: 20, m: 'panel' })
    // the open collar with a red scarf in it, and the red straps of the pack
    cover(k, S, { u: [1.1, 4.95], v: [-.05, .05], h: .06, m: 'frame', b: .02, na: 6, nb: 1 }); k.mirror(() => cover(k, S, { u: [.95, 4.7], v: [.62, .92], h: .16, m: 'trim', b: .04, na: 6, nb: 1 }))
    k.lathe([[.62, 2.75], [.84, 2.86], [.82, 3.2], [.66, 3.24]], { n: 16, m: 'panel', soft: true }); k.mirror(() => front(k, .46, 3.2, .86, () => k.plate([[-.3, .0], [.42, -.05], [.6, .5], [.0, 1.0]], .24, { m: 'trim', b: .05 }), -.2))
  },
  back(k) {
    // the pack: black, a rolled sheet on top, the aerial out of its corner
    k.at(0, 1.7, -1.8, () => { block(k, 2.9, 3.1, 1.5, 'rubber', { c: .35, y: -1.6 }); k.at(0, 1.62, -.05, () => k.lathe([[0, -1.5], [.44, -1.5], [.54, -1.38], [.54, 1.38], [.44, 1.5], [0, 1.5]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] })); k.at(0, -.4, -.8, () => k.box(2.0, 1.3, .4, { m: 'ink', b: .12 })) })
    k.at(-1.2, 3.2, -1.9, () => { k.lathe([[0, -.4], [.2, -.4], [.2, .3], [.13, .4], [0, .4]], { n: 10, m: 'metal' }); taper(k, [[0, .3, 0, .11], [-.1, 2.2, -.2, .1], [-.3, 4.2, -.65, .09], [-.6, 6.0, -1.3, .07]], { m: 'rubber', n: 6 }) })
  },
  head(k) {
    face(k, { brow: 'rubber' }); stack(k, [[.6, .72, .62, -.26], [1.2, .83, .8, -.14], [1.5, .82, .86, -.12]], { m: 'rubber', n: 16 })
    // the knitted cap down to the ears, and big glasses
    stack(k, [[1.38, .9, 1.0, -.08], [1.46, 1.0, 1.1, -.08], [1.82, 1.02, 1.12, -.1], [1.9, .92, 1.02, -.1], [2.2, .88, .96, -.14], [2.5, .6, .68, -.2], [2.62, .2, .24, -.22]], { m: 'rubber', n: 20 })
    k.mirror(() => { k.at(.34, 1.08, 1.0, () => { k.lathe([[.35, -.06], [.35, .06], [.28, .06], [.28, -.06]], { axis: 'z', n: 14, m: 'ink' }); k.lathe([[.3, .02], [.0, .03]], { axis: 'z', n: 14, m: 'glass' }); k.at(.02, -.02, .04, () => k.box(.12, .14, .06, { m: 'ink', b: .01 })) }, [0, .24, 0]); k.at(.74, 1.14, .5, () => k.box(.09, .12, 1.0, { m: 'ink', b: .01 }), [0, .1, 0]) }); k.at(0, 1.12, 1.06, () => k.box(.2, .1, .1, { m: 'ink', b: 0 }))
  },
  pad() {},
  // a short sleeve, the red band with a star on it, a bare arm
  upper(k, a) { cloth(k, [[-.35, 0, .62, .68, .68], [.1, 0, .86, .88, .86], [1.3, 0, .86, .9, .86], [1.36, 0, .7, .74, .7]], { m: 'panel' }); stack(k, [[-1.24, .88, .92], [-1.18, .95, .99], [-.42, .93, .97], [-.36, .86, .9]], { m: 'trim' }); for (const a of [-.9, 2.24]) k.at(0, -.8, 0, () => front(k, 0, 0, .92, () => k.plate(star(.36, .15).map(([x, z]) => [x, -z]), .1, { m: 'glow', b: 0 })), [0, a, 0]); cloth(k, [[1.2, 0, .58, .62, .6], [a, 0, .54, .58, .56]], { m: 'accent' }) },
  fore(k, b) { cloth(k, [[-.2, 0, .54, .58, .56], [.5, 0, .6, .64, .58], [b, 0, .4, .42, .42]], { m: 'accent' }) },
}
/** The laptop, open: its keys at y = 0, the lid stands at the front and its screen looks back at him. */
const laptop = k => {
  k.at(0, -.16, 0, () => { k.box(2.9, .3, 1.9, { m: 'main', b: .09 }); k.at(0, .15, .18, () => { k.box(2.4, .06, 1.0, { m: 'ink', b: 0 }); k.one(() => { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) k.at(-1.0 + i * .4, .05, -.32 + j * .32, () => k.box(.3, .06, .22, { m: 'metal', b: 0 })) }) }) })
  k.at(0, .02, .92, () => { k.at(0, 1.05, .1, () => { k.box(2.9, 2.1, .26, { m: 'main', b: .1 }); k.at(0, .03, -.14, () => k.box(2.45, 1.6, .06, { m: 'glow', b: 0 })); k.at(0, 0, .13, () => k.box(2.2, 1.4, .08, { m: 'frame', b: .05 })) }); k.at(0, .0, 0, () => k.lathe([[0, -1.1], [.16, -1.1], [.16, 1.1], [0, 1.1]], { axis: 'x', n: 10, m: 'metal' })) }, [.32, 0, 0])
}
models['generals.china.hacker'] = { paint: { main: '#3f9a45', panel: '#98995c', trim: '#d92c22', frame: '#5d7040', metal: '#8b979c', rubber: '#26262b', glow: '#ffe27a', accent: '#eab488', ink: '#121213', glass: '#f2fafc' }, build(rig, u) {
  const H = { at: [0, 1.0, 2.3], rot: [0, 0, 0], draw: laptop, swing: .06, grip: { at: [-.72, .34, -.25], bar: [1, 0, 0], back: [0, 1, -.1], pole: [-1, -.35, -.5] }, grip2: { at: [.72, .34, -.25], bar: [-1, 0, 0], back: [0, 1, -.1], pole: [1, -.35, -.5] } }
  const { p, head, holds } = trooper(rig, u, hacker, { two: H }), hip = p.legs[0].hip.position.y, waist = p.tur.position.y, feet = p.legs.map(l => l.to[1]), low = 3.2
  head.rotation.x = .3
  // on the ground while he works, on his feet when he moves
  rig.tick.unshift(o => {
    const q = 1 - Math.min(1, Math.max(0, (o.moving ?? 0) * 1.6)), y = waist - q * low
    p.legs.forEach((l, i) => { l.hip.position.y = l.home.y = hip - q * low; l.to[1] = lerp(feet[i], i ? 3.0 : 3.35, q) })
    p.tur.position.y = p.hips.position.y = y; p.tur.userData.y = y; holds[0].rest = [0, lerp(.7, 1.12, q), lerp(2.15, 2.35, q)]
  })
  return { tur: p.tur }
} }

// ---------------------------------------------------------------- Jarmen Kell: a dark headcloth wound around the head, a black beard, a camouflage cloak over sand coloured robes, and a rifle nearly as long as he is, with a scope
const kell = {
  ...palm('accent'),
  bones: { ...MAN, chest: .36, look: -.24, foot: [1.55, 1.2, -1.0], waist: 4.9 },
  thigh(k, a) { cloth(k, [[-.4, 0, .84, .9, .88], [.6, 0, 1.0, 1.04, 1.0], [a, .02, .86, .92, .86]]) },
  shin(k, b) {
    cloth(k, [[-.25, .02, .86, .92, .86], [.35, .04, .94, 1.02, .92], [.85, .02, .74, .78, .76]])
    stack(k, [[-b - .2, .6, .68, -.04], [-1.4, .66, .72], [-.7, .8, .86, 0], [-.58, .74, .8, 0, true]], { m: 'rubber' }); for (const y of [-.95, -1.4]) stack(k, [[y - .1, .74, .8], [y, .8, .86], [y + .1, .76, .82]], { m: 'frame' })
  },
  boot(k, h) { boot(k, h, { m: 'rubber', w: .68, l: 1.68 }) },
  // the robe hangs in two halves over the thighs
  tail(k) { skin(k, [[.4, .98], [-.9, 1.12], [-2.35, 1.3]].map(([y, r]) => Array.from({ length: 7 }, (_, i) => { const a = .06 + i / 6 * (PI - .12); return [Math.sin(a) * r * 1.62 + .02, y + (i === 0 ? .1 : 0), Math.cos(a) * r * 1.24] }).concat(Array.from({ length: 7 }, (_, i) => { const a = PI - .06 - i / 6 * (PI - .12); return [Math.sin(a) * (r * 1.62 - .16) + .02, y, Math.cos(a) * (r * 1.24 - .16)] }))), { m: 'main', soft: true }) },
  pelvis(k) {
    const S = cloth(k, [[-.4, 0, 1.5, 1.08, 1.04], [.4, 0, 1.6, 1.2, 1.12], [1.1, 0, 1.5, 1.1, 1.1]], { n: 18 }); band(k, S, .5, .24, 'trim', .2)
    k.mirror(() => { k.at(1.0, .05, 1.2, () => { k.box(.85, .95, .5, { m: 'trim', b: .12 }); k.at(0, .22, .26, () => k.box(.86, .34, .1, { m: 'frame', b: .04 })) }, [0, .5, 0]) }); k.at(0, .1, 1.3, () => k.box(.6, .5, .24, { m: 'metal', b: .06 }))
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .7, .6, .6], [-2.98, 0, 1.5, .92, .9], [-2.5, 0, 1.86, 1.16, 1.1], [-1.6, 0, 1.8, 1.24, 1.14], [-.7, 0, 1.58, 1.14, 1.06], [0, 0, 1.46, 1.06, 1.02]], { n: 20 })
    cover(k, S, { u: [2.4, 4.95], v: [-.95, .95], h: .16, m: 'trim', b: .06, na: 4, nb: 6 }); k.one(() => { for (const v of [-.62, -.2, .22, .64]) on(k, S, 4.0, v, .2, () => k.box(.46, .3, .72, { m: 'frame', b: .06 }), PI / 2) })
    // the cloak: over the shoulders, open in front
    const R = [[3.25, .82, .86], [3.0, 1.45, 1.2], [2.55, 2.1, 1.5], [1.7, 2.16, 1.62], [.95, 2.1, 1.7], [.4, 2.06, 1.72]], N = 13, at = (r, i, d) => { const t = i / N, a = lerp(.42, PI * 2 - .42, t), [y, w, q] = r; return [Math.sin(a) * (w - d), y - (y < 2 ? .42 * Math.sin(a * 2 + 1) ** 2 : 0), Math.cos(a) * (q - d)] }
    skin(k, R.map(r => [...Array.from({ length: N + 1 }, (_, i) => at(r, i, 0)), ...Array.from({ length: N + 1 }, (_, i) => at(r, N - i, .18))]), { m: 'panel', soft: true })
    const C = form(R.map(([y, w, q]) => [0, y, 0, w, q, q])); spots(k, C, [[2.3, .8, .5, .22], [3.7, .95, .5, .24], [2.4, -.75, .5, .22], [3.7, -.9, .5, .24], [2.4, 2.5, .5, .3], [1.9, -2.5, .5, .4]], 'frame', .07)
    // the scarf wound around the neck
    k.at(0, 3.12, .12, () => { k.lathe([[.6, -.35], [1.0, -.3], [1.16, 0], [1.0, .28], [.7, .34]], { n: 16, m: 'metal', soft: true }) }, [.16, 0, .06]); front(k, .3, 3.0, 1.2, () => k.plate([[-.4, 0], [.42, -.1], [.3, 1.5], [-.2, 1.7]], .24, { m: 'metal', b: .07 }), -.1)
  },
  back(k) {
    // the long back of the cloak, and dark patches on it
    const P = [[2.3, 2.5, -1.5], [.6, 2.45, -2.0], [-1.2, 2.2, -2.15], [-3.0, 2.3, -2.5]], at = (x, y) => { const i = Math.max(0, Math.min(2, P.findIndex(p => p[0] < y) - 1)), f = (y - P[i][0]) / (P[i + 1][0] - P[i][0]), t = x / lerp(P[i][1], P[i + 1][1], f); return lerp(P[i][2], P[i + 1][2], f) + t * t + .12 * Math.cos(t * 7) * (i + f) }
    const row = (q, d) => Array.from({ length: 9 }, (_, i) => { const t = (i / 4 - 1) * (d ? -1 : 1), x = t * P[q][1], y = P[q][0]; return [x, y - (q === 3 ? .3 * Math.cos(t * 5) : 0), at(x, y) + d] }); skin(k, P.map((_, q) => [...row(q, 0), ...row(q, .2)]), { m: 'panel', soft: true })
    for (const [x, y, w, h] of [[-1.1, 1.0, .75, .5], [.9, -.1, .85, .55], [-.8, -1.6, .9, .5], [1.2, -2.1, .7, .42]]) pane(k, oval(w, h, 10).map(([a, b], i) => { const r = i % 3 ? 1 : .78; return [x + a * r, y + b * r, at(x + a * r, y + b * r) + .05] }), [0, 0, -1], .36, 'frame')
  },
  head(k) {
    face(k)
    stack(k, [[-.12, .3, .26, .5], [.06, .52, .5, .4], [.34, .74, .78, .22], [.62, .8, .86, .12], [.72, .76, .8, .08]], { m: 'ink', n: 16 }); k.mirror(() => k.at(.2, .74, .98, () => k.box(.5, .16, .22, { m: 'ink', b: .05 }), [0, .3, -.28]))
    // the cloth: wound around the brow in rolls, its end down the neck
    stack(k, [[.1, .86, .72, -.42], [.6, .95, .82, -.34], [1.2, 1.0, .92, -.24], [1.5, .98, .94, -.2]], { m: 'rubber', n: 16 })
    k.at(0, 1.56, -.1, () => k.lathe([[.8, -.28], [1.06, -.22], [1.16, 0], [1.06, .24], [.8, .3]], { n: 18, m: 'frame', soft: true }), [-.12, 0, .12]); k.at(0, 1.92, -.16, () => k.lathe([[.7, -.26], [1.02, -.2], [1.1, 0], [.96, .22], [.7, .28]], { n: 18, m: 'rubber', soft: true }), [-.16, 0, -.14]); k.at(0, 2.1, -.2, () => k.at(0, 0, 0, () => dome(k, .84, .42, { m: 'frame', n: 16 }), [-.16, 0, 0]))
    hide(k, form([[-.55, 1.5, -1.0, .4, .16, .16], [-.7, .5, -1.35, .5, .16, .16], [-.75, -.7, -1.5, .42, .12, .12]]), { m: 'frame', n: 10, seg: 3 })
  },
  pad(k) { const S = cloth(k, [[-.62, 0, .3, .36, .36], [-.42, .02, .82, .92, .9], [0, .04, 1.14, 1.24, 1.16], [.62, .06, 1.24, 1.36, 1.26], [.98, .06, 1.2, 1.34, 1.24]], { m: 'panel', n: 16 }); spots(k, S, [[2.6, .5, .5, .34], [2.3, 1.9, .5, .3], [3.3, 1.2, .4, .26], [2.6, -2.4, .5, .4]], 'frame', .06) },
  upper(k, a) { cloth(k, [[-.35, 0, .64, .7, .7], [.2, 0, .86, .88, .86], [a, 0, .74, .78, .76]]) },
  fore(k, b) { cloth(k, [[-.2, 0, .74, .78, .78], [.6, 0, .82, .86, .82], [b - .45, 0, .74, .78, .74]]); stack(k, [[-b + .2, .56, .58], [-b + .28, .64, .66], [-b + .6, .66, .68], [-b + .66, .6, .62]], { m: 'trim' }) },
}
/** The sniper rifle: an open wooden stock, a wooden grip on a thin barrel, the scope high on top. */
const svd = k => {
  slice(k, [[-2.7, .14], [-2.75, -1.0], [-2.35, -1.0], [-1.0, -.52], [-.7, -.7], [-.35, -1.1], [.1, -1.0], [.1, .2], [-1.2, .28]], .5, { m: 'trim', b: .1 }); k.at(0, -.3, -1.75, () => k.mirror(() => k.at(.25, 0, 0, () => k.box(.06, .3, 1.0, { m: 'ink', b: 0 }), [-.13, 0, 0])))
  slice(k, [[-.9, .3], [-.6, .56], [1.9, .56], [2.0, -.14], [-.6, -.2]], .56, { m: 'rubber', b: .1 }); slice(k, [[.75, -.1], [1.55, -.1], [1.75, -.95], [.95, -1.0]], .42, { m: 'rubber', b: .08 })
  k.at(0, .16, 3.0, () => { k.box(.58, .6, 2.1, { m: 'trim', b: .14 }); k.one(() => { for (const z of [-.6, 0, .6]) k.mirror(() => k.at(.29, .08, z, () => k.box(.05, .16, .4, { m: 'ink', b: 0 }))) }) })
  k.at(0, .2, 4.0, () => { k.lathe([[.17, 0], [.15, 2.9], [.24, 2.96], [.27, 3.1], [.24, 3.9], [.13, 3.95], [.13, 3.7], [0, 3.7]], { axis: 'z', n: 10, m: 'rubber', hi: [3] }); k.at(0, .24, 2.6, () => k.box(.12, .36, .2, { m: 'rubber', b: .03 })); k.lathe([[.25, 3.45], [.28, 3.5], [.26, 3.9], [.2, 3.98]], { axis: 'z', n: 10, m: 'metal' }) })
  // the scope
  k.at(0, 1.08, .4, () => { k.at(0, -.36, 0, () => k.box(.24, .5, .8, { m: 'metal', b: .05 })); k.lathe([[0, -1.3], [.27, -1.3], [.3, -1.2], [.3, -.75], [.18, -.6], [.18, .75], [.36, 1.0], [.38, 1.6], [.3, 1.66], [.28, 1.5], [0, 1.5]], { axis: 'z', n: 12, m: 'rubber', hi: [2, 7] }); k.lathe([[.28, 1.55], [0, 1.62]], { axis: 'z', n: 12, m: 'glow' }); k.at(0, .26, 0, () => k.box(.24, .24, .3, { m: 'metal', b: .05 })) })
}
models['generals.gla.jarmen-kell'] = { paint: { main: '#d3b072', panel: '#6f8a45', trim: '#7b4c2c', frame: '#46522f', metal: '#ddd4ba', rubber: '#373c3c', glow: '#bfe8ff', accent: '#c98a5c', ink: '#15120f', glass: '#e2cfa0' }, build: (rig, u) => trooper(rig, u, kell, { two: { at: [-1.1, 2.0, 2.15], rot: [-.02, .16, 0], draw: svd, grip: { at: [0, -.6, -.2], pole: [-1, -.7, -.4] }, grip2: { at: [0, -.1, 2.3], bar: [0, 0, 1], back: [.62, -.78, 0], pole: [.5, -1, -.2] }, mouth: [[0, .2, 7.95]] } }) }
