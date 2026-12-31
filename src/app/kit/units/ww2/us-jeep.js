// The jeep: the American quarter-ton car, Willys MB and Ford GPW.
import { rect } from '../../shape.js'
import { skin } from '../../forms.js'
import { mark } from './marks.js'
import { jerrycan, tool } from './armour.js'
import { M, axle, beam, bent, blackout, bow, box, dashboard, foldedTop, headlamp, kit, leafSpring, painted, panel, pipe, put, real, roll, seam, seat, spareWheel, steeringWheel, stencil, wheelLooks, windscreen } from './rolling.js'

export const models = {}
const PI = Math.PI
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const HALF = .715, REAR = -1.48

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
function hood(k) {
  const ring = (z, w, y, low, r = .07) => [[w, low], [w, y - r], [w - r * .3, y - r * .3], [w - r, y], [0, y + .012], [r - w, y], [r * .3 - w, y - r * .3], [-w, y - r], [-w, low]].map(([x, h]) => [x, h, z])
  skin(k, [ring(1.35, .44, .985, .8), ring(.8, .505, 1.01, .8), ring(.32, .56, 1.03, .8)]); const id = k.piece; skin(k, [ring(.315, .565, 1.035, .8), ring(.22, .6, 1.045, .8), ring(.16, .62, 1.045, .8)])
  k.mirror(() => {
    seam(k, [.5, .845, 1.3], [.57, .845, .34], [1, 0, 0], .01); k.at(.468, .9, 1.16, () => { box(k, .03, .04, .16, { b: .008 }); k.at(.012, .0, .05, () => box(k, .03, .07, .03, { m: 'metal', b: .006 })) }, [0, -.12, 0])
    k.at(.2, 1.02, 1.2, () => box(k, .05, .04, .15, { m: 'trim', b: .01 })) // the blocks for the screen when it lies on the hood
    put(k, [.531, .9, .78], [1, 0, .105], () => stencil(k, 'USA 20743321', .068, { on: id }))
  })
  return id
}
/** The tub: flat sides with a scooped opening and a wheel arch, square behind; what is inside is seen. */
function tub(k) {
  const side = [[.47, .43], [.52, .62], [.52, .8], [.44, .92], [.33, 1.0], [.2, 1.02], [.165, .97], [.15, .82], [.1, .7], [.0, .65], [-.25, .65], [-.34, .68], [-.4, .78], [-.45, .9], [-.52, .935], [-1.42, .935], [REAR, .9], [REAR, .45], [-1.36, .45], ...bow([-.93, .36], .435, -1.34, 1.34, 9).slice(1, -1), [-.5, .43]]
  const ids = []
  k.mirror(() => {
    ids.push(panel(k, side.map(([z, y]) => [HALF, y, z]), { out: [1, 0, 0], th: .02, hi: [14] }).id); panel(k, [[HALF, .9, REAR + .001], [HALF, .45, REAR], [HALF - .05, .45, REAR - .02], [HALF - .05, .92, REAR - .02]], { out: [1, 0, -1] })
    // the turned rim of the opening and of the arch, the wheel box inside
    pipe(k, [[HALF, .96, .17], [HALF, .82, .15], [HALF, .7, .1], [HALF, .65, 0], [HALF, .65, -.25], [HALF, .69, -.35], [HALF, .8, -.41], [HALF, .92, -.48], [HALF, .94, -.6], [HALF, .94, -1.4]], .011); pipe(k, bow([-.93, .36], .44, -1.34, 1.34, 8).map(([z, y]) => [HALF, y, z]), .012)
    panel(k, [[.7, .83, -.46], [.7, .83, -1.42], [.5, .83, -1.42], [.5, .83, -.46]], { out: [0, 1, 0], th: .02, inner: 'frame' }); panel(k, [[.5, .83, -.46], [.5, .83, -1.42], [.5, .46, -1.42], [.5, .46, -.46]], { out: [-1, 0, 0], th: .02, inner: 'frame' }); for (const z of [-.47, -1.41]) k.at(.6, .65, z, () => box(k, .2, .36, .02)); k.at(.53, 1.0, .24, () => box(k, .16, .08, .1, { b: .02 }))
    // the front fender: flat and square, with a turned edge
    bent(k, [[1.47, .765], [1.46, .82], [.68, .845], [.62, .82], [.45, .42]], .43, .735, .02, { hi: [0] }); bent(k, [[1.46, .82], [.68, .845], [.62, .82], [.45, .42]], .72, .738, .05); panel(k, [[.43, .82, 1.4], [.43, .5, 1.3], [.43, .5, .5], [.43, .84, .5]], { out: [1, 0, 0], m: 'frame' })
    // two handles to lift it by, the hook of the strap that closes the opening
    pipe(k, [[HALF, .76, -.44], [HALF + .05, .75, -.47], [HALF + .05, .73, -.6], [HALF, .72, -.64]], .012); pipe(k, [[HALF - .1, .74, REAR - .02], [HALF - .06, .74, REAR - .07], [HALF + .04, .74, REAR - .05], [HALF, .74, REAR + .05]], .012)
    seam(k, [HALF + .001, .8, .5], [HALF + .001, .44, .18], [1, 0, 0], .01)
  })
  panel(k, [[HALF - .05, .92, REAR - .02], [HALF - .05, .45, REAR - .02], [.05 - HALF, .45, REAR - .02], [.05 - HALF, .92, REAR - .02]], { out: [0, 0, -1], hi: [3] })
  k.at(0, .47, .0, () => box(k, 1.42, .03, .94, { m: 'frame', b: .006 })); k.at(0, .47, -.96, () => box(k, 1.02, .03, 1.0, { m: 'frame', b: .006 })); panel(k, [[.6, .98, .42], [.6, .46, .5], [-.6, .46, .5], [-.6, .98, .42]], { out: [0, 0, 1] }); k.at(0, .56, .16, () => box(k, .26, .18, .7, { b: .04 }))
  return ids
}

// Willys MB / Ford GPW: low, open and slab-sided, no doors but a scoop in each side, a flat hood, a pressed grille of nine slots between two lamps, flat square fenders, the screen up, spare wheel and can on the back.
models['us-jeep-mb'] = {
  family: 'us-jeep', real: true, paint: US, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' }, su: { main: '#6a6a3c' } },
  build(rig, u) {
    const army = u.army ?? 'us'
    roll(rig, [[.625, 1.1, .36, .165], [.625, -.93, .36, .165]], wheelLooks.jeep)
    rig.add('drive', null, k => real(k, () => { for (const [z, o] of [[1.1, .2], [-.93, .2]]) k.at(0, .36, z, () => axle(k, .56, { off: o, r: .035 })); for (const s of [1, -1]) for (const z of [1.1, -.93]) k.at(s * .42, .4, z, () => leafSpring(k, .86, { arch: .05 })) }))
    const g = rig.add('body', null, k => real(k, () => {
      grille(k); const lid = hood(k), sides = tub(k); if (army !== 'su') kit(k, [0, 1.024, .82], [0, .999, .045], () => painted(k, lid, () => mark(k, army, .22 * M)))
      // the frame, the bumper on its two horns, the shell under the engine
      for (const s of [1, -1]) { beam(k, [s * .34, .47, 1.62], [s * .34, .47, -1.5], .05, .09, { m: 'frame' }); beam(k, [s * .34, .5, 1.62], [s * .34, .56, 1.38], .05, .07) } k.at(0, .54, 1.645, () => box(k, 1.3, .12, .04, { b: .012 })); const bar = k.piece; k.at(0, .52, .95, () => box(k, .5, .3, .7, { m: 'frame', b: .04 }))
      put(k, [.46, .54, 1.666], [0, 0, 1], () => stencil(k, 'H-8', .07, { on: bar })); put(k, [-.46, .54, 1.666], [0, 0, 1], () => stencil(k, '37-6', .07, { on: bar }))
      // the lamp on the left fender in its hoop, the mirror on the driver's side
      k.at(.62, .93, 1.24, () => { headlamp(k, .06, { mask: true, foot: .02 }); pipe(k, [[-.09, -.09, .1], [-.09, .05, .1], [0, .1, .1], [.09, .05, .1], [.09, -.09, .1]], .009) }); pipe(k, [[.66, 1.0, .26], [.78, 1.08, .3], [.79, 1.2, .3]], .009); k.at(.79, 1.25, .3, () => k.lathe([[0, -.02], [.06, -.015], [.065, .01], [0, .012]], { axis: 'z', m: 'main', n: 14 }))
      // the screen, up; behind it the wheel, the board, the levers, two seats and a bench
      k.at(0, 1.03, .27, () => windscreen(k, 1.2, .69, { panes: 2, solid: .19, bar: .036, fold: -.27 })); k.at(0, .93, .15, () => dashboard(k, 1.2, .15, { dials: 4, at: .2 })); k.at(.34, 1.13, -.06, () => steeringWheel(k, .2, { tilt: .66, column: .42 })); for (const [x, z, h] of [[.02, .02, .34], [-.06, -.04, .2], [-.12, -.04, .2]]) { pipe(k, [[x, .6, z + .12], [x + .02, .6 + h, z - .02]], .009, 'metal', 5); k.at(x + .02, .6 + h, z - .02, () => k.lathe([[0, -.02], [.022, 0], [0, .02]], { m: 'frame', n: 8 })) }
      for (const s of [1, -1]) k.at(s * .34, .49, -.33, () => seat(k, { w: .44, l: .42, h: .26, back: .34, m: 'trim' })); k.at(0, .49, -1.05, () => seat(k, { w: .9, l: .36, h: .26, back: .26, m: 'trim' }))
      // the canvas top lies folded over the back, its bow with it
      k.at(0, .93, -1.38, () => foldedTop(k, 1.36, { r: .065 })); k.mirror(() => pipe(k, [[.69, .95, -.62], [.7, .985, -.72], [.7, .985, -1.44]], .014))
      // on the back: the spare wheel right, the can left, small bumpers, the tail lamps, the hook
      put(k, [-.29, .83, -1.6], [0, 0, -1], () => spareWheel(k, .355, .16)); kit(k, [.27, .5, -1.61], [0, 1, 0], () => jerrycan(k), [1, 0, 0], .98); k.at(.27, .49, -1.6, () => box(k, .39, .03, .22, { b: .004 })); k.at(.27, .6, -1.6, () => box(k, .385, .025, .21, { b: .004 })); for (const s of [1, -1]) { k.at(s * .5, .5, -1.56, () => box(k, .26, .11, .05, { b: .012 })); k.at(s * .6, .66, REAR - .02, () => k.lathe([[0, -.03], [.034, -.028], [.034, 0]], { axis: 'z', m: 'panel', n: 12 })) }
      // axe and shovel under the driver's opening
      kit(k, [HALF + .012, .565, -.06], [1, 0, 0], () => tool(k, 'shovel', .62), [0, 0, -1]); kit(k, [HALF + .012, .49, -.04], [1, 0, 0], () => tool(k, 'axe', .6), [0, 0, 1])
      for (const [i, s] of [1, -1].entries()) if (army !== 'su') kit(k, [s * (HALF + .002), .84, -1.24], [s, 0, 0], () => painted(k, sides[i], () => mark(k, army, .08 * M)))
    }))
    // it carries no gun: a shot would leave over the hood
    rig.main = { ...g, mouth: [[0, 1.2 * M, 1.6 * M]] }
    return {}
  },
}
