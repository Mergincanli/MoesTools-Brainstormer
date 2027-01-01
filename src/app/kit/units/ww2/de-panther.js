// The Panther family, from plans and museum pieces: Panther A and G, command Panther, Jagdpanther. z = 0 is the middle of the road wheels.
import { SLOTS, rect } from '../../shape.js'
import { cross, lerp, mean, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { painted } from './rolling.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, as sprayed from 1943 on. */
const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }

/**
 * The anti-magnetic paste of a Panther: cut into squares, not in ridges. It lies on a flat wall with corners A (low, front), B (low, back), C (high, back), D (high, front); size: of a square.
 * The grooves take the paint they lie on. Draw it in one k.one() with its wall, or each groove gets an outline.
 */
export function squares(k, [A, B, C, D], { size = .46, w = .04, lift = .012 } = {}) {
  const P = (u, v) => [0, 1, 2].map(i => lerp(lerp(A[i], B[i], u), lerp(D[i], C[i], u), v)), len = (a, b) => Math.hypot(...sub(a, b)), c = mean([A, B, C, D]); let n = unit(cross(sub(C, A), sub(D, B))); if (n[0] * c[0] + n[2] * c[2] < 0) n = n.map(x => -x)
  const l = (len(A, B) + len(C, D)) / 2, h = len(P(.5, 0), P(.5, 1)), up = (p, d) => p.map((x, i) => x + n[i] * lift + d[i])
  // grooves that look down a little: dark on every side
  const N = unit([n[0], n[1] - .8, n[2]]), line = (a, b) => { const d = unit(sub(b, a)), s = cross(n, d).map(x => x * w / 2), q = [up(a, s.map(x => -x)), up(b, s.map(x => -x)), up(b, s), up(a, s)]; k.quad(...q, N, n) }
  begin(k); const nu = Math.max(1, Math.round(l / size)), nv = Math.max(1, Math.round(h / size))
  for (let i = 1; i < nu; i++) line(P(i / nu, .03), P(i / nu, .96)); for (let j = 1; j < nv; j++) line(P(.01, j / nv), P(.99, j / nv))
}
const begin = k => A.begin(k, 'main')

// ---------------------------------------------------------------- what every Panther hull shares
/** The roof of the hull, and where the side plates end over the tracks. */
export const ROOF = 3.25, EAVE = 2.52
/** How far the leaning side plate is from the middle at height y. */
export const side = y => 2.2 + (ROOF - y) * .795
/** The back plate leans in by 30 degrees: where it is at height y, and the way up along it. */
const tail = y => -5.95 + (ROOF - y) * .577, UP = [0, .866, -.5]
const SIDE = [.783, .622, 0], REAR = [0, -.5, -.866], back = (k, x, y, fn, up) => A.on(k, [x, y, tail(y)], REAR, fn, up), GLACIS = [0, .823, .566], front = (k, x, y, fn, up) => A.on(k, [x, y, 3.5 + (ROOF - y) * 1.4625], GLACIS, fn, up)
/** A point on the leaning back plate, d before it. */
const W = (x, y, d = 0) => [x, y - .5 * d, tail(y) - .866 * d]
/** Where the leaning front plate is at height y. */
const noseZ = y => 3.5 + (ROOF - y) * 1.4625
/** The tub between the tracks with its pointed nose, and the bent flaps over the sprockets. */
export function tub(k, { paste = true } = {}) {
  k.one(() => { A.prism(k, [[4.42, .95], [5.65, 1.78], [4.4, 2.63], [3.4, 2.63], [3.4, .95]], { w: 3.14 }); if (paste) squares(k, [[-1.55, 1.84, noseZ(1.84)], [1.55, 1.84, noseZ(1.84)], [1.55, 2.5, noseZ(2.5)], [-1.55, 2.5, noseZ(2.5)]], { lift: .03 }) })
  A.prism(k, [[3.5, 2.3], [3.5, .95], [-4.6, .95], [-5.38, 2.3]], { m: 'frame', w: 3.13, b: 0 }); k.one(() => { A.prism(k, [[tail(2.56), 2.56], [tail(.94), .94], [-4.3, .94], [-5.2, 2.56]], { w: 3.14, b: 0 }); if (paste) squares(k, [W(1.52, 1.2), W(-1.52, 1.2), W(-1.52, 2.5), W(1.52, 2.5)], { lift: .02 }) })
  k.mirror(() => {
    k.at(2.2, 0, 0, () => A.prism(k, [[4.3, 2.6], [4.72, 2.53], [5.18, 2.36], [5.52, 2.08], [5.72, 1.74], [5.74, 1.52], [5.68, 1.52], [5.64, 1.73], [5.44, 2.03], [5.12, 2.29], [4.68, 2.46], [4.3, 2.5]], { w: 1.18, b: 0 }))
    // towing eyes with their shackles
    k.at(1.5, 0, 0, () => A.prism(k, [[5.1, 2.02], [5.62, 1.86], [5.86, 1.62], [5.66, 1.34], [4.9, 1.2]], { w: .13, b: .025 })); A.on(k, [1.5, 1.6, 5.78], [0, -.3, .95], () => A.shackle(k, { w: .28, l: .46 }))
    k.at(1.44, 0, 0, () => A.prism(k, [[-4.9, 1.74], [-5.4, 1.62], [-5.4, 1.3], [-4.64, 1.1]], { w: .13, b: .025 }))
  })
}
/** The thin plates that hang before the upper track, five on each side, each 1.1 m long: the first one reaches over the drive wheel. from, to: where they start and end; low: their lower edge; shelf: how wide the strip is that they hang from. */
export function skirts(k, { from = 4.44, to = -5.0, low = 1.62, top = 2.5, n = 5, shelf = .14 } = {}) {
  k.mirror(() => { k.at(2.89 - shelf / 2, top - .02, (from + to) / 2, () => A.brick(k, shelf, .05, from - to)); const l = (from - to) / n
    for (let i = 0; i < n; i++) { const a = from - i * l - .02, b = a - l + .04; k.at(2.89, 0, 0, () => A.prism(k, [[a, top], [a, low], [b, low], [b, top]], { w: .05, b: .012 })); k.one(() => { k.at(2.93, top - .1, a + (b - a) * .5, () => A.brick(k, .05, .16, .1)) }) } })
}
/** The engine deck, z = its front edge: two round gratings over the fans, two pairs of flat ones, the hatch in the middle and the filler caps. */
export function engineDeck(k, { z = -3.02, y = ROOF, small = true } = {}) {
  k.at(0, y, z, () => {
    k.mirror(() => { if (small) k.at(1.42, 0, -.2, () => A.louvre(k, 1.2, .42, { n: 2, cross: 3, kind: 'cast' })); k.at(1.42, 0, -1.04, () => A.fanGrille(k, .52, { spokes: 10, rings: 1 })); k.at(1.42, 0, -2.2, () => A.louvre(k, 1.24, .84, { kind: 'cast', n: 3, cross: 3 })) })
    k.at(0, 0, -.86, () => { k.plate(rect(1.36, 1.6, .1), .05, { b: .02 }); k.mirror(() => k.at(.31, .05, -.12, () => { A.mushroom(k, .25, .13); k.at(0, .13, 0, () => A.handle(k, .16)) })); k.at(0, .05, -.6, () => A.handle(k, .3)) })
    k.at(-.02, 0, -2.0, () => A.roundHatch(k, .26, { grip: false, hinge: null })); for (const x of [.42, -.42]) k.at(x, 0, -2.44, () => A.roundHatch(k, .17, { grip: false, hinge: null }))
  })
}
/** The leaning back plate: two exhausts out of cast covers, a kit box at each corner, the round engine hatch, the jack. cool: two more pipes for cooling air beside the left exhaust (1944). */
export function stern(k, { cool = true, boxes = true, paste = true } = {}) {
  k.mirror(s => {
    // the box follows the slant of the hull side; its lid is on top
    if (boxes) { const P = q => [[-.6 + q, .57 - q], [.46 - q * .7, .57 - q], [.92 - q, -.14], [.92 - q, -.57 + q], [-.6 + q, -.57 + q]]
      k.one(() => { back(k, 1.6, 2.7, () => k.loft([{ y: 0, p: P(0) }, { y: .36, p: P(0) }, { y: .42, p: P(.05) }])); if (paste) squares(k, [W(2.45, 2.28, .42), W(1.05, 2.28, .42), W(1.05, 3.1, .42), W(1.98, 3.1, .42)], { size: .4 }) })
      back(k, 1.6, 2.7, () => { k.one(() => { k.at(-.08, .2, .58, () => A.brick(k, 1.0, .42, .04)); for (const x of [-.4, .26]) k.at(x, .42, .46, () => A.brick(k, .07, .04, .16, { m: 'frame' })) }) })
    }
    // the exhaust: a pot on the plate and its pipe
    A.on(k, W(.56, 2.14, .2), UP, () => k.lathe([[0, -.47], [.12, -.45], [.2, -.32], [.22, -.1], [.22, .16], [.17, .34], [.12, .42], [.12, .5]], { n: 12, hi: [5] }), REAR); back(k, .56, 2.0, () => A.brick(k, .3, .3, .5))
    k.tube([W(.56, 2.5, .2), W(.56, 2.85, .2), W(.56, 3.14, .22), [.56, 3.26, -6.24], [.56, 3.32, -6.5]], .1, { n: 8, m: 'frame', step: 1 })
    if (cool && s > 0) for (const x of [.27, .86]) k.tube([W(x, 2.05, .02), W(x, 2.3, .14), W(x, 2.85, .2), W(x, 3.16, .22), [x, 3.28, -6.24], [x, 3.34, -6.48]], .075, { n: 7, step: 1 })
  })
  hatches(k, { y: 1.64 }); back(k, 0, 2.66, () => A.tool(k, 'jack', .8)); back(k, 1.28, 1.34, () => { k.box(.18, .1, .12, { foot: true, b: .02 }); k.at(0, .11, 0, () => A.brick(k, .12, .02, .06, { m: 'ink' })) })
}
/** An oval lid with a bolt at one end and a latch at the other, w from its middle to its end. */
const oval = (k, w) => { k.plate(A.oblong(w * 2, w * 1.3, w * .62, 3), .06, { b: .025 }); k.at(-w * .78, .05, 0, () => k.lathe([[.045, 0], [0, .04]], { n: 6 })); k.at(w * .86, .06, .02, () => A.brick(k, w * .5, .08, w * .34)) }
/** Eight bolts in a ring on a plate that looks along +Y. */
const studs8 = (k, R, y) => k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.cos(a) * R, y, Math.sin(a) * R, () => k.lathe([[.04, 0], [0, .035]], { n: 5 })) } })
/** The round hatch of the engine in the back plate with an oval lid and two knobs on it, and the lids beside it: two alike on the right; on the left a large one and a narrow one that stands upright. */
function hatches(k, { y = 1.6 } = {}) {
  back(k, 0, y, () => { k.lathe([[.43, 0], [.43, .06], [.37, .1], [0, .11]], { n: 16, hi: [1] }); studs8(k, .36, .09); k.at(-.05, .1, -.12, () => oval(k, .16)); k.one(() => { for (const x of [-.27, .25]) k.at(x, .1, -.08, () => k.lathe([[.04, 0], [.04, .08], [0, .09]], { n: 6 })) }) })
  for (const x of [-.69, -1.16, 1.13]) back(k, x, y - .1, () => oval(k, .22)); back(k, .74, y - .05, () => k.at(0, 0, 0, () => oval(k, .14), [0, PI / 2, 0]))
}
/** Spare links on a leaning side, two above each other on hooks from a rail: cols = the z of each pair, a z twice as [z] for a single one. flank: puts a part on that side. */
const spares = (k, flank, cols, y = 2.88) => { const link = A.castLink({ guides: 2, pockets: 2, teeth: 0 }); for (const c of cols) { const one = Array.isArray(c), z = one ? c[0] : c
  flank(k, y, z, () => { k.at(one ? .14 : 0, 0, 0, () => A.spareTrack(k, one ? 1 : 2, link, 1.1, .27, { bar: false })); for (const d of [-.3, .3]) k.at(-.3, .1, d, () => A.brick(k, .14, .16, .06)) }) } }
/** Tools, the tube for the cleaning rods (masts: three thin mast tubes under it, on command tanks), spare links and the towing cables along the leaning sides. From the front: the cross, shovel and axe, the tube beside the turret, the links behind it; on the right cutter and crank, the wooden block, the hammer, the links. at(y): how far the plate is from the middle, n: the way it looks; sign: [y, z] of the cross. */
export function flankGear(k, { army, masts = false, sign = [2.86, 3.68], cables = true, at = side, n = SIDE, left = [-2.35, -3.5, -4.65], right = [-2.75, -3.9, -5.05] } = {}) {
  // puts fn on the side plate, +Z along the hull to the front
  const flank = (k, y, z, fn) => A.on(k, [at(y), y, z], n, fn, [0, 0, 1]), mirrored = fn => k.at(0, 0, 0, fn, [0, 0, 0], [-1, 1, 1])
  if (cables) k.mirror(() => A.cable(k, [[2.08, ROOF + .06, 1.9], [2.12, ROOF + .06, .2], [2.08, ROOF + .06, -2.0], [2.12, ROOF + .06, -4.2], [2.08, ROOF + .06, -5.4]], { step: 1 }))
  spares(k, flank, left); mirrored(() => spares(k, flank, right))
  if (masts) flank(k, 2.72, .1, () => { for (const [x, l] of [[.09, 2.9], [0, 3.0], [-.09, 2.9]]) k.at(x, .07, -l / 2, () => k.lathe([[0, 0], [.036, 0], [.036, l], [0, l]], { axis: 'z', n: 6 })); k.one(() => { for (const q of [-1.1, 0, 1.1]) k.at(0, .07, q, () => A.brick(k, .32, .13, .08)) }) })
  flank(k, 2.97, .05, () => { k.at(0, .15, -1.8, () => { k.lathe([[0, 0], [.15, 0], [.15, .16], [.125, .16], [.125, 3.44], [.15, 3.44], [.15, 3.6], [0, 3.6]], { axis: 'z', n: 9, hi: [2, 4] }) }); k.one(() => { for (const q of [-.9, 0, .9]) k.at(0, .1, q, () => A.brick(k, .3, .16, .08)) }) })
  flank(k, 2.72, 2.62, () => A.tool(k, 'shovel', .8)); flank(k, 2.95, 2.5, () => A.tool(k, 'axe', .78)); if (!masts) flank(k, 2.66, .1, () => A.tool(k, 'bar', .7))
  mirrored(() => { flank(k, 2.98, 2.75, () => A.tool(k, 'cutter')); flank(k, 2.72, 2.7, () => A.tool(k, 'crank', .7)); flank(k, 2.88, 1.25, () => A.tool(k, 'block', .85)); flank(k, 2.96, -.75, () => A.tool(k, 'sledge')); flank(k, 2.72, -.6, () => A.tool(k, 'bar', .6)) })
  k.mirror(() => A.on(k, [at(sign[0]) + .01, ...sign], n, () => A.wrapMark(k, army, .3)))
}

// ---------------------------------------------------------------- Panther A
/** The hull of the Panther D and A: the side plates stop level over the tracks and drop to a corner near the back. */
function hullA(k) {
  tub(k)
  k.one(() => { const e = side(EAVE), r = side(ROOF), z = 3.5 + (ROOF - EAVE) * 1.4625
    A.prism(k, [[3.5, ROOF, r], [z, EAVE, e], [tail(EAVE), EAVE, e], [-5.95, ROOF, r]], { b: .06 })
    k.mirror(() => squares(k, [[e, EAVE, z], [e, EAVE, tail(EAVE)], [r, ROOF, -5.95], [r, ROOF, 3.5]])); squares(k, [[-e, EAVE, z], [e, EAVE, z], [r, ROOF, 3.5], [-r, ROOF, 3.5]]) })
  k.mirror(() => k.at(2.2, 0, 0, () => A.prism(k, [[-3.0, 2.56], [-3.7, 2.18], [tail(2.18), 2.18], [tail(2.56), 2.56]], { w: 1.16, b: .02 })))
}
function deckA(k, { army, command = false }) {
  // the visor of the driver on the left, the ball of the machine gun on the right, one lamp
  front(k, .86, 2.82, () => { k.plate(rect(.86, .56, .06), .1, { b: .035 }); k.at(0, .11, -.04, () => k.box(.62, .1, .3, { b: .03 })); k.at(-.4, .1, .31, () => k.rod(.05, .8, { axis: 'x', m: 'main', n: 7 })) })
  front(k, -.92, 2.86, () => A.ballMount(k, { r: .36, hood: true, lean: .97 })); k.at(1.93, 2.86, 4.08, () => A.lamp(k, .17, { foot: .16 }))
  // the lids over the two men in front, their periscopes
  k.mirror(() => { k.at(1.16, ROOF, 2.3, () => { k.plate(A.oblong(1.1, .86, .26), .1, { b: .035 }); k.at(.1, .1, -.1, () => A.handle(k)); k.at(-.42, .1, -.1, () => k.lathe([[.13, 0], [.11, .08], [0, .1]], { n: 10 })) }); k.at(.94, ROOF, 3.06, () => A.periscope(k, { s: .95 })); k.at(1.7, ROOF, 2.95, () => A.periscope(k, { s: .9 }), [0, .5, 0]) })
  engineDeck(k); stern(k); flankGear(k, { army, masts: command, left: command ? [-2.2, -3.35, [-4.6]] : undefined }); if (!command) return k.at(1.97, ROOF, -3.5, () => A.aerial(k, 1.9))
  // command tank: only the stub of the common aerial at its place; the star aerial in its armoured pot at the middle of the back edge
  k.at(1.97, ROOF, -3.5, () => { k.lathe([[.13, 0], [.13, .08], [.08, .1], [.08, .26], [.04, .28], [.03, .56], [0, .56]], { n: 9, m: 'frame', hi: [1] }) }); k.at(0, ROOF, -5.74, () => starAerial(k))
}
/** The turret of D and A: seen from above narrow in front, wide in the middle; all plates lean in. */
const LOW = [[0, 1.78], [1.5, 1.78], [1.84, 1.05], [2.02, .1], [1.98, -.7], [1.72, -1.5], [1.3, -2.22], [0, -2.22]], TOP = [[0, 1.62], [1.2, 1.62], [1.33, 1.0], [1.4, .1], [1.36, -.6], [1.14, -1.1], [.84, -1.5], [0, -1.5]]
const roof = (x, z) => 1.4 - Math.max(0, z - .45) * .16, wall = i => [[LOW[i][0], .06, LOW[i][1]], [LOW[i + 1][0], .06, LOW[i + 1][1]], [TOP[i + 1][0], roof(...TOP[i + 1]), TOP[i + 1][1]], [TOP[i][0], roof(...TOP[i]), TOP[i][1]]]
export function turret(k, { paste = true } = {}) { k.lathe([[1.62, -.03], [1.62, .08]], { n: 16, m: 'frame' }); k.one(() => { A.shell(k, [A.slice(LOW, .06), A.slice(TOP, roof)], { b: .06 }); if (paste) { k.mirror(() => { for (const i of [1, 2, 3, 4, 5]) squares(k, wall(i)) }); const [a, , , d] = wall(6), m = p => [-p[0], p[1], p[2]]; squares(k, [a, m(a), m(d), d]) } }) }
/** What sits on the turret. grip: the handle on its back hatch. Gives the id of that hatch, for a number painted on it. */
export function turretGear(k, { mg = false, grip = true } = {}) {
  k.at(.6, 1.39, -.58, () => A.castCupola(k, { r: .7, h: .4, mg })); k.at(-.52, 1.34, .82, () => A.periscope(k, { s: 1.1, turning: false })); k.at(-.5, 1.4, -.1, () => A.mushroom(k, .26, .13)); k.at(-.62, 1.4, -.86, () => A.roundHatch(k, .19, { grip: false, hinge: null }))
  k.mirror(() => { k.at(1.02, 1.28, 1.3, () => A.handle(k, .2, .17), [0, PI / 2, 0]); k.at(.74, 1.38, -1.36, () => A.handle(k, .2, .17), [0, .5, 0]) })
  // the round hatch in the back plate
  let id; const n = [0, .457, -.889]; A.on(k, [-.22, .74, -1.87], n, () => { k.lathe([[.56, 0], [.56, .07], [.5, .11], [0, .13]], { n: 18, hi: [1] }); id = k.piece; if (grip) k.at(0, .12, 0, () => A.handle(k, .3)); k.at(.58, .05, 0, () => A.brick(k, .16, .1, .3)) }); A.on(k, [-.22, 1.27, -1.6], n, () => A.handle(k, .3)); return id
}
/** The long 75 mm L/70 from its trunnions on, with the round roll of a shield. */
export function gun70(k, { chin = false, paste = true } = {}) {
  let tip; k.one(() => { A.rollMantlet(k, { w: 2.34, r: .54, chin }); if (!paste) return; const R = [[.28, -.46], [.46, -.26], [.53, 0], [.46, .26], [.28, .46]]; for (let i = 0; i < 4; i++) { const [[a, b], [c, d]] = [R[i], R[i + 1]]; squares(k, [[-1.12, b, a], [1.12, b, a], [1.12, d, c], [-1.12, d, c]], { size: .4 }) } })
  k.moving('recoil', [0, 0, 1], () => { A.barrel(k, [[.8, .2], [1.9, .195], [1.94, .165], [4.1, .15], [4.14, .14], [6.8, .118]], { open: false }); tip = A.brake(k, 6.75, .118, { R: .2, l: .74 }) })
  return { mouth: [[0, 0, tip]] }
}
// Panther A: a wedge of a hull with a visor in its front plate and leaning sides, large dished wheels under thin side plates, a tall narrow turret with a round roll of a gun shield, a low cast cupola at its left edge, and a very long thin gun.
models['de-panther-a'] = { family: 'de-panther', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.bands({ width: 1.35, gap: 2.9, slant: .5, wave: .9, seed: 4 }), A.bands({ width: 1.05, gap: 3.2, slant: .5, wave: .9, seed: 4, m: 'trim', at: 2.1 })]
  A.pantherGear(rig, { rim: 24 })
  rig.add('body', null, k => { A.coat(k, { camo }, () => { hullA(k); skirts(k); deckA(k, o) }) })
  const tur = rig.node(null, [0, ROOF, -.75]), g = rig.node(tur, [0, .7, 1.7]), off = [1, 0, 4]
  rig.add('turret', tur, k => { A.coat(k, { camo, off }, () => { turret(k); turretGear(k) }) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [0, 2, 1] }, () => { r = gun70(k) }); return r })
  return { tur }
} }

// ---------------------------------------------------------------- command Panther
/** The star aerial D of a command tank (radio Fu 8): a thick rod out of an armoured pot, six thin arms that open upwards at its top. y = 0 is the deck. sunk: the pot is let into the roof (Tiger). */
export function starAerial(k, { sunk = false, h = 2.24, arm = .95 } = {}) {
  if (sunk) { k.lathe([[.21, 0], [.21, .035], [.17, .05]], { n: 14, hi: [1] }); k.lathe([[.165, .03], [.1, .03], [.09, .16], [0, .18]], { n: 12, m: 'accent' }) } else { k.lathe([[.22, 0], [.22, .04], [.18, .06], [.18, .4], [.145, .4], [.145, .3]], { n: 14, hi: [1, 3] }); k.lathe([[.145, .32], [0, .32]], { n: 10, m: 'ink' }) }
  k.lathe([[.07, .1], [.07, .5], [.042, .56], [.036, h - .1], [.055, h - .08], [.055, h], [0, h + .02]], { n: 7, m: 'frame', hi: [1] })
  k.one(() => { for (let i = 0; i < 6; i++) { const a = (i + .3) / 6 * PI * 2, s = Math.sin(a) * arm * .64, c = Math.cos(a) * arm * .64; k.tube([[0, h - .03, 0], [s, h - .03 + arm * .77, c]], .02, { n: 4, m: 'frame', step: 1 }) } })
}
/** Lines of the figures on a grid of 2 by 4, from the lower left corner: two figures each, or with a comma for points in between. I has its two serifs. */
const LINES = { I: '10-14 00-20 04-24', 0: '01-03-14-23-21-10-01', 1: '03-14-10', 2: '04-24-22-02-00-20', 3: '0,3.55-.5,4-1.5,4-2,3.5-2,2.6-1.45,2.1-.8,2.1 1.45,2.1-2,1.6-2,.5-1.5,0-.5,0-0,.45', 4: '14-02-22 24-20', 5: '24-04-02-22-20-00', 7: '04-24-10', U: '04-01-.5,0-1.5,0-21-24' }
/** A tank number in broad figures, h high, on a surface with +Z up: m its colour, edge the thin line around it (null: none). on: the id (k.piece) of the plate below it. */
export function tankNumber(k, text, h = .5, { m = 'trim', edge = 'accent', on } = {}) {
  const u = h / 4, way = k.m.determinant() < 0 ? -1 : 1, step = 3.05 * u, all = [...text], W2 = all.length * step / 2
  painted(k, on, () => k.one(() => { for (const [slot, w, y] of [[edge, h * .27, .03], [m, h * .15, .042]].filter(q => q[0])) { begin(k); k.s = SLOTS.indexOf(slot); all.forEach((c, i) => { const x0 = W2 - i * step - u * .52
    for (const l of (LINES[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => (q.includes(',') ? q.split(',') : [...q]).map(Number)).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([p, z]) => [p, y, z]), [0, 1, 0]) } } }) } }))
}
// Command Panther (Sd.Kfz. 267, Ausf. A, winter of 1943-44): the Panther A with a star aerial in a pot at the back edge of the engine deck and a 2 m rod at the right back corner of the turret roof, no machine gun beside the gun (a plug closes its hole), three mast tubes under the rod tube, staff number II01.
models['de-panther-command'] = { family: 'de-panther', real: true, paint: { ...YELLOW, trim: '#79402e' }, build(rig, u) {
  const o = { army: u.army, command: true }, camo = [A.patches({ size: 1.5, cover: .46, seed: 31 }), A.patches({ size: 1.25, cover: .36, seed: 47, m: 'trim' })]
  A.pantherGear(rig, { rim: 24 })
  rig.add('body', null, k => { A.coat(k, { camo }, () => { hullA(k); skirts(k); deckA(k, o) }) })
  const tur = rig.node(null, [0, ROOF, -.75]), g = rig.node(tur, [0, .7, 1.7]), off = [2, 0, 7]
  rig.add('turret', tur, k => { let on, lid; A.coat(k, { camo, off }, () => { turret(k); on = k.piece; lid = turretGear(k, { grip: false }) }); k.at(-.84, 1.39, -1.16, () => A.aerial(k, 3.4, { r: .026, foot: .22 }))
    // the number: on both sides, and on the back the two strokes on the plate and the figures on the hatch
    A.on(k, [.62, .74, -1.87], [0, .457, -.889], () => tankNumber(k, 'II', .54, { on })); A.on(k, [-.22, .74 + .457 * .1, -1.87 - .889 * .1], [0, .457, -.889], () => tankNumber(k, '01', .54, { on: lid }))
    for (const s of [1, -1]) A.onWall(k, wall(2).map(([x, y, z]) => [x * s, y, z]), .5, .5, () => tankNumber(k, 'II01', .6, { on })) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [2, 1, 9] }, () => { r = gun70(k); k.at(-2.34 * .29, .06, .5, () => k.lathe([[.1, 0], [.1, .035], [.05, .05], [0, .05]], { axis: 'z', n: 12, hi: [1] })) }); return r })
  return { tur }
} }

// ---------------------------------------------------------------- Panther G
/** The hull of the Panther G: each side is one thicker, steeper plate whose lower edge runs straight from the front fender down to the back corner. */
const LOWG = 2.06, sideG = y => 2.2 + (ROOF - y) * .525, SIDEG = unit([1, .525, 0])
export function hullG(k) {
  tub(k, { paste: false })
  A.prism(k, [[3.5, ROOF, sideG(ROOF)], [noseZ(EAVE), EAVE, sideG(EAVE)], [tail(LOWG), LOWG, sideG(LOWG)], [-5.95, ROOF, sideG(ROOF)]], { b: .06 })
  // the side plate ends in a hook above each back corner
  k.mirror(() => k.at(sideG(3.08) + .02, 3.08, 0, () => A.prism(k, [[-5.7, .2], [-6.02, .2], [-6.17, .08], [-6.19, -.16], [-6.11, -.24], [-5.98, -.1], [-5.7, -.12]], { w: .13, b: .025 }), [0, 0, .48]))
}
/** Leaning back plate of the last ones: exhausts in square welded casings under long tubes of sheet metal, the jack upright between them, ribbed boxes that are wide below, three round lids. */
function sternG(k) {
  const LEAN = [0, .9, -.44]
  k.mirror(() => {
    // the ribbed box: its outer side follows the hull side, its lid lies on top
    const P = q => [[-.58 + q, .58 - q], [.24, .58 - q], [1.05 - q, -.42], [1.05 - q, -.76 + q], [-.58 + q, -.76 + q]]
    back(k, 1.6, 2.74, () => { k.loft([{ y: 0, p: P(0) }, { y: .4, p: P(0) }, { y: .46, p: P(.05) }]); k.one(() => { for (const [x, a, b] of [[-.38, -.6, .44], [-.12, -.6, .44], [.14, -.6, .44], [.4, -.6, .14], [.66, -.6, -.12]]) k.at(x, .46, (a + b) / 2, () => A.brick(k, .055, .05, b - a)) }); k.at(-.17, .22, .61, () => A.brick(k, .86, .5, .05)); k.at(-.56, .1, .5, () => A.brick(k, .06, .1, .2, { m: 'frame' })) })
    // exhaust casing, pipe and sleeve
    back(k, .6, 2.02, () => { k.loft([{ y: 0, p: rect(.36, .6) }, { y: .3, p: rect(.33, .5) }, { y: .36, p: rect(.28, .44), hi: true }]); k.box(.5, .04, .72, { foot: true, b: .015 }) })
    A.on(k, W(.6, 2.24, .2), LEAN, () => { k.lathe([[.15, 0], [.15, .1], [.11, .12], [.11, .3]], { n: 11 }); k.lathe([[.22, .22], [.25, .22], [.25, 1.52], [.22, 1.52], [.22, 1.36]], { n: 16, m: 'rubber', hi: [2] }); k.lathe([[.22, 1.38], [0, 1.38]], { n: 14, m: 'ink' }) }, REAR)
  })
  // the jack stands upright, a little to the left
  A.on(k, W(.1, 2.7, .02), REAR, () => A.tool(k, 'jack', 1.15), UP)
  hatches(k); back(k, .64, 1.2, () => { k.box(.5, .05, .08, { foot: true, b: .015 }); k.at(-.18, .05, 0, () => k.lathe([[.055, 0], [.055, .15], [0, .15]], { n: 7 })) })
  back(k, 0, 1.12, () => { k.box(.5, .1, .16, { foot: true, b: .03 }); k.mirror(() => k.at(.16, .1, 0, () => k.lathe([[.06, 0], [.06, .16], [0, .16]], { n: 7 }))) }); back(k, 1.2, 1.24, () => { k.box(.18, .1, .12, { foot: true, b: .02 }); k.at(0, .11, 0, () => A.brick(k, .12, .02, .06, { m: 'ink' })) })
}
/** The engine deck of the G: a plain lid, three round caps behind it, and the drum of the crew's heater on the left fan. */
function deckEngineG(k) {
  k.at(0, ROOF, -3.02, () => {
    k.mirror(s => { k.at(1.42, 0, -.2, () => A.louvre(k, 1.2, .42, { n: 2, cross: 5, kind: 'cast' })); k.at(1.42, 0, -2.3, () => A.louvre(k, 1.24, .66, { kind: 'cast', n: 2, cross: 5 })); if (s < 0) k.at(1.42, 0, -1.12, () => { k.lathe([[.68, 0], [.68, .04], [.6, .13], [.53, .15]], { n: 22, hi: [1] }); k.at(0, .09, 0, () => A.fanGrille(k, .5, { spokes: 12, rings: 2 })) }) })
    k.at(1.42, 0, -1.12, () => { k.lathe([[.66, 0], [.66, .05], [.56, .09], [.55, .34], [.51, .38]], { n: 20, hi: [1, 3] }); k.at(0, .3, 0, () => A.fanGrille(k, .47, { spokes: 12, rings: 1 })); k.at(.52, .04, -.3, () => k.box(.2, .32, .3, { foot: true, b: .03 }), [0, -.5, 0]) })
    k.at(0, 0, -.86, () => { k.plate(A.oblong(1.44, 1.5, .22), .05, { b: .02 }); k.mirror(() => k.at(.5, .05, -.66, () => A.brick(k, .3, .08, .16))); k.at(0, .05, .5, () => A.handle(k, .3)) })
    for (const [x, z, r] of [[.46, -2.2, .31], [-.5, -2.34, .27]]) k.at(x, 0, z, () => { k.lathe([[r, 0], [r, .04], [r * .8, .12]], { n: 16, hi: [1] }); k.at(0, .06, 0, () => A.roundHatch(k, r * .76, { grip: false, hinge: null })) }); k.at(-.12, 0, -2.04, () => A.roundHatch(k, .19, { grip: false, hinge: null })); k.at(0, 0, -2.62, () => A.handle(k, .34))
  })
}
function deckG(k, { army }) {
  // nothing but the ball of the machine gun in the front plate; the lamp on the left fender
  front(k, -.95, 2.84, () => A.ballMount(k, { r: .37, hood: true, lean: .97 })); k.at(2.2, 2.5, 4.74, () => A.lamp(k, .18, { foot: .16 }))
  // over the driver a periscope that turns, in a raised frame; the lids swing out on hinges at their outer side
  k.at(.98, ROOF, 3.12, () => { k.mirror(() => k.at(.32, 0, 0, () => A.prism(k, [[.24, .02], [.2, .2], [-.26, .24], [-.26, .02]], { w: .16, b: .025 }))); k.at(0, .2, -.02, () => A.brick(k, .8, .05, .42)); k.at(0, .02, 0, () => A.periscope(k, { s: 1.1 })) })
  k.at(-1.02, ROOF, 3.08, () => A.periscope(k, { s: 1.0 }), [0, -.4, 0])
  k.mirror(() => {
    k.at(1.18, ROOF, 2.26, () => { k.plate(A.oblong(1.0, 1.02, .3), .05, { b: .02 }); k.at(0, .04, 0, () => k.plate(A.oblong(.86, .88, .26), .09, { b: .035 })); k.at(-.12, .13, 0, () => A.handle(k, .24), [0, PI / 2, 0]); k.at(.46, .02, 0, () => { k.lathe([[0, -.42], [.09, -.42], [.09, .42], [0, .42]], { axis: 'z', n: 9, hi: [1, 2] }); for (const z of [-.24, .24]) k.at(-.14, .1, z, () => A.brick(k, .34, .06, .12)) }) })
    k.at(1.74, ROOF, 3.2, () => A.handle(k, .46, .17))
  })
  // the clamp for the barrel lies folded before the turret
  k.at(.16, ROOF, 3.26, () => { k.box(.44, .1, .2, { foot: true, b: .025 }); k.mirror(() => k.at(.14, .14, -.3, () => A.brick(k, .07, .08, .7))); k.at(0, .15, -.62, () => A.arc(k, [.17, .25], [-.05, .05], [PI / 2, PI * 1.5], { n: 6 }), [-PI / 2, 0, 0]) })
  deckEngineG(k); sternG(k)
  // the sides: rods, tools and spare links, on the right just behind the turret's back corner, on the left behind the tube
  const flank = (y, z, fn) => A.on(k, [sideG(y), y, z], SIDEG, fn, [0, 0, 1]), spare = z => spares(k, (k, ...a) => flank(...a), [z - .58, z + .58], 2.9)
  k.mirror(() => A.cable(k, [[2.06, ROOF + .06, 1.4], [2.1, ROOF + .06, -.6], [2.06, ROOF + .06, -2.4], [2.1, ROOF + .06, -4.2], [2.06, ROOF + .06, -5.6]], { step: 1 }))
  spare(-4.34); flank(2.98, .05, () => { k.at(0, .16, -1.75, () => { k.lathe([[0, 0], [.16, 0], [.16, .16], [.135, .16], [.135, 3.34], [.16, 3.34], [.16, 3.5], [0, 3.5]], { axis: 'z', n: 10, hi: [2, 4] }) }); k.one(() => { for (const q of [-.9, 0, .9]) k.at(0, .1, q, () => A.brick(k, .32, .16, .08)) }) })
  flank(2.72, 2.66, () => A.tool(k, 'shovel', .8)); flank(2.97, 2.56, () => A.tool(k, 'axe', .78)); flank(2.7, .1, () => A.tool(k, 'bar', .7))
  k.at(0, 0, 0, () => { spare(-3.6); flank(3.0, 3.0, () => A.tool(k, 'cutter', .9)); flank(2.98, 1.9, () => A.tool(k, 'sledge', .8)); flank(2.72, 2.6, () => A.tool(k, 'bar', .75)); flank(2.9, -.1, () => A.tool(k, 'block', .8)); flank(2.72, .9, () => A.tool(k, 'crank', .7)) }, [0, 0, 0], [-1, 1, 1])
  k.at(1.97, ROOF, -3.5, () => A.aerial(k, 1.9))
}
// Panther G, last pattern (winter of 1944-45): a clean front plate with only the machine gun ball, steep one-piece sides that reach lower at the back, a gun shield with a chin and a strip of tin over it, long black sleeves on both exhausts, the heater's drum on the engine deck, no paste, stripes with hard edges.
models['de-panther-g'] = { family: 'de-panther', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.bands({ width: 1.15, gap: 1.75, slant: -.75, wave: .55, seed: 9, m: 'trim' }), A.bands({ width: .5, gap: 2.4, slant: -.75, wave: .55, seed: 9, at: 1.42 })]
  A.pantherGear(rig, { rim: 24, late: true })
  rig.add('body', null, k => { A.coat(k, { camo }, () => { hullG(k); skirts(k, { shelf: .3, top: 2.52, low: 1.5, from: 4.35, to: -3.17, n: 4 }); deckG(k, o)
    // the last side plate is lost, as so often: its strip with the hooks shows, and the low back corner of the hull
    k.mirror(() => { k.at(2.74, 2.5, -4.18, () => A.brick(k, .3, .05, 1.8)); k.one(() => { for (const z of [-3.7, -4.6]) k.at(2.88, 2.42, z, () => A.brick(k, .05, .16, .12)) }) })
  }) })
  const tur = rig.node(null, [0, ROOF, -.75]), g = rig.node(tur, [0, .7, 1.7]), off = [0, 3.25, -.75]
  rig.add('turret', tur, k => { A.coat(k, { camo, off }, () => {
    turret(k, { paste: false }); turretGear(k)
    // the strip of tin that keeps dirt out of the gap behind the shield
    k.at(0, 1.265, 1.74, () => A.brick(k, 2.3, .03, .4), [.09, 0, 0]); k.mirror(() => A.on(k, [lerp(1.86, 1.34, .55), .8, .74], unit([1, .43, .06]), () => A.wrapMark(k, o.army, .34)))
  }) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [0, 3.95, .95] }, () => { r = gun70(k, { chin: true, paste: false }) }); return r })
  return { tur }
} }

// ---------------------------------------------------------------- Jagdpanther
/** Its side plate is one plane from the tracks to the roof. */
const TOP2 = 4.36, sideJ = y => 2.78 - (y - 2.15) * .52, SIDEJ = unit([1, .52, 0]), noseJ = y => 3.5 + (ROOF - y) * 1.4625
/** Lets a gun in a fixed superstructure swing no further than it really can: the most, in radians. */
export const swing = (rig, tur, most) => rig.tick.push(o => { tur.rotation.y = Math.max(-most, Math.min(most, o.aim ?? 0)) })
function hullJ(k) {
  tub(k)
  k.one(() => { const P = [[noseJ(TOP2), TOP2], [noseJ(EAVE), EAVE], [tail(2.15), 2.15], [-5.95, ROOF], [-2.66, ROOF], [-1.86, TOP2]], q = i => [sideJ(P[i][1]), P[i][1], P[i][0]], m = p => [-p[0], p[1], p[2]]
    A.prism(k, P.map(([z, y]) => [z, y, sideJ(y)]), { b: .06 })
    k.mirror(() => { const e = [sideJ(ROOF), ROOF, 3.5]; squares(k, [q(1), q(2), q(3), e]); squares(k, [e, q(4), q(5), q(0)]) }); squares(k, [m(q(1)), q(1), q(0), m(q(0))]); squares(k, [q(4), m(q(4)), m(q(5)), q(5)]) })
}
function deckJ(k, { army }) {
  // the ball of the machine gun on the right, the slit of the driver's periscope on the left, one lamp on the left flap
  front(k, -1.4, 3.38, () => A.ballMount(k, { r: .36, hood: true, lean: .97 })); front(k, 1.12, 3.46, () => { k.box(.46, .09, .26, { b: .03, foot: true }); k.at(0, .1, -.02, () => A.brick(k, .32, .03, .13, { m: 'ink' })) }); k.at(2.2, 2.46, 4.86, () => A.lamp(k, .17, { foot: .12 }))
  // the welded frame around the gun: a wide one with a thick lip below
  front(k, 0, 3.56, () => { k.plate(A.oblong(1.76, 1.92, .4, 4), .17, { b: .07 }); k.at(0, .16, .04, () => k.plate(A.oblong(1.34, 1.44, .28, 4), .03, { m: 'ink', b: 0 })); k.at(-.56, .1, -.93, () => k.rod(.16, 1.12, { axis: 'x', m: 'main', n: 10 })) })
  // the roof: on the right the turning periscope and the lid of the commander, the close-defence lid and a second periscope; on the left the sight in its curved slot, a sealed port and the loader's lid; the fan in the middle
  k.at(0, TOP2, 0, () => {
    k.at(-.9, 0, 1.14, () => { k.lathe([[.5, 0], [.5, .05], [.42, .09], [.3, .1], [.3, .16], [0, .17]], { n: 18, hi: [1, 3] }); k.at(0, .13, .04, () => A.periscope(k, { s: 1.25, turning: false })) }); k.at(-.72, 0, .2, () => A.roundHatch(k, .4, { hinge: -PI / 2 })); k.at(.84, 0, -1.12, () => A.roundHatch(k, .4, { hinge: PI }))
    k.at(-1.24, 0, -.5, () => k.lathe([[.25, 0], [.25, .13], [.21, .17], [0, .18]], { n: 12, hi: [2] })); k.at(-.98, 0, -1.38, () => { k.lathe([[.34, 0], [.34, .04], [.28, .07], [0, .08]], { n: 16, hi: [1] }); k.at(0, .05, 0, () => A.periscope(k, { s: 1.15, turning: false }), [0, PI, 0]) })
    k.mirror(s => k.at(1.42, 0, s > 0 ? -.3 : .42, () => A.periscope(k, { s: 1.1, turning: false }), [0, PI / 2, 0])); k.at(0, 0, -.72, () => { k.lathe([[.3, 0], [.3, .08], [.22, .11], [.22, .17]], { n: 14, hi: [1] }); k.at(0, .1, 0, () => A.mushroom(k, .28, .15)) })
    k.at(.3, 0, 2.62, () => { A.arc(k, [1.38, 1.62], [0, .035], [PI - .34, PI + .24], { axis: 'y', n: 7 }); A.arc(k, [1.45, 1.55], [.03, .045], [PI - .3, PI + .2], { axis: 'y', n: 7, m: 'ink' }) }); k.at(1.05, 0, 1.36, () => { k.lathe([[.32, 0], [.32, .04], [.28, .06], [0, .06]], { n: 16, hi: [1] }); k.at(-.03, .06, 0, () => k.lathe([[.1, 0], [.1, .13], [.06, .15], [0, .15]], { n: 9, m: 'frame' })) }); k.at(1.06, 0, .5, () => k.lathe([[.22, 0], [.22, .04], [.13, .05], [.13, .09], [0, .1]], { n: 12, hi: [1] }))
  })
  // the back wall: a tall hatch with its hinge below, a round port at each side, the aerial on its shelf at the right upper corner
  const B = [0, .584, -.812], wall = (x, y, fn) => A.on(k, [x, y, -1.86 - (TOP2 - y) * .72], B, fn); wall(0, 3.8, () => { k.plate(A.oblong(1.16, 1.0, .22), .1, { b: .04 }); k.at(-.58, .06, -.56, () => k.rod(.07, 1.16, { axis: 'x', m: 'main', n: 8 })); k.at(.3, .1, .1, () => A.handle(k, .24)) })
  wall(-1.12, 3.66, () => { k.lathe([[.21, 0], [.21, .07], [.17, .1], [0, .11]], { n: 14, hi: [1] }); k.at(0, .1, 0, () => A.brick(k, .1, .06, .1)) }); wall(1.12, 3.86, () => k.lathe([[.17, 0], [.17, .07], [.13, .1], [0, .1]], { n: 12, hi: [1] }))
  k.at(-1.1, 4.1, -2.16, () => { A.brick(k, .28, .05, .32); k.mirror(() => k.at(.11, -.09, .04, () => A.brick(k, .04, .18, .22))); k.at(0, .02, 0, () => A.aerial(k, 1.3)) })
  engineDeck(k, { z: -2.9 }); stern(k, { cool: false }); flankGear(k, { army, at: sideJ, n: SIDEJ, sign: [3.7, 1.5], cables: false, left: [-2.8, -3.9, -5.0], right: [-2.8, -3.9, -5.0] })
  k.mirror(() => { for (const [y, z] of [[3.9, 1.3], [3.6, -1.6]]) A.on(k, [sideJ(y), y, z], SIDEJ, () => A.liftEye(k, .09), [0, 0, 1]) })
}
/** The 88 mm L/71 with its block of a shield: wide and square at the back, round at the neck. */
function gun71(k) {
  const ring = (z, w, h, n, y = 0) => Array.from({ length: 20 }, (_, i) => { const a = (i + .5) / 20 * PI * 2, c = Math.sin(a), s = Math.cos(a), t = n => Math.sign(n) * Math.abs(n) ** P; const P = 2 / n; return [t(c) * w, t(s) * h + y, z] })
  skin(k, [ring(-.3, .59, .6, 6), ring(.28, .58, .58, 6), ring(.62, .53, .52, 5), ring(1.0, .46, .45, 3.2), ring(1.34, .36, .36, 2)], { soft: true })
  k.lathe([[.34, 1.28], [.41, 1.32], [.41, 1.5], [.36, 1.56], [.26, 1.58]], { axis: 'z', n: 18, hi: [1, 3] })
  let tip; k.moving('recoil', [0, 0, 1.5], () => { A.barrel(k, [[1.5, .235], [3.5, .225], [3.55, .185], [7.16, .145]], { open: false }); tip = A.brake(k, 7.1, .145, { R: .235, l: .96 }) })
  return { mouth: [[0, 0, tip]] }
}
// Jagdpanther: the Panther's wheels under one smooth wedge without a turret: the front plate runs up to the roof in one piece, the sides lean in, a square block of a shield sits in a thick frame, and the 88 mm L/71 reaches 3 m past the nose.
models['de-jagdpanther'] = { family: 'de-panther', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.patches({ size: 2.6, cover: .42, seed: 8 }), A.patches({ size: 2.2, cover: .28, seed: 12, m: 'trim' })]
  A.pantherGear(rig, { rim: 24 })
  rig.add('body', null, k => A.coat(k, { camo }, () => { hullJ(k); skirts(k, { shelf: .36 }); deckJ(k, o) }))
  const tur = rig.node(null, [0, 3.56, 2.42]); swing(rig, tur, .19)
  rig.main = rig.add('main', tur, k => { let r; A.coat(k, { camo, off: [0, 3, 7] }, () => { r = gun71(k) }); return r })
  return { tur }
} }
