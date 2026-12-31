// The swimming Volkswagens: open cars in the shape of a boat, with a propeller that folds up behind.
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { coat, notek, patches } from './armour.js'
import { M, beam, bent, bow, box, brick, dashboard, foldedTop, headlamp, kit, mg42, pipe, put, real, roll, seam, seat, spareWheel, steeringWheel, stencil, tire, windscreen } from './rolling.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s)
const YELLOW = { main: '#bfa366', frame: '#3b352f', trim: '#8a5535', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const GREY = { ...YELLOW, main: '#727b82', frame: '#34332f', trim: '#a08e68', panel: '#a8412f', metal: '#8f9190' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 22, ...o })

// ---------------------------------------------------------------- the hull of a boat
/**
 * A bent skin through rows of points: round where it bends softly, with an edge where it bends more than crease (radians). R: rows of as many points [x, y, z], from one end of the body to the other. mid: a point inside the body, [x, y] of a line through it along Z, or [x, y, z].
 * th: it is an open sheet with this thickness, and inner is the colour of its inside; without th only the outer side is drawn. caps: closes the first and the last row (true, or a number below 1: a little smaller than the row, where another sheet goes on from it).
 */
export function husk(k, R, { m = 'main', mid = [0, .6], crease = .62, th = 0, inner = m, caps = [false, false], capM = m } = {}) {
  const n = R[0].length, F = R.slice(0, -1).map((r, i) => r.slice(0, -1).map((A, j) => { const N = cross(sub(R[i + 1][j + 1], A), sub(R[i + 1][j], r[j + 1])), c = mean([A, R[i + 1][j + 1]]); return dot(N, sub(c, [mid[0], mid[1], mid[2] ?? c[2]])) < 0 ? unit(N.map(x => -x)) : unit(N) }))
  // the points of the bow and the stern look forward and back: there the test above may fail, so a face takes the side of its neighbour
  for (const row of F) for (let j = 1; j < row.length; j++) if (dot(row[j], row[j - 1]) < -.3) row[j] = row[j].map(x => -x)
  const lim = Math.cos(crease), soft = (i, j, own) => { let v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) { const f = F[a]?.[b]; if (f && dot(f, own) > lim) v = add(v, f) } return unit(v) }
  const quad = (a, b, c, d, N, way) => { if (dot(cross(sub(c, a), sub(d, b)), way) < 0) { [a, b, c, d] = [d, c, b, a]; N = [N[3], N[2], N[1], N[0]] } k.quad(a, b, c, d, N) }
  const back = (i, j) => add(R[i][j], soft(i, j, F[Math.min(i, F.length - 1)][Math.min(j, n - 2)]), -th)
  k.one(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false })
    F.forEach((row, i) => row.forEach((f, j) => {
      const at = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], N = at.map(([a, b]) => soft(a, b, f)); quad(...at.map(([a, b]) => R[a][b]), N, f)
      if (th) { k.s = SLOTS.indexOf(inner); quad(...at.map(([a, b]) => back(a, b)), N.map(v => v.map(x => -x)), f.map(x => -x)); k.s = SLOTS.indexOf(m) }
    }))
    if (th) for (const j of [0, n - 1]) for (let i = 0; i + 1 < R.length; i++) { const a = R[i][j], b = R[i + 1][j], w = unit(sub(a, R[i][j ? n - 2 : 1])); quad(a, b, back(i + 1, j), back(i, j), [w, w, w, w], w) }
    k.s = SLOTS.indexOf(capM)
    for (const [e, on] of caps.entries()) if (on) { const e0 = R[e ? R.length - 1 : 0], c = mean(e0), r = e0.map(p => add(c, sub(p, c), on === true ? 1 : on)), w = unit(sub(c, mean(R[e ? R.length - 2 : 1]))), z = [0, 0, Math.sign(w[2])]; r.forEach((p, j) => { const q = r[(j + 1) % r.length], N = cross(sub(p, c), sub(q, c)); if (Math.hypot(...N) < 1e-7) return; if (dot(N, z) > 0) k.tri(c, p, q, z); else k.tri(c, q, p, z) }) }
  })
}
/** One slice of a swimming car, its left half from the middle of the roof (or, open, from the rim) down to the keel. s: [z, height, half width of the shoulder, height of the fenders, half width there, half width below them, keel, how far the lower part is moved along Z]. */
const slice = ([z, top, w, belt, wb, wl, keel, d = 0], open) => {
  const r = Math.min(.07, (top - belt) * .6), up = [[0, top + .018], [w * .5, top + .014], [w * .84, top], [w * .965, top - r * .32], [w, top - r]], side = [[wb, belt + .012], [wl, belt - .045, .1], [wl - .012, lerp(keel, belt, .42), .55], [wl - .05, keel + .055, .9], [wl - .13, keel, 1], [0, keel - .008, 1]]
  return [...(open ? [[w - .004, top], [w, top - r]] : up), ...side].map(([x, y, t = 0]) => [x, y, z + d * t])
}
const whole = half => [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]
/** The boat: front (bow and hood, closed), well (open, you look into it), rear (the engine's deck and the stern, closed). Each is a list of slices from front to back. It returns the line of the belt behind the wheel, for the seam of the engine cover. */
function boat(k, { front, well, rear }, inner) {
  const S = (l, open) => l.map(s => whole(slice(s, open))), mid = [0, .62]
  k.one(() => { husk(k, S(front), { mid, caps: [true, .965] }); husk(k, S(well, true), { mid, th: .02, inner }); husk(k, S(rear), { mid, caps: [.965, true] }) })
  const tail = rear.filter(s => s[0] < rear[0][0] - .68)
  return tail.map(s => [s[4] + .004, s[3] + .012, s[0]])
}
/** The fenders of a swimming car in one piece with the sill between them, on both sides. line: [[z, y, inside, outside]...] from front to back. */
export function wingLine(k, line) { k.mirror(() => { bent(k, line.map(p => [p[0], p[1]]), 0, 1, .018, { soft: true, wide: line.map(p => [p[2], p[3]]) }); const e = line[line.length - 1]; k.at((e[2] + e[3]) / 2, e[1] - .02, e[0], () => box(k, e[3] - e[2], .04, .014, { b: 0 })) }) }

// ---------------------------------------------------------------- what belongs to it
/** The pressed wheel of the Volkswagen field cars on its cross-country tyre: a dish with a raised ring, five bolts and the hub. cap: the smooth round cap of the first cars instead. */
export const vwWheel = cap => (k, r, w) => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .58, n: 21 }); lx(k, [[0, -h * .5], [q, -h * .7]], { m: 'frame' })
  lx(k, [[q, h * .5], [q * 1.04, h * .78], [q * .96, h * .84], [q * .9, h * .7], [q * .84, h * .08], [q * .66, h * .02], [q * .56, h * .3], [q * .46, h * .36], [q * .4, h * .3], ...(cap ? [[q * .4, h * .42], [q * .33, h * .62], [q * .18, h * .76], [0, h * .8]] : [[q * .3, h * .3], [q * .27, h * .62], [q * .2, h * .72], [q * .12, h * .74], [q * .1, h * .92], [0, h * .94]])], { m: 'main', hi: [1, 6] })
  k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; k.at(h * (cap ? .3 : .3), Math.cos(a) * q * (cap ? .48 : .38), Math.sin(a) * q * (cap ? .48 : .38), () => lx(k, [[r * .036, 0], [r * .032, r * .035], [0, r * .04]], { n: 6, m: 'metal' })) } for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(h * .06, Math.cos(a) * q * .75, Math.sin(a) * q * .75, () => lx(k, [[r * .03, 0], [0, .002]], { n: 7, m: 'ink' })) } })
}
/** The wheels with what holds them: arms from the hull, brake drums, half shafts. base: half the wheelbase. */
function running(rig, base, r, cap) {
  roll(rig, [[.615, base, r, .165], [.615, -base, r, .165]], vwWheel(cap))
  rig.add('drive', null, k => real(k, () => k.mirror(() => { for (const s of [1, -1]) {
    const z = s * base; k.at(.3, r, z, () => k.rod(.03, .26, { axis: 'x', m: 'frame', n: 8 })); k.at(.5, r, z, () => lx(k, [[0, -.03], [.115, -.03], [.125, 0], [.125, .05], [0, .05]], { n: 16 }))
    if (s > 0) for (const y of [.045, .175]) { k.at(.3, r + y, z - .16, () => k.rod(.045, .16, { axis: 'x', n: 10 })); beam(k, [.48, r + y, z - .17], [.5, r + y * .6, z + .02], .05, .075) } else { k.at(.4, r + .12, z + .34, () => lx(k, [[0, -.06], [.085, -.06], [.085, .06], [.05, .08], [0, .08]], { n: 14 })); beam(k, [.47, r + .1, z + .34], [.5, r, z], .035, .1) }
  } })))
}
/** The propeller with its ring on the arm that is tipped up behind: its foot is at [0, 0, 0], on the stern. */
export function propeller(k, tilt = .16) {
  // the socket on the stern where the shaft goes in when it hangs down
  k.at(0, -.13, .0, () => { k.lathe([[.075, .03], [.075, -.02], [.055, -.035], [0, -.035]].reverse(), { axis: 'z', n: 12, hi: [1] }); k.lathe([[.032, -.037], [0, -.039]].reverse(), { axis: 'z', n: 10, m: 'ink' }) })
  for (const s of [1, -1]) k.at(s * .09, 0, .01, () => { k.lathe([[0, -.03], [.045, -.03], [.045, .03], [0, .03]], { axis: 'x', n: 12 }); k.at(0, .0, .03, () => box(k, .04, .07, .08, { b: .008 })) })
  k.at(0, 0, -.015, () => {
    k.at(0, 0, 0, () => k.rod(.022, .2, { axis: 'x', m: 'metal', n: 8 })); k.at(-.1, 0, 0, () => k.rod(.022, .2, { axis: 'x', m: 'metal', n: 8 }))
    // the arm: a flat casing with the chain in it
    k.at(0, 0, -.05, () => k.loft([{ y: -.05, p: rect(.12, .05, .015) }, { y: .02, p: rect(.15, .06, .02) }, { y: .3, p: rect(.1, .055, .02) }, { y: .46, p: rect(.075, .05, .015) }, { y: .5, p: rect(.04, .035, .01), hi: true }])); k.one(() => { for (let i = 0; i < 6; i++) for (const s of [1, -1]) k.at(s * lerp(.06, .035, i / 5), .03 + i * .078, -.081, () => k.lathe([[.009, .0], [0, -.008]].reverse(), { axis: 'z', n: 5, m: 'metal' })) })
    // the ring, open below, on its plate; the screw in it
    k.at(0, .3, .02, () => {
      k.lathe([[.196, -.045], [.206, -.045], [.206, .045], [.196, .045], [.196, -.045]], { axis: 'z', n: 26, hi: [1] }); k.lathe([[0, -.06], [.03, -.05], [.036, .0], [.026, .05], [0, .07]], { axis: 'z', n: 10, m: 'metal' })
      for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => k.at(0, .1, 0, () => k.at(0, 0, 0, () => k.plate([[-.022, -.075], [.022, -.075], [.06, -.01], [.052, .05], [.0, .085], [-.052, .05], [-.06, -.01]], .012, { m: 'metal', b: .003, low: true }), [PI / 2, 0, 0]), [0, .5, 0]), [0, 0, i / 3 * PI * 2 + .5])
    })
  }, [-tilt, 0, 0])
}
/** The silencer across the engine's deck on two legs, half: half its length, with the pierced sheet that keeps hands off it. Its middle at 0, y: down to the deck. */
export function silencer(k, half, y, { cover = true } = {}) {
  k.at(-half, 0, 0, () => { lx(k, [[0, 0], [.05, 0], [.066, .02], [.066, half * 2 - .02], [.05, half * 2], [0, half * 2]], { m: 'frame', n: 16 }); lx(k, [[0, half * 2], [.026, half * 2], [.026, half * 2 + .1], [.018, half * 2 + .1], [0, half * 2 + .08]], { m: 'frame', n: 9 }) })
  for (const s of [1, -1]) pipe(k, [[s * half * .84, -y - .02, -.01], [s * half * .84, -.03, 0]], .026, 'frame', 8)
  if (cover) { const a = bow([0, 0], .088, 1.25, -1.25, 7); bent(k, a, -half * .8, half * .8, .008, { soft: true }); k.one(() => { for (let i = 0; i < 12; i++) for (const t of [-.75, -.25, .25, .75]) put(k, [(i - 5.5) / 6 * half * .78, Math.cos(t) * .0885, Math.sin(t) * .0885], [0, Math.cos(t), Math.sin(t)], () => brick(k, .03, .004, .02, { m: 'ink' })) }) }
}
/** A paddle along +Z, its grip at 0, l long, lying on a wall (Y out of it). */
export function paddle(k, l = 1.45, m = 'trim') {
  k.at(0, .02, 0, () => { k.lathe([[0, 0], [.022, .01], [.024, .06], [.016, .1], [.016, l * .5], [.012, l * .56]], { axis: 'z', m, n: 8 }); k.at(0, 0, 0, () => k.loft([[l * .42, .018, .02], [l * .56, .035, .018], [l * .72, .075, .014], [l * .92, .085, .012], [l, .06, .01]].map(([y, a, b]) => ({ y, p: rect(a * 2, b, .004) })), { m }), [PI / 2, 0, 0]) })
}
/** The number of the army on a plate, w wide: white with black figures, looking along Y. */
export function numberPlate(k, text, w = .36, h = .095) { k.at(0, .006, 0, () => { box(k, w, .012, h, { m: 'accent', b: .002 }); const id = k.piece; k.at(0, .007, 0, () => stencil(k, text, h * .66, { m: 'ink', on: id })) }) }

/** What both cars have inside: the board, the wheel at the left, levers, two seats in front, a bench behind, the bent tube to hold on to. y: the rim, floor; z: where the board, the front seats and the bench stand. */
function inside(k, { y, floor, z: [zb, zf, zr], w = .57 }) {
  k.at(0, floor, (zb + zr + .06) / 2, () => box(k, 1.04, .02, zb - zr - .06, { m: 'frame', b: 0 })); k.at(0, floor + .07, (zb + zr) / 2 + .1, () => box(k, .17, .14, zb - zr, { m: 'main', b: .03 }))
  k.at(0, y - .05, zb - .03, () => dashboard(k, 1.06, .15, { dials: 3, at: .22 })); k.at(.29, y + .1, zb - .22, () => steeringWheel(k, .2, { tilt: .62, column: .45 }))
  for (const [x, h] of [[.03, .34], [-.04, .22]]) { pipe(k, [[x, floor + .1, zb - .22], [x + .01, floor + .12 + h, zb - .3]], .01, 'metal', 5); k.at(x + .01, floor + .13 + h, zb - .3, () => k.lathe([[0, -.02], [.022, 0], [0, .02]], { m: 'frame', n: 8 })) }
  for (const s of [1, -1]) k.at(s * .28, floor, zf, () => seat(k, { w: .42, l: .42, h: y - floor - .38, back: .42, lean: .2 })); k.at(0, floor, zr, () => { k.at(0, (y - floor - .42) / 2, 0, () => box(k, .72, y - floor - .42, .34, { m: 'main', b: 0 })); k.at(0, y - floor - .4, 0, () => k.loft([{ y: 0, p: rect(1.02, .4, .04) }, { y: .06, p: rect(1.04, .42, .05) }, { y: .09, p: rect(.96, .34, .06), hi: true }], { m: 'frame' })); k.at(0, y - floor - .16, -.2, () => k.loft([{ y: -.03, p: rect(1.02, .36, .05) }, { y: .03, p: rect(1.02, .36, .06) }, { y: .055, p: rect(.95, .29, .06), hi: true }], { m: 'frame' }), [PI / 2 - .2, 0, 0]) })
  // the tube: up from the side, across behind the front seats
  pipe(k, [[w + .005, y - .03, zf + .1], [w, y + .06, zf + .06], [w - .03, y + .105, zf - .04], [w - .09, y + .11, zf - .22], [w - .2, y + .11, zf - .27], [0, y + .11, zf - .27], [.2 - w, y + .11, zf - .27], [.09 - w, y + .11, zf - .22], [.03 - w, y + .105, zf - .04], [-w, y + .06, zf + .06], [-w - .005, y - .03, zf + .1]], .019, 'main', 7)
}
/** The two caps of the petrol tanks on the hood. */
const cap = k => { k.lathe([[.07, 0], [.07, .02], [.058, .03], [.058, .045], [.05, .055], [0, .058]], { n: 14, hi: [1, 4] }); k.lathe([[.062, .03], [.064, .034], [.064, .042], [.06, .046]], { n: 14, m: 'rubber' }) }
/** A round lamp that shows red to the back, on its post. */
const tailLamp = (k, h = .13, red = 'trim') => { beam(k, [0, 0, .03], [0, h, 0], .03, .035); k.at(0, h, 0, () => { k.lathe([[0, .04], [.03, .035], [.045, .0], [.045, -.02], [.04, -.026]].reverse(), { axis: 'z', n: 14 }); k.lathe([[.04, -.022], [0, -.03]].reverse(), { axis: 'z', n: 14, m: red }) }) }
/** The canvas roof, folded down behind the bench, with its bows and the arms at the sides. at: [y, z] of the roll, front: [y, z] of the pin the arms turn on. */
function roofDown(k, w, [y, z], [py, pz], m) {
  k.at(0, y - .02, z, () => foldedTop(k, w, { r: .07, m })); k.mirror(() => { for (const [i, d] of [0, .05, .1].entries()) pipe(k, [[w / 2 + .012, py + d * .5, pz - i * .1], [w / 2 + .016, lerp(py, y, .5) + d * .7, (pz + z) / 2 - i * .04], [w / 2 + .012, y + .02 + d * .7, z + .02]], .012, 'main', 5); k.at(w / 2 + .012, py, pz, () => lx(k, [[0, -.01], [.026, -.01], [.026, .012], [0, .014]], { n: 10, m: 'metal' })) })
}

// ---------------------------------------------------------------- Type 166
const S166 = {
  front: [[1.775, .74, .34, .7, .41, .39, .635], [1.7, .762, .42, .7, .465, .425, .56], [1.52, .787, .465, .7, .52, .435, .41], [1.36, .81, .49, .7, .555, .42, .285], [1.05, .865, .53, .7, .6, .39, .255], [.8, .915, .565, .665, .62, .385, .25], [.68, .935, .578, .64, .63, .385, .25, -.2], [.62, .945, .583, .63, .635, .585, .25, -.17], [.42, .955, .59, .615, .64, .61, .25]],
  well: [[.42, .955, .59, .615, .64, .61, .25], [.32, .905, .597, .61, .645, .615, .25], [0, .905, .605, .605, .648, .615, .25], [-.3, .92, .603, .62, .645, .61, .25], [-.56, .945, .595, .67, .638, .585, .255, .17], [-.64, .957, .59, .695, .635, .4, .255, .18], [-.74, .985, .578, .745, .628, .385, .26]],
  rear: [[-.74, .985, .578, .745, .628, .385, .26], [-.95, 1.012, .575, .82, .622, .385, .28], [-1.2, 1.012, .57, .845, .616, .39, .31], [-1.36, .99, .565, .835, .612, .4, .335], [-1.43, .972, .56, .815, .607, .575, .345], [-1.58, .925, .545, .755, .594, .585, .365], [-1.73, .855, .505, .715, .557, .555, .4], [-1.82, .78, .44, .68, .485, .48, .445], [-1.88, .71, .33, .65, .37, .365, .5], [-1.9, .665, .22, .63, .25, .245, .54]],
}
// Type 166 with a machine gun: a small bathtub of a boat without doors, low and wide, its fenders in one wave from bow to stern, the spare wheel flat on the bow, two lamps on the fenders, the screen folded down in front of an MG 42, silencer and propeller tipped up behind, a paddle and a spade on its left side.
models['de-schwimmwagen-type-166'] = {
  family: 'de-kubelwagen', real: true, paint: YELLOW, paints: { dak: { main: '#cbb07c', panel: '#8b8a63', trim: '#8a5c3a' } },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.1, cover: .3, seed: 6, long: 1.4 })] : [patches({ size: 1.02, cover: .36, seed: 19, long: 1.25 }), patches({ size: .9, cover: .27, seed: 33, long: 1.15, m: 'trim' })]
    running(rig, 1.0, .35, false)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const belt = boat(k, S166); pipe(k, belt, .007, 'ink', 4); pipe(k, belt.map(([x, y, z]) => [-x, y, z]), .007, 'ink', 4)
      wingLine(k, [[1.73, .7, .42, .5], [1.6, .702, .48, .625], [1.42, .704, .53, .7], [1.2, .706, .57, .735], [.98, .7, .59, .74], [.8, .672, .61, .735], [.62, .637, .625, .72], [.4, .618, .63, .705], [0, .61, .635, .7], [-.32, .625, .635, .705], [-.52, .662, .63, .72], [-.68, .727, .625, .735], [-.85, .8, .62, .74], [-1.0, .84, .615, .74], [-1.2, .852, .61, .74], [-1.38, .842, .605, .735], [-1.47, .825, .6, .72]])
      // the rail around the bow and along the fenders; its number
      pipe(k, [[.71, .612, -.5], [.712, .612, 0], [.717, .622, .42], [.725, .67, .78], [.735, .705, 1.0], [.732, .712, 1.22], [.69, .712, 1.46], [.57, .712, 1.68], [.42, .712, 1.785], [0, .712, 1.8], [-.42, .712, 1.785], [-.57, .712, 1.68], [-.69, .712, 1.46], [-.732, .712, 1.22], [-.735, .705, 1.0], [-.725, .67, .78], [-.717, .622, .42], [-.712, .612, 0], [-.71, .612, -.5]], .013, 'main', 6)
      put(k, [-.27, .7, 1.812], [0, 0, 1], () => numberPlate(k, 'WH-1567', .34)); k.at(0, .56, 1.7, () => pipe(k, [[-.03, .03, 0], [-.03, .02, .06], [0, .01, .085], [.03, .02, .06], [.03, .03, 0]], .012, 'metal', 6)); seam(k, [.36, .47, 1.594], [-.36, .47, 1.594], [0, -.6, .8], .009)
      // on the bow: the spare wheel, the lamps with their covers, the caps of the tanks, the screen flat on the hood
      put(k, [0, .885, 1.43], [0, 1, .09], () => spareWheel(k, .35, .165, vwWheel(false))); k.at(0, .81, 1.43, () => box(k, .2, .08, .2, { b: .01 }))
      for (const s of [1, -1]) { k.at(s * .6, .83, 1.23, () => { headlamp(k, .088, { mask: true, foot: .03 }) }); k.at(s * .36, .888, .97, () => cap(k)) }
      k.at(0, .972, .56, () => windscreen(k, 1.08, .44, { panes: 1, bar: .036, fold: PI / 2 + .14 })); for (const s of [1, -1]) k.at(s * .52, .965, .54, () => box(k, .05, .07, .07, { b: .012 })); pipe(k, [[.6, .93, .5], [.7, 1.0, .52], [.7, 1.06, .52]], .009, 'metal', 5); k.at(.7, 1.12, .52, () => k.lathe([[0, .03], [.055, .015], [.062, -.01], [0, -.012]].reverse(), { axis: 'z', n: 14 }))
      inside(k, { y: .91, floor: .29, z: [.42, .0, -.55] })
      // the post of the gun on the board, at the right, with its stay
      k.at(-.33, 0, .42, () => { k.lathe([[.045, .94], [.03, .97], [.026, 1.1], [.04, 1.115], [.04, 1.135], [0, 1.135]], { n: 10 }); for (const s of [1, -1]) k.at(s * .045, 1.16, 0, () => box(k, .012, .08, .09, { m: 'frame', b: 0 })) }); beam(k, [-.33, 1.08, .4], [-.33, .84, .2], .025, .03)
      roofDown(k, 1.17, [1.0, -.8], [.93, -.36], 'panel')
      // on the engine's deck: the intake with its mesh, the silencer, handles and clasps
      k.at(0, 1.03, -.975, () => { box(k, .74, .05, .15, { b: .015 }); k.at(0, .026, 0, () => brick(k, .68, .004, .1, { m: 'ink' })); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .046, .03, 0, () => brick(k, .01, .008, .11)); for (const z of [-.025, .025]) k.at(0, .032, z, () => brick(k, .68, .008, .008)) }) })
      k.at(0, 1.16, -1.16, () => silencer(k, .5, .15)); pipe(k, [[-.08, .955, -1.53], [-.08, .985, -1.55], [.08, .985, -1.55], [.08, .955, -1.53]], .01, 'main', 5)
      for (const s of [1, -1]) { put(k, [s * .6, .73, -1.6], [s, .1, -.15], () => { box(k, .035, .02, .13, { m: 'main', b: .005 }); k.at(0, .015, .02, () => box(k, .05, .015, .03, { m: 'metal', b: .003 })) }); k.at(s * .655, .84, -1.42, () => tailLamp(k)); put(k, [s * .5, .53, -1.81], [s * .75, 0, -.65], () => { box(k, .05, .03, .09, { b: .008 }); pipe(k, [[-.02, .02, 0], [-.025, .07, -.01], [.025, .07, -.01], [.02, .02, 0]], .01, 'metal', 5) }) }
      for (const s of [1, -1]) seam(k, [s * .585, .6, -1.45], [s * .57, .53, -1.7], [s, -.05, -.12], .01)
      k.at(0, .6, -1.915, () => propeller(k, .1))
      // the left side: paddle and spade in their clasps
      put(k, [.65, .8, .1], [1, 0, 0], () => paddle(k, 1.5), [0, .07, -1]); put(k, [.655, .795, 1.02], [1, .05, 0], () => { k.at(0, .02, 0, () => { k.lathe([[0, 0], [.02, .01], [.018, .5], [0, .5]], { axis: 'z', m: 'trim', n: 7 }); k.at(0, .002, .6, () => k.plate([[-.075, -.13], [.075, -.13], [.08, .06], [.045, .13], [-.045, .13], [-.08, .06]], .014, { m: 'frame', b: .004 })) }) }, [0, 0, -1]); for (const [z, y] of [[-.06, .815], [-.5, .845], [.83, .795], [.56, .795]]) k.at(.672, y, z, () => box(k, .05, .055, .025, { m: 'frame', b: .006 }))
    })))
    const P = [-.33, 1.2, .42], tur = rig.node(null, P.map(x => x * M)); let at
    const g = rig.add('main', tur, k => real(k, () => { at = mg42(k) })); rig.main = { ...g, mouth: [at.map(x => x * M)] }
    return { tur }
  },
}

// ---------------------------------------------------------------- Type 128
const S128 = {
  front: [[1.755, .925, .33, .8, .4, .385, .73], [1.71, .985, .41, .8, .455, .42, .655], [1.6, 1.03, .47, .795, .52, .44, .53], [1.43, 1.055, .51, .79, .565, .43, .385], [1.2, 1.075, .535, .785, .6, .4, .325], [1.0, 1.095, .555, .77, .62, .39, .31], [.88, 1.11, .567, .745, .632, .39, .31, -.2], [.81, 1.118, .573, .73, .638, .59, .31, -.17], [.58, 1.135, .583, .7, .645, .615, .31]],
  well: [[.58, 1.135, .583, .7, .645, .615, .31], [.46, 1.098, .59, .69, .65, .62, .31], [0, 1.095, .6, .685, .655, .62, .31], [-.5, 1.1, .598, .695, .652, .615, .31], [-.76, 1.105, .592, .735, .645, .59, .315, .17], [-.84, 1.107, .588, .755, .642, .4, .315, .18], [-.94, 1.115, .58, .78, .635, .39, .32]],
  rear: [[-.94, 1.115, .58, .78, .635, .39, .32], [-1.2, 1.11, .575, .81, .625, .39, .345], [-1.44, 1.09, .568, .805, .617, .41, .375], [-1.52, 1.06, .56, .795, .612, .565, .385], [-1.64, .995, .54, .77, .595, .58, .41], [-1.76, .91, .49, .735, .55, .55, .445], [-1.84, .835, .42, .705, .475, .47, .5], [-1.885, .77, .31, .68, .36, .355, .555], [-1.905, .725, .2, .665, .24, .235, .6]],
}
// Type 128, the first swimming Volkswagen: the same boat with clearly more room between its wheels and higher, flatter sides, a blunt bow with the lamps up on the hood, round caps on the wheels, the screen up; unarmed, in dark grey. A pole in red and white for sounding the water lies along its right side, two pale paddles along its left.
models['de-schwimmwagen-type-128'] = {
  family: 'de-kubelwagen', real: true, paint: GREY, paints: { dak: { main: '#cbb07c', frame: '#3b352f' } },
  build(rig) {
    running(rig, 1.2, .345, true)
    const g = rig.add('body', null, k => real(k, () => {
      const belt = boat(k, S128); pipe(k, belt, .007, 'ink', 4); pipe(k, belt.map(([x, y, z]) => [-x, y, z]), .007, 'ink', 4)
      wingLine(k, [[1.7, .8, .43, .5], [1.6, .8, .49, .62], [1.46, .8, .54, .7], [1.3, .796, .58, .73], [1.1, .785, .605, .738], [.94, .76, .62, .735], [.78, .725, .63, .725], [.56, .705, .64, .712], [0, .697, .645, .705], [-.5, .705, .645, .71], [-.74, .735, .637, .725], [-.9, .775, .63, .735], [-1.06, .805, .623, .738], [-1.25, .815, .617, .738], [-1.42, .81, .61, .73], [-1.52, .795, .605, .72]])
      // the short rail around the bow, the ledge along the sides
      pipe(k, [[.66, .81, 1.54], [.54, .815, 1.7], [.4, .82, 1.79], [0, .82, 1.81], [-.4, .82, 1.79], [-.54, .815, 1.7], [-.66, .81, 1.54]], .013, 'main', 6); for (const s of [1, -1]) pipe(k, [[s * .725, .79, 1.2], [s * .73, .755, .92], [s * .715, .71, .62], [s * .71, .698, 0], [s * .712, .702, -.5], [s * .73, .745, -.78]], .013, 'main', 6)
      put(k, [-.27, .815, 1.822], [0, 0, 1], () => numberPlate(k, 'WH-1412', .34)); k.at(0, .64, 1.71, () => pipe(k, [[-.03, .03, 0], [-.03, .02, .06], [0, .01, .085], [.03, .02, .06], [.03, .03, 0]], .012, 'metal', 6)); seam(k, [.35, .56, 1.66], [-.35, .56, 1.66], [0, -.7, .7], .009)
      // on the hood: the spare wheel, both lamps high on its corners, the lamp for the dark, the caps of the tanks, the screen
      put(k, [0, 1.13, 1.33], [0, 1, .07], () => spareWheel(k, .345, .165, vwWheel(true))); k.at(0, 1.06, 1.33, () => box(k, .2, .08, .2, { b: .01 }))
      for (const s of [1, -1]) { k.at(s * .5, 1.165, 1.42, () => { headlamp(k, .085, { foot: .035 }) }); k.at(s * .33, 1.1, .9, () => cap(k)) } kit(k, [.47, 1.085, 1.03], [0, 1, 0], () => notek(k), undefined, 1.05)
      k.at(0, 1.135, .62, () => windscreen(k, 1.1, .5, { panes: 2, bar: .036, fold: -.4 })); for (const s of [1, -1]) k.at(s * .555, 1.14, .62, () => box(k, .05, .08, .08, { b: .012 })); pipe(k, [[.58, 1.15, .6], [.68, 1.24, .62], [.68, 1.3, .62]], .009, 'metal', 5); k.at(.68, 1.36, .62, () => k.lathe([[0, .03], [.055, .015], [.062, -.01], [0, -.012]].reverse(), { axis: 'z', n: 14 }))
      inside(k, { y: 1.1, floor: .35, z: [.56, .12, -.62] })
      roofDown(k, 1.17, [1.13, -1.0], [1.12, -.45], 'trim')
      // the engine's deck
      k.at(0, 1.125, -1.17, () => { box(k, .74, .05, .15, { b: .015 }); k.at(0, .026, 0, () => brick(k, .68, .004, .1, { m: 'ink' })); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .046, .03, 0, () => brick(k, .01, .008, .11)); for (const z of [-.025, .025]) k.at(0, .032, z, () => brick(k, .68, .008, .008)) }) })
      k.at(0, 1.23, -1.36, () => silencer(k, .5, .13, { cover: false })); pipe(k, [[-.08, .985, -1.67], [-.08, 1.02, -1.69], [.08, 1.02, -1.69], [.08, .985, -1.67]], .01, 'main', 5)
      for (const s of [1, -1]) { put(k, [s * .612, .75, -1.64], [s, .1, -.15], () => { box(k, .035, .02, .13, { b: .005 }); k.at(0, .015, .02, () => box(k, .05, .015, .03, { m: 'metal', b: .003 })) }); k.at(s * .655, .815, -1.47, () => tailLamp(k, .13, 'panel')); put(k, [s * .5, .57, -1.8], [s * .75, 0, -.65], () => { box(k, .05, .03, .09, { b: .008 }); pipe(k, [[-.02, .02, 0], [-.025, .07, -.01], [.025, .07, -.01], [.02, .02, 0]], .01, 'metal', 5) }) }
      k.at(0, .68, -1.92, () => propeller(k, .1))
      // the pole for the depth at the right, in its clasps; two paddles at the left
      k.at(-.64, .9, -1.5, () => k.one(() => { for (let i = 0; i < 19; i++) k.at(0, .0, i * .15, () => k.lathe([[0, 0], [.015, 0], [.015, .15], [0, .15]], { axis: 'z', n: 8, m: i % 2 ? 'panel' : 'accent' })) })); for (const z of [-1.2, -.35, .5]) k.at(-.632, .9, z, () => box(k, .05, .05, .03, { m: 'frame', b: .006 }))
      put(k, [.645, .93, .1], [1, 0, 0], () => paddle(k, 1.5, 'accent'), [0, .02, -1]); put(k, [.655, .845, .16], [1, 0, 0], () => paddle(k, 1.42, 'accent'), [0, .015, -1]); for (const z of [-.1, -.42]) k.at(.672, .895, z, () => box(k, .05, .14, .025, { m: 'frame', b: .006 }))
    }))
    // it carries no gun: a shot would leave over the hood
    rig.main = { ...g, mouth: [[0, 1.35 * M, 1.8 * M]] }
    return {}
  },
}
