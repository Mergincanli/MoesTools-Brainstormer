// The heavier lorries of the Red Army: the three-tonner ZIS-5V with its wooden cab, the fuel truck on the ZIS-5, and the five-ton YaG-10 that carries the 76 mm gun 29-K.
// EVERYTHING HERE IS IN METRES inside real(k, ...): +X is the LEFT side, +Z the front, y = 0 the ground. All of a lorry counts from its front axle. Colours as in su-gaz.js: main = 4BO green, trim = bare wood, panel = red, metal = bright steel.
import { lerp, sub, unit } from '../../forms.js'
import { rect, star } from '../../shape.js'
import { begin, prism } from './armour.js'
import { husk } from './de-kubelwagen.js'
import { dots, lean, rounded } from './de-trucks.js'
import { M, axle, beam, bent, box, brick, dashboard, headlamp, painted, panel, pipe, put, real, roll, seam, steeringWheel, tire } from './rolling.js'
import { GREEN, holed, lights, lx, lz, ring, soviet, taut, twin } from './su-gaz.js'
import { diskWheel } from './su-guns-3.js'
import { bar, flank, round } from './uk-gun-17pdr.js'

export const models = {}
const PI = Math.PI
/** Half an arch from its foot at the side to the middle, for a bonnet. */
const arch = (w, y, top, n = 8) => Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * PI / 2; return [w * Math.cos(a) ** .8, y + (top - y) * Math.sin(a) ** .9] })
/** A sloping ring of sheet from [radius, x] a to b with oval holes in it at the angles at, h and q their half sizes along the ring and across it. */
export function windowed(k, [ra, xa], [rb, xb], at, h, q, { m = 'main', n = 28, c = .5 } = {}) {
  const A = Array.from({ length: n }, (_, i) => i / n * PI * 2), e = h / lerp(ra, rb, c), rc = lerp(ra, rb, c); for (const t of at) for (const u of [-1, -.8, -.45, 0, .45, .8, 1]) A.push(t + u * e)
  const S = A.map(a => (a + PI * 4) % (PI * 2)).sort((a, b) => a - b).filter((a, i, L) => !i || a - L[i - 1] > 1e-4), l = Math.hypot(rb - ra, xb - xa), N = a => [(rb - ra) / l, (xa - xb) / l * Math.cos(a), (xa - xb) / l * Math.sin(a)].map(v => v * Math.sign(rb - ra)), P = (r, a) => [lerp(xa, xb, (r - ra) / (rb - ra)), r * Math.cos(a), r * Math.sin(a)]
  const gap = a => { for (const t of at) { const d = Math.abs((a - t + PI * 5) % (PI * 2) - PI) / e; if (d < 1 - 1e-6) return q * Math.sqrt(1 - d * d) * Math.sign(rb - ra) } return 0 }
  k.one(() => { k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); S.forEach((a, i) => { const b = i + 1 < S.length ? S[i + 1] : S[0] + PI * 2, ga = gap(a), gb = gap(b), face = (r0, r1, s0, s1) => k.quad(P(r0, a), P(s0, b), P(s1, b), P(r1, a), [N(a), N(b), N(b), N(a)]); if (ga || gb) { face(ra, rc - ga, ra, rc - gb); face(rc + ga, rb, rc + gb, rb) } else face(ra, rb, ra, rb) }) })
}

/** The plain red star, painted: on a surface with +Z up. on: the id of the plate below. */
export const redStar = (k, r, on, m = 'panel') => painted(k, on, () => { begin(k, m); const S = star(r, r * .4).map(([x, z]) => [x, .006, z]); S.forEach((p, i) => k.tri([0, .006, 0], p, S[(i + 1) % S.length], [0, 1, 0])) })

// ================================================================ the three-tonner ZIS-5
/** Where its front axle stands, the way back to the rear axle, the size of a tyre 34 x 7. */
export const ZF = 2.38, ZB = -3.81, ZR = .465, ZW = .2
/** Its wheel: a disc with TWO oval holes that lie opposite each other, six nuts around a round cap. Behind, the outer of the twins is hollow and the hub of the axle stands in it. bare: only tyre and rim, for the inner twin. */
export const zisWheel = ({ rear = false, bare = false, tread = 'block', m = 'main' } = {}) => (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread, rim: .595, n: bare ? 16 : 24 }); lx(k, [[0, -h * .5], [q * .9, -h * .74]], { m: 'frame', n: 16 }); if (bare) return
  const X = rear ? -h * .42 : h * .42; lx(k, [[q * .9, X], [q * .92, h * .5], [q * .985, h * .58], [q * 1.0, h * .8], [q * 1.06, h * .88], [q * 1.03, h * .96], [q * .97, h * .9], [q * .95, h * .66], [q * .91, h * .56], [q * .89, X]], { hi: [5], n: 28, m })
  const nut = (x, R, n = 6, s = 1) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[.019 * s, 0], [.018 * s, .017 * s], [.01 * s, .02 * s], [.01 * s, .03 * s], [0, .03 * s]], { n: 6, m: 'metal' })), .2)); lx(k, [[0, rear ? -h * .96 : -h * .2], [q * .9, rear ? -h * .96 : -h * .2]], { m: 'ink', n: 14 })
  if (rear) {
    windowed(k, [q * .92, -h * .42], [q * .6, -h * .74], [.35, .35 + PI], .048, .036, { m, c: .46 }); lx(k, [[q * .6, -h * .74], [q * .54, -h * .78], [q * .2, -h * .78]], { n: 22, m }); nut(-h * .78, q * .46)
    lx(k, [[q * .29, -h * .8], [q * .27, -h * .3], [q * .27, h * .2], [q * .285, h * .24], [q * .285, h * .36], [q * .17, h * .38], [q * .15, h * .46], [0, h * .47]], { n: 16, hi: [3], m }); nut(h * .38, q * .225, 12, .42)
  } else {
    windowed(k, [q * .935, h * .4], [q * .62, h * .66], [.35, .35 + PI], .048, .037, { m, c: .46 }); lx(k, [[q * .62, h * .66], [q * .56, h * .72], [q * .28, h * .76]], { n: 22, m }); nut(h * .74, q * .46)
    lx(k, [[q * .305, h * .74], [q * .295, h * .83], [q * .235, h * .86], [q * .23, h * .98], [q * .18, h * 1.13], [q * .09, h * 1.2], [0, h * 1.21]], { n: 18, hi: [1], m })
  }
})
/** The leaves of a spring that hangs by its ends along the frame: z and y of its two ends and of its middle. */
const leaves = (k, x, [z0, y0], [z1, y1], [zm, ym], n = 7, w = .062) => { for (let i = 0; i < n; i++) { const q = 1 - i * .11, P = Array.from({ length: 7 }, (_, j) => { const t = (j / 3 - 1) * q, e = t < 0 ? [z0, y0] : [z1, y1], u = Math.abs(t); return [lerp(zm, e[0], u), lerp(ym, e[1], u ** 1.8) - i * .0115] }); bent(k, P, x - w / 2, x + w / 2, .0105, { m: 'frame' }) } }
/** All the three-tonner stands on: wheels, frame, axles, springs, engine and shaft, the silencer on the right. end: where the frame ends. */
export function zisChassis(rig, { end = -5.3, tread = 'block', wheel = 'main' } = {}) {
  roll(rig, [[.7625, ZF, ZR, ZW]], zisWheel({ tread, m: wheel })); roll(rig, [[.95, ZF + ZB, ZR, ZW]], zisWheel({ rear: true, tread, m: wheel }), { steer: 99 }); roll(rig, [[.72, ZF + ZB, ZR, ZW]], zisWheel({ bare: true, tread }), { steer: 99 })
  rig.add('drive', null, k => real(k, () => k.at(0, 0, ZF, () => lean(k, () => {
    k.mirror(() => {
      k.at(.34, 0, 0, () => prism(k, [[.4, .775], [.4, .66], [-.3, .625], [-1.0, .61], [end, .63], [end, .785], [-1.0, .785], [-.3, .775]], { w: .055, b: 0, m: 'frame' }))
      leaves(k, .335, [-.66, .61], [.68, .6], [0, .475], 8); k.at(.335, .6, -.68, () => box(k, .09, .09, .12, { m: 'frame', b: .01 })); k.at(.335, .445, 0, () => box(k, .085, .1, .16, { m: 'frame', b: .01 }))
      leaves(k, .46, [ZB - .72, .6], [ZB + .72, .6], [ZB, .55], 9, .07); for (const z of [-.72, .72]) k.at(.44, .63, ZB + z, () => box(k, .16, .1, .09, { m: 'frame', b: .01 })); k.at(.46, .5, ZB, () => box(k, .1, .16, .16, { m: 'frame', b: .012 }))
      for (const z of [-1.0, -2.6]) beam(k, [.34, .66, z], [.56, .7, z], .05, .05, { m: 'frame', b: 0 })
    }); for (const z of [-.2, -1.3, -2.2, -3.1, -4.4, end + .05]) k.at(0, .7, z, () => box(k, .66, .11, .07, { m: 'frame', b: 0 }))
    // in front a beam of I-section that lies low between the springs and rises to the hubs
    const A = [[0, .375], [.42, .375], [.5, .395], [.57, .44], [.62, .465]]; k.mirror(() => A.slice(0, -1).forEach((a, i) => { const b = A[i + 1]; beam(k, [a[0], a[1], 0], [b[0], b[1], 0], .075, .02, { m: 'frame', b: 0 }); beam(k, [a[0], a[1] - .035, 0], [b[0], b[1] - .035, 0], .03, .07, { m: 'frame', b: 0 }); beam(k, [a[0], a[1] - .07, 0], [b[0], b[1] - .07, 0], .075, .02, { m: 'frame', b: 0 }) })); k.mirror(() => k.at(.64, ZR, 0, () => k.lathe([[0, -.13], [.04, -.12], [.04, .1], [0, .12]], { n: 10, m: 'frame' }))); pipe(k, [[-.6, .4, -.16], [.6, .4, -.16]], .018, 'frame', 7); pipe(k, [[.5, .5, -.1], [.46, .6, -.5], [.44, .68, -.85]], .018, 'frame', 7)
    // behind: the banjo of the axle, its shaft
    k.at(0, ZR, ZB, () => axle(k, .78, { r: .062 })); pipe(k, [[0, .58, -1.7], [0, .53, -2.5], [0, ZR, ZB + .24]], .042, 'frame', 8)
    k.at(0, .64, -.42, () => box(k, .44, .4, .8, { m: 'frame', b: .05 })); k.at(0, .6, -1.25, () => box(k, .34, .34, .55, { m: 'frame', b: .05 }))
    pipe(k, [[-.24, .74, -.3], [-.3, .5, -.8], [-.48, .41, -1.25]], .028, 'frame', 7); k.at(-.5, .41, -1.6, () => lz(k, [[0, -.37], [.07, -.35], [.07, .35], [0, .37]], { m: 'frame', n: 16 })); pipe(k, [[-.5, .41, -1.95], [-.48, .44, -2.4], [-.58, .42, -2.75]], .024, 'frame', 7)
  }))))
}
/** The line of its bonnet: z, half width, height of the middle; the joint at its side lies at 1.289 all the way. */
const HOOD = [0, .25, .5, .75, 1].map(t => [lerp(.142, -.772, t), lerp(.297, .551, t), lerp(1.478, 1.5, t)]), hoodX = z => lerp(.297, .551, (.142 - z) / .914), JOINT = 1.289
/** One flat sheet and its lip: P = corners, L = the corners that the lip follows, d = how far and which way it goes down. */
const lipped = (k, P, out, L, d, o = {}) => { panel(k, P, { out, th: .012, inner: 'frame', ...o }); for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], e = (p, q) => p.map((v, j) => v + (Array.isArray(d[0]) ? d[q] : d)[j]); panel(k, [a, b, e(b, i + 1), e(a, i)], { out: [Math.sign(a[0]), .01, .6], th: .01, inner: 'frame' }) } }
/** The flat fenders of the war: four straight sheets to a side, with the step behind them. */
function flatWings(k, step) {
  k.mirror(() => {
    const OR = [.94, 1.112, -.2], OF = [.946, 1.118, .35], IF = [.575, 1.122, .345], IR = [.54, 1.116, -.18], FO = [.935, .487, -.79], FI = [.57, .487, -.79], HR = [.375, .76, -.3], HF = [.345, .79, .41]
    lipped(k, [OR, OF, IF, IR], [0, 1, 0], [OR, OF, IF], [0, -.042, 0]); dots(k, [.72, 1.12, -.02], [.72, 1.121, .1], 2, [0, 1, 0], .012)
    lipped(k, [OR, IR, FI, FO], [0, .7, -.7], [OR, FO], [[0, -.042, .0], [0, .02, .07]]); panel(k, [FO, FI, [.57, .487, -.72], [.935, .487, -.72]], { out: [0, -1, 0], th: .01, m: 'frame' })
    // inside a sheet down to the frame, in front of it a broad strip down to the horn
    panel(k, [IF, IR, HR, HF], { out: [-.6, -.4, 0], th: .01, m: 'frame', inner: 'main' }); panel(k, [IR, FI, [.4, .55, -.79], HR], { out: [-1, -.2, 0], th: .01, m: 'frame' }); panel(k, [[.625, 1.082, .352], [.53, 1.082, .352], [.33, .78, .42], [.425, .78, .42]], { out: [0, .2, 1], th: .012, inner: 'frame' }); dots(k, [.5, .98, .382], [.44, .88, .405], 2, [0, .2, 1], .012)
    // the step, a shallow tray on two arms, and the sheet behind it
    bent(k, [[-.785, .527], [step, .527], [step - .004, .487]], .755, 1.02, .018, { inner: 'frame' }); beam(k, [1.016, .508, -.785], [1.016, .508, step], .012, .042, { b: 0 }); for (const z of [-1.1, step + .2]) { beam(k, [.34, .64, z], [.76, .49, z], .05, .03, { m: 'frame', b: 0 }); beam(k, [.74, .494, z], [1.0, .5, z], .05, .02, { m: 'frame', b: 0 }) }
    panel(k, [[.63, .79, -.8], [.64, .79, -1.42], [.76, .53, -1.42], [.76, .53, -.8]], { out: [1, .4, 0], th: .01, inner: 'frame' })
  })
}
/** The curved fenders of the peace, one pressed sheet to a side: it rises from the frame beside the bonnet to its crown, rolls over the wheel, ends in front in a round tip and runs out behind into the step. Rows: z, height of the outer edge, of the crown, x and y of the inner edge. */
const WING = [[.574, .762, .768, .6, .768], [.568, .775, .81, .58, .772], [.545, .81, .875, .54, .776], [.5, .855, .94, .47, .78], [.42, .92, 1.022, .36, .785], [.32, .985, 1.09, .315, .79], [.18, 1.05, 1.152, .34, .79], [.04, 1.082, 1.178, .37, .79], [-.1, 1.078, 1.176, .4, .79], [-.22, 1.038, 1.148, .43, .79], [-.34, .955, 1.085, .46, .785], [-.46, .835, .982, .48, .775], [-.57, .71, .85, .5, .75], [-.67, .61, .71, .52, .68], [-.77, .548, .6, .54, .6], [-.88, .526, .542, .56, .545], [-1.0, .518, .526, .58, .527]]
function roundWings(k, step) {
  k.mirror(() => {
    husk(k, WING.map(([z, e, c, x, y], i) => [[x, y], [lerp(x, .62, .4), lerp(y, c, .3)], [lerp(x, .62, .75), lerp(y, c, .78)], [.64, c - .012], [.73, c], [.82, lerp(c, e, .14)], [.9, lerp(c, e, .42)], [.95, lerp(c, e, .78)], [.968, e], [.966, e - .02]].map(([u, v]) => [u - Math.max(0, u - .84) * ([.95, .7, .35, .1][i] ?? 0), v, z - (i < 4 ? Math.max(0, Math.abs(u - .76) - .1) ** 2 * 1.2 : 0)])), { mid: [.6, .45, -.1], th: .01, inner: 'frame', crease: .9 })
    // the step, ribbed, on two arms; between it and the cab a sheet with two beads
    bent(k, [[-.99, .526], [step, .526], [step - .004, .487]], .58, 1.02, .018, { inner: 'frame' }); beam(k, [1.016, .508, -.99], [1.016, .508, step], .012, .042, { b: 0 }); beam(k, [.968, .508, -.86], [1.016, .508, -1.0], .012, .042, { b: 0 }); for (const z of [-1.1, step + .2]) { beam(k, [.34, .64, z], [.76, .49, z], .05, .03, { m: 'frame', b: 0 }); beam(k, [.74, .494, z], [1.0, .5, z], .05, .02, { m: 'frame', b: 0 }) }
    k.one(() => { for (let i = 0; i < 6; i++) k.at(.82 + i * .034, .529, (step - 1.1) / 2, () => brick(k, .016, .006, -1.14 - step, { m: 'frame', low: false })) })
    const S = (t, u, d = 0) => [lerp(lerp(.61, .72, u), .78, t) + d, lerp(.79, .53, t), lerp(lerp(-.74, -.96, t), step, u)]; husk(k, [0, .2, .4, .6, .8, 1].map(u => [0, .25, .5, .75, 1].map(t => S(t, u))), { mid: [0, .6], th: .01, inner: 'frame', crease: 1 }); for (const t of [.25, .62]) pipe(k, [0, .2, .4, .6, .8, 1].map(u => S(t, u, .002)), .008, 'main', 4)
  })
}
/** Everything in front of the cab of a ZIS-5: shell, radiator, chin with the hole for the crank, bonnet with sixteen louvres to a side, cowl, horns of the frame with the bar between them, lamps. lamps: on which sides (1 left, -1 right). wings: the fenders, with their steps. step: where the steps end. */
export function zisNose(k, { lamps = [1], wings = flatWings, step = -2.0, rim = 'main' } = {}) {
  const half = (s, dy, z) => [[0, .563], [.12, .568], [.2, .586], [.247, .62], [.274, .675], [.284, .76], [.285, .9], [.285, 1.28], [.281, 1.345], [.262, 1.395], [.215, 1.437], [.12, 1.468], [0, 1.478]].map(([x, y]) => [x * s, y + dy * (y > 1 ? 1 : -1), z]), hole = (d, z) => [[0, .79 - d], [.12, .79 - d], [.2, .79 - d], [.236 + d, .792 - d], [.25 + d, .806 - d], [.251 + d, .83], [.251 + d, .9], [.251 + d, 1.28], [.249 + d, 1.318 + d * .7], [.236 + d, 1.333 + d], [.2, 1.335 + d], [.12, 1.335 + d], [0, 1.335 + d]].map(([x, y]) => [x, y, z]), loop = h => [...twin(h), h[0]]
  husk(k, [loop(hole(0, .232)), loop(hole(0, .266)), loop(hole(.012, .272)), loop(half(.975, -.008, .268)), loop(half(1, 0, .25)), loop(half(1.03, .002, .2)), loop(half(1.045, .004, .145))], { mid: [0, 1, .1], crease: .7 })
  panel(k, hole(0, .24).concat(hole(0, .24).slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])), { out: [0, 0, 1], th: .01, m: 'ink', inner: null }); k.one(() => { for (let i = 1; i < 22; i++) k.at(lerp(-.25, .25, i / 22), 1.06, .244, () => brick(k, .006, .53, .006, { m: 'frame', low: false })); for (let i = 1; i < 12; i++) k.at(0, lerp(.795, 1.33, i / 12), .2465, () => brick(k, .495, .005, .006, { m: 'frame', low: false })) })
  // the sign on it: a flat rhomb; the hole for the crank
  pipe(k, taut([[-.1, 1.405, .27], [0, 1.43, .268], [.1, 1.405, .27], [0, 1.38, .272], [-.1, 1.405, .27]], .01), .0045, 'main', 4); k.at(0, .68, .2685, () => { lz(k, [[.034, 0], [.034, .012], [.022, .012], [.022, .001]], { n: 14 }); lz(k, [[.022, .002], [0, .002]], { n: 12, m: 'ink' }) }); k.at(0, 1.482, .2, () => k.lathe([[.036, 0], [.036, .014], [.046, .018], [.046, .032], [.03, .042], [0, .043]], { n: 12, hi: [3] }))
  // the bonnet: a lid that laps over the sides
  husk(k, HOOD.map(([z, w, t]) => twin([[w, .76], [w, 1.0], [w, JOINT], [w, JOINT + .03], ...arch(w - .002, 1.335, t)]).map(([x, y]) => [x, y, z])), { mid: [0, .9], crease: .6 }); beam(k, [0, 1.481, .13], [0, 1.503, -.765], .016, .01, { b: 0 })
  k.mirror(() => {
    const at = (z, y, d = 0) => [hoodX(z) + d, y, z], n = [1, 0, .278]; seam(k, at(.143, .78, .003), at(.143, 1.33, .003), n, .012); seam(k, at(-.774, .8, .003), at(-.774, 1.33, .003), n, .01)
    beam(k, at(.13, JOINT + .008, .004), at(-.765, JOINT + .008, .004), .014, .018, { b: 0 }); beam(k, at(.13, JOINT + .055, .002), at(-.765, JOINT + .055, .002), .012, .01, { b: 0 }); seam(k, at(.13, JOINT - .006, .003), at(-.765, JOINT - .006, .003), n, .01)
    k.one(() => { for (let i = 0; i < 16; i++) { const z = lerp(-.05, -.675, i / 15); beam(k, at(z, 1.088, .004), at(z, 1.24, .004), .02, .016, { up: n, b: 0 }); k.at(...at(z + .016, 1.162, .0025), () => brick(k, .003, .15, .01, { m: 'ink' })) } }); for (const z of [.02, -.72]) put(k, at(z, 1.0, .003), n, () => box(k, .024, .02, .06, { m: 'metal', b: .003 }))
  })
  // the cowl swells from the bonnet to the cab
  husk(k, [[-.776, .5515, 1.5], [-.85, .568, 1.503], [-.93, .588, 1.507], [-1.0, .603, 1.512], [-1.045, .611, 1.515]].map(([z, w, t]) => twin([[w, .79], [w, 1.0], [w, JOINT], [w, JOINT + .03], ...arch(w - .002, 1.335, t)]).map(([x, y]) => [x, y, z])), { mid: [0, .9], crease: .7 })
  // the horns: castings bolted to the ends of the frame that hold spring, bar and hook
  k.mirror(() => {
    k.at(.335, 0, 0, () => prism(k, [[.34, .785], [.6, .782], [.69, .752], [.735, .7], [.74, .63], [.71, .572], [.645, .562], [.618, .6], [.63, .655], [.6, .685], [.34, .66]], { w: .075, b: .008 })); k.at(.335, .605, .682, () => lx(k, [[0, -.062], [.03, -.06], [.03, .06], [0, .062]], { n: 10 })); k.one(() => { for (const [y, z] of [[.72, .4], [.72, .52], [.71, .62], [.64, .69]]) k.at(.373, y, z, () => lx(k, [[.015, 0], [.013, .012], [0, .013]], { n: 6 })) })
    k.at(.27, .668, .668, () => lx(k, [[0, -.02], [.034, -.018], [.034, .035], [0, .036]], { n: 12 })); pipe(k, [[.37, .63, .6], [.395, .63, .67], [.405, .65, .735], [.405, .7, .745], [.405, .722, .705]], .013, 'main', 6)
  }); k.at(0, .668, .668, () => k.at(-.27, 0, 0, () => k.rod(.022, .54, { axis: 'x', n: 10 }))); k.at(0, .6, .3, () => box(k, .62, .1, .05, { m: 'frame', b: 0 }))
  // lamps on goosenecks that grow from the fenders, a rod between them
  for (const s of [1, -1]) k.mirror(t => { if (t !== s) return; pipe(k, [[.455, .9, .39], [.468, .95, .415], [.462, .995, .425], [.42, 1.01, .4]], .019, 'main', 7); k.at(.42, 1.012, .4, () => k.lathe([[0, -.03], [.024, -.022], [.03, 0], [.024, .022], [0, .03]], { n: 10, soft: true })); if (lamps.includes(s)) k.at(.42, 1.143, .345, () => { headlamp(k, .1, { rim, m: rim }); k.at(0, -.112, .03, () => box(k, .03, .05, .04, { b: .006 })) }) })
  k.at(0, 1.005, .4, () => k.at(-.41, 0, 0, () => k.rod(.0105, .82, { axis: 'x', n: 7 }))); wings?.(k, step)
}
/** How far out the side of the cab stands at a height y and a place z, and the places of its front and back. */
const CF = -1.045, CB = -2.085, cabX = (y, z) => { const t = (y - .8) / 1.3; return lerp(lerp(.613, .6, t), lerp(.735, .717, t), (CF - z) / (CF - CB)) }
/** What you see inside the cab: floor, board, bench, the wheel on the left, two levers. */
function zisSeats(k) {
  k.at(0, .815, -1.56, () => box(k, 1.16, .03, 1.0, { m: 'frame', b: 0 })); k.at(0, 1.43, -1.1, () => dashboard(k, 1.14, .13, { dials: 3, at: 0, m: 'frame' })); k.at(.3, 1.46, -1.36, () => steeringWheel(k, .22, { tilt: .7, column: .62, spokes: 4 })); k.at(0, 1.1, -1.78, () => box(k, 1.28, .15, .46, { m: 'ink', b: .04 })); k.at(0, .93, -1.78, () => box(k, 1.26, .2, .44, { m: 'frame', b: 0 })); k.at(0, 1.38, -2.0, () => box(k, 1.3, .44, .09, { m: 'ink', b: .03 }), [-.1, 0, 0])
  pipe(k, [[0, .83, -1.3], [.01, 1.2, -1.42]], .01, 'metal', 5); k.at(.01, 1.21, -1.422, () => k.lathe([[0, -.022], [.022, 0], [0, .022]], { n: 8, m: 'ink' })); pipe(k, [[-.07, .83, -1.28], [-.07, 1.12, -1.34]], .009, 'metal', 5)
}
/** The screen: a small fixed pane on the right, before the driver a large one whose upper part swings out. */
function zisScreen(k) {
  const z = y => CF - .002 - (y - 1.4) * .012, Q = (x0, x1, y0, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => [x, y, z(y)])
  for (const [a, b, c, d] of [[-.604, -.218, -.53, -.25], [-.218, .604, -.187, .53]]) { const H = Q(c, d, 1.557, 1.997); panel(k, holed(Q(a, b, 1.4, 2.09), H), { out: [0, 0, 1], th: .035, inner: 'frame' }); lights(k, H, [0, 0, 1], { m: 'main' }) }
  beam(k, [-.218, 1.535, z(1.5) + .006], [-.218, 2.02, z(2) + .006], .05, .014, { up: [0, 0, 1], b: .003 }); beam(k, [-.185, 1.735, z(1.7)], [.528, 1.735, z(1.7)], .016, .018, { b: 0 }); for (const y of [1.535, 2.02]) beam(k, [-.575, y, z(y) + .004], [.575, y, z(y) + .004], .012, .03, { b: 0 }); pipe(k, [[.2, 2.0, z(2) + .012], [.2, 1.97, z(2) + .028], [.08, 1.8, z(1.8) + .02]], .005, 'ink', 4); beam(k, [.15, 1.9, z(1.9) + .014], [.0, 1.68, z(1.7) + .014], .006, .014, { m: 'ink', b: 0 })
}
/** The wall behind the seat with its low window and two bars before the glass. boards: of upright boards, else plain. */
function backWall(k, { boards = false } = {}) {
  const V = [[.235, 1.765], [.235, 1.965], [-.235, 1.965], [-.235, 1.765]].map(([x, y]) => [x, y, CB]); panel(k, holed([[.735, .79, CB], [.717, 2.092, CB], [-.717, 2.092, CB], [-.735, .79, CB]], V), { out: [0, 0, -1], th: .03, inner: 'frame' }); lights(k, V, [0, 0, -1]); k.one(() => { for (const y of [1.83, 1.9]) k.at(-.235, y, CB - .006, () => k.rod(.005, .47, { axis: 'x', n: 5, m: 'frame' })); if (boards) for (let i = 1; i < 26; i++) { const x = lerp(-.73, .73, i / 26); for (const [a, b] of Math.abs(x) < .25 ? [[.8, 1.75], [1.98, 2.07]] : [[.8, 2.07]]) seam(k, [x, a, CB - .001], [x, b, CB - .001], [0, 0, -1], .006, 'frame') } })
}
/** The roof of the cab: a rim of boards, over it cloth on a slight camber. m: its colour slot. */
function cabRoof(k, m = 'main') {
  const R = [[-1.0, .608, 2.062, 2.112], [-1.008, .62, 2.064, 2.124], [-1.25, .643, 2.078, 2.146], [-1.6, .685, 2.086, 2.158], [-1.9, .722, 2.078, 2.15], [-2.105, .745, 2.064, 2.128], [-2.113, .735, 2.062, 2.116]]; husk(k, R.map(([z, w, e, t]) => twin([[w - .035, e], [w, e], [w, e + .038], [w - .022, e + .05], [w * .55, lerp(e + .05, t, .8)], [0, t]]).map(([x, y]) => [x, y, z])), { mid: [0, 2], m, crease: .6, caps: [true, true] }); k.at(0, 2.07, -1.56, () => box(k, 1.3, .012, 1.04, { m: 'frame', b: 0 }))
}
/** The wooden cab of the war: a frame filled with narrow upright boards, doors with a pane above and sixteen boards below, a flat roof of boards under cloth. sign(k, side, id, at): paint on a door, at(z, y, d) gives a place on it. roof: its colour slot. */
export function plankCab(k, { sign, roof = 'main' } = {}) {
  const at = (z, y, d = 0) => [cabX(y, z) + d, y, z], DF = -1.085, DR = -1.9, top = 2.092, W = [[-1.168, 1.537], [-1.168, 2.0], [-1.85, 2.0], [-1.85, 1.537]], O = [[CF, .8], [CF, 1.4], [CF, top], [CB, top], [CB, 1.4], [CB, .79]]
  k.mirror(s => {
    const id = panel(k, holed(O.map(p => at(...p)), W.map(p => at(...p))), { out: [1, 0, 0], th: .035, inner: 'frame' }).id; lights(k, W.map(p => at(...p)), [1, 0, 0]); const n = [1, 0, .115]
    k.one(() => { for (let i = 0; i <= 16; i++) { const z = lerp(DF, DR, i / 16); for (const [a, b] of sign ? [[.852, 1.2], [1.345, 1.458]] : [[.852, 1.458]]) seam(k, at(z, a, .001), at(z, b, .001), n, .006, 'frame') } for (let i = 1; i < 5; i++) { const z = lerp(DR, CB, i / 5); seam(k, at(z, .795, .001), at(z, 2.07, .001), n, .006, 'frame') } }); sign?.(k, s, id, at)
    // the frame of the door around its pane, the rail below it, the sill, the corner post; four hinges; the handle
    const bar = (a, b, w, d = .018) => beam(k, at(...a, d / 2 - .002), at(...b, d / 2 - .002), ...(a[0] === b[0] ? [w, d, { up: n, b: .004 }] : [d, w, { b: .004 }])); bar([-1.126, 1.462], [-1.126, 2.046], .078); bar([-1.876, 1.462], [-1.876, 2.046], .046); bar([DF, 2.022], [DR, 2.022], .046, .016); bar([DF, 1.498], [DR, 1.498], .075, .022); bar([DF - .005, .822], [DR, .822], .045, .014); bar([CF - .016, .8], [CF - .016, top - .01], .034, .02)
    seam(k, at(DR, .8, .002), at(DR, 2.05, .002), n, .011); seam(k, at(DF + .004, .8, .002), at(DF + .004, 2.05, .002), n, .011); seam(k, at(DF, .848, .002), at(DR, .848, .002), n, .01); k.one(() => { for (const y of [.91, 1.2, 1.57, 1.96]) k.at(...at(DF + .005, y, .014), () => k.lathe([[0, -.04], [.013, -.038], [.013, .038], [0, .04]], { n: 8 })) })
    k.at(...at(-1.825, 1.36, .012), () => lx(k, [[.022, 0], [.02, .01], [.01, .012], [.01, .03], [0, .03]], { n: 10, m: 'metal' })); beam(k, at(-1.82, 1.36, .042), at(-1.94, 1.352, .04), .014, .02, { m: 'metal', b: .004 })
  })
  backWall(k, { boards: true })
  zisScreen(k); k.at(0, .775, (CF + CB) / 2 - .02, () => box(k, 1.24, .05, .98, { m: 'frame', b: 0 }))
  cabRoof(k, roof)
  zisSeats(k)
}
/** The smooth cab of the years before the war: sheets over a wooden frame, two beads along the belt, a visor over the screen, a dark roof of cloth. sign as in plankCab. */
export function steelCab(k, { sign, roof = 'frame', visor = true } = {}) {
  const at = (z, y, d = 0) => [cabX(y, z) + d, y, z], DF = -1.07, DR = -1.83, top = 2.092, W = rounded([[-1.15, 1.546], [-1.15, 2.008], [-1.765, 2.008], [-1.765, 1.546]], .03, 3), O = [[CF, .8], [CF, 1.4], [CF, top], [CB, top], [CB, 1.4], [CB, .79]], n = [1, 0, .115]
  k.mirror(s => {
    const id = panel(k, holed(O.map(p => at(...p)), W.map(p => at(...p))), { out: [1, 0, 0], th: .035, inner: 'frame' }).id; lights(k, W.map(p => at(...p)), [1, 0, 0]); const S = rounded([[-1.128, 1.512], [-1.128, 2.034], [-1.79, 2.034], [-1.79, 1.512]], .045, 3); pipe(k, taut([...S, S[0]].map(p => at(...p, .001))), .008, 'main', 4); sign?.(k, s, id, at)
    for (const [a, b] of [[[DF, .835], [DF, top - .03]], [[DF, top - .03], [DR, top - .03]], [[DR, top - .03], [DR, .835]], [[DR, .835], [DF, .835]]]) seam(k, at(...a, .001), at(...b, .001), n, .01); for (const y of [1.35, 1.474]) beam(k, at(DF - .006, y, .003), at(DR + .006, y, .003), .011, .015, { b: 0 })
    for (const y of [.92, 1.3, 1.6, 1.94]) k.at(...at(DF + .004, y, .013), () => k.lathe([[0, -.045], [.014, -.042], [.014, .042], [0, .045]], { n: 8 })); k.at(...at(-1.775, 1.412, .01), () => lx(k, [[.024, 0], [.022, .01], [.011, .012], [.011, .034], [0, .034]], { n: 10, m: 'metal' })); beam(k, at(-1.768, 1.412, .042), at(-1.885, 1.404, .04), .014, .02, { m: 'metal', b: .004 })
    beam(k, at(CF - .004, .8, .002), at(CF - .004, top - .01, .002), .03, .014, { up: n, b: .003 }); beam(k, at(-1.09, .81, .002), at(CB, .805, .002), .012, .03, { b: 0 })
    if (visor) panel(k, [[.612, 2.07, -1.03], [.612, 2.066, -.975], [.612, 2.0, -.86], [.606, 2.03, -1.03]], { out: [1, 0, 0], th: .008 })
  })
  backWall(k); zisScreen(k); k.at(0, .775, (CF + CB) / 2 - .02, () => box(k, 1.24, .05, .98, { m: 'frame', b: 0 })); cabRoof(k, roof); zisSeats(k); if (visor) bent(k, [[-.852, 1.994], [-.86, 2.002], [-.975, 2.068], [-1.03, 2.072]], -.615, .615, .01, { inner: 'frame' })
}
/** Boards on edge, one above the other, len long along z: y = their joints from below. */
const wall = (k, len, Y, th = .035) => { for (let i = 0; i + 1 < Y.length; i++) k.at(0, (Y[i] + Y[i + 1]) / 2, 0, () => box(k, th, Y[i + 1] - Y[i] - .007, len, { b: .005 })) }
/** The wooden bed of the war, whose sides stand fast: four boards high, its front wall and a board below the tail reach deeper. Only the tail board folds, on three long hinges. z0, z1: front and back. */
export function zisBed(k, z0 = -2.3, z1 = -5.43, { w = 1.077 } = {}) {
  const c = (z0 + z1) / 2, l = z0 - z1, Y = [1.14, 1.292, 1.438, 1.586, 1.735], floor = 1.11; k.at(0, floor + .012, c, () => box(k, w * 2 - .08, .03, l - .06, { b: 0 })); k.one(() => { for (let i = 0; i < 12; i++) k.at((i - 5.5) * (w * 2 - .1) / 12, floor + .032, c, () => brick(k, (w * 2 - .1) / 12 - .01, .012, l - .08, { m: 'trim', low: false })) })
  const strap = (y0, y1, nails = 5) => { k.at(.007, (y0 + y1) / 2, 0, () => brick(k, .014, y1 - y0, .046)); dots(k, [.014, y0 + .05, 0], [.014, y1 - .05, 0], nails, [1, 0, 0], .011) }
  k.mirror(() => { k.at(w - .0175, 0, c, () => wall(k, l, Y)); for (const z of [z0 - .2, z0 - 1.62, z1 + .05]) k.at(w, 0, z, () => strap(1.0, 1.737, 6)); k.at(w - .045, 1.43, z0 - .07, () => box(k, .05, .59, .07, { b: .004 })) })
  k.at(0, 0, z0 + .0175, () => k.at(0, 0, 0, () => wall(k, w * 2, [.923, 1.163, 1.31, 1.456, 1.603, 1.735]), [0, PI / 2, 0])); for (const x of [-.72, -.25, .25, .72]) k.at(x, 1.33, z0 + .047, () => box(k, .075, .8, .024, { b: .004 })); k.mirror(() => dots(k, [w - .04, 1.0, z0 + .036], [w - .04, 1.68, z0 + .036], 6, [0, 0, 1], .012))
  // behind: the board under the floor, the tail board with its hinges, a latch at each corner
  k.at(0, .99, z1 + .03, () => box(k, w * 2 - .02, .24, .035, { b: .005 })); k.at(0, 0, z1 - .0175, () => k.at(0, 0, 0, () => wall(k, w * 2 - .01, Y), [0, PI / 2, 0])); for (const x of [-.78, 0, .78]) k.at(x, 0, z1 - .035, () => k.at(0, 0, 0, () => { strap(1.06, 1.737, 6); k.at(.01, 1.1, 0, () => lz(k, [[0, -.05], [.02, -.046], [.02, .046], [0, .05]], { n: 8 })) }, [0, PI / 2, 0]))
  k.mirror(() => { const y = 1.665; k.at(w + .012, y, z1 + .08, () => box(k, .024, .05, .1, { m: 'frame', b: .004 })); pipe(k, [[w + .022, y, z1 + .12], [w + .022, y, z1 - .05]], .0125, 'frame', 6); pipe(k, [[w + .022, y, z1 - .05], [w + .02, y - .03, z1 - .07], [w + .014, y - .14, z1 - .062], [w + .02, y - .18, z1 - .07]], .009, 'frame', 5); k.at(w - .04, y, z1 - .045, () => box(k, .12, .05, .02, { m: 'frame', b: .003 })) })
  // what it lies on: beams across, two along the frame
  for (const z of [-2.5, -2.98, -3.46, -3.94, -4.42, -4.9, -5.34]) k.at(0, 1.045, z, () => box(k, w * 2 - .1, .11, .08, { m: 'frame', b: 0 })); k.mirror(() => k.at(.345, .885, c + .05, () => box(k, .08, .2, l - .2, { m: 'frame', b: 0 })))
}
/** The lamp at the back, on the left, with the plain plate that hangs under it, and the hook in the middle of the last cross-member. */
const zisTail = (k, z, x = .5, y = .8) => { k.at(x, y, z, () => { box(k, .05, .16, .02, { m: 'frame', b: 0 }); k.at(0, .03, -.02, () => { lz(k, [[0, .02], [.04, .018], [.04, -.03], [0, -.032]], { m: 'frame', n: 12 }); lz(k, [[.03, -.0325], [0, -.034]], { m: 'panel', n: 12 }) }) }); k.at(0, .7, z + .1, () => { box(k, .12, .12, .05, { m: 'frame', b: .01 }); pipe(k, [[0, 0, -.02], [0, -.01, -.09], [0, .03, -.13], [0, .08, -.11]], .02, 'frame', 7) }) }
// ZIS-5V of 1942 to 1944 with the number Е-23-71-А of the one at Gomel: the three-tonner as it was made in the war to save steel, with a cab of upright boards, fenders of flat bent sheets, one lamp on the left and a bed of which only the tail board folds (so the works' own portrait).
models['su-zis-5-truck'] = {
  family: 'su-zis-5', real: true, paint: GREEN,
  build(rig) {
    zisChassis(rig)
    const g = rig.add('body', null, k => lean(k, () => real(k, () => k.at(0, 0, ZF, () => {
      zisNose(k); plankCab(k, { sign: (k, s, id, at) => { put(k, at(-1.5, 1.27, .006), [1, 0, .115], () => soviet(k, 'Е-23-71-А', .105, { on: id })); put(k, at(s > 0 ? -1.7 : -1.28, 1.4, .006), [1, 0, .115], () => redStar(k, .055, id)) } }); zisBed(k); zisTail(k, -5.36)
    }))))
    rig.main = { ...g, mouth: [[0, 1.6 * M, 2.9 * M]] }
    return {}
  },
}

/** Half the cut of the tank of a BZ-39 from its widest place to the top, and that of the boxes before and behind it, whose sides go straight down to y0. */
const OVAL = [0, .18, .38, .6, .82, 1.05, 1.3, PI / 2].map(a => [.82 * Math.cos(a), 1.56 + .55 * Math.sin(a)]), onTank = (y, d = 0) => { const q = (y - 1.56) / .55, c = Math.sqrt(1 - q * q), n = [c / .82, q / .55], l = Math.hypot(...n); return { at: [.82 * c + n[0] / l * d, y + n[1] / l * d], n: [n[0] / l, n[1] / l, 0] } }
const caseCut = y0 => twin([[.82, y0], [.82, 1.2], ...OVAL.map(([x, y]) => [x < 1e-6 ? 0 : x, y])])
/** What stands on the frame of a BZ-39: the oval tank, in front of it a box for the hoses with a door on each side, behind it the room with pump levers and meters; fenders over the twin wheels, rails, hooks for the hose, hatch, searchlight. */
function bz39Body(k) {
  const F0 = -2.25, F1 = -2.82, B0 = -4.72, B1 = -5.25, Z = (P, z) => P.map(([x, y]) => [x, y, z]), ellipse = (z, g = 0) => { const h = OVAL.map(([x, y]) => [x < 1e-6 ? 0 : x - g, y]), low = [...h].reverse().slice(1).map(([x, y]) => [x, 3.12 - y]); const half = [...[...OVAL].reverse().map(([x, y]) => [x < 1e-6 ? 0 : x - g, 3.12 - y]), ...OVAL.slice(1).map(([x, y]) => [x < 1e-6 ? 0 : x - g, y])]; return Z([...twin(half), half[0]], z) }
  husk(k, [F1 + .02, -3.3, -3.8, -4.3, B0 - .02].map(z => ellipse(z, .003)), { mid: [0, 1.56], crease: .8 }); const tank = k.piece; for (const z of [-3.28]) pipe(k, [...OVAL].reverse().concat(OVAL.slice(1).map(([x, y]) => [x, 3.12 - y])).map(([x, y]) => [x, y, z]), .004, 'main', 4), pipe(k, [...OVAL].reverse().concat(OVAL.slice(1).map(([x, y]) => [x, 3.12 - y])).map(([x, y]) => [-x, y, z]), .004, 'main', 4)
  for (const [a, b, y0] of [[F0, F1, .785], [B0, B1, .86]]) { husk(k, [a, (a + b) / 2, b].map(z => Z(caseCut(y0), z)), { mid: [0, 1.4], crease: .7 }); panel(k, Z(caseCut(y0), a), { out: [0, 0, 1], th: .01 }); panel(k, Z(caseCut(y0), b), { out: [0, 0, -1], th: .01 }); k.at(0, y0 + .01, (a + b) / 2, () => box(k, 1.62, .03, a - b - .02, { m: 'frame', b: 0 })) }
  // the boxes: a door in front with its pressed field, two lids behind
  const field = (z0, z1, y0, y1, r, lip) => { const P = rounded([[z0, y0], [z0, y1], [z1, y1], [z1, y0]], r, 2).map(([z, y]) => [.821, y, z]); if (lip) pipe(k, taut([...P, P[0]], .012), lip, 'main', 4); else P.forEach((p, i) => seam(k, p, P[(i + 1) % P.length], [1, 0, 0], .008)) }
  k.mirror(() => {
    field(-2.285, -2.745, .84, 1.385, .012); field(-2.3, -2.71, .88, 1.34, .03, .008); k.one(() => { for (const y of [.95, 1.28]) k.at(.826, y, -2.29, () => k.lathe([[0, -.04], [.01, -.038], [.01, .038], [0, .04]], { n: 7 })) }); k.at(.822, 1.06, -2.728, () => lx(k, [[.011, 0], [.011, .01], [0, .012]], { n: 8, m: 'metal' }))
    field(-4.82, -5.1, 1.245, 1.545, .01); field(-4.82, -5.1, .9, 1.205, .01); for (const y of [1.4, 1.05]) k.at(.822, y, -5.08, () => lx(k, [[.008, 0], [.008, .008], [0, .01]], { n: 7, m: 'metal' }))
    // the beams under the room behind, the saddles of the tank
    k.at(.76, .775, -4.98, () => box(k, .06, .14, .74, { m: 'frame', b: 0 })); for (const z of [-3.05, -4.45]) k.at(0, 0, z, () => panel(k, [[.3, .79, 0], [.56, .79, 0], [.72, 1.3, 0], [.5, 1.16, 0], [.3, 1.06, 0]], { out: [0, 0, 1], th: .05, m: 'frame' }))
    // the fender over the twins: a rolled band, and the small ribbed step before it
    const E = [[-3.19, .5], [-3.25, .58], [-3.32, .69], [-3.4, .81], [-3.5, .925], [-3.62, 1.0], [-3.76, 1.028], [-3.9, 1.005], [-4.03, .935], [-4.15, .825], [-4.25, .7], [-4.34, .565]], r = ([z, y]) => { const v = [z + 3.8, y - .42], l = Math.hypot(...v); return v.map(q => q / l) }
    husk(k, E.map(e => { const [u, v] = r(e); return [[.62, .07], [.78, .092], [.92, .09], [1.02, .066], [1.075, .03], [1.1, 0], [1.1, -.014]].map(([x, d]) => [x, e[1] + v * d, e[0] + u * d]) }), { mid: [.9, .42, -3.8], th: .01, inner: 'frame', crease: .9 })
    k.at(.86, .565, -2.86, () => { box(k, .3, .02, .62, { b: .004 }); k.one(() => { for (let i = 0; i < 6; i++) k.at((i - 2.5) * .046, .012, 0, () => brick(k, .02, .006, .6, { m: 'frame', low: false })) }); k.at(0, -.03, .2, () => box(k, .3, .04, .03, { m: 'frame', b: 0 })) }); beam(k, [.36, .66, -2.66], [.8, .55, -2.66], .05, .04, { m: 'frame', b: 0 })
    // the pipe of the pump with its round cap
    pipe(k, [[.2, .74, -2.45], [.45, .745, -2.55], [.72, .745, -2.68]], .05, 'frame', 10); put(k, [.72, .745, -2.68], [.85, 0, -.5], () => k.lathe([[.066, -.01], [.066, .03], [.05, .04], [0, .042]], { n: 16, hi: [1] }))
    // the rail on the shoulder, the hooks for the hose
    const A = onTank(2.005), B = onTank(2.005, .055); pipe(k, taut([[...A.at, -3.14], [...B.at, -3.2], [...B.at, -3.86], [...A.at, -3.92]], .03), .0125, 'frame', 6); for (const z of [-3.12, -3.94]) put(k, [...A.at, z], A.n, () => brick(k, .05, .008, .07)); for (const z of [-3.23, -4.5]) { const H = onTank(1.7); put(k, [...H.at, z], H.n, () => { k.at(0, .05, 0, () => brick(k, .07, .1, .008, { m: 'frame' })); k.at(0, .1, .04, () => brick(k, .07, .008, .085, { m: 'frame' })) }) }
  }); pipe(k, [[-.3, .7, -2.45], [0, .66, -2.5], [.3, .7, -2.45]], .08, 'frame', 10)
  // on top: the flat ring of the manhole, on it the lid with its clamp and screw, vents, the filler
  k.at(0, 2.095, -3.74, () => { k.lathe([[.41, -.03], [.41, .022], [.39, .03], [0, .03]], { n: 26, hi: [1] }); k.one(() => ring(16, a => k.at(Math.cos(a) * .37, .03, Math.sin(a) * .37, () => k.lathe([[.014, 0], [.013, .012], [0, .014]], { n: 6 })))) }); k.at(0, 2.12, -3.52, () => { k.lathe([[.19, 0], [.19, .03], [.21, .032], [.21, .05], [.12, .078], [0, .088]], { n: 22, hi: [3] }); k.mirror(() => pipe(k, [[.21, .0, 0], [.215, .1, 0], [.15, .13, 0], [0, .145, 0]], .014, 'frame', 6)); k.at(0, .145, 0, () => { k.lathe([[.02, 0], [.02, .05], [0, .05]], { n: 8, m: 'frame' }); k.at(0, .05, 0, () => box(k, .15, .016, .022, { m: 'frame', b: .004 })) }) }); k.at(.1, 2.12, -3.98, () => k.lathe([[.045, 0], [.045, .03], [.065, .034], [.05, .055], [0, .064]], { n: 12 })); k.at(-.1, 2.12, -3.78, () => k.lathe([[.02, 0], [.02, .05], [.03, .052], [.03, .075], [0, .078]], { n: 8, m: 'frame' })); k.at(0, 2.1, -3.0, () => k.lathe([[.08, 0], [.08, .055], [.088, .057], [.088, .078], [.07, .088], [0, .09]], { n: 16, hi: [3] }))
  // the searchlight in its fork, which looks back
  k.at(0, 2.1, -4.98, () => { k.lathe([[.05, 0], [.05, .012], [.016, .016], [.016, .05], [0, .05]], { n: 10, m: 'frame' }); pipe(k, [[-.125, .17, 0], [-.11, .09, 0], [-.05, .05, 0], [.05, .05, 0], [.11, .09, 0], [.125, .17, 0]], .009, 'frame', 6); k.at(0, .17, 0, () => headlamp(k, .11, { m: 'frame', rim: 'frame' }), [0, PI, 0]) })
  // the back wall: two doors with long hinges and a handle
  const q = B1 - .001; seam(k, [0, .88, q], [0, 2.02, q], [0, 0, -1], .012); for (const s of [1, -1]) { pipe(k, taut(rounded([[.05, .92], [.05, 1.9], [.5, 1.84], [.74, 1.6], [.74, .92]], .03, 2).map(([x, y]) => [x * s, y, q]).concat([[.05 * s, .95, q]]), .02), .007, 'main', 4); k.one(() => { for (const y of [1.0, 1.25, 1.5]) k.at(.79 * s, y, q - .006, () => k.lathe([[0, -.045], [.012, -.042], [.012, .042], [0, .045]], { n: 7 })) }) } k.at(.03, 1.36, q - .004, () => { box(k, .03, .09, .012, { m: 'metal', b: .003 }); k.at(.045, 0, -.025, () => box(k, .1, .018, .014, { m: 'metal', b: .004 })) })
  return { tank }
}
/** A fire extinguisher of the time, .6 m high, its foot at y = 0. */
export const extinguisher = k => { k.lathe([[0, 0], [.07, 0], [.083, .012], [.083, .5], [.078, .525], [.074, .54], [.076, .545], [.074, .58], [.03, .595], [.018, .6], [.018, .63], [0, .64]], { n: 18, m: 'panel' }); for (const y of [.035, .47]) k.lathe([[.085, y - .016], [.089, y - .014], [.089, y + .014], [.085, y + .016]], { n: 18, m: 'frame' }) }
// BZ-39, the fuel truck of the airfields, as the one at Verkhnyaya Pyshma with the number Е-8-34-43: the three-tonner of the years before the war with its round fenders, smooth cab and two lamps; behind the cab one oval tank for 2500 litres between a box for the hoses and the room with the meters, on it the word "inflammable", a red extinguisher on the right of the cab, round fenders over the twins, a chain to the ground.
models['su-zis-5-fuel'] = {
  family: 'su-zis-5', real: true, paint: GREEN,
  build(rig) {
    zisChassis(rig, { end: -5.15 })
    const g = rig.add('body', null, k => lean(k, () => real(k, () => k.at(0, 0, ZF, () => {
      zisNose(k, { lamps: [1, -1], wings: roundWings, step: -2.03, rim: 'frame' }); steelCab(k, { sign: (k, s, id, at) => put(k, at(-1.46, 1.225, .003), [1, 0, .115], () => soviet(k, 'Е-8-34-43', .112, { on: id, w: .019 })) }); const { tank } = bz39Body(k)
      k.mirror(() => put(k, [.821, 1.54, -3.78], [1, 0, 0], () => soviet(k, 'ОГНЕОПАСНО', .15, { on: tank, wide: .4, gap: .17, w: .02 })))
      k.at(-.83, 1.2, -1.965, () => { extinguisher(k); k.at(.06, .47, 0, () => box(k, .07, .05, .05, { m: 'frame', b: 0 })); k.at(.06, .035, 0, () => box(k, .07, .05, .05, { m: 'frame', b: 0 })) })
      k.one(() => { for (let i = 0; i < 7; i++) k.at(-.8, .465 - i * .03, -1.17, () => brick(k, i % 2 ? .016 : .006, .034, i % 2 ? .006 : .016, { m: 'frame' })) }); k.at(-.8, .25, -1.17, () => lx(k, [[.026, -.004], [.026, .004], [.017, .004], [.017, -.004], [.026, -.004]], { n: 10, m: 'frame' }))
      zisTail(k, -5.3, .6, .78)
    }))))
    rig.main = { ...g, mouth: [[0, 1.6 * M, 2.9 * M]] }
    return {}
  },
}

// ================================================================ the five-tonner YaG-10 with the gun 29-K
/** Where its front axle stands, the ways back to its two rear axles, the size of a tyre 40 x 8. */
export const YF = 3.05, YB = [-3.82, -4.94], YR = .51, YW = .2
const ly = (k, p, o) => k.lathe(p, { n: 16, ...o }), nut = (k, at, n, r = .012, m = 'main') => put(k, at, n, () => k.lathe([[r, 0], [r * .92, r * .85], [r * .42, r * .95], [0, r * 1.4]], { n: 6, m }))
/** A closed turned shape from a to b: prof = [[radius, part of the way]...]. */
const turned = (k, a, b, prof, o = {}) => { const d = sub(b, a), l = Math.hypot(...d); put(k, a, d, () => ly(k, prof.map(([r, t]) => [r, t * l]), { n: 14, ...o }), Math.abs(unit(d)[1]) > .95 ? [0, 0, 1] : [0, 1, 0]) }
/** A round bar through points with straight legs, closed at both ends. */
const rod = (k, P, r, m = 'main', n = 7) => { if (P.length < 3) return turned(k, P[0], P[1], [[0, 0], [r, 0], [r, 1], [0, 1]], { m, n }); k.tube(taut(P, r * 1.6), r, { m, n, step: 1 }); for (const [a, b] of [[P[0], P[1]], [P.at(-1), P.at(-2)]]) put(k, a, sub(a, b), () => k.lathe([[r, -.001], [0, r * .25]], { n, m })) }
/** The pane of a window with its thin frame. */
const pane = (k, P, out, m = 'frame') => { const n = unit(out); lights(k, P, out, { seal: 0 }); k.tube(taut([...P, P[0]], .012).map(p => p.map((v, i) => v + n[i] * .002)), .009, { m, n: 4, step: 1 }) }
/** A girder from a to b that changes its size: [w, h] at each end. */
const girder = (k, a, b, p, q, o = {}) => put(k, a, sub(b, a), () => k.loft([{ y: 0, p: rect(...p) }, { y: Math.hypot(...sub(b, a)), p: rect(...q) }], { m: 'main', ...o }), [0, 1, 0])
/** The fine ribs across its tyre, n on the outer shoulder. */
const ribs = (k, r, h, n = 46) => k.one(() => { begin(k, 'ink'); for (const s of [1, -1]) { const N = s > 0 ? n : n / 2, L = [[.3, r * 1.002], [.64, r * 1.001], [.885, r * .953], [1.0, r * .86]]; ring(N, a => { for (let j = s > 0 ? 0 : 1; j < 3; j++) { const [x0, r0] = L[j], [x1, r1] = L[j + 1], e = .32 * PI / n, P = (x, R, d) => [s * (x * h + .0015), Math.cos(a + d) * R, Math.sin(a + d) * R], A = P(x0, r0, -e), B = P(x0, r0, e), C = P(x1, r1, e), D = P(x1, r1, -e), v = [s * j * .6, Math.cos(a), Math.sin(a)]; if (s > 0) k.quad(A, B, C, D, v); else k.quad(D, C, B, A, v) } }) } })
/** Its wheel: a disc with TWO oval holes near the rim, opposite each other, and TEN nuts. In front it swells out to a long domed hub; behind it lies deep in the outer twin and the hub of the axle stands in it. bare: only tyre and rim, for the inner twin. */
export const yagWheel = ({ rear = false, bare = false } = {}) => (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .615; if (bare) lx(k, [[r * .61, -h * .72], [r * .84, -h], [r, -h * .62], [r, h * .62], [r * .84, h], [r * .61, h * .72]], { m: 'rubber', soft: true, n: 22 }); else { tire(k, r, w, { tread: 'none', rim: .61 }); ribs(k, r, h) } lx(k, [[0, -h * .5], [q * .9, -h * .74]], { m: 'frame', n: 14 }); if (bare) return
  const X = rear ? -h * .5 : h * .3, nuts = (x, R, n, e) => k.one(() => ring(n, a => e < .02 ? dots(k, [x, Math.cos(a) * R, Math.sin(a) * R], [x, 0, 0], 1, [1, 0, 0], e * r) : k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[e * r, 0], [e * r * .92, e * r], [0, e * r * 1.5]], { n: 6, m: 'metal' })), .16)); lx(k, [[q * 1.0, h * .7], [q * 1.02, h * .84], [q * 1.07, h * .88], [q * 1.03, h * .97], [q * .96, h * .86], [q * .9, X]], { hi: [3], n: 24 }); lx(k, [[0, rear ? -h * .97 : -h * .3], [q * .9, rear ? -h * .97 : -h * .3]], { m: 'ink', n: 12 })
  if (rear) {
    windowed(k, [q * .92, -h * .5], [q * .7, -h * .72], [.5, .5 + PI], r * .07, r * .05, { n: 24 }); lx(k, [[q * .7, -h * .72], [q * .66, -h * .76], [q * .2, -h * .76]], { n: 22 }); nuts(-h * .76, r * .366, 10, .034)
    lx(k, [[q * .42, -h * .78], [q * .4, -h * .5], [q * .3, -h * .3], [q * .28, h * .35], [q * .2, h * .45], [q * .16, h * .46], [q * .15, h * .78], [q * .1, h * .88], [0, h * .9]], { n: 18, hi: [3, 6] }); nuts(-h * .28, q * .345, 8, .015)
  } else {
    windowed(k, [q * .93, h * .3], [q * .7, h * .62], [.5, .5 + PI], r * .07, r * .05, { n: 24 }); lx(k, [[q * .7, h * .62], [q * .66, h * .68], [q * .3, h * .74]], { n: 22 }); nuts(h * .7, r * .366, 10, .034)
    lx(k, [[q * .43, h * .74], [q * .42, h * .84], [q * .33, h * .92], [q * .3, h * 1.25], [q * .24, h * 1.55], [q * .15, h * 1.75], [q * .14, h * 1.95], [q * .1, h * 2.1], [0, h * 2.13]], { n: 18, hi: [1, 6] }); nuts(h * .88, q * .385, 10, .013)
  }
})
/** All the YaG-10 stands on: ten wheels, the frame that goes straight through, the front axle, the bogie with its two inverted springs, shafts, engine. end: where the frame ends. */
export function yagChassis(rig, { end = -6.3 } = {}) {
  roll(rig, [[.875, YF, YR, YW]], yagWheel()); roll(rig, YB.map(z => [.985, YF + z, YR, YW]), yagWheel({ rear: true }), { steer: 99 }); roll(rig, YB.map(z => [.755, YF + z, YR, YW]), yagWheel({ bare: true }), { steer: 99 })
  rig.add('drive', null, k => real(k, () => k.at(0, 0, YF, () => lean(k, () => {
    k.mirror(() => {
      k.at(.41, 0, 0, () => prism(k, [[.72, .925], [.72, .85], [.4, .76], [-.6, .74], [end, .74], [end, .925]], { w: .07, b: 0, m: 'frame' })); leaves(k, .41, [-.64, .7], [.66, .7], [0, .58], 9, .075); for (const z of [-.66, .68]) k.at(.41, .72, z, () => box(k, .1, .09, .1, { m: 'frame', b: .01 })); k.at(.41, .54, 0, () => box(k, .1, .12, .17, { m: 'frame', b: .01 }))
      // the spring of the bogie hangs on a pivot in its middle and lies with its ends on both axles
      const c = (YB[0] + YB[1]) / 2; for (let i = 0; i < 8; i++) { const q = 1 - i * .11; bent(k, Array.from({ length: 7 }, (_, j) => { const t = (j / 3 - 1) * q; return [c + t * .56, .73 - .1 * Math.abs(t) ** 1.7 + (i - 7) * .0135] }), .5, .585, .0125, { m: 'frame' }) } k.at(.52, .71, c, () => { box(k, .15, .14, .2, { m: 'frame', b: .012 }); k.at(.05, -.1, 0, () => lx(k, [[0, -.12], [.075, -.12], [.075, .07], [0, .08]], { m: 'frame', n: 14 })) }); for (const z of YB) k.at(.54, .6, z, () => box(k, .12, .08, .16, { m: 'frame', b: .01 }))
    }); for (const z of [.5, -.7, -1.9, -3.0, -4.4, -5.6, end + .05]) k.at(0, .83, z, () => box(k, .78, .13, .08, { m: 'frame', b: 0 }))
    const A = [[0, .4], [.5, .4], [.6, .43], [.68, .5], [.76, .51]]; k.mirror(() => A.slice(0, -1).forEach((a, i) => { const b = A[i + 1]; for (const [y, w, t] of [[.0, .085, .022], [-.04, .035, .075], [-.08, .085, .022]]) beam(k, [a[0], a[1] + y + .03, 0], [b[0], b[1] + y + .03, 0], w, t, { m: 'frame', b: 0 }) })); pipe(k, [[-.72, .43, -.19], [.72, .43, -.19]], .02, 'frame', 7); pipe(k, [[.66, .52, -.12], [.6, .66, -.5], [.52, .76, -.85]], .02, 'frame', 7)
    for (const z of YB) { k.at(0, YR, z, () => axle(k, .88, { r: .075 })); k.at(0, YR, z, () => k.lathe([[0, -.19], [.13, -.15], [.19, 0], [.13, .15], [0, .19]], { axis: 'x', m: 'frame', n: 14 })) } rod(k, [[0, .64, -1.5], [0, .6, -2.6], [0, .62, YB[0] + .1]], .045, 'frame', 8); rod(k, [[0, .62, YB[0]], [0, .62, YB[1]]], .045, 'frame', 8)
    k.at(0, .72, -.3, () => box(k, .5, .5, .95, { m: 'frame', b: .05 })); k.at(0, .68, -1.3, () => box(k, .42, .42, .65, { m: 'frame', b: .05 }))
    // the silencer on the right, its pipe
    k.at(-.62, .62, -2.55, () => lz(k, [[0, -.42], [.085, -.4], [.085, .4], [0, .42]], { m: 'frame', n: 14 })); pipe(k, [[-.3, .8, -.3], [-.4, .62, -.9], [-.62, .62, -2.1]], .03, 'frame', 7)
  }))))
}
/** Where the gun stands: the axis of its pedestal. */
export const YP = -4.44
const hoodY = z => lerp(.46, .572, (.49 - z) / 1.19)
/** One section of its bonnet: half width w, lower edge lo, height of the middle; the joint of the lid lies at 1.55. */
const hoodRow = (z, w, lo, top) => twin([[w, lo], [w, 1.3], [w, 1.55], [w - .004, 1.6], [w - .03, 1.642], [w * .7, lerp(1.65, top, .5)], [w * .35, lerp(1.65, top, .86)], [0, top]]).map(([x, y]) => [x, y, z])
/** The fender, one pressed sheet to a side. Rows: z, height of the outer edge, of the crown, x and y of the inner edge. */
const YWING = [[.6, .895, .9, .66, .9], [.585, .905, .925, .61, .915], [.53, .97, 1.0, .55, .95], [.44, 1.075, 1.115, .5, 1.02], [.33, 1.155, 1.19, .485, 1.08], [.18, 1.212, 1.24, .48, 1.11], [0, 1.235, 1.258, .495, 1.125], [-.2, 1.21, 1.238, .515, 1.12], [-.36, 1.15, 1.182, .53, 1.1], [-.5, 1.06, 1.095, .545, 1.04], [-.61, .955, .99, .555, .97], [-.71, .83, .858, .565, .845], [-.79, .71, .73, .575, .72], [-.87, .6, .612, .6, .608], [-.95, .556, .56, .66, .558]]
/** Everything in front of the cab of the YaG-10: shell, radiator, bonnet with sixteen louvres to a side, cowl, bumper, hooks, lamps, fenders with their steps. plate: the white field for a number below the bumper. */
export function yagNose(k, { plate = true } = {}) {
  const hole = d => [[0, .97 - d], [.285 + d, .97 - d], [.3 + d, .985 - d], [.3 + d, 1.2], [.3 + d, 1.585], [.285 + d, 1.602 + d], [.21, 1.618 + d], [.105, 1.626 + d], [0, 1.63 + d]], out = (w, t = 0) => [[0, .94 - t], [w - .02, .94 - t], [w, .96 - t], [w, 1.2], [w, 1.6 + t], [w - .015, 1.648 + t], [w * .68, 1.715 + t], [w * .35, 1.755 + t], [0, 1.77 + t]], loop = (h, z) => { const L = twin(h.map(([x, y]) => [x, y, z])); return [...L, L[0]] }
  husk(k, [loop(hole(0), .575), loop(hole(0), .604), loop(hole(.012), .61), loop(out(.338, -.006), .608), loop(out(.352), .592), loop(out(.4, .004), .56), loop(out(.44, .004), .525), loop(out(.463, .002), .49)], { mid: [0, 1.3, .3], crease: .7 })
  { const P = hole(-.002).map(([x, y]) => [x, y, .585]); panel(k, twin(P), { out: [0, 0, 1], th: .01, m: 'frame', inner: null }); k.one(() => { for (let i = 1; i < 27; i++) { const x = lerp(-.3, .3, i / 27); seam(k, [x, .975, .5855], [x, 1.6 + (.3 - Math.abs(x)) * .08, .5855], [0, 0, 1], .0125, 'main') } }) }
  k.at(0, 1.672, .604, () => box(k, .1, .022, .012, { m: 'metal', b: .003 })); k.at(0, 1.768, .54, () => ly(k, [[.04, 0], [.04, .018], [.052, .022], [.052, .04], [.03, .052], [.012, .056], [.012, .075], [0, .077]], { n: 12, hi: [3] }))
  // the bonnet with its lid and two flat flaps on top, the cowl behind it
  husk(k, [0, .25, .5, .75, 1].map(t => { const z = lerp(.488, -.7, t); return hoodRow(z, hoodY(z), lerp(1.1, 1.18, t) - .03, lerp(1.77, 1.8, t)) }), { mid: [0, 1.2], crease: .6 }); husk(k, [[-.704, .573, 1.8], [-.78, .588, 1.803], [-.86, .6, 1.807], [-.91, .606, 1.81]].map(([z, w, t]) => hoodRow(z, w, .95, t)), { mid: [0, 1.2], crease: .7 })
  k.mirror(() => {
    const at = (z, y, d = 0) => [hoodY(z) + d, y, z], n = [1, 0, .094]; seam(k, at(.489, 1.0, .003), at(.489, 1.6, .003), n, .012); seam(k, at(-.702, 1.15, .003), at(-.702, 1.6, .003), n, .012); seam(k, at(.47, 1.545, .003), at(-.69, 1.545, .003), n, .01); beam(k, at(.47, 1.56, .004), at(-.69, 1.56, .004), .012, .018, { b: 0 })
    k.one(() => { for (let i = 0; i < 16; i++) { const z = lerp(.31, -.44, i / 15); beam(k, at(z, 1.25, .004), at(z, 1.452, .004), .024, .016, { up: n, b: 0 }); seam(k, at(z + .021, 1.258, .001), at(z + .021, 1.444, .001), n, .013) } }); for (const z of [.36, -.4]) put(k, at(z, 1.215, .003), n, () => { box(k, .04, .024, .07, { m: 'metal', b: .004 }); k.at(0, .016, 0, () => k.lathe([[.014, 0], [.014, .012], [0, .014]], { n: 8, m: 'metal' })) })
    const f = (x, z) => { const w = hoodY(z), t = lerp(1.77, 1.8, (.49 - z) / 1.19), u = x / w; return [x, (u < .35 ? lerp(t, lerp(1.65, t, .86), u / .35) : lerp(lerp(1.65, t, .86), lerp(1.65, t, .5), (u - .35) / .35)) + .014, z] }; panel(k, [f(.05, .2), f(.2, .25), f(.34, .18), f(.36, 0), f(.37, -.48), f(.05, -.48)], { out: [.3, 1, 0], th: .012, inner: 'frame' }); for (const z of [.05, -.38]) k.at(...f(.06, z), () => k.at(0, .004, 0, () => lz(k, [[0, -.04], [.01, -.04], [.01, .04], [0, .04]], { n: 7 })))
    k.at(.602, 1.32, -.795, () => box(k, .016, .21, .115, { b: .004 })); k.at(.612, 1.32, -.835, () => box(k, .014, .03, .012, { m: 'metal', b: 0 }))
    // the fender, a sheet from it down to the frame, the step on two arms, the box for batteries or tools above it
    husk(k, YWING.map(([z, e, c, x, y], i) => [[x, y], [lerp(x, .76, .35), lerp(y, c, .45)], [lerp(x, .76, .75), lerp(y, c, .88)], [.8, c - .003], [.92, c], [1.02, lerp(c, e, .15)], [1.1, lerp(c, e, .5)], [1.15, lerp(c, e, .85)], [1.165, e], [1.163, e - .03]].map(([u, v]) => [u - Math.max(0, u - .96) * ([.8, .55, .25, .06][i] ?? 0), v, z - (i < 4 ? Math.max(0, Math.abs(u - .9) - .1) ** 2 * .9 : 0)])), { mid: [.8, .5, -.1], th: .01, inner: 'frame', crease: .9 })
    panel(k, [[.49, 1.12, .2], [.545, 1.05, -.5], [.58, .72, -.79], [.45, .78, -.79], [.45, .9, .5], [.55, .945, .53]], { out: [-1, .1, 0], th: .008, m: 'frame' })
    bent(k, [[-.93, .557], [-1.88, .557], [-1.884, .515]], .78, 1.16, .02, { inner: 'frame' }); beam(k, [1.156, .536, -.93], [1.156, .536, -1.88], .012, .045, { b: 0 }); k.one(() => { for (let i = 0; i < 7; i++) k.at(.84 + i * .045, .56, -1.42, () => brick(k, .018, .006, .86, { m: 'frame', low: false })) }); for (const z of [-1.05, -1.72]) { beam(k, [.42, .78, z], [.8, .53, z], .06, .035, { m: 'frame', b: 0 }); beam(k, [.78, .53, z], [1.14, .535, z], .06, .025, { m: 'frame', b: 0 }) }
    k.at(.74, .745, -1.3, () => { box(k, .16, .33, .58, { b: .01 }); k.at(.082, 0, 0, () => box(k, .01, .25, .5, { b: .003 })) }); for (const z of [-.985, -1.615]) k.at(.79, .735, z, () => box(k, .06, .36, .03, { b: .004 }))
    // in front: horn, hook and the lamp on its post
    k.at(.41, .86, .66, () => box(k, .1, .13, .14, { b: .01 })); rod(k, [[.41, .82, .71], [.41, .75, .735], [.41, .71, .775], [.41, .745, .815], [.41, .775, .81]], .014, 'main', 7); rod(k, [[.54, 1.03, .655], [.535, .94, .6], [.47, .88, .54]], .018, 'main', 7); k.at(.54, 1.155, .66, () => { headlamp(k, .122, { rim: 'metal' }); k.at(0, -.13, .0, () => box(k, .035, .05, .045, { b: .006 })) })
  })
  k.at(0, .893, .752, () => box(k, 2.46, .096, .022, { b: .004 })); for (const y of [.849, .937]) k.at(0, y, .732, () => box(k, 2.45, .01, .05, { b: 0 })); dots(k, [-.41, .87, .764], [.41, .87, .764], 2, [0, 0, 1], .02); dots(k, [-.41, .915, .764], [.41, .915, .764], 2, [0, 0, 1], .02)
  if (plate) { k.at(-.095, .735, .745, () => box(k, .61, .19, .008, { m: 'accent', b: 0 })); for (const x of [-.3, .11]) k.at(x, .83, .742, () => box(k, .03, .04, .012, { m: 'frame', b: 0 })) }
}
/** Front and back of its cab, and how far out its side stands. */
const YC = [-.9, -2.06], yx = (z, y = 1.5) => lerp(.79, .86, (YC[0] - z) / 1.16) + (y - 1.5) * .005
/** The cab of the YaG-10: smooth sheets over wood, a door to a side with a pressed field below the pane, a screen of two panes, a cambered roof. */
export function yagCab(k) {
  const at = (z, y, d = 0) => [yx(z, y) + d, y, z], n = [1, 0, .06], W = rounded([[-1.035, 1.845], [-1.035, 2.4], [-1.645, 2.4], [-1.645, 1.845]], .02, 2), O = [[YC[0], .935], [YC[0], 1.8], [YC[0], 2.515], [YC[1], 2.515], [YC[1], 1.5], [YC[1], .935]], line = (a, b, w = .011) => seam(k, at(...a, .0015), at(...b, .0015), n, w)
  k.mirror(() => {
    panel(k, holed(O.map(p => at(...p)), W.map(p => at(...p))), { out: [1, 0, 0], th: .035, inner: 'frame' }); pane(k, W.map(p => at(...p)), [1, 0, 0])
    line([-.965, .95], [-.965, 2.46]); line([-.965, 2.46], [-1.72, 2.46]); line([-1.72, 2.46], [-1.72, .95]); line([-1.72, .95], [-.965, .95])
    { const F = [[-1.02, 1.222], [-1.02, 1.8], [-1.65, 1.8], [-1.65, 1.222]]; k.tube(taut([...F, F[0]].map(p => at(...p, .001)), .012), .007, { n: 4, step: 1 }); for (const y of [1.356, 1.705]) beam(k, at(-1.03, y, .003), at(-1.64, y, .003), .01, .014, { b: 0 }) } beam(k, at(-1.0, 1.83, .006), at(-1.67, 1.83, .006), .02, .018, { b: 0 })
    for (const y of [1.16, 1.73, 2.3]) k.at(...at(-.962, y, .012), () => ly(k, [[0, -.045], [.013, -.042], [.013, .042], [0, .045]], { n: 8 })); k.at(...at(-1.655, 1.672, .01), () => lx(k, [[.024, 0], [.022, .01], [.011, .012], [.011, .036], [0, .036]], { n: 10, m: 'metal' })); beam(k, at(-1.645, 1.672, .044), at(-1.77, 1.668, .042), .015, .022, { m: 'metal', b: .004 })
    k.at(...at(-1.86, 1.34, .006), () => box(k, .014, .22, .165, { b: .004 })); k.at(...at(-1.86, 1.26, .016), () => box(k, .01, .02, .04, { m: 'metal', b: 0 })); beam(k, at(-.908, .94, .002), at(-.908, 2.5, .002), .026, .014, { up: n, b: .003 }); beam(k, at(-.91, .945, .003), at(-2.055, .945, .003), .014, .028, { b: 0 }); beam(k, at(-.9, 2.5, .006), at(-2.06, 2.5, .006), .02, .03, { b: 0 })
  })
  // the back wall with its small window behind bars
  { const V = [[.27, 1.98], [.27, 2.27], [-.27, 2.27], [-.27, 1.98]].map(([x, y]) => [x, y, YC[1]]); panel(k, holed([[.858, .935, YC[1]], [.864, 2.515, YC[1]], [-.864, 2.515, YC[1]], [-.858, .935, YC[1]]], V), { out: [0, 0, -1], th: .03, inner: 'frame' }); pane(k, V, [0, 0, -1]); k.one(() => { for (const y of [2.05, 2.125, 2.2]) k.at(-.27, y, YC[1] - .008, () => k.rod(.006, .54, { axis: 'x', n: 5, m: 'frame' })) }) }
  // the screen; below it, beside the cowl, the front wall
  const z = y => YC[0] - .001 - Math.max(0, y - 1.85) * .03, Q = (a, b, c, d) => [[a, c], [a, d], [b, d], [b, c]].map(([x, y]) => [x, y, z(y)])
  for (const [a, b, c, d] of [[-.79, -.032, -.715, -.084], [-.032, .79, .02, .7]]) { const H = Q(c, d, 1.9, 2.43); panel(k, holed(Q(a, b, 1.72, 2.515), H), { out: [0, 0, 1], th: .035, inner: 'frame' }); pane(k, H, [0, 0, 1], 'main') } k.mirror(() => panel(k, [[.56, .95, YC[0]], [.56, 1.73, YC[0]], [.79, 1.73, YC[0]], [.786, .95, YC[0]]], { out: [0, 0, 1], th: .03, inner: 'frame' }))
  beam(k, [-.032, 1.88, z(1.9) + .004], [-.032, 2.45, z(2.45) + .004], .03, .014, { up: [0, 0, 1], b: .003 }); for (const y of [1.872, 2.456]) beam(k, [-.745, y, z(y) + .004], [.745, y, z(y) + .004], .014, .026, { b: 0 }); beam(k, [.01, 2.06, z(2.06) + .002], [.705, 2.06, z(2.06) + .002], .01, .014, { b: 0 }); rod(k, [[.34, 2.44, z(2.44) + .01], [.34, 2.4, z(2.4) + .03]], .007, 'ink', 5); beam(k, [.34, 2.41, z(2.4) + .03], [.18, 2.14, z(2.1) + .016], .007, .014, { m: 'ink', b: 0 })
  // the roof: a flat camber, its edge laps over the walls
  husk(k, [[-.862, .775, 2.51, 2.545], [-.87, .802, 2.505, 2.562], [-1.1, .822, 2.508, 2.584], [-1.5, .846, 2.51, 2.59], [-1.9, .87, 2.508, 2.584], [-2.085, .882, 2.505, 2.566], [-2.094, .865, 2.51, 2.55]].map(([z, w, e, t]) => twin([[w - .04, e], [w, e], [w, e + .024], [w - .02, e + .034], [w * .55, lerp(e + .034, t, .78)], [0, t]]).map(([x, y]) => [x, y, z])), { mid: [0, 2], crease: .6, caps: [true, true] }); k.at(0, 2.5, -1.48, () => box(k, 1.6, .012, 1.12, { m: 'frame', b: 0 }))
  // inside: floor, board, bench, the wheel on the left, two levers
  k.at(0, .96, -1.48, () => box(k, 1.54, .03, 1.12, { m: 'frame', b: 0 })); k.at(0, 1.72, -.97, () => dashboard(k, 1.4, .15, { dials: 4, at: .1, m: 'frame' })); k.at(.38, 1.78, -1.26, () => steeringWheel(k, .235, { tilt: .7, column: .75, spokes: 4 })); k.at(0, 1.32, -1.74, () => box(k, 1.54, .16, .5, { m: 'ink', b: .04 })); k.at(0, 1.11, -1.74, () => box(k, 1.5, .28, .48, { m: 'frame', b: 0 })); k.at(0, 1.64, -1.985, () => box(k, 1.54, .5, .09, { m: 'ink', b: .03 }), [-.08, 0, 0])
  for (const [x, y] of [[.02, 1.5], [-.08, 1.42]]) { rod(k, [[x, .97, -1.22], [x + .01, y, -1.34]], .01, 'metal', 5); k.at(x + .01, y, -1.34, () => k.lathe([[0, -.024], [.024, 0], [0, .024]], { n: 8, m: 'ink' })) }
}
/** The upper edge of the folding sides: z and height. */
const SIDE = [[-2.84, 1.675], [-3.05, 1.75], [-3.25, 1.825], [-3.45, 1.906], [-3.6, 1.97], [-3.75, 2.025], [-3.94, 2.085], [-4.18, 2.12], [-4.41, 2.12], [-4.69, 2.075], [-4.885, 2.0], [-5.22, 1.84], [-5.4, 1.755], [-5.566, 1.682]], DECK = 1.235, END = -6.48, PX = 1.0
/** The platform of the 29-K: beams, deck, lockers and hoop rails behind the cab, the sides that fold, the shelves outside them, the low back with its bench, the four legs along the frame. */
export function platform29(k) {
  for (const z of [-2.3, -2.56, -2.86, -3.16, -3.46, -5.44, -5.74, -6.04, -6.34]) k.at(0, 1.145, z, () => box(k, 1.98, .11, .11, { m: 'frame', b: 0 })); k.mirror(() => k.at(.41, 1.01, (-2.2 + END) / 2, () => box(k, .1, .17, -END - 2.35, { m: 'frame', b: 0 }))); k.at(0, 1.085, YP, () => box(k, .84, .1, 1.1, { m: 'frame', b: 0 }))
  const len = -END - 2.1; k.at(0, DECK - .024, (END - 2.1) / 2, () => box(k, 2.0, .03, len, { b: 0 })); k.at(0, DECK - .005, (END - 2.6) / 2, () => brick(k, 1.97, .012, -END - 2.61, { m: 'trim', low: false })); k.one(() => { const n = 20; for (let i = 1; i < n; i++) { const z = lerp(-2.62, END + .01, i / n); seam(k, [-.98, DECK + .0012, z], [.98, DECK + .0012, z], [0, 1, 0], .0065, 'frame') } })
  // the lockers for the rounds: three lids that open to the gun; in front of the sides a gap to climb in
  k.at(0, 1.54, -2.3, () => box(k, 2.08, .74, .34, { b: .012 })); k.at(0, 1.915, -2.3, () => box(k, 2.11, .018, .37, { b: .004 })); for (const x of [-.7, 0, .7]) k.at(x * .97, 1.56, -2.475, () => { box(k, .64, .6, .014, { b: .004 }); for (const e of [1, -1]) k.at(e * .2, .285, -.01, () => lx(k, [[0, -.045], [.011, -.045], [.011, .045], [0, .045]], { n: 7 })); k.at(0, -.24, -.014, () => box(k, .1, .03, .016, { m: 'metal', b: .003 })) })
  k.mirror(() => {
    k.at(PX, 1.268, -2.655, () => box(k, .03, .205, .36, { b: .004 })); k.at(PX - .13, 1.365, -2.655, () => box(k, .28, .02, .35, { b: .003 })); rod(k, [[.98, 1.92, -2.14], [.98, 2.54, -2.14], [.98, 2.5, -2.21], [.98, 2.36, -2.31], [.98, 2.2, -2.36], [.98, 2.0, -2.37], [.98, 1.92, -2.365]], .014, 'main', 7); rod(k, [[.98, 2.14, -2.14], [.98, 2.06, -2.25], [.98, 1.92, -2.28]], .01, 'main', 6)
    // the side: sheet with a broad flange along its curve, ribs, two crossed braces
    const S = SIDE.map(([z, y]) => [PX, y, z]); panel(k, [...S, [PX, DECK, -5.566], [PX, DECK, -2.84]], { out: [1, 0, 0], th: .012 }); S.slice(0, -1).forEach((a, i) => { const b = S[i + 1]; beam(k, [PX + .035, a[1] + .003, a[2]], [PX + .035, b[1] + .003, b[2]], .085, .012, { b: 0 }) }); for (const z of [-2.847, -5.56]) k.at(PX + .03, (DECK + 1.69) / 2, z, () => box(k, .07, 1.69 - DECK, .012, { b: 0 }))
    for (const z of [-3.79, -4.87]) { const t = 2.03; k.at(PX + .032, (DECK + t) / 2, z, () => box(k, .055, t - DECK, .03, { b: .004 })) } beam(k, [PX + .017, 1.965, -4.84], [PX + .017, 1.275, -3.83], .012, .05, { b: 0 }); beam(k, [PX + .028, 1.98, -3.83], [PX + .028, 1.275, -4.84], .012, .05, { b: 0 }); dots(k, [PX + .008, DECK + .03, -2.95], [PX + .008, DECK + .03, -5.5], 12, [1, 0, 0], .011)
    // the locks that hold it, with the rods down to the legs
    for (const z of [-3.23, -5.255]) { k.at(PX + .065, 1.62, z, () => { box(k, .075, .3, .075, { b: .008 }); k.at(0, -.17, 0, () => box(k, .1, .045, .13, { b: .006 })) }); rod(k, [[PX + .07, 1.78, z], [PX + .07, .99, z]], .016, 'metal', 8); k.at(PX + .07, 1.79, z, () => ly(k, [[0, -.02], [.028, -.02], [.028, .02], [0, .025]], { n: 10 })) }
    // the shelf outside, on brackets; hinges
    k.at(0, DECK - .012, 0, () => k.plate([[PX - .01, -3.33], [PX - .01, -5.84], [1.14, -5.84], [1.235, -5.7], [1.235, -3.47], [1.14, -3.33]], .014, { b: 0, low: true })); beam(k, [1.23, DECK - .03, -3.47], [1.23, DECK - .03, -5.7], .01, .045, { b: 0 }); for (const z of [-3.6, YP + .3, YP - .3, -5.55]) beam(k, [.99, 1.1, z], [1.2, DECK - .02, z], .03, .02, { m: 'frame', b: 0 }); for (const z of [-3.05, -4.14, -5.44]) k.at(PX + .015, DECK + .004, z, () => lz(k, [[0, -.06], [.016, -.06], [.016, .06], [0, .06]], { n: 8 }))
    // behind: a low wall, its corner
    panel(k, [[PX, 1.125, -5.575], [PX, 1.66, -5.575], [PX, 1.71, -5.75], [PX, 1.71, END], [PX, 1.125, END]], { out: [1, 0, 0], th: .014, inner: 'frame' }); beam(k, [PX, 1.715, -5.75], [PX, 1.715, END], .035, .02, { b: 0 }); k.at(PX + .002, 1.418, END + .02, () => box(k, .03, .59, .05, { b: .004 })); dots(k, [PX + .008, 1.17, -5.62], [PX + .008, 1.17, END + .08], 6, [1, 0, 0], .011)
    // the legs: a girder that turns on an upright pin, the jack with its round foot and crank at its end
    for (const [z0, y0, z1, y1, f] of [[-3.25, .985, -2.0, .7, 1], [-5.42, .94, -6.2, .82, -1]]) {
      k.at(.95, 0, z0, () => ly(k, [[0, y0 - .1], [.055, y0 - .1], [.055, y0 + .09], [0, y0 + .09]], { n: 14 })); beam(k, [.45, y0 + .02, z0], [.93, y0 + .02, z0], .12, .09, { m: 'frame', b: .006 }); girder(k, [.95, y0, z0 + f * .03], [.95, y1, z1], [.1, .17], [.085, .115]); beam(k, [.95, y0 + .088, z0 + f * .03], [.95, y1 + .062, z1], .125, .01, { b: 0 }); beam(k, [.95, y0 - .09, z0 + f * .03], [.95, y1 - .06, z1], .125, .01, { b: 0 })
      const z = z1 + f * .07, g = y1 - .14; k.at(.95, 0, z, () => { ly(k, [[0, g + .03], [.046, g + .03], [.046, y1 + .14], [.056, y1 + .145], [.056, y1 + .165], [.03, y1 + .175], [0, y1 + .177]], { n: 14, hi: [3] }); ly(k, [[.028, g - .01], [.028, g + .04]], { n: 10, m: 'metal' }); ly(k, [[0, g - .032], [.14, g - .032], [.14, g - .018], [.06, g - .01], [.045, g + .005], [0, g + .01]], { n: 20, hi: [1] }) }); rod(k, [[.95, y1 + .17, z], [.95, y1 + .195, z], [1.04, y1 + .195, z - .03], [1.05, y1 + .14, z - .035]], .009, 'metal', 6)
    }
  })
  // the back: a wall across, a bench for the crew before it, the plain plate and the lamp below
  panel(k, [[PX, 1.125, END], [PX, 1.71, END], [-PX, 1.71, END], [-PX, 1.125, END]], { out: [0, 0, -1], th: .014, inner: 'frame' }); beam(k, [-PX - .01, 1.715, END], [PX + .01, 1.715, END], .035, .02, { b: 0 }); for (const x of [-.5, 0, .5]) k.at(x, 1.42, END - .012, () => box(k, .05, .57, .02, { b: .004 })); k.at(0, 1.64, END + .24, () => box(k, 1.95, .035, .36, { m: 'trim', b: .008 })); for (const x of [-.9, -.3, .3, .9]) k.at(x, 1.43, END + .26, () => box(k, .05, .38, .3, { m: 'frame', b: 0 })); k.at(.6, .98, END + .06, () => { box(k, .04, .2, .02, { m: 'frame', b: 0 }); k.at(0, -.02, -.02, () => { lz(k, [[.045, 0], [.045, -.06], [.035, -.065]].map(([r, z]) => [r, z]).reverse(), { n: 12 }); lz(k, [[0, -.063], [.036, -.063]], { n: 12, m: 'panel' }) }) }); k.at(.3, .96, END + .07, () => box(k, .34, .17, .008, { m: 'accent', b: 0 })); k.at(.3, 1.07, END + .07, () => box(k, .05, .12, .01, { m: 'frame', b: 0 }))
  k.at(0, DECK - .002, YP, () => ly(k, [[.325, 0], [.42, 0], [.42, .016], [.34, .02]], { n: 28 })); k.one(() => ring(12, a => nut(k, [Math.sin(a) * .39, DECK + .014, YP + Math.cos(a) * .39], [0, 1, 0], .012)))
}
/** The pedestal of the 3-K, its foot at y = 0: a cone with a ring, a wheel to level it on the right, an open tray on the left. */
export function pedestal29(k) {
  ly(k, [[.35, 0], [.282, .54], [.3, .545], [.3, .585], [.262, .59], [.25, .68], [0, .685]], { n: 30, hi: [2, 3] }); put(k, [-.245, .27, .2], [-.78, .15, .62], () => { ly(k, [[.03, -.04], [.03, .02], [0, .022]], { n: 10 }); k.at(0, .045, 0, () => { k.lathe([[.068, 0], [.08, -.011], [.091, 0], [.08, .011], [.068, 0]], { n: 20 }); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; beam(k, [0, 0, 0], [Math.sin(a) * .075, 0, Math.cos(a) * .075], .018, .01, { b: 0 }) } }) })
  k.at(.335, .46, -.03, () => { for (const [w, h, l, x, y, z] of [[.1, .01, .23, 0, -.115, 0], [.008, .22, .23, .05, 0, 0], [.1, .22, .008, 0, 0, .115], [.1, .22, .008, 0, 0, -.115], [.008, .22, .23, -.05, 0, 0]]) k.at(x, y, z, () => box(k, w, h, l, { b: 0 })) }); k.at(.18, .33, .235, () => box(k, .1, .14, .012, { m: 'ink', b: 0 }), [-.13, .65, 0])
}
/** Its trunnions: height above the foot of the pedestal, way behind its axis. */
const T29 = [1.4, -.48]
/** What turns on the pedestal: two riveted cheeks that slope up to the trunnions behind, two balance cylinders, at the left the large wheel that lifts the gun below its half-round guard, at the right the seat of the layer with sight, gears and wheels. up: how far the barrel is raised. */
export function mount29(k, up) {
  const [Y, Z] = T29; ly(k, [[0, .68], [.29, .68], [.29, .73], [.25, .735], [.25, .86], [0, .865]], { n: 28, hi: [2] }); k.at(0, .93, .03, () => box(k, .5, .16, .2, { b: .012 })); k.at(0, .88, -.16, () => box(k, .5, .07, .16, { b: .01 })); beam(k, [0, 1.08, .09], [0, 1.28, -.18], .5, .014, { up: [0, .8, .6], b: 0 })
  k.mirror(s => {
    flank(k, .265, [[-.605, 1.35], [-.595, 1.43], [-.55, 1.485], [-.48, 1.505], [-.41, 1.487], [.1, 1.07], [.13, 1.03], [.13, .84], [-.17, .8], [-.22, .84]], .026, { b: .004 }); const line = (a, b, n) => dots(k, [.278, a[1], a[0]], [.278, b[1], b[0]], n, [1, 0, 0], .012); line([-.36, 1.415], [.07, 1.06], 8); line([-.5, 1.22], [-.2, .86], 7); line([.1, 1.0], [.1, .87], 3); line([-.25, 1.14], [-.02, .93], 4)
    k.at(0, Y, Z, () => { lx(k, [[.098, .27], [.098, .3], [.088, .31], [.06, .312], [.06, .335], [0, .337]], { n: 20, hi: [1, 4] }); nut(k, [.335, 0, 0], [1, 0, 0], .034); lx(k, [[.07, .18], [.07, .27]], { n: 14 }) }); nut(k, [.28, 1.37, -.575], [1, 0, 0], .018); nut(k, [.28, 1.3, -.4], [1, 0, 0], .018)
    // a balance cylinder and the forked arm that holds its pin
    turned(k, [.115, 1.14, -.2], [.115, .25, -.565], [[0, 0], [.05, 0], [.05, .34], [.066, .345], [.066, .985], [.058, 1], [0, 1]], { n: 16, hi: [4] }); flank(k, .215, [[-.13, .82], [-.24, .82], [-.475, .34], [-.44, .3], [-.38, .32]], .035, { b: .006 }); k.at(0, .375, -.51, () => lx(k, [[.17, .05], [.03, .175], [.03, .235], [0, .237]].slice(1), { n: 12 }))
  })
  // left: a plate behind the cheek, the gear case, the wheel with four openings, the guard, the foot rest
  panel(k, [[.3, 1.2, -.3], [.3, 1.2, -.44], [.3, 1.1, -.5], [.3, .58, -.5], [.3, .58, -.3]], { out: [1, 0, 0], th: .012 }); k.one(() => { for (const [y, z] of [[.62, -.34], [.62, -.46], [.8, -.4], [.8, -.34], [.72, -.46]]) k.at(.3015, y, z, () => lx(k, [[.011, 0], [0, .001]], { m: 'ink', n: 7 })) })
  k.at(0, .9, -.01, () => { lx(k, [[.125, .26], [.125, .31], [.115, .32], [.1, .36], [.055, .385], [.05, .4], [0, .402]], { n: 24, hi: [1, 3] }); k.one(() => ring(8, a => nut(k, [.315, Math.cos(a) * .108, Math.sin(a) * .108], [1, 0, 0], .01))) }); k.at(.345, .775, 0, () => { lz(k, [[0, -.27], [.045, -.265], [.055, -.24], [.055, -.14], [.04, -.13], [.04, .12], [0, .12]], { n: 14, hi: [2] }) }); k.at(.33, .78, .24, () => box(k, .1, .11, .16, { b: .012 }))
  k.at(.49, .77, .33, () => diskWheel(k, .195, 4, { g: 2.3, from: PI * .25, hole: .76 }), [0, -PI / 2, 0]); turned(k, [.47, .77, .33], [.3, .77, .33], [[.022, 0], [.022, .3], [.05, .34], [.05, 1]], { n: 14 }); beam(k, [.3, .8, .3], [.3, .88, .1], .06, .07, { b: .008 })
  { const C = [1.09, .15], R = .32, q = a => [.385, C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R], n = 10, a0 = -1.13, a1 = 1.13; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), m = (a + b) / 2; beam(k, q(a), q(b), .036, .01, { up: [0, Math.cos(m), Math.sin(m)], b: 0 }) } beam(k, [.34, .93, .13], [.382, 1.405, .15], .014, .034, { up: [1, 0, 0], b: 0 }); girder(k, [.3, 1.02, .12], [.384, C[0] + .13, C[1] + .29], [.02, .09], [.014, .035]); beam(k, [.27, 1.2, -.13], [.384, 1.22, -.14], .035, .012, { b: 0 }) }
  turned(k, [.25, .66, -.1], [.52, .63, .0], [[.03, 0], [.03, 1], [.022, 1.001], [.02, .9], [0, .9]], { n: 12 }); { const c = Math.cos(up), s = Math.sin(up), e = [.3, Y + .11 * c + .17 * s, Z + .17 * c - .11 * s]; rod(k, [[.33, 1.17, .1], e], .013, 'main', 7); k.at(...e, () => lx(k, [[0, -.06], [.022, -.06], [.022, .03], [0, .032]], { n: 10 })) }
  // right: the drum on the cheek, the sight on its post, the case of the gears with a small wheel, below it the wheel that turns the gun
  k.at(0, .99, .14, () => { lx(k, [[.07, -.27], [.07, -.36]].map(([r, x]) => [r, x]).reverse(), { n: 16 }); lx(k, [[0, -.475], [.1, -.475], [.115, -.46], [.115, -.37], [.1, -.355], [0, -.355]], { n: 22, hi: [1, 3] }) }); k.at(-.53, 0, .16, () => { ly(k, [[0, .74], [.05, .74], [.05, .84], [.07, .845], [.07, .87], [.045, .875], [.045, 1.0], [.05, 1.02], [.036, 1.05], [.036, 1.2], [.042, 1.205], [.042, 1.27], [0, 1.275]], { n: 14, hi: [3, 10] }); k.at(0, .85, .03, () => box(k, .17, .05, .24, { b: .01 })); k.at(.0, 1.2, .07, () => box(k, .075, .11, .12, { b: .01 })); k.at(0, 1.2, .131, () => { lz(k, [[.026, 0], [.026, .02], [.02, .022]], { n: 12 }); lz(k, [[.021, .02], [0, .021]], { m: 'glass', n: 12 }) }); rod(k, [[0, 1.24, -.03], [0, 1.24, -.1]], .018, 'ink', 9) })
  k.at(-.53, .84, .33, () => { box(k, .07, .16, .14, { b: .014 }); k.at(-.04, .07, .02, () => { lx(k, [[0, -.05], [.056, -.05], [.064, -.04], [.064, -.025], [.02, -.02], [.02, 0]], { n: 18, hi: [1] }) }); k.at(-.05, -.05, .05, () => lx(k, [[0, -.03], [.024, -.03], [.024, .02]], { n: 10, m: 'metal' })) }); beam(k, [-.27, .84, .05], [-.5, .84, .08], .08, .07, { b: .01 }); put(k, [-.3, .84, .0], [-1, 0, 0], () => { k.at(0, .13, 0, () => ly(k, [[0, 0], [.055, 0], [.06, .008], [.055, .016], [0, .016]], { n: 16 })); ly(k, [[.014, 0], [.014, .13]], { n: 8 }) })
  put(k, [-.58, .69, .24], unit([0, .8, .45]), () => { ly(k, [[0, -.02], [.03, -.018], [.035, -.004], [.088, -.004], [.1, -.012], [.108, 0], [.1, .012], [.088, .005], [.035, .005], [.03, .02], [0, .022]], { n: 20, hi: [5] }); k.one(() => ring(4, a => { for (const e of [1, -1]) k.at(Math.sin(a) * .06, e * .0056, Math.cos(a) * .06, () => k.at(0, 0, 0, () => ly(k, [[1, 0], [0, .0005 * e]], { m: 'ink', n: 9 }), [0, a, 0], [.025, 1, .017])) })) }); rod(k, [[-.58, .69, .24], [-.575, .78, .29]], .016, 'main', 8); rod(k, [[-.56, .78, .2], [-.56, .46, .2], [-.58, .4, .22], [-.86, .36, .28]], .017, 'main', 8)
  // the seat, a pan like that of a tractor, on its arm
  rod(k, [[-.25, .7, -.2], [-.4, .5, -.26], [-.7, .53, -.27]], .02, 'main', 8); k.at(-.72, .6, -.26, () => { ly(k, [[.022, -.1], [.022, .0]], { n: 9 }); husk(k, [-1, -.7, -.35, 0, .35, .7, 1].map(u => Array.from({ length: 7 }, (_, j) => { const v = j / 3 - 1, w = Math.sqrt(1 - u * u * .82) * .2; return [v * w, .015 + Math.abs(v) ** 2 * .035 + (u < 0 ? u * u * .09 : 0) + (1 - Math.abs(v)) * (u > .5 ? .03 : 0), u * .185] })), { mid: [0, 2, 0], th: .008, crease: 1 }) })
}
/** The gun of the 3-K, its trunnions at 0, +Z the muzzle: trough, clamps, the cylinder above, the toothed arc, and what runs back: tube and breech. Gives the place of the muzzle. */
export function gun29(k) {
  const B = .05
  bar(k, [[-.118, -.045], [-.118, -.105], [-.09, -.125], [.09, -.125], [.118, -.105], [.118, -.045]], -.02, 1.745, { b: .006 }); bar(k, [[-.088, -.12], [-.088, -.235], [.088, -.235], [.088, -.12]], .0, 1.7, { b: .006 }); k.at(0, -.17, 0, () => lz(k, [[.05, 1.69], [.05, 1.79], [.036, 1.81], [0, 1.812]], { n: 14, hi: [1] })); k.at(0, -.065, 1.752, () => box(k, .2, .05, .03, { b: .006 })); k.at(0, -.245, .72, () => box(k, .2, .016, .5, { b: 0 }))
  k.mirror(s => { dots(k, [.089, -.215, .5], [.089, -.215, 1.62], 9, [1, 0, 0], .01); k.at(.092, -.18, .5, () => box(k, .01, .09, .22, { b: 0 })); const y = s > 0 ? -.285 : -.27; rod(k, [[.115, y, .84], [.115, y + .012, 1.95]], .0125, 'main', 7); k.at(.115, y, .84, () => lx(k, [[0, -.03], [.032, -.03], [.032, .03], [0, .03]], { n: 12 })); k.at(.115, y + .012, 1.95, () => lx(k, [[0, -.014], [.02, -.014], [.02, .014], [0, .014]], { n: 10 })); k.at(.1, -.25, .84, () => box(k, .03, .05, .07, { b: .004 })); k.at(.11, -.25, 1.69, () => box(k, .025, .05, .04, { b: 0 })) })
  // the body between the cheeks, and the two clamps
  k.mirror(() => { flank(k, .17, [[.16, -.12], ...round([0, 0], .125, PI * .5, -PI * .5, 8), [-.14, -.16], [-.05, -.26], [.14, -.26]], .07, { b: .01 }); k.at(.15, .155, .1, () => box(k, .03, .03, .1, { b: .005 })); beam(k, [.16, .05, .12], [.24, .11, .17], .03, .02, { b: 0 }) }); k.at(0, -.19, .03, () => box(k, .3, .12, .24, { b: .015 })); lz(k, [[.095, -.12], [.125, -.11], [.125, .16], [.11, .17], [.095, .17]].map(([r, z]) => [r, z]), { n: 24, hi: [1] })
  const H = .255, clamp = (a, b, low) => { k.at(0, H, 0, () => lz(k, [[.073, a], [.084, a], [.088, a + .012], [.088, b - .012], [.084, b], [.073, b]], { n: 24, hi: [1] })); k.mirror(() => { for (const z of [a + .008, b - .008]) { beam(k, [.082, H - .02, z], [.126, B + .03, z], .05, .014, { up: [1, .4, 0], b: 0 }); beam(k, [.126, B + .04, z], [.126, low, z], .05, .014, { up: [1, 0, 0], b: 0 }) } const c = (a + b) / 2, l = b - a; beam(k, [.082, H - .03, c], [.112, B + .05, c], l - .02, .01, { up: [1, .3, 0], b: 0 }); if (l > .13) { k.at(.116, .055, c, () => box(k, .01, .05, l - .02, { b: 0 })); k.at(.116, low + .06, c, () => box(k, .01, .12, l - .02, { b: 0 })) } }) }; clamp(1.1, 1.27, -.25); clamp(.08, .2, .0)
  k.at(0, H, 0, () => { lz(k, [[0, .03], [.056, .03], [.06, .045], [.074, .05], [.074, 1.385], [.079, 1.39], [.079, 1.43], [.074, 1.435], [.072, 1.455], [.05, 1.468], [0, 1.47]], { n: 24, hi: [2, 5] }); k.one(() => ring(6, a => nut(k, [Math.cos(a) * .042, Math.sin(a) * .042, .031], [0, 0, -1], .008))) })
  // the toothed arc under the breech, with its two arms
  k.at(-.05, 0, 0, () => {
    const a0 = PI - .62, a1 = PI + .86, N = 26, q = (a, r) => [Math.sin(a) * r, Math.cos(a) * r], A = Array.from({ length: 13 }, (_, i) => lerp(a0, a1, i / 12)); flank(k, 0, [...A.map(a => q(a, .592)), ...A.slice().reverse().map((a, i) => q(a, .592 - .012 - .1 * Math.min(1, i / 5)))], .035, { b: 0 })
    k.one(() => { for (let i = 0; i < N; i++) { const a = lerp(a0, a1, (i + .5) / N), [z, y] = q(a, .588); k.at(0, y, z, () => brick(k, .035, .024, .014), [-(a - PI), 0, 0]) } }); for (const [a, z, y] of [[a0 + .1, .12, -.2], [PI + .3, -.1, -.2]]) { const [u, v] = q(a, .52); girder(k, [0, y, z], [0, v, u], [.03, .1], [.03, .06]) }
  })
  k.moving('recoil', [0, 0, 0], () => {
    k.at(0, B, 0, () => { lz(k, [[.087, -.29], [.087, 1.74], [.085, 1.745], [.077, 2.11], [.0745, 2.12], [.071, 2.124], [.057, 3.5], [.0565, 3.606], [.05, 3.612], [.0385, 3.612], [.038, 3.5]], { n: 26, hi: [7] }); lz(k, [[.039, 3.5], [0, 3.5]], { m: 'ink', n: 14 }) })
    // the block: open above and behind for the round, a wedge that drops down, the collar with the lug of the cylinder rod
    const top = .165, lo = -.145, W = .13, O = [[-W, -.07], [-W * .62, lo], [W * .62, lo], [W, -.07], [W, top - .035], [W - .03, top], [-W + .03, top], [-W, top - .035]]; bar(k, O, -.4, -.2, { b: .008 }); bar(k, [[-W, -.07], [-W * .62, lo], [W * .62, lo], [W, -.07], [W, top - .035], [W - .03, top], [.055, top], [.055, B - .01], ...round([0, B - .01], .055, PI / 2, PI * 1.5, 8), [-.055, B - .01], [-.055, top], [-W + .03, top], [-W, top - .035]], -.53, -.398, { b: 0 }); k.at(0, .03, -.402, () => box(k, .1, .2, .006, { m: 'metal', b: 0 })); k.at(0, B, -.406, () => lz(k, [[0, -.001], [.039, 0]], { m: 'ink', n: 14 }))
    k.at(0, B, 0, () => lz(k, [[.1, -.3], [.145, -.285], [.145, -.23], [.11, -.2], [.1, -.14]], { n: 24, hi: [1] })); k.at(0, top + .03, -.24, () => box(k, .1, .12, .05, { b: .01 })); k.at(0, H, 0, () => { lz(k, [[0, -.36], [.03, -.355], [.03, -.33], [.042, -.325], [.042, -.16], [.034, -.15], [0, -.15]], { n: 14, hi: [3] }); lz(k, [[.018, -.16], [.018, .035]], { n: 10, m: 'metal' }); lz(k, [[.03, -.03], [.03, .03]], { n: 6 }) })
    k.mirror(s => { beam(k, [.075, top + .012, -.3], [.078, top + .02, -.47], .024, .018, { b: .004 }); k.at(.13, .0, -.52, () => box(k, .006, .05, .01, { b: 0 })) }); k.at(-.135, -.055, -.42, () => { lx(k, [[0, -.05], [.03, -.05], [.034, -.04], [.034, .01]], { n: 14, hi: [1] }); beam(k, [-.03, 0, 0], [-.036, .185, -.07], .034, .016, { up: [1, 0, 0], b: .003 }); rod(k, [[-.04, .17, -.066], [-.095, .17, -.066]], .013, 'metal', 8) }); k.at(.135, -.02, -.4, () => { beam(k, [0, .1, .1], [.014, -.03, -.06], .035, .02, { up: [1, 0, 0], b: .003 }); lx(k, [[0, -.005], [.02, -.005], [.02, .02], [0, .021]], { n: 10 }) })
  })
  return [B, 3.612]
}
// 29-K of the Moscow anti-aircraft regiments in a street of Moscow on the way to the parade, late 1930s: sides up, legs along the frame, the barrel low over the cab. Plain green, the field for the number left white and empty.
models['su-29-k-yag-10'] = {
  family: 'su-29-k', real: true, paint: GREEN,
  build(rig) {
    const up = .34, foot = 1.0, [Y, Z] = T29; let end
    yagChassis(rig); rig.add('body', null, k => lean(k, () => real(k, () => k.at(0, 0, YF, () => { yagNose(k); yagCab(k); platform29(k); k.at(0, foot, YP, () => pedestal29(k)) }))))
    const tur = rig.node(null, [0, 0, (YF + YP) * M]); rig.add('turret', tur, k => lean(k, () => real(k, () => k.at(0, foot, 0, () => mount29(k, up)))))
    const g = rig.add('main', tur, k => lean(k, () => real(k, () => k.at(0, foot + Y, Z, () => { end = gun29(k) }, [-up, 0, 0]))))
    rig.main = { ...g, mouth: [[0, (foot + Y + Math.sin(up) * end[1] + Math.cos(up) * end[0]) * M, (Z + Math.cos(up) * end[1] - Math.sin(up) * end[0]) * M]] }; return { tur }
  },
}
