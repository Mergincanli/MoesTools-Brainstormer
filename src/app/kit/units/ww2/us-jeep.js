// The jeep: the American quarter-ton car, Willys MB and Ford GPW.
import { rect } from '../../shape.js'
import { skin } from '../../forms.js'
import { mark } from './marks.js'
import { bedroll, jerrycan, tool } from './armour.js'
import { M, axle, beam, bent, blackout, bow, box, brick, browning30, dashboard, foldedTop, headlamp, kit, leafSpring, pack, painted, panel, pedestal, pipe, put, real, roll, seam, seat, spareWheel, steeringWheel, stencil, wheelLooks, windscreen } from './rolling.js'

export const models = {}
const PI = Math.PI
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const HALF = .715, REAR = -1.5, ROUND = .13

/** The mark of the army as flat paint: no thicker than a coat of it. r: its size in units. */
export const flatMark = (k, army, r) => k.at(0, 0, 0, () => mark(k, army, r), [0, 0, 0], [1, .16, 1])
/** A code on a bumper like stencil(), with the letters C and F and the triangle of an armoured division (^) that stencil() lacks. It is read with +Z up. */
export function code(k, text, h, { on } = {}) {
  const S = { C: '24-04-00-20', F: '00-04-24 02-22', '^': '00-14-20-00' }, u = h / 4, step = 2.8 * u, all = [...text]
  all.forEach((c, i) => k.at((all.length / 2 - i - .5) * step, 0, 0, () => {
    if (!S[c]) return stencil(k, c, h, { on })
    painted(k, on, () => k.one(() => { for (const line of S[c].split(' ')) { const P = line.split('-').map(q => [(.64 - q[0]) * u, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, .003, (a[1] + b[1]) / 2, () => brick(k, h * .16, .003, d + h * .14, { m: 'accent', low: false }), [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0]) } } }))
  }))
}

/** The pressed grille of nine slots with the two lamps let into it, as the face of the hood. */
function grille(k) {
  const z = 1.36, w = .45, y0 = .47, y1 = .985, r = .1, face = [[-w + .03, y0], [w - .03, y0], [w, y0 + .05], [w, y1 - r], [w - r * .3, y1 - r * .3], [w - r, y1], [-w + r, y1], [-w + r * .3, y1 - r * .3], [-w, y1 - r], [-w, y0 + .05]]
  const front = panel(k, face.map(([x, y]) => [x, y, z]), { out: [0, 0, 1], th: .05, hi: [5] })
  // the slots, and the lamps behind their round openings
  const hole = (x, y, a, b) => k.at(x, y, z + .003, () => k.at(0, 0, 0, () => k.loft([{ y: 0, p: rect(a, b, a * .45) }, { y: .006, p: rect(a, b, a * .45) }], { m: 'ink', low: false }), [PI / 2, 0, 0]))
  for (let i = -4; i <= 4; i++) hole(i * .0585, Math.abs(i) === 4 ? .7 : .715, .034, Math.abs(i) === 4 ? .33 : .4)
  k.mirror(() => { k.at(.342, .84, z, () => { k.lathe([[.094, .0], [.09, .008], [.084, .008]], { axis: 'z', n: 22 }); k.lathe([[.086, .003], [0, .004]], { axis: 'z', m: 'frame', n: 22 }); k.lathe([[.068, .004], [.05, .009], [0, .013]], { axis: 'z', m: 'glass', n: 20, soft: true }) }); k.at(.375, .68, z + .01, () => blackout(k, .032)) })
  return front
}
/** The hood: flat, with rounded shoulders, wider at the back, and the sheet that joins it to the windscreen. */
function hood(k, number = '20743321') {
  const ring = (z, w, y, low, r = .07) => [[w, low], [w, y - r], [w - r * .3, y - r * .3], [w - r, y], [0, y + .012], [r - w, y], [r * .3 - w, y - r * .3], [-w, y - r], [-w, low]].map(([x, h]) => [x, h, z])
  skin(k, [ring(1.35, .44, .985, .8), ring(.8, .505, 1.01, .8), ring(.32, .56, 1.03, .8)]); const id = k.piece; skin(k, [ring(.315, .565, 1.035, .8), ring(.22, .6, 1.045, .8), ring(.16, .62, 1.045, .8)])
  k.mirror(() => {
    seam(k, [.5, .845, 1.3], [.57, .845, .34], [1, 0, 0], .01); k.at(.468, .9, 1.16, () => { box(k, .03, .04, .16, { b: .008 }); k.at(.012, .0, .05, () => box(k, .03, .07, .03, { m: 'metal', b: .006 })) }, [0, -.12, 0])
    k.at(.2, 1.02, 1.2, () => box(k, .05, .04, .15, { m: 'trim', b: .01 })) // the blocks for the screen when it lies on the hood
    put(k, [.5, .966, .76], [.92, .39, .107], () => stencil(k, 'USA', .04, { on: id })); put(k, [.5125, .895, .76], [1, 0, .117], () => stencil(k, number, .06, { on: id })) // the letters on the shoulder, the number below them
  })
  return id
}
/** The tub: flat sides with a scooped opening and a wheel arch, square behind; what is inside is seen. */
function tub(k) {
  const side = [[.47, .43], [.52, .62], [.52, .8], [.44, .92], [.33, 1.0], [.2, 1.02], [.165, .97], [.15, .82], [.1, .7], [.0, .65], [-.25, .65], [-.34, .68], [-.4, .78], [-.45, .9], [-.52, .935], [REAR + ROUND, .935], [REAR + ROUND, .45], [-1.355, .45], ...bow([-.93, .36], .435, -1.34, 1.34, 9).slice(1, -1), [-.5, .43]]
  const ids = []
  k.mirror(() => {
    ids.push(panel(k, side.map(([z, y]) => [HALF, y, z]), { out: [1, 0, 0], th: .02, hi: [14] }).id)
    // the rear corners are round
    const c = i => { const a = i / 4 * PI / 2; return [HALF - ROUND + Math.cos(a) * ROUND, REAR + ROUND - Math.sin(a) * ROUND] }; k.one(() => { for (let i = 0; i < 4; i++) { const [p, q] = [c(i), c(i + 1)]; panel(k, [[p[0], .935, p[1]], [p[0], .45, p[1]], [q[0], .45, q[1]], [q[0], .935, q[1]]], { out: [1, 0, -1], th: .018 }) } }); pipe(k, [0, 1, 2, 3, 4].map(i => [c(i)[0], .938, c(i)[1]]), .011)
    // the turned rim of the opening and of the arch, the wheel box inside
    pipe(k, [[HALF, .96, .17], [HALF, .82, .15], [HALF, .7, .1], [HALF, .65, 0], [HALF, .65, -.25], [HALF, .69, -.35], [HALF, .8, -.41], [HALF, .92, -.48], [HALF, .938, -.6], [HALF, .938, REAR + ROUND]], .011); pipe(k, bow([-.93, .36], .44, -1.34, 1.34, 8).map(([z, y]) => [HALF, y, z]), .012)
    panel(k, [[.7, .83, -.46], [.7, .83, -1.38], [.5, .83, -1.46], [.5, .83, -.46]], { out: [0, 1, 0], th: .02, inner: 'frame' }); panel(k, [[.499, .82, -.465], [.499, .82, -1.42], [.499, .49, -1.42], [.499, .49, -.465]], { out: [-1, 0, 0], th: .02, inner: 'frame' }); for (const z of [-.47, -1.41]) k.at(.6, .645, z, () => box(k, .19, .34, .02)); k.at(.53, 1.0, .24, () => box(k, .16, .08, .1, { b: .02 }))
    // the front fender: flat, its outer corner round in front, with a turned edge all around, and a leg that slants back to the tub
    const F = [[.43, 1.475], [.6, 1.475], [.665, 1.46], [.71, 1.425], [.732, 1.37], [.738, 1.3], [.738, .68], [.43, .68]], y = z => .845 - (z - .68) * .034, top = F.map(([x, z]) => [x, y(z), z]); panel(k, top, { out: [0, 1, 0], th: .012, hi: [0, 1, 2, 3, 4, 5] }); k.one(() => { for (let i = 0; i < 6; i++) { const [p, q] = [top[i], top[i + 1]]; panel(k, [p, q, [q[0], q[1] - .05, q[2]], [p[0], p[1] - .05, p[2]]], { out: [q[2] - p[2] ? 1 : 0, 0, .6], th: .01 }) } })
    bent(k, [[.685, .845], [.625, .82], [.45, .42]], .43, .735, .02); bent(k, [[.68, .845], [.622, .82], [.45, .42]], .722, .739, .05); panel(k, [[.43, .82, 1.4], [.43, .5, 1.3], [.43, .5, .5], [.43, .84, .5]], { out: [1, 0, 0], m: 'frame' })
    // two handles to lift it by, the hook of the strap that closes the opening
    pipe(k, [[HALF, .76, -.44], [HALF + .05, .75, -.47], [HALF + .05, .73, -.6], [HALF, .72, -.64]], .012); pipe(k, [[.57, .74, REAR], [.575, .74, REAR - .045], [.66, .74, REAR - .035], [.735, .74, REAR + .045], [.757, .74, REAR + .125], [.715, .74, REAR + .13]], .012)
    // the upright joint of the side below the opening, the step in front of it
    seam(k, [HALF - .006, .655, .1], [HALF - .006, .435, .1], [1, 0, 0], .008); k.at(HALF + .012, .445, .29, () => { box(k, .075, .018, .24, { b: .005 }); k.at(-.03, .03, 0, () => box(k, .012, .07, .22, { b: 0 })) })
  })
  panel(k, [[HALF - ROUND, .935, REAR], [HALF - ROUND, .45, REAR], [ROUND - HALF, .45, REAR], [ROUND - HALF, .935, REAR]], { out: [0, 0, -1], hi: [3] }); k.at(0, .938, REAR, () => k.at(0, 0, 0, () => pipe(k, [[HALF - ROUND, 0, 0], [ROUND - HALF, 0, 0]], .011)))
  k.at(0, .47, .0, () => box(k, 1.42, .03, .94, { m: 'frame', b: .006 })); k.at(0, .469, -.965, () => box(k, 1.02, .03, .98, { m: 'frame', b: .006 })); panel(k, [[.6, .98, .42], [.6, .46, .5], [-.6, .46, .5], [-.6, .98, .42]], { out: [0, 0, 1] }); k.at(0, .56, .16, () => box(k, .26, .18, .7, { b: .04 }))
  return ids
}

/** The whole car on its wheels' springs, for every jeep. screen: the windscreen stands up; canvas: the folded top lies over the back. star, starR: where the mark is on the hood and its size. number, signs: what is stencilled on the hood and the bumper. */
export function jeepBody(k, { army = 'us', screen = true, canvas = true, number, signs = ['H-8', '37-6F'], star = .82, starR = .22 } = {}) {
  grille(k); const lid = hood(k, number), sides = tub(k); if (army !== 'su') kit(k, [0, 1.024 - (star - .82) * .025, star], [0, .999, .045], () => painted(k, lid, () => flatMark(k, army, starR * M)))
  // the frame, the bumper on its two horns, the shell under the engine
  for (const s of [1, -1]) { beam(k, [s * .34, .47, 1.62], [s * .34, .47, -1.5], .05, .09, { m: 'frame' }); beam(k, [s * .34, .5, 1.62], [s * .34, .56, 1.38], .05, .07) } k.at(0, .54, 1.645, () => box(k, 1.3, .12, .04, { b: .012 })); const bar = k.piece; k.at(0, .52, .95, () => box(k, .5, .3, .7, { m: 'frame', b: .04 }))
  put(k, [.46, .54, 1.666], [0, 0, 1], () => code(k, signs[0], .07, { on: bar })); put(k, [-.46, .54, 1.666], [0, 0, 1], () => code(k, signs[1], .07, { on: bar }))
  // under the right side the long round silencer, its pipe from the engine and its short tail in front of the rear wheel; the plate that guards the gearbox
  k.at(-.585, .395, -.37, () => k.lathe([[0, 0], [.03, 0], [.03, .012], [.052, .025], [.052, .47], [.03, .485], [0, .485]], { axis: 'z', m: 'frame', n: 14, hi: [3] })); pipe(k, [[-.585, .395, .11], [-.575, .4, .24], [-.42, .43, .4], [-.24, .5, .62]], .022, 'frame', 8); pipe(k, [[-.585, .395, -.37], [-.6, .4, -.46], [-.68, .395, -.5]], .02, 'frame', 8); bent(k, [[.32, .43], [.26, .31], [-.12, .29], [-.2, .4]], -.24, .24, .02, { m: 'frame' })
  // the lamp on the left fender in its hoop, the mirror on the driver's side
  k.at(.62, .93, 1.24, () => { headlamp(k, .06, { mask: true, foot: .02 }); pipe(k, [[-.09, -.09, .1], [-.09, .05, .1], [0, .1, .1], [.09, .05, .1], [.09, -.09, .1]], .009) }); pipe(k, [[.66, 1.0, .26], [.78, 1.08, .3], [.79, 1.2, .3]], .009); k.at(.79, 1.25, .3, () => k.lathe([[0, -.02], [.06, -.015], [.065, .01], [0, .012]], { axis: 'z', m: 'main', n: 14 }))
  // the screen, up; behind it the wheel, the board, the levers, two seats and a bench
  if (screen) k.at(0, 1.03, .27, () => windscreen(k, 1.2, .69, { panes: 2, solid: .215, bar: .036, fold: -.27 })), k.at(0, 1.03, .27, () => { for (const s of [1, -1]) { k.at(s * .3, .672, .02, () => box(k, .05, .03, .022, { m: 'frame', b: .005 })); pipe(k, [[s * .3, .668, .034], [s * .335, .54, .028]], .006, 'ink', 5); beam(k, [s * .3, .6, .022], [s * .365, .4, .022], .012, .016, { m: 'ink', b: 0 }) } }, [-.27, 0, 0]); for (const s of [1, -1]) { pipe(k, [[s * .6, 1.09, .25], [s * .622, 1.03, .275], [s * .615, .965, .33], [s * .592, .935, .385]], .014); k.at(s * .59, .935, .385, () => box(k, .03, .05, .07, { b: .006 })) } k.at(0, .93, .15, () => dashboard(k, 1.2, .15, { dials: 4, at: .2 })); k.at(.34, 1.13, -.06, () => steeringWheel(k, .2, { tilt: .66, column: .42 })); for (const [x, z, h] of [[.02, .02, .34], [-.06, -.04, .2], [-.12, -.04, .2]]) { pipe(k, [[x, .6, z + .12], [x + .02, .6 + h, z - .02]], .009, 'metal', 5); k.at(x + .02, .6 + h, z - .02, () => k.lathe([[0, -.02], [.022, 0], [0, .02]], { m: 'frame', n: 8 })) }
  for (const s of [1, -1]) k.at(s * .34, .49, -.33, () => seat(k, { w: .44, l: .42, h: .26, back: .34, m: 'trim' })); k.at(0, .49, -1.05, () => seat(k, { w: .9, l: .36, h: .26, back: .26, m: 'trim' }))
  // the canvas top lies folded over the back, its bow with it
  if (canvas) k.at(0, .93, -1.38, () => foldedTop(k, 1.36, { r: .065 })); k.mirror(() => pipe(k, [[.69, .95, -.62], [.7, .985, -.72], [.7, .985, -1.44]], .014))
  // on the back: the spare wheel right, the can left, small bumpers, the tail lamps, the hook
  put(k, [-.29, .83, -1.6], [0, 0, -1], () => spareWheel(k, .355, .16)); kit(k, [.27, .5, -1.61], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .98); k.at(.27, .49, -1.6, () => box(k, .39, .03, .22, { b: .004 })); k.at(.27, .6, -1.6, () => box(k, .385, .025, .21, { b: .004 })); for (const s of [1, -1]) { bent(k, [[REAR + .02, .4], [REAR + .02, .5]], s * .34 - .15, s * .34 + .15, .03, { m: 'frame' }); k.at(0, .455, 0, () => { const q = [[.17, -1.5], [.165, -1.62], [.14, -1.655], [-.14, -1.655], [-.165, -1.62], [-.17, -1.5]]; k.one(() => { for (let i = 0; i < 5; i++) panel(k, [[s * .34 + q[i][0], -.055, q[i][1]], [s * .34 + q[i + 1][0], -.055, q[i + 1][1]], [s * .34 + q[i + 1][0], .055, q[i + 1][1]], [s * .34 + q[i][0], .055, q[i][1]]], { out: [q[i][0] + q[i + 1][0], 0, -.3], th: .012 }) }) }); k.at(s * .565, .6, REAR + .008, () => k.lathe([[0, -.03], [.034, -.028], [.034, 0]], { axis: 'z', m: 'panel', n: 12 })) }
  // the hook for a trailer in the middle
  k.at(0, .455, REAR - .03, () => { box(k, .11, .1, .07, { m: 'frame', b: .01 }); k.at(0, 0, -.03, () => k.lathe([[0, -.03], [.03, -.03], [.03, 0]], { axis: 'z', m: 'metal', n: 10 })); pipe(k, [[0, .035, -.05], [0, .045, -.1], [0, .02, -.135], [0, -.02, -.13], [0, -.04, -.08]], .014, 'metal', 6) })
  // axe and shovel under the driver's opening
  kit(k, [HALF + .012, .565, -.06], [1, 0, 0], () => tool(k, 'shovel', .62), [0, 0, -1]); kit(k, [HALF + .012, .49, -.04], [1, 0, 0], () => tool(k, 'axe', .6), [0, 0, 1])
  for (const [i, s] of [1, -1].entries()) if (army !== 'su') kit(k, [s * (HALF + .002), .84, -1.24], [s, 0, 0], () => painted(k, sides[i], () => flatMark(k, army, .08 * M)))
  return { lid, sides }
}
/** Its four wheels with axles and springs. */
export function jeepWheels(rig) {
  roll(rig, [[.625, 1.1, .36, .165], [.625, -.93, .36, .165]], wheelLooks.jeep)
  rig.add('drive', null, k => real(k, () => { for (const [z, o] of [[1.1, .2], [-.93, .2]]) k.at(0, .36, z, () => axle(k, .56, { off: o, r: .035 })); for (const s of [1, -1]) for (const z of [1.1, -.93]) k.at(s * .42, .4, z, () => leafSpring(k, .86, { arch: .05 })) }))
}

// Willys MB / Ford GPW: low, open and slab-sided, no doors but a scoop in each side, a flat hood, a pressed grille of nine slots between two lamps, flat square fenders, the screen up, spare wheel and can on the back.
models['us-jeep-mb'] = {
  family: 'us-jeep', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    jeepWheels(rig)
    const g = rig.add('body', null, k => real(k, () => { jeepBody(k, { army }) }))
    // it carries no gun: a shot would leave over the hood
    rig.main = { ...g, mouth: [[0, 1.2 * M, 1.6 * M]] }
    return {}
  },
}

/** The windscreen laid flat on the hood in its canvas cover. */
export function screenDown(k, z = .62) {
  k.at(0, 1.035, z, () => { k.loft([{ y: 0, p: rect(1.2, .72, .03) }, { y: .02, p: rect(1.23, .75, .05) }, { y: .045, p: rect(1.21, .73, .05) }, { y: .056, p: rect(1.15, .67, .05), hi: true }], { m: 'trim' }); k.at(0, .05, 0, () => k.loft([{ y: 0, p: rect(1.06, .56, .04) }, { y: .018, p: rect(1.02, .52, .04), hi: true }], { m: 'trim', low: false })); k.one(() => { for (const x of [-.4, .4]) k.at(x, .037, 0, () => box(k, .035, .068, .76, { m: 'frame', b: .008 })) }); seam(k, [-.3, .0685, -.2], [-.12, .0685, .16], [0, 1, 0], .008); seam(k, [.28, .0685, .2], [.16, .0685, -.08], [0, 1, 0], .008) }, [.02, 0, 0])
  k.mirror(() => pipe(k, [[.6, 1.05, z - .33], [.63, 1.09, z - .38], [.6, 1.0, z - .42]], .014))
}
/** The bar against wires across the road, on the front bumper: an angle iron with a hook at its top, h high, on two stays. */
export function wireCutter(k, h = 1.36) {
  const z = 1.69; beam(k, [0, .5, z], [0, .5 + h, z], .055, .045, { up: [0, 0, 1] }); beam(k, [0, .47 + h, z - .01], [0, .6 + h, z + .13], .05, .045, { up: [0, 0, 1] }); beam(k, [0, .34 + h, z + .02], [0, .4 + h, z + .09], .045, .03, { up: [0, 0, 1] }); for (const s of [1, -1]) beam(k, [s * .02, .5 + h * .52, z - .02], [s * .3, .6, z - .02], .03, .03, { up: [0, 0, 1] }); k.at(0, .54, z + .005, () => box(k, .16, .12, .06, { b: .01 }))
}
/** A rope wound around the bumper, from x0 to x1. */
export const bumperRope = (k, x0, x1, n = 9) => k.one(() => { for (let i = 0; i < n; i++) k.at(x0 + (x1 - x0) * (i + .5) / n, .54, 1.645, () => k.loft([{ y: -(x1 - x0) / n * .52, p: rect(.17, .1, .03) }, { y: 0, p: rect(.19, .12, .035) }, { y: (x1 - x0) / n * .52, p: rect(.17, .1, .03) }], { m: 'trim' }), [0, 0, PI / 2]) })

/** The cradle of the .30: it holds the gun on the pin of its post, with the tray for a box of rounds. */
const block30 = k => { k.at(0, -.1, -.02, () => box(k, .05, .06, .3, { b: .008 })); for (const s of [1, -1]) k.at(s * .042, -.05, .02, () => box(k, .012, .12, .1, { m: 'frame', b: 0 })); beam(k, [0, -.1, -.14], [0, -.28, -.03], .022, .022); k.at(.13, -.17, -.03, () => box(k, .12, .015, .28, { b: .003 })) }

// The scout's jeep: a thin .30 in its jacket with holes on a braced post behind the front seats, the screen flat on the hood in its canvas, a tall bar against wires on the bumper, rations and blankets behind.
models['us-jeep-mg-30'] = {
  family: 'us-jeep', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us', P = [0, 1.57, -.56]; jeepWheels(rig)
    rig.add('body', null, k => real(k, () => {
      jeepBody(k, { army, screen: false, canvas: false, number: '20296521', signs: ['H-12', '2A'], star: 1.17, starR: .14 }); screenDown(k); wireCutter(k); bumperRope(k, .12, .3, 5)
      k.at(0, .485, P[2], () => pedestal(k, P[1] - .485 - .06, { r: .042 }))
      // boxes of rounds on the back seat, blankets and packs over the back
      for (const [x, z, a] of [[.24, -.98, .1], [.02, -1.0, -.08]]) k.at(x, .84, z, () => { box(k, .15, .19, .28, { b: .012 }); k.at(0, .1, 0, () => { box(k, .155, .02, .285, { b: .004 }); pipe(k, [[0, 0, -.05], [0, .035, -.04], [0, .035, .04], [0, 0, .05]], .008, 'metal', 5) }) }, [0, a, 0])
      kit(k, [0, .925, -1.4], [0, 1, 0], () => bedroll(k, 2.0, .16)); k.at(-.34, .75, -1.02, () => pack(k, .36, .32, .24)); put(k, [-.79, .56, -.98], [0, 1, 0], () => pack(k, .34, .3, .14), [-1, 0, 0]); put(k, [.79, .56, -.98], [0, 1, 0], () => pack(k, .34, .3, .14), [1, 0, 0])
    }))
    const tur = rig.node(null, P.map(x => x * M)), g = rig.add('main', tur, k => real(k, () => { browning30(k); block30(k) })); rig.main = { ...g, mouth: [[0, 0, .69 * M]] }
    return { tur }
  },
}
