// The heavy motorcycle of the German army with its sidecar: BMW R75. The machine and the car are drawn each around its own middle line, so other combinations can use them.
import { SLOTS, rect } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'
import { form, hide } from '../../beasts.js'
import { M, beam, box, brick, headlamp, mg34, panel, put, real, roll, stencil } from './rolling.js'
import { arcNumber, kradmelder, rider, wheelGuard } from './de-kettenkrad.js'
import { coats } from './people.js'

export const models = {}
const PI = Math.PI
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 14, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A tube along points, with fewer corners than the one of rolling.js: there are many of them here. */
const pipe = (k, pts, r, m = 'main', n = 6) => k.tube(pts, r, { m, n, step: 2 })
/** In metres, z = 0 is the middle of the whole. bike, car: how far their middle lines lie to the left; front, rear, side: where the wheels stand. */
const AT = { bike: .43, car: -.29, front: .8, rear: -.645, side: -.55, wheel: -.77, r: .335, w: .12 }

// ================================================================ the wheel
/** A fat tyre with two staggered rows of blocks. */
const fat = (k, r, w, rim) => {
  const h = w / 2, R = r * .968; k.one(() => {
    lx(k, [[r * rim, -h * .7], [r * .8, -h * .98], [r * .92, -h * .9], [R, -h * .55], [R, h * .55], [r * .92, h * .9], [r * .8, h * .98], [r * rim, h * .7]], { m: 'rubber', soft: true, n: 22 })
    for (const s of [1, -1]) ring(18, a => { const da = .095, at = (x, q, t) => [x, Math.cos(a + t) * q, Math.sin(a + t) * q], P = [[s * h * .06, r], [s * h * .62, r * .997], [s * h * .99, r * .885]]; for (let i = 0; i < 2; i++) { const [p, q] = [P[i], P[i + 1]], n = i ? unit([s * .8, Math.cos(a) * .6, Math.sin(a) * .6]) : [0, Math.cos(a), Math.sin(a)], A = [at(...p, -da), at(...q, -da), at(...q, da), at(...p, da)]; k.quad(...(s > 0 ? [...A].reverse() : A), n) }
      for (const t of [-da, da]) { const n = [0, -Math.sin(a) * Math.sign(t), Math.cos(a) * Math.sign(t)], A = [at(P[0][0], r, t), at(P[1][0], P[1][1], t), at(P[2][0], P[2][1], t), at(P[1][0], R * .985, t)]; k.quad(...((s > 0) === (t > 0) ? A : [...A].reverse()), n) } }, s > 0 ? 0 : PI / 18)
  })
}
/** A wheel with wire spokes: a fat tyre with blocks, a deep rim, thin wires that cross, the wide drum of the brake. One can see through it. */
export function wireWheel(k, r, w) {
  const q = r * .675, h = w / 2, d = r * .36; fat(k, r, w, .66)
  lx(k, [[q * 1.03, h * .72], [q * .97, h * .78], [q * .92, h * .25], [q * .92, -h * .25], [q * .97, -h * .78], [q * 1.03, -h * .72]], { n: 20, hi: [0] })
  lx(k, [[0, -h * .8], [d * .3, -h * .8], [d * .36, -h * .52], [d, -h * .45], [d, h * .42], [d * .92, h * .5], [d * .46, h * .52], [d * .4, h * .8], [d * .18, h * .84], [d * .16, h * 1.15], [0, h * 1.17]], { n: 14, hi: [4] })
  // the wires have no ink line, or the wheel would be black
  k.clear(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { m: 'main', top: false, low: false }); k.s = SLOTS.indexOf('main')
    for (const s of [1, -1]) ring(16, (a, i) => { const e = a + (i % 2 ? .42 : -.42), p = [s * h * .46, Math.cos(a) * d * .98, Math.sin(a) * d * .98], t = [s * h * .1, Math.cos(e) * q * .93, Math.sin(e) * q * .93], u = unit([0, p[2] - t[2], t[1] - p[1]]).map(v => v * .0032), A = [add(p, u), add(p, u, -1), add(t, u, -1), add(t, u)]; for (const f of [1, -1]) k.quad(...(f > 0 ? A : [...A].reverse()), [f, 0, 0]) }, s > 0 ? 0 : .17)
  }, { cells: 0, full: .95 })
}

/** Legs that vanish under the cowl: only the cloth below the knee, without boots. */
const hidden = L => ({ ...L, shin: k => k.lathe([[.3, .12], [.42, 0], [.42, -.5], [.36, -1.3], [.3, -2.2]].reverse(), { m: 'panel', n: 11, soft: true }) })

// ================================================================ the machine, its middle line at x = 0
/** The engine: a smooth block along the frame, two cylinders with fins that stand out sideways, their heads, carburettors behind them, the pipes. */
function engine(k) {
  k.loft([{ y: .22, p: rect(.2, .4, .05) }, { y: .27, p: rect(.25, .46, .06) }, { y: .46, p: rect(.24, .44, .06) }, { y: .56, p: rect(.17, .36, .05) }, { y: .59, p: rect(.12, .28, .04), hi: true }].map(q => ({ ...q, p: q.p.map(([x, z]) => [x, z + .08]) })), { m: 'metal' })
  k.at(0, .43, .3, () => k.lathe([[.085, 0], [.085, .03], [.07, .05], [0, .052]], { axis: 'z', m: 'metal', n: 16, hi: [1] })); k.at(0, .38, -.22, () => k.lathe([[.1, .1], [.1, 0], [.075, -.08], [.05, -.16], [0, -.16]].reverse(), { axis: 'z', m: 'metal', n: 14 }))
  k.mirror(() => {
    k.at(0, .4, .13, () => {
      lx(k, [[.055, .11], ...Array.from({ length: 6 }, (_, i) => [[.058, .124 + i * .02], [.079, .132 + i * .02], [.079, .138 + i * .02]]).flat(), [.058, .244]], { m: 'metal', n: 11 })
      // the head with its fins and the two halves of the cover
      k.at(.285, 0, 0, () => k.box(.075, .15, .16, { m: 'metal', b: .022 })); k.one(() => { for (let i = 0; i < 3; i++) k.at(.262 + i * .019, 0, 0, () => brick(k, .006, .168, .176, { m: 'metal' })) }); for (const z of [.038, -.038]) k.at(.335, 0, z, () => k.box(.045, .125, .062, { m: 'metal', b: .02 }))
    }, [0, 0, .04])
    k.at(.17, .47, -.03, () => { box(k, .05, .08, .06, { m: 'metal', b: .01 }); k.at(0, .06, 0, () => k.lathe([[.018, 0], [.018, .03], [0, .034]], { m: 'metal', n: 8 })) }); pipe(k, [[.17, .47, -.06], [.13, .5, -.14], [.06, .5, -.2]], .022, 'frame', 7)
    pipe(k, [[.27, .35, .2], [.26, .27, .27], [.2, .215, .25], [.13, .2, .12], [.12, .2, -.1]], .022, 'frame', 7)
  })
  pipe(k, [[-.12, .2, -.1], [-.14, .24, -.3], [-.16, .4, -.42]], .022, 'frame', 7)
}
/** The silencer: it lies high at the right, under a shield with holes. */
const silencer = k => put(k, [-.17, .42, -.42], unit([-.05, .3, -1]), () => { k.lathe([[.025, -.02], [.05, .02], [.055, .05], [.055, .4], [.045, .44], [.02, .46], [.02, .52], [0, .52]], { m: 'frame', n: 10 }); k.lathe([[.062, .08], [.066, .085], [.066, .37], [.062, .375]], { m: 'main', n: 12, hi: [1] }); k.one(() => { for (let i = 0; i < 5; i++) for (const a of [-2.2, -1.5, -.8]) k.at(Math.sin(a) * .0665, .12 + i * .055, Math.cos(a) * .0665, () => k.at(0, 0, 0, () => brick(k, .02, .024, .003, { m: 'ink' }), [0, a, 0])) }) }, [-1, 0, 0])
/** A saddle of rubber on its springs. */
const saddle = (k, y, z, back = .17) => k.at(0, y, z, () => { k.loft([{ y: -.03, p: [[-.035, .17], [.035, .17], [.06, .02], [.13, -.06], [.12, -back], [-.12, -back], [-.13, -.06], [-.06, .02]] }, { y: .015, p: [[-.04, .175], [.04, .175], [.07, .02], [.14, -.06], [.13, -back], [-.13, -back], [-.14, -.06], [-.07, .02]] }, { y: .032, p: [[-.025, .16], [.025, .16], [.05, .02], [.115, -.06], [.105, -back + .015], [-.105, -back + .015], [-.115, -.06], [-.05, .02]], hi: true }], { m: 'rubber' }); for (const s of [1, -1]) k.at(s * .07, -.1, -.1, () => k.lathe(Array.from({ length: 6 }, (_, i) => [i % 2 ? .026 : .017, i / 5 * .075]), { n: 6, m: 'metal' })) })
/** The BMW R75: frame of tubes, tank like a drop with a dome on it, long telescopic fork, wide bars, two saddles, guards with stays, a bag of sheet steel at the left. no: its numbers. */
export function r75(k, { no = ['WH', '12957'], mask = false } = {}) {
  const F = AT.front, B = AT.rear, r = AT.r
  engine(k); silencer(k)
  k.mirror(() => {
    // the frame: a cradle, the tubes up to the saddle, the rear fork
    pipe(k, [[.02, .8, .42], [.07, .6, .42], [.1, .3, .36], [.1, .22, .22], [.1, .21, -.2], [.1, .25, -.34]], .017, 'main', 5); pipe(k, [[.1, .25, -.34], [.1, .33, -.5], [.095, r, B]], .017, 'main', 5); pipe(k, [[.03, .74, -.12], [.08, .68, -.3], [.1, .52, -.5], [.1, r + .02, B]], .016, 'main', 5); pipe(k, [[.1, .25, -.32], [.09, .5, -.32], [.07, .7, -.3]], .015, 'main', 5)
    // rests for the feet, the stays of the rear guard with the rack
    pipe(k, [[.1, .25, -.12], [.2, .25, -.12]], .012, 'main', 6); k.at(.17, .25, -.12, () => lx(k, [[.018, 0], [.018, .1], [0, .1]], { m: 'rubber', n: 7 })); pipe(k, [[.1, r, B], [.1, .62, B - .06], [.09, .74, B]], .009, 'main', 5); pipe(k, [[.1, r, B - .02], [.095, .52, B - .33], [.08, .6, B - .37]], .009, 'main', 5)
    beam(k, [.07, .75, -.44], [.09, .75, -.8], .022, .018)
    // the fork: thick tubes above, thin ones below, the clamps
    const a = [.09, .99, .455], b = [.09, r - .005, F + .005], l = Math.hypot(...sub(a, b)); put(k, b, unit(sub(a, b)), () => k.lathe([[0, -.035], [.02, -.035], [.024, -.02], [.024, l * .36], [.03, l * .37], [.03, l * .41], [.034, l * .42], [.036, l * .97], [.028, l], [0, l]], { n: 10, hi: [4] })); k.at(.1, r, F, () => lx(k, [[.022, 0], [.022, .025], [.012, .03], [.012, .05], [0, .052]], { n: 8, m: 'metal' }))
    // the wide bars
    pipe(k, [[0, 1.0, .44], [.09, 1.01, .44], [.2, 1.05, .39], [.31, 1.055, .27], [.39, 1.04, .15]], .0125, 'main', 7); pipe(k, [[.337, 1.05, .235], [.405, 1.035, .115]], .02, 'rubber', 8); pipe(k, [[.3, 1.045, .31], [.375, 1.05, .25], [.425, 1.035, .13]], .007, 'metal', 5)
    pipe(k, [[.105, r + .02, F + .01], [.082, r + Math.cos(.72) * .37, F + Math.sin(.72) * .37]], .007, 'main', 5); pipe(k, [[.105, r + .01, F - .01], [.082, r + Math.cos(-1.5) * .345, F + Math.sin(-1.5) * .345]], .007, 'main', 5)
    // the knee rubber on the tank
    put(k, [.152, .775, .02], [1, .1, -.12], () => k.loft([{ y: -.01, p: rect(.12, .08, .035) }, { y: .012, p: rect(.115, .075, .035) }, { y: .02, p: rect(.09, .05, .02), hi: true }], { m: 'rubber' }), [0, 1, 0])
  })
  const T = [[-.17, .795, .035, .03, .03], [-.13, .79, .075, .06, .065], [-.05, .785, .122, .088, .1], [.06, .785, .152, .102, .125], [.18, .785, .158, .108, .135], [.29, .79, .135, .1, .115], [.37, .8, .085, .075, .07], [.41, .81, .03, .03, .03]]; hide(k, form(T.map(([z, y, w, u, d]) => [0, y, z, w, u, d, 2.3]), [0, 1, 0]), { m: 'main', n: 16, seg: 1.5 })
  k.at(0, .885, .2, () => { k.lathe([[.1, 0], [.1, .012], [.092, .016], [.088, .045], [.07, .075], [.035, .09], [0, .093]], { n: 18, hi: [1] }) }); k.at(.0, .885, .02, () => k.lathe([[.032, 0], [.032, .014], [0, .02]], { n: 10, m: 'metal' }))
  for (const y of [.985, .82]) k.at(0, y, lerp(F, .455, (y - r) / (.99 - r)) - .01, () => box(k, .24, .035, .075, { b: .01 })); pipe(k, [[0, .76, .445], [0, 1.0, .4]], .03, 'main', 8)
  k.at(0, .9, .6, () => headlamp(k, .1, { mask })); for (const s of [1, -1]) beam(k, [s * .095, .9, .59], [s * .1, .9, .5], .012, .04, { b: 0 })
  wheelGuard(k, { z: F, y: r, r: .378, half: .072, a0: .8, a1: -1.75, lip: .045 }); arcNumber(k, no.join(''), { z: F, y: r, r: .378, a0: .62, a1: -.16 }); pipe(k, [[.075, .6, F + .24], [.078, .62, F + .33], [.05, .6, F + .37], [-.05, .6, F + .37], [-.078, .62, F + .33], [-.075, .6, F + .24]], .008, 'main', 5)
  wheelGuard(k, { z: B, y: r, r: .378, half: .078, a0: .95, a1: -1.75, lip: .055 })
  saddle(k, .79, -.24); k.at(0, .73, -.63, () => box(k, .15, .03, .3, { b: .006 })); saddle(k, .855, -.62, .16); pipe(k, [[-.09, .86, -.49], [-.09, .93, -.47], [.09, .93, -.47], [.09, .86, -.49]], .011, 'frame', 6)
  // the tail: lamp and number
  const g = a => [0, r + Math.cos(a) * .385, B + Math.sin(a) * .385], up = a => [0, Math.cos(a), Math.sin(a)]; put(k, g(-1.05), up(-1.05), () => k.lathe([[.034, 0], [.034, .02], [0, .03]], { n: 10, m: 'metal' })); k.at(0, .4, B - .415, () => { const o = [[-.1, -.085], [.1, -.085], [.1, .04], [.06, .085], [-.06, .085], [-.1, .04]]; put(k, [0, 0, 0], [0, .1, -1], () => { k.loft([{ y: 0, p: o }, { y: .008, p: o }], { m: 'accent' }); const id = k.piece; k.at(0, .01, .038, () => stencil(k, no[0], .05, { m: 'ink', on: id })); k.at(0, .01, -.036, () => stencil(k, no[1], .05, { m: 'ink', on: id })) }) })
  bag(k, [.2, .44, -.72])
}
/** A box of sheet steel with a lid, a handle and two catches: they hang beside the rear wheel and on the nose of the sidecar. at: the middle of its foot, its broad side looks to the left. */
export function bag(k, at, { w = .125, h = .32, l = .33, m = 'main' } = {}) { k.at(...at, () => { k.at(0, h * .42, 0, () => box(k, w, h * .84, l, { m, b: .012 })); k.at(0, h * .92, 0, () => box(k, w + .012, h * .16, l + .012, { m, b: .012 })); pipe(k, [[0, h, -.06], [0, h + .035, -.05], [0, h + .035, .05], [0, h, .06]], .009, 'frame', 5); for (const z of [-l * .28, l * .28]) k.at(w / 2 + .004, h * .84, z, () => box(k, .014, .07, .025, { m: 'metal', b: .003 })) }) }

// ================================================================ the sidecar, its middle line at x = 0, on the right of the machine
/** The sidecar: a blunt round nose, open at the outer side so that the man can step in, a box behind his back that falls to the tail with the spare wheel on it; its wheel under a round guard, tubes to the machine. x: where its wheel stands, bags: the box between it and the machine. */
export function sidecar(k, { x = AT.wheel - AT.car, z = AT.side, bags = true } = {}) {
  const body = (L, o = {}) => hide(k, form(L.map(([z, y, w, u, d, e = 3.2]) => [0, y, z, w, u, d, e]), [0, 1, 0]), { m: 'main', n: 20, seg: 1.4, ...o })
  body([[.478, .51, .04, .04, .05, 2.4], [.47, .51, .11, .09, .11, 2.6], [.44, .51, .175, .14, .16, 2.8], [.36, .51, .225, .175, .2], [.22, .51, .252, .195, .215], [.05, .51, .262, .21, .22]])
  // the dark opening, the rim of the cowl with its rail
  panel(k, [[-.235, .31, .049], [.235, .31, .049], [.255, .42, .049], [.255, .62, .049], [.2, .705, .049], [-.2, .705, .049], [-.255, .62, .049], [-.255, .42, .049]], { out: [0, 0, -1], m: 'frame', th: .004 })
  pipe(k, [[-.17, .7, .17], [-.17, .75, .15], [.17, .75, .15], [.17, .7, .17]], .01, 'main', 6)
  // the box behind
  body([[-.715, .55, .262, .31, .2, 4], [-.72, .55, .264, .315, .205, 4], [-.9, .55, .262, .265, .19, 4], [-1.14, .55, .25, .195, .155, 4], [-1.21, .55, .22, .155, .12, 3.6], [-1.23, .55, .12, .08, .06, 3]])
  put(k, [0, .56, -1.215], [0, .1, -1], () => { k.loft([{ y: 0, p: rect(.34, .2, .02) }, { y: .012, p: rect(.33, .19, .02), hi: true }], {}); for (const s of [1, -1]) k.at(s * .1, .015, .09, () => box(k, .035, .02, .05, { m: 'metal', b: .004 })) })
  // floor, the wall to the machine with its rounded top, the sill at the outer side
  const s1 = [[.262, .31, .06], [.262, .7, .06], [.262, .66, -.1], [.262, .66, -.4], [.262, .74, -.6], [.262, .84, -.73], [.262, .36, -.73]]; panel(k, s1, { out: [1, 0, 0], inner: 'frame', th: .02 }); for (let i = 1; i < 5; i++) beam(k, s1[i], s1[i + 1], .026, .022, { b: 0 })
  panel(k, [[-.262, .3, .06], [-.262, .52, .06], [-.262, .43, .01], [-.262, .42, -.5], [-.262, .55, -.6], [-.262, .84, -.73], [-.262, .36, -.73]], { out: [-1, 0, 0], inner: 'frame', th: .02 }); for (const [a, b] of [[[-.262, .43, .01], [-.262, .42, -.5]], [[-.262, .52, .06], [-.262, .43, .01]], [[-.262, .42, -.5], [-.262, .55, -.6]], [[-.262, .55, -.6], [-.262, .84, -.73]]]) beam(k, a, b, .026, .022, { b: 0 })
  panel(k, [[.262, .32, .06], [-.262, .32, .06], [-.262, .36, -.73], [.262, .36, -.73]], { out: [0, 1, 0], m: 'frame', inner: 'main' })
  k.at(0, .42, -.52, () => box(k, .42, .09, .36, { m: 'frame', b: .02 })); k.at(0, .64, -.69, () => box(k, .42, .36, .05, { m: 'frame', b: .02 }), [-.12, 0, 0])
  // the tubes below, the arm to the wheel, the links to the machine
  const y = .26; pipe(k, [[-.2, y, .3], [-.2, y, -.75]], .02, 'main', 7); pipe(k, [[.2, y, .34], [.2, y, -.78]], .02, 'main', 7); pipe(k, [[-.2, y, .02], [-.33, y, -.02], [-.33, y, -.3], [-.2, y, -.42]], .015, 'main', 6); pipe(k, [[x + .06, .335, z], [-.2, .3, z - .02], [.55, .31, z - .06], [.68, .335, AT.rear]], .026, 'main', 8); for (const d of [[[.2, y, .3], [.45, .28, .36], [.62, .3, .34]], [[.2, .28, -.3], [.4, .45, -.32], [.64, .66, -.28]], [[.24, .6, .2], [.45, .7, .3], [.68, .74, .36]]]) pipe(k, d, .015, 'main', 6)
  // the guard of its wheel with lamp and stays
  k.at(x, 0, 0, () => { wheelGuard(k, { z, y: AT.r, r: .382, half: .082, a0: 1.4, a1: -1.35, lip: .07 }); k.at(-.02, AT.r + .325, z + .245, () => { k.lathe([[0, -.09], [.022, -.07], [.034, -.02], [.034, .012], [.028, .016]], { axis: 'z', n: 10 }); k.lathe([[.029, .014], [0, .02]], { axis: 'z', n: 10, m: 'glass' }) }, [-.15, 0, 0]); put(k, [0, AT.r + Math.cos(-1.1) * .386, z + Math.sin(-1.1) * .386], [0, Math.cos(1.1), -Math.sin(1.1)], () => k.lathe([[.024, 0], [.024, .014], [0, .02]], { n: 10, m: 'metal' })) }); beam(k, [x + .08, .6, z + .24], [-.255, .56, z + .1], .02, .03); beam(k, [x + .08, .6, z - .24], [-.255, .56, z - .25], .02, .03)
  // the spare wheel on the slope of the tail, a rolled tent sheet on it
  put(k, [0, .875, -.96], unit([0, 1, -.22]), () => { k.at(0, 0, 0, () => wireWheel(k, AT.r, AT.w), [0, 0, PI / 2]); k.at(0, .09, .06, () => { lx(k, [[0, -.21], [.05, -.21], [.062, -.19], [.065, 0], [.062, .19], [.05, .21], [0, .21]], { m: 'panel', n: 12 }); k.one(() => { for (const x of [-.12, .12]) lx(k, [[.066, x - .012], [.069, x - .01], [.069, x + .01], [.066, x + .012]], { m: 'frame', n: 12 }) }) }) }); k.at(0, .79, -.96, () => k.lathe([[.05, -.06], [.05, .05], [0, .05]], { n: 10, m: 'main' }))
  if (bags) bag(k, [.305, .37, .33], { w: .11, l: .27 })
}
/** The post for the machine gun on the cowl. Its fork is at y = .9, z = .16. */
const post = k => { k.at(0, .7, .13, () => box(k, .16, .03, .13, { b: .006 })); for (const s of [1, -1]) panel(k, [[s * .03, .7, .06], [s * .03, .7, .2], [s * .025, .8, .16], [s * .025, .8, .1]], { out: [s, 0, 0], th: .012 }); k.at(0, .78, .13, () => k.lathe([[.028, 0], [.028, .03], [.016, .04], [.016, .13], [0, .13]], { n: 10, m: 'metal' })) }

// BMW R75: a heavy motorcycle with two finned cylinders that stand out left and right, fat tyres on wire spokes and, at its right, a sidecar with a blunt round nose, a machine gun on a post, bags of sheet steel and the spare wheel on its tail; two men in long rubber coats.
const GREY = { main: '#646c73', frame: '#38342f', trim: '#c08a69', panel: '#5d6652', metal: '#9b9a94', rubber: '#2c2a28', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#d6e4df' }
models['de-motorcycle-bmw-r75-sidecar'] = {
  family: 'de-motorcycle', real: true, paint: GREY, paints: { dak: { main: '#c9ae7c', panel: '#7f7b58', metal: '#96928a' } },
  build(rig) {
    const bike = rig.node(null, [AT.bike * M, 0, 0]), car = rig.node(null, [AT.car * M, 0, 0]), W = [AT.r, AT.w], coat = coats.greatcoat({ m: 'panel', stud: 'frame', fat: .06 })
    roll(rig, [[0, AT.front, ...W], [0, AT.rear, ...W]], wireWheel, { node: bike, steer: 9 }); roll(rig, [[0, AT.side, ...W]], (k, r, w) => k.at(0, 0, 0, () => wireWheel(k, r, w), [0, 0, 0], [-1, 1, 1]), { node: rig.node(null, [AT.wheel * M, 0, 0]), steer: 9 })
    rig.add('body', bike, k => real(k, () => { r75(k); rider(k, kradmelder({ coat, steel: 'main', at: [0, .905, -.27], lean: .3, nod: .02, hands: [1, -1].map(s => ({ at: [s * .372, 1.045, .175], bar: [-s * .5, 0, s * .87], back: [s * .2, 1, -.1], elbow: [s, -.5, -.4] })), feet: [1, -1].map(s => ({ at: [s * .235, .355, -.16], toe: [s * .1, -.1, 1], knee: [s * .35, .4, 1] })) })) }))
    rig.add('body', car, k => real(k, () => { sidecar(k); post(k) }))
    // the gun turns with the man behind it
    const tur = rig.node(car, [0, .55 * M, -.45 * M]), up = -.1, G = [-.03, .4, .6]
    rig.add('turret', tur, k => real(k, () => k.at(0, -.55, .45, () => (o => rider(k, { ...o, legs: hidden(o.legs) }))(kradmelder({ coat, steel: 'main', at: [.02, .575, -.5], lean: .02, look: -.08, nod: .06, hands: [{ at: [.03, .89, .0], bar: [-.3, .2, 1], back: [1, .1, 0], elbow: [1, -.8, 0] }, { at: [-.03, .86, -.06], bar: [0, 1, .2], back: [-1, 0, 0], elbow: [-1, -.7, -.3] }], feet: [1, -1].map(s => ({ at: [s * .13, .43, .1], shoe: false, knee: [s * .1, 1, .6] })) })))))
    const g = rig.add('main', tur, k => real(k, () => k.at(...G, () => mg34(k, { drum: true }), [up, 0, 0])))
    rig.main = { ...g, mouth: [[G[0] * M, (G[1] + .078) * M, (G[2] + .776) * M]] }
    return { tur }
  },
}
