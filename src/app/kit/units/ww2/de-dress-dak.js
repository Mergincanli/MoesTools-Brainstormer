// The tropical dress of the German army in North Africa, 1941 to 1943: tunic and shirt of olive cotton twill, breeches, shorts and long trousers, the boots of canvas and leather, the peaked cap, the sun helmet, straps of web in place of leather. For every German who fought in the heat.
// All of it is drawn after museum pieces and period photographs. The new cloth is olive; sun and sea water bleached it to sand and nearly to white, so each man gets his own colour for it.
//
//   coat: tropicalTunic({ board: 'rubber', piping: 'glass' })       worn open at the neck, as on nearly all photographs
//   legs: tropicalBreeches({ m: 'panel', canvas: 'rubber' })        or tropicalShorts(), longTrousers()
//   head(k) { tiredFace(k); tropicalCap(k, { angle: 'glass' }) }    the angle of the arm colour was worn until July 1942
//
// The badges were woven in dull blue grey on a rust brown ground: blue is the slot of the one (in its lighter tone), rust that of the other.
import { rect } from '../../shape.js'
import { cover, form, hide, limb } from '../../beasts.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { bootShape } from './body.js'
import { BELT, CM, MAN, around, cloth, cm, drape, flex, helmets, lay, patch, pen, ribbon, round, shell, strap, surf, trousers } from './people.js'
import { badge, bodice, breastEagle, chevrons, collarBars, fallCollar, overHelmet, pale, shoulderStraps, sleeve, steelButton, tunic, tunicPocket } from './de-dress.js'
import { flat as sewnFlat, toned } from './us-dress.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), soft = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x) }
const free = (k, m, fn, id) => { if (id !== undefined) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
/** A point on a smooth line through points. */
const smooth = (V, t) => { const s = clamp(t, 0, 1) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }

// ---------------------------------------------------------------- small shapes, in centimetres: X to the right as you look at it, Y up, Z out of the cloth
/** An upright box with slanting sides: rows [y, width, depth] from below to above, its back on z = 0. */
const taper = (k, rows, m, { c = .7, x = 0, y = 0, z = 0 } = {}) => k.at(x, y, z, () => k.loft(rows.map(([q, w, d]) => ({ y: q, p: rect(w, d, Math.min(c, w * .3, d * .3)).map(([a, b]) => [a, b + d / 2]) })), { m }))
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const flat = (k, pts, z, h, m, b = 0) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A flat bar: x and y are the middle of its upper edge. */
const bar = (k, x, y, z, w, h, d, m) => flat(k, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], z, d, m)
const disc = (r, n = 12, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.sin(i / n * 2 * PI) * r, y + Math.cos(i / n * 2 * PI) * r])
/** A frame of wire or sheet, w wide and h high, with a bar across its middle: the slides and buckles of the web. */
const slide = (k, x, y, z, w, h, m, t = .55, mid = true) => { for (const s of [1, -1]) { bar(k, x, y + s * h / 2 + t / 2, z, w, t, .5, m); bar(k, x + s * (w / 2 - t / 2), y + h / 2, z, t, h, .5, m) } if (mid) bar(k, x, y + t / 2, z + .15, w, t, .4, m) }
/** The angle v at which the surface S is x away from the middle of the body at the height y. */
const sideAt = (S, y, x) => { const u = S.to(y), s = Math.sign(x) || 1; let a = 0, b = PI / 2; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; if (S(u, c)[0] < Math.abs(x)) a = c; else b = c } return s * (a + b) / 2 }
/** A seam once around a leg or a sleeve S at the height y. */
const ring = (k, S, y, w = .013) => pen(k, S, Array.from({ length: 9 }, (_, i) => [y, i / 8 * 2 * PI]), w, { even: true, seg: 3, d: .028 })
/** A list of [x, y] on the front of the body S as the [height, angle] the shared helpers take. */
const onFront = (S, pts) => pts.map(([x, y]) => [y, sideAt(S, y, x)])

// ================================================================ shirt and tunic
/** A forearm bare below a sleeve that is turned up twice, just under the elbow: the two turns lie over each other, the edge of the outer one runs around. Give it as fore. watch: a wrist watch on the left one. */
export function rolledSleeve(k, b, s, { m = 'main', skin = 'accent', watch = true, fat = 0 } = {}) {
  const S = cloth(k, [[-.2, .02, .2, .2, .2], [0, .02, .27, .29, .28], [.4, .01, .295, .31, .31], [.8, 0, .25, .26, .27], [1.2, 0, .19, .2, .21], [b + .06, 0, .165, .18, .185]], { m: skin, n: 14, folds: [[-.75, 1.2, .8, .5, .012, .12, 0]] })
  const f = fat, R = cloth(k, [[-.3, .02, .2, .2, .2], [-.19, .03, .34 + f, .35 + f, .33 + f], [-.03, .02, .365 + f, .38 + f, .365 + f], [.15, .015, .38 + f, .395 + f, .38 + f], [.23, .015, .4 + f, .415 + f, .4 + f], [.34, .01, .405 + f, .42 + f, .405 + f], [.45, 0, .39 + f, .4 + f, .39 + f], [.5, 0, .35 + f, .36 + f, .35 + f], [.47, 0, .28, .28, .28]], { m, n: 18, seg: 1, id: s > 0 ? 61 : 62, folds: [[-.02, PI, 1.1, .05, .04, .08, .5], [-.1, .9, .9, .12, .025, .07, 0], [-.34, -1.2, .8, .1, .02, .07, 0]] }); ring(k, R, -.215, .016)
  if (watch && s > 0) { strap(k, S, [[-b + .2, 0], [-b + .2, PI], [-b + .2, 2 * PI]], 1.6, { m: 'metal', h: .3, d: .05, seg: 5 }); lay(k, S, -b + .2, PI / 2, () => { pale(k, () => k.lathe([[1.5, 0], [1.5, .7], [1.2, .8]], { axis: 'z', n: 10, m: 'metal' })); k.lathe([[1.25, .78], [0, .8]], { axis: 'z', n: 10, m: 'ink' }) }, { off: .3 }) }
  return S
}
/** What shows in the open front of a tunic: the tropical shirt with its soft collar, open at the throat. m: its slot, light: in the lighter tone, low: where the tunic closes, wide: how far the opening stands apart at the top, skin: false for none. */
export function shirtInFront(k, S, { m = 'rubber', light = false, low = 1.08, wide = .36, throat = 1.72, stud = 'metal' } = {}) {
  const way = fn => (light ? toned(k, { [m]: [m, 'light'] }, fn) : fn()), X = y => lerp(.06, wide, clamp((y - low) / (2.1 - low), 0, 1))
  way(() => cover(k, S, { u: [S.to(2.22), S.to(low - .04)], v: [p => sideAt(S, lerp(2.22, low - .04, p), -X(lerp(2.22, low - .04, p))), p => sideAt(S, lerp(2.22, low - .04, p), X(lerp(2.22, low - .04, p)))], h: .02, m, b: 0, na: 6, nb: 4, sink: .02, worn: false }))
  patch(k, S, onFront(S, [[-.27, 2.3], [.27, 2.3], [.19, 2.1], [.1, 1.9], [.02, throat], [-.08, 1.9], [-.18, 2.1]]), 'accent', { d: .05, id: 71 })
  pen(k, S, [[throat, .01], [lerp(throat, low, .5), .01], [low, .01]], .016, { even: true, d: .03 }); for (const y of [throat - .1, throat - .44]) if (y > low + .1) steelButton(k, S, y, .012, { m: stud, r: .62, d: .03 })
  way(() => fallCollar(k, S, { m, h: .018, wide: .405, puff: .012, id: 93, fold: [[.42, 2.1], [.7, 2.24], [1.2, 2.34], [1.9, 2.42], [2.5, 2.46], [PI, 2.48]], edge: [...onFront(S, [[.2, 1.8], [.3, 1.9]]), [2.1, .5], [2.2, 1.1], [2.28, 2.2], [2.28, PI]] }))
}
/** A scarf of thin cotton against the sand, loosely knotted in the open neck: it lies around the neck in two soft rolls, its ends go into the tunic. m: its slot, light: in the lighter tone. */
export function sandScarf(k, S, { m = 'trim', light = true, low = 1.1 } = {}) {
  const way = fn => (light ? toned(k, { [m]: [m, 'light'] }, fn) : fn()), X = y => lerp(.06, .36, clamp((y - low) / (2.1 - low), 0, 1))
  way(() => {
    // the two ends cross below the throat and go down into the tunic
    const fold = (q, s) => .05 + .03 * Math.sin(q * PI * 5 + s), L = [[2.2, .36], [1.95, .33], [1.6, .2], [1.3, .1], [low - .05, .05]]
    surf(k, (p, q) => { const y = lerp(2.12, low - .04, p), v = lerp(sideAt(S, y, -X(y)), sideAt(S, y, X(y)), q), u = S.to(y), n = S.normal(u, v); return S(u, v, 0).map((c, i) => c + n[i] * lerp(.035, fold(q, p * 2), soft(p * 3.4))) }, { m, ps: 7, qs: 12, id: 94 })
    for (const [a, b] of [[-.24, -.03], [-.1, 0], [.12, .02], [.27, .05]]) pen(k, Object.assign((u, v, d = 0) => S(u, v, d + .085), { to: S.to, normal: S.normal }), onFront(S, [[a, 2.02], [lerp(a, b, .45), 1.7], [b, low + .12]]), .02, { seg: 3 })
    // the roll around the neck, twisted once in front
    const R = (a, r, d, y) => [Math.sin(a) * (r + d * .6), y, .0 + Math.cos(a) * (r + d)]
    surf(k, (p, q) => { const a = q * 2 * PI, t = p * 2 * PI, f = (1 + Math.cos(a)) / 2, h = .145 + .045 * f + .012 * Math.sin(a * 7), w = .07 + .035 * f, y = 2.36 - .15 * f ** 1.5 + .02 * Math.sin(a * 3 + .6), b = t + a * .5 + .6, rr = 1 + .1 * Math.sin(b * 3 + a * 2); return R(a, .385, .03 + Math.sin(t) * w * rr, y + Math.cos(t) * h * rr) }, { m, ps: 8, qs: 24, id: 95 })
  })
}

/**
 * The tropical tunic, first pattern of 1941: olive twill, worn open with broad lapels and a lying collar with a notch, painted buttons close together, four sewn-on pockets with a box pleat, the breast flaps drawn out to three points, a slit cuff with a button.
 * m: its cloth, board: the slot of the shoulder straps, piping: the arm colour around them (pipeLight: in its lighter tone), stud: the buttons, blue, rust: woven badges and their ground, rank: 0 to 2 chevrons. low: where the front closes. belted: false shows the button that a belt hides, badge: an oval badge on the left breast pocket (a slot).
 * inner(k, S): what shows in the neck: shirtInFront() or sandScarf(). rolled: the sleeves turned up. step: see tunic(). long: how far down it goes. pattern: 2 has pockets without pleats (1942), 3 has straight flaps too (1943). bends: see tunic(). flare: how much wider its skirt is, for wide breeches.
 */
export function tropicalTunic({ m = 'main', board = m, piping = 'glass', pipeLight = false, stud = 'metal', blue = 'metal', rust = 'frame', rank = 0, low = 1.08, belted = true, inner, rolled = false, step = [0, 0], long = 1.32, fat = .035, pattern = 1, eagle = true, bends = [], watch = true, pockets = true, flare = .04, badge: won = null } = {}) {
  const C = sleeve({ m, fat: .015 }), cut = pattern < 3 ? 'wave' : 'straight', pleat = pattern === 1
  return {
    upper(k, a, s, b) { const S = C.upper(k, a, s, bends[s > 0 ? 0 : 1] ?? b); if (rank && s > 0) toned(k, { [blue]: [blue, 'light'] }, () => chevrons(k, S, { n: rank, m: blue, light: false, back: rust })); return S },
    fore(k, b, s, bent) {
      if (rolled) return rolledSleeve(k, b, s, { m, watch })
      const S = C.fore(k, b, s, bends[s > 0 ? 0 : 1] ?? bent); pen(k, S, [[-b + .72, .5], [-b + .02, .5]], .018, { even: true, seg: 2 }); ring(k, S, -b + .2, .012); steelButton(k, S, -b + .13, .74, { m: stud, r: .75 }); return S
    },
    torso(k) {
      const PULL = [[1.36, 1.5, .55, .6, .033, .12, .5], [1.36, -1.5, .55, -.6, .033, .12, .5], [.5, 1.4, 1, -.35, .03, .12, .5], [.46, -1.4, 1, .35, .03, .12, .5], [.2, .9, .9, -.12, .03, .1, 0], [.18, -1, .9, .12, .03, .1, 0], [.24, 2.4, 1, -.25, .036, .12, .5], [.28, -2.4, 1, .25, .036, .12, .5], [1.3, 2.3, .8, .5, .027, .11, .45], [1.3, -2.3, .8, -.5, .027, .11, .45], [.6, 2.75, .6, -.4, .024, .1, 0], [.62, -2.75, .6, .4, .024, .1, 0]]
      const S = cloth(k, belted ? bodice(fat) : bodice(fat).map(([y, z, w, f, b, e]) => (y > .05 ? [y + .06, z, w - .01, f - .01, b - .01, e] : y > -.6 ? [y, z, w + .045, f + .035, b + .04, e] : [y, z, w, f, b, e])), { m, n: 26, seg: 2, id: 65, folds: belted ? PULL : PULL.filter(f => f[0] > .3) }); inner?.(k, S)
      // the lapels: the left one lies over the right one where the front closes
      for (const s of [-1, 1]) {
        const end = s > 0 ? -.07 : .05, L = [[end, low - .05], [s * .08 + end * .3, low + .3], [s * .17, low + .64], [s * .25, 2.1], [s * .36, 2.0], [s * .415, 1.885], [s * .57, 1.83], [s * .5, 1.68], [s * .36, low + .34], [s * .22, low + .09], [s * .1 + end * .5, low - .05]]
        sewnFlat(k, S, onFront(S, L), { m, h: s > 0 ? .075 : .06, size: .3 }); pen(k, S, onFront(S, [[s * .52, 1.8], [s * .46, 1.68], [s * .325, low + .35], [s * .19, low + .12]]), .012, { even: true, d: s > 0 ? .09 : .075 })
      }
      fallCollar(k, S, { m, h: .05, wide: .465, puff: .03, id: 91, fold: [[.56, 2.13], [.76, 2.25], [1.05, 2.36], [1.4, 2.42], [1.85, 2.46], [2.45, 2.48], [PI, 2.48]], edge: [...onFront(S, [[.45, 1.86], [.52, 1.93], [.64, 2.03]]), [2.14, 1.0], [2.215, 1.5], [2.2, 2.3], [2.15, PI]], more(at) { collarBars(k, (p, q, d = 0) => at(p, q, .05 + d), { m: blue, light: true, under: null, core: rust, line: .42, l: 6.2, w: 1.25, gap: .5, from: [.5, .07] }) } })
      // the front: the left half over the right one, the edge at his right side
      pen(k, S, onFront(S, [[-.1, low - .04], [-.1, .7], [-.1, .35], [-.1, 0]]), .02, { even: true, d: .03 }); for (const y of [low - .15, low - .57]) steelButton(k, S, y, .0, { m: stud, r: 1.1 })
      if (pockets) for (const s of [1, -1]) { const v = [.19, .86].map(a => s * a).sort((a, b) => a - b); tunicPocket(k, S, [1.42, .56], v, { m, cut, pleat, deep: .04, stud }) }
      if (won) lay(k, S, .82, .62, () => k.one(() => { k.at(0, 0, 0, () => k.lathe([[1.9, 0], [1.9, .25], [1.45, .4], [1.3, .28], [0, .42]], { axis: 'z', n: 14, m: won }), [0, 0, 0], [1, 1.2, 1]) }), { off: 1.3 })
      shoulderStraps(k, S, { m: board, edge: piping, light: pipeLight, stud, w: 4.5 }); if (eagle) toned(k, { [blue]: [blue, 'light'] }, () => breastEagle(k, S, { m: blue, light: false, back: rust, y: 1.56, v: -.68, s: .8, d: .022 }))
      for (const q of [1, -1]) pen(k, S, [[1.55, q * 1.95], [1.1, q * 2.28], [.55, q * 2.5], [belted ? 0 : .03, q * 2.54]], .016, { even: true, seg: 4 }); pen(k, S, [[2.1, PI], [1.1, PI], [belted ? 0 : .03, PI]], .016, { even: true }); return S
    },
    pelvis(k) {
      // the skirt: four buttons are seen in all, the belt hides the third of them, the last one sits below it. The lower pockets begin close under the belt, they are longer than those of the breast
      const f = fat + flare, lift = Math.max(0, step[0], step[1]) * .25, w = .93 + f, z = .68 + f, b = .59 + f, over = [1, -1].flatMap((s, i) => step[i] ? [[-long - .05, s * (step[i] > 0 ? .68 : 2.3), 1.3, 0, Math.abs(step[i]), .85, 0]] : [])
      const S = cloth(k, [...(belted ? [[-.1, .02, w, z, b, 2.3], [.12, .02, w + .03, z + .02, b + .05, 2.3]] : [[-.12, .02, .925 + fat, .67 + fat, .565 + fat, 2.3], [-.03, .02, .956 + fat, .696 + fat, .601 + fat, 2.3], [.14, .02, .965 + f, .7 + f, .625 + f, 2.3]]), [.5, .01, w + .15, z + .06 + lift * .4, b + .17, 2.3], [1.0, .01, w + .22, z + .15 + lift, b + .23, 2.6], [long, .01, w + .27, z + .22 + lift * 1.6, b + .27, 2.8]], { m, n: 28, seg: 2, id: 65, folds: [[-.19, .9, .8, .1, .04, .09, 0], [-.21, -2.3, .9, -.1, .045, .09, 0], [-.8, .1, .5, .1, .03, .16, 0], [-.7, 2.6, .8, .25, .045, .14, .45], [-.8, -2.4, .8, -.25, .045, .14, .45], [-1.15, 1.65, .5, .2, .045, .2, 0], [-1.1, -1.65, .5, -.2, .045, .2, 0], ...over] })
      const A = over.length ? Object.assign((u, v, d = 0) => { const n = S.normal(u, v); return S.out(u, v).map((x, i) => x + n[i] * d) }, { to: S.to, y: S.y, at: S.at, axes: S.axes, normal: S.normal, n: S.n }) : S
      pen(k, S, [[.1, -.1], [0, -.1], [-.5, -.1], [-.95, -.095], [-long + .14, -.09], [-long + .01, -.03]], .022, { even: true, d: .03 }); for (const y of belted ? [-.34] : [.04, -.34]) steelButton(k, S, y, 0, { m: stud, r: 1.1 })
      if (pockets) for (const s of [1, -1]) tunicPocket(k, A, [-.19, -long + .09], s > 0 ? [.36, 1.2] : [-1.2, -.36], { m, cut, pleat, deep: .05, flap: .3, stud, na: 4, nb: 5 })
      S.lumps = [[-.16, -long + .07, .32, 1.24, .1], [-.16, -long + .07, -1.24, -.32, .1]]
      if (belted) { pen(k, S, [[-.42, PI], [-long, PI]], .022, { even: true, seg: 6 }); for (const q of [1, -1]) pen(k, S, [[0, q * 2.54], [-long, q * 2.5]], .016, { even: true, seg: 8 }) } else { pen(k, S, [[.05, PI], [-.5, PI], [-long, PI]], .016, { even: true, seg: 5 }); for (const q of [1, -1]) pen(k, S, [[.05, q * 2.54], [-.6, q * 2.52], [-long, q * 2.5]], .016, { even: true, seg: 7 }) } return S
    },
  }
}

/** The tropical shirt worn without a tunic: olive tan cotton, drawn over the head, its front closes halfway down with painted buttons, two pleated pockets with a pointed flap. open: how many buttons are open, rolled: sleeves turned up, loops: the slot of the shoulder straps pushed on it, or null. */
export function tropicalShirt({ m = 'main', stud = 'metal', rolled = true, board = null, piping = 'glass', pipeLight = false, throat = 1.66, fat = -.015, watch = true, pockets = true } = {}) {
  const C = sleeve({ m, fat: -.005 })
  return {
    upper: (k, a, s, b) => C.upper(k, a, s, b),
    fore(k, b, s, bent) { if (rolled) return rolledSleeve(k, b, s, { m, watch }); const S = C.fore(k, b, s, bent); ring(k, S, -b + .36, .018); steelButton(k, S, -b + .2, .7, { m: stud, r: .6 }); return S },
    torso(k) {
      const S = cloth(k, bodice(fat), { m, n: 26, seg: 2, id: 65, folds: [[1.4, 1.45, .6, .6, .04, .12, .5], [1.4, -1.45, .6, -.6, .04, .12, .5], [.42, 1.2, 1, -.3, .045, .12, .5], [.36, -1.2, 1, .3, .045, .12, .5], [.16, .4, .9, .12, .05, .1, .4], [.14, -.6, .9, -.12, .05, .1, .4], [.24, 2.4, 1, -.25, .05, .12, .5], [.28, -2.4, 1, .25, .05, .12, .5], [1.2, 2.5, .8, .5, .03, .11, .4], [1.2, -2.5, .8, -.5, .03, .11, .4]] })
      patch(k, S, onFront(S, [[-.3, 2.3], [.3, 2.3], [.25, 2.1], [.13, 1.86], [.03, throat], [-.05, throat], [-.13, 1.86], [-.25, 2.1]]), 'accent', { d: .02, id: 71 })
      // the band down the front ends above the belt
      for (const x of [-.11, .09]) pen(k, S, onFront(S, [[x * (x < 0 ? .5 : .4), throat - .02], [x, throat - .12], [x, 1.0], [x, .74]]), .015, { even: true, d: .024 }); pen(k, S, onFront(S, [[-.11, .74], [-.01, .71], [.09, .74]]), .015, { even: true, d: .024 }); for (const y of [throat - .14, throat - .5, throat - .82]) steelButton(k, S, y, 0, { m: stud, r: .68, d: .015 })
      if (pockets) for (const s of [1, -1]) tunicPocket(k, S, [1.42, .68], [.22, .8].map(a => s * a).sort((a, b) => a - b), { m, cut: 'wave', pleat: true, deep: .025, stud })
      fallCollar(k, S, { m, h: .028, wide: .43, puff: .02, id: 91, fold: [[.52, 2.13], [.76, 2.25], [1.05, 2.35], [1.4, 2.41], [1.85, 2.45], [2.45, 2.47], [PI, 2.47]], edge: [...onFront(S, [[.3, 1.72], [.44, 1.84], [.6, 2.0]]), [2.12, .98], [2.22, 1.5], [2.22, 2.3], [2.18, PI]] })
      if (board) shoulderStraps(k, S, { m: board, edge: piping, light: pipeLight, stud, w: 4.5 })
      k.mirror(() => pen(k, S, [[1.9, 1.75], [1.84, 2.4], [1.82, PI]], .016, { even: true })); return S
    },
    // the shirt goes into the trousers: only its last folds show above the belt. What hangs on the belt lies against hips and seat
    pelvis(k) { cloth(k, [[-.1, .02, .92, .67, .58, 2.3], [.1, .02, .94, .675, .6, 2.3], [.2, .02, .93, .66, .6, 2.3]], { m, n: 22, seg: 1, id: 65 }); return hips(.04) },
  }
}
/** The hips of a man whose belt lies on his trousers, as a surface that is not drawn: for what hangs on the belt, so that it lies on the seat and the thighs. */
export function hips(fat = .04) {
  const S = limb([[-.1, .02, .95, .68, .6, 2.3], [.12, .02, .96, .69, .61, 2.3], [.45, 0, 1.05 + fat, .665 + fat, .7 + fat, 2.4], [.85, 0, 1.12 + fat, .645 + fat, .745 + fat, 2.6], [1.3, 0, 1.13 + fat, .6 + fat, .72 + fat, 2.7], [1.9, 0, 1.1 + fat, .6, .68, 2.7]]), to = y => { let a = 0, b = S.n; for (let i = 0; i < 26; i++) { const c = (a + b) / 2; if (S.at(c)[1] > y) a = c; else b = c } return (a + b) / 2 }
  return Object.assign(S, { to, y: u => S.at(u)[1], m: 'main' })
}

// ================================================================ boots and trousers
/** How far the skin of the boot lies from the middle of the ankle, in centimetres, at the height y, in the direction a: 0 the toes, PI / 2 the outer side. */
const bootAt = (() => {
  const seen = new Map(); let B
  return (y, a) => {
    const id = Math.round(y * 20) * 1000 + Math.round((((a / 2 / PI) % 1 + 1) % 1) * 360); if (seen.has(id)) return seen.get(id); B ??= bootShape(9)
    const x = Math.sin(a), z = Math.cos(a); let r = 0
    for (const t of B.F) { const P = []; for (let i = 0; i < 3; i++) { const p = B.V[t[i]], q = B.V[t[(i + 1) % 3]]; if (p[1] > y !== q[1] > y) { const f = (y - p[1]) / (q[1] - p[1]); P.push([lerp(p[0], q[0], f), lerp(p[2], q[2], f) + .5]) } } if (P.length < 2) continue; const [p, q] = P, e = [q[0] - p[0], q[1] - p[1]], d = x * e[1] - z * e[0]; if (Math.abs(d) < 1e-9) continue; const g = (p[0] * e[1] - p[1] * e[0]) / d, h = (p[0] * z - p[1] * x) / d; if (g > r && h > -.01 && h < 1.01) r = g }
    seen.set(id, r || 5); return r || 5
  }
})()
/** What stands over the ankle leans with the shin. For points in centimetres. */
function leans(k) {
  const [x, y, z] = k.shin ?? [0, 1, 0], l = Math.hypot(x, z), a = Math.min(Math.atan2(l, y), .7), u = l > 1e-3 ? [x / l * Math.sin(a), Math.cos(a), z / l * Math.sin(a)] : [0, 1, 0], X = unit([1 - u[0] * u[0], -u[0] * u[1], -u[0] * u[2]]), Z = cross(X, u)
  return p => { const t = soft((p[1] + .4) / 3); return p.map((v, i) => lerp(v, X[i] * p[0] + u[i] * p[1] + Z[i] * p[2], t)) }
}
const SHAFT = 72, SHOE = 77
/** The shoe as triangles up to 9 cm over the ankle, and the height of the seam between its leather and the canvas at the place x, z: a rounded tongue over the toes, low along the sides, up again around the heel. */
let last; const shoe = () => (last ??= bootShape(9))
const SEAM = [[-9, 2.2], [-6, 1.5], [-4, -.5], [-2, -3.1], [0, -4.7], [2.5, -5.3], [5.5, -4.9], [8, -4.1], [10, -3.4], [12, -3.0], [14, -2.95], [24, -2.95]]
const seamAt = (x, z) => { const i = Math.max(0, SEAM.findLastIndex(q => q[0] <= z)), [p, q] = [SEAM[i], SEAM[i + 1] ?? SEAM[i]], t = clamp((z - p[0]) / (q[0] - p[0] || 1), 0, 1), m = j => ((SEAM[j + 1] ?? SEAM[j])[1] - (SEAM[j - 1] ?? SEAM[j])[1]) / (((SEAM[j + 1] ?? SEAM[j])[0] - (SEAM[j - 1] ?? SEAM[j])[0]) || 1) * (q[0] - p[0]), T = t * t, C = T * t; return (2 * C - 3 * T + 1) * p[1] + (C - 2 * T + t) * m(i) + (3 * T - 2 * C) * q[1] + (C - T) * m(Math.min(i + 1, SEAM.length - 1)) - .17 * x * soft((z - 6) / 4) }
/** What of the triangles of the shoe lies between two heights low(p) and high(p), cut off clean: [[place, normal] x 3]. The cuts along the lower edge go to edge, those along the upper one to rim. */
const between = (low, high, edge, rim) => {
  const B = shoe(), out = [], cut = (P, f, side) => {
    const Q = [], at = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = f(a[0]), v = f(b[0]); if (u >= 0) Q.push(a); if (u >= 0 !== v >= 0) { let lo = 0, hi = 1; for (let n = 0; n < 12; n++) { const t = (lo + hi) / 2; if (f(a[0].map((e, j) => lerp(e, b[0][j], t))) >= 0 === u >= 0) lo = t; else hi = t } const c = [0, 1].map(w => a[w].map((e, j) => lerp(e, b[w][j], (lo + hi) / 2))); Q.push(c); at.push(c) } })
    if (at.length === 2 && side) side.push(f(P[0][0]) >= 0 ? at : at.reverse()); return Q
  }
  for (const t of B.F) { let P = t.map(i => [B.V[i], B.N[i]]); P = cut(P, p => p[1] - low(p), edge); if (P.length > 2) P = cut(P, p => high(p) - p[1], rim); for (let i = 1; i + 1 < P.length; i++) out.push([P[0], P[i], P[i + 1]]) }
  return out
}
/** Places on the skin of a boot, in centimetres: warp([place of the shoe, its normal], d off it) leads them over into the round of the leg above the ankle, skin(y, a, d) goes round it, at(x, y, d) lies in front, x from the middle of the instep. tall: a shaft stands on it, else it ends close to the stocking. */
const onBoot = (k, tall = true) => {
  // a shin that leans back draws the instep up to itself, else the top of the foot would stand in front of the shaft like a shelf
  const L = leans(k), back = 4.5 * Math.max(0, -(k.shin?.[2] ?? 0)), over = y => (tall ? soft((y + back) / 5) : soft((y - .6) / 5)), round = (y, d) => { const q = (y - 2.1) / 4.2; return tall ? [4.76 + .8 * q + d, 5.1 + q + d, 5.3 + 1.2 * q + d] : [4.9 + .18 * q + d, 5.6 + .1 * q + d, 5.5 + .2 * q + d] }
  const warp = ([p, n], d, thin = tall) => { const [x, y, z] = p, w = over(y), f = d * (y > 2 && thin ? clamp((7.5 - y) / 5.5, 0, 1) : 1), q = p.map((v, i) => v + n[i] * f); if (w <= 0) return [L(q), n]; const a = Math.atan2(x, z + .5), s = Math.sin(a), c = Math.cos(a), [e, g, h] = round(y, f); return [L([lerp(q[0], s * e, w), q[1], lerp(q[2], .3 + c * (c > 0 ? g : h), w)]), unit([lerp(n[0], s, w), lerp(n[1], 0, w), lerp(n[2], c, w)])] }
  const skin = (y, a, d = .22) => { const r = bootAt(y, a); return warp([[Math.sin(a) * r, y, Math.cos(a) * r - .5], [Math.sin(a), 0, Math.cos(a)]], d, false)[0] }
  const at = (x, y, d) => { const a = Math.atan2(x, bootAt(y, 0)), r = bootAt(y, a), t = soft((y + .5) / 4); return warp([[Math.sin(a) * r, y, Math.cos(a) * r - .5], unit([x * .16, lerp(.86, .1, t), lerp(.5, 1, t)])], d, false)[0] }
  return { warp, skin, at }
}
/** The ankle of a tall boot, as ankle() of people.js, for legs that lean back too: it joins the shaft on the shin and the foot. Give all three the same id. */
export const bootAnkle = (k, { m = 'metal', id = SHAFT, n = 14 } = {}) => cm(k, () => { const { skin } = onBoot(k); drape(k, [[6, -.3], [5, .06], [3.6, .25], [2.1, .4], [.6, .42], [-1, .3], [-2.6, .12], [-3.6, -.15]].map(([y, d]) => Array.from({ length: n }, (_, j) => skin(y, j / n * 2 * PI, d))), { m, id }) })
/** The laces of a boot on its instep, in centimetres (in cm()): a slit from the toes up, a cross from each height of H (from the ankle up) to the next, eyelets beside it. off: how far the leather or canvas stands off the shoe, w: how thick the lace is, wide: how far the eyelets are from the middle below and above, eye: their slot or null, slit: where it begins and ends. */
export const instepLaces = (k, { H = [-2.0, -.7, .7, 2.2, 3.8], lace = 'frame', eye = 'metal', off = .32, w = .46, wide = [1.5, 2.05], slit = [-2.3, 5.9], tall = true } = {}) => {
  // over a bent foot the leather bulges in front of the ankle: the lace lies on that bulge
  const B = onBoot(k, tall), lean = k.shin?.[2] ?? 0, lift = Math.max(0, 1.2 * lean - .1, -3.4 * lean - .2), at = (x, y, d) => B.at(x, y, d + lift * Math.exp(-(((y - 2.6) / 2.2) ** 2))), line = (P, w, slot, h = .16) => ribbon(k, P.map(p => [p, unit([0, .8, .6])]), w, h, { m: slot }), W = i => lerp(...wide, Math.min(1, i / 3))
  if (slit) k.one(() => { for (const s of [1, -1]) line(Array.from({ length: 5 }, (_, i) => at(s * .55, lerp(...slit, i / 4), off + .04)), .17, 'ink', .06) })
  k.one(() => H.forEach((y, i) => { const h = H[i + 1]; if (h === undefined) return; for (const s of [1, -1]) line([at(s * W(i), y, off + .12), at(0, lerp(y, h, .5), off + (s > 0 ? .24 : .32)), at(-s * W(i + 1), h, off + .12)], w, lace) }))
  if (eye) k.one(() => { for (const s of [1, -1]) for (const [i, y] of H.entries()) k.at(...at(s * (W(i) + .12), y, off + .1), () => k.lathe([[.42, .2], [.16, .26]], { axis: 'z', n: 6, m: eye }), [y < 1.5 ? -.95 : -.25, s * .3, 0]) })
}
/** The canvas upper of a laced tropical boot on the foot: it runs down the instep to a rounded seam above the toes, the leather of the shoe rises around the heel. tall: it goes on into a shaft, and on the inner side a tall piece of leather lies over it. canvas, leather, lace: their slots. Give the boot below it boots: { shaft: -.6, id: SHOE }. */
const canvasUpper = (k, { canvas = 'rubber', leather = 'frame', lace = leather, eye = 'metal', tall = true, top = 6 } = {}) => {
  // a place of the shoe with its normal, d off it
  const { warp, skin, at } = onBoot(k, tall)
  const put = (T, d, m, id) => free(k, m, () => { for (const t of T) { const [a, b, c] = t.map(q => warp(q, d)); k.tri(a[0], b[0], c[0], [a[1], b[1], c[1]]) } }, id), strip = (E, d0, d1, m, id, turn) => free(k, m, () => { for (const [a, b] of E) { const [p, q] = [warp(a, d0), warp(b, d0)], [u, v] = [warp(a, d1), warp(b, d1)], n = turn ? [0, 1, 0] : unit([a[1][0], -.4, a[1][2]]); const o = cross(sub(q[0], p[0]), sub(u[0], p[0])); if (o[0] * n[0] + o[1] * n[1] + o[2] * n[2] > 0) k.quad(p[0], q[0], v[0], u[0], n); else k.quad(q[0], p[0], u[0], v[0], n) } }, id)
  cm(k, () => {
    const E = [], R = [], sew = p => seamAt(p[0], p[2]); put(between(sew, () => top, E, R), .32, canvas, SHAFT); strip(E, .32, 0, canvas, SHAFT)
    put(between(() => -1.3, sew), .06, leather, SHOE); if (!tall) { strip(R, .32, -.35, canvas, SHAFT, true) }
    // the tall piece of leather on the inner side of the high boots, sewn over the canvas
    if (tall) {
      const A = q => lerp(-.98, -PI - .5, q), base = a => { let lo = -7, hi = 3; for (let i = 0; i < 16; i++) { const y = (lo + hi) / 2, r = bootAt(y, a); if (y > seamAt(Math.sin(a) * r, Math.cos(a) * r - .5)) hi = y; else lo = y } return lo }, Q = [0, .03, .08, .16, .28, .42, .56, .7, .82, .91, .97, 1], G = Q.map(q => { const a = A(q), y = base(a); return [a, y, lerp(y, 5.9, Math.min(1, Math.sin(PI * q) * 1.9) ** .6)] }), of = q => G[Q.indexOf(q)] ?? G[Q.findIndex(x => x > q) - 1].map((v, i, L) => { const j = Q.findIndex(x => x > q); return lerp(v, G[j][i], (q - Q[j - 1]) / (Q[j] - Q[j - 1])) })
      surf(k, (p, q) => { const [a, y, e] = of(clamp(q, 0, 1)); return p < .15 ? skin(y - .6 * (1 - p / .15), a, lerp(.1, .52, p / .15)) : skin(lerp(y, e, (p - .15) / .85), a, .56) }, { m: leather, ps: [0, .15, .45, .72, 1], qs: Q, id: SHOE }); surf(k, (p, q) => { const [a, , e] = of(clamp(q, 0, 1)); return skin(e, a, lerp(.56, 0, p)) }, { m: leather, ps: 1, qs: Q, id: SHOE })
    }
    // the slit, and the laces that cross over it down to the seam
    const H = tall ? [-2.0, -.7, .7, 2.2, 3.8] : [-2.0, -.9, .3, 1.7, 3.3, 5.0, 6.7]; instepLaces(k, { H, lace, eye, tall, slit: [-2.3, top - .1] })
    // low boots are tied at the top: two loops and two ends
    if (!tall) { const p = at(0, H[6] + .1, .7); k.at(...p, () => k.one(() => { k.box(1, .8, .7, { m: lace, b: 0 }); for (const s of [1, -1]) { k.at(s * 1.5, -.75, .1, () => k.box(2.5, .42, .36, { m: lace, b: 0 }), [0, 0, -s * .5]); k.at(s * .7, -1.6, .1, () => k.box(.4, 2.9, .34, { m: lace, b: 0 }), [0, 0, s * .32]) } }), [-.1, 0, 0]) }
  })
}
/**
 * The high tropical boots of 1941: shaft of canvas up to below the knee, laced all the way down the front with a leather lace, leather shoe with a heel piece that rises inside. Give them as wear to trousers({ to: about y, boots }). y: their upper end, from the knee.
 */
export const highBoots = ({ canvas = 'rubber', leather = 'frame', lace = leather, eye = 'metal', y = .5 } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .06, 0, .36, .38, .42, 2], [y, 0, .405, .425, .47, 2], [y + .05, 0, .41, .43, .475, 2], [y + .45, -.01, .395, .405, .455, 2], [b - .7, 0, .335, .35, .385, 2], [b - .36, .01, .305, .335, .355, 2], [b - .12, .02, .275, .3, .315, 2], [b, .02, .2, .22, .22, 2]], { m: canvas, n: 16, seg: 1.2, id: SHAFT, folds: [[-b + .46, .2, 1.2, .1, .026, .07, .5], [-b + .72, .6, 1.0, -.12, .022, .08, .5], [-b + .52, PI, 1.0, .1, .026, .07, .5], [-y - .5, 2, .9, .2, .016, .1, 0]] })
  // the two edges of the slit, the laces between them, the eyelets
  const n = 11, H = i => -y - .09 - i * (b - y - .27) / (n - 1), W = .24; for (const s of [1, -1]) pen(k, S, [[-y - .01, s * W * .5], [-1.4, s * W * .5], [-b + .1, s * W * .45]], .014, { even: true })
  k.one(() => { for (let i = 0; i + 1 < n; i++) for (const s of [1, -1]) pen(k, S, [[H(i), s * W], [H(i + 1), -s * W]], .034, { m: lace, even: true, seg: 2, d: s > 0 ? .03 : .04 }) })
  k.one(() => { for (let i = 0; i < n; i++) for (const s of [1, -1]) pen(k, S, [[H(i), s * (W + .05) - .055], [H(i), s * (W + .05) + .055]], .045, { m: eye, even: true, seg: 1, d: .036 }) })
  // the knot with its two ends below the knee
  lay(k, S, H(0) - .03, 0, () => { k.one(() => { k.box(1.1, .8, .8, { m: lace, b: 0 }); k.at(1.0, -1.7, .1, () => k.box(.45, 3.2, .35, { m: lace, b: 0 }), [0, 0, .35]); k.at(-.9, -2.1, .1, () => k.box(.45, 4, .35, { m: lace, b: 0 }), [0, 0, -.25]) }) }, { off: .6 })
  pen(k, S, [[-y - .05, PI / 2], [-b + .4, PI / 2]], .014, { even: true })
}, { foot: k => canvasUpper(k, { canvas, leather, lace, eye }), boots: { m: leather, shaft: -.6, id: SHOE, cap: false, laces: false } })
/** The low tropical boots: the same leather shoe with a short upper of canvas that ends a hand above the ankle. Give them as wear; below long trousers only the shoe shows. */
export const ankleBoots = ({ canvas = 'rubber', leather = 'frame', lace = leather, eye = 'metal' } = {}) => ({ foot: k => canvasUpper(k, { canvas, leather, lace, eye, tall: false, top: 7.6 }), boots: { m: leather, shaft: -.6, id: SHOE, cap: false, laces: false } })

/** The web belt sewn into tropical trousers, for a man without an equipment belt: two fingers wide, a small frame buckle in front. S: the seat of the trousers. */
const sewnBelt = (k, S, { m, steel }) => { strap(k, S, [[-.08, 0], [-.08, PI], [-.08, 2 * PI]], 3.2, { m, h: .3, d: .15, seg: 8 }); lay(k, S, -.08, 0, () => pale(k, () => slide(k, 0, 0, 0, 4.2, 4, steel)), { off: .45 }) }
/** The tropical breeches: wide at the thigh, close below the knee, in the high boots, slanting pockets in front. m: their cloth, belt: the slot of their own web belt, if it shows. loose: long trousers stuffed into the same boots instead. */
export const tropicalBreeches = ({ m = 'panel', canvas = 'rubber', leather = 'frame', lace = leather, eye = 'metal', belt = null, y = .5, fat = .02, loose = false } = {}) => {
  const T = trousers({ m, cut: loose ? 'straight' : 'full', fat, to: y + .06, puff: loose ? .1 : .05, wear: highBoots({ canvas, leather, lace, eye, y }) })
  return { ...T, seat(k) { const S = T.seat(k); k.mirror(() => pen(k, S, [[-.14, .5], [-.5, .9], [-.62, 1.3]], .022, { even: true })); if (belt) sewnBelt(k, S, { m: belt, steel: eye }); return S }, thigh(k, a, s) { const S = T.thigh(k, a, s); pen(k, S, [[.1, PI / 2], [-1.0, PI / 2], [-a, PI / 2]], .016, { even: true }); return S } }
}
/** The long tropical trousers over the low boots: straight and wide, their hem breaks on the shoe. m: their cloth, b: how long the shin is (that of MAN), hem: how wide they end. */
export const longTrousers = ({ m = 'panel', canvas = 'rubber', leather = 'frame', lace = leather, eye = 'metal', belt = null, fat = .05, hem = .1, b: L = MAN.b } = {}) => {
  const A = ankleBoots({ canvas, leather, lace, eye }), T = trousers({ m, fat, wear: Object.assign(() => {}, A) })
  return {
    ...T,
    seat(k) { const S = T.seat(k); k.mirror(() => pen(k, S, [[-.14, .5], [-.5, .9], [-.62, 1.3]], .022, { even: true })); if (belt) sewnBelt(k, S, { m: belt, steel: eye }); return S },
    thigh(k, a, s) { const S = T.thigh(k, a, s); pen(k, S, [[.1, PI / 2], [-1.0, PI / 2], [-a, PI / 2]], .016, { even: true }); return S },
    shin(k, b, s) {
      const f = fat, e = L + .1; let S; roundKnee(k, 0, () => { S = cloth(k, [[-.26, .03, .35 + f, .37 + f, .33 + f, 2], [0, .045, .435 + f, .455 + f, .44 + f, 2], [.5, .02, .415 + f, .435 + f, .435 + f, 2], [1.2, .01, .39 + f, .41 + f, .43 + f, 2], [L - .55, .01, .36 + f + hem * .3, .39 + f + hem * .2, .41 + f + hem * .2, 2], [L - .2, .03, .35 + f + hem * .5, .4 + f + hem * .5, .385 + f + hem * .4, 2], [e, .05, .345 + f + hem * .7, .42 + f + hem * .8, .36 + f + hem * .6, 2], [e + .005, .05, .27, .3, .3, 2]], { m, n: 18, seg: 2, open: true, id: 63, folds: [[-.1, PI, 1.3, .12, .045, .11, .6], [-.9, 1.2, 1.1, .26, .03, .14, .5], [-1.35, -1.1, 1.1, -.24, .03, .13, .5], [-L + .5, .3, 1.4, .14, .05, .1, .6], [-L + .28, -.5, 1.2, -.12, .05, .09, .5], [-L + .34, PI, 1.1, .1, .04, .1, .5]] }) })
      pen(k, S, [[0, PI / 2], [-1.2, PI / 2], [-e + .02, PI / 2]], .016, { even: true }); ring(k, S, -e + .1)
    },
  }
}
/** Around the knee, at the height y, thigh and shin take the light as one round thing. */
const roundKnee = (k, y, fn) => flex(k, Object.assign(p => p, { turn([a, b, c], n) { const h = b - y, t = clamp((.5 - Math.abs(h)) / .36, 0, 1), w = t * t * (3 - 2 * t) * .92; if (!w) return n; const l = Math.hypot(a, h, c) || 1, m = Math.hypot(...n) || 1; return unit([a, h, c].map((v, i) => lerp(n[i] / m, v / l, w))) } }), fn)
/** The tropical shorts of 1940 with long woollen stockings turned over below the knee and the low boots. m: their cloth, wool: the stockings, skin: his legs, to: how far above the knee they end. */
export const tropicalShorts = ({ m = 'panel', wool = 'rubber', woolLight = false, canvas = 'rubber', leather = 'frame', lace = leather, eye = 'metal', belt = null, skin = 'accent', to = .5, sock = .52, fat = .05 } = {}) => {
  const A = ankleBoots({ canvas, leather, lace, eye }), T = trousers({ m, fat, wear: Object.assign(() => {}, A) }), way = (k, fn) => (woolLight ? toned(k, { [wool]: [wool, 'light'] }, fn) : fn())
  return {
    ...T,
    seat(k) { const S = T.seat(k); k.mirror(() => pen(k, S, [[-.14, .5], [-.5, .9], [-.62, 1.3]], .022, { even: true })); if (belt) sewnBelt(k, S, { m: belt, steel: eye }); return S },
    thigh(k, a, s) {
      const e = a - to, f = fat; roundKnee(k, -a, () => cloth(k, [[e - .5, .02, .42, .44, .44, 2], [e, .03, .395, .43, .415, 2], [a - .22, .045, .36, .4, .375, 2], [a, .05, .345, .385, .345, 2], [a + .16, .05, .28, .31, .29, 2], [a + .28, .05, .12, .14, .14, 2]], { m: skin, n: 16, seg: 1.4, id: 67 }))
      const S = cloth(k, [[-.5, 0, .3 + f, .32 + f, .36 + f, 2], [-.15, 0, .47 + f, .48 + f, .54 + f, 2.1], [.25, 0, .55 + f, .555 + f, .615 + f, 2.2], [.8, .02, .545 + f, .56 + f, .6 + f, 2.2], [e - .4, .025, .55 + f, .575 + f, .6 + f, 2.2], [e, .03, .555 + f, .585 + f, .6 + f, 2.2]], { m, n: 20, seg: 2, open: true, id: s > 0 ? 63 : 64, folds: [[-.72, -1.05, .9, .5, .04, .13, .6], [-1.0, .2, .8, .3, .04, .13, .5], [-.62, PI + .3, .9, .3, .04, .14, .6], [-1.15, PI, .9, -.2, .035, .12, 0]] })
      // the turned hem, and the dark inside the leg
      ring(k, S, -e + .12); pen(k, S, [[.1, PI / 2], [-.7, PI / 2], [-e, PI / 2]], .016, { even: true })
      surf(k, (p, q) => { const o = S.out(S.n, q * 2 * PI), t = p * .34; return [lerp(o[0], 0, t), o[1] + p * .2, lerp(o[2], .03, t)] }, { m: 'ink', ps: [0, .25, 1], qs: 20, turn: true }); return S
    },
    shin(k, b, s) {
      roundKnee(k, 0, () => cloth(k, [[-.28, .04, .12, .14, .14, 2], [-.16, .045, .27, .31, .29, 2], [0, .05, .345, .39, .34, 2], [.25, .03, .34, .36, .365, 2], [sock, 0, .355, .34, .41, 2], [sock + .1, 0, .34, .33, .4, 2]], { m: skin, n: 16, seg: 1.4, id: 67 }))
      way(k, () => { const S = cloth(k, [[sock + .1, 0, .36, .345, .415, 2], [sock + .5, -.01, .37, .345, .445, 2], [1.35, -.01, .325, .315, .385, 2], [b - .5, .01, .262, .28, .3, 2], [b - .25, .02, .255, .285, .285, 2], [b, .03, .26, .3, .28, 2]], { m: wool, n: 18, seg: 1.5, open: true, id: 74, folds: [[-1.5, .3, 1.2, .1, .016, .07, .4], [-b + .5, 1.2, 1.3, -.1, .03, .07, .5], [-b + .36, -1, 1.3, .1, .03, .07, .5]] }); toned(k, { [wool]: [wool, .55] }, () => k.one(() => { for (let i = 0; i < 14; i++) { const v = (i + .5) / 14 * 2 * PI; surf(k, (p, q) => S(S.to(lerp(-sock - .33, -b + .3, p)), v + (q - .5) * .09, .006), { m: wool, ps: 4, qs: 1, id: 74 }) } }))
        cloth(k, [[sock - .03, 0, .355, .345, .41, 2], [sock, 0, .385, .375, .445, 2], [sock + .28, 0, .39, .37, .455, 2], [sock + .31, 0, .36, .34, .42, 2]], { m: wool, n: 18, seg: 1.5, id: 75 }) })
    },
  }
}

// ================================================================ on his head
/**
 * The tropical peaked cap of 1941, drawn after one that was worn: olive twill, a crown that is upright in front and sinks in behind, its halves sewn together down the front, a false turn-up that is only a seam, two small eyelets on each side above it, a very long broad peak.
 * angle: the slot of the piping in the arm colour that stands over the cockade (angleLight: in its lighter tone); by the order of July 1942 it was taken off: null. blue, rust: the woven badges, white, red: the rings of the cockade. m: cloth, id: its piece. Returns the surface of its crown, for goggles()(k, H).
 */
export const tropicalCap = (k, { m = 'main', angle = null, angleLight = false, blue = 'metal', rust = 'frame', white = 'trim', red = rust, id = 74, dress, tilt = .11 } = {}) => cm(k, () => {
  const sag = a => .8 * bell((Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - 2.2) / .8)
  const H = shell(k, { top: 26.0, e: 3.3, z: -.8, tilt, bend: 1, m, id, bead: .2, size: a => [round(23.0, 21.9, 21.3)(a) - sag(a) + .35 * Math.sin(a * 2 + .5) * (1 - Math.cos(a)), round(9.75, 8.5, 11.1)(a) + .16 * Math.sin(a * 3 + 1) * (1 - Math.cos(a))], rim: a => [round(16.0, 15.9, 15.9)(a), round(.85, .8, .75)(a)] })
  // the peak: long and broad, bent down at its sides, a seam close to its edge
  const A = 1.16, top = d => (p, w) => { const g = lerp(-A, A, w), b = H(g, .975), e = Math.cos(g / A * PI / 2) ** .48, out = Math.sin(g) * 2.0 * p * e; return [b[0] * (1 + .04 * p) + out, b[1] - (2.3 * p + 1.5 * p * p + 1.3 * p * (g / A) ** 2) * e - d * Math.min(1, .15 + e * 1.4), b[2] + 8.8 * p * e * (1 - .06 * (g / A) ** 2)] }
  surf(k, top(0), { m, ps: 5, qs: 14 }); surf(k, top(.45), { m: 'ink', ps: 1, qs: 14, turn: true }); surf(k, (p, w) => top(.45 * p)(1, w), { m, ps: 1, qs: 14 }); const P = Object.assign((a, t) => top(-.06)(t, .5 + a), { normal: () => [0, 1, .3] }); for (const t of [.9]) overHelmet(k, P, [[-.44, t], [-.25, t], [0, t], [.25, t], [.44, t]], .12, { d: 0, seg: 3 })
  // seams: the false turn-up, the middle of the front, the edge of the top, the root of the peak
  const line = (L, w = .15, d = .09) => { k.piece = id - 1; overHelmet(k, H, L, w, { d, seg: 4 }) }, up = a => { const q = Math.abs(a); return q < .8 ? .735 : lerp(.735, .6, soft((q - .8) / 1.3)) }
  line(Array.from({ length: 13 }, (_, i) => { const a = -PI + i / 12 * 2 * PI; return [a, up(a)] }), .17); line([[0, .2], [0, .36]], .13); line([[0, .6], [0, .735]], .13); line(Array.from({ length: 9 }, (_, i) => [i / 8 * 2 * PI, .43]), .1)
  // everything in front lies on the cloth: at(x, t): x centimetres to the side, t from 0 above to 1 at the rim
  const at = (x, t, d) => { const a = x / 10.4, n = H.normal(a, t); return add(H(a, t), n, d) }, y0 = H(0, .9)[1], y1 = H(0, .5)[1], toT = y => lerp(.9, .5, (y - y0) / (y1 - y0))
  const sew = (pts, slot, d, light = false) => { const C = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]), go = () => { k.piece = id - 1; free(k, slot, () => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], t = [C, p, q].map(([x, y]) => at(x, toT(y), d)), n = H.normal(C[0] / 10.4, toT(C[1])), o = cross(sub(t[1], t[0]), sub(t[2], t[0])); if (o[0] * n[0] + o[1] * n[1] + o[2] * n[2] < 0) t.reverse(); k.tri(...t, n) })) }; if (light) pale(k, go); else go() }
  const c = y0 + .55, diamond = [[0, c + 2.15], [1.95, c], [0, c - 2.15], [-1.95, c]]; sew(diamond, rust, .1); sew(disc(1.4, 14, 0, c), 'ink', .16); sew(disc(1.0, 12, 0, c), white, .21, true); sew(disc(.5, 10, 0, c), red, .26)
  if (angle) { const V = () => { for (const s of [1, -1]) overHelmet(k, H, [[0, toT(c + 3.05)], [s * .11, toT(c + .8)], [s * .245, toT(c - 2.1)]], .5, { m: angle, h: .22, d: .08, seg: 2 }) }; angleLight ? pale(k, V) : V() }
  // the small plain bird on its ground
  const e = c + 4.9; sew([[-3.5, e + 1.0], [-3.1, e - .1], [-1.0, e - .75], [0, e - 1.5], [1.0, e - .75], [3.1, e - .1], [3.5, e + 1.0], [0, e + 1.3]], rust, .1); const W = [[.35, e - .55], [2.75, e + .1], [3.15, e + .75], [.35, e + .55]]; sew(W, blue, .17, true); sew(W.map(([x, y]) => [-x, y]).reverse(), blue, .17, true); sew([[0, e - 1.15], [.5, e - .6], [.4, e + .6], [0, e + 1.05], [-.4, e + .6], [-.5, e - .6]], blue, .18, true)
  // two eyelets on each side
  k.one(() => { for (const s of [1, -1]) for (const a of [1.35, 1.62]) { const p = add(H(s * a, .53), H.normal(s * a, .53), .05), n = H.normal(s * a, .53); k.at(...p, () => { pale(k, () => k.lathe([[.5, 0], [.46, .12], [.24, .12]], { axis: 'z', n: 8, m: blue })); k.lathe([[.24, .06], [0, .06]], { axis: 'z', n: 8, m: 'ink' }) }, [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) } })
  dress?.(k, H); return H
})
/** The steel helmet painted over with sand colour or daubed with wet sand, as on the photographs of 1941. m: sand, goggles: goggles pushed up on it (see desertGoggles()), or null. */
export const sandHelmet = (k, { m = 'trim', goggles: G = null, buckle = 'metal', leather = 'frame', strap: chin = true, id = 72 } = {}) => helmets.stahlhelm(k, { m, buckle, strap: chin, leather, raw: false, id, dress(q, H) {
  G?.(q, H)
} })
/**
 * The sun helmet of 1940 and 1941: cork under six panels of sand cloth, a broad sewn band, a small cap over the air hole, a brim that is longest behind and hangs lowest at the sides, edged with leather and green below. On its sides two small shields of metal, left plain. The chin strap lies over the band in front.
 * m: cloth, edge: the leather of the brim, under: the cloth below the brim, steel: the shields, chin: the slot of the strap or null, tilt: how far it is pushed back. dress(k, H): what else it carries, such as desertGoggles().
 */
export const sunHelmet = (k, { m = 'trim', edge = 'frame', under = 'rubber', steel = 'metal', chin = 'frame', tilt = .04, id = 74, dress } = {}) => cm(k, () => {
  // a place on it at the angle a: t from 0, the top, over .62, where the brim begins, to 1, its edge
  const from = round(17.4, 17, 16.6), wide = round(12.4, 10.9, 12.8), end = round(15, 11.4, 13), far = round(5.8, 4.4, 7.6), c = Math.cos(tilt), l = Math.sin(tilt)
  const H = (a, u) => { const t = clamp(u, 0, 1), w = Math.min(1, t / .62) * PI / 2, f = Math.max(0, (t - .62) / .38), q = Math.sin(w) ** (2 / 2.3) * wide(a) + far(a) * f ** 1.12, y = (f > 0 ? lerp(from(a), end(a), f) : from(a) + (30.4 - from(a)) * Math.max(0, Math.cos(w)) ** (2 / 2.3)) - 18, x = Math.cos(a) * q; return [Math.sin(a) * q, 18 + y * c + x * l, x * c - y * l - .9] }, e = 1e-3
  H.normal = (a, t) => unit(cross(sub(H(a, Math.min(1, t + e)), H(a, Math.max(0, t - e))), sub(H(a + e, t), H(a - e, t))))
  surf(k, (p, q) => H(q * 2 * PI, p), { m, ps: [0, .08, .2, .34, .48, .62, .75, .88, 1], qs: 26, id })
  const out = (a, t, d) => add(H(a, t), H.normal(a, t), d), turn = (a, t) => { const n = H.normal(a, t); return [-Math.asin(clamp(n[1], -1, 1)), Math.atan2(n[0], n[2]), 0] }
  const line = (pts, w, h, slot, d = .1, n = 8) => ribbon(k, Array.from({ length: n + 1 }, (_, i) => { const [a, t] = smooth(pts, i / n); return [out(a, t, d), H.normal(a, t)] }), w, h, { m: slot })
  // the seams of the six panels and of the brim, the band with its two rows of stitches
  for (let i = 0; i < 6; i++) line([[i * PI / 3, .1], [i * PI / 3, .3], [i * PI / 3, .5]], .1, .05, 'ink', .05, 6); for (const a of [PI / 2, -PI / 2]) line([[a, .64], [a, .8], [a, .97]], .1, .05, 'ink', .05, 3)
  surf(k, (p, q) => { const t = lerp(.5, .63, p); return out(q * 2 * PI, t, .28 * Math.sin(clamp(p, .04, .96) * PI) ** .25) }, { m, ps: [0, .06, .5, .94, 1], qs: 26, id: id + 1 }); for (const t of [.522, .605]) line([0, .25, .5, .75, 1.01].map(q => [q * 2 * PI, t]), .07, .04, 'ink', .28, 26)
  // the edge of leather, the cloth below the brim
  line([0, .25, .5, .75, 1.01].map(q => [PI + q * 2 * PI, .985]), .95, .3, edge, .0, 32); surf(k, (p, q) => { const a = q * 2 * PI, P = H(a, lerp(1, .6, p)), n = H.normal(a, .8); return add(P, n, -.35) }, { m: under, ps: 2, qs: 26 })
  // the little cap over the air hole, open at four places
  k.at(...out(0, 0, -.25), () => { k.lathe([[2.3, 0], [2.3, .5]], { n: 12, m: 'ink' }); k.lathe([[3.1, .35], [2.9, .95], [2.1, 1.75], [1, 2.1], [0, 2.15]], { n: 14, m }); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.at(Math.sin(a) * 2.75, .28, Math.cos(a) * 2.75, () => k.box(1.5, .9, .9, { m, b: .15 }), [0, a, 0]) } }, [-tilt, 0, 0])
  for (const s of [1, -1]) k.at(...out(s * PI / 2, .385, .1), () => pale(k, () => { flat(k, [[-1.65, 2], [1.65, 2], [1.65, -.6], [1.15, -1.6], [0, -2.2], [-1.15, -1.6], [-1.65, -.6]], 0, .3, steel, .1) }), turn(s * PI / 2, .385))
  if (chin) { line([[-1.5, .6], [-.9, .555], [0, .53], [.9, .555], [1.5, .6]], 1.5, .28, chin, .34, 16); k.at(...out(-.42, .538, .5), () => slide(k, 0, 0, 0, 1.6, 2, 'metal', .3), turn(-.42, .538)) }
  dress?.(k, H); return H
})
/** Dust goggles, two round glasses in a frame with a soft edge, pushed up on a cap or a helmet H: for dress(k, H). band: frame and elastic, lens: glass, t: how high they sit (1 is the rim), a: how far apart, lift: how far the glasses stand off the cloth. */
export const desertGoggles = ({ band = 'metal', lens = 'ink', rim = 'metal', t = .8, a = .31, lift = .3, tail = .62 } = {}) => (k, H) => {
  const N = 18, P = Array.from({ length: N + 1 }, (_, i) => { const q = i / N * 2 * PI, u = lerp(t, tail, soft((1 - Math.cos(q)) / 2 * 1.3)), n = H.normal(q, u); return [add(H(q, u), n, .22), n] }); ribbon(k, P, 2.1, .32, { m: band })
  for (const s of [1, -1]) { const n = H.normal(s * a, t), p = add(H(s * a, t), n, lift); k.at(...p, () => { pale(k, () => k.at(0, 0, 0, () => k.lathe([[3.0, 1.0], [3.0, 1.55], [2.5, 1.7]], { axis: 'z', n: 16, m: rim }), [0, 0, 0], [1.05, .9, 1])); k.at(0, 0, 0, () => { k.lathe([[3.3, -.5], [3.35, .5], [2.95, 1.05]], { axis: 'z', n: 16, m: band }); k.lathe([[2.5, 1.5], [1.4, 1.62], [0, 1.66]], { axis: 'z', n: 14, m: lens }) }, [0, 0, 0], [1.05, .9, 1]) }, [-Math.asin(clamp(n[1], -1, 1)), Math.atan2(n[0], n[2]) * .8, 0]) }
  const n = H.normal(0, t); k.at(...add(H(0, t), n, lift + .5), () => k.box(1.3, 1.1, .7, { m: band, b: .2 }), [-Math.asin(n[1]), 0, 0])
}
/** The same goggles hanging around the neck, in front of the open collar. y: how high they hang, d: how far off the cloth. Draw them with chest(k, S). */
export function neckGoggles(k, S, { band = 'metal', lens = 'ink', rim = 'metal', y = 1.72, d = 2.6 } = {}) {
  const P = [[y + .01, .3, d + .2], [1.86, .42, 2], [2.02, .56, 1.5], [2.2, .95, 1.5], [2.28, 1.6, 1.3], [2.3, 2.5, 1.6], [2.3, PI, 2]], W = [...P, ...P.slice(0, -1).reverse().map(([a, v, e]) => [a, 2 * PI - v, e])], N = (W.length - 1) * 2
  ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const [a, v, e] = smooth(W, i / N), u = S.to(a); return [S(u, v, e * CM), S.normal(u, v)] }), 1.9 * CM, .3 * CM, { m: band, under: true })
  for (const s of [1, -1]) lay(k, S, y, 0, () => k.at(s * 3.45, 0, 0, () => { k.at(0, 0, 0, () => { k.lathe([[3.1, -1.1], [3.35, .3], [2.95, .95]], { axis: 'z', n: 16, m: band }); k.lathe([[2.5, 1.35], [1.4, 1.48], [0, 1.5]], { axis: 'z', n: 14, m: lens }); pale(k, () => k.lathe([[3.0, .9], [3.0, 1.4], [2.5, 1.55]], { axis: 'z', n: 16, m: rim })) }, [0, 0, 0], [1.05, .9, 1]) }, [0, s * .2, 0]), { off: d })
  lay(k, S, y, 0, () => k.box(1.4, 1, .7, { m: band, b: .2 }), { off: d + .5 })
}

// ================================================================ straps and bags of web
/** The belt of tan web with its box buckle of steel, painted olive. m: web, steel: the slot of the paint (in its lighter tone). The sign on the buckle is left out. */
export function webBelt(k, S, { m = 'trim', steel = 'main', y = BELT, leather = 'frame' } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 4.4, { m, h: .45, d: .75, seg: 9 })
  lay(k, S, y, 0, () => pale(k, () => k.one(() => { k.box(6.5, 4.9, 1.0, { m: steel, b: .3 }); k.at(0, 0, .5, () => k.lathe([[1.95, 0], [1.95, .2], [1.6, .28], [1.5, .1], [0, .18]], { axis: 'z', n: 14, m: steel })) })), { off: 1.1 }); lay(k, S, y, .3, () => bar(k, 0, 2.3, 0, 1.5, 4.7, .4, leather), { off: 1.2 })
}
/**
 * The straps of web over the shoulders: broad and doubled over the shoulder, a narrower end that runs through a slide and hooks in behind the pouch, a second thin one under the arm for the pack, tucked up. Behind, the two halves meet on a round piece of brown leather, from there one strap goes down to the belt.
 * m: web, leather: the round piece, steel: slides and hooks (in the lighter tone), x: how far from the middle they run on the breast (an angle), lift: how much further off the cloth they lie, back: how high the two meet behind.
 */
export function webStraps(k, S, { m = 'trim', leather = 'frame', steel = 'metal', x = .35, lift = 0, low = .04, back = 1.18 } = {}) {
  // from the pouch it runs up a little inwards, past the eagle on the breast, and then out over the middle of the shoulder
  const P = [[low, x + .16], [.4, x + .1], [.84, x + .03], [1.3, x], [1.74, x + .05]], at = y => { let i = 0; while (i < 3 && P[i + 1][0] < y) i++; return lerp(P[i][1], P[i + 1][1], clamp((y - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1)) }
  k.mirror(() => {
    strap(k, S, P.slice(0, 3), 2.3, { m, h: .35, d: .55 + lift, seg: 3 }); strap(k, S, [[.8, at(.8)], ...P.slice(3)], 3.3, { m, h: .4, d: .5 + lift, seg: 3 }); strap(k, S, [[1.68, at(1.68)], [2.02, x + .33], [2.26, 1.3], [2.19, 2.1], [1.82, 2.64], [back + .08, PI - .09]], 3.3, { m, h: .4, d: .3 + lift * .35, seg: 3 })
    lay(k, S, .8, at(.8), () => { bar(k, 0, 1.4, 0, 3.7, 2.8, .35, m); pale(k, () => slide(k, 0, -2.6, .1, 3.5, 3, steel)) }, { off: .95 + lift }); lay(k, S, .3, at(.3), () => pale(k, () => { slide(k, 0, 0, 0, 3.4, 2.6, steel); bar(k, 0, -2, .1, 1.5, 3.2, .4, steel) }), { off: 1.0 + lift })
    lay(k, S, 1.7, at(1.7), () => bar(k, 0, .8, 0, 3.9, 1.7, .4, m), { off: .85 + lift })
  })
  strap(k, S, [[back, PI], [.6, PI], [-.06, PI]], 2.6, { m, h: .4, d: .5, seg: 3 }); lay(k, S, back + .02, PI, () => { k.lathe([[3.1, 0], [3.1, .35], [2.7, .55], [0, .6]], { axis: 'z', n: 14, m: leather }); k.at(0, 0, .55, () => pale(k, () => k.lathe([[.8, 0], [.6, .3], [0, .35]], { axis: 'z', n: 8, m: steel }))) }, { off: .95 }); lay(k, S, .5, PI, () => pale(k, () => slide(k, 0, 0, 0, 3.6, 2.8, steel)), { off: .9 })
}
/**
 * The three long pockets for magazines of the MP 40, sewn from tan web for the tropics: each with its own lid, whose leather strap goes down over it to a stud, two loops behind that hang on the belt. s: 1 the left one, with the small pocket for the loader at its outer edge, -1 the right one. m: web, leather, steel: their slots. For rest() at the belt, turned a little outwards.
 */
export function webMagPouch(k, { s = 1, m = 'trim', leather = 'frame', steel = 'metal', loader = s > 0 } = {}) {
  const box = (rows, n = 8, id) => surf(k, (p, q) => { const t = p * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(t)), [y, w, d] = rows[i].map((x, j) => lerp(x, rows[i + 1][j], t - i)), a = q * PI, e = x => Math.sign(x) * Math.abs(x) ** .5; return [-e(Math.cos(a)) * w / 2, y, e(Math.sin(a)) * d] }, { m, ps: rows.map((_, i) => i / (rows.length - 1)), qs: n, id })
  flat(k, [[-8.3, -20.8], [8.3, -20.8], [8.5, 2.6], [-8.5, 2.6]], -.1, .7, m)
  for (const i of [-1, 0, 1]) k.at(i * 5.65, 3, .3, () => {
    box([[-3, 5.5, 4], [-12, 5.6, 4.1], [-22.8, 5.4, 3.8], [-24.2, 4.9, 2.8], [-24.5, 4.4, 0]]); box([[.5, 5.2, 0], [.5, 5.5, 3.8], [-.4, 5.8, 4.6], [-7.2, 5.9, 4.9], [-7.6, 5.7, 4.2]], 8)
    flat(k, [[-.95, -14.6], [0, -15.6], [.95, -14.6], [.95, -3.4], [0, -2.9], [-.95, -3.4]], 4.75, .4, leather); pale(k, () => k.at(0, -11.8, 5.15, () => k.lathe([[.75, 0], [.6, .45], [0, .5]], { axis: 'z', n: 6, m: steel })))
  })
  for (const x of [-5, 5]) bar(k, x, 3.4, .1, 2.6, 6, .8, m)
  if (loader) k.at(s * 8.9, -10.6, 1.4, () => { box([[0, 6, 0], [0, 6.2, 3.8], [-8.6, 6.2, 4], [-9.6, 5.4, 2.6], [-9.7, 5, 0]], 6); flat(k, [[-3.3, .4], [3.3, .4], [3.3, -2.6], [0, -5], [-3.3, -2.6]], 3.6, .5, m); pale(k, () => k.at(0, -3.4, 4.1, () => k.lathe([[.7, 0], [.55, .4], [0, .45]], { axis: 'z', n: 6, m: steel }))) }, [0, s * .35, s * .12])
}
/** The bayonet in its steel scabbard and a frog of tan web that is sewn and riveted. empty: the blade is on the rifle, only the scabbard hangs there. For rest() at the belt, in centimetres. */
export function webFrog(k, { m = 'trim', steel = 'metal', wood = 'frame', leather = 'frame', empty = false } = {}) {
  flat(k, [[-2.7, 4.2], [2.7, 4.2], [2.5, -3], [2.0, -13], [-2.0, -13], [-2.5, -3]], 0, .7, m, .1); flat(k, [[-1.3, -2], [1.3, -2], [1.15, -23], [.5, -25.4], [-.5, -25.4], [-1.15, -23]], .7, 1.3, steel, .3); k.at(0, -25.2, 1.3, () => k.lathe([[0, -1], [.8, -.7], [.7, .3], [0, .5]], { n: 7, m: steel })); bar(k, 0, -5.4, 1.9, 4.2, 5.4, .45, m); bar(k, 0, -6, 2.3, 4.3, .8, .2, leather); for (const y of [-7.2, -9.4]) for (const x of [-1.6, 1.6]) pale(k, () => k.at(x, y, 2.3, () => k.lathe([[.4, 0], [.3, .2], [0, .25]], { axis: 'z', n: 6, m: steel })))
  if (empty) { bar(k, 0, -1.2, .8, 2.9, 1.4, 1.5, steel); return }
  pale(k, () => k.at(0, -1.4, 1.35, () => k.box(4.6, .9, 1.7, { m: steel, b: .1 }))); flat(k, [[-1.2, -1], [1.2, -1], [1.1, 5], [1.6, 8.6], [1.2, 9.6], [-1.3, 9.6], [-1.1, 5]], .35, 2.1, wood, .5); pale(k, () => k.at(0, 10, 1.35, () => k.box(3.0, 1.3, 1.9, { m: steel, b: .3 }))); bar(k, 0, 2.4, 2.1, 2.2, 1.6, .5, m)
}
/** The short spade in a carrier of tan web: the steel of the blade shows in the open front, a strap of web holds its neck, the handle hangs down. bayonet: a fn(k) that draws the frog strapped over it, or null. */
export function webSpade(k, { m = 'trim', steel = 'metal', wood = 'frame', bayonet = null } = {}) {
  for (const x of [-4, 4]) bar(k, x, 3.6, .2, 2.6, 6.8, .6, m)
  const arch = (w, top, low, r) => [[w, low], ...[0, .25, .5].map(a => [w - r + r * Math.cos(a * PI), top - r + r * Math.sin(a * PI)]), ...[.5, .75, 1].map(a => [-w + r + r * Math.cos(a * PI), top - r + r * Math.sin(a * PI)]), [-w, low]]
  flat(k, arch(7.9, .8, -18.4, 3), .3, 1.1, m, .25); flat(k, arch(6.4, -1.2, -18.2, 2.4), 1.38, .2, steel); flat(k, [[-7.9, -14.6], [7.9, -14.6], [7.9, -18.4], [-7.9, -18.4]], 1.5, .6, m, .1); flat(k, [[-7.9, .8], [7.9, .8], [7.9, -2.6], [-7.9, -2.6]], 1.5, .5, m, .1); flat(k, [[-.9, -14.6], [0, -9], [.9, -14.6]], 1.5, .7, steel, .2)
  flat(k, [[-1.8, -15], [0, -13.4], [1.8, -15], [1.7, -25], [-1.7, -25]], 1.6, 1.4, steel, .4); k.at(0, 0, 2, () => k.lathe([[0, -51], [1.8, -50.6], [2.4, -49], [2.1, -47.2], [1.45, -45.4], [1.35, -36], [1.55, -24]], { n: 10, m: wood })); bar(k, 0, -18.8, 3.2, 4.8, 2.2, .5, m); pale(k, () => slide(k, 1.2, -19.9, 3.6, 2.2, 2.6, steel, .4, false))
  if (bayonet) k.at(-.6, .6, 2.3, () => bayonet(k))
}
/** The water bottle for the tropics. coconut: pressed wood, dark red brown and smooth, held by a cross of web straps (1942); else the usual felt cover with straps of web. The cup of black resin on top. body, cup, web: their slots. For rest(), as feldflasche(). */
export function tropicalBottle(k, { coconut = false, body = 'frame', cup = 'metal', web = 'trim', steel = 'metal' } = {}) {
  k.at(0, 1.5, .4, () => {
    const P = [[0, -26.4], [2.6, -26], [5, -24.4], [6.7, -21.4], [7.2, -17.6], [6.9, -14.2], [6.1, -11.8], [5.2, -10.4], [4.3, -9.6], [3.6, -8]], r = y => { for (let i = 0; i + 1 < P.length; i++) if (P[i + 1][1] >= y) return lerp(P[i][0], P[i + 1][0], (y - P[i][1]) / (P[i + 1][1] - P[i][1])); return 4 }
    k.at(0, 0, 4.4, () => k.lathe(P, { n: 16, m: body, soft: true }), [0, 0, 0], [1, 1, .64]); k.at(0, 0, 4.4, () => k.loft([[-10.3, 1.1], [-9.7, 1.06], [-9.5, 1.01], [-1.4, .9], [-.4, .82], [0, .7]].map(([y, s]) => ({ y, p: disc(1, 12).map(([a, b]) => [a * 4.9 * s, b * 3.7 * s]) })), { m: cup, soft: false })); pale(k, () => k.tube([[-4.6, -2.4, 4.4], [-5.8, -3, 4.8], [-5.8, -7.4, 4.8], [-4.9, -8, 4.4]], .3, { m: cup, n: 4, step: 1 }))
    const front = y => 4.4 + r(y) * .64 + .25, down = [[0, .2, 4], [0, .4, 7.4], [0, -1, 8.4], [0, -5, 8.5], [0, -10.2, 8.4], [0, -12.5, front(-12.5) + .1], [0, -17.6, front(-17.6)], [0, -22, front(-22)], [0, -25, 7.2], [0, -26.5, 4.6]]; ribbon(k, down.map((p, i) => [p, unit([0, [1, .8, .35, 0, .1, .2, 0, -.5, -1, -1][i], [.1, .6, 1, 1, 1, 1, 1, 1, .7, .1][i]])]), 1.7, .35, { m: web })
    const y = -17.2, R = r(y) + .25; ribbon(k, Array.from({ length: 13 }, (_, i) => { const a = -PI * .62 + i / 12 * PI * 1.24; return [[Math.sin(a) * R, y, 4.4 + Math.cos(a) * R * .64 - .05], unit([Math.sin(a) * .64, 0, Math.cos(a)])] }), 1.6, .3, { m: web }); pale(k, () => slide(k, 0, -6.4, 8.9, 2.8, 2.6, steel, .45)); bar(k, 0, 4.2, 2, 1.8, 4.4, .6, web)
  })
}
/** The bag with the sheet against gas: rubbered cloth, flat, a flap with two studs. In centimetres around the middle of its upper edge, for lay() or rest(). m: cloth, steel: the studs. */
export function gasCape(k, { m = 'panel', steel = 'metal', w = 20, h = 12.5 } = {}) {
  taper(k, [[-h, w * .96, 2.2], [-h * .5, w, 3.2], [0, w * .97, 2.4]], m, { c: 1 }); flat(k, [[-w * .49, .1], [w * .49, .1], [w * .48, -h * .46], [0, -h * .6], [-w * .48, -h * .46]], 2.7, .7, m, .2); for (const x of [-w * .27, w * .27]) pale(k, () => k.at(x, -h * .42, 3.4, () => k.lathe([[.8, 0], [.65, .4], [0, .5]], { axis: 'z', n: 8, m: steel })))
}
/**
 * A sandbag with three stick grenades, tied up around their handles, that hangs on a cord around the neck: const B = grenadeSack(); chest(k, S) { B(k, S) }. It hangs slack against the left side of his ribs, the heads make three lumps at its foot. m: sacking, shade: how much darker than its slot, cord: string, wood, steel: the handles and their caps, y, v: where its mouth is, turn: how far it leans.
 */
export const grenadeSack = ({ m = 'rubber', shade = .06, cord = 'frame', wood = 'frame', steel = 'metal', y = 1.13, v = .84, d = .5, turn = .1 } = {}) => (k, S) => {
  // the cord: from the mouth up over the left collarbone, around the nape and down across the breast
  const W = [[y - .02, v - .05, 4], [1.5, .8, 2.2], [1.95, .74, .5], [2.2, 1.05, .2], [2.27, 1.9, .2], [2.28, PI, .1], [2.27, 2 * PI - 1.9, .2], [2.2, 2 * PI - 1.05, .2], [1.98, 2 * PI - .6, .5], [1.72, 2 * PI - .16, 1.6], [1.4, 2 * PI + .3, 2.2], [y, 2 * PI + v - .16, 4]], N = (W.length - 1) * 2
  ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const [a, b, e] = smooth(W, i / N), u = S.to(a), c = S.normal(u, b); return [S(u, b).map((x, j) => x + c[j] * e * CM), c] }), .85 * CM, .5 * CM, { m: cord })
  lay(k, S, y, v, () => {
    // rows from the open mouth down: [height, half width, half depth, how deep the cloth sinks in between the grenades, how deep its pleats are]
    const P = [[4.8, 4.9, 3.3, 0, .5], [3.2, 4.1, 2.9, 0, .5], [0, 2.9, 2.3, 0, .25], [-1.8, 4.0, 2.7, 0, .5], [-5, 6.0, 3.2, .2, .4], [-9.5, 7.0, 3.5, .5, .15], [-13.5, 7.9, 4.1, 1.0, 0], [-17.5, 8.2, 4.3, 1.1, 0], [-20.3, 7.9, 3.2, .8, 0], [-21.6, 7.7, 1.2, .3, 0], [-21.9, 7.3, .2, 0, 0]], e = (t, g) => Math.sign(t) * Math.abs(t) ** g
    const at = (p, q) => {
      const [h, w, t, dent, pleat] = smooth(P, p), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), g = h < -12 ? .7 : .85, x = e(s, g) * w, z = e(c, g) * t, i = bell((Math.abs(x) - 2.7) / 1.1) * dent, f = pleat * Math.sin(a * 8 + 1), sag = h < -3 && h > -14 ? .45 * Math.sin(h * .95 + x * .42) * Math.sin((h + 3) / 11 * PI) : 0
      return [x * (1 + f * .09), h - .5 * Math.sin(x * .5 + 1) * bell((h + 21) / 3), 4.4 + Math.max(-4.2, z + (c > 0 ? f * .5 + sag - i : 0))]
    }
    toned(k, { [m]: [m, shade] }, () => surf(k, at, { m, ps: [0, .1, .2, .26, .32, .4, .48, .56, .64, .72, .8, .88, .95, 1], qs: 24, id: 96 })); k.at(-.1, 1.5, 4.4, () => k.lathe([[3.3, 0], [0, .1]], { n: 10, m: 'ink' }), [0, 0, 0], [1, 1, .74])
    k.at(0, 0, 4.4, () => k.lathe([[3.0, -.7], [3.45, -.35], [3.45, .35], [3.0, .7]], { n: 12, m: cord }), [0, 0, 0], [1, 1, .8])
    for (let i = 0; i < 3; i++) k.at([-1.9, .2, 2.1][i], 0, [4.1, 5.1, 4.1][i], () => { k.lathe([[1.15, 0], [1.2, 9 + i * .8], [1.45, 11.2 + i * .8]], { n: 8, m: wood }); k.lathe([[1.7, 11 + i * .8], [1.7, 13.6 + i * .8], [1.4, 14.1 + i * .8], [0, 14.2 + i * .8]], { n: 8, m: steel }) }, [[-.05, .08, 0][i], 0, [.2, .02, -.17][i]])
  }, { off: d, plumb: true, turn })
}
/** A pair of wire cutters, 45 cm long, in a carrier of tan web: a flat pocket over the jaws, a band around the two wound handles, a loop on the belt. The handles end 12 cm above the belt, so they stay clear of a man who bows. For rest() at the belt. */
export function cutterPocket(k, { m = 'trim', grip = 'metal', steel = 'metal' } = {}) {
  k.at(0, 0, 3.2, () => {
    for (const s of [1, -1]) k.at(s * 1.75, -14, 0, () => k.lathe([[1.0, -2], [1.2, 2.6], [1.65, 3], [1.65, 21.6], [2.1, 22], [2.1, 25.6], [1.5, 26.4], [0, 26.5]], { n: 8, m: grip }), [0, 0, -s * .035])
    flat(k, [[-3, -12], [3, -12], [2.6, -6.4], [-2.6, -6.4]], -.6, 1.2, steel); for (const s of [1, -1]) pale(k, () => k.at(s * 1.7, -8, .6, () => k.lathe([[.8, 0], [.7, .5], [0, .6]], { axis: 'z', n: 7, m: steel })))
  })
  k.at(0, 6, .35, () => { bar(k, 0, -2.4, 0, 4.6, 9.4, .7, m); taper(k, [[-35.6, 5.4, 3.4], [-34.4, 6.6, 4.3], [-25, 8.6, 4.9], [-15.4, 8.9, 5], [-14.8, 8.5, 4.6]], m, { c: 1.3 }); bar(k, 0, -15.6, 4.95, 8.9, 1.5, .3, m); flat(k, [[-1.5, -12], [1.5, -12], [1.5, -20.6], [0, -21.8], [-1.5, -20.6]], 4.9, .55, m); pale(k, () => k.at(0, -19.6, 5.4, () => k.lathe([[.85, 0], [.7, .4], [0, .5]], { axis: 'z', n: 8, m: steel }))); bar(k, 0, -3.6, 4.9, 8.6, 2.6, .5, m); for (const s of [1, -1]) k.at(s * 4.2, -4.9, 2.6, () => k.box(.5, 2.6, 5, { m, b: 0 })) })
}

// ================================================================ weapons, in centimetres: Z to the front, Y up, X to his left
/**
 * The magnetic charge of 3 kg against tanks, 27 cm high, in the hands of the troops from the end of 1942: a cone of sheet steel with a tube as its neck, on a six-sided plate of pressed wood with three magnets between straps of iron. The neck is the handle: the hand is at 0, its thumb to the igniter, the magnets look to the front; behind the hand the cap of the igniter.
 * For gun in soldier(), or to hang on a belt. m: painted steel, wood: the plate, iron: straps and magnets, keeper: the flat iron frame that closes the magnets until it is used.
 */
export const magneticCharge = {
  len: 30, trigger: false, grip: { at: [0, 0, 0], bar: [.03, .24, -.97], back: [-.99, .12, 0], thick: 4.1 }, grip2: null, muzzle: 23,
  draw(k, { m = 'rubber', wood = 'frame', iron = 'metal', keeper = false } = {}) {
    k.lathe([[0, -6.9], [.9, -6.8], [1.1, -6.3], [1.1, -4.6]], { axis: 'z', n: 8, m: iron }); k.lathe([[0, -4.6], [2.05, -4.6], [2.25, -4.4], [2.05, -4], [2.25, -3.6], [2.05, -3.2], [2.25, -2.8], [2.05, -2.5]], { axis: 'z', n: 12, m: iron }); k.lathe([[2.0, -2.5], [2.05, 3.6], [2.2, 3.7], [2.2, 4.2], [7.3, 13.4], [7.7, 13.6], [7.7, 14], [0, 14]], { axis: 'z', n: 18, m })
    const P = Array.from({ length: 3 }, (_, i) => { const a = i / 3 * 2 * PI; return [[Math.sin(a - .3) * 10.6, Math.cos(a - .3) * 10.6], [Math.sin(a + .3) * 10.6, Math.cos(a + .3) * 10.6]] }).flat(); flat(k, [...P].reverse(), 14, 1.4, wood); for (const [x, y] of P) pale(k, () => k.at(x * .9, y * .9, 14, () => k.lathe([[0, -.45], [.5, -.4], [.6, 0]], { axis: 'z', n: 6, m: iron })))
    for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => k.at(0, 8.2, 15.4, () => {
      k.at(0, 0, 2.2, () => k.box(4.2, 2.4, 3.4, { m: iron, b: .1 })); pale(k, () => { for (const s of [1, -1]) k.one(() => { const L = [[2.5, 0], [2.6, 4.4], [1.9, 6.1], [.5, 7.5]]; L.slice(1).forEach(([x, z], j) => { const [u, w] = L[j]; k.at(s * (x + u) / 2, 0, (z + w) / 2, () => k.box(.7, 2.5, Math.hypot(x - u, z - w) + .3, { m: iron, b: 0 }), [0, s * Math.atan2(x - u, z - w), 0]) }) }) })
    }), [0, 0, -i / 3 * 2 * PI])
    if (keeper) pale(k, () => { const Q = P.map(([x, y]) => [x * 1.02, y * 1.02]), C = Q.map(([x, y]) => [x * .74, y * .74]); k.one(() => Q.forEach((p, i) => { const j = (i + 1) % 6; flat(k, [p, Q[j], C[j], C[i]].reverse(), 23, .4, iron) })) })
  },
}
/** Two boxes of ten cartridges hang on the anti-tank rifle beside its breech: pressed steel with ribs, a lid at the rear that stands open to the hand. s: 1 on its left, -1 on its right. */
const cartridgeBox = (k, s, m) => k.at(s * 5.1, -.4, 14, () => {
  k.at(0, 0, 1.6, () => k.box(5, 13, 11.4, { m, b: .35 })); k.at(0, .1, -6, () => k.box(5.6, 13.6, 4.2, { m, b: .4 })); k.one(() => { for (let i = 0; i < 7; i++) k.at(s * 2.6, 4.8 - i * 1.6, 1.8, () => k.box(.5, .75, 9.4, { m, b: 0 })) }); k.at(s * 2.9, 0, -6, () => k.box(.4, 11, 1, { m, b: 0 })); k.at(-s * 2.9, 0, 0, () => k.box(1.6, 5, 6, { m, b: .1 }))
}, [.42, 0, s * .1])
/**
 * The anti-tank rifle PzB 39, 1.62 m and 12.6 kg, caliber 7.92 mm with a huge cartridge: a falling block that the pistol grip opens, a thin long barrel with a brake, wooden fore-end, two-lobed shoulder piece on a tube that folds, a handle to carry it, two boxes with ten cartridges each. In the centimetres of the guns of people.js.
 * legs: 'open' or 'shut' the bipod, boxes: false leaves the cartridges out. wood, leather, m: their slots. It is held by the handle: grip. For a man who fires it: grip: pzb39.fire.
 */
export const pzb39 = {
  len: 162, butt: [0, -4, -42], trigger: false, grip: { at: [0, 12.2, 27.6], bar: [0, .05, 1], back: [-1, 0, 0], thick: 2.8 }, grip2: { at: [0, -4, 40], thick: 3.4 }, muzzle: 118, fire: { at: [0, -12, -7], bar: [0, .96, .26], back: [-1, .1, 0], thick: 3 },
  draw(k, { m = 'metal', wood = 'frame', leather = 'frame', legs = 'open', boxes = true, sling = true } = {}) {
    const turn = (prof, slot = m, n = 10) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, b = .25, rot) => k.at(x, y, z, () => k.box(w, h, l, { m, b }), rot), side = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b })
    // the shoulder piece in its two halves, each with a pad, and the tube it sits on, partly in leather
    side([[-36.4, -3.2], [-38.2, .6], [-40.8, 4.6], [-43.4, 7.8], [-44.8, 6.8], [-43.4, 2.6], [-41.2, -1.6], [-39.6, -5.4], [-36.8, -5.6]], 4.2); side([[-36.6, -5.8], [-39.6, -5.8], [-40.6, -8.6], [-40.2, -12.2], [-38.2, -13.6], [-36.6, -11.6]], 4.2); side([[-41.2, -1.2], [-43.2, 2.6], [-44.9, 6.9], [-45.8, 6.2], [-44.4, 2], [-42.2, -2.2]], 5.2, leather); side([[-40.2, -6.6], [-41.3, -8.8], [-40.9, -11.8], [-40, -11.8], [-40.3, -8.8], [-39.2, -6.6]], 5.2, leather)
    k.at(0, -4.6, 0, () => { turn([[0, -38], [1.6, -38], [1.6, -11], [0, -11]]); turn([[1.6, -31.4], [2.05, -31.2], [2.05, -23], [1.6, -22.8]]); turn([[1.6, -22.6], [1.95, -22.4], [1.95, -14.6], [1.6, -14.4]], leather); turn([[1.6, -37.4], [2.5, -37.2], [2.5, -35], [1.6, -34.8]]) }); box(0, -4.3, -11.4, 3.6, 4.8, 3.6); k.at(-1.9, -5, -11.4, () => k.lathe([[0, -.6], [1.1, -.5], [1.1, .4]], { axis: 'x', n: 8, m }))
    // the breech with the block that falls, the sight on it
    side([[-10, -6.2], [-10, -2], [-6.4, .2], [-3.6, 3.2], [4.6, 3.5], [6.4, 2], [10.5, 1.6], [10.5, -6.2]], 4.4); box(0, 3.9, .6, 3, .9, 5.4, .15); k.mirror(() => box(1.1, 4.7, 1.2, .5, 1.1, 2.4, .1)); k.at(0, 1.2, -5.6, () => k.box(2.4, 1.4, 3.2, { m: 'ink', b: 0 }), [-.75, 0, 0]); k.one(() => k.mirror(() => { for (const [y, z] of [[-4.6, -8], [-4.6, 7.8], [.4, 5]]) k.at(2.2, y, z, () => k.lathe([[.55, 0], [.45, .25], [0, .3]], { axis: 'x', n: 6, m })) }))
    // grip, trigger and its bow
    side([[-8.4, -5.8], [-3, -5.8], [-4.4, -11], [-5, -18.4], [-10.6, -18.6], [-9.8, -11.6]], 3.3, m, .6); k.one(() => k.mirror(() => { for (let i = 0; i < 4; i++) k.at(1.7, -12.4, -5.6 - i * 1.15, () => k.box(.25, 9.4, .5, { m, b: 0 }), [.09, 0, 0]) })); k.tube([[0, -6, -3], [0, -9.4, -2], [0, -10, .4], [0, -9, 2.8], [0, -6, 3.4]], .42, { m, n: 5, step: 2 }); k.tube([[0, -6, .2], [0, -7.4, 0], [0, -8.6, .8]], .35, { m, n: 5, step: 1 })
    // wood under the barrel, a little ribbed on top, the barrel
    hide(k, form([[10.4, -.2, -6.2, 2.3, 3.2], [24, -.3, -5.8, 2.4, 3], [44, -.5, -4.6, 2.2, 2.8], [56.6, -.6, -3.7, 1.9, 2.8]].map(([z, a, b, w, e]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, e])), { m: wood, n: 12 })
    turn([[0, 8], [1.55, 8], [1.55, 34], [1.35, 58], [1.15, 61], [1.05, 111], [0, 111]]); for (const [z, r] of [[57.6, 2.1], [86, 1.7]]) turn([[1.0, z - 1], [r, z - .9], [r, z + .9], [1.0, z + 1]]); box(0, -2.2, 57.6, 3, 3.6, 2, .2); box(0, -2.4, 86, 1, 2.4, 1, .1)
    // hooded sight and the brake with its windows
    box(0, 1.8, 108.6, 1.8, 2, 3.4, .2); box(0, 3.1, 108.6, .8, 1.6, 2.6, .1); k.at(0, 5.1, 0, () => turn([[1.75, 107.3], [2.1, 107.3], [2.1, 110], [1.75, 110], [1.75, 107.3]], m, 12)); turn([[1.1, 111], [1.9, 111.4], [1.95, 117.8], [1.5, 118.2], [.8, 118.2], [.8, 117], [0, 117]], m, 12); for (const a of [0, 1, 2, 3, 4, 5]) k.at(0, 0, 114.6, () => k.at(0, 1.96, 0, () => k.lathe([[1, 0], [0, .03]], { n: 8, m: 'ink' }), [0, 0, 0], [.75, 1, 1.9]), [0, 0, a * PI / 3 + .5])
    // the handle: it turns aside when he aims
    turn([[1.5, 32.6], [2.3, 32.8], [2.3, 36], [1.5, 36.2]]); k.tube([[0, 1.6, 34.4], [0, 6.4, 34.6], [0, 10.4, 34.7], [0, 11.9, 33.8], [0, 12.1, 32]], .75, { m, n: 7, step: 2 }); k.at(0, 12.15, 0, () => turn([[0, 22], [1.2, 22], [1.55, 22.5], [1.6, 23.4], ...[24, 25.6, 27.2, 28.8, 30.4].flatMap(z => [[1.45, z], [1.65, z + .5], [1.65, z + 1]]), [1.5, 32.4], [0, 32.5]], wood), [.05, 0, 0])
    if (boxes) for (const s of [1, -1]) cartridgeBox(k, s, m)
    k.at(0, -3.2, 59.4, () => { k.box(4.4, 2.6, 3, { m, b: .3 }); k.mirror(() => k.at(1.3, -.6, 0, () => { k.lathe([[1.0, -35], [.95, -18], [1.15, -17.4], [1.15, -10], [.8, -9.4], [.75, 0]], { n: 7, m }); k.at(0, -35.4, .4, () => k.box(2.4, 1, 5, { m, b: .25 })); k.at(.3, -24, 1, () => k.box(.5, 9, .9, { m, b: 0 })) }, legs === 'shut' ? [-1.5, 0, .05] : [.06, 0, .5])) })
    if (sling) { const P = [[1.6, -3.6, 54], [2.2, -9, 46], [2.3, -14.6, 34], [2, -18, 20], [1.6, -19.6, 6], [1.2, -19.4, -4], [.6, -17, -12.6], [0, -12, -15], [0, -7, -13]]; ribbon(k, Array.from({ length: 17 }, (_, i) => { const p = smooth(P, i / 16), q = smooth(P, Math.min(1, i / 16 + .03)), o = smooth(P, Math.max(0, i / 16 - .03)); return [p, unit([.5, q[2] - o[2] < 0 ? -(q[2] - o[2]) : 0, (q[1] - o[1])])] }), 2.5, .35, { m: leather, under: true }) }
  },
}
