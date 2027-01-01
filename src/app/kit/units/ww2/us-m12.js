// The M12: a 155 mm gun of the First World War on the long chassis of the M3 medium tank. Measured on seven photographs with known cameras and on the plates of its manual. Sizes are in metres; z = 0 is where leeGear of us-m3-lee.js has it, +X the left side.
// To be used again: m12Gear and heavyBogie (the strong bogie with the roller behind it), castNose (three castings with drums), gunM1918 (the 155 mm gun M1917 and M1918 in its cradle), m12Spade (the folded spade), deckLamp.
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { beam, bent, brick, kit, painted, panel, pipe, put, real } from './rolling.js'
import { words } from './us-jeep.js'
import { leeLink, openWheel, studRow } from './us-m3-lee.js'
import { OLIVE, ringStar } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, m = P => P.map(p => p * M)
/** A bar along Z with the same outline all the way: P = [[x, y]...] around it. */
const along = (k, z0, z1, P, o) => skin(k, [z0, z1].map(z => P.map(([x, y]) => [x, y, z])), o)
const both = P => [...P, ...P.map(([x, y]) => [-x, y]).reverse()]

// ---------------------------------------------------------------- the running gear
/** One heavy bogie in metres around the height of its axles: the box that narrows downwards with four ribs, the gusset for the roller behind it, two arms and two levers with their pads. */
export const heavyBogie = k => real(k, () => {
  A.prism(k, [[.24, .577], [-.225, .577], [-.215, .42], [-.125, .375], [-.088, .068], [.145, .068], [.17, .375], [.24, .4]], { w: .33, b: .008 })
  k.one(() => { for (const [a, b] of [[.15, .122], [.066, .055], [-.018, -.012], [-.1, -.078]]) k.at(.18, 0, 0, () => A.prism(k, [[a + .013, .57], [a - .013, .57], [b - .012, .225], [b + .012, .225]], { w: .05, b: 0 })) })
  k.at(.172, 0, 0, () => A.prism(k, [[.14, .225], [-.08, .225], [-.086, .07], [.143, .07]], { w: .05, b: 0 })); k.one(() => { for (const z of [-.035, .065]) k.at(.197, .125, z, () => k.lathe([[.022, 0], [.022, .014], [0, .016]], { axis: 'x', n: 6 })) })
  k.at(.1, 0, 0, () => A.prism(k, [[-.2, .58], [-.44, .605], [-.45, .555], [-.215, .42]], { w: .04, b: 0 })); k.at(-.12, 0, 0, () => A.prism(k, [[-.2, .58], [-.44, .605], [-.45, .555], [-.215, .42]], { w: .04, b: 0 }))
  for (const s of [1, -1]) {
    k.at(.12, 0, 0, () => A.prism(k, [[s * .06, .145], [s * .1, .135], [s * .34, .066], [s * .43, .066], [s * .48, .035], [s * .49, -.02], [s * .455, -.06], [s * .39, -.06], [s * .06, .035]], { w: .1, b: .006 }))
    k.at(.06, 0, 0, () => A.prism(k, [[s * .09, .275], [s * .14, .265], [s * .28, .195], [s * .335, .165], [s * .36, .11], [s * .33, .085], [s * .22, .13], [s * .09, .2]], { w: .14, b: .006 })); k.at(.12, .118, s * .27, () => brick(k, .15, .035, .15), [s * .28, 0, 0])
    k.at(.17, 0, s * .4265, () => k.lathe([[.05, 0], [.05, .035], [.026, .04], [.02, .05], [0, .05]], { axis: 'x', n: 6 }))
  }
})
/** The drive wheel: two flat plates with 13 teeth; 13 slots and 9 nuts on the outer one. */
const platedDrive = (k, r) => {
  const P = []; for (let i = 0; i < 13; i++) for (const [d, q] of [[-.17, .87], [-.075, 1.16], [.075, 1.16], [.17, .87]]) P.push([Math.sin((i + d * 1.9) / 13 * PI * 2) * r * q, Math.cos((i + d * 1.9) / 13 * PI * 2) * r * q])
  for (const x of [.27, -.27]) k.at(x - .03, 0, 0, () => k.at(0, 0, 0, () => k.plate(P, .06, { b: 0, low: true }), [0, 0, -PI / 2]))
  k.one(() => { A.begin(k, 'ink'); for (let i = 0; i < 13; i++) { const a = (i + .5) / 13 * PI * 2, at = (u, v) => { const R = r * .66 + u, c = Math.cos(a), s = Math.sin(a); return [.304, c * R - s * v, s * R + c * v] }, O = Array.from({ length: 6 }, (_, j) => at(Math.cos(j * PI / 3) * .07, Math.sin(j * PI / 3) * .034)); for (let j = 1; j < 5; j++) k.tri(O[0], O[j], O[j + 1], [1, 0, 0]) } })
  k.lathe([[.3, -.27], [.3, .25]], { axis: 'x', n: 13 }); k.lathe([[.22, .3], [.21, .33], [.13, .33], [.12, .31], [0, .31]], { axis: 'x', n: 14, hi: [0] }); A.studs(k, 9, .255, .3, .03)
}
/** The running gear: the wheels of the M3 on heavy bogies, each with its roller behind it. */
export const m12Gear = (rig, { link = leeLink } = {}) => {
  const c = [2.71, .285, -2.15], y = .59
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link, sag: .012, road: [{ at: c.flatMap(q => [q + .725, q - .725]), y, r: .432, look: openWheel }], sprocket: { at: [4.27, 1.34], r: .5, look: platedDrive },
    idler: { at: [-4.1, 1.3], r: .47, look: k => { A.spoked(k, .47, { x: [-.17, .17], rim: .07, spokes: 6, arm: .09, hub: .36, bolts: 0, dome: .09, n: 18 }) } },
    rollers: { at: c.map(q => [q - .73, 1.585]), r: .18, look: k => k.lathe([[0, -.16], [.18, -.16], [.18, .16], [.15, .18], [.07, .17], [.06, .24], [0, .24]], { axis: 'x', n: 12, hi: [2] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => heavyBogie(k)); k.at(-.4, 1.3, -4.1, () => k.rod(.13, .36, { axis: 'x', n: 8 })) },
  })
}

// ---------------------------------------------------------------- the nose
/** The front from the bolted edge down, as [z, y]: the castings themselves, and the ribs between them. */
const FACE = [[2.285, 1.375], [2.29, 1.285], [2.335, 1.215], [2.405, 1.13], [2.472, 1.03], [2.521, .915], [2.535, .8], [2.516, .69], [2.445, .6], [2.33, .52], [2.15, .46]]
/** The point of that front u across (+X) and v down along it from the bolted edge, in metres. */
const onFace = (u, v) => { let i = 1, d = Math.max(0, v); for (; i < FACE.length - 1; i++) { const l = Math.hypot(FACE[i][0] - FACE[i - 1][0], FACE[i][1] - FACE[i - 1][1]); if (d <= l) break; d -= l } const a = FACE[i - 1], b = FACE[i], t = d / Math.hypot(b[0] - a[0], b[1] - a[1]); return [u, lerp(a[1], b[1], t), lerp(a[0], b[0], t)] }
/** The nose of three castings as it is on photographs: flat in front, a round drum at each end that stands out farther. Returns the id of the castings. In metres. */
export function castNose(k) {
  skin(k, [.8, -.8].map(x => FACE.map(([z, y]) => [x, y, z])), { soft: true }); const id = k.piece, c = [2.2, .84], F = FACE.slice(1).map(([z, y]) => { const l = Math.hypot(z - c[0], y - c[1]); return [c[0] + (z - c[0]) * (1 + .04 / l), c[1] + (y - c[1]) * (1 + .04 / l)] })
  k.mirror(() => {
    k.at(0, .755, 2.5, () => k.lathe([[.28, .47], [.31, .53], [.335, .58], [.34, .74], [.3, .8], [0, .81]], { axis: 'x', n: 22, soft: true })); k.at(.44, .66, 2.5, () => A.prism(k, [[-.1, .1], [.08, .05], [.08, -.05], [-.1, -.1]], { w: .05, b: 0 })); kit(k, [.44, .66, 2.56], [0, -.35, 1], () => A.shackle(k, { w: .2, l: .32, r: .045 }))
    k.at(.285, 0, 0, () => { A.prism(k, F, { w: .06, b: 0 }); for (const s of [1, -1]) for (let i = 1; i < 8; i++) for (const t of [.05, .55]) { const a = F[i], b = F[i + 1], q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)].map((v, j) => c[j] + (v - c[j]) * .955); studRow(k, [s * .03, q[1], q[0]], [s * .03, q[1], q[0]], 1, [s, 0, 0], .019) } })
  })
  studRow(k, [-.25, 1.33, 2.29], [.26, 1.33, 2.29], 7, [0, .04, 1], .021); for (const x of [.365, .49, .57, .65, .725]) for (const s of [1, -1]) studRow(k, [s * x, 1.33, 2.29], [s * x, 1.33, 2.29], 1, [0, .04, 1], .021)
  return id
}

// ---------------------------------------------------------------- the hull
const S = 1.337, IN = .79, LOW = 1.232, TOP = 1.79, BACK = -2.33, HIGH = 2.24
/** The leaning plate in front of the crew: [y, z] of its edges. */
const CAB = [[TOP - .005, 1.345], [1.515, 1.49]], CN = [0, .145, .27]
/** On that plate, x across and t = 0..1 down. In metres, +Z up. */
const onCab = (k, x, t, fn) => put(k, [x, lerp(CAB[0][0], CAB[1][0], t), lerp(CAB[0][1], CAB[1][1], t)], CN, fn)
/** The hull without gun and spade. Returns the ids of the plates that carry signs: { left, right, front, nose }. */
export function m12Hull(k) {
  const id = { nose: castNose(k) }, V = (P, o) => panel(k, P, { th: .022, ...o }).id
  A.prism(k, [[2.2, 1.2], [2.2, .46], [-1.95, .46], [-2.35, .72], [-2.35, 1.12], [-1, 1.12]], { w: 1.56, b: 0 }); k.mirror(() => { k.at(.785, .78, -.56, () => k.lathe([[.11, 0], [.11, .012], [.05, .02], [0, .02]], { axis: 'x', n: 12 })); k.at(1.06, LOW + .01, -.36, () => brick(k, .55, .02, 3.9, { m: 'frame' })) })
  // the front: a deck that falls to the bolted edge, the leaning plate with two doors, the roof over the crew
  A.prism(k, [[1.2, 1.2], [1.2, 1.515], [1.49, 1.515], [1.75, 1.5], [2, 1.46], [2.275, 1.375], [2.275, 1.2]], { w: 1.66, b: 0 })
  id.front = V([[.84, ...CAB[0]], [-S, ...CAB[0]], [-S, CAB[1][0], CAB[1][1]], [.84, CAB[1][0], CAB[1][1]]], { out: CN })
  V([[-S, CAB[1][0], CAB[1][1]], [-.83, CAB[1][0], CAB[1][1]], [-.83, LOW, 1.58], [-S, LOW, 1.58]], { out: [0, .3, 1] })
  V([[.84, ...CAB[0]], [.84, CAB[1][0], CAB[1][1]], [.84, LOW, 1.49], [.84, LOW, .85], [.84, TOP, .85]], { out: [1, 0, 0] })
  V([[.84, TOP, .8], [-S, TOP, .8], [-S, TOP - .005, 1.345], [.84, TOP - .005, 1.345]], { out: [0, 1, 0] })
  V([[IN, TOP, .8], [-IN, TOP, .8], [-IN, 1.5, .8], [IN, 1.5, .8]], { out: [0, 0, -1] })
  // the sides: to the left the crew sits behind a wall made higher with two more strips
  id.left = V([[S, TOP, BACK], [S, TOP, .853], [S, LOW, .853], [S, LOW, BACK]], { out: [1, 0, 0] }); for (const [a, b] of [[TOP, 2.02], [2.02, HIGH]]) V([[S, a + .003, BACK], [S, a + .003, -1], [S, b, -1], [S, b, BACK]], { out: [1, 0, 0] })
  studRow(k, [S, TOP - .035, -.9], [S, TOP - .035, .8], 18, [1, 0, 0], .01); studRow(k, [-S, TOP - .035, -2.25], [-S, TOP - .035, 1.25], 36, [-1, 0, 0], .01)
  id.right = V([[-S, TOP, BACK], [-S, TOP - .005, 1.345], [-S, CAB[1][0], CAB[1][1]], [-S, LOW, 1.58], [-S, LOW, BACK]], { out: [-1, 0, 0] })
  V([[S, TOP, .85], [.84, TOP, .85], [.84, LOW, .85], [S, LOW, .85]], { out: [0, 0, 1] }); put(k, [1.17, 1.66, .855], [0, 0, 1], () => { k.lathe([[.035, 0], [.03, .03], [0, .035]], { n: 8 }); k.at(0, 0, -.06, () => brick(k, .03, .03, .1)) })
  V([[S, TOP, .85], [IN, TOP, .85], [IN, TOP, -1], [S, TOP, -1]], { out: [0, 1, 0] }); V([[-S, TOP, .8], [-IN, TOP, .8], [-IN, TOP, -1.72], [-S, TOP, -1.72]], { out: [0, 1, 0] })
  k.mirror(() => V([[IN, TOP, .8], [IN, TOP, -1], [IN, 1.13, -1], [IN, 1.13, .8]], { out: [-1, 0, 0] })); V([[-IN, TOP, -1], [-IN, TOP, BACK], [-IN, 1.13, BACK], [-IN, 1.13, -1]], { out: [1, 0, 0] }); V([[IN, 1.6, -1], [IN, 1.6, BACK], [IN, 1.13, BACK], [IN, 1.13, -1]], { out: [-1, 0, 0] })
  V([[S - .03, HIGH, -1.004], [1.2, HIGH, -1.004], [1.05, 2.1, -1.004], [IN, 2.02, -1.004], [IN, 1.3, -1.004], [S - .03, 1.3, -1.004]], { out: [0, 0, 1] }); V([[.03 - S, TOP - .004, -1.72], [-IN, TOP - .004, -1.72], [-IN, 1.25, -1.72], [.03 - S, 1.25, -1.72]], { out: [0, 0, -1] })
  // the back plates of both sponsons
  V([[S, HIGH, BACK], [1.22, HIGH, BACK], [1.05, 2.06, BACK], [IN, 2.02, BACK], [IN, LOW, BACK], [S, LOW, BACK]], { out: [0, 0, -1] }); V([[-S, TOP, BACK], [-IN, TOP, BACK], [-IN, LOW, BACK], [-S, LOW, BACK]], { out: [0, 0, -1] })
  // the room of the engine: two guards of mesh, the plate between them, the wall behind; the floor around the gun
  V([[IN, 1.52, .8], [-IN, 1.52, .8], [-IN, 1.52, -.36], [IN, 1.52, -.36]], { out: [0, 1, 0] }); V([[IN, 1.52, -.36], [-IN, 1.52, -.36], [-IN, 1.13, -.36], [IN, 1.13, -.36]], { out: [0, 0, -1] })
  for (const [z, l] of [[.69, .17], [-.15, .32]]) kit(k, [0, 1.523, z], [0, 1, 0], () => A.louvre(k, 1.36 * M, l * M, { kind: 'mesh', n: l > .2 ? 7 : 4, cross: 30, rim: .05, h: .05 })); for (const x of [.35, -.35]) { kit(k, [x, 1.525, .42], [0, 1, 0], () => A.handle(k, .26, .08)); kit(k, [x, 1.36, -.365], [0, 0, -1], () => A.handle(k, .26, .08)) }
  V([[IN, 1.13, -.36], [-IN, 1.13, -.36], [-IN, 1.13, -2.42], [IN, 1.13, -2.42]], { out: [0, 1, 0] }); k.at(0, 1.133, -2.12, () => { k.plate(A.oblong(.86, .44, .02), .02); kit(k, [0, .02, .1], [0, 1, 0], () => A.handle(k, .24, .05)) })
  k.mirror(() => k.at(.6, 1.13, -.55, () => k.lathe([[.13, 0], [.13, .3], [.165, .32], [.165, .36], [.12, .44], [0, .47]], { n: 14, hi: [3] })))
  return id
}
/** The small lamp on the deck with its marker lamp on top, behind a bow that leans forward. */
export const deckLamp = k => {
  k.at(0, .045, 0, () => k.lathe([[.03, -.06], [.018, -.04], [.018, .02]], { n: 7 })); k.at(0, .105, 0, () => { k.lathe([[0, -.07], [.035, -.06], [.062, -.01], [.068, .02], [.068, .032], [.058, .034]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.06, .028], [.03, .042], [0, .046]], { axis: 'z', n: 12, m: 'glass' }) })
  k.at(0, .2, -.005, () => k.lathe([[0, -.035], [.02, -.03], [.026, .0], [.026, .03], [0, .032]], { axis: 'z', n: 8 })); k.at(0, .175, -.005, () => brick(k, .02, .03, .02))
  pipe(k, [[-.1, -.02, -.02], [-.102, .1, .09], [-.095, .2, .1], [-.06, .29, .05], [0, .315, .02], [.06, .29, .05], [.095, .2, .1], [.102, .1, .09], [.1, -.02, -.02]], .011, 'main', 5)
}
/** All that stands on the front: doors with their slits, the fan cap, lamps, the folded fork that holds the barrel on the road, guards, boxes, tools. */
export function m12Front(k) {
  for (const x of [.52, -.535]) {
    onCab(k, x, .5, () => { k.plate(A.oblong(.48, .255, .02), .018, { b: .004 }); k.at(0, .016, .0, () => { k.plate([[-.15, .068], [.15, .068], [.15, -.035], [.1, -.075], [-.1, -.075], [-.15, -.035]], .022, { b: .006 }); k.at(0, .022, .008, () => { k.plate(A.oblong(.215, .085, .012), .018, { b: .004 }); k.at(0, .019, .008, () => brick(k, .17, .006, .032, { m: 'ink' })); k.at(0, .019, -.026, () => brick(k, .17, .006, .012, { m: 'ink' })) }) }) })
    for (const d of [-.16, .16]) onCab(k, x + d, .07, () => k.at(0, .024, 0, () => k.lathe([[.014, -.05], [.014, .05]], { axis: 'x', n: 6 })))
    k.at(x, TOP, 1.06, () => { k.plate(A.oblong(.52, .44, .03), .014, { b: .004 }); kit(k, [0, .014, -.14], [0, 1, 0], () => A.handle(k, .2, .06)) })
  }
  onCab(k, -.09, .55, () => { k.lathe([[.055, 0], [.055, .03], [.042, .04]], { n: 12, hi: [1] }); k.at(0, .012, 0, () => k.lathe([[.043, .01], [0, .012]], { n: 12, m: 'ink' })) })
  k.at(0, 1.475, 1.9, () => k.lathe([[.085, -.02], [.085, .03], [.122, .035], [.128, .06], [.1, .1], [.05, .115], [0, .117]], { n: 18, soft: false, hi: [3] }))
  // the fork: two legs from their hinges, half a ring around the fan cap, the other half thrown open to the left
  for (const s of [1, -1]) { onCab(k, s * .205, .5, () => { brick(k, .07, .05, .09); k.at(0, .03, 0, () => k.lathe([[.018, -.05], [.018, .05]], { axis: 'x', n: 7, m: 'metal' })) }); beam(k, [s * .205, 1.67, 1.45], [s * .135, 1.53, 1.8], .05, .03, { b: 0 }) }
  const ring = (x, a0, a1) => k.at(x, 1.515, 1.9, () => { const n = 8; skin(k, Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n), c = Math.cos(a), s = Math.sin(a); return [[.16, .03], [.138, .03], [.138, -.03], [.16, -.03]].map(([r, y]) => [c * r, y, s * r]) })) })
  ring(0, 0, -PI); ring(.315, PI, 0); k.at(.158, 1.515, 1.9, () => k.lathe([[.016, -.035], [.016, .035]], { n: 7, m: 'metal' })); k.at(.475, 1.515, 1.9, () => { brick(k, .05, .03, .03); k.at(.03, .0, 0, () => { k.lathe([[.01, -.05], [.01, .05]], { n: 5, m: 'metal' }); brick(k, .012, .02, .08, { m: 'metal' }) }) })
  k.mirror(() => k.at(.655, 1.4, 2.19, () => deckLamp(k)))
  // the guards over the tracks
  k.mirror(s => {
    // in front only the inner corner hangs down to the nose: the edge runs slanting from the outside to there
    const z0 = s > 0 ? .855 : 1.5, line = [[z0, 1.238, S], [2.4, 1.243, S], [2.54, 1.236, 1.2], [2.66, 1.205, 1.065], [2.76, 1.16, .94], [2.83, 1.11, .84]].reverse(); bent(k, line.map(([z, y]) => [z, y]), .8, S, .016, { wide: line.map(([, , x]) => [.8, x]) })
    panel(k, [[.805, 1.235, 2.4], [.805, 1.2, 2.66], [.805, 1.11, 2.83], [.805, .98, 2.8], [.805, 1.04, 2.5]], { out: [1, 0, 0], th: .012 }); pipe(k, [[1.2, 1.25, 2.43], [1.0, 1.236, 2.62]], .01, 'main', 5)
    k.at(S - .006, 0, 0, () => A.prism(k, [[z0 + .05, 1.236], [z0 + .1, 1.198], [2.32, 1.198], [2.39, 1.236]], { w: .012, b: 0 })) })
  // left: the box of the crew with its lock, a second one behind it
  k.at(1.065, 1.242, 2.115, () => { k.at(0, .0725, 0, () => brick(k, .45, .145, .48)); k.at(0, .145, 0, () => k.plate(A.oblong(.47, .5, .01), .03, { b: .004 })); k.at(0, .1, .243, () => { brick(k, .035, .06, .014, { m: 'metal' }); k.at(0, -.03, .012, () => brick(k, .035, .04, .016, { m: 'metal' })) }); for (const x of [-.15, .15]) k.at(x, .11, .243, () => brick(k, .025, .09, .01)) })
  k.at(1.16, 1.242, 1.66, () => { k.at(0, .1, 0, () => brick(k, .28, .2, .15)); k.at(0, .2, 0, () => k.plate(A.oblong(.3, .17, .008), .02, { b: .003 })) })
  // right: the rack with the tools
  k.at(-1.06, 1.242, 2.03, () => {
    k.one(() => { for (const x of [-.25, .25]) for (const z of [-.42, .42]) k.at(x, .035, z, () => brick(k, .025, .07, .025)); for (const x of [-.25, .25]) k.at(x, .075, 0, () => brick(k, .03, .012, .88)); for (const z of [-.42, -.14, .14, .42]) k.at(0, .075, z, () => brick(k, .5, .012, .04)) })
    pipe(k, [[-.19, .1, -.38], [-.19, .1, .4]], .022, 'main', 8); pipe(k, [[-.12, .095, -.38], [-.12, .095, .4]], .018, 'metal', 8); kit(k, [-.02, .085, 0], [0, 1, 0], () => A.tool(k, 'shovel', .9)); kit(k, [.12, .085, .0], [0, 1, 0], () => A.tool(k, 'axe', .9))
  })
}
/** The load on both sides: seats of the crew, box, filler, winch for the spade, staves, tow cable. */
export function m12Sides(k) {
  k.at(1.085, 1.8, .45, () => { k.at(0, .1, 0, () => brick(k, .5, .205, .68)); k.at(0, .205, 0, () => k.plate(A.oblong(.52, .7, .012), .03, { b: .005 })); for (const x of [-.13, .13]) k.at(x, .12, .342, () => brick(k, .05, .018, .006, { m: 'ink' })) })
  k.at(1.03, TOP, -.8, () => { k.plate(A.oblong(.19, .19, .015), .035, { b: .006 }); k.at(0, .035, 0, () => brick(k, .1, .02, .03)) }); pipe(k, [[1.24, TOP + .02, .0], [1.24, TOP + .025, -.5], [1.2, TOP + .02, -.66]], .012, 'metal', 6)
  for (const [z, l] of [[-1.29, .5], [-1.83, .5]]) { k.at(1.24, 1.9, z, () => k.at(0, 0, 0, () => k.plate(A.oblong(.36, l, .05), .1, { m: 'trim', b: .03 }), [0, 0, 1.45])); k.at(.99, 1.58, z, () => k.plate(A.oblong(.4, l - .04, .06), .09, { m: 'trim', b: .025 })); k.at(.98, 1.42, z, () => brick(k, .36, .3, .36, { m: 'frame' })) }
  // the winch: a toothed wheel, a brake wheel, the drum between them, on two feet
  k.at(-.99, 1.99, -1.09, () => {
    k.lathe([[0, -.13], [.2, -.13], [.2, -.1], [.15, -.095], [.06, -.09], [.06, .08], [.16, .085], [.16, .125], [0, .125]], { axis: 'x', n: 20, hi: [1] }); k.lathe([[.02, -.2], [.02, .2]], { axis: 'x', n: 7, m: 'metal' }); k.lathe([[.072, -.07], [.072, .07]], { axis: 'x', n: 10, m: 'metal' })
    for (const x of [-.17, .165]) k.at(x, 0, 0, () => A.prism(k, [[-.12, -.2], [.12, -.2], [.03, .03], [-.03, .03]], { w: .02, b: 0 })); beam(k, [.15, -.18, .1], [.19, .3, .02], .02, .02); pipe(k, [[-.19, 0, 0], [-.19, -.06, .24], [-.26, -.06, .24]], .014, 'metal', 5)
  })
  k.one(() => { for (let i = 0; i < 4; i++) k.at(-.82 - i * .04, 1.835, 0, () => k.lathe([[0, -.92], [.016, -.92], [.016, 1.5], [0, 1.5]], { axis: 'z', n: 6, m: 'trim' })) }); for (const z of [1.3, .42, -.5]) k.at(-.88, 1.825, z, () => brick(k, .2, .07, .04)); k.at(-.88, 1.835, 1.49, () => brick(k, .17, .05, .07, { m: 'metal' }))
  pipe(k, [[-1.26, 1.812, -1.5], [-1.27, 1.812, -.4], [-1.26, 1.812, .7], [-1.2, 1.812, 1.0], [-1.05, 1.812, 1.06]], .014, 'metal', 6); for (const [x, z] of [[-1.26, -1.56], [-1.0, 1.07]]) k.at(x, 1.812, z, () => k.lathe([[.03, 0], [.05, .012], [.07, 0], [.05, -.012], [.03, 0]], { n: 10, m: 'metal' }))
  k.at(-1.07, TOP, -.35, () => { k.plate(A.oblong(.19, .19, .015), .035, { b: .006 }); k.at(0, .035, 0, () => brick(k, .1, .02, .03)) }); k.at(-1.1, TOP + .045, -1.5, () => brick(k, .24, .09, .17))
  // the open bin behind the winch
  k.at(-1.06, 1.43, -2.03, () => brick(k, .52, .36, .56, { m: 'frame' })); k.at(-1.06, 1.72, -2.02, () => k.lathe([[0, -.25], [.07, -.25], [.1, -.22], [.105, .05], [.1, .2], [.07, .24], [0, .24]], { axis: 'x', n: 10, m: 'trim' })); k.at(-1.18, 1.64, -2.22, () => brick(k, .16, .1, .14))
}
/** The back: guards over the idlers, struts, lamps, stays, the brackets in which the spade turns. */
export function m12Rear(k) {
  k.mirror(s => {
    bent(k, [[-2.2, 1.24], [-2.31, 1.17], [-2.55, 1.162], [-2.73, 1.1], [-2.85, .98], [-2.93, .81], [-2.955, .64]], .8, S - .005, .016); k.at(.965, .935, -2.9, () => A.prism(k, [[0, .05], [-.1, 0], [0, -.05]], { w: .22, b: 0 }))
    beam(k, [1.3, 1.72, BACK - .02], [1.17, 1.15, -2.72], .035, .012); put(k, [1.14, 1.51, BACK], [0, 0, -1], () => { k.lathe([[.062, 0], [.062, .05], [.05, .05], [.05, .012]], { n: 12 }); k.lathe([[.05, .01], [0, .012]], { n: 12, m: 'ink' }); if (s > 0) k.lathe([[.02, .012], [.02, .03], [0, .032]], { n: 8, m: 'glow' }) }); k.at(1.25, 1.48, BACK - .02, () => brick(k, .05, .09, .04)); k.at(1.07, 1.75, BACK - .015, () => brick(k, .14, .025, .03))
    k.at(1.3, 0, 0, () => A.prism(k, [[-.978, LOW], [-1.096, LOW], [-1.07, .74], [-.998, .74]], { w: .045, b: 0 })); k.at(1.28, LOW - .01, -1.04, () => brick(k, .1, .02, .17))
    k.at(.755, 0, 0, () => A.prism(k, [[-2.35, 1.3], [-2.92, 1.3], [-2.94, 1], [-2.87, .76], [-2.79, .66], [-2.5, .66], [-2.35, .76]], { w: .016, b: 0 })); bent(k, [[-2.92, 1.3], [-2.94, 1], [-2.87, .76], [-2.79, .66]], .7, .765, .016)
    k.at(.77, 1.3, -2.36, () => brick(k, .06, .3, .07))
  })
  put(k, [-.97, 1.52, BACK - .07], [0, 1, 0], () => { k.lathe([[0, -.21], [.05, -.21], [.06, -.19], [.06, .12], [.03, .17], [.03, .2], [0, .21]], { n: 12, hi: [2] }); k.at(0, .2, -.03, () => brick(k, .03, .02, .1, { m: 'metal' })) }); for (const y of [1.42, 1.6]) k.at(-.97, y, BACK - .05, () => brick(k, .14, .02, .1))
}

// ---------------------------------------------------------------- the spade
/** The blade of the spade, folded up at the back with its two arms and the floor of the crew between them, its teeth to the rear. */
export function m12Spade(k) {
  const W = 1.14, upper = [[-3.345, 2.06], [-3.332, 1.9], [-3.345, 1.776], [-3.375, 1.725]], low = [[-3.375, 1.725], [-3.42, 1.676], [-3.508, 1.63], [-3.6, 1.62]]
  const sheet = (L, P, o) => { const n = L.length, r = i => { const [a, b] = P[i]; return [[a, L[i][1], L[i][0]], [b, L[i][1], L[i][0]], [b, L[i][1] - .006, L[i][0] + .02], [a, L[i][1] - .006, L[i][0] + .02]] }; skin(k, Array.from({ length: n }, (_, i) => r(i)), { soft: false, ...o }) }
  sheet(upper, upper.map(() => [-W, W])); for (const s of [1, -1]) sheet(low, [[.0, W], [.17, W], [.28, W], [.34, W - .06]].map(([a, b]) => [s * b, s * a]))
  k.mirror(() => {
    for (const x of [.53, 1.05]) k.at(x, 0, 0, () => A.prism(k, [[-3.348, 2.045], [-3.338, 1.9], [-3.35, 1.78], [-3.42, 1.69], [-3.56, 1.632]], { w: .014, b: 0 }))
    for (const x of [.43, .6, .77, .94]) k.at(x, 0, 0, () => A.prism(k, [[-3.5, 1.668], [-3.5, 1.6], [-3.6, 1.6], [-3.73, 1.745], [-3.715, 1.765], [-3.6, 1.668]], { w: .032, b: 0, m: 'metal' }))
    k.at(.69, 0, 0, () => { A.prism(k, [[-3.315, 1.865], [-2.85, 1.44], [-2.45, 1.1], [-2.42, 1.0], [-2.47, .93], [-2.56, .95], [-2.995, 1.272], [-3.325, 1.53]], { w: .07, b: 0 }) })
    k.at(.69, 1.02, -2.47, () => k.lathe([[.05, -.06], [.05, .1], [0, .1]], { axis: 'x', n: 10, m: 'metal' })); pipe(k, [[.72, 1.76, -3.18], [.77, 1.68, -2.36]], .018, 'metal', 7); for (const [x, y, z] of [[.72, 1.76, -3.18], [.77, 1.68, -2.36]]) k.at(x, y, z, () => k.lathe([[.036, -.02], [.036, .02], [0, .02]], { axis: 'x', n: 8 }))
    // the wheel for the cable on its post, the cable to the side
    panel(k, [[.88, 2.05, -3.335], [1.07, 2.05, -3.335], [1.055, 2.16, -3.335], [1.02, 2.19, -3.335], [.92, 2.19, -3.335]], { out: [0, 0, -1], th: .018 }); k.at(.97, 2.13, -3.25, () => { k.lathe([[0, -.02], [.06, -.02], [.045, 0], [.06, .02], [0, .02]], { n: 12, m: 'metal' }); k.at(0, 0, -.05, () => brick(k, .05, .05, .07)) })
    pipe(k, [[.92, 2.13, -3.23], [.86, 2.0, -2.37]], .007, 'metal', 4); k.at(.86, 1.99, -2.355, () => { k.lathe([[.035, -.02], [.035, .02], [0, .02]], { axis: 'x', n: 8, m: 'metal' }); brick(k, .05, .04, .05) })
  })
  pipe(k, [[.97, 2.13, -3.19], [0, 2.12, -3.19], [-.97, 2.13, -3.19]], .007, 'metal', 4)
  // the floor between the arms, seen from below: three latches, a tube, the lip
  A.prism(k, [[-3.02, 1.62], [-3.02, 1.17], [-2.975, .99], [-2.5, .99], [-2.5, 1.13], [-2.62, 1.15], [-2.66, 1.33], [-2.84, 1.4], [-2.9, 1.66], [-3.2, 1.86], [-3.3, 1.8], [-3.32, 1.72]], { w: 1.3, b: 0 })
  k.one(() => { for (const x of [.32, 0, -.32]) { k.at(x, 1.4, -3.03, () => brick(k, .03, .36, .018)); k.at(x, 1.2, -3.04, () => brick(k, .06, .05, .05)); k.at(x, 1.44, -3.04, () => brick(k, .045, .035, .035)) } })
  k.at(0, 1.1, -3.03, () => { k.lathe([[0, -.6], [.028, -.6], [.028, .5], [.05, .5], [.05, .54], [.03, .54], [.03, .6], [0, .6]], { axis: 'x', n: 9 }) }); k.at(0, .985, -2.99, () => brick(k, 1.3, .03, .05))
  k.mirror(() => k.at(.34, 1.02, 0, () => { panel(k, [[-.28, .71, -2.95], [.24, .71, -2.95], [.24, .5, -2.865], [-.28, .5, -2.865]], { out: [0, .4, 1], th: .012 }) }))
}

// ---------------------------------------------------------------- the gun
const PIVOT = [0, 2.06, -1.08]
/** What stands still under the gun: the ring on the floor and the webbed foot. */
export const m12Foot = k => k.at(0, 1.13, PIVOT[2], () => { k.lathe([[.6, 0], [.6, .035], [.5, .04]], { n: 26, hi: [0] }); k.lathe([[.42, .03], [.37, .26], [.43, .28], [.43, .33], [.3, .33]], { n: 22, hi: [2] }); k.one(() => { for (let i = 0; i < 10; i++) k.at(0, 0, 0, () => A.prism(k, [[.38, .27], [.43, .27], [.57, .035], [.38, .035]], { w: .02, b: 0 }), [0, i / 10 * PI * 2, 0]) }) })
/** What turns with the gun: the carriage with its two cheeks, the gunner's shield with its flap, hand wheel and sight. y = 0 is the ground, z = 0 the pivot. */
export function m12Carriage(k) {
  k.lathe([[.42, 1.465], [.42, 1.53], [.38, 1.55], [0, 1.55]], { n: 22, hi: [1] }); k.at(0, 1.54, -.02, () => brick(k, .74, .1, .6))
  k.mirror(() => { k.at(.36, 0, 0, () => A.prism(k, [[-.3, 1.5], [.3, 1.5], [.14, 2.0], [.11, 2.12], [.05, 2.17], [-.05, 2.17], [-.11, 2.12], [-.14, 2.0]], { w: .07, b: .008 })); k.at(.395, PIVOT[1], 0, () => k.lathe([[.085, 0], [.085, .03], [.05, .035], [.05, .05], [0, .055]], { axis: 'x', n: 12 })) })
  const z = .18, s = panel(k, [[.09, 2.72, z], [.785, 2.72, z], [.785, 1.86, z], [.44, 1.86, z], [.25, 2.4, z]], { out: [0, 0, 1], th: .014, hi: [0] }); panel(k, [[.07, 2.722, z], [.8, 2.722, z], [.77, 2.68, z + .2], [.1, 2.68, z + .2]], { out: [0, 1, 0], th: .012, hi: [0] })
  for (const x of [.2, .66]) k.at(x, 2.7, z + .012, () => brick(k, .09, .05, .02)); k.at(.64, 2.52, z + .003, () => { brick(k, .13, .12, .006, { m: 'ink' }); k.at(0, .068, .006, () => brick(k, .15, .018, .014)); k.at(0, -.068, .006, () => brick(k, .15, .018, .014)) }); k.at(.52, 2.415, z + .008, () => brick(k, .48, .03, .014)); k.at(.56, 2.36, z + .012, () => brick(k, .04, .08, .02))
  pipe(k, [[.62, 1.98, z - .02], [.6, 1.9, -.05], [.4, 1.8, -.06]], .025, 'main', 7); k.one(() => { for (const [x, y] of [[.15, 2.66], [.74, 2.66], [.74, 2.3], [.74, 1.95], [.5, 1.95]]) studRow(k, [x, y, z], [x, y, z], 1, [0, 0, 1], .012) })
  // the sight behind the shield, the gear box with its two wheels
  k.at(.53, 2.12, z - .1, () => { k.lathe([[.0, -.05], [.06, -.05], [.06, .05], [0, .05]], { axis: 'x', n: 12 }); k.at(0, .1, 0, () => brick(k, .05, .16, .06, { m: 'frame' })); k.at(0, .2, -.03, () => k.lathe([[0, -.09], [.022, -.09], [.022, .07], [.03, .08], [.03, .1], [0, .1]], { axis: 'z', n: 8, m: 'frame' })); k.at(-.07, .03, 0, () => brick(k, .06, .05, .05)) })
  k.at(.47, 1.84, -.2, () => { k.at(0, 0, 0, () => brick(k, .14, .2, .3)); k.at(.02, .0, -.2, () => wheel4(k, .16), [-PI / 2 - .3, 0, 0]); k.at(.1, .02, .02, () => wheel4(k, .12), [0, 0, -PI / 2]) }); k.at(-.46, 1.84, -.05, () => brick(k, .12, .2, .24))
  return s.id
}
/** A hand wheel with four spokes, its axle along +Y. */
const wheel4 = (k, r) => { k.lathe([[r - .012, .05], [r, .038], [r + .012, .05], [r, .062], [r - .012, .05]], { n: 18, m: 'metal' }); k.one(() => { for (const a of [0, PI / 2]) k.at(0, .05, 0, () => brick(k, .018, .014, r * 2, { m: 'metal' }), [0, a, 0]) }); k.lathe([[.018, -.04], [.022, .065], [0, .07]], { n: 7, m: 'metal' }) }
/** The gun with its cradle: y = 0 and z = 0 the pivot. The thick tube in its five steps slides back when it fires. Returns the muzzle. In metres. */
export function gunM1918(k) {
  const y = 2.192 - PIVOT[1], q = z => z - PIVOT[2], half = [[.3, .095], [.3, -.01], [.245, -.03], [.245, -.06], [.3, -.08], [.3, -.16], [.2, -.25], [.08, -.28]]
  along(k, q(-2.43), q(-.06), both(half)); k.mirror(() => { studRow(k, [.27, .095, q(-2.35)], [.27, .095, q(-.15)], 12, [0, 1, 0], .013); k.at(.1, -.09, q(-.06), () => k.lathe([[.092, 0], [.092, .03], [.06, .045], [0, .045]], { axis: 'z', n: 14, hi: [1] })); k.at(.1, -.13, q(-2.43), () => k.lathe([[.07, 0], [.07, -.3], [.055, -.32], [0, -.32]].reverse(), { axis: 'z', n: 12 })) })
  k.at(0, -.2, q(-.06), () => k.lathe([[.045, 0], [.045, .03], [0, .035]], { axis: 'z', n: 10 })); k.at(0, -.2, q(-2.62), () => brick(k, .22, .14, .26)); k.mirror(() => k.at(.3, 0, 0, () => k.lathe([[.11, 0], [.11, .03], [0, .03]], { axis: 'x', n: 14 })))
  k.moving('recoil', [0, y, 0], () => k.at(0, y, 0, () => {
    k.lathe([[0, -3.0], [.19, -3.0], [.205, -2.985], [.205, -2.565], [.198, -2.56], [.198, -2.53], [.206, -2.52], [.203, -1.56], [.176, -1.5], [.167, -.2], [.155, -.14], [.148, .79], [.131, .83], [.12, 1.6], [.109, 1.64], [.104, 2.855], [.101, 2.87], [.078, 2.87], [.07, 2.55]].map(([r, z]) => [r, q(z)]), { axis: 'z', n: 22, hi: [3, 9, 15] }); k.at(0, 0, q(2.7), () => k.lathe([[.0745, 0], [0, .002]], { axis: 'z', n: 14, m: 'ink' }))
    k.at(0, -.125, q(.68), () => brick(k, .5, .085, .24)); for (const x of [-.2, .2]) k.at(x, -.125, q(.805), () => brick(k, .05, .04, .012, { m: 'ink' }))
    // the breech: its carrier that swings to the right, the lock with its gear, the lever, the cylinder that helps to open it
    k.at(-.115, .025, q(-3.03), () => { brick(k, .45, .27, .07); k.at(0, .135, -.02, () => brick(k, .46, .022, .1)); k.at(.1, -.02, -.035, () => { k.lathe([[0, -.055], [.03, -.055], [.03, -.04], [.065, -.035], [.085, -.03], [.085, 0]], { axis: 'z', n: 14, hi: [3] }); k.at(-.01, .1, -.03, () => brick(k, .1, .04, .05, { m: 'metal' }), [0, 0, .6]); k.at(0, -.11, -.03, () => brick(k, .13, .035, .05, { m: 'metal' })) }); k.at(.215, .2, 0, () => k.lathe([[.012, -.06], [.017, .0], [.017, .1], [0, .105]], { n: 7, m: 'metal' })) })
    k.at(-.3, .02, q(-2.9), () => brick(k, .1, .2, .22)); k.at(-.17, .258, q(-2.64), () => k.lathe([[0, -.28], [.045, -.28], [.058, -.26], [.058, .26], [.045, .28], [0, .28]], { axis: 'z', n: 12 })); k.at(-.17, .18, q(-2.4), () => brick(k, .08, .1, .06)); k.at(-.17, .195, q(-2.94), () => brick(k, .16, .05, .08))
  })); return [0, y, q(2.87)]
}

// ---------------------------------------------------------------- signs of the gun "A-1"
function signs(k, id) {
  const P = (u, v) => m(onFace(u, v)), C = .285, lift = .014 * M, at = (r, a) => { const u = Math.sin(a) * r, v = C - Math.cos(a) * r, p = P(u, v), d = P(u, v + .02), n = [0, p[2] - d[2] || 0, 0], l = Math.hypot(d[1] - p[1], d[2] - p[2]); n[1] = (d[2] - p[2]) / l; n[2] = (p[1] - d[1]) / l; return [p.map((x, i) => x + n[i] * lift), n] }
  // the white field behind the star: as wide as the casting, round below
  painted(k, id.nose, () => k.one(() => { A.begin(k, 'accent'); const N = 48, out = a => Math.min(.37, .25 / Math.max(1e-6, Math.abs(Math.sin(a))), Math.cos(a) > 0 ? (C - .006) / Math.cos(a) : 9); for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2; for (const [s, t] of [[0, .5], [.5, 1]]) { const Q = [[lerp(Math.min(.262, out(a)), out(a), s), a], [lerp(Math.min(.262, out(b)), out(b), s), b], [lerp(Math.min(.262, out(b)), out(b), t), b], [lerp(Math.min(.262, out(a)), out(a), t), a]].map(c => at(...c)); k.quad(...Q.map(c => c[0]), Q.map(c => c[1])) } } }))
  ringStar(k, .262 * M, (u, v) => P(u / M, C - v / M), { on: id.nose, ring: false })
  for (const [s, z] of [[1, -.62], [-1, -1.38]]) ringStar(k, .172 * M, (u, v) => [s * (S + .001) * M, 1.57 * M + v, z * M - s * u], { on: s > 0 ? id.left : id.right, ring: false })
  real(k, () => {
    put(k, onFace(-.475, .13), [0, .43, .9], () => words(k, '1A-987F', .062, { on: id.nose, wide: .46 })); put(k, onFace(.47, .225), [0, .64, .77], () => words(k, 'A-1', .078, { on: id.nose }))
    onCab(k, -1.095, .52, () => painted(k, id.front, () => k.one(() => { A.begin(k, 'accent'); for (const [x0, z0, x1, z1] of [[-.085, .085, .085, .1], [-.085, -.1, .085, -.085], [-.085, -.1, -.07, .1], [.07, -.1, .085, .1]]) k.quad([x0, .004, z1], [x1, .004, z1], [x1, .004, z0], [x0, .004, z0], [0, 1, 0]) })))
  })
}

// Recognised by the very long, thick barrel over the flat roof of the driver, the open floor behind it with the crew's seats on the left, and the toothed spade folded up over the stern. Here it is gun "A-1" of Battery A, 987th Field Artillery Battalion, near Bayeux on 10 June 1944, folded up for the road.
models['us-m12-155mm'] = { family: 'us-m12', real: true, paint: OLIVE, build(rig) {
  m12Gear(rig)
  rig.add('body', null, k => { let id; real(k, () => { id = m12Hull(k); m12Front(k); m12Sides(k); m12Rear(k); m12Spade(k); m12Foot(k) }); signs(k, id) })
  const tur = rig.node(null, m([0, 0, PIVOT[2]])), gun = rig.node(tur, m([0, PIVOT[1], 0]))
  rig.add('turret', tur, k => real(k, () => m12Carriage(k)))
  rig.main = rig.add('main', gun, k => { let r; real(k, () => { r = gunM1918(k) }); return { mouth: [m(r)] } })
  rig.tick.push(q => { tur.rotation.y = Math.max(-.24, Math.min(.24, q.aim ?? 0)) })
  return { tur }
} }
