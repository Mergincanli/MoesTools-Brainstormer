// The small tracked motorcycle of the German army, the Kettenkrad, and riders who sit: rider() is for every vehicle on which a man is seen.
import { oval, rect } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { gear, coat, patches } from './armour.js'
import { M, beam, bow, bent, box, brick, headlamp, panel, pipe, put, real, roll, seam, stencil, tire } from './rolling.js'
import { driveWheel } from './de-sdkfz-250.js'
import { wireMesh } from './de-leichter-spaehwagen.js'
import { coats, face, hand, helmets, trousers, wraps } from './people.js'

export const models = {}
const PI = Math.PI
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), R = ([x, y, z]) => [-x, y, z]
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 20, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ a man who sits
/** One unit of the man (people.js) in metres. */
const MAN = .1765
/** The middle joint of an arm or a leg from a to b with the lengths l1 and l2; it bends to pole. */
const joint = (a, b, l1, l2, pole) => { let d = sub(b, a), l = Math.hypot(...d); const n = d.map(v => v / l); if (l > l1 + l2 - .01) l = l1 + l2 - .01; const x = (l1 * l1 - l2 * l2 + l * l) / 2 / l, h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = unit(add(pole, n, -dot(pole, n))); return { mid: add(add(a, n, x), p, h), end: add(a, n, l) } }
/**
 * A man who sits, in metres (inside real). at: [x, y, z] the middle between his hips, about .11 over the seat; turn: which way he looks (0: forward); lean: how far he bends forward; look: how his head turns.
 * hands: [left, right], each { at, bar, back, elbow }: the middle of what he holds, the way of the bar, the way the back of the hand looks, where the elbow goes. feet: [left, right], each { at, toe, knee }: the ankle. Leave feet out when the legs are not seen (then the thighs go to knees: [left, right]).
 * coat, legs: from people.js; head(k): his head and what is on it. glove: the colour of the hands.
 */
export function rider(k, { at, turn = 0, lean = .12, look = 0, nod = 0, hands, feet, knees, coat: C, legs: L, head, glove = 'accent', chest, belt }) {
  const c = Math.cos(turn), s0 = Math.sin(turn), own = p => { const [x, y, z] = sub(p, at).map(v => v / MAN); return [x * c - z * s0, y, x * s0 + z * c] }, dir = ([x, y, z]) => [x * c - z * s0, y, x * s0 + z * c]
  const tip = ([x, y, z], a = lean) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)], waist = tip([0, .9, 0], lean * .6), up = p => add(waist, tip(p))
  const bone = (a, b, front, s, fn) => put(k, a, sub(a, b), () => k.at(0, 0, 0, fn, [0, 0, 0], [s, 1, 1]), front)
  k.at(...at, () => {
    k.at(...waist, () => { L.seat(k); const S = C.pelvis(k); belt?.(k, S) }, [lean * .6, 0, 0]); k.at(...waist, () => { const S = C.torso(k); chest?.(k, S) }, [lean, 0, 0]); k.at(...up([0, 2.5, .1]), () => head(k), [-.1 + nod, look, 0])
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const hip = [s * .52, 0, .05]
      if (feet) { const F = feet[i], a = own(F.at), J = joint(hip, a, 2.34, 2.16, dir(F.knee ?? [s * .25, .6, 1])), f = dir(F.toe ?? [0, 0, 1]); bone(hip, J.mid, [0, 1, .3], s, () => L.thigh(k, 2.34, s)); bone(J.mid, J.end, [0, .3, 1], s, () => L.shin(k, 2.16, s)); if (F.shoe !== false) put(k, J.end, unit(add([0, 1, 0], f, -f[1])), () => k.at(0, 0, 0, () => L.boot(k), [0, 0, 0], [s, 1, 1]), f) }
      else { const q = own(knees[i]), e = add(hip, unit(sub(q, hip)), 2.34); bone(hip, e, [0, 1, .3], s, () => L.thigh(k, 2.34, s)) }
      const H = hands[i], g = own(H.at), y = unit(dir(H.bar)), b = dir(H.back), x = unit(add(b, y, -dot(b, y))).map(v => v * s), z = cross(x, y), sh = up([s * 1.0, 1.83, -.02]), w = add(add(g, z, -.55), x, s * .12), J = joint(sh, w, 1.68, 1.5, dir(H.elbow ?? [s * .8, -.7, -.5]))
      bone(sh, J.mid, [0, .2, 1], s, () => C.upper(k, 1.68, s)); bone(J.mid, J.end, [0, 1, .4], s, () => C.fore(k, 1.5, s)); put(k, add(add(J.end, z, .55), x, -s * .12), y, () => k.at(0, 0, 0, () => hand(k, { m: glove }), [0, 0, 0], [s, 1, 1]), z)
    }
  }, [0, turn, 0], MAN)
}
/** Goggles pushed up on a helmet: a band around it and two glasses in front. For the option dress of a helmet. */
export const goggles = ({ band = 'frame', lens = 'metal', t = .62 } = {}) => (k, H) => {
  const p = a => { const n = H.normal(a, t); return add(H(a, t), n, .35) }
  k.tube(Array.from({ length: 13 }, (_, i) => p(i / 12 * PI * 2)), .85, { m: band, n: 4, step: 1 })
  for (const s of [1, -1]) { const a = s * .3, n = H.normal(a, t - .04); put(k, add(H(a, t - .04), n, .2), n, () => { k.lathe([[2.9, 0], [2.9, 1.1], [2.2, 1.6], [2.2, 1.1]], { m: band, n: 12, hi: [2] }); k.lathe([[2.3, 1.15], [0, 1.35]], { m: lens, n: 12 }) }) }
}
/** A German motorcyclist: field blouse, steel helmet, goggles, high boots. m: his cloth, skin, steel, leather: the slots for these. More goes to rider(). */
export const kradmelder = ({ m = 'panel', skin = 'trim', steel = 'metal', leather = 'frame', long = .75, glass = true, coat: c, ...more }) => ({
  coat: c ?? coats.feldbluse({ m, long, pockets: 2, piping: null, tabs: null, stud: 'metal' }), legs: trousers({ m, boots: { m: leather, cap: false, laces: false }, wear: wraps.jackboots({ m: leather }) }), glove: skin,
  head: k => { face(k, { m: skin, hair: leather }); helmets.stahlhelm(k, { m: steel, leather, dress: glass ? goggles({ band: leather, lens: 'glass' }) : undefined }) }, ...more,
})

// ================================================================ the vehicle. In metres: z = 0 is the middle of its length
const WHEEL = { z: 1.17, r: .335, w: .1 }, HALF = .412
/** One link: a cast frame with a rubber pad outside and a guide tooth inside. */
const link = (k, w, p) => { brick(k, w, .05, p * .5, { m: 'metal' }); for (const s of [1, -1]) k.at(s * w * .4, .01, 0, () => brick(k, w * .2, .075, p * .86, { m: 'metal', low: false })); k.at(0, .07, 0, () => brick(k, w * .56, .1, p * .62, { m: 'rubber', low: false })); k.at(0, -.06, 0, () => k.loft([{ y: -.09, p: rect(.03, p * .16) }, { y: .06, p: rect(.05, p * .5) }], { m: 'metal', top: false })) }
/** Oval openings around a disc. */
const hole = (k, n, r, x, ry, rz, from = 0) => k.one(() => ring(n, a => k.at(x, 0, 0, () => k.at(0, r, 0, () => lx(k, [[1, .002], [0, .002]], { n: 10, m: 'ink' }), [0, 0, 0], [1, ry, rz]), [a, 0, 0]), from))
const rubber = (k, r, x, w = .05) => { lx(k, [[r, x - w], [r, x], [r * .97, x + .005], [r * .88, x + .005]], { m: 'rubber', n: 20 }); lx(k, [[0, x - w * .9], [r * .98, x - w * .9]], { m: 'frame', n: 12 }) }
/** The outer road wheel: a pressed disc with six oval holes. */
const disc = (k, r) => { const x = .055; rubber(k, r, x); lx(k, [[r * .91, x + .003], [r * .87, x + .012], [r * .8, x + .002], [r * .34, x + .012], [r * .28, x + .024], [r * .16, x + .026], [r * .13, x + .05], [0, x + .05]], { m: 'main', hi: [0] }); hole(k, 6, r * .58, x + .008, r * .2, r * .15, .3) }
/** The inner one: six bent spokes between a rim and a long hub. */
const spokes = (k, r, x = .02, hub = .075) => { rubber(k, r, x); lx(k, [[r * .91, x + .003], [r * .87, x + .012], [r * .78, x + .006], [r * .76, x - .02]], { m: 'main', hi: [0] }); lx(k, [[r * .78, x - .012], [r * .2, x - .012]], { m: 'ink', n: 14 }); k.one(() => ring(6, a => k.at(0, 0, 0, () => k.at(x - .004, r * .52, 0, () => brick(k, .02, r * .62, r * .17, {})), [a, 0, 0]))); lx(k, [[r * .3, x - .01], [r * .28, x + .02], [r * .19, x + .024], [r * .15, x + hub * .85], [r * .1, x + hub], [0, x + hub]], { m: 'main', n: 14, hi: [3] }) }
/** The tracks: a drive wheel in front, four overlapping road wheels and an idler a side. */
export function kettenGear(rig) {
  const L = f => (k, q) => real(k, () => f(k, q / M)), m = a => a.map(v => v * M)
  return gear(rig, { half: HALF * M, w: .17 * M, pitch: .118 * M, in: .036 * M, sag: .01, rest: m([-.81, -.3]), link, road: [{ at: m([.05, -.57]), y: .285 * M, r: .212 * M, look: L((k, r) => spokes(k, r)) }, { at: m([-.27, -.83]), y: .285 * M, r: .212 * M, look: L(disc) }], sprocket: { at: m([.53, .33]), r: .2 * M, look: L((k, r) => driveWheel(k, r, { w: .13 })) }, idler: { at: m([-1.12, .35]), r: .188 * M, look: L((k, r) => spokes(k, r, .03, .05)) } })
}
/** The front wheel: a closed disc with ten ribs, the drum of the brake in its middle, the same from both sides. */
const front = (k, r, w) => { tire(k, r, w, { tread: 'block', rim: .74, n: 24 }); const q = r * .76, h = w / 2; for (const s of [1, -1]) k.at(0, 0, 0, () => { lx(k, [[q * .98, h * .72], [q * 1.02, h * .86], [q * .97, h * .9], [q * .92, h * .5], [q * .86, h * .34], [q * .3, h * .9], [q * .26, h * 1.05], [q * .14, h * 1.1], [q * .1, h * 1.5], [0, h * 1.5]], { m: 'main', n: 24, hi: [1] }); k.one(() => ring(10, a => k.at(0, 0, 0, () => beam(k, [h * .92, q * .32, 0], [h * .42, q * .84, 0], .012, .016, { up: [1, 0, 0], b: 0 }), [a, 0, 0]))) }, [0, 0, 0], [s, 1, 1]) }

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
    k.at(.4, .745, .84, () => { k.lathe([[0, -.05], [.024, -.045], [.03, -.01], [.03, .02], [.022, .028]], { axis: 'z', n: 10, soft: true }); k.lathe([[.022, .026], [0, .03]], { axis: 'z', n: 10, m: 'glass' }) })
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
  const low = [[.4, -.0], [.455, -.06], [.455, -.78]], top = [[.3, -.29], [.36, -.33], [.375, -.78]], h = .175, half = p => [...p, ...[...p].reverse().map(([x, z]) => [-x, z])]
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
  for (const s of [1, -1]) { panel(k, [...bow([z, y], r + h * 1.6, a0, a1, 7), ...bow([z, y], r + .002, a1, a0, 7)].map(([z, y]) => [s * .006, y, z]), { out: [s, 0, 0], th: .005, m: 'accent' }); const id = k.piece; [...no].forEach((x, i) => { const a = lerp(a0 - .08, a1 + .08, (s > 0 ? i : no.length - 1 - i) / (no.length - 1)), u = [0, Math.cos(a), Math.sin(a)]; put(k, [s * .009, y + Math.cos(a) * (r + h * .82), z + Math.sin(a) * (r + h * .82)], [s, 0, 0], () => stencil(k, x, h, { m: 'ink', on: id }), u) }) }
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
    pipe(k, [[0, 1.13, .775], [.1, 1.14, .775], [.2, 1.175, .73], [.29, 1.165, .62], [.35, 1.145, .5]], .0125, 'metal', 7); pipe(k, [[.312, 1.16, .582], [.36, 1.14, .47]], .02, 'rubber', 8); pipe(k, [[.29, 1.15, .65], [.35, 1.15, .6], [.39, 1.135, .5]], .007, 'metal', 5)
  })
  k.at(0, 0, 0, () => pipe(k, [[0, .62, .76], [0, 1.12, .76]], .032, 'main', 9)); k.at(0, 1.1, .79, () => box(k, .2, .05, .085, { b: .012 })); k.at(0, 1.13, .775, () => k.lathe([[.035, 0], [.035, .02], [.02, .03], [0, .032]], { n: 10, m: 'metal' }))
  // the spring
  k.at(0, .75, .865, () => k.lathe(Array.from({ length: 17 }, (_, i) => [i % 2 ? .046 : .03, i / 16 * .27]), { n: 10, m: 'frame' }), [-.3, 0, 0])
  // the guard over the wheel, the number on it
  wheelGuard(k, { z: Z, y: yy }); arcNumber(k, no, { z: Z, y: yy })
  // the lamp under its cover, the small lamp for the dark on the guard
  k.at(0, .94, 1.02, () => { headlamp(k, .09, { mask: true }) }); for (const s of [1, -1]) beam(k, [s * .085, .95, 1.0], [s * .085, .93, .875], .012, .035, { b: 0 }); k.at(0, .79, 1.0, () => { box(k, .09, .04, .12, { b: .012 }); k.at(0, -.035, .0, () => box(k, .03, .05, .04, { b: .006 })); k.at(0, -.004, .062, () => brick(k, .07, .018, .008, { m: 'glass' })) }, [.15, 0, 0])
}

// Kettenkrad: half motorcycle, half tank: one front wheel in a long fork with handlebars, behind it a tub as narrow as a man on two tracks with overlapping wheels, the driver in its middle, a bench that looks back.
models['de-kettenkrad-sdkfz-2'] = {
  family: 'de-kettenkrad', real: true, paint: { main: '#bfa366', frame: '#3b332c', trim: '#c58f6c', panel: '#5f6a4c', metal: '#6d6f68', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' },
  build(rig, u) {
    const camo = [patches({ size: .95, cover: .3, seed: 9, long: 1.2 })]
    kettenGear(rig); roll(rig, [[0, WHEEL.z, WHEEL.r, WHEEL.w]], front, { steer: 9 })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => { body(k); k.at(0, Y - .004, 0, () => hood(k)); tail(k); fork(k) })))
    const tur = rig.node(null, [0, 0, 0])
    const g = rig.add('main', tur, k => real(k, () => rider(k, kradmelder({ at: [0, .845, .06], lean: .22, look: .12, nod: -.02, hands: [1, -1].map(s => ({ at: [s * .336, 1.152, .525], bar: [-s * .4, 0, s * .9], back: [s * .25, 1, -.1], elbow: [s, -.6, -.4] })), feet: [1, -1].map(s => ({ at: [s * .14, .5, .5], shoe: false })) }))))
    rig.main = { ...g, mouth: [[0, 1.1 * M, .9 * M]] }
    return { tur }
  },
}
