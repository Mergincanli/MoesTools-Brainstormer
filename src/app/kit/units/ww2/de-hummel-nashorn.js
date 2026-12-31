// Hummel and its sister Nashorn: guns in an open box on the lengthened Panzer IV hull, measured from photographs. z = 0 is the middle of the road wheels.
// To be used again: carriageGear (wheels and tracks), carriage (hull, fenders, cab, back), gunBox (the open box of plates), boxInside (its floor and racks).
import { rect } from '../../shape.js'
import { sheet } from '../../forms.js'
import * as A from './armour.js'
import { castSkin } from './de-panzer-38t.js'

export const models = {}
const PI = Math.PI
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, as sprayed from 1943 on. */
const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
const link = A.castLink({ guides: 1, pockets: 1, teeth: 0 })

// ---------------------------------------------------------------- the carriage that both share
/** The small double wheel of the Panzer IV: a pressed disc and a cap with eight bolts. */
function wheel(k, r) {
  const X = (p, o) => k.lathe(p, { axis: 'x', n: 15, ...o }), q = r - .1; X([[r - .02, .05], [r, .07], [r, .2], [q, .21]], { m: 'rubber' }); X([[q, -.21], [r, -.2], [r, -.05]], { m: 'rubber', n: 12 }); X([[0, .06], [r - .02, .05]], { m: 'rubber', n: 7 }); X([[0, -.2], [q, -.21]], { m: 'frame', n: 8 })
  X([[q, .2], [q * .93, .22], [q * .84, .15], [q * .5, .17], [q * .46, .24], [q * .42, .29], [q * .2, .31], [0, .31]], { m: 'main', n: 14, hi: [0, 5] })
  A.studs(k, 8, q * .33, .29, .024)
}
const roller = (k, r) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 11, ...o }); X([[r, -.17], [r, .17], [r * .72, .18]], { m: 'rubber' }); X([[r * .74, .16], [r * .45, .15], [r * .42, .23], [0, .24]], { m: 'main', hi: [2] }); X([[0, -.17], [r, -.17]], { m: 'frame', n: 7 }) }
/** The running gear of both: eight small wheels in four sprung pairs, four rollers, the drive wheel of a Panzer III in front. */
export const carriageGear = rig => {
  const at = Array.from({ length: 8 }, (_, i) => 2.99 - i * .855), y = .54
  return A.gear(rig, {
    half: 2.06, w: .68, pitch: .204, in: .05, link: A.castLink({ guides: 1, pockets: 2 }), sag: .02, road: [{ at, y, r: .4, look: wheel }],
    sprocket: { at: [4.3, 1.25], r: .58, look: k => A.spoked(k, .58, { x: [.14, .26], rows: [-.18, .2], teeth: 20, spokes: 6, arm: .24, hub: .54, rim: .13, bolts: 14, dome: .08, tooth: .08 }) }, idler: { at: [-4.1, 1.06], r: .54, look: k => A.spoked(k, .54, { x: [-.1, .18], spokes: 8, arm: .085, hub: .28, rim: .08, bolts: 6, dome: .1 }) },
    rollers: { at: [2.76, 1.04, -.7, -2.5].map((z, i) => [z, 1.54 - i * .02]), r: .22, look: roller },
    still: k => { for (let i = 0; i < 4; i++) { const c = (at[i * 2] + at[i * 2 + 1]) / 2; k.at(-.3, 0, c, () => { A.prism(k, [[-.24, 1.0], [.24, 1.0], [.12, .5], [-.12, .5]], { m: 'main', w: .2, b: 0 }); for (const s of [1, -1]) k.at(.05, .62, s * .2, () => A.brick(k, .14, .14, .42, { m: 'frame' }), [s * .2, 0, 0]) }) } },
  })
}
/** The sloping front deck is one plane from the nose up to the gun box: its height at z. */
export const deckY = z => 1.78 + (4.92 - z) * .333
/** The hull with its fenders and the front of 1943: one plane that climbs to the box, and on its left the small armoured box of the driver. */
export function carriage(k) {
  A.prism(k, [[3.0, deckY(3.0) - .05], [4.86, 1.77], [4.94, 1.7], [5.0, 1.08], [4.46, .72], [3.0, .67]], { w: 3.17, b: .05 }); A.prism(k, [[3.3, 2.0], [3.3, .67], [-4.3, .67], [-4.86, 1.12], [-4.92, 2.0]], { m: 'main', w: 3.16, b: .03 })
  k.mirror(() => { sheet(k, [[1.6, deckY(1.2), 1.2], [1.6, deckY(4.05), 4.05], [1.6, 2.02, 4.05], [1.6, 2.02, 1.2]], .06) }); sheet(k, [[-1.62, deckY(1.1), 1.1], [-1.62, deckY(4.9), 4.9], [1.62, deckY(4.9), 4.9], [1.62, deckY(1.1), 1.1]], .06)
  // the box of the driver: a front with a hinged flap, two walls that spread to the back with a small flap each, a roof with a round hatch
  const F = [.5, 2.83, 3.38], G = [1.07, 2.83, 3.38], H = [1.42, deckY(3.5) - .03, 3.5], J = [.3, deckY(3.5) - .03, 3.5], R = [1.58, 3.05, 1.15], S = [-.03, 3.05, 1.15], up = (a, b) => [a[0], a[1] + b, a[2]]
  sheet(k, [F, G, H, J], .06); sheet(k, [G, R, up(R, -.12), H], .06); sheet(k, [F, S, up(S, -.12), J], .06); sheet(k, [F, G, R, S], .06)
  A.on(k, [.8, 2.55, 3.47], [0, .2, .98], () => { k.plate([[-.36, -.24], [.36, -.24], [.27, .22], [-.27, .22]], .05, { b: .02 }); k.at(0, .055, -.02, () => A.brick(k, .4, .02, .05, { m: 'ink' })); k.one(() => { for (const x of [-.19, .19]) k.at(x, .06, .22, () => A.brick(k, .13, .06, .14)) }) })
  for (const s of [1, -1]) A.on(k, [.785 + s * .475, 2.56, 3.02], [s * .904, .347, .249], () => { k.plate(rect(.5, .3, .05), .05, { b: .02 }); k.one(() => { for (const x of [-.18, .18]) k.at(x, .05, 0, () => k.lathe([[.03, 0], [0, .03]], { n: 5 })) }) }, [0, 1, .4])
  const lid = (x, y, z, n, R) => A.on(k, [x, y, z], n, () => { k.lathe([[R, 0], [R, .03], [R - .03, .045], [0, .045]], { n: 22, hi: [1] }); k.at(R * .5, .04, 0, () => A.handle(k, .2, .08), [0, PI / 2, 0]); k.at(-R * .95, .03, 0, () => A.brick(k, .2, .07, .24)) }, [0, 0, 1])
  lid(.84, 2.96, 2.0, [0, .995, .09], .37); lid(-1.0, deckY(2.4), 2.4, [0, .949, .316], .38)
  // rivets along the edges of the deck
  k.one(() => { const n = [0, .949, .316]; for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const z = 1.6 + i * .34; if (s > 0 && z < 3.3) continue; A.on(k, [s * 1.53, deckY(z), z], n, () => k.lathe([[.035, 0], [0, .03]], { n: 5 })) } for (let i = -5; i < 6; i++) A.on(k, [i * .26, deckY(4.78), 4.78], n, () => k.lathe([[.032, 0], [0, .028]], { n: 5 })) })
  k.mirror(s => {
    // the rounded covers over the air outlets of the brakes, and the plates beside the nose with a hole for the towing hook
    A.on(k, [s * 1.4 * s, deckY(4.44), 4.44], [0, .949, .316], () => k.at(0, -.02, 0, () => { k.lathe([[.17, 0], [.165, .07], [.12, .15], [.05, .19], [0, .195]], { n: 14, soft: true }); k.at(0, .0, .1, () => k.lathe([[.15, 0], [.13, .06], [.07, .11], [0, .12]], { n: 12, soft: true })) }))
    k.at(1.6, 0, 0, () => A.prism(k, [[4.4, 1.98], [4.98, 1.8], [5.14, 1.7], [5.14, 1.42], [4.7, 1.0], [4.4, 1.0]], { w: .1, b: .02 })); k.at(1.662, 1.6, 5.02, () => k.lathe([[.075, 0], [0, .004]], { axis: 'x', n: 9, m: 'ink' })); A.on(k, [1.6, 1.5, 5.16], [0, 0, 1], () => A.shackle(k, { w: .2, l: .4 }))
    // fenders: flat to the front, then a flap that hangs down before the drive wheel
    sheet(k, [[1.6, 2.09, 1.4], [2.52, 2.09, 1.4], [2.52, 2.09, 4.36], [1.6, 2.09, 4.36]], .05); sheet(k, [[1.6, 2.09, 4.36], [2.52, 2.09, 4.36], [2.52, 2.0, 4.76], [1.6, 2.0, 4.76]], .05); sheet(k, [[1.64, 2.0, 4.76], [2.52, 2.0, 4.76], [2.52, 1.57, 5.08], [1.64, 1.57, 5.08]], .05)
    k.at(2.49, 2.03, 2.9, () => A.brick(k, .04, .1, 2.9)); k.one(() => { for (const x of [1.82, 2.34]) k.at(x, 2.02, 4.77, () => k.rod(.035, .24, { axis: 'x', m: 'main', n: 5, b: 0, hi: [] })) }); k.at(2.05, 2.08, -1.6, () => A.brick(k, .9, .06, 6.7))
    // behind: a spare wheel, a tail pipe under the corner of the box
    A.on(k, [.86, 1.36, -4.88], [0, .08, -1], () => k.at(0, .22, 0, () => wheel(k, .4), [0, 0, PI / 2])); k.at(1.78, 1.86, -5.2, () => k.lathe([[.1, 0], [.13, .02], [.13, .5], [0, .5]], { axis: 'z', n: 9, m: 'frame' })); k.at(1.78, 1.86, -5.2, () => k.lathe([[.1, .01], [0, .1]].reverse(), { axis: 'z', n: 8, m: 'ink' }))
  })
  // two rows of spare links in their rail across the nose
  A.on(k, [0, 1.36, 5.0], [0, .06, 1], () => { A.spareTrack(k, 11, link, .62, .204, { bar: false }); k.at(0, .1, -.26, () => A.brick(k, 2.76, .2, .05)); k.at(0, .16, .1, () => A.brick(k, 2.4, .05, .05)) })
  // the flap in the back plate and the coupling below it
  A.on(k, [0, 1.42, -4.9], [0, .08, -1], () => { k.plate(rect(.44, .34, .04), .05, { b: .02 }); k.at(0, .05, .06, () => A.handle(k, .22, .07)) })
  A.on(k, [0, .98, -4.72], [0, -.5, -.85], () => { k.box(.5, .24, .3, { b: .04 }); k.at(0, .2, 0, () => k.lathe([[.1, 0], [.1, .08], [.05, .14], [0, .14]], { n: 9, m: 'metal' })) })
}
/** The leaning walls of the open box: heights below, above and at the back, and where its corners are. Its outside in numbers: side(y) from the middle, front(y) along the hull, face(y) the flat middle of the front. */
export const BOX = { low: 2.12, high: 4.34, back: 3.8, zf: 1.26, zt: -.05, zb: -5.0, zc: -4.68, bend: -1.66, half: 2.5 }
export const boxSide = y => BOX.half - (y - BOX.low) * .225, boxFront = y => BOX.zf + (y - BOX.low) / (BOX.high - BOX.low) * (BOX.zt - BOX.zf), boxFace = y => 1.21 - (y - 3.0) * .752
/** The open box of thin plates. Its front has a flat middle and a wide corner plate at each side. gap: half the opening in its front that the shield of the gun fills. */
export function gunBox(k, { gap = .92, th = .07 } = {}) {
  const { low, high, back, zf, zt, zb, zc, bend } = BOX, S = boxSide, P = (y, z) => [S(y), y, z], z0 = 2.98
  k.at(0, 3.06, boxFace(3.06), () => k.box(2 * gap + .1, .16, .08, { b: .03 }))
  k.mirror(s => {
    sheet(k, [P(low, zf), P(low, zb), P(back, zc), P(high, bend), P(high, zt)], th); sheet(k, [P(low, zf), P(high, zt), [1.55, high, boxFace(high)], [1.7, low, boxFace(low)]], th); sheet(k, [[1.55, high, boxFace(high)], [gap, high, boxFace(high)], [gap, z0, boxFace(z0)], [1.642, z0, boxFace(z0)]], th)
    // a strip with bolts along the opening, bolts along the seam
    A.on(k, [gap + .05, 3.66, boxFace(3.66)], [0, .6, .8], () => { A.brick(k, .09, .06, 1.62); k.one(() => { for (let i = 0; i < 5; i++) { k.at(0, .03, -.66 + i * .33, () => k.lathe([[.032, 0], [0, .03]], { n: 5 })); k.at(-.52 - i * -.012, .0, -.6 + i * .3, () => k.lathe([[.032, 0], [0, .03]], { n: 5 })) } }) })
    // the back: a fixed part all round and a door leaf at each side of the middle, open to the top
    const z = y => zb + (y - low) / (back - low) * (zc - zb); sheet(k, [P(low, zb), P(back, zc), [0, back, zc], [0, low, zb]], th)
    A.on(k, [.65, 3.2, z(3.2)], [0, .21, -.978], () => { k.plate(rect(1.26, 1.2), .05, { b: .02 }); k.one(() => { for (const v of [-.4, .4]) k.at(.66, .06, v, () => A.brick(k, .2, .07, .16)) }); k.at(-.44, .06, -.1, () => A.handle(k, .24)) })
    A.on(k, [1.6, 2.44, z(2.44)], [0, .21, -.978], () => A.handle(k, .1, .1)); A.on(k, [1.5, 3.62, z(3.62)], [0, .21, -.978], () => A.liftEye(k, .08), [0, 1, 0]); A.on(k, [1.2, low + .04, zb], [0, .21, -.978], () => A.brick(k, 2.3, .05, .06))
    // the air openings of the engine, low in the side; ribs along the upper edge inside
    A.on(k, [S(2.48), 2.48, -.18], [1, .225, 0], () => A.louvre(k, 2.06, .66, { n: 5, cross: 3, rim: .07, h: .1 }))
    k.one(() => { for (const q of [-3.8, -2.8, -1.7, -.6]) k.at(S(3.05) - .16, 3.0, q, () => A.brick(k, .09, 1.6, .09), [0, 0, .22]) })
    A.on(k, P(2.44, -3.5), [1, .225, 0], () => A.handle(k, .34, .1), [0, .7, 1]); A.on(k, P(2.98, -4.0), [1, .225, 0], () => A.brick(k, .16, .09, .1)); for (const q of [-1.35, -1.6]) A.on(k, P(high - .1, q), [1, .225, 0], () => A.liftEye(k, .07), [0, 1, 0])
    A.on(k, [1.86, 4.16, .17], [.45, .55, .7], () => A.liftEye(k, .07), [0, 1, 0])
  })
}
/** What stands in the box: a floor, the hump over the engine, racks for rounds and charges, two folding seats. */
export function boxInside(k) {
  k.at(0, 2.1, -2.9, () => k.plate(rect(4.6, 4.0), .05, { m: 'frame', b: 0 })); k.at(0, 2.1, -.45, () => { k.box(2.5, .8, 1.9, { b: .05, foot: true }); k.at(0, .8, -.6, () => A.louvre(k, 1.5, .6, { n: 4, cross: 1 })) })
  k.mirror(s => {
    // the rack with round holes for the shells at the back, a chest for the charges before it
    k.at(1.7, 2.12, -4.0, () => { k.box(.86, .95, 1.2, { b: .04, foot: true }); k.one(() => { for (const x of [-.2, .2]) for (const z of [-.38, 0, .38]) k.at(x, .955, z, () => { k.lathe([[.17, 0], [.17, .03], [.13, .03]], { n: 10, m: 'main' }); k.lathe([[.14, .004], [0, .005]], { n: 9, m: 'ink' }) }) }); if (s < 0) for (const [x, z] of [[-.2, .38], [.2, 0]]) k.at(x, .9, z, () => k.lathe([[.12, 0], [.12, .12], [.05, .3], [0, .31]], { n: 9, m: 'metal' })) })
    k.at(1.84, 2.12, -2.4, () => A.bin(k, .6, .62, 1.5, { straps: 0 })); k.at(1.08, 2.12, -1.95, () => { k.rod(.05, .55, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .55, 0, () => k.lathe([[.2, 0], [.23, .03], [.2, .09], [0, .1]], { n: 12, m: 'trim' })) })
  })
}

// ---------------------------------------------------------------- Hummel
/** What lies on the outside: the folded prop for the barrel, the towing cable in a ring on the deck, one lamp, tools and boxes on the fenders, the aerial on the right. */
function gearH(k, { army }) {
  const D = (x, z, h = 0) => [x, deckY(z) + h, z], n0 = [0, .949, .316]
  // the prop: two tubes that lie crossed, each on its foot and with half a ring at its end; upright they hold the barrel between them
  k.mirror(s => {
    k.at(1.12, deckY(4.6), 4.6, () => { for (const x of [-.09, .09]) k.at(x, .1, 0, () => A.brick(k, .05, .22, .2)); k.at(0, .14, 0, () => k.rod(.05, .26, { axis: 'x', m: 'metal', n: 7 })) })
    k.tube([D(1.12, 4.6, .15), D(.1, 4.38, s > 0 ? .19 : .3), D(-1.02, 4.12, s > 0 ? .22 : .34)], .062, { n: 7, step: 2 })
    A.on(k, D(-1.16, 4.08, s > 0 ? .2 : .32), n0, () => A.arc(k, [.2, .25], [-.1, .16], [-PI * .55, PI * .55], { axis: 'y', n: 9, m: 'main' }), [1, 0, .3])
  })
  k.at(0, deckY(4.36) + .24, 4.36, () => A.brick(k, .16, .2, .14))
  // the cable, on two hooks
  A.on(k, D(-.72, 3.66, .03), n0, () => { const p = Array.from({ length: 19 }, (_, i) => { const t = .5 + i / 18 * (PI * 2 - .7); return [Math.cos(t) * .5, .02, Math.sin(t) * .5] }); A.cable(k, p, { r: .034, step: 2, eyes: false, m: 'metal' }); for (const q of [p[0], p[18]]) k.at(q[0], .02, q[2], () => k.lathe([[.03, -.03], [.075, -.03], [.075, .03], [.03, .03], [.03, -.03]], { n: 8, m: 'metal', hi: [] })); for (const [x, z] of [[-.3, .42], [.42, -.3]]) k.at(x, .05, z, () => A.brick(k, .08, .12, .05)) })
  k.at(2.1, 2.09, 3.98, () => A.lamp(k, .17, { foot: .14 })); k.at(-2.06, 2.09, 4.1, () => A.notek(k))
  k.at(-2.1, 2.09, 3.12, () => { A.bin(k, .62, .5, .56, { straps: 0 }); k.at(0, .27, .29, () => A.on(k, [0, 0, 0], [0, 0, 1], () => A.handle(k, .24, .07))) }); for (const z of [2.56, 2.2]) k.at(-2.12, 2.09, z, () => A.jerrycan(k), [0, PI / 2, 0]); k.at(-2.12, 2.42, 2.38, () => A.brick(k, .68, .05, .74))
  k.at(2.3, 2.09, 2.6, () => A.tool(k, 'shovel', 1.05)); k.at(2.0, 2.09, 2.5, () => A.tool(k, 'axe', .95)); k.at(2.06, 2.09, 3.36, () => A.tool(k, 'block', .7))
  const n = [1, .225, 0]; k.mirror(() => { A.on(k, [boxSide(3.4) + .01, 3.4, -1.2], n, () => A.wrapMark(k, army, .36)) })
  k.at(-1.72, 2.52, 2.0, () => { A.aerial(k, 1.9); k.at(.02, -.03, 0, () => A.brick(k, .24, .06, .18)) })
}
/** The mount that carries the gun: two cheeks on a turning plate over the engine, and the shield that swings with it behind the opening of the box. */
function mountH(k) {
  const Y = 4.1, f = y => boxFace(y + Y) + .1 - .1
  k.at(0, -1.2, -.3, () => k.lathe([[.98, 0], [.98, .1], [.9, .14], [0, .14]], { n: 22, hi: [1] }))
  k.mirror(() => { sheet(k, [[.42, .26, f(.26)], [.98, .26, f(.26)], [.98, -1.0, f(-1.0)], [.42, -1.0, f(-1.0)]], .06); sheet(k, [[.98, .26, f(.26)], [1.22, .26, f(.26) - .34], [1.22, -1.0, f(-1.0) - .34], [.98, -1.0, f(-1.0)]], .06); sheet(k, [[.42, .26, f(.26)], [.42, .1, f(.1) - .62], [.42, -1.0, f(-1.0) - .5], [.42, -1.0, f(-1.0)]], .05) })
  k.mirror(() => k.at(.42, 0, 0, () => A.prism(k, [[-.9, -1.08], [.62, -1.08], [.5, -.5], [.16, .05], [-.3, .05], [-.66, -.5]], { w: .1, b: .025 }))); k.at(-.52, -.14, -.06, () => k.rod(.13, 1.04, { axis: 'x', m: 'main', n: 10 }))
  // the gunner's side, on the left: two hand wheels and the sight
  k.at(.6, -.42, -.9, () => { for (const [x, y, z] of [[.1, 0, -.2], [.22, -.34, -.02]]) k.at(x, y, z, () => { k.lathe([[.2, -.03], [.25, -.03], [.25, .03], [.2, .03], [.2, -.03]], { axis: 'z', n: 14, m: 'metal' }); k.one(() => { for (const a of [0, PI / 3, -PI / 3]) k.at(0, 0, 0, () => A.brick(k, .42, .04, .03, { m: 'metal' }), [0, 0, a]) }); k.lathe([[.05, 0], [.05, .4], [0, .4]], { axis: 'z', n: 6, m: 'frame' }) }); k.at(.02, .5, .2, () => { A.brick(k, .14, .4, .2, { m: 'frame' }); k.at(0, .26, 0, () => k.rod(.05, .3, { m: 'frame', n: 7 })) }) })
}
/** A tube along Z with camouflage that keeps smooth outlines. p: [z, radius] ... */
const pipe = (k, p, { y = 0, n = 16, camo, off, cap = false }) => castSkin(k, p.flatMap(([z, r], i) => { if (!i) return [[z, r]]; const [z0, r0] = p[i - 1], m = Math.ceil((z - z0) / .22); return Array.from({ length: m }, (_, j) => [z0 + (z - z0) * (j + 1) / m, r0 + (r - r0) * (j + 1) / m]) }).map(([z, r]) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [Math.cos(a) * r, y + Math.sin(a) * r, z] })), { camo, off, cap })
/** The 15 cm howitzer from its trunnions on: the barrel in its cradle, one cylinder above it and a thick one below that stands out of the box in front. */
function howitzer15(k, { camo, off = [2, 0, 1] }) {
  const o = { camo, off }
  A.coat(k, o, () => {
    k.at(0, -.36, 0, () => A.prism(k, [[-1.7, -.16], [2.0, -.16], [2.12, -.04], [2.12, .1], [-1.7, .12]], { w: .6, b: .035 })); k.mirror(() => k.at(.27, -.2, 1.5, () => A.brick(k, .1, .1, 1.0))); for (const z of [-1.0, .1]) k.at(0, .24, z, () => k.box(.5, .5, .14, { b: .03 }))
    // the tray that a shell is pushed in from
    k.at(0, -.3, -2.3, () => { k.at(0, -.05, 0, () => A.brick(k, .36, .05, 1.2)); for (const s of [1, -1]) k.at(s * .2, .03, 0, () => A.brick(k, .05, .16, 1.2), [0, 0, s * -.5]) })
  })
  pipe(k, [[-.7, .2], [2.0, .2]], { ...o, y: -.58 }); pipe(k, [[2.0, .2], [2.03, .26], [2.34, .27]], { ...o, y: -.58 }); k.at(0, -.58, 2.34, () => k.lathe([[.27, 0], [.25, .1], [.19, .18], [.11, .21], [.11, .28], [.04, .31], [0, .31]], { axis: 'z', n: 16, hi: [4] }))
  pipe(k, [[-1.7, .16], [-1.68, .17], [1.36, .17]], { ...o, y: .52 }); pipe(k, [[1.36, .17], [1.38, .21], [1.64, .21]], { ...o, y: .52 }); k.at(0, .52, 1.64, () => k.lathe([[.21, 0], [.15, .07], [.08, .08], [0, .08]], { axis: 'z', n: 16, hi: [0] })); k.at(0, .52, -1.7, () => k.lathe([[0, 0], [.16, 0]], { axis: 'z', n: 14 }))
  k.moving('recoil', [0, 0, 1], () => {
    A.coat(k, o, () => k.at(0, 0, -1.42, () => { k.box(.68, .66, .62, { b: .06 }); k.at(-.05, 0, -.34, () => k.lathe([[0, -.02], [.16, -.02], [.16, .1]], { axis: 'z', n: 12, m: 'ink' })); k.at(.42, .1, 0, () => k.rod(.05, .4, { m: 'metal', n: 7 })) }))
    pipe(k, [[-1.12, .33], [.2, .33]], o); pipe(k, [[.2, .33], [.26, .295], [3.06, .29]], o); pipe(k, [[3.06, .29], [3.09, .31], [3.17, .31], [3.2, .265]], o); pipe(k, [[3.2, .265], [5.1, .238], [6.92, .215]], o); k.at(0, 0, 6.92, () => { k.lathe([[.215, 0], [.13, 0]], { axis: 'z', n: 16, m: 'main' }); k.lathe([[.13, .003], [.12, -.3], [0, -.3]], { axis: 'z', n: 14, m: 'ink' }) })
  })
  return { mouth: [[0, 0, 6.92]] }
}
// Hummel: a long hull on eight small wheels, a front deck that climbs to it in one plane with the small box of the driver on the left, and at the back a big open box of thin leaning plates with air slots low in its sides; out of its front comes a very thick plain howitzer barrel between two recoil tubes, one above and one below.
models['de-hummel'] = { family: 'de-hummel-nashorn', real: true, paint: YELLOW, build(rig, u) {
  const o = { army: u.army }, camo = [A.bands({ width: 1.1, gap: 2.3, slant: -.2, wave: 1.2, seed: 12 }), A.bands({ width: .85, gap: 2.55, slant: -.2, wave: 1.2, seed: 12, m: 'trim', at: 1.65 })].map(l => ({ ...l, grain: .55 }))
  carriageGear(rig)
  rig.add('body', null, k => { A.coat(k, { camo }, () => { carriage(k); gunBox(k); gearH(k, o) }); boxInside(k) })
  const tur = rig.node(null, [0, 4.1, -.1]); rig.tick.push(q => { tur.rotation.y = Math.max(-.26, Math.min(.26, q.aim ?? 0)) }) // the gun swings 15 degrees to each side, no more
  rig.add('turret', tur, k => mountH(k))
  rig.main = rig.add('main', rig.node(tur, [0, 0, 0], [-.07, 0, 0]), k => howitzer15(k, { camo }))
  return { tur }
} }
