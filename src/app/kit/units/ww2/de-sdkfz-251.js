// The Hanomag: the German half-track for infantry, Sd.Kfz. 251.
import { mark } from './marks.js'
import { bands, bedroll, brick, coat, gear, jerrycan, notek, on, patches, spareTrack, tool } from './armour.js'
import { GREY, SAND, YELLOW, dish250, driveWheel, innerWheel, outerWheel } from './de-sdkfz-250.js'
import { M, box, bent, beam, bench, gunShield251, headlamp, kit, mg34, mg42, padLink, painted, panel, pipe, plain, put, radio, real, rivets, roll, seam, seat, steeringWheel, stencil, towHook, wheelLooks, widthRod } from './rolling.js'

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
    gear251(rig)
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

// ================================================================ the other versions
/** The running gear of the 251 with its wheels and links as thick as the real ones: it stands on the ground beside front wheels of radius .46. dish: the smooth front wheels of the first versions (to Ausf. C). */
export function gear251(rig, { dish = false } = {}) {
  const L = f => (k, q) => real(k, () => f(k, q / M)), m = a => a.map(v => v * M), z = i => .3 - i * .355
  gear(rig, { half: .8 * M, w: .28 * M, pitch: .14 * M, in: .042 * M, sag: .012, rest: m([z(5), z(3), z(1)]), link: (k, w, p) => k.at(0, 0, 0, () => padLink(k, w, p), [0, 0, 0], [1, .75, 1]), road: [{ at: m([z(0), z(2), z(4)]), y: .377 * M, r: .287 * M, look: L((k, r) => innerWheel(k, r)) }, { at: m([z(1), z(3), z(5)]), y: .377 * M, r: .287 * M, look: L((k, r) => outerWheel(k, r, { n: 8, q: .155 })) }], sprocket: { at: m([.93, .575]), r: .3 * M, look: L((k, r) => driveWheel(k, r, { w: .23 })) }, idler: { at: m([-1.85, .46]), r: .285 * M, look: L((k, r) => innerWheel(k, r, { x: .06, hub: .05 })) } })
  roll(rig, [[.825, 2.2, .46, .2]], dish ? dish250 : wheelLooks.german)
  rig.add('drive', null, k => real(k, () => { k.at(-.72, .43, 2.2, () => k.rod(.045, 1.44, { axis: 'x', m: 'frame', n: 8 })); bent(k, [[2.24, .6], [2.16, .6]], -.66, .66, .05, { m: 'frame' }); for (const s of [1, -1]) beam(k, [s * .7, .46, 2.2], [s * .4, .56, 1.5], .05, .05, { m: 'frame' }) }))
}

// ---------------------------------------------------------------- Ausf. C: the corners of the left half of its hull, [x, y, z] in metres
const C = { roof: [.66, 1.75, .02], roofEnd: [.66, 1.75, -2.74], fold: [1.05, 1.27, .3], knee: [.97, 1.2, .62], foldEnd: [1.05, 1.27, -2.74], visor: [.74, 1.53, .33], noseTop: [.385, 1.28, 2.28], noseSide: [.55, 1.04, 2.42], noseLow: [.42, .56, 2.66], door: [.62, 1.73, -2.76], doorFold: [.86, 1.27, -2.97], doorLow: [.6, .66, -2.68] }
const CNOSE = [0, .25, .968], CTOP = [0, .992, .127], CFRONT = [0, .816, .578], cHood = z => 1.53 - (z - .33) * .1282
/**
 * The hull of the Ausf. C (and A, B): the sides fold in again over the fenders, a six-sided nose plate, armoured hoods over the air slits at both sides of the engine, and two doors at the back that bulge out in a wedge.
 * bins: the lockers on the fenders. cowls: the hoods at the engine (Ausf. C only). open: the driver's flap stands open. Returns the ids of the faces for crosses: left, right, doors [left, right], nose.
 */
export function hullC(k, { bins = true, cowls = true, open = true } = {}) {
  const h = C, ids = { doors: [] }, add3 = (a, n, d) => a.map((v, i) => v + n[i] * d), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  k.mirror(s => {
    const side = panel(k, [h.roof, h.fold, h.foldEnd, h.roofEnd], { hi: [3] }), n = side.n; ids[s > 0 ? 'left' : 'right'] = side.id; panel(k, [h.roof, h.visor, h.knee, h.fold]); const hood = panel(k, [h.visor, h.noseTop, h.noseSide, h.knee], { hi: [0] })
    // under the fold it draws in to the fenders
    panel(k, [h.fold, h.foldEnd, [.72, .95, -2.7], [.72, .97, .45]], { out: [1, -.6, 0] }); panel(k, [h.knee, h.fold, [.72, .97, .45], [.66, .97, .8]], { out: [1, -.6, .3] }); panel(k, [h.knee, h.noseSide, h.noseLow, [.45, .5, 1.0], [.66, .97, .8]], { out: [1, -.4, 0] })
    panel(k, [[.6, .98, 1.0], [.6, .97, -2.5], [.6, .42, -2.2], [.6, .42, .8]], { out: [1, 0, 0], m: 'frame' }); panel(k, [[.72, .95, -2.7], h.doorLow, [.6, .42, -2.2], [.6, .97, -2.3]], { out: [1, -.3, 0] })
    // the flap to look sideways, eyes and rivets
    put(k, [.8, 1.578, -.22], n, () => { box(k, .33, .026, .17, { b: .008 }); k.at(0, .012, 0, () => k.loft([{ y: 0, p: [[-.13, -.055], [.13, -.055], [.13, .055], [-.13, .055]] }, { y: .035, p: [[-.105, -.028], [.105, -.028], [.105, .028], [-.105, .028]], hi: true }], {})); k.at(0, .048, -.01, () => box(k, .16, .01, .018, { m: 'ink', b: 0 })) }); for (const z of [-1.0, -2.2]) put(k, [.72, 1.68, z], n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .008))
    seam(k, [.665, 1.744, -.66], [1.045, 1.277, -.66], n); rivets(k, [1.02, 1.307, .1], [1.02, 1.307, -2.6], 9, n, .014)
    // the armoured hood over the air slits: it stands off below and is open there
    const S = (u, v) => mix(mix(h.visor, h.noseTop, u), mix(h.knee, h.noseSide, u), v)
    if (cowls) { const a = S(.13, .3), b = S(.8, .3), c = add3(S(.84, 1.0), hood.n, .15), d = add3(S(.12, 1.0), hood.n, .17), e = S(.8, 1), f = S(.13, 1); k.one(() => { panel(k, [a, b, c, d], { out: hood.n, hi: [0], th: .015 }); panel(k, [b, c, e], { out: [0, 0, 1], th: .012 }); panel(k, [a, d, f], { out: [0, 0, -1], th: .012 }) }); for (const u of [.25, .68]) put(k, S(u, .27), hood.n, () => box(k, .1, .03, .07, { b: .007 })) }
    // the fender in one piece: over the wheel, down to a step, along the track, down at the end; with a turned edge
    const line = [[2.7, .98], [2.63, 1.1], [1.82, 1.125], [1.64, .8], [1.26, .8], [1.06, 1.0], [-2.2, .96], [-2.5, .9], [-2.7, .7]]; bent(k, line, .5, 1.03, .022, { wide: line.map((_, i) => [.5, i ? 1.03 : .94]) }); bent(k, line.map(([z, y]) => [z, y + .001]), 1.01, 1.04, .065); panel(k, [[1.035, .93, -2.1], [1.035, .87, -2.5], [1.035, .66, -2.7], [1.035, .66, -2.52], [1.035, .8, -2.32]], { out: [1, 0, 0], th: .012 })
    k.at(.88, 1.12, .82, () => box(k, .022, .3, .06, { b: .006 })) // the guard before the crew
    if (bins) for (let i = 0; i < 3; i++) k.at(.905, 1.13, -.78 - i * .66, () => { box(k, .26, .32, .645, { b: .012 }); k.at(0, .15, 0, () => box(k, .275, .035, .65, { b: .008 })); for (const z of [-.2, .2]) k.at(.135, .11, z, () => box(k, .02, .07, .05, { m: 'metal', b: .005 })) })
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  flat(h.roof, h.visor, { hi: [3], out: CFRONT }); ids.hood = flat(h.visor, h.noseTop, { out: CTOP, hi: [2] }).id; flat(h.noseLow, [.45, .5, 1.0], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, .8], [.6, .42, -2.2], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, .8], [.45, .5, 1.0], { out: [0, -1, .5], m: 'frame' })
  const nose = panel(k, [h.noseTop, h.noseSide, h.noseLow, R(h.noseLow), R(h.noseSide), R(h.noseTop)], { hi: [5], out: CNOSE }); ids.nose = nose.id; ids.NOSE = nose.n
  // two long lids over the engine with hinges, a filler cap, hooks to lift them
  const lid = [[.45, .5], [.33, 1.75], [.005, 1.75], [.005, .5]]; for (const s of [1, -1]) { const p = lid.map(([x, z]) => [s * x, cHood(z), z]); for (let i = 0; i < 4; i++) seam(k, p[i], p[(i + 1) % 4], CTOP); for (const z of [.75, 1.45]) put(k, [s * (.45 - (z - .5) * .096), cHood(z), z], CTOP, () => box(k, .13, .03, .07, { b: .008 })); put(k, [s * .14, cHood(1.62), 1.62], CTOP, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .009)) } put(k, [0, cHood(2.02), 2.02], CTOP, () => k.lathe([[.08, 0], [.08, .014], [.065, .024], [0, .026]], { n: 16, hi: [1] }))
  // the flaps before the driver and the man beside him: his stands open
  for (const s of [1, -1]) put(k, [s * .34, 1.64, .175], CFRONT, () => { box(k, .44, .02, .2, { b: .007 }); const up = open && s > 0, flap = () => { k.loft([{ y: 0, p: [[-.19, -.075], [.19, -.075], [.19, .075], [-.19, .075]] }, { y: .042, p: [[-.16, -.04], [.16, -.04], [.16, .04], [-.16, .04]], hi: true }], {}); k.at(0, .044, -.02, () => box(k, .23, .01, .02, { m: 'ink', b: 0 })) }; if (up) { k.at(0, .012, -.01, () => box(k, .32, .01, .1, { m: 'ink', b: 0 })); k.at(0, .03, .08, () => k.at(0, 0, -.07, flap), [-1.05, 0, 0]) } else k.at(0, .008, 0, flap) })
  // the back: two doors in a wedge, the cheeks beside them, hinges, handles
  k.mirror(s => {
    const a = h.door, b = h.doorFold, c = h.doorLow, z = ([, y, w]) => [0, y, w]; const up = panel(k, [z(a), a, b, z(b)], { out: [0, .4, -1], hi: [0] }); ids.doors.push(up.id); ids.DOOR = up.n; const low = panel(k, [z(b), b, c, z(c)], { out: [0, -.4, -1], hi: [0] }); panel(k, [h.roofEnd, h.foldEnd, b, a], { out: [1, .3, -1] }); panel(k, [h.foldEnd, [.72, .95, -2.7], c, b], { out: [1, -.3, -1] })
    seam(k, [.004, 1.72, -2.766], [.004, 1.28, -2.972], up.n, .016); seam(k, [.004, 1.26, -2.968], [.004, .67, -2.686], low.n, .016); for (const [p, n, r] of [[[.7, 1.56, -2.835], up.n, .4], [[.71, .92, -2.8], low.n, -.4]]) put(k, p, n, () => k.at(0, .018, 0, () => k.rod(.02, .16, { m: 'main', n: 8, b: .004 })), [r, 1, 0]); put(k, [.12, 1.12, -2.9], low.n, () => pipe(k, [[0, 0, -.09], [0, .05, -.07], [0, .05, .07], [0, 0, .09]], .011, 'metal'))
  }); panel(k, [h.doorLow, [.6, .42, -2.2], [-.6, .42, -2.2], R(h.doorLow)], { out: [0, -1, -.5], m: 'frame' }); k.at(0, .6, -2.62, () => box(k, 1.3, .1, .07, { b: .012 }))
  // the roof over the driver and the edge of the open top
  panel(k, [[.66, 1.75, .02], [.66, 1.75, -.42], [-.66, 1.75, -.42], [-.66, 1.75, .02]], { out: [0, 1, 0], hi: [1, 3] }); for (const s of [1, -1]) beam(k, [s * .65, 1.755, -.42], [s * .65, 1.755, -2.74], .06, .03); beam(k, [.65, 1.75, -2.74], [-.65, 1.75, -2.74], .05, .035)
  return ids
}
/** Lamps, rods, number, hooks and tools of the Ausf. C. */
export function fittingsC(k, ids, { no = '260183', tools = true } = {}) {
  k.mirror(() => { pipe(k, [[.6, 1.1, 2.3], [.68, 1.12, 2.34], [.7, 1.17, 2.38]], .02, 'main'); k.at(.7, 1.23, 2.44, () => headlamp(k, .115)) }); for (const s of [1, -1]) k.at(s * .97, 1.115, 2.5, () => widthRod(k, .42)); kit(k, [.86, 1.115, 2.3], [0, 1, 0], () => notek(k), undefined, .8)
  put(k, [0, .74, 2.6], ids.NOSE, () => { box(k, .54, .016, .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .01, 0, () => stencil(k, 'WH-' + no, .066, { m: 'ink', on: id, gap: .3 })) }); for (const s of [1, -1]) k.at(s * .34, .52, 2.62, () => towHook(k)); k.at(0, .62, -2.66, () => towHook(k, 1.3), [0, Math.PI, 0])
  if (tools) { kit(k, [-.84, 1.125, 1.98], [0, 1, 0], () => tool(k, 'shovel', .62), [.15, 0, 1]); kit(k, [.8, 1.125, 1.98], [0, 1, 0], () => tool(k, 'pick', .8), [-.1, 0, 1]); kit(k, [-.9, 1.0, .1], [0, 1, 0], () => tool(k, 'axe', .8)); kit(k, [.9, 1.0, .12], [0, 1, 0], () => tool(k, 'bar', .75)) }
  k.at(.78, .66, 1.42, () => k.rod(.1, .4, { axis: 'z', m: 'trim', n: 12 })); k.mirror(s => put(k, [.82, .83, -2.61], [0, .7, -.71], () => { box(k, .3, .014, .19, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .01, .045, () => stencil(k, 'WH', .06, { m: 'ink', on: id })); k.at(0, .01, -.045, () => stencil(k, no, .06, { m: 'ink', on: id })) }))
}
/** Crosses on the sides and on the right door of an Ausf. C. z: where on the side. */
const crossesC = (k, ids, army, { z = -1.35, r = .24 } = {}) => { for (const s of [1, -1]) kit(k, [s * .857, 1.515, z], [s * .776, .63, 0], () => painted(k, s > 0 ? ids.left : ids.right, () => mark(k, army, r))); kit(k, [-.36, 1.5, -2.868], ids.DOOR, () => painted(k, ids.doors[1], () => mark(k, army, r * .8))) }
/** The machine gun with its shield over the driver, on the edge of the roof. gun: mg34 or mg42. main false: it is only the second gun, and stays as it is. */
export function frontGun251(rig, camo, { gun = mg34, main = true, shield = true } = {}) {
  const tur = rig.node(null, [0, 1.76 * M, -.4 * M]), g = rig.add(main ? 'main' : 'secondary', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { k.lathe([[.07, 0], [.07, .03], [.03, .05], [.03, .13], [0, .14]], { m: 'frame', n: 12 }); k.at(0, .18, 0, () => { if (shield) gunShield251(k, { y0: -.17 }); gun(k) }) })))
  if (main) rig.main = { ...g, mouth: [[0, .18 * M, .79 * M]] }
  return tur
}
/** The front seats, the wheel, the floor: what every version has inside. */
export function front251(k, { back = -2.7 } = {}) { k.at(0, .6, (back + .3) / 2, () => box(k, 1.18, .03, .3 - back, { m: 'frame', b: .008 })); for (const s of [1, -1]) k.at(s * .36, .6, -.28, () => seat(k, { h: .26, back: .44 })); k.at(.36, 1.3, .06, () => steeringWheel(k, .2, { tilt: .5 })); beam(k, [.7, 1.24, .24], [-.7, 1.24, .24], .14, .16) }

// ---------------------------------------------------------------- the heavy rocket frame
/** A crate that is its own launcher, with a 28 cm rocket in it: open wooden frames, 1.36 long. It fires along +Y, its foot at 0; +X is its outer side. */
export function rocketCrate(k, { l = 1.36, w = .39, wood = 'trim', shell = 'panel' } = {}) {
  const a = w / 2 - .024
  k.one(() => { for (const x of [a, -a]) for (const z of [a, -a]) k.at(x, l / 2, z, () => brick(k, .048, l, .048, { m: wood })) })
  for (const y of [.05, l * .5, l - .05]) k.one(() => { for (const s of [1, -1]) { k.at(s * (w / 2 + .008), y, 0, () => brick(k, .03, .1, w + .05, { m: wood })); k.at(0, y, s * (w / 2 + .008), () => brick(k, w + .046, .1, .03, { m: wood })) } })
  // the rocket: a blunt fat shell on a thin motor
  k.lathe([[0, .02], [.1, .02], [.105, .1], [.075, .13], [.075, l * .4], [.142, l * .49], [.142, l * .8], [.125, l * .88], [.08, l * .94], [.03, l * .97], [0, l * .985]], { m: shell, n: 13, hi: [5] }); k.lathe([[.144, l * .69], [.144, l * .72]], { m: 'accent', n: 13 })
}
/** The Wurfrahmen 40 for one side (the left; mirror it): a beam along the hull with three plates that tilt, a crate on each. up: how steep (radians). at: the z of the three. Returns the muzzles. */
export function wurfrahmen(k, { x = 1.34, y = .7, at = [-.52, -1.26, -2.0], up = 1.27 } = {}) {
  const t = Math.PI / 2 - up, out = []
  for (const h of [1.02, 1.36]) beam(k, [1.1, h, .02], [1.1, h, -2.45], .05, .09); for (const z of [-.1, -1.2, -2.35]) { beam(k, [.98, 1.02, z], [1.1, 1.02, z], .05, .09); beam(k, [.96, 1.36, z], [1.1, 1.36, z], .05, .09); beam(k, [1.1, .98, z], [1.1, 1.4, z], .03, .06) }
  for (const z of at) k.at(x, y, z - .2, () => { rocketCrate(k); k.at(-.225, .66, 0, () => box(k, .022, 1.0, .36, { b: .006 })); k.at(-.2, .3, .0, () => k.rod(.03, .02, { axis: 'x', m: 'metal', n: 8 })); beam(k, [-.24, .18, .2], [-.24, .62, .3], .03, .04, { m: 'metal' }); out.push([x, y + Math.cos(t) * 1.36, z - .2 + Math.sin(t) * 1.36]) }, [t, 0, 0])
  return out
}

// Sd.Kfz. 251 with the Wurfrahmen 40 ("Stuka zu Fuß"): three open crates with a fat 28 cm rocket each on both sides, leaning forward and higher than the hull. The hull is the Ausf. C with its folded sides and the wedge of its doors, the MG 34 stands before the roof.
models['de-sdkfz-251-wurfrahmen'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...GREY, panel: '#4d5148' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.6, cover: .3, seed: 6, long: 1.6, m: 'panel' })] : [], army = u.army ?? 'de'
    gear251(rig, { dish: true })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k, { bins: false }); fittingsC(k, ids, { no: '304629' }); crossesC(k, ids, army, { r: .2 })
      plain(k, () => { front251(k); for (const s of [1, -1]) { k.at(s * .5, .74, -1.65, () => box(k, .4, .26, 1.7, { b: .012 })); k.at(s * .5, .9, -1.65, () => box(k, .38, .07, 1.66, { m: 'frame', b: .02 })) } k.at(-.42, 1.02, .16, () => radio(k, .36, .24)) })
      kit(k, [-.4, 1.0, -1.7], [0, 1, 0], () => bedroll(k, 1.0, .2, 'trim'), [1, 0, .2])
    })))
    frontGun251(rig, camo, { main: false })
    let mouths = []; const g = rig.add('main', null, k => coat(k, { camo }, () => real(k, () => k.mirror(s => { mouths.push(...wurfrahmen(k).map(([x, y, z]) => [x * s, y, z])) })))); rig.main = { ...g, mouth: mouths.map(m => m.map(v => v * M)) }
    return {}
  },
}

/** A heap of supplies for the open body of a 251, from z0 (front) to z1: crates of wood in two layers on the left, cans on the right, sacks, a cover thrown over the back part and tied down. It stands higher than the walls. */
export function load251(k, { can = 'main', wood = 'trim', cloth = 'panel' } = {}) {
  k.at(0, 1.2, -1.72, () => box(k, 1.3, .3, 1.9, { m: 'frame', b: 0 }))
  const crate = (x, y, z, w, h, l, a = 0) => k.at(x, y + h / 2, z, () => { box(k, w, h, l, { m: wood, b: .012 }); k.one(() => { for (const q of [-.32, .32]) k.at(0, 0, l * q, () => brick(k, w + .03, h + .02, .05, { m: wood })) }); for (const q of [1, -1]) k.at(0, 0, q * (l / 2 + .006), () => brick(k, .14, .03, .02, { m: 'frame' })) }, [0, a, 0])
  crate(.4, 1.35, -1.08, .42, .3, .74); crate(.38, 1.35, -1.85, .42, .3, .72); crate(.37, 1.65, -1.16, .36, .24, .7, .06); crate(-.12, 1.35, -1.1, .5, .24, .6, -.05); crate(-.1, 1.59, -1.12, .4, .2, .52, .12)
  for (let i = 0; i < 4; i++) kit(k, [-.5, 1.47, -.86 - i * .19], [0, 1, 0], () => jerrycan(k, { m: can }), [1, 0, .02 * i])
  k.at(-.5, 1.42, -1.15, () => box(k, .34, .12, .86, { m: 'frame', b: 0 }))
  // the cover: a soft hump with folds, ropes over it
  const e = [[.6, -1.72], [.62, -2.1], [.6, -2.64], [0, -2.69], [-.6, -2.64], [-.62, -2.1], [-.6, -1.66], [.05, -1.6]], ring = (f, y, w) => ({ y, p: e.map(([x, z], i) => [x * f * (i % 2 ? 1 : w), -2.12 + (z + 2.12) * f]) }); k.loft([ring(1, 1.5, 1), ring(1.02, 1.76, .98), ring(.96, 1.89, .95), ring(.78, 1.97, .96), ring(.35, 2.0, 1)], { m: cloth, soft: true })
  const top = [[.67, 1.72], [.655, 1.79], [.612, 1.905], [.495, 1.992], [.22, 2.022]]; for (const z of [-1.88, -2.36]) k.tube([...top, ...[...top].reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]), .013, { m: 'accent', n: 5, step: 1 })
  k.at(.12, 1.99, -2.1, () => k.at(0, 0, 0, () => k.lathe([[0, -.52], [.1, -.5], [.12, -.44], [.12, .44], [.1, .5], [0, .52]], { axis: 'x', m: 'trim', n: 10 }), [0, .25, 0]))
}

// Sd.Kfz. 251 as a carrier for ammunition and supplies: no men and no benches, but crates, fuel cans and a tied cover that stand higher than the walls, rolls and more cans on the fenders. The hull is the Ausf. C, the MG 34 stays in front.
models['de-sdkfz-251-supply'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...YELLOW, main: '#b99c62', trim: '#8a6a48' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.6, cover: .3, seed: 17, long: 1.6, m: 'panel' })] : [bands({ width: .75, gap: 1.35, slant: .5, wave: .8, seed: 4, at: .3, m: 'panel' })], army = u.army ?? 'de'
    gear251(rig, { dish: true })
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k); fittingsC(k, ids, { no: '521804', tools: false }); crossesC(k, ids, army, { z: -1.2, r: .2 }); plain(k, () => { front251(k); load251(k) })
      // more of it strapped on: rolls on the front fenders, a pack at the guard, cans before the lockers, spare links on the nose
      kit(k, [-.82, 1.125, 2.0], [0, 1, 0], () => bedroll(k, .95, .16), [1, 0, -.12]); kit(k, [.8, 1.125, 1.95], [0, 1, 0], () => bedroll(k, .95, .16), [1, 0, .12]); for (const s of [1, -1]) for (const z of [.02, .22]) kit(k, [s * .88, .99, z], [0, 1, 0], () => jerrycan(k, { m: 'panel' }), [1, 0, 0], .95)
      kit(k, [0, 1.06, 2.46], ids.NOSE, () => spareTrack(k, 4, padLink, .28 * M, .15 * M))
    })))
    return { tur: frontGun251(rig, camo) }
  },
}

/** Lamps, rods, number, spare links, hooks and tools of the Ausf. D, on what hullD() gives. */
export function fittingsD(k, { nose, back, lids }, { army = 'de', no = '173605', tools = true } = {}) {
  kit(k, [0, 1.09, 2.462], nose, () => spareTrack(k, 5, padLink, .28 * M, .15 * M)); put(k, [0, .82, 2.672], nose, () => { box(k, .5, .02, .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .012, 0, () => stencil(k, 'WH-' + no, .064, { m: 'ink', on: id, gap: .3 })) }); for (const s of [1, -1]) k.at(s * .36, .64, 2.84, () => towHook(k))
  k.at(.78, 1.24, 2.44, () => headlamp(k, .095, { foot: .02 })); for (const s of [1, -1]) k.at(s * .98, 1.12, 2.5, () => widthRod(k, .42)); if (tools) { kit(k, [-.8, 1.115, 1.98], [0, 1, 0], () => tool(k, 'shovel', .62), [.2, 0, 1]); kit(k, [.8, 1.115, 2.02], [0, 1, 0], () => tool(k, 'pick', .9), [0, 0, 1]) }
  for (const [i, s] of [1, -1].entries()) kit(k, [s * 1.036, 1.108, -1.27], [s, -.17, 0], () => painted(k, lids[i], () => mark(k, army, .19))); kit(k, [-.5, .9, -2.6], back, () => painted(k, lids[3], () => mark(k, army, .16))); k.at(0, .66, -2.5, () => towHook(k, 1.3), [0, 3.1416, 0])
}
/** A 14 mm flame projector on the edge of a wall, 0 is its pin: a long tube through a square shield that leans back, valve and grips behind it. It points to +Z and is .98 long. */
export function flameGun(k, { l = .98 } = {}) {
  k.at(0, -.03, 0, () => box(k, .13, .16, .14, { m: 'frame', b: .014 })); k.lathe([[.035, .04], [.035, .1], [.05, .11], [0, .12]], { m: 'metal', n: 10 })
  const p = (x, y) => [x, y, .13 - y * .32]; panel(k, [p(.27, -.03), p(.27, .4), p(.22, .45), p(-.22, .45), p(-.27, .4), p(-.27, -.03), p(-.075, -.03), p(-.075, .22), p(.075, .22), p(.075, -.03)], { out: [0, .3, 1], th: .014, hi: [0, 2] })
  k.at(0, .13, 0, () => {
    k.lathe([[0, -.3], [.04, -.3], [.045, -.27], [.045, .14], [.058, .16], [.058, l - .16], [.07, l - .15], [.07, l - .02], [.06, l], [.036, l]], { axis: 'z', m: 'main', n: 14, hi: [7] }); k.lathe([[.036, l], [.03, l - .08], [0, l - .08]], { axis: 'z', m: 'ink', n: 10 }); pipe(k, [[0, -.085, .2], [0, -.085, l - .05]], .016, 'metal'); for (const z of [.3, .62]) k.at(0, -.04, z, () => box(k, .05, .12, .04, { m: 'frame', b: .006 }))
    k.at(0, 0, -.36, () => box(k, .11, .13, .16, { b: .016 })); k.at(.075, 0, -.36, () => k.lathe([[0, 0], [.05, 0], [.05, .02], [0, .03]], { axis: 'x', m: 'metal', n: 10 })); for (const s of [1, -1]) pipe(k, [[s * .04, 0, -.42], [s * .1, .02, -.5], [s * .1, .02, -.62]], .017, 'frame'); pipe(k, [[0, -.05, -.4], [0, -.2, -.42], [0, -.42, -.3], [0, -.6, -.2]], .03, 'rubber', 7)
  })
  return [0, .13, l]
}

// Sd.Kfz. 251/16: the flame carrier. A long flame projector through a square shield on each side wall near the back, two drums with fuel and a pump inside instead of benches, the shielded MG 42 in front. The hull is the Ausf. D.
models['de-sdkfz-251-16-flame'] = {
  family: 'de-sdkfz-251', real: true, paint: DE,
  build(rig, u) {
    const camo = [bands({ width: .8, gap: 1.75, slant: .45, wave: 1, seed: 8, at: .9, m: 'panel' }), bands({ width: .55, gap: 2.0, slant: -.3, wave: 1, seed: 21, at: 2.0, m: 'trim' })], army = u.army ?? 'de', at = [.655, 1.79, -1.88], turn = .62
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const h = hull(k); fittingsD(k, h, { army, no: '543302' })
      plain(k, () => {
        front251(k, { back: -2.38 }); k.at(-.42, 1.02, .16, () => radio(k, .36, .24))
        k.mirror(() => { k.at(.52, 1.0, -2.36, () => k.lathe([[0, 0], [.2, .02], [.27, .09], [.27, 1.26], [.2, 1.33], [0, 1.35]], { axis: 'z', m: 'panel', n: 14, hi: [1, 3] })); for (const z of [-2.1, -1.7, -1.3]) k.at(.52, 1.0, z, () => k.lathe([[.272, 0], [.282, 0], [.282, .04], [.272, .04]], { axis: 'z', m: 'metal', n: 14 })); k.at(.52, .69, -1.7, () => box(k, .4, .16, 1.2, { b: .01 })); k.at(.9, 1.1, -1.2, () => box(k, .24, .33, 2.3, { b: .012 })) })
        k.at(0, .82, -2.3, () => { box(k, .4, .4, .36, { m: 'frame', b: .02 }); k.at(0, .26, 0, () => k.lathe([[.12, -.08], [.12, .04], [.09, .08], [0, .09]], { m: 'metal', n: 12, hi: [1] })) }); pipe(k, [[.12, 1.05, -2.2], [.3, 1.35, -2.1], [.52, 1.32, -1.95]], .025, 'rubber'); pipe(k, [[-.12, 1.05, -2.2], [-.3, 1.35, -2.1], [-.52, 1.32, -1.95]], .025, 'rubber')
      })
    })))
    frontGun251(rig, camo, { gun: mg42, main: false })
    const mouths = [], g = rig.add('main', null, k => coat(k, { camo, off: [1, 0, 0] }, () => real(k, () => k.mirror(s => k.at(...at, () => { const [, y, l] = flameGun(k); mouths.push([s * (at[0] + Math.sin(turn) * l), at[1] + y, at[2] + Math.cos(turn) * l].map(v => v * M)) }, [0, turn, 0]))))); rig.main = { ...g, mouth: mouths }
    return {}
  },
}
export { hull as hullD, inside as inside251 }
