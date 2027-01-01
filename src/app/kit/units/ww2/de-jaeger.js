// The German Jäger divisions. Here too: the oak leaves of the Jäger on cap and sleeve, the rucksack, the pouch and the finer Gewehr 43 with its cocking handle.
import { Euler, Quaternion, Vector3 } from 'three'
import { cover } from '../../beasts.js'
import { MAN, soldier, STAND, trousers, wraps, guns, cloth, flex, ribbon, shell, strap, surf, pen, patch, lay, hang, around, bag, sack, cm, CM, BELT } from './people.js'
import { fin } from '../../forms.js'
import { SOLE } from './body.js'
import { SLUNG, cap43, carrySling, held, kit, layCollar, pale, badge, rest, tiredFace, tunic } from './de-dress.js'
import { SPLINTER, dyed, dyedSurf, dyeOn, gathers, looseTrunk, patchOn, sleeves } from './de-dress-special.js'
import { finely } from './de-panzergrenadiers.js'
import { sniperG43 } from './de-snipers.js'
import { toned } from './us-dress.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const curve = (V, t) => { const s = clamp(t, 0, .99999) * (V.length - 1), i = Math.floor(s), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }

/** A flat piece in centimetres, seen from the front: its outline [x, y], from z on h thick. */
export const flatPiece = (k, pts, z, h, m) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b: 0 }), [PI / 2, 0, 0])
/** The outline of an oak leaf with round lobes: it grows from [0, 0] along a (0 is up, + to the right), l long and w wide. */
export const oakLeaf = (l, w, a = 0, [x0, y0] = [0, 0]) => {
  const half = [[0, .07], [.12, .1], [.2, .3], [.3, .32], [.36, .17], [.44, .42], [.56, .46], [.62, .24], [.7, .4], [.8, .37], [.85, .2], [.93, .2], [1, .02]], c = Math.cos(a), s = Math.sin(a)
  return [...half.map(([t, q]) => [q * w, t * l]), ...[...half].reverse().map(([t, q]) => [-q * w, t * l])].map(([x, y]) => [x0 + x * c + y * s, y0 - x * s + y * c])
}
/** The metal oak leaves of the Jäger for the left side of a cap, around their middle in centimetres: three leaves that spread to the back, the stalk with its acorn in front. m: their slot. */
export const jaegerCapBadge = (k, { m = 'metal', dark = 'ink' } = {}) => {
  const from = [-1.5, -.7], leaves = [[.6, 3.4, 0], [1.9, 3.2, 0], [1.25, 4.1, .16]]
  pale(k, () => k.one(() => { for (const [a, l, z] of leaves) flatPiece(k, oakLeaf(l, 1.9, a, from), z, .3, m); flatPiece(k, [[-2.7, -1.5], [-2.5, -1.75], [-1.3, -.95], [-1.4, -.45]], .1, .4, m); k.at(-1.5, .05, .1, () => k.lathe([[.5, 0], [.4, .4], [0, .5]], { axis: 'z', n: 7, m })) }))
  // the ribs, and the shade between the leaves
  k.one(() => { for (const [a, l, z] of [...leaves, [.93, 2.5, .17], [1.58, 2.5, .17]]) { const n = [from[0] + Math.sin(a) * l * .8, from[1] + Math.cos(a) * l * .8], s = [Math.cos(a) * .07, -Math.sin(a) * .07]; flatPiece(k, [[from[0] - s[0], from[1] - s[1]], [n[0], n[1]], [from[0] + s[0], from[1] + s[1]]], z + .31, .02, dark) } })
}
/** The badge of the Jäger on the right upper arm A: a dark oval with a light cord around it, three green oak leaves that spread up and to the front from a brown stalk low at the back, a small acorn beside the stalk. ground, m, stalk: their slots. */
export const jaegerSleeveBadge = (k, A, { ground = 'panel', m = 'glass', stalk = 'frame', y = -.66, v = -PI / 2, d = .02 } = {}) => {
  const oval = (a, b) => Array.from({ length: 16 }, (_, i) => [Math.sin(i / 16 * 2 * PI) * a, Math.cos(i / 16 * 2 * PI) * b]); badge(k, A, y, v, oval(3.2, 3.9), m, { d, light: true }); badge(k, A, y, v, oval(2.75, 3.45), ground, { d: d + .012 })
  // soldier() draws the right arm mirrored: turn the leaves back
  const t = l => l.map(([a, b]) => [-a, b]); for (const [i, [a, l, w, from]] of [[-.1, 4.4, 1.9, [-1.35, -1.6]], [1.02, 3.6, 2, [-.75, -1.75]], [.4, 5.1, 2.3, [-1.05, -1.7]]].entries()) badge(k, A, y, v, t(oakLeaf(l, w, a, from)), m, { d: d + .024 + i * .003 })
  badge(k, A, y, v, t([[-1.5, -1.5], [-.75, -1.6], [-.95, -2.5], [-1.45, -2.45]]), stalk, { d: d + .036 }); badge(k, A, y, v, t([[-.55, -2.35], [-.2, -2.1], [.35, -2.25], [.5, -2.6], [.1, -2.85], [-.4, -2.75]]), m, { d: d + .036, light: true })
}

/** The Gewehr 43 whose magazine is not home yet. fine(g) does it to any gun drawn from it. low: how far the magazine still stands out of its well, in centimetres, for a man who pushes it in. */
export const fineG43 = (g = guns.g43, { low = 0 } = {}) => ({ ...g, draw(k, o) {
  g.draw(k, o); if (!low) return
  // its lower end, with the same ribs on both sides
  k.at(0, -11.3 - low / 2, 14.3, () => { k.box(2.7, low + .5, 9, { m: 'metal', b: .12 }); k.mirror(() => { for (const z of [-3.4, -1.4, .6, 2.6]) k.at(1.42, 0, z, () => k.box(.26, low + .1, .7, { m: 'metal', b: 0 })) }) }, [-.066, 0, 0])
} })

/** The leather pouch for two magazines of the Gewehr 43, worn left of the buckle: two wide pockets side by side, each with a lid, a strap and a stud. In centimetres around the middle of its upper edge. m: leather, web: its straps. */
export const g43Pouch = (k, { m = 'metal', web = 'frame', stud = 'metal' } = {}) => {
  for (const x of [-5.3, 5.3]) k.at(x, 2.2, 0, () => {
    sack(k, 10.2, 13.4, 4.4, { m, e: 6, top: .97, low: .92, n: 14 }); k.at(0, -1.6, 2.5, () => k.box(10.5, 4.6, 4.9, { m, b: .8 }))
    flatPiece(k, [[-.9, -.6], [.9, -.6], [.9, -9.6], [0, -10.6], [-.9, -9.6]], 5.0, .35, web); flatPiece(k, [[-2.3, -9.0], [2.3, -9.0], [2.3, -10.4], [-2.3, -10.4]], 4.6, .5, web); pale(k, () => k.at(0, -6.4, 5.3, () => k.lathe([[.75, 0], [.6, .5], [0, .6]], { axis: 'z', n: 7, m: stud })))
  })
}

/**
 * The rucksack of the mountain troops of 1931: tan canvas, a broad round lid that covers most of it, with short leather loops, three straps with buckles that close it over the wide outer pocket, a small pocket at each side. Draw it with hang(k, S, 2.08, PI, ...), in centimetres around the middle of its upper edge.
 * m: canvas, web: leather, metal: buckles. w, h: how wide and how high.
 */
export const rucksack = (k, { m = 'trim', web = 'metal', metal = 'metal', w = 40, h = 38 } = {}) => {
  const S = cloth(k, [[0, 5, w * .24, 3, 4.6, 2.6], [1.2, 6, w * .37, 5.4, 6, 2.6], [h * .2, 7.4, w * .46, 7.6, 7.2, 2.8], [h * .5, 8.6, w * .5, 9, 8.2, 2.9], [h * .78, 9.2, w * .5, 9.8, 8.6, 2.9], [h * .93, 8.8, w * .45, 8.8, 7.6, 2.7], [h, 8, w * .33, 5.6, 5, 2.4]], { m, n: 24, seg: 2, folds: [[-h * .8, 1.25, .7, 3, .6, 3, 0], [-h * .8, -1.25, .7, -3, .6, 3, 0]] })
  const P = (y, v, d) => S(S.to(y), v, d), front = (y, v, d, fn) => { const p = P(y, v, d), n = S.normal(S.to(y), v); k.at(...p, fn, [-Math.atan2(n[1], Math.hypot(n[0], n[2])), Math.atan2(n[0], n[2]), 0]) }
  // the lid: from the back edge over the top down to two thirds, its corners round
  const N = 15, M = 9, lid = Array.from({ length: M + 1 }, (_, i) => { const t = i / M, y = -h * .66 * t; return Array.from({ length: N + 1 }, (_, j) => { const q = j / N * 2 - 1, edge = 1.28 - .28 * Math.max(0, (t - .72) / .28) ** 2, a = q * edge, sag = i === M ? .1 + .25 * Math.cos(q * 7) : 0; return P(Math.min(-.02, y), a, i === M || j === 0 || j === N ? .5 : 1.15 + sag) }) })
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) k.quad(lid[i][j], lid[i + 1][j], lid[i + 1][j + 1], lid[i][j + 1], [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const t = a / M; return S.normal(S.to(-Math.max(.6, h * .66 * t)), (b / N * 2 - 1) * 1.28) })) })
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m: 'ink' }); const low = lid[M]; for (let j = 0; j < N; j++) { const a = low[j], b = low[j + 1]; k.quad(a, [a[0], a[1] - .35, a[2] - .3], [b[0], b[1] - .35, b[2] - .3], b) } })
  // the loops on the lid, and the seam of the square they are sewn on
  for (const [x, y] of [[0, 8.5], [-5.2, 13.6], [5.2, 13.6], [-5.2, 18.8], [5.2, 18.8]]) front(-y, x / (w * .44), 1.25, () => k.box(5, 1.7, .5, { m: web, b: .1 }))
  // the outer pocket below the lid, the three straps over it
  const pocket = cloth(k, [[h * .6, 17.4, w * .3, 1.4, .6, 3.2], [h * .7, 18, w * .33, 2.4, .8, 3.4], [h * .86, 17.4, w * .32, 2.6, .8, 3.4], [h * .95, 15.6, w * .29, 1.4, .8, 3]], { m, n: 16, seg: 2 })
  for (const [x, l] of [[-12.6, 8.4], [0, 10], [12.6, 8.4]]) front(-h * .655, x / (w * .46), 1.3, () => { k.at(0, -l * .42, x ? .1 : .9, () => { k.box(1.9, l, .45, { m: web, b: .08 }); k.at(0, .4, .3, () => pale(k, () => { for (const s of [1, -1]) { k.at(0, s * 1.25, 0, () => k.box(2.9, .5, .5, { m: metal, b: 0 })); k.at(s * 1.25, 0, 0, () => k.box(.5, 2.6, .5, { m: metal, b: 0 })) } })) }, [.06, 0, 0]) })
  // a small pocket at each side
  for (const s of [1, -1]) front(-h * .44, s * 1.62, -.4, () => bag(k, 11, 14, 4.4, { m, flap: .46, straps: [0], web, buckle: metal, e: 3.4, bw: 1.6 }))
  return { S, pocket }
}
/** The broad leather straps of the rucksack: from its top over both shoulders, down before the arms and back under them to its lower corners. Draw them with chest(k, S). */
export const rucksackStraps = (k, S, { m = 'metal', metal = 'metal', low = .05 } = {}) => k.mirror(() => {
  strap(k, S, [[1.92, PI - .1], [2.12, 2.4], [2.27, 1.42], [1.98, .82], [1.5, .72], [1.06, .84]], 4.2, { m, h: .45, d: .75, seg: 4 }); strap(k, S, [[1.1, .82], [.78, 1.1], [.5, 1.7], [low + .16, 2.3], [low, 2.62]], 2.2, { m, h: .4, d: .6, seg: 3 }); lay(k, S, 1.08, .84, () => pale(k, () => { for (const s of [1, -1]) { k.at(0, s * 1.7, 0, () => k.box(4, .6, .6, { m: metal, b: 0 })); k.at(s * 1.8, 0, 0, () => k.box(.6, 3.6, .6, { m: metal, b: 0 })) } }), { off: 1.5, turn: .3 })
})

/** The short wraps of the mountain troops: a band of field grey wool wound three or four times around the ankle, closed at the outer side by a strap with a small buckle. Give them as wear in trousers({ to: y }). */
export const shortWraps = ({ m = 'rubber', web = 'metal', metal = 'metal', nails = 'rubber', y = 1.46 } = {}) => {
  const own = wraps.anklets({ m, y, strap: m }), foot = wraps.puttees({ m, y })
  return Object.assign((k, b) => {
    // four turns of the band, each a little over the one below
    const n = 4, at = t => [.372 - .06 * t, .385 - .042 * t, .41 - .07 * t], band = i => { const y0 = y + i * (b - .06 - y) / n, y1 = y + (i + 1) * (b - .06 - y) / n; return [[y0 + .012, i / n, .012], [y1 - .004, (i + 1) / n, -.012]].map(([q, t, d]) => [q, .02 * t, ...at(t).map(x => x + d), 2]) }
    const S = cloth(k, [[y - .05, 0, .33, .35, .37, 2], ...Array.from({ length: n }, (_, i) => band(i)).flat(), [b + .02, .03, .27, .31, .3, 2]], { m, n: 18, seg: 1, id: 66 })
    for (let i = 1; i < n; i++) pen(k, S, Array.from({ length: 5 }, (_, j) => [-y - i * (b - .06 - y) / n, -1.3 + i * .5 + j * .5]), .014, { seg: 2 })
    strap(k, S, [[-y - .07, .9], [-y - .07, 1.5], [-y - .07, 2.3]], 1.5, { m: web, h: .35, d: .05, seg: 3 }); lay(k, S, -y - .07, 1.5, () => pale(k, () => { for (const q of [1, -1]) { k.at(q, 0, 0, () => k.box(.45, 2.2, .6, { m: metal, b: 0 })); k.at(0, q * .95, 0, () => k.box(2.2, .45, .6, { m: metal, b: 0 })) } }), { d: .035 })
  }, { boots: own.boots, foot(k) {
    foot.foot(k); if (!nails) return
    // the thick sole of the mountain boot, steel cleats around its edge
    cm(k, () => { k.at(0, -9.5, 0, () => k.loft([{ y: 0, p: SOLE.map(([x, z]) => [x * 1.05 - .6 * Math.max(0, Math.min(1, z / 10)), z * 1.02]) }, { y: 1, p: SOLE.map(([x, z]) => [x * 1.03 - .6 * Math.max(0, Math.min(1, z / 10)), z * 1.01]) }], { m: 'metal' })); k.one(() => { for (let i = 0; i < SOLE.length; i++) { const [x, z] = SOLE[i], [a, b] = SOLE[(i + 1) % SOLE.length], X = (x + a) / 2, Z = (z + b) / 2; if (Z > 1.5 || Z < -3) k.at(X * 1.05 - .6 * Math.max(0, Math.min(1, Z / 10)), -9.75, Z * 1.02, () => k.box(.4, 1.1, 1.3, { m: nails, b: 0 }), [0, Math.atan2(a - x, b - z), 0]) } }) })
  } })
}

// ---------------------------------------------------------------- the Jäger
// A Jäger of a Jäger division on the eastern front, spring 1944, who pushes a fresh magazine into his Gewehr 43: the peaked field cap with the metal oak leaves over the left ear, the blouse of 1943 with light green edges on its shoulder straps, the oval badge with three oak leaves on the right upper arm.
// Wide trousers over short wool wraps and brown mountain boots, the tan rucksack on its own leather straps in place of the assault pack and the Y-straps. The pouch with two magazines left of the buckle, the one for clips right of it, bread bag and bottle, the short spade with the bayonet.
const LOADS = held(fineG43(guns.g43, { low: 2.4 }), { bar: [-.28, .92, .28], back: [-.99, .12, .11] }, { at: [0, -14.2, 13.8], bar: [.29, -.1, .95], back: [-.27, -.95, .17], thick: 2.8 })
models['de-inf-jaeger-g43'] = {
  family: 'de-jaeger', real: true,
  paint: { main: '#6d7466', panel: '#45543f', trim: '#a08657', frame: '#68412b', metal: '#37383a', rubber: '#7e7c69', glow: '#ffffff', accent: '#d8a380', ink: '#15120f', glass: '#82a657' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.86, .4, .62], rot: [-.6, .5, .05], right: [-.49, -.79, -.38], left: [.63, -.76, -.18] }, bones: { ...STAND, foot: [.66, .66, -.6], bow: .05, chest: .36 }, look: .16, gun: LOADS,
    coat: (T => ({ ...T, upper(k, a, s, bent) { const A = T.upper(k, a, s, bent); if (s < 0) jaegerSleeveBadge(k, A); return A } }))(tunic({ year: 43, piping: 'glass', rank: 1 })),
    legs: trousers({ m: 'main', to: 1.46, fat: .06, puff: .09, wear: shortWraps(), boots: { m: 'frame', cap: false } }),
    head(k) { tiredFace(k, { who: 'd', beard: .45, hair: 'trim' }); k.at(0, -.05, .1, () => { cap43(k, { m: 'main' }); cm(k, () => k.at(9.72, 18.5, -1.4, () => jaegerCapBadge(k), [0, PI / 2, 0])) }, [-.13, 0, .05], 1.05) },
    ...kit({ ammo: 'rifle', ammoSides: [-1], straps: false, tin: false, canvas: 'rubber', felt: 'rubber', extra: {
      belt(k, S) { rest(k, S, BELT, around(S, BELT, .15), () => g43Pouch(k), { w: 21, h: 13, off: .5 }) }, chest: rucksackStraps, back(k, S) { hang(k, S, 2.04, PI, () => rucksack(k), { off: .8 }) },
    } }),
  }),
}

// ---------------------------------------------------------------- the winter suit
/** Splinter cloth with fewer strokes of rain, for a man who wears it from head to foot. */
export const SPLINTER_THIN = { ...SPLINTER, rain: SPLINTER.rain.filter((_, i) => i % 5 < 2) }
/**
 * The padded winter jacket of 1943, printed side out, the white side in: loose, down over the hips, its front laid over to his right with a row of large buttons, slanting pockets with a buttoned flap, the tape of the waist hanging out in front, a button for the coloured band on each sleeve. Give it as coat.
 * m: ground, ink: { b, g } brown and green, rain: the strokes, white: the lining, tape, stud: slots. long: how far it goes below the belt.
 */
export const winterJacket = ({ m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', pat = SPLINTER_THIN, white = 'trim', tape = 'glass', stud = 'metal', fat = .17, long = 1.24 } = {}) => {
  const pr = { pat, ink, rain, from: PI, by: .82 }, round = (k, S, y, v, r = 1.15, d = .05) => pale(k, () => lay(k, S, y, v, () => k.lathe([[r, 0], [r * .9, .5], [r * .55, .5], [0, .3]], { axis: 'z', n: 9, m: stud }), { d })), F = [-.42, -.46]
  const C = sleeves({ m, fat: .13, slim: .06, pr, cuff(k, S, b) { strap(k, S, [[-b + .17, -.6], [-b + .17, .4], [-b + .17, 1.4]], 3.4, { m, h: .4, d: .1, seg: 3, id: 60 }); round(k, S, -b + .17, 1.05, .9, .06) } })
  return finely({
    ...C, upper(k, a, s, bent) { const S = C.upper(k, a, s, bent); round(k, S, -.78, -PI / 2, .85, .03); return S },
    torso(k) {
      const S = dyed(k, looseTrunk(fat, .13).slice(1), { m, n: 22, seg: 1.4, id: 65, folds: [[1.5, 1.3, 1, .6, .07, .15, .8], [1.5, -1.3, 1, -.6, .07, .15, .8], [1.05, 1.1, .9, .45, .05, .14, 0], [1.05, -1.1, .9, -.45, .05, .14, 0], [.62, 1.35, 1.1, -.35, .07, .13], [.58, -1.35, 1.1, .35, .07, .13], [.28, .7, .9, -.1, .07, .12, .7], [.26, -.8, .9, .1, .07, .12, .7], [.3, 2.4, 1, -.25, .07, .13, .8], [.33, -2.4, 1, .25, .07, .13, .8], [1.3, 2.3, .9, .5, .06, .13, .6], [1.3, -2.3, .9, -.5, .06, .13, .6]] }, { ...pr, move: [6, 14] })
      // the edge of the front that lies over, its buttons; at the throat its corner has fallen open and shows the lining
      pen(k, S, [[1.84, F[0]], [1.4, F[0]], [.7, F[0]], [0, F[0]]], .045, { even: true, d: .035 }); for (const y of [1.6, 1.08, .52]) round(k, S, y, F[0] + .13)
      patch(k, S, [[2.36, -.7], [2.36, .1], [2.1, .16], [1.84, -.38], [1.98, -.5]], white, { d: .04, size: .3 }); pen(k, S, [[2.08, -.04], [2.0, -.2]], .03, { even: true, d: .055, seg: 1 })
      gathers(k, S, .4, .02, [-1.3, -.85, .05, .45, .9, 1.35, 1.9, 2.4, 2.9, 3.4, 4, 4.5]); pen(k, S, [[.16, 1.4], [.16, PI], [.16, 2 * PI - 1.4]], .03, { even: true, seg: 5 }); return S
    },
    pelvis(k) {
      const S = dyed(k, [[-.12, .02, .97 + fat, .73 + fat, .64 + fat, 2.3], [.02, .02, .94 + fat, .7 + fat, .61 + fat, 2.3], [.24, .02, 1.05 + fat, .79 + fat, .74 + fat, 2.4], [long * .55, .01, 1.12 + fat, .84 + fat, .85 + fat, 2.5], [long - .06, 0, 1.12 + fat, .84 + fat, .86 + fat, 2.5], [long, 0, 1.06 + fat, .79 + fat, .8 + fat, 2.5]], { m, n: 22, seg: 1.4, id: 65, folds: [[-.42, .5, .6, .1, .05, .13], [-.44, -1.0, .7, -.1, .05, .13], [-.42, 2.4, .8, .1, .06, .13], [-.44, -2.4, .8, -.1, .06, .13], [-.85, PI, .9, .1, .04, .14, .5]] }, { ...pr, move: [6, 46] })
      gathers(k, S, -.12, -.5, [-1.25, -.8, 0, .5, 1.2, 1.7, 2.3, 2.9, 3.5, 4.1, 4.7]); pen(k, S, [[0, F[1]], [-long + .02, F[1]]], .045, { even: true, d: .035 }); round(k, S, -.52, F[1] + .12); round(k, S, -.98, F[1] + .12)
      for (const s of [1, -1]) { patchOn(k, S, [-.42, -.72], s > 0 ? [.66, 1.28] : [-1.28, -.66], { m, h: .06, turn: s * .32, na: 2, nb: 4 }); round(k, S, -.66, s * .98, .9, .09); strap(k, S, [[-.02, s * .5], [-.5, s * .47], [-.98, s * .5]], 2.6, { m: tape, h: .35, d: .5, seg: 3 }) }
      // the cord of the hem
      pen(k, S, [[-long + .04, -.05], [-long + .02, .02]], .05, { m: white, even: true, d: .05 }); k.one(() => { for (const x of [-.02, .05]) lay(k, S, -long + .05, x, () => k.tube([[0, 0, .2], [.3, -4, .8], [-.2, -7 + x * 30, .6]], .3, { m: white, n: 4, step: 2 })) }); return S
    },
  }, .6)
}
/** The hood of that jacket drawn up over the field cap, its edge turned back a little so that the white lining shows, the cord hanging from it. peak: the slot of the cap that looks out below, null for none. Give it as head, after the face. */
export const winterHood = (k, { m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', pat = SPLINTER_THIN, white = 'trim', peak = 'rubber' } = {}) => cm(k, () => {
  // each ring: height and depth of its middle, half width, up, down
  const R = [[11.6, 7.6, 8.6, 11.8, 11], [12.4, 7.4, 10.6, 13, 13.4], [12.6, 3.6, 12.8, 15, 16.2], [12.8, -2.4, 13.4, 16, 18.4], [12, -8.4, 12, 14.8, 18.8], [10.4, -13, 8.2, 10.8, 16.6], [8.4, -15.2, 0, 0, 0]]
  const at = (p, q) => { const [y, z, w, u, d] = curve(R, p), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), b = Math.exp(-(((c + .4) / .5) ** 2)), e = Math.sin(a * 5 + p * 8) * p * (1 - p) * 3.4; return [s * (w * (1 - .3 * Math.max(0, -c) ** 2) + b * 1.8 * Math.sin(p * PI) + e), y + c * (c > 0 ? u : d) + e * c, z + (c > 0 ? 3.4 * c * c : .6 * c) * (1 - p) ** 2] }
  dyedSurf(k, at, { m, ps: [0, .05, .16, .3, .46, .62, .78, .91, 1], qs: 24, wide: 74, high: 34, id: 74, turn: true }, { pat, ink, rain, d: .16, by: .82, move: [30, 8] })
  // the hem: the edge turned back flat, two fingers wide, a little uneven
  const hem = (p, q) => { const a = at(.005 + p * (.1 + .012 * Math.sin(q * 41)), q); return [a[0], a[1], a[2] + .5] }; surf(k, hem, { m: white, ps: 2, qs: 24, turn: true, id: 75 }); surf(k, (p, q) => { const a = hem(1, q); return [a[0] * (1 + .01 * p), 11.6 + (a[1] - 11.6) * (1 + .01 * p), a[2] - .8 * p] }, { m: white, ps: 1, qs: 24, turn: true, id: 75 })
  surf(k, (p, q) => { const a = at(0, q); return [a[0] * lerp(1, .93, p), lerp(a[1], 11.8 + (a[1] - 11.8) * .95, p), a[2] + .5 - 3.9 * p] }, { m: white, ps: 1, qs: 22 }); surf(k, (p, q) => { const a = at(0, q); return [a[0] * lerp(.93, .86, p), 11.8 + (a[1] - 11.8) * lerp(.95, .9, p), lerp(a[2] - 3.4, -3, p)] }, { m: 'ink', ps: 1, qs: 22 })
  k.one(() => { for (const [x, l] of [[2.6, 9], [-1.6, 7]]) k.tube([[x, 1.2, 9.4], [x * 1.25, -2.4, 11.2], [x * 1.1, 1.2 - l, 12.4]], .34, { m: white, n: 4, step: 2 }) })
  if (peak) { for (const [y, z] of [[19.7, 9.25], [21.5, 8.85]]) k.at(0, y, z, () => pale(k, () => k.lathe([[.68, 0], [.64, .5], [0, .6]], { axis: 'z', n: 8, m: 'metal' })), [-.22, 0, 0])
    surf(k, (p, q) => { const g = (q * 2 - 1) * 1.15; return [Math.sin(g) * (9.6 - .5 * p), 18.3 + 5.6 * p, -.4 + Math.cos(g) * (10 - 1.4 * p)] }, { m: peak, ps: 2, qs: 10, turn: true }); const pk = d => (p, q) => { const g = (q * 2 - 1) * 1.0, w = Math.cos((q * 2 - 1) * PI / 2) ** .55; return [Math.sin(g) * 8.8 * (1 + .03 * p), 18.4 - 1.9 * p * w - d, 1.6 + Math.cos(g) * 8 + 3.6 * p * w] }; surf(k, pk(0), { m: peak, ps: 3, qs: 8 }); surf(k, pk(.6), { m: 'ink', ps: 1, qs: 8, turn: true }); surf(k, (p, q) => pk(.6 * p)(1, q), { m: peak, ps: 1, qs: 8 }) }
})
/** The trousers of the winter suit, printed side out: wide and straight down to the ankle, drawn together there by a tape over the boot, a second layer sewn on the knee. Give them as legs. to: where they end. */
export const winterTrousers = ({ m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', pat = SPLINTER_THIN, tape = 'glass', leather = 'metal', fat = .1, to = 2.14 } = {}) => {
  const pr = { pat, ink, rain, from: PI, by: .82 }, T = trousers({ m, fat, to, puff: .1, fly: false, boots: { m: leather, cap: false }, wear: Object.assign((k, b, s, S) => {
    dyeOn(k, S, { n: 18, seg: 1.8, id: 63 }, { ...pr, move: [s * 13, 40] }); cloth(k, [[to - .1, .02, .3, .33, .33, 2], [to, .02, .3, .33, .33, 2], [b, .02, .27, .31, .29, 2]], { m: leather, n: 12, seg: 1 })
    strap(k, S, [[-to + .13, 1.2], [-to + .13, 1.6], [-to + .13, 2.0]], 2, { m: tape, h: .3, d: .4, seg: 2 }); lay(k, S, -to + .13, 1.55, () => { for (const x of [-.7, .7]) k.at(x, 0, 0, () => k.tube([[0, 0, .3], [x, -3, 1], [x * 1.6, -6.4, .6]], .45, { m: tape, n: 4, step: 2 })) }, { d: .05 })
    gathers(k, S, -to + .02, -to + .34, [.3, 1, 2.5, 3.4, 4.2, 5.2], .03)
  }, { foot: null, boots: { shaft: 7, laces: true } }) })
  return { ...T, seat(k) { return T.seat(k) }, thigh(k, a, s) { const S = T.thigh(k, a, s); dyeOn(k, S, { n: 18, seg: 2, id: 63 }, { ...pr, move: [s * 13 + 21, 5] }); return S } }
}

/** Field glasses 6 x 30 as a man holds them, in centimetres around the hinge: the eyepieces to -Z, the lenses to +Z. m: their slot, lens: that of the glass, which shines a little at one place. */
export const fieldGlasses = (k, { m = 'metal', lens = 'ink', shine = 'trim' } = {}) => {
  const turn = (prof, slot = m, n = 12) => k.lathe(prof, { axis: 'z', n, m: slot })
  k.mirror(() => {
    k.at(3.2, .3, 0, () => { turn([[0, -5.4], [1.75, -5.4], [1.8, -4.4], [1.35, -4], [1.35, -2.8], [1.6, -2.6], [1.6, -1.5], [0, -1.5]]); k.at(0, 0, -5.42, () => k.lathe([[1.2, 0], [0, 0]].reverse(), { axis: 'z', n: 10, m: 'ink' })) })
    k.at(4.4, 0, .5, () => k.box(5.6, 4.6, 4.2, { m, b: .7 })); k.at(5.7, -.2, 0, () => { turn([[1.9, 2.4], [1.75, 3], [1.75, 4.6], [2.15, 5], [2.15, 6.2], [1.7, 6.2]]); k.at(0, 0, 5.8, () => { turn([[1.72, 0], [0, .25]], lens); k.at(.5, .6, .16, () => k.lathe([[.5, 0], [0, .1]], { axis: 'z', n: 6, m: shine })) }) })
  })
  k.at(0, .2, .2, () => { turn([[0, -2.6], [.8, -2.6], [.8, 3.2], [0, 3.2]], m, 8); k.box(3.6, 1.4, 1.1, { m, b: .2 }) }); k.at(0, 0, -2.2, () => k.box(4, 1, .9, { m, b: .2 }))
}
/** The strap of field glasses that hang on the neck and are held at place P (from the waist, as soldier({ left: { at } }) has it). Draw it with chest(k, S). bones: those of the man, wide: how far apart its ends are, over: how far it lies off the cloth, in centimetres. */
export const glassesStrap = (k, S, { at, bones = {}, wide = 7, m = 'metal', w = 1.2, over = 1, line = [[2.3, 1.0], [2.1, .72], [1.9, .62], [1.74, .56]] } = {}) => {
  const B = { ...MAN, ...bones }, back = new Quaternion().setFromEuler(new Euler(B.bow, -B.chest, 0, 'YXZ')).invert()
  for (const s of [1, -1]) {
    const E = new Vector3(at[0] + s * wide * CM, at[1], at[2] - 1 * CM).applyQuaternion(back).toArray(), P = line.map(([y, v]) => { const u = S.to(y), n = S.normal(u, v * s); return [S(u, v * s, over * CM), n] }), [A, n] = P[P.length - 1]
    // it lies on the breast first, then it goes over to the glasses in a slack bow
    ribbon(k, [...P, ...[.2, .42, .62, .82, 1].map(t => [A.map((x, i) => lerp(x, E[i], t) + (i === 2 ? .35 : i === 1 ? -.5 : 0) * t * (1 - t)), n])], w * CM, .25 * CM, { m, under: true })
  }
}

// A scout of a Jäger division in the Carpathians, November 1944, who has just let his field glasses sink: the padded winter suit with its splinter side out from the hood to the ankles, the hood drawn up over the field cap, its white side showing at the edge and at the open corner on the breast.
// The Gewehr 43 with the short scope lies level at his right hip, its butt under the forearm. Only what he needs hangs on his belt: magazines left, clips right, the bread bag with the bottle. No pack, no straps.
const SCOUT = { ...STAND, foot: [.68, .92, -.7], bow: .05, chest: .22 }, GLASSES = [.06, 2.58, 1.62]
models['de-inf-jaeger-scout'] = {
  family: 'de-jaeger', real: true,
  paint: { main: '#959a80', panel: '#4a7059', trim: '#e4ddcd', frame: '#5b412e', metal: '#36373a', rubber: '#73776a', glow: '#ffffff', accent: '#d9a785', ink: '#15120f', glass: '#ab9c7e' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.5, .44, 1.0], rot: [.04, -.1, .05], right: [-.59, -.48, -.65], free: true }, bones: SCOUT, look: -.02, gun: held(fineG43(sniperG43), { bar: [-.1, .92, .37], back: [-.94, -.03, .33] }), gunOptions: { tuft: false },
    left: { at: GLASSES, rot: [.12, .02, 0], swing: .02, draw: k => cm(k, () => fieldGlasses(k)), grip: { at: [5.6 * CM, -.6 * CM, .4 * CM], bar: [.02, .15, -.99], back: [.97, .05, .26], pole: [.09, -.97, -.21], thick: 3.4 } },
    coat: winterJacket(), legs: winterTrousers(),
    head(k) { tiredFace(k, { who: 'c', beard: .7 }); winterHood(k) },
    chest(k, S) { glassesStrap(k, S, { at: GLASSES, bones: SCOUT }) },
    ...(({ belt }) => ({ belt }))(kit({ ammo: 'rifle', ammoSides: [-1], straps: false, tin: false, spade: null, bayonet: false, canvas: 'rubber', extra: { belt(k, S) { rest(k, S, BELT, around(S, BELT, .15), () => g43Pouch(k), { w: 21, h: 13, off: .5 }) } } })),
  }),
}

// ================================================================ the mountain troops
/**
 * The mountain cap: the peaked field cap of the mountain troops, older than the one of 1943: its peak is shorter and falls steeper, the crown stands higher in front and has two small eyelets on each side, the flap around it is shut in front with two buttons, above it the small bird and the cockade. In the frame of head(k). m: wool, stud: buttons and eyelets, bird: false leaves the badge out, red: the middle of the cockade.
 */
export const mountainCap = (k, { m = 'main', stud = 'metal', bird = m, red = 'frame', id } = {}) => cm(k, () => {
  const round = (...v) => a => { const P = [...v, ...v.slice(1, -1).reverse()], t = ((a / 2 / PI) % 1 + 1) % 1 * P.length, i = Math.floor(t), f = t - i, g = j => P[(i + j + P.length) % P.length]; return .5 * (2 * g(0) + (g(1) - g(-1)) * f + (2 * g(-1) - 5 * g(0) + 4 * g(1) - g(2)) * f * f + (3 * g(0) - g(-1) - 3 * g(1) + g(2)) * f ** 3) }
  const H = shell(k, { top: 26.4, e: 3.5, z: -.75, tilt: .05, bend: 1, m, id, bead: .2, size: a => [round(23.6, 22.2, 21.2)(a), round(10.1, 8.8, 10.7)(a)], rim: a => [round(16.9, 15.7, 14.4)(a), round(.2, .3, .3)(a)] })
  const top = d => (p, w) => { const g = lerp(-.96, .96, w), b = H(g, .97), e = Math.cos(g / .96 * PI / 2) ** .5; return [b[0] * (1 + .03 * p), b[1] - (1.7 * p + 1.7 * p * p + .7 * p * (g / .96) ** 2) * e - d * Math.min(1, .15 + e * 1.4), b[2] + 5.7 * p * e] }
  surf(k, top(0), { m, ps: 4, qs: 12 }); surf(k, top(.45), { m: 'ink', ps: 1, qs: 12, turn: true }); surf(k, (p, w) => top(.45 * p)(1, w), { m, ps: 1, qs: 12 })
  // the flap, a little lower in front where its two ends are buttoned together
  surf(k, (p, w) => { const a = w * 2 * PI, t = lerp(.95, .68 + .12 * Math.exp(-((Math.min(w, 1 - w) / .07) ** 2)), p), n = H.normal(a, t); return H(a, t).map((x, i) => x + n[i] * .55) }, { m, ps: 1, qs: 30, turn: true })
  const on = (a, t, d, fn) => { const p = H(a, t), n = H.normal(a, t); k.at(...p.map((x, i) => x + n[i] * d), fn, [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) }
  for (const t of [.84, .925]) on(0, t, .5, () => pale(k, () => k.lathe([[.68, 0], [.64, .4], [0, .5]], { axis: 'z', n: 8, m: stud })))
  for (const s of [1, -1]) for (const a of [1.36, 1.68]) on(s * a, .6, .02, () => { pale(k, () => k.lathe([[.5, 0], [.45, .2], [.22, .2]], { axis: 'z', n: 8, m: stud })); k.lathe([[.24, .12], [0, .12]], { axis: 'z', n: 6, m: 'ink' }) })
  if (bird) { on(0, .58, .05, () => pale(k, () => flatPiece(k, [[-2.3, .9], [-2.1, .3], [-.6, -.1], [0, -1.1], [.6, -.1], [2.1, .3], [2.3, .9], [.4, .6], [0, 1.2], [-.4, .6]], 0, .2, bird))); on(0, .7, .1, () => { pale(k, () => k.lathe([[.9, 0], [.85, .25], [0, .28]], { axis: 'z', n: 9, m: bird })); k.lathe([[.42, .3], [0, .34]], { axis: 'z', n: 7, m: red }) }) }
  return H
})
/** The metal edelweiss of the mountain troops for the left side of a cap, around the middle of its flower in centimetres, its stalk low and to the front (-X): nine narrow petals of two lengths, the round heart, two small leaves at the stalk. m: white metal, heart: its slot, line: the grooves. */
export const edelweissBadge = (k, { m = 'glass', heart = 'trim', line = 'ink', s = 1 } = {}) => k.at(0, 0, 0, () => {
  const petal = (a, l, w, z) => { const c = Math.cos(a), q = Math.sin(a); flatPiece(k, [[-.2, .3], [-w, l * .55], [-w * .55, l * .88], [0, l], [w * .55, l * .88], [w, l * .55], [.2, .3]].map(([x, y]) => [x * c + y * q, -x * q + y * c]), z, .28, m) }
  k.one(() => { for (let i = 0; i < 9; i++) petal(i / 9 * 2 * PI + .2, i % 2 ? 1.75 : 2.1, .44, i % 2 ? .1 : .24) })
  k.one(() => { flatPiece(k, [[-.5, -.7], [-1.7, -1.7], [-3.5, -2.1], [-3.6, -2.5], [-1.6, -2.1], [-.1, -1.1]], 0, .3, m); flatPiece(k, [[-1.7, -1.7], [-2.5, -.4], [-2.2, .2], [-1.9, -.5], [-1.3, -1.5]], .05, .25, m); flatPiece(k, [[-1.5, -2.0], [.3, -2.5], [1.1, -2.2], [.4, -1.9], [-.9, -1.6]], .05, .25, m) })
  k.at(0, 0, .4, () => k.lathe([[.72, 0], [.66, .3], [.3, .48], [0, .5]], { axis: 'z', n: 9, m: heart }))
  k.one(() => { for (let i = 0; i < 9; i += 1) { const a = i / 9 * 2 * PI + .2, c = Math.cos(a), q = Math.sin(a), l = i % 2 ? 1.4 : 1.7; flatPiece(k, [[-.05, .8], [0, l], [.05, .8]].map(([x, y]) => [x * c + y * q, -x * q + y * c]), i % 2 ? .39 : .53, .02, line) } })
}, [0, 0, 0], s)
/**
 * The wind blouse of the mountain troops, 1942: an anorak of brown-green cotton, white on its other side, pulled over the head. Its breast slit is open here and its two corners are folded out, so that they show the white; below it one sewn-on panel with three pockets side by side, the middle one the widest, each under a flap with a waved edge and one button; a tunnel for a cord at the waist, two more pockets behind below it, a button in front for the strap that goes between the legs. The hood lies on his back.
 * m: cotton, white: the other side, under: the field blouse in its neck, tabs: the bars on that collar, stud: buttons. long: from the waist to the hem.
 */
export const windAnorak = ({ m = 'main', white = 'glass', under = 'panel', tabs = under, stud = 'metal', fat = .13, long = 1.4, hood = true } = {}) => {
  const knob = (k, S, y, v, { r = .85, d = .03 } = {}) => lay(k, S, y, v, () => pale(k, () => k.lathe([[r, 0], [r * .9, .4], [0, .35]], { axis: 'z', n: 8, m: stud })), { d })
  // a flap whose lower edge runs in two waves to a point in the middle; n: how many such points
  const flap = (k, S, y, v0, v1, deep, n) => { const top = S.to(y), low = S.to(y - deep), w = S.to(y - deep * 1.28) - low; cover(k, S, { u: [top, q => low + w * (Math.abs(Math.sin(q * PI * n * 1)) ** 3 - .25 * Math.sin(Math.min(q, 1 - q) * PI * 4) ** 2 * (q < .25 || q > .75 ? 1 : 0))], v: [v0 - .012, v1 + .012], h: .07, m, b: .018, na: 2, nb: 5 + n * 3, sink: .02, worn: false }); for (let i = 0; i < n; i++) knob(k, S, y - deep * .82, lerp(v0, v1, (i + .5) / n), { d: .085 }) }
  return {
    ...(A => ({ ...A, upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); knob(k, S, -.86, -PI / 2); return S } }))(sleeves({ m, fat: .1, slim: .04, cuff(k, S, b) { strap(k, S, [[-b + .2, -.5], [-b + .2, .5], [-b + .2, 1.5]], 3, { m, h: .35, d: .06, seg: 3, id: 60 }); knob(k, S, -b + .2, 1.2, { r: .75, d: .06 }); gathers(k, S, -b + .5, -b + .3, [.5, 1.9, 3.3, 4.7], .03) } })),
    torso(k) {
      const S = cloth(k, looseTrunk(fat, .1).slice(1), { m, n: 24, seg: 1.8, id: 65, folds: [[1.5, 1.45, .7, .6, .05, .12, .5], [1.5, -1.45, .7, -.6, .05, .12, .5], [.6, 1.5, 1, -.35, .05, .12, .5], [.54, -1.5, 1, .35, .05, .12, .5], [.24, .7, .9, -.12, .05, .1, .5], [.22, -.8, .9, .12, .05, .1, .5], [.28, 2.4, 1, -.25, .05, .12, .5], [.3, -2.4, 1, .25, .05, .12, .5], [1.3, 2.3, .8, .5, .04, .11, .45], [1.3, -2.3, .8, -.5, .04, .11, .45]] })
      // the open slit: the field blouse with its buttons, then the two corners folded out
      patch(k, S, [[2.36, -.95], [2.36, .95], [2.14, .5], [1.9, .24], [1.62, .02], [1.9, -.2], [2.14, -.46]], under, { d: .025, size: .3 }); pen(k, S, [[2.18, -.07], [1.68, -.0]], .018, { even: true, d: .04 }); for (const y of [2.02, 1.78]) knob(k, S, y, 0, { r: .8, d: .035 })
      for (const s of [1, -1]) cover(k, S, { u: [q => S.to(lerp(2.2, 1.98, q)), q => S.to(lerp(1.58, 1.62, q))], v: s > 0 ? [p => .44 * (1 - p) ** .85 + .02, p => lerp(.94, .66, p)] : [p => -lerp(.94, .66, p), p => -.4 * (1 - p) ** .85 - .02], h: .06, m: white, b: .018, na: 6, nb: 4, sink: .02, worn: false })
      // the panel of the three pockets
      patchOn(k, S, [1.5, .5], [-.86, .86], { m, h: .035, na: 5, nb: 10 }); for (const v of [-.36, .36]) pen(k, S, [[1.3, v], [.54, v]], .018, { even: true, d: .05, seg: 3 }); for (const v of [-.44, .44]) pen(k, S, [[1.3, v], [.54, v]], .012, { even: true, d: .05, seg: 3 })
      flap(k, S, 1.5, -.84, -.38, .24, 1); flap(k, S, 1.5, .38, .84, .24, 1); flap(k, S, 1.5, -.34, .34, .24, 1)
      pen(k, S, [[2.2, PI], [1.2, PI], [.1, PI]], .02, { even: true }); gathers(k, S, .36, .04, [-1.2, -.8, -.4, .1, .5, .9, 1.35, 1.9, 2.4, 2.9, 3.5, 4.0, 4.5], .032)
      if (hood) { const ring = (add, slot, o) => surf(k, (p, q) => { const a = lerp(1.02, 2 * PI - 1.02, q), b = (1 - Math.cos(a)) / 2, e = Math.sin(q * PI) ** .5, r = (.03 + .19 * b ** 1.2 * e) * add, R = .57 + .1 * b, f = p * 2 * PI + .5, c = R + r * Math.cos(f) * 1.1; return [Math.sin(a) * c * 1.12, 2.3 + r * Math.sin(f) * (1 + .5 * b) - .26 * b * b * Math.max(0, Math.cos(f)), Math.cos(a) * c + .02] }, { m: slot, ps: 7, qs: 14, turn: true, ...o }); ring(1, m, { id: 68 }) }
      layCollar(k, S, { m: under, tabs, over: .1, stand: 2.52 }); return S
    },
    pelvis(k) {
      const S = cloth(k, [[-.12, .02, .97 + fat, .72 + fat, .63 + fat, 2.3], [.02, .02, .94 + fat, .69 + fat, .6 + fat, 2.3], [.22, .02, 1.03 + fat, .77 + fat, .7 + fat, 2.3], [long * .5, .01, 1.1 + fat, .82 + fat, .8 + fat, 2.4], [long, 0, 1.13 + fat, .84 + fat, .84 + fat, 2.5]], { m, n: 24, seg: 1.8, id: 65, folds: [[-.42, .9, .7, .1, .045, .12, .5], [-.44, -.9, .7, -.1, .045, .12, .5], [-.42, 2.4, .8, .1, .045, .12, .5], [-.44, -2.4, .8, -.1, .045, .12, .5], [-.9, .2, .8, .1, .03, .14, 0], [-.9, PI, .9, .1, .035, .14, 0]] })
      gathers(k, S, -.1, -.42, [-1.0, -.6, -.2, .25, .7, 1.15, 1.7, 2.3, 2.9, 3.5, 4.1, 4.7], .03); pen(k, S, [[-long + .1, -PI], [-long + .1, -PI / 2], [-long + .1, 0], [-long + .1, PI / 2], [-long + .1, PI]], .018, { even: true, d: .03, seg: 5 })
      patchOn(k, S, [-.6, -.86], [-.1, .1], { m, h: .03, na: 1, nb: 1 }); knob(k, S, -.73, 0, { d: .05 }); for (const s of [1, -1]) flap(k, S, -.3, PI + s * .5 - .3, PI + s * .5 + .3, .22, 1); return S
    },
  }
}
/** The ice axe of the mountain troops, 90 cm, in centimetres: an oval shaft of ash along Y from the head at 0 down to the steel spike, the pick to +Z, the short adze to -Z, a ring with a hand loop of web below the head. wood, m: steel, web: their slots, l: how long. The hand lies over the head: iceAxe.grip. */
export const iceAxe = (k, { wood = 'trim', m = 'metal', web = 'rubber', l = 90 } = {}) => {
  k.loft([[-l + 9, 1.25, 1.0], [-l * .5, 1.75, 1.3], [-6, 1.8, 1.3], [-.6, 1.6, 1.2]].map(([y, a, b]) => ({ y, p: Array.from({ length: 10 }, (_, i) => [Math.sin(i / 10 * 2 * PI) * b, Math.cos(i / 10 * 2 * PI) * a]) })), { m: wood, soft: true })
  pale(k, () => {
    k.lathe([[0, -l], [.3, -l + .6], [.75, -l + 6], [1.5, -l + 6.4], [1.45, -l + 12]], { n: 9, m })
    // the pick: thin, bent down a little, teeth at its end; the adze: a broad blade
    fin(k, [[2.2, 1.2], [6, 1.3], [12, .5], [18.2, -.9], [18, -1.3], [14, -.9], [9, -.6], [4, -1.2], [2.2, -1.4]], .9, { m, b: .1 }); k.at(0, 0, 0, () => k.box(2.9, 2.8, 5, { m, b: .5 }))
    k.at(0, -.6, -6.4, () => k.box(3.2, .7, 8.6, { m, b: .15 }), [-.16, 0, 0]); k.at(0, -1.6, -11, () => k.box(5.4, .5, 3, { m, b: .1 }), [-.2, 0, 0])
    k.mirror(() => k.at(1.5, -6.4, 0, () => k.box(.5, 11, 1.4, { m, b: .1 })))
  })
  k.tube([[1.8, -13, 0], [2.6, -20, 1.4], [1.6, -30, 2.4], [-.6, -31, 2.4], [-2.2, -21, 1.2], [-1.8, -13, 0]], .42, { m: web, n: 4, step: 2 }); k.lathe([[1.95, -13.6], [2.1, -13.4], [2.1, -12.6], [1.95, -12.4]], { n: 9, m })
}
/** A climbing rope in a ring, tied in two places, around the middle of its upper edge, hanging flat on z = 0: w, h: how wide and high the ring is, n: how many turns show. m: hemp, dark: the lines between the strands. */
export const ropeCoil = (k, { m = 'trim', dark = 'ink', w = 30, h = 38, n = 5, r = .85, tie = m } = {}) => k.at(0, -h / 2, 0, () => {
  for (let j = 0; j < n; j++) { const ring = j % 3, up = Math.floor(j / 3), q = 1 - ring * .088 * r - up * .03, z = r + up * 1.76 * r + .3 * r * Math.sin(j * 5), P = Array.from({ length: 16 }, (_, i) => { const a = i / 15 * 2 * PI + j * .9; return [Math.sin(a) * w / 2 * q * (1 + .035 * Math.sin(a * 3 + j * 2)), Math.cos(a) * h / 2 * q * (1 + .02 * Math.sin(a * 2 + j)), z + .3 * Math.sin(a * 4 + j)] }); k.tube(P, r, { m, n: 4, step: 1 }) }
  // the end of the rope wound around the ring above and below
  for (const a of [.5, PI + .7]) for (let i = 0; i < 2; i++) { const b = a + (i - .5) * .13, R = .9; k.at(Math.sin(b) * w / 2 * R, Math.cos(b) * h / 2 * R, 1.6, () => k.tube(Array.from({ length: 8 }, (_, q) => { const t = q / 7 * 2 * PI; return [Math.sin(t) * 3.4, .5 * Math.cos(t), Math.cos(t) * 2.3] }), .75, { m: tie, n: 4, step: 1 }), [0, 0, PI / 2 - Math.atan2(Math.sin(b) * w, Math.cos(b) * h) + PI / 2]) }
})

/**
 * That rope on the lid of the rucksack R (as rucksack() gives it back), in the same frame: it lies on the canvas all around and is held by short leather straps with a buckle that come out of the loops of the lid. y: its upper edge, tilt: how far it is turned, ties: where on the ring the straps are (0 above, clockwise). m, web, metal: their slots, w, h: as in ropeCoil().
 */
export const ropeOnPack = (k, { S, pocket }, { m = 'trim', web = 'metal', metal = 'metal', w = 29, h = 32, y = -3.6, tilt = .12, ties = [.1, 2.0, -2.0], dark } = {}) => {
  const face = (T, X, Y) => { const u = T.to(Y); let a = 0, b = 1.5; for (let i = 0; i < 12; i++) { const c = (a + b) / 2; if (T(u, c)[0] < X) a = c; else b = c } return T(u, a)[2] }, low = pocket.at(pocket.n)[1], high = pocket.at(0)[1]
  const lies = (X, Y) => { const x = Math.min(Math.abs(X), 17), q = Math.min(-1.2, Math.max(-36, Y)), s = face(S, x, q) + 1.3; return x < 12 ? Math.max(s, face(pocket, x, Math.min(high, Math.max(low, q))) + .5 - Math.max(0, q - high) * .35) : s }
  flex(k, ([X, Y, Z]) => [X, Y, Z + (lies(X, Y - 2) + lies(X, Y) + lies(X, Y + 2)) / 3], () => k.at(0, y, 0, () => {
    ropeCoil(k, { m, w, h, n: 6, r: .8, ...(dark ? { dark } : {}) })
    for (const a of ties) {
      const c = Math.sin(a), d = Math.cos(a), R = Math.hypot(c * w / 2, d * h / 2), A = Math.atan2(c * w, d * h), e = [Math.sin(A), Math.cos(A)], mid = -h / 2, at = (r, z, n, o) => [[e[0] * r, mid + e[1] * r, z], [e[0] * n, e[1] * n, o]]
      ribbon(k, [at(R * .8 - 3.6, -.2, 0, 1), at(R * .8 - 2, .6, -.5, .8), at(R * .8 - .9, 3.2, -.6, .8), at(R * .9, 4.3, 0, 1), at(R + .6, 3.1, .7, .7), at(R + 1.3, .8, .9, .4), at(R + 1.6, -1.4, 1, 0)], 2, .4, { m: web })
      k.at(e[0] * R * .9, mid + e[1] * R * .9, 4.7, () => pale(k, () => { for (const s of [1, -1]) { k.at(0, s * 1.2, 0, () => k.box(3, .5, .5, { m: metal, b: 0 })); k.at(s * 1.25, 0, 0, () => k.box(.5, 2.6, .5, { m: metal, b: 0 })) } }), [0, 0, -A])
    }
  }, [0, 0, tilt]))
}

// A Gefreiter of the 5th Mountain Division in the snow and rock of the mountains north of Cassino, January 1944, on the way up to his post: the mountain cap with the edelweiss at its left side, the brown-green wind blouse of 1942 with the white of its other side at the open breast, wide field grey trousers over short wool wraps, nailed mountain boots, grey knitted gloves.
// On his back the olive rucksack with the rope strapped on its lid. The Kar98k hangs across his breast from his neck, the right hand on it; he leans on the ice axe in his left. On the left hip the short spade with the bayonet.
const CLIMB = { place: [-.66, .35, 1.29], rot: [-.11, 1.3, .04], right: [-.51, -.48, -.71], free: true }, UPHILL = { hip: [.54, 5.2], waist: 6.1, foot: [.68, 1.2, -.95], bow: .14, chest: .1 }
const ROUND_NECK = [[2.17, .84, 2.3], [2.22, 1.1, 2.3], [2.25, 1.5, 2.2], ...SLUNG.neck.slice(3, 6), [2.2, 5.0, 1.9], [2.1, 5.4, 1.7], [1.9, 5.66, 1.2]]
const SLUNG98 = held(guns.kar98k, { bar: [.34, .8, .49], back: [-.62, .58, -.52], fixed: true })
models['de-inf-gebirgsjaeger'] = {
  family: 'de-jaeger', real: true,
  paint: { main: '#7f7349', panel: '#6c7467', trim: '#6c6a48', frame: '#67402a', metal: '#37383a', rubber: '#7f8078', glow: '#ffffff', accent: '#d5a07f', ink: '#15120f', glass: '#e9e5d8' },
  build: (rig, u) => soldier(rig, u, {
    pose: CLIMB, bones: UPHILL, look: -.2, gun: { ...SLUNG98, draw: (k, o) => guns.kar98k.draw(k, { ...o, strap: null }) }, glove: 'rubber',
    left: { at: [1.78, -.92, 1.3], rot: [-.34, -.12, .1], draw: k => cm(k, () => toned(k, { trim: ['trim', 'light'] }, () => iceAxe(k, { l: 94 }))), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .1, 0], pole: [.5, -.4, -1], thick: 1.8 }, swing: .12 },
    coat: windAnorak(), legs: trousers({ m: 'panel', to: 1.46, fat: .08, puff: .1, wear: shortWraps(), boots: { m: 'frame', cap: false } }),
    head(k) { tiredFace(k, { who: 'b', beard: .75 }); k.at(0, -.05, .1, () => { mountainCap(k, { m: 'panel' }); cm(k, () => k.at(9.66, 19.1, .4, () => edelweissBadge(k, { s: 1.2, heart: 'glass' }), [0, PI / 2, 0])) }, [-.1, 0, 0], 1.05) },
    ...kit({ ammo: 'rifle', straps: false, tin: false, canvas: 'rubber', felt: 'rubber', extra: {
      chest(k, S) { rucksackStraps(k, S); carrySling(k, S, { pose: CLIMB, gun: SLUNG98, bones: UPHILL, over: ROUND_NECK, a: [2.1, -1.8, 50.8], via: [[3.4, 5, -18.4], [2.6, -3, -19.2]], b: [2.3, -8.4, -19.4], w: 2.6 }) },
      back(k, S) { hang(k, S, 2.04, PI, () => { const R = rucksack(k); toned(k, { glow: ['trim', 'light'] }, () => ropeOnPack(k, R, { m: 'glow' })) }, { off: .8 }) },
    } }),
  }),
}
