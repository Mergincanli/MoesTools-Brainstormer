// Hummel and its sister Nashorn: guns in an open box on the lengthened Panzer IV hull, from museum pieces. z = 0 is the middle of the road wheels.
// To be used again: carriageGear (wheels and tracks), carriage (hull, fenders, cab, back), gunBox (the open box of plates), boxInside (its floor and racks).
import { rect } from '../../shape.js'
import { sheet } from '../../forms.js'
import * as A from './armour.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, as sprayed from 1943 on. */
const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
const link = A.castLink({ guides: 1, pockets: 1, teeth: 0 })

// ---------------------------------------------------------------- the carriage that both share
/** The small double wheel of the Panzer IV with its bolted cap, and its return roller: of few pieces. */
function wheel(k, r) {
  const X = (p, o) => k.lathe(p, { axis: 'x', n: 15, ...o }), q = r - .1; X([[r - .02, .05], [r, .07], [r, .2], [q, .21]], { m: 'rubber' }); X([[q, -.21], [r, -.2], [r, -.05]], { m: 'rubber', n: 12 }); X([[0, .06], [r - .02, .05]], { m: 'rubber', n: 7 }); X([[0, -.2], [q, -.21]], { m: 'frame', n: 8 })
  X([[q, .2], [q * .92, .22], [q * .82, .16], [q * .6, .18], [q * .5, .27], [q * .42, .3], [0, .3]], { m: 'main', n: 14, hi: [0, 4] }); A.studs(k, 6, q * .3, .29, .03)
}
const roller = (k, r) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 11, ...o }); X([[r, -.17], [r, .17], [r * .72, .18]], { m: 'rubber' }); X([[r * .74, .16], [r * .45, .15], [r * .42, .23], [0, .24]], { m: 'main', hi: [2] }); X([[0, -.17], [r, -.17]], { m: 'frame', n: 7 }) }
/** The running gear of both: eight small wheels in four sprung pairs, four rollers, the drive wheel of a Panzer III in front. */
export const carriageGear = rig => {
  const at = Array.from({ length: 8 }, (_, i) => 2.99 - i * .855), y = .54
  return A.gear(rig, {
    half: 2.06, w: .68, pitch: .204, in: .05, link: A.castLink({ guides: 1, pockets: 2 }), sag: .02, road: [{ at, y, r: .4, look: wheel }],
    sprocket: { at: [4.24, 1.22], r: .58, look: k => A.spoked(k, .58, { x: [.14, .26], rows: [-.18, .2], teeth: 21, spokes: 8, arm: .16, hub: .5, rim: .13, bolts: 8, dome: .08, tooth: .08 }) }, idler: { at: [-4.16, 1.04], r: .54, look: k => A.spoked(k, .54, { x: [-.1, .18], spokes: 8, arm: .09, hub: .28, rim: .08, bolts: 0, dome: .1 }) },
    rollers: { at: [2.65, .95, -.75, -2.45].map((z, i) => [z, 1.5 - i * .02]), r: .2, look: roller },
    still: k => { for (let i = 0; i < 4; i++) { const c = (at[i * 2] + at[i * 2 + 1]) / 2; k.at(-.3, 0, c, () => { A.prism(k, [[-.24, 1.0], [.24, 1.0], [.12, .5], [-.12, .5]], { m: 'main', w: .2, b: 0 }); for (const s of [1, -1]) k.at(.05, .62, s * .2, () => A.brick(k, .14, .14, .42, { m: 'frame' }), [s * .2, 0, 0]) }) } },
  })
}
/** The hull with its fenders, the wide cab of 1944 for driver and radio man, spare links across the nose, two spare wheels at the back. */
export function carriage(k) {
  A.prism(k, [[3.2, 2.0], [4.86, 1.98], [4.98, 1.86], [5.0, 1.34], [4.3, .72], [3.2, .67]], { w: 3.17, b: .05 }); A.prism(k, [[3.3, 2.0], [3.3, .67], [-4.3, .67], [-4.86, 1.12], [-4.92, 2.0]], { m: 'main', w: 3.16, b: .03 })
  // the cab: a deck that rises to it, a leaning front with two flaps
  A.prism(k, [[4.88, 1.96, 1.56], [3.5, 2.4, 1.56], [2.74, 3.18, 1.3], [.4, 3.18, 1.62], [.4, 1.96, 2.1], [3.5, 1.96, 1.72]], { b: .05 })
  k.mirror(s => {
    A.on(k, [.68, 2.82, 3.1], [0, .7, .72], () => { k.plate(rect(.84, .56, .05), .08, { b: .03 }); k.at(0, .085, -.04, () => A.brick(k, .46, .03, .08, { m: 'ink' })); k.one(() => { for (const x of [-.26, .26]) k.at(x, .06, .32, () => k.rod(.05, .2, { axis: 'x', m: 'main', n: 6, b: 0, hi: [] })) }); if (s > 0) k.at(0, .1, .1, () => A.brick(k, .66, .1, .1)) })
    k.at(.7, 3.18, 1.94, () => { k.plate(A.oblong(.92, .8, .14), .08, { b: .03 }); k.at(0, .08, .12, () => A.handle(k)) })
    // the lids over the brakes, a lifting eye
    A.on(k, [.82, 2.16, 4.2], [0, .953, .3], () => { k.plate(A.oblong(.86, .62, .16), .07, { b: .03 }); k.at(0, .07, -.1, () => A.handle(k)) })
    // fenders: flat over the whole track, with a flap that hangs down before the drive wheel
    k.at(2.03, 2.0, -.24, () => A.brick(k, .98, .06, 9.4)); sheet(k, [[1.54, 2.04, 4.42], [2.54, 2.04, 4.42], [2.54, 1.56, 5.16], [1.54, 1.56, 5.16]], .05);
    k.at(1.34, 0, 0, () => A.prism(k, [[4.9, 1.66], [5.2, 1.6], [5.2, 1.3], [4.7, 1.1]], { w: .12, b: .02 })); A.on(k, [1.34, 1.44, 5.16], [0, 0, 1], () => A.shackle(k, { w: .24, l: .4 }))
    // behind: a spare wheel, a tail pipe under the corner of the box
    A.on(k, [.86, 1.36, -4.88], [0, .08, -1], () => k.at(0, .22, 0, () => wheel(k, .4), [0, 0, PI / 2])); k.at(1.78, 1.86, -5.2, () => k.lathe([[.1, 0], [.13, .02], [.13, .5], [0, .5]], { axis: 'z', n: 9, m: 'frame' })); k.at(1.78, 1.86, -5.2, () => k.lathe([[.1, .01], [0, .1]].reverse(), { axis: 'z', n: 8, m: 'ink' }))
  })
  A.on(k, [0, 1.6, 5.0], [0, 0, 1], () => { A.spareTrack(k, 11, link, .62, .204, { bar: false }); for (const z of [-.3, .24]) k.at(0, .17, z, () => A.brick(k, 2.4, .06, .06)) })
  A.on(k, [0, .98, -4.72], [0, -.5, -.85], () => { k.box(.5, .24, .3, { b: .04 }); k.at(0, .2, 0, () => k.lathe([[.1, 0], [.1, .08], [.05, .14], [0, .14]], { n: 9, m: 'metal' })) })
}
/** The leaning walls of the open box: half widths below and above, and where its corners are. Its outside in numbers: side(y) from the middle, front(y) along the hull. */
export const BOX = { low: 2.04, high: 4.26, back: 3.98, zf: 1.5, zt: -.25, zb: -5.02, zc: -4.82, bend: -2.5, half: 2.5 }
export const boxSide = y => BOX.half - (y - BOX.low) * .265, boxFront = y => BOX.zf + (y - BOX.low) / (BOX.high - BOX.low) * (BOX.zt - BOX.zf)
/** The open box of thin plates. gap: half the opening for the gun in its front. */
export function gunBox(k, { gap = .62, th = .07 } = {}) {
  const { low, high, back, zf, zt, zb, zc, bend } = BOX, S = boxSide, P = (y, z) => [S(y), y, z]
  k.mirror(s => {
    sheet(k, [P(low, zf), P(low, zb), P(back, zc), P(high, bend), P(high, zt)], th); sheet(k, [P(low, zf), P(high, zt), [gap, high, zt], [gap, low, zf]], th)
    // the back: a wide fixed part at each side and a door leaf with its hinges
    const z = y => zb + (y - low) / (back - low) * (zc - zb); sheet(k, [P(low, zb), P(back, zc), [0, back, zc], [0, low, zb]], th)
    A.on(k, [.6, 3.22, z(3.22)], [0, .1, -.995], () => { k.plate(rect(1.16, 1.4), .05, { b: .02 }); k.one(() => { for (const v of [-.44, .44]) k.at(.6, .06, v, () => A.brick(k, .22, .07, .14)) }); if (s > 0) k.at(-.5, .06, -.1, () => A.handle(k, .3)) }); A.on(k, [1.9, 2.5, z(2.5)], [0, .1, -.995], () => A.handle(k, .1, .1))
    // cheeks beside the gun, from the front plates backwards
    sheet(k, [[gap, high, zt], [gap - .02, high - .1, zt - .85], [gap, 3.1, boxFront(3.1) - .95], [gap, 3.1, boxFront(3.1)]], .05)
    // the air slots of the engine, low in the side; ribs along the upper edge inside
    A.on(k, [S(2.44), 2.44, -.12], [1, .265, 0], () => A.louvre(k, 2.02, .7, { n: 5, cross: 3, rim: .07, h: .09 }))
    k.one(() => { for (const q of [-4.0, -3.0, -1.9, -.9]) k.at(S(3.05) - .16, 3.05, q, () => A.brick(k, .09, 1.9, .09), [0, 0, .26]) })
    A.on(k, P(2.85, -3.7), [1, .265, 0], () => A.handle(k, .3, .1), [0, .4, 1]); for (const x of [1.72]) k.at(x - .06, high - .02, -.42, () => A.liftEye(k, .09), [0, PI / 2, 0])
  })
}
/** What stands in the box: a floor, the hump over the engine, racks for rounds and charges, two folding seats. */
export function boxInside(k) {
  k.at(0, 2.02, -2.9, () => k.plate(rect(4.6, 4.0), .05, { m: 'frame', b: 0 })); k.at(0, 2.04, -.45, () => { k.box(2.5, .62, 1.9, { b: .05, foot: true }); k.at(0, .62, -.45, () => A.louvre(k, 1.5, .6, { n: 4, cross: 1 })) })
  k.mirror(s => {
    // the rack with round holes for the shells at the back, a chest for the charges before it
    k.at(1.72, 2.07, -4.1, () => { k.box(.86, .95, 1.2, { b: .04, foot: true }); k.one(() => { for (const x of [-.2, .2]) for (const z of [-.38, 0, .38]) k.at(x, .955, z, () => { k.lathe([[.17, 0], [.17, .03], [.13, .03]], { n: 10, m: 'main' }); k.lathe([[.14, .004], [0, .005]], { n: 9, m: 'ink' }) }) }); if (s < 0) for (const [x, z] of [[-.2, .38], [.2, 0]]) k.at(x, .9, z, () => k.lathe([[.12, 0], [.12, .12], [.05, .3], [0, .31]], { n: 9, m: 'metal' })) })
    k.at(1.86, 2.07, -2.45, () => A.bin(k, .6, .62, 1.5, { straps: 0 })); k.at(1.08, 2.07, -2.0, () => { k.rod(.05, .55, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .55, 0, () => k.lathe([[.2, 0], [.23, .03], [.2, .09], [0, .1]], { n: 12, m: 'trim' })) })
  })
}

// ---------------------------------------------------------------- Hummel
/** What lies on the outside: the folded prop for the barrel, one lamp, tools and boxes on the fenders. */
function gearH(k, { army }) {
  // the prop: an A of two tubes with a clamp, folded on the deck
  k.at(0, 0, 0, () => { for (const s of [1, -1]) k.tube([[s * .98, 2.3, 4.46], [s * .12, 2.5, 3.86]], .06, { n: 7 }); k.tube([[-.52, 2.4, 4.16], [.52, 2.4, 4.16]], .045, { n: 6 }); k.at(0, 2.52, 3.78, () => k.lathe([[.17, -.05], [.24, -.05], [.24, .05], [.17, .05], [.17, -.05]], { n: 14, hi: [2] })); for (const s of [1, -1]) k.at(s * 1.02, 2.24, 4.5, () => A.brick(k, .16, .2, .2)) })
  k.at(1.98, 2.04, 3.98, () => A.lamp(k, .17, { foot: .16 })); k.at(-1.98, 2.04, 4.1, () => A.notek(k))
  k.at(-2.2, 2.05, 2.5, () => A.bin(k, .56, .42, .95, { straps: 0 })); k.at(2.24, 2.04, 2.5, () => A.tool(k, 'shovel', 1.05)); k.at(2.02, 2.04, 2.4, () => A.tool(k, 'axe', .95)); k.at(-2.12, 2.04, 3.4, () => A.tool(k, 'block', .8))
  const n = [1, .265, 0]; k.mirror(() => { A.on(k, [boxSide(3.4) + .01, 3.4, -1.7], n, () => A.wrapMark(k, army, .36)) })
  k.at(-1.7, 3.62, -.95, () => { A.aerial(k, 1.1); k.at(-.1, -.03, 0, () => A.brick(k, .4, .06, .2)) })
}
/** The mount that carries the gun: two cheeks on a turning plate over the engine. */
function mountH(k) {
  k.at(0, -1.2, -.3, () => k.lathe([[.98, 0], [.98, .1], [.9, .14], [0, .14]], { n: 22, hi: [1] }))
  k.mirror(() => k.at(.42, 0, 0, () => A.prism(k, [[-.9, -1.08], [.62, -1.08], [.5, -.5], [.16, .05], [-.3, .05], [-.66, -.5]], { w: .1, b: .025 }))); k.at(-.52, -.14, -.06, () => k.rod(.13, 1.04, { axis: 'x', m: 'main', n: 10 }))
  // the gunner's side, on the left: two hand wheels and the sight
  k.at(.6, -.42, -.9, () => { for (const [x, y, z] of [[.1, 0, -.2], [.22, -.34, -.02]]) k.at(x, y, z, () => { k.lathe([[.2, -.03], [.25, -.03], [.25, .03], [.2, .03], [.2, -.03]], { axis: 'z', n: 14, m: 'metal' }); k.one(() => { for (const a of [0, PI / 3, -PI / 3]) k.at(0, 0, 0, () => A.brick(k, .42, .04, .03, { m: 'metal' }), [0, 0, a]) }); k.lathe([[.05, 0], [.05, .4], [0, .4]], { axis: 'z', n: 6, m: 'frame' }) }); k.at(.02, .5, .2, () => { A.brick(k, .14, .4, .2, { m: 'frame' }); k.at(0, .26, 0, () => k.rod(.05, .3, { m: 'frame', n: 7 })) }) })
}
/** The 15 cm howitzer from its trunnions on: the barrel in its cradle, one cylinder above it and a thick one below. */
function howitzer15(k) {
  k.at(0, -.36, 0, () => A.prism(k, [[-1.7, -.14], [1.15, -.14], [1.3, -.02], [1.3, .12], [-1.7, .12]], { w: .6, b: .035 }))
  k.at(0, -.52, -.7, () => k.lathe([[0, 0], [.19, 0], [.19, 1.75], [.23, 1.78], [.23, 2.36], [.17, 2.42], [.1, 2.42], [.1, 2.52], [0, 2.52]], { axis: 'z', n: 14, hi: [3, 5] }))
  k.at(0, .5, -1.7, () => k.lathe([[0, 0], [.17, 0], [.17, 3.3], [.2, 3.32], [.2, 3.56], [.13, 3.62], [0, 3.62]], { axis: 'z', n: 14, hi: [3, 4] })); for (const z of [-1.0, .2, 1.3]) k.at(0, .24, z, () => k.box(.5, .5, .14, { b: .03 }))
  // the tray that a shell is pushed in from
  k.at(0, -.3, -2.3, () => { k.at(0, -.05, 0, () => A.brick(k, .36, .05, 1.2)); for (const s of [1, -1]) k.at(s * .2, .03, 0, () => A.brick(k, .05, .16, 1.2), [0, 0, s * -.5]) })
  k.moving('recoil', [0, 0, 1], () => {
    k.at(0, 0, -1.42, () => { k.box(.68, .66, .62, { b: .06 }); k.at(-.05, 0, -.34, () => k.lathe([[0, -.02], [.16, -.02], [.16, .1]], { axis: 'z', n: 12, m: 'ink' })); k.at(.42, .1, 0, () => k.rod(.05, .4, { m: 'metal', n: 7 })) })
    A.barrel(k, [[-1.12, .33], [.2, .33], [.26, .29], [2.75, .285], [2.8, .245], [4.3, .235], [4.34, .22], [6.72, .205], [6.76, .225], [6.92, .225]], { n: 16, bore: .13 })
  })
  return { mouth: [[0, 0, 6.92]] }
}
// Hummel: a long hull on eight small wheels, a low cab in front, and at the back a big open box of thin leaning plates with air slots low in its sides; out of its front comes a very thick plain howitzer barrel between two recoil tubes, one above and one below.
models['de-hummel'] = { family: 'de-hummel-nashorn', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.bands({ width: 1.1, gap: 2.3, slant: -.2, wave: 1.2, seed: 12 }), A.bands({ width: .85, gap: 2.55, slant: -.2, wave: 1.2, seed: 12, m: 'trim', at: 1.65 })]
  carriageGear(rig)
  rig.add('body', null, k => { A.coat(k, { camo }, () => { carriage(k); gunBox(k); gearH(k, o) }); boxInside(k) })
  const tur = rig.node(null, [0, 3.84, -.1]); rig.tick.push(q => { tur.rotation.y = Math.max(-.26, Math.min(.26, q.aim ?? 0)) }) // the gun swings 15 degrees to each side, no more
  rig.add('turret', tur, k => mountH(k))
  rig.main = rig.add('main', rig.node(tur, [0, 0, 0], [-.07, 0, 0]), k => { let r; A.coat(k, { camo, off: [2, 0, 1] }, () => { r = howitzer15(k) }); return r })
  return { tur }
} }
