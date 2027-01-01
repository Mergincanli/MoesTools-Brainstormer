// Soviet officers and political officers of 1941, before the shoulder boards came: rank on the collar, the red star of the commissars on the sleeves.
// Here too: the Nagant revolver, its holster, the peaked cap of 1935 and riding breeches with their boots, for every Soviet officer.
import { around, BELT, cm, face, gear, hand, pen, ribbon, soldier, surf } from './people.js'
import { fin, lerp } from '../../forms.js'
import { sewn } from './us-dress.js'
import { rest } from './de-dress.js'
import { breeches } from './de-officers.js'
import { star, tunic35 } from './su-dress.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const plate = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0]), block = (k, x, y, z, w, h, d, m, b = .2) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }))

/**
 * The Nagant revolver of 1895, 23.5 cm long, in centimetres around the bore, 0 the trigger: a round barrel with a high half round foresight, screwed into a solid frame; a drum for seven rounds with flutes in the window of the frame; the rod for the empty cases at its right below the barrel; behind the drum the deep closed back of the frame, the hammer with its spur; a round guard; a short, plump, bent grip with wood over its whole side and a small ring below. m: steel, wood: the grip.
 */
export const nagant = { len: 23.5, finger: [0, -5.6, .9], grip: { at: [0, -7.2, -6.3], bar: [0, .94, .345], thick: 1.55 }, grip2: { at: [0, 0, 0], thick: 1.3 }, muzzle: 14.4, draw(k, { m = 'metal', wood = 'frame' } = {}) {
  const turned = (prof, slot = m, n = 10) => k.lathe(prof, { axis: 'z', n, m: slot }), slab = (P, w, b = .16) => fin(k, P, w, { m, b }), tube = (P, r, n = 6) => k.tube(P, r, { m, n, step: 2 })
  // the barrel with its foresight, the block of the frame in front of the window, the rod with its knob
  turned([[0, 6.6], [.66, 6.6], [.62, 14.1], [.56, 14.4], [.36, 14.4], [.36, 13.4], [0, 13.4]]); slab([[11.6, .5], [13.6, .5], [13.4, 1.05], [12.9, 1.35], [12.2, 1.3]], .42, .06); k.at(0, 0, 0, () => turned([[0, 4.4], [.84, 4.4], [.84, 7], [.74, 7.2], [0, 7.2]], m, 12)); slab([[4.6, -.1], [7.1, -.1], [7.1, -1.75], [4.6, -1.75]], 1.35, .2)
  k.at(-.42, -1.42, 0, () => turned([[0, 6.8], [.26, 6.8], [.26, 8.9], [.46, 9], [.46, 10.2], [.3, 10.4], [0, 10.4]], m, 8))
  // the frame around the window: the post in front, the strap above, the floor; the back of it, closed, runs down into the grip
  slab([[4.9, .85], [4.9, -1.8], [4.3, -2.5], [3.95, -3.3], [3.5, -3.95], [2.3, -4.05], [2.3, -3], [2.9, -2.9], [2.9, .8], [2.3, 1.12], [4.2, 1.1]], 1.7); slab([[4.3, 1.12], [-1.6, 1.12], [-1.6, .72], [4.3, .72]], 1.15, .1); slab([[2.6, -3.0], [-1.6, -3.0], [-1.6, -4.05], [2.6, -4.05]], 1.5, .12)
  slab([[-1.1, .6], [-1.2, 1.15], [-2.6, 1.25], [-2.8, -.35], [-3.3, -1.75], [-4.05, -2.2], [-5.85, -2.3], [-6.4, -2.7], [-6.75, -4.2], [-7.3, -5.4], [-4.6, -6.2], [-3.95, -5.95], [-2.8, -5.75], [-1.7, -5], [-1.1, -4]], 2.0, .28); k.at(0, -1.17, 0, () => turned([[0, -2.1], [1.75, -2.1], [1.95, -1.9], [1.95, -1.35], [1.75, -1.2], [0, -1.2]], m, 14)); k.at(-1.5, -1.5, -1.7, () => k.box(.9, 1.7, 1.1, { m, b: .2 }))
  // the drum
  k.at(0, -1.17, 0, () => turned([[0, -1.1], [1.68, -1.1], [1.83, -.95], [1.83, 2.5], [1.66, 2.8], [0, 2.8]], m, 21)); k.one(() => { for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * 2 * PI; k.at(Math.sin(a) * 1.8, -1.17 + Math.cos(a) * 1.8, 1.5, () => k.plate([[-.3, -1.1], [-.2, -1.45], [.2, -1.45], [.3, -1.1], [.3, 1.2], [-.3, 1.2]], .07, { m: 'ink', b: 0 }), [0, 0, -a]) } })
  // the grip: the steel before and behind, the wood over both sides
  slab([[-4.5, -5.6], [-7.3, -5.3], [-8.05, -5.9], [-8.6, -7], [-9.05, -8.8], [-9.15, -10.4], [-8.7, -11.6], [-6.0, -11.75], [-5.7, -10.3], [-5.35, -8.8], [-4.7, -7]], 1.3, .2)
  const W = [[-4.75, -5.95, .55, .7], [-5.1, -6.0, 1.15, 1.12], [-5.8, -6.3, 1.5, 1.36], [-6.9, -6.78, 1.68, 1.5], [-8.8, -7.35, 1.62, 1.52], [-10.3, -7.55, 1.55, 1.45], [-11.2, -7.45, 1.35, 1.3], [-11.6, -7.4, 1.1, 1.05]], sq = x => Math.sign(x) * Math.abs(x) ** .72
  surf(k, (p, q) => { const i = Math.min(W.length - 2, Math.floor(p * (W.length - 1))), f = p * (W.length - 1) - i, [y, z, d, w] = W[i].map((x, j) => lerp(x, W[i + 1][j], f)), a = q * 2 * PI; return [sq(Math.sin(a)) * w, y - sq(Math.cos(a)) * d * .28, z + sq(Math.cos(a)) * d] }, { m: wood, ps: 7, qs: 14, id: 72 })
  surf(k, (p, q) => { const [y, z, d, w] = W.at(-1), a = q * 2 * PI; return [sq(Math.sin(a)) * w * (1 - p), y - sq(Math.cos(a)) * d * .28 * (1 - p) - .1 * p, z + sq(Math.cos(a)) * d * (1 - p)] }, { m: wood, ps: 1, qs: 14, id: 72 }); for (const s of [1, -1]) k.at(s * 1.5, -8.6, -7.3, () => k.lathe([[.42, 0], [.34, .12], [0, .14]], { axis: 'x', n: 8, m }), [0, s > 0 ? 0 : PI, 0])
  k.at(0, -12.05, -7.6, () => k.lathe([[.55, -.14], [.55, .14], [.3, .14], [.3, -.14]], { axis: 'x', n: 8, m }))
  // the hammer, the trigger in its guard
  slab([[-2.4, .7], [-2.9, .55], [-3.6, .1], [-4.9, .75], [-5.05, .5], [-4.1, -.5], [-3.6, -1], [-3.1, -1.6], [-2.6, -1.4]], .62, .1); tube([[0, -3.9, .5], [0, -4.8, .2], [0, -5.6, .15], [0, -6.6, .7]], .3, 6)
  tube([[0, -3.8, 3.3], [0, -4.9, 3.1], [0, -6.3, 2.35], [0, -7.2, 1.2], [0, -7.45, -.1], [0, -7.0, -1.5], [0, -5.9, -2.5], [0, -5.3, -2.9]], .3, 6)
} }
/** The holster of the Nagant on the belt: a deep brown leather case with a wide flap, strap and stud, on its front edge the narrow pocket for the cleaning rod. In centimetres from the belt. */
export const nagantHolster = (k, { m = 'frame', steel = 'metal' } = {}) => {
  for (const x of [-3.6, 3.2]) block(k, x, 5.4, 0, 2.6, 9, .8, m, .1)
  plate(k, [[-7.2, 1.2], [6.6, 1.2], [6.9, -6], [4.6, -13], [3.2, -21.5], [1.6, -23.4], [-2, -23.4], [-3.6, -21.6], [-5, -12], [-7.6, -6]], .4, 4.2, m, .9); plate(k, [[4.8, -1], [7.6, -1], [6.6, -13], [4.4, -19.5], [3.2, -19]], .9, 2.8, m, .7)
  plate(k, [[-7.7, 2.1], [7.1, 2.1], [7.5, -5.4], [5.4, -10], [1.8, -12.4], [-2.6, -12.2], [-6.4, -9.4], [-8.1, -5]], 4.4, .75, m, .3); block(k, -.4, 2.6, 0, 14.6, 1.6, 4.9, m, .5); block(k, -.4, -8.6, 5.1, 1.9, 7.4, .5, m, .1); k.at(-.4, -14.6, 5.0, () => k.lathe([[.8, 0], [.6, .5], [0, .6]], { axis: 'z', n: 7, m: steel }))
}
/**
 * The peaked cap of 1935: a wide soft crown of cloth, a band in the colour of the branch (raspberry: infantry) with a line of piping at its upper edge and one around the crown, a short square peak of black lacquer, a leather strap above it between two brass buttons, in front the red star. m: cloth, band, pipe: the colour, visor, brass, red: slots. In the frame of head(k), after face(k).
 */
export const cap35 = (k, { m = 'main', band = 'trim', pipe = band, visor = 'metal', leather = 'metal', brass = 'rubber', red = 'trim', id = 74 } = {}) => cm(k, () => {
  const Z = -.9, ro = (f, s, b) => a => { const c = Math.cos(a), t = c * c, e = c > 0 ? f : b; return lerp(s, e, t) }, B = ro(10.7, 9.4, 11.3), low = ro(18.3, 17.2, 15.2), top = ro(23.4, 21.9, 20.0), out = ro(14.3, 13.2, 13.9), rim = ro(26.4, 24.4, 22.6), put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], A = q => q * 2 * PI
  surf(k, (p, q) => { const a = A(q); return put(a, B(a) + .5 + .25 * p, lerp(low(a), top(a), p)) }, { m: band, ps: 1, qs: 28, turn: true, id }); surf(k, (p, q) => { const a = A(q); return put(a, (B(a) + .5) * (1 - .14 * p), low(a) + .4 * p) }, { m: 'ink', ps: 1, qs: 24 })
  // the crown: up and out from the band, over a round edge, the top slack
  surf(k, (p, q) => {
    const a = A(q), w = .22 * Math.sin(a * 5 + 1) + .14 * Math.sin(a * 9); if (p < .42) { const t = p / .42; return put(a, lerp(B(a) + .75, out(a), t ** .75) + w * t, lerp(top(a), rim(a) - .9, t ** 1.15)) }
    if (p < .6) { const t = (p - .42) / .18 * PI / 2; return put(a, out(a) + w - (1 - Math.cos(t)) * 1.0 + .25 * Math.sin(t * 2), rim(a) - .9 + Math.sin(t) * 1.2) } const t = (p - .6) / .4, r = (out(a) + w - 1.0) * (1 - t); return put(a, r, lerp(rim(a) + .3, 25.3, soft(0, 1, t)) - .55 * Math.sin(t * PI))
  }, { m, ps: [0, .14, .28, .42, .48, .54, .6, .72, .86, 1], qs: 32, turn: true, id: id + 1 })
  const line = (y, r, w = .26) => k.tube(Array.from({ length: 29 }, (_, i) => { const a = i / 28 * 2 * PI; return put(a, r(a), y(a)) }), w, { m: pipe, n: 5, step: 1 }); line(top, a => B(a) + .95); line(a => rim(a) - .9, a => out(a) + .22 * Math.sin(a * 5 + 1) + .14 * Math.sin(a * 9) + .1, .24)
  // the peak: short, bent down, its corners nearly square
  const leaf = (p, q, d) => { const g = (q * 2 - 1) * .98, e = (1 - Math.abs(q * 2 - 1) ** 3.2), b = put(g, B(g) + .7, 18.5 - .5 * (g / .98) ** 2); return [b[0] * (1 + .05 * p * e), b[1] - 3.9 * p * e - d, b[2] + 4.5 * p * e] }
  surf(k, (p, q) => leaf(p, q, 0), { m: visor, ps: 4, qs: 14 }); surf(k, (p, q) => leaf(p, q, .4), { m: 'ink', ps: 1, qs: 14, turn: true }); surf(k, (p, q) => leaf(1, q, .4 * p), { m: visor, ps: 1, qs: 14 })
  ribbon(k, Array.from({ length: 15 }, (_, i) => { const a = lerp(-1.24, 1.24, i / 14); return [put(a, B(a) + .85, 19.3 - .1 * Math.cos(a)), [Math.sin(a), 0, Math.cos(a)]] }), 1.25, .3, { m: leather }); for (const s of [1, -1]) k.at(...put(s * 1.26, B(1.26) + .8, 19.3), () => k.lathe([[.85, 0], [.7, .5], [0, .75]], { axis: 'z', n: 8, m: brass }), [0, s * 1.26, 0])
  k.at(0, 21.35, Z + B(0) + .85, () => { star(k, 2.35, brass, .3); k.at(0, 0, .2, () => star(k, 1.6, red, .3)) }, [-.06, 0, 0])
})
/** The cloth star of the political officers on the outside of both sleeves above the cuff, to August 1941: red with an edge of gold. Its hammer and sickle is left out. For fore(k, b, s) of a coat: S its surface, y: how high, v: where around the sleeve (an arm that is stretched out turns its outside up). */
export const sleeveStar = (k, S, s, y, { red = 'trim', gold = 'rubber', r = 2.9, v = PI / 2 } = {}) => { const B = sewn(k, S, y, v, { flip: s < 0, id: 93 }), P = q => Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, e = i % 2 ? q * .42 : q; return [Math.sin(a) * e, Math.cos(a) * e] }); B.area(P(r), gold, .3, { size: 1.1 }); B.area(P(r * .74), red, .5, { size: 1.1 }) }
/** Bars of rank on the tab of tunic35(), n of them: a block of red enamel with a narrow gilt rim, upright on the tab, from its front end on. tunic35({ tab: { more: at => bars(k, at, 2) } }), at: a place on the tab in centimetres. The tab itself lies a tone darker (tab.dim), so that the enamel stands out. */
export const bars = (k, at, n, { red = 'trim', brass = 'rubber', id = 91 } = {}) => { for (let i = 0; i < n; i++) for (const [w, h, d, m] of [[1.16, 2.2, .026, brass], [.76, 1.82, .036, red]]) surf(k, (p, q) => { const y = (.5 - p) * h, x = 1.7 + i * 1.62 + (q - .5) * w; return at(x + y * .22, y, d) }, { m, ps: 1, qs: 1, id }) }
/** A narrow leather strap over the right shoulder to the left hip and up again over the back. V: other places [y, v, how far off the cloth]. */
export const crossStrap = (k, S, { m = 'frame', w = .15, V = [[-.1, 1.05, .1], [.4, .74, .05], [1.0, .36, .045], [1.5, -.06, .045], [1.8, -.56, .05], [1.98, -.92, .06], [2.06, -1.4, .06], [1.97, -1.92, .06], [1.6, -2.56, .045], [.95, -3.25, .045], [.4, -3.8, .05], [-.1, -4.3, .1]] } = {}) => { const N = 60; ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const t = i / N * (V.length - 1), j = Math.min(V.length - 2, Math.floor(t)), f = t - j, a = V[j - 1] ?? V[j], b = V[j], c = V[j + 1], e = V[j + 2] ?? c, [y, v, d] = b.map((_, x) => .5 * (2 * b[x] + (c[x] - a[x]) * f + (2 * a[x] - 5 * b[x] + 4 * c[x] - e[x]) * f * f + (3 * b[x] - a[x] - 3 * c[x] + e[x]) * f ** 3)), u = S.to(y), n = S.normal(u, v); return [(S.out ? S.out(u, v) : S(u, v)).map((x, q) => x + n[q] * d), n] }), w, .025, { m }) }

// The commissar of a rifle regiment, a battalion commissar by his two bars, east of Smolensk in the last days of July 1941: two weeks after the commissars came back, a few days before the red stars had to come off the sleeves. Peaked cap, tunic of 1935 with raspberry tabs, dark blue breeches, high boots, belt, holster, the map case on its strap. He strides ahead, the Nagant high in his right hand, looks back and waves his men on with the left.
const TUNIC = { arm: 'trim', stud: 'rubber', elbows: false, pipe: 'trim' }, piped = L => { const on = (k, S, a, b) => { pen(k, S, [[a, PI / 2], [(a + b) / 2, PI / 2 + .02], [b, PI / 2]], .055, { m: 'trim', even: true, d: .03 }); return S }; return { ...L, thigh: (k, a, s) => on(k, L.thigh(k, a, s), -.15, -a - .06) } }
models['su-inf-commissar'] = {
  family: 'su-officers', real: true,
  paint: { main: '#8d8259', panel: '#3a4358', trim: '#a81d33', frame: '#633a24', metal: '#2c2a2a', rubber: '#b08d45', glow: '#8f1a2c', accent: '#d6a27d', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.78, 4.1, .45], rot: [-1.2, .12, .1], right: [-1, -.35, -.5], free: true }, bones: { hip: [.54, 5.06], waist: 5.96, foot: [.7, 1.5, -1.3], bow: .1, chest: .18 }, look: .62,
    gun: nagant, left: { at: [3.98, .85, -.3], rot: [.1, 1.3, 0] }, hand: (k, q) => q.bar === 1.2 ? hand(k, { ...q, way: 'open' }) : hand(k, q),
    coat: (T => ({ ...T, torso(k) { return tunic35({ ...TUNIC, tab: { dim: .75, more: at => bars(k, at, 2) } }).torso(k) }, fore(k, b, s, bent) { const S = T.fore(k, b, s, bent); sleeveStar(k, S, s, -b + .68, { v: s > 0 ? -1.75 : PI / 2 }); return S } }))(tunic35(TUNIC)), legs: piped(breeches({ m: 'panel', wide: .16 })),
    head(k) { face(k, { who: 'b', beard: .25, tired: .7, look: .2 }); cap35(k) },
    belt(k, S) { gear.belt(k, S, { m: 'frame', w: 5, buckle: 'prong', metal: 'rubber' }); rest(k, S, BELT, around(S, BELT, -.23), () => nagantHolster(k), { w: 15, h: 22, off: .5 }); rest(k, S, BELT, around(S, BELT, .27), () => k.at(0, 1.5, 0, () => gear.mapCase(k, { m: 'frame', w: 21, h: 23 })), { w: 20, h: 22, off: .5 }) },
    chest: (k, S) => crossStrap(k, S),
  }),
}
