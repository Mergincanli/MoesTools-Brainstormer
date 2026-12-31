// The Hanomag: the German half-track for infantry, Sd.Kfz. 251.
import { mark } from './marks.js'
import { bands, bedroll, brick, coat, gear, jerrycan, notek, on, patches, spareTrack, tool } from './armour.js'
import { GREY, SAND, YELLOW, driveWheel, innerWheel, outerWheel } from './de-sdkfz-250.js'
import { M, box, bent, beam, bench, gunShield251, headlamp, kit, mg34, mg42, padLink, painted, panel, pipe, plain, put, radio, real, rivets, roll, seam, seat, steeringWheel, stencil, towHook, wheelLooks, widthRod } from './rolling.js'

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

/** The hull of the Ausf. D: long flat plates, three lockers in each side, one flat rear plate that leans out. */
function hull(k) {
  const h = H, lids = [] // the band with the lockers of each side and the right rear door: crosses are painted on them
  k.mirror(s => {
    const side = panel(k, [h.roof, h.visor, h.fold, h.foldEnd, h.roofEnd], { hi: [4] }), n = side.n, low = panel(k, [h.fold, h.foldBin, h.lowEnd, h.low, h.tipLow, h.tip], { from: [0, 1.1, -1] }); lids.push(low.id)
    seam(k, [.665, 1.744, -.08], [1.048, 1.303, .02], n); seam(k, [1.049, 1.29, .02], [.989, .92, .02], low.n); rivets(k, [1.03, 1.323, .55], [1.03, 1.323, -2.95], 10, n, .013)
    // the lockers: flat doors with a sunk latch and its padlock
    for (const z of [.46, -.49, -1.75]) { const l = z > 0 ? .7 : z > -1 ? .76 : .82; put(k, [1.0236, 1.127, z], low.n, () => { box(k, l, .018, .235, { b: .007 }); k.at(0, .016, .045, () => box(k, .15, .016, .1, { m: 'ink', b: 0 })); k.at(0, .03, .045, () => box(k, .035, .018, .06, { m: 'metal', b: .004 })) }) }
    // the flap to look sideways, and two lifting eyes
    put(k, [.8, 1.5885, .2], n, () => { box(k, .3, .03, .13, { b: .01 }); k.at(0, .02, -.02, () => box(k, .2, .012, .025, { m: 'ink', b: 0 })) }); for (const z of [-.35, -2.4]) put(k, [.72, 1.681, z], n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .008))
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
  flat(h.roof, h.visor, { out: [0, .6, .8], hi: [3] }); flat(h.visor, h.noseTop, { out: [0, 1, 0] }); flat(h.noseLow, h.keel, { out: [0, -1, 0] }); flat(h.keel, [.45, .45, 1.2], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, 1.0], [.6, .42, -2.4], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, -2.4], h.tail, { out: [0, -1, -1], m: 'frame' })
  // the nose plate is thick and stands over a little at its edges; below it the cover over the hole for the crank
  const NOSE = [0, .32, .947], wide = ([x, y, z], q = 0) => [x * 1.035, y + q * .947, z + .012 - q * .32], up = [wide(h.noseTop, .012), wide(h.noseSide), wide(h.noseLow, -.01)]; const nose = panel(k, [...up, ...[...up].reverse().map(R)], { hi: [5], out: NOSE, th: .03, edge: .016 }).n; put(k, [0, .74, 2.464], nose, () => { k.lathe([[.06, 0], [.058, .012], [.045, .018], [0, .018]], { n: 16, hi: [0] }); for (const s of [1, -1]) k.at(s * .022, .019, 0, () => box(k, .012, .006, .012, { m: 'ink', b: 0 })) })
  // the hood: two lids with four hinges, a filler cap
  const at = z => 1.54 - (z - .568) * .12485, top = [0, .9923, .1239], edge = z => .82 - (z - .568) * .2866; for (const x of [0, .56, -.56]) seam(k, [x, at(.95), .95], [x * .72, at(1.75), 1.75], top); seam(k, [.56, at(.95), .95], [-.56, at(.95), .95], top); seam(k, [.403, at(1.75), 1.75], [-.403, at(1.75), 1.75], top)
  for (const s of [1, -1]) for (const z of [1.1, 1.58]) put(k, [s * (edge(z) - .1), at(z), z], top, () => { box(k, .15, .02, .06, { b: .006 }); k.at(0, .014, -.05, () => k.rod(.018, .1, { axis: 'z', m: 'main', n: 6, b: .003 })) }); put(k, [0, at(1.98), 1.98], top, () => { k.lathe([[.1, 0], [.1, .012], [.085, .02], [0, .022]], { n: 18, hi: [1] }); k.at(0, .022, 0, () => box(k, .13, .02, .02, { m: 'main', b: .005 })) }); for (const s of [1, -1]) put(k, [s * .16, at(1.68), 1.68], top, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .008))
  // two flaps in front of the driver and the man beside him: the left one stands open
  const front = [0, .6247, .7809]; for (const s of [1, -1]) put(k, [s * .36, 1.652, .479], front, () => { box(k, .44, .022, .19, { b: .008 }); k.at(0, .014, 0, () => box(k, .32, .012, .09, { m: 'ink', b: 0 })); if (s < 0) k.at(0, .012, 0, () => k.loft([{ y: 0, p: [[-.19, -.08], [.19, -.08], [.19, .08], [-.19, .08]] }, { y: .04, p: [[-.15, -.045], [.15, -.045], [.15, .045], [-.15, .045]], hi: true }], {})); else k.at(0, .1, .085, () => box(k, .37, .15, .025, { b: .008 }), [-.75, 0, 0]) })
  // the rear plate with its two doors, each on two hinges with a long rod
  panel(k, [h.roofEnd, h.foldEnd, h.tail, R(h.tail), R(h.foldEnd), R(h.roofEnd)], { from: [0, 1.2, 0], hi: [5] }); const back = BACK
  k.mirror(() => {
    lids.push(panel(k, [rear(.012, 1.71, .03), rear(.635, 1.71, .03), rear(.985, 1.3, .03), rear(.6, .66, .03), rear(.012, .66, .03)], { th: .03, from: [0, 1.2, 0], hi: [0, 1] }).id); pipe(k, [rear(.75, 1.6, .05), rear(.985, 1.31, .05), rear(.7, .8, .05)], .014, 'main', 5); for (const [x, y] of [[.79, 1.55], [.86, 1.07]]) put(k, rear(x, y, .035), back, () => k.at(0, .015, 0, () => k.rod(.022, .14, { m: 'main', n: 8, b: .004 })), [0, 1, 0])
    put(k, rear(.1, 1.22, .035), back, () => pipe(k, [[0, 0, -.09], [0, .05, -.07], [0, .05, .07], [0, 0, .09]], .011, 'metal')); put(k, rear(.34, 1.52, .035), back, () => box(k, .2, .02, .09, { b: .008 }))
  })
  // the roof over the driver, and the rim of the open part
  panel(k, [h.roof, [.66, 1.75, -.22], [-.66, 1.75, -.22], R(h.roof)], { out: [0, 1, 0], hi: [1, 3] }); for (const s of [1, -1]) beam(k, [s * .65, 1.75, -.22], [s * .65, 1.75, -3.28], .06, .03); beam(k, [.665, 1.757, -3.292], [-.665, 1.757, -3.292], .065, .036)
  return { nose, back, lids }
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
const C = { roof: [.66, 1.75, .37], roofEnd: [.66, 1.75, -2.75], fold: [1.05, 1.33, .64], knee: [.95, 1.26, .98], foldEnd: [1.05, 1.31, -2.75], visor: [.855, 1.54, .505], noseTop: [.335, 1.31, 2.318], noseSide: [.55, 1.05, 2.406], noseLow: [.42, .58, 2.566], door: [.62, 1.73, -2.77], doorFold: [.95, 1.31, -3.12], doorLow: [.62, .64, -2.75] }
const CNOSE = [0, .322, .947], CTOP = [0, .992, .1259], CFRONT = [0, .5408, .8412], cHood = z => 1.54 - (z - .505) * .1269, doorAt = y => (y > 1.31 ? -2.77 - (1.73 - y) * .8333 : -2.75 - (y - .64) * .5522), noseAt = (y, d = 0) => 2.318 + (1.31 - y) * .34 + d
/**
 * The hull of the Ausf. C (and A, B): the sides fold in again over the fenders, a six-sided nose plate, armoured hoods over the air slits at both sides of the engine, and two doors at the back that bulge out in a wedge.
 * bins: the lockers on the fenders. cowls: the hoods at the engine (Ausf. C only). open: the driver's flap stands open. Returns the ids of the faces for crosses: left, right, doors [left, right], nose.
 */
export function hullC(k, { bins = true, cowls = true, open = true } = {}) {
  const h = C, ids = { doors: [] }, add3 = (a, n, d) => a.map((v, i) => v + n[i] * d), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  k.mirror(s => {
    const side = panel(k, [h.roof, h.visor, h.fold, h.foldEnd, h.roofEnd], { hi: [4] }), n = side.n, bend = [.719, 1.4797, .98]; ids[s > 0 ? 'left' : 'right'] = side.id; let hood; k.one(() => { panel(k, [h.visor, bend, h.knee, h.fold], { hi: [0] }); hood = panel(k, [bend, h.noseTop, h.noseSide, h.knee], { hi: [0] }) })
    // under the fold it draws in to the fenders
    panel(k, [h.fold, h.foldEnd, [.72, .95, -2.72], [.72, .97, .78]], { out: [1, -.6, 0] }); panel(k, [h.knee, h.fold, [.72, .97, .78], [.66, .97, 1.12]], { out: [1, -.6, .3] }); panel(k, [h.knee, h.noseSide, h.noseLow, [.45, .5, 1.25], [.66, .97, 1.12]], { out: [1, -.4, 0] })
    panel(k, [[.6, .98, 1.25], [.6, .97, -2.5], [.6, .42, -2.35], [.6, .42, 1.0]], { out: [1, 0, 0], m: 'frame' }); panel(k, [[.72, .95, -2.72], h.doorLow, [.6, .42, -2.35], [.6, .97, -2.4]], { out: [1, -.3, 0] })
    // the flap to look sideways, eyes and rivets
    put(k, [.785, 1.6154, .155], n, () => { box(k, .33, .026, .17, { b: .008 }); k.at(0, .012, 0, () => k.loft([{ y: 0, p: [[-.13, -.055], [.13, -.055], [.13, .055], [-.13, .055]] }, { y: .035, p: [[-.105, -.028], [.105, -.028], [.105, .028], [-.105, .028]], hi: true }], {})); k.at(0, .048, -.01, () => box(k, .16, .01, .018, { m: 'ink', b: 0 })) }); for (const z of [-.2, -1.55]) put(k, [.725, 1.68, z], n, () => pipe(k, [[-.04, 0, 0], [-.03, .035, 0], [.03, .035, 0], [.04, 0, 0]], .008))
    seam(k, [.665, 1.7446, -.07], [1.045, 1.332, -.07], n); rivets(k, [1.02, 1.36, .45], [1.02, 1.345, -2.6], 9, n, .013)
    // the armoured hood over the air slits: it stands off below and is open there
    const S = (u, v) => mix(mix(h.visor, h.noseTop, u), mix(h.knee, h.noseSide, u), v)
    if (cowls) { const a = S(.34, .28), b = S(.79, .28), c = add3(S(.82, .98), hood.n, .14), d = add3(S(.33, .98), hood.n, .16), e = S(.79, 1), f = S(.34, 1); k.one(() => { panel(k, [a, b, c, d], { out: hood.n, hi: [0], th: .015 }); panel(k, [b, c, e], { out: [0, 0, 1], th: .012 }); panel(k, [a, d, f], { out: [0, 0, -1], th: .012 }) }); for (const u of [.42, .7]) put(k, S(u, .25), hood.n, () => box(k, .1, .03, .07, { b: .007 })) }
    // the fender in one piece: over the wheel, down to a step, along the track, down at the end; with a turned edge
    const line = [[2.6, .965], [2.42, 1.08], [1.82, 1.09], [1.69, .72], [1.38, .72], [1.22, 1.03], [-.28, .935], [-2.32, .91], [-2.46, .88], [-2.62, .68]]; bent(k, line, .5, 1.014, .02, { wide: line.map((_, i) => [.5, i ? 1.014 : .93]) }); bent(k, line.map(([z, y]) => [z, y - .021]), 1.013, 1.04, .065, { wide: line.map((_, i) => (i ? [1.013, 1.04] : [.929, .956])) }); panel(k, [[1.0, .7, -2.622], [.7, .7, -2.622], [.7, .43, -2.635], [1.0, .43, -2.635]], { out: [0, 0, -1], m: 'rubber', th: .012 }); panel(k, [[1.035, .89, -2.0], [1.035, .87, -2.45], [1.035, .67, -2.62], [1.035, .67, -2.42], [1.035, .8, -2.12]], { out: [1, 0, 0], th: .012 })
    k.at(.92, 1.19, 1.05, () => box(k, .022, .36, .06, { b: .006 })) // the guard before the crew
    if (bins) for (let i = 0; i < 3; i++) k.at(.905, 1.085, -.63 - i * .687, () => { box(k, .24, .32, .675, { b: .012 }); k.at(0, .15, 0, () => box(k, .255, .03, .679, { b: .008 })); for (const z of [-.2, .2]) k.at(.125, .11, z, () => box(k, .02, .07, .05, { m: 'metal', b: .005 })) })
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  flat(h.roof, h.visor, { hi: [3], out: CFRONT }); ids.hood = flat(h.visor, h.noseTop, { out: CTOP, hi: [2] }).id; flat(h.noseLow, [.45, .5, 1.25], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, 1.0], [.6, .42, -2.35], { out: [0, -1, 0], m: 'frame' }); flat([.6, .42, 1.0], [.45, .5, 1.25], { out: [0, -1, .5], m: 'frame' })
  const nose = panel(k, [h.noseTop, h.noseSide, h.noseLow, R(h.noseLow), R(h.noseSide), R(h.noseTop)], { hi: [5], out: CNOSE }); ids.nose = nose.id; ids.NOSE = nose.n
  // two long lids over the engine with hinges, a filler cap, hooks to lift them
  const lid = [[.6, .97], [.36, 1.93], [.005, 1.93], [.005, .97]]; for (const s of [1, -1]) { const p = lid.map(([x, z]) => [s * x, cHood(z), z]); for (let i = 0; i < 4; i++) seam(k, p[i], p[(i + 1) % 4], CTOP); for (const z of [1.14, 1.76]) put(k, [s * (.6 - (z - .97) * .25), cHood(z), z], CTOP, () => box(k, .13, .03, .07, { b: .008 })); put(k, [s * .14, cHood(1.82), 1.82], CTOP, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .009)) } put(k, [0, cHood(2.12), 2.12], CTOP, () => k.lathe([[.08, 0], [.08, .014], [.065, .024], [0, .026]], { n: 16, hi: [1] }))
  // the flaps before the driver and the man beside him: his stands open
  for (const s of [1, -1]) put(k, [s * .36, 1.645, .4375], CFRONT, () => { box(k, .44, .02, .2, { b: .007 }); const up = open && s > 0, flap = () => { k.loft([{ y: 0, p: [[-.19, -.075], [.19, -.075], [.19, .075], [-.19, .075]] }, { y: .042, p: [[-.16, -.04], [.16, -.04], [.16, .04], [-.16, .04]], hi: true }], {}); k.at(0, .044, -.02, () => box(k, .23, .01, .02, { m: 'ink', b: 0 })) }; if (up) { k.at(0, .012, -.01, () => box(k, .32, .01, .1, { m: 'ink', b: 0 })); k.at(0, .03, .08, () => k.at(0, 0, -.07, flap), [-1.05, 0, 0]) } else k.at(0, .008, 0, flap) })
  // the back: two doors in a wedge, the cheeks beside them, hinges, handles
  k.mirror(s => {
    const a = h.door, b = h.doorFold, c = h.doorLow, z = ([, y, w]) => [0, y, w]; const up = panel(k, [z(a), a, b, z(b)], { out: [0, .4, -1], hi: [0] }); ids.doors.push(up.id); ids.DOOR = up.n; const low = panel(k, [z(b), b, c, z(c)], { out: [0, -.4, -1], hi: [0] }); panel(k, [h.roofEnd, h.foldEnd, b, a], { out: [1, .3, -1] }); panel(k, [h.foldEnd, [.72, .95, -2.72], c, b], { out: [1, -.3, -1] })
    seam(k, [.004, 1.72, doorAt(1.72)], [.004, 1.32, doorAt(1.32)], up.n, .016); seam(k, [.004, 1.3, doorAt(1.3)], [.004, .65, doorAt(.65)], low.n, .016); for (const [p, n, r] of [[[.72, 1.55, doorAt(1.55)], up.n, .4], [[.72, .92, doorAt(.92)], low.n, -.4]]) put(k, p, n, () => k.at(0, .018, 0, () => k.rod(.02, .16, { m: 'main', n: 8, b: .004 })), [r, 1, 0]); put(k, [.12, 1.12, doorAt(1.12)], low.n, () => pipe(k, [[0, 0, -.09], [0, .05, -.07], [0, .05, .07], [0, 0, .09]], .011, 'metal'))
  }); panel(k, [h.doorLow, [.6, .42, -2.35], [-.6, .42, -2.35], R(h.doorLow)], { out: [0, -1, -.5], m: 'frame' }); k.at(0, .575, -2.72, () => box(k, 1.3, .12, .07, { b: .012 }))
  // the roof over the driver and the edge of the open top
  panel(k, [h.roof, [.66, 1.75, -.07], [-.66, 1.75, -.07], R(h.roof)], { out: [0, 1, 0], hi: [1, 3] }); for (const s of [1, -1]) beam(k, [s * .65, 1.755, -.07], [s * .65, 1.755, -2.74], .06, .03); beam(k, [.665, 1.757, -2.75], [-.665, 1.757, -2.75], .065, .036)
  return ids
}
/** Lamps, rods, number, hooks and tools of the Ausf. C. */
export function fittingsC(k, ids, { no = '260183', tools = true } = {}) {
  k.mirror(() => { pipe(k, [[.53, 1.1, 2.34], [.62, 1.06, 2.42], [.7, 1.04, 2.5]], .02, 'main'); k.at(.7, 1.13, 2.56, () => headlamp(k, .11)) }); for (const s of [1, -1]) k.at(s * .985, 1.085, 2.4, () => widthRod(k, .42)); k.at(.985, 1.4, 2.38, () => k.lathe([[0, -.012], [.085, -.012], [.09, 0], [.085, .01], [0, .014]], { axis: 'z', m: 'main', n: 16 })); kit(k, [.85, 1.092, 2.27], [0, 1, 0], () => notek(k), undefined, .8)
  put(k, [0, .84, noseAt(.84)], ids.NOSE, () => { box(k, .54, .016, .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .01, 0, () => stencil(k, 'WH-' + no, .066, { m: 'ink', on: id, gap: .3 })) }); for (const s of [1, -1]) k.at(s * .34, .56, 2.5, () => towHook(k)); k.at(0, .575, -2.77, () => towHook(k, 1.3), [0, Math.PI, 0]); silencer251(k, 1.545, .725)
  if (tools) { kit(k, [-.82, 1.1, 2.12], [0, 1, 0], () => tool(k, 'shovel', .55), [.12, 0, 1]); kit(k, [.86, 1.1, 2.05], [0, 1, 0], () => tool(k, 'pick', .62), [-.05, 0, 1]); kit(k, [-.9, 1.0, .42], [0, 1, .063], () => tool(k, 'axe', .8)); kit(k, [.9, 1.0, .42], [0, 1, .063], () => tool(k, 'bar', .75)) }
  // at the end of both fenders the number, the lamp for the convoy left and a round one right
  k.mirror(s => { put(k, [.85, .79, -2.545], [0, .64, -.768], () => { k.at(0, .008, 0, () => box(k, .3, .014, .19, { m: 'accent', b: .004 })); const id = k.piece; k.at(0, .017, .045, () => stencil(k, 'WH', .06, { m: 'ink', on: id })); k.at(0, .017, -.045, () => stencil(k, no, .06, { m: 'ink', on: id })) }); if (s > 0) k.at(.86, .955, -2.43, () => box(k, .14, .07, .07, { m: 'frame', b: .01 })); else k.at(.95, .96, -2.42, () => k.lathe([[0, .04], [.035, .035], [.05, 0], [.05, -.03], [0, -.034]].reverse(), { axis: 'z', n: 12, m: 'main' })) })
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

/** Lamps, rods, number, spare links, hooks, silencer and tools of the Ausf. D, on what hullD() gives. */
export function fittingsD(k, { nose, back, lids }, { army = 'de', no = '173605', tools = true } = {}) {
  const on = (y, d = .012) => [0, y, 2.25 + (1.33 - y) * .3397 + d]; kit(k, on(1.14, .035), nose, () => spareTrack(k, 5, padLink, .28 * M, .15 * M)); put(k, on(.89, .022), nose, () => { box(k, .5, .02, .125, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .012, 0, () => stencil(k, 'WH-' + no, .064, { m: 'ink', on: id, gap: .3 })) }); silencer251(k)
  // a hook at each side of the nose on a strap along the hull
  for (const s of [1, -1]) { beam(k, [s * .49, .7, 2.2], [s * .485, .7, 2.5], .022, .07); k.at(s * .485, .68, 2.47, () => towHook(k, .85)) }
  // on the left fender the lamp on its stand; a rod with a ball on both, the left one carries the round mirror
  k.at(.72, 1.105, 2.3, () => { k.lathe([[.065, 0], [.05, .03], [.028, .05], [.028, .1]], { m: 'main', n: 10 }); k.at(0, .17, .01, () => headlamp(k, .1, { mask: true })) }); pipe(k, [[.7, 1.13, 2.24], [.6, 1.13, 2.26], [.56, 1.0, 2.32], [.52, .78, 2.38]], .012, 'main', 5); for (const s of [1, -1]) k.at(s * .97, 1.105, 2.44, () => widthRod(k, .42)); k.at(.97, 1.41, 2.42, () => k.lathe([[0, -.012], [.085, -.012], [.09, 0], [.085, .01], [0, .014]], { axis: 'z', m: 'main', n: 16 }))
  if (tools) { kit(k, [-.82, 1.115, 2.12], [0, 1, 0], () => tool(k, 'shovel', .62), [.12, 0, 1]); kit(k, [.88, 1.115, 2.0], [0, 1, 0], () => tool(k, 'pick', .7), [0, 0, 1]) }
  for (const [i, s] of [1, -1].entries()) kit(k, [s * 1.022, 1.112, -1.105], [s, -.17, 0], () => painted(k, lids[i], () => mark(k, army, .17))); kit(k, rear(-.5, 1.0, .032), back, () => painted(k, lids[3], () => mark(k, army, .16)))
  // behind: the hitch, and at the left the number on a flap with the lamp for the convoy over it
  k.at(0, .56, -2.72, () => towHook(k, 1.3), [0, Math.PI, 0]); panel(k, [[1.02, .92, -2.6], [.74, .92, -2.6], [.74, .6, -2.66], [1.02, .6, -2.66]], { out: [0, 0, -1], th: .012 }); put(k, [.88, .745, -2.633], [0, .1843, -.9829], () => { k.at(0, .008, 0, () => box(k, .26, .014, .19, { m: 'accent', b: .004 })); const id = k.piece; k.at(0, .017, .045, () => stencil(k, 'WH', .052, { m: 'ink', on: id })); k.at(0, .017, -.045, () => stencil(k, no, .052, { m: 'ink', on: id })) }); k.at(.88, .97, -2.62, () => { box(k, .14, .08, .07, { m: 'frame', b: .01 }); k.one(() => { for (const x of [-.045, -.015, .015, .045]) k.at(x, .01, -.037, () => box(k, .016, .035, .006, { m: 'metal', b: 0 })) }) })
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
export { hull as hullD, inside as inside251 }
