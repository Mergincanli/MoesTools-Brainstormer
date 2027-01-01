// British guns of the desert and of Italy: the 2-pounder on its three legs, the 5.5-inch medium gun, and the 4.2-inch mortar with its two men. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { cross, lerp, mean, sub, unit } from '../../forms.js'
import { M, beam, bent, box, gunTube, handWheel, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'
import { SAND, bar, begin, bore, face, flank, round } from './uk-gun-17pdr.js'
import { BELT, around, face as visage, hang } from './people.js'
import { anklets, belt37, bottle37, claspKnife, weary } from './uk-dress.js'
import { dish, drillShirt, shorts } from './uk-dress-desert.js'
import { mortarTube, spare } from './de-grw-34.js'
import { posed } from './us-mortar.js'
import { screw } from './uk-mortar-3in.js'

export const models = {}
const PI = Math.PI, add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t)
// a turned shape from its profile, whichever end comes first
const turned = axis => (k, prof, { hi = [], ...o } = {}) => { const back = prof[prof.length - 1][1] < prof[0][1]; k.lathe(back ? [...prof].reverse() : prof, { axis, m: 'main', n: 18, hi: back ? hi.map(i => prof.length - 2 - i) : hi, ...o }) }
const lx = turned('x'), ly = turned('y'), lz = turned('z'), hole = (k, s, r, x) => lx(k, s > 0 ? [[r, x], [0, x]] : [[0, x], [r, x]], { m: 'ink', n: 14 })

// ================================================================ the 2-pounder on its three legs
/** A sheet curved both ways: at(x, y) gives its place, X and Y its steps, th its thickness to the back. It is drawn on both sides. */
export function curved(k, at, X, Y, { th = .01, m = 'main', hi = true } = {}) {
  const e = .004, nrm = (x, y) => { const n = unit(cross(sub(at(x + e, y), at(x - e, y)), sub(at(x, y + e), at(x, y - e)))); return n[2] < 0 ? n.map(v => -v) : n }, q = (x, y, d) => add(at(x, y), nrm(x, y), d), nx = X.length - 1, ny = Y.length - 1
  begin(k, m)
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const C = [[X[i], Y[j]], [X[i + 1], Y[j]], [X[i + 1], Y[j + 1]], [X[i], Y[j + 1]]]; for (const s of [1, -1]) { const P = C.map(c => q(...c, s > 0 ? 0 : -th)), N = C.map(c => nrm(...c).map(v => v * s)); face(k, ...P, mean(N), N) } }
  const edge = (a, b, o) => face(k, q(...a, 0), q(...b, 0), q(...b, -th), q(...a, -th), o)
  for (let i = 0; i < nx; i++) { edge([X[i], Y[0]], [X[i + 1], Y[0]], [0, -1, 0]); edge([X[i], Y[ny]], [X[i + 1], Y[ny]], [0, 1, 0]) } for (let j = 0; j < ny; j++) { edge([X[0], Y[j]], [X[0], Y[j + 1]], [Math.sign(X[0] - X[nx]), 0, 0]); edge([X[nx], Y[j]], [X[nx], Y[j + 1]], [Math.sign(X[nx] - X[0]), 0, 0]) }
  if (hi) for (let i = 0; i < nx; i++) { const d = Y[ny] > Y[0] ? -.016 : .016, l = (x, y) => q(x, y, .003); face(k, l(X[i], Y[ny]), l(X[i + 1], Y[ny]), l(X[i + 1], Y[ny] + d), l(X[i], Y[ny] + d), nrm(X[i], Y[ny]), undefined, { hi: 1 }) }
}
/** The 2-pounder Mark IX, its bore along Z with the trunnions at 0: a thin barrel in three steps without a brake, the breech ring with the block that slides down and the gear that opens it. Returns where the muzzle is. */
export function gun2(k) {
  const end = 1.51
  gunTube(k, [[-.36, .062], [.38, .062], [.385, .056], [.68, .054], [.69, .049], [1.05, .046], [1.06, .041], [end - .006, .039], [end, .036]], { bore: .02, n: 18 }); bore(k, end, .036, .0205)
  bar(k, [[-.085, -.155], [.085, -.155], [.085, .05], [.06, .075], [-.06, .075], [-.085, .05]], -.53, -.33, { b: .01 }); for (const s of [1, -1]) bar(k, [[.036, -.155], [.085, -.155], [.085, .045], [.066, .066], [.036, .066]].map(([x, y]) => [s * x, y]), -.61, -.53, { b: .008 })
  // the block between the two cheeks, its catch and the cocking piece; the cam lever at the right, two knobs above
  bar(k, [[-.035, -.15], [.035, -.15], [.035, -.012], ...round([0, -.012], .035, PI / 2, .9, 2), ...round([0, -.012], .035, -.9, -PI / 2, 2), [-.035, -.012]], -.585, -.52, { m: 'metal', b: .006 }); lz(k, [[0, -.604], [.014, -.6], [.014, -.58]], { m: 'metal', n: 10 }); k.at(0, -.095, -.59, () => box(k, .03, .06, .02, { m: 'metal', b: .004 }))
  bar(k, [[-.03, .07], [.03, .07], [.03, .1], [.018, .112], [-.018, .112], [-.03, .1]], -.52, -.38, { b: .006 }); k.at(-.02, .1, -.43, () => lx(k, [[0, -.05], [.02, -.05], [.02, .05], [0, .05]], { m: 'metal', n: 10 })); k.at(-.075, .075, -.5, () => ly(k, [[.022, 0], [.022, .03], [.015, .034], [.015, .05], [0, .052]], { m: 'metal', n: 6 }))
  k.at(-.108, -.05, -.45, () => { box(k, .05, .12, .16, { b: .01 }); lx(k, [[.028, -.05], [.028, -.03]], { m: 'metal', n: 12 }); k.at(-.045, 0, 0, () => box(k, .018, .05, .05, { m: 'metal', b: .004 })) }); pipe(k, [[-.15, -.05, -.45], [-.165, -.03, -.47], [-.168, .07, -.53]], .01, 'metal'); k.at(-.168, .07, -.53, () => ly(k, [[.011, 0], [.016, .012], [.013, .045], [0, .05]], { m: 'rubber', n: 8 }))
  return end
}
/** Its cradle: the sleeve round the barrel, the flat-sided block under it and the thick recoil cylinder with a flange of bolts and a stepped nose; behind, the two arms of the guard with the rounded plate that keeps the layer from the breech. */
export function cradle2(k) {
  lz(k, [[.062, .405], [.078, .4], [.08, .39], [.08, .29], [.072, .28], [.072, -.1], [.062, -.12]], { n: 20, hi: [1] }); bar(k, [[-.06, -.01], [.06, -.01], [.06, -.085], [.05, -.1], [-.05, -.1], [-.06, -.085]], -.14, .5, { b: .008 })
  k.at(0, -.155, 0, () => {
    lz(k, [[0, -.14], [.055, -.14], [.057, -.12], [.057, .68], [.053, .69]], { n: 20 }); lz(k, [[.057, .68], [.068, .682], [.068, .7], [.058, .704], [.056, .72], [.04, .748], [.024, .752], [.024, .775], [.016, .778], [.016, .81], [0, .812]], { n: 16, hi: [1, 6] })
    k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; k.at(Math.cos(a) * .058, Math.sin(a) * .058, .69, () => lz(k, [[0, -.018], [.011, -.018], [.011, .022], [0, .024]], { n: 6, m: 'metal' })) } })
  })
  bar(k, [[-.1, -.1], [.1, -.1], [.1, -.2], [.085, -.215], [-.085, -.215], [-.1, -.2]], -.16, .2, { b: .01 })
  for (const s of [1, -1]) { lx(k, [[0, .072 * s], [.042, .072 * s], [.042, .15 * s], [.05, .152 * s], [.05, .165 * s], [.03, .172 * s], [0, .172 * s]], { n: 16, hi: [3] }); beam(k, [s * .115, -.13, -.1], [s * .115, -.15, -.56], .022, .06, { b: .004 }) }
  // the plate, higher in front than behind, with its two knobs, and the small case of the range gear under it
  k.at(.137, 0, 0, () => flank(k, 0, [[-.2, -.12], [-.2, .05], [-.215, .07], [-.24, .078], [-.43, .07], ...Array.from({ length: 5 }, (_, i) => { const a = i / 4 * PI / 2; return [-.45 - Math.sin(a) * .075, -.005 + Math.cos(a) * .075] }), [-.525, -.13], [-.23, -.145]], .012, { b: .003 })); for (const [z, y] of [[-.24, -.105], [-.33, .015]]) k.at(.145, y, z, () => lx(k, [[.013, 0], [.011, .01], [0, .012]], { n: 8, m: 'metal' }))
  k.at(.14, -.165, -.46, () => { box(k, .05, .06, .14, { b: .008 }); k.at(.03, 0, .05, () => lx(k, [[.03, -.01], [.03, .012], [.014, .016], [.014, .03], [0, .032]], { n: 12, m: 'metal' })); k.at(.0, .0, -.08, () => lz(k, [[0, -.03], [.014, -.026], [.014, .02]], { n: 8, m: 'metal' })) })
}
/** The tall shield: a plate with a long slot for the gun, its sides and its upper edge bent back, and the flap above on its hinges, which folds forward. Z(y) says how far forward it stands. */
const Z2 = y => (y < 1.2 ? lerp(.392, .214, (y - .4) / .8) : y < 1.265 ? lerp(.214, .184, (y - 1.2) / .065) : lerp(.184, .138, (y - 1.265) / .05))
export function shield2(k, { gun = -.035 } = {}) {
  const B = .645, W = .75, back = x => { const t = Math.max(0, (Math.abs(x) - B) / (W - B)); return .062 * t ** 1.5 }, at = (x, y) => [x, y, Z2(y) - back(x)], n = [0, .217, .976], p = (x, y, d = 0) => add(at(x, y), n, d), H = .95
  k.one(() => {
    for (const s of [1, -1]) {
      const g = gun * s, hole = [...round([g, .806], .076, 0, PI / 2, 6), ...round([g, .546], .076, PI / 2, PI, 6)]
      panel(k, [[g, H], [B, H], [B, .476], [B - .022, .45], [B - .03, .402], [g, .402], ...hole.reverse()].map(([x, y]) => p(s * x, y)), { out: n, th: .01, hi: [3] }); curved(k, at, [B, B + .03, B + .06, W].map(x => x * s), [.476, H], { hi: false })
    }
  })
  curved(k, at, [-W, -B - .06, -B - .03, -B, 0, B, B + .03, B + .06, W], [H + .006, 1.1, 1.2, 1.225, 1.265, 1.29, 1.315])
  const bolt = (x, y, r = .013) => put(k, p(x, y), n, () => ly(k, [[r, 0], [r * .8, r * .6], [0, r * .8]], { n: 6 })), pair = (x, y) => { bolt(x, y); bolt(x, y - .038) }
  k.one(() => { for (const s of [1, -1]) { pair(gun + s * .125, .9); pair(gun + s * .125, .5); pair(s * .575, .87); pair(s * .575, .745); pair(s * .565, .5) } for (const x of [-.48, -.4, -.33, .42]) bolt(x, .885, .01) })
  // the rim of the slot, the two hinges, the two horns that hold the flap
  for (const s of [1, -1]) {
    put(k, p(s * .21, H), n, () => { lx(k, [[0, -.045], [.011, -.045], [.011, .045], [0, .045]], { n: 8 }); for (const q of [-1, 1]) k.at(0, .002, q * .028, () => box(k, .09, .006, .034, { b: 0 })); k.one(() => { for (const q of [-1, 1]) for (const x of [-.028, .028]) k.at(x, .005, q * .03, () => ly(k, [[.007, 0], [0, .006]], { n: 5 })) }) })
    k.at(s * .565, 0, 0, () => flank(k, 0, [[Z2(H + .09) - .002, H + .09], [Z2(H + .03) + .034, H + .024], [Z2(H) + .05, H - .004], [Z2(H) + .034, H - .024], [Z2(H) + .016, H - .006], [Z2(H) - .002, H]], .014, { b: .002 })); k.at(s * .565, H + .035, Z2(H + .035) + .004, () => box(k, .085, .075, .006, { b: 0 }), [-.21, 0, 0]); rivets(k, p(s * .565 - .03, H + .05, .006), p(s * .565 + .03, H + .05, .006), 2, n, .008)
    for (const q of [1, -1]) k.at(s * .565 + q * .012, H - .05, Z2(H - .05) - .035, () => box(k, .012, .11, .05, { b: .003 }), [-.21, 0, 0])
  }
  // the narrow slit to look through, left of the gun: open, with a rim
  const slit = [[-.012, -.11], [.012, -.11], [.012, .11], [-.012, .11]]; for (const d of [.002, -.0125]) put(k, p(.285, 1.09, d), d > 0 ? n : n.map(v => -v), () => k.plate(slit, .002, { m: 'ink', b: 0 })); k.one(() => { for (const q of [1, -1]) beam(k, p(.285 + q * .017, .982, .002), p(.285 + q * .017, 1.198, .002), .008, .006, { b: 0 }) })
  // the bulge in front of the layer's gears: a ridge, and a slanting end
  const A = .258, E = .6, v = [[A, .628, 0], [A, .548, .135], [A, .428, 0], [.5, .548, .135], [E, .628, 0], [E, .428, 0]].map(([x, y, d]) => p(x, y, d)); k.one(() => { begin(k); face(k, v[0], v[1], v[3], v[4], [0, 1, .5]); face(k, v[2], v[1], v[3], v[5], [0, -.5, 1]); for (const [a, b, c, o] of [[0, 1, 2, [-1, 0, 0]], [3, 4, 5, [1, 0, .5]]]) face(k, v[a], v[b], v[c], v[c], o) }); beam(k, add(v[1], [0, 0, .001]), add(v[3], [0, 0, .001]), .008, .008, { b: 0 })
  // behind: the double strip along the hinge
  for (const y of [H - .014, H + .022]) beam(k, [-B, y, Z2(y) - .016], [B, y, Z2(y) - .016], .012, .02, { b: 0 })
}
/** The round saddle that turns on the legs and what stands on it: the riveted side plates with the trunnions, the two hollow stays to the shield, the arch over the barrel that carries the sight, the locker for the rounds at the right with the tool case on it. Y: the trunnions. */
export function mount2(k, { Y = .78, T = .05, gun = -.035 } = {}) {
  k.at(0, 0, -.05, () => { ly(k, [[0, .322], [.27, .322], [.285, .332], [.285, .398], [.275, .412], [0, .412]], { n: 30, hi: [3] }); ly(k, [[.16, .29], [.18, .322]], { n: 24 }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(Math.cos(a) * .255, .412, Math.sin(a) * .255, () => ly(k, [[.011, 0], [0, .008]], { n: 5 })) } }) }); k.at(0, .365, -.337, () => box(k, .1, .04, .006, { m: 'metal', b: 0 }))
  for (const s of [1, -1]) {
    const x = gun + s * .125, side = [[-.33, .41], [-.3, .47], [-.13, .53], [T - .1, .62], [T - .055, Y + .02], [T - .03, Y + .055], [T + .03, Y + .055], [T + .055, Y + .02], [.17, .66], [.25, .5], [.27, .41]]
    flank(k, x, side, .028, { b: .005 }); k.at(x + s * .014, Y, T, () => lx(k, [[.03, 0], [.056, 0], [.056, .016], [.044, .024], [.03, .024]].map(([r, d]) => [r, d * s]), { n: 18, hi: [2] })); for (const [a, b, c] of [[[-.29, .445], [.25, .445], 9], [[-.12, .5], [T - .075, .61], 3], [[.22, .52], [.14, .67], 4], [[T - .05, .69], [T + .07, .69], 3]]) rivets(k, [x + s * .014, a[1], a[0]], [x + s * .014, b[1], b[0]], c, [s, 0, 0], .009); beam(k, [x + s * .01, .417, -.31], [x + s * .01, .417, .27], .05, .014, { b: 0 })
    flank(k, x - s * .03, [[Z2(.9) - .012, .9], [.17, .745], [.165, .645], [.2, .5], [Z2(.5) - .012, .5], [Z2(.53) - .012, .53], [.3, .57], [.242, .645], [.24, .715], [Z2(.84) - .012, .85]], .02, { b: .004 })
  }
  // the arch: a casting with a round bay for the barrel, one foot on each side plate, leaning to the left where the sight is
  const c = gun, arch = [[c + .142, .6], [c + .142, .87], [.222, .985], [.24, 1.05], [.235, 1.075], [.14, 1.075], [-.01, .985], [c - .105, .93], [c - .142, .87], [c - .142, .6], [c - .1, .6], [c - .1, .79], ...round([c, .79], .1, -PI / 2, PI / 2, 10), [c + .1, .6]]
  panel(k, arch.map(([x, y]) => [x, y, -.03]), { out: [0, 0, 1], th: .1, hi: [3, 4, 5, 6] }); for (const q of [-.029, -.131]) { const h = [[.12, .965], [.17, .99], [.155, 1.03], [.045, .955]]; panel(k, h.map(([x, y]) => [x, y, q]), { m: 'ink', out: [0, 0, q > -.1 ? 1 : -1], th: .002 }) } for (const s of [1, -1]) k.at(c + s * .121, .61, -.08, () => box(k, .055, .05, .13, { b: .008 }))
  // the locker: pressed ribs on its side, a cross in its lid, which opens to the back; under it a shelf
  k.at(-.4, .745, -.33, () => {
    box(k, .33, .29, .42, { b: .014 }); for (const y of [.085, -.085]) for (const s of [1, -1]) k.at(s * .166, y, 0, () => box(k, .008, .014, .34, { b: 0 })); k.at(0, 0, -.222, () => { box(k, .345, .305, .028, { b: .01 }); for (const s of [1, -1]) k.at(0, .005, -.0145, () => box(k, .3, .022, .007, { b: 0 }), [0, 0, s * .76]); k.at(0, .005, -.018, () => box(k, .16, .05, .008, { b: 0 })); pipe(k, [[-.05, .01, -.02], [-.045, .01, -.045], [.045, .01, -.045], [.05, .01, -.02]], .008, 'metal', 6) })
    for (const s of [1, -1]) k.at(s * .1, .155, -.215, () => box(k, .05, .03, .05, { b: .006 })); pipe(k, [[0, -.15, -.235], [0, -.18, -.25], [.02, -.23, -.245], [0, -.26, -.25]], .01, 'metal', 6)
    k.at(0, .215, .1, () => { box(k, .32, .13, .25, { m: 'trim', b: .012 }); k.at(0, .052, 0, () => box(k, .33, .035, .26, { m: 'trim', b: .008 })); for (const s of [1, -1]) k.at(s * .09, .0, -.128, () => box(k, .025, .1, .008, { m: 'frame', b: 0 })); k.at(.166, .0, 0, () => box(k, .006, .06, .09, { m: 'frame', b: 0 })) }); for (const s of [1, -1]) k.at(s * .168, .15, -.02, () => box(k, .03, .06, .05, { b: .004 }))
  }, [.05, 0, 0]); k.at(-.36, .575, -.28, () => box(k, .3, .025, .36, { b: .004 })); for (const z of [-.12, -.34]) beam(k, [-.25, .41, z * .5], [-.38, .57, z - .02], .05, .02, { b: 0 })
}
/** What the layer has: the seat with its back on a cranked arm, the upright wheel for the height, the flat one on its post for the side, the pedal, the telescope with the frame sight over it and the curved guard it carries behind the slit. */
export function layer2(k) {
  // the arm and the seat
  pipe(k, [[.1, .37, -.26], [.2, .37, -.34], [.3, .3, -.42], [.4, .29, -.5]], .032, 'main', 10); k.at(.4, .25, -.5, () => ly(k, [[0, 0], [.036, 0], [.036, .12], [.05, .125], [.05, .14], [0, .14]], { n: 14 })); pipe(k, [[.44, .33, -.5], [.47, .33, -.48], [.47, .26, -.47]], .008, 'metal')
  k.at(.4, .41, -.47, () => {
    ly(k, [[0, 0], [.16, 0], [.172, .008], [.172, .024], [.16, .03], [.1, .022], [0, .02]], { n: 24, hi: [3] }); k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(Math.cos(a) * .11, .024, Math.sin(a) * .11, () => ly(k, [[.013, 0], [0, .009]], { n: 6, m: 'metal' })) } }); for (const s of [1, -1]) { beam(k, [s * .105, -.004, .12], [s * .105, -.004, -.19], .06, .014, { b: 0 }); flank(k, s * .105, [[-.17, -.01], [-.2, -.014], [-.2, .25], [-.185, .25]], .07, { b: .004 }) }
    k.one(() => { begin(k); const N = 8, P = (i, y, d) => { const a = lerp(-1, 1, i / N); return [a * .15, y, -.2 - d + a * a * .035] }; for (let i = 0; i < N; i++) { for (const d of [0, .035]) face(k, P(i, .18, d), P(i + 1, .18, d), P(i + 1, .27, d), P(i, .27, d), [0, 0, d ? -1 : 1]); for (const y of [.18, .27]) face(k, P(i, y, 0), P(i + 1, y, 0), P(i + 1, y, .035), P(i, y, .035), [0, y > .2 ? 1 : -1, 0]) } for (const i of [0, N]) face(k, P(i, .18, 0), P(i, .27, 0), P(i, .27, .035), P(i, .18, .035), [i ? 1 : -1, 0, 0]) })
  }, [-.24, 0, 0])
  // the wheel for the height on its gear case, the lever with the round knob before it
  const four = (r, post = .05) => { handWheel(k, r, 'metal', 4); ly(k, [[.022, -post], [.022, .012], [0, .016]], { m: 'metal', n: 10 }) }
  put(k, [.245, .645, -.055], [1, 0, 0], () => four(.115, .06)); k.at(.16, .6, .0, () => { box(k, .09, .2, .17, { b: .016 }); lx(k, [[.055, .04], [.055, .062], [.03, .066]], { n: 14, hi: [1] }) }); k.at(.17, .47, .1, () => { lz(k, [[0, -.13], [.045, -.12], [.05, -.1], [.05, .08], [.04, .1], [0, .1]], { n: 14 }); k.at(.03, .05, .0, () => box(k, .06, .05, .08, { b: .008 })) }); pipe(k, [[.15, .68, .08], [.15, .8, .085]], .012, 'metal'); k.at(.15, .835, .085, () => ly(k, [[0, -.026], [.018, -.019], [.026, 0], [.018, .019], [0, .026]], { m: 'rubber', n: 12 })); beam(k, [.2, .5, .17], [.2, .78, .06], .018, .018, { m: 'metal', b: 0 })
  // the post with the flat wheel, its worm case, the shaft to the saddle and the pedal in front
  const a = [.46, .44, -.06], b = [.46, .795, -.21]; k.at(.46, .415, -.045, () => { lx(k, [[0, -.055], [.05, -.055], [.062, -.045], [.062, .045], [.045, .058], [.03, .062], [.03, .078], [0, .08]], { n: 16, hi: [3] }); k.at(0, .03, -.01, () => box(k, .08, .07, .09, { b: .012 })) }); pipe(k, [a, mean([a, b])], .034, 'main', 12); pipe(k, [mean([a, b]), b], .024, 'main', 12); put(k, b, sub(b, a), () => four(.098, .04)); pipe(k, [[.4, .405, -.045], [.24, .4, -.045]], .03, 'main', 10); k.at(.41, .5, -.02, () => ly(k, [[.008, -.05], [.008, .0], [.02, .004], [.02, .018], [0, .024]], { n: 10, m: 'trim' }))
  pipe(k, [[.24, .42, .1], [.5, .42, .1]], .014); beam(k, [.5, .42, .1], [.5, .47, .15], .02, .014, { b: 0 }); k.at(.5, .482, .155, () => { box(k, .055, .016, .09, { m: 'metal', b: .004 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .009, -.033 + i * .022, () => box(k, .05, .006, .008, { m: 'ink', b: 0 })) }) }, [-.6, 0, 0]); bent(k, [[.33, .32], [.33, .43], [.31, .46], [.27, .478], [.2, .478], [.17, .46], [.155, .4]], .27, .37, .012)
  // the telescope in its holder, the arm across with the tall frame of the open sight, the curved guard before it
  k.at(.285, 1.11, 0, () => { lz(k, [[0, -.27], [.022, -.27], [.034, -.26], [.034, -.21], [.024, -.2], [.022, -.16], [.03, -.15], [.03, .03], [.024, .04], [.024, .13], [.03, .135], [.03, .165], [.02, .166]], { m: 'frame', n: 14, hi: [2] }); lz(k, [[.021, .164], [0, .165]], { m: 'glass', n: 12 }); lz(k, [[0, -.272], [.016, -.272]], { m: 'ink', n: 10 }); for (const z of [-.13, .0]) k.at(0, 0, z, () => lz(k, [[.03, -.018], [.042, -.018], [.042, .018], [.03, .018]], { n: 14 })) })
  k.at(.2, 1.1, -.08, () => { box(k, .13, .022, .15, { b: .004 }); for (const z of [-.06, .06]) k.at(.0, .03, z, () => box(k, .13, .05, .014, { b: .003 })) }); beam(k, [.16, 1.11, -.13], [.07, 1.165, -.14], .03, .022, { b: .004 }); pipe(k, [[.07, 1.16, -.14], [.07, 1.185, -.14]], .014, 'main', 8)
  pipe(k, [[.03, 1.2, -.14], [.03, 1.43, -.14], [.04, 1.44, -.14], [.1, 1.44, -.14], [.11, 1.43, -.14], [.11, 1.2, -.14], [.1, 1.19, -.14], [.04, 1.19, -.14], [.03, 1.2, -.14]], .0075, 'metal', 6)
  const A = [[.115, 1.265], [.16, 1.215], [.188, 1.15], [.196, 1.08], [.186, 1.0], [.16, .93]].map(([z, y]) => [Math.min(z, Z2(y) - .03), y]); bent(k, A, .24, .33, .01); for (const q of [.245, .325]) for (const i of [0, 4]) beam(k, [q, A[i][1], A[i][0] - .006], [q - (q > .3 ? .01 : 0), 1.11, .02], .014, .024, { b: 0 }); beam(k, [.2, 1.08, -.02], [.15, .8, .06], .016, .016, { m: 'metal', b: 0 })
}
/** The three legs spread on the ground with their feet in the sand, the axle between them without its wheels, the rods that stay it, the towing eye and the long handspike strapped to the rear leg. */
export function legs2(k) {
  const q = (k, a, fn) => k.at(0, 0, 0, fn, [0, a, 0]), leg = (k, pts) => { for (let i = 0; i + 1 < pts.length; i++) { const [r0, y0, h0] = pts[i], [r1, y1, h1] = pts[i + 1]; flank(k, 0, [[r0, y0 - h0], [r0, y0 + h0], [r1, y1 + h1], [r1, y1 - h1]], .076, { b: .008 }) } }
  ly(k, [[0, .17], [.05, .17], [.06, .19], [.14, .22], [.15, .3], [.13, .325]], { n: 20 }); ly(k, [[0, .1], [.03, .1], [.035, .17]], { n: 12, m: 'metal' })
  for (const a of [.953, -.953]) q(k, a, () => {
    leg(k, [[.1, .265, .05], [.74, .235, .037]]); k.at(0, .235, .77, () => { box(k, .098, .1, .1, { b: .012 }); for (const z of [-.034, .034]) k.at(0, 0, z, () => box(k, .112, .112, .018, { b: .003 })) }); for (const s of [1, -1]) { rivets(k, [s * .039, .25, .38], [s * .039, .24, .68], 5, [s, 0, 0], .009); beam(k, [s * .047, .255, .76], [s * .047, .17, .8], .012, .03, { m: 'metal', b: 0 }) }
    // the part that folds up: the joint, two rows of bolts, the short tube across in which the wheels lock on the march
    leg(k, [[.81, .232, .036], [1.06, .17, .036]]); leg(k, [[1.05, .172, .034], [1.33, .1, .03]]); k.at(0, .172, 1.05, () => lx(k, [[0, -.05], [.046, -.05], [.046, .05], [0, .05]], { n: 14 })); for (const s of [1, -1]) for (const d of [.014, -.014]) rivets(k, [s * .039, .222 + d, .85], [s * .039, .19 + d, .98], 3, [s, 0, 0], .009)
    k.at(0, .245, 1.14, () => { lx(k, [[.034, -.085], [.046, -.085], [.046, .085], [.034, .085]], { n: 18, hi: [1] }); for (const s of [1, -1]) hole(k, s, .035, s * .08); k.at(0, -.06, -.02, () => box(k, .06, .07, .1, { b: .008 })); k.at(.0, .05, 0, () => box(k, .03, .02, .05, { b: .004 })) }); pipe(k, [[.045, .2, .95], [.075, .19, .95], [.1, .14, .97]], .011, 'metal')
    // the foot: a plate that turns up at its edges, a ridge with the head of the spike, ribs like a fan
    k.at(0, .068, 1.42, () => { k.plate([[-.12, -.15], [.12, -.15], [.15, -.12], [.15, .1], [.11, .15], [-.11, .15], [-.15, .1], [-.15, -.12]], .012, { b: .003 }); flank(k, 0, [[-.15, 0], [-.15, .075], [.02, .06], [.15, .02], [.15, 0]], .05, { b: .006 }); k.at(0, .03, .0, () => ly(k, [[.036, 0], [.036, .065], [.03, .072], [0, .072]], { n: 14, hi: [1] })); for (const s of [1, -1]) for (const z of [-.13, -.045, .045, .125]) panel(k, [[s * .02, .008, z], [s * .145, .008, z], [s * .145, .016, z], [s * .02, .07 - (z > 0 ? z * .25 : 0), z]], { out: [0, 0, z > 0 ? 1 : -1], th: .01 }) })
  })
  q(k, PI, () => {
    leg(k, [[.1, .262, .048], [.52, .225, .042]]); k.at(0, .222, .56, () => { box(k, .1, .11, .1, { b: .012 }); for (const z of [-.036, .036]) k.at(0, 0, z, () => box(k, .114, .122, .018, { b: .003 })); pipe(k, [[.05, -.03, 0], [.08, -.04, 0], [.085, -.1, .01]], .011, 'metal') }); leg(k, [[.61, .218, .04], [1.34, .115, .034]]); for (const s of [1, -1]) { rivets(k, [s * .039, .235, .66], [s * .039, .222, .78], 3, [s, 0, 0], .009); rivets(k, [s * .039, .15, 1.0], [s * .039, .13, 1.2], 3, [s, 0, 0], .009) }
    k.at(0, .145, .8, () => { box(k, .1, .06, .05, { b: .008 }); lz(k, [[0, -.04], [.02, -.04], [.02, .04], [0, .04]], { n: 10 }) })
    // the last foot: a box with cut corners, a staple to lift it, the swivel with the eye, the tube that takes the handspike
    k.at(0, .066, 1.49, () => { k.plate([[-.1, -.14], [.1, -.14], [.14, -.1], [.14, .1], [.1, .14], [-.1, .14], [-.14, .1], [-.14, -.1]], .09, { b: .012 }); k.at(0, .09, 0, () => ly(k, [[.034, 0], [.034, .02], [0, .024]], { n: 12 })); pipe(k, [[-.07, .08, .0], [-.07, .125, .0], [-.05, .135, 0], [.05, .135, 0], [.07, .125, 0], [.07, .08, 0]], .009, 'metal', 6) })
    k.at(0, .165, 1.66, () => { box(k, .07, .06, .11, { b: .01 }); lz(k, [[0, .05], [.03, .05], [.034, .06], [.034, .085], [.02, .095], [.02, .12]], { m: 'metal', n: 12 }); k.at(0, 0, .165, () => ly(k, Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI * 2; return [.052 + Math.cos(a) * .016, Math.sin(a) * .016] }), { m: 'metal', n: 20 })); k.at(.045, .05, -.02, () => ly(k, [[.012, -.03], [.012, .1], [0, .105]], { m: 'metal', n: 8 })) })
    k.at(0, .225, 1.24, () => { lz(k, [[.03, -.07], [.042, -.07], [.042, .07], [.03, .07]], { n: 16, hi: [1] }); for (const s of [1, -1]) lz(k, s > 0 ? [[.031, .06], [0, .06]] : [[0, -.06], [.031, -.06]], { m: 'ink', n: 12 }); k.at(0, -.05, .01, () => box(k, .05, .06, .09, { b: .008 })) }, [-.55, 0, 0])
    pipe(k, [[-.075, .285, .16], [-.075, .255, .7]], .021, 'main', 10); pipe(k, [[-.075, .255, .7], [-.075, .21, 1.34]], .025, 'main', 10); for (const r of [.24, .8, 1.2]) k.at(-.05, lerp(.28, .22, (r - .2) / 1.1), r, () => box(k, .1, .06, .03, { m: 'frame', b: .005 })); k.at(-.075, .256, .7, () => lz(k, [[.029, -.03], [.029, .03]], { n: 10, m: 'metal' }))
  })
  // the axle: a tube with a cranked end at each side, where the stub of the wheel goes in; the rods to the rear leg
  k.at(0, .2, 0, () => lx(k, [[.034, -.5], [.034, .5]], { n: 12 }))
  for (const s of [1, -1]) { k.at(s * .52, .19, 0, () => { box(k, .09, .17, .1, { b: .012 }); k.at(0, .1, 0, () => box(k, .07, .03, .13, { b: .005 })); for (const z of [.055, -.055]) k.at(0, .03, z, () => lz(k, [[0, -.008], [.014, -.008], [.014, .008], [0, .008]], { n: 8, m: 'metal' })) }); k.at(s * .6, .125, .0, () => { lx(k, [[.032, s * .075], [.046, s * .075], [.046, -s * .06], [0, -s * .06]], { n: 18, hi: [0] }); hole(k, s, .033, s * .062) }); pipe(k, [[s * .55, .11, -.05], [s * .04, .145, -.8]], .014, 'main', 8); beam(k, [s * .13, .25, 0], [s * .46, .22, 0], .05, .04); pipe(k, [[s * .57, .2, .05], [s * .6, .22, .12], [s * .55, .24, .19]], .01, 'metal') }
}
/** Its wheel as it comes off, with the stub of the axle still in it: a light metal disc with twelve round holes and five nuts, a tyre with a road tread. */
export const wheel2 = (k, r, w) => {
  const h = w / 2, q = r * .6, at = (a, x, d, fn) => k.at(x, Math.cos(a) * q * d, Math.sin(a) * q * d, fn); tire(k, r, w, { tread: 'road', rim: .58 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'rubber' })
  lx(k, [[q, h * .5], [q * 1.03, h * .76], [q * .97, h * .82], [q * .92, h * .72], [q * .9, h * .3], [q * .6, h * .1], [q * .56, h * .32], [q * .3, h * .36], [q * .28, h * .5], [0, h * .5]], { n: 28, hi: [1, 6] })
  k.one(() => { for (let i = 0; i < 12; i++) at(i / 12 * PI * 2, h * .215, .755, () => lx(k, [[q * .085, 0], [0, .004]], { n: 9, m: 'ink' })) }); k.one(() => { for (let i = 0; i < 5; i++) at(i / 5 * PI * 2, h * .34, .43, () => lx(k, [[.014, 0], [.012, .016], [0, .018]], { n: 6, m: 'metal' })) })
  k.at(h * .48, 0, 0, () => lx(k, [[.05, 0], [.05, .03], [.036, .04], [.034, .1], [.026, .105], [.022, .17], [.014, .175], [.014, .2], [0, .202]], { n: 14, m: 'metal', hi: [4] }))
}

// Ordnance QF 2-pounder Mark IX on the carriage Mark II as it fired in the Western Desert in 1942: wheels off and laid down beside it, three legs spread flat in the sand, the gun turning all round above them; a tall shield with its edges bent back and a long slot, a thin barrel without a brake over a thick recoil cylinder, the ammunition locker at the right, the layer's seat at the left.
models['uk-gun-2pdr'] = {
  family: 'uk-gun-2pdr', real: true, paint: SAND,
  build(rig) {
    const Y = .78, T = .05, gun = -.035, low = -.06, up = .02, tur = rig.node(null, [0, 0, 0]); let end = 0
    rig.add('body', null, k => real(k, () => { k.at(0, low, 0, () => legs2(k)); for (const [x, z, a] of [[1.09, -.42, .5], [-1.07, -.5, 1.7]]) k.at(x, .1, z, () => k.at(0, 0, 0, () => wheel2(k, .39, .2), [0, 0, PI / 2]), [0, a, 0]) }))
    rig.add('turret', tur, k => real(k, () => k.at(0, low, 0, () => { shield2(k, { gun }); mount2(k, { Y, T, gun }); layer2(k) })))
    const g = rig.add('main', tur, k => real(k, () => k.at(gun, Y + low, T, () => { cradle2(k); k.moving('recoil', [0, 0, 0], () => { end = gun2(k) }) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[gun * M, (Y + low + end * Math.sin(up)) * M, (T + end * Math.cos(up)) * M]] }; return { tur }
  },
}

// ================================================================ the 5.5-inch medium gun
/** The pale grey stone colour of British guns in Italy in the winter of 1943-44, from colour photographs. */
export const STONE = { main: '#b3ad8f', frame: '#4f4c40', trim: '#8a7a58', panel: '#948e72', metal: '#77756c', rubber: '#3b3a38', glow: '#ffc54a', accent: '#dcdccb', ink: '#14140f', glass: '#b6d0d2' }
/** The gun Mark 3, its bore along Z, 0 above the trunnions: a long barrel without a brake, a thicker sleeve that ends in a band, a round breech ring; the screw is closed under an arm that swings out to the right, with the long lever beside it, and a box on the right of the sleeve. Returns where the muzzle is. */
export function gun55(k) {
  const end = 3.56
  gunTube(k, [[-.3, .168], [-.06, .168], [-.05, .16], [1.58, .16], [1.585, .165], [1.735, .165], [1.74, .175], [1.82, .175], [1.825, .166], [1.835, .143], [end - .012, .114], [end, .106]], { bore: .07, n: 26 }); bore(k, end, .106, .0715)
  lz(k, [[.168, -.28], [.196, -.285], [.212, -.31], [.212, -.72], [.2, -.735], [.158, -.735], [.155, -.728], [.128, -.728], [.126, -.742], [0, -.742]].reverse(), { n: 30, hi: [7] }); k.at(0, .168, -.17, () => box(k, .05, .02, .05, { b: .004 }))
  // the box at the right of the sleeve, with its bolts
  k.at(-.235, .0, 1.33, () => { box(k, .17, .25, .5, { b: .022 }); for (const z of [-.16, .16]) k.at(.02, -.14, z, () => lx(k, [[0, -.06], [.022, -.06], [.022, .02], [0, .03]], { n: 6, m: 'metal' })) }); for (const z of [1.08, 1.58]) k.at(-.16, -.01, z, () => box(k, .06, .17, .05, { b: .008 }))
  // the arm of the breech, round over the middle, its pivot at the right edge of the ring; the lock in the middle; the catch above
  bar(k, [[.0, -.1], ...round([0, 0], .1, PI, 0, 8), [-.12, .09], [-.31, .062], [-.325, .05], [-.325, -.075], [-.31, -.09]], -.9, -.755, { b: .014 }); k.at(-.245, .09, -.7, () => { box(k, .14, .09, .2, { b: .014 }); k.at(0, .045, -.03, () => ly(k, [[.045, 0], [.045, .014], [.014, .016], [.014, .035], [0, .038]], { n: 12 })) }); lz(k, [[0, -.935], [.05, -.935], [.07, -.925], [.082, -.9]], { n: 18, hi: [1] })
  k.at(0, 0, -.94, () => { lz(k, [[0, -.05], [.036, -.045], [.04, 0]], { n: 12, m: 'metal' }); k.at(.01, -.055, -.01, () => box(k, .05, .07, .07, { m: 'metal', b: .008 }), [0, 0, .35]); pipe(k, [[.02, .01, -.04], [.055, -.02, -.06]], .012, 'metal'); k.at(.055, -.02, -.06, () => ly(k, [[0, -.02], [.018, -.012], [.018, .012], [0, .02]], { n: 9, m: 'metal' })) })
  k.at(.015, .145, -.75, () => { box(k, .16, .05, .03, { b: .008 }); k.at(0, -.012, -.035, () => box(k, .1, .055, .06, { b: .01 })) })
  k.at(-.325, .0, -.66, () => { lx(k, [[0, -.035], [.05, -.035], [.05, .03], [0, .03]].reverse(), { n: 14 }); lx(k, [[.02, -.04], [0, -.041]].reverse(), { n: 8, m: 'metal' }); beam(k, [-.01, .02, 0], [-.03, .33, .09], .016, .05, { b: .004 }); pipe(k, [[-.03, .32, .088], [-.036, .43, .12]], .014, 'rubber', 8); beam(k, [-.005, -.02, 0], [-.01, .03, -.2], .02, .05, { m: 'metal', b: .004 }) })
  return end
}
/** Its cradle, 0 at the trunnions, up: how far the bore lies above them. A deep riveted trough with a round floor, its bolted head in front, the rails on which the gun runs far out behind, and the two arms with the rings that grip the balancing cylinders at z = at. */
export function cradle55(k, { up = .1, at = .611, side = .33 } = {}) {
  const t = up - .16, w = .19, low = up - .545
  bar(k, [[-w, t], [w, t], [w, low + .15], ...round([w - .13, low + .13], .13, PI / 2, PI, 5), ...round([.13 - w, low + .13], .13, PI, PI * 1.5, 5), [-w, low + .15]], -.3, 1.36, { b: .01 })
  // the head: a flange, the cast cap with two plugs at the right and a round cover at the left
  bar(k, [[-.21, t + .03], [.21, t + .03], [.225, t], [.225, low + .14], [.13, low - .02], [-.13, low - .02], [-.225, low + .14], [-.225, t]], 1.34, 1.38, { b: .008 }); bar(k, [[-.2, t + .02], [.2, t + .02], [.215, t], [.215, low + .15], [.125, low], [-.125, low], [-.215, low + .15], [-.215, t]], 1.38, 1.53, { b: .02, to: .9 })
  for (const [x, y, r, d, n, m] of [[-.1, t - .07, .05, .05, 6, 'metal'], [-.11, t - .22, .045, .045, 6, 'metal'], [.09, t - .12, .085, .03, 18, 'main'], [.02, low + .08, .03, .03, 6, 'metal']]) k.at(x, y, 1.53, () => { lz(k, [[r * 1.25, -.01], [r * 1.25, .01], [r, .012], [r, d], [0, d + .004]], { n: n > 6 ? n : 14, m: 'main' }); if (n === 6) lz(k, [[r * .62, d], [r * .62, d + .022], [0, d + .024]], { n: 6, m }) })
  k.at(0, t + .05, 1.45, () => { box(k, .2, .06, .1, { b: .012 }); for (const s of [1, -1]) k.at(s * .13, -.005, 0, () => box(k, .05, .06, .07, { b: .008 })) }); k.at(0, low - .03, 1.42, () => box(k, .1, .05, .09, { b: .01 }))
  for (const s of [1, -1]) {
    const n = [s, 0, 0], X = s * (w + .001)
    for (const [y, a, b, c] of [[t - .03, -.1, .5, 6], [t - .03, .78, 1.3, 7], [low + .2, .9, 1.3, 4]]) rivets(k, [X, y, a], [X, y, b], c, n, .015); rivets(k, [s * .226, t - .06, 1.36], [s * .226, low + .2, 1.36], 3, n, .014)
    // the rail: a strip all along, bare steel on top; behind the trunnions it stands on a riveted plate that ends in a slanting point
    k.at(s * .2, t + .006, -.07, () => box(k, .07, .018, 2.86, { b: .003 })); k.at(s * .2, t + .02, -.82, () => box(k, .03, .012, 1.36, { m: 'metal', b: .002 }))
    flank(k, s * (w - .012), [[-1.5, t], [-1.48, t - .035], [-1.16, low + .2], [-.28, low + .1], [-.28, t]], .03, { b: .004 }); rivets(k, [s * (w + .004), t - .05, -1.3], [s * (w + .004), t - .05, -.34], 12, n, .014); rivets(k, [s * (w + .004), low + .245, -1.1], [s * (w + .004), low + .15, -.34], 9, n, .014)
    // the band round it near its end, with a grip
    k.at(s * (w + .01), t - .15, -1.02, () => box(k, .02, .27, .13, { b: .004 })); rivets(k, [s * (w + .02), t - .05, -1.06], [s * (w + .02), t - .26, -1.06], 3, n, .012); rivets(k, [s * (w + .02), t - .05, -.98], [s * (w + .02), t - .26, -.98], 3, n, .012); pipe(k, [[s * (w + .01), t - .1, -1.12], [s * (w + .05), t - .11, -1.14], [s * (w + .05), t - .09, -1.32], [s * (w + .01), t - .08, -1.34]], .012, 'main')
    // the trunnion, and a plate on the side with its ribs; the arm to the balancing cylinder with its bolts, and the ring round it
    lx(k, [[0, s * .17], [.11, s * .17], [.11, s * .22], [.062, s * .24], [.062, s * .4], [0, s * .4]], { n: 18, hi: [1] }); k.at(s * (w + .008), t - .1, .1, () => box(k, .016, .2, .34, { b: .003 })); rivets(k, [s * (w + .017), t - .03, -.04], [s * (w + .017), t - .03, .24], 4, n, .015); rivets(k, [s * (w + .017), t - .16, -.04], [s * (w + .017), t - .16, .24], 4, n, .015)
    const y = -.084; k.at(s * (w + .035), y + .02, at + .16, () => { box(k, .07, .15, .2, { b: .012 }); k.at(s * .035, -.02, .0, () => lx(k, [[0, 0], [.05, 0], [.05, s * .02], [.034, s * .022], [.034, s * .05], [.018, s * .052], [0, s * .052]], { n: 12, m: 'metal' })); for (const z of [-.07, .08]) k.at(s * .035, -.055, z, () => lx(k, [[0, 0], [.018, 0], [.018, s * .016], [0, s * .018]], { n: 6, m: 'metal' })) }); k.at(s * (w + .07), y + .055, at + .05, () => lz(k, [[0, -.08], [.034, -.08], [.036, .26], [.022, .265], [.02, .3], [0, .302]], { n: 12, hi: [2] }))
  }
  // between the rails: the floor of the trough, dark
  k.at(0, low + .2, -.72, () => box(k, .34, .02, .9, { m: 'frame', b: 0 })); k.at(0, t - .08, -.3, () => box(k, .34, .16, .02, { m: 'frame', b: 0 })); k.at(0, low + .1, -1.0, () => box(k, .16, .1, .12, { b: .012 }))
}
/** One of the two balancing cylinders, the horns of this gun, standing on its lower pivot along +Y: an eye, a pleated sleeve of rubber, the ring of the cradle at l, the thick cylinder above it and the thin inner tube that stands out of it by tip. */
export function horn55(k, l, tip) {
  lx(k, [[0, -.05], [.05, -.05], [.05, .05], [0, .05]], { n: 14 }); ly(k, [[.03, 0], [.04, .05], [.1, .07], [.112, .08], [.112, .14], [.1, .145]], { n: 20, hi: [3] })
  const N = 11, a = .15, b = l - .1, P = [[.088, a]]; for (let i = 0; i < N; i++) { const y = lerp(a, b, i / N), h = (b - a) / N; P.push([.118, y + h * .32], [.118, y + h * .52], [.088, y + h * .96]) } ly(k, P, { m: 'rubber', n: 20 })
  ly(k, [[.09, b - .01], [.1, b], [.1, l - .05], [.118, l - .045], [.118, l + .02], [.1, l + .03], [.088, l + .03]], { n: 22, hi: [3] }); ly(k, [[.08, l], [.08, l + .745], [.084, l + .75], [.084, l + .78], [.072, l + .79], [.07, l + .81], [.046, l + .815]], { n: 22, hi: [3] }); for (const [y, h] of [[.24, .1], [.62, .03]]) k.at(0, l + y, .082, () => box(k, .05, h, .01, { b: .002 }))
  ly(k, [[.044, l + .8], [.044, l + .8 + tip - .03], [.056, l + .8 + tip - .026], [.058, l + .8 + tip], [.03, l + .8 + tip + .012], [0, l + .8 + tip + .012]], { n: 18, m: 'metal', hi: [3] })
}
/** The side plates of the saddle with the bearings of the trunnions, riveted, down to the pivots of the horns in front; the saddle plate, the lock for the cradle between the horns. T, Y: the trunnions, foot: [z, y] of the pivots. */
export function saddle55(k, { T = -.45, Y = 1.35, foot = [.44, .76], side = .33 } = {}) {
  const [fz, fy] = foot
  k.at(0, .76, -.4, () => { k.plate([[-.42, -.55], [.42, -.55], [.5, -.3], [.5, .5], [.36, .72], [-.36, .72], [-.5, .5], [-.5, -.3]], .06, { b: .012 }); k.at(0, -.06, 0, () => ly(k, [[.36, 0], [.36, .06]], { n: 28 })) })
  for (const s of [1, -1]) {
    const x = s * .43, n = [s, 0, 0], P = [[T - .2, .82], [T - .2, Y - .04], [T - .1, Y + .1], [T + .1, Y + .1], [T + .17, Y - .02], [fz - .03, fy + .085], [fz + .06, fy + .04], [fz + .07, fy - .03], [fz + .02, fy - .07], [fz - .12, fy - .04], [.08, .82]]
    flank(k, x, P, .03, { b: .004 }); for (const [a, b] of [[1, 0], [4, 5]]) beam(k, [x, P[a][1], P[a][0]], [x, P[b][1], P[b][0]], .12, .022, { b: 0, up: [0, 0, 1] }); beam(k, [x, .83, T - .2], [x, .83, .1], .12, .022, { b: 0 })
    const q = (z, y) => [x + s * .016, y, z]; for (const [a, b, c] of [[q(T - .165, .9), q(T - .165, Y - .06), 6], [q(T + .2, Y - .1), q(fz - .1, fy + .1), 8], [q(T - .1, .87), q(.05, .87), 6]]) rivets(k, a, b, c, n, .014)
    k.at(x, Y, T, () => { lx(k, [[.06, s * .01], [.115, s * .01], [.115, s * .04], [.095, s * .05], [.095, s * .07], [0, s * .072]], { n: 22, hi: [3] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * PI * 2; k.at(s * .072, Math.cos(a) * .05, Math.sin(a) * .05, () => lx(k, [[.011, 0], [0, s * .008]], { n: 6, m: 'metal' })) } }); k.at(-s * .004, .02, 0, () => box(k, .11, .16, .2, { b: .014 })); k.at(0, .1, 0, () => box(k, .1, .035, .22, { b: .008 })); for (const z of [-.075, .075]) k.at(0, .12, z, () => ly(k, [[.02, 0], [.02, .025], [0, .027]], { n: 6, m: 'metal' })) })
    // the second cheek of the pivot, the pin through both, the web between
    flank(k, s * (side * 2 - .43) - s * .005, [[.12, .82], [.2, .88], [fz, fy + .06], [fz + .06, fy + .03], [fz + .06, fy - .04], [fz - .02, fy - .07], [.2, .76], [.12, .78]], .03, { b: .004 }); k.at(s * side, fy, fz, () => lx(k, [[0, -.15], [.04, -.15], [.04, -.125], [.026, -.12], [.026, .12], [.04, .125], [.04, .15], [0, .15]], { n: 12, m: 'metal' })); k.at(s * side, .8, .2, () => box(k, .2, .09, .06, { b: .006 }))
  }
  k.at(0, .7, .36, () => { box(k, .2, .2, .12, { b: .012 }); k.at(0, .0, .065, () => box(k, .16, .09, .02, { b: .004 })); for (const s of [1, -1]) beam(k, [s * .085, .09, .0], [s * .05, .37, .03], .03, .05, { b: .005 }); k.at(0, .37, .03, () => lx(k, [[0, -.085], [.03, -.085], [.03, .085], [0, .085]], { n: 12 })) })
}
/** The layer's side: the case with two big painted hand wheels, each with a steel crank, one turned to the side and one to the back; the plate of the range scale with its arm, and the dial sight behind it. */
export function layer55(k, { T = -.45, Y = 1.35 } = {}) {
  const big = k => { const r = .155; ly(k, Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [r + Math.cos(a) * .014, Math.sin(a) * .014] }), { n: 24 }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => beam(k, [.02, .006, 0], [r - .006, 0, 0], .032, .016, { b: .003 }), [0, (i + .5) / 2 * PI, 0]); ly(k, [[.03, -.09], [.03, -.02], [.038, -.015], [.038, .018], [.025, .028], [0, .03]], { n: 14, hi: [3] }); k.at(Math.cos(PI / 4) * r, .01, Math.sin(PI / 4) * r, () => ly(k, [[.02, -.01], [.02, .016], [.014, .02], [.016, .05], [.015, .1], [0, .105]], { n: 10, m: 'metal' })) }
  k.at(.49, 1.0, T - .02, () => { box(k, .1, .26, .34, { b: .014 }); rivets(k, [.051, .1, -.13], [.051, .1, .13], 4, [1, 0, 0], .012) }); pipe(k, [[.52, .9, T + .3], [.52, .9, T - .22]], .024, 'metal', 10); k.at(.55, 1.03, T + .03, () => lx(k, [[0, -.06], [.05, -.06], [.05, .0], [.035, .01], [.035, .06]], { n: 14 }))
  put(k, [.68, 1.02, T + .1], [1, 0, 0], () => big(k)); put(k, [.64, .97, T - .34], [.4, 0, -.92], () => big(k)); k.at(.58, .98, T - .2, () => lz(k, [[0, -.07], [.05, -.07], [.055, -.05], [.055, .05], [0, .06]], { n: 14 }))
  // the scale: a quarter of a disc, its corner low in front; the arm turns round that corner and carries a small telescope
  const cz = T + .14, cy = Y - .02, R = .4, x = .6, a0 = .07, arcs = round([0, 0], R, 0, PI / 2, 10).map(([a, b]) => [x, cy + b, cz - a]); panel(k, [[x, cy, cz], ...arcs], { m: 'metal', inner: 'main', out: [1, 0, 0], th: .012 }); panel(k, [[0, 0], ...round([0, 0], R - .012, 0, PI / 2, 10)].map(([a, b]) => [x + .003, cy + .008 + b * .97, cz - .008 - a * .97]), { m: 'accent', inner: false, out: [1, 0, 0], th: .002 })
  k.one(() => { for (let i = 1; i < 12; i++) { const a = i / 12 * PI / 2, p = r => [x + .007, cy + Math.cos(a) * r, cz - Math.sin(a) * r]; beam(k, p(R - .05), p(R - .022), .006, .003, { m: 'ink', b: 0, up: [1, 0, 0] }) } }); beam(k, [.44, cy - .03, cz - .05], [x - .01, cy - .03, cz - .05], .05, .05); beam(k, [.44, cy + .02, cz - .33], [x - .01, cy + .03, cz - .33], .05, .04)
  const A = .2, p = (r, d = .03) => [x + d, cy + Math.cos(A) * r, cz - Math.sin(A) * r]; beam(k, p(-.03), p(R + .04), .035, .016, { m: 'frame', b: .003, up: [1, 0, 0] }); beam(k, p(.05, .045), p(R - .02, .045), .012, .014, { m: 'metal', b: 0, up: [1, 0, 0] }); k.at(...p(0, .03), () => lx(k, [[0, -.02], [.03, -.02], [.03, .018], [.02, .024], [0, .024]], { n: 12, m: 'metal' })); k.at(...p(R + .05, .03), () => lz(k, [[0, -.05], [.022, -.05], [.022, .05], [.014, .05]], { n: 12, m: 'frame' }))
  k.at(x + .02, cy + .1, cz - .5, () => { box(k, .07, .1, .07, { b: .008 }); ly(k, [[.03, .04], [.03, .12], [.06, .125], [.06, .15], [.034, .155], [.034, .22], [.05, .225], [.05, .29], [.03, .3], [0, .3]], { n: 14, m: 'frame', hi: [3] }); k.at(0, .26, .03, () => lz(k, [[.02, 0], [.022, .03], [.018, .031], [0, .031]], { n: 10, m: 'glass' })); k.at(0, .09, -.03, () => lz(k, [[0, -.13], [.018, -.13], [.026, -.12], [.026, -.08], [.016, -.07], [.016, 0]], { n: 10, m: 'frame' })) }); beam(k, [.45, cy, cz - .46], [x + .02, cy + .06, cz - .5], .06, .05)
}
/** The carriage under it: the box of the axle with its framed front, the towing lug, the cranked ends with the brakes, the posts on which the trails turn. */
export function axle55(k) {
  k.at(0, .55, .0, () => box(k, .96, .3, .74, { b: .016 })); k.at(0, .55, .42, () => box(k, 1.28, .24, .05, { m: 'panel', b: 0 })); for (const y of [.685, .415]) k.at(0, y, .43, () => box(k, 1.32, .03, .14, { b: .005 })); for (const s of [1, -1]) { k.at(s * .645, .55, .43, () => box(k, .03, .27, .14, { b: .004 })); k.at(s * .2, .48, .46, () => box(k, .02, .12, .04, { b: 0 })) } k.at(0, .63, .46, () => box(k, .8, .09, .03, { b: .005 })); k.at(0, .48, .46, () => { lx(k, [[0, -.12], [.014, -.12], [.014, .12], [0, .12]], { n: 8, m: 'metal' }); lx(k, [[0, -.045], [.04, -.045], [.04, .045], [0, .045]], { n: 12 }) })
  for (const s of [1, -1]) {
    k.at(s * .62, .36, -.26, () => { ly(k, [[0, -.02], [.1, -.02], [.1, 0], [.15, .0], [.15, .36], [.135, .38], [.07, .385], [.07, .42], [0, .425]], { n: 20, hi: [3] }) }); k.at(s * .6, .55, .1, () => box(k, .3, .26, .42, { b: .014 })); k.at(0, .6, 0, () => lx(k, [[.07, s * .7], [.07, s * .86], [.2, s * .865], [.2, s * .93], [.0, s * .935]], { n: 20, hi: [2] })); beam(k, [s * .7, .74, -.05], [s * .8, .8, -.02], .05, .04); pipe(k, [[s * .72, .5, .3], [s * .76, .42, .28], [s * .78, .34, .2]], .016, 'metal')
  }
}
/** One trail of two riveted side plates and a smooth back, along -Z from its post at 0, y 0 the middle of the post; side: +1 the left one with the coupling tube and its lever, -1 the right one with the towing eye. The spade stands under its end: a blade hollow to the back with a bolted edge that has a bay in it. */
export function trail55(k, side) {
  const top = [[.14, .19], [-.45, .19], [-3.3, -.16], [-3.68, -.2]], low = [[-3.68, -.4], [-3.3, -.41], [-.6, -.21], [.14, -.17]], read = L => { const S = [...L].sort((a, b) => b[0] - a[0]); return z => { let i = 0; while (i < S.length - 2 && z < S[i + 1][0]) i++; return lerp(S[i][1], S[i + 1][1], (S[i][0] - z) / (S[i][0] - S[i + 1][0])) } }, up = read(top), dn = read(low), w = .14, out = side
  flank(k, 0, [...top, ...low], w * 2, { b: .012 })
  for (const s of [1, -1]) for (const [a, b, c] of [[.08, -.42, 5], [-.55, -3.2, 21]]) { rivets(k, [s * (w + .001), up(a) - .035, a], [s * (w + .001), up(b) - .035, b], c, [s, 0, 0], .012); rivets(k, [s * (w + .001), dn(a) + .035, a], [s * (w + .001), dn(b) + .035, b], c, [s, 0, 0], .012) } for (const s of [1, -1]) rivets(k, [s * .115, up(-.55), -.55], [s * .115, up(-3.2), -3.2], 14, [0, 1, .1], .01)
  // on its back: three low clamps, the lock near the end; on its outer side: staples and a bin
  for (const z of [-.85, -1.5, -2.1]) { k.at(0, up(z) + .012, z, () => box(k, .26, .018, .05, { b: .003 })); for (const s of [1, -1]) k.at(s * .1, up(z) + .03, z, () => box(k, .05, .03, .08, { b: .005 })) }
  k.at(0, up(-2.62) + .03, -2.62, () => { box(k, .24, .05, .12, { b: .008 }); k.at(.03, .045, 0, () => box(k, .12, .05, .08, { b: .008 })); pipe(k, [[out * .1, .03, 0], [out * .17, .02, 0], [out * .19, -.05, -.03]], .016); pipe(k, [[out * .19, -.05, -.03], [out * .2, -.14, -.06]], .02, 'rubber', 8) }); k.at(0, up(-2.9) + .03, -2.9, () => box(k, .1, .07, .03, { b: .004 })); k.at(out * (w + .03), -.22, -2.5, () => box(k, .05, .16, .13, { b: .008 })); for (const z of [-1.1, -1.9]) pipe(k, [[out * w, -.06 - z * -.02, z], [out * (w + .04), -.07, z], [out * (w + .04), -.07, z - .1], [out * w, -.07, z - .1]], .009, 'main', 6)
  // the end: a box with a round hole, two square stirrups with stays, the long handle of the spade along the outer side
  k.at(0, up(-3.28) + .075, -3.25, () => { box(k, .16, .15, .15, { b: .01 }); k.at(0, .0, -.0755, () => lz(k, [[.045, 0], [0, -.002]].reverse(), { n: 14, m: 'ink' })); k.at(out * .0805, 0, 0, () => lx(k, out > 0 ? [[.045, 0], [0, .002]] : [[0, -.002], [.045, 0]], { n: 14, m: 'ink' })) })
  for (const z of [-3.45, -3.66]) k.at(0, up(z) + .07, z, () => { for (const s of [1, -1]) { k.at(s * .07, 0, 0, () => box(k, .03, .15, .07, { b: .008 })); k.at(0, s * .065, 0, () => box(k, .16, .03, .07, { b: .008 })) } k.at(0, 0, .03, () => box(k, .1, .1, .006, { m: 'frame', b: 0 })); beam(k, [.05, .05, .04], [.05, -.06, .12], .018, .03, { b: 0 }) })
  beam(k, [out * .17, -.1, -3.0], [out * .2, -.3, -3.5], .03, .05, { b: .006 }); pipe(k, [[out * .165, -.06, -2.9], [out * .17, -.1, -3.0]], .018, 'rubber', 8); k.at(out * .19, -.3, -3.5, () => lx(k, [[0, -.05], [.04, -.05], [.04, .05], [0, .05]], { n: 12 }))
  k.at(0, -.3, -3.72, () => box(k, .3, .14, .1, { b: .014 })); const Q = s => x => s * x, i = Q(-side)
  if (side > 0) {
    // the tube that couples the two trails on the march lies across now; its lever stands up at the inner end
    k.at(0, -.265, -3.72, () => { lx(k, [[0, i(-.1)], [.05, i(-.1)], [.062, i(-.06)], [.062, i(.34)], [.085, i(.345)], [.085, i(.46)], [.06, i(.47)], [0, i(.475)]], { n: 20, hi: [3, 5] }); k.at(i(.12), 0, -.064, () => lz(k, [[0, 0], [.032, 0]], { n: 14, m: 'ink' })); k.at(i(.4), .07, 0, () => { box(k, .08, .05, .09, { b: .008 }); flank(k, 0, [[-.05, .01], [.05, .01], [.03, .3], [-.03, .3]], .022, { b: .004 }); pipe(k, [[0, .28, .0], [0, .42, -.01]], .018, 'rubber', 8) }, [-.12, 0, i(-.06)]) })
  } else {
    // the arm with the towing eye: it bends inwards and back
    const P = [[0, -.22, -3.55], [i(.1), -.2, -3.74], [i(.24), -.18, -3.9], [i(.36), -.18, -4.04]]; for (let j = 0; j < 3; j++) beam(k, P[j], P[j + 1], lerp(.17, .09, j / 2), lerp(.13, .09, j / 2), { b: .012 }); k.at(i(.37), -.12, -4.05, () => { box(k, .07, .04, .07, { b: .006 }); ly(k, [[.014, 0], [.014, .06], [0, .062]], { n: 8, m: 'metal' }) }); k.at(i(.43), -.18, -4.15, () => ly(k, Array.from({ length: 11 }, (_, n) => { const a = PI - n / 10 * PI * 2; return [.088 + Math.cos(a) * .028, Math.sin(a) * .028] }), { n: 24, m: 'metal' }))
  }
  // the spade: two cast arms with a slot, on a tube under the trail; the blade, its upper lip and lower edge turned to the back, four flutes pressed in it
  lx(k, [[0, -.21], [.05, -.21], [.05, .21], [0, .21]], { n: 14 }); k.at(0, dn(-3.3) + .03, -3.25, () => { lx(k, [[.03, -.2], [.055, -.2], [.055, .2], [.03, .2]], { n: 16 }); for (const s of [1, -1]) hole(k, s, .032, s * .196) })
  for (const s of [1, -1]) { flank(k, s * .165, [[-3.17, -.33], [-3.2, -.43], [-3.55, -.66], [-3.84, -.74], [-3.84, -.3], [-3.5, -.3]], .035, { b: .006, m: 'panel' }); for (const q of [1, -1]) k.at(s * .165 + q * .0185, 0, 0, () => panel(k, [[0, -.4, -3.36], [0, -.52, -3.56], [0, -.56, -3.74], [0, -.42, -3.74]], { m: 'ink', out: [q, 0, 0], th: .001 })); beam(k, [s * .2, -.45, -3.4], [s * .44, -.5, -3.82], .03, .04, { b: 0, m: 'panel' }) }
  const F = [[-.255, -4.0], [-.27, -3.95], [-.32, -3.89], [-.4, -3.85], [-.5, -3.835], [-.6, -3.845], [-.7, -3.875], [-.77, -3.915]], Zs = y => { let j = 0; while (j < F.length - 2 && y < F[j + 1][0]) j++; return lerp(F[j][1], F[j + 1][1], (F[j][0] - y) / (F[j][0] - F[j + 1][0])) }
  const flute = x => [-.36, -.13, .13, .36].reduce((m, c) => Math.max(m, 1 - Math.abs(x - c) / .05), 0), X = [-.51, -.41, -.36, -.31, -.18, -.13, -.08, .08, .13, .18, .31, .36, .41, .51]; k.one(() => curved(k, (x, y) => [x, y, Zs(y) + (y < -.34 && y > -.72 ? .026 * flute(x) : 0)], X, F.map(f => f[0]), { th: .018, hi: false })); pipe(k, F.slice(0, 1).flatMap(([y, z]) => [[-.52, y, z], [.52, y, z]]), .016, 'main', 8)
  const e = [0, -.45, -.89], E = [[.51, -.755], [.5, -.9], [.26, -.915], [.2, -.84], [.1, -.8], [-.06, -.795], [-.16, -.82], [-.28, -.875], [-.51, -.755]].map(([x, y]) => [out * x, y, -3.905 - (-.755 - y) * .5]); panel(k, E, { m: 'metal', out: [0, e[1], e[2]], th: .022, hi: [1, 2, 3, 4, 5, 6, 7] }); rivets(k, [-.44, -.765, -3.935], [.44, -.765, -3.935], 8, [0, -.3, -1], .014)
}
/** Its wheel: a big cross-country tyre on a split rim held by seven clamps, a dished disc with a ring of ten nuts and twenty rivets round it, a long hub. */
export const wheel55 = (k, r, w) => {
  const h = w / 2, q = r * .51, at = (a, x, d, fn) => k.at(x, Math.cos(a) * q * d, Math.sin(a) * q * d, fn); tire(k, r, w, { tread: 'bar', rim: .5, n: 19 }); lx(k, [[0, -h * .5], [q, -h * .74]], { m: 'rubber' })
  lx(k, [[q, h * .5], [q * 1.05, h * .74], [q * 1.0, h * .84], [q * .95, h * .78], [q * .92, h * .5], [q * .84, h * .22], [q * .46, h * .22], [q * .44, h * .4], [q * .3, h * .42], [q * .29, h * .72], [q * .27, h * .78], [q * .17, h * .8], [q * .16, h * 1.06], [q * .13, h * 1.1], [0, h * 1.1]], { n: 32, hi: [1, 8, 12] })
  k.one(() => { for (let i = 0; i < 10; i++) at(i / 10 * PI * 2, h * .215, .57, () => lx(k, [[.02, 0], [.018, .024], [.009, .026], [.009, .036], [0, .037]], { n: 6, m: 'metal' })) }); k.one(() => { for (let i = 0; i < 20; i++) at((i + .5) / 20 * PI * 2, h * .215, .74, () => lx(k, [[.0135, 0], [0, .012]], { n: 6 })) })
  k.one(() => { for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; k.at(0, 0, 0, () => k.at(h * .74, q * .9, 0, () => box(k, .05, q * .2, .06, { b: .008 })), [a, 0, 0]) } }); k.one(() => { for (let i = 0; i < 6; i++) at(i / 6 * PI * 2, h * .77, .22, () => lx(k, [[.012, 0], [0, .012]], { n: 6, m: 'metal' })) })
}

// BL 5.5-inch gun Mark 3 on its riveted carriage, in action in Italy in January 1944, painted a pale stone grey: trails open, spades down, the two balancing cylinders standing like horns left and right of the barrel, no shield and no muzzle brake, the layer's scale and two hand wheels on the left.
models['uk-gun-5-5in'] = {
  family: 'uk-gun-5-5in', real: true, paint: STONE,
  build(rig) {
    const T = -.45, Y = 1.35, up = .1, lay = .3, side = .33, foot = [.44, .76], at = .611, open = .47, c = Math.cos(lay), s = Math.sin(lay), tur = rig.node(null, [0, 0, 0]); let end = 0
    roll(rig, [[1.045, 0, .6, .4]], wheel55, { steer: 99 })
    rig.add('body', null, k => real(k, () => { axle55(k); for (const q of [1, -1]) k.at(q * .62, .53, -.26, () => trail55(k, q), [.078, -q * open, 0]) }))
    rig.add('turret', tur, k => real(k, () => {
      saddle55(k, { T, Y, foot, side }); layer55(k, { T, Y }); const C = [T + at * c + .084 * s, Y + at * s - .084 * c], d = [C[0] - foot[0], C[1] - foot[1]], l = Math.hypot(...d)
      for (const q of [1, -1]) k.at(q * side, foot[1], foot[0], () => horn55(k, l, Math.max(.06, .463 - (l - .717))), [Math.atan2(d[0], d[1]), 0, 0])
    }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, T, () => { cradle55(k, { up, at, side }); k.at(0, up, 0, () => k.moving('recoil', [0, 0, 0], () => { end = gun55(k) })) }, [-lay, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + up * c + end * s) * M, (T - up * s + end * c) * M]] }; return { tur }
  },
}

// ================================================================ the 4.2-inch mortar with two men
/** The colours of a British crew in the summer of Italy: main the drill shirt, panel the shorts, trim webbing, frame leather and hair, metal dark steel, rubber the dark green of weapon, helmet and hose tops, glass bare steel. */
export const DRILL = { main: '#bda777', panel: '#a78f5f', trim: '#a39a6c', frame: '#5c3f29', metal: '#403f3a', rubber: '#5b6046', glow: '#ffffff', accent: '#cb9469', ink: '#15120f', glass: '#969a92', calm: true }
/** What a man of a mortar crew wears in the summer of 1944: the drill shirt with its sleeves rolled, shorts, the flat helmet, the web belt and little else. socks: rolled socks over bare shins, without hose tops and anklets. bottle, knife: what hangs on him. Give it to posed() with a posture. */
export const drillMan = ({ who = 'a', beard = .7, hair = 'frame', eyes = 0, socks = false, bottle = false, knife = false, watch = false, pull = false, tilt = .06, more, ...posture }) => ({
  coat: drillShirt({ pull, watch, stud: 'frame' }), legsOf: shorts({ boots: { m: 'metal' }, ...(socks ? { hose: null, wear: null, sock: 'rubber', long: 1.9 } : { hose: { m: 'rubber' }, wear: anklets({ metal: 'metal' }) }) }),
  head(k) { visage(k, { who, hair, look: eyes, id: 70 }); weary(k, { who, beard, lines: .8 }); dish(k, { m: 'rubber', web: 'trim', tilt }) },
  belt(k, S) { belt37(k, S, { metal: 'metal' }); if (bottle) hang(k, S, BELT - .04, around(S, BELT, -.3), () => bottle37(k, { m: 'rubber', metal: 'metal' }), { off: 1.2 }); if (knife) hang(k, S, BELT - .05, around(S, BELT, .2), () => claspKnife(k, { m: 'metal' }), { off: 1 }) },
  chest(k, S) { more?.(k, S) }, ...posture,
})

const EL = 50 * PI / 180, FOOT = [0, .13, -.66], WAY = [0, Math.sin(EL), Math.cos(EL)], LONG = 1.73, onTube = (d, off = 0, x = 0) => [x, FOOT[1] + WAY[1] * d - WAY[2] * off, FOOT[2] + WAY[2] * d + WAY[1] * off]
// the lifting line: from the screw across, YOKE, to the middle bolt of the legs, HEAD, and on to the ground, all in one plane that leans on the tube
const YOKE = onTube(.97, .125), FALL = 54 * PI / 180, DOWN = [0, -Math.sin(FALL), Math.cos(FALL)], HEAD = add(YOKE, DOWN, .41)
/** Where things are on the 4.2-inch mortar: the way of the tube, the muzzle, the crank of the traverse, the sight. */
export const ML42 = { way: WAY, muzzle: onTube(LONG), crank: add(YOKE, [.2, .05, 0]), sight: onTube(1.1, .01, .19) }
/** The 4.2-inch mortar without its crew, on the plate that is dug into the ground: a tube as long as a man is tall and as thick as his thigh. m: its paint, steel: dark metal, bare: worn steel. */
export function mortar42(k, { m = 'rubber', steel = 'metal', bare = 'glass' } = {}) {
  // the base plate: folded like a flat roof, ridges run from the cup to its six corners, a broad edge is turned down; under it spades that stand in the ground, behind it a ring of thick rope
  const C = [[.35, -.27], [.35, .07], [.19, .29], [-.19, .29], [-.35, .07], [-.35, -.27]], TILT = .14, LIE = .06, h = .04, deep = z => -Math.min(.064, LIE - z * TILT + .01), top = ([x, z], q = 1) => [x * q, h * (1 - q), z * q]
  k.at(0, LIE, -.67, () => {
    k.one(() => { begin(k, m); C.forEach((a, i) => { const b = C[(i + 1) % 6], o = [a[0] + b[0], 0, a[1] + b[1]], e = .93; face(k, top(a, .1), top(b, .1), top(b, e), top(a, e), [0, 1, 0]); face(k, top(a, e), top(b, e), [b[0], -.004, b[1]], [a[0], -.004, a[1]], [0, 1, 0], undefined, { hi: 1 }); face(k, [a[0], -.004, a[1]], [b[0], -.004, b[1]], [b[0] * 1.02, deep(b[1]), b[1] * 1.02], [a[0] * 1.02, deep(a[1]), a[1] * 1.02], o) }) })
    for (const q of C) { const a = top(q, .2), b = top(q, .97); k.one(() => { begin(k, m); const d = unit([b[0] - a[0], 0, b[2] - a[2]]), n = [d[2], 0, -d[0]], w = .02, u = .016; for (const s of [1, -1]) face(k, add(a, n, s * w), add(b, n, s * w), add(b, [0, u * .6, 0]), add(a, [0, u, 0]), [n[0] * s, 1.2, n[2] * s]) }) }
    beam(k, [0, h * .8 + .003, -.06], [0, .006, -.25], .012, .012, { m, b: 0 })
    ly(k, [[.084, .018], [.084, .05], [.077, .057], [.064, .057], [.057, .04], [.05, .028], [0, .024]], { m, n: 22, hi: [1, 2] })
    // the rope: two strands that lie around each other
    const ring = f => Array.from({ length: 19 }, (_, i) => { const a = i / 18 * PI, t = a * 7 + f; return [Math.cos(a) * (.088 + Math.cos(t) * .006), .01 + Math.sin(a) * .085 + Math.sin(t) * .004, -.285 - Math.sin(a) * .03 + Math.sin(t) * .005] }); for (const f of [0, PI]) pipe(k, ring(f), .0095, 'trim', 6)
  }, [TILT, 0, 0])
  k.one(() => { k.at(0, 0, -.9, () => k.at(0, 0, 0, () => k.plate([[-.29, .034], [.29, .034], [.22, -.012], [-.22, -.012]], .012, { m: steel, b: 0 }), [-PI / 2, 0, 0])); for (const s of [1, -1]) k.at(s * .28, .016, -.76, () => box(k, .012, .05, .24, { m: steel, b: 0 })) })
  put(k, FOOT, WAY, () => {
    // the tube: a neck with a ball at its foot, and two fine rings low on it; the muzzle is worn bright
    ly(k, [[0, -.05], [.026, -.045], [.036, -.02], [.03, .01], [.028, .03], [.05, .037], [.062, .045], [.0665, .05], [.0665, .068], [.0635, .07], [.0635, .372]], { m, n: 24, hi: [7] }); ly(k, [[.0637, .366], [.0655, .37], [.0637, .374]], { m, n: 24 }); mortarTube(k, [[.37, .0635], [1.35, .0635], [1.351, .0637], [LONG - .002, .0637]], .0535, { m, bare, n: 24 }); ly(k, [[.0642, LONG - .03], [.0645, LONG - .004]], { m: bare, n: 24 })
    // the collar: a sleeve with three ribs, above it a broader flange of two rings, bolted
    ly(k, [[.064, .86], [.07, .862], [.071, .895], [.077, .898], [.077, .91], [.0715, .914], [.0725, .945], [.079, .948], [.079, .96], [.0735, .964], [.0745, .995], [.081, .998], [.081, 1.01], [.0755, 1.014], [.077, 1.06], [.086, 1.07], [.089, 1.078], [.089, 1.098], [.084, 1.1], [.084, 1.106], [.0885, 1.109], [.0885, 1.118], [.08, 1.123], [.066, 1.125]], { m, n: 26, hi: [3, 7, 11, 15, 17, 20, 21] }); for (const a of [.75, -.75, 2.3, -2.3]) k.at(Math.sin(a) * .088, 1.088, Math.cos(a) * .088, () => put(k, [0, 0, 0], [Math.sin(a), 0, Math.cos(a)], () => ly(k, [[.01, 0], [.009, .009], [0, .01]], { n: 7, m: bare })))
    // the arm that reaches from the collar down to the nut on the screw
    k.at(0, .985, .088, () => { box(k, .062, .09, .04, { m, b: .01 }); k.at(0, -.015, .037, () => lx(k, [[0, -.042], [.028, -.042], [.03, -.036], [.03, .036], [.028, .042], [0, .042]], { m, n: 14, hi: [2, 3] })) })
  }, [0, 0, 1])
  // the yoke: a flat bow under a coarse bare screw, the crank with its thick handle at the left
  put(k, YOKE, DOWN.map(v => -v), () => {
    for (const s of [1, -1]) { screw(k, [s * .04, 0, 0], [s * .128, 0, 0], { r: .018, core: .72, n: 8, m: bare, sides: 10 }); k.at(s * .137, 0, 0, () => lx(k, [[0, -.011], [.025, -.011], [.026, -.008], [.026, .008], [.025, .011], [0, .011]], { m, n: 14, hi: [2, 3] })); k.one(() => { const B = [[.137, -.018, .034], [.139, -.043, .034], [.118, -.058, .038], [.04, -.074, .044], [0, -.078, .046]].map(([x, y, d]) => [x * s, y, d]), T = .015; begin(k, m); for (let i = 0; i < 4; i++) { const [a, c] = [B[i], B[i + 1]], i1 = ([x, y]) => [x - s * (i < 2 && y > -.05 ? T : T * .5), y + (y < -.05 ? T : 0)]; const n = s * (c[0] - a[0]) < -.01 ? [0, -1, 0] : [s, 0, 0], A = i1(a), D = i1(c), q = z => [[a[0], a[1], z * a[2] / 2], [c[0], c[1], z * c[2] / 2], [D[0], D[1], z * c[2] / 2], [A[0], A[1], z * a[2] / 2]]; for (const z of [1, -1]) face(k, ...q(z), [0, 0, z]); const P = q(1), Q = q(-1); face(k, P[0], P[1], Q[1], Q[0], n); face(k, P[3], P[2], Q[2], Q[3], n.map(v => -v)) } }) }
    k.at(0, -.088, 0, () => ly(k, [[.018, -.03], [.03, -.027], [.031, .014], [.024, .02]], { m, n: 14, hi: [2] })); lx(k, [[0, .145], [.012, .145], [.012, .17], [0, .171]], { m: steel, n: 10 }); beam(k, [.167, -.012, 0], [.176, .045, 0], .022, .013, { m: steel }); k.at(.18, .035, 0, () => put(k, [0, 0, 0], [.35, 1, 0], () => ly(k, [[0, -.004], [.01, -.004], [.009, .015], [.012, .03], [.0165, .055], [.0165, .066], [.01, .075], [0, .076]], { m: bare, n: 10 })))
  }, [0, -DOWN[2], DOWN[1]].map(v => -v))
  // the lifting screw, its sleeve with the cross handle, and the joint above the legs
  const at = d => add(YOKE, DOWN, d), F = unit([0, DOWN[2], -DOWN[1]]), L = .41; screw(k, at(.11), at(L - .17), { r: .0165, core: .76, n: 9, m: bare }); put(k, at(L - .19), DOWN, () => { ly(k, [[.017, -.005], [.03, 0], [.03, .022], [.024, .026], [.026, .05], [.026, .11], [0, .112]], { m, n: 14, hi: [1, 2] }); k.at(0, .045, 0, () => lx(k, [[0, -.07], [.01, -.07], [.0125, -.045], [.0075, -.04], [.0075, .04], [.0125, .045], [.01, .07], [0, .07]], { m: bare, n: 9 })) })
  // two half round plates with two windows, between them the heads of the legs on three bolts
  put(k, HEAD, DOWN.map(v => -v), () => {
    k.at(0, .088, 0, () => lz(k, [[0, -.045], [.016, -.045], [.016, -.036], [.027, -.034], [.027, .034], [.016, .036], [.016, .044], [.01, .047], [0, .047]], { m: bare, n: 12 }))
    const n = 12, P = [[.074, -.022], [.083, -.012], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * .083, .004 + Math.sin(i / n * PI) * .088]), [-.083, -.012], [-.074, -.022]]; for (const z of [.024, -.024]) k.at(0, 0, z, () => k.at(0, 0, 0, () => k.plate(P.map(([x, y]) => [x, -y]), .009, { m, b: .002 }), [PI / 2, 0, 0]))
    for (const x of [-.054, 0, .054]) { k.at(x, 0, .028, () => lz(k, [[.015, 0], [.015, .004], [.0095, .006], [.0095, .016], [0, .017]], { m: bare, n: 8 })); k.at(x, 0, 0, () => lz(k, [[.0165, -.018], [.0165, .018]], { m, n: 10 })) }
    for (const s of [1, -1]) for (const z of [1, -1]) k.at(s * .032, .045, z * .0345, () => k.at(0, 0, 0, () => lz(k, z > 0 ? [[.0135, 0], [0, .0006]] : [[0, -.0006], [.0135, 0]], { m: 'ink', n: 12 }), [0, 0, s * .35], [.85, 1.4, 1])); k.at(-.054, 0, -.03, () => lz(k, [[0, -.02], [.026, -.018], [.028, -.012], [.026, -.006], [.012, -.004], [.012, 0]], { m, n: 14 }))
  }, F)
  // the legs: two in the plane of the plates and between them a thicker tube that ends above the ground at the block of the stays; the third, shorter, goes back to the side of the tube
  const flat = (x, d) => add(add(HEAD, DOWN, d), [x, 0, 0]), G = (HEAD[1] - .012) / -DOWN[1], up = s => flat(s * .054, 0), foot = s => flat(s * .265, G), low = flat(0, G * .74), shoe = (p, from, r) => { put(k, p, sub(from, p), () => ly(k, [[0, -.01], [.011, 0], [.0185, .045], [.0185, .06]], { m: steel, n: 10 })); k.at(p[0], .012, p[2], () => ly(k, [[r * .9, -.011], [r, -.005], [r * .96, .002], [r * .5, .01], [.018, .022]], { m, n: 16, hi: [1] }), [.06, 0, -Math.sign(p[0]) * .1]) }
  put(k, flat(0, 0), DOWN, () => ly(k, [[.0215, .0], [.0215, G * .7], [.026, G * .7 + .002], [.026, G * .74 + .03], [.018, G * .74 + .034], [0, G * .74 + .034]], { m, n: 14, hi: [3] })); k.at(...add(low, F, .002), () => put(k, [0, 0, 0], DOWN, () => { box(k, .1, .036, .03, { m, b: .006 }); k.at(.0, -.03, .034, () => lz(k, [[.008, -.02], [.008, 0], [.017, .002], [.017, .018], [0, .02]], { m: bare, n: 10 })) }, F))
  for (const s of [1, -1]) {
    const a = up(s), f = foot(s), v = unit(sub(f, a)), c = add(a, v, G * .74 * 1.02), q = add(add(c, [-s * .03, 0, 0]), F, .006), e = add(add(low, F, .006), [s * .042, 0, 0]); pipe(k, [a, f], .0178, m, 12); shoe(f, a, .055)
    put(k, c, v, () => ly(k, [[.018, -.018], [.025, -.015], [.025, .015], [.018, .018]], { m, n: 12, hi: [1, 2] })); beam(k, add(c, [-s * .01, 0, 0]), q, .024, .024, { m }); pipe(k, [q, e], .0085, m, 7); for (const p of [q, e]) k.at(...p, () => put(k, [0, 0, 0], F, () => ly(k, [[.013, -.014], [.013, .014], [.007, .016], [.007, .022], [0, .022]], { m, n: 9 })))
  }
  const back = [0, .012, HEAD[2] - HEAD[1] * .36], hip = add(add(HEAD, F, -.01), DOWN, -.01); pipe(k, [hip, back], .0175, m, 12); shoe(back, hip, .05)
  // the sight at the left: an arm from the collar, a block with a drum and a level, the collimator above
  const S = ML42.sight; beam(k, onTube(1.045, 0, .08), [S[0] - .03, S[1] - .03, S[2]], .03, .035, { m: steel }); k.at(...S, () => {
    box(k, .05, .055, .07, { m: steel, b: .006 }); k.at(.025, .0, .0, () => lx(k, [[.028, 0], [.028, .014], [.022, .02], [0, .02]], { m: bare, n: 14, hi: [1] })); k.at(0, .05, 0, () => { ly(k, [[.018, -.03], [.018, 0], [.03, .004], [.03, .018], [.012, .022]], { m: steel, n: 12 }); k.at(0, .045, 0, () => box(k, .032, .036, .11, { m: steel, b: .005 })); k.at(0, .045, -.0555, () => lz(k, [[0, -.002], [.011, 0]], { m: 'glass', n: 10 })); k.at(.0, .068, .0, () => box(k, .012, .012, .07, { m: bare, b: 0 })) }); pipe(k, [[.0, -.02, .03], [.0, -.06, .035], [.0, -.07, .0]], .009, bare, 6)
  })
}
/** The bomb of the 4.2-inch mortar along +Y, its middle at 0: a long cylinder between two bands, a round shoulder with a pale cap, a tail on a thin neck with four rounded fins and the small bottles of its charges. */
export function bomb42(k, { m = 'rubber', steel = 'metal', band = 'frame', cap = 'glass', l = .535 } = {}) {
  const r = .0525, y = t => (t - .5) * l; ly(k, [[.0, y(.325)], [.022, y(.325)], [.024, y(.34)], [.034, y(.37)], [.045, y(.42)], [r * .98, y(.495)], [r, y(.52)], [r, y(.83)], [r * .97, y(.855)], [r * .84, y(.89)], [r * .6, y(.925)], [r * .42, y(.94)]], { m, n: 18, soft: true }); for (const t of [.51, .83]) ly(k, [[r, y(t - .014)], [r * 1.04, y(t - .012)], [r * 1.04, y(t + .012)], [r, y(t + .014)]], { m: t > .6 ? band : m, n: 18, hi: [1, 2] }); ly(k, [[r * .43, y(.938)], [r * .36, y(.95)], [r * .36, y(.99)], [r * .3, y(1)], [0, y(1)]], { m: cap, n: 12, hi: [3] })
  ly(k, [[0, y(.02)], [.017, y(.02)], [.017, y(.33)]], { m: steel, n: 10 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 0, .0012, () => k.at(0, 0, 0, () => k.plate([[.01, y(0)], [.049, y(.01)], [.051, y(.16)], [.047, y(.22)], [.034, y(.27)], [.018, y(.29)], [.01, y(.29)]].map(([x, q]) => [x, -q]), .003, { m: steel, b: 0 }), [PI / 2, 0, 0])), [0, i * PI / 2, 0]) }); k.one(() => { for (let i = 0; i < 4; i++) { const a = (i + .5) * PI / 2; k.at(Math.cos(a) * .026, y(.05), Math.sin(a) * .026, () => ly(k, [[0, 0], [.011, .002], [.011, .07], [.007, .08], [0, .082]], { m: 'trim', n: 8 })) } })
}
/** One bomb in its tube of pressed cardboard, lying along +Z, its middle at 0: dark, two pale bands of tape, tin lids, a web strap to carry it. open: the lid in front is off. */
export const carrier42 = (k, { l = .66, r = .07, m = 'rubber', tape = 'main', tin = 'glass', web = 'trim', open = false, strap = true } = {}) => {
  lz(k, [[r * .96, -l / 2], [r * .96, l / 2 - .005]], { m, n: 16 }); for (const z of [-l * .24, l * .24]) lz(k, [[r * .96, z - .014], [r * .985, z - .013], [r * .985, z + .013], [r * .96, z + .014]], { m: tape, n: 16 }); const cap = s => k.at(0, 0, s * l / 2, () => lz(k, [[r * .96, -.05], [r * 1.03, -.048], [r * 1.03, -.005], [r * .95, 0], [r * .4, 0], [r * .38, -.006], [0, -.006]], { m: tin, n: 16, hi: [2] }), [0, s > 0 ? 0 : PI, 0]); cap(-1)
  if (open) { k.at(0, 0, l / 2, () => { lz(k, [[r * .85, -.003], [r * .97, -.004]].reverse(), { m: tape, n: 16 }); k.lathe([[r * .85, -.004], [r * .83, -.14], [0, -.14]], { axis: 'z', m: 'ink', n: 16 }) }); k.at(0, -.006, l / 2 - .285, () => lz(k, [[.0525, .14], [.0525, .177], [.051, .19], [.044, .209], [.0315, .227], [.0225, .234], [.019, .24], [.019, .262], [.016, .268], [0, .268]], { m, n: 14, soft: true, hi: [8] })) } else cap(1); if (strap) pipe(k, [[0, r * .98, -l * .24], [.01, r * 1.25, -l * .16], [.02, r * 1.35, 0], [.01, r * 1.25, l * .16], [0, r * .98, l * .24]], .009, web, 5)
}

// ML 4.2-inch mortar and two men of its crew below Cassino, Italy, 12 May 1944: a dark tube as long as a man on a ground plate folded like a flat roof, a ribbed collar, a bow with a coarse screw and three short legs. Both in drill shirts with rolled sleeves, shorts and flat helmets: the layer kneels at the sight on its left, one hand on his knee, the loader stands at its right and brings a bomb to the muzzle, upright in both hands; more bombs lie behind him in their cardboard tubes.
models['uk-mortar-4-2in'] = {
  family: 'uk-mortar-4-2in', real: true, paint: DRILL,
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = ML42, up = unit([.1, .94, .3]), B = [-.34, 1.27, .06], g = rig.add('main', tur, k => real(k, () => { mortar42(spare(k)); put(k, B, up, () => bomb42(k)) }))
    rig.add('turret', tur, k => real(k, () => posed(k, drillMan({
      who: 'd', socks: true, watch: true, at: [.69, .43, -.55], turn: -.4, tip: .12, lean: .5, side: .08, look: -.55, nod: .06,
      legs: [{ foot: [.88, .03], way: [0, 1], knee: [.25, 1, .3] }, { down: [-.2, 1], shin: [.12, -1], dug: true }],
      arms: [{ at: [.89, .6, -.1], bar: [-.87, 0, -.39], back: [-.05, .9, .5], way: 'open', elbow: [1, .1, -.5], r: 2 }, { at: add(W.sight, [.05, .0, -.02]), bar: [1, .25, .35], elbow: [-.3, -1, -.3], r: 2 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, drillMan({
        who: 'b', hair: 'ink', bottle: true, pull: true, at: [-.73, .9, -.28], turn: .82, tip: .04, lean: .14, look: 0, nod: .16,
        legs: [{ foot: [-.47, -.2], way: [.85, .6], knee: [.8, .1, .6] }, { foot: [-.84, -.14], way: [.35, 1], knee: [.4, .1, 1] }],
        arms: [{ at: add(B, up, -.035), bar: [.1, .97, .1], elbow: [-.1, -.5, -1], r: 5.3 }, { at: add(B, up, .15), bar: up, elbow: [-.9, -.7, .5], r: 5.2 }],
      }))
      const t = .145; k.at(-1.2, 0, -.62, () => { for (const [x, y, o] of [[0, 0, {}], [t, 0, {}], [-t, 0, { open: true }], [t / 2, 1, {}], [-t / 2, 1, { open: false }]]) k.at(x, .072 + y * .125, x * .15, () => carrier42(k, { ...o, strap: y > 0 })) }, [0, .35, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }; return { tur }
  },
}
