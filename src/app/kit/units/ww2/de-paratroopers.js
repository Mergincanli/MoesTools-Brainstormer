// German paratroopers, the Fallschirmjäger. Also the first FG 42, for whoever carries it, a demolition charge, a rifle slung across the back and the scoped Kar98k. Their dress is in de-dress-special.js, what only these men wear is here.
import { Euler, Matrix4, Vector3 } from 'three'
import { CM, around, guns, helmets, lay, ribbon, scope, shards, soldier, strap, trousers } from './people.js'
import { cross, dot, fin, lerp, sub, unit } from '../../forms.js'
import { form, hide } from '../../beasts.js'
import { real, M } from './rolling.js'
import { spare } from './de-grw-34.js'
import { inCm } from './de-mg-team.js'
import { posed } from './us-mortar.js'
import { fieldGlasses } from './uk-dress.js'
import { held, kit, pale, tiredFace } from './de-dress.js'
import { COLLAR, SPLINTER_LW, bentSole, dyed, dyedShell, fg42Bandolier, flyingEagle, gathers, leafy, jumpBoots2, jumpSmock3, looseTrunk, lyingCollar, openNeck, patchOn, smockShorts, twineNet, withAnkles } from './de-dress-special.js'

export const models = {}
const PI = Math.PI

/** The first FG 42, model E: a ribbed butt of pressed steel, a grip that slants far back, the magazine straight out to the left above it, a wooden hand guard behind the folded legs, a long bare barrel with a spike bayonet below. scoped: with its short scope, else its two sights stand up. rounds: 20 or 10, how long its magazine is. */
export const fg42E = { len: 96, butt: [0, -3.6, -40], grip: { at: [0, -8.4, -7.6], bar: [0, .99, .14], thick: 1.8 }, grip2: { at: [0, -1.8, 12], thick: 2.8 }, muzzle: 56, draw(k, { scoped = false, rounds = 20 } = {}) {
  const m = 'metal', side = (pts, th, slot = m, o = {}) => fin(k, pts, th, { m: slot, b: Math.min(.5, th * .16), ...o }), turn = (prof, slot = m, n = 8) => k.lathe(prof, { axis: 'z', n, m: slot }), at = (y, z, prof, slot, n) => k.at(0, y, z, () => turn(prof, slot, n)), box = (x, y, z, w, h, l, slot = m) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: 0 }))
  // the butt spreads like a fish tail, with ribs pressed into it
  side([[-41, 4.2], [-39, 4.4], [-33, 2.4], [-28, 1.4], [-14, 1.6], [-14, -4.8], [-26, -4.8], [-31, -7], [-37, -12], [-39.6, -12.2], [-40.4, -8], [-39.4, -4], [-40.4, 0]], 3.8); k.one(() => { for (let i = 0; i < 4; i++) k.mirror(() => k.at(1.95, -3.4 + .2 * i, -37.4 + i * 2.1, () => k.box(.2, 10 - i * 1.7, .7, { m: 'ink', b: 0 }), [-.12, 0, 0])) })
  side([[-15, 2.2], [2, 2.4], [2, -5], [-15, -5]], 4.4); side([[-9, -4.8], [-3.4, -4.8], [-8.6, -12.4], [-14.4, -12.6]], 3, m, { b: .7 }); k.tube([[0, -4.8, -3.6], [0, -8.4, -2.8], [0, -8.8, 1], [0, -7.8, 3], [0, -4.8, 3.6]], .42, { m, n: 5, step: 2 }); k.tube([[0, -4.8, .2], [0, -6.4, 0], [0, -7.4, .8]], .4, { m, n: 5, step: 1 })
  // the well of the magazine and the magazine itself, out to the left
  box(3, -.4, -3.6, 3, 4, 9.6); const l = rounds > 10 ? 15 : 8; k.at(3.6 + l / 2, -.4, -3.6, () => { k.box(l, 2.6, 8.4, { m, b: 0 }); for (const z of [0]) k.at(0, 1.35, z, () => k.box(l * .84, .24, 1, { m: 'ink', b: 0 })); k.at(l / 2, 0, 0, () => k.box(.9, 3, 8.8, { m, b: 0 })) })
  box(-2.3, .2, -2, .4, 2, 6, 'ink'); k.at(-3.6, 1, 4, () => k.lathe([[0, -1.8], [.8, -1.6], [.8, 1.4], [0, 1.6]], { axis: 'x', n: 7, m }))
  // the hand guard of wood, waisted in the middle
  hide(k, form([[2, 1.7, -5.2, 2.6], [8, 1.7, -5.2, 2.7], [10.4, 1.4, -4.2, 2.4], [17.4, 1.4, -4.2, 2.4], [18.6, 1.7, -5.2, 2.7], [21, 1.7, -5.2, 2.6]].map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 3])), { m: 'frame', n: 12, seg: 1 })
  at(0, 0, [[0, 20.6], [1.35, 20.6], [1.15, 26], [1.05, 49], [1.55, 49.4], [1.55, 56], [.7, 56], [.7, 55], [0, 55]]); at(-2.8, 0, [[0, 20.6], [.95, 20.6], [.95, 46], [.55, 46.4], [.55, 53], [0, 54.4]], m, 8)
  // the legs, folded forward along the barrel
  box(0, -2.4, 23, 4.6, 3, 2.4); k.mirror(() => k.at(1.9, -2.8, 0, () => { turn([[0, 23], [.62, 23], [.75, 45], [0, 45.4]], m, 6); k.at(0, 0, 45.6, () => k.box(1.2, 1.6, 2.4, { m, b: 0 })) }))
  box(0, -1, 45.4, 2.9, 5.2, 2.6); side([[44.6, 1], [46.4, 1], [46, 5.4], [45, 5.4]], 1)
  if (scoped) scope(k, 6.4, -4.4, 21, { r: 1.5 }); else { box(0, 3, -9, 2.6, 1.4, 3); side([[-9.8, 3.4], [-8.2, 3.4], [-8.4, 8.4], [-9.6, 8.4]], 1.5); at(8.6, 0, [[.5, -9.7], [1.2, -9.7], [1.2, -8.3], [.5, -8.3]], m, 8) }
  k.strap === null || k.at(0, 0, 0, () => { const L = [[-36, -11.4], [-26, -17], [-12, -20.4], [4, -19], [15, -12], [21.6, -5.4]]; k.tube(L.map(([z, y]) => [1.4, y, z]), .8, { m: 'frame', n: 4, step: 2 }) })
} }

// The glider man of the paratroop training battalion on the Gran Sasso, September 1943: a rimless bowl painted sand under a net of string, a jump smock of splinter cloth closed around the thighs with press studs, over sand coloured tropical trousers that bag over laced black jump boots.
// On his breast the carrier of the FG 42 in the same splinter cloth: four level pockets on each side. The first FG 42 at the ready: ribbed steel butt, a grip that slants far back, the magazine out to the left, both sights up.
models['de-inf-fallschirmjaeger-fg42'] = {
  family: 'de-paratroopers', real: true,
  paint: { main: '#aba686', panel: '#4c6a48', trim: '#bba97c', frame: '#6e4a36', metal: '#3b3c40', rubber: '#8f8564', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#7d6c5a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.7, 1.82, .88], rot: [.26, .5, .1], right: [-1, -.82, .03], left: [.06, -1, .5] }, bones: { foot: [.8, .86, -.7], waist: 5.92, hip: [.54, 5.02], bow: .07, chest: .35 }, look: -.12,
    gun: held(fg42E, { bar: [-.33, .99, .14], back: [-.71, -.32, .63] }, { at: [0, -1.8, 13], bar: [.56, -.4, .83], back: [-.69, -.71, .13] }), coat: jumpSmock3({ breast: false, eagle: 'trim' }), legs: smockShorts(trousers({ m: 'trim', fat: .07, to: 1.5, puff: .13, wear: jumpBoots2(), boots: { m: 'metal', cap: false } })),
    head(k) { tiredFace(k, { who: 'c', beard: .3, tired: .7, look: -.3 }); helmets.para(k, { m: 'rubber', id: 72, dress: (q, H) => twineNet(q, H) }) },
    ...kit({ ammo: 'pistol', straps: false, tin: false, spade: null, bayonet: false, canvas: 'trim', felt: 'glass', extra: { chest: (k, S) => fg42Bandolier(k, S) } }),
  }),
}

// ---------------------------------------------------------------- what the two men below wear and carry
const SMOCKFOLDS = [[1.55, 1.25, 1.0, .6, .06, .13], [1.55, -1.25, 1.0, -.6, .06, .13], [1.1, 1.1, .9, .5, .045, .12, 0], [1.1, -1.1, .9, -.5, .045, .12, 0], [.7, 1.35, 1.1, -.35, .06, .12], [.64, -1.35, 1.1, .35, .06, .12], [.3, .8, .9, -.14, .06, .11, .7], [.27, -.9, .9, .14, .06, .11, .7], [.3, 2.4, 1.0, -.25, .06, .12], [.33, -2.4, 1.0, .25, .06, .12], [1.3, 2.2, .9, .5, .05, .12, .8], [1.3, -2.2, .9, -.5, .05, .12, .8]]
/** The four bolts with two holes that hold the lining of a paratrooper's helmet H (in dress(k, H)): two before the ears, two behind. m: their slot. */
export const helmetBolts = (k, H, { m = 'glass' } = {}) => { for (const [a, t] of [[.95, .6], [2.3, .64]]) for (const s of [1, -1]) { const p = H(a * s, t), n = H.normal(a * s, t); k.at(...p, () => { k.lathe([[.85, -.1], [.8, .3], [0, .42]], { axis: 'z', n: 9, m }); for (const q of [-.34, .34]) k.at(q, 0, .36, () => k.lathe([[.16, 0], [0, .06]], { axis: 'z', n: 5, m: 'ink' })) }, [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) } }
/** The third jump smock with its own wide collar laid open over the shirt and its two steep breast pockets, each with a zip under a flap. The rest is jumpSmock3() of de-dress-special.js; its options. */
export const jumpSmockOpen = ({ shirt = 'rubber', rain = 'panel', fat = .12, ink = { b: 'frame', g: 'panel' }, zip = 'metal', eagle = 'trim', to = 1.8 } = {}) => {
  const pr = { pat: SPLINTER_LW, ink, rain }
  return { ...jumpSmock3({ shirt, rain, fat, ink, zip }), torso(k) {
    const S = dyed(k, looseTrunk(fat).slice(1), { m: 'main', n: 22, seg: 1.7, id: 65, folds: SMOCKFOLDS }, { ...pr, move: [31, 20] }); openNeck(k, S, { m: shirt, to })
    lyingCollar(k, S, { ...COLLAR.shirt, r: .42, m: shirt, id: 69, h: .03, off: .05 }); lyingCollar(k, S, { ...COLLAR.open, r: .47, m: 'main', pr: { ...pr, move: [8, 3] }, off: .1 })
    patchOn(k, S, [1.84, .02], [-.06, .19], { m: 'main', h: .035, na: 5, nb: 1 }); lay(k, S, 1.72, .02, () => pale(k, () => k.lathe([[.95, 0], [.9, .4], [.5, .5], [0, .3]], { axis: 'z', n: 9, m: zip })), { d: .045 })
    k.mirror(() => patchOn(k, S, [1.86, 1.06], [.44, .74], { m: 'main', h: .045, turn: -.3, na: 4, nb: 2 })); if (eagle) flyingEagle(k, S, { m: eagle, y: 1.42, v: -.52, s: .8, d: .07 })
    gathers(k, S, .4, .03, [-1.1, -.7, -.3, .34, .72, 1.15, 1.7, 2.2, 2.8, 3.5, 4.1, 4.6]); return S
  } }
}
/** The hem of the jump smock closed around the thighs like wide shorts, over the trousers T as they are, so that no seam shows at a bent knee. to: how far down it reaches from the hip; the other options are those of smockShorts() in de-dress-special.js. */
export const smockLegs = (T, { m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', zip = 'metal', to = 1.5 } = {}) => ({ ...T, thigh(k, a, s) {
  const S = T.thigh(k, a, s), L = dyed(k, [[-.34, 0, .5, .52, .56, 2], [-.05, 0, .7, .7, .78, 2.1], [.4, .02, .76, .77, .82, 2.1], [to * .6, .03, .76, .8, .8, 2.1], [to - .16, .03, .7, .75, .74, 2.05], [to, .03, .64, .68, .67, 2], [to + .05, .03, .5, .54, .53, 2]], { m, n: 15, seg: 1.3, id: 65, folds: [[-.42, -1.0, 1.0, .45, .06, .12], [-to * .6, .4, 1.0, -.3, .06, .11], [-to * .55, PI, 1.0, .2, .06, .11], [-to * .72, 1.7, .9, .3, .055, .1]] }, { pat: SPLINTER_LW, ink, rain, from: s > 0 ? PI : 0, move: [s > 0 ? 14 : 33, s > 0 ? 22 : 6] })
  patchOn(k, L, [-.2, -.54], [-.62, .62], { m, h: .055, na: 2, nb: 5 }); lay(k, L, -.62, .3, () => k.box(.9, 2.6, .5, { m: zip, b: .1 }), { d: .02 }); gathers(k, L, -to + .3, -to + .03, Array.from({ length: 9 }, (_, i) => i * .7 - 2.7), .035)
  for (const v of [-1.1, 2.1]) lay(k, L, -to + .1, v, () => k.lathe([[.85, 0], [.7, .35], [0, .45]], { axis: 'z', n: 7, m: zip }), { d: .012 }); return S
} })
/** The boots J of a paratrooper (jumpBoots2()) for trousers({ wear }), with the slit at the outer side of each knee through which the knee pads were pulled out: a narrow flap with three press studs. m: the slot of the trousers. */
export const jumpLegs = (J, { m = 'rubber', stud = 'metal' } = {}) => Object.assign((k, b, s, S) => { J(k, b, s, S); patchOn(k, S, [-.24, -.8], [1.42, 1.68], { m, h: .03, na: 2, nb: 3 }); for (const y of [-.32, -.52, -.72]) lay(k, S, y, 1.55, () => k.lathe([[.75, 0], [.6, .35], [0, .45]], { axis: 'z', n: 6, m: stud }), { d: .04 }) }, J)

/** Wet clay wiped over a helmet H (in dress(k, H)) with the flat hand and gone dry: n broad pale patches with a ragged end where the fingers left the steel, which shows between them. m: the slot of the clay. */
export const clayCoat = (k, H, { m = 'trim', id = 72, n = 6, turn = .5 } = {}) => {
  const r = (i, q) => ((Math.sin(i * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1
  shards(k, H, Array.from({ length: n }, (_, i) => {
    const a = (i + .3 * r(i, 1)) / n * 2 * PI, t = i % 2 ? .36 + .1 * r(i, 2) : .66 + .08 * r(i, 2), way = turn + 1.2 * (r(i, 3) - .5), c = Math.cos(way), s = Math.sin(way), L = 4.6 + 1.8 * r(i, 4), W = 2.7 + .9 * r(i, 5), N = 16
    return Array.from({ length: N }, (_, j) => { const q = j / N * 2 * PI, e = 1 + .13 * Math.sin(3 * q + i) + (Math.cos(q) > .55 ? .3 * (j % 2) - .05 : .07 * (j % 2)), x = Math.cos(q) * L * e, y = Math.sin(q) * W * e, T = Math.min(.97, Math.max(.05, t + (-x * s + y * c) / 21)); return [a + (x * c + y * s) / (12.5 * Math.max(.45, Math.sin(T * PI / 2))), T] })
  }), m, { id, d: .25 })
}
/** Letters of a stencil on a flat face (z: where it is, seen from the front), without a black line around them: strokes of points [x, y], w wide. Call it in one k.one() with the face. */
export const stencil = (k, L, { m = 'trim', w = .6, z = 0 } = {}) => { k.lathe([[0, 0], [0, 0]], { m }); for (const P of L) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l * w / 2, (b[1] - a[1]) / l * w / 2], q = (p, e, f) => [p[0] + d[0] * e - d[1] * f, p[1] + d[1] * e + d[0] * f, z]; k.quad(q(a, -1, -1), q(b, 1, -1), q(b, 1, 1), q(a, -1, 1), [0, 0, 1]) } }

/** The demolition charge of 3 kg with its fuse: a box of zinc painted grey-green, 16.5 wide, 19.5 high, 7.5 thick, a wire handle in a hollow of its lid, paper discs over the sockets for the fuse. In centimetres: the left hand holds the handle at 0 (it runs along X), the box hangs below. The right hand has the igniter at the end of the black fuse: a brass tube that stands upright in the fist, above it the ring that is pulled. */
export const charge3kg = { len: 30, trigger: false, grip: { at: [-17, 8, 0], bar: [-.22, .97, .01], thick: 1.7, back: [-.58, -.14, .8] }, grip2: { at: [0, 0, 0], bar: [-.98, -.06, -.2], thick: 1, back: [.02, .97, -.23] }, muzzle: 6, draw(k, { m = 'glass', paper = 'trim', fuse = 'metal', white = 'trim', brass = 'frame' } = {}) {
  const box = (x, y, z, w, h, d, slot = m, b = 0) => k.at(x, y, z, () => k.box(w, h, d, { m: slot, b }))
  k.at(0, -3.4, 0, () => {
    k.one(() => { k.at(0, -9.75, 0, () => k.box(16.5, 19.5, 7.5, { m, b: .35 })); k.at(-5.6, -5.4, 3.82, () => pale(k, () => stencil(k, [[[0, 4.4], [2.8, 4.4], [1.2, 2.6], [2.7, 1.5], [2.5, .2], [0, .1]], [[4.8, 4.6], [4.8, 0]], [[7, 2.9], [5, 1.4], [7.1, 0]], [[10.4, 2.8], [8.5, 2.8], [8.4, .5], [10.2, .5]], [[10.4, 3.1], [10.4, -1.1], [8.5, -1.4]]], { m: white, w: .62 })), [0, 0, 0], .8) })
    for (const s of [1, -1]) box(s * 8.2, -9.75, 0, .5, 19.9, 7.9); box(0, -19.2, 0, 16.9, .6, 7.9)
    box(0, .1, 0, 9, .25, 4.6, 'ink'); k.tube([[-3.6, 0, 0], [-3.5, 2.6, 0], [-2.6, 3.4, 0], [2.6, 3.4, 0], [3.5, 2.6, 0], [3.6, 0, 0]], .42, { m: 'metal', n: 6, step: 2 })
    // the socket in the lid with the holder of the fuse, a second one under its paper disc in each face
    k.at(-6.4, 0, 0, () => { k.lathe([[1.7, 0], [1.6, .3], [0, .35]], { n: 10, m: paper }); k.lathe([[1.05, .2], [1.05, 3], [.7, 3.6], [0, 3.7]], { n: 8, m: brass }) })
    for (const s of [1, -1]) k.at(0, -12, s * 3.75, () => k.lathe(s > 0 ? [[1.7, 0], [1.6, .18], [0, .2]] : [[0, -.2], [1.6, -.18], [1.7, 0]], { axis: 'z', n: 12, m: paper }))
  })
  // the fuse, and the igniter in the fist
  const up = [-.22, .97, .01], I = d => [-17 + up[0] * d, 8 + up[1] * d, up[2] * d]; k.tube([[-6.4, -.4, 0], [-6.8, 3, .4], [-9.6, 4.6, 1.4], [-12.2, .6, 2], [-14.4, -2.6, 1.4], [-15.9, -.6, .5], I(-5)], .48, { m: fuse, n: 5, step: 3 })
  k.at(...I(0), () => { k.lathe([[0, -5.6], [.75, -5.6], [.85, -5], [.85, 5.4], [1.1, 5.5], [1.1, 6.6], [.5, 7], [0, 7]], { n: 8, m: brass }); k.tube([[0, 6.9, 0], [1.1, 7.9, 0], [1, 9.4, 0], [0, 10, 0], [-1, 9.4, 0], [-1.1, 7.9, 0], [0, 6.9, 0]], .22, { m: 'metal', n: 4, step: 2 }) }, [0, 0, .22])
} }

/** A point on a smooth line through points. */
const smooth = (V, t) => { const s = Math.min(1, Math.max(0, t)) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }
/** A rifle g that hangs across his back on its sling: give it as back(k, S) and chest. at: where its own zero is, in the frame of the trunk, way: the way of its muzzle. ends: how far from its zero the sling holds it, in front and behind, rear: the place behind, all in the weapon's own frame and centimetres. d: how far the sling stands off the cloth (over other straps: 2). over: the way of the sling over the body, from his left hip over the right shoulder. */
export const acrossBack = (g, { at = [.3, .62, -1.02], way = [-.34, .94, -.02], ends = [50, -17.6], rear = ends[1] === -17.6 ? [2.5, -7.2, -17.6] : [1.4, -2.4, ends[1] - 1], slot = 'metal', w = 2.6, d = .9, over = [[-.1, 2.35], [-.02, 1.75], [.45, 1.12], [1.0, .5], [1.42, .04], [1.72, -.42], ...(at[1] + way[1] * ends[0] * CM > 2.9 ? [[1.92, -.86], [2.02, -1.36]] : [[1.96, -.8], [2.13, -1.2], [2.16, -1.75], [2.02, -2.25]])] } = {}) => {
  const Z = unit(way), X = unit(sub([0, 0, 1], Z.map(v => v * Z[2]))), Y = cross(Z, X), own = (x, y, z) => at.map((v, i) => v + (X[i] * x + Y[i] * y + Z[i] * z) * CM), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...X), new Vector3(...Y), new Vector3(...Z)), 'YXZ')
  return {
    back: k => k.at(...at, () => g.draw(k, { strap: null }), [e.x, e.y, e.z], CM),
    chest(k, S) {
      // on the cloth all the way from the place behind him where the rear end comes to the body, around his left side, up over the breast to the top of the right shoulder; from there free to the front band
      const A = own(...rear), F = own(2.5, -1.2, ends[0]), low = A[1] > .15 ? [[A[1] - .04, Array.from({ length: 60 }, (_, i) => 1.9 + i * .04).map(v => [v, Math.hypot(...sub(S(S.to(A[1]), v), A))]).sort((a, b) => a[1] - b[1])[0][0]], ...over.filter(o => o[0] !== over[0][0])] : over
      const N = (low.length - 1) * 3, L = Array.from({ length: N + 1 }, (_, i) => { const [y, v] = smooth(low, i / N), u = S.to(y), n = S.normal(u, v); return [S(u, v, d * CM), n] }), E = L[N], D = unit(sub(F, E[0])), nf = unit(E[1].map((x, i) => x - D[i] * dot(E[1], D)))
      const mid = E[0].map((x, i) => lerp(x, F[i], .12) + E[1][i] * .02); ribbon(k, [[A, L[0][1]], ...L, [mid, unit(E[1].map((x, i) => x + nf[i]))], [F, nf]], w * CM, .4 * CM, { m: slot, under: true })
    },
  }
}

// ---------------------------------------------------------------- the engineer
const ARMING = { place: [-.4, 1.22, 2.01], rot: [-.03, -.24, .1], right: [-.64, -.74, -.21], left: [.47, -.82, -.33], palm: 0 }, ON_BACK = acrossBack(guns.kar98k)
// The private of the engineer battalion of the 1st Parachute Division, Ortona, December 1943, where they blew up houses in the way of the Canadians and mined what was left. A rimless helmet smeared with clay, the jump smock closed around the thighs over field-grey jump trousers, laced jump boots. His rifle hangs across his back, for he needs both hands: the left holds a charge of 3 kg by its wire handle, the right the igniter at the end of its fuse.
models['de-inf-fallschirmpioneer'] = {
  family: 'de-paratroopers', real: true,
  paint: { main: '#a5a28a', panel: '#48634c', trim: '#b7a780', frame: '#6a4635', metal: '#3a3b3f', rubber: '#727a73', glow: '#ffffff', accent: '#d8a580', ink: '#15120f', glass: '#58614f' },
  build: (rig, u) => soldier(rig, u, {
    pose: ARMING, bones: { foot: [.78, .9, -.6], waist: 6.0, hip: [.54, 5.1], bow: .1, chest: .05 }, look: .05, gun: charge3kg,
    coat: jumpSmockOpen(), legs: smockLegs(trousers({ m: 'rubber', fat: .07, to: 1.5, puff: .13, wear: jumpLegs(jumpBoots2()), boots: { m: 'metal', cap: false } })),
    head(k) { k.at(0, -.02, .05, () => { tiredFace(k, { who: 'd', beard: .8, tired: .9, look: 0 }); helmets.para(k, { m: 'glass', id: 72, dress(q, H) { clayCoat(q, H, { m: 'main' }); helmetBolts(q, H) } }) }, [.2, 0, 0]) },
    ...kit({ ammo: 'rifle', straps: false, tin: false, spade: 'folding', bayonet: false, canvas: 'trim', felt: 'frame', extra: { back: k => ON_BACK.back(k), chest: (k, S) => ON_BACK.chest(k, S) } }),
  }),
}

// ---------------------------------------------------------------- the marksman
/** The sling of brown leather of a Kar98k in the hands, in its frame and in centimetres: at the left side from the band to the slot in the butt, caught under the hand that holds the stock (at z = hold), so that it hangs in two bows; with its buckle and loop. sag: how deep the front bow and the rear one hang. For a rifle held close to the body, where the long bow of guns.kar98k would go through the man. */
export const slackSling = (k, { m = 'frame', steel = 'metal', hold = 12, sag = [4.4, 3.6], n = 5 } = {}) => {
  const P = [[2.3, -1.6, 50.6], [2.5, -4.9, hold + 1], [2.5, -7.2, -17.6]], at = (j, t) => { const s = 4 * t * (1 - t); return P[j].map((v, a) => lerp(v, P[j + 1][a], t) + (a === 0 ? .5 * s : a === 1 ? -sag[j] * s : 0)) }, [, y, z] = at(0, .2), slope = Math.atan2(at(0, .3)[1] - at(0, .1)[1], at(0, .1)[2] - at(0, .3)[2])
  ribbon(k, [0, 1].flatMap(j => Array.from({ length: n + j }, (_, i) => [at(j, i / n), unit([1, .2, 0])])), 2.4, .35, { m, under: true })
  k.at(2.85, y, z, () => { k.at(0, 0, -3.6, () => k.box(.6, 2.9, 1.2, { m, b: 0 })); for (const q of [1, -1]) { k.at(0, q * 1.45, 0, () => k.box(.5, .45, 2.2, { m: steel, b: 0 })); k.at(0, 0, q * .95, () => k.box(.5, 3, .45, { m: steel, b: 0 })) } }, [slope, 0, 0])
}
/** guns.kar98k with that sling. */
export const kar98kHeld = o => ({ ...guns.kar98k, draw(k, q) { guns.kar98k.draw(k, { ...q, strap: null }); slackSling(k, o) } })
/** The Mauser carbine with the telescope of four times on its two high turret mounts, a drum for the range on top, and its slack sling. */
export const kar98kZf4 = { ...guns.kar98k, draw(k, o) { guns.kar98k.draw(k, { ...o, scoped: false, strap: null }); slackSling(k); const m = 'metal', at = 6.4, turn = prof => k.lathe(prof, { axis: 'z', n: 10, m }); k.at(0, at, 3, () => {
  turn([[0, -14.2], [1.85, -14.2], [1.95, -13.4], [1.9, -10.4], [1.3, -8.6], [1.3, 5.6], [2.05, 8.2], [2.15, 12.6], [2.0, 13.2], [0, 13.2]]); k.at(0, 0, 13.24, () => k.lathe([[1.75, 0], [0, .12]], { axis: 'z', n: 12, m: 'ink' })); k.at(0, 0, -14.24, () => k.lathe([[1.5, 0], [0, .1]].reverse().map(([r, z]) => [r, -z]), { axis: 'z', n: 12, m: 'ink' }))
  for (const z of [-6.4, 6.2]) { turn([[1.3, z - 1.1], [1.75, z - 1], [1.75, z + 1], [1.3, z + 1.1]]); k.at(0, -2.9, z, () => k.box(1.7, 3.4, 1.9, { m, b: .2 })); k.at(0, -4.5, z, () => k.box(2.5, 1.2, 2.9, { m, b: .2 })) }
  k.at(0, 1.2, -1.2, () => k.lathe([[1.25, 0], [1.25, 1.5], [1.0, 1.9], [0, 1.9]], { n: 10, m })); k.at(1.2, 0, -1.2, () => k.lathe([[.8, 0], [.8, .9], [0, 1]], { axis: 'x', n: 8, m }))
}) } }
/** The splinter cloth cover of a paratrooper's helmet H (in dress(k, H)) with the band of plain cloth around it that holds the twigs. twigs: as for leafy() in de-dress-special.js. band: its slot. */
export const splinterCover = (k, H, { ink = { b: 'frame', g: 'panel' }, rain = 'panel', band = 'trim', twigs = [], leaves = ['panel', 'trim'] } = {}) => {
  dyedShell(k, H, { pat: SPLINTER_LW, ink, rain }, { id: 72 }); const on = (a, t, d = .35) => { const n = H.normal(a, t); return [H(a, t).map((x, i) => x + n[i] * d), n] }
  ribbon(k, Array.from({ length: 22 }, (_, i) => on(i / 21 * 2 * PI, .68 + .012 * Math.sin(i * 1.9))), 1.9, .28, { m: band }); leafy(k, H, twigs, { m: leaves, twigs: 2, n: 6, leaf: 3.1, l: 7, droop: .55 })
}
/** The jump smock with its collar turned up and its fly shut. Options as for jumpSmockOpen(). */
export const jumpSmockShut = ({ shirt = 'rubber', rain = 'panel', fat = .12, ink = { b: 'frame', g: 'panel' }, zip = 'metal', eagle = 'trim' } = {}) => {
  const pr = { pat: SPLINTER_LW, ink, rain }
  return { ...jumpSmock3({ shirt, rain, fat, ink, zip }), torso(k) {
    const S = dyed(k, looseTrunk(fat).slice(1), { m: 'main', n: 20, seg: 1.9, id: 65, folds: SMOCKFOLDS }, { ...pr, move: [12, 27] })
    lyingCollar(k, S, { fold: [[.05, 2.31], [.5, 2.41], [1.1, 2.56], [1.8, 2.66], [2.5, 2.69], [PI, 2.7]], edge: [[1.96, .16], [2.02, .42], [2.12, .98], [2.17, 1.57], [2.12, 2.3], [2.08, PI]], r: .475, m: 'main', pr: { ...pr, move: [18, 3] }, off: .09 }); patchOn(k, S, [2.02, .02], [-.06, .19], { m: 'main', h: .035, na: 5, nb: 1 })
    k.mirror(() => patchOn(k, S, [1.86, 1.06], [.44, .74], { m: 'main', h: .045, turn: -.3, na: 4, nb: 2 })); if (eagle) flyingEagle(k, S, { m: eagle, y: 1.5, v: -.5, s: .8, d: .07 })
    gathers(k, S, .4, .03, [-1.1, -.7, -.3, .34, .72, 1.15, 1.7, 2.2, 2.8, 3.5, 4.1, 4.6]); return S
  } }
}
/** Where his rifle is, in metres: the middle of its bore above the trigger. And how he kneels behind it: he sits on his right heel, the left foot in front, the left elbow on that knee. */
const AIM = [0, .863, 0]
const KNEELING = {
  at: [.149, .31, -.434], turn: -.446, tip: .05, lean: .604, side: -.078, twist: -.191, look: .406, nod: .149, tilt: .45,
  legs: [{ foot: [.225, .316], way: [-.15, 1], knee: [-.083, 1, .5] }, { down: [-.8, .6], shin: [.75, -.66], dug: true }],
  arms: [{ at: [0, .838, .122], bar: [.038, -.049, .998], back: [-.45, -.885, .1], elbow: [.533, -1, .207], r: 2.3 }, { at: [0, .793, -.095], bar: [-.309, .723, .618], back: [-.538, -.436, .721], elbow: [-1, -.22, -.849], r: 2.2, trigger: true }],
}
const DRY_LEGS = (L => ({ ...L, boot: k => ((k.shin?.[2] ?? 0) > .2 ? bentSole(k, () => L.boot(k)) : L.boot(k)) }))(smockLegs(trousers({ m: 'rubber', fat: .07, to: 1.5, puff: .13, wear: jumpLegs(jumpBoots2()), boots: { m: 'metal', cap: false } })))

// A marksman of the 1st Parachute Division in the ruins and rocks above Cassino, April 1944: he sits on his heel, the left elbow on his knee, and aims a Mauser carbine with the telescope of four times. The cover of splinter cloth on his helmet has a band of plain cloth with twigs of holm oak in it; collar up, field glasses on his breast. Little on the belt: one set of pouches and the bread bag.
models['de-inf-fallschirm-sniper'] = {
  family: 'de-paratroopers', real: true,
  paint: { main: '#a5a28a', panel: '#48634c', trim: '#a89a6c', frame: '#6a4635', metal: '#3a3b3f', rubber: '#727a73', glow: '#ffffff', accent: '#cf9d7a', ink: '#15120f', glass: '#6f7348' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), g = rig.add('main', tur, k => real(k, () => k.at(...AIM, () => inCm(spare(k), () => kar98kZf4.draw(k))))), K = kit({ ammo: 'rifle', ammoSides: [-1], bottle: false, straps: false, tin: false, spade: null, bayonet: false, canvas: 'trim', felt: 'frame' })
    rig.add('turret', tur, k => real(k, () => withAnkles(k, () => posed(k, {
      coat: jumpSmockShut(), legsOf: DRY_LEGS,
      head(k) { tiredFace(k, { who: 'a', beard: .5, tired: .6, look: 0 }); helmets.para(k, { m: 'main', id: 72, dress: (q, H) => splinterCover(q, H, { twigs: [[.75, .6, .95, 1.3], [-.35, .6, .85, 1.2], [1.95, .6, 1, 1.3], [3.3, .6, .95, 1.2], [4.75, .6, 1, 1.2]], leaves: ['glass', 'panel'] }) }) },
      ...K, chest(k, S) { K.chest?.(k, S); fieldGlasses(k, S, { y: 1.0, neck: 1.6 }) }, ...KNEELING,
    }))))
    rig.main = { ...g, mouth: [[0, AIM[1] * M, .77 * M]] }
    return { tur }
  },
}
