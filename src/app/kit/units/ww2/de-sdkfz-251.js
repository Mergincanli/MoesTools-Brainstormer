// The Hanomag: the German half-track for infantry, Sd.Kfz. 251.
import { mark } from './marks.js'
import { coat, jerrycan, on, patches, spareTrack, tool } from './armour.js'
import { M, box, bent, beam, bench, germanGear, gunShield251, headlamp, kit, mg42, padLink, painted, panel, pipe, plain, put, radio, real, rivets, roll, seam, seat, steeringWheel, stencil, towHook, wheelLooks, widthRod } from './rolling.js'

export const models = {}
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }

// the corners of the hull of the Ausf. D: the left half, [x, y, z] in metres
const H = { roof: [.66, 1.75, .02], roofEnd: [.66, 1.75, -2.92], fold: [1.05, 1.27, .38], foldEnd: [1.05, 1.27, -2.71], low: [.99, .97, .94], lowEnd: [.99, .92, -2.34], visor: [.74, 1.53, .33], noseTop: [.37, 1.29, 2.32], noseSide: [.53, 1.06, 2.47], noseLow: [.43, .55, 2.88], tail: [.64, .61, -2.42] }
const R = ([x, y, z]) => [-x, y, z]
/** A place on the rear plate, which leans outwards to the top. */
const rear = (x, y, d = 0) => [x, y, -2.42 - (y - .61) * .4386 - d]

/** The hull of the Ausf. D: long flat plates, three lockers in each side, one flat rear plate that leans out. */
function hull(k) {
  const h = H, lids = [] // the middle locker of each side and the right rear door: crosses are painted on them
  k.mirror(s => {
    const side = panel(k, [h.roof, h.fold, h.foldEnd, h.roofEnd], { hi: [3] }), n = side.n, low = panel(k, [h.fold, [1.05, 1.27, -2.36], h.lowEnd, h.low], { from: [0, 1.1, -1] })
    seam(k, [.665, 1.744, -.62], [1.05, 1.27, -.62], n); rivets(k, [1.03, 1.295, .2], [1.03, 1.295, -2.6], 9, n, .014)
    // the lockers: flat doors with a sunk latch
    for (const [z, l] of [[-.12, .74], [-1.02, .82], [-1.86, .7]]) put(k, [1.026, 1.105, z], low.n, () => { box(k, l, .02, .23, { b: .008 }); if (l === .82) lids.push(k.piece); k.at(0, .012, .025, () => box(k, .11, .012, .075, { m: 'ink', b: 0 })); k.at(0, .024, .02, () => box(k, .03, .02, .05, { m: 'metal', b: .004 })) })
    // the flap to look sideways, and two lifting eyes
    put(k, [.8, 1.58, -.2], n, () => { box(k, .3, .03, .13, { b: .01 }); k.at(0, .02, -.02, () => box(k, .2, .012, .025, { m: 'ink', b: 0 })) }); for (const z of [-.9, -2.2]) put(k, [.72, 1.68, z], n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .008))
    // the plate over the front of the crew, and the long side of the hood
    k.one(() => { panel(k, [h.roof, h.visor, h.low, h.fold]); panel(k, [h.visor, h.noseTop, h.noseSide, h.low], { hi: [0] }) })
    // behind the lockers the hull draws in; floor and flank between the tracks
    panel(k, [[1.05, 1.27, -2.36], h.lowEnd, [.6, .92, -2.34], [.6, 1.27, -2.36]], { out: [0, 0, -1] }); panel(k, [[1.05, 1.27, -2.34], h.foldEnd, h.tail, [.64, .61, -2.1]], { out: [1, -.6, 0] })
    panel(k, [h.low, h.lowEnd, [.6, .92, -2.34], [.6, .97, .94]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, .97, 1.2], [.6, .97, -2.4], [.6, .42, -2.2], [.6, .42, .8]], { out: [1, 0, 0] })
    panel(k, [[.6, .98, .93], h.noseSide, h.noseLow, [.45, .5, 1.0]], { out: [1, 0, 0] })
    // the fender: flat over the wheel, down to a step, up to the hull
    bent(k, [[2.72, 1.0], [2.66, 1.1], [1.82, 1.12], [1.66, .82], [1.26, .82], [.94, .98]], .5, 1.035, .045)
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  flat(h.roof, h.visor, { hi: [3] }); flat(h.visor, h.noseTop, { out: [0, 1, 0] }); flat(h.noseLow, [.45, .5, 1.0], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, .8], [.6, .42, -2.2], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, -2.2], h.tail, { out: [0, -1, -1], m: 'frame' })
  const nose = panel(k, [h.noseTop, h.noseSide, h.noseLow, R(h.noseLow), R(h.noseSide), R(h.noseTop)], { hi: [5] }).n
  // the hood: two lids, a filler cap
  const top = [0, .993, .12]; for (const x of [.0, .5, -.5]) seam(k, [x, 1.53 + .001, .42], [x * .78, 1.375, 1.62], top); seam(k, [.5, 1.52, .42], [-.5, 1.52, .42], top); seam(k, [.39, 1.375, 1.62], [-.39, 1.375, 1.62], top)
  for (const s of [1, -1]) for (const z of [.7, 1.35]) put(k, [s * (.5 - (z - .42) * .09), 1.535 - (z - .33) * .1205, z], top, () => box(k, .13, .03, .06, { b: .01 })); put(k, [0, 1.335, 1.95], top, () => k.lathe([[.085, 0], [.085, .014], [.07, .024], [0, .026]], { n: 18, hi: [1] })); for (const s of [1, -1]) put(k, [s * .16, 1.41, 1.35], top, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .008))
  // two flaps in front of the driver and the commander: the right one stands open
  const front = [0, .816, .578]; for (const s of [1, -1]) put(k, [s * .33, 1.64, .175], front, () => { box(k, .42, .022, .19, { b: .008 }); k.at(0, .014, 0, () => box(k, .3, .012, .09, { m: 'ink', b: 0 })); if (s > 0) k.at(0, .012, 0, () => k.loft([{ y: 0, p: [[-.19, -.08], [.19, -.08], [.19, .08], [-.19, .08]] }, { y: .04, p: [[-.15, -.045], [.15, -.045], [.15, .045], [-.15, .045]], hi: true }], {})); else k.at(0, .1, .085, () => box(k, .37, .15, .025, { b: .008 }), [-.75, 0, 0]) })
  // the rear plate with its two doors
  panel(k, [h.roofEnd, h.foldEnd, h.tail, R(h.tail), R(h.foldEnd), R(h.roofEnd)], { from: [0, 1.2, 0], hi: [5] }); const back = [0, -.402, -.916]
  k.mirror(() => {
    lids.push(panel(k, [rear(.015, 1.69, .03), rear(.62, 1.69, .03), rear(.96, 1.27, .03), rear(.58, .74, .03), rear(.015, .74, .03)], { th: .03, from: [0, 1.2, 0], hi: [0, 1] }).id); for (const y of [1.48, 1.02]) put(k, rear(y > 1.27 ? .8 : .79, y, .035), back, () => k.at(0, .015, 0, () => k.rod(.022, .14, { m: 'main', n: 8, b: .004 })), [0, 1, 0])
    put(k, rear(.1, 1.22, .035), back, () => pipe(k, [[0, 0, -.09], [0, .05, -.07], [0, .05, .07], [0, 0, .09]], .011, 'metal')); put(k, rear(.34, 1.5, .035), back, () => box(k, .2, .02, .09, { b: .008 }))
  })
  // the roof over the driver, and the rim of the open part
  panel(k, [[.66, 1.75, .02], [.66, 1.75, -.42], [-.66, 1.75, -.42], [-.66, 1.75, .02]], { out: [0, 1, 0], hi: [1, 3] }); for (const s of [1, -1]) beam(k, [s * .65, 1.75, -.42], [s * .65, 1.75, -2.9], .06, .03); beam(k, [.66, 1.745, -2.9], [-.66, 1.745, -2.9], .05, .035)
  return { nose, back, lids }
}

/** What stands inside: two long benches, the seats of driver and commander, the wheel, the wireless set. */
function inside(k) {
  k.at(0, .6, -1.05, () => box(k, 1.18, .03, 2.7, { m: 'frame', b: .008 })); k.one(() => { for (const x of [-.12, 0, .12]) k.at(x, .62, -1.3, () => box(k, .03, .01, 2.1, { m: 'metal', b: 0 })) })
  k.mirror(() => { k.at(.9, 1.1, -.98, () => box(k, .24, .33, 2.66, { b: .012 })); k.at(.57, .6, -1.42, () => bench(k, 1.76, { n: 4, d: .38, h: .32, back: .28, gap: .1 })) })
  for (const s of [1, -1]) k.at(s * .36, .6, -.28, () => seat(k, { h: .26, back: .44 })); k.at(.36, 1.3, .06, () => steeringWheel(k, .2, { tilt: .5 })); k.at(-.42, 1.02, .16, () => radio(k, .36, .24)); beam(k, [.7, 1.24, .24], [-.7, 1.24, .24], .14, .16)
}

// Sd.Kfz. 251/1 Ausf. D: long, flat unbroken sides with three lockers, a nose like the bow of a boat, wheels in front of interleaved wheels, a rear plate that leans outwards, and the shielded MG 42 behind the driver.
models['de-sdkfz-251-1-ausf-d'] = {
  family: 'de-sdkfz-251', real: true, paint: DE, paints: { dak: { main: '#c9ae7c', panel: '#a78e5c' } },
  build(rig, u) {
    germanGear(rig); roll(rig, [[.825, 2.2, .46, .2]], wheelLooks.german)
    const camo = u.army === 'dak' ? [] : [patches({ size: 1.45, cover: .37, seed: 11, long: 1.25, m: 'panel' }), patches({ size: 1.2, cover: .3, seed: 23, long: 1.2, m: 'trim' })]
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const { nose, back, lids } = hull(k), army = u.army ?? 'de'; plain(k, () => inside(k))
      // on the nose: spare track, the number, a hook on each side
      kit(k, [0, 1.09, 2.462], nose, () => spareTrack(k, 5, padLink, .28 * M, .15 * M)); put(k, [0, .82, 2.672], nose, () => { box(k, .5, .02, .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .012, 0, () => stencil(k, 'WH-173605', .076, { m: 'ink', on: id })) }); for (const s of [1, -1]) k.at(s * .36, .64, 2.84, () => towHook(k))
      // on the fenders: the lamp left, a pick right, a rod with a white ball on both
      k.at(.78, 1.24, 2.44, () => headlamp(k, .095, { foot: .02 })); for (const s of [1, -1]) k.at(s * .98, 1.12, 2.5, () => widthRod(k, .42)); kit(k, [-.8, 1.115, 1.98], [0, 1, 0], () => tool(k, 'pick', .92)); kit(k, [.8, 1.115, 2.02], [0, 1, 0], () => tool(k, 'shovel', .62), [.2, 0, 1])
      k.mirror(() => kit(k, [.85, .82, 1.46], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .92))
      for (const [i, s] of [1, -1].entries()) kit(k, [s * 1.036, 1.108, -1.27], [s, -.17, 0], () => painted(k, lids[i], () => mark(k, army, .19))); kit(k, [-.5, .9, -2.6], back, () => painted(k, lids[3], () => mark(k, army, .16)))
      // behind: the hitch, and the arm for a second gun
      k.at(0, .66, -2.5, () => towHook(k, 1.3), [0, 3.1416, 0]); pipe(k, [[0, 1.76, -2.9], [0, 1.9, -2.9]], .022); pipe(k, [[0, 1.9, -2.9], [0, 1.92, -2.6]], .017); k.at(0, 1.93, -2.58, () => box(k, .05, .1, .04, { m: 'frame', b: .008 }))
    })))
    rig.add('drive', null, k => real(k, () => { k.at(-.72, .46, 2.2, () => k.rod(.045, 1.44, { axis: 'x', m: 'frame', n: 8 })); bent(k, [[2.24, .62], [2.16, .62]], -.66, .66, .05, { m: 'frame' }); for (const s of [1, -1]) beam(k, [s * .7, .46, 2.2], [s * .4, .56, 1.5], .05, .05, { m: 'frame' }) }))
    // the gun turns with its shield on the edge of the roof
    const tur = rig.node(null, [0, 1.76 * M, -.4 * M]), g = rig.add('main', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { k.at(0, 0, 0, () => k.lathe([[.07, 0], [.07, .03], [.03, .05], [.03, .13], [0, .14]], { m: 'frame', n: 12 })); k.at(0, .18, 0, () => { gunShield251(k, { y0: -.17 }); mg42(k) }) })))
    rig.main = { ...g, mouth: [[0, .18 * M, .79 * M]] }
    return { tur }
  },
}
