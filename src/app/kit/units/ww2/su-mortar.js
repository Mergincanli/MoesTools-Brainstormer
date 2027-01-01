// The mortars of the Red Army with their crews: 82 mm of 1941, 120 mm of 1938. In metres, inside real(): +X is the left of the mortar, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { M, beam, box, brick, pipe, put } from './rolling.js'
import { mortarBomb, mortarTube, openCase, spare } from './de-grw-34.js'
import { posed } from './us-mortar.js'
import { screw } from './uk-mortar-3in.js'
import { flask, guardsBadge, maskBag, maskBand, riflePouches, sharovary, ssh40, tunic35, tunic43 } from './su-dress.js'
import { inRed, ivan } from './su-maxim.js'
import { ushanka40 } from './su-partisans.js'
import { quiltedJacket } from './su-submachine-gunners.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const disc = (r, n = 28, cut = 9) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [Math.sin(a) * r, Math.max(-cut, Math.cos(a) * r)] })
/** A tube that stands at the angle el with its foot at foot: way, and on(d, off, x), the place d along it, off below it (in front), x to its left. */
const laid = (deg, foot) => { const a = deg * PI / 180, way = [0, Math.sin(a), Math.cos(a)]; return { foot, way, on: (d, off = 0, x = 0) => [x, foot[1] + way[1] * d - way[2] * off, foot[2] + way[2] * d + way[1] * off] } }

// ================================================================ 82 mm, model 1941
const A = laid(62, [0, .098, -.3])
/** The round knob of the crank on the column, in the frame of mortar82(). */
const CRANK = (() => { const S = A.on(.765, .088), D = unit(sub([0, .098, .395], S)), Z = unit(add([0, 0, 1], D, -D[2])); return add(add(add(S, [.066, 0, 0]), D, .162), Z, -.036) })()
/** Where things are on the 82 mm mortar: the way of the tube, the muzzle, the sight, the crank that raises it, the notched wheel that turns it. */
export const PM41 = { way: A.way, on: A.on, muzzle: A.on(1.22), sight: A.on(.79, .0, .15), crank: CRANK, wheel: add(A.on(.765, .088), [.168, 0, 0]) }
/** The 82 mm battalion mortar of 1941 without its crew, its wheels taken off: a smooth tube with a ring at the muzzle, a round plate with pressed grooves and one straight edge, no pair of legs but one column on a low crossbeam that ends in two discs with spikes and the stubs of the wheels. m: its paint, steel: bare metal. */
export function mortar82(k, { m = 'rubber', steel = 'metal' } = {}) {
  const { way, on, foot } = A
  // the plate, dug in a little deeper in front: a turned down rim, a raised box with the cup, gussets, grooves, four small loops, the handle behind
  k.at(...foot, () => {
    k.at(0, -.046, -.03, () => {
      k.loft([{ y: -.055, p: disc(.25, 30, .225) }, { y: -.006, p: disc(.25, 30, .225) }, { y: 0, p: disc(.243, 30, .219), hi: 1 }], { m }); k.one(() => { for (const a of [.0, .52, 1.05, 1.57, 2.15, -.52, -1.05, -1.57, -2.15]) k.at(0, 0, 0, () => k.at(0, -.001, a === 0 ? .165 : .172, () => k.plate(rect(.028, .1, .013), .0045, { m, b: .0015 })), [0, a, 0]); k.at(0, -.001, -.185, () => k.plate(rect(.17, .026, .012), .0045, { m, b: .0015 })) })
      for (const [x, z] of [[.165, .1], [-.165, .1], [.13, -.15], [-.13, -.15]]) pipe(k, [[x - .018, 0, z], [x - .018, .016, z], [x + .018, .016, z], [x + .018, 0, z]], .0035, m, 4); pipe(k, [[.06, .003, -.21], [.06, .018, -.235], [.055, .022, -.268], [-.055, .022, -.268], [-.06, .018, -.235], [-.06, .003, -.21]], .0055, m, 5)
    })
    k.at(0, -.032, 0, () => box(k, .112, .032, .112, { m, b: .003 })); k.lathe([[.046, -.018], [.044, -.008], [.034, .002], [.026, .004], [0, .0]], { m, n: 14 }); for (const [x, z, a] of [[.05, .056, .1], [-.05, .056, -.1], [.056, .05, 1.05], [-.056, .05, -1.05], [.056, -.05, 2.1], [-.056, -.05, -2.1], [.05, -.056, 3.0], [-.05, -.056, -3.0], [.056, 0, PI / 2], [-.056, 0, -PI / 2]]) k.at(x, 0, z, () => fin(k, [[0, -.018], [.055, -.045], [0, -.045]], .005, { m, b: 0 }), [0, a, 0])
  }, [.16, 0, 0])
  // the tube: a ball, a cup with a collar, the lower and the upper half, a ring at the muzzle
  put(k, foot, way, () => mortarTube(k, [[-.016, .012], [.0, .022], [.014, .022], [.02, .03], [.03, .047], [.036, .049], [.105, .049], [.11, .0468], [.8, .0468], [.805, .0485], [.822, .0485], [.827, .0455], [1.196, .0455], [1.2, .049], [1.216, .049]], .041, { m, bare: steel, n: 20 }), [0, 0, 1])
  // the clamp with its screw and maker's plate, below it the two spring tubes, the saddle at their upper end
  put(k, on(.5), way, () => {
    k.lathe([[.047, -.03], [.0515, -.028], [.0515, .028], [.047, .03]], { m, n: 18 }); k.at(0, 0, -.052, () => { box(k, .03, .036, .02, { m, b: .003 }); pipe(k, [[0, 0, 0], [0, 0, -.04]], .006, steel, 6); pipe(k, [[-.022, 0, -.042], [.022, 0, -.042]], .0055, steel, 6) }); put(k, [.0515 * Math.sin(2.3), 0, .0515 * Math.cos(2.3)], [Math.sin(2.3), 0, Math.cos(2.3)], () => k.lathe([[.014, 0], [.013, .002], [0, .002]], { m: 'trim', n: 12 }))
    for (const s of [1, -1]) { k.at(s * .031, 0, .062, () => { k.lathe([[0, -.21], [.0125, -.208], [.0125, -.04], [.017, -.036], [.017, .036], [.0125, .04], [.0125, .15], [.016, .154], [.016, .172], [.0095, .174], [.0095, .26]], { m, n: 10 }); k.at(0, -.2, -.012, () => box(k, .022, .02, .03, { m })) }); k.at(s * .034, 0, .042, () => box(k, .026, .05, .04, { m, b: .003 })) }
  }, [0, 0, 1])
  const S = on(.765, .088), C = [0, .098, .395], sx = v => add(S, [v, 0, 0])
  put(k, on(.765), way, () => { k.loft([{ y: -.022, p: [[-.05, .0], [.05, .0], [.046, .07], [.02, .09], [-.02, .09], [-.046, .07]] }, { y: .02, p: [[-.052, -.002], [.052, -.002], [.046, .066], [.02, .084], [-.02, .084], [-.046, .066]] }], { m }) }, [0, 0, 1])
  // the traverse: a bare tube across with a notched wheel at the left; the slim rod that levels it, with its own crank, at the right
  pipe(k, [sx(-.15), sx(.16)], .0135, steel, 10); for (const [x, l] of [[.085, .05], [-.06, .03]]) k.at(...sx(x), () => k.lathe([[.0135, -l / 2], [.02, -l / 2], [.02, l / 2], [.0135, l / 2]], { axis: 'x', m, n: 10 })); k.at(...sx(.16), () => { k.lathe([[0, -.004], [.021, -.002], [.021, .012], [.013, .014], [0, .014]], { axis: 'x', m: steel, n: 10 }); k.one(() => ring(5, a => k.at(.005, Math.sin(a) * .021, Math.cos(a) * .021, () => brick(k, .014, .01, .01, { m: steel }), [-a, 0, 0]))) })
  const D = unit(sub(C, S)), col = t => mix(S, C, t); { const a = sx(-.15), b = add(col(.34), [-.026, 0, .0]); pipe(k, [add(a, [0, .015, 0]), mix(a, b, .3)], .0085, steel, 7); pipe(k, [mix(a, b, .28), b], .0085, m, 7); k.at(...a, () => { k.lathe([[0, -.018], [.016, -.018], [.016, .02], [0, .024]], { m, n: 8 }); pipe(k, [[0, .02, 0], [-.004, .045, .0], [-.03, .055, .0], [-.035, .075, 0]], .006, m, 6); k.at(-.035, .085, 0, () => k.lathe([[0, -.014], [.0115, -.008], [.014, 0], [.0115, .009], [0, .014]], { m, n: 9, soft: true })) }) }
  // the column: its head over the cross tube, the gear with the crank and its round knob at the left, the thick tube, the black inner one
  put(k, S, D, () => {
    k.lathe([[0, -.028], [.024, -.026], [.029, -.016], [.029, .03], [.024, .045], [.0235, .1]], { m, n: 14 }); k.at(-.036, .028, -.018, () => { k.lathe([[0, -.034], [.018, -.032], [.021, -.024], [.021, .02], [.0235, .022], [.0235, .028], [.01, .03], [.0095, .062], [0, .062]], { m, n: 10 }); pipe(k, [[0, .055, 0], [-.003, .085, -.002], [-.026, .11, -.016], [-.03, .118, -.018]], .0075, m, 6); k.at(-.03, .134, -.018, () => k.lathe([[.007, -.014], [.013, -.01], [.0165, 0], [.013, .012], [0, .0165]], { m, n: 10, soft: true })) })
    const l = Math.hypot(...sub(C, S)); k.lathe([[.0225, .09], [.0225, .2], [.0265, .204], [.0265, .232], [.0225, .236], [.0225, l * .74], [.025, l * .745], [.025, l * .765], [.018, l * .77]], { m, n: 12 }); k.lathe([[.018, l * .765], [.018, l]], { m: steel, n: 12 })
  }, [0, 0, 1])
  // the crossbeam: a dark joint with a lever that locks it, two pressed arms that fall away to the discs, spikes and stubs
  k.at(...C, () => { k.lathe([[0, -.034], [.03, -.034], [.032, -.03], [.032, .026], [.026, .03], [0, .03]], { axis: 'z', m: steel, n: 14 }); k.at(0, .002, .032, () => { box(k, .03, .034, .02, { m: steel, b: .003 }); pipe(k, [[0, 0, .005], [.02, .006, .04], [.055, .012, .1]], .0075, m, 6); k.at(.062, .013, .112, () => k.lathe([[0, -.017], [.0125, -.011], [.0165, 0], [.0125, .011], [0, .017]], { axis: 'z', m: 'frame', n: 10, soft: true })) }) })
  for (const s of [1, -1]) {
    const a = [s * .012, C[1] - .006, C[2]], b = [s * .325, .04, C[2]], d = unit(sub(b, a)), l = Math.hypot(...sub(b, a)); put(k, a, d, () => k.loft([{ y: .012, p: rect(.036, .07, .006) }, { y: .1, p: rect(.036, .066, .006) }, { y: l, p: rect(.026, .036, .005) }], { m }), [0, 1, 0]); k.at(s * .055, C[1] - .018, C[2] + .018, () => k.lathe([[.014, -.004], [.014, .004], [.007, .005], [.007, .0], [0, 0]], { axis: 'z', m, n: 9 })); k.at(...mix(a, b, .42), () => k.at(0, .036, 0, () => box(k, .05, .012, .012, { m }), [0, 0, -s * .19]))
    k.at(s * .335, .036, C[2], () => { k.at(0, -.02, 0, () => k.lathe([[.0, -.05], [.006, -.05], [.02, .0], [.052, .002], [.054, .006], [.05, .01], [.02, .014], [0, .014]], { m, n: 16 })); k.lathe([[0, -.02], [.0155, -.018], [.0155, .02], [.0115, .022], [.0115, .085], [.009, .088], [0, .088]].map(([r, x]) => [r, x]), { axis: 'x', m, n: 9 }) }, [0, s > 0 ? 0 : PI, s > 0 ? .06 : .06])
  }
  mortarSight(k, PM41.sight, on(.765, .06, .06), { m, steel })
}
/** The sight of the Soviet mortars on its arm from the place `from`: two drums, one standing and one across, a level, the short tube to look through on top. */
export function mortarSight(k, at, from, { m = 'rubber', steel = 'metal' } = {}) {
  const h = add(at, [0, -.07, .0]); beam(k, from, add(h, [0, -.012, 0]), .022, .026, { m }); k.at(...h, () => k.lathe([[0, -.032], [.014, -.032], [.014, .02], [.01, .022]], { m, n: 9 }))
  k.at(...at, () => {
    k.at(0, -.026, 0, () => { k.lathe([[0, -.022], [.02, -.022], [.022, -.018], [.022, .006], [.017, .01], [0, .01]], { m: steel, n: 14, hi: [2] }) }); box(k, .034, .04, .036, { m, b: .004 }); k.at(.018, -.002, 0, () => k.lathe([[.0165, 0], [.0165, .016], [.011, .018], [.011, .026], [0, .026]], { axis: 'x', m: steel, n: 12 })); k.at(-.002, -.012, -.022, () => k.lathe([[0, -.022], [.007, -.022], [.007, .022], [0, .022]], { axis: 'x', m: 'trim', n: 8 }))
    k.at(0, .036, 0, () => { k.lathe([[.016, -.018], [.016, -.004], [.01, .0], [.01, .012]], { m, n: 10 }); k.at(0, .022, .004, () => { k.lathe([[.0, -.042], [.0125, -.042], [.0125, -.03], [.0105, -.028], [.0105, .034], [.014, .036], [.014, .05], [.01, .05], [0, .044]], { axis: 'z', m: steel, n: 10 }) }) })
  })
}
/** One of its two wheels, lying at 0 with its face up: pressed from sheet, a deep rim, six round holes, a hub with six bolts and the pin with a wire loop. */
export function mortarWheel(k, { r = .148, w = .048, m = 'rubber', steel = 'metal' } = {}) {
  k.lathe([[r - .004, 0], [r, .002], [r, w - .014], [r - .005, w - .004], [r - .014, w], [r * .74, w - .008], [r * .42, w - .008], [r * .3, w - .003], [r * .26, w], [0, w]], { m, n: 22, hi: [3] }); k.lathe([[r - .006, w - .01], [r - .006, 0]].reverse(), { m, n: 22 }); k.one(() => { ring(6, a => k.at(Math.sin(a) * r * .6, w - .0078, Math.cos(a) * r * .6, () => k.lathe([[r * .165, 0], [0, .0004]], { m: 'ink', n: 12 }))); ring(6, a => k.at(Math.sin(a) * r * .2, w, Math.cos(a) * r * .2, () => k.lathe([[.0055, 0], [.004, .004], [0, .004]], { m, n: 6 }))) }); k.at(0, w, 0, () => { k.lathe([[.0155, 0], [.0145, .02], [0, .022]], { m: steel, n: 9 }); pipe(k, [[-.017, .012, 0], [-.02, .008, .03], [.02, .008, .03], [.017, .012, 0]], .0025, steel, 4) })
}
/** The bomb of the 82 mm mortar: a dark drop with bands around its waist, a brass fuze, six fins. */
export const bomb82 = (k, o = {}) => { mortarBomb(k, { r: .0405, l: .325, belly: .66, fins: 6, m: 'metal', nose: 'glass', tail: 'metal', ...o }) }
/** The flat steel case that three of its bombs are carried in, its foot at 0, as long as along Z: pressed ribs on the lid, two catches and a handle in front. open: how far the lid stands open, or null. bombs: how many are in it. */
export function bombCase(k, { m = 'rubber', steel = 'metal', open = null, bombs = 3 } = {}) {
  const [w, h, l] = [.33, .12, .42], grip = () => { pipe(k, [[-.055, h * .5, l / 2], [-.05, h * .5, l / 2 + .03], [.05, h * .5, l / 2 + .03], [.055, h * .5, l / 2]], .005, m, 5); for (const s of [1, -1]) k.at(s * .11, h * .52, l / 2 + .004, () => brick(k, .022, .05, .01, { m: steel })) }
  if (open === null) { k.loft([{ y: 0, p: rect(w - .02, l - .02, .02) }, { y: .012, p: rect(w, l, .025) }, { y: h * .52, p: rect(w, l, .025) }, { y: h * .53, p: rect(w + .008, l + .008, .025) }, { y: h * .57, p: rect(w + .008, l + .008, .025) }, { y: h * .58, p: rect(w, l, .025) }, { y: h - .014, p: rect(w, l, .025) }, { y: h, p: rect(w - .024, l - .024, .02), hi: 1 }], { m }); k.one(() => { for (const x of [-.09, -.045, 0, .045, .09]) k.at(x, h - .001, -.02, () => k.plate(rect(.012, .3, .005), .004, { m, b: .001 })) }); grip() }
  else { openCase(k, w, h * .56, l, { m, inner: m, lid: open, lidH: .045, th: .008, catches: steel, inside(q, y) { for (let i = 0; i < bombs; i++) q.at((i - 1) * .098, y + .046, 0, () => bomb82(q), [i % 2 ? -PI / 2 : PI / 2, 0, 0]) } }) }
}
const PAINT = { main: '#978a5f', panel: '#6f6b48', trim: '#86142a', frame: '#6b3f26', metal: '#34342f', rubber: '#5a6137', glow: '#86142a', accent: '#d8a581', ink: '#15120f', glass: '#b9a45c', calm: true }

// The 82 mm battalion mortar of 1941 in a rifle battalion at Stalingrad in September 1942: a smooth tube on a round plate with one straight edge, and in place of two legs a single column on a low crossbeam; its two pressed wheels with six round holes lie beside it. Both men wear the tunic with the folded collar and khaki tabs. The gunner in the side cap kneels at the left with his eye at the sight and one hand on the crank, the loader in the helmet stoops at the right and lets a bomb slide into the tube.
models['su-mortar-82-pm-41'] = {
  family: 'su-mortar', real: true, paint: PAINT,
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = PM41, B = add(W.muzzle, W.way, .075), g = rig.add('main', tur, k => inRed(k, () => { mortar82(spare(k)); put(k, B, W.way, () => bomb82(k)) }))
    rig.add('turret', tur, k => inRed(k, () => posed(k, ivan({
      who: 'c', beard: .6, coat: tunic35({ tabs: 'field', liner: null }), legsOf: sharovary({ wear: 'puttees', wrap: 'panel' }), on: [[maskBag, { at: .3 }]], extra(k, S) { maskBand(k, S) },
      at: [.335, .3, -.42], turn: -.28, tip: .25, lean: .95, side: .12, look: .1, nod: .12,
      legs: [{ foot: [.62, .06], way: [.0, 1], knee: [.3, 1, .4] }, { down: [-.15, 1], shin: [.2, -1], dug: true }],
      arms: [{ at: W.wheel, bar: [.3, .9, -.3], elbow: [.5, -1, -.1], r: 2.1 }, { at: W.crank, bar: [0, .93, -.38], elbow: [.1, -1, -.4], r: 1.7 }],
    }))))
    rig.add('body', tur, k => inRed(k, () => {
      posed(k, ivan({
        who: 'a', beard: .8, hat: ssh40, coat: tunic35({ tabs: 'field', liner: null }), legsOf: sharovary({ wear: 'puttees', wrap: 'panel' }), web: 'panel', on: [[riflePouches, {}], [flask, { at: -.3 }]],
        at: [-.6, .77, -.1], turn: .85, tip: .15, lean: .55, look: .8, nod: .22,
        legs: [{ foot: [-.34, .04], way: [.5, 1], knee: [.4, .3, 1] }, { foot: [-.84, -.2], way: [-.1, 1], knee: [0, .3, 1] }],
        arms: [{ at: add(B, W.way, .05), bar: W.way, elbow: [-1, 0, 1], r: 3.6 }, { at: add(B, W.way, -.03), bar: W.way, elbow: [.4, -.2, 1], r: 3.0 }],
      }))
      k.at(-.98, 0, .2, () => bombCase(k, { open: 2.95 }), [0, 1.25, 0]); k.at(-1.24, 0, -.36, () => bombCase(k), [0, 1.8, 0]); k.at(-.68, 0, .58, () => mortarWheel(k)); k.at(-.62, .05, .64, () => mortarWheel(k), [0, .5, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}

// ================================================================ 120 mm, model 1938
const L = laid(58, [0, .045, -.46])
/** Where things are on the 120 mm mortar: the way of the tube, the muzzle, the sight, the notched wheel that turns it. */
export const PM38 = { way: L.way, on: L.on, muzzle: L.on(1.86), sight: L.on(1.3, -.01, .2), wheel: L.on(1.3, .15, .235), crank: [.135, .885, .398] }
/** The 120 mm regimental mortar of 1938 in its place, without its crew: a tube taller than a man that runs to a point below, a dish of a base plate a metre wide, two fat spring tubes, an open screw across in a frame, a bare screw that raises it, two legs on discs with the thick tube of the screw hanging between them. m: its paint, steel: bare metal. */
export function mortar120(k, { m = 'rubber', steel = 'metal' } = {}) {
  const { way, on, foot } = L
  // the plate, dug in in front: a deep dish with a rolled rim, ribs between its pressed bays, the cup, handles and clips
  k.at(...foot, () => {
    k.lathe([[0, -.07], [.4, -.07], [.49, .035], [.505, .05], [.506, .066], [.494, .076], [.476, .068], [.42, .012], [.33, -.03], [.22, -.036], [.14, -.022], [.1, -.012], [.088, .0], [0, .0]].map(([q, y]) => [q, y]), { m, n: 34 }); k.lathe([[.074, -.004], [.07, .012], [.05, .024], [.04, .024], [0, .02]], { m, n: 14 })
    k.one(() => ring(8, a => k.at(0, 0, 0, () => k.tube([[0, -.012, .1], [0, -.022, .2], [0, -.022, .32], [0, .014, .41], [0, .046, .45]], .017, { m, n: 6, step: 1 }), [0, a, 0]), .39))
    ring(4, a => k.at(0, 0, 0, () => pipe(k, [[-.055, .044, .45], [-.055, .092, .444], [.055, .092, .444], [.055, .044, .45]], .0075, m, 5), [0, a, 0]), PI / 4 * 3); for (const a of [1.57, -1.57, 2.75, -2.75]) k.at(Math.sin(a) * .4, .02, Math.cos(a) * .4, () => { box(k, .045, .06, .008, { m }); k.at(0, .03, -.012, () => brick(k, .045, .008, .03, { m })) }, [0, a, 0])
  }, [.13, 0, 0])
  // the tube: a ball, the long cone, a thick collar, a sleeve ring in the middle, a bare ring at the muzzle
  put(k, foot, way, () => mortarTube(k, [[-.01, .02], [.016, .034], [.035, .034], [.05, .044], [.165, .072], [.18, .0765], [.285, .0765], [.292, .0705], [.9, .0705], [.905, .0735], [.94, .0735], [.945, .0695], [1.07, .0695], [1.075, .0725], [1.11, .0725], [1.115, .068], [1.822, .0665], [1.828, .0705], [1.856, .0705]], .06, { m, bare: steel, n: 24 }), [0, 0, 1])
  // the clamp with its lever, two fat spring tubes, the frame in front
  put(k, on(1.0), way, () => {
    k.lathe([[.071, -.045], [.079, -.042], [.079, .042], [.071, .045]], { m, n: 22 }); k.at(0, 0, -.082, () => { box(k, .04, .06, .03, { m, b: .004 }); pipe(k, [[0, 0, 0], [0, 0, -.045]], .008, steel, 6); pipe(k, [[-.035, 0, -.046], [.045, 0, -.046]], .0075, steel, 6) })
    for (const s of [1, -1]) { k.at(s * .046, 0, .1, () => { k.lathe([[0, -.27], [.022, -.268], [.027, -.262], [.027, -.245], [.024, -.24], [.024, -.05], [.029, -.046], [.029, .046], [.024, .05], [.024, .2], [.027, .204], [.027, .226], [.016, .23], [.016, .3]], { m, n: 12 }) }); k.at(s * .05, 0, .074, () => box(k, .034, .085, .05, { m, b: .004 })) }
    k.at(0, -.44, .076, () => { box(k, .07, .03, .03, { m, b: .004 }); pipe(k, [[0, 0, .01], [0, .01, .07], [0, .05, .11]], .009, m, 6) })
  }, [0, 0, 1])
  put(k, on(1.3), way, () => { k.loft([{ y: -.03, p: [[-.072, 0], [.072, 0], [.068, .09], [.05, .115], [-.05, .115], [-.068, .09]] }, { y: .03, p: [[-.074, 0], [.074, 0], [.068, .086], [.05, .11], [-.05, .11], [-.068, .086]] }], { m }) }, [0, 0, 1])
  const S = on(1.3, .15), H = add(S, [0, -.235, .115]), up = unit(sub(S, H)), F = s => [s * .43, .028, .915]
  // the traverse: a frame like a long bracket, the bare screw in it, the nut on the elevating screw, the notched wheel at the left
  put(k, S, up, () => { k.at(0, .034, 0, () => box(k, .36, .016, .06, { m, b: .003 })); for (const s of [1, -1]) k.at(s * .172, .005, 0, () => { box(k, .02, .07, .056, { m, b: .004 }); k.at(s * -.07, .044, .0, () => k.lathe([[.014, 0], [.014, .008], [0, .009]], { m: steel, n: 7 })) }) }, [0, 0, 1]); screw(k, add(S, [-.162, 0, 0]), add(S, [.162, 0, 0]), { r: .018, core: .78, n: 15, m: steel }); k.at(...S, () => k.lathe([[.018, -.045], [.027, -.043], [.027, .043], [.018, .045]], { axis: 'x', m, n: 11 }))
  k.at(...add(S, [.185, 0, 0]), () => { pipe(k, [[-.005, 0, 0], [.045, 0, 0]], .012, m, 8); k.lathe([[0, .036], [.034, .036], [.037, .04], [.037, .056], [.033, .06], [0, .06]], { axis: 'x', m: steel, n: 14 }); k.one(() => ring(7, a => k.at(.048, Math.sin(a) * .037, Math.cos(a) * .037, () => brick(k, .02, .012, .016, { m: steel }), [-a, 0, 0]))) })
  pipe(k, [S, add(S, up, -.075)], .021, m, 9); screw(k, add(H, up, .05), add(S, up, -.07), { r: .022, core: .82, n: 9, m: steel }); put(k, H, up, () => {
    k.lathe([[0, -.05], [.036, -.048], [.044, -.038], [.044, .03], [.046, .032], [.046, .05], [.04, .056], [0, .058]], { m, n: 14, hi: [4] }); k.at(.05, .0, -.012, () => { put(k, [0, 0, 0], [1, 0, -.3], () => { k.lathe([[.019, -.02], [.019, .012], [.012, .016], [.011, .03], [0, .03]], { m, n: 9 }); }, [0, 1, 0]) }); pipe(k, [[.066, .002, -.017], [.078, .004, -.021], [.079, .03, -.026], [.08, .056, -.0315]], .0085, m, 6); put(k, [.075, .055, -.03], [1, 0, -.3], () => k.lathe([[0, .0], [.0125, .002], [.0145, .03], [.0125, .062], [0, .064]], { m: 'frame', n: 9, soft: true }))
    k.lathe([[0, -.52], [.026, -.518], [.028, -.51], [.028, -.09], [.032, -.085], [.032, -.045]], { m, n: 12 }); k.at(0, -.062, .008, () => box(k, .15, .05, .06, { m, b: .008 }))
  }, [0, 0, 1])
  // the legs: from the ears of the head to wide discs with spikes, a chain of two rods to the left one for levelling
  const hip = s => add(add(H, up, -.062), [s * .075, 0, .01]); for (const s of [1, -1]) {
    const a = hip(s), b = F(s), d = unit(sub(b, a)); put(k, a, [0, 0, 1], () => k.lathe([[0, -.036], [.027, -.036], [.027, .036], [.02, .042], [0, .042]], { m, n: 11 })); pipe(k, [a, add(b, d, -.02)], .0165, m, 9); put(k, mix(a, b, .86), d, () => k.lathe([[.0165, -.01], [.021, -.008], [.021, .008], [.0165, .01]], { m, n: 9 }))
    k.at(...b, () => { k.lathe([[0, -.075], [.006, -.07], [.022, -.02], [.066, -.016], [.07, -.011], [.066, -.006], [.024, .0], [.02, .03], [0, .034]], { m, n: 18 }) }, [.1, 0, -s * .12])
  }
  { const a = add(add(H, up, -.4), [.03, 0, 0]), b = mix(hip(1), F(1), .52), d = sub(b, a); pipe(k, [a, b], .0085, m, 7); put(k, mix(a, b, .5), d, () => k.loft([{ y: -.055, p: rect(.018, .018) }, { y: -.045, p: rect(.03, .03) }, { y: .045, p: rect(.03, .03) }, { y: .055, p: rect(.018, .018) }], { m })); put(k, b, sub(F(1), hip(1)), () => k.lathe([[.0165, -.022], [.026, -.02], [.026, .02], [.0165, .022]], { m, n: 10 })); put(k, add(H, up, -.4), up, () => k.lathe([[.028, -.016], [.034, -.014], [.034, .014], [.028, .016]], { m, n: 11 })) }
  mortarSight(k, PM38.sight, on(1.3, .06, .07), { m, steel })
}
/** The bomb of the 120 mm mortar: as long as an arm, grooves around its waist, a brass fuze, and pale silk rolls of powder tied around the tail. */
export const bomb120 = (k, { m = 'metal', powder = 'trim', ...o } = {}) => { mortarBomb(k, { r: .0595, l: .66, belly: .6, fins: 8, m, nose: 'glass', tail: m, boom: .27, ...o }); for (const y of [-.198, -.17]) k.lathe([[.022, y - .016], [.04, y - .013], [.047, y], [.04, y + .013], [.022, y + .016]], { m: powder, n: 7, soft: true }); for (const y of [.058, .072]) k.lathe([[.0592, y], [.0606, y + .002], [.0606, y + .006], [.0592, y + .008]], { m, n: 9 }) }

// The 120 mm regimental mortar of 1938 with a mortar battery of the Guards on the way to Vienna in April 1945: a tube taller than a man on a dish a metre wide, two fat spring tubes and two legs with a bare screw between them. Fur caps are still worn in spring. The gunner in the quilted jacket bends to the sight at the left, the loader in the tunic with the Guards badge and puttees lifts a bomb as long as his arm over the muzzle; more lie ready on a tent cape.
models['su-mortar-120-pm-38'] = {
  family: 'su-mortar', real: true, paint: { ...PAINT, panel: '#7d7852', frame: '#604b38', metal: '#3a3a35' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = PM38, up = d => W.on(1.86 + d), hat = k => ushanka40(k, { m: 'panel', fur: 'frame', star: 'glow', fine: .65 }), g = rig.add('main', tur, k => inRed(k, () => { mortar120(spare(k)); put(k, up(.21), W.way, () => bomb120(k)) }))
    rig.add('turret', tur, k => inRed(k, () => posed(k, ivan({
      who: 'd', beard: ['moustache', .8], hat, coat: quiltedJacket({ m: 'panel' }), legsOf: sharovary({ wear: 'boots' }), on: [[flask, { at: -.3 }]],
      at: [.5, .7, -.4], turn: -.3, tip: .25, lean: .78, look: -.05, nod: .2,
      legs: [{ foot: [.6, .06], way: [.1, 1], knee: [.2, .3, 1] }, { foot: [.62, -.52], way: [.3, 1], heel: .3, knee: [.1, .3, 1] }],
      arms: [{ at: W.wheel, bar: [0, 1, 0], elbow: [0, -1, .5], r: 2.8 }, { at: W.crank, bar: [-.95, .31, -.04], elbow: [0, -.5, -1], r: 1.6 }],
    }))))
    rig.add('body', tur, k => inRed(k, () => {
      posed(k, ivan({
        who: 'b', beard: .5, hat, coat: tunic43({ white: 'trim', stud: 'panel' }), legsOf: sharovary({ wear: 'puttees', wrap: 'panel' }), on: [[riflePouches, {}]], extra(k, S) { guardsBadge(k, S, { gold: 'glass', white: 'trim' }) },
        at: [-.55, .83, .2], turn: 1.0, tip: .0, lean: .08, look: .9, nod: -.25,
        legs: [{ foot: [-.36, .36], way: [.6, 1], knee: [.4, .3, 1] }, { foot: [-.68, -.02], way: [-.1, 1], knee: [0, .3, 1] }],
        arms: [{ at: up(.24), bar: add(W.way, [-.35, .24, -.38]), elbow: [-1, -.5, -1], r: 4.8 }, { at: up(.12), bar: add(W.way, [-.35, 0, 0]), elbow: [-1, 0, 0], r: 4.4 }],
      }))
      // the tent cape with bombs side by side
      k.at(-1.24, 0, -.36, () => { k.plate([[-.46, -.4], [-.1, -.44], [.42, -.38], [.44, .1], [.4, .42], [-.05, .44], [-.44, .38], [-.4, -.02]], .012, { m: 'main', b: .003 }); for (let i = 0; i < 4; i++) k.at(-.24 + i * .16, .072, (i % 2) * .03, () => k.at(0, 0, 0, () => bomb120(k), [PI / 2 + .03, 0, 0]), [0, (i - 1.5) * .05, 0]) }, [0, 1.75, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
