// The M3 Stuart, the M5A1 and the M8 howitzer carriage on the hull of the M5, from their manuals, photographs and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the tracks, +X its left side.
// To be used again: stuartGear (M3 and M3A1 have the same bogies and rear wheel), stuartWheel, gun37 with its round shield, m5Hull and m5Deck (the M8 howitzer carriage has this hull), m5Turret, grousers (steel bars for the tracks in their rack); of the M8: m8Deck, m8Turret, m8Wall, m8Shield, howitzer75. Of the M3, in metres (draw them inside k.at with the scale M; the M3A1 has the same hull): m3Hull, m3Rivets, m3Doors, m3Nose, m3Guards (also with the skirts of the desert), m3Deck, m3Back, m3DesertLoad, m3Glacis, m3Screen and m3Slope (places on its plates), m3Turret, m3Wall, m3Roof, m3Shield, gunM5, gun30 (the .30 Browning with its jacket of holes).
import { oval, rect } from '../../shape.js'
import { sheet, skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { painted, stencil } from './rolling.js'
import { bridgeClass } from './uk-cromwell.js'
import { castWall, openWheel } from './us-m10.js'
import { smoothLink } from './us-m7-priest.js'
import { mastBase, siren, tailLamp, wrapFigures } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Olive drab. trim is canvas and wood, panel the black patches of 1944. */
const OLIVE = { main: '#68683f', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
const X = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })

// ---------------------------------------------------------------- the running gear
/** A road wheel: five broad spokes in a rubber tyre, open between them. */
export const stuartWheel = (k, r) => openWheel(k, r, { h: .155, rim: .115 })
/** One bogie of the light tanks: a square post with the springs behind it, two bent arms, one for each wheel. The axles are at y = 0. */
export function stuartBogie(k) {
  A.prism(k, [[-.24, 1.0], [.24, 1.0], [.24, .42], [.17, .1], [-.17, .1], [-.24, .42]], { w: .5, b: .03 }); k.at(.26, .74, 0, () => A.brick(k, .08, .5, .3)); k.at(.28, .2, 0, () => X(k, [[.13, 0], [.12, .06], [.05, .09], [0, .09]], { n: 9 })); k.at(.27, .52, 0, () => A.brick(k, .1, .1, .12))
  k.at(0, 1.04, 0, () => A.handle(k, .3, .1), [0, PI / 2, 0])
  for (const d of [1, -1]) k.at(.2, 0, 0, () => {
    A.prism(k, [[d * .02, .1], [d * .2, .12], [d * .58, -.08], [d * .68, 0], [d * .62, .1], [d * .42, .22], [d * .42, .38], [d * .28, .38], [d * .2, .28], [d * .02, .3]], { w: .12, b: .02 }); k.at(.05, .02, d * .595, () => X(k, [[.075, 0], [.07, .06], [0, .07]], { n: 7 })); k.at(-.2, .46, d * .36, () => k.rod(.13, .34, { n: 8 }))
  })
}
/** Two bogies with a square post, the large spoked wheel that runs on the ground behind them, a flat toothed wheel in front, three rollers, a narrow track. */
export const stuartGear = (rig, { z = 0, link = smoothLink } = {}) => {
  const c = [.985 * M + z, -.33 * M + z], r = .254 * M, y = .59, R = .38 * M, I = [-1.68 * M + z, R + .16]
  return A.gear(rig, {
    half: .93 * M, w: .3 * M, pitch: .238, in: .05, link, sag: .02,
    road: [{ at: c.flatMap(q => [q + .595, q - .595]), y, r, look: stuartWheel }],
    sprocket: { at: [1.835 * M + z, .655 * M], r: .275 * M, look: (k, q) => {
      // a toothed plate on each side; the outer one is bolted on with 14 bolts round a sunk middle with eight ribs and eight nuts
      X(k, [[0, -.2], [q * .94, -.2], [q * .94, -.14], [q * .62, -.14]], { n: 16 }); X(k, [[q * .5, .14], [q * .94, .14], [q * .94, .2], [q * .66, .2], [q * .62, .15], [q * .24, .12], [q * .22, .2], [q * .17, .21], [q * .15, .17], [0, .17]], { n: 20, hi: [6] })
      k.one(() => { for (let i = 0; i < 14; i++) { const t = i / 14 * PI * 2; k.at(.16, Math.cos(t) * q * .92, Math.sin(t) * q * .92, () => k.loft([{ y: -.02, p: rect(.06, .17) }, { y: .13, p: rect(.05, .06) }], { low: false }), [t, 0, 0]) } })
      k.one(() => { for (let i = 0; i < 8; i++) k.at(0, 0, 0, () => { A.prism(k, [[-.018, q * .2], [.018, q * .2], [.012, q * .55], [-.012, q * .55]], { w: .31, b: 0 }) }, [i / 8 * PI * 2, 0, 0]); A.studs(k, 14, q * .76, .195, .022); k.at(0, 0, 0, () => A.studs(k, 8, q * .3, .13, .036), [PI / 8, 0, 0]) })
    } },
    idler: { at: I, r: R, look: (k, q) => {
      X(k, [[q - .06, -.17], [q, -.17], [q, .15], [q - .02, .17], [q - .08, .17], [q - .1, .1], [q - .1, -.1], [q - .06, -.17]], { n: 20, hi: [3] }); X(k, [[0, -.13], [.17, -.13], [.17, .1], [.1, .16], [0, .16]], { n: 12, hi: [2] })
      k.one(() => { for (let i = 0; i < 8; i++) k.at(0, 0, 0, () => A.prism(k, [[-.065, .13], [.065, .13], [.05, q * .6], [.095, q - .07], [-.095, q - .07], [-.05, q * .6]], { w: .12, b: 0 }), [i / 8 * PI * 2, 0, 0]) })
    } },
    rollers: { at: [.77, -.14, -.86].map(q => [q * M + z, .93 * M]), r: .095 * M, look: (k, q) => X(k, [[0, -.14], [q, -.14], [q, .12], [q - .03, .14], [q * .6, .1], [q * .4, .16], [0, .16]], { n: 12, hi: [1] }) },
    still: k => {
      for (const q of c) k.at(0, y, q, () => stuartBogie(k)); for (const q of [.77, -.14, -.86]) k.at(-.24, .93 * M, q * M + z, () => X(k, [[.07, -.1], [.07, .1]], { n: 7 }))
      // the arm of the rear wheel with its springs in a cast housing
      const h = I[0] + .98; k.at(.02, 0, 0, () => A.prism(k, [[h - .3, 1.42], [h + .26, 1.42], [h + .34, 1.2], [h + .2, .84], [h - .02, .74], [h - .2, .9], [h - .36, 1.22]], { w: .5, b: .05 })); k.at(.27, 0, 0, () => { A.prism(k, [[h + .1, .74], [h + .1, 1.02], [I[0] - .12, I[1] + .12], [I[0] - .12, I[1] - .12]], { w: .1, b: .02 }) }); k.at(.32, .88, h, () => X(k, [[.12, 0], [.1, .06], [0, .07]], { n: 8 })); k.at(.32, I[1], I[0], () => X(k, [[.1, 0], [.1, .05], [0, .06]], { n: 6 }))
    },
  })
}

// ---------------------------------------------------------------- the hull
const ROOF = 1.69, HIGH = 1.79, LOW = 1.23, NF = [0, .722, .692], NL = [0, .735, .678]
const deckY = z => (z > -.85 ? ROOF : z < -1.05 ? HIGH : lerp(ROOF, HIGH, (-.85 - z) / .2))
/** On the large front plate: x in metres, t from its upper (0) to its lower edge (1). */
export const m5Front = (k, x, t, fn, up) => A.on(k, m([x, lerp(ROOF, LOW, t), lerp(1.17, 1.65, t)]), NF, fn, up)
/** On a side: s = 1 left, -1 right; z and y in metres. */
export const m5Side = (k, s, z, y, fn, up) => A.on(k, m([s * 1.12, y, z]), [s, 0, 0], fn, up)
/** A welded hull with upright sides that turn in towards one large sloping front plate; the deck over the two engines is a step higher. Returns the id of its plates. tail: where the sides end, how far the plate behind them reaches back, and how high up it bends. */
export function m5Hull(k, { tail: [E, F, B] = [-2.0, -2.2, 1.5] } = {}) {
  const P = (f, y) => A.slice(m([[0, f[0]], [f[1], f[0]], [1.12, .72], [1.12, -.85], [1.12, -1.05], [1.12, E], [0, E]]), (x, z) => (y ? y * M : deckY(z / M) * M))
  A.shell(k, [P([1.65, .67], LOW), P([1.17, .905])], { b: .04 }); const id = k.piece
  // the back: a plate that slopes away, upright below, with its corners cut
  A.shell(k, [[LOW, [[0, E + .02], [1.1, E + .02], [.86, F], [0, F]]], [B, [[0, E + .02], [1.1, E + .02], [.86, F], [0, F]]], [HIGH - .01, [[0, E + .02], [1.1, E + .02], [1.06, E - .02], [0, E - .02]]]].map(([y, h]) => A.slice(m(h), y * M)), { b: .02 })
  // between the tracks: the sloped lower plate, the round cover over the gears, the belly, the back with its grilles
  A.prism(k, m([[1.6, 1.29], [1.66, 1.225], [1.93, .965], [1.97, .86], [1.95, .7], [1.86, .55], [1.7, .45], [1.45, .42], [-1.62, .42], [-1.84, .62], [-1.8, 1.3]]), { w: 1.37 * M, b: .03 })
  k.mirror(() => {
    k.at(.7 * M, .7 * M, 1.72 * M, () => X(k, [[.42, -.1], [.42, .02], [.36, .1], [.2, .12], [0, .12]], { n: 18, soft: true }))
    // mudguards: level, then bent down, with a round corner
    const F = [[1.225, .74], [1.225, 1.62], [1.19, 1.88], [1.12, 2.08]], w = [1.12, 1.12, 1.1, .98], a = [1.0, .67, .67, .69]; k.one(() => skin(k, F.map(([y, z], i) => m([[a[i], y, z], [w[i], y, z], [w[i], y - .03, z - .015], [a[i], y - .03, z - .015]])), {})); k.at(1.105 * M, 0, 0, () => A.prism(k, m([[1.0, 1.225], [1.62, 1.225], [1.88, 1.19], [1.88, 1.12], [1.6, 1.16], [1.0, 1.19]]), { w: .05, b: 0 }))
    sheet(k, m([[.78, 1.24, -1.96], [1.12, 1.24, -1.96], [1.06, 1.22, -2.26], [.78, 1.22, -2.26]]), .05)
  })
  return id
}
/** Hatches, plugs, lamps, the gun in the front plate, caps, grilles, tools and the box behind. on: the id of the plates. box: the large bin on the back. */
export function m5Deck(k, { army, star = .5, number = 'USA 3046182', on, box = true } = {}) {
  const roof = (x, z, fn, r) => k.at(x * M, deckY(z) * M + .005, z * M, fn, r)
  if (star) { m5Front(k, .02, .42, () => k.at(0, .005, 0, () => mark(k, army, .4))); for (const s of [1, -1]) m5Side(k, s, -.42, 1.46, () => k.at(0, .005, 0, () => mark(k, army, .34))) } if (number) for (const s of [1, -1]) m5Side(k, s, -1.5, 1.54, () => k.at(0, .01, 0, () => stencil(k, number, .14, { on })))
  k.mirror(s => {
    // the round lids over the two drivers in their larger doors, the pads that catch them, the plug to look through, the ring to lift it by
    roof(.44, .93, () => { k.plate(m([[-.32, .2], [.4, .2], [.34, -.16], [.1, -.27], [-.32, -.2]]), .05, { b: .02 }); k.at(0, .05, .02, () => { k.lathe([[.27 * M / 2 + .06, 0], [.27 * M / 2 + .05, .04], [.2, .055], [0, .06]], { n: 16, hi: [1] }); k.at(0, .05, .02, () => A.periscope(k, { s: .85, turning: false })) }) }, [0, .12, 0]); roof(.84, .7, () => { A.prism(k, [[-.2, 0], [.2, 0], [.15, .15], [-.15, .15]], { w: .22, b: .04 }) }, [0, -.7, 0])
    m5Front(k, .4, .34, () => { k.plate(oval(.2, .14, 14), .05, { b: .02 }); k.at(0, .05, 0, () => k.lathe([[.1, 0], [.08, .04], [0, .05]], { n: 9 })) }); m5Front(k, .74, .22, () => k.at(0, 0, 0, () => A.liftEye(k, .12), [0, PI / 2, 0]))
    // the lamps on their brackets under a bent guard, the ledge, the shackles on the nose
    k.at(.63 * M, 1.255 * M, 1.6 * M, () => { k.at(-.05, 0, .1, () => A.brick(k, .36, .12, .24)); A.lampGuard(k, .3, .42, .4); if (s > 0) k.at(.02, .04, .06, () => A.lamp(k, .11, { foot: .06, cover: false })); else k.at(.02, .04, .06, () => A.lamp(k, .11, { foot: .06, cover: true })) })
    k.at(.38 * M, .82 * M, 1.955 * M, () => { A.brick(k, .2, .2, .1); k.at(0, 0, .06, () => A.shackle(k, { w: .2, l: .34, r: .045 }), [-1.4, 0, 0]) })
  })
  A.on(k, m([0, 1.215, 1.7]), NL, () => A.brick(k, .74 * M, .09, .07, { foot: true })); k.mirror(() => A.on(k, m([.52, 1.165, 1.748]), NL, () => A.brick(k, .3 * M, .09, .07, { foot: true }))); A.on(k, m([0, .985, 1.915]), NL, () => { A.brick(k, 1.36 * M, .05, .14, { foot: true }); k.one(() => { for (let i = 0; i < 11; i++) k.at((i - 5) * .2, .05, 0, () => k.lathe([[.042, 0], [0, .05]], { n: 5 })) }) })
  // the machine gun in its ball, right of the middle; the fan between the drivers; the siren beside the left lamp
  m5Front(k, -.42, .78, () => A.ballMount(k, { r: .2, gun: .5, lean: .8 })); roof(0, 1.02, () => A.mushroom(k, .17, .13)); m5Front(k, .42, .8, () => k.at(0, 0, 0, () => siren(k), [.78, 0, 0]))
  // the engine deck: wide door, round caps, the grille at its rear edge, the screens in the step behind the turret
  roof(0, -1.42, () => { k.plate(rect(1.3 * M, .66 * M, .05), .045, { b: .02 }); for (const x of [-.7, .7]) k.at(x, .045, .1, () => A.handle(k, .3), [0, PI / 2, 0]); k.one(() => { for (const x of [-.8, -.3, .3, .8]) k.at(x, .06, .54, () => A.brick(k, .14, .06, .12)) }) })
  k.mirror(() => {
    roof(.34, -1.72, () => k.lathe([[.21, .0], [.2, .06], [.13, .1], [.06, .15], [0, .16]], { n: 13, hi: [0] })); roof(.9, -1.72, () => { k.lathe([[.26, 0], [.25, .06], [.17, .1], [.08, .15], [0, .16]], { n: 14, hi: [0] }); k.tube([[-.32, -.02, .1], [-.34, .12, .12], [-.2, .12, .32], [.1, .12, .36], [.32, .12, .2], [.32, -.02, .18]], .025, { n: 4, step: 2 }) }); A.on(k, m([.97, 1.76, -2.03]), [0, .53, -.85], () => A.liftEye(k, .13), [1, 0, 0]);
    for (const a of [1.48, 2.18]) k.at(Math.sin(a) * .8 * M, ROOF * M, (.09 + Math.cos(a) * .8) * M, () => A.prism(k, [[-.1, 0], [.1, 0], [.07, .12], [-.07, .12]], { w: .26, b: .02 }), [0, a, 0]); roof(.9, -1.2, () => A.handle(k, .3, .1), [0, PI / 2, 0]); roof(1.04, -.95, () => A.handle(k, .26, .1), [0, PI / 2, 0])
    k.at(.5 * M, (ROOF + .055) * M, -.95 * M, () => A.louvre(k, .52 * M, .2 * M, { kind: 'mesh', n: 3, cross: 7, rim: .04 }), [Math.atan(.5), 0, 0])
  })
  roof(0, -1.9, () => A.louvre(k, 1.35 * M, .13 * M, { kind: 'mesh', n: 3, cross: 14, rim: .035 }))
  // the back: tools across it, tail lamps on the cut corners, the doors of the engines with the grille and the pipe below them, the hook; the bin hung on the slope, its lid level with the deck
  A.on(k, m([.1, 1.66, -2.11]), [0, .53, -.85], () => A.tool(k, 'shovel', .8), [1, 0, 0]); A.on(k, m([-.62, 1.64, -2.12]), [0, .53, -.85], () => A.tool(k, 'axe', .7), [1, 0, 0])
  k.mirror(() => { A.on(k, m([.97, 1.4, -2.09]), [.68, 0, -.73], () => { k.at(0, 0, -.24, () => A.brick(k, .36, .2, .05, { foot: true })); k.at(0, .1, -.08, () => { A.brick(k, .16, .16, .16); k.at(0, .08, 0, () => k.lathe([[.06, 0], [.05, .04], [0, .05]], { n: 7, m: 'glass' })) }); k.at(0, .05, .2, () => A.spareTrack(k, 1, smoothLink, .4, .22, { bar: false })) }); k.at(.42 * M, .6 * M, -1.86 * M, () => A.on(k, [0, 0, 0], [0, -.3, -1], () => { A.brick(k, .2, .16, .16, { foot: true }); k.at(0, .1, 0, () => A.shackle(k, { w: .2, l: .3, r: .045 })) })) })
  k.at(0, 1.06 * M, -1.84 * M, () => A.on(k, [0, 0, 0], [0, 0, -1], () => { k.plate(rect(1.32 * M, .3 * M), .04, { b: .01 }); k.one(() => { for (const x of [-.33, 0, .33]) k.at(x * M, .045, 0, () => A.brick(k, .025, .02, .3 * M, { m: 'ink' })); for (const x of [-.6, -.27, .27, .6]) for (const z of [-.1, .1]) k.at(x * M, .05, z * M, () => A.brick(k, .1, .06, .1)) }) }))
  A.on(k, m([0, .8, -1.835]), [0, .1, -1], () => A.louvre(k, 1.3 * M, .2 * M, { kind: 'mesh', n: 5, cross: 16, rim: .04 })); k.at(.1 * M, .87 * M, -1.9 * M, () => { k.lathe([[.075, -.14], [.075, .12]], { axis: 'z', n: 9, m: 'frame' }); k.lathe([[0, -.13], [.075, -.135]], { axis: 'z', n: 8, m: 'ink' }) })
  if (box) { A.prism(k, m([[-2.04, 1.76], [-2.63, 1.74], [-2.63, 1.46], [-2.6, 1.38], [-2.52, 1.33], [-2.2, 1.33], [-2.2, 1.5]]), { w: 1.04 * M, b: .03 }); A.prism(k, m([[-2.02, 1.8], [-2.65, 1.775], [-2.655, 1.7], [-2.63, 1.7], [-2.6, 1.74], [-2.02, 1.765]]), { w: 1.08 * M, b: .02 }); k.one(() => { for (const x of [-.3, 0, .3]) k.at(x * M, 1.68 * M, -2.645 * M, () => A.brick(k, .09, .2, .05, { m: x ? 'main' : 'metal' })); for (const x of [-.525, .525]) k.at(x * M, 1.62 * M, -2.38 * M, () => A.brick(k, .05, .06, .24)) }) }
  // a rolled sheet and a can on the left ledge
  roof(.86, -.28, () => A.bedroll(k, .9, .13), [0, PI / 2, 0])
}

// ---------------------------------------------------------------- the turret: y = 0 is the roof of the hull, z = 0 the middle of its ring
const T = [[0, .66], [.33, .66], [.5, .5], [.64, .26], [.69, 0], [.655, -.42], [.52, -1.0], [0, -1.0]], TOP = .63, topY = z => (z > .22 ? TOP - (z - .22) * .24 : TOP)
/** On a wall of the turret: s = 1 left, -1 right; z and h in metres. */
export function m5Wall(k, s, z, h, fn, up) { let i = 1; while (i < 5 && T[i + 1][1] > z) i++; const [a, b] = [T[i], T[i + 1]], t = (a[1] - z) / (a[1] - b[1]), n = [a[1] - b[1], b[0] - a[0]]; A.on(k, m([s * (lerp(a[0], b[0], t) - h * .05), h, z]), [s * n[0], .05 * Math.hypot(...n), n[1]], fn, up) }
/** Steel bars for the tracks, upright in their rack: n of them side by side. */
export const grousers = (k, n, l = .62) => { k.one(() => { for (const z of [-.3, .3]) k.at(0, .03, z * l, () => A.brick(k, n * .115, .05, .05)); for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * .115, .085, (i % 2) * .03, () => { A.brick(k, .07, .08, l, { m: 'frame' }); for (const z of [-.42, 0, .42]) k.at(0, .05, z * l, () => A.brick(k, .095, .05, .06, { m: 'frame' })) }) }) }
/** The curved shield of the late ones on the right wall: it starts low beside the gun, swells out and rises to the roof behind; the machine gun sinks into it from behind. star: its size. */
export function m5Fairing(k, { army, star = 0 } = {}) {
  const P = [[.24, -.62, .24], [.1, -.735, .29], [-.06, -.835, .345], [-.22, -.905, .42], [-.38, -.945, .51], [-.52, -.955, .6], [-.6, -.95, .64]], wall = z => { let i = 1; while (i < 5 && T[i + 1][1] > z) i++; return -lerp(T[i][0], T[i + 1][0], (T[i][1] - z) / (T[i][1] - T[i + 1][1])) + .06 }
  k.one(() => skin(k, P.map(([z, x, h]) => m([[x + .015, .13, z], [x, h, z], [wall(z), h, z], [wall(z), .13, z]])), {}))
  k.at(0, 0, -.606 * M, () => k.at(-.8 * M, 0, 0, () => A.prism(k, m([[0, .17], [0, .6], [-.012, .6], [-.012, .17]]), { w: .24 * M, b: 0, m: 'ink' }))); if (star) A.on(k, m([-.93, .33, -.3]), [-1, .02, .22], () => k.at(0, .012, 0, () => mark(k, army, star)))
}
/** Upright walls bent round the crew, a long back for the radio, a roof that falls towards the gun. */
export function m5Turret(k) {
  k.lathe(m([[.66, -.02], [.66, .05], [.62, .09]]), { n: 26, hi: [1] }); const P = (g, y) => A.slice(m(T.map(([x, z]) => [Math.max(0, x - (x ? g : 0)), z > 0 ? z - g : z + g])), y)
  A.shell(k, [P(.0, (x, z) => (z < -.42 * M ? .19 : .075) * M), P(.03, (x, z) => topY(z / M) * M)], { b: .04 })
}
/** The two doors in the roof, periscopes, the pads around it, racks on the walls, the foot of the aerial on its shelf at the back, the machine gun with its curved shield on the right. */
export function m5Roof(k, { army, star = .3, shield = true } = {}) {
  const Y = TOP * M
  k.mirror(s => {
    k.at(.305 * M, Y, -.27 * M, () => { k.plate(m([[-.29, .27], [.27, .27], [.29, .05], [.26, -.28], [-.29, -.28]]), .055, { b: .02 }); k.at(.05, .055, -.3, () => A.handle(k, .26)); k.one(() => { for (const x of [-.2, .28]) k.at(x, .06, -.46, () => A.brick(k, .12, .08, .16)) }) })
    k.at(.4 * M, Y, .12 * M, () => { k.plate(A.oblong(.4, .3, .08), .05, { b: .02 }); k.at(0, .05, 0, () => A.periscope(k, { s: .85, turning: false })) }); m5Wall(k, 1, .56, .4, () => k.at(0, 0, 0, () => A.liftEye(k, .11), [0, PI / 2, 0])); m5Wall(k, 1, -.95, .5, () => k.at(0, 0, 0, () => A.liftEye(k, .1), [0, PI / 2, 0]))
  })
  k.at(-.02 * M, Y - .02, .3 * M, () => A.mushroom(k, .15, .12))
  if (star) m5Wall(k, 1, -.28, .36, () => k.at(0, .005, 0, () => mark(k, army, star)))
  m5Wall(k, 1, .13, .36, () => grousers(k, 4)); m5Wall(k, 1, -.72, .36, () => grousers(k, 5))
  if (!shield) m5Wall(k, -1, .13, .36, () => grousers(k, 4)); A.on(k, m([0, .36, -1.0]), [0, .02, -1], () => { for (const x of [-.62, .62]) k.at(x, 0, 0, () => grousers(k, 3)); k.at(0, 0, 0, () => k.plate(A.oblong(.5, .56, .08), .06, { b: .02 })) })
  k.at(.38 * M, .5 * M, -1.09 * M, () => { A.brick(k, .3, .05, .34); k.at(0, -.1, .1, () => A.brick(k, .06, .2, .14)); k.at(0, .02, -.02, () => mastBase(k)) })
  // the gun on its arm at the right, and the shield it sinks behind
  k.at(-.8 * M, .1 * M, -.74 * M, () => { k.lathe([[.055, 0], [.055, .62 * M]], { n: 8 }); for (const y of [.3, .75]) k.at(.12, y, 0, () => A.brick(k, .3, .12, .14)); k.at(0, .6 * M, 0, () => A.browning(k, { h: .2, light: true, tip: -.05 })) })
  if (shield) m5Fairing(k, { army, star: star * .9 }); else m5Wall(k, -1, -.72, .36, () => grousers(k, 5))
}
/** The gun shield: one round casting with a brow over each opening. y = 0 is the axis of the gun. */
export function m5Shield(k) {
  A.prism(k, m([[-.06, .24], [.06, .22], [.06, -.2], [-.06, -.22]]), { w: .62 * M, b: .03 })
  k.at(0, .01, .05 * M, () => k.lathe(m([[.245, -.03], [.255, .06], [.24, .14], [.2, .2], [.14, .235], [.1, .245]]), { axis: 'z', n: 22, soft: true }), [0, 0, 0], [1.24, .9, 1]); k.lathe(m([[.115, .24], [.11, .3], [.095, .34], [.07, .345]]), { axis: 'z', n: 14, hi: [1], soft: true })
  for (const [x, y, z, r] of [[-.165, .035, .165, .095], [.165, .065, .16, .09]]) k.at(x * M, y * M, z * M, () => k.lathe(m([[r, -.06], [r * .98, .05], [r * .8, .1], [r * .5, .115]]), { axis: 'z', n: 12, soft: true }))
  k.at(-.17 * M, .035 * M, .16 * M, () => { k.lathe([[.045, .05], [.045, .42], [.03, .44], [.03, .54], [0, .54]], { axis: 'z', n: 8, m: 'frame' }) }); k.at(.165 * M, .065 * M, .2 * M, () => k.lathe([[.06, -.1], [.06, .08], [.035, .085], [0, .06]], { axis: 'z', n: 9, m: 'ink' })); k.mirror(() => k.at(.2 * M, .22 * M, .02 * M, () => A.liftEye(k, .07)))
}
/** The 37 mm gun M6: thin and smooth, out of a thicker sleeve. */
export function gun37(k, { tip } = {}) {
  m5Shield(k); k.moving('recoil', [0, 0, .4], () => A.barrel(k, [[.3 * M, .1], [.56 * M, .1], [.58 * M, .078], [tip - .7, .066], [tip, .056]], { n: 12, bore: .036 }))
  return { mouth: [[0, 0, tip]] }
}
// M5A1 Stuart, 1943-44: a small, high, smooth welded tank; one large sloping front plate, upright sides, the deck behind a step higher; two bogies and the big open wheel on the ground behind; a long turret with steel bars in racks all over it, a thin short gun in a round shield, and a curved shield on the right for the machine gun.
models['us-stuart-m5a1'] = { family: 'us-stuart', real: true, paint: OLIVE, paints: { uk: { main: '#575d3d', frame: '#3f4234' }, ca: { main: '#5a6340', frame: '#434638' } }, build(rig, u) {
  const o = { army: u.army }
  stuartGear(rig)
  rig.add('body', null, k => { const on = m5Hull(k); m5Deck(k, { ...o, on, number: u.army === 'us' ? undefined : '' }) })
  const tur = rig.node(null, [0, ROOF * M, .09 * M]), g = rig.node(tur, m([0, .29, .68]))
  rig.add('turret', tur, k => { m5Turret(k); m5Roof(k, o) })
  rig.main = rig.add('main', g, k => gun37(k, { tip: (1.92 - .77) * M }))
  return { tur }
} }

// ---------------------------------------------------------------- the M8 howitzer carriage
/** On the plate that slopes away behind the deck of an M8 (t = 0 its upper edge), and on the upright one below it. */
const back8 = (k, x, t, fn, up) => A.on(k, m([x, lerp(1.79, 1.42, t), lerp(-1.87, -2.18, t)]), [0, .642, -.766], fn, up), low8 = (k, x, y, fn, up) => A.on(k, m([x, y, -2.182]), [0, 0, -1], fn, up)
/** A door in the front plate, hung on its upper edge. open: how far it is raised. */
const door8 = (k, open) => {
  k.plate(A.oblong(.62 * M, .37 * M, .12), .035, { b: .02 }); k.at(0, .036, .24, () => { for (const x of [-.3, .3]) k.at(x, .04, 0, () => k.rod(.05, .3, { axis: 'x', n: 7 })); A.brick(k, .42, .1, .13) })
  if (open) k.at(0, .034, -.03, () => k.plate(A.oblong(.5 * M, .22 * M, .08), .01, { m: 'ink', b: 0 }))
  k.at(0, .06, .22, () => k.at(0, 0, -.25, () => k.plate(A.oblong(.53 * M, .29 * M, .1), .06, { b: .02 })), [open, 0, 0])
}
/** What lies on the hull of an M8: two doors in the front plate instead of hatches in the roof, two periscopes for each driver, lamps, ledges, a cable, the caps and screens of the engine deck, tools, doors and the trailer hook behind. */
export function m8Deck(k) {
  const roof = (x, z, fn, r) => k.at(x * M, deckY(z) * M + .005, z * M, fn, r)
  m5Front(k, -.46, .45, () => door8(k, 0)); m5Front(k, .46, .45, () => door8(k, .5))
  k.mirror(s => {
    for (const [x, z, a] of [[.45, 1.02, .1], [.8, .86, .5]]) roof(x, z, () => { k.lathe([[.21, 0], [.2, .035], [0, .045]], { n: 15, hi: [0] }); k.at(0, .04, 0, () => A.periscope(k, { s: .7, turning: false })) }, [0, a, 0])
    m5Front(k, .82, .16, () => k.at(0, 0, 0, () => A.liftEye(k, .13), [0, PI / 2, 0]))
    k.at(.62 * M, 1.255 * M, 1.6 * M, () => { k.at(-.03, 0, .1, () => A.brick(k, .42, .12, .24)); A.lampGuard(k, .38, .42, .4); k.at(s > 0 ? .1 : 0, .04, .06, () => A.lamp(k, .11, { foot: .06, cover: false })) })
    k.at(.51 * M, .8 * M, 1.955 * M, () => { A.brick(k, .13, .3, .1); k.at(0, -.06, .06, () => A.shackle(k, { w: .2, l: .3, r: .04 }), [-1.4, 0, 0]) })
  })
  k.at(.53 * M, 1.29 * M, 1.64 * M, () => siren(k))
  A.on(k, m([0, 1.215, 1.7]), NL, () => A.brick(k, .84 * M, .09, .07, { foot: true })); k.mirror(() => A.on(k, m([.6, 1.13, 1.78]), NL, () => A.brick(k, .42 * M, .09, .07, { foot: true }))); A.on(k, m([0, .985, 1.915]), NL, () => { A.brick(k, 1.36 * M, .05, .14, { foot: true }); k.one(() => { for (let i = 0; i < 11; i++) k.at((i - 5) * .2, .05, 0, () => k.lathe([[.042, 0], [0, .05]], { n: 5 })) }) })
  // the engine deck: plates in three parts, two small and two large caps, the long screen at its rear edge, screens in the step behind the turret, bent rails
  roof(0, -1.33, () => { k.plate(rect(1.36 * M, .56 * M, .04), .035, { b: .015 }); k.one(() => { for (const x of [-.98, 0, .98]) k.at(x, .05, .2, () => A.brick(k, .13, .06, .13)) }); for (const x of [-.75, .75]) k.at(x, .035, 0, () => A.handle(k, .26), [0, PI / 2, 0]) }); roof(0, -1.735, () => A.louvre(k, 1.36 * M, .17 * M, { kind: 'mesh', n: 4, cross: 15, rim: .035 }))
  k.mirror(() => {
    roof(.36, -1.53, () => { k.lathe([[.17, 0], [.16, .05], [.1, .09], [0, .11]], { n: 12, hi: [0], soft: true }); k.at(0, .04, -.17, () => A.brick(k, .13, .07, .1)); k.at(0, .04, .17, () => A.brick(k, .1, .06, .08)) }); roof(.92, -1.58, () => { k.lathe([[.24, 0], [.23, .06], [.15, .11], [0, .14]], { n: 14, hi: [0], soft: true }); k.at(-.18, .05, .1, () => A.brick(k, .16, .08, .14)) })
    k.at(.45 * M, (ROOF + .055) * M, -.95 * M, () => A.louvre(k, .62 * M, .2 * M, { kind: 'mesh', n: 3, cross: 7, rim: .04 }), [Math.atan(.5), 0, 0]); roof(.85, -1.14, () => A.handle(k, .4, .1), [0, -.45, 0])
    k.tube(m([[.03, 1.79, -1.06], [.03, 1.86, -1.06], [.72, 1.86, -1.06], [.72, 1.79, -1.06]]), .025, { n: 5, step: 1 }); k.at(.97 * M, 1.785 * M, -1.86 * M, () => A.liftEye(k, .13), [-.4, PI / 2, 0])
    // the back: tail lamps under their hoods, small handles, the flaps over the tracks, shackles
    back8(k, .68, .4, () => tailLamp(k)); k.one(() => { for (const [x, t] of [[.16, .12], [.42, .2], [.2, .86], [.5, .9]]) back8(k, x, t, () => A.handle(k, .13, .05)) }); low8(k, .55, 1.28, () => A.brick(k, .24, .08, .1, { foot: true })); low8(k, .3, 1.36, () => A.handle(k, .14, .05))
    k.at(.47 * M, .58 * M, -1.83 * M, () => A.on(k, [0, 0, 0], [0, -.2, -1], () => { A.brick(k, .2, .16, .16, { foot: true }); k.at(0, .1, 0, () => A.shackle(k, { w: .2, l: .3, r: .045 })) }))
  })
  back8(k, .02, .6, () => A.tool(k, 'shovel', .76), [1, 0, 0]); back8(k, -.27, .3, () => A.tool(k, 'axe', .76), [1, 0, 0])
  // four doors to the engines below, the pipe, the hook for the trailer with its plate and bolts
  k.at(0, 1.03 * M, -1.85 * M, () => A.on(k, [0, 0, 0], [0, 0, -1], () => { k.plate(rect(1.36 * M, .34 * M), .04, { b: .01 }); k.one(() => { for (const x of [-.34, 0, .34]) k.at(x * M, .045, 0, () => A.brick(k, .025, .02, .34 * M, { m: 'ink' })); for (const x of [-.62, -.26, .26, .62]) for (const z of [-.11, .11]) k.at(x * M, .05, z * M, () => A.brick(k, .15, .06, .1)) }) }))
  k.at(0, .7 * M, -1.85 * M, () => A.on(k, [0, 0, 0], [0, 0, -1], () => { k.plate(rect(.4, .32, .04), .05, { b: .02 }); k.lathe([[.15, .04], [.13, .16], [.08, .22]], { n: 11 }); k.at(0, .24, .01, () => { k.box(.13, .24, .18, { b: .03 }); k.at(0, .1, -.1, () => k.lathe([[.1, -.05], [.1, .05]], { axis: 'x', n: 10, m: 'metal' })) }); k.one(() => { for (const x of [-.15, .15]) for (const z of [-.11, .11]) k.at(x, .05, z, () => k.lathe([[.03, 0], [0, .04]], { n: 5 })) }) }))
  k.at(-.3 * M, .82 * M, -1.88 * M, () => { k.lathe([[.07, -.1], [.07, .1]], { axis: 'z', n: 9, m: 'frame' }); k.lathe([[0, -.09], [.07, -.095]], { axis: 'z', n: 8, m: 'ink' }) })
  // the cable from the left shackle up over the front and along the roof
  A.cable(k, m([[.51, .87, 2.05], [.55, 1.02, 1.99], [.66, 1.26, 1.78], [.8, 1.48, 1.5], [.92, 1.7, 1.26], [.99, 1.735, 1.02], [1.05, 1.725, .5], [1.05, 1.725, -.6]]), { r: .032, step: 2 })
}
/** The turret of the M8 seen from above, half widths of its walls [z, on the hull, at the rim] in metres; z = 0 is the middle of the tracks. */
const W8 = [[.7, .72, .56], [.36, .81, .575], [.31, .815, .58], [.05, .84, .6], [-.2, .83, .598], [-.55, .78, .56], [-.93, .71, .47]], RIM = .58, Z8 = .15
/** On a side wall of it: s = 1 left, -1 right; z (from the middle of its ring) and h in metres. */
export function m8Wall(k, s, z, h, fn, up) { z += Z8; let i = 0; while (i < 5 && W8[i + 1][0] > z) i++; const [a, b] = [W8[i], W8[i + 1]], t = (a[0] - z) / (a[0] - b[0]), lo = lerp(a[1], b[1], t), hi = lerp(a[2], b[2], t), turn = (lerp(b[1], b[2], h / RIM) - lerp(a[1], a[2], h / RIM)) / (a[0] - b[0]); A.on(k, m([s * lerp(lo, hi, h / RIM), h, z - Z8]), [s, (lo - hi) / RIM, turn], fn, up) }
/** Open walls that lean in; the front casting bulges out in two cheeks beside the gun, the back hangs out over the deck and has a roof of its own round the ring for the machine gun. */
export function m8Turret(k) {
  k.lathe(m([[.7, -.02], [.7, .06]]), { n: 28, m: 'frame' })
  const row = (h, F, far, up = 0) => { const q = h / RIM, y = Math.min(h, RIM), P = [[0, F], [lerp(.5, .46, q), F], [lerp(.61, .53, q), F - .05], ...W8.slice(0, 5).map(([z, a, b]) => [lerp(a, b, q), z < .69 ? z : Math.min(z, F - .16)]), ...(far ? [[lerp(.78, .56, q), -.55], [lerp(.71, .47, q), -.93], [0, -.93]] : [[lerp(.79, .57, q), -.42], [.68, -.49], [0, -.49]])], H = P.map(([x, z], i) => [x, y + (i < 5 ? up : 0), z - Z8]); return [...H, ...H.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])].map(m) }
  castWall(k, [row(.04, .88), row(.19, .975), row(.195, .98, true), row(.31, 1.03, true), row(.43, 1.0, true), row(.52, .9, true), row(RIM, .74, true, .05)], { sharp: [0, 9, 10, 11], belts: [1, 2], th: .065 })
  // the plate over the gun, the roof at the back, the ring
  A.shell(k, [.6, .632].map(y => A.slice(m([[0, .73 - Z8], [.46, .73 - Z8], [.51, .7 - Z8], [.52, .64 - Z8], [0, .64 - Z8]]), y * M)), { b: .015 })
  const e = m([[-.553, -.27], [-.545, -.5], [-.46, -.92], [.46, -.92], [.545, -.5], [.553, -.27]]), hole = Array.from({ length: 13 }, (_, i) => { const t = .6 - i / 12 * (PI + 1.2); return m([-.11 + Math.cos(t) * .34, -.47 + Math.sin(t) * .34]) })
  k.at(0, .555 * M, -Z8 * M, () => k.plate([...e, ...hole], .05, { b: 0 }))
  k.at(-.11 * M, .585 * M, (-.47 - Z8) * M, () => A.gunRing(k, .36 * M))
}
/** What hangs on it: bars for the tracks in three racks on each side, eyes, hooks for the cover, the basket behind with a thick roll, the aerial, the heavy machine gun on the ring. */
export function m8Fittings(k) {
  k.mirror(() => {
    for (const [z, h, n] of [[.33, .32, 6], [-.18, .32, 6], [-.65, .37, 4]]) m8Wall(k, 1, z - Z8, h, () => k.at(0, 0, 0, () => grousers(k, n, .56), [0, PI / 2, 0]))
    m8Wall(k, 1, .58 - Z8, .42, () => k.at(0, 0, 0, () => A.liftEye(k, .1), [0, PI / 2, 0])); m8Wall(k, 1, -.86 - Z8, .46, () => k.at(0, 0, 0, () => A.liftEye(k, .09), [0, PI / 2, 0]))
    k.one(() => { for (const z of [.5, .22, .02, -.18, -.4, -.62, -.84]) m8Wall(k, 1, z - Z8, .535, () => A.brick(k, .09, .05, .05, { foot: true })) })
    A.on(k, m([.605, .33, .885 - Z8]), [.93, .22, .28], () => { k.lathe([[.115, -.03], [.115, .015], [.1, .025], [0, .025]], { n: 15, hi: [1] }) })
  })
  A.on(k, m([0, .32, -.935 - Z8]), [0, .02, -1], () => { k.mirror(() => k.at(.37 * M, 0, 0, () => A.brick(k, .06, .3, .34, { foot: true }))); k.at(0, .015, -.2, () => A.brick(k, .78 * M, .3, .04, { foot: true }))
    // a thick rolled sheet as on this vehicle: wider than the basket, its left end looks out beside the wall
    k.at(.2 * M, .02, 0, () => A.bedroll(k, 1.0 * M, .28)) })
  k.at(.33 * M, .6 * M, (-.82 - Z8) * M, () => mastBase(k))
  k.at((-.11 - .16) * M, .585 * M + .1, (-.47 - Z8 + .3) * M, () => { A.brick(k, .26, .08, .24); A.browning(k, { h: .4 }) }, [0, -.42, 0])
}
/** Seen from above: the floor of ribbed plates, a seat on each side of the gun, a long chest on the left wall, a telephone and boxes of rations on the right, the wheel to turn it. */
export function m8Inside(k) {
  k.at(0, .02, 0, () => k.plate(oval(.68 * M, .68 * M, 24), .03, { m: 'frame', b: 0 })); k.lathe(m([[.6, .02], [.6, .07], [.68, .07]]), { n: 26, m: 'metal' }); k.at(.05 * M, .055, -.22 * M, () => k.one(() => { k.plate(rect(.7 * M, .5 * M), .015, { m: 'panel', b: 0 }); for (const z of [-.25, 0, .25]) k.at(0, .03, z, () => A.brick(k, .68 * M, .012, .03, { m: 'metal' })) }))
  for (const [s, z] of [[1, .28], [-1, .36]]) k.at(s * .4 * M, .05, z * M, () => { k.rod(.045, .4, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .4, 0, () => k.lathe([[.17, 0], [.21, .03], [.18, .09], [0, .1]], { n: 12, m: 'trim' })) })
  k.at(.54 * M, .3, -.1 * M, () => { k.box(.26, .44, .7, { b: .02 }); for (const z of [-.2, .2]) k.at(-.14, .1, z, () => A.brick(k, .03, .1, .07, { m: 'metal' })) })
  k.at(-.53 * M, .06, -.08 * M, () => { for (const [z, h] of [[-.2, .3], [.13, .2]]) k.at(0, h, z, () => { k.box(.3, h * 2, .29, { m: 'trim', b: .015 }); k.at(0, h + .005, 0, () => A.brick(k, .04, .01, .29, { m: 'frame' })) }); k.at(.02, .5, .42, () => { k.box(.2, .3, .16, { b: .02 }); k.at(0, .19, 0, () => k.rod(.035, .26, { m: 'ink', n: 6 })) }) })
  k.at(-.5 * M, .52, .5 * M, () => { k.lathe([[.12, -.025], [.17, -.025], [.17, .025], [.12, .025], [.12, -.025]], { axis: 'z', n: 12, m: 'metal' }); k.rod(.035, .26, { m: 'metal', n: 6 }) })
}
/** The shield of the howitzer: one casting as wide as the front, its upper lip turned up, drawn out in the middle to a cone round the barrel; an eye on the lip, the mouth of the sight on the right. star: how large the circle with the star on it is. Its frame: the pivot, .31 above the hull. */
export function m8Shield(k, { star = .33 * M } = {}) {
  const P = m([[-.06, .19], [-.02, .245], [.05, .262], [.13, .22], [.19, .15], [.235, .08], [.25, .01], [.24, -.06], [.19, -.13], [.1, -.185], [.02, -.225], [-.04, -.18], [.04, 0]]); const q = (x, a, b) => P.map(([z, y]) => [x * M, y * a, z > 0 ? z * b : z])
  const half = [[.495, .93, .68], [.48, .98, .76], [.42, 1, .84], [.32, 1, .93], [.22, 1, 1], [.1, 1, 1.05]]
  skin(k, [...half, ...[...half].reverse().map(([x, a, b]) => [-x, a, b])].map(v => q(...v)), { soft: true })
  k.lathe(m([[.15, .15], [.13, .215], [.116, .28], [.106, .35]]), { axis: 'z', n: 18, soft: true })
  k.at(0, .25 * M, .015 * M, () => A.liftEye(k, .08), [0, 0, 0]); A.on(k, m([-.385, .05, .208]), [-.2, .22, .95], () => { k.lathe([[.085, -.03], [.075, .012], [.05, .016]], { n: 11 }); k.lathe([[.05, .014], [0, .014]], { n: 10, m: 'ink' }) })
  // the star in its circle, painted on the slope above the gun: only its lower half fits under the lip
  if (star) k.one(() => {
    const zy = v => { let i = 2, l; while (v > (l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])) && i < 6) { v -= l; i++ } const [a, b] = [P[i], P[i + 1]], n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; return [lerp(a[0], b[0], v / l) , lerp(a[1], b[1], v / l), n] }
    const bulge = x => { x = Math.abs(x / M); let i = 0; while (i < 4 && half[i + 1][0] > x) i++; const [a, b] = [half[i], half[i + 1]]; return x < .1 ? 1.05 : lerp(a[2], b[2], (a[0] - x) / (a[0] - b[0])) }
    const at = ([x, v]) => { const [z, y, n] = zy(Math.max(0, v) + .05 * M); return [x, y + .012, z * bulge(x) + .014] }, up = -star * .4
    A.begin(k, 'accent'); const quad = (a, b, c, d) => k.quad(at(a), at(b), at(c), at(d), [0, .6, .8]), n = 24
    for (let i = 0; i < n; i++) { const p = (j, R) => { const t = lerp(-1.2, 1.2, j / n); return [Math.sin(t) * R, up + Math.cos(t) * R] }; quad(p(i, star), p(i + 1, star), p(i + 1, star * .78), p(i, star * .78)) }
    // the two lower points of the star, from the lip down
    for (const s of [1, -1]) { const tip = [s * star * .4, up + star * .74], a = [s * star * .22, 0], b = [0, up + star * .44], q = [[lerp(0, a[0], 0), 0], a, tip, b]; for (let i = 0; i < 6; i++) { const e = (u, w) => [lerp(lerp(b[0], tip[0], u), lerp(a[0], tip[0], u), w), lerp(lerp(b[1], tip[1], u), lerp(a[1], tip[1], u), w)]; const u = i / 6, v = (i + 1) / 6; s > 0 ? quad(e(u, 0), e(v, 0), e(v, 1), e(u, 1)) : quad(e(u, 1), e(v, 1), e(v, 0), e(u, 0)) } }
  })
}
/** The 75 mm howitzer in its flash tube: a thin barrel deep inside a wide short tube; behind it the breech between two bent guards and its two cylinders. tip: the end of the tube before the pivot. */
export function howitzer75(k, { star, tip = .6 * M } = {}) {
  m8Shield(k, { star })
  k.lathe([[.105 * M, .34 * M], [.103 * M, .455 * M], [.097 * M, .46 * M], [.097 * M, tip], [.087 * M, tip], [.087 * M, .4 * M]], { axis: 'z', n: 20, hi: [1, 3] }); k.lathe([[0, .4 * M], [.087 * M, .4 * M]], { axis: 'z', n: 14, m: 'ink' })
  k.mirror(() => { k.at(.17 * M, .02, -.3 * M, () => k.rod(.105, .34 * M, { n: 10 })); for (const y of [.1, -.07]) k.tube(m([[.2, y, -.12], [.24, y, -.2], [.24, y, -.62], [.13, y, -.86], [0, y, -.91]]), .03, { n: 5, step: 2 }); k.at(.25 * M, .02 * M, -.38 * M, () => A.brick(k, .03, .3, .5)) })
  k.moving('recoil', [0, 0, .7], () => {
    k.at(0, 0, -.56 * M, () => { k.box(.4, .44, .36, { b: .05 }); k.at(0, 0, -.19, () => k.lathe([[0, -.01], [.1, -.01], [.1, .03]], { axis: 'z', n: 11, m: 'ink' })); k.at(.16, .1, -.2, () => A.brick(k, .05, .06, .2, { m: 'metal' })) }); k.rod(.13, .5 * M, { n: 12 }); k.lathe([[.13, -.5 * M], [.13, .1 * M]], { axis: 'z', n: 12, m: 'metal' })
    const e = tip - .1; k.lathe([[.1, .3 * M], [.1, e - .02], [.09, e], [.066, e], [.066, e - .3]], { axis: 'z', n: 16, hi: [1] }); k.lathe([[0, e - .2], [.066, e - .2]], { axis: 'z', n: 11, m: 'ink' })
  })
  return { mouth: [[0, 0, tip]] }
}
// M8, 26 July 1944, Headquarters of a battalion of the 33rd Armored Regiment, 3rd Armored Division, near Marigny in Normandy: the hull of an M5 with two large doors in the front plate, the left one raised; on it a turret as wide as the hull, open on top, bars for the tracks in racks on its sides; a very short wide tube in a bulging shield with a star cut by its edge; the machine gun on a ring at the back.
models['us-stuart-m8-hmc'] = { family: 'us-stuart', real: true, paint: OLIVE, build(rig, u) {
  stuartGear(rig)
  rig.add('body', null, k => {
    const on = m5Hull(k, { tail: [-1.86, -2.18, 1.42] }); m8Deck(k)
    // unit and place in the column on the nose, the class for bridges on the left mudguard, the bars of the battalion on the right one
    A.on(k, m([-.4, 1.076, 1.82]), NL, () => k.at(0, .012, 0, () => letters(k, '3^-33^', .17, on)))
    A.on(k, m([.42, 1.076, 1.82]), NL, () => k.at(0, .012, 0, () => letters(k, 'R-18', .17, on)))
    A.on(k, m([.88, 1.2, 1.82]), [0, .97, .24], () => k.at(0, .03, 0, () => bridgeClass(k, '15', .16)), [0, 0, -1]); A.on(k, m([-.86, 1.16, 1.97]), [0, .94, .34], () => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .03, (i - 1.5) * .075, () => A.brick(k, .26, .006, .042, { m: 'accent', low: false })) }))
    // below them two bars of darker paint over the old signs
    for (const [x, w, h] of [[-.45, .46, .11], [.45, .36, .085]]) A.on(k, m([x, .99, 1.92]), NL, () => k.at(0, .052, 0, () => k.plate(A.oblong(w * M, h * M * .7, .03), .006, { m: 'frame', b: 0 })))
    // a rolled tent on the left mudguard, a kit bag on the right one and a smaller one over the lamp
    k.at(.93 * M, 1.235 * M, 1.42 * M, () => A.bedroll(k, .8, .19), [0, PI / 2, 0]); k.at(-.92 * M, 1.235 * M, 1.42 * M, () => { k.at(0, .24, 0, () => { k.lathe([[0, -.4], [.18, -.36], [.25, -.2], [.27, .06], [.23, .25], [.09, .35], [.15, .46], [0, .44]], { axis: 'z', n: 12, m: 'frame', soft: true }); k.lathe([[.1, .32], [.1, .37]], { axis: 'z', n: 10, m: 'trim' }) }) }, [.12, .25, 0]); k.at(-.5 * M, 1.42 * M, 1.67 * M, () => k.lathe([[0, -.2], [.08, -.17], [.11, -.02], [.06, .1], [.09, .17], [0, .16]], { axis: 'y', n: 9, m: 'frame', soft: true }), [.1, 0, .5])
  })
  const tur = rig.node(null, m([0, ROOF, Z8])), g = rig.node(tur, m([0, .31, .89 - Z8]))
  rig.add('turret', tur, k => { m8Turret(k); m8Inside(k); m8Fittings(k) })
  rig.main = rig.add('main', g, k => howitzer75(k, { star: u.army === 'us' ? undefined : 0 }))
  return { tur }
} }
/** Thin painted letters and figures for the front of the M8 (^ is the triangle of an armoured unit), h high, read from outside. on: the plate below. */
const STROKES = { R: '00-04-24-22-02 12-20', '^': '00-14-20-00', '-': '02-22', 1: '10-14', 3: '04-24-20-00 12-22', 8: '00-04-24-20-00 02-22' }
const letters = (k, text, h, on) => painted(k, on, () => k.one(() => { const u = h / 4; [...text].forEach((c, i) => { for (const line of STROKES[c].split(' ')) { const P = line.split('-').map(q => [((text.length - 1) / 2 - i) * 3 * u + (1 - q[0]) * u, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = [b[0] - a[0], b[1] - a[1]]; k.at((a[0] + b[0]) / 2, .003, (a[1] + b[1]) / 2, () => A.brick(k, h * .17, .003, Math.hypot(...d) + h * .15, { m: 'accent', low: false }), [0, Math.atan2(...d), 0]) } } }) }))

// ================================================================ the M3 of 1941 and 1942: sizes in metres, turned into units by met()
/** Draws fn in metres; uni draws a part from the shared kit, which is in units, at a place in metres. */
const met = (k, fn) => k.at(0, 0, 0, fn, [0, 0, 0], M), uni = (k, x, y, z, fn, rot) => k.at(x, y, z, fn, rot, 1 / M)
/** A flat face with any number of corners; out: the way it looks. */
const face = (k, P, out) => { const [a, b, c] = P, u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], Q = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? [...P].reverse() : P; for (let i = 1; i + 1 < Q.length; i++) k.tri(Q[0], Q[i], Q[i + 1]) }
/** A bent bar or handle through points. */
const bent = (k, P, r = .011, m = 'main') => k.tube(P, r, { n: 5, step: 1, m })
/** n rivets in a row from a to b on a plate that looks along d. */
const rivets = (k, a, b, n, d, r = .016) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; A.on(k, a.map((v, j) => lerp(v, b[j], t)), d, () => k.lathe([[r, 0], [0, r * .9]], { n: 5 })) } }
/** Flat paint on a plate in the piece `on`: faces of corners in metres, each with the way it looks. */
const paint = (k, on, m, F) => painted(k, on, () => k.one(() => { A.begin(k, m); for (const [P, d] of F) { const l = Math.hypot(...d); face(k, P.map(p => p.map((v, i) => v + d[i] / l * .004)), d) } }))

// the hull: roof, half width of the ledges and of the middle, where the ledges begin, meet the middle and end
const RY = 1.656, SX = 1.118, CX = .736, SF = .37, SC = .51, SB = -1.17, WN = [0, .293, .956], GN = [0, .9255, .3787], BN = [0, .885, -.466]
/** On the sloping front plate (x across, z along), on the upright plate before the drivers (y up), on the slope behind the deck: in metres. */
export const m3Glacis = (k, x, z, fn, up) => A.on(k, [x, .83 + (1.967 - z) * .4092, z], GN, fn, up), m3Screen = (k, x, y, fn, up) => A.on(k, [x, y, .71 + (RY - y) * .306], WN, fn, up), m3Slope = (k, x, z, fn, up) => A.on(k, [x, RY + (z + 1.9) * .526, z], BN, fn, up)
/** The high riveted hull without what sits on it: a narrow middle with a ledge over each track, an upright plate before the drivers, a long flat slope to the cast nose, a tail that hangs over the plate below it. Returns the id of its plates. */
export function m3Hull(k) {
  A.begin(k); const id = k.piece, Y = RY, again = () => { A.begin(k); k.piece = id }, z1 = .83
  for (const [a, b] of [[.71, SC], [SC, SB], [SB, -1.9]]) face(k, [[CX, Y, a], [CX, Y, b], [-CX, Y, b], [-CX, Y, a]], [0, 1, 0])
  face(k, [[CX, Y, .71], [-CX, Y, .71], [-CX, 1.262, z1], [CX, 1.262, z1]], [0, 0, 1])
  face(k, [[CX, Y, -1.9], [CX, 1.465, -2.263], [-CX, 1.465, -2.263], [-CX, Y, -1.9]], [0, 1, -1]); face(k, [[CX, 1.465, -2.263], [CX, 1.13, -2.263], [-CX, 1.13, -2.263], [-CX, 1.465, -2.263]], [0, 0, -1]); face(k, [[CX, 1.13, -2.263], [CX, 1.25, -1.87], [-CX, 1.25, -1.87], [-CX, 1.13, -2.263]], [0, -1, 0])
  k.mirror(() => {
    again(); face(k, [[CX, Y, .71], [CX, 1.262, z1], [CX, 1.255, SC], [CX, Y, SC]], [1, 0, 0]); face(k, [[CX, Y, SC], [SX, Y, SF], [SX, Y, SB], [CX, Y, SB]], [0, 1, 0]); face(k, [[SX, Y, SF], [SX, 1.215, SF], [SX, 1.215, SB], [SX, Y, SB]], [1, 0, 0]); face(k, [[CX, Y, SC], [CX, 1.215, SC], [SX, 1.215, SF], [SX, Y, SF]], [.34, 0, 1]); face(k, [[SX, Y, SB], [SX, 1.215, SB], [CX, 1.215, SB], [CX, Y, SB]], [0, 0, -1]); face(k, [[CX, 1.215, SC], [SX, 1.215, SF], [SX, 1.215, SB], [CX, 1.215, SB]], [0, -1, 0])
    face(k, [[CX, Y, -1.9], [CX, Y, SB], [CX, 1.215, SB], [CX, 1.25, -1.87], [CX, 1.13, -2.263], [CX, 1.465, -2.263]], [1, 0, 0])
  })
  // the sloping plate with the casting of the nose, the round covers over the final drives, the lower hull with its plate at the back
  A.prism(k, [[z1 - .02, 1.3], [1.967, .83], [1.985, .75], [1.955, .62], [1.87, .51], [1.74, .435], [1.589, .408], [z1 - .02, .43]], { w: 1.49, b: .006 }); A.prism(k, [[-1.875, 1.27], [-1.6, .442], [1.3, .43], [1.3, 1.1], [.9, 1.27]], { w: 1.38, b: .006 })
  k.mirror(() => k.at(.735, .7, 1.7, () => X(k, [[.25, -.06], [.25, .0], [.21, .04], [.12, .065], [0, .07]], { n: 20, soft: true })))
  return id
}
/** The rivets along all its plates, counted on photographs: 16 along the top of a ledge, 17 along its foot, 4 down each end, 10 on its front. */
export function m3Rivets(k) {
  k.one(() => {
    k.mirror(() => {
      const s = [1, 0, 0], f = [.344, 0, .939], n = z => [CX + (SC - z) / (SC - SF) * (SX - CX), z]
      rivets(k, [SX, 1.615, .33], [SX, 1.615, -1.13], 16, s); rivets(k, [SX, 1.258, .33], [SX, 1.25, -1.13], 17, s); rivets(k, [SX, 1.52, .33], [SX, 1.35, .33], 3, s); rivets(k, [SX, 1.52, -1.13], [SX, 1.35, -1.13], 3, s)
      for (const z of [.49, .395]) { const [x, q] = n(z); rivets(k, [x, 1.61, q], [x, 1.3, q], 4, f) } for (const y of [1.61, 1.28]) { const [x, q] = n(.443); rivets(k, [x - .045, y, q + .0165], [x + .045, y, q - .0165], 2, f) }
      for (const z of [.68, .56]) rivets(k, [CX, 1.6, z + (z > .6 ? .0 : 0)], [CX, 1.34, z + (z > .6 ? .07 : 0)], 3, s)
      // the side of the tail, and its edges
      rivets(k, [CX, 1.61, -1.46], [CX, 1.61, -1.88], 6, s); rivets(k, [CX, 1.575, -1.98], [CX, 1.46, -2.2], 4, s); rivets(k, [CX, 1.3, -1.46], [CX, 1.29, -1.8], 5, s); rivets(k, [CX, 1.25, -1.98], [CX, 1.19, -2.2], 4, s); rivets(k, [CX, 1.4, -2.23], [CX, 1.2, -2.23], 3, s)
      rivets(k, [CX - .035, 1.47 - .04, -2.263], [CX - .035, 1.17, -2.263], 4, [0, 0, -1]); rivets(k, [1.08, RY, .3], [1.08, RY, -1.12], 11, [0, 1, 0], .013); rivets(k, [1.03, RY, -1.135], [.78, RY, -1.135], 4, [0, 1, 0], .013); rivets(k, [.7, RY, -1.22], [.7, RY, -1.86], 6, [0, 1, 0], .013)
    })
    rivets(k, [-.62, 1.425, -2.263], [.62, 1.425, -2.263], 13, [0, 0, -1]); rivets(k, [-.62, 1.165, -2.263], [.62, 1.165, -2.263], 13, [0, 0, -1]); rivets(k, [-.66, RY + -.025 * .526, -1.925], [.66, RY - .025 * .526, -1.925], 12, BN, .014); rivets(k, [-.66, 1.49, -2.216], [.66, 1.49, -2.216], 14, BN, .014)
    rivets(k, [-.68, .847, 1.925], [.68, .847, 1.925], 17, GN, .012); rivets(k, [-.66, .52, -1.63], [.66, .52, -1.63], 13, [0, .315, -.949], .013)
  })
}
/** The two doors before the drivers. open: they stand forward on a rod each, and one looks into the dark; else each with the hood of its sight and a slit below. */
export function m3Doors(k, { open = false } = {}) {
  k.mirror(() => {
    if (open) {
      m3Screen(k, .345, 1.465, () => { k.at(0, .004, 0, () => A.brick(k, .6, .006, .32, { m: 'ink' })); k.one(() => { for (const x of [-.29, 0, .29]) k.at(x, .014, 0, () => A.brick(k, x ? .025 : .012, .024, .34)); for (const z of [-.165, .165]) k.at(0, .014, z, () => A.brick(k, .6, .024, .02)) }) })
      k.at(.345, RY - .01, .735, () => { k.at(0, .005, .175, () => A.brick(k, .61, .022, .34)); k.one(() => { for (const x of [-.2, .2]) k.at(x, -.02, .07, () => A.brick(k, .07, .03, .14)); k.at(-.03, -.022, .19, () => A.brick(k, .24, .03, .1)) }); k.at(-.02, .016, .27, () => bent(k, [[-.07, 0, 0], [-.06, .035, 0], [.06, .035, 0], [.07, 0, 0]])) }, [.06, 0, 0])
      bent(k, [[.56, RY - .035, 1.03], [.56, 1.2, 1.04]], .009, 'frame')
    } else m3Screen(k, .33, 1.47, () => {
      k.plate(rect(.57, .33), .022, { b: .006 }); k.at(.11, .022, .06, () => { k.plate(A.oblong(.22, .1, .03), .045, { b: .012 }); k.at(0, .0, -.056, () => A.brick(k, .2, .05, .012, { m: 'ink', foot: true })) }); k.at(-.03, .022, -.03, () => k.plate(rect(.2, .085), .02, { b: .005 })); k.at(.06, .024, -.115, () => A.brick(k, .12, .008, .014, { m: 'ink' }))
      k.one(() => { for (const x of [-.21, .2]) { k.at(x, .035, .17, () => X(k, [[0, -.055], [.018, -.055], [.018, .055], [0, .055]], { n: 7 })); k.at(x, .024, .12, () => A.brick(k, .05, .014, .1)) } })
    })
    A.on(k, [CX, 1.47, .625], [1, 0, 0], () => k.at(0, .002, 0, () => A.brick(k, .1, .006, .014, { m: 'ink' })))
  })
  k.one(() => { for (const y of [1.34, 1.42, 1.5, 1.58]) m3Screen(k, 0, y, () => k.lathe([[.013, 0], [0, .012]], { n: 5 })) })
}
/** What is on the front: the bar across the plate, its seam with a handle, the machine gun of the man on the right in a housing like a pot, the siren beside it, lugs and the folding step on the nose, the sights of the guns in the ledges. gun: false leaves the housing empty, with a dark hole. */
export function m3Nose(k, { gun = true } = {}) {
  m3Glacis(k, .2, 1.655, () => { A.brick(k, 1.02, .012, .07, { foot: true }); k.at(0, .03, .015, () => A.brick(k, 1.02, .05, .012)) }, [0, 0, 1])
  m3Glacis(k, .2, 1.24, () => { A.brick(k, 1.04, .012, .06, { foot: true }); k.at(.03, .0, -.07, () => { A.brick(k, .03, .03, .12, { foot: true }) }); k.at(.03, .01, -.02, () => bent(k, [[-.05, 0, 0], [-.05, .09, .01], [.05, .09, .01], [.05, 0, 0]], .009), [0, PI / 2, 0]); k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .12, .012, 0, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) }, [0, 0, 1])
  // the seam of the plate over the gears, and the plate the machine gun stands on
  m3Glacis(k, .2, 1.03, () => k.at(0, .004, 0, () => A.brick(k, .005, .008, .36, { m: 'ink' })), [0, 0, 1]); k.at(-.42, 1.165, 1.26, () => {
    k.loft([{ y: -.11, p: A.oblong(.34, .42, .12, 4) }, { y: .0, p: A.oblong(.3, .36, .12, 4) }, { y: .05, p: A.oblong(.22, .26, .09, 4) }]); k.at(0, .0, 0, () => { k.lathe([[.1, -.06], [.125, .06], [.125, .17], [.11, .2], [.085, .205]], { axis: 'z', n: 18, hi: [2], soft: true }); if (gun) { k.lathe([[.085, .18], [.075, .22], [.04, .25], [.03, .255]], { axis: 'z', n: 14, soft: true, m: 'frame' }); k.lathe([[.019, .22], [.019, .5], [.012, .5], [0, .47]], { axis: 'z', n: 8, m: 'frame' }) } else { k.lathe([[.085, .205], [.078, .215], [.066, .212], [.062, .19]], { axis: 'z', n: 16, hi: [1] }); k.lathe([[.064, .2], [0, .198]], { axis: 'z', n: 14, m: 'ink' }) } })
  })
  k.at(-.64, 1.02, 1.5, () => { A.brick(k, .05, .12, .05); uni(k, 0, .05, 0, () => siren(k)) })
  k.mirror(() => {
    A.on(k, [.42, .6, 1.945], [0, -.3, .95], () => { k.at(0, .03, .0, () => A.brick(k, .035, .1, .1)); k.at(0, .055, -.0, () => X(k, [[.035, -.03], [.045, -.02], [.045, .02], [.035, .03], [.02, .03]], { n: 10 })); A.brick(k, .11, .014, .17, { foot: true }) })
    // the hole for a gun in the front of each ledge, closed from inside
    A.on(k, [.895, 1.47, .452], [.344, 0, .939], () => { k.lathe([[.06, 0], [.055, .014], [.035, .018], [.035, .004]], { n: 14, hi: [1] }); k.lathe([[.036, .006], [0, .006]], { n: 9, m: 'ink' }) })
  })
  bent(k, [[.1, .8, 1.98], [.1, .8, 2.02], [.1, .6, 2.015], [-.1, .6, 2.015], [-.1, .8, 2.02], [-.1, .8, 1.98]], .012)
}
/** The covers over the tracks with a rounded lip in front and short curved ones behind, lamps in hoops of flat steel. desert: the ones made in Egypt, with a deep skirt that is cut up to an edge in the middle, and square ends; tone(s, front) is the colour of its halves. */
export function m3Guards(k, { desert = false, lamps = true, tone = () => 'main' } = {}) {
  const top = [[SF + .12, 1.258], [1.0, 1.2], [1.6, 1.15], [1.9, 1.122]], tail = [[SB, 1.222], [-1.5, 1.205], [-1.71, 1.187]], lay = (L, t = .012) => skin(k, L.map(([z, y, a, b]) => [[a, y, z], [b, y, z], [b, y - t, z], [a, y - t, z]]))
  k.mirror(s => {
    lay([...top.map(([z, y]) => [z, y, .738, SX]), ...(desert ? [[2.0, 1.09, .738, SX], [2.15, .93, .738, SX], [2.16, .85, .738, SX]] : [[2.02, 1.09, .738, SX], [2.11, 1.0, .74, 1.1], [2.155, .92, .745, 1.05], [2.17, .865, .76, .97]])])
    lay([...tail.map(([z, y]) => [z, y, .738, SX - .02]), ...(desert ? [[-1.8, 1.16, .738, SX], [-2.1, .97, .738, SX], [-2.12, .8, .738, SX]] : [[-1.88, 1.125, .77, 1.09], [-2.03, 1.04, .79, 1.085], [-2.13, .95, .8, 1.08], [-2.2, .865, .81, 1.07]])])
    // the upright plate between the cover and the sloping front, and the edge turned down along the whole side
    A.begin(k); for (const d of [1, -1]) face(k, [[.742 + d * .003, 1.27, .84], ...top.slice(1).map(([z, y]) => [.742 + d * .003, y, z]), [.742 + d * .003, 1.05, 2.03], [.742 + d * .003, .83, 1.96]], [d, 0, 0])
    if (!desert) k.at(SX - .006, 0, 0, () => A.prism(k, [[2.02, 1.095], [1.9, 1.124], [1.6, 1.152], [1.0, 1.202], [SF, 1.26], [-.4, 1.245], [SB, 1.222], [-1.71, 1.187], [-1.71, 1.155], [SB, 1.187], [-.4, 1.21], [SF, 1.222], [1.0, 1.165], [1.6, 1.115], [1.9, 1.088], [2.0, 1.07]], { w: .012, b: 0 }))
    else {
      k.at(SX + .004, 0, 0, () => { A.prism(k, [[2.16, .85], [2.15, .93], [2.0, 1.092], [1.9, 1.124], [1.6, 1.152], [1.0, 1.202], [SF, 1.26], [-.3, 1.247], [-.3, 1.1], [1.95, .87]], { w: .012, b: 0, m: tone(s, true) }); A.prism(k, [[-.3, 1.247], [SB, 1.224], [-1.71, 1.189], [-1.8, 1.162], [-2.1, .972], [-2.12, .8], [-2.02, .8], [-.3, 1.1]], { w: .012, b: 0, m: tone(s, false) }) })
      k.one(() => { for (const [z, y] of [[1.72, 1.02], [.15, 1.17], [-.95, 1.1], [-1.55, 1.02]]) k.at(SX + .014, y, z, () => A.brick(k, .01, .17, .03)); rivets(k, [SX + .01, .9, 1.9], [SX + .01, .9, 2.1], 2, [1, 0, 0], .012) })
    }
    k.at(.93, 1.142, 1.95 - .12, () => A.brick(k, .36, .012, .022)); k.at(.93, 1.187, 1.2, () => A.brick(k, .36, .012, .022))
    if (lamps) k.at(.79, 1.135, 1.72, () => {
      k.at(0, .15, .0, () => { k.lathe([[0, -.09], [.045, -.08], [.072, -.02], [.08, .03], [.08, .045], [.07, .05]], { axis: 'z', n: 14, hi: [3], soft: true }); k.lathe([[.071, .042], [.04, .052], [0, .055]], { axis: 'z', n: 12, m: 'glass', soft: true }) }); k.at(0, .05, 0, () => A.brick(k, .03, .1, .04))
      for (const x of [-.1, .1]) bent(k, [[x, .0, .1], [x * .95, .17, .085], [x * .55, .265, .07], [0, .29, .065]], .011); for (const x of [-.1, .1]) bent(k, [[x * .9, .2, .08], [x * 1.15, -.01, -.12]], .01)
      k.at(.16 * 1, .035, -.06, () => k.lathe([[.02, -.035], [.02, .03], [0, .035]], { n: 7 }))
    })
  })
}
/** The two flags at the top of an aerial that leans back (its foot is the origin, its tip at y = q): a pointed one with a white ring, a tiny one below it. They fly level, to the back. */
const pennants = (k, q) => k.one(() => {
  const at = (d, y, t, drop = 0) => [d, q - y + t * .58 - drop * .81, -t * .81 - drop * .58]
  for (const d of [.002, -.002]) {
    A.begin(k, 'panel'); face(k, [at(d, 0, 0), at(d, .2, 0), at(d, .17, .22, .0), at(d, .1, .38, .03), at(d, .02, .2)], [d, 0, 0]); face(k, [at(d, .33, 0), at(d, .43, 0), at(d, .38, .1, .02)], [d, 0, 0])
    A.begin(k, 'accent'); for (let i = 0; i < 14; i++) { const p = (j, r) => { const a = j / 14 * PI * 2; return at(d * 2.5, .1, .13 + Math.cos(a) * r, Math.sin(a) * r) }; face(k, [p(i, .056), p(i + 1, .056), p(i + 1, .034), p(i, .034)], [d, 0, 0]) }
  }
})
/** The deck over the engine: the hump of the air intake with wire mesh in front, two filler caps, the doors with their handles, a can for the air filter at each corner behind the ledges with its ribbed hose, the foot of the aerial. */
export function m3Deck(k, { aerial = 1.1, load } = {}) {
  A.prism(k, [[-.72, RY - .01], [-.745, 1.675], [-.934, 1.76], [-1.145, 1.67], [-1.15, RY - .01]], { w: .91, b: .008 }); A.on(k, [0, 1.72, -.845], [0, .912, .41], () => { k.at(0, .006, 0, () => A.brick(k, .84, .01, .15, { m: 'ink' })); k.one(() => { for (let i = 0; i < 22; i++) k.at((i - 10.5) * .039, .013, 0, () => A.brick(k, .007, .006, .15)); for (let i = 0; i < 4; i++) k.at(0, .014, (i - 1.5) * .04, () => A.brick(k, .84, .006, .007)) }) })
  // the doors of the engine: a seam down the middle and across, short handles, plates over the bolts
  k.one(() => { k.at(0, RY, -1.53, () => A.brick(k, .006, .006, .7, { m: 'ink' })); k.at(0, RY, -1.19, () => A.brick(k, 1.36, .006, .006, { m: 'ink' })); k.mirror(() => { k.at(.4, RY, -1.53, () => A.brick(k, .005, .005, .68, { m: 'ink' })) }) })
  k.mirror(() => {
    for (const [x, z] of [[.5, -1.3], [.5, -1.74], [.18, -1.74]]) k.at(x, RY, z, () => bent(k, [[-.05, -.005, 0], [-.045, .03, 0], [.045, .03, 0], [.05, -.005, 0]], .009)); k.one(() => { for (const x of [.1, .29, .58]) for (const z of [-1.26, -1.5, -1.82]) k.at(x, RY, z, () => k.lathe([[.013, 0], [0, .012]], { n: 5 })) })
    k.at(.6, RY, -.962, () => { k.lathe([[.085, 0], [.085, .016], [.06, .026], [.05, .05], [.02, .055], [0, .055]], { n: 14, hi: [1] }); k.at(0, .05, 0, () => A.brick(k, .2, .022, .022), [0, .5, 0]) })
    // the filter: a can with a wide lid and three bands
    k.at(1.0, 0, -1.31, () => { k.lathe([[.0, 1.345], [.085, 1.345], [.098, 1.37], [.098, 1.5], [.104, 1.505], [.104, 1.52], [.098, 1.525], [.098, 1.58], [.104, 1.585], [.104, 1.6], [.098, 1.605], [.098, 1.66], [.108, 1.665], [.108, 1.77], [.1, 1.782], [0, 1.785]], { n: 18 }); k.at(-.0, 1.46, .11, () => A.brick(k, .05, .3, .07)) })
    const H = [[.93, 1.715, -1.31], [.84, 1.745, -1.31], [.75, 1.735, -1.3], [.7, 1.69, -1.29], [.69, 1.64, -1.285]]; k.tube(H, .038, { n: 9, step: 2 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(.875 - i * .032, 1.737 + .004 * (i % 3), -1.31, () => X(k, [[.03, -.008], [.046, 0], [.03, .008]], { n: 9 })) })
  })
  // the foot of the aerial leans back on its bracket, right of the hump
  k.at(-.37, RY, -1.2, () => { k.at(0, .035, 0, () => A.brick(k, .15, .07, .2)); k.at(0, .07, 0, () => k.at(0, 0, 0, () => mastBase(k), [-.62, 0, 0], .8 / M)); if (aerial) k.at(0, .07, 0, () => k.at(0, 0, 0, () => { k.lathe([[.007, .24], [.0045, .3 + aerial], [0, .3 + aerial]], { n: 4, m: 'frame' }); if (load === 'uk') pennants(k, .3 + aerial) }, [-.62, 0, 0])) })
}
/** The tail: a bar in clamps and rings on the slope, tail lamps on its sides, the doors of the engine in the plate below with their hinges, the towing hook. shovel: on the upright plate. */
export function m3Back(k, { shovel = true, bar = true } = {}) {
  k.mirror(() => {
    m3Slope(k, .52, -2.0, () => bent(k, [[-.05, 0, 0], [-.045, .045, 0], [.045, .045, 0], [.05, 0, 0]], .01), [1, 0, 0]); m3Slope(k, .6, -2.13, () => A.brick(k, .05, .03, .09, { foot: true }), [1, 0, 0])
    k.at(CX, 1.37, -2.14, () => { k.at(.03, .0, 0, () => A.brick(k, .06, .05, .05)); k.at(.07, .005, -.02, () => { k.lathe([[0, .07], [.035, .06], [.045, .0], [.045, -.05]].reverse(), { axis: 'z', n: 10 }); k.lathe([[0, -.052], [.045, -.05]], { axis: 'z', n: 9, m: 'ink' }) }) })
    k.one(() => { for (const y of [.7, .95, 1.16]) A.on(k, [.47, y, -1.6 - (y - .442) * .332], [0, .315, -.949], () => { k.at(0, .012, 0, () => A.brick(k, .13, .02, .035)); k.at(0, .025, .02, () => X(k, [[0, -.05], [.012, -.05], [.012, .05], [0, .05]], { n: 6 })) }) }); A.on(k, [.1, .86, -1.739], [0, .315, -.949], () => bent(k, [[0, 0, -.05], [0, .04, -.04], [0, .04, .04], [0, 0, .05]], .01))
    A.on(k, [.5, .56, -1.64], [0, .315, -.949], () => { k.at(0, .04, 0, () => A.brick(k, .03, .09, .1)); k.at(0, .06, 0, () => X(k, [[.04, -.025], [.04, .025], [.02, .025]], { n: 9 })) })
  })
  A.on(k, [0, .9, -1.752], [0, .315, -.949], () => k.at(0, .004, 0, () => A.brick(k, .006, .006, .7, { m: 'ink' })))
  A.on(k, [0, .53, -1.63], [0, .315, -.949], () => { k.at(0, .04, .0, () => A.brick(k, .14, .08, .12)); k.tube([[0, .08, .03], [0, .14, .03], [0, .165, -.01], [0, .14, -.05], [0, .1, -.05]], .02, { n: 6, step: 1 }) })
  if (bar) m3Slope(k, .0, -2.07, () => uni(k, 0, 0, 0, () => A.tool(k, 'bar', .9)), [1, 0, 0]); if (shovel) A.on(k, [-.02, 1.3, -2.263], [0, 0, -1], () => uni(k, 0, 0, 0, () => A.tool(k, 'shovel', .86)), [1, 0, 0])
}

// ---------------------------------------------------------------- its turret, in metres above the ground, z from the middle of the hull
const TW = [[.31, .8, .354, .707], [.63, .12, .63, .12], [.63, -.24, .63, -.24], [.28, -.577, .28, -.577]], TL = 1.69, TY = 2.34, TC = 2.56
// the hexagon on top, left of the middle, from its front left corner round the left side
const CU = [[.43, .11], [.61, -.19], [.27, -.577], [-.02, -.577], [-.19, -.24], [-.02, .11]]
/** A place on the wall: s = 1 left, -1 right; f: 0 the plate beside the gun, 1 the side, 2 the one behind it; u along it in metres from its front edge, y up. */
export const m3Wall = (s, f, u, y) => { const e = i => { const [a, b, c, d] = TW[i], t = (y - TL) / .53; return [lerp(a, c, t), lerp(b, d, t)] }, p = e(f), q = e(f + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [s * lerp(p[0], q[0], u / l), y, lerp(p[1], q[1], u / l)] }
const WALLN = [[.905, 0, .426], [1, 0, 0], [.694, 0, -.72]], WALLW = [.692, .36, .486], wallOn = (k, s, f, u, y, fn) => A.on(k, m3Wall(s, f, u, y), [s * WALLN[f][0], WALLN[f][1], WALLN[f][2]], fn)
/** The turret of eight flat plates with the six-sided cupola that is flush with its left and its back: the front plate leans back, the roof falls to it. rivets: the first ones were held together by them. Returns the id of its walls. */
export function m3Turret(k, { riveted = false } = {}) {
  k.lathe([[.63, RY - .005], [.63, RY + .025], [.6, RY + .05]], { n: 28, hi: [1] }); A.begin(k); const id = k.piece, Z = .33, x = .63 - (Z - .12) * .4706, again = () => { A.begin(k); k.piece = id }
  face(k, [[.31, TL, .8], [.354, 2.22, .707], [-.354, 2.22, .707], [-.31, TL, .8]], [0, 0, 1]); face(k, [[.28, TL, -.577], [.28, TY, -.577], [-.28, TY, -.577], [-.28, TL, -.577]], [0, 0, -1])
  face(k, [[.354, 2.22, .707], [x, TY, Z], [-x, TY, Z], [-.354, 2.22, .707]], [0, 1, .3]); face(k, [[x, TY, Z], [.63, TY, .12], [-.63, TY, .12], [-x, TY, Z]], [0, 1, 0]); face(k, [[.63, TY, .12], [.63, TY, -.24], [-.63, TY, -.24], [-.63, TY, .12]], [0, 1, 0]); face(k, [[.63, TY, -.24], [.28, TY, -.577], [-.28, TY, -.577], [-.63, TY, -.24]], [0, 1, 0])
  k.mirror(() => { again(); face(k, [[.63, TL, .12], [.31, TL, .8], [.354, 2.22, .707], [x, TY, Z], [.63, TY, .12]], [1, 0, .5]); face(k, [[.63, TL, .12], [.63, TY, .12], [.63, TY, -.24], [.63, TL, -.24]], [1, 0, 0]); face(k, [[.63, TL, -.24], [.63, TY, -.24], [.28, TY, -.577], [.28, TL, -.577]], [1, 0, -1]); A.begin(k); face(k, [[.31, TL, .8], [.63, TL, .12], [.0, TL, .12], [0, TL, .8]], [0, -1, 0]); face(k, [[0, TL, .12], [.63, TL, .12], [.63, TL, -.24], [.28, TL, -.577], [0, TL, -.577]], [0, -1, 0]) })
  A.begin(k); CU.forEach((a, i) => { const b = CU[(i + 1) % 6]; face(k, [[a[0], TY, a[1]], [a[0], TC, a[1]], [b[0], TC, b[1]], [b[0], TY, b[1]]], [(a[0] + b[0]) / 2 - .19, 0, (a[1] + b[1]) / 2 + .22]) })
  k.one(() => {
    // on the front plate beside the shield, and along the joints
    k.mirror(() => { for (const y of [1.715, 1.775, 2.0, 2.1, 2.175]) { const t = (y - TL) / .53; A.on(k, [.285 + t * .038, y, .8 - t * .093], [0, .17, .985], () => k.lathe([[.015, 0], [0, .014]], { n: 5 })) } if (riveted) for (let i = 0; i < 6; i++) for (const [f, u] of [[0, .03], [0, .65], [1, .03], [1, .32], [2, .03], [2, .455]]) wallOn(k, 1, f, u, 1.73 + i * .11, () => k.lathe([[.014, 0], [0, .013]], { n: 5 })) })
    for (const x of [-.19, .19]) A.on(k, [x, 2.18, .714], [0, .17, .985], () => k.lathe([[.014, 0], [0, .013]], { n: 5 }))
  })
  return id
}
/** The .30 Browning on that mount, in metres: a round jacket full of holes, a deep receiver, the disc of its cradle, its box on the left. It turns about y = z = 0. */
export const gun30 = k => {
  k.at(0, 0, .02, () => A.brick(k, .06, .15, .3, { m: 'frame' })); k.at(0, -.07, .02, () => A.brick(k, .09, .05, .2, { m: 'frame' })); k.at(0, .0, -.17, () => { A.brick(k, .05, .11, .05, { m: 'frame' }); k.at(0, -.05, -.05, () => A.brick(k, .03, .12, .04, { m: 'frame' })) }); k.at(-.035, -.02, .07, () => X(k, [[.0, -.014], [.1, -.014], [.1, .01], [0, .01]], { n: 18, m: 'frame' })); k.at(.095, -.01, .05, () => A.brick(k, .11, .15, .22))
  k.lathe([[.017, .17], [.021, .18], [.021, .63], [.027, .64], [.027, .68], [.014, .69], [0, .68]], { axis: 'z', n: 9, m: 'frame', hi: [3] }); k.one(() => { for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const a = j * PI / 2 + (i % 2) * PI / 4 + .3; A.on(k, [Math.sin(a) * .0208, Math.cos(a) * .0208, .225 + i * .052], [Math.sin(a), Math.cos(a), 0], () => k.at(0, .001, 0, () => A.brick(k, .012, .002, .02, { m: 'ink' }))) } })
}
/** What is on and around it: three ports for pistols with their hoods, slits with rivets in the cupola, its lid with two hinges, the bracket for the machine gun on the back. lid: 'open' lays it forward over the roof. Returns the id of the lid. */
export function m3Roof(k, { lid, gun = true } = {}) {
  const port = () => { k.plate(A.oblong(.2, .19, .03), .012, { b: .004 }); k.at(0, .012, -.005, () => k.plate(A.oblong(.155, .14, .025), .018, { b: .006 })); k.at(0, .025, .083, () => X(k, [[0, -.085], [.02, -.085], [.02, .085], [0, .085]], { n: 7 })); k.at(0, .031, .02, () => A.brick(k, .1, .004, .012, { m: 'ink' })) }
  k.mirror(() => wallOn(k, 1, 0, .44, 1.92, port)); A.on(k, [0, 1.95, -.577], [0, 0, -1], port)
  // the slit in five sides of the cupola, two rivets on each side of it
  k.one(() => [0, 1, 3, 4].forEach(i => { const a = CU[i], b = CU[(i + 1) % 6], d = [a[1] - b[1], 0, b[0] - a[0]].map(v => -v), c = [(a[0] + b[0]) / 2, 2.46, (a[1] + b[1]) / 2], o = d[0] * (c[0] - .19) + d[2] * (c[2] + .22) > 0 ? d : d.map(v => -v); A.on(k, c, o, () => { k.at(0, .003, 0, () => A.brick(k, .1, .008, .02, { m: 'ink' })); k.at(0, .006, .018, () => A.brick(k, .13, .012, .012)); for (const x of [-.095, .095]) for (const z of [-.04, .04]) k.at(x, 0, z, () => k.lathe([[.014, 0], [0, .013]], { n: 5 })) }) }))
  let top; const plate = () => { k.plate(CU.map(([x, z]) => [x + (x - .19) * .03, z - .12 + (z + .22) * .03]), .02, { b: .006 }); top = k.piece; k.at(.17, .02, -.5, () => bent(k, [[-.05, 0, 0], [-.045, .035, 0], [.045, .035, 0], [.05, 0, 0]], .01)); k.at(.43, .02, -.32, () => k.lathe([[.032, 0], [.032, .012], [0, .014]], { n: 9 })) }
  k.at(0, TC, .12, () => { plate(); k.one(() => { for (const x of [.37, .05]) { k.at(x, .02, .005, () => X(k, [[0, -.035], [.02, -.035], [.02, .035], [0, .035]], { n: 8 })); k.at(x, .024, -.05, () => A.brick(k, .05, .012, .1)) } }); if (lid === 'open') k.at(.19, 0, -.34, () => { k.at(.05, -.012, 0, () => A.brick(k, .2, .024, .05)); k.at(.05, -.025, 0, () => A.brick(k, .13, .004, .02, { m: 'ink' })); k.at(-.16, -.0, .08, () => bent(k, [[0, .01, -.06], [0, -.04, -.05], [0, -.04, .05], [0, .01, .06]], .01)) }) }, lid === 'open' ? [3.5, 0, 0] : [0, 0, 0])
  // the bracket: two arms and a tube, in it the post of the gun
  k.at(-.1, 0, -.66, () => { k.lathe([[.0, 2.17], [.026, 2.17], [.026, 2.57], [0, 2.57]], { n: 9 }); k.one(() => { for (const y of [2.22, 2.48]) { k.at(0, y, .04, () => A.brick(k, .06, .05, .1)); k.at(0, y, .078, () => A.brick(k, .16, .08, .012)) } }); if (gun) k.at(0, 2.68, 0, () => gun30(k), [-.1, 0, 0]); if (gun) k.lathe([[.02, 2.56], [.02, 2.64], [0, 2.64]], { n: 8, m: 'frame' }) })
  // open: the dark below, in the rim of the cupola
  if (lid === 'open') { const c = (p, f, y) => [.19 + (p[0] - .19) * f, y, -.22 + (p[1] + .22) * f]; A.begin(k, 'ink'); face(k, CU.map(p => c(p, .95, TC - .003)), [0, 1, 0]); A.begin(k); CU.forEach((p, i) => { const q = CU[(i + 1) % 6]; face(k, [c(p, 1, TC), c(q, 1, TC), c(q, .93, TC), c(p, .93, TC)], [0, 1, 0]) }) }
  return top
}
/** How far the gun shield stands out at x, y from the axis of the gun: a round dish, a broad ridge from above the gun down to the lump over its spring, a soft swelling round the hole on each side. */
const shieldZ = (x, y) => {
  const r = Math.hypot(x, y), B = [[0, .2], [.1, .196], [.18, .178], [.23, .15], [.26, .118], [.278, .085], [.287, .058], [.3, .0]], j = Math.min(B.length - 2, B.findIndex((b, i) => i && r <= b[0]) - 1), [a, b] = [B[j < 0 ? 6 : j], B[(j < 0 ? 6 : j) + 1]], s = (e, f, v) => { const t = Math.min(1, Math.max(0, (v - e) / (f - e))); return t * t * (3 - 2 * t) }, g = (u, v, w) => Math.exp(-(u * u + v * v) / (2 * w * w))
  return lerp(a[1], b[1], (r - a[0]) / (b[0] - a[0])) + s(.115, .055, Math.abs(x)) * (.075 * s(.21, .09, y) * s(-.25, -.17, y) + .075 * s(-.05, -.1, y) * s(-.245, -.17, y)) + .04 * g(x - .19, y, .05) + .035 * g(x + .145, y, .045)
}
/** Its gun shield, one round casting: y = 0 is the axis of the gun, z = 0 its pivot. The hole on the left is for the sight, the smaller one on the right for the machine gun. gun: with the barrel of the machine gun. Returns the id of the casting. */
export function m3Shield(k, { gun = true } = {}) {
  A.begin(k); const id = k.piece, R = [0, .035, .065, .09, .115, .14, .17, .2, .23, .255, .275, .287], n = 40, e = .004, P = (i, j) => { const a = i / n * PI * 2, x = Math.sin(a) * R[j], y = Math.cos(a) * R[j], q = .99; const N = [shieldZ(x * q - e, y * q) - shieldZ(x * q + e, y * q), shieldZ(x * q, y * q - e) - shieldZ(x * q, y * q + e), 2 * e], l = Math.hypot(...N); return [[x, y, shieldZ(x, y)], N.map(v => v / l)] }
  for (let i = 0; i < n; i++) for (let j = 1; j < R.length; j++) { const Q = [P(i, j - 1), P(i, j), P(i + 1, j), P(i + 1, j - 1)].reverse(); if (j === 1) k.tri(Q[1][0], Q[2][0], Q[3][0], [Q[1][1], Q[2][1], Q[3][1]]); else k.quad(...Q.map(q => q[0]), Q.map(q => q[1])) }
  k.lathe([[.24, .01], [.27, .02], [.287, .058]], { axis: 'z', n: 40, soft: true })
  for (const [x, r] of [[.19, .04], [-.145, .03]]) k.at(x, 0, shieldZ(x, 0) + .004, () => { k.lathe([[r, 0], [0, .002]], { axis: 'z', n: 14, m: 'ink' }) }, [0, Math.atan2(shieldZ(x - .02, 0) - shieldZ(x + .02, 0), .04), 0])
  k.at(0, 0, shieldZ(0, 0), () => k.lathe([[.066, -.02], [.066, .0], [.06, .012], [.04, .014]], { axis: 'z', n: 18, hi: [1] })); k.at(0, -.145, shieldZ(0, -.145) - .002, () => k.lathe([[.016, 0], [.014, .012], [0, .014]], { axis: 'z', n: 7 })); if (gun) k.at(-.145, .0, 0, () => k.lathe([[.018, .2], [.018, .42], [.011, .42], [0, .39]], { axis: 'z', n: 8, m: 'frame' }))
  return id
}
/** The 37 mm gun M5 out of a thicker sleeve, thin and smooth, its mouth level with the nose. Draw it in units. */
export function gunM5(k, o = {}) {
  let on; met(k, () => { on = m3Shield(k, o) }); const tip = 1.293 * M
  k.moving('recoil', [0, 0, .4], () => A.barrel(k, [[.24 * M, .042 * M], [.57 * M, .042 * M], [.58 * M, .034 * M], [tip - .1, .0265 * M], [tip - .09, .03 * M], [tip, .03 * M]], { n: 14, bore: .0185 * M })); return { mouth: [[0, 0, tip]], on }
}

/** Flat paint on the walls of that turret: P are convex shapes of [w, y], w in metres along the wall from the middle of its side plate to the front; they are cut and bent at the joints. */
const wallPaint = (k, on, m, s, P) => {
  const H = WALLW[1] / 2, cut = (Q, a, d) => { const o = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], x = (p[0] - a) * d, y = (q[0] - a) * d; if (x >= 0) o.push(p); if (x * y < 0) { const t = x / (x - y); o.push([a, lerp(p[1], q[1], t)]) } }); return o }, F = []
  for (const Q of P) for (const [f, a, b] of [[0, H, H + WALLW[0]], [1, -H, H], [2, -H - WALLW[2], -H]]) { const R = cut(cut(Q, a, 1), b, -1); if (R.length > 2) F.push([R.map(([w, y]) => { const A0 = m3Wall(s, f, 0, y), B0 = m3Wall(s, f + 1 > 2 ? 2 : f, 1e-9, y), L = [WALLW[0], WALLW[1], WALLW[2]][f], t = (b - w) / L, e = f < 2 ? m3Wall(s, f + 1, 0, y) : [s * .28, y, -.577]; return A0.map((v, i) => lerp(v, e[i], t)) }), [s * WALLN[f][0], WALLN[f][1], WALLN[f][2]]]) }
  paint(k, on, m, F)
}
/** The ten triangles of a star round u, v. */
const starOf = (u, v, R) => { const p = (i, r) => [u + Math.sin(i * PI / 5) * r, v + Math.cos(i * PI / 5) * r], o = []; for (let i = 0; i < 10; i += 2) for (const d of [1, -1]) o.push([[u, v], p(i, R), p(i + d, R * .382)]); return o }
const AFS = { A: [[[.02, .02], [.5, .98], [.98, .02]], [[.2, .34], [.8, .34]]], F: [[[.95, .97], [.08, .97], [.08, .02]], [[.08, .52], [.74, .52]]], S: [[[.95, .84], [.72, .97], [.28, .97], [.05, .84], [.05, .64], [.28, .52], [.72, .5], [.95, .36], [.95, .17], [.72, .03], [.28, .03], [.05, .16]]] }
/** T with the stop behind it, as the British wrote it before the number. */
const TDOT = { T: [[[-.25, .97], [1.25, .97]], [[.5, .97], [.5, .02]], [[1.55, .02], [1.62, .02]]] }
/** Yellow marks of the American training tanks of 1942: a star with the letters of the school on each side of the turret and on the lid, a band around it at half its height that climbs over the gun shield. */
const marksFortKnox = (k, on) => {
  const y = 1.945, Y = 2.04
  for (const s of [1, -1]) { wallPaint(k, on, 'accent', s, [[[.33, y], [.9, y], [.9, Y], [.33, Y]], [[-.7, y], [-.32, y], [-.32, Y], [-.7, Y]], ...starOf(0, 1.99, .275)]); k.at(0, 0, 0, () => wrapFigures(k, 'AFS', .1 * M, (u, v) => m(m3Wall(s, 1, WALLW[1] / 2 - s * 0 + (s > 0 ? 1 : -1) * u / M, 1.985 + v / M)), { on, m: 'ink', w: .03, wide: .075, gap: .035, hand: AFS }), [0, 0, 0], 1 / M) }
  const zf = v => .8 - (v - TL) * .1755; paint(k, on, 'accent', [1, -1].map(s => [[[s * .2, y, zf(y)], [s * .327, y, zf(y)], [s * .322, Y, zf(Y)], [s * .2, Y, zf(Y)]], [0, .17, .985]])); paint(k, on, 'accent', [[[[.28, y, -.577], [-.28, y, -.577], [-.28, Y, -.577], [.28, Y, -.577]], [0, 0, -1]]])
}
/** The same band over the edge of the round shield. */
const shieldBand = (k, on) => painted(k, on, () => k.one(() => {
  A.begin(k, 'accent'); const R = [.24, .255, .275, .2865], n = 12, p = (r, i) => { const a = lerp(-1.08, 1.08, i / n), x = Math.sin(a) * r, y = Math.cos(a) * r, e = .004, N = [shieldZ(x - e, y) - shieldZ(x + e, y), shieldZ(x, y - e) - shieldZ(x, y + e), 2 * e], l = Math.hypot(...N); return [[x, y, shieldZ(x, y)].map((v, q) => v + N[q] / l * .004), N.map(v => v / l)] }
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const Q = [p(R[j], i), p(R[j + 1], i), p(R[j + 1], i + 1), p(R[j], i + 1)].reverse(); k.quad(...Q.map(q => q[0]), Q.map(q => q[1])) }
}))
/** The load of a Honey in the desert: flat boxes across the deck, a tall one behind the left filter, a rail on the right, a camouflage net over the slope, rolls on the right cover, bars and the towing cable on the left one. */
export function m3DesertLoad(k) {
  for (const [x, w] of [[.2, .9], [-.47, .42]]) k.at(x, RY + .03, -1.6, () => { k.plate(rect(w, .52), .14, { b: .008 }); k.at(0, .14, 0, () => k.plate(rect(w + .02, .54), .025, { b: .006 })); k.one(() => { for (const q of w > .5 ? [-.28, .28] : [0]) for (const d of [1, -1]) k.at(q, .12, d * .272, () => A.brick(k, .035, .075, .014)) }) })
  k.at(.92, 1.19, -1.76, () => { k.plate(rect(.33, .5), .5, { b: .01, m: 'panel' }); k.at(0, .5, 0, () => k.plate(rect(.35, .52), .025, { b: .006, m: 'panel' })); for (const z of [-.12, .12]) k.at(.17, .46, z, () => A.brick(k, .014, .1, .035)) })
  k.one(() => { const r = P => bent(k, P, .013); for (const y of [1.31, 1.44]) r([[-.77, y, -1.46], [-1.08, y, -1.46], [-1.08, y, -1.98], [-.77, y, -1.98]]); for (const [x, z, y] of [[1.08, -1.46, 1.19], [1.08, -1.72, 1.17], [1.08, -1.98, 1.06], [.8, -1.98, 1.06]]) r([[-x, y, z], [-x, 1.44, z]]) })
  k.at(0, RY - .035, -2.05, () => { k.lathe([[0, -.6], [.05, -.58], [.075, -.45], [.07, -.3], [.085, -.1], [.072, .1], [.08, .3], [.06, .45], [0, .47]], { axis: 'x', n: 9, soft: true, m: 'frame' }); k.at(-.56, .015, .0, () => k.lathe([[0, -.13], [.07, -.1], [.1, 0], [.07, .1], [0, .12]], { axis: 'x', n: 9, soft: true, m: 'trim' })); for (const x of [-.3, 0, .3]) k.at(x, 0, 0, () => X(k, [[.083, -.012], [.09, 0], [.083, .012]], { n: 9, m: 'trim' })) })
  uni(k, -.93, 1.195, .86, () => A.bedroll(k, 1.15, .13), [.05, PI / 2, 0]); uni(k, -.84, 1.185, 1.1, () => A.bedroll(k, .8, .09, 'frame'), [.07, PI / 2 - .08, 0])
  bent(k, [[1.0, 1.245, .47], [.97, 1.2, 1.55]], .014, 'metal'); bent(k, [[.93, 1.25, .44], [.9, 1.195, 1.58]], .014, 'trim'); uni(k, 0, 0, 0, () => A.cable(k, m([[1.06, 1.17, 1.45], [1.07, 1.22, .9], [1.1, 1.245, .5], [1.138, 1.24, .2], [1.138, 1.255, -.4], [1.138, 1.31, -1.0], [1.1, 1.34, -1.16]]), { r: .022 }))
}
// M3 Stuart. American: a riveted hull with the welded turret and its cupola, at the Armored Force School, Fort Knox, in June 1942, its machine guns taken out. British: T28021, a "Honey" of the 8th King's Royal Irish Hussars in the Western Desert, August 1941. Narrow and high: an upright plate with two doors over a long flat nose, rows of rivets along the ledges over the tracks, a turret of eight plates with a six-sided tower on its left back, a round shield with a thin gun, the big spoked wheel on the ground behind.
models['us-stuart-m3'] = { family: 'us-stuart', real: true, paint: { ...OLIVE, main: '#63653f', accent: '#d8a93a' }, paints: { uk: { main: '#cbb587', frame: '#55524a', trim: '#8f7a55', panel: '#5d665a', metal: '#8d8778', glass: '#a19d84', accent: '#efe9d8' } }, build(rig, u) {
  const uk = u.army === 'uk', z0 = .07
  stuartGear(rig)
  rig.add('body', null, k => met(k, () => {
    const on = m3Hull(k); m3Rivets(k); m3Doors(k, { open: uk }); m3Nose(k, { gun: uk }); m3Guards(k, { desert: uk, tone: (s, front) => (uk && s > 0 && !front ? 'panel' : 'main') }); m3Deck(k, { aerial: uk ? 1.15 : .8, load: uk ? 'uk' : undefined }); m3Back(k, { bar: !uk }); if (!uk) return
    m3DesertLoad(k); paint(k, on, 'glass', [[[[CX, 1.465, -2.263], [CX, 1.13, -2.263], [-CX, 1.13, -2.263], [-CX, 1.465, -2.263]], [0, 0, -1]]])
    for (const s of [1, -1]) {
      paint(k, on, 'panel', [[[[s * SX, 1.215, SF], [s * SX, RY, SF], [s * SX, RY, SB], ...(s > 0 ? [[s * SX, 1.215, SB]] : [[s * SX, 1.6, SB], [s * SX, 1.215, -.3]])], [s, 0, 0]], [[[s * SX, 1.215, SF], [s * SX, RY, SF], [s * CX, RY, SC], [s * CX, 1.215, SC]], [s * .344, 0, .939]]])
      const at = (c, y) => (u, v) => m([s * (SX + .004), y + v / M, c - s * u / M]); // the number in white on a small black field near the front end
      { const x = s * (SX + .003); paint(k, on, 'ink', [[[[x, 1.312, .267], [x, 1.448, .267], [x, 1.448, -.253], [x, 1.312, -.253]], [s, 0, 0]]]) }; k.at(0, 0, 0, () => { wrapFigures(k, '28021', .1 * M, at(s * -.057 + .007, 1.38), { on, hand: TDOT }); wrapFigures(k, 'T', .1 * M, at(s * .195 + .007, 1.38), { on, hand: TDOT }) }, [0, 0, 0], 1 / M)
    }
  }))
  const tur = rig.node(null, [0, RY * M, z0 * M]), g = rig.node(tur, m([0, 1.95 - RY, .743 - z0]))
  rig.add('turret', tur, k => k.at(0, -RY * M, -z0 * M, () => met(k, () => {
    const on = m3Turret(k), top = m3Roof(k, { lid: uk ? 'open' : undefined, gun: uk }); if (!uk) { marksFortKnox(k, on); paint(k, top, 'accent', starOf(.17, -.24, .24).map(P => [P.map(([x, z]) => [x, TC + .022, z]), [0, 1, 0]])) } else { const H = WALLW[1] / 2; wallPaint(k, on, 'glass', 1, [[[-.7, TL], [H, TL], [H, TY], [-.7, TY]]]); wallPaint(k, on, 'glass', -1, [[[-H, TL], [.9, TL], [.9, TY], [-H, TY]]]) }
  })))
  rig.main = rig.add('main', g, k => { const { mouth, on } = gunM5(k, { gun: uk }); if (!uk) met(k, () => shieldBand(k, on)); return { mouth } })
  return { tur }
} }
