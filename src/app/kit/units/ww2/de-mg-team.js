// German machine guns on the folding tripod, the Lafette, with their crew. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'
import { M, box, brick, pipe, put, real } from './rolling.js'
import { ammoBelt, guns } from './people.js'
import { crewman, landser, openCase, spare } from './de-grw-34.js'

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
/** The same box open, the ends of a belt folded in it. */
export const openBeltBox = (k, { m = 'rubber' } = {}) => openCase(k, .35, .165, .1, { m, inner: 'metal', lid: 2.3, lidH: .02, th: .008, inside: q => { for (const [z, y] of [[-.02, .15], [.024, .13]]) q.at(0, y, z, () => { brick(q, .32, .012, .03, { m: 'metal' }); q.one(() => { for (let i = 0; i < 13; i++) q.at(-.15 + i * .025, .008, 0, () => q.lathe([[.0085, -.034], [.0085, .012], [.004, .02], [0, .036]], { axis: 'z', n: 5, m: 'trim' })) }) }) } })
/** The case for spare barrels, lying along Z: a half round trough of sheet metal with a hinge, its strap around it. */
export const barrelCase = (k, { m = 'panel', l = .64 } = {}) => { k.at(0, .042, 0, () => { k.lathe([[0, -l / 2], [.036, -l / 2], [.042, -l / 2 + .008], [.042, l / 2 - .008], [.036, l / 2], [0, l / 2]], { axis: 'z', m, n: 12, hi: [1, 3] }); k.at(-.042, 0, 0, () => box(k, .01, .014, l * .96, { m, b: .002 })); k.one(() => { for (const z of [-.6, 0, .6]) k.at(0, 0, z * l / 2, () => k.lathe([[.043, -.012], [.046, -.009], [.046, .009], [.043, .012]], { axis: 'z', m: 'frame', n: 12 })) }) }) }

// The MG 42 as a heavy gun: a square jacket with long slots, a cone at the muzzle and a wooden butt, on a folding tripod with one leg in front that wears two leather cushions, two long legs behind and a post with a periscope. The gunner sits behind it, the loader lies at its left and guides the belt.
models['de-mg-42-tripod'] = {
  family: 'de-mg-team', real: true,
  paint: { main: '#7d836c', panel: '#b0945a', trim: '#d0a24a', frame: '#7c4a2c', metal: '#3f4144', rubber: '#5f6656', glow: '#fff0c4', accent: '#dfae88', ink: '#15120f', glass: '#d6e4df' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), G = LAFETTE.gun, f = LAFETTE.feed, BOX = [.5, 0, .3], out = ({ pack = 'rubber', ...o }) => landser({ gaiters: pack, bags: pack, ...o })
    const g = rig.add('main', tur, k => real(k, () => {
      lafette42(spare(k)); k.at(...G, () => inCm(k, () => guns.mg42.draw(k, { legs: 'shut' })))
      inCm(k, () => ammoBelt(k, [f, [.12, .62, .15], [.22, .53, .16], [.32, .36, .2], [.42, .22, .27], [BOX[0], .15, BOX[2]]].map(p => p.map(v => v * 100)), { step: 2.6, l: 7.4, side: -1 }))
    }))
    rig.add('turret', tur, k => real(k, () => crewman(k, out({
      pistol: true, at: [.0, .115, -.83], tip: -.1, lean: .5, look: .05, nod: .06, long: .7,
      legs: [{ at: [.56, .1, -.36], knee: [.6, 1, .1], toe: [.35, .12, 1] }, { at: [-.56, .1, -.34], knee: [-.6, 1, .1], toe: [-.35, .12, 1] }],
      arms: [{ at: LAFETTE.wheel, bar: [.35, .1, -1], back: [1, .3, .3], elbow: [1, -.7, 0], r: 3.4 }, { at: add(LAFETTE.trigger, [0, -.005, 0]), bar: [0, 1, .16], back: [-1, 0, -.2], elbow: [-1, -.7, 0], r: 1.7 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      crewman(k, out({
        at: [.74, .135, -.58], turn: -.28, tip: 1.48, lean: 1.12, twist: .1, look: -.35, nod: -.02, long: .7, bags: null, dress: null,
        legs: [{ at: [1.24, .085, -.96], knee: [1, -.12, .7], toe: [.8, -.1, -1] }, { at: [.84, .085, -1.32], knee: [-.8, -.2, .3], toe: [-.45, -.1, -1] }],
        arms: [{ at: [.52, .185, .27], bar: [1, -.1, .1], back: [.2, 1, -.4], elbow: [1, -.6, 0], r: 1.6 }, { at: [.27, .43, .165], bar: [0, .2, 1], back: [.5, -1, 0], elbow: [-.3, -1, .2], r: 2.4 }],
      }))
      k.at(...BOX, () => openBeltBox(k), [0, .1, 0]); k.at(.86, 0, .2, () => beltBox(k), [0, .6, 0]); k.at(-.6, 0, .2, () => barrelCase(k), [0, .2, 0])
    }))
    rig.main = { ...g, mouth: [[0, G[1] * M, (G[2] + .86) * M]] }
    return { tur }
  },
}
