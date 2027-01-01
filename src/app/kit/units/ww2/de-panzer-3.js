// The Panzer III from the Ausf. E to the flame tank of 1943, measured from a side photo of the maker's tests and from museum tanks. One metre is 1.7. +X is the left side; z = 0 lies .18 in front of the middle of the wheels, as in de-stug.js.
// Made to be used again: gearP3 (running gear, early and late, with wheelP3), hullP3 (tub, fighting room, engine), fendersP3, noseP3, faceP3 (driver's plate), sidesP3 (ports, aerial trough, air intakes), deckP3 (engine covers), backP3, toolsP3, turretP3, fitT3, doorP3, cupolaP3 and cupolaLate3, binP3, smokeP3, spacedT3, the guns gun37, gun50, gun75, flameP3, topP3 (turret and gun on the hull), frameAerial3, spareP3, sign3 (numbers).
import { rect } from '../../shape.js'
import { lerp } from '../../forms.js'
import * as A from './armour.js'
import { bent, painted, plain } from './rolling.js'
import { plates, wheel3 } from './de-stug.js'
import { AFRICA, GREY, YELLOW, camo43, cupola4, link4 } from './de-panzer-4.js'

export const models = {}
const PI = Math.PI
/** The head of a bolt that is shaped like a cone. */
const cone = (k, r = .045) => k.lathe([[r, 0], [r * .2, r]], { n: 7 })
/** A plain pin or tube, closed at both ends. */
const pin = (k, r, l, o = {}) => k.lathe([[0, 0], [r, 0], [r, l], [0, l]], { axis: 'z', n: 6, ...o })
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, m: 'main', ...o })

/** A round dark hole on a face that looks to +X, in as few triangles as it can be. */
const hole = (k, x, y, z, r, n = 8, m = 'ink') => { A.begin(k, m); const P = i => [x, y + Math.cos(i / n * PI * 2) * r, z + Math.sin(i / n * PI * 2) * r]; for (let i = 1; i + 1 < n; i++) k.tri(P(0), P(i), P(i + 1), [1, 0, 0]) }

// ================================================================ running gear
/** The double road wheel: a dish with six large and six small holes, a hub cap on a flange with six bolts (as wheel3 in de-stug.js, in fewer triangles). */
export function wheelP3(k, r = .442) {
  const h = .22, q = r - .088
  lx(k, [[r - .01, .05], [r, h - .02], [r - .02, h], [q, h]], { m: 'rubber' }); lx(k, [[q, -h], [r - .02, -h], [r, -.05]], { m: 'rubber' }); lx(k, [[0, .05], [r - .02, .05]], { m: 'rubber', n: 6 }); lx(k, [[0, -h + .01], [q, -h + .01]], { m: 'frame', n: 7 })
  k.one(() => lx(k, [[q, h - .005], [q * .93, h + .015], [q * .84, h - .03], [q * .42, h - .02], [q * .4, h + .035], [q * .27, h + .04], [q * .26, h + .09], [q * .17, h + .125], [0, h + .135]], { hi: [0, 4, 6] }))
  k.one(() => { for (let i = 0; i < 6; i++) { const t = (i + .25) / 6 * PI * 2, v = t + PI / 6; hole(k, h - .012, Math.cos(t) * q * .6, Math.sin(t) * q * .6, q * .13, 8); hole(k, h - .012, Math.cos(v) * q * .63, Math.sin(v) * q * .63, q * .055, 6); k.at(h + .035, Math.cos(t) * q * .335, Math.sin(t) * q * .335, () => lx(k, [[.02, 0], [0, .018]], { n: 4 })) } })
}
/** The rim of a drive wheel: two toothed rings, only the outer one with its 21 teeth; a few of the inner ones show through the links. */
const toothed = (k, r) => {
  lx(k, [[.84 * r, .1], [r, .12], [r, .22], [r - .02, .24], [.86 * r, .24]], { n: 21, hi: [2] }); lx(k, [[.84 * r, -.2], [r, -.2], [r, -.12], [.84 * r, -.12]], { n: 16 })
  k.one(() => { for (let i = 0; i < 21; i++) { const t = (i + .5) / 21 * PI * 2; k.at(.18, Math.cos(t) * r, Math.sin(t) * r, () => k.loft([{ y: -.02, p: rect(.09, .1) }, { y: .1, p: rect(.07, .044) }], { m: 'main', low: false, top: false }), [t, 0, 0]) } })
}
/** The drive wheel up to the Ausf. G: a flat disc with eight round holes and a large stepped cap. */
export function driveEarly3(k, r = .58) {
  toothed(k, r)
  lx(k, [[.93 * r, .21], [.9 * r, .245], [.58 * r, .25]], { n: 21, hi: [0] })
  lx(k, [[.6 * r, .24], [.585 * r, .29], [.53 * r, .325], [.44 * r, .325], [.41 * r, .3], [.1 * r, .305], [.09 * r, .325], [0, .325]], { n: 18, hi: [1] }); lx(k, [[0, -.19], [.86 * r, -.19]], { n: 12, m: 'frame' })
  k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .1) / 8 * PI * 2; k.at(.247, Math.cos(a) * r * .775, Math.sin(a) * r * .775, () => { lx(k, [[.108, 0], [.09, .014]], { n: 9 }); hole(k, .012, 0, 0, .092, 9) }) } })
}
/** The drive wheel from the Ausf. H on: six wide windows near the edge, a low broad cap, twelve bolts that hold the toothed ring. */
export function driveLate3(k, r = .58) {
  toothed(k, r)
  // the disc: a ring of six arms that widen to both sides, so that round windows stay open between them
  const P = [[.5, .3], [.56, .22], [.64, .17], [.72, .17], [.8, .21], [.9, .36]]
  k.one(() => { for (let i = 0; i < 6; i++) k.at(.17, 0, 0, () => k.at(0, 0, 0, () => k.plate([...P, ...[...P].reverse().map(([y, z]) => [y, -z])].map(([y, z]) => [-y * r, z * r]), .075, { b: .015 }), [0, 0, -PI / 2]), [(i + .5) / 6 * PI * 2, 0, 0]) })
  lx(k, [[.6 * r, .18], [.56 * r, .245], [.47 * r, .255], [.44 * r, .3], [.38 * r, .33], [.27 * r, .325], [.1 * r, .315], [.09 * r, .33], [.03 * r, .33], [.03 * r, .31], [0, .31]], { n: 20, hi: [3] })
  lx(k, [[0, -.19], [.66 * r, -.19]], { n: 12, m: 'frame' }); lx(k, [[.66 * r, -.12], [0, -.12]], { n: 12 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(-.15, 0, 0, () => k.at(0, .78 * r, 0, () => A.brick(k, .05, .34 * r, .3 * r)), [(i + .5) / 6 * PI * 2, 0, 0]) })
  A.studs(k, 12, .945 * r, .25, .016)
}
/** The idler up to the Ausf. G: a disc with eight round spokes that run out of a big domed hub, a round hole in every bay. */
export function idlerEarly3(k, r = .63) {
  for (const [x, s] of [[.14, 1], [-.14, 0]]) lx(k, [[r - .05, x - .05], [r, x - .05], [r, x + .04], [r - .015, x + .055], [r - .05, x + .055], [r - .055, x]], { n: s ? 22 : 14, hi: [2] })
  lx(k, [[r - .04, .12], [0, .12]], { n: 22 }); lx(k, [[0, -.16], [r - .04, -.16]], { n: 14, m: 'frame' })
  k.one(() => { for (let i = 0; i < 8; i++) k.at(.14, 0, 0, () => k.lathe([[.085, .2], [.05, r - .05]], { n: 7 }), [(i + .06) / 8 * PI * 2, 0, 0]) })
  k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .56) / 8 * PI * 2; k.at(.125, Math.cos(a) * r * .73, Math.sin(a) * r * .73, () => { lx(k, [[.1, 0], [.082, .014]], { n: 9 }); hole(k, .012, 0, 0, .084, 9) }) } })
  k.lathe([[.29, .1], [.285, .2], [.25, .27], [.17, .315], [0, .33]], { axis: 'x', n: 16, soft: true }); A.studs(k, 6, .17, .305, .02)
}
/** The idler from the Ausf. H on: two open rims on a drum with six bolts, eight thin spokes that are broad at the drum. */
export function idlerLate3(k, r = .63) {
  const H = .19, q = r - .05
  for (const [x, s] of [[.14, 1], [-.14, 0]]) {
    lx(k, [[q, x - .06], [r, x - .06], [r, x + .045], [r - .015, x + .06], [q, x + .06], [q, x - .06]], { n: s ? 22 : 16, hi: [2] })
    k.one(() => { for (let i = 0; i < 8; i++) k.at(x - .03, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-H + .03, .095], [-.3, .045], [-q - .01, .022], [-q - .01, -.022], [-.3, -.045], [-H + .03, -.095]], .07, { b: s ? .012 : 0 }), [0, 0, -PI / 2]), [(i + .25) / 8 * PI * 2, 0, 0]) })
  }
  lx(k, [[H, -.19], [H, .22], [H - .02, .25], [.03, .25], [0, .25]], { hi: [1] }); A.studs(k, 6, H * .68, .248, .024)
}
/** A return roller: a broad tyre, a sunken disc with a flat cap on it. */
const rollerP3 = (k, r = .26) => { lx(k, [[r, -.17], [r, .15], [r - .02, .17], [r - .09, .17]], { n: 15, m: 'rubber' }); lx(k, [[r - .085, .165], [r - .1, .1], [r * .42, .1], [r * .42, .15], [r * .38, .165], [0, .165]], { n: 12, hi: [3] }); lx(k, [[0, -.17], [r, -.17]], { m: 'frame', n: 8 }); A.studs(k, 6, r * .27, .16, .014) }
/** The running gear, measured: six wheels on torsion bars, three rollers, the last two near together at the back. early: the drive wheel, idler, roller places and narrow track (36 cm) of the Ausf. E to G; else those of 1941 on (40 cm). */
export const gearP3 = (rig, { early = false, w = early ? .61 : .68 } = {}) => {
  const at = Array.from({ length: 6 }, (_, i) => 2.25 - i * .972), y = .58
  return A.gear(rig, {
    half: 2.12, w, pitch: .204, in: .05, link: link4, sag: .014, road: [{ at, y, r: .442, look: wheelP3 }],
    sprocket: early ? { at: [3.46, 1.235], r: .59, look: driveEarly3 } : { at: [3.58, 1.2], r: .59, look: driveLate3 },
    idler: early ? { at: [-3.8, 1.39], r: .62, look: idlerEarly3 } : { at: [-3.76, 1.36], r: .62, look: idlerLate3 },
    rollers: { at: early ? [[1.53, 1.83], [-.235, 1.83], [-1.89, 1.84]] : [[2.07, 1.7], [-.2, 1.78], [-1.89, 1.82]], r: .258, look: rollerP3 },
    still: k => {
      // arms, the stops with their two cheeks above them, dampers at both ends, the arms of the rollers
      k.one(() => at.forEach((q, i) => { k.at(-.3, y + .1, q + .22, () => A.brick(k, .12, .16, .56, { m: 'main' }), [.42, 0, 0]); k.at(-.3, y + .2, q + .46, () => lx(k, [[.13, 0], [.12, .2], [0, .2]], { n: 8 })) ; if (i < 5) k.at(-.4, y + .42, q - .5, () => { for (const x of [-.08, .08]) k.at(x, 0, 0, () => A.prism(k, [[-.1, 0], [.14, 0], [.03, .3], [-.05, .3]], { w: .03, b: 0 })); A.brick(k, .2, .1, .2) }) }))
      for (const q of [at[0] + .36, at[5] + .5]) k.at(-.36, y + .22, q, () => k.lathe([[0, 0], [.05, 0], [.05, .2], [.085, .22], [.085, .9], [.06, .94], [0, .94]], { n: 9, hi: [3] }))
      k.one(() => { for (const [z, h] of early ? [[1.53, 1.83], [-.235, 1.83], [-1.89, 1.84]] : [[2.07, 1.7], [-.2, 1.78], [-1.89, 1.82]]) k.at(-.52, h, z, () => lx(k, [[.13, 0], [.11, .1], [.06, .16], [.06, .36]], { n: 9 })) })
      // the housing of the drive at the front
      k.at(-.5, early ? 1.235 : 1.2, early ? 3.46 : 3.58, () => lx(k, [[.42, 0], [.4, .1], [.26, .2], [.22, .32]], { n: 14, m: 'frame' }))
    },
  })
}

// ================================================================ the hull
/** The height of the track guard at z, and its line from front to back. */
export const GUARD3 = [[4.39, 1.78], [3.9, 2.235], [2.2, 2.335], [.6, 2.37], [-1.3, 2.42], [-3.2, 2.42], [-4.44, 2.35], [-4.86, 1.96]]
export const guardY = z => { for (let i = 0; i + 1 < GUARD3.length; i++) { const [a, b] = [GUARD3[i], GUARD3[i + 1]]; if (z <= a[0] && z >= b[0]) return lerp(a[1], b[1], (a[0] - z) / (a[0] - b[0])) } return z > 0 ? 1.78 : 1.96 }
/** Puts fn on the track guard. */
export const onGuard = (k, x, z, fn, turn = 0) => k.at(x, guardY(z), z, fn, [0, turn, 0])
/** The track guards: nearly flat, a little higher at the back, with a flap hinged at each end and tubes across that hold them. */
export function fendersP3(k, { front = true, stays = [2.1, .5, -1.0, -2.75] } = {}) {
  k.mirror(() => {
    const L = front ? GUARD3.slice(1, -1) : GUARD3.slice(1, -1)
    bent(k, L, 1.58, 2.43, .03); bent(k, L, 2.43, 2.475, .11); if (front) { bent(k, GUARD3.slice(0, 2), 1.6, 2.43, .03); bent(k, GUARD3.slice(0, 2), 2.43, 2.475, .1) } bent(k, GUARD3.slice(-2), 1.6, 2.43, .03); bent(k, GUARD3.slice(-2), 2.43, 2.475, .1)
    k.one(() => { for (const z of [3.86, -4.4]) for (let i = 0; i < 6; i++) k.at(1.72 + i * .13, guardY(z), z, () => k.lathe([[.016, 0], [0, .02]], { n: 4 })) })
    k.one(() => { for (const z of stays) onGuard(k, 1.66, z, () => { k.at(0, .05, 0, () => pin(k, .03, .7, { axis: 'x' })); k.at(.68, .03, 0, () => A.brick(k, .1, .07, .1)) }) })
  })
}
/** The hull without its details: the tub, the fighting room with its flat roof, the engine room that falls away to the back. late: the nose with the long side plates to tow it by, and the later tail. */
export const HULL3 = { roof: 2.79, half: 1.63, nose: [[2.3, 2.2], [3.62, 2.085], [4.15, 1.62], [3.82, .8], [3.5, .66], [2.3, .66]] }
export function hullP3(k, { late = false } = {}) {
  A.prism(k, HULL3.nose, { w: 3.18, b: .035 })
  plain(k, () => A.prism(k, [[2.4, 2.2], [2.4, .67], [-3.6, .67], [-4.3, 1.0], [-4.42, 1.5], [-4.25, 2.2]], { w: 3.16, b: .03 }))
  A.prism(k, [[2.25, 2.79], [2.36, 2.1], [-1.46, 2.1], [-1.46, 2.79]], { w: 3.26, b: .03 })
  if (late) A.prism(k, [[-1.44, 2.1], [-1.44, 2.77], [-3.5, 2.68], [-4.56, 2.37], [-4.72, 2.12], [-4.58, 2.08], [-4.74, 1.56], [-4.42, 1.52], [-4.1, 2.1]], { w: 3.25, b: .03 })
  else A.prism(k, [[-1.44, 2.1], [-1.44, 2.77], [-3.12, 2.7], [-4.46, 2.34], [-4.6, 1.94], [-4.5, 1.93], [-4.2, 2.1]], { w: 3.25, b: .03 })
  if (late) k.mirror(() => k.at(1.585, 0, 0, () => { A.prism(k, [[3.5, 2.04], [3.68, 2.06], [4.2, 1.69], [4.33, 1.55], [4.28, 1.36], [3.86, .84], [3.5, .74]], { w: .1, b: .02 }); k.at(0, 1.5, 4.19, () => { for (const s of [1, -1]) lx(k, s > 0 ? [[.09, .051], [0, .054]] : [[0, -.054], [.09, -.051]], { m: 'ink', n: 10 }) }) }))
}
/** Puts fn on the front deck, on the steep plate below it (v: 0 above to 1 below), on the nose plate, on the driver's plate, on the side wall (s: 1 left, -1 right) and on the engine room. */
export const onDeckP3 = (k, x, z, fn, up) => A.on(k, [x, 2.2 - (z - 2.3) * .087, z], [0, .996, .087], fn, up)
export const onSlopeP3 = (k, x, v, fn, up) => A.on(k, [x, lerp(2.085, 1.62, v), lerp(3.62, 4.15, v)], [0, .752, .66], fn, up)
export const onNoseP3 = (k, x, y, fn, up) => A.on(k, [x, y, 4.15 - (1.62 - y) * .4024], [0, -.373, .928], fn, up)
export const onFaceP3 = (k, x, y, fn, d = 0) => A.on(k, [x, y, 2.25 + (2.79 - y) * .1594 + d], [0, .157, .9875], fn)
export const onSideP3 = (k, s, z, y, fn) => A.on(k, [1.63 * s, y, z], [s, 0, 0], fn)
export const onEngineP3 = (k, x, z, fn, late) => { const b = late ? -3.5 : -3.12, c = late ? [-4.56, 2.37, 2.68] : [-4.46, 2.34, 2.7], f = z > b; A.on(k, [x, f ? lerp(2.77, c[2], (-1.44 - z) / (-1.44 - b)) : lerp(c[2], c[1], (b - z) / (b - c[0])), z], f ? [0, 1, -.043] : [0, .963, -.27], fn) }

/** A pair of hinge plates. */
const hinge = (k, w = .17) => { k.at(0, .012, .06, () => A.brick(k, w, .03, .12)); k.at(0, .012, -.06, () => A.brick(k, w, .03, .12)); k.at(-w / 2, .035, 0, () => pin(k, .024, w, { axis: 'x', n: 5 })) }
/** What lies on the front: two hatches over the brakes. early: two leaves each, hinged at the front and at the back; else one leaf each, and two armoured scoops on the steep plate. lamps: 'bare', 'cased' or none. links: how many spare links hang side by side on the nose plate, upper: on the steep plate, each with the bar that holds them. plated: the thicker plates welded on the nose of the flame tank, which end in a step. */
export function noseP3(k, { early = false, lamps = true, links = 0, clevis = early, upper = 0, plated = false } = {}) {
  if (plated) { onSlopeP3(k, 0, .42, () => k.plate(rect(2.94, .54), .02, { b: .006 })); onSlopeP3(k, 0, .92, () => k.plate(rect(2.94, .13), .05, { b: .012 })) }
  k.mirror(() => {
    onDeckP3(k, .72, early ? 3.06 : 3.0, () => {
      if (early) for (const z of [.23, -.23]) k.at(0, 0, z, () => k.plate(rect(1.02, .44, .03), .02, { b: .008 })); else k.plate(rect(1.02, .96, .03), .02, { b: .008 })
      k.one(() => { for (const x of [-.27, .27]) for (const z of early ? [.44, -.44] : [.46]) k.at(x, .02, z, () => hinge(k)) })
      if (early) k.at(.06, .02, .06, () => A.brick(k, .06, .05, .16)); else k.at(0, .02, -.34, () => A.handle(k, .24, .06))
    })
    if (!early) onSlopeP3(k, 1.02, .5, () => { k.plate(rect(.42, .5, .05), .03, { b: .01 }); k.one(() => { for (const x of [-.16, .16]) for (const z of [-.2, .2]) k.at(x, .03, z, () => cone(k, .03)) }); k.at(0, .0, .04, () => { k.loft([{ y: 0, p: A.oblong(.26, .36, .12) }, { y: .16, p: A.oblong(.24, .34, .11) }, { y: .24, p: A.oblong(.16, .2, .07).map(([x, z]) => [x, z + .05]), hi: 1 }], { m: 'main' }); k.at(0, .1, -.175, () => A.brick(k, .17, .12, .02, { m: 'ink' })) }) })
    if (lamps) onSlopeP3(k, 1.36, early ? .22 : .5, () => { k.plate(rect(.16, .16), .03, { b: .01 }) })
    if (lamps) k.at(1.36, early ? 1.98 : 1.84, early ? 3.78 : 3.92, () => { k.at(0, .12, 0, () => A.brick(k, .06, .26, .07)); k.at(0, .32, 0, () => { k.lathe([[0, -.17], [.07, -.15], [.13, -.06], [.14, .05], [.125, .07]], { axis: 'z', n: 14, hi: [3] }); k.lathe(early ? [[.13, .06], [.1, .1], [0, .11]] : [[.125, .06], [0, .085]], { axis: 'z', n: 14, m: early ? 'main' : 'glass' }); if (early) k.at(0, 0, .112, () => A.brick(k, .13, .03, .01, { m: 'ink' })) }) })
    // the clevises to tow it by, with their pins
    if (clevis) k.at(1.27, 1.56, 4.14, () => { k.one(() => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => A.prism(k, [[-.28, .26], [-.02, .16], [.12, .04], [.1, -.1], [-.1, -.3]], { w: .05, b: .01 })) }); k.at(-.17, -.02, .03, () => pin(k, .04, .34, { axis: 'x', m: 'metal' })) })
  })
  if (links) onNoseP3(k, 0, 1.2, () => { A.spareTrack(k, links, link4, .62, .204, { bar: false }); k.at(0, .2, -.02, () => A.brick(k, links * .212 + .2, .05, .1)); k.one(() => { for (const s of [1, -1]) k.at(s * (links * .106 + .07), .1, -.02, () => A.brick(k, .05, .2, .1)) }) })
  if (upper) onSlopeP3(k, 0, .5, () => { A.spareTrack(k, upper, link4, .5, .204, { bar: false }); k.at(0, .2, 0, () => A.brick(k, upper * .212 + .2, .05, .09)) })
}

/** The driver's visor: a block that can be let down, a slit under its brow, two small holes above it for a periscope. */
const visorP3 = k => { k.at(0, 0, -.02, () => k.plate(rect(.84, .34, .04), .05, { b: .015 })); A.on(k, [0, .04, .06], [0, 1, 0], () => A.prism(k, [[-.1, 0], [-.1, .06], [.02, .15], [.1, .13], [.1, 0]].map(([z, y]) => [z, y]), { w: .8, b: .02 }), [0, 0, 1]); k.at(0, .055, -.095, () => A.brick(k, .6, .02, .05, { m: 'ink' })); k.at(0, .04, -.17, () => A.brick(k, .74, .06, .07)) ; k.one(() => { for (const x of [-.08, .08]) k.at(x, .0, .25, () => k.lathe([[.03, .004], [0, .004]], { n: 8, m: 'ink' })) }) }
/** The machine gun in its ball. box: in the frame of the early tanks; else the round one. */
const ballP3 = (k, { box = true, gun = true, up = .1 } = {}) => {
  if (box) { k.plate(A.oblong(.56, .58, .1), .07, { b: .025 }); k.at(0, .072, -.02, () => k.plate(rect(.38, .36, .03), .006, { m: 'ink', b: 0 })); k.one(() => { for (const x of [-.2, .2]) k.at(x, .07, .22, () => cone(k, .035)) }); k.lathe([[.17, .06], [.15, .12], [.1, .17], [0, .18]], { n: 14, soft: true }) } else k.lathe([[.32, 0], [.31, .06], [.24, .14], [.14, .2], [0, .21]], { n: 18, soft: true })
  if (gun) k.at(0, .1, 0, () => { k.lathe([[.042, 0], [.042, .46], [.05, .47], [.05, .52], [.024, .53], [.024, .58], [0, .58]], { n: 8, m: 'frame' }) }, [up, 0, 0])
}
/** The upright plate before the driver: his visor on the left, a machine gun on the right. spaced: the extra plate that stands a hand's width before it, with a round hole and a stepped window. ball: 'box' or 'round', gun: whether the barrel is in it. links: spare links between the two, behind a bar. */
export function faceP3(k, { spaced = false, ball = 'box', gun = true, links = 0 } = {}) {
  onFaceP3(k, .78, 2.47, () => visorP3(k)); onFaceP3(k, -1.06, 2.47, () => ballP3(k, { box: ball === 'box', gun }))
  k.at(.78, 2.2, 2.46, () => A.brick(k, 1.1, .07, .08, { foot: true }))
  if (!spaced) return
  // two halves that meet over and under the round hole; local x runs to the right of the tank
  const C = [1.07, 0], R = .2, arc = (a, b) => Array.from({ length: 9 }, (_, i) => { const t = lerp(a, b, i / 8); return [C[0] + Math.sin(t) * R, C[1] + Math.cos(t) * R] }), h = .345, W = 1.62
  A.on(k, [0, 2.5, 2.53], [0, .1, .995], () => {
    k.one(() => {
      k.plate([[C[0], h], [W, h], [W, -h], [C[0], -h], ...arc(PI, 0)], .055, { b: .012 })
      k.plate([[C[0], -h], [-.28, -h], [-.28, -.2], [-.36, -.13], [-.36, .1], [-.52, .13], [-.52, .2], [-.6, .26], [-.94, .26], [-1.02, .2], [-1.02, .12], [-1.19, .09], [-1.19, -.16], [-1.26, -.22], [-1.26, -h], [-W, -h], [-W, h], [C[0], h], ...arc(0, -PI)], .055, { b: .012 })
    })
    k.one(() => { for (const f of [.03, .17, .29, .42, .58, .66, .84, .97]) k.at(W - f * 2 * W, .05, .28, () => cone(k, .036)); for (const f of [.03, .22, .31, .42, .93]) k.at(W - f * 2 * W, .05, -.28, () => cone(k, .036)) })
  })
  k.mirror(() => plates(k, [[1.56, 2.16, 2.56], [1.62, 2.16, 2.56], [1.62, 2.16, 2.34], [1.56, 2.16, 2.34], [1.56, 2.83, 2.49], [1.62, 2.83, 2.49], [1.62, 2.8, 2.24], [1.56, 2.8, 2.24]], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], { b: 0 }))
  k.at(.78, 2.19, 2.62, () => A.brick(k, 1.02, .09, .1, { foot: true }))
  if (links) A.on(k, [-.3, 2.5, 2.585], [0, .1, .995], () => { A.spareTrack(k, links, link4, .5, .204, { bar: false }); k.at(0, .18, 0, () => A.brick(k, links * .212 + .08, .05, .09)) })
}
/** A vision port: a thick flap that leans out at its foot, with a slit when one looks through it, two bolts above. */
export const portP3 = (k, w = .56, h = .36, { slit = true, bolts = 2 } = {}) => { k.loft([{ y: 0, p: A.oblong(w, h, .06) }, { y: .05, p: A.oblong(w, h, .06) }, { y: .11, p: A.oblong(w * .78, h * .5, .04).map(([x, z]) => [x, z - h * .17]), hi: 1 }], { m: 'main' }); if (slit) k.at(0, .112, -h * .14, () => A.brick(k, w * .44, .012, .026, { m: 'ink' })); k.one(() => { if (bolts) for (const x of [-.1, .1]) { k.at(x, 0, h / 2 + .08, () => cone(k, .036)); if (bolts > 2) k.at(x, 0, -h / 2 - .08, () => cone(k, .036)) } }) }
/** The sides of the hull: a port for each man in front, the air intakes over the track guards, the pot of the aerial on the right and the wooden trough it folds into. escape: the small doors between the rollers (up to the Ausf. L). */
export function sidesP3(k, { trough = true, escape = true, aerial = 'down', intake = 'mesh', ports = [1, -1] } = {}) {
  for (const s of ports) onSideP3(k, s, 1.52, 2.5, () => portP3(k, .54, .35, { slit: s > 0 }))
  k.mirror(() => {
    plates(k, [[1.6, 2.38, -1.5], [1.78, 2.38, -1.5], [1.98, 2.56, -1.5], [1.98, 2.62, -1.5], [1.6, 2.74, -1.5], [1.6, 2.38, -3.2], [1.78, 2.38, -3.2], [1.98, 2.54, -3.14], [1.98, 2.58, -3.14], [1.6, 2.68, -3.14]], [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [0, 1, 6, 5], [1, 2, 7, 6], [2, 3, 8, 7], [3, 4, 9, 8]], { b: .015 })
    A.on(k, [1.79, 2.665, -2.32], [.3, .953, -.03], () => (intake === 'mesh' ? A.louvre(k, .34, 1.52, { kind: 'mesh', n: 9, cross: 3, rim: .05, h: .03 }) : A.louvre(k, .34, 1.52, { kind: 'mesh', n: 2, cross: 1, rim: .05, h: .04 })))
    if (escape) A.on(k, [1.585, 1.5, .62], [1, 0, 0], () => { k.plate([[.42, .2], [.42, -.2], [.3, -.26], [-.1, -.26], [-.42, -.08], [-.42, .2]], .035, { b: .012 }); k.at(.31, .03, -.02, () => { k.plate(rect(.3, .42, .03), .025, { b: .01 }); k.at(0, .03, -.19, () => pin(k, .035, .38)); k.one(() => { for (const x of [-.1, .1]) for (const z of [-.13, 0, .13]) k.at(x, .025, z, () => cone(k, .024)) }) }) })
  })
  if (trough) {
    onSideP3(k, -1, -.45, 2.6, () => { k.plate(rect(.3, .3, .03), .04, { b: .01 }); k.at(.05, .15, 0, () => lx(k, [[0, -.24], [.1, -.22], [.125, -.14], [.125, .08], [.08, .15], [.05, .2], [0, .2]], { n: 12, hi: [3] })) })
    k.at(-1.84, 2.6, -2.55, () => { A.brick(k, .2, .035, 3.0); for (const x of [-.09, .09]) k.at(x, .055, 0, () => A.brick(k, .03, .11, 3.0)) })
    k.one(() => { for (const z of [-1.3, -2.5, -3.9]) k.at(-1.84, 2.5, z, () => A.brick(k, .24, .2, .05)) })
    if (aerial === 'down') k.at(-1.8, 2.66, -.7, () => pin(k, .022, 3.2, { m: 'frame', n: 5 }), [0, PI, 0]); else k.at(-1.79, 2.64, -.45, () => { k.lathe([[.06, 0], [.05, .2], [0, .22]], { n: 8, m: 'rubber' }); k.lathe([[.026, .2], [.014, aerial], [0, aerial]], { n: 5, m: 'frame' }) })
  }
}
const cover = (k, w, l, h = .11) => { k.plate(rect(w - .14, l - .14), h * .5, { m: 'ink', b: 0 }); k.loft([{ y: h * .42, p: rect(w, l, .07) }, { y: h * .72, p: rect(w, l, .07) }, { y: h * 1.25, p: rect(w - .2, l - .2, .07), hi: true }], { m: 'main' }) }
/** The engine doors: two in front, two on the slope behind. covers: armoured hoods over air slots, as on all tanks for hot lands and on the later ones. cable: the towing cable lies on them in two loops. */
export function deckP3(k, { late = false, covers = true, cable = false, wheels = false } = {}) {
  const D = (x, z, fn) => onEngineP3(k, x, z, fn, late), z0 = late ? -2.52 : -2.3, z1 = late ? -4.02 : -3.8
  k.mirror(() => {
    D(.76, z0, () => { k.plate(A.oblong(1.38, late ? 1.5 : 1.36, .06, 1), .022, { b: .008 }); k.one(() => { for (const z of [-.45, .45]) k.at(.6, .02, z, () => k.at(0, 0, 0, () => hinge(k, .2), [0, PI / 2, 0])) }); k.at(-.1, .02, late ? -.58 : -.52, () => A.handle(k, .3, .07)); if (covers) k.at(-.02, .02, .16, () => cover(k, 1.06, .66)) })
    D(.78, z1, () => { k.plate(A.oblong(1.3, late ? .86 : 1.06, .06, 1), .022, { b: .008 }); k.one(() => { for (const x of [-.36, .36]) k.at(x, .02, late ? .4 : .5, () => hinge(k)) }); k.at(0, .02, late ? -.34 : -.42, () => A.handle(k, .3, .07)); if (covers && !wheels) k.at(0, .02, .02, () => cover(k, 1.02, late ? .5 : .62, .09)) })
  })
  D(0, -1.52, () => A.brick(k, 3.2, .02, .05))
  if (cable) k.mirror(s => A.cable(k, [[.3, 2.66, -4.05], [.62, 2.56, -4.3], [1.1, 2.56, -4.25], [1.36, 2.68, -3.7], [1.34, 2.79, -2.9], [1.05, 2.83, -2.3], [.5, 2.84, -2.25], [.25 * s, 2.84, -2.7], [.5 * s, 2.79, -3.4]].map(([x, y, z]) => [x, y + .01, z]), { r: .03 }))
}
/** The back. kind: 'early' (to the Ausf. G: a lip over two flat mufflers), 'late' (a tall leaning plate, mufflers under it) or 'wade' (Ausf. M: one big muffler high on the plate, with a valve, for driving through deep water). clips: four catches with chains on the lip. mark: what is painted on the plate. */
export function backP3(k, { kind = 'early', mark, clips = false } = {}) {
  if (kind === 'early') {
    A.on(k, [0, 2.14, -4.53], [0, .33, -.944], () => { k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .25, 0, .17, () => k.lathe([[.018, 0], [0, .02]], { n: 4 })) }); k.at(.05, 0, -.03, () => k.plate([[-.18, .18], [.18, .18], [.1, -.2], [-.1, -.2]], .05, { b: .015 })); if (clips) k.one(() => { for (const x of [.55, .75, .95, 1.12]) k.at(x, .04, .02, () => { k.lathe([[.05, 0], [.05, .03], [0, .03]], { n: 8 }); k.at(0, .02, -.1, () => A.brick(k, .025, .025, .18, { m: 'metal' })) }) }) })
    k.mirror(() => {
      k.at(.68, 1.64, -4.42, () => { k.lathe([[0, -.5], [.15, -.5], [.19, -.44], [.19, .4], [.15, .48], [0, .48]], { axis: 'x', m: 'frame', n: 12, hi: [1, 3] }); k.one(() => { for (const x of [-.28, .26]) k.at(x, .06, 0, () => lx(k, [[.2, -.035], [.205, -.035], [.205, .035], [.2, .035]], { n: 12 })) }); k.tube([[.44, 0, 0], [.6, -.03, -.03], [.66, -.06, -.16], [.66, -.07, -.3]], .065, { m: 'frame', n: 8 }); k.at(.66, -.07, -.302, () => k.lathe([[0, -.002], [.045, 0]], { axis: 'z', n: 8, m: 'ink' })) }, [0, 0, -.07])
      k.at(1.34, 1.1, -4.36, () => { k.one(() => { for (const x of [-.08, .08]) k.at(x, 0, 0, () => A.prism(k, [[.16, .16], [-.1, .1], [-.18, 0], [-.1, -.1], [.16, -.18]], { w: .05, b: .01 })) }); k.at(-.16, 0, -.09, () => pin(k, .04, .32, { axis: 'x', m: 'metal' })) })
    })
  } else {
    // the plate leans out at its foot; cones of bolts in two columns on each side
    const on = (x, v, fn) => A.on(k, [x, lerp(2.08, 1.56, v), lerp(-4.58, -4.74, v)], [0, .294, -.956], fn)
    k.mirror(s => { if (kind === 'wade' || s > 0 || !mark) k.one(() => { for (const x of [.84, 1.24]) for (const v of [.2, .48, .76]) on(x, v, () => cone(k, .045)) }); k.at(1.5, 2.0, -4.3, () => A.brick(k, .28, .12, .36)); k.at(1.36, 1.18, -4.36, () => { A.prism(k, [[.3, .2], [-.12, .14], [-.26, 0], [-.14, -.14], [.3, -.3]], { w: .09, b: .02 }); k.at(0, 0, -.12, () => { for (const t of [1, -1]) lx(k, t > 0 ? [[.07, .047], [0, .05]] : [[0, -.05], [.07, -.047]], { n: 9, m: 'ink' }) }) }) })
    k.at(0, 2.115, -4.72, () => A.brick(k, 3.26, .035, .05))
    if (kind === 'late') k.mirror(() => { k.at(.72, 1.34, -4.38, () => { k.lathe([[0, -.54], [.15, -.54], [.185, -.47], [.185, .47], [.15, .54], [0, .54]], { axis: 'x', m: 'frame', n: 12, hi: [1, 3] }); k.tube([[.5, 0, 0], [.64, -.02, -.02], [.68, -.05, -.14], [.68, -.05, -.26]], .06, { m: 'frame', n: 8 }) }) })
    else {
      k.at(.42, 2.2, -4.96, () => { k.lathe([[0, -.72], [.2, -.72], [.235, -.68], [.235, .68], [.2, .72], [0, .72]], { axis: 'x', m: 'frame', n: 16, hi: [1, 3] }); k.at(.34, 0, 0, () => k.lathe([[.1, .2], [.1, .32], [.17, .32], [.17, .4], [.155, .41], [.155, .56], [.19, .57], [.19, .72], [.15, .76], [.15, .84], [0, .85]], { n: 12, m: 'frame', hi: [4, 6] })); k.one(() => { for (let i = 0; i < 6; i++) k.at(.34, .485, 0, () => k.at(0, 0, .157, () => A.brick(k, .08, .09, .012, { m: 'ink' })), [0, i / 6 * PI * 2, 0]) }); k.one(() => { for (const x of [-.45, .5]) k.at(x, 0, 0, () => lx(k, [[.235, -.03], [.25, -.03], [.25, .03], [.235, .03]], { n: 16 })) }) })
      for (const [x, d] of [[-.36, 0], [-.56, 0]]) k.tube([[.0, 2.2, -4.96], [x + .08, 2.2, -4.97], [x, 2.1, -4.98], [x, 1.8, -4.99], [x, 1.56, -4.98], [x + .06, 1.4, -4.86], [x + .1, 1.36, -4.5]], .075, { m: 'frame', n: 8, step: 4 }); k.at(-.46, 1.62, -4.98, () => k.at(0, 0, 0, () => A.brick(k, .44, .05, .2, { m: 'frame' })))
      k.one(() => { for (const x of [-.18, .98]) k.at(x, 2.06, -4.76, () => A.brick(k, .1, .16, .26)) })
    }
    if (mark) on(-.72, .46, mark)
  }
  // the coupling in the middle
  k.at(0, 1.16, kind === 'early' ? -4.4 : -4.42, () => { k.box(.46, .4, .22, { b: .03 }); k.one(() => { for (const y of [-.1, .1]) k.at(0, y, -.18, () => A.brick(k, .24, .05, .22)) }); k.at(0, -.2, -.2, () => k.lathe([[0, 0], [.045, 0], [.045, .4], [.06, .41], [0, .44]], { n: 7, m: 'metal' })) })
  // the blue-shaded convoy lamp on the left, the small red one on the right
  onGuard(k, 2.1, -4.3, () => { A.brick(k, .34, .2, .12, { foot: true }); k.one(() => { for (const x of [-.1, -.04, .05, .11]) k.at(x, .12, -.063, () => A.brick(k, .035, .07, .01, { m: 'ink' })) }) })
  onGuard(k, -2.1, -4.3, () => k.at(0, .1, 0, () => { k.lathe([[0, .1], [.07, .1], [.09, .04], [.09, -.06], [0, -.06]], { axis: 'z', n: 12, hi: [2] }); k.at(0, 0, -.062, () => A.brick(k, .09, .03, .012, { m: 'ink' })) }))
}

// ================================================================ the turret, drawn in the place where it sits on the hull (y = 2.8 is the hull's roof)
const T = { base: [[0, 1.42], [1.02, 1.42], [1.34, .7], [1.47, -.3], [1.44, -.86], [1.35, -1.08], [1.16, -1.27], [.88, -1.38], [.5, -1.44], [0, -1.455]], mid: [[0, 1.355], [1.26, 1.355], [1.27, 1.345], [1.365, -.3], [1.33, -.82], [1.23, -1.02], [1.05, -1.18], [.79, -1.27], [.44, -1.32], [0, -1.335]] }
T.early = [[0, 1.2], [1.12, 1.2], [1.13, 1.19], [1.17, -.25], [1.09, -.62], [.98, -.77], [.81, -.88], [.6, -.94], [.33, -.975], [0, -.985]]; T.late = [[0, 1.2], [1.12, 1.2], [1.13, 1.19], [1.17, -.25], [1.11, -.78], [1.0, -.94], [.83, -1.05], [.61, -1.11], [.34, -1.145], [0, -1.155]]
export const roofT3 = (x, z) => Math.min(3.71, 3.58 + (1.2 - z) * .072)
/** The body of the turret: a roof that falls a little to the front, flat sides with a slanted cheek at the lower front corner, a round back with a bulge under the commander's drum. late: the wider drum and its bulge. */
export function turretP3(k, { late = false } = {}) {
  k.lathe([[1.36, 2.77], [1.36, 2.82]], { n: 26, m: 'frame' })
  const r = late ? .62 : .5; k.at(0, 0, -.75, () => k.lathe([[r - .02, 2.95], [r, 3.0], [r, 3.715]], { n: 24 }))
  A.shell(k, [A.slice(T.base, 2.81), A.slice(T.mid, 3.15), A.slice(late ? T.late : T.early, roofT3)], { b: .03, floor: false })
}
/** The walls of the turret for A.onWall: the side (s: 1 left, -1 right) in front of the door and at the door. */
export const sideT3 = (s = 1) => [[1.27 * s, 3.15, 1.345], [1.365 * s, 3.15, -.3], [1.17 * s, roofT3(0, -.25), -.25], [1.13 * s, 3.58, 1.19]]
const onTurret = (k, s, z, y, fn) => { const v = (y - 3.15) / (3.655 - 3.15), q = (1.345 - z) / 1.645, x = lerp(lerp(1.27, 1.365, q), lerp(1.13, 1.17, q), v); A.on(k, [x * s, y, z], [s * .935, .345, -.0598 + .1], fn) }
const onDoor = (k, s, z, y, fn) => { const v = (y - 3.15) / .55, x = lerp(1.365, 1.165, v) - (z > -.3 ? 0 : (-.3 - z) * .1); A.on(k, [x * s, y, z], [s * .935, .345, -.06], fn) }
/** The side door: two leaves hinged at their outer edges, a broad one in front with a port, a narrow one behind with a pistol flap; the bar over it keeps the rain out. */
export function doorP3(k, s = 1) {
  const F = s > 0 ? 1 : -1 // local x runs to the front on the left side, to the back on the right one
  onDoor(k, s, -.46, 3.34, () => {
    const at = (x, z, fn) => k.at(x * F, 0, z, fn)
    at(.14, 0, () => k.plate([[-.27, -.28], [.2, -.28], [.27, -.2], [.25, .25], [-.27, .25]].map(([x, z]) => [x * F, z]), .035, { b: .012 })); at(-.28, 0, () => k.plate([[-.1, -.28], [.14, -.28], [.14, .25], [-.06, .25], [-.15, -.22]].map(([x, z]) => [x * F, z]), .035, { b: .012 }))
    at(.13, .03, () => k.at(0, .03, 0, () => { k.loft([{ y: 0, p: rect(.28, .25, .03) }, { y: .04, p: rect(.28, .25, .03) }, { y: .09, p: rect(.2, .12, .02).map(([x, z]) => [x, z - .05]), hi: 1 }], { m: 'main' }); k.at(0, .092, -.04, () => A.brick(k, .17, .012, .022, { m: 'ink' })) })); at(-.26, .02, () => k.at(0, .03, 0, () => k.loft([{ y: 0, p: rect(.16, .22, .02) }, { y: .05, p: rect(.15, .2, .02) }, { y: .075, p: rect(.1, .12, .01).map(([x, z]) => [x, z - .03]), hi: 1 }], { m: 'main' })))
    k.one(() => { for (const z of [-.24, 0, .2]) { at(.43, z, () => k.at(0, .03, -.06, () => pin(k, .03, .12, { n: 5 }))); at(-.47, z, () => k.at(0, .03, -.06, () => pin(k, .03, .12, { n: 5 }))); at(.37, z, () => k.at(0, .03, 0, () => A.brick(k, .1, .025, .07))); at(-.41, z, () => k.at(0, .03, 0, () => A.brick(k, .1, .025, .07))) } for (const x of [-.1, .12]) at(x, -.23, () => k.at(0, .03, 0, () => cone(k, .024))); at(.1, .2, () => k.at(0, .03, 0, () => cone(k, .024))) })
    at(-.03, .31, () => k.at(-.48, .05, 0, () => pin(k, .03, .96, { axis: 'x' }))); at(.45, -.33, () => { k.at(0, .05, 0, () => A.brick(k, .2, .08, .05), [0, .5 * F, 0]); k.at(-.05 * F, .1, -.13, () => pin(k, .035, .18)) })
  })
}
/** What is on the turret: the doors, the lifting hooks, handles on the roof. ports: the vision port in front of each door (to the Ausf. H). vent: the domed fan on the right half of the roof, signal: the small round lid on the left. */
export function fitT3(k, { ports = true, vent = false, signal = true, late = false } = {}) {
  k.mirror(() => {
    if (ports) onTurret(k, 1, .42, 3.34, () => portP3(k, .5, .3, { bolts: 4 }))
    onTurret(k, 1, 1.08, 3.5, () => { k.at(0, .02, -.03, () => A.brick(k, .17, .05, .06)); k.at(0, .08, .02, () => k.at(0, 0, 0, () => A.liftEye(k, .055), [0, PI / 2, 0])) })
    k.at(1.0, roofT3(0, -.2) + .0, -.2, () => k.at(0, 0, 0, () => A.handle(k, .42, .08), [0, PI / 2 - .05, 0]))
    A.on(k, [1.14, 3.22, -1.12], [.75, .33, -.57], () => k.lathe([[.13, 0], [.12, .05], [.07, .09], [0, .1]], { n: 12 }))
  })
  if (signal) k.at(.55, roofT3(0, .02) - .005, .02, () => { k.lathe([[.17, 0], [.17, .03], [.14, .045], [0, .045]], { n: 14, hi: [1] }); k.at(.12, .05, 0, () => A.brick(k, .1, .04, .08)) }, [.072, 0, 0])
  if (vent) k.at(-.5, roofT3(0, .22), .22, () => { k.lathe([[.15, 0], [.15, .05]], { n: 12, m: 'ink' }); k.lathe([[.15, .05], [.21, .055], [.21, .075], [.14, .11], [0, .12]], { n: 16, hi: [1] }) }, [.072, 0, 0])
  k.at(0, roofT3(0, .55), .55, () => A.brick(k, .05, .05, .14))
}
/** The commander's drum of the tanks up to early 1941: a plain belt on a wider ring with five ports that have a block to slide before them. open: its two lids stand up. */
export function cupolaP3(k, { open = false } = {}) {
  k.at(0, 3.7, -.75, () => {
    k.lathe([[.5, -.02], [.5, .03], [.58, .06], [.57, .12], [.53, .2], [.505, .21], [.505, .29], [.49, .3], [.505, .31], [.505, .4], [.49, .42], [.42, .42]], { n: 24, hi: [3, 10] })
    k.one(() => { for (let i = 0; i < 5; i++) for (const [a, w, m, y, R, h] of [[0, .22, 'ink', .115, .565, .06], [.34, .03, 'frame', .13, .555, .1], [-.34, .03, 'frame', .13, .555, .1]]) k.at(0, y, 0, () => k.at(0, 0, R, () => A.brick(k, w, h, .03, { m })), [0, i / 5 * PI * 2 + a, 0]) })
    for (const s of [1, -1]) { const lid = [[.01, -.43], [.2, -.38], [.35, -.24], [.42, 0], [.35, .24], [.2, .38], [.01, .43]].map(([x, z]) => [s * x, z]); if (open) k.at(s * .46, .44, 0, () => k.plate(lid.map(([x, z]) => [x - s * .44, z]), .035, { b: .012 }), [0, 0, s * -1.2]); else k.at(0, .4, 0, () => { k.plate(lid, .04, { b: .015 }); k.at(s * .2, .04, 0, () => A.handle(k, .14, .035)) }) }
  })
}
/** A machine gun in few pieces, for a place where it is small: jacket, body, butt, drum. */
const mgRoof = k => { k.lathe([[0, .2], [.042, .22], [.042, 1.2], [.034, 1.22], [.034, 1.27], [.046, 1.3], [.036, 1.38], [0, 1.38]], { axis: 'z', n: 8, m: 'frame' }); k.at(0, -.01, .06, () => A.brick(k, .09, .13, .5, { m: 'frame' })); A.prism(k, [[-.18, .05], [-.2, -.04], [-.48, -.13], [-.52, .07]], { w: .07, b: .01, m: 'frame' }); k.at(0, -.13, -.1, () => A.brick(k, .05, .2, .07, { m: 'frame' }), [.3, 0, 0]); k.at(.12, -.02, .08, () => k.lathe([[0, -.08], [.11, -.08], [.11, .08], [0, .08]], { axis: 'z', n: 10, m: 'frame' })) }
/** The later, larger drum (as on the Panzer IV), set where the Panzer III has it. mg: with the machine gun against aircraft on its rail. */
export const cupolaLate3 = (k, { mg = false, open = false } = {}) => { k.at(0, 3.69, -.75, () => cupola4(k, { lid: 'double', open }), [0, 0, 0], [.94, .98, .94]); if (mg) k.at(-.3, 4.2, -.3, () => { k.lathe([[.06, 0], [.045, .05], [.04, .2], [0, .22]], { n: 8, m: 'frame' }); k.at(0, .3, .1, () => mgRoof(k), [-.25, .12, 0]) }) }
/** The box for kit behind the turret: its upper half reaches forward around the drum. */
export function binP3(k) {
  const R = (f, w, y) => A.slice([[0, f], [w, f], [w + .03, -1.86], [w - .1, -2.06], [w - .3, -2.13], [0, -2.15]], y)
  A.shell(k, [R(-.98, .93, 3.38), R(-.94, .99, 3.5), R(-.94, .99, (x, z) => 3.7 + (z + .94) * .06), R(-.94, .93, (x, z) => 3.76 + (z + .94) * .06)], { b: .02 })
  k.one(() => { for (const x of [-.5, .5]) k.at(x, 3.5, -2.17, () => A.brick(k, .09, .22, .05)); k.at(0, 3.52, -2.17, () => A.brick(k, .12, .16, .05)) })
  A.shell(k, [R(-1.2, .86, 2.98), R(-1.2, .9, 3.4)], { b: 0 })
}

// ================================================================ the fronts of the turret and the guns; z and y as on the hull, the guns turn about [0, 3.16, 1.2]
const ROLL = [[1.22, 3.585], [1.32, 3.575], [1.45, 3.535], [1.54, 3.47], [1.605, 3.37], [1.63, 3.24], [1.615, 3.1], [1.565, 2.98], [1.49, 2.88], [1.42, 2.84]], UP = [...ROLL].reverse().map(([z, y]) => [z, y])
const shrink = (L, d) => L.map(([z, y]) => [1.2 + (z - 1.2) * (1 - d / .43), 3.2 + (y - 3.2) * (1 - d / .38)])
/** A plate rolled around the gun: bent over the line L (from above to below), from x0 to x1. */
const rolled = (k, L, x0, x1, th = .06, o = {}) => bent(k, [...L].reverse().map(p => p), x0, x1, th, { soft: true, ...o })
/** The front of the turret up to the Ausf. F: rolled around the gun, with three windows; the shield lies inside. */
export function frontEarly3(k) {
  const L = ROLL, sec = (a, b) => L.slice(a, b), cap = s => { const P = shrink(L, .06); k.one(() => { A.begin(k, 'main'); const c = [s * 1.1, 3.2, 1.22]; for (let i = 0; i + 1 < L.length; i++) { const a = [s * 1.0, L[i][1], L[i][0]], b = [s * 1.0, L[i + 1][1], L[i + 1][0]], d = [s * 1.09, P[i + 1][1], P[i + 1][0]], e = [s * 1.09, P[i][1], P[i][0]], n = (p, o) => { const y = p[1] - 3.2, z = p[2] - 1.25, l = Math.hypot(y, z) || 1; return [s * o, y / l, z / l] }; const q = s > 0 ? [a, b, d, e] : [b, a, e, d]; k.quad(...q, q.map((p, j) => n(p, j > 1 ? 1.2 : .25))); const t = s > 0 ? [e, d, c] : [d, e, c]; k.tri(...t, [s, 0, 0]) } }) }
  for (const s of [1, -1]) cap(s)
  // the plate itself: a strip above, one below, and the bars between the windows
  rolled(k, sec(0, 3), -1.0, 1.0); rolled(k, sec(7, 10), -1.0, 1.0); for (const [a, b] of [[-1.0, -.9], [-.36, -.25], [.25, .36], [.9, 1.0]]) rolled(k, sec(2, 8), a, b)
  for (const x of [-.63, 0, .63]) k.at(0, 0, 0, () => rolled(k, shrink(sec(2, 4), -.012), x - .27, x + .27, .01))
}
/** The shield behind those windows, which moves with the gun. mgs: where machine guns look out (x), on the right side of the gun. */
function shieldEarly3(k, { mgs = [-.56, -.74] } = {}) {
  rolled(k, shrink(ROLL.slice(1, 9), .055), -.98, .98, .03)
  if (mgs.length) k.at(-.64, 3.18, 1.575, () => A.brick(k, .36, .17, .03, { m: 'ink' }))
  for (const x of mgs) k.at(x, 3.17, 1.5, () => { k.lathe([[.045, 0], [.045, .42], [.052, .43], [.052, .48], [.022, .49], [.022, .56], [0, .56]], { axis: 'z', n: 9, m: 'frame', hi: [3] }) })
  A.on(k, [.6, 3.2, 1.578], [0, 0, 1], () => k.lathe([[.05, 0], [.035, .012], [0, .002]], { n: 8, m: 'ink' }))
}
/** The shield from the Ausf. G on: a thick rolled plate outside the turret, open at both ends; one machine gun on the right of the gun, a port for the gunner on its left. bar: that it is the one of the Ausf. L and M. */
function shieldLate3(k, { port = true, mg = true } = {}) {
  const L = [[1.3, 3.6], [1.42, 3.585], [1.52, 3.54], [1.62, 3.44], [1.69, 3.3], [1.71, 3.16], [1.69, 3.02], [1.62, 2.9], [1.5, 2.84]]
  rolled(k, L, -1.13, 1.13, .1)
  if (port) A.on(k, [.72, 3.24, 1.705], [0, .1, 1], () => { k.plate(A.oblong(.28, .34, .05), .035, { b: .012 }) }); A.on(k, [.47, 3.2, 1.71], [0, .05, 1], () => k.lathe([[.035, .002], [0, .002]], { n: 8, m: 'ink' }))
  if (mg) k.at(-.56, 3.17, 1.68, () => { k.lathe([[.11, 0], [.1, .06], [.075, .1], [.06, .1]], { axis: 'z', n: 12, hi: [1] }); k.lathe([[.045, 0], [.045, .36], [.052, .37], [.052, .42], [.022, .43], [.022, .5], [0, .5]], { axis: 'z', n: 9, m: 'frame', hi: [3] }) })
}
/** The front of the turret behind that shield: a round drum whose ends show beside it. */
export function frontLate3(k) { k.at(0, 3.2, 1.2, () => k.lathe([[0, -1.09], [.14, -1.08], [.27, -1.03], [.34, -.95], [.36, -.88], [.36, .88], [.34, .95], [.27, 1.03], [.14, 1.08], [0, 1.09]], { axis: 'x', n: 20, soft: true })) ; k.at(0, 3.19, 1.25, () => A.brick(k, 2.2, .74, .2)) }
/** The box at the foot of the gun with its four bolts. */
const collar3 = (k, z0, z1, w = .29, h = .22) => { A.on(k, [0, 3.16, z0], [0, 0, 1], () => { k.loft([{ y: 0, p: A.oblong(w * 2, h * 2, .09) }, { y: z1 - z0 - .03, p: A.oblong(w * 2 - .05, h * 2 - .05, .08) }, { y: z1 - z0, p: A.oblong(w * 2 - .11, h * 2 - .11, .06), hi: 1 }], { m: 'main' }); k.one(() => { for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(x * (w - .09), z1 - z0 - .012, z * (h - .075), () => cone(k, .03)) }) }) }
const tubeAt = (k, steps, o) => k.at(0, 3.16, 0, () => A.barrel(k, steps, o))
/** The 37 mm gun of the first tanks. dummy: the false one of the command tanks, of wood and sheet steel, fixed to the turret. */
export function gun37(k, { dummy = false } = {}) {
  shieldEarly3(k, { mgs: dummy ? [-.4] : [-.56, -.74] })
  k.at(0, 3.16, 1.56, () => k.loft([{ y: -.17, p: rect(.44, .12, .04) }, { y: -.1, p: rect(.5, .2, .05) }, { y: .1, p: rect(.5, .2, .05) }, { y: .17, p: rect(.44, .12, .04) }], { m: 'main' }))
  k.moving('recoil', [0, 3.16, 1.7], () => tubeAt(k, [[1.6, .135], [1.8, .135], [1.82, .115], [2.14, .105], [2.15, .075], [2.9, .062], [2.91, .07], [3.0, .07]], { bore: .042, n: 12 }))
  if (!dummy) k.at(0, 3.02, 1.66, () => k.tube([[0, 0, 0], [0, -.03, .14], [0, -.0, .22]], .03, { n: 5 }))
  return { mouth: [[0, 0, 1.8]] }
}
/** The 50 mm gun. long: L/60 (from the end of 1941), else L/42. spaced: the curved plate that stands before the shield (Ausf. L and M). */
export function gun50(k, { long = false, spaced = false } = {}) {
  shieldLate3(k, { port: !spaced }); collar3(k, 1.66, spaced ? 2.0 : 1.96)
  const e = long ? 5.65 : 4.12
  k.moving('recoil', [0, 3.16, 2.0], () => tubeAt(k, long ? [[1.96, .17], [2.5, .165], [2.52, .175], [2.6, .175], [2.61, .1], [4.1, .088], [e - .01, .078], [e, .074]] : [[1.92, .17], [2.36, .16], [2.37, .172], [2.44, .172], [2.45, .1], [3.2, .09], [e - .01, .08], [e, .076]], { bore: .052, n: 14 }))
  if (spaced) spacedT3(k)
  return { mouth: [[0, 0, e - 1.2]] }
}
/** The curved plate before the shield, on rails above and below: a round hole for the machine gun, a round and a square one for the gunner. hole: how wide it is cut out around the gun. */
export function spacedT3(k, { hole = .3 } = {}) {
  const L = [[1.5, 3.76], [1.68, 3.74], [1.82, 3.64], [1.92, 3.46], [1.965, 3.24], [1.955, 3.05], [1.9, 2.92], [1.82, 2.86]]
  rolled(k, L.slice(0, 4), -1.17, 1.17, .035); rolled(k, L.slice(5), -1.17, 1.17, .035); for (const s of [1, -1]) rolled(k, L.slice(3, 6), s > 0 ? hole : -1.17, s > 0 ? 1.17 : -hole, .035)
  k.mirror(() => { A.on(k, [1.155, 3.3, 1.66], [1, 0, 0], () => k.plate([[-.28, .25], [-.3, -.1], [-.12, -.42], [.1, -.46], [.24, -.34], [.3, -.08], [.25, .18], [.1, .4], [-.08, .46]].map(([x, z]) => [-x * -1, z]), .02, { b: 0 })); k.at(1.18, 3.5, 1.68, () => lx(k, [[.05, .004], [0, .004]], { n: 8, m: 'ink' })) })
  k.one(() => { for (let i = 0; i < 9; i++) { A.on(k, [(i - 4) * .27, 3.695, 1.755], [0, .8, .6], () => cone(k, .03)); if (i !== 4) A.on(k, [(i - 4) * .27, 2.96, 1.925], [0, -.35, .94], () => cone(k, .03)) } })
  k.one(() => { const at = (x, y, fn) => A.on(k, [x, y, 1.967], [0, .06, 1], fn); at(-.56, 3.19, () => k.lathe([[.1, .004], [0, .004]], { n: 12, m: 'ink' })); at(.49, 3.2, () => k.lathe([[.06, .004], [0, .004]], { n: 10, m: 'ink' })); at(.7, 3.2, () => k.plate(rect(.13, .12), .004, { b: 0, m: 'ink' })) })
  k.at(-.56, 3.17, 1.9, () => k.lathe([[.045, 0], [.045, .3], [.052, .31], [.052, .36], [.022, .37], [.022, .42], [0, .42]], { axis: 'z', n: 9, m: 'frame', hi: [3] }))
}
/** The short 75 mm howitzer: a deep stepped box and a stub of a barrel. */
export function gun75(k) {
  shieldLate3(k, { port: true })
  A.on(k, [0, 3.16, 1.66], [0, 0, 1], () => k.loft([{ y: 0, p: A.oblong(.58, .5, .12) }, { y: .36, p: A.oblong(.54, .48, .12) }, { y: .37, p: A.oblong(.6, .54, .13) }, { y: .47, p: A.oblong(.6, .54, .13) }, { y: .5, p: A.oblong(.52, .46, .11), hi: 1 }], { m: 'main' })); k.one(() => { for (const x of [-.2, .2]) for (const y of [-.17, .17]) A.on(k, [x, 3.16 + y, 2.15], [0, 0, 1], () => cone(k, .032)) })
  k.moving('recoil', [0, 3.16, 2.1], () => tubeAt(k, [[2.12, .19], [2.5, .185], [2.52, .175], [2.78, .165], [2.79, .135], [3.05, .122], [3.06, .13], [3.17, .13]], { bore: .075, n: 14 }))
  return { mouth: [[0, 0, 1.97]] }
}
/** The flame tube: as thick at the end as at its foot, in a jacket, behind the spaced plate. */
export function flameP3(k) {
  shieldLate3(k, { port: false }); collar3(k, 1.66, 2.0); spacedT3(k)
  tubeAt(k, [[1.96, .17], [2.5, .165], [2.52, .175], [2.62, .175], [2.63, .112], [4.5, .112]], { bore: .045, n: 14 })
  return { mouth: [[0, 0, 3.3]] }
}
/** Puts a turret and its gun on the hull. fixed: bolted down, as on the command tanks (it does not turn). */
export function topP3(rig, { camo = [], off = [3, 0, 9], gunCamo = camo, body, gun }) {
  const tur = rig.node(null, [0, 2.8, -.13]), g = rig.node(tur, [0, .36, 1.33])
  rig.add('turret', tur, k => A.coat(k, { camo, off }, () => k.at(0, -2.8, .13, () => body(k))))
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo: gunCamo, off: [5, 1, 2] }, () => k.at(0, -3.16, -1.2, () => { r = gun(k) })); return r })
  return { tur, gun: g }
}

/** Three tubes for smoke on each side, at the upper front corner of the turret, one behind and above the other (October 1942 to spring 1943). */
export const smokeP3 = k => k.mirror(() => { for (let i = 0; i < 3; i++) k.at(1.27 - i * .045, 3.43 + i * .115, 1.13 - i * .17, () => { k.at(-.07, -.03, 0, () => A.brick(k, .14, .07, .1)); A.on(k, [0, 0, 0], [.42, .74, .52], () => { k.lathe([[0, -.16], [.072, -.16], [.08, -.13], [.08, .17], [.06, .18]], { n: 10, hi: [3] }); k.lathe([[.062, .16], [0, .16]], { n: 8, m: 'ink' }) }, [0, 1, 0]) }) })

const GLYPH = { 1: '06-28-20', 2: '06-07-18-38-47-45-00-40', 3: '07-18-38-47-45-34-43-41-30-10-01 14-34', 4: '28-02-42 34-30', 7: '08-48-10', 8: '14-34-43-41-30-10-01-03-14-05-07-18-38-47-45-34', R: '00-08-38-47-45-34-04 24-40' } // on a field 4 wide and 8 high
/** Signs of a tank painted on a surface with +Z up, h high. m, out: the colour inside and at the edge (edge: how wide it is), on: the id of the plate below. */
export function sign3(k, text, h = .46, { on, m = 'ink', out, edge = h * .055, bold = .13, slant = 0, step = .72 } = {}) {
  const u = h / 8, w = h * bold, all = [...text], way = k.m.determinant() < 0 ? -1 : 1, W = (all.length - 1) * step * h
  painted(k, on, () => k.one(() => { for (const [slot, half, y] of [...(out ? [[out, w / 2 + edge, .014]] : []), [m, w / 2, .022]]) { A.begin(k, slot); all.forEach((c, i) => { const x0 = W / 2 - i * step * h + u * 2; for (const l of GLYPH[c].split(' ')) {
    const P = l.split('-').map(q => [(x0 - q[0] * u - (q[1] - 4) * u * slant) * way, (q[1] - 4) * u]), D = P.slice(1).map((b, j) => { const x = b[0] - P[j][0], z = b[1] - P[j][1], d = Math.hypot(x, z); return [x / d, z / d] })
    // the two edges of the stroke: square at its ends, cut to a point where it turns
    const E = P.map(([x, z], j) => { const a = D[Math.max(0, j - 1)], b = D[Math.min(D.length - 1, j)], n = [-a[1] - b[1], a[0] + b[0]], q = Math.hypot(...n), c = Math.max(.42, q / 2), o = half / c / q, e = j === 0 ? -half : j === P.length - 1 ? half : 0; return [1, -1].map(f => [x + n[0] * o * f + b[0] * e, y, z + n[1] * o * f + b[1] * e]) })
    for (let j = 0; j + 1 < E.length; j++) k.quad(E[j][0], E[j + 1][0], E[j + 1][1], E[j][1], [0, 1, 0])
  } }) } }))
}
/** A sign on both sides of the turret, in front of the doors. z: its middle. */
const number3 = (k, text, h, id, { z = .55, y = 3.34, ...o } = {}) => { for (const s of [1, -1]) onTurret(k, s, z, y, () => sign3(k, text, h, { on: id, ...o })) }
/** The cross on both sides of the hull. left, right: where (z), r: its size. */
const crosses3 = (k, army, left, right, r = .2) => { onSideP3(k, 1, left, 2.57, () => A.wrapMark(k, army, r)); onSideP3(k, -1, right, 2.57, () => A.wrapMark(k, army, r)) }

// ================================================================ what the crews carried
/** A spare wheel, both halves, lying flat on the track guard or the deck. */
export const spareP3 = (k, x, z, y = guardY(z)) => k.at(x, y + .3, z, () => { wheel3(k, .442, { spare: true }); k.at(-.3, 0, 0, () => lx(k, [[0, 0], [.14, 0], [.12, .14], [0, .14]], { n: 10 })) }, [0, 0, PI / 2])
const chest = (k, w, h, l, m = 'main') => { k.at(0, 0, 0, () => A.brick(k, w, h * .74, l, { m, foot: true })); k.at(0, h * .72, 0, () => k.plate(rect(w + .03, l + .03, .02), h * .28, { m, b: .025 })); k.one(() => { for (const z of [-l * .28, l * .28]) for (const s of [1, -1]) k.at(s * (w / 2 + .01), h * .66, z, () => A.brick(k, .03, .12, .06, { m: 'frame' })) }) }
/** Two shackles for the towing cable, lying side by side. */
const hooks = k => k.one(() => { for (const [x, t] of [[-.14, .3], [.14, 2.6]]) k.at(x, .045, 0, () => k.tube(Array.from({ length: 7 }, (_, i) => { const a = .6 + i / 6 * 5.1; return [Math.sin(a) * .11, 0, Math.cos(a) * .13] }), .026, { n: 5, m: 'metal', step: 1 }), [0, t, 0]) })
/** The tools on the track guards. left: 'early' (chests, jack, hooks), 'late' (spare wheel, chest, jack, spare wheel), or a list of its own. */
export function toolsP3(k, { style = 'early', wheels = style === 'late', notek = style === 'late' } = {}) {
  const G = (x, z, fn, turn) => onGuard(k, x, z, fn, turn)
  if (style === 'early') {
    G(2.0, 2.72, () => hooks(k), .3); G(1.82, 1.3, () => A.tool(k, 'bar', .62)); G(2.06, .02, () => chest(k, .56, .3, .86)); G(2.06, -.72, () => chest(k, .5, .17, .5))
    G(2.2, -2.15, () => A.tool(k, 'jack', .95)); G(2.24, -3.18, () => A.tool(k, 'extinguisher', .8)); G(2.0, -3.82, () => { chest(k, .6, .22, .5); k.at(0, .22, 0, () => A.brick(k, .4, .1, .34, { foot: true })) })
    G(-2.0, 2.66, () => hooks(k), -.3); G(-1.86, .55, () => A.tool(k, 'bar', .8)); G(-2.22, .1, () => A.tool(k, 'shovel', .92), PI); G(-2.2, 1.62, () => A.tool(k, 'axe', .6)); G(-2.28, -1.9, () => A.tool(k, 'wrench', .8)); G(-2.26, -3.2, () => A.tool(k, 'sledge', .7))
  } else {
    if (wheels) { spareP3(k, 2.02, .72); spareP3(k, 2.02, -3.72) }
    G(2.06, -.72, () => chest(k, .46, .24, .78)); G(2.22, -2.0, () => A.tool(k, 'jack', .95)); G(2.26, -2.95, () => A.tool(k, 'extinguisher', .72)); G(1.84, 1.66, () => A.tool(k, 'bar', .42))
    G(-2.06, 2.62, () => chest(k, .56, .27, .76)); G(-1.94, 1.82, () => hooks(k), -.3); G(-2.2, 1.1, () => A.tool(k, 'axe', .66)); G(-1.84, .5, () => A.tool(k, 'bar', .7)); G(-2.26, -.35, () => A.tool(k, 'shovel', .9), PI); G(-2.28, -2.0, () => A.tool(k, 'sledge', .8)); G(-2.26, -3.3, () => A.tool(k, 'crank', .7))
  }
  if (notek) G(1.98, 3.3, () => k.at(0, .02, 0, () => A.notek(k)))
}
const cans = (k, x, z, n, { m = 'main', y = guardY(z), turn = 0, cross } = {}) => k.at(x, y, z, () => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * .31, 0, 0, () => A.jerrycan(k, { m, cross })) }, [0, turn, 0])
/** The aerial of the command tanks that looks like a bed frame: a pipe on posts with porcelain bells, around the engine doors. */
export function frameAerial3(k) {
  const y = 3.42, P = [[1.36, -1.62], [1.38, -2.6], [1.38, -3.95], [1.2, -4.5], [0, -4.82], [-1.2, -4.5], [-1.38, -3.95], [-1.38, -2.6], [-1.36, -1.62]]
  k.one(() => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; k.tube([[a[0], y, a[1]], [b[0], y, b[1]]], .032, { n: 6, m: 'frame' }) } k.tube([[1.38, y, -2.6], [-1.38, y, -2.6]], .026, { n: 5, m: 'frame' }) })
  for (const [x, z] of [[1.37, -1.7], [1.38, -3.7], [-1.37, -1.7], [-1.38, -3.7], [.62, -4.66], [-.62, -4.66]]) { const d = z > -3.12 ? 2.73 : z > -4.4 ? 2.54 : 2.3; k.at(x, d, z, () => { k.lathe([[.08, 0], [.08, .03], [.04, .05], [.04, y - d - .26], [.1, y - d - .24], [.07, y - d - .1], [.035, y - d - .04], [.035, y - d], [0, y - d]], { n: 9, hi: [4] }) }) }
}
/** A rolled sheet, tied twice. */
const roll3 = (k, x, y, z, l, r = .15, turn = 0) => k.at(x, y, z, () => A.bedroll(k, l, r), [0, turn, 0])

// ================================================================ the tanks
const body3 = (rig, camo, fn) => rig.add('body', null, k => A.coat(k, { camo }, () => fn(k)))
const sand = (u, seed, cover = .24) => (u.army === 'dak' ? [A.patches({ size: 1.7, cover, seed, long: 1.6 })] : [])

/** The tanks of 1941 came in dark grey, and the sand colour was put over it: the grey shows through. */
const DUSTY = { ...AFRICA, panel: '#85826f' }

// Panzer III Ausf. E with the 37 mm gun and two machine guns beside it, 1940, as in the army's test photo of the full right side.
models['de-panzer-3-e'] = { family: 'de-panzer-3', real: true, paint: GREY, paints: { dak: DUSTY }, build(rig, u) {
  const camo = sand(u, 4)
  gearP3(rig, { early: true })
  body3(rig, camo, k => { hullP3(k); fendersP3(k); noseP3(k, { early: true }); faceP3(k); sidesP3(k); deckP3(k, { covers: false }); backP3(k); toolsP3(k); crosses3(k, u.army, .62, .1) })
  return topP3(rig, { camo, gunCamo: [], body: k => { turretP3(k); frontEarly3(k); fitT3(k); doorP3(k, 1); doorP3(k, -1); cupolaP3(k) }, gun: k => gun37(k) })
} }

// Panzerbefehlswagen III Ausf. E of the staff of Panzer-Regiment 8, Libya, 1941: a wooden gun on a turret that is bolted down, one machine gun in it, a ball for a pistol in the bow, the frame aerial over the engine, an "R" on the turret.
models['de-panzer-3-command'] = { family: 'de-panzer-3', real: true, paint: GREY, paints: { dak: DUSTY }, build(rig, u) {
  const camo = sand(u, 7, .36), dak = u.army === 'dak'
  gearP3(rig, { early: true })
  body3(rig, camo, k => {
    hullP3(k); fendersP3(k); noseP3(k, { early: true, links: dak ? 13 : 0 }); faceP3(k, { gun: false }); sidesP3(k, { aerial: 1.5 }); deckP3(k, { covers: false }); backP3(k, { clips: true }); toolsP3(k); frameAerial3(k); crosses3(k, u.army, .62, .1)
    // the second trough, for the star aerial, on the left side
    k.at(1.8, 2.72, .3, () => { A.brick(k, .2, .035, 3.0); for (const x of [-.09, .09]) k.at(x, .055, 0, () => A.brick(k, .03, .11, 3.0)) }); k.one(() => { for (const z of [1.5, .2, -1.0]) k.at(1.74, 2.6, z, () => A.brick(k, .2, .2, .05)) })
    if (dak) { k.at(0, 2.8, 1.98, () => A.spareTrack(k, 13, link4, .4, .204, { bar: false })); spareP3(k, 2.02, -3.72); cans(k, -.55, -3.55, 4, { y: 2.6 }); roll3(k, .55, 2.62, -3.55, .9, .16) }
  })
  return topP3(rig, { camo, gunCamo: [], body: k => { turretP3(k); const id = k.piece; frontEarly3(k); fitT3(k); doorP3(k, 1); doorP3(k, -1); cupolaP3(k); if (dak) number3(k, 'R', .34, id, { z: .93, y: 3.28, m: 'ink', bold: .17 }) }, gun: k => gun37(k, { dummy: true }) })
} }

// Panzer III Ausf. G of the 2nd company of a tank regiment of the Afrikakorps, Libya, 1941, as in photos near Tobruk and of a camp: the short 50 mm gun in the outer shield, the hull and wheels still those of the first tanks, a box behind the turret, hoods over air slots in the engine doors.
models['de-panzer-3-g'] = { family: 'de-panzer-3', real: true, paint: GREY, paints: { dak: DUSTY }, build(rig, u) {
  const camo = sand(u, 11), ink = u.army === 'dak' ? 'panel' : 'main'
  gearP3(rig, { early: true })
  body3(rig, camo, k => { hullP3(k); fendersP3(k); noseP3(k, { early: true, links: 14 }); faceP3(k); sidesP3(k); deckP3(k, { covers: true }); backP3(k); toolsP3(k, { notek: true }); crosses3(k, u.army, .66, .1); cans(k, 0, -3.62, 5, { y: 2.66 }) })
  return topP3(rig, { camo, gunCamo: [], body: k => { turretP3(k, { late: true }); const id = k.piece; frontLate3(k); fitT3(k, { vent: true }); doorP3(k, 1); doorP3(k, -1); cupolaLate3(k); binP3(k); const bin = k.piece; number3(k, '2', .36, id, { z: .85, y: 3.3, m: ink, out: 'accent', bold: .17, edge: .022, slant: .1 }); A.on(k, [0, 3.22, -2.13], [0, 0, -1], () => sign3(k, '2', .36, { on: bin, bold: .15, slant: .1 })) }, gun: k => gun50(k) })
} }

// Panzer III Ausf. L for hot lands, number 7, taken in Libya in 1942, now at Bovington: the long 50 mm gun, extra plates before the driver and before the gun shield, spare wheels on the left track guard.
models['de-panzer-3-l'] = { family: 'de-panzer-3', real: true, paint: GREY, paints: { dak: AFRICA }, build(rig, u) {
  const camo = [], dak = u.army === 'dak'
  gearP3(rig)
  body3(rig, camo, k => { hullP3(k, { late: true }); fendersP3(k); noseP3(k, { links: 13 }); faceP3(k, { spaced: true, ball: 'round' }); sidesP3(k); deckP3(k, { late: true }); backP3(k, { kind: 'late' }); toolsP3(k, { style: 'late' }); crosses3(k, u.army, -.05, .3, .22); if (dak) for (const z of [-3.62, -4.27]) k.at(-.62, 2.66 + (z + 3.5) * .2, z, () => A.jerrycan(k, { m: 'frame' }), [-.18, 0, PI / 2]) })
  return topP3(rig, { camo, body: k => { turretP3(k, { late: true }); const id = k.piece; frontLate3(k); fitT3(k, { ports: false, vent: true }); doorP3(k, 1); doorP3(k, -1); cupolaLate3(k, { mg: dak }); binP3(k); number3(k, '7', .46, id, { z: .66, y: 3.3, slant: .1, bold: .17 }) }, gun: k => gun50(k, { long: true, spaced: true }) })
} }

const RED = { glow: '#b23a2c' }
// Panzer III Ausf. N with the short 75 mm howitzer, number 832 of Schwere Panzer-Abteilung 501, Tunisia, early 1943, now at Bovington: an extra plate before the driver but none before the gun, a rack of seven cans on the turret.
models['de-panzer-3-n'] = { family: 'de-panzer-3', real: true, paint: { ...YELLOW, ...RED }, paints: { dak: { ...AFRICA, ...RED } }, build(rig, u) {
  const dak = u.army === 'dak', camo = dak ? [] : camo43(23)
  gearP3(rig)
  body3(rig, camo, k => { hullP3(k, { late: true }); fendersP3(k); noseP3(k, { links: 14, lamps: !dak }); faceP3(k, { spaced: true, ball: 'round', gun: !dak }); sidesP3(k, { escape: false }); deckP3(k, { late: true }); backP3(k, { kind: 'late' }); toolsP3(k, { style: 'late', wheels: !dak }); crosses3(k, u.army, -.05, .1, .22) })
  return topP3(rig, { camo, body: k => {
    turretP3(k, { late: true }); const id = k.piece; frontLate3(k); fitT3(k, { ports: false, vent: true }); doorP3(k, 1); doorP3(k, -1); cupolaLate3(k); if (!dak) binP3(k)
    if (dak) { number3(k, '832', .43, id, { z: .44, y: 3.33, m: 'glow', out: 'accent', slant: .2, bold: .1, edge: .016, step: .8 }); k.at(0, 3.66, .62, () => { cans(k, 0, 0, 7, { y: 0 }); k.one(() => { for (const z of [.3, -.3]) k.at(0, .2, z, () => A.brick(k, 2.2, .05, .025, { m: 'frame' })); for (const x of [-1.1, 1.1]) k.at(x, .22, 0, () => A.brick(k, .03, .5, .6, { m: 'main' })) }) }) }
  }, gun: gun75 })
} }

// Flammpanzer III, Panzer III (Fl) on the hull of the Ausf. M, of the 26. Panzer-Division, Italy, autumn 1943: an even, thick tube in place of the gun, smoke tubes on the turret, the high muffler with its valve for deep water; the same type at Koblenz for what the photos hide.
models['de-panzer-3-flamm'] = { family: 'de-panzer-3', real: true, paint: YELLOW, paints: { dak: AFRICA }, build(rig, u) {
  const dak = u.army === 'dak', camo = dak ? [A.patches({ size: 2.2, cover: .4, seed: 27 })] : camo43(31)
  gearP3(rig)
  body3(rig, camo, k => {
    hullP3(k, { late: true }); fendersP3(k); noseP3(k, { links: 14, upper: 7, lamps: false, plated: true }); faceP3(k, { spaced: true, ball: 'round', links: 4 }); sidesP3(k, { escape: false }); deckP3(k, { late: true, covers: false, cable: true }); backP3(k, { kind: 'wade', mark: () => A.wrapMark(k, u.army, .2) }); toolsP3(k, { style: 'late' }); crosses3(k, u.army, -.05, .1, .2)
  })
  return topP3(rig, { camo, body: k => { turretP3(k, { late: true }); const id = k.piece; frontLate3(k); fitT3(k, { ports: false, vent: true }); doorP3(k, 1); doorP3(k, -1); cupolaLate3(k); binP3(k); smokeP3(k); if (!dak) number3(k, '411', .4, id, { z: .42, y: 3.34, m: 'main', out: 'accent', bold: .11, edge: .015, step: .8 }) }, gun: flameP3 })
} }
