// The Maxim machine gun of the Red Army on its two small wheels, with its crew. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { M, beam, bow, box, brick, panel, pipe, put, real } from './rolling.js'
import { openCase, spare } from './de-grw-34.js'
import { dyed, face, flex, surf } from './people.js'
import { posed } from './us-mortar.js'
import { belt, flask, maskBag, maskBand, pilotka, riflePouches, sharovary, spade, ssh40, tunic43 } from './su-dress.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

/** How high the bore of the Maxim lies on its wheels, and where the crew takes hold: the wooden grips (x: how far each is from the middle), the mouth of the feed at the right, the muzzle. */
export const MAXIM = { y: .391, grip: [.052, .388, -.453], feed: [-.058, .408, -.084], muzzle: [0, .391, .587] }
/** The Maxim of 1910 as it was made from 1940 on, its bore at y = 0, its trunnion at z = 0: a fat jacket with broad flutes and a wide round lid on top for snow, a long deep receiver, a steel feed block, the slim cover of its spring at the left, two wooden grips. m: the paint, steel: the receiver, wood, bare: bright steel. ladder: the sight stands up. */
export function maxim(k, { m = 'rubber', steel = 'metal', wood = 'frame', bare = 'glass', ladder = true } = {}) {
  const Y = .027, F = .312
  // the jacket lies higher than the barrel: smooth at both ends, broad flutes between them
  const N = 14, prof = f => Array.from({ length: N }, (_, i) => [[.0, .0520], [.3, .0520], [.5, lerp(.0512, .0472, f)], [.8, lerp(.0512, .0472, f)]].map(([t, r]) => { const a = (i + t) / N * PI * 2; return [Math.sin(a) * r, Math.cos(a) * r] })).flat()
  k.at(0, Y, 0, () => {
    put(k, [0, 0, 0], [0, 0, 1], () => k.loft([{ y: .036, p: prof(0) }, { y: .062, p: prof(0) }, { y: .08, p: prof(1) }, { y: .462, p: prof(1) }, { y: .482, p: prof(0) }, { y: .53, p: prof(0) }], { m, soft: false, low: false }), [0, 1, 0])
    k.lathe([[.0525, .498], [.054, .5], [.054, .529], [.049, .533], [0, .533]], { axis: 'z', m, n: 20, hi: [2] }); k.lathe([[.0525, .03], [.0545, .032], [.0545, .044], [.0525, .046]], { axis: 'z', m, n: 20 })
    // on its front: the plug above the barrel, the short post of the sight; below the steam plug with a bit of chain
    k.at(0, .012, .533, () => { k.lathe([[.0135, 0], [.0135, .003], [0, .004]], { axis: 'z', m, n: 12 }); k.at(0, 0, .0045, () => brick(k, .02, .0035, .001, { m: 'ink' }), [0, 0, .4]) })
    k.at(0, .052, .512, () => { box(k, .024, .016, .026, { m, b: .003 }); k.at(0, .013, .0, () => brick(k, .005, .018, .012, { m: steel })) })
    for (const [x, z] of [[.02, .505], [.012, .452]]) k.at(x, -.05, z, () => k.lathe([[0, -.016], [.0095, -.014], [.0095, .004]], { m: steel, n: 8 })); pipe(k, [[.02, -.066, .505], [.018, -.092, .496], [.014, -.1, .475], [.012, -.084, .458], [.012, -.066, .452]], .0028, steel, 4)
    // the wide lid for snow on its raised seat, hinged at the left, held by a long strap of steel at the right
    k.at(0, 0, F, () => {
      k.loft([{ y: .034, p: Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2; return [Math.sin(a) * .036, Math.cos(a) * .07] }) }, { y: .048, p: Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2; return [Math.sin(a) * .036, Math.cos(a) * .05] }) }, { y: .061, p: Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2; return [Math.sin(a) * .044, Math.cos(a) * .044] }) }], { m, soft: true, low: false })
      k.at(0, .061, 0, () => k.lathe([[.0455, 0], [.047, .002], [.047, .007], [.043, .0095], [.034, .0095], [.031, .007], [0, .007]], { m, n: 18, hi: [2] })); for (const s of [1, -1]) k.at(.047, .064, s * .011, () => box(k, .016, .013, .008, { m, b: .002 })); pipe(k, [[.05, .064, -.018], [.05, .064, .018]], .004, steel, 6)
      const P = [[-.046, .067], [-.058, .064], [-.0615, .045], [-.0595, .015], [-.0585, -.006], [-.063, -.016]]; for (let i = 0; i + 1 < P.length; i++) beam(k, [P[i][0], P[i][1], 0], [P[i + 1][0], P[i + 1][1], 0], .02, .005, { m, up: [1, .3, 0], b: .001 })
    })
  })
  // the muzzle: a drum with round holes, then a slimmer cone
  k.lathe([[.018, .53], [.0195, .533], [.0195, .552], [.0165, .556], [.0155, .562], [.0148, .584], [.012, .587], [.007, .587]], { axis: 'z', m: bare, n: 16, hi: [3] }); k.lathe([[.0072, .5872], [0, .583]], { axis: 'z', m: 'ink', n: 10 }); k.one(() => ring(8, a => k.at(Math.sin(a) * .0197, Math.cos(a) * .0197, .5425, () => put(k, [0, 0, 0], [Math.sin(a), Math.cos(a), 0], () => k.lathe([[.0036, 0], [0, .0004]], { m: 'ink', n: 6 })))))
  // the receiver: a deep slab, its lid a little wider, rivets along its lower edge
  k.at(0, -.0125, -.198, () => box(k, .07, .153, .456, { m: steel, b: .006 })); k.at(0, .067, -.3, () => box(k, .066, .012, .25, { m: steel, b: .003 })); k.at(0, .066, -.09, () => box(k, .062, .01, .16, { m: steel, b: .003 })); k.at(0, .072, -.415, () => box(k, .05, .012, .03, { m: steel, b: .003 }))
  k.one(() => { for (const s of [1, -1]) for (const z of [-.05, -.13, -.21, -.29, -.37, -.415]) put(k, [s * .035, -.078, z], [s, 0, 0], () => k.lathe([[.004, 0], [.003, .002], [0, .002]], { m: bare, n: 5 })) })
  // the feed block shows bright on both sides, longer at the right where the belt goes in
  for (const [s, z, w, y, h] of [[1, -.076, .084, .039, .046], [-1, -.084, .097, .018, .062]]) put(k, [s * .036, y, z], [s, 0, 0], () => { k.plate(rect(w, h, .012), .012, { m: bare, b: .003 }); k.at(0, .0125, .004, () => k.plate(rect(w * .52, h * .42, .003), .0008, { m: 'ink', b: 0 })) }, [0, 1, 0])
  // left: the pressed cover of the spring, narrow in front, wide and round behind
  put(k, [.034, 0, 0], [1, 0, 0], () => { const A = t => Array.from({ length: 11 }, (_, i) => { const a = lerp(-.62, PI + .62, i / 10); return [-.327 - Math.sin(a) * .034 * t, .001 + Math.cos(a) * .034 * t] }), line = t => [[.012, .009 * t - .006], [-.14, .012 * t - .005], [-.25, .02 * t - .002], ...A(t), [-.25, -.02 * t - .004], [-.14, -.016 * t - .005], [.012, -.016 * t - .006]].map(([z, y]) => [-y, z]); k.loft([{ y: 0, p: line(1) }, { y: .014, p: line(1) }, { y: .021, p: line(.72) }], { m }) }, [0, 0, 1])
  // right: the crank with its round knob, bent like a fish, and the disc it strikes
  k.at(-.035, -.01, -.375, () => k.lathe([[0, -.02], [.009, -.02], [.014, -.013], [.014, 0]], { axis: 'x', m: steel, n: 12 })); put(k, [-.041, 0, 0], [-1, 0, 0], () => { const C = [[-.363, -.034], [-.35, -.012], [-.336, -.0], [-.318, -.001], [-.3, .004], [-.287, .018], [-.272, .037], [-.26, .034], [-.268, .018], [-.283, -.004], [-.305, -.02], [-.325, -.024], [-.345, -.024]]; k.loft([{ y: 0, p: C.map(([z, y]) => [y, z]) }, { y: .008, p: C.map(([z, y]) => [y, z]) }], { m: steel }) }, [0, 0, 1])
  k.at(-.049, -.011, -.327, () => k.lathe([[0, -.012], [.01, -.012], [.0125, -.008], [.0125, .008]], { axis: 'x', m: steel, n: 12 })); k.at(-.049, .031, -.267, () => k.lathe([[0, -.03], [.0085, -.028], [.0105, -.018], [.008, -.004], [.006, .002]], { axis: 'x', m: steel, n: 10 }))
  // behind: the back plate, an arm above and below, two grips of ribbed wood, the thumb piece between them
  k.at(0, -.01, -.43, () => box(k, .072, .15, .012, { m: steel, b: .003 })); for (const y of [.052, -.078]) { beam(k, [0, y, -.428], [0, y, -.452], .05, .012, { m: steel }); pipe(k, [[-.052, y, -.455], [-.03, y, -.446], [.03, y, -.446], [.052, y, -.455]], .0075, steel, 6) }
  for (const s of [1, -1]) k.at(s * .052, -.005, -.455, () => { k.lathe([[0, -.076], [.0165, -.076], [.0165, -.067], [.0145, -.065]], { m: steel, n: 9 }); k.lathe([[.0145, -.064], [.018, -.035], [.0185, .01], [.0155, .05]], { m: wood, n: 9, soft: true }); k.lathe([[.0155, .051], [.018, .053], [.0185, .06], [.012, .064], [0, .064]], { m: steel, n: 9 }) }); k.at(0, .012, -.442, () => { box(k, .02, .075, .012, { m: steel, b: .003 }); k.at(0, .02, -.012, () => box(k, .05, .022, .01, { m: steel, b: .003 })) })
  // the sight on its base: a ladder that stands up to shoot, with a slide and the wheel for wind
  k.at(0, .073, -.312, () => { box(k, .036, .014, .06, { m: steel, b: .003 }); const up = () => { for (const s of [1, -1]) k.at(s * .0145, .056, 0, () => brick(k, .005, .11, .007, { m: steel })); k.at(0, .112, 0, () => brick(k, .034, .008, .008, { m: steel })); k.at(0, .05, -.001, () => { box(k, .042, .018, .014, { m: steel, b: .003 }); k.at(.022, 0, 0, () => k.lathe([[.0095, 0], [.0095, .011], [0, .012]], { axis: 'x', m: steel, n: 9 })) }) }; if (ladder) k.at(0, .004, -.012, up); else k.at(0, .012, .02, up, [PI / 2, 0, 0]) })
}
/** A wheel with thick spokes around the X axis, its middle at 0, its outer face at +X. r, w: over the tyre, rim: how thick the ring is, n: spokes, hub: its radius, end: how far the axle stands out. m: paint, tyre: worn steel. */
export function castWheel(k, { r = .1455, w = .044, rim = .021, n = 8, hub = .044, end = .05, m = 'rubber', tyre = 'metal' } = {}) {
  const a = r - .0035, i = r - rim; k.lathe([[i, -w / 2 + .004], [a - .004, -w / 2], [a, -w / 2 + .002], [a, w / 2 - .002], [a - .004, w / 2], [i, w / 2 - .004], [i, -w / 2 + .004]], { axis: 'x', m, n: 24 }); k.lathe([[a, -w / 2 + .003], [r, -w / 2 + .004], [r, w / 2 - .004], [a, w / 2 - .003]], { axis: 'x', m: tyre, n: 24 })
  k.one(() => ring(n, t => k.at(0, 0, 0, () => k.loft([{ y: hub * .8, p: rect(.026, .036) }, { y: hub + .012, p: rect(.02, .021) }, { y: i - .014, p: rect(.018, .016) }, { y: i + .002, p: rect(.024, .028) }], { m, top: false, low: false }), [t, 0, 0])))
  k.lathe([[0, -w * .5], [hub * .55, -w * .5], [hub, -.013], [hub, .013], [hub * .6, .017], [hub * .5, w * .62], [hub * .32, w * .66], [.0115, w * .66], [.0115, end], [0, end + .002]], { axis: 'x', m, n: 12, hi: [2] }); k.one(() => ring(4, t => k.at(.015, Math.cos(t) * hub * .78, Math.sin(t) * hub * .78, () => k.lathe([[.0055, 0], [.004, .003], [0, .003]], { axis: 'x', m, n: 6 })), .4))
}
/** The mount of Sokolov on the ground: two wheels, two arched rails that ride on the axle, the round turntable with a fork for the gun, the screw below the receiver, the long loop of the trail, the shield. m: its paint, steel: bare parts. shield: false for none. */
export function sokolov(k, { m = 'rubber', steel = 'metal', shield = true, y = MAXIM.y } = {}) {
  const P = y - .06, A = [.164, .1455]
  for (const s of [1, -1]) k.at(s * .24, A[1], A[0], () => castWheel(k, { m, tyre: steel }), [0, s > 0 ? 0 : PI, 0]); k.at(0, A[1], A[0], () => k.lathe([[0, -.22], [.012, -.22], [.012, -.15], [.0155, -.146], [.0155, .146], [.012, .15], [.012, .22], [0, .22]], { axis: 'x', m, n: 6 }))
  // the rails: from the hinge of the trail up in a bow over the axle and down in front of it
  const R = (d, n = 9) => bow([.075, .032], .19 - d, -.62, 1.22, n), rail = [[-.166, .062], ...[[-.158, .1]], ...R(0), ...R(.034).reverse(), [-.118, .092], [-.13, .062], [-.148, .054]]
  for (const s of [1, -1]) k.at(s * .133, 0, 0, () => {
    fin(k, rail, .017, { m, b: .002 }); k.one(() => { const Q = bow([.075, .032], .19, .42, 1.2, 5); for (let i = 0; i < 5; i++) beam(k, [0, Q[i][1] + .002, Q[i][0]], [0, Q[i + 1][1] + .002, Q[i + 1][0]], .012, .005, { m: steel, b: 0 }) })
    // the clamp on the axle, the hinge with its nut, a few holes and a bolt in the rail
    k.at(0, .158, A[0], () => box(k, .03, .034, .036, { m, b: .004 })); k.at(0, .079, -.146, () => k.lathe([[0, -.02], [.021, -.02], [.021, .02], [0, .02]], { axis: 'x', m, n: 10 })); k.at(s * .018, .079, -.146, () => k.lathe([[.012, -.01 * s], [.012, .01], [0, .012]].map(([r, x]) => [r, x]), { axis: 'x', m: steel, n: 6 }))
    k.at(s * .0088, .125, -.105, () => put(k, [0, 0, 0], [s, 0, 0], () => k.lathe([[.0095, 0], [.0095, .009], [.005, .012], [.005, .017], [0, .018]], { m: steel, n: 6 }))); k.one(() => { for (const t of [-.32, -.05]) put(k, [s * .0088, .032 + Math.cos(t) * .176, .075 + Math.sin(t) * .176], [s, 0, 0], () => k.lathe([[.0055, 0], [0, .0005]], { m: 'ink', n: 7 })) })
  })
  // the table between them and the turntable on it
  k.at(0, .205, .012, () => box(k, .25, .026, .25, { m, b: .004 })); k.at(0, .178, -.1, () => box(k, .245, .06, .012, { m, b: .003 })); k.at(0, 0, .006, () => { k.lathe([[.112, .216], [.119, .219], [.119, .234], [.113, .239], [.1, .239], [.097, .236], [0, .236]], { m, n: 28, hi: [2] }) }); k.at(-.075, .228, -.118, () => { pipe(k, [[0, 0, .01], [0, 0, -.018], [0, .03, -.03]], .0045, steel, 6) })
  // the fork: two cheeks from the trunnion down to the table and back to the screw
  const cheek = [[.0, P + .019], [.013, P + .013], [.022, P - .006], [.045, P - .045], [.082, .24], [.082, .234], [-.1, .234], [-.128, .243], [-.16, .228], [-.182, .196], [-.2, .196], [-.206, .216], [-.196, .236], [-.176, .262], [-.15, .287], [-.13, .295], [-.055, .294], [-.028, .305], [-.014, P + .013]]
  for (const s of [1, -1]) { k.at(s * .045, 0, 0, () => fin(k, cheek, .009, { m, b: .0015 })); k.at(s * .0505, P, 0, () => put(k, [0, 0, 0], [s, 0, 0], () => k.lathe([[.0195, -.012], [.0195, .004], [.014, .006], [.0135, .024], [0, .025]], { m, n: 14 }))); k.at(s * .0505, .214, -.193, () => put(k, [0, 0, 0], [s, 0, 0], () => k.lathe([[.0165, -.004], [.0165, .006], [.011, .008], [.011, .016], [0, .017]], { m: steel, n: 8 }))) }
  k.at(0, .27, .0, () => fin(k, [[-.1, -.034], [.06, -.034], [.03, -.012], [-.02, .008], [-.08, -.0]], .07, { m, b: .002 })); pipe(k, [[-.075, P, 0], [-.092, P, 0], [-.096, P - .045, .004]], .006, steel, 6)
  // the screw with its spring under the receiver, the links that carry it, the loops of the clamps
  const T = [0, y - .092, -.27], B = [0, y - .19, -.25], D = unit(sub(B, T)); k.at(0, y - .096, -.268, () => { box(k, .034, .016, .034, { m: steel, b: .003 }); pipe(k, [[-.032, -.006, .002], [.032, -.006, .002]], .0055, steel, 6) })
  put(k, B, D.map(v => -v), () => { const L = [[0, -.026], [.02, -.026], [.021, -.022], [.021, -.014], [.01, -.012], [.01, .012]]; for (let i = 0; i < 6; i++) L.push([.0135, .016 + i * .011], [.0092, .0215 + i * .011]); L.push([.0165, .084], [.0165, .092], [.007, .094], [.007, .11], [0, .11]); k.lathe(L, { m: steel, n: 8 }) })
  for (const s of [1, -1]) { beam(k, [s * .03, .205, -.192], [s * .026, y - .188, -.25], .008, .024, { m: steel }); const x = s * .062; pipe(k, [[x, .222, -.186], [x, .196, -.166], [x, .168, -.15], [x, .158, -.158], [x, .172, -.176], [x, .2, -.196]], .0042, steel, 5) } pipe(k, [[-.058, .214, -.193], [-.07, .218, -.196], [-.074, .262, -.226]], .006, steel, 6)
  // the trail: a strong socket on each hinge, one long loop of tube that ends on the ground
  const L = [[.133, .076, -.166], [.131, .068, -.25], [.127, .05, -.45], [.123, .038, -.6], [.108, .031, -.68], [.07, .028, -.724], [0, .027, -.732]], loop = [...L, ...L.slice(0, -1).reverse().map(([x, a, z]) => [-x, a, z])]
  pipe(k, loop, .0145, m, 8); for (const s of [1, -1]) { const a = [s * .133, .079, -.15], b = [s * .131, .069, -.25]; put(k, a, sub(b, a), () => k.lathe([[.017, .004], [.021, .012], [.0185, .07], [.0178, .095], [.0145, .1]], { m, n: 11 })) }
  k.at(0, .028, -.728, () => { box(k, .056, .04, .022, { m, b: .004 }); k.at(0, -.012, -.014, () => k.loft([{ y: -.014, p: rect(.02, .008) }, { y: .012, p: rect(.05, .02) }], { m })) })
  if (shield) maximShield(k, { m, steel, y })
}
/** Its shield: 50 by 40 cm, a high round head that falls away at the right so that the loader can see, the long slot of the sight above the jacket, the lower edge bent forward. */
export function maximShield(k, { m = 'rubber', steel = 'metal', y = MAXIM.y } = {}) {
  const S = [[.088, 0], [.207, 0], [.207, .027], [.237, .031], [.2365, .16], [.232, .2], [.219, .232], [.2, .264], [.172, .294], [.138, .317], [.1, .332], [.06, .34], [-.032, .34], [-.075, .336], [-.106, .323], [-.13, .303], [-.146, .278], [-.158, .252], [-.172, .23], [-.19, .213], [-.215, .197], [-.245, .183], [-.267, .14], [-.267, .031], [-.239, .029], [-.239, 0], [-.088, 0], [-.071, .035], [-.066, .08], [-.066, .118], [-.053, .15], [-.023, .168], [-.023, .24], [.023, .24], [.023, .168], [.053, .15], [.066, .118], [.066, .08], [.071, .035]], h0 = y - .085, tip = .108
  k.at(0, h0, .037, () => {
    panel(k, S.map(([x, q]) => [x, q, 0]), { out: [0, 0, 1], th: .0075, m, hi: [6, 7, 8, 9, 10, 11, 12, 13, 14], edge: .006 })
    for (const [a, b] of [[.088, .207], [-.239, -.088]]) panel(k, [[a, .001, 0], [b, .001, 0], [b, -.03, .024], [b - .012, -.046, .036], [a + .012, -.046, .036], [a, -.03, .024]], { out: [0, .6, 1], th: .0075, m })
    k.at(0, .163, .006, () => box(k, .086, .013, .012, { m, b: .002 })); for (const s of [1, -1]) k.at(s * .09, .022, .002, () => { k.at(0, 0, .003, () => box(k, .05, .03, .006, { m, b: .002 })); k.lathe([[.0115, .005], [.0115, .014], [0, .015]], { axis: 'z', m, n: 6 }) })
  }, [-tip, 0, 0])
  for (const s of [1, -1]) beam(k, [s * .068, h0 + .022, .034], [s * .062, y - .06, -.006], .008, .026, { m })
}

// ================================================================ the belt
/** A way through the places P, smooth. */
const along = (P, t) => { const s = Math.max(0, Math.min(1, t)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/** One cartridge of the long rifle round along +Z: its foot and its tip come out of the cloth, what the cloth hides is left plain. */
const round = (k, brass) => k.lathe([[0, -.038], [.0072, -.038], [.0082, .018], [.0048, .03], [.0036, .038], [0, .046]], { axis: 'z', m: brass, n: 5 })
/** The woven belt of the Maxim through the places P, the cartridges across it: two layers of canvas with a cartridge in each loop, so that from above and from below one sees cloth with a row of brass feet and tips on both sides. In metres. m: the cloth, ahead: where the tips point. */
export function wovenBelt(k, P, { m = 'trim', brass = 'glass', ahead = [0, 0, 1], w = .044, step = .0235 } = {}) {
  let l = 0; for (let i = 1; i <= 30; i++) l += Math.hypot(...sub(along(P, i / 30), along(P, (i - 1) / 30))); const n = Math.round(l / step), at = t => { const d = unit(sub(along(P, t + .02), along(P, t - .02))), y = unit(cross(d, ahead)); return { p: along(P, t), y, z: unit(cross(y, d)) } }
  k.one(() => { for (let i = 0; i < n; i++) { const { p, y, z } = at((i + .5) / n); put(k, p, z, () => k.at(0, 0, 0, () => round(k, brass), [-PI / 2, 0, 0]), y) } })
  for (const s of [1, -1]) surf(k, (p, q) => { const t = p, { p: c, y, z } = at(t), h = .0022 + .0076 * Math.abs(Math.sin(t * n * PI)) ** .7; return c.map((v, j) => v + y[j] * h * s + z[j] * ((q - .5) * w * s - .003)) }, { m, ps: n * 4, qs: 1, id: 41 })
}
/** The same belt folded in its box, one layer of it seen from above: w wide. */
export const wovenLayer = (k, w, { m = 'trim', brass = 'glass' } = {}) => { const n = Math.round(w / .0235); k.at(0, -.004, 0, () => brick(k, w, .008, .044, { m })); k.one(() => { for (let i = 0; i < n; i++) k.at((i + .5 - n / 2) * w / n, .006, 0, () => round(k, brass)) }); surf(k, (p, q) => [(p - .5) * w, .0082 + .0076 * Math.abs(Math.sin(p * n * PI)) ** .7, (.5 - q) * .044 - .003], { m, ps: n * 4, qs: 1 }) }

// ================================================================ the crew
/** Draws fn in metres with the red of stars and edges in trim, which stands still (glow blinks), and the pale linen of collars and belts in the light tone of panel. */
export const inRed = (k, fn) => real(k, () => dyed(k, { glow: ['trim'], trim: ['panel', true] }, fn))
/** Trousers that are drawn a little slimmer at the seat and the hip than the coat falls over them: on a man who squats their corners would come through the cloth. */
const slim = L => { const in2 = (k, f, fn) => { let S; flex(k, Object.assign(([x, y, z]) => [x * f(y), y, z * f(y)], { turn: (p, n) => n }), () => { S = fn() }); return S }; return { ...L, seat: k => in2(k, () => .93, () => L.seat(k)), thigh: (k, a, s) => in2(k, y => lerp(.88, 1, Math.max(0, Math.min(1, (-.25 - y) / .7))), () => L.thigh(k, a, s)) } }
/** What a Soviet man of a weapon crew wears, to give to posed() with a posture. coat, legsOf: from su-dress.js. hat(k): after the face. who, beard, hair, eyes: his face. on: [[piece, options]...] what hangs on the belt, web: his belt is of canvas. extra(k, S): on the chest, back(k, S): on the back. */
export const ivan = ({ who = 'a', beard = .5, hair = 'frame', eyes = 0, tired, coat = tunic43(), legsOf = sharovary(), hat = pilotka, web = null, on = [], extra, back, ...posture }) => ({
  coat, legsOf: slim(legsOf), head(k) { face(k, { who, beard, hair, look: eyes, ...(tired === undefined ? {} : { tired }) }); hat(k) }, belt(k, S) { belt(k, S, { web }); for (const [f, o] of on) f(k, S, o) }, chest: extra, back, ...posture,
})
/** The green steel box for one belt of 250 rounds: long and flat, two raised ribs on each side, a strap of leather over it. Closed, standing along X, its foot at 0. */
export const maximBox = (k, { m = 'rubber', strap = 'frame', steel = 'metal' } = {}) => {
  k.at(0, .108, 0, () => { box(k, .29, .216, .1, { m, b: .007 }); k.at(0, .1, 0, () => box(k, .298, .02, .108, { m, b: .004 })); for (const s of [1, -1]) { k.at(0, -.01, s * .0505, () => { for (const y of [.055, -.055]) k.at(0, y, 0, () => box(k, .25, .014, .006, { m, b: .002 })) }); k.at(s * .147, .045, 0, () => box(k, .008, .07, .034, { m: steel, b: .002 })) } })
  k.at(0, .216, 0, () => { const P = [[-.12, .004], [-.085, .022], [-.03, .034], [.03, .034], [.085, .022], [.12, .004]]; for (let i = 0; i < 5; i++) beam(k, [P[i][0], P[i][1], 0], [P[i + 1][0], P[i + 1][1], 0], .024, .005, { m: strap, up: [0, 0, 1], b: 0 }); for (const s of [1, -1]) k.at(s * .12, .004, 0, () => box(k, .014, .008, .034, { m: steel, b: .001 })) })
}

// The Maxim of 1910 as it left the works from 1940 on, in a rifle regiment near Kursk in July 1943: a fat jacket with broad flutes and a wide round lid for snow, on two small wheels with thick spokes, a shield with one shoulder cut away, the loop of the trail behind. The gunner lies behind it in the helmet with a hand on each wooden grip; the loader in the side cap kneels low at its right and lets the woven belt run over his hands from the green box.
models['su-maxim-m1910'] = {
  family: 'su-maxim', real: true, paint: { main: '#978a5f', panel: '#6f6b48', trim: '#86142a', frame: '#6b3f26', metal: '#34342f', rubber: '#5a6137', glow: '#86142a', accent: '#d8a581', ink: '#15120f', glass: '#c4a04e', calm: true },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = MAXIM, BOX = [-.43, 0, .02], g = rig.add('main', tur, k => inRed(k, () => {
      sokolov(spare(k)); k.at(0, W.y, 0, () => dyed(k, { trim: ['metal', true] }, () => maxim(k, { bare: 'trim' }))); wovenBelt(k, [W.feed, [-.13, .4, -.08], [-.2, .375, -.07], [-.29, .33, -.045], [-.37, .27, -.01], [BOX[0], .19, BOX[2]]])
    }))
    rig.add('turret', tur, k => inRed(k, () => posed(k, ivan({
      who: 'b', beard: .7, hat: ssh40, coat: tunic43({ white: 'trim', stud: 'panel', long: 1.44 }), on: [[maskBag, { at: .3 }], [flask, { at: -.3 }]], extra(k, S) { maskBand(k, S) },
      at: [0, .14, -1.37], tip: 1.4, lean: .9, nod: .0, look: 0,
      legs: [{ at: [.36, .085, -2.14], knee: [1, -.1, 0], toe: [.75, -.12, -1], up: [0, -1, 0] }, { at: [-.3, .085, -2.18], knee: [-1, -.1, .1], toe: [-.6, -.12, -1], up: [0, -1, 0] }],
      arms: [1, -1].map(s => ({ at: [s * W.grip[0], .37, -.456], bar: [0, 1, -.41], on: [s * .22, .06, -.92], r: 1.75 })),
    }))))
    rig.add('body', tur, k => inRed(k, () => {
      posed(k, ivan({
        who: 'c', beard: .4, coat: tunic43({ white: 'trim', stud: 'panel' }), web: 'panel', on: [[riflePouches, {}], [spade, { at: -.33 }]],
        at: [-.78, .28, -.64], turn: .62, tip: .35, lean: 1.0, look: .75, nod: .2,
        legs: [{ foot: [-.52, -.3], way: [.45, 1], knee: [.0, 1, .8] }, { down: [-.1, 1], shin: [.1, -1], dug: true }],
        arms: [{ at: [-.21, .368, -.075], bar: [-.7, .1, .75], elbow: [.4, -1, -.3], r: 1.7 }, { at: [-.36, .28, -.035], bar: [-.4, .1, .9], elbow: [-.7, -1, -.1], r: 1.7 }],
      }))
      k.at(...BOX, () => openCase(k, .29, .205, .1, { m: 'rubber', inner: 'metal', lid: 2.1, lidH: .02, th: .007, inside: q => { q.at(0, .168, -.003, () => wovenLayer(q, .26)); q.at(-.06, .184, -.003, () => wovenLayer(q, .12), [0, .06, .03]) } }), [0, .1, 0]); k.at(-.86, 0, .16, () => maximBox(k), [0, .35, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
