// German towed guns, ready to fire: the trails open, nobody behind them yet.
import { coat, patches } from './armour.js'
import { M, beam, bent, bigBrake, box, breech, gunShield, gunSight, gunTube, handWheel, panel, pipe, put, real, rivets, roll, slideTrough, trail, wheelLooks } from './rolling.js'

export const models = {}
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const camoOf = (u, seed) => (u.army === 'dak' ? [] : [patches({ size: 1.2, cover: .36, seed, long: 1.2, m: 'panel' }), patches({ size: 1.0, cover: .3, seed: seed + 12, long: 1.1, m: 'trim' })])

// 7.5 cm Pak 40: low and heavy, a long barrel with a fat two-chamber brake, a shield of flat plates in two layers that sweep back, a second one hinged below it, spoked wheels on hard rubber, two long tube trails.
models['de-pak-40-75mm'] = {
  family: 'de-pak-40', real: true, paint: DE, paints: { dak: { main: '#c9ae7c' } },
  build(rig, u) {
    const camo = camoOf(u, 7), Y = .97, T = -.1 // the height of the bore, and where the trunnions are
    roll(rig, [[.93, 0, .48, .155]], (k, r, w) => wheelLooks.gunSpoked(k, r, w, { spokes: 8 }), { steer: 99 })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      // the lower carriage: a cross beam with its joints, the axle on springs
      k.at(0, .5, -.06, () => box(k, .74, .17, .42, { b: .03 })); k.at(0, .6, -.02, () => k.lathe([[.24, 0], [.24, .035], [.2, .05], [0, .05]], { n: 22, hi: [1] })); k.at(-.84, .48, 0, () => k.rod(.052, 1.68, { axis: 'x', m: 'main', n: 12 })); k.mirror(() => { k.at(.6, .5, -.02, () => box(k, .1, .2, .24, { b: .02 })); pipe(k, [[.42, .42, -.2], [.8, .4, -.12]], .02); k.at(.41, .5, -.3, () => { box(k, .15, .24, .13, { b: .02 }); k.at(0, -.16, 0, () => k.lathe([[.045, 0], [.045, .32], [.03, .34], [0, .34]], { m: 'main', n: 12 })) }) })
      k.mirror(() => trail(k, [.41, .5, -.32], 2.66, .47, { r: .058, y1: .2, spade: .36, bands: camo.length ? [[.62, 1.05, 'trim'], [1.5, 1.98, 'panel']] : [] }))
      // the apron between the wheels: a strip on the axle and a flap on hinges
      const a = panel(k, [[.7, .58, .4], [.7, .4, .44], [-.7, .4, .44], [-.7, .58, .4]], { out: [0, 0, 1], th: .012, hi: [3] }), b = panel(k, [[.7, .39, .445], [.7, .16, .47], [.64, .1, .476], [-.64, .1, .476], [-.7, .16, .47], [-.7, .39, .445]], { out: [0, 0, 1], th: .012 })
      for (const x of [-.56, -.2, .2, .56]) put(k, [x, .395, .446], a.n, () => { box(k, .09, .02, .11, { b: .006 }); k.at(-.045, .014, 0, () => k.rod(.014, .09, { axis: 'x', m: 'main', n: 8 })) }); put(k, [0, .25, .463], b.n, () => pipe(k, [[-.05, 0, 0], [-.045, .035, 0], [.045, .035, 0], [.05, 0, 0]], .01)); rivets(k, [-.62, .55, .409], [.62, .55, .409], 8, a.n, .012); for (const s of [1, -1]) beam(k, [s * .5, .52, .4], [s * .5, .5, .05], .04, .05)
    })))
    // all that turns: the saddle, the shield, the cradle and the gun on it
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 0, 1.3] }, () => real(k, () => {
      // the front of the shield leans back; its wings sweep back from a fold
      const z = (x, y) => .34 - (y - .5) * .29 - Math.max(0, Math.abs(x) - .34) * .86, p = (x, y) => [x, y, z(x, y)]
      gunShield(k, [[p(.13, 1.215), p(.34, 1.215), p(.34, .5), p(.2, .5), p(.13, .72)], [p(.34, 1.215), p(.7, 1.19), p(.77, 1.135), p(.79, 1.06), p(.79, .76), p(.72, .66), p(.34, .5)]], { hi: [[0], [0, 1, 2]] })
      panel(k, [[.15, 1.09], [.15, 1.15], [.13, 1.2], [.095, 1.233], [.05, 1.25], [-.05, 1.25], [-.095, 1.233], [-.13, 1.2], [-.15, 1.15], [-.15, 1.09]].map(([x, y]) => [x, y, z(0, y) + .02]), { out: [0, 0, 1], th: .015 }); for (const s of [1, -1]) rivets(k, [s * .11, 1.115, z(0, 1.115) + .022], [s * .11, 1.18, z(0, 1.18) + .022], 2, [0, .28, .96], .012)
      const fw = [0, .278, .96]; for (const s of [1, -1]) { rivets(k, p(s * .29, 1.16).map((v, i) => v + (i === 2 ? .004 : 0)), p(s * .29, .58).map((v, i) => v + (i === 2 ? .004 : 0)), 4, fw, .016); for (const [x, y] of [[.42, 1.15], [.68, 1.1], [.7, .8], [.44, .66]]) rivets(k, p(s * x, y), p(s * x, y), 1, [s * .63, .22, .74], .016) }
      put(k, p(.52, 1.0).map((v, i) => v + (i === 2 ? .008 : 0)), [.63, .22, .74], () => { box(k, .12, .016, .1, { b: .004 }); k.at(0, .01, 0, () => box(k, .07, .006, .05, { m: 'ink' })) })
      for (const s of [1, -1]) { beam(k, [s * .2, .64, .0], [s * .5, .82, z(.5, .82) - .05], .035, .035); beam(k, [s * .16, .6, .1], [s * .26, .58, .28], .05, .05) }
      // two cheeks carry the cradle; a balancing cylinder stands beside each
      k.at(0, .66, -.08, () => box(k, .5, .07, .46, { b: .02 })); k.mirror(() => { panel(k, [[.2, .68, .14], [.2, .92, -.02], [.2, 1.02, -.06], [.2, 1.02, -.16], [.2, .9, -.2], [.2, .68, -.3]], { out: [1, 0, 0], th: .045, hi: [2] }); k.at(.2, .95, T, () => k.lathe([[0, 0], [.05, 0], [.05, .03], [.03, .05], [0, .05]], { axis: 'x', m: 'main', n: 14 })); pipe(k, [[.3, .7, .02], [.29, 1.04, .04]], .034, 'main', 10) })
      // the slide with the box of the recoil brake in front of the shield
      k.at(0, Y - .12, 0, () => slideTrough(k, -1.5, .42, { w: .2, h: .12 })); k.at(0, Y - .175, .48, () => k.loft([{ y: -.2, p: [[-.13, -.09], [.13, -.09], [.13, .09], [-.13, .09]] }, { y: .12, p: [[-.13, -.09], [.13, -.09], [.13, .09], [-.13, .09]] }, { y: .24, p: [[-.06, -.03], [.06, -.03], [.06, .03], [-.06, .03]] }], { m: 'main' }), [Math.PI / 2, 0, 0]); panel(k, [[.1, .72, .52], [.1, .56, .46], [-.1, .56, .46], [-.1, .72, .52]], { out: [0, 0, 1], th: .012 })
      // the gunner's place, at the left: two hand wheels and the telescope, his guard plate
      put(k, [.36, .84, -.36], [0, .2, -1], () => handWheel(k, .085)); put(k, [.33, .7, -.4], [.35, .1, -1], () => handWheel(k, .08)); k.at(.31, .77, -.2, () => box(k, .1, .22, .16, { b: .02 })); beam(k, [.2, .77, -.14], [.3, .77, -.18], .08, .1); for (const [a, b] of [[[.35, .82, -.24], [.36, .83, -.33]], [[.32, .7, -.24], [.33, .7, -.36]]]) pipe(k, [a, b], .018, 'metal', 8); k.at(.33, 1.08, -.18, () => gunSight(k)); beam(k, [.2, 1.0, -.1], [.33, 1.04, -.16], .03, .03)
      panel(k, [[.155, 1.0, -.6], [.155, 1.0, -.86], [.155, .96, -.93], [.155, .89, -.95], [.155, .82, -.93], [.155, .82, -.6]], { out: [1, 0, 0], th: .012 }); for (const s of [1, -1]) put(k, [.149 + s * .009, .91, -.84], [s, 0, 0], () => k.lathe([[.045, 0], [0, .001]], { m: 'ink', n: 12 }))
    })))
    const g = rig.add('main', tur, k => coat(k, { camo, off: [0, 2, 2.2] }, () => real(k, () => k.at(0, Y, 0, () => k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, -.18, () => breech(k, .27, .27, .5, { bore: .055 })); gunTube(k, [[-.18, .092], [.24, .092], [.25, .08], [.9, .078], [1.55, .064], [2.62, .056], [2.63, .062], [2.72, .062]], { bore: .036, bands: camo.length ? [[.55, .95, 'trim'], [1.3, 1.62, 'panel'], [1.98, 2.36, 'trim']] : [] }); const end = bigBrake(k, 2.7, .056, { R: .118, l: .42 }); k.at(.13, .1, -.66, () => k.lathe([[0, 0], [.03, 0], [.03, .02], [.042, .02], [.042, .1], [.034, .11], [.034, .84], [0, .84]], { axis: 'z', m: 'main', n: 12 })); return end
    })))))
    rig.main = { ...g, mouth: [[0, Y * M, 3.12 * M]] }
    return { tur }
  },
}
