// Command & Conquer: Renegade (2002): people that you know by their clothes, and four machines: sand camouflage for GDI, grey steel with red for Nod.
import { rect, both, scaled } from '../shape.js'
import { ball, dome, hull, sec, skin } from '../forms.js'
import { hand, fist, tracks, trooper, tyre, wheels } from '../frames.js'
import { cover, form, limb, taper } from '../beasts.js'
import { band, block, cloth, face, front, MAN, palm, slice, spots, stack } from './ra2.js'

export const models = {}
const PI = Math.PI
/** A thin plate on a wall that looks to the side: corners [z, y], its outer side at x. */
const wall = (k, x, pts, m, th = .08, o = {}) => k.at(x - th / 2, 0, 0, () => slice(k, pts, th, { m, b: 0, ...o }))
/** Corners of a patch of camouflage around [a, b]: ra and rb are its halves, n says which of the shapes. */
const blot = (a, b, ra, rb, n = 0) => Array.from({ length: 18 }, (_, i) => { const t = i / 18 * PI * 2, r = .86 + .2 * Math.sin(t * 3 + n * 2) + .12 * Math.sin(t * 2 + n * 3.1), c = Math.cos(t) * r, d = Math.sin(t) * r; return [a + c * ra + d * ra * .22 * (n % 2 ? 1 : -1), b + d * rb] })
const box2 = (a, b, w, h) => [[a - w / 2, b - h / 2], [a + w / 2, b - h / 2], [a + w / 2, b + h / 2], [a - w / 2, b + h / 2]]
/** A window with slats before it, standing up: w wide and h high, looking to +Z. */
const louvre = (k, w, h, n, { m = 'frame', rim = 'trim' } = {}) => {
  k.box(w + .22, h + .22, .16, { m: rim, b: .05 }); k.at(0, 0, .07, () => k.box(w, h, .06, { m: 'ink', b: 0 }))
  k.one(() => { for (let i = 0; i < n; i++) k.at(0, h * ((i + .5) / n - .5), .14, () => k.box(w * .96, h / n * .46, .1, { m, b: .02 }), [-.5, 0, 0]) })
}
/** A road wheel with a deep dish and a big hub. */
const roadwheel = m => (k, q) => { k.lathe([[0, 0], [q - .05, 0], [q, .05], [q, .42], [q - .1, .48], [q * .74, .48], [q * .66, .3], [q * .42, .3], [q * .36, .5], [0, .52]], { axis: 'x', m, n: 16, hi: [3] }) }

// ================================================================ machines of GDI
const SAND = { main: '#ab9058', frame: '#4c4331', trim: '#cbb47c', panel: '#76623a', metal: '#8f8b7e', rubber: '#2f2c29', glow: '#fff4c8', accent: '#e88a2c', ink: '#15120d', glass: '#33424c' }

// ---------------------------------------------------------------- APC: one tall box with a flat roof, its whole front a single slope down to a sharp nose, lamps high on the corners, a round hatch with a twin machine gun
models['renegade.gdi.armored-personnel-carrier'] = { paint: SAND, build(rig) {
  tracks(rig, { half: 2.72, l: 11.2, w: 1.35, z: -.2, n: 5, r: .74, front: [.5, .62], back: [.45, .62], rollers: 0, pad: .74, hub: roadwheel('frame') })
  rig.add('body', null, k => {
    hull(k, [sec(-6.1, [3.0, 5.35], [3.5, 4.95, 1.75], [3.35, 1.5]), sec(3.0, [3.0, 5.35], [3.5, 4.95, 1.75], [3.35, 1.5]), sec(3.35, [3.0, 5.1], [3.5, 4.62, 1.7], [3.35, 1.4]), sec(6.0, [3.05, 2.2], [3.44, 2.05, 1.65], [3.2, 1.35]), sec(5.55, [2.9, 1.5], [3.2, 1.4, 1.2], [2.6, .95]).map(([x, y, z]) => [x, y, z])], { m: 'main' })
    k.at(0, 1.3, -.4, () => k.box(4.2, 1.1, 10.4, { m: 'frame', b: .15 }))
    // the slope: a wide panel, lamps on brackets at its upper corners, a hook and a small door
    k.at(0, 3.66, 4.74, () => {
      k.at(0, 0, 0, () => k.plate(rect(5.0, 2.9, .3), .12, { m: 'trim', b: .05 }))
      k.at(-.9, .1, .1, () => k.plate(blot(0, 0, 1.0, .7, 1), .06, { m: 'panel', b: 0 })); k.at(1.6, .1, .8, () => k.plate(blot(0, 0, .55, .5, 2), .06, { m: 'panel', b: 0 }))
      k.mirror(() => { k.at(1.55, .1, -1.1, () => { k.box(1.0, .24, .24, { m: 'frame', b: .06 }); k.at(0, .16, .1, () => k.box(.7, .3, .22, { m: 'main', b: .06 })) }) })
      k.at(2.2, .12, 1.05, () => k.box(.5, .16, .7, { m: 'main', b: .06 }))
    }, [.832, 0, 0])
    k.mirror(() => k.at(2.72, 4.5, 4.12, () => { k.box(1.1, .62, .6, { m: 'main', b: .1 }); for (const x of [-.25, .25]) k.at(x, .02, .26, () => k.lathe([[.27, 0], [.27, .14], [.2, .2], [0, .2]], { axis: 'z', n: 12, m: 'glow', hi: [1] })) }))
    k.at(0, 1.72, 6.02, () => k.box(6.4, .34, .3, { m: 'trim', b: .1 }))
    k.mirror(s => {
      const x = 3.52
      // the side: patches, a shutter behind, a step, a long handle, a round badge
      for (const [a, b, c, d, n] of s > 0 ? [[-1.5, 2.75, 1.3, .55, 0], [1.7, 3.0, 1.0, .75, 1], [4.0, 2.5, .8, .45, 2], [-5.3, 4.0, .6, .7, 1], [2.0, 4.4, .7, .4, 2]] : [[-1.0, 2.8, 1.5, .6, 2], [1.9, 3.1, .95, .8, 0], [4.1, 2.5, .8, .45, 1], [-5.3, 3.8, .6, .8, 2], [2.1, 4.45, .6, .35, 1]]) wall(k, x, blot(a, b, c, d, n), 'panel', .08)
      wall(k, x + .05, box2(-3.75, 3.65, 1.9, 1.75), 'trim', .14, { b: .05 }); wall(k, x + .09, box2(-3.75, 3.65, 1.5, 1.35), 'ink', .14)
      k.one(() => { for (const y of [3.2, 3.5, 3.8, 4.1]) k.at(x + .16, y, -3.75, () => k.box(.1, .14, 1.45, { m: 'frame', b: .02 }), [0, 0, .5]) })
      wall(k, x + .05, box2(-.2, 4.2, 2.5, .5), 'trim', .14, { b: .05 }); wall(k, x + .09, box2(-.2, 4.18, 2.1, .2), 'ink', .14)
      k.at(x, 2.35, -4.75, () => k.lathe([[.5, 0], [.5, .08], [.4, .14], [0, .14]], { axis: 'x', n: 16, m: 'frame', hi: [1] })); k.at(x + .12, 2.35, -4.75, () => k.lathe([[.3, 0], [.3, .05], [0, .05]], { axis: 'x', n: 12, m: 'trim' }))
      k.at(x + .06, 1.95, .1, () => k.box(.16, .34, 10.6, { m: 'main', b: .06 })); wall(k, x + .04, [[2.95, 2.3], [3.1, 2.3], [3.1, 4.8], [2.95, 4.9]], 'frame', .1)
      k.at(3.1, 3.7, -6.15, () => k.box(.7, 1.2, .3, { m: 'accent', b: .08 }))
      // the roof
      k.at(1.75, 5.35, -3.9, () => k.plate(rect(1.7, 2.6, .2), .14, { m: 'trim', b: .06 }))
    })
    k.at(-1.6, 5.35, 1.6, () => k.plate(blot(0, 0, 1.1, .9, 1), .05, { m: 'panel', b: 0 })); k.at(1.5, 5.35, -1.2, () => k.plate(blot(0, 0, 1.0, .8, 2), .05, { m: 'panel', b: 0 }))
    k.at(1.75, 5.35, 1.75, () => { k.lathe([[.72, 0], [.72, .18], [.6, .26], [0, .26]], { n: 16, m: 'trim', hi: [1] }) })
    // the ramp behind
    k.at(0, 3.3, -6.14, () => k.box(4.6, 3.1, .24, { m: 'trim', b: .1 })); k.at(0, 3.3, -6.28, () => k.box(1.6, 2.2, .14, { m: 'main', b: .05 }))
  })
  const tur = rig.node(null, [0, 5.35, -.7])
  rig.add('turret', tur, k => { k.lathe([[1.42, 0], [1.42, .26], [1.26, .38], [0, .38]], { n: 22, m: 'frame', hi: [1] }); k.at(0, .36, -.1, () => dome(k, 1.16, .72, { m: 'trim', n: 18 })); k.at(0, .7, .85, () => k.box(.7, .7, .8, { m: 'frame', b: .1 })) })
  const gun = rig.add('main', tur, k => k.at(0, 1.02, 1.0, () => k.moving('recoil', [0, 0, 0], () => {
    k.box(1.1, .62, 1.5, { m: 'metal', b: .1 }); k.at(.82, -.05, .1, () => k.box(.62, .66, .9, { m: 'frame', b: .08 }))
    k.mirror(() => k.at(.27, .02, .7, () => { k.lathe([[.2, 0], [.2, 1.5], [.13, 1.56], [.13, 2.2], [.19, 2.24], [.19, 2.6], [.1, 2.6], [.1, 2.4], [0, 2.4]], { axis: 'z', n: 10, m: 'metal', hi: [5] }); k.one(() => { for (const z of [.35, .7, 1.05, 1.4]) k.at(0, 0, z, () => k.lathe([[.21, -.06], [.24, 0], [.21, .06]], { axis: 'z', n: 10, m: 'frame' })) }) }))
  })))
  rig.main = { ...gun, mouth: [[.27, 1.04, 4.3], [-.27, 1.04, 4.3]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Mobile Rocket Launcher System: a cab with slats before its windows and flaps under its bumper, and behind it a box as wide as the machine with the tubes looking out over the cab
models['renegade.gdi.mobile-rocket-launcher-system'] = { paint: SAND, build(rig) {
  tracks(rig, { half: 3.1, l: 12.4, w: 1.5, z: -.5, n: 6, r: .72, front: [.55, .66], back: [.5, .66], rollers: 2, pad: .72, hub: roadwheel('metal') })
  rig.add('body', null, k => {
    k.at(0, 1.6, -.4, () => k.box(4.6, 1.7, 11.4, { m: 'frame', b: .2 }))
    // the shelf over the tracks, the bumper and the flaps
    k.at(0, 2.45, -.5, () => k.plate(both([[3.95, 5.9], [4.1, 5.5], [4.1, -6.0]].map(([x, z]) => [x, z])), .34, { m: 'main', low: true, b: .1 }))
    k.at(0, 2.45, 5.75, () => { k.box(8.6, .5, .9, { m: 'main', b: .12 }); k.at(0, .16, .46, () => k.box(8.2, .16, .12, { m: 'frame', b: .03 })) })
    k.mirror(() => k.at(3.05, 1.5, 5.85, () => { k.box(1.9, 1.7, .22, { m: 'main', b: .08 }); k.at(-.1, -.1, .12, () => k.plate(rect(.1, .1), .01, { m: 'main', b: 0 })) }, [-.16, 0, 0]))
    k.mirror(s => k.at(3.05, 1.5, 5.98, () => k.at(s * .2, -.1, 0, () => k.plate(blot(0, 0, .5, .5, s + 1), .05, { m: 'panel', b: 0 }), [PI / 2 - .16, 0, 0])))
    // the cab: a short nose with the lamps, the slanted windows, a flat roof
    const R = (y, w, a, b) => ({ y, p: [[-w, b], [w, b], [w, a], [-w, a]] })
    skin(k, [[2.7, 3.7, 5.55, 1.3], [3.55, 3.75, 5.75, 1.3], [3.95, 3.66, 5.2, 1.3], [5.5, 3.12, 3.95, 1.3], [5.72, 2.92, 3.65, 1.42]].map(([y, w, a, b]) => R(y, w, a, b).p.map(([x, z]) => [x, y, z])), { m: 'main', hi: i => i === 1 || i === 3, by: [0, 1, 0] })
    k.mirror(() => k.at(2.55, 3.16, 5.68, () => { k.box(1.7, .66, .2, { m: 'frame', b: .06 }); for (const x of [-.4, .4]) k.at(x, 0, .08, () => k.lathe([[.29, 0], [.29, .12], [.22, .18], [0, .18]], { axis: 'z', n: 12, m: 'accent', hi: [1] })) }, [-.2, 0, 0]))
    k.at(0, 3.12, 5.7, () => k.box(2.5, .5, .16, { m: 'trim', b: .06 }), [-.2, 0, 0])
    for (const [x, w] of [[-2.15, 1.7], [0, 1.95], [2.15, 1.7]]) k.at(x, 4.72, 4.62, () => louvre(k, w, 1.36, 6, { rim: 'trim' }), [-.68, 0, 0])
    k.at(1.7, 5.72, 2.6, () => { k.plate(rect(1.8, 1.5, .2), .16, { m: 'trim', b: .06 }); k.at(0, .16, 0, () => k.plate(rect(1.2, .9, .14), .12, { m: 'main', b: .05 })) }); k.at(-1.6, 5.72, 2.5, () => k.plate(blot(0, 0, 1.0, .7, 1), .05, { m: 'panel', b: 0 }))
    k.mirror(s => {
      // the door with its window; it leans in with the wall of the cab
      k.at(3.68, 3.9, 2.85, () => k.at(0, 0, 0, () => { wall(k, .06, [[-1.1, -1.1], [1.7, -1.1], [1.7, 0], [.75, 1.4], [-1.1, 1.4]], 'trim', .12, { b: .05 }); wall(k, .1, [[-.75, .3], [1.0, .3], [.5, 1.1], [-.75, 1.1]], 'ink', .12); wall(k, .12, blot(.4, -.55, .7, .4, 2), 'panel', .1); k.at(.12, -.45, -.65, () => k.lathe([[.36, 0], [.36, .07], [.26, .12], [0, .12]], { axis: 'x', n: 14, m: 'frame', hi: [1] })) }, [0, 0, .34]))
      // boxes between the cab and the launcher, and what lies on the shelf
      k.at(3.0, 2.7, .55, () => block(k, 1.7, 2.1, 1.3, 'trim', { c: .16 })); k.at(3.88, 3.7, .55, () => k.box(.1, 1.3, .8, { m: 'panel', b: .03 }))
      k.at(4.12, 2.62, -2.6, () => { for (const z of [-2.4, 0, 2.4]) k.at(0, 0, z, () => k.box(.12, .22, 1.6, { m: 'panel', b: .03 })) })
      k.at(3.3, 2.95, -6.2, () => k.box(1.0, .5, .3, { m: 'accent', b: .08 }))
    })
    k.at(0, 2.75, .6, () => k.box(3.9, 1.6, 1.1, { m: 'frame', b: .12 }))
  })
  const tur = rig.node(null, [0, 2.8, -2.6])
  rig.add('turret', tur, k => { k.lathe([[2.6, 0], [2.6, .4], [2.4, .55], [0, .55]], { n: 24, m: 'frame', hi: [1] }); k.at(0, .5, -.3, () => k.box(5.0, .8, 5.6, { m: 'frame', b: .14 })); k.mirror(() => k.at(1.9, 1.05, 1.0, () => slice(k, [[-1.4, -.5], [1.6, -.5], [1.2, .9], [-.9, .5]], .5, { m: 'metal' }))) })
  const gun = rig.add('main', tur, k => k.at(0, 1.1, -2.4, () => k.at(0, 0, 2.2, () => k.moving('recoil', [0, 0, 0], () => {
    // the launcher: a shell with walls, a deep front with two frames, three tubes over three in each
    const W = 3.95, H = 3.35
    k.loft([{ y: 0, p: rect(W * 2 - .3, 8.0, .16) }, { y: .2, p: rect(W * 2, 8.3, .16) }, { y: H - .2, p: rect(W * 2, 8.3, .16) }, { y: H, p: rect(W * 2 - .4, 7.9, .12), hi: true }], { m: 'main' })
    k.mirror(s => {
      k.at(W / 2 - .03, H / 2, 4.3, () => {
        k.box(3.72, 2.86, .5, { m: 'trim', b: .1 }); k.at(0, 0, .24, () => k.box(3.3, 2.44, .08, { m: 'ink', b: 0 }))
        for (const x of [-1.08, 0, 1.08]) for (const y of [-.6, .6]) k.at(x, y, .2, () => k.lathe([[.5, 0], [.5, .5], [.43, .56], [.38, .5], [.38, .06], [0, .06]], { axis: 'z', n: 14, m: x || y ? 'metal' : 'metal', hi: [1] }))
        for (const x of [-1.08, 0, 1.08]) for (const y of [-.6, .6]) k.at(x, y, .28, () => k.lathe([[.3, 0], [.3, .08], [0, .3]], { axis: 'z', n: 12, m: 'ink' }))
      })
      for (const [a, b, c, d, n] of s > 0 ? [[-2.4, 2.1, 1.3, .8, 0], [1.1, 1.2, 1.2, .7, 1], [2.9, 2.6, .8, .5, 2]] : [[-2.2, 1.3, 1.3, .8, 1], [.8, 2.2, 1.2, .7, 2], [3.0, 1.0, .7, .5, 0]]) wall(k, W + .02, blot(a, b, c, d, n), 'panel', .08)
      k.at(W + .02, .42, 0, () => k.box(.14, .4, 7.9, { m: 'trim', b: .05 }))
    })
    for (const [x, z, a, b, n] of [[-1.9, 1.8, 1.3, 1.1, 0], [1.7, -.4, 1.5, 1.1, 1], [-1.8, -2.4, 1.2, .9, 2]]) k.at(x, H, z, () => k.plate(blot(0, 0, a, b, n), .05, { m: 'panel', b: 0 }))
    k.at(0, H, 3.4, () => k.box(.4, .24, 1.2, { m: 'trim', b: .06 })); k.at(0, H / 2, -4.2, () => k.box(6.4, 2.4, .2, { m: 'trim', b: .06 }))
  })), [-.13, 0, 0]))
  const aimed = (x, y) => { const c = Math.cos(.13), s = Math.sin(.13), z = 7.1; return [x, 1.1 + y * c + z * s, -2.4 + z * c - y * s] }
  rig.main = { ...gun, mouth: [[1.94, 2.3], [-1.94, 2.3], [3.0, 1.1], [-3.0, 1.1], [.86, 1.1], [-.86, 1.1]].map(([x, y]) => aimed(x, y)) }; rig.sockets = {}
  return { tur }
} }

// ================================================================ machines of Nod
const STEEL = { main: '#7b7d86', frame: '#3a3b42', trim: '#a3a5b0', panel: '#b51a1c', metal: '#b9b8c9', rubber: '#26262a', glow: '#ffd84e', accent: '#f0ece4', ink: '#121114', glass: '#2f66ab' }

// ---------------------------------------------------------------- Flame Tank: a flat grey deck over both tracks, a red faceted cabin on it, a silver drum on each side of it, and before each drum an arm with a fat nozzle
models['renegade.nod.flame-tank'] = { paint: { ...STEEL, main: '#6c6d75', panel: '#bd1c1c', glass: '#e2761f' }, build(rig) {
  tracks(rig, { half: 3.35, l: 11.6, w: 2.0, z: 0, n: 5, r: .74, front: [.75, .6], back: [.7, .62], rollers: 0, pad: .8, hub: roadwheel('frame') })
  rig.add('body', null, k => {
    k.at(0, 1.3, 0, () => k.box(4.4, 1.3, 10.6, { m: 'frame', b: .2 }))
    // the deck: a shallow tub upside down, its corners cut, a row of windows sunk in its sides
    const p = both([[3.3, 6.0], [4.35, 5.2], [4.7, 3.6], [4.7, -4.6], [4.2, -5.9]]), q = both([[2.9, 5.3], [3.75, 4.6], [3.95, 3.3], [3.95, -4.2], [3.6, -5.3]])
    k.loft([{ y: 1.55, p: scaled(p, .97, .98) }, { y: 1.75, p }, { y: 2.5, p }, { y: 2.6, p: scaled(p, .975, .98), hi: true }, { y: 3.0, p: q }], { m: 'main' })
    k.mirror(() => {
      k.at(4.66, 2.13, -.5, () => { k.box(.2, .66, 8.2, { m: 'trim', b: .05 }); for (const z of [-3.2, -1.6, 0, 1.6, 3.2]) k.at(.07, 0, z, () => k.box(.12, .4, 1.25, { m: 'frame', b: .03 })) }, [0, 0, .06])
      // the two pairs of lamps in the bow, the grille over them, a hatch and a vent beside the cabin
      k.at(2.55, 2.12, 5.98, () => { k.box(1.75, .62, .3, { m: 'frame', b: .06 }); for (const x of [-.4, .4]) k.at(x, 0, .12, () => k.box(.62, .36, .16, { m: 'glow', b: .06 })) }, [0, .22, 0])
      k.at(1.5, 3.0, 4.35, () => k.grille(1.7, 1.0, 5, { rim: 'main' })); k.at(3.3, 2.99, 2.1, () => { k.plate(rect(.9, 1.2, .1), .12, { m: 'trim', b: .04 }); k.at(0, .1, 0, () => k.plate(rect(.5, .76), .06, { m: 'ink', b: 0 })) })
    })
    k.at(0, 2.1, 6.0, () => k.box(2.4, .7, .3, { m: 'trim', b: .1 })); k.at(0, 1.35, 5.9, () => k.box(2.2, .8, .3, { m: 'frame', b: .08 }))
    // the cabin: red plates that fold up to a flat roof
    const r = (z, a, y, b, c, low = 2.95) => [[-b, low, z], [-b, c, z], [-a, y, z], [a, y, z], [b, c, z], [b, low, z]]
    skin(k, [r(4.5, 1.15, 3.2, 1.75, 3.08), r(3.9, 1.5, 3.65, 2.4, 3.3), r(.7, 1.6, 5.5, 3.05, 4.1), r(-2.2, 1.6, 5.75, 3.1, 4.3), r(-5.0, 1.3, 5.0, 2.4, 4.1), r(-5.6, 1.0, 4.2, 1.9, 3.6)], { m: 'panel' })
    k.mirror(() => { const c = [[1.15, 3.2, 4.5], [1.5, 3.65, 3.9], [1.6, 5.5, .7], [1.6, 5.75, -2.2], [1.3, 5.0, -5]]; for (let i = 1; i < 3; i++) k.tube([c[i], c[i + 1]], .07, { m: 'panel', n: 6 }) })
    k.at(0, 3.42, 4.3, () => k.box(1.6, .55, .5, { m: 'trim', b: .12 }), [-.3, 0, 0])
    k.mirror(() => { k.at(.72, 4.3, 2.78, () => k.at(0, .05, 0, () => k.box(.95, .12, .46, { m: 'ink', b: .03 })), [.524, 0, 0]); k.at(2.36, 4.92, -.6, () => k.box(.1, .34, .8, { m: 'ink', b: .02 }), [0, 0, .8]) })
    k.at(0, 5.62, -.7, () => k.grille(2.2, 2.0, 6, { rim: 'panel', m: 'frame' }), [-.086, 0, 0]); k.at(0, 5.4, -3.6, () => k.plate(rect(1.9, 2.1, .2), .14, { m: 'panel', b: .06 }), [-.262, 0, 0])
    // the drums: a cone in front, a black band with red rims, rivets
    k.mirror(() => k.at(3.62, 4.12, -.1, () => {
      const drum = (p, m, hi = []) => k.lathe(p, { axis: 'z', n: 14, m, hi })
      drum([[0, -5.8], [.6, -5.8], [.6, -6.05], [1.24, -6.05], [1.42, -5.8], [1.42, -4.84]], 'metal', [3]); drum([[1.42, -4.84], [1.52, -4.8], [1.52, -4.6], [1.44, -4.56]], 'panel'); drum([[1.44, -4.58], [1.44, -3.3]], 'frame'); drum([[1.44, -3.34], [1.52, -3.3], [1.52, -3.1], [1.42, -3.06]], 'panel')
      drum([[1.42, -3.08], [1.42, -1.9], [1.34, -1.72]], 'metal'); drum([[1.36, -1.74], [.6, .7], [.46, .9], [0, .9]], 'metal')
      k.at(1.38, .0, -3.95, () => k.lathe([[.5, 0], [.5, .12], [.3, .12]], { axis: 'x', n: 12, m: 'panel' }))
      k.one(() => { for (const z of [-2.0, -2.9]) for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.at(Math.cos(a) * 1.4, Math.sin(a) * 1.4, z, () => k.box(.13, .13, .13, { m: 'frame', b: .02 })) } })
      k.at(-.5, -1.1, -2.6, () => k.box(1.5, 1.0, 3.0, { m: 'frame', b: .12 })); k.at(-.5, -.7, .4, () => k.box(1.3, 1.0, 1.0, { m: 'frame', b: .12 }))
    }, [0, .05, 0], [.92, .92, 1]))
  })
  const gun = rig.add('main', null, k => k.mirror(() => k.at(3.66, 4.0, 1.15, () => {
    ball(k, .76, { m: 'metal', n: 16 })
    k.moving('recoil', [0, 0, 1], () => {
      // the arm with a row of slots, a dark neck, and the nozzle like a bottle
      k.at(0, 0, .5, () => { k.lathe([[.5, 0], [.5, 2.2], [.4, 2.3], [0, 2.3]], { axis: 'z', n: 12, m: 'metal' }); k.one(() => { for (let i = 0; i < 5; i++) for (const s of [1, -1]) { k.at(s * .5, .06, .4 + i * .38, () => k.box(.08, .16, .24, { m: 'ink', b: 0 })) } }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .5, .4 + i * .38, () => k.box(.16, .08, .24, { m: 'ink', b: 0 })) }) })
      k.at(0, 0, 2.7, () => k.lathe([[.34, 0], [.34, .55], [.42, .6], [.42, .8], [.34, .85]], { axis: 'z', n: 12, m: 'ink' }))
      k.at(0, 0, 3.4, () => { k.lathe([[.4, 0], [.62, .3], [.68, .5], [.68, 1.9], [.58, 2.35], [.42, 2.5], [.34, 2.5]], { axis: 'z', n: 14, m: 'metal', hi: [4] }); k.lathe([[.34, 2.5], [.28, 2.2], [0, 2.2]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[.7, .55], [.72, .6], [.72, .8], [.7, .85]], { axis: 'z', n: 14, m: 'frame' }) })
    })
  }, [0, -.02, 0])))
  rig.main = { ...gun, mouth: [[3.54, 4.0, 7.1], [-3.54, 4.0, 7.1]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Mobile Artillery: a low glass nose between the front wheels, a high red box on four more behind it, and one very long barrel that lies past the side of the cab
models['renegade.nod.mobile-artillery'] = { paint: { ...STEEL, main: '#7f8189', panel: '#b01b1e', glow: '#fff3cf', glass: '#1d4585', metal: '#8d8e99' }, build(rig) {
  const at = [[3.3, 4.1, 1.55, 1.5], [3.45, -2.3, 1.6, 1.5], [3.45, -5.7, 1.6, 1.5]]
  wheels(rig, { at, steer: 3, look(k, r, w) {
    tyre(k, r, w, { blocks: 0, wall: .6 }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; for (const s of [1, -1]) k.at(s * w * .24, Math.cos(a + s * .1) * r, Math.sin(a + s * .1) * r, () => k.box(w * .42, .18, r * .24, { m: 'rubber', b: .03 }), [a + s * .1, 0, 0]) } })
    k.lathe([[r * .62, w * .36], [r * .58, w * .46], [r * .48, w * .46], [r * .42, w * .2], [r * .26, w * .24], [r * .24, w * .5], [0, w * .52]], { axis: 'x', n: 16, m: 'trim', hi: [1] }); k.lathe([[r * .62, -w * .4], [0, -w * .4]], { axis: 'x', n: 14, m: 'frame' })
  } })
  rig.add('body', null, k => {
    k.at(0, 1.7, -1.4, () => k.box(3.2, 1.0, 12.2, { m: 'frame', b: .16 })); for (const [x, z, r] of at) k.at(0, r, z, () => k.at(-x, 0, 0, () => k.rod(.36, x * 2, { axis: 'x', m: 'frame' })))
    // the nose: a wedge that carries the lamps in red and white stripes
    skin(k, [[[-2.35, 1.35], [-2.35, 2.35], [2.35, 2.35], [2.35, 1.35]].map(([x, y]) => [x * .86, y + .55, 2.6]), [[-2.2, 1.2], [-2.2, 2.6], [2.2, 2.6], [2.2, 1.2]].map(([x, y]) => [x * .92, y, 4.9]), [[-2.35, 1.1], [-2.35, 1.75], [2.35, 1.75], [2.35, 1.1]].map(([x, y]) => [x, y, 7.1])], { m: 'main', hi: [1] })
    k.at(0, 1.35, 7.1, () => k.box(4.9, .7, .4, { m: 'trim', b: .12 })); k.at(0, .92, 6.7, () => k.box(3.6, .4, .8, { m: 'frame', b: .1 }))
    k.mirror(() => { k.at(1.75, 1.95, 6.7, () => { k.box(1.35, .66, 1.0, { m: 'panel', b: .1 }); k.at(0, .32, 0, () => k.box(.3, .08, .9, { m: 'accent', b: 0 })); for (const x of [-.32, .32]) k.at(x, 0, .46, () => k.lathe([[.26, 0], [.26, .12], [.18, .18], [0, .18]], { axis: 'z', n: 12, m: 'glow', hi: [1] })) }) })
    k.at(0, 2.12, 6.2, () => k.plate(rect(1.5, .5, .1), .1, { m: 'panel', b: .03 }), [.4, 0, 0])
    // the cockpit: four panes in a grey frame with red along it, a round hatch on top
    const g = [[[-1.75, 2.5, 6.0], [1.75, 2.5, 6.0], [2.1, 2.95, 3.7], [2.1, 3.3, 2.3], [-2.1, 3.3, 2.3], [-2.1, 2.95, 3.7]], [[-.95, 4.35, 4.3], [.95, 4.35, 4.3], [1.1, 4.45, 3.3], [1.1, 4.45, 2.4], [-1.1, 4.45, 2.4], [-1.1, 4.45, 3.3]]]
    skin(k, g, { m: 'glass' }); const post = (a, b, m, r) => k.tube([a, b], r, { m, n: 6 })
    k.at(0, 4.38, 3.35, () => { k.plate(both([[1.05, .98], [1.2, .05], [1.2, -1.0]]), .22, { m: 'trim', b: .07 }); k.at(0, .2, 0, () => k.lathe([[.62, 0], [.62, .1], [.5, .16], [0, .2]], { n: 16, m: 'glass', hi: [1] })) }, [.06, 0, 0])
    k.mirror(() => { post(g[0][1], g[1][1], 'trim', .15); post(g[0][2], g[1][2], 'trim', .14); post(g[0][1].map((v, i) => v + [.05, -.05, .1][i]), g[0][2], 'panel', .15); post(g[0][2], g[0][3], 'panel', .15)
      k.at(1.72, 3.5, 2.7, () => k.box(.24, 1.7, .9, { m: 'main', b: .08 }), [0, 0, .5]) }); k.at(0, 2.5, 6.02, () => k.box(3.6, .24, .28, { m: 'panel', b: .06 }))
    // the box: red walls that hang between the wheels, a grey deck with cut corners and a rim over them
    const p = both([[1.9, 2.5], [2.75, 1.6], [2.75, -7.0], [2.3, -7.6]]), d = both([[2.0, 2.8], [3.1, 1.7], [3.2, -1.2], [3.55, -2.4], [3.55, -6.7], [2.6, -7.8]])
    k.loft([{ y: 1.7, p: scaled(p, .84, .96) }, { y: 2.3, p }, { y: 4.4, p }], { m: 'panel' })
    k.loft([{ y: 4.1, p: scaled(d, .97, .98) }, { y: 4.25, p: d }, { y: 4.62, p: d }], { m: 'panel' }); k.loft([{ y: 4.6, p: scaled(d, .985) }, { y: 4.8, p: scaled(d, .95, .96), hi: true }], { m: 'main' })
    k.mirror(() => {
      // grey posts and slats on the walls, arches over the wheels behind
      k.at(2.78, 3.3, .65, () => { for (const z of [-.55, 0, .55]) k.at(0, 0, z, () => k.box(.14, .4, .36, { m: 'main', b: .04 })); k.at(0, .62, 0, () => k.box(.14, .26, 1.6, { m: 'main', b: .05 })) }); k.at(2.35, 3.1, 2.05, () => k.box(.7, 2.0, .3, { m: 'main', b: .06 }), [0, .75, 0])
      slice2(k, 3.2, [[-7.7, 3.4], [-6.9, 3.6], [-6.2, 4.15], [-1.9, 4.15], [-1.0, 3.4], [-.4, 3.3], [-.7, 4.5], [-7.5, 4.5]], .9, 'main')
    })
    k.at(-.2, 4.8, .9, () => k.plate([[-1.5, -.9], [1.1, -.9], [1.5, -.2], [1.1, .9], [-1.1, .9], [-1.5, .5]], .12, { m: 'trim', b: .05 }))
    // the round wells of the exhaust
    for (const [x, z] of [[2.25, .75], [2.45, -.75], [-2.3, .6]]) k.at(x, 4.78, z, () => { k.lathe([[.5, 0], [.5, .16], [.36, .16]], { n: 14, m: 'frame', hi: [1] }); k.lathe([[.36, .16], [.36, .06], [0, .06]], { n: 14, m: 'ink' }) })
    k.at(0, 3.2, -7.7, () => k.box(3.6, 1.6, .3, { m: 'main', b: .1 }))
  })
  const tur = rig.node(null, [0, 4.8, -4.3])
  rig.add('turret', tur, k => {
    k.lathe([[2.7, 0], [2.7, .16], [0, .16]], { n: 24, m: 'frame' })
    // the turret: low and eight-sided, its left half a red plate
    const p = both([[1.7, 3.1], [3.0, 1.7], [3.3, -1.4], [2.4, -3.2]])
    k.loft([{ y: .12, p: scaled(p, .98) }, { y: .62, p }, { y: .74, p: scaled(p, .97), hi: true }, { y: 1.4, p: scaled(p, .84, .84, 0, -.12) }], { m: 'main' }); k.loft([{ y: .1, p: scaled(p, 1.02) }, { y: .5, p: scaled(p, 1.03) }], { m: 'panel' })
    k.at(1.15, 1.38, -.35, () => k.plate([[-.95, -1.95], [1.0, -1.75], [1.4, .6], [.7, 2.05], [-.95, 2.05]], .16, { m: 'panel', b: .05 }))
    k.at(-1.15, 1.35, .3, () => { k.mirror(() => k.at(.86, 0, 0, () => k.box(.24, .7, 2.9, { m: 'trim', b: .06 }))) })
    k.at(-1.15, 1.5, -1.9, () => k.box(1.6, .3, .9, { m: 'panel', b: .06 }))
  })
  const gun = rig.add('main', tur, k => k.at(-1.15, 1.3, 1.0, () => k.moving('recoil', [0, 0, 0], () => {
    k.lathe([[0, -1.9], [.55, -1.9], [.7, -1.7], [.74, .6], [.66, 1.2], [.52, 1.5], [.5, 2.0], [.4, 2.1]], { axis: 'z', n: 14, m: 'trim', hi: [3] })
    k.lathe([[.4, 2.05], [.36, 8.8], [.5, 8.86], [.5, 10.2], [.4, 10.3], [.28, 10.3], [.28, 9.8], [0, 9.8]], { axis: 'z', n: 12, m: 'metal', hi: [4] }); k.at(0, 0, 9.3, () => k.lathe([[.51, 0], [.54, .04], [.54, .4], [.51, .44]], { axis: 'z', n: 12, m: 'ink' })); k.at(0, 0, 4.6, () => k.lathe([[.38, 0], [.46, .06], [.46, .4], [.38, .46]], { axis: 'z', n: 12, m: 'frame' }))
  })))
  rig.main = { ...gun, mouth: [[-1.15, 1.3, 11.3]] }; rig.sockets = {}
  return { tur }
} }
/** A standing plate with its middle at x. */
function slice2(k, x, p, th, m) { k.at(x, 0, 0, () => slice(k, p, th, { m })) }

// ================================================================ people
const TALL = { ...MAN, hip: [.82, 4.75], a: 2.08, b: 2.02, waist: 5.15, foot: [1.2, .9, -.7] }
/** A head a little larger than life, so that the face reads in a small picture. */
const large = (fn, s = 1.14) => k => k.at(0, -.06, 0, () => fn(k), [0, 0, 0], s)
/** A boot or a shoe below the ankle: w half wide, l long. cap: another surface for the toe. */
const shoe = (k, h, { m = 'frame', sole = 'rubber', cap = m, w = .62, l = 1.55, back = -.82 } = {}) => {
  const p = both([[w * .7, back], [w * .92, back * .5], [w * .86, .1], [w * 1.04, l * .5], [w * .9, l * .82], [w * .4, l]])
  k.loft([{ y: -h, p: scaled(p, 1.06) }, { y: -h + .2, p: scaled(p, 1.1) }], { m: sole })
  k.loft([{ y: -h + .18, p }, { y: -h + .44, p }, { y: -h * .3, p: scaled(p, .92, .7, 0, -.12) }, { y: .12, p: scaled(p, .84, .52, 0, -.2) }], { m, soft: true })
  k.loft([{ y: -h + .16, p: scaled(p, 1.05, .46, 0, l * .54) }, { y: -h + .42, p: scaled(p, 1.0, .44, 0, l * .53) }, { y: -h + .66, p: scaled(p, .66, .3, 0, l * .46) }], { m: cap, soft: true })
}
/** A piece of an arm is drawn for the left and mirrored for the right: is this the left one? */
const isLeft = k => k.m.determinant() > 0
const lens = (k, r, m = 'glass') => { k.lathe([[r, 0], [r * 1.02, .12], [r * .9, .2], [r * .8, .2]], { axis: 'z', n: 14, m: 'rubber', hi: [1] }); k.lathe([[r * .84, .14], [r * .6, .24], [0, .28]], { axis: 'z', n: 14, m, soft: true }) }
/** Short hair: a cap of it over the crown, down to the ears, with a rough front. */
const crop = (k, m, { up = .12, tufts = 5 } = {}) => {
  stack(k, [[.86, .74, .5, -.4], [1.1, .84, .72, -.24], [1.5, .87, .94, -.1], [1.86, .76, .86, -.06], [2.08 + up, .42, .5, -.02]], { m, n: 16 })
  k.one(() => { for (const [row, z] of [[0, .62], [1, .2], [2, -.26]]) for (let i = 0; i < tufts; i++) { const t = (i + (row % 2 ? .5 : 0)) / (tufts - 1) - .5; if (t < .56) k.at(t * 1.2, 1.96 + up - Math.abs(t) * .5 + (row ? .1 : 0), z - Math.abs(t) * .3, () => k.loft([{ y: -.3, p: rect(.42, .5, .08) }, { y: .3, p: scaled(rect(.12, .16, .03), 1, 1, 0, .14) }], { m }), [.3, 0, -t * .7]) } })
}

// ---------------------------------------------------------------- Havoc: bare arms, a brown vest, goggles pushed up into short red hair, a green computer on the left arm, big steel kneepads, and a rifle longer than his own height
const havoc = {
  ...palm('rubber'),
  bones: { ...TALL, foot: [1.5, 1.15, -.95], shoulder: [2.1, 2.62, 0], arm: [2.0, 1.95], chest: .34, look: -.16, neck: 3.0 },
  thigh(k, a) {
    const S = cloth(k, [[-.45, 0, .86, .92, .92], [.6, 0, .96, 1.0, .98], [a, .02, .8, .86, .82]]); spots(k, S, [[.75, .3, .3, .6], [1.5, 1.7, .4, .5], [1.0, PI, .4, .7]], 'panel')
    band(k, S, 1.1, .09, 'rubber'); k.at(.98, -.62, .1, () => { k.box(.4, .9, .8, { m: 'rubber', b: .1 }); k.at(.12, .1, 0, () => k.box(.3, .5, .56, { m: 'frame', b: .08 })) }, [0, 0, .06])
  },
  shin(k, b) {
    const S = cloth(k, [[-.25, .02, .8, .88, .8], [.4, .04, .88, .94, .86], [1.0, .02, .7, .74, .72]]); spots(k, S, [[1.4, .8, .3, .6]], 'panel')
    // a plate with four bolts on a black pad
    front(k, 0, .42, .74, () => { k.plate(both([[.62, -.5], [.74, -.2], [.74, .85], [.56, 1.2]]), .22, { m: 'rubber', b: .06 }); k.at(0, .2, .32, () => { k.plate(both([[.4, -.72], [.6, -.5], [.52, .1], [.6, .6], [.4, .78]]), .26, { m: 'metal', b: .1 }); k.at(0, .27, -.05, () => k.box(.2, .06, .3, { m: 'ink', b: 0 })) }) }, -.04)
    // the gaiter with its straps
    stack(k, [[-b - .2, .62, .66, -.02], [-1.3, .7, .76], [-1.0, .74, .78, 0, true]], { m: 'frame' }); stack(k, [[-1.86, .68, .74], [-1.66, .7, .76]], { m: 'rubber' }); stack(k, [[-1.36, .74, .8], [-1.16, .76, .82]], { m: 'rubber' })
  },
  boot(k, h) { shoe(k, h, { m: 'rubber', cap: 'metal', w: .7, l: 1.75 }) },
  pelvis(k) {
    const S = cloth(k, [[-.1, 0, 1.36, .98, .98], [.5, 0, 1.6, 1.1, 1.12], [1.0, 0, 1.3, .98, 1.02]], { n: 18 }); spots(k, S, [[1.1, .5, .3, .3], [1.0, -1.4, .4, .3]], 'panel')
    stack(k, [[-.3, 1.44, 1.06], [-.24, 1.52, 1.14], [.12, 1.52, 1.14], [.18, 1.44, 1.06, 0, true]], { m: 'rubber', n: 18 }); k.at(0, -.06, 1.16, () => k.box(.72, .46, .18, { m: 'metal', b: .06 })); k.mirror(() => k.at(1.2, -.14, .72, () => k.box(.56, .62, .46, { m: 'frame', b: .1 }), [0, .85, 0]))
  },
  torso(k) {
    const S = cloth(k, [[-3.2, -.02, .72, .64, .7], [-2.98, 0, 1.4, .86, .9], [-2.5, 0, 1.84, 1.16, 1.1], [-1.7, .04, 1.78, 1.28, 1.12], [-.8, 0, 1.4, 1.02, .98], [0, 0, 1.32, .96, .94]], { m: 'frame', n: 20 })
    // the open neck: skin, a green shirt under it, and the collar folded out
    front(k, 0, 2.92, .92, () => { k.plate(both([[.62, -.15], [.5, .4], [.16, 1.1]]), .28, { m: 'accent', b: .04 }); k.at(0, .02, .62, () => k.plate(both([[.4, 0], [.14, .62]]), .3, { m: 'panel', b: .03 })) }, -.14)
    k.mirror(() => { front(k, .5, 2.95, 1.0, () => k.plate([[.0, -.5], [.62, -.3], [.62, .3], [-.28, 1.3], [-.42, 1.05]], .26, { m: 'frame', b: .08 }), -.16)
      cover(k, S, { u: [1.1, 4.8], v: [.66, .92], h: .15, m: 'rubber', b: .04, na: 6, nb: 1 }); k.at(.98, .72, 1.02, () => k.box(.66, .74, .4, { m: 'frame', b: .1 }), [0, .3, 0]) })
    k.lathe([[.66, 2.8], [.86, 2.95], [.9, 3.2], [.78, 3.3], [.68, 3.2]], { n: 16, m: 'frame', soft: true, hi: [2] })
    k.at(0, .75, 1.04, () => k.box(.14, 1.2, .1, { m: 'metal', b: .02 }))
  },
  back(k) { k.at(0, 1.5, -1.25, () => { block(k, 1.9, 1.7, .7, 'rubber', { c: .2, y: -.9 }); k.mirror(() => k.at(.5, -.2, -.4, () => k.box(.7, .8, .3, { m: 'frame', b: .08 }))) }) },
  head: large(k => {
    stack(k, [[-.5, .66, .66, -.1], [.4, .6, .62, -.04]], { m: 'accent' }); face(k, { brow: 'trim' })
    stack(k, [[.18, .34, .3, .46], [.42, .56, .52, .3]], { m: 'accent', n: 8, soft: false }); k.at(0, .56, .94, () => k.box(.42, .08, .1, { m: 'trim', b: .02 }))
    crop(k, 'trim', { up: .2 })
    // goggles on the forehead: a strap, two lenses in one frame, a green lamp at their corner
    k.lathe([[.92, 1.46], [.98, 1.52], [.98, 1.78], [.92, 1.84]], { n: 18, m: 'rubber' })
    k.at(0, 1.72, .9, () => { k.box(1.56, .66, .3, { m: 'rubber', b: .12 }); k.mirror(() => k.at(.36, 0, .12, () => k.at(0, 0, 0, () => lens(k, .34), [0, .12, 0], [1.1, .82, 1]))); k.at(.82, .24, .06, () => k.lathe([[.2, 0], [.2, .2], [.12, .28], [0, .28]], { axis: 'z', n: 10, m: 'glow' })) }, [-.3, 0, 0])
    k.at(.52, .8, .82, () => k.box(.34, .1, .06, { m: 'panel', b: .02 }), [0, .5, .5])
  }),
  pad() {},
  upper(k, a) { cloth(k, [[-.5, 0, .1, .12, .12], [-.38, 0, .5, .54, .54], [.1, 0, .76, .78, .78], [.7, 0, .62, .66, .7], [1.3, 0, .6, .62, .64], [a, 0, .5, .54, .52]], { m: 'accent' }) },
  fore(k, b) { cloth(k, [[-.25, 0, .3, .34, .34], [.0, 0, .54, .56, .56], [.5, 0, .6, .62, .6], [b - .1, 0, .38, .4, .4]], { m: 'accent' }); stack(k, [[-b + .02, .46, .48], [-b + .36, .5, .52, 0, true]], { m: 'rubber' })
    if (isLeft(k)) k.at(.0, -b * .5, -.05, () => { k.loft([{ y: -.82, p: rect(1.1, 1.2, .2) }, { y: -.7, p: rect(1.3, 1.4, .24) }, { y: .5, p: rect(1.36, 1.46, .24) }, { y: .64, p: rect(1.16, 1.26, .2), hi: true }], { m: 'main' }); k.at(.62, -.08, 0, () => k.box(.2, .84, .96, { m: 'panel', b: .05 })); k.at(.72, -.08, 0, () => k.box(.08, .56, .66, { m: 'glow', b: 0 })) }) },
}
/** The ramjet rifle: a big scope, a long thin barrel and a brake at its end like a fist. */
const ramjet = k => {
  slice(k, [[-.55, .42], [-.55, -.05], [-1.5, -.2], [-2.9, -.72], [-3.1, -.6], [-3.1, .42], [-1.7, .52]], .52, { m: 'rubber' }); slice(k, [[-.75, .5], [2.3, .56], [2.6, .3], [2.5, -.18], [.3, -.3], [-.75, -.12]], .74, { m: 'metal' })
  k.at(0, -.5, -.05, () => k.box(.38, .9, .46, { m: 'rubber', b: .1 }), [.28, 0, 0]); k.at(0, -.5, 1.1, () => k.box(.44, .8, .8, { m: 'rubber', b: .08 }), [.1, 0, 0])
  k.at(0, .1, 3.1, () => { k.box(.62, .6, 1.9, { m: 'rubber', b: .14 }); k.one(() => { for (const z of [-.6, -.2, .2, .6]) for (const s of [1, -1]) k.at(s * .31, .06, z, () => k.box(.06, .16, .24, { m: 'ink', b: 0 })) }) })
  k.at(0, .16, 4.0, () => k.lathe([[.26, 0], [.26, .4], [.19, .5], [.17, 3.3], [.24, 3.36], [.24, 3.5]], { axis: 'z', n: 10, m: 'metal' }))
  k.at(0, .16, 7.4, () => { k.lathe([[.24, 0], [.5, .16], [.54, .3], [.54, 1.2], [.44, 1.34], [.26, 1.34], [.26, 1.0], [0, 1.0]], { axis: 'z', n: 8, m: 'rubber', hi: [3] }); k.one(() => { for (const z of [.5, .86]) for (const s of [1, -1]) k.at(s * .5, 0, z, () => k.box(.1, .36, .18, { m: 'metal', b: .02 })) }) })
  k.at(0, .56, .6, () => k.box(.3, .24, 1.3, { m: 'rubber', b: .05 }))
  k.at(0, 1.02, -.5, () => { k.lathe([[0, 0], [.27, 0], [.27, .6], [.21, .7], [.21, 1.5], [.36, 1.7], [.36, 2.4], [.3, 2.44]], { axis: 'z', n: 12, m: 'rubber', hi: [6] }); k.at(0, 0, 2.3, () => k.lathe([[.3, 0], [.2, .1], [0, .14]], { axis: 'z', n: 12, m: 'glow', soft: true })) })
}
models['renegade.gdi.havoc'] = { paint: { main: '#66793f', frame: '#6b4a30', trim: '#96502a', panel: '#3d4a28', metal: '#878c95', rubber: '#34343b', glow: '#4df070', accent: '#e4a97f', ink: '#14110f', glass: '#f3a22e' }, build(rig, u) {
  return trooper(rig, u, havoc, { two: { at: [-1.05, 1.0, 1.75], rot: [.02, .34, 0], draw: ramjet, grip: [0, -.5, -.05], grip2: [0, -.12, 2.9], mouth: [[0, .16, 8.8]] } })
} }

// ---------------------------------------------------------------- Hotwire: a teal beret over one ear, a sleeveless teal top with brown straps and a pack, orange trousers in tall grey boots, and the repair gun with a mouth like a drum
const hotwire = {
  ...palm('rubber', .62),
  bones: { ...TALL, hip: [.72, 4.85], a: 2.12, b: 2.08, foot: [1.1, 1.0, -.65], waist: 5.25, neck: 2.72, headZ: .1, shoulder: [1.5, 2.2, 0], arm: [1.8, 1.8], chest: .1, look: -.24 },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .8, .86, .9], [.4, 0, .88, .9, .92], [1.3, 0, .78, .8, .8], [a, .02, .74, .78, .74]], { m: 'panel' }); band(k, S, 1.02, .09, 'trim'); k.at(.86, -.5, 0, () => k.box(.36, .8, .7, { m: 'trim', b: .09 }), [0, 0, .06]) },
  shin(k, b) {
    // the trousers puff out over the edge of the boot
    cloth(k, [[-.22, .02, .72, .78, .72], [.3, .04, .82, .86, .8], [.62, .02, .64, .68, .66]], { m: 'panel' })
    stack(k, [[-b - .15, .48, .54, -.04], [-1.3, .54, .6, -.04], [-.6, .68, .72, 0], [-.46, .74, .78, 0, true]], { m: 'frame' }); stack(k, [[-.92, .68, .72], [-.72, .72, .76]], { m: 'rubber' })
  },
  boot(k, h) { shoe(k, h, { m: 'frame', w: .54, l: 1.5 }) },
  pelvis(k) {
    cloth(k, [[-.1, 0, 1.04, .78, .78], [.4, 0, 1.36, .94, 1.02], [.85, 0, 1.4, .94, 1.04], [1.2, 0, .9, .7, .8]], { m: 'panel', n: 18 })
    stack(k, [[-.24, 1.18, .88], [-.18, 1.26, .94], [.12, 1.3, .96], [.18, 1.22, .88, 0, true]], { m: 'rubber', n: 18 }); k.at(0, -.03, .98, () => k.box(.5, .36, .14, { m: 'metal', b: .05 }))
    // the mine on her hip: an eight-sided dish with yellow feet
    k.at(-1.4, -.42, .1, () => { k.lathe([[.62, 0], [.72, .1], [.66, .3], [.3, .36], [0, .36]], { axis: 'x', n: 8, m: 'rubber', hi: [2] }); k.at(.34, 0, 0, () => k.lathe([[.26, 0], [.2, .1], [0, .1]], { axis: 'x', n: 10, m: 'trim' })); for (let i = 0; i < 4; i++) k.at(.12, 0, 0, () => k.at(0, .7, 0, () => k.box(.34, .28, .5, { m: 'panel', b: .06 })), [i * PI / 2 + PI / 4, 0, 0]) }, [0, PI + .3, 0], .82)
  },
  torso(k) {
    const S = cloth(k, [[-2.76, -.04, .5, .5, .48], [-2.5, -.04, 1.0, .62, .64], [-2.15, 0, 1.36, .78, .78], [-1.6, .08, 1.28, .96, .8], [-.85, .02, .94, .72, .68], [-.1, 0, 1.06, .76, .76], [.1, 0, 1.12, .8, .8]], { m: 'main', n: 18 })
    k.mirror(() => k.at(.53, 1.68, .5, () => ball(k, .58, { m: 'main', n: 14 })))
    k.lathe([[.5, 2.4], [.6, 2.5], [.56, 3.0], [.48, 3.05]], { n: 14, m: 'main', soft: true })
    // the harness
    k.mirror(() => { k.tube([[.86, 2.5, -.5], [.92, 2.62, .1], [.86, 2.2, .86], [.92, 1.6, 1.0], [.8, .9, .74], [.75, .3, .76]], .15, { m: 'trim', step: 3 }) }); k.tube([[-1.24, 1.15, .1], [-.7, 1.1, .82], [0, 1.08, 1.0], [.7, 1.1, .82], [1.24, 1.15, .1]], .14, { m: 'trim', step: 3 }); k.at(0, 2.22, .86, () => k.box(1.5, .22, .14, { m: 'trim', b: .05 }), [-.3, 0, 0])
    k.at(0, 1.08, 1.04, () => k.box(.34, .34, .16, { m: 'metal', b: .05 }))
  },
  back(k) { k.at(0, 1.55, -1.25, () => { block(k, 1.9, 2.1, .9, 'trim', { c: .26, y: -1.05 }); k.at(0, .62, -.42, () => k.box(1.6, .7, .3, { m: 'trim', b: .1 })); k.mirror(() => k.at(.46, -.45, -.42, () => k.box(.7, .8, .34, { m: 'rubber', b: .08 }))) }) },
  head: large(k => {
    face(k, { brow: 'rubber', fine: true }); k.at(0, .58, .93, () => k.box(.34, .11, .12, { m: 'glass', b: .04 }))
    // dark hair, cut short at the neck
    stack(k, [[.62, .5, .36, -.5], [.8, .76, .5, -.38], [1.1, .83, .72, -.26], [1.5, .84, .9, -.12]], { m: 'rubber', n: 16 }); k.mirror(() => taper(k, [[.66, 1.62, .52, .2], [.8, 1.25, .42, .16], [.76, .86, .44, .04]], { m: 'rubber', n: 8 })); k.at(.3, 1.44, .8, () => k.box(.7, .16, .16, { m: 'rubber', b: .06 }), [0, .3, -.3])
    // the beret falls to her right
    stack(k, [[1.46, .86, .96, -.06], [1.7, .87, .97, -.06]], { m: 'rubber', n: 18 })
    k.at(-.1, 1.68, -.08, () => stack(k, [[-.04, .88, .97], [.14, 1.0, 1.05, -.02], [.34, .98, 1.0, -.06], [.6, .72, .76, -.08], [.7, .4, .44, -.08]], { m: 'main', n: 18 }), [.08, 0, .16]); k.at(.36, 1.94, .86, () => k.lathe([[.2, 0], [.2, .1], [0, .16]], { axis: 'z', n: 10, m: 'metal' }), [-.2, .3, 0])
  }, 1.18),
  pad() {},
  upper(k, a) { cloth(k, [[-.46, 0, .06, .08, .08], [-.38, 0, .3, .34, .34], [-.1, 0, .48, .52, .52], [.35, 0, .48, .5, .5], [1.0, 0, .4, .42, .42], [a, 0, .36, .39, .38]], { m: 'accent' }) },
  fore(k, b) {
    cloth(k, [[-.22, 0, .2, .22, .22], [-.05, 0, .36, .39, .39], [.45, 0, .4, .42, .4], [b - .1, 0, .28, .3, .3]], { m: 'accent' }); stack(k, [[-b + .05, .36, .38], [-b + .14, .42, .44], [-.62, .48, .5], [-.55, .44, .46, 0, true]], { m: 'main' })
    if (isLeft(k)) k.at(.3, -b * .55, 0, () => k.box(.36, .9, .7, { m: 'metal', b: .08 }))
  },
}
/** The repair gun: a ring as wide as her chest with small nozzles around it, two short pipes behind. */
const mender = k => {
  k.at(0, .35, 1.5, () => {
    k.lathe([[0, -.5], [.9, -.5], [1.12, -.3], [1.12, .1], [1.3, .24], [1.3, .8], [1.18, .94], [1.02, .94], [.98, .56], [.5, .5]], { axis: 'z', n: 10, m: 'metal', hi: [6] })
    k.lathe([[1.0, .56], [.7, .6], [.62, .72], [.42, .72], [.34, .6], [.2, .7], [0, .7]], { axis: 'z', n: 16, m: 'rubber' }); k.lathe([[.3, .66], [.3, .78], [0, .8]], { axis: 'z', n: 12, m: 'frame' })
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 1.34, .4, () => { k.lathe([[0, -.7], [.2, -.7], [.24, -.6], [.24, .62], [.14, .7], [.14, .5], [0, .5]], { axis: 'z', n: 10, m: 'metal', hi: [3] }); k.at(0, -.06, -.1, () => k.box(.56, .3, .44, { m: 'panel', b: .06 })) }), [0, 0, i * PI / 2 + PI / 4])
  })
  slice(k, [[-1.0, .15], [-1.0, .8], [1.1, .95], [1.1, -.2], [.2, -.1]], .72, { m: 'rubber', b: .12 })
  k.mirror(() => k.at(.3, .82, -2.0, () => { k.lathe([[.2, .5], [.2, .04], [.32, 0], [.36, .06], [.36, 1.0], [.3, 1.1], [.3, 2.6]], { axis: 'z', n: 12, m: 'metal' }); k.lathe([[0, .3], [.22, .3]], { axis: 'z', n: 10, m: 'ink' }) })); k.at(0, .86, -.5, () => k.box(1.36, .5, .7, { m: 'panel', b: .1 }))
  k.tube([[0, 1.0, -.4], [0, 1.6, -.1], [0, 1.75, .6], [0, 1.6, 1.2]], .13, { m: 'metal', step: 4 })
  slice(k, [[-.4, .2], [.2, .2], [.1, -1.1], [-.5, -1.1]], .4, { m: 'rubber', b: .1 }); slice(k, [[-.45, -.95], [1.0, -.75], [1.0, .1], [.76, .1], [.76, -.55], [-.45, -.75]], .3, { m: 'rubber', b: .06 })
  k.at(.95, -.45, 1.35, () => k.lathe([[0, -.95], [.18, -.95], [.22, -.85], [.22, .7], [0, .7]], { n: 10, m: 'rubber' }), [0, 0, .75])
}
models['renegade.gdi.hotwire'] = { paint: { main: '#1f8078', panel: '#d5801f', trim: '#6a3f26', frame: '#565762', metal: '#a3a7ae', rubber: '#2b2a30', glow: '#ffffff', accent: '#ecb18d', ink: '#141114', glass: '#b8503f' }, build: (rig, u) => trooper(rig, u, hotwire, { two: { at: [-.85, .75, 1.35], rot: [.02, .3, 0], draw: mender, grip: [0, -.45, -.1], grip2: { at: [1.25, -.75, 1.35], bar: [-.68, .73, 0], back: [.7, .7, .3], pole: [1, -.6, -.4] }, mouth: [[0, .35, 2.4]] } }) }

// ---------------------------------------------------------------- Dr. Mobius: an old man with long white hair, a red tie and a white coat down to his knees, holding the lightning gun with its bent bar over the open middle
const mobius = {
  ...palm('accent', .68),
  bones: { ...TALL, hip: [.68, 5.1], a: 2.2, b: 2.12, foot: [.85, .38, -.3], waist: 5.45, neck: 3.0, headZ: .2, shoulder: [1.85, 2.5, 0], arm: [2.0, 1.95], chest: .16, look: -.2, bow: .04 },
  thigh(k, a) { cloth(k, [[-.4, 0, .78, .8, .82], [a, .02, .68, .74, .7]], { m: 'panel' }) },
  shin(k, b) { cloth(k, [[-.25, .02, .68, .74, .7], [.6, .02, .66, .72, .7], [b + .3, .06, .74, .86, .76]], { m: 'panel' }) },
  boot(k, h) { shoe(k, h, { m: 'rubber', sole: 'ink', w: .56, l: 1.6 }) },
  pelvis(k) { cloth(k, [[-.3, 0, 1.24, .86, .86], [.5, 0, 1.4, .98, 1.0], [1.0, 0, 1.0, .8, .86]], { m: 'panel', n: 16 }); stack(k, [[-.34, 1.3, .92], [-.06, 1.32, .94]], { m: 'rubber', n: 16 }); k.at(0, -.2, .95, () => k.box(.42, .3, .12, { m: 'metal', b: .04 })) },
  torso(k) {
    // the shirt with the tie, and the coat around it, open in front
    const S = cloth(k, [[-3.2, -.02, .56, .56, .56], [-2.95, 0, 1.2, .78, .84], [-2.4, 0, 1.56, .98, .96], [-1.4, .02, 1.46, 1.02, .96], [-.4, 0, 1.24, .92, .9], [.3, 0, 1.3, .94, .94]], { m: 'frame', n: 18 })
    const open = q => .34 + .26 * q
    k.mirror(() => {
      cover(k, S, { u: [.55, 5], v: [q => open(q), PI], h: .26, m: 'main', b: .06, na: 8, nb: 9, tip: .22 })
      // the lapel, a pocket with the badge on one side
      front(k, .74, 2.98, .92, () => k.plate([[-.3, -.1], [.2, -.26], [.62, .62], [.42, .8], [.52, .98], [-.16, 2.1], [-.3, 1.3]], .22, { m: 'main', b: .07 }), -.13)
    })
    front(k, 1.02, 1.95, 1.3, () => { k.plate(rect(.78, .9, .06), .14, { m: 'glass', b: .04 }); k.at(0, .13, -.08, () => k.plate(rect(.5, .4), .05, { m: 'frame', b: 0 })) }, -.04)
    k.lathe([[.56, 2.95], [.72, 3.0], [.66, 3.4], [.56, 3.42]], { n: 14, m: 'frame', soft: true })
    front(k, 0, 3.0, 1.0, () => { k.plate(both([[.2, -.16], [.14, .16]]), .24, { m: 'trim', b: .05 }); k.at(0, 0, .14, () => k.plate(both([[.13, 0], [.32, 1.8], [0, 2.2]]), .18, { m: 'trim', b: .05 })) }, -.05)
  },
  // the long skirts of the coat
  tail(k) { const S = limb([[-.3, 0, 1.4, 1.04, 1.04, 2.2], [.2, 0, 1.6, 1.2, 1.16, 2.4], [1.4, .06, 1.84, 1.7, 1.4, 2.8], [2.9, .12, 2.04, 1.95, 1.65, 3]]); cover(k, S, { u: [.0, 3], v: [q => .04 + .2 * q, PI + .02], h: .12, m: 'main', b: .05, na: 8, nb: 9, tip: .08, sink: .04 }) },
  pad() {},
  upper(k, a) { cloth(k, [[-.42, 0, .5, .56, .56], [.1, 0, .74, .76, .76], [1.0, 0, .68, .7, .7], [a, 0, .64, .66, .66]], { m: 'main' }) },
  fore(k, b) { cloth(k, [[-.25, 0, .6, .64, .64], [.5, 0, .66, .68, .68], [b - .5, 0, .66, .68, .68]], { m: 'main' }); stack(k, [[-b + .42, .68, .7], [-b + .48, .74, .76], [-b + .72, .74, .76], [-b + .78, .68, .7, 0, true]], { m: 'main' }); cloth(k, [[b - .6, 0, .34, .36, .36], [b, 0, .32, .34, .34]], { m: 'accent' }) },
}
/** Long white hair, brushed back from a high forehead, over the ears and down to the collar. */
mobius.head = large(k => {
  face(k, { brow: 'main' }); k.at(0, .6, .94, () => k.box(.42, .07, .1, { m: 'trim', b: .02 })); k.at(0, .3, .74, () => k.box(.5, .3, .22, { m: 'main', b: .08 }), [.15, 0, 0])
  const lock = p => taper(k, p.map(([x, y, z, r]) => [x, y, z, r, r * .55]), { m: 'metal', n: 8, seg: 3 })
  // brushed back from a high forehead: strands over the crown, thin locks before the ears, loose ends behind them
  k.one(() => {
    stack(k, [[.45, .5, .3, -.56], [.7, .7, .46, -.44], [1.1, .8, .62, -.32], [1.6, .84, .82, -.16], [1.94, .74, .8, -.08], [2.14, .4, .5, -.1]], { m: 'metal', n: 16 })
    k.mirror(() => { for (const [x, d] of [[.12, 0], [.36, .06], [.58, .16]]) lock([[x, 1.84 - d, .72 - d, .1], [x * 1.15, 2.1 - d, .3, .18], [x * 1.3, 2.0 - d * 1.4, -.45, .18], [x * 1.3, 1.5, -.9, .1]]) })
  })
  k.mirror(() => {
    lock([[.62, 1.72, .5, .1], [.8, 1.4, .42, .16], [.83, 1.0, .4, .15], [.78, .6, .46, .12], [.86, .3, .54, .03]])
    k.at(.8, 1.02, .04, () => k.box(.16, .42, .3, { m: 'accent', b: .06 }), [0, 0, .1])
    lock([[.7, 1.4, -.5, .2], [.84, .8, -.4, .22], [.8, .3, -.42, .18], [1.02, -.02, -.4, .03]]); lock([[.3, 1.2, -.9, .26], [.36, .5, -.98, .28], [.4, .05, -.96, .22], [.52, -.35, -1.05, .03]])
  })
  lock([[0, 1.2, -.98, .26], [0, .3, -1.08, .3], [-.05, -.3, -1.1, .22], [.05, -.65, -1.15, .03]])
})
/** The Volt Auto Rifle: a disc at its root, a bar that bends down to the three prongs, a ribbed grip below, and lightning between them. */
const volt = k => {
  slice(k, [[-.7, .5], [-.7, .05], [-1.7, -.2], [-2.0, -.55], [-3.2, -.75], [-3.3, .1], [-2.0, .3], [-1.6, .5]], .5, { m: 'rubber' })
  slice(k, [[-.9, .1], [-.7, .7], [.0, 1.05], [.9, 1.0], [1.3, .5], [1.1, -.25], [-.4, -.3]], .8, { m: 'metal', b: .12 })
  k.mirror(() => k.at(.4, .32, .25, () => { k.lathe([[.5, 0], [.5, .12], [.4, .2], [.28, .2], [.24, .12], [0, .12]], { axis: 'x', n: 16, m: 'panel', hi: [1] }) }))
  k.at(0, -.55, -.1, () => k.box(.36, .9, .46, { m: 'rubber', b: .1 }), [.26, 0, 0]); k.at(0, -.55, 1.0, () => { k.lathe([[0, -.6], [.28, -.6], [.34, -.5], [.34, .3], [0, .3]], { n: 12, m: 'metal', hi: [2] }) }, [-.2, 0, 0])
  // the bar above
  slice(k, [[.1, 1.0], [.7, 1.45], [4.6, .95], [5.3, .3], [5.0, .16], [4.4, .62], [.9, 1.05]], .46, { m: 'metal', b: .1 }); k.at(.24, 1.02, 2.6, () => k.box(.06, .1, 3.0, { m: 'ink', b: 0 }), [.125, 0, 0]); k.at(-.24, 1.02, 2.6, () => k.box(.06, .1, 3.0, { m: 'ink', b: 0 }), [.125, 0, 0])
  // the grip below, and its joint
  k.at(0, -.42, 1.4, () => { k.lathe([[.18, -.2], [.18, .6], [.34, .7], [.38, .8], [.38, 3.2], [.28, 3.4], [.14, 3.5], [0, 3.5]], { axis: 'z', n: 8, m: 'rubber', hi: [2] }); k.one(() => { for (let i = 0; i < 7; i++) k.at(0, 0, 1.1 + i * .3, () => k.lathe([[.38, -.05], [.43, 0], [.38, .05]], { axis: 'z', n: 8, m: 'metal' })) }) })
  slice(k, [[4.5, -.5], [5.1, .3], [5.35, .1], [4.9, -.62]], .3, { m: 'metal', b: .06 })
  // the emitter
  k.at(0, .2, 5.0, () => { k.lathe([[0, 0], [.42, 0], [.48, .08], [.48, .5], [.4, .58], [0, .58]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); for (let i = 0; i < 3; i++) k.at(0, 0, .5, () => k.at(0, .27, 0, () => k.lathe([[.11, 0], [.11, .9], [.16, .94], [.16, 1.1], [0, 1.2]], { axis: 'z', n: 8, m: 'metal' })), [0, 0, i * PI * 2 / 3]) })
  // the lightning
  k.one(() => { for (const s of [1, -1]) k.tube([[0, .35, 1.2], [s * .16, .6, 1.8], [-s * .1, .15, 2.4], [s * .16, .5, 3.0], [-s * .12, .1, 3.7], [s * .1, .4, 4.2], [0, .2, 4.9]], .09, { m: 'glow', step: 1, n: 5 }); k.tube([[0, .2, 6.2], [.14, .34, 6.5], [-.1, .1, 6.8], [0, .22, 7.0]], .07, { m: 'glow', step: 1, n: 5 }) })
}
models['renegade.gdi.mobius'] = { paint: { main: '#eceef1', panel: '#4b4c55', trim: '#c81f2c', frame: '#2a7685', metal: '#c3c7cf', rubber: '#2e2d33', glow: '#8fe6ff', accent: '#d49a72', ink: '#131215', glass: '#cfe4d8' }, build: (rig, u) => trooper(rig, u, mobius, { two: { at: [-1.0, .35, 1.5], rot: [-.02, .34, 0], draw: volt, grip: [0, -.5, -.1], grip2: [0, -.42, 3.3], mouth: [[0, .2, 6.3]] } }) }

// ---------------------------------------------------------------- General Raveshaw: a high red officer's cap with a black peak, round black glasses, a black tunic with red lapels, red breeches in tall black boots, and the railgun
const raveshaw = {
  ...palm('rubber', .7),
  bones: { ...TALL, hip: [.78, 4.8], a: 2.12, b: 2.06, foot: [1.15, .85, -.7], waist: 5.2, neck: 3.0, shoulder: [2.0, 2.5, 0], arm: [2.0, 1.95], chest: .22, look: -.22 },
  // breeches: wide at the thigh, tight at the knee
  thigh(k, a) { cloth(k, [[-.4, 0, .86, .94, .94], [.4, 0, 1.12, 1.04, 1.06], [1.2, 0, 1.06, .98, .98], [a, .02, .72, .8, .76]], { m: 'trim' }) },
  shin(k, b) {
    cloth(k, [[-.24, .02, .7, .78, .72], [.2, .03, .74, .8, .76], [.5, .02, .68, .72, .7]], { m: 'trim' })
    stack(k, [[-b - .15, .54, .6, -.04], [-1.3, .6, .68, -.04], [-.5, .76, .8, 0], [-.2, .84, .9, .02], [-.12, .78, .84, .02, true]], { m: 'rubber' })
  },
  boot(k, h) { shoe(k, h, { m: 'rubber', sole: 'ink', w: .6, l: 1.65 }) },
  pelvis(k) { cloth(k, [[.1, 0, 1.36, .98, 1.0], [.9, 0, 1.2, .94, 1.0]], { m: 'trim', n: 16 }) },
  torso(k) {
    const S = cloth(k, [[-3.18, -.02, .7, .62, .66], [-2.95, 0, 1.46, .86, .9], [-2.45, 0, 1.78, 1.1, 1.06], [-1.5, .02, 1.66, 1.16, 1.04], [-.5, 0, 1.4, 1.02, .98], [.3, 0, 1.56, 1.1, 1.08], [.95, 0, 1.68, 1.18, 1.18]], { m: 'main', n: 20 })
    band(k, S, 5.82, .1, 'trim', .08)
    stack(k, [[-.26, 1.46, 1.08], [-.2, 1.54, 1.16], [.14, 1.5, 1.12], [.2, 1.42, 1.04, 0, true]], { m: 'rubber', n: 18 }); k.at(0, -.03, 1.14, () => k.box(.6, .42, .16, { m: 'metal', b: .05 }))
    // red shirt, red tie, and lapels edged in red
    front(k, 0, 3.0, .96, () => { k.plate(both([[.56, -.12], [.4, .6], [.06, 2.0]]), .26, { m: 'trim', b: .04 }); k.at(0, .14, .1, () => k.plate(both([[.14, 0], [.2, 1.2], [0, 1.7]]), .16, { m: 'trim', b: .05 })) }, -.1)
    k.mirror(() => { front(k, .52, 2.98, 1.06, () => { k.plate([[-.14, -.3], [.5, -.3], [.86, .5], [.56, .62], [.66, .8], [-.36, 2.2], [-.52, 2.0]], .2, { m: 'trim', b: .05 }); k.at(.02, .1, .02, () => k.plate([[-.02, -.26], [.44, -.26], [.74, .42], [.42, .56], [.5, .76], [-.3, 1.92], [-.4, 1.75]], .18, { m: 'frame', b: .06 })) }, -.12)
      // shoulder boards with red bars
      k.at(1.42, 2.98, 0, () => { k.box(1.1, .16, .8, { m: 'trim', b: .05 }); for (const x of [-.2, .14]) k.at(x, .1, 0, () => k.box(.14, .06, .62, { m: 'main', b: 0 })) }, [0, 0, -.32]) })
    front(k, 1.0, 1.9, 1.16, () => k.lathe([[.24, 0], [.24, .1], [.14, .1]], { n: 12, m: 'metal' }), -.06); k.mirror(() => front(k, .86, .82, 1.02, () => { k.plate(rect(.8, .8, .1), .14, { m: 'main', b: .04 }); k.at(0, -.3, .08, () => k.plate(rect(.86, .3, .06), .14, { m: 'frame', b: .04 })) }, .06))
    k.one(() => { for (const y of [.75, .3]) k.at(0, y, 1.1, () => k.lathe([[.1, 0], [.1, .08], [0, .1]], { axis: 'z', n: 8, m: 'metal' })) })
    k.lathe([[.58, 2.85], [.78, 2.98], [.76, 3.36], [.62, 3.4]], { n: 14, m: 'main', soft: true })
  },
  head: large(k => {
    face(k, { brow: 'rubber' })
    // dark stubble at the back and sides, a thin moustache and a goatee
    stack(k, [[.6, .72, .46, -.4], [1.1, .81, .68, -.28], [1.5, .82, .88, -.12]], { m: 'rubber', n: 16 }); k.at(0, .18, .72, () => k.box(.26, .34, .2, { m: 'rubber', b: .07 }), [.2, 0, 0]); k.at(0, .74, .98, () => k.box(.5, .08, .1, { m: 'rubber', b: .02 })); k.at(0, .56, .95, () => k.box(.36, .07, .08, { m: 'trim', b: .02 }))
    // round spectacles
    k.mirror(() => k.at(.34, 1.14, .88, () => { k.lathe([[.2, 0], [.3, 0], [.31, .08], [.24, .12], [.2, .08]], { axis: 'z', n: 14, m: 'ink' }); k.lathe([[.22, .03], [0, .08]], { axis: 'z', n: 12, m: 'glass' }) }, [0, .22, 0])); k.at(0, 1.16, 1.02, () => k.box(.16, .06, .06, { m: 'ink', b: 0 })); k.mirror(() => k.at(.76, 1.18, .3, () => k.box(.06, .08, 1.1, { m: 'ink', b: 0 }), [0, .14, 0]))
    // the cap: a black band, a short peak, and a high crown that leans forward
    stack(k, [[1.56, .86, .97, -.06], [1.98, .93, 1.03, -.05]], { m: 'rubber', n: 18 })
    k.at(0, 1.6, .7, () => k.plate(both([[.84, -.1], [.78, .3], [.44, .58], [0, .66]]), .12, { m: 'rubber', b: .05 }), [.16, 0, 0])
    k.at(0, 1.96, -.05, () => stack(k, [[0, .95, 1.05], [.16, 1.08, 1.16, .02], [.62, 1.26, 1.3, .1], [.76, 1.2, 1.22, .1], [.98, .74, .76, .02], [1.02, .3, .3]], { m: 'trim', n: 12, soft: false }), [-.1, 0, 0])
    k.at(0, 1.8, .99, () => k.lathe([[.18, 0], [.18, .1], [0, .15]], { axis: 'z', n: 10, m: 'metal' }))
  }, 1.16),
  pad() {},
  upper(k, a) {
    const S = cloth(k, [[-.4, 0, .54, .6, .6], [.1, 0, .82, .84, .84], [1.0, 0, .72, .76, .76], [a, 0, .68, .7, .7]], { m: 'main' })
    for (const v of [[-2.2, -.9], [.9, 2.2]]) cover(k, S, { u: [1.4, 2.15], v, h: .1, m: 'trim', b: .03, na: 2, nb: 4 })
  },
  fore(k, b) { cloth(k, [[-.25, 0, .62, .68, .68], [.5, 0, .7, .74, .74], [b - .4, 0, .62, .66, .66]], { m: 'main' }); stack(k, [[-b + .3, .6, .62], [-b + .36, .68, .7], [-b + .56, .68, .7], [-b + .62, .62, .64, 0, true]], { m: 'trim' }) },
}
/** The railgun: a grey drum of coils with dark arrows, an olive frame with a handle on top, a thin barrel and a thick sleeve at its end. */
const rail = k => {
  slice(k, [[-.9, .4], [-.8, -.2], [-1.5, -.25], [-2.7, -.95], [-3.1, -.9], [-3.1, .3], [-1.8, .6]], .54, { m: 'panel' }); slice(k, [[-1.6, .24], [-1.6, -.02], [-2.8, -.5], [-2.85, .1]], .6, { m: 'rubber', b: .05 })
  slice(k, [[-1.0, .1], [-.8, .85], [1.0, .85], [1.0, -.25], [-.4, -.3]], .9, { m: 'panel', b: .12 }); k.tube([[0, .8, -.7], [0, 1.3, -.45], [0, 1.36, .7], [0, .85, 1.0]], .13, { m: 'panel', step: 3 })
  k.at(0, -.5, -.1, () => k.box(.38, .95, .48, { m: 'rubber', b: .1 }), [.28, 0, 0])
  k.at(0, .34, .9, () => { k.lathe([[0, 0], [.58, 0], [.64, .06], [.64, 2.2], [.5, 2.5], [.34, 2.7], [.24, 2.7]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); k.mirror(() => { for (const z of [.4, .85, 1.3]) k.at(.6, 0, z, () => slice(k, [[0, .34], [.26, .34], [.5, 0], [.26, -.34], [0, -.34], [.22, 0]], .12, { m: 'rubber', b: 0 })) }) })
  slice(k, [[.4, -.2], [3.4, -.2], [4.0, -.42], [3.6, -.8], [.9, -.8], [.4, -.5]], .66, { m: 'panel', b: .12 }); k.mirror(() => k.one(() => { for (const z of [3.0, 3.25, 3.5]) k.at(.34, -.48, z, () => k.box(.05, .34, .1, { m: 'ink', b: 0 })) }))
  k.at(0, .34, 3.4, () => k.lathe([[.24, 0], [.24, 1.4]], { axis: 'z', n: 10, m: 'metal' })); k.tube([[0, .78, 1.0], [0, .8, 4.6]], .09, { m: 'metal', step: 1 }); k.at(0, .46, 4.7, () => k.box(.72, 1.0, .5, { m: 'panel', b: .1 })); k.at(0, 1.02, 4.7, () => k.lathe([[.2, -.16], [.2, .16], [0, .16], [0, -.16], [.2, -.16]], { axis: 'z', n: 10, m: 'rubber' }))
  k.at(0, .34, 4.9, () => k.lathe([[.3, 0], [.42, .06], [.42, 1.9], [.36, 2.0], [.28, 2.0], [.28, 1.6], [0, 1.6]], { axis: 'z', n: 12, m: 'metal', hi: [2] }))
}
models['renegade.nod.raveshaw'] = { paint: { main: '#3b3a42', panel: '#87862f', trim: '#c4212a', frame: '#4d4c56', metal: '#a4a7b0', rubber: '#29282e', glow: '#ff5a4a', accent: '#d09a76', ink: '#111013', glass: '#6b2a1c' }, build: (rig, u) => trooper(rig, u, raveshaw, { two: { at: [-1.05, .5, 1.5], rot: [0, .34, 0], draw: rail, grip: [0, -.5, -.1], grip2: [0, -.62, 2.2], mouth: [[0, .34, 6.9]] } }) }

// ---------------------------------------------------------------- Black Hand stealth soldier: a slim suit of steel muscles with red plates, a smooth red mask without a face, and the red laser rifle like a long slab with a crystal under its tip
const stealth = {
  hand: k => hand(k, { m: 'rubber', back: 'rubber', k: .74 }), fist: k => fist(k, { m: 'rubber', back: 'rubber', k: .74 }),
  bones: { ...TALL, hip: [.8, 4.95], a: 2.2, b: 2.15, foot: [1.35, 1.25, -1.0], waist: 5.3, neck: 2.95, headZ: .25, shoulder: [1.95, 2.5, 0], arm: [2.05, 2.0], chest: .34, bow: .1, look: -.14 },
  thigh(k, a) {
    const S = cloth(k, [[-.4, 0, .74, .82, .82], [.5, 0, .86, .92, .9], [1.4, 0, .74, .8, .76], [a, .02, .58, .66, .62]], { m: 'main' })
    // ribs in front, a long red plate on the outside with a light in it
    k.one(() => { for (const u of [.9, 1.25, 1.6, 1.95]) cover(k, S, { u: [q => u - .07 - .16 * Math.sin(q * PI), q => u + .05 - .16 * Math.sin(q * PI)], v: [-.75, .75], h: .05, m: 'glow', b: 0, na: 1, nb: 5, worn: false }) })
    cover(k, S, { u: [q => .55 + .25 * Math.abs(q * 2 - 1), q => 2.75 - .3 * Math.abs(q * 2 - 1)], v: [.85, 2.1], h: .2, m: 'panel', b: .06, bulge: .1 }); k.at(.98, -.75, .1, () => k.lathe([[.22, 0], [.2, .12], [0, .14]], { axis: 'x', n: 10, m: 'glow' }))
  },
  shin(k, b) {
    const S = cloth(k, [[-.25, .02, .58, .66, .6], [.45, -.02, .68, .7, .76], [1.2, 0, .54, .58, .58], [b + .1, 0, .46, .5, .5]], { m: 'main' })
    cover(k, S, { u: [q => .85 - .2 * Math.sin(q * PI), 2.7], v: [-1.0, 1.0], h: .18, m: 'panel', b: .06, bulge: .05 })
    front(k, 0, .4, .6, () => { k.plate(both([[.38, -.5], [.56, -.2], [.5, .5], [0, .9]]), .3, { m: 'panel', b: .1 }); k.at(0, .05, .28, () => k.plate(both([[.2, -.16], [0, .22]]), .08, { m: 'glow', b: 0 })) }, -.06)
  },
  boot(k, h) { shoe(k, h, { m: 'frame', cap: 'panel', w: .54, l: 1.6 }) },
  pelvis(k) {
    cloth(k, [[-.3, 0, 1.12, .8, .8], [.3, 0, 1.3, .92, .96], [.9, 0, 1.0, .8, .86], [1.2, 0, .5, .5, .56]], { m: 'frame', n: 16 })
    front(k, 0, .22, .84, () => { k.plate(both([[1.02, -.1], [.9, .3], [.26, 1.2], [0, 1.3]]), .26, { m: 'panel', b: .08 }); k.at(0, -.16, .1, () => k.plate(both([[.7, -.2], [.62, .14], [.2, .5]]), .3, { m: 'main', b: .08 })) }, .1)
    k.mirror(() => k.at(1.26, -.1, .1, () => k.lathe([[.34, 0], [.34, .14], [.22, .2], [0, .2]], { axis: 'x', n: 12, m: 'panel', hi: [1] })))
  },
  torso(k) {
    const S = cloth(k, [[-3.15, 0, .6, .56, .6], [-2.95, 0, 1.2, .8, .84], [-2.4, 0, 1.72, 1.1, 1.0], [-1.6, .04, 1.56, 1.16, .98], [-.7, 0, 1.12, .86, .82], [.05, 0, 1.08, .8, .8]], { m: 'main', n: 20 })
    // ribs of steel over the belly, then the red shell over chest and shoulders, open in the middle in a V
    k.one(() => { for (const u of [3.5, 3.95, 4.4, 4.8]) cover(k, S, { u: [q => u - .09 + .3 * Math.abs(q - .5), q => u + .03 + .3 * Math.abs(q - .5)], v: [-.95, .95], h: .05, m: 'ink', b: 0, na: 1, nb: 6, worn: false }) })
    k.mirror(() => { cover(k, S, { u: [q => 1.2 + 0 * q, q => 2.5 + 1.0 * q], v: [q => .22 + .16 * q, 1.35], h: .26, m: 'panel', b: .08, bulge: .12, na: 5, nb: 5 }); cover(k, S, { u: [q => 3.7 - .3 * q, 4.7], v: [1.0, 1.7], h: .18, m: 'panel', b: .06 })
      k.tube([S(1.3, .3, .3), S(2.1, .3, .4), S(2.9, .42, .34), S(3.4, .8, .34)], .06, { m: 'glow', step: 3 }) })
    front(k, 0, 2.5, 1.12, () => k.plate(both([[.3, -.4], [.36, .1], [0, .9]]), .16, { m: 'main', b: .06 }), -.1)
    k.lathe([[.5, 2.8], [.66, 2.95], [.6, 3.4], [.5, 3.45]], { n: 14, m: 'frame', soft: true })
  },
  back(k) { k.at(0, 1.7, -1.1, () => { block(k, 1.4, 2.0, .7, 'frame', { c: .2, y: -1.0 }); k.mirror(() => k.at(.45, .1, -.35, () => k.box(.3, 1.4, .2, { m: 'panel', b: .06 }))); k.at(0, .2, -.42, () => k.box(.16, 1.0, .12, { m: 'glow', b: .03 })) }) },
  head: large(k => {
    // an egg: the red mask in front, steel behind, a ridge between them
    stack(k, [[-.45, .5, .54, -.06], [.5, .46, .5, -.02]], { m: 'frame' })
    stack(k, [[.08, .34, .4, .3], [.3, .56, .66, .16], [.75, .72, .86, .06], [1.3, .8, .96, -.02], [1.8, .68, .84, -.05], [2.1, .42, .54, -.05], [2.2, .16, .2, -.05]], { m: 'panel', n: 18 })
    // steel at the neck and under the chin, a ridge from there over the crown, seams beside it, eyes that glow
    stack(k, [[.0, .5, .4, -.44], [.4, .72, .56, -.36], [1.0, .82, .7, -.28], [1.5, .8, .74, -.26], [1.62, .74, .7, -.26]], { m: 'main', n: 16 })
    k.at(0, .24, .74, () => k.loft([{ y: -.3, p: both([[.26, -.3], [.24, .1], [.12, .2]]) }, { y: .3, p: both([[.4, -.3], [.36, .22], [.14, .34]]) }], { m: 'main' }), [.12, 0, 0])
    k.tube([[0, .66, .98], [0, 1.2, 1.0], [0, 1.72, .78], [0, 2.1, .32], [0, 2.16, -.3], [0, 1.8, -.82]], .1, { m: 'accent', step: 4 })
    k.mirror(() => { k.at(.33, 1.18, .86, () => k.box(.4, .14, .12, { m: 'glow', b: .04 }), [-.1, .36, .2]); k.tube([[.2, .62, .92], [.5, .82, .74], [.6, 1.3, .7], [.46, 1.78, .58]], .05, { m: 'ink', step: 3, n: 6 }); k.at(.76, 1.0, -.02, () => k.lathe([[.3, 0], [.3, .12], [.18, .2], [0, .2]], { axis: 'x', n: 12, m: 'metal', hi: [1] })); k.tube([[.8, .75, 0], [.86, .3, -.05], [.7, -.3, -.2]], .09, { m: 'rubber', step: 3 }) })
  }, 1.04),
  pad(k) { k.at(.16, .1, 0, () => { stack(k, [[-.5, .74, .8, 0], [-.1, .84, .88], [.3, .7, .76], [.52, .36, .42]], { m: 'main', n: 14 }); k.at(.62, -.05, .42, () => k.lathe([[.28, 0], [.26, .12], [0, .16]], { axis: 'z', n: 10, m: 'glow' }), [0, .6, 0]) }, [0, 0, -.2]) },
  upper(k, a) { const S = cloth(k, [[-.35, 0, .5, .54, .54], [.2, 0, .66, .68, .68], [1.1, 0, .54, .58, .58], [a, 0, .48, .5, .5]], { m: 'main' }); band(k, S, 2.0, .07, 'glow', .04) },
  fore(k, b) {
    const S = cloth(k, [[-.25, 0, .48, .54, .54], [.35, 0, .6, .64, .62], [b - .2, 0, .44, .46, .46]], { m: 'main' })
    for (const v of [[-2.7, -.4], [.5, 2.6]]) cover(k, S, { u: [.5, 1.7], v, h: .1, m: 'panel', b: .06, bulge: .06 }); k.at(-.82, -.75, 0, () => k.lathe([[.22, 0], [.2, .1], [0, .12]], { axis: 'x', n: 10, m: 'glow' }), [0, PI, 0]); stack(k, [[-b + .02, .42, .44], [-b + .4, .52, .54, 0, true]], { m: 'rubber' })
  },
}
/** The laser rifle: a black stock and grip, a red blade of a barrel with holes at its end, a red crystal in a clamp below. */
const laser = k => {
  slice(k, [[-.5, .5], [-.6, .05], [-1.5, -.1], [-2.9, -.62], [-3.1, -.56], [-3.1, .28], [-1.6, .56]], .5, { m: 'rubber' }); slice(k, [[-.8, .62], [1.4, .72], [1.4, -.1], [.6, -.34], [-.8, -.12]], .66, { m: 'rubber', b: .1 })
  k.at(0, -.5, -.1, () => k.box(.36, .95, .46, { m: 'rubber', b: .1 }), [.28, 0, 0]); k.at(0, .92, -.1, () => { k.box(.3, .36, .8, { m: 'rubber', b: .06 }); k.at(0, .1, .2, () => k.box(.36, .3, .3, { m: 'rubber', b: .06 })) })
  slice(k, [[.5, .3], [1.0, .86], [5.0, 1.0], [6.2, .5], [6.4, -.02], [6.1, -.24], [2.4, -.3], [1.6, -.62], [1.0, -.62], [.8, -.1]], .72, { m: 'panel', b: .14 }); slice(k, [[1.2, .84], [1.5, 1.02], [4.7, 1.12], [5.1, .98]], .4, { m: 'accent', b: .08 })
  k.mirror(() => { k.at(.37, .2, 2.9, () => k.box(.08, .24, 2.6, { m: 'metal', b: .03 }), [-.02, 0, 0]); k.one(() => { for (const [z, y] of [[5.0, .62], [5.4, .56], [5.75, .44], [5.0, .28], [5.4, .22], [5.75, .12]]) k.at(.34, y, z, () => k.lathe([[.1, 0], [.1, .06], [0, .06]], { axis: 'x', n: 8, m: 'ink' })) }) })
  k.at(0, .24, 6.3, () => k.box(.3, .3, .24, { m: 'ink', b: .03 }))
  k.at(0, -.52, 3.1, () => { k.lathe([[0, 0], [.2, 0], [.24, .1], [.24, 1.1], [.16, 1.2], [.16, 1.7]], { axis: 'z', n: 10, m: 'rubber', hi: [3] }); k.at(0, .2, .6, () => k.box(.24, .4, .4, { m: 'rubber', b: .04 })) }); k.at(0, -.52, 4.6, () => k.lathe([[0, 0], [.3, .08], [.34, .2], [.34, 1.2], [0, 1.95]], { axis: 'z', n: 6, m: 'accent' }))
}
models['renegade.nod.black-hand-stealth-soldier'] = { paint: { main: '#6e717c', panel: '#b1141d', trim: '#7a1016', frame: '#44454e', metal: '#b9bcc6', rubber: '#2b2a30', glow: '#e01408', accent: '#e0303a', ink: '#121013', glass: '#c0121e' }, build: (rig, u) => trooper(rig, u, stealth, { two: { at: [-1.0, 1.0, 1.7], rot: [-.02, .36, 0], draw: laser, grip: [0, -.5, -.1], grip2: [0, -.4, 2.3], mouth: [[0, .24, 6.5]] } }) }

/** Trousers in a shin guard: a bent plate on the knee and a long guard down to the boot. */
const guards = (knee, guard, cap, { mark = null } = {}) => (k, b) => {
  cloth(k, [[-.24, .02, .74, .8, .76], [.4, .02, .8, .86, .82], [b - .3, 0, .6, .64, .64]], { m: 'main' })
  k.loft([{ y: -b - .18, p: scaled(rect(1.5, 1.6, .34), 1, 1, 0, .04) }, { y: -b + .1, p: scaled(rect(1.6, 1.7, .36), 1, 1, 0, .04) }, { y: -.75, p: scaled(rect(1.76, 1.8, .4), 1, 1, 0, .04) }, { y: -.6, p: scaled(rect(1.66, 1.7, .36), 1, 1, 0, .04), hi: true }], { m: guard })
  front(k, 0, .5, .62, () => { k.plate(both([[.46, -.76], [.78, -.44], [.9, .2], [.82, .72], [.4, .98]]), .46, { m: knee, b: .14 }); k.at(0, .2, -.6, () => k.plate(both([[.34, -.36], [.42, .2], [.3, .34]]), .42, { m: cap, b: .1 })); if (mark) k.at(0, .44, .3, () => mark(k)) }, -.05)
}

// ---------------------------------------------------------------- Rocket soldier officer (as Nod wears him): a red beret, a black gas mask with red eyes in a huge padded collar, red arms and legs, and a rocket tube as thick as his chest at his hip
const rocketeer = {
  hand: k => hand(k, { m: 'rubber', back: 'frame', k: .86 }), fist: k => fist(k, { m: 'rubber', back: 'frame', k: .86 }),
  bones: { ...TALL, hip: [.98, 4.65], a: 2.02, b: 1.98, foot: [1.7, 1.1, -.95], waist: 5.05, neck: 3.1, headZ: .3, shoulder: [2.25, 2.55, 0], arm: [2.05, 2.0], chest: .3, look: -.18, bow: .05 },
  thigh(k, a) {
    const S = cloth(k, [[-.4, 0, .88, .94, .94], [.6, 0, .94, 1.0, .98], [a, .02, .78, .84, .8]], { m: 'main' })
    cover(k, S, { u: [.75, 2.1], v: [.35, 2.0], h: .28, m: 'trim', b: .1, bulge: .12 }); band(k, S, 1.15, .1, 'rubber')
  },
  shin(k, b) {
    const S = cloth(k, [[-.24, .02, .74, .8, .76], [.4, .02, .84, .9, .86], [b - .1, 0, .66, .7, .7]], { m: 'main' })
    // padded rolls of red below the knee, a grey plate with a yellow point on it
    for (const y of [-.82, -1.2, -1.58]) stack(k, [[y - .2, .74, .8, .06], [y - .1, .86, .94, .06], [y + .1, .88, .96, .06], [y + .19, .78, .84, .06]], { m: 'main' })
    front(k, 0, .42, .66, () => { k.plate(both([[.46, -.6], [.8, -.3], [.8, .5], [.46, .78]]), .36, { m: 'trim', b: .12 }); k.at(0, .35, -.02, () => k.plate([[-.42, -.3], [.42, -.3], [0, .5]], .1, { m: 'glow', b: .02 })) }, -.05)
  },
  boot(k, h) { shoe(k, h, { m: 'rubber', cap: 'frame', w: .74, l: 1.75 }); stack(k, [[-.1, .72, .78, -.12], [.32, .82, .88, -.06], [.42, .76, .82, -.06, true]], { m: 'rubber' }) },
  pelvis(k) { cloth(k, [[-.2, 0, 1.4, 1.0, 1.0], [.5, 0, 1.66, 1.14, 1.16], [1.0, 0, 1.3, 1.0, 1.04]], { m: 'main', n: 18 }); front(k, 0, .1, 1.02, () => k.plate(both([[1.0, -.1], [.9, .5], [.4, 1.0]]), .3, { m: 'frame', b: .1 }), .08) },
  torso(k) {
    const S = cloth(k, [[-2.95, 0, 1.5, .98, 1.0], [-2.5, 0, 2.0, 1.3, 1.24], [-1.6, .04, 1.94, 1.42, 1.26], [-.6, .02, 1.7, 1.26, 1.14], [.1, 0, 1.66, 1.2, 1.12], [.45, 0, 1.7, 1.24, 1.16]], { m: 'panel', n: 20 })
    band(k, S, 3.85, .14, 'rubber', .1); k.at(0, -.0, 1.32, () => k.box(.64, .46, .18, { m: 'metal', b: .05 }))
    // the vest: a zip, four pockets, and quilted shoulders that stand out like wings
    k.at(0, 1.5, 1.42, () => k.box(.14, 2.1, .14, { m: 'rubber', b: .03 }), [-.02, 0, 0])
    k.mirror(() => {
      k.at(.92, .82, 1.24, () => { k.box(.86, .8, .3, { m: 'panel', b: .1 }); k.at(0, .26, .1, () => k.box(.94, .3, .26, { m: 'trim', b: .07 })) }, [0, .26, 0]); k.at(.98, 1.98, 1.34, () => k.box(.4, .34, .12, { m: 'main', b: .04 }), [0, .24, 0])
      k.at(1.74, 2.78, 0, () => {
        k.loft([{ y: -.62, p: [[-.5, -1.1], [.72, -1.0], [.72, 1.0], [-.5, 1.1]] }, { y: -.1, p: [[-.6, -1.12], [1.02, -.98], [1.02, .98], [-.6, 1.12]] }, { y: .22, p: [[-.7, -1.0], [.92, -.8], [.92, .8], [-.7, 1.0]] }, { y: .4, p: [[-.7, -.7], [.5, -.5], [.5, .5], [-.7, .7]] }], { m: 'panel' })
        for (const x of [.0, .36, .72]) k.tube([[x, -.5, 1.12], [x, -.05, 1.12 - x * .06], [x, .34 - x * .16, .84], [x, .46 - x * .24, 0], [x, .34 - x * .16, -.84], [x, -.3, -1.1]], .1, { m: 'trim', step: 2, n: 6 })
      }, [0, 0, -.2])
    })
    // the collar: a thick horseshoe, open in front, as high as his mouth
    const C = [[-.34, 1.95, 1.42, .3], [-.86, 2.6, 1.18, .42], [-1.26, 3.2, .4, .46], [-1.06, 3.55, -.5, .46], [0, 3.7, -.9, .46], [1.06, 3.55, -.5, .46], [1.26, 3.2, .4, .46], [.86, 2.6, 1.18, .42], [.34, 1.95, 1.42, .3]]
    taper(k, C.map(([x, y, z, r]) => [x, y, z, r, r * .8]), { m: 'trim', n: 12, seg: 3, ref: [0, 1, .2] })
    k.lathe([[1.1, 2.7], [.9, 3.2], [0, 3.2]], { n: 16, m: 'rubber' })
  },
  back(k) { k.at(0, 1.4, -1.5, () => { block(k, 2.2, 2.0, .8, 'frame', { c: .24, y: -1.0 }); k.mirror(() => k.at(.56, 0, -.45, () => k.lathe([[0, -.9], [.3, -.9], [.36, -.78], [.36, .78], [.3, .9], [0, .9]], { n: 12, m: 'trim', hi: [3] }))) }) },
  head: large(k => {
    // all black: hood and mask, two red lenses, a round filter over the mouth
    stack(k, [[-.45, .6, .64, -.06], [.4, .72, .76, -.04], [1.0, .8, .92, -.02], [1.6, .78, .9, -.04], [1.9, .56, .66, -.06]], { m: 'rubber', n: 16 })
    k.at(0, .56, .78, () => k.loft([{ y: -.42, p: both([[.3, -.4], [.3, .2], [.16, .32]]) }, { y: .3, p: both([[.5, -.4], [.46, .26], [.2, .44]]) }, { y: .52, p: both([[.36, -.4], [.3, .1], [.14, .2]]), hi: true }], { m: 'frame' }), [.1, 0, 0]); k.at(0, .52, 1.12, () => { k.lathe([[.3, -.1], [.3, .16], [.24, .24], [0, .24]], { axis: 'z', n: 12, m: 'metal', hi: [1] }); k.one(() => { for (const y of [-.1, .06]) k.at(0, y, .25, () => k.box(.3, .06, .04, { m: 'ink', b: 0 })) }) })
    k.mirror(() => { k.at(.38, 1.2, .82, () => k.at(0, 0, 0, () => lens(k, .34), [-.04, .26, .1], [1.12, .84, 1])); k.at(.46, .5, .92, () => k.lathe([[.18, 0], [.18, .16], [.1, .22], [0, .22]], { axis: 'z', n: 10, m: 'metal' }), [0, .8, 0]) })
    stack(k, [[1.5, .86, .97, -.06], [1.76, .88, .99, -.06]], { m: 'rubber', n: 18 })
    // the beret: high over the badge, folded down on one side
    k.at(-.06, 1.74, -.08, () => stack(k, [[-.04, .9, 1.0], [.14, 1.04, 1.1, -.02], [.4, 1.04, 1.06, -.04], [.7, .76, .82, -.06], [.8, .4, .44, -.06]], { m: 'main', n: 18 }), [.04, 0, .2]); k.at(.3, 2.06, .92, () => k.box(.36, .42, .16, { m: 'glow', b: .06 }), [-.16, .24, 0])
  }, 1.1),
  pad() {},
  upper(k, a) { cloth(k, [[-.35, 0, .62, .68, .68], [.2, 0, .86, .9, .9], [1.0, 0, .8, .84, .84], [a, 0, .72, .76, .76]], { m: 'main' }) },
  fore(k, b) { cloth(k, [[-.25, 0, .68, .74, .74], [.4, 0, .8, .84, .84], [b - .2, 0, .6, .64, .64]], { m: 'main' }); for (const [y, w] of [[-b + .1, .72], [-b + .52, .8]]) stack(k, [[y - .16, w - .04, w], [y - .06, w + .06, w + .1], [y + .14, w + .08, w + .12], [y + .24, w, w + .04, 0, true]], { m: 'panel' }); k.at(0, -.1, .7, () => k.box(.9, .9, .4, { m: 'trim', b: .14 }), [.1, 0, 0]) },
}
/** The rocket launcher: a tube with a five-sided mouth, fins and rods along it, green frames, and an open box behind for the hand. */
const bazooka = k => {
  const five = r => Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2; return [Math.sin(a) * r, Math.cos(a) * r] })
  /** A five-sided piece along +Z: [z, radius]... */
  const pent = (st, m, hi = []) => k.at(0, 0, 0, () => k.loft(st.map(([z, q], i) => ({ y: z, p: five(q), hi: hi.includes(i) })), { m }), [PI / 2, 0, 0])
  k.lathe([[0, -1.0], [.86, -1.0], [.92, -.9], [.92, 3.2]], { axis: 'z', n: 14, m: 'frame', hi: [1] })
  // the box behind, open on its sides
  slice(k, [[-3.0, .8], [-2.8, 1.05], [-.6, 1.05], [-.6, .6], [-2.4, .6], [-2.4, -.75], [-.6, -.75], [-.6, -1.1], [-2.7, -1.1], [-3.0, -.8]], 1.3, { m: 'accent', b: .1 }); k.at(0, -.05, -1.0, () => k.box(1.5, 2.0, .5, { m: 'accent', b: .12 }))
  k.at(0, -.1, -1.75, () => k.box(.4, 1.5, .5, { m: 'rubber', b: .1 }))
  // frames, warning stripes, a sight
  for (const [z, r] of [[.3, 1.12], [2.4, 1.14]]) pent([[z, r - .08], [z + .1, r + .1], [z + .5, r + .1], [z + .6, r - .06]], 'accent'); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, .94, 1.15 + i * .36, () => k.box(1.0, .08, .17, { m: 'glow', b: .02 }), [0, .5, 0]) })
  k.at(-.3, 1.32, -.4, () => { k.box(.5, .5, 1.0, { m: 'rubber', b: .1 }); k.at(0, 0, .5, () => k.box(.3, .3, .06, { m: 'glass', b: 0 })) })
  // the mouth
  pent([[3.0, .92], [3.2, 1.16], [4.0, 1.2], [4.12, 1.1], [4.3, 1.1], [4.42, 1.22], [5.1, 1.3], [5.25, 1.2]], 'frame'); pent([[4.12, 1.16], [4.3, 1.16]], 'glow'); k.at(0, 0, 5.22, () => { k.lathe([[.98, 0], [.92, .1], [.8, .1], [.78, .02]], { axis: 'z', n: 16, m: 'metal' }); k.lathe([[.86, .06], [0, .06]], { axis: 'z', n: 16, m: 'ink' }) })
  // rods held by fins
  for (const a of [.62, -.62, PI - .4, PI + .4]) k.at(0, 0, 0, () => { k.at(0, 1.3, 1.0, () => k.lathe([[0, 0], [.13, 0], [.13, 3.4], [0, 3.4]], { axis: 'z', n: 8, m: 'metal' })); for (const z of [1.1, 3.6]) k.at(0, 0, z, () => slice(k, [[-.3, .9], [.5, .9], [.7, 1.75], [.4, 1.5], [-.1, 1.4]], .16, { m: 'frame', b: .04 })) }, [0, 0, a])
}
models['renegade.shared.rocket-soldier-officer'] = { paint: { main: '#c32227', panel: '#5a5d66', trim: '#7f828c', frame: '#3f4148', metal: '#9a9da5', rubber: '#28282d', glow: '#ffcf3a', accent: '#58683c', ink: '#121114', glass: '#ff3a34' }, build: (rig, u) => trooper(rig, u, rocketeer, { two: { at: [-1.5, -.35, 1.35], rot: [.0, .34, 0], draw: bazooka, grip: { at: [0, .1, -1.75], bar: [0, 1, 0] }, grip2: { at: [.75, -.95, 1.8], bar: [0, 0, 1], back: [.6, -.8, 0], pole: [1, -.8, -.4] }, mouth: [[0, 0, 5.4]] } }) }

// ---------------------------------------------------------------- Shotgun trooper (as GDI dresses him): a round green helmet with an orange visor, a dark green vest with a high collar and pointed shoulders, tan sleeves and trousers, lilac kneepads, and a short thick shotgun
const shotgunner = {
  hand: k => hand(k, { m: 'frame', back: 'panel', k: .84 }), fist: k => fist(k, { m: 'frame', back: 'panel', k: .84 }),
  bones: { ...TALL, hip: [.9, 4.7], a: 2.05, b: 2.0, foot: [1.55, .9, -.8], waist: 5.1, neck: 3.12, headZ: .2, shoulder: [2.05, 2.5, 0], arm: [2.0, 1.95], chest: .26, look: -.2 },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .84, .9, .9], [.6, 0, .9, .96, .94], [a, .02, .76, .82, .78]], { m: 'main' }); k.one(() => { for (const v of [.6, 1.4, -.5]) cover(k, S, { u: [.3, 2.8], v: [v - .05, v + .05], h: .05, m: 'panel', b: 0, na: 6, nb: 1, worn: false }) }) },
  shin: guards('trim', 'panel', 'trim', { mark: k => k.one(() => { for (const x of [-.14, .14]) k.at(x, 0, 0, () => k.box(.13, .05, .4, { m: 'ink', b: 0 }), [0, .12, 0]) }) }),
  boot(k, h) { shoe(k, h, { m: 'frame', w: .68, l: 1.75 }) },
  pelvis(k) {
    cloth(k, [[-.2, 0, 1.3, .96, .96], [.5, 0, 1.54, 1.08, 1.1], [1.0, 0, 1.2, .96, 1.0]], { m: 'main', n: 18 })
    // the apron of the vest
    front(k, 0, .16, 1.02, () => k.plate(both([[1.1, -.3], [1.0, .5], [.6, 1.02], [0, 1.1]]), .34, { m: 'panel', b: .12 }), .06)
  },
  torso(k) {
    const S = cloth(k, [[-2.95, 0, 1.4, .92, .96], [-2.45, 0, 1.88, 1.2, 1.14], [-1.6, .04, 1.78, 1.34, 1.16], [-.7, 0, 1.4, 1.1, 1.0], [0, 0, 1.36, 1.02, .98], [.4, 0, 1.42, 1.06, 1.02]], { m: 'panel', n: 20 })
    // a breastplate with a round badge, bent plates over the belly
    cover(k, S, { u: [q => .75 + .5 * Math.abs(q * 2 - 1) ** 2, q => 2.75 - .35 * Math.abs(q * 2 - 1)], v: [-.86, .86], h: .24, m: 'panel', b: .1, bulge: .18, na: 5, nb: 8 }); front(k, 0, 1.86, 1.68, () => { k.lathe([[.42, 0], [.42, .08], [.34, .12], [.3, .08]], { n: 16, m: 'glow' }); k.lathe([[.3, .08], [0, .1]], { n: 16, m: 'frame' }) }, -.04)
    cover(k, S, { u: [2.95, 3.55], v: [-.9, .9], h: .2, m: 'panel', b: .08, nb: 8 }); cover(k, S, { u: [3.7, 4.35], v: [-.86, .86], h: .16, m: 'panel', b: .08, nb: 8 })
    k.mirror(() => {
      // the shoulder comes to a point that stands off the arm; a buckle and a yellow mark on the strap
      k.at(1.66, 2.72, 0, () => k.loft([{ y: -.55, p: both([[1.0, -.98], [1.0, .98]]).map(([x, z]) => [x * .5 + (x > 0 ? .34 : -.3), z]) }, { y: .1, p: both([[1.0, -.84], [1.0, .84]]).map(([x, z]) => [x > 0 ? .98 : -.8, z]) }, { y: .3, p: both([[1.0, -.7], [1.0, .7]]).map(([x, z]) => [x > 0 ? .86 : -.8, z]), hi: true }], { m: 'panel' }), [0, 0, -.16])
      k.at(1.04, 2.5, 1.06, () => k.box(.5, .7, .2, { m: 'rubber', b: .06 }), [-.3, .3, 0]); k.at(.6, 2.7, 1.2, () => k.box(.62, .12, .1, { m: 'glow', b: .02 }), [-.5, .2, -.1])
    })
    // the collar, higher behind
    k.at(0, 3.0, .05, () => k.lathe([[1.0, -.25], [1.12, .05], [1.06, .34], [.94, .42], [.84, .34], [.8, .0]], { n: 18, m: 'frame', soft: true, hi: [3] }), [.16, 0, 0], [1, 1, .96])
  },
  back(k) { k.at(0, 1.5, -1.3, () => { block(k, 2.0, 2.1, .8, 'frame', { c: .24, y: -1.0 }); k.at(0, .2, -.44, () => k.box(1.3, .9, .2, { m: 'trim', b: .07 })) }) },
  head: large(k => {
    face(k, { brow: 'rubber' }); k.at(0, .58, .94, () => k.box(.4, .08, .1, { m: 'main', b: .02 }))
    // the helmet, cheek guards to the jaw, the visor pulled down over the eyes, a clip above it
    stack(k, [[.5, .86, .66, -.42], [1.0, .98, .92, -.24], [1.45, 1.02, 1.12, -.1]], { m: 'panel', n: 18 }); k.at(0, 1.42, -.1, () => stack(k, [[0, 1.02, 1.12], [.34, .98, 1.08], [.66, .78, .88], [.88, .46, .54], [.96, .16, .2]], { m: 'panel', n: 18 }))
    k.lathe([[1.04, 1.4], [1.09, 1.46], [1.09, 1.6], [1.03, 1.66]], { n: 18, m: 'frame' })
    k.mirror(() => { k.at(.86, .82, .28, () => k.box(.26, 1.0, .74, { m: 'panel', b: .1 }), [.06, 0, .06]); k.at(1.06, 1.1, -.05, () => k.lathe([[.34, 0], [.34, .14], [.22, .22], [0, .22]], { axis: 'x', n: 12, m: 'frame', hi: [1] })) })
    const F = form([[0, .72, .98, .56, .1, .1], [0, 1.0, 1.06, .72, .12, .12], [0, 1.4, 1.06, .74, .12, .12], [0, 1.66, .92, .62, .1, .1]]); cover(k, F, { u: [.02, 2.98], v: [PI - 1.45, PI + 1.45], h: .14, m: 'glass', b: .04, na: 6, nb: 8 })
    k.at(0, 1.78, .92, () => k.box(.24, .34, .2, { m: 'metal', b: .05 }), [-.35, 0, 0])
  }, 1.03),
  pad() {},
  upper(k, a) { const S = cloth(k, [[-.35, 0, .56, .62, .62], [.2, 0, .78, .82, .82], [1.0, 0, .72, .76, .76], [a, 0, .66, .7, .7]], { m: 'main' }); k.one(() => { for (const v of [.7, 1.7, 2.7, -.6]) cover(k, S, { u: [.7, 2.9], v: [v - .06, v + .06], h: .05, m: 'panel', b: 0, na: 5, nb: 1, worn: false }) }) },
  fore(k, b) {
    cloth(k, [[-.25, 0, .62, .68, .68], [.4, 0, .68, .72, .72]], { m: 'main' })
    // the gauntlet flares at the elbow
    stack(k, [[-b + .05, .54, .56], [-b + .5, .6, .62], [-.8, .84, .9], [-.66, .9, .96], [-.56, .8, .86, 0, true]], { m: 'panel', n: 10, soft: false })
  },
}
/** The shotgun: a thick barrel over a tube, a ribbed slide, a bare frame for a stock. */
const pump = k => {
  slice(k, [[-.9, .5], [-.7, .66], [2.0, .66], [2.1, .3], [2.0, -.2], [.2, -.26], [-.9, .1]], .76, { m: 'rubber', b: .1 }); k.mirror(() => k.at(.39, .36, .9, () => k.box(.06, .22, .9, { m: 'metal', b: .02 })))
  k.at(0, -.5, -.15, () => k.box(.42, 1.1, .5, { m: 'rubber', b: .1 }), [.34, 0, 0])
  k.tube([[0, .4, -.8], [0, .35, -2.6]], .11, { m: 'metal', step: 1 }); k.tube([[0, .1, -.8], [0, -.5, -2.5]], .11, { m: 'metal', step: 1 }); k.at(0, -.06, -2.6, () => k.box(.44, 1.2, .26, { m: 'rubber', b: .08 }), [.08, 0, 0])
  k.at(0, .42, 1.9, () => { k.lathe([[.34, 0], [.34, 3.3], [.4, 3.34], [.4, 3.7], [.26, 3.7], [.26, 3.3], [0, 3.3]], { axis: 'z', n: 14, m: 'metal', hi: [3] }); k.at(0, .42, 3.5, () => k.box(.12, .2, .24, { m: 'rubber', b: .03 })) }); k.at(0, -.08, 1.9, () => k.lathe([[.22, 0], [.22, 2.9], [.27, 2.94], [.27, 3.15], [0, 3.2]], { axis: 'z', n: 12, m: 'metal' }))
  k.at(0, .02, 3.3, () => { k.box(.86, .86, 1.7, { m: 'rubber', b: .18 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, -.02, -.6 + i * .3, () => k.box(.92, .6, .12, { m: 'frame', b: .03 })) }) })
}
models['renegade.shared.shotgun-trooper'] = { paint: { main: '#b08a52', panel: '#42543f', trim: '#908fa9', frame: '#333c37', metal: '#a5a8b0', rubber: '#2c2c31', glow: '#f2c43c', accent: '#e2aa84', ink: '#121211', glass: '#ff9416' }, build: (rig, u) => trooper(rig, u, shotgunner, { two: { at: [-1.05, .7, 1.75], rot: [.02, .36, 0], draw: pump, grip: [0, -.55, -.15], grip2: [0, -.15, 3.2], mouth: [[0, .42, 5.7]] } }) }
