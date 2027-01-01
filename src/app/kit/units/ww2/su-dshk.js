// The large machine gun DShK of 1938 on its low mount with two wheels, with its crew. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { M, beam, bent, box, brick, panel, pipe, put } from './rolling.js'
import { openCase, spare } from './de-grw-34.js'
import { dyed, lay } from './people.js'
import { posed } from './us-mortar.js'
import { capeRoll, drumPouch, spade, ssh40, tunic43 } from './su-dress.js'
import { inRed, ivan } from './su-maxim.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const curve = (P, t) => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }

// ================================================================ the weapon
/** How it lies: the bore y high over the trunnion, the pivot on which it nods, by how much it is raised; at(p) brings a place of the gun to its place on the ground. */
const UP = .05, PIVOT = [0, .405, -.02], BORE = .555
const at = ([x, y, z]) => { const c = Math.cos(UP), s = Math.sin(UP), h = BORE + y - PIVOT[1], q = z - PIVOT[2]; return [x, PIVOT[1] + h * c + q * s, PIVOT[2] + q * c - h * s] }
/** Where the crew takes hold: the two grips (x to each side), the way they stand, the mouth of the feed at the left, the muzzle, the seat. */
export const DSHK = { up: UP, grip: at([.078, -.018, -.515]), way: [0, Math.cos(UP), -Math.sin(UP)], feed: at([.062, .012, -.2]), sight: at([0, .16, -.345]), muzzle: at([0, 0, 1.12]), seat: [0, .185, -.86] }
/** The gun, its bore at y = 0, its trunnions at z = 0: a barrel with rings close together, a gas tube below, a tall front sight, a thin disc and the hollow bulb of the brake; a long black receiver with the round cover of the feed drum on top, a sheet that throws the cases down, two wooden grips on hoops. m: steel, wood, bare: worn steel. brake: 'bulb' (as made until the war's middle) or 'cage' (later). */
export function dshk(k, { m = 'metal', wood = 'frame', bare = 'trim', brake = 'bulb' } = {}) {
  const turn = (P, n = 12, o = {}) => k.lathe(P, { axis: 'z', m, n, ...o })
  // the barrel: rings, a smooth collar, a few rings more, a sleeve that carries the sight, the slimmer end
  const R = (a, b, n, r = .0305) => { const p = (b - a) / n, L = []; for (let i = 0; i < n; i++) { const z = a + i * p; L.push([.0225, z], [r - i * .00006, z + p * .2], [r - i * .00006, z + p * .72]) } return L }
  k.one(() => { turn([[.0225, .118], ...R(.12, .61, 25), [.0225, .61]], 7); turn([...R(.644, .706, 4, .0285), [.0225, .706]], 7) })
  turn([[.0225, .606], [.029, .609], [.0305, .612], [.0305, .64], [.029, .643], [.0225, .646]], 10, { hi: [1] }); turn([[.024, .702], [.0275, .706], [.029, .71], [.0285, .8], [.0275, .856], [.0195, .862], [.0185, 1.012]], 10, { hi: [1] })
  // the collar and the lug below it hold the gas tube; its regulator ends in a toothed knob
  k.at(0, -.056, 0, () => { turn([[.0145, .1], [.0145, .612], [.0185, .616], [.0185, .636], [.013, .64], [.013, .662], [.0185, .666], [.0185, .75], [.0155, .754], [.0155, .772]], 8); k.one(() => { turn([[.0145, .772], [.0165, .775], [.0165, .794], [.009, .798], [0, .798]], 8); ring(6, a => k.at(Math.sin(a) * .0165, Math.cos(a) * .0165, .785, () => brick(k, .006, .006, .02, { m }), [0, 0, -a])) }) })
  k.at(0, -.03, .626, () => box(k, .024, .036, .03, { m })); k.at(0, -.03, .735, () => box(k, .02, .036, .034, { m }))
  // the tall front sight on its saddle, with two ears
  k.at(0, .024, .81, () => { k.loft([{ y: 0, p: rect(.03, .075) }, { y: .012, p: rect(.022, .06) }, { y: .03, p: rect(.014, .026) }, { y: .066, p: rect(.013, .02) }], { m }); k.at(0, .078, -.002, () => { box(k, .024, .028, .022, { m }); for (const s of [1, -1]) k.at(s * .0125, .024, 0, () => k.loft([{ y: -.012, p: rect(.005, .024) }, { y: .01, p: rect(.005, .022) }, { y: .02, p: rect(.005, .012) }], { m }), [0, 0, -s * .1]); k.at(0, .02, 0, () => brick(k, .0035, .024, .004, { m })) }) }, [-.12, 0, 0])
  if (brake === 'bulb') {
    turn([[.0185, .965], [.024, .967], [.024, .974], [.055, .976], [.056, .978], [.055, .98], [.022, .982], [.022, 1.006], [.0185, 1.01]], 15, { hi: [4] })
    k.one(() => ring(4, a => beam(k, [Math.sin(a) * .0165, Math.cos(a) * .0165, 1.0], [Math.sin(a) * .033, Math.cos(a) * .033, 1.074], .016, .005, { m, up: [Math.sin(a), Math.cos(a), 0], b: 0 }), PI / 4)); turn([[.0125, 1.012], [0, 1.014]], 10, { m: 'ink' })
    turn([[.02, 1.062], [.036, 1.058], [.042, 1.068], [.0445, 1.084], [.0415, 1.102], [.032, 1.115], [.018, 1.121], [.013, 1.12]], 12, { soft: true }); turn([[.013, 1.1202], [0, 1.119]], 12, { m: 'ink' }); turn([[0, 1.066], [.036, 1.062]].reverse(), 12, { m })
  } else { turn([[.0185, 1.0], [.027, 1.006], [.027, 1.03], [.02, 1.034], [.02, 1.066], [.03, 1.07], [.031, 1.082], [.02, 1.088], [.02, 1.098], [.0125, 1.1]], 14); k.one(() => ring(6, a => k.at(Math.sin(a) * .028, Math.cos(a) * .028, 1.05, () => brick(k, .008, .006, .05, { m }), [0, 0, -a]))); turn([[.0125, 1.1002], [0, 1.098]], 10, { m: 'ink' }) }
  // the receiver: a long slab, higher in front where the barrel is wedged in, a round neck before it
  turn([[.03, .055], [.034, .068], [.031, .112], [.031, .122], [.0225, .124]], 16, { hi: [2] }); k.at(0, -.022, -.19, () => box(k, .078, .094, .5, { m, b: .009 })); k.at(0, .034, .012, () => box(k, .07, .034, .12, { m, b: .009 })); panel(k, [[-.035, .05, .07], [.035, .05, .07], [.028, .02, .1], [-.028, .02, .1]], { out: [0, 1, 1], th: .01, m })
  k.at(0, .054, .02, () => { box(k, .02, .008, .05, { m }); k.at(0, .006, -.012, () => k.lathe([[0, -.022], [.007, -.02], [.007, .02], [0, .022]], { axis: 'x', m, n: 8 })) }); k.one(() => { for (const s of [1, -1]) for (const [y, z, r] of [[.002, .035, .012], [-.05, .03, .007], [-.048, -.4, .007], [.0, -.4, .007], [-.05, -.1, .006]]) put(k, [s * .039, y, z], [s, 0, 0], () => k.lathe([[r, 0], [r, .003], [r * .6, .005], [0, .005]], { m, n: 8 })) })
  // the cover of the feed drum: a round hood, wide over the drum, narrower and open in front
  const hood = (r, w, low) => [[-w, low], ...Array.from({ length: 9 }, (_, i) => { const a = lerp(-PI / 2, PI / 2, i / 8); return [Math.sin(a) * w, .016 + Math.cos(a) * r] }), [w, low]].map(([x, y]) => [x, -y])
  put(k, [0, 0, 0], [0, 0, 1], () => { k.loft([[-.318, .04, .046, .008], [-.306, .056, .054, -.012], [-.29, .062, .057, -.018], [-.145, .062, .057, -.018], [-.115, .046, .0445, -.002], [-.03, .044, .043, -.002]].map(([y, r, w, l]) => ({ y, p: hood(r, w, l) })), { m }) }, [0, -1, 0])
  k.at(0, .018, -.0295, () => turn([[.037, 0], [.034, .004], [.013, .004], [.013, .012], [0, .012]], 14, { m: 'ink' })); k.one(() => ring(5, a => k.at(Math.sin(a) * .024, .018 + Math.cos(a) * .024, -.0265, () => turn([[.0075, 0], [0, .003]], 6, { m: bare })))); k.at(0, .022, -.017, () => k.lathe([[0, -.052], [.006, -.05], [.006, .05], [0, .052]], { axis: 'x', m, n: 7 })); for (const s of [1, -1]) k.at(s * .047, .022, -.017, () => k.lathe([[0, -.007], [.0095, -.007], [.0095, .007], [0, .007]], { axis: 'x', m, n: 6 }))
  k.one(() => { for (const s of [1, -1]) for (const z of [-.29, -.265]) { const a = s * .75; put(k, [Math.sin(a) * .057, .016 + Math.cos(a) * .062, z], [Math.sin(a), Math.cos(a), 0], () => k.lathe([[.005, 0], [.003, .0025], [0, .003]], { m: bare, n: 6 })) } })
  // the mouth of the feed at the left, the plate where the links fall out at the right
  k.at(.052, .0, -.2, () => { box(k, .03, .012, .17, { m }); for (const z of [-.082, .082]) k.at(.0, .012, z, () => brick(k, .03, .026, .006, { m })) }); k.at(-.046, -.012, -.2, () => brick(k, .018, .024, .12, { m }))
  // below: the pointed sheets that throw the empty cases down
  for (const s of [1, -1]) panel(k, [[s * .03, -.066, -.13], [s * .03, -.066, -.255], [s * .026, -.125, -.275], [s * .022, -.18, -.262], [s * .024, -.12, -.19]].reverse(), { out: [s, 0, 0], th: .003, m }); panel(k, [[.03, -.066, -.13], [-.03, -.066, -.13], [-.022, -.18, -.262], [.022, -.18, -.262]], { out: [0, -.4, 1], th: .003, m })
  // right: the round end of the handle that cocks it on its long rail
  k.at(-.042, -.052, -.055, () => { put(k, [0, 0, 0], [-1, 0, 0], () => k.lathe([[.009, 0], [.009, .012], [.0165, .014], [.0165, .032], [.012, .035], [.0095, .03], [0, .03]], { m, n: 12 })) }); pipe(k, [[-.03, -.078, -.41], [-.03, -.078, -.02]], .006, m, 6); k.at(0, -.076, -.36, () => box(k, .05, .026, .07, { m }))
  // its cradle: a long block below, two arms that clamp its trunnions, the eye of the pivot
  k.at(0, -.102, .055, () => box(k, .08, .03, .2, { m, b: .009 })); k.at(0, -.1, .165, () => box(k, .05, .026, .03, { m })); fin(k, [[-.05, -.15], [-.05, -.112], [.14, -.112], [.14, -.128], [.03, -.15], [.012, -.178], [-.03, -.182]], .092, { m, b: .003 })
  for (const s of [1, -1]) { k.at(s * .051, 0, 0, () => fin(k, [[-.026, -.118], [.05, -.118], [.03, -.07], [.024, -.03], [-.022, -.03], [-.024, -.07]], .018, { m, b: .002 })); put(k, [s * .042, -.026, 0], [s, 0, 0], () => k.lathe([[.026, 0], [.026, .014], [.022, .02], [.009, .02], [.009, .027], [0, .028]], { m, n: 12, hi: [2] })); k.at(s * .054, -.026, 0, () => box(k, .02, .064, .014, { m })) }
  // behind: the hoops with the two upright grips, the lower hoop with a third across, the trigger
  k.at(0, -.02, -.446, () => box(k, .074, .092, .014, { m })); const Y = -.018; for (const s of [1, -1]) {
    pipe(k, [[s * .03, .024, -.448], [s * .06, .034, -.462], [s * .079, .038, -.49], [s * .078, .036, -.515]], .0065, m, 5); pipe(k, [[s * .03, -.056, -.448], [s * .06, -.068, -.462], [s * .079, -.072, -.49], [s * .078, -.072, -.515]], .0065, m, 5); pipe(k, [[s * .078, .032, -.515], [s * .052, .03, -.498], [s * .038, -.02, -.476], [s * .052, -.066, -.498], [s * .078, -.07, -.515]], .0045, m, 4)
    k.at(s * .078, Y, -.515, () => { k.lathe([[0, -.058], [.013, -.058], [.013, -.05], [.0145, -.046], [.017, -.012], [.0165, .018], [.0135, .044]], { m: wood, n: 9, soft: true }); for (const y of [-.06, .046]) k.at(0, y, 0, () => k.lathe([[0, 0], [.0145, 0], [.0145, .007], [0, .008]], { m, n: 8 })) })
  }
  k.at(0, .002, -.462, () => { box(k, .03, .05, .02, { m }); k.at(0, .01, -.014, () => brick(k, .062, .02, .008, { m })) }); pipe(k, [[.03, -.062, -.44], [.03, -.098, -.47], [0, -.104, -.482], [-.03, -.098, -.47], [-.03, -.062, -.44]], .006, m, 6)
  // the ladder sight, standing up behind the cover
  k.at(0, .024, -.345, () => { box(k, .04, .02, .05, { m }); k.at(0, .014, 0, () => box(k, .032, .018, .026, { m })); k.at(0, .02, 0, () => { for (const s of [1, -1]) k.at(s * .0125, .065, 0, () => brick(k, .005, .13, .007, { m })); k.at(0, .132, 0, () => box(k, .034, .012, .013, { m })); k.at(0, .143, 0, () => k.lathe([[.0085, -.006], [.0105, -.004], [.0105, .003], [0, .004]], { m, n: 9 })); k.at(0, .092, -.001, () => box(k, .036, .016, .013, { m })) }, [-.1, 0, 0]) })
}
/** One of its cast wheels, the outer face at +X: a flat disc with nine bolts in the middle, eight spokes that spread at both ends, a flat ring with a broad worn tyre. */
export function dshkWheel(k, { r = .205, w = .05, m = 'rubber', tyre = 'metal' } = {}) {
  const a = r - .004, i = r - .034; k.lathe([[i, -w / 2 + .005], [a, -w / 2 + .002], [a, w / 2 - .002], [i, w / 2 - .005], [i, -w / 2 + .005]], { axis: 'x', m, n: 21 }); k.lathe([[a, -w / 2], [r, -w / 2 + .001], [r, w / 2 - .001], [a, w / 2]], { axis: 'x', m: tyre, n: 21 })
  k.one(() => ring(8, t => k.at(0, 0, 0, () => k.loft([{ y: .058, p: rect(.03, .05) }, { y: .083, p: rect(.026, .034) }, { y: .11, p: rect(.022, .022) }, { y: .148, p: rect(.023, .026) }, { y: i + .002, p: rect(.03, .056) }], { m, top: false, low: false }), [t, 0, 0]))); k.one(() => ring(16, t => k.at(w / 2 - .0045, Math.cos(t) * (r - .018), Math.sin(t) * (r - .018), () => k.lathe([[.0052, 0], [0, .0025]], { axis: 'x', m, n: 4 })), PI / 16))
  k.lathe([[.0, -.07], [.034, -.07], [.036, -.066], [.036, -.024], [.078, -.018], [.078, .016], [.076, .019], [0, .019]], { axis: 'x', m, n: 13, hi: [5] }); k.one(() => ring(9, t => k.at(.019, Math.cos(t) * .058, Math.sin(t) * .058, () => k.lathe([[.0075, 0], [.006, .005], [0, .005]], { axis: 'x', m, n: 5 }))))
}
/** The low mount on its wheels: a thick axle in a half round clamp, the turntable behind it, two cheeks that carry the pivot of the gun, three legs of tube folded together as a trail with the seat, two loops to lift it and a spade; the shield. m: its paint, steel: bare and black parts. */
export function dshkMount(k, { m = 'rubber', steel = 'metal', shield = true } = {}) {
  const A = [.205, .275], E = PIVOT
  k.at(0, A[0], A[1], () => {
    for (const s of [1, -1]) k.at(s * .35, 0, 0, () => dshkWheel(k, { m, tyre: steel }), [0, s > 0 ? 0 : PI, 0]); k.lathe([[.026, -.285], [.026, -.23], [.021, -.222], [.021, .222], [.026, .23], [.026, .285]], { axis: 'x', m, n: 8 }); k.lathe([[.021, -.105], [.031, -.104], [.033, -.1], [.033, .1], [.031, .104], [.021, .105]], { axis: 'x', m, n: 10 })
    k.at(-.012, .0, .03, () => { box(k, .036, .036, .022, { m, b: .003 }); k.at(0, -.004, .012, () => k.lathe([[0, 0], [.0105, 0], [.0105, .012], [.007, .014], [.007, .022], [0, .022]], { axis: 'z', m, n: 7 })); beam(k, [.004, .01, .014], [-.002, .085, .026], .012, .008, { m: steel, up: [0, 0, 1] }) })
  })
  // the foot and the turntable, black and worn where it turns
  k.at(0, 0, .085, () => { k.loft([{ y: .18, p: rect(.12, .15, .03) }, { y: .232, p: rect(.17, .2, .06) }], { m }); k.lathe([[.1, .232], [.108, .235], [.108, .25], [.1, .254], [.092, .256], [.092, .272], [.086, .276], [0, .276]], { m: steel, n: 18, hi: [2] }); k.at(0, .225, .13, () => box(k, .13, .05, .12, { m, b: .008 })) })
  for (const s of [1, -1]) k.at(s * .058, 0, 0, () => { fin(k, [[E[2] - .036, E[1] - .006], [E[2] - .024, E[1] + .026], [E[2] + .012, E[1] + .034], [E[2] + .04, E[1] + .016], [.165, .31], [.17, .274], [.0, .274], [.01, .315]], .016, { m: steel, b: .003 }); put(k, [s * .008, E[1], E[2]], [s, 0, 0], () => { k.lathe([[.032, -.012], [.032, .004], [.028, .007], [.017, .007], [.016, .016], [0, .016]], { m: steel, n: 14, hi: [2] }) }) })
  k.at(0, .33, .06, () => fin(k, [[-.055, -.055], [.09, -.055], [.05, -.01], [-.03, .045], [-.055, .04]], .1, { m: steel, b: .003 })); pipe(k, [[-.07, E[1] - .02, -.045], [-.07, .3, -.05], [-.07, .285, -.075]], .008, steel, 6)
  // the legs: two at the sides, the thicker one with its sleeve in the middle, all the way back to the tail
  const J = s => [[s * .088, .222, .06], [s * .092, .2, -.06], [s * .062, .1, -.86], [s * .05, .082, -1.0]]; for (const s of [1, -1]) { pipe(k, [J(s)[1], J(s)[2], J(s)[3]], .0195, m, 8); pipe(k, [J(s)[0], J(s)[1], mix(J(s)[1], J(s)[2], .1)], .0245, m, 8); put(k, J(s)[0], [s, 0, 0], () => k.lathe([[0, -.02], [.03, -.02], [.03, .014], [.022, .018], [0, .018]], { m, n: 12 })) }
  const B0 = [0, .236, -.01], B1 = [0, .098, -1.02], b = t => mix(B0, B1, t); pipe(k, [b(0), b(1)], .0225, m, 8); pipe(k, [b(.02), b(.2)], .029, m, 8); put(k, b(.2), sub(B1, B0), () => k.lathe([[.0225, -.004], [.0315, -.002], [.0315, .012], [.0225, .014]], { m: steel, n: 10 })); k.at(...b(.46), () => { box(k, .064, .06, .05, { m, b: .004 }); k.at(0, .034, 0, () => k.lathe([[.012, 0], [.012, .008], [0, .009]], { m: steel, n: 8 })) }, [.13, 0, 0])
  // the seat: a leaf with a point in front, its broad end behind
  k.at(DSHK.seat[0], DSHK.seat[1] - .012, DSHK.seat[2], () => { const P = [[.022, .2], [.04, .17], [.105, .02], [.168, -.095], [.17, -.125], [.15, -.142], [.02, -.15]], O = [...P, ...P.slice().reverse().map(([x, z]) => [-x, z])]; k.plate(O.map(([x, z]) => [x, z]), .016, { m, b: .004 }); k.at(0, -.024, .13, () => box(k, .05, .05, .06, { m, b: .004 })); k.at(0, -.03, -.05, () => box(k, .04, .06, .1, { m, b: .004 })); k.at(0, .016, .165, () => k.lathe([[.013, 0], [.013, .006], [0, .007]], { m: steel, n: 8 })) }, [.06, 0, 0])
  // the tail: a flat plate, two loops, the spade
  k.at(0, .082, -1.06, () => { k.plate([[-.07, .1], [.07, .1], [.085, -.02], [.05, -.055], [-.05, -.055], [-.085, -.02]], .014, { m, b: .003 }); for (const s of [1, -1]) pipe(k, [[s * .03, .012, .055], [s * .032, .05, .05], [s * .035, .066, .02], [s * .035, .066, -.05], [s * .032, .05, -.076], [s * .03, .012, -.07]], .0085, m, 6); k.loft([{ y: -.085, p: rect(.05, .008) }, { y: -.06, p: rect(.12, .012) }, { y: .004, p: rect(.15, .016) }], { m }) })
  if (shield) dshkShield(k, { m, steel })
}
/** Its shield: one sheet, 82 cm high, that leans back and rolls back at the top, round upper corners; below it is cut in two narrow feet, with a long slit for the sights above the barrel and a slide that covers it at the left. */
export function dshkShield(k, { m = 'rubber', steel = 'metal', z = .262, y = .252 } = {}) {
  const S = [[0, .055, .27], [.06, .032, .272], [.134, .01, .275], [.136, .0095, .33], [.22, -.002, .333], [.42, -.022, .33], [.54, -.034, .324], [.6, -.040, .316], [.65, -.050, .3], [.69, -.066, .28], [.725, -.079, .252], [.755, -.092, .215], [.778, -.104, .17], [.79, -.111, .13]], line = S.map(([h, q]) => [q, h]), i0 = 6, wide = (a, b) => S.map(([, , w]) => [a(w), b(w)])
  k.at(0, y, z, () => {
    k.one(() => {
      bent(k, line.slice(i0), 0, 0, .006, { m, soft: true, wide: wide(w => -w, w => w).slice(i0), hi: [7] })
      for (const s of [1, -1]) { const g = [.05, .05, .048, .048, .046, .016, .012], q = S.slice(0, i0 + 1).map(([, , w], i) => (s > 0 ? [g[i] + (i < 5 ? .006 : 0), w] : [-w, -g[i]])); bent(k, line.slice(0, i0 + 1), 0, 0, .006, { m, soft: true, wide: q }) }
    })
    const on = h => { const i = S.findIndex(([q]) => q >= h), a = S[i - 1], b = S[i]; return lerp(a[1], b[1], (h - a[0]) / (b[0] - a[0])) }
    // the slide with its knob, the bolts, a stop
    k.at(.083, .475, on(.475) + .004, () => { k.at(0, 0, 0, () => k.plate([[-.066, -.11], [.066, -.11], [.066, .11], [-.052, .11], [-.066, .095]].map(([a, b]) => [a, -b]), .004, { m, b: .001 }), [PI / 2, 0, 0]); k.at(-.064, -.018, .002, () => k.lathe([[.021, 0], [.021, .003], [.011, .004], [.011, .008], [.007, .013], [0, .014]], { axis: 'z', m, n: 12 })) }, [-.1, 0, 0])
    for (const s of [1, -1]) for (const h of [.05, .115]) k.at(s * .105, h, on(h) + .002, () => k.lathe([[.0145, 0], [.0135, .009], [0, .009]], { axis: 'z', m, n: 6 }), [-.3, 0, 0]); k.one(() => { for (const x of [-.07, -.09]) k.at(x, .335, on(.335) + .001, () => k.lathe([[.0055, 0], [.0045, .003], [0, .003]], { axis: 'z', m, n: 6 })) })
    for (const s of [1, -1]) { k.at(s * .085, .085, -.012, () => box(k, .06, .1, .03, { m, b: .003 })); beam(k, [s * .085, .02, -.02], [s * .07, -.01, -.1], .03, .014, { m }) }
  })
}
/** The large belt of steel links through points in metres, a round as long as a hand in each. ahead: where the bullets look. m: the links, brass, tip. */
export function dshkBelt(k, P, { m = 'metal', brass = 'glass', tip = 'trim', ahead = [0, 0, 1], step = .039 } = {}) {
  let l = 0; for (let i = 1; i <= 30; i++) l += Math.hypot(...sub(curve(P, i / 30), curve(P, (i - 1) / 30))); const n = Math.round(l / step)
  k.one(() => { for (let i = 0; i <= n; i++) { const t = i / n, p = curve(P, t), d = unit(sub(curve(P, Math.min(1, t + .02)), curve(P, Math.max(0, t - .02)))), y = unit(cross(ahead, d)), z = unit(cross(d, y)); put(k, p, z, () => { k.lathe([[0, -.072], [.0105, -.072], [.0105, .012], [.0068, .026], [.0068, .036]], { m: brass, n: 6 }); k.lathe([[.0066, .035], [.0046, .058], [0, .076]], { m: tip, n: 5 }); for (const q of [-.045, -.005]) k.lathe([[.0128, q - .013], [.0128, q + .013]], { m, n: 6 }) }, y); if (i < n) { const c = curve(P, t + .5 / n); put(k, add(c, z, -.045), z, () => brick(k, .02, .02, .006, { m }), y) } } })
}

/** The steel box for a belt of 50 large rounds, its foot at 0: high and narrow, a flat lid with two catches, a loop to carry it. open: how far the lid stands open, or null for a closed one. */
export function dshkBox(k, { m = 'rubber', steel = 'metal', open = null } = {}) {
  const [w, h, l] = [.3, .2, .185]
  if (open === null) k.at(0, h / 2, 0, () => { box(k, w, h, l, { m, b: .009 }); k.at(0, h / 2, 0, () => box(k, w + .01, .022, l + .01, { m, b: .009 })) })
  else openCase(k, w, h, l, { m, inner: 'ink', lid: open, lidH: .022, th: .009, catches: steel, inside(q) { q.one(() => { for (let i = 0; i < 6; i++) q.at(-.123 + i * .041, .166 + (i % 2) * .006, -.004, () => { q.lathe([[0, -.07], [.0105, -.07], [.0105, .012], [.0068, .026], [.0068, .036]], { axis: 'z', m: 'glass', n: 7 }); q.lathe([[.0064, .034], [.005, .054], [0, .072]], { axis: 'z', m: 'trim', n: 6 }) }) }); q.at(0, .164, -.03, () => brick(q, .27, .012, .03, { m: 'metal' })); q.at(0, .15, 0, () => brick(q, .28, .012, .16, { m: 'metal' })) } })
  k.one(() => { for (const s of [1, -1]) { k.at(s * (w / 2 + .003), h * .55, 0, () => beam(k, [s * .012, 0, -.045], [s * .012, 0, .045], .008, .008, { m: steel, b: 0 })); for (const y of [.05, .13]) k.at(0, y, s * (l / 2), () => brick(k, w * .86, .012, .006, { m })) } }); if (open === null) for (const s of [1, -1]) k.at(s * w * .3, h * .86, l / 2 + .006, () => brick(k, .03, .05, .01, { m: steel }))
}

/** The three narrow bars of a sergeant across both field boards of tunic43(), for its option over. */
const sergeant = (k, S) => k.mirror(() => { for (const y of [2.09, 2.145, 2.2]) lay(k, S, y, 1.53, () => k.box(4.8, .7, .3, { m: 'glow', b: 0 }), { off: 1.45 }) })

// The DShK of 1938 with an anti-aircraft machine-gun company on the Narva front in August 1944, laid at the ground: a long barrel with rings close together, a thin disc and a hollow bulb at its end, a round cover over the feed drum, a low mount on two cast wheels with one high rounded shield, three tubes together as a trail. The sergeant sits on the leaf seat with a hand on each grip and looks along the ladder sight; the loader kneels at the left and carries the heavy belt from its box.
models['su-dshk-m1938'] = {
  family: 'su-dshk', real: true, paint: { main: '#978a5f', panel: '#6f6b48', trim: '#86142a', frame: '#6b3f26', metal: '#33332f', rubber: '#5a6137', glow: '#86142a', accent: '#d8a581', ink: '#15120f', glass: '#c4a04e', calm: true },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = DSHK, BOX = [.46, 0, -.17], g = rig.add('main', tur, k => inRed(k, () => {
      spare(k); dyed(k, { trim: ['metal', true] }, () => { dshkMount(k); k.at(...at([0, 0, 0]), () => dshk(k), [-UP, 0, 0]); dshkBelt(k, [W.feed, add(W.feed, [.07, -.015, 0]), [.2, .49, -.19], [.29, .38, -.18], [.36, .27, -.175], [.4, .185, -.17]]) })
    }))
    rig.add('turret', tur, k => inRed(k, () => posed(k, ivan({
      who: 'd', beard: .8, coat: tunic43({ white: 'trim', stud: 'panel', over: sergeant }), on: [[drumPouch, { at: -.38 }]],
      at: [0, .3, -1.01], tip: .25, lean: 1.05, look: 0, nod: .02,
      legs: [{ foot: [.4, -.4], way: [.45, 1], knee: [1, .9, .1] }, { foot: [-.4, -.36], way: [-.5, 1], knee: [-1, .9, .1] }],
      arms: [1, -1].map(s => ({ at: [s * W.grip[0], W.grip[1], W.grip[2]], bar: W.way, elbow: [s * .5, -1, -.25], r: 1.7 })),
    }))))
    rig.add('body', tur, k => inRed(k, () => {
      posed(k, ivan({
        who: 'a', beard: .3, hat: ssh40, coat: tunic43({ white: 'trim', stud: 'panel' }), on: [[spade, { at: .27 }]], extra(k, S) { capeRoll(k, S) },
        at: [.86, .37, -.32], turn: -1.35, tip: .2, lean: .7, look: -1.3, nod: .25, twist: 0,
        legs: [{ down: [-1, -.2], shin: [1, .1], dug: true }, { foot: [.5, .06], way: [-1, .2], knee: [-.6, 1, .4] }],
        arms: [{ at: [.375, .25, -.17], bar: [0, 0, 1], elbow: [.6, -1, -.4], r: 1.6 }, { at: [.21, .475, -.185], bar: [.2, 0, 1], elbow: [.6, -1, .4], r: 1.6 }],
      }))
      k.at(...BOX, () => dshkBox(k, { open: 2 }), [0, 0, 0]); k.at(1.0, 0, .22, () => dshkBox(k), [0, .5, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
