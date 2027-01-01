// The Chevrolet trucks of the Long Range Desert Group: the model 1533X2 of 1942 and the model WB of 1940-41 with a 37 mm Bofors gun. Real metres inside real(); +X is the left side, +Z the front, y = 0 the sand.
// Both stand on a wheelbase of 134 in (3.40 m) and tyres 10.50-16; all other measures come from photographs of 1941-42, solved together for each truck.
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { begin, face } from './uk-gun-17pdr.js'
import { M, axle, beam, bent, box, brick, chassis, handWheel, leafSpring, painted, panel, pipe, plain, put, real, rivets, roll, seam, steeringWheel, tire } from './rolling.js'
import { disc, flatShape, flimsy, letters } from './uk-daimler.js'

/** @type {Record<string, any>} */
export const models = {}
const add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t)
const PI = Math.PI, both = (P, s) => P.map(([x, y, z]) => [x * s, y, z]), mix = (p, q, t) => p.map((a, i) => lerp(a, q[i], t))
/** The pink sand of 1942. trim: canvas and raw wood, panel: brown leather, metal: gun steel. */
const PINK = { main: '#dcb794', frame: '#4c443a', trim: '#b39b6c', panel: '#7a5438', metal: '#6c6a66', rubber: '#3d3a36', glow: '#c9a24a', accent: '#f4efe0', ink: '#17150f', glass: '#b7ad98' }
/** Pale sand with broad bands of grey brown, 1941. panel: that second colour. */
const DAZZLE = { main: '#dcc79c', frame: '#4b463b', trim: '#b28f5e', panel: '#998a70', metal: '#6c6a66', rubber: '#3b3935', glow: '#7a5638', accent: '#f4efe0', ink: '#17150f', glass: '#d9cfb4' }
/** Wheels of both trucks: where the axles are, radius and width of the tyre, its middle. */
export const CHEVROLET = { axles: [1.7, -1.7], r: .468, w: .27, track: .775 }

// ================================================================ pressed steel, guns and gear for others
/** A pressed sheet through a net of points G[row][column], smooth, th thick. out: about the way its middle looks. inner: the colour of its back ('' leaves it out). */
export function sheet(k, G, out, { m = 'main', inner = 'frame', th = .012 } = {}) {
  const R = G.length, C = G[0].length, c = (v, n) => Math.max(0, Math.min(n - 1, v)), N = G.map((row, i) => row.map((_, j) => unit(cross(sub(G[c(i + 1, R)][j], G[c(i - 1, R)][j]), sub(G[i][c(j + 1, C)], G[i][c(j - 1, C)])))))
  const s = dot(N[R >> 1][C >> 1], out) < 0 ? -1 : 1; for (const r of N) for (const n of r) for (let q = 0; q < 3; q++) n[q] *= s
  const lay = (d, t, slot) => { begin(k, slot); for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], n = q.map(([a, b]) => N[a][b].map(x => x * d)); face(k, ...q.map(([a, b]) => add(G[a][b], N[a][b], -t)), unit(n.reduce((a, b) => add(a, b))), n) } }
  k.one(() => lay(1, 0, m)); if (inner) plain(k, () => k.one(() => lay(-1, th, inner)))
}
/** A thin round edge or a dark joint along points that lie close together. */
const line = (k, pts, r, m = 'main', n = 4) => k.tube(pts, r, { m, n, step: 1 })
/** A chain that lies along points: round links, every second one turned. */
export function chain(k, pts, { r = .022, t = .0055, m = 'frame' } = {}) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1]))); const all = L[L.length - 1], n = Math.round(all / (r * 1.75))
  k.one(() => { for (let q = 0; q < n; q++) { const d = (q + .5) / n * all, i = Math.max(1, L.findIndex(x => x >= d)), a = pts[i - 1], b = pts[i], dir = unit(sub(b, a)), side = unit(cross(dir, [.1, .3, 1])), nn = q % 2 ? side : unit(cross(dir, side)); put(k, mix(a, b, (d - L[i - 1]) / (L[i] - L[i - 1])), nn, () => k.at(0, 0, 0, () => k.lathe([[r * .68, 0], [r, -t], [r, t], [r * .68, 0]], { m, n: 6 }), [0, 0, 0], [.72, 1, 1.15]), dir) } })
}
/** The Lewis gun on its pin: the fat jacket of its barrel, the flat pan of cartridges, a wooden butt. Along +Z. Returns its muzzle. */
export function lewis(k, { pan = true, wood = 'panel' } = {}) {
  const t = (p, m = 'frame', n = 10, o = {}) => k.lathe(p, { axis: 'z', m, n, ...o })
  t([[0, .0], [.042, .0], [.048, .012], [.048, .53], [.05, .535], [.05, .555], [.047, .56], [.045, .645], [.048, .65], [.048, .665], [.04, .665]], 'metal', 14, { hi: [5] }); t([[.04, .664], [.013, .6], [0, .6]], 'ink', 12); t([[0, .5], [.011, .5], [.011, .65], [0, .65]], 'metal', 6)
  for (const z of [.02, .5]) t([[.049, z], [.053, z], [.053, z + .026], [.049, z + .026]], 'frame', 14); k.at(0, .058, .54, () => brick(k, .012, .03, .02, { m: 'frame' }))
  k.at(0, .006, -.14, () => box(k, .05, .07, .3, { m: 'frame', b: .008 })); t([[0, -.04], [.02, -.04], [.02, .36], [0, .36]].map(([r, z]) => [r, z - .0]), 'frame', 7)
  if (pan) k.at(0, .05, -.13, () => { k.lathe([[0, 0], [.1, 0], [.104, .006], [.104, .03], [.09, .04], [.03, .042], [.026, .05], [0, .05]], { m: 'frame', n: 20, hi: [4] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(Math.sin(a) * .07, .038, Math.cos(a) * .07, () => brick(k, .008, .008, .055, { m: 'metal' }), [0, a, 0]) } }) })
  k.at(0, .074, -.28, () => brick(k, .03, .07, .008, { m: 'frame' })); k.at(0, -.06, -.235, () => box(k, .03, .1, .042, { m: wood, b: .006 }), [.28, 0, 0]); pipe(k, [[0, -.03, -.13], [0, -.07, -.15], [0, -.07, -.2]], .006, 'frame', 4)
  k.at(0, .0, -.29, () => k.loft([{ y: 0, p: rect(.034, .05, .008) }, { y: .08, p: rect(.036, .06, .01) }, { y: .3, p: rect(.042, .12, .012).map(([x, z]) => [x, z + .02]) }, { y: .32, p: rect(.04, .12, .012).map(([x, z]) => [x, z + .02]) }], { m: wood }), [-PI / 2, 0, 0])
  return { mouth: [[0, 0, .665]] }
}
/** The Browning .303 from an aircraft: a long square body, a thin barrel in a slotted jacket, two grips at the back and a tall box of belted rounds at its right side. Along +Z. Returns its muzzle. */
export function airBrowning(k) {
  k.at(0, 0, -.2, () => box(k, .058, .105, .44, { m: 'frame', b: .008 })); k.at(0, .062, -.16, () => box(k, .05, .02, .3, { m: 'metal', b: 0 })); k.lathe([[0, .0], [.03, .0], [.03, .05], [.0225, .06], [.0225, .5], [.027, .51], [.027, .56], [.02, .575], [.01, .575]], { axis: 'z', m: 'frame', n: 12, hi: [4] })
  k.one(() => { for (let i = 0; i < 5; i++) for (let a = 0; a < 6; a++) k.at(0, 0, .115 + i * .085, () => k.at(0, .0232, 0, () => brick(k, .009, .002, .055, { m: 'metal' })), [0, 0, a / 6 * PI * 2 + .2]) }); k.at(0, .05, .32, () => brick(k, .006, .05, .008, { m: 'frame' }))
  k.at(0, -.005, -.44, () => box(k, .11, .03, .03, { m: 'frame', b: 0 })); for (const s of [1, -1]) { k.at(s * .045, -.005, -.5, () => k.lathe([[0, -.05], [.014, -.05], [.016, 0], [.014, .05], [0, .05]], { m: 'panel', n: 8 })); k.at(s * .045, -.005, -.465, () => brick(k, .012, .02, .07, { m: 'frame' })) }
  k.at(-.095, -.02, -.1, () => { box(k, .085, .22, .14, { m: 'main', b: .008 }); k.at(0, .115, 0, () => brick(k, .092, .014, .148)) }); k.one(() => { for (let i = 0; i < 4; i++) k.at(-.075 + i * .016, .096 - i * .01, -.1, () => brick(k, .012, .012, .07, { m: 'metal' })) })
  return { mouth: [[0, 0, .575]] }
}
/** A rifle No. 1 (SMLE) that stands on its butt at 0, muzzle up, its sights to +Z. */
export function smle(k) {
  k.loft([{ y: 0, p: rect(.04, .125, .012) }, { y: .02, p: rect(.044, .13, .012) }, { y: .24, p: rect(.04, .06, .01).map(([x, z]) => [x, z + .02]) }, { y: .36, p: rect(.036, .045, .01).map(([x, z]) => [x, z + .03]) }, { y: .42, p: rect(.045, .06, .01).map(([x, z]) => [x, z + .025]) }, { y: .75, p: rect(.042, .05, .01).map(([x, z]) => [x, z + .025]) }, { y: 1.06, p: rect(.036, .045, .01).map(([x, z]) => [x, z + .025]) }], { m: 'panel' })
  k.at(0, 1.06, .025, () => { k.lathe([[.019, 0], [.019, .035], [.012, .04], [.009, .05], [.009, .075], [0, .075]], { n: 8, m: 'frame' }); k.at(0, .03, .018, () => brick(k, .024, .03, .01, { m: 'frame' })) }); k.at(0, .46, -.02, () => brick(k, .028, .09, .05, { m: 'frame' })); k.at(0, .47, .055, () => brick(k, .026, .18, .02, { m: 'metal' })); k.at(-.034, .385, .05, () => k.rod(.008, .03, { axis: 'x', n: 6, m: 'metal' }))
}
/** A sand channel that lies on its back: l long, w wide, its open side to +Y; rows of round holes. */
export function sandMat(k, l = 1.7, w = .29, { rows = 5 } = {}) {
  brick(k, w, .008, l); for (const s of [1, -1]) k.at(s * w / 2, .018, 0, () => brick(k, .009, .036, l))
  const n = Math.round(l / .078); k.one(() => { begin(k, 'ink'); for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const z = ((i + (j % 2 ? .75 : .25)) / n - .5) * l, x = ((j + .5) / rows - .5) * w * .92, q = a => [x + Math.cos(a) * .0155, .0055, z + Math.sin(a) * .0155]; if (Math.abs(z) < l / 2 - .03) { face(k, q(0), q(1.05), q(2.1), q(3.14), [0, 1, 0]); face(k, q(3.14), q(4.19), q(5.24), q(0), [0, 1, 0]) } } })
}
/** A roll of canvas along Z, l long, with the winding at its ends and turns of rope. ropes: where they are, 0 to 1. */
export function canvasRoll(k, l, r, { ropes = [.3, .36, .42], m = 'trim' } = {}) {
  const end = s => [[0, -l / 2 + .016], [r * .32, -l / 2 + .016], [r * .36, -l / 2 + .004], [r * .66, -l / 2 + .004], [r * .7, -l / 2 + .014], [r * .74, -l / 2], [r * .93, -l / 2], [r, -l / 2 + .02]].map(([a, z]) => [a, z * s])
  k.lathe([...end(1), [r * .97, 0], ...end(-1).reverse()], { axis: 'z', m, n: 12 })
  k.one(() => { for (const t of ropes) { const z = (t - .5) * l; k.lathe([[r * .96, z - .007], [r + .011, z], [r * .96, z + .007]], { axis: 'z', m: 'glass', n: 12 }) } })
}
/** A wooden case with end battens: w x h x l, foot on y = 0. */
export const crate = (k, w, h, l, { m = 'trim' } = {}) => { k.at(0, h / 2, 0, () => box(k, w, h, l, { m, b: .006 })); k.one(() => { for (const s of [1, -1]) for (const y of [.2, .8]) k.at(s * (w / 2 + .006), h * y, 0, () => brick(k, .012, h * .2, l * .96, { m })) }) }
/** A mudguard: crown and lip are lines [z, y] from front to back with as many points; the sheet runs from the inner edge over the crown and turns down to the lip. x: [inner, outer] for every point. drop: how much lower the inner edge is, fall: how that grows towards it. */
export function mudguard(k, s, { crown, lip, x, drop = () => .03, fall = [[0, 1], [.14, .3]], turn = [[.35, 0], [.62, 0], [.8, .05], [.91, .25], [.97, .62], [1, 1]] }) {
  const P = (i, f, t) => { const [a, b] = x(i), c = crown[i], e = lip[i]; return [s * lerp(a, b, f), lerp(c[1], e[1], t), lerp(c[0], e[0], t)] }
  sheet(k, crown.map((_, i) => { const d = drop(i); return [...fall.map(([f, t]) => { const a = P(i, f, 0); return [a[0], a[1] - d * t, a[2]] }), ...turn.map(([f, t]) => P(i, f, t))] }), [0, 1, 0])
  line(k, lip.map((_, i) => { const p = P(i, 1, 1); return [p[0] - s * .004, p[1], p[2]] }), .009, 'main', 5)
}
/** The bonnet of a civilian car: st = [z, half width, height of its edge, height of the middle] from the cowl forward, then a nose that turns down to a rounded edge. nose: { w, zs, zc, y, p }: half width and place of that edge at the sides and in the middle. Returns at(a, t): the place and normal on it; a: across, -1 to 1; t: 0 to 1 along, 1 to 2 over the nose. */
export function bonnet(k, st, nose, { n = 10, e = .72, steps = 5 } = {}) {
  const sg = Math.sign, last = st[st.length - 1], sec = ([z, w, h, t], a) => { const q = a * PI / 2; return [sg(a) * w * Math.abs(Math.sin(q)) ** e, h + (t - h) * Math.cos(q) ** e, z] }
  const edge = a => { const f = Math.abs(Math.sin(a * PI / 2)) ** e; return [sg(a) * f * nose.w, nose.y, nose.zs + (nose.zc - nose.zs) * (1 - f ** (nose.p ?? 1.5))] }
  const P = (a, t) => { if (t <= 1) { const q = t * (st.length - 1), i = Math.min(st.length - 2, Math.floor(q)), f = q - i; return sec(st[i].map((v, j) => lerp(v, st[i + 1][j], f)), a) } const b = (t - 1) * PI / 2, p = sec(last, a), l = edge(a), c = Math.cos(b), d = Math.sin(b); return [lerp(l[0], p[0], c), lerp(l[1], p[1], c), lerp(p[2], l[2], d)] }
  const rows = [...st.map((_, i) => i / (st.length - 1)), ...Array.from({ length: steps }, (_, i) => 1 + (i + 1) / steps)]; sheet(k, rows.map(t => Array.from({ length: n + 1 }, (_, j) => P(j / n * 2 - 1, t))), [0, 1, 0])
  const at = (a, t, h = 0) => { const p = P(a, t), u = sub(P(Math.min(1, a + .02), t), P(Math.max(-1, a - .02), t)), v = sub(P(a, Math.min(2, t + .02)), P(a, Math.max(0, t - .02))); let q = unit(cross(u, v)); if (q[1] < 0) q = q.map(x => -x); return [add(p, q, h), q] }
  const tz = (a, z) => { if (z <= last[0]) { let i = 0; while (i < st.length - 2 && z > st[i + 1][0]) i++; return (i + (z - st[i][0]) / (st[i + 1][0] - st[i][0])) / (st.length - 1) } return 1 + Math.asin(Math.min(1, (z - last[0]) / (edge(a)[2] - last[0]))) / (PI / 2) }
  return { at, edge, P, tz, dark: (pts, r = .005, m = 'ink') => line(k, pts.map(([a, t]) => at(a, t, .001)[0]), r, m) }
}

// ================================================================ the model 1533X2 of 1942
/** Its wheel: a wide flat rim, a dish with eight large and eight small nuts, an open middle with a star of five arms, the cap of the hub. */
export const wheel1533 = (k, r, w) => real(k, () => {
  r /= M; w /= M; const h = w / 2, lx = (p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }), nuts = (n, q, x, d, l, a0 = 0, m = 'main') => k.one(() => { for (let i = 0; i < n; i++) { const a = (i + a0) / n * PI * 2; k.at(x, Math.cos(a) * q, Math.sin(a) * q, () => lx([[d, 0], [d, l], [0, l * 1.15]], { n: 5, m })) } })
  tire(k, r, w, { tread: 'block', rim: .5, n: 25 }); lx([[0, -h * .5], [.12, -h * .5], [.23, -h * .74]], { m: 'frame', n: 16 })
  lx([[.232, h * .66], [.238, h * .86], [.228, h * .93], [.216, h * .88], [.187, h * .56], [.18, h * .44], [.15, h * .46], [.108, h * .5], [.1, h * .44]], { hi: [1, 2] }); lx([[.1, h * .42], [0, h * .3]].reverse().map(([a, b]) => [a, b]).reverse(), { m: 'frame', n: 16 })
  nuts(8, .166, h * .44, .0125, .02, .3); nuts(8, .132, h * .46, .0105, .018, .05); nuts(5, .08, h * .36, .009, .016, .5, 'metal')
  k.one(() => { for (let i = 0; i < 5; i++) k.at(h * .47, 0, 0, () => k.at(0, .078, 0, () => brick(k, .03, .05, .016)), [i / 5 * PI * 2, 0, 0]) }); lx([[.062, h * .4], [.06, h * .66], [.05, h * .74], [.03, h * .8], [0, h * .82]], { n: 16, hi: [1] })
})
/** Wheels, axles, springs and frame of either truck. look: its wheel; z: how far the frame reaches. */
export function chevroletGear(rig, look, { z = [2.3, -2.7] } = {}) {
  const C = CHEVROLET; roll(rig, C.axles.map(a => [C.track, a, C.r, C.w]), look, { steer: .5 })
  rig.add('drive', null, k => real(k, () => {
    k.at(0, .47, 1.7, () => axle(k, .7, { live: false, off: 0, r: .032 })); k.at(0, .47, -1.7, () => axle(k, .7, { off: -.04, r: .05 })); for (const s of [1, -1]) { k.at(s * .42, .56, 1.68, () => leafSpring(k, 1.1, { arch: .06, n: 4, w: .05 })); k.at(s * .5, .57, -1.7, () => leafSpring(k, 1.3, { arch: .07, n: 5, w: .06 })) }
    chassis(k, z[0], z[1], .4, .66, { h: .15, cross: [2.1, .9, -.4, -1.5, -2.6] }); k.at(0, .55, -.35, () => k.rod(.035, 1.5, { axis: 'z', m: 'frame', n: 7 })); k.at(0, .66, 1.0, () => box(k, .34, .3, .7, { m: 'frame', b: .03 })); pipe(k, [[.3, .5, 1.3], [.34, .46, .2], [.36, .44, -1.1], [.5, .46, -2.3]], .028, 'frame', 6)
  }))
}
const MG = { crown: [[2.285, .59], [2.3, .74], [2.265, .9], [2.18, 1.02], [2.05, 1.11], [1.87, 1.165], [1.68, 1.175], [1.5, 1.145], [1.34, 1.08], [1.19, .97], [1.08, .84], [1.015, .69], [.98, .45]], lip: [[2.26, .59], [2.235, .68], [2.155, .8], [2.05, .905], [1.92, .985], [1.8, 1.02], [1.68, 1.026], [1.53, .995], [1.39, .92], [1.28, .82], [1.215, .71], [1.175, .58], [1.14, .45]], in: [.475, .475, .475, .475, .45, .45, .47, .5, .53, .6, .63, .64, .65] }
/** Nose, bonnet, mudguards and running boards of the 1533X2. Returns the bonnet. */
export function nose1533(k) {
  const H = bonnet(k, [[.97, .585, 1.285, 1.465], [1.4, .52, 1.29, 1.46], [1.8, .41, 1.295, 1.45], [2.04, .315, 1.3, 1.435]], { w: .262, zs: 2.17, zc: 2.36, y: 1.272, p: 1.35 })
  // the edge of the bonnet, its joint in the middle, the sheets below it with three rows of slots
  H.dark([[0, 0], [0, .5], [0, 1], [0, 1.5], [0, 1.97]], .004)
  for (const s of [1, -1]) {
    const E = [0, .25, .5, .75, 1, 1.4, 1.75, 1.98].map(t => H.P(s, t)), L = [[.97, 1.0, .64], [1.4, 1.03, .56], [1.8, 1.07, .46], [2.04, 1.1, .4]], low = z => { let i = 0; while (i < 2 && z > L[i + 1][0]) i++; const [, y, x] = L[i].map((v, j) => lerp(v, L[i + 1][j], (z - L[i][0]) / (L[i + 1][0] - L[i][0]))); return [s * x, y, z] }, top = z => H.P(s, H.tz(s, z)), F = [0, .3, .65, 1]
    sheet(k, [...[.97, 1.2, 1.45, 1.7, 1.9, 2.04].map(z => F.map(f => { const p = mix(top(z), low(z), f); return [p[0] + s * Math.sin(f * PI) * .012, p[1], p[2]] })), F.map(f => mix([s * .262, 1.272, 2.172], [s * .31, 1.115, 2.165], f))], [s, 0, 0]); line(k, E.map(p => [p[0] + s * .004, p[1] - .006, p[2]]), .006, 'ink')
    const on = (z, y) => { const a = top(z), b = low(z), f = (a[1] - y) / (a[1] - b[1]); return [mix(a, b, f)[0] + s * (.002 + Math.sin(f * PI) * .012), y, z] }, n = unit([s, .05, .22])
    k.one(() => { for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const z = 1.13 + i * .125; put(k, on(z, 1.243 - r * .034), n, () => { k.at(0, .008, .011, () => brick(k, .108, .016, .007)); begin(k, 'ink'); face(k, [-.05, .004, -.007], [.05, .004, -.007], [.05, .004, .007], [-.05, .004, .007], [0, 1, 0]) }) } }); beam(k, on(1.0, 1.262), on(1.95, 1.262), .006, .006, { b: 0 }); pipe(k, [on(1.22, 1.13), on(1.6, 1.145), on(1.9, 1.16)], .006, 'ink', 4)
    // the sheet between the nose and the lamp
    const sill = [[.31, 1.12, 2.16], [.4, 1.105, 2.13], [.5, 1.09, 2.12]], back = [[.4, 1.1, 2.04], [.46, 1.1, 2.0], [.55, 1.08, 1.95]]; sheet(k, [back, sill].map(L => both(L, s)), [0, 1, 0])
    mudguard(k, s, { crown: MG.crown, lip: MG.lip, x: i => [MG.in[i], i < 2 ? .955 : .985], drop: i => (i < 3 ? 0 : .03) })
    // the front of the sheet between bars and mudguard, the lamp in its long shell, the small side lamp
    k.at(s * .675, 1.078, 0, () => { k.lathe([[0, 1.72], [.05, 1.8], [.09, 1.95], [.113, 2.12], [.12, 2.26]], { axis: 'z', n: 20, soft: true }); k.lathe([[.12, 2.255], [.126, 2.265], [.126, 2.29], [.11, 2.3]], { axis: 'z', n: 20, hi: [1] }); k.lathe([[.11, 2.298], [.07, 2.316], [0, 2.324]], { axis: 'z', m: 'glass', n: 20, soft: true }) })
    k.at(s * .84, 1.135, 2.03, () => { k.lathe([[0, -.07], [.018, -.03], [.025, .03], [.025, .05], [.02, .055]], { axis: 'z', n: 10 }); k.lathe([[.02, .053], [0, .06]], { axis: 'z', m: 'glass', n: 10 }); k.at(0, -.03, 0, () => brick(k, .02, .05, .04)) })
    // running board with its apron
    k.at(s * .825, .462, .5, () => { box(k, .35, .03, 1.18, { b: .006 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(-.13 + i * .043, .018, 0, () => brick(k, .014, .006, 1.1)) }) }); panel(k, both([[.655, .81, .98], [.655, .81, -.14], [.655, .46, -.14], [.655, .46, .98]], s), { out: [s, 0, 0], th: .012 })
  }
  // the opening under the bonnet: dark, with a pillar in the middle; the sill below it and the bow above the bars
  const plan = (x, zs = 2.17, zc = 2.345, w = .262) => zs + (zc - zs) * (1 - (Math.abs(x) / w) ** 1.35), X = [-.5, -.4, -.31, -.262, -.17, -.085, 0, .085, .17, .262, .31, .4, .5]
  const sill = x => { const a = Math.abs(x); return a > .262 ? [x, lerp(1.13, 1.09, (a - .262) / .24), lerp(2.17, 2.12, (a - .262) / .24)] : [x, 1.135, plan(x)] }, lip = x => { const a = Math.abs(x); return [x, 1.022 + .075 * Math.min(1, a / .36) ** 2, 2.372 - .115 * Math.min(1, a / .42) ** 1.7] }
  sheet(k, [0, .5, 1].map(t => X.map(x => { const p = mix(sill(x), lip(x), t); return [p[0], p[1] + Math.sin(t * PI) * .012, p[2] + Math.sin(t * PI) * .012] })), [0, .4, 1]); line(k, X.map(lip), .011, 'main', 6); line(k, X.map(x => { const p = mix(sill(x), lip(x), .55); return [p[0], p[1] + .014, p[2] + .012] }).slice(1, -1), .004, 'ink')
  k.at(0, 1.2, 2.34, () => box(k, .03, .15, .03, { b: .005 })); k.at(0, 1.2, 2.03, () => brick(k, .56, .16, .01, { m: 'ink' })); k.at(0, 1.135, 2.17, () => k.plate([[-.25, 0], [-.1, .13], [0, .16], [.1, .13], [.25, 0], [.25, -.13], [-.25, -.13]], .008, { m: 'frame', b: 0 }))
  // seven bars that curve forward from top to bottom, before the dark core of the radiator
  panel(k, [[-.47, 1.1, 2.13], [-.47, .6, 2.2], [.47, .6, 2.2], [.47, 1.1, 2.13]], { out: [0, 0, 1], m: 'ink', th: .01 }); k.at(0, .86, 2.17, () => brick(k, .02, .44, .05, { m: 'frame' }))
  const bar = x => { const a = Math.abs(x), y1 = lip(x)[1], d = -.045 * Math.min(1, a / .32) - Math.max(0, a - .32) * .25, z = y => (y > 1.05 ? 2.3 : y > .95 ? 2.345 : y > .8 ? 2.385 : 2.392); return [[x, y1, lip(x)[2] - .012], [x, y1 - .045, lerp(z(1.0), lip(x)[2], .35) + d * .5], [x, .93, 2.383 + d], [x, .8, 2.396 + d], [x, .67, 2.388 + d]] }
  for (const x of [0, .135, -.135, .31, -.31, .42, -.42]) { const w = x ? .017 : .026, P = bar(x), pts = [P[0], mix(P[0], P[1], .6), P[1], mix(P[1], P[2], .5), P[2], P[3], P[4]], c = [[-w, -.014], [-w, .008], [-w * .6, .016], [w * .6, .016], [w, .008], [w, -.014]]; skin(k, pts.map((p, i) => { const d = unit(sub(pts[Math.min(6, i + 1)], pts[Math.max(0, i - 1)])); return c.map(([u, v]) => [p[0] + u, p[1] + d[2] * v, p[2] - d[1] * v]) }), { soft: true }) }
  sheet(k, [[.68, .012], [.6, 0], [.54, -.05]].map(([y, d]) => [-.48, -.3, 0, .3, .48].map(x => [x, y, 2.392 - .09 * (Math.abs(x) / .48) ** 1.6 + d])), [0, 0, 1])
  return H
}
/** The bumper of the group: a flat beam, and before the grille two drilled posts with a bar across. */
export function bumperLRDG(k, { rings = true } = {}) {
  k.at(0, .651, 2.45, () => { brick(k, 1.92, .15, .01); for (const s of [1, -1]) k.at(0, s * .071, -.03, () => brick(k, 1.92, .009, .065)) }); k.one(() => { for (const s of [1, -1]) for (const [x, r] of [[.89, .02], [.3, .012], [.56, .012]]) k.at(s * x, .651, 2.455, () => k.lathe([[0, 0], [r, 0], [r, .006], [r * .6, .012], [0, .014]].slice(1), { axis: 'z', n: 8 })) })
  for (const s of [1, -1]) { k.at(s * .45, .865, 2.47, () => { brick(k, .046, .62, .008); k.at(s * .02, 0, -.02, () => brick(k, .007, .62, .045)); k.one(() => { for (let i = 0; i < 5; i++) put(k, [0, -.1 + i * .085, .0045], [0, 0, 1], () => flatShape(k, disc(.007, 0, 0, 8), 'ink', .001)) }) }); pipe(k, [[s * .45, 1.0, 2.45], [s * .44, .72, 2.38]], .008, 'main', 5); k.at(s * .4, .67, 2.3, () => brick(k, .06, .09, .3, { m: 'frame' })) }
  k.at(-.5, 1.168, 2.465, () => k.rod(.021, 1.0, { axis: 'x', n: 9 })); if (rings) for (const s of [1, -1]) k.at(s * .3, .652, 2.475, () => { k.at(0, .03, 0, () => brick(k, .05, .04, .04)); k.lathe([[.032, 0], [.042, -.009], [.052, 0], [.042, .009], [.032, 0]], { axis: 'z', n: 12, m: 'metal' }) })
}
/** The open cab: cowl, dashboard, wheel on the right, two leather seats, the posts that are left of the cab, and what hangs on them. */
export function cab1533(k) {
  // cowl: a round hood over the instruments
  const C = (x, z) => [x, lerp(1.285, 1.465, Math.cos(Math.abs(x) / .6 * PI / 2) ** .72), z], X = [-.598, -.55, -.45, -.3, -.15, 0, .15, .3, .45, .55, .598]; sheet(k, [.985, .9, .78].map((z, i) => X.map(x => { const p = C(x, z); return [p[0] * (1 + i * .02), p[1] + i * .002, p[2]] })), [0, 1, 0]); line(k, X.map(x => { const p = C(x, .775); return [p[0] * 1.04, p[1] + .005, p[2]] }), .014, 'main', 6)
  k.at(0, 1.33, .77, () => { box(k, 1.1, .17, .02, { m: 'main', b: .006 }); k.at(-.36, .0, -.012, () => k.one(() => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => { k.lathe([[0, -.012], [.055, -.012], [.06, 0]], { axis: 'z', m: 'metal', n: 14 }); k.lathe([[0, -.014], [.046, -.014]], { axis: 'z', m: 'ink', n: 14 }) }) })); k.at(.3, 0, -.014, () => brick(k, .3, .1, .01, { m: 'frame' })) })
  for (const s of [1, -1]) {
    sheet(k, [[.587, 1.29, .98], [.625, 1.14, .98], [.645, 1.0, .985], [.66, .8, .99]].map(a => both([a, [lerp(a[0], .7, .6), a[1], .87], [.7, a[1], .8]], s)), [s, 0, .3]); k.at(s * .715, 1.1, .805, () => box(k, .05, .86, .055, { b: .008 })); k.at(s * .69, 1.5, .79, () => { box(k, .045, .13, .05, { b: .006 }); k.at(0, .03, .03, () => k.lathe([[.016, 0], [.016, .012], [.006, .016], [.006, .03], [0, .03]], { axis: 'z', n: 8, m: 'metal' })); k.at(0, .035, .062, () => brick(k, .06, .014, .006, { m: 'metal' })) })
    k.one(() => { for (const y of [1.33, 1.02]) k.at(s * .745, y, .805, () => k.rod(.011, .07, { axis: 'y', n: 6 })) })
    // the seat: a box, a thick cushion, a back with round shoulders
    k.at(s * .36, .87, .2, () => box(k, .5, .14, .44, { m: 'main', b: .01 })); k.at(s * .36, 1.02, .22, () => k.at(0, -.075, 0, () => k.loft([{ y: 0, p: A.oblong(.52, .48, .04) }, { y: .11, p: A.oblong(.53, .49, .05) }, { y: .15, p: A.oblong(.46, .42, .05) }], { m: 'panel', soft: true }))); k.at(s * .36, 1.0, -.035, () => put(k, [0, .27, 0], [0, .1, 1], () => k.loft([{ y: -.05, p: A.oblong(.5, .58, .1) }, { y: .035, p: A.oblong(.52, .6, .11) }, { y: .065, p: A.oblong(.44, .52, .09) }], { m: 'panel', soft: true })))
    // what is left of the corner of the cab, with the holes of the lock
    k.at(s * .915, 1.145, .09, () => { box(k, .1, .655, .2, { b: .016 }); k.at(0, .33, 0, () => brick(k, .09, .012, .18)); k.one(() => { for (const y of [.18, -.02]) { k.at(0, y, .1015, () => brick(k, .045, .05, .004, { m: 'metal' })); k.at(0, y, .104, () => brick(k, .022, .026, .003, { m: 'ink' })) } }) }); panel(k, both([[.965, 1.4, -.01], [.965, .82, -.01], [.965, .82, -.15], [.965, 1.2, -.15]], s), { out: [s, 0, 0], th: .012 })
    k.at(s * .915, 1.49, .2, () => brick(k, .075, .05, .02, { m: 'main' })); k.at(s * .93, 1.49, .245, () => brick(k, .065, .035, .07, { m: 'frame' }))
  }
  // petrol filler on the right post
  put(k, [-.967, 1.03, .05], [-1, .15, 0], () => { k.lathe([[.045, 0], [.045, .008], [.034, .012], [.034, .05], [.043, .052], [.043, .074], [.036, .08], [0, .082]], { n: 14, hi: [4, 6] }); k.at(0, .083, 0, () => brick(k, .06, .012, .012)) })
  // floor, driver's wheel and levers
  panel(k, [[-.66, .8, .99], [.66, .8, .99], [.66, .8, -.15], [-.66, .8, -.15]], { out: [0, 1, 0], m: 'frame', th: .02 }); panel(k, [[-.54, 1.3, 1.0], [.54, 1.3, 1.0], [.59, .8, .99], [-.59, .8, .99]], { out: [0, 0, -1], m: 'frame', th: .01 }); panel(k, [[-.9, 1.1, -.14], [.9, 1.1, -.14], [.9, .8, -.14], [-.9, .8, -.14]], { out: [0, 0, 1], th: .012 })
  k.at(-.36, 1.475, .6, () => steeringWheel(k, .205, { tilt: .9, column: .62, m: 'frame' })); k.at(0, .8, .6, () => { k.lathe([[.06, 0], [.05, .03], [.014, .05], [.009, .36], [0, .36]], { n: 8, m: 'frame' }); k.at(0, .38, 0, () => k.lathe([[0, -.02], [.02, 0], [0, .02]], { n: 8, m: 'ink' })) }); pipe(k, [[-.1, .8, .6], [-.1, 1.05, .52], [-.1, 1.09, .5]], .011, 'metal', 5); k.one(() => { for (const x of [-.48, -.36, -.24]) k.at(x, .88, .86, () => brick(k, .06, .09, .014, { m: 'metal' }), [-.5, 0, 0]) })
}
/** The steel body made for the group: a raised frame round sunken walls, a cut-out for the wheel, a plank on top of each side, a tailgate with two half round steps. Returns the numbers of its plates. */
export function bed1533(k) {
  const F = -.165, R = -2.72, B = .835, T = 1.48, id = {}, X = .955, O = .98
  for (const s of [1, -1]) {
    const pz = L => L.map(([z, y]) => [s * X, y, z]), strip = L => panel(k, L.map(([z, y]) => [s * O, y, z]), { out: [s, 0, 0], th: .025 })
    id['wall' + s] = panel(k, pz([[F, B], [-1.07, B], [-1.23, 1.075], [-2.01, 1.075], [-2.2, B], [R, B], [R, T], [F, T]]), { out: [s, 0, 0], inner: 'frame', th: .012 })
    strip([[F, T], [R, T], [R, T - .055], [F, T - .055]]); strip([[F, T - .055], [F - .075, T - .055], [F - .075, B], [F, B]]); strip([[R, T - .055], [R + .07, T - .055], [R + .07, B], [R, B]])
    strip([[F - .075, .91], [-.965, .91], [-.965, 1.135], [-2.28, 1.135], [-2.28, .905], [R + .07, .905], [R + .07, B], [-2.2, B], [-2.01, 1.075], [-1.23, 1.075], [-1.07, B], [F - .075, B]])
    // the sheet of the wheel arch, seen from below
    bent(k, [[-1.07, B], [-1.23, 1.09], [-2.01, 1.09], [-2.2, B]], s > 0 ? .56 : -X, s > 0 ? X : -.56, .012, { inner: 'frame' }); panel(k, [[-1.07, B], [-1.23, 1.09], [-2.01, 1.09], [-2.2, B]].map(([z, y]) => [s * .56, y, z]), { out: [-s, 0, 0], inner: 'frame', th: .01 })
    // plank on top with its bolts, pegs for the ropes, a round post at the back corner
    k.at(s * .958, 1.575, (F + R) / 2, () => box(k, .034, .172, F - R, { b: .006 })); rivets(k, [s * .975, 1.6, F - .07], [s * .975, 1.6, R + .07], 6, [s, 0, 0], .013); k.one(() => { for (const z of [-.9, -1.75, -2.5]) k.at(s * .982, 1.54, z, () => brick(k, .012, .16, .05)) }); k.at(s * .925, 1.66, R + .05, () => k.lathe([[.019, -.8], [.019, .17], [.015, .18], [0, .18]], { n: 8 })); k.at(s * .925, 1.66, -.42, () => k.lathe([[.013, -.1], [.013, .06], [0, .065]], { n: 7 }))
    // two sand channels, one inside the other, held by straps
    for (const [dx, z] of [[.022, -1.5], [.04, -1.57]]) k.at(s * (X + dx), 1.277, z, () => k.at(0, 0, 0, () => { if (dx > .03) sandMat(k, 1.86, .285); else { brick(k, .285, .008, 1.86); for (const q of [1, -1]) k.at(q * .1425, .018, 0, () => brick(k, .009, .036, 1.86)) } }, [0, 0, -s * PI / 2]))
    k.one(() => { for (const z of [-1.03, -1.62, -2.3]) k.at(s * 1.022, 1.285, z, () => brick(k, .01, .32, .04)) })
    // hooks and bolts of the frame, the locker below the floor
    k.one(() => { for (const [z, y] of [[-.2, 1.18], [-1.02, .98], [-2.25, .98], [-2.69, 1.18]]) k.at(s * (O + .008), y, z, () => brick(k, .016, .05, .03)) })
    k.at(s * .78, 0, 0, () => { k.at(0, .689, -.54, () => box(k, .38, .25, .72, { b: .008 })); k.at(0, .53, -.54, () => box(k, .375, .055, .715, { b: .005 })); k.at(s * .195, .735, -.5, () => { brick(k, .008, .016, .08); k.at(s * .008, -.03, -.02, () => brick(k, .012, .075, .012, { m: 'metal' }), [.5, 0, 0]) }) })
    // mud flap behind the wheel
    k.at(s * .78, .655, -2.3, () => brick(k, .4, .38, .012)); k.at(s * .78, .8, -2.285, () => brick(k, .42, .05, .03))
  }
  // floor, front wall with a rail on top and a bead
  panel(k, [[-X, .865, F], [X, .865, F], [X, .865, -1.06], [.56, .865, -1.06], [.56, .865, -2.21], [X, .865, -2.21], [X, .865, R], [-X, .865, R], [-X, .865, -2.21], [-.56, .865, -2.21], [-.56, .865, -1.06], [-X, .865, -1.06]], { out: [0, 1, 0], m: 'trim', th: .03, inner: 'frame' }); k.one(() => { for (let i = 2; i < 8; i++) seam(k, [lerp(-X, X, i / 9), .867, F - .02], [lerp(-X, X, i / 9), .867, R + .02], [0, 1, 0], .008) })
  id.front = panel(k, [[-X, B, F], [X, B, F], [X, 1.63, F], [-X, 1.63, F]], { out: [0, 0, 1], th: .02 }); k.at(0, 1.645, F - .02, () => box(k, 1.94, .035, .07, { b: .006 })); for (const y of [1.13, 1.48]) k.at(0, y, F + .004, () => brick(k, 1.9, .018, .012)); k.at(.02, 1.3, F + .004, () => brick(k, .014, .34, .012))
  // tailgate
  const W = .925, Z = R - .035, Y0 = .88, Y1 = 1.505; id.gate = panel(k, [[-W, Y0, Z], [W, Y0, Z], [W, Y1, Z], [-W, Y1, Z]], { out: [0, 0, -1], th: .014, inner: 'frame' }); k.at(0, Y1 - .012, Z - .006, () => box(k, 1.9, .046, .05, { b: .008 })); k.at(0, Y0 - .006, Z - .012, () => box(k, 1.88, .03, .06, { b: .006 }))
  k.one(() => { for (const x of [.915, .437, 0, -.41, -.8, -.915]) k.at(x, (Y0 + Y1) / 2 - .01, Z - .012, () => brick(k, .018, .58, .024)) }); for (const x of [.62, -.02, -.66]) k.at(x - .2, Y0 - .012, Z - .035, () => k.rod(.014, .4, { axis: 'x', n: 7 }))
  const on = { on: id.gate.id }, back = (x, y, fn) => put(k, [x, y, Z], [0, 0, -1], fn)
  for (const x of [.6, -.6]) back(x, 1.19, () => { painted(k, id.gate.id, () => flatShape(k, Array.from({ length: 11 }, (_, i) => [-Math.cos(i / 10 * PI) * .115, -Math.sin(i / 10 * PI) * .105]), 'ink', .004)); k.at(0, .008, .006, () => brick(k, .25, .014, .016)) })
  back(.222, 1.1, () => { k.at(0, .005, 0, () => brick(k, .24, .01, .3)); k.at(0, .012, .02, () => brick(k, .07, .01, .16)); k.one(() => { for (const q of [-.1, .1]) k.at(q, .014, .09, () => brick(k, .018, .018, .05)) }) })
  back(-.205, 1.33, () => letters(k, 'L4618', .07, { m: 'ink', ...on })); back(-.56, 1.33, () => letters(k, '873', .07, { m: 'ink', ...on })); back(-.205, 1.13, () => signT(k, '10', .2, id.gate.id)); back(-.72, .975, () => painted(k, id.gate.id, () => k.one(() => { for (const q of [-.032, .032]) flatShape(k, disc(.022, q, 0, 10), 'ink', .005) })))
  for (const s of [1, -1]) { chain(k, [[s * .95, 1.47, Z - .02], [s * .985, 1.3, Z - .03], [s * .985, 1.12, Z - .02], [s * .955, 1.0, Z - .01]], { m: 'metal', r: .02 }); k.at(s * .955, 1.47, Z + .01, () => brick(k, .06, .05, .06)); k.at(s * .6, .78, R + .06, () => { brick(k, .08, .1, .04, { m: 'frame' }); k.at(0, 0, -.03, () => k.lathe([[0, -.012], [.03, -.01], [.03, .01]], { axis: 'z', m: 'panel', n: 10 })) }) }
  return id
}
/** The black square of a New Zealand patrol: a white T above the number of the truck. */
export const signT = (k, n, a = .2, on) => painted(k, on, () => k.one(() => { flatShape(k, [[-a / 2, -a * .56], [a / 2, -a * .56], [a / 2, a * .56], [-a / 2, a * .56]], 'ink', .004); k.at(0, 0, a * .29, () => letters(k, 'T', a * .38, { m: 'accent', w: .62 })); k.at(0, 0, -a * .2, () => letters(k, n, a * .46, { m: 'accent', w: .5 })) }))
/** An open box on the running board with three tins for water, a flat bar holds them. text: what is painted on them. */
export function tinBox(k, s, text = 'T10') {
  k.at(s * .875, .478, .152, () => {
    k.at(s * .118, .078, 0, () => brick(k, .014, .155, .45)); k.at(0, .01, 0, () => brick(k, .25, .014, .45)); for (const z of [-.225, .225]) k.at(0, 0, z, () => put(k, [0, 0, 0], [0, 0, 1], () => k.plate([[-.125, 0], [.125, 0], [.125, .155], [.06, .355], [-.06, .355], [-.125, .155]], .014, { b: .003 }), [0, 1, 0]))
    for (const i of [-1, 0, 1]) k.at(0, .018, i * .148, () => { k.at(0, .135, 0, () => box(k, .215, .262, .138, { b: .008 })); const d = k.piece; k.at(0, .268, 0, () => { brick(k, .2, .01, .125); k.at(0, .012, 0, () => brick(k, .1, .02, .012, { m: 'metal' })) }); put(k, [s * .108, .2, 0], [s, 0, 0], () => letters(k, text, .05, { m: 'ink', on: d })) })
    k.at(0, .358, 0, () => brick(k, .034, .012, .48)); k.one(() => { for (const i of [-1, 0, 1]) k.at(.022, .325, i * .148, () => brick(k, .006, .075, .026)) })
  })
}
/** The can that catches the steam of the radiator: a tin drum with two beads on a bracket, and the hose from the filler. */
export function condenser(k) {
  k.at(-.775, .925, .955, () => { k.lathe([[0, 0], [.084, 0], [.088, .008], [.088, .06], [.092, .066], [.088, .072], [.088, .28], [.092, .286], [.088, .292], [.088, .34], [.08, .352], [.02, .36], [0, .36]], { n: 18, hi: [3, 7] }); k.at(.0, .36, .0, () => k.lathe([[.017, 0], [.017, .02], [.012, .024], [.012, .034], [0, .034]], { n: 8, m: 'metal' })) })
  k.one(() => { for (const y of [.99, 1.21]) k.at(-.72, y, .9, () => brick(k, .1, .025, .008)) }); pipe(k, [[-.775, 1.31, .955], [-.77, 1.335, 1.0], [-.745, 1.32, 1.05], [-.71, 1.2, 1.1], [-.685, 1.08, 1.17], [-.66, 1.055, 1.24], [-.6, 1.075, 1.27], [-.545, 1.1, 1.29]], .0125, 'glass', 6)
}
/** A roll of bedding on the front mudguard, with two steel clips and turns of rope. */
export const guardRoll = (k, s) => k.at(s * .715, 1.305, 1.6, () => { canvasRoll(k, .48, .115, { ropes: [.46, .5, .54, .58] }); k.one(() => { for (const z of [-.11, .13]) { k.lathe([[.112, z - .013], [.122, z - .013], [.122, z + .013], [.112, z + .013]], { axis: 'z', n: 12, m: 'main' }); k.at(s * .112, -.1, z, () => brick(k, .006, .19, .028)) } }) })
/** Canvas that hangs in folds: pts are its top edge, h how far it hangs, waves how many folds. */
export function drape(k, a, b, h, { waves = 4, deep = .03, m = 'trim', gather = .8 } = {}) {
  const n = waves * 4, d = sub(b, a), o = unit(cross(d, [0, 1, 0])), c = mix(a, b, .5); sheet(k, [0, .35, .7, 1].map(t => Array.from({ length: n + 1 }, (_, i) => { const p = mix(a, b, i / n), q = mix(p, c, (1 - gather) * Math.sin(t * PI * .5)), w = Math.sin(i / n * waves * PI * 2 + t) * deep * (.5 + t * .5); return [q[0] + o[0] * w, q[1] - h * t - (i % 4 === 1 && t === 1 ? .03 : 0), q[2] + o[2] * w] })), o, { m, inner: m, th: .006 })
}
/** What the patrol carries in the bed: tins of petrol in rows, cases, bedding, a spare wheel, a net. */
export function load1533(k) {
  const at = (x, y, z, fn, r = 0) => k.at(x, y, z, fn, [0, r, 0])
  // petrol: cartons with two tins each, in two layers at the front wall
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) at(-.76 + i * .3, .88 + j * .36, -.38, () => { k.at(0, .175, 0, () => box(k, .285, .345, .32, { m: 'trim', b: .006 })); if (j) k.at(0, .352, 0, () => brick(k, .03, .004, .31, { m: 'glass' })) })
  at(-.66, .88, -.8, () => crate(k, .52, .36, .42)); at(-.66, 1.24, -.85, () => crate(k, .46, .28, .5, { m: 'main' })); at(-.1, .88, -.9, () => { k.at(0, .28, 0, () => k.lathe([[0, -.28], [.2, -.28], [.205, -.1], [.213, -.09], [.205, -.08], [.205, .08], [.213, .09], [.205, .1], [.205, .28], [.19, .28], [.188, .265], [0, .265]], { m: 'panel', n: 16 })); k.at(.1, .55, .05, () => k.lathe([[.03, -.01], [.03, .015], [0, .018]], { m: 'metal', n: 8 })) })
  at(.5, .88, -.82, () => crate(k, .6, .42, .42)); at(.55, 1.3, -.82, () => crate(k, .48, .22, .36, { m: 'panel' })); for (const x of [.64, .87]) at(x, 1.1, -1.3, () => flimsy(k, { w: .2, l: .3, h: .3 }))
  // spare wheel, flat on the bedding behind
  for (const x of [-.27, .27]) at(x, .88, -1.66, () => crate(k, .5, .34, .8)); for (const z of [-1.35, -1.7]) at(-.75, 1.1, z, () => crate(k, .34, .22, .3)); at(-.26, 1.36, -1.86, () => put(k, [0, .1, 0], [-.1, 1, .08], () => k.at(0, 0, 0, () => wheel1533(k, .46 * M, .26 * M), [0, 0, PI / 2], 1 / M)))
  at(.44, 1.35, -1.9, () => canvasRoll(k, 1.0, .13, { ropes: [.15, .5, .85] })); at(.74, 1.25, -2.0, () => canvasRoll(k, .8, .11, { ropes: [.3, .7], m: 'glass' })); for (const x of [-.66, -.4, .4, .66]) at(x, .88, -2.5, () => flimsy(k, { w: .22, l: .22, h: .34 })); at(-.2, 1.66, -.44, () => k.at(0, 0, 0, () => canvasRoll(k, 1.2, .1, { ropes: [.2, .5, .8] }), [0, PI / 2, 0]))
}

// LRDG Chevrolet 1533X2, truck T 10, 1942: a bonneted lorry without cab, doors or windscreen, seven upright bars under a dark slot in its nose, a condenser can at its right cowl, sand channels in the walls of its steel bed, guns on posts at the left seat and above the front wall.
models['uk-truck-lrdg-chevrolet'] = {
  family: 'uk-lrdg-truck', real: true, paint: PINK,
  build(rig) {
    const at = v => v.map(x => x * M); chevroletGear(rig, wheel1533)
    rig.add('body', null, k => real(k, () => {
      const H = nose1533(k); bumperLRDG(k); cab1533(k); bed1533(k); condenser(k); load1533(k)
      for (const s of [1, -1]) {
        tinBox(k, s); guardRoll(k, s)
        // the name on a pale panel near the nose, the number behind it
        const Q = (u, z) => H.at(s * u, H.tz(s * u, z), .003), write = (text, h, u, z0, step) => [...text].forEach((c, i) => { const z = z0 - s * i * step, [p, n] = Q(u, z), [q] = Q(u, z - .03), w = unit(sub(p, q)); put(k, p, n, () => letters(k, c, h, { m: 'ink' }), cross(w, n).map(v => v * (cross(w, n)[1] < 0 ? -1 : 1))) })
        sheet(k, [2.13, 2.06, 1.97, 1.87].map(z => [.95, .88, .81, .74].map(u => Q(u, z)[0])), [s, .3, 0], { m: 'trim', inner: '' }); write('TUTIRA', .048, .845, s > 0 ? 2.105 : 1.885, .042); write('L4618873', .07, .74, s > 0 ? 1.76 : 1.27, .07)
      }
      put(k, [-.72, .8, 2.3], [-.06, .12, 1], () => signT(k, '10', .17)); put(k, [0, .645, 2.456], [0, 0, 1], () => letters(k, 'L4618873', .062, { m: 'ink', w: .46 }))
      // rifles beside both seats, the canvas of the doors tied back
      for (const s of [1, -1]) k.at(s * .93, .815, .33, () => k.at(0, 0, 0, () => smle(k), [s < 0 ? -.13 : -.03, 0, 0])); drape(k, [-.84, 1.36, .25], [-.95, 1.3, .3], .5, { waves: 3, gather: .7 }); drape(k, [-.755, 1.34, .84], [-.76, 1.34, .7], .72, { waves: 2, gather: .55, deep: .022 }); drape(k, [.76, 1.34, .7], [.755, 1.34, .84], .6, { waves: 2, gather: .6, deep: .022 })
      // the compass on the cowl, beside the gunner's post: a plate on three feet, a drum in two parts, a label on its right
      k.at(.24, 1.438, .845, () => {
        k.one(() => { for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; k.at(Math.sin(a) * .058, 0, Math.cos(a) * .058, () => brick(k, .024, .024, .024, { m: 'metal' })) } })
        k.lathe([[.076, .01], [.076, .018], [.064, .02], [.064, .074], [.058, .078], [.058, .086], [.068, .09], [.068, .122], [.06, .13], [0, .13]], { n: 20, m: 'frame', hi: [1, 7] }); k.at(0, .131, 0, () => k.lathe([[.05, 0], [0, .001]], { n: 18, m: 'glass' }))
        put(k, [-.0655, .047, 0], [-1, 0, 0], () => { brick(k, .046, .003, .036, { m: 'accent' }); k.at(0, .002, 0, () => brick(k, .036, .003, .026, { m: 'ink' })) })
      })
      // posts of the two guns
      k.at(.55, 1.44, .9, () => { k.lathe([[.05, 0], [.05, .012], [.024, .02], [.022, .3], [.03, .31], [.03, .35], [0, .35]], { n: 10 }) }); k.at(0, 1.66, -.3, () => { k.lathe([[.021, -.5], [.021, .15], [.013, .155], [.013, .28], [0, .28]], { n: 9 }); k.at(0, -.1, .09, () => brick(k, .08, .05, .1)) })
      chain(k, [[-.47, .78, 2.49], [-.3, .735, 2.5], [-.05, .715, 2.505], [.2, .73, 2.5], [.46, .78, 2.49]], { r: .026, t: .007 })
    }))
    const front = rig.node(null, at([.55, 1.845, .9]), [0, .12, 0]), rear = rig.node(null, at([0, 2.0, -.3]))
    const gun = (fn, y) => k => { let r; k.at(0, y * M, 0, () => k.moving('recoil', [0, 0, 0], () => real(k, () => { r = fn(k) }))); return { mouth: r.mouth.map(([x, b, z]) => at([x, b + y, z])) } }
    rig.main = rig.add('main', rear, gun(k => { for (const s of [1, -1]) k.at(s * .03, -.03, .02, () => brick(k, .008, .08, .05, { m: 'metal' })); return lewis(k) }, 0)); rig.add('secondary', front, gun(k => { k.at(0, -.06, -.02, () => box(k, .07, .05, .09, { m: 'frame', b: .005 })); return airBrowning(k) }, 0))
  },
}

// ================================================================ the model WB of 1940-41
/** Its wheel: a wide pale rim, a deep smooth dish, six studs around the cap of the hub. */
export const wheelWB = (k, r, w) => real(k, () => {
  r /= M; w /= M; const h = w / 2, lx = (p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }); tire(k, r, w, { tread: 'block', rim: .5, n: 20 }); lx([[0, -h * .5], [.12, -h * .5], [.23, -h * .74]], { m: 'frame', n: 16 })
  lx([[.232, h * .7], [.24, h * .9], [.229, h * .97], [.214, h * .86], [.204, h * .5], [.19, h * .12], [.16, -h * .02], [.095, h * .02], [.075, h * .1], [0, h * .1]], { hi: [1, 2] }); lx([[.058, h * .08], [.056, h * .32], [.044, h * .4], [.03, h * .42], [.026, h * .52], [0, h * .54]], { n: 14, hi: [1] })
  k.one(() => { for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * PI * 2; k.at(h * .02, Math.cos(a) * .104, Math.sin(a) * .104, () => lx([[.014, 0], [.014, .018], [0, .022]], { n: 5, m: 'metal' })) } })
})
const WG = { crown: [[2.15, .6], [2.235, .7], [2.265, .82], [2.21, .94], [2.07, 1.03], [1.9, 1.068], [1.72, 1.07], [1.54, 1.035], [1.38, .96], [1.26, .85], [1.19, .72], [1.16, .6], [1.15, .5]], lip: [[2.11, .6], [2.13, .67], [2.13, .735], [2.08, .81], [1.99, .875], [1.87, .93], [1.73, .948], [1.59, .915], [1.48, .83], [1.41, .73], [1.37, .63], [1.35, .55], [1.34, .5]], in: [.24, .225, .22, .22, .24, .28, .33, .38, .43, .49, .54, .57, .6], out: [.76, .84, .9, .93, .945, .95, .95, .95, .95, .95, .95, .95, .95] }
const WR = { crown: [[-1.13, .5], [-1.16, .68], [-1.24, .86], [-1.36, 1.0], [-1.52, 1.09], [-1.69, 1.115], [-1.86, 1.085], [-2.03, 1.0], [-2.19, .88], [-2.33, .75], [-2.45, .61], [-2.53, .49]], lip: [[-1.29, .5], [-1.3, .63], [-1.34, .76], [-1.42, .875], [-1.54, .95], [-1.69, .972], [-1.84, .95], [-1.97, .885], [-2.09, .79], [-2.2, .68], [-2.3, .57], [-2.37, .49]] }
/** Nose, bonnet, mudguards and running boards of the WB. Returns the bonnet. */
export function noseWB(k) {
  const H = bonnet(k, [[.72, .535, 1.215, 1.41], [1.0, .505, 1.2, 1.408], [1.38, .438, 1.175, 1.382], [1.7, .362, 1.155, 1.335], [2.0, .268, 1.138, 1.283]], { w: .2, zs: 2.12, zc: 2.27, y: 1.135, p: 1.5 }, { e: .8 }), TZ = (s, z) => H.P(s, H.tz(s, z))
  H.dark(Array.from({ length: 20 }, (_, i) => [0, .24 + i * .091]), .004); H.dark(Array.from({ length: 21 }, (_, i) => [i / 10 - 1, H.tz(i / 10 - 1, 1.0)]), .0045)
  k.at(0, 1.268, 2.1, () => box(k, .03, .03, .26, { m: 'metal', b: .008 }), [.2, 0, 0])
  // the band below the bonnet, sixteen thin bars across with a strip in the middle, the chin
  const plan = (x, d = 0) => 2.12 + d + .142 * (1 - Math.min(1, Math.abs(x) / .2) ** 1.5), X = [-.2, -.15, -.08, 0, .08, .15, .2], row = (y, d) => X.map(x => [x, y, plan(x, d)])
  sheet(k, [row(1.134, .006), row(1.118, .016), row(1.084, .016), row(1.066, .006)], [0, 0, 1]); line(k, row(1.136, .006), .004, 'ink'); 
  const bar = [[-.0125, -.012], [-.0125, .004], [-.006, .012], [.006, .012], [.0125, .004], [.0125, -.012]]; k.one(() => { sheet(k, [row(1.07, -.02), row(.44, -.02)], [0, 0, 1], { m: 'frame', inner: '' }); for (let i = 0; i < 16; i++) { const y = 1.045 - i * .0385; skin(k, X.map(x => bar.map(([a, b]) => [x, y + a, plan(x) + b])), { soft: true }) } })
  k.at(0, .756, plan(0) + .008, () => box(k, .024, .625, .022, { b: .006 })); for (const s of [1, -1]) k.at(s * .203, .786, 2.116, () => box(k, .02, .7, .036, { b: .005 })); sheet(k, [row(.446, .012), row(.415, .008), row(.39, -.03), row(.38, -.11)], [0, 0, 1])
  for (const s of [1, -1]) {
    // the sheet beside the bars that turns back into the side below the bonnet, its long slot and the bead under it
    const L = [[2.118, .2, 1.13, .2, .42], [2.06, .237, 1.131, .24, .5], [1.97, .284, 1.134, .29, .62], [1.85, 0, 0, .345, .75], [1.7, 0, 0, .4, .8], [1.45, 0, 0, .47, .8], [1.2, 0, 0, .53, .7], [.98, 0, 0, .59, .58], [.72, 0, 0, .628, .5]].map(([z, x, y, a, b]) => { const t = x ? [x, y, z] : TZ(1, z); return [t, [a, b, z]] }), at = (z, y, h = 0) => { let i = 0; while (i < L.length - 2 && z < L[i + 1][0][2]) i++; const f = (L[i][0][2] - z) / (L[i][0][2] - L[i + 1][0][2]), a = mix(L[i][0], L[i + 1][0], f), b = mix(L[i][1], L[i + 1][1], f), q = mix(a, b, (a[1] - y) / (a[1] - b[1])); return [s * (q[0] + h), y, z] }
    sheet(k, L.map(([a, b]) => [0, .3, .65, 1].map(f => { const p = mix(a, b, f); return [s * p[0], p[1], p[2]] })), [s, 0, .2]); const Z = [1.84, 1.7, 1.55, 1.4, 1.25], top = z => TZ(s, z)
    line(k, [2.09, 2.0, 1.85, 1.7, 1.55, 1.4, 1.25, 1.0, .74].map(z => { const p = top(z); return [p[0] + s * .006, p[1] - .004, z] }), .009, 'main', 5); line(k, [2.07, 2.0, 1.85, 1.7, 1.55, 1.4, 1.25, 1.0].map(z => { const p = top(z); return [p[0] + s * .002, p[1] - .019, z] }), .0045, 'ink')
    line(k, Z.map(z => at(z, top(z)[1] - .058, .001)), .012, 'ink'); line(k, Z.map(z => at(z, top(z)[1] - .078, .006)), .011, 'main', 5); line(k, [[1.845, 1.13], [1.845, 1.0], [1.84, .86]].map(([z, y]) => at(z, y, .001)), .004, 'ink'); line(k, [[1.0, 1.18], [1.0, 1.0], [1.0, .8]].map(([z, y]) => at(z, y, .001)), .004, 'ink'); pipe(k, [at(1.56, 1.02, 0), at(1.55, 1.01, .05), at(1.55, .92, .05), at(1.56, .91, 0)], .007, 'frame', 5)
    mudguard(k, s, { crown: WG.crown, lip: WG.lip, x: i => [WG.in[i], WG.out[i]], drop: i => [0, .03, .1, .2, .27, .28, .26, .22, .16, .1, .05, .02, 0][i], fall: [[0, 1], [.07, .6], [.16, .26], [.27, .06]], turn: [[.42, 0], [.64, .01], [.8, .09], [.91, .3], [.975, .66], [1, 1]] })
    // the lamp like a torpedo on its stalk, tied up in a cloth; the side lamp on the mudguard
    k.at(s * .352, 1.015, 0, () => { k.lathe([[0, 1.72], [.04, 1.77], [.075, 1.87], [.092, 1.98], [.095, 2.06]], { axis: 'z', n: 18, soft: true }); k.lathe([[.098, 1.985], [.112, 2.0], [.106, 2.02], [.116, 2.05], [.108, 2.085], [.07, 2.115], [.02, 2.125], [0, 2.122]], { axis: 'z', m: 'glass', n: 14, soft: true }); k.lathe([[.104, 1.996], [.114, 2.002], [.104, 2.012]], { axis: 'z', m: 'trim', n: 14 }); k.one(() => { for (const a of [.3, 1.35, 2.4]) { const c = Math.cos(a), d = Math.sin(a); line(k, [[.119, 2.05], [.111, 2.088], [.073, 2.118], [0, 2.13], [-.073, 2.118], [-.111, 2.088], [-.119, 2.05]].map(([q, z]) => [q * c, q * d, z]), .004, 'trim') } }); pipe(k, [[-s * .02, -.06, 1.93], [-s * .06, -.1, 1.91]], .018, 'main', 6) })
    k.at(s * .69, 1.082, 1.95, () => { k.lathe([[0, -.09], [.02, -.05], [.029, .01], [.031, .05], [.026, .056]], { axis: 'z', n: 10 }); k.lathe([[.026, .054], [0, .062]], { axis: 'z', m: 'glass', n: 10 }); k.at(0, -.035, -.01, () => brick(k, .022, .05, .05)) })
    // ribbed running board, the sill between it and the cab, the mudguard of the rear wheel
    k.at(s * .785, .485, -.015, () => { box(k, .33, .03, 2.34, { b: .006 }); k.one(() => { for (let i = 0; i < 8; i++) k.at(-.133 + i * .038, .018, 0, () => brick(k, .015, .006, 2.28, { low: false })) }) }); panel(k, both([[.64, .84, 1.02], [.64, .84, -.36], [.64, .48, -.36], [.64, .48, 1.16], [.64, .6, 1.16]], s), { out: [s, 0, 0], th: .012 })
    mudguard(k, s, { crown: WR.crown, lip: WR.lip, x: () => [.6, .955], drop: () => 0, turn: [[.3, 0], [.6, .0], [.8, .06], [.92, .27], [.98, .63], [1, 1]] })
    // dumb iron, front spring hanger and the iron rack for a can at the side of the cowl
    k.at(s * .4, .5, 1.98, () => brick(k, .05, .09, .28, { m: 'frame' })); k.at(s * .4 - .045, .47, 2.08, () => k.rod(.03, .09, { axis: 'x', m: 'frame', n: 9 }))
    const a = at(1.2, 1.03, .012), b = at(.8, 1.0, .012), o = s * .15; beam(k, a, b, .006, .032, { b: 0 }); beam(k, [a[0], a[1], a[2]], [a[0] + o, a[1] - .015, a[2] - .04], .03, .006, { b: 0 }); beam(k, [b[0], b[1], b[2]], [b[0] + o, b[1] + .015, b[2] + .03], .03, .006, { b: 0 }); beam(k, [a[0] + o, a[1] - .015, a[2] - .04], [b[0] + o, b[1] + .015, b[2] + .03], .006, .032, { b: 0 }); for (const f of [.25, .75]) { const p = mix(a, b, f); pipe(k, [[p[0], p[1], p[2]], [p[0] + s * .015, p[1] - .19, p[2]], [p[0] + o * .5, p[1] - .22, p[2]], [p[0] + o * .95, p[1] - .19, p[2]], [p[0] + o * .98, p[1], p[2]]], .007, 'main', 5) }
  }
  k.at(0, .43, 2.02, () => brick(k, .84, .06, .05, { m: 'frame' })); k.at(0, .8, 2.02, () => brick(k, .42, .6, .06, { m: 'frame' }))
  return H
}
/** The open cab of the WB: two posts of the windscreen, instruments, wheel on the left, two seats, the boxes that are left of its rear corners. */
export function cabWB(k) {
  const E = [-1, -.9, -.75, -.5, -.25, 0, .25, .5, .75, .9, 1].map(a => { const q = a * PI / 2; return [Math.sign(a) * .535 * Math.abs(Math.sin(q)) ** .8, 1.215 + .195 * Math.cos(q) ** .8, .715] }); line(k, E, .013, 'main', 6)
  k.at(0, 1.285, .72, () => { k.plate([[-.5, -.1], [.5, -.1], [.49, -.02], [.36, .07], [.18, .115], [-.18, .115], [-.36, .07], [-.49, -.02]], .016, { b: 0 }) }, [-PI / 2, 0, PI]); k.at(.36, 1.285, .705, () => k.one(() => { for (const x of [-.075, .075]) k.at(x, 0, 0, () => { k.lathe([[0, -.012], [.05, -.012], [.055, 0]], { axis: 'z', m: 'metal', n: 14 }); k.lathe([[0, -.014], [.042, -.014]], { axis: 'z', m: 'ink', n: 14 }) }) })); k.at(-.28, 1.26, .708, () => brick(k, .3, .09, .01, { m: 'frame' }))
  // sun compass on the cowl: a round plate with a pin
  k.at(.12, 1.425, .78, () => { k.lathe([[.014, -.03], [.014, .01], [.055, .012], [.055, .02], [0, .021]], { n: 14, m: 'metal' }); k.lathe([[0, .0215], [.046, .0215]].reverse(), { n: 14, m: 'accent' }); k.at(0, .018, 0, () => k.rod(.003, .06, { axis: 'y', n: 4, m: 'frame' })) })
  panel(k, [[-.6, .8, .97], [.6, .8, .97], [.63, .8, .7], [.63, .8, -.34], [-.63, .8, -.34], [-.63, .8, .7]], { out: [0, 1, 0], m: 'frame', th: .02 }); panel(k, [[-.46, 1.22, .99], [.46, 1.22, .99], [.53, .8, .98], [-.53, .8, .98]], { out: [0, 0, -1], m: 'frame', th: .01 })
  for (const s of [1, -1]) {
    // the post leans back a little and is open at its top; a clamp for a gun
    k.at(s * .505, 1.3, .84, () => { k.loft([{ y: -.06, p: A.oblong(.1, .14, .02) }, { y: .0, p: A.oblong(.06, .09, .015) }, { y: .26, p: A.oblong(.05, .07, .012) }], { m: 'main' }); k.at(0, .2, 0, () => brick(k, .066, .03, .086, { m: 'metal' })) }, [-.14, 0, 0])
    k.at(s * .34, .87, .18, () => box(k, .5, .14, .46, { m: 'main', b: .01 })); k.at(s * .34, .945, .2, () => k.loft([{ y: 0, p: A.oblong(.52, .48, .04) }, { y: .11, p: A.oblong(.53, .49, .05) }, { y: .15, p: A.oblong(.46, .42, .05) }], { m: 'frame', soft: true })); k.at(s * .34, 1.0, -.1, () => put(k, [0, .25, 0], [0, .1, 1], () => k.loft([{ y: -.05, p: A.oblong(.5, .5, .1) }, { y: .035, p: A.oblong(.52, .52, .11) }, { y: .065, p: A.oblong(.44, .44, .09) }], { m: 'frame', soft: true })))
    k.at(s * .8, .865, -.24, () => { box(k, .17, .72, .17, { b: .014 }); k.at(0, .362, 0, () => brick(k, .15, .012, .15)); k.at(s * .03, 0, .088, () => brick(k, .05, .6, .012)); k.at(s * .03, .05, .096, () => brick(k, .03, .06, .006, { m: 'metal' })) })
  }
  k.at(.38, 1.43, .5, () => steeringWheel(k, .205, { tilt: .9, column: .6, m: 'frame' })); k.at(0, .8, .6, () => { k.lathe([[.06, 0], [.05, .03], [.014, .05], [.009, .34], [0, .34]], { n: 8, m: 'frame' }); k.at(0, .36, 0, () => k.lathe([[0, -.02], [.02, 0], [0, .02]], { n: 8, m: 'ink' })) }, [-.15, 0, 0]); k.one(() => { for (const x of [.5, .38, .26]) k.at(x, .88, .88, () => brick(k, .06, .09, .014, { m: 'metal' }), [-.5, 0, 0]) })
}
/** The bed of the WB: low boarded sides with posts and a steel rail, a high front wall, a riveted tailgate on four straps, pipe steps below its corners. Returns the numbers of its plates. */
export function bedWB(k) {
  const F = -.35, R = -2.84, B = .845, T = 1.215, X = .87, id = {}, C = WR.crown.filter(([, y]) => y > B)
  for (const s of [1, -1]) {
    id['side' + s] = panel(k, [[F, B], [-1.225, B], ...C.map(([z, y]) => [z, y + .004]), [-2.235, B], [R, B], [R, T], [F, T]].map(([z, y]) => [s * X, y, z]), { out: [s, 0, 0], th: .022, inner: 'trim' }); panel(k, [[-1.225, B], ...C, [-2.235, B]].map(([z, y]) => [s * .6, y, z]), { out: [-s, 0, 0], th: .012, inner: 'frame' })
    k.at(s * .905, 1.285, (F + R) / 2, () => { box(k, .05, .04, F - R + .06, { b: .006 }); k.at(s * .008, -.058, 0, () => brick(k, .014, .034, F - R + .04)) }); for (const z of [-.39, -.82, -1.3, -2.12, -2.45, -2.8]) { const y0 = C.reduce((m, [q, y]) => (Math.abs(q - z) < .09 ? Math.max(m, y) : m), B); k.at(s * .888, (1.262 + y0) / 2, z, () => box(k, .034, 1.262 - y0, .06, { b: .005 })); rivets(k, [s * .906, y0 + .05, z], [s * .906, 1.16, z], 2, [s, 0, 0], .009) }
    k.at(s * .885, B + .012, (F - 1.2) / 2, () => brick(k, .03, .05, .84)); k.at(s * .885, B + .012, (R - 2.25) / 2, () => brick(k, .03, .05, .58))
    // chain of the tailgate, the hook above the wheel with a spare length of chain, steps of bent pipe below the corner
    chain(k, [[s * .94, 1.22, R - .035], [s * .955, 1.1, R - .045], [s * .945, .97, R - .05]], { m: 'metal', r: .022 }); pipe(k, [[s * .9, 1.245, -2.16], [s * .97, 1.25, -2.16], [s * .985, 1.225, -2.16]], .008, 'metal', 5); chain(k, [[s * .975, 1.225, -2.16], [s * .972, 1.0, -2.165]], { m: 'metal', r: .021 }); k.at(s * .972, .945, -2.165, () => k.lathe([[.026, 0], [.033, -.007], [.04, 0], [.033, .007], [.026, 0]], { axis: 'x', n: 12, m: 'metal' }))
    pipe(k, [[s * .5, .8, R + .08], [s * .52, .6, R - .03], [s * .54, .56, R - .1], [s * .9, .56, R - .1], [s * .92, .6, R - .03], [s * .9, .82, R + .08]], .014, 'main', 6)
  }
  // floor of boards between the wheels, front wall
  panel(k, [[-X, .87, F], [X, .87, F], [X, .87, -1.225], [.6, .87, -1.225], [.6, .87, -2.235], [X, .87, -2.235], [X, .87, R], [-X, .87, R], [-X, .87, -2.235], [-.6, .87, -2.235], [-.6, .87, -1.225], [-X, .87, -1.225]], { out: [0, 1, 0], m: 'trim', th: .03, inner: 'frame' }); k.one(() => { for (let i = 1; i < 8; i++) seam(k, [-.6 + i * .15, .872, F - .02], [-.6 + i * .15, .872, R + .02], [0, 1, 0], .007) })
  id.front = panel(k, [[-X, B, F], [X, B, F], [X, 1.56, F], [-X, 1.56, F]], { out: [0, 0, 1], th: .03 }); k.at(0, 1.575, F - .015, () => box(k, 1.8, .035, .055, { b: .006 })); for (const d of [.004, -.036]) for (const y of [1.06, 1.27, 1.45]) seam(k, [-X, y, F + d - (d > 0 ? .012 : -.014)], [X, y, F + d - (d > 0 ? .012 : -.014)], [0, 0, Math.sign(d)], .008); for (const x of [-.84, -.3, .3, .84]) k.at(x, 1.2, F - .042, () => brick(k, .05, .7, .022))
  // tailgate: three riveted strips, the long straps of its hinges with a slot and a hook
  const W = .915, Z = R - .03, Y0 = .85, Y1 = 1.305; id.gate = panel(k, [[-W, Y0, Z], [W, Y0, Z], [W, Y1, Z], [-W, Y1, Z]], { out: [0, 0, -1], th: .012, inner: 'main' }); for (const [y, h] of [[1.283, .045], [1.125, .036], [.872, .04]]) { k.at(0, y, Z - .005, () => brick(k, 1.83, h, .01)); rivets(k, [-.88, y, Z - .01], [.88, y, Z - .01], 21, [0, 0, -1], .0085) } k.at(0, Y1, Z + .002, () => box(k, 1.84, .022, .034, { b: .005 }))
  for (const x of [.745, .29, -.29, -.745]) { const y1 = Math.abs(x) > .5 ? 1.2 : 1.262; k.at(x, 0, Z - .013, () => { for (const q of [-.032, .032]) k.at(q, (y1 - .03 + .8) / 2, 0, () => brick(k, .026, y1 - .03 - .8, .012)); put(k, [0, y1 - .03, 0], [0, 0, -1], () => k.plate(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [-Math.cos(a) * .045, Math.sin(a) * .045] }), .012, { b: .003 })); k.at(0, y1 - .09, -.012, () => k.loft([{ y: -.075, p: rect(.03, .006) }, { y: .06, p: rect(.016, .006) }], { m: 'metal' }), [.16, 0, 0]); k.at(0, .99, 0, () => brick(k, .05, .03, .014)); k.at(-.055, .8, .004, () => k.rod(.017, .11, { axis: 'x', n: 8 })) }) }
  for (const s of [1, -1]) { k.at(s * .925, 1.255, Z + .01, () => box(k, .05, .12, .06, { b: .006 })); rivets(k, [s * .925, 1.0, Z - .004], [s * .925, 1.2, Z - .021], 1, [0, 0, -1], .009); k.at(s * .48, .76, R + .02, () => { brick(k, .07, .09, .03, { m: 'frame' }); k.at(0, 0, -.02, () => k.lathe([[0, -.012], [.03, -.01], [.03, .01]], { axis: 'z', m: 'glow', n: 10 })) }) }
  k.at(0, .8, R + .02, () => brick(k, 1.7, .07, .05, { m: 'frame' })); k.at(0, .72, R - .02, () => { brick(k, .12, .1, .1, { m: 'frame' }); pipe(k, [[0, .02, -.05], [0, -.01, -.11], [0, -.05, -.1], [0, -.05, -.07]], .013, 'metal', 6) })
  return id
}
/** What lies on the gun truck: timber under the gun, bedding and cases along the right side, sand channels and tins on the left, cartons on the running boards, a tin with a tube for the steam of the radiator. */
export function loadWB(k) {
  const at = (x, y, z, fn, r = 0) => k.at(x, y, z, fn, [0, r, 0])
  at(0, .872, -1.45, () => { k.at(0, .15, 0, () => box(k, .62, .3, 1.0, { m: 'trim', b: .008 })); for (const z of [.503, -.503]) seam(k, [-.3, .16, z - Math.sign(z) * .006], [.3, .16, z - Math.sign(z) * .006], [0, 0, z], .008); for (const s of [1, -1]) seam(k, [s * .305, .16, -.48], [s * .305, .16, .48], [s, 0, 0], .008) })
  // right side: a long roll in a pale sheet with turns of rope, a case with an iron strap in the corner, a dark blanket thrown over another
  at(-.66, 1.25, -1.72, () => k.at(0, 0, 0, () => canvasRoll(k, 1.0, .16, { m: 'glass', ropes: [.12, .5, .88] }), [0, 0, 0], [1.1, .95, 1])); at(-.66, .872, -2.55, () => { crate(k, .38, .4, .5, { m: 'glass' }); k.at(0, .41, 0, () => brick(k, .05, .01, .52, { m: 'frame' })); k.at(0, .41, -.24, () => brick(k, .03, .03, .03, { m: 'metal' })) }); at(-.28, .872, -2.5, () => crate(k, .36, .34, .4))
  sheet(k, [-.34, -.3, -.2, -.05, .1, .2, .26].map((x, i) => [-.29, -.25, -.15, 0, .13, .22, .26].map((z, j) => { const e = Math.max(i === 0 || i === 6 ? 1 : 0, j === 0 || j === 6 ? 1 : 0), f = i === 1 || i === 5 || j === 1 || j === 5; return [-.27 + x, 1.3 - e * (.2 + .03 * Math.sin(i * 2 + j)) - (f && !e ? .02 : 0) + .014 * Math.sin(i * 1.7 + j * 2.1), -2.5 + z] })), [0, 1, 0], { m: 'metal', inner: '' })
  at(-.66, 1.1, -.72, () => crate(k, .4, .3, .5, { m: 'trim' })); at(-.66, .872, -.72, () => crate(k, .42, .22, .56)); at(-.3, .872, -.6, () => flimsy(k, { w: .22, l: .22, h: .3 }))
  // left side: tins, cases of shells, channels on edge against the wall, a net
  for (const z of [-.5, -.75]) at(.7, .872, z, () => flimsy(k, { w: .24, l: .22, h: .34 })); at(.42, .872, -.62, () => crate(k, .28, .3, .44)); at(.66, 1.12, -1.55, () => { crate(k, .36, .2, .5); k.at(.0, .2, -.55, () => crate(k, .34, .16, .46, { m: 'panel' })); k.at(0, .0, -.55, () => crate(k, .36, .2, .5)) }); at(.45, .872, -2.45, () => crate(k, .5, .22, .5)); at(.05, .872, -2.55, () => flimsy(k, { w: .24, l: .2, h: .3 }))
  for (const x of [.845, .8]) k.at(x, 1.2, -1.75, () => sandMat(k, 1.5, .285), [0, 0, PI / 2]); k.at(.5, 1.15, -2.45, () => canvasRoll(k, .62, .11, { m: 'metal', ropes: [.3, .7] }), [0, .25, 0])
  // running boards: two pairs of cartons, two wooden cases, the tin of the condenser with its pale tube; a round bag above
  for (const s of [1, -1]) {
    for (const z of [-.68, -.98]) for (const y of [.503, .71]) at(s * .78, y, z, () => { k.at(0, .1, 0, () => box(k, .27, .195, .27, { m: 'glass', b: .005 })); k.at(s * .137, .1, 0, () => brick(k, .003, .195, .03, { m: 'trim' })) }); at(s * .79, .503, -.38 + .27, () => { crate(k, .28, .3, .36); k.at(0, .31, 0, () => brick(k, .3, .02, .38, { m: 'trim' })) })
    put(k, [s * .955, 1.03, -.98], [s, .14, 0], () => { k.lathe([[0, 0], [.17, 0], [.185, .012], [.18, .03], [.1, .045], [0, .048]], { m: 'frame', n: 18, soft: true }); pipe(k, [[-.04, .02, .17], [-.03, .0, .23], [.03, .0, .23], [.04, .02, .17]], .006, 'glass', 4) })
  }
  at(-.79, .503, .56, () => { flimsy(k, { w: .22, l: .2, h: .3, m: 'main' }); k.at(-.113, .15, 0, () => k.one(() => { for (const z of [-.05, 0, .05]) k.at(0, 0, z, () => brick(k, .006, .24, .012)) })) }); pipe(k, [[-.74, .8, .56], [-.74, .85, .57], [-.74, .86, .62], [-.72, .85, .74], [-.68, .9, .86], [-.63, 1.0, .95]], .012, 'glass', 6)
  at(.79, .503, .5, () => flimsy(k, { w: .22, l: .2, h: .3, m: 'glass' }))
  for (const s of [1, -1]) k.at(s * .545, 1.148, 1.6, () => canvasRoll(k, .5, .095, { m: s > 0 ? 'metal' : 'trim', ropes: [.2, .5, .8] }), [0, -s * .16, 0])
}
/** The turning part of the Bofors 37 mm gun without wheels and trails: its riveted carriage, two cheeks, the shield in two halves with flaps, hand wheel and crank on the gunner's side. It looks to +Z, its trunnions are above 0. y: the height of the carriage. dark: runs fn with the paint of the shield. */
export function boforsMount(k, { y = 1.21, axis = 1.53, dark = (k, fn) => fn(k) } = {}) {
  k.at(0, y - .02, 0, () => k.lathe([[.2, -.03], [.2, .012], [.16, .02], [0, .02]], { n: 18, m: 'frame' })); k.at(0, y + .045, .02, () => { box(k, .5, .09, .42, { m: 'main', b: .01 }); for (const s of [1, -1]) { rivets(k, [s * .251, .025, -.17], [s * .251, .025, .17], 6, [s, 0, 0], .008); rivets(k, [s * .251, -.025, -.17], [s * .251, -.025, .17], 6, [s, 0, 0], .008) } rivets(k, [-.2, 0, -.211], [.2, 0, -.211], 8, [0, 0, -1], .008) })
  for (const s of [1, -1]) {
    panel(k, [[y + .09, -.13], [y + .09, .15], [axis - .03, .07], [axis + .05, .045], [axis + .05, -.04], [axis - .04, -.07]].map(([v, z]) => [s * .118, v, z]), { out: [s, 0, 0], th: .018 }); k.at(s * .12, axis, 0, () => { k.lathe([[.045, 0], [.045, .02], [.03, .03], [.02, .05], [0, .05]].map(([r, x]) => [r, x]), { axis: 'x', n: 12 }) }, s > 0 ? [0, 0, 0] : [0, PI, 0])
    // rods from the cheeks up to the bar behind the shield, struts from the carriage out to its lower edge
    pipe(k, [[s * .135, axis - .02, .03], [s * .135, 1.71, .1], [s * .135, 1.79, .105]], .014, 'main', 7); k.at(s * .135, axis + .06, .035, () => k.lathe([[.019, -.03], [.022, 0], [.019, .05]], { n: 8, m: 'metal' })); k.at(s * .135, 1.76, .115, () => brick(k, .035, .04, .035)); pipe(k, [[s * .24, y + .06, .2], [s * .36, 1.42, .65]], .012, 'main', 6)
  }
  k.at(-.15, 1.76, .095, () => k.rod(.012, .3, { axis: 'x', n: 7 }))
  // gunner's side: the traversing wheel lies flat on a column, the crank for the height stands behind its gear; a tray on the other side
  k.at(.3, y + .09, -.03, () => { k.lathe([[.032, 0], [.026, .02], [.019, .03], [.019, .1], [0, .1]], { n: 9 }); k.at(0, .11, 0, () => handWheel(k, .08, 'frame', 4)) }); k.at(.16, y + .15, -.06, () => { k.lathe([[0, 0], [.055, 0], [.055, .03], [.04, .038], [0, .04]], { axis: 'x', n: 16, hi: [2] }); pipe(k, [[.02, .03, -.02], [.03, .02, -.12]], .018, 'main', 7); beam(k, [.03, .02, -.13], [.045, -.06, -.145], .014, .02, { m: 'metal', b: 0 }); k.at(.045, -.06, -.175, () => k.rod(.01, .06, { axis: 'z', n: 7, m: 'trim' })) })
  k.at(-.24, 1.43, .02, () => { brick(k, .16, .008, .17); for (const z of [-.085, .085]) k.at(0, .014, z, () => brick(k, .16, .034, .008)); k.at(-.08, .014, 0, () => brick(k, .008, .034, .17)); k.at(.09, -.02, 0, () => brick(k, .05, .05, .05)) })
  dark(k, () => {
    // shield: a steep upper plate that bends forward into a hood, cut out for the barrel; flaps hang from its front edge
    const rows = [[.65, 1.5, .085], [.54, 1.541, .085], [.43, 1.58, .085], [.34, 1.61, .08], [.27, 1.635, .062], [.235, 1.651, .038], [.218, 1.66, .003], [.19, 1.682, .003], [.17, 1.715, .003], [.145, 1.785, .003], [.115, 1.88, .003]], W = .545
    for (const s of [1, -1]) {
      sheet(k, rows.map(([z, v, q]) => [0, .12, .4, .75, 1].map(f => [s * lerp(q, W, f), v, z])), [0, 1, .3], { th: .007, inner: 'main' }); const e = rows.map(([z, v, q]) => [s * q, v, z]); line(k, e.slice(0, 7), .005, 'main'); line(k, rows.map(([z, v]) => [s * W, v, z]), .0045, 'main')
      const q0 = s > 0 ? .05 : .05, q1 = s > 0 ? .07 : .13; put(k, [0, 1.49, .653], [0, .07, 1], () => k.plate([[s * q0, 0], [s * W, 0], [s * W, -.375], [s * (W - .02), -.395], [s * (q1 + .03), -.395], [s * q1, -.365], [s * (q0 + .004), -.16]], .007, { b: .002 }))
      for (const x of [.17, .46]) { k.at(s * x, 1.498, .66, () => { k.at(-.0375, 0, 0, () => k.rod(.008, .075, { axis: 'x', n: 7, m: 'main' })); k.at(0, -.024, .004, () => brick(k, .07, .032, .005)); k.at(0, .012, -.022, () => brick(k, .07, .005, .03)) }); k.at(s * x, 1.113, .692, () => { brick(k, .075, .042, .006); rivets(k, [-.022, 0, .003], [.022, 0, .003], 2, [0, 0, 1], .006) }) }
      // bolts of the brackets behind it, the catch that holds a flap when it is folded up
      const up = (x, t) => [x, 1.69 + t * .18, .183 - t * .066]; k.one(() => { for (const [x, t] of [[.5, .9], [.46, .75], [.41, .9], [.49, .3], [.3, .8], [.25, .45], [.08, .9], [.07, .55], [.06, .1]]) put(k, add(up(s * x, t), [0, .003, .007]), [0, .3, 1], () => k.lathe([[.007, 0], [0, .005]], { n: 5 })) }); put(k, [s * .315, 1.662, .226], [0, .75, .6], () => { k.lathe([[.014, 0], [.012, .02], [0, .022]], { n: 7, m: 'metal' }); k.at(0, .018, .012, () => brick(k, .03, .012, .034, { m: 'metal' })) })
    }
    line(k, [[0, 1.66, .22], [0, 1.682, .194], [0, 1.715, .174], [0, 1.785, .149], [0, 1.88, .119]], .0035, 'ink')
    // the window of the sight, on the gunner's side
    put(k, [.178, 1.752, .1605], [0, .31, 1], () => { flatShape(k, [[-.028, -.058], [.028, -.058], [.028, .05], [.02, .058], [-.02, .058], [-.028, .05]], 'ink', .003); k.one(() => { for (const s of [1, -1]) k.at(s * .03, .003, 0, () => brick(k, .005, .006, .12)); k.at(0, .003, .06, () => brick(k, .06, .006, .005)) }) })
  })
}
/** The Bofors 37 mm barrel that recoils, along +Z around 0: a U-shaped breech with a falling block and its crank, a jacket that tapers, a collar, a drilled muzzle brake with a flange. Returns its muzzle. */
export function bofors37(k) {
  const t = (p, o = {}) => k.lathe(p, { axis: 'z', n: 16, ...o }), cut = Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI; return [Math.cos(a) * .033, -.03 - Math.sin(a) * .033] })
  put(k, [0, 0, -.235], [0, 0, -1], () => k.plate([[-.088, -.1], [-.07, -.118], [.07, -.118], [.088, -.1], [.088, .07], [.076, .083], [.033, .083], ...cut, [-.033, .083], [-.076, .083], [-.088, .07]], .13, { b: .008 })); k.at(0, -.018, -.24, () => brick(k, .16, .19, .01)); k.at(0, -.01, -.247, () => { brick(k, .066, .18, .004, { m: 'metal' }); k.lathe([[0, -.005], [.022, -.005]], { axis: 'z', n: 12, m: 'ink' }) }); k.at(0, -.07, -.3, () => box(k, .062, .05, .1, { m: 'metal', b: .006 }))
  k.at(-.09, -.06, -.31, () => { k.lathe([[0, -.032], [.05, -.032], [.052, -.026], [.052, 0]], { axis: 'x', n: 16, hi: [1] }); k.at(-.036, 0, 0, () => k.lathe([[0, -.012], [.018, -.01], [.018, .004]], { axis: 'x', n: 8, m: 'metal' })); beam(k, [-.03, .02, .01], [-.045, .1, .06], .016, .024, { m: 'frame', b: 0 }); k.at(-.045, .094, .056, () => k.rod(.0125, .09, { axis: 'y', n: 7, m: 'trim' }), [.56, 0, 0]) })
  t([[.05, -.235], [.072, -.23], [.072, -.16], [.066, -.15], [.06, -.14], [.05, .3], [.044, .56], [.038, .6], [.038, .622], [.044, .626], [.044, .652], [.037, .656], [.0315, .69], [.028, 1.13], [.034, 1.135], [.034, 1.15], [.042, 1.155], [.042, 1.265], [.047, 1.27], [.047, 1.295], [.043, 1.3], [.0195, 1.3]], { m: 'panel' }); t([[.038, .623], [.0455, .626], [.0455, .652], [.037, .656]]); t([[.0195, 1.3], [.018, 1.27], [0, 1.27]], { m: 'ink', n: 12 })
  k.one(() => { begin(k, 'ink'); for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { const a = (i + (j % 2) / 2) / 16 * PI * 2, z = 1.172 + j * .0195, c = Math.cos(a), d = Math.sin(a), q = (u, v) => [(.0428) * c - u * d, .0428 * d + u * c, z + v]; face(k, q(-.0048, -.0055), q(.0048, -.0055), q(.0048, .0055), q(-.0048, .0055), [c, d, 0]) } })
  return { mouth: [[0, 0, 1.3]] }
}
/** What goes up and down with that barrel but does not recoil: the cradle with its round cap, the telescope, the shoulder pad on its arm. */
export function boforsCradle(k) {
  k.at(0, -.088, .17, () => { box(k, .115, .07, .86, { b: .01 }); for (const s of [1, -1]) k.at(s * .062, .034, 0, () => brick(k, .016, .014, .84, { m: 'metal' })) }); for (const s of [1, -1]) k.at(s * .088, -.03, 0, () => brick(k, .06, .05, .07))
  k.lathe([[.042, .58], [.044, .64], [.046, .645], [.046, .67], [.04, .682], [0, .685]].map(([r, z]) => [r, z]), { axis: 'z', n: 14, m: 'main', hi: [3] }); k.at(0, -.04, .64, () => brick(k, .05, .05, .04))
  k.at(.178, .18, -.06, () => { k.lathe([[0, 0], [.019, 0], [.022, .012], [.017, .03], [.017, .15], [.024, .16], [.024, .2], [0, .2]], { axis: 'z', n: 10, m: 'frame' }); k.at(0, -.05, .09, () => box(k, .05, .07, .1, { m: 'metal', b: .006 })); k.at(-.02, -.11, .08, () => brick(k, .03, .09, .05)) })
  pipe(k, [[.14, .0, -.02], [.17, .01, -.08], [.175, .03, -.42]], .014, 'main', 7); k.at(.175, .03, -.43, () => put(k, [0, 0, 0], [0, 0, -1], () => k.loft([{ y: 0, p: disc(.07, 0, 0, 14, .12) }, { y: .012, p: disc(.075, 0, 0, 14, .125) }, { y: .022, p: disc(.066, 0, 0, 14, .115) }], { m: 'frame' })))
}
/** Paint with straight, sharp edges, also on small and round faces: every face of the main colour is cut where a region begins. regions: [{ m, F, when }]: painted in slot m where all functions F(x, y, z) are above 0 (metres in this piece's own frame), on faces for which when(normal, middle) holds. */
export function dazzle(k, regions, fn) {
  const own = Object.getPrototypeOf(k).tri, main = SLOTS.indexOf('main'), mid = (a, b, t) => Object.fromEntries(Object.keys(a).map(q => [q, mix(a[q], b[q], t)])), turn = (p, w) => { const e = k.m.elements; return [0, 1, 2].map(i => (e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2] + w * e[i + 12]) / M) }
  const cut = (T, f) => { const out = [], d = T.map(a => f(...a.q)); T.forEach((a, i) => { const j = (i + 1) % T.length; if (d[i] > 0) out.push(a); if (d[i] > 0 !== d[j] > 0) out.push(mid(a, T[j], d[i] / (d[i] - d[j]))) }); return out }
  const draw = (T, slot, hi) => { k.s = slot; for (let i = 1; i + 1 < T.length; i++) own.call(k, T[0].p, T[i].p, T[i + 1].p, [T[0].n, T[i].n, T[i + 1].n], [T[0].k, T[i].k, T[i + 1].k], hi) }
  k.tri = (a, b, c, n, ink, hi = 0) => {
    if (k.s !== main) return own.call(k, a, b, c, n, ink, hi)
    if (!n) { n = cross(sub(b, a), sub(c, a)); if (Math.hypot(...n) < 1e-10) return }
    const N = Array.isArray(n[0]) ? n : [n, n, n], K = ink ? (Array.isArray(ink[0]) ? ink : [ink, ink, ink]) : N, T = [a, b, c].map((p, i) => ({ p, n: N[i], k: K[i], q: turn(p, 1) })), look = unit(turn(mix(mix(N[0], N[1], .5), N[2], .33), 0)), c0 = mix(mix(T[0].q, T[1].q, .5), T[2].q, .33); let rest = [T]
    for (const { m, F, when } of regions) { if (when && !when(look, c0)) continue; const next = []; for (let P of rest) { for (const f of F) { const off = cut(P, (...q) => -f(...q)); if (off.length > 2) next.push(off); P = cut(P, f); if (P.length < 3) break } if (P.length > 2) draw(P, SLOTS.indexOf(m), hi) } rest = next }
    for (const P of rest) draw(P, main, hi); k.s = main
  }
  try { return fn(k) } finally { delete k.tri }
}
/** Regions for dazzle(): stripes of slot m from a to b, B = [[a, b]...], along way(x, y, z). */
export const stripes = (B, way, when, m = 'panel') => B.map(([a, b]) => ({ m, when, F: [(...p) => way(...p) - a, (...p) => b - way(...p)] }))

// LRDG Chevrolet WB gun truck, March 1941: a round-nosed lorry without cab top, doors or windscreen, sixteen thin bars across its grille, big round mudguards, and in the low bed a 37 mm Bofors gun that fires over the tailgate, its wide shield painted in broad slanting bands.
models['uk-truck-lrdg-chevrolet-gun'] = {
  family: 'uk-lrdg-truck', real: true, paint: DAZZLE,
  build(rig) {
    const at = v => v.map(x => x * M); chevroletGear(rig, wheelWB, { z: [2.06, -2.78] })
    // bands that slant along the sides and over the bonnet, a wedge on the tailgate, slanting stripes on the front wall of the bed
    const gate = (n, c) => c[2] < -2.84 && n[2] < -.5, wall = (n, c) => Math.abs(n[2]) > .8 && c[2] < -.2 && c[2] > -.5, skinned = (n, c) => !gate(n, c) && !wall(n, c)
    const coat = [{ m: 'panel', when: gate, F: [(x, y) => x + .27 + (y - .85) * .72, (x, y) => (y - 1.17) * .7 - x] }, ...stripes([[-.5, -.16], [.28, .6]], (x, y) => x + .5 * (y - 1.2), wall), ...stripes([[1.5, 1.98], [.46, .9], [-.74, -.42], [-1.52, -1.16], [-2.44, -2.08]], (x, y, z) => z + .6 * (y - 1), skinned)]
    rig.add('body', null, k => real(k, () => {
      dazzle(k, coat, () => { noseWB(k); cabWB(k); bedWB(k) }); loadWB(k)
      // the number plate under the right lamp: English above, Arabic beside it
      k.at(-.435, .525, 2.16, () => { brick(k, .45, .115, .008, { m: 'accent' }); const on = k.piece; put(k, [0, 0, .004], [0, 0, 1], () => { k.at(.112, 0, .018, () => letters(k, '8300', .058, { m: 'ink', on, w: .52 })); k.at(.112, 0, -.036, () => letters(k, 'W.D.', .026, { m: 'ink', on, w: .6 })); painted(k, on, () => k.one(() => { const S = (P, w = .009) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], d = unit([b[0] - a[0], 0, b[1] - a[1]]), n = [d[2] * w / 2, -d[0] * w / 2]; flatShape(k, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], 'ink', .004) } }; S([[.0, -.05], [.0, .05]], .004); S([[.03, -.022], [.05, .034], [.07, -.022]]); S([[.096, -.022], [.096, .034]]); S([[.096, .02], [.106, .012], [.114, .026], [.124, .012], [.132, .034]], .007); for (const u of [.158, .19]) flatShape(k, disc(.008, u, .006, 8), 'ink', .004) })) }) })
      // the swan neck of the gun on the right post
      k.at(-.51, 1.5, .8, () => { k.lathe([[.022, 0], [.022, .05], [.014, .06], [.014, .1], [0, .1]], { n: 9, m: 'frame' }) })
    }))
    // the gun looks to the back: its joint is turned half round
    const shield = stripes([[.24, .66], [-.64, -.2]], (x, y, z) => { const v = y < 1.5 ? y - 1.5 : y < 1.66 ? (.65 - z) * 1.06 : .47 + (y - 1.66) * 1.06; return -x - .45 * v }), tur = rig.node(null, at([0, 0, -1.35]), [0, PI, 0])
    rig.add('turret', tur, k => real(k, () => boforsMount(k, { dark: (k, fn) => dazzle(k, shield, fn) })))
    rig.main = rig.add('main', rig.node(tur, at([0, 1.53, 0])), k => { let r; real(k, () => k.at(0, .035, 0, () => boforsCradle(k))); k.moving('recoil', [0, 0, 0], () => real(k, () => k.at(0, .035, 0, () => { r = bofors37(k) }))); return { mouth: r.mouth.map(([x, y, z]) => at([x, y + .035, z])) } })
    rig.add('secondary', rig.node(null, at([-.51, 1.63, .8]), [-.62, 0, 0]), k => { let r; k.moving('recoil', [0, 0, 0], () => real(k, () => { k.at(0, -.05, -.02, () => box(k, .04, .05, .07, { m: 'frame', b: .005 })); r = lewis(k, { wood: 'trim' }) })); return { mouth: r.mouth.map(at) } })
  },
}
