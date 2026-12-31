// The 40 mm Bofors of Britain, ready to fire: its cross of girders on four jacks, the gun up, the crew away. All in metres inside real(); +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { oval, rect } from '../../shape.js'
import { lerp } from '../../forms.js'
import { bar, begin, flank, seat, strap } from './uk-gun-17pdr.js'
import { M, beam, bent, box, brick, gunTube, panel, put, real, roll } from './rolling.js'

export const models = {}
// a round bar through points: a straight one in one piece, a bent one in few steps, for there are many here
const pipe = (k, pts, r, m = 'main', n = 6) => k.tube(pts, r, { m, n, step: pts.length < 3 ? 1 : 2 })
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A flat cone with its foot at y = 0: the head of a rivet or a bolt, or (h small, m ink) a round hole. It has n triangles, half of what a turned one has. */
export const stud = (k, r, h, n = 5, m = 'main') => { begin(k, m); const l = Math.hypot(r, h), p = a => [Math.sin(a) * r, 0, Math.cos(a) * r], q = a => [Math.sin(a) * h / l, r / l, Math.cos(a) * h / l]; ring(n, a => { const b = a + PI * 2 / n; k.tri(p(a), p(b), [0, h, 0], [q(a), q(b), q((a + b) / 2)]) }) }
/** A row of such heads from a to b on a surface that looks along n. */
export const rivets = (k, a, b, count, n, r = .016, m = 'main') => k.one(() => { for (let i = 0; i < count; i++) put(k, a.map((x, j) => lerp(x, b[j], count > 1 ? i / (count - 1) : 0)), n, () => stud(k, r, r * .75, 5, m)) })
/** British olive drab; trim is the brass of the rounds. */
export const BOFORS = { main: '#666b4a', frame: '#3f4137', trim: '#c79b46', panel: '#8c4a30', metal: '#8b8879', rubber: '#353433', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

/** Its wheel: a road tyre on a plain dished disc with a ring of nuts and a round cap. */
export function wheel40(k, r, w) {
  const h = w / 2, q = r * .63, lx = (p, o) => k.lathe(p, { axis: 'x', n: 18, m: 'main', ...o })
  lx([[r * .6, -h * .7], [r * .76, -h * .97], [r * .9, -h * .92], [r * .99, -h * .6], [r * .99, h * .6], [r * .9, h * .92], [r * .76, h * .97], [r * .6, h * .7]], { m: 'rubber', n: 24, soft: true }); for (const x of [-.24, .24]) lx([[r * .994, h * (x - .07)], [r * .994, h * (x + .07)]], { m: 'ink', n: 24 })
  k.one(() => ring(20, a => { for (const s of [1, -1]) k.at(s * h * .8, Math.cos(a) * r * .955, Math.sin(a) * r * .955, () => brick(k, h * .3, r * .05, r * .12, { m: 'rubber', low: false }), [a, 0, s * -.75]) }))
  lx([[0, -h * .5], [q, -h * .74]], { m: 'frame' }); lx([[q, h * .55], [q * 1.03, h * .8], [q * .96, h * .86], [q * .88, h * .7], [q * .84, h * .22], [q * .5, h * .5], [q * .44, h * .42], [q * .3, h * .44], [q * .26, h * .96], [0, h * 1.02]], { hi: [1, 8] })
  k.one(() => { ring(5, a => k.at(h * .43, Math.cos(a) * q * .37, Math.sin(a) * q * .37, () => k.lathe([[r * .036, 0], [r * .034, r * .045], [0, r * .05]], { axis: 'x', n: 5, m: 'metal' }))); ring(6, a => k.at(h * .37, 0, 0, () => k.at(0, q * .68, 0, () => lx([[1, 0], [0, 0]], { m: 'ink', n: 7 }), [0, 0, -.18], [1, q * .075, q * .15]), [a, 0, 0]), .3) })
}
/** A jack at the end of a girder: a tall tube with its screw, a round foot with holes flat on the ground, a crank on its head. h: how high it stands. turn: which way the crank looks. */
export function jack(k, { h = .98, turn = 0 } = {}) {
  k.lathe([[0, .03], [.05, .03], [.05, .3], [.068, .3], [.068, h - .1], [.08, h - .09], [.08, h - .03], [.05, h], [.03, h + .002], [.03, h + .05], [0, h + .052]], { m: 'main', n: 12, hi: [4, 7] }); k.lathe([[.2, 0], [.2, .022], [.185, .032], [.085, .032], [.05, .08]], { m: 'main', n: 16, hi: [1] })
  k.one(() => ring(6, a => k.at(Math.sin(a) * .138, .033, Math.cos(a) * .138, () => stud(k, .027, .003, 7, 'ink'))))
  k.at(0, h - .16, 0, () => { pipe(k, [[0, 0, .06], [0, 0, .15], [0, .05, .17], [0, .13, .17]], .014, 'metal'); k.at(0, .12, .17, () => k.lathe([[0, 0], [.02, .004], [.02, .086], [0, .09]], { m: 'rubber', n: 6 })) }, [0, turn, 0])
}
/** One arm of the cross along +Z, from the hub to its jack: a riveted box girder that gets lower outwards, l long. side: an arm that folds up, with its hinge and lock. */
export function girder(k, l, { side = false } = {}) {
  flank(k, 0, [[.3, .41], [.3, .7], [l * .55, .69], [l, .66], [l, .44], [l * .55, .42]], .22, { b: .012 }); for (const s of [1, -1]) { rivets(k, [s * .11, .655, .5], [s * .11, .635, l - .12], 5, [s, 0, 0], .014); rivets(k, [s * .11, .455, .5], [s * .11, .47, l - .12], 5, [s, 0, 0], .014); k.at(s * .112, .56, l - .3, () => k.lathe([[.045, 0], [.045, .01], [.02, .012]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'main', n: 12 })) }
  if (side) { k.at(0, .555, .62, () => box(k, .27, .33, .07, { b: .012 })); for (const s of [1, -1]) k.at(s * .14, .555, .62, () => k.lathe([[.03, -.17], [.03, .17], [0, .17]], { m: 'main', n: 10 })); k.at(0, .73, .62, () => box(k, .12, .05, .16, { b: .01 })) }
  k.at(0, .55, l + .02, () => box(k, .2, .24, .1, { b: .014 })); k.at(0, 0, l + .1, () => jack(k, { turn: side ? PI / 2 : PI / 2 }))
}
/** The cross on the ground: the hub under the gun, two long arms with the axles beyond their jacks, two arms to the sides. The wheels are swung up clear of the ground, the gun stands on its jacks alone. */
export function cross40(k, { l = 1.86, wide = 1.62, axle = 2.38, half = .8 } = {}) {
  k.at(0, .4, 0, () => k.loft([{ y: 0, p: rect(.62, .84, .16) }, { y: .02, p: rect(.66, .88, .17) }, { y: .3, p: rect(.66, .88, .17) }, { y: .32, p: rect(.62, .84, .16), hi: true }], { m: 'main' })); k.lathe([[.48, .7], [.5, .71], [.5, .75], [.47, .765], [0, .765]], { m: 'main', n: 28, hi: [2] }); k.one(() => ring(10, a => k.at(Math.sin(a) * .485, .764, Math.cos(a) * .485, () => stud(k, .014, .012))))
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    girder(k, l); const z = axle
    // the axle with its swinging arms, brake drums at the wheels
    k.at(-half + .12, .64, z, () => k.rod(.04, half * 2 - .24, { axis: 'x', m: 'main', n: 10 })); k.at(0, .5, l + .22, () => box(k, .3, .2, .14, { b: .016 })); for (const q of [1, -1]) { beam(k, [q * .12, .5, l + .2], [q * .2, .64, z], .06, .1); beam(k, [q * .16, .5, l + .22], [q * .5, .62, z], .04, .05); k.at(q * (half - .12), .64, z, () => k.lathe([[0, -.03], [.12, -.03], [.13, -.01], [.13, .05], [0, .05]].map(([r, x]) => [r, x * q]), { axis: 'x', m: 'main', n: 14 })) }
    if (s < 0) { beam(k, [0, .64, z - .02], [0, .6, z + .26], .08, .07); k.at(0, .59, z + .33, () => k.lathe([[.045, -.02], [.08, -.02], [.08, .02], [.045, .02], [.045, -.02]], { m: 'metal', n: 14 })) } else { for (const q of [.09, -.09]) { k.at(q, .73, l - .14, () => box(k, .04, .1, .1, { b: .006 })); pipe(k, [[q, .755, l - .14], [q * .8, .75, l - .66], [q * .45, .77, l - .82]], .02) } for (const t of [.3, .56]) k.at(-.08, .752, l - .14 - t, () => k.rod(.013, .16, { axis: 'x', m: 'main', n: 6 })); k.at(0, .775, l - .86, () => box(k, .12, .05, .06, { b: .01 })) } // the lock of the barrel, folded down on the front arm
  }, [0, s > 0 ? 0 : PI, 0])
  for (const s of [1, -1]) k.at(0, 0, 0, () => girder(k, wide, { side: true }), [0, s * PI / 2, 0])
}

/** The gun, its bore along y = 0 and z = 0 the trunnions: a long thin barrel with a cone at its end, which runs back; returns where the muzzle is. */
export function barrel40(k, { end = 3.1 } = {}) {
  gunTube(k, [[1.1, .062], [1.4, .06], [1.41, .05], [2.0, .044], [end - .24, .038]], { bore: .02, n: 18 })
  k.lathe([[.045, end - .25], [.049, end - .24], [.049, end - .2], [.042, end - .19], [.058, end - .015], [.06, end], [.047, end]], { axis: 'z', m: 'main', n: 20, hi: [1, 5] }); k.lathe([[.049, end + .001], [.026, end - .12], [0, end - .12]], { axis: 'z', m: 'ink', n: 18 }); return end
}
/** What rises with it but does not run back: the round casing with its slots, the square body with the loader on top and a stack of rounds in it, the toothed arc below, the brake cylinder, the ring sights on their arms. rounds: how many stand in the loader. */
export function body40(k, { rounds = 5 } = {}) {
  k.lathe([[.06, 1.29], [.085, 1.3], [.085, 1.23], [.11, 1.21], [.115, .9], [.125, .64]].reverse(), { axis: 'z', m: 'main', n: 22, hi: [2] }); for (const s of [1, -1]) for (let i = 0; i < 5; i++) k.at(s * .113, .015, .95 + i * .046, () => brick(k, .012, .075, .026, { m: 'ink' }), [0, 0, s * -.12])
  const w = .15, box8 = [[-w, -.16], [w, -.16], [w, .1], [.11, .145], [-.11, .145], [-w, .1]]; bar(k, box8, -.02, .7, { b: .012 }); bar(k, [[-w - .02, -.27], [w + .02, -.27], [w + .02, .12], [.12, .155], [-.12, .155], [-w - .02, .12]], -.5, 0, { b: .014 })
  k.at(0, .15, .44, () => box(k, .2, .03, .4, { b: .008 })); for (const s of [1, -1]) { rivets(k, [s * w, .06, .1], [s * w, .06, .64], 5, [s, 0, 0], .012); rivets(k, [s * w, -.12, .1], [s * w, -.12, .64], 5, [s, 0, 0], .012); k.at(s * (w + .008), -.03, .5, () => box(k, .02, .1, .22, { b: .005 })); rivets(k, [s * (w + .02), -.22, -.08], [s * (w + .02), -.22, -.44], 4, [s, 0, 0], .012) }
  // the trunnions, the hand lever at the left
  for (const s of [1, -1]) k.at(s * .16, 0, 0, () => k.lathe([[0, 0], [.13, 0], [.13, .06], [.11, .07], [.08, .07], [.075, .09], [0, .09]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'main', n: 20, hi: [3] })); pipe(k, [[.17, .06, .24], [.21, .09, .2], [.215, .12, .05]], .013); k.at(-.18, .02, -.4, () => box(k, .04, .14, .12, { b: .01 }))
  // the loader: two guides, open above; the rounds lie across it one on the other, their brass to the back
  for (const s of [1, -1]) { flank(k, s * .1, [[.25, .14], [.24, .27], [-.3, .5], [-.36, .5], [-.44, .3], [-.44, .14]], .014, { b: .004 }); beam(k, [s * .105, .34, -.05], [s * .105, .34, -.2], .012, .022, { b: 0 }); strap(k, [s * .11, .25, .2], [s * .11, .46, -.28], .025, .01, [s, 0, 0]); flank(k, s * .06, [[-.3, .4], [-.36, .4], [-.36, .62], [-.33, .64], [-.3, .62]], .014, { b: 0 }) }
  k.at(0, .3, -.43, () => box(k, .18, .3, .02, { b: .006 }))
  for (let i = 0; i < rounds; i++) k.at(0, .225 + i * .071, -.38, () => { k.lathe([[0, 0], [.034, 0], [.034, .012], [.03, .02], [.028, .24], [.021, .275], [.021, .32]], { axis: 'z', m: 'trim', n: 8 }); k.lathe([[.021, .32], [.021, .4], [.012, .47], [0, .5]], { axis: 'z', m: 'frame', n: 8 }); k.lathe([[.0225, .335], [.0225, .35]], { axis: 'z', m: 'panel', n: 8 }) }); k.at(0, .44, -.372, () => brick(k, .03, .5, .02, { m: 'metal' }))
  // the brake below the casing and its clamp
  k.at(.0, -.15, .62, () => k.lathe([[0, 0], [.045, 0], [.045, .52], [.036, .54], [.036, .6], [.02, .61], [0, .61]], { axis: 'z', m: 'main', n: 14, hi: [3] })); k.at(0, -.1, 1.14, () => box(k, .1, .14, .06, { b: .01 }))
  // the arc with its teeth, at both sides
  for (const s of [1, -1]) { const A = Array.from({ length: 13 }, (_, i) => lerp(-.42, 1.25, i / 12)), P = A.map(a => [-Math.sin(a) * .5, -Math.cos(a) * .5]); flank(k, s * .19, [[.1, -.1], ...P, [-.3, -.1]], .03, { b: .004 }); k.one(() => { for (let i = 0; i < 16; i++) { const a = lerp(-.4, 1.23, i / 15); k.at(s * .19, -Math.cos(a) * .508, -Math.sin(a) * .508, () => brick(k, .034, .03, .034, { low: false }), [a + PI, 0, 0]) } }); rivets(k, [s * .206, -.36, .1], [s * .206, -.3, -.24], 3, [s, 0, 0], .014) }
  // the sights: a bar across the casing, a cartwheel on an arm in front of each layer, a peep behind it, a link between them
  k.at(-.62, .19, .62, () => k.rod(.026, 1.24, { axis: 'x', m: 'frame', n: 10 })); for (const s of [1, -1]) k.at(s * .1, .16, .62, () => box(k, .05, .1, .07, { m: 'frame', b: .008 }))
  for (const s of [1, -1]) { const x = s * .56; k.at(x, .19, .62, () => { box(k, .08, .08, .12, { m: 'frame', b: .01 }); pipe(k, [[0, .01, -.52], [0, .01, .42]], .016, 'frame'); pipe(k, [[0, .01, .4], [0, .1, .44]], .014, 'frame'); pipe(k, [[0, .01, -.5], [0, .14, -.5]], .012, 'frame'); k.at(0, .16, -.5, () => k.lathe([[.018, -.006], [.032, -.006], [.032, .006], [.018, .006], [.018, -.006]], { axis: 'z', m: 'frame', n: 12 })); k.at(0, .265, .44, () => { for (const [R, t] of [[.17, .012], [.085, .008]]) k.lathe([[R - t, -t], [R + t, -t], [R + t, t], [R - t, t], [R - t, -t]], { axis: 'z', m: 'frame', n: R > .1 ? 20 : 12 }); k.one(() => ring(4, a => beam(k, [Math.sin(a) * .012, Math.cos(a) * .012, 0], [Math.sin(a) * .165, Math.cos(a) * .165, 0], .009, .009, { m: 'frame', b: 0 }), PI / 4)) }) }) } pipe(k, [[-.5, .23, .3], [.5, .23, .3]], .012, 'frame')
}
/** The mounting that turns: two cheeks, the pair of spring tubes in front, the geared drums with their cranks, a seat, pedals and a foot board for each layer, the deck of the loaders with its rail, the chute that leads the empty cases to the front. T, Y: where the trunnions are. */
export function mount40(k, { Y = 1.58, T = -.2 } = {}) {
  k.at(0, .79, .0, () => box(k, .7, .06, .9, { b: .014 }))
  for (const s of [1, -1]) {
    flank(k, s * .27, [[.38, .8], [.38, 1.36], [.3, 1.42], [.1, 1.46], [T + .16, Y + .04], [T + .1, Y + .15], [T - .1, Y + .15], [T - .16, Y + .02], [T - .1, 1.34], [-.12, 1.1], [-.32, .92], [-.4, .8]], .045, { b: .01 }); k.at(s * .294, Y, T, () => k.lathe([[0, 0], [.11, 0], [.11, .03], [.07, .045], [.05, .03], [0, .03]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'main', n: 16, hi: [2] }))
    rivets(k, [s * .293, .85, .34], [s * .293, 1.32, .34], 6, [s, 0, 0], .013); rivets(k, [s * .293, .85, .24], [s * .293, .85, -.32], 5, [s, 0, 0], .013); beam(k, [s * .27, 1.3, .36], [s * .27, .83, .56], .03, .05)
    // the spring tubes
    k.at(s * .085, 1.27, .3, () => { k.lathe([[0, 0], [.066, 0], [.066, .5], [.073, .5], [.073, .56], [.062, .575], [.024, .575], [.024, .59], [0, .59]], { axis: 'z', m: 'main', n: 16, hi: [2, 4] }) })
    // the drum and its crank
    k.at(s * .3, 1.08, .2, () => { k.lathe([[0, 0], [.14, 0], [.14, .09], [.125, .105], [.05, .105], [.045, .13], [0, .13]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'main', n: 18, hi: [2] }); k.one(() => ring(6, a => k.at(s * .105, Math.cos(a) * .1, Math.sin(a) * .1, () => stud(k, .012, .012), [0, 0, s * -PI / 2]))) }); k.at(s * .36, 1.36, .2, () => { box(k, .13, .12, .14, { b: .014 }); k.at(s * .06, 0, 0, () => k.lathe([[.03, 0], [.03, .05], [0, .05]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'metal', n: 10 })) }); pipe(k, [[s * .42, 1.36, .2], [s * .47, 1.36, .2], [s * .48, 1.44, .3], [s * .48, 1.48, .35]], .015, 'metal'); k.at(s * .48, 1.48, .35, () => k.lathe([[0, 0], [.02, .004], [.024, .1], [0, .11]].map(([r, x]) => [r, x * s]), { axis: 'x', m: 'rubber', n: 8 })); pipe(k, [[s * .36, 1.3, .2], [s * .36, 1.18, .2]], .02)
    // the seat: the pressed pan of a tractor with its rows of holes, behind it a flat post with a bent plate for the back; bars forward to the pedals
    k.at(s * .6, .99, -.14, () => { seat(k, .19); k.lathe([[.024, -.15], [.024, -.02]], { m: 'main', n: 8 }); bent(k, [[-.27, -.16], [-.25, .1], [-.235, .32]], -.045, .045, .014, { m: 'main', soft: true }); const x = [-.14, -.055, .055, .14], z = [-.19, -.225, -.225, -.19]; for (let i = 0; i < 3; i++) panel(k, [[x[i], .2, z[i]], [x[i + 1], .2, z[i + 1]], [x[i + 1], .4, z[i + 1] - .03], [x[i], .4, z[i] - .03]], { m: 'frame', out: [0, 0, 1], th: .016 }) }); beam(k, [s * .3, .84, -.16], [s * .66, .84, -.16], .05, .04)
    for (const x of [.46, .72]) pipe(k, [[s * x, .83, -.2], [s * x, .83, .5], [s * x, .88, .68]], .022); for (const x of [.47, .7]) put(k, [s * x, .93, .66], [0, .55, -.84], () => { k.plate(oval(.055, .16, 12), .02, { m: 'main', b: .006 }); for (const q of [-.07, .03]) k.at(0, .021, q, () => brick(k, .07, .008, .012, { m: 'frame' })) }); k.at(s * .58, .83, .3, () => k.rod(.016, .3, { axis: 'x', m: 'main', n: 6 }))
    // the foot board beside the gun
    panel(k, [[s * .36, .805, .1], [s * .86, .805, .1], [s * .9, .805, -.3], [s * .36, .805, -.3]], { out: [0, 1, 0], th: .025, hi: [0] })
  }
  // the deck behind, with its rail and two posts to lean on
  panel(k, [[.92, .805, -.3], [.92, .805, -.9], [.7, .805, -1.12], [-.7, .805, -1.12], [-.92, .805, -.9], [-.92, .805, -.3]], { out: [0, 1, 0], th: .03, hi: [1, 2, 3] }); for (const x of [-.6, -.3, 0, .3, .6]) k.at(x, .765, -.6, () => box(k, .05, .05, .9, { b: 0 })); pipe(k, [[.93, .84, .1], [.95, .84, -.3], [.95, .84, -.86], [.72, .84, -1.15], [-.72, .84, -1.15], [-.95, .84, -.86], [-.95, .84, -.3], [-.93, .84, .1]], .02)
  for (const s of [1, -1]) { k.at(s * .5, .8, -1.08, () => box(k, .1, .08, .08, { b: .01 })); bent(k, [[-1.05, .82], [-1.07, 1.08], [-1.12, 1.26], [-1.2, 1.38]], s * .5 - .055, s * .5 + .055, .022, { soft: true }) }
  // the chute: a trough on two bent pipes that takes the cases from behind the gun and lets them roll out in front
  const c = [[-.74, 1.3], [-.92, 1.2], [-.98, 1.06], [-.9, .93], [-.7, .87], [-.3, .85]]; for (const s of [1, -1]) pipe(k, c.map(([z, y]) => [s * .12, y + .02, z]), .028); bent(k, c.map(([z, y]) => [z, y]), -.12, .12, .014, { m: 'main', soft: true }); for (const s of [1, -1]) pipe(k, [[s * .13, .84, .5], [s * .13, .83, .8], [s * .13, .88, .98], [s * .13, .96, 1.06]], .024); bent(k, [[1.05, .94], [.97, .86], [.8, .81], [.46, .82]], -.13, .13, .014, { soft: true })
}

// Bofors 40 mm: a long thin barrel with a cone at its muzzle, a square body with a stack of brass rounds in the loader on top, ring sights and a seat on each side, all on a flat cross of girders that stands on four jacks, with a pair of wheels beyond each end.
models['uk-gun-bofors-40mm'] = {
  family: 'uk-gun-bofors-40mm', real: true, paint: BOFORS, paints: { us: { main: '#6b693f', frame: '#43433a' }, ca: { main: '#697048' } },
  build(rig, u) {
    const Y = 1.58, T = -.2, up = .6
    roll(rig, [[.82, 2.38, .43, .19], [.82, -2.38, .43, .19]], (k, r, w) => wheel40(k, r, w), { steer: 99, node: rig.node(null, [0, .21 * M, 0]) }); rig.add('body', null, k => real(k, () => cross40(k)))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => mount40(k, { Y, T }))); let end = 0
    const g = rig.add('main', tur, k => real(k, () => k.at(0, Y, T, () => { body40(k); k.moving('recoil', [0, 0, 0], () => { end = barrel40(k) }) }, [-up, 0, 0])))
    rig.main = { ...g, mouth: [[0, (Y + Math.sin(up) * end) * M, (T + Math.cos(up) * end) * M]] }; return { tur }
  },
}
