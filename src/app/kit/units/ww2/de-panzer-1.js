// What was built on the long chassis of the Panzer I Ausf. B: the small command tank, the tank hunter, the heavy infantry gun in its tall box. Everything is drawn in metres inside real(): the numbers are the ones from photographs of the museum pieces.
// z = 0 is the middle of the length. +X is the left side, +Z the front.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { beam, bent, brick, kit, painted, panel, pipe, plain, put, real, rivets, seam } from './rolling.js'
import { plates } from './de-stug.js'
import { rod2m } from './de-panzer-4.js'


/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, M = A.M, X = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o }), Z = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o })
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A bolt with a cone for a head, and a nut. Y points out. */
const cone = (k, r = .013) => k.lathe([[r * 1.05, 0], [0, r]], { n: 6 }), nut = (k, r = .016) => k.lathe([[r, 0], [r * .92, r * .8], [0, r * .9]], { n: 6 })
/** The dark grey of the first years, and the sand over it that the Africa Corps put on. */
export const GREY = { main: '#6b747b', frame: '#3c3e3f', trim: '#8a6a48', panel: '#59626a', metal: '#8b8a84', rubber: '#33322f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17140f', glass: '#a9c6cc' }
export const DAK = { main: '#c6a971', panel: '#86877b', frame: '#4b453c', metal: '#8f867a' }

// ================================================================ the running gear of the Ausf. B
/** One link: the thick pin with its round ends, four webs with three holes between them, two tongues that take the wheels between them. In units, as armour.js wants it. */
export const linkI = (k, w, p) => {
  const b = p / 2, h = .024, face = (a, c, d, e, n) => k.quad(a, c, d, e, n)
  X(k, [[.029, -w / 2 - .012], [.029, w / 2 + .012], [0, w / 2 + .016]], { n: 5, m: 'metal' })
  A.begin(k, 'frame')
  for (const [x, t, s] of [[.43, .05, 1], [.15, .035, 1], [-.15, .035, -1], [-.43, .05, -1]]) {
    const a = x * w - t / 2, c = x * w + t / 2, o = s > 0 ? c : a
    face([a, h, 0], [c, h, 0], [c, h, -p], [a, h, -p], [0, 1, 0]); face([a, -h, -p], [c, -h, -p], [c, -h, 0], [a, -h, 0], [0, -1, 0])
    if (s > 0) face([o, -h, -p], [o, h, -p], [o, h, 0], [o, -h, 0], [1, 0, 0]); else face([o, -h, 0], [o, h, 0], [o, h, -p], [o, -h, -p], [-1, 0, 0])
  }
  for (const s of [1, -1]) { const x = s * .115, H = .125, y = -.02, B = b * .78, T = b * .42, z = -b; face([x + .012, y, z + B], [x + .012, y, z - B], [x + .008, -H, z - T], [x + .008, -H, z + T], [1, 0, 0]); face([x - .012, y, z - B], [x - .012, y, z + B], [x - .008, -H, z + T], [x - .008, -H, z - T], [-1, 0, 0]) }
}
/** A road wheel: a thin rubber tyre on a cast rim, six round spokes. */
export function wheelI(k) {
  X(k, [[.216, -.036], [.265, -.034], [.265, .034], [.216, .036]], { m: 'rubber', n: 18 }); X(k, [[.19, -.03], [.221, -.039], [.221, .041], [.19, .034], [.19, -.03]], { n: 18, hi: [1] })
  k.one(() => ring(6, a => k.at(0, 0, 0, () => k.loft([{ y: .04, p: rect(.036, .047) }, { y: .196, p: rect(.028, .034) }], { top: false, low: false }), [a, 0, 0])))
  X(k, [[0, -.05], [.064, -.045], [.066, .03], [.054, .046], [.045, .05], [.04, .074], [0, .078]], { n: 11, hi: [3, 5] })
}
/** The idler: two flanges with a groove between them, six spokes with a rib, a hub with six bolts. */
export function idlerI(k) {
  X(k, [[.246, -.058], [.292, -.058], [.292, -.042], [.268, -.032], [.268, .032], [.292, .042], [.292, .058], [.246, .058], [.246, -.058]], { n: 20, hi: [6] })
  k.one(() => ring(6, a => k.at(0, 0, 0, () => { k.loft([{ y: .06, p: rect(.02, .085).map(([x, z]) => [x + .028, z]) }, { y: .25, p: rect(.02, .05).map(([x, z]) => [x + .034, z]) }], { top: false, low: false }); k.at(-.012, .155, 0, () => brick(k, .07, .19, .014)) }, [a, 0, 0])))
  X(k, [[0, -.07], [.085, -.07], [.085, .05], [.074, .058], [.05, .06], [.048, .088], [.036, .1], [0, .104]], { n: 14, hi: [2, 5] }); A.studs(k, 6, .065, .058, .011)
}
/** The drive wheel: teeth all round, before them a smooth bulging cover with sixteen small bolts and a round plate with six. */
export function sprocketI(k) {
  X(k, [[0, -.05], [.285, -.05], [.304, -.02], [.304, .008], [.286, .02], [.17, .056], [.168, .066], [.16, .07], [0, .07]], { n: 24, hi: [3, 6] }); A.studs(k, 16, .276, .022, .009); A.studs(k, 6, .132, .068, .011)
  k.one(() => ring(21, a => k.at(-.004, Math.cos(a) * .3, Math.sin(a) * .3, () => k.loft([{ y: 0, p: rect(.02, .052) }, { y: .044, p: rect(.014, .012) }], { m: 'metal', low: false }), [a, 0, 0])))
}
const rollerI = k => { X(k, [[0, -.035], [.097, -.035], [.097, .028], [.09, .034]], { m: 'rubber', n: 14 }); X(k, [[.091, .032], [.05, .042], [.034, .046], [.03, .062], [0, .064]], { n: 12 }) }
const AX = [1.235, .69, .02, -.57, -1.235], ROLL = [.98, .32, -.335, -.91]
/** What does not turn: the first wheel sprung by itself on an arm with a coil spring, the other four in pairs on leaf springs, and the long beam outside that joins them. x = 0 is the middle of the track. */
export function bogiesI(k) {
  const y = .31
  // the beam, a channel open to the outside, and the plates with the big nuts that hold it
  k.at(.16, y, -.295, () => { brick(k, .014, .12, 1.47); for (const s of [1, -1]) k.at(.018, s * .061, 0, () => brick(k, .05, .012, 1.47)) })
  for (const [z, d] of [[.36, 1], [-.94, -1]]) k.at(0, y, z, () => {
    k.at(.17, 0, -d * .005, () => { brick(k, .014, .108, .165); k.one(() => { for (const a of [1, -1]) for (const b of [1, -1]) k.at(.007, a * .034, b * .062, () => X(k, [[.011, 0], [0, .011]], { n: 5 })) }); X(k, [[.046, 0], [.046, .014], [.034, .016], [.034, .034], [.026, .04], [0, .04]], { n: 8, hi: [3] }) })
    // the casting that reaches out to the axle, with its clamp, and the pack of leaves that runs back under the beam
    k.at(.1, 0, 0, () => A.prism(k, [[-.07, .05], [.12, .056], [.31, .026], [.38, -.005], [.425, -.06], [.43, -.145], [.27, -.135], [.25, -.07], [.08, -.06], [-.07, -.05]].map(([a, b]) => [a * d, b]), { w: .09, b: .008 }))
    k.at(.15, -.06, d * .245, () => { brick(k, .04, .17, .035); k.at(0, .09, 0, () => nut(k, .018)) }); k.at(.145, -.028, d * .33, () => { X(k, [[.03, 0], [.03, .022], [.018, .026], [.018, .046], [.011, .046]], { n: 10, hi: [1] }); X(k, [[.0115, .0455], [0, .0455]], { n: 7, m: 'ink' }) })
    k.one(() => { for (let i = 0; i < 6; i++) { const a = .235, b = -.41 + i * .062; k.at(.1, -.075 - i * .0135, d * (a + b) / 2, () => brick(k, .07, .0105, a - b)) } for (const q of [.1, -.1, -.3]) k.at(.1, -.105, d * q, () => brick(k, .085, q > 0 ? .11 : .085, .018)) })
    k.at(.07, -.05, -d * .34, () => brick(k, .1, .05, .09))
    // the axle into the hull with its round flange, two more arms behind the wheels
    X(k, [[.034, -.185], [.034, .15]], { n: 9 }); k.at(-.18, .04, 0, () => { X(k, [[.085, 0], [.085, .01], [.04, .022], [.034, .04]], { n: 14 }); A.studs(k, 7, .068, .01, .008) })
    for (const s of [1, -1]) beam(k, [-.085, .07, s * .02], [-.085, .005, s * .31], .035, .05); k.at(-.085, .05, 0, () => X(k, [[0, -.03], [.055, -.03], [.055, .03], [0, .03]], { n: 10 }))
  })
  // the first wheel: its arm, the coil spring over it, the rod of the damper
  beam(k, [-.085, .36, .93], [-.085, y, 1.235], .05, .075); k.at(0, .36, .93, () => X(k, [[0, -.185], [.045, -.185], [.045, -.05], [0, -.05]], { n: 10 })); k.at(0, y, 1.235, () => X(k, [[.03, -.1], [.03, 0]], { n: 8 }))
  const S = Array.from({ length: 37 }, (_, i) => { const a = i / 6 * PI * 2, t = i / 36; return [-.12 + Math.sin(a) * .052, .42 + t * .36, 1.17 + t * .05 + Math.cos(a) * .052] }); k.tube(S, .0115, { n: 4, m: 'frame', step: 1 }); pipe(k, [[-.12, .38, 1.165], [-.12, .8, 1.222]], .02, 'frame', 7)
  k.at(-.12, .79, 1.22, () => brick(k, .13, .04, .14)); k.at(-.12, .62, .93, () => { Z(k, [[0, -.05], [.032, -.05], [.032, .1], [.02, .11], [.02, .24], [0, .24]], { n: 9, hi: [3] }); X(k, [[.03, -.065], [.03, .05], [0, .055]], { n: 8 }) }); k.at(-.13, .46, .95, () => brick(k, .1, .09, .1))
  for (const z of ROLL) k.at(0, .715, z, () => X(k, [[.022, -.185], [.022, -.03]], { n: 7 }))
}
/** The whole running gear: five wheels, four rollers, the drive in front. Give { z } to move it along a hull. */
export const gearI = (rig, { z = 0 } = {}) => { const u = v => v * M, l = a => a.map(v => u(v + z)), w = fn => k => real(k, () => fn(k)); return A.gear(rig, {
  half: u(.835), w: u(.28), pitch: u(.091), in: u(.034), link: linkI, sag: .05, road: [{ at: l(AX), y: u(.317), r: u(.265), look: w(wheelI) }],
  sprocket: { at: [u(1.845 + z), u(.492)], r: u(.3), look: w(sprocketI) }, idler: { at: [u(-1.835 + z), u(.435)], r: u(.292), look: w(idlerI) }, rollers: { at: l(ROLL).map(q => [q, u(.715)]), r: u(.097), look: w(rollerI) }, still: k => real(k, () => k.at(0, 0, z, () => bogiesI(k))),
}) }

// ================================================================ the hull of the Ausf. B
/** On the low sloping plate of the nose, and on the longer one behind it: z and x give the place. */
export const onNose = (k, x, z, fn) => put(k, [x, .87 - (z - 1.467) * .3255, z], [0, .951, .3095], fn), onFront = (k, x, z, fn) => put(k, [x, 1.12 - (z - .82) * .2574, z], [0, .9685, .2493], fn)
/** The lower hull: the nose with the two bulges of the final drives, the back that is cut away under the towing gear. */
export function lowerI(k) {
  A.prism(k, [[2.02, .69], [1.467, .87], [1.467, .95], [-1.88, .95], [-1.88, .635], [-1.8, .55], [-1.66, .29], [1.93, .29]], { w: 1.29, b: .012 })
  k.mirror(() => {
    const P = [[2.022, .69], [2.085, .625], [2.112, .53], [2.1, .43], [2.05, .345], [1.96, .288]], c = y => 2.018 - (.69 - y) * .225, t = y => (.69 - y) / .402, tail = [[1.5, .29], [1.5, .85]]
    skin(k, [[...P.map(([, y]) => [.3 + t(y) * .07, y, c(y)]), ...tail.map(([z, y]) => [.33, y, z])], [...P.map(([z, y]) => [.335 + t(y) * .12, y, z]), ...tail.map(([z, y]) => [.42, y, z])], [...P.map(([z, y]) => [.632, y, z]), ...tail.map(([z, y]) => [.632, y, z])], [...P.map(([z, y]) => [.648, y - .008, z - .018]), ...tail.map(([z, y]) => [.648, y, z])]], { hi: [0] })
    k.at(.645, .492, 1.845, () => X(k, [[.2, 0], [.2, .05], [.16, .08], [0, .08]], { n: 16 }))
    // the hook at the edge of the nose
    onNose(k, .3, 1.93, () => k.plate(A.oblong(.1, .13, .015), .008, { b: .003 })); pipe(k, [[.3, .735, 1.9], [.3, .765, 1.96], [.3, .745, 2.03], [.3, .69, 2.055], [.3, .655, 2.05]], .013, 'main', 6); k.at(.3, .652, 2.05, () => brick(k, .085, .02, .024))
  })
  onNose(k, .03, 1.74, () => { k.plate(A.oblong(.72, .3, .07), .007, { b: .003 }); k.one(() => { for (const [x, z] of [[-.25, .125], [.25, .125], [-.33, .04], [.33, .04], [-.2, -.13], [0, -.13], [.2, -.13]]) k.at(x, .007, z, () => cone(k, .009)) }) }); onNose(k, -.24, 1.525, () => brick(k, .05, .006, .016, { m: 'ink' }))
}
/** The long plate in front of the driver and the two slanted ones beside it: the whole base that the boxes of these vehicles stand on. vent: the way of the bent pipe on the right. */
export function slopeI(k, { vent = [[-.42, .87, 1.55], [-.42, .97, 1.56], [-.435, 1.0, 1.53], [-.48, 1.015, 1.45], [-.53, 1.02, 1.38]] } = {}) {
  const V = [[.648, .945, 1.5], [.675, 1.12, .82], [.95, .965, .475], [.648, .91, 1.5], [.95, .945, .475]], n = V.length, W = [...V, ...V.map(([x, y, z]) => [-x, y, z])]
  plates(k, W, [[0, 1, 1 + n, n], [0, 1, 2], [n, 1 + n, 2 + n], [0, 3, 3 + n, n], [0, 2, 4, 3], [n, 2 + n, 4 + n, 3 + n]], { b: .007 })
  onFront(k, 0, 1.44, () => { k.lathe([[.04, 0], [.036, .012], [.016, .018], [.016, .05], [.022, .053], [.022, .066], [0, .068]], { n: 9, hi: [1, 4] }) })
  // the bent pipe that lets air out of the gear box, before the edge on the right
  onNose(k, -.42, 1.55, () => { k.plate(A.oblong(.1, .09, .02), .01, { b: .004 }); k.lathe([[.032, .008], [.032, .05], [.026, .055]], { n: 10, hi: [1] }) }); pipe(k, vent, .024, 'main', 8)
}
const GUARD = [[2.275, .5], [2.27, .6], [2.225, .73], [2.13, .845], [2.0, .925], [1.84, .962], [1.6, .97], [.5, .967], [-1.98, .95]]
/** The track guards: round in front with a wall beside the nose, chequered plate with a lip, a loose flap at the back. */
export function guardsI(k, { flap = .32 } = {}) {
  k.mirror(s => {
    bent(k, GUARD, .655, 1.018, .012, { soft: true }); k.at(1.018, .944, -.19, () => brick(k, .014, .05, 3.58)); k.at(.66, 0, 0, () => A.prism(k, [[1.4, .96], [1.84, .96], [2.0, .925], [2.13, .845], [2.225, .73], [2.27, .6], [2.275, .5], [2.16, .52], [2.05, .68], [1.44, .87]], { w: .012, b: 0 }))
    rivets(k, [.72, .972, 1.72], [.97, .972, 1.72], 3, [0, 1, 0], .007); rivets(k, [.672, .967, 1.55], [.672, .952, -1.9], 9, [0, 1, 0], .007)
    // the ridges of the plate, drawn as a few thin slanted lines
    plain(k, () => { for (let i = 0; i < 26; i++) { const z = 1.5 - i * .131; if (z > .5 || z < -.25) seam(k, [.69, .9685 - (1.6 - z) * .0056, z], [1.0, .9685 - (1.6 - z) * .0056, z - .11], [0, 1, 0], .005, 'panel') } })
    k.at(.84, .95, -1.99, () => { k.one(() => { for (const x of [-.11, .11]) k.at(x, .006, 0, () => X(k, [[.012, -.05], [.012, .05]], { n: 6 })) }); k.at(0, -.16, -.085, () => brick(k, .34, .36, .01), [flap, 0, 0]) })
    for (const z of [1.3, .2, -1.1]) beam(k, [.655, .84, z], [1.0, .945, z], .02, .012)
  })
}
const DECK = z => 1.288 + (z + .705) * .0736
/** On the deck over the engine. */
export const onDeck = (k, x, z, fn) => put(k, [x, DECK(z), z], [0, .9973, -.0734], fn)
/** The engine part: a low box with a slot for air across its front, two long armoured covers over the louvres, a lid on the left, a grating on the right. lid: with its two openings. */
export function engineI(k, { front = -.4, lid = true, step = true } = {}) {
  A.prism(k, [[front, .93], ...(step ? [[front, 1.375], [-.7, 1.375], [-.702, DECK(-.702)]] : [[front, DECK(front)]]), [-1.865, DECK(-1.865)], [-1.88, DECK(-1.865) - .016], [-1.88, .93]], { w: 1.24, b: .008 })
  if (step) k.at(0, 1.332, -.702, () => { brick(k, 1.14, .068, .008, { m: 'ink' }); k.one(() => { for (const y of [-.012, .014]) k.at(0, y, -.006, () => brick(k, 1.14, .007, .01)); for (let i = 0; i < 5; i++) k.at(-.38 + i * .19, 0, -.006, () => brick(k, .014, .066, .012)) }) })
  for (const x of [.055, -.165]) onDeck(k, x, -1.03, () => { k.at(0, .002, 0, () => brick(k, .17, .006, .52, { m: 'ink' })); k.one(() => { for (const z of [-.26, -.13, 0, .13, .26]) k.at(0, .02, z, () => brick(k, .17, .04, .012)) }); k.at(0, .036, 0, () => A.prism(k, [[-.27, -.03], [-.24, .026], [.24, .026], [.27, -.03], [.27, -.012], [-.27, -.012]].slice(0, 4), { w: .1, b: .004 })); for (const s of [1, -1]) k.at(s * .058, .04, 0, () => brick(k, .075, .008, .5), [0, 0, -s * .62]) })
  onDeck(k, .34, -1.49, () => { k.plate(A.oblong(.5, .56, .04), .008, { b: .003 }); if (lid) for (const z of [.11, -.1]) k.at(.02, .009, z, () => { brick(k, .36, .004, .1, { m: 'ink' }); k.at(0, .004, .05, () => brick(k, .36, .012, .01)); k.at(0, .004, -.05, () => brick(k, .36, .012, .01)) }); k.one(() => { for (const z of [.18, -.18]) k.at(-.27, .012, z, () => { brick(k, .1, .012, .05); Z(k, [[.013, -.035], [.013, .035]], { n: 7 }) }) }); k.at(.24, .016, 0, () => brick(k, .05, .014, .035)) })
  onDeck(k, -.34, -1.63, () => { brick(k, .48, .004, .32, { m: 'ink' }); k.one(() => { for (const [x, z, a, b] of [[0, .16, .5, .018], [0, -.16, .5, .018], [.24, 0, .018, .32], [-.24, 0, .018, .32]]) k.at(x, .006, z, () => brick(k, a, .012, b)); for (let i = 1; i < 10; i++) k.at(-.24 + i * .048, .006, 0, () => brick(k, .006, .006, .31)); for (let i = 1; i < 6; i++) k.at(0, .006, -.16 + i * .0533, () => brick(k, .47, .006, .006)) }) })
  onDeck(k, .46, -.86, () => { k.plate(A.oblong(.2, .12, .02), .006, { b: .002 }); k.at(0, .014, -.02, () => brick(k, .05, .016, .02)) }); onDeck(k, 0, -1.82, () => pipe(k, [[-.035, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.035, 0, 0]], .009))
  for (const s of [1, -1]) k.at(s * .64, .962, -1.25, () => brick(k, .05, .016, 1.2)), rivets(k, [s * .645, .97, -.7], [s * .645, .97, -1.8], 7, [0, 1, 0], .009)
}
/** The back: the silencer on the right behind its plate, the towing gear, the axle of the idlers with the round housings that tighten the tracks. shield: 'half' (plain sheet) or 'holes' (a whole jacket full of holes). */
export function backI(k, { shield = 'half' } = {}) {
  const B = (x, y, fn) => put(k, [x, y, -1.88], [0, 0, -1], fn)
  k.at(0, .945, -1.886, () => brick(k, 1.28, .03, .014)); rivets(k, [.58, .945, -1.893], [-.58, .945, -1.893], 11, [0, 0, -1], .01)
  // the silencer
  k.at(-.07, 1.072, -2.005, () => { X(k, [[0, -.57], [.07, -.57], [.1, -.545], [.105, -.5], [.105, -.03], [.085, .02], [.045, .045], [0, .05]], { m: 'frame', n: 16, hi: [6] }) })
  pipe(k, [[.05, 1.12, -1.87], [.05, 1.12, -1.95], [.03, 1.09, -1.99], [-.05, 1.075, -2.005]], .03, 'frame', 9); pipe(k, [[-.62, 1.075, -2.005], [-.74, 1.075, -2.01], [-.8, 1.06, -2.03]], .026, 'frame', 8)
  if (shield) { k.at(shield === 'half' ? -.4 : -.37, 1.072, -2.005, () => { const w = shield === 'half' ? .46 : .62; k.at(0, 0, 0, () => A.arc(k, [.117, .124], [-w / 2, w / 2], shield === 'half' ? [PI * .6, PI * 1.55] : [0, PI * 2], { n: shield === 'half' ? 9 : 16, axis: 'y' }), [0, 0, -PI / 2]); if (shield === 'holes') plain(k, () => k.one(() => { for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const a = -1.5 + j * .42; put(k, [-.26 + i * .0585 + (j % 2) * .029, Math.sin(a) * .128, -Math.cos(a) * .128], [0, Math.sin(a), -Math.cos(a)], () => { A.begin(k, 'ink'); k.quad([-.013, .001, .013], [.013, .001, .013], [.013, .001, -.013], [-.013, .001, -.013], [0, 1, 0]) }) } })) }) }
  for (const x of [-.12, -.6]) k.at(x, 1.07, -1.93, () => brick(k, .03, .2, .1))
  // brackets, the towing jaw with its pin, a plate for the number
  for (const s of [1, -1]) B(s * .47, .84, () => { k.plate(rect(.07, .1), .008, { b: .002 }); k.at(0, .05, -.045, () => brick(k, .1, .09, .01)); k.at(0, .04, 0, () => brick(k, .01, .07, .08)) }); B(.24, .85, () => { k.plate(A.oblong(.055, .13, .01), .006, { b: .002 }); k.at(0, .007, .02, () => k.lathe([[.018, 0], [0, .001]], { n: 10, m: 'ink' })) })
  for (const y of [.6, .535]) k.at(0, y, -1.86, () => k.plate([[-.11, .16], [-.05, -.06], [-.02, -.09], [.02, -.09], [.05, -.06], [.11, .16]], .016, { b: .004 })); k.at(0, .5, -1.915, () => k.lathe([[0, 0], [.017, 0], [.017, .14], [.024, .145], [.024, .16], [0, .165]], { n: 8, m: 'metal' })); k.at(0, .58, -1.76, () => brick(k, .03, .14, .16))
  k.at(0, .435, -1.835, () => { X(k, [[.03, -.45], [.03, .45]], { n: 9 }); k.mirror(() => { X(k, [[0, .4], [.062, .4], [.062, .47], [.074, .475], [.074, .49], [.066, .495], [.078, .5], [.078, .6], [.05, .615], [.05, .76]], { n: 14, hi: [1, 3, 6] }); k.at(.58, .09, .05, () => A.prism(k, [[-.11, 0], [-.1, .12], [.12, .2], [.12, -.1], [-.03, -.12]], { w: .11, b: .008 })) }); k.at(0, 0, 0, () => X(k, [[.045, -.03], [.045, .03]], { n: 10 })) })
  k.mirror(() => { k.at(.655, .78, -1.9, () => brick(k, .012, .3, .13)); pipe(k, [[.4, .5, -1.9], [.385, .42, -1.93], [.37, .4, -1.925], [.34, .44, -1.9]], .005, 'metal', 4) })
}

// ================================================================ the command tank
const BOX = [[.675, 1.12, .82], [.583, 1.7, .61], [.95, .965, .475], [.692, 1.715, .47], [.94, .965, -.185], [.702, 1.722, -.165], [.63, .965, -.585], [.566, 1.724, -.285]]
/** On its front plate; on its side, s: 1 the left, -1 the right; on the slanted plates in front of the side (u from the front plate to the side). */
const onPlate = (k, x, y, fn) => put(k, [x, y, .82 - (y - 1.12) * .362], [0, .3404, .9403], fn), onSide = (k, s, z, y, fn) => put(k, [s * (.945 - (y - .965) * .3307), y, z], [s * .9494, .314, 0], fn)
const wall = (k, s, c, u, v, fn) => A.onWall(k, c.map(i => { const [x, y, z] = BOX[i]; return [x * s, y, z] }), u, v, fn)
/** A flap to look through: a plate with round corners, a bulge with a slit, three bolts. wide: the driver's one with two slits, in a groove. */
export function visorI(k, { w = .28, l = .165, wide = false } = {}) {
  if (wide) { k.at(0, .002, 0, () => k.plate(A.oblong(w + .024, l + .024, .034), .003, { m: 'ink', b: 0 })); k.plate(A.oblong(w, l, .03), .012, { b: .005 }); k.loft([{ y: .01, p: rect(w - .1, .07, .012) }, { y: .03, p: rect(w - .15, .03, .008), hi: true }], {}); for (const s of [1, -1]) k.at(s * (w - .16) * .255, .03, -.004, () => brick(k, (w - .18) * .47, .004, .009, { m: 'ink' })); return }
  k.plate(A.oblong(w, l, .028), .018, { b: .006 }); k.loft([{ y: .017, p: rect(w * .64, l * .42, .012) }, { y: .042, p: rect(w * .5, l * .2, .008).map(([x, z]) => [x, z - .006]), hi: true }], {}); k.at(0, .042, -.008, () => brick(k, w * .46, .005, .009, { m: 'ink' })); k.one(() => { for (const [x, z] of [[.034, .05], [-.034, .05], [0, -.048]]) k.at(x, .018, z, () => cone(k, .011)) })
}
/** The box of the command tank: eight leaning plates, and behind it the locker of the wireless sets that hangs over the deck. */
export function commandBox(k) {
  const n = BOX.length, V = [...BOX, ...BOX.map(([x, y, z]) => [-x, y, z])], two = f => [f, f.map(i => i + n)]
  plates(k, V, [[0, 1, 1 + n, n], ...two([0, 2, 3, 1]), ...two([2, 4, 5, 3]), ...two([4, 6, 7, 5]), [6, 7, 7 + n, 6 + n], [1, 3, 5, 7, 7 + n, 5 + n, 3 + n, 1 + n]], { b: .007 }); const id = k.piece
  A.prism(k, [[-.25, 1.727, .55], [-.69, 1.735, .565], [-.712, 1.39, .597], [-.44, 1.388, .612], [-.4, 1.45, .6]], { b: .006 })
  // the hinge of the gap under it
  for (const s of [1, -1]) k.at(s * .622, 1.27, -.52, () => { X(k, [[.0, -.01], [.045, -.01], [.045, .006], [.03, .012], [.016, .014], [.016, .034], [0, .036]].map(([r, x]) => [r, x]), { n: 8 }) }, [0, s < 0 ? PI : 0, 0])
  return id
}
/** The low hatch tower on it: a square body with slits, over it four plates bent outwards like a roof, two lids that open to the front and to the back. */
export function towerI(k) {
  const c = .12
  k.at(0, 1.715, c, () => { k.loft([{ y: 0, p: rect(.6, .64, .06) }, { y: .13, p: rect(.57, .61, .055) }], { top: false, low: false })
    k.one(() => { for (const [t, x] of [[0, .1], [0, -.1], [PI / 2, .1], [PI / 2, -.1], [-PI / 2, .1], [-PI / 2, -.1], [PI, .1], [PI, -.1]]) k.at(0, .088, 0, () => k.at(x, 0, t % PI ? .291 : .311, () => brick(k, .135, .02, .008, { m: 'ink' })), [0, t, 0]) }) })
  // each side: an upper plate and a lower one that spreads more
  for (const t of [0, 1, 2, 3]) k.at(0, 0, c, () => { const q = t % 2 ? 0 : .03, L = [[.24 + .03 - q, 1.962, .245 + q], [.27 + .03 - q, 1.9, .278 + q], [.318 + .03 - q, 1.825, .322 + q]]; for (const [a, b] of [[L[0], L[1]], [L[1], L[2]]]) panel(k, [[a[0], a[1], a[2]], [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], [b[0], b[1], b[2]]], { th: .012, from: [0, 1.7, 0], hi: b === L[2] ? [2] : [] }) }, [0, t * PI / 2, 0])
  k.at(0, 1.955, c, () => { k.plate(rect(.52, .57, .05), .012, { b: .004 }); for (const s of [1, -1]) k.at(0, .012, s * .132, () => { k.plate(rect(.44, .255, .02), .012, { b: .004 }); k.at(0, .02, s * .115, () => X(k, [[.011, -.16], [.011, .16]], { n: 7 })); k.at(.12, .012, -s * .06, () => pipe(k, [[-.04, 0, 0], [-.035, .022, 0], [.035, .022, 0], [.04, 0, 0]], .006)) }) })
  // a bent bar on both sides to climb by, two bolts on the front one, the stays of the back lid, a hook on the roof
  for (const s of [1, -1]) pipe(k, [[s * .288, 1.93, c + .13], [s * .37, 1.985, c + .11], [s * .385, 1.99, c + .135], [s * .375, 1.985, c + .16], [s * .292, 1.925, c + .17]], .011); for (const x of [.17, -.17]) put(k, [x, 1.925, c + .298], [0, .46, .89], () => cone(k, .012)); for (const x of [.16, -.16]) pipe(k, [[x, 1.84, c - .35], [x, 1.97, c - .3], [x + .03, 1.99, c - .29]], .009)
  pipe(k, [[.56, 1.72, -.2], [.56, 1.765, -.215], [.56, 1.78, -.245], [.56, 1.765, -.27]], .008); pipe(k, [[.56, 1.76, -.21], [.58, 1.84, -.15]], .007)
}
/** The seat of the machine gun in the front plate: a round hood that comes out of the slope, in it the ball. Returns where the ball is. */
const BALL = [-.44, 1.535, .72]
function hoodI(k) {
  onPlate(k, BALL[0], BALL[1], () => { k.at(0, .001, 0, () => k.lathe([[.168, 0], [.168, .004], [.16, .006], [.12, .006]], { n: 24 })); k.one(() => ring(7, a => k.at(Math.sin(a) * .147, .004, Math.cos(a) * .147, () => cone(k, .012)), .35)) })
  k.at(...BALL, () => { Z(k, [[.06, -.15], [.11, -.1], [.134, -.03], [.138, .02], [.132, .06], [.12, .085], [.108, .09], [.1, .08]], { n: 20, soft: true }); Z(k, [[.1, .082], [.088, .098], [.05, .114], [0, .12]], { n: 16 }); k.at(0, .006, .114, () => brick(k, .17, .008, .012, { m: 'ink' })) })
}
/** Outlined figures as on "I03": white lines .016 wide with the gaps of the stencil, .48 high. Read with +Z up. on: the id of the plate below. */
function outlined(k, on, h = .0035) {
  const four = P => [1, -1].flatMap(a => [1, -1].map(b => P.map(([x, y]) => [x * a, y * b]))), half = P => [P, P.map(([x, y]) => [-x, y])]
  const I = half([[-.016, .24], [-.07, .24], [-.07, .194], [-.023, .194], [-.023, -.194], [-.07, -.194], [-.07, -.24], [-.016, -.24]]), O = [...four([[.004, .24], [.03, .235], [.055, .215], [.066, .18], [.066, .012]]), ...four([[.004, .2], [.018, .196], [.023, .18], [.023, .012]])]
  const T = [[[-.072, .17], [-.07, .19], [-.055, .222], [-.02, .24], [.02, .24], [.055, .22], [.068, .18], [.068, .05], [.036, 0], [.068, -.05], [.068, -.18], [.045, -.222], [.01, -.24], [-.03, -.236], [-.06, -.21], [-.076, -.166], [-.034, -.166], [-.026, -.195], [.02, -.195], [.027, -.18], [.027, -.06], [.012, -.036], [-.03, -.036], [-.03, .036], [.01, .036], [.027, .06], [.027, .175], [.015, .195], [-.018, .195], [-.032, .17], [-.072, .17]]]
  const way = k.m.determinant() < 0 ? -1 : 1, w = .0085
  painted(k, on, () => k.one(() => { A.begin(k, 'accent'); for (const [G, c] of [[I, -.185], [O, 0], [T, .187]]) for (const P of G) for (const [i, a0] of P.slice(0, -1).entries()) { const [a, b] = [a0, P[i + 1]].map(([x, z]) => [-(x + c) * way, z]), d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w, (b[1] - a[1]) / d * w], Q = [[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, h, z]); k.quad(...Q, [0, 1, 0]) } }))
}
/** What is on the box: the flaps, the door in the left side with its two leaves and four hinges, the number on both sides, the pot of the aerial on the right. */
export function commandKit(k, id) {
  onPlate(k, .345, 1.235, () => visorI(k, { w: .44, l: .165, wide: true })); onPlate(k, -.03, 1.465, () => visorI(k)); for (const s of [1, -1]) wall(k, s, [0, 2, 3, 1], .5, .27, () => visorI(k, { w: .25, l: .16 }))
  k.one(() => { for (const [x, y] of [[-.2, 1.64], [.44, 1.64], [.46, 1.39], [-.53, 1.35], [-.45, 1.35], [-.61, 1.2]]) onPlate(k, x, y, () => cone(k, .015)) }); onPlate(k, -.08, 1.2, () => k.lathe([[.012, .002], [0, .002]], { n: 8, m: 'ink' }))
  hoodI(k)
  // the door
  onSide(k, 1, .125, 1.44, () => { k.at(0, .0015, -.005, () => k.plate([[-.305, .262], [.305, .262], [.305, -.22], [.255, -.266], [-.255, -.266], [-.305, -.22]], .003, { m: 'ink', b: 0 })); k.at(0, .002, 0, () => k.plate([[-.3, .262], [.3, .262], [.3, -.22], [.255, -.262], [-.255, -.262], [-.3, -.22]], .006, { b: .003 })); const d = k.piece; outlined(k, d, .0105)
    k.at(-.005, .014, 0, () => beam(k, [0, 0, -.26], [0, 0, .24], .018, .022)); for (const x of [.262, -.24]) for (const z of [.11, -.12]) k.at(x, .008, z, () => { for (const s of [1, -1]) k.at(s * .029, 0, 0, () => { k.plate(A.oblong(.054, .125, .014, 1), .012, { b: .004 }); k.one(() => { for (const q of [.036, -.036]) k.at(s * .008, .012, q, () => cone(k, .012)) }) }); k.at(0, .014, 0, () => Z(k, [[0, -.045], [.011, -.045], [.011, .045], [0, .045]], { n: 7 })) })
    k.at(.135, .01, .045, () => { brick(k, .15, .03, .03); k.at(0, .012, -.012, () => brick(k, .14, .008, .01, { m: 'ink' })) }); k.at(-.045, .012, -.19, () => { k.lathe([[.02, 0], [.018, .02], [0, .022]], { n: 9, hi: [1] }); k.at(.012, .016, -.03, () => brick(k, .018, .01, .08), [0, -.5, 0]) }) })
  onSide(k, -1, .145, 1.445, () => outlined(k, id)); onSide(k, -1, .16, 1.46, () => { visorI(k, { w: .27, l: .17 }); const v = k.piece; painted(k, v, () => k.one(() => { for (const x of [-.051, -.008, .038, .081]) for (const [z, d] of [[.062, .04], [-.06, .04]]) k.at(x, .0195, z, () => brick(k, .016, .002, d, { m: 'accent' })) })) })
  // the aerial stands on a pot that sticks out of the slanted plate at the back
  wall(k, -1, [4, 6, 7, 5], .42, .8, () => { k.plate(A.oblong(.12, .12, .03), .008, { b: .003 }); k.lathe([[.038, .006], [.038, .15], [.046, .155], [.046, .175], [.03, .18], [.03, .22], [.036, .225], [.036, .25], [0, .255]], { n: 12, hi: [1, 3] }) })
  k.at(-.84, 1.6, -.42, () => rod2m(k, { h: 1.98 }))
}
/** What stands on the guards: the lamps, the horn on the right, the tools in their clamps. */
export function guardKitI(k) {
  const P = (x, z, fn, t = 0) => kit(k, [x, .97 - (1.6 - z) * .0056, z], [0, 1, 0], () => k.at(0, 0, 0, fn, [0, t, 0]))
  k.mirror(() => P(.84, 1.66, () => A.lamp(k, .155, { foot: .1 })))
  k.at(-.72, 1.03, 1.42, () => { brick(k, .05, .09, .06); k.at(0, .04, 0, () => Z(k, [[0, -.07], [.032, -.06], [.032, .0], [.02, .012], [.02, .03], [.045, .065], [.048, .07]], { n: 12, hi: [5] })); k.at(0, .04, .066, () => Z(k, [[.042, 0], [0, .001]], { n: 10, m: 'ink' })) })
  P(.9, .95, () => A.tool(k, 'bar', .78)); P(.79, 1.1, () => A.tool(k, 'shovel', .68)); P(-.9, 1.0, () => A.tool(k, 'axe', .8)); P(-.78, .93, () => A.tool(k, 'cutter', .7)); P(-.84, -1.0, () => A.tool(k, 'jack', .6), PI); P(-.84, -1.55, () => A.tool(k, 'block', .5)); P(.82, -.95, () => A.tool(k, 'extinguisher', .75)); P(.9, -1.45, () => A.tool(k, 'crank', .55), PI)
}

// Kl. Pz.Bef.Wg. (Sd.Kfz. 265) "I03", Africa 1941, the one that now stands in Bovington: the Panzer I with five wheels and, in place of a turret, a broad box of eight leaning plates; a low square hatch tower with a brim on top, a machine gun in a round hood on the right, a double door in the left side with the outlined number across it.
models['de-panzer-1-command'] = { family: 'de-panzer-1', real: true, paint: GREY, paints: { dak: DAK }, build(rig, u) {
  const camo = u.army === 'dak' ? [A.patches({ size: 1, cover: .18, seed: 12, long: 1.5 })] : []
  gearI(rig)
  rig.add('body', null, k => { real(k, () => A.coat(k, { camo }, () => {
    lowerI(k); slopeI(k); guardsI(k); engineI(k); backI(k); put(k, [.37, 1.075, -1.88], [0, 0, -1], () => painted(k, k.piece, () => A.wrapMark(k, u.army === 'dak' ? 'dak' : 'de', .115)))
    const id = commandBox(k); towerI(k); commandKit(k, id)
  })); real(k, () => guardKitI(k)) })
  const g = rig.node(null, BALL.map(v => v * M))
  rig.main = rig.add('main', g, k => { real(k, () => { Z(k, [[.03, .1], [.026, .125], [.018, .13], [.018, .4], [.014, .405]], { n: 9, m: 'frame' }); k.one(() => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) k.at(0, 0, .17 + i * .038, () => k.at(0, .0182, 0, () => brick(k, .009, .002, .018, { m: 'ink' })), [0, 0, j * PI / 2 + (i % 2) * PI / 4]) }); Z(k, [[.012, .4], [.012, .42], [.022, .47], [.018, .47], [0, .45]], { n: 9, m: 'frame' }); k.at(-.045, .02, .115, () => Z(k, [[.014, 0], [.012, .03], [0, .03]], { n: 8, m: 'frame' })) }); return { mouth: [[0, 0, .47 * M]] } })
  return { gun: g }
} }

// ================================================================ the tank hunter
/** The low box of the Panzer I without its roof, cut off at height y: open above and behind. The plates are the same as those of the command tank. */
const cut = (i, j, y) => { const a = BOX[i], b = BOX[j], t = (y - a[1]) / (b[1] - a[1]); return a.map((v, q) => lerp(v, b[q], t)) }
export function openBox(k, y = 1.4) {
  const T = [[0, 1], [2, 3], [4, 5], [6, 7]].map(([a, b]) => [BOX[a], cut(a, b, y)]), at = (p, s) => [p[0] * s, p[1], p[2]], id = {}
  id.front = panel(k, [at(T[0][0], 1), at(T[0][1], 1), at(T[0][1], -1), at(T[0][0], -1)], { th: .014, hi: [1] }).id
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const q = panel(k, [T[i][0], T[i + 1][0], T[i + 1][1], T[i][1]].map(p => at(p, s)), { th: .014, hi: [2] }); if (i === 1) id[s] = q.id }
  return id
}
/** The shield of the last seventy: seven plates, all leaning in, open behind and above. Corners from the front to the back, low and high. */
const SH = [[[.57, 1.385, .83], [.535, 2.15, .5]], [[.91, 1.39, .35], [.67, 2.15, .31]], [[.91, 1.39, -.25], [.67, 2.15, -.17]], [[.62, 1.385, -.56], [.453, 2.15, -.4]]]
const onShield = (k, x, y, fn) => put(k, [x, y, .83 - (y - 1.385) * .4314], [0, .396, .918], fn)
function shield47(k) {
  const at = (p, s) => [p[0] * s, p[1], p[2]], z = y => .83 - (y - 1.385) * .4314, P = (x, y) => [x, y, z(y)], o = { th: .0145 }
  // the front plate around its opening: four pieces that read as one
  const a = SH[0][0], b = SH[0][1], w = y => lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))
  panel(k, [P(w(1.385), 1.385), P(-w(1.385), 1.385), P(-w(2.15), 2.15), P(w(2.15), 2.15), P(w(1.98), 1.98), P(-.16, 1.98), P(-.215, 1.955), P(-.235, 1.9), P(-.235, 1.505), P(.125, 1.505), P(.125, 1.79), P(.155, 1.8), P(w(1.8), 1.8)], { ...o, hi: [2] }); const id = k.piece
  panel(k, [P(.39, 1.79), P(w(1.79), 1.79), P(w(1.99), 1.99), P(.39, 1.99)], o)
  const C = {}; for (const s of [1, -1]) for (let i = 0; i < 3; i++) C[i * s + (s < 0 ? -10 : 0)] = panel(k, [SH[i][0], SH[i + 1][0], SH[i + 1][1], SH[i][1]].map(p => at(p, s)), { ...o, hi: [2] }).id
  // its bolts, the small hooks for a tarpaulin along the top, two handles inside
  k.one(() => { for (const [x, y] of [[.26, 2.1], [.42, 2.1], [.26, 2.01], [.45, 1.95], [.155, 1.765], [.42, 1.69], [.155, 1.645], [.15, 1.53], [.41, 1.53]]) onShield(k, x, y, () => cone(k, .011)) })
  k.one(() => { for (const x of [-.36, .02, .36]) onShield(k, x, 2.075, () => { brick(k, .07, .012, .012); for (const s of [1, -1]) k.at(s * .03, .003, .008, () => brick(k, .012, .012, .02)) }) }); for (const s of [1, -1]) for (const i of [0, 1, 2]) A.onWall(k, [SH[i][0], SH[i + 1][0], SH[i + 1][1], SH[i][1]].map(p => at(p, s)), .5, .9, () => brick(k, .06, .012, .02))
  for (const s of [1, -1]) pipe(k, [[s * .17, 1.93, .5], [s * .15, 1.86, .47], [s * .15, 1.68, .5], [s * .16, 1.6, .6]], .012)
  return { id, C }
}
/** The gun of Czech make, 47 mm: a thin barrel with a thick ring at its end, the long round brake cylinder above it, the cradle below with its two clamps, a square breech with a bow on the right. y = 0 is its axis, z = 0 the trunnions. tip: where the muzzle is. */
export function gun47(k, { tip = 1.85 } = {}) {
  const f = tip - 1.85
  k.moving('recoil', [0, 0, 0], () => {
    Z(k, [[.046, .0], [.046, .6], [.04, .62], [.037, 1.2 + f], [.034, 1.52 + f], [.041, 1.54 + f], [.041, 1.6 + f], [.033, 1.62 + f], [.033, 1.7 + f]], { n: 12 }); Z(k, [[.033, 1.69 + f], [.05, 1.7 + f], [.064, 1.72 + f], [.064, 1.765 + f], [.05, 1.775 + f], [.05, 1.785 + f], [.06, 1.79 + f], [.06, 1.845 + f], [.055, 1.85 + f], [.026, 1.85 + f], [.024, 1.78 + f], [0, 1.78 + f]], { n: 14, hi: [3, 8] }); Z(k, [[.0255, 1.79 + f], [0, 1.79 + f]], { n: 10, m: 'ink' })
    // the breech with its bright back and the round face of the block
    k.at(.02, -.01, -.17, () => { k.box(.19, .2, .26, { b: .008, m: 'frame' }); k.at(-.02, .0, -.131, () => { brick(k, .15, .17, .006, { m: 'metal' }); k.at(-.01, .0, -.004, () => { brick(k, .07, .15, .006, { m: 'main' }); Z(k, [[0, -.02], [.024, -.018], [.028, .0]], { n: 9, m: 'metal' }) }) }); k.at(.11, 0, -.07, () => brick(k, .035, .17, .1)) })
    pipe(k, [[-.1, .07, -.2], [-.2, .06, -.2], [-.24, .03, -.21], [-.24, -.03, -.21], [-.2, -.05, -.2], [-.1, -.05, -.2]], .012)
  })
}
const CYL = .095
/** All that is fixed to the cradle: the brake cylinder at CYL above the barrel, the trough, the clamps, the sight on the left. */
function cradle47(k) {
  k.at(0, CYL, 0, () => { Z(k, [[0, -.18], [.036, -.18], [.052, -.16], [.052, 1.14], [.046, 1.16], [.02, 1.2], [.013, 1.215], [.013, 1.25], [0, 1.255]], { n: 13, hi: [4] }); k.at(0, .055, 1.06, () => k.lathe([[.006, 0], [.006, .025], [0, .025]], { n: 5 })); k.at(0, 0, -.182, () => Z(k, [[.03, 0], [0, .001]], { n: 9, m: 'glass' })) })
  A.prism(k, [[-.1, -.02], [-.1, -.11], [.1, -.14], [.74, -.085], [.78, -.045], [.78, -.01]], { w: .085, b: .006 }); k.at(0, .045, .32, () => brick(k, .05, .06, .84))
  for (const z of [.52, .7]) k.at(0, 0, z, () => { Z(k, [[.053, -.014], [.053, .014]], { n: 12 }); k.at(0, -.1, 0, () => { brick(k, .075, .05, .026); for (const s of [1, -1]) k.at(s * .03, -.035, 0, () => brick(k, .014, .03, .02)) }); k.at(0, CYL, 0, () => Z(k, [[.059, -.012], [.059, .012]], { n: 12 })) })
  // the sight: a bent tube on the left, its bracket
  k.at(.15, .06, -.1, () => { Z(k, [[0, -.12], [.024, -.12], [.024, -.05], [.017, -.045], [.017, .16], [0, .16]], { n: 8, m: 'frame' }); k.at(0, .05, .1, () => brick(k, .035, .1, .05, { m: 'frame' })); k.at(0, .11, .13, () => brick(k, .04, .05, .08, { m: 'frame' })); k.at(0, .11, .172, () => brick(k, .028, .03, .004, { m: 'glass' })); k.at(-.06, -.03, .02, () => brick(k, .1, .025, .04)) }); k.at(.08, 0, 0, () => X(k, [[.035, 0], [.035, .05], [0, .055]], { n: 9 })); k.at(-.08, 0, 0, () => X(k, [[0, -.055], [.035, -.05], [.035, 0]], { n: 9 }))
}
/** What holds the gun in the hull and what the crew works it with: a beam with two bolted posts, a foot like a bell, the turning disc, two cheeks, hand wheels on the left. x: the middle of the gun. Also the floor, the lockers for shells and two seats. */
function inside47(k, x, z) {
  k.at(0, .96, -.02, () => brick(k, 1.24, .02, 1.1, { m: 'frame' })); k.at(0, 1.06, .5, () => brick(k, 1.16, .2, .05, { m: 'frame' }))
  k.at(x, 0, z, () => {
    A.prism(k, [[-.13, .97], [-.13, 1.09], [-.08, 1.13], [.08, 1.13], [.13, 1.09], [.13, .97]], { w: .62, b: .012 }); for (const s of [1, -1]) k.at(s * .36, .96, 0, () => { k.lathe([[.058, 0], [.058, .09], [.05, .1], [.05, .15], [.058, .16], [.058, .235], [.05, .245], [0, .245]], { n: 11, hi: [5] }); k.lathe([[.052, .1], [.052, .15]], { n: 11, m: 'metal' }) })
    k.lathe([[.12, 1.1], [.1, 1.16], [.11, 1.22], [.17, 1.27], [.17, 1.3]], { n: 16 }); k.lathe([[.172, 1.3], [.172, 1.325]], { n: 16, m: 'metal' }); k.lathe([[.185, 1.325], [.185, 1.365], [.16, 1.38], [0, 1.38]], { n: 18, hi: [1] })
    for (const s of [1, -1]) k.at(s * .095, 0, 0, () => A.prism(k, [[-.14, 1.37], [.14, 1.37], [.07, 1.72], [.03, 1.77], [-.03, 1.77], [-.07, 1.72]], { w: .025, b: .004 })); k.at(0, 1.45, 0, () => brick(k, .17, .15, .2))
    // left: the wheel for height, the bright one for the side with its knob
    k.at(.13, 1.55, -.08, () => { X(k, [[.045, 0], [.045, .1], [.02, .11], [.02, .15]], { n: 9 }); k.at(.15, 0, 0, () => wheelHand(k, .09)) }); k.at(.15, 1.42, -.2, () => { k.at(0, 0, 0, () => { k.lathe([[.0, 0], [.07, 0], [.075, .008], [.07, .016], [0, .018]], { n: 14, m: 'metal' }); k.at(.05, .016, .02, () => k.lathe([[.012, 0], [.012, .04], [0, .042]], { n: 7, m: 'frame' })) }, [-PI / 2 - .25, 0, 0]); pipe(k, [[0, 0, 0], [-.04, 0, .1]], .018) })
    // the gun's own curved shield behind the opening, with its window
    bent(k, [[.2, 1.99], [.237, 1.9], [.41, 1.5], [.445, 1.42]], -.33, .43, .01); const q = [0, .396, .918]; put(k, [.235 - x, 1.895, .25], q, () => brick(k, .075, .006, .11, { m: 'ink' })); put(k, [0, 1.79, .296], q, () => brick(k, .16, .006, .34, { m: 'ink' }))
  })
  for (const s of [1, -1]) k.at(s * .47, 1.13, -.1, () => { k.box(.18, .32, .5, { b: .01 }); k.at(0, .162, 0, () => k.one(() => { for (let i = 0; i < 5; i++) for (const q of [-.045, .045]) k.at(q, 0, -.19 + i * .095, () => k.lathe([[.028, 0], [.028, .012], [0, .014]], { n: 8, m: 'metal' })) })) })
  k.at(.27, 1.12, -.36, () => { k.lathe([[.12, 0], [.13, .02], [.13, .045], [0, .05]], { n: 12, m: 'frame' }); k.at(0, -.16, 0, () => k.lathe([[.02, 0], [.02, .16]], { n: 6, m: 'frame' })) }); k.at(-.25, 1.12, -.36, () => { k.lathe([[.12, 0], [.13, .02], [.13, .045], [0, .05]], { n: 12, m: 'frame' }); k.at(0, -.16, 0, () => k.lathe([[.02, 0], [.02, .16]], { n: 6, m: 'frame' })) })
}
/** A hand wheel with three spokes and a wooden knob, r its radius. */
export const wheelHand = (k, r) => { X(k, [[r - .012, -.008], [r, -.008], [r, .008], [r - .012, .008], [r - .012, -.008]], { n: 14, m: 'frame' }); k.one(() => ring(3, a => k.at(0, 0, 0, () => k.at(0, r / 2, 0, () => brick(k, .008, r, .014, { m: 'frame' })), [a, 0, 0]))); X(k, [[.016, -.012], [.016, .014], [0, .016]], { n: 7, m: 'frame' }); k.at(.008, r * .8, 0, () => X(k, [[.01, 0], [.01, .045], [0, .047]], { n: 6, m: 'trim' })) }
/** A flap that stands open over a dark window with two glass blocks. */
function openFlap(k, { w = .44, l = .15 } = {}) {
  k.at(0, .002, -.01, () => k.plate(A.oblong(w, l, .02), .01, { b: .003 })); k.at(0, .013, -.012, () => brick(k, w - .05, .004, l - .05, { m: 'ink' })); for (const s of [1, -1]) k.at(s * w * .21, .016, -.014, () => brick(k, w * .32, .006, l * .45, { m: 'glass' }))
  k.at(0, .012, l / 2 - .005, () => { k.at(0, .005, -l / 2, () => { k.plate(A.oblong(w, l, .025), .012, { b: .004 }); k.at(0, .014, 0, () => brick(k, w * .7, .014, l * .3)) }) }, [-1.15, 0, 0])
}
/** What is on the low box: the open flap of the driver, flaps in the slanted plates in front and behind, rows of rivets and two holders along each side. */
function boxKit47(k) {
  onPlate(k, .345, 1.235, () => openFlap(k)); k.one(() => { for (const [x, y] of [[.09, 1.17], [.09, 1.3], [.6, 1.3], [.61, 1.17], [.2, 1.145], [.34, 1.145], [.48, 1.145], [.0, 1.31], [-.05, 1.31]]) onPlate(k, x, y, () => cone(k, .009)) })
  for (const s of [1, -1]) {
    for (const [c, u, v] of [[[0, 2, 3, 1], .5, .3], [[4, 6, 7, 5], .42, .33]]) wall(k, s, c, u, v, () => { k.one(() => { for (const x of [-.145, .145]) for (const z of [-.09, 0, .09]) k.at(x, 0, z, () => cone(k, .008)); for (const x of [-.07, .07]) for (const z of [-.1, .1]) k.at(x, 0, z, () => cone(k, .008)) }); visorI(k, { w: .25, l: .165 }) })
    k.one(() => { for (let i = 0; i < 6; i++) for (const y of [.995, 1.07]) onSide(k, s, .38 - i * .112, y, () => cone(k, .0095)); for (const z of [.38, -.17]) for (const y of [1.15, 1.25]) onSide(k, s, z, y, () => cone(k, .0095)) }); for (const z of [.285, -.09]) onSide(k, s, z, 1.14, () => { brick(k, .07, .022, .075); k.at(0, .02, .015, () => brick(k, .05, .018, .025)) })
  }
}
/** A 20 litre can, simple, its narrow side along Z: for a whole row of them. */
export function canI(k) {
  k.loft([{ y: 0, p: rect(.33, .155, .03) }, { y: .36, p: rect(.345, .165, .035) }, { y: .41, p: rect(.3, .14, .03), hi: true }], { low: false }); k.one(() => { for (const z of [-.045, 0, .045]) k.at(-.03, .462, z, () => brick(k, .17, .018, .016)); for (const x of [-.11, .05]) k.at(x, .43, 0, () => brick(k, .02, .06, .11)) }); k.at(.115, .405, 0, () => k.lathe([[.03, 0], [.034, .05], [0, .058]], { n: 7 }))
  k.one(() => { for (const s of [1, -1]) for (const a of [.95, -.95]) k.at(0, .2, s * .083, () => brick(k, .3, .018, .004), [0, 0, a]) })
}
/** Six cans in a low tray with a bar around them, on the guard beside the engine. s: the side. */
function cans(k, s) {
  k.at(s * .825, .965, -1.37, () => { for (let i = 0; i < 6; i++) k.at(0, .012, .44 - i * .176, () => canI(k)); for (const x of [.187, -.18]) { k.at(x, .045, 0, () => brick(k, .008, .08, 1.1)); k.at(x, .265, 0, () => brick(k, .008, .03, 1.1)) } for (const z of [.55, -.55]) { k.at(0, .265, z, () => brick(k, .37, .03, .008)); k.at(0, .045, z, () => brick(k, .37, .08, .008)); for (const x of [.187, -.18]) k.at(x, .14, z, () => brick(k, .02, .28, .02)) } k.at(.19, .14, 0, () => brick(k, .012, .28, .025)) })
}

/** The number 13 as it was brushed on by hand, .25 m high: a 1 with a small nick on its left and a foot, a round 3 that is open on the left. on: the id of the plate. */
function thirteen(k, on, h = .25) {
  const way = k.m.determinant() < 0 ? -1 : 1, t = h * .046, bow = (y, r, q, a, b) => Array.from({ length: 9 }, (_, i) => { const g = a + (b - a) * i / 8; return [.155 + Math.sin(g) * r, y + Math.cos(g) * q] })
  const L = [[[-.2, .5], [-.19, -.47]], [[-.19, .33], [-.25, .25]], [[-.275, -.47], [-.11, -.47]], [...bow(.245, .118, .255, -1.75, 2.35), ...bow(-.235, .14, .255, .62, 4.5)]]
  painted(k, on, () => k.one(() => { A.begin(k, 'accent'); for (const P of L) { const E = P.map((p, i) => { const a = P[i - 1] ?? p, b = P[i + 1] ?? p, d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; return [-d[1] / l * t, d[0] / l * t] }); for (let i = 0; i + 1 < P.length; i++) k.quad(...[[i, -1], [i + 1, -1], [i + 1, 1], [i, 1]].map(([j, s]) => [-(P[j][0] * h + E[j][0] * s) * way, .011, P[j][1] * h + E[j][1] * s]), [0, 1, 0]) } }))
}

// Panzerjaeger I number "13" of the tank hunters 605, Tripoli, March 1941: the Panzer I chassis with five wheels, its low box without a roof, and on it a seven-sided shield that leans in from all sides and is open behind; through the front a thin Czech 47 mm barrel with a ring at its end and the brake cylinder above it; six cans on each side of the engine.
models['de-panzerjaeger-1'] = { family: 'de-panzer-1', real: true, paint: GREY, paints: { dak: DAK }, build(rig, u) {
  const camo = u.army === 'dak' ? [A.patches({ size: .9, cover: .17, seed: 5, long: 1.5 })] : [], G = [-.06, 1.745, .33]
  gearI(rig)
  rig.add('body', null, k => { real(k, () => A.coat(k, { camo }, () => {
    lowerI(k); slopeI(k); guardsI(k); engineI(k, { front: -.56, step: false }); backI(k, { shield: 'holes' }); const id = openBox(k); boxKit47(k); const sh = shield47(k); plain(k, () => inside47(k, G[0], G[2]))
    for (const s of [1, -1]) { onSide(k, s, .1, 1.235, () => painted(k, id[s], () => (u.army === 'dak' ? A.wrapMark(k, 'dak', .118) : openCross(k, .236, .226, { core: .032, bar: .042 })))); A.onWall(k, [SH[2][0], SH[3][0], SH[3][1], SH[2][1]].map(p => [p[0] * s, p[1], p[2]]), .5, .5, () => thirteen(k, sh.C[s > 0 ? 2 : -12])); cans(k, s) }
  })); real(k, () => { guardKit47(k); k.mirror(() => bent(k, GUARD.slice(0, 5).map(([z, y]) => [z + .008, y + .008]), .945, 1.022, .004, { soft: true, m: 'accent' })) }) })
  const g = rig.node(null, G.map(v => v * M)); rig.tick.push(q => { g.rotation.y = Math.max(-.28, Math.min(.28, q.aim ?? 0)) })
  rig.main = rig.add('main', g, k => { real(k, () => { gun47(k); cradle47(k) }); return { mouth: [[0, 0, 1.85 * M]] } })
  return { gun: g }
} }
/** On the guards: two lamps, left a long bar and a shovel, right the axe and the pipe of the gear box; the 2 m rod aerial stands on the right guard behind the box, outside the shield. */
function guardKit47(k) {
  const P = (x, z, fn, t = 0) => kit(k, [x, .97 - (1.6 - z) * .0056, z], [0, 1, 0], () => k.at(0, 0, 0, fn, [0, t, 0]))
  k.mirror(() => P(.84, 1.7, () => A.lamp(k, .15, { foot: .1 }))); P(.93, 1.0, () => A.tool(k, 'bar', .8)); P(.8, 1.05, () => A.tool(k, 'shovel', .68)); P(-.9, 1.05, () => A.tool(k, 'axe', .8)); P(-.79, 1.0, () => A.tool(k, 'cutter', .66))
  k.at(-.72, 1.03, 1.42, () => { brick(k, .05, .09, .06); k.at(0, .04, 0, () => Z(k, [[0, -.07], [.032, -.06], [.032, .0], [.02, .012], [.02, .03], [.045, .065], [.048, .07]], { n: 12, hi: [5] })) })
  k.at(-.86, .965, -.45, () => { brick(k, .11, .024, .11); k.at(0, .012, 0, () => rod2m(k)) })
}

// ================================================================ the heavy infantry gun
/** The heavy infantry gun 33 on its own two wheels, complete as it is rolled into the vehicle: the box trail, the cheeks, the two springs along the trail, the upright shield plates, the sight, hand wheels. Ground at y = 0, axle at z = 0; the barrel is sig33Tube() on the trunnions SIG. wheels: false leaves them off. */
export const SIG = [0, 1.06, -.25]
export function sig33(k, { wheels = true, shield = [.51, 1.71] } = {}) {
  const T = [[-.02, .5], [.02, .8], [-.1, .93], [-.5, .87], [-1.5, .6], [-2.2, .4], [-2.66, .37], [-2.72, .3], [-2.72, .19], [-2.2, .19], [-1.2, .33], [-.45, .4]]
  // two side plates with a flange along the top, ribs, the plates across, the box at the end with its handles and the towing eye
  k.mirror(s => {
    k.at(.262, 0, 0, () => A.prism(k, T, { w: .018, b: 0 })); for (const [a, b] of [[2, 3], [3, 4], [4, 5], [5, 6]]) beam(k, [.275, T[a][1], T[a][0]], [.275, T[b][1], T[b][0]], .06, .016); rivets(k, [.272, .84, -.55], [.272, .57, -1.5], 6, [1, 0, 0], .009); for (const z of [-.8, -1.7]) { const t = (-.5 - z) / 1, y = .87 - t * .27; beam(k, [.275, y - .03, z], [.275, Math.max(.24, y - .42), z - .12], .02, .03) }
    // the cheek with its trunnion, the spring tube under its saddle, the bent rod to it
    k.at(.3, 0, 0, () => A.prism(k, [[-.02, .78], [-.1, 1.08], [-.19, 1.15], [-.31, 1.15], [-.38, 1.06], [-.44, .84]], { w: .03, b: .005 })); k.at(.3, SIG[1], SIG[2], () => { X(k, [[.055, 0], [.055, .03], [.035, .035], [.03, .05], [0, .052]], { n: 12, hi: [1] }) })
    const a = [.355, .7, -.45], b = [.355, .385, -1.62], q = t => a.map((v, i) => v + (b[i] - v) * t); k.tube([a, b], .055, { n: 9 }); k.tube([q(.9), q(.99)], .062, { n: 9 }); k.tube([q(.99), q(1.03)], .035, { n: 8, m: 'metal' }); k.tube([q(-.1), a], .03, { n: 8, m: 'metal' }); pipe(k, [q(-.1), [.36, .8, -.28], [.34, .98, -.3]], .022, 'main', 7)
    k.at(.36, .55, -1.2, () => A.prism(k, [[-.07, -.12], [-.05, .1], [.05, .1], [.07, -.12], [.04, -.13], [0, -.08], [-.04, -.13]], { w: .03, b: .004 }))
    pipe(k, [[.29, .4, -2.1], [.34, .36, -2.1], [.34, .3, -2.35], [.29, .33, -2.35]], .014)
  })
  k.at(0, .655, -1.2, () => brick(k, .72, .022, .17)); k.at(0, .5, -.02, () => brick(k, .52, .5, .02)); k.at(0, .45, -1.85, () => brick(k, .51, .24, .014)); k.at(0, .392, -2.44, () => { brick(k, .55, .02, .5); k.one(() => { for (const x of [-.12, .12]) k.at(x, .012, .08, () => brick(k, .13, .004, .14, { m: 'ink' })) }) }); k.at(0, .28, -2.73, () => brick(k, .62, .2, .03)); k.at(0, .2, -2.72, () => brick(k, .8, .05, .2), [.5, 0, 0]); k.at(0, .31, -2.8, () => { brick(k, .09, .03, .14); k.at(0, -.08, 0, () => brick(k, .09, .03, .14)) }); k.at(0, .36, -1.45, () => brick(k, .5, .014, 1.6))
  // the axle with its springs, the wheels: ten fluted arms, ten holes, hard rubber with three grooves
  X(k, [[.05, -.84], [.05, .84]], { n: 9 }); k.at(0, .56, 0, () => X(k, [[.05, -.84], [.05, .84]], { n: 9 })); k.at(0, .56, -.02, () => brick(k, .62, .16, .2)); k.mirror(() => k.at(.5, .56, 0, () => X(k, [[.05, 0], [.085, .01], [.085, .12], [.05, .14]], { n: 12 })))
  if (wheels) k.mirror(() => k.at(.915, .56, 0, () => {
    X(k, [[.44, -.07], [.55, -.066], [.56, -.03], [.548, -.022], [.56, -.014], [.56, .014], [.548, .022], [.56, .03], [.55, .066], [.44, .07]], { n: 22, m: 'rubber' }); X(k, [[.44, .066], [.43, .022], [.09, .05]], { n: 22 }); X(k, [[.09, -.05], [.42, -.03], [.44, -.066]], { n: 22 })
    k.one(() => ring(10, a => k.at(0, 0, 0, () => { k.at(.03, .25, 0, () => k.loft([{ y: -.15, p: rect(.05, .11) }, { y: .17, p: rect(.02, .05) }], { low: false, top: false })) }, [a, 0, 0]))); k.one(() => ring(10, a => { const c = a + PI / 10; for (const e of [-1]) put(k, [e > 0 ? .034 : -.034, Math.cos(c) * .33, Math.sin(c) * .33], [e, 0, 0], () => { A.begin(k, 'ink'); k.quad([-.035, .003, -.05], [-.001, .003, .055], [.001, .003, .055], [.035, .003, -.05], [0, 1, 0]) }, [0, Math.cos(c), Math.sin(c)]) }))
    X(k, [[.085, 0], [.085, .07], [.07, .085], [.045, .09], [.045, .105], [0, .108]], { n: 12, hi: [1] })
  }))
  // its own shield: one plate on each side of the barrel, they lean back; the left one has the window of the sight; two struts behind each
  const Y = shield, z = y => .635 - (y - .96) * .44, P = (x, y) => [x, y, z(y)], n = [0, .399, .917]
  k.mirror(s => {
    const top = [P(.52, Y[1] - .12), P(.5, Y[1] - .05), P(.475, Y[1] - .005), P(.44, Y[1] + .012), P(.4, Y[1] - .01), P(.33, Y[1]), P(.185, Y[1] + .02)]
    panel(k, s > 0 ? [P(.185, Y[0]), P(.52, Y[0]), ...top, P(.185, 1.62), P(.26, 1.62), P(.38, 1.615), P(.38, 1.36), P(.26, 1.36), P(.26, 1.615), P(.185, 1.61)] : [P(.185, Y[0]), P(.52, Y[0]), ...top], { th: .01, from: [0, 1, -1] })
    if (s > 0) panel(k, [P(.25, 1.35), P(.39, 1.35), P(.39, 1.625), P(.25, 1.625)].map(([x, y, z]) => [x, y, z - .012]), { th: .004, from: [0, 1, -1] })
    rivets(k, P(.2, Y[0] + .06).map((v, i) => v + n[i] * .001), P(.2, 1.6), 9, n, .007); beam(k, [.2, Y[1] - .01, z(Y[1]) - .016], [.5, Y[1] - .03, z(Y[1]) - .016], .03, .03); beam(k, [.2, Y[0], z(Y[0]) - .018], [.2, 1.62, z(1.62) - .018], .03, .03)
    for (const x of [.24, .42]) pipe(k, [[x, 1.55, z(1.55) - .015], [x + .01, 1.5, z(1.5) - .05], [lerp(x, .37, .6), 1.0, .0], [lerp(x, .37, .7), .88, -.08]], .017, 'main', 5)
  })
  // left: the drum with the scale, the sight on its post, the star for the side; right: the large hand wheel, the crank
  k.at(.37, 1.06, -.12, () => { X(k, [[.0, 0], [.055, 0], [.055, .05], [.095, .055], [.095, .13], [.07, .135], [.065, .12], [0, .12]], { n: 16, hi: [4] }); k.at(.045, .1, -.02, () => { brick(k, .07, .12, .08, { m: 'frame' }); k.lathe([[.03, .05], [.03, .09], [.018, .1], [.018, .2], [.028, .21], [.028, .25], [0, .25]], { n: 8, m: 'frame' }); k.at(0, .25, -.02, () => { brick(k, .045, .06, .08, { m: 'frame' }); k.at(0, .012, -.045, () => Z(k, [[0, -.05], [.016, -.05], [.016, 0]], { n: 7, m: 'frame' })) }) }) })
  k.at(.34, .48, -.55, () => { for (const a of [0, 1]) k.at(.05, 0, 0, () => brick(k, .014, .26, .024), [a * PI / 2 + .3, 0, 0]); X(k, [[.02, -.06], [.03, .05], [.02, .07], [0, .072]], { n: 8 }) }); k.at(-.42, .78, -.42, () => { wheelHand(k, .16); X(k, [[.016, 0], [.016, .14]], { n: 6, m: 'frame' }) }); k.at(.43, .86, -.3, () => wheelHand(k, .085))
}
/** The barrel of that gun on its trunnions: a thick smooth tube, the long angular trough with the recoil gear below it, rails with a toothed clamp, the big square breech with its half-round bay. y = 0, z = 0 the trunnions. Returns where the muzzle is. */
export function sig33Tube(k, { tip = 1.99, y = .17 } = {}) {
  k.moving('recoil', [0, 0, 0], () => k.at(0, y, 0, () => {
    Z(k, [[.136, .38], [.136, .66], [.126, .68], [.119, 1.2], [.116, 1.56], [.112, 1.565], [.112, tip - .012], [.106, tip], [.078, tip], [.076, tip - .12], [0, tip - .12]], { n: 20, hi: [7] }); Z(k, [[.0765, tip - .03], [.074, tip - .14], [0, tip - .139]], { n: 16, m: 'ink' })
    // the breech: a box with a slanted lid, the bay behind it, the closed wedge with its lever
    A.prism(k, [[.16, .0], [.16, .15], [.22, .175], [.5, .15], [.52, .1], [.52, -.1], [.3, -.1]], { w: .36, b: .01 }); for (const s of [1, -1]) k.at(s * .135, -.06, .2, () => brick(k, .09, .2, .18)); k.at(0, -.03, .26, () => { brick(k, .2, .24, .1, { m: 'metal' }); k.at(0, .03, -.052, () => Z(k, [[0, -.025], [.03, -.022], [.034, 0]], { n: 10, m: 'frame' })) }); k.at(0, .09, .158, () => brick(k, .18, .05, .01, { m: 'ink' })); pipe(k, [[-.18, .02, .28], [-.25, .03, .26], [-.26, .0, .18], [-.26, -.06, .12]], .014)
  }))
  // the trough: six-sided across, its front closed by a cast cap with a pin; the rails and the clamps on them
  const S = [[-.155, -.03], [-.155, .0], [-.13, .03], [.13, .03], [.155, 0], [.155, -.03], [.1, -.13], [-.1, -.13]], E = [[-.17, -.05], [-.17, .0], [-.125, .035], [.125, .035], [.17, .0], [.17, -.05], [.11, -.15], [-.11, -.15]], L = tip - .1
  k.at(0, y - .165, 0, () => {
    k.at(0, 0, 0, () => { k.loft([{ y: -.1, p: S.map(([a, b]) => [a, b]) }, { y: L - .18, p: S }], { m: 'main' }); k.loft([{ y: L - .2, p: E }, { y: L + .02, p: E, hi: true }, { y: L + .055, p: E.map(([a, b]) => [a * .85, b * .85]) }], { m: 'main' }) }, [PI / 2, 0, 0], [1, 1, -1])
    for (const s of [1, -1]) { k.at(s * .125, .035, (L + .2) / 2, () => brick(k, .035, .045, L - .3)); k.at(s * .12, .05, L - .46, () => { brick(k, .07, .035, .4); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .025, -.16 + i * .08, () => X(k, [[.03, -.035], [.03, .035]], { n: 7 })) }) }); k.at(s * .14, .02, L - .19, () => Z(k, [[0, -.07], [.03, -.07], [.03, .06], [0, .07]], { n: 8 })); rivets(k, [s * .158, -.02, .2], [s * .158, -.02, L - .3], 8, [s, 0, 0], .007) }
    k.at(0, -.03, L + .055, () => Z(k, [[.03, 0], [.026, .02], [0, .022]], { n: 8, m: 'metal' })); pipe(k, [[-.1, .05, L + .03], [-.02, -.02, L + .09], [.06, .0, L + .07], [.1, .05, L + .02]], .007, 'frame', 4)
  })
  X(k, [[.045, -.28], [.045, .28]], { n: 10 }); k.mirror(() => k.at(.2, .0, .02, () => A.prism(k, [[-.09, -.05], [-.06, .07], [.1, .06], [.34, -.03], [.34, -.1], [0, -.1]], { w: .07, b: .005 })))
  return { mouth: [[0, y * M, tip * M]] }
}
// the tall box: [z, y] of its side, upright walls at x = 1.03, the front bent once
const TALL = [[1.46, .982], [1.46, 1.5], [.91, 2.74], [-.42, 2.74], [-.485, 2.725], [-.525, 2.68], [-.54, 2.61], [-.54, .982]], tallZ = y => y < 1.5 ? 1.46 : 1.46 - (y - 1.5) * .4435
const onTall = (k, x, y, fn) => put(k, [x, y, tallZ(y)], y < 1.5 ? [0, 0, 1] : [0, .4054, .9141], fn), onTallSide = (k, s, z, y, fn) => put(k, [s * 1.03, y, z], [s, 0, 0], fn)
/** The tall box around the gun, open above and behind: two upright sides, a front of one bent plate with a deep bay for the barrel and a low wide mouth for the driver. Returns the ids of its sides { 1, -1 } and front { front }. */
export function tallBox(k) {
  const id = {}, P = (x, y) => [x, y, tallZ(y)], o = { th: .01 }
  for (const s of [1, -1]) id[s] = panel(k, TALL.map(([z, y]) => [s * 1.03, y, z]), { ...o, hi: [1, 2] }).id
  const a = [[1.03, 1.5], [1.03, 2.74], [.47, 2.74], [.47, 1.8], [.45, 1.73], [.4, 1.69]]; id.front = panel(k, [...a, ...a.map(([x, y]) => [-x, y]).reverse()].map(p => P(...p)), { ...o, out: [0, .4, .9], hi: [1, 9] }).id
  for (const s of [1, -1]) { id['post' + s] = panel(k, [[.66, .982], [1.03, .982], [1.03, 1.5], [.66, 1.5]].map(p => P(p[0] * s, p[1])), { ...o, out: [0, 0, 1], hi: [0] }).id; panel(k, [[1.46, .95], [1.46, 1.5], [.55, 1.5], [.55, .95]].map(([z, y]) => [s * .66, y, z]), { th: .008, m: 'frame', out: [-s, 0, 0] }); beam(k, [s * .68, 1.0, 1.44], [s * .68, 1.5, 1.44], .03, .03) }
  return id
}
/** What sits on that box: the rivets along its edges, the joint and the four hinges of the rear part that folds open, the pressed bulge over the hub of the gun, the look-out above it, the hatch in the left half of the front. */
function tallKit(k, id) {
  for (const s of [1, -1]) {
    const S = (z, y, fn) => onTallSide(k, s, z, y, fn), row = (a, b, n) => rivets(k, [s * 1.03, a[1], a[0]], [s * 1.03, b[1], b[0]], n, [s, 0, 0], .008)
    row([1.4, 1.01], [-.5, 1.01], 16); row([1.43, 1.06], [1.43, 1.46], 6); row([-.03, 1.08], [-.03, 2.68], 12); seam(k, [s * 1.031, .985, -.07], [s * 1.031, 2.735, -.07], [s, 0, 0], .008); for (const y of [2.63, 2.06, 1.56, 1.1]) S(-.07, y, () => { brick(k, .07, .012, .1); k.at(0, .008, 0, () => Z(k, [[0, -.055], [.014, -.055], [.014, .055], [0, .055]], { n: 7 })) })
    S(.57, 1.56, () => { const ob = (w, l, r) => A.oblong(w, l, r, 4); k.plate(ob(.48, .37, .15), .008, { b: .003 }); k.loft([{ y: .006, p: ob(.41, .305, .125) }, { y: .045, p: ob(.4, .295, .12) }, { y: .068, p: ob(.36, .255, .105), hi: true }], { low: false }); id['hub' + s] = k.piece })
    S(.57, 2.42, () => { k.plate(A.oblong(.34, .28, .03), .007, { b: .003 }); k.at(0, .007, .005, () => k.plate(A.oblong(.245, .165, .015), .01, { b: .003 })); k.at(0, .018, .07, () => brick(k, .2, .004, .012, { m: 'ink' })) })
    k.one(() => { for (const [z, y] of [[.95, 1.92], [.18, 2.3], [-.3, 2.4], [-.32, 1.35], [1.1, 1.2], [.2, 1.18]]) S(z, y, () => cone(k, .013)) })
  }
  onTall(k, .605, 2.53, () => { k.plate(A.oblong(.3, .43, .03), .008, { b: .003 }); for (const z of [.15, -.15]) k.at(-.16, .01, z, () => { brick(k, .07, .012, .05); Z(k, [[0, -.035], [.013, -.035], [.013, .035], [0, .035]], { n: 7 }) }) }); k.one(() => { for (const x of [-.95, .95]) for (const y of [1.6, 1.9, 2.66]) onTall(k, x, y, () => cone(k, .012)) })
}
/** The white outline of a tall beam cross, as painted on these sides: four angles, nothing between them. w, h: its size. */
const openCross = (k, w, h, { core = .034, bar = .036 } = {}) => { A.begin(k, 'accent'); const q = (x0, x1, z0, z1) => k.quad([x0, .0105, z1], [x1, .0105, z1], [x1, .0105, z0], [x0, .0105, z0], [0, 1, 0]), c = core / 2, b = c + bar; for (const s of [1, -1]) for (const t of [1, -1]) { const X0 = Math.min(s * c, s * b), X1 = Math.max(s * c, s * b), Z = [t * c, t * h / 2], U = [s * b, s * w / 2], V = [t * c, t * b]; q(X0, X1, Math.min(...Z), Math.max(...Z)); q(Math.min(...U), Math.max(...U), Math.min(...V), Math.max(...V)) } }
/** The letter C, narrow, with round corners, as on the hub bulge. h: how high. */
const letterC = (k, h) => { A.begin(k, 'accent'); const w = h * .6, t = h * .16, P = [[1, .62], [1, .82], [.8, 1], [.2, 1], [0, .82], [0, .18], [.2, 0], [.8, 0], [1, .18], [1, .38]].map(([a, b]) => [(.5 - a) * w, (b - .5) * h]), e = P.map((p, i) => { const a = P[i - 1] ?? p, b = P[i + 1] ?? p, d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [-d[1] / l * t / 2, d[0] / l * t / 2] }); for (let i = 0; i + 1 < P.length; i++) { const q = [[P[i], e[i], 1], [P[i + 1], e[i + 1], 1], [P[i + 1], e[i + 1], -1], [P[i], e[i], -1]].map(([p, n, s]) => [p[0] + n[0] * s, .0745, p[1] + n[1] * s]); k.quad(...q, [0, 1, 0]) } }
/** A shell of the heavy gun in its wicker basket, lying along Z, l long. */
function basket(k, l = .58) {
  Z(k, [[0, -l / 2], [.085, -l / 2], [.098, -l / 2 + .03], [.098, l / 2 - .03], [.085, l / 2], [0, l / 2]], { n: 8, m: 'trim' }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, -l / 2 + .06 + i * (l - .12) / 3, () => Z(k, [[.104, -.013], [.104, .013]], { n: 8, m: 'trim' })) })
}

// 15 cm heavy infantry gun 33 on the Panzer I Ausf. B, vehicle "C" of a company of these guns, Russia, summer 1941: the whole gun stands on its own wheels in a tall box without roof or back, whose bulge in each side makes room for its hub; short thick barrel over the angular trough between its own two shield plates, the black mouth of the driver below, a spare wheel on each half of the front, shells in baskets behind.
models['de-bison-1'] = { family: 'de-panzer-1', real: true, paint: GREY, paints: { dak: DAK }, build(rig, u) {
  const camo = u.army === 'dak' ? [A.patches({ size: .9, cover: .17, seed: 9, long: 1.5 })] : [], F = [0, .985, .6], G = SIG.map((v, i) => v + F[i])
  gearI(rig)
  rig.add('body', null, k => { real(k, () => A.coat(k, { camo }, () => {
    lowerI(k); slopeI(k, { vent: [[-.42, .87, 1.55], [-.42, 1.0, 1.55], [-.45, 1.045, 1.55], [-.52, 1.055, 1.55], [-.98, 1.045, 1.56]] }); guardsI(k); engineI(k, { front: -.56, step: false }); backI(k, { shield: 'half' }); const id = tallBox(k); tallKit(k, id); plain(k, () => { k.at(...F, () => sig33(k)); insideTall(k) })
    for (const s of [1, -1]) { onTallSide(k, s, .57, 1.97, () => painted(k, id[s], () => openCross(k, .3, .35))); onTallSide(k, s, .57, 1.56, () => painted(k, id['hub' + s], () => letterC(k, .17))) }
  })); real(k, () => guardKitTall(k)) })
  const g = rig.node(null, G.map(v => v * M)); rig.tick.push(q => { g.rotation.y = Math.max(-.09, Math.min(.09, q.aim ?? 0)) }); const e = rig.node(g); e.rotation.x = -.065
  rig.main = rig.add('main', e, k => { let r; real(k, () => { r = sig33Tube(k) }); return r })
  return { gun: g }
} }
/** In the box: the floor beside the trail, the old front plate of the driver with its flap open, his seat and levers. */
function insideTall(k) {
  for (const s of [1, -1]) k.at(s * .83, .98, .46, () => brick(k, .38, .02, 2.0)); k.at(0, .96, .1, () => brick(k, 1.3, .02, 1.3, { m: 'frame' }))
  panel(k, [[.64, 1.12, .82], [.62, 1.4, .72], [-.62, 1.4, .72], [-.64, 1.12, .82]], { m: 'frame', th: .014, hi: [1] }); onPlate(k, .33, 1.255, () => openFlap(k)); k.at(0, 1.5, .62, () => brick(k, 1.3, .24, .01, { m: 'ink' }))
  for (const s of [1, -1]) k.one(() => { for (const z of [-.2, -.42]) k.at(s * 1.005, 1.9, z, () => { brick(k, .03, .12, .035); k.at(-s * .03, .05, 0, () => brick(k, .05, .012, .035)) }) })
}
/** Lamps and tools on the guards, the tow cable and a strip of spare track on the nose, the two spare wheels on the front, shells in baskets and the rolled canvas behind. No photo of this gun shows an aerial. */
function guardKitTall(k) {
  const P = (x, z, fn, t = 0) => kit(k, [x, .97 - (1.6 - z) * .0056, z], [0, 1, 0], () => k.at(0, 0, 0, fn, [0, t, 0]))
  for (const s of [1, -1]) onTall(k, s * .77, 1.81, () => { k.at(0, .07, 0, () => k.at(0, 0, 0, () => wheelI(k), [0, 0, PI / 2])); k.lathe([[.03, 0], [.03, .02]], { n: 8 }) })
  k.mirror(() => P(.86, 1.82, () => A.lamp(k, .11, { foot: .08 }))); P(.72, 1.6, () => A.notek(k)); onNose(k, -.03, 1.78, () => { k.lathe([[.03, 0], [.03, .05]], { n: 7 }); k.at(0, .1, 0, () => Z(k, [[0, -.06], [.05, -.045], [.075, 0], [.075, .035], [.065, .04], [0, .042]], { n: 13, hi: [3] })) })
  for (let i = 0; i < 12; i++) onNose(k, -.5 + i * .091, 1.6, () => k.at(0, .03, 0, () => linkI(k, .28 * M, .091 * M), [0, PI / 2, 0], [1 / M, 1 / M, 1 / M]))
  for (const [x, z] of [[0, 0], [.02, .03]]) pipe(k, [[.12 + x, .83, 1.72], [.3, .78, 1.9], [.35 - x, .705, 2.05 + z], [.27, .57 - x, 2.045 + z], [.08, .47 - x, 2.02 + z], [-.15, .48 - x, 2.02 + z], [-.3, .58 - x, 2.05 + z], [-.34 + x, .71, 2.05 + z], [-.24, .8, 1.88], [-.1, .84, 1.74]], .011, 'metal', 5)
  // behind: six baskets on the left guard, four and a box for the charges on the right, the canvas over the trail
  for (const s of [1, -1]) { for (const z of [-.9, -1.52]) for (const x of [.745, .955]) k.at(s * x, 1.07, z, () => basket(k)); for (const z of s > 0 ? [-.92, -1.5] : []) k.at(.85, 1.245, z, () => basket(k)) }
  k.at(-.85, 1.26, -1.2, () => { k.box(.34, .2, .62, { m: 'trim', b: .006 }); k.one(() => { for (const z of [-.2, .2]) k.at(0, 0, z, () => brick(k, .355, .215, .05, { m: 'trim' })) }); k.at(-.175, .02, 0, () => brick(k, .01, .04, .06, { m: 'metal' })) })
  k.at(0, 1.5, -1.68, () => { X(k, [[0, -.5], [.07, -.52], [.1, -.47], [.085, -.2], [.1, 0], [.085, .2], [.1, .47], [.07, .52], [0, .5]], { n: 11, m: 'panel' }); for (const x of [-.25, .25]) k.at(x, 0, 0, () => X(k, [[.1, -.02], [.1, .02]], { n: 11, m: 'frame' })) })
}
