// The M24 Chaffee, from its manual (TM 9-729) and photographs. Sizes are in metres: met() turns them into units. z = 0 is the middle of the turret ring, +X its left side.
// To be used again by the vehicles on the same hull (M19, M37, M41): chaffeeGear, t72Link (the steel track of 1944), chaffeeHull, chaffeeNose, chaffeeDeck, chaffeeBack, chaffeeFenders, chaffeeShields (the plates over the track), deckAt and glacisAt (places on the sloping plates); of the turret: chaffeeTurret, turretWall, chaffeeRoof, shieldM64, gunM6.
import { oval, rect } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { mastBase, ringStar, smallPrint, wrapFigures } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
/** Olive drab as in the colour photograph: trim is canvas, panel the darker canvas and crates. */
const OLIVE = { main: '#62623f', frame: '#45443a', trim: '#8a744e', panel: '#6b5a41', metal: '#86827a', rubber: '#3b3a38', glow: '#8a2f26', accent: '#f1efe4', ink: '#14140f', glass: '#b6d0d2' }
/** Draws fn in metres; uni draws a part from the shared kit, which is in units, at a place in metres. */
const met = (k, fn) => k.at(0, 0, 0, fn, [0, 0, 0], M), uni = (k, x, y, z, fn, rot) => k.at(x, y, z, fn, rot, 1 / M)
const X = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o }), Z = (k, p, o) => k.lathe(p, { axis: 'z', n: 12, ...o })
/** A flat face with any number of corners; out: the way it looks. */
const face = (k, P, out) => { const [a, b, c] = P, u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], Q = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? [...P].reverse() : P; for (let i = 1; i + 1 < Q.length; i++) k.tri(Q[0], Q[i], Q[i + 1]) }
/** A bent bar or handle through points. */
const bent = (k, P, r = .012, m = 'main') => k.tube(P, r, { n: 5, step: 1, m })

// ---------------------------------------------------------------- the running gear
/** One shoe of the steel track T72: two bars across with a bridge between them, lugs for the single pin at the ends, the tall guide in the middle on the wheel side. */
export const t72Link = (k, w, p) => {
  const a = w / 2, q = (...c) => k.quad(...c), y0 = -.045, y1 = .012
  A.begin(k, 'metal'); q([-a, y1, p * .46], [a, y1, p * .46], [a, y1, -p * .46], [-a, y1, -p * .46]); q([-a, y0, -p * .46], [a, y0, -p * .46], [a, y0, p * .46], [-a, y0, p * .46])
  // the two bars, and the slanting ribs between them
  for (const [z, t] of [[-.27, .13], [.27, .13]]) { const h = .058, c = p * z, l = p * t, s = l * .55, b = a * .985; q([-a, y1, c + l], [a, y1, c + l], [b, h, c + s], [-b, h, c + s]); q([-b, h, c + s], [b, h, c + s], [b, h, c - s], [-b, h, c - s]); q([a, y1, c - l], [-a, y1, c - l], [-b, h, c - s], [b, h, c - s]); for (const x of [a, -a]) { const P = [[x, y1, c + l], [x * .985, h, c + s], [x * .985, h, c - s], [x, y1, c - l]]; x > 0 ? q(...P.reverse()) : q(...P) } }
  A.begin(k, 'ink'); for (const x of [-.31, .31]) q([x * w - w * .11, y1 + .003, p * .13], [x * w + w * .11, y1 + .003, p * .13], [x * w + w * .07, y1 + .003, -p * .13], [x * w - w * .07, y1 + .003, -p * .13])
  A.begin(k, 'metal'); for (const s of [1, -1]) { const x = s * (a + .018), i = s * (a - .1), z = p / 2, c = p * .16; const P = [[x, .035, z + c], [x, .035, z - c], [x, -.05, z - c], [x, -.05, z + c]]; s > 0 ? q(...P) : q(...P.reverse()); q(...(s > 0 ? [[i, .036, z + c], [x, .036, z + c], [x, .036, z - c], [i, .036, z - c]] : [[x, .036, z + c], [i, .036, z + c], [i, .036, z - c], [x, .036, z - c]])) }
  const h = -.2, g = p * .2, d = .035; for (const s of [1, -1]) { q([s * d, y0, s * g], [s * d, y0, -s * g], [s * d * .5, h, -s * g * .35], [s * d * .5, h, s * g * .35]); q([-s * d, y0, s * g], [s * d, y0, s * g], [s * d * .5, h, s * g * .35], [-s * d * .5, h, s * g * .35]) }
}
/** One of the double road wheels: a pressed dish in a rubber tyre, ten nuts around the sunk hub, its twin behind a gap for the guides. */
const wheel = (k, r, rim) => {
  const q = r - rim
  X(k, [[q, .035], [r - .02, .03], [r, .055], [r, .2], [r - .02, .225], [q, .225]], { m: 'rubber', n: 20, hi: [3] }); X(k, [[q + .01, .22], [q - .02, .225], [q - .07, .15], [q - .1, .1], [r * .56, .085], [r * .5, .1], [r * .29, .1], [r * .27, .05]], { n: 20, hi: [0, 4] }); X(k, [[r * .28, .06], [0, .06]], { m: 'ink', n: 9 })
  X(k, [[r * .2, .04], [r * .2, .13], [r * .15, .17], [r * .11, .2], [0, .205]], { n: 9, hi: [2] }); A.studs(k, 10, r * .42, .098, .034)
  X(k, [[0, -.225], [q * .8, -.225], [r, -.215], [r, -.06], [q, -.04]], { m: 'rubber', n: 16 }); X(k, [[q, -.226], [0, -.226]], { m: 'frame', n: 12 })
}
/** Sprocket with two toothed rings and 13 bolts on its drum, five double wheels on torsion bars, the compensating wheel close behind the last one, three double return rollers, slanted shock absorbers at the first two and last two wheels. */
export const chaffeeGear = (rig, { link = t72Link, z = 0 } = {}) => {
  const at = [1.19, .475, -.24, -.95, -1.66].map(v => v + z), y = .365, roll = [.84, .1, -1.29].map(v => v + z), S = [1.9 + z, .67], I = [-2.3 + z, .715]
  return A.gear(rig, {
    half: 1.22 * M, w: .405 * M, pitch: .1397 * M, in: .065, link, sag: .012,
    road: [{ at: at.map(v => v * M), y: y * M, r: .324 * M, look: (k, r) => wheel(k, r, .075) }],
    sprocket: { at: S.map(v => v * M), r: .289 * M, look: (k, q) => {
      // the teeth stand out past the pins; the plate carries 13 bolts, its middle is sunk with ten nuts and a flat cap
      const ring = (x, t, m) => { const n = 13, P = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, e = PI / n; for (const [f, r] of [[-.62, .86], [-.22, 1.12], [.22, 1.12], [.62, .86]]) P.push([Math.sin(a + e * f) * q * r, Math.cos(a + e * f) * q * r]) } for (const [v, s] of t ? [[x, 1]] : [[x, 1]]) { A.begin(k, m); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = a.map(c => c / Math.hypot(...a) * q * .6), ib = b.map(c => c / Math.hypot(...b) * q * .6); k.quad([v, ia[0], ia[1]], [v, a[0], a[1]], [v, b[0], b[1]], [v, ib[0], ib[1]]); k.quad([v, a[0], a[1]], [v - .05, a[0], a[1]], [v - .05, b[0], b[1]], [v, b[0], b[1]]) } } }
      ring(.24, true, 'main'); ring(-.19, true, 'main'); X(k, [[0, -.24], [q * .84, -.24]], { m: 'frame', n: 14 }); X(k, [[q * .8, -.22], [q * .66, -.15], [q * .66, .18]], { m: 'frame', n: 14 })
      X(k, [[q * .62, .24], [q * .6, .26], [q * .52, .24], [q * .5, .12], [q * .4, .1]], { n: 18, hi: [0] }); X(k, [[q * .42, .1], [q * .34, .1], [q * .33, .14], [0, .15]], { n: 12, hi: [1] }); A.studs(k, 13, q * .77, .238, .03); A.studs(k, 10, q * .42, .105, .028)
    } },
    idler: { at: I.map(v => v * M), r: .285 * M, look: (k, r) => wheel(k, r, .05) },
    rollers: { at: roll.map(v => [v * M, .885 * M]), r: .132 * M, look: (k, q) => { X(k, [[q * .72, .2], [q - .015, .2], [q, .18], [q, .06], [q * .72, .05]], { m: 'rubber', n: 14 }); X(k, [[q * .74, .19], [q * .6, .14], [q * .42, .14], [q * .36, .2], [0, .21]], { n: 11, hi: [2] }); X(k, [[0, -.2], [q, -.2], [q, -.06], [0, -.05]], { m: 'rubber', n: 11 }) } },
    still: k => k.at(0, 0, 0, () => {
      // arms to the back of each wheel with their round housings on the hull, the stops, the shock absorbers and the brackets of the rollers
      at.forEach((v, i) => { const f = v + .3; k.at(-.27, .46, f, () => X(k, [[0, .1], [.07, .1], [.1, .07], [.1, -.05]], { n: 10 })); k.at(-.2, 0, 0, () => A.prism(k, [[f + .05, .5], [f - .05, .53], [v - .05, .41], [v - .04, .31], [v + .05, .31], [f, .4]], { w: .07, b: 0 })); k.at(-.235, .7, v + .12, () => A.brick(k, .1, .16, .1)) })
      for (const [v, d] of [[1.19, -1], [.475, -1], [-.95, 1], [-1.66, 1]]) k.tube([[-.2, .5, v + z + d * .08], [-.2, .92, v + z + d * .27]], .042, { n: 7, step: 1 })
      for (const v of roll) k.at(-.2, .885, v, () => X(k, [[.05, -.07], [.05, .1]], { n: 7 })); k.at(-.22, .67, S[0], () => X(k, [[.3, -.02], [.27, .06], [.2, .12], [0, .13]], { n: 14, soft: true })); k.at(-.24, 0, 0, () => A.prism(k, [[I[0] + .5, .53], [I[0] + .5, .46], [I[0], .5], [I[0] - .06, .6], [I[0] - .06, .78], [I[0] + .08, .78], [I[0] + .1, .6]], { w: .06, b: 0 }))
    }, [0, 0, 0], M),
  })
}

// ---------------------------------------------------------------- the hull
const FRONT = z => .96 + (2.216 - z) * .5375, DECK = z => (z > -1.6 ? 1.5 : 1.5 + (z + 1.6) * .2524), NG = [0, .881, .4735], ND = [0, .9696, -.2447]
// the roof over each driver leans forward and out: a plane through three of its corners
const AA = [.22, FRONT(1.28), 1.28], BB = [1.1, FRONT(1.51), 1.51], CC = [1.1, 1.5, .5], EE = [.22, 1.5, .99], NR = (() => { const u = BB.map((x, i) => x - AA[i]), v = CC.map((x, i) => x - AA[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1); return n.map(x => x / l) })()
/** Puts fn on the large front plate, on the plate over a driver (left side; use it in a mirror for the right), or on the deck: x across, z along. */
export const glacisAt = (k, x, z, fn) => A.on(k, [x, FRONT(z), z], NG, fn), doorAt = (k, x, z, fn) => A.on(k, [x, AA[1] - ((x - AA[0]) * NR[0] + (z - AA[2]) * NR[2]) / NR[1], z], NR, fn), deckAt = (k, x, z, fn) => A.on(k, [x, DECK(z), z], z > -1.6 ? [0, 1, 0] : ND, fn)
/** The welded hull without what sits on it: the long front plate, a roof that falls away over the drivers, a deck that slopes to the back, low upright sides over the tracks, the keel between them. Returns the id of its plates. */
export function chaffeeHull(k) {
  A.begin(k); const id = k.piece, N = [1.0, .96, 2.216], S = [1.16, 1.21, 1.75], R = [1.1, 1.5, -1.6], T = [1.12, 1.24, -2.5]
  face(k, [[-1, .96, 2.216], N, [1.0, FRONT(1.75), 1.75], S, BB, AA, [-.22, AA[1], AA[2]], [-1.1, BB[1], BB[2]], [-1.16, 1.21, 1.75], [-1, FRONT(1.75), 1.75]], [0, 1, 1])
  face(k, [[-.22, AA[1], AA[2]], AA, EE, [-.22, 1.5, .99]], [0, 1, 0]); face(k, [EE, CC, R, [-1.1, 1.5, -1.6], [-1.1, 1.5, .5], [-.22, 1.5, .99]], [0, 1, 0]); face(k, [R, T, [1.0, 1.215, -2.62], [.88, 1.235, -2.65], [-.88, 1.235, -2.65], [-1.0, 1.215, -2.62], [-1.12, 1.24, -2.5], [-1.1, 1.5, -1.6]], [0, 1, 0])
  k.mirror(() => { A.begin(k); k.piece = id; face(k, [AA, BB, CC, EE], [0, 1, 0]); face(k, [S, BB, CC, [1.165, 1.21, .5]], [1, 0, 0]); face(k, [CC, R, [1.165, 1.21, -1.6], [1.165, 1.21, .5]], [1, 0, 0]); face(k, [R, T, [1.13, 1.2, -2.5], [1.165, 1.2, -1.6]], [1, 0, 0]) })
  // the tail: upright, with round corners, then sloping in to the belly
  const P = [[.88, -2.65], [.96, -2.625], [1.0, -2.55], [1.0, -2.2]], row = (y, z = 0, w = 1) => [...P.map(([x, v]) => [x * w, y, v + z]), ...[...P].reverse().map(([x, v]) => [-x * w, y, v + z])]
  skin(k, [row(.94), row(1.236)], { soft: false }); A.prism(k, [[-2.65, .94], [-2.16, .43], [1.705, .43], [2.216, .96], [1.75, 1.2], [-2.5, 1.2]], { w: 1.84, b: .012 })
  return id
}
/** What is on the front: the large cover with its bolts, the ball of the machine gun, lamps in their guards, the fan between the drivers, the doors of both with a periscope in each, steps and towing shackles below. */
export function chaffeeNose(k, { lamps = true } = {}) {
  const O = [[.28, 1.52], [.53, 1.72], [.53, 1.98], [.3, 2.13]], out = [...O, ...[...O].reverse().map(([x, z]) => [-x, z])], c = 1.83, l = z => (z - c) / .881
  glacisAt(k, 0, c, () => { k.plate(out.map(([x, z]) => [x, l(z)]), .022, { b: .01 }); k.one(() => { const P = out.map(([x, z]) => [x * .93, l(z) * .92]); P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .2)); for (let j = 0; j < n; j++) k.at(lerp(a[0], b[0], j / n), .022, lerp(a[1], b[1], j / n), () => k.lathe([[.016, 0], [0, .014]], { n: 5 })) }) }); for (const s of [1, -1]) k.at(s * .36, .02, .06, () => bent(k, [[0, 0, -.07], [0, .05, -.05], [0, .05, .05], [0, 0, .07]]), [0, s * .3, 0]) })
  // the machine gun of the man on the right
  k.at(-.72, 1.157, 0, () => { Z(k, [[.02, 1.5], [.13, 1.52], [.145, 1.7], [.14, 1.96], [.1, 2.0]], { n: 16, soft: true }); Z(k, [[.1, 1.97], [.095, 2.03], [.05, 2.075], [0, 2.08]], { n: 12, soft: true, m: 'frame' }); Z(k, [[.022, 2.04], [.022, 2.33], [.014, 2.33], [0, 2.3]], { n: 7, m: 'frame' }) })
  k.at(.04, 1.5, 1.08, () => { k.lathe([[.15, -.03], [.15, .015], [.12, .035], [0, .045]], { n: 14, hi: [1] }) }, [.16, 0, 0], [1.25, 1, 1])
  k.mirror(s => {
    doorAt(k, .72, 1.19, () => {
      const P = [[-.38, .12], [-.34, .2], [-.18, .22], [.05, .27], [.2, .26], [.31, .17], [.35, .02], [.33, -.14], [.22, -.25], [.06, -.27], [-.12, -.16], [-.3, .02]]; k.plate(P, .03, { b: .012 }); k.plate(P.map(([x, z]) => [x * 1.07, z * 1.07]), .012, { b: 0 })
      k.at(-.1, .03, 0, () => { k.lathe([[.135, 0], [.135, .014], [.115, .02], [0, .02]], { n: 16, hi: [1] }); k.at(0, .035, 0, () => A.brick(k, .17, .035, .09)); k.at(0, .036, .046, () => A.brick(k, .13, .024, .004, { m: 'glass' })) })
      k.at(-.36, .03, .17, () => k.lathe([[.045, 0], [.045, .03], [0, .035]], { n: 9 })); k.at(.3, .03, .2, () => k.lathe([[.04, 0], [.04, .035], [0, .04]], { n: 9 })); k.at(.22, .02, -.33, () => k.plate([[-.16, -.03], [.02, -.07], [.1, -.05], [.1, .05], [-.02, .05], [-.16, .04]], .03, { b: .01 }))
    })
    glacisAt(k, .98, 1.68, () => bent(k, [[0, 0, -.05], [0, .07, -.035], [0, .07, .035], [0, 0, .05]], .014))
    // a step of bent rod, the towing shackle and its lug on the lower plate
    bent(k, [[.97, .94, 2.2], [.95, .78, 2.25], [.72, .78, 2.25], [.72, .94, 2.2]], .013); A.on(k, [.62, .66, 1.925], [0, -.702, .712], () => { k.at(0, .03, .04, () => A.brick(k, .035, .09, .12)); k.tube([[-.05, .05, .06], [-.05, .07, -.05], [0, .07, -.1], [.05, .07, -.05], [.05, .05, .06]], .014, { n: 5, step: 1 }); k.at(0, .05, .06, () => X(k, [[.016, -.08], [.016, .08]], { n: 6 })) }, [0, 1, 0])
    if (lamps) k.at(.86, FRONT(1.86) - .01, 1.86, () => {
      k.at(-.03, .15, .04, () => { Z(k, [[0, -.09], [.05, -.07], [.075, .01], [.075, .05], [.065, .055]], { n: 12, hi: [3] }); Z(k, [[.066, .045], [0, .05]], { m: 'glass', n: 12 }) }); k.at(-.03, .04, .03, () => A.brick(k, .04, .1, .05)); k.at(-.03, .25, .05, () => Z(k, [[0, -.03], [.025, -.02], [.025, .03], [0, .032]], { n: 7 }))
      for (const x of [-.13, .08]) bent(k, [[x, .0, -.1], [x, .2, -.08], [x, .28, -.02], [x, .28, .06], [x, .2, .12], [x, -.07, .14]], .011); bent(k, [[-.13, .12, .13], [.08, .12, .13]], .009)
      if (s > 0) k.at(-.22, .14, -.02, () => { Z(k, [[0, -.1], [.045, -.09], [.05, .02], [.085, .05], [.085, .07], [.05, .07]], { n: 12, hi: [3] }); Z(k, [[.06, .065], [0, .06]], { m: 'ink', n: 10 }); k.at(0, -.08, 0, () => A.brick(k, .04, .12, .05)) })
    })
  })
}
/** The deck over the two engines: the raised cover of the radiators with its grilles and filler caps, the wide engine door, the large grille of three fields, blisters over the fuel tanks in the back corners. */
export function chaffeeDeck(k) {
  A.prism(k, [[-.95, 1.49, .79], [-.965, 1.59, .75], [-1.01, 1.622, .73], [-1.5, 1.622, .73], [-1.57, 1.6, .75], [-1.63, 1.49, .79]], { b: .012 })
  k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 1.626, -1.02 - i * .024, () => A.brick(k, 1.3, .012, .011, { m: 'ink' })); for (let i = 0; i < 24; i++) A.on(k, [(i - 11.5) * .055, 1.56, -1.6], [0, .43, -.9], () => A.brick(k, .022, .012, .1, { m: 'ink' }), [0, 1, 0]) })
  k.mirror(() => {
    k.at(.4, 1.622, -1.27, () => { k.lathe([[.09, 0], [.09, .02], [.075, .03], [0, .035]], { n: 12, hi: [1] }); bent(k, [[-.05, .03, 0], [-.04, .07, 0], [.04, .07, 0], [.05, .03, 0]], .01) })
    deckAt(k, .91, -1.8, () => { k.lathe([[.1, 0], [.1, .025], [.08, .04], [0, .055]], { n: 14, hi: [1] }); k.at(.03, .05, 0, () => bent(k, [[-.05, 0, .0], [-.05, .04, 0], [.05, .04, 0], [.05, 0, 0]], .01), [0, .6, 0]); bent(k, [[.14, 0, -.1], [.14, .07, -.1], [.14, .07, .1], [.14, 0, .1]], .012) })
    // the blister: two soft lobes, the wide one behind
    deckAt(k, .885, -2.28, () => { const P = [[-.12, .2], [0, .235], [.1, .2], [.13, .1], [.13, -.02], [.155, -.1], [.14, -.2], [.05, -.245], [-.08, -.24], [-.15, -.18], [-.16, -.06], [-.14, .06]]; k.loft([{ y: -.01, p: P }, { y: .045, p: P }, { y: .075, p: P.map(([x, z]) => [x * .88, z * .92]), hi: true }, { y: .085, p: P.map(([x, z]) => [x * .6, z * .7]) }]) }); deckAt(k, .7, -2.2, () => bent(k, [[0, 0, -.1], [0, .05, -.08], [0, .05, .08], [0, 0, .1]], .011))
  })
  // the door with its hinges, handles and the two long rods that lock it
  deckAt(k, 0, -1.9, () => { k.plate(rect(1.42, .44), .014, { b: .006 }); k.one(() => { for (const x of [-.5, 0, .5]) k.at(x, .03, .235, () => A.brick(k, .09, .03, .06)); for (const x of [-.36, .36]) { k.at(x, .014, -.05, () => bent(k, [[-.05, 0, 0], [-.045, .04, 0], [.045, .04, 0], [.05, 0, 0]], .009)); k.at(x * 1.55, .02, -.16, () => bent(k, [[-.1, 0, .01], [-.1, .025, 0], [.12, .025, 0], [.12, 0, 0]], .009)) } }) })
  deckAt(k, 0, -2.37, () => { k.plate(rect(1.42, .44), .016, { b: .006 }); k.one(() => { k.at(0, .018, 0, () => A.brick(k, 1.32, .004, .37, { m: 'ink' })); A.begin(k, 'main'); for (let i = 0; i < 18; i++) { const z = -.175 + i * .0206; k.quad([-.65, .028, z + .006], [.65, .028, z + .006], [.65, .028, z - .006], [-.65, .028, z - .006], [0, 1, 0]) } for (const x of [-.22, .22]) k.at(x, .032, 0, () => A.brick(k, .018, .01, .37)) }) })
}
/** The tail: two lamps in thick tubes at the corners, the basket of wire mesh with the rolled sheet and the staff of the rammer, rings to lift by, the towing hook between two eyes. */
export function chaffeeBack(k, { roll = true } = {}) {
  k.mirror(() => {
    k.at(.93, 1.11, -2.6, () => { Z(k, [[.065, 0], [.065, -.14], [.05, -.14], [.05, -.1]], { n: 14, hi: [1] }); Z(k, [[.05, -.1], [0, -.1]], { n: 10, m: 'glow' }) }); bent(k, [[.68, 1.2, -2.65], [.68, 1.19, -2.71], [.68, 1.11, -2.71], [.68, 1.1, -2.65]], .015); k.at(.66, .98, -2.69, () => A.brick(k, .02, .1, .1)); A.on(k, [.45, .68, -2.4], [0, -.693, -.721], () => { k.at(0, .05, .02, () => X(k, [[.045, -.018], [.045, .018], [.022, .018]], { n: 10 })) }, [0, 1, 0])
  })
  // the basket: a frame and crossed wires
  k.at(0, 1.03, -2.715, () => { k.one(() => { for (const y of [-.06, .06]) k.at(0, y, 0, () => A.brick(k, 1.28, .016, .02)); for (const x of [-.64, -.21, .21, .64]) k.at(x, 0, 0, () => A.brick(k, .018, .13, .016)); for (let i = 0; i < 26; i++) for (const s of [1, -1]) k.at((i - 12.5) * .049, 0, .004, () => A.brick(k, .004, .145, .003, { m: 'frame' }), [0, 0, s * .6]) }); k.at(0, -.065, .03, () => A.brick(k, 1.28, .008, .07)) })
  if (roll) uni(k, 0, 1.06, -2.745, () => A.bedroll(k, 1.95, .16, 'trim'))
  k.at(-.64, .935, -2.7, () => X(k, [[0, 0], [.02, 0], [.02, 1.2], [.035, 1.2], [.035, 1.28], [0, 1.28]], { n: 7, m: 'metal' }))
  A.on(k, [0, .62, -2.34], [0, -.693, -.721], () => { k.box(.26, .05, .2, { b: .01 }); k.at(0, .07, .0, () => A.brick(k, .1, .09, .11)); k.tube([[0, .1, .05], [0, .17, .05], [0, .2, 0], [0, .17, -.05], [0, .11, -.05]], .022, { n: 6, step: 1 }); k.one(() => { for (const x of [-.1, .1]) for (const z of [-.07, .07]) k.at(x, .025, z, () => k.lathe([[.016, 0], [0, .015]], { n: 5 })) }) }, [0, 1, 0])
}
/** The covers over the tracks, level with a bent piece at each end, and the thin plates that stand between them and the hull. */
export function chaffeeFenders(k, { ribs = [1.42, .73, -.5, -1.17, -1.75] } = {}) {
  k.mirror(() => {
    const F = [[1.72, 1.21, 1.0], [1.94, 1.213, 1.0], [2.16, 1.07, 1.0], [2.3, .87, 1.0]], B = [[1.72, 1.21, 1.1], [-2.38, 1.21, 1.1], [-2.56, 1.1, 1.0], [-2.67, .93, 1.0]], lay = L => skin(k, L.map(([z, y, x]) => [[x, y, z], [1.49, y, z], [1.49, y - .012, z], [x, y - .012, z]]))
    lay(F); lay(B); A.begin(k); face(k, [[1.0, 1.21, 1.76], [1.0, 1.213, 1.94], [1.0, 1.07, 2.16], [1.0, .96, 2.24], [1.0, .96, 2.2]], [-1, 0, 0])
    for (const q of ribs) { const t = q > .5 ? FRONT(Math.max(q, 1.51)) - (q > 1.4 ? 0 : -.1) : DECK(q) - .04; A.begin(k); for (const s of [1, -1]) face(k, [[1.13, t, q + s * .004], [1.16, 1.21, q + s * .004], [1.46, 1.21, q + s * .004], [1.46, 1.225, q + s * .004]], [0, 0, s]) }
  })
}
/** The plates that hang over the upper half of the tracks: three a side, deeper at their ends, held by clips along the top. Returns the id of the left one. */
export function chaffeeShields(k) {
  const P = [[1.94, 1.215], [2.31, .99], [1.96, .7], [.66, .865], [-1.5, .87], [-2.28, .79], [-2.46, .98], [-2.14, 1.215]]
  let id; k.mirror(s => { k.at(1.5, 0, 0, () => A.prism(k, P, { w: .016, b: 0 })); if (s > 0) id = k.piece; k.at(1.485, 1.218, -.1, () => A.brick(k, .06, .012, 4.06)); k.one(() => { for (const z of [1.55, .98, .34, -.3, -.86, -1.42, -1.86]) k.at(1.512, 1.165, z, () => A.brick(k, .012, .09, .035)); for (const z of [.66, -.86]) k.at(1.509, 1.03, z, () => A.brick(k, .004, .31, .006, { m: 'ink' })); for (const z of [1.7, 1.25, .8, .2, -.1, -.6, -1.1, -1.7, -2.05]) k.at(1.508, 1.12, z, () => X(k, [[.012, 0], [0, .01]], { n: 5 })) }) })
  return id
}

// ---------------------------------------------------------------- the turret: its nodes stand on the middle of the ring, in metres above the ground
// from the back to the front: z of the roof edge, its height, half widths left and right; z of the widest line, its height, half widths
const T = [[-1.245, 2.1, .54, .45, -1.29, 1.77, .74, .66], [-.95, 2.165, .74, .565, -.98, 1.745, .92, .8], [-.72, 2.205, .875, .63, -.73, 1.72, 1.01, .885], [-.42, 2.21, .925, .7, -.42, 1.705, 1.05, .955], [-.1, 2.21, .935, .745, -.06, 1.7, 1.06, 1.0], [.1, 2.2, .925, .76, .17, 1.7, 1.05, 1.0], [.32, 2.13, .86, .745, .44, 1.7, .97, .94], [.5, 2.07, .74, .68, .66, 1.7, .84, .83], [.63, 2.02, .6, .58, .82, 1.7, .68, .68], [.7, 1.99, .5, .5, .9, 1.7, .54, .54]]
/** The place z along and y up on the wall of the turret, s = 1 left, -1 right, out: that far off it. */
export const turretWall = (s, z, y, out = 0) => { const f = zz => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < zz) i++; const a = T[i], b = T[i + 1], t = (zz - a[0]) / (b[0] - a[0]), g = j => lerp(a[j], b[j], t), v = (y - g(5)) / (g(1) - g(5)); return [s * lerp(g(s > 0 ? 6 : 7), g(s > 0 ? 2 : 3), v), y, lerp(g(4), g(0), v)] }, p = f(z); return out ? [p[0] + s * out * .93, p[1] + out * .36, p[2]] : p }
/** A turret of flat plates behind and a round cast front: walls that lean in, a belt below that turns in to the ring, a roof that falls to both ends, and the sheet metal box on its back. Returns the id of the walls. */
export function chaffeeTurret(k, { box = true } = {}) {
  const top = s => T.map(t => [s * t[s > 0 ? 2 : 3], t[1], t[0]]), wide = s => T.map(t => [s * t[s > 0 ? 6 : 7], t[5], t[4]]), foot = s => T.map((t, i) => { const a = lerp(-2.62, 2.5, i / (T.length - 1)) / 2 + PI / 2; return [s * Math.sin(a) * .9, 1.515, -Math.cos(a) * .9] })
  const loop = f => [...f(1), ...f(-1).reverse()], R = [foot, wide, top].map(loop)
  const nrm = (A0, B0, C0) => { const u = B0.map((x, i) => x - A0[i]), v = C0.map((x, i) => x - A0[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(x => x / l) }
  A.begin(k); const id = k.piece, n = R[0].length, L = T.length
  // the walls are smooth from plate to casting, but meet the back in an edge
  const strip = (A0, B0) => { const N = A0.map((_, i) => { const j = (i + 1) % n; let q = nrm(A0[i], A0[j], B0[j]); const c = [(A0[i][0] + A0[j][0]) / 2, 0, (A0[i][2] + A0[j][2]) / 2]; if (q[0] * c[0] + q[2] * c[2] < 0) q = q.map(x => -x); return q }); A0.forEach((_, i) => { const j = (i + 1) % n, hard = i === L - 1 || i === n - 1, P = (i + n - 1) % n, Q = (i + 1) % n, mix = (a, b) => { const s = a.map((x, q) => x + b[q]), l = Math.hypot(...s); return s.map(x => x / l) }, na = hard || P === L - 1 || P === n - 1 ? N[i] : mix(N[i], N[P]), nb = hard || Q === L - 1 || Q === n - 1 ? N[i] : mix(N[i], N[Q]), w = nrm(A0[i], A0[j], B0[j]), ok = w[0] * N[i][0] + w[1] * N[i][1] + w[2] * N[i][2] > 0; ok ? k.quad(A0[i], A0[j], B0[j], B0[i], [na, nb, nb, na]) : k.quad(B0[i], B0[j], A0[j], A0[i], [na, nb, nb, na]) }) }
  strip(R[1], R[2]); A.begin(k); strip(R[0], R[1])
  // the roof in strips from side to side
  A.begin(k); const l = top(1), r = top(-1); for (let i = 0; i + 1 < L; i++) face(k, [l[i], l[i + 1], r[i + 1], r[i]], [0, 1, 0]); A.begin(k); face(k, R[1].filter((_, i) => i < 5 || i > n - 6), [0, -1, 0])
  if (box) {
    // the box: its lid slopes on from the roof, its sides lean in, a latch in the middle and a strap at each side
    const P = (z, y0, y1, w0, w1) => [[w0[0], y0, z], [w1[0], y1, z], [-w1[1], y1, z], [-w0[1], y0, z]]; skin(k, [P(-1.27, 1.785, 2.085, [.72, .64], [.545, .455]), P(-1.62, 1.76, 1.995, [.56, .5], [.42, .35])]); k.at(0, 0, 0, () => skin(k, [[[.57, 2.1, -1.25], [-.48, 2.1, -1.25], [-.48, 2.085, -1.25], [.57, 2.085, -1.25]], [[.44, 2.008, -1.635], [-.37, 2.008, -1.635], [-.37, 1.99, -1.635], [.44, 1.99, -1.635]]]))
    k.at(.02, 1.9, -1.615, () => { A.brick(k, .05, .05, .02); k.at(0, .06, -.002, () => A.brick(k, .03, .12, .015)); k.at(0, -.06, 0, () => A.brick(k, .035, .07, .012)) }, [-.13, 0, 0])
  }
  return id
}
/** What is on and around that turret: the commander's cupola with six blocks of glass, the loader's door, periscope, fan, the plug of the smoke mortar, the spotlight, the pistol port, loops, the aerial on its bracket, the heavy machine gun on three legs. */
export function chaffeeRoof(k, { mg = true, spot = true } = {}) {
  const y = 2.2
  k.at(.5, y, -.43, () => {
    k.lathe([[.45, 0], [.44, .02], [.345, .115], [.315, .125]], { n: 26, hi: [0] }); k.lathe([[.32, .12], [.32, .14], [.27, .155], [.12, .19], [0, .195]], { n: 22, hi: [1], soft: true })
    for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => A.on(k, [0, .068, .395], [0, .7, .72], () => { k.plate(A.oblong(.2, .085, .035), .014, { b: 0 }); k.at(0, .016, 0, () => k.plate(A.oblong(.155, .045, .02), .004, { m: 'glass', b: 0 })) }), [0, i * PI / 3 + PI / 2 + .1, 0])
    k.at(0, .18, .13, () => A.brick(k, .24, .05, .1)); k.at(0, .2, .0, () => bent(k, [[-.06, -.01, 0], [-.05, .04, 0], [.05, .04, 0], [.06, -.01, 0]], .01))
    k.at(0, .14, -.38, () => { X(k, [[0, -.2], [.035, -.2], [.035, .2], [0, .2]], { n: 10 }); for (const x of [-.17, .17]) { k.at(x, -.02, 0, () => A.brick(k, .05, .11, .08)); k.at(x, .01, .1, () => A.brick(k, .05, .03, .2)) } })
  })
  // the door to the right of it, hinged at its front edge
  const D = [[.05, -.9], [.042, -.72], [.02, -.21], [-.7, -.21], [-.589, -.72], [-.55, -.9]], dy = z => (z < -.72 ? 2.205 + (z + .72) * .174 : 2.207)
  k.one(() => { for (const P of [[D[0], D[1], D[4], D[5]], [D[1], D[2], D[3], D[4]]]) skin(k, [P.map(([x, z]) => [x, dy(z) + .002, z]), P.map(([x, z]) => [x, dy(z) + .02, z])]) }); k.one(() => { for (const x of [-.1, -.36, -.62]) k.at(x, 2.235, -.2, () => X(k, [[0, -.05], [.022, -.05], [.022, .05], [0, .05]], { n: 7 })); k.at(-.36, 2.235, -.2, () => X(k, [[.01, -.3], [.01, .3]], { n: 5 })) }); k.at(-.12, 2.215, -.74, () => bent(k, [[0, 0, 0], [.02, .04, 0], [.14, .04, .04]], .012)); k.at(-.3, 2.222, -.55, () => k.lathe([[.03, 0], [.03, .012], [0, .015]], { n: 9 }))
  k.at(-.24, 2.205, -.04, () => k.lathe([[.14, 0], [.14, .02], [.115, .025], [.115, .05], [.09, .065], [0, .07]], { n: 16, hi: [3] }))
  // on the sloping front of the roof: periscope of the gunner, mortar, the sight of the commander
  const on = (x, z, fn) => A.on(k, [x, z > .5 ? 2.07 - (z - .5) * .39 : 2.2 - (z - .1) * .32, z], [0, .952, .305], fn)
  on(.58, .36, () => { k.plate(A.oblong(.15, .26, .07), .022, { b: .008 }); k.at(0, .05, .02, () => A.brick(k, .12, .07, .13)); k.at(0, .055, .087, () => A.brick(k, .09, .035, .004, { m: 'glass' })) }); on(-.5, .42, () => { k.plate(A.oblong(.17, .25, .08), .03, { b: .01 }); k.at(0, .03, .02, () => A.brick(k, .09, .006, .1, { m: 'frame' })) }); on(.1, .56, () => { for (const x of [-.03, .03]) k.at(x, .03, 0, () => A.brick(k, .012, .06, .012)) })
  for (const [x, z] of [[.83, .2], [-.64, .2], [-.3, -1.1]]) k.at(x, z > 0 ? 2.15 : 2.13, z, () => bent(k, [[-.03, 0, 0], [-.03, .05, 0], [0, .07, 0], [.03, .05, 0], [.03, 0, 0]], .012))
  if (spot) k.at(.88, 2.2, .1, () => { bent(k, [[0, -.02, 0], [0, .12, 0]], .014); k.at(0, .18, 0, () => { Z(k, [[0, -.1], [.05, -.085], [.08, -.02], [.08, .04], [.07, .045]], { n: 14, hi: [3] }); Z(k, [[.07, .035], [0, .04]], { n: 12, m: 'glass' }); bent(k, [[0, 0, -.1], [0, -.03, -.16]], .01) }) })
  // right wall: the pistol port with its thick frame, a bracket and a loop; left wall: the loop at the back and the aerial
  const at = (s, z, v, fn, up) => { const a = turretWall(s, z, v), b = turretWall(s, z + .05, v), c = turretWall(s, z, v + .05), u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) * (n[0] * s < 0 ? -1 : 1); A.on(k, a, n.map(x => x / l), fn, up) }
  at(-1, -.8, 1.95, () => { const P = [[-.13, .15], [.13, .15], [.15, .08], [.1, -.13], [.06, -.16], [-.06, -.16], [-.1, -.13], [-.15, .08]]; k.plate(P.map(([a, b]) => [a * 1.14, b * 1.1]), .02, { b: .008 }); k.at(0, .018, 0, () => k.plate(P, .03, { b: .012 })); k.at(0, .05, .15, () => X(k, [[0, -.11], [.022, -.11], [.022, .11], [0, .11]], { n: 8 })); k.at(.0, .05, .02, () => bent(k, [[-.035, 0, 0], [-.03, .03, 0], [.03, .03, 0], [.035, 0, 0]], .009)) })
  at(-1, -1.13, 1.96, () => { k.at(0, .04, 0, () => A.brick(k, .1, .09, .12)); k.at(0, .087, .0, () => A.brick(k, .07, .004, .09, { m: 'ink' })) }); for (const [s, z, v] of [[-1, -1.19, 1.84], [1, -1.19, 1.84], [1, .42, 1.95], [-1, .42, 1.95]]) at(s, z, v, () => bent(k, [[0, 0, .05], [0, .045, .04], [0, .06, 0], [0, .045, -.04], [0, 0, -.05]], .012))
  for (const s of [1, -1]) at(s, .6, 1.86, () => k.plate(oval(.075, .045, 14), .012, { b: .005 }))
  at(1, -1.1, 1.98, () => { k.at(0, .1, 0, () => A.brick(k, .14, .22, .016)); k.at(0, .05, -.05, () => A.brick(k, .016, .1, .1)) }, [0, 1, 0]); const q = turretWall(1, -1.1, 1.98, .15); uni(k, q[0], q[1] + .01, q[2], () => { mastBase(k); k.at(0, .2, 0, () => k.lathe([[.045, 0], [.04, .3], [.02, .33], [.013, 1.9], [0, 1.9]], { n: 6, m: 'frame' })) })
  if (mg) k.at(-.24, 2.15, -1.0, () => {
    // three flat legs to a socket; the gun looks back and a little up, as it was carried
    for (const a of [.3, 2.5, 4.4]) k.at(0, 0, 0, () => { k.at(0, .19, .1, () => A.brick(k, .04, .44, .016), [-.42, 0, 0]); k.at(0, .008, .2, () => A.brick(k, .09, .016, .09)) }, [0, a, 0]); k.lathe([[.0, .28], [.032, .28], [.038, .42], [.038, .5], [0, .5]], { n: 10 })
    uni(k, 0, .44, 0, () => A.browning(k, { h: .12, tip: -.16 }), [0, PI - .35, 0])
  })
}
/** The round shield of the 75 mm in its mount M64: a wide rounded slab, a collar for the gun, two loops on top, the port of the sight on the left and the small machine gun low on the right. Draw it at the trunnions, [1.82, .67] m. */
export function shieldM64(k) {
  const S = [[.02, .3], [.13, .305], [.22, .27], [.29, .19], [.335, .09], [.345, 0], [.33, -.07], [.26, -.15], [.13, -.215], [.04, -.225]], row = (x, e) => S.map(([z, y]) => [x, y * (1 - e * .22), .02 + (z - .02) * (1 - e)])
  k.one(() => { skin(k, [row(-.51, .62), row(-.495, .3), row(-.45, .1), row(-.37, 0), row(.37, 0), row(.45, .1), row(.495, .3), row(.51, .62)], { soft: true }); Z(k, [[.22, .28], [.17, .335], [.115, .4], [.084, .5], [.076, .66], [.06, .662]], { n: 18, soft: true }) })
  // the dark gap between it and the turret
  k.at(0, .03, -.01, () => A.prism(k, [[.05, .15], [.05, -.22], [-.05, -.22], [-.05, .15]], { w: .98, b: 0, m: 'ink' }))
  k.mirror(() => k.at(.3, .3, .13, () => k.tube([[-.035, -.02, 0], [-.035, .04, 0], [0, .075, 0], [.035, .04, 0], [.035, -.02, 0]], .016, { n: 6, step: 1 })))
  k.at(.27, .14, .29, () => { Z(k, [[.065, -.03], [.055, .02], [.03, .025]], { n: 14, soft: true }); Z(k, [[.03, .022], [0, .018]], { n: 9, m: 'ink' }) }); k.at(-.27, -.1, .28, () => { A.brick(k, .09, .08, .1); Z(k, [[.022, 0], [.022, .2], [.012, .2], [0, .18]], { n: 7, m: 'frame' }) })
}
/** The thin 75 mm M6, 2.95 m long, from its collar on, with the ring of the first guns behind the muzzle if ring is set. Returns its mouth. */
export function gunM6(k, { tip = 2.08, ring = false } = {}) {
  Z(k, [[.058, .6], [.056, 1.2], [.052, tip - .01], [.049, tip], [.0375, tip], [.0375, tip - .06]], { n: 16, hi: [2] }); Z(k, [[.0375, tip - .05], [0, tip - .05]], { m: 'ink', n: 12 }); if (ring) Z(k, [[.053, tip - .55], [.06, tip - .55], [.06, tip - .5], [.053, tip - .5]], { n: 16 })
  return { mouth: [[0, 0, tip * M]] }
}
const TRUNNION = [1.82, .67]
// M24 number 3 of the 81st Cavalry Reconnaissance Squadron, 1st Armored Division, in the ruins of Vergato near Bologna, 14 April 1945: low and flat, a thin gun in a round shield, the cupola on the left and the box on the turret's back; white star in a broken ring and a 3 in outline; plates over the tracks, rolled blankets along the hull, two crates by the left lamp.
models['us-chaffee-m24'] = { family: 'us-chaffee', real: true, paint: OLIVE, build(rig, u) {
  chaffeeGear(rig)
  rig.add('body', null, k => met(k, () => {
    chaffeeHull(k); chaffeeNose(k); chaffeeDeck(k); chaffeeBack(k); chaffeeFenders(k)
    // three lines of pale stencil on the front part of the left plate; the photograph shows where they stand, not what they say
    smallPrint(k, chaffeeShields(k), [[[0, .13], [.22, .29], [.35, .6]], [[.13, .18], [.35, .61]], [[0, .05], [.09, .23], [.45, .56]]], (a, b) => [1.508, .905 + b, 1.97 - a], { h: .024, gap: .06 })
    // left: a grey tube and a bag, the long roll with its straps, a second bag, the box behind, spare shoes
    const roll = (x, z, l, r, m, y = 1.21) => uni(k, x, y, z, () => A.bedroll(k, l * M, r * M, m), [0, PI / 2, 0])
    k.at(1.3, 1.29, 0, () => Z(k, [[0, 1.16], [.06, 1.16], [.06, 1.56], [.045, 1.57], [0, 1.57]], { n: 11, hi: [2] })); roll(1.3, .98, .42, .095, 'trim'); roll(1.31, -.02, 1.12, .135, 'panel'); roll(1.3, -.86, .5, .13, 'trim'); k.at(1.31, 1.345, -1.33, () => k.box(.2, .27, .24, { b: .012 })); k.at(1.415, 1.345, -1.33, () => A.brick(k, .004, .17, .15, { m: 'ink' }))
    for (const z of [-1.66, -1.82, -2.03, -2.19]) k.at(1.3, 1.255, z, () => k.one(() => t72Link(k, .36, .14)))
    // right: the camouflage net in its straps, the tools on the wall in front of it
    roll(-1.31, -1.5, 1.45, .16, 'trim'); for (const [n, z, y, s] of [['shovel', .1, 1.4, .95], ['axe', .18, 1.32, .9], ['sledge', .12, 1.25, .8]]) A.on(k, [-1.14, y, z], [-1, .15, 0], () => uni(k, 0, 0, 0, () => A.tool(k, n, s), [0, PI / 2, 0]))
    // on the deck behind the turret two rolled sheets, the towing cable along the left edge of the roof, the crates in front
    for (const s of [1, -1]) uni(k, s * .97, 1.5, -1.28, () => A.bedroll(k, 1.05, .13, 'trim'), [0, PI / 2, 0]); uni(k, 0, 0, 0, () => A.cable(k, [[.66, .82, 2.06], [.8, .98, 2.24], [.93, 1.13, 1.97], [1.05, 1.36, 1.5], [1.1, 1.52, .55], [1.1, 1.525, -.6], [1.1, 1.52, -1.55], [1.1, 1.3, -2.38], [1.0, 1.25, -2.55], [.8, 1.2, -2.69]].map(p => p.map(v => v * M)), { r: .034 }))
    for (const [x, z, m] of [[.46, 2.02, 'panel'], [.44, 1.68, 'panel']]) glacisAt(k, x, z, () => { k.at(0, .13, 0, () => { k.box(.44, .2, .27, { m, b: .012 }); k.one(() => { for (const q of [-.15, .15]) k.at(q, 0, 0, () => A.brick(k, .03, .212, .282, { m: 'trim' })) }) }) })
  }))
  const tur = rig.node(null, [0, 0, 0]), g = rig.node(tur, [0, TRUNNION[0] * M, TRUNNION[1] * M])
  rig.add('turret', tur, k => {
    let id; met(k, () => { id = chaffeeTurret(k); chaffeeRoof(k) })
    for (const s of [1, -1]) {
      const at = (z, y) => (a, b) => turretWall(s, z - s * a / M, y + b / M).map(v => v * M)
      ringStar(k, .255 * M, at(-.2, 1.955), { on: id, tip: .6, rim: .66, gaps: [0, 1.25, 2.5, 3.77, 5.02].map(a => a + .35) })
      // the number: a white line around a dark figure
      wrapFigures(k, '3', .22 * M, at(-.77, 1.93), { on: id, wide: .13 * M, w: .062 * M }); wrapFigures(k, '3', .185 * M, (a, b) => turretWall(s, -.77 - s * a / M, 1.93 + b / M, .004).map(v => v * M), { on: id, wide: .1 * M, w: .026 * M, m: 'frame' })
    }
  })
  rig.main = rig.add('main', g, k => { let r; met(k, () => { shieldM64(k); r = gunM6(k) }); return r })
  return { tur }
} }
