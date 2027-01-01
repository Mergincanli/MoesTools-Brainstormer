// German officers. Also the officer's cap, breeches, tunic and coats, the flare pistol, field glasses at the eyes and the map board, for whoever has them.
import { Euler, Quaternion, Vector3 } from 'three'
import { cover } from '../../beasts.js'
import { cross as times, dot, fin, lerp, sub, unit } from '../../forms.js'
import { MAN, STAND, hand, surf, cloth, trunk, skirt, round, soldier, coats, trousers, wraps, grenades, guns, gear, strap, pen, button, collar, collarTab, shoulderBoard, around, cm, BELT, CM } from './people.js'
import { badge as sewn, bodice, fallCollar, layCollar, pale, pistolHolster, rest, shoulderStraps, sleeve, steelButton, tiredFace, tunic, tunicPocket, turnBack } from './de-dress.js'
import { buttonRibbon, free } from './de-dress-special.js'
import { fieldGlasses, shirtTie } from './uk-dress.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** The bird of the air force, seen from in front, 10 wide: it flies with both wings raised and looks to its left. */
const FLYING = [[-5.2, 2.4], [-3.4, .9], [-2.0, -.1], [-.9, -.7], [-1.1, -1.6], [-.2, -1.7], [.6, -.9], [1.3, -.7], [2.1, -.9], [2.0, -.5], [1.5, -.1], [2.7, .5], [3.9, 1.3], [4.7, 2.2], [2.6, 1.9], [1.2, 1.1], [.3, .9], [-.2, 1.3], [-1.4, 1.0], [-3.2, 2.0]]

/**
 * The peaked cap of an army officer: a dark green band between two lines of piping, a third around the crown, which rises high in front and hangs a little at the sides, a silver cord over the steep black peak, in front a silver wreath with its cockade, above it the small plain bird.
 * cord: false leaves out the cord and its buttons: the soft field cap of the older kind, that had none.
 * air: the badges of the air force: a wing on each side of the wreath, above it the bird in flight.
 * up: how high its front stands, soft: how much the sides hang down, tilt: pulled over to one side, bird: false leaves it out. m, band, silver, pipe, visor, red (the middle of the cockade): their slots. light: the piping in the lighter tone of its slot.
 */
export const officerCap = (k, { m = 'main', band = 'panel', silver = 'trim', pipe = silver, light = true, visor = 'metal', red = 'frame', up = 8.6, soft = 1, tilt = 0, bird = true, cord = true, air = false } = {}) => k.at(0, 0, 0, () => cm(k, () => {
  const oak = [...Array.from({ length: 13 }, (_, i) => { const a = lerp(-PI / 2, 1.42, i / 12), r = i % 3 === 1 ? 1.12 : i % 3 === 2 ? 1.02 : .9; return [Math.cos(a) * 2.75 * r, -Math.sin(a) * 2.02 * r] }), ...[1.36, .8, .2, -.4, -1, -PI / 2].map(a => [Math.cos(a) * 1.5, -Math.sin(a) * 1.3])]
  const B = round(10.5, 9.7, 12.5), R = round(12.9, 13.0 + soft * .7, 13.4), h = round(up, up * .78 - soft * 1.3, 5.6 - soft * 1.2, 4.2 - soft * .6), low = round(18.1, 17, 15.3), Z = -.8, TOP = 21.9, put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], turn = q => q * 2 * PI
  surf(k, (p, q) => put(turn(q), B(turn(q)) + .2 * p, low(turn(q)) + (TOP - low(turn(q))) * p), { m: band, ps: 1, qs: 26, turn: true }); surf(k, (p, q) => put(turn(q), B(turn(q)) * (1 - .3 * p), low(turn(q)) + 2 * p), { m: 'ink', ps: 1, qs: 22 })
  // the crown: its wall bulges, its top is a cushion that sinks behind the high front
  const wall = (a, t) => put(a, B(a) + (R(a) - B(a)) * t ** .85 + 1.0 * Math.sin(t * PI) ** .8, TOP + h(a) * t)
  surf(k, (p, q) => wall(turn(q), p), { m, ps: [0, .12, .3, .55, .8, 1], qs: 26, turn: true, id: 73 })
  surf(k, (p, q) => { const a = turn(q), r = R(a) * (1 - p), y = TOP + 5.2 - soft * .5 + Math.cos(a) * r * .19, w = Math.min(1, p * 2.4); return put(a, r, (TOP + h(a)) * (1 - w) + y * w + 1.1 * Math.sin(Math.min(1, p * 2) * PI) * (1 - p)) }, { m, ps: [0, .08, .2, .38, .6, 1], qs: 26, turn: true, id: 73 })
  // the peak: steep, rounded
  const pk = d => (p, q) => { const g = (q * 2 - 1) * 1.02, w = Math.cos((q * 2 - 1) * PI / 2) ** .55, e = put(g, B(g) + .2, 18.9); return [e[0] * (1 + .03 * p), e[1] - (3.3 * p + .5 * p * p) * w - d, e[2] + (4.9 * p - .5 * p * p) * w] }
  surf(k, pk(0), { m: visor, ps: 4, qs: 12 }); surf(k, pk(.5), { m: 'ink', ps: 1, qs: 12, turn: true }); surf(k, (p, q) => pk(.5 * p)(1, q), { m: visor, ps: 1, qs: 12 })
  const ring = (y, add, r, slot, from = -PI, to = PI, n = 18) => k.tube(Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return put(a, typeof add === 'function' ? add(a) : B(a) + add, typeof y === 'function' ? y(a) : y) }), r, { m: slot, n: 4, step: 1 })
  const white = fn => (light ? pale(k, fn) : fn()); white(() => { ring(TOP, .35, .34, pipe); ring(a => TOP + h(a), a => R(a) + .1, .34, pipe); ring(a => Math.max(low(a), 17.2) + .5, .3, .3, pipe, 1.3, 2 * PI - 1.3, 12) })
  // the cord: two strands from button to button that lie on the root of the peak, a knot at each end
  if (cord) for (const d of [0, .85]) ring(18.2 + d, .85, .47, silver, -1.36, 1.36, 11)
  if (cord) k.mirror(() => { k.at(9.6, 18.5, 1.0, () => k.lathe([[1, 0], [.8, .7], [0, .8]], { axis: 'x', n: 8, m: silver })); const p = put(1.12, B(1.12) + .9, 18.65); k.at(...p, () => k.box(1.2, 2.3, 1.5, { m: silver, b: .4 }), [0, 1.1, 0]) })
  // the wreath of oak leaves above the cord, its two branches nearly meet, in it the cockade: a dark ribbed ring, a silver disc, a red middle
  k.at(0, 20.75, 9.95, () => { k.mirror(() => k.at(0, 0, 0, () => k.plate(oak, .55, { m: silver, b: .12 }), [PI / 2, 0, 0])); k.lathe([[1.3, 0], [1.25, .6], [.95, .75]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[.98, .5], [.95, .95], [.55, 1.0]], { axis: 'z', n: 12, m: silver }); k.lathe([[.56, .9], [.5, 1.15], [0, 1.2]], { axis: 'z', n: 9, m: red }) }, [-.04, 0, 0])
  // four long feathers on each side, the upper ones reach furthest
  if (air) pale(k, () => k.mirror(() => surf(k, (p, q) => { const i = Math.min(3, Math.floor(p * 4)), a = lerp(.2, [.7, .64, .54, .41][i], q); return put(a, B(a) + .45, 21.7 - p * 2.2 * (1 - .3 * q) + q * .35) }, { m: silver, ps: [0, .24, .26, .49, .51, .74, .76, 1], qs: 4, id: 77 })))
  if (bird) { const a = wall(0, .5), b = wall(0, .62), t = Math.atan2(b[2] - a[2], b[1] - a[1]); k.at(0, a[1], a[2] + .1, () => k.at(0, 0, 0, () => k.plate(air ? FLYING.map(([x, y]) => [x * .78, -y * .78]) : [[-3.4, -1.1], [-3.0, -.2], [-1.1, .4], [-.6, .3], [-.7, 1.4], [0, 1.9], [.7, 1.4], [.6, .3], [1.1, .4], [3.0, -.2], [3.4, -1.1], [.8, -.7], [.4, -1.5], [-.3, -1.6], [-.8, -.7]], .5, { m: silver, b: .1 }), [PI / 2, 0, 0]), [t, 0, 0]) }
}), [0, 0, tilt])

/**
 * The leather greatcoat many officers bought for themselves, buttoned and with a belt around it: two rows of buttons, the left half over the right one, broad lapels, a wide collar over that of the tunic, deep cuffs, slanting pockets, the boards of the tunic's rank on its shoulders. It reaches to the middle of the shin; its two halves swing with the legs.
 * m: leather, stud: buttons, under, dark, silver: the cloth, collar and braid of the tunic in its neck, pipe: the cloth below the boards (in its lighter tone if light), long: from the waist to the hem.
 */
export const leatherCoat = ({ m = 'main', stud = 'trim', under = 'rubber', dark = 'panel', silver = 'trim', pipe = silver, light = false, long = 4.1, fat = .09 } = {}) => {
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
      surf(k, (p, q) => { const a = lerp(.98, 1.2, p) + q * .16; return on(lerp(.07, .25, p), Q(a), .05 * Math.sin(Math.min(1, (1 - q) * 3) * PI / 2) + .012) }, { m, ps: 4, qs: [0, .5, 1], id: 60 })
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
        // stitched in silver: the open wreath below, the gulls above it, each one bent stroke
        const mid = (c + e) / 2; pale(k, () => {
          surf(k, (p, q) => { const w = lerp(-2.5, 2.5, q), r = lerp(.6, 1.2 - .1 * Math.cos(q * 10 * PI), p); return on(.62 + .15 * r * Math.cos(w), mid + .062 * r * Math.sin(w), .026) }, { m: silver, ps: 1, qs: 20, id: 91 })
          for (let i = 0; i < gulls; i++) surf(k, (p, q) => { const x = q * 2 - 1, h = [.03, -.04, .04, -.04, .03][Math.round(q * 4)] + .09 * x; return on(.33 - i * .14 + h + (p - .5) * .075 * (1.2 - .7 * Math.abs(x)), mid + x * .072, .026) }, { m: silver, ps: 1, qs: 4, id: 91 })
        })
      } })
      // the left front lies over the right one
      pen(k, S, [[1.46, -.085], [1.0, -.085], [.5, -.085], [0, -.085]], .02, { even: true, d: .03 }); for (const y of [1.36, .88, .4]) steelButton(k, S, y, 0, { m: silver, r: 1.1 })
      for (const s of [1, -1]) tunicPocket(k, S, [1.44, .64], s > 0 ? [.24, .98] : [-.98, -.24], { m, cut: 'straight', pleat: true, deep: .035, stud: silver })
      shoulderStraps(k, S, { m: silver, edge: tab, stud: silver, officer: true, w: 4.2 }); sewn(k, S, 1.6, -.84, FLYING.map(([x, y]) => [x * .86, y * .86]).reverse(), silver, { light: true, d: .03 }); if (medal) buttonRibbon(k, S, { slots: medal, y: 1.28 })
      k.mirror(() => pen(k, S, [[1.55, 1.95], [1.1, 2.28], [.55, 2.5], [0, 2.54]], .016, { even: true, seg: 3 })); return S
    },
  }
}
/** A map sheet folded small, in centimetres around its middle, its face along Z. m: paper, line: roads, red: marks. */
export const foldedMap = (k, { m = 'rubber', line = 'frame', water = 'metal', w = 15, h = 21 } = {}) => {
  const a = w / 2, b = h / 2; pale(k, () => { for (const [z, x, y] of [[-.5, .5, -.4], [-.2, -.3, .3]]) k.at(x, y, z, () => k.box(w, h, .22, { m, b: 0 })) })
  k.at(0, 0, .02, () => printed(k, w, h, [[line, .3, [[-a, 5], [-3, 3.4], [0, 5.6], [3.4, 4.2], [a, 6.6]]], [line, .22, [[-4, -b], [-2.6, -4], [-3, 3.4], [-5, b]]], [water, .34, [[-a, -3.4], [-2, -1.4], [2, -4], [a, -2.2]]], [line, .2, [[3.4, 4.2], [2.6, -2], [4.4, -b]]], [m, .25, [[0, -b], [0, b]]], [m, .25, [[-a, 0], [a, 0]]]], { m }))
}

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
export const POINTING = { left: { at: [3.16, 2.28, 2.78], rot: [-.1, .72, -.1], draw: () => {}, grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [1, 0, 0], pole: [.9, -1, -.1] }, swing: .12 }, hand: (k, q) => (q.trigger ? hand(k, q) : pointingHand(k, q)) }

/** A place of his head as { at, rot } for what soldier() puts in his left hand: p in centimetres in the frame of head(k). bow, chest, look: his bones, nod: how far the head is bent down more than it is by itself. */
export const onHead = ({ bow = MAN.bow, chest = MAN.chest, look = .08 }, p, nod = 0) => {
  const Q = (...e) => new Quaternion().setFromEuler(new Euler(...e, 'YXZ')), body = Q(bow, -chest, 0), looks = Q(.06, look, 0), at = new Vector3(0, 2.346, -.02).applyQuaternion(body).add(new Vector3(0, 0, .22).applyQuaternion(looks)), all = Q(.06 - .12 + nod, look, 0)
  return { at: at.add(new Vector3(...p.map(x => x * CM)).applyQuaternion(all)).toArray(), rot: [.06 - .12 + nod, look, 0] }
}
/** Field glasses 6 by 30 as one looks through them, in centimetres: between the eyecups, Z the way he looks. m: black enamel, ring: the slot of the worn brass edges. The place of the left hand on them is GLASSES.grip. */
export const GLASSES = {
  grip: { at: [5.0, .2, 7.2], bar: [0, 0, -1], thick: 2.5, back: [1, .05, 0], pole: [.42, -1, -.12] },
  draw(k, { m = 'metal', cord = 'frame' } = {}) {
    // the strap runs from the tubes under his collar
    for (const s of [-1, 1]) k.tube([[s * 5.4, -1, 3.2], [s * 7, -5.5, 2.6], [s * 7.7, -10, .6], [s * 7.4, -14.6, -3], [s * 5.5, -16.4, -8]], .36, { m: cord, n: 5, step: 2 })
    k.mirror(() => {
      k.at(3.3, 0, 0, () => k.lathe([[1.5, .3], [1.95, 0], [1.95, 1.3], [1.45, 1.7], [1.45, 3.4]], { axis: 'z', n: 12, m })); k.at(3.3, 0, .25, () => k.lathe([[1.5, 0], [0, .1]].reverse(), { axis: 'z', n: 10, m: 'ink' }))
      // the case of the prisms, wider than the tubes, and the front tube that stands further out
      k.at(4.2, 0, 5.2, () => k.box(5.6, 4.5, 3.6, { m, b: .9 })); k.at(5.1, 0, 0, () => { k.lathe([[2.05, 6.6], [2.15, 7], [2.15, 10.6], [2.4, 10.8], [2.4, 11.8], [1.9, 11.9]], { axis: 'z', n: 14, m }); k.lathe([[1.9, 11.4], [0, 11.5]], { axis: 'z', n: 12, m: 'ink' }) })
    })
    // the hinge: two bridges and the wheel for the width between the eyes
    k.at(0, .2, 6.2, () => k.box(3.4, 1.3, 1.2, { m, b: .2 })); k.at(0, .2, 3.9, () => k.box(3.4, 1.3, 1.0, { m, b: .2 })); k.lathe([[.0, 2.9], [.95, 3], [.95, 7.2], [0, 7.3]], { axis: 'z', n: 10, m })
  },
}
/** The flare pistol of 1934, 26.65 mm: a short thick barrel that tips down, its rear half an angular block with a rib, a wide bow, a heavy curved grip with the ring of its cord. It is held as guns.pistol. */
export const flarePistol = { len: 25, grip: { at: [0, -6.4, -5.6], bar: [0, .94, .34], thick: 1.9 }, grip2: { at: [0, 0, 6], thick: 1.8 }, muzzle: 16.4, draw(k, { m = 'metal', wood = m } = {}) {
  const plate = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b })
  k.lathe([[0, 6], [1.72, 6], [1.72, 15.9], [1.62, 16.4], [1.36, 16.4], [1.36, 15]], { axis: 'z', n: 14, m }); k.lathe([[1.36, 15.4], [0, 15.5]], { axis: 'z', n: 12, m: 'ink' })
  // the angular rear half with its rib, the breech behind it, the frame below
  k.at(0, 0, 0, () => k.lathe([[0, -1.6], [2.3, -1.6], [2.3, 7.4], [1.9, 8.1], [0, 8.1]], { axis: 'z', n: 6, m })); k.at(0, 2.2, 3.2, () => k.box(1.1, .9, 9, { m, b: .15 })); k.at(0, 2.4, 14.6, () => k.box(.5, 1.2, 1.4, { m, b: .1 }))
  plate([[-1.4, 2.1], [-1.4, -2], [8, -2], [8.6, -3], [6.4, -3.9], [-2, -4], [-5.4, -3], [-6.4, .2], [-5, 1.9]], 2.7); plate([[-5, 1.4], [-3.8, 1.6], [-4.4, 3.4], [-6.4, 3.7], [-6.6, 2.8]], .9, m, .15)
  k.tube([[0, -3.6, -2], [0, -7.4, -1.2], [0, -8, 1.8], [0, -6.6, 4.4], [0, -3.7, 5]], .42, { m, n: 5, step: 2 }); k.tube([[0, -3.6, .6], [0, -5.2, .5], [0, -6.3, 1.4]], .42, { m, n: 5, step: 1 })
  plate([[-6.2, .4], [-2.4, -3.8], [-3, -6.4], [-4.8, -10], [-5.6, -13.2], [-11.2, -12.4], [-10, -8.4], [-8, -3.6]], 3.3, wood, .8); k.at(0, -13.9, -8.4, () => k.lathe([[1.1, -.25], [1.1, .25], [.6, .25], [.6, -.25]], { axis: 'x', n: 8, m }))
} }
/** A sheet of paper w by h with lines printed on it, in centimetres, its face along Z: lines: [slot, how wide, corners]. No line of the pen between print and paper. */
export const printed = (k, w, h, lines, { m = 'trim', id = 94 } = {}) => {
  pale(k, () => free(k, m, () => k.quad([-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], [0, 0, 1]), id))
  for (const [slot, r, P] of lines) free(k, slot, () => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * r / 2, (b[0] - a[0]) / l * r / 2]; k.quad([a[0] - n[0], a[1] - n[1], .06], [b[0] - n[0], b[1] - n[1], .06], [b[0] + n[0], b[1] + n[1], .06], [a[0] + n[0], a[1] + n[1], .06], [0, 0, 1]) } }, id)
}
/** The map board: a leather case turned back on itself, the map lies under its clear window, two pencils stand in their loops. In centimetres from its upper edge down. m: leather, map: paper, red: the slot of the line drawn on it, w, h: its size. */
export const mapBoard = (k, { m = 'frame', map = 'trim', red = 'rubber', w = 20, h = 25 } = {}) => {
  const a = w / 2, on = (P, z, t, slot, b = 0) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), t, { m: slot, b }), [PI / 2, 0, 0]), box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  on([[-a + 1, -h], [a - 1, -h], [a, -h + 1], [a, 0], [-a, 0], [-a, -h + 1]], 0, 1.8, m, .4); k.at(0, .3, 1.1, () => k.box(w + .6, 1.4, 2.6, { m, b: .4 })); 
  // on the map: roads, a river, the line of the guns and a target
  const W = w - 5.3, L = h - 4.2, x = W / 2, y = L / 2; k.at(-.95, -h / 2 - .3, 1.95, () => printed(k, W, L, [[m, .22, [[-x, 5], [-3, 2.6], [2, 3.8], [x, .4]]], ['metal', .3, [[-x, -7.4], [-4, -4.4], [0, -6.8], [4, -3.6], [x, -5]]], [m, .22, [[-4, -y], [-2, -7], [-.6, -1], [2.4, y]]], [red, .5, [[-6, .4], [-1, -.8], [5.4, 1.4]]], [red, .45, Array.from({ length: 11 }, (_, i) => [4 + 1.5 * Math.sin(i / 5 * PI), 6.4 + 1.5 * Math.cos(i / 5 * PI)])]], { m: map }))
  for (const [i, s] of [red, 'metal'].entries()) k.at(a - 2.5 + i * 1.25, -11, 2.2, () => { k.lathe([[0, -7.4], [.42, -5.8], [.42, 5], [0, 5.1]], { n: 6, m: s }) }); k.at(a - 1.9, -10, 2.3, () => k.box(3.2, 3, 1.1, { m, b: .2 }))
}
/** Long trousers in marching boots, as an order of October 1939 had it for officers at the front. m: cloth, boot: leather, y: how far below the knee the boots begin. */
export const inBoots = ({ m = 'main', boot = 'metal', y = .56 } = {}) => trousers({ m, fat: .03, to: y, puff: .1, wear: wraps.jackboots({ y, m: boot }), boots: { m: boot, cap: false, laces: false } })

// The Leutnant of a rifle platoon, Poland, September 1939, before the order that put officers at the front into the dress of their men: peaked cap with a silver cord, tailored tunic with a pointed dark green collar and turned-back cuffs, silver boards on white, brown belt with its strap across the breast, stone grey breeches, black boots to the knee. Field glasses, the holster on the left, a map case behind on the right. The pistol down at his side, the left arm shows his men the way.
models['de-inf-officer-leutnant'] = {
  family: 'de-officers', real: true,
  paint: { main: '#737a68', panel: '#334539', trim: '#aeb2ac', frame: '#6b3f28', metal: '#37383c', rubber: '#777a75', glow: '#ffffff', accent: '#dcab87', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.5, -1.3, .62], rot: [1.02, .04, 0], right: [-.35, -.2, -1], free: true }, ...POINTING, bones: { ...STAND, foot: [.66, .86, -.7], bow: .05, chest: .1 }, look: .22,
    gun: guns.pistol, gunOptions: { of: 'luger' }, coat: officerTunic({ pipe: 'glass', light: false, bends: [.2, .15] }), legs: breeches({ m: 'rubber', wide: .16 }),
    head(k) { tiredFace(k, { who: 'a', beard: 0, tired: .5 }); officerCap(k, { tilt: .05 }) },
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
    gun: flarePistol, coat: officerTunic({ pipe: 'rubber', light: false, core: 'rubber' }), legs: inBoots(),
    head(k) { tiredFace(k, { who: 'b', beard: .35, tired: .6 }); k.at(0, .05, .11, () => officerCap(k, { cord: false, up: 6.8, soft: 2, pipe: 'rubber', light: false, red: 'rubber' }), [-.14, 0, 0]) },
    belt(k, S) {
      gear.belt(k, S, { m: 'metal', w: 4.6, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k, { m: 'metal' }), { w: 16, h: 22, off: .5 })
      rest(k, S, BELT - .1, around(S, BELT, -.2), () => k.at(0, 0, .4, () => mapBoard(k), [.16, 0, 0]), { w: 24, h: 28, off: .6 })
    },
    chest(k, S) { buttonRibbon(k, S, { slots: ['metal', 'trim', 'rubber'] }) },
  }),
}

// The Leutnant of the air force who goes with the army as its liaison officer and calls the dive bombers, Poland, September 1939: all in blue-grey, the peaked cap with a black band, silver cord and winged wreath, the tunic open over a pale blue shirt and a black tie, yellow tabs and yellow below the boards, breeches in tall black boots, a brown belt with a claw buckle.
// He looks up for his aircraft, the folded map in his left hand, the Luger low in his right. Field glasses hang on his breast.
models['de-inf-officer-luftwaffe'] = {
  family: 'de-officers', real: true,
  paint: { main: '#5f6b7c', panel: '#d8a12c', trim: '#aeb2b4', frame: '#5e3a26', metal: '#303238', rubber: '#aebccb', glow: '#ffffff', accent: '#dba884', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.6, -.5, 1.25], rot: [.42, -.2, 0], right: [-.35, -.5, -1], free: true }, bones: { ...STAND, foot: [.7, .5, -.72], hip: [.52, 5.3], bow: -.02, chest: .06 }, look: .16,
    left: { at: [.9, .1, 1.7], rot: [-PI / 2 + .34, 0, -.25], draw: k => cm(k, () => foldedMap(k)), grip: { at: [6 * CM, 8 * CM, 0], bar: [1, -.3, 0], thick: .7, back: [0, 0, -1], pole: [.6, -.7, -1] }, swing: .2 },
    gun: guns.pistol, gunOptions: { of: 'luger' }, coat: airTunic(), legs: breeches({ m: 'main', wide: .17 }),
    head(k) { k.at(0, 0, 0, () => { tiredFace(k, { who: 'c', beard: 0, tired: .4 }); officerCap(k, { band: 'metal', air: true, up: 8.2, soft: 1.3 }) }, [-.3, 0, 0]) },
    belt(k, S) { gear.belt(k, S, { m: 'frame', w: 5, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k, { m: 'frame' }), { w: 16, h: 22, off: .5 }) },
    chest(k, S) { fieldGlasses(k, S, { m: 'metal', web: 'frame', y: 1.02, d: 1.1, neck: 1 }) },
  }),
}

// The Leutnant who leads the counter-attack of his grenadier company, Eifel, December 1944: a long grey-green leather greatcoat, bought for his own money, over the field tunic, its collar with the dark green one and the silver bars in the neck, silver boards on white, the black belt with a claw buckle around the coat, grey gloves, the peaked cap with its silver cord, crushed soft, tall black boots.
// He strides ahead, the P38 in his outstretched right hand, a stick grenade in his left. Field glasses hang on his breast, the holster on his left hip.
models['de-inf-officer-assault'] = {
  family: 'de-officers', real: true,
  paint: { main: '#4c544c', panel: '#2e4034', trim: '#aeb2ac', frame: '#6b4a30', metal: '#2f3034', rubber: '#6f7568', glow: '#ffffff', accent: '#d6a27e', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.12, 1.35, 2.95], rot: [-.06, .05, 0], right: [-.9, -.8, -.2], free: true }, bones: { ...STAND, foot: [.68, .85, -.8], hip: [.5, 5.26], waist: 6.16, bow: .08, chest: .2 }, look: .1,
    left: { at: [2.05, -.8, .36], rot: [.95, .16, -.1], draw: k => cm(k, () => grenades.stick(k)), grip: { at: [0, -12 * CM, 0], bar: [0, 1, 0], thick: 1.6, back: [1, 0, -.1], pole: [.7, -.2, -1] }, swing: .25 },
    glove: 'rubber', gauntlet: 2, gun: guns.pistol, gunOptions: { of: 'p38', wood: 'metal' }, coat: leatherCoat({ pipe: 'glass' }), legs: breeches({ m: 'rubber', wide: .04 }),
    head(k) { tiredFace(k, { who: 'd', beard: .6, tired: 1 }); officerCap(k, { m: 'rubber', up: 8, soft: 1.9, tilt: -.05 }) },
    belt(k, S) { gear.belt(k, S, { m: 'metal', w: 4.8, buckle: 'prong', metal: 'trim' }); rest(k, S, BELT, around(S, BELT, .17), () => pistolHolster(k, { m: 'metal' }), { w: 16, h: 22, off: 1.4 }) },
    chest(k, S) { fieldGlasses(k, S, { m: 'metal', web: 'frame', y: 1.02, d: 1.5, neck: 1 }) },
  }),
}
