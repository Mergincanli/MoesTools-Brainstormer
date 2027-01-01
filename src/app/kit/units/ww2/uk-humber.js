// The Humber armoured car on the parts of the Karrier gun tractor. Real metres inside real(); +X is its left side, +Z its front, y = 0 the road. Mk I to Mk IV share this hull; the turret is that of the Mk III.
// Measured from the makers' stowage sketches (both sides) together with two photographs of a new Mk III, solved as one: wheelbase 2.61 m, length 4.57 m.
import { lerp, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { begin, bore, face, strap } from './uk-gun-17pdr.js'
import { M, axle, beam, bent, box, brick, headlamp, leafSpring, painted, panel, pipe, put, real, rivets, roll, seam, tire } from './rolling.js'
import { bridgeClass } from './uk-cromwell.js'
import { flimsy, guardEdge, letters, padlock } from './uk-daimler.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, both = (P, s) => P.map(([x, y, z]) => [x * s, y, z]), mix = (p, q, t) => p.map((a, i) => lerp(a, q[i], t))
/** The paint of 1942: brown with broad dark waves. panel: the dark colour, trim: wood and canvas. */
const BROWN = { main: '#ab9765', frame: '#47453b', trim: '#b0905f', panel: '#66664b', metal: '#8d8a7c', rubber: '#3b3a37', glow: '#f2b51c', accent: '#f2efe2', ink: '#14130f', glass: '#b9d0d0' }
/** Its main measures: axles, wheel radius, middle of the tyre, half width, height of the crease along the hull, height of the roof, middle of the turret ring. */
export const HUMBER = { axles: [1.36, -1.25], r: .525, track: .9, half: 1.092, crease: 1.455, roof: 1.725, ring: [0, 1.765, .016] }
const HALF = HUMBER.half, B = HUMBER.crease, R = HUMBER.roof
// the hull: nose, crease, roof, lower edge
const N1 = [.446, 1.035, 2.28], NB = [.305, .54, 2.045], NC = [.54, .775, 2.145], C1 = [.622, 1.865, 1.178], C2 = [.64, 1.87, .932], C3 = [.7, R, .77], BF = [.6, 1.45, 1.729], BD = [.79, B, .64], BE = [.84, B, -.12], BR = [.84, B, -1.55], BT = [.66, 1.43, -1.99], RR = [.6, 1.56, -1.86], LF = [.6, .6, .78], LB = [.68, .578, -.1], LR = [.66, .59, -.85]
const glacis = (x, t) => [x, lerp(1.035, 1.865, t), lerp(2.28, 1.178, t)], GN = unit([0, 1.102, .83])
/** The wheel: a tyre with thick bars, a steel dish with eight bolts outside and ten inside, a hub with ten bolts and its cap. */
export const humberWheel = (k, r, w) => real(k, () => wheelIn(k, r / M, w / M))
function wheelIn(k, r, w) {
  const h = w / 2, lx = (p, o) => k.lathe(p, { axis: 'x', n: 22, ...o }), nuts = (n, q, x, d, m = 'main', a0 = 0) => k.one(() => { for (let i = 0; i < n; i++) { const a = (i + a0) / n * PI * 2; k.at(x, Math.cos(a) * q, Math.sin(a) * q, () => lx([[d, 0], [0, d * .9]], { n: 5, m })) } })
  tire(k, r, w, { tread: 'bar', rim: .57, n: 36 }); lx([[0, -h * .5], [.15, -h * .5], [.29, -h * .74]], { m: 'frame', n: 16 })
  lx([[.297, h * .6], [.31, h * .9], [.298, h * .98], [.283, h * .9], [.268, h * .42], [.215, h * .3], [.2, h * .5], [.17, h * .56], [.115, h * .54]], { hi: [1] }); lx([[.117, h * .5], [.117, h * .92], [.108, h * 1.02], [.066, h * 1.04], [.058, h * 1.12], [.03, h * 1.16], [0, h * 1.17]], { hi: [1, 3], n: 18 })
  nuts(8, .243, h * .36, .017); nuts(10, .155, h * .55, .017); nuts(10, .09, h * 1.02, .009, 'metal')
}
/** Wheels, axles and leaf springs. */
export function humberGear(rig) {
  roll(rig, [[HUMBER.track, 1.36, HUMBER.r, .27], [HUMBER.track, -1.25, HUMBER.r, .27]], humberWheel, { steer: .5 })
  rig.add('drive', null, k => real(k, () => { for (const z of HUMBER.axles) { k.at(0, .5, z, () => axle(k, .78, { off: -.1, r: .055 })); for (const s of [1, -1]) k.at(s * .5, .62, z, () => leafSpring(k, 1.05, { arch: .05, n: 4, w: .06 })) } k.at(0, .5, .1, () => k.rod(.035, 2.0, { axis: 'z', m: 'frame', n: 7 })); for (const s of [1, -1]) k.at(s * .36, .56, 0, () => brick(k, .07, .12, 3.5, { m: 'frame' })) }))
}
/** The hull with mudguards and bins. Returns the numbers of its plates. */
export function humberHull(k) {
  const id = {}, P = (n, ...a) => (id[n] = panel(k, ...a))
  P('nose', [N1, NC, NB, ...both([NB, NC, N1], -1)], { out: [0, -.4, 1], hi: [5] }); panel(k, [NB, [.34, .55, 1.2], [-.34, .55, 1.2], [-.305, .54, 2.045]], { out: [0, -1, 0], m: 'frame', inner: '' })
  // the glacis around the hole for the driver's eyes
  const V = [[-.43, 1.56], [.37, 1.56], [.37, 1.865], [-.43, 1.865]].map(([x, y]) => glacis(x, (y - 1.035) / .83)), g = (o, ...L) => P(o, L, { out: GN, th: .02 }); g('glacis', N1, BF, mix(BF, C1, .24), glacis(.37, .633), glacis(-.43, .633), ...both([mix(BF, C1, .24), BF, N1], -1)); for (const [a, b, s] of [[V[1], V[2], 1], [V[0], V[3], -1]]) panel(k, [a, mix(s > 0 ? BF : both([BF], -1)[0], s > 0 ? C1 : both([C1], -1)[0], .24), both([C1], s)[0], b], { out: GN, th: .02, hi: [2] })
  panel(k, [C1, C2, ...both([C2, C1], -1)], { out: [0, 1, 0] }); panel(k, [C2, C3, ...both([C3, C2], -1)], { out: [0, 1, -1], hi: [0] })
  panel(k, [C3, [.72, R, 0], [.68, 1.72, -.76], RR, ...both([RR, [.68, 1.72, -.76], [.72, R, 0], C3], -1)], { out: [0, 1, 0] })
  for (const s of [1, -1]) {
    const q = (n, L, o, x = {}) => P(n + s, both(L, s), { out: [s * o[0], o[1], o[2]], ...x })
    q('head', [C1, C2, C3, [.72, R, .6], BD, BF], [1, .2, .1], { hi: [0, 5] }); q('wall', [[.72, R, .6], [.72, R, 0], [.68, 1.72, -.76], RR, BT, BR, BE, BD], [1, .3, 0], { hi: [4, 5, 6] })
    q('low', [BD, BE, LB, [.66, .578, .64]], [1, -.3, 0]); q('back', [BE, BR, [.62, .83, -1.66], LR, LB], [1, -.3, 0]); q('fore', [BF, BD, [.66, .578, .64], LF, [.6, .74, 2.126], [.6, 1.012, 2.125]], [1, 0, 0])
    // the corner beside the nose and the box at the tail
    panel(k, both([N1, [.6, 1.012, 2.125], [.6, .74, 2.126], NC], s), { out: [s, 0, 1] }); panel(k, both([NC, [.6, .74, 2.126], [.5, .62, 2.05], NB], s), { out: [s, -.5, 1] }); panel(k, both([N1, BF, [.6, 1.012, 2.125]], s), { out: [s, .5, .3] })
    q('tail', [[.7, .835, -1.7], [.7, .835, -2.03], [.66, .645, -2.035], [.66, .645, -1.7]], [1, 0, 0]); panel(k, both([[.7, .835, -1.7], [.7, .835, -2.03], [.55, .9, -2.03], [.58, .9, -1.7]], s), { out: [0, 1, 0] }); panel(k, both([[.7, .835, -2.03], [.56, .86, -2.17], [.52, .645, -2.05], [.66, .645, -2.035]], s), { out: [s, 0, -1] }); panel(k, both([[.7, .835, -1.7], [.66, .645, -1.7], [.5, .645, -1.7], [.5, .835, -1.7]], s), { out: [0, 0, 1] })
    panel(k, both([BR, BT, [.6, 1.0, -2.2], [.6, .835, -2.0], [.62, .83, -1.66]], s), { out: [s, -.3, -.2] })
  }
  P('stern', [[.57, .965, -2.285], [.52, .645, -2.05], [-.52, .645, -2.05], [-.57, .965, -2.285]], { out: [0, -.4, -1] }); k.at(0, .62, -.6, () => brick(k, 1.2, .1, 2.9, { m: 'frame' }))
  // the slats of the radiator: a frame at each side, seven gaps
  const F = (x, t) => [x, lerp(1.6, .965, t), lerp(-1.945, -2.285, t)], n = unit([0, .34, -.635]); panel(k, [F(.47, 0), F(.47, 1), F(-.47, 1), F(-.47, 0)].map(p => sub(p, n.map(v => v * .05))), { out: n, m: 'ink', th: .01 })
  for (const s of [1, -1]) { const w = panel(k, [F(s * .58, -.06), F(s * .57, 1), F(s * .45, 1), F(s * .455, -.06)], { out: n, th: .03, hi: [0] }); rivets(k, F(s * .52, .12), F(s * .51, .95), 6, w.n, .011); panel(k, [F(s * .58, -.06), F(s * .57, 1), BT.map((v, i) => [s * .6, .98, -2.2][i]), [s * .66, 1.43, -1.99], [s * .6, 1.58, -1.88]], { out: [s, 0, -.3] }) }
  panel(k, [F(.46, -.06), F(.46, .075), F(-.46, .075), F(-.46, -.06)], { out: n, th: .02 }); k.one(() => { for (let i = 0; i < 7; i++) { const t = .15 + i * .135, a = F(0, t - .03), b = F(0, t + .075); panel(k, [[.452, a[1], a[2] + .03], [.452, b[1], b[2] - .018], [-.452, b[1], b[2] - .018], [-.452, a[1], a[2] + .03]], { out: n, th: .012, hi: [1] }) } })
  // the raised deck over the engine: it slopes down to the back; on it the box for the sheet
  const D = (x, z, h = 0) => [x, lerp(1.765, 1.6, (-.76 - z) / 1.09) + h, z], E = [[.46, -.7, .1], [.66, -.84, .1], [.6, -1.86, .1], [-.6, -1.86, .1], [-.66, -.84, .1], [-.46, -.7, .1]], low = [[.5, -.72], [.69, -.83], [.63, -1.9], [-.63, -1.9], [-.69, -.83], [-.5, -.72]]
  id.deck = panel(k, E.map(a => D(...a)), { out: [0, 1, 0], hi: [0, 1, 2] }); E.forEach((a, i) => { const j = (i + 1) % 6; panel(k, [D(...a), D(...E[j]), D(...low[j]), D(...low[i])], { out: [a[0] + E[j][0], .3, a[1] + E[j][1] + 2.6], th: .012 }) }); panel(k, low.map(a => D(a[0] * .97, a[1] * .99, -.03)), { out: [0, 1, 0], m: 'ink', th: .01 })
  k.at(0, 0, 0, () => { const t = [[.52, -1.19], [.54, -1.77], [-.54, -1.77], [-.52, -1.19]], q = (a, h) => [a[0], lerp(1.8, 1.69, (-1.19 - a[1]) / .58) + h, a[1]]; t.forEach((a, i) => { const b = t[(i + 1) % 4]; panel(k, [q(a, .12), q(b, .12), q(b, 0), q(a, 0)], { out: [a[0] + b[0], 0, a[1] + b[1] + 2.96], th: .012 }) }); const l = t.map(a => [a[0] * 1.05, a[1] < -1.5 ? a[1] - .03 : a[1] + .03]); panel(k, l.map(a => q(a, .145)), { out: [0, 1, 0], th: .03, hi: [0, 1, 2, 3] }) })
  // the mudguards: a slope in front, a flat top, a wide strip that comes down behind it
  for (const s of [1, -1]) {
    const w = L => L.map(a => (s > 0 ? a : [-a[1], -a[0]])), front = [[2.055, .975], [1.742, 1.256], [.93, 1.256]], tail = [[-.79, 1.262], [-1.715, 1.257], [-1.87, .965]]
    bent(k, front, 0, 0, .014, { inner: 'frame', wide: w([[.57, HALF], [.58, HALF], [.72, HALF]]) }); bent(k, tail, 0, 0, .014, { inner: 'frame', wide: w([[.8, HALF], [.78, HALF], [.86, HALF]]) }); guardEdge(k, [...front, [.752, .738]], HALF, .035, s); guardEdge(k, [[-.64, .757], ...tail], HALF, .035, s)
    q2('strip', [[HALF, 1.256, .93], [HALF - .005, .738, .752], [.74, .8, .6], [.78, 1.256, .78]], [0, .3, -1]); q2('strip2', [[HALF, 1.262, -.79], [HALF - .005, .757, -.64], [.8, .8, -.56], [.85, 1.262, -.66]], [0, .3, 1])
    function q2(n, L, o) { id[n + s] = panel(k, both(L, s), { out: [0, o[1], o[2]], inner: 'frame', th: .014, hi: [0] }) }
    k.at(s * .6, 1.0, 1.36, () => k.lathe([[.045, -.25], [.045, .25]], { n: 9, m: 'frame' }))
    // the long boxes for tools on the rear mudguards, each with a hasp
    k.at(s * .91, 1.258, -1.19, () => { k.at(0, .1, 0, () => box(k, .31, .2, .74, { b: .008 })); k.at(0, .212, 0, () => box(k, .33, .03, .76, { b: .006 })) }); put(k, [s * 1.066, 1.44, -1.17], [s, 0, 0], () => padlock(k)); k.one(() => { for (const z of [-.95, -1.43]) k.at(s * .78, 1.47, z, () => brick(k, .05, .02, .07)) })
  }
  return id
}
/** A bin that hangs at the wall between the wheels: z0 front, z1 back at the top, z2 back at the bottom, y from bottom to top. Its lid slopes outward and has three pressed ribs. */
export function wallBin(k, s, { z0 = -.19, z1 = -.8, z2 = -.63, y0 = .737, y1 = 1.27, x = .985, front = z0 } = {}) {
  const P = (...L) => both(L, s), T0 = [x, y1, z0], T1 = [x, y1, z1], L1 = [x - .03, y0, z2], L0 = [x - .03, y0, front], r = panel(k, P(T0, T1, L1, L0), { out: [s, -.05, 0], hi: [1, 3] }), sg = Math.sign(z0 - z1)
  panel(k, P(T0, L0, [.66, y0, front], [.82, y1 + .07, z0]), { out: [0, 0, sg] }); panel(k, P(T1, L1, [.66, y0, z2], [.82, y1 + .07, z1]), { out: [0, 0, -sg] }); panel(k, P(L0, L1, [.66, y0, z2], [.66, y0, front]), { out: [0, -1, 0], inner: '' })
  const a = .02 * sg, lid = [[.82, y1 + .085, z0 + a], [x + .02, y1 + .012, z0 + a], [x + .02, y1 + .012, z1 - a], [.82, y1 + .085, z1 - a]], l = panel(k, P(...lid), { out: [s * .4, 1, 0], th: .012, hi: [1] }); panel(k, P(lid[1], lid[2], [x + .02, y1 - .03, z1 - a], [x + .02, y1 - .03, z0 + a]), { out: [s, 0, 0], th: .008 })
  k.one(() => { for (const t of [.22, .5, .78]) put(k, both([mix(mix(lid[0], lid[1], .5), mix(lid[3], lid[2], .5), t)], s)[0], l.n, () => k.at(0, 0, 0, () => k.plate(A.oblong(.022, .11, .01), .012, { b: .003 }), [0, .25, 0])) }); return r
}
/** Bolts, slits, doors, lamps, mirrors, tools: what sits on the hull of every Mk III. */
export function humberFittings(k, id) {
  const bolts = (n, L, r = .013) => k.one(() => { for (const p of L) put(k, p, n, () => k.lathe([[r, 0], [r * .7, r * .6], [0, r * .8]], { n: 6 })) })
  // the nose: ten bolts in two rows, the joint below them, hooks at both corners, two pegs for a sand channel
  bolts(GN, [[-.15, 1.157], [-.064, 1.17], [0, 1.168], [.064, 1.17], [.15, 1.157], [-.186, 1.11], [-.06, 1.1], [0, 1.1], [.06, 1.1], [.186, 1.11]].map(([x, y]) => glacis(x, (y - 1.035) / .83))); seam(k, glacis(-.5, .185), glacis(.5, .185), GN, .008); for (const x of [.13, -.13]) seam(k, mix(N1, NB, .03).map((v, i) => (i ? v : x)), mix(N1, NB, .97).map((v, i) => (i ? v : x)), id.nose.n, .008); bolts(id.nose.n, [.08, .36, .64, .9].flatMap(t => [1, -1].map(s => mix([s * .41, 1.035, 2.28], [s * .28, .54, 2.045], t))))
  for (const s of [1, -1]) {
    pipe(k, [[s * .47, 1.09, 2.19], [s * .5, 1.065, 2.25], [s * .53, 1.05, 2.19], [s * .55, 1.07, 2.07], [s * .585, 1.06, 2.01]], .014, 'main', 6); put(k, glacis(s * .33, .12), GN, () => { k.at(0, .05, 0, () => k.rod(.009, .1, { n: 5 })); k.at(0, .012, 0, () => brick(k, .05, .024, .05)) })
    // the eyes to lift it by, on the glacis and at the tail
    for (const [p, n] of [[glacis(s * .43 - .04, .55), GN], [[s * .655, 1.5, -1.99], unit([s * .3, .4, -.8])]]) put(k, p, n, () => { k.at(0, .008, 0, () => brick(k, .09, .016, .05)); k.at(0, .055, 0, () => k.lathe([[.03, -.011], [.052, -.011], [.052, .011], [.03, .011], [.03, -.011]], { axis: 'x', n: 14 })) })
    // the slit beside the driver with eight bolts around it
    const H = (z, y) => { const f = lerp(.632, .68, (1.18 - z) / .41), t = (1.87 - y) / (1.87 - B); return [s * (lerp(f, lerp(.64, .79, (1.5 - z) / .86), t) + .002), y, z] }, n = id['head' + s].n; put(k, H(1.065, 1.695), n, () => { k.plate(A.oblong(.125, .05, .02), .008, { b: 0 }); k.at(0, .006, 0, () => brick(k, .085, .006, .02, { m: 'ink' })) }); bolts(n, [[1.17, 1.8], [1.065, 1.805], [.96, 1.8], [1.17, 1.745], [.965, 1.745], [1.175, 1.645], [1.07, 1.64], [.96, 1.645]].map(p => H(...p)))
    // the joints of the plates; the door with its two groups of rivets
    seam(k, [s * .722, R - .01, .0], [s * .842, B + .01, -.0], id['wall' + s].n, .008); const dn = id['low' + s].n, L = (z, y) => { const t = (B - y) / (B - .578); return [s * (lerp(lerp(.79, .84, (.64 - z) / .76), lerp(.66, .68, (.64 - z) / .74), t) + .002), y, z] }
    panel(k, [L(.61, 1.445), L(-.09, 1.445), L(-.09, .94), L(.61, .94)].map(p => p.map((v, i) => v + dn[i] * .01)), { out: dn, th: .01, hi: [1, 2] }); bolts(dn, [[.57, 1.38], [.57, 1.33], [.52, 1.4], [.52, 1.35], [.57, 1.06], [.57, 1.01], [.52, 1.08], [.52, 1.03], [-.01, 1.24], [-.01, 1.2], [-.05, 1.2]].map(p => L(...p).map((v, i) => v + dn[i] * .01)), .01); put(k, L(-.05, 1.24).map((v, i) => v + dn[i] * .012), dn, () => { k.lathe([[.022, 0], [.022, .012], [.012, .014], [.012, .03], [0, .03]], { n: 9 }) })
    // the top of the spring column with its cap, behind the lamp; the handles and catches of the engine deck
    k.at(s * .73, 1.256, 1.4, () => { k.lathe([[.06, 0], [.06, .3], [.085, .31], [.085, .35], [.06, .37], [.06, .4], [.04, .41], [.04, .44], [.05, .445], [.05, .465], [.02, .47], [.02, .49], [0, .49]], { n: 12, hi: [3, 9] }) }); k.at(s * .665, 1.7, -1.6, () => pipe(k, [[0, .0, .11], [s * .035, .02, .1], [s * .035, -.012, -.1], [0, -.03, -.11]], .009, 'frame', 5))
    // the crank of the towing hook at the tail
    k.at(s * .715, .78, -1.86, () => { pipe(k, [[0, 0, -.1], [s * .03, 0, -.1], [s * .03, .01, .07], [0, .01, .07]], .012, 'main', 5); k.at(s * .03, 0, -.1, () => k.rod(.02, .05, { axis: 'z', n: 7 })) })
  }
  // the hole for the driver's eyes: dark room, his wheel, the flap that is swung up and its block of glass
  k.at(-.03, 1.66, 1.13, () => brick(k, .78, .36, .02, { m: 'ink' })); panel(k, [[-.43, 1.56, 1.58], [.37, 1.56, 1.58], [.37, 1.5, 1.14], [-.43, 1.5, 1.14]], { out: [0, 1, 0], m: 'ink' }); for (const x of [-.43, .37]) panel(k, [[x, 1.56, 1.58], [x, 1.865, 1.178], [x, 1.5, 1.14]], { out: [x > 0 ? -1 : 1, 0, 0], m: 'frame' }); k.at(-.03, 1.58, 1.4, () => k.lathe([[.17, -.012], [.188, 0], [.17, .012]], { n: 18, m: 'frame' }), [-.9, 0, 0]); k.at(-.03, 1.54, 1.25, () => box(k, .3, .2, .08, { m: 'trim', b: .03 }))
  k.at(-.03, 1.868, 1.19, () => k.at(0, 0, 0, () => { k.at(0, .012, .19, () => box(k, .82, .02, .4, { b: .006 })); k.at(0, .05, .2, () => A.prism(k, [[-.1, -.03], [.11, -.03], [.08, .045], [-.07, .045]], { w: .36, b: .01 })); k.at(0, .05, .306, () => brick(k, .2, .03, .006, { m: 'glass' }), [.35, 0, 0]); for (const x of [-.3, .3]) k.at(x, .01, -.01, () => k.rod(.016, .12, { axis: 'x', n: 7 })); k.at(0, -.045, .2, () => box(k, .3, .07, .12, { m: 'frame', b: .01 })) }, [-.06, 0, 0]))
  // two mirrors on long stalks, the head lamp at the right, the side lamp at the left
  for (const [a, h, s] of [[glacis(.43, .44), [.6, 1.79, 1.9], 1], [glacis(-.56, .48), [-.74, 1.78, 1.9], -1]]) { put(k, a, GN, () => k.at(0, .012, 0, () => brick(k, .07, .024, .05))); pipe(k, [a, h], .008, 'frame', 5); k.at(...h, () => { k.at(0, .01, 0, () => box(k, .125, .1, .012, { m: 'frame', b: .003 })); k.at(0, .01, -.008, () => brick(k, .11, .085, .003, { m: 'glass' })) }, [0, s * -.15, 0]) }
  k.at(-.77, 1.36, 1.84, () => { k.at(0, 0, 0, () => headlamp(k, .1, { foot: 0, rim: 'main' })); beam(k, [0, -.1, 0], [.03, -.2, -.06], .03, .03, { m: 'frame' }); bent(k, [[.11, .07], [.17, .045]], -.08, .08, .006, { soft: true }) }); k.at(.8, 1.335, 1.62, () => { k.lathe([[0, -.06], [.03, -.055], [.045, -.02], [.046, .05], [.036, .055]], { axis: 'z', n: 12 }); k.lathe([[.036, .05], [0, .055]], { axis: 'z', n: 12, m: 'glass' }); k.at(0, -.055, 0, () => brick(k, .03, .05, .03, { m: 'frame' })) })
}
/** What the makers' sketches put on the outside: cans, boxes, tools, tow rope, spare wheel. */
export function humberStowage(k, { spare = true } = {}) {
  // left: shovel with its blade forward, head of the pick, tow rope with its hook
  const L = (x, y, z) => [x, y, z], wall = unit([1, .42, 0]), tie = (s, y, z, x) => put(k, [s * x, y, z], [s * wall[0], wall[1], 0], () => { k.at(0, .03, 0, () => brick(k, .03, .06, .09, { m: 'frame' })) })
  k.at(.845, 1.585, .0, () => { k.at(0, 0, .8, () => k.at(0, 0, 0, () => k.plate([[-.1, -.12], [.1, -.12], [.115, 0], [.1, .09], [.05, .15], [0, .17], [-.05, .15], [-.1, .09], [-.115, 0]], .016, { m: 'frame', b: .006 }), [0, 0, PI / 2 - .35])); pipe(k, [[0, 0, .72], [.02, -.01, .55], [.02, -.01, -.02]], .017, 'trim', 7); k.at(.02, -.01, -.035, () => k.rod(.016, .11, { axis: 'y', n: 7, m: 'trim' })) }); tie(1, 1.59, .1, .8); tie(1, 1.59, .62, .775)
  k.at(.855, 1.57, -.45, () => { k.at(0, 0, 0, () => k.loft([{ y: -.25, p: [[.008, .012], [-.008, .012], [-.008, -.012], [.008, -.012]] }, { y: -.05, p: [[.02, .035], [-.02, .035], [-.02, -.035], [.02, -.035]] }, { y: .07, p: [[.022, .038], [-.022, .038], [-.022, -.038], [.022, -.038]] }, { y: .24, p: [[.014, .02], [-.014, .02], [-.014, -.02], [.014, -.02]] }], { m: 'frame' }), [PI / 2, 0, 0]); for (const z of [-.16, .2]) k.at(0, 0, z, () => brick(k, .06, .09, .03)) })
  for (const s of [1, -1]) {
    // the chain with its hook from the eye at the back
    pipe(k, [[s * .82, 1.56, -1.5], [s * .86, 1.5, -1.3], [s * .87, 1.52, -1.0], [s * .82, 1.62, -.74], [s * .795, 1.655, -.66], [s * .79, 1.64, -.58]], .017, 'frame', 6); k.at(s * .8, 1.62, -.55, () => pipe(k, [[0, .03, -.02], [0, .0, .05], [0, -.05, .03], [0, -.06, -.03]], .017, 'metal', 6)); k.at(s * .79, 1.58, -1.5, () => k.lathe([[.028, -.014], [.05, -.014], [.05, .014], [.028, .014], [.028, -.014]], { axis: 'x', n: 12 }))
    // behind: water can, and on the left the can of the radiator condenser with its hose, tilted in their frames
    k.at(s * .97, 1.02, -1.91, () => k.at(0, 0, 0, () => { flimsy(k, { w: .165, l: .235, h: .3 }); k.at(0, -.012, 0, () => brick(k, .2, .02, .27, { m: 'frame' })); for (const z of [-.125, .125]) k.at(0, .1, z, () => brick(k, .18, .03, .008, { m: 'frame' })) }, [.48, 0, 0]))
    k.at(s * .8, 1.06, -1.86, () => k.at(0, 0, 0, () => (s > 0 ? k.at(0, .1, 0, () => { k.lathe([[.045, -.1], [.045, .05], [.03, .06], [.022, .16], [.03, .17], [0, .175]], { n: 9, m: 'frame' }); k.at(0, .0, .05, () => k.rod(.012, .2, { axis: 'z', n: 5, m: 'frame' })) }) : flimsy(k, { w: .15, l: .235, h: .3 })), [.48, 0, 0])); k.at(s * .99, 1.37, -1.63, () => k.lathe([[0, -.1], [.03, -.095], [.034, -.07], [.034, .07], [.02, .1], [.012, .13], [0, .13]], { n: 9, m: 'panel' }))
  }
  pipe(k, [[.95, 1.33, -1.8], [.88, 1.44, -1.84], [.76, 1.42, -1.93], [.6, 1.46, -1.96]], .013, 'rubber', 6); pipe(k, [[-.66, 1.5, -2.03], [-.5, 1.3, -2.12], [-.35, 1.02, -2.33], [0, .955, -2.345], [.35, 1.0, -2.33], [.5, 1.02, -2.3]], .014, 'trim', 6)
  // right: the handle of the pick, the crowbar, the case for the aerial rods
  k.at(-.795, 1.7, .5, () => pipe(k, [[0, 0, -.42], [0, 0, .2], [-.004, 0, .42]], .024, 'trim', 8)); k.at(-.82, 1.59, .48, () => pipe(k, [[0, 0, -.42], [0, 0, .44]], .014, 'frame', 6)); k.at(-.855, 1.53, .48, () => k.rod(.022, .96, { axis: 'z', n: 8 })); for (const z of [.2, .78]) { tie(-1, 1.7, z, .755); tie(-1, 1.56, z, .8) }
  // on the front mudguards: a water can and a ration box at the left, two cans at the right
  k.at(.93, 1.258, 1.345, () => flimsy(k, { w: .165, l: .235 })); k.at(.93, 1.258, 1.075, () => { k.at(0, .09, 0, () => box(k, .2, .18, .25, { b: .006 })); k.at(0, .19, 0, () => box(k, .215, .024, .265, { b: .005 })); put(k, [.1, .17, 0], [1, 0, 0], () => padlock(k)) }); for (const z of [1.11, 1.385]) k.at(-.95, 1.258, z, () => k.at(0, 0, 0, () => flimsy(k, { w: .165, l: .235 }), [0, 0, 0], [-1, 1, 1])); for (const [s, a, b] of [[1, 1.21, 1.48], [-1, .98, 1.52]]) { beam(k, [s * 1.035, 1.27, a], [s * 1.035, 1.27, b], .02, .006, { b: 0 }); strap(k, [s * 1.032, 1.44, a], [s * 1.032, 1.44, b], .022, .005, [1, 0, 0], 'frame') }
  wallBin(k, 1); if (!spare) { wallBin(k, -1); return }
  // the wheel of the newer stowage stands where the right bin was; the bin has moved forward and is shorter
  wallBin(k, -1, { z0: .27, z1: .89, z2: .74, front: .5, y0: .935, y1: 1.36 }); k.at(-.97, 1.115, -.13, () => { k.at(0, 0, 0, () => humberWheelAt(k), [0, 0, PI]); k.at(.12, 0, 0, () => k.rod(.07, .2, { axis: 'x', n: 10, m: 'frame' })) })
}
const humberWheelAt = k => k.at(0, 0, 0, () => wheelIn(k, HUMBER.r, .255))

// ---------------------------------------------------------------- the turret, from the middle of its ring
const T = (x, y, z) => [x, y - HUMBER.ring[1], z - HUMBER.ring[2]], FB = [.63, 1.885, .67], FT = [.52, 2.33, .5], PK = [.535, 2.355, .27], RT = [.58, 2.165, -.93], RB = [.68, 1.875, -1.0], onFront = (x, y) => T(x, y, lerp(.67, .5, (y - 1.885) / .445)), FN = unit([0, .17, .445]), onSide = (s, z, y) => { const t = (y - 1.88) / lerp(.45, .29, (.5 - z) / 1.43); return T(s * (lerp(lerp(.63, .68, (.67 - z) / 1.67), lerp(.52, .58, (.5 - z) / 1.43), t) + .001), y, z) }, roofY = z => (z > .27 ? lerp(2.355, 2.33, (z - .27) / .23) : lerp(2.355, 2.165, (.27 - z) / 1.2))
/** The shell of the turret of the Mk III: a long box that gets lower to the back, without the gun. */
export function humberTurret(k) {
  const id = {}, t = (...L) => L.map(p => T(...p)), m = L => L.map(([x, y, z]) => [-x, y, z]); k.lathe([[.74, -.03], [.745, 0], [.745, .03], [.69, .035], [.665, .05], [.665, .125], [.3, .125]], { n: 34, hi: [2] })
  // the front plate has a tall opening for the guns
  const Q = (x0, x1, y0, y1) => panel(k, [onFront(x0, y0), onFront(x1, y0), onFront(x1, y1), onFront(x0, y1)], { out: FN, th: .03 }); const W = y => lerp(.63, .52, (y - 1.885) / .445)
  id.front = panel(k, [onFront(.5, 1.885), onFront(W(1.885), 1.885), onFront(W(2.33), 2.33), onFront(.5, 2.33)], { out: FN, th: .03 }); Q(-.17, .5, 1.885, 1.93); Q(-.17, .5, 2.2, 2.33); id.right = panel(k, [onFront(-.17, 1.885), onFront(-W(1.885), 1.885), onFront(-W(2.33), 2.33), onFront(-.17, 2.33)], { out: FN, th: .03 })
  const side = [FB, FT, PK, RT, RB]; for (const s of [1, -1]) { const q = s > 0 ? side : m(side); id['side' + s] = panel(k, t(...q), { out: [s, .2, 0], hi: [0, 1, 2, 3] }); seam(k, onSide(s, .05, 1.9), onSide(s, .05, 2.31), id['side' + s].n, .009) }
  panel(k, t(FT, PK, ...m([PK, FT])), { out: [0, 1, 0] }); id.roof = panel(k, t(PK, RT, ...m([RT, PK])), { out: [0, 1, 0] }); id.back = panel(k, t(RT, RB, ...m([RB, RT])), { out: [0, .2, -1], hi: [0] }); panel(k, t(FB, RB, ...m([RB, FB])), { out: [0, -1, 0], m: 'frame', inner: '' }); k.at(...T(.165, 2.07, .5), () => brick(k, .66, .28, .02, { m: 'ink' }))
  return id
}
/** What is on that turret: bulges, pistol ports, periscope, hatch, smoke tubes with the lamp, aerials. */
export function humberTurretParts(k, id) {
  const at = (x, z) => T(x, roofY(z), z), rn = id.roof.n, sn = s => id['side' + s].n
  // the bulge low on the left side, the long box high on the right side: both give room for what is inside
  { const s = 1, a = (z, y, o = 0) => { const p = onSide(s, z, y); return [p[0] + o, p[1], p[2]] }, top = [a(.44, 2.13), a(.34, 2.13)], low = [a(.53, 1.89, .1), a(.27, 1.89, .1)], mid = [a(.47, 2.09, .07), a(.36, 2.09, .07)], in0 = [a(.57, 1.89), a(.22, 1.89)]; panel(k, [mid[0], mid[1], low[1], low[0]], { out: [1, .3, 0], hi: [0] }); panel(k, [top[0], top[1], mid[1], mid[0]], { out: [1, 1, 0] }); panel(k, [top[0], mid[0], low[0], in0[0]], { out: [0, 0, 1] }); panel(k, [top[1], mid[1], low[1], in0[1]], { out: [0, 0, -1] }); panel(k, [in0[0], low[0], low[1], in0[1]], { out: [0, -1, 0], inner: '' }) }
  { const s = -1, a = (z, y, o = 0) => { const p = onSide(s, z, y); return [p[0] - o, p[1], p[2]] }, u = [a(.47, 2.32), a(-.01, 2.3)], o = [a(.5, 2.15, .13), a(.03, 2.15, .13)], i = [a(.52, 2.15), a(-.01, 2.15)]; panel(k, [u[0], u[1], o[1], o[0]], { out: [-1, .6, 0], hi: [0, 2] }); panel(k, [u[0], o[0], i[0]], { out: [0, 0, 1] }); panel(k, [u[1], o[1], i[1]], { out: [0, 0, -1] }); panel(k, [i[0], o[0], o[1], i[1]], { out: [0, -1, 0], m: 'frame', inner: '' }) }
  for (const [s, z, more] of [[1, -.126, 0], [-1, -.33, 1]]) put(k, onSide(s, z, 2.02), sn(s), () => { k.lathe([[.085, 0], [.085, .012], [0, .014]], { n: 20, hi: [0] }); k.one(() => { for (const [x, y] of [[0, -.045], [-.027, .0], [.027, .0], ...(more ? [[0, .145], [-.035, .105], [.035, .105]] : [])]) k.at(x, y > .1 ? .002 : .014, y, () => k.lathe([[.0085, 0], [0, .006]], { n: 6, m: 'frame' })) }) })
  // the front plate: a narrow slit with six bolts beside the guns; the two smoke tubes with canvas caps, the lamp above them
  put(k, onFront(.56, 2.13), FN, () => { k.at(0, .006, 0, () => brick(k, .055, .012, .018, { m: 'ink' })) }); for (const y of [2.18, 2.21, 2.08]) rivets(k, onFront(.53, y), onFront(.575, y), 3, FN, .008)
  for (const [x, y] of [[-.43, 2.19], [-.33, 2.06]]) k.at(...onFront(x, y), () => k.at(0, 0, 0, () => { k.lathe([[.05, -.02], [.05, .2], [.055, .205], [.055, .23], [.05, .235], [.05, .26]], { axis: 'z', n: 14 }); k.lathe([[.06, .24], [.066, .26], [.064, .36], [.05, .385], [0, .39]], { axis: 'z', n: 14, m: 'trim', hi: [0] }); k.lathe([[.0655, .29], [.0685, .292], [.0685, .308], [.0655, .31]], { axis: 'z', n: 14, m: 'frame' }) }, [-.66, 0, 0])); put(k, onFront(-.38, 2.1), FN, () => k.at(0, .015, 0, () => box(k, .2, .03, .15, { b: .006 })))
  k.at(...T(-.5, 2.33, .69), () => { k.lathe([[0, -.14], [.022, -.13], [.03, -.1], [.075, -.035], [.085, 0], [.09, .004], [.09, .03], [.08, .034]], { axis: 'z', n: 16, hi: [5] }); k.lathe([[.08, .03], [.04, .042], [0, .045]], { axis: 'z', n: 16, m: 'glass' }); pipe(k, [[0, -.05, -.06], [.02, -.13, -.1]], .012, 'frame', 5) }, [0, .25, 0])
  // the roof: the cap of the periscope, the long hatch of two lids in its frame, the vane, the post with the spare aerial, the feet of both aerials
  k.at(...T(-.24, 2.352, .27), () => { k.lathe([[.14, 0], [.14, .018], [.1, .03], [0, .032]], { n: 18, hi: [0] }); k.at(0, .075, 0, () => box(k, .15, .09, .115, { b: .008 })); k.at(0, .085, .059, () => brick(k, .1, .045, .004, { m: 'glass' })) })
  const rz = Math.atan2(.19, 1.2), on = (x, z, h, fn) => k.at(...at(x, z), () => k.at(0, 0, 0, () => k.at(0, h, 0, fn), [-rz, 0, 0])); on(.02, -.27, .008, () => brick(k, .8, .018, .86)); on(.02, -.05, .03, () => { box(k, .7, .025, .36, { b: .006 }); for (const x of [-.2, .2]) k.at(x, .018, .17, () => k.rod(.014, .12, { axis: 'x', n: 7, m: 'frame' })) }); on(.02, -.46, .03, () => { box(k, .7, .025, .41, { b: .006 }); for (const x of [-.2, .2]) k.at(x, .018, -.2, () => k.rod(.014, .12, { axis: 'x', n: 7, m: 'frame' })); pipe(k, [[-.1, .012, .1], [-.09, .05, .1], [.09, .05, .1], [.1, .012, .1]], .009, 'frame', 5) })
  k.at(...at(-.42, .47), () => k.loft([{ y: 0, p: [[.02, .012], [-.02, .012], [-.02, -.012], [.02, -.012]] }, { y: .12, p: [[.004, .004], [-.004, .004], [-.004, -.004], [.004, -.004]] }], { m: 'frame' }))
  for (const x of [-.34, .3]) k.at(...at(x, -.8), () => { k.at(0, .05, 0, () => box(k, .08, .13, .08, { m: 'frame', b: .008 })); k.lathe([[.032, .11], [.032, .17], [.022, .18], [.022, .2], [.028, .205], [.028, .225], [.02, .23], [.012, .27]], { n: 9, m: 'rubber' }); k.lathe([[.0085, .26], [.005, 1.0], [0, 1.0]], { n: 5, m: 'frame' }) }); k.at(...at(-.02, -.78), () => pipe(k, [[-.14, 0, .1], [-.12, .07, .04], [.12, .07, .04], [.14, 0, .1]], .008, 'frame', 5))
  // on the back three loops for the aerial rods; on the left edge of the roof the two clips for the Bren, which lies inside
  for (const z of [-.28, -.78]) put(k, onSide(1, z, roofY(z) - .05), sn(1), () => { k.at(0, .03, 0, () => brick(k, .03, .06, .05, { m: 'frame' })); k.at(0, .055, .03, () => brick(k, .03, .012, .05, { m: 'frame' })) }); k.one(() => { for (const y of [0, .035, .07]) k.at(...T(-.5, 2.06 + y, -.99), () => k.rod(.011, .1, { axis: 'z', n: 6, m: 'frame' })) }); k.at(...T(-.5, 2.05, -.96), () => box(k, .05, .18, .03, { m: 'frame', b: .005 }))
}
/** Both Besa machine guns around their trunnions (y = 2.075, z = .6): the bolted cheeks, the roof over them, the long 15 mm gun in its wedge, the small one at its left. */
export function besas(k) {
  const z0 = .6, q = z => z - z0, P = L => L.map(([z, y]) => [q(z), y - 2.075])
  // the cheek at the left is broad and round, with two rows of bolts; the one at the right is thin
  k.at(.505, 0, 0, () => A.prism(k, P([[.57, 1.915], [.66, 1.9], [.76, 1.95], [.79, 2.05], [.77, 2.14], [.7, 2.205], [.56, 2.215]]), { w: .06, b: .012 })); k.at(-.155, 0, 0, () => A.prism(k, P([[.57, 1.915], [.66, 1.9], [.76, 1.95], [.79, 2.05], [.77, 2.14], [.7, 2.205], [.56, 2.215]]), { w: .035, b: .01 })); k.one(() => { for (const [z, y] of [[.63, 1.94], [.7, 1.965], [.74, 2.03], [.735, 2.1], [.69, 2.155], [.61, 2.17]]) for (const s of [1, -1]) k.at(s > 0 ? .536 : -.173, y - 2.075, q(z), () => k.lathe([[0, -.007], [.012, 0], [0, .007]], { axis: 'x', n: 6 })) })
  k.at(.17, .11, q(.74), () => box(k, .64, .028, .3, { b: .008 })); k.at(.17, .075, q(.66), () => brick(k, .6, .04, .1, { m: 'ink' })); k.at(.17, 0, q(.64), () => k.lathe([[0, -.3], [.115, -.3], [.115, .3], [0, .3]], { axis: 'x', n: 18, m: 'frame' }))
  // the wedge around the big gun: level above, below it rises to the front
  k.at(-.02, 0, 0, () => A.prism(k, P([[.7, 1.955], [.72, 1.94], [1.17, 2.04], [1.17, 2.115], [.7, 2.13]]), { w: .135, b: .01 })); k.at(.17, -.005, 0, () => { k.at(0, .0, q(.82), () => box(k, .1, .15, .2, { b: .012 })); k.lathe([[.03, q(.92)], [.03, q(.98)], [.019, q(1.0)], [.018, q(1.16)], [.024, q(1.17)], [.024, q(1.22)], [.012, q(1.222)], [.012, q(1.19)]], { axis: 'z', n: 10, m: 'frame', hi: [4] }) })
  k.moving('recoil', [-.02, 0, .3], () => { k.lathe([[.034, q(1.16)], [.034, q(1.2)], [.024, q(1.22)], [.02, q(1.5)], [.018, q(1.8)], [.025, q(1.81)], [.025, q(1.835)], [.019, q(1.845)], [.021, q(1.87)], [.032, q(1.975)]], { axis: 'z', n: 12, m: 'frame', hi: [5, 8] }); bore(k, q(1.975), .032, .016) })
  return { mouth: [[-.02, 0, q(1.98)], [.17, -.005, q(1.23)]] }
}

// Humber armoured car Mk III, 1942: a tall hull with a steep nose between four big mudguards full of bins and cans, a slatted tail, a spare wheel on the right side only, and a long square turret for three men that gets lower to the back, with a 15 mm and a 7.92 mm Besa side by side.
models['uk-car-humber-3'] = {
  family: 'uk-humber', real: true, paint: BROWN,
  build(rig) {
    const at = v => v.map(x => x * M), camo = [{ ...A.bands({ width: 1.35, gap: 2.0, slant: -.45, wave: 1.25, seed: 21 }), grain: .8 }]; humberGear(rig)
    rig.add('body', null, k => real(k, () => {
      let id; A.coat(k, { camo }, () => { id = humberHull(k) }); humberFittings(k, id); humberStowage(k)
      put(k, glacis(0, .36), GN, () => letters(k, 'F 61599', .1, { on: id.glacis.id, w: .46 })); put(k, [.0, .8, 2.168], id.nose.n, () => bridgeClass(k, '7', .085, { on: id.nose.id }))
    }))
    const tur = rig.node(null, at(HUMBER.ring)), g = rig.node(tur, at(T(0, 2.075, .6)))
    rig.add('turret', tur, k => real(k, () => { let id; A.coat(k, { camo, off: at(HUMBER.ring) }, () => { id = humberTurret(k) }); humberTurretParts(k, id) })); rig.main = rig.add('main', g, k => { let r; real(k, () => { r = besas(k) }); return { mouth: r.mouth.map(at) } })
    return { tur }
  },
}
