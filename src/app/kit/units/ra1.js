// Red Alert (1996) and its Remastered Collection: Soviet machines in red with black guns and steel, Allied ones in blue with pale plates.
import { rect, both, scaled } from '../shape.js'
import { ball, canopy, hull, lerp, onWing, sec, skin, wing } from '../forms.js'
import { afloat, spinner, trooper, tyre, walk, wheels } from '../frames.js'
import { loop } from '../rig.js'
import { cover, form, hide, on, taper } from '../beasts.js'
import { block, boot, cloth, face, front, MAN, palm, slice, stack } from './ra2.js'

export const models = {}
const PI = Math.PI
const RED = { main: '#cf2c20', panel: '#8e1c18', trim: '#ea7434', frame: '#3a3437', metal: '#9a9da3', rubber: '#29272a', glow: '#ff5a34', accent: '#dcdde0', ink: '#120e0f', glass: '#27545a' }
const BLUE = { main: '#3f66c4', panel: '#2a448c', trim: '#c3cfea', frame: '#3b3f4a', metal: '#a4a9b4', rubber: '#26272c', glow: '#fff3c4', accent: '#f1f3f7', ink: '#0f1118', glass: '#bcdcf2' }

// ---------------------------------------------------------------- what the tanks share: four short tracks, each under a shell of its own
/**
 * A pair of tracks, with the same measures as tracks() of frames.js: half, z, l, w, n road wheels of radius r, front and back [height over their axles, radius] of the wheels at the ends, pad: how long a link is, gap: how far the first and the last road wheel are from those at the ends.
 * It has a loop of its own, that runs flat over the ground and around the outside of all wheels. hub(k, r): the look of every wheel.
 */
function belts(rig, { half, z = 0, l, w, n, r, front: f, back: b, pad = .74, hub, gap = [b[1] * .75 + r * .7, f[1] * .75 + r * .7] }) {
  const g = rig.node(null, [0, 0, z]), y = r + .2, zf = l / 2 - f[1] - .14, zb = -l / 2 + b[1] + .14, first = zb + gap[0], last = zf - gap[1], zs = Array.from({ length: n }, (_, i) => first + i * (last - first) / (n - 1))
  const path = loop([[zs[0], y, r + .1], [zb, y + b[0], b[1] + .1], [zf, y + f[0], f[1] + .1], [zs[n - 1], y, r + .1]]), links = Math.round(path.length / pad), sets = []
  const disc = hub ?? ((k, q) => k.lathe([[0, 0], [q - .04, 0], [q, .04], [q, .4], [q - .12, .46], [q * .76, .46], [q * .7, .34], [q * .4, .34], [q * .34, .54], [q * .2, .6], [0, .6]], { axis: 'x', m: 'frame', n: 18, hi: [3] }))
  for (const s of [1, -1]) {
    sets.push(rig.chain('drive', g, links, k => k.one(() => {
      k.loft([{ y: -.08, p: rect(w, pad * .88) }, { y: .08, p: rect(w, pad * .82) }], { m: 'rubber' }); for (const x of [-w * .27, w * .27]) k.loft([{ y: .07, p: scaled(rect(w * .42, pad * .46), 1, 1, x) }, { y: .19, p: scaled(rect(w * .36, pad * .3), 1, 1, x) }], { m: 'metal', low: false })
    }), (i, m, shift) => { const [yy, zz, t] = path.at((i + shift) / m); return [s * half, yy, zz, PI / 2 - t] }))
    rig.add('drive', g, k => { for (const [zz, yy, q] of [...zs.map(q => [q, y, r]), [zb, y + b[0], b[1]], [zf, y + f[0], f[1]]]) k.at(0, yy, zz, () => k.mirror(() => k.at(w * .14, 0, 0, () => disc(k, q)))) }, { at: [s * half, 0, 0] })
  }
  rig.tick.push(o => sets.forEach((x, i) => x.set(((o.roll ?? 0) + (i ? -1 : 1) * (o.turned ?? 0) * half) / pad)))
  return { top: y + Math.max(f[0] + f[1], b[0] + b[1]) + .2, half, tw: w, out: half + w / 2, y }
}
/** The shell over a track: cut from a side view p = [[z, y]...], w wide, with a skirt of plate bolted to its outer side. The unit's middle is at -x. */
const shell = (k, p, w, { skirt, bolts = [], m = 'main' } = {}) => {
  slice(k, p, w, { m, b: .16 })
  if (skirt) { k.at(w / 2 + .06, 0, 0, () => slice(k, skirt, .26, { m, b: .08 })); k.bolts(bolts.map(([z, y]) => [w / 2 + .18, y, z]), .11, { m: 'panel', dir: 'x' }) }
}

// ---------------------------------------------------------------- Mammoth Tank: two black guns as long as the hull with sleeves at their ends, a red block on four tracks, and a pack of rockets on each side of the turret
models['ra1.soviet.mammoth-tank'] = { paint: RED, build(rig) {
  const X = 3.45, W = 2.5, t = belts(rig, { half: X, z: 2.95, l: 6.5, w: W - .2, n: 4, r: .6, front: [.62, .66], back: [.62, .66], pad: .74 }); belts(rig, { half: X, z: -3.7, l: 5.5, w: W - .2, n: 3, r: .6, front: [.62, .66], back: [.62, .66], pad: .74 })
  rig.add('body', null, k => {
    k.mirror(() => {
      k.at(X, 0, 2.95, () => {
        shell(k, [[-3.15, 1.7], [2.25, 1.7], [3.2, 2.15], [3.45, 2.7], [2.75, 3.85], [-3.15, 3.85]], W + .2, { skirt: [[-3.1, 1.45], [1.6, 1.45], [2.5, 2.2], [2.2, 3.6], [-3.1, 3.6]], bolts: [-2.6, -1.5, -.4, .7, 1.7].flatMap(z => [[z, 3.3]]).concat([[-2.6, 1.85], [-.9, 1.85], [.9, 1.85]]) })
        k.at(0, 3.78, -.25, () => { k.plate(rect(W + .4, 6.0, .2), .2, { m: 'frame', b: .06 }); k.at(0, .16, 0, () => k.plate(rect(W - .2, 5.4, .2), .14, { m: 'main', b: .06 })) })
      })
      k.at(X, 0, -3.7, () => {
        shell(k, [[-2.85, 2.1], [-2.3, 1.6], [2.75, 1.6], [2.75, 3.55], [-2.3, 3.55], [-2.95, 2.9]], W + .2, { skirt: [[-2.4, 2.0], [-1.8, 1.45], [2.7, 1.45], [2.7, 3.3], [-2.1, 3.3]], bolts: [-1.6, -.5, .6, 1.7].flatMap(z => [[z, 3.0]]).concat([[-.9, 1.85], [.9, 1.85]]) })
        k.at(0, 3.48, .2, () => { k.plate(rect(W + .4, 4.7, .2), .2, { m: 'frame', b: .06 }); k.at(0, .16, 0, () => k.plate(rect(W - .2, 4.1, .2), .14, { m: 'main', b: .06 })) })
      })
      // the gap between the tracks, and lamps in the wall beside the bow
      k.at(X - .2, 2.3, -.7, () => k.box(2.0, 1.4, .9, { m: 'frame', b: .1 }))
      k.at(1.72, 2.0, 5.35, () => { k.box(1.0, 1.7, 1.5, { m: 'panel', b: .16 }); k.at(0, .1, .74, () => k.box(.72, .4, .16, { m: 'accent', b: .06 })) }, [-.1, 0, 0])
    })
    // the hull: a deck, and a bow like a plough with a round lid on it
    hull(k, [sec(-6.0, [1.5, 3.2], [2.0, 2.8, 1.5], [1.4, 1.1]), sec(-5.0, [1.8, 3.6], [2.2, 3.2, 1.2], [1.6, .8]), sec(3.0, [1.8, 3.6], [2.2, 3.2, 1.2], [1.6, .8]), sec(5.6, [1.05, 2.15], [1.35, 1.9, 1.05], [1.0, .75]), sec(6.0, [.95, 1.55], [1.1, 1.4, 1.1], [.9, .95])], { m: 'main' })
    k.at(0, 3.0, 4.3, () => { k.lathe([[1.0, -.1], [1.0, .2], [.88, .3], [0, .3]], { n: 22, m: 'main', hi: [1] }); k.at(0, .3, .1, () => k.box(.9, .12, .26, { m: 'panel', b: .03 })) }, [.51, 0, 0]); k.mirror(() => k.at(.74, 3.45, 3.5, () => k.lathe([[.22, 0], [.22, .3], [.12, .36], [0, .36]], { n: 10, m: 'frame' }), [.5, 0, 0]))
    k.at(0, 3.55, -4.6, () => k.grille(2.3, 1.7, 5)); k.mirror(() => k.at(.8, 2.6, -6.0, () => k.lathe([[.34, .3], [.4, 0], [.4, -.6], [.28, -.6], [.28, -.1], [0, -.1]], { axis: 'z', n: 12, m: 'metal' })))
  })
  const tur = rig.node(null, [0, 3.65, -.7]), G = 1.62
  rig.add('turret', tur, k => {
    k.lathe([[2.3, -.2], [2.3, .2], [2.1, .3]], { n: 24, m: 'frame' })
    // a flat dome cut into eight sides
    const p = both([[1.35, 2.0], [2.35, 1.35], [2.75, -.3], [2.5, -2.0], [1.4, -3.1]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .2, p: s(.94) }, { y: .5, p }, { y: 1.35, p: s(.96) }, { y: 2.1, p: s(.66, -.12) }, { y: 2.24, p: s(.6, -.12), hi: true }], { m: 'main' })
    k.at(0, .95, 1.75, () => k.box(1.6, 1.1, .8, { m: 'main', b: .16 })); k.at(0, 1.05, 2.12, () => k.box(.7, .36, .2, { m: 'ink', b: .03 }))
    k.at(-.3, 2.2, -.6, () => { k.lathe([[.86, -.1], [.86, .16], [.74, .28], [.42, .28], [.42, .38], [0, .4]], { n: 20, m: 'accent', hi: [1] }) }); k.at(1.0, 2.15, .35, () => k.box(.6, .4, .7, { m: 'panel', b: .1 }))
    k.at(0, .9, -3.0, () => k.box(2.4, .9, .9, { m: 'panel', b: .14 }))
    k.mirror(() => { k.at(1.5, 1.2, -2.35, () => { k.lathe([[.16, 0], [.16, 1.1], [.1, 1.2], [.08, 3.0]], { n: 8, m: 'metal' }); k.at(0, 3.0, 0, () => ball(k, .15, { m: 'accent', n: 8, rings: 6 })) })
      // the arm of the rockets
      k.at(2.65, 1.1, -1.2, () => k.box(.9, .7, 1.1, { m: 'frame', b: .12 })) })
  })
  const gun = rig.add('main', tur, k => k.mirror(() => k.at(G, .95, 1.55, () => k.at(0, 0, 0, () => {
    k.at(0, .1, .1, () => { k.box(1.35, 1.75, .7, { m: 'frame', b: .14 }); k.at(0, 0, .4, () => k.box(1.1, 1.5, .3, { m: 'metal', b: .1 })) })
    // two pipes, one over the other, in a clamp; the upper one goes on to the sleeve
    k.at(0, -.32, .3, () => k.rod(.42, 3.1, { m: 'frame', n: 12 }))
    k.moving('recoil', [0, 0, 0], () => k.at(0, .42, .3, () => {
      k.lathe([[.46, 0], [.46, 3.0], [.38, 3.1], [.38, 5.0], [.46, 5.1], [.62, 5.3], [.62, 7.2], [.54, 7.32], [.36, 7.32], [.36, 6.6], [0, 6.6]], { axis: 'z', n: 16, m: 'frame', hi: [4] }); k.lathe([[.6, 7.0], [.68, 7.04], [.68, 7.28], [.58, 7.36], [.38, 7.36]], { axis: 'z', n: 16, m: 'metal', hi: [2] }); k.at(0, .62, 6.0, () => k.box(.34, .26, 1.3, { m: 'frame', b: .07 }))
    }))
    k.at(0, .08, 3.0, () => { k.box(1.12, 1.8, .52, { m: 'frame', b: .12 }); k.at(.56, -.5, 0, () => k.lathe([[.18, 0], [.18, .1], [0, .12]], { axis: 'x', n: 10, m: 'metal' })) })
  }, [-.1, 0, 0]))))
  rig.main = { ...gun, mouth: [[G, 3.0, 9.0], [-G, 3.0, 9.0]] }
  rig.second = { ...rig.add('secondary', tur, k => k.mirror(() => k.at(3.3, 1.85, -1.2, () => {
    k.box(1.75, 1.35, 2.5, { m: 'frame', b: .16 }); k.at(0, 0, 1.2, () => k.box(1.62, 1.2, .2, { m: 'metal', b: .06 })); for (const x of [-.48, 0, .48]) for (const y of [-.27, .27]) k.at(x, y, 1.28, () => k.lathe([[.2, 0], [.18, .1], [0, .2]], { axis: 'z', n: 10, m: 'glow' }))
  }, [-.36, .06, -.12]))), mouth: [[3.3, 2.5, .3], [-3.3, 2.5, .3]], move: {} }
  rig.sockets = {}
  return { tur, t }
} }

// ---------------------------------------------------------------- M.A.D. Tank: no gun at all, only a steel drum as high as the tank on its back, and two square cabins side by side in front of it
models['ra1.soviet.mad-tank'] = { paint: { ...RED, accent: '#b4b7bf', trim: '#c98a3a' }, build(rig) {
  const X = 3.45, W = 2.4, t = belts(rig, { half: X, z: 2.55, l: 7.3, w: W - .3, n: 5, r: .58, front: [.5, .6], back: [.6, .6], pad: .74 }); belts(rig, { half: X, z: -4.2, l: 5.0, w: W - .3, n: 3, r: .58, front: [.6, .6], back: [.5, .6], pad: .74 })
  rig.add('body', null, k => {
    k.mirror(() => {
      // long shells that reach low, their noses cut off at a slant with ribs on the cut
      k.at(X, 0, 2.55, () => {
        shell(k, [[-3.5, 1.5], [2.7, 1.5], [3.95, 1.3], [4.1, 1.9], [2.1, 3.3], [-3.0, 3.3], [-3.5, 2.8]], W + .2, { skirt: [[-3.3, 1.5], [-2.5, .72], [2.7, .72], [3.7, 1.4], [3.55, 1.95], [1.85, 3.02], [-3.3, 3.02]], bolts: [-2.7, -1.3, .1, 1.5].map(z => [z, 2.7]).concat([[-2, 1.05], [0, 1.05], [2, 1.05]]) })
        k.at(.1, 3.28, -.6, () => { k.plate(rect(W, 4.8, .16), .16, { m: 'main', b: .06 }); k.at(0, .14, -.2, () => k.box(W, .1, .14, { m: 'ink', b: 0 })) }); k.at(W / 2 + .12, 3.05, -.6, () => k.box(.22, .22, 5.0, { m: 'trim', b: .07 }))
        k.at(0, 2.68, 3.15, () => { for (const z of [-.75, 0, .75]) k.at(0, 0, z, () => k.box(W - .1, .5, .42, { m: 'panel', b: .1 })) }, [.61, 0, 0])
      })
      k.at(X, 0, -4.2, () => {
        shell(k, [[-2.6, 1.5], [2.5, 1.5], [2.5, 2.7], [2.0, 3.2], [-2.2, 3.2], [-2.75, 2.6]], W + .1, { skirt: [[-2.4, 1.4], [-1.9, .8], [1.7, .8], [2.4, 1.6], [2.4, 2.9], [-2.2, 2.9]], bolts: [-1.6, -.2, 1.2].map(z => [z, 2.55]).concat([[-1.3, 1.15], [.9, 1.15]]) })
        k.at(.05, 3.16, -.1, () => { k.plate(rect(W, 3.9, .16), .16, { m: 'main', b: .06 }); k.box(W, .32, .14, { m: 'ink', b: 0 }) })
      })
      k.at(X - .2, 1.9, -1.35, () => k.box(2.0, 1.3, .9, { m: 'frame', b: .1 }))
    })
    hull(k, [sec(-6.6, [1.7, 2.6], [2.1, 2.3, 1.4], [1.5, 1.0]), sec(-5.8, [1.9, 2.9], [2.2, 2.6, 1.1], [1.6, .75]), sec(3.6, [1.9, 2.9], [2.2, 2.6, 1.1], [1.6, .75]), sec(6.0, [1.7, 1.75], [2.0, 1.55, 1.0], [1.5, .8])], { m: 'main' })
    k.at(0, 2.2, 5.05, () => { k.plate(rect(2.6, 1.7, .3), .2, { m: 'panel', b: .07 }) }, [.45, 0, 0])
    // the two cabins: slats in the outer wall, a hooded window in front, a hatch on the roof
    k.mirror(() => k.at(1.16, 2.8, 1.55, () => {
      const p = [[-1.06, -2.3], [1.0, -2.3], [1.3, -1.9], [1.3, 1.8], [.95, 2.3], [-1.06, 2.3]], s = (x, z, dz) => p.map(([a, b]) => [a < 0 ? a : a * x, b * z + dz])
      k.loft([{ y: 0, p }, { y: .9, p }, { y: 2.25, p: s(.62, .84, -.1) }, { y: 2.38, p: s(.54, .8, -.1), hi: true }], { m: 'main' })
      for (const z of [-1.05, .75]) k.at(1.12, 1.12, z, () => { k.box(.24, 1.36, 1.6, { m: 'frame', b: .06 }); k.one(() => { for (const y of [-.36, 0, .36]) k.at(.12, y, 0, () => k.box(.14, .2, 1.4, { m: 'glass', b: .03 }), [0, 0, .4]) }) }, [0, 0, .27])
      k.at(0, 1.35, 2.2, () => { k.box(1.1, .95, .6, { m: 'frame', b: .1 }); k.at(0, 0, .3, () => k.box(.78, .6, .1, { m: 'glow', b: .03 })) }, [-.2, 0, 0]); k.at(-.1, 2.36, -.5, () => { k.plate(rect(.95, 1.2, .2), .16, { m: 'panel', b: .05 }); k.at(0, .2, 0, () => k.box(.4, .12, .16, { m: 'metal', b: .03 })) })
    }))
    k.at(0, 3.3, 1.5, () => k.box(.5, 1.6, 3.9, { m: 'frame', b: .1 }))
    // the drum in its well
    k.at(0, 0, -3.75, () => {
      k.lathe([[2.3, 2.6], [2.42, 2.8], [2.42, 3.3], [2.3, 3.42], [2.05, 3.42], [2.05, 3.0], [0, 3.0]], { n: 32, m: 'frame', hi: [2] })
      k.lathe([[1.95, 2.9], [1.95, 6.5]], { n: 32, m: 'accent' }); for (const y of [3.62, 5.9]) k.lathe([[1.94, y - .1], [2.0, y - .06], [2.0, y + .06], [1.94, y + .1]], { n: 32, m: 'metal' })
      k.lathe([[1.9, 6.3], [2.2, 6.36], [2.2, 6.98], [2.06, 7.12], [1.5, 7.12]], { n: 32, m: 'trim', hi: [2] }); k.lathe([[1.55, 7.0], [1.55, 7.28], [1.45, 7.36], [.85, 7.36], [.85, 7.24], [.4, 7.24], [.4, 7.42], [0, 7.44]], { n: 28, m: 'main', hi: [1] })
      k.around(10, () => k.at(0, 6.68, 2.2, () => k.lathe([[.13, -.05], [.13, .06], [0, .1]], { axis: 'z', n: 8, m: 'panel' })))
    })
  })
  rig.sockets = {}
  return { t }
} }

// ---------------------------------------------------------------- the two Minelayers: a troop carrier on five big wheels, a slanted face with two slits, four bars down to a bin in front, half a barrel lying across its roof
/** What both sides share: half its width is 3.2. face: the plate in front. Returns where the bars run, as [y, z, tilt]. */
function carrier(k, { face: pale, door }) {
  k.at(0, 1.65, -.1, () => block(k, 3.7, 1.7, 9.0, 'frame', { c: .3, y: -.85, t: .96 }))
  const ring = (y, x, z0, z1, hi) => ({ y, p: [[-x + .3, z0], [x - .3, z0], [x, z0 + .3], [x, z1], [-x, z1], [-x, z0 + .3]], hi })
  k.loft([ring(2.45, 2.75, -4.45, 4.25), ring(4.25, 3.25, -5.1, 3.28)], { m: 'main' }); k.loft([ring(4.32, 3.25, -5.1, 3.24), ring(5.3, 3.08, -5.0, 2.7), ring(5.42, 2.96, -4.9, 2.6, true)], { m: 'main' }); k.loft([ring(4.1, 3.14, -5.0, 3.3), ring(4.5, 3.14, -5.0, 3.1)], { m: 'ink' })
  // the slanted face, with two slits high up
  front(k, 0, 5.32, 2.72, () => {
    k.at(0, 0, 1.72, () => k.plate(rect(5.7, 3.3, .2), .16, { m: pale, b: .07 }))
    k.mirror(() => k.at(1.38, .14, .62, () => { k.box(2.3, .22, .8, { m: 'metal', b: .07 }); k.at(0, .1, 0, () => k.box(1.86, .08, .42, { m: 'ink', b: 0 })) }))
  }, -.5)
  // half a barrel across the roof, with two hoops and a dark mouth at each side
  const arch = (r, y = 0) => [[-r, y], ...Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI; return [Math.cos(a) * r, .35 + Math.sin(a) * r] }), [r, y]]
  k.at(0, 5.3, -3.35, () => { slice(k, arch(1.32), 4.3, { m: 'main', b: .1 }); for (const x of [-.95, .95]) k.at(x, 0, 0, () => slice(k, arch(1.5), .5, { m: 'main', b: .1 })); k.mirror(() => { k.at(1.95, 0, 0, () => slice(k, arch(1.5), .5, { m: 'main', b: .1 })); k.at(2.18, 0, 0, () => slice(k, arch(1.02), .1, { m: 'ink', b: 0 })) }) })
  // a dark engine lid in two steps
  k.at(0, 5.38, -.55, () => { k.plate(rect(4.3, 2.5, .3), .3, { m: 'frame', b: .1 }); k.at(0, .28, -.1, () => k.plate(rect(3.0, 1.6, .3), .22, { m: 'frame', b: .08 })); k.mirror(() => k.at(.8, .5, -.1, () => k.box(.7, .16, .26, { m: 'metal', b: .05 }))) })
  if (door) k.at(0, 5.38, 1.6, () => { k.plate(rect(4.2, 1.5, .2), .2, { m: 'panel', b: .07 }); k.mirror(() => k.at(.95, .26, 0, () => k.box(.8, .16, .24, { m: 'metal', b: .05 }))) })
  // the back: a door with a ramp's hinges
  k.at(0, 3.6, -5.02, () => k.box(3.6, 2.0, .24, { m: 'panel', b: .08 }), [-.06, 0, 0]); k.mirror(() => k.at(2.4, 3.4, -5.0, () => k.box(.6, .5, .2, { m: 'glow', b: .05 })))
}
/** Tracks with big pale dishes for wheels. */
const dishes = rig => belts(rig, { half: 2.62, l: 10.2, w: 1.5, n: 4, r: .85, front: [.32, .8], back: [.32, .8], pad: .72, gap: [1.66, 1.66], hub(k, q) { k.lathe([[0, 0], [q - .04, 0], [q, .06], [q, .46], [q - .1, .54], [q * .8, .54], [q * .72, .38], [q * .42, .3], [q * .36, .5], [q * .2, .58], [0, .58]], { axis: 'x', m: 'metal', n: 18, hi: [3] }) } })
/** One of the four bars from the face down to the rim of the bin, with a hook at its top. a and b: [y, z]. */
const bar = (k, x, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(a[0] - b[0], b[1] - a[1]); k.at(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, () => { k.box(.36, .42, l, { m: 'frame', b: .08 }); k.at(0, .16, -l / 2 + .2, () => k.box(.52, .5, .56, { m: 'frame', b: .1 })) }, [t, 0, 0]) }

// Allied: blue with a pale face and camouflage, and flat round mines against tanks that slide down between the bars into a square bin
models['ra1.allied.minelayer'] = { paint: { ...BLUE, glow: '#e2483a', accent: '#8d9658' }, build(rig) {
  const t = dishes(rig)
  rig.add('body', null, k => {
    carrier(k, { face: 'trim', door: true })
    // camouflage on the walls: bands that swing from the roof down to the tracks
    k.mirror(() => { for (const [z, w, d] of [[-3.7, 1.0, .5], [-.7, 1.15, -.55], [2.0, .8, .45]]) {
      const mid = y => z + d * Math.sin((y - 2.4) * 1.5) * 1.1, half = y => w * (.62 + .22 * Math.sin(y * 2.3 + z)), band = (y0, y1, n) => [...Array.from({ length: n }, (_, i) => { const y = lerp(y0, y1, i / (n - 1)); return [Math.max(-4.6, mid(y) - half(y)), y] }), ...Array.from({ length: n }, (_, i) => { const y = lerp(y1, y0, i / (n - 1)); return [mid(y) + half(y), y] })]
      k.at(3.0, 3.35, 0, () => slice(k, band(2.5, 4.2, 7).map(([a, y]) => [a, (y - 3.35) * 1.03]), .09, { m: 'panel', b: 0 }), [0, 0, -.27]); k.at(3.18, 4.88, 0, () => slice(k, band(4.38, 5.28, 4).map(([a, y]) => [a, y - 4.88]), .09, { m: 'panel', b: 0 }), [0, 0, .17])
    } })
    // the bin
    k.mirror(() => k.at(2.72, 0, 0, () => slice(k, [[3.4, 4.1], [5.75, 1.95], [5.75, .4], [4.0, .4], [4.0, 2.3]], .3, { m: 'frame', b: .08 }))); k.at(0, 1.15, 5.7, () => k.box(5.74, 1.6, .32, { m: 'frame', b: .1 })); k.at(0, .6, 4.9, () => k.box(5.4, .4, 1.7, { m: 'ink', b: 0 }))
    for (const x of [-2.3, -.77, .77, 2.3]) bar(k, x, [4.5, 3.35], [2.0, 5.65])
    // five mines: a flat drum with a pressure plate on it
    for (const [x, q] of [[-1.53, .3], [-1.53, .82], [0, .56], [1.53, .3], [1.53, .82]]) k.at(x, lerp(4.35, 1.95, q), lerp(3.35, 5.4, q), () => { k.lathe([[.62, -.22], [.76, -.12], [.76, .16], [.64, .3], [.44, .3]], { n: 20, m: 'accent', hi: [2] }); k.lathe([[.44, .22], [.44, .42], [.34, .5], [.16, .5]], { n: 16, m: 'frame', hi: [1] }); k.lathe([[.17, .48], [.17, .6], [0, .62]], { n: 10, m: 'metal' }) }, [.856, 0, 0])
  })
  rig.sockets = {}
  return { t }
} }
// Soviet: red, with a bin that is round in front, the hatch open, and five ball mines with horns against soldiers: three in the bin, two in the hatch
models['ra1.soviet.minelayer'] = { paint: { ...RED, trim: '#eed9a8', glow: '#ffd05a' }, build(rig) {
  const t = dishes(rig), ballMine = (k, r = .5) => {
    // a ball with blunt horns all over it
    ball(k, r, { m: 'frame', n: 14, rings: 8 }); k.one(() => { const horn = () => k.lathe([[r * .24, r * .9], [r * .2, r * 1.22], [r * .1, r * 1.34], [0, r * 1.36]], { n: 7, m: 'metal' }); horn(); for (const [n, a, f] of [[5, .95, 0], [5, 1.75, .6]]) k.around(n, () => k.at(0, 0, 0, horn, [a, 0, 0]), f) })
  }
  rig.add('body', null, k => {
    carrier(k, { face: 'trim' })
    k.mirror(() => k.at(3.02, 3.3, -.5, () => slice(k, [[-3.6, -.5], [3.5, -.5], [3.1, .3], [-3.8, .3]], .1, { m: 'panel', b: .03 }), [0, 0, -.27]))
    // the open hatch: a hole with mines in it, its lid standing behind
    k.at(0, 5.4, 1.6, () => { k.plate(rect(4.2, 1.7, .2), .24, { m: 'frame', b: .07 }); k.at(0, .2, 0, () => k.plate(rect(3.7, 1.3, .1), .06, { m: 'ink', b: 0 })); for (const x of [-.85, .85]) k.at(x, .34, 0, () => ballMine(k, .54)); k.at(0, .95, -.95, () => k.box(4.1, 1.6, .2, { m: 'panel', b: .07 }), [-.25, 0, 0]) })
    // the bin like a bowl
    const bow = [[2.75, 3.95], [2.75, 5.0], [2.35, 5.75], [1.4, 6.3], [0, 6.5]], p = both([...bow].reverse())
    k.loft([{ y: .4, p: scaled(p, .9, .93, 0, .2) }, { y: 1.5, p }, { y: 1.85, p }, { y: 1.95, p: scaled(p, .95, .98, 0, .1), hi: true }], { m: 'panel' }); k.at(0, 1.93, 0, () => k.plate(scaled(p, .86, .9, 0, .5), .05, { m: 'ink', b: 0 }))
    k.mirror(() => k.at(2.62, 0, 0, () => slice(k, [[3.3, 4.2], [4.9, 1.9], [3.9, 1.7]], .26, { m: 'panel', b: .07 })))
    for (const x of [-2.3, -.77, .77, 2.3]) bar(k, x, [4.5, 3.3], [2.1, 5.05])
    for (const [x, z, r] of [[-1.55, 5.45, .56], [0, 5.75, .6], [1.55, 5.45, .56]]) k.at(x, 2.35, z, () => ballMine(k, r + .08))
  })
  rig.sockets = {}
  return { t }
} }

// ---------------------------------------------------------------- Mobile Gap Generator: a blue army lorry with a long bonnet, on its dark bed a white post, and on the post an iron fork like a magnet with lightning in it
models['ra1.allied.mobile-gap-generator'] = { paint: { ...BLUE, trim: '#b9925a', panel: '#54403c', glow: '#8fe4ff' }, build(rig) {
  const at = [[2.5, 4.55, 1.2, 1.0], [2.5, -2.55, 1.2, 1.05], [2.5, -5.15, 1.2, 1.05]], look = (k, r, w) => {
    tyre(k, r, w, { blocks: 12 }); const q = r * .64, h = w / 2 * .86
    k.lathe([[q, h * .4], [q, h], [q * .84, h], [q * .74, h * .5], [q * .4, h * .7], [q * .36, h + .1], [q * .2, h + .16], [0, h + .16]], { axis: 'x', m: 'metal', n: 18, hi: [1] }); k.lathe([[q, -h], [0, -h]], { axis: 'x', m: 'frame', n: 18 }); k.one(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; k.at(h * .64, Math.cos(a) * q * .58, Math.sin(a) * q * .58, () => k.lathe([[.1, 0], [.1, .06], [0, .07]], { axis: 'x', m: 'ink', n: 6 })) } })
  }
  const w = wheels(rig, { at, look })
  rig.add('body', null, k => {
    // the frame, axles and tanks
    k.mirror(() => k.at(.95, 1.75, -.6, () => k.box(.5, .6, 12.6, { m: 'frame', b: .08 }))); for (const z of [4.55, -2.55, -5.15]) k.at(0, 1.2, z, () => k.lathe([[.22, -2.2], [.22, 2.2]], { axis: 'x', n: 10, m: 'frame' })); k.mirror(() => k.at(2.0, 1.75, .35, () => k.box(1.5, 1.1, 1.9, { m: 'frame', b: .16 })))
    // the bed with a rim, folded tables at the end, and the well of the post
    k.at(0, 2.6, -3.3, () => { k.plate(rect(5.9, 7.0, .2), .5, { m: 'frame', b: .1 }); k.mirror(() => { k.at(2.75, .5, 0, () => k.box(.3, .3, 6.7, { m: 'metal', b: .07 })); k.at(1.7, .68, -2.8, () => k.box(1.5, .5, 1.1, { m: 'frame', b: .1 })) }); k.at(0, .2, -3.5, () => k.box(5.9, .8, .3, { m: 'frame', b: .08 })) })
    k.at(0, 3.0, -2.9, () => {
      k.lathe([[2.35, 0], [2.35, .5], [2.2, .64], [1.9, .64], [1.86, .3], [0, .3]], { n: 28, m: 'frame', hi: [1] }); k.lathe([[1.3, .25], [1.42, .4], [1.42, .72], [1.24, .86]], { n: 24, m: 'accent', hi: [2] }); k.lathe([[1.24, .84], [.86, 1.4], [.68, 2.0], [.5, 4.0], [.5, 4.1]], { n: 20, m: 'accent' }); k.one(() => k.around(16, () => k.at(0, .56, 1.4, () => k.box(.2, .26, .14, { m: 'metal', b: 0 }))))
      k.lathe([[.5, 4.05], [.68, 4.12], [.68, 4.4], [.56, 4.5], [.62, 4.7], [0, 4.7]], { n: 18, m: 'accent', hi: [2] })
    })
    // the cab
    const p = both([[2.1, 1.3], [2.3, .9], [2.3, -.85], [2.1, -1.05]])
    k.at(0, 0, 1.75, () => {
      k.loft([{ y: 2.3, p }, { y: 4.25, p }, { y: 4.35, p: scaled(p, .97) }], { m: 'main' }); k.loft([{ y: 4.25, p: scaled(p, .95, .94, 0, -.04) }, { y: 5.75, p: scaled(p, .88, .8, 0, -.12) }], { m: 'main' })
      k.at(0, 5.72, -.1, () => { k.plate(both([[2.05, 1.35], [2.15, 1.1], [2.15, -1.05], [1.9, -1.2]]), .26, { m: 'main', b: .1 }); k.at(0, .24, -.1, () => k.plate(both([[.9, .9], [1.1, -.9]]), .12, { m: 'main', b: .05 })) })
      // panes: two in front, one in each door
      k.mirror(() => { front(k, .92, 5.6, .96, () => { k.at(0, .06, .62, () => { k.box(1.72, .16, 1.24, { m: 'main', b: .05 }); k.at(0, .08, 0, () => k.box(1.44, .08, .98, { m: 'glass', b: .02 })) }) }, -.13); k.at(2.1, 4.95, -.25, () => { k.box(.12, 1.1, 1.3, { m: 'ink', b: .02 }) }, [0, 0, .1]); k.at(2.34, 3.35, -.1, () => { k.box(.1, 1.5, 1.5, { m: 'main', b: .04 }); k.at(.08, .35, -.45, () => k.box(.1, .12, .36, { m: 'metal', b: .02 })) }); k.at(2.62, 4.55, 1.05, () => k.box(.6, .7, .14, { m: 'metal', b: .04 }), [0, .3, 0]); k.at(2.3, 2.1, 0, () => k.box(.9, .24, 1.9, { m: 'metal', b: .07 })) })
      // a pipe on each side behind it
      k.mirror(() => { k.at(2.5, 0, -1.35, () => { k.lathe([[.34, 2.2], [.34, 4.2], [.24, 4.3]], { n: 12, m: 'metal' }); k.tube([[0, 4.2, 0], [0, 5.6, 0], [0, 6.1, -.08], [.12, 6.45, -.45]], .22, { m: 'metal', step: 4 }) }) })
    })
    // the bonnet, narrow and falling, with a brass grille and round lamps
    skin(k, [[2.95, 1.75, 4.55, 1.35], [5.6, 1.5, 4.05, 1.2]].map(([z, x, y, r]) => both([[r, y], [x, y - .35], [x, 2.2]]).map(([a, b]) => [a, b, z])), { m: 'main', hi: [0, 3] }); k.mirror(() => k.at(.7, 4.36, 4.3, () => k.box(.5, .12, .8, { m: 'frame', b: .04 }), [.18, 0, 0]))
    k.at(0, 2.95, 5.68, () => { k.box(2.7, 1.75, .26, { m: 'trim', b: .1 }); k.one(() => { for (const y of [-.54, -.18, .18, .54]) k.at(0, y, .12, () => k.box(2.3, .2, .1, { m: 'ink', b: 0 })) }) }); k.mirror(() => k.at(1.5, 3.95, 5.55, () => { k.lathe([[.3, -.4], [.42, -.1], [.42, .2], [.34, .26]], { axis: 'z', n: 14, m: 'metal', hi: [2] }); k.lathe([[.35, .2], [.2, .34], [0, .36]], { axis: 'z', n: 14, m: 'accent' }) }))
    // wings over the front wheels, and the bumper
    k.mirror(() => k.at(2.45, 0, 4.55, () => { slice(k, [[-1.75, 2.4], [-1.05, 3.02], [1.1, 3.02], [1.55, 2.2], [1.55, 1.6], [1.75, 1.6], [1.75, 2.35], [1.2, 3.26], [-1.15, 3.26], [-1.95, 2.6]], 1.5, { m: 'main', b: .07 }); k.at(-.75, 2.4, 0, () => k.box(.2, 1.3, 2.4, { m: 'main', b: .05 })) })); k.at(0, 1.75, 6.35, () => { k.box(6.0, .62, .36, { m: 'metal', b: .12 }); k.mirror(() => k.at(1.0, 0, -.3, () => k.box(.4, .4, .6, { m: 'frame', b: .05 }))) })
    // the spare wheel stands between the cab and the bed, on the right
    k.at(-2.65, 3.7, -.42, () => k.at(0, 0, 0, () => look(k, 1.15, .9), [0, 0, 0], [-1, 1, 1]), [0, .12, 0]); k.at(-2.0, 3.3, -.42, () => k.box(.8, .5, .5, { m: 'frame', b: .08 }))
  })
  // the fork
  const head = rig.node(null, [0, 7.6, -2.9])
  rig.add('turret', head, k => {
    const R = 1.7, pts = [[R + .12, 3.3], [R + .1, 2.2], [R, 1.5], ...[.5, .25, 0, -.25, -.5].map(a => [Math.sin(a * PI) * R, 1.3 - Math.cos(a * PI) * 1.2]).filter(([x]) => Math.abs(x) < R - .01), [-R, 1.5], [-R - .1, 2.2], [-R - .12, 3.3]]
    k.tube(pts.map(([x, y]) => [x, y, 0]), .36, { m: 'panel', n: 10, step: 4 }); k.mirror(() => k.at(R + .12, 3.3, 0, () => k.lathe([[.36, -.05], [.44, 0], [.44, .22], [.3, .36], [0, .38]], { n: 12, m: 'panel', hi: [2] })))
    k.lathe([[.52, -.1], [.6, .1], [.5, .3]], { n: 14, m: 'panel' })
    // lightning jumps across
    bolt(k, [[-1.6, 3.1], [-.65, 2.05], [-.4, 2.8], [.4, 1.6], [.6, 2.5], [1.6, 1.5]], .3); bolt(k, [[1.55, 3.3], [.85, 3.5], [.35, 3.0], [-.2, 3.65], [-.8, 3.2]], .17); bolt(k, [[-1.2, 1.55], [-.6, 1.35], [-.3, 1.65], [.2, .85]], .16)
  })
  rig.sockets = {}
  return { tur: head, w }
} }
/** Lightning along points [x, y] that ends in tips, w half wide in the middle. */
function bolt(k, p, w) {
  const n = p.length - 1, off = p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = i === 0 || i === n ? .02 : w * (1 - Math.abs(i / n * 2 - 1) * .4); return [-(b[1] - a[1]) / l * t, (b[0] - a[0]) / l * t] })
  k.at(0, 0, .08, () => k.plate([...p.map(([x, y], i) => [x + off[i][0], -y - off[i][1]]), ...p.map(([x, y], i) => [x - off[i][0], -y + off[i][1]]).reverse()], .16, { m: 'glow', b: 0 }), [PI / 2, 0, 0])
}

// ---------------------------------------------------------------- Submarine: a fat black cigar with a blunt nose, a red tower with a window slit and wings, a cross of fins and a screw behind
models['ra1.soviet.submarine'] = { paint: { ...RED, main: '#4b5466', frame: '#2c313c', trim: '#6c768b', panel: '#cf2c20', accent: '#ea7434', metal: '#a5a9b2', glow: '#ffd27a' }, build(rig) {
  const root = afloat(rig, 1.95, .05, .8)
  rig.add('body', root, k => {
    const S = form([[0, 0, -8.6, .28, .28, .28], [0, 0, -7.2, .78, .78, .78], [0, 0, -4.6, 1.42, 1.42, 1.42], [0, 0, -1, 1.78, 1.78, 1.78], [0, 0, 3, 1.86, 1.86, 1.86], [0, 0, 6, 1.7, 1.7, 1.7], [0, 0, 7.7, 1.2, 1.2, 1.2], [0, 0, 8.3, .7, .7, .7], [0, 0, 8.5, .12, .12, .12]])
    hide(k, S, { m: 'main', n: 28, seg: 4 })
    // its lower half is darker, and a flat deck runs along the back
    cover(k, S, { u: [.6, 6.9], v: [1.75, PI * 2 - 1.75], h: .05, m: 'frame', na: 14, nb: 12, b: .02, sink: .05, worn: false })
    cover(k, S, { u: [1.0, 6.2], v: [q => -.42, q => .42], h: .1, m: 'trim', na: 14, nb: 4, b: .04, sink: .08 }); for (const u of [1.9, 5.1]) on(k, S, u, 0, .08, () => k.lathe([[.42, 0], [.42, .14], [.32, .22], [0, .22]], { n: 14, m: 'frame', hi: [1] }))
    // slots for the water, and the lids of four torpedo tubes in the nose
    for (const s of [1, -1]) { for (const u of [2.3, 2.6, 2.9, 3.2, 3.5]) on(k, S, u, s * 1.35, .02, () => k.box(.16, .06, .62, { m: 'ink', b: 0 })); for (const v of [1.15, 1.85]) on(k, S, 6.32, s * v, -.02, () => k.lathe([[.4, 0], [.4, .1], [.3, .16], [.26, .06], [0, .06]], { n: 16, m: 'metal', hi: [1] })) }
    // the tower: red, slanted before and behind, a slit of windows, its rim and the wings low on it
    const T = both([[0, 2.0], [.62, 1.55], [.82, .6], [.8, -1.0], [.5, -2.0], [0, -2.4]]), at = (y, c, d, z = 0) => ({ y, p: scaled(T, c, d, 0, z) })
    k.at(0, 1.8, 1.7, () => {
      k.loft([at(-.3, 1.5, 1.3), at(.35, 1.2, 1.12), at(.5, 1.12, 1.06)], { m: 'main', soft: true }); k.loft([at(.3, 1.08, 1.02), at(2.35, .92, .84), { ...at(2.5, .82, .78), hi: true }], { m: 'panel' }); k.loft([at(1.72, .99, .9), at(2.06, .975, .885)], { m: 'ink' }); for (const z of [.95, .1, -.75]) k.at(0, 1.89, z, () => k.box(1.72, .4, .2, { m: 'panel', b: .03 })); k.at(0, 1.89, 1.66, () => k.box(.2, .4, .5, { m: 'panel', b: .03 }))
      k.at(0, 2.46, -.1, () => k.plate(scaled(T, .6, .56), .12, { m: 'accent', b: .04 }))
      k.mirror(() => wing(k, [[.7, .95, 1.25, -.3, .26], [2.5, .95, .85, -.25, .2], [2.75, .95, .6, -.15, .12]], { m: 'frame' }))
      // masts
      k.at(0, 2.4, .35, () => { k.lathe([[.15, 0], [.15, 1.7]], { n: 10, m: 'metal' }); k.at(0, 1.7, .08, () => k.box(.32, .4, .5, { m: 'panel', b: .07 })); k.at(0, 1.72, .34, () => k.lathe([[.1, 0], [0, .04]], { axis: 'z', n: 8, m: 'ink' })) }); k.at(.0, 2.4, -.75, () => k.lathe([[.1, 0], [.07, 1.2], [0, 1.2]], { n: 8, m: 'metal' }))
    })
    // the tail: two upright fins, two flat ones, and the screw
    const f = [[-5.9, .7], [-6.9, 2.5], [-7.9, 2.6], [-8.15, 2.3], [-7.9, .3]]; slice(k, f, .3, { m: 'main' }); slice(k, f.map(([z, y]) => [z, -y * .72]).reverse(), .3, { m: 'main' }); k.mirror(() => wing(k, [[.4, 0, -6.0, -7.8, .34], [2.4, 0, -6.9, -7.9, .28], [2.65, 0, -7.2, -7.85, .16]], { m: 'main' }))
    k.at(0, 0, -8.5, () => { k.lathe([[.34, .2], [.34, -.4], [.2, -.75], [0, -.85]], { axis: 'z', n: 12, m: 'metal' }) })
  })
  const screw = rig.node(root, [0, 0, -8.75]); rig.tick.push(o => { screw.rotation.z = (o.roll ?? 0) * 1.4 })
  rig.add('drive', screw, k => { for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .75, 0, () => k.plate(both([[.16, -.6], [.36, .1], [.26, .5], [0, .62]]), .12, { m: 'accent', b: .03, low: true }), [PI / 2, 0, 0]), [0, 0, i * PI * 2 / 5]) })
  rig.main = { ...rig.add('main', root, k => k.mouth([0, 0, 8.6])), mouth: [[.7, 0, 8.4], [-.7, 0, 8.4]], move: {} }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Yak: a small red fighter of the war with a pointed nose, plain grey wings set low, a bubble of glass in the middle and a three-bladed propeller
models['ra1.soviet.yak'] = { paint: { ...RED, trim: '#b9bcc2', frame: '#46464e', accent: '#e9eaec', glass: '#a9c6d4' }, build(rig) {
  const root = afloat(rig, 5.2, .16, 1.1)
  const F = form([[0, .45, -6.3, .1, .2, .14], [0, .4, -5.6, .24, .36, .3], [0, .26, -4.0, .5, .56, .52], [0, .12, -2.0, .78, .82, .82], [0, .02, .2, .92, .94, 1.0], [0, 0, 2.4, .9, .86, .98], [0, 0, 4.2, .76, .74, .82], [0, 0, 4.9, .62, .62, .62]])
  rig.add('body', root, k => {
    hide(k, F, { m: 'main', n: 20, seg: 4 })
    // the cowling: a seam, six pipes at each side, two troughs for the guns
    cover(k, F, { u: [6.55, 6.95], v: [0, PI * 2 - .001], h: .05, m: 'panel', na: 1, nb: 20, b: .02 }); for (const s of [1, -1]) { for (let i = 0; i < 5; i++) on(k, F, 5.25 + i * .2, s * 1.2, .02, () => k.at(0, .08, 0, () => k.box(.2, .24, .24, { m: 'frame', b: .05 }), [.5, 0, 0])); on(k, F, 5.85, s * .48, 0, () => { k.box(.26, .12, 1.7, { m: 'ink', b: .03 }) }) }
    // the cooler under the belly
    k.at(0, -1.0, -.7, () => { slice(k, [[1.1, .3], [1.05, -.42], [.6, -.5], [-1.2, .1], [-1.2, .35]], .95, { m: 'panel', b: .1 }); k.at(0, -.06, 1.08, () => k.box(.7, .5, .06, { m: 'ink', b: 0 })) })
    // the glass, and the spine behind it
    canopy(k, [[1.35, .42, .1, .72], [.75, .56, .72, .78], [-.3, .6, .92, .78], [-1.3, .54, .74, .74], [-2.3, .3, .2, .7]], [.72, -1.0], { rib: 'metal' })
    // the tail
    slice(k, [[-4.2, .7], [-5.4, 2.35], [-5.85, 2.62], [-6.35, 2.5], [-6.65, 1.7], [-6.6, .7], [-6.2, .3]], .26, { m: 'main', b: .09 }); slice(k, [[-5.98, .6], [-5.98, 2.5], [-6.02, 2.5], [-6.02, .6]], .3, { m: 'ink', b: 0 })
    k.mirror(() => { wing(k, [[.15, .62, -4.7, -6.3, .26], [1.7, .66, -5.0, -6.25, .2], [2.3, .68, -5.3, -6.15, .14], [2.55, .68, -5.6, -6.0, .07]], { m: 'main' }) })
    k.at(0, -.05, -5.2, () => { k.tube([[0, .1, .1], [0, -.5, -.2]], .08, { m: 'metal' }); k.at(0, -.6, -.25, () => k.lathe([[.1, -.1], [.24, -.08], [.24, .08], [.1, .1]], { axis: 'x', n: 12, m: 'rubber' })) })
  })
  // the wings: thick at the root, round at the ends, with a few seams and the line of the ailerons
  const L = [[.5, -.62, 2.5, -1.5, .54], [2.4, -.48, 2.15, -1.3, .44], [5.0, -.26, 1.6, -1.05, .32], [6.2, -.16, 1.3, -.9, .24], [6.9, -.1, .95, -.7, .16], [7.2, -.08, .5, -.4, .07]]
  rig.add('body', root, k => k.mirror(() => {
    wing(k, L, { m: 'trim' })
    for (const u of [.3, .5]) onWing(k, L, u, .52, () => k.box(.07, .05, lerp(2.6, 1.6, u / .56), { m: 'frame', b: 0 })); for (const [u0, u1] of [[.3, .5], [.5, .7]]) { const P = [u0, u1].map(u => { let q; onWing({ at: (x, y, z) => { q = [x, y, z] } }, L, u, .76, null); return q }); k.tube([[P[0][0], P[0][1] + .01, P[0][2]], [P[1][0], P[1][1] + .01, P[1][2]]], .05, { m: 'frame', n: 5 }) }
    // the root of the wing runs out into the body
    skin(k, [[[.5, -.1, 2.0], [1.3, -.42, 1.7], [1.3, -.6, 1.7], [.5, -.75, 2.0]], [[.6, .05, .2], [1.45, -.34, .2], [1.45, -.6, .2], [.6, -.85, .2]], [[.4, -.1, -1.8], [.9, -.42, -1.5], [.9, -.6, -1.5], [.4, -.7, -1.8]]], { m: 'main', soft: true, hi: [] })
  }))
  // the nose cone and the blades
  rig.add('body', root, k => k.at(0, 0, 4.86, () => k.lathe([[.66, 0], [.66, .16], [.58, .5], [.4, .95], [.18, 1.25], [0, 1.34]], { axis: 'z', n: 18, m: 'metal', soft: true })))
  const prop = spinner(rig, root, [0, 0, 5.2], 7, [PI / 2, 0, 0])
  rig.add('drive', prop, k => k.around(3, () => k.at(0, 0, .35, () => k.at(0, -.06, 0, () => k.plate(both([[.12, 0], [.24, .7], [.3, 1.6], [.22, 2.3], [0, 2.5]]), .12, { m: 'frame', b: .03, low: true }), [0, 0, .35]))))
  rig.main = { ...rig.add('main', root, k => k.mirror(() => k.at(.42, .74, 3.6, () => k.rod(.09, 1.25, { m: 'metal', n: 8 })))), mouth: [[.42, .74, 4.9], [-.42, .74, 4.9]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Attack Dog: a German shepherd: black saddle and mask on a tan coat, tall ears, a red cloth around its neck, and the jaws wide open
models['ra1.soviet.attack-dog'] = { paint: { main: '#c88a48', panel: '#35302f', trim: '#d32c20', frame: '#231f20', metal: '#e8737c', rubber: '#1c191a', glow: '#fffdf2', accent: '#ecd2a2', ink: '#0f0c0c', glass: '#f0b040' }, build(rig) {
  const paw = (k, h, w, l) => { k.at(0, -h, 0, () => { stack(k, [[0, w, w * 1.1, l * .3], [.09, w * 1.06, w * 1.2, l * .28], [.2, w * .8, w * .9, l * .12], [.26, w * .5, w * .5, 0]], { m: 'accent', n: 12 }); k.one(() => { for (const x of [-.55, 0, .55]) k.at(x * w, .07, l * .3 + w * (1.06 - Math.abs(x) * .3), () => k.box(w * .22, .09, w * .3, { m: 'ink', b: .01 })) }) }) }
  const fore = {
    thigh(k, a) { cloth(k, [[-.52, .02, .05, .08, .08], [-.4, .02, .17, .24, .24], [-.1, .02, .22, .3, .29], [a * .4, .02, .19, .24, .23], [a, 0, .14, .16, .17]], { m: 'main' }) },
    shin(k, b) { cloth(k, [[-.1, 0, .14, .16, .17], [b * .5, 0, .13, .14, .14], [b + .05, .02, .12, .13, .12]], { m: 'accent' }) },
    foot(k, h) { paw(k, h, .17, .24) },
  }, hind = {
    thigh(k, a) { cloth(k, [[-.5, -.08, .06, .12, .12], [-.38, -.07, .19, .33, .31], [-.05, -.02, .26, .44, .38], [a * .5, .03, .23, .34, .31], [a, .02, .16, .2, .2]], { m: 'main' }) },
    shin(k, b) { cloth(k, [[-.14, .02, .16, .18, .2], [b * .45, -.02, .14, .15, .2], [b + .06, 0, .1, .11, .14]], { m: 'accent' }) },
    foot(k, h) { cloth(k, [[-.1, -.02, .11, .12, .15], [h * .5, 0, .1, .11, .12], [h - .08, .03, .11, .12, .1]], { m: 'accent' }); paw(k, h, .17, .26) },
  }
  // drawn large, then made as small as a dog is beside a man
  const K = .62, root = rig.node(null, [0, 0, 0], [0, 0, 0], K), frame = walk(rig, 'soviet', { stride: 2.6, duty: .55, lift: .34, bob: .08, rams: false, legs: [1, -1].flatMap(s => [
    { s, hip: [s * .36, 1.5, .78], foot: [s * .4, .85 + (s > 0 ? .22 : -.14)], a: .66, b: .74, h: .18, bend: -1, yaw: 0, at: s > 0 ? 0 : .5, make: fore },
    { s, hip: [s * .36, 1.62, -1.0], foot: [s * .44, -1.35 + (s > 0 ? -.22 : .12)], a: .74, b: .74, h: .56, bend: 1, yaw: 0, at: s > 0 ? .5 : 0, make: hind },
  ]) })
  root.add(frame); const step = rig.tick.pop(); rig.tick.push(o => step({ ...o, roll: (o.roll ?? 0) / K }))
  rig.add('body', frame, k => {
    // a deep chest, a slim waist, and the back that falls to the tail
    const B = form([[0, 1.78, -1.5, .12, .14, .16], [0, 1.76, -1.3, .36, .32, .4], [0, 1.82, -.8, .44, .4, .46], [0, 1.88, -.1, .43, .4, .44], [0, 1.86, .5, .5, .5, .62], [0, 1.88, .9, .42, .46, .56], [0, 1.84, 1.14, .24, .24, .34], [0, 1.82, 1.2, .1, .1, .16]])
    hide(k, B, { m: 'main', n: 18 }); cover(k, B, { u: [2.6, 5.7], v: [2.15, PI * 2 - 2.15], h: .03, m: 'accent', na: 6, nb: 6, b: .02, worn: false })
    cover(k, B, { u: [q => .35 + .3 * Math.abs(q * 2 - 1), q => 5.2 - .5 * Math.abs(q * 2 - 1)], v: [p => -1.25 - .25 * Math.sin(p * PI * 3), p => 1.25 + .25 * Math.sin(p * PI * 3)], h: .07, m: 'panel', na: 12, nb: 8, b: .03, worn: false })
    taper(k, [[0, 1.86, -1.36, .13], [0, 1.6, -1.74, .19], [0, 1.12, -1.94, .2], [0, .78, -2.12, .15], [0, .66, -2.38, .02]], { m: 'panel', n: 10 })
    // the neck, and the cloth around it with its corner on the chest
    const N = form([[0, 1.9, .55, .44, .5, .5], [0, 2.3, .92, .42, .44, .46], [0, 2.72, 1.12, .33, .34, .36], [0, 2.95, 1.2, .26, .26, .26]]); hide(k, N, { m: 'main', n: 16 }); cover(k, N, { u: [.4, 2.9], v: [-1.2, 1.2], h: .06, m: 'panel', na: 6, nb: 8, b: .02, worn: false })
    cover(k, N, { u: [q => .62 + .1 * Math.sin(q * 20), 1.5], v: [0, PI * 2 - .001], h: .15, bulge: .05, m: 'trim', na: 3, nb: 22, b: .05 }); k.at(0, 1.98, 1.32, () => front(k, 0, .22, -.05, () => k.plate([[-.42, 0], [.42, 0], [.1, .8], [-.08, .84]], .14, { m: 'trim', b: .04 }), .3)); k.at(.1, 2.5, .38, () => ball(k, .13, { m: 'trim', n: 8, rings: 6 }))
  })
  const head = rig.node(frame, [0, 3.0, 1.28], [.1, -.3, 0])
  rig.main = { ...rig.add('main', head, k => {
    const H = form([[0, -.02, -.42, .2, .22, .24], [0, .04, -.2, .36, .34, .36], [0, .04, .1, .37, .34, .34], [0, -.02, .38, .27, .22, .22], [0, -.06, .56, .23, .18, .15], [0, -.08, .8, .2, .16, .12], [0, -.08, .92, .15, .13, .09]]); hide(k, H, { m: 'main', n: 16, seg: 4 })
    // the black mask, from the brow to the nose
    cover(k, H, { u: [q => 2.95 - .5 * Math.sin(q * PI), 5.7], v: [-1.62, 1.62], h: .025, m: 'frame', na: 7, nb: 8, b: .01, sink: .05, worn: false }); k.at(0, .0, .92, () => ball(k, .14, { m: 'ink', n: 10, rings: 6 }), [0, 0, 0], [1.1, .9, 1])
    k.mirror(() => { k.at(.215, .13, .345, () => { ball(k, .085, { m: 'glass', n: 10, rings: 6 }); k.at(.0, 0, .05, () => ball(k, .052, { m: 'ink', n: 8, rings: 5 })) }); k.at(.2, .235, .35, () => k.box(.2, .06, .14, { m: 'frame', b: .02 }), [.2, .4, -.35]); taper(k, [[.24, .02, .2, .1, .2], [.34, -.08, -.06, .12, .24], [.34, -.22, -.28, .07, .14], [.38, -.34, -.42, .01, .02]], { m: 'main', n: 8 }) })
    // the jaw hangs open: teeth above and below, the tongue between them
    k.at(0, -.16, .3, () => { const J = form([[0, -.02, -.1, .22, .1, .14], [0, -.02, .25, .19, .05, .13], [0, 0, .52, .14, .04, .09], [0, .01, .6, .07, .03, .05]]); hide(k, J, { m: 'frame', n: 12 }); hide(k, form([[0, .06, .0, .12, .03, .05], [0, .1, .32, .13, .03, .04], [0, .06, .58, .12, .03, .04], [0, -.1, .7, .08, .03, .03]]), { m: 'metal', n: 10 }); k.mirror(() => { taper(k, [[.1, .0, .5, .04], [.1, .19, .51, .004]], { m: 'glow', n: 6 }); for (const z of [.16, .28, .39]) taper(k, [[.15, .02, z, .034], [.15, .11, z, .004]], { m: 'glow', n: 5 }) }) }, [.62, 0, 0])
    k.mirror(() => { taper(k, [[.13, -.13, .8, .048], [.13, -.38, .81, .004]], { m: 'glow', n: 6 }); for (const z of [.44, .56, .68]) taper(k, [[.18, -.14, z, .036], [.18, -.27, z, .004]], { m: 'glow', n: 5 }) })
    // tall ears, dark outside, pale inside
    k.mirror(() => k.at(.23, .22, -.14, () => { k.at(0, 0, 0, () => front(k, 0, .72, -.06, () => { k.plate([[.02, .04], [.17, .26], [.25, .52], [.2, .8], [-.2, .8], [-.21, .46], [-.1, .18]], .12, { m: 'panel', b: .03 }); k.at(0, .11, 0, () => k.plate([[.02, .2], [.15, .52], [.11, .76], [-.11, .76], [-.12, .44]], .04, { m: 'accent', b: .01 })) }), [-.08, .32, -.2]) }))
  }), mouth: [[0, -.2, 1.0]], move: {} }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Field Mechanic: blue overalls with orange bands on the sleeves, a red cap, round spectacles, a red tool box in one hand and a huge pipe wrench in the other
const mechanic = {
  ...palm('rubber', .8),
  bones: { ...MAN, chest: .06, look: -.26 },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .84, .92, .88], [.6, 0, .98, 1.02, .98], [a, .02, .84, .9, .84]]); cover(k, S, { u: [1.75, 2.4], v: [-.6, .6], h: .1, m: 'frame', b: .04 }) },
  shin(k, b) { cloth(k, [[-.25, .02, .84, .9, .84], [.5, .02, .88, .94, .88], [1.35, 0, .82, .88, .84], [1.6, 0, .72, .78, .76]]); stack(k, [[-b - .15, .6, .66, -.04], [-1.45, .64, .7]], { m: 'frame' }) },
  boot(k, h) { boot(k, h, { m: 'frame', sole: 'ink', w: .7, l: 1.7 }) },
  pelvis(k) {
    cloth(k, [[-.3, 0, 1.5, 1.08, 1.04], [.4, 0, 1.6, 1.18, 1.12], [1.1, 0, 1.62, 1.2, 1.12]], { n: 18 })
    // a belt with pouches
    stack(k, [[-.1, 1.6, 1.18], [-.04, 1.68, 1.26], [.4, 1.68, 1.26], [.46, 1.6, 1.18, 0, true]], { m: 'frame', n: 18 }); k.at(0, .18, 1.26, () => k.box(.6, .5, .18, { m: 'metal', b: .06 })); k.mirror(() => { k.at(1.05, -.02, 1.08, () => k.box(.7, .8, .46, { m: 'frame', b: .1 }), [0, .5, 0]) })
  },
  torso(k) {
    const S = cloth(k, [[-3.2, 0, .7, .6, .6], [-2.98, 0, 1.5, .92, .9], [-2.5, 0, 1.9, 1.2, 1.12], [-1.6, 0, 1.84, 1.3, 1.16], [-.7, 0, 1.66, 1.22, 1.08], [0, 0, 1.56, 1.14, 1.04]], { n: 20 })
    // an open collar, the zip, and a grey harness over it: two straps and a broad band at the ribs
    k.lathe([[.62, 2.75], [.98, 2.82], [1.0, 3.12], [.7, 3.28]], { n: 16, m: 'main', soft: true }); front(k, 0, 3.05, 1.08, () => k.plate([[-.5, -.1], [.5, -.1], [.08, .8], [-.08, .8]], .16, { m: 'accent', b: .03 }), -.16); cover(k, S, { u: [2.4, 4.9], v: [-.05, .05], h: .05, m: 'metal', na: 4, nb: 1, b: .01, worn: false })
    k.mirror(() => { cover(k, S, { u: [.95, 4.9], v: [.6, .92], h: .15, m: 'frame', b: .04, na: 6, nb: 1 }) }); cover(k, S, { u: [3.5, 4.1], v: [0, PI * 2 - .001], h: .13, m: 'frame', na: 1, nb: 22, b: .04 }); k.mirror(() => k.at(.62, .92, 1.28, () => k.box(.5, .62, .24, { m: 'frame', b: .07 }), [0, .22, 0]))
    front(k, .98, 2.32, 1.2, () => { k.plate(rect(.8, .7, .1), .14, { m: 'main', b: .04 }) }, -.05)
  },
  back(k) { k.mirror(() => k.at(.62, 1.75, -1.24, () => k.box(.4, 2.3, .16, { m: 'frame', b: .05 }))) },
  head(k) {
    face(k, { brow: 'rubber' })
    stack(k, [[.62, .5, .5, -.42], [1.1, .82, .8, -.26], [1.6, .84, .88, -.12]], { m: 'rubber', n: 16 }); k.at(0, .58, .88, () => k.box(.34, .07, .1, { m: 'ink', b: .02 }))
    // round spectacles
    k.mirror(() => { k.at(.33, 1.1, .98, () => { k.lathe([[.2, -.03], [.29, -.03], [.29, .05], [.2, .05]], { axis: 'z', n: 14, m: 'metal' }); k.lathe([[.21, .01], [0, .02]], { axis: 'z', n: 14, m: 'glass' }) }, [0, .2, 0]); k.tube([[.58, 1.12, .9], [.8, 1.14, .1]], .04, { m: 'metal', n: 5 }) }); k.at(0, 1.14, 1.0, () => k.box(.14, .06, .06, { m: 'metal', b: 0 }))
    // the cap
    k.at(0, 1.56, -.04, () => { stack(k, [[-.08, .92, 1.02], [.3, .96, 1.06], [.62, .86, .96, -.02], [.86, .58, .66, -.04], [.96, .2, .22, -.04]], { m: 'trim', n: 18 }); k.at(0, .98, -.04, () => k.lathe([[.14, -.08], [.14, .04], [0, .08]], { n: 8, m: 'panel' })); k.at(0, .04, .8, () => k.plate(both([[.8, -.2], [.8, .3], [.56, .76], [0, .94]]), .14, { m: 'trim', b: .05 }), [.16, 0, 0]) }, [-.05, 0, 0])
  },
  pad(k) { ball(k, .72, { m: 'main', n: 14, rings: 8 }) },
  upper(k, a) { const S = cloth(k, [[-.62, 0, .14, .16, .16], [-.5, 0, .44, .48, .48], [-.2, 0, .7, .74, .74], [.2, 0, .77, .79, .77], [a * .6, 0, .7, .74, .7], [a, 0, .64, .68, .66]]); cover(k, S, { u: [3.1, 3.75], v: [0, PI * 2 - .001], h: .12, m: 'panel', na: 1, nb: 16, b: .04 }) },
  fore(k, b) { cloth(k, [[-.2, 0, .64, .68, .68], [.5, 0, .68, .72, .68], [b - .45, 0, .58, .62, .6]]); stack(k, [[-b + .2, .6, .62], [-b + .28, .7, .72], [-b + .55, .7, .72], [-b + .62, .62, .64, 0, true]], { m: 'panel' }) },
}
/** A tool box that hangs from its handle: the hand is at 0. */
const toolbox = k => {
  k.at(0, -1.75, 0, () => { k.box(1.5, 1.35, 3.0, { m: 'trim', b: .12 }); k.at(0, .34, 0, () => k.box(1.6, .12, 3.1, { m: 'ink', b: 0 })); k.loft([{ y: .42, p: rect(1.62, 3.12, .12) }, { y: .74, p: rect(1.62, 3.12, .12) }, { y: 1.02, p: rect(.9, 2.7, .1) }, { y: 1.08, p: rect(.8, 2.6, .1), hi: true }], { m: 'trim' }); k.mirror(() => { for (const z of [-.85, .85]) k.at(.8, .34, z, () => k.box(.14, .6, .42, { m: 'metal', b: .04 })) }) })
  k.tube([[0, -.72, -.95], [0, -.06, -.72], [0, 0, 0], [0, -.06, .72], [0, -.72, .95]], .14, { m: 'metal', step: 3 })
}
/** A pipe wrench along +Z, its jaws open to -Y; the hand is at 0. */
const wrench = k => {
  k.at(0, 0, -1.5, () => k.box(.42, .62, 4.6, { m: 'metal', b: .1 })); slice(k, [[.4, .34], [2.2, .42], [2.6, .8], [3.6, .7], [4.35, .2], [4.5, -1.15], [4.0, -1.15], [3.75, -.3], [2.9, -.3], [.4, -.3]], .62, { m: 'metal', b: .1 })
  k.mirror(() => k.at(.23, .0, -1.6, () => k.box(.06, .26, 3.4, { m: 'trim', b: 0 }))); k.at(0, -.1, 1.75, () => { k.box(.86, 1.0, .5, { m: 'frame', b: .08 }) }); k.at(0, -.5, 1.05, () => { k.lathe([[.36, -.26], [.44, -.2], [.44, .2], [.36, .26]], { axis: 'z', n: 12, m: 'frame' }) })
  slice(k, [[1.9, -.25], [3.2, -.25], [3.4, -.6], [3.35, -1.15], [2.8, -1.15], [2.6, -.62], [1.9, -.55]], .56, { m: 'metal', b: .08 }); k.at(0, 0, -3.8, () => k.lathe([[.14, -.4], [.4, -.4], [.4, .4], [.14, .4], [.14, -.4]], { axis: 'x', n: 14, m: 'metal' }))
}
models['ra1.allied.field-mechanic'] = { paint: { main: '#4c74c9', panel: '#ea7f2a', trim: '#d32c20', frame: '#484b55', metal: '#b7bcc5', rubber: '#6a472f', glow: '#ffe9b0', accent: '#efbf98', ink: '#121016', glass: '#dff0f4' }, build: (rig, u) => trooper(rig, u, mechanic, { left: { at: [2.75, 1.0, 2.0], rot: [-1.02, -.12, -.16], draw: wrench, swing: .12, grip: { at: [0, 0, -1.6], bar: [0, 0, 1], back: [1, 0, 0], pole: [.9, -1, -.4] }, mouth: [[0, -.6, 4.2]] }, right: { at: [-3.0, -1.0, .55], rot: [0, .06, 0], draw: toolbox, swing: .16, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [-1, 0, 0] } } }) }

// ---------------------------------------------------------------- Spy: a man in a black dinner jacket with a white shirt, a bow tie and a red sash, who shines a torch and holds the stolen plan of a base
const spy = {
  ...palm('accent', .66),
  bones: { ...MAN, hip: [.82, 4.6], foot: [1.2, .95, -.7], shoulder: [1.86, 2.55, 0], chest: .1, look: -.3 },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .76, .84, .82], [.6, 0, .84, .88, .86], [a, .02, .7, .74, .7]]); cover(k, S, { u: [.2, 2.95], v: [PI / 2 - .12, PI / 2 + .12], h: .04, m: 'frame', na: 5, nb: 1, b: .01, worn: false }) },
  shin(k, b) { const S = cloth(k, [[-.25, .02, .7, .74, .7], [.5, 0, .7, .74, .72], [b - .1, 0, .68, .74, .74], [b + .15, .02, .7, .8, .76]]); cover(k, S, { u: [.1, 2.8], v: [PI / 2 - .12, PI / 2 + .12], h: .04, m: 'frame', na: 5, nb: 1, b: .01, worn: false }) },
  boot(k, h) { boot(k, h, { m: 'frame', sole: 'ink', w: .56, l: 1.6 }) },
  pelvis(k) { cloth(k, [[-.3, 0, 1.3, .96, .94], [.4, 0, 1.4, 1.02, 1.02], [1.1, 0, 1.42, 1.04, 1.02]], { n: 18 }) },
  // the lower half of the jacket, open in front
  tail(k) { skin(k, [[.35, 1.52, 1.12], [-.6, 1.66, 1.26], [-1.35, 1.72, 1.3]].map(([y, w, d], i) => { const f = [[.62 + i * .16, d * .98], [w * .8, d * .8], [w, 0], [w * .76, -d * .84], [.03, -d]]; return [...f.map(([x, z]) => [x, y, z]), ...[...f].reverse().map(([x, z]) => [x * .9, y, z * .9])] }), { m: 'main', hi: [] }) },
  torso(k) {
    const S = cloth(k, [[-3.15, 0, .62, .54, .54], [-2.95, 0, 1.4, .86, .84], [-2.5, 0, 1.76, 1.12, 1.04], [-1.6, 0, 1.66, 1.2, 1.06], [-.7, 0, 1.44, 1.1, 1.0], [0, 0, 1.42, 1.08, 1.02]], { n: 20 })
    // the shirt: a long white wedge, with studs, and the red sash below it
    cover(k, S, { u: [.7, 4.75], v: [p => -.1 - .4 * Math.min(1, (1 - p) * 1.7), p => .1 + .4 * Math.min(1, (1 - p) * 1.7)], h: .07, m: 'metal', na: 8, nb: 4, b: .02, worn: false })
    stack(k, [[-.28, 1.4, 1.06, .02], [-.2, 1.46, 1.14, .02], [.42, 1.44, 1.16, .02], [.5, 1.38, 1.08, .02, true]], { m: 'trim', n: 20 }); for (const u of [2.5, 3.2]) on(k, S, u, 0, .06, () => k.lathe([[.09, 0], [.07, .06], [0, .07]], { n: 8, m: 'ink' }))
    // lapels of silk
    for (const s of [1, -1]) cover(k, S, { u: [.55, 4.6], v: [p => s * (.5 - .4 * Math.max(0, p - .35) / .65), p => s * (.5 + .52 * Math.sin(Math.min(1, p * 1.25) * PI) ** .7 - .36 * Math.max(0, p - .35) / .65)], h: .13, m: 'frame', na: 8, nb: 2, b: .03, worn: false }); on(k, S, 2.4, -.98, .02, () => k.box(.5, .1, .34, { m: 'metal', b: .03 }), .3); k.at(.42, .85, 1.14, () => k.lathe([[.1, 0], [.1, .08], [0, .1]], { axis: 'z', n: 8, m: 'ink' }))
    // the collar with its bow
    k.lathe([[.56, 2.74], [.68, 2.8], [.66, 3.2], [.54, 3.24]], { n: 16, m: 'metal' }); k.at(0, 2.86, .86, () => { k.mirror(() => k.at(.06, 0, 0, () => k.at(0, 0, 0, () => front(k, 0, 0, -.1, () => k.plate([[0, -.1], [.52, -.3], [.52, .3], [0, .1]], .22, { m: 'rubber', b: .05 }))))); k.box(.2, .26, .34, { m: 'rubber', b: .05 }) }, [-.1, 0, 0])
  },
  head(k) {
    face(k, { brow: 'rubber' }); k.at(0, .58, .87, () => k.box(.3, .06, .1, { m: 'ink', b: .02 }))
    // black hair, combed back from a parting
    stack(k, [[.5, .52, .5, -.4], [.95, .82, .8, -.26], [1.45, .86, .88, -.16], [1.9, .84, .92, -.1], [2.14, .62, .72, -.12], [2.26, .28, .34, -.14]], { m: 'rubber', n: 18 }); k.at(.12, 1.92, .5, () => stack(k, [[-.16, .6, .42], [.08, .66, .46], [.3, .5, .34, -.08]], { m: 'rubber', n: 12 }), [-.24, 0, -.12]); k.mirror(() => k.at(.78, 1.28, .2, () => k.box(.12, .6, .3, { m: 'rubber', b: .04 })))
  },
  pad(k) { ball(k, .72, { m: 'main', n: 14, rings: 8 }) },
  upper(k, a) { cloth(k, [[-.62, 0, .14, .16, .16], [-.5, 0, .42, .46, .46], [-.2, 0, .67, .7, .7], [.2, 0, .74, .76, .74], [a * .6, 0, .68, .7, .68], [a, 0, .6, .64, .62]]) },
  fore(k, b) { cloth(k, [[-.2, 0, .6, .64, .64], [.5, 0, .62, .66, .62], [b - .6, 0, .54, .58, .56]]); stack(k, [[-b + .1, .4, .42], [-b + .16, .48, .5], [-b + .62, .5, .52]], { m: 'metal' }) },
}
/** A long torch along +Z. */
const torch = k => { k.lathe([[0, -1.7], [.34, -1.7], [.42, -1.6], [.42, 1.2], [.5, 1.4], [.66, 1.8], [.72, 1.9], [.72, 2.5], [.6, 2.56]], { axis: 'z', n: 16, m: 'glass', hi: [2, 6] }); k.lathe([[.62, 2.5], [.5, 2.62], [0, 2.66]], { axis: 'z', n: 16, m: 'glow' }); for (const z of [-1.2, -.9, .75, 1.05]) k.lathe([[.4, z - .08], [.47, z - .05], [.47, z + .05], [.4, z + .08]], { axis: 'z', n: 14, m: 'ink' }) }
/** The plan: a white sheet with a fold, blue lines and a red ring, on both sides. It faces +Z; the hand is at its lower edge. */
const plan = k => {
  for (const [x, a] of [[-.82, .2], [.82, -.2]]) k.at(x, 1.35, 0, () => {
    k.box(1.72, 2.5, .08, { m: 'metal', b: .02 })
    for (const s of [1, -1]) k.at(0, 0, s * .05, () => k.one(() => { for (const y of [-.7, .1, .8]) k.at(0, y, 0, () => k.box(1.4, .13, .03, { m: 'panel', b: 0 })); for (const q of [-.42, .3]) k.at(q, .05, 0, () => k.box(.13, 1.9, .03, { m: 'panel', b: 0 })) }))
    if (x < 0) for (const s of [1, -1]) k.at(-.05, .45, s * .08, () => k.lathe([[.36, -.03], [.54, -.03], [.54, .03], [.36, .03], [.36, -.03]], { axis: 'z', n: 16, m: 'trim' }))
  }, [0, a, 0])
}
models['ra1.allied.spy'] = { paint: { main: '#3a3b46', panel: '#2f62cc', trim: '#c4232b', frame: '#22222a', metal: '#f3f2ee', rubber: '#1d1a1e', glow: '#fff1b4', accent: '#efc19c', ink: '#0d0c10', glass: '#6a6f7c' }, build: (rig, u) => trooper(rig, u, spy, { right: { at: [-2.75, .15, 1.35], rot: [.1, -.2, 0], draw: torch, swing: .12, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [-1, -.2, 0], pole: [-.6, -.4, -1] } }, left: { at: [2.2, .9, 2.1], rot: [-.22, -.3, 0], draw: plan, swing: .08, grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [1, 0, 0], pole: [.9, -1, -.3] } } }) }
