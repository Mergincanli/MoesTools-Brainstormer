// The hot-weather dress of the British and Commonwealth armies, North Africa, Sicily and Italy, 1940 to 1944: khaki drill shirt, shorts with bare knees, hose tops and short puttees, long drill trousers, the felt hats.
// Everything is a function with options, in the slots of uk-dress.js: main the shirt, panel the shorts, trim webbing, frame wood, hair and brown leather, metal steel, rubber felt or red, accent the skin, glass brass.
import { Matrix4, Vector3, Euler } from 'three'
import { fin, lerp, unit, cross, sub } from '../../forms.js'
import { cover, limb } from '../../beasts.js'
import { SLOTS } from '../../shape.js'
import { surf, cloth, trousers, wraps, gaiterFoot, flex, chinStrap, button, pen, strap, trunk, ribbon, lay, cm, CM, guns, dyed, WRIST } from './people.js'
import * as D from './uk-dress.js'
export const models = {}

const PI = Math.PI, TAU = PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Runs fn at p, with X, Y and Z along these directions. */
const turn3 = new Euler(), basis = new Matrix4(), placed = (k, p, x, y, z, fn) => { turn3.setFromRotationMatrix(basis.makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); k.at(...p, fn, [turn3.x, turn3.y, turn3.z]) }
const ARM = s => (s > 0 ? 61 : 62), LEG = 63, SKIN = 59

// ================================================================ the shirt
const SHIRTFOLDS = [[1.5, 1.2, .8, .7, .03, .11], [1.48, -1.2, .8, -.7, .03, .11], [.62, 1.3, .7, -.5, .03, .1], [.58, -1.3, .7, .5, .03, .1], [.28, .6, .45, -.6, .03, .09, .7], [.25, -.62, .45, .6, .03, .09, .7], [.34, 2.3, .7, -.5, .034, .11], [.32, -2.3, .7, .5, .034, .11], [1.35, 2.2, .7, .55, .026, .1, .7], [1.35, -2.2, .7, -.55, .026, .1, .7], [.2, 3.0, .45, .25, .03, .09, .8]]
/** The trunk in a shirt that is tucked in: close at the shoulders, it falls over the belt a little. */
export const shirtShape = (fat = 0) => [...trunk(fat - .02).slice(0, 4), ...[[-1.8, -.02, 1.05, .585, .585, 2.4], [-1.4, 0, 1.04, .7, .61, 2.5], [-.95, .02, 1.0, .74, .6, 2.5], [-.5, .02, .97, .72, .6, 2.45], [-.22, .02, .96, .71, .6, 2.4], [-.05, .02, .92, .67, .565, 2.3], [.08, .02, .88, .63, .54, 2.3]].map(([y, z, w, f, b, e]) => [y, z, w + fat, f + fat, b + fat, e])]
/** Around a bare elbow both halves of the arm take the light as one round thing, so that no edge shows where they meet. y: the height of the joint. */
const roundJoint = (k, y, fn) => flex(k, Object.assign(p => p, { turn([a, b, c], n) { const h = b - y, t = ease(.5, .14, Math.abs(h)) * .85, l = Math.hypot(a, h, c) || 1, e = Math.hypot(...n) || 1; return t ? unit([a, h, c].map((v, i) => lerp(n[i] / e, v / l, t))) : n } }), fn)
/** An upper arm that is bare from the height y down: without a line it goes into the bare forearm. */
export const bareUpper = (k, a, y = .8, { m = 'accent' } = {}) => roundJoint(k, -a, () => cloth(k, [[y, 0, .26, .28, .27], [Math.max(y + .05, 1.0), 0, .268, .292, .28], [1.4, .01, .246, .268, .256], [a - .1, .02, .238, .262, .25], [a, .025, .238, .262, .25], [a + .09, .03, .222, .243, .232], [a + .17, .034, .168, .18, .172], [a + .22, .036, .09, .096, .092], [a + .242, .036, .006, .006, .006]], { m, n: 16, seg: 1.3, id: WRIST }))
/** A bare forearm, for the fore() of a coat. watch: a wrist watch on the left one. */
export const bareFore = (k, b, s, { m = 'accent', watch = false } = {}) => {
  let S; roundJoint(k, 0, () => { S = cloth(k, [[-.246, .03, .006, .006, .006], [-.222, .03, .09, .096, .092], [-.17, .03, .168, .18, .172], [-.08, .03, .224, .246, .232], [.06, .025, .262, .285, .262], [.34, .01, .282, .3, .29], [.7, 0, .252, .265, .262], [1.12, 0, .196, .205, .208], [b + .06, 0, .168, .182, .185]], { m, n: 16, seg: 1.4, id: WRIST }) })
  if (watch && s > 0) { strap(k, S, [[-b + .2, 0], [-b + .2, PI], [-b + .2, TAU]], 1.5, { m: 'frame', h: .3, d: .05, seg: 5 }); lay(k, S, -b + .2, PI / 2, () => { k.lathe([[1.5, 0], [1.5, .6], [1.2, .75]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[1.25, .72], [0, .74]], { axis: 'z', n: 10, m: 'trim' }) }, { off: .25 }) }
  return S
}
/** A band of cloth turned up twice around a sleeve or the leg of a pair of shorts, from y0 to y1 (down), r how far from the middle of the limb: [half width, front, back] above and below. */
export const turnUp = (k, y0, y1, [w0, f0, b0], [w1, f1, b1], { m = 'main', id, z = 0, inside = 'ink' } = {}) => {
  const R = cloth(k, [[y0 - .012, z, w0 - .05, f0 - .05, b0 - .05], [y0, z, w0, f0, b0], [lerp(y0, y1, .5), z, lerp(w0, w1, .5) + .012, lerp(f0, f1, .5) + .012, lerp(b0, b1, .5) + .012], [y1 - .02, z, w1, f1, b1], [y1, z, w1 - .02, f1 - .02, b1 - .02]], { m, n: 20, seg: 1, id, open: true })
  rim(k, y1, [w1 - .02, f1 - .02, b1 - .02], { m, z, inside }); pen(k, R, [[-lerp(y0, y1, .46), 0], [-lerp(y0, y1, .54), PI], [-lerp(y0, y1, .46), TAU]], .018, { even: true, seg: 6 }); return R
}
/** The open end of a sleeve or a trouser leg at the height y (down), with the shade of its inside. */
export const rim = (k, y, [w, f, b], { m = 'main', z = 0, inside = 'ink', deep = .22 } = {}) => {
  const at = (r, h) => q => { const a = q * TAU, c = Math.cos(a); return [Math.sin(a) * (w - r), -h, z + c * ((c > 0 ? f : b) - r)] }
  surf(k, (p, q) => at(.03 * p, y)(q), { m, ps: 1, qs: 20 }); surf(k, (p, q) => at(.03 + .17 * p, y - deep * p)(q), { m: inside, ps: 1, qs: 20 })
}
/**
 * For a man who bows low: the back of his shirt or blouse comes out over the belt in one slack fold, up to where the bowed trunk begins, so that no gap shows there. Draw it with belt(k, S) or in pelvis().
 * shape: the rows of the trunk, bent: how far he bows (his bones.bow), high: where on the trunk it ends (0 the neck, 1 the waist), mid: how much higher in the middle of the back. S then has slack(p, v, d): a place on that fold, p from the belt (0) up to the trunk (1).
 */
export const slackBack = (k, S, shape, bent, { m = 'main', id = 65, high = .74, mid = 0 } = {}) => {
  const L = limb(shape), c = Math.cos(bent), s = Math.sin(bent), up = v => { const [x, y, z] = L(L.n * (high - mid * bell((v - PI) / .8)), v, -.012); return [x, y * c - z * s, y * s + z * c] }
  S.slack = (p, v, d = 0) => { const A = S(S.to(0), v, .01), B = up(v), g = Math.sin(clamp(p, 0, 1) * PI) ** .8 * .14 * Math.hypot(...sub(A, B)) + d; return A.map((e, i) => lerp(e, B[i], p ** 1.1) + [Math.sin(v), .25, Math.cos(v)][i] * g) }; surf(k, (p, q) => S.slack(p, PI * lerp(.4, 1.6, q)), { m, ps: 7, qs: 18, id, turn: true })
}
/** A strap that comes down over that fold at v and goes under the belt, for a strap on the trunk that would end in the air there. turn: how far v is off at its upper end, rise: how much higher it lies there, so that it covers the one on the trunk. */
export const slackStrap = (k, S, v, { m = 'trim', w = 2.6, h = .5, d = .016, rise = 0, turn = 0, ps = [0, .12, .25, .4, .55, .7, .85, 1, 1.08] } = {}) => ribbon(k, ps.map(p => { const at = e => S.slack(Math.max(0, e), v + turn * e), [a, b] = [-.04, .04].map(e => at(p + e)), t = unit(sub(b, a)), side = [Math.cos(v), 0, -Math.sin(v)], n = unit(cross(t, side)), o = n[0] * Math.sin(v) + n[2] * Math.cos(v) < 0 ? -1 : 1; return [S.slack(p, v + turn * p, d + rise * ease(.1, .7, p)), n.map(x => x * o)] }), w * CM, h * CM, { m })
/**
 * The shirt of khaki drill (or of any other cloth), worn open at the neck and tucked in: a soft collar, two breast pockets with a pleat and a pointed flap, straps on the shoulders. pull: the pattern that is pulled over the head, its front open only to the breast with three small buttons; else it is buttoned down to the belt.
 * sleeves: 'rolled' (turned up above the elbow, the arm bare), 'half' (a sleeve that ends there without a turn-up) or 'long' (buttoned at the wrist). neck: 'open' or null for one of your own. to: how far down it is open. legs: the slot of what he wears below: its waist shows at the belt. badges(k, S, s): what is sewn on a sleeve, over(k, S): what comes on it before the webbing, watch: a wrist watch. bent: for a man who bends low, how far (his bones.bow): the back of the shirt then comes out over the belt, and the surface of the belt line has slack(p, v, d): a place on that fold, p from the belt (0) up to the trunk (1).
 */
export const drillShirt = ({ m = 'main', legs = 'panel', sleeves = 'rolled', stud = 'frame', pull = true, pleat = true, straps = true, pockets = true, neck = 'open', to = 1.62, inner = m, fat = 0, badges, over, watch = false, folds = [], skin = 'accent', bent = false } = {}) => ({
  upper(k, a, s, bent = .6) {
    const f = fat, long = sleeves === 'long', end = 1.3, rows = [[-.29, 0, .14, .15, .15], [-.2, 0, .255 + f, .27 + f, .27 + f], [0, 0, .345 + f, .372 + f, .372 + f], [.45, 0, .36 + f, .392 + f, .378 + f]], h = .03 + .05 * bent
    const top = [[-.26, 1.9, 1.0, .5, .035, .1, .8], [-.6, 1.2, 1.0, -.5, .04, .1], [-.86, -.9, .9, .4, .03, .1, .7]]
    if (long) { const S = cloth(k, [...rows, [1.1, 0, .342 + f, .362 + f, .356 + f], [a, .03, .33 + f, .35 + f, .34 + f], [a + .16, .05, .27 + f, .27 + f, .27 + f], [a + .25, .05, .1, .1, .1]], { m, n: 20, seg: 2.4, id: ARM(s), folds: [...top, [-a + .78, PI - .35, 1.7, .34, h * .7, .1, .8], [-a + .46, PI - .15, 2.1, .2, h * .9, .1], [-a + .14, PI, 2.3, .06, h, .1]] }); badges?.(k, S, s); return S }
    const S = cloth(k, [...rows, [end - .2, 0, .375 + f, .405 + f, .39 + f], [end, 0, .37 + f, .397 + f, .384 + f]], { m, n: 20, seg: 2, id: ARM(s), folds: top, open: true })
    if (sleeves === 'rolled') turnUp(k, end - .3, end + .02, [.402 + f, .432 + f, .416 + f], [.398 + f, .425 + f, .41 + f], { m, id: ARM(s) + 20 }); else { rim(k, end, [.37 + f, .397 + f, .384 + f], { m }); pen(k, S, [[-end + .12, 0], [-end + .12, PI], [-end + .12, TAU]], .014, { even: true, seg: 6 }) }
    bareUpper(k, a, end - .25, { m: skin }); badges?.(k, S, s); return S
  },
  fore(k, b, s, bent = .6) {
    if (sleeves !== 'long') return bareFore(k, b, s, { m: skin, watch })
    const h = .03 + .05 * bent, f = fat, S = cloth(k, [[-.35, .03, .06, .06, .06], [-.31, .03, .19, .19, .19], [-.18, .04, .3 + f, .32 + f, .29 + f], [.06, .03, .33 + f, .36 + f, .33 + f], [.5, 0, .315 + f, .33 + f, .325 + f], [b - .5, 0, .28 + f, .28 + f, .278 + f], [b - .36, 0, .236 + f, .236 + f, .238 + f], [b - .02, 0, .236 + f, .236 + f, .24 + f], [b + .06, 0, .21 + f, .21 + f, .21 + f]], { m, n: 20, seg: 2.2, id: ARM(s), folds: [[-.14, PI, 2.3, -.06, h, .09], [-.42, PI + .15, 2.0, -.2, h * .8, .1], [-.74, PI + .4, 1.6, -.32, h * .6, .1, .8], [-b + .6, .8, 1.5, .2, .035, .08, .7]] }), y = -b + .36
    pen(k, S, [[y, 0], [y, PI], [y, TAU]], .018, { even: true, seg: 6 }); button(k, S, y - .17, -1.9, { m: stud, r: .65 }); return S
  },
  torso(k) {
    const S = cloth(k, shirtShape(fat), { m, n: 26, seg: 2, id: 65, folds: [...SHIRTFOLDS, ...folds], open: true }), low = pull ? .86 : .02
    if (neck) { D.openNeck(k, S, { shirt: inner, to, w: .4, deep: to + .1 }); D.softCollar(k, { S, m, gap: .46, w: .27, drop: .3, high: [2.33, 2.58], out: .14 }) }
    // the front, his left over his right: a narrow strip, shut with small buttons
    cover(k, D.folded(S), { u: [S.to(to + .02), S.to(low)], v: [-.05, .085], h: .016, m, b: .008, na: pull ? 4 : 8, nb: 2, sink: .02, worn: false })
    if (pull) pen(k, S, [[low, -.055], [low, .09]], .016, { even: true }); for (const y of pull ? [1.5, 1.24, .98] : [1.5, 1.14, .78, .42]) if (y < to) button(k, S, y, .018, { m: stud, r: .62, d: .02 }); button(k, S, to + .12, .17, { m: stud, r: .6, d: .05 })
    k.mirror(() => { if (pockets) D.patchPocket(k, S, [1.5, .74], [.27, .88], { m, pleat, point: .18, flap: .3, stud, h: .018 }); if (straps) D.shoulderStrap(k, S, { m, stud, w: 4.4 }) })
    pen(k, S, [[1.86, 2.0], [1.78, PI], [1.86, TAU - 2.0]], .016, { even: true }); over?.(k, S); return S
  },
  pelvis(k) { const S = cloth(k, [[-.04, .02, .925, .665, .58, 2.3], [.04, .02, .96, .69, .61, 2.3], [.2, .02, .98, .69, .65, 2.3], [.42, .02, 1.02, .68, .7, 2.35]], { m: legs, n: 22, id: LEG }); pen(k, S, [[-.02, .035], [-.4, .04]], .018, { even: true }); if (bent) slackBack(k, S, shirtShape(fat), bent, { m }); return S },
})

// ================================================================ shorts, hose tops and puttees
/** Around the knee thigh and shin take the light as one round thing, however far it bends: y is the height of the joint. */
const kneed = (k, y, fn) => { let S; flex(k, Object.assign(p => p, { turn([a, b, c], n) { const h = b - y, t = clamp((.5 - Math.abs(h)) / .36, 0, 1), w = t * t * (3 - 2 * t) * .85; if (!w) return n; const l = Math.hypot(a, h, c) || 1, e = Math.hypot(...n) || 1; return unit([a, h, c].map((v, i) => lerp(n[i] / e, v / l, w))) } }), () => { S = fn() }); return S }
/** A bare knee and what is seen of the thigh above it, from the height y down. */
export const bareThigh = (k, a, y = 1.2, { m = 'accent' } = {}) => kneed(k, -a, () => cloth(k, [[y, .01, .42, .43, .42, 2], [1.7, .02, .375, .395, .378, 2], [2.05, .035, .338, .372, .338, 2], [a - .14, .045, .328, .376, .322, 2], [a, .05, .322, .366, .312, 2], [a + .2, .05, .25, .25, .25, 2]], { m, n: 18, seg: 1.5, id: SKIN, folds: [[-a + .2, 0, .8, 0, .016, .1, 0]] }))
/** The bare leg below the knee, down to the height y. */
export const bareShin = (k, y = .8, { m = 'accent' } = {}) => { const R = [[-.27, .035, .24, .25, .24], [-.1, .05, .318, .36, .305], [.1, .04, .32, .345, .325], [.34, .01, .31, .315, .36], [.8, -.01, .318, .31, .398], [1.25, -.01, .292, .292, .365], [1.65, .0, .24, .262, .288], [2.0, .01, .2, .228, .232], [9, .02, .19, .22, .215]], i = R.findIndex(r => r[0] >= y - .05); return kneed(k, 0, () => cloth(k, [...R.slice(0, i), [y, ...R[i].slice(1)]].map(r => [...r, 2]), { m, n: 18, seg: 1.5, id: SKIN, open: true })) }
/** A knitted stocking without a foot, its top turned down below the knee: y where that lies, long: how deep the turn-down is. Draws on the shin b. m: its slot. */
export const hose = (k, b, { m = 'rubber', y = .5, long = .42 } = {}) => {
  const S = cloth(k, [[y + .1, -.01, .335, .33, .4, 2], [.95, -.02, .342, .33, .43, 2], [1.3, -.01, .318, .322, .392, 2], [1.75, .0, .268, .29, .318, 2], [b - .2, .02, .25, .28, .28, 2], [b, .02, .22, .24, .24, 2]], { m, n: 18, seg: 1.4, id: 64, open: true, folds: [[-1.62, PI, 1.1, .12, .014, .07, .5]] })
  const T = cloth(k, [[y - .012, .0, .31, .315, .35, 2], [y, .0, .352, .352, .392, 2], [y + long * .5, -.01, .372, .366, .436, 2], [y + long - .02, -.015, .374, .364, .456, 2], [y + long, -.015, .355, .345, .437, 2]], { m, n: 18, seg: 1.4, id: 74, open: true })
  // the ribs of the knitted turn-down: short fine strokes
  for (let i = 0; i < 14; i++) { const v = (i + .5) / 14 * TAU; pen(k, T, [[-y - .05, v], [-y - long + .06, v]], .011, { seg: 1 }) } return S
}
/** Short puttees: a band of wool wound three or four times around the ankle, over the top of the boot. For wear: shortPuttees({ m, y }) gives wear(k, b, s) with its foot. y: where it begins, n: how many turns are seen. */
export const shortPuttees = ({ m = 'trim', y = 1.74, n = 4 } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .03, .0, .27, .29, .31, 2], [y, .0, .302, .322, .345, 2], [lerp(y, b, .5), .01, .292, .318, .33, 2], [b - .2, .02, .3, .335, .33, 2], [b - .06, .025, .295, .335, .325, 2], [b + .02, .03, .27, .31, .3, 2]], { m, n: 18, seg: 1.2, id: 66 }), step = (b - y) / n
  for (let i = 0; i < n; i++) pen(k, S, Array.from({ length: 7 }, (_, j) => [-y - .05 - i * step - j / 6 * step, .4 + j / 6 * TAU]), .015, { even: true, seg: 2 })
}, { foot: k => gaiterFoot(k, { m, edge: [1.0, -.4, -.2] }), boots: { shaft: .4 } })
/**
 * Shorts of khaki drill with the knees bare, and what he wears below them. long: how far the leg of the shorts goes down (the knee is at 2.44), wide: how far it flares, up: turned up at the hem. hose: the options of hose() or null for a leg that is bare down to the ankle; wear: what is around the ankle: shortPuttees(), D.anklets() or null (a boot with a rolled sock: sock is its slot).
 * boots: the options of boot(). pockets: false leaves out the one on the front of the right thigh.
 */
export const shorts = ({ m = 'panel', long = 1.98, wide = .06, up = false, fat = .01, hose: h = {}, wear = shortPuttees(), sock = null, boots = { m: 'frame', cap: false }, skin = 'accent', side = true } = {}) => {
  const T = trousers({ m, fat: fat + .01, wear, boots, fly: false })
  return {
    seat(k) { const S = T.seat(k); pen(k, S, [[-.06, .05], [-.6, .05], [-.95, .02]], .018, { even: true }); k.mirror(() => pen(k, S, [[-.16, 1.05], [-.76, 1.36]], .022, { even: true })); pen(k, S, [[-.06, PI], [-.7, PI], [-1.3, PI]], .018, { even: true }); return S },
    thigh(k, a, s) {
      const f = fat, w = wide, S = cloth(k, [[-.5, 0, .3 + f, .32 + f, .36 + f, 2], [-.15, 0, .48 + f, .49 + f, .55 + f, 2.1], [.25, 0, .55 + f, .56 + f, .615 + f, 2.2], [.95, .015, .54 + w * .5, .555 + w * .5, .58 + w * .5, 2.2], [long - .3, .02, .535 + w, .555 + w, .56 + w, 2.2], [long - .01, .02, .54 + w, .56 + w, .565 + w, 2.2], [long, .02, .53 + w, .55 + w, .555 + w, 2.2]], { m, n: 20, seg: 2, id: LEG, open: true, folds: [[-.72, -1.05, .9, .5, .03, .12, .6], [-1.15, -.9, .8, .5, .024, .12, 0], [-.66, PI + .3, .9, .3, .03, .13, .6], [-1.35, 1.4, .7, -.5, .026, .11, .6], [-1.5, PI - .4, .8, .3, .026, .11, .5]] })
      if (up) turnUp(k, long - .3, long + .015, [.562 + w, .582 + w, .588 + w], [.565 + w, .585 + w, .59 + w], { m, z: .02, id: 85 }); else rim(k, long, [.53 + w, .55 + w, .555 + w], { m, z: .02 })
      if (side) pen(k, S, [[.1, PI / 2], [-.9, PI / 2], [-long + .02, PI / 2]], .018, { even: true }); bareThigh(k, a, long - .75, { m: skin }); return S
    },
    shin(k, b, s) { bareShin(k, h ? (h.y ?? .5) + .3 : b, { m: skin }); const S = h && hose(k, b, h); if (sock) { const y = b - .34; cloth(k, [[y, .01, .27, .3, .29, 2], [y + .05, .01, .315, .345, .34, 2], [y + .2, .02, .32, .35, .345, 2], [y + .3, .02, .3, .33, .32, 2], [b, .02, .26, .28, .27, 2]], { m: sock, n: 16, seg: 1.2, id: 75, folds: [[-y - .14, 0, 1.6, .03, .02, .05, .5]] }) } wear?.(k, b, s, S); return S },
    boot: k => T.boot(k),
  }
}
/** Long trousers of khaki drill, straight and roomy, drawn in at the ankle by anklets or puttees: D.serge() in thin cotton. wear, boot, anklet, pockets: as there. */
export const drillTrousers = ({ m = 'panel', boot = 'metal', anklet = 'trim', ...o } = {}) => D.serge({ m, anklet, boot, plain: true, fat: .06, puff: .1, ...o })

// ================================================================ the webbing
/** The last piece of the two narrow straps of D.straps37({ pack: true }): from under the arm on to the lower corners of the small pack that hangs at [2.08, PI]. Draw it with chest(k, S), after straps37. corner: where the pack is caught. */
export const packTail = (k, S, { m = 'trim', d = .7, corner = [.81, .54, -.84] } = {}) => k.mirror(() => D.overShoulder(k, S, [[.6, 2.0], [.56, 2.36], { at: [corner[0] + .01, corner[1] + .01, corner[2] + .2], n: [.9, 0, -.45] }, { at: corner, n: [1, 0, -.05] }], 2.6, { m, h: .5, d }))

// ================================================================ the helmet
/** The flat helmet Mk II as D.mk2() draws it, options as there, with an inside that follows the steel: it never looks through the brim. */
export const dish = (k, o = {}) => {
  const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri, dark = SLOTS.indexOf('ink'); let H
  k.tri = function (...a) { return this.s === dark ? undefined : tri.apply(this, a) }
  try { H = D.mk2(k, { ...o, strap: null }) } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
  cm(k, () => { surf(k, (p, q) => { const a = q * TAU, t = 1 - p * .62, n = H.normal(a, t); return H(a, t).map((x, i) => x - n[i] * (.3 + .35 * p)) }, { m: 'ink', ps: 5, qs: 24 }); if (o.strap !== null) chinStrap(k, { m: o.web ?? 'trim', y: 15.9, x: 8.7 }) }); return H
}

// ================================================================ hats of felt
/**
 * The broad-brimmed hat of fur felt, in centimetres in the frame of the head. up: the side where its brim is hooked up against the crown: 'left', 'right' or null. double: the stiff hat of the Gurkhas, two hats in one with a brim of double thickness. tilt: [back, turned, down to his right].
 * m: felt, band: the slot of the cloth wound around the crown (pale: in its lighter tone), folds: how many soft rolls it shows, badge(k): drawn flat around 0, facing Z, on the side that is turned up. strap: the slot of the thin leather strap under the chin, or null. brim: how wide, drop: how far the brim hangs in front, at the side and behind (angles).
 * Returns { crown(a, t), brim(a, s) }: places on it, a the angle (0 the front, PI / 2 his left).
 */
export const slouchHat = (k, { m = 'rubber', band = 'trim', folds = 3, up = 'left', double = false, tilt = [-.03, 0, .07], badge = null, strap: st = 'frame', brim: L = 7.6, drop = [.1, -.04, .16], top = 11.6, y = [17.9, 17.0, 15.9], crease = 2.6, at: O = [0, 0, 0] } = {}) => {
  let out; const go = (a, v) => { const c = Math.cos(a), t = c * c; return lerp(v[1], c > 0 ? v[0] : v[2], t) }, R = a => go(a, [10.5, 9.2, 11.3]), base = a => go(a, y), sgn = up === 'right' ? -1 : 1, Z = -.7
  // how far the brim stands up at the angle a
  const rise = a => { if (!up) return 0; const d = Math.abs(Math.atan2(Math.sin(a - sgn * 1.5), Math.cos(a - sgn * 1.5))); return 1 - ease(.62, 1.42, d) }
  const crown = (a, t, d = 0) => {
    const w = clamp(t, 0, 1) * PI / 2, q = Math.sin(w) ** .52, h = Math.cos(w) ** .62, e = (.84 + .16 * (1 - h) ** .8), x = Math.sin(a) * (R(a) * q * e + d * Math.sin(w) ** .3), z = Math.cos(a) * (R(a) * q * e + d * Math.sin(w) ** .3)
    // the crease from front to back, and the two dents beside it in front
    const dent = .9 * bell((Math.abs(a) - .62) / .3) * bell((h - .72) / .3), c = crease * bell(x / 2.5) * ease(10.5, 6, Math.abs(z + .4)) * h ** 2
    return [x * (1 - dent / 9), lerp(base(a), y[1], h ** 2) + (top + .5 * bell(a / .7) * Math.sin(w)) * h - c + d * h, Z + z * (1 - dent / 14)]
  }
  const path = new Map(), brim = (a, s, d = 0) => {
    const id = Math.round(a * 400); let P = path.get(id); if (!P) { const u = rise(a), f = go(a, drop), N = 12; let r = 0, h = 0; P = [[0, 0, -f]]; for (let i = 0; i < N; i++) { const e = (i + .5) / N, th = lerp(-f - .12 * e, 1.72 - .05 * e, u * ease(-.05, .3, e)); r += Math.cos(th) * L / N; h += Math.sin(th) * L / N; P.push([r, h, th]) } path.set(id, P) }
    const q = clamp(s, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), g = q - i, r = lerp(P[i][0], P[i + 1][0], g), h = lerp(P[i][1], P[i + 1][1], g), th = lerp(P[i][2], P[i + 1][2], g), rr = R(a) + .2 + r - Math.sin(th) * d
    return [Math.sin(a) * rr, base(a) + h + Math.cos(th) * d, Z + Math.cos(a) * rr]
  }
  cm(k, () => k.at(O[0], 16 + O[1], O[2], () => k.at(0, -16, 0, () => {
    const n = 30, turn = [0, .05, .12, .2, .3, .42, .56, .7, .84, 1]
    surf(k, (p, q) => crown(q * TAU, p), { m, ps: turn, qs: n, id: 77 })
    surf(k, (p, q) => brim(q * TAU, p, .2), { m, ps: [0, .06, .14, .24, .36, .5, .7, .86, 1], qs: n + 6, id: 78 }); surf(k, (p, q) => brim(q * TAU, p, -.2), { m, ps: [0, .1, .25, .45, .7, 1], qs: n + 6, turn: true, id: 79 }); surf(k, (p, q) => brim(q * TAU, 1, .2 - .4 * p), { m, ps: 1, qs: n + 6, id: 78 })
    if (double) { surf(k, (p, q) => brim(q * TAU, 1 - p * .03, -.2 - .45 * p), { m, ps: 1, qs: n + 6, id: 80 }); surf(k, (p, q) => brim(q * TAU, .97 - p * .6, -.65), { m, ps: 2, qs: n + 6, turn: true, id: 80 }) }
    // the inside over his hair
    surf(k, (p, q) => { const a = q * TAU, b = crown(a, 1 - p * .18); return [b[0] * .985, b[1] + .1, Z + (b[2] - Z) * .985] }, { m: 'ink', ps: 1, qs: n, turn: false })
    if (band) {
      // its folds are soft rolls of the cloth that climb a little around the crown: the light shows them, no line of the pen
      const B = (p, q, d = 0) => { const a = q * TAU, h = lerp(.35, 5.2, p), t = 1 - (h / top) ** 1.62 * .9, w = Math.abs(Math.sin(PI * (folds * p + .45 * Math.sin(a - .7)))), b = crown(a, clamp(t, 0, 1), .3 + .42 * w ** .7 + d); return [b[0], base(a) + h, b[2]] }
      surf(k, B, { m: band, ps: folds * 5, qs: n, turn: true, id: 81 }); surf(k, (p, q) => B(1, q, -.75 * p), { m: band, ps: 1, qs: n, turn: true, id: 81 })
    }
    if (badge && up) { const a = sgn * 1.5, p = brim(a, .62, -.2), u = unit(sub(brim(a, .7, -.2), brim(a, .54, -.2))), t = unit([Math.cos(a), 0, -Math.sin(a)]), x = t, z = unit(cross(x, u)); placed(k, p, x, u, z, () => badge(k)) }
    if (st) chinStrap(k, { m: st, y: 16.6, z: -1.2, x: 8.4, w: 1.0, under: [.9, 6.4], buckle: 'glass', at: .42 })
  }, tilt)))
  return { crown, brim }
}
/** The badge of the Australian forces, a rising sun of dark bronze, 4.6 cm wide: a fan of rays around a crown, a scroll below. */
export const risingSun = (k, { m = 'glass' } = {}) => {
  const n = 9, P = []; for (let i = 0; i < n; i++) { const a0 = lerp(-1.62, 1.62, i / n), a1 = lerp(-1.62, 1.62, (i + 1) / n), am = (a0 + a1) / 2, r = 2.15 + .3 * Math.cos(am * 2); P.push([Math.sin(a0) * r * .84, Math.cos(a0) * r * .84], [Math.sin(am) * r, Math.cos(am) * r]) } P.push([Math.sin(1.62) * 1.9, Math.cos(1.62) * 1.9])
  D.flat(k, [...P, [1.5, -.5], [-1.5, -.5]].reverse(), 0, .3, m, .08); k.at(0, .1, .3, () => k.lathe([[.85, 0], [.7, .3], [0, .45]], { axis: 'z', n: 8, m })); D.flat(k, [[-2.1, -.2], [-1.2, -.75], [1.2, -.75], [2.1, -.2], [1.9, -.75], [1.1, -1.3], [-1.1, -1.3], [-1.9, -.75]].reverse(), .1, .4, m, .06)
}

// ================================================================ the rifle
/** The rifle No. 1 Mk III* (the SMLE), 113 cm long with a blunt nose, its wood running on to the muzzle, and its loose web sling. strap: the slot of the sling or null, sag: how far it hangs. bayonet: the long sword bayonet of 1907 fixed on it. */
export const smle = { ...D.no4, draw(k, o = {}) {
  guns.no4.draw(k, { no1: true, strap: null }); for (const s of [1, -1]) k.at(s * 2.05, 0, 0, () => fin(k, [[-1.8, -1.5], [14, -1.2], [14, -4.2], [3.6, -5], [2.6, -6.2], [-1.2, -6.3]], .5, { m: 'frame', b: .15 }))
  if (o.bayonet) { k.at(0, -4.2, 0, () => { k.at(0, 0, 74.4, () => k.box(1.5, 7.2, 1.3, { m: 'metal', b: .2 })); k.at(0, -.4, 68, () => k.box(2.2, 3, 12, { m: 'frame', b: .5 })); k.at(0, -.3, 97, () => k.box(.7, 2.6, 44, { m: 'metal', b: .25 })); k.at(0, .1, 120.4, () => k.box(.5, 1.4, 3.4, { m: 'metal', b: .2 }), [.1, 0, 0]) }) }
  if (o.strap !== null) D.webSling(k, { m: o.strap ?? 'trim', sag: o.sag ?? 9 })
} }

// ================================================================ the kukri
/** The heavy bent knife of the Gurkhas, 43 cm long, along Z with the edge down (-Y): the grip of dark wood from z -12 to 0 with its flared end, the blade with the notch at its root, 3.8 cm wide there and 6.3 at the broad belly behind the bend, its ground edge a darker strip. steel: its slot (bright: in the lighter tone), wood: the grip. Give it to soldier() as gun with a free pose: blade up and edge forward is rot [-PI / 2, 0, 0]. */
export const kukri = {
  len: 43, trigger: false, muzzle: 31, grip: { at: [0, .1, -5.6], bar: [0, 0, 1], back: [-1, 0, 0], thick: 1.7 }, draw(k, { steel = 'metal', wood = 'frame', brass = 'glass' } = {}) {
    // the blade is kept bright: in the lighter tone of the steel, its ground edge darker
    dyed(k, { [steel]: [steel, true] }, () => k.one(() => fin(k, [[-.6, 1.7], [6.4, 1.8], [11, 1.65], [15, 1.2], [20.3, -.2], [26, -2.9], [29.8, -6.1], [31.6, -8.4], [27.7, -8.8], [22.8, -8.15], [18, -6.5], [13.1, -4.1], [8.6, -2.5], [3.7, -2.2], [2.9, -1.3], [2.2, -2.2], [-.6, -2.1]], .8, { m: steel, b: .22 })))
    k.one(() => fin(k, [[30.6, -8.3], [27, -7.8], [22.9, -7.0], [18.3, -5.4], [13.4, -3.1], [8.7, -1.7], [4.2, -1.5], [3.9, -2.15], [8.6, -2.4], [13.1, -4.0], [18, -6.4], [22.8, -8.05], [27.7, -8.7]], .86, { m: steel, b: 0 }))
    k.at(0, 0, 0, () => k.lathe([[0, -12.4], [1.9, -12.3], [2.15, -11.6], [1.75, -10.2], [1.3, -8.4], [1.45, -6.4], [1.75, -5.6], [1.45, -4.8], [1.4, -2.2], [1.6, -.9]], { axis: 'z', n: 10, m: wood }), [0, 0, 0], [.82, 1.15, 1]); k.at(0, 0, 0, () => k.lathe([[1.62, -1], [1.75, -.8], [1.75, .5], [0, .6]], { axis: 'z', n: 10, m: brass }), [0, 0, 0], [.82, 1.15, 1])
  },
}
/** Its sheath of dark leather, 34 cm long, with a brass tip and the frog: a broad brown band with two loops that go over the belt and down behind it. In centimetres, its mouth at the top, turned so that the bend of the blade looks to +X. knife: the kukri is in it. lean: how far it hangs aslant below its upright loops. Hang it behind the right hip: hang(k, S, BELT, around(S, BELT, -.36), () => kukriSheath(k, { lean: .42 })). */
export const kukriSheath = (k, { m = 'rubber', frog = 'frame', brass = 'glass', knife = false, wood = 'frame', lean = 0 } = {}) => {
  for (const x of [-1.9, 1.9]) { k.at(x, -1.2, .8, () => k.box(1.9, 8.6, .8, { m: frog, b: .1 })); k.at(x, 3.0, -.3, () => k.box(1.9, .7, 2.9, { m: frog, b: .1 })) }
  k.at(0, -3.4, 3.1, () => {
    const R = [[0, 0, 2.9, 1.5], [-5, -.3, 3.0, 1.5], [-10, 0, 3.2, 1.4], [-14, .7, 3.5, 1.35], [-19, 2.3, 3.5, 1.25], [-24, 4.5, 3.0, 1.1], [-28.4, 6.8, 2.1, .9]], ring = ([y, x, a, b]) => Array.from({ length: 12 }, (_, i) => { const v = i / 12 * TAU; return [x + Math.cos(v) * a, y - .3 * Math.cos(v) * clamp(-y / 9, 0, 2), Math.sin(v) * b] })
    loftRings(k, R.map(ring), m); loftRings(k, [ring([-28, 6.6, 2.25, 1.0]), ring([-31, 8.4, 1.3, .7]), ring([-33.6, 10.1, .25, .25])], brass); loftRings(k, [ring([.4, 0, 3.15, 1.75]), ring([-5.6, -.3, 3.3, 1.8])], frog)
    if (knife) k.at(0, .6, 0, () => { k.lathe([[1.6, -.4], [1.4, 1.2], [1.45, 4], [1.75, 4.8], [1.45, 5.6], [1.3, 7.6], [1.75, 9.4], [2.15, 10.8], [1.9, 11.5], [0, 11.6]], { n: 10, m: wood }) }, [0, 0, .1], [1.15, 1, .82])
  }, [0, 0, lean])
}
/** A skin over rings of points, one below the other, with a smooth shade. */
const loftRings = (k, G, m) => k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); const n = G[0].length, N = G.map((r, i) => r.map((p, j) => unit(cross(sub(r[(j + 1) % n], r[(j + n - 1) % n]), sub((G[i + 1] ?? r)[j], (G[i - 1] ?? r)[j]))).map(v => -v))), c = G.map(r => [0, 1, 2].map(q => r.reduce((a, p) => a + p[q], 0) / n)), out = (p, v, e) => (v[0] * (p[0] - e[0]) + v[2] * (p[2] - e[2]) < 0 ? v.map(x => -x) : v); G.forEach((r, i) => r.forEach((p, j) => { N[i][j] = out(p, N[i][j], c[i]) })); for (let i = 0; i + 1 < G.length; i++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, A = [G[i][j], G[i][q], G[i + 1][q], G[i + 1][j]], M = [N[i][j], N[i][q], N[i + 1][q], N[i + 1][j]], f = cross(sub(A[1], A[0]), sub(A[2], A[0])); if (f[0] * M[0][0] + f[1] * M[0][1] + f[2] * M[0][2] < 0) { A.reverse(); M.reverse() } k.quad(...A, M) } for (const [r, up] of [[G[0], 1], [G[G.length - 1], -1]]) for (let j = 1; j + 1 < n; j++) k.tri(r[0], r[j], r[j + 1], [0, up, 0]) })
