// German officers. Also the officer's cap, breeches, tunic and coats, the flare pistol, field glasses at the eyes and the map board, for whoever has them.
import { Euler, Quaternion, Vector3 } from 'three'
import { cover } from '../../beasts.js'
import { cross as times, dot, fin, lerp, sub, unit } from '../../forms.js'
import { MAN, STAND, flex, hand, surf, cloth, patch, trunk, skirt, round, soldier, coats, trousers, wraps, grenades, guns, gear, strap, pen, button, collar, collarTab, shoulderBoard, around, cm, BELT, CM } from './people.js'
import { badge as sewn, bodice, collarLeaf, fallCollar, layCollar, pale, pistolHolster, rest, shoulderStraps, sleeve, steelButton, tiredFace, tunic, tunicPocket, turnBack } from './de-dress.js'
import { buttonRibbon, free } from './de-dress-special.js'
import { fieldGlasses, shirtTie } from './uk-dress.js'
import { headRay } from './us-dress.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** The bird of the air force, seen from in front, 10 wide: it flies with both wings raised and looks to its left. */
const FLYING = [[-5.2, 2.4], [-3.4, .9], [-2.0, -.1], [-.9, -.7], [-1.1, -1.6], [-.2, -1.7], [.6, -.9], [1.3, -.7], [2.1, -.9], [2.0, -.5], [1.5, -.1], [2.7, .5], [3.9, 1.3], [4.7, 2.2], [2.6, 1.9], [1.2, 1.1], [.3, .9], [-.2, 1.3], [-1.4, 1.0], [-3.2, 2.0]]

/** For flat badges on any round surface: at(x, y) is the place on it x to the right and y up, in centimetres. Gives back a pen (corners, slot, how far off it, light tone or not). id: that of the cloth below, so that no line of ink runs around them. size: one centimetre in the measure of k. */
const sewnOn = (k, at, { id, size = 1 } = {}) => {
  const S = Object.assign((y, x) => at(x, y), { to: y => y, normal: (y, x) => unit(times(sub(at(x + .05, y), at(x - .05, y)), sub(at(x, y + .05), at(x, y - .05)))) })
  return (P, slot, d = .1, bright = false) => { const go = () => patch(k, S, P.map(([x, y]) => [y, x]), slot, { d: d * size, size: 1.6 * size, id }); if (bright) pale(k, go); else go() }
}
/** The outline of an oak leaf from its stem at 0 to its tip at l, w wide, with three round lobes on each side, turned to the angle a (0: up). */
const oakLeaf = (x, y, a, l, w) => {
  const side = [[.1, .1], [.2, .36], [.3, .2], [.44, .5], [.56, .27], [.7, .46], [.8, .25], [.91, .27]], P = [[0, 0], ...side.map(([t, q]) => [q * w, t * l]), [0, l], ...side.map(([t, q]) => [-q * w, t * l]).reverse()], c = Math.cos(a), s = Math.sin(a)
  return P.map(([u, v]) => [x + u * c + v * s, y - u * s + v * c])
}
/**
 * The peaked cap of an army officer: a dark green band between two lines of piping, a third around the crown, which stands round in front and hangs down softly at the sides and behind, a silver cord on the root of the steep black peak, in front two branches of oak leaves with the cockade between them, above it the small plain bird.
 * cord: false leaves out the cord and its buttons: the soft field cap of the older kind, that had none.
 * air: the badges of the air force: a wing on each side of the wreath, above it the bird in flight.
 * up: how high its front stands, soft: how much the sides hang down, tilt: pulled over to one side, bird: false leaves it out. m, band, silver, pipe, visor, red (the middle of the cockade): their slots. light: the piping in the lighter tone of its slot.
 */
export const officerCap = (k, { m = 'main', band = 'panel', silver = 'trim', pipe = silver, light = true, visor = 'metal', red = 'frame', up = 7.9, soft = 1, tilt = 0, bird = true, cord = true, air = false } = {}) => k.at(0, 0, 0, () => cm(k, () => {
  const side = up * .47 - soft * 1.1, back = up * .36 - soft * .7
  const B = round(10.5, 9.7, 12.5), R = round(11.3, 12.1 + soft * .1, 13.3 + soft * .6, 13.5 + soft * .9, 13.4 + soft * .6, 13.3, 13.3), h = round(up, up * .94, up * .72, side + up * .07, side * .72 + back * .2, back, back * .92), low = round(18.5, 17.2, 15.5), Z = -.8, TOP = 23, put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], turn = q => q * 2 * PI
  const same = (id, fn) => { k.piece = id - 1; k.one(fn) }, white = fn => (light ? pale(k, fn) : fn())
  surf(k, (p, q) => put(turn(q), B(turn(q)) + .2 * p, low(turn(q)) + (TOP - low(turn(q))) * p), { m: band, ps: 1, qs: 26, turn: true, id: 75 }); surf(k, (p, q) => put(turn(q), B(turn(q)) * (1 - .3 * p), low(turn(q)) + 2 * p), { m: 'ink', ps: 1, qs: 22 })
  // the crown: its wall bulges out over the band, its top is a cushion that sinks behind the high front
  const wall = (a, t) => put(a, B(a) + (R(a) - B(a)) * t ** .8 + (1.0 + soft * .15) * Math.sin(t * PI) ** .8, TOP + h(a) * t - soft * .5 * Math.sin(t * PI) * (1 - Math.cos(a * 2)) / 2)
  surf(k, (p, q) => wall(turn(q), p), { m, ps: [0, .12, .3, .55, .8, 1], qs: 32, turn: true, id: 73 })
  surf(k, (p, q) => { const a = turn(q), r = R(a) * (1 - p), y = TOP + up * .55 - soft * .5 + Math.cos(a) * r * .19, w = Math.min(1, p * 2.4); return put(a, r, (TOP + h(a)) * (1 - w) + y * w + 1.1 * Math.sin(Math.min(1, p * 2) * PI) * (1 - p)) }, { m, ps: [0, .08, .2, .38, .6, 1], qs: 32, turn: true, id: 73 })
  // the peak: steep, rounded
  const pk = d => (p, q) => { const g = (q * 2 - 1) * 1.02, w = Math.cos((q * 2 - 1) * PI / 2) ** .55, e = put(g, B(g) + .2, 18.9); return [e[0] * (1 + .03 * p), e[1] - (3.3 * p + .5 * p * p) * w - d, e[2] + (4.9 * p - .5 * p * p) * w] }
  surf(k, pk(0), { m: visor, ps: 4, qs: 12 }); surf(k, pk(.5), { m: 'ink', ps: 1, qs: 12, turn: true }); surf(k, (p, q) => pk(.5 * p)(1, q), { m: visor, ps: 1, qs: 12 })
  const ring = (y, add, r, slot, from = -PI, to = PI, n = 18) => k.tube(Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return put(a, typeof add === 'function' ? add(a) : B(a) + add, typeof y === 'function' ? y(a) : y) }), r, { m: slot, n: 4, step: 1 })
  // three lines of piping: around the crown, above and below the band; they belong to the cloth, so no line of ink runs beside them
  white(() => { same(73, () => ring(a => TOP + h(a), a => R(a) + .1, .36, pipe, -PI, PI, 32)); same(75, () => { ring(TOP - .05, .4, .36, pipe); ring(a => low(a) + .55, .3, .36, pipe, -PI, PI, 20) }) })
  // the cord: two strands from button to button on the root of the peak, a slide at each end
  if (cord) k.one(() => { for (const [y, o] of [[18.55, .95], [17.85, 1.35]]) ring(a => y - .9 * Math.max(0, Math.abs(a) - 1) * 2, a => B(a) + o * Math.min(1, (1.5 - Math.abs(a)) * 2.5), .44, silver, -1.36, 1.36, 13) })
  if (cord) k.mirror(() => { k.at(9.5, 18.05, .9, () => k.lathe([[1, 0], [.8, .7], [0, .8]], { axis: 'x', n: 8, m: silver })); const p = put(1.1, B(1.1) + .95, 18.1); k.at(...p, () => k.box(1.2, 2.0, 1.4, { m: silver, b: .4 }), [0, 1.1, 0]) })
  // the badges are sewn on the band and on the crown: a place x beside the middle and y above it, in centimetres
  const on = sewnOn(k, (x, y) => put(x / 10.6, B(x / 10.6) + .22, y), { id: 75 }), mid = (18.5 + .55 + TOP) / 2, disc = (r, n = 14) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * 2 * PI) * r, mid + .1 + Math.cos(i / n * 2 * PI) * r])
  // two branches of oak leaves that cross below and stay open above, the cockade in the middle: a black ring, a silver one, a red middle
  for (const q of [1, -1]) for (const [t, w, f] of [[.2, 1.0, 1], [.78, 1.1, 1], [1.36, 1.15, 1], [1.95, 1.1, 1], [2.52, 1.0, .92]]) { const o = t - .5, A = [Math.sin(o) * 1.35, mid - Math.cos(o) * 1.25], B = [Math.sin(t) * 3.15 * f, mid - Math.cos(t) * 2.2 * f + .05], d = sub([...B, 0], [...A, 0]); on(oakLeaf(...A, Math.atan2(d[0], d[1]), Math.hypot(...d), w).map(([u, v]) => [u * q, v]), silver, .12, true) }
  on(disc(1.32), 'ink', .2); on(disc(.95), silver, .28, true); on(disc(.52, 10), red, .36)
  // four long feathers on each side, the upper ones reach furthest
  if (air) for (const q of [1, -1]) for (let i = 0; i < 4; i++) { const y = mid + 1.25 - i * .68, l = [6.9, 6.3, 5.4, 4.3][i]; on([[2.0, y - .22], [l - .7, y - .12 + .25], [l, y + .32], [l - .9, y + .42], [2.0, y + .26]].map(([u, v]) => [u * q, v]), silver, .12, true) }
  if (bird) { const t = (TOP + up * .5), P = air ? FLYING.map(([x, y]) => [x * .78, y * .78]) : [[-3.5, 1.1], [-3.1, .2], [-1.1, -.4], [-.6, -.3], [-.7, -1.3], [0, -1.7], [.7, -1.3], [.6, -.3], [1.1, -.4], [3.1, .2], [3.5, 1.1], [.9, .7], [.45, 1.4], [-.3, 1.5], [-.8, .7]]; sewnOn(k, (x, y) => wall(x / 11.8, (y - TOP) / h(x / 11.8)), { id: 73 })(P.map(([x, y]) => [x, t + y]), silver, .2, true) }
  // the seam in the middle of its front, above and below the bird
  k.one(() => { for (const [t, e] of bird ? [[.03, .5 - 1.9 / up], [.5 + 1.8 / up, .97]] : [[.03, .97]]) k.tube([0, .5, 1].map(q => { const p = wall(0, lerp(t, e, q)); return [p[0], p[1], p[2] + .03] }), .05, { m: 'ink', n: 3, step: 1 }) })
}), [0, 0, tilt])

/**
 * The leather greatcoat many officers bought for themselves, buttoned and with a belt around it: two rows of buttons, the left half over the right one, broad lapels, a wide collar over that of the tunic, deep cuffs, slanting pockets, the boards of the tunic's rank on its shoulders. It reaches to the middle of the shin; its two halves swing with the legs.
 * m: leather, stud: buttons, under, dark, silver: the cloth, collar and braid of the tunic in its neck, pipe: the cloth below the boards (in its lighter tone if light), long: from the waist to the hem, left: false leaves out the flap of the left pocket, if a holster hangs over it.
 */
export const leatherCoat = ({ m = 'main', stud = 'trim', under = 'rubber', dark = 'panel', silver = 'trim', pipe = silver, light = false, long = 4.1, fat = .09, left = true } = {}) => {
  const C = sleeve({ m, fat: .055, cuff(k, S, b) { cover(k, S, { u: [S.to(-b + .82), S.to(-b + .02)], v: [PI * .1, 2 * PI + PI * .16], h: .065, m, b: .022, na: 2, nb: 14, sink: .02, worn: false }) } })
  const at = (p, q, d = 0) => { const a = lerp(-.12, PI + .06, q), e = lerp(1, .76, Math.min(1, p * 1.3)), sq = x => Math.sign(x) * Math.abs(x) ** e, s = sq(Math.sin(a)), c = sq(Math.cos(a)), grow = clamp(p / .12, 0, 1), W = lerp(.88, 1.08, grow) + fat, r = 1 + p * .2 + .03 * Math.sin(a * 5 + .9) * p ** .8; return [s * (W * r + d), -.12 - p * (long - .12), .02 + (c > 0 ? c * lerp(.68, .86, grow) : c * lerp(.6, .86, grow)) * r + (c > 0 ? .74 * Math.sin(Math.min(1, p * 1.2) * PI / 2) * c ** .6 : 0) + d * c] }
  return {
    upper: C.upper, fore: C.fore,
    torso(k) {
      // leather breaks in few, long creases
      const S = cloth(k, bodice(fat), { m, n: 26, seg: 2, id: 65, folds: [[1.5, 1.45, .6, .6, .05, .1, .7], [1.5, -1.45, .6, -.6, .05, .1, .7], [.5, 1.3, 1.1, -.4, .05, .1, .7], [.44, -1.3, 1.1, .4, .05, .1, .7], [.3, 2.3, 1.1, -.3, .05, .1, .7], [.34, -2.3, 1.1, .3, .05, .1, .7], [1.3, 2.3, .9, .5, .04, .1, .6], [1.3, -2.3, .9, -.5, .04, .1, .6]] })
      cover(k, S, { u: [S.to(2.2), S.to(1.6)], v: [q => -.5 * (1 - q) - .03, q => .5 * (1 - q) + .03], h: .024, m: under, b: 0, na: 4, nb: 4, sink: .02, worn: false }); pen(k, S, [[2.12, -.05], [1.86, -.05], [1.6, -.05]], .02, { even: true, d: .045 }); steelButton(k, S, 1.84, .01, { m: silver, r: .95, d: .03 }); layCollar(k, S, { m: dark, tabs: silver, point: 1 })
      k.mirror(() => cover(k, S, { u: [q => S.to(2.1 - .22 * q), S.to(1.5)], v: [p => .42 * (1 - p) ** .85 - .02, p => 1.0 * (1 - p) ** .75 + .02], h: .075, m, b: .025, na: 6, nb: 4, sink: .02 }))
      fallCollar(k, S, { m, h: .06, wide: .53, puff: .05, fold: [[.7, 2.24], [1.0, 2.4], [1.4, 2.52], [1.9, 2.59], [2.5, 2.62], [PI, 2.62]], edge: [[1.82, .72], [1.9, .9], [2.07, 1.16], [2.24, 1.56], [2.2, 2.3], [2.13, PI]], more(at) { k.one(() => k.tube([...[.15, .5, .92].map(p => at(p, .03, .066)), ...[.1, .22, .36, .52, .68, .84, 1].map(q => at(.92, q, .066))], .008, { m: 'ink', n: 3, step: 1 })) } })
      // the edge of the left half on his right side, the two rows of buttons, a seam above the belt
      pen(k, S, [[1.48, -.06], [1.4, -.36], [1.24, -.5], [.6, -.52], [0, -.52]], .034, { even: true, d: .012 }); k.mirror(() => { for (const y of [1.3, .86, .42]) steelButton(k, S, y, .37 + .05 * y, { m: stud, r: 1.2, d: .02 }) })
      shoulderStraps(k, S, { m: silver, edge: pipe, light, stud, officer: true, w: 4.2, d: .7 }); pen(k, S, [[2.0, PI], [1.1, PI], [0, PI]], .022, { even: true }); k.mirror(() => pen(k, S, [[1.6, 1.9], [1.1, 2.1], [.5, 2.24], [0, 2.26]], .018, { even: true, seg: 3 })); return S
    },
    pelvis(k) { const w = .92 + fat, f = .67 + fat, b = .57 + fat; return cloth(k, [[-.1, .02, w, f, b, 2.3], [.22, .02, w, f, b, 2.3]], { m, n: 18, id: 66 }) },
    // from under the belt down: the right half goes on far below the left one, no gap opens when a leg swings
    tail(k) {
      const right = k.m.determinant() < 0, A = right ? -.62 : -.5, on = (p, q, d = 0) => at(p, (lerp(A, PI + .06, q) + .12) / (PI + .18), d - (right ? .07 * clamp(1 - q * 4, 0, 1) + .08 * clamp(q * 6 - 5, 0, 1) : 0)), Q = a => (a - A) / (PI + .06 - A)
      surf(k, (p, q) => on(p, q), { m, ps: 7, qs: 20, id: 66 }); surf(k, (p, q) => on(p, q, -.06), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => on(1, q, -.06 * p), { m, ps: 1, qs: 20, id: 66 }); for (const q of [0, 1]) surf(k, (p, r) => on(p, q, -.06 * r), { m, ps: 7, qs: 1, turn: q === 1, id: 66 })
      const line = (P, r) => k.one(() => k.tube(P.map(([p, a]) => on(p, Q(a), .008)), r, { m: 'ink', n: 3, step: 1 })); line([[.45, right ? 1.5 : .6], [.7, right ? 1.46 : .66], [.94, right ? 1.44 : .7]], .009); line([[.3, 2.2], [.6, 2.26], [.94, 2.3]], .009)
      // the pocket, cut slantwise, with its narrow flap
      if (right || left) surf(k, (p, q) => { const a = lerp(.98, 1.2, p) + q * .16; return on(lerp(.07, .25, p), Q(a), .05 * Math.sin(Math.min(1, (1 - q) * 3) * PI / 2) + .012) }, { m, ps: 4, qs: [0, .5, 1], id: 60 })
      if (!right) { line([0, .2, .4, .6, .8, .995].map(p => [p, A + .01]), .013); line([.3, .5, .7, .85, .995].map(p => [p, PI - .08]), .011) }
      if (!right) for (const p of [.12, .245]) for (const v of [.34, -.34]) k.at(...on(p, Q(v), .02), () => pale(k, () => cm(k, () => k.lathe([[1.2, 0], [1.0, .6], [.48, .7], [0, .6]], { axis: 'z', n: 8, m: stud }))), [-.2, v * .9, 0])
    },
  }
}

/** Riding breeches: wide at the thigh, tight from the knee, and tall black boots. Give them as legs. m: their cloth, wide: how far they stand out, y: how far below the knee the boots begin. */
export const breeches = ({ m = 'panel', wide = .2, boot = 'metal', y = .3 } = {}) => {
  const shaft = wraps.jackboots({ m: boot, y }), T = trousers({ m, wear: Object.assign(() => {}, { foot: shaft.foot, boots: shaft.boots }), boots: { m: boot, cap: false, laces: false } })
  return {
    ...T,
    thigh(k, a, s) {
      const S = cloth(k, [[-.5, 0, .4, .42, .46, 2], [-.2, 0, .55, .56, .62, 2.1], [.3, 0, .57 + wide * .15, .57, .63, 2.1], [.8, .02, .55 + wide * .75, .55, .57, 2], [1.2, .03, .52 + wide, .53, .53, 2], [1.6, .03, .46 + wide * .62, .49, .48, 2], [a - .18, .04, .43 + wide * .12, .45, .43, 2], [a + .08, .04, .415, .44, .41, 2], [a + .24, .05, .38, .405, .385, 2], [a + .25, .05, .3, .33, .3, 2]], { m, n: 20, seg: 2, id: s > 0 ? 63 : 64, folds: [[-.5, -1.1, .9, .5, .035, .1, .4], [-1.0, .5, .8, .3, .026, .11, 0], [-1.5, .3, 1.0, -.2, .024, .1, .35], [-.6, PI, .9, .25, .035, .11, 0], [-a + .3, .9, .8, .14, .03, .08, .45], [-a + .1, -.7, .8, -.12, .028, .08, 0]] })
      pen(k, S, [[.1, PI / 2], [-.9, PI / 2 + .04], [-a, PI / 2]], .02, { even: true }); return S
    },
    shin(k, b, s) {
      const S = cloth(k, [[-.2, .03, .27, .3, .27, 2], [0, .04, .35, .385, .33, 2], [y * .6, .03, .355, .38, .36, 2], [y + .12, .02, .33, .35, .35, 2], [y + .14, 0, .28, .3, .3, 2]], { m, n: 20, seg: 1, id: s > 0 ? 63 : 64 }); shaft(k, b, s, S)
    },
  }
}

/** The tailored tunic of an officer: six buttons, a pointed dark green collar, pleated pockets, turned-back cuffs, boards of silver cord on the white of the infantry. m, dark, silver: their slots, pipe: that of the cloth under the boards (in its lighter tone if light). Whatever else tunic() knows goes through. */
export const officerTunic = ({ m = 'main', dark = 'panel', silver = 'trim', pipe = silver, light = true, cuffs = true, long = 1.36, fat = .0, ...o } = {}) => tunic({ year: 36, m, collar: dark, board: silver, piping: pipe, pipeLight: light, tabs: silver, eagle: silver, eagleOn: dark, stud: silver, buttons: 6, cuffs, point: 1, long, fat, ...o, boards: { officer: true, w: 4.2, ...o.boards } })

/**
 * The tunic of an air force officer, worn open over shirt and tie: four buttons, pleated breast pockets and roomy lower ones with straight flaps, turned-back cuffs, silver cord around the collar and its coloured tabs, on each tab a wreath and one gull for a Leutnant, silver boards on the same colour, the flying bird on the right breast.
 * m: blue-grey cloth, tab: the colour of the branch, silver, shirt, tie: their slots, gulls: 1 to 3, medal: the slots of a ribbon in the uppermost buttonhole (null: none).
 */
export const airTunic = ({ m = 'main', tab = 'panel', silver = 'trim', shirt = 'rubber', tie = 'metal', gulls = 1, medal = null, long = 1.4, fat = .01, bends = [] } = {}) => {
  const C = sleeve({ m, cuff: turnBack(m) })
  return {
    upper: (k, a, s, b) => C.upper(k, a, s, bends[s > 0 ? 0 : 1] ?? b), fore: (k, a, s, b) => C.fore(k, a, s, bends[s > 0 ? 0 : 1] ?? b), pelvis: tunic({ year: 43, m, stud: silver, long, fat }).pelvis,
    torso(k) {
      const S = cloth(k, bodice(fat), { m, n: 26, seg: 2, id: 65, folds: [[1.5, 1.45, .55, .6, .03, .12, .5], [1.5, -1.45, .55, -.6, .03, .12, .5], [.6, 1.4, 1, -.35, .03, .12, .5], [.54, -1.4, 1, .35, .03, .12, .5], [.24, 2.4, 1, -.25, .036, .12, .5], [.28, -2.4, 1, .25, .036, .12, .5], [1.3, 2.3, .8, .5, .027, .11, .45], [1.3, -2.3, .8, -.5, .027, .11, .45]] })
      shirtTie(k, S, { shirt, tie, to: 1.5, w: .46 })
      // the lapels, their upper edge runs on below the collar
      k.mirror(() => cover(k, S, { u: [q => S.to(2.1 - .29 * q), S.to(1.44)], v: [p => .4 * (1 - p) ** .9 - .02, p => .9 * (1 - p) ** .8 + .02], h: .054, m, b: .02, na: 6, nb: 4, sink: .02, worn: false }))
      fallCollar(k, S, { m, h: .045, wide: .45, puff: .03, fold: [[.56, 2.2], [.84, 2.31], [1.25, 2.41], [1.8, 2.47], [2.45, 2.5], [PI, 2.5]], edge: [[1.86, .6], [1.95, .78], [2.09, 1.08], [2.2, 1.55], [2.2, 2.3], [2.16, PI]], more(at) {
        const on = (p, q, d = 0) => at(p, q, .045 + d), cord = (P, r) => k.tube(P, r, { m: silver, n: 4, step: 1 }), [a, b, c, e] = [.1, .86, .035, .25]
        cord([...[0, .3, .6, .9].map(p => at(p, .004, .03)), ...[.02, .1, .2, .34, .5, .68, .84, 1].map(q => at(.985, q, .03))], .012)
        surf(k, (p, q) => on(lerp(a, b, p), lerp(c, e, q), .012), { m: tab, ps: 4, qs: 3, id: 91 }); cord([...[a, .35, .6, b].map(p => on(p, c, .02)), ...[.33, .66, 1].map(q => on(b, lerp(c, e, q), .02)), ...[.6, .35, a].map(p => on(p, e, .02))], .009)
        // stitched in silver: half a wreath of oak leaves, open above, over it the gulls with their wings spread
        const P0 = (a + b) / 2, Q0 = (c + e) / 2, per = (A, B) => Math.hypot(...sub(A, B)) / .02 * CM ** -1, kp = per(on(P0 + .01, Q0), on(P0 - .01, Q0)), kq = per(on(P0, Q0 + .01), on(P0, Q0 - .01)), put = sewnOn(k, (x, y) => on(P0 - y * 1.22 / kp, Q0 + x * 1.16 / kq), { id: 91, size: CM * .7 })
        for (const q of [1, -1]) for (const [x, y, t, l] of [[.1, -2.2, 1.5, 1.05], [.65, -2.05, .98, 1.1], [.98, -1.6, .55, 1.1], [1.1, -1.0, .12, .95]]) put(oakLeaf(x, y, t, l, .7).map(([u, v]) => [u * q, v]), silver, .7, true)
        for (let i = 0; i < gulls; i++) { const y = .35 + i * .95; put([[-1.45, .5], [-.8, .52], [-.3, .16], [0, .2], [.3, .16], [.8, .52], [1.45, .5], [.8, .12], [.35, -.2], [0, -.42], [-.35, -.2], [-.8, .12]].map(([u, v]) => [u, v + y]), silver, .7, true) }
      } })
      // the left front lies over the right one
      pen(k, S, [[1.46, -.085], [1.0, -.085], [.5, -.085], [0, -.085]], .02, { even: true, d: .03 }); for (const y of [1.36, .88, .4]) steelButton(k, S, y, 0, { m: silver, r: 1.1 })
      for (const s of [1, -1]) tunicPocket(k, S, [1.44, .64], s > 0 ? [.24, .98] : [-.98, -.24], { m, cut: 'straight', pleat: true, deep: .035, stud: silver })
      shoulderStraps(k, S, { m: silver, edge: tab, stud: silver, officer: true, w: 4.2 }); sewn(k, S, 1.6, -.84, FLYING.map(([x, y]) => [x * .86, y * .86]).reverse(), silver, { light: true, d: .03 }); if (medal) buttonRibbon(k, S, { slots: medal, y: 1.28 })
      k.mirror(() => pen(k, S, [[1.55, 1.95], [1.1, 2.28], [.55, 2.5], [0, 2.54]], .016, { even: true, seg: 3 })); return S
    },
  }
}
/** A map sheet folded small, in centimetres around its middle, its face along Z; foldedMap.grip is the hand on it. Two double leaves of thin paper: they open a little at the far side and hang down softly there. m: the slot of the paper, which is drawn in its lighter tone, line: roads, water: a river. */
export const foldedMap = (k, { m = 'trim', line = 'frame', water = 'metal', grid = 'rubber', w = 15, h = 21, sag = 4.5 } = {}) => {
  const a = w / 2, b = h / 2, far = x => Math.max(0, (a - x) / w), z = (j, x, y) => (1 - j) * (.45 + 1.2 * far(x) ** 1.5) - sag * Math.max(0, far(x) - .42) ** 1.5 * (1 + .25 * y / b) + .22 * Math.abs(Math.sin((x / a) * PI))
  // printed on it: two roads that cross, a river, the borders of the squares
  const on = (slot, r, P) => free(k, slot, () => { for (let i = 0; i + 1 < P.length; i++) for (let e = 0; e < 3; e++) { const A = P[i].map((x, q) => lerp(x, P[i + 1][q], e / 3)), B = P[i].map((x, q) => lerp(x, P[i + 1][q], (e + 1) / 3)), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * r / 2, (B[0] - A[0]) / l * r / 2], c = ([x, y], s) => { const u = x + n[0] * s, v = y + n[1] * s; return [u, v, z(0, u, v) + .07] }; k.quad(c(A, -1), c(B, -1), c(B, 1), c(A, 1), [0, 0, 1]) } }, 94)
  // each leaf is a thin slab, so that it stays whole when one looks along it
  pale(k, () => { for (let j = 1; j >= 0; j--) { const leaf = d => (p, q) => { const x = lerp(a, -a + j * .35, q), y = lerp(-b + j * .2, b - j * .25, p); return [x, y, z(j, x, y) - d] }, [T, U] = [leaf(0), leaf(.3)], o = { m, id: 94 }, mix = (A, B, t) => A.map((x, i) => lerp(x, B[i], t)); surf(k, T, { ...o, ps: 4, qs: 8 }); surf(k, U, { ...o, ps: 4, qs: 8, turn: true }); for (const e of [0, 1]) { surf(k, (t, q) => mix(T(e, q), U(e, q), t), { ...o, ps: 1, qs: 8, turn: e === 1 }); surf(k, (t, p) => mix(T(p, e), U(p, e), t), { ...o, ps: 1, qs: 4, turn: e === 0 }) } } })
  on(line, .34, [[-a, 5], [-3, 3.4], [0, 5.6], [3.4, 4.2], [a, 6.6]]); on(line, .26, [[-4, -b], [-2.6, -4], [-3, 3.4], [-5, b]]); on(line, .22, [[3.4, 4.2], [2.6, -2], [4.4, -b]]); on(water, .36, [[-a, -3.4], [-2, -1.4], [2, -4], [a, -2.2]]); for (const P of [[[0, -b], [0, b]], [[-a, 0], [a, 0]]]) on(grid, .2, P)
}
/** The left hand that holds it at its left edge, if the face looks up: the fingers stretched out below, the thumb on top. In centimetres, for the way 'open'. */
foldedMap.grip = { at: [8.1, -4, -1.2], bar: [0, -.978, .209], back: [.129, -.2, -.969], thick: 2, fixed: true }

/** What shows of a tunic under an open coat: its front, its buttons and its dark collar, no more. */
export const coatedTunic = ({ m = 'rubber', dark = 'panel', silver = 'trim', long = 1.3 } = {}) => ({
  torso(k) { const S = cloth(k, trunk(.02), { m, n: 18, id: 65 }); collar(k, { m: dark, gap: .16, drop: .16, high: 2.68, out: .13 }); k.mirror(() => collarTab(k, { m: silver })); pen(k, S, [[2.3, .1], [1.2, .1], [0, .1]], .028, { even: true }); for (const y of [1.66, 1.2, .74, .32]) button(k, S, y, 0, { m: silver, r: 1.05 }); return S },
  pelvis(k) { const S = cloth(k, skirt(long, -.05, -.02), { m, n: 18, id: 65 }); pen(k, S, [[-.1, .09], [-long * .6, .09], [-long + .02, .09]], .03, { even: true }); return S },
})
/** A long greatcoat worn open over a tunic: wide lapels, a dark collar, its two halves swing with the legs. under: what he wears below it (torso and pelvis), m, dark: its cloth and collar, stud: its buttons, board: its shoulder boards. gape: half the angle that stays open. */
export const openCoat = ({ under = coatedTunic(), m = 'main', dark = 'panel', stud = 'trim', board = 'trim', long = 3.05, gape = .52 } = {}) => {
  const G = coats.greatcoat({ m, stud })
  return {
    upper: G.upper, fore: G.fore,
    torso(k) {
      const S = under.torso(k)
      cover(k, S, { u: [S.to(2.36), S.n - .01], v: [p => gape + .06 * (1 - p), p => 2 * PI - gape - .06 * (1 - p)], h: .12, m, b: .03, na: 7, nb: 12, sink: 0, worn: false })
      // the lapels turned back, the buttons beside them, the seam behind
      k.mirror(() => { cover(k, S, { u: [S.to(2.22), S.to(.5)], v: [() => gape - .02, p => gape + .12 + .62 * (1 - p) ** .8], h: .17, m, b: .02, na: 5, nb: 2, sink: 0, worn: false }); for (const y of [1.3, .85, .4]) button(k, S, y, gape + .42 + (y - .85) * .3, { m: stud, r: 1.25, d: .14 }); shoulderBoard(k, S, { m: board, edge: dark, stud, w: 5.4 }) })
      collar(k, { m: dark, gap: .56, drop: .42, high: 2.86, out: .27, h: .06 }); pen(k, S, [[2.1, PI], [1.1, PI], [0, PI]], .03, { even: true, d: .145 }); return S
    },
    pelvis(k) {
      const S = under.pelvis(k); cover(k, S, { u: [0, S.to(-.62)], v: [gape, 2 * PI - gape], h: .15, m, b: .03, na: 2, nb: 12, sink: 0, worn: false })
      // the half belt behind
      cover(k, S, { u: [S.to(-.02), S.to(-.2)], v: [PI - .62, PI + .62], h: .2, m, b: .02, na: 1, nb: 5, sink: 0, worn: false }); for (const v of [PI - .5, PI + .5]) button(k, S, -.11, v, { m: stud, r: 1.1, d: .2 }); return S
    },
    tail(k) {
      const at = (p, q, d = 0) => { const g = gape + p * .42, a = g + (PI + .06 - g) * q, s = Math.sin(a), c = Math.cos(a), r = 1 + p * .32 + .035 * Math.sin(a * 6.5) * p, W = 1.24; return [s * W * r + d * s + (1 - q) ** 3 * p * .25, -.4 - p * (long - .4), (c > 0 ? c * .99 : c * .92) * r + d * c - (1 - q) ** 2 * p * .1] }
      surf(k, (p, q) => at(p, q), { m, ps: 5, qs: 13, id: 65 }); surf(k, (p, q) => at(p, q, -.06), { m: 'ink', ps: 3, qs: 13, turn: true }); surf(k, (p, q) => at(1, q, -.06 * p), { m, ps: 1, qs: 13 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, -.06 * r), { m, ps: 5, qs: 1, turn: q === 1 })
    },
  }
}
/** A plain cross with arms that widen, black with a silver rim, its centre blank: r is half its width in centimetres. Lies on z = 0. */
export const cross = (k, { r = 3, rim = 'trim', m = 'ink' } = {}) => { const P = (o, i, l) => [0, 1, 2, 3].flatMap(j => { const c = Math.cos(j * PI / 2), s = Math.sin(j * PI / 2); return [[-o, l], [o, l], [i, i]].map(([x, y]) => [x * c + y * s, -x * s + y * c]) }); k.at(0, 0, 0, () => { k.one(() => { k.plate(P(r * .82, r * .27, r), .5, { m: rim, b: 0 }); k.at(0, .1, 0, () => k.plate(P(r * .46, r * .08, r * .72), .55, { m, b: 0 })) }) }, [PI / 2, 0, 0]) }
// the first finger of the hand at a trigger lies in a bow: this is its middle, from the knuckle to the tip, in centimetres
const BOW = [[3.6, 3.7, 2], [3.3, 3.9, 3.4], [2.7, 4.1, 4.6], [1.6, 4.35, 5.3], [.4, 4.5, 5.7], [-.7, 4.55, 5.95], [-1.8, 4.6, 6.1]]
/** The way out of that bow into a straight finger along +Z: where a place p and the directions L at it come to lie. */
const stretch = (p, L) => {
  if (p[1] < 2.9 || p[2] < 2.6) return [p, L]
  let best = [Infinity], far = 0; for (let i = 0; i + 1 < BOW.length; i++) { const d = sub(BOW[i + 1], BOW[i]), l = Math.hypot(...d), t = Math.max(0, Math.min(1, dot(sub(p, BOW[i]), d) / l / l)), o = sub(p, BOW[i].map((x, j) => x + d[j] * t)), e = Math.hypot(...o); if (e < best[0]) best = [e, far + l * t, o, unit(d)]; far += l }
  const [, s, o, t] = best, frame = f => { const u = unit([0, 1, 0].map((x, i) => x - f[1] * f[i])); return [f, u, times(f, u)] }, A = frame(t), T = frame(unit([-.12, .05, 1])), turn = v => { const c = A.map(a => dot(v, a)); return [0, 1, 2].map(i => T[0][i] * c[0] + T[1][i] * c[1] + T[2][i] * c[2]) }, q = turn(o)
  return [BOW[0].map((x, i) => x + T[0][i] * s + q[i]), L.map(turn)]
}
/** A hand that points: a fist with its first finger stretched out along +Z. */
export const pointingHand = (k, { m = 'accent' } = {}) => {
  const own = Object.hasOwn(k, 'tri'), was = k.tri
  k.tri = function (a, b, c, n, ink, ...o) { const V = [a, b, c].map((p, i) => stretch(p, [n?.[i], ink?.[i]].filter(Array.isArray))); return was.call(this, ...V.map(v => v[0]), Array.isArray(n?.[0]) ? V.map(v => v[1][0]) : n, Array.isArray(ink?.[0]) ? V.map(v => v[1].at(-1)) : ink, ...o) }
  try { hand(k, { m, way: 'trigger', bar: 2 }) } finally { if (own) k.tri = was; else delete k.tri }
}
/** A left arm that points the way, one finger stretched out: { ...POINTING } in soldier(), with a pose that is free. */
export const POINTING = { left: { at: [3.16, 2.28, 2.78], rot: [-.1, .72, -.1], draw: () => {}, grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [1, 0, 0], pole: [.9, -1, -.1] }, swing: .12 }, hand: (k, q) => (q.trigger ? FINGER_OUT(k, q) : pointingHand(k, q)) }

/** A place of his head as { at, rot } for what soldier() puts in his left hand: p in centimetres in the frame of head(k). bow, chest, look: his bones, nod: how far the head is bent down more than it is by itself. */
export const onHead = ({ bow = MAN.bow, chest = MAN.chest, look = .08 }, p, nod = 0) => {
  const Q = (...e) => new Quaternion().setFromEuler(new Euler(...e, 'YXZ')), body = Q(bow, -chest, 0), looks = Q(.06, look, 0), at = new Vector3(0, 2.346, -.02).applyQuaternion(body).add(new Vector3(0, 0, .22).applyQuaternion(looks)), all = Q(.06 - .12 + nod, look, 0)
  return { at: at.add(new Vector3(...p.map(x => x * CM)).applyQuaternion(all)).toArray(), rot: [.06 - .12 + nod, look, 0] }
}
// where the middle line of a tube runs in the hand that holds it, in centimetres
const GLASSES_MID = [-.75, -.6]
/** Field glasses 6 by 30 as one looks through them, in centimetres: between the eyecups, Z the way he looks. m: black enamel, ring: the slot of the worn brass edges. The place of the left hand on them is GLASSES.grip, its fingers are GLASSES.fingers, for posedHand(): the thumb lies below the tube, the four fingers go over its top. */
export const GLASSES = {
  // turn: how far the back of the hand looks up, from its outer side
  ...(({ turn, x, z, mid: [cx, cz] }) => { const c = Math.cos(turn), s = Math.sin(turn); return { grip: { at: [x - cx * c + cz * s, .1 - cx * s - cz * c, z], bar: [0, 0, -1], back: [c, s, 0], thick: 2.8, pole: [.42, -1, -.12], fixed: true } } })({ turn: .5, x: 4.9, z: 5.6, mid: GLASSES_MID }),
  get fingers() { return this.own ??= roundFingers(2.3, { at: GLASSES_MID, y: { index: 2.3, middle: .5, ring: -1.3, little: -3, thumb: 1.6 }, thick: { thumb: 1, little: .7 } }) },
  draw(k, { m = 'metal' } = {}) {
    k.mirror(() => {
      k.at(3.3, 0, 0, () => k.lathe([[1.5, .3], [1.95, 0], [1.95, 1.3], [1.45, 1.7], [1.45, 3.4]], { axis: 'z', n: 12, m })); k.at(3.3, 0, .25, () => k.lathe([[1.5, 0], [0, .1]].reverse(), { axis: 'z', n: 10, m: 'ink' }))
      // the case of the prisms, wider than the tubes, and the front tube that stands further out
      k.at(4.2, 0, 5.2, () => k.box(5.6, 4.5, 3.6, { m, b: .9 })); k.at(5.1, 0, 0, () => { k.lathe([[2.05, 6.6], [2.15, 7], [2.15, 10.6], [2.4, 10.8], [2.4, 11.8], [1.9, 11.9]], { axis: 'z', n: 14, m }); k.lathe([[1.9, 11.4], [0, 11.5]], { axis: 'z', n: 12, m: 'ink' }) })
    })
    // the hinge: two bridges and the wheel for the width between the eyes
    k.at(0, .2, 6.2, () => k.box(3.4, 1.3, 1.2, { m, b: .2 })); k.at(0, .2, 3.9, () => k.box(3.4, 1.3, 1.0, { m, b: .2 })); k.lathe([[.0, 2.9], [.95, 3], [.95, 7.2], [0, 7.3]], { axis: 'z', n: 10, m })
  },
}
/**
 * The neck strap of GLASSES, one piece: from the lug on the left tube it hangs in a slack bow, goes up over the collar and around the nape and comes back to the right tube. For chest(k, S). at, rot: where the glasses are, as onHead() gives it, bones: his, collar: the options of his collar (see layCollar), low: how far the bow hangs down, m: the leather.
 */
export const glassesCord = (k, S, { at, rot, bones, collar = {}, low = 1.86, m = 'frame', r = .4 } = {}) => {
  const back = new Quaternion().setFromEuler(new Euler(bones.bow ?? 0, -(bones.chest ?? 0), 0, 'YXZ')).invert(), own = p => new Vector3(...p).multiplyScalar(CM).applyEuler(new Euler(...rot, 'YXZ')).add(new Vector3(...at)).applyQuaternion(back).toArray()
  const leaf = collarLeaf(S, collar), d = .06 + r * CM, on = (p, q, s) => { const [x, y, z] = leaf(p, q, d); return [s * x, y, z] }
  const half = s => { const A = own([s * 6.6, -.6, 4.6]), B = own([s * 7.6, -5, 4]), E = on(.86, .2, s), x = lerp(B[0], E[0], .45), z = Math.max(E[2] + .2, lerp(B[2], E[2], .5)); return [A, B, [lerp(B[0], x, .6), low + .3, lerp(B[2], z, .7)], [x, low, z], [lerp(x, E[0], .7), low + .06, lerp(z, E[2], .6) + .04], E, ...[[.6, .34], [.48, .5], [.42, .68], [.4, .84]].map(([p, q]) => on(p, q, s))] }
  k.tube([...half(1), on(.4, 1, 1), ...half(-1).reverse()], r * CM, { m, n: 5, step: 2 })
}
/** The flare pistol of 1934, 26.65 mm: a short thick barrel that tips down, its rear half an angular block with a rib, a wide bow, a heavy curved grip with the ring of its cord. It is held as guns.pistol. */
export const flarePistol = { len: 25, grip: { at: [0, -6.4, -4.9], bar: [0, .94, .34], thick: 2.3 }, grip2: { at: [0, 0, 6], thick: 1.8 }, muzzle: 16.4, draw(k, { m = 'metal', wood = m } = {}) {
  const plate = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b })
  k.lathe([[0, 6], [1.72, 6], [1.72, 15.9], [1.62, 16.4], [1.36, 16.4], [1.36, 15]], { axis: 'z', n: 14, m }); k.lathe([[1.36, 15.4], [0, 15.5]], { axis: 'z', n: 12, m: 'ink' })
  // the angular rear half with its rib, the breech behind it, the frame below
  k.at(0, 0, 0, () => k.lathe([[0, -1.6], [2.3, -1.6], [2.3, 7.4], [1.9, 8.1], [0, 8.1]], { axis: 'z', n: 6, m })); k.at(0, 2.2, 3.2, () => k.box(1.1, .9, 9, { m, b: .15 })); k.at(0, 2.4, 14.6, () => k.box(.5, 1.2, 1.4, { m, b: .1 }))
  plate([[-1.4, 2.1], [-1.4, -2], [8, -2], [8.6, -3], [6.4, -3.9], [-2, -4], [-5.4, -3], [-6.4, .2], [-5, 1.9]], 2.7); plate([[-5, 1.4], [-3.8, 1.6], [-4.4, 3.4], [-6.4, 3.7], [-6.6, 2.8]], .9, m, .15)
  k.tube([[0, -3.6, -2], [0, -7.4, -1.2], [0, -8, 1.8], [0, -6.6, 4.4], [0, -3.7, 5]], .42, { m, n: 5, step: 2 }); k.tube([[0, -3.6, .6], [0, -5.2, .5], [0, -6.3, 1.4]], .42, { m, n: 5, step: 1 })
  plate([[-6.2, .4], [-2.4, -3.8], [-3, -6.4], [-4.8, -10], [-5.6, -13.2], [-11.2, -12.4], [-10, -8.4], [-8, -3.6]], 2.9, wood, .7); k.at(0, -12.9, -8.6, () => k.box(.9, 1.6, 1.5, { m, b: .15 })); k.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 2 * PI; return [0, -14.3 + Math.cos(a) * 1.05, -8.6 + Math.sin(a) * 1.05] }), .24, { m, n: 5, step: 1 })
} }
const side = (k, pts, th, m, b = .25) => fin(k, pts, th, { m, b }), onSides = (k, x, y, z, fn) => { for (const q of [1, -1]) k.at(q * x, y, z, () => fn(q)) }
/** The Luger of 1908, 22 cm, in centimetres: the slim barrel, the two round knobs of the toggle, the grip that slants far back, with plates of walnut. wood: their slot. Hold it with FINGER_OUT: the first finger lies straight along its side. */
export const luger08 = { len: 22, grip: { at: [0, -5.0, -7.9], bar: [0, .85, .53], thick: 1.9 }, muzzle: 12.6, draw(k, { m = 'metal', wood = 'frame' } = {}) {
  k.lathe([[0, 2.4], [1.05, 2.4], [1.05, 4.2], [.8, 4.8], [.74, 11.2], [.88, 11.4], [.88, 12.5], [.42, 12.6], [.38, 11.8], [0, 11.8]].map(([x, z]) => [x, z]), { axis: 'z', n: 10, m }); k.at(0, 1.2, 11.9, () => k.box(.5, 1.1, 1, { m, b: .1 }))
  // the barrel slides on the frame: its flat rear part, the toggle with its knobs, the link that falls away behind
  side(k, [[-5.6, -.2], [-5.6, 1.1], [-3.4, 1.5], [2.6, 1.3], [2.8, -.2]], 2.1, m); k.at(0, 1.55, -.6, () => k.box(1.5, .6, 4.2, { m, b: .15 })); k.at(0, 1.5, -3.1, () => k.lathe([[0, -2.0], [1.15, -2.0], [1.25, -1.7], [1.25, -1.0], [.6, -.9], [.6, .9], [1.25, 1.0], [1.25, 1.7], [1.15, 2.0], [0, 2.0]], { axis: 'x', n: 12, m })); side(k, [[-3.4, 2.1], [-3.2, 1.2], [-7.6, -.2], [-8.1, .4]], 1.4, m)
  side(k, [[2.9, .1], [2.9, -1.3], [1.9, -1.9], [-3.2, -1.9], [-6.2, -2.2], [-8.2, -1.6], [-8.6, -.4], [-8.0, .3], [-5.4, .5]], 2.5, m, .3); pale(k, () => onSides(k, 1.2, -.9, 1.5, () => k.box(.4, .6, 1.3, { m, b: .1 })))
  // the bow, nearly round, with the trigger in it
  k.tube([[0, -1.7, 1.5], [0, -3.2, 1.7], [0, -4.4, .6], [0, -4.7, -1.1], [0, -4.1, -2.9], [0, -3.2, -3.9]], .36, { m, n: 5, step: 2 }); k.tube([[0, -1.8, -1.0], [0, -3.0, -.7], [0, -3.8, -.1]], .3, { m, n: 4, step: 1 })
  // the grip: steel with a wooden plate on each side, the knob of the magazine below it
  side(k, [[-3.0, -1.6], [-4.4, -4.6], [-8.6, -11.4], [-9.4, -11.6], [-12.9, -9.5], [-12.6, -8.6], [-8.9, -4.0], [-8.3, -1.6]], 2.3, m, .3); side(k, [[-4.1, -2.0], [-5.1, -4.8], [-9.0, -10.9], [-12.2, -9.0], [-8.5, -4.2], [-7.7, -2.4]], 3.3, wood, .5); pale(k, () => k.at(0, -11.0, -11.2, () => k.lathe([[0, -1.1], [.9, -1.0], [.9, 1.0], [0, 1.1]], { axis: 'x', n: 8, m })))
} }
/** The Walther of 1938, 21.6 cm, in centimetres: the bare barrel in front of a slide that is open above, the hammer behind, the trigger far forward in a large bow, the grip with black ribbed plates. Hold it with FINGER_OUT. */
export const walther38 = { len: 22, grip: { at: [0, -5.6, -5.7], bar: [0, .95, .31], thick: 1.9 }, muzzle: 12.6, draw(k, { m = 'metal', wood = m } = {}) {
  k.at(0, .5, 0, () => k.lathe([[0, -1], [1.0, -1], [1.0, 1], [.78, 1.2], [.74, 11], [.9, 11.1], [.9, 12.5], [.45, 12.6], [.4, 11.9], [0, 11.9]], { axis: 'z', n: 10, m })); k.at(0, 1.9, 11.7, () => k.box(.45, 1.1, 1.1, { m, b: .1 }))
  // the slide: whole behind, two cheeks beside the barrel in front, its rear end ribbed
  side(k, [[-7.9, -.3], [-7.6, 1.6], [-5.8, 2.1], [-.6, 2.0], [-.2, 1.1], [-.2, -.3]], 2.6, m, .25); onSides(k, 1.0, 0, 0, () => side(k, [[-.4, -.3], [-.4, 1.1], [5.6, 1.1], [6.2, .8], [6.2, -.3]], .6, m, .12)); k.at(0, 2.3, -6.2, () => k.box(1.7, .7, 1, { m, b: .1 })); side(k, [[-7.9, .4], [-8.6, 1.5], [-9.2, 1.9], [-9.0, 1.1], [-8.5, -.2]], .8, m, .1)
  pale(k, () => onSides(k, 1.45, 1.15, -4.6, () => k.box(.5, .8, 2.2, { m, b: .1 })))
  // the frame with the spur over the hand, the bow and the trigger
  side(k, [[6.3, -.2], [6.0, -1.2], [2.6, -1.8], [-6.8, -1.9], [-9.4, -.9], [-8.4, -.1]], 2.3, m, .25); k.tube([[0, -1.5, 3.4], [0, -3.2, 3.2], [0, -4.6, 1.7], [0, -4.9, -.2], [0, -4.2, -2.2], [0, -3.2, -3.0]], .38, { m, n: 5, step: 2 }); k.tube([[0, -1.6, .2], [0, -3.0, .5], [0, -3.8, 1.1]], .32, { m, n: 4, step: 1 })
  side(k, [[-2.6, -1.7], [-3.2, -3.4], [-5.6, -11.4], [-6.4, -12.0], [-10.6, -10.9], [-10.3, -9.8], [-8.2, -4.4], [-8.6, -1.7]], 2.5, m, .35); side(k, [[-3.1, -2.1], [-3.8, -4.2], [-6.0, -11.1], [-9.9, -10.2], [-7.8, -4.6], [-8.1, -2.1]], 3.3, wood, .6)
} }
/** The hands of a man with a pistol who is not about to fire: the first finger lies straight along the frame. Give it as hand in soldier(). */
export const FINGER_OUT = (k, { trigger, ...q }) => hand(k, trigger ? { ...q, way: 'point' } : q)
/** A sheet of paper w by h with lines printed on it, in centimetres, its face along Z: lines: [slot, how wide, corners]. No line of the pen between print and paper. */
export const printed = (k, w, h, lines, { m = 'trim', id = 94 } = {}) => {
  pale(k, () => free(k, m, () => k.quad([-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], [0, 0, 1]), id))
  for (const [slot, r, P] of lines) free(k, slot, () => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * r / 2, (b[0] - a[0]) / l * r / 2]; k.quad([a[0] - n[0], a[1] - n[1], .06], [b[0] - n[0], b[1] - n[1], .06], [b[0] + n[0], b[1] + n[1], .06], [a[0] + n[0], a[1] + n[1], .06], [0, 0, 1]) } }, id)
}
/** The dispatch case of 1935 as it hangs closed: brown leather, 19 by 26 cm and 5 deep, its flap with round corners covers the upper half, a strap in the middle goes down to a steel catch, beside it stand the pencils in a row of narrow loops, two straps with buckles carry it on the belt. In centimetres around the middle of its upper edge. m: leather, steel: catch and buckles, ends: the slots of the two pencils. */
export const dispatchCase = (k, { m = 'frame', steel = 'metal', ends = ['rubber', 'trim'], w = 19, h = 26 } = {}) => {
  const a = w / 2, on = (P, z, t, slot, b = 0) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), t, { m: slot, b }), [PI / 2, 0, 0]), box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  on([[-a + .6, -h], [a - .6, -h], [a, -h + 1.6], [a, -.5], [a - .5, 0], [-a + .5, 0], [-a, -.5], [-a, -h + 1.6]], 0, 4.2, m, .7); on([[-a + 1.4, -h + 1.2], [a - 1.4, -h + 1.2], [a - .4, -h + 3.6], [a - .4, -6], [-a + .4, -6], [-a + .4, -h + 3.6]], 4.1, .5, m, .25)
  // the pencils beside the strap, each in its narrow loop
  for (let i = 0; i < 4; i++) k.at(2.3 + i * 1.5, -15.2, 4.7, () => { k.lathe([[0, -4], [.6, -3.8], [.72, 4], [0, 4.1]], { n: 7, m }) }); for (const [i, slot] of ends.entries()) k.at(2.3 + i * 1.5, -10.6, 4.7, () => k.lathe([[.42, -1], [.42, .6], [0, .7]], { n: 6, m: slot }))
  // the flap, rounder below, and over it the strap with its catch
  const arc = Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI; return [-Math.cos(t) * (a + .25), -6.5 - Math.sin(t) ** .7 * 5.2] }); on([[a + .25, -.2], [a - .4, .5], [-a + .4, .5], [-a - .25, -.2], ...arc], 4.5, .7, m, .25); k.at(0, .1, 2.5, () => k.box(w + .5, .9, 5.2, { m, b: .35 }))
  on(box(-1.9, 1.9, -12.6, -7.4), 5.1, .5, m, .1); on(box(-1.15, 1.15, -19.6, -8), 5.5, .5, m); pale(k, () => { on(box(-1.9, 1.9, -23, -18.2), 4.6, .6, steel, .15); on([[-.9, -18.6], [.9, -18.6], [.9, -21.6], [0, -23.4], [-.9, -21.6]], 5.8, .5, steel) })
  // behind it the two straps that go up and over the belt
  for (const x of [-5.2, 5.2]) { k.at(x, 2.4, 1.2, () => k.box(2.4, 8.4, .8, { m, b: .1 })); pale(k, () => { for (const y of [.9, 2.9]) k.at(x, y, 1.8, () => k.box(3.2, .5, .5, { m: steel, b: 0 })) }) }
}
/** Long trousers in marching boots, as an order of October 1939 had it for officers at the front. m: cloth, boot: leather, y: how far below the knee the boots begin. */
export const inBoots = ({ m = 'main', boot = 'metal', y = .56, fat = .03 } = {}) => trousers({ m, fat, to: y, puff: .1, wear: wraps.jackboots({ y, m: boot }), boots: { m: boot, cap: false, laces: false } })

// The Leutnant of a rifle platoon, Poland, September 1939, before the order that put officers at the front into the dress of their men: peaked cap with a silver cord, tailored tunic with a pointed dark green collar and turned-back cuffs, silver boards on white, brown belt with its strap across the breast, stone grey breeches, black boots to the knee. Field glasses, the holster on the left, a map case behind on the right. The pistol down at his side, the left arm shows his men the way.
models['de-inf-officer-leutnant'] = {
  family: 'de-officers', real: true,
  paint: { main: '#737a68', panel: '#334539', trim: '#aeb2ac', frame: '#6b3f28', metal: '#37383c', rubber: '#777a75', glow: '#ffffff', accent: '#dcab87', ink: '#15120f', glass: '#b3342c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.5, -1.3, .62], rot: [.8, .04, 0], right: [-.35, -.2, -1], free: true }, ...POINTING, bones: { ...STAND, foot: [.66, .86, -.7], bow: .05, chest: .1 }, look: .22,
    gun: luger08, coat: officerTunic({ bends: [.2, .15] }), legs: breeches({ m: 'rubber', wide: .16 }),
    head(k) { tiredFace(k, { who: 'a', beard: 0, tired: .5 }); officerCap(k, { tilt: .05, red: 'glass' }) },
    belt(k, S) {
      gear.belt(k, S, { m: 'frame', w: 5, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .15), () => pistolHolster(k, { m: 'frame' }), { w: 16, h: 22, off: .5 })
      rest(k, S, BELT, around(S, BELT, -.34), () => { k.at(0, -2.8, .4, () => gear.mapCase(k, { m: 'frame' })); for (const x of [-7, 7]) k.at(x, -1.6, .8, () => k.box(1.8, 8, .8, { m: 'frame', b: 0 })) }, { w: 24, h: 28, off: .4 })
    },
    chest(k, S) {
      strap(k, S, [[.0, 1.12], [.8, .66], [1.5, .12], [1.92, -.3], [2.14, -.8], [2.29, -1.34], [2.2, -1.9], [1.5, -2.6], [.7, -PI - .15], [.0, -PI - .7]], 2.6, { m: 'frame', h: .5, d: .5, seg: 3 }); gear.binoculars(k, S, { y: 1.2 })
    },
  }),
}

// The Leutnant of an artillery regiment who directs the fire of his battery from the front line, France, June 1940: the soft old field cap without a cord, pushed back from the glasses, red piping on cap and shoulder boards, a red line in the silver bars of the dark green collar, long trousers in marching boots, a black belt with a claw buckle.
// He looks through the field glasses in his left hand and waits for the shells to fall, the flare pistol in his right hand is loaded and points up. The map board hangs on his right hip, the holster on his left.
const WATCH = { ...STAND, foot: [.7, .95, -.75], hip: [.54, 5.28], waist: 6.18, bow: .06, chest: .14 }
models['de-inf-officer-artillery'] = {
  family: 'de-officers', real: true,
  paint: { main: '#6d7663', panel: '#2f4336', trim: '#aeb2ac', frame: '#6a4329', metal: '#36373b', rubber: '#b3342c', glow: '#ffffff', accent: '#d8a581', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.2, 1.32, 1.5], rot: [-.86, -.04, 0], right: [-.35, -1, -.25], free: true }, bones: WATCH, look: -.06,
    left: { ...onHead({ ...WATCH, look: -.06 }, [0, 13.5, 8.5]), draw: k => cm(k, () => GLASSES.draw(k)), grip: { ...GLASSES.grip, at: GLASSES.grip.at.map(x => x * CM) }, swing: 0 },
    gun: flarePistol, hand: (k, q) => (q.trigger ? FINGER_OUT(k, q) : posedHand(k, q, GLASSES.fingers)), coat: officerTunic({ pipe: 'rubber', light: false, core: 'rubber' }), legs: inBoots({ fat: -.02 }),
    head(k) { tiredFace(k, { who: 'b', beard: .35, tired: .6 }); k.at(0, .05, .11, () => officerCap(k, { cord: false, up: 6.8, soft: 2, pipe: 'rubber', light: false, red: 'rubber' }), [-.14, 0, 0]) },
    belt(k, S) {
      gear.belt(k, S, { m: 'metal', w: 5, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k, { m: 'metal' }), { w: 16, h: 22, off: .5 })
      rest(k, S, BELT - .17, around(S, BELT, -.235), () => dispatchCase(k), { w: 20, h: 27, off: .3 })
    },
    chest(k, S) { buttonRibbon(k, S, { slots: ['metal', 'trim', 'rubber'] }); glassesCord(k, S, { ...onHead({ ...WATCH, look: -.06 }, [0, 13.5, 8.5]), bones: WATCH, collar: { point: 1 } }) },
  }),
}

// The Leutnant of the air force who goes with the army as its liaison officer and calls the dive bombers, Poland, September 1939: all in blue-grey, the peaked cap with a black band, silver cord and winged wreath, the tunic open over a pale blue shirt and a black tie, yellow tabs and yellow below the boards, breeches in tall black boots, a brown belt with a claw buckle.
// He looks up for his aircraft, the folded map in his left hand, the Luger low in his right. Field glasses hang on his breast.
models['de-inf-officer-luftwaffe'] = {
  family: 'de-officers', real: true,
  paint: { main: '#5f6b7c', panel: '#d8a12c', trim: '#aeb2b4', frame: '#5e3a26', metal: '#303238', rubber: '#aebccb', glow: '#ffffff', accent: '#dba884', ink: '#15120f', glass: '#b3342c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.6, -.5, 1.25], rot: [.2, -.2, 0], right: [-.35, -.5, -1], free: true }, bones: { ...STAND, foot: [.7, .5, -.72], hip: [.52, 5.3], bow: -.02, chest: .06 }, look: .16,
    left: { at: [0.569, 0.303, 1.848], rot: [-1.415, 0.143, 1.044], draw: k => cm(k, () => foldedMap(k)), grip: { ...foldedMap.grip, at: foldedMap.grip.at.map(x => x * CM), pole: [.5, -1, -.5] }, swing: .1 },
    gun: luger08, hand: (k, q) => (q.trigger ? FINGER_OUT(k, q) : hand(k, { ...q, way: 'open' })), coat: airTunic(), legs: breeches({ m: 'main', wide: .17 }),
    head(k) { k.at(0, 0, 0, () => { tiredFace(k, { who: 'c', beard: 0, tired: .4 }); officerCap(k, { band: 'metal', air: true, up: 8, soft: 1.2, red: 'glass' }) }, [-.3, 0, 0]) },
    belt(k, S) { gear.belt(k, S, { m: 'frame', w: 5, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k, { m: 'frame' }), { w: 16, h: 22, off: .5 }) },
    chest(k, S) { fieldGlasses(k, S, { m: 'metal', web: 'frame', y: 1.02, d: 1.1, neck: 1 }) },
  }),
}

// The Leutnant who leads the counter-attack of his grenadier company, Eifel, December 1944: a long grey-green leather greatcoat, bought for his own money, over the field tunic, its collar with the dark green one and the silver bars in the neck, silver boards on white, the black belt with a claw buckle around the coat, grey gloves, the peaked cap with its silver cord, crushed soft, tall black boots.
// He strides ahead, the P38 in his outstretched right hand, a stick grenade in his left. Field glasses hang on his breast, the holster on his left hip.
models['de-inf-officer-assault'] = {
  family: 'de-officers', real: true,
  paint: { main: '#4c544c', panel: '#2e4034', trim: '#aeb2ac', frame: '#6b4a30', metal: '#2f3034', rubber: '#6f7568', glow: '#ffffff', accent: '#d6a27e', ink: '#15120f', glass: '#b3342c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.12, 1.35, 2.95], rot: [-.06, .05, 0], right: [-.9, -.8, -.2], free: true }, bones: { ...STAND, foot: [.68, .85, -.8], hip: [.5, 5.26], waist: 6.16, bow: .08, chest: .2 }, look: .1,
    left: { at: [2.05, -.8, .36], rot: [.95, .16, -.1], draw: k => cm(k, () => grenades.stick(k)), grip: { at: [0, -12 * CM, 0], bar: [0, 1, 0], thick: 1.6, back: [1, 0, -.1], pole: [.7, -.2, -1] }, swing: .25 },
    glove: 'rubber', gun: walther38, hand: FINGER_OUT, coat: leatherCoat({ light: true, left: false }), legs: breeches({ m: 'rubber', wide: .04 }),
    head(k) { tiredFace(k, { who: 'd', beard: .6, tired: 1 }); officerCap(k, { m: 'rubber', up: 7.4, soft: 2.2, tilt: -.05, red: 'glass' }) },
    belt(k, S) { gear.belt(k, S, { m: 'metal', w: 4.8, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .17), () => k.at(0, 0, 0, () => pistolHolster(k, { m: 'metal' }), [-.2, 0, 0]), { w: 16, h: 22, off: 1.4 }) },
    chest(k, S) { fieldGlasses(k, S, { m: 'metal', web: 'frame', y: 1.02, d: 1.5, neck: 1 }) },
  }),
}

// ================================================================ the officer of the supply troops
/**
 * The side cap of an army officer, 1938: a boat of cloth whose ridge is highest before the middle and falls to the back; the sides that are turned up around it nearly reach the ridge, in front they dip in a deep bow. Silver cord along both edges of the ridge and along that bow. In the bow the small plain bird, below it the cockade.
 * m: cloth, silver, dark: the cloth below the bird, red: the middle of the cockade, side: how far it sits to his right. Draw it after the face.
 */
export const officerSideCap = (k, { m = 'main', silver = 'trim', dark = 'panel', red = 'frame', side = .11, id = 72 } = {}) => cm(k, () => {
  const crest = c => { const L = [[-1, 5.6], [-.86, 7.9], [-.55, 9.6], [-.1, 10.7], [.35, 11.2], [.72, 11.0], [.92, 10.2], [1, 9.2]]; let i = 0; while (i < L.length - 2 && c > L[i + 1][0]) i++; const [a, b] = [L[i], L[i + 1]], t = clamp((c - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], t) }
  const C = Math.cos(side), D = Math.sin(side), far = headRay(k, 14), P = (y0, q, d) => {
    const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), g = Math.min(1, y0 / crest(c)), x = s * (lerp(8.9, 1.2, g ** 2.05) + d * (1 - .5 * g)), y = y0 - .9 * (1 - c) * (1 - g), z = c * (lerp(10.5, 9.9, g) + d), Q = [x * C - y * D + .5, 17.3 + x * D + y * C, -2 + z]
    const r = Math.hypot(Q[0], Q[2] + 2.2), v = [Q[0] / r, 0, (Q[2] + 2.2) / r], l = Math.max(r, Q[1] < 25.4 ? far([0, Q[1], -2.2], v) + .5 + d : 0); return [v[0] * l, Q[1], -2.2 + v[2] * l]
  }
  const e = q => Math.min(q, 1 - q), T = q => crest(Math.cos(q * 2 * PI)), B = .17, top = q => { const t = clamp(e(q) / B, 0, 1), h = T(q) - lerp(1.5, .9, clamp((e(q) - .3) * 5, 0, 1)); return lerp(4.7, h, t ** 2.1) }, F = (p, q, d = 0) => P(p * top(q), q, .5 + .12 * Math.sin(p * PI) + d)
  // rows along the front stand closer, so that the bow is round
  const Q = Array.from({ length: 45 }, (_, i) => { const t = i / 44; return t + .075 * Math.sin(t * 2 * PI) * -1 })
  surf(k, (p, q) => P(p * T(q), q, 0), { m, ps: [0, .3, .45, .6, .74, .86, .94, 1], qs: Q, id, turn: true }); surf(k, (p, q) => F(p, q), { m, ps: 4, qs: Q, id: id + 1, turn: true })
  surf(k, (p, q) => { const a = F(1, q), b = P(top(q), q, 0); return a.map((x, i) => lerp(x, b[i], p)) }, { m, ps: 1, qs: Q, id: id + 1, turn: true }); surf(k, (p, q) => { const a = F(0, q); return [a[0] * (1 - .12 * p), a[1] + .4 * p, -2.2 + (a[2] + 2.2) * (1 - .12 * p)] }, { m: 'ink', ps: 1, qs: 30 })
  // between the two edges of the ridge the cloth sinks in
  const fold = (p, q) => { const a = P(T(q / 2), q / 2, 0), b = P(T(q / 2), 1 - q / 2, 0); return a.map((x, i) => lerp(x, b[i], p) - (i === 1 ? 1.5 * Math.sin(p * PI) : 0)) }; surf(k, fold, { m, ps: 4, qs: 20, id, turn: true }); surf(k, fold, { m, ps: 4, qs: 20, id })
  pale(k, () => { k.piece = id - 1; k.one(() => { k.tube(Array.from({ length: 49 }, (_, i) => { const q = Q[Math.round(i / 48 * 44)] * .998 + .001; return P(T(q), q, .1) }), .27, { m: silver, n: 4, step: 1 }); k.tube(Array.from({ length: 25 }, (_, i) => F(1, lerp(-B, B, i / 24) + (i < 12 ? 1 : 0), .12)), .3, { m: silver, n: 4, step: 1 }) }) })
  k.one(() => k.tube([.52, .7, .97].map(q => P(T(0) * q, 0, .02)), .05, { m: 'ink', n: 3, step: 1 }))
  // the bird on its dark cloth, the cockade on the turned-up front
  const bird = [[-3.9, 1.2], [-3.4, .2], [-1.2, -.4], [-.6, -.3], [-.7, -1.3], [0, -1.7], [.7, -1.3], [.6, -.3], [1.2, -.4], [3.4, .2], [3.9, 1.2], [1, .8], [.5, 1.5], [-.3, 1.6], [-.9, .8]], turn = x => (x / 62 + 1) % 1, on = sewnOn(k, (x, y) => P(y, turn(x), .06), { id }), low = sewnOn(k, (x, y) => F(y / top(turn(x)), turn(x), .06), { id: id + 1 }), disc = r => Array.from({ length: 14 }, (_, i) => [Math.sin(i / 7 * PI) * r, 2.35 + Math.cos(i / 7 * PI) * r])
  on([[-4.3, 1.6], [-3.7, -.2], [-1.3, -.9], [0, -2.2], [1.3, -.9], [3.7, -.2], [4.3, 1.6], [.9, 1.9], [-.9, 1.9]].map(([x, y]) => [x, y + 7.3]), dark, .08); on(bird.map(([x, y]) => [x * .95, y * .95 + 7.3]), silver, .18, true)
  low(disc(1.5), 'ink', .1); low(disc(1.02), silver, .18, true); low(disc(.56), red, .26)
})
/** Spectacles with round lenses in a thin wire frame, in the frame of head(k), after face(k): two rings before the eyes, the bridge on the nose, the arms to the ears. */
export const spectacles = (k, { m = 'metal', r = 2.05, w = .15 } = {}) => cm(k, () => {
  const H = k.skin?.H, front = (x, y) => H?.front(x, y)?.[2] ?? 8, y = 13.25, X = 3.3, Z = Math.max(front(0, 13.6) + .1, front(X, 11.6) + .25, front(X, 15) + .2), turn = .16, at = a => { const x = Math.cos(a) * r; return [X + x * Math.cos(turn), y + Math.sin(a) * r, Z - .1 - x * Math.sin(turn)] }, side = Math.max(...(H?.V ?? []).filter(v => v[1] > 12 && v[1] < 14.6 && v[2] > 1.5 && v[2] < 5).map(v => Math.abs(v[0])), 7.6) + .15
  // the arms lie on the temple, go over the root of the ear and bend down behind it
  const skin = (Y, z) => Math.max(...(H?.V ?? []).filter(v => Math.abs(v[1] - Y) < 1.2 && Math.abs(v[2] - z) < .9).map(v => Math.abs(v[0])), 7.3) + .2
  k.one(() => k.mirror(() => { k.tube([...Array.from({ length: 18 }, (_, i) => at(i / 18 * 2 * PI)), at(0)], w, { m, n: 4, step: 1 }); k.tube([at(.35), [side - .5, y + .6, Z - 2.4], [side, y + .7, 2.6], [skin(14.2, .2), y + 1, .2], [Math.min(8.6, skin(14.8, -1.6)), y + 1.55, -1.6], [8, y + 1.1, -3.4], [7.7, y - .5, -4.5]], w, { m, n: 4, step: 2 }) }))
  k.one(() => k.tube([at(2.75), [.8, y + 1.1, Z + .25], [0, y + 1.3, Z + .35], [-.8, y + 1.1, Z + .25], [-at(2.75)[0], ...at(2.75).slice(1)]], w, { m, n: 4, step: 2 }))
})
/** The joints of the open hand of hand(), from its root to the tip, in its own centimetres (the back of the hand at +X, the thumb at +Y, the fingers to +Z). */
const JOINTS = { index: [[3.8, 2.9, 1.9], [3, 4, 5], [1.6, 4.5, 7.4], [.4, 4.6, 9]], middle: [[4, .9, 2.2], [2.8, 1, 5.5], [.9, 1.4, 8.2], [-.5, 1.6, 10]], ring: [[3.5, -1.3, 2], [2.5, -1.5, 4.5], [.6, -1.4, 6.6], [-1.6, -1.4, 8.2]], little: [[2.7, -3.7, .8], [2.2, -4.2, 2.3], [.8, -4.7, 4.1], [-1.5, -4.6, 5.8]], thumb: [[2.5, 2.3, -5], [1.3, 4.2, -2.6], [.1, 6, -.3], [-.7, 7.8, 2]] }
/**
 * A hand whose every finger lies where it is told, for soldier({ hand: (k, q) => posedHand(k, q, fingers) }): for what no grip of hand() fits, a pencil, a board, a cup. fingers: { index, middle, ring, little, thumb }, each the places of its three joints beyond the root (the last one is its tip), in the centimetres of JOINTS; the lengths of the bones are kept, a finger that is left out stays stretched.
 */
export const posedHand = (k, q, fingers) => {
  const V = (...v) => new Vector3(...v), F = Object.entries(JOINTS).map(([name, J]) => {
    const P = J.map(p => V(...p)), T = [P[0].clone()]; (fingers[name] ?? J.slice(1)).forEach((p, i) => T.push(V(...p).sub(T[i]).setLength(P[i].distanceTo(P[i + 1])).add(T[i])))
    const way = [0, 1, 2].map(i => P[i + 1].clone().sub(P[i])), turn = way.map((d, i) => new Quaternion().setFromUnitVectors(d.clone().normalize(), T[i + 1].clone().sub(T[i]).normalize())); return { P, T, way, turn, moves: !!fingers[name] }
  }), soft = t => t * t * (3 - 2 * t), v = V(), still = new Quaternion()
  const near = p => { let best = null; for (const f of F) for (let i = 0; i < 3; i++) { const t = clamp(v.copy(p).sub(f.P[i]).dot(f.way[i]) / f.way[i].lengthSq(), i ? 0 : -.3, 1), d = v.copy(f.P[i]).addScaledVector(f.way[i], t).distanceTo(p); if (!best || d < best.d - 1e-9) best = { f, i, t, d } } return best }
  const go = p => {
    const a = V(...p).divideScalar(CM), { f, i, t, d } = near(a); if (!f.moves) return p
    // the ball of the thumb moves with it, the palm beside it stays
    const w = f === F[4] && !i ? 1 - soft(clamp((d - 1.7) / 1.5, 0, 1)) : 1; if (!w) return p
    // close to a joint the skin turns half with the one bone and half with the other
    const before = i ? f.turn[i - 1] : still, after = f.turn[i + 1] ?? f.turn[i], R = new Quaternion().copy(f.turn[i]); if (t < .35) R.slerp(before, .5 * (1 - soft(Math.max(0, t + (i ? 0 : .3)) / (i ? .35 : .65))) * (i ? 1 : 2)); else if (t > .65) R.slerp(after, .5 * soft((t - .65) / .35))
    return a.sub(v.copy(f.P[i]).addScaledVector(f.way[i], t)).applyQuaternion(R).add(v.copy(f.T[i]).add(f.T[i + 1].clone().sub(f.T[i]).multiplyScalar(t))).multiplyScalar(CM).toArray().map((x, j) => lerp(p[j], x, w))
  }
  flex(k, go, () => hand(k, { ...q, trigger: false, way: 'open', bar: 2 }))
}
/** Fingers for posedHand(): a pencil between thumb and first finger, the middle finger below it. The pencil goes from PENCIL.tip along PENCIL.way. */
const HOLD_PENCIL = { thumb: [[1.55, 3.9, -2.3], [0, 4.6, .35], [-1.7, 4.35, 2.85]], index: [[2.2, 3.6, 4.85], [-.6, 3.7, 5.35], [-2.53, 3.75, 4.85]], middle: [[2.5, 1.5, 5.3], [-.7, 2.1, 4.9], [-2.6, 2.6, 3.7]], ring: [[2.2, -.9, 4.3], [-.5, -.4, 3.9], [-1.9, -.1, 1.7]], little: [[1.9, -3.7, 2.3], [-.1, -3.5, 2.7], [-.6, -3, .1]] }, PENCIL = { tip: [-4.1, 3.3, 5.6], way: [.794, .198, -.575] }
/** Fingers for posedHand(): they close around a round thing of radius r, whose middle line runs along the bar of the grip, [x, z] beside it; the thumb comes round from the other side. y: how high the four fingers and the thumb lie on it. */
export const roundFingers = (r, { at: [cx, cz] = [-.5, 1.5], y = { index: 2.6, middle: .8, ring: -1, little: -2.8, thumb: 3.9 }, thick = { thumb: 1, little: .7 } } = {}) => Object.fromEntries(Object.entries(JOINTS).map(([name, J]) => {
  const q = name === 'thumb' ? -1 : 1, R = r + (thick[name] ?? .8), P = [J[0]], far = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])); let a = Math.atan2(J[0][2] - cz, J[0][0] - cx)
  for (let i = 0; i < 3; i++) { const l = far(J[i], J[i + 1]), h = lerp(J[0][1], y[name], [.6, .9, 1][i]), to = t => [cx + R * Math.cos(t), h, cz + R * Math.sin(t)]; let t = a; while (far(to(t), P[i]) > l && Math.abs(t - a) < 3) t += q * .02; while (far(to(t), P[i]) < l && Math.abs(t - a) < 3) t += q * .02; P.push(to(t)); a = t }
  return [name, P.slice(1)]
}))
/** Fingers for posedHand(): a flat thing, .7 thick, lies on the stretched fingers and the palm, the thumb comes round its edge and holds it from above. */
const HOLD_BOARD = { index: [[2.5, 3.7, 5], [1.75, 4, 7.7], [1.4, 4.1, 9.6]], middle: [[2.6, 1, 5.5], [1.8, 1.2, 8.6], [1.4, 1.3, 11]], ring: [[2.5, -1.5, 4.6], [1.8, -1.6, 7.2], [1.4, -1.6, 9.8]], little: [[2.3, -4.1, 2.4], [1.7, -4.6, 4.6], [1.4, -4.9, 7.4]], thumb: [[1.5, 4.6, -3], [-.6, 5.6, -.9], [-.85, 5, 2]] }
/**
 * The writing board of a clerk and the hands that write on it, for both hands: a thin wooden board, 23 by 32 cm, a sheet with a list and a steel clip at its head, the copying pencil in the right hand. In centimetres around the middle of the board: its face along Z, its head along Y, his right hand on the side of +X. Give it as gun with the pose WRITING.
 */
export const writingBoard = (() => {
  // the point of the pencil on the sheet, the way of the fingers, the back of the hand
  const tip = [1.5, -.5, .16], F = unit([-.731, .613, -.3]), N = unit([.158, .579, .8]), U = times(N, F), [a, b, c] = PENCIL.tip, G = tip.map((x, i) => x - N[i] * a - U[i] * b - F[i] * c), own = (x, y, z) => G.map((g, i) => g + N[i] * x + U[i] * y + F[i] * z)
  return { len: 32, muzzle: 0, tip, grip: { at: G, bar: U, back: N, thick: 1, fixed: true }, grip2: { at: [-7.2, -8, 0], bar: [-.8, .6, 0], back: [0, 0, -1], thick: 2, fixed: true }, draw(k, { wood = 'frame', paper = 'trim', line = 'metal', steel = 'metal', pencil = 'glass' } = {}) {
    k.at(0, 0, -.35, () => k.box(23, 32, .7, { m: wood, b: .15 })); const rows = Array.from({ length: 11 }, (_, i) => 9.6 - i * 2.05)
    k.at(0, -.9, .05, () => printed(k, 20.6, 29, [[line, .5, [[-8.6, 12.2], [1.5, 12.2]]], ...rows.flatMap((y, i) => [[line, .16, [[-9, y - .7], [9, y - .7]]], ...(i < 7 ? [[line, .42, [[-8.4, y], [-8.4 + 5 + (i * 37 % 5), y]]], [line, .42, [[5.2, y], [6.6 + (i * 23 % 3) * .7, y]]]] : [])]), [line, .16, [[3.8, 10.6], [3.8, -11.6]]]], { m: paper }))
    pale(k, () => { k.at(0, 14.4, .35, () => k.box(9, 2.6, .9, { m: steel, b: .2 })); k.at(0, 15.6, .8, () => k.lathe([[.55, -4.2], [.55, 4.2]], { axis: 'x', n: 8, m: steel })) })
    // the pencil: from its point between thumb and first finger over the hand
    const A = tip, Z = own(...PENCIL.tip.map((x, i) => x + PENCIL.way[i] * 15)), at = t => A.map((x, i) => lerp(x, Z[i], t)); k.tube([at(.09), at(1)], .38, { m: pencil, n: 6, step: 1 }); k.tube([at(0), at(.09)], .17, { m: wood, n: 5, step: 1 })
  } }
})()
/** How a man stands who reads and writes on a board before his breast: pose, and hand for the way his hands lie. mid: where the middle of the board is, lean: how steep it stands. */
export const WRITING = ({ mid = [.16, .98, 1.78], lean = .88, right = [-.8, -.75, -.25], left = [.7, -1, -.2] } = {}) => {
  const rot = [-lean, PI, 0], g = new Vector3(...writingBoard.grip.at.map(x => x * CM)).applyEuler(new Euler(...rot, 'YXZ'))
  return { pose: { place: mid.map((x, i) => x + g.toArray()[i]), rot, right, left }, hand: (k, q) => posedHand(k, q, q.trigger ? HOLD_PENCIL : HOLD_BOARD) }
}
/** The long straight trousers of the walking-out dress, over black laced shoes: their hem breaks on the shoe. m: cloth, shoe: leather, hem: how wide they end, b: how long the shin is (that of MAN). */
export const straightTrousers = ({ m = 'rubber', shoe = 'metal', fat = 0, hem = .07, b: L = MAN.b } = {}) => {
  const T = trousers({ m, fat, wear: Object.assign(() => {}, { boots: { m: shoe, shaft: 4, cap: true, laces: true } }) }), e = L + .12, f = fat
  // around the knee thigh and shin take the light as one round thing
  const knee = (k, y, fn) => { let S; flex(k, Object.assign(p => p, { turn([a, b, c], n) { const h = b - y, t = clamp((.5 - Math.abs(h)) / .36, 0, 1), w = t * t * (3 - 2 * t) * .92; if (!w) return n; const l = Math.hypot(a, h, c) || 1, q = Math.hypot(...n) || 1; return unit([a, h, c].map((v, i) => lerp(n[i] / q, v / l, w))) } }), () => { S = fn() }); return S }
  return {
    ...T,
    seat(k) { const S = T.seat(k); k.mirror(() => pen(k, S, [[-.14, .5], [-.5, .9], [-.62, 1.3]], .018, { even: true })); return S },
    thigh(k, a, s) { const S = T.thigh(k, a, s); pen(k, S, [[.1, PI / 2], [-1.0, PI / 2], [-a, PI / 2]], .014, { even: true }); return S },
    shin(k, b, s) {
      const S = knee(k, 0, () => cloth(k, [[-.26, .03, .35 + f, .37 + f, .33 + f, 2], [0, .045, .41 + f, .43 + f, .415 + f, 2], [.5, .02, .4 + f, .42 + f, .42 + f, 2], [1.2, .01, .38 + f, .4 + f, .42 + f, 2], [L - .55, .01, .36 + f + hem * .3, .39 + f + hem * .2, .41 + f + hem * .2, 2], [L - .2, .03, .35 + f + hem * .5, .4 + f + hem * .5, .42 + f + hem * .4, 2], [e, .05, .345 + f + hem * .7, .42 + f + hem * .8, .42 + f + hem * .6, 2], [e + .005, .05, .27, .3, .34, 2]], { m, n: 18, seg: 2, open: true, id: 63, folds: [[-.1, PI, 1.3, .12, .045, .11, .6], [-.9, 1.2, 1.1, .26, .02, .14, .4], [-1.35, -1.1, 1.1, -.24, .02, .13, .4], [-L + .5, .3, 1.4, .14, .05, .1, .6], [-L + .28, -.5, 1.2, -.12, .05, .09, .5], [-L + .34, PI, 1.1, .1, .02, .1, .5]] }))
      pen(k, S, [[-.1, PI / 2], [-1.2, PI / 2], [-e + .02, PI / 2]], .014, { even: true }); k.one(() => k.tube([[-.19, -e + .06, .05], [0, -e + .05, .05], [.19, -e + .06, .05]], .16, { m: 'ink', n: 6, step: 1 })); return S
    },
  }
}

// The Oberleutnant who leads a supply column, a depot south of Rome, October 1943: he reads the list of what has come in and ticks it off, the board in his left hand, the copying pencil in the right. Side cap with silver cord, a tailored grey tunic with dark green collar, light blue below the silver boards and in the bars of the collar, long straight trousers over black shoes, spectacles; on the brown belt a small pistol in its holster left, the dispatch case behind on the right.
const CLERK = WRITING()
models['de-inf-officer-supply'] = {
  family: 'de-officers', real: true,
  paint: { main: '#74776b', panel: '#32463a', trim: '#b3b6b0', frame: '#6e432b', metal: '#35363a', rubber: '#b8923c', glow: '#ffffff', accent: '#dcae8c', ink: '#15120f', glass: '#6f9ecb' },
  build: (rig, u) => soldier(rig, u, {
    ...CLERK, bones: { ...STAND, foot: [.62, .55, -.35], hip: [.52, 5.38], waist: 6.28, bow: .02, chest: .04 }, look: -.02,
    gun: writingBoard, coat: officerTunic({ pipe: 'glass', light: false, core: 'glass', boards: { pips: 1, star: 'rubber' } }), legs: straightTrousers({ m: 'main' }),
    head(k) { k.at(0, 0, 0, () => { tiredFace(k, { who: 'd', beard: 0, tired: .8 }); spectacles(k); officerSideCap(k) }, [.26, 0, 0]) },
    belt(k, S) { gear.belt(k, S, { m: 'frame', w: 4.6, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .19), () => k.at(0, 0, 0, () => pistolHolster(k, { m: 'frame' }), [0, 0, 0], .8), { w: 12, h: 16, off: .4 }); rest(k, S, BELT - .17, around(S, BELT, -.3), () => dispatchCase(k, { ends: ['glass', 'trim'] }), { w: 20, h: 27, off: .3 }) },
  }),
}
