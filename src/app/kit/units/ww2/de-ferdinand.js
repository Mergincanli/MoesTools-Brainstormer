// Ferdinand and Elefant, measured on photographs of number 102 and on the drawing that was made of a captured one in 1943. z = 0 is the middle of the six road wheels.
import { rect } from '../../shape.js'
import { sheet } from '../../forms.js'
import * as A from './armour.js'
import { tankNumber } from './de-panther.js'
import { painted } from './rolling.js'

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
/** The hull of both: a narrow tub between the tracks, the wide box above them with its two slanting cheeks in front, the ledge along each side that dips behind the front wheel, and the bolted plates of the nose and the driver's front. */
export function hullP(k) {
  A.prism(k, [[4.3, 2.36], [5.55, 2.24], [5.93, 1.5], [5.42, .86], [-5.1, .86], [-5.44, 1.3], [-5.44, 2.3]], { w: 3.38 })
  const at = (y, f, b) => A.slice([[0, 4.24 - f], [1.6, 4.24 - f], [HALF, 3.0], [HALF, -3.6], [HALF, b], [0, b]], y); A.shell(k, [at(1.98, 0, -5.3), at(2.31, .05, -5.42), at(DECK, .17, -6.02)], { b: .045 })
  // the second plates: bolted on nose and front, six and six, and four and four
  A.on(k, [0, 1.87, 5.735], [0, .457, .889], () => { k.plate(rect(3.14, .8, .03), .1, { b: .025 }); k.one(() => { for (const z of [.25, -.22]) for (let i = 0; i < 6; i++) k.at(1.4 - i * .56, .1, z, () => bolt(k)) }) })
  A.on(k, [0, 2.74, 4.13], [0, .17, .985], () => { k.plate(rect(3.2, .7, .03), .13, { b: .03 }); k.one(() => { for (const [x, z] of [[1.42, .2], [.84, .2], [.28, .2], [-.28, .2], [-1.49, .2], [1.25, -.2], [.72, -.2], [0, -.2], [-1.49, -.2]]) k.at(x, .13, z, () => bolt(k)) }) })
  k.mirror(() => {
    // the round plug in each cheek
    A.on(k, [2.14, 2.74, 3.55], [.79, 0, .613], () => { k.lathe([[.2, 0], [.2, .05], [.16, .08], [0, .08]], { n: 16, hi: [1] }); k.at(0, .08, 0, () => A.brick(k, .22, .02, .04, { m: 'ink' })) })
    // the ledge: level over the front wheel, down behind it, level, and up again at the back; then the flap before the wheel
    const G = [[5.18, 2.45], [4.0, 2.43], [2.95, 1.97], [-3.5, 1.95], [-5.95, 2.25]], S = (a, b, x0, x1) => sheet(k, [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], .05)
    for (let i = 0; i < 4; i++) S(G[i], G[i + 1], i > 1 ? HALF - .05 : 1.68, 2.88); S([5.2, 2.47], [5.9, 2.02], 1.7, 2.89); k.at(2.3, 2.49, 5.14, () => A.brick(k, 1.2, .1, .06)); k.one(() => { for (const x of [1.98, 2.62]) A.on(k, [x, 2.45, 5.27], [0, .84, .54], () => A.brick(k, .26, .05, .16, { foot: true })) })
    k.one(() => { for (let i = 0; i < 7; i++) k.at(2.68, 2.01, 2.5 - i * .95, () => A.brick(k, .06, .07, .22)) })
    // the eyes to tow it by, on the nose and on the back, with their pins
    k.at(1.12, 1.98, 5.86, () => { lx(k, [[.09, .08], [.23, .07], [.23, -.07], [.09, -.08]], { n: 16, hi: [1] }); lx(k, [[.09, .06], [0, .06]], { m: 'ink', n: 10 }); lx(k, [[.09, -.06], [0, -.06]].reverse(), { m: 'ink', n: 10 }); k.at(0, -.02, -.12, () => A.brick(k, .13, .3, .2)); k.at(.12, .04, -.02, () => k.rod(.05, .42, { axis: 'x', n: 7, m: 'main' })) })
    k.at(1.28, 1.42, -5.52, () => { lx(k, [[.08, .08], [.21, .07], [.21, -.07], [.08, -.08]], { n: 14, hi: [1] }); lx(k, [[.08, .06], [0, .06]], { m: 'ink', n: 8 }) })
  })
  // the hood over the air outlet, under the overhang of the back
  A.prism(k, [[-5.5, 2.5], [-5.86, 2.88], [-6.02, 2.72], [-6.08, 1.98], [-5.88, 1.72], [-5.4, 1.66]], { w: 2.1, b: .04 }); k.at(0, 1.72, -5.66, () => A.brick(k, 1.9, .06, .34, { m: 'ink' }))
}
/** What lies on the hull before the box. mg: the ball of a machine gun in a square block on the right, as rebuilt in 1944, and the raised frames round the gratings. */
export function deckP(k, { mg = true } = {}) {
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
  k.at(.56, 2.33, 4.86, () => { A.spareTrack(k, 3, link(false), 1.1, .23, { bar: false, along: 'z' }); k.one(() => { for (const z of [-.23, .23]) k.at(0, .16, z, () => A.prism(k, [[-.05, 0], [.05, 0], [.02, .2], [-.02, .2]], { w: .1, m: 'frame', b: 0 })) }) }); k.at(-.62, 2.36, 4.72, () => k.at(-.36, 0, 0, () => k.rod(.03, .7, { axis: 'x', n: 6, m: 'frame' })))
}

// ---------------------------------------------------------------- the box and its gun
/** The box at the back, its four walls leaning in, 28 degrees at the sides; its roof rises to the back. */
export function boxP(k) {
  A.prism(k, [[FRONT(SEAM), SEAM, wallX(SEAM)], [FRONT(TOPF), TOPF, wallX(TOPF)], [REAR(TOPB), TOPB, wallX(TOPB)], [REAR(SEAM), SEAM, wallX(SEAM)]], { b: .045 })
}
/** What sits on the box. cupola: the ring of periscopes of 1944 instead of the first flat hatch. */
export function fittingsP(k, { cupola = true } = {}) {
  const roof = (x, z, fn, turn) => k.at(x, TOPF + (FRONT(TOPF) - z) * (TOPB - TOPF) / (FRONT(TOPF) - REAR(TOPB)), z, fn, turn), side = (s, y, z, fn) => A.on(k, [s * wallX(y), y, z], [s, .52, 0], fn), rear = (x, y, fn) => A.on(k, [x, y, REAR(y)], RN, fn)
  // the frame with eight bolts round the ball of the gun, and the strips that keep the rain from it
  A.on(k, [0, 4.0, FRONT(4.0)], FN, () => { k.plate([[-.5, -.76], [.5, -.76], [.84, -.42], [.84, .42], [.56, .8], [-.56, .8], [-.84, .42], [-.84, -.42]], .16, { b: .035 }); k.lathe([[.7, .15], [.7, .2], [.62, .22], [.58, .16]], { n: 26, hi: [1] }); k.one(() => { for (const [x, z] of [[.68, .5], [.72, 0], [.6, -.52], [.3, .7], [.2, -.68]]) for (const s of [1, -1]) k.at(x * s, .16, z, () => bolt(k, .075)) }) })
  k.mirror(() => k.tube([[.84, 3.72, FRONT(3.72) + .03], [1.9, 3.5, FRONT(3.5) + .03], [2.3, 3.2, FRONT(3.2) + .03]], .03, { n: 4, m: 'main', step: 1 }))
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
