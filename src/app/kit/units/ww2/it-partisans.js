// The partisans of Italy, 1944 and 1945: men and women in their own clothes with what the armies left behind, drawn after photographs of that time.
// Of use to others: knitted() (a hand-knitted jumper), neckerchief(), roundsBelt() (pockets with open rounds), combedHair(), armRibbon(), cordLines() (corduroy); for a woman WOMAN, HER, herFace(), knottedHair(), blouse() and slacks().
import { BELT, CM, STAND, around, button, cloth, cm, coats, face, flex, grenades, hand, hang, lay, patch, pen, ribbon, skirt, sleeve, soldier, strap, surf, trunk, wraps } from './people.js'
import { held, pale, rest } from './de-dress.js'
import { slungRifle } from './de-dress-special.js'
import { FINGER_OUT, luger08, straightTrousers } from './de-officers.js'
import { throwCharge } from './de-engineers.js'
import { breastPocket } from './su-dress.js'
import { flatCap, hipPocket, kneeling, overThighs, thighsOf } from './su-partisans.js'
import { hairAt, partOf } from './body.js'
import { elbow, flat, foldCollar, headRay, openCollar, sewn, shirtNeck, toned } from './us-dress.js'
import { bareFore, bareUpper, rim, shirtShape } from './uk-dress-desert.js'
import { belt91, breadBag, breeches, crossStrap, fucile91, holster34, italianFace, moschetto91, srcm35 } from './it-dress.js'
import { limb } from '../../beasts.js'
import { SLOTS } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'

export const models = {}
const PI = Math.PI, TAU = PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), ease = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** The same numbers every time, 0 to 1. */
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

// ================================================================ cloth
/**
 * Cloth like cloth() of people.js, but knitted by hand: coarse ridges that run around in a zigzag. rows: as there. step: how far a ridge is from the next half one, deep: how strong the ridges show, n: how many points of the zigzag go round.
 */
export function knitted(k, rows, { step = .075, deep = .12, n = 32, zig = .5, ...o } = {}) {
  const L = limb(rows), y0 = rows[0][0], y1 = rows[rows.length - 1][0], N = Math.round((y1 - y0) / step), fine = Array.from({ length: N + 1 }, (_, i) => { const y = -lerp(y0, y1, i / N); let a = 0, b = L.n; for (let q = 0; q < 24; q++) { const c = (a + b) / 2; if (L.at(c)[1] > y) a = c; else b = c } const r = L.at((a + b) / 2); return [-y, r[2], r[3], r[4], r[5], r[6]] })
  // the first N * n quads are the cloth itself: every second column sinks half a ridge, every second row leans to the light
  const own = Object.getOwnPropertyDescriptor(k, 'quad'), quad = k.quad, Q = [], low = (i, j) => (i < N ? Q[i * n + j][0] : Q[(i - 1) * n + j][1]), put = (i, j) => { const p = low(i, j % n); if (j % 2 === 0 || i === 0 || i === N) return p; const q = low(i + 1, j % n); return p.map((x, e) => lerp(x, q[e], zig)) }
  k.quad = function (...a) {
    if (Q.length >= N * n) return quad.apply(this, a); Q.push(a); if (Q.length < N * n) return
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const [, , , , nn, ink, hi] = Q[i * n + j], t = i % 2 ? deep : -deep * 1.25; quad.call(this, put(i, j), put(i + 1, j), put(i + 1, j + 1), put(i, j + 1), nn.map(v => unit([v[0], v[1] + t, v[2]])), ink, hi) }
  }
  try { return cloth(k, fine, { ...o, n, seg: 1 }) } finally { if (own) Object.defineProperty(k, 'quad', own); else delete k.quad }
}
/** The fine ribs of corduroy on the cloth S: lines down from the height y1 to y0, n of them around, in a darker tone of the slot m. by: a slot that is not used elsewhere on him, slot: the lines in a slot of their own instead (for a leg that does not stand upright: there the tone fails), id: that of the cloth. */
export const cordLines = (k, S, y1, y0, { m = 'panel', slot, n = 22, w = .03, by = 'glow', tone = .3, from = 0, id = 63 } = {}) => toned(k, slot ? {} : { [by]: [m, tone] }, () => { for (let i = 0; i < n; i++) { const v = from + (i + .5) / n * TAU; k.piece = id - 1; pen(k, S, [[y1, v], [(y1 + y0) / 2, v], [y0, v]], w, { m: slot ?? by, even: true, seg: 3, d: .012 }) } })

/**
 * A jumper knitted by hand, its sleeves turned up in a thick roll over the elbow, the arms bare. m: wool, legs: the slot of the trousers, whose waist is seen below the belt. skin(k, S): what shows in the neck. rib: how strong the ridges show.
 */
export const jumper = ({ m = 'main', legs = 'panel', rib = .12, fat = .03, skin = 'accent', end = 1.34 } = {}) => ({
  upper(k, a, s) {
    const f = fat, S = knitted(k, [[-.29, 0, .14, .15, .15], [-.2, 0, .27 + f, .285 + f, .285 + f], [0, 0, .35 + f, .375 + f, .375 + f], [.45, 0, .36 + f, .392 + f, .378 + f], [end - .2, 0, .36 + f, .385 + f, .37 + f], [end, 0, .35 + f, .37 + f, .36 + f]], { m, n: 16, step: .085, deep: rib, id: s > 0 ? 61 : 62, folds: [[-.3, 1.9, 1.0, .5, .04, .12, .6], [-.72, 1.1, 1.0, -.45, .035, .11, .5]], open: true })
    // the roll
    const R = (y, d) => [y, 0, .375 + f + d, .405 + f + d, .39 + f + d]; knitted(k, [R(end - .24, -.05), R(end - .2, .015), R(end - .08, .045), R(end + .06, .04), R(end + .11, .0)], { m, n: 16, step: .07, deep: rib, id: (s > 0 ? 61 : 62) + 20, open: true, folds: [[-end + .02, 1.0, 1.2, .12, .02, .06, .5], [-end + .1, -2, 1.3, -.1, .02, .06, .5]] }); rim(k, end + .11, [.375 + f, .405 + f, .39 + f], { m })
    bareUpper(k, a, end - .2, { m: skin }); return S
  },
  fore: (k, b, s) => bareFore(k, b, s, { m: skin }),
  torso(k) {
    const S = knitted(k, shirtShape(fat + .02), { m, n: 30, step: .085, deep: rib, id: 65, open: true, folds: [[1.5, 1.2, .8, .7, .03, .12, .6], [1.48, -1.2, .8, -.7, .03, .12, .6], [.7, 1.35, .7, -.5, .035, .11, .6], [.66, -1.35, .7, .5, .035, .11, .6], [.5, 2.3, .8, -.5, .034, .12, .6], [.48, -2.3, .8, .5, .034, .12, .6]] }); return S
  },
  pelvis(k) { const S = cloth(k, [[-.04, .02, .93, .67, .59, 2.3], [.04, .02, .97, .7, .63, 2.3], [.2, .02, .98, .7, .66, 2.3], [.42, .02, 1.0, .69, .7, 2.3]], { m: legs, n: 22, id: 63 }); pen(k, S, [[-.16, .02], [-.4, .03]], .022, { even: true }); return S },
})
/**
 * The dark jacket of a working man, its collar and lapels open over a vest and bare skin: one row of buttons, a pocket with a curved flap on each breast, two below, its skirt short and wide under the belt he wears over it. vest: the slot of what he has on below, low: how far down the opening goes, inner(k, S): something else in the opening. bones: those of a man whose knees are bent, so that the skirt lies over his thighs.
 */
export const workJacket = ({ m = 'main', vest = 'trim', skin = 'accent', stud = 'ink', long = 1.02, fat = .05, low = 1.0, pockets = true, lower = true, inner = null, bones = null } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper: A.upper,
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent); elbow(k, S, s, m); for (const h of [.12, .24]) button(k, S, -b + h, -2.3, { m: stud, r: .6 }); return S },
    torso(k) {
      const S = cloth(k, trunk(fat).map(r => { const y = -r[0], d = y > .15 && y < .75 ? .035 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] }), { m, n: 26, seg: 2, id: 65, open: true, folds: [[1.42, 1.3, .8, .55, .045, .11, .7], [1.42, -1.3, .8, -.55, .045, .11, .7], [.72, 1.3, .9, -.4, .05, .11, .7], [.66, -1.3, .9, .4, .05, .11, .7], [.3, .75, .8, -.12, .045, .11, .6], [.28, -.9, .8, .12, .045, .11, .6], [.3, 2.3, .9, -.2, .035, .13, .6], [.32, -2.3, .9, .2, .035, .13, .6]] })
      // the vest with its round neck, the skin above it
      if (inner) inner(k, S); else {
      flat(k, S, [[low, 0], [1.5, .25], [1.9, .46], [2.15, .74], [2.15, -.74], [1.9, -.46], [1.5, -.25]], { m: vest, h: .01, size: .16 })
      patch(k, S, [[1.78, 0], [1.8, .12], [1.88, .27], [2.02, .4], [2.18, .48], [2.36, .6], [2.36, -.6], [2.18, -.48], [2.02, -.4], [1.88, -.27], [1.8, -.12]], skin, { d: .02, size: .16, id: 70 })
      }
      // the lapels, folded out, and the collar with its notch
      if (low > 1.5) foldCollar(k, S, ...openCollar({ neck: 2.5, start: [low + .1, .05], tip: [low - .2, .44], fall: .32 }), { m, off: .05, h: .03 })
      else { k.mirror(() => flat(k, S, [[low - .02, -.02], [1.4, .17], [1.85, .35], [2.13, .42], [1.98, .7], [1.88, .6], [1.72, .95], [1.34, .58]], { m, h: .075, size: .16 })); foldCollar(k, S, ...openCollar({ neck: 2.52, start: [2.12, .42], tip: [1.88, .78], fall: .32 }), { m, off: .06, h: .035 }) }
      pen(k, S, [[low, -.09], [.5, -.09], [0, -.09]], .02, { even: true }); for (let y = low - .14, n = Math.round((low - .3) / .5), i = 0; i <= n; i++) button(k, S, lerp(y, .36, n ? i / n : 0), 0, { m: stud, r: 1.0 })
      if (pockets) k.mirror(() => breastPocket(k, S, [1.26, .58], [.42, 1.06], { m, stud, flap: .3, point: .1 })); pen(k, S, [[2.1, PI], [1.1, PI], [0, PI]], .018, { even: true }); return S
    },
    pelvis(k) {
      const draw = () => {
        const S = cloth(k, skirt(long, .16, fat + .01), { m, n: 26, seg: 2, id: 65, folds: [[-.36, .9, .8, .1, .04, .08, .6], [-.38, -2.3, .9, -.1, .04, .08, .6], [-.5, .3, .5, .5, .035, .1, .5], [-.55, 2.5, .8, .3, .028, .13, .6], [-.6, -2.4, .8, -.3, .028, .13, .6]] })
        pen(k, S, [[-.1, -.09], [-.6, -.12], [-long + .02, -.26]], .024, { even: true }); if (lower) k.mirror(() => hipPocket(k, S, [-.3, -.84], [.42, 1.16], { m })); pen(k, S, [[-.3, PI], [-.7, PI], [-long + .02, PI]], .022, { even: true }); return S
      }
      return bones ? overThighs(k, thighsOf(bones), draw, { turn: (bones.chest ?? .5) * .5 }) : draw()
    },
  }
}
/** The skin of the throat in an open neck on the trunk S, down to the height low. */
export const throat = (k, S, { low = 1.9, wide = .66, m = 'accent' } = {}) => patch(k, S, [[low, 0], [lerp(low, 2.34, .55), wide * .5], [2.34, wide], [2.34, -wide], [lerp(low, 2.34, .55), -wide * .5]], m, { d: .026, size: .2, id: 70 })
/** Woollen stockings knitted in ribs, up over the calf to where the knickerbockers end, in laced boots. Give it as wear to breeches(). m: wool, y: where they begin below the knee, slot: that of the lines between the ribs. */
export const ribbedStockings = ({ m = 'trim', y = .6, slot = 'main', n = 20 } = {}) => {
  const P = wraps.puttees({ m, y }); return Object.assign((k, b) => { const S = cloth(k, [[y - .06, 0, .36, .38, .42], [y + .5, 0, .375, .385, .445], [b - .3, .02, .305, .335, .345], [b - .08, .03, .29, .33, .33], [b + .04, .03, .266, .306, .296]], { m, n: 20, seg: 3, id: 66, open: true, folds: [[-b + .34, .4, 1.4, .1, .03, .06, .5], [-b + .5, 2.6, 1.2, -.12, .025, .06, .5]] }); cordLines(k, S, -y - .02, -b, { m, n, slot, w: .026, id: 66 }) }, { foot: k => P.foot(k), boots: P.boots })
}
/** Thin cloth that lies around the neck and down on the shoulders, on the trunk S: from the line fold, where it turns over, to the line edge, each [y, v] from the front of his left side to the nape (v = PI). Like foldCollar() of us-dress.js, but it may reach far down without a crease in its shade. */
function neckCloth(k, S, fold, edge, { m = 'trim', off = .06, h = .035, lie = .05, n = 12, rows = [0, .1, .24, .42, .62, .82, 1] } = {}) {
  const spot = (L, t) => { const s = clamp(t, 0, 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(s)), f = s - i, a = L[i - 1] ?? L[i], b = L[i], c = L[i + 1], d = L[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  const at = (p, q, d) => {
    const s = q < .5 ? 1 : -1, t = q < .5 ? q * 2 : 2 - q * 2, [y0, v0] = spot(fold, t), [y1, v1] = spot(edge, t), v = lerp(v0, v1, p) * s, y = Math.min(2.3, lerp(y0, y1, p)), u = S.to(y), g = S(u, v), e = S.normal(u, v)
    // at the neck it stands around it in a ring, further down it lies on the cloth below
    const w = ease(y0, 2.16, 2.36) * (1 - ease(p, 0, .42)), r = .45 + .1 * Math.max(0, 2.5 - y0) + .1 * p, c = [Math.sin(v0 * s) * r, y0 - .1 * p, -.03 + Math.cos(v0) * (r - .03) - Math.max(0, y0 - 2.4) * .12], o = [Math.sin(v0 * s), .25, Math.cos(v0)], a = unit(e.map((x, i) => lerp(x, o[i], w)))
    return g.map((x, i) => lerp(x, c[i], w) + a[i] * (lie + off * Math.sin(Math.min(1, p * 1.15) * PI) + d))
  }
  k.one(() => {
    surf(k, (p, q) => at(p, q, h), { m, ps: rows, qs: n * 2 }); surf(k, (p, q) => at(1, q, h - (h + .04) * p), { m, ps: 1, qs: n * 2 })
    for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 4, qs: 1, turn: q === 1 })
    surf(k, (p, q) => { const a = at(0, q, h), b = at(0, q, -.06); return [0, 1, 2].map(i => lerp(a[i], b[i], Math.min(1, p * 2)) - (i === 1 ? Math.max(0, p - .5) * .36 : 0)) }, { m, ps: [0, .5, 1], qs: n * 2, turn: true })
  })
}
/**
 * A square of cotton, folded into a band and tied in front of the throat, on the trunk S: it lies on the shoulders, its folds run to the knot, two ends hang from it. m: cloth, big: folded only once, so that its corner hangs down the back, at: the height of the knot, ends: how long the two ends are, in centimetres.
 */
export function neckerchief(k, S, { m = 'trim', big = false, at = 1.8, ends = [10, 7.5], off = .06, lie = big ? .06 : .035, x = .03 } = {}) {
  const back = big ? [[at - .1, .16], [1.86, .62], [1.96, 1.05], [1.9, 1.7], [1.62, 2.5], [1.02, PI]] : [[at - .08, .14], [1.86, .6], [1.98, 1.05], [2.06, 1.5], [2.1, 2.3], [2.04, PI]]
  neckCloth(k, S, [[at + .05, .05], [2.06, .36], [2.3, .7], [2.46, 1.35], [2.5, 2.2], [2.5, PI]], back, { m, off, lie })
  // a second fold lies on it, nearer to the neck
  neckCloth(k, S, [[at + .06, .05], [2.07, .36], [2.31, .69], [2.47, 1.35], [2.51, 2.2], [2.51, PI]], [[at - .02, .1], [1.95, .5], [2.1, .9], [2.2, 1.4], [2.24, 2.2], [2.22, PI]], { m, off: off + .035, lie: lie + .01, rows: [0, .14, .35, .65, 1] })
  const d = .11; lay(k, S, at, x, () => {
    surf(k, (p, q) => { const a = q * TAU, h = (p - .5) * 3.6, r = 1.15 + .5 * Math.sin(p * PI) + .14 * Math.sin(q * 15 + h); return [Math.cos(a) * r, h, Math.sin(a) * r * .8] }, { m, ps: 5, qs: 12, turn: true })
    ends.forEach((l, i) => { const s = i ? -1 : 1, at2 = (p, q) => { const t = p * l, w = p < .5 ? lerp(.9, 2.7, p * 2) : lerp(2.7, .08, p * 2 - 1), u = q * 2 - 1; return [s * (1.0 + t * .52) + u * w * .7, -.9 - t * .84 + u * w * .5 * s, .7 - p * 1.0 + .45 * Math.cos(u * 4.2 + i) * Math.min(1, p * 3)] }; surf(k, at2, { m, ps: 6, qs: 6, turn: false }); surf(k, (p, q) => at2(p, q).map((c, e) => c - (e === 2 ? .12 : 0)), { m, ps: 6, qs: 6, turn: true }) })
  }, { d })
}
/** A rifle round that stands in a pocket, in centimetres, its base at 0: brass, then the long round-nosed bullet. bare: how much of the case is seen. */
export const roundUp = (k, { brass = 'frame', tip = 'metal', bare = 1.4 } = {}) => toned(k, { [brass]: [brass, 'light'], [tip]: [tip, 'light'] }, () => { k.lathe([[.6, 0], [.6, bare], [.42, bare + .45], [.4, bare + .7]], { n: 6, m: brass }); k.lathe([[.36, bare + .7], [.36, bare + 2.3], [.24, bare + 2.9], [0, bare + 3.1]], { n: 6, m: tip }) })
/**
 * A belt of canvas pockets worn around the waist at the height y on the trunk S. list: its pockets from his right to his left, each { s (where, as in around()), w, h (centimetres), rounds: how many stand in it, flat: it is empty, tie: the slot of a string around it, fill(k): what else looks out of it }. band: how high the cloth is between them.
 */
export function roundsBelt(k, S, list, { m = 'rubber', y = .42, h: H = 9, d = .5, band = 7, brass = 'frame', tip = 'metal' } = {}) {
  const V = s => around(S, y, s), N = 30; ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const v = i / N * TAU + .001, u = S.to(y); return [S(u, v, d * CM), S.normal(u, v)] }), band * CM, .4 * CM, { m })
  list.forEach(({ s, w = 9.4, h = H, rounds = 0, flat = false, fill, tie, deep = flat ? .9 : 2.9, up = 0 }, n) => {
    const arc = (x, yy, out) => { const v0 = V(s), r = Math.hypot(...sub(S(S.to(y), v0 + .05), S(S.to(y), v0 - .05))) / .1, v = v0 + x * CM / r, u = S.to(y + (yy + up) * CM), p = S(u, v), q = S.normal(u, v); return p.map((c, i) => c + q[i] * (d + out) * CM) }
    // the pocket: soft, wider below, sewn down at its sides; its mouth is open and a little dark
    const face1 = (p, q) => { const x = (q - .5) * w, e = Math.sin(clamp(q, 0, 1) * PI) ** .42, t = Math.sin((.13 + .87 * p) * PI * .92) ** .5; return arc(x * (.94 + .08 * p), h * (.5 - p) - .5 * (1 - e), .3 + deep * e * (.45 + .55 * t) + .2 * Math.sin(q * 9 + n * 2 + p * 5) * e) }
    surf(k, face1, { m, ps: 6, qs: 10 }); surf(k, (p, q) => { const a = face1(0, q), b = arc((q - .5) * w * .94, h * .5, .3); return [0, 1, 2].map(i => lerp(a[i], b[i], .2 + .8 * p)) }, { m: 'ink', ps: 1, qs: 10, turn: true }); surf(k, (p, q) => { const a = face1(0, q), b = arc((q - .5) * w * .94, h * .5, .3); return [0, 1, 2].map(i => lerp(a[i], b[i], .22 * p)) }, { m, ps: 1, qs: 10, turn: true })
    for (let i = 0; i < rounds; i++) { const r = Math.floor(rounds / 2), row = i < r ? 0 : 1, c = row ? rounds - r : r, x = ((row ? i - r : i) + .5) / c * (w - 2.6) - (w - 2.6) / 2, p = arc(x, h * .5 - .5, row ? 2.1 : .95), v0 = V(s) + x * .055; k.at(...p, () => cm(k, () => roundUp(k, { brass, tip, bare: .9 + 1.3 * hash(n * 7 + i) })), [(hash(i + n) - .5) * .22, v0, (hash(i * 3 + n) - .5) * .25]) }
    // a string around the pocket keeps it shut
    if (tie) for (const x of [-w * .22, w * .26]) { const P = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [arc(x + Math.sin(i * 1.7) * .25, h * (.5 - t), deep + .45 - 1.6 * Math.max(0, t - .7)), S.normal(S.to(y), V(s))] }); ribbon(k, P, .4 * CM, .3 * CM, { m: tie }) }
    if (fill) k.at(...arc(0, h * .5, 1.6), () => cm(k, () => fill(k)), [0, V(s), 0])
  })
}
/** The two odd straps that hold the belt of rounds: canvas over his right shoulder, leather with a buckle over the left one; behind they cross and end at the belt. */
const bandStraps = (k, S, { canvas = 'rubber', leather = 'metal', y = .6 } = {}) => {
  for (const [s, m, w] of [[-1, canvas, 3.2], [1, leather, 2.4]]) strap(k, S, [[y, s * .72], [1.1, s * .66], [1.6, s * .74], [2.0, s * .98], [2.2, s * 1.4], [2.02, s * 2.1], [1.5, s * 2.62], [1.0, s * 3.0], [y, s * 3.4]], w, { m, h: .35, d: .45, seg: 4 })
  lay(k, S, 1.0, .665, () => { for (const [x, h, a, b] of [[0, 1.4, 4, .6], [0, -1.4, 4, .6], [1.7, 0, .6, 3.4], [-1.7, 0, .6, 3.4]]) k.at(x, h, .5, () => k.box(a, b, .5, { m: 'metal', b: .1 })) }, { off: .7 })
}
/** A ribbon in the colours of Italy tied around the left upper arm S at the height y: green above, white, red, a little creased. */
export const armRibbon = (k, S, { y = -.62, green = 'glass', white = 'glow', red = 'trim', w = 5 } = {}) => [green, white, red].forEach((m, i) => { const r = w / 3, h = y - (i - 1) * r * CM, N = 20; ribbon(k, Array.from({ length: N + 1 }, (_, j) => { const v = j / N * TAU, u = S.to(h + .018 * Math.sin(j * 1.9 + i)); return [S(u, v, (.4 + .1 * Math.sin(j * 2.6 + i * 2)) * CM), S.normal(u, v)] }), r * 1.04 * CM, .02, { m, id: 94 }) })

// ================================================================ hair
/** Short hair close to the skull, in centimetres, on a head drawn by face(k, { hair: null, bare: true }): what lies below hair that is combed. back: how far its line has gone back over the temples, or cut(a): how much higher the line lies at each angle a. Returns how far above that line a place is. */
function shortHair(k, { m = 'frame', tone = .9, back = 0, up = .3, cut = a => up * bell(a / .4) + back * bell((a - .62) / .27), thick = .8, id = 70 } = {}) {
  const line = p => { const a = Math.atan2(Math.abs(p[0]), p[2] + 2.5); return hairAt(p) - cut(a) }
  toned(k, { [m]: [m, tone] }, () => { if (!k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const t of partOf(k.skin.H, line)) k.tri(...t.map(([p, n, f]) => p.map((x, i) => x + n[i] * (.04 + Math.min(.85 * clamp(f / 6, 0, 1), thick)))), t.map(q => q[1])) }) }); return line
}
/**
 * Hair combed back from the forehead over the head to the nape, on a head that face(k, { hair: null, brow, bare: true }) drew before. In the frame of head(k). m: its slot, tone: how dark it is, sheen: the same for the strands that shine, high: how far it stands off on top, wave: how much more over the forehead, back: how far the line of the hair has gone back over the temples, in centimetres.
 */
export function combedHair(k, { m = 'frame', tone = .9, sheen = .72, high = 1.2, wave = 2, side = 1.12, by = 'glow', n = 30, id = 70, back = 1.3 } = {}) {
  cm(k, () => {
    const line = shortHair(k, { m, tone, id, back })
    const far = headRay(k, 6), C = [0, 13.6, -1.6], way = (b, e) => [Math.sin(b), Math.cos(b) * Math.sin(e), Math.cos(b) * Math.cos(e)], on = (b, e, d = 0) => { const o = way(b, e), r = far(C, o) + d; return C.map((c, i) => c + o[i] * r) }
    // where the hair begins over the forehead and the temples, and where it ends in the nape
    const L = Array.from({ length: 13 }, (_, i) => { const b = Math.abs(i - 6) / 6 * side; let e = .1, f = PI + .75; while (e < 1.5 && line(on(b, e)) < .12) e += .03; while (f > PI - .6 && line(on(b, f)) < .5) f -= .03; return [e, f] }), edge = (q, j) => { const t = clamp(q, 0, 1) * 12, i = Math.min(11, Math.floor(t)); return lerp(L[i][j], L[i + 1][j], t - i) }
    const at = (p, q) => { const b = (q * 2 - 1) * side, e = lerp(edge(q, 0), edge(q, 1), p), up = Math.max(0, Math.sin(e)), rim = Math.min(1, p / .07) ** .6 * Math.min(1, (1 - p) / .3) * Math.min(1, (1 - Math.abs(q * 2 - 1)) / .32), l = .5 + high * up ** 1.3 * bell(b / .95) + wave * bell((e - edge(q, 0) - .28) / .36) * bell((b - .18) / .6); return on(b, e, .03 + (l + .1 * Math.sin(b * 31 + Math.sin(p * 5) * .6)) * rim) }
    toned(k, { [m]: [m, tone], [by]: [m, sheen] }, () => surf(k, at, { m, ps: 16, qs: n, id, turn: true, slot: (i, j) => SLOTS.indexOf(hash(j * 5 + 2) > .66 && i > 1 && i < 12 ? by : m) }))
    // the strands: fine lines from the forehead to the back of the head
    for (let j = 1; j < 12; j++) { const q = .08 + j / 12 * .84 + .02 * hash(j), P = Array.from({ length: 9 }, (_, i) => { const p = lerp(.02 + .1 * hash(j * 3), .6 + .3 * hash(j * 7), i / 8), g = at(p, q + .012 * Math.sin(i * .8 + j)), o = unit(sub(g, C)); return [g.map((c, x) => c + o[x] * .05), o] }); k.piece = id - 1; ribbon(k, P, .13, .001, { m: 'ink' }) }
  })
}

// ================================================================ hats
/**
 * A soft felt hat, worn and out of shape, in centimetres in the frame of head(k): a crown with a dent along its top and two in front, a band of ribbon, a wide brim that hangs over the brow and turns up a little behind. m: felt, band: the ribbon (bandTone: how much darker), wide: how wide the brim is, droop: how far it hangs in front.
 */
export function feltHat(k, { m = 'glass', band = m, bandTone = .8, wide = 6.4, droop = 2.6, id = 72 } = {}) {
  cm(k, () => {
    // rows from the middle of the crown down to the band and out to the edge of the brim: [height, how far out]
    const R = [[29.2, 0], [29.5, 3.2], [29.6, 6.2], [28.7, 8.3], [26.2, 9.4], [22.4, 10.1], [19.2, 10.6], [18.1, 10.9], [17.7, 11.8], [17.9, 10.9 + wide * .55], [17.6, 10.9 + wide]]
    const at = (p, q, d = 0) => {
      const a = q * TAU, s = Math.sin(a), c = Math.cos(a), t = clamp(p, 0, 1) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(t)), f = ease(t - i, 0, 1) * .4 + (t - i) * .6, y0 = lerp(R[i][0], R[i + 1][0], f), r = lerp(R[i][1], R[i + 1][1], f), far = clamp((r - 10.9) / wide, 0, 1), crown = t < 7 ? 1 : 0
      const x = s * r * (crown ? .9 : lerp(.9, .97, far)), z = c * r * (crown ? 1.1 : lerp(1.1, 1.06, far)), top = ease(y0, 22, 29)
      // the dent along the top, the two pinches in front, and the brim: down before the brow, up at the sides and behind
      const dent = crown ? top * (2.4 * bell(x / 2.6) * ease(z, -9, 4) + .5 * Math.sin(a * 3)) : 0, pinch = crown ? 1.5 * bell((Math.abs(a > PI ? a - TAU : a) - .62) / .3) * ease(y0, 20, 27) : 0, b = crown ? 0 : far * (-(c > 0 ? droop : -.5) * Math.abs(c) ** 1.4 + .7 * s * s + .5 * Math.sin(a * 2 + 1.1) + .3 * Math.sin(a * 5))
      return [x * (1 - pinch * .11), y0 - dent + b + d, -1.0 + z * (1 - pinch * .05)]
    }
    surf(k, at, { m, ps: 20, qs: 36, id }); surf(k, (p, q) => at(lerp(.72, 1, p), q, -.35), { m, ps: 4, qs: 36, id: id + 1, turn: true }); surf(k, (p, q) => at(1, q, -.35 * p), { m, ps: 1, qs: 36, id }); surf(k, (p, q) => { const a = at(.72, q); return [a[0] * (1 - .12 * p), a[1] + 1.2 * p, -1 + (a[2] + 1) * (1 - .12 * p)] }, { m: 'ink', ps: 1, qs: 32 })
    // the ribbon around the crown
    toned(k, { [band]: [band, bandTone] }, () => surf(k, (p, q) => { const t = at(lerp(.545, .69, p), q), l = Math.hypot(t[0], t[2] + 1); return [t[0] * (1 + .22 / l), t[1], -1 + (t[2] + 1) * (1 + .22 / l)] }, { m: band, ps: 2, qs: 36, id: id + 2 }))
  })
}

// A partisan in Florence, the week the city was freed, 14 August 1944: bareheaded, a jumper knitted by hand with the sleeves rolled, a dark red neckerchief, the three colours of Italy tied around the arm; a belt of canvas pockets full of loose rounds, a small pistol, wide corduroy trousers, the cavalry carbine on its sling behind his shoulder.
const EASY = { ...STAND, hip: [.52, 5.33], waist: 6.22, foot: [.62, .55, -.5], bow: 0, chest: .1 }
const CARBINE = slungRifle(moschetto91, {
  at: [-1.5, -.02, -1.05], rot: [-PI / 2 + .04, 0, .06], hand: [-.42, 1.28, 1.02], back: [-.35, .2, .9], pole: [-.9, -1, -.1], slot: 'frame', w: 2.3,
  path: [[-1.5, 1.92, -1.0], [-1.25, 2.3, -.5], [-.98, 2.36, .08], [-.76, 1.98, .66], [-.42, 1.28, 1.0], [-.72, .62, 1.06], [-1.16, 0, .86], [-1.42, -.7, .36], [-1.46, -1.2, -.16], [-1.42, -1.52, -.5]],
})
models['it-inf-partisan-fighter'] = {
  family: 'it-partisans', real: true,
  paint: { main: '#4d5768', panel: '#54403a', trim: '#8a3540', frame: '#7d4f30', metal: '#3a3d42', rubber: '#6b6854', glow: '#e9e6da', accent: '#c58e68', ink: '#15120f', glass: '#3c6b4c' },
  build: (rig, u) => soldier(rig, u, {
    ...CARBINE, bones: EASY, look: .42,
    left: { at: [1.6, -1.5, .5], rot: [0, 0, 0], draw: () => {}, grip: { at: [0, 0, 0], bar: [.1, .05, .99], back: [.97, .1, -.1], thick: 2, pole: [.8, .2, -1] } }, hand: (k, q) => hand(k, q.bar < 1.3 ? q : { ...q, way: 'open' }),
    coat: (J => ({ ...J, upper(k, a, s, bent) { const S = J.upper(k, a, s, bent); if (s > 0) armRibbon(k, S, { y: -.66 }); return S } }))(jumper()),
    legs: (T => ({ ...T, seat(k) { const S = T.seat(k); cordLines(k, S, -.1, -.8, { n: 34 }); return S }, thigh(k, a, s) { const S = T.thigh(k, a, s); cordLines(k, S, .3, -a + .1); return S }, shin(k, b, s) { const S = T.shin(k, b, s); cordLines(k, S, -.1, -b); return S } }))(straightTrousers({ m: 'panel', shoe: 'frame', fat: .05, hem: .06 })),
    head(k) { k.at(0, 0, 0, () => { toned(k, { frame: ['frame', .9] }, () => italianFace(k, { who: 'a', beard: .45, tired: .7, hair: null, brow: 'frame', bare: true })); combedHair(k) }, [-.06, 0, .04]) },
    belt(k, S) { strap(k, S, Array.from({ length: 13 }, (_, i) => [BELT, i / 12 * TAU]), 4, { m: 'frame', h: .5, d: .4, seg: 2 }); rest(k, S, BELT - .02, around(S, BELT, .07), () => holster34(k, { m: 'metal' }), { w: 15, h: 19, off: .6 }) },
    chest(k, S) {
      throat(k, S, { low: 1.86 }); neckerchief(k, S)
      roundsBelt(k, S, [{ s: -.235, rounds: 6 }, { s: -.135, flat: true, w: 8 }, { s: -.04, w: 9.8, deep: 4.6, fill: q => q.at(0, .9, -.9, () => srcm35(q, { m: 'trim' })) }, { s: .06, rounds: 9 }, { s: .155, rounds: 8, tie: 'main' }, { s: .245, rounds: 7, tie: 'main' }])
      bandStraps(k, S)
    },
  }),
}

/** Safety fuse in a coil that hangs from the belt, in centimetres: n turns of cord around each other, held together by two bits of string; the loop it hangs by is at [0, 0, 0], X to the side, Z off the cloth. m: the cord, tie: the string, r: how wide the coil is. */
export function fuseRing(k, { m = 'ink', tie = 'trim', n = 5, r = 8.5, web = 'frame' } = {}) {
  const N = 22, at = (a, i) => { const q = r + .5 * Math.sin(i * 2.4) + .35 * Math.sin(a * 2 + i * 1.7); return [Math.sin(a) * q * .84, -2.2 - r + Math.cos(a) * q * 1.05, 1.5 + (i % 3) * .75 + .3 * Math.sin(a * 3 + i)] }
  for (let i = 0; i < n; i++) k.tube(Array.from({ length: N + 1 }, (_, j) => at(j / N * TAU, i)), .48, { m, n: 5, step: 1 })
  // one end is left hanging
  k.tube([at(2.2, 1), [r * .8, -r * 1.6, 2.6], [r * .72, -r * 2.15, 2.2], [r * .84, -r * 2.5, 1.9]], .46, { m, n: 5, step: 2 })
  for (const a of [1.5, 4.5]) { const p = at(a, 1); k.at(p[0], p[1], 2.1, () => k.box(3.6, 1.0, 3.2, { m: tie, b: .3 }), [0, 0, -a + PI / 2]) }
  for (const z of [.3, 3.5]) k.at(0, -.6, z, () => k.box(2, 4.6, .5, { m: web, b: .1 })); k.at(0, -3.2, 1.9, () => k.box(2, .5, 3.6, { m: web, b: .1 }))
}
// A man of an action group in the lagoons near Ravenna, autumn 1944, on his way at night to a bridge or a depot: a flat cap, a dark working jacket belted over a vest, wide trousers and light canvas shoes, the Luger ready in the right hand. A captured German charge of 3 kg under the left arm, a coil of fuse and two hand grenades on the belt.
const PROWL = { hip: [.54, 4.72], waist: 5.62, foot: [.76, 1.75, -1.3], bow: .26, chest: .22 }
models['it-inf-partisan-saboteur'] = {
  family: 'it-partisans', real: true,
  paint: { main: '#3d434f', panel: '#70695d', trim: '#d3ccb8', frame: '#5b3b28', metal: '#33353a', rubber: '#7f775b', glow: '#ffffff', accent: '#c08b66', ink: '#15120f', glass: '#666b55' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.32, -.44, 1.62], rot: [.12, -.2, 0], right: [-.3, -1, -.35], free: true }, bones: PROWL, look: -.3, gun: luger08, hand: (k, q) => (q.trigger ? FINGER_OUT(k, q) : hand(k, q)),
    left: { at: [.4, .2, 1.34], rot: [0, .36, 0], draw: k => cm(k, () => k.at(5.9, 20.9, -.6, () => throwCharge(k), [-.06, 0, .09])), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [0, -1, 0], thick: 2.4, pole: [1, -.6, -.4] }, swing: .03 },
    coat: workJacket({ bones: PROWL }), legs: (T => ({ ...T, boot: k => toned(k, { trim: ['rubber', 'light'] }, () => T.boot(k)) }))(straightTrousers({ m: 'panel', shoe: 'trim', fat: .07, hem: .07 })),
    head(k) { toned(k, { frame: ['frame', .7] }, () => italianFace(k, { who: 'b', beard: .6, tired: 1, look: -.3 })); toned(k, { panel: ['panel', .3] }, () => flatCap(k, { ribbon: null })) },
    belt(k, S) { belt91(k, S, { m: 'frame' }); rest(k, S, BELT + .05, around(S, BELT, .2), () => fuseRing(k), { w: 15, h: 20, off: .6 }); for (const q of [-.1, -.155]) hang(k, S, BELT - .22, around(S, BELT, q), () => grenades.mills(k), { off: 4 }); rest(k, S, BELT - .1, around(S, BELT, -.33), () => breadBag(k, { m: 'rubber', tab: 'rubber' }), { w: 24, h: 21, off: .6 }) },
    chest(k, S) { crossStrap(k, S, { hip: -1, m: 'rubber', w: 3, d: 2.9 }) },
  }),
}

/** A plain old leather belt with one prong, its end through a loop at his left. d: how far off the cloth, in centimetres. */
export function plainBelt(k, S, { m = 'frame', steel = 'metal', w = 4, d = .9, y = BELT } = {}) {
  strap(k, S, Array.from({ length: 13 }, (_, i) => [y, i / 12 * TAU]), w, { m, h: .4, d, seg: 2 })
  lay(k, S, y, 0, () => { for (const e of [1, -1]) { k.at(0, e * (w / 2 + .5), .4, () => k.box(4.2, .6, .6, { m: steel, b: .1 })); k.at(e * 2, 0, .4, () => k.box(.6, w + 1.2, .6, { m: steel, b: .1 })) } k.at(.2, 0, .8, () => k.box(3.8, .45, .35, { m: steel, b: 0 })); k.at(6.4, 0, .3, () => k.box(1.3, w + .7, .6, { m, b: .15 })) }, { off: d + .2 })
}
/** A small pouch of old leather for the belt, in centimetres: a box with a rounded lid that a strap with a stud closes. */
export const beltPouch = (k, { m = 'frame', steel = 'metal', w = 9, h = 9, d = 4.4 } = {}) => {
  k.at(0, -h / 2, d / 2, () => k.box(w, h, d, { m, b: .8 })); surf(k, (p, q) => { const x = (q * 2 - 1) * (w / 2 + .3), e = Math.min(1, (1 - Math.abs(q * 2 - 1)) / .12) ** .5, t = p * 2; return t < 1 ? [x, .55, t * (d + .5)] : [x, .55 - (t - 1) * (h * .62 + 1.2 * (1 - (q * 2 - 1) ** 2)), d + .5 + .25 * Math.sin((t - 1) * PI) * e] }, { m, ps: [0, .4, .5, .6, .8, 1], qs: 12 })
  k.at(0, -h * .55, d + .9, () => k.box(1.5, h * .62, .35, { m, b: .1 })); k.at(0, -h * .78, d + 1.1, () => k.lathe([[.7, 0], [.6, .4], [0, .5]], { axis: 'z', n: 8, m: steel }))
}
// A marksman of a band in the mountains of the Ossola, summer 1944, on his right knee behind a rock: a soft felt hat with a drooping brim, a light jacket belted over a shirt, a dark green neckerchief whose corner hangs down his back, knickerbockers of corduroy, pale woollen stockings, nailed boots. He aims the long infantry rifle of 1891.
const AIM = kneeling({ foot: [.76, 2.0], bones: { chest: .58, bow: .19, neck: 2.14, headZ: .5 } })
models['it-inf-partisan-marksman'] = {
  family: 'it-partisans', real: true,
  paint: { main: '#a39a84', panel: '#5a4836', trim: '#c3b89d', frame: '#70472b', metal: '#3a3c3f', rubber: '#35543f', glow: '#ffffff', accent: '#bd875f', ink: '#15120f', glass: '#6b5c4b' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.71, 2.03, .58], rot: [.01, .36, 0], right: [-1, -.34, -.3], left: [.5, -1, .1] }, bones: AIM.bones, look: .34, more: AIM.more,
    gun: held(fucile91, { bar: [-.29, .9, .32], back: [-.75, -.34, .57], fixed: true }, { bar: [.24, -.25, .94], back: [-.7, -.71, 0], fixed: true }), gunOptions: { strap: 'frame' },
    coat: AIM.coat(workJacket({ stud: 'frame', low: 1.72, pockets: false, lower: false, long: .95, inner: (k, S) => shirtNeck(k, S, { m: 'trim', low: 1.7 }) })),
    legs: AIM.legs((T => ({ ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); cordLines(k, S, .3, -a + .1, { slot: 'metal', w: .016 }); return S } }))(breeches({ m: 'panel', wear: ribbedStockings({ m: 'trim', y: .6 }), shoe: 'frame', shoeTone: .3 }))),
    head(k) { k.at(-.17, 0, 0, () => { toned(k, { frame: ['frame', .6] }, () => italianFace(k, { who: 'd', beard: .7, tired: 1.1, moustache: 'clipped' })); feltHat(k) }, [.02, 0, .32]) },
    belt(k, S) { plainBelt(k, S, { d: 1.1 }); rest(k, S, BELT + .04, around(S, BELT, -.12), () => beltPouch(k), { w: 9, h: 9, off: .5 }); rest(k, S, BELT + .04, around(S, BELT, -.235), () => beltPouch(k), { w: 9, h: 9, off: .5 }) },
    chest(k, S) { neckerchief(k, S, { m: 'rubber', big: true, at: 1.72 }) },
  }),
}

// ================================================================ a woman
/** The bones of a woman of 1.63 m, for soldier({ bones: WOMAN }): smaller than MAN, her shoulders and hips nearer together, her arms a little shorter. Dress her in clothes of her own cut: blouse(), and slacks() for wide trousers. */
export const WOMAN = { scale: .279, hip: [.5, 5.2], shoulder: [.95, 1.7, -.05], arm: [1.64, 1.43] }
/** The numbers of a woman's face, like FACES in body.js: a small nose, a smooth brow, full lips, a narrow jaw, thin brows that sit high. */
export const HER = { nose: .1, brow: -.1, eye: .25, jaw: -.55, chin: .1, cheek: -.1, lips: 0, lid: .22, iris: 'frame', brows: [.35, .55, -.05], mouth: [1.95, -.1] }
/** The face of a woman without hair, in the frame of head(k): face() of people.js with the numbers HER, its jaw and neck narrower, its eyes a little larger, its lips in their own colour. brow: the slot of the brows, lip: [slot, tone] of the lips. The rest as in face(). */
export function herFace(k, { m = 'accent', brow = 'frame', lip = ['accent', .4], who = HER, tired = 0, ...rest } = {}) {
  flex(k, q => {
    let [x, y, z] = q.map(c => c / CM); const low = ease(-y, -9.5, -3), neck = ease(-y, -1.5, 1), s = Math.sign(x), g = bell(Math.hypot(Math.abs(x) - 3.41, y - 13.44) / 2.1) * ease(z, 3, 5) * .16
    x *= 1 - .07 * low - .09 * neck; z = z > 0 ? z * (1 - .035 * low) : -3.6 + (z + 3.6) * (1 - .12 * neck); x += (x - s * 3.41) * g; y += (y - 13.44) * g; return [x * CM, y * CM, z * CM]
  }, () => {
    face(k, { m, who, hair: null, brow, bare: true, tired, ...rest }); const H = k.skin.H, [w, c] = H.o.mouth, at = (t, y, d) => { const x = t * w, p = H.front(x, y); return [x, y, p[2] + d] }, mid = t => 6.32 - c * t * t + .07 * bell((Math.abs(t) - .3) / .25)
    cm(k, () => toned(k, { [lip[0]]: lip }, () => { for (const up of [1, 0]) surf(k, (p, q) => { const t = q * 2 - 1, a = Math.abs(t), h = up ? (.62 - .1 * bell(t / .12)) * (1 - a ** 2.2) : -.78 * Math.sqrt(Math.max(0, 1 - a ** 2.6)); return at(t * .97, mid(t) + h * p, .15 + .05 * Math.sin(p * PI) * (1 - a)) }, { m: lip[0], ps: 3, qs: 12, id: 70, turn: up > 0, ink: () => [0, 0, 1] }) }))
  })
}
/** A woman's trunk from the neck to the waist, for cloth(), rows as in trunk() of people.js. fat: how thick the cloth is, full: how far the blouse falls over the waist. */
export const herTrunk = (fat = 0, full = .05) => [[-2.48, -.06, .31, .19, .28, 2], [-2.38, -.05, .39, .26, .35, 2], [-2.26, -.03, .56, .34, .43, 2.1], [-2.06, -.02, .82, .46, .5, 2.2], [-1.8, -.02, .94, .56, .55, 2.4], [-1.5, 0, .92, .66, .56, 2.4], [-1.22, .01, .88, .71, .55, 2.35], [-.9, .01, .83, .64, .53, 2.3], [-.5, .01, .78 + full, .56 + full, .5 + full, 2.2], [-.22, .01, .78 + full * 1.4, .56 + full * 1.5, .51 + full * 1.3, 2.2], [-.04, .01, .76, .55, .5, 2.2], [.06, .01, .74, .53, .48, 2.2]].map(([y, z, w, f, b, e], i) => (i < 2 ? [y, z, w, f, b, e] : [y, z, w + fat, f + fat, b + fat, e]))
/**
 * A dark knitted blouse with short sleeves over a white one: its white collar lies outside, its long white sleeves are drawn together at the wrist; a ribbed band closes it at the waist. m: the dark cloth, white: the blouse below. badge(k, S): what is sewn on the breast.
 */
export const blouse = ({ m = 'main', white = 'trim', badge, fat = .02, skin = 'accent' } = {}) => {
  const A = sleeve({ m: white, fat: -.055, gather: .085, cuff(k, S, b) { cloth(k, [[b - .42, 0, .2, .2, .2], [b - .4, 0, .232, .238, .236], [b - .2, 0, .222, .228, .226], [b - .18, 0, .18, .18, .18]], { m: white, n: 18, seg: 2, id: 67 }); for (let i = 0; i < 9; i++) pen(k, S, [[-b + .44, i * .7 + .2], [-b + .6 + .1 * hash(i), i * .7 + .26]], .014, { even: false, seg: 2 }) } })
  return {
    upper(k, a, s, bent) {
      const end = 1.08, f = -.015; flex(k, ([x, y, z]) => { const t = 1 - .3 * ease(y, -end - .02, -end + .16); return [x * t, y, z * t] }, () => A.upper(k, a, s, bent))
      const S = cloth(k, [[-.29, 0, .13, .14, .14], [-.2, 0, .25 + f, .265 + f, .265 + f], [0, 0, .335 + f, .36 + f, .36 + f], [.45, 0, .345 + f, .375 + f, .365 + f], [end - .2, 0, .35 + f, .375 + f, .365 + f], [end, 0, .345 + f, .37 + f, .36 + f]], { m, n: 18, seg: 2, id: s > 0 ? 61 : 62, open: true, folds: [[-.28, 1.9, 1.0, .5, .04, .1, .7], [-.66, 1.1, 1.0, -.5, .04, .1, .6]] })
      rim(k, end, [.345 + f, .37 + f, .36 + f], { m }); pen(k, S, [[-end + .1, 0], [-end + .1, PI], [-end + .1, TAU]], .014, { even: true, seg: 6 }); return S
    },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent); elbow(k, S, s, white); return S },
    torso(k) {
      const S = cloth(k, herTrunk(fat), { m, n: 26, seg: 2, id: 65, open: true, folds: [[1.24, .43, .46, 0, .07, .26, 0], [1.24, -.43, .46, 0, .07, .26, 0], [1.5, 1.25, .7, .6, .03, .1, .5], [1.5, -1.25, .7, -.6, .03, .1, .5], [.28, .7, .7, -.1, .035, .1, .6], [.26, -.8, .7, .1, .035, .1, .6], [.3, 2.4, .8, -.15, .03, .11, .5], [.32, -2.4, .8, .15, .03, .11, .5]] })
flex(k, q => q, () => cloth(k, herTrunk(fat).slice(0, 4).map(([y, z, ...R]) => [y, z, ...R.map((x, i) => x + (i < 3 ? .014 : 0))]), { m: white, n: 26, seg: 2, id: 71, open: true }), (...Q) => Q.every(q => q[1] < 2.3)); patch(k, S, [[1.84, 0], [2.06, .36], [2.34, .8], [2.34, -.8], [2.06, -.36]], white, { d: .02, size: .2, id: 71 }); throat(k, S, { low: 1.93, wide: .5, m: skin }); foldCollar(k, S, ...openCollar({ neck: 2.5, start: [1.9, .05], tip: [1.6, .42], fall: .33 }), { m: white, off: .05, h: .03 })
      pen(k, S, [[1.84, 0], [1.42, 0]], .02, { even: true }); badge?.(k, S); return S
    },
    pelvis(k) { const S = cloth(k, [[-.1, .01, .765, .555, .5, 2.2], [-.02, .01, .785, .57, .515, 2.2], [.1, .01, .825, .59, .55, 2.2], [.17, .01, .85, .6, .575, 2.2], [.19, .01, .82, .57, .55, 2.2]], { m, n: 26, seg: 2, id: 64, open: true }); for (let i = 0; i < 26; i++) { k.piece = 63; pen(k, S, [[.08, i / 26 * TAU], [-.16, i / 26 * TAU]], .014, { even: true, seg: 2 }) } return S },
  }
}
/** Wide trousers for a woman: close at the waist, with a crease down the front. The rest as straightTrousers() of de-officers.js. */
export const slacks = ({ m = 'panel', shoe = 'frame', fat = .03, hem = .1 } = {}) => {
  const T = straightTrousers({ m, shoe, fat, hem }), g = y => lerp(.81, .99, ease(-y, .02, .75)), line = (k, S, y1, y0) => pen(k, S, [[y1, .04], [(y1 + y0) / 2, .02], [y0, 0]], .014, { even: true })
  return { ...T, seat(k) { let S; flex(k, ([x, y, z]) => [x * g(y), y, z * g(y)], () => { S = T.seat(k) }); return S }, thigh(k, a, s) { const S = T.thigh(k, a, s); line(k, S, .05, -a); return S }, shin(k, b, s) { const S = T.shin(k, b, s); line(k, S, 0, -b); return S } }
}
/**
 * A woman's hair, parted in the middle and drawn back smoothly over the tops of the ears into a knot in the nape, on a head that herFace(k) drew before. In the frame of head(k). m: its slot, tone: how dark it is, sheen: the same for the strands that shine, knot: how big the knot is, skin: the slot of the parting.
 */
export function knottedHair(k, { m = 'frame', tone = .6, sheen = .42, by = 'glow', knot = 1, n = 30, id = 70, skin = 'accent' } = {}) {
  cm(k, () => {
    const line = shortHair(k, { m, tone, id, cut: a => .25 * bell(a / .4) + 1.9 * bell((a - 1.24) / .2) + .8 * bell((a - PI) / .5) }), far = headRay(k, 6), C = [0, 14.6, -1.8], side = 1.4, on = (b, e, d = 0) => { const o = [Math.sin(b), Math.cos(b) * Math.sin(e), Math.cos(b) * Math.cos(e)], r = far(C, o) + d; return C.map((c, i) => c + o[i] * r) }
    const L = Array.from({ length: 19 }, (_, i) => { const b = Math.abs(i - 9) / 9 * side; let e = .1, f = PI + .7; while (e < 1.5 && line(on(b, e)) < .1) e += .03; while (f > PI - .7 && line(on(b, f)) < .4) f -= .03; return [e, f] }), edge = (q, j) => { const t = clamp(q, 0, 1) * 18, i = Math.min(17, Math.floor(t)); return lerp(L[i][j], L[i + 1][j], t - i) }
    const at = (p, q) => { const b = (q * 2 - 1) * side, e = lerp(edge(q, 0), edge(q, 1), p), up = Math.max(0, Math.sin(e)), rim = Math.min(1, p / .16) ** .8 * Math.min(1, (1 - p) / .2) * Math.min(1, (1 - Math.abs(q * 2 - 1)) / .1) ** .6, part = bell(b / .05) * (1 - ease(e, 1.5, 2)); return on(b, e, .05 + (.85 + .7 * up - .7 * part) * rim) }
    toned(k, { [m]: [m, tone], [by]: [m, sheen] }, () => {
      surf(k, at, { m, ps: 16, qs: n, id, turn: true, slot: (i, j) => SLOTS.indexOf(hash(j * 3 + 1) > .62 && i > 2 && i < 12 ? by : m) })
      // the knot: a flat round coil that lies in the nape
      const r = far(C, unit([0, -.5, -1])), K = [0, C[1] - .447 * r, C[2] - .894 * r - 1.3 * knot]
      surf(k, (p, q) => { const a = p * PI, c = q * TAU, w = 1 + .07 * Math.sin(c * 2 + p * 9); return [K[0] + Math.sin(a) * Math.cos(c) * 3.7 * knot * w, K[1] + Math.sin(a) * Math.sin(c) * 3.2 * knot * w, K[2] - Math.cos(a) * 2.5 * knot] }, { m, ps: 9, qs: 16, id: id + 1, slot: (i, j) => SLOTS.indexOf((i + j) % 5 === 0 ? by : m) })
      k.knot = K
    })
    const K = k.knot; delete k.knot
    // the parting, then the strands: from it over the side of the head back to the knot, and around the knot
    const along = (P, w, slot, up = .06) => { k.piece = id - 1; ribbon(k, P.map(([p, o]) => [p.map((c, x) => c + o[x] * up), o]), w, .001, { m: slot }) }, curve = (P, t) => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
    along(Array.from({ length: 9 }, (_, i) => { const g = at(.015 + .4 * i / 8, .5); return [g, unit(sub(g, C))] }), .32, skin, .1)
    toned(k, { [m]: [m, tone] }, () => { for (let i = 0; i < 46; i++) { const q = .07 + .86 * (i + .5 * hash(i)) / 46, l = .01 + .03 * hash(i * 3 + 1) ** 2, b = (q * 2 - 1) * side, e = edge(q, 0), to = Math.sign(q - .5) * .05; if (Math.abs(q - .5) > .012) along([[b - to, e - l], [b - to * .4, e + .03], [b, e + .12]].map(([x, y], j) => { const g = on(x, y, j * .1); return [g, unit(sub(g, C))] }), .14 + .2 * hash(i * 7), m, .05) } })
    for (const s of [1, -1]) for (let i = 0; i < 7; i++) { const t = i / 6, P = [[.04 + .03 * t, .02 + .42 * t], [.3, .08 + .44 * t], [.6, .24 + .4 * t], [.78 - .14 * t, .5 + .22 * t], [.5 - .12 * t, .8 + .05 * t], [.14, .95]]; along(Array.from({ length: 13 }, (_, j) => { const [b, p] = curve(P, j / 12), g = at(clamp(p, .02, .97), clamp(.5 + s * b / 2, .03, .97)); return [g, unit(sub(g, C))] }), .12, 'ink') }
    for (let i = 0; i < 3; i++) along(Array.from({ length: 10 }, (_, j) => { const c = j / 9 * 4.2 + i * 2.1, a = PI * (.16 + .13 * i + .02 * j), o = [Math.sin(a) * Math.cos(c), Math.sin(a) * Math.sin(c), -Math.cos(a)]; return [[K[0] + o[0] * 3.8 * knot, K[1] + o[1] * 3.3 * knot, K[2] + o[2] * 2.55 * knot], unit([o[0], o[1], o[2] * 1.3])] }), .12, 'ink')
  })
}
/** A soft rucksack of canvas as walkers and shepherds had: one bag, a lid closed with two leather straps. In the frame of rucksack() of de-jaeger.js: y 0 its top at the back of the man, z away from him. m: canvas, web: leather, metal: buckles, w and h: its size in centimetres. Its shoulder straps: packStraps(). */
export function softPack(k, { m = 'rubber', web = 'frame', metal = 'metal', w = 32, h = 34 } = {}) {
  const S = cloth(k, [[0, 4, w * .2, 2.4, 3.8, 2.3], [1.4, 5, w * .36, 4.6, 4.8, 2.3], [h * .2, 6.4, w * .44, 6.6, 6.2, 2.4], [h * .5, 7.6, w * .49, 8.4, 7.4, 2.5], [h * .76, 8.6, w * .5, 9.6, 8.2, 2.5], [h * .93, 8.2, w * .44, 8, 7.2, 2.4], [h, 7.4, w * .3, 4.6, 4.2, 2.2]], { m, n: 24, seg: 2, folds: [[-h * .74, .9, .8, 3, .7, 2.6, 0], [-h * .78, -.7, .8, -3, .7, 2.6, 0], [-h * .84, .1, .7, 1, .5, 2, 0], [-h * .6, 1.7, .7, 2, .5, 2.4, 0], [-h * .6, -1.7, .7, -2, .5, 2.4, 0]] })
  const N = 14, M = 8, low = .56, P = (y, v, d) => S(S.to(y), v, d), lid = (t, q, d = 0) => P(Math.min(-.02, -h * (low + .03 * Math.cos(q * 5)) * t), q * (1.3 - .1 * t), (t > .97 ? .7 : 1) + .25 * Math.sin(q * 9 + 1) * t + d)
  surf(k, (p, q) => lid(p, q * 2 - 1), { m, ps: M, qs: N, id: 74 }); surf(k, (p, q) => lid(1, q * 2 - 1, -.75 * p), { m, ps: 1, qs: N, id: 74 })
  for (const q of [-.5, .5]) {
    ribbon(k, [[.26, 1.4], [.4, 1.5], [low - .02, 1.6], [low + .05, 1.2], [.68, .7], [.78, .5]].map(([t, d]) => [P(-h * t, q * .98, d + .25), S.normal(S.to(-h * t), q)]), 2.1, .35, { m: web })
    const y = -h * (low - .06), n = S.normal(S.to(y), q); k.at(...P(y, q * .98, 1.95), () => pale(k, () => { for (const s of [1, -1]) { k.at(0, s * 1.3, 0, () => k.box(3.2, .55, .5, { m: metal, b: 0 })); k.at(s * 1.35, 0, 0, () => k.box(.55, 2.7, .5, { m: metal, b: 0 })) } }), [-Math.atan2(n[1], Math.hypot(n[0], n[2])), Math.atan2(n[0], n[2]), 0])
  }
  return S
}
/** The shoulder straps of softPack() on the trunk S: from its top over the shoulders, down the front and under the arms to its lower corners. top, low: where they meet it at the back. pull: [side, y, far], where a hand draws the strap of one side (1 left, -1 right) away from the chest. Gives that place back. */
export function packStraps(k, S, { m = 'frame', top = 1.78, low = .3, v = .86, w = 3.4, pull = [1, 1.5, 0] } = {}) {
  const Q = [[top, PI - .12], [2.1, 2.5], [2.27, 1.42], [2.02, v + .06], [1.56, v], [1.06, v + .1], [.72, 1.25], [low + .16, 1.9], [low, 2.5]], at = t => { const i = Math.min(Q.length - 2, Math.floor(t)), f = t - i, [a, b, c, d] = [-1, 0, 1, 2].map(j => Q[clamp(i + j, 0, Q.length - 1)]); return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  for (const s of [1, -1]) cm(k, () => ribbon(k, Array.from({ length: 33 }, (_, i) => { const t = i / 4, [y, a] = at(t), u = S.to(y), far = .075 + (s === pull[0] && t > 2.2 ? pull[2] * bell((y - pull[1]) / .42) : 0); return [S(u, a * s, far).map(c => c / CM), S.normal(u, a * s)] }), w, .4, { m }))
  return S(S.to(pull[1]), v * pull[0], .075 + pull[2])
}
/** A roll of white gauze, drawn in the fist around [0, 0, 0] along y: its loose end hangs down in front. In centimetres. */
export function gauze(k, { m = 'trim', fold = 'main' } = {}) {
  const r = 2.7; k.at(0, 2.6, 0, () => { k.lathe([[0, -3.8], [r - .25, -3.8], [r, -3.5], [r, 3.5], [r - .25, 3.8], [.7, 3.8], [.6, 3.4], [0, 3.4]], { n: 18, m }); k.tube(Array.from({ length: 24 }, (_, i) => { const a = i / 23 * 4 * PI, q = lerp(.9, r - .4, i / 23); return [Math.sin(a) * q, 3.83, Math.cos(a) * q] }), .07, { m: fold, n: 3, step: 1 }) })
  const P = [[-1.8, 2.6, 2.1], [-2.8, 2.5, 1.1], [-3.9, 1.7, .9], [-4.5, -1.5, 1.4], [-4.2, -6, 2.4], [-4.7, -10.5, 1.7], [-4.2, -15, 1], [-4.6, -19, 1.7]]; ribbon(k, P.map((p, i) => [p, unit([-1, i < 3 ? .6 : 0, .3 + .5 * Math.sin(i * 1.4)])]), 6.2, .2, { m, under: true })
}
/** A white square with the red cross, sewn on the breast of the trunk S, as a nurse of the bands wore it. w: its width in centimetres. */
export const crossPatch = (k, S, { y = 1.3, v = .37, white = 'trim', red = 'glass', w = 10.5 } = {}) => { const B = sewn(k, S, y, v), h = w / 2; B.area([[-h, -h], [h, -h], [h, h], [-h, h]], white, .1); const L = [-1, -.6, -.2, .2, .6, 1].map(t => t * h * .7); B.stroke(L.map(t => [0, t]), w * .27, red, .45); B.stroke(L.map(t => [t, 0]), w * .27, red, .46); B.stroke([[-h, -h], [h, -h], [h, h], [-h, h], [-h, -h]], .22, 'ink', .14) }
// The nurse of a band in the Val Grande, Ossola, late winter 1945, on the path up to the next hut: her dark hair in a knot, a dark knitted blouse with short sleeves over a white one, the red cross on a white square on her left breast, wide dark woollen trousers over laced boots, a rucksack with her dressings; her right hand on its strap, in her left a roll of gauze. She has no weapon.
const CLIMB = { ...WOMAN, hip: [.5, 5.02], waist: 5.92, foot: [.46, 1.3, -1.25], bow: .17, chest: .04 }
models['it-inf-partisan-medic'] = {
  family: 'it-partisans', real: true,
  paint: { main: '#39404c', panel: '#4b4642', trim: '#dcd6c6', frame: '#5d3d2a', metal: '#3b3330', rubber: '#857a5b', glow: '#ffffff', accent: '#d3a27e', ink: '#15120f', glass: '#a82a2f' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.88, 1.5, .72], rot: [0, 0, 0], right: [-1, -.55, -.2], free: true }, bones: CLIMB, look: .16,
    gun: { len: 20, trigger: false, grip: { at: [0, 0, 0], bar: [.1, 1, .05], back: [-.5, .1, .85], thick: 1.4 }, muzzle: 0, draw() {} },
    left: { at: [.62, .5, 1.55], rot: [.1, -.2, -.05], draw: k => cm(k, () => gauze(k)), grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [1, .1, .2], thick: 2.7, pole: [1, -1, -.4] }, swing: .03 },
    coat: blouse({ badge: (k, S) => crossPatch(k, S) }), legs: slacks({ shoe: 'metal' }),
    head(k) { k.at(0, 0, 0, () => { toned(k, { frame: ['frame', .8] }, () => herFace(k)); knottedHair(k) }, [0, 0, 0], [.95, .98, .96]) },
    back(k, S) { rest(k, S, 1.86, PI, () => softPack(k), { w: 32, h: 34, off: .6 }) },
    chest(k, S) { packStraps(k, S, { pull: [-1, 1.5, .13] }) },
  }),
}
