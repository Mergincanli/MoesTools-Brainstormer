// British marksmen: the man of the winter of 1940 who lies behind the Boys rifle, the commando of 1941 who carries one over his shoulder, the sniper of 1943 with the No. 4 (T). Also for whoever wants them: the flat helmet in its cover of sacking, the Scottish bonnet, the face veil tied over the head, the rifle with its telescope. The dress of all is in uk-dress.js and uk-rifle-section.js, the leather jerkin in uk-engineers.js, the Boys in uk-rifle-section.js.
// In metres where men lie, inside real(): +X is the left of the rifle, +Z where it points, y = 0 the ground.
import { real, M } from './rolling.js'
import { cross, dot, sub, unit } from '../../forms.js'
import { BELT, around, chinStrap, cm, dyed, face, guns, hand, hang, ribbon, round, shell, soldier, surf } from './people.js'
import { spare } from './de-grw-34.js'
import { inCm } from './de-mg-team.js'
import { posed } from './us-mortar.js'
import { boys, hoseTops, shirtKD, shortsKD, slab, turned } from './uk-rifle-section.js'
import { knitted } from './uk-commandos.js'
import { jerkin } from './uk-engineers.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

/** The flat helmet in a cover of sacking, as the men in France sewed it in the winter of 1940: a seam from side to side and one from front to back, the hem puckered over the brim, loops of cloth for twigs. In the frame of head(k), in place of D.mk2. m: the sacking, web: the chin strap. */
export const mk2Sacking = (k, { m = 'panel', web = 'trim', tilt = .06, loops = [[.35, .5], [1.5, .56], [2.6, .5], [3.7, .52], [4.8, .56], [5.75, .48], [.95, .3], [3.1, .28], [5.2, .3]], id = 77 } = {}) => cm(k, () => {
  const puff = a => .25 * Math.sin(a * 9 + 1) + .16 * Math.sin(a * 14), H = shell(k, { top: 29.4, e: 2.05, z: -.6, tilt, bend: 1.3, m, id, bead: .5, size: a => [round(20.1, 19.7, 19.3)(a) + puff(a), round(11.5, 10.7, 11.7)(a)], rim: a => [round(17.5, 16.6, 16.4)(a), round(4.5, 4.1, 4.5)(a)] })
  const on = (a, t, d) => { const n = H.normal(a, Math.min(t, .97)); return [H(a, t).map((x, i) => x + n[i] * d), n] }, line = (P, w, d = .1) => ribbon(k, P.map(([a, t]) => on(a, t, d)), w, .04, { m: 'ink', id })
  for (const a of [0, PI / 2, PI, -PI / 2]) line([.02, .2, .4, .6, .74, .86, .97].map((t, i) => [a + .03 * Math.sin(i * 2 + a), t]), .16)
  // small folds where the cloth goes over the edge of the bowl and is drawn in under the brim
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + .12 * Math.sin(i * 5), t = .98 - .1 - .07 * (i * 7 % 3); line([[a, .985], [a + .03, (t + .985) / 2], [a + .02 * (i % 3), t]], .13) }
  chinStrap(k, { m: web, y: 15.5, x: 8.8 }); loops.forEach(([a, t], i) => { const s = i % 2 ? .1 : -.08, P = [-1, -.6, 0, .6, 1].map((q, j) => { const [p, n] = on(a + q * .16, t + q * s * .5, .1); return [p.map((x, c) => x + n[c] * [0, .5, .75, .5, 0][j]), n] }); ribbon(k, P, 1.7, .25, { m, id: 78 }) })
})

/** The Boys on its leg: where its middle is, in metres. */
const LAIR = [0, .194, 0]
/** How he lies behind it: his right shoulder in the pad, his cheek at the left of the butt, his legs apart. */
export const LYING = {
  at: [.185, .137, -.8], turn: -.12, tip: 1.44, lean: 1.48, twist: -.15, look: .116, nod: .17, tilt: .34,
  legs: [{ at: [.62, .07, -1.56], knee: [1, -.1, 0], toe: [.8, -.35, -.6], up: [.3, -.5, .8] }, { at: [.06, .07, -1.62], knee: [-1, -.1, .2], toe: [-.8, -.35, -.6], up: [-.3, -.5, .8] }],
  arms: [{ at: [0, .059, -.294], bar: [-.3, .75, -.66], back: [.68, .62, .4], on: [.4, .12, -.5], r: 2 }, { at: [0, .06, -.03], bar: [0, .91, -.41], back: [-.71, .29, .64], on: [-.34, .06, -.34], r: 1.8, trigger: true }],
}

// A private of the infantry on the Belgian border of France, January 1940, on his belly behind the Boys: its one leg stands on its foot before him, the pad in his right shoulder, his left hand on the handle under the butt. The jerkin over his battledress, the flat helmet in a cover of sacking, collar shut, knitted gloves, small pack with the rolled gas cape. Without a telescope: the army had none for this rifle.
models['uk-inf-sniper-boys'] = {
  family: 'uk-snipers', real: true,
  paint: { main: '#6a5c42', panel: '#75694a', trim: '#a69c77', frame: '#573b27', metal: '#34383c', rubber: '#8d8f88', glow: '#ffffff', accent: '#d6a482', ink: '#15120f', glass: '#b0904a' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), g = rig.add('main', tur, k => real(k, () => k.at(...LAIR, () => inCm(spare(k), () => boys.draw(k, { steel: 'rubber', leg: .75 })))))
    rig.add('turret', tur, k => real(k, () => posed(k, {
      glove: 'main', coat: jerkin({ shut: true, edge: 'frame' }), legsOf: { ...D.serge({ pockets: false }), cloth: 'main' },
      head(k) { face(k, { who: 'd', beard: .6, tired: .9 }); mk2Sacking(k) },
      belt(k, S) { D.belt37(k, S, { d: 2.6 }); hang(k, S, BELT - .04, around(S, BELT, .68), () => D.bottle37(k, { m: 'main' }), { off: 3 }) },
      chest(k, S) { D.straps37(k, S, { d: 1.9, corner: [.6, 1.8, -.94] }); k.mirror(() => hang(k, S, .74, 1.0, () => D.pouch37(k), { off: .3 })) },
      back: (k, S) => hang(k, S, 1.74, PI, () => { D.pack37(k); k.at(0, 5.4, 6, () => D.capeRoll(k)) }, { off: 1 }), ...LYING,
    })))
    rig.main = { ...g, mouth: [[0, LAIR[1] * M, 1.16 * M]] }
    return { tur }
  },
}

/**
 * The Scottish bonnet of khaki wool as the men of No. 11 Commando wore it in the Levant: a round flat crown 28 cm across with a soft thick edge, which slopes from high on his left down to the top of the right ear, a woollen ball in its middle, a short thick tuft of black feathers over the left eye. In the frame of head(k). m: the wool, hackle: the slot of the feathers, or null, band: the edge on the head.
 */
export const bonnet = (k, { m = 'panel', hackle = 'rubber', band = m, id = 76 } = {}) => cm(k, () => k.at(0, 17.3, -.8, () => {
  const base = round(10.3, 10.3, 9.9, 9.2, 9.1, 9.5, 10.7, 11.7, 11.8), mix = (a, b, t) => a + (b - a) * t, slope = .38, c0 = Math.cos(slope), s0 = Math.sin(slope)
  // a place on the plate of the crown: r its part of the way out, a round it, h how high above its middle plane
  const plate = (r, a, h) => { const x = Math.sin(a) * r * (13.6 + .3 * Math.sin(a * 3 + 1)), z = Math.cos(a) * r * (13 + .3 * Math.sin(a * 2)), y = h + .35 * Math.sin(a * 3 + 2) * r ** 3; return [-.5 + x * c0 - y * s0, 4.4 + x * s0 + y * c0 + z * .05, -.7 + z] }
  const F = (p, q) => {
    const a = q * 2 * PI, back = Math.max(0, -Math.cos(a)), B = base(a) + .3, foot = .4 - back * 1.8 + .6 * Math.max(0, Math.sin(a))
    if (p < .4) { const t = p / .4, e = plate(.9, a, -1.5), b = [Math.sin(a) * B, foot, Math.cos(a) * B], w = Math.sin(t * PI) * (.5 + .25 * Math.sin(a * 11)); return b.map((v, i) => mix(v, e[i], t) + (i === 1 ? 0 : [Math.sin(a), 0, Math.cos(a)][i] * w)) }
    if (p < .6) { const e = (p - .4) / .2 * PI; return plate(.9 + .1 * Math.sin(e), a, -1.5 * Math.cos(e)) }
    const r = .9 * (1 - (p - .6) / .4); return plate(r, a, 1.5 + 2.6 * (1 - (r / .9) ** 2) ** 1.2)
  }
  surf(k, F, { m, ps: [0, .13, .27, .4, .44, .48, .52, .56, .6, .68, .78, .89, 1], qs: 28, id, turn: true }); surf(k, (p, q) => { const a = q * 2 * PI, B = base(a) + .55, back = Math.max(0, -Math.cos(a)); return [Math.sin(a) * B, mix(-1.5, .5, p) - back * 1.8 + .6 * Math.max(0, Math.sin(a)), Math.cos(a) * B] }, { m: band, ps: 1, qs: 28, id: id + 1, turn: true })
  k.at(...plate(0, 0, 4.6), () => k.lathe([[0, -1.3], [1.2, -1], [1.7, .1], [1.3, 1.2], [0, 1.6]], { n: 10, m, soft: true }), [0, 0, slope])
  // the feathers: one bunch as thick as it is broad, which opens at the top, pinned to the band and resting against the edge of the crown
  if (hackle) { const A = F(.1, .1); k.at(A[0] + .6, A[1] - .2, A[2] + .7, () => { for (const [l, w, x, z] of [[11.6, 2, 0, 0], [10.4, 1.7, .22, .1], [10.2, 1.7, -.2, .12], [10.8, 1.6, .05, -.16]]) surf(k, (p, q) => { const a = q * 2 * PI, r = w * (.35 + .65 * p ** .6) * (1 - p ** 7) ** .5 * (1 + .2 * Math.sin(a * 3 + p * 14 + x * 9)); return [Math.cos(a) * r + x * 9 * p ** 2, p * l + .7 * Math.sin(a * 2 + x * 20) * p * (1 - p ** 6), Math.sin(a) * r + z * 9 * p ** 2] }, { m: hackle, ps: [0, .2, .4, .58, .74, .87, .95, 1], qs: 8, id: id + 2, turn: true }) }, [.34, 0, -.2]) }
}))

// A man of No. 11 (Scottish) Commando on the coast of Lebanon north of the Litani river, 9 June 1941, one of two who carried an anti-tank rifle there: the 16 kg of the Boys lie over his right shoulder, butt high behind him, the barrel in his fist before his chest. Khaki bonnet with the black feathers of his unit, drill shirt with turned-up sleeves, very wide long shorts, dark hose tops, short puttees over black boots. No telescope: the army had none for this rifle.
models['uk-inf-commando-sniper-boys'] = {
  family: 'uk-snipers', real: true,
  paint: { main: '#b8a274', panel: '#5d553b', trim: '#a99f78', frame: '#6a452c', metal: '#34373a', rubber: '#26282a', glow: '#ffffff', accent: '#cb946d', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.94, 2.29, .02], rot: turned([.05, -.4, .9], [.05, .9, .4]), right: [-.7, -.9, -.1], free: true }, bones: { hip: [.54, 5.16], waist: 6.06, foot: [.62, 1.3, -1.05], bow: .16, chest: -.1 }, look: .22,
    left: { at: [1.92, -.92, -.66], rot: [1.25, -.1, .15] }, /* the bare arm and the hand that swings free meet without a step */ hand(k, q) { if (q.bar === 1.2) k.wrist.at = [.045, .085, -.5]; hand(k, q) },
    gun: { ...boys, shoulder: 13, low: -7.2, trigger: false, grip: { at: [0, -.2, 38.6], bar: [0, 0, -1], thick: 2.6 } }, gunOptions: { steel: 'metal', leg: 1.0 }, coat: shirtKD({ low: 'main', badges: null }), legs: shortsKD({ m: 'main', long: 2.24, wide: .17, below: hoseTops() }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: .3, tired: .5, look: .1 }); bonnet(k) }, [-.06, 0, .06]),
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, -.28), () => D.bottle37(k, { m: 'panel' }), { off: 1.2 }) },
    chest(k, S) { D.straps37(k, S, { pack: false }); k.mirror(() => hang(k, S, .74, .6, () => D.pouch37(k), { off: .3 })) },
    more: D.stance({ left: [.58, 1.35, .08], right: [.64, -1.05, .34], lean: .11 }),
  }),
}

const clamp01 = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t
/** Cords of a net on a cloth F(p, q, d), in centimetres: each line of L is a row of [p, q]. m: their slot, w: how thick, d: how far off the cloth. No line of the pen around them. */
export const cords = (k, F, L, { m = 'panel', w = .34, d = .12, id = 84 } = {}) => {
  const e = 2e-3, N = (p, q) => { const a = unit(cross(sub(F(Math.min(1, p + e), q, 0), F(Math.max(0, p - e), q, 0)), sub(F(p, q + e, 0), F(p, q - e, 0)))), t = F(p, q, .5), b = F(p, q, 0); return dot(a, sub(t, b)) < 0 ? a.map(v => -v) : a }
  k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const P of L) { let was = null; P.forEach(([p, q], i) => { const a = F(...P[Math.max(0, i - 1)], 0), b = F(...P[Math.min(P.length - 1, i + 1)], 0), n = N(p, q), x = unit(cross(sub(b, a), n)).map(v => v * w / 2), c = F(p, q, d), now = { l: c.map((v, j) => v - x[j]), r: c.map((v, j) => v + x[j]), n }; if (was) k.quad(was.l, was.r, now.r, now.l, [was.n, was.n, now.n, now.n]); was = now }) } })
}
/**
 * The face veil of netting over the head, as snipers in Italy tied it: one large cloth, drawn over the skull with its edge low on the brow, down over ears and cheeks, wound loosely round the throat and gathered at the nape, where a string ties it; in front of his left shoulder a fold of it hangs down. In the frame of head(k), after face(). m: what shows through its holes, dark, cord: its threads, tie: the string of the knot, left, right: how far the fold hangs down on each side in centimetres below the chin joint, wrap: the turn round the throat.
 */
export const netVeil = (k, { m = 'rubber', cord = 'panel', tie = 'trim', left = 15, right = 6, wrap = true, id = 84 } = {}) => {
  const H = k.skin?.H; if (!H) return
  const C = [0, 14, -.8], skull = knitted(H, C), KNOT = [0, 6.6, -12.4], FACE = .92, flap = x => Math.sin(x) + .35 * Math.sin(2 * x + .6)
  // the cloth over the skull: from the crown to its edge on the brow, over the ears and down to the nape. Behind it is pulled into folds that run to the knot
  const edge = v => lerp(18.2, 8.4, ease(clamp01((v - .5) / 2.3))), cap = (p, a, d = 0) => {
    const v = Math.acos(Math.cos(a)), f = lerp(PI / 2, Math.atan2(edge(v) - C[1], 10), p), back = ease(clamp01((v - 1.5) / 1.1)), b = (.16 + .5 * back) * flap(a * 9 + 1.5 * p) * p ** 2 * clamp01((v - .5) * 2), r = lerp(skull(0, PI / 2), skull(a, f), Math.min(1, p * 7)) + .9 + .35 * p ** 6 * (1 - ease(clamp01((v - .7) / .4))) + b + d + .9 * ease(clamp01((v - 2.1) / .8)) * p ** 2 + 1.9 * Math.exp(-(((v - 1.72) / .42) ** 2)) * p ** 3; return [C[0] + Math.sin(a) * Math.cos(f) * r, C[1] + Math.sin(f) * r, C[2] + Math.cos(a) * Math.cos(f) * r]
  }
  // it goes on without a seam over ear and cheek, loose over the collar, and back to the knot
  const fall = (p, a, d = 0) => {
    const c = Math.cos(a), sn = Math.sin(a), v = Math.acos(c), L = sn > 0, front = 1 - ease(clamp01((v - FACE) / 1.1)), back = ease(clamp01((v - 1.9) / 1.1)), y0 = edge(v), y1 = lerp(lerp(1.5, L ? -left : -right, front), 5.2, back), y = lerp(y0, y1, p), f = Math.atan2(Math.max(y, 5) - C[1], 10), r0 = (skull(a, f) + .5 + 1.5 * Math.exp(-(((v - 1.72) / .34) ** 2))) * Math.cos(f), u = clamp01((7 - y) / 12), w = .8 * flap(a * 11 + y * .22) * clamp01(p * 2.4) * (1 - .4 * back) + .6 * Math.sin(p * PI)
    const r = r0 + w + u * (4.2 + 2.2 * front) * (1 - back) + back * .9 * p + d, P = [C[0] + sn * r - (L ? 1 : -1) * front * u * 3.4, y + .5 * Math.sin(a * 17) * p ** 4, C[2] + c * r + front * u * (L ? 5.2 : 3.4)], q = cap(1, v * (L ? 1 : -1), d), s = ease(clamp01(p / .3)); return P.map((e, i) => lerp(q[i] + (i === 1 ? y - y0 : 0), e, s))
  }
  const half = [0, .2, .4, .6, .78, FACE, 1.1, 1.3, 1.5, 1.72, 1.95, 2.2, 2.45, 2.7, 2.95, PI], A = [...half.slice(1).reverse().map(a => -a), ...half], side = A.filter(a => a >= FACE - 1e-6), all = [...side, ...side.slice(0, -1).reverse().map(a => 2 * PI - a)], span = 2 * PI - 2 * FACE
  cm(k, () => {
    surf(k, (p, q) => cap(p, (q * 2 - 1) * PI), { m, ps: [0, .12, .26, .4, .54, .68, .82, .93, 1], qs: A.map(a => a / 2 / PI + .5), id }); surf(k, (p, q) => { const a = (q * 2 - 1) * FACE, x = cap(1, a), y = cap(1, a, -1.2); return x.map((v, i) => lerp(v, y[i], p)) }, { m, ps: 1, qs: 10, id })
    const S = all.map(a => (a - FACE) / span), at = (p, q, d = 0) => fall(p, FACE + q * span, d), ends = [S.slice(0, 5), S.slice(-5)]
    surf(k, (p, q) => at(p, q), { m, ps: 8, qs: S, id }); for (const qs of ends) surf(k, (p, q) => at(p, q, -.4), { m, ps: 8, qs, id: id + 1, turn: true }); for (const q of [0, 1]) surf(k, (p, t) => at(p, q, -.4 * t), { m, ps: 8, qs: 1, id: id + 1, turn: q === 0 }); surf(k, (t, q) => at(1, q, -.4 * t), { m, ps: 1, qs: S, id: id + 1 })
    // the threads: a square net laid on the crown slantwise, every thread followed down over the whole cloth
    const len = {}, lenOf = a => (len[Math.round(a * 20)] ??= (() => { const v = Math.abs(a), y = edge(v), g = [0, .2, .4, .6, .8, 1].map(p => cap(p, a)); let l = 0; for (let i = 0; i < 5; i++) l += Math.hypot(...sub(g[i + 1], g[i])); return [l, Math.max(.1, y - fall(1, a)[1])] })()), F = (p, q, d) => { const a = q * 2 * PI - PI; return p < .5 ? cap(p * 2, a, d) : fall(Math.min(1, p * 2 - 1), a, d) }
    const L = [], G = 2.25, STEP = 3.2; for (const way of [0, 1]) for (let i = -20; i < 20; i++) { let P = []; for (let n = -14; n <= 14; n++) { const e = (i + .5) * G, g = n * STEP, [x, z] = way ? [e, g] : [g, e], a = Math.atan2(x * .87 + z * .5, z * .87 - x * .5), D = Math.hypot(x, z), [c, f] = lenOf(a), s = D < c ? D / c / 2 : Math.abs(a) > FACE + .02 ? .5 + (D - c) / f / 2 : 2; if (s <= 1 && s > .03) P.push([s, (a + PI) / 2 / PI]); else { if (P.length > 1) L.push(P); P = [] } } if (P.length > 1) L.push(P) }
    // where a thread crosses the line behind the head its angle goes on
    for (const P of L) for (let i = 1; i < P.length; i++) { while (P[i][1] - P[i - 1][1] > .5) P[i][1]--; while (P[i][1] - P[i - 1][1] < -.5) P[i][1]++ }
    dyed(k, { [cord]: [cord, true] }, () => cords(k, F, L, { m: cord, w: .27, d: .2, id }))
    // the turn of it round his throat: a soft roll in the open collar, from the fold on his left to the one on his right
    if (wrap && k.neck) { const r = k.neck, M = k.m.clone().invert(); if (r.m) M.multiply(r.m); const e = M.elements, n0 = [0, 1, 2].map(i => e[i] * r.at[0] + e[4 + i] * r.at[1] + e[8 + i] * r.at[2] + e[12 + i]), O = n0.map((v, i) => lerp(v, [0, 5, -2][i], .42)), up = unit(sub([0, 5, -2], n0)), x = unit(cross(up, [0, 0, 1])), z = cross(x, up)
      const roll = (p, q, d = 0) => { const a = (q * 2 - 1) * 2.1, t = p * 2 * PI, s = 2.5 + .45 * flap(t * 2 + a * 1.7) + .25 * Math.sin(a * 7 + t) + d, R = 7.6 + .9 * Math.cos(a) + Math.cos(t) * s, h = Math.sin(t) * s * 1.15 - .9 * Math.cos(a) + .35 * Math.sin(a * 3); return O.map((v, i) => v + x[i] * Math.sin(a) * R + up[i] * h + z[i] * Math.cos(a) * R) }
      surf(k, roll, { m, ps: 7, qs: 12, id: id + 2, turn: true }); dyed(k, { [cord]: [cord, true] }, () => cords(k, roll, [...Array.from({ length: 4 }, (_, i) => Array.from({ length: 11 }, (_, j) => [-.2 + i * .14, j / 10])), ...Array.from({ length: 13 }, (_, i) => Array.from({ length: 5 }, (_, j) => [-.25 + j * .14, (i + .5) / 13]))], { m: cord, w: .27, d: .2, id: id + 2 }))
    }
    // the cloth bunched in the string, three turns of it, and the knot of net behind
    k.at(...KNOT, () => { const bunch = (p, q, d = 0) => { const a = q * 2 * PI, z = lerp(2.6, -4.6, p), r = (p < .42 ? lerp(3.6, 1.7, ease(p / .42)) : lerp(1.7, 3.1, ease(clamp01((p - .42) / .3))) * Math.sqrt(1 - clamp01((p - .74) / .26) ** 2)) * (1 + .17 * flap(a * 4 + p * 3) * clamp01((1 - p) * 4)) + d * (p < .97 ? 1 : 0); return [Math.sin(a) * r * 1.15, Math.cos(a) * r - p * .8, z] }; surf(k, bunch, { m, ps: [0, .2, .36, .46, .58, .74, .88, .96, 1], qs: 14, id: id + 3, turn: true }); dyed(k, { [cord]: [cord, true] }, () => cords(k, bunch, [...Array.from({ length: 9 }, (_, i) => [0, .2, .36, .5, .7, .9].map(p => [p, i / 9])), ...[.6, .78].map(p => Array.from({ length: 10 }, (_, j) => [p, j / 9]))], { m: cord, w: .27, d: .2, id: id + 3 })); for (const z of [-.15, -.55, -.95]) k.at(0, -.35, z, () => k.lathe([[1.6, -.24], [2.15, -.2], [2.15, .2], [1.6, .24]], { n: 9, m: tie, axis: 'z' }), [.06 * z, .05, 0]) })
  })
}
/** The two ends of that veil on his back, from the knot down over the straps. Draw it with back(k, S). l: how long they are, from: how far to his right the knot sits when he turns his head, d: how far they lie off the cloth, in units of the man. */
export const veilEnds = (k, S, { m = 'rubber', cord = 'panel', l = 1, d = .13, from = 0, id = 87 } = {}) => {
  for (const [s, e, w, v1] of [[1, .95, .17, .34], [-1, .7, .15, -.18]]) {
    const F = (p, q, o = 0) => { const t = q * 2 - 1, W = w * lerp(.4, 1.25, p ** .7), y = lerp(2.04, 2.2 - e * l, p) + (p > .9 ? .05 * Math.sin(q * 9) : 0); return S(S.to(y), PI + s * .06 + from * (1 - p) ** 1.5 + p * v1 + t * W / .8, d + .03 + .2 * (1 - p) ** 2 - .12 * (1 - p) ** 8 + .03 * Math.sin(q * 11 + s) * p + .03 * Math.sin(p * 9) + o) }
    surf(k, (p, q) => F(p, q), { m, ps: 7, qs: 6, id, turn: true }); surf(k, (p, q) => F(p, q, -.03), { m, ps: 7, qs: 6, id }); dyed(k, { [cord]: [cord, true] }, () => cords(k, F, [...Array.from({ length: 6 }, (_, i) => Array.from({ length: 7 }, (_, t) => [t / 6, .04 + i * .184])), ...Array.from({ length: 10 }, (_, i) => Array.from({ length: 5 }, (_, t) => [.05 + i * .1, t / 4]))], { m: cord, w: .018, d: .014, id }))
  }
}

/**
 * The No. 4 Mk I (T), the marksman's rifle: the No. 4 with a wooden cheek piece on the comb and the telescope No. 32 of three times on a bracket at the left side, which two large screws hold; 29 cm long, its thick eyepiece over the bolt, a drum for the height on top and one for the side at the left. Its axis lies 6.4 cm above the bore. strap: the slot of a web sling or null.
 */
export const no4t = { ...guns.no4, scope: { y: 6.4, eye: -6, front: 22.8 }, draw(k, { strap = 'trim', sag = 9, m = 'metal' } = {}) {
  guns.no4.draw(k, {}); k.mirror(() => slab(k, [[-1.8, -1.5], [14, -1.2], [14, -4.2], [3.6, -5], [2.6, -6.2], [-1.2, -6.3]], 2.02, .5, 'frame'))
  slab(k, [[-23.4, -4.6], [-23, -2.4], [-21.4, -1.7], [-12, -1.3], [-9.6, -2], [-8.4, -3.2], [-9, -4.4]], -1.75, 3.5, 'frame', .6)
  const y = 6.4, tube = (P, slot = m) => k.lathe(P, { axis: 'z', n: 12, m: slot }); k.at(0, y, 0, () => {
    tube([[0, -5.7], [1.5, -5.8], [1.6, -6], [1.95, -6], [2, -5.6], [2, -1.2], [1.8, -.4], [1.3, 1.2], [1.3, 18.6], [1.55, 18.9], [1.55, 22.8], [1.3, 22.8], [1.2, 22], [0, 22]]); k.at(0, 0, 22.1, () => k.lathe([[1.2, 0], [0, .1]], { axis: 'z', n: 10, m: 'ink' })); k.at(0, 0, -5.75, () => k.lathe([[0, -.1], [1.45, 0]], { axis: 'z', n: 10, m: 'ink' }))
    for (const z of [2.9, 10.6]) tube([[1.3, z - .9], [1.75, z - .8], [1.75, z + .8], [1.3, z + .9]])
    k.at(0, -1.5, 15, () => k.box(3, 3, 3.4, { m, b: .3 })); k.at(0, 1.3, 15, () => k.lathe([[1.1, 0], [1.1, .5], [1.5, .6], [1.5, 1.7], [1.2, 1.9], [0, 1.9]], { n: 12, m })); k.at(1.3, 0, 15, () => k.lathe([[1.1, 0], [1.1, .5], [1.5, .6], [1.5, 1.7], [1.2, 1.9], [0, 1.9]], { axis: 'x', n: 12, m }))
  })
  // the bracket: a bar along the left side with two feet on the receiver, two cradles for the tube
  slab(k, [[.6, -.4], [1, 3.4], [1.8, 5.4], [4, 5.4], [4.6, 4], [9, 4], [9.6, 5.4], [11.8, 5.4], [13, 3.6], [15.2, 2.6], [15.6, -.4], [12, -.6], [11.4, 2], [5, 2.2], [4.6, -.6]], 1.6, .9, m, .2); for (const [z, h] of [[2.7, 1.2], [13.6, 1.1]]) k.at(2.4, h, z, () => k.lathe([[.5, 0], [.5, .5], [1.5, .6], [1.5, 1.7], [0, 1.8]], { axis: 'x', n: 12, m })); for (const z of [2.9, 10.6]) k.at(1.5, 4.9, z, () => k.box(1.6, 1.4, 1.6, { m, b: .2 }))
  if (strap) D.webSling(k, { m: strap, sag })
} }

/** Where the middle of his bore is, in metres, and how he sits behind it: heels in the ground, both knees up, an elbow on each. */
const SEAT = [0, .647, 0]
export const SITTING = {
  at: [.086, .125, -.382], turn: -.175, tip: -.222, lean: .751, side: -.101, twist: -.28, look: .161, nod: .231, tilt: .433,
  legs: [{ foot: [.46, .205], way: [.324, .587], heel: -.12, knee: [-.45, 1, .2] }, { foot: [-.22, .023], way: [-.307, .405], heel: -.12, knee: [-.85, 1, .2] }],
  arms: [{ at: [0, .629, .185], bar: [.27, -.158, .95], back: [-.68, -.726, -.104], elbow: [.625, -1, .374], r: 2.3 }, { at: [0, .581, -.09], bar: [-.414, .692, .592], back: [-.439, .485, .757], elbow: [-1.38, -1, .65], r: 2, trigger: true }],
}

// A sniper of a British infantry battalion of the Eighth Army in the hills of southern Italy, October 1943. He sits on the ground, heels dug in, an elbow on each knee, and aims. The face veil of netting tied over his head and knotted at the nape, so that it hides brow, ears and cheeks and hangs down before his left shoulder; the painted Denison smock that the scouts and snipers of the line got as well, its tail taken off; brown serge trousers, web anklets; few things on him: belt, braces, the case of his field glasses. The No. 4 Mk I (T): cheek piece on the comb, telescope high on its bracket.
models['uk-inf-sniper-no4t'] = {
  family: 'uk-snipers', real: true,
  paint: { main: '#a59a6c', panel: '#61653f', trim: '#b0a783', frame: '#64432d', metal: '#34373a', rubber: '#4a4d34', glow: '#ffffff', accent: '#cf9b76', ink: '#15120f', glass: '#6e5f42' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), g = rig.add('main', tur, k => real(k, () => k.at(...SEAT, () => inCm(spare(k), () => no4t.draw(k)))))
    rig.add('turret', tur, k => real(k, () => posed(k, {
      coat: D.denison({ tail: null, stud: 'metal' }), legsOf: D.serge({ m: 'glass', metal: 'metal', pockets: false }),
      head(k) { face(k, { who: 'b', beard: .6, tired: .8 }); netVeil(k, { right: 1 }) },
      belt(k, S) { D.belt37(k, S, { d: 1.2, metal: 'metal' }); D.braceEnds(k, S, { metal: 'metal', d: 1.9, out: .3 }); hang(k, S, BELT + .02, around(S, BELT, .3), () => k.at(0, 0, 0, () => D.glassCase(k, { metal: 'metal' }), [-.3, 0, 0]), { off: 1.2 }) },
      chest(k, S) { D.straps37(k, S, { pack: false, metal: 'metal', foot: -.2 }) }, back: (k, S) => veilEnds(k, S, { from: .3 }), ...SITTING,
    })))
    rig.main = { ...g, mouth: [[0, SEAT[1] * M, .8 * M]] }
    return { tur }
  },
}
