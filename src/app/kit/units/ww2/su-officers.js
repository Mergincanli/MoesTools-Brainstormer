// Soviet officers and political officers of 1941, before the shoulder boards came: rank on the collar, the red star of the commissars on the sleeves.
// Here too: the Nagant revolver, its holster, the peaked cap of 1935 and riding breeches with their boots, for every Soviet officer.
import { around, BELT, cm, face, gear, hand, MAN, ribbon, soldier, surf } from './people.js'
import { lerp } from '../../forms.js'
import { sewn } from './us-dress.js'
import { rest } from './de-dress.js'
import { breeches } from './de-officers.js'
import { star, tunic35 } from './su-dress.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const plate = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0]), block = (k, x, y, z, w, h, d, m, b = .2) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }))

/**
 * The Nagant revolver of 1895, 23.5 cm long, in centimetres around the bore: a round barrel with a high half round foresight, a drum for seven rounds close under the strap of the frame, the rod for the empty cases at its right below the barrel, a high cocked hammer, a round guard, a steep grip with wooden sides and the ring of the lanyard. m: steel, wood: the grip.
 */
export const nagant = { len: 23.5, grip: { at: [0, -6.6, -5.9], bar: [0, .92, .38], thick: 1.8 }, grip2: { at: [0, 0, 0], thick: 1.3 }, muzzle: 14.4, draw(k, { m = 'metal', wood = 'frame' } = {}) {
  const turned = (prof, slot = m, n = 10) => k.lathe(prof, { axis: 'z', n, m: slot }), bar = (z0, z1, y0, y1, w, slot = m, b = .15) => k.at(0, (y0 + y1) / 2, (z0 + z1) / 2, () => k.box(w, y1 - y0, z1 - z0, { m: slot, b }))
  // the barrel, screwed into the frame with a thicker ring, the foresight
  turned([[0, 3.4], [1.05, 3.4], [1.05, 5.2], [.86, 5.4], [.74, 14.3], [.7, 14.4], [.38, 14.4], [.38, 13.6], [0, 13.6]]); k.at(0, .62, 12.9, () => k.lathe([[0, -.22], [1.0, -.2], [1.0, .2], [0, .22]], { axis: 'x', n: 12, m }))
  // the frame: strap above, front and back of the window, floor
  bar(-2.0, 3.6, .75, 1.35, 1.5); bar(2.6, 3.7, -3.0, 1.2, 1.7); bar(-2.4, -1.3, -3.1, 1.3, 2.2); bar(-2.4, 3.6, -3.5, -2.9, 1.7); bar(-.4, .1, 1.3, 1.6, .5)
  // the drum with its flutes, the axis and the rod beside it
  k.at(0, -1.05, 0, () => turned([[0, -1.3], [1.7, -1.3], [1.88, -1.1], [1.88, 2.3], [1.65, 2.6], [0, 2.6]], m, 14)); k.one(() => { for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * 2 * PI; k.at(Math.sin(a) * 1.84, -1.05 + Math.cos(a) * 1.84, 1.35, () => k.box(.62, .16, 1.9, { m: 'ink', b: 0 }), [0, 0, -a]) } })
  k.at(-.75, -1.7, 0, () => turned([[0, 3.6], [.42, 3.6], [.42, 7.4], [.62, 7.5], [.62, 8.6], [0, 8.6]], m, 7)); k.at(-1.5, -1.0, -1.9, () => k.box(.9, 1.5, .8, { m, b: .15 }))
  // the back of the frame, the grip with its two sides, the plate and the ring below
  const tube = (P, r, slot = m, n = 7) => k.tube(P, r, { m: slot, n, step: 2 })
  const row = (p, w, d) => { const a = lerp(-2.6, -7.9, p) - .9 * Math.sin(p * PI) * .4, y = lerp(-1.6, -11.2, p); return [a, y, w, d] }
  surf(k, (p, q) => { const [z, y, w, d] = row(p, lerp(.95, 1.15, p), lerp(1.55, 1.9, soft(.2, 1, p))), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), sq = x => Math.sign(x) * Math.abs(x) ** .75; return [sq(s) * w, y + c * d * .35, z + sq(c) * d] }, { m, ps: 7, qs: 12 })
  surf(k, (p, q) => { const [z, y, w, d] = row(lerp(.28, .97, p), 1.32, lerp(1.35, 1.62, p)), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), sq = x => Math.sign(x) * Math.abs(x) ** .8; return [sq(s) * w * Math.min(1, .7 + 4 * Math.sin(p * PI)), y + c * d * .35, z + sq(c) * d * .86] }, { m: wood, ps: 6, qs: 12 })
  k.at(0, -11.5, -7.8, () => k.box(2.2, .5, 3.6, { m, b: .15 }), [.36, 0, 0]); k.at(0, -12.5, -8.2, () => k.lathe([[.95, -.2], [.95, .2], [.55, .2], [.55, -.2]], { axis: 'x', n: 8, m }))
  // hammer, trigger and guard
  tube([[0, .2, -2.2], [0, 1.6, -3.4], [0, 2.3, -4.9]], .42); tube([[0, .9, -2.6], [0, 1.5, -1.6]], .34); tube([[0, -3.4, 2.4], [0, -5.2, 2.6], [0, -6.5, 1.0], [0, -6.3, -1.2], [0, -4.6, -2.7], [0, -3.6, -3.1]], .3); tube([[0, -3.4, .1], [0, -4.6, .5], [0, -5.5, .2]], .28)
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
/** Bars of rank on the tab of tunic35(), n of them: red enamel in a narrow brass frame, upright on the tab, from its front end on. tunic35({ tab: { more: at => bars(k, at, 2) } }), at: a place on the tab in centimetres. */
export const bars = (k, at, n, { red = 'trim', brass = 'rubber', id = 91 } = {}) => { for (let i = 0; i < n; i++) for (const [w, h, d, m] of [[.9, 2.0, .026, brass], [.46, 1.55, .036, red]]) surf(k, (p, q) => { const y = (.5 - p) * h, x = 1.75 + i * 1.5 + (q - .5) * w; return at(x + y * .22, y, d) }, { m, ps: 1, qs: 1, id }) }
/** A narrow leather strap over the right shoulder to the left hip and up again over the back. V: other places [y, v, how far off the cloth]. */
export const crossStrap = (k, S, { m = 'frame', w = .15, V = [[-.1, 1.05, .1], [.4, .74, .05], [1.0, .36, .045], [1.5, -.06, .045], [1.86, -.5, .045], [2.13, -.95, .05], [2.22, -1.45, .05], [2.1, -2.0, .05], [1.6, -2.62, .045], [.95, -3.25, .045], [.4, -3.8, .05], [-.1, -4.3, .1]] } = {}) => { const N = 60; ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const t = i / N * (V.length - 1), j = Math.min(V.length - 2, Math.floor(t)), f = t - j, a = V[j - 1] ?? V[j], b = V[j], c = V[j + 1], e = V[j + 2] ?? c, [y, v, d] = b.map((_, x) => .5 * (2 * b[x] + (c[x] - a[x]) * f + (2 * a[x] - 5 * b[x] + 4 * c[x] - e[x]) * f * f + (3 * b[x] - a[x] - 3 * c[x] + e[x]) * f ** 3)), u = S.to(y), n = S.normal(u, v); return [(S.out ? S.out(u, v) : S(u, v)).map((x, q) => x + n[q] * d), n] }), w, .025, { m }) }

// The commissar of a rifle regiment, a battalion commissar by his two bars, east of Smolensk in the last days of July 1941: two weeks after the commissars came back, a few days before the red stars had to come off the sleeves. Peaked cap, tunic of 1935 with raspberry tabs, dark blue breeches, high boots, belt, holster, the map case on its strap. He strides ahead, the Nagant high in his right hand, looks back and waves his men on with the left.
const TUNIC = { arm: 'trim', stud: 'rubber', elbows: false }
models['su-inf-commissar'] = {
  family: 'su-officers', real: true,
  paint: { main: '#8d8259', panel: '#3a4358', trim: '#8f1a2c', frame: '#633a24', metal: '#2c2a2a', rubber: '#b08d45', glow: '#8f1a2c', accent: '#d6a27d', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.78, 4.1, .45], rot: [-1.2, .12, .1], right: [-1, -.35, -.5], free: true }, bones: { ...MAN, hip: [.54, 5.06], waist: 5.96, foot: [.7, 1.5, -1.3], bow: .1, chest: .18 }, look: .62,
    gun: nagant, left: { at: [3.98, .85, -.3], rot: [.1, 1.3, 0] }, hand: (k, q) => q.bar === 1.2 ? hand(k, { ...q, way: 'open' }) : hand(k, q),
    coat: (T => ({ ...T, torso(k) { return tunic35({ ...TUNIC, tab: { more: at => bars(k, at, 2) } }).torso(k) }, fore(k, b, s, bent) { const S = T.fore(k, b, s, bent); sleeveStar(k, S, s, -b + .78, { v: s > 0 ? -1.75 : PI / 2 }); return S } }))(tunic35(TUNIC)), legs: breeches({ m: 'panel', wide: .16 }),
    head(k) { face(k, { who: 'b', beard: .25, tired: .7, look: .2 }); cap35(k) },
    belt(k, S) { gear.belt(k, S, { m: 'frame', w: 5, buckle: 'prong', metal: 'rubber' }); rest(k, S, BELT, around(S, BELT, -.23), () => nagantHolster(k), { w: 15, h: 22, off: .5 }); rest(k, S, BELT, around(S, BELT, .27), () => k.at(0, 1.5, 0, () => gear.mapCase(k, { m: 'frame', w: 21, h: 23 })), { w: 20, h: 22, off: .5 }) },
    chest: (k, S) => crossStrap(k, S),
  }),
}
