// The M5A1 Stuart and the M8 howitzer carriage on its hull, from their manuals and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the tracks, +X its left side.
// To be used again: stuartGear (M3 and M3A1 have the same bogies and rear wheel), stuartWheel, gun37 with its round shield, m5Hull and m5Deck (the M8 howitzer carriage has this hull), m5Turret, grousers (steel bars for the tracks in their rack); of the M8: m8Deck, m8Turret, m8Wall, m8Shield, howitzer75.
import { oval, rect } from '../../shape.js'
import { sheet, skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { painted, stencil } from './rolling.js'
import { bridgeClass } from './uk-cromwell.js'
import { castWall, openWheel } from './us-m10.js'
import { smoothLink } from './us-m7-priest.js'
import { mastBase, siren, tailLamp } from './us-sherman.js'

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
