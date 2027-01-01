// German towed guns, ready to fire: the trails open, nobody behind them yet.
import { begin, coat, patches } from './armour.js'
import { SLOTS } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { M, beam, bent, bigBrake, box, breech, gunShield, gunSight, gunTube, handWheel, panel, pipe, plain, put, real, ringed, rivets, roll, slideTrough, tire, trail, wheelLooks } from './rolling.js'

export const models = {}
/** Runs fn at the end of a split trail drawn with trail(k, at, l, open, { y1 }): +Z runs on along the trail, +X is the side where the other trail lies when they are closed. */
const trailEnd = (k, at, l, open, y1, fn) => k.at(...at, () => k.at(0, 0, l, fn), [Math.asin((at[1] - y1) / l), Math.PI - open, 0])
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const camoOf = (u, seed) => (u.army === 'dak' ? [] : [patches({ size: 1.2, cover: .36, seed, long: 1.2, m: 'panel' }), patches({ size: 1.0, cover: .3, seed: seed + 12, long: 1.1, m: 'trim' })])

// 7.5 cm Pak 40: low and heavy, a long barrel with a fat two-chamber brake, a shield of flat plates in two layers that sweep back, a second one hinged below it, spoked wheels on hard rubber, two long tube trails.
models['de-pak-40-75mm'] = {
  family: 'de-pak-40', real: true, paint: DE, paints: { dak: { main: '#c9ae7c' } },
  build(rig, u) {
    const camo = camoOf(u, 7), Y = .97, T = -.1 // the height of the bore, and where the trunnions are
    roll(rig, [[.93, 0, .45, .15]], (k, r, w) => wheelLooks.gunSpoked(k, r, w, { spokes: 8 }), { steer: 99 })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      // the lower carriage: a cross beam with its joints, the axle on springs
      k.at(0, .5, -.06, () => box(k, .74, .17, .42, { b: .03 })); k.at(0, .6, -.02, () => k.lathe([[.24, 0], [.24, .035], [.2, .05], [0, .05]], { n: 22, hi: [1] })); k.at(-.84, .45, 0, () => k.rod(.052, 1.68, { axis: 'x', m: 'main', n: 12 })); k.mirror(() => { k.at(.6, .5, -.02, () => box(k, .1, .2, .24, { b: .02 })); pipe(k, [[.42, .42, -.2], [.8, .4, -.12]], .02); k.at(.41, .5, -.3, () => { box(k, .15, .24, .13, { b: .02 }); k.at(0, -.16, 0, () => k.lathe([[.045, 0], [.045, .32], [.03, .34], [0, .34]], { m: 'main', n: 12 })) }) })
      k.mirror(s => {
        trail(k, [.41, .5, -.32], 2.66, .47, { r: .058, y1: .2, spade: .36, eye: false, bands: camo.length ? [[.62, 1.05, 'trim'], [1.5, 1.98, 'panel']] : [] })
        // behind each spade a bent handle to steer by; only the right trail has the coupling with its eye, and the cleaning rods along its outer side
        trailEnd(k, [.41, .5, -.32], 2.66, .47, .2, () => {
          k.at(.1, .1, -.06, () => box(k, .07, .06, .16, { b: .01 })); pipe(k, [[.1, .11, -.1], [.1, .12, .06], [.105, .2, .17], [.11, .27, .25], [.115, .28, .34], [.12, .275, .5]], .019, 'main', 8)
          k.at(0, .09, -.55, () => { box(k, .06, .05, .5, { b: .01 }); pipe(k, [[0, .03, -.2], [0, .06, -.05], [0, .075, .2]], .015, 'metal', 6) })
          if (s < 0) {
            beam(k, [-.02, .1, -.14], [.02, .085, .2], .06, .045); k.at(.02, .085, .2, () => box(k, .09, .08, .08, { b: .012 })); beam(k, [.02, .08, .22], [.025, .03, .32], .04, .035); put(k, [.027, .02, .38], [0, 1, .25], () => k.lathe([[.045, -.018], [.075, -.018], [.075, .018], [.045, .018], [.045, -.018]], { m: 'metal', n: 16 }))
            for (const y of [-.02, .025]) k.at(-.085, y, -2.05, () => k.lathe([[0, 0], [.017, 0], [.017, 1.2], [0, 1.2]], { axis: 'z', m: 'trim', n: 8 })); for (const z of [-1.85, -1.1]) k.at(-.078, 0, z, () => box(k, .055, .11, .035, { b: .006 }))
          }
        })
      })
      // the apron between the wheels: a strip on the axle and a flap on hinges
      const a = panel(k, [[.7, .58, .4], [.7, .4, .44], [-.7, .4, .44], [-.7, .58, .4]], { out: [0, 0, 1], th: .012, hi: [3] }), b = panel(k, [[.7, .39, .445], [.7, .16, .47], [.64, .1, .476], [-.64, .1, .476], [-.7, .16, .47], [-.7, .39, .445]], { out: [0, 0, 1], th: .012 })
      for (const x of [-.56, -.2, .2, .56]) put(k, [x, .395, .446], a.n, () => { box(k, .09, .02, .11, { b: .006 }); k.at(-.045, .014, 0, () => k.rod(.014, .09, { axis: 'x', m: 'main', n: 8 })) }); put(k, [0, .25, .463], b.n, () => pipe(k, [[-.05, 0, 0], [-.045, .035, 0], [.045, .035, 0], [.05, 0, 0]], .01)); rivets(k, [-.62, .55, .409], [.62, .55, .409], 8, a.n, .012); for (const s of [1, -1]) beam(k, [s * .5, .52, .4], [s * .5, .5, .05], .04, .05)
    })))
    // all that turns: the saddle, the shield, the cradle and the gun on it
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 0, 1.3] }, () => real(k, () => {
      // the front of the shield leans back; its wings sweep back from a fold
      const z = (x, y) => .34 - (y - .5) * .48 - Math.max(0, Math.abs(x) - .34) * 1.02, p = (x, y) => [x, y, z(x, y)]
      gunShield(k, [[p(.13, 1.215), p(.34, 1.215), p(.34, .5), p(.2, .5), p(.13, .72)], [p(.34, 1.215), p(.7, 1.19), p(.77, 1.135), p(.79, 1.06), p(.79, .76), p(.72, .66), p(.34, .5)]], { hi: [[0], [0, 1, 2]] })
      panel(k, [[.15, 1.09], [.15, 1.15], [.13, 1.2], [.095, 1.233], [.05, 1.25], [-.05, 1.25], [-.095, 1.233], [-.13, 1.2], [-.15, 1.15], [-.15, 1.09]].map(([x, y]) => [x, y, z(0, y) + .02]), { out: [0, 0, 1], th: .015 }); for (const s of [1, -1]) rivets(k, [s * .11, 1.115, z(0, 1.115) + .022], [s * .11, 1.18, z(0, 1.18) + .022], 2, [0, .43, .9], .012)
      const fw = [0, .433, .9]; for (const s of [1, -1]) { rivets(k, p(s * .29, 1.16).map((v, i) => v + (i === 2 ? .004 : 0)), p(s * .29, .58).map((v, i) => v + (i === 2 ? .004 : 0)), 4, fw, .016); for (const [x, y] of [[.42, 1.15], [.68, 1.1], [.7, .8], [.44, .66]]) rivets(k, p(s * x, y), p(s * x, y), 1, [s * .677, .32, .664], .016) }
      put(k, p(.52, 1.0).map((v, i) => v + (i === 2 ? .008 : 0)), [.677, .32, .664], () => { box(k, .12, .016, .1, { b: .004 }); k.at(0, .01, 0, () => box(k, .07, .006, .05, { m: 'ink' })) })
      for (const s of [1, -1]) { beam(k, [s * .2, .64, .0], [s * .5, .82, z(.5, .82) - .05], .035, .035); beam(k, [s * .16, .6, .1], [s * .26, .58, .28], .05, .05) }
      // two cheeks carry the cradle; a balancing cylinder stands beside each
      k.at(0, .66, -.08, () => box(k, .5, .07, .46, { b: .02 })); k.mirror(() => { panel(k, [[.2, .68, .14], [.2, .92, -.02], [.2, 1.02, -.06], [.2, 1.02, -.16], [.2, .9, -.2], [.2, .68, -.3]], { out: [1, 0, 0], th: .045, hi: [2] }); k.at(.2, .95, T, () => k.lathe([[0, 0], [.05, 0], [.05, .03], [.03, .05], [0, .05]], { axis: 'x', m: 'main', n: 14 })); pipe(k, [[.3, .7, -.06], [.29, 1.04, -.06]], .034, 'main', 10) })
      // the slide with the box of the recoil brake in front of the shield
      k.at(0, Y - .12, 0, () => slideTrough(k, -1.5, .42, { w: .2, h: .12 })); k.at(0, Y - .175, .48, () => k.loft([{ y: -.2, p: [[-.13, -.09], [.13, -.09], [.13, .09], [-.13, .09]] }, { y: .12, p: [[-.13, -.09], [.13, -.09], [.13, .09], [-.13, .09]] }, { y: .24, p: [[-.06, -.03], [.06, -.03], [.06, .03], [-.06, .03]] }], { m: 'main' }), [Math.PI / 2, 0, 0]); panel(k, [[.1, .72, .52], [.1, .56, .46], [-.1, .56, .46], [-.1, .72, .52]], { out: [0, 0, 1], th: .012 })
      // the gunner's place, at the left: two hand wheels and the telescope, his guard plate
      put(k, [.36, .84, -.36], [0, .2, -1], () => handWheel(k, .085)); put(k, [.33, .7, -.4], [.35, .1, -1], () => handWheel(k, .08)); k.at(.31, .77, -.2, () => box(k, .1, .22, .16, { b: .02 })); beam(k, [.2, .77, -.14], [.3, .77, -.18], .08, .1); for (const [a, b] of [[[.35, .82, -.24], [.36, .83, -.33]], [[.32, .7, -.24], [.33, .7, -.36]]]) pipe(k, [a, b], .018, 'metal', 8); k.at(.33, 1.08, -.36, () => gunSight(k)); beam(k, [.2, 1.0, -.12], [.33, 1.04, -.32], .03, .03)
      panel(k, [[.155, 1.0, -.6], [.155, 1.0, -.86], [.155, .96, -.93], [.155, .89, -.95], [.155, .82, -.93], [.155, .82, -.6]], { out: [1, 0, 0], th: .012 }); for (const s of [1, -1]) put(k, [.149 + s * .009, .91, -.84], [s, 0, 0], () => k.lathe([[.045, 0], [0, .001]], { m: 'ink', n: 12 }))
    })))
    const g = rig.add('main', tur, k => coat(k, { camo, off: [0, 2, 2.2] }, () => real(k, () => k.at(0, Y, 0, () => k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, -.18, () => breech(k, .27, .27, .5, { bore: .055 })); gunTube(k, [[-.18, .092], [.53, .09], [.55, .08], [.9, .078], [1.55, .064], [2.62, .056], [2.63, .062], [2.72, .062]], { bore: .036, bands: camo.length ? [[.55, .95, 'trim'], [1.3, 1.62, 'panel'], [1.98, 2.36, 'trim']] : [] }); const end = bigBrake(k, 2.7, .056, { R: .118, l: .42 }); k.at(.13, .1, -.66, () => k.lathe([[0, 0], [.03, 0], [.03, .02], [.042, .02], [.042, .1], [.034, .11], [.034, .62], [0, .62]], { axis: 'z', m: 'main', n: 12 })); return end
    })))))
    rig.main = { ...g, mouth: [[0, Y * M, 3.12 * M]] }
    return { tur }
  },
}

// ================================================================ the rocket launcher
const PI = Math.PI
/** A pneumatic gun tyre with the German road tread: zigzag grooves around it and notches in its shoulders. rim: where the disc begins. */
export function zigTire(k, r, w, { rim = .7, n = 34 } = {}) {
  tire(k, r, w, { tread: 'none', rim }); const h = w / 2
  k.one(() => {
    begin(k, 'ink'); const at = (a, x, q, up) => [x, Math.cos(a) * q * up, Math.sin(a) * q * up]
    for (const [x, d] of [[-.36, .07], [0, .07], [.36, .07]]) for (let i = 0; i < n * 2; i++) { const a = i / n * PI, b = (i + 1) / n * PI, s = i % 2 ? 1 : -1, m = (a + b) / 2, e = .028; k.quad(at(b, (x + s * d - e) * h, r, 1.004), at(b, (x + s * d + e) * h, r, 1.004), at(a, (x - s * d + e) * h, r, 1.004), at(a, (x - s * d - e) * h, r, 1.004), [0, Math.cos(m), Math.sin(m)]) }
    for (const s of [1, -1]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2, e = .036, P = [[.64, 1.004], [.89, .96], [1.02, .87]]; for (let j = 0; j < 2; j++) { const [[x0, q0], [x1, q1]] = [P[j], P[j + 1]], c = [at(a - e, s * x0 * h, r, q0), at(a + e, s * x0 * h, r, q0), at(a + e, s * x1 * h, r, q1), at(a - e, s * x1 * h, r, q1)], N = [s * .7, Math.cos(a) * .7, Math.sin(a) * .7]; if (s > 0) k.quad(...c, N); else k.quad(...c.reverse(), N) } }
  })
}
/** The wheel of the Nebelwerfer and of the last Pak 36: that tyre on a smooth pressed disc, with a long hub and five nuts. */
export function airWheel(k, r, w) {
  const h = w / 2, q = r * .7, L = (p, o) => k.lathe(p, { axis: 'x', n: 26, ...o }); zigTire(k, r, w); L([[0, -h * .5], [q, -h * .7]], { m: 'frame' })
  L([[q, h * .5], [q * 1.03, h * .78], [q * .97, h * .86], [q * .91, h * .8], [q * .88, h * .46], [q * .78, h * .3], [q * .72, h * .36], [q * .3, h * .56], [q * .26, h * .66], [q * .22, h * .68]], { m: 'main', hi: [1, 6] }); L([[q * .22, h * .6], [q * .22, h * 1.3], [q * .17, h * 1.44], [0, h * 1.44]], { m: 'main', n: 14, hi: [1] })
  k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(h * .54, Math.cos(a) * q * .37, Math.sin(a) * q * .37, () => L([[r * .035, 0], [r * .03, r * .045], [0, r * .05]], { n: 6, m: 'metal' })) } })
}

// 15 cm Nebelwerfer 41: six thin tubes in a ring with nothing in the middle, held by two plates; triangular uprights, a small carriage with air tyres, two thin trails, and a V of two legs with a round foot in front. The round ends of six rockets stick out behind.
models['de-nebelwerfer-41'] = {
  family: 'de-nebelwerfer', real: true, paint: DE, paints: { dak: { main: '#c9ae7c' } },
  build(rig, u) {
    const camo = camoOf(u, 21), Y = .93, up = .38 // the height of the trunnions, and how far the tubes point up
    roll(rig, [[.71, 0, .42, .165]], airWheel, { steer: 99 })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      // the axle: a thick tube with a forked joint at each end, and a plate with oval holes in front of it
      k.at(-.44, .42, -.1, () => k.rod(.056, .88, { axis: 'x', m: 'main', n: 16 })); k.at(-.68, .4, 0, () => k.rod(.034, 1.36, { axis: 'x', m: 'main', n: 10 }))
      const f = panel(k, [[.4, .5, .12], [.44, .46, .12], [.44, .38, .12], [.36, .33, .12], [-.36, .33, .12], [-.44, .38, .12], [-.44, .46, .12], [-.4, .5, .12]], { out: [0, 0, 1], th: .03, hi: [7] }); for (const x of [-.13, .13]) put(k, [x, .41, .12], f.n, () => k.plate([[-.075, -.012], [-.06, -.026], [.06, -.026], [.075, -.012], [.075, .012], [.06, .026], [-.06, .026], [-.075, .012]], .005, { m: 'ink', b: 0 }))
      k.at(0, .5, 0, () => box(k, .82, .035, .27, { b: .01 })); k.mirror(() => { k.at(.5, .41, -.05, () => box(k, .1, .16, .2, { b: .02 })); k.at(.47, .41, -.14, () => { for (const y of [-.075, .075]) k.at(0, y, 0, () => box(k, .15, .026, .15, { b: .008 })); k.at(0, -.13, 0, () => k.lathe([[0, 0], [.026, 0], [.026, .3], [.018, .315], [0, .315]], { m: 'metal', n: 10 })) }); k.at(.6, .4, 0, () => k.lathe([[0, 0], [.075, 0], [.085, .02], [.085, .05], [0, .06]], { axis: 'x', m: 'main', n: 16, hi: [2] })) })
      // the front prop: two legs that meet over a round dish
      k.mirror(() => { k.at(.27, .4, .15, () => k.rod(.036, .05, { m: 'metal', n: 10 })); beam(k, [.27, .41, .13], [.265, .37, .2], .09, .1); pipe(k, [[.265, .37, .19], [.075, .075, .7]], .037, 'main', 12) }); k.at(0, 0, .74, () => { k.lathe([[.17, 0], [.175, .012], [.165, .028], [.13, .036], [.1, .05], [0, .052]], { n: 26, hi: [2] }); k.at(-.12, .08, -.03, () => k.rod(.022, .24, { axis: 'x', m: 'metal', n: 10 })); k.mirror(() => k.at(.075, .06, -.02, () => box(k, .02, .09, .1, { b: .005 }))); pipe(k, [[-.04, .05, .08], [-.04, .12, .12], [.04, .12, .12], [.04, .05, .08]], .012) })
      k.mirror(s => {
        trail(k, [.47, .41, -.16], 2.36, .4, { r: .042, y1: .178, spade: .26, eye: s < 0, bands: camo.length ? [[.55, .92, 'panel'], [1.3, 1.7, 'trim']] : [] })
        // clips on the trails that lock them together on the road
        const at = t => [.47 + Math.sin(.4) * t, .455 - .11 * t, -.16 - Math.cos(.4) * t]; for (const t of [.42, 1.2]) k.at(...at(t), () => { box(k, .07, .02, .07, { b: .004 }); for (const x of [-.03, .03]) k.at(x, .03, 0, () => box(k, .012, .06, .05, { b: .003 })) }, [0, -.4, 0])
      })
      // at the end of the left trail: two eyes on a cross tube, which lock the trails together, and the lever that turns the launcher, stuck out behind
      trailEnd(k, [.47, .41, -.16], 2.36, .4, .178, () => {
        k.at(.02, .1, -.08, () => k.lathe([[0, 0], [.024, 0], [.024, .2], [0, .2]], { axis: 'x', m: 'main', n: 10 })); for (const x of [.09, .18]) k.at(x, .1, -.08, () => panel(k, [[0, -.03, .035], [0, .05, .035], [0, .085, .02], [0, .085, -.02], [0, .05, -.035], [0, -.03, -.035]], { out: [1, 0, 0], th: .024 }))
        for (const x of [.079, .169]) k.at(x, .15, -.08, () => { k.lathe([[0, -.001], [.02, -.001], [.02, .024], [0, .024]], { axis: 'x', m: 'ink', n: 10 }) })
        pipe(k, [[-.05, .055, -1.1], [-.05, .075, .1]], .017, 'main', 8); pipe(k, [[-.05, .075, .09], [-.05, .085, .5]], .022, 'trim', 8); for (const z of [-.9, -.25]) k.at(-.04, .045, z, () => box(k, .06, .06, .03, { b: .006 }))
      })
    })))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => coat(k, { camo, off: [1, 0, 2.3] }, () => real(k, () => {
      // the bed that turns, and two tall triangles that carry the trunnions
      k.at(0, .52, 0, () => k.lathe([[.17, 0], [.17, .03], [.14, .04], [0, .04]], { n: 24, hi: [1] })); for (const z of [-.13, .13]) k.at(0, .585, z, () => box(k, .72, .055, .06, { b: .01 })); k.mirror(() => k.at(.33, .585, 0, () => box(k, .07, .055, .32, { b: .01 })))
      k.mirror(() => { panel(k, [[.345, .6, .17], [.325, Y + .02, .055], [.325, Y + .055, .03], [.325, Y + .055, -.03], [.325, Y + .02, -.055], [.345, .6, -.17]], { out: [1, 0, 0], th: .022, hi: [2] }); for (const s of [1, -1]) panel(k, [[.35, .6, s * .165], [.33, Y + .0, s * .055], [.29, Y + .0, s * .055], [.27, .6, s * .165]], { out: [0, .2, s], th: .018 }); k.at(.3, Y, 0, () => k.lathe([[.045, 0], [.045, .035], [.038, .045], [.024, .045], [.024, .07], [0, .075]], { axis: 'x', m: 'main', n: 14, hi: [1] })) })
      // left, for the gunner: two gear drums, one above the other, the hand wheels and a visor in front of the sight
      for (const [y, x] of [[.79, .43], [.63, .405]]) { k.at(x, y, -.2, () => { k.lathe([[0, 0], [.06, 0], [.07, .012], [.07, .1], [.06, .115], [.045, .12], [.045, .26], [0, .26]], { axis: 'z', m: 'main', n: 18, hi: [1] }); k.at(0, 0, -.001, () => k.lathe([[0, -.012], [.03, -.012], [.03, 0]], { axis: 'z', m: 'metal', n: 10 })) }); beam(k, [x, y, .02], [.33, y - .02, .02], .05, .06) }
      pipe(k, [[.43, .63, -.1], [.52, .62, -.12]], .014, 'metal', 8); put(k, [.525, .62, -.12], [1, 0, -.15], () => handWheel(k, .075)); pipe(k, [[.43, .79, -.12], [.505, .82, -.16]], .013, 'metal', 8); put(k, [.51, .82, -.16], [1, .1, -.2], () => handWheel(k, .06)); k.at(.41, .95, -.03, () => { box(k, .08, .2, .1, { b: .012 }); k.at(.01, .16, -.02, () => gunSight(k)) }); panel(k, [[.34, .98, .07], [.34, 1.18, .02], [.36, 1.21, .012], [.5, 1.21, .012], [.52, 1.18, .02], [.52, 1.0, .066], [.5, .98, .07]], { out: [0, .2, 1], th: .012, hi: [2] })
      // the screw that lifts them
      pipe(k, [[-.1, .55, .1], [-.1, .74, .16]], .03, 'main', 10); pipe(k, [[-.1, .73, .155], [-.1, .84, .19]], .018, 'metal', 8)
    })))
    const R = .185, all = [30, 90, 150, 210, 270, 330].map(d => [Math.sin(d * PI / 180) * R, Math.cos(d * PI / 180) * R]), tubes = rig.node(tur, [0, Y * M, 0], [-up, 0, 0]), BACK = -.42, END = .85
    const g = rig.add('main', tubes, k => coat(k, {}, () => real(k, () => {
      const hex = (r, d) => all.flatMap((_, i) => [-d, d].map(q => { const a = (30 + i * 60 + q) * PI / 180; return [Math.sin(a) * r, -Math.cos(a) * r] })), plate = (z, r, th, o = {}) => k.at(0, 0, z, () => k.plate(hex(r, 17), th, { b: .008, low: true, ...o }), [PI / 2, 0, 0])
      all.forEach(([x, y], i) => k.at(x, y, 0, () => {
        const q = y * .55 - x * .35, bands = camo.length ? [[-.3 + q, -.02 + q, 'panel'], [.44 + q, .68 + q, 'trim']] : [] // two patches that run over all six
        ringed(k, [[.083, BACK], [.092, BACK], [.092, BACK + .05], [.084, BACK + .06], [.084, END], [.071, END]], bands, { n: 22 }); k.lathe([[.071, END], [.071, END - .12]], { axis: 'z', m: 'frame', n: 18 }); k.lathe([[.071, END - .12], [0, END - .121]], { axis: 'z', m: 'ink', n: 18 })
        // the rocket in it: only the charge at its end is seen, thinner than the tube
        plain(k, () => { k.lathe([[0, BACK - .265], [.036, BACK - .265], [.054, BACK - .252], [.063, BACK - .22], [.0645, BACK - .18], [.0645, BACK + .01], [.076, BACK + .02]], { axis: 'z', m: 'panel', n: 20, hi: [2] }); k.lathe([[0, BACK - .272], [.022, BACK - .272], [.026, BACK - .262]], { axis: 'z', m: 'metal', n: 12 }) })
      }))
      // two plates hold the ring together; nothing is in the middle of it
      plate(-.36, .292, .022); plate(.25, .292, .03); for (const z of [.17, .3]) k.at(0, 0, z, () => k.loft([0, .035].map(y => ({ y, p: hex(.278, 19) })), { m: 'main', top: false, low: false }), [PI / 2, 0, 0]); for (const [z, s] of [[-.362, -1], [.282, 1]]) k.at(0, 0, z, () => k.lathe(s > 0 ? [[.09, 0], [0, .001]] : [[0, -.001], [.09, 0]], { axis: 'z', m: 'ink', n: 18 }))
      for (const s of [1, -1]) k.at(s * .27, 0, 0, () => box(k, .06, .12, .5, { b: .012 })) // the bars that sit on the trunnions
      // electric wires: from a box on top of the right side along every tube to the spring catch at its end
      const out = (i, e, z) => { const a = (30 + i * 60) * PI / 180, t = [all[i][0] + Math.sin(a) * .085, all[i][1] + Math.cos(a) * .085], n = [Math.sin(a), Math.cos(a)]; return [t[0] + n[0] * e, t[1] + n[1] * e, z] }
      all.forEach((_, i) => { const a = (30 + i * 60) * PI / 180, n = [Math.sin(a), Math.cos(a), 0]; pipe(k, [out(i, .02, .24), out(i, .022, -.34)], .011, 'main', 6); k.at(...out(i, .022, -.18), () => k.lathe([[0, 0], [.02, 0], [.02, .17], [0, .17]], { axis: 'z', m: 'main', n: 8 })); put(k, out(i, -.004, -.4), n, () => { k.at(0, .018, 0, () => box(k, .05, .036, .07, { m: 'metal', b: .006 })) }, [0, 0, 1]); pipe(k, [out(i, .02, -.35), out(i, .06, -.4), out(i, .045, -.47), out(i, -.004, -.48)], .009, 'frame', 5) })
      pipe(k, [out(1, .02, .16), out(0, .03, .16), [0, .285, .16], out(5, .03, .16), out(4, .02, .16)], .012, 'main', 6); put(k, [-.235, .2, .2], [-.86, .5, 0], () => { box(k, .15, .05, .15, { b: .01 }); k.at(0, .026, 0, () => { k.one(() => { for (const x of [-.05, .05]) for (const z of [-.05, .05]) k.at(x, 0, z, () => k.lathe([[.012, 0], [0, .01]], { n: 6, m: 'metal' })) }); k.lathe([[.03, 0], [.03, .02], [0, .025]], { n: 12, m: 'main' }) }) }, [0, 0, 1])
      k.at(0, .275, .23, () => box(k, .12, .05, .1, { b: .012 })); k.at(0, .265, -.35, () => box(k, .1, .06, .03, { b: .008 }))
      // the curved rail under them that the lifting gear takes hold of
      bent(k, [[.26, -.27], [.18, -.33], [.04, -.36], [-.1, -.35], [-.24, -.3], [-.35, -.24]].map(p => p), -.03, .03, .02)
    })))
    rig.main = { ...g, mouth: all.map(([x, y]) => [x * M, y * M, END * M]) }
    return { tur }
  },
}

// ================================================================ the gun with the bent shield
/** A face that looks along n, whatever way its corners run; N: a normal for each corner. */
const face = (k, a, b, c, d, n, { N, ink, hi = 0 } = {}) => { if (dot(cross(sub(c, a), sub(d, b)), n) < 0) { [a, b, c, d] = [d, c, b, a]; if (N) N = [N[3], N[2], N[1], N[0]] } k.quad(a, b, c, d, N ?? n, ink, hi) }
/**
 * A gun shield that is bent in one smooth curve, in two layers: cols = its left half from the middle out, [[x, y low, y high]...]; z(x, y): how far forward it stands there (x above 0). The right half is its mirror.
 * crease: the columns where it is folded instead of bent. gap: between the layers, 0 for one.
 */
export function curvedShield(k, cols, z, { th = .012, gap = .04, m = 'main', crease = [], inner = m } = {}) {
  const e = .004, at = (i, t) => { const [x, a, b] = cols[i], y = lerp(a, b, t); return [x, y, z(x, y)] }, nrm = (x0, x1, y) => unit(cross([x1 - x0, 0, z(x1, y) - z(x0, y)], [0, e, z(x0, y + e) - z(x0, y)]))
  const N = (i, seg, t) => { const y = lerp(cols[i][1], cols[i][2], t), a = Math.max(0, crease.includes(i) ? seg : i - 1), b = Math.min(cols.length - 1, crease.includes(i) ? seg + 1 : i + 1); return nrm(cols[a][0], cols[b][0], y) }
  for (const s of [1, -1]) for (const d of gap ? [0, -gap] : [0]) k.one(() => {
    begin(k, m); const f = v => [v[0] * s, v[1], v[2]], P = (i, seg, t, h) => { const p = at(i, t), n = N(i, seg, t); return f(p.map((v, q) => v + n[q] * (d + h))) }
    for (let i = 0; i + 1 < cols.length; i++) {
      const Q = [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]], n = Q.map(([a, t]) => f(N(a, i, t))), A = h => Q.map(([a, t]) => P(a, i, t, h))
      face(k, ...A(0), n[0], { N: n }); plain(k, () => { k.s = SLOTS.indexOf(inner); face(k, ...A(-th), n[0].map(v => -v), { N: n.map(q => q.map(v => -v)) }); k.s = SLOTS.indexOf(m) })
      for (const [t, y] of [[1, 1], [0, -1]]) face(k, P(i, i, t, 0), P(i + 1, i, t, 0), P(i + 1, i, t, -th), P(i, i, t, -th), [0, y, 0], { hi: t && !d ? 1 : 0 })
      if (!d) face(k, P(i, i, 1, e), P(i + 1, i, 1, e), P(i + 1, i, 1 - .035, e), P(i, i, 1 - .035, e), n[0], { hi: 1 })
    }
    for (const [i, x] of [[0, -1], [cols.length - 1, 1]]) { const g = Math.min(i, cols.length - 2); face(k, P(i, g, 0, 0), P(i, g, 1, 0), P(i, g, 1, -th), P(i, g, 0, -th), [x * s, 0, 0]) }
  })
  return { at: (x, y, s = 1, h = 0) => { const n = nrm(x - .02, x + .02, y); return { p: [(x + n[0] * h) * s, y + n[1] * h, z(x, y) + n[2] * h], n: [n[0] * s, n[1], n[2]] } } }
}
/** The light alloy wheel of the Pak 38 (and of many Pak 40): a closed web with five fat cast spokes and thin ribs between them, on hard rubber with two grooves. */
export function alloyWheel(k, r, w, { spokes = 5 } = {}) {
  const h = w / 2, q = r * .84, L = (p, o) => k.lathe(p, { axis: 'x', n: 30, ...o })
  L([[q * .98, -h * .84], [r * .97, -h], [r, -h * .84], [r, -h * .4], [r * .982, -h * .36], [r * .982, -h * .24], [r, -h * .2], [r, h * .2], [r * .982, h * .24], [r * .982, h * .36], [r, h * .4], [r, h * .84], [r * .97, h], [q * .98, h * .84]], { m: 'rubber' })
  L([[q * .84, h * .1], [q * .86, h * .62], [q * .9, h * .74], [q, h * .8]].reverse(), { m: 'main', hi: [1] }); L([[q * .86, h * .12], [q * .2, h * .02]], { m: 'main', n: 26 }); L([[0, -h * .5], [q, -h * .7]], { m: 'main', n: 24 })
  const arm = (a, t, u, m) => k.at(0, 0, 0, () => k.loft([[.16, t * 1.25, u], [.5, t, u * .84], [.88, t * .8, u * .62]].map(([y, b, d]) => ({ y: q * y, p: [[h * .0, -b], [h * d * .7, -b * .8], [h * d, -b * .3], [h * d, b * .3], [h * d * .7, b * .8], [h * .0, b]] })), { m, top: false, low: false }), [a, 0, 0])
  k.one(() => { for (let i = 0; i < spokes; i++) arm(i / spokes * PI * 2, q * .115, 1.0, 'main') }); k.one(() => { for (let i = 0; i < spokes; i++) arm((i + .5) / spokes * PI * 2, q * .024, .5, 'main') })
  L([[q * .3, h * .1], [q * .27, h * .9], [q * .22, h * 1.12], [q * .19, h * 1.16], [q * .185, h * 1.5], [q * .13, h * 1.66], [q * .07, h * 1.7], [q * .06, h * 1.86], [0, h * 1.9]], { m: 'main', n: 16, hi: [2, 4] })
}
/** The muzzle brake of the 5 cm guns: a cone that opens to a collar, with two windows on each side. It starts at z on a tube of radius r and is l long. */
export function coneBrake(k, z, r, { R = r * 1.75, l = .23, bore = .028, m = 'main' } = {}) {
  const L = (p, hi = []) => k.lathe(p.map(([a, b]) => [a, z + b * l]), { axis: 'z', m, n: 20, hi }), web = (a, b, r0, r1, q) => { for (const s of [1, -1]) k.at(0, 0, z + a * l, () => k.loft([[0, r0], [(b - a) * l, r1]].map(([y, e]) => { const o = Array.from({ length: 7 }, (_, i) => { const t = (i / 6 - .5) * 2 * q; return [Math.sin(t) * e, -s * Math.cos(t) * e] }); return { y, p: [...o, ...o.map(([x, v]) => [x * .7, v * .7]).reverse()] } }), { m }), [PI / 2, 0, 0]) }
  L([[r, -.12], [r * 1.14, -.1], [r * 1.14, 0], [r * 1.02, .02], [r * 1.3, .22], [bore, .23]], [1]); web(.2, .4, r * 1.28, R * .84, .95); L([[bore, .37], [R * .82, .37], [R * .86, .43], [bore, .44]]); web(.42, .72, R * .85, R * .98, .9); L([[bore, .7], [R * .98, .7], [R, .74], [R, .93], [R * .93, 1], [bore * 1.5, 1.0]], [2, 3])
  k.lathe([[bore * .9, z + .2 * l], [bore * .9, z + .74 * l]], { axis: 'z', m: 'ink', n: 10 }); k.lathe([[bore * 1.5, z + l], [bore * 1.4, z + l - .05], [0, z + l - .05]], { axis: 'z', m: 'ink', n: 14 }); return z + l
}
const GREY = { ...DE, main: '#727c84', frame: '#3b3e41', trim: '#8a6a48', panel: '#5c666e', metal: '#a3a5a4' }

// 5 cm Pak 38: a very low gun with a long thin barrel and a small brake; its shield is one sheet, bent back like a wing whose tips turn out again, leaning far back; wheels of cast light alloy with five fat spokes; an apron with two ears below the shield.
models['de-pak-38-50mm'] = {
  family: 'de-pak-38', real: true, paint: GREY, paints: { dak: { main: '#c9ae7c', panel: '#a8935f', frame: '#454037' } },
  build(rig, u) {
    const Y = .84, T = -.27 // the height of the bore, and where the trunnions are
    roll(rig, [[.862, 0, .41, .115]], alloyWheel, { steer: 99 })
    rig.add('body', null, k => real(k, () => {
      // the axle, the bed on it and the joints of the trails
      k.at(-.78, .41, -.02, () => k.rod(.05, 1.56, { axis: 'x', m: 'main', n: 14 })); k.at(0, .41, -.08, () => box(k, .62, .15, .3, { b: .03 })); k.at(0, .49, -.1, () => k.lathe([[.2, 0], [.2, .03], [.17, .045], [0, .045]], { n: 24, hi: [1] }))
      k.mirror(() => { k.at(.42, .41, -.18, () => { for (const y of [-.085, .085]) k.at(0, y, 0, () => box(k, .15, .03, .17, { b: .008 })); k.at(0, -.13, 0, () => k.lathe([[0, 0], [.03, 0], [.03, .27], [.02, .285], [0, .285]], { m: 'metal', n: 12 })) }); k.at(.66, .43, -.02, () => box(k, .1, .19, .18, { b: .02 })); k.at(.66, .53, -.02, () => k.lathe([[.045, 0], [.045, .05], [.03, .065], [0, .065]], { n: 12, hi: [1] })); pipe(k, [[.45, .33, -.05], [.72, .35, -.05]], .02) })
      k.mirror(() => trail(k, [.42, .41, -.2], 2.28, .45, { r: .054, y1: .19, spade: .38, eye: false }))
      // the coupling: a flat arm bolted on the left spade, which reaches over to the middle and ends in two eyes, one above the other
      trailEnd(k, [.42, .41, -.2], 2.28, .45, .19, () => { panel(k, [[-.1, .105, -.12], [.13, .105, -.12], [.13, .105, -.04], [.235, .105, .1], [.2, .105, .16], [.02, .105, .04], [-.1, .105, .0]], { out: [0, 1, 0], th: .035, hi: [] }); rivets(k, [-.06, .107, -.08], [.09, .107, -.08], 3, [0, 1, 0], .018, 'metal'); for (const [y, z] of [[.095, .16], [.02, .19]]) k.at(.235, y, z, () => k.lathe([[.043, -.018], [.082, -.018], [.082, .018], [.043, .018], [.043, -.018]], { m: 'metal', n: 18 })); beam(k, [.12, .02, .05], [.19, .02, .14], .035, .03) })
      // the levers and grips on the trails
      k.mirror(() => { const at = (t, x = 0, y = 0) => [.42 + Math.sin(.45) * t + x, .41 - .097 * t + y, -.2 - Math.cos(.45) * t]; for (const [a, b] of [[.62, .86], [1.72, 2.02]]) pipe(k, [at(a, .05), at(a + .03, .12, .01), at(b - .03, .12, .01), at(b, .05)], .013, 'main', 6); pipe(k, [at(1.02, -.02, .07), at(1.35, -.02, .075)], .022, 'trim', 8); pipe(k, [at(1.35, -.02, .075), at(1.72, -.02, .06)], .016, 'metal', 8) })
      // the apron under the shield: a strip with an ear at each end, and below it a flap on hinges
      const z = y => .35 - (y - .3) * .5, p = (x, y) => [x, y, z(y)], a = panel(k, [p(.71, .56), p(.71, .3), p(-.71, .3), p(-.71, .56), p(-.5, .56), p(-.42, .42), p(.42, .42), p(.5, .56)], { out: [0, 0, 1], th: .014, hi: [3, 5, 7] }), b = panel(k, [p(.7, .29), p(.7, .15), p(.64, .1), p(.2, .1), p(.18, .13), p(-.18, .13), p(-.2, .1), p(-.64, .1), p(-.7, .15), p(-.7, .29)], { out: [0, 0, 1], th: .012 })
      for (const x of [-.58, -.2, .2, .58]) put(k, [x, .296, z(.296)], a.n, () => { box(k, .09, .018, .1, { b: .005 }); k.at(-.05, .012, 0, () => k.rod(.013, .1, { axis: 'x', m: 'main', n: 8 })) }); rivets(k, [-.66, .36, z(.36)], [.66, .36, z(.36)], 10, a.n, .011); for (const x of [-.36, .4]) put(k, [x, .385, z(.385)], a.n, () => { box(k, .07, .03, .05, { b: .006 }) }); put(k, [0, .215, z(.215)], b.n, () => pipe(k, [[-.06, 0, 0], [-.05, .035, 0], [.05, .035, 0], [.06, 0, 0]], .01))
      for (const s of [1, -1]) beam(k, [s * .55, .43, .0], [s * .55, .42, .27], .045, .06)
    }))
    // all that turns: the saddle, the shield, the cradle and the gun on it
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => {
      const over = x => (x < .12 ? 0 : x < .53 ? -.02 * (x - .12) / .41 - .34 * ((x - .12) / .41) ** 1.7 : -.36 - (x - .53) * .5), z = (x, y) => .18 - (y - .42) * .66 + over(x)
      const S = curvedShield(k, [[.115, .44, 1.1], [.27, .43, 1.098], [.4, .5, 1.075], [.53, .54, 1.03], [.65, .57, 1.005], [.695, .62, .95]], z, { crease: [3], gap: .042 })
      // over the barrel: an arch with its riveted plate, and the flap above it that is folded back
      const c = [[.115, 1.1], [-.115, 1.1], [-.115, .86], [-.1, .905], [-.06, .945], [0, .96], [.06, .945], [.1, .905], [.115, .86]].map(([x, y]) => [x, y, z(0, y)]); for (const d of [.003, -.04]) panel(k, c.map(([x, y, q]) => [x, y, q + d]), { out: [0, .5, 1], th: .012, hi: d > 0 ? [0] : [] })
      const n0 = unit([0, .62, 1]), on = (x, y, h = 0) => [x, y + n0[1] * h, z(0, y) + n0[2] * h]; panel(k, [on(.075, 1.09, .018), on(-.075, 1.09, .018), on(-.075, .985, .018), on(.075, .985, .018)], { out: n0, th: .012 }); for (const y of [1.01, 1.04, 1.07]) rivets(k, on(-.05, y, .018), on(.05, y, .018), 3, n0, .011)
      panel(k, [[.2, 1.095, z(.2, 1.095) - .01], [-.2, 1.095, z(.2, 1.095) - .01], [-.17, 1.108, z(0, 1.095) - .15], [.17, 1.108, z(0, 1.095) - .15]], { out: [0, 1, 0], th: .012 })
      for (const s of [1, -1]) for (const [x, y] of [[.17, 1.03], [.17, .52], [.3, .72], [.4, 1.0], [.4, .57], [.49, .75], [.62, .94], [.62, .77], [.62, .62]]) { const q = S.at(x, y, s, .001); rivets(k, q.p, q.p, 1, q.n, .015) }
      const w = S.at(.37, .87, 1, .002); put(k, w.p, w.n, () => { k.at(0, 0, 0, () => k.plate([[-.055, -.09], [-.04, -.105], [.04, -.105], [.055, -.09], [.055, .09], [.04, .105], [-.04, .105], [-.055, .09]], .012, { b: .004 })); k.at(0, .012, 0, () => k.plate([[-.042, -.08], [-.03, -.092], [.03, -.092], [.042, -.08], [.042, .08], [.03, .092], [-.03, .092], [-.042, .08]], .006, { m: 'ink', b: 0 })) })
      // struts behind it
      for (const s of [1, -1]) { beam(k, [s * .16, .7, -.2], [s * .56, .88, z(.56, .88) - .06], .03, .03); beam(k, [s * .16, .6, -.16], [s * .4, .66, z(.4, .66) - .06], .035, .035) }
      // the saddle and its two cheeks, round at the back
      k.at(0, .54, -.2, () => box(k, .4, .07, .3, { b: .02 })); k.mirror(() => { panel(k, [[.155, .48, .02], [.155, .62, -.045], [.155, .76, -.11], [.155, .86, -.175], [.155, .9, -.21], [.155, .9, -.31], [.155, .8, -.4], [.155, .5, -.42], [.155, .37, -.38], [.155, .32, -.3], [.155, .32, -.14]], { out: [1, 0, 0], th: .05, hi: [4, 6] }); k.at(.155, .81, T, () => k.lathe([[0, 0], [.05, 0], [.05, .025], [.035, .04], [0, .04]], { axis: 'x', m: 'main', n: 14 })); k.at(.155, .41, -.3, () => k.lathe([[0, 0], [.055, 0], [.055, .02], [.04, .03], [0, .03]], { axis: 'x', m: 'main', n: 14 })) })
      // the balancing spring in its can, at the right
      k.at(-.27, .56, -.37, () => k.lathe([[.05, 0], [.055, .02], [.055, .27], [.045, .3], [0, .31]], { m: 'main', n: 16, hi: [2] })); beam(k, [-.17, .62, -.3], [-.25, .62, -.36], .05, .06)
      // the slide: a closed box in front of the shield with a many-sided cap, an open tray behind the breech
      k.at(0, Y - .165, .1, () => box(k, .185, .165, 1.06, { b: .02 })); k.at(0, Y - .165, .66, () => k.loft([{ y: -.06, p: [[-.105, -.07], [-.07, -.1], [.07, -.1], [.105, -.07], [.105, .07], [.07, .1], [-.07, .1], [-.105, .07]] }, { y: .04, p: [[-.105, -.07], [-.07, -.1], [.07, -.1], [.105, -.07], [.105, .07], [.07, .1], [-.07, .1], [-.105, .07]] }, { y: .07, p: [[-.08, -.05], [-.055, -.075], [.055, -.075], [.08, -.05], [.08, .05], [.055, .075], [-.055, .075], [-.08, .05]], hi: true }], { m: 'main' }), [PI / 2, 0, 0]); for (const s of [1, -1]) k.at(s * .105, Y - .165, .66, () => k.lathe(s > 0 ? [[.028, 0], [.028, .012], [0, .02]] : [[0, -.02], [.028, -.012], [.028, 0]], { axis: 'x', m: 'metal', n: 8 }))
      panel(k, [[.08, Y - .25, .6], [.08, Y - .36, .56], [-.08, Y - .36, .56], [-.08, Y - .25, .6]], { out: [0, 0, 1], th: .012 }); k.at(0, Y - .1, 0, () => slideTrough(k, -1.18, -.42, { w: .2, h: .12 }))
      // the gunner's place, at the left: hand wheels, telescope and his guard
      put(k, [.4, .6, -.46], [0, .25, -1], () => handWheel(k, .085, 'metal', 4)); k.at(.33, .58, -.3, () => box(k, .12, .13, .16, { b: .02 })); pipe(k, [[.38, .6, -.34], [.4, .6, -.44]], .018, 'metal', 8); put(k, [.3, .43, -.44], [.1, 0, -1], () => handWheel(k, .065, 'metal', 4)); pipe(k, [[.26, .43, -.3], [.3, .43, -.43]], .016, 'metal', 8); beam(k, [.17, .56, -.25], [.3, .57, -.28], .06, .08)
      k.at(.32, .9, -.6, () => gunSight(k)); beam(k, [.18, .8, -.24], [.32, .87, -.58], .03, .03); panel(k, [[.15, .93, -.62], [.15, .93, -.94], [.15, .86, -.98], [.15, .76, -.94], [.15, .76, -.62]], { out: [1, 0, 0], th: .012, hi: [0] })
    }))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, 0, () => k.moving('recoil', [0, 0, 0], () => {
      k.at(0, .0, -.52, () => breech(k, .205, .21, .5, { bore: .036 })); gunTube(k, [[-.52, .078], [-.12, .078], [-.11, .07], [.5, .067], [.51, .061], [1.1, .055], [1.93, .047]], { bore: .028 })
      // the shoe that carries the barrel on the slide
      k.at(0, -.06, .47, () => { box(k, .17, .06, .22, { b: .012 }); k.mirror(() => k.one(() => { for (const z of [-.07, 0, .07]) k.at(.062, .03, z, () => k.lathe([[.016, 0], [.016, .02], [0, .026]], { n: 6, m: 'metal' })) })) })
      const end = coneBrake(k, 1.92, .047); k.at(.075, .09, -.95, () => k.lathe([[0, 0], [.024, 0], [.03, .02], [.03, .5], [.022, .52], [0, .52]], { axis: 'z', m: 'main', n: 12 })); return end
    }))))
    rig.main = { ...g, mouth: [[0, Y * M, 2.15 * M]] }
    return { tur }
  },
}
