// German anti-aircraft guns on their firing platforms: the wheels are off, nobody sits in the seats yet.
import { rect } from '../../shape.js'
import { fin } from '../../forms.js'
import { coat, patches } from './armour.js'
import { M, beam, bent, bow, box, brick, gunTube, handWheel, panel, pipe, plain, put, real, ringed, rivets } from './rolling.js'

export const models = {}
const PI = Math.PI
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const SAND = { main: '#c9ae7c' }
const camoOf = (u, seed, size = 1.5, grain = .36) => (u.army === 'dak' ? [] : [{ ...patches({ size, cover: .36, seed, long: 1.2, m: 'panel' }), grain }, { ...patches({ size: size * .85, cover: .3, seed: seed + 12, long: 1.1, m: 'trim' }), grain }])
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', m: 'main', n: 20, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', m: 'main', n: 16, ...o })

/** A levelling jack of a flak platform, its foot on the ground at 0: a wide plate, a screw, a fat sleeve h high and a crank that points along turn (radians around Y). */
export function flakJack(k, h = .42, { r = .17, sleeve = .062, turn = 0, crank = true, n = 22 } = {}) {
  k.lathe([[r, 0], [r, .018], [r * .9, .034], [sleeve * 1.3, .05], [sleeve * 1.1, .07], [0, .07]], { m: 'main', n, hi: [2] }); k.lathe([[sleeve * .6, .05], [sleeve * .6, h * .5]], { m: 'metal', n: 8 }); k.lathe([[sleeve, h * .4], [sleeve, h * .92], [sleeve * .8, h], [0, h]], { m: 'main', n: Math.round(n * .7), hi: [1] }); k.at(0, h * .62, 0, () => k.lathe([[sleeve, 0], [sleeve * 1.2, .01], [sleeve * 1.2, .05], [sleeve, .06]], { m: 'main', n: Math.round(n * .7) }))
  if (crank) k.at(0, h, 0, () => { box(k, .07, .05, .07, { b: .01 }); beam(k, [0, .01, 0], [0, .01, .2], .025, .03); k.at(0, .01, .2, () => k.rod(.018, .11, { axis: 'x', m: 'metal', n: 8 })) }, [0, turn, 0])
}
/** The hand wheel of a flak: a thick black rim on five spokes, with a wooden grip. */
const flakWheel = (k, r = .16) => { k.lathe([[r - .014, 0], [r, -.014], [r + .014, 0], [r, .014], [r - .014, 0]], { m: 'frame', n: 24 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, 0, r / 2, () => brick(k, .024, .014, r, { m: 'frame' })), [0, i / 5 * PI * 2, 0]) }); k.lathe([[0, -.02], [.034, -.02], [.034, .016], [.02, .026], [0, .026]], { m: 'metal', n: 12 }); k.at(0, .01, r, () => k.lathe([[.012, 0], [.018, .02], [.018, .075], [0, .085]], { m: 'trim', n: 8 })) }
/** A pressed steel seat on a post, its foot at y = 0, looking to +Z: h high, a round dish with a bent back rest. */
export function flakSeat(k, h = .42, { back = true, m = 'frame' } = {}) {
  k.lathe([[.022, 0], [.022, h - .02], [.05, h]], { m: 'main', n: 10 }); k.at(0, h, 0, () => { k.lathe([[0, -.012], [.12, 0], [.17, .02], [.185, .042], [.17, .046], [.12, .024], [0, .012]], { m, n: 20, hi: [3] }); if (back) { pipe(k, [[0, .01, -.12], [0, .02, -.21], [0, .16, -.24]], .016, 'main'); k.at(0, .2, -.235, () => bent(k, [[-.02, .06], [.0, .0], [-.01, -.06]].map(([z, y]) => [z, y]), -.13, .13, .014, { m })) } })
}
/** The 2 cm Flak 38 along +Z, its middle at the pivot: 2.25 m long, with a cone at the muzzle. side: where its flat box of rounds sticks out (1 = left, 0: none). Returns the place of the muzzle. */
export function flak38Gun(k, side = 1, { m = 'frame' } = {}) {
  const b = (x, y, z, w, h, l, q = m) => k.at(x, y, z, () => box(k, w, h, l, { m: q, b: .01 }))
  b(0, 0, -.22, .1, .12, .62); b(0, -.075, -.18, .07, .05, .44); b(0, .066, -.3, .06, .03, .3); b(0, .005, -.58, .07, .085, .14); b(side * .062, .02, -.02, .03, .07, .16, 'metal')
  k.moving('recoil', [0, 0, 0], () => lz(k, [[0, .06], [.056, .06], [.056, .34], [.046, .36], [.046, .62], [.052, .63], [.052, .72], [.034, .74], [.03, .96], [.025, 1.38], [.034, 1.385], [.034, 1.44], [.03, 1.45], [.052, 1.66], [.038, 1.66], [.028, 1.6], [0, 1.6]], { m, n: 12, hi: [11, 13] }))
  k.one(() => { for (const z of [1.49, 1.54]) for (const a of [0, 1.57, 3.14, -1.57]) k.at(0, 0, z, () => k.at(0, .033 + (z - 1.45) * .1, 0, () => brick(k, .014, .006, .024, { m: 'ink' })), [0, 0, a]) })
  if (side) k.at(side * .07, 0, -.14, () => { k.at(side * .115, .01, 0, () => { box(k, .25, .062, .13, { m, b: .012 }); for (const z of [-.03, .03]) k.at(0, .033, z, () => brick(k, .2, .008, .016, { m: 'metal' })) }, [0, 0, side * -.1]); k.at(side * .24, -.002, 0, () => box(k, .03, .072, .14, { m: 'metal', b: .008 })) })
  return [0, 0, 1.66]
}
/** The turning mount of the Flakvierling 38: y = 0 under its turntable; the guns (quadGuns) hang on the pivot at y = QUAD. shields: its two big bent plates. up: how far the guns point up, for the rod of the sight. Good for the Sd.Kfz. 7/1 and the Wirbelwind too. */
export const QUAD = .68
export function quadMount(k, { shields = true, seats = true, up = 0 } = {}) {
  k.at(0, -.4, 0, () => {
    const Y = QUAD + .4
    k.lathe([[.6, .4], [.62, .41], [.62, .44], [.58, .455], [0, .455]], { m: 'main', n: 34, hi: [2] })
    // two cheeks carry the pivot
    k.mirror(() => { panel(k, [[.27, .45, .36], [.27, .8, .3], [.27, Y - .02, .13], [.27, Y + .1, .05], [.27, Y + .1, -.08], [.27, Y - .02, -.18], [.27, .8, -.42], [.27, .45, -.5]], { out: [1, 0, 0], th: .04, hi: [2, 4] }); k.at(.27, Y, 0, () => lx(k, [[.1, 0], [.1, .03], [.08, .045], [0, .045]], { n: 18, hi: [1] })) })
    // in front: a chest, the hump of the balancing gear with its round spring case, and a bent guard rail around them
    k.at(0, .56, .6, () => { box(k, .5, .22, .34, { b: .015 }); for (const y of [.05, -.06]) k.at(0, y, .172, () => brick(k, .44, .012, .008)) }); fin(k, [[.42, .66], [.78, .66], [.8, .86], [.77, .98], [.69, 1.07], [.58, 1.09], [.48, 1.05], [.42, .95]], .2)
    k.at(.09, .88, .62, () => { lx(k, [[.145, 0], [.15, .02], [.15, .1], [.135, .118], [.05, .122], [.045, .14], [0, .14]], { n: 24, hi: [2] }); k.one(() => { for (let i = 0; i < 8; i++) k.at(.122, 0, 0, () => k.at(0, .09, 0, () => brick(k, .008, .085, .009, { m: 'ink' })), [i / 8 * PI * 2, 0, 0]) }) }); k.at(-.1, .84, .62, () => lx(k, [[0, -.05], [.09, -.05], [.1, -.035], [.1, 0]], { n: 20, hi: [1] }))
    k.mirror(() => { pipe(k, [[.3, .47, .3], [.3, .55, .52], [.29, .8, .78], [.265, .98, .9], [.2, 1.0, .92]], .022, 'main', 8); pipe(k, [[.235, .5, .79], [.24, .72, .86], [.24, .97, .91]], .02, 'main', 8) }); k.at(0, .99, .915, () => box(k, .5, .06, .035, { b: .01 }))
    // at both sides: a rack for six magazines, slatted foot boards behind it
    k.mirror(() => {
      k.at(.54, 0, -.185, () => { k.at(0, .42, 0, () => box(k, .34, .035, .5, { b: .008 })); k.at(-.16, .5, 0, () => box(k, .02, .16, .5, { b: .005 })); for (let i = 0; i < 7; i++) k.at(0, .52, -.225 + i * .075, () => panel(k, [[-.16, .09, 0], [.05, .09, 0], [.17, -.02, 0], [.17, -.09, 0], [-.16, -.09, 0]], { out: [0, 0, 1], th: .014 })); k.one(() => { for (const i of [0, 1, 2, 4, 5]) k.at(-.03, .53, -.188 + i * .075, () => brick(k, .2, .2, .042, { m: 'frame' })) }); k.at(-.02, .43, .27, () => k.lathe([[.03, 0], [.03, .22], [0, .22]], { m: 'main', n: 10 })) })
      if (seats) { k.at(.5, .42, -.66, () => { for (const x of [-.15, .15]) k.at(x, 0, 0, () => box(k, .03, .035, .52, { b: .005 })); k.one(() => { for (let i = 0; i < 7; i++) k.at(0, .024, -.22 + i * .073, () => brick(k, .36, .016, .04, { m: 'metal' })) }) }); beam(k, [.3, .42, -.35], [.4, .42, -.5], .05, .05); k.at(.68, .42, -.82, () => flakSeat(k, .42)); beam(k, [.5, .42, -.82], [.68, .43, -.82], .04, .04) }
    })
    // behind: the gunner's seat on its two arms, the hand wheels, the pedals
    if (seats) { for (const s of [1, -1]) beam(k, [s * .16, .72, -.3], [s * .1, .76, -1.1], .05, .07); k.at(0, .76, -1.0, () => box(k, .26, .05, .16, { b: .01 })); k.at(0, .75, -1.12, () => flakSeat(k, .13)); k.mirror(() => { put(k, [.13, .52, -.62], [0, .6, -1], () => box(k, .1, .02, .16, { m: 'frame', b: .005 })); beam(k, [.13, .46, -.45], [.13, .5, -.62], .03, .03) }) }
    k.mirror(s => { k.at(.24, s > 0 ? .98 : .9, -.5, () => box(k, .14, .16, .22, { b: .02 })); const y = s > 0 ? 1.03 : .92; pipe(k, [[.26, y, -.56], [.33, y + .01, -.68]], .022, 'metal', 8); put(k, [.34, y + .01, -.7], [.5, .2, -1], () => flakWheel(k, .16)) }); pipe(k, [[-.24, .9, -.56], [0, .88, -.6], [.24, .98, -.56]], .02)
    // the sight: a curved box arm that reaches back over the gunner's head, a head with a lever, and the rod that tilts it with the guns
    fin(k, [[-.12, 1.3], [-.1, 1.54], [-.4, 1.66], [-.78, 1.74], [-.93, 1.73], [-.97, 1.67], [-.93, 1.6], [-.72, 1.55], [-.42, 1.42], [-.3, 1.26]], .15); k.mirror(() => k.one(() => { for (let i = 0; i < 4; i++) k.at(.078, 1.47 + i * .024, -.33 - i * .07, () => brick(k, .012, .13, .022)) })); k.mirror(() => { put(k, [.074, 1.63, -.68], [1, 0, 0], () => { box(k, .2, .03, .13, { b: .008 }); k.at(0, .015, 0, () => box(k, .12, .014, .07, { b: .004 })) }, [0, 1, -.22]) }); k.at(-.1, 1.67, -.9, () => lx(k, [[0, 0], [.055, 0], [.065, .012], [.065, .188], [.055, .2], [0, .2]], { n: 16, hi: [1, 3] }))
    k.at(0, 0, 0, () => fin(k, [[-.72, 1.7], [-.84, 1.7], [-.8, 1.85], [-.78, 2.0], [-.72, 2.02], [-.68, 1.98], [-.7, 1.84]], .05, { b: .01 })); k.at(-.06, 1.97, -.73, () => lx(k, [[0, 0], [.04, 0], [.04, .19], [0, .19]], { m: 'metal', n: 12 })); const c = Math.cos(up), e = Math.sin(up); pipe(k, [[.11, 1.97, -.73], [.33, Y + .5 * c + .56 * e, .56 * c - .5 * e]], .021, 'main', 8)
    if (shields) for (const [a, b] of [[.09, .26], [-.27, -.08]]) { panel(k, [[a, 1.5, -.14], [b, 1.5, -.14], [b, 2.08, -.26], [a, 2.08, -.26]], { out: [0, .2, 1], th: .012, hi: [2] }); beam(k, [a > 0 ? a + .02 : b - .02, 1.58, -.18], [0, 1.52, -.24], .03, .04) }; k.at(.13, 1.79, -.72, () => { box(k, .13, .14, .2, { m: 'frame', b: .015 }); k.at(0, .01, .1, () => lz(k, [[.045, 0], [.05, .05], [0, .052]], { m: 'glass', n: 14 })); k.at(-.0, .02, -.17, () => lz(k, [[0, 0], [.03, 0], [.03, .08]], { m: 'frame', n: 10 })) })
    if (shields) k.mirror(() => {
      // each plate stands aslant beside the guns; its upper half leans back from a fold
      const d = [.642, -.767], n = [.767, 0, .642], P = (u, y) => { const l = y > 1.22 ? (y - 1.22) * .24 : 0; return [.54 + d[0] * u - n[0] * l, y, .33 + d[1] * u - n[2] * l] }, o = { out: n, th: .012 }
      const a = panel(k, [P(-.02, 1.98), P(.8, 1.96), P(.93, 1.91), P(1.0, 1.8), P(1.03, 1.66), P(1.04, 1.225), P(0, 1.225)], { ...o, hi: [0, 1, 2, 6] }); panel(k, [P(0, 1.22), P(1.04, 1.22), P(1.04, .84), P(.98, .72), P(.9, .64), P(-.26, .64), P(-.24, .78), P(-.12, .84), P(-.03, .94)], o); panel(k, [P(.1, .63), P(.86, .63), P(.8, .37), P(.14, .37)].map(p => p.map((v, i) => v - n[i] * .015)), o)
      const up = [n[0], .24, n[2]]; for (const u of [.12, .88]) { const p = P(u, 1.29); pipe(k, [[-.075, 0], [-.07, .045], [.07, .045], [.075, 0]].map(([x, h]) => [p[0] + d[0] * x + up[0] * h, p[1] + up[1] * h, p[2] + d[1] * x + up[2] * h]), .011) }
      for (const y of [1.26, 1.18, .7]) for (const u of [.25, .5, .75]) { const p = P(u, y); rivets(k, p.map((v, i) => v + n[i] * .002), p, 1, n, .014) } for (const [u, y] of [[.06, 1.85], [.45, 1.88], [.9, 1.78], [.06, 1.5], [.97, 1.5]]) { const p = P(u, y); rivets(k, p.map((v, i) => v + n[i] * .002), p, 1, up, .014) }
      for (const [y, u] of [[1.02, .3], [.74, .35]]) { const p = P(u, y); beam(k, [.27, y - .06, -.05], p.map((v, i) => v - n[i] * .05), .04, .05) }
    })
  })
}
/** Its four guns with the drum between them, around the pivot, pointing along +Z: the big round side plates, two curved bands with a collar for each barrel. Returns the four muzzles. */
export function quadGuns(k) {
  lx(k, [[0, -.21], [.45, -.21], [.47, -.2], [.47, .2], [.45, .21], [0, .21]], { n: 36 }); for (const x of [-.09, .07]) lx(k, [[.47, x], [.482, x + .003], [.482, x + .017], [.47, x + .02]], { n: 36 })
  k.at(0, .41, .27, () => box(k, .42, .03, .03), [PI / 4, 0, 0]); k.at(0, 0, .5, () => k.rod(.02, .52, { axis: 'x', n: 8 }), [0, 0, 0])
  const at = []
  k.mirror(s => {
    k.at(.21, 0, 0, () => { lx(k, [[.545, 0], [.56, .008], [.56, .024], [.545, .032], [.1, .032]], { n: 40, hi: [2] }); lx(k, [[.545, 0], [.0, 0]].reverse(), { n: 30 }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(.032, Math.cos(a) * .5, Math.sin(a) * .5, () => lx(k, [[.016, 0], [0, .012]], { n: 5 })) } }) })
    // the band in front, wide where the guns come through
    const L = bow([0, 0], .66, 2.3, .45, 12), W = L.map((_, i) => { const t = Math.abs(i / 12 - .5) * 2; return [.245, .47 - .1 * t ** 4] }); bent(k, L, .245, .47, .02, { wide: W, soft: true }); for (const a of [2.2, 1.57, .6]) beam(k, [.25, Math.cos(a) * .55, Math.sin(a) * .55], [.25, Math.cos(a) * .65, Math.sin(a) * .65], .03, .05)
    k.one(() => { for (const a of [2.12, 1.85, 1.57, 1.29, .98, .68]) for (const x of [.27, .435]) put(k, [x, Math.cos(a) * .66, Math.sin(a) * .66], [0, Math.cos(a), Math.sin(a)], () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) })
    for (const y of [.18, -.18]) {
      k.at(.36, y, 0, () => { at.push([s * .36, y, 1.71]); k.at(0, 0, .05, () => plain(k, () => flak38Gun(k, 1))); k.at(0, 0, .58, () => lz(k, [[.075, 0], [.082, .02], [.082, .1], [.07, .12], [.056, .12]], { n: 18, hi: [2] })) })
      for (const z of [-.32, .12]) k.at(.27, y, z, () => box(k, .1, .09, .1, { b: .012 })) // what holds it to the round plate
      k.at(.36, y + (y > 0 ? .13 : -.13), -.42, () => { lz(k, [[0, 0], [.022, 0], [.026, .02], [.026, .5], [.034, .51], [.034, .72], [0, .73]], { n: 12 }); lz(k, [[.03, .16], [.033, .18], [.033, .34], [.03, .36]], { m: 'metal', n: 10 }) }) // its recoil spring in a tube
      beam(k, [.43, y + .05, .16], [.47, y + .1, .12], .02, .03, { m: 'trim' })
    }
    // a bracket on top for the rod of the sight
    if (s > 0) k.at(.33, 0, 0, () => { fin(k, [[.46, .46], [.62, .3], [.61, .5], [.55, .55]], .03, { b: .006 }); k.at(-.03, .5, .56, () => lx(k, [[0, 0], [.03, 0], [.03, .06], [0, .06]], { m: 'metal', n: 10 })) })
  })
  return at
}

// 2 cm Flakvierling 38: four thin black guns in two pairs with cones at their muzzles, a round drum between them, a tall bent shield plate at each side, boxes of rounds in racks, seats behind, and a flat triangle on three jacks.
models['de-flakvierling-38'] = {
  family: 'de-flak-20mm', real: true, paint: DE, paints: { dak: SAND },
  build(rig, u) {
    const camo = camoOf(u, 2), up = .8
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      // the platform: a beam across in front, two that meet behind, a ring for the turntable, and a jack on each corner
      k.at(0, .3, .56, () => box(k, 1.56, .15, .2, { b: .02 })); k.mirror(() => { beam(k, [.66, .3, .5], [.13, .3, -1.42], .13, .14); beam(k, [.7, .32, .56], [1.02, .32, .7], .11, .11); k.at(1.03, 0, .71, () => flakJack(k, .43, { turn: 2.2 })); k.at(.74, .385, .56, () => box(k, .16, .03, .16, { b: .006 })); k.at(.5, .3, .665, () => { k.lathe([[.05, -.09], [.05, -.06], [.03, -.05]], { n: 12 }); box(k, .12, .1, .05, { b: .01 }) }); beam(k, [.5, .32, -.1], [.2, .32, .1], .1, .08) })
      k.lathe([[.56, .33], [.6, .345], [.6, .385], [.57, .4], [0, .4]], { n: 34, hi: [2] }); k.at(0, .3, -.72, () => box(k, .5, .1, .12, { b: .015 })); k.at(0, 0, -1.5, () => flakJack(k, .36, { crank: false }))
      // where the two arms meet: a short nose with cut corners, and a narrow tongue for the coupling of the trailer, with a pin across its end and a lever that locks it on top
      k.at(0, .235, -1.52, () => k.plate([[-.17, .2], [.17, .2], [.15, -.05], [.08, -.15], [-.08, -.15], [-.15, -.05]], .15, { m: 'main', b: .015 })); k.at(0, .385, -1.5, () => { box(k, .2, .03, .11, { b: .006 }); rivets(k, [-.07, .015, 0], [.07, .015, 0], 2, [0, 1, 0], .02) })
      panel(k, [[.045, .26, -1.62], [.045, .37, -1.62], [.045, .37, -1.86], [.045, .335, -1.93], [.045, .295, -1.93]], { out: [1, 0, 0], th: .09, hi: [1] }); k.at(-.075, .325, -1.885, () => k.lathe([[0, 0], [.034, 0], [.034, .02], [.022, .025], [.022, .125], [.034, .13], [.034, .15], [0, .15]], { axis: 'x', m: 'metal', n: 12 })); k.at(0, .38, -1.62, () => box(k, .1, .05, .05, { b: .008 })); pipe(k, [[0, .4, -1.62], [0, .405, -1.72], [0, .4, -1.87]], .015, 'metal', 7)
      k.mirror(() => pipe(k, [[.52, .38, -.2], [.44, .42, -.55], [.24, .4, -1.2]], .014)); k.at(-.36, .4, -.86, () => k.at(0, 0, 0, () => box(k, .1, .05, .42, { m: 'panel', b: .01 }), [0, -.27, 0]))
    })))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => coat(k, { camo, off: [1.4, 0, 3.1] }, () => real(k, () => k.at(0, .4, 0, () => quadMount(k, { up })))))
    let at; const g = rig.add('main', rig.node(tur, [0, (QUAD + .4) * M, 0], [-up, 0, 0]), k => coat(k, { camo, off: [0, 5, 0] }, () => real(k, () => { at = quadGuns(k) })))
    rig.main = { ...g, mouth: at.map(p => p.map(v => v * M)) }
    return { tur }
  },
}

// ================================================================ the 8.8
/** The firing platform of the 8.8 cm Flak 18, 36 and 37: a cross of four legs with a jack and a stake at each end, and the conical pedestal in its middle, up to y = PED. The wheels are off. */
export const PED = .92
export function flak88Cross(k) {
  const bar = (z0, z1, [w0, a0, b0], [w1, a1, b1], o = {}) => k.at(0, 0, z0, () => k.loft([[0, w0, a0, b0], [z1 - z0, w1, a1, b1]].map(([y, w, a, b]) => ({ y, p: rect(w, b - a, .02).map(([x, z]) => [x, z - (a + b) / 2]) })), { m: 'main', ...o }), [PI / 2, 0, 0])
  k.loft([{ y: .17, p: rect(.98, .98, .3) }, { y: .41, p: rect(1.02, 1.02, .31) }, { y: .435, p: rect(.97, .97, .3), hi: true }], { m: 'main' })
  // a round eye for lifting the gun
  const lift = (x, y, z, q = 1) => k.at(x, y, z, () => { k.at(0, 0, 0, () => box(k, .05, .06, .05, { b: .01 })); put(k, [0, .1 * q, 0], [1, 0, 0], () => k.lathe([[.055 * q, -.016], [.09 * q, -.016], [.09 * q, .016], [.055 * q, .016], [.055 * q, -.016]], { m: 'metal', n: 16 })) })
  // end: the claw that takes the axle of a bogie, the jack, the black stake
  const end = z => { k.mirror(() => k.at(.13, .28, z + .1, () => { box(k, .035, .2, .3, { b: .01 }); k.at(0, 0, .12, () => k.lathe([[.045, 0], [.045, .012], [0, .02]], { axis: 'x', n: 8 })) })); k.at(-.16, .3, z + .2, () => k.lathe([[0, 0], [.03, 0], [.03, .32], [0, .32]], { axis: 'x', m: 'metal', n: 8 })); k.at(0, 0, z - .16, () => flakJack(k, .56, { r: .2, sleeve: .078, crank: false, n: 16 })); k.at(0, .56, z - .16, () => { k.lathe([[.035, 0], [.035, .05], [.02, .06], [.02, .1], [0, .11]], { m: 'metal', n: 8 }) }); k.at(.0, .06, z + .06, () => k.lathe([[0, 0], [.034, .1], [.034, .62], [.042, .63], [.042, .67], [0, .68]], { m: 'frame', n: 9 })) }
  for (const turn of [0, PI]) k.at(0, 0, 0, () => {
    // the front and the rear leg are one piece with the middle: a long box that gets slimmer, with an arm at each side that ends in a lifting ring
    bar(.42, 2.62, [.42, .17, .43], [.23, .2, .36]); end(2.62)
    k.at(0, .428, .84, () => box(k, .26, .014, .42, { b: .004 })); rivets(k, [-.1, .43, .7], [-.1, .43, .98], 3, [0, 1, 0], .014); rivets(k, [.1, .43, .7], [.1, .43, .98], 3, [0, 1, 0], .014)
    for (const s of [1, -1]) {
      k.at(s * .31, .3, 1.22, () => { box(k, .34, .16, .035, { b: .008 }); k.at(0, .07, -.045, () => box(k, .34, .025, .09, { b: .006 })); k.at(0, -.07, -.045, () => box(k, .34, .025, .09, { b: .006 })) }); lift(s * .42, .31, 1.27)
      k.at(s * .17, .29, 1.95, () => k.lathe(s > 0 ? [[.042, 0], [.042, .075], [.034, .085], [0, .085]] : [[0, -.085], [.034, -.085], [.042, -.075], [.042, 0]], { axis: 'x', m: 'metal', n: 12 }))
    }
    if (turn) for (const s of [1, -1]) k.at(s * .205, .33, .98, () => box(k, .05, .09, .1, { b: .012 }))
    else {
      // the rest that holds the barrel on the road is folded down along the front leg: two pipes, a rung, a claw
      k.mirror(() => { pipe(k, [[.27, .4, 1.3], [.2, .46, 2.0], [.13, .47, 2.84]], .023, 'main', 8); k.at(.27, .37, 1.29, () => box(k, .07, .12, .08, { b: .012 })); beam(k, [.12, .47, 2.82], [.2, .5, 2.91], .035, .06) }); k.at(-.18, .465, 2.1, () => k.rod(.015, .36, { axis: 'x', m: 'main', n: 7 })); k.at(0, .47, 2.84, () => box(k, .28, .06, .05, { b: .012 })); lift(0, .36, 2.66, .8)
    }
  }, [0, turn, 0])
  for (const turn of [PI / 2, -PI / 2]) k.at(0, 0, 0, () => {
    // the side legs fold up on the road: a stub with a thick hinge pin and a half-round locking pin with a bent handle, then the leg
    bar(.42, .96, [.44, .17, .42], [.42, .17, .42]); for (const s of [1, -1]) k.at(s * .185, .3, .98, () => box(k, .05, .25, .16, { b: .015 })); k.at(-.26, .31, .99, () => k.lathe([[0, 0], [.05, 0], [.05, .52], [0, .52]], { axis: 'x', m: 'metal', n: 12 })); bar(1.0, 2.32, [.33, .17, .43], [.2, .2, .35]); end(2.32)
    for (const s of [1, -1]) { pipe(k, [[s * .23, .2, .96], [s * .24, .2, .8], [s * .22, .25, .62]], .018, 'main', 6); k.at(s * .16, .32, 1.35, () => box(k, .05, .07, .09, { b: .01 })); k.at(s * .13, .29, 1.88, () => box(k, .05, .05, .16, { b: .01 })) } k.at(0, .416, 1.5, () => box(k, .16, .02, .3, { b: .005 }))
  }, [0, turn, 0])
  // two hand wheels level the gun: in the corners beside the front leg. The two at the back have only bolts
  for (const a of [.785, -.785]) k.at(0, 0, 0, () => { k.at(0, .3, .56, () => { k.at(0, 0, 0, () => k.lathe([[.07, -.04], [.07, .02], [.03, .03], [.03, .1], [0, .11]], { axis: 'z', m: 'main', n: 10 })); k.at(0, 0, .09, () => { k.lathe([[.115, 0], [.13, -.014], [.145, 0], [.13, .014], [.115, 0]], { axis: 'z', m: 'main', n: 20 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, .06, 0, () => brick(k, .026, .12, .012)), [0, 0, i * PI / 2]) }) }) }) }, [0, a, 0])
  for (const a of [2.356, -2.356]) k.at(0, 0, 0, () => { for (const y of [.225, .365]) rivets(k, [-.1, y, .545], [.1, y, .545], 2, [0, 0, 1], .018) }, [0, a, 0])
  k.lathe([[.45, .43], [.45, .455], [.43, .468], [.37, .47], [.35, .5], [.275, PED - .06], [.31, PED - .05], [.31, PED - .01], [.3, PED], [0, PED]], { m: 'main', n: 26, hi: [1, 6] }); k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(Math.sin(a) * .41, .466, Math.cos(a) * .41, () => k.lathe([[.018, 0], [0, .018]], { n: 5, m: 'metal' })) } }); k.around(8, () => panel(k, [[-.008, .47, .43], [-.008, .47, .34], [-.008, .66, .31]], { out: [1, 0, 0], th: .016 }))
}
/** Where the trunnions of the 8.8 are, above the ground and behind the middle of the pedestal. */
export const AXIS = [0, 1.62, -.58]
/** All of the 8.8 that turns but does not tilt: two arched side plates, the two balancing cylinders in front, the fuze setter at the left, dials and hand wheels at the right, seats. shield: its large plate with a wing at each side. painted: a green ring on each cylinder, for camouflage. */
export function flak88Mount(k, { shield = true, painted = false } = {}) {
  const [, Y, T] = AXIS, side = [[-.3, .95], [.38, .95], [.55, 1.02], [.63, 1.12], [.62, 1.24], [.5, 1.4], [.32, 1.53], [.08, 1.64], [-.2, 1.72], [-.48, 1.79], [-.64, 1.79], [-.74, 1.7], [-.73, 1.56], [-.62, 1.47], [-.44, 1.36], [-.34, 1.2]]
  k.lathe([[.34, PED], [.36, PED + .015], [.36, PED + .05], [.33, PED + .06], [0, PED + .06]], { m: 'main', n: 28, hi: [2] })
  k.mirror(() => { panel(k, side.map(([z, y]) => [.29, y, z]), { out: [1, 0, 0], th: .05, hi: [3, 4, 5, 6, 7, 8, 9] }); for (const [a, b] of [[4, 5], [5, 6], [6, 7], [7, 8]]) beam(k, [.31, side[a][1] - .012, side[a][0] - .01], [.31, side[b][1] - .012, side[b][0] - .01], .05, .026, { b: 0 }); k.at(.29, Y, T, () => { lx(k, [[.13, 0], [.13, .03], [.115, .045], [.07, .045], [.06, .065], [0, .065]], { n: 16, hi: [1] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(.045, Math.cos(a) * .095, Math.sin(a) * .095, () => lx(k, [[.013, 0], [0, .014]], { n: 5, m: 'metal' })) } }) }); rivets(k, [.292, 1.0, -.2], [.292, 1.0, .3], 5, [1, 0, 0], .016) })
  k.at(0, 1.1, .06, () => box(k, .5, .3, .62, { b: .02 })); k.at(0, 1.06, .46, () => box(k, .44, .24, .2, { b: .02 }))
  k.mirror(() => k.at(.17, 1.2, 0, () => ringed(k, [[0, .1], [.105, .1], [.105, .62], [.112, .63], [.112, .68], [.105, .69], [.105, 1.52], [.112, 1.53], [.112, 1.58], [.1, 1.61], [.06, 1.62], [.05, 1.64], [0, 1.64]], painted ? [[.8, 1.12, 'panel']] : [], { n: 18 })))
  // left: the machine that sets the fuzes, its cups for two rounds, and the seat of the man who turns the gun
  k.at(.47, 1.1, .16, () => { k.at(-.13, -.22, 0, () => k.loft([{ y: 0, p: [[0, -.16], [.2, -.16], [.2, .12], [0, .16]] }, { y: .12, p: [[0, -.2], [.27, -.2], [.27, .14], [0, .2]] }, { y: .34, p: [[0, -.2], [.27, -.2], [.27, .14], [0, .2]] }, { y: .46, p: [[0, -.12], [.18, -.12], [.18, .08], [0, .12]], hi: true }], { m: 'main' })); k.at(.142, 0, -.03, () => { box(k, .012, .2, .2, { b: .004 }); k.at(.008, .02, 0, () => pipe(k, [[0, .05, 0], [.03, .05, 0], [.03, -.03, 0], [0, -.03, 0]], .01, 'metal', 5)) }) })
  k.at(.5, .84, -.08, () => { box(k, .26, .1, .28, { b: .015 }); for (const z of [-.065, .065]) k.at(.01, .05, z, () => { k.lathe([[.058, 0], [.058, .05], [.066, .055], [.066, .075], [.045, .08]], { m: 'main', n: 16, hi: [3] }); k.lathe([[.045, .08], [.045, .03], [0, .03]], { m: 'ink', n: 12 }) }); beam(k, [-.12, .02, .1], [-.2, .18, .1], .05, .05) })
  const place = (x, y, z, from) => { pipe(k, [from, [lerp2(from[0], x), y - .1, z], [x, y - .08, z], [x, y, z]], .022, 'main', 8); k.at(x, y, z, () => k.lathe([[0, 0], [.13, 0], [.15, .012], [.155, .035], [.14, .055], [0, .062]], { m: 'frame', n: 20, hi: [3] })) }
  place(.68, .76, .42, [.26, .94, .3])
  // right: two boxes with dials, the binocular sight, two hand wheels and two seats
  const disc = (y, z, x = -.585) => k.at(x, y, z, () => { lx(k, [[0, -.008], [.058, -.008], [.062, 0]], { m: 'accent', n: 16 }); lx(k, [[0, -.011], [.047, -.011]], { m: 'ink', n: 14 }); k.at(-.012, .016, .004, () => brick(k, .004, .042, .012, { m: 'accent' })) })
  for (const z of [-.24, .26]) { k.at(-.51, 1.42, z, () => { box(k, .14, .19, .32, { b: .015 }); k.at(0, .1, 0, () => k.lathe([[.045, 0], [.045, .03], [0, .035]], { n: 12 })) }); disc(1.425, z - .075); disc(1.425, z + .075); beam(k, [-.32, 1.36, z], [-.46, 1.38, z], .05, .07) }
  k.at(-.41, 1.08, .0, () => { box(k, .2, .3, .24, { b: .02 }); k.at(-.1, .04, .0, () => { box(k, .08, .15, .22, { b: .015 }); for (const z of [-.055, .055]) k.at(-.04, .01, z, () => { lx(k, [[0, -.04], [.036, -.04], [.044, -.02], [.044, 0]], { n: 14, m: 'frame' }); lx(k, [[0, -.043], [.028, -.041]], { n: 12, m: 'glass' }) }) }) }); k.at(-.44, .9, .04, () => k.lathe([[.045, -.12], [.05, -.1], [.05, .08], [.04, .1]], { n: 12 }))
  for (const [z, y] of [[-.42, .98], [.34, .98]]) { k.at(-.42, y, z, () => box(k, .2, .17, .17, { b: .02 })); pipe(k, [[-.5, y, z], [-.6, y - .02, z]], .026, 'metal', 8); put(k, [-.62, y - .02, z], [-1, .1, 0], () => { k.lathe([[.155, 0], [.17, -.017], [.187, 0], [.17, .017], [.155, 0]], { m: 'frame', n: 18 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, 0, .085, () => brick(k, .03, .014, .15)), [0, i / 5 * PI * 2, 0]) }); k.lathe([[0, -.03], [.035, -.03], [.035, .02], [.02, .03], [0, .03]], { m: 'metal', n: 10 }); k.at(0, .01, .17, () => k.lathe([[.016, 0], [.02, .06], [0, .065]], { m: 'trim', n: 8 })) }) }
  place(-.64, .74, .06, [-.26, .94, .12]); place(-.6, .74, -.62, [-.2, .94, -.22]); k.at(-.4, 1.2, .4, () => lx(k, [[0, -.13], [.075, -.13], [.085, -.115], [.085, .1], [0, .1]], { n: 18, hi: [2] })); pipe(k, [[-.36, 1.76, T + .06], [-.45, 1.64, .1], [-.46, 1.56, .36], [-.44, 1.3, .4]], .016, 'main', 6)
  if (shield) {
    const z = y => .78 - (y - .53) * .3, P = (x, y) => [x, y, z(y)], a = panel(k, [P(-.875, 2.1), P(-.18, 2.1), P(-.18, 1.4), P(-.32, 1.33), P(-.32, 1.07), P(-.18, 1.02), P(-.18, .88), P(.18, .88), P(.18, 1.02), P(.32, 1.07), P(.32, 1.33), P(.18, 1.4), P(.18, 2.1), P(.875, 2.1), P(.97, .53), P(-.97, .53)], { out: [0, 0, 1], th: .014, hi: [0, 12] })
    k.mirror(() => {
      const b = panel(k, [P(.875, 2.1), [.89, 2.06, z(2.1) - .11], [1.03, .57, z(.53) - .5], P(.97, .53)], { out: [1, 0, 0], th: .014, hi: [0] }); rivets(k, [.935, 1.6, z(1.6) - .1], [1.0, .72, z(.72) - .1], 6, b.n, .015)
      for (const [x, y0, y1, n] of [[.4, .62, .98, 4], [.4, 1.44, 2.02, 5], [.24, 1.48, 2.02, 5]]) rivets(k, P(x, y0), P(x, y1), n, a.n, .014); rivets(k, P(.84, 2.0), P(.93, .62), 9, a.n, .015); rivets(k, P(.5, .59), P(.86, .59), 4, a.n, .014)
      beam(k, [.3, 1.5, .3], [.62, 1.72, z(1.72) - .022], .045, .05); beam(k, [.3, 1.04, .42], [.6, .9, z(.9) - .022], .045, .05); beam(k, [.31, 1.62, .1], [.27, 1.86, z(1.86) - .022], .035, .04)
    })
    // the gunner's flap and a clip for a rod
    put(k, P(-.6, 1.66), a.n, () => { box(k, .24, .02, .3, { b: .006 }); k.at(0, .012, .13, () => k.rod(.014, .2, { axis: 'x', m: 'metal', n: 6 })); k.at(.07, .014, 0, () => pipe(k, [[0, 0, -.04], [0, .03, -.04], [0, .03, .04], [0, 0, .04]], .008, 'metal', 5)) })
  }
}
const lerp2 = (a, b) => a + (b - a) * .55
/** The 8.8 cm gun of the Flak 36 with its slide, around the trunnions, pointing along +Z: a thick jacket and a thin tube that comes out of it, a long cylinder above, the slide with the brake below, the breech, the loading tray and the toothed arc. bands: camouflage in rings on the barrel, rings: white ones. Returns its muzzle. */
export function flak88Gun(k, { bands, rings = [] } = {}) {
  k.moving('recoil', [0, 0, 0], () => {
    gunTube(k, [[-.36, .15], [.5, .15], [.52, .14], [1.5, .134], [1.52, .142], [1.6, .142], [1.62, .13], [2.24, .124], [2.25, .136], [2.38, .136], [2.4, .098], [2.44, .094], [3.95, .074]], { bore: .046, bands: [...bands ?? [], ...rings], n: 22 })
    // the breech: a square block with a round bay, open behind, and its wedge that slides out to the right
    k.at(0, 0, -.66, () => { box(k, .42, .43, .6, { b: .035 }); k.at(0, 0, -.301, () => { lz(k, [[0, -.006], [.1, -.006], [.12, 0]].map(([a, b]) => [a, b]), { m: 'metal', n: 20 }); lz(k, [[0, -.012], [.082, -.012]], { m: 'ink', n: 18 }) }); k.at(-.215, .0, -.12, () => box(k, .03, .26, .22, { m: 'metal', b: .008 })); k.at(-.22, .12, .14, () => box(k, .05, .12, .14, { b: .012 })); k.at(.05, .235, -.1, () => box(k, .2, .05, .3, { b: .012 })); k.at(-.17, .24, -.2, () => k.lathe([[.022, 0], [.022, .1], [0, .105]], { m: 'frame', n: 8 })) })
  })
  // the slide below, with the brake in it
  k.at(0, -.235, .5, () => box(k, .27, .16, 2.1, { b: .02 })); k.mirror(() => { k.at(.145, -.17, .5, () => box(k, .05, .03, 2.1, { b: .006 })); rivets(k, [.136, -.25, -.3], [.136, -.25, 1.4], 9, [1, 0, 0], .014) }); k.at(0, -.24, 0, () => lz(k, [[.092, 1.5], [.092, 1.72], [.08, 1.75], [.04, 1.76], [0, 1.76]], { n: 18, hi: [1] }))
  // the cylinder above, in two saddles; a strap runs down from its front to the slide
  k.at(0, .305, 0, () => { ringed(k, [[0, -.34], [.05, -.34], [.05, -.27], [.1, -.26], [.118, -.24], [.118, -.12], [.108, -.1], [.108, 1.4], [.118, 1.41], [.118, 1.5], [.1, 1.53], [.045, 1.54], [.04, 1.58], [0, 1.58]], bands ? [[.0, .42, 'trim'], [.78, 1.2, 'panel']] : [], { n: 20 }); lz(k, [[0, -.42], [.026, -.42], [.026, -.34]], { m: 'metal', n: 8 }) }); for (const z of [-.1, .3]) k.mirror(() => panel(k, [[.15, -.1, z], [.15, .12, z], [.11, .3, z], [.03, .36, z], [.03, .2, z], [.1, .08, z]], { out: [0, 0, 1], th: .03 })); k.at(0, .16, .1, () => box(k, .15, .1, .5, { b: .01 }))
  k.mirror(() => pipe(k, [[0, .43, 1.12], [.09, .4, 1.12], [.135, .3, 1.12], [.155, .1, 1.12], [.155, -.18, 1.12]], .018, 'main', 6))
  k.mirror(() => { k.at(.2, -.04, 0, () => box(k, .1, .22, .34, { b: .02 })); beam(k, [.2, -.12, .1], [.15, -.22, .4], .05, .08) }) // it hangs on the trunnions here
  // the tray for the next round, behind and below the breech
  k.at(0, -.3, -1.0, () => { k.at(0, -.05, .0, () => box(k, .28, .02, 1.25, { b: .005 })); k.mirror(() => panel(k, [[.14, -.06, .62], [.14, .07, .62], [.14, .07, -.5], [.14, -.0, -.62], [.14, -.06, -.62]], { out: [1, 0, 0], th: .02, hi: [1] })); k.mirror(() => k.at(.158, .055, .0, () => box(k, .04, .025, 1.0, { b: .005 }))) }); pipe(k, [[-.16, -.22, -.7], [-.24, -.2, -.75], [-.24, -.2, -1.15], [-.17, -.22, -1.2]], .015, 'metal', 6)
  // the toothed arc below and the brass scale beside it
  const sector = (x, r0, r1, a0, a1, th, m) => { const A = bow([0, 0], r1, a0, a1, 10), B = bow([0, 0], r0, a0, a1, 10).reverse(); return panel(k, [...A, ...B].map(([z, y]) => [x, y, z]), { out: [Math.sign(x), 0, 0], th, m }) }
  for (const x of [.12]) { sector(x, .5, .6, PI - .5, PI + 1.1, .06, 'main'); k.one(() => { for (let i = 0; i < 26; i++) { const a = PI - .48 + i * .0625; k.at(x - .03, 0, 0, () => k.at(0, .605, 0, () => brick(k, .062, .03, .02, { m: 'metal' })), [a, 0, 0]) } }) ; for (const a of [PI - .4, PI + .25, PI + 1.0]) beam(k, [x - .03, Math.cos(a) * .1, Math.sin(a) * .1], [x - .03, Math.cos(a) * .52, Math.sin(a) * .52], .05, .06) }
  sector(-.37, .44, .49, PI - .35, PI + .95, .012, 'metal'); for (const a of [PI - .25, PI + .3, PI + .85]) beam(k, [-.36, Math.cos(a) * .06, Math.sin(a) * .06], [-.36, Math.cos(a) * .45, Math.sin(a) * .45], .025, .035)
  return [0, 0, 3.95]
}

// 8.8 cm Flak 36: a very long barrel whose thin tube comes out of a thick jacket, a fat cylinder above it and two more below, a tall leaning shield with a wing at each side, a cone-shaped pedestal, and a wide cross of four legs with a jack at each end; the wheels are off.
models['de-flak-36'] = {
  family: 'de-flak-88', real: true, paint: DE, paints: { dak: SAND },
  build(rig, u) {
    const camo = camoOf(u, 25, 1.9, .5), up = .12
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => flak88Cross(k))))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => coat(k, { camo, off: [2, 0, 5] }, () => real(k, () => flak88Mount(k, { painted: camo.length > 0 }))))
    const rings = [2.58, 2.66, 2.74, 2.82].map(z => [z, z + .035, 'accent']), bands = camo.length ? [[.62, 1.05, 'panel'], [1.62, 2.02, 'trim'], [3.05, 3.42, 'panel']] : undefined // the white rings count what it hit
    let at; const g = rig.add('main', rig.node(tur, AXIS.map(v => v * M), [-up, 0, 0]), k => coat(k, { camo, off: [0, 4, 2] }, () => real(k, () => { at = flak88Gun(k, { bands, rings }) })))
    rig.main = { ...g, mouth: [at.map(v => v * M)] }
    return { tur }
  },
}
