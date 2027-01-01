// The assault guns with the wide casemate of the StuG III Ausf. G: on the Panzer III hull and on the Panzer IV hull. Measured from a side plan and museum pieces. One metre is 1.7. +X is the left side.
// The big parts are made to be used again: gear3, tub3, engine3, fenders3, hull3 (all of those), nose3, back3, deck3, skirts3, casemate3, front3, roof3, cupola3, mgShield3, driverBox4, collarBox3, snout3, gunLong3, gunHowitzer3; for the low one with the short gun: casemateShort3, roofShort, gunShort3, engineShort3, backShort3, noseShort3; for the Ausf. F and F/8, on the measured gear and track guards of de-panzer-3.js: hullF3, noseF3, backF3, casemateF3, fitF3, gunF3, boxF3, kitF3, fanF3, hatchF3, corners3, hullF8, guardsF8; for the flame version: coverFl3, flameTube3.
import { rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { bent, painted, plain } from './rolling.js'
import { GUARD3, HULL3, backP3, deckP3, fendersP3, gearP3, guardY, noseP3, onDeckP3, onEngineP3, onGuard, onNoseP3, onSlopeP3, sidesP3 } from './de-panzer-3.js'
import { YELLOW, GREY, AFRICA, camo43, gear4, link4, tub4, engine4, fenders4, nose4, engineDeck4, back4, onNose, onChin, wheel4 } from './de-panzer-4.js'

export const models = {}
const PI = Math.PI, add = (a, b, t = 1) => a.map((x, i) => x + b[i] * t)

/**
 * A body of flat plates from its corners V = [[x, y, z]...] and its faces F = [[number of a corner...]...], any way round; it must not have hollows. b: the worn, bevelled edge between two plates.
 * Faces that nearly lie in one plane join without an edge. A side without a face stays open.
 */
export function plates(k, V, F, { b = .045, m = 'main' } = {}) {
  const c = mean(V), key = (i, j) => i + ' ' + j, own = new Map(), S = F.map(f => {
    let n = [0, 0, 0]; const q = mean(f.map(i => V[i])); f.forEach((i, j) => { n = add(n, cross(sub(V[i], q), sub(V[f[(j + 1) % f.length]], q))) }); n = unit(n)
    return dot(n, sub(q, c)) < 0 ? { f: [...f].reverse(), n: n.map(x => -x) } : { f, n }
  })
  S.forEach(s => s.f.forEach((i, j) => own.set(key(i, s.f[(j + 1) % s.f.length]), s)))
  const flat = (s, i, j) => { const o = own.get(key(j, i)); return !o || dot(o.n, s.n) > .985 }
  for (const s of S) s.at = new Map(s.f.map((i, j) => {
    const N = s.f.length, h = s.f[(j + N - 1) % N], l = s.f[(j + 1) % N], p = V[i], u = cross(s.n, unit(sub(p, V[h]))), v = cross(s.n, unit(sub(V[l], p))), d = flat(s, h, i) ? 0 : b, e = flat(s, i, l) ? 0 : b, g = dot(u, v), q = 1 - g * g
    return [i, q < 1e-3 ? add(p, u, Math.max(d, e)) : add(add(p, u, (d - g * e) / q), v, (e - g * d) / q)]
  }))
  k.one(() => {
    A.begin(k, m); const tri = (a, z, d, n, ink, hi) => (dot(cross(sub(z, a), sub(d, a)), n) > 0 ? k.tri(a, z, d, n, ink, hi) : k.tri(a, d, z, n, ink, hi))
    for (const s of S) {
      const P = s.f.map(i => s.at.get(i)); for (let i = 1; i + 1 < P.length; i++) tri(P[0], P[i], P[i + 1], s.n)
      s.f.forEach((i, j) => { const l = s.f[(j + 1) % s.f.length], o = own.get(key(l, i)); if (!o || i > l || flat(s, i, l)) return; const n = unit(add(s.n, o.n)), up = s.n[1] > o.n[1] ? s.n : o.n, Q = [s.at.get(i), o.at.get(i), o.at.get(l), s.at.get(l)]; tri(Q[0], Q[1], Q[2], n, up, up[1] > -.3 ? 1 : 0); tri(Q[0], Q[2], Q[3], n, up, up[1] > -.3 ? 1 : 0) })
    }
    V.forEach((_, i) => { const T = S.filter(s => s.at.has(i)); if (T.length !== 3) return; const n = unit(T.reduce((q, s) => add(q, s.n), [0, 0, 0])), up = T.reduce((q, s) => (s.n[1] > q[1] ? s.n : q), T[0].n), P = T.map(s => s.at.get(i)); if (Math.hypot(...cross(sub(P[1], P[0]), sub(P[2], P[0]))) > 1e-6) tri(...P, n, up, 1) })
  })
}

// ================================================================ the Panzer III running gear and hull. z = 0 lies .18 in front of the middle of the wheels, the track guards are at y = 2.2
/** The double road wheel: a dish with six holes, a small one between each two, and a round hub cap on a flange with six bolts. spare: also what shows between its two halves when it lies on the deck. */
export function wheel3(k, r = .442, { spare = false } = {}) {
  const h = .22, q = r - .088, X = (p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })
  X([[r - .01, .05], [r, h - .025], [r - .02, h], [q, h]], { m: 'rubber' }); X([[q, -h], [r - .02, -h], [r, -.05], ...(spare ? [[r - .02, -.03], [q, -.03]] : [])], { m: 'rubber', n: 14 }); if (spare) X([[q, -.04], [0, -.04]], { m: 'main', n: 10 }); X([[0, .05], [r - .02, .05]], { m: 'rubber', n: 6 }); X([[0, -h + .01], [q, -h + .01]], { m: 'frame', n: 7 })
  k.one(() => X([[q, h - .005], [q * .93, h + .015], [q * .84, h - .03], [q * .42, h - .02], [q * .4, h + .035], [q * .27, h + .04], [q * .26, h + .09], [q * .17, h + .125], [0, h + .135]], { m: 'main', hi: [0, 4, 6] }))
  k.one(() => { for (let i = 0; i < 6; i++) { const t = (i + .25) / 6 * PI * 2; k.at(h - .018, Math.cos(t) * q * .59, Math.sin(t) * q * .59, () => X([[q * .125, 0], [0, .004]], { m: 'ink', n: 8 })); const v = t + PI / 6; k.at(h - .018, Math.cos(v) * q * .62, Math.sin(v) * q * .62, () => X([[q * .052, 0], [0, .004]], { m: 'ink', n: 6 })) } })
  A.studs(k, 6, q * .335, h + .03, .018)
}
/** The drive wheel: six arms that grow wider at both ends, a flange with a ring of twenty bolts around a sunken cover, twelve bolts that hold the toothed ring. */
function drive3(k, r = .58) {
  A.spoked(k, r, { x: [.12, .26], rows: [-.18, .2], n: 21, teeth: 21, spokes: 0, hub: .4, rim: .09, bolts: 0, dome: 0, tooth: .08 })
  const P = [[.45, .18], [.53, .135], [.62, .12], [.71, .14], [.79, .2], [.87, .3]]
  k.one(() => { for (let i = 0; i < 6; i++) k.at(.16, 0, 0, () => k.at(0, 0, 0, () => k.plate([...P, ...[...P].reverse().map(([y, z]) => [y, -z])].map(([y, z]) => [-y * r, z * r]), .085, { b: .018 }), [0, 0, -PI / 2]), [(i + .5) / 6 * PI * 2, 0, 0]) })
  k.lathe([[.47 * r, .24], [.46 * r, .33], [.335 * r, .33], [.325 * r, .297], [.05 * r, .305], [.04 * r, .297], [0, .297]], { axis: 'x', n: 20, m: 'main', hi: [1] })
  A.studs(k, 20, .395 * r, .327, .016); A.studs(k, 12, .935 * r, .258, .015)
}
/** The idler: two open rims on a drum with six bolts, eight spokes each that are broad at the drum and thin at the rim; one looks through it. */
function idler3(k, r = .63) {
  const H = .205, q = r - .05, X = (p, o) => k.lathe(p, { axis: 'x', m: 'main', ...o })
  for (const [x, s] of [[.13, 1], [-.14, 0]]) {
    X([[q, x - .06], [r, x - .06], [r, x + .045], [r - .015, x + .06], [q, x + .06], [q, x - .06]], { n: s ? 22 : 16, hi: [2] })
    k.one(() => { for (let i = 0; i < 8; i++) k.at(x - .03, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-H + .03, .085], [-.34, .04], [-q - .01, .022], [-q - .01, -.022], [-.34, -.04], [-H + .03, -.085]], .07, { b: s ? .012 : 0 }), [0, 0, -PI / 2]), [(i + .25) / 8 * PI * 2, 0, 0]) })
  }
  X([[H, -.2], [H, .17], [H - .02, .2], [.04, .2], [.035, .225], [0, .225]], { n: 14, hi: [1] }); A.studs(k, 6, H * .66, .198, .024)
}
/** A return roller with its tyre. */
const roller3 = (k, r = .26) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 13, ...o }); X([[r, -.19], [r, .16], [r - .02, .18], [r - .07, .18]], { m: 'rubber' }); X([[r - .07, .175], [r - .085, .13], [r * .42, .14], [r * .4, .22], [0, .23]], { m: 'main', hi: [3] }); X([[0, -.19], [r, -.19]], { m: 'frame', n: 7 }) }
/** The running gear of a Panzer III or StuG III, measured: six wheels on torsion bars, three rollers near together at the back, the drive wheel with its broad arms in front. z: moves all of it. wheel, rollers: other ones. */
export const gear3 = (rig, { z = 0, w = .68, wheel = wheel3, rollers = roller3 } = {}) => {
  const at = Array.from({ length: 6 }, (_, i) => 2.25 - i * .972 + z), y = .58
  return A.gear(rig, {
    half: 2.12, w, pitch: .204, in: .05, link: link4, sag: .02, road: [{ at, y, r: .442, look: wheel }],
    sprocket: { at: [3.6 + z, 1.22], r: .58, look: drive3 },
    idler: { at: [-3.66 + z, 1.3], r: .63, look: idler3 },
    rollers: { at: [[2.1 + z, 1.52], [-.2 + z, 1.5], [-1.98 + z, 1.5]], r: .26, look: rollers },
    // the arms of the wheels, their stops, and the dampers at both ends
    still: k => { k.one(() => at.forEach(q => { k.at(-.3, y + .1, q + .22, () => A.brick(k, .12, .16, .56, { m: 'frame' }), [.42, 0, 0]); k.at(-.36, y + .52, q - .08, () => A.brick(k, .14, .2, .14)) })); for (const q of [at[0] + .3, at[5] - .32]) k.at(-.34, y + .28, q, () => k.lathe([[0, 0], [.07, 0], [.07, .34], [.1, .36], [.1, .74], [0, .76]], { n: 8, m: 'main', hi: [2] })) },
  })
}
/** The tub between the tracks, 3.24 wide: a flat front deck, a steep plate, and the nose plate that leans in below. eyes: the long side plates with the holes to tow it by, from the end of 1941 on. */
export function tub3(k, { eyes = true } = {}) {
  A.prism(k, [[2.3, 2.2], [3.88, 2.1], [4.43, 1.53], [4.11, .78], [3.7, .66], [2.3, .66]], { w: 3.22, b: .04 })
  plain(k, () => A.prism(k, [[2.4, 2.1], [2.4, .67], [-3.9, .67], [-4.42, 1.0], [-4.5, 1.7], [-4.3, 2.1]], { w: 3.215, b: .03 }))
  // the side plates run on past the nose, with the eyes to tow it by
  if (eyes) k.mirror(() => k.at(1.6, 0, 0, () => { A.prism(k, [[3.7, 1.98], [4.1, 1.8], [4.53, 1.6], [4.58, 1.42], [4.5, 1.26], [4.12, .8], [3.7, .7]], { w: .1, b: .02 }); k.at(0, 1.43, 4.42, () => k.lathe([[.085, -.062], [.085, .062]], { axis: 'x', m: 'ink', n: 9 })); k.at(0, 1.43, 4.42, () => { for (const s of [1, -1]) k.at(s * .055, 0, 0, () => k.lathe(s > 0 ? [[.085, 0], [0, .003]] : [[0, -.003], [.085, 0]], { axis: 'x', m: 'ink', n: 9 })) }) }))
}
/** The engine compartment: a low box that falls away to the back and overhangs it, with an air intake on each side. */
export function engine3(k) {
  A.prism(k, [[-1.3, 2.1], [-1.3, 2.62], [-3.3, 2.56], [-4.52, 2.24], [-4.76, 1.58], [-4.44, 1.56], [-4.1, 2.1]], { w: 3.24, b: .05 })
  k.mirror(() => { k.at(1.8, 0, 0, () => A.prism(k, [[-1.4, 2.18], [-1.4, 2.6], [-2.95, 2.56], [-3.14, 2.4], [-3.14, 2.18]], { w: .46, b: .03 })); A.on(k, [1.8, 2.585, -2.2], [0, 1, -.026], () => A.louvre(k, .36, 1.3, { n: 7, cross: 0, rim: .06, h: .05 })) })
}
/** The track guards: flat, a little lower in front, with a short bent flap at each end. */
export function fenders3(k) {
  k.mirror(() => k.at(2.055, 0, 0, () => {
    A.prism(k, [[3.1, 2.2], [3.98, 2.12], [4.28, 1.9], [4.25, 1.86], [3.96, 2.06], [3.1, 2.14]], { w: .88, b: .015 }); A.prism(k, [[3.12, 2.2], [3.12, 2.14], [-4.2, 2.14], [-4.5, 1.98], [-4.52, 2.02], [-4.2, 2.2]], { w: .88, b: .015 })
    plain(k, () => k.at(.425, 2.13, -.5, () => A.brick(k, .035, .12, 7.3)))
  }))
}
/** The whole hull. engine, fenders: false leaves them out. */
export function hull3(k, { engine = true, fenders = true } = {}) { tub3(k); if (engine) engine3(k); if (fenders) fenders3(k) }
/** Puts fn on the front deck, on the steep plate below it (v: 0 above to 1 below) and on the nose plate. */
export const onDeck3 = (k, x, z, fn, up) => A.on(k, [x, 2.2 - (z - 2.3) * .0633, z], [0, .998, .063], fn, up)
export const onSlope3 = (k, x, v, fn, up) => A.on(k, [x, lerp(2.1, 1.53, v), lerp(3.88, 4.43, v)], [0, .694, .72], fn, up)
export const onNose3 = (k, x, y, fn, up) => A.on(k, [x, y, 4.43 - (1.53 - y) * .427], [0, -.393, .92], fn, up)
/** The two brake hatches with their double lids and hinges. lamp: the blackout lamp in the middle of the steep plate. lock: a folded rest for the long gun there instead. links: spare links on the nose plate. */
export function nose3(k, { lamp = true, lock = false, links = false } = {}) {
  k.mirror(() => onDeck3(k, .84, 3.2, () => {
    for (const s of [1, -1]) k.at(s * .265, 0, 0, () => k.plate(rect(.51, .82), .035, { b: .014 }))
    k.one(() => { for (const s of [1, -1]) for (const z of [-.27, .27]) k.at(s * .5, .05, z, () => { k.rod(.045, .1, { m: 'main', n: 6 }); k.at(s * -.1, -.01, .05, () => A.brick(k, .2, .035, .1)) }) })
  }))
  if (lamp) onSlope3(k, 0, .4, () => { k.at(0, 0, -.06, () => { A.brick(k, .2, .24, .16, { foot: true }) }) }); if (lamp) k.at(0, 1.98, 4.2, () => A.notek(k))
  if (lock) onSlope3(k, -.2, .5, () => { k.at(0, .05, 0, () => A.brick(k, .3, .1, .3)); k.at(0, .16, .1, () => { for (const x of [-.1, .1]) k.at(x, 0, .2, () => A.brick(k, .05, .08, .6)); k.at(0, 0, .52, () => k.lathe([[.1, -.05], [.16, -.05], [.16, .05], [.1, .05]], { m: 'metal', n: 8 })) }) })
  if (links) onNose3(k, 0, 1.15, () => A.spareTrack(k, 11, link4, .66, .206))
}
const cover = (k, w, l) => { k.plate(rect(w - .16, l - .16), .07, { m: 'ink', b: 0 }); k.loft([{ y: .06, p: rect(w, l, .06) }, { y: .1, p: rect(w, l, .06) }, { y: .17, p: rect(w - .16, l - .16, .06), hi: true }], { m: 'main' }) }
/** The engine deck with its four raised covers, and what the back has: a row of bolts, the small lamp, the mufflers under the overhang, the towing bracket. wheels: two spare wheels lie on top. */
export function back3(k, { wheels = true } = {}) {
  const D = (x, z, fn) => A.on(k, [x, z > -3.3 ? 2.62 + (z + 1.3) * .03 : 2.56 + (z + 3.3) * .262, z], z > -3.3 ? [0, 1, -.03] : [0, .967, -.253], fn)
  k.mirror(() => { D(.76, -2.35, () => { k.plate(rect(1.4, 1.5, .04), .03, { b: .012 }); k.at(0, .02, -.1, () => cover(k, 1.1, .62)); k.one(() => { for (const z of [-.5, .5]) k.at(.56, .05, z, () => A.brick(k, .22, .05, .12)) }) }); D(.78, -3.86, () => { k.plate(rect(1.36, 1.0, .04), .03, { b: .012 }); if (!wheels) k.at(0, .02, .02, () => cover(k, 1.06, .62)) }) })
  if (wheels) k.mirror(() => D(.8, -3.86, () => k.at(0, .24, 0, () => { wheel3(k, .442, { spare: true }); k.at(-.22, 0, 0, () => k.rod(.05, .3, { axis: 'x', m: 'frame', n: 6 })) }, [0, 0, PI / 2])))
  A.on(k, [0, 1.92, -4.64], [0, .34, -.94], () => { k.one(() => { for (const x of [-1.3, -.7, .7, 1.3]) for (const z of [.18, 0, -.18]) k.at(x, .0, z, () => k.lathe([[.04, 0], [0, .045]], { n: 4 })) }); k.at(.98, .02, .06, () => { A.brick(k, .14, .2, .12); k.at(0, .16, 0, () => k.rod(.1, .3, { axis: 'x', n: 10 })) }) })
  k.mirror(() => { k.at(.86, 1.42, -4.52, () => k.lathe([[0, -.5], [.14, -.5], [.17, -.44], [.17, .44], [.14, .5], [0, .5]], { axis: 'x', m: 'frame', n: 11, hi: [1, 3] })); k.at(1.3, 1.1, -4.5, () => A.prism(k, [[.1, .2], [-.24, .1], [-.24, -.1], [.1, -.24]], { w: .1, b: .02 })) })
  k.at(0, 1.2, -4.5, () => { k.box(.5, .5, .26, { b: .03 }); for (const x of [-.1, .1]) k.at(x, 0, -.2, () => A.brick(k, .06, .26, .24)); k.at(-.17, 0, -.24, () => k.rod(.045, .34, { axis: 'x', m: 'metal', n: 6 })) })
}
/** The gear on the track guards: tools on the right, the towing cable and the extinguisher on the left, lamps. */
export function deck3(k, { lamps = false } = {}) {
  const F = (x, z, fn, turn = 0) => k.at(x, 2.2, z, fn, [0, turn, 0])
  if (lamps) k.mirror(() => F(2.0, 3.5, () => A.lamp(k, .15, { foot: .2 })))
  F(-2.24, -3.62, () => A.tool(k, 'jack', .95), PI); F(-2.27, .25, () => A.tool(k, 'crank', .9)); F(-2.27, -1.5, () => A.tool(k, 'shovel')); F(-2.06, 2.72, () => A.tool(k, 'block', .8))
  F(2.3, 1.3, () => A.tool(k, 'axe', .9)); F(2.3, -.6, () => A.tool(k, 'bar')); F(2.3, -2.5, () => A.tool(k, 'sledge', .9)); F(2.28, -3.85, () => A.tool(k, 'extinguisher', .8))
  // the cable lies along the foot of the casemate, over its front corner, with the eye out in front
  A.cable(k, [[2.16, 2.25, 3.0], [2.14, 2.25, 2.55], [2.06, 2.27, 2.1], [2.09, 2.38, 1.75], [2.1, 2.4, 1.5], [2.09, 2.28, 1.1], [2.09, 2.25, .5], [2.09, 2.25, -1.2], [2.13, 2.25, -2.0], [2.11, 2.25, -2.8]], { r: .04 })
}
/** The thin plates that hang beside it: four on each side, the first and the last cut at a slope. left, right: which ones are there. */
export function skirts3(k, { left = [0, 1, 2, 3], right = left, x = 2.72 } = {}) {
  const P = [[[3.37, 2.45], [3.37, 1.24], [2.87, 1.0], [1.64, 1.0], [1.64, 3.19]], [[1.61, 3.19], [1.61, 1.0], [-.06, 1.0], [-.06, 3.19]], [[-.09, 3.19], [-.09, 1.0], [-1.73, 1.0], [-1.73, 3.19]], [[-1.76, 3.19], [-1.76, 1.0], [-3.44, 1.0], [-3.44, 2.93]]]
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    k.at(x - .05, 2.86, -.1, () => A.brick(k, .05, .07, 5.2)); k.one(() => { for (const z of [1.2, -.4, -1.4]) k.at((1.85 + x) / 2, 2.86, z, () => A.brick(k, x - 1.85, .05, .09)); for (const z of [2.6, 1, -.6, -2.4]) k.at(x - .14, 2.12, z, () => A.brick(k, .26, .05, .08)) })
    for (const i of s > 0 ? left : right) k.at(x + (i % 2 ? .012 : 0), 0, 0, () => A.prism(k, P[i], { w: .05, b: .014 }))
  }, [0, 0, 0], [s, 1, 1])
}

// ================================================================ the casemate of the Ausf. G, on both hulls. Its places are those of the StuG III: the track guards at y = 2.2
/** The height of its roof: flat in the middle, falling to both sides and a little to the front. */
export const roofY3 = (x, z) => 3.363 - z * .0375 - Math.max(0, Math.abs(x) - .75) * .2136
const HALF3 = f => [[.75, 3.34, .62], [1.61, 3.148, .838], [1.78, 3.114, .8], [.75, 3.42, -1.5], [1.78, 3.2, -1.5], [1.61, f, 2.0], [2.0, f, 1.82], [2.0, f, -1.5]]
/** Its side wall for A.onWall: s 1 the left, -1 the right one. */
export const wall3 = (s = 1, f = 2.2) => { const H = HALF3(f); return [6, 7, 4, 2].map(i => [H[i][0] * s, H[i][1], H[i][2]]) }
/** Where the gun lies: in a gap a little right of the middle. */
export const GUN3 = -.2
/**
 * The bare casemate: leaning sides, the cut front corners, a box on each side of the gun with a long sloped plate above it, two high cheeks along the gun, the roof. foot: where it stands.
 * front: how far the two boxes reach forward.
 */
export function casemate3(k, { foot = 2.2, front = 2.42 } = {}) {
  const H = HALF3(foot), n = H.length, V = [...H, ...H.map(([x, y, z]) => [-x, y, z])], both = f => [f, f.map(i => i + n)]
  plates(k, V, [[0, n, n + 3, 3], ...both([0, 1, 2, 4, 3]), ...both([1, 2, 6, 5]), ...both([2, 6, 7, 4]), [n + 7, 7, 4, 3, n + 3, n + 4], [0, 1, 5, n + 5, n + 1, n]])
  for (const [s, x] of [[1, .33], [-1, .69]]) {
    const W = [[x, foot, front], [1.61, foot, front], [1.61, 2.85, front - .06], [x, 2.85, front - .06], [x, foot, .5], [1.61, foot, .5], [1.61, 3.15, .82], [x, 3.345, .6]].map(([a, b, c]) => [a * s, b, c])
    plates(k, W, [[0, 1, 2, 3], [1, 5, 6, 2], [3, 2, 6], [3, 6, 7], [0, 3, 7, 4]], { b: .04 })
    k.at(s * (x - .03), 0, 0, () => A.prism(k, [[front - .02, foot], [front - .04, 2.88], [2.02, 3.32], [1.9, 3.35], [.4, 3.36], [.4, foot]], { w: .08, b: .018 }))
  }
  plain(k, () => k.at(-.18, foot + .02, 1.95, () => A.brick(k, .94, .04, .9, { m: 'frame' })))
}
const bolt = k => k.lathe([[.06, 0], [.06, .035], [.035, .06], [0, .065]], { n: 6, hi: [1] })
/** The plates on its front: bolted on (to 1943; 'right': only on the box beside the gun) or in one piece, and the driver's heavy flap on the left. */
export function front3(k, { bolted = true, visor = true, front = 2.42 } = {}) {
  const P = (x, y, fn) => A.on(k, [x, y, front - (y - 2.2) * .092], [0, .092, .996], fn)
  if (bolted) {
    P(-1.15, 2.53, () => { k.plate(rect(.92, .6), .07, { b: .02 }); k.one(() => { for (const x of [-.36, 0, .36]) k.at(x, .07, .22, () => bolt(k)); for (const x of [-.36, -.12, .12, .36]) k.at(x, .07, -.23, () => bolt(k)) }) })
    if (bolted !== 'right') P(.97, 2.53, () => { k.plate(rect(1.28, .6), .07, { b: .02 }); k.one(() => { for (const x of [-.54, -.27, 0, .27, .54]) k.at(x, .07, .23, () => bolt(k)); for (const x of [-.54, .54, .4]) k.at(x, .07, -.2, () => bolt(k)) }) })
  }
  if (visor) P(.92, 2.48, () => { k.at(0, .06, -.02, () => A.brick(k, .84, .05, .36, { m: 'ink' })); k.at(0, .06, .06, () => k.loft([{ y: 0, p: rect(.8, .26, .03) }, { y: .1, p: rect(.8, .24, .03) }, { y: .2, p: rect(.66, .12, .03), hi: true }], { m: 'main' })); k.at(0, .1, -.2, () => A.brick(k, .92, .12, .1)); k.one(() => { for (const x of [-.27, .27]) k.at(x, .1, -.1, () => A.brick(k, .09, .1, .12)) }) })
}
/** The commander's ring at the back left: a low drum, eight periscopes under a thin ring, a round lid. shot: the cast slope in front of it that throws shells off, from autumn 1943 on. y = 0 is the roof under its middle. */
export function cupola3(k, { shot = false, open = false } = {}) {
  k.lathe([[.76, -.28], [.75, .05], [.7, .17], [.62, .19]], { n: 22, hi: [1, 2] }); k.lathe([[.5, .16], [.5, .29]], { n: 16, m: 'ink' })
  k.one(() => { for (let i = 0; i < 8; i++) k.at(0, .225, 0, () => k.at(0, 0, .54, () => A.brick(k, .2, .13, .12)), [0, (i + .5) / 8 * PI * 2, 0]) })
  k.lathe([[.5, .28], [.64, .28], [.64, .315], [.48, .32], [.48, .28]], { n: 22, hi: [2] })
  if (open) k.at(0, .32, -.5, () => k.lathe([[.45, 0], [.45, .05], [.38, .08], [0, .09]], { n: 18, hi: [1] }), [-1.2, 0, 0]); else k.at(0, .27, 0, () => { k.lathe([[.45, 0], [.45, .05], [.38, .08], [0, .09]], { n: 18, hi: [1] }); k.at(0, .07, -.44, () => A.brick(k, .3, .1, .2)); k.at(0, .09, .1, () => A.handle(k)) })
  if (shot) { const ring = (r, y, z0, l) => Array.from({ length: 15 }, (_, i) => { const a = (i / 14 - .5) * PI * 1.1; return [Math.sin(a) * r * (1 - .12 * Math.max(0, Math.cos(a))), y, z0 + Math.max(0, Math.cos(a)) * l + Math.min(0, Math.cos(a)) * r] }), P = [ring(.83, -.3, 0, 1.33), ring(.8, -.05, 0, 1.22), ring(.7, .185, 0, .74)]; k.one(() => { A.begin(k, 'main'); for (let j = 0; j < 2; j++) for (let i = 0; i < 14; i++) { const a = P[j][i], c = P[j][i + 1], d = P[j + 1][i + 1], e = P[j + 1][i], N = q => { const t = (q / 14 - .5) * PI * 1.1; return unit([Math.sin(t), j ? 1.3 : .3, Math.max(0, Math.cos(t))]) }; k.quad(a, c, d, e, [N(i), N(i + 1), N(i + 1), N(i)]) } }); k.at(0, .186, 0, () => k.plate(P[2].map(p => [p[0], p[2]]), .004, { b: 0 })) }
}
/** The bent shield of the machine gun on the roof, and the gun. y = 0 is the roof, z = 0 the shield. h: how high it stands, eye: how high the gun lies. */
export function mgShield3(k, { gun = true, lean = .3, h = .44, eye = .2 } = {}) {
  const w = .3, S = [[w + .14, -.34], [w, 0], [.07, 0], [.07, 0], [-.07, 0], [-.07, 0], [-w, 0], [-w - .14, -.34]], put = (P, n) => plates(k, P, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], { b: .008 })
  const Z = y => -y * lean, slab = (a, b, y0, y1, ta = y1, tb = y1) => { const d = unit([b[1] - a[1], 0, -(b[0] - a[0])]), t = .035, q = (p, y) => [p[0], y, p[1] + Z(y)]; const P = [q(a, y0), q(b, y0), q(b, tb), q(a, ta)]; put([...P, ...P.map(p => add(p, d, t))]) }
  slab(S[1], S[2], 0, h); slab(S[4], S[6], 0, h); slab(S[2], S[4], 0, eye - .08); slab(S[2], S[4], eye + .06, h); slab(S[0], S[1], .02, h - .1, h - .1, h); slab(S[6], S[7], .02, h - .1, h, h - .1)
  k.at(0, .06, -.2, () => A.brick(k, .5, .12, .1)); if (gun) k.at(0, eye, -.12 - (eye - .2) * lean, () => A.mg34(k, { drum: false }))
}
/** The roof: the ring of the commander, the loader's double hatch on the right with or without its shield and gun, the slot of the gun sight, small hoods. On the back wall the fan cover, on the corners the hooks. aerial: how many masts. shield: what mgShield3 may be told. */
export function roof3(k, { shot = false, mg = true, aerials = 1, open = false, shield } = {}) {
  const R = (x, z, fn) => A.on(k, [x, roofY3(x, z), z], [Math.abs(x) > .75 ? Math.sign(x) * .209 : 0, .978, .037], fn)
  k.at(.82, 3.36, -.4, () => cupola3(k, { shot, open }))
  R(-.52, -.82, () => { k.plate(A.oblong(.92, 1.0, .08), .03, { b: .012 }); for (const z of [-.24, .24]) k.at(0, .02, z, () => k.plate(A.oblong(.82, .45, .06), .06, { b: .02 })); k.one(() => { for (const z of [-.46, .46]) for (const x of [-.26, .26]) k.at(x, .07, z, () => A.brick(k, .13, .06, .1)) }) })
  if (mg) R(-.52, -.12, () => mgShield3(k, shield))
  // the slot for the gun sight with its sliding cover, the plate over the gun
  R(.42, .42, () => { k.plate(rect(.5, .42), .04, { b: .015 }); k.at(-.04, .04, .02, () => A.brick(k, .2, .015, .26, { m: 'ink' })); k.at(.12, .06, .02, () => A.brick(k, .12, .08, .34)) }); R(-.2, .28, () => k.plate(rect(.62, .5, .04), .03, { b: .012 }))
  k.mirror(() => { R(1.5, .3, () => k.at(0, .02, 0, () => A.brick(k, .14, .05, .14))); A.on(k, [1.8, 3.0, -1.52], [0, 0, -1], () => k.tube([[-.1, 0, -.1], [-.06, .12, -.06], [-.06, .14, .08], [-.12, .03, .14]], .03, { n: 5, m: 'main', step: 2 })) })
  A.on(k, [-.34, 3.06, -1.5], [0, 0, -1], () => k.lathe([[.34, 0], [.34, .12], [.29, .17], [0, .18]], { n: 18, hi: [1] }))
  for (let i = 0; i < aerials; i++) k.at(i ? -1.45 : 1.45, 3.2, -1.62, () => { k.at(0, -.06, .05, () => A.brick(k, .2, .08, .22)); A.aerial(k, 1.5) })
}

/** The extra plates of 1943, bolted on the steep plate and the nose of the hull, with their cone-shaped bolts. */
export function noseBolted3(k) {
  onSlope3(k, 0, .5, () => { k.plate(rect(2.98, .7), .05, { b: .02 }); k.one(() => { for (const x of [-1.28, -.66, 0, .66, 1.28]) k.at(x, .05, .25, () => bolt(k)); for (const x of [-1.3, -.73, -.23, .23, .73, 1.3]) k.at(x, .05, -.25, () => bolt(k)) }) })
  onNose3(k, 0, 1.17, () => { k.plate(rect(2.98, .7), .06, { b: .02 }); k.one(() => { for (const x of [-1.37, -.97, -.31, .31, .97, 1.37]) k.at(x, .06, .22, () => bolt(k)); for (const x of [-1.3, -.92, -.55, .55, .92, 1.3]) k.at(x, .06, -.25, () => bolt(k)) }) })
}
/** Three tubes for smoke on each side of the casemate, one behind and above the other, beside the boxes at the front (spring 1943). */
export const smoke3 = k => k.mirror(() => {
  for (let i = 0; i < 3; i++) A.on(k, [1.76, 2.62 + i * .1, 2.16 - i * .27], [.12, .8, .58], () => { k.lathe([[0, -.15], [.075, -.15], [.095, -.12], [.095, .27], [.075, .27]], { n: 10, hi: [2] }); k.lathe([[.075, .22], [0, .22]], { n: 8, m: 'ink' }) })
  k.at(1.7, 2.62, 1.9, () => A.brick(k, .12, .09, .74), [.36, 0, 0])
})

// ================================================================ the guns. y = 0 is the axis of the gun, z = 0 its trunnions, 1.4 in front of the casemate's zero
/** The collar of flat plates: wider above than below, four bolts on its face. l: how far it reaches. */
export function collarBox3(k, { l = 1.2 } = {}) {
  const P = [[-.45, .56], [.45, .56], [.45, .4], [.2, -.36], [-.2, -.36], [-.45, .4]]
  A.on(k, [0, 0, -.6], [0, 0, 1], () => k.plate(P, l + .6, { b: .03 })); k.one(() => { for (const [x, y] of [[.34, .45], [-.34, .45], [.27, -.02], [-.27, -.02]]) A.on(k, [x, y, l], [0, 0, 1], () => bolt(k)) })
}
/** The cast collar from the end of 1943, a pig's head: broad and flat below behind, narrow in front, with the hole for a machine gun. gun: that hole. */
export function snout3(k, { l = 1.72, hole = true } = {}) {
  const O = (w, u, d) => Array.from({ length: 18 }, (_, i) => { const a = i / 18 * PI * 2, s = Math.sin(a), c = Math.cos(a), q = p => Math.sign(p) * Math.abs(p) ** .8; return [q(s) * w, c > 0 ? c * u : -q(-c) * d] }), R = [[-.35, .5, .52, .42], [-.08, .51, .52, .43], [.2, .51, .52, .43], [.4, .5, .5, .43], [.6, .48, .47, .42], [.78, .44, .42, .41], [.95, .39, .37, .39], [1.08, .34, .32, .36], [1.2, .29, .27, .33], [1.31, .25, .24, .29], [1.42, .22, .21, .26], [1.54, .2, .2, .23], [l - .06, .19, .19, .21], [l, .17, .17, .18]]
  A.on(k, [0, 0, 0], [0, 0, 1], () => k.loft(R.map(([y, w, u, d]) => ({ y, p: O(w, u, d) })), { m: 'main', soft: true })); if (hole) A.on(k, [.3, .3, .82], [.42, .5, .76], () => k.lathe([[.07, -.03], [.06, .012], [0, .012]], { n: 9, m: 'ink' }))
}
/** The long 75 mm L/48 (tip: where the barrel ends and its brake starts). collar: 'snout' or 'box'. */
export function gunLong3(k, { collar = 'snout', tip = 4.34 } = {}) {
  const box = collar === 'box'; if (box) { collarBox3(k); k.lathe([[.27, 1.2], [.27, 1.27], [.21, 1.3], [.21, 1.86], [.23, 1.88], [.23, 1.98], [.16, 2.0]], { axis: 'z', n: 16, hi: [1, 5] }) } else snout3(k)
  let e; k.moving('recoil', [0, 0, 1.4], () => { A.barrel(k, [[box ? 1.9 : 1.66, .145], [2.6, .14], [2.62, .13], [tip, .112]], { open: false }); e = A.brake(k, tip - .02, .112, { R: .21, l: .74 }) })
  return { mouth: [[0, 0, e]] }
}
/** The thick, short 105 mm howitzer with its stepped sleeve. brake: the big muzzle brake, left off on late ones. collar: 'box' or 'snout'. */
export function gunHowitzer3(k, { collar = 'box', brake = true, tip = 3.64 } = {}) {
  if (collar === 'box') { collarBox3(k); k.lathe([[.3, 1.2], [.3, 1.28], [.215, 1.33], [.205, 2.06], [.235, 2.08], [.235, 2.2], [.17, 2.22]], { axis: 'z', n: 18, hi: [1, 5] }) } else snout3(k)
  let e = tip; k.moving('recoil', [0, 0, 1.5], () => { A.barrel(k, [[1.7, .16], [2.9, .155], [tip, .145]], { open: !brake, bore: .09, n: 16 }); if (brake) e = A.brake(k, tip - .02, .145, { R: .26, l: .67, bore: .09 }) })
  return { mouth: [[0, 0, e]] }
}
/** Puts a casemate, drawn by body, and its gun on a hull. y, z: how far the casemate is moved on it. own: body puts its own coat of paint on. */
export function top3(rig, { camo = [], paste = false, own = false, y = 0, z = 0, body, gun }) {
  const g = rig.node(null, [GUN3, 2.67 + y, 1.4 + z])
  rig.add('body', null, k => k.at(0, y, z, () => (!own ? A.coat(k, { camo, paste }, () => body(k)) : body(k))))
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [5, 1, 2] }, () => { r = gun(k) }); return r })
  return { gun: g }
}

// ================================================================ the low fighting room with the short gun (Ausf. E, 1941 to 1942) and what its older hull has of its own
/** The height of the low roof: flat in the middle, falling to both sides, and to the back behind z = -.35. */
export const roofShort3 = (x, z) => 3.3 - Math.max(0, Math.abs(x) - .62) * .158 - Math.max(0, -.35 - z) * .147
/** A flat plate that stands on edge: its side view P = [[z, y]...], at x0 where z = P[0][0] and at x1 where z = z1; d: how thick, to the outside. */
const cheek = (k, P, x0, x1, z1, d) => { const X = z => lerp(x0, x1, (P[0][0] - z) / (P[0][0] - z1)), n = P.length, V = [...P.map(([z, y]) => [X(z), y, z]), ...P.map(([z, y]) => [X(z) + d, y, z])]; plates(k, V, [P.map((_, i) => i), P.map((_, i) => i + n), ...P.map((_, i) => [i, (i + 1) % n, (i + 1) % n + n, i + n])], { b: .015 }) }
/** The bare low room: a box on each side of the gun with a flat sloped roof, two cheeks along the gun, the room behind with its roof in four planes, and the long armoured boxes on both sides. boxes: false leaves those out. Gives back the ids of the side plates (1 left, -1 right), for what is painted on them. */
export function casemateShort3(k, { boxes = true } = {}) {
  const H = [[.62, 3.3, 1.15], [1.595, 3.14, 1.15], [.62, 3.3, -.35], [1.63, 3.14, -.35], [.62, 3.143, -1.42], [1.63, 2.983, -1.42], [1.595, 2.2, 1.15], [1.63, 2.2, -1.3]], n = 8, V = [...H, ...H.map(([x, y, z]) => [-x, y, z])], side = {}, both = f => [f, f.map(i => i + n)]
  plates(k, V, [[0, 8, 10, 2], [2, 10, 12, 4], ...both([0, 1, 3, 2]), ...both([2, 3, 5, 4]), ...both([1, 6, 7, 5, 3]), [7, 15, 13, 12, 4, 5], [0, 1, 6, 14, 9, 8]])
  for (const [s, a, b] of [[1, .36, .62], [-1, .72, .96]]) {
    plates(k, [[a, 2.2, 2.42], [1.6, 2.2, 2.42], [1.6, 2.72, 2.37], [a, 2.72, 2.37], [b, 2.2, 1.1], [1.595, 2.2, 1.1], [1.595, 2.93, 1.1], [b, 2.93, 1.1]].map(([x, y, z]) => [x * s, y, z]), [[0, 1, 2, 3], [3, 2, 6, 7], [1, 5, 6, 2], [0, 3, 7, 4]], { b: .035 })
    // the side is one plate from the front to the long box
    k.at(s * 1.608, 0, 0, () => A.prism(k, [[2.415, 2.2], [2.375, 2.745], [1.1, 3.13], [.83, 3.13], [.83, 2.2]], { w: .1, b: .018 })); side[s] = k.piece
    cheek(k, [[2.36, 2.2], [2.36, 2.75], [1.95, 3.07], [1.12, 3.26], [1.12, 2.2]], s * a, s * b, 1.12, s * .075)
    if (boxes) plates(k, [[1.6, 2.25, .85], [2.13, 2.25, .85], [2.13, 2.95, .85], [1.6, 3.0, .85], [1.6, 2.25, -1.32], [2.13, 2.25, -1.32], [2.13, 2.95, -1.32], [1.6, 3.0, -1.32]].map(([x, y, z]) => [x * s, y, z]), [[0, 1, 2, 3], [4, 5, 6, 7], [1, 5, 6, 2], [3, 2, 6, 7]], { b: .035 })
  }
  plain(k, () => { k.at(-.18, 2.215, 1.8, () => A.brick(k, .98, .03, 1.2, { m: 'frame' })); A.on(k, [-.17, 2.72, 1.16], [0, 0, 1], () => k.plate([[-.62, -.45], [-.76, .42], [.76, .42], [.62, -.45]], .02, { m: 'ink', b: 0 })) })
  return side
}
/** Its walls for A.onWall: the outer side of the long box, the side wall before it. */
export const boxWall3 = (s = 1) => [[2.13 * s, 2.25, .85], [2.13 * s, 2.25, -1.32], [2.13 * s, 2.95, -1.32], [2.13 * s, 2.95, .85]], sideShort3 = (s = 1) => [[1.66 * s, 2.2, 2.4], [1.66 * s, 2.2, .85], [1.66 * s, 2.72, .85], [1.66 * s, 2.72, 2.4]]
/** What is on it: the driver's flap with its slot and the two eye holes above it, the small flap on the left, hooks, two double hatches, the cover and the head of the gun sight, rows of bolts, the folding masts at the back of the boxes. aerials: on which sides one stands, laid: on which sides it lies folded on the plank beside the engine (1 left, -1 right). */
export function roofShort(k, { aerials = [1], laid = [-1] } = {}) {
  const P = (x, y, fn) => A.on(k, [x, y, 2.42 - (y - 2.2) * .096], [0, .096, .995], fn), R = (x, z, fn) => A.on(k, [x, roofShort3(x, z), z], [Math.abs(x) > .62 ? Math.sign(x) * .156 : 0, .988, z < -.35 ? -.145 : 0], fn)
  P(1.02, 2.36, () => { k.at(0, .05, -.05, () => A.brick(k, .8, .06, .16, { m: 'ink' })); k.at(0, .02, .04, () => k.loft([{ y: 0, p: rect(.9, .22, .03) }, { y: .12, p: rect(.88, .2, .03) }, { y: .2, p: rect(.72, .1, .03), hi: true }], { m: 'main' })); k.at(0, .06, -.14, () => A.brick(k, .94, .1, .05)) })
  k.one(() => { for (const x of [.94, 1.14]) P(x, 2.6, () => { k.lathe([[.062, 0], [.062, .02], [.045, .025]], { n: 9 }); k.lathe([[.045, .015], [0, .015]], { n: 8, m: 'ink' }) }) })
  A.onWall(k, sideShort3(), .36, .46, () => { k.loft([{ y: 0, p: rect(.44, .2, .03) }, { y: .08, p: rect(.4, .16, .03), hi: true }], { m: 'main' }); k.at(0, .082, -.02, () => A.brick(k, .26, .012, .035, { m: 'ink' })) })
  for (const s of [1, -1]) A.onWall(k, sideShort3(s), .35, 1.2, () => k.tube([[-.07, 0, -.08], [-.07, .1, -.04], [-.07, .1, .06], [.07, .1, .06], [.07, .1, -.04], [.07, 0, -.08]], .024, { n: 5, m: 'main', step: 1 }))
  for (const s of [1, -1]) R(s * 1.1, -.74, () => {
    for (const z of [.31, -.31]) k.at(0, 0, z, () => k.plate(A.oblong(.92, .6, .05), .045, { b: .015 }))
    k.one(() => { for (const x of [-.27, .27]) for (const z of [.6, -.6]) k.at(x, .05, z, () => { A.brick(k, .16, .05, .13); k.rod(.035, .18, { axis: 'x', m: 'main', n: 5 }) }) }); for (const z of [.2, -.2]) k.at(s * .15, .05, z, () => A.handle(k, .18, .06))
  })
  // the gun sight looks out of a gap in the roof in front of the commander
  R(1.0, .52, () => { k.plate([[-.36, -.4], [-.36, .16], [-.14, .42], [.42, .42], [.42, -.4]], .03, { b: .012 }); k.plate([[-.28, -.32], [-.28, .13], [-.1, .34], [.12, .34], [.12, -.32]], .036, { m: 'ink', b: 0 }); k.at(.27, .03, 0, () => k.plate(rect(.24, .7), .035, { b: .012 })); k.at(-.06, .02, .06, () => { k.lathe([[.07, 0], [.07, .16]], { n: 8, m: 'frame' }); k.at(0, .22, 0, () => A.brick(k, .16, .17, .17, { m: 'frame' })); k.at(0, .22, .09, () => A.brick(k, .1, .1, .012, { m: 'glass' })) }) })
  k.one(() => { const b = (x, z) => R(x, z, () => k.lathe([[.026, 0], [0, .026]], { n: 4 })); for (let i = -7; i <= 7; i++) b(i * .205, 1.06); for (const s of [1, -1]) for (let i = 0; i < 6; i++) { b(s * .6, .85 - i * .4); b(s * 1.56, .85 - i * .4) } for (const x of [-.4, 0, .4]) b(x, -1.34) })
  R(0, -.35, () => k.at(0, 0, 0, () => A.brick(k, 1.2, .012, .02, { m: 'frame' })))
  for (const s of aerials) k.at(s * 1.88, 2.98, -1.42, () => { k.at(0, -.1, .06, () => A.brick(k, .12, .1, .16)); k.at(0, -.05, 0, () => k.rod(.05, .16, { axis: 'x', n: 7 })); k.at(0, 0, 0, () => A.aerial(k, 2.6), [-.12, 0, 0]) })
  for (const s of laid) { k.at(s * 1.88, 2.98, -1.42, () => { k.at(0, -.1, .06, () => A.brick(k, .12, .1, .16)); k.at(0, -.05, 0, () => k.rod(.05, .16, { axis: 'x', n: 7 })) }); k.at(s * 1.8, 2.92, -1.44, () => A.aerial(k, 2.6), [-PI / 2 - .02, 0, 0]) }
}
/** "375" in round white figures, .22 m high, as on the photograph. on: the piece they lie on, so that no ink runs around them. */
function white375(k, on) {
  const S = [[[[0, .86], [.12, .97], [.38, 1], [.7, .97], [.88, .84], [.88, .69], [.72, .57], [.42, .53], [.76, .48], [.95, .34], [.95, .18], [.77, .04], [.42, 0], [.12, .03], [0, .14]]], [[[0, .97], [1, .97]], [[.94, .97], [.6, .5], [.38, 0]]], [[[.92, .97], [.1, .97]], [[.16, .97], [.08, .53], [.35, .61], [.65, .59], [.9, .46], [.97, .28], [.86, .1], [.55, 0], [.25, .01], [0, .12]]]]
  const way = k.m.determinant() < 0 ? -1 : 1, was = k.piece, h = .36, w = .15, step = .2, t = .026
  k.piece = on - 1; k.one(() => { A.begin(k, 'accent'); S.forEach((L, i) => { for (const P of L) { const Q = P.map(([x, y]) => [(1.5 * step - .025 - i * step - x * w) * way, (y - .5) * h]), D = Q.slice(1).map((b, j) => { const a = Q[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] }), E = Q.map((_, j) => { const a = D[Math.max(0, j - 1)], b = D[Math.min(D.length - 1, j)], q = Math.max(.35, 1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) / q * t, (a[1] + b[1]) / q * t] })
    for (let j = 0; j + 1 < Q.length; j++) k.quad(...[[Q[j], E[j], 1], [Q[j + 1], E[j + 1], 1], [Q[j + 1], E[j + 1], -1], [Q[j], E[j], -1]].map(([p, e, q]) => [p[0] + e[0] * q, .014, p[1] + e[1] * q]), [0, 1, 0]) } }) }); k.piece = was
}
/** The short 75 mm L/24: a cast block with round shoulders, a flange like a lens, the thick sleeve and the short barrel. y = 0 is its axis, z = 0 lies 1.4 in front of the casemate's zero. */
export function gunShort3(k) {
  const O = (w, h, p = .62) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2, q = v => Math.sign(v) * Math.abs(v) ** p; return [q(Math.sin(a)) * w, q(Math.cos(a)) * h] })
  A.on(k, [0, 0, 0], [0, 0, 1], () => { k.loft([[-.25, .43, .33], [.44, .43, .33], [.55, .41, .31], [.62, .36, .26], [.64, .3, .2]].map(([y, w, h]) => ({ y, p: O(w, h) })), { m: 'main', soft: true }); k.loft([[.62, .36, .22], [.7, .36, .22], [.73, .33, .19]].map(([y, w, h], i) => ({ y, p: O(w, h, .8), hi: i === 1 })), { m: 'main' }) })
  k.one(() => { for (const x of [-.29, .29]) A.on(k, [x, 0, .72], [0, 0, 1], () => bolt(k)); k.at(.2, .33, .2, () => A.brick(k, .1, .06, .16)) })
  k.moving('recoil', [0, 0, 1.0], () => { k.lathe([[.2, .72], [.2, .78], [.137, .82], [.137, 1.24], [.128, 1.28], [.1, 1.33]], { axis: 'z', n: 16, hi: [1, 4] }); A.barrel(k, [[1.3, .092], [1.75, .086]], { bore: .052, n: 14 }) })
  return { mouth: [[0, 0, 1.75]] }
}
/** The engine compartment of the Ausf. A to F: smooth, with two big double hatches, two small ones on the slope behind, a grating over the air on each side. */
export function engineShort3(k) {
  A.prism(k, [[-1.3, 2.1], [-1.3, 2.64], [-3.05, 2.58], [-4.45, 2.2], [-4.62, 1.68], [-4.36, 1.6], [-4.1, 2.1]], { w: 3.24, b: .045 })
  const D = (x, z, fn) => A.on(k, [x, z > -3.05 ? 2.64 + (z + 1.3) * .0343 : 2.58 + (z + 3.05) * .2714, z], z > -3.05 ? [0, 1, -.034] : [0, .965, -.262], fn), hinge = (x, z) => k.at(x, .03, z, () => { A.brick(k, .2, .05, .16); k.rod(.035, .2, { axis: 'x', m: 'main', n: 5 }) })
  k.mirror(() => {
    D(.77, -2.16, () => { for (const z of [.33, -.33]) k.at(0, 0, z, () => k.plate(A.oblong(1.24, .64, .12), .035, { b: .012 })); k.one(() => { for (const x of [-.36, .36]) for (const z of [.68, -.68]) hinge(x, z) }); for (const z of [.1, -.1]) for (const x of [-.4, .4]) k.at(x, .035, z, () => A.handle(k, .12, .05)) })
    D(.78, -3.72, () => { k.plate(A.oblong(1.14, .8, .14), .035, { b: .012 }); k.one(() => { for (const x of [-.34, .34]) hinge(x, .42) }); k.at(0, .035, -.26, () => A.handle(k, .16, .05)) })
    k.at(1.79, 0, 0, () => A.prism(k, [[-1.5, 2.18], [-1.5, 2.56], [-2.8, 2.5], [-2.86, 2.18]], { w: .34, b: .02 })); A.on(k, [1.79, 2.54, -2.14], [0, 1, -.046], () => A.louvre(k, .28, 1.16, { kind: 'mesh', rim: .04, h: .04 }))
    // two strips with bolts along the back edge
    A.on(k, [.9, 1.97, -4.535], [0, .31, -.95], () => { k.plate(rect(1.3, .3), .03, { b: .01 }); k.one(() => { for (const x of [-.55, -.18, .18, .55]) for (const z of [.09, -.09]) k.at(x, .03, z, () => k.lathe([[.03, 0], [0, .03]], { n: 4 })) }) })
  })
  D(0, -3.05, () => A.brick(k, 3.1, .02, .04))
}
/** Its back: the mufflers under the overhang, the coupling, the hooks, and the armoured box for smoke candles right of the middle, which carried the cross. */
export function backShort3(k, { mark } = {}) {
  k.mirror(() => { k.at(.84, 1.4, -4.48, () => k.lathe([[0, -.52], [.13, -.52], [.16, -.46], [.16, .46], [.13, .52], [0, .52]], { axis: 'x', m: 'frame', n: 11, hi: [1, 3] })); k.at(1.3, 1.42, -4.62, () => k.tube([[0, 0, .1], [.12, -.02, -.06], [.2, -.1, -.14], [.22, -.2, -.16]], .05, { m: 'frame', n: 6 })); k.at(1.36, 1.0, -4.5, () => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => A.prism(k, [[.16, .16], [-.12, .1], [-.18, 0], [-.12, -.1], [.16, -.2]], { w: .05, b: .012 })); k.at(0, 0, -.09, () => k.rod(.04, .32, { axis: 'x', m: 'metal', n: 6 })) }) })
  k.at(0, 1.12, -4.5, () => { k.box(.42, .4, .22, { b: .03 }); for (const y of [-.1, .1]) k.at(0, y, -.18, () => A.brick(k, .24, .05, .2)); k.at(0, 0, -.2, () => k.rod(.045, .34, { m: 'metal', n: 6 })) })
  k.at(-.62, 1.86, -4.78, () => { k.at(0, .02, .02, () => { for (const x of [-.36, .36]) k.at(x, .12, .08, () => A.brick(k, .06, .3, .2)) }); k.box(.98, .5, .2, { b: .025, foot: true }); k.at(0, .51, 0, () => A.brick(k, 1.02, .03, .24)); if (mark) A.on(k, [0, .25, -.1], [0, 0, -1], mark) })
  A.on(k, [.3, 1.98, -4.55], [0, .31, -.95], () => { A.brick(k, .24, .14, .16); k.at(0, .075, 0, () => A.brick(k, .16, .01, .06, { m: 'glow' })) })
}
/** Its nose: hatches as on the later one, a strip that throws off water before the driver, the two folding armoured lamps with their slots, clevises to tow it by. */
export function noseShort3(k, { links = true } = {}) {
  nose3(k, { lamp: false, links }); k.at(1.0, 2.2, 2.62, () => A.brick(k, 1.16, .05, .08, { foot: true })); onDeck3(k, 0, 3.82, () => A.brick(k, 3.1, .02, .06, { foot: true }))
  k.mirror(() => {
    k.at(1.3, 1.8, 4.2, () => { k.at(0, .02, -.02, () => A.brick(k, .34, .12, .24)); A.on(k, [0, .06, -.1], [0, 0, 1], () => k.loft([{ y: 0, p: ARCH(.15, .42) }, { y: .06, p: ARCH(.19, .5) }, { y: .2, p: ARCH(.19, .5), hi: true }, { y: .215, p: ARCH(.17, .48) }], { m: 'main' })); k.at(0, .26, .118, () => A.brick(k, .17, .028, .012, { m: 'ink' })) }, [-.1, 0, 0])
    k.at(1.36, 1.5, 4.5, () => { for (const x of [-.1, .1]) k.at(x, 0, 0, () => A.prism(k, [[-.1, .3], [.08, .14], [.16, .02], [.1, -.12], [-.12, -.2]], { w: .06, b: .015 })); k.at(0, .0, .06, () => k.rod(.045, .4, { axis: 'x', m: 'metal', n: 7 })) })
  })
}
const ARCH = (r, h) => [[-r, 0], ...Array.from({ length: 9 }, (_, i) => { const a = PI - i / 8 * PI; return [Math.cos(a) * r, h - r + Math.sin(a) * r] }), [r, 0]]

// ================================================================ the StuG III Ausf. F, measured anew on the hull of de-panzer-3.js (gearP3, fendersP3, HULL3): z = 0 as there, the track guards at their true height of 2.34 to 2.42
/** The bare hull of the Ausf. F: the tub with its steep nose, the engine room that falls away to the back, air intakes with gratings, engine doors without hoods, track guards. */
export function hullF3(k) {
  A.prism(k, HULL3.nose, { w: 3.18, b: .035 })
  plain(k, () => A.prism(k, [[2.4, 2.2], [2.4, .67], [-3.6, .67], [-4.3, 1.0], [-4.42, 1.5], [-4.25, 2.2]], { w: 3.16, b: .03 }))
  A.prism(k, [[-1.15, 2.1], [-1.15, 2.77], [-3.12, 2.7], [-4.46, 2.34], [-4.6, 1.94], [-4.5, 1.93], [-4.2, 2.1]], { w: 3.25, b: .03 })
  sidesP3(k, { ports: [], aerial: null, escape: false }); deckP3(k, { covers: false }); fendersP3(k)
}
/** Its nose: doors over the brakes, a strip before the driver, the two lamps under folding armoured covers with their slots, clevises. links: spare links side by side below. */
export function noseF3(k, { links = 9 } = {}) {
  noseP3(k, { early: true, lamps: null, links }); k.at(.97, 2.19, 2.54, () => A.brick(k, 1.2, .07, .09, { foot: true })); k.at(-.95, 2.19, 2.54, () => A.brick(k, 1.1, .035, .07, { foot: true }))
  k.mirror(() => k.at(1.38, 1.76, 3.99, () => { k.at(0, .03, -.06, () => A.brick(k, .34, .12, .3)); A.on(k, [0, .04, -.1], [0, 0, 1], () => k.loft([{ y: 0, p: ARCH(.15, .44) }, { y: .06, p: ARCH(.19, .52) }, { y: .19, p: ARCH(.19, .52), hi: true }, { y: .21, p: ARCH(.17, .5) }], { m: 'main' })); k.at(0, .27, .112, () => A.brick(k, .17, .028, .012, { m: 'ink' })) }, [-.08, 0, 0]))
}
/** Its back: a lip with bolts, two round mufflers, the sheet of two halves that turns the cooling air down, the coupling, clevises. */
export function backF3(k) {
  A.on(k, [0, 2.14, -4.53], [0, .33, -.944], () => { k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .25, 0, .17, () => k.lathe([[.018, 0], [0, .02]], { n: 4 })) }); k.at(.36, 0, 0, () => { k.plate([[-.15, .19], [.15, .19], [.14, -.2], [-.14, -.2]], .045, { b: .012 }); k.at(0, .045, -.17, () => A.brick(k, .22, .03, .03)) }) })
  k.mirror(() => {
    k.at(.84, 1.5, -4.5, () => k.lathe([[0, -.52], [.13, -.52], [.16, -.46], [.16, .46], [.13, .52], [0, .52]], { axis: 'x', m: 'frame', n: 11, hi: [1, 3] })); k.tube([[1.3, 1.5, -4.5], [1.42, 1.48, -4.54], [1.47, 1.42, -4.68]], .055, { m: 'frame', n: 6, step: 2 })
    bent(k, [[-4.58, 1.95], [-4.93, 1.66], [-4.74, 1.39]], .03, 1.08, .03); k.one(() => { for (const x of [.3, .82]) k.at(x, 1.83, -4.74, () => A.brick(k, .05, .03, .34), [-.69, 0, 0]) })
    k.at(1.38, 1.22, -4.34, () => { k.one(() => { for (const x of [-.08, .08]) k.at(x, 0, 0, () => A.prism(k, [[.16, .16], [-.12, .1], [-.2, 0], [-.12, -.1], [.16, -.2]], { w: .05, b: .01 })) }); k.at(0, 0, -.1, () => k.rod(.04, .3, { axis: 'x', m: 'metal', n: 6 })) })
  })
  k.at(0, 1.08, -4.5, () => { k.box(.42, .42, .24, { b: .03 }); for (const y of [-.1, .1]) k.at(0, y, -.18, () => A.brick(k, .24, .05, .2)); k.at(0, 0, -.2, () => k.rod(.045, .34, { m: 'metal', n: 6 })) })
}
/** The height of its roof: two planes that fall to the sides, and to the back behind z = -.12. And the way out of it. */
export const roofF3 = (x, z) => { const t = Math.max(0, (-.12 - z) / 1.33), c = z > -.12 ? lerp(3.31, 3.37, (1.22 - z) / 1.34) : lerp(3.37, 3.18, t), s = lerp(3.15, 2.99, t); return lerp(c, s, Math.max(0, Math.abs(x) - .62) / .99) }
export const onRoofF3 = (k, x, z, fn, up) => { const e = .02, y = roofF3(x, z); A.on(k, [x, y, z], unit([(roofF3(x - e, z) - roofF3(x + e, z)) / (2 * e), 1, (roofF3(x, z - e) - roofF3(x, z + e)) / (2 * e)]), fn, up) }
/** The bare fighting room of the Ausf. F (and F/8): two boxes beside the gun with long sloped plates, cheeks along the gun, a roof in four planes, the raised wedge on its back half that the fan sits on, the long boxes on both sides. Gives back the ids of the long boxes (1 left, -1 right). */
export function casemateF3(k) {
  const H = [[.62, 3.31, 1.22], [1.6, 3.15, 1.2], [.62, 3.37, -.12], [1.63, 3.15, -.12], [.62, 3.18, -1.45], [1.63, 2.99, -1.45], [1.53, 2.2, 1.2], [1.63, 2.2, -1.25]], n = 8, V = [...H, ...H.map(([x, y, z]) => [-x, y, z])], side = {}, both = f => [f, f.map(i => i + n)]
  plates(k, V, [[0, 8, 10, 2], [2, 10, 12, 4], ...both([0, 1, 3, 2]), ...both([2, 3, 5, 4]), ...both([1, 6, 7, 5, 3]), [7, 15, 13, 12, 4, 5], [0, 1, 6, 14, 9, 8]])
  for (const [s, a, c, b] of [[1, .3, .39, .6], [-1, .71, .8, 1.0]]) {
    plates(k, [[a, 2.2, 2.47], [1.6, 2.2, 2.47], [1.6, 2.75, 2.41], [c, 2.75, 2.41], [a, 2.2, 1.1], [1.5, 2.2, 1.1], [1.5, 3.145, 1.23], [b, 3.145, 1.23]].map(([x, y, z]) => [x * s, y, z]), [[0, 1, 2, 3], [3, 2, 6, 7], [0, 3, 7, 4]], { b: .035 })
    k.at(s * 1.608, 0, 0, () => A.prism(k, [[2.46, 2.2], [2.4, 2.765], [1.24, 3.155], [.72, 3.155], [.72, 2.2]], { w: .1, b: .018 }))
    cheek(k, [[2.4, 2.2], [2.37, 2.79], [1.9, 3.12], [1.2, 3.3], [1.2, 2.2]], s * (a + .05), s * b, 1.2, s * .075)
    plates(k, [[1.6, 2.36, 1.08], [2.13, 2.36, .8], [2.13, 2.95, .8], [1.6, 2.98, 1.08], [1.6, 2.36, -1.1], [2.13, 2.36, -1.1], [2.13, 2.95, -1.1], [1.6, 2.98, -1.1]].map(([x, y, z]) => [x * s, y, z]), [[0, 1, 2, 3], [4, 5, 6, 7], [1, 5, 6, 2], [3, 2, 6, 7]], { b: .035 }); side[s] = k.piece
  }
  A.prism(k, [[.02, 3.3], [-.06, 3.435], [-.77, 3.435], [-1.44, 3.19], [-1.44, 3.1], [0, 3.2]], { w: 1.12, b: .02 })
  plain(k, () => { k.at(-.2, 2.215, 1.8, () => A.brick(k, .98, .03, 1.2, { m: 'frame' })); A.on(k, [-.19, 2.72, 1.25], [0, 0, 1], () => k.plate([[-.6, -.45], [-.78, .5], [.78, .5], [.6, -.45]], .02, { m: 'ink', b: 0 })) })
  return side
}
/** The walls of it for A.onWall: the outer side of the long box, the side wall before it. */
export const boxWallF3 = (s = 1) => [[2.13 * s, 2.36, .8], [2.13 * s, 2.36, -1.1], [2.13 * s, 2.95, -1.1], [2.13 * s, 2.95, .8]], sideF3 = (s = 1) => [[1.658 * s, 2.2, 2.4], [1.658 * s, 2.2, .8], [1.658 * s, 2.75, .8], [1.658 * s, 2.75, 2.4]]
/** The round cover of the fan: a low drum, a gap all around, a flat disc on top. y = 0 is its foot. */
export function fanF3(k) {
  k.lathe([[.285, 0], [.285, .165], [.27, .175]], { n: 20, hi: [1] }); k.lathe([[.24, .15], [.24, .215]], { n: 16, m: 'ink' }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, .195, 0, () => k.at(0, 0, .25, () => A.brick(k, .07, .04, .05)), [0, i / 6 * PI * 2, 0]) }); k.lathe([[.24, .208], [.325, .208], [.325, .235], [.31, .245], [0, .245]], { n: 22, hi: [2] })
  k.one(() => { for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * PI * 2; k.at(Math.sin(a) * .25, .244, Math.cos(a) * .25, () => k.lathe([[.02, 0], [0, .02]], { n: 4 })) } })
}
/** A door in its roof of two leaves, hinged in front and behind. s: 1 the commander's on the left, -1 the loader's. open: both leaves thrown back, a telescope with two arms stands in the hole. */
export function hatchF3(k, s, { open = false } = {}) {
  const leaf = l => { k.plate(A.oblong(.9, l, .05), .04, { b: .014 }) }, hinges = z => onRoofF3(k, s * 1.11, z, () => k.one(() => { for (const x of [-.26, .26]) k.at(x, .035, 0, () => { A.brick(k, .15, .05, .14); k.rod(.032, .18, { axis: 'x', m: 'main', n: 5 }) }) }))
  hinges(-.33); hinges(-1.38)
  if (!open) { onRoofF3(k, s * 1.11, -.545, () => { leaf(.38); k.at(s * .2, .04, -.1, () => A.handle(k, .18, .06)) }); onRoofF3(k, s * 1.11, -1.055, () => { leaf(.6); k.at(s * .2, .04, .2, () => A.handle(k, .18, .06)) }); return }
  onRoofF3(k, s * 1.11, -.86, () => { k.plate(A.oblong(.94, 1.0, .06), .016, { b: 0 }); k.at(0, .004, 0, () => k.plate(A.oblong(.84, .92, .05), .016, { m: 'ink', b: 0 })) })
  // the front leaf lies forward with its hinge end a little raised, the long one hangs back over the edge
  k.at(s * 1.11, roofF3(1.11, -.3) + .1, -.3, () => k.at(0, 0, .2, () => { leaf(.38); k.at(0, .035, 0, () => k.plate(A.oblong(.74, .25, .04), .025, { b: .008 })) }), [.2, 0, s * -.15]); k.at(s * 1.11, roofF3(1.11, -1.4) + .07, -1.4, () => k.at(0, 0, -.31, () => { leaf(.6); k.at(0, .035, 0, () => k.plate(A.oblong(.74, .46, .04), .025, { b: .008 })) }), [-.2, 0, s * -.1])
  for (const x of [-.1, .1]) k.at(s * 1.02 + x, 2.95, -.5, () => { k.lathe([[.052, 0], [.05, .56], [.062, .58], [.066, .68], [.045, .735], [0, .745]], { n: 10, m: 'frame', hi: [2, 3] }); A.on(k, [0, .65, .05], [0, 0, 1], () => k.lathe([[.045, 0], [.045, .03], [0, .026]], { n: 8, m: 'glass' })) })
}
/** What is on the room: the driver's flap with its slot, two eye holes, the slit on the left side, hooks, doors, the gun sight in its gap with the two small plates beside it, the fan, rows of bolts, the two masts of 2 m that lean back. open: the commander's door stands open. lean: how far back the left and the right mast lean, false: no masts. sight: false closes the gap for the gun sight with a lid. */
export function fitF3(k, { open = true, lean = [1.05, .6], sight = true } = {}) {
  const P = (x, y, fn) => A.on(k, [x, y, 2.47 - (y - 2.2) * .109], [0, .108, .994], fn)
  P(1.03, 2.43, () => { k.at(0, .05, -.06, () => A.brick(k, .8, .06, .16, { m: 'ink' })); k.at(0, .02, .04, () => k.loft([{ y: 0, p: rect(.9, .22, .03) }, { y: .13, p: rect(.88, .2, .03) }, { y: .24, p: rect(.72, .1, .03), hi: true }], { m: 'main' })); k.at(0, .05, -.15, () => A.brick(k, .7, .09, .05)) })
  k.one(() => { for (const x of [.93, 1.12]) P(x, 2.67, () => { k.lathe([[.055, 0], [.055, .016], [.04, .02]], { n: 9 }); k.lathe([[.04, .012], [0, .012]], { n: 8, m: 'ink' }) }) })
  A.onWall(k, sideF3(), .27, .41, () => { k.loft([{ y: 0, p: rect(.44, .26, .03) }, { y: .1, p: rect(.34, .13, .03), hi: true }], { m: 'main' }); k.at(0, .102, -.01, () => A.brick(k, .25, .012, .03, { m: 'ink' })) })
  for (const s of [1, -1]) { k.at(s * 1.658, 2.84, 1.82, () => A.on(k, [0, 0, 0], [s, 0, 0], () => k.tube([[-.075, 0, -.09], [-.075, .09, -.05], [-.075, .09, .05], [-.05, .09, .09], [.05, .09, .09], [.075, .09, .05], [.075, .09, -.05], [.075, 0, -.09]], .022, { n: 5, m: 'main', step: 1 }))); hatchF3(k, s, { open: open && s > 0 }) }
  onRoofF3(k, .92, .56, () => { k.plate(rect(.5, .56), .02, { b: .008 }); k.plate(rect(.36, .46), .026, { m: 'ink', b: 0 }); if (sight) k.at(0, .0, .02, () => { k.lathe([[.075, 0], [.075, .17]], { n: 9, m: 'frame' }); k.at(0, .23, 0, () => A.brick(k, .17, .15, .18, { m: 'frame' })); k.at(0, .235, .092, () => A.brick(k, .11, .09, .012, { m: 'glass' })) }); if (!sight) { k.at(0, .01, 0, () => k.plate(rect(.37, .48), .035, { b: .01 })); k.at(0, .05, .12, () => A.handle(k, .16, .04)) } for (const q of [1, -1]) k.at(q * .215, .02, 0, () => A.prism(k, [[-.25, 0], [.25, 0], [-.1, .2], [-.25, .2]], { w: .03, b: .008 })) })
  k.at(-.2, 3.43, -.41, () => fanF3(k)); k.at(.38, 3.435, -.56, () => A.mushroom(k, .09))
  k.one(() => { const b = (x, z) => onRoofF3(k, x, z, () => k.lathe([[.024, 0], [0, .024]], { n: 4 })); for (let i = -7; i <= 7; i++) b(i * .205, 1.13); for (const s of [1, -1]) { for (let i = 0; i < 4; i++) b(s * 1.55, .9 - i * .32); for (let i = 0; i < 6; i++) b(s * .66, .9 - i * .2) } for (const s of [1, -1]) for (const z of [-.28, -.5]) A.on(k, [1.63 * s, 3.06, z], [s, 0, 0], () => k.lathe([[.032, 0], [.02, .03], [0, .035]], { n: 6 })) })
  if (lean) [1, -1].forEach((s, i) => k.at(s * 1.88, 2.96, -1.2, () => { k.at(0, -.16, .08, () => A.brick(k, .2, .18, .08)); k.at(0, -.05, -.02, () => k.rod(.055, .2, { axis: 'x', n: 8 })); k.at(0, 0, -.02, () => { k.lathe([[.075, 0], [.075, .05], [.055, .08], [.05, .2], [0, .21]], { n: 8, m: 'rubber' }); k.lathe([[.03, .18], [.014, 3.4], [0, 3.4]], { n: 5, m: 'frame' }) }, [-lean[i], 0, 0]) }))
}
/** The long 75 mm gun of the Ausf. F: a tall box that is narrower below, with four bolts on its face, the wide plate with round shoulders behind it, a smooth sleeve, a barrel with a brake of two chambers. y = 0 is its axis, z = 0 lies 1.4 in front of the room's zero. tip: where its brake starts (L/43; the L/48 is .65 longer). */
export function gunF3(k, { tip = 4.0 } = {}) {
  boxF3(k); k.lathe([[.225, 1.1], [.225, 2.1], [.2, 2.17], [.13, 2.18]], { axis: 'z', n: 20, hi: [1] })
  let e; k.moving('recoil', [0, 0, 1.4], () => { A.barrel(k, [[2.1, .118], [tip, .105]], { open: false }); e = A.brake(k, tip - .02, .105, { R: .195, l: .62 }) })
  return { mouth: [[0, 0, e]] }
}
/** The box around that gun and the plate behind it, without the sleeve. */
export function boxF3(k) {
  const P = [[-.465, .6], [.465, .6], [.285, -.1], [.24, -.2], [-.24, -.2], [-.285, -.1]]
  A.on(k, [0, 0, .2], [0, 0, 1], () => k.plate(P, .98, { b: .025 })); k.one(() => { for (const [x, y] of [[.34, .45], [-.34, .45], [.27, .12], [-.27, .12]]) A.on(k, [x, y, 1.18], [0, 0, 1], () => k.lathe([[.045, 0], [.045, .03], [.03, .045], [0, .05]], { n: 6, hi: [1] })) })
  // the plate's local x runs to the right of the tank
  A.on(k, [-.01, 0, .16], [0, 0, 1], () => k.plate([[-.67, .64], [-.63, .71], [-.55, .74], [.55, .74], [.63, .71], [.67, .64], [.6, .3], [.48, -.4], [-.48, -.4], [-.6, .3]], .06, { b: .015 }))
}

/** What it carried: a plank along each side of the engine with a board across the back, the towing cable in a loop over each corner, a spare wheel with four long bolts, rods on two posts, bars and tools. */
export function kitF3(k) {
  const F = (x, z, fn, turn) => onGuard(k, x, z, fn, turn)
  k.mirror(() => {
    k.at(1.74, 2.88, -3.12, () => { k.box(.1, .11, 3.66, { m: 'trim', b: .012 }); k.one(() => { for (const z of [1.3, .2, -.9]) k.at(-.07, -.12, z, () => A.brick(k, .04, .42, .07)) }); k.at(0, .0, -1.84, () => A.brick(k, .13, .15, .1)) })
    A.cable(k, [[1.5, 2.62, -3.75], [1.48, 2.78, -4.12], [1.36, 2.96, -4.42], [1.1, 2.55, -4.84], [.9, 2.2, -4.98], [.86, 1.9, -5.0], [.98, 1.62, -4.94], [1.2, 1.38, -4.8]], { r: .035, step: 2 })
  })
  k.at(0, 2.74, -4.33, () => A.brick(k, 3.1, .34, .05, { m: 'trim' })); k.one(() => { for (const x of [-1.2, 0, 1.2]) k.at(x, 2.72, -4.29, () => A.brick(k, .09, .36, .05)) })
  // left: rods on two posts, a long bar below them and another at the edge, extinguisher, wheel; in front the blackout lamp
  F(2.3, 0, () => k.at(0, 0, 0, () => { for (const z of [-.28, -1.69]) k.at(0, 0, z, () => { A.brick(k, .07, .5, .08, { foot: true }); for (const y of [.25, .44]) k.at(.03, y, 0, () => A.brick(k, .2, .045, .1)) }) }))
  for (const [x, y] of [[2.28, 2.79], [2.38, 2.79], [2.33, 2.7]]) k.at(x, y, 0, () => { k.lathe([[0, -1.8], [.038, -1.8], [.038, -.1], [0, -.1]], { axis: 'z', m: 'trim', n: 7 }); k.lathe([[.045, -1.85], [.045, -1.68]], { axis: 'z', m: 'metal', n: 7 }); k.lathe([[.045, -.22], [.045, -.05], [0, -.05]], { axis: 'z', m: 'metal', n: 7 }) })
  F(2.24, -.62, () => A.tool(k, 'bar', .95)); F(2.4, 1.1, () => A.tool(k, 'bar', .8)); F(2.4, -2.35, () => A.tool(k, 'crank', .75)); F(2.14, -2.84, () => A.tool(k, 'extinguisher', .95)); F(2.12, 3.35, () => A.notek(k)); F(1.95, 2.1, () => A.tool(k, 'shovel', .9)); F(1.9, -2.3, () => A.tool(k, 'block', .6))
  k.at(2.0, guardY(-3.74) + .28, -3.74, () => wheel3(k, .442, { spare: true }), [0, 0, PI / 2]); k.one(() => { for (let i = 0; i < 4; i++) { const a = (i + .3) / 4 * PI * 2; k.at(2.0 + Math.sin(a) * .2, guardY(-3.74) + .44, -3.74 + Math.cos(a) * .2, () => k.rod(.026, .36, { n: 6, m: 'metal' })) } })
  // right: hammer, bar, axe, wire cutters, block and jack
  F(-2.12, 2.7, () => A.tool(k, 'sledge', .8)); F(-2.4, 1.0, () => A.tool(k, 'bar', .9)); F(-1.95, 1.7, () => A.tool(k, 'axe', .8)); F(-2.32, -.9, () => A.tool(k, 'cutter')); F(-2.2, -1.9, () => A.tool(k, 'shovel', .85), PI); F(-2.1, -2.75, () => A.tool(k, 'block', .7)); F(-2.12, -3.65, () => A.tool(k, 'jack', .95), PI)
}
/** The cross of 1942 as corners only: four white angles around an open middle. r: its size. */
export const corners3 = (k, r) => { A.begin(k, 'accent'); const q = (x0, z0, x1, z1) => k.quad([x0, .012, z0], [x0, .012, z1], [x1, .012, z1], [x1, .012, z0], [0, 1, 0]), a = .16 * r, b = .42 * r; for (const s of [1, -1]) for (const t of [1, -1]) { const o = (x0, z0, x1, z1) => { const X = [x0 * s, x1 * s].sort((a, b) => a - b), Z = [z0 * t, z1 * t].sort((a, b) => a - b); q(X[0], Z[0], X[1], Z[1]) }; o(a, a, b, r); o(b, a, r, b) } }

/** The hull of the Ausf. F/8 (that of the Panzer III Ausf. J and later): thicker plates on the steep front, the long side plates with the holes to tow it by, one door over each brake, the longer engine deck with three hoods, the tall leaning tail. Needs HULL3, noseP3, deckP3, backP3. */
export function hullF8(k) {
  A.prism(k, HULL3.nose, { w: 3.18, b: .035 }); noseP3(k, { scoops: null, lamps: null })
  onSlopeP3(k, 0, .46, () => k.plate(rect(3.0, .56), .055, { b: .016 })); onNoseP3(k, 0, 1.2, () => k.plate(rect(2.98, .8), .055, { b: .016 }))
  k.mirror(() => k.at(1.585, 0, 0, () => { A.prism(k, [[3.5, 2.04], [3.68, 2.06], [4.24, 1.7], [4.38, 1.56], [4.33, 1.36], [3.88, .82], [3.5, .74]], { w: .1, b: .02 }); k.at(0, 1.5, 4.24, () => { for (const s of [1, -1]) k.lathe(s > 0 ? [[.09, .051], [0, .054]] : [[0, -.054], [.09, -.051]], { axis: 'x', m: 'ink', n: 10 }) }) }))
  plain(k, () => A.prism(k, [[2.4, 2.2], [2.4, .67], [-3.6, .67], [-4.3, 1.0], [-4.42, 1.5], [-4.25, 2.2]], { w: 3.16, b: .03 }))
  A.prism(k, [[-1.15, 2.1], [-1.15, 2.77], [-3.5, 2.68], [-4.56, 2.37], [-4.72, 2.12], [-4.58, 2.08], [-4.74, 1.56], [-4.42, 1.52], [-4.1, 2.1]], { w: 3.25, b: .03 })
  sidesP3(k, { ports: [], aerial: null, escape: false }); deckP3(k, { late: true, covers: false }); guardsF8(k); backP3(k, { kind: 'late' })
  for (const x of [1.12, .47, -.5]) onEngineP3(k, x, -2.3, () => { k.plate(rect(.44, 1.0), .06, { m: 'ink', b: 0 }); k.loft([{ y: .045, p: rect(.58, 1.14, .07) }, { y: .08, p: rect(.58, 1.14, .07) }, { y: .14, p: rect(.44, .98, .07), hi: true }], { m: 'main' }) }, true)
  onEngineP3(k, 0, -3.96, () => { k.plate(rect(.52, .7, .04), .07, { b: .02 }); k.at(0, .07, -.3, () => A.handle(k, .2, .05)) }, true)
}
/** The track guards of the Ausf. F/8 in the photographs: as on the Panzer III, but they end in front with a short flap with a rim on both sides, above the sprocket. */
export function guardsF8(k) {
  const L = [[3.72, 2.243], ...GUARD3.slice(2, -1)], flap = [[4.08, 2.015], L[0]], tail = GUARD3.slice(-2)
  k.mirror(() => {
    bent(k, L, 1.58, 2.43, .03); bent(k, L, 2.43, 2.475, .11); for (const f of [flap, tail]) { bent(k, f, 1.6, 2.43, .03); bent(k, f, 2.43, 2.475, .13) } bent(k, flap, 1.6, 1.635, .13)
    k.one(() => { for (const z of [3.66, -4.4]) for (let i = 0; i < 6; i++) k.at(1.72 + i * .13, guardY(z), z, () => k.lathe([[.016, 0], [0, .02]], { n: 4 })); for (const z of [2.1, .5, -1.0, -2.75]) onGuard(k, 1.66, z, () => { k.at(0, .05, 0, () => k.rod(.03, .7, { axis: 'x', m: 'main', n: 5 })); k.at(.68, .03, 0, () => A.brick(k, .1, .07, .1)) }) })
  })
}
/** The sheet armour that closes the gap in front of the flame thrower: an upright plate with a round-cornered hole, below it a plate that leans in, a nearly flat roof back to the fighting room. Places as in casemateF3. */
export function coverFl3(k) {
  const T = [[.4, 3.22, 2.46], [.6, 3.265, 1.87], [.6, 3.325, 1.19], [-1.0, 3.325, 1.19], [-.98, 3.265, 1.87], [-.78, 3.22, 2.46]], B = [2.5, 2.98, 3.12, 3.12, 2.98, 2.5]
  plates(k, [...T, ...T.map(([x, , z], i) => [x, B[i], z])], [[0, 1, 2, 3, 4, 5], [0, 1, 7, 6], [1, 2, 8, 7], [5, 4, 10, 11], [4, 3, 9, 10]], { b: .025 })
  // the front in one piece: from each corner a fan to the round corner of the hole, then the four strips between them, and the wall of the hole
  const Z = 2.485, R = .15, O = [[.4, 3.23], [.33, 2.5], [-.73, 2.5], [-.78, 3.23]], I = [[.02, 2.93, 0], [.02, 2.75, 1], [-.42, 2.75, 2], [-.42, 2.93, 3]].map(([x, y, q]) => Array.from({ length: 6 }, (_, i) => { const t = (q + i / 5) * PI / 2; return [x + Math.sin(t) * R, y + Math.cos(t) * R] }))
  const P = ([x, y], z = Z) => [x, y, z], F = (a, b, c) => k.tri(P(a), P(b), P(c), [0, 0, 1]), hole = I.flat()
  const wall = (a, b, n) => { const turn = (b[0] - a[0]) * n[1] - (b[1] - a[1]) * n[0] < 0, [p, q] = turn ? [b, a] : [a, b]; k.quad(P(p), P(q), P(q, Z - .06), P(p, Z - .06), n) }
  k.one(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { top: false, low: false }) // starts the piece
    I.forEach((c, i) => { const j = (i + 1) % 4; for (let n = 0; n < 5; n++) F(O[i], c[n], c[n + 1]); F(O[i], c[5], I[j][0]); F(O[i], I[j][0], O[j]) })
    hole.forEach((a, i) => { const b = hole[(i + 1) % hole.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); wall(a, b, [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]) })
    for (const [i, n] of [[0, [1, 0, 0]], [2, [-1, 0, 0]], [3, [0, 1, 0]]]) wall(O[i], O[(i + 1) % 4], n)
  })
  plates(k, [[.33, 2.52, 2.47], [-.73, 2.52, 2.47], [-.71, 2.19, 2.26], [.3, 2.19, 2.26]], [[0, 1, 2, 3]], { b: 0 })
  plain(k, () => A.on(k, [-.2, 2.86, 2.3], [0, 0, 1], () => k.plate(rect(.98, .6), .02, { m: 'ink', b: 0 })))
}
/** The flame thrower in a tube like a gun: a thicker foot in the hole, a smooth tube, a wider end. y = 0 is its axis, z = 0 lies 1.4 in front of the room's zero. */
export function flameTube3(k) {
  A.barrel(k, [[.85, .18], [1.06, .18], [1.13, .125], [3.02, .12], [3.12, .15], [3.44, .15], [3.47, .135]], { bore: .085, n: 16 }); k.at(0, -.13, 3.0, () => A.brick(k, .1, .07, .16)); k.lathe([[.12, 2.28], [.15, 2.28], [.15, 2.4], [.12, 2.4]], { axis: 'z', n: 14, hi: [1] }); k.at(0, .17, 2.34, () => A.brick(k, .07, .09, .08))
  return { mouth: [[0, 0, 3.47]] }
}

// ================================================================ on the Panzer IV hull
/** The driver's own armoured box at the front left of a StuG IV, with a hatch and two big periscopes. y = 0 is the hull roof. */
export function driverBox4(k) {
  const V = [[.34, 0, 3.08], [1.56, 0, 3.08], [1.56, .72, 2.94], [.34, .72, 2.94], [.34, 0, 1.9], [1.56, 0, 1.9], [1.56, .84, 1.9], [.34, .84, 1.9]]
  plates(k, V, [[0, 1, 2, 3], [1, 5, 6, 2], [3, 2, 6, 7], [0, 3, 7, 4]], { b: .05 })
  const T = (x, z, fn) => A.on(k, [x, .72 + (2.94 - z) * .115, z], [0, .993, .115], fn)
  for (const x of [.66, 1.2]) T(x, 2.74, () => { k.at(0, .1, 0, () => A.brick(k, .42, .2, .3)); k.at(0, .1, .152, () => A.brick(k, .3, .11, .012, { m: 'glass' })) })
  T(.95, 2.28, () => { k.plate(A.oblong(.92, .52, .08), .06, { b: .02 }); k.at(0, .07, .04, () => A.handle(k)); k.one(() => { for (const x of [-.3, .3]) k.at(x, .07, -.24, () => A.brick(k, .14, .08, .12)) }) })
}

// StuG IV: the low casemate with its ring at the back left on the long Panzer IV hull with eight small wheels; the driver sits in a box of his own that sticks out beside the gun; pig-snout collar and a long gun with a double brake.
models['de-stug-4'] = { family: 'de-stug', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.bands({ width: 1.25, gap: 3.1, slant: .3, wave: 1.3, seed: 21, at: .4 }), A.bands({ width: 1.1, gap: 3.25, slant: .3, wave: 1.3, seed: 21, m: 'trim', at: 2.5 })], up = .08, back = -.05, foot = 2.13 - up
  gear4(rig, { sprocket: 'late' })
  rig.add('body', null, k => {
    A.coat(k, { camo, paste: true }, () => { tub4(k); engine4(k); k.at(0, 2.13, 0, () => driverBox4(k)) })
    A.coat(k, { camo }, () => {
      fenders4(k); nose4(k, { plate: false }); engineDeck4(k); back4(k, { small: false })
      // the pointed lugs along the edge that the side plates stood on
      k.mirror(() => k.one(() => { for (const z of [3.7, 2.1, .5, -1.1, -2.7, -3.9]) k.at(2.42, 0, z, () => A.prism(k, [[-.13, 2.12], [.13, 2.12], [0, 2.34]], { w: .035, b: 0 })) }))
      const F = (x, z, fn, turn = 0) => k.at(x, 2.13, z, fn, [0, turn, 0])
      F(2.0, 3.3, () => A.lamp(k, .17, { foot: .2 })); F(-2.12, 2.4, () => A.tool(k, 'jack'), PI); F(-2.2, 3.5, () => A.tool(k, 'crank', .9)); F(-2.26, .5, () => A.tool(k, 'bar', .8)); F(-2.26, -2.6, () => A.tool(k, 'bar', .9)); F(2.26, 1.4, () => A.tool(k, 'axe', .9)); F(2.26, -.6, () => A.tool(k, 'shovel')); F(2.26, -2.6, () => A.tool(k, 'sledge', .9))
      // the rest that holds the gun on the march, folded down
      onNose(k, -.2, 3.34, () => { k.at(0, .05, 0, () => A.brick(k, .5, .1, .2)); k.at(0, .12, .16, () => { for (const x of [-.1, .1]) k.at(x, 0, 0, () => A.brick(k, .05, .07, .5)) }) })
    })
    onNose(k, -.02, 4.0, () => A.spareTrack(k, 6, link4, .66, .206)); onChin(k, 0, 1.42, () => A.spareTrack(k, 9, link4, .66, .206))
  })
  return top3(rig, { camo, own: true, y: up, z: back, gun: k => gunLong3(k), body: k => {
    A.coat(k, { camo, paste: true }, () => casemate3(k, { foot, front: 2.32 })); A.coat(k, { camo }, () => { front3(k, { bolted: 'right', visor: false, front: 2.32 }); roof3(k, { shot: true }) })
    // two rows of spare links on the right, two spare wheels on a shelf on the left, the crosses before them
    for (const v of [.52, .8]) A.onWall(k, wall3(-1, foot), .7, v, () => A.spareTrack(k, 7, link4, .3, .206))
    k.at(2.08, foot + .16, -.86, () => A.brick(k, .34, .05, 1.76)); k.at(2.22, foot + .24, -.86, () => A.brick(k, .04, .16, 1.76)); for (const z of [-.44, -1.28]) k.at(2.02, foot + .59, z, () => wheel4(k, .4, { ribs: false, twin: false }))
    for (const q of [1, -1]) A.onWall(k, wall3(q, foot), .22, .5, () => A.wrapMark(k, u.army, .25))
  } })
} }

// StuG III Ausf. G of about May 1943: the wide low casemate with a ring at the back left, a long gun with a double brake in a collar of flat plates, bolted plates on the front, three smoke tubes on each side, thin plates that hang beside the tracks.
models['de-stug-3-g'] = { family: 'de-stug', real: true, paint: YELLOW, paints: { dak: AFRICA }, build(rig, u) {
  const africa = u.army === 'dak', camo = africa ? [] : camo43(37, 1.7)
  gear3(rig)
  rig.add('body', null, k => A.coat(k, { camo }, () => { hull3(k); noseBolted3(k); nose3(k); back3(k); deck3(k); if (!africa) skirts3(k) }))
  return top3(rig, { camo, gun: k => gunLong3(k, { collar: 'box' }), body: k => {
    casemate3(k); front3(k); roof3(k, { shield: { h: .7, eye: .34, lean: .2 } }); if (!africa) smoke3(k)
    if (africa) k.mirror(() => A.onWall(k, wall3(), .55, .5, () => A.wrapMark(k, u.army, .27))); else k.mirror(() => k.at(2.75, 2.7, .75, () => A.on(k, [0, 0, 0], [1, 0, 0], () => A.wrapMark(k, u.army, .26))))
  } })
} }

// StuH 42: the same low casemate and ring on the shorter Panzer III hull with six wheels and a steep plain nose; a thick, short howitzer with a big muzzle brake, in a collar of flat plates that is wider above than below.
models['de-stuh-42'] = { family: 'de-stug', real: true, paint: YELLOW, build(rig, u) {
  const camo = camo43(13, 1.9)
  gear3(rig)
  rig.add('body', null, k => A.coat(k, { camo }, () => { hull3(k); nose3(k); back3(k); deck3(k) }))
  return top3(rig, { camo, gun: k => gunHowitzer3(k), body: k => { casemate3(k); front3(k); roof3(k, { shot: true }); k.mirror(() => A.onWall(k, wall3(), .55, .5, () => A.wrapMark(k, u.army, .27))) } })
} }

// StuG III Ausf. E, number 375, from a wartime photo: very low, without a ring on its flat roof; a short thick gun in a gap between two boxes, long armoured boxes with the cross on both sides, a plank along each side of the engine.
models['de-stug-3-short'] = { family: 'de-stug', real: true, paint: GREY, paints: { dak: AFRICA }, build(rig, u) {
  gear3(rig)
  rig.add('body', null, k => {
    A.coat(k, {}, () => { tub3(k, { eyes: false }); engineShort3(k); fenders3(k); noseShort3(k); backShort3(k, { mark: () => A.wrapMark(k, u.army, .19) }) })
    const F = (x, z, fn, turn = 0) => k.at(x, 2.2, z, fn, [0, turn, 0])
    // left: the blackout lamp, the rods for the gun on two posts, bar, shovel, extinguisher, axe
    F(2.22, 3.3, () => A.notek(k)); k.mirror(() => F(2.38, 3.62, () => { k.rod(.03, .16, { m: 'main', n: 5 }); k.at(0, .16, 0, () => k.lathe([[0, -.03], [.06, -.03], [.06, .04], [0, .06]], { n: 8, m: 'main' })) }))
    F(2.3, 0, () => {
      for (const z of [-.6, -1.85]) k.at(0, 0, z, () => { A.brick(k, .06, .56, .08, { foot: true }); k.at(.02, .54, 0, () => A.brick(k, .14, .05, .1)); k.at(.02, .34, 0, () => A.brick(k, .14, .05, .1)) })
      for (const [y, z0, z1] of [[.46, -.35, -2.35], [.27, -.3, -2.0]]) k.at(.06, y, 0, () => { k.lathe([[0, z1], [.045, z1], [.045, z0], [0, z0]], { axis: 'z', m: 'trim', n: 7 }); k.lathe([[.05, z0 - .3], [.052, z0 - .12]], { axis: 'z', m: 'metal', n: 7 }) }); k.at(.06, .44, .0, () => k.lathe([[0, -.42], [.1, -.4], [.12, -.3], [.12, .1], [.08, .18], [0, .18]], { axis: 'z', m: 'frame', n: 10 }))
    })
    k.at(0, .07, 0, () => F(2.2, -.85, () => A.tool(k, 'shovel', .95), PI)); F(2.42, -.3, () => A.tool(k, 'bar', .9)); F(2.14, -2.85, () => A.tool(k, 'extinguisher', .9)); F(2.36, -3.3, () => A.tool(k, 'axe', .8))
    // the towing cable: its eye lies before the long box, then a bend stands up at the corner of the box
    A.cable(k, [[2.06, 2.25, 1.6], [2.08, 2.26, 1.2], [2.16, 2.44, 1.0], [2.22, 2.5, .82], [2.22, 2.3, .6], [2.2, 2.24, .3], [2.2, 2.24, -1.0], [2.19, 2.24, -2.1]], { r: .035 })
    // right: hammer, wire cutters, bar, crank, the jack at the back with its block
    F(-2.1, 2.85, () => A.tool(k, 'sledge', .8)); F(-2.38, .75, () => A.tool(k, 'bar', .9)); F(-1.95, 1.75, () => A.tool(k, 'crank', .8)); F(-2.32, -1.45, () => A.tool(k, 'cutter')); F(-2.12, -3.3, () => A.tool(k, 'jack', .95), PI); F(-2.12, -2.35, () => A.tool(k, 'block', .7))
    // the plank along each side of the engine, on brackets
    k.mirror(() => { k.at(1.74, 2.76, -2.9, () => { k.box(.09, .14, 3.0, { m: 'trim', b: .012 }); k.one(() => { for (const z of [1.1, .1, -.95]) k.at(-.07, -.2, z, () => A.brick(k, .05, .5, .07)) }) }) })
  })
  return top3(rig, { gun: k => gunShort3(k), body: k => {
    const side = casemateShort3(k); roofShort(k)
    A.onWall(k, boxWall3(), .32, .52, () => A.wrapMark(k, u.army, .28)); A.onWall(k, boxWall3(-1), .5, .52, () => A.wrapMark(k, u.army, .28))
    if (u.army !== 'dak') for (const s of [1, -1]) A.onWall(k, sideShort3(s), .73, .72, () => white375(k, side[s]))
  } })
} }

// StuG III Ausf. F of 1942, the one that the Second Army in Russia showed to visiting officers on 1 September: low, without a ring on its roof; a round fan cover stands on a raised wedge behind the gun; a long gun with a brake of two chambers in a tall box that is narrower below; a plank along each side of the engine, a spare wheel and the cleaning rods on the left track guard.
models['de-stug-3-f'] = { family: 'de-stug', real: true, paint: GREY, build(rig, u) {
  gearP3(rig)
  rig.add('body', null, k => {
    A.coat(k, {}, () => { hullF3(k); noseF3(k); backF3(k) })
    kitF3(k)
  })
  return top3(rig, { y: .03, gun: k => gunF3(k), body: k => k.at(0, -.03, 0, () => {
    const side = casemateF3(k); fitF3(k)
    if (u.army === 'de') for (const s of [1, -1]) A.onWall(k, boxWallF3(s), .23, .6, () => painted(k, side[s], () => corners3(k, .19)))
  }) })
} }

// StuG III (Flamm) of summer 1943, after the one photograph of it: the low body of the Ausf. F/8 with the fan cover on its roof; no gun, but a smooth tube with a wider end in a round-cornered hole of an upright plate, held up by a post on the front deck; the blackout lamp in the middle of the steep front; two spare wheels on the slope behind; plain dark yellow, no cross on the side that the photograph shows.
models['de-stug-3-flamm'] = { family: 'de-stug', real: true, paint: YELLOW, build(rig) {
  gearP3(rig)
  rig.add('body', null, k => {
    A.coat(k, {}, () => { hullF8(k) })
    k.at(.97, 2.19, 2.58, () => A.brick(k, 1.2, .07, .09, { foot: true }))
    // the post that holds the tube, the lamp on its bracket
    onDeckP3(k, -.2, 3.74, () => A.brick(k, .3, .035, .26, { foot: true })); k.at(-.2, 2.08, 3.74, () => A.brick(k, .14, .5, .13, { foot: true }))
    onSlopeP3(k, -.05, .52, () => k.at(0, .05, 0, () => A.brick(k, .2, .1, .16, { foot: true }))); k.at(-.05, 1.9, 4.06, () => A.notek(k))
    // a spare wheel on each side of the slope behind, on a short drum
    k.mirror(() => onEngineP3(k, 1.17, -4.03, () => { k.lathe([[.16, 0], [.16, .16]], { n: 10 }); k.at(0, .38, 0, () => wheel3(k, .442, { spare: true }), [0, 0, PI / 2]) }, true))
    // the empty holder for one more wheel before the long box
    k.mirror(() => { k.at(1.94, 2.72, 1.06, () => A.brick(k, .05, .09, .62), [0, Math.atan2(.41, -.46), 0]); k.at(1.74, 2.36, 1.28, () => { k.rod(.032, .74, { n: 6, m: 'main' }); k.one(() => { for (const y of [.14, .44, .68]) k.at(0, y, 0, () => A.brick(k, .09, .07, .09)) }) }) })
    const F = (x, z, fn, turn) => onGuard(k, x, z, fn, turn)
    F(2.27, -.5, () => A.tool(k, 'bar', .85)); F(2.3, -2.2, () => A.tool(k, 'axe', .8)); F(2.05, -3.7, () => A.tool(k, 'extinguisher', .9)); F(2.02, -2.5, () => A.tool(k, 'shovel', .7))
    F(-2.2, -2.3, () => A.tool(k, 'jack', .95), PI); F(-2.05, -3.72, () => A.bin(k, .52, .28, .62))
  })
  const g = rig.node(null, [GUN3, 2.72, 1.4])
  rig.add('body', null, k => {
    casemateF3(k); coverFl3(k); fitF3(k, { open: false, lean: false, sight: false })
    // the extra plates on the front, cut out around the driver's flap
    for (const P of [[[.37, 2.74], [.82, 2.74], [.82, 2.57], [.55, 2.57], [.47, 2.3], [.33, 2.3]], [[1.23, 2.74], [1.6, 2.74], [1.6, 2.26], [1.57, 2.26], [1.5, 2.57], [1.23, 2.57]], [[-.8, 2.74], [-.73, 2.24], [-1.6, 2.24], [-1.6, 2.74]]]) A.on(k, [0, 2.5, 2.437], [0, .108, .994], () => k.plate(P.map(([x, y]) => [-x, (y - 2.5) * 1.006]), .055, { b: .014 }))
  })
  let r; rig.main = rig.add('main', g, k => { r = flameTube3(k); return r })
  return { gun: g }
} }
