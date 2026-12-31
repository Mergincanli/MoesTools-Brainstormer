// The light half-track, Sd.Kfz. 250: the first hull of 1941 to 1943, with its many slanting faces ("alte Art").
import { rect } from '../../shape.js'
import { lerp } from '../../forms.js'
import { mark } from './marks.js'
import { bedroll, coat, gear, louvre, notek, patches, tool } from './armour.js'
import { M, beam, bent, box, headlamp, kit, leafSpring, mg34, padLink, painted, panel, pipe, plain, put, radio, real, rivets, roll, seam, seat, steeringWheel, stencil, tire, towHook, widthRod } from './rolling.js'

export const models = {}
const PI = Math.PI
/** Dark yellow with green and red-brown patches, as from 1943 on. */
export const YELLOW = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
/** The dark grey of 1941 and 1942, in one colour. trim is wood and canvas. */
export const GREY = { ...YELLOW, main: '#69727a', panel: '#59626a', trim: '#8a6a48', frame: '#3c3d3e', metal: '#8b8d8c' }
/** Sand with thin grey-green patches: North Africa. */
export const SAND = { main: '#c9ae7c', panel: '#8f8c68', trim: '#8a6a48' }
const R = ([x, y, z]) => [-x, y, z]

// ---------------------------------------------------------------- the hull. The corners of its left half, [x, y, z] in metres, measured from the side view of the manual and from front views
export const H250 = { roof: [.58, 1.6, .15], roofMid: [.77, 1.615, -1.02], roofEnd: [.64, 1.63, -1.84], visor: [.71, 1.36, .28], peak: [.93, 1.385, -1.02], foldEnd: [.85, 1.285, -1.93], fold: [.81, 1.15, .58], noseTop: [.385, 1.15, 1.93], noseSide: [.53, .93, 2.02], noseLow: [.385, .57, 2.12], tail: [.62, .73, -2.07] }
const H = H250
/** Places and directions on it, for what is mounted there: rear plate, roof line, hood. */
export const rear250 = (x, y, d = 0) => [x, y, -1.84 - (1.63 - y) * .2556 - d]
const BACK = [0, .2476, -.969], HOOD = [0, .992, .126], FRONT = [0, .476, .879], hood = z => 1.36 - (z - .28) * .1273
/** Half the width of the open top at z. */
const rim = z => (z > -1.02 ? lerp(.77, .58, (z + 1.02) / 1.17) : lerp(.64, .77, (z + 1.84) / .82))

/** The hull of the first Sd.Kfz. 250, open on top: slanting sides that fold along a line with a peak, a six-sided nose plate, a door at the left of the back. open: the driver's visor stands open. Returns the ids of its faces, for crosses, and the way the nose looks. */
export function hull250(k, { open = false, roof = true } = {}) {
  const h = H, ids = {}
  k.mirror(s => {
    const o = { hi: [3] }, up = panel(k, [h.roof, h.visor, h.fold, h.peak, h.roofMid], { hi: [4] }), back = panel(k, [h.roofMid, h.peak, h.foldEnd, h.roofEnd], o); ids[s > 0 ? 'left' : 'right'] = up.id; ids[s > 0 ? 'leftEnd' : 'rightEnd'] = back.id
    const side = panel(k, [h.visor, h.noseTop, h.noseSide, h.fold], { hi: [0] })
    // under the fold the sides draw in to the fenders
    panel(k, [h.fold, [.7, .93, .6], [.72, .93, -1.02], h.peak], { out: [1, -.4, 0] }); panel(k, [h.peak, [.72, .93, -1.02], [.7, .93, -2.02], h.foldEnd], { out: [1, -.4, 0] })
    panel(k, [h.fold, h.noseSide, h.noseLow, [.5, .5, .62], [.6, .93, .6]], { out: [1, -.3, 0] }); panel(k, [h.fold, [.7, .93, .6], [.5, .93, .62]], { out: [0, 0, 1] })
    panel(k, [[.7, .94, -2.02], h.tail, [.55, .36, -1.72], [.55, .95, -1.7]], { out: [1, -.3, 0] }); panel(k, [[.55, .95, .8], [.55, .95, -1.75], [.55, .36, -1.72], [.55, .36, .9]], { out: [1, 0, 0], m: 'frame' })
    // the flap to look sideways, the hatch in the side of the hood with its catches, a lifting eye
    put(k, [.678, 1.48, -.1], up.n, () => { box(k, .34, .026, .17, { b: .008 }); k.at(0, .012, 0, () => k.loft([{ y: 0, p: rect(.27, .11) }, { y: .035, p: rect(.22, .06), hi: true }], {})); k.at(0, .048, -.012, () => box(k, .17, .01, .018, { m: 'ink', b: 0 })) })
    const S = (u, v) => [0, 1, 2].map(i => lerp(lerp(h.visor[i], h.noseTop[i], u), lerp(h.fold[i], h.noseSide[i], u), v)), sq = [S(.24, .14), S(.72, .14), S(.7, .86), S(.27, .86)]; sq.forEach((p, i) => seam(k, p, sq[(i + 1) % 4], side.n)); for (const u of [.36, .6]) put(k, S(u, .13), side.n, () => { box(k, .09, .03, .07, { b: .007 }); k.at(0, .012, .045, () => k.rod(.014, .1, { axis: 'x', m: 'main', n: 6, b: .003 })) }); put(k, S(.46, .74), side.n, () => pipe(k, [[-.05, 0, 0], [-.04, .03, 0], [.04, .03, 0], [.05, 0, 0]], .009))
    seam(k, [.715, 1.35, .3], [.812, 1.16, .56], up.n); rivets(k, [.8, 1.2, .45], [.93, 1.4, -.95], 6, up.n, .013); put(k, [.76, 1.55, -.7], up.n, () => pipe(k, [[-.045, 0, 0], [-.035, .035, 0], [.035, .035, 0], [.045, 0, 0]], .009))
  })
  const flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  // the driver's plate with two visors, the hood with its lids and air slits
  flat(h.roof, h.visor, { out: FRONT, hi: [3] }); ids.hood = flat(h.visor, h.noseTop, { out: HOOD, hi: [2] }).id
  for (const s of [1, -1]) {
    const up = open && s > 0
    put(k, [s * .315, 1.487, .213], FRONT, () => { box(k, .43, .02, .18, { b: .007 }); if (up) k.at(0, .012, -.01, () => box(k, .3, .01, .09, { m: 'ink', b: 0 })); const lid = () => { k.loft([{ y: 0, p: rect(.37, .145) }, { y: .042, p: rect(.31, .075), hi: true }], {}); k.at(0, .044, -.02, () => box(k, .22, .01, .02, { m: 'ink', b: 0 })) }; if (up) k.at(0, .03, .08, () => k.at(0, 0, -.07, lid), [-1.15, 0, 0]); else k.at(0, .008, 0, lid) })
    put(k, [s * .3, hood(.42), .42], HOOD, () => k.at(0, 0, 0, () => louvre(k, .7, .3, { kind: 'mesh', n: 3, cross: 7, rim: .035, h: .03 }), [0, 0, 0], 1 / M))
    const e = [s * .42, s * .35], l = [[e[0], .62], [e[1], 1.38], [.004 * s, 1.38], [.004 * s, .62]].map(([x, z]) => [x, hood(z), z]); for (let i = 0; i < 4; i++) seam(k, l[i], l[(i + 1) % 4], HOOD); for (const z of [.78, 1.2]) put(k, [s * (.4 - (z - .62) * .09), hood(z), z], HOOD, () => { box(k, .12, .024, .06, { b: .006 }); k.at(s * .03, .012, 0, () => k.at(0, 0, -.045, () => k.rod(.014, .09, { m: 'main', n: 6, b: .003 }))) })
    put(k, [s * .14, hood(1.26), 1.26], HOOD, () => pipe(k, [[-.05, 0, 0], [-.045, .03, 0], [.045, .03, 0], [.05, 0, 0]], .009))
  }
  const nose = panel(k, [h.noseTop, h.noseSide, h.noseLow, R(h.noseLow), R(h.noseSide), R(h.noseTop)], { hi: [5] }); put(k, [0, hood(1.72), 1.72], HOOD, () => k.lathe([[.075, 0], [.075, .014], [.06, .024], [0, .026]], { n: 14, hi: [1] }))
  flat(h.noseLow, [.5, .5, .62], { out: [0, -1, 0], m: 'frame' }); flat([.55, .36, .9], [.55, .36, -1.72], { out: [0, -1, 0], m: 'frame' }); flat([.55, .36, .9], [.5, .6, 1.0], { out: [0, -.5, 1], m: 'frame' })
  // the back: one six-sided plate, the door in it at the left, and the slope below
  ids.back = panel(k, [h.roofEnd, h.foldEnd, h.tail, R(h.tail), R(h.foldEnd), R(h.roofEnd)], { out: BACK, hi: [5] }).id; flat(h.tail, [.55, .36, -1.72], { out: [0, -.8, -.6] })
  const r = rear250; panel(k, [r(.5, 1.55, .02), r(.5, .78, .02), r(.4, .66, .02), r(.1, .66, .02), r(-.04, .84, .02), r(-.04, 1.55, .02)], { out: BACK, th: .03, hi: [5, 0] }); ids.door = k.piece
  for (const y of [1.42, .95]) put(k, r(.5, y, .03), BACK, () => { box(k, .13, .025, .09, { b: .006 }); k.at(.02, .014, 0, () => k.at(0, 0, -.045, () => k.rod(.016, .09, { m: 'main', n: 6, b: .003 }))) }); put(k, r(.05, 1.16, .03), BACK, () => { k.lathe([[.03, 0], [.022, .05], [0, .05]], { m: 'metal', n: 8 }); k.at(0, .055, 0, () => box(k, .15, .022, .03, { m: 'metal', b: .005 }), [0, .5, 0]) }); put(k, r(.3, 1.42, .03), BACK, () => { box(k, .22, .03, .1, { b: .008 }); k.at(0, .018, -.01, () => box(k, .15, .008, .018, { m: 'ink', b: 0 })) })
  // the roof over the driver, cut out in a bow behind, and the edge of the open top
  if (roof) { const e = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 2 - 1; return [-t * .63, 1.604, -.2 - .16 * t * t] }); panel(k, [h.roof, R(h.roof), ...e.map(([x, y, z]) => [x, y, z])].map((p, i) => (i > 1 ? [-p[0], p[1], p[2]] : p)), { out: [0, 1, 0], hi: [0] }); k.tube(e.map(([x, y, z]) => [x * .93, y + .03, z + .035]), .018, { m: 'main', n: 6, step: 2 }) }
  for (const s of [1, -1]) { beam(k, [s * (rim(-.36) - .02), 1.612, -.36], [s * .75, 1.622, -1.02], .055, .03); beam(k, [s * .75, 1.622, -1.02], [s * .625, 1.637, -1.82], .055, .03) } beam(k, [.62, 1.632, -1.825], [-.62, 1.632, -1.825], .05, .035)
  return { ...ids, nose, NOSE: nose.n }
}

// ---------------------------------------------------------------- fenders
/** The fenders of the Sd.Kfz. 250, one piece from the lamp to the tail: a slope over the wheel, a box with a slotted door behind it, a long shelf over the track. */
export function fenders250(k) {
  k.mirror(s => {
    // over the front wheel: its front corner is cut off
    bent(k, [[2.15, .79], [2.11, .925], [1.36, 1.0]], 0, 0, .02, { wide: [[.52, .86], [.5, .975], [.5, .975]] }); bent(k, [[2.13, .86], [2.11, .925], [1.37, 1.0]], .95, .98, .075)
    // the box behind it, down to the step
    const o = [[1.38, 1.055], [.8, 1.055], [.8, .9], [.89, .49], [1.25, .49], [1.36, .9]]; panel(k, o.map(([z, y]) => [.95, y, z]), { out: [1, 0, 0], th: .02, hi: [0] }); panel(k, [[.955, 1.055, 1.38], [.955, 1.055, .8], [.6, 1.075, .8], [.6, 1.075, 1.38]], { out: [0, 1, 0] })
    panel(k, [[.95, 1.055, 1.38], [.95, .9, 1.36], [.95, .49, 1.25], [.5, .49, 1.25], [.5, 1.07, 1.38]], { out: [0, 0, 1], m: 'main' }); panel(k, [[.95, 1.055, .8], [.95, .9, .8], [.95, .49, .89], [.55, .49, .89], [.55, 1.07, .8]], { out: [0, 0, -1] }); panel(k, [[.95, .49, 1.25], [.95, .49, .89], [.5, .49, .89], [.5, .49, 1.25]], { out: [0, -1, 0], m: 'frame' })
    for (const [a, b] of [[[1.365, .92], [1.255, .5]], [[1.27, .485], [.875, .485]], [[.89, .5], [.805, .9]]]) beam(k, [.962, a[1], a[0]], [.962, b[1], b[0]], .04, .035)
    k.one(() => { for (let i = 0; i < 6; i++) for (const z of [1.17, 1.0]) k.at(.953, .86 - i * .045, z, () => box(k, .014, .02, .12, { m: 'ink', b: 0 })) }); k.at(.957, .7, 1.31 - .06, () => box(k, .02, .05, .03, { m: 'metal', b: .004 })); k.at(.8, 1.07, 1.2, () => k.lathe([[.05, 0], [.05, .03], [0, .035]], { n: 12, hi: [1] }))
    // the bar that guards the crew's side, and the shelf over the track with its turned edge
    k.at(.86, 1.12, .7, () => box(k, .022, .3, .06, { b: .006 })); bent(k, [[.82, .905], [-1.78, .94], [-2.02, .925], [-2.2, .76]], .55, .97, .02); bent(k, [[.82, .905], [-1.78, .94], [-2.02, .925], [-2.2, .76]], .95, .98, .07); panel(k, [[.978, .88, -1.7], [.978, .88, -2.02], [.978, .72, -2.2], [.978, .72, -1.98], [.978, .8, -1.85]], { out: [1, 0, 0], th: .012 })
    panel(k, [[.95, .75, -2.185], [.95, .52, -2.17], [.68, .52, -2.17], [.68, .75, -2.185]], { out: [0, 0, -1], m: 'rubber', th: .012 })
  })
}
/** The number on the slope at the end of each fender, and the tail lamps. */
export const plates250 = (k, no = ['WH', '964716']) => k.mirror(s => { put(k, [.8, .842, -2.112], [0, .74, -.67], () => { k.at(0, .004, 0, () => k.loft([{ y: 0, p: [[-.15, -.1], [.15, -.1], [.15, .03], [.08, .1], [-.08, .1], [-.15, .03]] }, { y: .014, p: [[-.15, -.1], [.15, -.1], [.15, .03], [.08, .1], [-.08, .1], [-.15, .03]] }], { m: 'accent' })); const id = k.piece; k.at(0, .016, .045, () => stencil(k, no[0], .06, { m: 'ink', on: id })); k.at(0, .016, -.045, () => stencil(k, no[1], .06, { m: 'ink', on: id })) }); if (s > 0) k.at(.9, .97, -1.94, () => { box(k, .13, .05, .06, { m: 'frame', b: .01 }); k.at(0, 0, -.032, () => box(k, .1, .025, .006, { m: 'metal', b: 0 })) }) })

// ---------------------------------------------------------------- what it moves on
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 20, ...o }), around = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }
const hole = (k, n, R, x, ry, rz, from = 0, m = 'ink') => k.one(() => around(n, a => k.at(x, 0, 0, () => k.at(0, R, 0, () => { k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); const p = i => [0, Math.cos(i / 9 * PI * 2) * ry, Math.sin(i / 9 * PI * 2) * rz]; for (let i = 0; i < 9; i++) k.tri([0, 0, 0], p(i), p(i + 1), [1, 0, 0]) }), [a, 0, 0]), from))
/** The front wheel: one smooth pressed dish almost to the tyre, a long hub. */
export const dish250 = (k, r, w) => {
  const h = w / 2, q = r * .68; tire(k, r, w, { tread: 'block', rim: .66, n: 22 }); lx(k, [[0, -h * .5], [q, -h * .72]], { m: 'frame' })
  lx(k, [[q, h * .5], [q * 1.02, h * .78], [q * .96, h * .84], [q * .91, h * .66], [q * .86, h * .3], [q * .3, h * .1], [q * .26, h * .3], [q * .22, h * .34], [q * .2, h * .9], [q * .14, h * 1.0], [q * .12, h * 1.22], [0, h * 1.24]], { m: 'main', n: 22, hi: [1] }); hole(k, 1, q * .74, h * .27, r * .035, r * .035, 2.2); k.one(() => around(5, a => k.at(h * .14, Math.cos(a) * q * .38, Math.sin(a) * q * .38, () => lx(k, [[r * .04, 0], [0, r * .035]], { n: 5, m: 'main' }))))
}
/** The outer road wheels of the 250 and 251: pressed dishes with round holes (the 250: six big ones, the 251: eight smaller ones: n, q). */
export const outerWheel = (k, r, { n = 6, q = .215 } = {}) => { const x = .1; lx(k, [[r, x - .055], [r, x], [r * .97, x + .006], [r * .9, x + .006]], { m: 'rubber' }); lx(k, [[r * .92, x + .004], [r * .88, x + .014], [r * .82, x], [r * .36, x + .004], [r * .3, x + .03], [r * .17, x + .034], [r * .15, x + .065], [0, x + .065]], { m: 'main', hi: [0] }); hole(k, n, r * .61, x + .006, r * q, r * q * .84, PI / 6); lx(k, [[0, x - .05], [r * .98, x - .05]], { m: 'frame', n: 14 }) }
/** The road wheels between them and the idler: six ribs with wide holes, a hub that stands out. */
export const innerWheel = (k, r, { x = .035, hub = .1 } = {}) => { lx(k, [[r, x - .07], [r, x], [r * .97, x + .005], [r * .88, x + .005]], { m: 'rubber', n: 18 }); lx(k, [[r * .9, x + .004], [r * .86, x + .012], [r * .8, x - .01], [r * .3, x], [r * .24, x + .025], [r * .15, x + .03], [r * .14, x + hub * .8], [r * .1, x + hub], [0, x + hub]], { m: 'main', hi: [0], n: 18 }); hole(k, 6, r * .57, x + .003, r * .235, r * .19); lx(k, [[0, x - .065], [r * .98, x - .065]], { m: 'frame', n: 14 }) }
/** The drive wheel in front: a dish with twelve short slots and rollers around it, a hub like a drum. w: the width over the rollers. */
export const driveWheel = (k, r, { w = .19 } = {}) => {
  const x = .07; lx(k, [[r * .88, -x], [r * .97, -x], [r * .97, x], [r * .94, x + .012], [r * .86, x + .012]], { m: 'main', hi: [2] }); lx(k, [[r * .88, x + .008], [r * .83, x - .02], [r * .45, x - .01], [r * .42, x + .02], [r * .34, x + .07], [r * .2, x + .08], [r * .16, x + .11], [0, x + .115]], { m: 'main', hi: [3], n: 20 }); lx(k, [[0, -x], [r * .9, -x]], { m: 'frame', n: 14 })
  k.one(() => around(12, a => k.at(x - .008, 0, 0, () => k.at(0, r * .7, 0, () => box(k, .016, r * .16, r * .06, { m: 'ink', b: 0 })), [a, 0, 0]))); k.one(() => around(12, a => k.at(0, 0, 0, () => k.at(0, r * .98, 0, () => box(k, w, r * .13, r * .15, { m: 'metal', b: 0 })), [a, 0, 0]), PI / 12)); k.one(() => around(8, a => k.at(x + .035, Math.cos(a) * r * .39, Math.sin(a) * r * .39, () => lx(k, [[r * .035, 0], [0, r * .03]], { n: 5, m: 'metal' }))))
}
/** The running gear of the Sd.Kfz. 250 and 10: the sprocket, four interleaved road wheels and an idler of the same size a side, and one wheel in front. */
export function gear250(rig) {
  const L = f => (k, q) => real(k, () => f(k, q / M)), m = a => a.map(v => v * M)
  gear(rig, { half: .8 * M, w: .24 * M, pitch: .14 * M, in: .042 * M, sag: .016, rest: m([-1.168, -.818, -.127]), link: (k, w, p) => k.at(0, 0, 0, () => padLink(k, w, p), [0, 0, 0], [1, .7, 1]), road: [{ at: m([-.127, -.818]), y: .352 * M, r: .265 * M, look: L((k, r) => innerWheel(k, r)) }, { at: m([-.472, -1.168]), y: .352 * M, r: .265 * M, look: L((k, r) => outerWheel(k, r)) }], sprocket: { at: m([.45, .465]), r: .268 * M, look: L((k, r) => driveWheel(k, r)) }, idler: { at: m([-1.624, .47]), r: .262 * M, look: L((k, r) => innerWheel(k, r, { x: .06, hub: .05 })) } })
  roll(rig, [[.825, 1.687, .415, .18]], dish250)
  // the bent front axle on a spring that lies across, and the silencer under the left side
  rig.add('drive', null, k => real(k, () => { pipe(k, [[.74, .415, 1.687], [.6, .33, 1.687], [.4, .3, 1.687], [-.4, .3, 1.687], [-.6, .33, 1.687], [-.74, .415, 1.687]], .034, 'frame', 8); k.at(0, .44, 1.687, () => leafSpring(k, 1.16, { arch: -.05, w: .06 }), [0, PI / 2, 0]); for (const s of [1, -1]) { beam(k, [s * .57, .42, 1.687], [s * .57, .32, 1.687], .05, .05, { m: 'frame' }); beam(k, [s * .45, .52, .95], [s * .62, .36, 1.66], .035, .035, { m: 'frame' }) } k.at(.7, .43, .84, () => k.rod(.085, .42, { m: 'trim', n: 12 })); pipe(k, [[.7, .43, 1.26], [.6, .5, 1.36], [.45, .55, 1.3]], .03, 'trim') }))
}

// ---------------------------------------------------------------- what belongs on it
/** Lamps, rods with white balls, the number, hooks and tools: the same on all of them. tools: what lies on the right front fender and on the shelves. */
export function fittings250(k, ids, { no = '964716', tools = true, lamps = true } = {}) {
  if (lamps) k.mirror(() => { pipe(k, [[.56, 1.0, 1.9], [.62, 1.0, 1.93], [.64, 1.05, 1.97]], .02, 'main'); k.at(.64, 1.1, 2.03, () => headlamp(k, .105)) }); for (const s of [1, -1]) k.at(s * .9, .945, 1.97, () => widthRod(k, .4))
  put(k, [0, .72, 2.081], ids.NOSE, () => { box(k, .52, .016, .115, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .01, 0, () => stencil(k, 'WH-' + no, .066, { m: 'ink', on: id, gap: .3 })) }); for (const s of [1, -1]) k.at(s * .32, .52, 2.06, () => towHook(k, .9)); kit(k, [.82, .955, 1.92], [0, 1, 0], () => notek(k), undefined, .8)
  if (tools) { kit(k, [-.79, .985, 1.68], [0, 1, .1], () => tool(k, 'shovel', .55), [.2, 0, 1]); kit(k, [.75, .985, 1.62], [0, 1, .1], () => tool(k, 'pick', .72), [.12, 0, 1]); kit(k, [-.87, .925, -.5], [0, 1, 0], () => tool(k, 'bar', .9)); kit(k, [.87, .925, -.42], [0, 1, 0], () => tool(k, 'axe', .7)) }
  k.at(-.24, .6, -2.04, () => towHook(k, 1.2), [0, PI, 0]); for (const x of [.14, .42]) pipe(k, [[x, .7, -2.08], [x, .46, -2.05]], .012, 'main', 5); beam(k, [.12, .455, -2.06], [.44, .455, -2.06], .07, .02); plates250(k, ['WH', no])
}
/** What stands inside: two seats, the wheel, a long chest with a cushion on the left, and what you give in fn. */
export function inside250(k, { bench = true, set = true } = {}, fn) {
  k.at(0, .56, -.75, () => box(k, 1.12, .03, 2.0, { m: 'frame', b: .006 })); for (const s of [1, -1]) k.at(s * .31, .57, -.3, () => seat(k, { h: .24, back: .4, w: .4 })); k.at(.31, 1.2, .0, () => steeringWheel(k, .18, { tilt: .5, column: .3 })); beam(k, [.7, 1.2, .16], [-.7, 1.2, .16], .1, .16)
  if (bench) { k.at(.38, .72, -1.28, () => box(k, .32, .3, 1.0, { b: .012 })); k.at(.39, .9, -1.28, () => box(k, .33, .07, .96, { m: 'frame', b: .02 })); k.at(.7, 1.14, -1.28, () => box(k, .05, .26, .96, { m: 'frame', b: .015 }), [0, 0, -.4]) } if (set) { k.at(-.56, 1.08, -.55, () => box(k, .34, .04, .5, { b: .006 })); k.at(-.56, 1.1, -.55, () => radio(k, .42, .26, { l: .24 }), [0, PI * 1.5, 0]) } fn?.()
}
/** The shield of the machine gun over the driver: a broad plate in front of the gunner and a narrow one beside the slit, both leaning back. The gun is held at 0. */
export function shield250(k, { y0 = -.15, h = .37, z = .16 } = {}) { const p = (x, y, dz) => [x, y0 + y, z - y * .3 - dz]; panel(k, [p(.05, 0, 0), p(.05, h, 0), p(.17, h, .03), p(.31, h * .93, .1), p(.33, 0, .08), p(.2, 0, .02)], { th: .014, out: [0, .2, 1], hi: [1] }); panel(k, [p(-.05, 0, 0), p(-.05, h, 0), p(-.17, h, .03), p(-.31, h * .93, .1), p(-.33, 0, .08), p(-.2, 0, .02)], { th: .014, out: [0, .2, 1], hi: [1] }) }
/** The arm for a machine gun on the back edge: a post, two bars and a fork at [0, 1.93, z]. */
export const rearArm = (k, z = -1.45) => { k.at(0, 1.58, -1.79, () => k.lathe([[.026, 0], [.026, .33], [.036, .34], [.036, .38], [0, .39]], { m: 'main', n: 10 })); pipe(k, [[0, 1.92, -1.79], [0, 1.92, z]], .016); pipe(k, [[0, 1.68, -1.78], [0, 1.89, z - .06]], .012); k.at(0, 1.95, z, () => box(k, .04, .08, .04, { m: 'frame', b: .008 })) }
/** Boxes for belts and a rolled cover on the shelves over the tracks, where the hull leaves room. */
export const crates250 = k => { for (const [x, z, l, h] of [[-.85, -1.52, .34, .15], [.85, -1.3, .3, .15], [.85, -1.62, .3, .15]]) k.at(x, .94 + h / 2, z, () => { box(k, .19, h, l, { m: 'trim', b: .009 }); k.at(0, h / 2 - .035, 0, () => box(k, .2, .012, l + .008, { m: 'ink', b: 0 })); for (const s of [1, -1]) k.at(0, .01, s * l * .28, () => box(k, .204, h + .012, .025, { m: 'frame', b: 0 })) }) }
const camoOf = (u, seed) => (u.army === 'dak' ? [patches({ size: 1.5, cover: .3, seed, long: 1.6, m: 'panel' })] : [patches({ size: 1.3, cover: .37, seed, long: 1.25, m: 'panel' }), patches({ size: 1.1, cover: .29, seed: seed + 12, long: 1.2, m: 'trim' })])
/** Crosses on both sides and on the door. */
const crosses = (k, ids, army, r = .2, z = -.46) => { for (const s of [1, -1]) kit(k, [s * (.772 - (z + .46) * .13), 1.462, z], [s * .269, .2, .03], () => painted(k, s > 0 ? ids.left : ids.right, () => mark(k, army, r))); kit(k, rear250(-.3, 1.2, .003), BACK, () => painted(k, ids.back, () => mark(k, army, r))) }

// Sd.Kfz. 250/1: the small sister of the 251. One wheel station less, a hull that folds outwards along a line with a peak and draws in again over the tracks, a six-sided nose between big lamps, a box with slots behind the front wheel, the shielded MG 34 over the driver.
models['de-sdkfz-250-1'] = {
  family: 'de-sdkfz-250', real: true, paint: YELLOW, paints: { dak: SAND },
  build(rig, u) {
    const camo = camoOf(u, 5), army = u.army ?? 'de'
    gear250(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hull250(k); fenders250(k); plain(k, () => inside250(k)); fittings250(k, ids); crosses(k, ids, army); rearArm(k)
      crates250(k)
    })))
    return { tur: frontGun(rig, camo) }
  },
}

/** The machine gun over the driver on its short post, behind the shield: tur turns, the gun is the main one. drum, shield: leave them out. */
export function frontGun(rig, camo, { gun = mg34, shield = shield250, at = [0, 1.61, -.42], h = .19 } = {}) {
  const tur = rig.node(null, at.map(v => v * M)), g = rig.add('main', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { k.lathe([[.06, 0], [.06, .03], [.028, .05], [.028, h - .04], [0, h - .03]], { m: 'frame', n: 10 }); k.at(0, h, 0, () => { shield?.(k); gun(k) }) })))
  rig.main = { ...g, mouth: [[0, h * M, .78 * M]] }; return tur
}
/** The frame aerial of the command cars ("bedstead"): a loop of tube on four struts in insulators, bent down in front. pts: half of the loop from the back to the front, [x, y, z]; feet: [[x, y, z, x above]...]. */
export function frameAerial(k, pts, feet, { r = .021, m = 'main' } = {}) {
  const loop = [...pts, ...[...pts].reverse().map(R)]
  k.one(() => { for (let i = 0; i < loop.length; i++) k.tube([loop[i], loop[(i + 1) % loop.length]], r, { m, n: 7 }); for (const p of loop) k.at(...p, () => k.lathe([[0, -r], [r * .75, -r * .7], [r * 1.02, 0], [r * .75, r * .7], [0, r]], { m, n: 7 })) })
  k.mirror(() => { for (const [x, y, z, u] of feet) { const top = [u, pts[1][1] - r, z], at = t => [lerp(x, u, t), lerp(y, top[1], t), z]; k.tube([at(0), at(.24)], .042, { m: 'main', n: 9 }); k.tube([at(.24), at(.3)], .034, { m: 'frame', n: 9 }); k.tube([at(.3), at(1)], .026, { m, n: 8 }); k.at(...top, () => box(k, .075, .06, .07, { m: 'frame', b: .01 })); k.at(x, y - .02, z, () => box(k, .09, .12, .12, { b: .012 })) } })
}
/** A rod aerial on its pot, h high. */
export const rod = (k, h = .8) => { k.lathe([[.045, 0], [.045, .05], [.03, .07], [.03, .12], [.02, .15], [.009, .17], [.006, .17 + h], [0, .17 + h]], { m: 'frame', n: 7 }) }

// Sd.Kfz. 250/3: the command car with the wireless sets. A large frame aerial of tube stands on four struts over the open body and bends down in front; two sets and a map board inside; long poles on the right fender.
models['de-sdkfz-250-3-radio'] = {
  family: 'de-sdkfz-250', real: true, paint: GREY, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? camoOf(u, 9) : [], army = u.army ?? 'de'
    gear250(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hull250(k, { open: true }); fenders250(k); fittings250(k, ids, { no: '937836', tools: false }); crosses(k, ids, army, .2, -.66)
      plain(k, () => inside250(k, { bench: false, set: false }, () => {
        // three sets one above the other on the left, a table before them, the seat of the operator, maps on a board
        k.at(.42, .76, -1.02, () => box(k, .24, .38, .95, { b: .01 })); k.at(.52, .98, -1.02, () => box(k, .4, .04, .98, { b: .008 })); k.at(.56, 1.0, -.84, () => radio(k, .44, .27, { l: .26 }), [0, PI / 2, 0]); k.at(.56, 1.0, -1.27, () => radio(k, .36, .27, { l: .26 }), [0, PI / 2, 0]); k.at(.6, 1.28, -1.0, () => radio(k, .42, .2, { l: .22 }), [0, PI / 2, 0]); k.at(0, .57, -1.2, () => seat(k, { w: .38, h: .28, back: .3 }), [0, PI / 2, 0])
        k.at(-.53, 1.12, -1.15, () => { box(k, .34, .025, .7, { m: 'trim', b: .005 }); k.at(0, .015, 0, () => box(k, .28, .005, .55, { m: 'accent', b: 0 })) }, [0, 0, .12]); k.at(-.4, .79, -1.5, () => box(k, .26, .44, .3, { m: 'trim', b: .012 }))
      }))
      frameAerial(k, [[.5, 2.13, -2.2], [.545, 2.15, -2.1], [.545, 2.15, .02], [.52, 2.1, .26], [.42, 2.05, .4]], [[.67, 1.56, -1.7, .545], [.7, 1.55, -.37, .545]])
      k.at(-.74, 1.56, -1.36, () => { box(k, .12, .03, .12, { b: .006 }); k.at(0, .01, 0, () => rod(k, .72)) })
      // the parts of the mast on the right fender with a box of tools, a shovel on the left one
      for (const [x, y, a, b] of [[-.8, .97, -1.75, -.5], [-.85, .965, -1.6, -.35], [-.9, .96, -1.68, -.42]]) pipe(k, [[x, y, a], [x, y, b]], .017, 'metal', 6); for (const z of [-1.5, -.7]) k.at(-.85, .955, z, () => box(k, .17, .075, .04, { m: 'frame', b: .006 })); k.at(-.85, .985, .02, () => { box(k, .15, .13, .52, { b: .01 }); k.at(0, .035, 0, () => box(k, .156, .01, .525, { m: 'ink', b: 0 })) })
      kit(k, [.86, .925, -.5], [0, 1, 0], () => tool(k, 'shovel', .8)); kit(k, [-.79, .985, 1.66], [0, 1, .1], () => tool(k, 'axe', .6), [.2, 0, 1]); k.at(.85, 1.01, -1.45, () => box(k, .17, .15, .36, { m: 'trim', b: .009 }))
    })))
    return { tur: frontGun(rig, camo) }
  },
}

/** The 8 cm mortar 34 on its base plate, firing to +Z: the plate lies at 0. up: how steep (radians). high: how far out the feet of its two legs stand below the plate. Returns the muzzle. */
export function mortar8(k, { up = 1.2, floor = 0, plate = true, r = .05, l = 1.16 } = {}) {
  const s = Math.sin(up), c = Math.cos(up), at = (d, q = 0) => [0, .05 + d * s + q * c, d * c - q * s]
  if (plate) { k.plate([[-.15, -.24], [.15, -.24], [.27, -.12], [.27, .12], [.15, .24], [-.15, .24], [-.27, .12], [-.27, -.12]], .035, { b: .01 }); k.one(() => { for (const x of [-.12, 0, .12]) k.at(x, .042, 0, () => box(k, .025, .025, .4, { b: 0 })) }) } k.lathe([[.08, .03], [.075, .07], [.045, .09], [0, .09]], { m: 'metal', n: 12 })
  k.at(...at(0), () => k.at(0, 0, 0, () => {
    k.lathe([[0, -.02], [.03, -.02], [.04, .02], [r * 1.15, .05], [r * 1.15, .16], [r, .18], [r, l - .1], [r * 1.12, l - .09], [r * 1.12, l], [r * .82, l], [r * .8, l - .05]], { axis: 'z', m: 'main', n: 16, hi: [6, 7] }); k.lathe([[r * .82, l - .04], [0, l - .04]], { axis: 'z', m: 'ink', n: 14 })
    k.lathe([[r * 1.05, l * .6], [r * 1.35, l * .605], [r * 1.35, l * .67], [r * 1.05, l * .675]], { axis: 'z', m: 'metal', n: 14, hi: [1] })
  }), [-up, 0, 0])
  // two legs before it with the screws to lay it, and the sight
  const yoke = at(l * .64, -.1), knee = [0, lerp(floor, yoke[1], .62), yoke[2] + .16]; pipe(k, [at(l * .64, -.04), yoke], .022, 'metal'); beam(k, [-.13, yoke[1], yoke[2]], [.13, yoke[1], yoke[2]], .035, .035, { m: 'metal' }); pipe(k, [yoke, knee], .024, 'metal', 8); k.at(...knee, () => box(k, .1, .07, .07, { b: .01 }))
  for (const q of [1, -1]) { const f = [q * .3, floor, yoke[2] + .3]; pipe(k, [knee, f], .021, 'main', 7); k.at(...f, () => k.lathe([[.012, -.0], [.045, .012], [.045, .03], [0, .034]], { m: 'metal', n: 8 })) } pipe(k, [[-.2, lerp(floor, knee[1], .33), yoke[2] + .25], [.2, lerp(floor, knee[1], .33), yoke[2] + .25]], .01, 'metal', 5)
  k.at(.13, yoke[1] + .06, yoke[2], () => { box(k, .05, .12, .06, { m: 'frame', b: .008 }); k.at(0, .07, .02, () => k.rod(.018, .1, { m: 'frame', n: 8 })) }); k.at(-.17, yoke[1], yoke[2], () => k.lathe([[0, 0], [.035, 0], [.035, .015], [0, .02]], { axis: 'x', m: 'metal', n: 10 }))
  return at(l)
}
/** A steel case for three rounds of the 8 cm mortar, around its middle: a flat box with a lid, two catches, a handle. */
export const rounds8 = (k, m = 'main') => { box(k, .16, .36, .4, { m, b: .012 }); k.at(0, .12, 0, () => box(k, .166, .012, .405, { m: 'ink', b: 0 })); pipe(k, [[0, .18, -.07], [0, .215, -.05], [0, .215, .05], [0, .18, .07]], .009, 'metal', 5) }

// Sd.Kfz. 250/7: the mortar carrier. No gun and no shield over the driver: the 8 cm mortar stands in the open body and points steeply over the front, cases with rounds along both walls, and the MG 34 on an arm at the back edge.
models['de-sdkfz-250-7-mortar'] = {
  family: 'de-sdkfz-250', real: true, paint: { ...YELLOW, trim: '#8a6a48' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? camoOf(u, 31) : [patches({ size: 1.25, cover: .42, seed: 14, long: 1.0, m: 'panel' })], army = u.army ?? 'de'
    gear250(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hull250(k); fenders250(k); fittings250(k, ids, { no: '387052' }); crosses(k, ids, army, .18); crates250(k)
      plain(k, () => inside250(k, { bench: false, set: false }, () => {
        k.at(0, .9, -1.22, () => box(k, .62, .05, .62, { b: .012 })); for (const s of [1, -1]) for (const z of [-.95, -1.49]) k.at(s * .26, .73, z, () => box(k, .06, .32, .06, { b: .01 })); k.at(0, .66, -.68, () => box(k, .74, .18, .1, { b: .012 })); for (const s of [1, -1]) { for (let i = 0; i < 4; i++) k.at(s * .57, 1.14, -.8 - i * .26, () => k.at(0, 0, 0, () => rounds8(k), [0, PI / 2, 0], [1, 1, .56])); beam(k, [s * .44, 1.08, -.62], [s * .44, 1.08, -1.76], .02, .04); k.at(s * .56, .945, -1.2, () => box(k, .3, .02, 1.12, { b: .005 })) }
        k.at(-.5, 1.12, .04, () => radio(k, .34, .22), [0, .4, 0])
      }))
    })))
    // the gun of its own on the back edge
    rig.add('secondary', null, k => real(k, () => { rearArm(k, -1.62); k.at(0, 2.03, -1.62, () => k.at(0, 0, 0, () => mg34(k), [-.16, PI, 0])) }))
    const tur = rig.node(null, [0, .925 * M, -1.26 * M]); let end; const g = rig.add('main', tur, k => real(k, () => { end = mortar8(k, { up: 1.2, floor: -.17, r: .056 }) })); rig.main = { ...g, mouth: [end.map(v => v * M)] }
    return { tur }
  },
}

/** The 3.7 cm anti-tank gun 36 without its carriage, on a pivot for a half-track: 0 is the axis of the bore over the pivot. foot: how far below it the pivot stands. shield: the half shield that commanders kept, on the left. Returns the muzzle. */
export function pak36(k, { foot = -.3, shield = true } = {}) {
  // the pivot and two side arms with round clamps, which carry the slide
  k.at(0, foot, -.06, () => { k.lathe([[.19, 0], [.19, .025], [.12, .05], [.1, .13], [0, .13]], { n: 18, hi: [1] }); k.at(0, .13, 0, () => box(k, .3, .05, .26, { b: .014 })) })
  k.mirror(() => { panel(k, [[.15, foot + .16, .1], [.15, .03, .02], [.15, .07, -.05], [.15, .03, -.12], [.15, foot + .16, -.2]], { out: [1, 0, 0], th: .035 }); k.at(.115, .02, -.05, () => k.lathe([[0, 0], [.05, 0], [.05, .06], [.035, .075], [0, .08]], { axis: 'x', m: 'main', n: 14, hi: [2] })); beam(k, [.165, foot + .1, .14], [.165, .0, .16], .045, .05); k.at(.165, .02, .16, () => k.lathe([[0, -.035], [.036, -.03], [.036, .03], [0, .035]], { axis: 'x', m: 'metal', n: 10 })) })
  // the slide with the recoil brake, square and long under the barrel
  k.at(0, -.095, .08, () => k.at(0, 0, 0, () => k.loft([{ y: -.62, p: [[-.075, -.05], [.075, -.05], [.075, .05], [-.075, .05]] }, { y: .42, p: [[-.075, -.05], [.075, -.05], [.075, .05], [-.075, .05]] }, { y: .5, p: [[-.05, -.03], [.05, -.03], [.05, .03], [-.05, .03]] }], { m: 'main' }), [PI / 2, 0, 0])); for (const s of [1, -1]) rivets(k, [s * .076, -.1, -.42], [s * .076, -.1, .42], 6, [s, 0, 0], .01)
  // the left side of the gunner: hand wheel, sight, shoulder pad
  k.at(.27, -.06, -.3, () => put(k, [0, 0, 0], [0, .2, -1], () => { k.lathe([[.07, 0], [.085, -.012], [.1, 0], [.085, .012], [.07, 0]], { m: 'metal', n: 16 }); box(k, .17, .012, .02, { m: 'metal', b: 0 }); k.lathe([[0, -.1], [.016, -.1], [.016, .02], [0, .02]], { m: 'metal', n: 8 }) })); beam(k, [.15, -.06, -.16], [.28, -.06, -.2], .06, .08); k.at(.22, .07, -.1, () => { box(k, .05, .1, .1, { m: 'frame', b: .01 }); k.at(0, .03, -.12, () => k.rod(.022, .34, { m: 'frame', n: 9 })) })
  k.moving('recoil', [0, 0, 0], () => {
    k.at(0, 0, -.5, () => { k.loft([{ y: -.1, p: rect(.17, .19, .03) }, { y: .1, p: rect(.17, .19, .03) }], { m: 'main' }); k.at(0, .1, .02, () => box(k, .08, .04, .1, { m: 'metal', b: .008 })); k.at(-.1, .02, 0, () => pipe(k, [[0, 0, 0], [-.05, .04, 0], [-.06, .13, -.02]], .012, 'metal')) }); k.lathe([[0, -.6], [.026, -.6]], { axis: 'z', m: 'ink', n: 10 })
    k.lathe([[.065, -.42], [.065, -.08], [.052, -.04], [.047, .3], [.038, .34], [.031, 1.1], [.04, 1.115], [.04, 1.17], [.033, 1.19], [.022, 1.19]], { axis: 'z', m: 'main', n: 14, hi: [6] }); k.lathe([[.022, 1.19], [.02, 1.1], [0, 1.1]], { axis: 'z', m: 'ink', n: 10 })
  })
  if (shield) { const p = (x, y) => [x, y, .13 - (y + .24) * .3 - Math.max(0, x - .5) * .5], n = panel(k, [p(.21, -.24), p(.21, .06), p(.2, .22), p(.44, .235), p(.62, .24), p(.71, .2), p(.75, .0), p(.72, -.14), p(.58, -.2), p(.5, -.25)], { th: .013, out: [0, .2, 1], hi: [2, 3, 4] }).n; put(k, p(.3, .05).map((v, i) => v + (i === 2 ? .003 : 0)), n, () => { box(k, .1, .01, .16, { b: .003 }); k.at(0, .007, 0, () => box(k, .06, .006, .11, { m: 'ink', b: 0 })) }); rivets(k, p(.26, .19), p(.62, .19), 4, n, .013); rivets(k, p(.26, -.18), p(.48, -.18), 3, n, .013); beam(k, [.16, foot + .2, .05], [.4, -.12, .06], .03, .03) }
  return [0, 0, 1.19]
}

// Sd.Kfz. 250/10: the car of the platoon leader. The 3.7 cm anti-tank gun stands on the roof over the driver, its thin barrel runs out over the hood; only the left half of its shield is left, cut low, with a hole for the sight.
models['de-sdkfz-250-10'] = {
  family: 'de-sdkfz-250', real: true, paint: { ...GREY, main: '#737a7d' }, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army === 'dak' ? camoOf(u, 21) : [], army = u.army ?? 'de'
    gear250(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hull250(k, { open: true }); fenders250(k); fittings250(k, ids, { no: '304715' }); crosses(k, ids, army); crates250(k)
      plain(k, () => inside250(k, {}, () => { for (let i = 0; i < 2; i++) k.at(-.4, .74, -1.05 - i * .42, () => { box(k, .28, .34, .38, { m: 'trim', b: .012 }); k.at(0, .1, 0, () => box(k, .286, .012, .385, { m: 'ink', b: 0 })) }) }))
      k.at(0, 1.62, -.03, () => box(k, .52, .04, .3, { b: .01 })); beam(k, [.2, 1.62, .1], [.26, 1.4, .27], .05, .03); beam(k, [-.2, 1.62, .1], [-.26, 1.4, .27], .05, .03); kit(k, [0, 1.65, -1.86], [0, 1, 0], () => bedroll(k, 1.8, .165), undefined, 1)
    })))
    const tur = rig.node(null, [0, 1.94 * M, .02 * M]); const g = rig.add('main', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => pak36(k)))); rig.main = { ...g, mouth: [[0, 0, 1.19 * M]] }
    return { tur }
  },
}
