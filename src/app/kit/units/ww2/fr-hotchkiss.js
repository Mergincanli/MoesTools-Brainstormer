// The small Hotchkiss tank of cast parts: the French H35, and the German 38H 735(f) with rocket frames. Measured from a plan in five views and museum pieces. One metre is 1.7. +X is the left side, z = 0 the middle of the tracks.
// Made to be used again: gearH (running gear), lowerH (tub and cast nose), fendersH, casemateH, driverH (the driver's front), engineH (grilles), sternH, noseKitH, exhaustH, turretH, turretKitH, gunH.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { plates } from './de-stug.js'
import { M, painted, stencil } from './rolling.js'
import { rocketCrate } from './de-sdkfz-251.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#46423a', metal: '#8e8777', rubber: '#33312e', glow: '#ffc54a', accent: '#f3efe4', ink: '#16140f', glass: '#a9c6cc' }
/** French: olive green with brown and ochre. */
const FRENCH = { ...STEEL, main: '#66714a', panel: '#7a4f35', trim: '#b89b61' }
/** German dark yellow with green and red-brown, 1943 on. */
export const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 14, ...o })

// ================================================================ the running gear
/** One bogie, seen from the outside, its middle at z = 0: two bent arms that meet at a pin, a spring lying between their tops, the bracket in front of it. x = 0 is the middle of the track. */
export function bogieH(k) {
  const arm = d => [[.02, .3], [.1, .52], [.24, .62], [.24, 1.12], [.32, 1.12], [.68, .42], [.68, .32], [.6, .21], [.45, .2], [.16, .22]].map(([z, y]) => [d * z, y])
  for (const d of [1, -1]) {
    k.at(.25, 0, 0, () => A.prism(k, arm(d), { w: .07, b: .02 })); k.at(-.22, 0, 0, () => A.prism(k, [arm(d)[1], arm(d)[3], arm(d)[4], arm(d)[5], arm(d)[7]], { m: 'frame', w: .06, b: 0 }))
    k.one(() => { k.at(.28, .42, d * .47, () => lx(k, [[.075, 0], [.075, .06], [.05, .09], [0, .09]], { n: 8 })); k.at(.06, .98, d * .25, () => { A.brick(k, .4, .2, .14); k.at(.2, 0, 0, () => lx(k, [[.07, 0], [.07, .06], [0, .07]], { n: 8 })) }) })
  }
  k.at(.14, .98, 0, () => { k.lathe([[.06, -.2], ...Array.from({ length: 9 }, (_, i) => [i % 2 ? .075 : .125, -.17 + i * .0425]), [.06, .2]], { axis: 'z', n: 9, m: 'metal' }) })
  k.at(.27, 0, 0, () => { A.prism(k, [[-.11, .42], [-.1, .76], [-.04, .83], [.1, .83], [.12, .72], [.11, .42], [.05, .33], [-.05, .33]], { w: .15, b: .03 }); k.at(.07, .43, 0, () => lx(k, [[.07, 0], [.07, .05], [0, .07]], { n: 8 })) }); k.at(-.1, .6, 0, () => A.brick(k, .6, .24, .22, { m: 'frame' }))
}
/** The two bars of a Hotchkiss link, with a gap between them and a guide horn in the middle. */
const linkH = A.castLink({ guides: 1, pockets: 3, high: .085, thick: .04 })
/** The whole running gear: six small wheels in three sprung pairs, a smooth drum with holes in front, the big idler behind, two small rollers. */
export const gearH = (rig, { half = 1.38, w = .48 } = {}) => {
  const c = [1.72, .03, -1.66], at = c.flatMap(q => [q + .47, q - .47]), y = .455, r = .335
  return A.gear(rig, {
    half, w, pitch: .198, in: .045, link: linkH, sag: .02, road: [{ at, y, r, look: k => { lx(k, [[0, -.13], [r - .05, -.13], [r - .05, -.15], [r, -.13], [r, .13], [r - .05, .15], [r - .07, .12]], { m: 'rubber', n: 16 }); lx(k, [[r - .06, .13], [r * .5, .1], [r * .4, .15], [0, .16]], { m: 'main', n: 12, hi: [1] }) } }],
    sprocket: { at: [2.98, .89], r: .5, look: k => {
      A.spoked(k, .48, { x: [-.06, .06], rim: .2, spokes: 0, back: false, hub: .5, bolts: 0, dome: .02, teeth: 17, tooth: .09, m: 'metal' })
      lx(k, [[.43, .04], [.44, .18], [.42, .22], [.3, .27], [.13, .29], [.12, .33], [0, .34]], { m: 'main', n: 20, hi: [1] }); k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(.278, Math.cos(a) * .215, Math.sin(a) * .215, () => lx(k, [[.036, .004], [0, .01]], { m: 'ink', n: 6 })) } })
    } },
    idler: { at: [-2.99, .9], r: .5, look: k => { lx(k, [[.42, -.15], [.48, -.15], [.5, -.12], [.5, .12], [.48, .16], [.42, .16]], { m: 'metal', n: 20 }); lx(k, [[.43, .165], [.38, .165], [.35, .06], [.16, .09], [.13, .2], [.08, .22], [0, .22]], { m: 'main', n: 18, hi: [0, 4] }); lx(k, [[0, -.14], [.43, -.14]], { m: 'frame', n: 10 }); A.studs(k, 6, .1, .2, .026) } },
    rollers: { at: [[.72, 1.24], [-1.0, 1.24]], r: .15, look: k => { lx(k, [[0, -.14], [.15, -.14], [.15, .16], [.11, .17], [.1, .12], [.06, .13], [.05, .22], [0, .22]], { m: 'main', n: 11, hi: [1] }) } },
    still: k => { for (const q of c) k.at(-.07, 0, q, () => bogieH(k)); for (const q of [.72, -1.0]) k.at(-.2, 1.24, q, () => k.rod(.06, .2, { axis: 'x', m: 'frame', n: 6 })); k.at(-.3, .9, -2.99, () => k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 })) },
  })
}

// ================================================================ the hull
/** The side view of the cast nose, from the deck forwards and round to the belly. */
const NOSE = [[1.4, 1.92], [2.0, 1.86], [2.9, 1.7], [3.18, 1.6], [3.34, 1.45], [3.41, 1.25], [3.4, 1.0], [3.33, .74], [3.18, .58], [2.9, .53], [1.4, .53]]
/** The tub between the tracks and the round cast nose with the housings of the drive beside it. */
export function lowerH(k) {
  A.prism(k, [[2.4, 1.52], [2.4, .56], [-2.7, .56], [-3.02, .72], [-3.16, .98], [-3.1, 1.24], [-2.9, 1.52]], { w: 2.12, b: .06 })
  const c = [2.3, 1.2]; skin(k, [[1.08, .8], [1.07, .9], [1.02, .97], [.93, 1], [-.93, 1], [-1.02, .97], [-1.07, .9], [-1.08, .8]].map(([x, q]) => NOSE.map(([z, y]) => [x, lerp(c[1], y, q), lerp(c[0], z, q)])), { soft: true })
  // the housings reach lower than the belly between them
  k.mirror(() => { k.at(.93, .86, 2.96, () => lx(k, [[0, -.18], [.36, -.18], [.42, -.12], [.42, .13], [.36, .2], [0, .2]], { n: 18, hi: [1, 3] })); k.at(.9, .92, -2.98, () => lx(k, [[0, -.14], [.3, -.14], [.35, -.08], [.35, .1], [.28, .18], [0, .18]], { n: 14, hi: [1, 3] })) })
}
/** The thin fenders over the whole track, their ends bent down. */
export const fendersH = k => k.mirror(() => { k.at(1.35, 0, 0, () => A.prism(k, [[2.95, 1.62], [3.24, 1.57], [3.44, 1.47], [3.56, 1.33], [3.52, 1.31], [3.4, 1.43], [3.22, 1.52], [2.94, 1.57], [-2.9, 1.57], [-3.2, 1.51], [-3.42, 1.36], [-3.46, 1.38], [-3.24, 1.56], [-2.92, 1.62]], { w: .66, b: 0 })); k.one(() => { for (const z of [2.9, -2.86]) k.at(1.36, 1.63, z, () => A.brick(k, .62, .02, .07)) }) })
/** How high the roof of the hull is at z. slope: the engine deck of the H35 falls to the back, that of the H38 and H39 stays nearly level. */
export const roofH = slope => (x, z) => 2.34 - Math.max(0, -1.2 - z) * (slope ? .27 : .055)
/** The cast upper hull: leaning walls all round, a little wider beside the turret. */
export const casemateH = (k, { slope = false } = {}) => { const r = roofH(slope), s = slope ? .1 : 0; A.shell(k, [A.slice([[0, 2.02], [.74, 2.02], [1.04, 1.6], [1.15, .5], [1.14, -.6], [1.1, -1.2], [1.06, -2.94], [0, -2.94]], 1.55), A.slice([[0, 1.68], [.6, 1.68], [.82, 1.32], [.98, .4], [.98, -.6], [.95, -1.2], [.9, -2.68 - s], [0, -2.68 - s]], r)], { b: .1 }) }
/** Puts fn on the leaning side of the casemate (left), at z and y: Y points out. */
export const onSideH = (k, z, y, fn, up) => A.on(k, [1.15 - (y - 1.55) * .213 - Math.max(0, -.6 - z) * .034 - Math.max(0, z - .5) * .1, y, z], [1, .213, z > .5 ? .09 : -.03], fn, up)
/** The driver's front, right of the middle: a plate with a visor in the steep front, a flap before it on the nose, two round lids. */
export function driverH(k) {
  const F = (x, y, fn) => A.on(k, [x, y, 1.99 - (y - 1.62) * .43], [0, .4, .916], fn)
  F(-.31, 2.0, () => { k.plate([[-.5, -.36], [.5, -.36], [.41, .31], [-.41, .31]], .06, { b: .025 }); k.at(.0, .06, .27, () => { A.brick(k, .74, .08, .12); for (const x of [-.44, .44]) k.at(x, .01, 0, () => k.rod(.055, .14, { axis: 'x', m: 'main', n: 7, b: 0, hi: [] })) }); k.at(.04, .055, -.06, () => { k.at(0, 0, -.03, () => A.brick(k, .36, .06, .1, { m: 'ink' })); k.at(0, .03, .05, () => k.box(.42, .1, .1, { b: .03 })) }) })
  A.on(k, [-.31, 1.835, 2.25], [0, .985, .175], () => { k.plate([[-.5, .3], [.5, .3], [.5, -.26], [-.5, -.26]], .035, { b: .015 }) })
  for (const x of [-.12, .5]) A.on(k, [x, 1.83, 2.34], [0, .985, .175], () => { k.lathe([[.27, 0], [.27, .02], [.215, .05], [.215, .085], [.18, .1], [0, .105]], { n: 18, hi: [1, 3] }); k.one(() => { for (const a of [.6, -.6]) k.at(Math.sin(a) * .2, .1, -Math.cos(a) * .2, () => k.lathe([[.04, 0], [0, .05]], { n: 6 })) }) })
}
/** The two grilles over the engine. */
export function engineH(k, { slope = false } = {}) {
  const r = roofH(slope), n = [0, 1, slope ? -.27 : -.055]
  for (const [x, z] of [[-.46, -1.98], [.46, -1.86]]) A.on(k, [x, r(0, z) + .005, z], n, () => A.louvre(k, .82, 1.02, { n: 7, cross: 1, rim: .08, h: .06 }))
}
/** The name of its maker on the nose, cast in relief: strokes on a field 2 wide and 4 high. */
const SIGNS = { H: '00-04 24-20 02-22', O: '00-20-24-04-00', T: '10-14 04-24', C: '24-04-00-20', K: '00-04 24-02-20', I: '10-14', S: '24-04-02-22-20-00' }
function makerH(k) {
  k.plate(A.oblong(1.0, .19, .06), .03, { b: .012 }); const id = k.piece, h = .115, u = h / 4, w = .024
  painted(k, id, () => k.one(() => { A.begin(k, 'ink'); [...'HOTCHKISS'].forEach((c, i) => { const x0 = .44 - i * .1; for (const line of SIGNS[c].split(' ')) { const P = line.split('-').map(q => [x0 - q[0] * u * 1.15, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l * w / 2, (b[1] - a[1]) / l * w / 2]; k.quad([a[0] - d[0] - d[1], .052, a[1] - d[1] + d[0]], [b[0] + d[0] - d[1], .052, b[1] + d[1] + d[0]], [b[0] + d[0] + d[1], .052, b[1] + d[1] - d[0]], [a[0] - d[0] + d[1], .052, a[1] - d[1] - d[0]], [0, 1, 0]) } } }) }))
}
/** What is on the nose: the maker's name, two shackles, one lamp. lamp: 'round' (French) or 'slit' (German, on the left fender). */
export function noseKitH(k, { lamp = 'round', name = true } = {}) {
  if (name) A.on(k, [0, 1.36, 3.4], [0, .3, .95], () => makerH(k))
  k.mirror(() => k.at(.46, 0, 0, () => { A.prism(k, [[3.3, .98], [3.52, .94], [3.52, .82], [3.3, .74]], { w: .1, b: .02 }); A.on(k, [0, .88, 3.5], [0, 0, 1], () => A.shackle(k, { w: .17, l: .28, r: .036 })) }))
  if (lamp === 'round') k.at(.5, 1.88, 2.36, () => A.lamp(k, .16, { foot: .1, cover: false })); else k.at(1.26, 1.62, 2.76, () => A.notek(k))
}
/** The silencer on the left fender, with its elbow in front and its tail pipe. */
export const exhaustH = k => k.at(1.4, 1.9, 0, () => { k.lathe([[0, -2.98], [.15, -2.98], [.2, -2.92], [.2, -1.76], [.15, -1.7], [0, -1.7]], { axis: 'z', m: 'main', n: 13, hi: [1, 3] }); k.one(() => { for (const z of [-2.7, -1.98]) { k.at(0, 0, z, () => k.lathe([[.2, -.03], [.225, -.03], [.225, .03], [.2, .03]], { axis: 'z', m: 'frame', n: 13 })); k.at(0, -.22, z, () => A.brick(k, .16, .16, .08, { m: 'frame' })) } }); k.tube([[-.42, .02, -1.36], [-.2, .02, -1.36], [-.02, 0, -1.42], [0, 0, -1.6], [0, 0, -1.74]], .1, { n: 8, m: 'frame', step: 3 }); k.lathe([[0, -3.44], [.06, -3.44], [.075, -3.42], [.075, -2.96]], { axis: 'z', m: 'frame', n: 8 }); k.lathe([[0, -3.445], [.055, -3.445]].reverse(), { axis: 'z', m: 'ink', n: 8 }) })
/** The back: a seam of bolts, towing shackles, two round stops, and a spare road wheel. */
export function sternH(k, { slope = false, spare = true } = {}) {
  const top = roofH(slope)(0, -2.7), lean = .26 / .79
  k.at(0, 1.55, -2.95, () => k.box(2.12, .07, .07, { b: .02 })); k.one(() => { for (let i = 0; i < 7; i++) k.at(-.9 + i * .3, 1.62, -2.95, () => k.lathe([[.045, 0], [0, .06]], { n: 6 })) })
  k.mirror(() => { k.at(.42, 0, 0, () => { A.prism(k, [[-3.04, 1.02], [-3.28, .98], [-3.28, .86], [-3.04, .78]], { w: .1, b: .02 }); A.on(k, [0, .92, -3.26], [0, 0, -1], () => A.shackle(k, { w: .17, l: .28, r: .036 })) }); k.at(.72, .9, -3.12, () => k.lathe([[0, -.24], [.05, -.22], [.12, -.02], [.12, .1]], { axis: 'z', n: 10 })) })
  if (spare) A.on(k, [0, lerp(1.62, top, .56), -2.93 + (lerp(1.62, top, .56) - 1.55) * lean], [0, .3, -.95], () => { k.lathe([[.24, .02], [.335, .02], [.335, .22], [.31, .25], [.28, .25], [.26, .16], [.12, .14], [.1, .24], [0, .25]], { n: 18, m: 'main', hi: [3] }); k.lathe([[.3, .03], [.345, .03], [.345, .24], [.3, .24]], { n: 18, m: 'rubber' }) })
}

// ================================================================ the turret APX-R: y = 0 is the roof of the hull, z = 0 the middle of the ring. The gun sits right of the middle, the cupola left of it.
const LOW = [[-.62, 1.08], [.33, 1.08], [.9, .48], [1.0, -.5], [.62, -1.06], [-.62, -1.06], [-1.0, -.5], [-.95, .48]], TOP = [[-.5, .96, .7], [.26, .96, .7], [.62, .44, .9], [.64, -.4, .9], [.42, -.68, .88], [-.42, -.68, .88], [-.64, -.4, .9], [-.62, .44, .9]]
export function turretH(k) {
  k.lathe([[.86, -.02], [.86, .1]], { n: 22, m: 'frame' })
  plates(k, [...LOW.map(([x, z]) => [x, .07, z]), ...TOP.map(([x, z, y]) => [x, y, z])], [...LOW.map((_, i) => [i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8]), [8, 9, 10, 15], [10, 11, 12, 13, 14, 15], [0, 1, 2, 3, 4, 5, 6, 7]], { b: .085 })
}
/** The four corners of wall i of the turret (0 = the front, 2 = the left side, 4 = the back, 6 = the right side), for onWall. */
export const wallH = i => { const j = (i + 1) % 8, L = q => [LOW[q][0], .07, LOW[q][1]], T = q => [TOP[q][0], TOP[q][2], TOP[q][1]]; return [L(i), L(j), T(j), T(i)] }
/** What sits on the turret. german: the flat ring with a lid of two halves in place of the dome (open: they stand up). */
export function turretKitH(k, { german = false, open = false } = {}) {
  k.at(.04, .89, .0, () => {
    if (german) {
      k.lathe([[.47, -.02], [.44, .13], [.46, .15], [.46, .2], [.4, .22]], { n: 22, hi: [2, 3] }); k.lathe([[.4, .206], [0, .206]], { n: 18, m: open ? 'ink' : 'main' })
      for (const s of [1, -1]) k.at(s * (open ? .42 : 0), .2, 0, () => { k.plate(Array.from({ length: 8 }, (_, i) => { const a = i / 7 * PI; return [s * (Math.sin(a) * .4 + .012) - (open ? s * .42 : 0), Math.cos(a) * .4] }), .055, { b: .02 }); if (!open) k.at(s * .2, .055, 0, () => A.handle(k, .16, .06)) }, open ? [0, 0, s * -2.0] : [0, 0, 0]); for (const s of [1, -1]) k.at(s * .44, .2, 0, () => A.brick(k, .1, .1, .26))
    } else {
      k.lathe([[.47, -.02], [.47, .07], [.42, .1]], { n: 22, hi: [1] }); k.lathe([[.41, .09], [.4, .17], [.35, .29], [.25, .39], [.13, .44], [0, .455]], { n: 22, soft: true }); k.at(0, .3, .335, () => k.box(.24, .09, .1, { b: .025 }), [-.7, 0, 0]); k.at(0, .27, .375, () => A.brick(k, .17, .03, .05, { m: 'ink' })); k.mirror(() => k.at(.355, .25, .0, () => k.at(0, 0, 0, () => A.brick(k, .06, .06, .16)), [0, 0, .6]))
    }
  })
  // a flap with a slit on each side and on the left cheek, round plugs
  const flap = (w, h) => { k.plate(A.oblong(w, h, .05), .045, { b: .018 }); k.at(0, .05, h * .12, () => { A.brick(k, w * .74, .025, .04, { m: 'ink' }); k.at(0, .01, .05, () => A.brick(k, w * .8, .05, .05)) }) }
  A.onWall(k, wallH(2), .52, .52, () => flap(.44, .4)); A.onWall(k, wallH(6), .48, .52, () => flap(.44, .4)); A.onWall(k, wallH(1), .5, .6, () => flap(.4, .32))
  A.onWall(k, wallH(7), .6, .56, () => { k.lathe([[.08, 0], [.08, .03], [.05, .05], [0, .05]], { n: 10 }) })
  // the hatch in the back with its two thick hinges, the hooks
  A.onWall(k, wallH(4), .5, .5, () => { k.plate([[-.34, -.38], [.34, -.38], [.24, .3], [-.24, .3]], .05, { b: .02 }); k.at(0, .05, .05, () => k.box(.24, .08, .08, { b: .025 })) }); k.one(() => { for (const x of [-.42, .42]) k.at(x, .2, -1.05, () => k.rod(.115, .24, { axis: 'x', m: 'main', n: 11 })) }); k.at(-.3, .2, -1.09, () => k.rod(.05, .6, { axis: 'x', m: 'frame', n: 7 }))
  for (const [x, y, z, a] of [[-.42, .8, .8, 0], [.74, .74, -.1, 1.4], [-.74, .74, -.1, -1.4]]) k.at(x, y, z, () => k.tube([[0, -.06, -.06], [0, .1, 0], [0, .15, .07], [0, .1, .13]], .036, { n: 5, step: 2 }), [0, a, 0])
}
/** The gun from its trunnions on: the cast cradle with the box of the coaxial gun beside it. long: the SA 38 of 33 calibres, else the stubby SA 18. */
export function gunH(k, { long = false } = {}) {
  k.at(0, -.03, .1, () => A.on(k, [0, 0, 0], [0, 0, 1], () => k.plate(A.oblong(.66, .52, .1), .03, { m: 'ink', b: 0 })))
  A.prism(k, [[0, -.26], [.3, -.26], [.4, -.18], [.36, .12], [.26, .2], [0, .2]], { w: .36, b: .05 }); k.at(-.27, -.04, .2, () => { k.box(.2, .32, .3, { b: .03 }); A.on(k, [0, 0, .15], [0, 0, 1], () => { k.lathe([[.055, 0], [0, .012]], { n: 9, m: 'ink' }); k.lathe([[.034, 0], [.034, .1], [0, .1]], { n: 7, m: 'frame' }) }) }); k.at(.27, .02, .2, () => k.box(.14, .2, .16, { b: .025 }))
  let e; k.moving('recoil', [0, 0, .4], () => {
    k.at(0, -.13, 0, () => k.lathe([[.1, .3], [.1, long ? .74 : .58], [.07, long ? .8 : .62], [0, long ? .8 : .62]], { axis: 'z', n: 10, hi: [1] }))
    if (long) A.barrel(k, [[.2, .165], [.78, .155], [.79, .175], [.86, .175], [.87, .1], [.95, .085], [1.5, .072]], { bore: .042, n: 14 }); else A.barrel(k, [[.2, .16], [.52, .15], [.53, .115], [.72, .105], [.73, .125], [.8, .125]], { bore: .055, n: 14 })
    e = long ? 1.5 : .8
  })
  return { mouth: [[0, 0, e]] }
}
/** Hull and turret of one of them. */
function tankH(rig, u, { slope, long, german, open, camo, body, turret, number }) {
  gearH(rig); const off = [2, 0, 5]
  rig.add('body', null, k => A.coat(k, { camo }, () => { lowerH(k); fendersH(k); casemateH(k, { slope }); driverH(k); engineH(k, { slope }); sternH(k, { slope }); exhaustH(k); noseKitH(k, { lamp: german ? 'slit' : 'round' }); body?.(k) }))
  const tur = rig.node(null, [0, 2.34, 0]), g = rig.node(tur, [-.15, .42, 1.0])
  rig.add('turret', tur, k => A.coat(k, { camo, off }, () => { turretH(k); turretKitH(k, { german, open }); turret?.(k) }))
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [1, 0, 7] }, () => { r = gunH(k, { long }) }); return r })
  return { tur }
}
/** Tools on the right fender, a jack on the left one. */
function toolsH(k, { aerial = false } = {}) {
  k.at(-1.5, 1.62, .9, () => A.tool(k, 'shovel', .9)); k.at(-1.32, 1.62, 1.1, () => A.tool(k, 'pick', .8)); k.at(-1.36, 1.62, -1.5, () => A.tool(k, 'jack', .72)); k.at(1.36, 1.62, .55, () => A.tool(k, 'bar', .9)); k.at(1.52, 1.62, .4, () => A.tool(k, 'axe', .9))
  k.mirror(() => { k.at(1.24, 1.62, 1.74, () => { A.brick(k, .24, .22, .26); k.at(0, .13, 0, () => k.rod(.05, .2, { axis: 'x', n: 6, m: 'main' })) }); onSideH(k, -.35, 2.1, () => { k.at(0, .04, 0, () => A.brick(k, .24, .1, .14)); k.at(0, .1, 0, () => k.tube([[-.1, 0, .05], [-.09, .04, -.09], [.09, .04, -.09], [.1, 0, .05]], .03, { n: 5, m: 'frame', step: 1 })) }) })
  if (aerial) k.at(-1.32, 1.62, -2.3, () => { k.one(() => { for (let i = 0; i < 3; i++) k.at(0, .2, 0, () => k.at(0, 0, .1, () => A.brick(k, .05, .46, .05), [-.4, 0, 0]), [0, i / 3 * PI * 2, 0]) }); k.at(0, .38, 0, () => A.aerial(k, 2.4)) })
}

// Hotchkiss H35: a very small tank of round castings, the driver behind a visor right of the middle, a many-sided turret with a dome and a stubby 37 mm, an engine deck that falls to the back, six small wheels under three bent pairs of arms. In German hands: a flat split hatch in place of the dome, an aerial, one covered lamp.
models['fr-hotchkiss-h35'] = { family: 'fr-hotchkiss', real: true, paint: FRENCH, paints: { de: YELLOW }, build(rig, u) {
  const german = u.army === 'de', camo = german ? [A.patches({ size: 1.7, cover: .38, seed: 8 }), A.patches({ size: 1.5, cover: .3, seed: 17, m: 'trim' })] : [A.patches({ size: 1.9, cover: .46, seed: 12, m: 'panel' }), A.patches({ size: 1.5, cover: .28, seed: 31, m: 'trim' })]
  return tankH(rig, u, { slope: true, german, camo,
    body: k => { toolsH(k, { aerial: german }); if (german) k.mirror(() => onSideH(k, .75, 1.98, () => A.wrapMark(k, 'de', .2))) },
    turret: k => { if (german) return; for (const i of [3, 5]) A.onWall(k, wallH(i), .5, .5, () => k.at(0, .02, 0, () => k.plate([[0, .24], [.17, 0], [0, -.24], [-.17, 0]], .02, { m: 'accent', b: 0 }))) } })
} }

// ================================================================ the rocket frames
/** A tall rack of angle iron outside the track, on arms from the hull, with two swinging plates on a low beam in front of the wheels; a crate that is its own launcher hangs on each. Measured from a wartime photograph of the side: each crate .44 m wide over its boards and 1.29 m long, their middles 1.38 m apart; 3.0 m over both sides. up: how steep they stand. Draws the left side; returns the muzzles. */
const CRATE = 1.29
export function racksH(k, { up = .54, x = 1.74 } = {}) {
  const bar = (y0, y1, z0, z1, w = .07) => k.at(x, (y0 + y1) / 2, (z0 + z1) / 2, () => A.brick(k, w, Math.max(w, y1 - y0), Math.max(w, z1 - z0), { m: 'main' })), out = []
  k.one(() => { for (const y of [2.22, 1.5]) bar(y, y, -1.62, 1.72); for (const z of [1.7, .55, -.4, -1.6]) bar(1.0, 2.24, z, z); bar(.6, 1.0, -1.78, -1.78); bar(.52, .7, -1.8, .98) }); k.one(() => { for (const z of [1.7, .55, -.4, -1.6]) k.at((x + .9) / 2 + .03, 2.2, z, () => A.brick(k, x - .86, .06, .08)); for (const z of [1.7, -1.6]) k.at((x + 1.0) / 2, 1.66, z, () => A.brick(k, .1, .1, .1)) })
  for (const [z, y] of [[.98, 1.28], [-1.36, 1.5]]) {
    // the swinging plate with its curved slot
    k.at(x + .05, 0, z, () => { A.prism(k, [[-.4, y + .2], [.64, y + .3], [.64, y - .78], [-.1, y - .78], [-.4, y - .5]], { w: .05, b: .015 }) }); k.at(x + .1, y - .34, z - .16, () => k.one(() => { for (let i = 0; i < 5; i++) { const a = .3 + i * .22; k.at(0, -Math.sin(a) * .34 + .2, Math.cos(a) * .4 - .2, () => A.brick(k, .03, .05, .1, { m: 'ink' }), [a + .7, 0, 0]) } }))
    const t = PI / 2 - up, l = CRATE * M, C = Math.cos(t), S = Math.sin(t), foot = [x + .44, y - C * l / 2, z - S * l / 2]
    k.at(...foot, () => k.at(0, 0, 0, () => rocketCrate(k, { l: CRATE }), [0, 0, 0], M), [t, 0, 0]); k.at(x + .1, y, z, () => { k.at(0, 0, -.3, () => A.brick(k, .06, .1, 1.5, { m: 'metal' }), [-up, 0, 0]); k.at(-.04, .1, .1, () => k.rod(.09, .1, { axis: 'x', m: 'metal', n: 9 })) })
    out.push([foot[0], foot[1] + C * (l + .05), foot[2] + S * (l + .05)])
  }
  return out
}
// Panzer 38H 735(f) with the Wurfrahmen 40: the level engine deck and the longer 37 mm of the later Hotchkiss, a German hatch of two halves standing open on the turret, and on each side a tall rack with two open crates that point a fat blunt rocket up and forward.
models['de-hotchkiss-wurfrahmen'] = { family: 'fr-hotchkiss', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.bands({ width: .8, gap: 2.0, slant: .5, wave: 1.1, seed: 5 }), A.bands({ width: .6, gap: 2.2, slant: .5, wave: 1.1, seed: 5, m: 'trim', at: 1.4 })].map(l => ({ ...l, grain: .95 })), army = u.army === 'fr' ? 'de' : u.army
  const r = tankH(rig, u, { slope: false, long: true, german: true, open: true, camo, body: k => toolsH(k, { aerial: true }), turret: k => { for (const [i, v] of [[2, .13], [6, .87]]) A.onWall(k, wallH(i), v, .52, () => A.wrapMark(k, army, .17)) } })
  const racks = rig.add('secondary', null, k => { const out = []; A.coat(k, { camo }, () => k.mirror(s => out.push(...racksH(k).map(([x, y, z]) => [x * s, y, z])))); return { mouth: out } }); rig.second = racks
  return r
} }
