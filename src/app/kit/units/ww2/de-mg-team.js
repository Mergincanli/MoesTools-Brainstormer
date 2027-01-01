// German machine guns on the folding tripod, the Lafette, with their crew. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'
import { M, box, brick, pipe, put, real } from './rolling.js'
import { ammoBelt, cm, guns, surf } from './people.js'
import { helmetBand } from './de-dress.js'
import { figure, landser, spare } from './de-grw-34.js'
import { posed } from './us-mortar.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
/** Runs fn in centimetres, for what comes from people.js. */
export const inCm = (k, fn) => k.at(0, 0, 0, fn, [0, 0, 0], .01)

/** Where the gun lies on the tripod: its trigger, on the line of the bore. */
export const LAFETTE = { gun: [0, .62, 0], feed: [.035, .625, .144], trigger: [-.075, .4, -.2], wheel: [.085, .37, -.2] }
/**
 * The Lafette 42 at the height for a man who sits: a cradle of two rails, one leg in front with two cushions, two long legs behind with a curved rail between them, on it the post with the hand wheel, the trigger grip and the periscope sight.
 * m: its paint, steel: bare metal, pad: the leather cushions. sight: the periscope.
 */
export function lafette42(k, { m = 'panel', steel = 'metal', pad = 'frame', sight = true } = {}) {
  const Y = LAFETTE.gun[1], P = [0, .475, .3], F = [0, .012, .64]
  // the cradle: two rails under the gun, a plate and a spring between them, clamps behind
  k.mirror(() => { k.at(.056, Y - .078, .05, () => box(k, .036, .034, .54, { m, b: .008 })); k.at(.056, Y - .078, -.2, () => box(k, .05, .05, .06, { m: steel, b: .006 })); k.at(.082, Y - .07, -.21, () => k.lathe([[0, 0], [.012, 0], [.012, .016], [0, .018]], { axis: 'x', m: steel, n: 8 })) })
  k.at(0, Y - .083, .27, () => box(k, .13, .03, .09, { m, b: .006 })); k.at(0, Y - .083, -.18, () => box(k, .11, .026, .06, { m, b: .005 })); k.at(0, Y - .05, .3, () => box(k, .05, .045, .03, { m: steel, b: .005 })); k.at(0, Y - .05, -.2, () => box(k, .05, .03, .03, { m: steel, b: .004 }))
  k.at(0, Y - .09, .04, () => { k.lathe([[0, 0], [.014, 0], [.014, .2], [0, .2]], { axis: 'z', m: steel, n: 8 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(0, 0, .015 + i * .028, () => k.lathe([[.014, -.007], [.021, 0], [.014, .007]], { axis: 'z', m: steel, n: 8 })) }) })
  // the joint in front, where all the legs meet
  k.at(...P, () => { k.lathe([[0, -.085], [.026, -.085], [.026, -.06], [.034, -.055], [.034, .055], [.026, .06], [.026, .085], [0, .085]], { axis: 'x', m, n: 12, hi: [2, 4] }); k.at(0, .035, -.01, () => box(k, .1, .05, .07, { m, b: .008 })) })
  // the front leg with its cushions, a clamp and the claw
  const n = unit(sub(F, P)), a = mix(P, F, .62); pipe(k, [P, a], .0195, m, 9); pipe(k, [mix(P, F, .6), mix(P, F, .97)], .015, m, 8); put(k, a, sub(P, F), () => { k.lathe([[.021, -.025], [.027, -.02], [.027, .02], [.021, .025]], { m, n: 10 }); pipe(k, [[.02, 0, 0], [.05, .004, 0], [.06, -.03, 0]], .006, steel, 6) })
  const up = [0, n[2], -n[1]]; for (const [t, w] of [[.21, .165], [.51, .15]]) put(k, add(mix(P, F, t), up, .036), up, () => { k.at(0, -.008, 0, () => k.loft([{ y: 0, p: rect(w - .012, .118, .012) }, { y: .008, p: rect(w, .13, .014) }, { y: .026, p: rect(w, .13, .014) }, { y: .034, p: rect(w - .02, .11, .012), hi: true }], { m: pad })); k.at(0, -.014, 0, () => brick(k, w * .7, .014, .06, { m: steel })) }, n.map(v => -v))
  const claw = (at, out) => k.at(...at, () => { k.at(0, 0, 0, () => k.loft([{ y: 0, p: rect(.05, .1, .016) }, { y: .012, p: rect(.06, .11, .02) }, { y: .03, p: rect(.03, .04, .01) }], { m }), [0, out, 0]) }); claw([F[0], 0, F[2] + .005], 0)
  // the legs behind: straight from the joint past the clamp on the curved rail to the ground
  const A = [.055, .465, .275], B = [.43, .012, -.5], q = mix(A, B, .54); k.mirror(() => {
    pipe(k, [A, q], .018, m, 9); pipe(k, [mix(A, B, .5), mix(A, B, .985)], .0145, m, 8); put(k, A, [1, 0, 0], () => k.lathe([[0, -.02], [.026, -.02], [.026, .02], [.018, .028], [0, .028]], { m: steel, n: 10 })); put(k, q, sub(A, B), () => { k.lathe([[.02, -.035], [.028, -.03], [.028, .03], [.02, .035]], { m, n: 10, hi: [1] }) })
    put(k, q, [0, 1, 0], () => { k.lathe([[.02, .01], [.02, .045], [.014, .05], [0, .05]], { m: steel, n: 8 }); pipe(k, [[-.03, .045, 0], [.03, .045, 0]], .008, steel, 6) }); put(k, mix(A, B, .74), sub(A, B), () => k.lathe([[.0155, -.012], [.02, -.01], [.02, .01], [.0155, .012]], { m, n: 8 })); claw([B[0], 0, B[2]], -.6)
    // the braces from the front leg to the rail
    pipe(k, [mix(P, F, .3), [.17, q[1] + .0, q[2] + .02]], .0105, m, 7)
  })
  // the curved rail and the post on it: sleeve, screw, bellows
  const R = t => { const x = lerp(-q[0], q[0], t); return [x, q[1] + .012, q[2] - .075 * (1 - (x / q[0]) ** 2)] }; for (const d of [0, .024]) pipe(k, Array.from({ length: 7 }, (_, i) => add(R(i / 6), [0, d, 0])), .0095, m, 6)
  const c = R(.5); k.at(c[0], 0, c[2], () => {
    k.at(0, c[1] + .012, 0, () => box(k, .1, .065, .065, { m, b: .01 })); k.lathe([[.03, c[1] + .03], [.034, c[1] + .045], [.034, c[1] + .1], [.024, c[1] + .11], [.024, c[1] + .16], [.036, c[1] + .165], [.036, Y - .13], [.024, Y - .12], [.024, Y - .08]], { m, n: 12, hi: [1, 5] }); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, c[1] + .175 + i * .02, 0, () => k.lathe([[.036, 0], [.039, .004], [.036, .008]], { m: steel, n: 12 })) })
    k.at(0, Y - .1, .03, () => box(k, .12, .03, .1, { m, b: .006 }))
  })
  // the hand wheel for the height at the left, the grip with the trigger at the right
  const W = LAFETTE.wheel, T = LAFETTE.trigger; put(k, W, [.35, .1, -1], () => { k.lathe([[0, -.09], [.013, -.09], [.013, -.01], [.036, -.008], [.04, .0], [.04, .018], [.034, .026], [0, .026]], { m: steel, n: 12, hi: [4] }); k.one(() => { for (let i = 0; i < 6; i++) { const g = i / 6 * PI * 2; k.at(Math.sin(g) * .039, .009, Math.cos(g) * .039, () => brick(k, .009, .02, .009, { m: steel }), [0, g, 0]) } }) })
  put(k, T, [0, 1, .16], () => { k.loft([{ y: -.06, p: rect(.026, .036, .008) }, { y: -.02, p: rect(.024, .034, .008) }, { y: .055, p: rect(.026, .036, .008) }], { m: steel }); k.at(0, .05, .03, () => box(k, .03, .03, .09, { m, b: .004 })); pipe(k, [[0, .035, .02], [0, .01, .036], [0, -.02, .034]], .005, steel, 5) })
  if (sight) k.at(.1, Y - .02, -.17, () => { box(k, .045, .04, .05, { m, b: .005 }); k.lathe([[.018, 0], [.018, .13], [.024, .135], [.024, .2], [.016, .205], [0, .205]], { m: steel, n: 10, hi: [3] }); k.at(0, .165, .012, () => box(k, .034, .04, .03, { m: steel, b: .004 })); k.at(0, .168, .028, () => brick(k, .02, .02, .003, { m: 'glass' })); k.at(0, .075, -.012, () => k.lathe([[0, 0], [.014, 0], [.014, -.04], [.019, -.045], [.019, -.06], [0, -.06]].reverse(), { axis: 'z', m: steel, n: 9 })); k.at(.02, .04, 0, () => k.lathe([[.016, 0], [.016, .02], [0, .022]], { axis: 'x', m: steel, n: 8 })) })
}
/** The steel box for 300 rounds of the MG 34 and MG 42, closed, with its handle; it stands along X. */
export const beltBox = (k, { m = 'rubber' } = {}) => { k.at(0, .09, 0, () => { box(k, .35, .18, .095, { m, b: .008 }); k.at(0, .078, 0, () => box(k, .36, .03, .105, { m, b: .006 })); for (const s of [1, -1]) for (const x of [-.09, .09]) k.at(x, -.02, s * .048, () => box(k, .1, .09, .006, { m, b: .002 })) }); pipe(k, [[-.05, .183, 0], [-.045, .205, 0], [.045, .205, 0], [.05, .183, 0]], .006, 'metal', 6); k.at(.178, .13, 0, () => box(k, .012, .07, .03, { m: 'metal', b: .002 })) }
/** The same box open, as it stands beside the gun: its narrow lid hangs on a short end and lies folded back on the ground, the belt lies in folds, the rounds across the box. */
export const openBeltBox = (k, { m = 'rubber' } = {}) => {
  const w = .35, h = .165, l = .1, t = .008; k.at(0, t / 2, 0, () => brick(k, w, t, l, { m: 'metal' })); for (const s of [1, -1]) { k.at(s * (w - t) / 2, h / 2, 0, () => brick(k, t, h, l, { m })); k.at(0, h / 2, s * (l - t) / 2, () => brick(k, w, h, t, { m })); for (const x of [-.09, .09]) k.at(x, h * .45, s * .052, () => brick(k, .1, .09, .005, { m })) }
  k.at(-w / 2 - .006, h * .78, 0, () => brick(k, .012, .06, .03, { m: 'metal' })); for (const [z, y] of [[-.02, .15], [.024, .13]]) k.at(0, y, z, () => { brick(k, w * .94, .012, .03, { m: 'metal' }); k.one(() => { for (let i = 0; i < 13; i++) k.at(-.15 + i * .025, .008, 0, () => k.lathe([[.0085, -.034], [.0085, .012], [.004, .02], [0, .036]], { axis: 'z', n: 5, m: 'trim' })) }) })
  k.at(w / 2, h - .004, 0, () => { k.at(w / 2 + .01, .006, 0, () => { brick(k, w, .012, l + .006, { m: 'metal' }); k.at(0, -.012, 0, () => brick(k, w + .006, .014, l + .01, { m })); k.one(() => { for (const s of [1, -1]) k.at(0, .012, s * l * .5, () => brick(k, w, .016, .006, { m })) }) }) }, [0, 0, -.44])
}
/** The case for spare barrels, lying along Z: a half round trough of sheet metal with a hinge, its strap around it. */
export const barrelCase = (k, { m = 'panel', l = .64 } = {}) => { k.at(0, .042, 0, () => { k.lathe([[0, -l / 2], [.036, -l / 2], [.042, -l / 2 + .008], [.042, l / 2 - .008], [.036, l / 2], [0, l / 2]], { axis: 'z', m, n: 12, hi: [1, 3] }); k.at(-.042, 0, 0, () => box(k, .01, .014, l * .96, { m, b: .002 })); k.one(() => { for (const z of [-.6, 0, .6]) k.at(0, 0, z * l / 2, () => k.lathe([[.043, -.012], [.046, -.009], [.046, .009], [.043, .012]], { axis: 'z', m: 'frame', n: 12 })) }) }) }

// ================================================================ the older pair
/** The Lafette 34 set low, for a man who lies: places of the gun (its trigger, on the line of the bore), the feed, the grip with the trigger, the wheel for the height, the eyepiece of the sight. */
export const LAFETTE34 = { gun: [0, .375, 0], feed: [.035, .385, .09], trigger: [-.07, .19, -.2], wheel: [.1, .195, -.21], eye: [.085, .5, -.31] }
/**
 * The Lafette 34 folded down to its low place: the leg in front reaches far under the muzzle with its two padded leather cushions, the legs behind lie flat with a curved rail between them, on it the short post with the wheel and the trigger grip. At the left rear the prism sight for the 34: a square foot, a short telescope on top, a rubber cup for the eye..
 * m: its paint, steel: bare metal, pad: the cushions.
 */
export function lafette34(k, { m = 'panel', steel = 'metal', pad = 'frame', sight = true } = {}) {
  const Y = LAFETTE34.gun[1], P = [0, Y - .145, .3], F = [0, .012, .845], rod = (pts, o) => k.lathe(pts, { m: steel, n: 8, ...o })
  // the cradle: two rails, the plate between them, the long spring, a clamp for the gun at each end
  k.mirror(() => { k.at(.054, Y - .075, .05, () => box(k, .032, .04, .6, { m, b: .008 })); k.at(.058, Y - .04, .325, () => box(k, .018, .07, .035, { m, b: .005 })); k.at(.058, Y - .045, -.215, () => box(k, .022, .07, .06, { m, b: .006 })); k.at(.07, Y - .03, -.215, () => rod([[.012, 0], [.012, .016], [0, .018]], { axis: 'x' })) })
  k.at(0, Y - .088, .3, () => box(k, .13, .03, .1, { m, b: .006 })); k.at(0, Y - .088, -.2, () => box(k, .12, .03, .08, { m, b: .006 })); k.at(.075, Y - .02, .325, () => box(k, .02, .025, .05, { m: steel, b: .004 }))
  k.at(0, Y - .09, .02, () => { rod([[.013, -.18], [.013, .24]], { axis: 'z' }); k.one(() => { for (let i = 0; i < 9; i++) rod([[.013, .01 + i * .024], [.021, .018 + i * .024], [.013, .026 + i * .024]], { axis: 'z' }) }) })
  // the joint in front where the legs meet, with the two short sockets that look up
  k.at(...P, () => { k.lathe([[0, -.09], [.028, -.09], [.028, -.06], [.036, -.055], [.036, .055], [.028, .06], [.028, .09], [0, .09]], { axis: 'x', m, n: 12, hi: [2, 4] }); k.at(0, .035, -.01, () => box(k, .1, .05, .07, { m, b: .008 })) }); k.mirror(() => pipe(k, [[.05, P[1] + .01, P[2] + .01], [.056, P[1] + .075, P[2] + .06]], .018, m, 9))
  // the leg in front: a tube, the thinner one that slides in it, two cushions of leather, the claw
  const n = unit(sub(F, P)), up = [0, n[2], -n[1]], a = mix(P, F, .64); pipe(k, [P, a], .0195, m, 9); pipe(k, [mix(P, F, .62), mix(P, F, .97)], .0145, m, 8); put(k, a, sub(P, F), () => { k.lathe([[.021, -.025], [.027, -.02], [.027, .02], [.021, .025]], { m, n: 10 }); pipe(k, [[.02, 0, 0], [.05, .004, 0], [.06, -.03, 0]], .006, steel, 6) })
  for (const [t, w] of [[.24, .165], [.52, .155]]) put(k, add(mix(P, F, t), up, .034), up, () => { k.at(0, -.01, 0, () => k.loft([{ y: 0, p: rect(w - .01, .118, .014) }, { y: .01, p: rect(w, .13, .02) }, { y: .03, p: rect(w - .004, .126, .02) }, { y: .042, p: rect(w - .03, .098, .02), hi: true }], { m: pad })); k.at(0, -.015, 0, () => brick(k, w * .7, .014, .06, { m: steel })) }, n.map(v => -v))
  const claw = (x, z, out) => k.at(x, 0, z, () => k.loft([{ y: 0, p: rect(.05, .1, .016) }, { y: .012, p: rect(.06, .11, .02) }, { y: .03, p: rect(.03, .04, .01) }], { m }), [0, out, 0]); claw(0, F[2] + .005, 0)
  // the legs behind and the braces to them
  const A = [.056, P[1] - .008, P[2] - .025], B = [.43, .012, -.4], q = mix(A, B, .56); k.mirror(() => {
    pipe(k, [A, q], .018, m, 9); pipe(k, [mix(A, B, .54), mix(A, B, .985)], .0145, m, 8); put(k, A, [1, 0, 0], () => k.lathe([[0, -.02], [.026, -.02], [.026, .02], [.018, .028], [0, .028]], { m: steel, n: 10 })); put(k, q, sub(A, B), () => k.lathe([[.02, -.035], [.028, -.03], [.028, .03], [.02, .035]], { m, n: 10, hi: [1] }))
    put(k, q, [0, 1, 0], () => { rod([[.02, .01], [.02, .04], [.014, .046], [0, .046]]); pipe(k, [[-.03, .04, 0], [.03, .04, 0]], .008, steel, 6) }); claw(B[0], B[2], -.7); pipe(k, [mix(P, F, .26), [.18, q[1], q[2] + .03]], .0105, m, 7)
  })
  // the curved rail, on it the short post
  const R = t => { const x = lerp(-q[0], q[0], t); return [x, q[1] + .012, q[2] - .09 * (1 - (x / q[0]) ** 2)] }; for (const d of [0, .022]) pipe(k, Array.from({ length: 7 }, (_, i) => add(R(i / 6), [0, d, 0])), .0095, m, 6)
  const c = R(.5); k.at(c[0], 0, c[2], () => { k.at(0, c[1] + .012, 0, () => box(k, .11, .06, .07, { m, b: .01 })); k.lathe([[.036, c[1] + .03], [.036, c[1] + .07], [.026, c[1] + .075], [.026, Y - .1]], { m, n: 12, hi: [1] }); k.at(0, Y - .118, -.012, () => box(k, .13, .04, .09, { m, b: .008 })) })
  // the wheel at the left, the grip with the trigger at the right
  const W = LAFETTE34.wheel, T = LAFETTE34.trigger; put(k, W, [1, .1, -.35], () => { k.lathe([[0, -.05], [.013, -.05], [.013, -.012], [.038, -.01], [.042, 0], [.042, .016], [.036, .024], [0, .024]], { m: steel, n: 12, hi: [4] }); k.one(() => { for (let i = 0; i < 6; i++) { const g = i / 6 * PI * 2; k.at(Math.sin(g) * .041, .008, Math.cos(g) * .041, () => brick(k, .009, .018, .009, { m: steel }), [0, g, 0]) } }) })
  put(k, T, [0, 1, .16], () => { k.loft([{ y: -.06, p: rect(.026, .036, .008) }, { y: -.02, p: rect(.024, .034, .008) }, { y: .05, p: rect(.026, .036, .008) }], { m: steel }); k.at(.004, .055, .03, () => box(k, .034, .034, .1, { m, b: .004 })); pipe(k, [[0, .035, .02], [0, .01, .036], [0, -.02, .034]], .005, steel, 5) })
  // the sight
  if (sight) { const E = LAFETTE34.eye; k.at(E[0], 0, -.19, () => {
    k.at(0, Y - .035, 0, () => box(k, .05, .06, .07, { m, b: .006 })); k.at(.002, Y + .035, .002, () => box(k, .036, .09, .055, { m, b: .006 })); k.at(.03, Y + .02, .004, () => rod([[.019, 0], [.019, .012], [0, .014]], { axis: 'x', n: 10 })); k.at(.004, E[1] - .035, .006, () => box(k, .046, .028, .06, { m, b: .005 }))
    k.at(0, E[1], 0, () => { k.lathe([[0, -.076], [.013, -.076], [.013, -.104], [.024, -.118], [.0255, -.114], [.017, -.09], [.017, -.06], [.022, -.056], [.022, -.03], [.0275, -.026], [.0275, .038], [.023, .042], [.023, .058], [.018, .058], [.018, .05]], { axis: 'z', m: steel, n: 12, hi: [8] }); k.at(0, 0, .052, () => k.lathe([[.018, 0], [0, .001]], { axis: 'z', m: 'glass', n: 10 })); k.at(.026, 0, .006, () => rod([[.015, 0], [.015, .014], [0, .016]], { axis: 'x', n: 10 })); k.at(0, .026, .006, () => rod([[.012, 0], [.012, .012], [0, .014]], { n: 8 })) })
  }) }
}
/** Field glasses 6 x 30 at the eyes of a man, in the centimetres of his head: draw it at his eyes. m: black, strap: the leather around his neck. */
export const glassesUp = (k, { m = 'metal', strap = 'frame' } = {}) => {
  const turn = (x, pts, o) => k.at(x, 0, 0, () => k.lathe(pts, { axis: 'z', m, n: 10, ...o }))
  k.mirror(() => { turn(3.2, [[1.5, 1], [1.7, .8], [1.9, 1.2], [1.6, 1.8], [1.35, 2.2], [1.35, 4]]); k.at(4.1, -.2, 6.3, () => k.loft([-2.3, -1.9, 1.9, 2.3].map((z, i) => ({ y: z, p: rect(4.6 - (i % 3 ? 0 : .5), 5 - (i % 3 ? 0 : .5), 1.4) })), { m }), [PI / 2, 0, 0]); turn(5, [[1.75, 8.4], [1.75, 11], [2.1, 11.3], [2.1, 13], [1.8, 13], [1.8, 12.4]]); k.at(5, 0, 12.4, () => k.lathe([[1.8, 0], [0, .1]], { axis: 'z', m: 'glass', n: 10 })); k.tube([[6.4, -1.6, 5], [8.2, -8, 4.4], [7.4, -14, -1]], .4, { m: strap, n: 4, step: 3 }) })
  k.lathe([[0, 3.6], [.8, 3.6], [.8, 9.2], [0, 9.3]], { axis: 'z', m, n: 8 }); for (const z of [4.6, 8]) k.at(0, 0, z, () => k.box(4.4, .8, .9, { m, b: .15 }))
}

// The MG 42 as a heavy gun: a square jacket with long slots, a cone at the muzzle and a wooden butt, on a folding tripod with one leg in front that wears two leather cushions, two long legs behind and a post with a periscope.
// A machine gun company in the summer of 1944: the gunner sits behind it with his eye at the periscope, the elbows on his thighs, a hand on the wheel for the height and one on the trigger. The loader kneels at its left in rolled sleeves and lifts the belt out of its box into the feed.
models['de-mg-42-tripod'] = {
  family: 'de-mg-team', real: true,
  paint: { main: '#767b69', panel: '#626652', trim: '#bd9f5e', frame: '#7a482c', metal: '#38393b', rubber: '#8a7d6c', glow: '#fff0c4', accent: '#d9a986', ink: '#15120f', glass: '#d6e4df' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), G = LAFETTE.gun, f = LAFETTE.feed, BOX = [.46, 0, .36]
    // the belt: out of the box, over the left hand of the loader, through his right one into the feed
    const way = [f, [.1, .615, .155], [.19, .6, .18], [.27, .6, .22], [.33, .54, .26], [.38, .4, .3], [.42, .24, .34], [BOX[0], .15, BOX[2]]]
    const g = rig.add('main', tur, k => real(k, () => {
      lafette42(spare(k), { m: 'trim', pad: 'frame' }); k.at(...G, () => inCm(k, () => guns.mg42.draw(k, { legs: 'shut' })))
      inCm(k, () => ammoBelt(k, way.map(p => p.map(v => v * 100)), { step: 2.6, l: 7.4, side: -1 }))
    }))
    rig.add('turret', tur, k => real(k, () => figure(k, landser({
      who: 'c', beard: .6, moustache: true, rank: 2, ammo: 'mg', dress: (q, H) => helmetBand(q, H, { leaves: null }), hung: { spade: false, tin: false, swing: -.5 },
      at: [.085, .125, -.665], tip: -.05, lean: 1.02, side: -.1, twist: .05, look: -.02, nod: .06, floor: 0,
      legs: [{ at: [.56, .106, -.3], knee: [.5, 1, .1], toe: [.4, 0, 1] }, { at: [-.55, .106, -.27], knee: [-.5, 1, .1], toe: [-.4, 0, 1] }],
      arms: [{ at: LAFETTE.wheel, bar: [.35, .1, -1], elbow: [1, -.8, 0], r: 3.4 }, { at: add(LAFETTE.trigger, [0, -.005, 0]), bar: [0, 1, .16], elbow: [-1, -.8, 0], r: 1.7, way: 'trigger' }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      figure(k, landser({
        who: 'd', beard: .4, rolled: true, dress: (q, H) => helmetBand(q, H, { leaves: 'panel' }), hung: { bottle: false },
        at: [.72, .33, .02], turn: -1.15, tip: .1, lean: .3, twist: .1, look: .12, nod: .16,
        legs: [{ at: [.36, .106, .1], knee: [-.6, 1, .2], toe: [-1, 0, .3] }, { down: [-.8, .4], shin: [1, -.2], dug: true }],
        arms: [{ at: [.31, .555, .235], bar: [0, .3, 1], elbow: [.6, -1, .3], r: 1.5, way: 'open' }, { at: [.15, .6, .17], bar: [0, .2, 1], elbow: [.2, -1, -.6], r: 1.6 }],
      }))
      k.at(...BOX, () => openBeltBox(k, { m: 'panel' }), [0, .1, 0]); k.at(.9, 0, .42, () => beltBox(k, { m: 'panel' }), [0, .6, 0]); k.at(-.7, 0, .34, () => barrelCase(k, { m: 'panel' }), [0, .12, 0])
    }))
    rig.main = { ...g, mouth: [[0, G[1] * M, (G[2] + .86) * M]] }
    return { tur }
  },
}

// The MG 34 as a heavy gun: a slim round jacket full of round holes, a butt that spreads like a fish tail, on the Lafette 34 set low, with the prism sight at its left rear.
// A machine gun company in the north of Russia, August 1941: blouses with pleated pockets, marching boots, bare helmets. The gunner lies between the legs of the tripod on his elbows, his eye at the sight, one hand on the wheel for the height and one at the trigger. The gun leader kneels upright at his left and looks for the target through his field glasses.
models['de-mg-34-tripod'] = {
  family: 'de-mg-team', real: true,
  paint: { main: '#6f7767', panel: '#5b615c', trim: '#bd9f5e', frame: '#5e3a28', metal: '#36373b', rubber: '#857866', glow: '#fff0c4', accent: '#d6a481', ink: '#15120f', glass: '#8c9ea1' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), G = LAFETTE34.gun, BOX = [.4, 0, .2]
    const way = [LAFETTE34.feed, [.09, .385, .095], [.17, .375, .105], [.25, .33, .125], [.32, .26, .15], [BOX[0] - .04, .2, .18], [BOX[0], .15, BOX[2]]]
    const g = rig.add('main', tur, k => real(k, () => {
      lafette34(spare(k)); k.at(...G, () => inCm(k, () => guns.mg34.draw(k, { legs: 'shut' })))
      inCm(k, () => ammoBelt(k, way.map(p => p.map(v => v * 100)), { step: 2.6, l: 7.4, side: -1 }))
    }))
    rig.add('turret', tur, k => real(k, () => {
      const L = landser({ year: 40, boots: 'boots', who: 'b', beard: .5, ammo: 'mg', hung: { spade: false } })
      posed(k, { ...L, legsOf: { ...L.trousers, cloth: 'main' },
        at: [.12, .13, -.98], turn: 0, tip: 1.42, lean: .885, look: 0, nod: .1,
        legs: [{ at: [.46, .07, -1.73], knee: [1, -.1, 0], toe: [.75, -.12, -1], up: [0, -1, 0] }, { at: [-.2, .07, -1.77], knee: [-1, -.1, .1], toe: [-.6, -.12, -1], up: [0, -1, 0] }],
        arms: [{ at: LAFETTE34.wheel, bar: [1, .1, -.35], on: [.37, .05, -.5], r: 3.4 }, { at: LAFETTE34.trigger, bar: [0, 1, .16], on: [-.15, .05, -.53], r: 1.7, way: 'trigger' }],
      })
      // the seat of his trousers between the thighs, which shows because he lies
      for (const s of [1, -1]) surf(k, (p, q) => { const a = p * PI, v = q * 2 * PI, r = Math.sin(a); return [.12 + s * .073 + Math.cos(v) * r * .1, .145 + Math.sin(v) * r * .09, -1.01 - Math.cos(a) * .125] }, { m: 'main', ps: 7, qs: 14, id: 63, turn: true })
    }))
    rig.add('body', tur, k => real(k, () => {
      const L = landser({
        year: 40, boots: 'boots', who: 'd', beard: .7, rank: 2, ammo: 'pistol',
        at: [.86, .46, -.62], turn: -.1, tip: 0, lean: -.02, look: .1, nod: 0,
        legs: [{ down: [.35, 1], shin: [.1, -1], dug: true }, { down: [-.5, .5], shin: [-.12, -1], dug: true }],
        arms: [{ at: [.924, 1.177, -.499], bar: [0, .05, 1], elbow: [.8, -1, .3], r: 2.4 }, { at: [.798, 1.177, -.499], bar: [0, .05, 1], elbow: [-.8, -1, .3], r: 2.4 }],
      }), face = L.head
      posed(k, { ...L, legsOf: { ...L.trousers, cloth: 'main' }, head: k => { face(k); cm(k, () => k.at(0, 13.5, 8.4, () => glassesUp(k))) } })
      k.at(...BOX, () => openBeltBox(k, { m: 'panel' }), [0, .1, 0]); k.at(.72, 0, -.01, () => beltBox(k, { m: 'panel' }), [0, -.08, 0])
    }))
    rig.main = { ...g, mouth: [[0, G[1] * M, (G[2] + .86) * M]] }
    return { tur }
  },
}
