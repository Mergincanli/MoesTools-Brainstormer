// German army officers. Also the officer's cap, breeches, tunic and open greatcoat, for whoever wears them.
import { cover } from '../../beasts.js'
import { STAND, hand, surf, cloth, trunk, skirt, round, soldier, coats, trousers, wraps, guns, gear, hang, strap, pen, button, collar, collarTab, shoulderBoard, around, cm, BELT } from './people.js'
import { pale, pistolHolster, tiredFace, tunic } from './de-dress.js'

export const models = {}
const PI = Math.PI

/**
 * The peaked cap of an army officer: a dark green band between two lines of piping, a third around the crown, which rises high in front and hangs a little at the sides, a silver cord over the steep black peak, in front a silver wreath with its cockade, above it the small plain bird.
 * up: how high its front stands, soft: how much the sides hang down, tilt: pulled over to one side, bird: false leaves it out. m, band, silver, pipe, visor: their slots. light: the piping in the lighter tone of its slot.
 */
export const officerCap = (k, { m = 'main', band = 'panel', silver = 'trim', pipe = silver, light = true, visor = 'metal', up = 8.6, soft = 1, tilt = 0, bird = true } = {}) => k.at(0, 0, 0, () => cm(k, () => {
  const B = round(10.5, 9.7, 12.5), R = round(12.9, 13.0 + soft * .7, 13.4), h = round(up, up * .78 - soft * 1.3, 5.6 - soft * 1.2, 4.2 - soft * .6), low = round(18.1, 17, 15.3), Z = -.8, TOP = 21.4, put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], turn = q => q * 2 * PI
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
  for (const d of [0, .9]) ring(18.7 + d, .85, .5, silver, -1.36, 1.36, 11)
  k.mirror(() => { k.at(9.6, 19.0, 1.0, () => k.lathe([[1, 0], [.8, .7], [0, .8]], { axis: 'x', n: 8, m: silver })); const p = put(1.12, B(1.12) + .9, 19.15); k.at(...p, () => k.box(1.2, 2.3, 1.5, { m: silver, b: .4 }), [0, 1.1, 0]) })
  // the wreath of oak leaves, open above, with the cockade in it
  k.at(0, 20.0, 10.15, () => { k.mirror(() => k.tube([[.2, -1.5, .2], [1.9, -1.1, .1], [2.7, .3, -.15], [2.1, 1.7, -.1]], .62, { m: silver, n: 5, step: 2 })); k.lathe([[1.15, 0], [1.1, .5], [.75, .7], [.75, .55], [0, .6]], { axis: 'z', n: 9, m: silver }); k.lathe([[.45, .6], [.35, .85], [0, .9]], { axis: 'z', n: 7, m: 'ink' }) }, [-.05, 0, 0])
  if (bird) { const a = wall(0, .5), b = wall(0, .62), t = Math.atan2(b[2] - a[2], b[1] - a[1]); k.at(0, a[1], a[2] + .1, () => k.at(0, 0, 0, () => k.plate([[-3.4, -1.1], [-3.0, -.2], [-1.1, .4], [-.6, .3], [-.7, 1.4], [0, 1.9], [.7, 1.4], [.6, .3], [1.1, .4], [3.0, -.2], [3.4, -1.1], [.8, -.7], [.4, -1.5], [-.3, -1.6], [-.8, -.7]], .5, { m: silver, b: .1 }), [PI / 2, 0, 0]), [t, 0, 0]) }
}), [0, 0, tilt])

/** Riding breeches: wide at the thigh, tight from the knee, and tall black boots. Give them as legs. m: their cloth, wide: how far they stand out, y: how far below the knee the boots begin. */
export const breeches = ({ m = 'panel', wide = .2, boot = 'metal', y = .3 } = {}) => {
  const T = trousers({ m, boots: { m: boot, cap: false, laces: false, shaft: 0 } }), shaft = wraps.jackboots({ m: boot, y })
  return {
    ...T,
    thigh(k, a, s) {
      const S = cloth(k, [[-.5, 0, .4, .42, .46, 2], [-.2, 0, .55, .56, .62, 2.1], [.3, 0, .57 + wide * .15, .57, .63, 2.1], [.8, .02, .55 + wide * .75, .55, .57, 2], [1.2, .03, .52 + wide, .53, .53, 2], [1.6, .03, .46 + wide * .62, .49, .48, 2], [a - .18, .04, .43 + wide * .12, .45, .43, 2], [a + .08, .04, .415, .44, .41, 2], [a + .24, .05, .38, .405, .385, 2], [a + .25, .05, .3, .33, .3, 2]], { m, n: 20, seg: 2, id: s > 0 ? 63 : 64, folds: [[-.5, -1.1, .9, .5, .035, .1], [-1.0, .5, .8, .3, .026, .11], [-1.5, .3, 1.0, -.2, .024, .1], [-.6, PI, .9, .25, .035, .11], [-a + .3, .9, .8, .14, .03, .08, .7], [-a + .1, -.7, .8, -.12, .028, .08, .7]] })
      pen(k, S, [[.1, PI / 2], [-.9, PI / 2 + .04], [-a, PI / 2]], .034, { even: true }); return S
    },
    shin(k, b, s) {
      const S = cloth(k, [[-.2, .03, .27, .3, .27, 2], [0, .04, .35, .385, .33, 2], [y * .6, .03, .355, .38, .36, 2], [y + .12, .02, .33, .35, .35, 2], [y + .14, 0, .28, .3, .3, 2]], { m, n: 20, seg: 1, id: s > 0 ? 63 : 64 }); shaft(k, b, s, S)
    },
    boot: k => { T.boot(k) },
  }
}

/** The tailored tunic of an officer: six buttons, a pointed dark green collar, pleated pockets, turned-back cuffs, boards of silver cord on the white of the infantry. m, dark, silver: their slots, pipe: that of the cloth under the boards (in its lighter tone if light). Whatever else tunic() knows goes through. */
export const officerTunic = ({ m = 'main', dark = 'panel', silver = 'trim', pipe = silver, light = true, cuffs = true, long = 1.36, fat = .0, ...o } = {}) => tunic({ year: 36, m, collar: dark, board: silver, piping: pipe, pipeLight: light, tabs: silver, eagle: silver, eagleOn: dark, stud: silver, buttons: 6, cuffs, point: 1, long, fat, ...o, boards: { officer: true, w: 4.2, ...o.boards } })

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
/** A hand that points: a fist with its first finger stretched out along +Z. */
export const pointingHand = (k, { m = 'accent' } = {}) => hand(k, { m, way: 'trigger', bar: 2 })
/** A left arm that points the way, one finger stretched out: { ...POINTING } in soldier(), with a pose that is free. */
export const POINTING = { left: { at: [2.04, 2.5, 3.12], rot: [-.1, .24, -.2], draw: () => {}, grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [1, 0, 0], pole: [.9, -1, -.1] }, swing: .12 }, hand: (k, q) => (q.trigger ? hand(k, q) : pointingHand(k, q)) }

// The Leutnant of a rifle platoon, Poland, September 1939, before the order that put officers at the front into the dress of their men: peaked cap with a silver cord, tailored tunic with a pointed dark green collar and turned-back cuffs, silver boards on white, brown belt with its strap across the breast, stone grey breeches, black boots to the knee. Field glasses, the holster on the left, a map case behind on the right. The pistol down at his side, the left arm shows his men the way.
models['de-inf-officer-leutnant'] = {
  family: 'de-officers', real: true,
  paint: { main: '#737a68', panel: '#334539', trim: '#aeb2ac', frame: '#6b3f28', metal: '#37383c', rubber: '#777a75', glow: '#ffffff', accent: '#dcab87', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.62, -.96, .74], rot: [.98, .04, 0], right: [-.35, -.2, -1], free: true }, ...POINTING, bones: { ...STAND, foot: [.66, .86, -.7], bow: .05, chest: .1 }, look: .22,
    gun: guns.pistol, gunOptions: { of: 'luger' }, coat: officerTunic(), legs: breeches({ m: 'rubber', wide: .34 }),
    head(k) { tiredFace(k, { who: 'a', beard: 0, tired: .5 }); officerCap(k, { tilt: .05 }) },
    belt(k, S) {
      gear.belt(k, S, { m: 'frame', w: 5, buckle: 'prong', metal: 'trim' }); hang(k, S, BELT, around(S, BELT, .15), () => pistolHolster(k, { m: 'frame' }), { off: .6 })
      hang(k, S, BELT - .16, around(S, BELT, -.34), () => gear.mapCase(k, { m: 'frame' }), { off: 1.2 }); for (const v of [-.31, -.37]) hang(k, S, BELT, around(S, BELT, v), () => k.at(0, -2, .8, () => k.box(1.8, 9, .7, { m: 'frame', b: 0 })))
    },
    chest(k, S) {
      strap(k, S, [[.0, 1.12], [.8, .66], [1.5, .12], [1.92, -.3], [2.14, -.8], [2.29, -1.34], [2.2, -1.9], [1.5, -2.6], [.7, -PI - .15], [.0, -PI - .7]], 2.6, { m: 'frame', h: .5, d: .5, seg: 3 }); gear.binoculars(k, S, { y: 1.2 })
    },
  }),
}
