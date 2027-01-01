// The Hanomag: the German half-track for infantry, Sd.Kfz. 251.
import { rect } from '../../shape.js'
import { mark } from './marks.js'
import { bands, bedroll, begin, brick, coat, gear, jerrycan, notek, on, patches, spareTrack, tool } from './armour.js'
import { flak38Gun } from './de-flak.js'
import { GREY, SAND, YELLOW, cloth, corner, driveWheel, innerWheel, mortar8, openCross, outerWheel, redDisc, rounds8, stretcher } from './de-sdkfz-250.js'
import { M, box, bent, beam, bench, gunShield251, handWheel, headlamp, kit, mg34, mg42, padLink, painted, panel, pipe, plain, put, radio, real, rivets, roll, seam, seat, steeringWheel, stencil, towHook, wheelLooks, widthRod } from './rolling.js'

export { openCross }
export const models = {}
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }

// the corners of the hull of the Ausf. D: the left half, [x, y, z] in metres, with the front axle at z 2.2. Taken from side photos of 1944
const H = { roof: [.66, 1.75, .4], roofEnd: [.66, 1.75, -3.3], fold: [1.05, 1.3, .76], foldBin: [1.05, 1.3, -2.57], foldEnd: [1.05, 1.3, -3.07], tip: [1.0196, 1.11, 1.24], tipLow: [1.0068, 1.03, 1.24], low: [.986, .9, -.1], lowEnd: [.9844, .89, -2.55], visor: [.842, 1.54, .568], noseTop: [.345, 1.33, 2.25], noseSide: [.55, 1.05, 2.345], noseLow: [.43, .6, 2.498], keel: [.42, .47, 2.2], tail: [.62, .52, -2.67] }
const R = ([x, y, z]) => [-x, y, z]
/** A place on the rear plate, which leans outwards to the top. */
const BACK = [0, -.456, -.89], rear = (x, y, d = 0) => [x, y, -2.67 - (y - .52) * .5122 - d]
/** The silencer at the left behind the front wheel, on the A to D alike: a drum that stands upright in the step of the fender, half of it below; the pipe comes down from the engine, a short end looks out to the back. y: the height of the step. */
export function silencer251(k, z = 1.59, y = .76) {
  k.at(.83, 0, z, () => { k.lathe([[0, .43], [.12, .43], [.135, .45], [.135, y + .1], [.125, y + .135], [.09, y + .165], [.045, y + .175]], { m: 'rubber', n: 12, hi: [2, 3] }); k.tube([[0, y + .15, 0], [0, y + .24, .005], [-.03, y + .32, .03], [-.12, y + .4, .06]], .042, { m: 'rubber', n: 8, step: 2 }); k.at(0, y + .185, 0, () => k.lathe([[.043, 0], [.056, 0], [.056, .025], [.043, .025]], { m: 'metal', n: 10 })) })
  const a = [.9, y + .085, z - .09], b = [1.045, y + .085, z - .16]; put(k, a, [b[0] - a[0], 0, b[2] - a[2]], () => { k.lathe([[.04, 0], [.04, .165], [.031, .165], [.031, .12]], { m: 'rubber', n: 10, hi: [1] }); k.lathe([[.032, .125], [0, .125]], { m: 'ink', n: 8 }) })
}

/** The hull of the Ausf. D: long flat plates, three lockers in each side, one flat rear plate that leans out. cut: the driver's plate and the roof are cut out at the right for the low 75 mm gun, and only a slit is left of the flap in each side wall. */
function hull(k, { cut = false } = {}) {
  const h = H, lids = [], sides = [] // the band with the lockers of each side and the right rear door: crosses are painted on them
  k.mirror(s => {
    const side = panel(k, [h.roof, h.visor, h.fold, h.foldEnd, h.roofEnd], { hi: [4] }), n = side.n, low = panel(k, [h.fold, h.foldBin, h.lowEnd, h.low, h.tipLow, h.tip], { from: [0, 1.1, -1] }); lids.push(low.id); sides.push(side.id)
    seam(k, [.665, 1.744, -.08], [1.048, 1.303, .02], n); seam(k, [1.049, 1.29, .02], [.989, .92, .02], low.n); rivets(k, [1.03, 1.323, .55], [1.03, 1.323, -2.95], 10, n, .013)
    // the lockers: flat doors with a sunk latch and its padlock
    for (const z of [.46, -.49, -1.75]) { const l = z > 0 ? .7 : z > -1 ? .76 : .82; put(k, [1.0236, 1.127, z], low.n, () => { box(k, l, .018, .235, { b: .007 }); k.at(0, .016, .045, () => box(k, .15, .016, .1, { m: 'ink', b: 0 })); k.at(0, .03, .045, () => box(k, .035, .018, .06, { m: 'metal', b: .004 })) }) }
    // the flap to look sideways, and two lifting eyes
    if (cut) put(k, [.755, 1.634, .2], n, () => box(k, .14, .012, .016, { m: 'ink', b: 0 })); else put(k, [.8, 1.5885, .2], n, () => { box(k, .3, .03, .13, { b: .01 }); k.at(0, .02, -.02, () => box(k, .2, .012, .025, { m: 'ink', b: 0 })) }); for (const z of [-.35, -2.4]) put(k, [.72, 1.681, z], n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .008))
    // the long side of the hood: one plate, softly bent before the crew, with an eye at the nose
    k.one(() => { const top = [.703, 1.4797, 1.05]; panel(k, [top, h.noseTop, h.noseSide, h.tip], { hi: [0] }); panel(k, [h.visor, top, h.tip, h.fold], { hi: [0] }) }); put(k, [.47, 1.22, 2.16], [.79, .53, .3], () => pipe(k, [[-.03, 0, 0], [-.025, .035, 0], [.025, .035, 0], [.03, 0, 0]], .009))
    // behind the lockers the hull draws in; floor and flank between the tracks
    panel(k, [h.foldBin, h.lowEnd, [.6, .9, -2.55], [.6, 1.3, -2.57]], { out: [0, 0, -1] }); panel(k, [[1.05, 1.3, -2.55], h.foldEnd, h.tail, [.6, .52, -2.4], [.62, .9, -2.5]], { out: [1, -.6, 0] })
    panel(k, [h.tipLow, h.low, h.lowEnd, [.6, .9, -2.55], [.6, .98, 1.24]], { out: [0, -1, 0], m: 'frame', inner: 'main' }); panel(k, [[.6, .98, 1.3], [.6, .97, -2.55], [.6, .42, -2.4], [.6, .42, 1.0]], { out: [1, 0, 0] })
    panel(k, [[.6, 1.09, 1.24], h.noseSide, h.noseLow, h.keel, [.45, .45, 1.2]], { out: [1, 0, 0] })
    // the fender: flat over the wheel, down to a step, up to the hull, with its edge turned down
    const line = [[2.53, 1.095], [1.87, 1.105], [1.75, .77], [1.44, .77], [1.29, 1.05]]; bent(k, line, .45, 1.014, .018); bent(k, line.map(([z, y]) => [z, y - .027]), 1.013, 1.036, .075); beam(k, [.6, 1.069, 2.535], [1.0355, 1.069, 2.535], .02, .075)
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  if (cut) cutPlate(k, h); else flat(h.roof, h.visor, { out: [0, .6, .8], hi: [3] }); flat(h.visor, h.noseTop, { out: [0, 1, 0] }); flat(h.noseLow, h.keel, { out: [0, -1, 0] }); flat(h.keel, [.45, .45, 1.2], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, 1.0], [.6, .42, -2.4], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, -2.4], h.tail, { out: [0, -1, -1], m: 'frame' })
  // the nose plate is thick and stands over a little at its edges; below it the cover over the hole for the crank
  const NOSE = [0, .32, .947], wide = ([x, y, z], q = 0) => [x * 1.035, y + q * .947, z + .012 - q * .32], up = [wide(h.noseTop, .012), wide(h.noseSide), wide(h.noseLow, -.01)]; const nose = panel(k, [...up, ...[...up].reverse().map(R)], { hi: [5], out: NOSE, th: .03, edge: .016 }).n; put(k, [0, .74, 2.464], nose, () => { k.lathe([[.06, 0], [.058, .012], [.045, .018], [0, .018]], { n: 16, hi: [0] }); for (const s of [1, -1]) k.at(s * .022, .019, 0, () => box(k, .012, .006, .012, { m: 'ink', b: 0 })) })
  // the hood: two lids with four hinges, a filler cap
  const at = z => 1.54 - (z - .568) * .12485, top = [0, .9923, .1239], edge = z => .82 - (z - .568) * .2866; for (const x of [0, .56, -.56]) seam(k, [x, at(.95), .95], [x * .72, at(1.75), 1.75], top); seam(k, [.56, at(.95), .95], [-.56, at(.95), .95], top, .022); seam(k, [.403, at(1.75), 1.75], [-.403, at(1.75), 1.75], top, .022)
  for (const s of [1, -1]) for (const z of [1.1, 1.58]) put(k, [s * (edge(z) - .1), at(z), z], top, () => { box(k, .15, .02, .06, { b: .006 }); k.at(0, .014, -.05, () => k.rod(.018, .1, { axis: 'z', m: 'main', n: 6, b: .003 })) }); put(k, [0, at(1.98), 1.98], top, () => { k.lathe([[.1, 0], [.1, .012], [.085, .02], [0, .022]], { n: 18, hi: [1] }); k.at(0, .022, 0, () => box(k, .13, .02, .02, { m: 'main', b: .005 })) }); for (const s of [1, -1]) put(k, [s * .16, at(1.68), 1.68], top, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .008))
  // two flaps in front of the driver and the man beside him: the left one stands open
  const front = [0, .6247, .7809]; for (const s of cut ? [1] : [1, -1]) put(k, [s * .36, 1.652, .479], front, () => { box(k, .44, .022, .19, { b: .008 }); k.at(0, .014, 0, () => box(k, .32, .012, .09, { m: 'ink', b: 0 })); if (s < 0 || cut) k.at(0, .012, 0, () => k.loft([{ y: 0, p: [[-.19, -.08], [.19, -.08], [.19, .08], [-.19, .08]] }, { y: .04, p: [[-.15, -.045], [.15, -.045], [.15, .045], [-.15, .045]], hi: true }], {})); else k.at(0, .1, .085, () => box(k, .37, .15, .025, { b: .008 }), [-.75, 0, 0]) })
  // the rear plate with its two doors, each on two hinges with a long rod
  panel(k, [h.roofEnd, h.foldEnd, h.tail, R(h.tail), R(h.foldEnd), R(h.roofEnd)], { from: [0, 1.2, 0], hi: [5] }); const back = BACK
  k.mirror(() => {
    lids.push(panel(k, [rear(.012, 1.71, .03), rear(.635, 1.71, .03), rear(.985, 1.3, .03), rear(.6, .66, .03), rear(.012, .66, .03)], { th: .03, from: [0, 1.2, 0], hi: [0, 1] }).id); pipe(k, [rear(.75, 1.6, .05), rear(.985, 1.31, .05), rear(.7, .8, .05)], .014, 'main', 5); for (const [x, y] of [[.79, 1.55], [.86, 1.07]]) put(k, rear(x, y, .035), back, () => k.at(0, .015, 0, () => k.rod(.022, .14, { m: 'main', n: 8, b: .004 })), [0, 1, 0])
    put(k, rear(.1, 1.22, .035), back, () => pipe(k, [[0, 0, -.09], [0, .05, -.07], [0, .05, .07], [0, 0, .09]], .011, 'metal')); put(k, rear(.34, 1.52, .035), back, () => box(k, .2, .02, .09, { b: .008 }))
  })
  // the roof over the driver, and the rim of the open part
  if (!cut) panel(k, [h.roof, [.66, 1.75, -.22], [-.66, 1.75, -.22], R(h.roof)], { out: [0, 1, 0], hi: [1, 3] }); for (const s of [1, -1]) beam(k, [s * .65, 1.75, cut ? -.1 : -.22], [s * .65, 1.75, -3.28], .06, .03); beam(k, [.665, 1.757, -3.292], [-.665, 1.757, -3.292], .065, .036)
  return { nose, back, lids, sides }
}

/** The driver's plate and the roof with the bay for the low 75 mm gun at the right: a strip is left below it, one at the outer edge. */
function cutPlate(k, h) {
  const p = (x, t) => [x, 1.54 + t * .21, .568 - t * .168], out = [0, .6, .8], e = t => .842 - t * .182
  panel(k, [p(.1, 1), p(.66, 1), p(e(0), 0), p(-e(0), 0), p(-.66, 1), p(-.5, 1), p(-.522, .2), p(-.515, .14), p(-.49, .11), p(.09, .11), p(.115, .14), p(.122, .2)], { out, hi: [0, 4] })
  panel(k, [[.1, 1.75, .4], h.roof, [.66, 1.75, -.1], [.1, 1.75, -.1]], { out: [0, 1, 0], hi: [0, 2] }); panel(k, [[-.5, 1.75, .4], R(h.roof), [-.66, 1.75, -.1], [-.5, 1.75, -.1]], { out: [0, 1, 0], hi: [0, 2] })
}

/** What stands inside: two long benches, the seats of driver and commander, the wheel, the wireless set. */
function inside(k) {
  k.at(0, .6, -1.1, () => box(k, 1.18, .03, 3.3, { m: 'frame', b: .008 })); k.one(() => { for (const x of [-.12, 0, .12]) k.at(x, .62, -1.55, () => box(k, .03, .01, 2.3, { m: 'metal', b: 0 })) })
  k.mirror(() => { k.at(.865, 1.11, -1.05, () => box(k, .2, .3, 2.9, { b: .012 })); k.at(.4, .6, -1.68, () => bench(k, 1.95, { n: 4, d: .36, h: .32, back: .28, gap: .1 })) }); seats251(k); k.at(-.42, 1.02, .42, () => radio(k, .36, .24))
}
/** The two seats in front, the wheel and the board of dials behind the visor plate. */
const seats251 = k => { for (const s of [1, -1]) k.at(s * .36, .6, .02, () => seat(k, { h: .26, back: .44 })); k.at(.36, 1.3, .36, () => steeringWheel(k, .2, { tilt: .5 })); beam(k, [.78, 1.27, .56], [-.78, 1.27, .56], .14, .16) }

// Sd.Kfz. 251/1 Ausf. D: long, flat unbroken sides with three lockers, a nose like the bow of a boat, wheels in front of interleaved wheels, a rear plate that leans outwards, and the shielded MG 42 behind the driver.
models['de-sdkfz-251-1-ausf-d'] = {
  family: 'de-sdkfz-251', real: true, paint: DE, paints: { dak: { main: '#c9ae7c', panel: '#a78e5c' } },
  build(rig, u) {
    gear251(rig)
    const camo = u.army === 'dak' ? [] : [patches({ size: 1.45, cover: .37, seed: 11, long: 1.25, m: 'panel' }), patches({ size: 1.2, cover: .3, seed: 23, long: 1.2, m: 'trim' })], army = u.army ?? 'de'
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const h = hull(k); plain(k, () => inside(k)); fittingsD(k, h, { army })
      // the arm for a second gun over the doors
      pipe(k, [[0, 1.76, -3.27], [0, 1.95, -3.27]], .022); pipe(k, [[0, 1.94, -3.27], [0, 1.97, -2.92]], .017); pipe(k, [[0, 1.82, -3.26], [0, 1.95, -3.0]], .013); k.at(0, 1.98, -2.9, () => box(k, .05, .1, .04, { m: 'frame', b: .008 }))
    })))
    return { tur: frontGun251(rig, camo, { gun: mg42, z: -.4 }) }
  },
}

// ================================================================ the other versions
/** The running gear of the 251 with its wheels and links as thick as the real ones: it stands on the ground beside front wheels of radius .46. */
export function gear251(rig) {
  const L = f => (k, q) => real(k, () => f(k, q / M)), m = a => a.map(v => v * M), z = i => .328 - i * .37
  gear(rig, { half: .8 * M, w: .28 * M, pitch: .14 * M, in: .042 * M, sag: .012, rest: m([z(5), z(3), z(1)]), link: (k, w, p) => k.at(0, 0, 0, () => padLink(k, w, p), [0, 0, 0], [1, .75, 1]), road: [{ at: m([z(0), z(2), z(4)]), y: .377 * M, r: .287 * M, look: L((k, r) => innerWheel(k, r, { six: true })) }, { at: m([z(1), z(3), z(5)]), y: .377 * M, r: .287 * M, look: L((k, r) => outerWheel(k, r, { eight: true })) }], sprocket: { at: m([.978, .5]), r: .3 * M, look: L((k, r) => driveWheel(k, r, { w: .23, deep: true })) }, idler: { at: m([-1.995, .42]), r: .285 * M, look: L((k, r) => innerWheel(k, r, { x: .06, hub: .05, six: true })) } })
  roll(rig, [[.825, 2.2, .46, .2]], wheelLooks.german)
  rig.add('drive', null, k => real(k, () => { k.at(-.72, .43, 2.2, () => k.rod(.045, 1.44, { axis: 'x', m: 'frame', n: 8 })); bent(k, [[2.24, .6], [2.16, .6]], -.66, .66, .05, { m: 'frame' }); for (const s of [1, -1]) beam(k, [s * .7, .46, 2.2], [s * .4, .52, 1.5], .05, .05, { m: 'frame' }) }))
}

// ---------------------------------------------------------------- Ausf. C: the corners of the left half of its hull, [x, y, z] in metres, from its side plan
const C = { roof: [.66, 1.75, .37], roofEnd: [.66, 1.75, -2.75], fold: [1.05, 1.33, .64], knee: [.95, 1.26, .98], foldEnd: [1.05, 1.31, -2.75], visor: [.855, 1.54, .505], noseTop: [.335, 1.31, 2.318], noseSide: [.55, 1.05, 2.406], noseLow: [.445, .61, 2.556], lip: [.405, .475, 2.49], door: [.665, 1.73, -2.77], doorFold: [.7, 1.31, -3.12], doorLow: [.5, .64, -2.75] }
const CNOSE = [0, .322, .947], CLIP = [0, -.44, .898], CTOP = [0, .992, .1259], CFRONT = [0, .5408, .8412], cHood = z => 1.54 - (z - .505) * .1269, doorAt = y => (y > 1.31 ? -2.77 - (1.73 - y) * .8333 : -2.75 - (y - .64) * .5522), noseAt = (y, d = 0) => 2.318 + (1.31 - y) * .34 + d
/**
 * The hull of the Ausf. C (and A, B): the sides fold in again over the fenders, a six-sided nose plate with a lip that turns in below it, armoured hoods over the air slits at both sides of the engine, and a back that bulges out in a wedge: 1.4 wide in the middle with two doors of half a metre each, a slanting cheek at each side.
 * bins: the lockers on the fenders. cowls: the hoods at the engine (Ausf. C only). open: the driver's flap stands open ('both': the other one too). wide: the side walls of the crew's room are replaced by the wider ones of the flak, see WIDE and wideSide(). Returns the ids of the faces for crosses: left, right, doors [left, right], nose.
 */
export function hullC(k, { bins = true, cowls = true, open = true, wide = false } = {}) {
  const h = C, ids = { doors: [], lows: [] }, add3 = (a, n, d) => a.map((v, i) => v + n[i] * d), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  k.mirror(s => {
    const side = panel(k, wide ? [h.roof, h.visor, h.fold, WIDE.d1, WIDE.a1] : [h.roof, h.visor, h.fold, h.foldEnd, h.roofEnd], { hi: [4] }), n = side.n, bend = [.719, 1.4797, .98]; ids[s > 0 ? 'left' : 'right'] = wide ? wideSide(k, h) : side.id; let hood; k.one(() => { panel(k, [h.visor, bend, h.knee, h.fold], { hi: [0] }); hood = panel(k, [bend, h.noseTop, h.noseSide, h.knee], { hi: [0] }) })
    // under the fold it draws in to the fenders
    panel(k, [h.fold, h.foldEnd, [.72, .95, -2.72], [.72, .97, .78]], { out: [1, -.6, 0] }); panel(k, [h.knee, h.fold, [.72, .97, .78], [.66, .97, 1.12]], { out: [1, -.6, .3] }); panel(k, [h.knee, h.noseSide, h.noseLow, h.lip, [.45, .46, 1.25], [.66, .97, 1.12]], { out: [1, -.4, 0] })
    panel(k, [[.6, .98, 1.25], [.6, .97, -2.5], [.6, .42, -2.35], [.6, .42, 1.0]], { out: [1, 0, 0], m: 'frame' }); panel(k, [[.72, .95, -2.72], h.doorLow, [.6, .42, -2.35], [.6, .97, -2.4]], { out: [1, -.3, 0] })
    // the flap to look sideways, eyes and rivets
    put(k, [.785, 1.6154, .155], n, () => { box(k, .33, .026, .17, { b: .008 }); k.at(0, .012, 0, () => k.loft([{ y: 0, p: [[-.13, -.055], [.13, -.055], [.13, .055], [-.13, .055]] }, { y: .035, p: [[-.105, -.028], [.105, -.028], [.105, .028], [-.105, .028]], hi: true }], {})); k.at(0, .048, -.01, () => box(k, .16, .01, .018, { m: 'ink', b: 0 })) }); for (const z of wide ? [-2.52] : [-.2, -1.55]) put(k, [.725, 1.68, z], n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .008))
    seam(k, [.665, 1.7446, -.07], [1.045, 1.332, -.07], n); if (wide) rivets(k, [1.02, 1.36, .45], [1.02, 1.36, -.12], 3, n, .013); else rivets(k, [1.02, 1.36, .45], [1.02, 1.345, -2.6], 9, n, .013)
    // the armoured hood over the air slits: it stands off below and is open there
    const S = (u, v) => mix(mix(h.visor, h.noseTop, u), mix(h.knee, h.noseSide, u), v)
    if (cowls) { const a = S(.34, .28), b = S(.79, .28), c = add3(S(.82, .98), hood.n, .14), d = add3(S(.33, .98), hood.n, .16), e = S(.79, 1), f = S(.34, 1); k.one(() => { panel(k, [a, b, c, d], { out: hood.n, hi: [0], th: .015 }); panel(k, [b, c, e], { out: [0, 0, 1], th: .012 }); panel(k, [a, d, f], { out: [0, 0, -1], th: .012 }) }); for (const u of [.42, .7]) put(k, S(u, .25), hood.n, () => box(k, .1, .03, .07, { b: .007 })) }
    // the fender in one piece: over the wheel, down to a step, along the track, down at the end; with a turned edge
    const line = [[2.6, .965], [2.42, 1.08], [1.82, 1.09], [1.69, .72], [1.38, .72], [1.22, 1.03], [-.28, .935], [-2.32, .91], [-2.46, .88], [-2.62, .68]]; bent(k, line, .5, 1.014, .02, { wide: line.map((_, i) => [.5, i ? 1.014 : .93]) }); bent(k, line.map(([z, y]) => [z, y - .021]), 1.013, 1.04, .065, { wide: line.map((_, i) => (i ? [1.013, 1.04] : [.929, .956])) }); panel(k, [[1.005, .7, -2.622], [.59, .7, -2.622], [.59, .38, -2.635], [1.005, .38, -2.635]], { out: [0, 0, -1], th: .012 }); k.at(.8, .46, -2.634, () => k.lathe([[0, -.018], [.03, -.016], [.036, 0]], { axis: 'z', m: 'metal', n: 12 })); panel(k, [[1.035, .89, -2.0], [1.035, .87, -2.45], [1.035, .67, -2.62], [1.035, .67, -2.42], [1.035, .8, -2.12]], { out: [1, 0, 0], th: .012 })
    k.at(.92, 1.19, 1.05, () => box(k, .022, .36, .06, { b: .006 })) // the guard before the crew
    if (bins) for (let i = 0; i < 3; i++) k.at(.905, 1.085, -.63 - i * .687, () => { box(k, .24, .32, .675, { b: .012 }); k.at(0, .15, 0, () => box(k, .255, .03, .679, { b: .008 })); for (const z of [-.2, .2]) k.at(.125, .11, z, () => box(k, .02, .07, .05, { m: 'metal', b: .005 })) })
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  flat(h.roof, h.visor, { hi: [3], out: CFRONT }); ids.hood = flat(h.visor, h.noseTop, { out: CTOP, hi: [2] }).id; ids.lip = flat(h.noseLow, h.lip, { out: CLIP }).id; flat(h.lip, [.45, .46, 1.25], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, 1.0], [.6, .42, -2.35], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, 1.0], [.45, .46, 1.25], { out: [0, -1, .5], m: 'frame' })
  const nose = panel(k, [h.noseTop, h.noseSide, h.noseLow, R(h.noseLow), R(h.noseSide), R(h.noseTop)], { hi: [5], out: CNOSE }); ids.nose = nose.id; ids.NOSE = nose.n
  // the round cover over the hole for the crank, low in the middle of it
  put(k, [0, .72, noseAt(.72)], nose.n, () => { k.lathe([[.058, 0], [.056, .012], [.044, .018], [0, .018]], { n: 16, hi: [0] }); for (const s of [1, -1]) k.at(s * .022, .019, 0, () => box(k, .012, .006, .012, { m: 'ink', b: 0 })) })
  // two long lids over the engine with hinges, a filler cap, hooks to lift them
  const lid = [[.6, .97], [.36, 1.93], [.005, 1.93], [.005, .97]]; for (const s of [1, -1]) { const p = lid.map(([x, z]) => [s * x, cHood(z), z]); for (let i = 0; i < 4; i++) seam(k, p[i], p[(i + 1) % 4], CTOP, i % 2 ? .022 : .014); for (const z of [1.14, 1.76]) put(k, [s * (.6 - (z - .97) * .25), cHood(z), z], CTOP, () => box(k, .13, .03, .07, { b: .008 })); put(k, [s * .14, cHood(1.82), 1.82], CTOP, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .009)) } put(k, [0, cHood(2.12), 2.12], CTOP, () => k.lathe([[.08, 0], [.08, .014], [.065, .024], [0, .026]], { n: 16, hi: [1] }))
  // the flaps before the driver and the man beside him: his stands open
  for (const s of [1, -1]) put(k, [s * .36, 1.645, .4375], CFRONT, () => { box(k, .44, .02, .2, { b: .007 }); const up = open && (s > 0 || open === 'both'), flap = () => { k.loft([{ y: 0, p: [[-.19, -.075], [.19, -.075], [.19, .075], [-.19, .075]] }, { y: .042, p: [[-.16, -.04], [.16, -.04], [.16, .04], [-.16, .04]], hi: true }], {}); k.at(0, .044, -.02, () => box(k, .23, .01, .02, { m: 'ink', b: 0 })) }; if (up) { k.at(0, .012, -.01, () => box(k, .32, .01, .1, { m: 'ink', b: 0 })); k.at(0, .03, .08, () => k.at(0, 0, -.07, flap), [-1.05, 0, 0]) } else k.at(0, .008, 0, flap) })
  // the back: two doors in a wedge, the cheeks beside them, hinges, handles
  k.mirror(s => {
    const a = h.door, b = h.doorFold, c = h.doorLow, z = ([, y, w]) => [0, y, w]; const up = panel(k, [z(a), a, b, z(b)], { out: [0, .4, -1], hi: [0] }); ids.doors.push(up.id); ids.DOOR = up.n; const low = panel(k, [z(b), b, c, z(c)], { out: [0, -.4, -1], hi: [0] }); ids.lows.push(low.id); panel(k, [h.roofEnd, h.foldEnd, b, a], { out: [1, .3, -1] }); panel(k, [h.foldEnd, [.72, .95, -2.72], c, b], { out: [1, -.3, -1] })
    seam(k, [.004, 1.72, doorAt(1.72)], [.004, 1.32, doorAt(1.32)], up.n, .016); seam(k, [.004, 1.3, doorAt(1.3)], [.004, .65, doorAt(.65)], low.n, .016); seam(k, [.5, 1.72, doorAt(1.72)], [.5, 1.32, doorAt(1.32)], up.n); seam(k, [.5, 1.3, doorAt(1.3)], [.5, .71, doorAt(.71)], low.n); seam(k, [0, .71, doorAt(.71)], [.52, .71, doorAt(.71)], low.n); put(k, [.615, 1.52, doorAt(1.52)], up.n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .009), [-.5, 1, 0]); put(k, [.42, .685, doorAt(.685)], low.n, () => { box(k, .07, .02, .1, { b: .005 }); k.at(0, .012, .025, () => k.lathe([[.014, 0], [0, .01]], { n: 6, m: 'metal' })) })
  }); panel(k, [h.doorLow, [.6, .42, -2.35], [-.6, .42, -2.35], R(h.doorLow)], { out: [0, -1, -.5], m: 'frame' }); k.at(0, .585, -2.72, () => box(k, 1.1, .11, .07, { b: .012 })); k.at(-.03, 1.3, -3.13, () => { box(k, .1, .05, .03, { b: .008 }); k.at(-.02, -.05, -.012, () => box(k, .025, .11, .018, { m: 'metal', b: .005 })) }) // the latch on the fold, where both doors meet
  // the roof over the driver and the edge of the open top
  panel(k, [h.roof, [.66, 1.75, -.07], [-.66, 1.75, -.07], R(h.roof)], { out: [0, 1, 0], hi: [1, 3] }); for (const s of [1, -1]) if (!wide) beam(k, [s * .65, 1.755, -.07], [s * .65, 1.755, -2.74], .06, .03); beam(k, [.665, 1.757, -2.75], [-.665, 1.757, -2.75], .065, .036)
  return ids
}
/** The corners of the wider crew's room of the flak of 1942, left half: a at the edge of the old top, d on the old fold, b and c at the edge and the fold of the part that stands out, h at its hinges; 1 in front, 2 behind. Taken from three photos of one vehicle. */
const WIDE = { a1: [.66, 1.75, -.16], b1: [1.04, 1.75, -.72], c1: [1.18, 1.58, -.72], d1: [1.05, 1.33, -.22], h1: [.9, 1.04, -.58], a2: [.66, 1.75, -2.3], b2: [1.04, 1.75, -1.76], c2: [1.18, 1.58, -1.76], d2: [1.05, 1.315, -2.24], h2: [.9, 1.04, -1.9] }
/** One side of it (the left, in a mirror): fixed corners in front and behind, and between them the wall that can be let down on its hinges, so that the gun can fire low to the side. Returns the id of the wall, for the cross. */
function wideSide(k, h) {
  const { a1, b1, c1, d1, h1, a2, b2, c2, d2, h2 } = WIDE, off = (p, d) => [p[0] + d * .886, p[1] - d * .46, p[2]]
  panel(k, [a2, d2, h.foldEnd, h.roofEnd], { hi: [3] }); for (const P of [[a1, d1, c1, b1], [b2, c2, d2, a2]]) panel(k, P, { out: [1, .8, P[0] === a1 ? 1 : -1], hi: [3] })
  const up = panel(k, [b1, b2, c2, c1], { out: [.8, .6, 0], hi: [0] }), wall = panel(k, [c1, c2, d2, h2, h1, d1].map(p => off(p, .014)), { out: [.9, -.46, 0], hi: [0], th: .03 })
  // its hinges on blocks, two loops to pull it, a rod with a loop that locks its back edge
  k.one(() => { for (const z of [-.68, -1.02, -1.46, -1.8]) { k.at(.885, 1.035, z, () => k.rod(.02, .13, { axis: 'z', m: 'main', n: 8, b: .003 })); k.at(.82, 1.02, z, () => box(k, .14, .05, .06, { b: 0 })) } }); for (const z of [-.98, -1.5]) put(k, off([1.12, 1.47, z], .014), wall.n, () => pipe(k, [[-.05, 0, 0], [-.045, .035, 0], [.045, .035, 0], [.05, 0, 0]], .009, 'metal'))
  pipe(k, [[1.07, 1.35, -2.2], [.7, 1.765, -2.26], [.68, 1.83, -2.24], [.7, 1.83, -2.18], [.72, 1.765, -2.18]], .012, 'metal', 6); for (const z of [-1.0, -1.48]) put(k, [1.11, 1.665, z], up.n, () => box(k, .1, .02, .05, { b: 0 }))
  // the edge of the open top runs along it
  for (const [p, q] of [[[.65, 1.755, -.07], a1], [a1, b1], [b1, b2], [b2, a2], [a2, [.65, 1.755, -2.74]]]) beam(k, [p[0] - .012, 1.757, p[2]], [q[0] - .012, 1.757, q[2]], .045, .028)
  // only two lockers find room before it
  for (const z of [.6, .035]) k.at(.915, 1.115, z, () => { box(k, .23, .32, .555, { b: .012 }); k.at(0, .15, 0, () => box(k, .245, .03, .56, { b: .008 })); for (const e of [-.17, .17]) k.at(.12, .11, e, () => box(k, .02, .07, .05, { m: 'metal', b: .005 })) })
  return wall.id
}
/** Painted figures with the letters W, L and H, h high, on a surface with +Z up: for the number plates. on: the id of the plate below. */
const SIGN = { W: '04-00-12-20-24', L: '04-00-20', H: '00-04 24-20 02-22', '-': '02-22', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '14-01-21 23-20', 5: '24-04-02-12-21-10-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22' }
export function sign(k, text, h = .1, { m = 'ink', on, step = 3.05 } = {}) {
  const u = h / 4, w = h * .15, way = k.m.determinant() < 0 ? -1 : 1, W = text.length * step * u
  painted(k, on, () => k.one(() => { begin(k, m); [...text].forEach((c, i) => { const x0 = W / 2 - i * step * u - u * .5; for (const l of (SIGN[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .004, z]), [0, 1, 0]) } } }) }))
}
/** Lamps, rods, number, hooks and tools of the Ausf. C. lw: a vehicle of the air force, WL instead of WH. plate: how high the number sits on the nose. low: it sits on the lip below it. slit: the lamps wear their covers. mirror: false leaves out the round one on the left rod. */
export function fittingsC(k, ids, { no = '260183', tools = true, lw = false, plate = .87, low = false, slit = false, mirror = true } = {}) {
  const wh = lw ? 'WL' : 'WH', say = lw ? (k, t, h, { on }) => sign(k, t, h * 1.1, { on }) : stencil
  k.mirror(() => { pipe(k, [[.53, 1.0, 2.38], [.6, .98, 2.46], [.62, 1.0, 2.55]], .02, 'main'); k.at(.62, 1.105, 2.56, () => { headlamp(k, .11, { mask: slit }); k.at(0, -.12, -.01, () => box(k, .05, .05, .06, { b: .008 })) }) }); for (const s of [1, -1]) k.at(s * .985, 1.085, 2.4, () => widthRod(k, .42)); if (mirror) k.at(.985, 1.4, 2.38, () => k.lathe([[0, -.012], [.085, -.012], [.09, 0], [.085, .01], [0, .014]], { axis: 'z', m: 'main', n: 16 })); pipe(k, [[.54, 1.03, 2.3], [.52, 1.06, 2.28], [.52, 1.12, 2.28]], .018, 'main'); kit(k, [.52, 1.1, 2.28], [0, 1, 0], () => notek(k), undefined, .8)
  put(k, low ? [0, .54, 2.522] : [0, plate, noseAt(plate)], low ? CLIP : ids.NOSE, () => { box(k, .54, .016, low ? .11 : .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .01, 0, () => say(k, wh + '-' + no, .066, { m: 'ink', on: id, gap: .3 })) }); for (const s of [1, -1]) { beam(k, [s * .455, .66, 2.3], [s * .445, .655, 2.55], .022, .07); k.at(s * .445, .645, 2.54, () => towHook(k, .9)) } k.at(0, .585, -2.77, () => towHook(k, 1.3), [0, Math.PI, 0]); silencer251(k, 1.545, .725)
  if (tools) { kit(k, [-.82, 1.1, 2.12], [0, 1, 0], () => tool(k, 'shovel', .55), [.12, 0, 1]); kit(k, [.86, 1.1, 2.05], [0, 1, 0], () => tool(k, 'pick', .62), [-.05, 0, 1]); kit(k, [-.9, 1.0, .42], [0, 1, .063], () => tool(k, 'axe', .8)); kit(k, [.9, 1.0, .42], [0, 1, .063], () => tool(k, 'bar', .75)) }
  // at the end of both fenders the number, the lamp for the convoy left and a round one right
  k.mirror(s => { put(k, [.82, .79, -2.545], [0, .64, -.768], () => { k.at(0, .008, 0, () => box(k, .37, .014, .2, { m: 'accent', b: .004 })); const id = k.piece; k.at(s * .01, .017, .048, () => say(k, wh, .064, { m: 'ink', on: id })); k.at(s * .01, .017, -.045, () => say(k, no, .064, { m: 'ink', on: id })) }); if (s > 0) k.at(.86, .955, -2.43, () => box(k, .14, .07, .07, { m: 'frame', b: .01 })); else k.at(.95, .96, -2.42, () => k.lathe([[0, .04], [.035, .035], [.05, 0], [.05, -.03], [0, -.034]].reverse(), { axis: 'z', n: 12, m: 'main' })) })
}
/** Crosses on the sides and on the right door of an Ausf. C. z: where on the side. */
const crossesC = (k, ids, army, { z = -1.35, r = .24 } = {}) => { for (const s of [1, -1]) kit(k, [s * .8812, 1.515, z], [s * .733, .68, 0], () => painted(k, s > 0 ? ids.left : ids.right, () => mark(k, army, r))); kit(k, [-.36, 1.52, doorAt(1.52) - .008], ids.DOOR, () => painted(k, ids.doors[1], () => mark(k, army, r * .8))) }
/** The machine gun with its shield over the driver, on the edge of the roof. gun: mg34 or mg42. main false: it is only the second gun, and stays as it is. */
export function frontGun251(rig, camo, { gun = mg34, main = true, shield = true, z = -.22 } = {}) {
  const tur = rig.node(null, [0, 1.76 * M, z * M]), g = rig.add(main ? 'main' : 'secondary', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { k.lathe([[.07, 0], [.07, .03], [.03, .05], [.03, .13], [0, .14]], { m: 'frame', n: 12 }); k.at(0, .18, 0, () => { if (shield) gunShield251(k, { y0: -.17, z: .24, lean: .36 }); gun(k) }) })))
  if (main) rig.main = { ...g, mouth: [[0, .18 * M, .79 * M]] }
  return tur
}
/** The front seats, the wheel, the floor: what every version has inside. */
export function front251(k, { back = -2.7 } = {}) { k.at(0, .6, (back + .55) / 2, () => box(k, 1.18, .03, .55 - back, { m: 'frame', b: .008 })); seats251(k) }

// ---------------------------------------------------------------- the heavy rocket frame
/** A crate that is its own launcher, with a 28 cm rocket in it: open wooden frames, 1.29 long. It fires along +Y, its foot at 0; +X is its outer side. */
export function rocketCrate(k, { l = 1.29, w = .39, wood = 'trim', shell = 'panel' } = {}) {
  const a = w / 2 - .024
  k.one(() => { for (const x of [a, -a]) for (const z of [a, -a]) k.at(x, l / 2, z, () => brick(k, .048, l, .048, { m: wood })) })
  for (const y of [.05, l * .5, l - .05]) k.one(() => { for (const s of [1, -1]) { k.at(s * (w / 2 + .008), y, 0, () => brick(k, .03, .1, w + .05, { m: wood })); k.at(0, y, s * (w / 2 + .008), () => brick(k, w + .046, .1, .03, { m: wood })) } })
  // the rocket: a blunt fat shell on a thin motor
  k.lathe([[0, .02], [.1, .02], [.105, .1], [.075, .13], [.075, l * .4], [.142, l * .49], [.142, l * .8], [.125, l * .88], [.08, l * .94], [.03, l * .97], [0, l * .985]], { m: shell, n: 12, hi: [5] }); k.lathe([[.144, l * .69], [.144, l * .72]], { m: 'accent', n: 12 })
}
/** The Wurfrahmen 40 for one side (the left; mirror it): two rails on brackets along the hull with three upright plates, a crate leaning forward on each. up: how steep (radians). at: the z of the feet. Returns the muzzles. */
export function wurfrahmen(k, { x = 1.32, y = .7, at = [-.5, -1.42, -2.34], up = 1.25, l = 1.29 } = {}) {
  const t = Math.PI / 2 - up, out = []
  for (const [h, q, in0] of [[1.05, 1.03, .8], [1.52, 1.03, .86]]) { beam(k, [q, h, .18], [q, h, -2.45], .05, .08); for (const z of [.0, -1.0, -1.95, -2.4]) beam(k, [in0, h, z], [q, h, z], .06, .06) }
  for (const z of at) {
    k.at(x - .235, 1.3, z + .32, () => { box(k, .022, .9, .6, { b: .006 }); k.at(.016, -.3, -.2, () => k.rod(.03, .02, { axis: 'x', m: 'metal', n: 8 })); k.at(.014, .02, .22, () => box(k, .01, .5, .03, { m: 'ink', b: 0 })) })
    k.at(x, y, z, () => { rocketCrate(k, { l }); beam(k, [-.215, .35, -.2], [-.215, .35, .2], .03, .05, { m: 'metal' }); beam(k, [-.215, .92, -.2], [-.215, .92, .2], .03, .05, { m: 'metal' }); out.push([x, y + Math.cos(t) * l, z + Math.sin(t) * l]) }, [t, 0, 0])
  }
  return out
}

// Sd.Kfz. 251 with the Wurfrahmen 40 ("Stuka zu Fuß"): three open crates with a fat 28 cm rocket each on both sides, leaning forward and higher than the hull, and a cranked rod to aim with at the right of the nose. The hull is the Ausf. C with its folded sides and the wedge of its doors, the MG 34 with its shield stands on the roof.
models['de-sdkfz-251-wurfrahmen'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...GREY, panel: '#4d5148' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.6, cover: .3, seed: 6, long: 1.6, m: 'panel' })] : [], army = u.army ?? 'de'
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k, { bins: false }); fittingsC(k, ids, { no: '304629' }); crossesC(k, ids, army, { r: .2 })
      plain(k, () => { front251(k); for (const s of [1, -1]) { k.at(s * .4, .74, -1.65, () => box(k, .38, .26, 1.7, { b: .012 })); k.at(s * .4, .9, -1.65, () => box(k, .36, .07, 1.66, { m: 'frame', b: .02 })) } k.at(-.42, 1.02, .42, () => radio(k, .36, .24)) })
      kit(k, [-.4, 1.0, -1.7], [0, 1, 0], () => bedroll(k, 1.0, .2, 'trim'), [1, 0, .2]); kit(k, [-.9, .99, .72], [0, 1, .06], () => bedroll(k, .6, .15, 'trim'), [1, 0, .15])
      // the rod to aim with: a holder at the side of the nose, the thin rod bends forward and goes on up; and the aerial
      beam(k, [-.485, 1.14, 2.2], [-.43, 1.44, 2.2], .07, .03); pipe(k, [[-.435, 1.3, 2.23], [-.435, 1.53, 2.23], [-.435, 1.545, 2.36]], .014, 'metal'); k.at(-.435, 1.53, 2.37, () => k.rod(.015, .52, { axis: 'y', m: 'rubber', n: 6 })); k.at(.6, 1.77, -.95, () => k.lathe([[.028, 0], [.022, .08], [.008, .12], [.005, .95], [0, .95]], { m: 'frame', n: 6 }))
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
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k); fittingsC(k, ids, { no: '521804', tools: false }); crossesC(k, ids, army, { z: -1.2, r: .2 }); plain(k, () => { front251(k); load251(k) })
      // more of it strapped on: rolls on the front fenders, a pack at the guard, cans before the lockers, spare links on the nose
      kit(k, [-.82, 1.125, 2.0], [0, 1, 0], () => bedroll(k, .95, .16), [1, 0, -.12]); kit(k, [.8, 1.125, 1.95], [0, 1, 0], () => bedroll(k, .95, .16), [1, 0, .12]); for (const s of [1, -1]) for (const z of [.02, .22]) kit(k, [s * .88, .99, z], [0, 1, 0], () => jerrycan(k, { m: 'panel' }), [1, 0, 0], .95)
      kit(k, [0, 1.13, noseAt(1.13, .035)], ids.NOSE, () => spareTrack(k, 4, padLink, .28 * M, .15 * M))
    })))
    return { tur: frontGun251(rig, camo) }
  },
}

/** Lamps, rods, number, spare links, hooks, silencer and tools of the Ausf. D, on what hullD() gives. spare, cross, mirror: false leaves out the links on the nose, the crosses, the round mirror on the left rod. */
export function fittingsD(k, { nose, back, lids }, { army = 'de', no = '173605', tools = true, spare = true, cross = true, mirror = true, say = stencil } = {}) {
  const on = (y, d = .012) => [0, y, 2.25 + (1.33 - y) * .3397 + d]; if (spare) kit(k, on(1.14, .035), nose, () => spareTrack(k, 5, padLink, .28 * M, .15 * M)); put(k, on(.89, .022), nose, () => { box(k, .5, .02, .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .012, 0, () => say(k, no ? 'WH-' + no : 'WH', .064, { m: 'ink', on: id, gap: .3 })) }); silencer251(k)
  // a hook at each side of the nose on a strap along the hull
  for (const s of [1, -1]) { beam(k, [s * .49, .7, 2.2], [s * .485, .7, 2.5], .022, .07); k.at(s * .485, .68, 2.47, () => towHook(k, .85)) }
  // on the left fender the lamp on its stand; a rod with a ball on both, the left one carries the round mirror
  k.at(.72, 1.105, 2.3, () => { k.lathe([[.065, 0], [.05, .03], [.028, .05], [.028, .1]], { m: 'main', n: 10 }); k.at(0, .17, .01, () => headlamp(k, .1, { mask: true })) }); pipe(k, [[.7, 1.13, 2.24], [.6, 1.13, 2.26], [.56, 1.0, 2.32], [.52, .78, 2.38]], .012, 'main', 5); for (const s of [1, -1]) k.at(s * .97, 1.105, 2.44, () => widthRod(k, .42)); if (mirror) k.at(.97, 1.41, 2.42, () => k.lathe([[0, -.012], [.085, -.012], [.09, 0], [.085, .01], [0, .014]], { axis: 'z', m: 'main', n: 16 }))
  if (tools) { kit(k, [-.82, 1.115, 2.12], [0, 1, 0], () => tool(k, 'shovel', .62), [.12, 0, 1]); kit(k, [.88, 1.115, 2.0], [0, 1, 0], () => tool(k, 'pick', .7), [0, 0, 1]) }
  if (cross) for (const [i, s] of [1, -1].entries()) kit(k, [s * 1.022, 1.112, -1.105], [s, -.17, 0], () => painted(k, lids[i], () => mark(k, army, .17))); if (cross) kit(k, rear(-.5, 1.0, .032), back, () => painted(k, lids[3], () => mark(k, army, .16)))
  // behind: the hitch, and at the left the number on a flap with the lamp for the convoy over it
  k.at(0, .56, -2.72, () => towHook(k, 1.3), [0, Math.PI, 0]); panel(k, [[1.02, .92, -2.6], [.74, .92, -2.6], [.74, .6, -2.66], [1.02, .6, -2.66]], { out: [0, 0, -1], th: .012 }); put(k, [.88, .745, -2.633], [0, .1843, -.9829], () => { k.at(0, .008, 0, () => box(k, .26, .014, .19, { m: 'accent', b: .004 })); const id = k.piece; k.at(0, .017, no ? .045 : 0, () => stencil(k, 'WH', .052, { m: 'ink', on: id })); if (no) k.at(0, .017, -.045, () => say(k, no, .052, { m: 'ink', on: id })) }); k.at(.88, .97, -2.62, () => { box(k, .14, .08, .07, { m: 'frame', b: .01 }); k.one(() => { for (const x of [-.045, -.015, .015, .045]) k.at(x, .01, -.037, () => box(k, .016, .035, .006, { m: 'metal', b: 0 })) }) })
}
/** A 14 mm flame projector on the edge of a wall, 0 is its pin: a thick tube between two plates that lean and sweep back, a gauge, a long grip and a fork for the shoulder behind it. It points to +Z and is .98 long. */
export function flameGun(k, { l = .98 } = {}) {
  k.at(0, -.03, 0, () => box(k, .13, .16, .14, { m: 'frame', b: .014 })); k.lathe([[.035, .04], [.035, .1], [.05, .11], [0, .12]], { m: 'metal', n: 10 })
  const p = (x, y) => [x, y, .17 - y * .42 - Math.abs(x) * .5]; for (const s of [1, -1]) panel(k, [p(s * .07, -.04), p(s * .4, -.04), p(s * .4, .33), p(s * .07, .37)], { out: [s * .4, .3, 1], th: .014, hi: [2] }); beam(k, [-.09, .06, .11], [.09, .06, .11], .05, .04)
  k.at(0, .15, 0, () => {
    k.lathe([[0, -.16], [.04, -.16], [.045, -.13], [.045, .1], [.056, .12], [.056, l - .26], [.064, l - .25], [.064, l - .02], [.056, l], [.036, l]], { axis: 'z', m: 'main', n: 12, hi: [7] }); k.lathe([[.036, l], [.03, l - .08], [0, l - .08]], { axis: 'z', m: 'ink', n: 10 }); for (const z of [.22, l - .3, l - .08]) k.lathe([[.06, z], [.071, z], [.071, z + .022], [.06, z + .022]], { axis: 'z', m: 'metal', n: 10 }); pipe(k, [[.0, .062, .15], [.0, .085, .3], [.0, .085, l - .3], [.0, .062, l - .22]], .01, 'metal', 5)
    pipe(k, [[0, 0, -.14], [0, .02, -.52]], .017, 'metal'); k.at(0, .021, -.62, () => k.lathe([[0, 0], [.026, .0], [.026, .13], [0, .13]], { axis: 'z', m: 'frame', n: 8 })); pipe(k, [[-.1, -.03, -.42], [-.06, 0, -.34], [0, .012, -.36], [.06, 0, -.34], [.1, -.03, -.42]], .009, 'metal', 5); k.at(-.08, .06, -.1, () => k.lathe([[0, -.03], [.045, -.03], [.05, 0], [.04, .012], [0, .012]].reverse().map(([a, b]) => [a, -b]), { axis: 'z', m: 'metal', n: 12 }))
  })
  return [0, .15, l]
}

// Sd.Kfz. 251/16: the flame carrier. A thick flame projector between two shield plates on each side wall, the right one half a metre ahead of the left, with hoses to a pump at the back, two tanks inside instead of benches, the shielded MG 42 in front. The hull is the Ausf. D.
models['de-sdkfz-251-16-flame'] = {
  family: 'de-sdkfz-251', real: true, paint: DE,
  build(rig, u) {
    const camo = [bands({ width: .8, gap: 1.75, slant: .45, wave: 1, seed: 8, at: .9, m: 'panel' }), bands({ width: .55, gap: 2.0, slant: -.3, wave: 1, seed: 21, at: 2.0, m: 'trim' })], army = u.army ?? 'de', turn = .5, at = s => [.655, 1.79, s > 0 ? -1.8 : -1.27]
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const h = hull(k); fittingsD(k, h, { army, no: '543302' })
      plain(k, () => {
        front251(k, { back: -2.7 }); k.at(-.42, 1.02, .42, () => radio(k, .36, .24))
        k.mirror(() => { k.at(.52, 1.2, -2.78, () => k.lathe([[0, 0], [.2, .02], [.27, .09], [.27, 1.16], [.2, 1.23], [0, 1.25]], { axis: 'z', m: 'panel', n: 11, hi: [1, 3] })); for (const z of [-2.45, -1.85]) k.at(.52, 1.2, z, () => k.lathe([[.272, 0], [.282, 0], [.282, .04], [.272, .04]], { axis: 'z', m: 'metal', n: 12 })); k.at(.5, 1.465, -2.35, () => k.lathe([[.1, 0], [.1, .025], [.08, .035], [0, .035]], { m: 'metal', n: 14, hi: [1] })); k.at(.41, .77, -2.1, () => box(k, .34, .34, 1.2, { b: .01 })); k.at(.865, 1.11, -1.05, () => box(k, .2, .3, 2.9, { b: .012 })) })
        // the pump between the tanks at the back, and a hose from it to each projector in a wide bow
        k.at(0, .85, -2.62, () => { box(k, .36, .44, .4, { m: 'frame', b: .02 }); k.at(0, .24, 0, () => k.lathe([[.12, 0], [.12, .1], [.09, .14], [0, .15]], { m: 'metal', n: 12, hi: [1] })) }); for (const s of [1, -1]) { const [x, y, z] = at(s); k.tube([[s * .12, 1.1, -2.5], [s * .12, 1.5, -2.42], [s * .24, 1.66, z - .62], [s * .44, 1.6, z - .3], [s * (x - .06), y - .05, z - .06]], .032, { m: 'rubber', n: 6, step: 3 }) }
      })
    })))
    frontGun251(rig, camo, { gun: mg42, main: false, z: -.4 })
    const mouths = [], g = rig.add('main', null, k => coat(k, { camo, off: [1, 0, 0] }, () => real(k, () => k.mirror(s => { const q = at(s); k.at(...q, () => { const [, y, l] = flameGun(k); mouths.push([s * (q[0] + Math.sin(turn) * l), q[1] + y, q[2] + Math.cos(turn) * l].map(v => v * M)) }, [0, turn, 0]) })))); rig.main = { ...g, mouth: mouths }
    return {}
  },
}
// ================================================================ the plain Ausf. C, the flak and the lamp
/** What a rifle squad finds in an Ausf. C: two long benches in two parts each on frames, high back cushions along the walls, the wireless set before the man beside the driver, a handle at each side of the doors. seat: the colour of the cushions. rear: on which sides the back part of the bench stands (1 left, -1 right). */
export function squadC(k, { seat = 'trim', rear: behind = [1, -1] } = {}) {
  front251(k, { back: -2.72 }); k.at(-.42, 1.02, .4, () => radio(k, .36, .24)); k.one(() => { for (const x of [-.12, 0, .12]) k.at(x, .62, -1.5, () => box(k, .03, .01, 2.3, { m: 'metal', b: 0 })) })
  k.mirror(side => {
    for (const [z, l] of [[-1.05, 1.17], [-2.12, .93]]) if (z > -2 || behind.includes(side)) {
      k.one(() => { for (const x of [.2, .53]) { for (const e of [-.48, 0, .48]) k.at(x, .74, z + e * l, () => box(k, .03, .28, .03, { b: 0 })); k.at(x, .87, z, () => box(k, .03, .03, l, { b: 0 })) } })
      k.at(.365, .9, z, () => k.loft([{ y: 0, p: rect(.35, l * .985, .03) }, { y: .06, p: rect(.36, l * .985, .04) }, { y: .085, p: rect(.31, l * .95, .05), hi: true }], { m: seat })); for (const e of [-.17, .17]) seam(k, [.21, .986, z + e * l], [.52, .986, z + e * l], [0, 1, 0], .01)
      k.at(.635, 1.2, z, () => box(k, .08, .36, l * .985, { m: seat, b: .025 }), [0, 0, -.1])
    }
    pipe(k, [[.52, 1.02, -2.72], [.44, 1.02, -2.66], [.44, 1.34, -2.66], [.52, 1.34, -2.72]], .016, 'main', 6)
  })
}
/** The low bow on the roof over the driver that keeps the front gun from firing into it. */
function gunBow(k) { const a = Array.from({ length: 9 }, (_, i) => { const t = (i / 4 - 1) * .86; return [Math.sin(t) * .72, 1.79, -.43 + Math.cos(t) * .72] }); pipe(k, a, .014, 'main', 6); for (const i of [0, 4, 8]) k.at(a[i][0], 1.775, a[i][2], () => box(k, .04, .03, .04, { b: 0 })) }
/** The arm at the back edge of the open top of an Ausf. C for the second machine gun: a post, a slanting arm to the front, a stay. gun: false leaves it bare. up: how steep the gun looks (radians); it looks to the back. back: how much further back the edge lies (Ausf. D: .55). */
function rearArmC(rig, gun = mg34, up = .42, back = 0) {
  const at = [0, 2.0, -2.27 - back]
  rig.add('body', null, k => real(k, () => k.at(0, 0, -back, () => { k.at(0, 1.76, -2.71, () => k.lathe([[.045, 0], [.045, .02], [.026, .04], [.026, .21], [.036, .22], [.036, .25], [0, .25]], { n: 10 })); pipe(k, [[0, 1.95, -2.7], [0, 1.97, -2.5], [0, at[1] - .04, -2.27]], .02, 'main', 7); pipe(k, [[0, 1.83, -2.69], [0, 1.94, -2.4]], .013, 'main', 6); for (const s of [1, -1]) k.at(s * .04, at[1] - .005, -2.27, () => box(k, .012, .09, .08, { m: 'frame', b: 0 })) })))
  if (gun) rig.add('secondary', rig.node(null, at.map(v => v * M), [-up, Math.PI, 0]), k => real(k, () => gun(k)))
}
/** A short whip aerial on its rubber foot, on a bracket at the right side of the hull. l: how long (kept short, or the vehicle gets small in its picture). */
export const aerial251 = (k, [x, y, z], l = .75) => { box3(k, x + .05, y - .01, z, .16, .03, .1); k.at(x, y, z, () => { k.lathe([[.05, 0], [.05, .03], [.034, .05], [.028, .12], [.016, .15], [0, .15]], { m: 'rubber', n: 10 }); k.lathe([[.0105, .14], [.008, l], [0, l]], { m: 'frame', n: 5 }) }) }
const box3 = (k, x, y, z, w, h, l, o) => k.at(x, y, z, () => box(k, w, h, l, { b: .006, ...o }))

// Sd.Kfz. 251/1 Ausf. C, as it left the works in the spring of 1942, dark grey: one six-sided nose plate, armoured hoods over the air slits beside the engine, three lockers in a row on each fender, sides that fold in again, a back that bulges out in a wedge, two MG 34, the front one behind its shield, benches for ten men.
models['de-sdkfz-251-1-ausf-c'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...GREY, main: '#6c757c', trim: '#6b4f38' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.5, cover: .32, seed: 29, long: 1.5, m: 'panel' })] : [], army = u.army ?? 'de'
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k); fittingsC(k, ids, { no: '253312' }); crossesC(k, ids, army, { z: -1.35, r: .21 }); plain(k, () => squadC(k))
      // the bow on the roof that keeps the gun from firing into it, the aerial at the right
      gunBow(k); aerial251(k, [-.8, 1.68, -.4])
    })))
    rearArmC(rig)
    return { tur: frontGun251(rig, camo) }
  },
}
/** The turning mount of a single 2 cm Flak 38: y = 0 on its turntable, the gun (flak38Gun) hangs at [0, F38, .15]. Two cheeks with a big ring each round the gun and openings behind it, the box of the gears with the sight over it, the gunner's seat at the right behind, the basket for the empty cases at the right. shield: the two halves before the gun and the slotted plate before the gunner. */
export const F38 = .5
export function flak38Mount(k, { shield = true } = {}) {
  const Y = F38, Z = .15
  k.lathe([[.5, -.05], [.53, -.04], [.53, -.012], [.5, 0], [0, 0]], { n: 26, hi: [2] })
  k.mirror(() => {
    // a cheek: a foot, the ring, bars that leave two openings
    k.at(.185, 0, 0, () => { k.at(0, Y, Z, () => k.lathe([[.17, -.02], [.225, -.02], [.225, .02], [.17, .02], [.17, -.02]], { axis: 'x', n: 20, hi: [1] })); beam(k, [0, .03, .36], [0, .03, -.5], .035, .06); beam(k, [0, .03, .34], [0, Y - .16, .3], .035, .1); beam(k, [0, .03, -.06], [0, Y - .19, .02], .035, .09); beam(k, [0, .03, -.44], [0, Y - .02, -.36], .035, .1); beam(k, [0, Y + .06, -.04], [0, Y + .06, -.62], .035, .09); beam(k, [0, Y - .2, .06], [0, Y - .16, -.38], .035, .07) })
    k.at(.215, Y, Z, () => k.lathe([[.05, 0], [.05, .02], [0, .025]], { axis: 'x', m: 'metal', n: 12 }))
  })
  // in front below the gun the spring box, behind the box of the gears, a round lid on it, a bed between the feet
  k.at(0, .2, .4, () => box(k, .3, .26, .16, { b: .015 })); k.at(0, Y + .14, -.5, () => box(k, .42, .14, .3, { b: .015 })); k.at(.08, Y + .21, -.52, () => k.lathe([[.06, 0], [.06, .025], [0, .03]], { m: 'metal', n: 12 })); k.at(0, .1, -.42, () => k.lathe([[.17, 0], [.17, .03], [0, .035]], { n: 18, hi: [1] }))
  // the sight on the box at the right, its rod to the gun
  k.at(-.2, Y + .21, -.44, () => { box(k, .09, .22, .14, { b: .012 }); k.at(-.02, .16, .02, () => { k.lathe([[0, -.1], [.062, -.1], [.07, -.085], [.07, .085], [.062, .1], [0, .1]], { axis: 'x', n: 14, hi: [2] }); k.at(-.13, .02, .0, () => { box(k, .11, .12, .15, { m: 'frame', b: .012 }); k.at(0, .01, -.13, () => k.lathe([[0, 0], [.03, 0], [.03, .07]], { axis: 'z', m: 'frame', n: 10 })) }) }) }); pipe(k, [[-.24, Y + .33, -.4], [-.235, Y + .16, .1]], .014)
  // two hand wheels at the right, the gunner's seat with its bent back
  k.at(-.3, Y, -.34, () => { put(k, [0, 0, 0], [-.55, .2, -1], () => { handWheelF(k, .13) }); pipe(k, [[.12, 0, .06], [0, 0, 0]], .024, 'metal', 7) }); k.at(-.29, Y - .22, -.44, () => put(k, [0, 0, 0], [-1, .2, -.2], () => handWheelF(k, .1)))
  k.at(-.45, 0, -.66, () => { beam(k, [.2, .05, .2], [0, .05, .02], .06, .05); k.lathe([[.03, 0], [.03, .24], [.05, .26]], { n: 9 }); k.at(0, .28, .02, () => k.plate([[-.18, -.15], [.18, -.15], [.2, .06], [.13, .18], [-.13, .18], [-.2, .06]], .025, { m: 'frame', b: .006 })); pipe(k, [[-.15, .29, -.14], [-.17, .34, -.22], [-.15, .6, -.27], [.15, .6, -.27], [.17, .34, -.22], [.15, .29, -.14]], .014, 'main', 6); k.at(0, .56, -.255, () => box(k, .3, .12, .03, { m: 'frame', b: .012 }), [-.12, 0, 0]) })
  // the basket: hoops with a net
  k.at(-.34, Y - .04, Z + .02, () => { for (const x of [-.13, .02, .12]) k.at(x, 0, 0, () => k.lathe([[.2, -.007], [.212, -.007], [.212, .007], [.2, .007], [.2, -.007]], { axis: 'x', m: 'metal', n: 14 })); k.one(() => { for (let i = 0; i < 12; i++) k.at(0, 0, 0, () => k.at(0, .206, 0, () => brick(k, .26, .007, .007, { m: 'metal' })), [i / 12 * Math.PI * 2, 0, 0]); for (let i = -2; i < 3; i++) k.at(-.137, 0, i * .075, () => brick(k, .006, Math.sqrt(.2 ** 2 - (i * .075) ** 2) * 2, .006, { m: 'metal' })) }) })
  if (!shield) return
  // the shield: each half leans out to a fold below the gun and back above it; a narrow piece between them is set back, with the slot for the gun
  const P = (x, y, d = 0) => [x, y < Y - .22 ? Y - .52 + (y - (Y - .52)) : y, (y < Y - .22 ? .48 + (y - (Y - .52)) * .6 : .66 - (y - (Y - .22)) * .72) - d], fold = Y - .22, top = Y + .3, low = Y - .5
  for (const s of [1, -1]) {
    const q = s > 0 ? 0 : .02; panel(k, [P(s * .12, fold), P(s * .12, top), P(s * (.44 - q), top), P(s * .49, top - .05), P(s * (.54 - q), fold)], { out: [0, .5, 1], th: .012, hi: [1, 2] }); panel(k, [P(s * .12, fold), P(s * (.54 - q), fold), P(s * .5, low + .1), P(s * .38, low), P(s * .12, low)], { out: [0, -.5, 1], th: .012, hi: [0] })
    panel(k, [P(s * .12, fold, -.01), P(s * .12, top, -.01), P(s * .12, top, .08), P(s * .12, fold, .08)], { out: [-s, 0, 0], th: .01 }); rivets(k, P(s * .3, fold + .05), P(s * .3, top - .06), 2, [0, .58, .81], .014); for (const y of [fold + .12, top - .1]) beam(k, [s * .19, y - .12, .22], P(s * .22, y, .02), .025, .03)
  }
  panel(k, [P(.12, fold + .33, .08), P(.12, top - .01, .08), P(-.12, top - .01, .08), P(-.12, fold + .33, .08)], { out: [0, .5, 1], th: .012 })
  // the plate before the gunner: one piece below, two uprights above, the sight looks through between them
  const G = (x, y) => [x, y, -.1 - (y - Y) * .5], O = { out: [0, .4, 1], th: .012 }
  panel(k, [G(-.23, Y + .02), G(-.23, Y + .16), G(-.42, Y + .16), G(-.48, Y + .16), G(-.74, Y + .16), G(-.72, Y - .12), G(-.3, Y - .12)], O); panel(k, [G(-.23, Y + .165), G(-.23, Y + .3), G(-.32, Y + .4), G(-.42, Y + .43), G(-.42, Y + .165)], { ...O, hi: [1, 2] }); panel(k, [G(-.48, Y + .165), G(-.48, Y + .43), G(-.6, Y + .43), G(-.62, Y + .4), G(-.68, Y + .4), G(-.74, Y + .33), G(-.74, Y + .165)], { ...O, hi: [1, 3, 4] }); for (const y of [0, .13]) beam(k, [-.2, Y + y * .6, -.12], G(-.4, Y + y), .025, .03)
}
const handWheelF = (k, r) => { k.lathe([[r - .011, 0], [r, -.011], [r + .011, 0], [r, .011], [r - .011, 0]], { m: 'frame', n: 14 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 0, r / 2, () => brick(k, .02, .012, r, { m: 'frame' })), [0, i / 4 * Math.PI * 2, 0]) }); k.at(0, .008, r, () => k.lathe([[.012, 0], [.015, .06], [0, .065]], { m: 'trim', n: 7 })) }

// The flak on a 251 of the air force, summer 1942 (ten were made, for trials with its armoured troops; later lists call the 2 cm on a 251 the 251/17): an Ausf. C whose crew's room is wider, with a wall on each side that lets down on hinges below; high in it a complete 2 cm Flak 38 with its bent shield and the slotted plate before the gunner; two lockers, spare links on the right side, a rope over the nose, WL on its plates.
models['de-sdkfz-251-17-flak'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...GREY, main: '#6f767a', trim: '#6b4f38' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.5, cover: .3, seed: 41, long: 1.5, m: 'panel' })] : [], army = u.army ?? 'de', at = [0, 1.42, -1.24]
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k, { wide: true, bins: false, open: false }); fittingsC(k, ids, { no: '128482', lw: true, low: true, slit: true }); for (const s of [1, -1]) put(k, [s * 1.085, 1.36, -1.24], [s * .886, -.46, 0], () => openCross(k, [s > 0 ? ids.left : ids.right]))
      plain(k, () => {
        front251(k, { back: -2.72 })
        // the stand of the gun: a frame on four legs with the flat triangle of the ground mount on it; boxes of rounds in the corners
        k.at(0, 1.25, at[2], () => { k.lathe([[.5, -.06], [.5, .08], [.46, .1], [0, .1]], { n: 26 }); for (const a of [.62, -.62, Math.PI]) k.at(0, 0, 0, () => beam(k, [0, 0, .3], [0, 0, .82], .2, .1), [0, a, 0]) }); for (const [x, z] of [[.45, -.58], [-.45, -.58], [.4, -1.9], [-.4, -1.9]]) beam(k, [x, .6, z], [x * .92, 1.2, z], .07, .07, { up: [0, 0, 1] })
        k.mirror(() => { for (const z of [-2.55, -2.2]) k.at(.42, .78, z, () => { box(k, .3, .34, .3, { m: 'panel', b: .015 }); k.at(0, .18, 0, () => box(k, .32, .03, .32, { m: 'panel', b: .008 })) }) })
      })
      // spare links in two rows at the right: on the seam behind the flap, and on the side of the hood
      kit(k, [-.86, 1.545, -.13], [-.733, .68, 0], () => spareTrack(k, 4, padLink, .15 * M, .13 * M), [-.3, .7, .28]); kit(k, [-.86, 1.28, .98], [-.8, .5, .35], () => spareTrack(k, 4, padLink, .15 * M, .13 * M), [-.2, .8, .1])
      // the padded rail on the front of the roof that keeps the barrel off the crew; a steel cable with an eye, slung from hook to hook just above the number
      for (const [y, z] of [[1.79, .29], [1.835, .25]]) { beam(k, [.62, y, z], [-.62, y, z], .05, .035, { m: 'rubber' }); for (const s of [1, -1]) beam(k, [s * .6, y, z], [s * .6, y, z - .3], .05, .035, { m: 'rubber' }) }
      k.tube([[-.44, .665, 2.6], [-.25, .655, 2.575], [0, .622, 2.59], [.25, .665, 2.57], [.45, .715, 2.57], [.515, .69, 2.55], [.47, .635, 2.575], [.25, .622, 2.59], [0, .615, 2.6]], .0135, { m: 'metal', n: 6, step: 3 }); k.tube([[0, .615, 2.6], [-.25, .605, 2.605], [-.43, .6, 2.605], [-.515, .64, 2.56], [-.46, .7, 2.575], [-.25, .675, 2.58]], .0135, { m: 'metal', n: 6, step: 3 }); k.at(-.375, .632, 2.612, () => k.lathe([[.026, -.011], [.045, -.011], [.045, .011], [.026, .011], [.026, -.011]], { axis: 'z', m: 'metal', n: 14 })); k.tube([[-.5, .63, 2.57], [-.46, .55, 2.575], [-.37, .5, 2.56], [-.32, .53, 2.57], [-.33, .6, 2.6]], .0135, { m: 'metal', n: 6, step: 3 })
      // the cross on the back lies over both doors and both halves of the wedge; a box on two legs at the right edge of the opening
      const D = ids.DOOR, L = [0, -.55, -.835]; for (const s of [1, -1]) for (const [n, id, y] of [[D, ids.doors[s > 0 ? 0 : 1], 1], [L, ids.lows[s > 0 ? 0 : 1], -1]]) corner(k, id, (a, b) => { const q = 1.31 + y * b * (y > 0 ? .77 : .876); return [s * a, q, doorAt(q)].map((v, i) => v + n[i] * .008) }, n, .29)
      for (const e of [-.05, .05]) k.at(-1.03, 1.81, -1.3 + e, () => k.rod(.008, .1, { m: 'metal', n: 5 })); k.at(-1.03, 1.9, -1.3, () => box(k, .06, .09, .18, { m: 'frame', b: .01 }))
    })))
    const tur = rig.node(null, at.map(v => v * M)), up = .2; let mouth
    rig.add('turret', tur, k => coat(k, { camo, off: [1.4, 0, 3.1] }, () => real(k, () => flak38Mount(k))))
    const g = rig.add('main', rig.node(tur, [0, F38 * M, .15 * M], [-up, 0, 0]), k => real(k, () => { mouth = flak38Gun(k, 1) })); rig.main = { ...g, mouth: [mouth.map(v => v * M)] }
    return { tur }
  },
}
/** A searchlight of 60 cm with the black filter for infrared light, along +Z, its pins (along X) at 0: a wide bezel with bolts and clamps, a domed back, two boxes that let the hot air out, a box with the lamp below. Returns the middle of its glass. */
export function lamp60(k) {
  k.lathe([[0, -.41], [.13, -.395], [.24, -.345], [.305, -.265], [.32, -.2], [.335, -.195], [.335, -.17], [.32, -.165], [.32, .02], [.335, .025], [.335, .05], [.32, .055], [.32, .19], [.352, .2], [.357, .215], [.357, .285], [.35, .3], [.288, .3]], { axis: 'z', n: 34, hi: [5, 9, 14, 15] }); k.lathe([[.29, .3], [.285, .285], [0, .295]], { axis: 'z', m: 'rubber', n: 34 })
  k.one(() => { for (let i = 0; i < 14; i++) k.at(0, 0, 0, () => k.at(0, .32, .3, () => k.lathe([[.013, 0], [.011, .009], [0, .011]], { axis: 'z', m: 'main', n: 6 })), [0, 0, (i + .5) / 14 * Math.PI * 2]) })
  for (const a of [.35, 1.75, -1.75, 2.75, -.6]) k.at(0, 0, 0, () => k.at(0, .345, .15, () => { box(k, .035, .035, .12, { b: 0 }); k.at(0, .022, -.03, () => box(k, .07, .014, .02, { m: 'metal', b: 0 })) }), [0, 0, a])
  // the two chimneys: one on top, one aslant at the left
  for (const a of [.06, -.86]) k.at(0, 0, 0, () => k.at(0, .32, -.08, () => { k.loft([{ y: -.02, p: rect(.2, .28, .01) }, { y: .05, p: rect(.22, .3, .01) }], {}); k.at(0, .105, 0, () => box(k, .29, .1, .37, { b: .012 })); k.at(0, .104, .186, () => box(k, .2, .05, .006, { m: 'ink', b: 0 })); k.at(0, .104, -.186, () => box(k, .2, .05, .006, { m: 'ink', b: 0 })) }), [0, 0, a])
  k.at(0, -.37, -.09, () => { box(k, .24, .16, .3, { b: .015 }); k.at(0, -.1, 0, () => box(k, .16, .06, .2, { b: .01 })) }); k.at(.06, -.38, -.29, () => k.at(0, 0, 0, () => k.lathe([[.035, 0], [.035, .17], [0, .17]], { n: 9 }), [.9, 0, 0]))
  for (const s of [1, -1]) { k.at(s * .32, 0, 0, () => k.lathe([[.075, 0], [.075, .03], [.05, .04], [.05, .14]].map(([r, x]) => [r, s * x]).sort((a, b) => a[1] - b[1]), { axis: 'x', n: 14 })) } pipe(k, [[.29, .16, .07], [.36, .2, .07], [.36, .2, -.08], [.29, .16, -.08]], .009, 'main', 5)
  return [0, 0, .3]
}
/** The sight for infrared light (Beobachtungsgerät 1251), along +Z: a can with a light cover in front, narrower behind, with its eyepiece. */
export function imageTube(k) {
  k.lathe([[0, -.36], [.03, -.36], [.03, -.29], [.045, -.28], [.045, -.21], [.075, -.2], [.08, -.08], [.12, .06], [.12, .2]], { axis: 'z', m: 'main', n: 16, hi: [6] }); k.lathe([[.12, .2], [.128, .205], [.128, .26], [.12, .27], [0, .27]], { axis: 'z', m: 'main', n: 16, hi: [2, 3] })
}
/** The stand that turns on the floor with the lamp on it: y = 0 on the floor, the pins of the lamp at [0, LAMP, .06]. A ring, two posts, a beam across them, a yoke; at its left the box with the switches and its cables, two long handles with loops, the sight below the beam, a seat and a hand wheel inside. */
export const LAMP = 2.06
export function lampStand(k) {
  const L = LAMP, B = L - .56, z = .06
  k.lathe([[.52, 0], [.52, .05], [.47, .06], [.47, .1], [.4, .11], [.4, .06], [0, .06]], { m: 'frame', n: 28, hi: [3] }); for (const s of [1, -1]) beam(k, [s * .36, .08, 0], [s * .36, B, 0], s > 0 ? .1 : .08, .1, { up: [0, 0, 1] }); beam(k, [.36, .14, 0], [-.36, .14, 0], .1, .09)
  // the beam, the yoke
  beam(k, [.5, B, 0], [-.5, B, 0], .1, .13); beam(k, [.5, B + .13, .05], [-.4, B + .13, .05], .03, .05); beam(k, [.455, B, 0], [.455, L + .06, z * .7], .07, .13, { up: [0, 0, 1] }); k.at(-.455, 0, 0, () => bent2(k, [[.07, B - .05], [.07, B + .2], [.12, L - .1], [.12, L + .08], [.0, L + .08], [-.03, L - .1], [-.06, B + .2], [-.06, B - .05]], .055))
  for (const s of [1, -1]) k.at(s * .5, L, z, () => k.lathe([[.06, 0], [.06, .03], [0, .035]].map(([r, x]) => [r, s * x]).sort((a, b) => a[1] - b[1]), { axis: 'x', m: 'metal', n: 12 }))
  // the box at the left with its rounded lid, a flat box before it, cables down along the post
  k.at(.55, L - .16, -.02, () => { box(k, .15, .4, .27, { b: .012 }); k.at(0, .2, 0, () => k.lathe([[0, -.135], [.074, -.135], [.074, .135], [0, .135]], { axis: 'z', n: 14, hi: [1] })); k.at(.08, .07, 0, () => box(k, .01, .012, .25, { m: 'ink', b: 0 })); k.at(.08, -.1, 0, () => box(k, .012, .02, .07, { m: 'metal', b: 0 })); k.at(.0, .02, -.16, () => box(k, .1, .28, .05, { b: .008 })) })
  for (const [i, x] of [.54, .59, .63].entries()) k.tube([[x, L - .36, -.02 + i * .05], [x, L - .52, -.03 + i * .05], [.5 + i * .02, B - .16, .03 + i * .03], [.45, B - .42, .05 + i * .02], [.43, .5, .04]], .017, { m: 'rubber', n: 5, step: 2 }); k.at(.44, B - .02, .09, () => { box(k, .09, .1, .09, { b: .01 }); pipe(k, [[.04, 0, 0], [.13, 0, 0], [.15, -.12, .04]], .013, 'metal', 6) })
  for (const s of [1, -1]) { const x = s * .53; pipe(k, [[x, L + .03, -.05], [x + s * .04, L + .07, -.22], [x + s * .06, L + .14, -.42]], .027, 'main', 8); pipe(k, [[x, B + .06, -.03], [x + s * .03, L - .3, -.12], [x + s * .06, L + .1, -.33]], .015, 'main', 6); pipe(k, [[x + s * .06, L + .02, -.4], [x + s * .06, L - .06, -.46], [x + s * .06, L - .04, -.53], [x + s * .06, L + .2, -.51], [x + s * .06, L + .23, -.44], [x + s * .06, L + .14, -.4]], .012, 'metal', 6) } k.at(-.59, L + .15, -.44, () => box(k, .08, .14, .012, { m: 'metal', b: 0 }))
  // the sight on its arm from the left post, a box on the post
  k.at(-.01, L - .76, .12, () => imageTube(k)); beam(k, [.36, L - .74, .06], [.06, L - .74, .04], .09, .06); k.at(-.0, L - .88, .05, () => box(k, .08, .12, .1, { b: .01 })); k.at(.27, L - 1.02, .02, () => { box(k, .11, .22, .09, { b: .008 }) }); k.at(0, L - .93, .3, () => { for (let i = 0; i < 6; i++) k.at(0, -i * .03, 0, () => k.lathe([[.03, 0], [.042, .015], [.03, .03]], { m: 'rubber', n: 9 })) })
  // inside: a wheel to turn it, a seat on bent tubes, two boxes
  k.at(.28, L - 1.02, -.12, () => put(k, [0, 0, 0], [0, .1, -1], () => handWheelF(k, .1))); for (const s of [1, -1]) pipe(k, [[s * .13, B - .25, -.04], [s * .13, .62, -.12], [s * .13, .56, -.32], [s * .04, .5, -.2], [s * .04, .12, -.1]], .017, 'main', 6); k.at(0, .6, -.28, () => k.plate(rect(.34, .3, .05), .05, { m: 'frame', b: .01 })); k.at(.2, .42, .06, () => box(k, .16, .3, .16, { m: 'frame', b: .01 })); k.at(-.1, .7, .06, () => box(k, .22, .24, .16, { m: 'frame', b: .01 }))
}
/** An outline [[z, y]...] with thickness t along X around x = 0. */
const bent2 = (k, P, t) => panel(k, P.map(([z, y]) => [t / 2, y, z]), { out: [1, 0, 0], th: t, hi: [3] })
/** A walkway of long slats, its middle at 0: l long (along Z), w wide, on cross bars every half metre. */
export function grating(k, l, w, n = 5) { k.one(() => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * w / (n - .35), 0, 0, () => brick(k, w / n * .5, .02, l, { m: 'trim' })) }); const c = Math.max(2, Math.round(l / .62)); k.one(() => { for (let i = 0; i < c; i++) k.at(0, -.022, (i / (c - 1) - .5) * (l - .08), () => brick(k, w, .025, .04)) }) }

/** What the driver of the lamp vehicle sees by at night: a small infrared lamp with an eight-sided rim on a post in the middle of the hood, before his open flap the viewer on its bracket, a cable into the cab. */
function driverSet(k) {
  const rim = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2; return [Math.cos(a) * .165, Math.sin(a) * .165] })
  k.at(.12, 1.83, .93, () => { k.lathe([[0, -.17], [.07, -.165], [.105, -.13], [.125, -.06], [.13, .03]], { axis: 'z', n: 18, soft: true }); k.at(0, 0, .05, () => k.loft([{ y: -.022, p: rim }, { y: .015, p: rim }, { y: .022, p: rim.map(([a, b]) => [a * .94, b * .94]), hi: true }], {}), [Math.PI / 2, 0, 0]); k.lathe([[.125, .073], [0, .078]], { axis: 'z', m: 'rubber', n: 18 }); k.at(0, -.14, -.04, () => box(k, .06, .06, .06, { b: .008 })) })
  pipe(k, [[.12, 1.7, .89], [.12, 1.49, .89]], .02, 'main', 7); k.at(.12, 1.5, .89, () => box(k, .12, .03, .12, { b: .006 }))
  k.at(.33, 1.6, 0, () => { k.lathe([[0, .55], [.025, .55], [.03, .6], [.052, .62], [.056, .74], [.04, .77], [.04, .93], [.05, .95]], { axis: 'z', n: 14, hi: [4] }); k.lathe([[.05, .95], [.062, .955], [.062, 1.05], [.056, 1.07]], { axis: 'z', m: 'metal', n: 14, hi: [1] }); k.lathe([[.056, 1.065], [0, 1.05]], { axis: 'z', m: 'glass', n: 14 }); for (const z of [.68, .88]) k.at(0, -.06, z, () => box(k, .07, .09, .035, { m: 'frame', b: .005 })) })
  k.tube([[.33, 1.65, .84], [.35, 1.74, .8], [.4, 1.76, .7], [.46, 1.72, .58], [.48, 1.64, .48]], .011, { m: 'rubber', n: 5, step: 3 })
}

// Sd.Kfz. 251/20 "Uhu", 1945: the infrared searchlight for the Panthers that fought at night. The hull is the Ausf. D in plain dark yellow, without a gun: a black glass of 60 cm in a drum with two hot-air boxes stands high over the back on a frame that turns on the floor, with its switch box, long handles and the sight below it; a long walkway of slats at the right, a short one at the left beside the lamp, a small lamp and a viewer for the driver on the hood.
models['de-sdkfz-251-20-uhu'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...DE, main: '#bda56c', trim: '#8c7148' },
  build(rig, u) {
    const at = [0, .64, -1.9]
    gear251(rig)
    rig.add('body', null, k => real(k, () => {
      const h = hull(k); fittingsD(k, h, { army: u.army ?? 'de', no: '188866', spare: false, cross: false, mirror: false })
      front251(k, { back: -2.5 }); k.at(-.42, 1.02, .42, () => radio(k, .36, .24)); for (const [x, z, a, b, c] of [[-.44, -.85, .3, .62, .7], [.46, -.8, .28, .5, .6]]) k.at(x, .62 + b / 2, z, () => { box(k, a, b, c, { m: 'panel', b: .012 }); k.at(-Math.sign(x) * a / 2, b * .2, 0, () => box(k, .01, b * .3, c * .7, { m: 'frame', b: 0 })) }); k.mirror(() => k.at(.865, 1.11, -1.05, () => box(k, .2, .3, 2.9, { b: .012 })))
      // the walkways: a long one at the right from the cab to the back, at the left only a short one beside the lamp, each on posts that stand on the fold of the hull
      for (const [s, z0, z1, at] of [[-1, .45, -3.0, [-.3, -1.5, -2.7]], [1, -1.05, -2.53, [-1.24, -1.84, -2.42]]]) { k.at(s * .89, 1.785, (z0 + z1) / 2, () => grating(k, z0 - z1, .42)); for (const z of at) { pipe(k, [[s * 1.06, 1.765, z], [s * 1.055, 1.3, z]], .015, 'main', 6); pipe(k, [[s * .67, 1.755, z], [s * 1.08, 1.755, z]], .012, 'main', 5); if (s < 0) pipe(k, [[-1.04, 1.34, z], [-.98, 1.765, z + .34]], .01, 'main', 5) } }
      pipe(k, [[1.03, 1.56, -2.5], [1.03, 1.56, -.95], [1.03, 1.59, -.91], [1.03, 1.56, -.88], [1.03, 1.53, -.91], [1.03, 1.55, -.95]], .008, 'metal', 5)
      // the one that goes before the cab lies folded back on the roof, its two feet on top; the knobs on the hood are for its legs
      k.at(0, 1.79, -.05, () => { k.at(0, 0, 0, () => grating(k, 1.26, .62, 6), [0, Math.PI / 2, 0]); for (const x of [-.05, .33]) k.at(x, .03, .06, () => box(k, .1, .045, .08, { m: 'frame', b: .008 })) }); for (const s of [1, -1]) put(k, [s * .6, 1.499, .9], [0, .9923, .1239], () => k.lathe([[.045, 0], [.045, .012], [.022, .022], [.018, .09], [0, .095]], { m: 'frame', n: 9 }))
      driverSet(k); aerial251(k, [-.58, 1.765, .33], .62)
    }))
    const tur = rig.node(null, at.map(v => v * M)); let mouth
    rig.add('turret', tur, k => real(k, () => lampStand(k)))
    const g = rig.add('main', rig.node(tur, [0, LAMP * M, .06 * M], [-.04, 0, 0]), k => real(k, () => { mouth = lamp60(k) })); rig.main = { ...g, mouth: [mouth.map(v => v * M)] }
    return { tur }
  },
}
export { hull as hullD, inside as inside251 }

// ================================================================ the short 75 mm gun, the ambulance, the mortar
/** A scissors telescope on its stem: two tubes side by side, bent at the top, looking to +Z. 0 is its foot, h how high the heads stand. */
export function scissorScope(k, h = .42) {
  k.lathe([[.03, 0], [.03, .03], [.016, .05], [.016, h * .4], [0, h * .4]], { m: 'frame', n: 8 }); k.at(0, h * .45, 0, () => box(k, .11, .07, .06, { m: 'frame', b: .01 }))
  for (const s of [1, -1]) { k.at(s * .035, h * .36, 0, () => k.lathe([[.018, 0], [.02, .05], [.02, h * .5], [.028, h * .52], [.028, h * .64], [0, h * .65]], { m: 'panel', n: 9 }), [0, 0, -s * .05]); k.at(s * .06, h * .94, .02, () => k.lathe([[0, -.03], [.024, -.03], [.024, .035], [.017, .036], [0, .03]], { axis: 'z', m: 'panel', n: 9 })); k.at(s * .034, h * .4, -.03, () => k.lathe([[0, -.05], [.015, -.05], [.015, 0]], { axis: 'z', m: 'rubber', n: 8 })) }
}
/** The base of a 75 mm round that stands on its nose in a bin. 0 is the middle of the base. */
const round75 = k => k.lathe([[.043, -.03], [.045, 0], [.016, .001], [0, -.004]], { m: 'panel', n: 8 })
/** The 7.5 cm K 37 L/24 of 1942 and 1943: a bare tube that slides in a thick round sleeve, a flat steel box around the cradle that swings with it, and inside the breech with its guard, the wheels to lay it and the telescope at the left. 0 is the trunnion in the axis of the bore, it fires along +Z. Returns the muzzle. */
export function kanone37(k) {
  const W = .215, lo = -.11, up = .14, zl = .43, zu = .3, n = [0, .461, .887], f = y => zl - (y - lo) * .52
  // the tube, free in its sleeve; the breech runs back with it
  k.moving('recoil', [0, 0, 0], () => {
    k.lathe([[.06, -.5], [.06, .5], [.054, .52], [.054, .955], [.05, .965], [.0375, .965], [.0375, .6], [0, .6]], { axis: 'z', m: 'main', n: 18, hi: [4] }); k.lathe([[.0372, .9], [.0372, .72], [0, .72]], { axis: 'z', m: 'ink', n: 12 })
    k.at(0, 0, -.62, () => { const o = (w, h, q) => [[-w, -h + q], [-w + q, -h], [w - q, -h], [w, -h + q], [w, h - q], [w - q, h], [-w + q, h], [-w, h - q]]; k.at(0, 0, 0, () => k.loft([{ y: -.14, p: o(.1, .125, .025) }, { y: .1, p: o(.1, .125, .025) }, { y: .15, p: o(.08, .09, .03) }], { m: 'frame' }), [Math.PI / 2, 0, 0]) })
    // the slot of the wedge, open to the back, with the bright chamber
    k.at(0, .01, -.763, () => { box(k, .11, .2, .008, { m: 'metal', b: 0 }); k.lathe([[0, -.012], [.046, -.012], [.046, 0]], { axis: 'z', m: 'ink', n: 14 }) }); k.at(.115, .06, -.62, () => { k.lathe([[.018, 0], [.018, .03], [0, .03]], { axis: 'x', m: 'metal', n: 8 }); beam(k, [.02, 0, 0], [.03, .11, -.05], .016, .022, { m: 'metal' }) })
  })
  k.lathe([[.0565, .74], [.0565, .768], [.07, .775], [.0845, .75], [.086, .74], [.086, .3]].reverse(), { axis: 'z', m: 'main', n: 20, hi: [2] }); k.lathe([[.0565, .74], [.054, .74]], { axis: 'z', m: 'ink', n: 16 })
  // the box: front plate in two pieces with its bolts, two sides, lid and floor
  panel(k, [[-W, lo, f(lo)], [W, lo, f(lo)], [W, .03, f(.03)], [-W, .03, f(.03)]], { out: n, th: .02, hi: [0] }); panel(k, [[-W, .032, f(.032) + .006], [W, .032, f(.032) + .006], [W, up, f(up) + .006], [-W, up, f(up) + .006]], { out: n, th: .026, hi: [0, 2] })
  for (const [y, r] of [[-.082, .009], [.05, .007]]) for (const x of [-.18, -.115, .115, .18]) put(k, [x, y, f(y) + .007], n, () => k.lathe([[r, 0], [r, .008], [0, .01]], { n: 6, m: 'main' }))
  k.mirror(() => panel(k, [[W - .008, lo, f(lo) - .01], [W - .008, up, f(up) - .01], [W - .008, up, -.14], [W - .008, lo, -.2]], { out: [1, 0, 0], th: .012, m: 'main' })); panel(k, [[-W, up - .006, zu], [W, up - .006, zu], [W, up - .006, -.14], [-W, up - .006, -.14]], { out: [0, 1, 0], th: .012 }); panel(k, [[-W, lo + .002, zl], [W, lo + .002, zl], [W, lo + .002, -.05], [-W, lo + .002, -.05]], { out: [0, -1, 0], th: .012 })
  // the cradle below the tube with the two cylinders, its pins
  k.at(0, -.1, -.24, () => box(k, .15, .1, .52, { b: .015 })); for (const s of [1, -1]) k.at(s * .045, .088, -.26, () => k.lathe([[0, -.3], [.03, -.3], [.034, -.27], [.034, .24], [0, .24]], { axis: 'z', m: 'main', n: 10 })); k.at(-.22, -.03, -.05, () => k.rod(.04, .44, { axis: 'x', m: 'metal', n: 10 }))
  // the guard around the breech: two sheets, a plate that stops the cases, the bag below it
  k.mirror(() => panel(k, [[.15, .06, -.3], [.15, .06, -.62], [.15, -.02, -.94], [.15, -.14, -.94], [.15, -.14, -.3]], { out: [1, 0, 0], th: .008 })); k.at(0, -.08, -.945, () => box(k, .31, .13, .014, { b: .004 })); k.at(0, -.26, -.84, () => k.loft([{ y: -.22, p: rect(.16, .2, .05) }, { y: -.08, p: rect(.26, .27, .05) }, { y: .1, p: rect(.27, .28, .04) }], { m: 'trim' }))
  // at the left: the telescope, which looks through the gap beside the box, and the wheels for height and side
  k.at(.248, .1, -.2, () => { k.at(0, 0, 0, () => k.lathe([[0, -.16], [.02, -.16], [.024, -.12], [.024, .16], [.03, .17], [.03, .27], [0, .27]], { axis: 'z', m: 'frame', n: 10, hi: [4] })); k.at(0, 0, .271, () => k.lathe([[.025, 0], [0, .004]], { axis: 'z', m: 'glass', n: 10 })); k.at(0, -.06, 0, () => box(k, .05, .12, .09, { m: 'frame', b: .01 })); k.at(0, .02, -.17, () => k.lathe([[0, -.03], [.03, -.03], [.03, .0]], { axis: 'z', m: 'rubber', n: 10 })) })
  k.at(.3, -.17, -.3, () => handWheel(k, .1), [0, 0, -Math.PI / 2]); k.at(.24, -.3, -.46, () => handWheel(k, .09), [-Math.PI / 2 + .3, 0, 0]); k.at(.2, -.17, -.28, () => box(k, .12, .13, .16, { m: 'frame', b: .015 })); pipe(k, [[.2, -.24, -.3], [.24, -.3, -.4]], .018, 'metal')
  return [0, 0, .965]
}
/** What carries the gun in the vehicle: a welded frame from the floor to the ring it turns on, the fork with its two cheeks, the gunner's seat. 0 is the trunnion, floor how far the floor lies below it. */
function mount37(k, floor = 1.11) {
  for (const s of [1, -1]) { panel(k, [[s * .2, -.5, .12], [s * .2, .05, .02], [s * .2, .05, -.1], [s * .2, -.5, -.3]], { out: [s, 0, 0], th: .016 }); for (const z of [.16, -.32]) beam(k, [s * .26, -floor, z], [s * .2, -.56, z * .8], .06, .06) }
  k.at(0, -.53, -.06, () => k.lathe([[.14, -.04], [.25, -.04], [.25, .0], [.22, .012], [.22, .04], [0, .04]], { m: 'main', n: 18, hi: [1] })); for (const z of [.16, -.32]) beam(k, [.26, -floor + .25, z], [-.26, -floor + .25, z], .05, .05)
  pipe(k, [[.2, -.5, -.2], [.34, -.62, -.42], [.36, -.58, -.62]], .022); k.at(.36, -.56, -.68, () => k.lathe([[0, 0], [.15, 0], [.165, .02], [.16, .05], [.1, .06], [0, .055]], { m: 'trim', n: 14, hi: [2] }))
}
/** A steel bin of rounds for the short 75 mm gun along a wall: n rows of two, the bases look up. 0 is the middle of its foot, it runs along Z. */
function bin75(k, n = 13, h = .3) { const l = n * .098 + .03; k.at(0, h / 2, 0, () => box(k, .24, h, l, { b: .01 })); k.at(0, h, 0, () => { box(k, .22, .012, l - .02, { m: 'ink', b: 0 }); k.one(() => { for (let i = 0; i < n; i++) for (const x of [-.05, .05]) k.at(x, .035, (i - (n - 1) / 2) * .098, () => round75(k)) }) }); for (const z of [-l * .3, l * .3]) k.at(-.122, h * .72, z, () => box(k, .012, .06, .04, { m: 'metal', b: 0 })) }

/** The canvas over the open body of an Ausf. C on low bows, from the roof over the driver to z1, tied down at the sides; open: behind z1 it is rolled up on its bow, and the last bow stands bare. */
function tilt251(k, { z1 = -1.78, m = 'panel' } = {}) {
  // its height over the edge along the vehicle: up at the bows, slack between them; folds run up from the cords; in front the hem stays above the side flaps
  const key = [[.24, .012], [.13, .11], [.02, .23], [-.1, .325], [-.22, .318], [-.48, .278], [-.78, .258], [-1.06, .282], [-1.26, .318], [-1.48, .29], [z1, .3]], T = [-1.25, -.95, -.62, -.3, 0, .3, .62, .95, 1.25], tie = [-.27, -1.52]
  const rows = key.flatMap(([z, h], i) => { const q = key[i + 1]; return q && i > 1 ? [[z, h], [(z + q[0]) / 2, (h + q[1]) / 2 - .004]] : [[z, h]] })
  const row = ([z, h], i) => { const near = Math.max(0, 1 - Math.min(...tie.map(t => Math.abs(t - z))) / .2), hem = .018 * (1 - near), f = Math.min(1, Math.max(0, -z / .16)), side = [[.68, 1.795], [.715 + f * .023, 1.78 - f * .014], [.735 + f * (.06 + hem), 1.745 - f * (.067 + hem)]], w = (i % 2 ? 1 : -1) * Math.min(1, h * 5); return [...[...side].reverse().map(([x, y]) => [x, y, z]), ...T.map(t => { const f = Math.abs(t) / 1.25, r = w * (.004 + .013 * f * f); return [Math.sin(-t) * .672 * (1 + r), 1.795 + h * Math.cos(t) ** .85 + r, z] }), ...side.map(([x, y]) => [-x, y, z])] }
  cloth(k, rows.map(row), { m })
  pipe(k, [[-.7, 1.752, .24], [-.655, 1.77, .245], [0, 1.768, .245], [.655, 1.77, .245], [.7, 1.752, .24]], .012, m, 5)
  // the roll at its end, over the bow; the bare bow behind it
  const arch = (z, h, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n - .5) * Math.PI; return [Math.sin(t) * .665, 1.79 + h * Math.cos(t) ** .85, z] }); k.tube([[-.77, 1.68, z1 - .03], ...arch(z1 - .03, .3, 8), [.77, 1.68, z1 - .03]], .058, { m, n: 7, step: 1 }); for (const x of [-.42, 0, .42]) k.at(x, 1.79 + .3 * Math.cos(Math.asin(x / .665)) ** .85, z1 - .03, () => k.at(0, 0, 0, () => k.lathe([[.06, -.012], [.066, -.012], [.066, .012], [.06, .012]], { axis: 'x', m: 'frame', n: 9 }), [0, 0, -Math.asin(x / .665) * .8]))
  pipe(k, [[-.65, 1.6, -2.5], ...arch(-2.5, .31), [.65, 1.6, -2.5]], .014, 'main', 6)
  // the cords at the sides, each to an eye on the wall
  k.mirror(() => { for (const z of tie) { pipe(k, [[.79, 1.68, z], [.825, 1.598, z - .01]], .008, 'metal', 5); put(k, [.82, 1.585, z - .01], [.733, .68, 0], () => pipe(k, [[-.025, 0, 0], [-.02, .022, 0], [.02, .022, 0], [.025, 0, 0]], .006, 'main', 4)) } })
}

// Sd.Kfz. 251/8, Ausf. C of 1942: the ambulance. No gun anywhere. White discs with a red cross on the hood before the driver, on both sides and across the two back doors, a canvas over low bows with two cords a side, all flaps shut. Inside two stretchers one above the other at the right, four seats at the left; the back of the canvas is rolled up.
const RED = '#ab2a22'
models['de-sdkfz-251-8-ambulance'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...GREY, main: '#6c757c', panel: '#7b775c', trim: RED }, paints: { dak: { main: SAND.main, panel: '#a3905f', trim: RED } },
  build(rig, u) {
    const army = u.army ?? 'de', dak = army === 'dak'
    gear251(rig)
    const g = rig.add('body', null, k => real(k, () => {
      const ids = hullC(k, { open: false }); fittingsC(k, ids, { no: dak ? '301948' : '268471', tools: false, mirror: false })
      // the red crosses: on the hood and in the middle of the side walls; in Africa on the nose plate, and on the sides larger and right behind the driver; behind one disc lies across the joint of both doors, the cross of the army low on the left one
      const disc = dak ? [.2, { arm: .9, w: .25 }] : [.155, { arm: .68, w: .19 }]; if (dak) put(k, [0, 1.13, noseAt(1.13)], ids.NOSE, () => redDisc(k, ids.nose, .14, { arm: .76, w: .24 })); else put(k, [0, cHood(.84) + .008, .84], CTOP, () => redDisc(k, ids.hood, .28, { arm: .65, w: .2 })); for (const s of [1, -1]) put(k, dak ? [s * .906, 1.485, -.49] : [s * .862, 1.532, -1.05], [s * .733, .68, 0], () => redDisc(k, s > 0 ? ids.left : ids.right, ...disc))
      const over = (y, d) => [0, y, doorAt(y)].map((v, i) => v + ids.DOOR[i] * d); put(k, over(1.53, .009), ids.DOOR, () => redDisc(k, ids.doors[1], .18, { arm: .82, w: .25 })); painted(k, ids.doors[1], () => seam(k, over(1.668, .008), over(1.392, .008), ids.DOOR, .008)); kit(k, [.31, 1.0, doorAt(1.0) - .008], [0, -.4834, -.8754], () => painted(k, ids.lows[0], () => mark(k, army, .16)))
      if (dak) { k.at(-1.0, 1.66, -2.35, () => { k.lathe([[0, 0], [.2, 0], [.212, .012], [.212, .03], [.205, .04], [.205, .25], [.213, .262], [.205, .274], [.205, .49], [.213, .502], [.205, .514], [.205, .72], [.212, .73], [.212, .748], [.2, .76], [0, .76]], { axis: 'z', m: 'panel', n: 18, hi: [2, 12] }) }); for (const z of [-2.15, -1.79]) { beam(k, [-.9, 1.44, z], [-1.12, 1.44, z], .04, .05); pipe(k, [[-.8, 1.62, z], [-.9, 1.85, z], [-1.06, 1.88, z], [-1.2, 1.76, z], [-1.21, 1.6, z], [-1.12, 1.44, z]], .01, 'main', 5) } }
      tilt251(k)
      plain(k, () => {
        front251(k, { back: -2.72 }); k.one(() => { for (const x of [-.12, 0, .12]) k.at(x, .62, -1.5, () => box(k, .03, .01, 2.3, { m: 'metal', b: 0 })) })
        k.at(-.34, .93, -1.56, () => stretcher(k)); k.at(-.46, 1.4, -1.56, () => stretcher(k)); for (const z of [-.72, -2.4]) { beam(k, [-.14, .6, z], [-.14, 1.37, z], .035, .035); beam(k, [-.14, 1.365, z], [-.86, 1.365, z], .035, .03); beam(k, [-.04, .89, z], [-.66, .89, z], .035, .03); beam(k, [-.05, .6, z], [-.05, .88, z], .03, .03) }
        k.at(.4, .6, -1.62, () => bench(k, 1.95, { n: 4, d: .38, h: .32, back: .42, gap: .1 }))
        // the chest for dressings at the front, behind the man beside the driver
        k.at(.62, 1.36, -.42, () => { box(k, .3, .26, .42, { m: 'panel', b: .015 }); k.at(0, .131, 0, () => redDisc(k, undefined, .09)) })
      })
    }))
    rig.main = { ...g, mouth: [[0, 1.5 * M, 2.6 * M]] } // it carries no gun: a shot would leave over the hood
    return {}
  },
}

// Sd.Kfz. 251/9 Ausf. D of the autumn of 1943, plain dark yellow: the "Stummel". A short fat 75 mm gun low beside the driver, in a bay cut out of the right half of his plate, with a wide shield on the roof behind it. There is only one flap, no shielded machine gun in front, no benches: 52 rounds stand at the walls.
models['de-sdkfz-251-9-stummel'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...YELLOW, main: '#bfa469', trim: '#8a6a48', panel: '#a98d4c' },
  build(rig, u) {
    const army = u.army ?? 'de', at = [-.22, 1.71, .2]
    gear251(rig)
    rig.add('body', null, k => real(k, () => {
      const h = hull(k, { cut: true }), say = (q, t, a, o) => sign(q, t, t[0] === 'W' ? a : a * .88, { ...o, step: 2.75 }); fittingsD(k, h, { army, no: '1621754', spare: false, mirror: false, say })
      // the shield behind the gun, its foot on the roof, leaning back, with the bay for the box; gussets hold it
      const S = (x, v) => [x, 1.752 + v, .19 - v * .6]; panel(k, [S(.06, 0), S(.64, 0), S(.63, .175), S(.615, .21), S(.58, .225), S(-.58, .225), S(-.615, .21), S(-.63, .175), S(-.64, 0), S(-.435, 0), S(-.435, .12), S(.06, .12)], { out: [0, .5, .86], th: .018, hi: [2, 3, 4, 5, 6] }); k.mirror(() => panel(k, [S(.625, .01), S(.62, .16), [.625, 1.758, -.03]], { out: [1, 0, 0], th: .012 })); for (const x of [-.55, .52]) put(k, S(x, .03), [0, .5, .86], () => k.lathe([[.012, .001], [0, .002]], { m: 'ink', n: 8 }))
      // the number of the vehicle, high on both sides
      for (const [i, s] of [1, -1].entries()) put(k, [s * .852, 1.529, -1.0], [s * .7557, .655, 0], () => sign(k, '534', .24, { on: h.sides[i], step: 2.7 }))
      plain(k, () => {
        k.at(0, .6, -1.1, () => box(k, 1.18, .03, 3.3, { m: 'frame', b: .008 })); k.one(() => { for (const x of [-.12, 0, .12]) k.at(x, .62, -1.75, () => box(k, .03, .01, 2.1, { m: 'metal', b: 0 })) }); k.mirror(() => k.at(.865, 1.11, -1.05, () => box(k, .2, .3, 2.9, { b: .012 })))
        k.at(.36, .6, .02, () => seat(k, { h: .26, back: .44 })); k.at(.36, 1.3, .36, () => steeringWheel(k, .2, { tilt: .5 })); beam(k, [.78, 1.27, .56], [.1, 1.27, .56], .14, .16)
        k.at(...at, () => mount37(k)); k.at(.42, .615, -2.0, () => bin75(k)); k.at(-.42, .615, -1.68, () => bin75(k), [0, Math.PI, 0])
        k.at(-.42, .78, -2.5, () => box(k, .36, .34, .26, { b: .012 })); k.at(-.42, .97, -2.5, () => box(k, .35, .05, .25, { m: 'trim', b: .02 })) // the loader's seat on a box
        k.at(.735, 1.26, -.62, () => radio(k, .36, .24), [0, -Math.PI / 2, 0]); k.at(.44, 1.45, -.3, () => scissorScope(k, .56)); beam(k, [.44, 1.44, -.3], [.76, 1.44, -.3], .04, .03)
      })
      aerial251(k, [.735, 1.705, -1.25], .7)
    }))
    rearArmC(rig, mg42, .42, .545)
    let tip; const g = rig.add('main', rig.node(null, at.map(v => v * M)), k => real(k, () => { tip = kanone37(k) })); rig.main = { ...g, mouth: [tip.map(v => v * M)] }
    return {}
  },
}

// Sd.Kfz. 251/2, Ausf. C of the summer of 1942, dark grey: the mortar carrier. In front only the empty ring for a gun, no shield; both flaps open. In the open body an 8 cm mortar stands in a dish on the floor and looks steeply over the front on its two wide legs, benches beside it, cases of three rounds in place of the right rear seat, a rail with clamps on both top edges, the MG 34 on its arm at the back.
models['de-sdkfz-251-2-mortar'] = {
  family: 'de-sdkfz-251', real: true, paint: { ...GREY, main: '#666f76', trim: '#6b4f38' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? [patches({ size: 1.5, cover: .32, seed: 41, long: 1.5, m: 'panel' })] : [], army = u.army ?? 'de', up = 1.37, foot = [0, .78, -1.2]
    gear251(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hullC(k, { open: 'both' }); fittingsC(k, ids, { no: '309482' }); crossesC(k, ids, army, { z: -1.35, r: .21 }); gunBow(k); aerial251(k, [-.8, 1.68, -.3])
      // the empty holder of the front gun: a ring on a block with its screw
      k.at(0, 1.765, .2, () => { box(k, .17, .05, .15, { b: .01 }); k.at(0, .025, -.02, () => { k.lathe([[.062, .0], [.082, .0], [.082, .045], [.088, .05], [.088, .062], [.066, .062], [.062, .0]], { m: 'main', n: 18, hi: [3] }); k.lathe([[.063, .012], [0, .012]], { m: 'ink', n: 14 }) }); k.at(0, 0, .075, () => k.lathe([[.022, 0], [.022, .03], [.012, .032], [.012, .06], [0, .06]], { axis: 'z', m: 'metal', n: 8 })) })
      // the rails on the top edges with their clamps
      k.mirror(() => { k.at(.655, 1.83, 0, () => k.lathe([[0, -2.55], [.017, -2.55], [.017, -.25], [0, -.25]], { axis: 'z', m: 'main', n: 8 })); for (const z of [-.42, -1.1, -1.78, -2.42]) k.at(.655, 1.8, z, () => { box(k, .05, .06, .05, { b: 0 }); k.at(0, .032, 0, () => k.lathe([[.019, -.022], [.026, -.022], [.026, .022], [.019, .022]], { axis: 'z', m: 'main', n: 8 })) }) })
      plain(k, () => {
        squadC(k, { rear: [1] })
        // the open trays above the left bench, with cleaning rods in the front one
        for (const [z, l] of [[-1.05, 1.1], [-2.15, .95]]) { k.at(.775, 1.4, z, () => { box(k, .17, .02, l, { b: 0 }); k.at(-.085, .05, 0, () => box(k, .015, .12, l, { b: .004 })); for (const e of [1, -1]) k.at(0, .05, e * l / 2, () => box(k, .17, .12, .015, { b: .004 })) }); if (z > -2) for (const x of [.73, .77, .81]) k.at(x, 1.43, z, () => k.lathe([[0, -.46], [.011, -.46], [.011, .46], [0, .46]], { axis: 'z', m: x === .77 ? 'trim' : 'metal', n: 6 })) }
        // the dish the mortar stands in
        k.at(foot[0], .615, foot[2], () => k.lathe([[.2, 0], [.19, .02], [.135, .04], [.12, .16], [.105, .18], [.07, .155], [0, .155]], { m: 'main', n: 20, hi: [2, 3] }))
        // the cases for three rounds each: two rows in two layers at the right behind, tied by a strap
        for (let y = 0; y < 2; y++) for (let i = 0; i < 5; i++) k.at(-.4, .8 + y * .4, -1.84 - i * .172, () => (y ? rounds8(k) : box(k, .16, .36, .4, { b: 0 })), [0, Math.PI / 2, 0], [1, 1, .96]); beam(k, [-.195, 1.28, -1.74], [-.195, 1.28, -2.62], .008, .05, { m: 'trim' })
        for (const z of [-.66]) k.at(.34, 1.17, z, () => rounds8(k), [0, Math.PI / 2, 0], [1, 1, .9])
        // the plate for firing from the ground, upright behind the left bench
        k.at(.36, .93, -2.72, () => { k.at(0, 0, 0, () => { k.plate([[-.27, -.12], [-.15, -.25], [.15, -.25], [.27, -.12], [.27, .14], [.2, .22], [-.2, .22], [-.27, .14]], .03, { m: 'main', b: .008 }); for (const a of [0, Math.PI / 2]) k.at(0, .04, 0, () => box(k, .03, .03, a ? .5 : .42, { b: 0 }), [0, a, 0]) }, [Math.PI / 2 - .2, 0, 0]) })
      })
    })))
    rearArmC(rig)
    const tur = rig.node(null, foot.map(v => v * M)); let end; const g = rig.add('main', tur, k => real(k, () => { end = mortar8(k, { up, floor: .615 - foot[1], plate: false, r: .0465, l: 1.143, reach: .57, m: 'panel' }) })); rig.main = { ...g, mouth: [end.map(v => v * M)] }
    return { tur }
  },
}
