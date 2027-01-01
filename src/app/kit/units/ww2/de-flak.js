// German anti-aircraft guns on their firing platforms: the wheels are off, nobody sits in the seats yet.
import { ShapeUtils, Vector2 } from 'three'
import { both, rect } from '../../shape.js'
import { cross, dot, fin, sub } from '../../forms.js'
import { begin, coat, patches } from './armour.js'
import { along, daub } from './de-guns-3.js'
import { lean } from './de-trucks.js'
import { M, beam, bent, bow, box, brick, gunTube, handWheel, painted, panel, pipe, plain, put, real, ringed, rivets } from './rolling.js'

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
  k.lathe([[.022, 0], [.022, h - .02], [.05, h]], { m: 'main', n: 10 }); k.at(0, h, 0, () => { k.lathe([[0, -.012], [.12, 0], [.17, .02], [.185, .042], [.17, .046], [.12, .024], [0, .012]], { m, n: 16, hi: [3] }); if (back) { pipe(k, [[0, .01, -.12], [0, .02, -.21], [0, .16, -.24]], .016, 'main'); k.at(0, .2, -.235, () => bent(k, [[-.02, .06], [.0, .0], [-.01, -.06]].map(([z, y]) => [z, y]), -.13, .13, .014, { m })) } })
}
const quadOf = (k, a, b, c, d, n, ink) => (dot(cross(sub(c, a), sub(d, b)), n) < 0 ? k.quad(d, c, b, a, n, ink) : k.quad(a, b, c, d, n, ink))
/** The magazine of 20 rounds of the 2 cm Flak 30 and 38, in metres: it comes out along +X from its mouth at 0 and bends forward to +Z like a flat banana, l long, w from front to back (a round is .2 m long), t thick, eight pressed ribs along each face, a row of small holes between them, a plate at its end. n: how many pieces the bend has. */
export function flakMagazine(k, { l = .285, w = .215, t = .056, n = 5, m = 'frame' } = {}) {
  const R = .85, h = t / 2, at = (s, v, y) => { const a = s / R; return [Math.sin(a) * (R - v), y, R - Math.cos(a) * (R - v)] }, way = s => [-Math.sin(s / R), 0, Math.cos(s / R)], S = Array.from({ length: n + 1 }, (_, i) => i / n * l), A = Array.from({ length: n + 1 }, (_, i) => .03 + i / n * (l - .058))
  k.one(() => {
    begin(k, m); quadOf(k, at(0, -w / 2, -h), at(0, w / 2, -h), at(0, w / 2, h), at(0, -w / 2, h), [-1, 0, 0])
    for (let i = 0; i < n; i++) { const [a, b] = [S[i], S[i + 1]], f = way((a + b) / 2); for (const s of [1, -1]) { quadOf(k, at(a, -w / 2, s * h), at(a, w / 2, s * h), at(b, w / 2, s * h), at(b, -w / 2, s * h), [0, s, 0]); quadOf(k, at(a, s * w / 2, -h), at(a, s * w / 2, h), at(b, s * w / 2, h), at(b, s * w / 2, -h), f.map(x => x * s)) } }
    for (const s of [1, -1]) for (let j = 0; j < 8; j++) { const v = (j - 3.5) * w * .112, q = .0065, y = s * (h + .005), up = [0, s, 0]; for (let i = 0; i < n; i++) { const [a, b] = [A[i], A[i + 1]], f = way((a + b) / 2); for (const e of [1, -1]) quadOf(k, at(a, v + e * q, s * h), at(b, v + e * q, s * h), at(b, v, y), at(a, v, y), [f[0] * e * .9, s * .44, f[2] * e * .9], up) } }
    begin(k, 'ink'); for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const c = l * (.24 + i * .17), y = s * (h + .002); quadOf(k, at(c - .006, -.005, y), at(c - .006, .005, y), at(c + .006, .005, y), at(c + .006, -.005, y), [0, s, 0]) }
  })
  const e = at(l, 0, 0); k.at(e[0], 0, e[2], () => brick(k, .018, t + .012, w + .012, { m }), [0, -l / R, 0])
}
/** The 2 cm Flak 38 along +Z, its middle at the pivot: 2.25 m long, with a cone at the muzzle. side: where its magazine sticks out (1 = left, 0: none). fine: false draws it with fewer faces, for a mount of four. mag: where the magazine sits along the gun; on a mount with a ring at each side it must pass through the ring. Returns the place of the muzzle. */
export function flak38Gun(k, side = 1, { m = 'frame', fine = true, mag = fine ? -.045 : -.14 } = {}) {
  const b = (x, y, z, w, h, l, q = m) => k.at(x, y, z, () => box(k, w, h, l, { m: q, b: fine ? .01 : 0 }))
  b(0, 0, -.22, .1, .12, .62); b(0, -.075, -.18, .07, .05, .44); b(0, .066, -.3, .06, .03, .3); b(0, .005, -.58, .07, .085, .14); b(side * .062, .02, -.02, .03, .07, .16, 'metal')
  k.moving('recoil', [0, 0, 0], () => lz(k, [[0, .06], [.056, .06], [.056, .34], [.046, .36], [.046, .62], [.052, .63], [.052, .72], [.034, .74], [.03, .96], [.025, 1.38], [.034, 1.385], [.034, 1.44], [.03, 1.45], [.052, 1.66], [.038, 1.66], [.028, 1.6], [0, 1.6]], { m, n: 12, hi: [11, 13] }))
  k.one(() => { for (const z of [1.49, 1.54]) for (const a of [0, 1.57, 3.14, -1.57]) k.at(0, 0, z, () => k.at(0, .033 + (z - 1.45) * .1, 0, () => brick(k, .014, .006, .024, { m: 'ink' })), [0, 0, a]) })
  if (side) k.at(side * .045, 0, mag, () => k.at(0, 0, 0, () => flakMagazine(k, { n: fine ? 5 : 3, m }), [0, 0, side * -.06], [side, 1, 1]))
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
    k.mirror(() => { pipe(k, [[.3, .47, .3], [.3, .55, .52], [.29, .8, .78], [.265, .98, .9], [.2, 1.0, .92]], .022, 'main', 6); pipe(k, [[.235, .5, .79], [.24, .72, .86], [.24, .97, .91]], .02, 'main', 6) }); k.at(0, .99, .915, () => box(k, .5, .06, .035, { b: .01 }))
    // at both sides: a rack for six magazines, slatted foot boards behind it
    k.mirror(() => {
      k.at(.54, 0, -.185, () => { k.at(0, .42, 0, () => box(k, .34, .035, .5, { b: .008 })); k.at(-.16, .5, 0, () => box(k, .02, .16, .5, { b: .005 })); for (let i = 0; i < 7; i++) k.at(0, .52, -.225 + i * .075, () => panel(k, [[-.16, .09, 0], [.05, .09, 0], [.17, -.02, 0], [.17, -.09, 0], [-.16, -.09, 0]], { out: [0, 0, 1], th: .014 })); k.one(() => { for (const i of [0, 1, 2, 4, 5]) k.at(-.03, .53, -.188 + i * .075, () => brick(k, .2, .2, .042, { m: 'frame' })) }); k.at(-.02, .43, .27, () => k.lathe([[.03, 0], [.03, .22], [0, .22]], { m: 'main', n: 10 })) })
      if (seats) { k.at(.5, .42, -.66, () => { for (const x of [-.15, .15]) k.at(x, 0, 0, () => box(k, .03, .035, .52, { b: .005 })); k.one(() => { for (let i = 0; i < 7; i++) k.at(0, .024, -.22 + i * .073, () => brick(k, .36, .016, .04, { m: 'metal' })) }) }); beam(k, [.3, .42, -.35], [.4, .42, -.5], .05, .05); k.at(.68, .42, -.82, () => flakSeat(k, .42)); beam(k, [.5, .42, -.82], [.68, .43, -.82], .04, .04) }
    })
    // behind: the gunner's seat on its two arms, the hand wheels, the pedals
    if (seats) { for (const s of [1, -1]) beam(k, [s * .16, .72, -.3], [s * .1, .76, -1.1], .05, .07); k.at(0, .76, -1.0, () => box(k, .26, .05, .16, { b: .01 })); k.at(0, .75, -1.12, () => flakSeat(k, .13)); k.mirror(() => { put(k, [.13, .52, -.62], [0, .6, -1], () => box(k, .1, .02, .16, { m: 'frame', b: .005 })); beam(k, [.13, .46, -.45], [.13, .5, -.62], .03, .03) }) }
    k.mirror(s => { k.at(.24, s > 0 ? .98 : .9, -.5, () => box(k, .14, .16, .22, { b: .02 })); const y = s > 0 ? 1.03 : .92; pipe(k, [[.26, y, -.56], [.33, y + .01, -.68]], .022, 'metal', 6); put(k, [.34, y + .01, -.7], [.5, .2, -1], () => flakWheel(k, .16)) }); pipe(k, [[-.24, .9, -.56], [0, .88, -.6], [.24, .98, -.56]], .02)
    // the sight: a curved box arm that reaches back over the gunner's head, a head with a lever, and the rod that tilts it with the guns
    fin(k, [[-.12, 1.3], [-.1, 1.54], [-.4, 1.66], [-.78, 1.74], [-.93, 1.73], [-.97, 1.67], [-.93, 1.6], [-.72, 1.55], [-.42, 1.42], [-.3, 1.26]], .15); k.mirror(() => k.one(() => { for (let i = 0; i < 4; i++) k.at(.078, 1.47 + i * .024, -.33 - i * .07, () => brick(k, .012, .13, .022)) })); k.mirror(() => { put(k, [.074, 1.63, -.68], [1, 0, 0], () => { box(k, .2, .03, .13, { b: .008 }); k.at(0, .015, 0, () => box(k, .12, .014, .07, { b: .004 })) }, [0, 1, -.22]) }); k.at(-.1, 1.67, -.9, () => lx(k, [[0, 0], [.055, 0], [.065, .012], [.065, .188], [.055, .2], [0, .2]], { n: 16, hi: [1, 3] }))
    k.at(0, 0, 0, () => fin(k, [[-.72, 1.7], [-.84, 1.7], [-.8, 1.85], [-.78, 2.0], [-.72, 2.02], [-.68, 1.98], [-.7, 1.84]], .05, { b: .01 })); k.at(-.06, 1.97, -.73, () => lx(k, [[0, 0], [.04, 0], [.04, .19], [0, .19]], { m: 'metal', n: 12 })); const c = Math.cos(up), e = Math.sin(up); pipe(k, [[.11, 1.97, -.73], [.33, Y + .5 * c + .56 * e, .56 * c - .5 * e]], .021, 'main', 6)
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
  lx(k, [[.45, -.21], [.47, -.2], [.47, .2], [.45, .21]], { n: 32 }); for (const x of [-.09, .07]) lx(k, [[.47, x], [.482, x + .003], [.482, x + .017], [.47, x + .02]], { n: 32 })
  k.at(0, .41, .27, () => box(k, .42, .03, .03), [PI / 4, 0, 0]); k.at(0, 0, .5, () => k.rod(.02, .52, { axis: 'x', n: 8 }), [0, 0, 0])
  const at = []
  k.mirror(s => {
    k.at(.21, 0, 0, () => { lx(k, [[.545, 0], [.56, .008], [.56, .024], [.545, .032], [.1, .032]], { n: 36, hi: [2] }); lx(k, [[.44, 0], [.545, 0]], { n: 30 }); k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.at(.032, Math.cos(a) * .5, Math.sin(a) * .5, () => lx(k, [[.016, 0], [0, .012]], { n: 5 })) } }) })
    // the band in front, wide where the guns come through
    const L = bow([0, 0], .66, 2.3, .45, 12), W = L.map((_, i) => { const t = Math.abs(i / 12 - .5) * 2; return [.245, .47 - .1 * t ** 4] }); bent(k, L, .245, .47, .02, { wide: W, soft: true }); for (const a of [2.2, 1.57, .6]) beam(k, [.25, Math.cos(a) * .55, Math.sin(a) * .55], [.25, Math.cos(a) * .65, Math.sin(a) * .65], .03, .05)
    k.one(() => { for (const a of [2.12, 1.85, 1.57, 1.29, .98, .68]) for (const x of [.27, .435]) put(k, [x, Math.cos(a) * .66, Math.sin(a) * .66], [0, Math.cos(a), Math.sin(a)], () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) })
    for (const y of [.18, -.18]) {
      k.at(.36, y, 0, () => { at.push([s * .36, y, 1.71]); k.at(0, 0, .05, () => plain(k, () => lean(k, () => flak38Gun(k, 1, { fine: false })))); k.at(0, 0, .58, () => lz(k, [[.075, 0], [.082, .02], [.082, .1], [.07, .12], [.056, .12]], { n: 18, hi: [2] })) })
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

// ================================================================ the single 2 cm guns
/** A round bar along X with its middle here. */
const across = (k, r, l, o) => k.at(-l / 2, 0, 0, () => k.rod(r, l, { axis: 'x', ...o }))
const face = (k, a, b, c, d, n) => (dot(cross(sub(c, a), sub(d, b)), n) < 0 ? k.quad(d, c, b, a, n) : k.quad(a, b, c, d, n))
/** An outline with round corners: each corner [u, v] is cut r before it and after it, in n steps. */
export const rounded = (P, r = .03, n = 3) => P.flatMap((p, i) => { const cut = q => { const d = [q[0] - p[0], q[1] - p[1]], t = Math.min(r / Math.hypot(...d), .45); return [p[0] + d[0] * t, p[1] + d[1] * t] }, A = cut(P[(i + P.length - 1) % P.length]), B = cut(P[(i + 1) % P.length]); return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, s = 1 - t; return [0, 1].map(x => s * s * A[x] + 2 * s * t * p[x] + t * t * B[x]) }) })
/** A flat plate with holes right through it. out and each of the holes: corners [u, v]. at(u, v, w): the place of a point, w = 0 on one face and th on the other. spots: camouflage with a round outline on it, [u, v, half length, half width, turn, colour] each; then a coat() around it leaves it alone. */
export function pierced(k, out, holes, at, th, { m = 'main', spots } = {}) {
  const V = l => l.map(p => new Vector2(...p)), all = [out, ...holes].flat(), T = ShapeUtils.triangulateShape(V(out), holes.map(V)), o = at(0, 0, 0), N = sub(at(0, 0, 1), o), L1 = Math.hypot(...N), dir = (u, v) => sub(at(u, v, 0), o), h = .0016 / L1
  const flat = (P, w, s) => { for (let i = 1; i + 1 < P.length; i++) { const [a, b, c] = [P[0], P[i], P[i + 1]].map(p => at(...p, w)), n = N.map(v => v * s); if (dot(cross(sub(b, a), sub(c, a)), n) < 0) k.tri(a, c, b, n); else k.tri(a, b, c, n) } }
  const rim = (a, b, s, g = 0) => { const n = dir((b[1] - a[1]) * s, (a[0] - b[0]) * s), l = Math.hypot(...n) || 1, q = n.map(v => v / l * g); face(k, ...[at(...a, -h * !!g), at(...b, -h * !!g), at(...b, th + h * !!g), at(...a, th + h * !!g)].map(p => p.map((v, i) => v + q[i])), n) }
  const walls = fn => { for (const [i, L] of [out, ...holes].entries()) { const s = (ShapeUtils.area(V(L)) > 0 ? 1 : -1) * (i ? -1 : 1); L.forEach((a, j) => fn(a, L[(j + 1) % L.length], s)) } }
  const draw = () => {
    k.one(() => { begin(k, m); for (const [w, s] of [[0, -1], [th, 1]]) for (const t of T) flat(t.map(i => all[i]), w, s); walls(rim) })
    if (spots?.length) painted(k, k.piece, () => {
      for (const [q, [u, v, ru, rv, turn = 0, c = 'panel']] of spots.entries()) {
        const C = Math.cos(turn), S = Math.sin(turn), B = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2, e = 1 + .07 * Math.sin(a * 2 + q) + .05 * Math.sin(a * 3 + q * 2), x = Math.cos(a) * ru * e, y = Math.sin(a) * rv * e; return [u + x * C - y * S, v + x * S + y * C] })
        const side = (P, a, b) => { const f = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), R = []; P.forEach((p, i) => { const r = P[(i + 1) % P.length], d = f(p), e = f(r); if (d >= 0) R.push(p); if (d >= 0 !== e >= 0) { const t = d / (d - e); R.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]) } }); return R }
        begin(k, c); for (const t of T) { let Q = t.map(i => all[i]); if (ShapeUtils.area(V(Q)) < 0) Q.reverse(); let P = B; for (let i = 0; i < 3 && P.length; i++) P = side(P, Q[i], Q[(i + 1) % 3]); if (P.length > 2) { flat(P, -h * (1 + q * .4), -1); flat(P, th + h * (1 + q * .4), 1) } }
        walls((a, b, s) => { let t0 = 0, t1 = 1; B.forEach((p, i) => { const r = B[(i + 1) % B.length], f = x => (r[0] - p[0]) * (x[1] - p[1]) - (r[1] - p[1]) * (x[0] - p[0]), d = f(a), e = f(b); if (d < 0 && e < 0) t1 = -1; else if (d < 0) t0 = Math.max(t0, d / (d - e)); else if (e < 0) t1 = Math.min(t1, d / (d - e)) }); if (t1 > t0) { const x = t => [0, 1].map(i => a[i] + (b[i] - a[i]) * t); rim(x(t0), x(t1), s, .0016 * (1 + q * .4)) } })
      }
    })
  }
  if (spots) plain(k, draw); else draw()
}
/** A bolt that levels a platform: a wide washer and a head with two grooves. */
const levelBolt = k => k.lathe([[.054, 0], [.054, .008], [.036, .01], [.036, .024], [.029, .027], [.029, .031], [.036, .034], [.036, .048], [.029, .051], [.029, .055], [.034, .058], [.03, .068], [0, .068]], { m: 'metal', n: 14 })
/** The platform of the 2 cm Flak 30 and 38 on the ground, y = TRIPOD is its top: a flat three-armed casting with pockets, two feet in front, one behind with a spade that looks like a shovel, lifting handles, the rollers that the trailer grabs. The mount turns around its middle. */
export const TRIPOD = .2
export function flakTripod(k, { camo = false } = {}) {
  const G = camo ? 'panel' : 'main', R = camo ? 'trim' : 'main', T = TRIPOD, half = [[0, .5], [.25, .578], [.45, .645], [.6, .735], [.7, .777], [.775, .768], [.818, .71], [.8, .64], [.7, .575], [.635, .5], [.606, .38], [.606, .08], [.54, -.03], [.5, -.08], [.45, -.22], [.37, -.34], [.28, -.43], [.2, -.53], [.14, -.67], [.098, -.82], [.08, -.9], [.076, -1.01]]
  const hole = [[[.3, .49], [.33, .41], [.39, .345], [.445, .31], [.455, .36], [.41, .45], [.35, .5]], [[.415, .53], [.475, .455], [.575, .49], [.6, .555], [.5, .57]], [[.5, .41], [.498, .275], [.58, .26], [.582, .445]], [[.515, .15], [.512, .055], [.578, .045], [.582, .145]]].map(h => rounded(h, .02, 2))
  pierced(k, rounded(both(half), .03, 2), [...hole, ...hole.map(h => h.map(([x, z]) => [-x, z]))], (x, z, w) => [x, T - w, z], .1, { spots: camo ? [[.66, .58, .24, .17, .6, 'panel'], [-.5, .68, .2, .13, -.5, 'trim'], [-.5, .02, .2, .27, .1, 'panel'], [.3, -.36, .24, .13, .9, 'trim'], [-.02, -.86, .2, .1, .3, 'panel']] : undefined }); k.lathe([[.49, T - .09], [.49, T - .1], [0, T - .1]].reverse(), { m: 'frame', n: 30 })
  k.lathe([[.475, T], [.475, T + .012], [.462, T + .02], [.45, T + .02]], { m: 'main', n: 44, hi: [1] })
  const dish = () => flakJack(k, .15, { r: .11, sleeve: .037, crank: false, n: 24 })
  k.mirror(() => {
    k.at(.744, 0, .689, () => { dish(); k.at(0, T, 0, () => levelBolt(k)) })
    pipe(k, [[.265, .155, .57], [.275, .15, .645], [.3, .148, .665], [.43, .148, .715], [.455, .15, .7], [.462, .155, .64]], .011, 'metal', 7) // a handle to lift it
    for (const x of [.43, .56]) panel(k, bow([.475, .235], .035, -1.57, 1.57, 8).concat([[.525, T - .01], [.425, T - .01]]).map(([z, y]) => [x, y, z]), { out: [1, 0, 0], th: .018 }); k.at(0, .24, .475, () => lx(k, [[.024, .42], [.024, .565]], { n: 12 }))
    k.at(.35, T + .012, .335, () => k.at(0, 0, 0, () => { box(k, .11, .024, .035, { b: .006 }); k.at(0, .018, .012, () => box(k, .05, .03, .05, { b: .008 })) }, [0, .8, 0]))
    pipe(k, [[.075, .16, -.865], [.12, .16, -.868], [.135, .16, -.885], [.135, .16, -.965], [.12, .16, -.982], [.07, .16, -.985]], .0115, 'metal', 7)
  })
  k.at(0, 0, -.94, () => { dish(); k.at(0, T, 0, () => levelBolt(k)) })
  k.at(0, T - .05, .505, () => { box(k, .085, .115, .045, { b: .008 }); k.at(0, -.02, .023, () => brick(k, .045, .04, .004, { m: 'ink' })) })
  // the spade: a short neck, then a blade that spreads, with a rib along its middle
  const a = [.066, T - .01, -1.0], b = [.068, .125, -1.1], c = [.135, .03, -1.33]; for (const [p, q] of [[a, b], [b, c]]) panel(k, [p, q, [-q[0], q[1], q[2]], [-p[0], p[1], p[2]]], { out: [0, 1, -.4], th: .022, hi: q === c ? [1] : [] })
  k.mirror(() => { panel(k, [a, b, [b[0], .04, -1.1], [a[0], T - .1, -1.0]], { out: [1, 0, 0], th: .015 }); panel(k, [b, c, [c[0], 0, c[2]], [b[0], .04, -1.1]], { out: [1, 0, -.3], th: .015 }) }); panel(k, [c, [-c[0], c[1], c[2]], [-c[0], 0, c[2]], [c[0], 0, c[2]]], { out: [0, 0, -1], th: .02 })
  beam(k, [0, T - .002, -1.01], [0, .142, -1.1], .036, .03); beam(k, [0, .142, -1.1], [0, .05, -1.31], .036, .03)
  // a raised plate with a cross on the arm behind
  k.at(0, T, 0, () => { k.plate([[-.072, -.6], [.072, -.6], [.052, -.84], [-.052, -.84]], .008, { m: 'main', b: .002 }); for (const s of [1, -1]) beam(k, [s * .06, .009, -.615], [s * -.042, .009, -.825], .012, .008, { b: 0 }) })
}
/** A turntable of these guns, y = 0 at its edge: a ring of bolts, a chequered floor. free: where the floor is open to see, x from and to. */
export function flakTurntable(k, { free = [.2, .36] } = {}) {
  k.lathe([[.452, -.01], [.452, .016], [.444, .022], [.416, .022], [.41, .038], [.404, .042], [0, .042]], { m: 'main', n: 44, hi: [1, 4] }); const id = k.piece
  k.one(() => { for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; k.at(Math.sin(a) * .431, .022, Math.cos(a) * .431, () => k.lathe([[.009, 0], [0, .007]], { n: 5 })) } })
  painted(k, id, () => { for (let i = -6; i <= 6; i++) for (let j = 0; j < 5; j++) { const x = free[0] + (j + .5) * .042, z = i * .058 + (j % 2) * .029; if (Math.hypot(x, z) < .375 && x < free[1] + .03) k.at(x, .0445, z, () => brick(k, .034, .004, .009, { m: 'metal' }), [0, (i + j) % 2 ? .78 : -.78, 0]) } })
}
/** Where the 2 cm Flak 38 tilts, above its turntable and before the middle of it. */
export const F38 = [0, .595, .309]
/** All of the 2 cm Flak 38 that turns but does not tilt, y = 0 at the edge of its turntable: two side plates that each hold a big open ring, a box on their tails, the arm of the sight, gears at the right, the hand wheel and the seat behind, a tray for magazines at the left. up: how far the gun points up, for the arm of the sight. Good for half-tracks too. camo: green and red-brown on its sand colour. */
export function flak38Mount(k, { up = 0, seat = true, camo = false } = {}) {
  const G = camo ? 'panel' : 'main', R = camo ? 'trim' : 'main', spots = camo ? [[-.36, .5, .2, .13, .2, 'panel'], [.4, .2, .1, .15, .2, 'trim'], [-.05, .15, .17, .1, .5, 'panel'], [.25, .8, .2, .07, -.1, 'panel'], [-.3, .18, .09, .13, -.4, 'trim']] : undefined
  const [, Y, Z] = F38; flakTurntable(k)
  const out = [[.432, .04], [.482, .09], [.498, .2], [.512, .38], ...bow([Z, Y], .222, 1.85, -1.22, 20), [.03, .64], [-.03, .592], [-.35, .582], [-.563, .548], [-.563, .522], ...rounded([[-.463, .482], [-.33, .445], [-.238, .37], [-.238, .24], [-.3, .19]], .05, 2).slice(3, -3), [-.43, .11], [-.437, .04]]
  const holes = [rounded([[.385, .262], [.36, .295], [.25, .292], [.14, .305], [.085, .25], [.09, .125], [.13, .115], [.34, .122]], .03), rounded([[-.015, .25], [-.07, .285], [-.165, .3], [-.24, .118], [-.02, .112]], .03), rounded([[-.008, .515], [-.148, .512], [-.165, .385], [-.005, .398]], .025), bow([Z, Y], .19, 0, PI * 2 - .157, 39)]
  for (const s of [1, -1]) {
    const x = s > 0 ? .165 : -.135, at = (z, y, w) => [x - s * w, y, z]; pierced(k, out, holes, at, .036, { spots })
    k.at(x, Y, Z, () => k.at(0, 0, 0, () => {
      lx(k, [[.19, -.052], [.229, -.052], [.229, -.038], [.213, -.031], [.213, -.014], [.229, -.007], [.229, .008], [.222, .012], [.198, .012], [.19, .006], [.19, -.052]], { n: 48, hi: [6, 7] })
      panel(k, [...bow([0, 0], .196, 1.66, 4.34, 20), ...bow([0, 0], .153, 1.66, 4.34, 20).reverse()].map(([z, y]) => [-.012, y, z]), { out: [1, 0, 0], th: .02 }); k.one(() => { for (let i = 0; i < 11; i++) { const a = 1.8 + i * .24; k.at(-.012, Math.cos(a) * .175, Math.sin(a) * .175, () => lx(k, [[.011, 0], [0, .01]], { n: 5 })) } })
      for (const a of [-.55, 1.57]) k.at(.0, Math.cos(a) * .215, Math.sin(a) * .215, () => lx(k, [[.017, .006], [.017, .022], [0, .024]], { n: 8 }))
    }, [0, 0, 0], [s, 1, 1]))
    beam(k, [x - s * .018, .05, .43], [x - s * .018, .05, -.43], .05, .03); for (const y of [.34, .12]) k.at(x - s * .02, y, .508 - (.34 - y) * .06, () => box(k, .05, .06, .03, { b: .006 }))
  }
  // the spring that balances the gun lies in a long tube between the plates
  pipe(k, [[.02, .31, .36], [.02, .1, -.26]], .032, 'main', 12); k.at(.015, .065, .43, () => box(k, .27, .05, .05, { b: .008 })); k.at(.015, .36, -.19, () => across(k, .016, .27, { m: 'main', n: 8 })); k.at(.015, .2, .03, () => across(k, .02, .27, { m: 'main', n: 8 }))
  // in front: a box for small things on a link
  k.at(.002, .189, .612, () => { box(k, .19, .184, .112, { m: G, b: .008 }); k.at(0, .094, 0, () => box(k, .196, .012, .118, { m: G, b: .004 })); for (const x of [-.055, .055]) k.at(x, .088, .058, () => box(k, .03, .03, .01, { m: G, b: .003 })); pipe(k, [[.095, .03, -.03], [.125, .03, -.03], [.125, .03, .03], [.095, .03, .03]], .007, 'metal', 6) })
  k.at(0, .295, .56, () => { across(k, .018, .15, { m: 'main', n: 9 }); for (const x of [-.055, .055]) k.at(x, .005, 0, () => box(k, .022, .045, .045, { b: .005 })); pierced(k, rounded([[-.042, 0], [.042, 0], [.042, .15], [.03, .175], [-.03, .175], [-.042, .15]], .012, 2), [rounded([[-.022, .03], [.022, .03], [.022, .12], [-.022, .12]], .012, 2)], (x, y, w) => [x, y, .012 - y * .1 - w], .022); k.at(0, .17, -.01, () => across(k, .014, .1, { m: 'metal', n: 8 })) })
  // on the tails: a plate, a box with a lid, and the bracket that carries the arm of the sight
  k.at(-.004, .553, -.452, () => box(k, .335, .018, .25, { b: .005 })); k.at(.011, .606, -.463, () => box(k, .29, .09, .2, { b: .012 })); k.at(.062, .655, -.463, () => { box(k, .182, .016, .188, { b: .005 }); k.at(0, .008, 0, () => k.lathe([[.018, 0], [.018, .018], [.03, .02], [.03, .036], [0, .04]], { m: 'metal', n: 10 })); for (const x of [-.055, .055]) k.at(x, .008, .02, () => k.lathe([[.014, 0], [.014, .016], [0, .019]], { m: 'metal', n: 8 })) })
  k.at(.011, .6, -.564, () => box(k, .07, .026, .004, { m: 'metal', b: .001 })); k.at(-.083, 0, 0, () => fin(k, [[-.562, .645], [-.37, .645], [-.37, .7], [-.4, .712], [-.44, .745], [-.5, .8], [-.58, .8], [-.6, .745]], .1, { m: R, b: .01 }))
  k.at(0, .766, -.542, () => { lx(k, [[0, -.142], [.066, -.142], [.066, -.05], [.073, -.048], [.073, -.034], [.066, -.028], [.05, -.026], [.044, -.012], [0, -.012]], { m: R, n: 24, hi: [3, 6] }); k.one(() => { for (let i = 0; i < 6; i++) k.at(-.028, Math.cos(i * PI / 3 + .5) * .06, Math.sin(i * PI / 3 + .5) * .06, () => lx(k, [[.008, 0], [0, .008]], { n: 5, m: 'metal' })) }); lx(k, [[0, -.215], [.045, -.215], [.055, -.205], [.055, -.146], [0, -.146]], { n: 20, hi: [1] }) })
  const q = up - .05, C = Math.cos(q), E = Math.sin(q)
  k.at(-.178, .766, -.542, () => {
    fin(k, [[0, .052], [.06, .05], [.31, .036], [.34, .02], [.34, -.03], [.3, -.036], [.05, -.05], [0, -.052]], .056, { m: G, b: .008 }); k.at(0, .052, .045, () => box(k, .05, .02, .07, { m: G, b: .006 })); k.at(.028, .01, .2, () => lx(k, [[.02, 0], [.02, .01], [.012, .012]], { n: 12 }))
    // the sight itself: a small box with an eyepiece, a dial and a knob on top
    k.at(-.05, .015, .37, () => k.at(0, 0, 0, () => { box(k, .15, .085, .09, { m: 'frame', b: .01 }); k.at(-.03, -.01, -.045, () => lz(k, [[0, -.075], [.026, -.075], [.03, -.06], [.03, -.03], [.02, -.025], [.02, 0]], { m: 'frame', n: 14 })); k.at(-.03, -.01, -.122, () => lz(k, [[0, 0], [.02, .001]], { m: 'glass', n: 12 })); k.at(-.03, -.005, .045, () => lz(k, [[.034, 0], [.034, .02], [.026, .022]], { m: 'frame', n: 14 })); k.at(-.03, -.005, .066, () => lz(k, [[.027, 0], [0, .002]], { m: 'glass', n: 14 })); k.at(.035, .042, 0, () => k.lathe([[.012, 0], [.012, .02], [.024, .022], [.024, .038], [0, .04]], { m: 'metal', n: 10 })); k.at(-.075, .02, 0, () => lx(k, [[0, -.02], [.03, -.02], [.034, -.008], [.034, 0]], { m: 'frame', n: 14 })); k.at(-.098, .02, 0, () => lx(k, [[0, 0], [.024, .001]], { m: 'accent', n: 12 })) }, [0, 0, 0], 1.2))
  }, [-q, 0, 0]); pipe(k, [[-.14, .766 + .262 * E - .046 * C, -.542 + .262 * C + .046 * E], [-.105, .43, -.14]], .013, 'main', 8)
  // right: the gears that tilt the gun, with a round ribbed wheel and its crank
  k.at(-.19, .45, -.16, () => { box(k, .1, .15, .3, { m: G, b: .03 }); for (const z of [-.09, .03]) k.at(-.05, .0, z, () => lx(k, [[0, -.014], [.045, -.014], [.05, 0]], { m: G, n: 14 })) }); k.at(0, .45, -.06, () => { lx(k, [[0, -.25], [.09, -.25], [.1, -.235], [.1, -.14]], { n: 24, hi: [1] }); lx(k, [[.055, -.345], [.06, -.25]], { n: 16 }) })
  k.at(-.345, .452, -.085, () => { lx(k, [[0, -.036], [.025, -.036], [.032, -.026], [.098, -.022], [.112, -.01], [.112, 0], [.1, .004], [0, .004]], { n: 32, hi: [3, 4] }); k.one(() => { for (let i = 0; i < 8; i++) k.at(-.024, 0, 0, () => k.at(0, .064, 0, () => brick(k, .012, .062, .014)), [i * PI / 4, 0, 0]) }); k.at(-.02, -.055, .03, () => { k.at(-.02, 0, 0, () => box(k, .03, .036, .036, { b: .008 })); lx(k, [[0, -.15], [.016, -.15], [.02, -.135], [.02, -.05], [.014, -.035]], { m: 'trim', n: 10, hi: [1] }) }) })
  // behind: the flat hand wheel that turns the gun lies on its gear box, with an upright grip
  k.at(-.045, .1, -.415, () => { k.plate(rounded([[-.115, .1], [.15, .1], [.15, -.06], [.06, -.11], [-.115, -.11]], .02, 2), .085, { m: 'main', b: .01 }); k.at(-.03, .08, -.02, () => k.lathe([[.06, 0], [.06, .035], [.045, .05]], { n: 16 })); k.at(-.1, .03, -.1, () => k.lathe([[.012, -.04], [.012, -.01], [.03, -.008], [.03, .008], [0, .01]].map(([r, z]) => [r, -z]).reverse(), { axis: 'z', m: 'metal', n: 8 })) })
  k.at(-.07, .225, -.44, () => { k.lathe([[0, -.012], [.095, -.012], [.113, -.004], [.115, .006], [.106, .012], [.07, .008], [.066, .014], [.03, .014], [.026, .02], [0, .022]], { m: 'frame', n: 30, hi: [3] }); k.one(() => { for (let i = 0; i < 8; i++) k.at(0, .01, 0, () => k.at(0, 0, .086, () => brick(k, .01, .008, .032, { m: 'frame' })), [0, i * PI / 4, 0]) }); k.at(-.075, .008, .06, () => { k.lathe([[.016, 0], [.022, .012], [.022, .075], [.015, .09], [0, .092]], { m: 'trim', n: 12, hi: [3] }) }) })
  if (seat) {
    panel(k, rounded([[-.262, .44], [-.512, .445], [-.535, .625], [-.28, .615]], .035, 3).map(([x, z]) => [x, .205 - (z - .44) * .44, -z]), { out: [0, 1, 0], th: .014, m: 'frame' }); k.one(() => { for (const x of [-.34, -.46]) k.at(x, .137, -.57, () => k.at(0, 0, 0, () => brick(k, .02, .006, .012, { m: 'ink' })), [-.41, 0, 0]) })
    beam(k, [-.12, .07, -.3], [-.36, .1, -.5], .05, .045); beam(k, [-.36, .1, -.48], [-.4, .1, -.66], .05, .03); pipe(k, [[-.29, .1, -.672], [-.52, .1, -.682]], .018, 'main', 10); k.at(-.54, .1, -.683, () => lx(k, [[0, -.014], [.034, -.014], [.034, 0], [.02, .006], [.02, .02]], { m: 'metal', n: 6 }))
    pipe(k, [[-.43, .11, -.678], [-.44, .19, -.69], [-.49, .33, -.7], [-.505, .4, -.685], [-.51, .415, -.63]], .017, 'main', 10)
    const back = [[-.4, -.545], [-.455, -.577], [-.51, -.592], [-.57, -.592], [-.625, -.58], [-.68, -.556]]; for (let i = 0; i + 1 < back.length; i++) { const [a, b] = [back[i], back[i + 1]]; panel(k, [[a[0], .385, a[1]], [b[0], .385, b[1]], [b[0], .45, b[1] - .01], [a[0], .45, a[1] - .01]], { out: [0, 0, 1], th: .02, m: 'frame' }) }
  }
  // right in front: the rest for his feet on a hinge, with a bent bar beside it
  k.at(-.2, .09, .44, () => box(k, .11, .075, .085, { b: .01 })); pipe(k, [[-.15, .09, .47], [-.47, .09, .47]], .013, 'metal', 8); panel(k, rounded([[-.25, .12], [-.43, .12], [-.43, -.01], [-.25, -.01]], .015, 2).map(([x, t]) => [x, .115 + (.12 - t) * .72, .455 - (.12 - t) * .85]), { out: [0, 1, 1], th: .01, m: 'frame' }); pipe(k, [[-.455, .07, .47], [-.455, .25, .485], [-.453, .315, .465], [-.445, .335, .42]], .014, 'main', 8)
  // left: the open tray that holds two magazines, and the maker's plate
  k.at(.168, 0, -.072, () => {
    for (const s of [1, -1]) panel(k, rounded([[0, .55], [.045, .55], [.115, .46], [.115, .32], [0, .305]], .02, 2).map(([x, y]) => [x, y, s * .112]), { out: [0, 0, s], th: .007 }); panel(k, [[0, .312, .11], [.113, .325, .11], [.113, .325, -.11], [0, .312, -.11]], { out: [0, 1, 0], th: .008 }); k.at(.113, .34, 0, () => box(k, .006, .04, .222, { b: .002 }))
    for (const s of [1, -1]) beam(k, [.003, .33, s * .1], [.003, .54, s * -.1], .006, .014, { b: 0 }); for (const z of [-.08, .08]) k.at(.004, .556, z, () => { box(k, .022, .03, .022, { b: .005 }); k.at(.014, -.014, 0, () => k.lathe([[.007, -.03], [.007, .02], [0, .022]], { m: 'metal', n: 6 })) })
  })
  k.at(.1665, .512, -.285, () => { box(k, .005, .082, .06, { m: 'metal', b: .001 }); for (const y of [-.018, .018]) k.at(.003, y, 0, () => brick(k, .003, .024, .044, { m: 'frame' })) })
  k.at(.172, .33, .46, () => { k.at(0, .03, 0, () => box(k, .022, .05, .03, { b: .006 })); beam(k, [.01, .03, 0], [.012, -.1, -.012], .014, .02, { m: 'metal' }) }); k.at(.17, .2, -.395, () => { k.at(0, .03, 0, () => box(k, .022, .05, .03, { b: .006 })); beam(k, [.01, .03, 0], [.012, -.1, -.0], .014, .02, { m: 'metal' }) }); k.at(.17, .13, .07, () => { lx(k, [[.02, 0], [.02, .018], [0, .02]], { n: 10 }); beam(k, [.012, 0, 0], [.012, .09, .02], .014, .024); k.at(.012, .09, .02, () => lx(k, [[0, -.012], [.018, -.012], [.018, .02], [0, .022]], { n: 9 })) })
}
/** The 2 cm Flak 38 of the army's mount with its cradle, its middle at the pivot and along +Z, 2.26 m long: a stepped sleeve, a thin barrel with a long cone, a tube with the recoil spring on top, a curved apron below. magazine: the flat box of 20 rounds that comes out through the left ring. Returns the muzzle. */
export function flak38Field(k, { magazine = true, camo = false } = {}) {
  const G = camo ? 'panel' : 'main', R = camo ? 'trim' : 'main'
  const b = (x, y, z, w, h, l, m = 'main') => k.at(x, y, z, () => box(k, w, h, l, { m, b: Math.min(.01, w * .2) }))
  b(0, -.008, -.09, .092, .078, .78, 'frame'); b(0, -.005, -.53, .07, .062, .14, 'frame'); b(0, .036, -.1, .05, .02, .7, 'frame'); b(.058, -.006, -.035, .03, .064, .29, 'frame'); b(.078, .018, .05, .022, .03, .1, 'metal'); b(-.056, 0, -.1, .024, .04, .44, 'frame')
  // the cradle: a channel below the gun, its curved apron between the rings, the head that the link holds
  b(0, -.085, -.06, .125, .03, .6); bent(k, bow([0, 0], .172, 1.62, 3.5, 12), -.082, .112, .012, { soft: true }); for (const x of [-.078, .108]) panel(k, [[x, .01, .17], [x, -.16, .06], [x, -.16, -.06], [x, -.06, -.2], [x, .01, -.1]], { out: [Math.sign(x), 0, 0], th: .01 })
  b(0, -.118, .275, .118, .076, .14, R); k.at(0, -.118, .346, () => box(k, .09, .05, .006, { m: R, b: .002 })); for (const x of [-.05, .05]) b(x, -.17, .31, .022, .05, .05); b(0, -.05, .29, .13, .05, .05); for (const x of [-.052, .052]) beam(k, [x, -.03, .3], [x, .03, .28], .02, .04)
  // the recoil spring above, in a tube with two bands and a square head
  plain(k, () => k.at(0, .068, 0, () => lz(k, [[0, -.525], [.018, -.525], [.022, -.515], [.022, -.47], [.028, -.465], [.028, -.43], [.022, -.425], [.022, -.3], [.024, -.295], [.024, -.27], [.022, -.265], [.022, .02], [.024, .025], [.024, .05], [.022, .055], [.022, .25]], { n: 16, hi: [6, 14] }))); b(0, .068, .285, .05, .056, .09); b(0, .05, -.49, .05, .04, .07)
  k.moving('recoil', [0, 0, 0], () => plain(k, () => {
    lz(k, [[.03, .27], [.052, .28], [.052, .415], [.047, .42], [.047, .495], [.041, .505], [.041, .672], [.036, .68]], { n: 22, hi: [2, 4, 6] }); if (camo) daub(k, along([[.28, .052], [.415, .052], [.42, .047], [.495, .047], [.505, .041], [.68, .041]]), [[.56, .5, .1, .06], [.39, 2.4, .1, .07], [.4, -1.2, .09, .06]], { m: G, id: k.piece }); k.at(0, .04, .6, () => k.lathe([[.01, 0], [.01, .012], [0, .014]], { n: 8 }))
    lz(k, [[.036, .678], [.036, .694], [.026, .7], [.024, 1.0], [.022, 1.4], [.028, 1.405], [.028, 1.45], [.0255, 1.456], [.042, 1.66], [.033, 1.66], [.02, 1.52], [0, 1.52]], { m: 'frame', n: 18, hi: [0, 8] }); k.one(() => { for (const a of [0, 1.57, 3.14, -1.57]) k.at(0, 0, 1.495, () => k.at(0, .031, 0, () => brick(k, .012, .006, .05, { m: 'ink' })), [-.075, 0, a]) })
  }))
  if (magazine) k.at(.07, .0, -.03, () => flakMagazine(k), [0, 0, -.06])
  return [0, 0, 1.66]
}

// 2 cm Flak 38 of a field battery in Tunisia and Italy, early 1943, without a shield: a thin gun with a long cone between two big open rings, side plates with large holes that run back to a box and the arm of the sight, a flat hand wheel, a seat pan with a curved back rest, and a low platform with two round feet in front and a spade behind.
models['de-flak-38'] = {
  family: 'de-flak-20mm', real: true, paint: DE, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army !== 'dak', up = .52
    rig.add('body', null, k => real(k, () => flakTripod(k, { camo })))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => k.at(0, TRIPOD, 0, () => flak38Mount(k, { up, camo }))))
    let at; const g = rig.add('main', rig.node(tur, [0, (TRIPOD + F38[1]) * M, F38[2] * M], [-up, 0, 0]), k => real(k, () => { at = flak38Field(k, { camo }) }))
    rig.main = { ...g, mouth: [at.map(v => v * M)] }
    return { tur }
  },
}

/** The platform of the 2 cm Flak 30 on the ground, its top at y = TRIPOD: a beam across in front with an open frame for a jack at each end and the rollers that the trailer grabs, two girders that meet behind, a bar to lift it, a hooked end with a flat spade. */
export function flakGirders(k, { camo = false } = {}) {
  const G = camo ? 'panel' : 'main', R = camo ? 'trim' : 'main', T = TRIPOD, H = .088, slab = (P, holes, o) => pierced(k, P, holes, (x, z, w) => [x, T - w, z], H, o)
  const spots = camo ? [[-.36, .47, .15, .2, .1, 'trim'], [.43, .3, .18, .2, .4, 'panel'], [.16, -.36, .13, .2, .3, 'trim'], [-.3, -.1, .13, .16, -.5, 'panel'], [0, -.8, .14, .13, 0, 'panel']] : undefined
  // one casting: the beam, two frames with a hole for each jack, two girders, the arm behind with its hole
  const jack = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2; return [.477 + Math.sin(a) * .062, .315 + Math.cos(a) * .105] })
  slab(rounded(both([[0, .485], [.4, .485], [.4, .525], [.43, .525], [.43, .47], [.53, .47], [.53, .525], [.56, .525], [.57, .17], [.5, .1], [.42, .02], [.11, -.5], [.078, -.58], [.07, -.9]]), .014, 1), [jack, jack.map(([x, z]) => [-x, z]), rounded([[-.04, -.685], [.04, -.685], [.036, -.79], [-.036, -.79]], .015, 2), [[0, .415], [.37, .415], [.37, .16], [.33, .0], [.07, -.46], [-.07, -.46], [-.33, .0], [-.37, .16], [-.37, .415]]], { spots })
  // a jack: a dish on the ground, a fat screw, a ring to turn it by with three lugs
  const turn = () => { flakJack(k, .15, { r: .092, sleeve: .04, crank: false, n: 24 }); k.at(0, T + .012, 0, () => { k.lathe([[.066, 0], [.072, -.011], [.084, -.011], [.09, 0], [.084, .011], [.072, .011], [.066, 0]], { m: R, n: 26 }); k.lathe([[.066, -.02], [.066, -.006], [0, -.004]], { m: 'frame', n: 20 }); k.lathe([[.016, -.01], [.016, .026], [0, .03]], { m: 'metal', n: 10 }); for (const a of [.6, 2.7, 4.8]) k.at(0, 0, 0, () => k.at(0, .004, .045, () => box(k, .02, .024, .05, { m: 'metal', b: .004 })), [0, a, 0]) }) }
  k.mirror(s => {
    k.at(.477, 0, .315, turn); k.at(.48, T + .005, .525, () => { for (const x of [-.066, .066]) k.at(x, 0, 0, () => lx(k, [[0, -.012], [.046, -.012], [.052, -.006], [.052, .006], [.046, .012], [0, .012]], { m: s > 0 ? G : R, n: 20, hi: [1] })); lx(k, [[.017, -.06], [.017, .06]], { m: 'metal', n: 10 }); lx(k, [[0, -.03], [.038, -.03], [.046, -.018], [.046, .018], [.038, .03], [0, .03]], { m: 'metal', n: 20 }) })
    pipe(k, [[.2, T - .04, .485], [.2, T - .04, .51], [.26, T - .04, .51], [.26, T - .04, .485]], .008, 'metal', 6); k.at(.34, T, .455, () => k.lathe([[.032, 0], [.032, .014], [.026, .02], [0, .02]], { n: 14, hi: [1] }))
  })
  k.at(0, 0, -.6, turn); k.at(0, T - .015, .5, () => { across(k, .014, .17, { m: 'metal', n: 8 }); for (const x of [-.06, .06]) k.at(x, -.01, 0, () => box(k, .03, .07, .035, { b: .006 })) }); k.at(0, T - .035, -.855, () => across(k, .015, .36, { m: 'main', n: 10 }))
  fin(k, [[-.88, T], [-.94, T + .012], [-.985, T - .004], [-1.0, T - .05], [-.985, T - .11], [-1.0, .03], [-.95, .012], [-.915, .07], [-.88, T - H]], .125, { b: .012 }); k.at(.0, T - .05, -.945, () => lx(k, [[0, -.066], [.02, -.066], [.02, .066], [0, .066]], { m: 'ink', n: 12 }))
  panel(k, [[.06, .03, -.93], [-.06, .03, -.93], [-.085, .016, -1.15], [.085, .016, -1.15]], { out: [0, 1, 0], th: .018, hi: [2] }); for (const x of [-.055, .055]) beam(k, [x, .034, -.95], [x * 1.25, .026, -1.14], .016, .014)
}
/** Where the 2 cm Flak 30 tilts, above its turntable and before the middle of it. */
export const F30 = [0, .462, .089]
/** All of the 2 cm Flak 30 that turns but does not tilt, y = 0 at the edge of its turntable: a riveted box of two walls with a round belly in front, the long tail at the left with the arm of the sight, hand wheel, rod and gear at the right, a pedal at each side, the padded seat behind. up: how far the gun points up, for the arm of the sight. Good for half-tracks too. camo: green and red-brown on its sand colour. */
export function flak30Mount(k, { up = 0, seat = true, camo = false } = {}) {
  const [, Y, Z] = F30, G = camo ? 'panel' : 'main', R = camo ? 'trim' : 'main', W = .18, TH = .014
  k.lathe([[.3, -.1], [.32, -.095], [.32, -.04], [.392, -.036], [.397, -.03], [.397, -.002], [.39, .008], [.372, .01], [.37, .016], [0, .016]], { n: 44, hi: [3, 5] }); const id = k.piece
  painted(k, id, () => { for (let i = -6; i <= 6; i++) for (let j = 0; j < 4; j++) for (const s of [1, -1]) { const x = s * (.215 + (j + .5) * .04), z = i * .056 + (j % 2) * .028; if (Math.hypot(x, z) < .345) k.at(x, .0185, z, () => brick(k, .032, .004, .009, { m: 'metal' }), [0, (i + j) % 2 ? .78 : -.78, 0]) } }); for (const a of [.75, -.75, 1.9, -1.9, 2.8]) k.at(0, 0, 0, () => k.at(0, -.012, .398, () => { box(k, .09, .032, .026, { b: .005 }); k.at(0, -.022, .004, () => box(k, .03, .024, .018, { m: 'metal', b: .004 })) }), [0, a, 0])
  // the walls; the left one runs on behind as a long tail
  const belly = bow([.335, .125], .118, 2.62, 1.0, 10, .125), front = [...belly.slice().reverse(), [.27, .018]], low = [[-.285, .018], [-.33, Y - .03]]
  const right = [[-.29, Y - .006], [.0, Y + .0], [.09, Y - .03], ...front, ...low], left = [[-.3, Y - .008], [-.46, Y - .016], [-.535, Y + .05], [-.6, Y + .05], [-.64, Y + .02], [-.645, Y - .05], [-.6, Y - .135], [-.44, Y - .125], [-.33, Y - .16], [-.285, .018], [.27, .018], ...belly, [.09, Y - .03], [.0, Y + .0]]
  pierced(k, right, [], (z, y, w) => [-W + w, y, z], TH, { spots: camo ? [[-.22, .38, .13, .11, .3, 'panel'], [.2, .1, .15, .12, .2, 'trim'], [-.2, .08, .1, .09, 0, 'trim']] : undefined }); pierced(k, left, [Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2; return [-.575 + Math.sin(a) * .032, Y + .005 + Math.cos(a) * .032] })], (z, y, w) => [W - w, y, z], TH, { spots: camo ? [[-.5, Y - .03, .13, .12, .1, 'panel'], [-.02, .3, .15, .12, .4, 'trim'], [.3, .12, .12, .13, .2, 'panel'], [-.2, .06, .11, .08, 0, 'panel']] : undefined })
  k.at(W - .02, Y + .005, -.575, () => { lx(k, [[.034, -.03], [.052, -.03], [.056, -.022], [.056, .026], [.052, .034], [.034, .034]], { m: G, n: 24, hi: [1, 3] }); lx(k, [[.034, .034], [.034, -.03]], { m: 'ink', n: 20 }) })
  bent(k, belly.map(([z, y]) => [z, y]), -W, W, .012, { soft: true }); for (const s of [1, -1]) k.one(() => { for (const i of [2, 4, 6, 8]) { const [z, y] = belly[i], a = [0, y - .125, z - .335]; put(k, [s * (W - .035), y, z], a, () => k.lathe([[.01, 0], [0, .007]], { n: 6 })) } })
  k.at(0, .255, .405, () => across(k, .011, W * 2 - .02, { m: 'main', n: 8 }))
  for (const s of [1, -1]) {
    beam(k, [s * (W + .008), Y - .025, .1], [s * (W + .008), .25, .405], .03, .034); beam(k, [s * (W + .006), .02, -.27], [s * (W + .006), .02, .3], .03, .024); beam(k, [s * (W + .008), .02, -.288], [s * (W + .008), Y - .03, -.325], .024, .016)
    for (const t of [.15, .4, .65, .9]) k.at(s * (W + .02), .02 + t * (Y - .05), -.288 - t * .037, () => lx(k, s > 0 ? [[.009, 0], [0, .007]] : [[0, -.007], [.009, 0]], { n: 5 })) // the riveted rear edge
    k.at(s * W, .2, .05, () => lx(k, s > 0 ? [[.098, 0], [.098, .006], [.09, .011], [0, .013]] : [[0, -.013], [.09, -.011], [.098, -.006], [.098, 0]], { m: s > 0 ? G : 'main', n: 28, hi: [1] })) // a round lid
    // the head of the wall: a casting with the bearing
    k.at(s * W, Y, Z - .01, () => { box(k, .05, .07, .12, { m: s > 0 ? 'main' : G, b: .01 }); k.at(s * .012, .0, .01, () => lx(k, s > 0 ? [[.034, 0], [.034, .03], [.026, .036], [0, .036]] : [[0, -.036], [.026, -.036], [.034, -.03], [.034, 0]], { m: 'metal', n: 18, hi: [1] })); k.at(0, .035, -.03, () => k.lathe([[.013, 0], [.013, .012], [0, .016]], { m: 'metal', n: 8 })) })
    // a lever that hangs on the belly
    k.at(s * .125, .235, .44, () => { box(k, .024, .03, .03, { b: .005 }); pipe(k, [[0, 0, .016], [0, -.04, .026], [0, -.15, .03]], .0115, 'metal', 8) })
    // the pedals
    k.at(s * .315, .016, .135, () => { k.at(0, .012, .01, () => box(k, .11, .024, .07, { b: .006 })); k.at(0, .085, .02, () => { box(k, .1, .135, .012, { m: 'metal', b: .003 }); for (const x of [-.047, .047]) k.at(x, 0, .014, () => box(k, .008, .13, .03, { b: .002 })); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, -.045 + i * .024, -.0075, () => brick(k, .08, .008, .004, { m: 'ink' })) }) }, [-.25, 0, 0]); pipe(k, [[-s * .04, .02, .04], [-s * .055, .1, .05], [-s * .03, .18, .025], [s * .0, .185, .015]], .01, 'main', 7) })
  }
  // between the walls: a cross wall with an opening, the tube of the balancing spring, the bar behind the gun
  pierced(k, [[.01 - W, .016], [W - .01, .016], [W - .01, .17], [.01 - W, .17]], [rounded([[-.13, .045], [-.03, .045], [-.03, .14], [-.13, .14]], .012, 2)], (x, y, w) => [x, y, -.2 - w], .012); pipe(k, [[.05, .016, -.15], [.05, .2, -.15]], .026, 'main', 12); k.at(0, Y - .05, -.235, () => across(k, .017, W * 2 - .02, { m: 'main', n: 12 })); k.at(W - .02, Y - .05, -.235, () => lx(k, [[0, -.014], [.034, -.014], [.034, 0]], { n: 14 }))
  // right: the hand wheel on its hub, a rod with a thick sleeve, the round gear on the belly
  k.at(-.3, Y - .045, -.2, () => { lx(k, [[.088, 0], [.096, -.011], [.108, -.011], [.116, 0], [.108, .011], [.096, .011], [.088, 0]], { m: 'main', n: 32 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .055, 0, () => brick(k, .012, .085, .024)), [i / 5 * PI * 2 + .3, 0, 0]) }); lx(k, [[0, -.016], [.026, -.016], [.028, .02], [.04, .03], [.044, .1], [.03, .12]], { m: G, n: 18, hi: [1] }); k.at(-.01, -.02, -.1, () => lx(k, [[0, -.062], [.014, -.056], [.018, -.042], [.014, -.028], [.008, -.022], [.008, 0]], { m: 'metal', n: 12 })) })
  const a = [-.222, Y - .085, -.165], b = [-.222, .21, .29], at = t => a.map((v, i) => v + (b[i] - v) * t); pipe(k, [a, b], .0105, 'metal', 8); pipe(k, [at(.0), at(.16)], .021, 'main', 12); pipe(k, [at(.36), at(.86)], .019, 'main', 12)
  k.at(-W, .18, .345, () => { lx(k, [[0, -.062], [.035, -.062], [.042, -.054], [.05, -.052], [.066, -.046], [.066, -.03], [.06, -.026], [.06, 0]], { m: R, n: 26, hi: [3, 4] }); k.one(() => { for (let i = 0; i < 7; i++) { const q = i / 7 * PI * 2; k.at(-.05, Math.cos(q) * .054, Math.sin(q) * .054, () => lx(k, [[0, -.008], [.007, 0]], { n: 5, m: 'metal' })) } }) }); k.at(-W, .07, .3, () => lx(k, [[0, -.034], [.032, -.034], [.038, -.026], [.038, 0]], { n: 18, hi: [1] }))
  // left: two shafts for a crank in front, two bolts on the tail
  k.at(W, .185, .35, () => { lx(k, [[.04, 0], [.04, .018], [.03, .026], [.016, .026], [.016, .044], [0, .044]], { n: 18, hi: [1] }) }); k.at(W, .075, .26, () => { lx(k, [[.032, 0], [.032, .03], [.026, .036], [.018, .036]], { n: 16, hi: [1] }); lx(k, [[.018, .036], [0, .034]], { m: 'ink', n: 12 }) }); for (const [z, y] of [[-.42, .395], [-.3, .36]]) k.at(W, y, z, () => lx(k, [[.02, 0], [.02, .01], [.01, .012], [.01, .026], [0, .026]], { m: 'metal', n: 10 }))
  // the arm of the sight leans with the gun: a rod leads to it. On it the sight with its square mirror, in front of the gunner's eye
  const q = up - .78, C = Math.cos(q), E = Math.sin(q), A = [.125, Y + .01, -.655], on = (x, h, f = 0) => [x, A[1] + C * h + E * f, A[2] - E * h + C * f]
  k.at(0, A[1], A[2], () => { lx(k, [[0, .105], [.026, .105], [.026, .2], [0, .2]], { m: 'metal', n: 14 }); lx(k, [[0, .1], [.034, .1], [.034, .14], [0, .14]], { n: 16 }) }); beam(k, [W - .012, Y, -.6], [W - .012, A[1], A[2]], .016, .05); beam(k, on(.118, 0), on(.118, .27), .024, .046, { m: R, up: [0, 0, 1] }); pipe(k, [on(.13, .27), on(-.06, .27)], .015, 'main', 10)
  const g = [Z + .172 * Math.cos(up) - .116 * Math.sin(up), Y + .172 * Math.sin(up) + .116 * Math.cos(up)]; pipe(k, [on(.095, .15), [.085, on(0, .15)[1] + .01, on(0, .15)[2] + .05], [.03, g[1], g[0]]], .0115, 'main', 8); k.at(.03, g[1], g[0], () => lx(k, [[0, -.02], [.018, -.02], [.018, .02], [0, .02]], { m: 'metal', n: 10 }))
  put(k, on(-.015, .27), [0, C, -E], () => {
    k.at(0, .03, .0, () => { box(k, .15, .05, .09, { m: 'frame', b: .01 }); k.at(-.02, .0, -.045, () => lz(k, [[0, -.06], [.022, -.06], [.026, -.046], [.026, -.02], [.018, 0]], { m: 'frame', n: 14 })); k.at(.085, .0, 0, () => lx(k, [[.03, -.01], [.034, 0], [.034, .012], [.028, .018], [0, .018]], { m: 'metal', n: 14, hi: [2] })); k.at(-.082, -.005, .01, () => lx(k, [[0, -.02], [.022, -.02], [.026, -.01], [.026, .01]], { m: 'metal', n: 12 })) })
    k.at(0, .105, .01, () => { for (const x of [-.052, .052]) k.at(x, 0, 0, () => box(k, .014, .12, .03, { m: 'frame', b: .003 })); for (const y of [-.055, .055]) k.at(0, y, 0, () => box(k, .116, .014, .03, { m: 'frame', b: .003 })); k.at(0, 0, .004, () => brick(k, .092, .1, .006, { m: 'glass' })) }, [.5, 0, 0])
  }, [0, E, C])
  if (seat) {
    // the padded seat behind, its back rest on two posts
    for (const x of [-.11, .07]) beam(k, [x, .03, -.25], [x, .03, -.5], .03, .03); k.at(-.02, .068, -.395, () => k.box(.27, .062, .235, { m: 'trim', b: .022 })); k.at(-.02, .036, -.395, () => box(k, .25, .014, .22, { b: .004 })); pipe(k, [[-.18, .03, -.515], [.14, .03, -.515]], .014, 'main', 8)
    for (const s of [1, -1]) { const x = -.02 + s * .13; pipe(k, [[x, .03, -.515], [x, .1, -.545], [x + s * .008, .27, -.56], [x + s * .01, .35, -.565]], .0125, 'main', 8); k.at(x, .09, -.541, () => across(k, .019, .034, { m: 'metal', n: 8 })) }
    k.at(-.02, .3, -.545, () => k.box(.275, .1, .04, { m: 'trim', b: .016 }))
  }
}
/** The 2 cm Flak 30 with its cradle, its middle at the pivot and along +Z, 2.3 m long: a long slab-sided body with a tube on top, a smooth barrel with a slotted ring and a round pipe full of holes at the muzzle, two cast holders in front, a toothed half disc with three holes below, the folded rest that holds the gun on the road. magazine: the flat box of 20 rounds at the left. Returns the muzzle. */
export function flak30Field(k, { magazine = true, strap = true, camo = false } = {}) {
  const G = camo ? 'panel' : 'main', R = camo ? 'trim' : 'main', b = (x, y, z, w, h, l, m = 'main') => k.at(x, y, z, () => box(k, w, h, l, { m, b: Math.min(.01, w * .2) }))
  // the gun: a slab-sided body, rails, a round end behind, the cocking handle at the right
  b(0, .01, -.15, .076, .1, .86, 'frame'); b(0, -.028, -.12, .104, .03, .74, 'frame'); b(0, .04, -.2, .098, .022, .6, 'metal'); k.at(0, .012, -.58, () => lz(k, [[0, -.05], [.034, -.05], [.04, -.04], [.04, 0]], { m: 'frame', n: 16 })); k.at(0, 0, -.52, () => lx(k, [[0, -.046], [.03, -.046], [.034, -.04], [.034, .04], [.03, .046], [0, .046]], { m: 'metal', n: 18 })); b(0, .005, .25, .09, .1, .14, 'frame')
  plain(k, () => k.at(0, .092, 0, () => lz(k, [[0, -.6], [.022, -.6], [.027, -.59], [.027, -.24], [.024, -.235], [.024, .27], [.027, .275], [.027, .36], [.02, .375], [0, .375]], { m: 'frame', n: 16, hi: [1, 6] })))
  pipe(k, [[-.05, .03, .2], [-.095, .03, .2], [-.11, .05, .2]], .011, 'metal', 8); k.at(-.112, .045, .2, () => k.lathe([[.013, 0], [.018, .012], [.018, .078], [.012, .088], [0, .09]], { m: 'frame', n: 12, hi: [3] }))
  k.moving('recoil', [0, 0, 0], () => plain(k, () => {
    k.at(0, .029, 0, () => { lz(k, [[.03, .29], [.043, .3], [.043, .585], [.051, .59], [.051, .612], [.046, .615], [.046, .628], [.051, .631], [.051, .65], [.036, .656], [.033, .66], [.033, .9], [.0315, .91], [.029, 1.2], [.025, 1.47], [.029, 1.475], [.029, 1.545], [.035, 1.55], [.035, 1.592], [.0285, 1.597], [.0285, 1.66], [.02, 1.66], [.018, 1.58], [0, 1.58]], { m: 'frame', n: 20, hi: [2, 6, 16] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(0, 0, 1.571, () => k.at(0, .0352, 0, () => brick(k, .012, .003, .03, { m: 'ink' })), [0, 0, a]); for (const [z, t] of [[1.613, 0], [1.637, .39]]) k.at(0, 0, z, () => k.at(0, .0288, 0, () => k.lathe([[.0055, 0], [0, .0008]], { m: 'ink', n: 6 })), [0, 0, a + t]) } }) })
  }))
  // the cradle: a long box below the gun with a lid in front, a flat rail on it
  b(0, -.125, .06, .112, .08, 1.05); b(0, -.079, .17, .2, .016, .7); b(0, -.079, -.3, .13, .016, .3); k.at(0, -.125, .588, () => { box(k, .124, .092, .012, { m: G, b: .004 }); k.at(0, 0, .006, () => lz(k, [[.016, 0], [.016, .006], [.006, .008], [.006, .014], [0, .014]], { m: 'metal', n: 12 })) }); b(0, -.182, .575, .03, .04, .012, 'metal')
  k.mirror(s => {
    // a cast holder with a three-cornered hole, and a saddle between the two
    pierced(k, rounded([[.305, -.07], [.5, -.07], [.5, -.05], [.435, .05], [.42, .066], [.385, .066], [.37, .045]], .012, 2), [rounded([[.37, -.045], [.445, -.045], [.402, .025]], .012, 2)], (z, y, w) => [.1 - (y + .07) * .28 - w, y, z], .016); k.at(.066, .045, .402, () => lx(k, [[.018, 0], [.018, .028], [.012, .034], [.012, .05], [0, .05]], { m: 'metal', n: 12, hi: [1] }))
    // the cheek that hangs the cradle on the wall
    panel(k, [[-.05, .018], [-.02, .045], [.025, .045], [.06, .018], [.15, -.066], [.17, -.1], [.17, -.168], [.1, -.168], [.085, -.1], [-.03, -.05]].map(([z, y]) => [.115, y, z]), { out: [1, 0, 0], th: .018, hi: [1, 2, 3, 4], m: s < 0 ? R : 'main' }); k.at(.07, 0, 0, () => lx(k, [[.03, .04], [.03, .11]], { m: 'metal', n: 14 })); for (const [z, y] of [[.13, -.088], [.13, -.145]]) k.at(.115, y, z, () => lx(k, [[.01, 0], [0, .009]], { n: 6, m: 'metal' })); beam(k, [.055, -.155, .135], [.115, -.155, .135], .07, .024)
  })
  pierced(k, [[-.095, -.07], [.095, -.07], [.082, -.018], ...bow([0, .029], .056, 1.75, 4.53, 10).map(([x, y]) => [x, y]), [-.082, -.018]], [], (x, y, w) => [x, y, .5 - w], .016)
  // the toothed half disc
  const r = .372, arc = bow([0, 0], r, PI / 2 + .5, PI / 2 + 2.3, 24), hole = a => Array.from({ length: 18 }, (_, i) => { const t = i / 18 * PI * 2; return [Math.cos(a) * .285 + Math.sin(t) * .036, -Math.sin(a) * .285 + Math.cos(t) * .036] })
  pierced(k, [...arc, [-.2, -.166], [.33, -.166]], [hole(.84), hole(1.36), hole(1.88)], (z, y, w) => [.014 - w, y, z], .028, { m: G }); for (const a of [.84, 1.36, 1.88]) k.at(0, -Math.sin(a) * .285, Math.cos(a) * .285, () => { lx(k, [[.034, -.02], [.043, -.02], [.043, .02], [.034, .02]], { m: G, n: 20 }); lx(k, [[.034, .02], [.034, -.02]], { m: G, n: 20 }) })
  k.one(() => { for (let i = 0; i < 46; i++) { const a = PI / 2 + .51 + i * 1.78 / 45; k.at(0, 0, 0, () => k.at(0, r + .003, 0, () => brick(k, .034, .018, .008, { m: 'metal' })), [a, 0, 0]) } })
  // the rest for the road is folded to the front: a broad flat arm with a pipe across its end
  if (strap) { k.at(0, -.16, .285, () => across(k, .016, .15, { m: 'metal', n: 8 })); const P = [[.28, -.16], [.33, -.175], [.45, -.2], [.55, -.212], [.68, -.243], [.755, -.262]], w = [.056, .056, .055, .045, .026, .022]; bent(k, P.slice().reverse(), -.05, .05, .012, { m: R, wide: w.slice().reverse().map(v => [-v, v]) }); k.mirror(() => panel(k, [...P.map(([z, y], i) => [w[i], y, z]), ...P.map(([z, y], i) => [w[i], y - .034 * (i < 5 ? 1 : .5), z]).reverse()], { out: [1, 0, 0], th: .01, m: R })); k.at(0, -.266, .765, () => { across(k, .02, .1, { m: R, n: 14 }); across(k, .0135, .104, { m: 'ink', n: 10 }) }) }
  if (magazine) k.at(.05, .03, .205, () => flakMagazine(k), [0, 0, -.05])
  return [0, .029, 1.66]
}

// 2 cm Flak 30 of 1941 without a shield, as it stood on the ground in North Africa and Italy: a smooth barrel with a round pipe full of holes at its muzzle, a closed riveted box with a round belly instead of rings, a toothed half disc, a long tail at the left with the sight, a padded seat right behind the gun, and a narrow frame with a jack at each corner.
models['de-flak-30'] = {
  family: 'de-flak-20mm', real: true, paint: DE, paints: { dak: SAND },
  build(rig, u) {
    const camo = u.army !== 'dak', up = .45
    rig.add('body', null, k => real(k, () => flakGirders(k, { camo })))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => k.at(0, TRIPOD, 0, () => flak30Mount(k, { up, camo }))))
    let at; const g = rig.add('main', rig.node(tur, [0, (TRIPOD + F30[1]) * M, F30[2] * M], [-up, 0, 0]), k => real(k, () => { at = flak30Field(k, { camo }) }))
    rig.main = { ...g, mouth: [at.map(v => v * M)] }
    return { tur }
  },
}
