// The small tracked motorcycle of the German army, the Kettenkrad, and the dress of men who ride: kradfahrer() with figure() of the mortar's file.
import { oval, rect } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { gear as tracks, coat, patches } from './armour.js'
import { M, beam, bow, bent, box, brick, headlamp, panel, pipe, put, real, roll, seam, stencil, tire } from './rolling.js'
import { pierced } from './de-sdkfz-250.js'
import { wireMesh } from './de-leichter-spaehwagen.js'
import { headShape } from './body.js'
import { cover } from '../../beasts.js'
import { BELT, around, cloth, cm, gear, hang, helmets, pen, ribbon, skirt, strap, trousers, trunk, wraps } from './people.js'
import { koppel, layCollar, maskStrap, maskTin, pale, shoulderStraps, steelButton, tiredFace } from './de-dress.js'
import { sleeves } from './de-dress-special.js'
import { figure, inSlots, landser } from './de-grw-34.js'

export const models = {}
const PI = Math.PI
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), R = ([x, y, z]) => [-x, y, z]
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 20, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ the dress of the riders, for figure() of the mortar's file. Slots as for a soldier: main cloth, panel helmet, trim the edge of the shoulder straps, frame hair, metal black leather, accent skin
const HEM = l => [[-.16, .9, .8, .1, .05, .09, .6], [-.18, -2.3, .9, -.1, .055, .09, .6], [-l * .55, 1.5, .6, .3, .05, .13], [-l * .6, -1.5, .6, -.3, .05, .13], [-l * .5, 2.6, .8, .2, .055, .13], [-l * .56, -2.4, .8, -.2, .055, .13]]
const PULLS = [[1.5, 1.4, .6, .6, .06, .12, .8], [1.5, -1.4, .6, -.6, .06, .12, .8], [.62, 1.3, 1.0, -.35, .065, .12], [.56, -1.3, 1.0, .35, .065, .12], [.24, .8, .9, -.12, .07, .1, .8], [.22, -.9, .9, .12, .07, .1, .8], [.4, 2.4, 1.0, -.25, .06, .12], [.46, -2.4, 1.0, .25, .06, .12], [.95, 2.5, .8, -.35, .05, .11, .8], [.98, -2.5, .8, .35, .05, .11, .8]]
/** The surface S, d further out: for a belt over thick cloth. */
const off = (S, d) => Object.assign((u, v, o = 0) => S(u, v, o + d), { ...S, out: S.out && ((u, v, o = 0) => S.out(u, v, o + d)) })
/** The long cuff of a rider's leather glove, over the sleeve. Give it to sleeve() as cuff. */
export const gauntlet = (m = 'metal') => (k, S, b) => { const C = cloth(k, [[b - .64, .01, .2, .2, .2], [b - .62, .01, .46, .475, .475], [b - .54, .01, .455, .47, .47], [b - .24, 0, .39, .4, .4], [b + .03, 0, .335, .345, .345], [b + .13, 0, .29, .3, .3], [b + .15, 0, .2, .21, .21]], { m, n: 14, seg: 1 }); pen(k, C, [[-b + .02, 0], [-b + .02, PI], [-b + .02, 2 * PI]], .03, { even: true, seg: 6 }) }
/**
 * The coat of a motorcyclist, of rubbered cloth: wide, a deep collar of wool, the left front far over the right one with two pairs of buttons on the breast, a cape across the back, a slanting flap at each hip. Buttoned around the legs: take kradLegs() for them.
 * m: the coat, stud: its buttons, gloves: the slot of the gauntlets, or null for bare hands.
 */
export const kradmantel = ({ m = 'main', edge = 'trim', stud = 'metal', gloves = 'metal', fat = .1, long = .62 } = {}) => ({
  ...sleeves({ m, fat: .055, slim: .06, cuff: gloves ? gauntlet(gloves) : (k, S, b) => { strap(k, S, [[-b + .3, -.4], [-b + .3, .9], [-b + .3, 2.2]], 3, { m, h: .4 }); steelButton(k, S, -b + .3, 1.9, { m: stud, d: .04 }) } }),
  torso(k) {
    const S = cloth(k, trunk(fat), { m, n: 20, seg: 1.5, id: 65, folds: PULLS }); pale(k, () => layCollar(k, S, { m, tabs: null, h: .05, stand: 2.68 }))
    pen(k, S, [[2.16, -.16], [1.94, -.34], [1.6, -.46], [.8, -.44], [0, -.4]], .036, { even: true }); for (const y of [1.66, 1.0]) for (const v of [.44, -.3]) steelButton(k, S, y, v, { m: stud, r: 1.2 })
    // the cape across the back with its open lower edge, the seam below it
    pen(k, S, [[1.66, 1.75], [1.42, 2.2], [1.3, PI], [1.42, 2 * PI - 2.2], [1.66, 2 * PI - 1.75]], .05, { even: true, d: .03, seg: 4 }); pen(k, S, [[1.28, PI], [.6, PI], [0, PI]], .028, { even: true })
    shoulderStraps(k, S, { m, edge, light: true, stud }); return S
  },
  pelvis(k) {
    const S = cloth(k, skirt(long, .1, fat), { m, n: 20, seg: 1.6, id: 65, folds: HEM(long) }); pen(k, S, [[0, -.4], [-long * .6, -.4], [-long, -.34]], .034, { even: true }); pen(k, S, [[-.2, PI], [-long, PI]], .036, { even: true }); steelButton(k, S, -.36, PI - .13, { m: stud, r: .9 })
    for (const s of [1, -1]) { cover(k, S, { u: [S.to(-.12), S.to(-.56)], v: [q => s * .84 - .12 + q * s * .12, q => s * .84 + .12 + q * s * .12], h: .055, m, b: .022, na: 3, nb: 2, sink: .02, worn: false }); steelButton(k, S, -.44, s * .97, { m: stud, r: .9, d: .045 }) } return S
  },
})
/** The legs in that coat: its skirts are buttoned around the thighs and end below the knee, over high black boots. boots: false leaves the boots out. */
export const kradLegs = ({ m = 'main', leather = 'metal', stud = 'metal', boots = true } = {}) => { const T = trousers({ m, fat: .09, to: .9, boots: { m: leather, cap: false, laces: false }, wear: wraps.jackboots({ m: leather, y: .95 }) }); return {
  ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); pen(k, S, [[-.75, .8], [-1.5, .95], [-a - .05, 1.05]], .034, { even: true }); steelButton(k, S, -a + .3, .84, { m: stud, r: .95 }); return S },
  shin(k, b, s) {
    // of legs that vanish into a car only the part at the knee is drawn
    if (!boots) return cloth(k, [[-.28, .04, .4, .44, .38, 2], [0, .05, .49, .535, .47, 2], [.6, .02, .48, .51, .51, 2], [.62, 0, .3, .3, .3, 2]], { m, n: 12, seg: 2, id: s > 0 ? 63 : 64 })
    cloth(k, [[-.28, .04, .4, .44, .38, 2], [0, .05, .49, .535, .47, 2], [.35, .02, .48, .51, .51, 2], [.75, -.03, .5, .51, .57, 2.1], [1.02, -.05, .53, .53, .63, 2.2], [1.05, -.05, .5, .5, .6, 2.2], [1.03, -.05, .4, .4, .45, 2]], { m, n: 18, seg: 2, id: s > 0 ? 63 : 64, folds: [[-.12, PI, 1.3, .12, .06, .1, .7], [-.05, .3, 1.0, .15, .035, .1, .7], [-.45, 1.3, 1.0, .35, .055, .11], [-.6, -.9, 1.0, -.3, .06, .11], [-.7, PI, .8, .2, .05, .1, .8]] })
    wraps.jackboots({ m: leather, y: .95 })(k, b, s)
  },
} }
/** Goggles pushed up on a helmet: a band around it and two glasses in front. For the option dress of a helmet. */
export const goggles = ({ band = 'metal', lens = 'glass', t = .62 } = {}) => (k, H) => {
  const p = (a, d = .25) => { const n = H.normal(a, t); return [add(H(a, t), n, d), n] }; ribbon(k, Array.from({ length: 17 }, (_, i) => p(i / 16 * PI * 2)), 2.2, .35, { m: band })
  for (const s of [1, -1]) { const a = s * .3, n = H.normal(a, t - .03); put(k, add(H(a, t - .03), n, .3), n, () => k.at(0, 0, 0, () => { k.lathe([[3.3, 0], [3.4, .9], [2.7, 1.7], [2.55, 1.2]], { m: band, n: 14, hi: [2] }); k.lathe([[2.6, 1.25], [0, 1.6]], { m: lens, n: 14 }) }, [0, 0, 0], [1, 1, .84]), [0, 1, 0]) }
}
/** The same goggles over his eyes, for head(k). who: his face. */
export const worn = (k, { who = 'a', band = 'metal', lens = 'glass' } = {}) => cm(k, () => {
  const H = headShape(who), y = 13.2; for (const s of [1, -1]) { const x = s * 3.3, z = Math.max(H.front(x, y + 2)[2], H.front(x, y - 2.2)[2]); k.at(x + s * .1, y, z - .1, () => { k.lathe([[3.0, -1.4], [3.35, .3], [3.2, 1.0], [2.6, 1.6], [2.45, 1.1]], { axis: 'z', m: band, n: 14, hi: [3] }); k.lathe([[2.5, 1.15], [0, 1.5]], { axis: 'z', m: lens, n: 14 }) }, [0, s * .34, 0], [1, .84, 1]); ribbon(k, [[[s * 5.9, y, 5.4], [s * .75, 0, .66]], [[s * 7.3, y + .2, 3.0], [s * .95, 0, .3]], [[s * 8.0, y + .5, 0], [s, 0, 0]], [[s * 8.0, y + .9, -3], [s, 0, -.2]]], 2.2, .35, { m: band }) }
  k.at(0, y + .5, H.front(0, y + .5)[2] + .4, () => k.box(1.6, 1.4, .8, { m: band, b: .2 }))
})
/**
 * A man on a motorcycle in this coat, with a posture for figure(). who, beard, tired: his face. eyes: true wears the goggles over his eyes, false has them on the helmet. tin: the canister of the mask on his back, map: a case for maps on the belt. gloves, boots: as above. more: { belt, chest, back } for what else he carries.
 */
export const kradfahrer = ({ who = 'a', beard = .6, tired = 1, eyes = false, tin = true, map = false, gloves = 'metal', boots = true, more = {}, ...posture }) => ({
  coat: kradmantel({ gloves }), trousers: kradLegs({ boots }), glove: gloves ?? 'accent',
  head(k) { tiredFace(k, { who, beard, tired }); if (eyes) worn(k, { who }); helmets.stahlhelm(k, { m: 'panel', dress: eyes ? undefined : goggles() }) },
  belt(k, S) { S = off(S, .05); koppel(k, S); if (map) hang(k, S, BELT - .1, around(S, BELT, -.29), () => gear.mapCase(k, { m: 'metal' }), { off: 1.2 }); if (tin) hang(k, S, BELT + .16, around(S, BELT, .42), () => k.at(-8, 0, 0, () => maskTin(k, { m: 'main', web: 'metal' }), [0, .1, 1.1]), { off: 1.4 }); more.belt?.(k, S) },
  chest(k, S) { if (tin) pale(k, () => maskStrap(k, S, { m: 'main' })); more.chest?.(k, S) }, back: more.back, ...posture,
})

/** The slots of a man on a vehicle: cloth panel, skin trim, leather and hair frame, helmet main. */
export const RIDER = { main: 'panel', panel: 'main', accent: 'trim', metal: 'frame', trim: 'accent' }

// ================================================================ the vehicle. In metres: z = 0 is the middle of its length
const WHEEL = { z: 1.17, r: .335, w: .1 }, HALF = .412
/** One link: a cast frame with a rubber pad outside and a guide tooth inside. */
const link = (k, w, p) => { brick(k, w, .05, p * .5, { m: 'metal' }); for (const s of [1, -1]) k.at(s * w * .4, .01, 0, () => brick(k, w * .2, .075, p * .86, { m: 'metal', low: false })); k.at(0, .07, 0, () => brick(k, w * .56, .1, p * .62, { m: 'rubber', low: false })); k.at(0, -.06, 0, () => k.loft([{ y: -.09, p: rect(.03, p * .16) }, { y: .06, p: rect(.05, p * .5) }], { m: 'metal', top: false })) }
const rubber = (k, r, x, w = .05) => { lx(k, [[r, x - w], [r, x], [r * .97, x + .005], [r * .88, x + .005]], { m: 'rubber', n: 24 }); lx(k, [[0, x - w * .9], [r * .98, x - w * .9]], { m: 'frame', n: 12 }) }
/** The outer road wheel: a pressed sheet with six oval holes, between them six ribs that run from the hub to the rim and grow wider. */
const disc = (k, r) => {
  const x = .055; rubber(k, r, x); const o = (d, w, h = 0) => [d, x - (d > .8 ? .004 : .002), w, h], R = .155, c = .6
  pierced(k, r, 6, [[.16, x + .03, 0], [.27, x + .024, 0, .01], [.36, x + .006, 0, .05], ...Array.from({ length: 7 }, (_, i) => { const d = c - R * Math.cos(i / 6 * PI), g = Math.acos(Math.min(1, (d * d + c * c - R * R) / (2 * d * c))); return o(d, i % 6 ? d * Math.sin(g) * 1.12 : 0, .06) }), [.82, x - .004, 0, .04], [.87, x + .004, 0], [.89, x + .014, 0], [.92, x + .006, 0]], { bulge: [0, 0, 1, 0, 0], hi: 12, from: .12 })
  lx(k, [[r * .19, x], [r * .19, x + .034], [r * .145, x + .038], [r * .135, x + .052], [r * .1, x + .054], [r * .09, x + .044], [0, x + .044]], { m: 'main', n: 12, hi: [2] }); k.one(() => ring(6, a => k.at(x + .03, Math.cos(a) * r * .235, Math.sin(a) * r * .235, () => lx(k, [[r * .03, 0], [0, r * .03]], { n: 5, m: 'metal' }))))
}
/** The inner one and the idler: six curved arms, wide at both ends and hollow between their raised edges, from a long hub to the rim. One can see through it. */
const spokes = (k, r, x = .02, hub = .075) => {
  rubber(k, r, x); lx(k, [[r * .91, x + .003], [r * .87, x + .012], [r * .8, x + .008], [r * .78, x - .03]], { m: 'main', n: 24, hi: [0] }); lx(k, [[r * .8, x - .036], [0, x - .036]], { m: 'ink', n: 14 })
  // [how far out, half its width, how far it stands off, how far it has turned]
  const W = [[.14, .1, .05, -.1], [.3, .085, .034, -.13], [.45, .075, .02, -.08], [.6, .08, .012, .03], [.72, .105, .008, .14], [.82, .16, .004, .2]]
  k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m: 'main', top: false, low: false }); ring(6, a => {
    const at = ([d, w, h, t], q, dx = 0) => { const g = a + t + q * w / d; return [x + h + dx, Math.cos(g) * d * r, Math.sin(g) * d * r] }, face = (P, to, hi) => { const n = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))); if (dot(n, to) < 0) k.quad(P[3], P[2], P[1], P[0], n.map(v => -v), undefined, hi); else k.quad(...P, n, undefined, hi) }
    for (let i = 0; i + 1 < W.length; i++) { const [A, B] = [W[i], W[i + 1]]; for (const [q0, q1, d0, d1] of [[-1, -.45, .006, 0], [-.45, .45, 0, 0], [.45, 1, 0, .006]]) face([at(A, q0, d0), at(A, q1, d1), at(B, q1, d1), at(B, q0, d0)], [1, 0, 0]); for (const q of [-1, 1]) { const m = at(A, 0), e = at(A, q, 0); face([at(A, q, .006), at(B, q, .006), at(B, q, -.03), at(A, q, -.03)], sub(e, m)) } }
  }) })
  lx(k, [[r * .3, x - .01], [r * .29, x + .012], [r * .2, x + .03], [r * .17, x + hub * .6], [r * .15, x + hub], [r * .12, x + hub], [r * .11, x + hub * .85], [0, x + hub * .85]], { m: 'main', n: 14, hi: [4] })
}
/** The drive wheel: a rim with fourteen sides and bolts, a closed dish that swells towards a bolted hub, fourteen thin ribs that run inwards from the rim. */
const drive = (k, r) => {
  const x = .062; k.one(() => ring(14, a => k.at(0, 0, 0, () => k.at(0, r * .97, 0, () => box(k, .11, r * .12, r * .14, { m: 'metal', b: 0 })), [a, 0, 0]), PI / 14))
  lx(k, [[r * .8, -x], [r * .97, -x], [r * .97, x], [r * .94, x + .01], [r * .86, x + .01], [r * .84, x - .008], [r * .8, x - .03], [r * .72, x - .026], [r * .58, x - .004], [r * .42, x + .012], [r * .3, x + .016], [r * .29, x + .026], [r * .13, x + .028], [r * .11, x + .044], [0, x + .046]], { m: 'main', hi: [2, 11], n: 28 })
  k.one(() => { ring(14, a => k.at(0, 0, 0, () => { beam(k, [x - .012, r * .87, 0], [x + .006, r * .56, 0], .011, .036, { up: [1, 0, 0], b: 0 }) }, [a, 0, 0]), PI / 14) }); k.one(() => { ring(14, a => k.at(x + .008, Math.cos(a) * r * .9, Math.sin(a) * r * .9, () => lx(k, [[r * .026, 0], [0, r * .03]], { n: 4, m: 'metal' }))); ring(6, a => k.at(x + .026, Math.cos(a) * r * .215, Math.sin(a) * r * .215, () => lx(k, [[r * .04, 0], [0, r * .045]], { n: 5, m: 'metal' }))) })
}
/** The tracks: a drive wheel in front, four overlapping road wheels and an idler a side. */
export function kettenGear(rig) {
  const L = f => (k, q) => real(k, () => f(k, q / M)), m = a => a.map(v => v * M)
  return tracks(rig, { half: HALF * M, w: .17 * M, pitch: .118 * M, in: .036 * M, sag: .01, rest: m([-.81, -.3]), link, road: [{ at: m([.05, -.57]), y: .285 * M, r: .212 * M, look: L((k, r) => spokes(k, r)) }, { at: m([-.27, -.83]), y: .285 * M, r: .212 * M, look: L(disc) }], sprocket: { at: m([.53, .33]), r: .2 * M, look: L(drive) }, idler: { at: m([-1.12, .35]), r: .188 * M, look: L((k, r) => spokes(k, r, .03, .05)) } })
}
/** The front wheel: a closed disc with six pressed ribs and an oval opening for the valve, a plate around the axle, the same from both sides. */
const front = (k, r, w) => { tire(k, r, w, { tread: 'block', rim: .74, n: 24 }); const q = r * .76, h = w / 2; for (const s of [1, -1]) k.at(0, 0, 0, () => { lx(k, [[q * .98, h * .72], [q * 1.02, h * .86], [q * .97, h * .9], [q * .92, h * .5], [q * .86, h * .34], [q * .3, h * .82], [q * .27, h * .92], [q * .17, h * .94], [q * .15, h * 1.1], [q * .09, h * 1.14], [q * .08, h * 1.5], [0, h * 1.5]], { m: 'main', n: 24, hi: [1] }); k.one(() => ring(6, a => k.at(0, 0, 0, () => beam(k, [h * .84, q * .28, 0], [h * .4, q * .84, 0], .022, .022, { up: [1, 0, 0], b: .006 }), [a, 0, 0]))); k.at(h * .52, Math.cos(.55) * q * .68, Math.sin(.55) * q * .68, () => k.at(0, 0, 0, () => lx(k, [[.026, .001], [0, .001]], { n: 12, m: 'ink' }), [.55, 0, 0], [1, .7, 1])) }, [0, 0, 0], [s, 1, 1]) }

/** The outline of the deck from above, left half, front to back. */
const DECK = [[.12, .735], [.3, .73], [.405, .69], [.465, .6], [.488, .44], [.488, -.78]], Y = .895, LIP = .715
/** The body: a narrow tub between the tracks, over it a broad deck with a round front and the fenders, the pit for the driver, the hood of the engine, the bench that looks back. */
function body(k) {
  const pit = [[.23, .6], [.235, .0]], inner = 'frame'
  k.mirror(s => {
    // the side in one piece from the round front to the tail: it reaches down behind over the idler
    k.one(() => {
      for (let i = 0; i + 1 < DECK.length - 1; i++) { const [a, b] = [DECK[i], DECK[i + 1]], q = ([x, z], y, d = 0) => { const l = Math.hypot(x, z - .3); return [x * (1 - d / l), y, z - (z - .3) * d / l] }; panel(k, [q(a, Y - .02), q(b, Y - .02), q(b, LIP), q(a, LIP)], { out: [b[0], 0, b[1] - .3], th: .012, inner, edge: 0 }); panel(k, [q(a, Y - .02), q(b, Y - .02), q(b, Y, .02), q(a, Y, .02)], { out: [b[0], .5, b[1] - .3], th: .012, hi: [2] }) }
      const X = .488; panel(k, [[X, Y - .02, .44], [X, Y - .02, -1.385], [X, .43, -1.49], [X, .47, -1.385], [X, .61, -1.2], [X, .7, -.97], [X, LIP, -.75], [X, LIP, .44]], { out: [1, 0, 0], th: .014, inner }); panel(k, [[X, Y - .02, .44], [X, Y - .02, -.78], [X - .02, Y, -.78], [X - .02, Y, .44]], { out: [1, 1, 0], hi: [2], th: .012 })
    })
    const E = [[.44], [-.75], [-.97], [-1.2], [-1.385], [-1.49]].map(([z], i) => [.492, [LIP, LIP, .7, .61, .47, .43][i], z]); for (let i = 0; i + 1 < E.length; i++) beam(k, E[i], E[i + 1], .012, .014, { b: 0 }); seam(k, [.4885, Y - .02, -.31], [.4885, LIP, -.31], [1, 0, 0], .008)
    // the deck around the pit, with the caps of the two tanks
    const D = DECK.slice(0, -1).map(([x, z]) => { const l = Math.hypot(x, z - .3); return [x * (1 - .02 / l), Y, z - (z - .3) * .02 / l] }); panel(k, [[0, Y, D[0][2]], ...D, [.468, Y, -.01], [pit[1][0], Y, -.01], [pit[0][0], Y, pit[0][1]], [0, Y, pit[0][1]]], { out: [0, 1, 0], inner })
    k.at(.355, Y, .3, () => k.lathe([[.058, 0], [.058, .012], [.05, .016], [.05, .026], [.04, .032], [0, .032]], { n: 16, hi: [3] })); k.at(.355, Y, -.0, () => brick(k, .22, .006, .008, { m: 'ink' }))
    // the pit
    panel(k, [[.23, Y, .6], [.235, Y, -.01], [.235, .4, -.01], [.23, .4, .6]], { out: [-1, 0, 0], m: 'frame' })
    // the tub between the tracks
    panel(k, [[.3, LIP + .03, .7], [.3, .69, -1.17], [.3, .42, -1.43], [.3, .2, -1.1], [.3, .2, .5], [.3, .34, .68]], { out: [1, 0, 0], inner })
    // the fender that drops before the track, with a rounded end
    k.one(() => { bent(k, [[.985, .54], [.965, .62], [.9, .69], [.8, .725], [.56, .725]], .3, .5, .012, { soft: true, wide: [[.33, .48], [.31, .497], [.3, .5], [.3, .5], [.3, .5]] }); panel(k, [[.499, .725, .56], [.499, .725, .8], [.499, .69, .9], [.499, .62, .965], [.48, .54, .985], [.49, .58, .91], [.499, .65, .82], [.499, .68, .56]], { out: [1, 0, 0], th: .01 }) })
    // the small lamp let into the nose of the fender, painted over in the war
    put(k, [.425, .672, .925], unit([.12, .72, .7]), () => { k.lathe([[.052, -.01], [.052, .008], [.044, .012], [.041, .004], [.038, .004], [.024, .011], [0, .013]], { n: 16, hi: [1] }) })
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], { inner, ...o }); flat([.3, LIP + .03, .7], [.3, .34, .68], { out: [0, 0, 1] }); flat([.3, .34, .68], [.3, .2, .5], { out: [0, -1, 1] }); flat([.3, .2, .5], [.3, .2, -1.1], { out: [0, -1, 0], m: 'frame' }); flat([.3, .2, -1.1], [.3, .43, -1.42], { out: [0, -1, -1], m: 'frame' })
  flat([.23, .4, .6], [.235, .4, -.01], { out: [0, 1, 0], m: 'frame' })
  // the dashboard with three dials, the levers, the saddle
  flat([.23, Y, .6], [.23, .7, .57], { out: [0, 0, -1] }); put(k, [0, Y + .002, .655], [0, 1, 0], () => { for (const x of [-.13, 0, .13]) k.at(x, 0, x ? 0 : .01, () => { k.lathe([[.045, 0], [.045, .012], [.036, .016], [.036, .01]], { n: 14, m: 'metal', hi: [1] }); k.lathe([[.037, .011], [0, .011]], { n: 12, m: 'ink' }); brick(k, .006, .016, .05, { m: 'accent' }) }) })
  for (const [x, z, y] of [[.1, .34, .84], [-.06, .4, .8]]) { pipe(k, [[x * .5, .45, z + .06], [x, y, z]], .009, 'metal', 5); k.at(x, y, z, () => k.lathe([[0, -.02], [.02, -.01], [.02, .01], [0, .02]], { n: 8, m: 'frame', soft: true })) }
  k.at(0, .705, .1, () => { k.loft([{ y: -.03, p: [[-.05, .16], [.05, .16], [.075, 0], [.15, -.08], [.14, -.17], [-.14, -.17], [-.15, -.08], [-.075, 0]] }, { y: .02, p: [[-.05, .165], [.05, .165], [.08, 0], [.155, -.08], [.145, -.175], [-.145, -.175], [-.155, -.08], [-.08, 0]] }, { y: .035, p: [[-.035, .15], [.035, .15], [.06, 0], [.13, -.08], [.12, -.16], [-.12, -.16], [-.13, -.08], [-.06, 0]], hi: true }], { m: 'rubber' }); k.at(0, -.17, -.06, () => box(k, .08, .28, .12, { m: 'frame', b: .01 })) })
}
/** The hood over the engine: it rises behind the driver with two windows of wire mesh, then runs flat to the backrest. */
function hood(k) {
  const low = [[.4, -.0], [.455, -.06], [.455, -.78]], top = [[.385, -.27], [.43, -.31], [.44, -.78]], h = .175, half = p => [...p, ...[...p].reverse().map(([x, z]) => [-x, z])]
  k.loft([{ y: 0, p: half(low) }, { y: h - .012, p: half(low.map(([x, z], i) => [lerp(x, top[i][0], .93), lerp(z, top[i][1], .93)])) }, { y: h, p: half(top.map(([x, z]) => [x - .014, z > -.7 ? z - .012 : z])), hi: true }], { m: 'main' })
  const n = unit([0, .29, h]), at = (x, t) => [x, h * t + n[1] * .003, lerp(0, -.29, t) + n[2] * .003]
  for (const s of [1, -1]) { const P = [at(s * .018, .2), at(s * .215, .2), at(s * .2, .86), at(s * .018, .86)]; panel(k, P, { out: n, th: .004, m: 'ink', inner: null }); wireMesh(k, P.map(p => add(p, n, .008)), { step: .034, w: .007, rim: .022 }) }
  for (const s of [1, -1]) { for (const t of [.3, .8]) put(k, at(s * .27, t), n, () => brick(k, .05, .012, .03, { foot: true })); put(k, at(s * .33, .5), n, () => k.plate(rect(.1, .2, .01), .008, { b: .002 })) }
  k.at(0, h, -.55, () => k.plate(rect(.5, .34, .02), .012, { b: .004 })); for (const s of [1, -1]) pipe(k, [[s * .14, h + .01, -.42], [s * .14, h + .045, -.43], [s * .14, h + .045, -.53], [s * .14, h + .01, -.54]], .009, 'main', 5)
}
/** Behind: the bench with its back to the driver, walls with ribs and a rail, bent tubes to hold on to, the arch in the middle with lamp and number, slits for the air, the tow hook and two flaps of rubber. */
function tail(k, { no = ['WH', '726114'] } = {}) {
  k.mirror(() => {
    const X = .488, out = [1, 0, 0]
    panel(k, [[X - .004, Y - .02, -.8], [X - .004, Y - .02, -1.386], [X - .004, .985, -1.36], [X - .004, .985, -.8]], { out, th: .012, inner: 'main' }); pipe(k, [[X, .985, -.79], [X, .985, -1.36]], .012, 'main', 6); beam(k, [X + .002, Y - .018, -.79], [X + .002, Y - .018, -1.39], .014, .016, { b: 0 }); for (const z of [-.98, -1.17]) k.at(X + .002, .93, z, () => brick(k, .012, .1, .02, {})); beam(k, [X, .985, -1.36], [X, .43, -1.49], .024, .03, { up: [0, .2, 1], b: 0 })
    pipe(k, [[X - .01, .985, -1.12], [X - .01, 1.12, -1.23], [X - .01, 1.175, -1.29], [X - .01, 1.17, -1.33], [X - .01, .985, -1.365]], .012, 'main', 6)
    // the foot wells: a slope with slits, a sill
    const a = [.475, .7, -1.17], b = [.13, .7, -1.17], c = [.13, .44, -1.44], d = [.475, .44, -1.44]; const q = panel(k, [a, b, c, d], { out: [0, 1, -1], inner: 'frame' }); put(k, add([.31, .575, -1.3], q.n, .003), q.n, () => k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, (i - 2.5) * .035, () => brick(k, .2, .012, .012, { m: 'ink', foot: true })) }))
    beam(k, [.485, .43, -1.46], [.0, .43, -1.46], .05, .06, { up: [0, 1, 0] }); k.at(.435, .43, -1.495, () => k.lathe([[.022, 0], [.022, -.012], [0, -.014]].reverse(), { axis: 'z', n: 10, m: 'metal' }))
    k.at(.385, .27, -1.47, () => k.loft([{ y: -.17, p: rect(.19, .012).map(([x, z]) => [x, z - .03]) }, { y: .14, p: rect(.19, .012) }], { m: 'rubber' }))
  })
  // bench and backrest
  k.at(0, .7, -1.0, () => { box(k, .93, .07, .34, { m: 'frame', b: .015 }); k.at(0, .045, 0, () => k.loft([{ y: 0, p: rect(.92, .35, .03) }, { y: .035, p: rect(.92, .35, .05) }, { y: .06, p: rect(.86, .29, .05), hi: true }], { m: 'panel' })) }); k.at(0, .93, -.825, () => k.loft([{ y: 0, p: rect(.92, .3, .03) }, { y: .035, p: rect(.92, .3, .05) }, { y: .055, p: rect(.87, .25, .05), hi: true }], { m: 'panel' }), [-PI / 2, 0, 0])
  // the arch: from the bench to the sill, round above, open to the back
  const line = [[-1.12, .72], [-1.135, .8], [-1.17, .855], [-1.23, .885], [-1.3, .875], [-1.36, .82], [-1.395, .72]]
  bent(k, line, -.12, .12, .012, { soft: true }); for (const s of [1, -1]) panel(k, [...line.map(([z, y]) => [s * .12, y, z]), [s * .12, .45, -1.45], [s * .12, .45, -1.38], [s * .12, .7, -1.13]], { out: [s, 0, 0], th: .012 }); panel(k, [[.12, .72, -1.385], [-.12, .72, -1.385], [-.12, .45, -1.44], [.12, .45, -1.44]], { out: [0, 0, -1], m: 'frame' })
  put(k, [0, .775, -1.392], unit([0, .4, -1]), () => { k.lathe([[.045, 0], [.045, .02], [.038, .026], [0, .03]], { n: 14, m: 'metal', hi: [1] }) })
  put(k, [0, .64, -1.41], unit([0, .2, -1]), () => { const o = [[-.115, -.075], [.115, -.075], [.115, .03], [.075, .075], [-.075, .075], [-.115, .03]]; k.loft([{ y: 0, p: o }, { y: .01, p: o }], { m: 'accent' }); const id = k.piece; k.at(0, .012, .034, () => stencil(k, no[0], .045, { m: 'ink', on: id })); k.at(0, .012, -.03, () => stencil(k, no[1], .045, { m: 'ink', on: id })) })
  k.at(0, .4, -1.46, () => { k.lathe([[.035, .03], [.035, -.03], [.02, -.035], [.02, -.07]].reverse(), { axis: 'z', n: 10, m: 'metal' }); pipe(k, [[-.03, 0, -.05], [-.03, 0, -.08], [0, 0, -.1], [.03, 0, -.08], [.03, 0, -.05]], .013, 'metal', 5) })
}
/** The guard over the wheel of a motorcycle: a curved sheet with turned-down edges around [z, y], r: its radius, half: half its width, lip: how deep the edges hang, from the angle a0 (forward) to a1 (back; 0 is up). */
export function wheelGuard(k, { z, y, r = .372, half = .075, lip = .055, a0 = 1, a1 = -1.25, n = 11 }) { k.one(() => { bent(k, bow([z, y], r, a0, a1, n), -half, half, .01, { soft: true, wide: Array.from({ length: n + 1 }, (_, i) => { const w = i ? half : half * .6; return [-w, w] }) }); for (const s of [1, -1]) panel(k, [...bow([z, y], r - .002, a0 - .05, a1, 9), ...bow([z, y], r - lip, a1, a0 - .15, 9)].map(([z, y]) => [s * half, y, z]), { out: [s, 0, 0], th: .008 }) }) }
/** The number that stands on the front guard, bent like it, to be read from both sides. */
export function arcNumber(k, no, { z, y, r = .372, a0 = .78, a1 = -.08, h = .055 }) {
  for (const s of [1, -1]) { panel(k, [...bow([z, y], r + h * 1.6, a0, a1, 7), ...bow([z, y], r + .002, a1, a0, 7)].map(([z, y]) => [s * .006, y, z]), { out: [s, 0, 0], th: .005, m: 'accent' }); const id = k.piece; [...no].forEach((x, i) => { const a = lerp(a0 - .085, a1 + .105, (s > 0 ? i : no.length - 1 - i) / (no.length - 1)), u = [0, Math.cos(a), Math.sin(a)]; put(k, [s * .009, y + Math.cos(a) * (r + h * .82), z + Math.sin(a) * (r + h * .82)], [s, 0, 0], () => stencil(k, x, h, { m: 'ink', on: id }), u) }) }
}
/** The front end of a motorcycle: a girder fork of two blades with a coil spring behind it, the guard with its stay and the number that stands on it, lamp, handlebar. */
function fork(k, { no = 'WH726114' } = {}) {
  const Z = WHEEL.z, yy = WHEEL.r, head = [0, 1.1, .8]
  k.mirror(() => {
    const a = [.085, 1.075, .815], b = [.085, yy + .01, Z + .005], d = unit(sub(b, a)); put(k, b, d.map(v => -v), () => { const l = Math.hypot(...sub(b, a)); k.loft([{ y: -.05, p: rect(.022, .05) }, { y: .06, p: rect(.026, .06) }, { y: l * .5, p: rect(.03, .095) }, { y: l * .86, p: rect(.03, .075) }, { y: l, p: rect(.03, .055) }], { m: 'main' }) }, [0, 0, 1])
    k.at(.09, yy, Z, () => lx(k, [[.03, 0], [.03, .02], [.018, .025], [.018, .04], [0, .042]], { n: 8, m: 'metal' })); for (const t of [.98, -.02]) pipe(k, [[.1, yy + .02, Z + .01], [.078, yy + Math.cos(t) * .35, Z + Math.sin(t) * .35]], .008, 'main', 5)
    // the arms from the fork to the head, above and below the spring
    beam(k, [.07, 1.05, .83], [.05, 1.06, .7], .02, .035); beam(k, [.075, .76, .97], [.05, .72, .72], .022, .04)
    // the handlebar with its grip and lever
    pipe(k, [[0, 1.13, .775], [.09, 1.145, .765], [.18, 1.17, .7], [.28, 1.165, .63], [.4, 1.15, .55]], .0125, 'metal', 7); pipe(k, [[.3, 1.163, .617], [.41, 1.149, .543]], .02, 'rubber', 8); pipe(k, [[.27, 1.155, .67], [.35, 1.155, .645], [.425, 1.137, .565]], .007, 'metal', 5)
  })
  k.at(0, 0, 0, () => pipe(k, [[0, .62, .76], [0, 1.12, .76]], .032, 'main', 9)); k.at(0, 1.1, .79, () => box(k, .2, .05, .085, { b: .012 })); k.at(0, 1.13, .775, () => k.lathe([[.035, 0], [.035, .02], [.02, .03], [0, .032]], { n: 10, m: 'metal' }))
  // the two springs, side by side behind the blades
  for (const s of [1, -1]) k.at(s * .048, .75, .872, () => k.lathe(Array.from({ length: 19 }, (_, i) => [i % 2 ? .035 : .021, i / 18 * .29]), { n: 9, m: 'frame' }), [-.3, 0, 0])
  // the guard over the wheel, the number on it
  wheelGuard(k, { z: Z, y: yy }); arcNumber(k, no, { z: Z, y: yy })
  // the lamp under its cover, the small lamp for the dark on the guard
  k.at(0, .94, 1.02, () => { headlamp(k, .09, { mask: true }) }); for (const s of [1, -1]) beam(k, [s * .085, .95, 1.0], [s * .085, .93, .875], .012, .035, { b: 0 }); k.at(0, .785, 1.03, () => { k.loft([{ y: -.022, p: oval(.064, .092, 14) }, { y: .004, p: oval(.074, .104, 14) }, { y: .026, p: oval(.062, .088, 14) }, { y: .038, p: oval(.034, .05, 14), hi: true }], { m: 'main', soft: true }); k.at(0, -.05, -.02, () => k.lathe([[.032, -.03], [.02, -.01], [.02, .04], [0, .04]], { n: 9 })); k.at(0, -.008, .1, () => brick(k, .07, .018, .012, { m: 'glass' })) }, [.12, 0, 0])
}

// Kettenkrad: half motorcycle, half tank: one front wheel in a long fork with handlebars, behind it a tub as narrow as a man on two tracks with overlapping wheels, the driver in its middle, a bench that looks back.
models['de-kettenkrad-sdkfz-2'] = {
  family: 'de-kettenkrad', real: true, paint: { main: '#bfa366', frame: '#3b332c', trim: '#d0a07d', panel: '#606855', metal: '#6d6f68', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' },
  build(rig, u) {
    const camo = [patches({ size: .95, cover: .3, seed: 9, long: 1.2 })]
    kettenGear(rig); roll(rig, [[0, WHEEL.z, WHEEL.r, WHEEL.w]], front, { steer: 9 })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => { body(k); k.at(0, Y - .004, 0, () => hood(k)); tail(k); fork(k) })))
    const tur = rig.node(null, [0, 0, 0])
    // the driver: field blouse and field cap of 1943, high boots, bare hands on both grips
    const g = rig.add('main', tur, k => real(k, () => inSlots(k, RIDER, () => figure(k, landser({ year: 43, rank: 1, who: 'd', beard: .5, cap: true, boots: 'boots', ammo: 'rifle', straps: false, hung: null, lap: .4, at: [0, .845, .115], tip: .04, lean: .16, look: .16, nod: -.02, arms: [1, -1].map(s => ({ at: [s * .35, 1.157, .583], bar: [-s * .82, .06, .44], elbow: [s * .15, -.8, .04], r: 2 })), legs: [1, -1].map(s => ({ at: [s * .14, .5, .5], shoe: false, knee: [s * .25, .6, 1], toe: [0, 0, 1] })) })))))
    rig.main = { ...g, mouth: [[0, 1.1 * M, .9 * M]] }
    return { tur }
  },
}
