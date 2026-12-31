// The Panther family, from plans and museum pieces: Panther A and Jagdpanther. z = 0 is the middle of the road wheels.
import { rect } from '../../shape.js'
import { cross, lerp, mean, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'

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
const SIDE = [.783, .622, 0], REAR = [0, -.573, -.819], back = (k, x, y, fn, up) => A.on(k, [x, y, -5.95 + (ROOF - y) * .7], REAR, fn, up), GLACIS = [0, .823, .566], front = (k, x, y, fn, up) => A.on(k, [x, y, 3.5 + (ROOF - y) * 1.4625], GLACIS, fn, up)
/** A point on the leaning back plate, d before it. */
const W = (x, y, d = 0) => [x, y - .573 * d, -5.95 + (ROOF - y) * .7 - .819 * d]
/** Where the leaning front plate is at height y. */
const noseZ = y => 3.5 + (ROOF - y) * 1.4625
/** The tub between the tracks with its pointed nose, and the bent flaps over the sprockets. */
export function tub(k) {
  k.one(() => { A.prism(k, [[4.42, .95], [5.65, 1.78], [4.4, 2.63], [3.4, 2.63], [3.4, .95]], { w: 3.14 }); squares(k, [[-1.55, 1.84, noseZ(1.84)], [1.55, 1.84, noseZ(1.84)], [1.55, 2.5, noseZ(2.5)], [-1.55, 2.5, noseZ(2.5)]], { lift: .03 }) })
  A.prism(k, [[3.5, 2.3], [3.5, .95], [-4.34, .95], [-5.28, 2.3]], { m: 'frame', w: 3.13, b: 0 }); k.one(() => { A.prism(k, [[-5.47, 2.56], [-4.35, .94], [-4.1, .94], [-5.2, 2.56]], { w: 3.14, b: 0 }); squares(k, [W(1.52, 1.2), W(-1.52, 1.2), W(-1.52, 2.5), W(1.52, 2.5)], { lift: .02 }) })
  k.mirror(() => {
    k.at(2.2, 0, 0, () => A.prism(k, [[4.3, 2.6], [4.72, 2.53], [5.18, 2.36], [5.52, 2.08], [5.72, 1.74], [5.74, 1.52], [5.68, 1.52], [5.64, 1.73], [5.44, 2.03], [5.12, 2.29], [4.68, 2.46], [4.3, 2.5]], { w: 1.18, b: 0 }))
    // towing eyes with their shackles
    k.at(1.5, 0, 0, () => A.prism(k, [[5.1, 2.02], [5.62, 1.86], [5.86, 1.62], [5.66, 1.34], [4.9, 1.2]], { w: .13, b: .025 })); A.on(k, [1.5, 1.6, 5.78], [0, -.3, .95], () => A.shackle(k, { w: .28, l: .46 }))
    k.at(1.44, 0, 0, () => A.prism(k, [[-4.7, 1.72], [-5.24, 1.62], [-5.24, 1.3], [-4.5, 1.12]], { w: .13, b: .025 }))
  })
}
/** The thin plates that hang before the upper track, five on each side. from, to: where they start and end; low: their lower edge; shelf: how wide the strip is that they hang from. */
export function skirts(k, { from = 3.72, to = -5.0, low = 1.66, top = 2.5, n = 5, shelf = .14 } = {}) {
  k.mirror(() => { k.at(2.89 - shelf / 2, top - .02, (from + to) / 2, () => A.brick(k, shelf, .05, from - to)); const l = (from - to) / n
    for (let i = 0; i < n; i++) { const a = from - i * l - .02, b = a - l + .04; k.at(2.89, 0, 0, () => A.prism(k, [[a, top], [a, low], [b, low], [b, top]], { w: .05, b: .012 })); k.one(() => { k.at(2.93, top - .1, a + (b - a) * .5, () => A.brick(k, .05, .16, .1)) }) } })
}
/** The engine deck, z = its front edge: two round gratings over the fans, two pairs of flat ones, the hatch in the middle and the filler caps. */
export function engineDeck(k, { z = -3.02, y = ROOF, small = true } = {}) {
  k.at(0, y, z, () => {
    k.mirror(() => { if (small) k.at(1.42, 0, -.2, () => A.louvre(k, 1.2, .42, { n: 2, cross: 3, kind: 'cast' })); k.at(1.42, 0, -1.04, () => A.fanGrille(k, .52, { spokes: 10, rings: 1 })); k.at(1.42, 0, -2.2, () => A.louvre(k, 1.24, .84, { kind: 'cast', n: 3, cross: 3 })) })
    k.at(0, 0, -.86, () => { k.plate(rect(1.36, 1.6, .1), .05, { b: .02 }); for (const z of [.36, -.32]) k.at(0, .05, z, () => { A.mushroom(k, .25, .13); k.at(0, .13, 0, () => A.handle(k, .16)) }) })
    k.at(-.02, 0, -2.0, () => A.roundHatch(k, .26, { grip: false, hinge: null })); for (const x of [.42, -.42]) k.at(x, 0, -2.44, () => A.roundHatch(k, .17, { grip: false, hinge: null }))
  })
}
/** The leaning back plate: two exhausts out of cast covers, a kit box at each corner, the round engine hatch, the jack. cool: two more pipes for cooling air beside the left exhaust (1944). */
export function stern(k, { cool = true, boxes = true, paste = true } = {}) {
  const UP = [0, .819, -.573]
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
  back(k, 0, 1.7, () => { k.lathe([[.44, 0], [.44, .06], [.38, .1], [0, .11]], { n: 16, hi: [1] }); studs8(k, .37, .09); k.at(0, .1, 0, () => A.brick(k, .2, .1, .2)) }); back(k, 0, 2.66, () => A.tool(k, 'jack', .8)); k.mirror(() => back(k, .98, 1.58, () => { k.lathe([[.2, 0], [.2, .05], [.14, .08], [0, .1]], { n: 10 }) })); back(k, 1.28, 1.34, () => { k.box(.18, .1, .12, { foot: true, b: .02 }); k.at(0, .11, 0, () => A.brick(k, .12, .02, .06, { m: 'ink' })) })
}
/** Eight bolts in a ring on a plate that looks along +Y. */
const studs8 = (k, R, y) => k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.cos(a) * R, y, Math.sin(a) * R, () => k.lathe([[.04, 0], [0, .035]], { n: 5 })) } })
/** Tools, the tube for the cleaning rods, spare links and the towing cables along the leaning sides. at(y): how far the plate is from the middle, n: the way it looks. */
export function flankGear(k, { army, tube = true, mark = 2.75, links = 3, cables = true, z = 0, at = side, n = SIDE, right = [1.7, .5, -.75, -2.1] } = {}) {
  // puts fn on the side plate, +Z along the hull to the front
  const flank = (k, y, z, fn) => A.on(k, [at(y), y, z], n, fn, [0, 0, 1])
  const link = A.castLink({ guides: 2, pockets: 2, teeth: 0 })
  k.mirror(() => { flank(k, 2.86, -3.98 + z, () => { A.spareTrack(k, links, link, .82, .27, { bar: false, along: 'z' }); k.at(0, .2, 0, () => A.brick(k, .06, .05, links * .28 + .2)) }); if (cables) A.cable(k, [[2.08, ROOF + .06, .9], [2.12, ROOF + .06, -.6], [2.08, ROOF + .06, -2.4], [2.12, ROOF + .06, -4.2], [2.08, ROOF + .06, -5.4]], { step: 1 }) })
  if (tube) flank(k, 2.94, -.95 + z, () => { k.at(0, .15, -1.75, () => { k.lathe([[0, 0], [.15, 0], [.15, .16], [.125, .16], [.125, 3.34], [.15, 3.34], [.15, 3.5], [0, 3.5]], { axis: 'z', n: 9, hi: [2, 4] }) }); k.one(() => { for (const q of [-.9, 0, .9]) k.at(0, .1, q, () => A.brick(k, .3, .16, .08)) }) })
  flank(k, 3.0, 1.5 + z, () => A.tool(k, 'shovel', .85)); flank(k, 2.74, 1.5 + z, () => A.tool(k, 'axe', .85)); flank(k, 2.7, -1.7 + z, () => A.tool(k, 'bar', .6))
  k.at(0, 0, 0, () => { flank(k, 2.94, right[0] + z, () => A.tool(k, 'cutter')); flank(k, 2.86, right[1] + z, () => A.tool(k, 'sledge')); flank(k, 2.86, right[2] + z, () => A.tool(k, 'block', .8)); flank(k, 2.86, right[3] + z, () => A.tool(k, 'bar', .6)) }, [0, 0, 0], [-1, 1, 1])
  k.mirror(() => A.on(k, [at(2.86) + .01, 2.86, mark], n, () => A.wrapMark(k, army, .32)))
}

// ---------------------------------------------------------------- Panther A
/** The hull of the Panther D and A: the side plates stop level over the tracks and drop to a corner near the back. */
function hullA(k) {
  tub(k)
  k.one(() => { const e = side(EAVE), r = side(ROOF), z = 3.5 + (ROOF - EAVE) * 1.4625
    A.prism(k, [[3.5, ROOF, r], [z, EAVE, e], [-5.44, EAVE, e], [-5.95, ROOF, r]], { b: .06 })
    k.mirror(() => squares(k, [[e, EAVE, z], [e, EAVE, -5.44], [r, ROOF, -5.95], [r, ROOF, 3.5]])); squares(k, [[-e, EAVE, z], [e, EAVE, z], [r, ROOF, 3.5], [-r, ROOF, 3.5]]) })
  k.mirror(() => k.at(2.2, 0, 0, () => A.prism(k, [[-3.0, 2.56], [-3.7, 2.18], [-5.2, 2.18], [-5.44, 2.56]], { w: 1.16, b: .02 })))
}
function deckA(k, { army }) {
  // the visor of the driver on the left, the ball of the machine gun on the right, one lamp
  front(k, .86, 2.82, () => { k.plate(rect(.86, .56, .06), .1, { b: .035 }); k.at(0, .11, -.04, () => k.box(.62, .1, .3, { b: .03 })); k.at(-.4, .1, .31, () => k.rod(.05, .8, { axis: 'x', m: 'main', n: 7 })) })
  front(k, -.92, 2.86, () => A.ballMount(k, { r: .36, hood: true, lean: .97 })); k.at(1.93, 2.86, 4.08, () => A.lamp(k, .17, { foot: .16 }))
  // the lids over the two men in front, their periscopes
  k.mirror(() => { k.at(1.16, ROOF, 2.3, () => { k.plate(A.oblong(1.1, .86, .26), .1, { b: .035 }); k.at(.1, .1, -.1, () => A.handle(k)); k.at(-.42, .1, -.1, () => k.lathe([[.13, 0], [.11, .08], [0, .1]], { n: 10 })) }); k.at(.94, ROOF, 3.06, () => A.periscope(k, { s: .95 })); k.at(1.7, ROOF, 2.95, () => A.periscope(k, { s: .9 }), [0, .5, 0]) })
  engineDeck(k); stern(k); flankGear(k, { army }); k.at(1.97, ROOF, -3.5, () => A.aerial(k, 1.9))
}
/** The turret of D and A: seen from above narrow in front, wide in the middle; all plates lean in. */
const LOW = [[0, 1.78], [1.5, 1.78], [1.84, 1.05], [2.02, .1], [1.98, -.7], [1.72, -1.5], [1.3, -2.22], [0, -2.22]], TOP = [[0, 1.62], [1.2, 1.62], [1.33, 1.0], [1.4, .1], [1.36, -.6], [1.14, -1.1], [.84, -1.5], [0, -1.5]]
const roof = (x, z) => 1.4 - Math.max(0, z - .45) * .16, wall = i => [[LOW[i][0], .06, LOW[i][1]], [LOW[i + 1][0], .06, LOW[i + 1][1]], [TOP[i + 1][0], roof(...TOP[i + 1]), TOP[i + 1][1]], [TOP[i][0], roof(...TOP[i]), TOP[i][1]]]
export function turret(k, { paste = true } = {}) { k.lathe([[1.62, -.03], [1.62, .08]], { n: 16, m: 'frame' }); k.one(() => { A.shell(k, [A.slice(LOW, .06), A.slice(TOP, roof)], { b: .06 }); if (paste) { k.mirror(() => { for (const i of [1, 2, 3, 4, 5]) squares(k, wall(i)) }); const [a, , , d] = wall(6), m = p => [-p[0], p[1], p[2]]; squares(k, [a, m(a), m(d), d]) } }) }
export function turretGear(k, { mg = false } = {}) {
  k.at(.6, 1.39, -.58, () => A.castCupola(k, { r: .7, h: .4, mg })); k.at(-.52, 1.34, .82, () => A.periscope(k, { s: 1.1, turning: false })); k.at(-.5, 1.4, -.1, () => A.mushroom(k, .26, .13)); k.at(-.62, 1.4, -.86, () => A.roundHatch(k, .19, { grip: false, hinge: null }))
  k.mirror(() => { k.at(1.02, 1.28, 1.3, () => A.handle(k, .2, .17), [0, PI / 2, 0]); k.at(.74, 1.38, -1.36, () => A.handle(k, .2, .17), [0, .5, 0]) })
  // the round hatch in the back plate
  const n = [0, .457, -.889]; A.on(k, [-.22, .74, -1.87], n, () => { k.lathe([[.56, 0], [.56, .07], [.5, .11], [0, .13]], { n: 18, hi: [1] }); k.at(0, .12, 0, () => A.handle(k, .3)); k.at(.58, .05, 0, () => A.brick(k, .16, .1, .3)) }); A.on(k, [-.22, 1.27, -1.6], n, () => A.handle(k, .3))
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

// ---------------------------------------------------------------- Jagdpanther
/** Its side plate is one plane from the tracks to the roof. */
const TOP2 = 4.36, sideJ = y => 2.78 - (y - 2.15) * .52, SIDEJ = unit([1, .52, 0]), noseJ = y => 3.5 + (ROOF - y) * 1.4625
/** Lets a gun in a fixed superstructure swing no further than it really can: the most, in radians. */
export const swing = (rig, tur, most) => rig.tick.push(o => { tur.rotation.y = Math.max(-most, Math.min(most, o.aim ?? 0)) })
function hullJ(k) {
  tub(k)
  k.one(() => { const P = [[noseJ(TOP2), TOP2], [noseJ(EAVE), EAVE], [-5.2, 2.15], [-5.95, ROOF], [-2.66, ROOF], [-1.86, TOP2]], q = i => [sideJ(P[i][1]), P[i][1], P[i][0]], m = p => [-p[0], p[1], p[2]]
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
  engineDeck(k, { z: -2.9 }); stern(k, { cool: false }); flankGear(k, { army, at: sideJ, n: SIDEJ, mark: 2.0, cables: false, z: -.75, right: [1.95, -.05, 1.12, -2.1] })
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
