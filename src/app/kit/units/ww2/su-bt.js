// The BT-7 fast tanks of the Kharkov works: hull and Christie running gear, the conical turret of 1937 with the 45 mm gun, the round turret of the artillery tank BT-7A with its short 76 mm gun.
// Metres inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 lies between the second and the third road wheel. Measured from a scale plan, a section drawing and photographs of five tanks.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, panel, pipe, put, real, rivets, seam } from './rolling.js'
import { cross, lerp, mean, skin, sub, unit } from '../../forms.js'
import { oval, rect } from '../../shape.js'
import { GREEN, t34Number } from './su-t-34.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })

// ================================================================ small things that the other old Soviet tanks and cars use too
/** A bent sheet through rows of points, th thick, both faces drawn: for mudguards that bend two ways. Each row has as many points; rows run along the sheet. out: a way that is outside. */
export function shaped(k, rows, { th = .014, m = 'main', inner = 'frame', out = [0, 1, 0], soft = false } = {}) {
  const n = rows.length, c = rows[0].length, N = []
  for (let i = 0; i < n; i++) N.push(rows[i].map((p, j) => { const a = rows[Math.max(0, i - 1)][j], b = rows[Math.min(n - 1, i + 1)][j], d = rows[i][Math.max(0, j - 1)], e = rows[i][Math.min(c - 1, j + 1)]; return unit(cross(sub(e, d), sub(b, a))) }))
  let s = 0; N.flat().forEach(v => { s += v[0] * out[0] + v[1] * out[1] + v[2] * out[2] }); const w = s < 0 ? -1 : 1, V = N.map(r => r.map(v => v.map(x => x * w))), I = rows.map((r, i) => r.map((p, j) => p.map((x, q) => x - V[i][j][q] * th)))
  const q = (P, n0, f) => { const g = cross(sub(P[2], P[0]), sub(P[3], P[1])), d = (g[0] * n0[0] + g[1] * n0[1] + g[2] * n0[2]) < 0; let Q = P, L = f; if (d) { Q = [...P].reverse(); L = f && [...f].reverse() } k.quad(...Q, L ?? unit(g.map(x => (d ? -x : x)))) }
  k.one(() => {
    for (const [R, dir, slot] of [[rows, 1, m], [I, -1, inner]]) { A.begin(k, slot); for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < c; j++) { const P = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], v = mean(P.map(([a, b]) => V[a][b])).map(x => x * dir); q(P.map(([a, b]) => R[a][b]), v, soft ? P.map(([a, b]) => V[a][b].map(x => x * dir)) : undefined) } }
    A.begin(k, m); const rim = (a, b, A2, B2, o) => q([a, b, B2, A2], o)
    for (let i = 0; i + 1 < n; i++) for (const [j, j2] of [[0, 1], [c - 1, c - 2]]) rim(rows[i][j], rows[i + 1][j], I[i][j], I[i + 1][j], sub(rows[i][j], rows[i][j2]))
    for (let j = 0; j + 1 < c; j++) for (const [i, i2] of [[0, 1], [n - 1, n - 2]]) rim(rows[i][j], rows[i][j + 1], I[i][j], I[i][j + 1], sub(rows[i][j], rows[i2][j]))
  })
}
/** A rivet or bolt with a round head: list of places on a surface that looks along n. */
export const studsAt = (k, P, n, r = .014, sides = 6) => k.one(() => { for (const p of P) put(k, p, n, () => {
  if (sides > 5) return k.lathe([[r, 0], [r * .5, r * .75]], { n: sides }); A.begin(k); const q = i => { const a = i / 5 * PI * 2; return [Math.sin(a) * r, 0, Math.cos(a) * r] } // small ones: a low cone
  for (let i = 0; i < 5; i++) { const a = q(i), b = q(i + 1), c = [0, r * .8, 0]; k.tri(a, b, c, unit([a[0] + b[0], r * 1.6, a[2] + b[2]])) }
}) })
/** The tall armoured cap of a tank periscope on its bolted foot (PT-1 and the panorama PTK): it stands on y = 0. h: to its top. */
export const towerScope = (k, { h = .235, r = .058, foot = .11 } = {}) => { k.lathe([[foot, 0], [foot, .02], [foot * .86, .034], [r, .036]], { n: 14, hi: [1] }); k.one(() => ring(4, a => k.at(Math.sin(a) * foot * .8, .03, Math.cos(a) * foot * .8, () => k.lathe([[.014, 0], [0, .014]], { n: 4 })))); k.lathe([[r, .03], [r, h * .66], [r * 1.08, h * .68], [r * 1.08, h * .74], [r * .62, h], [0, h]], { n: 13, hi: [2] }) }
/** An eye on a stalk with a foot, for lifting a turret. */
export const ringEye = (k, r = .035) => { k.lathe([[.045, 0], [.04, .012], [.016, .02], [.014, .035], [0, .035]], { n: 9 }); k.at(0, .035 + r, 0, () => lz(k, [[r - .01, 0], [r, -.01], [r + .01, 0], [r, .01], [r - .01, 0]], { n: 12 })) }
/** The DT machine gun in a wall, its ball at 0, looking to +Z: round ball, fat jacket end, thin barrel. l: how far it stands out. */
export const dt = (k, l = .3) => { lz(k, [[.03, 0], [.03, l * .35], [.022, l * .4], [.022, l * .46]], { n: 10, m: 'frame' }); lz(k, [[.016, l * .42], [.014, l * .9], [.02, l * .91], [.02, l], [.008, l], [0, l - .02]], { n: 9, m: 'frame' }) }
/** The round ball mount for a DT: a domed ring with bolts and the ball inside. r: over all. Y points out of the wall. lean: how far the wall leans back. */
export function dtMount(k, { r = .15, bolts = 8, gun = .34, lean = 0, turn = 0 } = {}) {
  k.lathe([[r, -.02], [r, .014], [r * .9, .03], [r * .72, .046], [r * .62, .05], [r * .56, .03]], { n: 18, hi: [2] }); if (bolts) k.one(() => ring(bolts, a => k.at(Math.sin(a) * r * .87, .026, Math.cos(a) * r * .87, () => k.lathe([[.012, 0], [0, .012]], { n: 6 }))))
  k.lathe([[r * .58, .0], [r * .55, .05], [r * .38, .085], [0, .1]], { n: 12, soft: true }); k.at(0, .07, 0, () => k.at(0, 0, 0, () => dt(k, gun), [-PI / 2 + lean, 0, 0]), [0, 0, turn])
}

// ================================================================ the 45 mm gun 20-K in its mask, for the turrets of BT-7, BA-10 and BA-11
/** The cast cheek that stands out of the turret wall around the gun: its axis lies at 0 along X, w: half its width, r: how round. foot: how far its flange reaches back. */
export function cheek45(k, { w = .46, r = .232, foot = .2, lift = .02 } = {}) {
  const P = (x, R, dz, back) => { const out = []; for (let i = 0; i <= 10; i++) { const a = -.12 + i / 10 * (PI + .18); out.push([x, Math.cos(a) * R + lift * (1 - i / 10), Math.sin(a) * R - dz]) } return [[x, R + lift, -back], ...out, [x, -R * .97, -back * .55]] }
  skin(k, [P(-w, r * .78, .15, foot), P(-w + .012, r * .84, .125, foot), P(-w * .84, r * .9, .075, foot), P(-w * .76, r * .97, .02, foot), P(-w * .66, r, 0, foot), P(w * .66, r, 0, foot), P(w * .76, r * .97, .02, foot), P(w * .84, r * .9, .075, foot), P(w - .012, r * .84, .125, foot), P(w, r * .78, .15, foot)], { soft: true })
}
/** What moves with the gun: the plate in the window of the cheek with the holes for the sight (left) and the machine gun (right), the bracket below the sleeve, the stepped barrel. y = 0, z = 0: the trunnions. r: the cheek's. end: where the muzzle is. */
export function gun45(k, { r = .232, w = .245, end = 1.457, mg = true } = {}) {
  const Z = (R, a) => [Math.cos(a) * R, Math.sin(a) * R], plateAt = (R, a0, a1, h, m) => { const n = 7, L = Array.from({ length: n + 1 }, (_, i) => Z(R, lerp(a0, a1, i / n))); bent(k, L.map(([y, z]) => [z, y]), -h, h, .012, { m, soft: true }) }
  plateAt(r + .004, .86, 2.2, w + .012, 'ink'); plateAt(r + .012, .92, 2.14, w, 'main')
  const face = (x, a, fn) => put(k, [x, Math.cos(a) * (r + .012), Math.sin(a) * (r + .012)], [0, Math.cos(a), Math.sin(a)], fn)
  // sight, upper left; aiming hole upper right; machine gun right
  face(.165, 1.22, () => { k.plate(A.oblong(.042, .075, .02), .01, { b: .003 }); k.at(0, .011, 0, () => k.plate(A.oblong(.026, .055, .012), .002, { m: 'ink', b: 0 })) }); face(-.215, 1.16, () => k.plate(oval(.018, .018, 10), .004, { m: 'ink', b: 0 }))
  face(-.215, 1.5, () => { k.plate(A.oblong(.07, .115, .034), .012, { b: .004 }); k.at(0, .013, 0, () => k.plate(A.oblong(.05, .09, .024), .002, { m: 'ink', b: 0 })) }); if (mg) k.at(-.215, .02, r - .02, () => dt(k, .24))
  for (const s of [1, -1]) face(s * .115, 1.52, () => k.lathe([[.018, 0], [.018, .01], [0, .013]], { n: 8 }))
  // the bracket for the brake cylinder with its little door
  A.prism(k, [[r - .03, .05], [r + .115, .035], [r + .125, -.03], [r + .095, -.1], [r + .03, -.205], [r - .05, -.205]], { w: .2, b: .008 }); put(k, [0, -.155, r + .06], [0, -.53, .85], () => { k.plate(rect(.115, .075), .012, { b: .004 }) })
  for (const s of [1, -1]) k.one(() => { for (const y of [-.02, -.07]) k.at(s * .1, y, r + .06, () => lx(k, [[.012, 0], [0, s * .012]].map(([a, b]) => [a, b]), { n: 6 })) })
  lz(k, [[.098, r - .02], [.098, r + .03], [.088, r + .05], [.074, r + .055]], { n: 20, hi: [1] })
  k.moving('recoil', [0, 0, r], () => A.barrel(k, [[r, .07], [.5, .07], [.515, .059], [.8, .057], [.815, .047], [end - .05, .038], [end - .045, .042], [end, .042]], { n: 16, bore: .0225 }))
}

// ================================================================ the running gear
const sole = 'rubber'
/** The fine links of 1937-38, .167 m, in turn: a flat plate with an oval window and a tall round horn, and one without. */
export const btLinks = [true, false].map(horned => (k, w, p) => {
  const q = (x, z, a, l, y0, y1, m, t = .9) => k.loft([{ y: y0, p: rect(a, l).map(([u, v]) => [u + x, v + z]) }, { y: y1, p: rect(a * t, l * t).map(([u, v]) => [u + x, v + z]) }], { m, low: false })
  k.loft([{ y: -.03, p: rect(w, p * .8) }, { y: .02, p: rect(w, p * .8) }], { m: sole })
  for (const x of [-.34, 0, .34]) q(x * w, p * .46, w * .16, p * .24, -.045, .05, 'metal')
  A.begin(k, 'ink'); const dot = (x, z, a, b) => k.quad([x - a, .024, z + b], [x + a, .024, z + b], [x + a, .024, z - b], [x - a, .024, z - b], [0, 1, 0])
  if (horned) { dot(0, 0, w * .065, p * .24); k.loft([{ y: -.24, p: rect(.05, p * .2) }, { y: -.16, p: rect(.09, p * .42) }, { y: -.02, p: rect(.11, p * .56) }], { m: 'metal', low: true, top: false }) } else dot(0, 0, w * .03, w * .03)
  for (const s of [1, -1]) dot(s * w * .3, 0, w * .032, w * .032)
})
/** A rubber tyre pair with its rim, .82 m: two rings with a gap for the horns, small round holes in the side. */
function btTyres(k, r = .41) {
  lx(k, [[r - .062, .03], [r - .006, .03], [r, .038], [r, .118], [r - .008, .128], [r - .058, .128]], { m: 'rubber', n: 24 }); lx(k, [[r - .062, -.128], [r, -.122], [r, -.036], [r - .062, -.03]], { m: 'rubber', n: 20 }); lx(k, [[0, -.12], [r - .06, -.125]], { m: 'frame', n: 14 })
  k.one(() => { A.begin(k, 'ink'); ring(40, (a, i) => { const q = i % 2 ? .366 : .386, p = (s, b) => [.1295, Math.cos(a) * s - Math.sin(a) * b, Math.sin(a) * s + Math.cos(a) * b], e = .0085; k.quad(p(q - e, 0), p(q, -e), p(q + e, 0), p(q, e), [1, 0, 0]) }) })
}
/** A road wheel. front: the first one, which steers when the tank runs on its wheels: a flat disc with a large round cap; the others carry a pointed cap. */
export function btWheel(k, front = false) {
  btTyres(k); lx(k, [[.352, .124], [.346, .134], [.33, .134], [.322, .124], [.316, .07], [.3, .055], ...(front ? [[.18, .052], [.172, .06], [.12, .06]] : [[.12, .05], [.11, .055]])], { n: 24, hi: [1] })
  if (front) { A.studs(k, 6, .203, .052, .016, 'main'); A.studs(k, 12, .135, .06, .008, 'main'); lx(k, [[.112, .055], [.112, .09], [.1, .1], [0, .104]], { n: 20, hi: [1] }); k.at(.103, 0, 0, () => lx(k, [[.045, 0], [.045, .006], [0, .007]], { n: 12 })) } else {
    A.studs(k, 6, .195, .053, .015, 'main', PI / 2); A.studs(k, 6, .136, .053, .014, 'main'); lx(k, [[.116, .05], [.112, .075], [.1, .085], [.088, .088], [.08, .14], [.062, .165], [.04, .176], [0, .18]], { n: 16, hi: [2] }); A.studs(k, 5, .099, .085, .008, 'main')
  }
}
/** The drive wheel at the back: a disc with six round holes and six bolts that hold the rollers for the horns, a ring of small bolts around the cap. */
export function btSprocket(k, r = .3) {
  lx(k, [[r - .03, .065], [r, .07], [r, .118], [r - .012, .124], [.274, .122], [.262, .104], [.1, .1]], { n: 28, hi: [2] }); lx(k, [[0, -.125], [r, -.125], [r, -.075], [0, -.07]], { n: 18, m: 'frame' }); lx(k, [[r - .03, .066], [0, .066]], { n: 16, m: 'frame' })
  k.one(() => ring(6, a => k.at(.1035, Math.cos(a) * .182, Math.sin(a) * .182, () => lx(k, [[.054, 0], [0, 0]], { m: 'ink', n: 12 })))); k.one(() => ring(6, a => k.at(0, Math.cos(a) * .212, Math.sin(a) * .212, () => lx(k, [[.03, .1], [.03, .124], [.016, .128], [.014, .142], [0, .142]], { n: 7 })), PI / 6)); k.one(() => ring(6, a => k.at(-.1, Math.cos(a) * .215, Math.sin(a) * .215, () => k.rod(.032, .2, { axis: 'x', m: 'metal', n: 6, b: 0 })), PI / 6))
  A.studs(k, 10, .108, .101, .01, 'main'); lx(k, [[.09, .1], [.09, .118], [.075, .128], [.055, .15], [0, .158]], { n: 14, hi: [1] })
}
/** The idler in front: a rubber tyre, a deep dish with five ribs, a cap with five bolts. */
export function btIdler(k, r = .262) {
  lx(k, [[r - .05, .04], [r - .004, .04], [r, .046], [r, .11], [r - .008, .118], [r - .048, .118]], { m: 'rubber', n: 24 }); lx(k, [[0, -.115], [r, -.115], [r, -.04], [0, -.035]], { m: 'rubber', n: 16 })
  lx(k, [[r - .046, .116], [r - .056, .124], [r - .07, .116], [r - .078, .03], [.07, .02]], { n: 24, hi: [1] }); k.one(() => ring(5, a => k.at(0, 0, 0, () => k.loft([{ y: .07, p: [[.01, -.011], [.1, -.011], [.1, .011], [.01, .011]] }, { y: r - .066, p: [[.01, -.011], [.085, -.011], [.085, .011], [.01, .011]] }], { low: false }), [a, 0, 0]), .0))
  lx(k, [[.09, .02], [.09, .1], [.08, .108], [.06, .11], [.055, .13], [.036, .146], [0, .15]], { n: 16, hi: [1] }); A.studs(k, 5, .072, .107, .009, 'main', .6)
}
/** The Christie gear of the BT-7: four large wheels a side, no rollers, the drive wheel at the back takes the horns. */
export const btGear = rig => {
  const look = fn => k => real(k, () => fn(k)), m = l => l.map(v => v * M), at = [1.811, .617, -.62, -1.53].map(z => z * M)
  return A.gear(rig, {
    half: .985 * M, w: .265 * M, pitch: .167 * M, in: .032 * M, link: btLinks, rest: at, sag: .012, road: [{ at: at.slice(0, 1), y: .452 * M, r: .41 * M, look: look(k => btWheel(k, true)) }, { at: at.slice(1), y: .452 * M, r: .41 * M, look: look(k => btWheel(k)) }],
    sprocket: { at: m([-2.274, .602]), r: .285 * M, look: look(btSprocket) }, idler: { at: m([2.625, .7]), r: .262 * M, look: look(btIdler) },
    // the arms that carry the wheels, with their pivots on the wall
    still: k => real(k, () => k.one(() => { for (const [z, d] of [[.617, .55], [-.62, .5], [-1.53, .42]]) { beam(k, [-.16, .452, z], [-.16, .45, z + d], .04, .09); k.at(-.18, .45, z + d, () => lx(k, [[.055, 0], [.055, .05], [.03, .06], [0, .06]], { n: 10 })) } })),
  })
}

// ================================================================ the hull
/** Sizes of the hull: roof, half width, floor, the shelf over the tracks; edges of the front plates. */
export const BT = { roof: 1.545, half: .818, floor: .355, shelf: 1.262, out: 1.126, ring: .75 }
const NOSE = z => .218 + (2.594 - z) * .4286
/** A place on the upper front plate and on the one below it, for put(). d: how far above it. */
const btFront = (x, y, d = 0) => [[x, y + d * .24, 1.955 - (y - 1.2) * .2464 + d * .971], [0, .24, .971]]
const btGlacis = (x, z, d = 0) => [[x, 1.2 - (z - 1.955) * .6067 + d * .855, z + d * .519], [0, .855, .519]]
const btSlope = (x, t, d = 0) => [[x, 1.53 - t * .31 + d * .823, -2.19 - t * .45 - d * .567], [0, .823, -.567]]
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up)
/** The box of the hull with its narrow nose and the slope at the back, the tube of the front axle, the drums of the last gears. */
export function btHull(k) {
  const { roof: R, half: H, floor: F } = BT
  A.prism(k, [[1.19, R, H], [-2.19, R - .012, H], [-2.64, 1.22, H], [-2.585, .66, H], [-2.05, F, H], [1.19, F, H]], { b: .01 })
  A.prism(k, [[1.18, R, H - .002], [1.87, R], [1.955, 1.2], [2.4, .93], [2.536, .815], [2.606, .71], [2.632, .6], [2.606, .5], [2.536, .42], [2.353, .345], [1.18, F]].map(([z, y, h]) => [z, y, h ?? NOSE(z) - .012]), { b: .01 })
  // the tube of the axle with its flange and clamp; the plate behind it, the housing of the spring below
  k.mirror(s => {
    k.at(0, .645, 2.465, () => { lx(k, [[0, .2], [.088, .2], [.084, .55], [.1, .6], [.102, .8], [.118, .81], [.118, .84], [0, .84]], { n: 18 }); lx(k, [[.12, .262], [.12, .282], [.09, .287]], { n: 18 }); k.at(.58, .03, .075, () => { box(k, .07, .085, .05, { b: .01 }); k.one(() => { for (let i = 0; i < 3; i++) k.at((i - 1) * .022, 0, .028, () => brick(k, .009, .08, .012)) }) }) })
    panel(k, [[NOSE(1.92) - .01, .93, 1.92], [.815, .93, 1.92], [.815, .735, 2.42], [.28, .735, 2.42]], { out: [0, 1, .2], th: .014 }); k.at(.58, .5, 2.34, () => lx(k, [[0, -.2], [.06, -.2], [.06, .13], [0, .13]], { n: 12 }))
    k.at(.52, .862, 2.2, () => { box(k, .13, .03, .16, { b: .006 }); k.at(0, .03, 0, () => box(k, .06, .05, .09, { m: 'frame', b: .01 })) }, [.32, 0, 0])
    // the drum of the last gear behind, closed by a bolted ring
    k.at(0, .602, -2.27, () => { lx(k, [[0, .42], [.27, .42], [.3, .45], [.3, .815], [0, .815]], { n: 24, hi: [1] }) })
    // tow hook with its plate on the slanting side of the nose
    const n = [.919, 0, .394]; put(k, [NOSE(2.27) + .004, .79, 2.27], n, () => { k.plate([[-.045, -.13], [.045, -.13], [.045, .14], [-.02, .17]], .014, { b: .004 }); for (const z of [-.09, .03, .1]) k.at(0, .014, z, () => k.lathe([[.013, 0], [0, .012]], { n: 6 })); pipe(k, [[0, .02, .06], [.0, .05, -.02], [0, .065, -.1], [0, .115, -.13], [0, .15, -.09], [0, .15, -.05]], .017, 'main', 6) })
  })
  // hooks below the back plate
  for (const s of [1, -1]) put(k, [s * .3, .58, -2.46], [0, -.49, -.87], () => { box(k, .1, .02, .12, { b: .005 }); pipe(k, [[0, .01, .03], [0, .07, .02], [0, .09, -.04], [0, .05, -.07]], .018, 'main', 6) })
}
/** Strips, rivets and seams on the sides of the hull, as on the plan. */
export function btRivets(k) {
  const { half: H } = BT, n = [1, 0, 0]
  k.mirror(() => {
    for (const [z, w, y0] of [[-.07, .1, .4], [-1.41, .1, .95]]) k.at(H + .006, (BT.roof + y0) / 2, z, () => box(k, .014, BT.roof - y0, w, { b: .003 }))
    const col = (z, y0, y1, c, d = 0) => Array.from({ length: c }, (_, i) => [H + d, lerp(y0, y1, i / (c - 1)), z])
    studsAt(k, [...col(-.045, .44, 1.2, 8, .013), ...col(-.095, .48, 1.16, 7, .013), ...col(-1.385, .98, 1.5, 6, .013), ...col(-1.435, 1.0, 1.48, 5, .013), ...col(1.235, .58, 1.42, 9), ...col(1.16, .58, 1.5, 9)], n, .013, 5)
    studsAt(k, [[.9, 1.42], [.81, 1.42], [.9, 1.12], [1.06, 1.15], [.73, 1.15], [1.08, 1.02], [.7, 1.02], [-.83, 1.43], [-1.02, 1.43], [-.8, 1.13], [-1.12, 1.13], [-.74, 1.03], [-1.16, 1.03], [-1.6, 1.48], [-1.72, 1.48], [-2.02, 1.48], [-2.18, 1.47], [-1.72, 1.44], [-1.9, 1.44], [-2.28, 1.4], [-2.38, 1.3], [-1.6, 1.13], [-1.98, 1.13], [-2.0, .98], [-1.66, 1.02], [-2.56, 1.18], [-2.54, 1.02], [-2.53, .88], [-2.52, .74]].map(([z, y]) => [H, y, z]), n, .014, 5)
  })
}
/** The mudguards: a level shelf with an upright edge, the wide front part that droops to a round point with its inner wall down to the axle, a flap at the back with a spare link on it. */
export function btGuards(k, { link = true } = {}) {
  const { half: H, out: O, shelf: S } = BT
  k.mirror(() => {
    k.at((H + O) / 2, S, -.545, () => box(k, O - H, .014, 3.47, { b: .003 })); k.at(O - .004, S + .006, -.545, () => box(k, .01, .052, 3.47, { b: .002 }))
    const R = [[1.19, 1.254, H - .01, 1.254, H - .02, 1.24], [1.63, 1.262, .63, 1.262, .615, 1.19], [1.95, 1.23, .645, 1.23, .5, 1.02], [2.3, 1.193, .655, 1.193, .49, .84], [2.56, 1.166, .668, 1.166, .52, .745], [2.76, 1.145, .69, 1.145, .62, .705], [2.9, 1.07, .74, 1.07, .715, .76], [2.99, .99, .82, .99, .81, .865], [3.045, .93, .92, .93, .92, .915]], ox = [O, O, O, O, O, 1.12, 1.1, 1.065, 1.0]
    shaped(k, R.map(([z, y, cx, cy, ix, iy], i) => [[ox[i], y - (i > 6 ? .002 : .03), z], [ox[i] - .004, y, z], [cx, cy, z], [lerp(cx, ix, .5), lerp(cy, iy, .5), z + (i > 6 ? 0 : 0)], [ix, iy, z]]), { out: [0, 1, .3] })
    // seam where the front part is hinged, its hinges, bolts
    k.at(.96, 1.246, 1.625, () => { seam(k, [.16, .018, 0], [-.3, .018, 0], [0, 1, 0], .012) }); k.one(() => { for (const x of [.74, 1.04]) k.at(x, 1.268, 1.625, () => brick(k, .07, .018, .03)) }); studsAt(k, [[1.0, 1.2, 2.17], [.83, 1.2, 2.17], [.95, 1.256, 1.43]], [0, 1, .1], .013)
    // brackets below the shelf
    k.one(() => { for (const z of [.95, .25, -.45, -1.2, -1.9]) panel(k, [[H, S - .01, z], [O - .03, S - .01, z], [H, S - .16, z]], { out: [0, 0, 1], th: .012 }) })
    // the flap at the back
    panel(k, [[H + .004, S + .02, -2.27], [O, S + .02, -2.27], [O, .975, -2.61], [H + .004, .975, -2.61]], { out: [0, .76, -.64], th: .03, hi: [0] }); k.at(H + .16, S + .026, -2.29, () => box(k, .26, .02, .05, { b: .004 }))
    if (link) put(k, [.975, 1.135, -2.445], [0, .76, -.64], () => { k.at(0, .012, 0, () => k.at(0, 0, 0, () => k.one(() => btLinks[0](k, .25 * M, .167 * M)), [0, 0, PI], 1 / M)) })
  })
}
/** The long flat boxes on the shelf, two on each side, with straps and round knobs. */
export function btBoxes(k, list = [[1.2, -.06], [-.1, -1.36]]) {
  k.mirror(() => { for (const [z1, z0] of list) { const l = z1 - z0, c = (z1 + z0) / 2; k.at(.952, BT.shelf + .007, c, () => { k.plate(rect(.25, l - .02), .084, { b: .006 }); k.at(0, .082, 0, () => k.plate(rect(.262, l), .018, { b: .005 })); k.one(() => { for (const q of [-l / 2 + .05, 0, l / 2 - .05]) { k.at(.13, .05, q, () => brick(k, .01, .1, .045)); k.at(0, .104, q, () => brick(k, .264, .01, .045)) } }) ; k.at(0, .1, (z1 > 0 ? 1 : -1) * (l / 2 - .22), () => k.lathe([[.045, 0], [.045, .014], [.03, .02], [0, .02]], { n: 12 })) }) } })
}
/** The driver's door in two halves: the upper one with its slit and two hinges on the roof, the lower one hinged on the plate; lamps and horn. */
export function btFace(k, { horn = true, lamps = true } = {}) {
  at(k, btFront(0, 1.372), () => { k.plate(rect(.5, .33), .016, { b: .005 }); k.at(0, .017, .005, () => { k.plate(A.oblong(.15, .05, .02), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .11, .004, .018, { m: 'ink' })) }) }); at(k, btGlacis(0, 2.11), () => { k.plate(rect(.5, .36), .014, { b: .005 }) })
  for (const x of [-.165, .165]) { k.at(x, BT.roof + .014, 1.86, () => { box(k, .09, .028, .08, { b: .006 }) }); at(k, btFront(x, 1.49, .014), () => { k.plate([[-.045, .05], [.045, .05], [.022, -.045], [-.022, -.045]], .016, { b: .005 }) }); at(k, btGlacis(x, 2.315), () => { k.plate([[-.045, .04], [.045, .04], [.025, -.04], [-.025, -.04]], .018, { b: .005 }); k.at(0, .018, .035, () => k.at(-.045, 0, 0, () => lx(k, [[0, 0], [.015, 0], [.015, .09], [0, .09]], { n: 7 }))) }) }
  k.at(.05, BT.roof + .03, 1.79, () => pipe(k, [[0, -.03, 0], [0, .03, 0], [0, .045, .03], [0, .02, .06]], .012, 'main', 6))
  k.mirror(s => {
    if (lamps) k.at(.478, 1.075, 2.26, () => { lz(k, [[0, -.13], [.05, -.12], [.085, -.07], [.1, 0], [.108, .004], [.108, .026], [.095, .03]], { n: 20, hi: [4] }); lz(k, [[.096, .026], [.05, .038], [0, .042]], { n: 16, m: 'glass' }); pipe(k, [[-.02, -.08, -.04], [-.05, -.14, -.02], [-.09, -.2, .0]], .016, 'main', 6) })
    // weld strips where the front plates meet the sides
    if (horn && s > 0) k.at(.86, 1.36, 1.5, () => { k.at(0, 0, 0, () => { lz(k, [[0, -.14], [.04, -.14], [.052, -.12], [.052, -.06], [.022, -.04], [.02, .0], [.03, .1], [.05, .17], [.056, .17]], { n: 14 }); lz(k, [[.05, .165], [0, .06]], { n: 12, m: 'ink' }) }, [0, .42, 0]); k.at(-.03, -.07, -.08, () => box(k, .05, .08, .04, { b: .006 })) })
  })
}
/** The roof behind the turret: two raised covers over the side inlets, the lid over the engine with its round filter, the hood of wire over the fans, filler boxes, the two exhausts. filter: the mushroom under a net. */
export function btDeck(k, { net = true, filter = true } = {}) {
  const R = BT.roof
  k.mirror(s => {
    // the cover: [x, z] of its outline, on a dark net
    const P = [[.478, .08], [.866, .08], [.866, -.816], [.7, -.816], [.686, -.85], [.686, -1.28], [.478, -1.28]]
    k.at(0, R, 0, () => { k.plate(P.map(([x, z]) => [x > .5 ? x - .03 : x + .02, z > 0 ? z - .03 : z + (z < -1.2 ? .02 : .0)]), .062, { m: 'ink', b: 0 }) }); k.at(0, R + .058, 0, () => k.plate(P, .02, { b: .006 }))
    k.one(() => { for (let i = 0; i < 9; i++) k.at(.84, R + .03, .0 - i * .1, () => brick(k, .006, .05, .01, { m: 'metal' })) })
    // lids with two bolts on the roof, caps over the tank fillers
    for (const [x, z, a] of [[.71, .19, PI / 2], [.71, -1.4, 1.05]]) k.at(x, R, z, () => { k.plate([[0, .11], [.05, .05], [.05, -.05], [0, -.11], [-.05, -.05], [-.05, .05]], .012, { b: .004 }); for (const q of [.075, -.075]) k.at(0, .01, q, () => k.lathe([[.014, 0], [0, .014]], { n: 6 })) }, [0, a, 0]); k.at(.745, R, -.98, () => k.lathe([[.043, 0], [.043, .05], [.034, .055], [0, .05]], { n: 12, hi: [1] }))
    // the filler box: round on top, a cap
    k.at(.745, R, -1.905, () => { A.prism(k, [[.115, 0], [.115, .085], [.085, .13], [.03, .15], [-.03, .15], [-.085, .13], [-.115, .085], [-.115, 0]], { w: .16, b: .008 }); k.at(0, .148, 0, () => k.lathe([[.056, 0], [.056, .05], [.046, .056], [0, .056]], { n: 14, hi: [1] })); for (const z of [.085, -.085]) k.at(.08, .05, z, () => lx(k, [[.014, 0], [0, .014]], { n: 6 })) })
    // the exhaust: a bent pipe out of the deck and a straight end
    pipe(k, [[.36, R - .02, -1.93], [.36, R + .05, -1.95], [.36, R + .078, -2.02], [.36, R + .078, -2.1]], .05, 'frame', 10); k.at(.36, R + .078, -2.515, () => { lz(k, [[.046, 0], [.054, 0], [.054, .45], [.062, .46], [.062, .52], [.05, .53]], { n: 16, m: 'frame', hi: [3] }); lz(k, [[0, -.002], [.047, -.002]], { n: 12, m: 'ink' }) })
  })
  k.at(0, R, -.68, () => { k.plate(rect(.94, 1.2), .012, { b: .004 }); k.at(0, .012, -.1, () => k.plate(rect(.75, .76), .01, { b: .004 })) })
  for (const x of [-.21, .21]) k.at(x, R + .022, -1.14, () => { k.plate([[0, .11], [.045, .03], [.035, -.05], [0, -.09], [-.035, -.05], [-.045, .03]], .014, { b: .004 }); k.at(-.03, .02, -.02, () => k.rod(.014, .06, { axis: 'x', n: 7, b: 0 })) })
  if (filter) k.at(0, R + .02, -.726, () => { k.lathe([[.345, 0], [.345, .012], [.3, .02], [.27, .02]], { n: 30, hi: [1] }); k.lathe([[.27, .01], [.27, .05], [.26, .056], [.25, .05]], { n: 26, hi: [1] }); k.lathe([[.255, .03], [.19, .034]], { n: 24, m: 'ink' }); k.lathe([[.19, .02], [.18, .055], [.12, .078], [0, .086]], { n: 22, soft: true }) })
  k.at(0, R + .006, -1.345, () => { k.at(-.58, .012, 0, () => k.rod(.011, 1.16, { axis: 'x', n: 6, b: 0 })); k.one(() => { for (const x of [-.5, .5]) k.at(x, .012, 0, () => box(k, .09, .034, .045, { b: .005 })) }) })
  if (net) {
    const L = [[-1.375, R + .004], [-1.395, R + .06], [-1.44, R + .11], [-1.51, R + .138], [-1.6, R + .145], [-1.99, R + .145], [-1.998, R + .0]], n = L.length, Y = .645; bent(k, L, -Y, Y, .01, { m: 'frame', soft: false })
    k.one(() => { for (let i = -7; i <= 7; i++) if (i % 4) k.tube(L.slice(0, 6).map(([z, y]) => [i * .0855, y + .004, z]), .0055, { n: 3, m: 'metal', step: 1 }); for (let i = 0; i < 9; i++) k.at(0, L[4][1] + .004, -1.55 - i * .05, () => brick(k, Y * 2, .006, .008, { m: 'metal' })); for (const [z, y] of L.slice(1, 4)) k.at(0, y + .006, z + .004, () => brick(k, Y * 2, .007, .008, { m: 'metal' })) })
    for (const x of [-.645, -.36, 0, .36, .645]) bent(k, L.map(([z, y]) => [z + (z > -1.5 ? .006 : 0), y + .012]), x - .016, x + .016, .014, {})
  }
  // plates over the gearbox
  for (const x of [-.18, .18]) k.at(x, R - .004, -2.1, () => { k.plate([[0, .1], [.05, .05], [.05, -.05], [0, -.1], [-.05, -.05], [-.05, .05]], .012, { b: .004 }); for (const q of [.07, -.07]) k.at(0, .01, q, () => k.lathe([[.014, 0], [0, .014]], { n: 6 })) })
}
/** The back: a row of bolts below the slope, sledge hammer and crowbar held on the slope by two clamps, seams. */
export function btTail(k, { tools = true } = {}) {
  const P = []; for (let i = 0; i < 13; i++) P.push(btSlope(-.76 + i * 1.52 / 12, .93)[0]); studsAt(k, P, [0, .823, -.567], .013); studsAt(k, Array.from({ length: 11 }, (_, i) => [-.72 + i * .144, .705, -2.592]), [0, .1, -.99], .013)
  seam(k, [-.81, 1.2, -2.642], [.81, 1.2, -2.642], [0, .1, -.99], .01)
  if (tools) { at(k, btSlope(-.03, .35), () => { k.at(-.5, .035, 0, () => k.rod(.017, .98, { axis: 'x', m: 'trim', n: 7 })); k.at(.49, .035, 0, () => box(k, .07, .075, .2, { m: 'frame', b: .012 })) }); at(k, btSlope(0, .66), () => { k.at(-.62, .03, 0, () => k.rod(.013, 1.22, { axis: 'x', m: 'frame', n: 6 })); pipe(k, [[-.62, .03, 0], [-.68, .03, .01], [-.69, .03, .05]], .013, 'frame', 6) }); k.one(() => { for (const x of [-.3, .28]) at(k, btSlope(x, .5), () => { k.at(0, .03, 0, () => brick(k, .03, .055, .24)) }) }) }
}

// ================================================================ the conical turret of 1937
// Its frame: y = 0 is the roof of the hull, x = 0, z = 0 the middle of the ring.
const ROOF = z => .671 - Math.max(0, -.53 - z) * .0994
/** The corners of the flat part of a side, s: 1 left, -1 right: for a number. */
export const btWall = s => [[s * .628, .124, -.3], [s * .455, .124, -1.02], [s * .342, .626, -.94], [s * .5, .671, -.17]]
/** The wall of the cone at the height y and the angle a (0 = forward, PI / 2 = left): [place, the way it looks]. */
export const btCone = (a, y, d = 0) => { const r = .755 - y * .328, c = .95, t = .311; return [[Math.sin(a) * (r + d * c), y + d * t, Math.cos(a) * (r + d * c)], [Math.sin(a) * c, t, Math.cos(a) * c]] }
/** The turret: a cone with a long niche behind it, strips where both are joined, slits, plugs, the plate at the back. Returns the id of the niche. */
export function btTurret(k, { back = true } = {}) {
  k.lathe([[.78, -.012], [.78, .006], [.756, .012]], { n: 40 }); k.lathe([[.755, .004], [.54, .66], [.53, .671], [0, .671]], { n: 48, hi: [1], soft: false })
  const low = [[0, -1.178], [.2, -1.175], [.345, -1.14], [.44, -1.03], [.625, -.3], [.55, -.05]], top = [[0, -1.052], [.2, -1.05], [.285, -1.015], [.34, -.93], [.49, -.2], [.4, .05]], cut = P => [...P].reverse().concat([]), S = (P, y) => A.slice([[0, P[5][1]], ...cut(P).slice(0, 5), [0, P[0][1]]], y)
  A.shell(k, [S(low.map(([x, z]) => [Math.max(0, x - .02), z + .015]), .118), S(low, .13), S(top, (x, z) => ROOF(z) + .004)], { b: .016 }); const id = k.piece
  k.at(0, .05, -.72, () => k.lathe([[.3, 0], [.3, .07]], { n: 20, m: 'frame' }))
  k.mirror(s => {
    // the strip over the joint
    const p = btCone(PI / 2 + .435, .01)[0], q = btCone(PI / 2 + .32, .655)[0]; beam(k, p, q, .012, .085, { up: [-.35, 0, .94], b: .003 })
    const wall = (da, y, fn) => at(k, btCone(PI / 2 - .02 + da, y), fn); wall(0, .435, () => { k.plate(A.oblong(.15, .05, .02), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .11, .004, .022, { m: 'ink' })) }); wall(.0, .29, () => k.lathe([[.036, 0], [.034, .012], [.02, .026], [0, .03]], { n: 12 }))
    k.one(() => { for (const [a, y] of [[-.17, .435], [.17, .435], [-.055, .49], [.055, .49], [-.055, .375], [.055, .375]]) wall(a, y, () => k.lathe([[.014, 0], [.01, .01], [0, .012]], { n: 6 })) })
    k.at(.447, .671, .03, () => ringEye(k))
  })
  if (back) put(k, [0, .385, -1.117], [0, .243, -.97], () => { k.plate([[-.205, -.24], [.205, -.24], [.185, .25], [-.185, .25]], .014, { b: .004 }); for (const x of [-.165, .165]) for (const z of [-.2, .2]) k.at(x, .013, z, () => k.lathe([[.013, 0], [0, .012]], { n: 6 })); k.at(0, .012, .1, () => k.lathe([[.045, 0], [.045, .012], [.03, .024], [0, .03]], { n: 14 })) })
  return id
}
/** The roof: a round lid on the right that opens to the back and a long one on the left that opens to the front, two tall periscopes, the dome of the fan, the socket of the aerial. whip: how long the aerial is, 0: none. */
export function btRoof(k, { whip = .75 } = {}) {
  const Y = .671
  k.at(-.212, Y, -.225, () => { k.plate(oval(.25, .25, 26), .022, { b: .006 }); k.at(0, .02, 0, () => k.plate(oval(.225, .225, 24), .012, { b: .005 })); k.at(.0, .03, .14, () => k.lathe([[.04, 0], [.04, .01], [.02, .016], [0, .016]], { n: 10 })) ; k.at(0, .02, -.26, () => { for (const x of [-.1, .1]) k.at(x, 0, .06, () => box(k, .034, .03, .16, { b: .006 })); k.at(-.14, .01, 0, () => k.rod(.014, .28, { axis: 'x', m: 'metal', n: 6 })) }) })
  k.at(.266, Y, -.27, () => { k.plate(A.oblong(.4, .55, .17, 5), .022, { b: .006 }); k.at(0, .02, 0, () => k.plate(A.oblong(.36, .51, .155, 5), .012, { b: .005 })); k.at(0, .03, -.15, () => k.lathe([[.04, 0], [.04, .01], [.02, .016], [0, .016]], { n: 10 })); k.at(0, .02, .29, () => { for (const x of [-.1, .1]) k.at(x, 0, -.06, () => box(k, .034, .03, .16, { b: .006 })); k.at(-.14, .01, 0, () => k.rod(.014, .28, { axis: 'x', m: 'metal', n: 6 })) }) })
  k.at(-.35, Y, .215, () => towerScope(k)); k.at(.27, Y, .215, () => towerScope(k)); k.at(0, Y, .215, () => { k.lathe([[.125, 0], [.125, .014], [.11, .03], [.05, .05], [0, .055]], { n: 20, soft: true }); k.lathe([[.014, .05], [.014, .062], [0, .062]], { n: 7 }) })
  k.at(.18, ROOF(-.66), -.66, () => { k.lathe([[.085, 0], [.082, .012], [.074, .014], [.07, .125], [.06, .13], [.056, .1]], { n: 16, hi: [3] }); k.lathe([[.056, .1], [0, .1]], { n: 12, m: 'ink' }); if (whip) k.lathe([[.018, .06], [.014, .17], [.006, .2], [.0045, whip], [0, whip]], { n: 5, m: 'frame' }) })
  k.at(0, ROOF(-.93), -.93, () => ringEye(k)); studsAt(k, [[.33, Y, .46], [-.1, Y, .44], [.1, ROOF(-.6), -.6], [-.1, ROOF(-.6), -.6]], [0, 1, 0], .012)
  seam(k, [-.38, ROOF(-.53), -.54], [.38, ROOF(-.53), -.54], [0, 1, 0], .01)
}
/** The turret with its gun on the hull; returns { tur, g } and sets rig.main. */
export function bt45(rig, ringZ = BT.ring, roof = BT.roof) {
  const tur = rig.node(null, [0, roof * M, ringZ * M]), g = rig.node(tur, [0, .348 * M, .62 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gun45(k))), mouth: [[0, 0, 1.457 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); return { tur, g }
}

// ================================================================ the tanks
/** BT-7 of the Kharkov works, built 1937-38, tank "217" of summer 1941: the turret is a cone with a long niche, the thin 45 mm gun in its round cheek, two tall periscopes, a nose that narrows to a point between broad drooping mudguards, four big rubber-tyred wheels a side with no rollers. */
models['su-bt-7'] = { family: 'su-bt', real: true, paint: GREEN, build(rig) {
  btGear(rig); rig.add('body', null, k => real(k, () => { btHull(k); btRivets(k); btGuards(k); btBoxes(k); btFace(k); btDeck(k); btTail(k) }))
  const { tur } = bt45(rig)
  rig.add('turret', tur, k => { let id; real(k, () => { id = btTurret(k); btRoof(k); k.at(0, .348, .62, () => { cheek45(k); for (const s of [1, -1]) studsAt(k, [[s * .452, .165, -.06], [s * .468, 0, -.03], [s * .452, -.165, -.06]], [s * .55, 0, .83], .016) }) }); for (const s of [1, -1]) t34Number(k, '217', btWall(s), [.5, .56], .25, { s, on: id, wide: .125 * M, w: .036 * M, gap: .045 * M }) })
  return { tur }
} }

// ================================================================ the short 76 mm gun KT-28 and the round turret of the BT-7A
/** The DT machine gun as a whole, 1.15 m long, along +Z, its middle at 0: shoulder stock, pistol grip, flat drum on top, ribbed barrel with its cone. */
export function dtGun(k) {
  k.at(0, 0, -.02, () => box(k, .05, .075, .3, { m: 'frame', b: .008 })); k.at(0, .05, .02, () => k.lathe([[.09, 0], [.092, .01], [.092, .05], [.085, .06], [0, .062]], { m: 'frame', n: 18, hi: [2] })); lz(k, [[.026, .12], [.026, .2], [.021, .21], [.021, .42], [.014, .43], [.013, .56], [.022, .57], [.024, .6], [0, .598]], { m: 'frame', n: 10 })
  k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, .23 + i * .03, () => lz(k, [[.027, 0], [.027, .012]], { m: 'frame', n: 8 })) }); pipe(k, [[0, .02, -.16], [0, .01, -.3], [0, .0, -.42]], .011, 'metal', 6); pipe(k, [[0, .05, -.44], [0, .0, -.42], [0, -.06, -.44]], .013, 'trim', 6); k.at(0, -.075, -.12, () => box(k, .03, .11, .04, { m: 'trim', b: .006 }), [-.3, 0, 0])
}
/**
 * What moves with the KT-28 (L/16.5): a thick plate with bevelled edges, the short stepped barrel that lies on the open box of its brake. y = 0, z = 0: the trunnions. off: how far the plate reaches to the left and right of the gun; end: the muzzle.
 */
export function kt28(k, { off = [.27, .24], up = .15, low = .34, end = .714, face = .18 } = {}) {
  const [a, b] = off, c = .05, R = (z, d) => [[-b + d, up - d], [a - d, up - d], [a - d, -low + d], [-b + d, -low + d]].map(([x, y]) => [x, y, z]); skin(k, [R(-.02, 0), R(face - c, 0), R(face, c)], { hi: (i, j) => i === 1 && j !== 2 })
  // the sight on the left and two heads of screws
  put(k, [a - .085, -.02, face], [0, 0, 1], () => { k.plate(A.oblong(.07, .11, .03), .012, { b: .004 }); k.at(0, .012, 0, () => k.plate(A.oblong(.04, .08, .018), .003, { m: 'ink', b: 0 })) }); k.one(() => { for (const [x, y] of [[-b + .06, up - .07], [-b + .06, -low + .08], [a - .07, -low + .08]]) put(k, [x, y, face], [0, 0, 1], () => k.lathe([[.014, 0], [0, .012]], { n: 6 })) })
  // the box: two walls, a floor, a plate in front, a clamp on each side
  const y0 = -.235, y1 = -.055, w = .16, z1 = end - .04; for (const s of [1, -1]) { k.at(s * w, (y0 + y1) / 2, (face + z1) / 2, () => box(k, .016, y1 - y0, z1 - face, { b: .004 })); k.at(s * (w + .02), y1 - .03, z1 - .07, () => { box(k, .03, .035, .13, { b: .006 }); k.at(0, 0, -.1, () => lz(k, [[0, 0], [.012, 0], [.012, .05], [0, .05]], { n: 6, m: 'metal' })) }) }
  k.at(0, y0, (face + z1) / 2, () => box(k, w * 2 + .016, .014, z1 - face, { b: .004 })); k.at(0, (y0 + y1) / 2 - .012, z1, () => box(k, w * 2 + .03, y1 - y0 + .01, .016, { b: .004 })); k.at(0, y1 - .03, (face + z1) / 2, () => brick(k, w * 2 - .02, .006, z1 - face, { m: 'frame' }))
  for (const s of [1, -1]) k.at(s * .085, y1 - .03, face, () => lz(k, [[.036, 0], [.036, z1 - face - .03], [0, z1 - face - .03]], { n: 10, m: 'metal' }))
  lz(k, [[.1, face - .01], [.1, face + .03], [.09, face + .05]], { n: 20, hi: [1] }); k.moving('recoil', [0, 0, face], () => A.barrel(k, [[face, .082], [face + .115, .08], [face + .12, .068], [end - .05, .06], [end - .048, .066], [end, .066]], { n: 18, bore: .038 }))
}
/** What stands still around the KT-28: a box between the round wall and the gun's plate, bolted flanges on both sides with their brackets. f: its front face, y0 and y1: its height, all in the frame of the turret. */
export function ktFrame(k, { f = .822, y0 = .15, y1 = .655 } = {}) {
  A.prism(k, [[f - .27, y1], [f, y1], [f, y0], [f - .27, y0]].map(([z, y]) => [z, y, .4]), { b: .006 }); const h = y1 - y0
  for (const [x, w] of [[.39, .16], [-.28, .13]]) { k.at(x, (y0 + y1) / 2, f - .05, () => box(k, w, h, .13, { b: .008 })); k.one(() => { for (let i = 0; i < 5; i++) put(k, [x + Math.sign(x) * w * .28, y0 + .04 + i * (h - .08) / 4, f + .015], [0, 0, 1], () => k.lathe([[.013, 0], [0, .012]], { n: 6 })) }); for (const y of [y0 + .135, y1 - .135]) panel(k, [[x - Math.sign(x) * .02, y, f + .012], [x - Math.sign(x) * .02, y, f + .13], [x + Math.sign(x) * .035, y, f + .012]], { out: [0, 1, 0], th: .012 }) }
}
/** The corners of the round turret of the BT-7A seen from above, left half, from front to back. */
const EGG = (() => { const P = [[0, .78]]; for (let i = 1; i <= 12; i++) { const a = i / 12 * (PI / 2 + .09); P.push([Math.sin(a) * .78, Math.cos(a) * .78]) } return [...P, [.69, -.6], [.655, -.69], [.29, -1.1], [.23, -1.15], [0, -1.155]] })()
/** The turret of the BT-7A: upright walls, the long niche, strips over its joints, the thick frame around the gun, the ball mount on the right. */
export function btRoundTurret(k) {
  const H = .7255, F = .141, S = y => A.slice(EGG, y)
  k.lathe([[.8, -.01], [.8, .008], [.78, .012]], { n: 40 }); A.shell(k, [S(F), S(H)], { b: .012 }); k.lathe([[.78, .004], [.78, F]], { n: 52 })
  const wall = (x, z, n, y0, y1, w, o = .008) => put(k, [x, (y0 + y1) / 2, z], n, () => box(k, w, .018, y1 - y0, { b: .003 }))
  k.mirror(s => {
    wall(.784, .0, [1, 0, .0], .01, H - .01, .05); wall(.694, -.6, [.965, 0, -.26], F + .01, H - .01, .05)
    k.one(() => { for (const y of [.25, .4, .55, .67]) for (const [x, z, n] of [[.79, .012, [1, 0, 0]], [.79, -.012, [1, 0, 0]], [.7, -.588, [.965, 0, -.26]], [.697, -.613, [.965, 0, -.26]]]) put(k, [x, y, z], n, () => k.lathe([[.008, 0], [0, .008]], { n: 5 })) })
    const a = PI / 2 - .46, N = [Math.sin(a), 0, Math.cos(a)], P = (da, y) => [[Math.sin(a + da) * .78, y, Math.cos(a + da) * .78], [Math.sin(a + da), 0, Math.cos(a + da)]]
    if (s > 0) { at(k, P(0, .5), () => { k.plate(A.oblong(.14, .045, .018), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .1, .004, .02, { m: 'ink' })) }); at(k, P(0, .41), () => k.lathe([[.032, 0], [.03, .012], [.018, .024], [0, .027]], { n: 12 })) } else { const b = .18; at(k, P(b, .5), () => { k.plate(A.oblong(.14, .045, .018), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .1, .004, .02, { m: 'ink' })) }); at(k, P(b, .39), () => k.lathe([[.032, 0], [.03, .012], [.018, .024], [0, .027]], { n: 12 })) }
    k.at(.5, H, .3, () => ringEye(k, .03))
  })
  ktFrame(k)
  // the machine gun in its round housing, which looks straight ahead out of the wall
  k.at(-.49, .4, 0, () => { lz(k, [[.172, .35], [.172, .7], [.166, .72], [.15, .726], [.135, .726], [.12, .705], [.11, .7]], { n: 26, hi: [2] }); k.one(() => ring(8, a => k.at(Math.sin(a) * .15, Math.cos(a) * .15, .726, () => lz(k, [[.012, 0], [0, .01]], { n: 6 })))); lz(k, [[.118, .695], [.11, .735], [.085, .765], [.045, .782], [0, .785]], { n: 20, soft: true }); k.at(.0, .0, .76, () => dt(k, .3)); k.at(.045, .045, .775, () => lz(k, [[.011, 0], [0, .002]], { n: 7, m: 'ink' })) })
  // the back: a flat plate with the second machine gun
  put(k, [0, .43, -1.15], [0, 0, -1], () => { k.plate(rect(.42, .55), .014, { b: .005 }); k.one(() => { for (const x of [-.19, .19]) for (let i = 0; i < 5; i++) k.at(x, .014, -.22 + i * .11, () => k.lathe([[.009, 0], [0, .008]], { n: 5 })) }); k.at(0, .013, .04, () => dtMount(k, { r: .145, gun: .34 })) })
  return k.piece
}
/** The roof: a plain round lid on the left, the ring with the anti-aircraft machine gun on the right, periscopes, eye. gun: with the DT on its mount. */
export function btRoundRoof(k, { gun = true } = {}) {
  const Y = .7255
  k.at(.33, Y, -.22, () => { k.lathe([[.275, 0], [.275, .018], [.255, .03], [.24, .03]], { n: 28, hi: [1] }); k.lathe([[.24, .024], [.238, .038], [0, .044]], { n: 26, hi: [0] }); k.at(0, .03, -.27, () => { for (const x of [-.09, .09]) k.at(x, 0, .05, () => box(k, .034, .026, .14, { b: .005 })); k.at(-.12, .0, 0, () => k.rod(.014, .24, { axis: 'x', m: 'metal', n: 6 })) }); k.at(0, .04, .08, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06))) })
  k.at(-.33, Y, -.19, () => {
    k.lathe([[.325, 0], [.325, .02], [.3, .024], [.3, .05], [.32, .056], [.32, .075], [.27, .078], [.262, .05]], { n: 32, hi: [1, 5] }); k.lathe([[.262, .05], [.258, .062], [0, .068]], { n: 26, hi: [0] }); k.at(0, .066, -.08, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06)))
    // the mount: a foot on the ring, a toothed sector, an arm with the cradle
    k.at(0, .075, .29, () => { box(k, .09, .11, .09, { b: .01 }); k.at(-.012, .05, -.02, () => A.prism(k, [[.02, 0], [.05, .06], [.02, .15], [-.05, .17], [-.1, .13], [-.08, .05], [-.05, 0]], { w: .024, b: .004 })); k.at(.03, .06, .01, () => lx(k, [[0, -.04], [.034, -.04], [.034, .03], [0, .03]], { n: 12 })); beam(k, [.03, .06, .01], [.02, .22, -.1], .045, .05); k.at(.0, .23, -.11, () => box(k, .1, .05, .07, { b: .008 })) })
    k.at(.06, .055, -.31, () => { box(k, .07, .05, .06, { b: .008 }); beam(k, [0, .02, 0], [0, .1, -.07], .02, .03) })
    if (gun) k.at(0, .375, .16, () => dtGun(k), [-.16, 0, 0])
  })
  k.at(.4, Y, .43, () => { k.lathe([[.1, 0], [.1, .02], [.085, .03], [.06, .034]], { n: 18, hi: [1] }); k.one(() => ring(4, a => k.at(Math.sin(a) * .082, .028, Math.cos(a) * .082, () => k.lathe([[.012, 0], [0, .012]], { n: 6 })))); k.lathe([[.06, .03], [.06, .15], [.066, .155], [.066, .175], [.036, .24], [0, .24]], { n: 16, hi: [2] }) })
  k.at(-.06, Y, .44, () => { k.lathe([[.11, 0], [.11, .014], [.09, .032], [.04, .046], [0, .05]], { n: 20, soft: true }) }); k.at(.1, Y, .3, () => { box(k, .09, .09, .05, { b: .01 }); k.at(0, .015, .026, () => brick(k, .055, .04, .004, { m: 'glass' })) }); k.at(0, Y, -.95, () => ringEye(k, .03))
}
/** The long box for spare parts across the foot of the slope at the back, and the red tail lamps beside the filler boxes. */
export const btTailBox = k => {
  at(k, btSlope(0, .66), () => { k.plate(rect(1.5, .3), .125, { b: .006 }); k.at(0, .124, .005, () => k.plate(rect(1.52, .32), .016, { b: .005 })); for (const x of [-.5, 0, .5]) { k.at(x, .09, .157, () => box(k, .03, .075, .014, { m: 'frame', b: .003 })); k.at(x, .142, -.14, () => k.at(-.05, 0, 0, () => k.rod(.012, .1, { axis: 'x', n: 6, b: 0 }))) } })
  k.mirror(() => k.at(.745, BT.roof, -2.06, () => { box(k, .09, .2, .05, { b: .006 }); k.at(0, .11, -.02, () => { lz(k, [[.05, -.05], [.05, .02], [0, .02]], { n: 14 }); lz(k, [[0, -.056], [.042, -.05]], { n: 12, m: 'panel' }) }) }))
}

/** BT-7A of 1937-38, the artillery tank: the hull of the BT-7 with a taller round turret, upright walls, the short thick 76 mm gun on its open box, a machine gun in a round housing on its right, another in the back and one for aircraft on the roof. */
models['su-bt-7a'] = { family: 'su-bt', real: true, paint: GREEN, build(rig) {
  btGear(rig); rig.add('body', null, k => real(k, () => { btHull(k); btRivets(k); btGuards(k); btBoxes(k); btFace(k); btDeck(k); btTail(k, { tools: false }); btTailBox(k) }))
  const tur = rig.node(null, [0, BT.roof * M, BT.ring * M]), g = rig.node(tur, [.04 * M, .49 * M, .817 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => kt28(k))), mouth: [[0, 0, .714 * M]] }; rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  rig.add('turret', tur, k => real(k, () => { btRoundTurret(k); btRoundRoof(k) }))
  return { tur }
} }
