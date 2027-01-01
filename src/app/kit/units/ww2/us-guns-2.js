// American guns and launchers that are towed or carried: rocket rack T27, recoilless rifle M18, the Maxson quadruple mount on its trailer, the 155 mm howitzer M1 and the 90 mm anti-aircraft gun M1.
// In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { lerp } from '../../forms.js'
import { rect } from '../../shape.js'
import { M, beam, bent, box, brick, handWheel, painted, panel, pipe, put, real, rivets, roll, tire } from './rolling.js'
import { spectacles } from './de-officers.js'
import { spare } from './de-grw-34.js'
import { fieldFace, hbtJacket, hbtTrousers, haversack, helmetM1 } from './us-dress.js'
import { YANK, fibreTube, posed, yank } from './us-mortar.js'
import { surf } from './people.js'
import { flatMark } from './us-jeep.js'

export const models = {}
const PI = Math.PI, OLIVE = { main: '#6d6b43', frame: '#3b3b31', trim: '#8f8258', panel: '#565538', metal: '#8a887a', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const lz = (k, p, o) => k.lathe(p, { axis: 'z', n: 20, ...o }), lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 20, ...o }), ly = (k, p, o) => k.lathe(p, { axis: 'y', n: 20, ...o })
/** A plate that faces +X: an outline [z, y], t thick around x. */
const side = (k, x, P, t, o = {}) => k.at(x - t / 2, 0, 0, () => k.plate(P.map(([z, y]) => [-y, z]), t, { b: Math.min(.006, t * .3), low: true, ...o }), [0, 0, -PI / 2])
/** A coil spring from a to b, r wide, n turns, its wire t thick. */
export const coil = (k, a, b, r, n, t = .01, m = 'main') => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); put(k, a, d, () => k.tube(Array.from({ length: n * 7 + 1 }, (_, i) => { const f = i / 7 * PI * 2; return [Math.cos(f) * r, i / (n * 7) * l, Math.sin(f) * r] }), t, { m, n: 5, step: 1 }), [0, 0, 1]) }

// ================================================================ the rocket rack
/** The mount of the T27: two posts behind, joined by rails and two slanting bars, four tubes that run together at the front foot, and the two struts with their spiked floats. pin: how high the trunnions lie. */
function rackMount(k, pin) {
  const A = .637, F = [0, 0, .92], tube = (a, b, r = .024) => pipe(k, [a, b], r, 'main', 10)
  tube([A, .613, 0], [-A, .613, 0], .026); tube([A, .087, 0], [-A, .087, 0], .024); for (const s of [1, -1]) tube([0, .6, .0], [s * (A - .02), .125, 0], .023)
  k.mirror(s => {
    k.at(A, 0, 0, () => {
      ly(k, [[0, .01], [.03, .01], [.03, pin - .04], [0, pin - .04]], { n: 14 })
      // the fork on the post that takes the pin of the cradle
      for (const x of [.027, -.027]) side(k, x, [[-.03, pin - .1], [.03, pin - .1], [.036, pin - .01], [.026, pin + .026], [0, pin + .038], [-.026, pin + .026], [-.036, pin - .01]], .014); k.at(0, pin - .085, 0, () => box(k, .066, .05, .07, { b: .006 }))
      k.at(-.05, pin, 0, () => lx(k, [[0, 0], [.02, 0], [.02, .006], [.014, .008], [.014, .092], [.022, .094], [.022, .11], [0, .112]], { m: 'metal', n: 10 }))
      // the foot: a box behind the post on a plate with turned-down spikes, and the two bars between which the strut stands
      k.at(-.035, .008, -.03, () => k.plate(rect(.19, .2, .02), .012, { b: .003 })); k.at(-.045, .062, -.045, () => box(k, .1, .1, .12, { b: .006 })); side(k, .0, [[.05, .02], [.03, .07], [.02, .07], [.02, .02]], .012)
      for (const x of [.036, -.036]) { k.at(x, .2, -.055, () => box(k, .01, .27, .034, { b: .002 })) } k.at(0, .075, -.06, () => box(k, .08, .02, .05, { b: .004 }))
      // the strut on its clamp: a tube down to a float with two spikes
      k.at(0, .335, 0, () => { ly(k, [[.03, -.04], [.042, -.038], [.042, .038], [.03, .04]], { n: 14, hi: [1] }); k.at(0, 0, -.045, () => box(k, .062, .07, .03, { b: .004 })); for (const x of [.028, -.028]) for (const y of [.022, -.022]) k.at(x, y, -.06, () => lz(k, [[0, -.012], [.011, -.012], [.011, 0]], { n: 6, m: 'metal' })) })
      tube([0, .32, -.05], [.008, .05, -.555], .0225)
      put(k, [.008, .03, -.583], [0, .93, -.36], () => { k.plate([[-.085, -.055], [.085, -.055], [.085, .055], [-.085, .055]], .01, { b: .002 }); k.at(0, .02, .015, () => box(k, .055, .035, .05, { b: .006 })); for (const x of [.03, -.03]) k.at(x, 0, -.005, () => k.loft([{ y: -.06, p: rect(.006, .004) }, { y: 0, p: rect(.026, .012) }], { m: 'main' })) })
    })
    // the long members to the front foot
    tube([A - .01, .6, .03], [.06, .255, F[2] - .05]); tube([A - .01, .1, .03], [.075, .1, F[2] - .05])
  })
  // the front foot: a closed back between two walls, two ribs that widen to the ground, the pin of the screw at its top
  k.at(0, 0, F[2], () => {
    k.at(0, .006, .0, () => k.plate([[-.1, -.1], [.1, -.1], [.17, 0], [.1, .11], [-.1, .11], [-.17, 0]], .012, { b: .003 })); k.at(0, .148, -.055, () => box(k, .25, .264, .016, { b: .003 }))
    for (const x of [.122, -.122]) side(k, x, [[-.055, .016], [.055, .016], [.045, .28], [-.055, .28]], .014); for (const x of [.045, -.045]) side(k, x, [[-.05, .016], [.085, .016], [.05, .285], [-.05, .285]], .013); k.at(0, .15, .02, () => box(k, .23, .25, .014, { b: .002 })); k.at(-.075, .262, .0, () => lx(k, [[0, 0], [.014, 0], [.014, .15], [0, .15]], { m: 'metal', n: 9 }))
  })
}
/** The part of the T27 that tilts, its pin at 0 and the tubes along +Z: the cradle on its two arms, the trough with nine ribs, eight tubes with their spacer, the gear box with its shaft and wheel, the telescope. Returns the muzzles. */
function rackTubes(k) {
  const Y = .372, z0 = -.303, z1 = 1.983, P = .138, C = [.218, .274], S = [.194, .392], mouth = [], X = i => (i - 3.5) * P
  for (let i = 0; i < 8; i++) k.at(X(i), Y, 0, () => {
    lz(k, [[.0575, z0], [.0615, z0 + .002], [.0615, z1 - .002], [.0575, z1]], { n: 18, hi: [2] }); lz(k, [[.0575, z1], [.056, z1 - .24], [0, z1 - .241]].reverse().map(([r, z]) => [r, z]).reverse(), { n: 18, m: 'ink' }); lz(k, [[0, z0 + .2], [.056, z0 + .199], [.0575, z0]], { n: 18, m: 'ink' }); mouth.push([X(i), Y, z1])
    // above: the latch that keeps the rocket in, two leaves of spring steel with their ends turned up; below: the arm that touches its igniter
    k.at(0, .064, z0 + .055, () => { box(k, .05, .012, .1, { b: .002 }); for (const s of [1, -1]) k.at(s * .03, .004, -.05, () => box(k, .022, .006, .075, { m: 'metal', b: 0 }), [-.25, s * .2, 0]); k.at(0, .008, -.055, () => box(k, .045, .008, .05, { m: 'metal', b: 0 }), [.3, 0, 0]); k.at(0, -.022, -.075, () => box(k, .03, .035, .006, { m: 'metal', b: 0 })) })
    k.at(.012, -.068, z0 + .05, () => { box(k, .03, .018, .08, { b: .002 }); k.at(0, -.012, -.05, () => box(k, .012, .012, .07, { m: 'metal', b: 0 }), [.5, 0, 0]); k.at(-.03, -.01, .02, () => box(k, .01, .012, .09, { m: 'metal', b: 0 }), [-.35, 0, 0]) })
  })
  // the spacer: an angle with eight bays over the tubes, a flat bar below, four bolts with thumb nuts
  const zs = z1 - .457; k.at(0, Y + .064, zs, () => box(k, P * 7.9, .012, .05, { b: .002 })); k.at(0, Y, zs + .03, () => { k.plate(teeth(P, .0625, .012), .01, { b: 0, low: true }) }, [PI / 2, 0, 0])
  k.at(0, Y - .066, zs, () => box(k, P * 7.9, .01, .042, { b: .002 })); for (const g of [-3, -1, 1, 3]) k.at(g * P, Y, zs, () => { ly(k, [[.009, -.1], [.009, .08]], { m: 'metal', n: 7 }); ly(k, [[0, .07], [.017, .07], [.017, .084], [0, .084]], { m: 'metal', n: 6 }); ly(k, [[0, -.098], [.021, -.096], [.024, -.085], [.021, -.072], [0, -.071]], { m: 'metal', n: 9 }) })
  // the trough the tubes lie in: its floor, its high front edge with eight bays, nine ribs, on webs over the cradle tube
  k.at(0, Y - .07, C[1] + .02, () => box(k, P * 7.95, .012, .2, { b: .002 })); k.at(0, Y, C[1] + .118, () => k.plate(teeth(P, .0625, .062, true), .012, { b: 0, low: true }), [PI / 2, 0, 0]); k.at(0, Y, C[1] - .07, () => k.plate(teeth(P, .0625, .062, true), .012, { b: 0, low: true }), [PI / 2, 0, 0])
  for (let i = 0; i < 9; i++) { const x = (i - 4) * P * .985; side(k, x, [[C[1] + .13, Y - .075], [C[1] + .13, Y - .02], [C[1] + .11, Y + .002], [C[1] - .06, Y + .002], [C[1] - .075, Y - .02], [C[1] - .05, C[0] + .03], [C[1] + .05, C[0] + .03]], .009) }
  // the cradle tube, the eight levers below it that hold the tubes, the square pipe of the wires behind it with its plug at the right
  k.at(-.643, C[0], C[1], () => lx(k, [[0, 0], [.058, 0], [.058, 1.286], [0, 1.286]], { n: 20 })); for (let i = 0; i < 8; i++) k.at(X(i), C[0] - .06, C[1], () => { ly(k, [[0, -.03], [.014, -.03], [.014, 0]], { n: 8, m: 'metal' }); const a = [.5, .2, -.6, .9, -.3, .4, .1, -.5][i]; k.at(0, -.024, 0, () => { k.at(0, 0, -.05, () => box(k, .018, .016, .11, { b: .003 }), [-.25, 0, 0]); lz(k, [[0, -.02], [.019, -.02], [.019, .02], [0, .02]], { n: 9 }) }, [0, a, 0]) })
  k.at(0, C[0] + .045, C[1] - .1, () => box(k, 1.12, .045, .045, { b: .004 })); k.at(-.6, C[0] + .045, C[1] - .1, () => lx(k, [[0, -.035], [.018, -.033], [.018, .0], [.024, .002], [.024, .03], [0, .03]], { m: 'metal', n: 10 }))
  k.mirror(s => {
    // the arm: one plate from the pin up over the end of the tube and on to the boss of the shaft; a brace inside
    const p = [[-.028, -.02], [0, -.034], [.028, -.018], [C[1] + .0, C[0] - .085], [S[1] + .01, S[0] - .036], [S[1] + .034, S[0]], [S[1] + .012, S[0] + .036], [C[1] + .02, C[0] + .066], [C[1] - .05, C[0] + .066], [C[1] - .075, C[0] + .03], [-.034, .012]]
    side(k, .648, p, .014); for (const q of [[p[1], p[3]], [p[3], p[4]], [p[9], p[10]]]) beam(k, [.63, q[0][1], q[0][0]], [.63, q[1][1], q[1][0]], .034, .01, { b: 0, up: [0, q[1][0] - q[0][0], q[0][1] - q[1][1]] }); k.at(.628, 0, 0, () => lx(k, [[0, -.014], [.033, -.014], [.033, .034], [0, .034]], { n: 14 })); pipe(k, [[.62, .05, .06], [.37, C[0] - .045, C[1] - .01]], .0165, 'main', 8)
    k.at(.63, S[0], S[1], () => lx(k, [[0, 0], [.032, 0], [.034, .006], [.034, .064], [.02, .068], [.018, .072], [0, .072]], { n: 14, hi: [2] }))
  })
  // gear box, shaft, wheel
  for (const s of [1, -1]) side(k, s * .062, [[C[1] + .02, C[0] - .06], [S[1] + .02, S[0] - .07], [S[1] + .05, S[0]], [S[1] + .03, S[0] + .06], [C[1] + .02, C[0] + .07]], .012); k.at(0, S[0] - .005, S[1] - .01, () => { box(k, .105, .13, .13, { b: .018 }); lx(k, [[.05, -.085], [.05, .085], [0, .085]], { n: 12 }); k.at(0, -.08, -.01, () => ly(k, [[.045, -.03], [.045, .03]], { n: 14 })) })
  k.at(.06, S[0], S[1], () => lx(k, [[0, 0], [.013, 0], [.013, .68], [0, .68]], { m: 'metal', n: 9 })); put(k, [.735, S[0], S[1]], [1, 0, 0], () => handWheel(k, .125, 'main', 3), [0, .3, 1])
  // the sight: a plate that leans forward from the left boss, the telescope on its arm
  side(k, .674, [[S[1] - .05, S[0] + .01], [S[1] + .02, S[0] + .03], [S[1] + .155, Y + .1], [S[1] + .13, Y + .13], [S[1] + .09, Y + .12], [S[1] - .03, Y - .06]], .01); beam(k, [.662, S[0] + .02, S[1] - .05], [.662, Y + .11, S[1] + .085], .026, .008, { b: 0, up: [0, .5, -.9] })
  k.at(.69, Y + .1, S[1] + .1, () => { lx(k, [[0, 0], [.028, 0], [.028, .024], [.02, .03], [.02, .05], [0, .05]], { n: 12 }); k.at(.055, .01, 0, () => { box(k, .024, .05, .06, { b: .005 }); k.at(.006, .038, -.085, () => { lz(k, [[0, 0], [.015, 0], [.017, .012], [.017, .05], [.0125, .055], [.0125, .16], [.018, .166], [.018, .2], [.014, .202]], { m: 'frame', n: 12 }); lz(k, [[.014, .2], [0, .201]], { m: 'glass', n: 12 }) }); pipe(k, [[.01, -.01, 0], [.03, -.03, 0]], .008, 'metal', 6) }) })
  return { mouth, gear: [0, S[0] - .1, S[1] - .01] }
}
/** The edge of a plate with bays for eight round tubes, p apart, r wide: up: the bays open upwards (a cradle), else downwards (a clamp). d: how far the plate goes beyond the middle of the bays. */
function teeth(p, r, d, up = false) {
  const P = [], w = p * 3.98; for (let i = 0; i < 8; i++) for (let j = 0; j <= 6; j++) { const a = PI * (up ? 1 + j / 6 * .84 + .08 : 1 - j / 6 * .72 - .14), c = [(i - 3.5) * p + Math.cos(a) * r, Math.sin(a) * r]; P.push(c) }
  const e = up ? -r - d * .25 : r + d; return [...P, [w, P[P.length - 1][1]], [w, e], [-w, e], [-w, P[0][1]]].map(([x, y]) => [x, -y])
}
/** The firing box of the launcher, open, with its panel; the little generator with its crank; the coil of cable. It stands on y = 0 and looks to +Z. */
function firingBox(k) {
  k.at(0, .205, 0, () => { box(k, .41, .41, .15, { b: .008 }); k.at(0, 0, .076, () => brick(k, .37, .37, .004, { m: 'ink' })); k.at(0, .05, .08, () => box(k, .33, .2, .012, { m: 'panel', b: .003 })); k.at(0, .06, .088, () => lz(k, [[0, 0], [.035, 0], [.035, .006], [.028, .008], [0, .008]], { m: 'metal', n: 14 })); k.at(0, .06, .097, () => brick(k, .006, .04, .002, { m: 'accent' }))
    for (const [x, y] of [[-.12, .12], [.12, .12], [-.05, .125], [.05, .125]]) k.at(x, y, .086, () => lz(k, [[0, 0], [.014, 0], [.014, .018], [0, .02]], { m: 'metal', n: 8 })); k.at(0, .125, .087, () => lz(k, [[0, 0], [.01, 0], [.008, .012], [0, .014]], { m: 'glow', n: 8 }))
    k.at(.41, -.0, .07, () => { box(k, .405, .405, .05, { b: .008 }); k.at(0, 0, .027, () => brick(k, .36, .36, .002, { m: 'panel' })) }); pipe(k, [[-.06, .205, 0], [-.055, .235, 0], [.055, .235, 0], [.06, .205, 0]], .009, 'metal', 6); for (const y of [.1, -.1]) k.at(-.21, y, .02, () => box(k, .014, .05, .03, { m: 'metal', b: .002 })) })
}
const generator = k => { k.at(0, .09, 0, () => box(k, .15, .17, .13, { m: 'panel', b: .012 })); k.at(0, .02, 0, () => box(k, .17, .04, .15, { b: .006 })); pipe(k, [[-.05, .17, 0], [-.045, .22, 0], [.045, .22, 0], [.05, .17, 0]], .009, 'metal', 6); k.at(.075, .11, 0, () => lx(k, [[0, 0], [.02, 0], [.02, .03], [0, .03]], { m: 'metal', n: 9 })); pipe(k, [[.1, .11, 0], [.11, .11, 0], [.115, .05, .05]], .007, 'metal', 6); k.at(.115, .045, .055, () => lx(k, [[0, 0], [.014, 0], [.014, .07], [0, .07]], { n: 9 })) }
const ropeCoil = (k, r = .2, n = 5) => { for (let i = 0; i < n; i++) k.at((i % 2 - .5) * .03, .014 + i * .016, (i % 3 - 1) * .018, () => k.lathe(Array.from({ length: 7 }, (_, j) => { const a = j / 6 * PI * 2; return [r - i * .012 + Math.cos(a) * .011, Math.sin(a) * .011] }), { m: 'ink', n: 26, soft: true }), [.04 * (i % 2 ? 1 : -1), 0, .03 * (i % 3 - 1)], [1, 1, .86]) }

// T27 "Xylophone" of 1944, standing on the ground as the 18th Field Artillery used it: eight long thin-walled tubes side by side like the bars of a xylophone, with a bar across near their front ends; under them one thick tube on two arms, a frame of welded pipes that runs together in one front foot, one long spring round the screw, the wheel at the left, two struts with spiked floats behind.
models['us-rocket-t27-rack'] = {
  family: 'us-rocket-t27', real: true, paint: OLIVE,
  build(rig) {
    const pin = .651, E = .56
    rig.add('body', null, k => real(k, () => {
      rackMount(k, pin)
      // the cable from the plug at the right end of the cradle to the coil and on to the box
      const c = Math.cos(E), s = Math.sin(E), q = (y, z) => [pin + y * c + z * s, z * c - y * s], [y, z] = q(.263, .174); pipe(k, [[-.64, y, z], [-.7, y - .06, z - .01], [-.74, .4, -.06], [-.77, .1, -.08], [-.86, .03, -.1]], .009, 'ink', 6); k.at(-1.0, 0, -.14, () => ropeCoil(k)); pipe(k, [[-1.16, .05, -.24], [-1.24, .02, -.3], [-1.28, .03, -.4], [-1.24, .1, -.5], [-1.19, .2, -.53]], .009, 'ink', 6)
      k.at(-1.08, 0, -.55, () => firingBox(k), [0, -PI / 2, 0]); k.at(-1.3, 0, -.16, () => generator(k), [0, -1.2, 0]); pipe(k, [[-1.33, .1, -.22], [-1.36, .015, -.34], [-1.3, .015, -.46], [-1.19, .14, -.47]], .006, 'ink', 5)
      // the screw in its two sliding tubes, the spring round it
      const [gy, gz] = q(.094, .382), a = [0, .262, .92], b = [0, gy, gz], d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), at = t => a.map((v, i) => v + d[i] * t / l); put(k, a, d, () => { ly(k, [[0, -.02], [.02, -.02], [.022, .03], [.022, l * .5], [.03, l * .5], [.03, l]], { n: 12 }); ly(k, [[0, .05], [.052, .05], [.055, .056], [.055, .078], [.05, .082], [.03, .082]], { n: 16, hi: [2] }) }, [0, 0, 1]); coil(k, at(.085), at(l - .03), .046, 27, .0085)
    }))
    let r; const e = rig.node(null, [0, pin * M, 0], [-E, 0, 0]), g = rig.add('main', e, k => real(k, () => { r = rackTubes(k) })); rig.main = { ...g, mouth: r.mouth.map(p => p.map(v => v * M)) }
    return {}
  },
}

// ================================================================ the recoilless rifle
/** Where things are on the M18 when it stands on its own legs: the height of the bore, the trigger grip, the foot of the front support, the eye behind the telescope, the muzzle. */
export const M18 = { y: .275, grip: [-.034, .178, -.022], foot: [0, .075, .004], eye: [.04, .36, -.1], muzzle: [0, .275, .83], breech: [0, .275, -.73] }
/** The 57 mm recoilless rifle M18, 1.56 m long, its bore along Z at y = 0, its front support at z = 0: a thin tube, the thicker chamber behind, the firing box below it with its pipe to the trigger grip, the telescope at the left. m: its paint, steel: bare steel. legs: how deep the ground lies for its two rear legs and the front support, null: folded off. */
export function recoilless57(k, { m = 'rubber', steel = 'metal', dark = 'ink', legs = .275 } = {}) {
  lz(k, [[.0285, .83], [.0285, .7]], { m: dark, n: 18 }); lz(k, [[.052, -.64], [.052, -.424], [.037, -.394], [.035, -.39], [.035, .8], [.0365, .806], [.036, .828], [.0285, .83]], { m, n: 22, hi: [6] }); k.at(0, 0, .7, () => lz(k, [[0, 0], [.0285, 0]], { m: dark, n: 18 }))
  // the breech: a wide ring, and the block behind it, slots for the gas around its middle
  lz(k, [[0, -.726], [.03, -.726], [.03, -.73], [.051, -.73], [.0545, -.722], [.0545, -.686], [.056, -.681], [.0605, -.676], [.0605, -.63], [.057, -.621], [.052, -.618]], { m, n: 24, hi: [3, 8] })
  for (let i = 0; i < 5; i++) { const A = i / 5 * PI * 2 + .3, o = .42; k.at(0, 0, -.7312, () => k.plate([...[-1, -.33, .33, 1].map(t => [Math.sin(A + t * o) * .047, Math.cos(A + t * o) * .047]), ...[1, .33, -.33, -1].map(t => [Math.sin(A + t * o) * .034, Math.cos(A + t * o) * .034])], .002, { m: dark, b: 0 })) }
  k.at(0, 0, -.728, () => lz(k, [[0, -.016], [.012, -.016], [.018, -.012], [.018, 0]], { m: steel, n: 10 }))
  // the handle that turns the block, a short peg on the ring, and the hinge at the other side
  put(k, [.036, .05, -.652], [.45, .78, .3], () => { k.box(.026, .02, .026, { m, b: .004 }); k.lathe([[.006, 0], [.006, .024], [.0105, .026], [.0115, .046], [.0105, .066], [0, .068]], { m, n: 9 }) }); k.at(-.058, -.012, -.668, () => { box(k, .016, .05, .034, { m, b: .003 }); ly(k, [[0, -.03], [.006, -.03], [.006, .03], [0, .03]], { m: steel, n: 7 }) })
  // the bands along the tube, the half cover behind the grip
  for (const [z, l, r] of [[.085, .012, .038], [-.02, .026, .0385], [.03, .026, .0385], [.118, .056, .0385], [-.08, .006, .037]]) k.at(0, 0, z, () => lz(k, [[.034, -l / 2], [r, -l / 2 + .002], [r, l / 2 - .002], [.034, l / 2]], { m, n: 20 }))
  lz(k, [[.034, -.265], [.0392, -.263], [.0392, -.092], [.034, -.09]], { m, n: 20 }); k.at(0, .0395, -.178, () => box(k, .008, .002, .172, { m }))
  // the lugs under the tube: one hole in front, two behind
  const lug = (z, w, d, holes) => { side(k, 0, [[-w, -.03], [w, -.03], [w, -d + .012], [w - .01, -d], [-w + .01, -d], [-w, -d + .012]].map(([a, y]) => [z + a, y]), .018, { m }); for (const h of holes) k.at(0, -d + .016, z + h, () => lx(k, [[0, -.0105], [.007, -.0105], [.007, .0105], [0, .0105]], { m: dark, n: 9 })) }
  lug(-.127, .019, .085, [0]); lug(-.385, .025, .1, [-.012, .012]); k.at(0, 0, -.385, () => lz(k, [[.036, -.014], [.042, -.012], [.042, .012], [.036, .014]], { m, n: 20 })); for (const x of [.03, -.03]) k.at(x, -.043, -.385, () => box(k, .016, .024, .03, { m, b: .003 }))
  // the firing box below right of the chamber, its pipe, the trigger grip
  k.at(-.026, -.078, -.615, () => { box(k, .036, .052, .12, { m, b: .006 }); box(k, .044, .02, .07, { m, b: .003 }); k.at(0, -.006, .065, () => box(k, .026, .03, .02, { m, b: .004 })); k.at(-.02, -.006, .02, () => lx(k, [[0, -.005], [.008, -.004], [.008, 0], [0, 0]], { m: steel, n: 8 })) })
  pipe(k, [[-.027, -.078, -.55], [-.028, -.066, -.42], [-.03, -.045, -.2], [-.032, -.04, -.03]], .0095, m, 7); k.at(-.03, -.052, -.33, () => box(k, .022, .03, .02, { m, b: .003 }))
  k.at(-.034, -.05, .0, () => {
    box(k, .034, .036, .078, { m, b: .005 }); for (const z of [-.026, .026]) k.at(-.018, .004, z, () => lx(k, [[0, -.005], [.005, -.004], [.006, 0], [0, .002]], { m: steel, n: 7 }))
    k.at(0, -.012, -.012, () => k.loft([{ y: -.128, p: rect(.012, .017, .004), z: -.022 }, { y: -.118, p: rect(.015, .021, .005), z: -.02 }, { y: -.07, p: rect(.014, .018, .005), z: -.008 }, { y: -.03, p: rect(.014, .019, .005), z: -.002 }, { y: 0, p: rect(.014, .02, .004), z: 0 }], { m: dark })); k.tube([[0, -.018, .032], [0, -.05, .034], [0, -.062, .02], [0, -.06, -.004]], .0028, { m, n: 4, step: 2 }); k.tube([[0, -.014, .016], [0, -.034, .019], [0, -.046, .014]], .003, { m: steel, n: 4, step: 2 })
  })
  // the telescope on its pierced plate
  side(k, .037, [[.088, .0], [.148, .0], [.148, .035], [.14, .066], [.096, .066], [.088, .035]], .005, { m }); for (const [z, y] of [[.104, .028], [.118, .028], [.132, .028], [.097, .041], [.111, .041], [.125, .041], [.139, .041]]) k.at(.0405, y, z, () => lx(k, [[0, 0], [.0044, 0]], { m: dark, n: 7 })); k.at(.042, .012, .118, () => box(k, .012, .02, .034, { m, b: .002 }))
  k.at(.03, .086, 0, () => {
    lz(k, [[.0095, .222], [0, .222]], { m: dark, n: 12 }); lz(k, [[.0155, -.024], [.0185, -.022], [.0185, -.002], [.0165, .0], [.0165, .05], [.0155, .094], [.0125, .1], [.0125, .116], [.0105, .118], [.0105, .194], [.013, .196], [.013, .224], [.0095, .224]], { m, n: 14, hi: [1, 11] }); for (let i = 0; i < 4; i++) k.at(0, 0, -.026 - i * .009, () => lz(k, [[.0155, -.009], [.0195 + i * .0006, -.006], [.0195 + i * .0006, -.002], [.0155, 0]], { m: dark, n: 12 })); lz(k, [[0, -.06], [.0155, -.062]], { m: dark, n: 12 })
    k.at(0, -.014, .118, () => box(k, .03, .018, .05, { m, b: .003 })); for (const z of [.1, .138]) k.at(0, 0, z, () => lz(k, [[.0115, -.006], [.017, -.005], [.017, .005], [.0115, .006]], { m, n: 12 })); k.at(-.02, -.006, .118, () => lx(k, [[0, -.015], [.008, -.014], [.008, -.002], [.007, .004], [0, .004]], { m: steel, n: 9 })); k.at(.006, .018, .118, () => ly(k, [[.005, 0], [.008, .004], [.008, .012], [0, .013]], { m: steel, n: 9 }))
  })
  // the front support: a hand grip whose inner tube comes out to the ground
  const d = legs ?? .19, top = -.032; ly(k, [[.018, top - .018], [.018, top + .01]], { m, n: 12 }); ly(k, [[.0125, -.158], [.0155, -.156], [.0155, top - .016]], { m, n: 12 }); ly(k, [[.0125, -.176], [.0175, -.174], [.0175, -.158], [.0125, -.156]], { m, n: 12, hi: [1] })
  ly(k, [[.0115, -d + .008], [.0115, -.17]], { m: steel, n: 10 }); ly(k, [[0, -d], [.019, -d], [.0195, -d + .004], [.0115, -d + .011]], { m, n: 12 })
  // the two rear legs hang from the rear lug: a short post, a fork, flat legs that bend outwards at the end, with ribs across
  if (legs !== null) k.at(0, 0, -.385, () => {
    for (const x of [.0135, -.0135]) side(k, x, [[-.02, -.075], [.02, -.075], [.014, -.14], [-.014, -.14]], .008, { m }); for (const z of [-.012, .012]) k.at(0, -.084, z, () => lx(k, [[0, -.021], [.0055, -.021], [.0055, .021], [0, .021]], { m: steel, n: 7 })); k.at(0, -.135, 0, () => { k.box(.05, .036, .036, { m, b: .006 }); lz(k, [[0, -.027], [.009, -.027], [.009, .027], [0, .027]], { m: steel, n: 8 }) })
    const f = legs - .275; k.mirror(s => { const P = [[.014, -.142, 0], [.075, -.155, -.002], [.13, -.182, -.006], [.172, -.226 - f * .6, -.012], [.19, -.258 - f, -.018], [.222, -.27 - f, -.024]]; for (let i = 0; i < 5; i++) beam(k, P[i], P[i + 1].map((v, j) => v + (v - P[i][j]) * .06), i ? .034 : .03, .013, { m, up: [-.5, 1, 0] }); for (const t of [.25, .6, .95]) { const a = P[2], b = P[3], c = a.map((v, j) => v + (b[j] - v) * t); k.at(c[0] + .005, c[1] + .007, c[2], () => box(k, .006, .005, .034, { m }), [0, 0, -.8]) } })
  })
}
/** The 57 mm shell in its case, .42 m long, its nose along +Y, its base at y = 0: the case is full of small holes through which the gas escapes. m: the shell, brass: the case. */
export const round57 = (k, { m = 'rubber', brass = 'metal', mark = 'glass', rows = 11, n = 15 } = {}) => {
  ly(k, [[0, 0], [.0295, 0], [.0295, .004], [.0275, .006], [.0275, .008]], { m: brass, n: 16 }); ly(k, [[.0285, .008], [.0285, .255], [.0275, .262]], { m: brass, n: 16 }); ly(k, [[.0275, .262], [.0275, .31], [.0285, .311], [.0285, .319], [.0275, .32], [.026, .345], [.02, .38], [.0125, .402]], { m, n: 16 }); ly(k, [[.0125, .402], [.011, .414], [.007, .42], [0, .421]], { m: 'metal', n: 10 }); ly(k, [[.0277, .328], [.0274, .334]], { m: mark, n: 16 })
  k.one(() => { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = (i + (j % 2) / 2) / n * PI * 2; k.at(Math.sin(a) * .0281, .028 + j * .02, Math.cos(a) * .0281, () => brick(k, .0062, .0062, .0016, { m: 'ink', low: false }), [0, a, .78]) } })
}
/** A leafy twig stuck in the band of a helmet, for its option dress: at the angle a around it (0: in front, above 0 to his left). m: its leaves. */
export const twig = (a = -1.7, { m = 'main', stem = 'frame' } = {}) => (k, H) => { const p = H(a, .86), l = Math.hypot(p[0], p[2]), P = [[-.2, -2, 0], [.8, 4, .2], [2.2, 12, -.6], [3, 20, .4], [3.6, 25, 0]]; k.at(p[0] * (1 + .7 / l), p[1], p[2] * (1 + .7 / l), () => { k.tube(P, .28, { m: stem, n: 4, step: 2 }); for (const [i, t, r, w] of [[1, .2, 1.2, 6], [1, .7, 4.4, 6.5], [2, .1, 2.6, 6.5], [2, .5, 5.6, 6], [2, .8, .6, 6], [3, .1, 3.9, 6], [3, .5, 2, 5.5], [3, .8, 5.2, 5], [3, 1, .4, 5]]) { const c = P[i].map((v, j) => v + (P[i + 1][j] - v) * t), d = [Math.sin(r), .55, Math.cos(r)]; put(k, c, d, () => k.plate([[0, 0], [1.2, w * .3], [1.35, w * .6], [0, w], [-1.35, w * .6], [-1.2, w * .3]], .14, { m, b: 0 }), [0, 1, 0]) } }, [0, a - PI / 2, 0]) }
// The 57 mm rifle M18 of an infantry regiment of the 96th Division on Okinawa, June 1945: a long thin tube that swells into a thicker chamber, so light that it stands on two short bent legs and the drawn-out front grip. The gunner lies at the left, square to the barrel because of the jet of gas behind it, in the green work suit, a twig in the band of his helmet; the loader with spectacles kneels beside the breech with the next round, whose case is full of holes.
models['us-gun-m18-recoilless-57mm'] = {
  family: 'us-gun-m18-recoilless', real: true, paint: { ...YANK, main: '#77795a', panel: '#8b7f5c', trim: '#a39a72', frame: '#5b3f2b', metal: '#8b8674', rubber: '#4d5237' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M18, hbt = { coat: hbtJacket({ shirt: 'panel' }), legsOf: hbtTrousers({}) }
    const g = rig.add('main', tur, k => real(k, () => k.at(0, W.y, 0, () => recoilless57(spare(k)))))
    rig.add('turret', tur, k => real(k, () => posed(k, yank({
      who: 'c', ...hbt, gun: null, clips: null, aid: null, ease: 1.6, braces: true, head(q) { fieldFace(q, { who: 'c', stubble: .9 }); helmetM1(q, { dress: twig() }) }, at: [.535, .125, -.49], turn: -1.05, tip: 1.43, lean: .965, twist: .25, look: .8, nod: .02, tilt: .12,
      legs: [{ at: [1.62, .058, -.52], knee: [1, -.3, 1], toe: [.9, -.06, .42], up: [.2, -.05, .9] }, { at: [1.33, .058, -1.12], knee: [0, -.3, -1], toe: [.3, -.06, -.9], up: [.9, -.05, .2] }],
      arms: [{ at: W.foot, bar: [0, 1, 0], elbow: [.9, -.6, .5], r: 1.7 }, { at: W.grip, bar: [0, 1, .18], elbow: [-.3, -.9, -.3], r: 1.7, trigger: [.1, 1] }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, yank({
        who: 'a', ...hbt, gun: null, clips: null, at: [-.62, .31, -.95], turn: .75, tip: .45, lean: .95, twist: .1, look: .1, nod: .25, head(q) { fieldFace(q, { who: 'a', stubble: .6 }); spectacles(q); helmetM1(q, {}) }, back: (q, S) => haversack(q, S, { shovel: false, blade: false }), braces: true,
        legs: [{ down: [.35, 1], shin: [-.5, -1], dug: true }, { down: [-.45, 1], shin: [-.4, -1], dug: true }],
        arms: [{ at: [-.25, .34, -.3], bar: [.1, .25, 1], elbow: [.6, -.9, .2], r: 2.6 }, { at: [-.28, .275, -.52], bar: [.1, .25, 1], elbow: [-1, -.5, -.2], r: 2.7 }],
      }))
      put(k, [-.288, .256, -.6], [.1, .25, 1], () => round57(spare(k))); for (const [x, z, a] of [[-.62, -.2, .3], [-.71, -.24, .24]]) k.at(x, .046, z, () => fibreTube(k, { r: .043, l: .45, tape: 'glass' }), [PI / 2, 0, a])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}

// ================================================================ letters and the heavy Browning
const FONT = { A: '00-03-14-23-20 02-22', B: '00-04-14-23-12-02 12-21-10-00', C: '24-04-00-20', D: '00-04-14-23-21-10-00', E: '24-04-00-20 02-12', F: '00-04-24 02-12', G: '24-04-00-20-22-12', H: '00-04 20-24 02-22', I: '10-14', K: '00-04 02-12-24 12-20', L: '04-00-20', M: '00-04-12-24-20', N: '00-04-20-24', O: '01-03-14-23-21-10-01', P: '00-04-24-22-02', R: '00-04-24-22-02 12-20', S: '24-04-02-22-20-00', T: '04-24 14-10', U: '04-00-20-24', V: '04-10-24', W: '04-00-12-20-24', X: '00-24 04-20', Y: '04-12-24 12-10', 0: '01-03-14-23-21-10-01', 1: '14-10', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-22-20-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-04-24-20-00 02-22', 9: '22-02-04-24-20-00', '.': '10-11', '-': '02-22' }
/** Flat painted letters on a plate (see put: Y looks out of it, +Z goes up it), h high, in metres: two triangles for each stroke, so that long texts stay cheap. m: the paint. on: the id of the plate. w: how thick the strokes are, as a part of h. */
export const letters = (k, text, h, { m = 'accent', on, w = .15 } = {}) => painted(k, on, () => k.one(() => {
  k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); const u = h / 4, step = 2.75 * u, n = text.length, e = h * w / 2
  ;[...text].forEach((c, i) => { const X = (n / 2 - i - .5) * step; for (const L of (FONT[c] ?? '').split(' ').filter(Boolean)) { const P = L.split('-').map(q => [X + (1 - q[0]) * u * .8, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), x = d[0] / l * e, z = d[1] / l * e, A = [a[0] - x, a[1] - z], B = [b[0] + x, b[1] + z]; k.quad([A[0] - z, .0025, A[1] + x], [B[0] - z, .0025, B[1] + x], [B[0] + z, .0025, B[1] - x], [A[0] + z, .0025, A[1] - x], [0, 1, 0]) } } })
}))
/** The heavy Browning M2 with the heavy barrel as it sits in a multiple mount: no grips, the long tube of the buffer behind. Its bore along Z at y = 0, its muzzle at z = 1.26, its back end at -.394. feed: the side from which the belt comes, 1 left, -1 right. */
export function heavyM2(k, { m = 'frame', steel = 'metal', feed = 1 } = {}) {
  lz(k, [[.0125, 1.26], [.0125, 1.2]], { m: 'ink', n: 8 }); lz(k, [[.0335, .53], [.0335, .552], [.027, .556], [.027, .6], [.0225, .606], [.0195, 1.17], [.0235, 1.176], [.0235, 1.253], [.0215, 1.26], [.0125, 1.26]], { m, n: 12, hi: [1, 7] })
  lz(k, [[.04, .285], [.04, .3], [.0365, .304], [.0365, .5], [.042, .504], [.042, .532], [.03, .536]], { m, n: 14, hi: [4] }); k.one(() => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.at(0, 0, .33 + i * .046, () => k.at(0, .0368, 0, () => k.lathe([[.0135, 0], [0, .0008]], { m: 'ink', n: 7 })), [0, 0, (j + (i % 2) * .5) * PI / 2]) })
  // the receiver: side plates with rows of rivets, the cover, the bolt handle at the right, the buffer
  k.at(0, -.022, -.01, () => box(k, .058, .125, .6, { m, b: .003 })); k.at(0, .05, .03, () => box(k, .066, .026, .3, { m, b: .006 })); k.at(0, .046, -.22, () => box(k, .05, .012, .18, { m, b: .002 })); k.at(0, .068, -.1, () => box(k, .02, .016, .04, { m, b: .002 })); for (const s of [1, -1]) { k.at(s * .031, -.04, -.1, () => brick(k, .006, .03, .36, { m })); rivets(k, [s * .0295, .03, -.27], [s * .0295, .03, .24], 5, [s, 0, 0], .0045, steel); rivets(k, [s * .0295, -.072, -.27], [s * .0295, -.072, .24], 5, [s, 0, 0], .0045, steel) }
  k.at(-.034, .008, -.04, () => lx(k, [[0, -.05], [.009, -.05], [.011, -.046], [.011, -.014], [.007, -.01], [.007, .004]], { m: steel, n: 8 })); k.at(feed * .045, .03, .07, () => box(k, .034, .03, .075, { m, b: .003 })); k.at(-feed * .042, .012, .07, () => box(k, .028, .012, .07, { m, b: .002 }))
  k.at(0, -.02, -.318, () => box(k, .06, .13, .018, { m, b: .003 })); k.at(0, -.012, 0, () => lz(k, [[0, -.394], [.02, -.394], [.0225, -.39], [.0225, -.345], [.026, -.342], [.026, -.326]], { m, n: 12, hi: [1] })); k.at(0, .062, .24, () => box(k, .03, .012, .04, { m, b: .002 }))
}
/** A chest of 200 rounds for the .50 in a multiple mount: round over its reel, the face with the latch and the letters towards +Z, the middle of the reel at 0. s: the side on which the gun sits, 1 left (+X), -1 right. */
export function chest50(k, { m = 'main', mark = 'glow', s = -1, text = true } = {}) {
  const r = .16, low = -.38, d = .2, n = 10, out = e => [[-r + e + .02, low + e], [r - e - .02, low + e], [r - e, low + e + .02], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI; return [Math.cos(a) * (r - e), Math.sin(a) * (r - e)] }), [-r + e, low + e + .02]], id = []
  k.at(0, 0, -d, () => { k.plate(out(0).map(([x, y]) => [x, -y]), d, { m, b: .008, low: true }); id.push(k.piece) }, [PI / 2, 0, 0])
  // the two lids and their seam, the rolled edges, the disc of the reel with its square hole
  for (const y of [-.118, -.134]) k.at(0, y, -d / 2, () => box(k, r * 2 + .01, .007, d + .01, { m, b: .002 })); for (const z of [-.012]) k.tube([[r + .001, -.11, z], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI; return [Math.cos(a) * (r + .001), Math.sin(a) * (r + .001), z] }), [-r - .001, -.11, z]], .003, { m, n: 3, step: 2 })
  k.at(0, 0, 0, () => { lz(k, [[.072, 0], [.072, .004], [.066, .007], [.02, .007], [.018, .016], [.009, .016], [.009, .006], [0, .006]], { m, n: 18, hi: [1] }); k.at(0, r - .016, 0, () => lz(k, [[.007, 0], [.007, .008], [0, .009]], { m: 'metal', n: 6 })) })
  // the handle that lies on the face, the latches, the hinge at the side of the gun
  k.tube([[-.05, -.142, .004], [-.05, -.15, .016], [-.05, -.2, .018], [-.04, -.21, .018], [.04, -.21, .018], [.05, -.2, .018], [.05, -.15, .016], [.05, -.142, .004]], .0055, { m, n: 5, step: 1 }); for (const x of [-.05, .05]) k.at(x, -.143, .006, () => box(k, .022, .014, .012, { m, b: .002 }))
  k.at(s * .128, -.12, .008, () => { box(k, .016, .09, .014, { m, b: .002 }); k.at(0, -.03, .004, () => box(k, .024, .018, .012, { m: 'metal', b: .002 })) }); k.at(s * (r + .006), -.26, -.02, () => { box(k, .02, .17, .03, { m, b: .003 }); for (const y of [-.05, .05]) k.at(0, y, .018, () => ly(k, [[0, -.014], [.006, -.014], [.006, .014], [0, .014]], { m: 'metal', n: 6 })) })
  if (text) chestWords(k, id[0], mark); return id[0]
}
/** The three yellow lines on the face of a chest (call it outside mirror(), or they can not be read on the right side). */
const chestWords = (k, on, m = 'glow') => { for (const [t, y] of [['AMM. CHEST', -.25], ['CAL. .50 M2', -.277], ['200 ROUNDS', -.304]]) put(k, [0, y, .0005], [0, 0, 1], () => letters(k, t, .0165, { m, w: .17, on })) }

// ================================================================ the quadruple mount M45 and its trailer M17
/** The mount M45: how high its trunnions lie above the ring and how far behind the middle it turns around. */
export const M45 = { y: .642, z: -.083, muzzles: [[.494, .133, 1.26], [.61, -.135, .97]] }
/** What turns of the mount M45 but does not tilt, y = 0 on top of its ring: the ring with its 28 rollers, four posts with lifting eyes, the bent armour before the gunner with its two flaps, his sling seat and hand grips, and behind them batteries, engine and fuel tank. */
export function mount45(k) {
  const post = .372
  ly(k, [[.5, -.055], [.532, -.054], [.532, -.012], [.545, -.01], [.545, 0], [.41, 0]], { n: 40, hi: [3] }); ly(k, [[.5, -.078], [.556, -.078], [.556, -.064], [.5, -.06]], { n: 40, hi: [1] }); ly(k, [[.42, -.018], [0, -.018]], { m: 'frame', n: 24 })
  k.one(() => { for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; put(k, [Math.sin(a) * .532, -.033, Math.cos(a) * .532], [Math.sin(a), 0, Math.cos(a)], () => { k.lathe([[.0165, 0], [0, .004]], { n: 8 }); k.lathe([[.0085, .003], [.0085, .012], [0, .013]], { m: 'metal', n: 5 }) }) } }); k.one(() => { for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 2 * PI; k.at(Math.sin(a) * .475, 0, Math.cos(a) * .475, () => k.lathe([[.009, 0], [.009, .01], [0, .011]], { m: 'metal', n: 6 })) } })
  k.mirror(s => {
    // the sill, and the posts with their caps and eyes
    k.at(post, .012, -.08, () => box(k, .1, .024, .9, { b: .004 }))
    for (const [z, l, w] of [[.315, .1, 1], [-.462, .08, -1]]) {
      k.at(post, .305, z, () => box(k, .066, .61, l, { b: .006 })); k.at(post, .628, z - w * .012, () => { box(k, .1, .034, .15, { b: .005 }); k.at(0, -.03, 0, () => box(k, .086, .024, .126, { b: .004 })); for (const [x, q] of [[.035, .055], [-.035, .055], [.035, -.055], [-.035, -.055]]) k.at(x, .017, q, () => ly(k, [[.011, 0], [.011, .01], [0, .011]], { m: 'metal', n: 6 })) })
      k.at(post, .64, z + w * .02, () => { side(k, 0, [[-.045, 0], [.045, 0], [.04, .05], [.025, .085], [0, .096], [-.025, .085], [-.04, .05]], .018); k.at(0, .052, 0, () => lx(k, [[0, -.0105], [.02, -.0105], [.02, .0105], [0, .0105]], { m: 'ink', n: 12 })) })
    }
    // the truss below the drum: corner plates and slanting bars
    for (const P of [[[.27, .2], [.27, .02], [.06, .02], [.06, .04]], [[.27, .55], [.27, .3], [.2, .27], [.145, .3], [.19, .37], [.225, .45]], [[-.425, .2], [-.425, .02], [-.22, .02], [-.22, .04]], [[-.425, .5], [-.425, .29], [-.33, .27], [-.37, .37]]]) side(k, post + .028, P, .012)
    beam(k, [post + .02, .315, .25], [post + .02, .02, -.045], .02, .05); beam(k, [post + .02, .3, -.41], [post + .02, .02, -.13], .02, .05)
    // the stand of the pinion that lifts the guns
    k.at(post + .055, 0, -.07, () => { ly(k, [[.045, 0], [.045, .014], [.028, .022], [.018, .1], [.026, .13], [.026, .165], [0, .165]], { n: 10 }); k.at(.0, .145, 0, () => lx(k, [[0, -.03], [.024, -.03], [.024, .03], [0, .03]], { m: 'metal', n: 10 })) }); k.at(post - .02, .15, -.07, () => lx(k, [[0, -.17], [.05, -.17], [.05, 0], [0, 0]], { n: 12 }))
  })
  apron45(k)
  // the sling seat on its tubes, the head rest before the cross bar, the post with the two pistol grips, the foot rail
  bent(k, [[.1, .135], [.0, .1], [-.13, .105], [-.24, .16], [-.33, .28], [-.41, .47]], -.17, .17, .014, { m: 'panel', soft: true }); for (const x of [.2, -.2]) { pipe(k, [[x, .0, .1], [x, .14, .11], [x, .15, .06], [x, .12, -.1], [x, .2, -.3], [x, .5, -.43]], .013, 'main', 6) }
  k.at(0, .5, -.415, () => lx(k, [[0, -.24], [.034, -.236], [.036, -.07], [.039, 0], [.036, .07], [.034, .236], [0, .24]], { m: 'panel', n: 12 })); k.at(0, .535, -.47, () => { box(k, .68, .05, .035, { b: .005 }); k.at(0, .022, .012, () => box(k, .68, .008, .05, { b: .002 })) }); k.at(.19, .46, -.475, () => { box(k, .16, .1, .09, { b: .012 }); k.at(0, 0, -.045, () => lz(k, [[0, -.006], [.032, -.005], [.032, 0]], { n: 14 })) })
  k.at(0, 0, .17, () => { ly(k, [[.05, 0], [.05, .012], [.03, .02], [.026, .28], [.05, .285], [.05, .3], [0, .3]], { n: 12 }); k.at(0, .36, 0, () => box(k, .1, .12, .1, { b: .01 })); k.at(0, .44, -.02, () => { lx(k, [[0, -.08], [.013, -.08], [.013, .08], [0, .08]], { m: 'metal', n: 8 }); for (const x of [.085, -.085]) k.at(x, -.02, -.02, () => box(k, .03, .11, .036, { m: 'ink', b: .008 }), [-.5, 0, -x * 3]) }) })
  pipe(k, [[.17, .03, .42], [.17, -.01, .56], [.17, -.03, .76], [.12, -.03, .8], [-.12, -.03, .8], [-.17, -.03, .76], [-.17, -.01, .56], [-.17, .03, .42]], .014, 'main', 6)
  // behind: the tray, two batteries at the left, the engine with its blower and the round tank at the right, the rail to lift the whole
  k.at(0, -.006, -.63, () => box(k, .74, .02, .34, { b: .004 })); k.at(.185, .1, -.6, () => { for (const x of [.075, -.075]) k.at(x, 0, 0, () => { box(k, .14, .19, .25, { m: 'ink', b: .008 }); k.one(() => { for (const z of [-.08, 0, .08]) k.at(0, .096, z, () => k.lathe([[.012, 0], [.012, .008], [0, .009]], { m: 'panel', n: 7 })) }) }); k.at(0, .105, 0, () => { box(k, .32, .014, .022, {}); k.at(0, -.1, -.135, () => box(k, .022, .21, .012, {})) }) })
  k.at(-.17, 0, -.64, () => {
    k.at(0, .1, .06, () => box(k, .2, .18, .2, { m: 'main', b: .02 })); k.at(.0, .235, .05, () => { box(k, .12, .1, .12, { b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, -.04 + i * .024, 0, () => brick(k, .15, .006, .15, {})) }) }); k.at(-.02, .14, 0, () => { lz(k, [[.05, -.135], [.085, -.13], [.1, -.11], [.1, -.03], [.06, -.02]], { n: 20, hi: [1] }); lz(k, [[.0, -.125], [.05, -.13]], { m: 'ink', n: 16 }); lz(k, [[0, -.148], [.03, -.146], [.036, -.13]], { m: 'trim', n: 12 }) })
    k.at(-.02, .35, -.03, () => { lx(k, [[0, -.14], [.07, -.138], [.078, -.13], [.078, -.056], [.081, -.052], [.081, -.044], [.078, -.04], [.078, .04], [.081, .044], [.081, .052], [.078, .056], [.078, .13], [.07, .138], [0, .14]], { n: 20, hi: [2, 10] }); k.at(-.04, .077, 0, () => ly(k, [[.022, 0], [.024, .006], [.024, .018], [0, .02]], { n: 10 })); for (const x of [.09, -.09]) k.at(x, -.1, .02, () => box(k, .02, .08, .05, {})) }); k.at(.13, .16, -.07, () => ly(k, [[.02, -.05], [.034, -.01], [.045, 0], [.045, .03], [.04, .038], [0, .044]], { n: 12 }))
    pipe(k, [[.13, .2, .02], [.18, .28, .0], [.16, .42, .06], [.3, .44, .14]], .008, 'ink', 5)
  }); pipe(k, [[.3, .0, -.72], [.3, -.01, -.9], [.26, -.01, -.94], [-.26, -.01, -.94], [-.3, -.01, -.9], [-.3, .0, -.72]], .0125, 'main', 6)
}
/** The armour of the M45: a tube cut aslant that leans back, a low wall under it, a flat top, and two flaps on hinges that stand up before the gunner. up: the flaps stand, otherwise they lie forward on the top. */
export function apron45(k, { up = true } = {}) {
  const r = .358, zs = .612, ry = .41, top = .647, back = .345, lean = .597, n = 16, A = Array.from({ length: n + 1 }, (_, i) => (i / n - .5) * PI), zc = a => zs + .333 * Math.cos(a) - ry * Math.cos(a), yl = a => .111 - (zc(a) - (.945 - ry)) / lean
  const gen = (a, t, e) => { const y0 = yl(a), q = r - e, z0 = zc(a) + (ry - e) * Math.cos(a), dz = -(top - y0) * lean, z1 = z0 + dz, c = z1 < back ? (back - z0) / dz : 1, f = t * c; return [-q * Math.sin(a), y0 + (top - y0) * f, z0 + dz * f] }, on = t => (t - .5) * PI
  // the flat sides behind it run on from the tube down to the low edge
  const skirted = (p, q, e) => { const t = (p - .05) / .9; if (t >= 0 && t <= 1) return gen(on(t), q, e); const g = gen(on(t < 0 ? 0 : 1), q, e), c = Math.min(1, (t < 0 ? -t : t - 1) * 18); return [g[0], lerp(g[1], -.07, c), lerp(g[2], lerp(zs, back, q), c)] }
  for (const [e, turn, m] of [[0, false, 'main'], [.014, true, 'panel']]) { surf(k, (p, q) => skirted(p, q, e), { m, ps: [0, ...Array.from({ length: n + 1 }, (_, i) => .05 + .9 * i / n), 1], qs: 1, turn }); surf(k, (p, q) => { const a = on(p), y1 = yl(a) + .004, R = r - e; return [-R * Math.sin(a), lerp(-.07 + .03 * Math.cos(a), y1, q), zs + (.333 - e) * Math.cos(a)] }, { m, ps: n, qs: 1, turn }) }
  // the weld between both, the flat sides behind, the strip that holds it to the post
  k.tube(A.map(a => { const g = gen(a, 0, -.002); return [g[0], g[1] + .003, g[2]] }), .005, { m: 'main', n: 5, step: 1 })
  k.mirror(() => side(k, r + .006, [[back - .01, -.02], [back + .04, .0], [back + .04, .36], [back + .012, .42], [back - .01, .42]], .014))
  const P = A.map(a => gen(a, 1, 0)).filter(q => Math.abs(q[1] - top) < .004); k.at(0, top - .012, 0, () => k.plate([...P.map(([x, , z]) => [x, -z]).map(([x, z]) => [x, -z]), [-.3, .2], [-.13, .2], [-.13, .3], [.13, .3], [.13, .2], [.3, .2]].map(([x, z]) => [x, z]), .014, { b: .002, low: true }))
  for (const s of [1, -1]) k.at(s * .175, top + .004, .34, () => { k.at(0, .15, 0, () => box(k, .215, .3, .01, { b: .002 })); for (const x of [-.07, .07]) { k.at(x, .02, .008, () => box(k, .04, .034, .008, {})); k.at(x, .002, .004, () => lx(k, [[0, -.024], [.007, -.024], [.007, .024], [0, .024]], { m: 'metal', n: 7 })) } }, [up ? -.16 : 1.5, 0, 0])
}
/** What tilts on the M45, around its trunnions: two closed drums with their toothed arcs, the arms with four heavy machine guns, each with its chest, and the bar with the sight. Returns the muzzles. */
export function guns45(k) {
  const mouth = [], ids = []
  k.mirror(s => {
    lx(k, [[0, .296], [.3, .296], [.33, .3], [.345, .304], [.345, .318], [.336, .32], [.336, .4], [.348, .402], [.348, .424], [.33, .43], [.29, .43], [.285, .418], [.12, .418], [.115, .44], [.06, .446], [0, .446]], { n: 30, hi: [4, 8] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * 2 * PI; k.at(.297, Math.cos(a) * .318, Math.sin(a) * .318, () => lx(k, [[0, -.006], [.0085, 0]], { m: 'metal', n: 5 })); k.at(.43, Math.cos(a) * .31, Math.sin(a) * .31, () => lx(k, [[.0095, 0], [0, .007]], { m: 'metal', n: 5 })) } }); for (const a of [.3, 1.35, 2.4, 3.45, 4.5, 5.55]) beam(k, [.424, Math.cos(a) * .12, Math.sin(a) * .12], [.424, Math.cos(a) * .285, Math.sin(a) * .285], .014, .012)
    k.at(.29, .1, .1, () => { box(k, .014, .11, .09, { b: .003 }); k.at(-.02, .02, 0, () => box(k, .03, .03, .05, { m: 'metal', b: .003 })) })
    // the toothed arc below it, with two holes, and its teeth
    const arc = (R, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [Math.sin(a) * R, -Math.cos(a) * R] }); side(k, .456, [...arc(.47, .5, -.78, 14), [-.25, -.2], [-.1, -.1], [.1, -.1], [.2, -.24]], .016); k.one(() => { for (let i = 0; i < 30; i++) { const a = lerp(.49, -.77, i / 29); k.at(.456, -Math.cos(a) * .474, Math.sin(a) * .474, () => brick(k, .018, .012, .011, { low: false }), [a, 0, 0]) } }); for (const a of [.12, -.18]) k.at(.4645, -.385 * Math.cos(a), .385 * Math.sin(a), () => lx(k, [[.036, 0], [0, .0008]], { m: 'ink', n: 14 })); beam(k, [.47, -.12, .06], [.47, -.38, .2], .016, .03); beam(k, [.47, -.12, -.08], [.47, -.33, -.3], .016, .03)
    M45.muzzles.forEach(([x, y, z], i) => {
      const q = z - 1.26; k.at(x, y, q, () => heavyM2(k, { feed: 1 })); mouth.push([s * x, y, z])
      // the arm from the drum, the swivel under the front of the gun, the cradle behind it
      k.at(x, y, q + .275, () => { ly(k, [[0, -.182], [.055, -.182], [.055, -.174], [.036, -.17], [.036, -.096], [.046, -.09], [.046, -.084], [0, -.084]], { n: 14, hi: [1] }); k.at(0, -.078, 0, () => box(k, .074, .02, .1, { m: 'frame', b: .003 })); for (const e of [.036, -.036]) k.at(e, -.06, 0, () => box(k, .008, .05, .05, { m: 'frame', b: .002 })) })
      const a = [.43, y - .13, q + .2], b = [x - .03, y - .13, q + .262]; beam(k, a, b, .07, .075); if (i) { beam(k, [.42, y - .13, -.02], [x - .02, y - .13, q + .25], .06, .07); beam(k, [.44, y - .1, -.12], [x - .04, y - .12, q + .1], .03, .05) } else { beam(k, [.43, y - .2, .1], [x - .03, y - .15, q + .27], .012, .06); beam(k, [.43, y - .1, .04], [x - .03, y - .1, q + .08], .03, .05) }
      k.at(x, y - .1, q + .02, () => box(k, .08, .022, .34, { b: .004 })); k.at(x - .02, y - .086, q - .2, () => box(k, .05, .03, .05, { b: .004 })); k.at(x - .03, y + .05, q - .22, () => box(k, .034, .06, .06, { b: .008 }))
      // the bracket of the chest, with the chute of the belt
      const [cx, cy, cz] = i ? [.916, .055, -.049] : [.794, .33, .235]; k.at(cx, cy, cz, () => ids.push([s * cx, cy, cz, chest50(k, { s: -1, text: false })])); k.at(cx - .172, cy - .25, cz - .09, () => box(k, .016, .2, .2, { b: .003 })); beam(k, [x + .035, y - .11, cz - .09], [cx - .165, y - .11, cz - .09], .15, .03); k.at((x + cx - .13) / 2, y + .038, q + .07, () => { box(k, cx - x - .17, .026, .084, { b: .003 }); k.at(0, .018, 0, () => brick(k, cx - x - .18, .006, .05, { m: 'metal' })) })
    })
    // the plate that carries the sight bar
    side(k, .436, [[.249 + .03, .33], [.249 + .034, .35], [.249 + .018, .374], [.249 - .01, .372], [-.03, .31], [-.05, .22], [.03, .19], [.1, .2]], .014); for (const [z, y] of [[.0, .215], [-.03, .25], [-.01, .29], [.05, .225], [.06, .3], [.12, .28]]) k.at(.443, y, z, () => lx(k, [[.009, 0], [.009, .006], [0, .007]], { m: 'metal', n: 6 })); k.at(.4, .344, .249, () => lx(k, [[.02, -.03], [.03, -.026], [.032, .01], [.036, .014], [.036, .034]], { n: 14, hi: [3] }))
  })
  for (const [x, y, z, id] of ids) k.at(x, y, z, () => chestWords(k, id))
  k.at(0, .344, .249, () => {
    lx(k, [[.021, -.4], [.021, .4]], { n: 14 }); for (const x of [.055, -.055]) { lx(k, [[.02, x - .014], [.03, x - .012], [.03, x + .012], [.02, x + .014]], { n: 12 }); k.at(x, .032, 0, () => ly(k, [[.009, 0], [.009, .014], [0, .015]], { m: 'metal', n: 6 })); beam(k, [x, -.02, 0], [x * .7, -.085, -.02], .02, .024) }
    k.at(0, -.11, -.03, () => { box(k, .1, .07, .07, { m: 'frame', b: .01 }); k.at(0, -.06, 0, () => ly(k, [[.0, -.03], [.03, -.03], [.034, -.02], [.034, .03], [0, .03]], { m: 'frame', n: 14, hi: [1] })); k.at(0, -.03, .036, () => lz(k, [[.018, 0], [.018, .02], [0, .022]], { m: 'metal', n: 10 })); k.at(.065, .0, 0, () => lx(k, [[.012, -.02], [.012, .02], [.0, .022]], { m: 'metal', n: 8 })); k.at(0, -.13, -.01, () => { lz(k, [[.034, -.006], [.042, -.005], [.042, .005], [.034, .006]], { m: 'frame', n: 18 }); lz(k, [[0, -.001], [.035, -.001]], { m: 'glass', n: 18 }); lz(k, [[.035, .001], [0, .001]], { m: 'glass', n: 18 }) }, [-.5, 0, 0]) }); pipe(k, [[.07, -.11, -.03], [.14, -.1, -.04], [.15, -.03, -.03], [.11, -.01, -.02]], .005, 'ink', 4)
  })
  return mouth
}
/** The disc wheel of the trailer M17 with its tyre 7.50-20: six gaps at the rim, six nuts, the hub sunk in a ring. */
export function wheelM17(k, r, w) {
  tire(k, r, w, { tread: 'bar', rim: .62, n: 16 }); const h = .1
  k.at(0, 0, 0, () => {
    lx(k, [[0, -h * .5], [.14, -h * .5], [.27, -h * .74]], { m: 'frame', n: 16 })
    lx(k, [[.28, h * .62], [.293, h * .9], [.283, h * .96], [.268, h * .86], [.262, h * .5], [.235, h * .42], [.19, h * .5], [.155, h * .78], [.14, h * .9], [.1, h * .94], [.088, h * .98], [.08, h * 1.1], [.072, h * 1.1], [.064, h * .7], [.05, h * .68], [.046, h * .92], [.03, h * 1.02], [.028, h * 1.16], [0, h * 1.18]], { n: 22, hi: [1, 2, 11] })
    k.one(() => { for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 2 * PI; k.at(0, 0, 0, () => k.at(h * .49, .214, 0, () => lx(k, [[1, 0], [0, .0008]], { n: 12, m: 'ink' }), [0, 0, -.16], [1, .034, .046]), [a, 0, 0]); const b = i / 6 * 2 * PI; k.at(h * .92, Math.cos(b) * .116, Math.sin(b) * .116, () => lx(k, [[.016, 0], [.0155, .016], [.007, .019], [0, .02]], { n: 6, m: 'main' })) } })
  }, [0, 0, 0], r / .455)
}
/** The trailer M17, y = 0 on the ground below its four jacks, z = 0 between its axles: the flat box over two pairs of wheels, the shelf in front of it, the box with the towing eye, the jacks with their handles, the drum on which the mount turns. no: the registration number. */
export function trailerM17(k, { no = 'USA 0137886', top = 1.09, drum = [.007, .994] } = {}) {
  const W = 1.219, IN = .955, F = 1.353, B = -1.533, floor = .7, ARCH = [[1.018, .357], [1.013, .6], [.996, .74], [.961, .855], [.905, .946], [.815, 1.04], [-.82, 1.04], [-.94, .932], [-1.01, .81], [-1.036, .64], [-1.04, .416]], lamp = (at, n, r = .038) => put(k, at, n, () => { k.lathe([[r, 0], [r, .008], [r * .86, .014], [r * .8, .01]], { n: 14, hi: [1] }); k.lathe([[r * .82, .01], [r * .5, .014], [0, .016]], { m: 'trim', n: 14 }) })
  const skirt = {}; k.mirror(s => {
    const out = [1, 0, 0], sk = panel(k, [[B, .416], [B, top], [F, top], [F, .357], ...ARCH].map(([z, y]) => [W, y, z]), { out, th: .012, inner: 'frame' }); skirt[s] = sk.id
    panel(k, [[B, .5], [B, top], [F - .03, top], [F - .03, .5]].map(([z, y]) => [IN, y, z]), { out: [-1, 0, 0], th: .012, inner: 'frame' }); k.at((W + IN) / 2, top - .006, (F + B) / 2, () => box(k, W - IN + .012, .014, F - B + .01, { b: .004 })); k.at(W - .006, top - .03, (F + B) / 2, () => box(k, .016, .05, F - B, { b: .003 })); beam(k, [W - .03, 1.03, 0], [IN + .01, .76, 0], .05, .03)
    // edge of the arch, doors of the two lockers with their hinges, markers and reflectors
    k.tube(ARCH.map(([z, y]) => [W - .003, y, z]), .006, { m: 'main', n: 4, step: 1 })
    for (const [z0, z1, y0, y1] of [[1.07, 1.29, .545, .865], [-1.485, -1.085, .565, .872]]) { const z = (z0 + z1) / 2; k.at(W + .003, (y0 + y1) / 2, z, () => box(k, .008, y1 - y0, z1 - z0, { b: .003 })); k.at(W + .009, y1 - .004, z, () => { box(k, .006, .03, z1 - z0 + .004, { b: .001 }); lz(k, [[0, (z0 - z1) / 2], [.006, (z0 - z1) / 2], [.006, (z1 - z0) / 2], [0, (z1 - z0) / 2]], { n: 6 }) }); rivets(k, [W + .012, y1 + .005, z0 + .02], [W + .012, y1 + .005, z1 - .02], 5, out, .005, 'metal'); k.at(W + .01, y0 - .012, z, () => { box(k, .014, .05, .03, { m: 'metal', b: .002 }) }) }
    lamp([W + .007, .76, 1.19], out); lamp([W + .007, .77, -1.43], out); for (const [y, m] of [[1.005, 'trim'], [.942, 'glass']]) k.at(W, y, 1.222, () => { side(k, .006, [[-.048, 0], [-.036, .022], [.036, .022], [.048, 0], [.036, -.022], [-.036, -.022]], .012); k.at(.014, .0, 0, () => box(k, .016, .024, .05, { m, b: .006 })) })
    put(k, [W + .0075, .69, -1.25], out, () => { flatMark(k, 'us', .052); k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m: 'accent', top: false, low: false }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const q = (r, t) => { const b = i / 5 * 2 * PI + .12 + (PI * .4 - .24) * t; return [Math.sin(b) * r, .004, Math.cos(b) * r] }; k.quad(q(.072, j / 3), q(.072, (j + 1) / 3), q(.058, (j + 1) / 3), q(.058, j / 3), [0, 1, 0]) } }) })
    // the end post with its three lamps, the chain of the tailgate
    k.at((W + IN) / 2, (top + .416) / 2, B + .006, () => box(k, W - IN, top - .416, .014, { b: .003 })); for (const y of [1.015, .895, .765]) lamp([1.1, y, B - .002], [0, 0, -1], .042); k.at((W + IN) / 2, .417, B + .25, () => box(k, W - IN, .012, .5, { b: .002 })); k.at((W + IN) / 2, .36, F - .17, () => box(k, W - IN, .012, .34, { b: .002 })); k.tube([[.945, 1.05, B - .02], [.93, .9, B - .045], [.9, .8, B - .03]], .008, { m: 'metal', n: 5, step: 2 })
    // the walls of the lockers towards the wheels
    panel(k, [[W, .357, 1.016], [W, 1.04, .815], [IN, 1.04, .815], [IN, .357, 1.016]], { out: [0, -.3, -1], th: .01, m: 'frame' }); panel(k, [[W, .416, -1.038], [W, 1.04, -.82], [IN, 1.04, -.82], [IN, .416, -1.038]], { out: [0, -.3, 1], th: .01, m: 'frame' }); k.at((W + IN) / 2, 1.036, 0, () => box(k, W - IN - .02, .01, 1.63, { m: 'frame', b: 0 }))
    for (const [z, a] of [[1.135, .35], [-1.153, 2.6]]) jackM17(k, [.996, z], top, a * 1)
  })
  for (const s of [1, -1]) put(k, [s * W, .967, -1.25], [s, 0, 0], () => letters(k, no, .068, { on: skirt[s] }))
  // the front wall, its low edge bent up in the middle; what hangs on it
  const wall = panel(k, [[W, .357, F], [W, top, F], [-W, top, F], [-W, .357, F], [-.62, .33, F], [.62, .33, F]], { out: [0, 0, 1], th: .014 }); k.at(0, top - .006, F - .03, () => box(k, IN * 2, .014, .07, { b: .003 })); beam(k, [-.62, .336, F + .025], [.62, .336, F + .025], .05, .012); for (const s of [1, -1]) { beam(k, [s * .62, .336, F + .025], [s * 1.21, .363, F + .025], .05, .012); lamp([s * 1.12, .829, F], [0, 0, 1]); beam(k, [s * 1.2, .515, F + .03], [s * .6, .515, F + .03], .05, .01) }
  k.at(.59, .915, F + .004, () => { box(k, .15, .29, .01, { b: .002 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, -.115 + i * .058, .005, () => lz(k, [[.011, 0], [0, .0008]], { m: 'ink', n: 9 })) }) }); k.at(-.01, .985, F + .003, () => { box(k, .17, .12, .006, { m: 'ink', b: .001 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .04 - i * .02, .004, () => brick(k, .14, .007, .001, { m: 'metal' })) }) })
  // floor, tailgate with its three ribs, cross members
  k.at(0, floor - .01, (F + B) / 2, () => box(k, IN * 2, .02, F - B - .02, { m: 'panel', b: .003 })); k.at(0, (floor + top) / 2, B - .004, () => box(k, IN * 2 - .02, top - floor, .014, { b: .003 })); for (const y of [floor + .02, top - .016]) k.at(0, y, B - .02, () => box(k, IN * 2 - .02, .032, .03, { b: .003 })); for (const x of [-.84, -.3, .3, .84]) k.at(x, (floor + top) / 2, B - .02, () => box(k, .045, top - floor - .06, .03, { b: .003 })); k.at(0, .58, B + .03, () => box(k, IN * 2, .2, .06, { b: .006 })); lx(k, [[0, 0], [0, 0]], { n: 3 }); k.at(0, floor + .0, B - .026, () => lx(k, [[0, -.9], [.011, -.9], [.011, .9], [0, .9]], { m: 'metal', n: 7 }))
  // the drum of the mount with its flanges and uprights
  k.at(0, 0, drum[0], () => { ly(k, [[.55, floor], [.55, floor + .012], [.505, floor + .018], [.505, drum[1] - .02], [.552, drum[1] - .014], [.552, drum[1]], [.48, drum[1]]], { n: 40, hi: [4] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI; k.at(Math.sin(a) * .52, floor + .15, Math.cos(a) * .52, () => box(k, .01, .28, .036, { b: 0 }), [0, a, 0]) } }) })
  // the shelf, the long beams, the braces that come up from below
  k.at(0, .75, 0, () => { k.plate([[1.21, F], [1.21, F + .15], [.86, F + .15], [.47, 1.94], [-.47, 1.94], [-.86, F + .15], [-1.21, F + .15], [-1.21, F]], .01, { b: .001, low: true }); k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m: 'ink', top: false, low: false }); for (let i = 0; i < 9; i++) for (let j = 0; j < 15; j++) { const z = F + .06 + i * .062, x = (j - 7) * .11 + (i % 2) * .055; if (Math.abs(x) < (z < F + .14 ? 1.1 : lerp(.84, .46, (z - F - .15) / .43))) { const c = (i + j) % 2 ? .012 : -.012, e = .0022; k.quad([x - .012 - e, .0112, z - c + e * Math.sign(c)], [x + .012 - e, .0112, z + c + e * Math.sign(c)], [x + .012 + e, .0112, z + c - e * Math.sign(c)], [x - .012 + e, .0112, z - c - e * Math.sign(c)], [0, 1, 0]) } } }) }); for (const s of [1, -1]) { k.at(s * 1.035, .735, F + .15, () => box(k, .35, .032, .01, { b: .001 })); beam(k, [s * .86, .735, F + .15], [s * .47, .735, 1.94], .01, .032) }
  k.mirror(() => {
    const x = .43; side(k, x, [[F, .612], [F, .75], [1.94, .757], [2.86, .812], [2.86, .68], [2.35, .655]], .012); for (const [a, b] of [[[F, .612], [2.86, .68]], [[1.94, .757], [2.86, .812]]]) beam(k, [x - .03, a[1], a[0]], [x - .03, b[1], b[0]], .06, .01); side(k, x - .012, [[F, .3], [F, .44], [2.0, .642], [2.34, .668]], .012); beam(k, [x - .035, .303, F], [x - .035, .664, 2.33], .05, .01); side(k, x, [[2.62, .8], [2.87, .8], [2.87, 1.035], [2.84, 1.035]], .012)
  })
  // the box at its end: two side plates, a top, the ridge with rows of holes on which the towing eye can be set higher or lower
  k.at(0, 1.03, 2.845, () => box(k, .87, .012, .09, { b: .002 })); k.at(0, .682, 2.8, () => box(k, .87, .012, .16, { b: .002 })); k.at(0, .855, 2.82, () => box(k, .86, .35, .014, { b: .002 })); for (const x of [.402, -.402]) k.at(x, .855, 2.864, () => box(k, .06, .35, .012, { b: .002 })); for (const x of [.075, -.075]) { k.at(x, .855, 2.88, () => box(k, .012, .35, .12, { b: .002 })); k.at(x * 1.55, .855, 2.834, () => box(k, .07, .35, .012, { b: .002 })) } k.at(0, .855, 2.935, () => box(k, .15, .35, .012, { b: .002 }))
  k.one(() => { for (let i = 0; i < 6; i++) for (const x of [-.402, -.116, .116, .402]) k.at(x, .71 + i * .058, x * x > .1 ? 2.871 : 2.841, () => lz(k, [[.011, 0], [0, .0008]], { m: 'ink', n: 8 })) })
  k.at(0, .74, 2.94, () => { box(k, .16, .13, .016, { b: .003 }); for (const x of [.055, -.055]) for (const y of [.045, -.045]) k.at(x, y, .008, () => lz(k, [[.013, 0], [.013, .012], [0, .013]], { m: 'metal', n: 6 })); lz(k, [[.055, .006], [.045, .02], [.032, .17], [.03, .27]], { n: 12 }); k.at(0, 0, .345, () => { const P = Array.from({ length: 19 }, (_, i) => { const a = i / 18 * 2 * PI; return [Math.sin(a) * .058, 0, Math.cos(a) * .058] }); k.tube(P, .022, { m: 'metal', n: 8, step: 1 }) }) })
  // the handbrake: the wheel on its post at the right, its bracket, the lever and shaft below; the box of the lamp cable; the safety chains
  k.at(-.38, .757, 1.495, () => { ly(k, [[.022, 0], [.022, .25], [.014, .255], [.014, .28], [0, .285]], { n: 10 }); k.at(0, .275, 0, () => { k.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * 2 * PI; return [Math.sin(a) * .115, 0, Math.cos(a) * .115] }), .01, { m: 'main', n: 7, step: 1 }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => beam(k, [0, 0, .015], [0, 0, .11], .022, .01), [0, i * PI / 2, 0]); ly(k, [[.024, -.01], [.024, .012], [0, .014]], { n: 9 }) }) }); beam(k, [-.48, .93, F], [-.385, .93, 1.5], .05, .012); beam(k, [-.5, .79, F + .005], [-.5, .93, F + .005], .05, .01)
  pipe(k, [[-.96, .503, 1.42], [-.22, .47, 1.42]], .017, 'main', 8); beam(k, [-.91, .51, 1.44], [-.91, .66, 1.43], .026, .012); k.at(-.95, .503, 1.42, () => lx(k, [[0, -.03], [.03, -.03], [.03, .03], [0, .03]], { n: 10 })); k.at(-.19, .515, 1.5, () => { box(k, .2, .11, .07, { b: .008 }); for (const x of [.08, -.08]) for (const y of [.038, -.038]) k.at(x, y, .035, () => lz(k, [[.006, 0], [0, .005]], { m: 'metal', n: 5 })) }); pipe(k, [[-.1, .52, 1.5], [.0, .5, 1.55], [.05, .56, 1.9], [.1, .7, 2.3], [.1, .76, 2.8]], .011, 'ink', 6)
  for (const s of [1, -1]) chain(k, [[s * .46, .74, 2.35], [s * .48, .55, 2.36], [s * .485, .4, 2.34], [s * .47, .56, 2.32], [s * .46, .74, 2.33]], .0135)
  // below: the two axles, the rocking beams between them, the frame
  for (const s of [1, -1]) { k.at(s * .75, .56, 0, () => { side(k, 0, [[-.56, -.12], [-.5, -.17], [-.3, -.1], [0, -.06], [.3, -.1], [.5, -.17], [.56, -.12], [.3, .05], [0, .1], [-.3, .05]], .07, { m: 'frame' }); lx(k, [[0, -.09], [.06, -.09], [.06, .09], [0, .09]], { m: 'frame', n: 12 }) }); k.at(s * .62, .62, 0, () => box(k, .1, .14, 2.6, { m: 'frame', b: .008 })) } for (const z of [.505, -.505]) k.at(0, .447, z, () => lx(k, [[0, -1], [.045, -1], [.045, 1], [0, 1]], { m: 'frame', n: 10 })); k.at(0, .56, 0, () => lx(k, [[0, -.8], [.05, -.8], [.05, .8], [0, .8]], { m: 'frame', n: 10 }))
}
/** One jack of the M17 at [x, z], from the ground up through the rail at the height top: a round foot, the screw in its tube, above the rail the head with a bar that ends in a ball. turn: where the bar points. */
export const jackM17 = (k, [x, z], top, turn = 0) => k.at(x, 0, z, () => {
  ly(k, [[.095, 0], [.095, .012], [.085, .02], [.045, .026], [.03, .05], [.026, .055], [.026, .18]], { m: 'main', n: 16, hi: [1] }); ly(k, [[.034, .16], [.034, .42]], { n: 12 }); ly(k, [[.05, top], [.05, top + .008], [.033, top + .012], [.033, top + .096], [.026, top + .104], [0, top + .105]], { n: 12, hi: [3] })
  k.at(0, top + .08, 0, () => { lx(k, [[0, -.075], [.014, -.072], [.016, -.062], [.0135, -.052], [.008, -.048], [.008, .215], [.0145, .22], [.0185, .233], [.0145, .247], [0, .252]], { n: 9 }) }, [0, turn, 0])
})
/** A hanging chain through points in metres: flat links, every second one turned. */
export const chain = (k, P, r = .012, m = 'metal') => k.one(() => { const L = []; for (let i = 0; i + 1 < P.length; i++) { const d = P[i + 1].map((v, j) => v - P[i][j]), l = Math.hypot(...d), n = Math.max(1, Math.round(l / (r * 3.1))); for (let j = 0; j < n; j++) L.push([P[i].map((v, q) => v + d[q] * (j + .5) / n), d, l / n]) } L.forEach(([p, d, l], i) => put(k, p, d, () => k.at(0, 0, 0, () => k.tube([[r * .7, -l * .4, 0], [r * .7, l * .4, 0], [-r * .7, l * .4, 0], [-r * .7, -l * .4, 0], [r * .7, -l * .4, 0]], r * .3, { m, n: 3, step: 1 }), [0, i % 2 * PI / 2, 0]), [.3, .2, 1])) })

// The quadruple .50 on its wartime trailer, the Multiple Machine Gun Carriage M51 of an automatic weapons battalion, 1944-45: a flat steel box on two pairs of truck wheels that stands on four jacks, in its middle the turning mount with the bent armour, two drums and four heavy machine guns, each with its round-topped chest. Trailer number as on a surviving one.
models['us-gun-maxson-towed'] = {
  family: 'us-gun-maxson', real: true, paint: { ...OLIVE, main: '#676541', panel: '#4b4931', trim: '#99382a', glow: '#e0bb4a' },
  build(rig) {
    const at = v => v.map(x => x * M), P = [0, 1.072, .007]; roll(rig, [[1.103, .505, .455, .2], [1.103, -.505, .455, .2]], wheelM17); rig.add('body', null, k => real(k, () => trailerM17(k)))
    const tur = rig.node(null, at(P)), g = rig.node(tur, at([0, M45.y, M45.z]), [-.42, 0, 0]); rig.add('turret', tur, k => real(k, () => mount45(k)))
    rig.main = rig.add('main', g, k => { let r; real(k, () => { r = guns45(k) }); return { mouth: r.map(at) } })
    return { tur }
  },
}

// ================================================================ the 155 mm howitzer M1
/** The 155 mm howitzer M1 on its carriage M1A1: height of the axle in firing position, the pintle it turns on, its trunnion, its rise when it is shown, the hinge, length and spread of its trails. */
export const H155 = { axle: .69, pintle: [0, 0, .17], pin: [0, 1.45, -.46], up: .36, hinge: [.46, -.08], trail: 4.05, open: .49 }
/** The wheel of the 155 mm howitzer: lorry tyre 14.00-20, the rim with eighteen bolts, a flat disc with ten nuts and a closed cap. */
export function wheel155(k, r, w) {
  const q = r / .62, h = w / 2, P = a => a.map(([R, x]) => [R * q, x * h])
  tire(k, r, w, { tread: 'block', rim: .485, n: 30 }); lx(k, P([[.3, -.95], [.27, -.5], [.18, -.45], [0, -.45]]).reverse(), { m: 'frame', n: 22 })
  lx(k, P([[.302, .5], [.302, .86], [.288, .9], [.276, .84], [.262, .62], [.18, .6], [.178, .7], [.168, .8], [.1, .84], [.092, .96], [.04, 1.0], [0, 1.0]]), { m: 'main', n: 30, hi: [1] })
  const nut = (R, n, x, s, off = 0) => k.one(() => { for (let i = 0; i < n; i++) { const a = (i + off) / n * PI * 2; k.at(h * x, Math.cos(a) * R * q, Math.sin(a) * R * q, () => lx(k, [[s, 0], [s * .9, s * 1.2], [0, s * 1.3]].map(p => p.map(v => v * q)), { n: 6, m: 'metal' })) } })
  nut(.218, 18, .6, .011, .5); nut(.135, 10, .8, .016)
}
/** The shields of the 155 mm howitzer, middle of the axle at 0: two separate plates that lean back, each with a wing over its tyre; the upper part of the left one is a flap on two hinges. */
export function shields155(k) {
  const z = y => (1.12 - y) * .17, out = [0, .17, 1]
  k.mirror(s => {
    const low = [[.645, .25], [.655, .33], [.675, .35], [.715, .365], [.73, .39], [.745, .56], [.765, .625], [.81, .665], [.84, .672], [1.015, .672], [1.028, .685]], inner = s > 0 ? [[.475, .78], [.45, .6], [.37, .25]] : [[.475, .665], [.46, .645], [.36, .63], [.335, .25]]
    const top = [[1.052, 1.095], [1.027, 1.125], [.515, 1.125], [.49, 1.1]], at = P => P.map(([x, y]) => [x, y, z(y)]), put3 = (x, y, fn) => put(k, [x, y, z(y) + .001], out, fn), bolts = L => k.one(() => { for (const [x, y] of L) put3(x, y, () => ly(k, [[.0125, 0], [.011, .007], [0, .011]], { n: 6 })) })
    if (s > 0) {
      panel(k, at([...low, [1.037, .875], [.485, .875], ...inner]), { out, th: .013, hi: [11] }); panel(k, at([[1.038, .887], ...top, [.486, .887]]), { out, th: .013, hi: [1, 2, 3] })
      // the two hinges with their riveted leaves, the catch that holds the flap up
      for (const x of [.55, .965]) { put3(x, .881, () => { k.at(0, .008, 0, () => k.rod(.011, .1, { axis: 'x', n: 7 })); for (const d of [1, -1]) k.at(0, .003, d * .012, () => k.plate([[-.045, 0], [.045, 0], [.036, d * .03], [.014, d * .085], [-.014, d * .085], [-.036, d * .03]], .007, { b: 0, low: true })) }); bolts([[x - .022, .912], [x + .022, .912], [x, .935], [x, .958], [x - .022, .85], [x + .022, .85], [x, .826], [x, .804]]) }
      beam(k, [.745, .985, z(.985) + .03], [.765, .845, z(.845) + .045], .022, .014); put3(.745, .99, () => box(k, .05, .03, .035, { b: .004 })); put3(.765, .835, () => { box(k, .045, .05, .05, { b: .005 }) }); put3(.72, .99, () => box(k, .02, .024, .05, { b: .003 })); chain(k, [[.755, .83, z(.83) + .05], [.74, .78, z(.78) + .03], [.745, .81, z(.8) + .01]], .006, 'metal')
      bolts([[.87, .81], [.79, .84], [.79, .8]])
    } else {
      panel(k, at([...low, ...top, ...inner]), { out, th: .013, hi: [11, 12, 13] }); bolts([[.86, .85], [.79, .8]]); put3(.56, 1.08, () => { box(k, .09, .02, .035, { b: .004 }); k.at(.02, .016, 0, () => k.rod(.014, .07, { axis: 'x', n: 7, m: 'metal' })) })
    }
    bolts([[.47, .58], [.47, .5], [.61, .64], [.68, .64], [.4, .43], [.4, .3]])
    if (s > 0) k.one(() => { for (const x of [.55, .965]) for (const [a, b] of [[-.022, .915], [.022, .915], [0, .94], [0, .965], [-.022, .85], [.022, .85], [0, .825]]) put(k, [x + a, b, z(b) - .014], [0, -.17, -1], () => ly(k, [[.012, 0], [0, .011]], { n: 6 })); for (const [x, y] of [[.74, .97], [.785, .97], [.74, 1.0], [.785, 1.0], [.74, .82], [.785, .82], [.74, .78], [.785, .78]]) put(k, [x, y, z(y) - .014], [0, -.17, -1], () => ly(k, [[.01, 0], [0, .009]], { n: 6 })) })
    // behind: the rod to the cheek and the two brackets that carry the plate
    pipe(k, [[.86, .81, z(.81) - .02], [.405, .835, -.34]], .0115, 'main', 7); k.at(.86, .81, z(.81) - .02, () => lz(k, [[0, -.02], [.02, -.014], [.02, .012], [0, .018]], { n: 7 })); beam(k, [.5, .62, z(.62) - .015], [.4, .55, -.02], .05, .05); beam(k, [.44, .38, z(.38) - .015], [.39, .34, .08], .1, .04)
  })
  // on the back of the left one the box for the sight
  k.at(.77, .58, -.02, () => { k.at(0, 0, 0, () => box(k, .215, .28, .125, { b: .018 })); k.at(0, .145, 0, () => box(k, .225, .02, .135, { b: .005 })); k.at(-.06, .03, -.065, () => box(k, .05, .2, .02, { b: .005 })); for (const y of [.06, -.05]) k.at(.112, y, -.02, () => box(k, .012, .035, .05, { m: 'metal', b: .003 })) })
}
/** The lower carriage of the 155 mm howitzer, middle of the axle at 0: the box between the wheels with the toothed ring, the arms to the wheels with brake chambers and lever handles, the ratchet jack on its float d below the axle, the strut that lies folded over it, the air tank behind. */
export function base155(k, d = .69) {
  // the box: wide between the hinges, in front it narrows to the jack
  k.at(0, -.035, 0, () => k.loft([-.155, .1].map(y => ({ y, p: [[.47, .3], [.3, .4], [.15, .52], [-.15, .52], [-.3, .4], [-.47, .3], [-.47, -.34], [.47, -.34]] })), { m: 'main', b: .01 })); k.at(0, -.19, .0, () => k.plate([[.49, .32], [.31, .42], [.16, .54], [-.16, .54], [-.31, .42], [-.49, .32], [-.49, -.36], [.49, -.36]], .014, { b: .003 }))
  k.at(0, 0, .17, () => { ly(k, [[.29, .05], [.272, .135], [.25, .136]], { n: 26 }); ly(k, [[.235, .136], [.27, .138], [.27, .205], [.215, .21], [0, .21]], { n: 28, hi: [2] }); k.one(() => { for (let i = 0; i < 23; i++) { const a = -.3 + i * .078; k.at(Math.sin(a) * .272, .171, Math.cos(a) * .272, () => brick(k, .011, .062, .012, { m: 'frame' }), [0, a, 0]) } }); k.one(() => { for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; k.at(Math.sin(a) * .28, .09, Math.cos(a) * .28, () => brick(k, .014, .09, .03), [0, a, 0]) } }) })
  k.mirror(s => {
    // the upright beside the box, the shelf out to the wheel, the arm of the axle with its drum
    k.at(.5, -.02, .24, () => { box(k, .012, .36, .14, { b: .003 }); for (const z of [.07, -.07]) k.at(.02, 0, z, () => box(k, .06, .36, .012, { b: .003 })); k.at(.005, .15, .0, () => box(k, .09, .09, .16, { b: .008 })) })
    k.at(.68, -.0, .06, () => box(k, .4, .014, .34, { b: .003 })); k.at(.66, -.085, .0, () => box(k, .38, .15, .2, { b: .02 })); panel(k, [[.5, -.01, .2], [.86, -.01, .14], [.86, -.12, .12], [.5, -.19, .2]], { out: [0, 0, 1], th: .012 }); k.at(.86, 0, 0, () => { lx(k, [[0, -.05], [.1, -.05], [.1, .0], [.215, .005], [.215, .1], [.2, .11]], { n: 24, m: 'main' }) })
    // the brake chamber with its hose, the two levers that let the brake go by hand
    k.at(.66, .075, .24, () => { lz(k, [[0, -.06], [.05, -.06], [.07, -.03], [.07, -.006], [.078, -.004], [.078, .008], [.07, .01], [.062, .04], [.03, .055], [0, .055]], { n: 16, hi: [4] }) }); pipe(k, [[.66, .12, .29], [.66, .18, .28], [.72, .19, .2], [.82, .14, .1]], .009, 'rubber', 6)
    for (const x of [.755, .79]) pipe(k, [[x, .1, .03], [x, .3, .02], [x + (x > .77 ? .012 : -.012), .53, .07]], .008, 'main', 6); k.at(.772, .17, .02, () => box(k, .06, .1, .08, { b: .01 })); k.at(.772, .37, .035, () => box(k, .055, .03, .03, { b: .005 })); beam(k, [.772, .13, .0], [.9, .08, -.02], .03, .05)
    // the hinge of the trail: two lugs and the pin
    k.at(H155.hinge[0], 0, H155.hinge[1], () => { for (const y of [.155, -.165]) k.at(0, y, .03, () => box(k, .19, .03, .22, { b: .01 })); ly(k, [[0, -.2], [.045, -.2], [.045, .19], [.03, .205], [0, .205]], { n: 12, hi: [2], m: 'metal' }) })
    // the pin of the strut in its corner
    k.at(.36, -.01, .42, () => { lx(k, [[0, -.06], [.032, -.06], [.032, .045], [.026, .055], [0, .055]], { n: 10 }); k.at(-.02, -.05, -.05, () => box(k, .07, .14, .12, { b: .012 })) })
  })
  // the strut that holds the barrel on the road, folded forward over the jack: two flat legs with long holes that meet in one eye
  const A = [.365, -.01, .42], B = [.05, .205, 1.24], at = (t, w) => A.map((v, i) => lerp(v, B[i], t) + [0, w * .96, -w * .27][i])
  k.mirror(s => { panel(k, [[0, .034], [.22, .048], [.7, .055], [1, .035], [1, -.035], [.7, -.06], [.22, -.05], [0, -.034]].map(([t, w]) => at(t, w)), { out: [.9, 0, .4], th: .022, hi: [0, 1, 2] }); const q = (a, b) => beam(k, at(a, .052), at(b, .052), .05, .012); q(0, .22); q(.2, .72); q(.7, 1); beam(k, at(.05, -.045), at(.98, -.05), .045, .012) })
  put(k, [0, .21, 1.28], [1, 0, 0], () => k.at(0, -.06, 0, () => ly(k, [[.018, 0], [.045, 0], [.045, .12], [.018, .12]], { n: 14, hi: [1] }))); k.at(0, .21, 1.21, () => box(k, .12, .075, .1, { b: .012 })); beam(k, [0, .225, 1.32], [0, .25, 1.44], .028, .02, { m: 'metal' }); chain(k, [[.02, .22, 1.38], [.05, .1, 1.34], [.08, .05, 1.22], [.1, .13, 1.1]], .009)
  // the jack: a square post with teeth on its right side, in a gear box with a drum across it and a round cover, two stubs for the crank
  k.at(0, 0, .47, () => {
    const f = -d + .09; k.at(.015, (f + .07) / 2, -.02, () => { box(k, .094, .07 - f, .094, { b: .008 }); k.at(0, 0, .047, () => brick(k, .05, .07 - f - .04, .004, { m: 'panel' })) }); k.one(() => { for (let y = f + .05; y < .05; y += .033) k.at(-.038, y, -.02, () => k.plate([[-.012, -.016], [.012, .0], [-.012, .016]].map(([x, z]) => [-x, z]), .075, { b: 0, low: true, m: 'metal' }), [PI / 2, 0, 0]) }); k.at(0, .075, 0, () => box(k, .15, .02, .15, { b: .006 }))
    k.at(0, -.1, 0, () => box(k, .19, .16, .17, { b: .014 })); k.at(.0, -.045, .1, () => { lx(k, [[0, -.17], [.05, -.17], [.05, -.15], [.056, -.148], [.056, .11], [.05, .112], [.05, .13], [0, .13]], { n: 16, hi: [3] }); for (const [a, b] of [[-.23, -.17], [.13, .2]]) lx(k, [[0, a], [.014, a], [.014, b], [0, b]], { n: 8, m: 'metal' }) }); k.at(-.1, -.15, .08, () => { box(k, .13, .14, .1, { b: .012 }); lz(k, [[.072, .05], [.072, .062], [.056, .066], [.05, .06], [.016, .062], [.016, .075], [0, .076]], { n: 20, hi: [1] }); k.one(() => { for (const a of [0, 1, 2, 3]) k.at(Math.cos(a * PI / 2 + .78) * .078, Math.sin(a * PI / 2 + .78) * .078, .05, () => lz(k, [[.011, 0], [.009, .012], [0, .014]], { n: 6, m: 'metal' })) }) }); k.at(.13, -.1, .1, () => box(k, .05, .09, .05, { b: .008 }), [0, 0, .3])
    // the float it stands on: a square plate with ribs to its corners
    k.at(0, -d, 0, () => { k.at(0, .016, 0, () => k.plate(rect(.62, .62, .03), .02, { b: .004, hi: [0, 1, 2, 3] })); ly(k, [[.1, .024], [.085, .07], [.062, .1], [.045, .13], [0, .13]], { n: 14, m: 'main' }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => { side(k, 0, [[.05, .026], [.4, .026], [.4, .036], [.06, .105]], .014) }, [0, PI / 4 + i * PI / 2, 0]); for (const s of [1, -1]) { k.at(s * .303, .04, 0, () => box(k, .014, .035, .6, { b: .003 })); k.at(0, .04, s * .303, () => box(k, .6, .035, .014, { b: .003 })) } })
  })
  // behind, between the trails: the air tank on its two straps with the plate before its valves, a hose to each trail
  k.at(.13, .0, -.5, () => { k.loft([{ y: -.13, p: rect(.38, .24, .07) }, { y: -.1, p: rect(.42, .27, .08) }, { y: .1, p: rect(.42, .27, .08) }, { y: .13, p: rect(.38, .24, .07) }], { m: 'main', hi: [2] }); for (const x of [.06, -.06]) { k.at(x, 0, -.137, () => box(k, .022, .15, .01, { b: .002 })); rivets(k, [x, .055, -.143], [x, -.055, -.143], 2, [0, 0, -1], .011, 'metal') } k.at(0, 0, -.14, () => box(k, .03, .1, .012, { b: .004 })); k.at(.0, .1, .17, () => box(k, .5, .04, .1, { b: .006 })) })
  panel(k, [[-.25, .0, -.66], [-.19, .06, -.66], [-.07, .06, -.66], [-.07, -.17, -.66], [-.2, -.17, -.66], [-.2, -.06, -.66]].map(([x, y, z]) => [x + .06, y + .05, z]), { out: [0, 0, -1], th: .008 }); k.at(-.05, .03, -.56, () => box(k, .09, .1, .09, { b: .01 })); for (const x of [-.03, -.08]) pipe(k, [[x, .08, -.56], [x - .02, .15, -.55], [x - .1, .14, -.5], [x - .2, .1, -.42]], .01, 'rubber', 6)
  pipe(k, [[.3, .09, -.64], [.1, .11, -.655], [.0, .13, -.64]], .009, 'rubber', 6); pipe(k, [[.28, .03, -.645], [.36, -.06, -.66], [.44, -.1, -.6]], .011, 'rubber', 6)
}
/** One trail of the 155 mm howitzer, for the left side (call it inside mirror()), its hinge at 0, top edge at the height y, lying back along -Z and out by open. s: 1 the left one with the towing eye, -1 the right one with the lever that locks the two together. */
export function trail155(k, y, s, { l = H155.trail, open = H155.open, tip = .43 } = {}) {
  // in here it runs along +Z, its outer side is -X
  k.at(0, 0, 0, () => {
    const Y = z => (z < .5 ? y : lerp(y, tip, (z - .5) / (l - .5))), w = .235, bot = [[l, tip - .2], [.62, y - .375], [.05, y - .36]]
    side(k, 0, [[.0, y], [.5, y], [l, tip], ...bot], w, { b: .004 }); beam(k, [0, y + .004, 0], [0, y + .004, .5], w + .024, .014, { b: .002 }); beam(k, [0, y + .004, .5], [0, tip + .004, l], w + .024, .014, { b: .002 }); beam(k, [0, tip - .2, l], [0, y - .375, .62], w + .02, .012, { b: .002 })
    const tilt = Math.atan((y - tip) / (l - .5)), on = (x, z, fn, r = 0) => k.at(x, Y(z) + .011, z, () => k.at(0, 0, 0, fn, [0, r, 0]), [z > .5 ? tilt : 0, 0, 0])
    // on top: a spring clamp, forks and round-backed cleats for the rammer and the handspikes, left and right in turn
    for (const z of [.36]) on(0, z, () => { k.at(0, .004, 0, () => box(k, .14, .008, .05, { b: .002 })); for (const q of [1, -1]) pipe(k, [[q * .045, .0, 0], [q * .055, .035, 0], [q * .03, .062, 0], [q * .012, .05, 0]], .007, 'metal', 5) })
    for (const [z, x] of [[1.15, .07], [1.95, .075]]) on(x, z, () => { k.at(0, .004, 0, () => box(k, .08, .008, .07, { b: .002 })); for (const q of [1, -1]) k.at(q * .03, .05, 0, () => box(k, .01, .09, .06, { b: .002 })) })
    for (const [z, x] of [[1.35, -.05], [2.35, -.06], [2.65, .07], [3.05, -.06], [3.35, .06]]) on(x, z, () => side(k, 0, [[-.055, 0], [.055, 0], [.05, .03], [.03, .05], [-.03, .05], [-.05, .03]], .06, { b: .008 }))
    // the outer side: pockets, straps with their buckles, the long bar to lift it
    const X = -w / 2, out = (z, h, fn) => k.at(X, Y(z) - h, z, fn)
    for (const [z, h] of [[.42, .1], [.6, .22]]) out(z, h, () => { box(k, .035, .05, .05, { b: .006 }); k.at(-.02, .0, 0, () => box(k, .014, .06, .03, { b: .004, m: 'metal' })) }); out(1.28, .09, () => { for (const q of [1, -1]) k.at(-.05, 0, q * .05, () => box(k, .1, .13, .008, { b: .002 })); k.at(-.1, 0, 0, () => box(k, .008, .13, .108, { b: .002 })) })
    for (const z of [1.0, 1.75]) out(z, .07, () => { k.at(-.006, -.03, 0, () => box(k, .01, .12, .035, { b: .002 })); k.at(-.03, -.095, 0, () => box(k, .055, .012, .05, { b: .002 })); pipe(k, [[-.02, .05, .0], [-.045, .02, .01], [-.03, -.05, .0]], .006, 'rubber', 5) }); for (const [z, h] of [[2.3, .12], [2.0, .24]]) out(z, h, () => box(k, .04, .055, .045, { b: .006 }))
    pipe(k, [[X, Y(l - 1.2) - .12, l - 1.2], [X - .07, Y(l - 1.15) - .125, l - 1.13], [X - .07, Y(l - .2) - .1, l - .2], [X - .02, Y(l - .14) - .1, l - .12]], .0155, 'main', 7); for (const z of [l - .85, l - .5]) k.at(X - .035, Y(z) - .115, z, () => box(k, .08, .012, .05, { b: .002 }))
    // the inner side: the brake pipe in its clips along the lower edge, its valve in front, a flat box
    const I = w / 2 + .012; pipe(k, [[I, y - .2, .22], [I, y - .32, .34], [I, y - .335, .62], [I, tip - .165, l - .55], [I, tip - .1, l - .35]], .011, 'main', 6); for (const z of [.9, 1.6, 2.3, 3.0]) k.at(I - .004, lerp(y - .335, tip - .165, (z - .62) / (l - 1.17)), z, () => box(k, .02, .045, .02, { b: .003 })); k.at(I + .02, y - .17, .2, () => { ly(k, [[0, -.05], [.028, -.05], [.028, -.02], [.04, -.016], [.04, .016], [.03, .02], [.03, .05], [0, .055]], { n: 10 }) }); out(2.55, .12, () => k.at(w + .012, 0, 0, () => box(k, .035, .1, .09, { b: .006 })))
    // the end: a casting with two round cheeks and a square hole between them, below it the spade, a flat plate with cut corners, a blade and three ribs
    k.at(0, tip - .2, l, () => {
      k.at(0, .09, .03, () => box(k, .15, .21, .2, { b: .02 })); for (const q of [1, -1]) side(k, q * .1, [[-.12, -.012], [.14, -.012], [.145, .06], [.11, .2], [.05, .245], [-.03, .25], [-.12, .2]], .045, { b: .01, hi: [3, 4] }); k.at(0, .06, .132, () => { box(k, .09, .09, .012, { b: .004 }); k.at(0, 0, .007, () => brick(k, .055, .055, .004, { m: 'ink' })) }); k.at(0, -.01, .0, () => box(k, .245, .025, .3, { b: .006 }))
      k.at(-.155, .12, -.09, () => { lx(k, [[.026, -.02], [.056, -.02], [.056, .02], [.026, .02]], { n: 14, hi: [1] }); k.at(.04, 0, -.03, () => box(k, .05, .07, .08, { b: .008 })) }); chain(k, [[.07, .2, .12], [0, .165, .145], [-.07, .2, .12]], .01)
      const e = tip - .2 - .03; k.at(0, -.03, .04, () => k.plate([[-.35, -.1], [-.3, -.14], [.3, -.14], [.35, -.1], [.35, .08], [.29, .14], [-.29, .14], [-.35, .08]], .014, { b: .003, hi: [3, 4, 5, 6] })); panel(k, [[-.335, -.034, -.05], [.335, -.034, -.05], [.32, -e - .03, .02], [-.32, -e - .03, .02]], { out: [0, 0, -1], th: .014 }); for (const x of [-.25, 0, .25]) side(k, x, [[-.04, -.036], [.15, -.036], [.11, -.07], [.06, -.1], [.045, -e - .03], [.02, -e - .03]], .03, { b: .008 }); for (const x of [-.29, .29]) pipe(k, [[x, -.025, -.05], [x, .035, -.05], [x, .035, .05], [x, -.025, .05]], .009, 'main', 6)
      if (s > 0) { k.at(0, .12, .12, () => { lz(k, [[0, 0], [.062, 0], [.062, .19], [.052, .2], [.052, .24], [.04, .26], [.03, .34], [0, .34]], { n: 14, hi: [2] }); k.at(0, 0, .4, () => ly(k, [[.035, -.022], [.062, -.024], [.072, 0], [.062, .024], [.035, .022]].concat([[.035, -.022]]), { n: 18, m: 'metal' })) }, [-.06, 0, 0]) }
      else { k.at(.0, .25, -.12, () => { for (const q of [1, -1]) side(k, q * .03, [[-.14, -.02], [.09, -.02], [.07, .04], [.04, .055], [.0, .05]], .012); k.at(0, .03, .04, () => lx(k, [[0, -.045], [.014, -.045], [.014, .045], [0, .045]], { n: 8, m: 'metal' })); k.at(0, .03, .04, () => { side(k, 0, [[-.025, -.02], [.025, -.02], [.03, .11], [.016, .21], [-.016, .21], [-.03, .11]], .035, { b: .006 }); pipe(k, [[0, .2, 0], [-.04, .25, 0], [-.045, .33, 0], [.045, .33, 0], [.04, .25, 0], [0, .2, 0]], .012, 'main', 6) }, [.12, 0, 0]) }) }
    })
  }, [0, PI - open, 0])
}
/** The upper carriage of the 155 mm howitzer, which turns, middle of the axle at 0: the round foot, two tall cheeks with a head for the springs, the shields, the gear box that turns it, and for the gunner at the left two hand wheels and the telescope. */
export function saddle155(k) {
  const X = .4, T = [-.46, .76], ring = Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + i / 8 * PI; return [Math.sin(a) * -1, Math.cos(a)] })
  // the foot: a drum that widens upwards to the two cheeks, its edge a flat horseshoe
  k.loft([{ y: .212, p: [...ring.map(([x, z]) => [x * .2, .17 + z * .2]), [-.2, -.02], [.2, -.02]] }, { y: .27, p: [...ring.map(([x, z]) => [x * .208, .17 + z * .208]), [-.28, -.08], [.28, -.08]] }, { y: .35, p: [...ring.map(([x, z]) => [x * .25, .15 + z * .23]), [-.38, -.16], [.38, -.16]] }], { m: 'main' })
  k.at(0, .356, 0, () => k.plate([...ring.map(([x, z]) => [x * (Math.abs(x) > .95 ? .34 : .29), .14 + z * .27]), [-.4, .02], [-.28, -.02], ...ring.slice(1, -1).reverse().map(([x, z]) => [x * .17, .12 + z * .11]), [.28, -.02], [.4, .02]], .016, { b: .003, low: true }))
  k.mirror(s => {
    const back = [[-.24, .205], [-.6, .645], [-.672, .75], [-.668, .8], [-.545, 1.03]], head = [[-.515, 1.072], [-.47, 1.098], [-.425, 1.088], [-.4, 1.06]], front = [[-.385, .95], [-.365, .84], [-.325, .7], [-.04, .5], [.15, .37]]
    side(k, X, [...back, ...head, ...front, [.14, .205]], .016, { b: .003 }); side(k, X - .075, [[-.56, .9], [-.535, 1.03], ...head, [-.385, .95], [-.375, .9]], .016, { b: .003 })
    // its edge turned out, and the two flanges that run down to the horseshoe
    bent(k, [...back].reverse().concat([[-.2, .205]]), X - .045, X + .035, .014); bent(k, [...front.slice(0, 3)], X - .03, X + .035, .014); bent(k, [front[2], [-.04, .5], [.1, .375]], X - .04, X + .03, .014, { hi: [1], wide: [[X - .045, X + .035], [X - .12, X + .03], [X - .13, X + .01]] })
    // the trunnion in its boss with four ribs, the dark bay above it, the round cover low down, the cast oval plate
    side(k, X + .009, [[-.55, .83], [-.5, .955], [-.44, .955], [-.395, .83], [-.44, .8], [-.5, .8]], .004, { m: 'ink', b: 0 }); side(k, X + .016, [[-.487, .8], [-.462, .985], [-.447, .985], [-.433, .8]], .016, { b: .002 })
    for (const [z, y] of [[-.64, .835], [-.585, .63], [-.35, .72], [-.385, .85]]) beam(k, [X + .016, ...[T[1], T[0]]], [X + .012, y, z], .024, .03); k.at(X, T[1], T[0], () => lx(k, [[0, -.05], [.06, -.05], [.06, .03], [.046, .036], [.046, .05], [.026, .05], [.026, .034], [0, .034]], { n: 18, hi: [2] }))
    k.at(X + .004, .31, -.035, () => lx(k, [[.07, 0], [.07, .01], [.055, .014], [0, .016]], { n: 18 })); put(k, [X + .009, .48, -.3], [1, 0, 0], () => k.plate([[-.045, -.012], [-.03, -.027], [.03, -.027], [.045, -.012], [.045, .012], [.03, .027], [-.03, .027], [-.045, .012]], .006, { b: 0, m: 'metal' }))
    // the pin that holds the spring rod between the two arms of the head
    k.at(X - .1, 1.055, -.462, () => lx(k, [[0, 0], [.03, 0], [.03, .112], [.018, .118], [.018, .13], [0, .13]], { n: 12, m: 'metal' }))
  })
  // the cross wall at the back of the foot, and the gear that lifts the barrel between the cheeks
  k.at(0, .32, -.2, () => box(k, .78, .22, .03, { b: .006 })); k.at(.02, .52, .1, () => { lx(k, [[0, -.05], [.05, -.05], [.05, .05], [0, .05]], { n: 12 }); k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(0, Math.cos(a) * .054, Math.sin(a) * .054, () => brick(k, .09, .014, .014, { m: 'metal' }), [a, 0, 0]) } }); lx(k, [[0, .05], [.02, .05], [.02, .36], [0, .36]], { n: 8 }) }); k.at(.02, .42, .1, () => box(k, .15, .1, .1, { b: .01 }))
  // the gear box that turns it: a flat round box with a bolted lid, a drum beside it, a column down to the toothed ring
  k.at(.215, .41, .315, () => { ly(k, [[0, -.055], [.085, -.055], [.095, -.045], [.095, .03], [.088, .04], [.055, .042], [.05, .06], [0, .062]], { n: 20, hi: [4] }); k.one(() => { for (let i = 0; i < 6; i++) k.at(Math.cos(i / 6 * PI * 2) * .074, .04, Math.sin(i / 6 * PI * 2) * .074, () => ly(k, [[.011, 0], [.009, .01], [0, .012]], { n: 6, m: 'metal' })) }); k.at(0, -.12, -.03, () => ly(k, [[.045, -.12], [.048, -.02], [.05, .08]], { n: 12 })); k.at(.13, -.005, .03, () => { k.at(0, 0, 0, () => lx(k, [[0, -.1], [.042, -.1], [.042, .08], [0, .08]], { n: 14 })); k.at(.0, 0, .045, () => lz(k, [[.034, -.02], [.034, .01], [0, .012]], { n: 12 })) }, [0, -.5, 0]) })
  shields155(k)
  // the gunner's side: the big wheel lifts the barrel and looks out to the back, the small one turns the gun and looks to the left
  const wheel = (at, n, r, w, a) => put(k, at, n, () => { ly(k, [[r - w, -.006], [r, -.008], [r + .002, 0], [r, .01], [r - w, .008], [r - w, -.006]], { n: 30 }); ly(k, [[0, -.014], [r * .17, -.014], [r * .17, .012], [r * .08, .018], [0, .02]], { n: 12 }); k.one(() => { for (let i = 0; i < 6; i++) { const b = a + i / 6 * PI * 2; k.at(Math.cos(b) * r * .48, 0, Math.sin(b) * r * .48, () => k.plate([[-r * .34, -r * .1], [-r * .2, -r * .07], [r * .2, -r * .07], [r * .34, -r * .13], [r * .34, r * .13], [r * .2, r * .07], [-r * .2, r * .07], [-r * .34, r * .1]], .012, { b: 0, low: true }), [0, -b, 0]) } }); k.at(Math.cos(a + .55) * (r - w * .5), .01, Math.sin(a + .55) * (r - w * .5), () => ly(k, [[.011, 0], [.016, .02], [.016, .085], [.01, .095], [0, .096]], { n: 9, m: 'metal', hi: [2] })) })
  wheel([.47, .585, -.7], [.82, .05, -.57], .205, .045, .35); pipe(k, [[.46, .585, -.69], [.36, .57, -.6]], .024, 'main', 9); k.at(.37, .56, -.56, () => box(k, .1, .12, .14, { b: .016 })); wheel([.475, .482, -.255], [1, 0, -.12], .148, .032, .1); pipe(k, [[.47, .482, -.255], [.4, .482, -.25]], .018, 'metal', 8); pipe(k, [[.44, .44, -.18], [.42, .41, .05], [.34, .405, .26]], .012, 'metal', 6)
  // the telescope mount: a bar from the cheek, a round body on edge with its dials, the panoramic telescope upright on it
  beam(k, [.42, .8, -.44], [.5, .755, -.34], .035, .05); k.at(.45, .83, -.57, () => box(k, .09, .085, .1, { b: .006 })); beam(k, [.43, .85, -.55], [.47, .8, -.4], .02, .05); k.at(.5, .745, -.345, () => {
    k.at(0, 0, 0, () => lx(k, [[0, -.045], [.05, -.045], [.068, -.03], [.068, .02], [.056, .03], [.05, .024], [0, .026]], { n: 20, hi: [3] })); k.one(() => { for (const [y, z, r] of [[-.06, -.06, .03], [-.075, .045, .02]]) k.at(.01, y, z, () => lx(k, [[0, -.02], [r, -.02], [r, .03], [0, .032]], { n: 11, m: 'frame' })) }); k.at(0, .075, 0, () => box(k, .05, .03, .1, { b: .005 })); for (const z of [.045, -.045]) k.at(0, .075, z, () => lx(k, [[0, -.04], [.011, -.04], [.011, .04], [0, .04]], { n: 8, m: 'metal' }))
    ly(k, [[.019, .08], [.019, .125], [.027, .13], [.027, .15], [.02, .155], [.02, .215], [.03, .22], [.03, .24], [0, .242]], { n: 14, hi: [5] }); k.at(0, .262, .008, () => { box(k, .05, .055, .07, { m: 'frame', b: .008 }); k.at(0, .004, .036, () => lz(k, [[.018, 0], [0, .002]], { n: 10, m: 'glass' })) }); k.at(0, .18, -.02, () => lz(k, [[0, -.08], [.02, -.08], [.014, -.05], [.014, 0]], { n: 9, m: 'frame' }), [.3, 0, 0]); k.at(.03, .0, .075, () => beam(k, [0, 0, 0], [.03, .03, .07], .016, .03, { m: 'frame' }))
  })
}
/** What tilts on the 155 mm howitzer but stays when it jumps, its trunnions at 0, along +Z: the round cradle with its clamps, the two cylinders above, the yoke, the long cylinder below with the eight-sided nose, the toothed arc, and the springs at both sides, whose rear pins are at pin (here in metres from the trunnion). */
export function cradle155(k, pin) {
  const B = .03
  // the housing round the barrel at the trunnions with three clamp bolts at each side, the long taper to the yoke
  k.at(0, B, 0, () => { lz(k, [[.2, -.2], [.222, -.19], [.222, .1], [.205, .14], [.192, .16], [.158, 1.42]], { n: 30, hi: [1] }); k.at(0, .2, -.04, () => k.loft([{ y: -.06, p: rect(.36, .3, .02) }, { y: .03, p: rect(.3, .3, .03) }], { m: 'main' })) })
  for (const s of [1, -1]) { k.one(() => { for (const z of [-.15, -.05, .06]) { k.at(s * .165, .235, z, () => { ly(k, [[.03, -.1], [.03, .045], [.024, .05], [0, .05]], { n: 10 }); ly(k, [[.016, .05], [.016, .065], [0, .068]], { n: 6, m: 'metal' }) }) } }); k.at(s * .21, 0, 0, () => lx(k, [[0, s > 0 ? 0 : -.19], [.075, s > 0 ? 0 : -.19], [.06, s > 0 ? .19 : 0], [0, s > 0 ? .19 : 0]], { n: 16 })); beam(k, [s * .115, B + .155, .12], [s * .1, B + .12, 1.4], .05, .035); beam(k, [s * .19, -.13, .05], [s * .15, -.16, 1.36], .05, .018) }
  // the thick cylinder on the right, the thin one on the left
  k.at(-.04, .3, 0, () => { lz(k, [[0, -.235], [.06, -.235], [.064, -.228], [.064, -.2], [.076, -.195], [.08, .28], [.076, .3], [.083, .305], [.083, .345], [.073, .35], [.073, 1.34], [.084, 1.345], [.084, 1.39], [.073, 1.395], [.073, 1.57], [.085, 1.575], [.085, 1.62], [.073, 1.625], [.073, 1.845], [.066, 1.853], [0, 1.853]], { n: 24, hi: [1] }); k.at(0, 0, -.235, () => k.one(() => { lz(k, [[.04, -.004], [.018, -.003]].reverse(), { n: 14, m: 'ink' }); for (let i = 0; i < 3; i++) k.at(0, 0, -.003, () => brick(k, .1, .012, .008), [0, 0, i * PI / 3]) })); for (const z of [-.12, .2]) k.at(-.0, .07, z, () => ly(k, [[.045, 0], [.04, .05], [.02, .055], [.02, .068], [0, .07]], { n: 11 })) })
  k.at(.083, .265, 0, () => { lz(k, [[0, -.2], [.06, -.2], [.06, .0], [.048, .02], [.048, 1.34], [.057, 1.345], [.057, 1.39], [.048, 1.395], [.048, 1.57], [.057, 1.575], [.057, 1.61], [.048, 1.615], [.048, 1.845], [.04, 1.85], [.04, 1.84], [0, 1.84]], { n: 18, hi: [9, 13] }); k.at(0, 0, 1.842, () => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => brick(k, .05, .012, .006, { m: 'ink' }), [0, 0, a]) }); k.at(0, 0, -.2, () => { k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, .03, -.002, () => brick(k, .022, .028, .004, { m: 'ink' })), [0, 0, i * PI / 2]) }) }) })
  // the yoke: two bent plates with a web between them, ears for the springs, below a block with the two eyes for the strut
  const H = [[.0, .385], [.055, .37], [.1, .335], [.142, .3], [.15, .25], [.14, .2], [.155, .14], [.2, .08], [.21, -.02], [.195, -.09], [.17, -.14], [.185, -.19], [.18, -.24], [.13, -.285], [.09, -.32], [.075, -.36]], Y = [...H, ...H.slice(1).reverse().map(([x, y]) => [-x, y])]
  for (const [z, t] of [[1.41, .022], [1.545, .026]]) k.at(0, 0, z, () => k.at(0, 0, 0, () => k.plate(Y.map(([x, y]) => [x, -y]), t, { b: .005, low: true, hi: [1, 2, 3] }), [PI / 2, 0, 0])); k.at(0, 0, 1.478, () => k.at(0, 0, 0, () => k.plate(Y.map(([x, y]) => [x * .72, -y * .95]), .13, { b: 0, low: true, m: 'panel' }), [PI / 2, 0, 0]))
  k.at(0, B, 1.57, () => { lz(k, [[.14, -.02], [.154, -.015], [.154, .02], [.14, .025]], { n: 26, hi: [2] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; k.at(Math.cos(a) * .168, Math.sin(a) * .168, -.005, () => lz(k, [[.01, 0], [0, .008]], { n: 6, m: 'metal' })) } }) })
  for (const s of [1, -1]) k.at(0, -.09, 1.478, () => { lx(k, s > 0 ? [[0, .14], [.042, .14], [.036, .3], [.045, .31], [.045, .325], [0, .325]] : [[0, -.325], [.045, -.325], [.045, -.31], [.036, -.3], [.042, -.14], [0, -.14]], { n: 14 }); lx(k, s > 0 ? [[0, .325], [.024, .325], [.024, .41], [.034, .412], [.034, .44], [0, .442]] : [[0, -.442], [.034, -.44], [.034, -.412], [.024, -.41], [.024, -.325], [0, -.325]], { n: 8, m: 'metal' }) })
  k.at(0, -.36, 1.478, () => { box(k, .14, .09, .15, { b: .016 }); for (const x of [.055, -.055]) side(k, x, [[-.06, -.02], [.06, -.02], [.05, -.085], [.02, -.1], [-.02, -.1], [-.05, -.085]], .035, { b: .006 }); k.at(0, -.065, 0, () => lx(k, [[.026, -.055], [.026, .055]], { n: 10, m: 'ink' })) })
  // the recoil cylinder below, its collars, the nose, at each side a short rod through the yoke with a chained pin and a plate that runs to the nose
  k.at(0, -.235, 0, () => { lz(k, [[0, -.2], [.06, -.2], [.085, -.18], [.085, .06], [.095, .065], [.095, .2], [.08, .205], [.078, .62], [.086, .625], [.086, .68], [.078, .685], [.076, 1.6], [.066, 1.62], [.062, 1.84]], { n: 20, hi: [4, 8] }); k.at(0, .025, 1.84, () => k.at(0, 0, 0, () => k.loft([{ y: 0, p: rect(.15, .13, .035) }, { y: .115, p: rect(.15, .13, .035) }, { y: .135, p: rect(.12, .1, .03) }], { m: 'main', hi: [1] }), [PI / 2, 0, 0])); k.at(0, .1, .3, () => box(k, .12, .09, .36, { b: .01 })) })
  for (const s of [1, -1]) { k.at(s * .155, -.215, 0, () => { lz(k, [[0, .98], [.03, .98], [.03, 1.6], [.036, 1.605], [.036, 1.65], [.028, 1.655], [.028, 1.74], [0, 1.745]], { n: 12, hi: [3] }); k.at(0, .0, 1.63, () => ly(k, [[0, -.05], [.012, -.05], [.012, .055], [.02, .056], [.02, .07], [0, .072]], { n: 8, m: 'metal' })) }); panel(k, [[s * .17, -.19, 1.73], [s * .065, -.17, 1.95], [s * .065, -.255, 1.95], [s * .17, -.245, 1.73]], { out: [s, 0, .45], th: .02 }); chain(k, [[s * .175, -.17, 1.63], [s * .2, -.28, 1.62], [s * .165, -.31, 1.6]], .007) }
  // the toothed arc under it that the gunner's big wheel drives, and the tail that holds it
  const arc = (r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.sin(t) * r, -Math.cos(t) * r] })
  side(k, .0, [...arc(.5, -.62, .95), ...arc(.56, -.62, .95).reverse()], .075, { b: .004 }); k.one(() => { for (let i = 0; i < 26; i++) { const t = -.58 + i * .058; k.at(0, -Math.cos(t) * .57, Math.sin(t) * .57, () => brick(k, .07, .022, .016, { m: 'metal' }), [-t, 0, 0]) } }); side(k, 0, [[-.3, -.41], [-.1, -.5], [.02, -.3], [-.1, -.2], [-.22, -.24]], .1, { b: .01 }); side(k, 0, [[.3, -.42], [.44, -.34], [.34, -.26], [.2, -.28]], .07, { b: .006 })
  // the springs, from the ears of the yoke to the heads of the cheeks: a fork, two plates with four rods, the coil pushed together between them, the tube behind
  for (const s of [1, -1]) {
    const a = [s * .365, -.09, 1.478], b = [s * .352, pin[0], pin[1]], d = b.map((v, i) => v - a[i]), L = Math.hypot(...d); put(k, a, d, () => {
      // inside: Y runs back along the spring, X is its outer side times s, Z looks up
      const at = f => f * L, o = s, tri = [[-.045, -.13], [.0, -.14], [.085, -.03], [.1, 0], [.085, .03], [0, .14], [-.045, .13]].map(([x, z]) => [x * o, z])
      for (const x of [.04, -.04]) k.at(x - .006, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.04, -.02], [-.025, -.04], [.025, -.04], [.04, -.02], [.075, at(.095)], [-.075, at(.095)]].map(([p, q]) => [-q, p]), .012, { b: .002, low: true }), [0, 0, -PI / 2]))
      for (const f of [.095, .665]) k.at(0, at(f), 0, () => k.plate(o > 0 ? tri : [...tri].reverse(), .014, { b: .003 })); k.at(0, at(.165), 0, () => ly(k, [[0, 0], [.1, 0], [.1, .012], [.06, .014]], { n: 16, hi: [1] })); for (const f of [.42]) k.at(0, at(f), 0, () => k.plate([[-.03, -.13], [-.01, -.13], [-.01, .13], [-.03, .13]].map(([x, z]) => [x * o, z]), .02, { b: 0, low: true }))
      for (const [x, z] of [[-.02, .118], [-.02, -.118], [.085, 0]]) k.at(x * o, 0, z, () => ly(k, [[0, at(.08)], [.015, at(.08)], [.015, at(.092)], [.0085, at(.094)], [.0085, at(.74)], [0, at(.742)]], { n: 6 }))
      const n = 16, c = [[.05, at(.172)]]; for (let i = 0; i < n; i++) { const y0 = lerp(at(.176), at(.66), i / n), h = at(.484) / n; c.push([.076, y0 + h * .05], [.093, y0 + h * .28], [.093, y0 + h * .7], [.076, y0 + h * .93]) } c.push([.05, at(.663)]); ly(k, c, { n: 16, m: 'main' })
      ly(k, [[.045, at(.12)], [.05, at(.7)], [.05, at(.965)], [.03, at(.985)], [.03, L + .03], [0, L + .035]], { n: 14, hi: [2] })
    }, [0, 1, 0])
  }
}
/** What jumps back on the 155 mm howitzer, trunnions at 0: barrel, thick rear part, breech ring and the breech block on its carrier, closed, with its lever and the cylinder that helps to swing it. Returns the muzzle. */
export function barrel155(k) {
  const B = .03, Z = 3.11; k.at(0, B, 0, () => {
    lz(k, [[.142, 1.3], [.14, 1.56], [.134, 2.2], [.128, 2.95], [.1265, Z - .008], [.121, Z], [.079, Z], [.0775, Z - .01], [.0775, Z - .5], [0, Z - .5]], { n: 30, hi: [3] }); k.one(() => { for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; k.at(Math.cos(a) * .0762, Math.sin(a) * .0762, Z - .16, () => brick(k, .003, .007, .3, { m: 'ink' }), [0, 0, a]) } })
    lz(k, [[.15, -.505], [.19, -.5], [.2, -.49], [.2, -.1]], { n: 32, hi: [1] }); lz(k, [[0, -.6], [.1, -.6], [.105, -.56], [.16, -.56], [.172, -.55], [.172, -.49]], { n: 28, hi: [3] })
    // the hood over the open half of the ring, the block on its carrier: a round boss and a bulky casting, round on top, that reaches to the hinge on the right
    const egg = (w, h, q = .5) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, c = Math.cos(a), d = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** q * w / 2, Math.sign(d) * Math.abs(d) ** q * h / 2] }), fan = (r0, r1, a, b) => [...Array.from({ length: 9 }, (_, i) => [r1, lerp(a, b, i / 8)]), ...Array.from({ length: 9 }, (_, i) => [r0, lerp(b, a, i / 8)])].map(([r, t]) => [Math.cos(t) * r, -Math.sin(t) * r])
    k.at(0, 0, -.63, () => k.at(0, 0, 0, () => k.plate(fan(.135, .168, .35, 2.0), .085, { b: .006, low: true }), [PI / 2, 0, 0]))
    k.at(0, 0, -.58, () => { lz(k, [[0, -.07], [.1, -.07], [.13, -.05], [.135, .03]], { n: 22 }); k.at(-.055, .005, -.1, () => k.at(0, 0, 0, () => k.loft([{ y: -.06, p: egg(.27, .2) }, { y: .0, p: egg(.315, .25, .42) }, { y: .09, p: egg(.315, .25, .42) }, { y: .118, p: egg(.29, .225, .45) }, { y: .13, p: egg(.24, .18, .5) }], { m: 'main', hi: [2] }), [-PI / 2, 0, 0])); k.at(.055, -.005, -.17, () => lz(k, [[0, -.085], [.03, -.085], [.042, -.08], [.058, -.06], [.068, -.01], [.08, .03]], { n: 16, hi: [2] })); k.at(.055, -.005, -.258, () => lz(k, [[0, 0], [.025, .001]], { n: 10, m: 'ink' })); k.at(.035, -.085, -.25, () => { for (const x of [.018, -.018]) beam(k, [x, .06, 0], [x, -.04, -.01], .012, .02, { m: 'metal' }); k.at(0, -.05, -.01, () => lx(k, [[0, -.035], [.012, -.035], [.012, .035], [0, .035]], { n: 8, m: 'metal' })) }); k.at(-.07, .0, -.235, () => box(k, .05, .045, .03, { m: 'metal', b: .006 })) })
    k.at(-.215, 0, -.5, () => { for (const y of [.085, -.085]) k.at(.01, y, 0, () => box(k, .09, .05, .17, { b: .01 })); ly(k, [[0, -.15], [.022, -.15], [.022, .14], [.03, .142], [.03, .165], [0, .167]], { n: 10, m: 'metal' }); k.at(-.02, 0, -.06, () => box(k, .07, .1, .1, { b: .012 })) }); pipe(k, [[-.25, .0, -.56], [-.29, -.01, -.66], [-.31, -.06, -.76], [-.3, -.17, -.83], [-.26, -.24, -.84]], .014, 'main', 8); k.at(-.25, 0, -.55, () => lx(k, [[0, -.03], [.035, -.03], [.035, .02], [0, .02]], { n: 10 }))
  })
  // on top of the right half the cylinder with its rod to the hinge, the saddle of the quadrant on the left
  k.at(-.125, .235, 0, () => { lz(k, [[0, -.42], [.045, -.42], [.05, -.41], [.05, -.1], [0, -.095]], { n: 16, hi: [1] }); lz(k, [[0, -.53], [.012, -.53], [.012, -.42], [0, -.42]], { n: 8, m: 'metal' }); k.at(-.02, -.02, -.53, () => box(k, .06, .05, .07, { b: .008 })); k.at(.01, -.05, -.2, () => box(k, .06, .05, .1, { b: .008 })) }); k.at(.07, .245, -.3, () => { box(k, .1, .08, .11, { b: .008 }); k.at(.0, .01, -.07, () => lz(k, [[0, -.03], [.02, -.03], [.02, .02], [0, .02]], { n: 8, m: 'metal' })) })
  return [0, B, Z]
}

// The 155 mm howitzer M1 on the carriage M1A1 as it stood at Urdaneta on Luzon, January 1945: a fat, plain barrel with a thick and a thin tube lying on it side by side, a long tube under it with an eight-sided nose, all held by one yoke; a coil spring on each side that slants from the yoke up to a tall cheek; two separate shields with wings over the tyres; a toothed jack under the axle that lifts both wheels off the ground; two long box trails with wide spades.
models['us-gun-155mm-m1-towed'] = {
  family: 'us-gun-155mm-m1', real: true, paint: OLIVE,
  build(rig) {
    const { axle: A, pintle: P, pin: T, up: U, hinge: H } = H155, at = v => v.map(x => x * M)
    roll(rig, [[1.045, 0, .62, .345]], wheel155, { steer: 99 })
    rig.add('body', null, k => real(k, () => { k.at(0, A, 0, () => base155(k, A)); k.mirror(s => k.at(H[0], 0, H[1], () => trail155(k, A + .17, s))) }))
    const tur = rig.node(null, at(P)); rig.add('turret', tur, k => real(k, () => k.at(0, A, -P[2], () => saddle155(k))))
    const e = rig.node(tur, at([0, T[1], T[2] - P[2]]), [-U, 0, 0]), dy = A + 1.055 - T[1], dz = -.462 - T[2]; rig.add('turret', e, k => real(k, () => cradle155(k, [dy * Math.cos(U) - dz * Math.sin(U), dz * Math.cos(U) + dy * Math.sin(U)])))
    let m; const g = rig.add('main', e, k => real(k, () => k.moving('recoil', [0, 0, 0], () => { m = barrel155(k) }))); rig.main = { ...g, mouth: [at(m)] }
    // it turns 25 degrees to each side, no more
    rig.tick.push(o => { tur.rotation.y = Math.max(-.43, Math.min(.43, o.aim ?? 0)) })
    return {}
  },
}

// ================================================================ the 90 mm anti-aircraft gun M1
/** The 90 mm gun M1 on its mount M1A1: height of the turning ring, its trunnion, its rise when it is shown, the top and the radius of the platform. */
export const G90 = { ring: .44, pin: [0, 1.23, -.48], up: .6, floor: .285, R: 1.97 }
/** A rim of bolts on a disc that looks along +Z: n of them on the radius r. */
const boltRing = (k, n, r, s = .012, z = 0, m = 'metal') => k.one(() => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2; k.at(Math.cos(a) * r, Math.sin(a) * r, z, () => lz(k, [[s, 0], [s * .85, s], [0, s * 1.1]], { n: 6, m })) } })
/** A round hole in a flat floor, drawn with four triangles only. */
const hole = (k, x, y, z, r) => { const p = i => [x + Math.cos(i * PI / 3) * r, y, z - Math.sin(i * PI / 3) * r]; k.loft([{ y: 0, p: [[0, 0]] }], { m: 'ink', top: false, low: false }); k.quad(p(0), p(1), p(2), p(3), [0, 1, 0]); k.quad(p(3), p(4), p(5), p(0), [0, 1, 0]) }
/** The round perforated platform of the 90 mm gun around its opening, its top at the height y: sixteen sides, four quarters that fold, over a thousand staggered holes, the strips between them where the angle irons sit. */
export function platform90(k, y = G90.floor, R = G90.R) {
  const rim = Array.from({ length: 16 }, (_, i) => { const a = (i + .5) / 16 * PI * 2; return [Math.sin(a) * R, Math.cos(a) * R] })
  // one quarter: between the seams along +Z and +X (front), or behind, where the opening goes round a jack
  const quarter = (sx, sz) => {
    const g = .012, inner = sz > 0 ? [[.74, g], [.74, .32], [.32, .74], [g, .74]] : [[.74, g], [.74, .3], [1.0, .42], [1.0, .7], [.7, 1.0], [.42, 1.0], [.3, .74], [g, .74]]
    const out = [[g, rim[0][1]], ...rim.slice(0, 4), [rim[3][0], g]], P = [...out, ...inner], id = panel(k, P.map(([x, z]) => [sx * x, y, sz * z]), { out: [0, 1, 0], th: .03, inner: 'frame' }).id
    // the holes: staggered rows, none on the seams, the rim and the riveted strips
    const inside = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }, far = (x, z) => P.every((a, i) => { const b = P[(i + 1) % P.length], d = [b[0] - a[0], b[1] - a[1]], l = d[0] ** 2 + d[1] ** 2, t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (z - a[1]) * d[1]) / l)); return Math.hypot(x - a[0] - d[0] * t, z - a[1] - d[1] * t) > .05 })
    const strips = [[.7, .7, 2, 2], [.3, 1.62, 1.62, .3], [.06, 1.28, .5, .86], [1.28, .06, .86, .5]], on = (x, z) => strips.some(([a, b, c, d]) => { const e = [c - a, d - b], l = e[0] ** 2 + e[1] ** 2, t = ((x - a) * e[0] + (z - b) * e[1]) / l; return t > -.02 && t < 1.02 && Math.abs((x - a) * e[1] - (z - b) * e[0]) / Math.sqrt(l) < .035 })
    const p = .078, r = .021; painted(k, id, () => k.one(() => { for (let i = 0, z = .06; z < R; i++, z += p * .87) for (let x = .06 + (i % 2) * p / 2; x < R; x += p) if (inside(x, z) && far(x, z) && !on(x, z)) hole(k, sx * x, y + .0015, sz * z, r) }))
    for (const [a, b, c, d] of strips.slice(0, 2)) k.one(() => { for (let t = .08; t < 1; t += .17) { const x = lerp(a, c, t), z = lerp(b, d, t); if (inside(x, z)) k.at(sx * x, y, sz * z, () => ly(k, [[.009, 0], [0, .006]], { n: 5 })) } })
    // the edge turned down, and two short legs to the ground
    for (let i = 0; i + 1 < out.length; i++) { const [a, b] = [out[i], out[i + 1]]; panel(k, [[sx * a[0], y, sz * a[1]], [sx * b[0], y, sz * b[1]], [sx * b[0], y - .05, sz * b[1]], [sx * a[0], y - .05, sz * a[1]]], { out: [sx * (a[0] + b[0]), 0, sz * (a[1] + b[1])], th: .008, hi: [0] }) }
    for (const a of [.55, 1.02]) k.at(sx * Math.sin(a) * (R - .12), 0, sz * Math.cos(a) * (R - .12), () => ly(k, [[.05, 0], [.05, .012], [.018, .014], [.018, y - .03]], { n: 8 }))
    // the clamp with its wing nut at the seam, the square hole for a hand
    k.at(sx * .55, y + .001, sz * 1.45, () => brick(k, .11, .002, .07, { m: 'ink' }))
  }
  for (const sx of [1, -1]) for (const sz of [1, -1]) quarter(sx, sz)
  for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => { for (const z of [1.0, 1.35, 1.7]) k.at(0, y + .004, z, () => box(k, .03, .014, .15, { b: .004 })); k.at(.1, y - .03, R - .005, () => { lz(k, [[0, 0], [.02, 0], [.02, .045], [0, .05]], { n: 8, m: 'metal' }); k.at(0, 0, .035, () => k.plate([[-.05, -.012], [.05, -.02], [.05, .02], [-.05, .012]], .01, { b: 0, low: true, m: 'metal' }), [PI / 2, 0, 0]) }) }, [0, i * PI / 2, 0])
}
/** One folding outrigger of the 90 mm gun along +Z from the base to 4.65: flat on the ground below, above it slopes down beyond its joint. */
export function outrigger90(k) {
  const w = .135, top = [[.55, .262], [1.9, .262], [2.7, .256], [4.66, .15]]
  side(k, 0, [[.55, .262], [1.9, .262], [2.62, .258], [2.62, .012], [2.45, -.0], [2.2, .03], [.55, .03]], w, { b: .004, hi: [0] }); side(k, 0, [[2.63, .257], [4.66, .15], [4.66, .03], [2.63, .012]], w, { b: .004, hi: [0] })
  for (let i = 0; i < 3; i++) beam(k, [0, top[i][1] + .003, top[i][0]], [0, top[i + 1][1] + .003, top[i + 1][0] - (i === 1 ? .08 : 0)], w + .02, .012, { b: .002 }); beam(k, [0, .016, 2.72], [0, .034, 4.6], w + .018, .01, { b: .002 })
  // the joint: two cheeks with a round knuckle below, a bolt with a ring above
  for (const s of [1, -1]) {
    const x = s * (w / 2 + .008); k.at(x, 0, 0, () => { side(k, 0, [[2.36, .2], [2.56, .25], [2.72, .25], [2.74, .2], [2.52, .0], [2.43, -.0], [2.37, .03]], .014, { b: .004 }); k.at(0, .035, 2.45, () => lx(k, s > 0 ? [[0, 0], [.045, 0], [.045, .022], [.02, .026], [0, .026]] : [[0, -.026], [.02, -.026], [.045, -.022], [.045, 0], [0, 0]], { n: 12, m: 'metal' })); k.at(0, .2, 2.66, () => lx(k, [[0, -.02], [.02, -.02], [.02, .02], [0, .02]], { n: 8, m: 'metal' })) })
    // three grips, one of them long, and a clip
    for (const [a, b, h] of [[2.12, 2.32, .2], [3.3, 3.48, .18], [3.95, 4.55, .125]]) { const q = z => lerp(.257, .15, Math.max(0, z - 2.63) / 2.03) - .262 + h + (z > 2.63 ? .03 : 0), y = z => Math.max(.06, q(z)); pipe(k, [[x - s * .01, y(a), a], [x + s * .045, y(a) - .004, a + .01], [x + s * .045, y(b) - .004, b - .01], [x - s * .01, y(b), b]], .009, 'main', 6) } k.at(x, .14, 3.1, () => box(k, .03, .05, .05, { b: .006 })); k.at(x, .17, 1.72, () => box(k, .03, .04, .07, { b: .005 }))
  }
  // its end: a square plate with a hole, a foot on the ground
  k.at(0, .075, 4.67, () => { box(k, .16, .15, .03, { b: .006 }); k.at(0, .01, .016, () => lz(k, [[.032, 0], [0, .001]], { n: 12, m: 'ink' })) }); k.at(0, .01, 4.58, () => box(k, .2, .018, .2, { b: .004 })); k.at(0, .245, .78, () => { side(k, .05, [[-.16, 0], [.16, 0], [.05, .075], [-.05, .075]], .016); side(k, -.05, [[-.16, 0], [.16, 0], [.05, .075], [-.05, .075]], .016); k.at(0, .045, 0, () => lx(k, [[0, -.085], [.022, -.085], [.022, .085], [0, .085]], { n: 10, m: 'metal' })) })
}
/** The trail of the 90 mm gun along +Z, down in its firing position, with the towing eye; the travelling lock lies folded on it. */
export function trail90(k) {
  const w = .15; side(k, 0, [[.5, .23], [1.38, .225], [1.38, 0], [.5, .0]], .3, { b: .006, hi: [0] }); k.at(.15, .11, .95, () => { lx(k, [[.055, 0], [.055, .008], [.045, .012], [0, .012]], { n: 14 }) }); k.at(-.15, .11, .95, () => lx(k, [[0, -.012], [.045, -.012], [.055, -.008], [.055, 0]], { n: 14 })); for (const s of [1, -1]) k.at(s * .153, .11, 1.18, () => box(k, .012, .18, .3, { b: .004 }))
  // the hinge with its swing bolts
  k.at(0, .12, 1.47, () => { for (const s of [1, -1]) { side(k, s * .11, [[-.1, .1], [.06, .11], [.16, .05], [.16, -.06], [.05, -.12], [-.1, -.12]], .03, { b: .006 }); k.at(s * .15, .04, .02, () => { lz(k, [[0, -.12], [.016, -.12], [.016, .14], [.028, .142], [.028, .17], [0, .172]], { n: 8, m: 'metal' }) }); k.at(s * .15, -.05, .1, () => pipe(k, [[0, 0, -.1], [s * .04, .01, -.08], [s * .04, .01, .1], [0, 0, .12]], .01, 'main', 6)) } lx(k, [[0, -.17], [.03, -.17], [.03, .17], [0, .17]], { n: 12, m: 'metal' }) })
  const T = [[1.55, .25], [3.0, .29], [3.45, .28], [4.72, .22]]; side(k, 0, [...T, [4.72, .085], [3.3, .025], [1.55, .012]], w, { b: .004, hi: [0, 1, 2] }); for (let i = 0; i < 3; i++) beam(k, [0, T[i][1] + .003, T[i][0]], [0, T[i + 1][1] + .003, T[i + 1][0]], w + .025, .012, { b: .002 }); beam(k, [0, .014, 1.6], [0, .024, 3.3], w + .02, .01, { b: .002 }); beam(k, [0, .024, 3.3], [0, .083, 4.7], w + .02, .01, { b: .002 })
  for (const z of [2.38, 2.54]) k.at(0, .285 - (2.9 - z) * .027, z, () => box(k, .17, .05, .05, { b: .006 }))
  // on its sides: the dummy socket of the brake cable with its box, clamps, pins on chains, a bar in clips
  k.at(.075, .16, 1.95, () => { k.at(.03, 0, 0, () => box(k, .06, .075, .26, { b: .008 })); k.at(.045, 0, .15, () => lz(k, [[.026, 0], [.03, .01], [.03, .07], [.022, .075], [0, .075]], { n: 12, hi: [2] })) }); for (const [z, s] of [[2.25, 1], [3.15, 1], [3.5, -1], [3.1, -1], [3.95, 1], [4.1, -1]]) k.at(s * .08, .15, z, () => { box(k, .03, .06, .06, { b: .006 }); lx(k, s > 0 ? [[0, 0], [.018, 0], [.018, .09], [.03, .092], [.03, .105], [0, .106]] : [[0, -.106], [.03, -.105], [.03, -.092], [.018, -.09], [.018, 0], [0, 0]], { n: 8, m: 'metal' }) })
  k.at(-.105, .19, 2.2, () => { lz(k, [[0, -.42], [.02, -.42], [.02, .42], [0, .42]], { n: 8 }); for (const z of [-.25, .25]) k.at(.015, 0, z, () => box(k, .03, .05, .03, { b: .004, m: 'metal' })) })
  // the eye: a cast box with a cross pin, the ring on its stem
  k.at(0, .225, 4.84, () => { box(k, .2, .21, .24, { b: .02 }); k.at(0, -.03, 0, () => lx(k, [[0, -.13], [.045, -.13], [.045, .13], [0, .13]], { n: 14, hi: [1] })); k.at(0, .11, -.03, () => box(k, .05, .04, .07, { b: .01 })); k.at(0, .035, .12, () => { lz(k, [[0, 0], [.05, 0], [.05, .03], [.032, .05], [.03, .15], [0, .15]], { n: 12, hi: [1] }); k.at(0, 0, .2, () => ly(k, [[.035, -.022], [.06, -.026], [.072, 0], [.06, .026], [.035, .022], [.035, -.022]], { n: 18, m: 'metal' })) }); chain(k, [[.06, .03, .13], [.1, -.06, .15], [.06, -.1, .12]], .009) })
  // the travelling lock: two bars full of round holes that lie back from their pin, the fork for the barrel at their end, the brace
  k.at(0, .3, 4.26, () => {
    k.at(0, -.06, 0, () => lx(k, [[0, -.15], [.02, -.15], [.02, .15], [0, .15]], { n: 8, m: 'metal' })); for (const s of [1, -1]) { side(k, s * .125, [[.07, -.07], [.07, .0], [-1.25, .08], [-1.25, .01], [-.05, -.08]], .016, { b: .003 }); k.one(() => { for (const z of [-.2, -.31, -.42, -.53, -.78, -.89, -1.0, -1.11]) { k.at(s * .134, .003 - z * .036, z, () => lx(k, s > 0 ? [[.024, 0], [0, .001]] : [[0, -.001], [.024, 0]], { n: 9, m: 'ink' })) } }) }
    k.at(0, .05, -1.22, () => { box(k, .27, .09, .06, { b: .01 }); k.at(0, .05, 0, () => lz(k, [[.085, -.035], [.1, -.035], [.1, .035], [.085, .035]], { n: 16, a0: 0 })); for (const s of [1, -1]) k.at(s * .12, .06, 0, () => ly(k, [[.014, 0], [.014, .09], [.026, .092], [.026, .11], [0, .112]], { n: 8, m: 'metal' })) }); k.at(0, .035, -.66, () => box(k, .24, .05, .05, { b: .006 })); pipe(k, [[.05, .03, -.62], [.05, .02, -.05]], .014, 'main', 7)
  })
}
/** The base of the 90 mm gun below its ring: the box on the ground, the round pedestal, the two levelling jacks behind it and the screw in front. */
export function base90(k) {
  k.at(0, .09, 0, () => k.loft([{ y: -.09, p: rect(1.1, 1.1, .2) }, { y: .05, p: rect(1.1, 1.1, .2) }, { y: .08, p: rect(1.0, 1.0, .2) }], { m: 'main' })); ly(k, [[.5, .15], [.47, .22], [.44, .3], [.43, .345], [.49, .35], [.5, .36], [.5, .425], [.46, .44], [0, .44]], { n: 32, hi: [5] }); k.one(() => { for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; k.at(Math.sin(a) * .503, .392, Math.cos(a) * .503, () => brick(k, .03, .022, .012, { m: 'metal' }), [0, a, 0]) } })
  k.mirror(() => k.at(0, 0, 0, () => k.at(0, 0, .8, () => {
    // a jack: a cast round box on a bracket, a dial on top, a big nut beside it, its ratchet handle
    k.at(0, .16, -.18, () => box(k, .26, .2, .3, { b: .03 })); ly(k, [[.14, .0], [.15, .12], [.17, .26], [.2, .27], [.2, .31], [.185, .325], [.185, .385], [.17, .4], [0, .4]], { n: 22, hi: [3, 6] }); k.at(0, .4, .02, () => { ly(k, [[.095, 0], [.095, .012], [.05, .016], [.03, .03], [0, .03]], { n: 16, hi: [0] }); k.at(-.11, 0, .07, () => ly(k, [[.045, 0], [.045, .05], [.036, .06], [0, .06]], { n: 6, m: 'metal' })) }); k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; k.at(Math.cos(a) * .165, .4, Math.sin(a) * .165, () => ly(k, [[.011, 0], [0, .011]], { n: 6, m: 'metal' })) } }); pipe(k, [[-.11, .43, .09], [-.25, .45, .2], [-.38, .44, .2]], .013, 'metal', 6)
  }), [0, PI * .75, 0]))
  k.at(0, .36, .56, () => { box(k, .3, .1, .1, { b: .014 }); for (const s of [1, -1]) k.at(s * .11, 0, .05, () => lz(k, [[.03, 0], [.03, .01], [0, .012]], { n: 6, m: 'metal' })); k.at(0, 0, .04, () => { ly(k, [[0, -.12], [.055, -.12], [.055, -.09], [.024, -.085], [.024, .06], [.036, .062], [.036, .09], [0, .092]], { n: 12, m: 'metal' }) }) })
  for (const a of [PI / 2, -PI / 2, PI]) k.at(0, 0, 0, () => k.at(0, .33, .52, () => box(k, .24, .16, .1, { b: .012 })), [0, a, 0])
}
/** A hand wheel of the 90 mm gun in the plane across +Y: rim, three curved flat spokes, a knob that points up. */
const wheel90 = (k, r = .125, a = .3) => { k.lathe([[r - .016, -.005], [r, -.007], [r + .003, 0], [r, .007], [r - .016, .005], [r - .016, -.005]], { n: 24 }); ly(k, [[0, -.02], [.03, -.02], [.03, .014], [0, .018]], { n: 12 }); k.one(() => { for (let i = 0; i < 3; i++) { const b = a + i * PI * 2 / 3, p = (q, t) => [Math.cos(b + t) * r * q, 0, Math.sin(b + t) * r * q]; beam(k, p(.2, 0), p(.58, .3), .03, .008); beam(k, p(.55, .28), p(.93, .2), .026, .008) } }); k.at(Math.cos(a + .7) * (r - .006), .006, Math.sin(a + .7) * (r - .006), () => ly(k, [[.009, 0], [.014, .02], [.014, .07], [0, .076]], { n: 8, m: 'metal' })) }
/** An indicator box of the 90 mm gun on its head with two hand wheels, for remote control: the glass with its two dials looks along +X, the wheels turn about Z. Its foot is at y = 0. */
function indicator90(k) {
  // the head: a cross of gear cases on a post, a wheel before and behind it
  ly(k, [[0, -.2], [.07, -.2], [.07, .0], [.1, .02], [.1, .1], [0, .1]], { n: 14 }); k.at(.13, .1, 0, () => { box(k, .24, .16, .2, { b: .02 }); lz(k, [[0, -.19], [.026, -.19], [.026, -.14], [.075, -.13], [.085, -.1], [.085, .1], [.075, .13], [.026, .14], [.026, .19], [0, .19]], { n: 18, hi: [3, 5] }); for (const s of [1, -1]) k.at(0, 0, s * .2, () => k.at(0, 0, 0, () => wheel90(k, .125, s * .4), [s * PI / 2, 0, 0])) })
  k.at(0, .19, 0, () => box(k, .26, .03, .26, { b: .006 }))
  // the box: rounded at the top and bottom, a thick rim round the glass
  const round = (w, h, r) => [[-w, -h], [w, -h], [w, h], [-w, h]].flatMap(([x, y]) => { const a0 = Math.atan2(y, x), q = Math.round((a0 - PI / 4) / (PI / 2)) * PI / 2; return [0, 1, 2, 3].map(i => { const a = q + i / 3 * PI / 2; return [Math.sign(x) * (w - r) + Math.cos(a) * r, Math.sign(y) * (h - r) + Math.sin(a) * r] }) })
  k.at(.0, .375, 0, () => {
    const face = (m, w, h, r, x, t, hi = []) => k.at(x, 0, 0, () => k.at(0, 0, 0, () => k.plate(round(w, h, r).map(([a, b]) => [-b, a]), t, { b: Math.min(.008, t * .3), m, hi, low: true }), [0, 0, -PI / 2])), id = face('main', .15, .17, .05, -.12, .23); face('main', .158, .178, .055, .1, .022, [2, 6, 10])
    face('ink', .122, .142, .035, .121, .003); k.at(.125, 0, 0, () => { for (const y of [.055, -.06]) { k.at(0, y, .0, () => { lx(k, [[.05, 0], [.05, .004], [.042, .005]], { n: 16, m: 'metal' }); lx(k, [[.04, .001], [0, .0015]], { n: 14, m: 'glass' }); k.at(.003, 0, 0, () => brick(k, .001, .066, .006, { m: 'ink' }), [y * 9, 0, 0]) }) } })
    // the doors in its sides
    for (const s of [1, -1]) k.at(-.02, -.02, s * .152, () => { box(k, .13, .24, .012, { b: .003 }); k.at(.04, .1, s * .008, () => box(k, .03, .012, .01, { b: 0, m: 'metal' })) })
  })
}
/** A seat of the 90 mm gun at [x, y, z] on a bent flat bar that comes down steeply from the point a to [bx, bz] and then runs out flat under it. */
const seat90 = (k, at, a, [bx, bz]) => { const [x, y, z] = at, c = [bx, y - .012, bz]; beam(k, a, [bx, y + .01, bz], .085, .02, { b: .002 }); beam(k, c, [x, y - .012, z], .075, .016, { b: .002 }); k.at(x, y, z, () => ly(k, [[0, -.008], [.15, -.008], [.165, .004], [.155, .016], [.13, .006], [0, .004]], { n: 20, hi: [2] })) }
/** The upper carriage of the 90 mm gun, which turns, y from the ground: the thick ring, two ribbed cheeks, the lying spring cylinder that balances the barrel with the box on it, both gunners' places with their indicators and seats, gear and oil boxes, the fuze setter. */
export function carriage90(k) {
  const Y = G90.ring, [, py, pz] = G90.pin, at = P => P.map(([z, y]) => [z, y + Y])
  ly(k, [[.46, Y], [.53, Y], [.542, Y + .012], [.542, Y + .095], [.532, Y + .105], [0, Y + .105]], { n: 40, hi: [3] }); k.one(() => { for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * PI * 2; k.at(Math.sin(a) * .5, Y + .105, Math.cos(a) * .5, () => ly(k, [[.014, 0], [.012, .012], [0, .015]], { n: 6, m: 'metal' })); k.at(Math.sin(a) * .545, Y + .01, Math.cos(a) * .545, () => brick(k, .02, .02, .012), [0, a, 0]) } }); k.at(.1, Y + .055, .45, () => box(k, .96, .09, .26, { b: .008 })); k.at(.536, Y + .055, .2, () => box(k, .22, .09, .2, { b: .01 }))
  // the cheeks with their ribs; each trunnion cap is a block with cut corners and a big nut
  k.mirror(s => {
    const X = .42; side(k, X, at([[-.41, .1], [-.45, .45], [-.545, .66], [-.6, .74], [-.605, .83], [-.55, .885], [-.44, .885], [-.36, .8], [.09, .6], [.15, .52], [.15, .1]]), .022, { b: .004 })
    const rib = (a, b, w = .06) => beam(k, [X + .01 + w / 2, a[1] + Y, a[0]], [X + .01 + w / 2, b[1] + Y, b[0]], w, .014, { b: .002 }); rib([-.41, .11], [-.45, .45]); rib([-.45, .45], [-.57, .68]); rib([-.36, .8], [.09, .6], .07); rib([-.44, .7], [-.1, .11]); rib([-.44, .45], [-.3, .45]); rib([-.43, .29], [-.21, .29]); rib([-.21, .29], [.05, .6], .05); rib([.14, .11], [.14, .55])
    beam(k, [X - .07, Y + .11, -.42], [X - .07, Y + .66, -.55], .02, .13, { up: [0, 0, 1], b: .003 }); side(k, X - .07, at([[-.5, .1], [-.36, .1], [-.44, .36]]), .02); k.at(X - .03, Y + .6, -.56, () => { box(k, .1, .05, .05, { b: .008 }); k.at(0, -.03, -.03, () => lx(k, [[0, -.06], [.022, -.06], [.022, .06], [0, .06]], { n: 9, m: 'metal' })) })
    k.at(X + .03, py, pz, () => { side(k, .02, [[-.12, -.04], [-.12, .045], [-.05, .12], [.05, .12], [.125, .05], [.125, -.05], [.06, -.12], [-.05, -.12]], .1, { b: .012, hi: [1, 2, 3] }); lx(k, [[.105, .06], [.105, .085], [.09, .1], [.05, .104], [.05, .11], [.036, .112], [.036, .135], [0, .14]], { n: 20, hi: [1] }); k.one(() => { for (const a of [.5, 1.9, 3.6, 5.2]) k.at(.1, Math.cos(a) * .078, Math.sin(a) * .078, () => lx(k, [[.012, 0], [.01, .012], [0, .014]], { n: 6, m: 'metal' })) }) })
  })
  // across: the plate in front, the shelf under the breech that leaves room for the toothed arc, a stay on the ring
  k.at(0, Y + .3, .13, () => box(k, .84, .42, .02, { b: .004 })); k.at(-.16, Y + .44, -.24, () => box(k, .5, .016, .26, { b: .003 })); side(k, -.24, at([[-.47, .105], [-.3, .105], [-.3, .24], [-.36, .26], [-.38, .2]]), .018, { b: .003 }); k.at(-.29, Y + .25, -.34, () => box(k, .12, .014, .1, { b: .003 }))
  k.at(0, Y + .2, .3, () => box(k, .7, .22, .36, { b: .03 })); k.at(-.1, Y + .42, .26, () => box(k, .44, .26, .26, { b: .02 }))
  // the drive that lifts the barrel: a shaft with its pinion between the cheeks
  k.at(0, Y + .2, -.12, () => { lx(k, [[0, -.41], [.035, -.41], [.035, .41], [0, .41]], { n: 12 }); k.at(.19, 0, 0, () => lx(k, [[.0, -.06], [.085, -.06], [.085, .06], [0, .06]], { n: 14, m: 'metal' })) })
  // the cylinder that balances the barrel, left of the middle: in a cradle of plates, its cover with eight bolts and a screw cap
  k.at(.297, .675, 0, () => { lz(k, [[0, .3], [.15, .3], [.15, 1.17], [.166, 1.175], [.166, 1.235], [.15, 1.245], [.06, 1.247], [.06, 1.255], [.055, 1.3], [.03, 1.302], [.03, 1.285], [0, 1.285]], { n: 30, hi: [3, 4] }); k.at(0, 0, 1.245, () => boltRing(k, 8, .125, .013)); k.mirror(() => { panel(k, [[.15, .0, .5], [.15, -.02, .7], [.165, -.16, 1.15], [.165, -.19, 1.15], [.165, -.19, .5]], { out: [1, 0, 0], th: .012 }); panel(k, [[.155, .12, .58], [.155, .12, .68], [.17, -.19, .98], [.17, -.19, .9]], { out: [1, 0, 0], th: .02 }) }); k.at(0, -.18, .8, () => box(k, .33, .02, .7, { b: .004 })); k.at(0, .03, .56, () => box(k, .36, .3, .1, { b: .012 })) })
  k.at(.29, .93, .76, () => { box(k, .24, .17, .3, { b: .012 }); k.at(0, .09, 0, () => box(k, .26, .016, .32, { b: .004 })); for (const z of [-.1, .1]) k.at(.125, -.06, z, () => box(k, .03, .04, .03, { b: .004, m: 'metal' })); k.at(-.0, -.09, 0, () => box(k, .16, .05, .2, { b: .006 })) })
  // the gunner for the side at the left: a thick post, the indicator turned half forward, the seat, a bar for his feet
  k.at(.536, 0, .214, () => { ly(k, [[.1, Y + .1], [.1, Y + .125], [.07, Y + .15], [.062, Y + .17], [.062, 1.25], [.075, 1.26], [.075, 1.3], [0, 1.3]], { n: 18, hi: [1] }); k.at(.0, 1.22, .0, () => indicator90(k), [0, -.47, 0]) }); beam(k, [.5, 1.2, .2], [.43, 1.0, .05], .05, .08); seat90(k, [1.03, .925, .47], [.69, 1.19, .31], [.81, .41])
  pipe(k, [[.58, .8, .25], [.8, .78, .33], [1.02, .76, .4]], .018, 'main', 8); k.at(1.03, .76, .4, () => lx(k, [[0, -.1], [.022, -.1], [.022, .1], [0, .1]], { n: 9, hi: [1] }), [0, -.9, 0]); k.at(.63, 1.5, .03, () => box(k, .05, .12, .05, { b: .008 })); pipe(k, [[.63, 1.45, .03], [.63, 1.25, .02], [.6, 1.1, .05], [.53, .95, .12]], .014, 'main', 7)
  // his foot tray on a long bent tube, and the gear that turns the gun with its spring cover
  pipe(k, [[.44, .78, -.34], [.52, .72, -.3], [.66, .69, -.24], [.9, .685, -.16], [1.16, .68, -.1]], .034, 'main', 9); k.at(1.2, .69, -.09, () => { for (const [x, y, z, a, b, c] of [[0, -.03, 0, .18, .012, .22], [.085, 0, 0, .012, .075, .22], [-.085, 0, 0, .012, .075, .22], [0, 0, .105, .18, .075, .012]]) k.at(x, y, z, () => box(k, a, b, c, { b: .003 })) }, [0, .3, 0])
  k.at(.5, .77, -.04, () => { lx(k, [[0, -.08], [.085, -.08], [.085, .05], [.07, .07], [.045, .075], [.045, .09], [0, .092]], { n: 18, hi: [2] }); ly(k, [[0, -.25], [.045, -.25], [.05, -.2], [.04, -.19], [.05, -.17], [.04, -.16], [.05, -.14], [.04, -.13], [.06, -.1], [.06, .0]], { n: 12 }) })
  // the fuze setter behind him: a horn for the nose of the shell before a narrow gear case with three slots in its side, a dial that looks to the left, hand wheel, crank and lever, a domed motor beside it; under it a shelf on plates
  k.at(.655, .935, -.52, () => box(k, .41, .014, .3, { b: .003 })); side(k, .47, [[-.38, .63], [-.56, .63], [-.68, .928], [-.42, .928], [-.3, .78]], .016, { b: .003 }); for (const z of [-.43, -.6]) panel(k, [[.45, .93, z], [.8, .93, z], [.61, .715, z], [.45, .715, z]], { out: [0, 0, -1], th: .014 }); side(k, .612, [[-.6, .72], [-.6, .928], [-.43, .928], [-.43, .72]], .012, { b: .002 }); k.at(.52, .7, -.5, () => box(k, .24, .05, .24, { b: .006 })); k.at(.665, .985, -.58, () => { ly(k, [[.075, -.045], [.075, -.02], [.055, -.015], [.055, .03], [.07, .034], [.07, .05]], { n: 16, hi: [0] }) })
  k.at(.55, 0, -.47, () => { ly(k, [[.075, .972], [.075, 1.02], [.1, 1.05], [.105, 1.06], [.105, 1.24], [.112, 1.243], [.112, 1.258], [.1, 1.262], [.088, 1.3], [.05, 1.33], [0, 1.338]], { n: 20, hi: [5] }); k.at(.0, 1.16, -.11, () => box(k, .1, .1, .05, { b: .01 })) })
  k.at(.72, 1.185, 0, () => {
    lz(k, [[.05, -.66], [.056, -.79], [.064, -.83], [.092, -.83], [.092, -.812], [.08, -.806], [.07, -.7]], { n: 24, hi: [2] }); lz(k, [[0, -.7], [.056, -.7]].reverse(), { n: 14, m: 'ink' }); k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .3; k.at(Math.cos(a) * .079, Math.sin(a) * .079, -.831, () => brick(k, .012, .012, .008, { m: 'metal' })) } })
    k.at(-.005, -.01, -.685, () => side(k, 0, [[-.05, -.12], [-.06, .07], [-.03, .13], [.05, .14], [.06, -.1], [.03, -.145]], .17, { b: .01 })); k.at(.0, -.015, -.565, () => { box(k, .22, .26, .1, { b: .014 }); k.at(.111, 0, -.01, () => { box(k, .006, .25, .05, { b: 0 }); for (const y of [-.082, 0, .082]) k.at(.004, y, 0, () => brick(k, .002, .066, .032, { m: 'ink' })) }); for (const y of [-.11, .11]) for (const x of [-.09, .09]) k.at(x, y, -.05, () => lz(k, [[0, -.008], [.011, -.006], [.011, 0]], { n: 6, m: 'metal' })) })
    k.at(-.07, -.06, 0, () => lz(k, [[.075, -.52], [.075, -.36], [.06, -.345], [0, -.34]], { n: 14 })); k.at(.0, .0, -.43, () => box(k, .1, .1, .2, { b: .012 }))
    // dial, spindle, wheel, crank, lever
    k.at(-.02, .07, -.4, () => { lx(k, [[.072, -.05], [.072, .05], [.086, .052], [.086, .075], [.07, .08], [.066, .066], [0, .066]], { n: 22, hi: [3] }); lx(k, [[.02, .066], [.02, .078], [0, .08]], { n: 9, m: 'metal' }) })
    k.at(.13, 0, -.5, () => ly(k, [[.03, -.2], [.03, -.14], [.02, -.136], [.02, -.06], [.03, -.056], [.03, -.03], [.02, -.026], [.02, .05], [.034, .054], [.034, .085], [0, .087]], { n: 10 }))
    k.at(.153, -.039, -.385, () => k.at(0, 0, 0, () => { ly(k, [[.056, -.006], [.07, -.006], [.07, .006], [.056, .006], [.056, -.006]], { n: 18 }); for (const a of [0, PI / 2]) k.at(0, 0, 0, () => brick(k, .12, .006, .014), [0, a, 0]); ly(k, [[.014, -.17], [.014, -.01], [.02, .0], [.012, .012], [0, .014]], { n: 8 }); k.at(.062, 0, 0, () => ly(k, [[.008, 0], [.02, .035], [.012, .05], [0, .052]], { n: 8 })) }, [.35, 0, -.95]))
    beam(k, [.165, .03, -.66], [.165, -.16, -.66], .045, .02, { b: .004 }); k.at(.16, -.155, -.66, () => lx(k, [[0, 0], [.016, 0], [.016, .12], [0, .122]], { n: 9, m: 'metal' })); k.at(.12, .03, -.66, () => lx(k, [[0, 0], [.022, 0], [.022, .055], [0, .057]], { n: 9 }))
    k.at(.06, .12, -.67, () => { lx(k, [[0, -.03], [.018, -.03], [.018, .03], [0, .03]], { n: 8, m: 'metal' }); beam(k, [0, 0, 0], [.025, .09, -.01], .024, .012); k.at(.035, .14, -.014, () => k.plate([[-.02, -.055], [.02, -.055], [.026, .03], [.014, .055], [-.014, .055], [-.026, .03]].map(([x, y]) => [x, -y]), .01, { b: 0, low: true }), [PI / 2, 0, 0]) })
  })
  // the gunner for the height at the right: square post on its gear drum, indicator, seat; behind him a flat oil box with a round eye, before him one more box
  k.at(-.5, .71, .01, () => { k.at(-.03, 0, 0, () => lx(k, [[0, -.07], [.1, -.07], [.13, -.055], [.13, .07], [0, .07]], { n: 22, hi: [2] })); k.at(-.045, .0, .12, () => box(k, .13, .27, .14, { b: .02 })); }); k.at(-.52, .9, .1, () => box(k, .2, .05, .26, { b: .008 })); k.at(-.52, 1.04, .1, () => box(k, .07, .26, .07, { b: .008 })); k.at(-.45, 1.17, .1, () => box(k, .12, .06, .09, { b: .01 }))
  k.at(-.53, 1.215, .1, () => indicator90(k), [0, PI, 0]); seat90(k, [-.97, .86, .22], [-.64, 1.2, .2], [-.72, .22]); for (const [y, z] of [[1.3, .02], [1.28, .2]]) pipe(k, [[-.5, y + .05, z], [-.6, y - .1, z - .02], [-.56, y - .25, z], [-.47, y - .42, z + .02]], .012, 'rubber', 6)
  k.at(-.56, .76, -.29, () => { box(k, .13, .31, .37, { b: .022 }); k.at(-.066, 0, 0, () => { lx(k, [[0, -.014], [.03, -.014], [.045, -.01], [.05, 0]], { n: 16, m: 'metal' }); k.at(-.0145, 0, 0, () => lx(k, [[0, -.001], [.026, 0]], { n: 12, m: 'ink' })) }); k.one(() => { for (const y of [.13, -.13]) for (const z of [.16, .05, -.05, -.16]) k.at(-.066, y, z, () => lx(k, [[0, -.009], [.01, 0]], { n: 6, m: 'metal' })) }) }); pipe(k, [[-.56, .9, -.14], [-.6, 1.02, -.08], [-.54, 1.06, .0], [-.5, 1.04, .1]], .022, 'rubber', 7)
  k.at(-.36, .86, .4, () => { box(k, .22, .31, .28, { b: .02 }); k.at(0, .0, .145, () => box(k, .17, .24, .012, { b: .004 })); k.at(0, .175, 0, () => box(k, .18, .05, .22, { b: .008 })) }); k.at(-.3, Y + .12, .4, () => box(k, .3, .03, .34, { b: .005 }))
}
/** What tilts on the 90 mm gun but stays when it jumps, its trunnions at 0 along +Z: two side plates that end in long slender rails, the saddle, the recoil cylinders under the barrel, the hood with its row of holes, the toothed arc. */
export function cradle90(k) {
  const X = .19
  k.mirror(s => {
    side(k, X, [[-.13, -.06], [-.1, .1], [.02, .18], [1.5, .18], [1.5, .03], [1.34, -.04], [.93, -.17], [.62, -.17], [.35, -.1], [.1, -.12]], .026, { b: .005, hi: [2] }); side(k, X, [[1.48, .172], [2.1, .166], [2.585, .125], [2.585, .026], [1.48, .03]], .024, { b: .004, hi: [0, 1, 2] }); k.at(X - .03, .037, 2.05, () => box(k, .05, .012, 1.05, { b: 0 }))
    k.at(X + .012, .0, 0, () => k.one(() => { for (const [z, y] of [[2.3, .1], [2.36, .1], [1.05, .13], [1.2, .06], [.75, .13], [.9, -.05], [1.0, -.1], [.62, .05]]) k.at(0, y, z, () => lx(k, [[.013, 0], [.01, .008], [0, .01]], { n: 6, m: 'metal' })) }))
    beam(k, [X + .03, -.04, .3], [X + .03, -.06, .95], .05, .014); beam(k, [X + .025, .165, .5], [X + .025, .165, 1.02], .025, .012)
    // the block with upright ribs where the rail begins, and the saddle that holds the cylinders
    k.at(X + .03, .1, 1.43, () => { box(k, .05, .2, .12, { b: .006 }); for (const z of [-.05, -.017, .017, .05]) k.at(.03, 0, z, () => box(k, .03, .21, .01, { b: 0 })) }); k.at(X + .022, .11, 1.62, () => { box(k, .024, .21, .2, { b: .004 }); k.one(() => { for (const [y, z] of [[.07, -.06], [.07, .05], [-.06, -.06], [-.05, .06]]) k.at(.012, y, z, () => lx(k, [[.014, 0], [0, .012]], { n: 6, m: 'metal' })) }) })
    for (const z of [1.58, 1.7]) k.at(0, 0, z, () => k.at(0, 0, 0, () => k.plate([[0, .06], [.21, .06], [.215, -.01], [.25, -.1], [.2, -.17], [.1, -.215], [0, -.215]].map(([x, y]) => [x, -y]), .014, { b: 0, low: true }), [PI / 2, 0, 0]))
    // the big cylinders: a collar, a round end with a plug
    k.at(.172, -.137, 0, () => { lz(k, [[0, .42], [.066, .42], [.066, 1.56], [.076, 1.565], [.076, 1.71], [.066, 1.715], [.066, 2.17], [.072, 2.175], [.072, 2.21], [.055, 2.24], [.045, 2.25], [.045, 2.3], [.03, 2.31], [0, 2.31]], { n: 22, hi: [2, 4, 7] }) })
    // the round guard of the breech and the plates with four holes that lean against the tube on top
    const a = [X - .01, .182], b = [.06, .372], n = [b[1] - a[1], a[0] - b[0], 0], q = panel(k, [[a[0], a[1], .5], [b[0], b[1], .5], [b[0], b[1], 1.0], [a[0], a[1], 1.0]], { out: n, th: .012, hi: [1] }); painted(k, q.id, () => { for (let i = 0; i < 4; i++) { const t = .5; put(k, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), .59 + i * .107], n, () => ly(k, [[.033, .0015], [0, .002]], { n: 16, m: 'ink' })) } }); for (const z of [.51, .99]) beam(k, [a[0] + .006, a[1] - .004, z], [b[0] + .006, b[1] + .004, z], .02, .016)
  })
  // tube on top with its rod, flat ends with a rim
  k.at(0, .345, 0, () => { lz(k, [[0, .46], [.06, .46], [.07, .475], [.07, .5], [.062, .505], [.062, .99], [.07, .995], [.07, 1.01], [0, 1.012]], { n: 20, hi: [2, 6] }); k.at(-.02, -.02, 0, () => lz(k, [[0, .99], [.02, .99], [.02, 1.1], [.026, 1.102], [.026, 1.2], [.02, 1.21], [0, 1.21]], { n: 10 })) })
  // the half rings over the barrel, doubled; in front the clamp under it with two ears
  const arc = (r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.cos(t) * r, Math.sin(t) * r] }), half = (z, r0, r1, a, b, t) => k.at(0, .1, z, () => k.at(0, 0, 0, () => k.plate([...arc(r1, a, b), ...arc(r0, b, a)].map(([x, y]) => [x, -y]), t, { b: 0, low: true }), [PI / 2, 0, 0]))
  half(1.56, .165, .215, 0, PI, .014); half(1.72, .165, .215, 0, PI, .014); half(1.64, .165, .18, 0, PI, .15); for (const z of [2.1, 2.2]) half(z, .11, .135, .25, PI - .25, .03); k.at(0, .035, 2.15, () => half(0, .1, .125, PI, PI * 2, .1)); for (const s of [1, -1]) k.at(s * .145, .14, 2.15, () => { box(k, .07, .03, .16, { b: .006 }); for (const z of [-.05, .05]) k.at(0, .015, z, () => ly(k, [[.014, 0], [.012, .02], [0, .024]], { n: 6, m: 'metal' })) })
  side(k, -.165, [[1.86, .15], [1.92, .26], [2.02, .27], [2.06, .2], [2.26, .2], [2.28, .15]], .012, { b: .003 })
  // the thin cylinder in the middle, the cross handle on the right one
  k.at(0, -.17, 0, () => lz(k, [[0, .42], [.05, .42], [.05, 1.98], [.056, 1.985], [.056, 2.06], [.03, 2.09], [.03, 2.14], [0, 2.142]], { n: 16, hi: [3] })); k.at(-.172, -.137, 2.29, () => lx(k, [[0, -.13], [.026, -.13], [.026, -.05], [.034, -.045], [.034, .04], [.02, .045], [.02, .16], [0, .16]], { n: 10, hi: [3] }))
  k.at(0, .0, .91, () => box(k, .34, .03, .78, { b: .004 })); k.at(0, -.15, .55, () => box(k, .3, .1, .2, { b: .012 }))
  // the trunnions with a web under each; the toothed arc, which hangs under the left one
  for (const s of [1, -1]) { lx(k, s > 0 ? [[0, .2], [.085, .2], [.085, .29], [.06, .3], [.06, .44], [0, .44]] : [[0, -.44], [.06, -.44], [.06, -.3], [.085, -.29], [.085, -.2], [0, -.2]], { n: 18 }); side(k, s * .215, [[-.13, .02], [-.14, -.08], [-.06, s > 0 ? -.4 : -.24], [.2, s > 0 ? -.4 : -.24], [.3, -.12], [.1, .04]], .022, { b: .004 }); side(k, s * .3, [[-.13, .0], [-.1, -.12], [.06, -.12], [.1, .03]], .016, { b: .003 }) }
  const sec = (r, a, b, n = 11) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.sin(t) * r, -Math.cos(t) * r] }); side(k, .19, [...sec(.46, -.74, .72), ...sec(.578, -.74, .72).reverse()], .09, { b: .004 }); side(k, .19, [...sec(.47, -.2, .5, 4), [.2, -.3], [-.05, -.3]], .05, { b: .004 }); k.one(() => { for (let i = 0; i < 24; i++) { const t = -.725 + i * .0622; k.at(.19, -Math.cos(t) * .588, Math.sin(t) * .588, () => brick(k, .085, .024, .018, { m: 'metal' }), [-t, 0, 0]) } }); k.at(.19, -Math.cos(-.74) * .5, Math.sin(-.74) * .5 - .01, () => box(k, .11, .08, .05, { b: .01 }), [.74, 0, 0])
  // right: the pointer's arc with teeth and the lever that opens the breech; left: the switch box with its cable
  k.at(-.3, .0, .28, () => { lx(k, [[0, -.02], [.085, -.02], [.09, 0], [.085, .02], [0, .02]], { n: 20 }); k.at(-.022, 0, 0, () => lx(k, [[0, -.001], [.026, 0]], { n: 12, m: 'ink' })) }); beam(k, [-.235, .02, .05], [-.25, .28, .0], .022, .034); k.at(-.25, .3, .0, () => lx(k, [[0, -.05], [.018, -.05], [.018, .05], [0, .05]], { n: 8, m: 'metal' })); k.at(-.26, .09, .2, () => box(k, .1, .12, .14, { b: .01 }))
  k.at(.25, .13, .16, () => { box(k, .08, .09, .13, { b: .01 }); ly(k, [[.03, .04], [.03, .12], [.022, .125], [.022, .19], [.032, .195], [.032, .215], [0, .217]], { n: 10, m: 'metal' }) }); pipe(k, [[.27, .18, .1], [.33, .12, .06], [.35, -.05, .02], [.36, -.2, .05]], .016, 'rubber', 6); for (const s of [1, -1]) panel(k, [[s * .2, .12, .28], [s * .2, .05, .02], [s * .33, -.02, .0], [s * .33, .02, .2]], { out: [s, 1, 0], th: .012 })
}
/** What jumps back on the 90 mm gun, its trunnions at 0: barrel, and the heavy casing of the breech with the slot for loading in its rear half. Returns the muzzle. */
export function barrel90(k) {
  const B = .062, Z = 4.75; k.at(0, B, 0, () => { lz(k, [[.118, .45], [.118, 1.2], [.112, 1.55], [.1, 1.56], [.092, 2.25], [.086, 2.7], [.071, 4.72], [.069, Z], [.047, Z], [.0455, Z - .01], [.0455, Z - .4], [0, Z - .4]], { n: 26, hi: [6] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(Math.cos(a) * .0447, Math.sin(a) * .0447, Z - .12, () => brick(k, .003, .006, .22, { m: 'ink' }), [0, 0, a]) } }); lz(k, [[0, .237], [.06, .237]].reverse(), { n: 18, m: 'ink' }); lz(k, [[.06, .236], [.072, .236]].reverse(), { n: 18, m: 'metal' }) })
  // the casing of the breech, one closed block: flat on top, its rear shoulder slopes down and is open in the middle, where a round trough leads the shell in; below it a round chin
  const ell = (rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.cos(t) * rx, B + Math.sin(t) * ry] }), slab = (z, t, P, b) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), t, { b, low: true }), [PI / 2, 0, 0])
  k.one(() => { for (const s of [1, -1]) side(k, s * .1245, [[.49, .32], [.252, .32], [.05, .252], [.036, .236], [-.004, .112], [.03, .03], [.49, .03]], .063, { b: .012, hi: [1] }); k.at(0, .2, .37, () => box(k, .2, .24, .24, { b: 0 })) })
  slab(-.03, .27, [...ell(.15, .187, PI, PI * 2, 12), [.15, .11], [.09, .11], ...ell(.088, .09, 0, -PI, 8), [-.09, .11], [-.15, .11]], .014); slab(.24, .24, [...ell(.15, .187, PI, PI * 2, 12), [.15, .11], [-.15, .11]], .01)
  k.at(0, .325, .44, () => lz(k, [[0, -.02], [.078, -.02], [.082, 0], [.078, .05], [0, .05]], { n: 16 })); k.at(-.05, .255, .05, () => box(k, .02, .04, .05, { b: .006 })); k.at(-.075, -.11, .0, () => { box(k, .05, .03, .05, { b: .006 }); ly(k, [[0, -.05], [.01, -.05], [.01, .05], [.018, .052], [.018, .066], [0, .068]], { n: 7, m: 'metal' }) })
  return [0, B, Z]
}

// The 90 mm gun M1 on its mobile mount M1A1 as the 3rd Defense Battalion set it up at Cape Torokina on Bougainville, November 1943: a very long smooth barrel between two slender rails, a hood with a row of four round holes behind it, three cylinders under it; a thick cylinder that lies in front of the pedestal; a gunner's place with a glass box and two hand wheels on each side; no shield; round it a platform of sixteen sides full of round holes, and four long outriggers flat on the ground.
models['us-gun-90mm-m1-aa'] = {
  family: 'us-gun-90mm-m1', real: true, paint: OLIVE,
  build(rig) {
    const at = v => v.map(x => x * M)
    rig.add('body', null, k => real(k, () => { base90(k); platform90(k); trail90(k); for (const a of [PI / 2, -PI / 2, PI]) k.at(0, 0, 0, () => outrigger90(k), [0, a, 0]) }))
    const tur = rig.node(null, [0, 0, 0]), e = rig.node(tur, at(G90.pin), [-G90.up, 0, 0]); rig.add('turret', tur, k => real(k, () => carriage90(k))); rig.add('turret', e, k => real(k, () => cradle90(k)))
    let m; const g = rig.add('main', e, k => real(k, () => k.moving('recoil', [0, 0, 0], () => { m = barrel90(k) }))); rig.main = { ...g, mouth: [at(m)] }
    return { tur }
  },
}
