// Soviet submachine gunners: whole companies armed with the PPSh.
import { around, BELT, button, cloth, cm, face, gear, guns, hang, helmets, lay, pen, ribbon, skirt, soldier, surf, trunk } from './people.js'
import { cover } from '../../beasts.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { fieldFace, flat } from './us-dress.js'
import { belt, grenadeBag, drumPouch, sharovary, slungIn, ssh40, tunic43 } from './su-dress.js'

export const models = {}
const PI = Math.PI
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const smooth = (V, t) => { const s = Math.max(0, Math.min(1, t)) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }

/**
 * The PPSh-41 with its sling where it really runs: from the loop under the butt along the left side of the gun, beside the drum, to the loop at the left of the barrel cover. Its weight pulls it down, so each pose has its own way.
 * way: places [x, y, z] of the sling between its two ends, in the centimetres of the gun. flat: the side its flat face looks to. slot: its colour.
 */
export const ppsh = (way, { slot = 'trim', flat = [1, 0, 0] } = {}) => ({ ...guns.ppsh41, draw(k, o) {
  guns.ppsh41.draw(k, { ...o, strap: null })
  const V = [[1.2, -13.9, -22], ...way, [3.1, -1.1, 26.5]], N = 26, at = t => smooth(V, t); ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const t = i / N, d = unit(sub(at(t + .01), at(t - .01))), g = flat[0] * d[0] + flat[1] * d[1] + flat[2] * d[2]; return [at(t), unit(flat.map((x, j) => x - d[j] * g))] }), 2.6, .4, { m: slot, under: true })
  // the two loops of wire
  k.tube([[2, .2, 25.2], [3.2, .2, 25.3], [3.4, -2.3, 26.2], [2, -2.3, 26.6]], .28, { m: 'metal', n: 4, step: 2 }); k.at(0, -13.4, -22, () => k.box(2.4, 1.2, 4.4, { m: 'metal', b: .2 })); k.tube([[1.1, -13.6, -23.4], [1.5, -14.8, -23.4], [1.5, -14.8, -20.6], [1.1, -13.6, -20.6]], .28, { m: 'metal', n: 4, step: 2 })
} })
/** The stick grenade of 1933 in its sleeve of steel, RGD-33: a can with slanting grooves, a slide on its foot, a thick handle with three rings; all of it in one paint. In centimetres, the can above 0. */
export const rgd33 = (k, { m = 'rubber' } = {}) => {
  k.lathe([[0, 0], [2.2, 0], [2.7, .3], [2.7, 7.4], [2.35, 8.1], [1.6, 8.1], [1.5, 8.3], [0, 8.3]], { n: 14, m, hi: [3] }); k.lathe([[0, -10.8], [1.35, -10.8], [1.6, -10.5], [1.6, -5.4], [1.72, -5.1], [1.6, -4.8], [1.6, -3.9], [1.72, -3.6], [1.6, -3.3], [1.6, -2.4], [1.72, -2.1], [1.6, -1.8], [1.5, -.5], [1.75, 0]], { n: 11, m })
  // the grooves of the sleeve, a cross of thin lines; the slide
  k.one(() => { for (const e of [1, -1]) for (let i = 0; i < 7; i++) k.tube([0, 1, 2, 3, 4].map(j => { const a = i / 7 * 2 * PI + e * j * .36; return [Math.sin(a) * 2.68, .9 + j * 1.5, Math.cos(a) * 2.68] }), .09, { m: 'ink', n: 3, step: 1 }) }); k.at(0, 1.1, 2.7, () => k.box(1.7, 1.2, .5, { m, b: .1 }))
}

// A private of a company of submachine gunners in a rifle regiment, Belarus, summer 1944, on the march to the next village: the plain round helmet, a sun-bleached tunic with a standing collar and shoulder boards edged in raspberry red, wide trousers in black boots, a brown leather belt with a round drum pouch, spade and water bottle, the tent cape rolled over the left shoulder, and the PPSh-41 with its drum across the breast.
models['su-inf-smg-regular'] = {
  family: 'su-submachine-gunners', real: true,
  paint: { main: '#9c8d61', panel: '#6f6b48', trim: '#86142a', frame: '#643e29', metal: '#34322e', rubber: '#4b5139', glow: '#86102a', accent: '#d8a581', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.66, .61, 1.0], rot: [-.43, .97, .09], right: [-.56, -.55, -.61], left: [.62, -.65, -.44] }, bones: { foot: [.56, .95, -.7], bow: .05 }, look: .02,
    gun: slungIn({ ...ppsh([[2.6, -17.6, -15], [5.4, -17.8, -6], [8.4, -13.6, 2.5], [10.4, -6.8, 9.8], [7.6, -2.6, 17.8]], { slot: 'panel' }), grip: { ...guns.ppsh41.grip, bar: [.16, .89, .43], back: [-.91, .3, -.28], fixed: true }, grip2: { ...guns.ppsh41.grip2, bar: [.11, .25, .96], back: [-.44, -.85, .27], fixed: true } }, 'panel'), coat: tunic43({ edge: 'trim', stud: 'panel' }), legs: sharovary(),
    head(k) { fieldFace(k, { who: 'd', stubble: .9 }); helmets.ssh40(k, { web: 'panel', id: 72 }) },
    belt(k, S) {
      gear.belt(k, S, { m: 'frame', w: 4.4, buckle: 'prong' }); hang(k, S, BELT - .1, around(S, BELT, .16), () => gear.drumPouch(k, { m: 'panel', web: 'frame' }), { off: .6 })
      hang(k, S, BELT - .05, around(S, BELT, -.33), () => gear.spade(k, { m: 'panel' }), { off: .6 }); hang(k, S, BELT - .1, around(S, BELT, .38), () => gear.flask(k, { m: 'panel', cap: 'metal' }), { off: .6 })
    },
    chest: (k, S) => gear.capeRoll(k, S, { m: 'panel', tie: 'frame' }),
  }),
}

// ================================================================ the quilted jacket
const plain = S => S
/**
 * The quilted jacket, telogreika, after museum pieces: wadding sewn in upright rolls that run out flat at the shoulder; the left half buttons over the right one, five buttons in loops of cloth, one more at the small standing collar; low at both sides a plain pocket sewn on, its upper edge a little aslant; a plain band at the wrist, a seam down the middle of the back.
 * m: its cloth, stud: the buttons, long: how far it reaches below the belt, pockets: where they begin and end to his left and to his right, over(k, S): what else lies on the breast, shape(S): lays the cloth S of its skirt over bent legs (kneeling() in su-partisans.js has one).
 */
export const quiltedJacket = ({ m = 'main', stud = 'frame', long = 1.12, fat = .1, pockets = [[.4, 1.28], [.4, 1.28]], shape = plain, over } = {}) => {
  const still = { one() {}, held: true }
  // n rolls around the cloth S, h high; fade(y): how much of them is left at this height. In each seam lies its own shade, no line of the pen.
  const quilt = (k, rows, n, h, { id, folds, fade = () => 1, seg = 1.2, shape: bend = S => S }) => {
    const S = bend(cloth(still, rows, { m, n: 20, seg: 1.4, folds })), at = (u, v) => S(u, v, .004 + h * fade(S.y(u)) * Math.abs(Math.cos(v * n / 2)) ** .6), Q = Array.from({ length: n * 3 + 1 }, (_, i) => (i === n * 3 ? 1 : i ? (Math.floor(i / 3) + [.28, .5, .72][i % 3]) / n : 0))
    surf(k, (p, q) => at(p * S.n, q * 2 * PI), { m, ink: (p, q) => S.normal(p * S.n, q * 2 * PI), ps: Math.round(S.n * seg), qs: Q, id })
    for (let i = 0; i < n; i++) surf(k, (p, q) => { const u = p * S.n, f = soft(.35, 1, fade(S.y(u))); return S(u, (i + .5) / n * 2 * PI + (q - .5) * (.022 + .008 * Math.sin(i * 5 + p * 19)) * f, .004 + .016 * f) }, { m, flat: [.35, -.9, -.25], ink: p => S.normal(p * S.n, (i + .5) / n * 2 * PI), ps: 9, qs: 1, id })
    return Object.assign((u, v, d = 0) => S(u, v, d + h * .8 * fade(S.y(u))), S, { out: undefined })
  }
  // the belt draws the wadding in
  const T = y => soft(2.24, 1.96, y) * (.2 + .8 * soft(.14, .45, y)), L = y => .2 + .8 * soft(-.16, -.4, y)
  return {
    upper: (k, a, s) => quilt(k, [[-.29, 0, .14, .15, .15], [-.2, 0, .3, .31, .31], [0, 0, .4, .43, .43], [.45, 0, .41, .45, .43], [1.1, 0, .39, .41, .4], [a, .03, .38, .4, .39], [a + .16, .05, .31, .31, .31], [a + .25, .05, .1, .1, .1]], 8, .05, { id: s > 0 ? 61 : 62, fade: y => soft(.16, -.14, y) * (1 - .75 * soft(-a + .25, -a - .05, y)), folds: [[-a + .5, PI - .15, 2.1, .2, .05, .12, .6], [-a + .16, PI, 2.3, .06, .07, .11, .6]] }),
    fore(k, b, s) {
      const id = s > 0 ? 61 : 62, S = quilt(k, [[-.35, .03, .06, .06, .06], [-.31, .03, .22, .22, .22], [-.18, .04, .34, .36, .33], [.06, .03, .38, .41, .38], [.5, 0, .36, .375, .37], [1.0, 0, .32, .32, .32], [b - .02, 0, .28, .28, .28], [b + .04, 0, .235, .235, .235]], 8, .045, { id, fade: y => (.25 + .75 * soft(.1, -.25, y)) * soft(-b + .2, -b + .34, y), folds: [[-.16, PI, 2.3, -.06, .07, .1, .6], [-.5, PI + .15, 2.0, -.2, .05, .11, .5]] })
      // the plain band at the wrist with the dark of its inside, and its tab
      cloth(k, [[b - .3, 0, .325, .325, .325], [b - .27, 0, .342, .342, .342], [b + .03, 0, .305, .305, .305], [b + .07, 0, .26, .26, .26]], { m, n: 18, seg: 1 }); return S
    },
    torso(k) {
      const S = quilt(k, trunk(fat), 17, .052, { id: 65, fade: T })
      // the collar stands a hand's breadth high, its two ends meet over the button
      const at = (p, q, d) => { const a = lerp(.05, 2 * PI - .05, q), c = Math.cos(a), r = lerp(.56, .49, p) + d; return [Math.sin(a) * r, lerp(2.12, 2.5, p) - lerp(.1, .14, p) * c, -.01 + c * (r - .02)] }; k.one(() => { surf(k, (p, q) => at(p, q, .05), { m, ps: 2, qs: 22 }); surf(k, (p, q) => at(1, q, .05 - .09 * p), { m, ps: 1, qs: 22 }); surf(k, (p, q) => at(1 - p, q, -.04), { m, ps: 2, qs: 22 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, .05 - .09 * r), { m, ps: 2, qs: 1, turn: q === 1 }) })
      front(k, S, 2.12, 0); for (const y of [2.02, 1.56, 1.1, .64, .2]) { button(k, S, y, -.03, { m: stud, r: 1.05, d: .03 }); lay(k, S, y, -.11, () => k.box(3.2, .9, .35, { m, b: .1 }), { off: .7 }) } seamBack(k, S, 2.05, 0); over?.(k, S); return S
    },
    pelvis(k) {
      const S = quilt(k, skirt(long, .1, fat), 17, .052, { id: 65, fade: L, seg: shape === plain ? 1 : 2.2, shape }); front(k, S, -.12, -long + .03); seamBack(k, S, -.1, -long + .03)
      for (const e of pockets ? [1, -1] : []) { const [v0, v1] = pockets[e > 0 ? 0 : 1], a = S.to(-.3), b = S.to(-long + .1), v = t => e * lerp(v0, v1, t); cover(k, S, { u: [q => lerp(a, b, .16 * (e > 0 ? q : 1 - q)), b], v: e > 0 ? [v0, v1] : [-v1, -v0], h: .05, m, b: .02, na: 5, nb: 9, sink: .05, worn: false }); pen(k, S, [[-.38, v(.05)], [-.44, v(.5)], [-.49, v(.95)]], .014, { even: true, d: .06 }) } return S
    },
  }
  // the half that lies on top, its edge at his right
  function front(k, S, y1, y0) { if (shape !== plain && y1 < 0) return; flat(k, S, [[y1, -.17], [y1, .1], [y0, .1], [y0, -.17]], { m, h: .02 }); pen(k, S, [[y1, -.172], [(y1 + y0) / 2, -.172], [y0, -.172]], .026, { even: true, d: .02 }) }
  function seamBack(k, S, y1, y0) { pen(k, S, [[y1, PI], [(y1 + y0) / 2, PI], [y0, PI]], .024, { even: true, d: -.03 }) }
}

// ================================================================ the steel breastplate
const rows = (R, y) => { let i = 0; while (i < R.length - 2 && y < R[i + 1][0]) i++; const a = R[i], b = R[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.map((x, j) => lerp(x, b[j], t * t * (3 - 2 * t) * .4 + t * .6)) }
/**
 * The steel breastplate SN-42, in chest(k, S) of a man with quiltedJacket() or another thick coat: a plate from the neck to the belt, on his left with a lug that hooks over the shoulder, on his right cut away for the butt; under it a shorter round plate for the belly, hung on two straps, the joint covered by a band of canvas; a thick roll of canvas in the cut for the neck; canvas straps across the open back with a steel hook at his right side.
 * m: the painted steel, web: the canvas, bow: how far the man bends forward (bones.bow), so that the lower plate hangs free of his coat.
 */
export function plateSN42(k, S, { m = 'rubber', web = 'panel', steel = 'metal', bow = .12, id = 95 } = {}) {
  // [height, how far around to his right, to his left] of its two sides
  const V = [[2.2, .6, .7], [2.0, .66, .74], [1.8, .72, .8], [1.6, .82, .86], [1.4, .98, .98], [1.2, 1.16, 1.12], [1.0, 1.28, 1.26], [.7, 1.36, 1.34], [.3, 1.36, 1.34], [-.12, 1.28, 1.26]], off = (t, y = 1) => .135 + .04 * t * t + .1 * soft(.5, 0, y)
  const on = (y, v, d) => { const u = S.to(y), n = S.normal(u, v); return S(u, v).map((x, i) => x + n[i] * d) }, top = t => t < 0 ? 1.97 + .22 * soft(0, 1, -t) : 1.97 + .2 * soft(0, .9, t)
  const at = (p, q, d = 0) => { const t = q * 2 - 1, y = lerp(top(t), -.1, p), [, r, l] = rows(V, y); return on(y, t < 0 ? t * r : t * l, off(t, y) + d) }
  // the lug over the shoulder
  const L = [[1.86, .7, .1], [2.06, .98, .12], [2.19, 1.35, .13], [2.22, 1.7, .13], [2.13, 2.1, .11]], lug = (p, q, d = 0) => { const s = p * (L.length - 1), i = Math.min(L.length - 2, Math.floor(s)), f = s - i, P = j => { const [y, v, e] = L[clamp(j, 0, L.length - 1)]; return on(y, v, e) }, c = P(i).map((x, j) => lerp(x, P(i + 1)[j], f)), a = P(i), b = P(i + 1), g = unit(sub(b, a)), [y, v] = L[i].map((x, j) => lerp(x, L[i + 1][j], f)), n = S.normal(S.to(y), v), w = unit(cross(n, g)), h = lerp(.26, .17, p) * (p > .92 ? 1 - (p - .92) * 5 : 1); return c.map((x, j) => x + w[j] * (q - .5) * 2 * h + n[j] * (d - .03 * (q * 2 - 1) ** 2)) }
  const shell = (f, ps, qs, thick = .035) => { surf(k, (p, q) => f(p, q, 0), { m, ps, qs, id }); surf(k, (p, q) => f(p, q, -thick), { m, ps: 6, qs: 10, id, turn: true, dim: .6 }); for (const [g, turn] of [[(p, q) => f(0, q, -thick * p), true], [(p, q) => f(1, q, -thick * p), false]]) surf(k, g, { m, ps: 1, qs, id, turn }); for (const [g, turn] of [[(p, q) => f(p, 0, -thick * q), true], [(p, q) => f(p, 1, -thick * q), false]]) surf(k, g, { m, ps, qs: 1, id, turn }) }
  shell(at, 16, 22); shell(lug, 10, 5)
  // the plate for the belly, a half round one; its upper edge lies behind the big plate
  const low = (p, q, d = 0) => { p = Math.sin(p * PI / 2); const y = -.06 - 1.2 * p, t = q * 2 - 1, w = 1.05 * Math.sqrt(Math.max(0, 1 - Math.max(0, p * 1.04 - .04) ** 2.5)), x = t * w, z = lerp(1.0, 1.2, soft(0, .8, p)) - y * Math.tan(bow) - .33 * Math.abs(x / 1.05) ** 2.4; return [x, y, z + d] }; const wasId = id
  surf(k, (p, q) => low(p, q), { m, ps: 14, qs: 16, id: wasId + 1 }); surf(k, (p, q) => low(p, q, -.035), { m, ps: 6, qs: 10, id: wasId + 1, turn: true, dim: .6 }); for (const e of [0, 1]) surf(k, (p, q) => low(p, e, -.035 * q), { m, ps: 14, qs: 1, id: wasId + 1, turn: e === 0 })
  // the band of canvas over the joint, sewn at its ends
  surf(k, (p, q) => { const t = q * 2 - 1, a = at(.965, q, .02), b = low(.19, .5 + t * .485, .03), c = [a, [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5), Math.max(a[2], b[2]) - .01], b]; return [0, 1, 2].map(j => (1 - p) ** 2 * c[0][j] + 2 * p * (1 - p) * c[1][j] + p * p * c[2][j]) }, { m: web, ps: 5, qs: 18, id: id + 2 })
  // the rivets of the lining: two pairs and one between them
  for (const [y, v] of [[1.42, .36], [1.42, .5], [1.42, -.36], [1.42, -.5], [1.24, -.02], [1.9, .8]]) { const p = on(y, v, off(v / 1.1, y)), n = S.normal(S.to(y), v), r = Math.atan2(n[0], n[2]); k.at(...p, () => k.lathe([[.034, 0], [.028, .018], [0, .024]], { axis: 'z', n: 8, m }), [-Math.asin(clamp(n[1], -1, 1)), r, 0]) }
  // the roll of canvas around the neck
  const N = 22, roll = Array.from({ length: N + 1 }, (_, i) => { const t = i / N * 2 - 1, y = top(t) + .05 + .06 * Math.abs(t), [, r, l] = rows(V, y); return on(y, t < 0 ? t * r * 1.12 : t * l * 1.16, .08) }); k.piece = id + 3; k.tube(roll, .1, { m: web, n: 9, step: 1 })
  // the straps: from the lug down across the back to the hook at his right side, and one around the waist
  const web2 = (P, w = .26, d = .05) => { const n = (P.length - 1) * 5; k.one(() => surf(k, (p, q) => { const s = p * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], e = P[i + 2] ?? c, C = z => [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * z + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * z * z + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * z ** 3)), [y, v] = C(f), [y1, v1] = C(f + .02), [y0, v0] = C(f - .02), g = unit(sub(on(y1, v1, d), on(y0, v0, d))), nn = S.normal(S.to(y), v), o = unit(cross(nn, g)); return on(y, v, d).map((x, j) => x + o[j] * (q - .5) * w) }, { m: web, ps: n, qs: 2 })) }
  web2([[2.15, 2.0], [1.9, 2.42], [1.45, 2.85], [.95, 3.45], [.62, 4.1], [.5, 4.72], [.5, 5.02]]); web2([[.42, 1.26], [.36, 1.8], [.32, 2.6], [.34, 3.4], [.42, 4.2], [.5, 4.72]], .22, .07)
  const h = on(.5, -1.42, .12), hn = S.normal(S.to(.5), -1.42); k.at(...h, () => { k.box(.34, .2, .05, { m: steel, b: .01 }); k.at(.12, 0, .03, () => k.box(.08, .3, .05, { m: steel, b: .01 })) }, [0, Math.atan2(hn[0], hn[2]), 0])
}
/** A jacket without its sleeves, torn off at the shoulder: the sleeves of another coat come out of it. A: the jacket, B: the coat under it, m: the slot of the jacket, wool: that of the wadding at the torn edge. */
const sleeveless = (A, B, { m = 'main', wool = 'panel' } = {}) => ({ ...A, fore: B.fore, upper(k, a, s, bent) {
  const S = B.upper(k, a, s, bent), rag = v => .03 * Math.sin(v * 3 + s) + .018 * Math.sin(v * 10 + 2) + .01 * Math.sin(v * 23), on = (y, v, d) => { const u = S.to(y), n = S.normal(u, v); return S(u, v).map((x, i) => x + n[i] * d) }, end = v => -.14 + rag(v)
  surf(k, (p, q) => { const v = q * 2 * PI, y = lerp(.27, end(v), p); return on(y, v, .02 + .085 * soft(0, .5, p)) }, { m, ps: 5, qs: 40, id: s > 0 ? 61 : 62 }); surf(k, (p, q) => { const v = q * 2 * PI; return on(end(v) - .03 * p, v, .105 - .095 * p) }, { m: wool, ps: 1, qs: 40 }); return S
} })

// A sapper of an assault engineer brigade, before Smolensk, August 1943: the steel breastplate SN-42 over a quilted jacket whose sleeves he has torn off, so that it only softens the blows; under it the tunic, wide breeches, high boots, helmet. He steps forward beside a wall, the submachine gun upright in his right fist, a stick grenade ready in his left.
models['su-inf-shock-trooper-sn42'] = {
  family: 'su-submachine-gunners', real: true,
  paint: { main: '#7f7a57', panel: '#a59468', trim: '#978a5f', frame: '#5f3b27', metal: '#34322e', rubber: '#565a3b', glow: '#7d1229', accent: '#d3a07c', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.5, .8, 1.0], rot: [-1.36, .12, .0], right: [-.6, -1, -.7], free: true }, bones: { hip: [.54, 5.12], waist: 6.02, foot: [.72, 1.3, -1.1], bow: .12, chest: .12 }, look: .1,
    gun: ppsh([[3.2, -18, -27], [4.8, -13.6, -27], [5.6, -10, -12], [5.4, -6.6, 6], [5.2, -3.4, 17.6]], { slot: 'panel' }), left: { at: [1.5, -.5, .95], rot: [.5, 0, -.1], draw: k => cm(k, () => rgd33(k)), grip: { at: [0, -.33, 0], bar: [0, 1, 0], back: [1, 0, .1], pole: [.6, -.6, -1], thick: 1.6 }, swing: .03 },
    coat: sleeveless(quiltedJacket({ pockets: [[.86, 1.56], [.9, 1.6]] }), tunic43({ m: 'trim' })), legs: sharovary({ m: 'trim' }),
    head(k) { face(k, { who: 'c', beard: .7 }); ssh40(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); drumPouch(k, S, { at: .31 }); grenadeBag(k, S, { at: -.34 }) },
    chest: (k, S) => plateSN42(k, S),
  }),
}
