// The field cars of Volkswagen: the slab-sided Kübelwagen on land, and the swimming ones, open cars in the shape of a boat with a propeller that folds up behind.
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, fin, lerp, mean, sub, unit } from '../../forms.js'
import { coat, jerrycan, louvre, notek, patches } from './armour.js'
import { cut } from './su-guns.js'
import { serial } from './uk-cromwell.js'
import { M, beam, bent, bow, box, brick, dashboard, foldedTop, headlamp, kit, mg34, mg42, painted, panel, pipe, put, real, roll, seam, seat, spareWheel, steeringWheel, stencil, tire, windscreen } from './rolling.js'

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
  // all faces of the skin run the same way round: what most of them show to a point inside tells which side is the outer one
  const n = R[0].length, C = R.slice(0, -1).map((r, i) => r.slice(0, -1).map((A, j) => cross(sub(R[i + 1][j + 1], A), sub(R[i + 1][j], r[j + 1])))); let out = 0; C.forEach((row, i) => row.forEach((N, j) => { const c = mean([R[i][j], R[i + 1][j + 1]]); out += dot(N, sub(c, [mid[0], mid[1], mid[2] ?? c[2]])) }))
  const F = C.map(row => row.map(N => unit(N.map(x => (out < 0 ? -x : x)))))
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
/** The pressed wheel of the Volkswagen field cars on its cross-country tyre: a plain disc with a raised ring; in its middle an opening with five lobes, five bolts around it, and in it the hub, which stands out. cap: the first cars had one big smooth cap over all of that; 2: that cap as high as it is on a car, with its step and its knob. */
export const vwWheel = cap => (k, r, w) => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .58, n: 21 }); lx(k, [[0, -h * .5], [q, -h * .7]], { m: 'frame' })
  if (cap === 2) return lx(k, [[q, h * .5], [q * 1.04, h * .78], [q * .96, h * .84], [q * .9, h * .62], [q * .87, h * .1], [q * .84, h * .08], [q * .81, h * .3], [q * .74, h * .52], [q * .65, h * .62], [q * .62, h * .64], [q * .6, h * .84], [q * .54, h * .98], [q * .4, h * 1.12], [q * .25, h * 1.22], [q * .21, h * 1.27], [q * .19, h * 1.4], [q * .12, h * 1.47], [0, h * 1.48]], { m: 'main', n: 24, hi: [1, 10] })
  if (cap) return lx(k, [[q, h * .5], [q * 1.04, h * .78], [q * .96, h * .84], [q * .9, h * .62], [q * .85, h * .06], [q * .68, h * .0], [q * .64, h * .12], [q * .625, h * .34], [q * .59, h * .44], [q * .42, h * .58], [q * .2, h * .64], [q * .18, h * .74], [q * .14, h * .8], [0, h * .82]], { m: 'main', n: 24, hi: [1, 8] })
  lx(k, [[q, h * .5], [q * 1.04, h * .78], [q * .96, h * .84], [q * .9, h * .62], [q * .86, h * .12], [q * .76, h * .06], [q * .71, h * .26], [q * .64, h * .28], [q * .59, h * .14], [0, h * .14]], { m: 'main', hi: [1, 6] })
  // the lobes: a dark edge and the flange of the hub in it
  const lobes = (e, x, m) => k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); const P = i => { const a = i / 30 * PI * 2, d = q * (.34 + .05 * Math.cos(a * 5 + PI)) + e; return [x, Math.cos(a) * d, Math.sin(a) * d] }; for (let i = 0; i < 30; i++) k.tri([x, 0, 0], P(i), P(i + 1), [1, 0, 0]) }); lobes(r * .007, h * .16, 'ink'); lobes(0, h * .2, 'main')
  k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(h * .14, Math.cos(a) * q * .47, Math.sin(a) * q * .47, () => lx(k, [[r * .036, 0], [r * .034, r * .04], [0, r * .045]], { n: 6, m: 'metal' })) } })
  k.at(h * .2, 0, 0, () => k.at(0, 0, 0, () => box(k, h * .24, q * .42, q * .42, { b: .004 }), [PI / 4, 0, 0])); lx(k, [[q * .16, h * .3], [q * .14, h * .7], [q * .1, h * .74], [q * .09, h * .94], [0, h * .96]], { n: 12, hi: [1] })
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
/** The silencer of the 166 across the engine's deck, half: half its length: a pipe with an elbow comes up at each end, the thin end piece looks out to the right; on it the pierced sheet that keeps hands off it. Its middle at 0, y: down to the deck. */
export function silencer(k, half, y) {
  k.at(-half, 0, 0, () => { lx(k, [[0, 0], [.05, 0], [.066, .02], [.066, half * 2 - .02], [.05, half * 2], [0, half * 2]], { m: 'rubber', n: 16 }); lx(k, [[.018, -.14], [.025, -.14], [.025, .0], [0, 0]], { m: 'rubber', n: 9 }); lx(k, [[0, -.13], [.018, -.13]].reverse().map(([a, b]) => [a, b]), { m: 'ink', n: 9 }) })
  for (const s of [1, -1]) pipe(k, [[s * half * .9, -y - .02, .06], [s * half * .9, -y * .55, .055], [s * half * .9, -.02, .02]], .034, 'rubber', 8)
  const a = bow([0, 0], .088, 1.25, -1.25, 7); bent(k, a, -half * .9, half * .9, .008, { soft: true }); k.one(() => { for (let i = 0; i < 12; i++) for (const t of [-.75, -.25, .25, .75]) put(k, [(i - 5.5) / 6 * half * .84, Math.cos(t) * .0885, Math.sin(t) * .0885], [0, Math.cos(t), Math.sin(t)], () => brick(k, .03, .004, .02, { m: 'ink' })) })
}
/** A paddle along +Z, its grip at 0, l long, lying on a wall (Y out of it). */
export function paddle(k, l = 1.45, m = 'trim') {
  k.at(0, .02, 0, () => { k.at(0, 0, 0, () => k.loft([[0, .045, .013], [l * .02, .046, .014], [l * .09, .02, .016]].map(([y, a, b]) => ({ y, p: rect(a * 2, b * 2, .004) })), { m }), [PI / 2, 0, 0]); k.lathe([[.018, l * .07], [.016, l * .12], [.016, l * .5], [.012, l * .56]], { axis: 'z', m, n: 8 }); k.at(0, 0, 0, () => k.loft([[l * .4, .018, .02], [l * .54, .04, .018], [l * .68, .08, .014], [l * .86, .098, .012], [l * .97, .088, .011], [l, .06, .01]].map(([y, a, b]) => ({ y, p: rect(a * 2, b, .004) })), { m }), [PI / 2, 0, 0]) })
}
/** The number of the army on a plate, w wide: white with black figures, looking along Y. */
export function numberPlate(k, text, w = .36, h = .095) { k.at(0, .006, 0, () => { box(k, w, .012, h, { m: 'accent', b: .002 }); const id = k.piece; k.at(0, .007, 0, () => stencil(k, text, h * .66, { m: 'ink', on: id })) }) }

/** What both cars have inside: the board, the wheel at the left, levers, two seats in front, a bench behind, the bent tube to hold on to. y: the rim, floor; z: where the board, the front seats and the bench stand. four: two more seats with high backs instead of the bench, and the grating of the engine between them. */
function inside(k, { y, floor, z: [zb, zf, zr], w = .57, four = false }) {
  k.at(0, floor, (zb + zr + .06) / 2, () => box(k, 1.04, .02, zb - zr - .06, { m: 'frame', b: 0 })); k.at(0, floor + .07, (zb + zr) / 2 + .1, () => box(k, .17, .14, zb - zr, { m: 'main', b: .03 }))
  k.at(0, y - .05, zb - .03, () => dashboard(k, 1.06, .15, { dials: 3, at: .22 })); k.at(.29, y + .1, zb - .22, () => steeringWheel(k, .2, { tilt: .62, column: .45 }))
  for (const [x, h] of [[.03, .34], [-.04, .22]]) { pipe(k, [[x, floor + .1, zb - .22], [x + .01, floor + .12 + h, zb - .3]], .01, 'metal', 5); k.at(x + .01, floor + .13 + h, zb - .3, () => k.lathe([[0, -.02], [.022, 0], [0, .02]], { m: 'frame', n: 8 })) }
  for (const s of [1, -1]) k.at(s * .28, floor, zf, () => seat(k, { w: .42, l: .42, h: y - floor - .38, back: .42, lean: .2 })); if (four) { for (const s of [1, -1]) k.at(s * .28, floor, zr, () => seat(k, { w: .42, l: .4, h: y - floor - .38, back: .52, lean: .14 })); k.at(0, y - .17, zr - .19, () => k.at(0, 0, 0, () => louvre(k, .32, .5, { kind: 'mesh', n: 6, cross: 4, rim: .03, h: .03 }), [PI / 2, 0, 0], 1 / M)) } else k.at(0, floor, zr, () => { k.at(0, (y - floor - .42) / 2, 0, () => box(k, .72, y - floor - .42, .34, { m: 'main', b: 0 })); k.at(0, y - floor - .4, 0, () => k.loft([{ y: 0, p: rect(1.02, .4, .04) }, { y: .06, p: rect(1.04, .42, .05) }, { y: .09, p: rect(.96, .34, .06), hi: true }], { m: 'frame' })); k.at(0, y - floor - .16, -.2, () => k.loft([{ y: -.03, p: rect(1.02, .36, .05) }, { y: .03, p: rect(1.02, .36, .06) }, { y: .055, p: rect(.95, .29, .06), hi: true }], { m: 'frame' }), [PI / 2 - .2, 0, 0]) })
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
// Type 166 with a machine gun: a small bathtub of a boat without doors, low and wide, its fenders in one wave from bow to stern, the spare wheel flat on the bow, two lamps on the fenders, the screen folded down in front of an MG 42, four single seats, the silencer across the stern with the hooked pole on it, the propeller tipped up behind, a broad paddle and a spade on its left side.
models['de-schwimmwagen-type-166'] = {
  family: 'de-kubelwagen', real: true, paint: YELLOW, paints: { dak: { main: '#cbb07c', panel: '#8b8a63', trim: '#8a5c3a' } },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.1, cover: .3, seed: 6, long: 1.4 })] : [patches({ size: 1.02, cover: .36, seed: 19, long: 1.25 }), patches({ size: .9, cover: .27, seed: 33, long: 1.15, m: 'trim' })]
    running(rig, 1.0, .35, false)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const belt = boat(k, S166); pipe(k, belt, .007, 'ink', 4); pipe(k, belt.map(([x, y, z]) => [-x, y, z]), .007, 'ink', 4)
      wingLine(k, [[1.73, .7, .42, .5], [1.6, .702, .48, .625], [1.42, .704, .53, .7], [1.2, .706, .57, .735], [.98, .7, .59, .74], [.8, .672, .61, .735], [.62, .637, .625, .72], [.4, .618, .63, .705], [0, .61, .635, .7], [-.32, .625, .635, .705], [-.52, .662, .63, .72], [-.68, .727, .625, .735], [-.85, .8, .62, .74], [-1.0, .84, .615, .74], [-1.2, .852, .61, .74], [-1.38, .842, .605, .735], [-1.47, .825, .6, .72]])
      // the rail around the bow and along the fenders; its number
      pipe(k, [[.735, .708, 1.2], [.69, .712, 1.46], [.57, .712, 1.68], [.42, .712, 1.785], [0, .712, 1.8], [-.42, .712, 1.785], [-.57, .712, 1.68], [-.69, .712, 1.46], [-.735, .708, 1.2]], .014, 'main', 6); for (const s of [1, -1]) { pipe(k, [[s * .735, .7, 1.06], [s * .725, .67, .78], [s * .717, .622, .42], [s * .712, .612, 0], [s * .71, .612, -.5]], .013, 'main', 6); for (const [y, z] of [[.71, 1.17], [.7, 1.08], [.613, -.53]]) k.at(s * .732 - (z < 0 ? s * .022 : 0), y, z, () => box(k, .02, .035, .09, { b: .004 })) }
      put(k, [-.27, .7, 1.812], [0, 0, 1], () => numberPlate(k, 'WH-158734', .4, .09)); k.at(0, .56, 1.7, () => pipe(k, [[-.03, .03, 0], [-.03, .02, .06], [0, .01, .085], [.03, .02, .06], [.03, .03, 0]], .012, 'metal', 6)); seam(k, [.36, .47, 1.594], [-.36, .47, 1.594], [0, -.6, .8], .009)
      // on the bow: the spare wheel, the lamps with their covers, the caps of the tanks, the screen flat on the hood
      put(k, [0, .885, 1.43], [0, 1, .09], () => spareWheel(k, .35, .165, vwWheel(false))); k.at(0, .81, 1.43, () => box(k, .2, .08, .2, { b: .01 }))
      for (const s of [1, -1]) { k.at(s * .6, .83, 1.23, () => { headlamp(k, .088, { mask: true, foot: .03 }) }); k.at(s * .3, .858, 1.05, () => cap(k)) } kit(k, [.475, .838, 1.09], [0, 1, 0], () => notek(k), undefined, .8); k.at(-.46, .765, 1.53, () => { k.lathe([[0, -.03], [.04, -.02], [.052, .01], [.052, .022], [.036, .026]], { axis: 'z', n: 14, hi: [2] }); k.lathe([[.037, .02], [0, .02]], { axis: 'z', n: 10, m: 'ink' }); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 0, .024, () => brick(k, .068, .01, .008), [0, 0, i / 3 * PI]) }); k.at(0, -.05, -.01, () => box(k, .02, .04, .03, { b: 0 })) })
      k.at(0, .972, .56, () => windscreen(k, 1.08, .44, { panes: 1, bar: .036, fold: PI / 2 + .14 })); for (const s of [1, -1]) k.at(s * .52, .965, .54, () => box(k, .05, .07, .07, { b: .012 })); pipe(k, [[.6, .93, .5], [.7, 1.0, .52], [.7, 1.06, .52]], .009, 'metal', 5); k.at(.7, 1.12, .52, () => k.lathe([[0, .03], [.055, .015], [.062, -.01], [0, -.012]].reverse(), { axis: 'z', n: 14 }))
      inside(k, { y: .91, floor: .29, z: [.42, .02, -.5], four: true })
      // the post of the gun beside the foot of the screen, at the right, with its stay
      k.at(-.46, 0, .47, () => { k.lathe([[.05, .93], [.034, .96], [.03, 1.09], [.042, 1.105], [.042, 1.125], [0, 1.125]], { n: 10 }); for (const s of [1, -1]) k.at(s * .045, 1.15, 0, () => box(k, .012, .08, .09, { m: 'frame', b: 0 })) }); beam(k, [-.46, 1.07, .45], [-.46, .84, .28], .025, .03)
      roofDown(k, 1.17, [1.0, -.84], [.93, -.36], 'panel')
      // on the engine's deck: the intake with its mesh, the silencer, handles and clasps
      { const line = [[.585, .86], [.572, .955], [.52, 1.01], [.4, 1.034], [0, 1.044], [-.4, 1.034], [-.52, 1.01], [-.572, .955], [-.585, .86]]; k.at(0, 0, -1.03, () => k.at(0, 0, 0, () => { bent(k, line, -.085, .085, .03, { soft: true }); bent(k, line.slice(1, -1).map(([x, y]) => [x * 1.004, y + .004]), -.062, .062, .012, { m: 'ink', soft: true }); k.one(() => { for (const z of [-.031, 0, .031]) bent(k, line.slice(1, -1).map(([x, y]) => [x * 1.012, y + .009]), z - .004, z + .004, .006); for (let i = 0; i < line.length - 3; i++) { const [a, b] = [line[i + 1], line[i + 2]], n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / .045)); for (let j = 0; j < n; j++) { const x = lerp(a[0], b[0], j / n), y = lerp(a[1], b[1], j / n), t = Math.atan2(b[1] - a[1], b[0] - a[0]); k.at(0, y + .009, x * 1.012, () => brick(k, .124, .007, .009), [t, 0, 0]) } } }) }, [0, PI / 2, 0])) }
      k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .1, 1.034, -1.15, () => k.lathe([[.022, 0], [0, .002]], { n: 8, m: 'ink' })) }); k.at(0, 1.18, -1.2, () => silencer(k, .5, .16)); pipe(k, [[-.08, .955, -1.53], [-.08, .985, -1.55], [.08, .985, -1.55], [.08, .955, -1.53]], .01, 'main', 5)
      // on the silencer lies the pole with a ring, to push the propeller down
      pipe(k, [[-.62, 1.292, -1.2], [.5, 1.292, -1.2]], .011, 'main', 6); k.at(.59, 1.292, -1.2, () => k.lathe([[.078, 0], [.09, -.011], [.102, 0], [.09, .011], [.078, 0]], { n: 16 })); for (const s of [1, -1]) k.at(s * .3, 1.282, -1.2, () => box(k, .035, .04, .035, { b: .004 }))
      for (const s of [1, -1]) { put(k, [s * .6, .73, -1.6], [s, .1, -.15], () => { box(k, .035, .02, .13, { m: 'main', b: .005 }); k.at(0, .015, .02, () => box(k, .05, .015, .03, { m: 'metal', b: .003 })) }); k.at(s * .655, .84, -1.42, () => tailLamp(k)); if (s > 0) put(k, [.685, .765, -1.487], [0, 0, -1], () => { box(k, .19, .012, .13, { m: 'accent', b: .002 }); const id = k.piece; k.at(0, .008, .028, () => stencil(k, 'WH', .04, { m: 'ink', on: id })); k.at(0, .008, -.03, () => stencil(k, '158734', .036, { m: 'ink', on: id })) }); put(k, [s * .5, .53, -1.81], [s * .75, 0, -.65], () => { box(k, .05, .03, .09, { b: .008 }); pipe(k, [[-.02, .02, 0], [-.025, .07, -.01], [.025, .07, -.01], [.02, .02, 0]], .01, 'metal', 5) }) }
      for (const s of [1, -1]) seam(k, [s * .585, .6, -1.45], [s * .57, .53, -1.7], [s, -.05, -.12], .01)
      k.at(0, .6, -1.915, () => propeller(k, .1))
      // the left side: paddle and spade in their clasps
      put(k, [.655, .79, -.02], [1, 0, 0], () => paddle(k, 1.4), [0, .09, -1]); put(k, [.655, .795, 1.02], [1, .05, 0], () => { k.at(0, .02, 0, () => { k.lathe([[0, 0], [.02, .01], [.018, .5], [0, .5]], { axis: 'z', m: 'trim', n: 7 }); k.at(0, .002, .6, () => k.plate([[-.075, -.13], [.075, -.13], [.08, .06], [.045, .13], [-.045, .13], [-.08, .06]], .014, { m: 'frame', b: .004 })) }) }, [0, 0, -1]); for (const [z, y] of [[-.16, .803], [-.5, .833], [.83, .795], [.56, .795]]) k.at(.672, y, z, () => box(k, .05, .055, .025, { m: 'frame', b: .006 }))
    })))
    const P = [-.46, 1.19, .47], tur = rig.node(null, P.map(x => x * M)); let at
    const g = rig.add('main', tur, k => real(k, () => { at = mg42(k) })); rig.main = { ...g, mouth: [at.map(x => x * M)] }
    return { tur }
  },
}

// ---------------------------------------------------------------- Type 128
const S128 = {
  front: [[1.885, .905, .33, .795, .4, .385, .77], [1.845, .95, .41, .795, .455, .42, .715], [1.74, .985, .47, .79, .52, .44, .62], [1.55, 1.015, .51, .785, .565, .43, .44], [1.3, 1.045, .535, .78, .6, .4, .33], [1.05, 1.075, .555, .755, .62, .39, .31], [.88, 1.1, .567, .71, .632, .39, .31, -.2], [.81, 1.112, .573, .69, .638, .59, .31, -.17], [.58, 1.135, .583, .672, .645, .615, .31]],
  well: [[.58, 1.135, .583, .672, .645, .615, .31], [.46, 1.098, .59, .666, .65, .62, .31], [0, 1.095, .6, .662, .655, .62, .31], [-.5, 1.1, .598, .67, .652, .615, .31], [-.76, 1.105, .592, .69, .645, .59, .315, .17], [-.84, 1.107, .588, .71, .642, .4, .315, .18], [-.94, 1.115, .58, .745, .635, .39, .32]],
  rear: [[-.94, 1.115, .58, .745, .635, .39, .32], [-1.2, 1.11, .575, .78, .625, .39, .345], [-1.52, 1.085, .568, .78, .617, .41, .375], [-1.59, 1.06, .56, .775, .612, .565, .385], [-1.71, 1.0, .54, .76, .595, .58, .41], [-1.84, .92, .49, .735, .55, .55, .445], [-1.94, .845, .42, .705, .475, .47, .5], [-2.0, .775, .31, .68, .36, .355, .555], [-2.025, .725, .2, .665, .24, .235, .6]],
}
/** What the exhaust of the 128 needs at each side: a ribbed hose in a bow from the deck down to the fender, and a silencer that lies under its tail. */
const exhaust128 = k => k.mirror(() => {
  const P = [[.44, 1.06], [.5, 1.115], [.58, 1.1], [.655, 1.03], [.695, .93], [.7, .78]].map(([x, y]) => [x, y, -1.5]); k.tube(P, .034, { m: 'rubber', n: 8, step: 3 }); k.one(() => { for (let i = 1; i < 11; i++) { const t = i / 11 * 5, j = Math.floor(t), a = P[j], b = P[j + 1], c = a.map((v, q) => lerp(v, b[q], t - j)); put(k, c, sub(b, a), () => k.lathe([[.034, -.008], [.041, 0], [.034, .008]], { m: 'rubber', n: 8 })) } })
  k.at(.655, .69, -1.88, () => { k.lathe([[0, 0], [.045, 0], [.058, .015], [.058, .3], [.045, .315], [0, .315]], { axis: 'z', m: 'rubber', n: 14 }); k.lathe([[.014, -.1], [.02, -.1], [.02, .0], [0, 0]], { axis: 'z', m: 'rubber', n: 8 }) })
})
// Type 128, the first swimming Volkswagen: the same boat with clearly more room between its wheels and higher, flatter sides, a blunt bow with the lamps up on the hood, big round caps on the wheels, the screen up, no silencer on the stern but a ribbed hose at each side; unarmed, in dark grey. A pole in red and white for sounding the water lies along its right side, two pale paddles and a spade along its left.
models['de-schwimmwagen-type-128'] = {
  family: 'de-kubelwagen', real: true, paint: GREY, paints: { dak: { main: '#cbb07c', frame: '#3b352f' } },
  build(rig) {
    running(rig, 1.2, .345, true)
    const g = rig.add('body', null, k => real(k, () => {
      const belt = boat(k, S128); pipe(k, belt, .007, 'ink', 4); pipe(k, belt.map(([x, y, z]) => [-x, y, z]), .007, 'ink', 4)
      // the fenders run from the bow to the stern, their edge turned down
      const line = [[1.9, .797, .3, .35], [1.84, .797, .4, .475], [1.74, .797, .47, .59], [1.6, .797, .53, .68], [1.42, .797, .57, .725], [1.2, .793, .595, .735], [1.04, .762, .615, .735], [.9, .712, .627, .725], [.76, .682, .635, .715], [.5, .67, .64, .71], [0, .664, .645, .705], [-.52, .67, .645, .71], [-.76, .69, .637, .72], [-.92, .738, .63, .735], [-1.06, .778, .623, .738], [-1.25, .79, .617, .738], [-1.6, .787, .6, .735], [-1.86, .77, .53, .73]]; wingLine(k, line); k.mirror(() => bent(k, line.map(([z, y]) => [z, y - .022]), 0, 1, .055, { soft: true, wide: line.map(p => [p[3] - .012, p[3]]) }))
      // the rail around the bow, the number under the edge of the hood
      pipe(k, [[.69, .8, 1.52], [.63, .807, 1.72], [.52, .81, 1.86], [.36, .812, 1.945], [0, .812, 1.975], [-.36, .812, 1.945], [-.52, .81, 1.86], [-.63, .807, 1.72], [-.69, .8, 1.52]], .015, 'main', 6); for (const s of [1, -1]) beam(k, [s * .3, .81, 1.86], [s * .3, .812, 1.95], .02, .02)
      put(k, [0, .878, 1.9], [0, .05, 1], () => numberPlate(k, 'WH-141206', .46, .085)); k.at(0, .64, 1.735, () => pipe(k, [[-.03, .03, 0], [-.03, .02, .06], [0, .01, .085], [.03, .02, .06], [.03, .03, 0]], .012, 'metal', 6)); seam(k, [.37, .57, 1.692], [-.37, .57, 1.692], [0, -.7, .7], .009)
      // on the hood: the spare wheel, both lamps high on its corners, the lamp for the dark, the caps of the tanks, the screen
      put(k, [0, 1.095, 1.5], [0, 1, .08], () => spareWheel(k, .345, .165, vwWheel(true))); k.at(0, 1.02, 1.5, () => box(k, .2, .08, .2, { b: .01 }))
      for (const s of [1, -1]) { k.at(s * .5, 1.185, 1.36, () => headlamp(k, .085, { foot: .075 })); k.at(s * .33, 1.08, .97, () => cap(k)) } kit(k, [.43, .985, 1.68], [0, 1, 0], () => notek(k), undefined, .85)
      k.at(0, 1.115, .68, () => windscreen(k, 1.1, .42, { panes: 1, bar: .036, fold: -.17 })); for (const s of [1, -1]) k.at(s * .55, 1.115, .69, () => box(k, .05, .07, .08, { b: .012 })); pipe(k, [[.57, 1.13, .66], [.68, 1.24, .66], [.68, 1.33, .66]], .009, 'metal', 5); k.at(.68, 1.39, .66, () => k.lathe([[0, .03], [.055, .015], [.062, -.01], [0, -.012]].reverse(), { axis: 'z', n: 14 })); k.at(-.61, 1.13, .7, () => { k.at(0, .0, 0, () => box(k, .04, .04, .04, { b: .006 })); k.at(0, .15, 0, () => box(k, .035, .3, .012, { b: .003 })) })
      inside(k, { y: 1.1, floor: .35, z: [.56, .12, -.62] })
      roofDown(k, 1.17, [1.12, -1.18], [1.12, -.5], 'trim')
      // the raised mouth where the engine draws its air, under the edge of the roof; the hinges of the lid
      k.at(0, 1.13, -1.42, () => { box(k, .92, .1, .13, { b: .014 }); k.at(0, .002, -.066, () => brick(k, .84, .06, .006, { m: 'ink' })); k.one(() => { for (const x of [-.21, 0, .21]) k.at(x, .002, -.068, () => brick(k, .018, .064, .008)) }) }); for (const s of [1, -1]) k.at(s * .3, 1.085, -1.505, () => { box(k, .05, .025, .1, { b: .005 }); k.at(0, .02, .03, () => box(k, .035, .05, .02, { b: .004 })) })
      exhaust128(k); pipe(k, [[-.08, .98, -1.76], [-.08, 1.01, -1.785], [.08, 1.01, -1.785], [.08, .98, -1.76]], .01, 'main', 5)
      for (const s of [1, -1]) put(k, [s * .5, .57, -1.92], [s * .75, 0, -.65], () => { box(k, .05, .03, .09, { b: .008 }); pipe(k, [[-.02, .02, 0], [-.025, .07, -.01], [.025, .07, -.01], [.02, .02, 0]], .01, 'metal', 5) })
      // at the end of the left fender the number with the lamp for the convoy over it, at the right a round lamp on an arm
      k.at(.63, .9, -1.8, () => { box(k, .24, .2, .012, { m: 'accent', b: .002 }); const id = k.piece; put(k, [0, 0, -.007], [0, 0, -1], () => { k.at(0, .001, .045, () => stencil(k, 'WH', .055, { m: 'ink', on: id })); k.at(0, .001, -.045, () => stencil(k, '141206', .042, { m: 'ink', on: id })) }); k.at(0, -.1, .03, () => box(k, .05, .06, .04, { b: 0 })); k.at(0, .15, .02, () => { box(k, .2, .08, .07, { m: 'frame', b: .01 }); k.one(() => { for (const x of [-.06, -.02, .02, .06]) k.at(x, .0, -.037, () => box(k, .022, .03, .006, { m: 'panel', b: 0 })) }) }) }); k.at(-.63, .81, -1.72, () => tailLamp(k, .16, 'panel'))
      k.at(0, .68, -2.04, () => propeller(k, .1))
      // the pole for the depth at the right, in its clasps
      k.at(-.645, .915, -1.45, () => k.at(0, 0, 0, () => k.one(() => { for (let i = 0; i < 29; i++) k.at(0, .0, i * .1, () => k.lathe([[0, 0], [.016, 0], [.016, .1], [0, .1]], { axis: 'z', n: 7, m: i % 2 ? 'panel' : 'accent' })) }), [.017, 0, 0])); for (const z of [-1.25, -.35, .5, 1.1]) k.at(-.625, .911 - (z + 1.45) * .017, z, () => box(k, .055, .05, .03, { m: 'frame', b: .006 }))
      // two paddles at the left, their blades one over the other under the hose, a round spade before them; a loop of rope at each end of the open part
      put(k, [.65, .98, -.08], [1, 0, 0], () => paddle(k, 1.32, 'accent'), [0, .0, -1]); put(k, [.664, .86, -.06], [1, 0, 0], () => paddle(k, 1.32, 'accent'), [0, .05, -1]); k.at(.672, .925, -.38, () => box(k, .055, .19, .035, { m: 'frame', b: .006 }))
      put(k, [.64, .875, 1.48], [1, .05, 0], () => k.at(0, .02, 0, () => { k.lathe([[0, 0], [.02, .01], [.018, .66], [0, .66]], { axis: 'z', m: 'trim', n: 7 }); k.at(0, .002, .77, () => k.plate([[-.03, -.13], [.03, -.13], [.09, -.09], [.115, -.01], [.1, .07], [.05, .12], [-.05, .12], [-.1, .07], [-.115, -.01], [-.09, -.09]], .02, { m: 'frame', b: .004 })) }), [0, 0, -1]); for (const z of [1.25, .92]) k.at(.65, .876, z, () => box(k, .055, .055, .025, { m: 'frame', b: .006 }))
      for (const s of [1, -1]) for (const z of [.36, -.5]) pipe(k, [[s * .6, 1.045, z + .06], [s * .625, .99, z + .045], [s * .63, .955, z], [s * .625, .99, z - .045], [s * .6, 1.045, z - .06]], .009, 'main', 5)
    }))
    // it carries no gun: a shot would leave over the hood
    rig.main = { ...g, mouth: [[0, 1.35 * M, 1.8 * M]] }
    return {}
  },
}

// ---------------------------------------------------------------- Type 82
/** Half the width of the Type 82 at z: it narrows from the doors to the nose, and a little to the tail. */
const X82 = z => (z > .57 ? .61 - (z - .57) * .138 : z < -.72 ? .61 - (-.72 - z) * .026 : .61)
/** Height of its hood at z. */
const hood82 = z => 1.132 - (z - .57) * .35
// the lines of its fenders from above, [z, y] from front to back
const FENDER = { front: [[1.605, .57], [1.57, .665], [1.48, .755], [1.34, .805], [1.16, .818], [1.0, .79], [.885, .715], [.81, .6], [.77, .47], [.745, .345]], rear: [[-.75, .32], [-.765, .47], [-.81, .61], [-.9, .73], [-1.03, .8], [-1.2, .824], [-1.37, .81], [-1.5, .755], [-1.6, .66], [-1.65, .57], [-1.672, .46]] }
/** A fender of the left side: a sheet from the body outwards that is turned down softly at its outer edge. */
function fender82(k, line, zc) {
  const n = line.length, R = line.map(([z, y], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ny = (a[0] - b[0]) / l, nz = (b[1] - a[1]) / l
    return [[X82(z) - .012, 0], [.68, .004], [.745, -.004], [.782, -.022], [.798, -.05], [.8, -.075]].map(([x, d]) => [x, y + ny * d, z + nz * d])
  })
  husk(k, R, { mid: [.7, .345, zc], crease: .9, th: .012 })
}
/** A rib pressed into the sheet of the side, from z0 to z1. */
const rib = (k, y, z0, z1, r = .0115) => { const a = Math.max(z0, z1), b = Math.min(z0, z1), at = z => [X82(z) + .001, y, z]; put(k, at(b), sub(at(a), at(b)), () => { const l = Math.hypot(...sub(at(a), at(b))); k.lathe([[0, 0], [r, .035], [r, l - .035], [0, l]], { n: 6 }) }) }
/** The body of the Type 82: flat sheets with ribs, four doors, the hood sloping down to the nose, the back sloping in; open, you look into it. fine: with its real handles and hinges and what else is small on it. It returns the numbers of its sheets, for what is painted on them: the hood, and [left, right] of cheek, door and front fender. */
function body82(k, { fine = false } = {}) {
  // the hood and the nose are one sheet
  bent(k, [[1.6, .62], [1.585, .74], [1.555, .782], [1.5, .807], [.56, 1.137]], 0, 1, .02, { hi: [2], wide: [1.6, 1.585, 1.555, 1.5, .56].map(z => [-X82(z) - .006, X82(z) + .006]) }); const ids = { hood: k.piece, cheek: [], door: [], fender: [] }
  k.mirror(() => {
    const at = ([z, y]) => [X82(z), y, z], o = { from: [0, .7, 0] }
    panel(k, [[.57, 1.13], [1.55, .775], [1.59, .62], [1.35, .42], [.57, .36]].map(at), { ...o, th: .02 }); ids.cheek.push(k.piece); panel(k, [[.57, 1.108], [.57, .36], [-.72, .36], [-.72, 1.1]].map(at), { ...o, th: .03 }); ids.door.push(k.piece)
    panel(k, [[-.72, 1.1], [-.72, .36], ...FENDER.rear.slice(1).map(([z, y]) => [z, y - .01]), [-1.852, .61], [-1.59, 1.086]].map(at), { ...o, th: .02 }); bent(k, FENDER.rear, .44, .6, .012, { m: 'frame', soft: true }); panel(k, [...FENDER.rear, [-1.66, .36]].map(([z, y]) => [.45, y - .01, z]), { out: [1, 0, 0], m: 'frame', th: .01 })
    fender82(k, FENDER.front, 1.2); ids.fender.push(k.piece); fender82(k, FENDER.rear, -1.2)
    // the doors: seams, ribs, handles, hinges on the post between them; the edge along the top
    const n = [1, 0, 0]; for (const [a, b] of [[[.61, 1.1, .555], [.61, .56, .555]], [[.61, 1.1, -.075], [.61, .56, -.075]], [[.61, 1.09, -.715], [.61, .56, -.715]], [[.61, .56, .555], [.61, .56, -.715]]]) seam(k, a, b, n, .009)
    k.one(() => { for (const [y, z0, z1] of [[1.034, .51, -.03], [.91, .36, -.03], [.784, .36, -.03], [.66, .51, -.03], [1.034, -.12, -.68], [.91, -.12, -.54], [.784, -.12, -.54], [.66, -.12, -.68], [.525, .55, -.71], [.42, .55, -.71], [.91, 1.09, .62], [.79, .9, .62], [.66, .79, .62], [1.02, -.77, -1.55], [.9, -.77, -1.6], [.77, -.77, -.87], [.77, -1.56, -1.7], [.655, -1.66, -1.78]]) rib(k, y, z0, z1) })
    if (fine) small82(k); else for (const [z, d] of [[.46, -1], [-.6, 1]]) { k.at(.612, .855, z, () => { lx(k, [[.02, 0], [.02, .02], [.012, .03], [0, .03]], { n: 8, m: 'metal' }); beam(k, [.03, 0, 0], [.034, -.006, d * .1], .012, .022, { m: 'metal' }) }) }
    if (!fine) k.one(() => { for (const y of [.97, .68]) for (const d of [.028, -.028]) k.at(.617, y, -.075 + d, () => box(k, .014, .055, .035, { b: 0 })) })
    pipe(k, [[.607, 1.108, .55], [.607, 1.1, -.72], [.587, 1.088, -1.58]], .013, 'main', 6); k.at(.3, .35, .0, () => box(k, .5, .03, 1.6, { m: 'frame', b: 0 }));
  })
  // the back: a slope with the slits for the air, under them the lid of the engine on one long hinge, its corners reaching lower; the deck of the luggage space behind the bench
  const back = [[1.086, -1.59], [.65, -1.83]], w = z => X82(z) - .002, slope = Math.atan2(.24, .436)
  k.mirror(() => panel(k, [[.5, .66, -1.8245], [w(-1.83), .66, -1.8245], [w(-1.83), .61, -1.852], [.5, .61, -1.852]], { from: [0, .7, 0], th: .02 }))
  for (let i = 0; i < 1; i++) panel(k, [[w(back[i][1]), ...back[i]], [w(back[i + 1][1]), ...back[i + 1]], [-w(back[i + 1][1]), ...back[i + 1]], [-w(back[i][1]), ...back[i]]], { from: [0, .7, 0], th: .02 })
  k.at(0, 1.086, -1.59, () => k.at(0, 0, 0, () => {
    // here -Y runs down the slope and -Z looks out of it
    k.one(() => { for (let g = 0; g < 8; g++) for (let i = 0; i < 7; i++) k.at((g - 3.5) * .126 + (i - 3) * .0142, -.064, -.006, () => brick(k, .0075, .062, .018, { m: 'ink' })) })
    for (const [a, b] of [[[.5, -.135], [.5, -.49]], [[-.5, -.135], [-.5, -.49]], [[.5, -.135], [-.5, -.135]], [[.5, -.112], [-.5, -.112]], [[.5, -.49], [-.5, -.49]]]) seam(k, [...a, 0], [...b, 0], [0, 0, -1], .008)
    // seven ribs: the middle one ends over the handle, the two at the left over the number
    k.one(() => { for (let i = -3; i < 4; i++) { const l = i > 1 ? .09 : i ? .275 : .16; k.at(i * .12, -.15 - l, 0, () => k.lathe([[0, 0], [.012, .03], [.012, l - .03], [0, l]], { n: 6 })) } })
    k.at(0, -.375, -.004, () => { k.lathe([[.036, 0], [.036, -.006], [0, -.006]].reverse(), { axis: 'z', n: 14 }); k.at(0, 0, -.012, () => box(k, .05, .012, .014, { m: 'metal', b: 0 })) })
    // a wing nut at each lower corner holds it, small hooks for the canvas over the slits
    for (const s of [1, -1]) k.at(s * .49, -.478, -.006, () => { k.lathe([[.016, 0], [.014, -.02], [0, -.024]].reverse(), { axis: 'z', n: 8 }); k.at(0, 0, -.014, () => box(k, .075, .02, .007, { b: .002 }), [0, 0, s * .9]) }); k.one(() => { for (let i = -2; i < 3; i++) k.at(i * .25, -.018, -.008, () => brick(k, .03, .012, .016)) })
  }, [slope, 0, 0]))
  k.at(0, 1.04, -1.27, () => box(k, 1.16, .02, .66, { b: 0 })); panel(k, [[.6, 1.04, -.94], [-.6, 1.04, -.94], [-.6, .4, -.86], [.6, .4, -.86]], { out: [0, 0, 1], m: 'main', th: .015 })
  // the pan below, the engine
  panel(k, [[.3, .62, 1.585], [-.3, .62, 1.585], [-.22, .33, 1.3], [.22, .33, 1.3]], { from: [0, .7, 0], th: .015 }); k.at(0, .42, .95, () => box(k, .5, .2, .72, { m: 'frame', b: .02 })); k.at(0, .46, -1.28, () => box(k, .88, .3, .66, { m: 'frame', b: .03 }))
  // under the lid an upright apron with a lip, bolted to it the guard that slopes in below the engine, with a rib along its middle and an opening at each side of that
  k.at(0, .595, -1.832, () => box(k, 1.0, .12, .016, { b: .003 })); k.at(0, .645, -1.845, () => box(k, .98, .014, .03, { b: .003 })); k.at(0, .575, -1.845, () => k.at(0, 0, 0, () => {
    k.at(0, -.165, 0, () => box(k, .62, .33, .014, { b: .003 })); k.mirror(() => { k.at(.19, -.235, -.008, () => box(k, .15, .14, .004, { m: 'ink', b: 0 })); k.at(.045, -.2, -.008, () => box(k, .02, .22, .012, { b: .004 })); for (const x of [.1, .27]) k.at(x, -.022, -.007, () => k.lathe([[.012, 0], [.011, -.012], [0, -.013]].reverse(), { axis: 'z', n: 6, m: 'metal' })) })
  }, [-.68, 0, 0])); k.at(0, .325, -1.36, () => box(k, .6, .014, .56, { b: 0 }))
  // the exhaust: at each side a pipe comes from under the guard to a short lying silencer, from that an end piece rises in an S and looks out to the back under the corner
  k.mirror(() => {
    pipe(k, [[.27, .49, -1.72], [.34, .455, -1.69], [.42, .44, -1.67]], .023, 'rubber', 8); k.at(.46, .44, -1.66, () => lx(k, [[0, -.06], [.034, -.055], [.034, .07], [.026, .075], [0, .06]], { m: 'rubber', n: 12 }))
    k.tube([[.47, .45, -1.68], [.47, .475, -1.715], [.47, .515, -1.725], [.47, .54, -1.745], [.47, .545, -1.79], [.47, .545, -1.87]], .025, { m: 'rubber', n: 9, step: 3 }); k.at(.47, .545, -1.871, () => k.lathe([[.018, 0], [0, -.001]].reverse(), { axis: 'z', n: 9, m: 'ink' }))
  })
  return ids
}
/** The wheels of the Type 82: the two tubes of the axle and trailing arms in front, swinging half axles with gear boxes behind. */
function running82(rig, look = vwWheel(false)) {
  roll(rig, [[.678, 1.2, .345, .16], [.678, -1.2, .345, .16]], look)
  rig.add('drive', null, k => real(k, () => k.mirror(() => { for (const s of [1, -1]) {
    const z = s * 1.2, r = .345; k.at(.3, r, z, () => k.rod(.03, .3, { axis: 'x', m: 'frame', n: 8 })); k.at(.565, r, z, () => lx(k, [[0, -.03], [.115, -.03], [.125, 0], [.125, .05], [0, .05]], { n: 16 }))
    if (s > 0) for (const y of [.045, .175]) { k.at(0, r + y, z - .16, () => k.rod(.042, .5, { axis: 'x', n: 10 })); beam(k, [.52, r + y, z - .17], [.55, r + y * .6, z + .02], .05, .075) } else beam(k, [.44, r + .06, z + .4], [.55, r, z], .035, .1)
  } })))
}
/** What the Type 82 carries on hood, nose and back. no: its number after WH-. fold: the screen lies forward on the hood. */
function fittings82(k, { no }) {
  const lean = [0, 1, .35]
  put(k, [0, hood82(1.13) + .078, 1.16], lean, () => spareWheel(k, .345, .16, vwWheel(true)))
  // the screen lies forward, its edge on the tyre, with the two motors of the wipers and the mirror on it
  k.at(0, 1.145, .55, () => { box(k, 1.2, .05, .05, { b: .01 }); k.at(0, .03, .01, () => { windscreen(k, 1.19, .39, { panes: 1, bar: .034, fold: PI / 2 - .03 }); for (const x of [-.18, .31]) k.at(x, .065, .06, () => { k.lathe([[.034, -.03], [.034, .035], [.028, .045], [0, .045]], { n: 10, m: 'frame' }); beam(k, [0, -.03, .02], [.04, -.02, .24], .008, .008, { m: 'frame' }) }) }); for (const s of [1, -1]) k.at(s * .6, .01, .0, () => box(k, .03, .11, .06, { b: .008 })) })
  k.at(-.4, hood82(.7) + .005, .7, () => cap(k), [.33, 0, 0], .72)
  // at the left the mirror on its arm and the arm that shows where it turns
  pipe(k, [[.61, 1.09, .5], [.7, 1.17, .5], [.73, 1.25, .5]], .009, 'metal', 5); k.at(.73, 1.3, .5, () => k.lathe([[0, .03], [.055, .015], [.062, -.01], [0, -.012]].reverse(), { axis: 'z', n: 14 })); k.at(.632, 1.24, .54, () => { box(k, .035, .27, .045, { b: .008 }); k.at(0, -.15, 0, () => box(k, .05, .04, .05, { b: .006 })) })
  // the nose: number, the bar with the tow rope wound around it, two jaws below it, lamps, horn, the lamp for the dark
  put(k, [0, .7, 1.597], [0, .125, 1], () => numberPlate(k, 'WH-' + no, .5, .098)); pipe(k, [[.44, .66, 1.59], [.44, .65, 1.66], [.42, .648, 1.675], [-.42, .648, 1.675], [-.44, .65, 1.66], [-.44, .66, 1.59]], .014, 'main', 7)
  k.tube(Array.from({ length: 41 }, (_, i) => { const t = i / 40, a = t * PI * 13; return [lerp(.4, -.4, t), .64 + Math.cos(a) * .03 - Math.sin(t * PI) * .012, 1.675 + Math.sin(a) * .03] }), .013, { m: 'trim', n: 5, step: 1 })
  for (const s of [1, -1]) {
    k.at(s * .36, .5, 1.53, () => { for (const d of [-.038, .038]) k.at(d, 0, 0, () => box(k, .014, .09, .22, { b: .004 })); k.at(0, 0, .075, () => { k.at(-.07, 0, 0, () => k.rod(.014, .14, { axis: 'x', m: 'metal', n: 8 })) }); k.at(0, .03, -.12, () => box(k, .1, .2, .05, { b: .008 })) })
    k.at(s * .625, .905, 1.42, () => headlamp(k, .088, { mask: true, foot: .03 })); k.at(s * .535, .96, -1.7, () => tailLamp(k, .06, 'trim')); beam(k, [s * .535, .985, -1.66], [s * .535, 1.0, -1.7], .03, .03)
  }
  kit(k, [.38, hood82(1.49), 1.49], [0, 1, 0], () => notek(k), undefined, .85)
  k.at(.56, .69, 1.63, () => { k.lathe([[0, -.03], [.045, -.02], [.06, .008], [.06, .02], [.044, .026], [.03, .02], [0, .024]], { axis: 'z', n: 16, hi: [2] }); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 0, .026, () => brick(k, .07, .008, .006, { m: 'ink' }), [0, 0, i / 3 * PI]) }); beam(k, [-.03, 0, -.02], [-.1, .02, -.06], .02, .03) })
  // at the left of the hood the spade, handle to the front, and a box of belts for the gun
  { const a = [X82(1.42) + .035, 1.0, 1.42], b = [X82(.62) + .035, .865, .6]; put(k, a, sub(b, a), () => { k.lathe([[0, -.03], [.024, -.02], [.024, .02], [.016, .04], [.017, .62], [.013, .66]], { m: 'trim', n: 7 }) }); put(k, [X82(.68) + .03, .872, .68], [1, .0, .1], () => k.plate([[-.07, -.12], [.07, -.12], [.085, .04], [.05, .13], [0, .15], [-.05, .13], [-.085, .04]], .014, { m: 'frame', b: .004 }), [0, .15, -1]); for (const z of [1.2, .84]) k.at(X82(z) + .024, lerp(1.0, .865, (1.42 - z) / .82), z, () => box(k, .06, .05, .025, { m: 'frame', b: .006 })) }
  put(k, [.45, hood82(1.0) + .0, 1.0], lean, () => { k.at(0, .085, 0, () => box(k, .11, .15, .29, { m: 'frame', b: .01 })); k.at(0, .165, 0, () => box(k, .12, .025, .3, { m: 'frame', b: .006 })); k.at(0, .185, 0, () => pipe(k, [[0, -.01, -.05], [0, .015, -.04], [0, .015, .04], [0, -.01, .05]], .007, 'metal', 5)) })
  // a can of petrol in its frame leans on the hood at the right, over the fender
  k.at(-.62, .835, .98, () => { kit(k, [0, .02, 0], [0, 1, 0], () => jerrycan(k), undefined, .88); k.one(() => { for (const y of [.02, .16]) for (const [x, z, a, b] of [[-.09, 0, .012, .34], [.09, 0, .012, .34], [0, .17, .19, .012], [0, -.17, .19, .012]]) k.at(x, y, z, () => brick(k, a, .022, b)); for (const x of [-.09, .09]) for (const z of [-.17, .17]) k.at(x, .09, z, () => brick(k, .014, .17, .014)) }) }, [.12, 0, .1])
  back82(k, no)
}
/** What hangs at the back of the Type 82: its number, the convoy lamp, the bar with its brackets and reflectors. */
function back82(k, no) {
  // the back: the number low at the left on a plate with two corners cut, over it the convoy lamp, and the bar between two pierced brackets, with a round reflector on a strap under each
  k.at(.325, .765, -1.772, () => k.at(0, 0, 0, () => { put(k, [0, 0, -.004], [0, 0, -1], () => { k.plate([[-.165, -.1], [.165, -.1], [.165, .01], [.085, .1], [-.085, .1], [-.165, .01]], .01, { m: 'accent', b: .002 }); const id = k.piece; k.at(0, .012, .048, () => stencil(k, 'WH', .058, { m: 'ink', on: id })); k.at(0, .012, -.042, () => stencil(k, no, .056, { m: 'ink', on: id })) }); k.at(0, .15, -.02, () => { box(k, .16, .065, .05, { b: .008 }); k.one(() => { for (const x of [-.05, -.017, .017, .05]) k.at(x, 0, -.027, () => box(k, .02, .028, .005, { m: 'ink', b: 0 })) }) }) }, [slopeOf, 0, 0]))
  k.at(-.52, .575, -1.975, () => k.rod(.015, 1.04, { axis: 'x', n: 8 })); k.mirror(() => {
    k.at(.47, 0, 0, () => fin(k, [[-1.835, .575], [-1.835, .665], [-1.895, .665], [-1.93, .625], [-2.0, .605], [-2.005, .555], [-1.96, .545]], .014, { b: .003 })); k.at(.462, .628, -1.877, () => lx(k, [[.016, -.001], [.016, .017]], { n: 10, m: 'ink' }))
    beam(k, [.485, .6, -1.86], [.485, .43, -1.875], .014, .005); k.at(.485, .41, -1.877, () => { k.lathe([[0, .008], [.034, .008], [.034, -.008], [.028, -.012]].reverse(), { axis: 'z', n: 14 }); k.lathe([[.028, -.009], [0, -.011]].reverse(), { axis: 'z', n: 14, m: 'trim' }) })
  })
}
const slopeOf = Math.atan2(.24, .436)
/** The swan neck for the machine gun at the right of the hood: two ears with a tube between them, from which an arm bends back over the lying screen to the socket. at: the socket's upper end. */
function swanNeck(k, [x, y, z]) {
  const f = hood82(1.0); for (const [a, h] of [[-.505, .2], [-.345, .19]]) k.at(a, f, 1.0, () => k.at(0, 0, 0, () => put(k, [0, 0, 0], [1, 0, 0], () => k.plate([[-.0, -.075], [-.0, .085], [h - .04, .035], [h, .012], [h, -.012], [h - .04, -.035]].map(([u, v]) => [v, u]), .012, { b: .003, low: true }), [0, 1, 0])))
  k.at(-.53, f + .15, 1.0, () => k.rod(.024, .21, { axis: 'x', n: 10 })); k.at(-.53, f + .15, 1.0, () => lx(k, [[0, -.03], [.02, -.03], [.02, 0], [0, 0]], { n: 6, m: 'metal' })); k.at(-.425, f + .045, 1.01, () => box(k, .17, .03, .03, { b: .006 }))
  k.tube([[-.425, f + .15, 1.0], [-.425, f + .2, .955], [-.425, f + .235, .87], [lerp(-.425, x, .6), f + .24, .72], [x, f + .25, z + .06], [x, f + .285, z + .01], [x, y - .06, z]], .027, { n: 9, step: 3 })
  k.at(x, y - .1, z, () => k.lathe([[.034, 0], [.038, .01], [.038, .075], [.03, .085], [0, .085]], { n: 12, hi: [1] }))
}
// Type 82, the Kübelwagen, with a machine gun, as the car WH-1644380 stands in photographs in the paint of 1944: a small open box of flat ribbed sheets on four wheels, four doors, the hood sloping straight down to the nose with the spare wheel on it, round fenders that stand off, the screen folded forward; an MG 34 on a swan neck that comes over the screen at the right, before the seat beside the driver; the roof lies rolled on the tail.
models['de-kubelwagen-type-82-mg34'] = {
  family: 'de-kubelwagen', real: true, paint: YELLOW, paints: { dak: { main: '#cbb07c', panel: '#8b8a63', trim: '#8a5c3a' } },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.2, cover: .26, seed: 11, long: 1.4 })] : [patches({ size: .95, cover: .34, seed: 7, long: 1.2, m: 'trim' }), patches({ size: .9, cover: .28, seed: 43, long: 1.2 })], P = [-.4, 1.41, .5]
    running82(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      body82(k); fittings82(k, { no: '1644380' }); inside(k, { y: 1.09, floor: .4, z: [.53, .04, -.6], w: .575 }); swanNeck(k, P)
      roofDown(k, 1.2, [1.09, -1.42], [1.1, -.74], 'panel'); for (const [z, y] of [[-1.2, 1.14], [-1.08, 1.12]]) pipe(k, [[.6, y, z], [.57, y + .03, z - .02], [-.57, y + .03, z - .02], [-.6, y, z]], .013, 'main', 5)
    })))
    const tur = rig.node(null, P.map(x => x * M)); let at
    const g = rig.add('main', tur, k => real(k, () => k.at(0, .035, -.1, () => { at = mg34(k); for (const s of [1, -1]) k.at(s * .042, -.02, .11, () => box(k, .012, .085, .06, { m: 'frame', b: 0 })); k.at(0, -.05, .1, () => box(k, .09, .02, .06, { m: 'frame', b: .004 })) }, [0, 0, 0]))); rig.main = { ...g, mouth: [[at[0] * M, (at[1] + .035) * M, (at[2] - .1) * M]] }
    return { tur }
  },
}

// ---------------------------------------------------------------- Type 82 with its roof up
const N82 = unit([1, 0, .138])
/** Rows of small round heads from a to b on a surface that looks along n. */
const heads = (k, a, b, n, out, r = .006, m = 'main') => k.one(() => { for (let i = 0; i < n; i++) put(k, n > 1 ? a.map((v, j) => lerp(v, b[j], i / (n - 1))) : a, out, () => k.lathe([[r, 0], [0, r * .7]], { n: 5, m })) })
/** The small things on the left side of the Type 82: hinges of plates with four rivets each, handles that stand off from a triangular plate, the catches on the posts, two round covers and the hole for the jack. */
function small82(k) {
  k.one(() => { for (const y of [.975, .655]) for (const d of [1, -1]) { k.at(.6145, y, -.07 + d * .036, () => box(k, .007, .072, .048, { b: 0 })); for (const h of [.024, -.024]) for (const e of [.024, .046]) put(k, [.618, y + h, -.07 + d * e], [1, 0, 0], () => k.lathe([[.005, 0], [0, .003]], { n: 5, m: 'main' })) } })
  for (const y of [.975, .655]) k.at(.6175, y - .05, -.07, () => k.lathe([[0, 0], [.01, .002], [.01, .098], [0, .1]], { n: 8, m: 'main' }))
  for (const [z, d, y] of [[.525, -1, .855], [-.655, 1, .835]]) {
    put(k, [.612, y, z], [1, 0, 0], () => k.plate([[.03 * d, .045], [-.052 * d, -.028], [.03 * d, -.028]].map(([a, b]) => [-a, b]).reverse(), .006, { b: 0 })); k.at(.615, y - .002, z, () => lx(k, [[0, 0], [.016, 0], [.016, .016], [.011, .024], [0, .026]], { n: 9 }))
    k.tube([[.632, y - .002, z], [.652, y - .003, z + d * .012], [.658, y - .008, z + d * .05], [.654, y - .014, z + d * .09], [.644, y - .018, z + d * .118]], .0085, { n: 7, step: 2 })
  }
  k.at(.605, .95, .645, () => box(k, .012, .035, .07, { b: .003 }), [0, .138, 0]); k.at(.616, .834, -.722, () => box(k, .014, .07, .02, { b: .003 }))
  for (const [y, z] of [[1.0, .79], [.745, .85]]) put(k, [X82(z) + .001, y, z], N82, () => k.lathe([[.021, 0], [.021, .002], [.017, .004], [0, .003]], { n: 14, hi: [1] }))
  put(k, [.611, .46, -.12], [1, 0, 0], () => { k.lathe([[.02, 0], [.02, .002], [.014, .003]], { n: 12 }); k.lathe([[.0145, .0015], [0, .0015]], { n: 12, m: 'ink' }) })
}
/** What belongs to hood and nose of the early car: the two joints beside the hood, the edge below the screen, catches, filler, the spare wheel, night lamp, lamps, horn, the two towing eyes with the bar between them. */
function nose82(k, { no, on }) {
  const H = (x, z, d = 0) => [x, hood82(z) + d, z], up = unit([0, 1, .35])
  for (const s of [1, -1]) { const L = [[s * .553, 1.15, .612], [s * .55, 1.135, .65], [s * .544, hood82(.7) + .018, .7], [s * .537, hood82(.76) + .006, .76], [s * .53, hood82(.83), .83], [s * .432, hood82(1.5), 1.5], [s * .4245, .785, 1.5565], [s * .4225, .742, 1.5875]]; for (let i = 0; i < 7; i++) seam(k, L[i], L[i + 1], i < 6 ? [0, 1, .36] : [0, .4, 1], .0065) }
  // the hood swings up to the screen; a raised edge runs across in front of the spare wheel
  painted(k, on.hood, () => bent(k, [[.82, hood82(.82) - .003], [.76, hood82(.76) + .003], [.7, hood82(.7) + .016], [.65, 1.131], [.615, 1.148], [.57, 1.152]], -.56, .56, .01, { soft: true })); k.at(0, hood82(1.5) + .002, 1.5, () => box(k, .41, .008, .012, { b: 0 }), [.34, 0, 0]); k.at(0, 1.148, .6, () => box(k, 1.17, .02, .05, { b: .004 }))
  for (const x of [.255, -.255]) put(k, H(x, .93), up, () => { k.at(0, .012, 0, () => box(k, .05, .024, .07, { b: .004 })); k.at(0, .034, .012, () => box(k, .036, .03, .024, { b: .004 })); beam(k, [0, .02, .03], [0, .062, .052], .034, .006); beam(k, [0, .062, .052], [0, .066, .082], .03, .005); k.at(.0, .016, -.045, () => box(k, .03, .005, .03, { b: 0 })) })
  k.tube([[.06, 1.118, .64], [.09, 1.14, .632], [.15, 1.155, .628], [.205, 1.172, .61], [.2, 1.185, .6]], .006, { n: 6, step: 2 }); k.at(.065, 1.12, .64, () => box(k, .05, .016, .03, { b: .003 }))
  // the filler of the tank at the right: a cone with the black cap
  put(k, H(-.385, .985, -.004), [0, 1, .12], () => { k.lathe([[.078, 0], [.076, .012], [.068, .06], [.062, .098], [.055, .1]], { n: 18, hi: [0] }); k.lathe([[.06, .094], [.064, .1], [.064, .124], [.056, .134], [.05, .137], [0, .139]], { n: 18, m: 'rubber', hi: [2] }); k.at(-.055, .1, .02, () => box(k, .03, .02, .02, { b: .003 })) })
  put(k, [.012, .97, 1.268], [0, 1, .342], () => spareWheel(k, .345, .16, vwWheel(2))); for (const x of [.16, -.16]) put(k, H(x, 1.47), up, () => box(k, .04, .03, .05, { b: .004 }))
  // the night lamp: a flat hood with a lip in front, on its foot
  k.at(.407, 0, 1.5, () => { k.at(0, .775, .01, () => k.lathe([[.045, 0], [.045, .008], [.03, .016], [.019, .03], [.019, .085], [0, .09]], { n: 12 })); k.loft([[.868, .118, .2, .03], [.9, .126, .212, .035], [.925, .112, .19, .035], [.944, .075, .12, .03]].map(([y, w, l, c], i) => ({ y, p: rect(w, l, c).map(([x, z]) => [x * (z > 0 ? .86 : 1), z - i * .01]), hi: i === 1 })), { m: 'main', soft: true }); k.at(0, .886, .11, () => box(k, .1, .034, .05, { b: .006 })); k.at(0, .884, .136, () => box(k, .088, .02, .003, { m: 'ink', b: 0 })) })
  for (const s of [1, -1]) {
    k.at(s * .606, .846, 1.445, () => { k.lathe([[0, -.088], [.03, -.082], [.052, -.055], [.064, -.015], [.066, .01]], { axis: 'z', n: 18, soft: true }); k.lathe([[.066, .004], [.071, .01], [.071, .024], [.06, .03]], { axis: 'z', n: 18, hi: [1] }); k.lathe([[.061, .026], [.035, .035], [0, .039]], { axis: 'z', n: 18, m: 'glass', soft: true }); k.at(0, -.064, -.03, () => k.lathe([[.06, -.03], [.055, -.01], [.03, .004], [.03, .02]], { n: 12 })) })
    // the eyes come out of slits in the nose
    put(k, [s * .402, .69, 1.592], [0, 0, 1], () => brick(k, .018, .004, .075, { m: 'ink' })); k.tube([[s * .402, .715, 1.58], [s * .402, .72, 1.63], [s * .402, .705, 1.665], [s * .402, .68, 1.668], [s * .402, .664, 1.64], [s * .402, .662, 1.58]], .0095, { n: 7, step: 2 })
  }
  pipe(k, [[.402, .662, 1.655], [.38, .657, 1.67], [-.38, .657, 1.67], [-.402, .662, 1.655]], .0135, 'main', 8)
  // the number: black on a plate with a black edge; the apron below the nose has three ribs
  put(k, [0, .696, 1.598], [0, 0, 1], () => { box(k, .53, .008, .098, { m: 'ink', b: 0 }); k.at(0, .005, 0, () => box(k, .518, .004, .086, { m: 'accent', b: 0 })); const id = k.piece; k.at(0, .0075, 0, () => { k.at(.172, -.009, 0, () => serial(k, 'WH', .07, { m: 'ink', on: id })); k.at(.0835, .001, 0, () => brick(k, .026, .001, .01, { m: 'ink' })); k.at(-.09, 0, 0, () => stencil(k, no, .07, { m: 'ink', on: id, gap: .2 })) }) })
  for (const x of [-.13, 0, .13]) k.at(0, 0, 0, () => beam(k, [x, .6, 1.57], [x * .8, .345, 1.318], .014, .01))
  // the horn at the left cheek of the nose
  k.at(.553, .7, 1.575, () => { k.lathe([[0, -.05], [.036, -.046], [.046, -.02], [.05, .004], [.058, .008], [.058, .02], [.048, .026], [.03, .02], [.026, .024], [0, .024]], { axis: 'z', n: 20, hi: [4] }); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => k.at(0, .013, .0255, () => brick(k, .014, .009, .003, { m: 'ink' })), [0, 0, i / 3 * PI * 2 + .5]); for (let i = 0; i < 6; i++) k.at(Math.sin(i / 3 * PI) * .05, Math.cos(i / 3 * PI) * .05, .024, () => k.lathe([[.004, 0], [0, .003]], { axis: 'z', n: 5 })) }); beam(k, [-.03, 0, -.03], [-.1, .01, -.06], .02, .03) })
}
/** The screen of the Type 82 standing up, with its wipers, the arms that show where the car turns on both posts, the mirror at the left. */
function screen82(k) {
  const a = -.518, S = (x, h, d = 0) => [x, 1.152 + h * Math.cos(a) + d * .495, .597 + h * Math.sin(a) + d * .869]
  k.at(0, 1.152, .597, () => windscreen(k, 1.17, .385, { panes: 1, bar: .03, fold: a }))
  for (const s of [1, -1]) {
    k.at(s * .597, 1.15, .6, () => { box(k, .024, .06, .05, { b: .005 }); k.at(s * .022, -.035, .012, () => { lx(k, [[0, -.012], [.011, -.01], [.011, .01], [0, .012]], { n: 8 }); box(k, .006, .05, .016, { b: 0 }) }, [.5, 0, 0]) })
    beam(k, S(s * .613, .05, .006), S(s * .613, .255, .006), .03, .052, { b: .007, up: [0, .495, .869] }); k.one(() => { for (const d of [-.014, 0, .014]) seam(k, S(s * .6295, .065, .006 + d), S(s * .6295, .24, .006 + d), [s, 0, 0], .004) })
    const x = s > 0 ? .29 : -.285, p = S(x, .03, .03), q = S(x + .165, .085, .03), t = S(x + .085, .06, .03), e = S(x + .26, .112, .03); k.at(...p, () => box(k, .03, .02, .025, { m: 'frame', b: .004 })); beam(k, p, q, .008, .008, { m: 'frame' }); beam(k, t, e, .006, .014, { m: 'rubber', up: [0, .495, .869] })
  }
  // the mirror on its arm
  pipe(k, [[.605, 1.176, .605], [.66, 1.178, .622], [.69, 1.18, .632], [.7, 1.2, .64]], .0065, 'main', 6); k.at(.706, 1.218, .622, () => k.at(0, 0, 0, () => { k.lathe([[.054, -.012], [.06, -.01], [.06, -.004], [.045, .01], [.018, .019], [0, .02]], { axis: 'z', n: 20, hi: [1] }); k.lathe([[0, -.011], [.055, -.011]], { axis: 'z', n: 20, m: 'glass' }); k.at(-.004, -.004, .024, () => box(k, .02, .024, .012, { b: .003 })) }, [-.1, .25, 0]))
}
// the roof from front to back, its left half: z, then how high it is at seven places across; the places themselves in front, and at the last bow, where it is wider; bows stand at -.13, -.52 and -1.25
const ROOF_X = [0, .28, .43, .51, .56, .6, .607], ROOF_B = [0, .28, .43, .535, .595, .616, .612], ROOF = [[.452, 1.494, 1.494, 1.494, 1.493, 1.489, 1.472, 1.445], [.43, 1.507, 1.507, 1.506, 1.504, 1.497, 1.474, 1.445], [.2, 1.566, 1.565, 1.556, 1.538, 1.507, 1.47, 1.442], [.02, 1.624, 1.622, 1.61, 1.578, 1.53, 1.469, 1.439], [-.09, 1.664, 1.662, 1.646, 1.605, 1.546, 1.467, 1.437], [-.14, 1.669, 1.667, 1.65, 1.609, 1.55, 1.467, 1.436], [-.32, 1.65, 1.646, 1.628, 1.59, 1.538, 1.468, 1.432], [-.48, 1.66, 1.655, 1.631, 1.588, 1.541, 1.475, 1.43], [-.55, 1.66, 1.655, 1.63, 1.588, 1.541, 1.476, 1.43], [-.88, 1.639, 1.634, 1.608, 1.572, 1.538, 1.484, 1.43], [-1.19, 1.645, 1.642, 1.619, 1.582, 1.548, 1.502, 1.43], [-1.25, 1.647, 1.644, 1.621, 1.584, 1.55, 1.505, 1.43], [-1.285, 1.636, 1.633, 1.611, 1.575, 1.541, 1.496, 1.43]]
const roofX = (z, j) => lerp(ROOF_X[j], ROOF_B[j], Math.max(0, Math.min(1, (-.52 - z) / .73)))
/** The canvas roof of the Type 82 put up: over three bows, its edge above the doors, behind them down to the body, with a window of two panes in its back. In each door a window in a canvas frame. */
function roofUp82(k) {
  const sides = h => [...h, ...h.slice(1).reverse().map(([x, y, z]) => [-x, y, z]).reverse()], row = half => [...half.slice(1).reverse().map(([x, y, z]) => [-x, y, z]), ...half], o = { m: 'trim', inner: 'frame', th: .006, crease: .8 }
  const last = ROOF[ROOF.length - 1], LOW = [0, .3, .46, .56, .6, .618, .624], LZ = [-1.628, -1.628, -1.628, -1.626, -1.618, -1.6, -1.575], back = t => ROOF_B.map((x, j) => [lerp(x, LOW[j], t), lerp(last[j + 1], 1.076, t), lerp(last[0], LZ[j], t) + Math.sin(t * PI) * .014 * (j < 5 ? 1 : .3)])
  k.one(() => {
    husk(k, ROOF.map(([z, ...h]) => row(h.map((y, j) => [roofX(z, j), y, z]))), { ...o, mid: [0, 1.2] })
    const T = [0, .2, .45, .7, 1]; husk(k, T.map(t => row(back(t))), { ...o, mid: [0, 1.2, -.6] })
    // the quarters: from the slanting edge behind the rear door to the corner of the back
    for (const s of [1, -1]) husk(k, T.map(t => { const e = back(t)[6], a = [lerp(roofX(-.61, 6), .626, t), lerp(1.43, 1.08, t), lerp(-.61, -.737, t)]; return [0, .22, .5, .78, 1].map(u => [s * (lerp(a[0], e[0], u) - Math.sin(u * PI) * Math.sin(t * PI) * .008), lerp(a[1], e[1], u), lerp(a[2], e[2], u)]) }), { ...o, mid: [0, 1.25, -1.1] })
  })
  // the front: the hem over the screen and the flap that hangs before its upper edge
  bent(k, [[.487, 1.408], [.468, 1.445], [.456, 1.47], [.452, 1.49]], -.59, .59, .005, { m: 'trim', inner: 'frame' }); pipe(k, [[.6, 1.484, .45], [-.6, 1.484, .45]], .0075, 'trim', 6)
  k.mirror(() => {
    pipe(k, [[.585, 1.486, .44], [.55, 1.514, .22], [.505, 1.582, .02], [.462, 1.636, -.12]], .003, 'trim', 4); pipe(k, [[.462, 1.618, -.52], [.53, 1.574, -.54], [.578, 1.516, -.56], [.608, 1.445, -.595]], .003, 'trim', 4)
    pipe(k, [[.609, 1.447, .448], [.611, 1.441, .1], [.611, 1.432, -.35], [.611, 1.43, -.58], [.613, 1.405, -.617], [.62, 1.27, -.668], [.63, 1.082, -.738]], .0065, 'trim', 5)
    // the two windows: canvas frames that stand on the doors, with brown studs at the lower corners
    const P = l => l.map(([z, y]) => [lerp(.612, .6, (y - 1.09) / .35), y, z]), w = (out, hole) => { cut(k, P(out), [P(hole)], { out: [1, 0, 0], m: 'trim', th: .01 }); k.clear(() => cut(k, P(hole).map(([x, y, z]) => [x - .004, y, z]), [], { out: [1, 0, 0], m: 'glass', th: .003 }), { cells: 0, full: .28 }) }
    w([[.592, 1.088], [.398, 1.44], [-.078, 1.435], [-.092, 1.084]], [[.497, 1.153], [.367, 1.4], [-.038, 1.397], [-.052, 1.157]]); w([[-.098, 1.084], [-.084, 1.435], [-.585, 1.43], [-.612, 1.4], [-.733, 1.08]], [[-.205, 1.15], [-.19, 1.392], [-.54, 1.397], [-.553, 1.385], [-.668, 1.162]])
    for (const z of [.56, .525, -.05, -.078, -.112, -.14, -.66, -.69]) heads(k, [.6115, 1.112, z], [], 1, [1, 0, 0], .0065, 'panel')
    // toggles hold the hem of the canvas on the body
    k.one(() => { for (const z of [-.755, -1.01, -1.28, -1.55]) { k.at(.632, 1.098, z, () => box(k, .01, .05, .01, { m: 'frame', b: 0 })); k.at(.638, 1.108, z, () => box(k, .006, .012, .03, { m: 'frame', b: 0 })) } })
  })
  // in the back a window of two panes
  const A = back(.62)[0], B = back(.96)[0], up = unit(sub(back(.4)[0], back(.8)[0])), n = unit(cross(up, [1, 0, 0])), out = n[2] < 0 ? n : n.map(v => -v)
  put(k, [0, 1.245, lerp(A[2], B[2], (A[1] - 1.245) / (A[1] - B[1])) - .004], out, () => { for (const s of [1, -1]) k.at(s * .124, .0, 0, () => { k.at(0, .002, 0, () => box(k, .236, .006, .148, { m: 'trim', b: 0 })); k.at(0, .0055, 0, () => box(k, .208, .004, .12, { m: 'glass', b: 0 })) }) }, up)
}
/** The spade at the left of the hood, its handle to the front: a round blade in a holder of sheet metal, a strap on a foot on the fender. */
function spade82(k) {
  const a = [.535, 1.008, 1.435], b = [.598, .902, .93]; put(k, a, sub(b, a), () => { k.lathe([[0, -.022], [.02, -.016], [.0235, 0], [.019, .03], [.0165, .06], [.017, .4], [.018, .44]], { m: 'panel', n: 10 }); k.lathe([[.0185, .4], [.02, .41], [.017, .52], [.015, .53]], { n: 9 }) })
  put(k, [.604, .868, .775], N82, () => { k.at(0, .006, 0, () => k.plate([[.13, -.1], [.13, .1], [.05, .11], [-.03, .102], [-.09, .07], [-.13, .01], [-.13, -.03], [-.09, -.08], [-.03, -.106], [.05, -.112]], .008, { b: .002, low: true })); k.at(.1, .012, -.005, () => box(k, .07, .018, .23, { b: .004 })); pipe(k, [[.062, .02, -.115], [.05, .024, -.05], [.05, .024, .05], [.062, .02, .12]], .007, 'main', 5); k.at(.045, .01, .15, () => k.lathe([[.014, 0], [.014, .006], [0, .008]], { n: 9 })) })
  k.at(.585, 0, 1.075, () => { k.at(.004, .93, 0, () => box(k, .05, .05, .03, { m: 'frame', b: .005 })); beam(k, [.004, .905, .0], [.008, .815, .01], .006, .026); k.at(.012, .812, .012, () => box(k, .04, .008, .035, { b: 0 })) })
}
/** Painted white: the board with the weights on the left front door, and on the right front fender the sign of a motorised unit. */
function signs82(k, on) {
  const X = .6135, q = (y, z, h, l) => k.at(X, y, z, () => brick(k, .001, h, l, { m: 'accent' })); painted(k, on.door[0], () => {
    for (const [y, L] of [[1.004, [[.412, .33], [.315, .245], [.228, .15], [.132, .06]]], [.82, [[.412, .37], [.352, .25], [.232, .135], [.117, .06]]]]) for (const [a, b] of L) q(y, (a + b) / 2, .009, a - b); for (const z of [.416, .056]) for (const [a, b] of [[1.0, .955], [.94, .875], [.86, .824]]) q((a + b) / 2, z, a - b, .009)
  })
  for (const [t, y, z] of [['KFZ 1', .972, .353], ['LEERGEW', .938, .318], ['0.76 T', .953, .128], ['NUTZLAST', .884, .313], ['0.45 T', .878, .128], ['VE KL', .848, .353], ['II', .846, .135]]) put(k, [X - (/5/.test(t) ? .013 : .003), y, z], [1, 0, 0], () => (/5/.test(t) ? serial : stencil)(k, t, .024, { on: on.door[0] }))
  // on the slope of the fender: a box with gaps in its lines on two small wheels
  put(k, [-.662, .7055, 1.5445], [0, 1, 1], () => painted(k, on.fender[1], () => { const b = (x, z, w, l) => k.at(x, .004, z, () => brick(k, w, .001, l, { m: 'accent' })); for (const s of [1, -1]) { b(s * .038, .035, .052, .006); b(s * .038, -.035, .052, .006); b(s * .064, .024, .006, .024); b(s * .064, -.022, .006, .026); k.at(s * .038, .004, -.052, () => k.one(() => { for (let i = 0; i < 6; i++) if (i) k.at(Math.sin(i / 3 * PI) * .0095, 0, Math.cos(i / 3 * PI) * .0095, () => brick(k, .009, .001, .004, { m: 'accent' }), [0, i / 3 * PI, 0]) })) } }))
}
// Type 82, the Kübelwagen, unarmed, as the car WH-282640 stands in the army museum in Vienna: dark grey, its tan canvas roof up over three bows, four doors with windows in canvas frames, smooth caps on the wheels as on the cars of the first years, the spare wheel with such a cap on the sloping hood, the spade at the left, a bar between the two towing eyes, the weights in white on the left front door.
models['de-kubelwagen-type-82'] = {
  family: 'de-kubelwagen', real: true, paint: { ...GREY, trim: '#bba985', panel: '#8c6a48' }, paints: { dak: { main: '#cbb07c', trim: '#b39c6e', panel: '#8a5c3a' } },
  build(rig, u) {
    running82(rig, vwWheel(2))
    const g = rig.add('body', null, k => coat(k, { camo: [] }, () => real(k, () => {
      const on = body82(k, { fine: true }); inside(k, { y: 1.09, floor: .4, z: [.53, .04, -.6], w: .575 }); nose82(k, { no: '282640', on }); screen82(k); roofUp82(k); spade82(k); signs82(k, on)
      back82(k, '282640'); for (const s of [1, -1]) { k.at(s * .535, .96, -1.7, () => tailLamp(k, .06, 'panel')); beam(k, [s * .535, .985, -1.66], [s * .535, 1.0, -1.7], .03, .03) }
    })))
    // it carries no gun: a shot would leave over the hood
    rig.main = { ...g, mouth: [[0, 1.35 * M, 1.8 * M]] }
    return {}
  },
}
