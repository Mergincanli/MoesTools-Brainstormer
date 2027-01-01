// The Panzer IV family, from measured plans and museum pieces. z = 0 is the middle of the turret ring, one metre is 1.7. +X is the left side.
// The big parts are made to be used again: gear4, tub4, box4, engine4, fenders4, hull4 (all of those), deck4, skirts4, turret4, turretKit4, cupola4, bin4, turretSkirt4, jacket4, gunShort4, gunLong4.
// Small ones: idler4, steelWheel4, extra4 (welded plates of 1942-43), smoke4, number4 (black figures with a white edge), pipes4 (the late exhaust), meshSkirts4, slabs4 (a body of flat plates), spots4 (small dots over the camouflage of late 1944). The low casemate of the IV/70: tubLow4, casemateLow4, wallsLow4, frontLow4, roofLow4, gunLow4, kitLow4; for the Jagdpanzer IV of spring 1944: gunShortLow4, kitItaly4, paste4 (ridged paste as flat strips that follow the camouflage), spray4 with wander4 (thin sprayed lines on a plate) and sprayRound4 (the same on a round casting). The tall one of the Brummbär: casemateTall4, kitTall4, gunTall4, skirtsTall4.
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { painted, panel, plain, stencil } from './rolling.js'

export const models = {}
const PI = Math.PI, add = (a, b, t = 1) => a.map((x, i) => x + b[i] * t)
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, from 1943 on. */
export const YELLOW = { ...STEEL, main: '#c3a468', panel: '#5e6b41', trim: '#75452f' }
/** The dark grey of the first years. panel: a shade darker, trim: wood. */
export const GREY = { ...STEEL, main: '#656d74', panel: '#565e65', trim: '#8a6a48' }
/** The brown-yellow of Africa, with patches of grey-green. */
export const AFRICA = { main: '#bd9a5e', panel: '#8e8c66', trim: '#8a6a48' }
/**
 * The rod aerial of the German army's radios, in metres, upright on 0: a ribbed rubber foot on a round flange, the bare stud with its clamp and wing nut, and a tube in three steps that gets thinner. h: its top above the foot's base (2.05 with the 2 m rod of the tank radio, about 1.45 with the 1.4 m rod). foot: 'bell' (on tanks), 'drum' (the low round box on thin armour) or false. lean: to the back. Call it inside real(), or with unit2m() in kit units.
 */
export const rod2m = (k, { h = 2.05, foot = 'bell', lean = 0 } = {}) => k.at(0, 0, 0, () => {
  if (foot === 'bell') { k.lathe([[.042, 0], [.042, .01], [.034, .013]], { n: 10, hi: [1] }); k.lathe([[.034, .01], [.036, .026], [.028, .036], [.03, .048], [.023, .056], [.025, .068], [.018, .078], [.016, .1], [0, .1]], { n: 9, m: 'rubber' }) }
  if (foot === 'drum') { k.lathe([[.043, 0], [.043, .014], [.034, .018], [.032, .074], [.04, .08], [.04, .096], [.03, .104], [0, .106]], { n: 12, hi: [1, 5] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(Math.sin(a) * .034, .046, Math.cos(a) * .034, () => A.brick(k, .01, .052, .01), [0, a, 0]) } }) }
  k.lathe([[.008, .09], [.008, .118], [.0145, .12], [.0145, .15], [.01, .152]], { n: 7, m: 'metal' }); k.at(.018, .135, 0, () => A.brick(k, .022, .008, .026, { m: 'metal' }))
  const a = .15 + (h - .15) * .36, b = .15 + (h - .15) * .7; k.lathe([[.0105, .145], [.0098, a], [.0078, a + .006], [.0072, b], [.0055, b + .006], [.0042, h], [0, h]], { n: 6, m: 'ink' })
}, [-lean, 0, 0])
/** The same where a file draws in kit units (1.7 to the metre). */
export const unit2m = (k, o) => k.at(0, 0, 0, () => rod2m(k, o), [0, 0, 0], A.M)

// ================================================================ what it runs on
/** One link of its 40 cm track. */
export const link4 = A.castLink({ guides: 1, pockets: 3 })
/** The small double road wheel: a ribbed dish with a bolted hub cap. */
export function wheel4(k, r = .4, { ribs = true, twin = true, spare = false } = {}) {
  const h = .22, q = r - .083, X = (p, o) => k.lathe(p, { axis: 'x', n: 13, ...o })
  X([[r - .01, .05], [r, h - .025], [r - .02, h], [q, h]], { m: 'rubber' }); if (twin) { X([[q, -h], [r - .02, -h], [r, -.05], ...(spare ? [[r - .02, -.03], [q, -.03]] : [])], { m: 'rubber', n: 13 }); if (spare) X([[q, -.04], [0, -.04]], { m: 'main', n: 10 }); X([[0, .05], [r - .02, .05]], { m: 'rubber', n: 6 }); X([[0, -h + .01], [q, -h + .01]], { m: 'frame', n: 7 }) }
  // the dish with eight soft ribs around the hub cap, and its six bolts, each in a notch
  k.one(() => {
    X([[q, h - .005], [q * .93, h + .012], [q * .84, h - .055], [q * .5, h - .04], [q * .5, h + .03], [q * .42, h + .06], [q * .16, h + .06], [q * .14, h + .045], [0, h + .045]], { m: 'main', hi: [0, 4] })
    A.begin(k, 'ink'); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6 * PI * 2, P = (y, z) => [h + .05, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)]; k.quad(P(q * .47, -.03), P(q * .47, .03), P(q * .36, .02), P(q * .36, -.02), [1, 0, 0]) }
    if (!ribs) return; A.begin(k, 'main'); const I = [1, 0, 0]
    for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2, S = Math.sin(t), C = Math.cos(t), P = (x, y, z) => [x, y * C - z * S, y * S + z * C], y0 = q * .48, y1 = q * .84, o = h - .06, e = h + .005, f = h - .04, d = .022; k.quad(P(e, y0, -d), P(f, y1, -d), P(f, y1, d), P(e, y0, d), undefined, I); k.quad(P(o, y0, -d), P(o, y1, -d), P(f, y1, -d), P(e, y0, -d), undefined, I); k.quad(P(e, y0, d), P(f, y1, d), P(o, y1, d), P(o, y0, d), undefined, I) }
  })
  A.studs(k, 6, q * .425, h + .05, .02, 'main', PI / 6)
}
/** A return roller with its tyre. */
export const roller4 = (k, r = .215) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 12, ...o }); X([[r, -.17], [r, .15], [r - .02, .17], [r - .055, .17]], { m: 'rubber' }); X([[r - .055, .165], [r - .07, .13], [r * .45, .14], [r * .42, .21], [r * .3, .23], [0, .23]], { m: 'main', hi: [3] }); X([[0, -.17], [r, -.17]], { m: 'frame', n: 7 }) }
/** The same, all of steel with spokes, from the end of 1943. */
const steelRoller4 = (k, r = .215) => { const X = (p, o) => k.lathe(p, { axis: 'x', n: 12, ...o }); X([[r, -.15], [r, .15], [r - .05, .16], [r - .05, .06]], { m: 'main', hi: [1] }); X([[r - .05, .08], [0, .08]], { m: 'ink', n: 7 }); X([[r * .45, .07], [r * .42, .19], [0, .2]], { m: 'main', n: 8, hi: [1] }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.11, 0, 0, () => k.at(0, r * .6, 0, () => A.brick(k, .04, r * .5, .05)), [i / 5 * PI * 2, 0, 0]) }) }
/** The road wheel with a rim of steel and its rubber inside, from the autumn of 1944: a smooth dish, a dark ring and a small hub cap. */
export function steelWheel4(k, r = .4, { spare = false } = {}) {
  const h = .2, X = (p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })
  X([[r, .05], [r, h - .02], [r - .015, h], [r - .055, h], [r - .06, h - .06]], { m: 'main', hi: [2] }); X([[r - .055, h - .05], [r * .66, h - .035]], { m: 'rubber' }); X([[r * .7, h - .06], [r * .66, h - .005], [r * .4, h - .03], [r * .38, h + .05], [r * .3, h + .08], [0, h + .08]], { m: 'main', hi: [1, 4] })
  X([[r - .05, -h], [r - .015, -h], [r, -h + .02], [r, -.05]], { m: 'main', n: 14 }); if (spare) X([[r, -.05], [0, -.05]], { m: 'main', n: 14 }); X([[0, .05], [r, .05]], { m: 'frame', n: 7 }); X([[0, -h + .02], [r - .05, -h + .02]], { m: 'frame', n: 7 })
}
/** The idler: two rings of steel tube with seven round spokes each on one hub, 0.69 m across; you look through between them. cast: the later one, whose spokes are channels with two thin edges. */
export function idler4(k, r = .585, { cast = false } = {}) {
  const t = .048, R = r - t, X = (p, o) => k.lathe(p, { axis: 'x', ...o }), n = 7, H = .165
  for (const [x, s] of [[.15, 1], [-.13, 0]]) {
    X(cast ? [[r - .1, x - .05], [r, x - .05], [r, x + .03], [r - .015, x + .045], [r - .09, x + .045], [r - .1, x + .03], [r - .1, x - .05]] : Array.from({ length: 7 }, (_, i) => { const a = -PI / 2 + i / 6 * PI * 2; return [R + Math.cos(a) * t, x + Math.sin(a) * t] }), { m: 'main', n: s ? 24 : 16, ...(cast ? { hi: [2] } : { soft: true }) })
    k.one(() => { for (let i = 0; i < n; i++) k.at(x, 0, 0, () => {
      if (cast) { for (const z of s ? [.042, -.042] : [0]) k.at(0, (H + r - .07) / 2, z, () => A.brick(k, .085, r - .07 - H + .04, s ? .026 : .09)); if (s) k.at(-.025, (H + r - .07) / 2, 0, () => A.brick(k, .03, r - .07 - H + .04, .08)) } else k.lathe([[s ? .05 : .042, H - .03], [s ? .04 : .034, R]], { n: s ? 7 : 4 })
    }, [(i + .5) / n * PI * 2, 0, 0]) })
  }
  X([[H, -.18], [H, .17], [H * .86, .195], [H * .62, .195], [H * .55, .25], [H * .45, .27], [0, .27]], { m: 'main', n: 14, hi: [1, 4] }); if (cast) A.studs(k, 8, H * .8, .19, .02)
}
/**
 * The running gear of a Panzer IV, measured: eight small wheels in four sprung pairs, the drive wheel in front.
 * rollers: 'rubber', 'steel' (from the end of 1943) or 'hidden' (a plain one, behind side plates), count: 4 or 3 (the last ones), z: moves all of it, wheel(k, r): another road wheel, steel: how many of the wheels in front are the all-steel ones. sprocket: 'open' (six spokes) or 'late' (thin spokes in six pairs). idler: 'tube' or 'cast'.
 */
export const gear4 = (rig, { z = 0, w = .68, rollers = 'rubber', count = 4, wheel = wheel4, steel = 0, sprocket = 'open', idler = 'tube' } = {}) => {
  const at = Array.from({ length: 8 }, (_, i) => 3.19 - i * .8595 + z), y = .54, late = sprocket === 'late'
  return A.gear(rig, {
    half: 2.09, w, pitch: .204, in: .05, link: link4, sag: .02, road: [{ at: at.slice(0, steel), y, r: .4, look: steelWheel4 }, { at: at.slice(steel), y, r: .4, look: wheel }].filter(q => q.at.length),
    sprocket: { at: [4.16 + z, 1.24], r: .55, look: k => A.spoked(k, .55, { x: [.14, .26], rows: [-.18, .2], n: 14, teeth: 20, spokes: 6, arm: late ? .045 : .13, pair: late ? .068 : 0, hub: .46, rim: .12, bolts: 12, dome: late ? .04 : .1, tooth: .08 }) },
    idler: { at: [-4.05 + z, 1.04], r: .585, look: k => idler4(k, .585, { cast: idler === 'cast' }) },
    rollers: { at: (count === 3 ? [2.53, .1, -2.35] : [2.53, .96, -.69, -2.35]).map((q, i) => [q + z, 1.53 - i * .02]), r: .215, look: rollers === 'hidden' ? k => k.lathe([[0, -.17], [.215, -.17], [.215, .16], [0, .18]], { axis: 'x', m: 'frame', n: 8 }) : rollers === 'steel' ? steelRoller4 : roller4 },
    // on the side of the hull: a bolted bracket for each pair with the round pot of its arms, a stop over the front wheel of each pair and over the last one, two filler caps, the round housing of the drive
    still: k => {
      const W = -.505, O = (y, q, fn) => A.on(k, [W, y, q], [1, 0, 0], fn, [0, 1, 0])
      for (let i = 0; i < 4; i++) { const c = (at[i * 2] + at[i * 2 + 1]) / 2; O(.86, c, () => { k.plate(A.oblong(.54, .58, .13, 1), .035, { b: .01 }); k.one(() => { for (const [x, v] of [[-.15, .23], [-.05, .245], [.05, .245], [.15, .23], [-.22, .13], [.22, .13], [-.22, .01], [.22, .01]]) k.at(x, .035, v, () => k.lathe([[.026, 0], [0, .03]], { n: 5 })) }) })
        k.at(W, .9, c, () => k.lathe([[.17, .02], [.165, .15], [.14, .2], [0, .2]], { axis: 'x', n: 14, m: 'main', hi: [2] })); k.at(W + .13, .72, c, () => A.brick(k, .25, .34, .33)); k.at(-.25, .6, c, () => { k.lathe([[.16, 0], [.16, .06], [.1, .09], [0, .09]], { axis: 'x', n: 11, m: 'main', hi: [1] }); A.studs(k, 5, .12, .07, .018) })
        for (const s of [1, -1]) k.at(-.2, .56, c + s * .22, () => A.brick(k, .1, .12, .4, { m: 'frame' }), [s * .12, 0, 0]) }
      k.one(() => { for (const q of [0, 2, 4, 6, 7]) { const c = at[q] - .04; for (const s of [1, -1]) k.at(W + .1, 0, c + s * .075, () => A.prism(k, [[-.02, 1.17], [.02, 1.17], [.02 + s * .05, .96], [-.02 + s * .05, .96]], { w: .2, b: .006 })); k.at(W + .02, 1.06, c, () => A.brick(k, .03, .22, .17)); k.at(W + .13, .97, c, () => A.brick(k, .2, .05, .24)) } })
      for (const q of [.96, -.69]) O(1.56, q - .4 + z, () => { k.lathe([[.17, 0], [.17, .03], [.145, .045], [0, .045]], { n: 14, hi: [1] }); k.at(-.16, .02, 0, () => A.brick(k, .14, .03, .1)) })
      O(1.26, 3.58 + z, () => { k.lathe([[.48, 0], [.48, .05], [.42, .065], [.4, .14], [.3, .17], [0, .17]], { n: 20, hi: [1] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(Math.sin(a) * .45, .055, Math.cos(a) * .45, () => k.lathe([[.026, 0], [0, .03]], { n: 4 })) } }) })
    },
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
/** The track guards: flat, bent down in front and at the back, with hinged flaps. shade: no camouflage on the flat part, which side plates hide. rear: false leaves off the flaps at the back, front: false those in front. */
export function fenders4(k, { shade = false, rear = true, front = true } = {}) {
  const mid = () => A.prism(k, [[4.18, 2.13], [4.18, 2.07], [-4.1, 2.07], [-4.1, 2.13]], { w: .87, b: .015 })
  k.mirror(() => {
    k.at(2.015, 0, 0, () => {
      A.prism(k, front ? [[4.16, 2.13], [4.78, 1.99], [5.06, 1.55], [5.02, 1.52], [4.75, 1.94], [4.16, 2.07]] : [[4.16, 2.13], [4.78, 1.99], [4.8, 1.88], [4.75, 1.88], [4.73, 1.94], [4.16, 2.07]], { w: .87, b: .015 }); shade ? plain(k, mid) : mid(); if (rear) A.prism(k, [[-4.08, 2.13], [-4.98, 1.64], [-4.96, 1.59], [-4.08, 2.07]], { w: .87, b: .015 })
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
/** Where a point x, y lies on the driver's plate and on the plate below the nose. */
const frontAt = (x, y) => [x, y, 3.12 - (y - 2.11) * .17], chinAt = (x, y) => [x, y, 4.71 - (1.62 - y) * .305]
/** The extra plates of 30 mm that were welded on from the winter of 1942 on: one on the driver's front, cut out for his visor and the machine gun, one on the nose, cut out for the towing brackets. */
export function extra4(k) {
  const put = (P, n, hi) => panel(k, P.map(p => add(p, n, .055)), { th: .055, out: n, hi })
  put([[1.57, 2.12], [1.06, 2.12], [1.06, 2.53], [.8, 2.53], [.8, 2.64], [.42, 2.64], [.42, 2.53], [.15, 2.53], [.15, 2.12], [-1.57, 2.12], [-1.6, 2.72], [1.6, 2.72]].map(p => frontAt(...p)), [0, .168, .986], [10])
  put([[1.03, 1.6], [1.03, 1.22], [1.58, 1.22], [1.58, .97], [-1.58, .97], [-1.58, 1.22], [-1.03, 1.22], [-1.03, 1.6]].map(p => chinAt(...p)), [0, -.29, .957], [7])
}
/** The driver's visor (left), the machine gun (right). extra: with the welded plates of extra4. */
export function face4(k, { extra = false } = {}) {
  if (extra) extra4(k)
  onFront(k, .61, 2.32, () => { k.plate(A.oblong(.8, .34, .05), .1, { b: .03 }); k.at(0, .11, .05, () => { k.at(0, .06, .07, () => A.brick(k, .82, .16, .14)); k.at(0, .03, -.06, () => A.brick(k, .62, .02, .07, { m: 'ink' })); k.at(0, .04, -.14, () => A.brick(k, .7, .1, .08)) }) })
  onFront(k, -1.02, 2.42, () => k.at(0, extra ? .05 : 0, 0, () => A.ballMount(k, { r: .3, hood: true, gun: .62, lean: .17 })))
}
/** The two crew hatches in front of the turret. */
export const hatches4 = k => k.mirror(() => k.at(1.14, roof4(0, 2.3) + .005, 2.3, () => { k.plate(A.oblong(.94, .94, .14, 1), .05, { b: 0 }); k.at(0, .05, 0, () => k.plate(A.oblong(.82, .82, .12, 1), .08, { b: .03 })); k.at(.1, .13, -.08, () => k.lathe([[.17, 0], [.16, .03], [0, .03]], { n: 9 })); k.one(() => { for (const x of [-.24, .24]) { k.at(x, .15, .28, () => A.brick(k, .11, .05, .36)); k.at(x, .11, .48, () => A.brick(k, .2, .12, .09)) } }) }, [.12, 0, 0]))
/** The engine deck: two large lids with slats, the small box over the filler, caps and hinges. half: how far out the hinges are. */
export function engineDeck4(k, { half = 1.86 } = {}) {
  const D = (x, z, fn) => k.at(x, 2.845 + (z + 1.46) * .03, z, fn, [-.03, 0, 0])
  D(-1.22, -2.62, () => { k.plate(rect(1.36, 2.08, .05), .045, { b: .015 }); k.at(0, .04, .16, () => A.louvre(k, .7, 1.2, { n: 8, cross: 1, rim: .07 })); k.at(.44, .05, -.05, () => A.handle(k), [0, PI / 2, 0]) }); D(.78, -2.78, () => { k.plate(rect(1.86, 1.76, .05), .045, { b: .015 }); k.at(.34, .04, -.2, () => A.louvre(k, .7, 1.2, { n: 8, cross: 1, rim: .07 })); k.at(-.46, .04, .3, () => { k.plate(rect(.36, .62, .05), .11, { b: .03 }) }) })
  k.one(() => { for (const z of [-1.95, -2.65, -3.3]) D(-half, z, () => k.at(0, .05, 0, () => A.brick(k, .2, .08, .14))) }); D(1.4, -1.66, () => A.roundHatch(k, .16, { grip: false, hinge: null })); D(-.1, -1.72, () => A.handle(k, .3))
}
/** The two upright pipes that took the place of the muffler in the autumn of 1944: each stands in a box on the back plate and leans back a little. */
export const pipes4 = k => { for (const x of [.42, -.98]) k.at(x, 1.58, -4.36, () => {
  k.at(0, .06, .06, () => A.brick(k, .36, .3, .3)); k.at(0, .16, -.05, () => A.brick(k, .4, .06, .4))
  k.at(0, .12, -.04, () => { k.lathe([[.135, 0], [.135, .78], [.15, .79], [.15, .84], [.115, .84], [.11, .6]], { n: 12, m: 'frame', hi: [3] }); k.lathe([[.115, .7], [0, .7]], { n: 9, m: 'ink' }); k.lathe([[.15, .3], [.15, .36]], { n: 12, m: 'main' }) }, [-.2, 0, 0])
}) }
/** The back: the big muffler across it (muffler: false leaves it off, 'pipes' puts two upright pipes there), the small upright one of the generator (small: false leaves it off), the towing bracket, a lamp (lamp: false leaves it off). */
export function back4(k, { small = true, muffler = true, lamp = true } = {}) {
  if (muffler === 'pipes') pipes4(k); if (muffler === true) k.at(-.42, 1.86, -4.42, () => { k.lathe([[0, -.94], [.2, -.94], [.27, -.86], [.27, .86], [.2, .94], [0, .94]], { axis: 'x', m: 'frame', n: 14, hi: [1, 3] }); for (const x of [-.66, .3]) k.lathe([[.28, x], [.295, x], [.295, x + .08], [.28, x + .08]], { axis: 'x', m: 'main', n: 12 }); k.tube([[-.1, .2, 0], [-.1, .34, -.04], [-.12, .44, -.12]], .085, { m: 'frame', n: 8, step: 2 }); A.on(k, [-.12, .44, -.12], [-.15, .77, -.62], () => { k.lathe([[.085, -.03], [.1, -.02], [.1, .015], [.07, .015], [.065, -.01]], { m: 'frame', n: 9, hi: [2] }); k.lathe([[.07, 0], [0, 0]], { m: 'ink', n: 8 }) }); for (const x of [-.62, .34]) k.at(x, -.24, .1, () => A.brick(k, .3, .16, .3)) })
  if (small) k.at(.84, 1.5, -4.32, () => { k.lathe([[0, 0], [.17, 0], [.2, .05], [.2, .5], [.17, .56], [0, .56]], { n: 12, m: 'frame', hi: [1, 3] }); k.at(.3, .26, .04, () => A.brick(k, .22, .24, .16)); for (const y of [.14, .4]) k.at(0, y, .02, () => A.brick(k, .44, .05, .36)) })
  A.on(k, [0, 1.16, -4.18], [0, 0, -1], () => { k.plate(rect(3.1, .5), .05, { b: .02 }); k.one(() => { for (let i = 0; i < 5; i++) for (const z of [.2, -.2]) k.at((i - 2) * .7, .05, z, () => k.lathe([[.03, 0], [0, .035]], { n: 4 })) }); k.at(0, .05, -.06, () => { k.plate(rect(1.1, .3, .04), .08, { b: .02 }); for (const x of [-.1, .1]) k.at(x, .2, 0, () => A.brick(k, .06, .28, .24)); k.at(-.16, .24, 0, () => k.rod(.045, .32, { axis: 'x', m: 'metal', n: 6 })) }) })
  k.mirror(() => A.on(k, [1.24, 1.2, -4.22], [0, 0, -1], () => { k.lathe([[.17, 0], [.15, .14], [.11, .2], [.11, .3], [0, .3]], { n: 9, m: 'main', hi: [3] }) })); if (lamp) A.on(k, [-.62, 2.36, -4.03], [0, 0, -1], () => { k.at(-.12, .06, 0, () => A.brick(k, .16, .12, .12)); k.at(0, .08, 0, () => k.rod(.13, .1, { axis: 'y', n: 12 })) })
  k.at(1.9, 2.13, -4.24, () => { k.lathe([[.07, 0], [.07, .16], [0, .17]], { n: 8, m: 'frame' }) })
}
/** The half-round case on the left side, before the spare wheels. */
const case4 = (k, z) => onSide(k, z, 2.68, () => k.loft([{ y: 0, p: rect(.34, .36, .02) }, { y: .1, p: rect(.34, .36, .02) }, { y: .2, p: rect(.2, .36, .02) }]))
/**
 * Everything else on the hull. style: 'early' (1941-42: two lamps, vision ports in the sides, shovels and the aerial's trough on the right), 'mid' (the same in the winter of 1942-43: one lamp, spare wheels on the left) or 'late' (1943 on: one lamp, spare links on the nose, spare wheels on the left).
 * links: rows of spare links on the nose (0, 1: only the chin, 'top': only the slope, 2). extra: with the welded plates of extra4. aerial: true for the mast at the back. small: the generator's muffler, muffler: as in back4. wheels: the rack with two spare wheels. tools: true, 'few' (only what shows beside side plates) or false.
 */
export function deck4(k, { style = 'late', links = style === 'late' ? 2 : 0, small = true, muffler = true, wheels = style !== 'early', extra = false, box = true, tools = true } = {}) {
  const late = style === 'late', mid = style === 'mid', F = (x, z, fn, turn = 0) => k.at(x, 2.13, z, fn, [0, turn, 0])
  nose4(k, { plate: links === 0 || links === 1 }); if (box) { face4(k, { extra }); hatches4(k) } engineDeck4(k); back4(k, { small, muffler })
  if (links === 2 || links === 'top') onNose(k, 0, links === 2 ? 3.86 : 3.72, () => A.spareTrack(k, 7, link4, .66, .206))
  if (links === 1 || links === 2) onChin(k, 0, 1.42, () => A.spareTrack(k, 9, link4, .66, .206))
  // lamps
  F(1.86, 3.72, () => A.lamp(k, .16, { foot: .22, cover: late || mid })); if (!late && !mid) { F(-1.86, 3.5, () => A.lamp(k, .16, { foot: .22, cover: false })); F(2.16, 4.1, () => A.notek(k)) }
  if (!tools) return
  if (tools === 'few') { F(1.98, 3.08, () => A.tool(k, 'extinguisher', .9), .3); F(-2.2, 3.2, () => A.tool(k, 'sledge', .85)); F(-2.24, .9, () => A.tool(k, 'jack', .95), PI) } else if (late) {
    // left: extinguisher, cutters, rods for the barrel; right: jack, its block, crank, hammer and axe
    F(1.98, 3.08, () => A.tool(k, 'extinguisher', .9), .3); if (box) F(2.22, 2.3, () => A.tool(k, 'cutter', .9)); F(2.28, -2.6, () => A.tool(k, 'bar', .9)); F(-2.2, 3.2, () => A.tool(k, 'sledge', .85)); F(-2.26, 1.6, () => A.tool(k, 'jack', .95), PI); F(-2.2, .2, () => A.tool(k, 'block', .8)); F(-2.24, -2.6, () => A.tool(k, 'crank', .9)); F(-1.9, 2.62, () => A.tool(k, 'axe', .8), -.28)
  } else {
    // right, as on the maker's photo: bars, the jack, three pairs of spare shoes, the wooden trough for the aerial along the edge; left: extinguisher, cutter, bar, the rods for the barrel, two boxes and a case
    F(-2.0, 2.55, () => A.tool(k, 'bar', .85), -.27); F(-2.27, .62, () => A.tool(k, 'jack', .95), PI); F(-2.24, -3.3, () => A.tool(k, 'crank', .85))
    if (!mid) for (const z of [-.75, -1.6, -2.45]) F(-2.26, z, () => { k.at(0, .06, 0, () => { for (const q of [-.5, .5]) k.at(0, 0, q * .204, () => link4(k, .62, .204)) }, [PI, 0, 0]); k.one(() => { for (const x of [-.24, .24]) k.at(x, .06, 0, () => A.brick(k, .05, .08, .46)) }) }, PI / 2)
    k.at(-2.14, 2.7, -.85, () => { A.brick(k, .13, .13, 3.4, { m: 'trim' }); for (const z of [-1.5, -.5, .5, 1.5]) k.at(.01, 0, z, () => A.brick(k, .16, .17, .06)) })
    A.on(k, [2.05, 2.66, -2.72], [1, 0, 0], () => A.tool(k, 'rods', .9), [0, 0, 1])
    if (box && mid) k.at(-2.02, 2.24, 2.9, () => { A.brick(k, .05, .22, .98); k.at(-.06, -.09, 0, () => A.brick(k, .12, .03, .98)) }, [0, .96, 0])
    if (box) { if (!mid) for (const z of [2.0, 1.7]) onSide(k, z, 2.56, () => k.box(.26, .16, .48, { foot: true, b: .03 })); case4(k, 1.38) }
    F(2.0, 3.06, () => A.tool(k, 'extinguisher', .9), .28); F(2.26, 1.9, () => A.tool(k, 'cutter')); if (!mid) F(2.26, .3, () => A.tool(k, 'bar')); F(2.24, -2.0, () => A.tool(k, 'wrench')); F(2.22, -3.2, () => A.tool(k, 'sledge', .8))
    if (box) k.mirror(() => onSide(k, 2.52, 2.4, () => { k.plate(A.oblong(.54, .3, .05), .07, { b: .03 }); k.at(0, .075, 0, () => A.brick(k, .22, .02, .03, { m: 'ink' })) }))
  }
  if (wheels && box && !mid) case4(k, 1.08)
  if (wheels) k.at(2.24, 2.13, .02, () => { k.at(0, .24, 0, () => A.brick(k, .4, .48, 1.72)); for (const z of [.43, -.43]) k.at(.02, .5, z, () => wheel4(k, .4, { ribs: false, twin: false })) })
}
/**
 * The thin plates that hang along both sides, on a rail with arms. bays: which of the five plates are there on the left and on the right (from the front), drop: how far each hangs down.
 * They are flat sheets with a cut front corner; for wire mesh see meshSkirts4.
 */
export function skirts4(k, { left = [0, 1, 2, 3, 4], right = left, y0 = .77, y1 = 3.0, x = 2.74 } = {}) {
  const Z = [4.21, 2.37, .49, -1.25, -2.87, -4.49], rail = y1 - .36
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    // the rail, and the arms that hold it
    k.at(x - .06, rail - .02, -.1, () => A.brick(k, .05, .07, 8.3, { m: 'main' })); k.one(() => { for (const z of [1.3, -.4, -2.0, -3.7]) k.at((2.0 + x) / 2 - .02, rail + .01, z, () => A.brick(k, x - 1.98, .05, .09), [0, 0, 0]); for (const z of [3.2, 1.5, -.2, -1.9, -3.6]) k.at(x - .16, 2.03, z, () => A.brick(k, .3, .045, .07)) })
    for (const i of s > 0 ? left : right) {
      const a = Z[i] - (i ? .015 : 0), b = Z[i + 1] + .015, P = i ? [[a, y1], [a, y0], [b, y0], [b, y1]] : [[a - .7, y1], [a, y1 - .66], [a, y0 + .62], [a - .8, y0], [b, y0], [b, y1]]
      if (i === 4) P.splice(2, 2, [b, y0 + .41], [b, y1 - .32])
      k.at(x + (i % 2 ? .012 : 0), 0, 0, () => A.prism(k, P, { w: .05, b: .014 }))
      k.one(() => { for (const z of [a - .1, b + .1]) if (i || z < 3.6) k.at(x + .03, y1 - .2, z, () => A.brick(k, .02, .07, .12)); k.at(x + .027, 2.02, (a + b) / 2, () => A.brick(k, .015, .09, .09, { m: 'ink' })) })
    }
  }, [0, 0, 0], [s, 1, 1])
}

/** The rail for the wire mesh: [z, y] from front to back; it falls to the front. */
const RAIL4 = [[4.3, 2.44], [3.0, 2.64], [1.9, 2.79], [-4.3, 2.84]], railAt = z => { let i = 0; while (i < 2 && z < RAIL4[i + 1][0]) i++; const [a, b] = [RAIL4[i], RAIL4[i + 1]]; return lerp(a[1], b[1], (z - a[0]) / (b[0] - a[0])) }
/** The screens of wire mesh that came in place of the plates in the autumn of 1944: three on each side, on a pipe with hooks, seen through. left, right: which of the three hang there. camo: the camouflage of the vehicle runs on over them. */
export function meshSkirts4(k, { left = [0, 1, 2], right = left, x = 2.7, camo = [] } = {}) {
  // the lower edge of each, from front to back: [z, y]
  const LOW = [[[4.3, 1.28], [2.7, 1.01], [1.77, .97]], [[1.73, .97], [-1.68, .98]], [[-1.72, .98], [-2.7, 1.03], [-3.5, 1.24], [-4.0, 1.56], [-4.28, 1.92]]], I = [1, 0, 0], X = [0, 1, 0]
  k.mirror(s => {
    k.tube(RAIL4.map(([z, y]) => [x - .05, y, z]), .05, { n: 6, m: 'main', step: 1 })
    // the hooks on the rail, the arms to the edge of the roof, short struts out from the track guard, a leg under the front end
    k.one(() => { for (const z of [4.1, 3.1, 1.95, .15, -1.7, -2.85, -4.05]) k.at(x - .01, railAt(z) - .03, z, () => A.brick(k, .09, .2, .12)); for (const z of [1.62, -.9, -2.3, -3.6]) { const w = 2.0; k.at((w + x) / 2 - .02, railAt(z) - .02, z, () => A.brick(k, x - w, .05, .1)) } for (const z of [3.75, 2.3, .98, -.81, -2.2, -3.6]) k.at(x - .15, 2.12, z, () => A.brick(k, .36, .05, .09)) })
    k.at(x - .1, 2.37, 2.86, () => A.brick(k, .05, .55, .07), [.42, 0, 0])
    for (const i of s > 0 ? left : right) {
      const L = LOW[i], a = L[0][0], b = L[L.length - 1][0], P = [[a, railAt(a) - .05], ...L, [b, railAt(b) - .05]], top = [P[P.length - 1], P[0]]; if (i === 0) P.push([1.9, railAt(1.9) - .05], [3.0, railAt(3.0) - .05])
      const low = z => { let j = 0; while (j < L.length - 2 && z < L[j + 1][0]) j++; const [p, q] = [L[j], L[j + 1]]; return lerp(p[1], q[1], (z - p[0]) / (q[0] - p[0])) }
      // the frame: a flat strip above, a thin seam all round
      k.one(() => { A.begin(k, 'main'); const face = (p, q, w) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * w, (q[0] - p[0]) / l * w], C = [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]].map(([z, y]) => [x, y, z]); k.quad(...C, I); k.quad(...[...C].reverse().map(([, y, z]) => [x - .012, y, z]), [-1, 0, 0]) }; const m = mean(P); P.forEach((p, j) => { const q = P[(j + 1) % P.length], up = (p[1] + q[1]) / 2 > 2.1, c = (q[0] - p[0]) * (m[1] - p[1]) - (q[1] - p[1]) * (m[0] - p[0]); face(p, q, (up ? .09 : .045) * Math.sign(c)) }) })
      k.clear(() => {
        A.begin(k, 'frame'); const flat = (Q, n) => { for (let j = 1; j + 1 < Q.length; j++) k.tri(Q[0], Q[j], Q[j + 1], n) }, S = P.map(([z, y]) => [x - .006, y, z]); flat(S, I); flat([...S].reverse(), [-1, 0, 0])
      }, { full: .34 })
      k.clear(() => {
        const w = .011, tint = ([, y, z]) => camo.findLast(l => l.f(s * x, y, z) > 0)?.m ?? 'main'
        const piece = (p, q, way, m) => { k.s = SLOTS.indexOf(m); const d = way ? [0, w, 0] : [0, 0, w], C = [add(p, d, -1), add(q, d, -1), add(q, d), add(p, d)]; k.quad(...C, I); k.quad(...[...C].reverse(), [-1, 0, 0]) }
        // a wire changes its colour where the camouflage does
        const bar = (p, q, way) => { const n = Math.max(1, Math.round(Math.hypot(...sub(q, p)) / .14)), at = i => p.map((v, j) => lerp(v, q[j], i / n)); let from = 0; for (let i = 0; i < n; i++) { const m = tint(at(i + .5)); if (i + 1 === n || tint(at(i + 1.5)) !== m) { piece(at(from), at(i + 1), way, m); from = i + 1 } } }
        A.begin(k, 'main')
        for (let z = a - .11; z > b + .04; z -= .115) bar([x, low(z), z], [x, railAt(z) - .05, z], false)
        for (let y = 1.08; y < 2.74; y += .115) { let z0 = a, z1 = b; for (const [p, q] of L.slice(1).map((q, j) => [L[j], q])) if ((p[1] - y) * (q[1] - y) < 0) { const z = lerp(p[0], q[0], (y - p[1]) / (q[1] - p[1])); if (p[1] > q[1]) z0 = z; else z1 = z } if (i === 0) for (let j = 0; j < 2; j++) if (y > RAIL4[j][1] - .05 && y < RAIL4[j + 1][1] - .05) z0 = lerp(RAIL4[j][0], RAIL4[j + 1][0], (y - RAIL4[j][1] + .05) / (RAIL4[j + 1][1] - RAIL4[j][1])); if (z0 > z1) bar([x, y, z0], [x, y, z1], true) }
      }, { full: .8 })
    }
  })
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
      for (const d of [1, -1]) k.at(d * .27, 0, 0, () => { k.plate(A.oblong(.52, .76, .1), .06, { b: .02 }); if (ports !== 'none') k.at(0, .05, .03, () => { if (d > 0) { k.plate(rect(.31, .25, .03), .08, { b: .035 }); k.at(0, .082, -.02, () => A.brick(k, .17, .02, .03, { m: 'ink' })) } else k.plate(rect(.2, .2, .02), .06, { b: .02 }) }) }); k.one(() => { for (const x of [-.5, .5]) for (const z of [-.24, .24]) k.at(x, .06, z, () => A.brick(k, .12, .07, .14)) }); k.at(0, .05, .43, () => A.brick(k, 1.0, .06, .04))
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

const STROKES = { 0: '00-20-24-04-00', 1: '03-14-10', 2: '03-04-24-22-00-20', 3: '04-24-22-02 22-20-00', 4: '14-01-21 13-10', 5: '24-04-02-22-20-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22' }
/** A number of the tank painted on a surface with +Z up, h high: black with a white edge, as on many tanks of 1942 to 1945. edge: how wide the white is, m, out: the two colours, on: the id of the plate below. */
export function number4(k, text, h = .5, { on, m = 'ink', out = 'accent', edge = h * .055 } = {}) {
  const u = h / 4, w = h * .13, step = h * .72, all = [...text], way = k.m.determinant() < 0 ? -1 : 1, W = (all.length - 1) * step
  painted(k, on, () => k.one(() => { for (const [slot, half, y] of [[out, w / 2 + edge, .04], [m, w / 2, .052]]) { A.begin(k, slot); all.forEach((c, i) => { const x0 = W / 2 - i * step + u; for (const l of STROKES[c].split(' ')) { const P = l.split('-').map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * half, (b[1] - a[1]) / d * half]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, y, z]), [0, 1, 0]) } } }) } }))
}
/** Three smoke throwers on a bent arm, on each side of the turret beside the front edge: only on tanks of February to May 1943. */
export const smoke4 = k => k.mirror(() => k.at(1.3, .68, 1.12, () => {
  k.at(-.02, 0, 0, () => A.brick(k, .06, .5, .3)); k.at(.1, .04, .02, () => A.brick(k, .22, .06, .24))
  for (let i = 0; i < 3; i++) k.at(.08 + i * .13, .17 - i * .15, .04 + i * .02, () => { k.lathe([[0, -.14], [.075, -.14], [.075, .2], [.09, .21], [.09, .28], [.062, .28]], { axis: 'z', m: 'main', n: 9, hi: [4] }); k.lathe([[.064, .27], [0, .27]], { axis: 'z', m: 'ink', n: 7 }) }, [-.55, .5, 0])
}))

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
  let tip; const e = l === 48 ? 4.86 : 4.16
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
const mast = (k, late) => k.at(...(late ? [1.86, 2.84, -3.74] : [-2.16, 2.62, 1.0]), () => unit2m(k))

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

// Panzer IV Ausf. G of about February 1943, as many fought at Kharkov and Kursk: the hull and turret of the F without the ports beside the gun, a long L/43 gun with a brake of two open chambers, smoke throwers on the turret, extra plates welded on front and nose, two spare wheels on the left, still no side plates.
models['de-panzer-4-g'] = { family: 'de-panzer-4', real: true, paint: YELLOW, paints: { dak: AFRICA }, build(rig, u) {
  const camo = u.army === 'dak' ? [A.patches({ size: 3, cover: .3, seed: 9 })] : [A.bands({ width: .85, gap: 1.7, slant: -.7, wave: 1.2, seed: 6 })]
  gear4(rig)
  rig.add('body', null, k => A.coat(k, { camo }, () => { hull4(k); deck4(k, { style: 'mid', links: 'top', extra: true }); mast(k, false); k.mirror(s => onSide(k, s > 0 ? 1.84 : 1.62, 2.46, () => A.wrapMark(k, u.army, .26))) }))
  return top4(rig, { camo, body: k => { turret4(k); const id = k.piece; turretKit4(k, { ports: 'door', front: 1 }); smoke4(k); for (const s of [1, -1]) A.onWall(k, wall4(2).map(([x, y, z]) => [x * s, y, z]), .6, .46, () => number4(k, '432', .44, { on: id })) }, gun: k => gunLong4(k, { l: 43 }) })
} }

// Panzer IV Ausf. H: thin plates hang on rails along the hull and curved ones wrap the turret, so it looks big and round; the long L/48 gun reaches over a metre past the nose, spare links on the bow, ridged paste under stripes.
models['de-panzer-4-h'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = stripes43(3), o = { army: u.army }
  gear4(rig, { rollers: 'hidden', sprocket: 'late', wheel: (k, r) => wheel4(k, r, { ribs: false }) })
  rig.add('body', null, k => { A.coat(k, { camo, paste: true }, () => hull4(k, { slots: false, fenders: 'shade' })); A.coat(k, { camo }, () => { deck4(k, { style: 'late', tools: 'few' }); mast(k, true); skirts4(k) }); k.mirror(() => A.on(k, [2.79, 1.95, -1.7], [1, 0, 0], () => A.wrapMark(k, o.army, .3))) })
  return top4(rig, { camo, walls: turret4, body: k => { turretKit4(k, { ports: 'none', front: 1, lid: 'single', mg: true, doors: false, signal: false }); turretSkirt4(k, { number: '615' }) }, gun: k => gunLong4(k) })
} }

// Panzer IV Ausf. J of the autumn of 1944, the last and simplest one: the curved plate round the turret as on the H, but wire mesh along the hull that you can see through, smooth plates without paste, two upright pipes at the back in place of the muffler and no motor for the turret, all-steel return rollers.
models['de-panzer-4-j'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.patches({ size: 1.9, cover: .44, seed: 21, long: .8, m: 'panel' }), A.patches({ size: 1.7, cover: .34, seed: 33, long: .8, m: 'trim' })]
  gear4(rig, { rollers: 'steel', sprocket: 'late', wheel: (k, r) => wheel4(k, r, { ribs: false }) })
  rig.add('body', null, k => { A.coat(k, { camo }, () => { hull4(k); deck4(k, { style: 'late', links: 'top', small: false, muffler: 'pipes', tools: 'few' }); mast(k, true) }); meshSkirts4(k, { camo }) })
  return top4(rig, { camo, body: k => { turret4(k); turretKit4(k, { ports: 'none', front: 1, lid: 'single', mg: true, doors: false, signal: false }); turretSkirt4(k, { army: u.army })
    // on the roof: the tube for smoke and shells against men who come close, and three sockets for a small crane
    k.at(-.64, 1.0, -.72, () => { k.lathe([[.2, 0], [.2, .03], [.16, .05], [0, .05]], { n: 12, hi: [1] }); k.lathe([[.085, .055], [0, .055]], { n: 8, m: 'ink' }) }); for (const [x, z] of [[.1, 1.05], [.86, -.86], [-.86, -.98]]) k.at(x, .93, z, () => k.lathe([[.075, 0], [.075, .14], [0, .15]], { n: 8, hi: [1] }))
  }, gun: k => gunLong4(k) })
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

// ================================================================ tank destroyers and assault guns on its hull
/** A body of flat plates from its corners V = [[x, y, z]...] and its faces F = [[number of a corner...]...], any way round; it must not have hollows. b: the bevelled edge between two plates. A side without a face stays open. */
export function slabs4(k, V, F, { b = .045, m = 'main' } = {}) {
  const c = mean(V), key = (i, j) => i + ' ' + j, own = new Map(), S = F.map(f => {
    let n = [0, 0, 0]; const q = mean(f.map(i => V[i])); f.forEach((i, j) => { n = add(n, cross(sub(V[i], q), sub(V[f[(j + 1) % f.length]], q))) }); n = unit(n)
    return dot(n, sub(q, c)) < 0 ? { f: [...f].reverse(), n: n.map(x => -x) } : { f, n }
  })
  S.forEach(s => s.f.forEach((i, j) => own.set(key(i, s.f[(j + 1) % s.f.length]), s)))
  const flat = (s, i, j) => { const o = own.get(key(j, i)); return !o || dot(o.n, s.n) > .985 }
  for (const s of S) s.at = new Map(s.f.map((i, j) => {
    const N = s.f.length, h = s.f[(j + N - 1) % N], l = s.f[(j + 1) % N], p = V[i], u = cross(s.n, unit(sub(p, V[h]))), v = cross(s.n, unit(sub(V[l], p))), d = flat(s, h, i) ? 0 : b, e = flat(s, i, l) ? 0 : b, g = dot(u, v), q = 1 - g * g
    return [i, q < 1e-3 ? add(p, u, Math.max(d, e)) : add(add(p, u, (d - g * e) / q), v, (e - g * d) / q)]
  }))
  k.one(() => {
    A.begin(k, m); const tri = (a, z, d, n, ink, hi) => (dot(cross(sub(z, a), sub(d, a)), n) > 0 ? k.tri(a, z, d, n, ink, hi) : k.tri(a, d, z, n, ink, hi))
    for (const s of S) {
      const P = s.f.map(i => s.at.get(i)); for (let i = 1; i + 1 < P.length; i++) tri(P[0], P[i], P[i + 1], s.n)
      s.f.forEach((i, j) => { const l = s.f[(j + 1) % s.f.length], o = own.get(key(l, i)); if (!o || i > l || flat(s, i, l)) return; const n = unit(add(s.n, o.n)), up = s.n[1] > o.n[1] ? s.n : o.n, Q = [s.at.get(i), o.at.get(i), o.at.get(l), s.at.get(l)]; tri(Q[0], Q[1], Q[2], n, up, up[1] > -.3 ? 1 : 0); tri(Q[0], Q[2], Q[3], n, up, up[1] > -.3 ? 1 : 0) })
    }
    V.forEach((_, i) => { const T = S.filter(s => s.at.has(i)); if (T.length !== 3) return; const n = unit(T.reduce((q, s) => add(q, s.n), [0, 0, 0])), up = T.reduce((q, s) => (s.n[1] > q[1] ? s.n : q), T[0].n), P = T.map(s => s.at.get(i)); if (Math.hypot(...cross(sub(P[1], P[0]), sub(P[2], P[0]))) > 1e-6) tri(...P, n, up, 1) })
  })
}
/** Small spots over the camouflage, light on the dark patches and dark on the light ground, on the plate W (as for A.onWall) whose id is on: the scheme of late 1944 for ambush out of woods. nu, nv: how many along and up. */
export function spots4(k, W, camo, { on, nu = 11, nv = 4, size = .06, seed = 1 } = {}) {
  let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, [a, b, c, d] = W; for (let i = 0; i < 5; i++) r()
  painted(k, on, () => k.one(() => { for (let i = 0; i < nu * nv; i++) {
    const u = .02 + (i % nu + .15 + r() * .7) / nu * .96, v = .04 + (Math.floor(i / nu) + .15 + r() * .7) / nv * .92, P = [0, 1, 2].map(j => lerp(lerp(a[j], b[j], u), lerp(d[j], c[j], u), v)), dark = camo.some(l => l.f(...P) > 0), w = size * (.6 + r() * .7), h = size * (.6 + r() * .9), t = r() * 3
    A.onWall(k, W, u, v, () => k.at(0, .012, 0, () => { A.begin(k, dark ? 'main' : i % 2 ? 'panel' : 'trim'); k.quad([w * .1, 0, h], [w, 0, h * .3], [-w * .2, 0, -h], [-w, 0, -h * .4], [0, 1, 0]) }, [0, t, 0]))
  } }))
}
/** The low hull of the IV/70: flat tub whose nose comes to a sharp edge, of two plates. */
const EDGE4 = [5.06, 1.3], DECK4 = [4.28, 2.12]
/** On the upper plate of that nose: x, and d down from the deck. */
const onEdge = (k, x, d, fn, up) => A.on(k, [x, lerp(DECK4[1], EDGE4[1], d), lerp(DECK4[0], EDGE4[0], d)], [0, .689, .724], fn, up)
export function tubLow4(k) {
  A.prism(k, [[3.1, 2.12], DECK4, EDGE4, [4.2, .67], [3.1, .67]], { w: 3.17, b: .03 })
  plain(k, () => A.prism(k, [[3.2, 2.05], [3.2, .67], [-3.85, .67], [-4.16, .86], [-4.2, 1.42], [-4.05, 2.12]], { w: 3.165, b: .03 }))
}
/** The low casemate of the IV/70: [half its width, y, z] of the corners on the left. All four sides lean in. */
const LOW4 = { f0: [2.36, 2.12, 3.24], f1: [1.765, 3.14, 2.02], r1: [1.765, 3.17, -1.2], r0: [2.36, 2.12, -1.34] }
const lowSide = (s = 1) => ['f0', 'r0', 'r1', 'f1'].map(q => LOW4[q]).map(([x, y, z]) => [x * s, y, z])
/** On the front plate of that casemate, at x and at the height y. */
const onLow = (k, x, y, fn, up) => A.on(k, [x, y, 3.24 - (y - 2.12) * 1.196], [0, .767, .641], fn, up)
/** seam: z of the joint behind it, at its foot and at the roof. */
export function casemateLow4(k, { seam = [LOW4.r0[2], LOW4.r1[2]] } = {}) {
  const L = [LOW4.f0, LOW4.f1, [...LOW4.r1.slice(0, 2), seam[1]], [...LOW4.r0.slice(0, 2), seam[0]]], V = [...L, ...L.map(([x, y, z]) => [-x, y, z])]
  slabs4(k, V, [[0, 1, 5, 4], [1, 2, 6, 5], [0, 1, 2, 3], [4, 5, 6, 7], [2, 3, 7, 6]], { b: .035 }); return k.piece
}
/** The side armour goes on in the same plane along the engine, a wall above the deck: [z, y] of its corners. */
const WALL4 = [[-1.25, 2.34], [-1.25, 3.13], [-3.96, 2.93], [-4.0, 2.34]], wallLow = (s, W = WALL4) => [W[0], W[3], W[2], W[1]].map(([z, y]) => [(2.36 - (y - 2.12) * .567) * s, y, z])
/** wall: other corners for it. back: 'bolts' (a row of them) or 'lid' (the round lid for the crank on the right, three bolts along each slanting edge, a rail above). */
export function wallsLow4(k, { wall = WALL4, back = 'bolts' } = {}) {
  const id = []
  // the engine compartment between them: as narrow as the tub below, wider above
  A.shell(k, [[2.11, 1.585, -4.04], [2.44, 1.6, -4.0], [2.8, 1.86, -3.88]].map(([y, x, z], i) => A.slice([[0, -1.2], [x, -1.2], [x, z], [0, z]], i === 2 ? (_, q) => 2.84 + (q + 1.46) * .03 : y)), { b: .04, floor: false }); const up = (x, y, fn) => A.on(k, [x, y, y < 2.44 ? -4.04 + (y - 2.11) * .12 : -4.0 + (y - 2.44) * .333], [0, y < 2.44 ? .12 : .316, -.95], fn)
  if (back === 'bolts') { k.at(0, 2.42, -4.03, () => A.brick(k, 3.2, .05, .06)); A.on(k, [0, 2.6, -3.96], [0, .3, -.95], () => k.one(() => { for (let i = 0; i < 12; i++) k.at((i - 5.5) * .27, 0, .16, () => k.lathe([[.03, 0], [0, .03]], { n: 4 })) })) } else {
    k.at(0, 2.8, -3.94, () => A.brick(k, 3.1, .07, .1)); k.at(0, 2.13, -4.07, () => A.brick(k, 3.1, .05, .06)); up(-.82, 2.32, () => { k.lathe([[.15, 0], [.15, .02], [.13, .03], [0, .03]], { n: 16, hi: [1] }); k.at(.17, .02, 0, () => A.brick(k, .14, .05, .1)); k.at(-.1, .03, 0, () => A.brick(k, .07, .03, .05)) })
    k.one(() => { for (const s of [1, -1]) for (const [x, y] of [[1.52, 2.24], [1.6, 2.5], [1.68, 2.7]]) up(s * x, y, () => k.lathe([[.04, 0], [0, .045]], { n: 5 })); for (const x of [-.3, .1, .75]) up(x, 2.62, () => k.lathe([[.035, 0], [0, .03]], { n: 5 })) })
  }
  k.mirror(() => { id.push(panel(k, wallLow(1, wall), { th: .07, out: [1, .567, 0], hi: [2] }).id); k.one(() => { for (const z of [-1.6, -2.3, -3.0, -3.7]) k.at(2.2, 2.22, z, () => A.brick(k, .06, .26, .07)) }) })
  return id
}
/** The front of that casemate: the broad cast ring the gun sits in, the round cover over the machine gun on the right, the driver's two slits on the left under a small ledge. slits: their x, cone: how far the round cover stands out, bulb: the ring swells out further, as behind the shorter head of the L/48. */
export function frontLow4(k, { slits = .98, cone = .14, bulb = false, lines } = {}) {
  const H = [[.52, 0], [.8, .5], [.93, .7], [.97, 1.02], [.84, 1.34], [.56, 1.53], [.1, 1.57], [-.5, 1.55], [-.82, 1.36], [-.96, 1.0], [-.92, .62], [-.76, .3], [-.58, 0]], y0 = 2.12
  A.on(k, [GUNX4, y0, 3.24], [0, .767, .641], () => k.at(0, 0, 0, () => { const O = (q, m = 0) => H.map(([x, z]) => [-x * q, lerp(z, .62, m)]), rings = [{ y: -.02, p: O(1) }, { y: .065, p: O(1), hi: 1 }, { y: .1, p: O(.95, .04) }, { y: .2, p: O(.78, .2) }, { y: .27, p: O(.7, .28) }, ...(bulb ? [{ y: .36, p: O(.63, .34) }, { y: .43, p: O(.52, .4) }] : [])]; k.loft(rings, { m: 'main', soft: true }); if (lines) sprayRound4(k, rings.map(({ y, p }) => p.map(([x, z]) => [x, y, z])), lines, { on: k.piece }) }))
  onLow(k, -1.45, 2.66, () => { k.lathe([[.36, 0], [.355, .03], [.33, .045], [.1, cone * .93], [0, cone]], { n: 18, hi: [1] }) })
  onLow(k, slits, 2.44, () => { k.at(0, .02, .07, () => A.brick(k, .62, .07, .05)); for (const x of [-.14, .14]) k.at(x, .012, -.03, () => k.plate(rect(.2, .055, .02), .012, { m: 'ink', b: 0 })) })
}
const GUNX4 = -.34
/** The roof of that casemate: the curved slot for the sight, a round lid and an oval one with a periscope, the disc over the close-defence tube, eyes to lift it by. */
export function roofLow4(k) {
  const R = (x, z, fn, turn = 0) => k.at(x, 3.145 - z * .0095, z, fn, [.0095, turn, 0])
  // the slot, under two curved covers that slide with the sight
  R(.02, -.36, () => k.one(() => { const arc = (r0, r1, a0, a1, y, m, n = 14) => { A.begin(k, m); for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(j => lerp(a0, a1, j / n)), P = (r, t) => [Math.sin(t) * r, y, Math.cos(t) * r]; k.quad(P(r0, a), P(r1, a), P(r1, b), P(r0, b), [0, 1, 0]) } }; arc(1.86, 2.1, -.66, .62, .022, 'main'); arc(1.84, 1.86, -.66, .62, .024, 'ink'); arc(2.1, 2.115, -.66, .62, .024, 'ink'); arc(1.9, 2.06, .1, .3, .03, 'ink', 4) }))
  R(.42, 1.5, () => { A.brick(k, .24, .26, .2, { m: 'frame' }); k.at(0, .13, .09, () => A.brick(k, .16, .1, .04, { m: 'glass' })) })
  R(-1.0, -.36, () => { k.lathe([[.44, 0], [.44, .02], [.42, .035], [0, .035]], { n: 22, hi: [1] }); k.at(-.36, .04, -.2, () => A.brick(k, .2, .06, .16), [0, .9, 0]); k.at(0, .04, .16, () => A.handle(k)) })
  R(.86, -.4, () => { k.plate(A.oblong(.86, 1.12, .4, 5), .035, { b: .01 }); k.at(0, .035, -.02, () => k.plate(A.oblong(.76, 1.0, .36, 5), .02, { b: .01 })); k.at(.02, .05, .18, () => { A.brick(k, .34, .2, .22, { m: 'main' }); k.at(0, .05, .11, () => A.brick(k, .24, .1, .02, { m: 'glass' })) }); k.at(.02, .06, -.4, () => A.brick(k, .4, .06, .1)) })
  R(-.02, -.72, () => { k.lathe([[.27, 0], [.27, .02], [.25, .035], [0, .035]], { n: 18, hi: [1] }); k.lathe([[.11, .03], [.11, .06], [0, .06]], { n: 12 }); k.lathe([[.085, .061], [0, .061]], { n: 9, m: 'ink' }) })
  R(1.36, .56, () => { A.brick(k, .3, .1, .16); k.at(0, .06, .08, () => A.brick(k, .2, .06, .03, { m: 'glass' })) }); for (const [x, z] of [[1.5, 1.7], [-1.5, 1.7], [1.55, -1.0], [-1.55, -1.0]]) R(x, z, () => k.lathe([[.06, 0], [.06, .08], [0, .1]], { n: 7 }))
}
/** The long 75 mm L/70 in its cast head, a broad round lump that narrows to the barrel; the barrel has no brake, only the ring over its thread. z = 0 is 2.35 in front of the middle of the hull. */
export function gunLow4(k, { tip = 7.12 } = {}) {
  const O = (w, u, d) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2, s = Math.sin(a), c = Math.cos(a), q = p => Math.sign(p) * Math.abs(p) ** .84; return [q(s) * w, c > 0 ? q(c) * u : -q(-c) * d] }), R = [[-.2, .62, .57, .26], [.3, .64, .58, .27], [.62, .64, .57, .27], [.82, .61, .54, .27], [1.0, .56, .48, .27], [1.16, .49, .42, .26], [1.32, .4, .35, .25], [1.48, .3, .27, .23], [1.6, .225, .22, .2], [1.68, .2, .2, .19], [1.72, .18, .18, .18]]
  A.on(k, [0, 0, 0], [0, 0, 1], () => k.loft(R.map(([y, w, u, d]) => ({ y, p: O(w, u, d) })), { m: 'main', soft: true }))
  for (const [x, y] of [[.27, .12], [-.27, .12]]) A.on(k, [x, y, 1.42], [x * 1.4, .3, .8], () => k.lathe([[.035, -.02], [.03, .02], [0, .02]], { n: 7, m: 'ink' }))
  k.moving('recoil', [0, 0, 1.6], () => A.barrel(k, [[1.6, .152], [1.8, .15], [3.4, .142], [tip - .34, .115], [tip - .33, .127], [tip, .127]], { bore: .075, n: 14 }))
  return { mouth: [[0, 0, tip]] }
}
/** What stands on the engine deck of the IV/70: two pairs of spare wheels (wheels: where), a row of spare links across the back (links), the jack, crowbar and crank. */
export function kitLow4(k, { wheels = [-1.86, -2.86], links = true } = {}) {
  const D = (x, z, fn, turn = 0) => k.at(x, 2.89 + (z + 1.46) * .03, z, fn, [-.03, turn, 0])
  for (const z of wheels) D(.66, z, () => { k.at(0, .24, 0, () => wheel4(k, .4, { spare: true }), [0, 0, PI / 2]); k.at(0, .46, 0, () => A.brick(k, .1, .06, .9, { m: 'metal' })); k.one(() => { for (const s of [1, -1]) k.at(0, .22, s * .44, () => A.brick(k, .06, .5, .04)) }) })
  if (links) D(0, -3.72, () => A.spareTrack(k, 14, link4, .44, .206)); D(-.34, -2.4, () => A.tool(k, 'jack'), PI); D(-1.0, -1.72, () => A.tool(k, 'bar', .8), PI / 2); D(-.08, -2.5, () => A.tool(k, 'crank', .7)); D(1.56, -2.5, () => A.tool(k, 'shovel')); D(1.36, -2.5, () => A.tool(k, 'axe', .9))
}

// Jagdpanzer IV/70 (V) of the end of 1944: no turret, a low casemate whose four sides all lean in, the very long plain barrel without a brake in a big round cast head right of the middle, a nose with a sharp edge, two all-steel wheels in front, three return rollers, two upright pipes at the back; the side plates are lost, only their hooks are left.
models['de-jagdpanzer-4-l70'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.patches({ size: 1.7, cover: .42, seed: 8, long: .8, m: 'panel' }), A.patches({ size: 1.6, cover: .36, seed: 15, long: .8, m: 'trim' })]
  gear4(rig, { rollers: 'steel', count: 3, steel: 2, sprocket: 'late', wheel: (k, r) => wheel4(k, r, { ribs: false }) })
  rig.add('body', null, k => {
    let on, side
    A.coat(k, { camo }, () => {
      tubLow4(k); fenders4(k, { rear: false }); on = casemateLow4(k); side = wallsLow4(k); frontLow4(k); roofLow4(k); engineDeck4(k, { half: 1.72 }); back4(k, { small: false, muffler: 'pipes' }); kitLow4(k)
      // the flat strip before the casemate with two domes over the brakes, and the knobs on the sides of the nose
      k.mirror(() => { k.at(1.0, 2.11, 3.72, () => k.lathe([[.19, 0], [.17, .1], [.09, .17], [0, .185]], { n: 11, soft: true })); k.at(1.585, 1.98, 4.24, () => k.lathe([[.12, 0], [.12, .1], [.06, .13], [0, .13]], { axis: 'x', n: 11, hi: [1] })) }); k.at(.02, 2.12, 3.95, () => k.plate(rect(.8, .5, .05), .03, { b: .01 }))
      // the rest that holds the gun on the march, laid down on the nose
      k.at(GUNX4, 0, 0, () => { onEdge(k, 0, .12, () => { k.at(-.43, .06, 0, () => k.rod(.045, .86, { axis: 'x', m: 'main', n: 7 })); for (const x of [-.3, .3]) k.at(x, .05, 0, () => A.brick(k, .1, .12, .14)) }); onEdge(k, 0, .42, () => { for (const s of [1, -1]) k.at(s * .26, .08, 0, () => A.brick(k, .075, .07, .74), [0, -s * .2, 0]); k.at(0, .05, .1, () => k.plate([[-.3, .2], [.3, .2], [.2, -.24], [-.2, -.24]], .03, { b: .008 })); k.at(0, .1, -.4, () => A.brick(k, .42, .08, .12)) }) })
      // the hooks along the fender that the side plates hung on
      k.mirror(() => { for (const z of [3.3, 1.75, .2, -1.35, -2.9]) k.at(2.44, 2.16, z, () => { A.brick(k, .05, .34, .09); k.at(.06, .16, 0, () => A.brick(k, .14, .04, .09)); k.at(-.1, -.06, 0, () => A.brick(k, .24, .05, .09)) }, [0, 0, -.22]) })
      k.one(() => k.mirror(() => { for (let i = 0; i < 7; i++) A.onWall(k, lowSide(), .06 + i * .145, .05, () => k.lathe([[.035, 0], [0, .035]], { n: 5 })) }))
      k.at(2.06, 2.13, 3.62, () => A.lamp(k, .17, { foot: .2 })); k.at(1.5, 3.12, -1.42, () => unit2m(k))
    })
    for (const s of [1, -1]) { A.onWall(k, wallLow(s), .42, .5, () => A.wrapMark(k, u.army, .24)); spots4(k, lowSide(s), camo, { on, seed: s > 0 ? 5 : 12 }); spots4(k, wallLow(s), camo, { on: side[s > 0 ? 0 : 1], nu: 7, nv: 2, seed: s > 0 ? 25 : 32 }) }
  })
  const g = rig.node(null, [GUNX4, 2.4, 2.35])
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [5, 1, 2] }, () => { r = gunLow4(k) }); return r })
  return { gun: g }
} }

/**
 * The ridged paste as the maker of the Jagdpanzer IV combed it: upright strips side by side, in each of them short level ridges. W: the corners of a plate (as for A.onWall), on: its id, camo: what lies on it, col: how wide a strip is, step: from ridge to ridge. skip(x, y, z): places left bare.
 * Draw it outside of coat().
 */
export function paste4(k, W, camo, { on, col = .4, step = .19, high = .085, skip = () => false } = {}) {
  const [a, b, c, d] = W, P = (u, v) => a.map((_, i) => lerp(lerp(a[i], b[i], u), lerp(d[i], c[i], u), v)), m = mean(W); let n = unit(cross(sub(c, a), sub(d, b))); if (n[0] * m[0] + n[2] * m[2] < 0) n = n.map(x => -x)
  const up = unit(sub(mean([c, d]), mean([a, b]))), N = add(n, up, -.85), h = .004 * (camo.length + 1) + .003, wide = Math.hypot(...sub(mean([b, c]), mean([a, d]))), tall = Math.hypot(...sub(mean([c, d]), mean([a, b]))), C = Math.round(wide / col), R = Math.floor(tall / step), q = high / 2 / tall
  const cut = (T, l) => { const out = [], g = T.map(p => l.f(...p)); T.forEach((p, i) => { const e = (i + 1) % T.length; if (g[i] > 0) out.push(p); if (g[i] > 0 !== g[e] > 0) out.push(p.map((x, w) => lerp(x, T[e][w], g[i] / (g[i] - g[e])))) }); return out }
  const flat = (p, m, h) => { if (p.length < 3) return; k.s = SLOTS.indexOf(m); let Q = p.map(x => add(x, n, h)); if (dot(cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])), n) < 0) Q = Q.reverse(); for (let i = 1; i + 1 < Q.length; i++) k.tri(Q[0], Q[i], Q[i + 1], N, n) }
  painted(k, on, () => k.one(() => { A.begin(k, 'main'); for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) {
    const v = (j + .5 + (i % 2 ? .22 : -.22)) / R, u = t => (i + .07 + t * .86) / C; if (skip(...P(u(.5), v)) || skip(...P(u(0), v)) || skip(...P(u(1), v))) continue
    const bit = (a, b) => [P(u(a), v - q), P(u(b), v - q), P(u(b), v + q), P(u(a), v + q)], all = bit(0, 1), top = camo.findLastIndex(l => [...all, P(u(.5), v)].every(p => l.f(...p) > 0)); flat(all, top < 0 ? 'main' : camo[top].m, h)
    camo.forEach((l, w) => { if (w > top) { const K = l.cells ?? 3; if (K > 3 && l.f(...P(u(.5), v)) < -col) return; for (let t = 0; t < K; t++) flat(cut(bit(t / K, (t + 1) / K), l), l.m, h + .003 * (w + 1)) } })
  } }))
}
const clip4 = (T, f) => { const out = [], g = T.map(f); T.forEach((p, i) => { const e = (i + 1) % T.length; if (g[i] > 0) out.push(p); if (g[i] > 0 !== g[e] > 0) out.push(p.map((x, w) => lerp(x, T[e][w], g[i] / (g[i] - g[e])))) }); return out }
/** One flat piece of paint: it turns its corners so that it looks along n. */
const daub = (k, m, T, n) => { if (T.length < 3) return; k.s = SLOTS.indexOf(m); let Q = T; if (dot(cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])), n) < 0) Q = [...Q].reverse(); for (let i = 1; i + 1 < Q.length; i++) k.tri(Q[0], Q[i], Q[i + 1], [n, n, n], n) }
/**
 * Thin camouflage lines from the spray gun on a flat plate, with smooth edges that stop at the edge of the plate. W: its corners (as for A.onWall), L: lines [colour, half width, [u, v], [u, v]...], u and v in parts of the plate. on: the plate's id.
 * Draw it outside of coat(). Returns the lines as layers, so that paste4 can follow them.
 */
export function spray4(k, W, L, { on, edge = .035 } = {}) {
  const [a, b, c, d] = W, m = mean(W), P = (u, v) => a.map((_, i) => lerp(lerp(a[i], b[i], u), lerp(d[i], c[i], u), v)); let n = unit(cross(sub(c, a), sub(d, b))); if (n[0] * m[0] + n[1] * .5 + n[2] * m[2] < 0) n = n.map(x => -x)
  const sides = W.map((p, i) => { let e = unit(cross(n, sub(W[(i + 1) % 4], p))); if (dot(sub(m, p), e) < 0) e = e.map(x => -x); return q => dot(sub(q, p), e) - edge }), layers = []
  painted(k, on, () => k.one(() => { A.begin(k, 'main'); L.forEach(([slot, w, ...Q], l) => {
    const p = Q.map(q => P(...q)), at = i => p[Math.max(0, Math.min(p.length - 1, i))], S = []
    for (let i = 0; i + 1 < p.length; i++) { const N = Math.ceil(Math.hypot(...sub(p[i + 1], p[i])) / .14); for (let j = i ? 1 : 0; j <= N; j++) { const t = j / N, [o, x, y, z] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; S.push(x.map((_, e) => .5 * (2 * x[e] + (y[e] - o[e]) * t + (2 * o[e] - 5 * x[e] + 4 * y[e] - z[e]) * t * t + (3 * x[e] - o[e] - 3 * y[e] + z[e]) * t * t * t))) } }
    const R = S.map((_, i) => w * (.86 + .22 * Math.sin(i * 1.1 + l * 2.3)) * Math.min(1, .25 + .4 * Math.min(i, S.length - 1 - i))), E = S.map((s, i) => { const e = unit(cross(n, sub(S[Math.min(S.length - 1, i + 1)], S[Math.max(0, i - 1)]))); return [add(add(s, n, .006 + .001 * l), e, R[i]), add(add(s, n, .006 + .001 * l), e, -R[i])] })
    for (let i = 0; i + 1 < S.length; i++) daub(k, slot, sides.reduce(clip4, [E[i][0], E[i + 1][0], E[i + 1][1], E[i][1]]), n)
    layers.push({ m: slot, cells: 7, f: (x, y, z) => { let far = -1; for (let i = 0; i + 1 < S.length; i++) { const v = sub(S[i + 1], S[i]), q = sub([x, y, z], S[i]), t = Math.max(0, Math.min(1, dot(q, v) / (dot(v, v) || 1))); far = Math.max(far, lerp(R[i], R[i + 1], t) - Math.hypot(...add(q, v, -t))) } return far } })
  }) })); return layers
}
/** n lines that wander over a plate from edge to edge, in two colours in turn; for spray4. */
export const wander4 = (n, seed, { w = .062, colours = ['panel', 'trim'] } = {}) => { const r = j => { const x = Math.sin(seed * 12.9898 + j * 78.233) * 43758.5453; return x - Math.floor(x) }; return Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, q = i * 9, e = .42 / n, lo = r(q) < .3 ? .3 : -.05, hi = r(q + 1) < .3 ? .7 : 1.05; return [colours[i % colours.length], w * (.8 + r(q + 2) * .5), ...[0, 1, 2, 3].map(j => [u + (r(q + 3 + j) - .5) * 2 * e, lerp(lo, hi, j / 3)])] }) }
/** The same on a round body made of rings of points (the surfaces between them are flat strips). L: lines [colour, half width in rings, [ring, point], [ring, point]...]. on: its id. */
export function sprayRound4(k, rings, L, { on } = {}) {
  const N = rings[0].length, P = (s, a) => { const i = Math.max(0, Math.min(rings.length - 2, Math.floor(s))), j = Math.floor(a), t = s - i, q = a - j, g = (i, j) => rings[i][((j % N) + N) % N]; return g(i, j).map((_, w) => lerp(lerp(g(i, j)[w], g(i, j + 1)[w], q), lerp(g(i + 1, j)[w], g(i + 1, j + 1)[w], q), t)) }, heart = mean(rings.flat())
  painted(k, on, () => k.one(() => { A.begin(k, 'main'); L.forEach(([slot, w, ...Q], l) => {
    const S = []; for (let i = 0; i + 1 < Q.length; i++) { const n = Math.ceil(Math.abs(Q[i + 1][1] - Q[i][1]) * 2); for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, e = t * t * (3 - 2 * t); S.push([lerp(Q[i][0], Q[i + 1][0], e), lerp(Q[i][1], Q[i + 1][1], t)]) } }
    const R = S.map((_, i) => w * (.85 + .2 * Math.sin(i * .9 + l)) * Math.min(1, .2 + .4 * Math.min(i, S.length - 1 - i)))
    for (let i = 0; i + 1 < S.length; i++) { const [[s, a], [t, b]] = [S[i], S[i + 1]], [q, r] = [R[i], R[i + 1]], cuts = [-1, ...Array.from({ length: rings.length }, (_, x) => x).map(x => (x - (s + t) / 2) / ((q + r) / 2)).filter(x => x > -1 && x < 1), 1]
      for (let c = 0; c + 1 < cuts.length; c++) { const T = [P(s + q * cuts[c], a), P(t + r * cuts[c], b), P(t + r * cuts[c + 1], b), P(s + q * cuts[c + 1], a)]; let n = unit(cross(sub(T[2], T[0]), sub(T[3], T[1]))); if (dot(n, sub(mean(T), heart)) < 0) n = n.map(x => -x); daub(k, slot, T.map(p => add(p, n, .01)), n) } }
  }) }))
}
/** The 7.5 cm PaK 39 L/48 in its cast head, shorter than that of the IV/70: a round back that leans forward, flat cheeks, cut away below; a double brake. The barrel has the dark finish of the maker. z = 0 as in gunLow4. lines: see sprayRound4, 9 rings of 22 points that begin above and go to the left. */
export function gunShortLow4(k, { tip = 4.31, m = 'frame', lines } = {}) {
  // [z, half width, up, down, how far the lower edge runs ahead of the upper one]
  const R = [[.12, .6, .56, .27, .2], [.42, .63, .58, .28, .26], [.6, .62, .56, .285, .26], [.74, .57, .5, .285, .24], [.9, .5, .41, .28, .2], [1.04, .42, .33, .27, .15], [1.18, .33, .255, .255, .09], [1.32, .25, .21, .22, .03], [1.41, .205, .19, .19, 0]], f = (p, e) => Math.sign(p) * Math.abs(p) ** e
  const ring = ([z, w, u, d, l]) => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * PI * 2, s = f(Math.sin(a), .74), c = f(Math.cos(a), .74), y = c > 0 ? c * u : c * d; return [s * w, y, z - (y - .15) / .43 * l] })
  skin(k, R.map(ring), { soft: true }); if (lines) sprayRound4(k, R.map(ring), lines, { on: k.piece }); for (const x of [.33, -.33]) A.on(k, [x * 1.14, .06, 1.0], [x * 2, .25, .7], () => k.lathe([[.035, -.02], [.03, .02], [0, .02]], { n: 7, m: 'ink' }))
  let end; k.moving('recoil', [0, 0, 1.3], () => { A.barrel(k, [[1.36, .165], [1.46, .165], [1.48, .145], [3.0, .13], [tip - .7, .115]], { open: false, m }); end = A.brake(k, tip - .74, .115, { R: .21, l: .74, m }) })
  return { mouth: [[0, 0, end]] }
}
/** Spare links on the deck before the casemate, a beam on the right track guard, one lamp on the left, pegs of the lost side plates: as on the vehicle in the photo from Italy. */
function kitItaly4(k) {
  k.at(.5, 2.13, 3.86, () => A.spareTrack(k, 4, link4, .66, .206, { bar: false }), [0, .06, 0]); onLow(k, 1.42, 2.36, () => k.at(0, .03, 0, () => A.spareTrack(k, 4, link4, .6, .206, { bar: false })))
  k.at(-2.02, 2.3, 3.55, () => { A.brick(k, .2, .17, 1.9, { m: 'trim' }); for (const z of [-.55, .7]) k.at(0, -.04, z, () => A.brick(k, .3, .22, .08)) })
  k.at(2.04, 2.1, 3.96, () => A.lamp(k, .18, { foot: .2 })); k.at(2.02, 2.13, 3.3, () => A.bedroll(k, .72, .15, 'panel'), [0, .2, 0])
  k.mirror(() => { k.one(() => { for (const z of [2.55, 1.95, .6, .07, -.65, -2.1]) k.at(2.36, 2.17, z, () => { A.brick(k, .2, .05, .1); k.at(.08, .07, 0, () => A.brick(k, .05, .16, .07)) }) }) })
}
// Jagdpanzer IV with the L/48 gun, one of about April 1944 in Italy: no turret, a low casemate whose four sides all lean in, a nose with a sharp edge, a gun with a round double brake that reaches one metre past it, out of a cast head right of the middle; one machine gun port under a cone, strips of ridged paste, eight rubber-tyred wheels and four rollers, the muffler across the back. Side plates and front flaps are lost, spare links lie before the casemate.
models['de-jagdpanzer-4-l48'] = { family: 'de-panzer-4', real: true, paint: { ...YELLOW, panel: '#98925c', trim: '#a5754c' }, build(rig, u) {
  const seam = [-1.55, -1.33], wall = [[-1.47, 2.34], [-1.36, 3.13], [-3.96, 2.93], [-4.0, 2.34]]
  gear4(rig, { sprocket: 'late' })
  rig.add('body', null, k => {
    let on, side, bow
    plain(k, () => {
      tubLow4(k); bow = k.piece - 1; fenders4(k, { front: false }); on = casemateLow4(k, { seam }); side = wallsLow4(k, { wall, back: 'lid' }); frontLow4(k, { slits: .68, cone: .19, bulb: true, lines: [['panel', .34, [2.2, .6], [2.8, 3.2], [2.3, 5.6], [2.9, 8.2], [2.3, 11]], ['trim', .3, [3.9, 2], [3.5, 4.6], [4.1, 7.2], [3.6, 10.4]]] }); roofLow4(k); engineDeck4(k, { half: 1.72 }); back4(k, { small: false, lamp: false }); kitLow4(k, { wheels: [-2.1], links: false }); kitItaly4(k)
      k.mirror(() => { k.at(1.0, 2.11, 3.78, () => { k.plate(A.oblong(.62, .5, .12), .03, { b: .01 }); k.lathe([[.19, 0], [.17, .1], [.09, .17], [0, .185]], { n: 11, soft: true }) }); k.at(1.6, 1.96, 4.2, () => { k.lathe([[.19, -.06], [.19, .06], [.17, .08], [0, .08]], { axis: 'x', n: 14, hi: [1] }); k.lathe([[.075, .081], [0, .082]], { axis: 'x', n: 9, m: 'ink' }) }) })
      k.at(1.5, 3.1, -1.26, () => unit2m(k))
    })
    const nose = s => [[1.56, EDGE4[1] + .03, EDGE4[0] - .03], [-1.56, EDGE4[1] + .03, EDGE4[0] - .03], [-1.56, DECK4[1] - .03, DECK4[0] + .03], [1.56, DECK4[1] - .03, DECK4[0] + .03]]
    // thin lines from the spray gun wander over the light ground; the nose plate is nearly plain
    for (const s of [1, -1]) { const S = [[2.36 * s, 2.14, 3.2], [2.36 * s, 2.14, seam[0]], [1.78 * s, 3.12, seam[1]], [1.78 * s, 3.12, 2.06]], own = side[s > 0 ? 0 : 1]; paste4(k, S, spray4(k, S, wander4(6, s > 0 ? 3 : 8), { on }), { on }); paste4(k, wallLow(s, wall), spray4(k, wallLow(s, wall), [['trim', .06, [.13, -.05], [.2, .4], [.12, .7], [.19, 1.05]], ['panel', .07, [.33, -.05], [.28, .35], [.36, .7], [.31, 1.05]], ['trim', .055, [.84, -.05], [.78, .5], [.85, 1.05]]], { on: own }), { on: own, skip: (x, y, z) => Math.hypot(y - 2.66, z + 2.83) < .26 }); A.onWall(k, wallLow(s, wall), .54, .46, () => painted(k, side[s > 0 ? 0 : 1], () => A.wrapMark(k, u.army, .22))) }
    paste4(k, nose(), spray4(k, nose(), [['panel', .045, [.27, -.05], [.33, .35], [.39, .7], [.49, 1.05]]], { on: bow }), { on: bow })
    const F = [[2.3, 2.14, 3.22], [-2.3, 2.14, 3.22], [-1.76, 3.12, 2.05], [1.76, 3.12, 2.05]]; paste4(k, F, spray4(k, F, [['panel', .06, [.05, .1], [.12, .4], [.08, .7], [.15, 1.05]], ['trim', .055, [.3, .5], [.26, .75], [.31, 1.05]], ['panel', .06, [.95, -.05], [.91, .4], [.95, 1.05]]], { on }), { on, skip: (x, y) => x < .75 && x > -1.42 || Math.hypot(x + 1.45, y - 2.66) < .42 || Math.abs(x - .98) < .42 && y < 2.62 })
    spray4(k, [[1.765, 3.14, 2.02], [1.765, 3.17, seam[1]], [-1.765, 3.17, seam[1]], [-1.765, 3.14, 2.02]], wander4(5, 5, { w: .07 }), { on })
  })
  const g = rig.node(null, [GUNX4, 2.4, 2.35])
  rig.main = rig.add('main', g, k => { let r; r = gunShortLow4(k, { lines: [['trim', .24, [1.0, -7], [1.7, -3], [1.2, 2], [1.8, 7]], ['panel', .24, [2.9, -6], [2.5, -1], [3.1, 4], [2.6, 8]], ['trim', .22, [4.3, -3], [4.7, 2], [4.2, 7]], ['panel', .22, [5.7, -7], [5.3, -3], [5.9, 2]]] }); return r })
  return { gun: g }
} }

/** The tall casemate of the Brummbär: [half its width, y, z] of the corners on the left: foot and top of the front, the bend of the roof, top and foot of the back. */
const TALL4 = [[2.2, 2.12, 3.54], [1.66, 4.08, 1.88], [1.61, 4.26, .15], [1.61, 4.26, -1.3], [2.2, 2.12, -1.46]]
/** On its side wall (left, or right with s = -1): z, y. */
const onTallSide = (k, z, y, fn, s = 1) => A.on(k, [(2.2 - (y - 2.12) * .277) * s, y, z], [s, .277, 0], fn)
/** On its front plate; out: how far before it. */
const onTall = (k, x, y, fn, out = 0) => A.on(k, [x, y + out * .648, 3.54 - (y - 2.12) * .848 + out * .762], [0, .648, .762], fn)
export function casemateTall4(k) {
  const V = [...TALL4, ...TALL4.map(([x, y, z]) => [-x, y, z])], box = (P, z, o) => slabs4(k, [...P, ...P.map(([x, y]) => [x, y, z])], [[0, 1, 2, 3], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], { b: .03, ...o })
  slabs4(k, V, [[0, 1, 6, 5], [1, 2, 7, 6], [2, 3, 8, 7], [3, 4, 9, 8], [0, 1, 2, 3, 4], [5, 6, 7, 8, 9]], { b: .035 })
  // the thicker block with the machine gun, the driver's low box and the housing of his periscope over it
  box([[.42, 4.07, 2.03], [1.635, 4.07, 2.03], [1.9, 3.1, 2.89], [.42, 3.1, 2.89]], 1.78); box([[.2, 2.8, 3.56], [.96, 2.8, 3.56], [1.06, 2.1, 3.7], [.1, 2.1, 3.7]], 2.8); box([[.36, 3.04, 3.12], [.78, 3.04, 3.12], [.78, 2.76, 3.18], [.36, 2.76, 3.18]], 2.6)
  // the wall with the double door, left of the middle of the back
  box([[1.42, 4.252, -1.42], [-.24, 4.252, -1.42], [-.24, 2.84, -1.86], [1.42, 2.84, -1.86]], -1.1)
}
/** What sits on it: the machine gun in its thick ball, the slot of the driver, the ring for the gun, doors, plugs over the pistol ports, hooks, the lids on the roof. */
export function kitTall4(k) {
  onTall(k, -.3, 3.32, () => { k.lathe([[.6, -.02], [.6, .06], [.57, .085], [.44, .085], [.42, .03]], { n: 26, hi: [1] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; k.at(Math.sin(a) * .51, .085, Math.cos(a) * .51, () => k.lathe([[.032, 0], [0, .03]], { n: 5 })) } }) })
  onTall(k, .98, 3.62, () => k.at(0, -.03, .04, () => { k.lathe([[.3, 0], [.3, .03], [.25, .06], [.25, .15], [.22, .25], [.15, .31], [0, .32]], { n: 16, soft: true }); k.at(0, .25, -.02, () => { A.brick(k, .27, .17, .24); k.at(0, .087, 0, () => k.plate(rect(.19, .16, .01), .006, { m: 'ink', b: 0 })); k.lathe([[.045, .02], [.045, .24], [.03, .26], [.03, .4], [0, .4]], { n: 7, m: 'frame' }) }) }, [-.5, 0, 0]), .16)
  A.on(k, [.57, 2.91, 3.155], [0, .2, .98], () => k.at(0, .012, 0, () => k.plate(rect(.34, .17, .01), .006, { m: 'ink', b: 0 })))
  // the doors: two leaves with their hinges and the rail over them
  A.on(k, [.59, 3.56, -1.64], [0, .292, -.956], () => { const one = (x, w) => k.at(x, 0, 0, () => { k.plate(rect(w, 1.16, .03), .035, { b: .012 }); for (const z of [-.36, .4]) k.at(0, .035, z, () => { k.lathe([[.085, 0], [.07, .06], [0, .08]], { n: 9 }); k.at(0, .03, -.03, () => A.brick(k, .26, .05, .06)) }) }); one(.36, .86); one(-.445, .62); k.at(-.66, .05, .62, () => k.rod(.03, 1.1, { axis: 'x', m: 'main', n: 6 })); k.at(-.3, .06, .1, () => A.handle(k), [0, PI / 2, 0]) })
  for (const s of [1, -1]) { for (const [z, y] of [[-.95, 3.72], [1.35, 3.35]]) onTallSide(k, z, y, () => k.lathe([[.1, 0], [.09, .05], [.04, .09], [0, .09]], { n: 10 }), s); for (const [z, y] of [[-1.05, 4.05], [1.62, 3.98]]) onTallSide(k, z, y, () => k.tube([[0, .02, -.1], [0, .1, -.08], [0, .11, .06], [0, .02, .1]], .03, { n: 5, m: 'main', step: 2 }), s) }
  onTall(k, -1.3, 3.92, () => k.tube([[0, .02, -.1], [0, .1, -.08], [0, .11, .06], [0, .02, .1]], .03, { n: 5, m: 'main', step: 2 }))
  const R = (x, z, fn, turn = 0) => k.at(x, 4.26 - Math.max(0, z - .15) * .104, z, fn, [z > .15 ? .104 : 0, turn, 0])
  // the commander's ring, taken over from the assault guns: eight periscopes round it between two rings, one round lid
  R(.88, -.45, () => {
    k.lathe([[.68, -.02], [.68, .07], [.63, .1], [.44, .1]], { n: 24, hi: [1] }); k.one(() => { for (let i = 0; i < 8; i++) k.at(0, .14, 0, () => k.at(0, 0, .535, () => { A.brick(k, .22, .1, .13, { m: 'frame' }); k.at(0, .005, .067, () => A.brick(k, .15, .05, .01, { m: 'glass' })) }), [0, (i + .5) / 8 * PI * 2, 0]) })
    k.lathe([[.45, .19], [.62, .19], [.62, .225], [.45, .23], [.45, .19]], { n: 24, hi: [2] }); k.lathe([[.44, .1], [.44, .24], [.38, .28], [0, .29]], { n: 20, hi: [2] }); k.at(0, .25, -.5, () => A.brick(k, .26, .09, .18)); k.at(0, .28, .1, () => A.handle(k, .2))
  })
  // two square lids, hinged behind
  for (const x of [-1.06, -.14]) R(x, -.36, () => { k.plate(rect(.78, .76, .05), .035, { b: .012 }); k.at(0, .03, 0, () => k.plate(rect(.66, .64, .05), .03, { b: .012 })); for (const q of [-.2, .2]) k.at(q, .05, -.37, () => A.brick(k, .13, .07, .14)); k.at(0, .06, .14, () => A.handle(k, .2)) })
  // the slanting slot of the gun sight: two rails, two curved covers that slide along them, the sight in the gap
  R(.45, 1.3, () => k.at(0, 0, 0, () => {
    k.plate(rect(.5, 1.1, .03), .04, { b: .01 }); k.at(0, .05, 0, () => k.plate(rect(.37, .6), .006, { m: 'ink', b: 0 })); k.one(() => { for (const x of [-.215, .215]) k.at(x, .055, 0, () => A.brick(k, .055, .07, 1.14)) })
    for (const s of [1, -1]) k.at(0, .058, s * .35, () => k.plate([[-.185, s * .2], [-.185, -s * .1], [-.1, -s * .165], [0, -s * .185], [.1, -s * .165], [.185, -s * .1], [.185, s * .2]], .03, { b: .008 })); k.at(.02, .12, 0, () => { A.brick(k, .14, .17, .15, { m: 'frame' }); k.at(0, .03, .082, () => A.brick(k, .09, .07, .008, { m: 'glass' })) })
  }, [0, .71, 0]))
  R(-.84, 1.15, () => k.lathe([[.235, 0], [.235, .05], [.19, .09], [0, .1]], { n: 16, hi: [1] })); R(1.32, 1.64, () => k.lathe([[.2, 0], [.2, .05], [.17, .075], [0, .08]], { n: 14, hi: [1] }))
}
/** The short 150 mm howitzer: a ball that runs out into a long smooth cone, a thick sleeve and a wide mouth without a brake. */
export function gunTall4(k) {
  k.lathe([[.3, -.3], [.415, -.1], [.425, .08], [.4, .26], [.35, .44], [.3, .6], [.272, .74], [.265, .82]], { axis: 'z', n: 24, soft: true }); k.lathe([[.265, .82], [.235, .84]], { axis: 'z', n: 22 })
  k.moving('recoil', [0, 0, .8], () => A.barrel(k, [[.8, .235], [1.36, .232], [1.37, .25], [1.45, .25], [1.46, .2], [1.98, .192]], { bore: .128, n: 20 }))
  return { mouth: [[0, 0, 1.98]] }
}
/** Its side plates, higher than those of the tanks: five large ones and a short one in front with the corners cut off. They hang from a rail with pointed lugs. x: how far out. */
export function skirtsTall4(k, { x = 2.75 } = {}) {
  const P = [[4.78, 2.2, 1.9], [4.25, 2.72, 1.3], [2.45, 3.01, .9], [.67, 3.04, .9], [-1.03, 3.04, .9], [-2.7, 2.92, .97], [-4.3, 2.68, 1.34]]
  k.mirror(() => {
    for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], g = i ? .012 : 0; k.at(x + (i % 2 ? .015 : 0), 0, 0, () => A.prism(k, [[a[0] - g, a[1]], [a[0] - g, a[2]], [b[0] + .012, b[2]], [b[0] + .012, b[1]]], { w: .05, b: .012 })); k.one(() => { for (const z of [a[0] - .16, b[0] + .16]) if (i) k.at(x + .035, lerp(b[1], a[1], (z - b[0]) / (a[0] - b[0])) - .07, z, () => A.brick(k, .02, .06, .1)) }) }
    k.at(x + .03, 0, 4.25, () => k.one(() => { for (const y of [2.4, 1.65]) k.at(0, y, 0, () => A.brick(k, .03, .06, .16)) }))
    k.one(() => { for (const [z, y] of [[3.94, 2.76], [2.72, 2.96], [-3.0, 2.86], [-4.05, 2.7]]) k.at(x - .06, 0, z, () => A.prism(k, [[-.12, y - .1], [.12, y - .1], [0, y + .19]], { w: .035, b: 0 })) })
    k.at(x - .09, 2.66, -.05, () => A.brick(k, .05, .09, 7.9)); k.one(() => { for (const z of [3.7, 2.2, .5, -1.2, -2.6, -3.8]) { k.at(x - .22, 2.4, z, () => A.brick(k, .06, .62, .08), [0, 0, -.4]); if (z < 3 && z > -1.4) k.at(2.35, 2.66, z, () => A.brick(k, .64, .05, .08)) } })
  })
}

// Brummbär of the last series, from June 1944: a tall box with four leaning walls on the Panzer IV hull, a very short and thick 15 cm gun that swells into a ball in a bolted ring, a machine gun in its own ball high on the left, the driver's low box under it, all-steel road wheels, high plain side plates.
models['de-brummbaer'] = { family: 'de-panzer-4', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.patches({ size: 2.3, cover: .36, seed: 14, long: .6, m: 'panel' }), A.patches({ size: 2.1, cover: .3, seed: 27, long: .6, m: 'trim' })]
  gear4(rig, { rollers: 'hidden', steel: 8, sprocket: 'late', idler: 'cast' })
  rig.add('body', null, k => {
    A.coat(k, { camo, paste: true }, () => { tub4(k); engine4(k, { slots: false }); fenders4(k, { shade: true }); casemateTall4(k) })
    A.coat(k, { camo }, () => {
      kitTall4(k); nose4(k, { plate: false }); engineDeck4(k); back4(k, { small: false }); skirtsTall4(k)
      k.at(1.86, 2.12, 3.66, () => A.lamp(k, .17, { foot: .2 })); k.at(-1.4, 4.12, -1.5, () => { A.brick(k, .2, .06, .3); k.at(0, .03, 0, () => unit2m(k)) })
      // two spare wheels stand on the back plate
      k.mirror(() => k.at(1.42, 2.6, -4.16, () => { steelWheel4(k, .4, { spare: true }); k.at(.1, -.44, 0, () => A.brick(k, .4, .05, .3)) }, [0, PI / 2, 0]))
    })
    onNose(k, 0, 3.9, () => A.spareTrack(k, 7, link4, .6, .206)); onChin(k, 0, 1.42, () => A.spareTrack(k, 10, link4, .66, .206))
    k.mirror(() => A.on(k, [2.79, 2.62, -.16], [1, 0, 0], () => A.wrapMark(k, u.army, .27)))
  })
  const g = rig.node(null, [-.3, 3.3, 2.46], [-.14, 0, 0])
  rig.main = rig.add('main', g, k => { let r; A.coat(k, { camo, off: [5, 1, 2] }, () => { r = gunTall4(k) }); return r })
  return { gun: g }
} }
