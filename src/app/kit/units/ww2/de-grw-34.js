// The German 8 cm mortar with its crew. Here too: crewman(), a man in any posture for every weapon team, and mortarBomb(), the finned bomb of every mortar.
// Everything is in metres, inside real(): +X is the left of the weapon, +Z where it points, y = 0 the ground.
import { Euler, Matrix4, Vector3 } from 'three'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { M, beam, box, brick, pipe, put, real } from './rolling.js'
import { BELT, around, coats, face, gear, hand, hang, helmets, trousers, wraps } from './people.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ a man in any posture
/** One unit of the man (people.js) in metres. */
const MAN = .1765
/** The middle joint and the end of a limb from a to b with the lengths l1 and l2; it bends to pole. front: the way the bend looks. */
const bend = (a, b, l1, l2, pole) => { const d = sub(b, a), n = unit(d), l = Math.max(Math.abs(l1 - l2) + .3, Math.min(l1 + l2 - .015, Math.hypot(...d))), x = (l1 * l1 - l2 * l2 + l * l) / 2 / l, h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = unit(add(pole, n, -dot(pole, n))); return { mid: add(add(a, n, x), p, h), end: add(a, n, l), front: p } }
/** A leg with its knee on the ground, h below the hip. */
const kneel = (hip, h, { down: [x, z], shin: [u, w] = [-x, -z], dug = false }, dir) => { const d = unit(dir([x, 0, z])), e = unit(dir([u, 0, w])), g = v => v / MAN, y = Math.min(h - g(.075), 2.33), mid = add(add(hip, d, Math.sqrt(2.34 ** 2 - y * y)), [0, -1, 0], y), up = g(dug ? .16 : .04), end = add(add(mid, e, Math.sqrt(2.16 ** 2 - up * up)), [0, up, 0]); return { mid, end, front: unit(add(d, [0, -1, 0], .6)), toe: dug ? unit(add([0, -1, 0], e, -.1)) : unit(add(e, [0, -.12, 0])) } }
/** Leaves out triangles without a surface, as at the tip of a turned shape. */
export const spare = k => { if (!k.spare) { const tri = k.tri; k.spare = true; k.tri = function (a, b, c, ...o) { const n = cross(sub(b, a), sub(c, a)); return n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-14 ? undefined : tri.call(this, a, b, c, ...o) } } return k }
/**
 * A man who kneels, squats, sits or lies, in metres (inside real). at: the middle between his hips; turn: which way he looks (0: forward, above 0 to his left).
 * tip, lean: how far his hips and his chest bend forward (PI / 2: he lies on his belly); side: how far the chest leans over to his right; twist: how far the chest turns to his left.
 * look, nod, tilt: his head, to his left, down and over to his right; it does not follow the chest.
 * legs: [left, right], each { at: the ankle (.106 over the ground on a flat foot), knee: the way the knee points, toe: the way the toes point }, or for a knee on the ground { down: [x, z] the way the thigh goes, shin: [x, z] the way the shin goes behind it (default: back), dug: the toes stand in the ground }. arms: [left, right], each { at, bar, back, elbow, r, trigger }: the middle of what the hand holds, the way of that bar, the way the back of the hand looks,
 * where the elbow goes, how thick the bar is in centimetres, and the way of a finger on a trigger. A hand out of reach pulls its shoulder along, and then falls short.
 * coat, trousers: from people.js. head(k), belt(k, S), chest(k, S), back(k, S): as for soldier(). glove: the colour of the hands.
 */
export function crewman(k, { at, turn = 0, tip = 0, lean = .1, side = 0, twist = 0, look = 0, nod = 0, tilt = 0, legs, arms, coat: C, trousers: L, head, glove = 'accent', belt, chest, back }) {
  spare(k)
  const c = Math.cos(turn), n0 = Math.sin(turn), dir = ([x, y, z]) => [x * c - z * n0, y, x * n0 + z * c], own = p => dir(sub(p, at)).map(v => v / MAN)
  const waist = [0, .9 * Math.cos(tip), .9 * Math.sin(tip)], trunk = new Matrix4().makeRotationFromEuler(new Euler(lean, 0, side, 'YXZ')).multiply(new Matrix4().makeRotationY(twist)), up = p => add(waist, new Vector3(...p).applyMatrix4(trunk).toArray())
  const bone = (a, b, front, s, fn) => put(k, a, sub(a, b), () => k.at(0, 0, 0, fn, [0, 0, 0], [s, 1, 1]), front)
  k.at(...at, () => {
    k.at(...waist, () => { L.seat(k); const S = C.pelvis(k); belt?.(k, S) }, [tip, 0, 0])
    k.at(...waist, () => k.at(0, 0, 0, () => { const S = C.torso(k); chest?.(k, S); back?.(k, S) }, [0, twist, 0]), [lean, 0, side])
    k.at(...up([0, 2.48, .08]), () => head(k), [nod, look, tilt])
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const F = legs[i], J = F.down ? kneel([s * .52, 0, .05], at[1] / MAN, F, dir) : bend([s * .52, 0, .05], own(F.at), 2.34, 2.16, dir(F.knee)), f = F.down ? J.toe : unit(dir(F.toe)), shin = sub(J.mid, J.end)
      bone([s * .52, 0, .05], J.mid, J.front, s, () => L.thigh(k, 2.34, s)); bone(J.mid, J.end, J.front, s, () => L.shin(k, 2.16, s))
      if (F.shoe !== false) put(k, J.end, unit(add(shin, f, -dot(shin, f))), () => k.at(0, 0, 0, () => L.boot(k), [0, 0, 0], [s, 1, 1]), f)
      const H = arms[i], y = unit(dir(H.bar)), b = dir(H.back), x = unit(add(b, y, -dot(b, y))).map(v => v * s), z = cross(x, y), w = add(add(own(H.at), z, -.55), x, s * .12)
      let sh = up([s * 1.0, 1.83, -.02]); const far = Math.hypot(...sub(w, sh)) - 3.1; if (far > 0) sh = add(sh, unit(sub(w, sh)), Math.min(.42, far))
      const A = bend(sh, w, 1.68, 1.5, dir(H.elbow ?? [s * .8, -.7, -.5])); bone(sh, A.mid, A.front, s, () => C.upper(k, 1.68, s)); bone(A.mid, A.end, A.front, s, () => C.fore(k, 1.5, s))
      if (!H.bare) put(k, add(add(A.end, z, .55), x, -s * .12), y, () => k.at(0, 0, 0, () => hand(k, { m: glove, bar: H.r ?? 1.9, trigger: H.trigger ?? false }), [0, 0, 0], [s, 1, 1]), z)
    }
  }, [0, turn, 0], MAN)
}

// ================================================================ what a mortar needs
/**
 * A mortar bomb that flies along +Y, its middle at 0: a drop of steel with a fuze, a tail tube and fins. r: how thick, l: how long over all, belly: where it is thickest (0..1 from the tail), fins: how many, m: its colour, nose: that of the fuze, tail: that of the fins, band: a painted ring.
 */
export function mortarBomb(k, { r = .0405, l = .33, belly = .66, fins = 8, m = 'frame', nose = 'metal', tail = 'metal', band = null, boom = .3 } = {}) {
  const y = t => (t - .5) * l, rr = t => { const a = boom, q = t < belly ? (t - a) / (belly - a) : 1 - (t - belly) / (.93 - belly); return t < belly ? r * lerp(.42, 1, Math.sin(q * PI / 2)) : r * lerp(.36, 1, Math.sin(q * PI / 2)) }, T = [0, .2, .42, .68, 1].map(q => lerp(boom, belly, q)).concat([.2, .5, .78, 1].map(q => lerp(belly, .93, q)))
  k.lathe([[0, y(boom)], ...T.map(t => [rr(t), y(t)])], { m, n: 12, soft: true }); k.lathe([[r * .36, y(.93)], [r * .3, y(.985)], [r * .14, y(1)], [0, y(1)]], { m: nose, n: 10 }); if (band) k.lathe([[r * .99, y(belly - .05)], [r * 1.03, y(belly - .04)], [r * 1.03, y(belly + .02)], [r * .99, y(belly + .03)]], { m: band, n: 12 })
  k.lathe([[0, y(0)], [r * .32, y(0)], [r * .32, y(boom)], [r * .42, y(boom + .02)]], { m: tail, n: 8 }); k.one(() => ring(fins, a => k.at(0, 0, 0, () => k.at(0, y(.09), r * .62, () => brick(k, .0035, l * .17, r * .66, { m: tail })), [0, a, 0])))
}
/** A tube along +Y from its foot at 0: way = [[y, r]...] up to the muzzle, bore: the hole. bare: the slot of the worn steel ring at the muzzle, or null. */
export function mortarTube(k, way, bore, { m = 'main', n = 18, bare = 'metal' } = {}) { const [l, r] = way[way.length - 1]; k.lathe([[0, way[0][0]], ...way.map(([y, q]) => [q, y])], { m, n, hi: [] }); k.lathe([[r, l], [r * .985, l + .004], [bore, l + .004]], { m: bare ?? m, n }); k.lathe([[bore, l + .004], [bore * .96, l - .14], [0, l - .14]], { m: 'ink', n }) }
/** A steel or wooden box that lies open, its foot at y = 0: w wide, h high, l long, th thick; what is in it is drawn by inside(k), from its floor. lid: how far the lid stands open (radians), hung on its back edge (-Z). */
export function openCase(k, w, h, l, { m = 'main', inner = 'ink', lid = 1.9, lidH = .03, th = .012, inside, catches = 'metal' } = {}) {
  k.at(0, th / 2, 0, () => brick(k, w, th, l, { m: inner })); for (const s of [1, -1]) { k.at(s * (w - th) / 2, h / 2, 0, () => box(k, th, h, l, { m, b: .003 })); k.at(0, h / 2, s * (l - th) / 2, () => box(k, w, h, th, { m, b: .003 })); k.at(s * w * .3, h * .72, l / 2 + .004, () => brick(k, .03, .045, .012, { m: catches })) }
  k.at(0, h, -l / 2, () => { k.at(0, lidH / 2, l / 2, () => { box(k, w, lidH, l, { m, b: .004 }); k.at(0, -lidH * .5, 0, () => brick(k, w * .9, .004, l * .88, { m: inner })) }) }, [-lid, 0, 0]); inside?.(k, th)
}

// ================================================================ the weapon
/** Where things are on the mortar when it stands at 62 degrees: the foot of the tube, its way, the muzzle, the cross slide and the head of the legs. */
const EL = 62 * PI / 180, FOOT = [0, .125, -.36], WAY = [0, Math.sin(EL), Math.cos(EL)], LONG = 1.143
const onTube = (d, off = 0, x = 0) => [x, FOOT[1] + WAY[1] * d - WAY[2] * off, FOOT[2] + WAY[2] * d + WAY[1] * off]
export const GRW = { muzzle: onTube(LONG), way: WAY, wheel: onTube(.72, .115, -.2), sight: onTube(.74, .1, .22) }
/** The 8 cm GrW 34 without its crew. m: its paint, steel: bare metal and the grips. */
export function grw34(k, { m = 'trim', steel = 'metal' } = {}) {
  // the base plate leans towards the tube: an oblong with a rim, ribs below, the cup in its middle and the carrying handle behind
  const plate = [[-.28, -.17], [-.21, -.235], [.21, -.235], [.28, -.17], [.28, .235], [-.28, .235]]
  k.at(0, .085, -.36, () => {
    k.plate(plate, .022, { m, b: .007 }); k.at(0, .02, 0, () => k.lathe([[.115, 0], [.105, .012], [.062, .02], [.058, .04], [.035, .05], [0, .05]], { m, n: 18, hi: [1] }))
    for (const [x, z, w, l] of [[0, .222, .54, .02], [0, -.225, .4, .02], [.27, .03, .02, .38], [-.27, .03, .02, .38]]) k.at(x, .026, z, () => box(k, w, .014, l, { m, b: .003 }))
    for (const a of [.6, -.6, 2.2, -2.2]) k.at(0, .024, 0, () => k.at(0, 0, .15, () => box(k, .016, .014, .1, { m, b: .003 })), [0, a, 0])
    for (const x of [-.18, 0, .18]) k.at(x, -.035, -.02, () => box(k, .018, .07, .36, { m: steel, b: .003 })); for (const z of [-.16, .13]) k.at(0, -.035, z, () => box(k, .44, .07, .018, { m: steel, b: .003 }))
    pipe(k, [[-.075, .02, -.215], [-.075, .075, -.225], [-.06, .09, -.228], [.06, .09, -.228], [.075, .075, -.225], [.075, .02, -.215]], .0085, m, 7)
  }, [.2, 0, 0])
  put(k, FOOT, WAY, () => {
    mortarTube(k, [[0, .024], [.028, .03], [.032, .044], [.05, .056], [.128, .056], [.13, .0485], [1.05, .0485], [1.052, .053], [1.066, .053], [1.068, .0485], [1.1, .0485], [1.102, .054], [1.135, .054], [1.139, .052]], .0407, { m })
    // the collar with its clamp
    k.lathe([[.05, .655], [.066, .66], [.066, .78], [.05, .785]], { m, n: 18, hi: [1] }); k.one(() => { for (const s of [1, -1]) k.at(s * .068, .72, .0, () => box(k, .03, .075, .03, { m, b: .004 })) }); pipe(k, [[.075, .74, 0], [.095, .77, -.01], [.1, .83, -.02]], .008, steel, 6)
    k.at(0, 0, 0, () => { k.one(() => { for (const y of [.69, .75]) k.at(0, y, .066, () => k.lathe([[.011, 0], [.009, .01], [0, .012]], { axis: 'z', n: 6, m: steel })) }) })
  }, [0, 0, 1])
  // the slide across, in front of the tube: its tube with the end pieces, the block above it, the fluted wheel at the right, the sight at the left
  const S = onTube(.72, .115), at = (x, y, z) => add(S, [x, y, z]), up = [0, Math.sin(1.1), -Math.cos(1.1)]
  k.at(...S, () => {
    k.lathe([[0, -.155], [.03, -.155], [.03, -.12], [.022, -.115], [.022, .115], [.03, .12], [.03, .155], [0, .155]], { axis: 'x', m, n: 12, hi: [1, 5] }); k.lathe([[.024, -.07], [.035, -.065], [.035, .065], [.024, .07]], { axis: 'x', m, n: 12 })
    k.at(0, .045, -.045, () => { box(k, .15, .05, .1, { m, b: .008 }); k.at(0, .035, .01, () => box(k, .1, .03, .055, { m, b: .006 })); k.at(0, .052, .01, () => brick(k, .07, .008, .02, { m: 'glass' })) }, [.45, 0, 0]); for (const s of [1, -1]) beam(k, [s * .05, .01, -.01], [s * .055, .0, -.12], .022, .04, { m })
    k.at(-.155, 0, 0, () => { k.lathe([[0, 0], [.016, 0], [.016, -.02], [.044, -.024], [.046, -.032], [.046, -.056], [.04, -.062], [0, -.062]].map(([r, x]) => [r, x]).reverse(), { axis: 'x', m: steel, n: 14, hi: [4] }); k.one(() => ring(7, a => k.at(-.044, Math.cos(a) * .045, Math.sin(a) * .045, () => brick(k, .03, .012, .012, { m: steel }), [a, 0, 0]))) })
    // the sight: a bracket, the drum of the bearings, the small telescope
    k.at(.19, .01, .0, () => { box(k, .07, .03, .035, { m: steel, b: .004 }); k.at(.03, .055, 0, () => { k.lathe([[0, -.035], [.026, -.035], [.026, .0], [.032, .003], [.032, .016], [.022, .02], [0, .02]], { m: steel, n: 12, hi: [3] }); k.at(0, .045, -.045, () => { k.lathe([[0, 0], [.013, 0], [.016, .006], [.016, .03], [.012, .034], [.012, .085], [.0165, .09], [.0165, .11], [0, .11]], { axis: 'z', m: steel, n: 10 }); k.lathe([[.012, .111], [0, .113]], { axis: 'z', m: 'glass', n: 10 }) }); k.at(.03, -.01, 0, () => k.lathe([[.014, 0], [.014, .018], [0, .02]], { axis: 'x', m: steel, n: 8 })) }) })
  })
  // the screw that lifts it, the head of the legs, the sleeve of the screw below
  const H = at(0, -.2, .1), low = at(0, -.46, .235); k.at(0, 0, 0, () => pipe(k, [S, H], .0145, steel, 8)); put(k, at(0, -.075, .037), sub(S, H), () => k.lathe([[.02, -.03], [.026, -.026], [.026, .03], [.018, .045]], { m, n: 10 })); pipe(k, [H, low], .0185, m, 9); put(k, low, sub(low, H), () => k.lathe([[.021, -.03], [.021, .005], [0, .006]], { m, n: 9 }))
  put(k, H, [0, .3, 1], () => { k.plate([[-.085, .0], [-.06, -.04], [.06, -.04], [.085, .0], [.06, .04], [-.06, .04]], .05, { m, b: .006 }); k.one(() => { for (const x of [-.055, 0, .055]) k.at(x, .05, 0, () => k.lathe([[.015, 0], [.012, .009], [0, .01]], { m: steel, n: 7 })) }) }); k.at(...add(H, [0, .045, -.02]), () => k.lathe([[.024, -.03], [.03, -.02], [.03, .02], [.02, .03]], { m, n: 10 }))
  k.mirror(() => {
    const a = add(H, [.07, -.02, .01]), f = [.36, .012, .56], l = sub(f, a), p = t => add(a, l, t); put(k, a, sub(a, f), () => k.lathe([[.018, -.1], [.024, -.09], [.024, -.03], [.03, -.02], [.03, .015], [0, .02]], { m, n: 10 }))
    pipe(k, [a, p(.72)], .0185, m, 9); pipe(k, [p(.7), p(.97)], .0145, m, 8); put(k, p(.72), sub(a, f), () => { k.lathe([[.021, -.022], [.026, -.018], [.026, .02], [.02, .024]], { m, n: 9 }); k.at(0, 0, .03, () => box(k, .014, .03, .03, { m: steel, b: .003 })); k.at(0, 0, .05, () => k.lathe([[.006, -.03], [.006, .03], [0, .03]], { axis: 'x', m: steel, n: 6 })) }, [0, 0, 1])
    // the foot: a round claw over a spike
    k.at(f[0], .012, f[2], () => { k.lathe([[0, 0], [.055, .0], [.058, .006], [.04, .02], [.02, .03], [.018, .05]], { m, n: 12, hi: [1] }) }, [.12, 0, -.1])
  })
  // the ribbed handle that levels it, from the head of the left leg across to the right
  const h0 = add(H, [.085, -.05, .035]), h1 = add(H, [-.15, -.075, .075]), d = unit(sub(h1, h0)); pipe(k, [h0, add(h1, d, -.08)], .013, m, 8); put(k, add(h1, d, -.09), d, () => { k.lathe([[.014, 0], [.024, .006], [.024, .08], [.019, .088], [0, .088]], { m: steel, n: 10 }); k.one(() => ring(6, a => k.at(Math.sin(a) * .023, .045, Math.cos(a) * .023, () => brick(k, .008, .066, .008, { m: steel }), [0, a, 0]))) })
}

// ================================================================ the crew
/** What a German of the later war wears here: field blouse, trousers over canvas gaiters, steel helmet, belt with braces, bread bag and bottle. pistol: at his belt. gaiters: their slot. Give it to crewman() with a posture. */
export const landser = ({ pistol = false, gaiters = 'panel', bags = 'panel', helmet: H = {}, look: L = {}, long = .82, tin = false, dress, ...posture }) => ({
  coat: coats.feldbluse({ long, pockets: 2, piping: null, tabs: null, stud: 'metal' }), trousers: trousers({ m: 'main', to: 1.5, boots: { m: 'metal' }, wear: wraps.anklets({ m: gaiters, strap: 'metal' }) }), head: k => { face(k, L); helmets.stahlhelm(k, { ...H, dress }) },
  belt(k, S) { gear.belt(k, S, { buckle: 'box' }); if (pistol) hang(k, S, BELT, around(S, BELT, .14), () => gear.holster(k), { off: .6 }); if (bags) { hang(k, S, BELT - .1, around(S, BELT, -.38), () => gear.breadBag(k, { m: bags }), { off: .8 }); hang(k, S, BELT - .28, around(S, BELT, -.31), () => gear.feltBottle(k), { off: 7.4 }) } if (tin) hang(k, S, BELT + .34, around(S, BELT, .42), () => k.at(12, 1, 0, () => gear.gasTin(k, { m: bags }), [0, 0, -1.2]), { off: 1 }) },
  chest: (k, S) => gear.yStraps(k, S), ...posture,
})
/** The steel box for three 8 cm bombs, standing upright: pressed in a cross. */
export const bombCase = (k, { m = 'trim' } = {}) => { k.at(0, .2, 0, () => { box(k, .33, .4, .12, { m, b: .012 }); for (const s of [1, -1]) for (const a of [.66, -.66]) k.at(0, 0, s * .061, () => box(k, .018, .4, .008, { m, b: .002 }), [0, 0, a]) }); pipe(k, [[-.06, .4, 0], [-.055, .43, 0], [.055, .43, 0], [.06, .4, 0]], .008, 'metal', 6) }

// The 8 cm mortar of 1934 on its square plate with the handle behind: a long smooth tube with two rings at the muzzle, a cross slide with a fluted wheel, a slanted ribbed handle between two thin legs on round claws. The gunner kneels at the sight on its left, the loader brings a red-brown bomb from the right.
models['de-grw-34-81mm'] = {
  family: 'de-grw-34', real: true,
  paint: { main: '#7d836c', panel: '#7e7a55', trim: '#b79a5b', frame: '#7c4530', metal: '#45464a', rubber: '#5d6455', glow: '#fff0c4', accent: '#dfae88', ink: '#15120f', glass: '#d6e4df' },
  paints: { dak: { main: '#a99a6b', panel: '#8d8358', trim: '#c4a873', rubber: '#b39c69' } },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = GRW, g = rig.add('main', tur, k => real(k, () => grw34(spare(k))))
    rig.add('turret', tur, k => real(k, () => crewman(k, landser({
      pistol: true, at: [.6, .285, -.42], turn: -.3, tip: .1, lean: .34, twist: -.1, look: -.12, nod: .16,
      legs: [{ at: [.74, .106, .1], knee: [.3, .9, .5], toe: [.1, -.05, 1] }, { down: [-.5, 1], shin: [.1, -1] }],
      arms: [{ at: add(W.sight, [.075, .0, .0]), bar: [1, 0, 0], back: [0, .5, -1], elbow: [.9, -.8, 0], r: 1.4 }, { at: add(W.sight, [-.1, -.16, -.08]), bar: [0, 1, .3], back: [-.4, .1, -1], elbow: [-.3, -1, -.2], r: 1.5 }],
    }))))
    const B = add(add(W.muzzle, W.way, .17), [-.15, .0, -.16])
    rig.add('body', tur, k => real(k, () => {
      crewman(k, landser({
        at: [-.52, .475, -.46], turn: .5, tip: .12, lean: .27, twist: .1, look: .3, nod: -.08,
        legs: [{ at: [-.42, .106, .0], knee: [.1, .9, .6], toe: [.25, -.05, 1] }, { down: [-.1, 1], shin: [-.35, -1], dug: true }],
        arms: [{ at: add(B, W.way, -.085), bar: W.way, back: [.9, 0, .3], elbow: [.3, -1, .3], r: 1.9 }, { at: add(B, W.way, .02), bar: W.way, back: [-1, .1, -.1], elbow: [-.8, -.8, 0], r: 3.5 }],
      }))
      put(k, B, W.way, () => mortarBomb(k))
      k.at(-.95, 0, .12, () => openCase(k, .42, .12, .36, { m: 'trim', inner: 'metal', lid: 1.95, inside: (q, y) => { for (const x of [-.12, 0, .12]) q.at(x, y + .042, 0, () => mortarBomb(q), [PI / 2, 0, 0]) } }), [0, .5, 0])
      k.at(-1.2, 0, -.34, () => bombCase(k), [0, 1.0, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
