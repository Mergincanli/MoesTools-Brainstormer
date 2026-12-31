// The M5A1 Stuart, from its manual and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the tracks, +X its left side.
// To be used again: stuartGear (M3 and M3A1 have the same bogies and rear wheel), stuartWheel, gun37 with its round shield, m5Hull and m5Deck (the M8 howitzer carriage has this hull), m5Turret, grousers (steel bars for the tracks in their rack).
import { oval, rect } from '../../shape.js'
import { sheet, skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { stencil } from './rolling.js'
import { smoothLink } from './us-m7-priest.js'
import { mastBase, siren } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Olive drab. trim is canvas and wood, panel the black patches of 1944. */
const OLIVE = { main: '#68683f', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
const X = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })

// ---------------------------------------------------------------- the running gear
/** A road wheel: a pressed disc in a rubber tyre. */
export const stuartWheel = (k, r) => { X(k, [[r - .09, -.15], [r, -.15], [r, .14], [r - .03, .16], [r - .09, .16]], { m: 'rubber', n: 16 }); X(k, [[r - .09, .15], [r - .13, .15], [r * .6, .06], [r * .36, .05], [r * .3, .13], [r * .16, .16], [0, .16]], { n: 16, hi: [0, 4] }); X(k, [[0, -.14], [r - .09, -.14]], { n: 10 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.085, 0, 0, () => k.at(0, r * .56, 0, () => A.brick(k, .03, .06, .1, { m: 'ink' })), [i / 5 * PI * 2, 0, 0]) }) }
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
      for (const x of [.17, -.17]) { X(k, [[q * .3, x - .03], [q * .94, x - .03], [q * .94, x + .03], [q * .3, x + .03]], { n: 16, hi: [1] }) } k.one(() => { for (const x of [.17]) for (let i = 0; i < 14; i++) { const t = i / 14 * PI * 2; k.at(x, Math.cos(t) * q * .92, Math.sin(t) * q * .92, () => k.loft([{ y: -.02, p: rect(.06, .17) }, { y: .13, p: rect(.05, .06) }], { low: false }), [t, 0, 0]) } })
      k.one(() => { for (let i = 0; i < 10; i++) k.at(.2, 0, 0, () => k.at(0, q * .58, 0, () => A.brick(k, .05, q * .5, .045)), [i / 10 * PI * 2, 0, 0]) }); X(k, [[q * .3, -.2], [q * .3, .2], [q * .22, .27], [0, .27]], { n: 10, hi: [1] })
    } },
    idler: { at: I, r: R, look: (k, q) => {
      X(k, [[q - .06, -.17], [q, -.17], [q, .15], [q - .02, .17], [q - .08, .17], [q - .1, .1], [q - .1, -.1], [q - .06, -.17]], { n: 20, hi: [3] }); X(k, [[0, -.13], [.17, -.13], [.17, .1], [.1, .16], [0, .16]], { n: 12, hi: [2] })
      k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => A.prism(k, [[-.09, .12], [.09, .12], [.055, q * .6], [.1, q - .07], [-.1, q - .07], [-.055, q * .6]], { w: .12, b: 0 }), [i / 6 * PI * 2, 0, 0]) })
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
/** A welded hull with upright sides that turn in towards one large sloping front plate; the deck over the two engines is a step higher. Returns the id of its plates. */
export function m5Hull(k) {
  const P = (f, y) => A.slice(m([[0, f[0]], [f[1], f[0]], [1.12, .72], [1.12, -.85], [1.12, -1.05], [1.12, -2.0], [0, -2.0]]), (x, z) => (y ? y * M : deckY(z / M) * M))
  A.shell(k, [P([1.65, .67], LOW), P([1.17, .905])], { b: .04 }); const id = k.piece
  // the back: a plate that slopes away, upright below, with its corners cut
  A.shell(k, [[LOW, [[0, -1.98], [1.1, -1.98], [.86, -2.2], [0, -2.2]]], [1.5, [[0, -1.98], [1.1, -1.98], [.86, -2.2], [0, -2.2]]], [HIGH - .01, [[0, -1.98], [1.1, -1.98], [1.06, -2.02], [0, -2.02]]]].map(([y, h]) => A.slice(m(h), y * M)), { b: .02 })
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
