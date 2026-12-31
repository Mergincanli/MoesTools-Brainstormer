// The British 3-inch mortar with two men of a commando. Here too: commando(), their dress for every weapon team. In metres, inside real(): +X is the left of the weapon, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cover } from '../../beasts.js'
import { lerp, sub, unit } from '../../forms.js'
import { M, beam, box, brick, pipe, put, real } from './rolling.js'
import { BELT, CM, around, button, face, hang, surf } from './people.js'
import { belt37, beret, blouse, bottle37, braceEnds, commandoSigns, dagger, pouch37, ropeSling, ropeWaist, serge, softCollar, straps37, weary } from './uk-dress.js'
import { mortarTube, openCase, spare } from './de-grw-34.js'
import { flex, posed } from './us-mortar.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ================================================================ what both teams use
/** The colours of a commando team, those of the single commandos: brown battledress, olive steel, pale webbing, the green of the beret, the red of the signs. glass: bare steel. */
export const COMMANDO = { main: '#6d5f42', panel: '#5a6040', trim: '#a39a74', frame: '#6e5436', metal: '#3e3e39', rubber: '#31473a', glow: '#a12c22', accent: '#d3a07c', ink: '#15120f', glass: '#a3a79f' }
/** The blouse of the battledress for posed(): the collar lies open, the shirt without a collar and the skin of the throat show in it, and the trunk ends at the root of the neck. Options as blouse(). */
export const fieldBlouse = o => {
  const B = blouse({ neck: null, to: 1.86, ...o, over(k, S) {
    const V = (top, to, w, h, m) => cover(k, S, { u: [S.to(top), S.to(to)], v: [q => -w * (1 - q) - .015, q => w * (1 - q) + .015], h, m, b: 0, na: 4, nb: 2, sink: .02, worn: false }); V(2.36, 1.84, .5, .028, 'trim'); V(2.42, 2.1, .4, .045, 'accent')
    softCollar(k, { m: o?.m ?? 'main', gap: .52 }); button(k, S, 2.0, .2, { m: o?.stud ?? 'frame', r: .9, d: .05 }); o?.over?.(k, S)
  } }), inside = ([x, y, z]) => y > 2.24 && Math.hypot(x / .455, (z - .06) / (y > 2.4 ? .4 : .44)) < 1.03
  return { ...B, cloth: o?.m ?? 'main', torso(k) { let S; flex(k, null, () => { S = B.torso(k) }, (a, b, c) => inside(a) && inside(b) && inside(c)); return S } }
}
/**
 * What a commando of a weapon crew wears: the battledress with the signs of the commandos on both sleeves, web belt and anklets, the green beret. Give it to posed() with a posture.
 * who, beard (0 to 1), hair, eyes (where he looks): his face. knit: the cap comforter in place of the beret. rope: 'chest', 'waist' or null for the toggle rope. pouches: with both large pouches and the straps over the shoulders; else the bare belt. bottle, knife: what else hangs on him. web: the slot of buckles.
 */
export const commando = ({ who = 'a', beard = .7, hair = 'frame', eyes = 0, knit = false, rope = 'chest', pouches = false, bottle = false, knife = false, web = 'metal', more, ...posture }) => ({
  coat: fieldBlouse({ badges: (k, S) => commandoSigns(k, S, { m: 'glow' }) }),
  legsOf: { ...serge({ metal: web, more(k, s, S) { if (knife && s < 0) hang(k, S, -1.0, 1.4, () => dagger(k), { off: .4 }) } }), cloth: 'main' },
  head(k) { face(k, { who, hair, look: eyes, id: 70 }); weary(k, { who, beard, lines: .8 }); knit ? comforter(k) : beret(k) },
  belt(k, S) { belt37(k, S, { metal: web }); if (!pouches) braceEnds(k, S, { metal: web }); if (bottle) hang(k, S, BELT - .04, around(S, BELT, -.3), () => bottle37(k, { m: 'main', metal: web }), { off: 1.2 }); if (rope === 'waist') ropeWaist(k, S) },
  chest(k, S) { if (pouches) { straps37(k, S, { metal: web, pack: false }); k.mirror(() => hang(k, S, .74, .58, () => pouch37(k, { metal: web }), { off: .3 })) } if (rope === 'chest') ropeSling(k, S); more?.(k, S) }, ...posture,
})
/** A bare screw from a to b with n turns of a coarse thread; with a large r and thin core also a coil spring. */
export const screw = (k, a, b, { r = .014, core = .8, n = 14, m = 'metal', sides = 9 } = {}) => { const d = sub(b, a), l = Math.hypot(...d), w = l / n, P = [[0, 0]]; for (let i = 0; i < n; i++) P.push([r * core, i * w], [r, (i + .5) * w]); P.push([r * core, l], [0, l]); put(k, a, d, () => k.lathe(P, { m, n: sides })) }

/** The cap comforter: a knitted tube of wool pulled over the head, with a band turned up all around; its loose top falls over to one side. In the frame of head(k). */
export const comforter = (k, { m = 'main' } = {}) => {
  const R = [[15.6, .955, 0, 0], [15.0, 1, 0, 0], [15.8, 1.05, 0, 0], [20.0, 1.07, 0, 0], [20.7, 1.03, 0, 0], [20.6, 1.035, 0, 0], [23.6, 1.0, -.1, -.4], [26.4, .84, -.7, -1.2], [28.6, .6, -1.8, -2.4], [29.4, .3, -3.2, -3.6], [29.0, 0, -4.2, -4.4]], n = R.length - 1
  const at = (i, v) => { const [y, r, x, z] = R[i], c = Math.cos(v), up = Math.max(0, y - 21) / 8, w = r * (1 + .05 * up * Math.sin(v * 3 + 1)); return [Math.sin(v) * w * 9.3 + x, y + (y < 21 ? 1.5 * c - 1.1 : .4 * c) + .8 * up * Math.sin(v * 2 + .6), c * w * (c > 0 ? 10.5 : 11.9) - .5 + z].map(e => e * CM) }
  surf(k, (p, q) => at(4 + Math.round(p * (n - 4)), q * 2 * PI), { m, ps: n - 4, qs: 17, id: 78, turn: true }); surf(k, (p, q) => at(Math.round(p * 5), q * 2 * PI), { m, ps: 5, qs: 17, id: 77, turn: true })
  // the ribs of the knitting on the band
  k.one(() => { for (let i = 0; i < 30; i++) { const v = i / 30 * 2 * PI, o = .06 * CM, P = [at(2, v - .012), at(2, v + .012), at(3, v + .012), at(3, v - .012)], d = [Math.sin(v), 0, Math.cos(v)]; k.quad(...P.map(p => p.map((c, j) => c * 1.012 + d[j] * o)), d) } })
}

// ================================================================ the weapon
const EL = 64 * PI / 180, FOOT = [0, .094, -.34], WAY = [0, Math.sin(EL), Math.cos(EL)], LONG = 1.27, onTube = (d, off = 0, x = 0) => [x, FOOT[1] + WAY[1] * d - WAY[2] * off, FOOT[2] + WAY[2] * d + WAY[1] * off]
const YOKE = onTube(.8, .088), HEAD = add(YOKE, [0, -.35, .165]), DOWN = unit(sub(HEAD, YOKE))
/** Where things are on the 3-inch mortar: the way of the tube, the muzzle, the crank of the traverse, the sight. */
export const ML3 = { way: WAY, muzzle: onTube(LONG), crank: add(YOKE, [.225, -.045, .0]), sight: onTube(.93, .03, .16) }
/** The 3-inch mortar without its crew. m: its paint, steel: dark metal, bare: worn steel, the upper half of the tube. */
export function mortar3in(k, { m = 'panel', steel = 'metal', bare = 'glass' } = {}) {
  // the base plate: a small square tray that leans to the tube, with a high rim and ribs that run like a star from the cup in its middle
  k.at(0, .069, -.35, () => {
    k.plate(rect(.38, .36, .02), .016, { m, b: .004 }); for (const [x, z, w, l] of [[0, .178, .38, .012], [0, -.178, .38, .012], [.188, 0, .012, .36], [-.188, 0, .012, .36]]) k.at(x, .024, z, () => box(k, w, .046, l, { m, b: .003 }))
    k.one(() => ring(4, (a, i) => { const l = .245; k.at(0, .008, 0, () => k.at(0, 0, .035, () => k.quad([-.007, 0, 0], [.007, 0, 0], [.007, .046, 0], [-.007, .046, 0], [0, 0, 1]) || k.at(0, .02, l / 2 - .035, () => box(k, .014, .04, l - .05, { m, b: .003 }))), [0, a, 0]) }, PI / 4)); k.one(() => ring(4, a => k.at(0, .018, 0, () => k.at(0, 0, .1, () => box(k, .012, .026, .13, { m, b: .002 })), [0, a, 0])))
    k.at(0, .008, 0, () => k.lathe([[.062, 0], [.056, .03], [.044, .046], [.03, .046], [0, .04]], { m, n: 14, hi: [1] })); for (const s of [1, -1]) k.at(s * .1, -.045, -.08, () => box(k, .014, .08, .12, { m: steel, b: .002 })); k.at(0, -.012, .1, () => box(k, .26, .022, .014, { m: steel, b: .002 }))
  }, [.33, 0, 0])
  put(k, FOOT, WAY, () => {
    // the tube: its lower half is painted, the upper one worn to the steel, with one step between them
    k.lathe([[0, -.012], [.02, 0], [.024, .02], [.024, .05], [.038, .056], [.0475, .07], [.0475, .62]], { m, n: 20, hi: [4] }); mortarTube(k, [[.62, .0475], [.98, .0475], [.983, .0455], [LONG - .002, .0455]], .0405, { m: bare, bare, n: 20 })
    // the band below, the broad collar with two ribs
    k.lathe([[.048, .47], [.055, .472], [.055, .498], [.048, .5]], { m: steel, n: 18 }); k.lathe([[.048, .69], [.058, .694], [.058, .715], [.068, .722], [.068, .742], [.06, .748], [.06, .8], [.068, .806], [.068, .826], [.058, .832], [.058, .862], [.048, .87]], { m, n: 20, hi: [3, 4, 7, 8] })
    // the two springs that take up the blow, from the collar down to the band
    for (const s of [1, -1]) { k.at(s * .078, .5, -.004, () => { k.lathe([[0, -.03], [.013, -.03], [.013, .012], [0, .012]], { m: steel, n: 8 }) }); k.at(s * .06, .485, -.006, () => box(k, .04, .024, .022, { m: steel, b: .003 })); screw(k, [s * .078, .512, -.004], [s * .078, .7, -.004], { r: .0195, core: .6, n: 12, m: bare, sides: 9 }); k.at(s * .078, .72, -.004, () => k.lathe([[0, -.02], [.021, -.02], [.021, .016], [.014, .03], [0, .03]], { m, n: 9 })) }
    // the block below the collar that runs on the screw
    k.at(0, .775, .07, () => box(k, .07, .075, .05, { m, b: .006 })); k.at(0, .775, .088, () => k.lathe([[.018, -.045], [.028, -.042], [.028, .042], [.018, .045]], { axis: 'x', m, n: 12 }))
  }, [0, 0, 1])
  // the yoke: a bow of steel, its bare screw between the ends, the crank with a round knob on the left
  const Y = [[-.165, .012], [-.15, -.03], [-.09, -.052], [0, -.066], [.09, -.052], [.15, -.03], [.165, .012]]
  k.at(...YOKE, () => {
    screw(k, [-.15, 0, 0], [.15, 0, 0], { r: .0165, core: .78, n: 17, m: bare }); for (const s of [1, -1]) k.at(s * .158, 0, 0, () => k.lathe([[0, -.016], [.027, -.016], [.027, .016], [0, .016]], { axis: 'x', m, n: 12, hi: [1, 2] }))
    for (let i = 0; i < Y.length - 1; i++) beam(k, [...Y[i], .0], [...Y[i + 1], .0], .05, .014, { m }); k.at(0, -.072, 0, () => k.lathe([[.018, -.03], [.03, -.024], [.03, .012], [.022, .018]], { m, n: 11 }))
    pipe(k, [[.17, 0, 0], [.19, 0, 0]], .012, steel, 8); beam(k, [.194, .012, 0], [.194, -.062, .0], .024, .012, { m: steel }); k.at(.198, -.052, 0, () => k.lathe([[0, 0], [.007, 0], [.007, .022], [.015, .026], [.017, .038], [.012, .05], [0, .052]], { axis: 'x', m: bare, n: 9 }))
  }, [Math.atan2(DOWN[2], -DOWN[1]) * -1, 0, 0])
  // the screw that lifts it, its thick sleeve with the crank, the half round plate with three bolts
  const at = d => add(YOKE, DOWN, d), F = unit([0, -DOWN[2], DOWN[1]].map(v => -v)); screw(k, at(.08), at(.27), { r: .0165, core: .76, n: 13, m: bare }); put(k, at(.245), DOWN, () => { k.lathe([[.018, -.005], [.03, 0], [.03, .02], [.0235, .024], [.0235, .1], [.028, .104], [.028, .125], [0, .13]], { m, n: 12, hi: [1, 2, 5] }) })
  const C = at(.31); k.at(...C, () => { k.at(-.024, 0, 0, () => k.lathe([[0, -.04], [.013, -.04], [.013, .0], [0, .0]], { axis: 'x', m: steel, n: 8 })); pipe(k, [[-.058, .0, 0], [-.062, .0, .03], [-.066, .0, .052], [-.105, .0, .054]], .0075, bare, 6) })
  put(k, HEAD, add([0, 0, 0], DOWN, -1), () => {
    k.at(0, 0, .02, () => { const n = 10, P = [[.1, -.022], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * .1, Math.sin(i / n * PI) * .092]), [-.1, -.022]]; k.at(0, 0, 0, () => k.plate(P, .016, { m, b: .003 }), [-PI / 2, 0, 0]); k.at(0, -.012, .012, () => box(k, .21, .034, .014, { m, b: .003 })); for (const [x, y] of [[-.07, -.01], [0, -.01], [.07, -.01]]) k.at(x, y, .02, () => k.lathe([[.013, 0], [.011, .009], [0, .01]], { axis: 'z', m: bare, n: 7 })); for (const s of [1, -1]) k.at(s * .042, .046, .009, () => k.lathe([[.015, 0], [.0, .001]], { axis: 'z', m: 'ink', n: 10 })) })
  }, F)
  // three legs: two on round discs, the short tube between them, and the stay that ties them
  const foot = s => [s * .3, .016, HEAD[2] + .17], top = s => add(HEAD, [s * .07, -.004, .0]), low = add(HEAD, DOWN, .36), on = s => mix(top(s), foot(s), .76); pipe(k, [add(HEAD, DOWN, -.02), low], .0185, m, 10); put(k, low, DOWN, () => k.lathe([[.019, -.04], [.024, -.036], [.024, 0], [0, .004]], { m: bare, n: 10 }))
  for (const s of [1, -1]) { pipe(k, [top(s), foot(s)], .0175, m, 10); const c = on(s); put(k, c, sub(top(s), foot(s)), () => k.lathe([[.018, -.022], [.024, -.018], [.024, .018], [.018, .022]], { m, n: 10 })); pipe(k, [c, mix(c, add(low, DOWN, -.02), .5), add(low, DOWN, -.02)], .0095, m, 7); put(k, mix(c, add(low, DOWN, -.02), .5), sub(low, c), () => k.lathe([[.01, -.014], [.017, -.01], [.017, .01], [.01, .014]], { m, n: 8 })); k.at(...foot(s), () => k.lathe([[0, -.016], [.02, -.014], [.056, -.004], [.056, .004], [.03, .012], [.022, .04], [0, .044]], { m, n: 14, hi: [2, 3] }), [.08, 0, -s * .16]) }
  // the sight at the left: a bracket, the curved arm, the block with its drum, the open sight along the top
  k.at(...onTube(.86, .02, .06), () => { beam(k, [0, 0, 0], [.1, .03, 0], .03, .024, { m: bare }) }); k.at(...ML3.sight, () => {
    box(k, .04, .05, .085, { m: steel, b: .006 }); k.at(.02, .004, .01, () => k.lathe([[.026, 0], [.026, .012], [.02, .018], [0, .018]], { axis: 'x', m: bare, n: 12, hi: [1] })); k.at(-.0, .036, 0, () => box(k, .03, .024, .06, { m: bare, b: .003 })); k.at(0, .062, .0, () => box(k, .022, .02, .12, { m: steel, b: .003 })); k.at(0, .066, -.061, () => brick(k, .012, .01, .003, { m: 'glass' }))
    pipe(k, [[.01, -.02, -.03], [.012, -.06, -.02], [.01, -.085, .012], [.004, -.088, .045]], .009, bare, 6)
  })
  // the tin of the sight, hung by its strap from the yoke
  const tin = add(YOKE, [-.105, -.27, .055]); pipe(k, [add(YOKE, [-.105, -.05, .03]), mix(add(YOKE, [-.105, -.05, .03]), tin, .5), add(tin, [0, .035, 0])], .006, 'frame', 5); k.at(...tin, () => { k.at(0, 0, 0, () => k.lathe([[0, -.062], [.048, -.062], [.05, -.058], [.05, .02], [.053, .022], [.053, .036], [.048, .04], [0, .04]], { m, n: 14, hi: [3, 5] }), [0, 0, 0], [1.1, 1, .8]) })
}
/** The high explosive bomb of the 3-inch mortar along +Y, its middle at 0: a long smooth cylinder with two bands, a blunt fuze, six large fins on a perforated tail. whole: false draws only its upper half, for a bomb that stands in its tube. */
export function bomb3in(k, { m = 'panel', steel = 'metal', band = 'trim', l = .47, whole = true } = {}) {
  const r = .0398, y = t => (t - .5) * l; k.lathe([...(whole ? [[.016, y(.3)], [.024, y(.36)], [r, y(.46)]] : [[r, y(.6)]]), [r, y(.74)], [r * .93, y(.82)], [r * .74, y(.88)], [r * .62, y(.905)]], { m, n: whole ? 14 : 11, soft: true }); for (const t of whole ? [.475, .72] : []) k.lathe([[r * .99, y(t - .012)], [r * 1.035, y(t - .01)], [r * 1.035, y(t + .01)], [r * .99, y(t + .012)]], { m: band, n: 14 })
  k.lathe([[r * .64, y(.9)], [r * .66, y(.905)], [r * .6, y(.945)], [r * .4, y(.95)], [r * .4, y(.99)], [r * .28, y(1)], [0, y(1)]], { m: 'glass', n: whole ? 11 : 8, hi: [2, 4] }); if (!whole) return; k.lathe([[0, y(0)], [.0125, y(.002)], [.0125, y(.29)], [.017, y(.31)]], { m: steel, n: 9 }); k.one(() => ring(6, a => k.at(0, 0, 0, () => k.at(0, y(.1), r * .6, () => brick(k, .003, l * .19, r * .72, { m: steel })), [0, a, 0])))
}
/** A pack of three cardboard tubes for its bombs, lying along +Z, its middle at 0 on the ground: tin lids, two steel bands, a strap to carry it. open: how many of the tubes have lost their lid and show a bomb. */
export const bombPack = (k, { l = .54, r = .05, m = 'frame', tin = 'metal', web = 'trim', open = 1 } = {}) => {
  const P = [[r * 1.02, r], [-r * 1.02, r], [0, r * 2.75]]; P.forEach(([x, y], i) => k.at(x, y, 0, () => {
    k.lathe([[r * .96, -l / 2], [r * .96, l / 2 - .005]], { axis: 'z', m, n: 13 }); const cap = s => k.at(0, 0, s * l / 2, () => k.lathe([[r * .96, -.045], [r * 1.03, -.043], [r * 1.03, -.004], [r * .94, 0], [0, 0]], { axis: 'z', m: tin, n: 13, hi: [2] }), [0, s > 0 ? 0 : PI, 0]); cap(-1)
    if (2 - i < open) { k.at(0, 0, l / 2, () => { k.lathe([[r * .96, -.005], [r * .86, -.004]], { axis: 'z', m: tin, n: 13 }); k.lathe([[r * .86, -.004], [r * .84, -.1], [0, -.1]], { axis: 'z', m: 'ink', n: 13 }) }); k.at(0, -.003, l / 2 - .19, () => bomb3in(k, { whole: false }), [PI / 2, 0, 0]) } else cap(1)
  }))
  const hull = q => { const o = []; for (const [i, a0] of [[0, PI / 3], [2, -PI / 3], [1, PI]]) for (let j = 0; j < 4; j++) { const a = a0 + (j / 3) * -PI * 2 / 3 + PI / 3 * 2; o.push([P[i][0] + Math.sin(a) * q, P[i][1] + Math.cos(a) * q]) } return o }
  for (const z of [-.13, .13]) k.at(0, 0, z, () => { const H = hull(r * 1.07); for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], w = .011; k.quad([a[0], a[1], -w], [b[0], b[1], -w], [b[0], b[1], w], [a[0], a[1], w], [a[0] + b[0], a[1] + b[1] - r * 3.4, 0]) } })
  pipe(k, [[0, r * 3.7, -.13], [0, r * 3.95, -.09], [0, r * 4.05, 0], [0, r * 3.95, .09], [0, r * 3.7, .13]], .009, web, 5)
}

// The large British mortar: a long plain tube, dark below and bright steel above, a broad ribbed collar with a coil spring on each side of it, a thick bare screw down to a half round plate with three legs, a small base plate with ribs like a star. One commando in a knitted cap kneels at the sight on its left, the other in the green beret stands upright at its right and lets a bomb slide in; it is as high as a man.
models['uk-mortar-3in-commando'] = {
  family: 'uk-mortar-3in', real: true, paint: COMMANDO,
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = ML3, B = add(W.muzzle, W.way, .15), g = rig.add('main', tur, k => real(k, () => { mortar3in(spare(k)); put(k, B, W.way, () => bomb3in(k)) }))
    rig.add('turret', tur, k => real(k, () => posed(k, commando({
      who: 'c', knit: true, pouches: true, at: [.76, .42, -.3], turn: -.62, tip: .12, lean: .42, look: -.72, nod: .2,
      legs: [{ foot: [.78, .32], way: [.2, 1], knee: [.4, 1, .5] }, { down: [-.3, 1], shin: [.1, -1], dug: true }],
      arms: [{ at: add(W.sight, [.06, -.01, .0]), bar: [-1, .1, 0], elbow: [.9, -.8, 0], r: 1.5 }, { at: add(W.crank, [.02, -.01, 0]), bar: [1, 0, 0], elbow: [-.1, -1, -.3], r: 1.6 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, commando({
        who: 'a', hair: 'ink', knife: true, bottle: true, at: [-.5, .88, -.12], turn: .78, tip: .1, lean: .34, look: .6, nod: .2,
        legs: [{ foot: [-.26, -.2], way: [.2, 1], knee: [.3, .1, 1] }, { foot: [-.72, .16], way: [-.25, 1], knee: [-.2, .1, 1] }],
        arms: [{ at: add(B, W.way, -.01), bar: W.way, elbow: [.6, -1, -.2], r: 3.9 }, { at: add(B, W.way, .15), bar: W.way, elbow: [-.9, -.7, .1], r: 3.6 }],
      }))
      k.at(-.98, 0, -.3, () => openCase(k, .36, .38, .26, { m: 'panel', inner: 'panel', lid: 1.95, lidH: .04, th: .014, inside: (q, y) => { for (const [i, x] of [-.108, 0, .108].entries()) for (const z of [-.056, .056]) q.at(x, y, z, () => { q.lathe([[.048, .2], [.048, .34], [.042, .34]], { m: 'frame', n: 9 }); q.lathe([[.042, .34], [.04, .24]], { m: 'ink', n: 9 }); if (i !== 1 || z < 0) q.at(0, .222, 0, () => bomb3in(q, { l: .435, whole: false })) }) } }), [0, .5, 0])
      k.at(-.86, 0, .42, () => bombPack(k), [0, .62, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
