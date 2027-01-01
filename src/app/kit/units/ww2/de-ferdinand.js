// Ferdinand and Elefant, measured on photographs of number 102 and on the drawing that was made of a captured one in 1943. z = 0 is the middle of the six road wheels.
import { rect } from '../../shape.js'
import { cross, dot, sheet, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { tankNumber } from './de-panther.js'
import { painted, plain } from './rolling.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI
const YELLOW = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc', main: '#c6a870', panel: '#54653f', trim: '#7d4a36' }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 20, ...o })

// ---------------------------------------------------------------- running gear
/** One link of the Porsche track: a flat cast plate with a bar across it, square holes and one tall guide tooth on every second one. */
const link = tooth => (k, w, p) => { A.castLink({ guides: tooth ? 1 : 0, pockets: 3, high: .09, teeth: 0 })(k, w, p) }
/** A road wheel: a broad flat steel rim with twenty round holes, a sunk disc with ten bolts, a hub with a ring of small ones. long: with the long cone of the wheels that carry the arm. */
const wheel = long => (k, r) => {
  const x = long ? .55 : .37; lx(k, [[r, .0], [r, .22], [r - .03, .25], [r * .75, .25], [r * .69, .17], [r * .5, .17], [r * .46, .12]], { m: 'main', n: 18, hi: [1, 2] })
  k.one(() => { for (let i = 0; i < 20; i++) { const a = (i + .5) * PI / 10; k.at(.252, Math.cos(a) * r * .875, Math.sin(a) * r * .875, () => lx(k, [[.037, 0], [0, .001]], { m: 'ink', n: 5 })) } }); A.studs(k, 10, r * .585, .17, .026)
  lx(k, [...(long ? [[r * .5, .1], [r * .42, .22], [r * .28, .5]] : [[r * .48, .1], [r * .37, .17], [r * .35, x - .05]]), [r * .31, x], [0, x]], { m: 'main', n: 14, hi: [3] }); A.studs(k, 8, r * .245, x, .018); lx(k, [[r * .12, x], [r * .1, x + .03], [0, x + .03]], { m: 'main', n: 8 })
  k.at(-.42, 0, 0, () => lx(k, [[r, -.12], [r, .12], [r * .8, .12]], { m: 'main', n: 11 })); lx(k, [[0, .02], [r * .99, .02]], { m: 'frame', n: 10 })
}
/** The toothed wheel at each end: a broad smooth hub, in front with six bolts round a low cap, at the back with a ring of twelve big ones. */
const teeth = back => (k, r) => {
  A.spoked(k, r, { x: [.2, .4], rows: [-.36, .3], teeth: 19, broad: .5, spokes: 6, arm: .42, hub: .58, rim: .17, tooth: .1, bolts: 0, dome: .02 }); A.studs(k, 19, r * .87, .4, .02)
  lx(k, back ? [[r * .52, .38], [r * .51, .5], [r * .46, .54], [r * .28, .54], [r * .25, .6], [0, .61]] : [[r * .56, .38], [r * .53, .5], [r * .47, .56], [r * .25, .58], [r * .22, .62], [0, .63]], { m: 'main', n: 18, hi: [1] }); A.studs(k, back ? 12 : 6, r * (back ? .37 : .375), back ? .54 : .57, back ? .045 : .05)
}
/** Porsche's running gear: six steel wheels a side in three pairs, each pair on one arm, and a toothed wheel at both ends; no rollers, the track lies on the wheels. */
export const porscheGear = rig => A.gear(rig, {
  half: 2.33, w: 1.09, pitch: .222, in: .06, link: [link(true), link(false)], rest: [2.28, .64, -.65, -2.28], sag: .02,
  road: [{ at: [3.59, .64, -3.59], y: .78, r: .675, look: wheel(true) }, { at: [2.28, -.65, -2.28], y: .78, r: .675, look: wheel(false) }],
  sprocket: { at: [5.11, 1.42], r: .73, look: teeth(false) }, idler: { at: [-5.03, 1.27], r: .69, look: teeth(true) },
  still: k => { for (const z of [2.935, 0, -2.935]) k.at(-.2, 0, 0, () => { A.prism(k, [[z - .66, .7], [z + .66, .7], [z + .5, .98], [z - .5, .98]], { w: .22, m: 'frame', b: 0 }); k.at(.1, .98, z, () => lx(k, [[0, -.2], [.2, -.2], [.2, .2], [0, .24]], { m: 'main', n: 10 })) }) },
})

// ---------------------------------------------------------------- hull
/** DECK: the roof of the hull. HALF: half its width. SEAM: where the leaning walls of the box stand on it. */
const DECK = 3.09, HALF = 2.62, SEAM = 3.03, TOPF = 4.8, TOPB = 5.05, wallX = y => 2.69 - (y - SEAM) * .52
/** The leaning walls of the box: how far forward its front and back are at height y, and which way they look. */
const FRONT = y => -.02 - (y - SEAM) * .23, FN = [0, .224, .975], REAR = y => -6.05 + (y - SEAM) * .4, RN = [0, .371, -.929]
const bolt = (k, r = .07) => k.lathe([[r, 0], [r, r * .5], [r * .5, r * 1.15], [0, r * 1.25]], { n: 7 })
/** The hull of both: a narrow tub between the tracks, the wide box above them with its two slanting cheeks in front, the ledge along each side that dips behind the front wheel, and the bolted plates of the nose and the driver's front. plain: with the two bolts that later made way for the machine gun. Gives the ids of its pieces, for paint on them. */
export function hullP(k, { plain: bare = false } = {}) {
  const id = { flap: {} }
  A.prism(k, [[4.3, 2.36], [5.55, 2.24], [5.93, 1.5], [5.42, .86], [-5.1, .86], [-5.44, 1.3], [-5.44, 2.3]], { w: 3.38 }); id.tub = k.piece
  const at = (y, f, b) => A.slice([[0, 4.24 - f], [1.6, 4.24 - f], [HALF, 3.0], [HALF, -3.6], [HALF, b], [0, b]], y); A.shell(k, [at(1.98, 0, -5.3), at(2.31, .05, -5.42), at(DECK, .17, -6.02)], { b: .045 }); id.hull = k.piece
  // the second plates: bolted on nose and front, six and six, and four and four
  A.on(k, [0, 1.87, 5.735], [0, .457, .889], () => { k.plate(rect(3.14, .8, .03), .1, { b: .025 }); id.nose = k.piece; k.one(() => { for (const z of [.25, -.22]) for (let i = 0; i < 6; i++) k.at(1.4 - i * .56, .1, z, () => bolt(k)) }) })
  A.on(k, [0, 2.74, 4.13], [0, .17, .985], () => { k.plate(rect(3.2, .7, .03), .13, { b: .03 }); id.front = k.piece; k.one(() => { for (const [x, z] of [[1.42, .2], [.84, .2], [.28, .2], [-.28, .2], [-1.49, .2], [1.25, -.2], [.72, -.2], [0, -.2], [-1.49, -.2], ...(bare ? [[-.88, .2], [-.72, -.2]] : [])]) k.at(x, .13, z, () => bolt(k)) }) })
  k.mirror(side => {
    // the round plug in each cheek
    A.on(k, [2.14, 2.74, 3.55], [.79, 0, .613], () => { k.lathe([[.2, 0], [.2, .05], [.16, .08], [0, .08]], { n: 16, hi: [1] }); k.at(0, .08, 0, () => A.brick(k, .22, .02, .04, { m: 'ink' })) })
    // the ledge: level over the front wheel, down behind it, level, and up again at the back; then the flap before the wheel
    const G = [[5.18, 2.45], [4.0, 2.43], [2.95, 1.97], [-3.5, 1.95], [-5.95, 2.25]], S = (a, b, x0, x1) => sheet(k, [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], .05)
    for (let i = 0; i < 4; i++) S(G[i], G[i + 1], i > 1 ? HALF - .05 : 1.68, 2.88); S([5.2, 2.47], [5.9, 2.02], 1.7, 2.89); id.flap[side] = k.piece; k.at(2.3, 2.49, 5.14, () => A.brick(k, 1.2, .1, .06)); k.one(() => { for (const x of [1.98, 2.62]) A.on(k, [x, 2.45, 5.27], [0, .84, .54], () => A.brick(k, .26, .05, .16, { foot: true })) })
    k.one(() => { for (let i = 0; i < 7; i++) k.at(2.68, 2.01, 2.5 - i * .95, () => A.brick(k, .06, .07, .22)) })
    // the eyes to tow it by, on the nose and on the back, with their pins
    k.at(1.12, 1.98, 5.86, () => { lx(k, [[.09, .08], [.23, .07], [.23, -.07], [.09, -.08]], { n: 16, hi: [1] }); lx(k, [[.09, .06], [0, .06]], { m: 'ink', n: 10 }); lx(k, [[.09, -.06], [0, -.06]].reverse(), { m: 'ink', n: 10 }); k.at(0, -.02, -.12, () => A.brick(k, .13, .3, .2)); k.at(.12, .04, -.02, () => k.rod(.05, .42, { axis: 'x', n: 7, m: 'main' })) })
    k.at(1.28, 1.42, -5.52, () => { lx(k, [[.08, .08], [.21, .07], [.21, -.07], [.08, -.08]], { n: 14, hi: [1] }); lx(k, [[.08, .06], [0, .06]], { m: 'ink', n: 8 }) })
  })
  // the hood over the air outlet, under the overhang of the back
  A.prism(k, [[-5.5, 2.5], [-5.86, 2.88], [-6.02, 2.72], [-6.08, 1.98], [-5.88, 1.72], [-5.4, 1.66]], { w: 2.1, b: .04 }); k.at(0, 1.72, -5.66, () => A.brick(k, 1.9, .06, .34, { m: 'ink' })); return id
}
/** What lies on the hull before the box. mg: the ball of a machine gun in a square block on the right, as rebuilt in 1944, and the raised frames round the gratings. links: the three spare ones on the nose. */
export function deckP(k, { mg = true, links = true } = {}) {
  if (mg) A.on(k, [-.94, 2.74, 4.26], [0, .17, .985], () => {
    k.plate(rect(.94, .74, .04), .17, { b: .04 }); k.one(() => { for (const x of [-.32, .32]) for (const z of [-.2, .22]) k.at(x, .17, z, () => bolt(k)) })
    k.at(0, .17, .03, () => { k.plate(rect(.4, .27, .03), .01, { b: 0 }); k.at(0, .01, 0, () => k.plate(rect(.35, .22, .03), .006, { m: 'ink', b: 0 })); k.at(0, 0, 0, () => k.lathe([[.1, .012], [.09, .03], [0, .035]], { n: 12 })); k.lathe([[.032, .03], [.032, .22], [0, .22]], { n: 7, m: 'frame' }) })
  })
  // the driver on the left under a box with three periscopes, the radio man's hatch on the right, the aerial on its drum
  k.at(1.0, DECK, 3.18, () => { k.plate(rect(1.3, .92, .1), .06, { b: .02 }); k.at(0, .06, 0, () => { A.prism(k, [[-.3, 0], [.28, 0], [.36, .2], [-.34, .2]], { w: .86, b: 0, m: 'ink' }); k.at(0, .2, .02, () => k.plate([[-.6, -.36], [-.42, .4], [.42, .4], [.6, -.36]], .05, { b: .015 })); k.one(() => { for (const x of [-.44, -.15, .15, .44]) k.at(x, .1, .32, () => A.brick(k, .06, .2, .08)); for (const x of [-.3, 0, .3]) k.at(x, .1, .33, () => A.brick(k, .18, .1, .02, { m: 'glass' })) }) }) })
  k.at(-.86, DECK, 3.18, () => { k.plate([[-.6, -.44], [-.6, .2], [-.38, .44], [.56, .44], [.56, -.44]], .07, { b: .02 }); k.at(0, .07, -.05, () => A.handle(k, .26)); k.one(() => { for (const x of [-.3, .3]) k.at(x, .08, -.44, () => A.brick(k, .2, .09, .16)) }) })
  k.at(-1.92, DECK, 3.12, () => { k.lathe([[.22, 0], [.2, .16], [.1, .18], [.09, .24], [0, .24]], { n: 14, hi: [1] }); k.at(0, .22, 0, () => A.aerial(k, 1.7)) })
  // the gratings over the fans on both sides of a plain middle plate
  k.at(0, DECK, 1.34, () => k.plate(rect(1.1, 2.1, .05), .07, { b: .02 })); k.at(.1, DECK + .07, 1.5, () => A.roundHatch(k, .2, { grip: false, hinge: null })); k.at(-.2, DECK + .07, .8, () => A.handle(k, .3))
  k.mirror(() => { k.at(1.48, DECK, 1.34, () => { if (mg) { k.plate(rect(1.84, 2.1, .05), .09, { b: .02 }); k.at(0, .09, 0, () => k.plate(rect(1.74, 2.0, .05), .06, { b: .02 })) } k.at(0, mg ? .14 : .02, 0, () => { A.louvre(k, 1.56, 1.84, { n: 10, cross: 1 }); k.at(0, .07, .5, () => A.handle(k)); k.at(0, .07, -.5, () => A.handle(k)) }) }); k.at(2.36, DECK + .1, 2.2, () => A.liftEye(k, .1), [0, PI / 2, 0]) })
  // the frame that holds the gun on the march, folded back
  k.mirror(() => { k.at(.36, DECK, 3.9, () => A.brick(k, .14, .14, .16, { foot: true })); k.tube([[.34, DECK + .11, 3.86], [.13, DECK + .19, 2.72]], .045, { n: 6 }) }); k.tube([[-.42, DECK + .1, 3.9], [.42, DECK + .1, 3.9]], .04, { n: 6 }); k.at(0, DECK + .2, 2.52, () => A.arc(k, [.19, .25], [-.05, .05], [PI / 2, PI * 1.5], { axis: 'y', n: 6 }))
  // three links lie on the nose, and a bar beside them
  if (links) k.at(.56, 2.33, 4.86, () => { A.spareTrack(k, 3, link(false), 1.1, .23, { bar: false, along: 'z' }); k.one(() => { for (const z of [-.23, .23]) k.at(0, .16, z, () => A.prism(k, [[-.05, 0], [.05, 0], [.02, .2], [-.02, .2]], { w: .1, m: 'frame', b: 0 })) }) }); k.at(-.62, 2.36, 4.72, () => k.at(-.36, 0, 0, () => k.rod(.03, .7, { axis: 'x', n: 6, m: 'frame' })))
}

// ---------------------------------------------------------------- the box and its gun
/** The box at the back, its four walls leaning in, 28 degrees at the sides; its roof rises to the back. */
export function boxP(k) {
  A.prism(k, [[FRONT(SEAM), SEAM, wallX(SEAM)], [FRONT(TOPF), TOPF, wallX(TOPF)], [REAR(TOPB), TOPB, wallX(TOPB)], [REAR(SEAM), SEAM, wallX(SEAM)]], { b: .045 }); return k.piece
}
/** What sits on the box. cupola: the ring of periscopes of 1944 instead of the first flat hatch, and the strips that keep the rain from the gun. */
export function fittingsP(k, { cupola = true } = {}) {
  const roof = (x, z, fn, turn) => k.at(x, TOPF + (FRONT(TOPF) - z) * (TOPB - TOPF) / (FRONT(TOPF) - REAR(TOPB)), z, fn, turn), side = (s, y, z, fn) => A.on(k, [s * wallX(y), y, z], [s, .52, 0], fn), rear = (x, y, fn) => A.on(k, [x, y, REAR(y)], RN, fn)
  // the frame with eight bolts round the ball of the gun
  A.on(k, [0, 4.0, FRONT(4.0)], FN, () => { k.plate([[-.5, -.76], [.5, -.76], [.84, -.42], [.84, .42], [.56, .8], [-.56, .8], [-.84, .42], [-.84, -.42]], .16, { b: .035 }); k.lathe([[.7, .15], [.7, .2], [.62, .22], [.58, .16]], { n: 26, hi: [1] }); k.one(() => { for (const [x, z] of [[.68, .5], [.72, 0], [.6, -.52], [.3, .7], [.2, -.68]]) for (const s of [1, -1]) k.at(x * s, .16, z, () => bolt(k, .075)) }) })
  if (cupola) k.mirror(() => k.tube([[.84, 3.72, FRONT(3.72) + .03], [1.9, 3.5, FRONT(3.5) + .03], [2.3, 3.2, FRONT(3.2) + .03]], .03, { n: 4, m: 'main', step: 1 }))
  if (cupola) roof(-.77, -2.45, () => { k.lathe([[.72, 0], [.7, .06], [.56, .1], [.54, .1]], { n: 24, hi: [1] }); k.lathe([[.5, .08], [.5, .24]], { n: 18, m: 'ink' }); k.one(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; k.at(Math.sin(a) * .52, .16, Math.cos(a) * .52, () => A.brick(k, .2, .16, .14), [0, a, 0]) } }); k.lathe([[.5, .24], [.64, .24], [.64, .3], [.6, .32], [.46, .32]], { n: 24, hi: [1, 2] }); k.lathe([[.46, .28], [.46, .35], [.42, .38], [0, .38]], { n: 20, hi: [1] }); k.at(-.1, .38, .1, () => A.handle(k)) })
  else roof(-.8, -2.45, () => { A.boxHatch(k, .9, .8); k.at(.1, .12, .1, () => A.roundHatch(k, .16, { grip: false, hinge: null })) })
  // the wide curved slot of the sight around the middle of the gun, its cover plates and the strip behind it; the low box of the fan; the hatch whose two leaves open to front and back; two round ones with periscopes in the back corners
  const flat = [.05, 0, 0]; roof(.45, -1.05, () => { A.arc(k, [.76, 1.05], [0, .05], [PI * .5, PI * 1.38], { axis: 'y', n: 14 }); A.arc(k, [.68, .74], [0, .08], [PI * .44, PI * 1.44], { axis: 'y', n: 14 }); k.at(.44, .05, -.78, () => { k.plate(A.oblong(.42, .22, .1), .012, { b: 0, m: 'ink' }); k.lathe([[.085, 0], [.085, .17], [0, .18]], { n: 10, m: 'frame' }) }, [0, -.5, 0]) }, flat)
  roof(1.0, -2.3, () => k.plate(A.oblong(1.3, .17, .08), .05, { b: .012 }), [.05, -.3, 0]); roof(.26, -3.56, () => { k.box(.64, .19, .58, { b: .025 }); k.one(() => { for (const x of [-.2, .2]) for (const z of [-.18, .18]) k.at(x, .09, z, () => bolt(k, .035)) }) }, flat)
  roof(1.1, -3.9, () => { for (const d of [1, -1]) k.at(0, 0, .25 * d, () => { k.plate(rect(.84, .47, .05), .07, { b: .025 }); k.one(() => { for (const x of [-.26, .26]) k.at(x, .09, .2 * d, () => A.brick(k, .12, .09, .24)) }); k.at(0, .07, -.12 * d, () => A.handle(k, .24)) }) }, flat)
  k.mirror(s => roof(.98 * (s > 0 ? 1.12 : 1), -4.78, () => { k.lathe([[.34, 0], [.33, .045], [0, .05]], { n: 18, hi: [1] }); k.at(0, .04, -.05, () => A.periscope(k, { s: .95, turning: false }), [0, PI - .3, 0]) }))
  // the back: the big round hatch with the small port for cases in it and the catch beside its middle, a plug close on each side and one in the upper left corner, hooks and tabs for the gear
  rear(.0, 4.1, () => { k.lathe([[.78, 0], [.78, .035], [.74, .05], [0, .05]], { n: 30, hi: [1] }); k.lathe([[.27, .05], [.27, .09], [.24, .11], [0, .11]], { n: 18, hi: [1] });  k.one(() => { for (const [x, z] of [[.46, .46], [-.46, .46], [.46, -.46], [-.46, -.46]]) for (const d of [-.08, .08]) k.at(x + d, .05, z, () => bolt(k, .055)) }); k.at(0, .05, .46, () => A.handle(k)) }); rear(-.3, 4.12, () => { A.brick(k, .34, .1, .2, { foot: true }); k.at(0, .1, 0, () => A.brick(k, .14, .12, .32)) })
  const plug = () => k.lathe([[.15, 0], [.15, .035], [0, .05]], { n: 14, hi: [1] }); rear(1.37, 4.78, plug)
  k.mirror(() => { rear(.94, 4.05, plug); rear(1.15, 3.4, () => k.one(() => { for (const d of [-.09, .09]) k.at(0, 0, d, () => bolt(k)) })) });
  rear(1.34, 4.2, () => { A.brick(k, .07, .2, .36, { foot: true }); k.at(-.1, .17, .1, () => A.brick(k, .26, .07, .11)) }); rear(1.83, 4.12, () => k.tube([[0, 0, .15], [0, .07, .14], [0, .07, -.14], [0, 0, -.15]], .025, { n: 5, step: 1, m: 'main' })); rear(-1.58, 4.34, () => { A.brick(k, .2, .2, .07, { foot: true }); k.mirror(() => k.at(.09, .2, .05, () => A.brick(k, .05, .06, .15))) })
  for (const [x, y] of [[1.55, 4.26], [-1.44, 3.8], [1.66, 3.16], [2.18, 3.14]]) rear(x, y, () => A.brick(k, .04, .07, .14, { foot: true }))
  k.mirror(() => {
    // pairs of bolts above and below the seam, the plug of the port, the block that locks the box to the hull, a hook, ears at the corners of the roof
    k.one(() => { for (const z of [-1.95, -3.42, -4.9]) { side(1, 3.42, z + .1, () => bolt(k)); side(1, 3.32, z - .1, () => bolt(k)); for (const [y, d] of [[2.86, .1], [2.72, -.1]]) A.on(k, [HALF, y, z + d], [1, 0, 0], () => bolt(k)) } })
    side(1, 3.98, -4.5, () => k.lathe([[.17, 0], [.16, .035], [0, .05]], { n: 16, hi: [1] }))
    k.at(HALF + .06, 0, -.2, () => { k.at(0, 3.08, 0, () => A.brick(k, .2, .68, .42)); k.at(.1, 3.3, 0, () => A.brick(k, .06, .22, .34)); k.one(() => { for (const [y, z] of [[3.3, .1], [3.3, -.1], [2.86, .12], [2.86, -.12]]) A.on(k, [y > 3 ? .13 : .1, y, z], [1, 0, 0], () => bolt(k, .035)) }) })
    k.tube([[HALF, 2.62, -2.9], [HALF + .1, 2.52, -2.9], [HALF + .13, 2.42, -2.82], [HALF + .1, 2.4, -2.7]], .03, { n: 5, m: 'main', step: 2 })
    for (const [z, y, d] of [[FRONT(TOPF) + .05, TOPF, 1], [REAR(TOPB) - .02, TOPB, -1]]) k.at(wallX(y) - .02, y, z, () => A.prism(k, [[-.34 * d, -.16], [-.02 * d, -.2], [.14 * d, -.12], [.16 * d, .06], [.06 * d, .1], [-.32 * d, .07]], { w: .16, b: .025 }))
  })
}
/** The 88 mm L/71 of the box: a ball, a square shield in two halves that covers its slot, a bell-shaped collar and the long barrel with its big brake. y = 0 is its axis, z = 0 the front wall of the box. */
export function gunP(k) {
  k.lathe([[.6, .1], [.58, .24], [.47, .42], [.38, .54], [.42, .84]], { axis: 'z', n: 24, soft: true })
  k.at(0, 0, .84, () => A.on(k, [0, 0, 0], [0, 0, 1], () => { k.plate([[-.36, -.6], [.36, -.6], [.6, -.3], [.67, 0], [.67, .42], [.46, .62], [-.46, .62], [-.67, .42], [-.67, 0], [-.6, -.3]], .11, { b: .03 }); k.at(0, .11, .44, () => A.brick(k, .06, .12, .34)); k.mirror(() => { k.at(.62, .12, 0, () => A.brick(k, .42, .16, .09)); k.at(.62, .2, 0, () => k.rod(.03, .05, { n: 6, m: 'metal' })) }) }))
  k.lathe([[.5, .92], [.48, 1.02], [.42, 1.14], [.41, 1.32], [.36, 1.36], [.22, 1.36]], { axis: 'z', n: 24, hi: [3] }); k.lathe([[.27, 1.365], [.2, 1.365]], { axis: 'z', n: 16, m: 'ink' })
  let tip; k.moving('recoil', [0, 0, 1.6], () => { A.barrel(k, [[1.2, .215], [3.7, .205], [3.72, .225], [3.86, .225], [3.88, .19], [7.4, .15]], { open: false }); tip = A.brake(k, 7.38, .15, { R: .29, l: .92 }) })
  return { mouth: [[0, 0, tip]] }
}

// Elefant, number 102 of heavy tank hunter battalion 653 (first company, Italy, spring of 1944): long low hull with a tall leaning box at its back, six steel wheels a side in three pairs between two toothed wheels, a machine gun in a square bolted block on the right of the front, a cupola on the right of the roof, ridged paste as high as a man reaches, and an 88 mm gun that lies over the whole deck.
models['de-elefant-1944'] = { family: 'de-ferdinand', real: true, paint: YELLOW, build(rig, u) {
  const stripe = o => ({ ...A.bands({ width: .55, gap: 1.95, slant: -.7, wave: 1.25, seed: 8, ...o }), grain: .7 }), camo = [stripe({ m: 'trim' }), stripe({ width: .42, gap: 2.08, at: 1.2 })], c = { camo, paste: true }
  porscheGear(rig)
  rig.add('body', null, k => {
    let on; A.coat(k, c, () => hullP(k)); A.coat(k, { camo }, () => { deckP(k); boxP(k); on = k.piece; fittingsP(k) })
    // the paste goes on up the walls of the box to a level edge halfway: its grooves are flat strips that look down a little
    A.coat(k, { camo }, () => painted(k, on, () => k.mirror(() => { A.begin(k); for (let i = 0; i < 4; i++) { const a = 3.13 + i * .22, b = a + .1, q = y => [wallX(SEAM) + .005 - (y - SEAM - .045) * .546, y]; k.quad([...q(a), FRONT(a) - .08], [...q(a), REAR(a) + .08], [...q(b), REAR(b) + .08], [...q(b), FRONT(b) - .08], [.9, -.42, 0]) } })))
    for (const s of [1, -1]) A.on(k, [s * wallX(4.28), 4.28, -3.1], [s, .52, 0], () => tankNumber(k, '102', .36, { m: 'accent', edge: 'accent', on })); A.on(k, [-.8, 4.78, REAR(4.78)], RN, () => tankNumber(k, 'U', .3, { m: 'accent', edge: 'accent', on }))
  })
  rig.main = rig.add('main', rig.node(null, [0, 3.94, -.36]), k => { let r; A.coat(k, { camo, off: [0, 3, 2] }, () => { r = gunP(k) }); return r })
} }

// ---------------------------------------------------------------- the net of paint of 1943
const chance = (i, j, s) => { let h = Math.imul(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(s, 83492791), 1274126177); h = Math.imul(h ^ h >>> 13, 668265263); return ((h ^ h >>> 15) >>> 0) / 4294967296 }
/**
 * Camouflage like a fishing net on a flat plate with the corners W (any way round): round cells of colour m, a line of the paint below left between them. out: the way the plate looks. size: of a cell, line: how wide the gaps are, on: the id of the plate's piece, h: how far over it. skip(x, y, z): where no cell may start.
 */
export function netP(k, W, out, { size = .8, line = .15, seed = 1, on, h = .012, m = 'main', skip = () => false } = {}) {
  const U = unit(sub(W[1], W[0])); let n = unit(cross(U, sub(W[2], W[0]))); if (dot(n, out) < 0) n = n.map(v => -v); const V = cross(n, U), to = p => [dot(sub(p, W[0]), U), dot(sub(p, W[0]), V)], put = ([a, b]) => W[0].map((v, i) => v + U[i] * a + V[i] * b + n[i] * h)
  const clip = (P, [x, y], [a, b]) => { const O = [], d = P.map(p => (p[0] - x) * a + (p[1] - y) * b); P.forEach((p, i) => { const j = (i + 1) % P.length; if (d[i] <= 0) O.push(p); if (d[i] <= 0 !== d[j] <= 0) { const t = d[i] / (d[i] - d[j]); O.push([p[0] + (P[j][0] - p[0]) * t, p[1] + (P[j][1] - p[1]) * t]) } }); return O }
  const Q = W.map(to), mid = Q.reduce((a, p) => [a[0] + p[0] / Q.length, a[1] + p[1] / Q.length], [0, 0]); let plate = Q; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], e = [q[1] - p[1], p[0] - q[0]], l = Math.hypot(...e), s = (mid[0] - p[0]) * e[0] + (mid[1] - p[1]) * e[1] > 0 ? -1 : 1, N = [e[0] / l * s, e[1] / l * s]; plate = clip(plate, [p[0] - N[0] * .05, p[1] - N[1] * .05], N) })
  const X = Q.map(p => p[0]), Y = Q.map(p => p[1]), S = [], row = size * .86; for (let j = Math.floor(Math.min(...Y) / row) - 1; j * row < Math.max(...Y) + size; j++) for (let i = Math.floor(Math.min(...X) / size) - 1; i * size < Math.max(...X) + size; i++) S.push([(i + (j & 1) * .5 + chance(i, j, seed) * .56 - .28) * size, (j + .5 + chance(i, j, seed + 7) * .5 - .25) * row])
  const draw = () => plain(k, () => { A.begin(k, m); for (const c of S) {
    let P = plate; for (const o of S) { const d = [o[0] - c[0], o[1] - c[1]], l = Math.hypot(...d); if (o === c || l > size * 2.4) continue; P = clip(P, [(c[0] + o[0]) / 2 - d[0] / l * line / 2, (c[1] + o[1]) / 2 - d[1] / l * line / 2], d); if (P.length < 3) break }
    if (P.length < 3 || skip(...put(c))) continue; let area = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p[0] * q[1] - p[1] * q[0] }); if (Math.abs(area) < size * size * .1) continue
    const R = P.flatMap((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return [a, b].map(q => [p[0] + (q[0] - p[0]) * .27, p[1] + (q[1] - p[1]) * .27]) }).map(put)
    for (let i = 1; i + 1 < R.length; i++) { const g = cross(sub(R[i], R[0]), sub(R[i + 1], R[0])); k.tri(...(dot(g, n) > 0 ? [R[0], R[i], R[i + 1]] : [R[0], R[i + 1], R[i]]), n) }
  } }); if (on === undefined) k.one(draw); else painted(k, on, draw)
}
// Ferdinand number 501 (fifth company, heavy tank hunter battalion 654), lost near Ponyri in July 1943 and kept in a museum near Moscow: the Elefant as it was built: no machine gun, only two rows of bolts on a plain front, a headlamp high on each cheek, flat gratings, a flat hatch and no cupola, no ridged paste; dark yellow under a green net, a white N on the left front flap.
models['de-ferdinand-1943'] = { family: 'de-ferdinand', real: true, paint: YELLOW, build(rig, u) {
  // everything is green first, then the yellow cells lie on every plate; wheels stay yellow
  const green = { camo: [{ m: 'panel', grain: 99, f: () => 1 }] }, q = (x, y, z) => [x, y, z]
  porscheGear(rig)
  rig.add('body', null, k => {
    let id, box; A.coat(k, green, () => { id = hullP(k, { plain: true }); deckP(k, { mg: false, links: false }); box = boxP(k); fittingsP(k, { cupola: false }) })
    // lamps on the cheeks, the low box on the nose, the pipe on the right ledge
    A.coat(k, green, () => { k.mirror(() => { k.tube([[1.86, 2.72, 3.75], [1.9, 2.72, 3.95], [1.92, 2.8, 4.02]], .04, { n: 6, m: 'main', step: 2 }); k.at(1.92, 2.88, 4.02, () => A.lamp(k, .2, { foot: 0, cover: false })) }); k.at(.95, 2.33, 4.5, () => { k.box(.86, .17, .34, { foot: true, b: .03 }); k.one(() => { for (const x of [-.25, .25]) k.at(x, .17, .1, () => A.brick(k, .08, .03, .2)) }) }); k.at(-2.76, 2.05, -1.4, () => k.rod(.055, 4, { n: 8, m: 'main' })) })
    const X = y => wallX(y)
    k.mirror(s => {
      netP(k, [q(HALF, 2.06, 3.0), q(HALF, 2.06, -5.3), q(HALF, 3.05, -5.95), q(HALF, 3.05, 3.0)], [1, 0, 0], { seed: 3 + s, on: id.hull }); netP(k, [q(1.66, 2.34, 4.2), q(2.58, 2.34, 3.06), q(2.58, 3.05, 3.02), q(1.66, 3.05, 4.1)], [.79, 0, .61], { seed: 8 + s, on: id.hull, h: .03, skip: (x, y, z) => Math.hypot(Math.abs(x) - 2.14, y - 2.74) < .22 })
      netP(k, [q(X(SEAM), SEAM, FRONT(SEAM)), q(X(SEAM), SEAM, REAR(SEAM)), q(X(TOPB), TOPB, REAR(TOPB)), q(X(TOPF), TOPF, FRONT(TOPF))], [1, .5, 0], { seed: 21 + s, on: box, h: .05 })
      if (s < 0) netP(k, [q(1.72, 2.52, 5.2), q(2.87, 2.52, 5.2), q(2.87, 2.07, 5.9), q(1.72, 2.07, 5.9)], [0, .84, .54], { seed: 5, on: id.flap[s] })
    })
    const w = (y, z, out = 0) => [[X(y), y, z(y) + out], [-X(y), y, z(y) + out]], wall = z => { const [a, b] = w(SEAM, z), [d, c] = w(z === REAR ? TOPB : TOPF, z); return [a, b, c, d] }
    netP(k, wall(FRONT), FN, { seed: 31, on: box, skip: (x, y) => Math.hypot(x, y - 4) < .8 }); netP(k, wall(REAR), RN, { seed: 33, on: box, skip: (x, y) => Math.hypot(x, y - 4.1) < .7 }); netP(k, [q(X(TOPF), TOPF, FRONT(TOPF)), q(-X(TOPF), TOPF, FRONT(TOPF)), q(-X(TOPB), TOPB, REAR(TOPB)), q(X(TOPB), TOPB, REAR(TOPB))], [0, 1, 0], { seed: 35, on: box })
    A.on(k, [0, 2.74, 4.13], [0, .17, .985], () => netP(k, [q(-1.58, .13, -.33), q(1.58, .13, -.33), q(1.58, .13, .33), q(-1.58, .13, .33)], [0, 1, 0], { seed: 41, on: id.front })); A.on(k, [0, 1.87, 5.735], [0, .457, .889], () => netP(k, [q(-1.55, .1, -.38), q(1.55, .1, -.38), q(1.55, .1, .38), q(-1.55, .1, .38)], [0, 1, 0], { seed: 43, on: id.nose, skip: x => Math.abs(Math.abs(x) - 1.12) < .2 }))
    netP(k, [q(1.66, 1.46, 5.9), q(-1.66, 1.46, 5.9), q(-1.66, .88, 5.43), q(1.66, .88, 5.43)], [0, -.6, .78], { seed: 45, on: id.tub }); netP(k, [q(1.66, 2.35, 4.35), q(-1.66, 2.35, 4.35), q(-1.66, 2.25, 5.45), q(1.66, 2.25, 5.45)], [0, 1, .1], { seed: 47, on: id.tub }); netP(k, [q(2.55, DECK, .05), q(-2.55, DECK, .05), q(-2.55, DECK, 2.95), q(2.55, DECK, 2.95)], [0, 1, 0], { seed: 49, on: id.hull }); netP(k, [q(2.5, DECK, 3.0), q(-2.5, DECK, 3.0), q(-1.6, DECK, 4.02), q(1.6, DECK, 4.02)], [0, 1, 0], { seed: 51, on: id.hull })
    for (const s of [1, -1]) { A.on(k, [s * (X(4.42) + .022), 4.42, -3.3], [s, .52, 0], () => tankNumber(k, '501', .42, { m: 'accent', edge: null, on: box })); A.on(k, [s * (HALF + .02), 2.62, -2.3], [s, 0, 0], () => A.wrapMark(k, u.army, .22)) }
    // the N of its battalion: three strokes
    A.on(k, [2.3, 2.262, 5.58], [0, .84, .54], () => plain(k, () => painted(k, id.flap[1], () => { const bar = (a, b, w = .035) => { const d = unit([b[0] - a[0], b[1] - a[1], 0]), e = [-d[1] * w, d[0] * w], P = [[a[0] - e[0], a[1] - e[1]], [b[0] - e[0], b[1] - e[1]], [b[0] + e[0], b[1] + e[1]], [a[0] + e[0], a[1] + e[1]]].map(([x, z]) => [x, .035, z]); A.begin(k, 'accent'); const g = cross(sub(P[1], P[0]), sub(P[2], P[0])); k.quad(...(g[1] > 0 ? P : P.reverse()), [0, 1, 0]) }; bar([.13, -.17], [.1, .17]); bar([.1, .17], [-.1, -.17]); bar([-.1, -.17], [-.13, .17]) })))
  })
  const spot = A.bands({ width: .3, gap: .62, slant: .3, wave: .9, seed: 5 }); rig.main = rig.add('main', rig.node(null, [0, 3.94, -.36]), k => { let r; A.coat(k, { camo: [{ ...spot, grain: .3 }], off: [0, 3, 2] }, () => { r = gunP(k) }); return r })
} }
