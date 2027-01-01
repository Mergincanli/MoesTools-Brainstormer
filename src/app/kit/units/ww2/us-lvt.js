// The swimming tractors of the Pacific and the Rhine: LVT-1, LVT-4 and the armoured LVT(A)-4. Sizes are in metres, measured on photographs with known cameras and on the manuals; z = 0 is the middle of the length, +X the left side.
// To be used again: beltWay and belt (a track along any line), gear2, pontoons2, bow2 (the running gear, the pontoons and the bow of the LVT-2 family, so also of the LVT(A)-1), hullA and guardsA (the closed armoured hull and its mudguards), shield50 (the folded shield of the .50), dye (camouflage cut into the faces, with smooth outlines).
import { Vector3 } from 'three'
import { SLOTS, rect } from '../../shape.js'
import { skin, lerp, unit } from '../../forms.js'
import * as A from './armour.js'
import { real, put, kit, panel, brick, box, beam, pipe, rivets, seam, painted, headlamp, browning30, browning50 } from './rolling.js'
import { flatMark, words } from './us-jeep.js'
import { m8Turret, m8Inside, m8Wall, howitzer75 } from './us-stuart.js'

export const models = {}
const PI = Math.PI, M = A.M
/** The blue-grey of the Navy, 1942 to 1943. */
const NAVY = { main: '#71808a', frame: '#4b565d', trim: '#8f7f5c', panel: '#5d6b74', metal: '#99a1a3', rubber: '#3a3c3d', glow: '#ffe9b8', accent: '#f1efe6', ink: '#14181b', glass: '#c3d8da' }

// ---------------------------------------------------------------- tracks that follow a line
/** The way of a track through the corners [z, y] around it (along the ground to the back, up, over the top to the front), rounded. at(u) gives [y, z, angle] for a link, as gear() of armour.js wants it. */
export function beltWay(P, turns = 3) {
  let Q = P; for (let t = 0; t < turns; t++) Q = Q.flatMap((p, i) => { const q = Q[(i + 1) % Q.length]; return [[lerp(p[0], q[0], .25), lerp(p[1], q[1], .25)], [lerp(p[0], q[0], .75), lerp(p[1], q[1], .75)]] })
  const n = Q.length, D = [0]; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; D.push(D[i] + Math.hypot(b[0] - a[0], b[1] - a[1])) }
  const turn = i => { const a = Q[(i + n - 1) % n], b = Q[(i + 1) % n]; return Math.atan2(b[0] - a[0], a[1] - b[1]) }, all = D[n]
  return { length: all, at(u) { const d = ((u % 1) + 1) % 1 * all; let lo = 0, hi = n; while (hi - lo > 1) { const c = lo + hi >> 1; if (D[c] <= d) lo = c; else hi = c } const t = (d - D[lo]) / (D[lo + 1] - D[lo]), a = Q[lo % n], b = Q[(lo + 1) % n], f = turn(lo % n); let g = turn((lo + 1) % n) - f; while (g > PI) g -= PI * 2; while (g < -PI) g += PI * 2; return [lerp(a[1], b[1], t), lerp(a[0], b[0], t), f + g * t] } }
}
/** Both tracks along such a way: n links drawn by link(k, step) in metres (its outer face at +Y, +Z the way the upper run goes), half: the middle of a track. wheels: [{ at: [[z, y]...], r, look(k) }] turn with it. */
export function belt(rig, { way, n, half, link, wheels = [] }) {
  const g = rig.node(null), step = way.length / n, sets = []
  for (const s of [1, -1]) {
    sets.push([s, rig.chain('drive', g, n, k => { k.piece = 50; k.one(() => k.at(0, 0, 0, () => link(k, step), [0, 0, 0], [s * M, M, M])) }, (i, _, d) => { const [y, z, a] = way.at((i + d) / n); return [s * half * M, y * M, z * M, PI / 2 - a] }), 1 / step / M])
    for (const [i, w] of wheels.entries()) sets.push([s, rig.chain('drive', g, w.at.length, k => { k.piece = 72 + i * 12; k.at(0, 0, 0, () => w.look(k), [0, 0, 0], [s * M, M, M]) }, (i, _, d) => [s * half * M, w.at[i][1] * M, w.at[i][0] * M, d / w.r / M]), 1])
  }
  rig.tick.push(o => { for (const [s, x, f] of sets) x.set(((o.roll ?? 0) - s * (o.turned ?? 0) * half * M) * f) })
  return { step, sets }
}

// ---------------------------------------------------------------- LVT-1
const Z0 = -3.17, GANG = 1.72, DECK = 2.09, BODY = 1.145, WALL = 1.2, EDGE = 1.24
/** How high the side wall is at z: level at the back, falling beside the cab. */
const rim = z => DECK - Math.max(0, z - .46) * .135
/** The pontoon from the side. */
const PONTOON = [[2.55, 1.465], [2.55, 1.27], [2.76, 1.25], [2.78, 1.05], [2.7, .93], [2.43, .64], [2.08, .36], [1.73, .225], [1.36, .16], [1, .14], [-1.1, .15], [-1.5, .19], [-1.8, .26], [-2.1, .42], [-2.4, .64], [-2.6, .86], [-2.72, 1.08], [-2.66, 1.38], [-2.3, 1.445], [-1.6, 1.465]]
/** The line of its chain, in the middle of the links. */
const CHAIN1 = [[1.3, .105], [-.1, .1], [-1.15, .105], [-1.52, .145], [-1.84, .215], [-2.14, .385], [-2.44, .61], [-2.65, .84], [-2.83, 1.09], [-3.0, 1.26], [-2.99, 1.45], [-2.85, 1.525], [-2.6, 1.49], [-2, 1.495], [0, 1.5], [2.5, 1.5], [2.9, 1.5], [3.09, 1.44], [3.09, 1.24], [2.93, 1.0], [2.76, .8], [2.47, .6], [2.11, .315], [1.75, .18]]
/** One shoe of the LVT-1: two rows of rollers between side plates, and a tall curved vane across them whose inner end runs ahead. */
function vaneShoe(k, p) {
  const w = .265, N = 4, at = t => [w * (.5 - t), -.035 + .085 * t ** 1.7], y0 = .022, y1 = .098
  A.begin(k, 'frame'); for (const x of [.072, .028, -.028, -.072]) { const l = p * .47, h = .024; k.quad([x, -h, l], [x, h, l], [x, h, -l], [x, -h, -l], [x > 0 ? 1 : -1, 0, 0]); k.quad([x, -h, -l], [x, h, -l], [x, h, l], [x, -h, l], [x > 0 ? -1 : 1, 0, 0]) }
  A.begin(k, 'metal'); for (const x of [.05, -.05]) for (const z of [-.25, .25]) { const a = .02, b = .024, c = z * p; k.quad([x - a, b, c + b], [x + a, b, c + b], [x + a, b, c - b], [x - a, b, c - b], [0, 1, 0]); k.quad([x - a, -b, c - b], [x + a, -b, c - b], [x + a, -b, c + b], [x - a, -b, c + b], [0, -1, 0]) }
  A.begin(k, 'frame'); k.quad([-.09, y0, .03], [.09, y0, .03], [.09, y0, -.045], [-.09, y0, -.045], [0, 1, 0])
  A.begin(k, 'metal'); for (let i = 0; i < N; i++) { const [x0, a] = at(i / N), [x1, b] = at((i + 1) / N), t = .011, l = Math.hypot(x1 - x0, b - a), n = [(b - a) / l * -1, 0, (x1 - x0) / l].map(v => -v); k.quad([x1, y0, b + t], [x0, y0, a + t], [x0, y1, a + t], [x1, y1, b + t], n); k.quad([x0, y0, a - t], [x1, y0, b - t], [x1, y1, b - t], [x0, y1, a - t], n.map(v => -v)); k.quad([x1, y1, b + t], [x0, y1, a + t], [x0, y1, a - t], [x1, y1, b - t], [0, 1, 0]) }
  for (const t of [0, 1]) { const [x, z] = at(t), q = .011, s = t ? -1 : 1, P = [[x, y0, z + q], [x, y0, z - q], [x, y1, z - q], [x, y1, z + q]]; k.quad(...(s > 0 ? P : P.reverse()), [s, 0, 0]) }
}
/** The toothed wheel at the back: two discs with ten teeth and five holes. */
const drive1 = k => { for (const x of [.05, -.05]) k.at(x, 0, 0, () => { const P = []; for (let i = 0; i < 10; i++) for (const [d, r] of [[-.3, .125], [-.13, .165], [.13, .165], [.3, .125]]) P.push([Math.sin((i + d) / 10 * PI * 2) * r, Math.cos((i + d) / 10 * PI * 2) * r]); k.at(-.008, 0, 0, () => k.plate(P, .016, { b: 0, low: true }), [0, 0, -PI / 2]); k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(.0165, Math.cos(a) * .082, Math.sin(a) * .082, () => k.lathe([[.025, 0], [0, .001]], { axis: 'x', n: 8, m: 'ink' })) } }) }); k.lathe([[.05, -.09], [.05, .09]], { axis: 'x', n: 10, m: 'frame' }) }
/** The running gear of the LVT-1: no wheels at all, the rollers of the chain run in rails around the pontoon. */
export const gear1 = rig => belt(rig, { way: beltWay(CHAIN1), n: 79, half: 1.33, link: vaneShoe, wheels: [{ at: [[-2.83, 1.355]], r: .16, look: drive1 }] })

/** The pontoons with their steps, the rails below them, the shoe with its spring in front and the bracket of the drive wheel behind. */
function pontoons1(k) {
  k.mirror(() => {
    k.at(1.31, 0, 0, () => A.prism(k, PONTOON, { w: .32, b: .012 })); const id = k.piece
    // six steps let into its side: a dark hole with a sloping floor
    for (const z of [.71, -1.0]) for (const y of [1.36, .91, .455]) put(k, [1.471, y - .05, z], [1, 0, 0], () => { k.plate(rect(.33, .105, .012), .006, { b: 0, m: 'frame' }); k.at(0, .007, .004, () => k.plate(rect(.3, .078), .002, { b: 0, m: 'ink' })); k.at(0, .01, -.026, () => brick(k, .3, .004, .022)) })
    // the rail under the keel
    k.at(1.31, 0, 0, () => A.prism(k, [[2.06, .36], [1.72, .205], [1.34, .14], [1, .12], [-1.1, .13], [-1.5, .17], [-1.8, .24], [-2.1, .4], [-2.4, .62], [-2.6, .84], [-2.58, .88], [-2.0, .6], [0, .3], [2.0, .5]], { w: .25, b: 0, m: 'frame' }))
    // the half-round shoe the track runs over, its spring and the corner plate below it
    k.at(1.33, 0, 0, () => { k.one(() => { A.prism(k, [[2.84, 1.46], [2.96, 1.45], [3.03, 1.38], [3.03, 1.27], [2.96, 1.17], [2.86, 1.16], [2.84, 1.25], [2.78, 1.3], [2.78, 1.42]], { w: .2, b: .012 }) }); k.at(0, 1.365, 2.56, () => { k.lathe([[.022, 0], [.022, .24]], { axis: 'z', n: 7, m: 'metal' }); for (let i = 0; i < 6; i++) k.at(0, 0, .035 + i * .034, () => k.lathe([[.04, -.015], [.062, -.008], [.062, .008], [.04, .015]], { axis: 'z', n: 10, m: 'metal' })) }); k.at(.07, 0, 0, () => A.prism(k, [[2.76, 1.24], [2.99, 1.16], [2.96, 1.13], [2.78, .96]], { w: .06, b: 0 })) })
    // the bracket with three ribs that carries the gear case and its round cap
    k.at(1.43, 1.355, 0, () => { k.at(0, 0, -2.83, () => k.lathe([[0, -.05], [.115, -.05], [.12, .0], [.12, .045], [.1, .06], [.095, .05], [0, .052]], { axis: 'x', n: 18, hi: [3] })); k.one(() => { for (const y of [.085, 0, -.085]) k.at(.0, y * 1.25, -2.68, () => brick(k, .05, .022, .22)); k.at(-.03, 0, -2.69, () => brick(k, .03, .24, .2)) }); k.at(.0, -.03, -2.62, () => brick(k, .05, .34, .03), [-.18, 0, 0]); for (const a of [.4, 2.5, 4.6]) k.at(.05, Math.cos(a) * .1, Math.sin(a) * .1 - 2.83, () => k.lathe([[.012, 0], [0, .01]], { axis: 'x', n: 6, m: 'metal' })) })
  })
}
/** The stern leans a little out to its foot. */
const sternAt = y => Z0 - .004 - (DECK - y) * .027
/** The boat between the tracks: the round scow bow, the belly, the stern; the cargo room is open. */
function hull1(k) {
  const bow = [[3.19, 1.69], [3.2, 1.6], [3.15, 1.43], [3.06, 1.22], [2.92, .99], [2.75, .78], [2.52, .6], [2.25, .49], [1.95, .46]]
  // below and before the room, and the engine room behind it
  A.prism(k, [[1.36, 1.7], [3.19, 1.7], ...bow.slice(1), [1.36, .46]], { w: BODY * 2, b: .01 })
  A.prism(k, [[1.38, .46], [1.38, .66], [-1.22, .66], [-1.22, .46]], { w: BODY * 2, b: 0 })
  const st = (x, d) => [[-1.2, 2.075], [Z0 + .02, 2.075], [Z0 - .008, 1.05 + d], [-2.8 + d * .6, .64 + d], [-2.45, .46 + d * 1.2], [-1.2, .46 + d * 1.2]].map(([z, y]) => [x, y, z])
  skin(k, [[BODY, .13], [BODY - .08, 0], [.08 - BODY, 0], [-BODY, .13]].map(([x, d]) => st(x, d))); const id = { back: k.piece }
  // the stern plate with its wide shoulders, and the boxes that cover the track ends
  id.stern = panel(k, [[EDGE, DECK, 0], [-EDGE, DECK, 0], [-1.5, GANG - .02, 0], [-1.5, 1.455, 0], [-BODY, 1.455, 0], [-BODY, 1.06, 0], [BODY, 1.06, 0], [BODY, 1.455, 0], [1.5, 1.455, 0], [1.5, GANG - .02, 0]].map(([x, y]) => [x, y, sternAt(y)]), { out: [0, 0, -1], hi: [0] }).id
  k.mirror(s => {
    panel(k, [[1.32, 1.685, sternAt(1.685) - .008], [1.495, 1.685, sternAt(1.685) - .008], [1.495, 1.46, sternAt(1.46) - .008], [1.16, 1.46, sternAt(1.46) - .008], [1.16, 1.685, sternAt(1.685) - .008]], { out: [0, 0, -1], th: .012 }); rivets(k, [1.47, 1.66, sternAt(1.66) - .008], [1.19, 1.66, sternAt(1.66) - .008], 4, [0, 0, -1], .009); rivets(k, [1.185, 1.6, sternAt(1.6) - .008], [1.185, 1.49, sternAt(1.49) - .008], 3, [0, 0, -1], .009)
    panel(k, [[1.5, GANG, -2.48], [1.5, GANG, Z0], [1.5, 1.455, Z0 - .01], [1.5, 1.5, -2.9], [1.5, 1.665, -2.5]], { out: [1, 0, 0], th: .014 }); rivets(k, [1.5, 1.69, -2.55], [1.5, 1.69, -3.1], 6, [1, 0, 0], .009)
    // the gangway over the track with its turned-down edge
    k.at((BODY + 1.5) / 2, GANG - .008, .02, () => brick(k, 1.5 - BODY, .016, 6.36)); k.at(1.493, GANG - .027, .28, () => brick(k, .016, .05, 5.5)); k.at(1.325, GANG - .05, .1, () => brick(k, .33, .008, 5.9, { m: 'ink' }))
    for (const z of [-1.02, .7]) k.at(1.455, GANG + .002, z, () => brick(k, .035, .006, .16, { m: 'ink' }))
    // the side wall, its bent edge, and the seven ribs
    panel(k, [[WALL, GANG, Z0], [WALL, DECK, Z0], [WALL, DECK, .46], [WALL, rim(2.83), 2.83], [WALL, GANG, 2.9]], { out: [1, 0, 0], th: .02 }); k.at(0, 0, 0, () => { beam(k, [1.212, DECK - .012, Z0], [1.212, DECK - .012, .46], .06, .024); beam(k, [1.212, DECK - .012, .46], [1.212, rim(2.83) - .012, 2.83], .06, .024) })
    for (const z of [-2.37, -1.62, -.8, .05, .89, 1.74, 2.53]) panel(k, [[WALL, rim(z) - .02, z], [1.485, GANG + .012, z], [1.485, GANG, z], [WALL, GANG, z]], { out: [0, 0, 1], th: .012 })
    // the intake of the radiator behind its mesh
    put(k, [WALL + .003, 1.9, -1.995], [1, 0, 0], () => { k.plate(rect(.72, .33), .006, { m: 'ink', b: 0 }); k.one(() => { for (let i = -11; i <= 11; i++) k.at(i * .031, .01, 0, () => brick(k, .006, .006, .32, { m: 'frame' })); for (let i = -5; i <= 5; i++) k.at(0, .01, i * .03, () => brick(k, .7, .006, .006, { m: 'frame' })) }) })
    if (s > 0) { put(k, [WALL, 1.9, -1.3], [1, 0, 0], () => k.lathe([[.045, 0], [.04, .015], [.03, .015], [.028, .004], [0, .004]], { n: 12 })) } else put(k, [-WALL, 1.9, -1.33], [1, 0, 0], () => k.lathe([[.045, 0], [.04, .015], [0, .015]], { n: 12 }))
  })
  // the bow deck, the round bar along its edge
  k.at(0, GANG - .02, 3.0, () => brick(k, 2.42, .03, .4)); k.at(-1.5, 1.655, 3.185, () => { k.lathe([[0, 0], [.052, 0], [.056, .006], [.056, 2.994], [.052, 3], [0, 3]], { axis: 'x', n: 12, hi: [1, 3] }) })
  return id
}
/** The cargo room: walls, floor, the two bulkheads with their doors, the rails for the guns. */
function room1(k) {
  const W = WALL - .025, z0 = -1.2, z1 = 1.35
  k.mirror(() => { panel(k, [[W, .66, z0], [W, DECK - .02, z0], [W, DECK - .02, .46], [W, rim(z1) - .02, z1], [W, .66, z1]], { out: [-1, 0, 0], th: .01 }); k.at(0, 0, 0, () => pipe(k, [[W - .05, 1.62, z1 - .05], [W - .05, 1.62, -.55]], .02)); k.one(() => { for (const z of [1.2, .3, -.5]) k.at(W - .025, 1.62, z, () => brick(k, .06, .03, .03)) }) })
  k.at(0, .665, .07, () => brick(k, W * 2, .01, 2.56, { m: 'panel' })); k.one(() => { for (const x of [-.6, 0, .6]) k.at(x, .672, .07, () => brick(k, .012, .004, 2.5, { m: 'frame' })) })
  // the back wall: a door shut with its folding flap, an opening beside it
  panel(k, [[W, .66, z0], [W, DECK - .01, z0], [-W, DECK - .01, z0], [-W, .66, z0]], { out: [0, 0, 1], th: .01 }); k.at(-.78, 1.33, z0 + .006, () => brick(k, .5, 1.2, .008, { m: 'ink' })); k.at(-.1, 1.38, z0 + .03, () => { box(k, .68, 1.36, .025); k.at(0, .12, .05, () => brick(k, .5, .3, .012), [.35, 0, 0]); rivets(k, [-.3, .62, .013], [.3, .62, .013], 5, [0, 0, 1], .01) })
  // the front wall: the door to the drivers stands open
  panel(k, [[W - .02, .66, z1], [1.14, 2.36, z1], [-1.14, 2.36, z1], [.02 - W, .66, z1]], { out: [0, 0, -1], th: .01 }); k.at(-.12, 1.42, z1 - .006, () => brick(k, .58, 1.4, .008, { m: 'ink' }))
  k.at(-.12, 1.1, z1 + .01, () => { k.at(0, 0, -.014, () => brick(k, .3, .4, .004, { m: 'panel' })) }); k.at(-.43, 1.42, z1 - .28, () => { box(k, .025, 1.38, .56); k.at(0, .38, -.06, () => { brick(k, .03, .26, .2, { m: 'ink' }) }); k.at(-.02, -.1, -.2, () => brick(k, .02, .03, .1)) }, [0, .35, 0])
  k.one(() => { for (const x of [.3, -.72]) k.at(x, 1.5, z1 - .01, () => brick(k, .02, 1.6, .015)) }); k.at(.72, 1.3, z1 - .05, () => k.lathe([[0, -.03], [.03, -.03], [.045, .02], [.045, .04]], { axis: 'z', n: 10 }))
  // the rail on which the guns slide: along both sides, round at the back corners
  const R = [[1.07, rim(.7) + .0, .7], [1.07, DECK, .4], [1.07, DECK, -.78], [.98, DECK, -1.02], [.76, DECK, -1.12], [.5, DECK, -1.12]]; k.mirror(() => { for (let i = 0; i + 1 < R.length; i++) beam(k, R[i], R[i + 1], .014, .06); pipe(k, R.slice(1).map(([x, y, z]) => [x + .05 * (x > 1 ? 1 : .4), y - .05, z - (x < 1 ? .05 : 0)]), .014, 'main', 5); k.one(() => { for (const [x, , z] of [R[1], [1.07, 0, -.2], R[2], R[4]]) k.at(x + .05, DECK - .03, z, () => brick(k, .1, .03, .035)) }) })
}
/** The cab at the bow with the plates of Tarawa bolted over its windows; the beam for the guns along its back edge. */
function cab1(k) {
  const id = {}, F = [[1.34, 2.41, 1.158], [2.17, 2.41, 1.158], [2.83, 1.77, 1.235], [2.83, 1.7, 1.235], [1.34, 1.7, 1.22]]; A.prism(k, F, { b: .012 })
  k.mirror(() => panel(k, [[1.158, 2.405, 1.35], [1.235, DECK, .46], [1.225, rim(1.35), 1.35]], { out: [1, 0, 0], th: .016, hi: [0] }))
  const n = unit([0, .66, .64]), at = (x, t, d = .03) => [x, lerp(2.41, 1.77, t) + n[1] * d, lerp(2.17, 2.83, t) + n[2] * d], sn = unit([1, .12, 0])
  // the plate in front: one slit in its middle, two handles, bolts along its edges
  id.front = panel(k, [at(1.15, .06), at(-1.15, .06), at(-1.24, .97), at(1.24, .97)], { out: n, th: .014, hi: [0] }).id; k.one(() => { for (const [t, c] of [[.12, 5], [.91, 6]]) for (let i = 0; i < c; i++) put(k, at((i / (c - 1) - .5) * 2.16, t), n, () => k.lathe([[.015, 0], [.013, .009], [0, .011]], { n: 6, m: 'metal' })) })
  put(k, at(0, .47, .032), n, () => brick(k, .25, .006, .075, { m: 'ink' })); for (const x of [.72, -.72]) put(k, at(x, .25), n, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .3, .09)), [1, 0, 0])
  painted(k, id.front, () => { put(k, at(.0, .71), n, () => k.at(0, .004, 0, () => flatMark(k, 'us', .2))) }); put(k, at(.06, .24), n, () => words(k, '47', .24, { on: id.front, wide: .58 }))
  // the plates on both sides under the slits
  for (const s of [1, -1]) {
    const q = (z, y, d = .03) => [s * (lerp(1.158, 1.235, (2.41 - y) / .64) + d), y, z], o = [s, .12, 0]
    const side = panel(k, [q(1.36, 2.22), q(2.28, 2.215), q(2.79, 1.77), q(1.36, 1.985)], { out: o, th: .012, hi: [0] }).id; rivets(k, q(1.42, 2.17, .031), q(1.42, 2.02, .031), 2, o, .014, 'metal'); rivets(k, q(2.2, 2.17, .031), q(2.66, 1.83, .031), 2, o, .014, 'metal')
    put(k, q(1.9, 2.265, .002), o, () => brick(k, .3, .006, .085, { m: 'ink' })); put(k, q(1.84, 2.09, .031), o, () => words(k, '47', .2, { on: side, wide: .6 }))
  }
  // the roof: a beam of steel along its back edge, a tube all round, two small cowls
  k.at(0, 2.45, 1.34, () => { box(k, 2.28, .085, .03, { b: .004 }); k.at(0, .038, -.03, () => brick(k, 2.28, .012, .06)); k.at(0, -.038, -.03, () => brick(k, 2.28, .012, .06)); k.one(() => { for (let i = 0; i < 14; i++) k.at(-1.08 + i * .166, 0, -.018, () => k.lathe([[0, -.012], [.012, -.008], [.014, 0]], { axis: 'z', n: 6, m: 'metal' })) }) })
  const y = 2.485, T = [[1.12, y, 1.4], [1.12, y, 2.08], [1.06, y, 2.14], [-1.06, y, 2.14], [-1.12, y, 2.08], [-1.12, y, 1.4]]; for (let i = 0; i + 1 < T.length; i++) k.tube([T[i], T[i + 1]], .013, { n: 6 }); k.one(() => { for (const [x, z] of [[1.12, 1.45], [1.12, 1.8], [1.08, 2.12], [.66, 2.14], [.22, 2.14], [-.22, 2.14], [-.66, 2.14], [-1.08, 2.12], [-1.12, 1.8], [-1.12, 1.45]]) k.at(x, 2.445, z, () => k.lathe([[.01, -.04], [.01, .04]], { n: 5 })) })
  for (const x of [.16, .03]) k.at(x, 2.42, 1.62, () => { k.lathe([[.05, -.01], [.05, .03], [.04, .05]], { n: 10 }); k.lathe([[.062, .04], [.07, .07], [.06, .11], [.03, .135], [0, .14]], { n: 12, soft: true }) })
  return id
}
/** The gear on the deck and the bow. */
function deck1(k, id) {
  // the engine cover: a screwed plate with cut corners
  const P = [[-1.1, Z0 + .06], [1.1, Z0 + .06], [1.16, -2.8], [1.16, -1.62], [.8, -1.24], [-.8, -1.24], [-1.16, -1.62], [-1.16, -2.8]]; k.at(0, DECK - .01, 0, () => k.plate(P, .016, { b: .004 })); const Q = P.map(([x, z]) => [x * .965, z - (z + 2.2) * .03]); Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(2, Math.round(l / .13)); rivets(k, [a[0], DECK + .005, a[1]], [lerp(a[0], b[0], (c - 1) / c), DECK + .005, lerp(a[1], b[1], (c - 1) / c)], c, [0, 1, 0], .009) })
  k.mirror(() => k.at(0, DECK - .004, 0, () => k.plate([[.8, -1.2], [EDGE - .02, -1.2], [EDGE - .02, -.78]], .01, { b: 0 })))
  for (const x of [.65, -.27]) k.at(x, DECK, -2.63, () => { k.plate(rect(.4, .4), .07, { b: .006 }); k.at(0, .07, 0, () => k.at(0, 0, 0, () => { k.plate(rect(.35, .35), .004, { b: 0, m: 'ink' }); k.one(() => { for (const a of [PI / 4, -PI / 4]) for (let i = -5; i <= 5; i++) k.at(Math.cos(a) * i * .042, .01, Math.sin(a) * i * .042, () => brick(k, .006, .006, Math.max(.03, (.24 - Math.abs(i) * .042) * 2), { m: 'metal' }), [0, -a, 0]) }); for (const s of [1, -1]) { k.at(s * .185, .01, 0, () => brick(k, .03, .02, .4)); k.at(0, .01, s * .185, () => brick(k, .34, .02, .03)) } })) })
  // the silencer under its cage; its pipe looks over the stern
  k.at(.2, DECK, 0, () => { k.tube([[0, .0, -2.3], [0, .09, -2.34], [0, .12, -2.44], [0, .12, -2.9], [0, .12, -3.16], [.0, .08, -3.25]], .05, { n: 10, m: 'frame' }); k.one(() => { for (const z of [-2.3, -2.62, -2.94]) k.tube([[.13, 0, z], [.13, .12, z], [.07, .19, z], [-.07, .19, z], [-.13, .12, z], [-.13, 0, z]], .01, { n: 5, step: 2 }); for (const [x, y] of [[.13, .1], [.06, .195], [-.06, .195], [-.13, .1]]) k.tube([[x, y, -2.27], [x, y, -2.97]], .008, { n: 4 }) }) })
  const cleat = () => { for (const q of [-.05, .05]) k.at(q, 0, 0, () => k.lathe([[.016, 0], [.014, .075]], { n: 7, m: 'metal' })); k.at(-.14, .085, 0, () => k.lathe([[0, 0], [.014, 0], [.018, .1], [.018, .18], [.014, .28], [0, .28]], { axis: 'x', n: 8, m: 'metal' })) }
  for (const [x, z, a] of [[1.0, -3.07, 0], [-1.0, -3.07, 0], [1.1, -1.35, PI / 2], [-1.1, -1.42, PI / 2]]) k.at(x, DECK, z, cleat, [0, a, 0])
  k.at(.06, DECK, -1.5, () => k.lathe([[.035, 0], [.035, .03], [.045, .035], [.045, .06], [0, .065]], { n: 9 })); kit(k, [-.78, DECK, -2.62], [0, 1, 0], () => A.handle(k, .26, .1))
  // shackles at the bow and at the stern, lamps under hoods, loops at the corners
  for (const [p, u] of [[[0, 1.735, 3.13], [0, .25, 1]], [[0, DECK + .01, Z0 + .02], [0, 1, -.3]], [[0, 1.02, Z0 - .03], [0, .1, -1]]]) kit(k, p, [0, u[1], u[2]], () => { A.brick(k, .2, .12, .2, { foot: true }); k.at(0, .1, 0, () => A.shackle(k, { w: .2, l: .3, r: .045 })) }, p[1] > 1.5 ? [0, .4, -u[2]] : undefined)
  k.mirror(() => {
    k.at(1.03, GANG, 2.98, () => { k.at(0, .09, 0, () => { A.arc(k, [.095, .107], [-.09, .13], [-PI / 2, PI / 2], { n: 8 }); k.lathe([[0, -.09], [.1, -.09]].reverse(), { axis: 'z', n: 14 }); k.lathe([[.0, -.07], [.055, -.05], [.075, .0], [.078, .03]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.074, .028], [0, .036]], { axis: 'z', n: 14, m: 'glass' }) }); for (const s of [1, -1]) k.at(s * .101, .045, .02, () => brick(k, .012, .09, .22)) })
    k.tube([[1.36, GANG, 3.1], [1.36, GANG + .09, 3.1], [1.5, GANG + .09, 3.1], [1.5, GANG, 3.1]], .011, { n: 5, step: 1 })
  })
  put(k, [0, 1.64, sternAt(1.64)], [0, -.027, -1], () => { painted(k, id.stern, () => k.at(0, .002, 0, () => flatMark(k, 'us', .115))) }); put(k, [0, 1.38, sternAt(1.38)], [0, -.027, -1], () => words(k, '47', .3, { on: id.stern, wide: .62 }))
}
/** The carriage that slides on the beam behind the cab: a clamp, a pin, a cradle and a hand wheel. */
const skate = k => { k.at(0, 0, 0, () => box(k, .2, .11, .05, { b: .008 })); k.at(0, .08, -.05, () => { k.lathe([[.03, -.06], [.03, .05], [.05, .06], [.05, .085], [.03, .09]], { n: 10 }) }); k.one(() => { for (const x of [-.07, .07]) k.at(x, 0, .03, () => k.lathe([[.02, 0], [.02, .02], [0, .022]], { axis: 'z', n: 8, m: 'metal' })) }); k.at(.1, -.03, -.06, () => k.lathe([[.045, -.008], [.055, 0], [.045, .008]], { axis: 'x', n: 12, m: 'metal' })); k.tube([[-.1, .02, -.05], [-.1, .02, -.2], [.06, .02, -.24]], .01, { n: 5, m: 'metal', step: 2 }) }

// LVT-1 "47" of the 2nd Amphibian Tractor Battalion at Tarawa, November 1943, as it stands in the museum of the Marine Corps: an open steel boat with a low cab right at the bow, tall smooth pontoons without a wheel, a gangway with seven ribs over each track, curved vanes on a roller chain, and boiler plates with narrow slits bolted over the windows.
models['us-lvt-1'] = { family: 'us-lvt', real: true, paint: NAVY, build(rig) {
  gear1(rig)
  rig.add('body', null, k => real(k, () => { pontoons1(k); const id = hull1(k); room1(k); cab1(k); deck1(k, id); k.at(-.55, 2.47, 1.3, () => { skate(k); k.at(0, .17, -.05, () => { for (const s of [1, -1]) k.at(s * .04, .03, 0, () => brick(k, .012, .09, .1)) }) }) }))
  const tur = rig.node(null, [.5 * M, 2.55 * M, 1.25 * M]), g = rig.node(tur, [0, .09 * M, 0]); let tip
  rig.add('turret', tur, k => real(k, () => { k.at(0, -.08, .05, () => skate(k)) }))
  rig.main = rig.add('main', g, k => { real(k, () => { for (const s of [1, -1]) k.at(s * .045, -.03, 0, () => brick(k, .012, .1, .12)); k.moving('recoil', [0, 0, 0], () => { tip = browning50(k) }) }); return { mouth: [tip.map(v => v * M)] } })
  return { tur }
} }

// ---------------------------------------------------------------- LVT-2, LVT-4 and the armoured ones: sprung wheels, a track of 73 shoes
/** Olive drab, bleached by salt. */
const SALT = { main: '#757a61', frame: '#474a41', trim: '#8f7f5c', panel: '#62674f', metal: '#8f9189', rubber: '#3a3b39', glow: '#ffe9b8', accent: '#f1efe6', ink: '#15171a', glass: '#bcd0d2' }
const SIDE = 1.625, TRACK = 1.441, HULL = 1.24
/** The line of the chain, in the middle of its links. */
const CHAIN2 = [[1.5, .1], [.5, .1], [-.7, .1], [-1.75, .102], [-2.02, .158], [-2.43, .5], [-2.73, .786], [-3.04, 1.185], [-3.245, 1.42], [-3.3, 1.6], [-3.23, 1.78], [-3.03, 1.86], [-2.57, 1.847], [-1.37, 1.82], [.06, 1.766], [1.32, 1.724], [2.45, 1.655], [3.11, 1.612], [3.32, 1.56], [3.44, 1.42], [3.445, 1.28], [3.35, 1.148], [3.2, 1.015], [2.96, .806], [2.44, .49], [2.12, .317], [1.82, .17]]
/** The sprung wheels of the LVT-4, ten a side, and the fixed one behind them. */
export const ROAD4 = [[-1.86, .262], [-1.44, .255], [-1.01, .255], [-.56, .255], [-.11, .255], [.34, .255], [.78, .255], [1.23, .255], [1.68, .275], [2.1, .385]], LAST4 = [-2.27, .42]
/** One shoe: two links of the chain on each side, a flat bar with two small ridges, and the high fin with its two scoops. */
function scoopShoe(k, p) {
  const w = .181, q = p / 4, F = [-1, -.7, -.3, 0, .3, .7, 1], y0 = .03, y1 = .104
  const top = (x0, x1, y, z0, z1) => k.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0])
  A.begin(k, 'frame')
  for (const s of [1, -1]) for (const [c, l, x, h] of [[-q, q * 1.24, .176, .031], [q, q * .98, .164, .026]]) { const X = s * x, a = [X, -h, c + l], b = [X, h, c + l], d = [X, h, c - l], e = [X, -h, c - l]; if (s > 0) k.quad(a, e, d, b, [1, 0, 0]); else k.quad(e, a, b, d, [-1, 0, 0]); if (c > 0) { top(Math.min(X, X - s * .022), Math.max(X, X - s * .022), h, c - l, c + l); continue } const I = [a, b, d, e].map(([u, v, t]) => [u - s * .022, v, t]); if (s > 0) k.quad(I[0], I[1], I[2], I[3], [-1, 0, 0]); else k.quad(I[3], I[2], I[1], I[0], [1, 0, 0]); top(Math.min(X, X - s * .022), Math.max(X, X - s * .022), h, c - l, c + l) }
  top(-.16, .16, .024, -q - .04, -q + .045); top(-.16, .16, .018, q - .022, q + .022); k.quad([-.16, -.016, -q - .04], [.16, -.016, -q - .04], [.16, -.016, q + .022], [-.16, -.016, q + .022], [0, -1, 0])
  for (const x of [-.09, .09]) k.quad([x - .05, .034, q + .012], [x + .05, .034, q + .012], [x + .05, .034, q - .012], [x - .05, .034, q - .012], [0, 1, 0])
  A.begin(k, 'ink'); for (const s of [1, -1]) for (const [c, l, x, h] of [[-q, q * .6, .177, .01], [q, q * .44, .165, .013]]) { const X = s * x; if (s > 0) k.quad([X, -h, c + l], [X, -h, c - l], [X, h, c - l], [X, h, c + l], [1, 0, 0]); else k.quad([X, -h, c - l], [X, -h, c + l], [X, h, c + l], [X, h, c - l], [-1, 0, 0]) }
  A.begin(k, 'metal'); const at = (f, t, e) => [f * w * (1 - .1 * t), lerp(y0, y1, t), -q - .012 + lerp(.05, .032, t) - lerp(.084, .058, t) * (Math.abs(f) === 1 || f === 0 ? 0 : .95) + e]
  for (let i = 0; i + 1 < F.length; i++) { const a = F[i], b = F[i + 1], d = .006, u = at(a, 0, 0), v = at(b, 0, 0), n = unit([-(v[2] - u[2]), 0, v[0] - u[0]]); k.quad(at(a, 0, d), at(b, 0, d), at(b, 1, d), at(a, 1, d), n); k.quad(at(b, 0, -d), at(a, 0, -d), at(a, 1, -d), at(b, 1, -d), n.map(x => -x)); k.quad(at(a, 1, d), at(b, 1, d), at(b, 1, -d), at(a, 1, -d), [0, 1, 0]) }
}
/** A wheel with teeth around the X axis: n teeth to the radius r, w thick, its face at +X. */
function teeth(k, n, r, w) { const P = []; for (let i = 0; i < n; i++) for (const [d, f] of [[-.3, r - .026], [-.12, r], [.12, r], [.3, r - .026]]) { const a = (i + d) / n * PI * 2; P.push([Math.sin(a) * f, Math.cos(a) * f]) } k.at(-w / 2, 0, 0, () => k.plate(P, w, { b: 0, low: false, m: 'frame' }), [0, 0, -PI / 2]) }
const around = (k, n, r, x, fn, from = 0) => k.one(() => { for (let i = 0; i < n; i++) { const a = from + i / n * PI * 2; k.at(x, Math.cos(a) * r, Math.sin(a) * r, () => fn(a)) } })
const bolt = (k, r, h = r * .8, m = 'main') => k.lathe([[r, 0], [r * .8, h], [0, h]], { axis: 'x', n: 6, m })
const stud = k => k.lathe([[.011, 0], [0, .009]], { axis: 'x', n: 5 })
/** The drive wheel in front: two rings of 37 teeth, a dish with eight ribs, eight nuts around the hub, fifteen bolts in the ring. */
function drive2(k) {
  k.at(.055, 0, 0, () => teeth(k, 37, .322, .016)); k.lathe([[.285, -.08], [.312, -.075], [.3, -.067]], { axis: 'x', n: 16, m: 'frame' }); k.lathe([[.285, .064], [.262, .076], [.235, .074], [.225, .06], [.1, .088], [.092, .098], [.06, .098], [.055, .082], [0, .082]], { axis: 'x', n: 24, hi: [1] }); k.lathe([[0, -.08], [.285, -.08]], { axis: 'x', n: 14, m: 'frame' }); k.lathe([[.27, -.07], [.27, .05]], { axis: 'x', n: 14, m: 'frame' })
  k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .18) / 8 * PI * 2; k.at(0, 0, 0, () => { const P = [[.092, .1], [.11, .108], [.205, .07], [.205, .058], [.1, .08]], t = .007; A.begin(k, 'main'); for (const s of [1, -1]) { const q = P.map(([r, x]) => [x, r, s * t]); if (s > 0) k.quad(q[4], q[3], q[2], q[1], [0, 0, 1]); else k.quad(q[1], q[2], q[3], q[4], [0, 0, -1]) } k.quad([.108, .11, t], [.108, .11, -t], [.07, .205, -t], [.07, .205, t], [1, .38, 0]) }, [a, 0, 0]) } })
  around(k, 8, .088, .088, () => bolt(k, .016, .018, 'metal'), .55); around(k, 15, .258, .074, () => stud(k)); k.at(.082, 0, 0, () => bolt(k, .02, .025, 'metal'))
}
/** The wheel behind: 33 teeth, six openings, fourteen bolts. */
function idler2(k) {
  k.at(.05, 0, 0, () => teeth(k, 33, .288, .016)); k.lathe([[.255, -.07], [.278, -.065], [.266, -.057]], { axis: 'x', n: 16, m: 'frame' }); k.lathe([[.255, .058], [.235, .07], [.205, .068], [.195, .05], [.08, .05], [.07, .07], [0, .072]], { axis: 'x', n: 26, hi: [1] }); k.lathe([[0, -.075], [.255, -.075]], { axis: 'x', n: 18, m: 'frame' }); k.lathe([[.24, -.06], [.24, .045]], { axis: 'x', n: 18, m: 'frame' })
  k.one(() => { for (let i = 0; i < 6; i++) k.at(.056, 0, 0, () => { A.begin(k, 'ink'); const a = .33, P = [[.095, -a * .62], [.178, -a], [.184, 0], [.178, a], [.095, a * .62]].map(([r, t]) => [.001, Math.cos(t) * r, Math.sin(t) * r]); k.quad(P[0], P[1], P[3], P[4], [1, 0, 0]); k.tri(P[1], P[2], P[3], [1, 0, 0]) }, [(i + .5) / 6 * PI * 2, 0, 0]) }); around(k, 14, .22, .069, () => stud(k))
}
const wheel2 = k => { k.lathe([[.09, -.07], [.13, -.066], [.13, .066], [.098, .07]], { axis: 'x', n: 12, m: 'rubber' }); k.lathe([[.1, .069], [.088, .03], [.045, .036], [.04, .072], [0, .074]], { axis: 'x', n: 8 }); k.lathe([[0, -.07], [.1, -.07]], { axis: 'x', n: 7, m: 'frame' }) }
const roller2 = k => { k.lathe([[0, -.1], [.08, -.1], [.085, -.05], [.085, .05], [.08, .1], [.03, .1], [.028, .13], [0, .13]], { axis: 'x', n: 14, m: 'frame' }) }
const ROLL2 = [[-1.095, 1.705], [.907, 1.66]]
/** The running gear of the LVT-2 family. road: its wheels [z, y], without and with springs. */
export const gear2 = (rig, { road = [LAST4, ...ROAD4] } = {}) => belt(rig, { way: beltWay(CHAIN2), n: 73, half: TRACK, link: scoopShoe, wheels: [{ at: [[3.13, 1.308]], r: .304, look: drive2 }, { at: [[-3.02, 1.589]], r: .27, look: idler2 }, { at: road, r: .13, look: wheel2 }, { at: ROLL2, r: .085, look: roller2 }] })
/** The pontoons with all that hangs on them: springs and arms of the wheels, the stands of the return rollers, the fork that stretches the track under its mud shed. fixed: the place of a wheel without a spring. */
export function pontoons2(k, { road = ROAD4, fixed = LAST4, side = [[2.78, 1.48], [2.765, .95], [1.58, .44], [-2, .446], [-2.885, 1.184], [-2.634, 1.482]], tail = [[-2.65, 1.482], [-2.9, 1.186], [-3.25, 1.488]], pocket = [-.23], wide = .2, edge } = {}) {
  const ids = []
  k.mirror(s => {
    k.at((SIDE + HULL) / 2, 0, 0, () => A.prism(k, side, { w: SIDE - HULL - .006, b: .01 })); ids.push(k.piece)
    for (const [x, w] of [[1.58, .085], [1.29, .085]]) k.at(x, 0, 0, () => A.prism(k, tail, { w, b: .008 }))
    if (!edge) for (const z of [-.93, 1.44]) seam(k, [SIDE - .005, 1.465, z], [SIDE - .005, .47, z], [1, 0, 0], .008, 'frame'); seam(k, [SIDE - .005, 1.455, 2.75], [SIDE - .005, 1.455, -2.6], [1, 0, 0], .007, 'frame')
    for (const z of pocket) put(k, [SIDE - .002, .815, z], [1, 0, 0], () => { k.plate(rect(wide, .1, .01), .006, { b: 0, m: 'frame' }); k.at(0, .0066, .004, () => k.plate(rect(wide - .028, .074), .001, { b: 0, m: 'ink' })); k.at(0, .009, -.026, () => brick(k, wide - .03, .004, .02)) })
    k.at(SIDE - .002, .74, -1.37, () => { k.lathe([[.032, 0], [.03, .008], [0, .008]], { axis: 'x', n: 12 }); bolt(k, .014, .02) })
    // the guard below the front corner
    k.at(1.43, 0, 0, () => A.prism(k, [[2.66, .93], [2.6, .76], [2.26, .545], [2.02, .545], [2.02, .66]], { w: .22, b: 0 }))
    // the springs: a round cap on two ears, and the arm down to the hub with its saddle
    k.at(1.545, 0, 0, () => {
      for (const [z, y] of road) k.at(0, y - .01, z, () => {
        k.at(.0, .135, .19, () => { k.lathe([[.064, -.1], [.066, .05], [.052, .062], [.042, .052], [0, .052]], { axis: 'x', n: 9, hi: [1] }); k.one(() => { for (const u of [-.085, .085]) { const h = Math.max(.05, (edge?.(z + .19 + u) ?? 0) - y - .12); k.at(.02, .028 + (h > .06 ? .015 : 0), u, () => brick(k, .06, h > .06 ? .08 : .05, .05, { low: false })); if (h > .06) k.at(-.05, h / 2, u, () => brick(k, .05, h, .05, { m: 'frame' })); k.at(.02, -.012, u, () => k.lathe([[.013, -.03], [.013, .03]], { n: 4, m: 'metal' })) } }) })
        k.one(() => { beam(k, [.03, .1, .15], [.03, -.02, .035], .04, .042, { b: 0 }); beam(k, [.03, -.03, -.03], [.03, .03, -.07], .05, .028, { b: 0 }); beam(k, [.03, .03, -.07], [.03, .095, -.135], .05, .02, { b: 0 }) }); k.at(.0, -.03, 0, () => k.lathe([[.038, .02], [.038, .058], [0, .062]], { axis: 'x', n: 8, m: 'frame' }))
        k.at(.005, .045, -.01, () => k.lathe([[.048, -.03], [.038, .016], [0, .036]], { n: 7, soft: true }))
      })
      if (fixed) k.at(0, fixed[1], fixed[0], () => { k.one(() => { k.at(.03, .055, 0, () => brick(k, .05, .04, .13)); for (const u of [-.05, .05]) k.at(.03, .0, u, () => brick(k, .05, .09, .032)) }); k.lathe([[.034, .0], [.034, .062], [.015, .066], [0, .066]], { axis: 'x', n: 10, m: 'frame' }) })
    })
    // the stands of the return rollers
    for (const [z, y] of ROLL2) k.at(0, 0, z, () => { k.at(1.47, 1.482, 0, () => brick(k, .24, .014, .3)); for (const x of [1.57, 1.37]) k.at(x, 0, 0, () => { k.at(0, y, 0, () => k.lathe([[0, -.012], [.04, -.012], [.04, .012], [0, .012]], { axis: 'x', n: 9 })); for (const u of [1, -1]) k.one(() => beam(k, [0, y + .01, u * .012], [0, 1.485, u * .115], .02, .045, { b: 0 })) }) })
    // the fork of the wheel behind, its thick screw and the shed over them
    const fork = [[-3.07, 1.66], [-3.02, 1.682], [-2.57, 1.682], [-2.57, 1.52], [-2.72, 1.518], [-2.98, 1.535], [-3.07, 1.56]]
    k.at(1.6, 0, 0, () => A.prism(k, fork, { w: .03, b: .004 })); k.at(1.31, 0, 0, () => A.prism(k, fork, { w: .03, b: 0 })); k.at(1.6155, 0, 0, () => { k.one(() => { for (const P of [[-2.9, 1.65, -2.79, 1.57], [-2.755, 1.65, -2.665, 1.57], [-2.625, 1.645, -2.595, 1.565]]) k.at(0, (P[1] + P[3]) / 2, (P[0] + P[2]) / 2, () => brick(k, .002, P[1] - P[3], P[2] - P[0], { m: 'ink' })) }); k.at(0, 1.589, -3.02, () => k.lathe([[.052, -.01], [.052, .008], [.034, .012], [.03, .004], [0, .004]], { axis: 'x', n: 14, m: 'frame' })) })
    k.at(1.45, 1.6, -2.57, () => { brick(k, .28, .14, .02); k.lathe([[.045, 0], [.045, .1], [.075, .1], [.075, .15], [.05, .15], [.05, .34], [0, .34]], { axis: 'z', n: 12, m: 'metal' }); k.at(0, -.05, .34, () => { brick(k, .2, .09, .03, { m: 'frame' }); k.at(0, -.03, .1, () => brick(k, .2, .02, .2, { m: 'frame' })) }) })
    panel(k, [[1.6, 1.735, -2.68], [1.6, 1.715, -2.19], [1.27, 1.715, -2.19], [1.27, 1.735, -2.68]], { out: [0, 1, 0], th: .012 }); panel(k, [[1.6, 1.715, -2.19], [1.6, 1.49, -1.84], [1.27, 1.49, -1.84], [1.27, 1.715, -2.19]], { out: [0, 1, .6], th: .012, hi: [0] }); k.one(() => { k.at(1.6, 1.716, -2.43, () => brick(k, .012, .03, .5)) })
  })
  return ids
}
/** The flat bow deck falls ahead: its height at z. */
export const bowY = z => 2.015 - (z - 1.67) * .135
/** The scoop of the bow with the deck over it, the pipe along its edge, the pulling eye in the middle. z0: where the hull behind begins. floor: the height of the belly there. */
export function bow2(k, { z0 = .46, top = 1.97, floor = .46, deck = true } = {}) {
  A.prism(k, [[z0, top], [1.9, 1.965], [3.9, 1.7], [3.93, 1.645], [3.7, 1.36], [3.5, 1.13], [3.3, .97], [3.1, .845], [2.73, .64], [2.45, .555], [2.2, .5], [1.8, .465], [z0, floor]], { w: HULL * 2, b: .008 }); const id = k.piece
  const y = bowY; if (deck) panel(k, [[1.606, y(1.6), 1.6], [1.606, y(3.93), 3.93], [0, y(3.93) + .012, 3.93], [-1.606, y(3.93), 3.93], [-1.606, y(1.6), 1.6]], { out: [0, 1, .13], th: .02 })
  k.mirror(() => {
    if (deck) k.at(0, 0, 0, () => { beam(k, [1.6, y(1.7) - .022, 1.7], [1.6, y(3.9) - .022, 3.9], .014, .05, { b: 0 }); for (const x of [1.2, 1.47]) { seam(k, [x, y(2.5) + (x > 1.3 ? 0 : .004), 2.5], [x, y(3.86) + .004, 3.86], [0, 1, .13], .008, 'frame') } })
    panel(k, [[1.24, 1.66, 3.9], [1.6, 1.68, 3.93], [1.56, 1.6, 3.89], [1.24, 1.24, 3.61]], { out: [0, -.5, 1], th: .016 })
    k.at(1.24, y(3.72), 3.72, () => { k.one(() => { for (const q of [-.06, .06]) k.at(q, 0, 0, () => k.lathe([[.016, 0], [.014, .075]], { n: 7 })) }); k.at(-.15, .085, 0, () => k.lathe([[0, 0], [.015, 0], [.018, .1], [.018, .2], [.015, .3], [0, .3]], { axis: 'x', n: 8 })) })
  })
  k.at(-1.609, 1.69, 3.925, () => k.lathe([[0, 0], [.05, 0], [.05, 3.218], [0, 3.218]], { axis: 'x', n: 14, hi: [0, 2] })); k.mirror(() => k.at(1.611, 1.69, 3.925, () => k.lathe([[.036, 0], [0, .001]], { axis: 'x', n: 12, m: 'ink' })))
  k.at(0, 1.735, 3.93, () => { k.one(() => { for (const s of [1, -1]) { beam(k, [s * .07, .0, -.06], [s * .035, .0, .09], .03, .03, { b: 0 }) } k.at(0, 0, .1, () => brick(k, .1, .03, .03)) }) }); k.at(0, 0, 0, () => seam(k, [1.2, y(2.72) + .004, 2.72], [-1.2, y(2.72) + .004, 2.72], [0, 1, .13], .008, 'frame'))
  return id
}

// ---------------------------------------------------------------- LVT-4
const DECK4 = 2.337, FRONT4 = .46, WELL = -1.63, IN = 1.06
/** The side of the sponson leans out a little to its foot. */
const wall4 = y => 1.606 + (DECK4 - y) * .05
/** The hull behind the bow: floor, hollow side walls, the boxes over the tracks with their lids, open wells in front of them. */
function hull4(k) {
  const id = {}; A.prism(k, [[.47, .46], [.47, .74], [-3.44, .74], [-3.36, .68], [-2.75, .53], [-2.3, .46]], { w: HULL * 2, b: 0 }); k.at(0, .746, -1.5, () => brick(k, IN * 2, .01, 3.9, { m: 'panel' })); k.one(() => { for (const x of [-.53, 0, .53]) k.at(x, .752, -1.5, () => brick(k, .008, .004, 3.88, { m: 'frame' })) }); k.at(.0, .754, -.5, () => brick(k, .3, .006, .08, { m: 'ink' }))
  k.mirror(s => {
    panel(k, [[HULL, 2.01, FRONT4], [HULL, 2.01, -3.75], [HULL, .74, -3.42], [HULL, .6, -2.9], [HULL, .5, -2.4], [HULL, .5, FRONT4]], { out: [1, 0, 0], th: .012 }); panel(k, [[IN, 2.02, FRONT4], [IN, 2.02, WELL], [IN, DECK4 - .01, WELL], [IN, DECK4 - .01, -3.72], [IN, .745, -3.4], [IN, .745, FRONT4]], { out: [-1, 0, 0], th: .012 })
    panel(k, [[IN, DECK4 - .01, -3.8], [1.24, DECK4 - .01, -3.8], [1.24, 2.0, -3.745], [1.24, .76, -3.42], [IN, .76, -3.42]], { out: [0, -.2, -1], th: .012 })
    // the box over the track: its floor, side plate, back plate with the tail lamp
    panel(k, [[IN, 2.012, 1.68], [1.61, 2.012, 1.68], [1.61, 2.012, -3.74], [IN, 2.012, -3.74]], { out: [0, -1, 0], th: .012 })
    id[s > 0 ? 'left' : 'right'] = panel(k, [[wall4(DECK4), DECK4, 1.497], [wall4(DECK4), DECK4, -3.82], [wall4(2.01), 2.005, -3.74], [wall4(2.01), 2.005, 1.68]], { out: [1, .05, 0], th: .03, hi: [0] }).id
    panel(k, [[IN, DECK4, -3.815], [1.6, DECK4, -3.815], [1.615, 2.01, -3.74], [IN, 2.01, -3.74]], { out: [0, -.2, -1], th: .014 }); put(k, [1.48, 2.17, -3.783], [0, -.2, -1], () => { k.lathe([[.036, 0], [.036, .014], [.026, .014], [.024, .004], [0, .004]], { n: 12 }); k.lathe([[.024, .0045], [0, .005]], { n: 10, m: 'ink' }) })
    panel(k, [[IN, DECK4, WELL], [1.6, DECK4, WELL], [1.6, DECK4, -3.815], [IN, DECK4, -3.815]], { out: [0, 1, 0], th: .014 }); panel(k, [[IN, 2.02, WELL], [1.59, 2.02, WELL], [1.59, DECK4 - .01, WELL], [IN, DECK4 - .01, WELL]], { out: [0, 0, 1], th: .01 })
    // lids: one over the fuel filler, two long ones behind it, with hinges outside and latches
    k.at(1.33, DECK4, -1.84, () => { k.plate(rect(.46, .33), .012, { b: 0 }); k.one(() => { for (const [x, z] of [[-.2, .14], [.2, .14], [-.2, -.14], [.2, -.14], [0, .14], [0, -.14]]) k.at(x, .012, z, () => k.lathe([[.01, 0], [0, .008]], { n: 5 })) }) }); k.at(1.34, DECK4, -2.68, () => { k.plate(rect(.49, 1.3), .012, { b: 0 }); k.one(() => { for (const z of [-.45, 0, .45]) k.at(.235, .014, z, () => brick(k, .05, .016, .1)) }); k.at(-.2, .012, -.5, () => brick(k, .05, .03, .03)); k.at(-.2, .012, .5, () => brick(k, .05, .03, .03)) }); seam(k, [1.1, DECK4, -3.38], [1.59, DECK4, -3.38], [0, 1, 0], .01, 'frame')
    // the lock of the ramp, and a cleat
    k.at(1.24, DECK4, -3.6, () => { k.one(() => { for (const x of [-.035, .035]) k.at(x, .025, 0, () => brick(k, .012, .05, .1)) }); k.lathe([[0, -.24], [.014, -.24], [.014, .2], [0, .2]].map(([r, z]) => [r, z]), { axis: 'z', n: 7, m: 'metal' }); k.at(0, .03, -.2, () => brick(k, .05, .06, .03, { m: 'metal' })); k.tube([[0, .03, .0], [.0, .09, .05], [.0, .1, .17]], .009, { n: 5, m: 'metal', step: 1 }) })
    k.at(1.5, DECK4, -3.6, () => { k.one(() => { for (const q of [-.06, .06]) k.at(0, 0, q, () => k.lathe([[.016, 0], [.014, .075]], { n: 7 })) }); k.at(0, .085, -.15, () => k.lathe([[0, 0], [.015, 0], [.018, .1], [.018, .2], [.015, .3], [0, .3]], { axis: 'z', n: 8 })) })
    // the well: the rail along its inner edge, a stiffener outside
    k.tube([[IN, 2.02, WELL + .03], [IN, DECK4 - .02, WELL + .06], [IN, DECK4 - .02, FRONT4 - .04]], .016, { n: 6, step: 1 }); k.at(IN, 2.17, -.58, () => k.lathe([[.013, -.15], [.013, .15]], { n: 6 })); k.at(1.58, DECK4 - .012, (WELL + FRONT4) / 2, () => brick(k, .05, .02, 2.05))
    // the corner guard behind the track, and the cells that break the spray
    panel(k, [[1.612, 2.01, -3.74], [1.612, 1.57, -3.74], [1.612, 1.57, -3.35], [1.612, 1.68, -3.335], [1.612, 1.78, -3.29], [1.612, 1.87, -3.21], [1.612, 1.935, -3.11], [1.612, 1.965, -3.0], [1.612, 2.01, -2.93]], { out: [1, 0, 0], th: .012 })
    k.at(0, 0, -3.72, () => { k.one(() => { for (const [x, y, w, h] of [[1.43, 1.945, .4, .01], [1.43, 1.76, .4, .01], [1.52, 1.575, .2, .01], [1.25, 1.85, .01, .19], [1.43, 1.76, .01, .38], [1.61, 1.79, .01, .44]]) k.at(x, y, 0, () => brick(k, w, h, .11)) }); for (const [x, y] of [[1.34, 1.852], [1.52, 1.852], [1.52, 1.668]]) { k.at(x, y, .05, () => brick(k, .17, .175, .006, { m: 'ink' })); panel(k, [[x - .083, y + .085, -.05], [x + .083, y - .085, -.05], [x + .083, y - .085, .045], [x - .083, y + .085, .045]], { out: [0, 1, 0], th: .006 }) } })
    k.at(1.611, 2.07, -.16, () => { k.at(.02, -.06, 0, () => k.tube([[-.02, 0, .07], [.03, 0, .07], [.03, 0, -.07], [-.02, 0, -.07]], .008, { n: 5, step: 1 })) })
  })
  return id
}
/** The wall between the engine and the cargo: the ways to the cab beside it, a large cover with a shelf, a sump screen, the posts of the two guns. */
function wall4front(k) {
  const z = FRONT4; panel(k, [[1.24, .75, z], [1.24, 2.02, z], [IN, 2.02, z], [IN, DECK4 - .01, z], [-IN, DECK4 - .01, z], [-IN, 2.02, z], [-1.24, 2.02, z], [-1.24, .75, z]], { out: [0, 0, -1], th: .012 })
  k.mirror(() => { k.at(.88, 1.78, z - .003, () => brick(k, .36, .7, .006, { m: 'ink' })); k.one(() => { for (const x of [.69, 1.06]) k.at(x, 1.78, z - .012, () => brick(k, .02, .74, .02)) }); k.at(.65, 2.19, z - .035, () => { k.at(0, -.05, 0, () => box(k, .1, .36, .07, { b: .006 })); k.lathe([[.035, .1], [.05, .11], [.05, .18], [.03, .18], [.03, .12]], { n: 12 }); k.one(() => { for (const y of [-.17, .07]) for (const x of [-.032, .032]) k.at(x, y, -.036, () => k.lathe([[0, -.012], [.011, -.008], [.012, 0]], { axis: 'z', n: 6, m: 'metal' })) }) }) })
  k.at(.03, 1.7, z - .015, () => { box(k, 1.04, 1.1, .02, { b: .004 }); k.at(0, .07, -.03, () => { brick(k, .34, .17, .05) }); for (const x of [-.2, .2]) k.at(x, .33, -.02, () => k.tube([[-.0, .07, .01], [0, .07, -.03], [0, -.07, -.03], [0, -.07, .01]], .009, { n: 5, step: 1 })); for (const s of [1, -1]) beam(k, [s * .5, -.12, -.014], [-s * .44, -.52, -.014], .02, .012, { b: 0, up: [0, 0, 1] }) })
  k.at(.03, 1.0, z - .02, () => { brick(k, .42, .28, .03); k.at(0, 0, -.018, () => brick(k, .36, .22, .004, { m: 'ink' })); k.one(() => { for (let i = -3; i <= 3; i++) k.at(i * .05, 0, -.021, () => brick(k, .01, .22, .004)) }) })
}
/** The towing hitch: a jaw with its pin on a round shank, looking back. */
const hitch = k => { k.at(0, 0, .02, () => brick(k, .12, .1, .05)); k.at(0, 0, -.06, () => k.lathe([[.03, -.05], [.03, .05]], { axis: 'z', n: 9, m: 'metal' })); for (const y of [.035, -.035]) k.at(0, y, -.13, () => brick(k, .1, .016, .1)); k.lathe([[.0, -.06], [.014, -.06], [.014, .09], [0, .09]].map(([r, y]) => [r, y]), { n: 7, m: 'metal' }); k.at(0, 0, -.13, () => k.lathe([[0, -.07], [.016, -.07], [.016, .09], [0, .09]], { n: 7, m: 'metal' })) }
/** The ramp, shut: a pipe along its top as a bumper, a face that narrows to a fold and leans in below it, slanting cheeks; ten cleats a side inside. */
function ramp4(k) {
  const E = [[1.42, 2.385, -3.93], [1.065, 2.09, -3.94], [.93, 1.37, -3.9], [1.0, .8, -3.52]], O = [[1.56, 2.375, -3.84], [1.235, 2.06, -3.78], [1.235, 1.37, -3.63], [1.12, .8, -3.45]], m = ([x, y, z]) => [-x, y, z], up = [0, 0, -1]
  const id = panel(k, [E[0], E[1], E[2], m(E[2]), m(E[1]), m(E[0])], { out: up, th: .02 }).id; panel(k, [E[2], E[3], m(E[3]), m(E[2])], { out: [0, -.5, -1], th: .02, hi: [3] })
  k.mirror(() => { for (let i = 0; i < 3; i++) panel(k, [E[i], E[i + 1], O[i + 1], O[i]], { out: [1, 0, -.6], th: .012 }); k.at(1.16, 2.24, -3.862, () => k.lathe([[0, -.006], [.02, -.005], [.02, .01]], { axis: 'z', n: 10, m: 'ink' })) })
  k.at(0, .775, -3.5, () => brick(k, 2.1, .04, .05, { m: 'frame' })); k.at(-1.65, 2.42, -3.925, () => k.lathe([[0, .012], [.04, .0], [.05, .012], [.05, 3.288], [.04, 3.3], [0, 3.288]], { axis: 'x', n: 14, hi: [1, 3] }))
  panel(k, [[IN, 2.36, -3.85], [IN, .78, -3.44], [-IN, .78, -3.44], [-IN, 2.36, -3.85]], { out: [0, .3, 1], th: .01 }); k.mirror(() => k.one(() => { for (let i = 0; i < 10; i++) { const y = .94 + i * .14; k.at(.72, y, -3.44 - (y - .78) * .26 + .012, () => brick(k, .36, .02, .026)) } }))
  // the towing hitch, and the cable: one loop on the ramp, its eye hung up beside it
  k.at(0, .93, -3.63, () => hitch(k))
  const L = [[-.02, .9, -3.78], [-.3, .84, -3.72], [-.55, .82, -3.68], [-.78, .88, -3.7], [-.84, 1.02, -3.76], [-.74, 1.2, -3.86], [-.5, 1.33, -3.94], [-.24, 1.3, -3.95], [-.16, 1.14, -3.86], [-.28, .98, -3.77], [-.55, .9, -3.73], [-.84, .92, -3.72], [-1.06, 1.06, -3.72], [-1.16, 1.3, -3.76], [-1.15, 1.56, -3.82], [-1.08, 1.8, -3.88]]; k.tube(L, .013, { n: 6, m: 'frame', step: 2 }); k.tube([[-1.11, 1.68, -3.86], [-1.07, 1.84, -3.89]], .02, { n: 6, m: 'metal', step: 1 }); k.tube([[-1.07, 1.84, -3.9], [-1.1, 1.9, -3.91], [-1.08, 1.99, -3.91], [-1.03, 1.99, -3.91], [-1.02, 1.9, -3.91], [-1.07, 1.84, -3.9]], .012, { n: 5, m: 'metal', step: 1 })
  return id
}
/** The cab: a front plate that leans 39 degrees between two slanting ones, its windows, the roof with two escape hatches. */
const CAB4 = { a: [.72, DECK4, 2.283], b: [.745, 1.925, 2.59], c: [1.606, DECK4, 1.497], d: [1.622, 2.012, 1.705] }
function cab4(k) {
  const { a, b, c, d } = CAB4, m = ([x, y, z]) => [-x, y, z], id = {}, n = unit([0, .307, .412]), low = ([x, y, z]) => [x, y - .03, z + .02]
  id.front = panel(k, [a, m(a), m(low(b)), low(b)], { out: n, th: .02, hi: [0] }).id; const at = (x, t, h = 0) => [x, lerp(DECK4, 1.925, t) + n[1] * h, lerp(2.283, 2.59, t) + n[2] * h]
  for (const s of [1, -1]) id[s > 0 ? 'left' : 'right'] = panel(k, [a, c, d, low(b)].map(p => (s > 0 ? p : m(p))), { out: [s, .4, 1], th: .02, hi: [0] }).id
  // the roof and the deck behind it, down to the cargo room
  panel(k, [a, c, [1.606, DECK4, FRONT4], [-1.606, DECK4, FRONT4], m(c), m(a)], { out: [0, 1, 0], th: .02 })
  // two window frames hung on the front plate, with their glass
  for (const x of [-.37, .39]) put(k, at(x, .5, .0), n, () => { k.plate(rect(.68, .4, .02), .022, { b: .004 }); k.at(0, .022, .0, () => { k.plate(rect(.5, .29, .03), .006, { b: 0, m: 'frame' }); k.at(0, .0065, 0, () => k.plate(rect(.46, .25, .02), .002, { b: 0, m: 'glass' })) }); k.one(() => { for (const [u, v] of [[-.3, .17], [-.1, .175], [.1, .175], [.3, .17], [-.3, -.17], [-.1, -.175], [.1, -.175], [.3, -.17], [-.31, 0], [.31, 0]]) k.at(u, .022, v, () => k.lathe([[.011, 0], [0, .008]], { n: 6 })) }); k.one(() => { for (const u of [-.24, .24]) k.at(u, .018, -.215, () => brick(k, .07, .04, .05)) }) })
  kit(k, at(.01, .1), n, () => A.handle(k, .24, .1)); k.mirror(() => { const p = [lerp(a[0], c[0], .24), DECK4 - .03, lerp(a[2], c[2], .24)]; kit(k, p, [.62, .4, .68], () => A.handle(k, .26, .1), [0, 1, 0]) })
  // the small window in each slanting plate
  const sn = unit([.66, .22, .74]); k.mirror(() => { const q = (u, v) => { const t = [0, 1, 2].map(i => lerp(a[i], c[i], u)), f = [0, 1, 2].map(i => lerp(b[i], d[i], u)); return t.map((x, i) => lerp(x, f[i], v)) }, nn = (() => { const e = q(1, 0).map((x, i) => x - q(0, 0)[i]), f = q(.3, 1).map((x, i) => x - q(.3, 0)[i]), c0 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], g = unit(c0); return g[2] < 0 ? g.map(x => -x) : g })(); put(k, q(.27, .52), nn, () => { k.plate(rect(.34, .2, .015), .016, { b: .003 }); k.at(0, .016, 0, () => { k.plate(rect(.27, .135, .01), .003, { b: 0, m: 'frame' }); k.at(0, .004, 0, () => k.plate(rect(.24, .11, .01), .001, { b: 0, m: 'glass' })) }) }); id.n = nn; id.q = q })
  // hatches with handles, the two rods they lock with, the joint behind them
  for (const s of [1, -1]) k.at(s * .43, DECK4, 2.0, () => { k.plate(rect(.45, .53, .02), .014, { b: .003 }); k.one(() => { for (const x of [-.14, .14]) k.at(x, .016, -.27, () => brick(k, .08, .024, .05)) }); kit(k, [0, .014, .18], [0, 1, 0], () => A.handle(k, .2, .07)); k.one(() => { for (const [u, v] of [[-.2, .24], [.2, .24], [-.2, 0], [.2, 0]]) k.at(u, .014, v, () => k.lathe([[.01, 0], [0, .007]], { n: 5 })) }) })
  for (const z of [1.69, 1.56]) { k.at(-1.2, DECK4 + .026, z, () => k.lathe([[0, 0], [.014, 0], [.014, 2.4], [0, 2.4]], { axis: 'x', n: 7, m: 'metal' })); k.one(() => { for (const x of [-1.15, -.6, 0, .6, 1.15]) k.at(x, DECK4 + .012, z, () => brick(k, .03, .03, .05)) }) }
  rivets(k, [-1.5, DECK4, 1.46], [1.5, DECK4, 1.46], 16, [0, 1, 0], .01); seam(k, [-1.59, DECK4, 1.43], [1.59, DECK4, 1.43], [0, 1, 0], .01, 'frame'); rivets(k, [-1.5, DECK4, .52], [1.5, DECK4, .52], 12, [0, 1, 0], .01)
  return id
}
/** The cup on the bow deck out of which the aerial stands. */
const mastCup = (k, h = 1.5) => { k.lathe([[.095, -.02], [.085, .15], [.075, .15], [.07, .1], [0, .1]], { n: 14, hi: [1] }); k.lathe([[.032, .08], [.028, .36], [.02, .37]], { n: 9, m: 'rubber' }); k.lathe([[.026, .36], [.032, .39], [.026, .43], [.03, .46], [.012, .5]], { n: 9, m: 'trim' }); k.lathe([[.008, .48], [.003, h], [0, h]], { n: 4, m: 'frame' }) }
/** A lamp under a round hood that is open ahead, on a deck. */
export const hoodLamp = k => k.at(0, .125, 0, () => { A.arc(k, [.112, .124], [-.1, .13], [-PI / 2, PI / 2], { n: 9 }); k.one(() => { for (const s of [1, -1]) k.at(s * .118, -.06, .015, () => brick(k, .012, .125, .23)) }); k.lathe([[0, -.1], [.118, -.1]], { axis: 'z', n: 12 }); k.lathe([[0, -.09], [.07, -.06], [.1, .05], [.088, .052]], { axis: 'z', n: 15, m: 'frame' }); k.lathe([[.09, .048], [.05, .062], [0, .066]], { axis: 'z', n: 14, m: 'glass', soft: true }) })
/** The early shield of the .50: a flat front with a slot, two wings, three pieces that lean back above them. */
export function shield50(k, m = 'frame') {
  const o = { m, inner: m, th: .008, from: [0, 0, -2] }, F = .2, W = .46, zf = .36, zw = -.04, lo = -.27, hi = .3, L = .44
  for (const P of [[[-F, lo, zf], [-F, hi, zf], [-.05, hi, zf], [-.05, -.03, zf], [.05, -.03, zf], [.05, hi, zf], [F, hi, zf], [F, lo, zf]], [[-F, hi, zf], [F, hi, zf], [F * .8, L, zf - .22], [-F * .8, L, zf - .22]]]) panel(k, P, { ...o, out: [0, .2, 1] })
  k.mirror(() => { panel(k, [[F, lo, zf], [F, hi, zf], [W, hi - .07, zw], [W, lo, zw]], { ...o, out: [1, 0, .5] }); panel(k, [[F, hi, zf], [F * .8, L, zf - .22], [W, hi - .07, zw]], { ...o, out: [1, 1, .5] }); panel(k, [[W, hi - .07, zw], [W, lo, zw], [W + .035, lo, zw - .05], [W + .035, hi - .08, zw - .05]], { ...o, out: [1, 0, 0] }) })
  panel(k, [[-.05, .02, zf + .002], [-.05, hi - .05, zf + .002], [.05, hi - .05, zf + .002], [.05, .06, zf + .002]], { ...o, out: [0, 0, 1], m: 'ink', inner: 'ink' })
}
/** A .50 in its cradle on a pin, the shield on it. The cradle turns around [0, 0, 0]. */
const cradle50 = k => { for (const s of [1, -1]) k.at(s * .052, -.06, -.02, () => brick(k, .012, .16, .2, { m: 'frame' })); k.at(0, -.145, -.02, () => brick(k, .116, .016, .2, { m: 'frame' })); k.at(.17, -.12, -.1, () => brick(k, .16, .012, .34, { m: 'frame' })) }

// LVT-4 "B111" on its way to the beach of Okinawa, 1 April 1945, as the Navy photographed it beside the battleship Tennessee: the engine in front behind a plain unarmoured cab, a long open room for thirty men with a ramp at the back, eleven small wheels a side under smooth pontoons, W-shaped fins on the track, two .50 in folded shields and two .30 on brackets.
models['us-lvt-4'] = { family: 'us-lvt', real: true, paint: SALT, build(rig) {
  gear2(rig)
  rig.add('body', null, k => real(k, () => {
    pontoons2(k); bow2(k, { z0: .48 }); const id = hull4(k); wall4front(k); ramp4(k); const cab = cab4(k)
    // lamps, and the aerial in its cup beside the right cheek
    for (const x of [.96, -.88]) k.at(x, bowY(2.67), 2.67, () => hoodLamp(k)); k.at(-1.11, bowY(2.38), 2.38, () => mastCup(k, 1.9)); kit(k, [-.1, bowY(3.0), 3.0], [0, 1, .13], () => A.handle(k, .36, .1))
    // B111 on both cheeks of the cab behind the window; two stripes near the stern
    for (const s of [1, -1]) { const nn = [cab.n[0] * s, cab.n[1], cab.n[2]], P = cab.q(.76, .44); put(k, [P[0] * s + nn[0] * .006, P[1] + nn[1] * .006, P[2] + nn[2] * .006], nn, () => words(k, 'B111', .18, { on: cab[s > 0 ? 'left' : 'right'], wide: .6, w: .042 })); painted(k, id[s > 0 ? 'left' : 'right'], () => { for (const z of [-3.0, -3.17]) put(k, [s * (wall4(2.17) + .003), 2.172, z], [s, .05, 0], () => k.plate(rect(.09, .3), .002, { b: 0, m: 'accent' })) }) }
    // the second .50 on the right post, and the two .30 on their swinging brackets
    k.at(-.65, 2.56, FRONT4 - .035, () => { k.lathe([[.022, -.22], [.022, -.14]], { n: 8, m: 'metal' }); k.at(0, 0, 0, () => { cradle50(k); browning50(k); shield50(k) }, [-.42, .12, 0]) })
    k.mirror(s => { k.at(IN, DECK4 - .02, WELL + .02, () => { k.lathe([[.02, -.22], [.02, .08], [0, .08]], { n: 9, m: 'metal' }); k.one(() => { for (const y of [-.18, .03]) k.at(0, y, 0, () => k.lathe([[.036, -.02], [.036, .02], [.02, .02]], { n: 9 })) }); k.at(0, 0, 0, () => { panel(k, [[0, .04, .03], [0, .04, .3], [0, -.01, .3], [0, -.19, .03]], { out: [1, 0, 0], th: .014 }); k.at(0, .04, .31, () => k.lathe([[.03, -.06], [.03, .03], [.018, .03]], { n: 9 })); k.at(0, .2, .31, () => { k.lathe([[.016, -.16], [.016, -.07]], { n: 7, m: 'metal' }); k.at(0, -.075, 0, () => brick(k, .08, .02, .14, { m: 'frame' })); k.at(0, 0, 0, () => browning30(k), [-.5, s * -.1, 0]) }) }, [0, 1.35, 0]) }) })
  }))
  const tur = rig.node(null, [.65 * M, 2.44 * M, (FRONT4 - .035) * M]), g = rig.node(tur, [0, .12 * M, 0], [-.12, 0, 0]); let tip
  rig.add('turret', tur, k => real(k, () => k.lathe([[.022, -.1], [.022, .0], [.05, .0], [.05, .016], [0, .016]], { n: 9, m: 'metal' })))
  rig.main = rig.add('main', g, k => { real(k, () => { cradle50(k); k.moving('recoil', [0, 0, 0], () => { tip = browning50(k) }); shield50(k) }); return { mouth: [tip.map(v => v * M)] } })
  return { tur }
} }

// ---------------------------------------------------------------- LVT(A)-4
/** Forest green with sand above and earth brown in waves. */
const IWO = { main: '#5f6a4b', frame: '#43473d', trim: '#86704f', panel: '#b9a981', metal: '#8f9189', rubber: '#3a3b39', glow: '#ffe9b8', accent: '#f1efe6', ink: '#15171a', glass: '#bcd0d2' }
/** Camouflage cut into the faces themselves: what fn draws in the main colour takes the colour of the last layer whose f(x, y, z) is above 0 there. layers: [{ m, grain, f }] in units, like patches() of armour.js; its outlines stay smooth on small faces too, and no face is drawn twice. */
export function dye(k, layers, fn) {
  const main = SLOTS.indexOf('main'), draw = Object.getPrototypeOf(k).tri, w = new Vector3(), q = p => w.set(...p).applyMatrix4(k.m).toArray(), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), mid = (a, b, t) => ({ p: mix(a.p, b.p, t), n: mix(a.n, b.n, t), k: mix(a.k, b.k, t), q: mix(a.q, b.q, t) }), far = (a, b) => Math.hypot(...a.q.map((v, i) => v - b.q[i])), thin = ([a, b, c], e) => { const u = b.q.map((v, i) => v - a.q[i]), v = c.q.map((x, i) => x - a.q[i]); return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / e < .07 }
  const cut = (T, d) => { const out = []; T.forEach((a, i) => { const j = (i + 1) % 3; if (d[i] > 0) out.push(a); if (d[i] > 0 !== d[j] > 0) out.push(mid(a, T[j], d[i] / (d[i] - d[j]))) }); return out }
  const go = (T, L, hi, deep = 0) => {
    if (L < 0) { k.s = main; return draw.call(k, ...T.map(t => t.p), T.map(t => t.n), T.map(t => t.k), hi) }
    const l = layers[L], E = [0, 1, 2].map(i => far(T[i], T[(i + 1) % 3])), e = Math.max(...E), n = Math.max(1, Math.min(24, Math.ceil(e / l.grain * 2))); let up = 0, all = 0
    if (!deep && (e < l.grain * .8 || thin(T, e))) { const c = [0, 1, 2].map(x => (T[0].q[x] + T[1].q[x] + T[2].q[x]) / 3); if (l.f(...c) <= 0) return go(T, L - 1, hi); k.s = SLOTS.indexOf(l.m); return draw.call(k, ...T.map(t => t.p), T.map(t => t.n), T.map(t => t.k), hi) }
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const c = [i / n, j / n, 1 - (i + j) / n]; all++; if (l.f(...[0, 1, 2].map(x => T[0].q[x] * c[0] + T[1].q[x] * c[1] + T[2].q[x] * c[2])) > 0) up++ }
    if (!up) return go(T, L - 1, hi); if (up === all) { k.s = SLOTS.indexOf(l.m); return draw.call(k, ...T.map(t => t.p), T.map(t => t.n), T.map(t => t.k), hi) }
    if (e > l.grain && deep < 12) { const i = E.indexOf(e), a = T[i], b = T[(i + 1) % 3], c = T[(i + 2) % 3], m = mid(a, b, .5); go([a, m, c], L, hi, deep + 1); return go([m, b, c], L, hi, deep + 1) }
    const d = T.map(t => l.f(...t.q)), A = cut(T, d), B = cut(T, d.map(v => -v)); k.s = SLOTS.indexOf(l.m); for (let i = 1; i + 1 < A.length; i++) draw.call(k, A[0].p, A[i].p, A[i + 1].p, [A[0].n, A[i].n, A[i + 1].n], [A[0].k, A[i].k, A[i + 1].k], hi); for (let i = 1; i + 1 < B.length; i++) go([B[0], B[i], B[i + 1]], L - 1, hi)
  }
  k.tri = (a, b, c, n, ink, hi = 0) => {
    if (k.s !== main) return draw.call(k, a, b, c, n, ink, hi)
    if (!n) { const u = b.map((v, i) => v - a[i]), v = c.map((x, i) => x - a[i]); n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (Math.hypot(...n) < 1e-10) return }
    const N = Array.isArray(n[0]) ? n : [n, n, n], K = ink ? (Array.isArray(ink[0]) ? ink : [ink, ink, ink]) : N; go([a, b, c].map((p, i) => ({ p, n: N[i], k: K[i], q: q(p) })), layers.length - 1, hi); k.s = main
  }
  try { fn(k) } finally { delete k.tri }
}
/** A wavy line through [z, y], soft between its points. */
const wavy = P => z => { if (z >= P[0][0]) return P[0][1]; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; if (z >= c) { const t = (a - z) / (a - c); return lerp(b, d, t * t * (3 - 2 * t)) } } return P[P.length - 1][1] }
// the waves as the photograph shows them: on the pontoon the brown stands below the line, on the slope under the turret the sand lies above it
const PONT = wavy([[2.8, 1.38], [2.4, 1.05], [2.1, 1.38], [1.56, .96], [1.1, 1.15], [.85, .97], [.52, 1.2], [.48, 1.6], [.28, 1.6], [.22, .68], [-.3, .9], [-1.15, .45], [-1.2, 0]]), SLOPE = wavy([[2.5, 2.3], [2.2, 2.05], [1.9, 2.14], [1.6, 2.28], [1.35, 2.2], [1.1, 2.3], [.85, 2.19], [.6, 2.31], [.3, 2.2], [0, 2.33], [-.4, 2.5]]), LOW = wavy([[1.5, 2.03], [1.25, 2.22], [1, 2.12], [.7, 2.24], [.4, 2.1], [.1, 2.2], [-.15, 2]]), FORE = wavy([[3.9, .5], [3.3, -.3], [2.7, .9], [2, .2]])
const SPOT = (x, z, cx, cz, a, b) => 1 - Math.hypot((x - cx) / a, (z - cz) / b)
const SAND = { m: 'panel', grain: 1, f: (x, y, z) => { x /= M; y /= M; z /= M; const X = Math.abs(x); if (X > 1.19 || z < -3.57) return -1; if (y < 1.66 || (z > 1.6 && y < bowY(z) - .015)) return -1; if (z > 2.46 || (z > 1.5 && y < bowY(z) + .03)) return Math.max(-.99, X - .25 - FORE(z) * .6, .45 - X - FORE(z) * .2) * .5 + .1; if (z > -1.1) return (y - SLOPE(z + (x > 0 ? .35 : 0))) * 2; return y < 2.03 ? -1 : -Math.max(SPOT(x, z, .7, -2.9, .5, .7), SPOT(x, z, -.75, -2.1, .55, .6)) } }
const EARTH = { m: 'trim', grain: .6, f: (x, y, z) => { x /= M; y /= M; z /= M; const X = Math.abs(x), d = x > 0 ? .5 : 0; if (X > 1.52 && y < 1.5) return (PONT(z + d) - y) * (z + d < 2.85 ? 1 : -1); if (y > 2.03 && X > .6 && X < 1.19 && z > -.2 && z < 1.6) return Math.min(LOW(z + d * .5) - y, SLOPE(z + (x > 0 ? .35 : 0)) - y) * 2; return -1 } }
/** The turret is sand with green waves. */
const TOWER = { m: 'panel', grain: .36, f: (x, y, z) => { x /= M; y /= M; z /= M; const t = Math.sign(x) > 0 ? .3 : 0, top = wavy([[1, .42], [.62, .47], [.45, .1], [.34, .1], [.12, .36], [-.2, .28], [-.42, .47], [-.66, .36], [-.8, .05], [-1.2, -.1]])(z + t); return (y - top) * 2 } }

const SUP = { a: [.69, 2.25, 2.44], b: [.69, 2.38, 1.49], c: [.69, 2.38, -1.15], d: [1.155, 2.04, -1.62], e: [1.155, 2.045, 1.55], f: [.77, 1.89, 2.59] }, STERN = -3.58, TAIL = -3.965
/** How the slope beside the roof looks out, and a place on it: v = 0 at the roof, 1 at the deck. */
const SLOPED = unit([.34, .465, 0]), onSlope = (v, z, h = 0) => [lerp(.69, 1.155, v) + SLOPED[0] * h, lerp(2.38, 2.04, v) + SLOPED[1] * h, z]
const roofA = z => (z > 1.49 ? 2.38 - (z - 1.49) * .1368 : 2.38)
/** The closed hull of the LVT(A)-4: belly, stern and decks, the low armoured house with its slanting walls. */
export function hullA(k) {
  const id = {}, m = ([x, y, z]) => [-x, y, z]; A.prism(k, [[.49, 2.035], [.49, .46], [-2.3, .46], [-2.65, .565], [STERN, 1.15], [STERN, 2.07], [-3.5, 2.075]], { w: HULL * 2, b: .008 }); id.stern = k.piece
  // the bow deck, and the deck beside the house
  const y = bowY; panel(k, [[1.19, y(1.44), 1.44], [1.19, y(3.93), 3.93], [-1.19, y(3.93), 3.93], [-1.19, y(1.44), 1.44]], { out: [0, 1, .13], th: .05 }); k.mirror(() => { k.at(1.17, 2.02, -.95, () => brick(k, .1, .05, 4.8)) })
  // the house
  const { a, b, c, d, e, f } = SUP, o = { th: .012 }; panel(k, [b, c, m(c), m(b)], { ...o, out: [0, 1, 0] }); id.front = panel(k, [a, b, m(b), m(a)], { ...o, out: [0, 1, .2] }).id; panel(k, [c, d, m(d), m(c)], { ...o, out: [0, 1, -1] }); id.face = panel(k, [a, f, m(f), m(a)], { ...o, out: [0, .3, 1], hi: [3] }).id
  for (const s of [1, -1]) { const q = p => (s > 0 ? p : m(p)); id[s > 0 ? 'left' : 'right'] = panel(k, [b, c, d, e].map(q), { ...o, out: [s, 1, 0], hi: [0] }).id; panel(k, [a, b, e].map(q), { ...o, out: [s, 1, .3] }); panel(k, [a, e, f].map(q), { ...o, out: [s, .6, 1], hi: [0] }) }
  return id
}
/** The mudguards: a sunk strip with nine gussets, a stiff plate behind it, the round tail with its frame and the cells under it. */
export function guardsA(k) {
  const yf = z => (z > 1.44 ? 1.985 - (z - 1.44) * .1055 : 1.985), g = (x, z, h = 0) => [x, yf(z) + h, z]
  k.mirror(() => {
    panel(k, [g(1.19, 1.44), g(1.605, 1.44), g(1.605, 3.9), g(1.19, 3.9)], { out: [0, 1, .1], th: .014 }); panel(k, [g(1.19, 1.44), g(1.605, 1.44), g(1.605, -2.2), g(1.19, -2.2)], { out: [0, 1, 0], th: .014 })
    beam(k, g(1.6, 1.44, .004), g(1.6, 3.9, .004), .016, .045, { b: 0 }); beam(k, g(1.6, 1.44, .004), g(1.6, -2.2, .004), .016, .045, { b: 0 }); beam(k, g(1.4, 1.44, .004), g(1.4, 3.7, .004), .014, .012, { b: 0 }); beam(k, g(1.4, 1.44, .004), g(1.4, -2.1, .004), .014, .012, { b: 0 })
    k.one(() => { for (const z of [-1.52, -.91, -.31, .29, .88, 1.46, 2.02, 2.56, 3.08]) { const h = Math.min(.055, bowY(z) - yf(z)); panel(k, [g(1.19, z, h > .03 ? .058 : .05), g(1.58, z, .016), g(1.58, z, 0), g(1.19, z, 0)], { out: [0, 0, 1], th: .018 }) } })
    k.one(() => { for (const z of [-.98, .68]) k.at(1.61, 1.985, z, () => k.tube([[-.01, 0, .13], [.035, .03, .1], [.05, .035, 0], [.035, .03, -.1], [-.01, 0, -.13]], .01, { n: 5, step: 1 })) })
    // the stiff plate behind, and the tail
    k.at(1.41, 2.018, -2.85, () => { brick(k, .41, .066, 1.3); k.one(() => { for (const x of [-.09, .09]) k.at(x, .038, 0, () => brick(k, .022, .014, 1.1)) }) }); k.at(1.41, 2.02, -3.545, () => brick(k, .41, .06, .09))
    const T = [[1.615, -3.5], [1.635, -3.72], [1.61, -3.87], [1.53, -3.95], [1.43, TAIL], [1.34, -3.93], [.87, STERN]]; k.one(() => { for (let i = 0; i + 1 < T.length; i++) beam(k, [T[i][0], 2.015, T[i][1]], [T[i + 1][0], 2.015, T[i + 1][1]], .014, .075, { b: 0 }) }); panel(k, [[1.24, 2.03, STERN], [1.24, 2.03, -3.86], [.87, 2.03, STERN]], { out: [0, 1, 0], th: .01 }); k.one(() => { for (const x of [1.42, 1.5]) k.at(x, 2.01, -3.76, () => brick(k, .02, .05, .36)) })
    panel(k, [[1.622, 1.985, STERN - .14], [1.622, 1.41, STERN - .14], [1.622, 1.41, -3.44], [1.622, 1.56, -3.425], [1.622, 1.69, -3.37], [1.622, 1.8, -3.28], [1.622, 1.89, -3.16], [1.622, 1.94, -3.03], [1.622, 1.985, -2.9]], { out: [1, 0, 0], th: .012 }); panel(k, [[1.24, 1.97, -3.44], [1.62, 1.97, -3.44], [1.62, 1.41, -3.44], [1.24, 1.41, -3.44]], { out: [0, 0, 1], th: .01 })
    k.at(1.43, 1.69, -3.5, () => brick(k, .36, .55, .01, { m: 'ink' })); k.one(() => { for (const x of [1.25, 1.43]) k.at(x, 1.69, -3.63, () => brick(k, .01, .56, .2)) }); for (const x of [1.34, 1.52]) for (let i = 0; i < 3; i++) { const q = 1.94 - i * .175; panel(k, [[x - .085, q, -3.53], [x + .085, q - .12, -3.53], [x + .085, q - .12, -3.72], [x - .085, q, -3.72]], { out: [0, 1, -.1], th: .008 }) }
  })
}
/** What is on the decks and the walls. */
function gearA(k) {
  const y = bowY
  // the front: the flap of the driver with two hinges, the ball with its gun on the right
  const n = unit([0, .15, .36]), at = (x, t, h = 0) => [x, lerp(2.25, 1.89, t) + n[1] * h, lerp(2.44, 2.59, t) + n[2] * h]
  put(k, at(.43, .46), n, () => { k.plate(rect(.44, .3, .06), .016, { b: 0 }); k.one(() => { for (const x of [-.13, .13]) k.at(x, .02, .15, () => brick(k, .07, .035, .05)) }); k.at(0, .016, -.02, () => { k.plate(rect(.2, .05, .01), .012, { b: 0 }); k.at(0, .0125, 0, () => k.plate(rect(.15, .022), .001, { b: 0, m: 'ink' })) }) })
  put(k, at(-.37, .46), n, () => { k.lathe([[.155, -.01], [.15, .02], [.125, .05], [.115, .05]], { n: 16, hi: [1] }); k.lathe([[.12, .03], [.095, .08], [0, .12]], { n: 13, soft: true, m: 'frame' }) }); k.at(-.37, 2.085, 2.62, () => k.at(0, 0, 0, () => { k.lathe([[.045, 0], [.045, .05], [.028, .06], [.028, .32], [.02, .34], [.012, .34]], { axis: 'z', n: 11, m: 'frame' }); k.one(() => { for (let i = 0; i < 4; i++) for (const a of [0, 1.57, 3.14, -1.57]) k.at(0, 0, .1 + i * .055, () => k.at(0, .0285, 0, () => brick(k, .014, .003, .028, { m: 'ink' })), [0, 0, a + (i % 2) * .78]) }) }, [.05, -.12, 0]))
  // the two lids of the cab with their domes, the joint and the handles
  for (const [x, z, dx, dz] of [[-.39, 1.935, .02, .03], [.42, 2.05, 0, .12]]) put(k, [x, roofA(z) + .002, z], [0, 1, .1368], () => { k.plate(rect(.42, .57, .06), .014, { b: 0 }); k.at(dx, .014, dz, () => { k.lathe([[.105, 0], [.105, .012], [.095, .016]], { n: 18 }); k.lathe([[.085, .012], [.072, .05], [0, .078]], { n: 14, soft: true }); k.at(0, .068, .0, () => brick(k, .028, .02, .11, { m: 'ink' })) }); k.one(() => { for (const q of [-.17, .17]) k.at(Math.sign(x) * .215, .016, q, () => brick(k, .04, .03, .07)) }); kit(k, [0, .014, -.2], [0, 1, 0], () => A.handle(k, .2, .07)) })
  seam(k, [-.68, 2.381, 1.49], [.68, 2.381, 1.49], [0, 1, .05], .01, 'frame'); rivets(k, [-.62, 2.38, 1.44], [.62, 2.38, 1.44], 9, [0, 1, 0], .009); rivets(k, [-1.1, y(2.64), 2.64], [1.1, y(2.64), 2.64], 12, [0, 1, .13], .009); seam(k, [-1.17, y(3.03) + .002, 3.03], [1.17, y(3.03) + .002, 3.03], [0, 1, .13], .009, 'frame')
  k.at(-.03, y(3.08), 3.08, () => k.tube([[.13, 0, 0], [.11, .07, 0], [.05, .095, 0], [-.05, .095, 0], [-.11, .07, 0], [-.13, 0, 0]], .012, { n: 5, step: 1 }))
  k.mirror(s => {
    k.at(.88, y(2.68), 2.68, () => hoodLamp(k)); { const t = unit([.47, .88, .12]); kit(k, [.78, 2.265, 2.0], t, () => A.handle(k, .3, .12), [0, 0, 1]) }
    // the long lid in the slope, its hinges above, its handle
    put(k, onSlope(.52, .975, .001), SLOPED, () => { k.plate(rect(.97, .44, .07), .012, { b: 0 }); k.one(() => { for (const q of [-.36, .36]) k.at(q, .016, .215, () => brick(k, .08, .03, .05)) }); kit(k, [.06, .012, .0], [0, 1, 0], () => A.handle(k, .36, .12), [.5, 0, 1]) }, [0, 1, 0])
    // the upright rib, the pyramid with the lifting eye
    panel(k, [onSlope(.02, -.55, .05), onSlope(.98, -.55, .05), onSlope(1, -.55), onSlope(0, -.55)], { out: [0, 0, 1], th: .016 })
    const top = [1.165, 2.47, -1.53], F = [1.172, 2.04, -1.27], B = [1.172, 2.04, -1.82], I = [.8, 2.07, -1.67], J = [.86, 2.25, -1.3]; panel(k, [[1.172, 2.46, -1.5], F, B, [1.172, 2.46, -1.57]], { out: [1, 0, 0], th: .012 }); panel(k, [top, B, I], { out: [0, .5, -1], th: .012 }); panel(k, [top, I, J, F], { out: [-.3, .5, 1], th: .012 })
    k.at(1.15, 2.5, -1.535, () => { k.lathe([[.026, -.045], [.055, -.045], [.055, .045], [.026, .045], [.026, -.045]], { axis: 'x', n: 12, hi: [2] }); k.lathe([[0, .0], [.027, .0]].reverse(), { axis: 'x', n: 8, m: 'ink' }) })
    // the lid of the tank, the cleats, a clip
    k.at(.95, 2.078, -2.45, () => { k.lathe([[.17, -.01], [.165, .012], [0, .012]], { n: 18 }); k.at(0, .02, 0, () => brick(k, .03, .018, .27)) }); k.at(1.1, 2.075, -3.47, () => { k.one(() => { for (const q of [-.06, .06]) k.at(q, 0, 0, () => k.lathe([[.016, 0], [.014, .075]], { n: 7 })) }); k.at(-.15, .085, 0, () => k.lathe([[0, 0], [.015, 0], [.018, .1], [.018, .2], [.015, .3], [0, .3]], { axis: 'x', n: 8 })) })
    put(k, [.55, 1.81, STERN], [0, 0, -1], () => { k.lathe([[.055, 0], [.05, .06], [.036, .06], [.034, .02]], { n: 14, hi: [1] }); k.lathe([[.036, .03], [0, .031]], { n: 12, m: 'ink' }) }); put(k, [.95, 1.9, STERN], [0, 0, -1], () => { k.lathe([[.05, 0], [.05, .025], [.04, .03]], { n: 14 }); k.lathe([[.04, .029], [0, .036]], { n: 12, m: 'glass' }) })
    k.one(() => { for (const [x, q] of [[.74, 1.93], [.78, 1.33], [1.1, 1.42]]) put(k, [x, q, STERN], [0, 0, -1], () => k.at(0, .018, 0, () => brick(k, .018, .036, .09))) })
  })
  k.at(-1.05, y(2.45), 2.45, () => mastCup(k, 1.7))
  // the engine: a screwed plate, four long hoods over its air slots that open at the stern
  k.at(0, 2.075, -2.15, () => { k.plate(rect(1.42, .8), .014, { b: .003 }); k.one(() => { for (const z of [-.36, .36]) for (let i = 0; i < 7; i++) k.at((i - 3) * .225, .014, z, () => k.lathe([[.009, 0], [0, .007]], { n: 5 })); for (const x of [-.67, .67]) for (const z of [-.12, .12]) k.at(x, .014, z, () => k.lathe([[.009, 0], [0, .007]], { n: 5 })) }); for (const s of [1, -1]) kit(k, [s * .45, .014, .1], [0, 1, 0], () => A.handle(k, .22, .07)) }); k.at(0, 2.075, -3.05, () => k.plate(rect(1.6, .88), .008, { b: 0 }))
  for (const x of [.63, .215, -.205, -.635]) k.at(x, 2.083, -3.03, () => { A.prism(k, [[-.43, 0], [-.43, .065], [.34, .05], [.41, .0]], { w: .21, b: 0 }); k.at(0, .03, -.431, () => brick(k, .18, .04, .004, { m: 'ink' })); for (const s of [1, -1]) k.at(s * .106, .024, -.05, () => brick(k, .003, .03, .68, { m: 'ink' })) })
  // the hitch, and a screwed lid low on the slanting stern
  k.at(0, 1.12, STERN, () => hitch(k)); { const w = unit([0, -.93, -.585]); put(k, [0, .87, -3.137], w, () => { k.plate(rect(.5, .3), .014, { b: .003 }); k.one(() => { for (const x of [-.21, -.07, .07, .21]) for (const z of [-.12, .12]) k.at(x, .014, z, () => k.lathe([[.01, 0], [0, .008]], { n: 5 })) }) }); put(k, [-.62, .87, -3.137], w, () => k.lathe([[.06, 0], [.055, .015], [0, .015]], { n: 12 })) }
}
/** On the turret: studs for the cover, eyes, a round plug in each cheek, the ring at the back with the round shield of this battalion and the .50 in it, packs in the basket. */
function towerA(k) {
  const RING = [-.11, .585, -.62], RW = .385
  k.mirror(() => {
    k.one(() => { for (const z of [.35, .18, .01, -.16, -.33, -.5, -.67, -.84, -1.0]) m8Wall(k, 1, z, .535, () => A.brick(k, .08, .05, .05, { foot: true })) }); m8Wall(k, 1, .4, .43, () => k.at(0, 0, 0, () => A.liftEye(k, .1), [0, PI / 2, 0])); m8Wall(k, 1, -.95, .46, () => k.at(0, 0, 0, () => A.liftEye(k, .09), [0, PI / 2, 0]))
    A.on(k, [.605 * M, .33 * M, .735 * M], [.93, .22, .28], () => k.lathe([[.115, -.03], [.115, .015], [.1, .025], [0, .025]], { n: 15, hi: [1] }))
  })
  real(k, () => {
    // the basket behind, with two packs and a rolled tent
    k.at(0, .3, -1.18, () => { k.one(() => { for (const [a, b] of [[-.08, .2], [.1, .2]]) { beam(k, [-.42, a, -b + .08], [.42, a, -b + .08], .016, .03, { b: 0 }); for (const s of [1, -1]) beam(k, [s * .42, a, -b + .08], [s * .42, a, .1], .016, .03, { b: 0 }) } for (const x of [-.28, 0, .28]) k.at(x, .01, -.122, () => brick(k, .03, .22, .012)) }); k.at(0, -.1, -.01, () => brick(k, .84, .012, .22)) })
    k.at(.16, .3, -1.18, () => k.lathe([[0, -.3], [.1, -.29], [.115, -.1], [.11, .12], [.1, .29], [0, .3]], { axis: 'x', n: 11, m: 'trim', soft: true })); k.at(-.26, .32, -1.17, () => { box(k, .26, .24, .17, { m: 'trim', b: .04 }); k.one(() => { for (const x of [-.07, .07]) k.at(x, 0, -.004, () => brick(k, .025, .25, .175, { m: 'frame' })) }) })
    // the round shield on the ring
    k.at(RING[0], RING[1] + .03, RING[2], () => { k.lathe([[RW - .012, .0], [RW, .0], [RW, .25], [RW - .012, .25]], { n: 28, hi: [1] }); k.lathe([[RW - .012, .25], [RW - .012, .0]], { n: 28, m: 'frame' }); k.at(0, .22, .24, () => { k.at(0, -.13, 0, () => brick(k, .12, .22, .1, { m: 'frame' })); k.at(0, 0, 0, () => { for (const s of [1, -1]) k.at(s * .052, .03, -.02, () => brick(k, .012, .16, .2, { m: 'frame' })); k.at(0, .1, 0, () => browning50(k), [-.1, 0, 0]) }) }) })
  })
}

// LVT(A)-4 "D35" of Company D, 2nd Armored Amphibian Battalion, as it was lifted aboard a transport off Iwo Jima in March 1945: the swimming hull with a closed low house and no ramp, nine gussets on each mudguard, four long hoods over the engine behind, on the roof the open turret of the M8 with its stubby 75 mm howitzer and a round shield about the ring of the .50; green with brown waves below and sand above.
models['us-lvt-a4'] = { family: 'us-lvt', real: true, paint: IWO, build(rig) {
  gear2(rig)
  rig.add('body', null, k => dye(k, [SAND, EARTH], () => real(k, () => {
    const id = pontoons2(k, { road: [LAST4, ...ROAD4], fixed: null, side: [[2.78, 1.473], [2.765, .93], [1.58, .43], [-1.42, .44], [-2.845, 1.175], [-2.634, 1.473]], pocket: [.64, -1.1], wide: .28, edge: z => (z < -1.42 ? .44 - (z + 1.42) * .584 : .44) })
    bow2(k, { z0: .5, deck: false }); const h = hullA(k); guardsA(k); gearA(k)
    for (const s of [1, -1]) put(k, [onSlope(.56, 0, .004)[0] * s, onSlope(.56, 0, .004)[1], .0], [SLOPED[0] * s, SLOPED[1], 0], () => words(k, 'D35', .22, { on: h[s > 0 ? 'left' : 'right'], wide: .62, w: .038 }), [0, 1, 0])
    put(k, [-.1, 1.84, STERN - .003], [0, 0, -1], () => words(k, 'D35', .23, { on: h.stern, wide: .6, w: .04 })); put(k, [-SIDE - .002, 1.32, 2.52], [-1, 0, 0], () => words(k, 'CORPS', .1, { on: id[1], wide: .66, w: .019 }))
  })))
  const tur = rig.node(null, [0, 2.47 * M, -.5 * M]), g = rig.node(tur, [0, .31 * M, .74 * M])
  rig.add('turret', tur, k => dye(k, [TOWER], () => { k.lathe([[.72 * M, -.1 * M], [.72 * M, .0]], { n: 28, m: 'frame' }); m8Turret(k); m8Inside(k); towerA(k) }))
  rig.main = rig.add('main', g, k => { let gun; dye(k, [{ m: 'panel', grain: .3, f: (x, y) => .22 - Math.sin(x * 2.1 + 1) * .3 - y * .4 }], () => { gun = howitzer75(k, { star: 0 }) }); return gun })
  return { tur }
} }
