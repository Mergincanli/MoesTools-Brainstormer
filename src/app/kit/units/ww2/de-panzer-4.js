// The Panzer IV family, from measured plans and museum pieces. z = 0 is the middle of the turret ring, one metre is 1.7. +X is the left side.
// The big parts are made to be used again: gear4, tub4, box4, engine4, fenders4, hull4 (all of those), deck4, skirts4, turret4, turretKit4, cupola4, bin4, turretSkirt4, jacket4, gunShort4, gunLong4.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { panel, plain, stencil } from './rolling.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, from 1943 on. */
export const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
/** The dark grey of the first years. panel: a shade darker, trim: wood. */
export const GREY = { ...STEEL, main: '#656d74', panel: '#565e65', trim: '#8a6a48' }
/** The brown-yellow of Africa, with patches of grey-green. */
export const AFRICA = { main: '#bd9a5e', panel: '#8e8c66', trim: '#8a6a48' }

// ================================================================ what it runs on
/** One link of its 40 cm track. */
export const link4 = A.castLink({ guides: 1, pockets: 3 })
/** The small double road wheel: a ribbed dish with a bolted hub cap. */
export function wheel4(k, r = .4, { ribs = true, twin = true } = {}) {
  const h = .22, q = r - .095, X = (p, o) => k.lathe(p, { axis: 'x', n: 13, ...o })
  X([[r - .01, .05], [r, h - .025], [r - .02, h], [q, h]], { m: 'rubber' }); if (twin) { X([[q, -h], [r - .02, -h], [r, -.05]], { m: 'rubber', n: 12 }); X([[0, .05], [r - .02, .05]], { m: 'rubber', n: 6 }); X([[0, -h + .01], [q, -h + .01]], { m: 'frame', n: 7 }) }
  // the dish with eight soft ribs around the hub cap
  k.one(() => {
    X([[q, h - .005], [q * .93, h + .012], [q * .84, h - .055], [q * .5, h - .04], [q * .5, h + .03], [q * .42, h + .06], [0, h + .05]], { m: 'main', hi: [0, 4] }); if (!ribs) return; A.begin(k, 'main'); const I = [1, 0, 0]
    for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2, S = Math.sin(t), C = Math.cos(t), P = (x, y, z) => [x, y * C - z * S, y * S + z * C], y0 = q * .48, y1 = q * .84, o = h - .06, e = h + .005, f = h - .04, d = .022; k.quad(P(e, y0, -d), P(f, y1, -d), P(f, y1, d), P(e, y0, d), undefined, I); k.quad(P(o, y0, -d), P(o, y1, -d), P(f, y1, -d), P(e, y0, -d), undefined, I); k.quad(P(e, y0, d), P(f, y1, d), P(o, y1, d), P(o, y0, d), undefined, I) }
  })
}
/** A return roller with its tyre. */
export const roller4 = (k, r = .215) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 12, ...o }); X([[r, -.17], [r, .15], [r - .02, .17], [r - .055, .17]], { m: 'rubber' }); X([[r - .055, .165], [r - .07, .13], [r * .45, .14], [r * .42, .21], [r * .3, .23], [0, .23]], { m: 'main', hi: [3] }); X([[0, -.17], [r, -.17]], { m: 'frame', n: 7 }) }
/** The same, all of steel with spokes, from the end of 1943. */
const steelRoller4 = (k, r = .215) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 12, ...o }); X([[r, -.15], [r, .15], [r - .05, .16], [r - .05, .06]], { m: 'main', hi: [1] }); X([[r - .05, .08], [0, .08]], { m: 'ink', n: 7 }); X([[r * .45, .07], [r * .42, .19], [0, .2]], { m: 'main', n: 8, hi: [1] }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.11, 0, 0, () => k.at(0, r * .6, 0, () => A.brick(k, .04, r * .5, .05)), [i / 5 * PI * 2, 0, 0]) }) }
/**
 * The running gear of a Panzer IV, measured: eight small wheels in four sprung pairs, the drive wheel in front.
 * rollers: 'rubber', 'steel' (from the end of 1943) or 'hidden' (a plain one, behind side plates), count: 4 or 3 (the last ones), z: moves all of it, wheel(k, r): another road wheel. sprocket: 'open' (six spokes) or 'late' (thin spokes in six pairs).
 */
export const gear4 = (rig, { z = 0, w = .68, rollers = 'rubber', count = 4, wheel = wheel4, sprocket = 'open' } = {}) => {
  const at = Array.from({ length: 8 }, (_, i) => 3.19 - i * .8595 + z), y = .54, late = sprocket === 'late'
  return A.gear(rig, {
    half: 2.09, w, pitch: .204, in: .05, link: link4, sag: .02, road: [{ at, y, r: .4, look: wheel }],
    sprocket: { at: [4.16 + z, 1.24], r: .55, look: k => A.spoked(k, .55, { x: [.14, .26], rows: [-.18, .2], n: 14, teeth: 20, spokes: 6, arm: late ? .045 : .13, pair: late ? .068 : 0, hub: .46, rim: .12, bolts: late ? 12 : 10, dome: late ? .04 : .1, tooth: .08 }) },
    idler: { at: [-4.03 + z, 1.02], r: .5, look: k => A.spoked(k, .5, { x: [-.1, .18], spokes: 7, arm: .08, hub: .28, rim: .075, bolts: 0, dome: .1 }) },
    rollers: { at: (count === 3 ? [2.53, .1, -2.35] : [2.53, .96, -.69, -2.35]).map((q, i) => [q + z, 1.53 - i * .02]), r: .215, look: rollers === 'hidden' ? k => k.lathe([[0, -.17], [.215, -.17], [.215, .16], [0, .18]], { axis: 'x', m: 'frame', n: 8 }) : rollers === 'steel' ? steelRoller4 : roller4 },
    // each pair hangs on one bracket with a leaf spring; beside it a stop for the arm
    still: k => { for (let i = 0; i < 4; i++) { const c = (at[i * 2] + at[i * 2 + 1]) / 2; k.at(-.3, 0, c, () => { A.prism(k, [[-.24, 1.1], [.24, 1.1], [.17, .5], [-.17, .5]], { m: 'main', w: .24, b: .03 }); k.at(.12, .72, 0, () => k.lathe([[.17, 0], [.17, .08], [.1, .12], [0, .12]], { axis: 'x', n: 10, m: 'frame' })); for (const s of [1, -1]) k.at(.05, .6, s * .2, () => A.brick(k, .14, .12, .42, { m: 'frame' }), [s * .2, 0, 0]); k.at(-.02, 1.05, .52, () => A.brick(k, .16, .26, .16, { m: 'main' })) }) } },
  })
}

// ================================================================ the hull
/** The tub between the tracks: only its nose takes the camouflage, its sides lie in the shade behind the wheels. */
export function tub4(k) {
  A.prism(k, [[3.2, 2.13], [4.7, 1.71], [4.71, 1.62], [4.5, .93], [3.8, .67], [3.2, .67]], { w: 3.17, b: .045 })
  plain(k, () => A.prism(k, [[3.3, 2.05], [3.3, .67], [-3.85, .67], [-4.16, .86], [-4.2, 1.42], [-4.05, 2.12]], { w: 3.165, b: .03 }))
}
/** The fighting compartment above it: upright front plate, sides that widen to the back. wide: half its width. The roof falls to the front. */
export const FRONT4 = 3.12
const roof4 = (x, z) => 2.86 - Math.max(0, z - 2.02) * .135
export const box4 = k => A.shell(k, [A.slice([[0, 3.12], [1.62, 3.12], [1.93, 2.02], [2.06, 1.4], [2.06, -1.52], [0, -1.52]], 2.11), A.slice([[0, 3.0], [1.62, 3.0], [1.92, 2.02], [2.06, 1.4], [2.06, -1.52], [0, -1.52]], roof4)], { b: .05, floor: false })
/** The engine compartment: its sides lean in below, over the air slots. */
const ENGINE4 = [[2.11, 1.8, -4.02], [2.5, 2.04, -4.0], [2.78, 2.0, -3.86]]
export function engine4(k, { slots = true } = {}) {
  A.shell(k, ENGINE4.map(([y, x, z], i) => A.slice([[0, -1.46], [x, -1.46], [x, z + (i ? .16 : .1)], [x - .16, z], [0, z]], i === 2 ? (_, q) => 2.84 + (q + 1.46) * .03 : y)), { b: .045, floor: false })
  // the air slots under the edge, in four bays
  if (slots) k.mirror(() => { const [a, b] = ENGINE4, W = [[a[1], a[0], -1.6], [a[1], a[0], -3.86], [b[1], b[0], -3.86], [b[1], b[0], -1.6]]; A.onWall(k, W, .5, .52, () => { k.plate(rect(2.2, .38), .02, { m: 'ink', b: 0 }); k.one(() => { for (const x of [-1.08, -.54, 0, .54, 1.08]) k.at(x, .03, 0, () => A.brick(k, .07, .06, .42)); for (const z of [-.19, .19]) k.at(0, .03, z, () => A.brick(k, 2.24, .06, .05)) }) }) })
}
/** The track guards: flat, bent down in front and at the back, with hinged flaps. shade: no camouflage on the flat part, which side plates hide. */
export function fenders4(k, { shade = false } = {}) {
  const mid = () => A.prism(k, [[4.18, 2.13], [4.18, 2.07], [-4.1, 2.07], [-4.1, 2.13]], { w: .87, b: .015 })
  k.mirror(() => {
    k.at(2.015, 0, 0, () => {
      A.prism(k, [[4.16, 2.13], [4.78, 1.99], [5.06, 1.55], [5.02, 1.52], [4.75, 1.94], [4.16, 2.07]], { w: .87, b: .015 }); shade ? plain(k, mid) : mid(); A.prism(k, [[-4.08, 2.13], [-4.98, 1.64], [-4.96, 1.59], [-4.08, 2.07]], { w: .87, b: .015 })
      plain(k, () => k.at(.42, 2.05, .04, () => A.brick(k, .035, .13, 8.3))); k.one(() => { for (const x of [-.26, .26]) { k.at(x, 2.0, 4.8, () => A.brick(k, .22, .06, .1), [.5, 0, 0]); k.at(x, 2.13, -4.12, () => A.brick(k, .14, .06, .14)) } })
    })
  })
}
/** The whole hull. box, engine, fenders, slots (the air slots in the sides): false leaves that part out, for a casemate, an open top or what side plates hide. */
export function hull4(k, { box = true, engine = true, fenders = true, slots = true } = {}) { tub4(k); if (box) box4(k); if (engine) engine4(k, { slots }); if (fenders) fenders4(k, { shade: fenders === 'shade' }) }
/** Puts fn on the front slope of the nose at x and z. */
export const onNose = (k, x, z, fn, up) => A.on(k, [x, 2.13 - (z - 3.2) * .28, z], [0, .963, .27], fn, up)
/** On the plate below it, that leans in. */
export const onChin = (k, x, y, fn, up) => A.on(k, [x, y, 4.71 - (1.62 - y) * .305], [0, -.29, .957], fn, up)
/** On the driver's plate. */
export const onFront = (k, x, y, fn, up) => A.on(k, [x, y, 3.12 - (y - 2.11) * .17], [0, .168, .986], fn, up)
/** On the side of the fighting compartment (left, x above 0) at z; dy: from the fender up. */
export const onSide = (k, z, y, fn, up) => A.on(k, [z > 1.4 ? (z > 2.02 ? lerp(1.93, 1.62, (z - 2.02) / 1.1) : lerp(2.06, 1.93, (z - 1.4) / .62)) : 2.06, y, z], [1, 0, z > 1.4 ? (z > 2.02 ? .28 : .21) : 0], fn, up)

/** The two hatches over the brakes with their domes, the bolted plate between them, the towing brackets and what both sides of the nose have. */
export function nose4(k, { plate = true } = {}) {
  k.mirror(() => {
    onNose(k, 1.12, 3.98, () => { k.plate(A.oblong(.56, .9, .12), .045, { b: .015 }); k.at(0, .04, -.16, () => k.lathe([[.17, 0], [.15, .09], [.08, .155], [0, .17]], { n: 10, soft: true })); k.at(0, .05, .42, () => A.brick(k, .34, .05, .24)) })
    onChin(k, 1.24, 1.42, () => { A.brick(k, .42, .08, .34, { foot: true }); for (const x of [-.12, .12]) k.at(x, .16, 0, () => A.brick(k, .06, .26, .24)); k.at(-.2, .2, 0, () => k.rod(.04, .4, { axis: 'x', m: 'metal', n: 6 })) })
  })
  if (plate) onNose(k, 0, 3.98, () => { k.plate(A.oblong(1.06, 1.02, .08), .03, { b: .012 }); k.one(() => { for (let i = 0; i < 5; i++) for (const z of [-.45, .45]) k.at(-.44 + i * .22, .03, z, () => k.lathe([[.035, 0], [0, .035]], { n: 4 })) }) })
}
/** The driver's visor (left), the machine gun (right). bolted: the extra plate of 1942-43 with its bolts lies on the front. */
export function face4(k, { bolted = false } = {}) {
  onFront(k, .61, 2.32, () => { k.plate(A.oblong(.8, .34, .05), .1, { b: .03 }); k.at(0, .11, .05, () => { k.at(0, .06, .07, () => A.brick(k, .82, .16, .14)); k.at(0, .03, -.06, () => A.brick(k, .62, .02, .07, { m: 'ink' })); k.at(0, .04, -.14, () => A.brick(k, .7, .1, .08)) }) })
  onFront(k, -1.02, 2.42, () => A.ballMount(k, { r: .3, hood: true, gun: .62, lean: .17 }))
  if (bolted) onFront(k, .0, 2.62, () => { k.plate(rect(3.1, .3), .05, { b: .02 }); k.one(() => { for (let i = 0; i < 8; i++) k.at(-1.4 + i * .4, .05, .0, () => k.lathe([[.04, 0], [0, .05]], { n: 4 })) }) })
}
/** The two crew hatches in front of the turret. */
export const hatches4 = k => k.mirror(() => k.at(1.14, roof4(0, 2.3) + .005, 2.3, () => { k.plate(A.oblong(.94, .94, .14, 1), .05, { b: 0 }); k.at(0, .05, 0, () => k.plate(A.oblong(.82, .82, .12, 1), .08, { b: .03 })); k.at(.1, .13, -.08, () => k.lathe([[.17, 0], [.16, .03], [0, .03]], { n: 9 })); k.one(() => { for (const x of [-.24, .24]) { k.at(x, .15, .28, () => A.brick(k, .11, .05, .36)); k.at(x, .11, .48, () => A.brick(k, .2, .12, .09)) } }) }, [.12, 0, 0]))
/** The engine deck: two large lids with slats, the small box over the filler, caps and hinges. */
export function engineDeck4(k) {
  const D = (x, z, fn) => k.at(x, 2.845 + (z + 1.46) * .03, z, fn, [-.03, 0, 0])
  D(-1.22, -2.62, () => { k.plate(rect(1.36, 2.08, .05), .045, { b: .015 }); k.at(0, .04, .16, () => A.louvre(k, .7, 1.2, { n: 8, cross: 1, rim: .07 })); k.at(.44, .05, -.05, () => A.handle(k), [0, PI / 2, 0]) }); D(.78, -2.78, () => { k.plate(rect(1.86, 1.76, .05), .045, { b: .015 }); k.at(.34, .04, -.2, () => A.louvre(k, .7, 1.2, { n: 8, cross: 1, rim: .07 })); k.at(-.46, .04, .3, () => { k.plate(rect(.36, .62, .05), .11, { b: .03 }) }) })
  k.one(() => { for (const z of [-1.95, -2.65, -3.3]) D(-1.86, z, () => k.at(0, .05, 0, () => A.brick(k, .2, .08, .14))) }); D(1.4, -1.66, () => A.roundHatch(k, .16, { grip: false, hinge: null })); D(-.1, -1.72, () => A.handle(k, .3))
}
/** The back: the big muffler across it, the small upright one of the generator (small: false leaves it off), the towing bracket, a lamp. */
export function back4(k, { small = true } = {}) {
  k.at(-.42, 1.86, -4.42, () => { k.lathe([[0, -.94], [.2, -.94], [.27, -.86], [.27, .86], [.2, .94], [0, .94]], { axis: 'x', m: 'frame', n: 14, hi: [1, 3] }); for (const x of [-.66, .3]) k.lathe([[.28, x], [.295, x], [.295, x + .08], [.28, x + .08]], { axis: 'x', m: 'main', n: 12 }); k.tube([[-.1, .2, 0], [-.1, .34, -.04], [-.12, .44, -.12]], .085, { m: 'frame', n: 8, step: 2 }); for (const x of [-.62, .34]) k.at(x, -.24, .1, () => A.brick(k, .3, .16, .3)) })
  if (small) k.at(.84, 1.5, -4.32, () => { k.lathe([[0, 0], [.17, 0], [.2, .05], [.2, .5], [.17, .56], [0, .56]], { n: 12, m: 'frame', hi: [1, 3] }); k.at(.3, .26, .04, () => A.brick(k, .22, .24, .16)); for (const y of [.14, .4]) k.at(0, y, .02, () => A.brick(k, .44, .05, .36)) })
  A.on(k, [0, 1.16, -4.18], [0, 0, -1], () => { k.plate(rect(3.1, .5), .05, { b: .02 }); k.one(() => { for (let i = 0; i < 5; i++) for (const z of [.2, -.2]) k.at((i - 2) * .7, .05, z, () => k.lathe([[.03, 0], [0, .035]], { n: 4 })) }); k.at(0, .05, -.06, () => { k.plate(rect(1.1, .3, .04), .08, { b: .02 }); for (const x of [-.1, .1]) k.at(x, .2, 0, () => A.brick(k, .06, .28, .24)); k.at(-.16, .24, 0, () => k.rod(.045, .32, { axis: 'x', m: 'metal', n: 6 })) }) })
  k.mirror(() => A.on(k, [1.24, 1.2, -4.22], [0, 0, -1], () => { k.lathe([[.17, 0], [.15, .14], [.11, .2], [.11, .3], [0, .3]], { n: 9, m: 'main', hi: [3] }) })); A.on(k, [-.62, 2.36, -4.03], [0, 0, -1], () => { k.at(-.12, .06, 0, () => A.brick(k, .16, .12, .12)); k.at(0, .08, 0, () => k.rod(.13, .1, { axis: 'y', n: 12 })) })
  k.at(1.9, 2.13, -4.24, () => { k.lathe([[.07, 0], [.07, .16], [0, .17]], { n: 8, m: 'frame' }) })
}
/** The half-round case on the left side, before the spare wheels. */
const case4 = (k, z) => onSide(k, z, 2.68, () => k.loft([{ y: 0, p: rect(.34, .36, .02) }, { y: .1, p: rect(.34, .36, .02) }, { y: .2, p: rect(.2, .36, .02) }]))
/**
 * Everything else on the hull. style: 'early' (1941-42: two lamps, vision ports in the sides, shovels and the aerial's trough on the right) or 'late' (1943 on: one lamp, spare links on the nose, spare wheels on the left).
 * links: rows of spare links on the nose (0, 1: only the chin, 2). aerial: true for the mast at the back. small: the generator's muffler. wheels: the rack with two spare wheels. tools: true, 'few' (only what shows beside side plates) or false.
 */
export function deck4(k, { style = 'late', links = style === 'late' ? 2 : 0, small = true, wheels = style === 'late', bolted = false, box = true, tools = true } = {}) {
  const late = style === 'late', F = (x, z, fn, turn = 0) => k.at(x, 2.13, z, fn, [0, turn, 0])
  nose4(k, { plate: links < 2 }); if (box) { face4(k, { bolted }); hatches4(k) } engineDeck4(k); back4(k, { small })
  if (links > 1) onNose(k, 0, 3.86, () => A.spareTrack(k, 7, link4, .66, .206))
  if (links) onChin(k, 0, 1.42, () => A.spareTrack(k, 9, link4, .66, .206))
  // lamps
  F(1.86, 3.72, () => A.lamp(k, .16, { foot: .22, cover: late })); if (!late) { F(-1.86, 3.5, () => A.lamp(k, .16, { foot: .22, cover: false })); F(2.16, 4.1, () => A.notek(k)) }
  if (!tools) return
  if (tools === 'few') { F(1.98, 3.08, () => A.tool(k, 'extinguisher', .9), .3); F(-2.2, 3.2, () => A.tool(k, 'sledge', .85)); F(-2.24, .9, () => A.tool(k, 'jack', .95), PI) } else if (late) {
    // left: extinguisher, cutters, rods for the barrel; right: jack, its block, crank, hammer and axe
    F(1.98, 3.08, () => A.tool(k, 'extinguisher', .9), .3); if (box) F(2.22, 2.3, () => A.tool(k, 'cutter', .9)); F(2.28, -2.6, () => A.tool(k, 'bar', .9)); F(-2.2, 3.2, () => A.tool(k, 'sledge', .85)); F(-2.26, 1.6, () => A.tool(k, 'jack', .95), PI); F(-2.2, .2, () => A.tool(k, 'block', .8)); F(-2.24, -2.6, () => A.tool(k, 'crank', .9)); F(-1.9, 2.62, () => A.tool(k, 'axe', .8), -.28)
  } else {
    // right, as on the maker's photo: bars, the jack, three pairs of spare shoes, the wooden trough for the aerial along the edge; left: extinguisher, cutter, bar, the rods for the barrel, two boxes and a case
    F(-2.0, 2.55, () => A.tool(k, 'bar', .85), -.27); F(-2.27, .62, () => A.tool(k, 'jack', .95), PI); F(-2.24, -3.3, () => A.tool(k, 'crank', .85))
    for (const z of [-.75, -1.6, -2.45]) F(-2.26, z, () => { k.at(0, .06, 0, () => { for (const q of [-.5, .5]) k.at(0, 0, q * .204, () => link4(k, .62, .204)) }, [PI, 0, 0]); k.one(() => { for (const x of [-.24, .24]) k.at(x, .06, 0, () => A.brick(k, .05, .08, .46)) }) }, PI / 2)
    k.at(-2.14, 2.7, -.85, () => { A.brick(k, .13, .13, 3.4, { m: 'trim' }); for (const z of [-1.5, -.5, .5, 1.5]) k.at(.01, 0, z, () => A.brick(k, .16, .17, .06)) })
    A.on(k, [2.05, 2.66, -2.72], [1, 0, 0], () => A.tool(k, 'rods', .9), [0, 0, 1])
    if (box) { for (const z of [2.0, 1.7]) onSide(k, z, 2.56, () => k.box(.26, .16, .48, { foot: true, b: .03 })); case4(k, 1.38) }
    F(2.0, 3.06, () => A.tool(k, 'extinguisher', .9), .28); F(2.26, 1.9, () => A.tool(k, 'cutter')); F(2.26, .3, () => A.tool(k, 'bar')); F(2.24, -2.0, () => A.tool(k, 'wrench')); F(2.22, -3.2, () => A.tool(k, 'sledge', .8))
    if (box) k.mirror(() => onSide(k, 2.52, 2.4, () => { k.plate(A.oblong(.54, .3, .05), .07, { b: .03 }); k.at(0, .075, 0, () => A.brick(k, .22, .02, .03, { m: 'ink' })) }))
  }
  if (wheels && box) case4(k, 1.08)
  if (wheels) k.at(2.24, 2.13, .02, () => { k.at(0, .24, 0, () => A.brick(k, .4, .48, 1.72)); for (const z of [.43, -.43]) k.at(.02, .5, z, () => wheel4(k, .4, { ribs: false, twin: false })) })
}
/**
 * The thin plates that hang along both sides, on a rail with arms. bays: which of the five plates are there on the left and on the right (from the front), drop: how far each hangs down.
 * draw(k, corners) paints one plate; without it they are flat sheets with a cut front corner. mesh: wire instead (the last Ausf. J).
 */
export function skirts4(k, { left = [0, 1, 2, 3, 4], right = left, y0 = .98, y1 = 2.66, x = 2.74, mesh = false } = {}) {
  const Z = [4.1, 2.42, .78, -.88, -2.54, -4.2]
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    // the rail, and the arms that hold it
    k.at(x - .06, y1 - .1, -.05, () => A.brick(k, .05, .07, 8.1, { m: 'main' })); k.one(() => { for (const z of [3.3, 1.7, 0, -1.7, -3.4]) k.at((2.0 + x) / 2 - .02, y1 - .07, z, () => A.brick(k, x - 1.98, .05, .09), [0, 0, 0]); for (const z of [3.2, 1.5, -.2, -1.9, -3.6]) k.at(x - .16, 2.03, z, () => A.brick(k, .3, .045, .07)) })
    for (const i of s > 0 ? left : right) {
      const a = Z[i] - (i ? .015 : 0), b = Z[i + 1] + .015, P = i ? [[a, y1], [a, y0], [b, y0], [b, y1]] : [[a - .34, y1], [a, y1 - .2], [a, y0 + .78], [a - .62, y0], [b, y0], [b, y1]]
      if (i === 4) P.splice(2, 1, [b + .3, y0], [b, y0 + .3])
      k.at(x + (i % 2 ? .012 : 0), 0, 0, () => { if (mesh) k.clear(() => A.prism(k, P, { w: .03, b: 0, m: 'frame' }), { cells: .16, full: .5 }); else A.prism(k, P, { w: .05, b: .014 }) })
      k.one(() => { for (const z of [a - .3, b + .3]) if (i || z < 3.6) k.at(x + .03, y1 - .02, z, () => A.brick(k, .06, .14, .1)) })
    }
  }, [0, 0, 0], [s, 1, 1])
}

// ================================================================ the turret. y = 0 is the hull roof
const BASE4 = [[0, 1.53], [1.06, 1.53], [1.56, .62], [1.69, -.1], [1.34, -1.39], [.98, -1.7], [.5, -1.9], [0, -1.95]], TOP4 = [[0, 1.36], [1.16, 1.36], [1.17, 1.3], [1.17, -.05], [.86, -1.34], [.62, -1.55], [.32, -1.66], [0, -1.68]]
const ridge4 = (x, z) => 1.01 - Math.max(0, z + .05) * .085, MID4 = BASE4.map((p, i) => (i === 1 ? [1.34, 1.45] : i === 2 ? [1.37, 1.4] : i ? [lerp(p[0], TOP4[i][0], .47), lerp(p[1], TOP4[i][1], .47)] : [0, 1.45]))
/** Its six-sided turret with the leaning walls, the bent back and the roof that falls to the front. */
export function turret4(k) { k.lathe([[1.6, -.03], [1.6, .05]], { n: 26, m: 'frame' }); A.shell(k, [A.slice(BASE4, .04), A.slice(MID4, .485), A.slice(TOP4, ridge4)], { b: .045, floor: false }) }
/** A wall of the turret for A.onWall: 2 the front half of the side, 3 the back half, 4 to 6 round the back. */
export const wall4 = i => [[BASE4[i][0], .04, BASE4[i][1]], [BASE4[i + 1][0], .04, BASE4[i + 1][1]], [TOP4[i + 1][0], 1.01, TOP4[i + 1][1]], [TOP4[i][0], ridge4(0, TOP4[i][1]), TOP4[i][1]]]
/** The commander's drum: a wide belt with five shutters between two rings. lid: 'double' (two halves, to 1943) or 'single' (one round lid that swings aside). mg: the rail for a machine gun. */
export function cupola4(k, { lid = 'double', mg = false, open = false } = {}) {
  k.lathe([[.72, 0], [.72, .06], [.67, .08], [.735, .18], [.735, .33], [.71, .37], [.64, .39], [.64, .5], [.6, .52], [.5, .52]], { n: 22, hi: [1, 4, 7] })
  k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(0, .265, 0, () => k.at(0, 0, .725, () => { A.brick(k, .38, .035, .03, { m: 'ink' }) }), [0, a, 0]); for (const d of [-.31, .31]) k.at(0, .24, 0, () => k.at(0, 0, .73, () => A.brick(k, .035, .21, .03, { m: 'frame' })), [0, a + d, 0]) } })
  if (mg) k.lathe([[.76, .4], [.8, .4], [.8, .44], [.76, .44], [.76, .4]], { n: 20, m: 'frame', hi: [2] })
  if (lid === 'double') for (const s of [1, -1]) k.at(0, .5, 0, () => k.plate([[.02, -.48], [.3, -.4], [.47, -.15], [.47, .15], [.3, .4], [.02, .48]].map(([x, z]) => [s * x, z]), .055, { b: .02 }))
  else if (open) k.at(-.1, .56, -.56, () => k.lathe([[.5, 0], [.5, .05], [.45, .08], [0, .08]], { n: 20, hi: [1] }), [-1.25, .3, 0])
  else k.at(0, .5, 0, () => { k.lathe([[.5, 0], [.5, .04], [.45, .075], [0, .085]], { n: 20, hi: [1] }); k.at(-.3, .1, -.3, () => A.brick(k, .14, .09, .4), [0, .8, 0]); k.at(.1, .08, .16, () => A.handle(k)) })
}
/** The box for kit on the back of the turret. */
export function bin4(k) {
  const ring = (y, d) => A.slice([[0, -1.6], [.98 - d, -1.36], [.98 - d, -2.42], [.74 - d, -2.78 + d], [.36, -2.94 + d], [0, -2.98 + d]], y)
  A.shell(k, [ring(.13, .05), ring(.2, 0), ring(.8, 0)], { b: 0 }); A.shell(k, [ring((x, z) => .79 + (z + 2.98) * .09, -.03), ring((x, z) => .87 + (z + 2.98) * .09, -.03)], { b: .03 }); k.one(() => { for (const x of [-.5, .5]) k.at(x, .74, -2.9, () => A.brick(k, .1, .22, .1, { m: 'frame' }), [0, x > 0 ? -.4 : .4, 0]) })
}
/**
 * What the turret carries. ports: the vision ports in the sides ('all' in front and in the doors: to 1942, 'door': only in the doors, none). front: ports in the front plate (2 to 1942, 1 later). lid, mg: of the cupola. hatch: a small round signal port in the roof. bin: the box behind.
 */
export function turretKit4(k, { ports = 'all', front = 2, lid = 'double', mg = false, bin = true, doors = true, signal = true, open = false } = {}) {
  k.at(.0, 1.0, -1.02, () => cupola4(k, { lid, mg, open })); k.at(-.42, 1.0 - .03, .42, () => { k.lathe([[.23, 0], [.23, .04], [.2, .055], [0, .055]], { n: 14, hi: [1] }) }, [.085, 0, 0])
  if (signal) k.at(.62, 1.0, -.28, () => A.roundHatch(k, .2, { grip: false, hinge: null }))
  k.at(0, .97, .72, () => A.brick(k, .04, .14, .05, { m: 'frame' }))
  for (const s of [1, -1]) if (front > 1 || s > 0) A.on(k, [s * .96, .56, 1.47], [0, .17, .98], () => k.at(0, 0, 0, () => A.prism(k, [[-.18, 0], [-.1, .13], [.1, .13], [.18, 0]], { w: .26, b: .02 }), [0, 0, 0]))
  k.mirror(s => {
    A.on(k, [1.14, .9, 1.06], [1, .5, .1], () => { k.at(0, .03, 0, () => A.brick(k, .2, .06, .16)); k.at(0, .1, 0, () => k.rod(.045, .14, { axis: 'x', m: 'main', n: 6 })) })
    if (ports === 'all') A.onWall(k, wall4(2), .36, .5, () => { k.plate(A.oblong(.5, .3, .05), .08, { b: .04 }); k.at(0, .082, -.02, () => A.brick(k, .2, .02, .03, { m: 'ink' })) })
    if (doors) A.onWall(k, wall4(3), .5, .52, () => {
      // two leaves, hinged at their outer edges
      for (const d of [1, -1]) k.at(d * .27, 0, 0, () => { k.plate(A.oblong(.52, .76, .1), .06, { b: .02 }); if (ports !== 'none') k.at(0, .05, .03, () => k.plate(rect(.27, .24, .04), .08, { b: .035 })) }); k.one(() => { for (const x of [-.5, .5]) for (const z of [-.24, .24]) k.at(x, .06, z, () => A.brick(k, .12, .07, .14)) }); k.at(0, .05, .43, () => A.brick(k, 1.0, .06, .04))
    })
    k.at(1.1, 1.0, -.62, () => k.tube([[0, 0, .3], [.02, .1, .3], [.02, .1, -.3], [0, 0, -.3]], .025, { n: 4, step: 1, m: 'main' }), [0, .25, 0])
    A.onWall(k, wall4(4), .5, .62, () => k.lathe([[.12, 0], [.11, .05], [0, .07]], { n: 10 }))
  })
  if (bin) bin4(k)
}
/** The curved plates around the turret of 1943 on, with a double door on each side. number: painted on them. */
export function turretSkirt4(k, { number = '', army = 'de', red = false } = {}) {
  const half = [[1.12, 1.66], [1.62, 1.6], [1.74, 1.5], [1.92, .55], [2.03, -.22], [1.9, -.98], [1.72, -1.52], [1.38, -2.34], [1.0, -2.74], [.46, -2.98], [0, -3.04]], y0 = .1, y1 = .92, th = .05
  const path = [...half, ...half.slice(0, -1).reverse().map(([x, z]) => [-x, z])], inner = path.map(([x, z], i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [x + d[1] / l * th, z - d[0] / l * th] })
  const top = i => (i === 0 || i === path.length - 1 ? y1 - .16 : y1), lean = i => (i < 3 || i > path.length - 4 ? -.12 : 0)
  k.one(() => skin(k, path.map((p, i) => [[p[0], y0, p[1]], [p[0], top(i), p[1] + lean(i)], [inner[i][0], top(i), inner[i][1] + lean(i)], [inner[i][0], y0, inner[i][1]]]), { hi: [1], by: [0, 1, 0] }))
  const id = k.piece, wall = (i, s = 1) => [[half[i][0] * s, y0, half[i][1]], [half[i + 1][0] * s, y0, half[i + 1][1]], [half[i + 1][0] * s, y1, half[i + 1][1]], [half[i][0] * s, y1, half[i][1]]]
  k.mirror(() => {
    // the leaves of the door lie on it, with their hinges
    for (const [i, u, h] of [[4, .5, .4], [5, .42, -.24]]) A.onWall(k, wall(i), u, .5, () => { k.plate(rect(i === 4 ? .74 : .5, .74, .03), .035, { b: .012 }); k.one(() => { for (const z of [-.26, .26]) k.at(h > 0 ? .36 : -.24, .04, z, () => A.brick(k, .16, .05, .08)) }) }); A.onWall(k, wall(5), .12, .42, () => k.at(0, .04, 0, () => A.brick(k, .05, .07, .16, { m: 'metal' })))
    // the arms that hold it to the roof
    k.one(() => { for (const [x0, z0, x1, z1] of [[1.1, .95, 1.8, 1.2], [1.12, .2, 1.98, .22], [.8, -1.1, 1.74, -1.36], [.3, -1.6, .86, -2.8]]) { const l = Math.hypot(x1 - x0, z1 - z0); k.at((x0 + x1) / 2, .965, (z0 + z1) / 2, () => A.brick(k, .1, .04, l + .1), [0, Math.atan2(x1 - x0, z1 - z0), 0]) } })
  })
  for (const s of [1, -1]) A.onWall(k, wall(2, s), .5, .5, () => { if (number) k.at(0, .03, 0, () => stencil(k, number, .46, { on: id })); else A.wrapMark(k, army, .28) })
  if (number) A.onWall(k, [[.5, y0, -2.97], [-.5, y0, -2.97], [-.5, y1, -2.97], [.5, y1, -2.97]], .5, .5, () => k.at(0, .1, 0, () => stencil(k, number, .4, { on: id })))
}

// ================================================================ the guns. z = 0 is the trunnions, just behind the front plate of the turret
/** The bent steel shield in front of the turret; it sits a little to the right, for the machine gun beside the barrel. */
export function mantlet4(k) {
  k.at(-.085, 0, 0, () => { A.prism(k, [[-.02, -.4], [.08, -.4], [.26, -.16], [.28, 0], [.26, .16], [.1, .36], [0, .36]], { w: 1.31, b: .04 }); k.mirror(() => k.at(.6, 0, -.02, () => k.lathe([[.25, 0], [.2, .12], [0, .17]], { axis: 'x', n: 10 }))) })
  k.at(-.5, .02, .24, () => { k.lathe([[.1, 0], [.085, .1], [.05, .12]], { axis: 'z', n: 10 }); k.lathe([[.04, .08], [.04, .4], [0, .4]], { axis: 'z', n: 7, m: 'frame' }) }); A.on(k, [.4, .06, .285], [0, 0, 1], () => k.lathe([[.05, 0], [0, .015]], { n: 8, m: 'ink' }))
}
/** The cast housing of the recoil gear: broader than high, from z0 to z1. w, h: half its width and height. */
export function jacket4(k, z0, z1, { w = .4, h = .23 } = {}) {
  const O = (a, b) => [[-1, -.3], [-.62, -1], [.62, -1], [1, -.3], [1, .3], [.62, 1], [-.62, 1], [-1, .3]].map(([x, z]) => [x * a, z * b]), l = z1 - z0
  A.on(k, [0, 0, z0], [0, 0, 1], () => k.loft([{ y: 0, p: O(w * 1.12, h * 1.14) }, { y: .07, p: O(w * 1.12, h * 1.14) }, { y: .1, p: O(w, h) }, { y: l - .1, p: O(w * .82, h) }, { y: l - .02, p: O(w * .66, h * .94), hi: 1 }, { y: l, p: O(w * .6, h * .86), hi: 1 }], { m: 'main' }))
}
/** The short 75 mm L/24, with the bar under it that bends the aerial down. */
export function gunShort4(k) {
  mantlet4(k); jacket4(k, .26, .86)
  k.moving('recoil', [0, 0, .8], () => A.barrel(k, [[.8, .19], [.95, .19], [.97, .17], [1.2, .17], [1.21, .2], [1.29, .2], [1.3, .165], [1.62, .16], [1.64, .125], [2.02, .105], [2.03, .115], [2.08, .115]], { bore: .075 }))
  k.at(.16, -.25, .42, () => { k.tube([[0, .02, 0], [0, -.06, .3], [-.16, -.08, .5], [-.16, -.08, 1.6]], .03, { n: 5, m: 'main', step: 2 }); k.at(-.16, -.08, .7, () => A.brick(k, .3, .035, .5)) })
  return { mouth: [[0, 0, 2.08]] }
}
/** The long 75 mm gun. l: 48 or 43 calibres. form: its muzzle brake, 'double' or 'single' (the round one of 1942). */
export function gunLong4(k, { l = 48, form = 'double' } = {}) {
  mantlet4(k); jacket4(k, .26, 1.0, { w: .43, h: .25 })
  let tip; const e = l === 48 ? 4.86 : 4.44
  k.moving('recoil', [0, 0, .9], () => { A.barrel(k, [[.96, .2], [1.86, .195], [1.88, .14], [3.4, .13], [3.42, .125], [e, .115]], { open: false }); tip = form === 'single' ? A.brake(k, e - .02, .115, { form: 'single', R: .2, l: .5 }) : A.brake(k, e - .02, .115, { R: .21, l: .74 }) })
  return { mouth: [[0, 0, tip]] }
}
/** Puts the turret (0.1 to the left, as on the real one) and its gun on a hull. */
export function top4(rig, { camo = [], paste = false, off = [3, 0, 9], y = 2.86, walls, body, gun }) {
  const tur = rig.node(null, [.1, y, 0]), g = rig.node(tur, [0, .5, 1.42])
  rig.add('turret', tur, k => { if (walls) A.coat(k, { camo, paste: true, off }, () => walls(k)); A.coat(k, { camo, paste, off }, () => body(k)) })
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [5, 1, 2] }, () => { r = gun(k) }); return r })
  return { tur, gun: g }
}
/** The mast of the radio: early on the right side of the box, from 1943 on the left corner at the back. */
const mast = (k, late) => k.at(...(late ? [1.86, 2.84, -3.74] : [-2.16, 2.62, 1.0]), () => A.aerial(k, 1.7))

// Panzer IV Ausf. F: the long box hull on eight small wheels, one straight front plate with visor and ball gun, a six-sided turret with a drum cupola and a box behind, vision ports all round, and a stub of a gun that ends before the nose.
models['de-panzer-4-f'] = { family: 'de-panzer-4', real: true, paint: GREY, paints: { dak: AFRICA }, build(rig, u) {
  const camo = u.army === 'dak' ? [A.patches({ size: 3, cover: .36, seed: 4 })] : [], o = { army: u.army }
  gear4(rig)
  rig.add('body', null, k => A.coat(k, { camo }, () => { hull4(k); deck4(k, { style: 'early' }); mast(k, false); k.mirror(s => onSide(k, s > 0 ? .5 : 1.72, 2.46, () => A.wrapMark(k, o.army, .26))) }))
  return top4(rig, { camo, body: k => { turret4(k); turretKit4(k) }, gun: gunShort4 })
} }

/** Camouflage of 1943 on: green and red-brown over the dark yellow. */
export const camo43 = (seed, size = 2) => [A.patches({ size, cover: .4, seed, m: 'panel' }), A.patches({ size: size * .9, cover: .3, seed: seed + 5, m: 'trim' })]
/** Sprayed stripes of green and red-brown that run up and over the vehicle. */
export const stripes43 = (seed, at = 0) => [A.bands({ width: .9, gap: 2.2, slant: .5, wave: 1.1, seed, m: 'panel', at }), A.bands({ width: .7, gap: 2.4, slant: .5, wave: 1.1, seed, m: 'trim', at: at + 1.5 })].map(l => ({ ...l, grain: .8 }))

// Panzer IV Ausf. H: thin plates hang on rails along the hull and curved ones wrap the turret, so it looks big and round; the long L/48 gun reaches over a metre past the nose, spare links on the bow, ridged paste under stripes.
models['de-panzer-4-h'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = stripes43(3), o = { army: u.army }
  gear4(rig, { rollers: 'hidden', sprocket: 'late', wheel: (k, r) => wheel4(k, r, { ribs: false }) })
  rig.add('body', null, k => { A.coat(k, { camo, paste: true }, () => hull4(k, { slots: false, fenders: 'shade' })); A.coat(k, { camo }, () => { deck4(k, { style: 'late', tools: 'few' }); mast(k, true); skirts4(k) }); k.mirror(() => A.on(k, [2.79, 1.95, -1.7], [1, 0, 0], () => A.wrapMark(k, o.army, .3))) })
  return top4(rig, { camo, walls: turret4, body: k => { turretKit4(k, { ports: 'none', front: 1, lid: 'single', mg: true, doors: false, signal: false }); turretSkirt4(k, { number: '615' }) }, gun: k => gunLong4(k) })
} }

// ================================================================ anti-aircraft tanks
/**
 * An open turret of flat plates that lean out below and in above. V: its corners on the left side from front to back, each as [x, z] at the foot, at the widest line and at the top; Y: those three heights.
 * slots: { i: [x, half width, how far down the lower plate] }: a slot for a gun in the plate from corner i to i + 1, on both sides, or with a fourth number only on the left (1) or on the right (-1). rear: closes the back between the two last corners. Returns wall(i, tier, s): the corners of a plate, for A.onWall.
 */
export function openTurret4(k, V, Y, { slots = {}, th = .06, inner = 'main' } = {}) {
  const at = (i, t, s = 1) => [V[i][t][0] * s, Y[t], V[i][t][1]], n = V.length, o = { th, inner, edge: .05 }, on = (a, b, x) => { const t = (x - a[0]) / (b[0] - a[0]); return a.map((v, q) => lerp(v, b[q], t)) }
  for (const s of [1, -1]) {
    const S = p => [p[0] * s, p[1], p[2]], put = (P, hi) => { const c = P.reduce((q, a) => [q[0] + a[0] / P.length, 0, q[2] + a[2] / P.length], [0, 0, 0]); panel(k, P.map(S), { ...o, out: S([c[0], 0, c[2] + .45]), hi }) }
    for (let i = 0; i + 1 < n; i++) {
      const [b0, b1, r0, r1, t0, t1] = [at(i, 0), at(i + 1, 0), at(i, 1), at(i + 1, 1), at(i, 2), at(i + 1, 2)], g = slots[i]?.[3] === -s ? null : slots[i]
      if (!g) { put([b0, b1, r1, r0], []); put([r0, r1, t1, t0], [2]); continue }
      const [x, w, d] = g, low = q => { const a = on(r0, r1, q), b = on(b0, b1, q); return a.map((v, j) => lerp(v, b[j], d)) }
      put([b0, b1, r1, on(r0, r1, x + w), low(x + w), low(x - w), on(r0, r1, x - w), r0], []); put([r0, on(r0, r1, x - w), on(t0, t1, x - w), t0], [2]); put([on(r0, r1, x + w), r1, t1, on(t0, t1, x + w)], [2])
    }
  }
  const z = n - 1; if (V[z][1][0] > .01) { panel(k, [at(z, 0), at(z, 0, -1), at(z, 1, -1), at(z, 1)], { ...o, out: [0, 0, -1] }); panel(k, [at(z, 1), at(z, 1, -1), at(z, 2, -1), at(z, 2)], { ...o, out: [0, 0, -1], hi: [2] }) }
  // the floor, the rim it turns on, the hooks to lift it by
  k.loft([{ y: Y[0] - .02, p: [...V.map(v => v[0]), ...[...V].reverse().filter(v => v[0][0] > .01).map(v => [-v[0][0], v[0][1]])] }, { y: Y[0] + .06, p: [...V.map(v => v[0]), ...[...V].reverse().filter(v => v[0][0] > .01).map(v => [-v[0][0], v[0][1]])] }], { m: 'frame' }); k.lathe([[1.42, -.04], [1.42, Y[0]]], { n: 24, m: 'frame' })
  const wall = (i, t = 1, s = 1) => [at(i, t, s), at(i + 1, t, s), at(i + 1, t + 1, s), at(i, t + 1, s)]
  for (const s of [1, -1]) for (let i = 1; i + 1 < n; i++) A.onWall(k, wall(i, 1, s), .5, .62, () => k.at(0, .05, 0, () => A.brick(k, .16, .08, .07)))
  return wall
}
/** Four 2 cm guns on one cradle, two over two: x = 0 the middle, z = 0 the trunnions. Returns its mouths. */
export function flak4x20(k) {
  const mouth = []
  // the cradle: a drum between two cheeks
  plain(k, () => {
    k.lathe([[.42, -.46], [.42, .46]], { axis: 'x', n: 14, m: 'main' }); k.mirror(() => { k.at(.42, 0, 0, () => A.prism(k, [[.42, -.3], [.52, .1], [.3, .46], [-.5, .42], [-.6, 0], [-.4, -.34]], { w: .07, b: .02 }))
      k.at(.36, .52, -.1, () => A.brick(k, .06, .3, .2)) })
    k.at(0, .62, -.2, () => { A.brick(k, .8, .06, .08); k.at(.12, .12, .02, () => { k.lathe([[.0, -.14], [.09, -.14], [.09, .14], [0, .14]], { axis: 'z', n: 9, m: 'frame' }) }) })
  })
  k.moving('recoil', [0, 0, 0], () => {
    for (const x of [.6, -.6]) for (const y of [.21, -.21]) k.at(x, y, 0, () => {
      A.brick(k, .19, .24, 1.3, { m: 'frame' }); k.at(Math.sign(x) * .26, .04, -.12, () => A.brick(k, .36, .1, .3, { m: 'metal' }), [0, 0, Math.sign(x) * .3])
      k.lathe([[.1, .6], [.095, 1.05], [.062, 1.1], [.055, 2.42], [.065, 2.44], [.105, 2.74], [.08, 2.74], [.04, 2.5]], { axis: 'z', n: 9, m: 'frame', hi: [5] }); mouth.push([x, y, 2.74])
    })
  })
  return { mouth }
}
/** The seats, the foot and the boxes of rounds inside such a turret. y: its floor. */
export function flakFloor(k, { y = .16, seats = [[.5, -1.25], [-.5, -1.25]] } = {}) {
  k.at(0, y, -.1, () => { k.lathe([[.75, 0], [.6, .12], [.4, .2], [.36, .5], [0, .5]], { n: 12, m: 'main' }); k.mirror(() => k.at(.34, .6, 0, () => A.brick(k, .1, .9, .4))) })
  for (const [x, z] of seats) k.at(x, y, z, () => { k.at(0, .2, 0, () => A.brick(k, .08, .4, .08, { m: 'frame' })); k.at(0, .42, 0, () => A.brick(k, .36, .08, .34, { m: 'trim' })); k.at(0, .66, -.2, () => A.brick(k, .36, .34, .06, { m: 'trim' })) })
  k.mirror(() => k.at(1.1, y + .18, -.5, () => A.brick(k, .3, .34, .7, { m: 'frame' })))
}
/** The hull that both anti-aircraft tanks have: a rebuilt late one, without side plates. */
function flakHull(rig, u, camo, o = {}) {
  gear4(rig, { sprocket: 'late', ...o.gear })
  rig.add('body', null, k => { A.coat(k, { camo, paste: true }, () => { tub4(k); box4(k); engine4(k) }); A.coat(k, { camo }, () => { fenders4(k); deck4(k, { style: 'late', tools: 'few', ...o.deck }); mast(k, true); o.extra?.(k) }); k.mirror(() => onSide(k, 1.76, 2.5, () => A.wrapMark(k, u.army, .24))) })
}
const NINE = [[[0, 1.5], [0, 1.72], [0, 1.26]], [[.93, 1.36], [1.08, 1.54], [.87, 1.13]], [[1.59, .29], [1.85, .36], [1.48, .21]], [[1.59, -.4], [1.85, -.5], [1.48, -.42]], [[.68, -2.12], [.82, -2.4], [.48, -2.2]]]
// Wirbelwind: the Panzer IV hull under an open turret of nine flat plates that lean out below and in above, like a faceted tin; four thin barrels, two over two, stick out of two tall slots in its front.
models['de-wirbelwind'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = camo43(7, 2.3)
  flakHull(rig, u, camo, { extra: k => {
    // the long flat box for spare barrels on the left edge of the engine deck
    k.at(1.86, 2.8, -2.52, () => { k.box(.44, .22, 1.98, { foot: true, b: .025 }); k.one(() => { for (const z of [-.6, .6]) k.at(.23, .12, z, () => A.brick(k, .04, .12, .12, { m: 'frame' })) }) })
  } })
  const tur = rig.node(null, [.1, 2.86, 0]), g = rig.node(tur, [0, 1.06, -.2], [-.2, 0, 0])
  rig.add('turret', tur, k => A.coat(k, { camo, off: [3, 0, 9] }, () => {
    const wall = openTurret4(k, NINE, [.08, .92, 1.8], { slots: { 0: [.6, .1, .8] } }); plain(k, () => flakFloor(k))
    A.onWall(k, wall(0, 1, 1), .16, .6, () => { for (const x of [-.09, .09]) k.at(x, .03, 0, () => A.brick(k, .13, .06, .14)) })
  }))
  rig.main = rig.add('main', g, k => flak4x20(k))
  return { tur }
} }

/** One 3.7 cm gun with its cradle, the clip on the left and the flash hider like a funnel. z = 0 is the trunnions. */
export function flak37(k) {
  plain(k, () => { A.prism(k, [[.7, -.2], [.7, .16], [-.9, .16], [-1.1, -.1], [-.9, -.24]], { w: .5, b: .03 }); k.at(0, .2, -.55, () => A.brick(k, .3, .2, .9, { m: 'frame' })); k.mirror(() => k.at(.3, -.1, 0, () => { A.prism(k, [[.3, -.5], [.2, .24], [-.24, .24], [-.4, -.5]], { w: .08, b: .02 }); k.lathe([[.1, .02], [.1, .1], [0, .11]], { axis: 'x', n: 9, m: 'metal' }) })) })
  k.at(.4, .16, -.3, () => { A.brick(k, .42, .06, .46, { m: 'metal' }); k.one(() => { for (let i = 0; i < 4; i++) k.at(-.12 + i * .1, .08, 0, () => k.lathe([[0, -.3], [.04, -.3], [.04, .14], [.02, .24], [0, .26]], { axis: 'z', n: 5, m: 'metal' })) }) })
  k.at(-.42, .42, -.3, () => { A.brick(k, .06, .5, .06, { m: 'frame' }); k.at(.1, .22, .02, () => k.lathe([[0, -.16], [.08, -.16], [.08, .16], [0, .16]], { axis: 'z', n: 8, m: 'frame' })) })
  // the shield behind the slot: a tall plate with a bent edge on both sides of the barrel
  k.mirror(() => { k.at(.26, .12, 1.62, () => A.brick(k, .26, .98, .04)); k.at(.42, .12, 1.56, () => A.brick(k, .14, .98, .04), [0, .7, 0]) }); k.at(0, -.26, 1.62, () => A.brick(k, .28, .22, .04)); k.at(0, .46, 1.62, () => A.brick(k, .28, .3, .04))
  k.moving('recoil', [0, 0, .5], () => {
    k.lathe([[.16, .6], [.16, .95], [.13, 1.0], [.13, 1.5], [.1, 1.54], [.085, 3.5], [.12, 3.52], [.12, 3.82], [.125, 3.84], [.215, 4.34], [.18, 4.34], [.06, 3.9]], { axis: 'z', n: 12, m: 'frame', hi: [6, 9] }); k.lathe([[.17, 4.26], [0, 4.26]], { axis: 'z', n: 10, m: 'ink' })
    k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(Math.cos(a) * .12, Math.sin(a) * .12, 3.67, () => A.brick(k, .04, .04, .2, { m: 'ink' }), [0, 0, a]) } })
  })
  return { mouth: [[0, 0, 4.34]] }
}
const SIX = [[[0, 1.85], [0, 2.2], [0, 1.5]], [[1.5, .38], [1.96, .56], [1.4, .36]], [[1.5, -1.3], [1.96, -1.53], [1.4, -1.28]], [[0, -2.2], [0, -2.62], [0, -2.16]]]
// Ostwind: the Panzer IV hull under a taller, plainer open turret of six large plates with an edge in front, and one long 3.7 cm barrel with a funnel at its end in a slot beside that edge.
models['de-ostwind'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.bands({ width: 1.3, gap: 2.6, slant: -.5, wave: .7, seed: 11 }), A.bands({ width: 1, gap: 2.9, slant: -.5, wave: .7, seed: 11, m: 'trim', at: 1.95 })]
  flakHull(rig, u, camo, { extra: k => {
    // the long box of three bays on the right side
    k.at(-2.24, 2.13, -.82, () => { k.box(.4, .62, 2.3, { foot: true, b: .02 }); k.one(() => { for (const z of [-.46, .6]) k.at(-.2, .31, z, () => A.brick(k, .02, .6, .03, { m: 'frame' })); for (const z of [-.8, .06, .88]) k.at(-.2, .5, z, () => A.brick(k, .05, .12, .08)) }) })
  } })
  const tur = rig.node(null, [.1, 2.86, 0]), g = rig.node(tur, [-.13, 1.02, -.4], [-.2, 0, 0])
  rig.add('turret', tur, k => A.coat(k, { camo, off: [2, 0, 6] }, () => {
    const wall = openTurret4(k, SIX, [.14, 1.08, 2.1], { slots: { 0: [.15, .13, .64, -1] } }); plain(k, () => flakFloor(k, { y: .2, seats: [[.62, -1.2], [-.66, -.9]] }))
    // the small lid in the right front plate, for aiming at the ground
    A.onWall(k, wall(0, 1, -1), .56, .52, () => { k.plate(rect(.3, .36, .03), .035, { b: .012 }); k.at(0, .05, .17, () => k.rod(.03, .26, { axis: 'x', m: 'main', n: 6, b: 0 })); k.at(0, .05, -.13, () => A.brick(k, .16, .05, .06, { m: 'frame' })) })
  }))
  rig.main = rig.add('main', g, k => flak37(k))
  return { tur }
} }
