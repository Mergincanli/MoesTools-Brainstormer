// US scouts and cavalry on foot: the scout of an infantry regiment with his radio, the trooper of the mechanised cavalry. Also the backpack radio SCR-300 with its handset, the big red one, the field jacket of 1943, boots with two buckles, goggles on a helmet, the bag with a demolition charge, the thunderbird, the goggles of 1938 and the flare pistol M8, for whoever wears or carries them.
import { BELT, CM, around, button, cloth, cm, coats, dyed, guns, hang, patch, pen, ribbon, sack, skirt, soldier, strap, surf, trousers, trunk } from './people.js'
import { cross, fin, lerp, sub, unit } from '../../forms.js'
import { canteen, carbinePouch, cartridgeBelt, elbow, fieldFace, fieldJacket41, firstAid, flat, foldCollar, helmetM1, openCollar, padded, pistolBelt, seam, sewn, shirtNeck, softPocket, suspenders, toned, woolShirt, woolTrousers } from './us-dress.js'
import { buckleBoots, caseRings, glassesOn, mapCase38, overShoulder as caseStrap, radio536, tankJacket, turned } from './us-officers.js'
import { looseTrousers } from './us-riflemen.js'
import { thompsonM1A1 } from './us-raiders.js'
import { kneeling } from './su-partisans.js'
import { overShoulder } from './uk-dress.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const lerp3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
/** A flat plate in centimetres seen from the front: corners [x, y], from z on, h thick. */
const plate = (k, pts, z, h, m, b = .15) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A box in centimetres whose back lies on z. */
const box = (k, x, y, z, w, h, l, m, b = .15, rot) => k.at(x, y, z + l / 2, () => k.box(w, h, l, { m, b }), rot)
/** Where on an arm S, near the height y, a badge in the slot glass lies between two of its bright stripes. down, up: how far it reaches, in centimetres. */
const calm = (S, y, v, down, up) => { const x = S(S.to(y), v)[0], want = clamp((.62 - (down + up) * CM * 1.54) / 2, 0, .31) + down * CM * 1.54; let best = y, far = 9; for (let n = -4; n < 5; n++) { const q = ((want - .2 + n) / 1.1 - x) / 1.4; if (Math.abs(q - y) < far) { far = Math.abs(q - y); best = q } } return best }

/** The First Infantry Division: a plain red figure one on an olive shield that ends in a point below. patchOn of a jacket. */
export const bigRedOne = (k, S, { red = 'glass', cloth: c = 'rubber', y = -.34, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, calm(S, y, v, 3.0, 3.0), v); B.area([[-3.1, 4.2], [3.1, 4.2], [3.1, -2.4], [0, -4.9], [-3.1, -2.4]], c, .12); B.area([[-.55, 2.9], [.85, 2.9], [.85, -2.8], [-.55, -2.8]], red, .22); B.area([[-.5, 2.9], [-.5, .9], [-1.6, .9], [-1.6, 1.7]], red, .22)
}
/**
 * The SCR-300, the radio on the back of the infantry, 44 high, 30 wide, 17 deep, in centimetres: Z goes away from his back, Y = 0 its upper edge. An olive steel box of two halves, the battery below, two catches near the top of each, ribs pressed into the upper half that run in to a round field; on top a raised cover, before it a row of knobs and, at his right, the aerial on its pale insulator. lean: how far the aerial is bent back in its joint, up: how long it is.
 */
export const scr300 = (k, { m = 'rubber', black = 'metal', web = 'trim', lean = .9, up = 84 } = {}) => {
  sack(k, 25, 38, 4.2, { m: web, e: 5, top: .96, low: .96, n: 12 })
  const z = 3.6, D = 15.6, face = z + D; k.at(0, -10.6, z + D / 2, () => k.box(29.6, 21.2, D, { m, b: 1.1 })); k.at(0, -32.8, z + D / 2, () => k.box(28.8, 22, D - .8, { m, b: 1.1 })); k.at(0, -21.6, z + D / 2, () => k.box(30.4, 1.7, D + .8, { m, b: .4 }))
  // pressed into the upper half: four ribs that run in to a round field; into the lower one a field with a rib at each side of it
  k.one(() => { for (const s of [1, -1]) for (const e of [1, -1]) k.at(s * 7.2, -12.6 + e * 2.6, face + .1, () => k.box(7.6, 1.1, .8, { m, b: .3 }), [0, 0, s * e * .36]); for (const [y, w] of [[-19, 23], [-40.6, 22], [-26.4, 22]]) box(k, 0, y, face - (y < -22 ? .7 : .3), w, .9, .8, m, .3); for (const s of [1, -1]) box(k, s * 7.6, -33.6, face - .7, 7, 1, .8, m, .3) })
  k.at(0, -12.6, face, () => k.lathe([[2.5, 0], [2.9, .5], [3.3, 0]], { axis: 'z', n: 14, m })); k.at(0, -33.6, face - .4, () => k.lathe([[2.5, 0], [2.9, .5], [3.3, 0]], { axis: 'z', n: 14, m }))
  // the catches, a pair near the top of each half: a hinge, a round hollow, the lever over it
  k.mirror(() => { for (const [x, y, d] of [[9, -5.6, 0], [8.6, -26.4, -.4]]) { box(k, x, y + 2.9, face + d, 3.2, 1.6, .7, m, .2); k.at(x, y, face + d, () => k.lathe([[2.3, .1], [2.5, .7], [2.9, .6], [3.0, 0]], { axis: 'z', n: 12, m })); box(k, x, y - .7, face + d + .2, 2.0, 5.2, 1.3, black, .4) } box(k, 14.6, -6.6, z + D / 2 - 2, 1.2, 4, 4, black, .2) })
  // the raised cover near his back, the knobs, the socket of the aerial
  k.at(0, 1.9, z + 4.4, () => k.box(28.6, 4, 8.6, { m, b: 1.0 })); plate(k, [[-4, 3], [4, 3], [4, .4], [-4, .4]], z + 8.7, .2, black, 0)
  for (const [x, r, h] of [[-11.4, 1.9, 2.3], [-6.6, 1.3, 1.9], [-3, 1.3, 1.9], [4.6, 1.3, 1.9]]) k.at(x, 0, z + 12.2, () => k.lathe([[r * 1.2, 0], [r * 1.2, .5], [r, .7], [r, h], [0, h + .1]], { n: 10, m: black }))
  k.at(10.6, 0, z + 12.2, () => {
    k.lathe([[2.7, 0], [2.6, 1], [1.8, 2.9]], { n: 12, m: web }); k.lathe([[1.8, 2.9], [1.7, 4.2], [0, 4.4]], { n: 12, m: black }); const P = Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = lean * Math.min(1, t * 3.4); return [t, a] }); let y = 4, q = 0; const pts = P.map(([, a], i) => { if (i) { y += Math.cos(a) * up / 8; q += Math.sin(a) * up / 8 } return [0, y, q] })
    k.tube([[0, 3.8, 0], [0, 6.5, .3], [0, 8.5, 1.4], [0, 10, 3]], .95, { m: black, n: 7, step: 1 }); for (let i = 0; i < 8; i++) k.tube([pts[i], pts[i + 1]], i < 4 ? .55 : .42, { m: black, n: 5, step: 40 })
  })
  // the loops of the harness at its corners
  k.mirror(() => { box(k, 9.6, -1.6, z - 1.6, 4.4, 7, 1.6, web, .1); box(k, 14.9, -38, z + 1, .9, 5, 5, web, 0) })
}
/** The web harness of that radio on the trunk S: two wide straps over the shoulders with a buckle on the breast, back under the arms. */
export function radioHarness(k, S, { m = 'trim', x = .6 } = {}) { k.mirror(() => {
  strap(k, S, [[.5, 1.5], [.82, x + .24], [1.2, x], [1.72, x * 1.22], [2.2, 1.42], [2.05, 2.15], [1.8, 2.62]], 4.8, { m, h: .5, d: .8, seg: 3 }); strap(k, S, [[.5, 1.5], [.3, 2.1], [.16, 2.6]], 3.2, { m, h: .45, d: .7, seg: 3 })
}) }
/** The handset of that radio, in centimetres, hung up by its clip at y = 0: two cups that look to the breast, a grip with its switch between them. */
export const handset = (k, { m = 'metal' } = {}) => {
  k.tube([[0, -2.4, 3.4], [0, -5, 5.2], [0, -13.4, 5.2], [0, -16.4, 3.6]], 1.45, { m, n: 8, step: 1.5 }); for (const [y, r] of [[-2, 2.9], [-17, 2.7]]) k.at(0, y, 1, () => k.lathe([[0, -.6], [r * .8, -.6], [r, 0], [r, 1.9], [r * .7, 3], [0, 3.2]], { axis: 'z', n: 12, m })); k.at(1.2, -8.8, 5.8, () => k.box(1.5, 5, 1.5, { m: 'ink', b: .4 })); box(k, 0, .8, .2, 1.6, 3.4, .7, 'trim', .1)
}
/** The cord of that handset on the trunk S: a loop below it, up over his left shoulder and back to its socket on top of the radio. */
export function radioCord(k, S) {
  const at = (y, v, d) => S(S.to(y), v, d * CM), B = at(1.86, PI, .8), n = unit(sub(at(1.86, PI, 5), B)), end = [B[0] + 6.6 * CM, B[1] + 1.2 * CM + n[1] * 15.8 * CM, B[2] + n[2] * 15.8 * CM], up = [end[0] + .8 * CM, end[1] + 3.2 * CM, end[2] - n[2] * 2.6 * CM], top = at(2.24, 1.9, 1.7), mid = lerp3(top, up, .55); mid[1] = Math.max(top[1], up[1]) - .5 * CM
  k.tube([at(.86, .8, 3), at(.66, .9, 2), at(.7, 1.12, 1.7), at(1.2, 1.12, 1.7), at(1.8, 1.24, 1.7), at(2.16, 1.5, 1.8), top, mid, up, end], .42 * CM, { m: 'ink', n: 6, step: .16 })
}

// A scout of the intelligence and reconnaissance platoon of an infantry regiment, First Infantry Division, near Caumont in Normandy, late June 1944. He goes stooped along a hedge and looks out to his right, the carbine across his breast; on his back the radio that calls the guns, a tall olive steel box, its aerial bent back in the joint, the handset hooked to the harness. A wide net on the helmet, the light field jacket with the red one on his left sleeve, brown wool trousers, canvas leggings; field glasses, a map case at the hip, no haversack.
const SNEAK = { bow: .24, chest: .12 }, CASE = caseRings(SNEAK)
models['us-inf-scout-intelligence'] = {
  family: 'us-scouts', real: true,
  paint: { main: '#9a9366', panel: '#6b5634', trim: '#b09c6b', frame: '#63422b', metal: '#43474a', rubber: '#4f5538', glow: '#ffffff', accent: '#d8a27d', ink: '#15120f', glass: '#b3202c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.74, .62, .98], rot: [-.44, .95, .12], right: [-.6, -1, -.4], left: [.4, -1, -.1], palm: [-1, .1, 0], palm2: [.2, -.85, .4] }, bones: { foot: [.78, 1.5, -1.05], hip: [.54, 4.92], waist: 5.82, ...SNEAK }, look: -.5,
    gun: guns.carbine, coat: fieldJacket41({ patchOn: bigRedOne }), legs: woolTrousers(),
    head(k) { fieldFace(k, { who: 'c', stubble: .7, look: -.3 }); helmetM1(k, { net: 'trim', mesh: 10 }) },
    belt(k, S) { pistolBelt(k, S); for (const at of [.08, .15]) carbinePouch(k, S, { at }); firstAid(k, S, { at: -.1 }); canteen(k, S, { at: -.33 }); hang(k, S, BELT - .1, around(S, BELT, .28), () => { mapCase38(k); CASE.note(k) }, { off: 2.2 }) },
    chest(k, S) {
      caseStrap(k, S, { d: .5, rings: CASE.to(k) }); radioHarness(k, S); glassesOn(k, S, { y: 1.3 }); hang(k, S, 1.74, .78, () => handset(k), { off: 1.3 })
      radioCord(k, S)
    },
    back: (k, S) => hang(k, S, 1.86, PI, () => scr300(k), { off: .8 }),
  }),
}

// ================================================================ the dress of the last winter
/**
 * The field jacket of 1943: dark olive cotton down over the hips, a flap over its buttons (the edge at his right, so that none shows), two large full pockets on the breast and two slanting ones at the hips, each with a flap that ends in a point, a cord drawn in at the waist, straps on the shoulders, cuffs with one button.
 * m: cloth, wrap: the slot of the wool scarf that fills the open neck (null: the shirt shows), shirt: its slot, stud: buttons, long: how far it hangs below the waist, patchOn, rankOn(k, S): badges of the left arm, of both.
 */
export const jacket43 = ({ m = 'main', wrap = 'panel', shirt = 'panel', stud = 'ink', fat = .065, long = 1.5, patchOn = null, rankOn = null } = {}) => {
  const A = coats.feldbluse({ m }), rows = trunk(fat).map(r => { const y = -r[0], d = y > .3 && y < .7 ? .02 : y < .05 && y > -.05 ? -.02 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] })
  /** A flap with a point on the pockets of S: its upper edge from [y, v0] to [y1, v1], the point w along it. */
  const flap = (k, S, y, y1, v0, v1, w, h0, tip) => { const a = t => [lerp(y, y1, t), lerp(v0, v1, t)]; flat(k, S, [a(0), a(1), [a(1)[0] - h0, a(1)[1]], [a(w)[0] - tip, a(w)[1]], [a(0)[0] - h0, a(0)[1]]], { m, h: .045, size: .2 }) }
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); rankOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .42; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .02, { even: true, seg: 6 }); flat(k, S, [[y - .06, -1.05], [y - .06, -1.8], [y - .13, -2.0], [y - .2, -1.8], [y - .2, -1.05]], { m, h: .035 }); button(k, S, y - .13, -1.78, { m: stud, r: .95, d: .035 }); return S },
    torso(k) {
      const S = cloth(k, rows, { m, n: 26, seg: 2, id: 65, open: true, folds: [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.56, 1.35, .9, -.35, .05, .11], [.5, -1.35, .9, .35, .05, .11], [.3, .5, .5, -.3, .04, .1, .7], [.28, -.6, .5, .3, .04, .1, .7], [.3, 2.4, .9, -.2, .05, .11, 0], [.32, -2.4, .9, .2, .05, .11, 0]] })
      // the scarf: laid across in front, its ends inside the jacket
      if (wrap) { patch(k, S, [[1.7, .0], [1.95, .34], [2.34, .62], [2.34, -.62], [1.95, -.34]], wrap, { d: .05, size: .2, id: 84 }); pen(k, S, [[2.2, .3], [1.95, .1], [1.74, -.02]], .022, { d: .06, seg: 3 }); pen(k, S, [[2.1, -.26], [1.98, -.12], [1.9, .06]], .02, { d: .06, seg: 3 }) } else shirtNeck(k, S, { m: shirt, stud: 'frame', low: 1.6, wide: .32 })
      k.mirror(() => flat(k, S, [[1.66, -.02], [1.84, .14], [2.02, .3], [2.16, .42], [1.96, .74], [1.88, .62], [1.76, .72]], { m, h: .06, size: .22 })); foldCollar(k, S, ...openCollar({ neck: 2.62, start: [2.1, .36], tip: [1.84, .78], fall: .36 }), { m, off: .07, h: .04 })
      pen(k, S, [[1.68, -.12], [.9, -.13], [0, -.13]], .02, { even: true }); seam(k, S, [[1.62, .12], [.9, .12], [0, .12]], .014)
      const pads = [1, -1].map(side => softPocket(k, S, 1.5, .72, { side, w: 17.5, h: 19, deep: 2.6, flap: 0, corner: 1, pleat: false, m })), P = padded(S, pads); k.mirror(() => flap(k, P, 1.54, 1.56, .29, 1.16, .55, .26, .44))
      k.mirror(() => { flat(k, S, [[2.22, 1.36], [2.27, 1.55], [2.22, 1.74], [1.93, 1.75], [1.93, 1.36]], { m, h: .05 }); button(k, S, 2.2, 1.55, { m: stud, r: .75, d: .05 }); }); pen(k, S, [[1.8, 2.2], [1.72, PI], [1.8, 2 * PI - 2.2]], .017, { even: true, seg: 6, d: .03 })
      pen(k, S, [[.44, 1.5], [.44, PI], [.44, 2 * PI - 1.5]], .018, { even: true, seg: 8, d: .055 }); return P
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .04, fat).map(([y, z, w, f, r, e], i) => [y, z, w, f + [0, .02, .06, .1, .14][i], r, e]), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.7, 2.6, .8, .2, .045, .12], [-.75, -2.4, .8, -.2, .045, .12]] })
      pen(k, S, [[-.1, -.13], [-.6, -.13], [-long + .01, -.13]], .02, { even: true }); seam(k, S, [[-.1, .12], [-.6, .12], [-long + .02, .12]], .014); k.mirror(() => flap(k, S, -.42, -.47, .42, 1.18, .55, .18, .38)); return S
    },
  }
}
/** A knitted wool scarf wound once around the neck inside an open collar, on the trunk S: a soft roll that stands a little above the collar and goes over in front into what fills the opening (wrap of jacket43). */
export const neckScarf = (k, S, { m = 'panel', id = 84 } = {}) => {
  const soft = t => { const q = clamp(t, 0, 1); return q * q * (3 - 2 * q) }, at = (p, q) => {
    const v = (q * 2 - 1) * PI, a = Math.abs(v), front = 1 - soft((a - .35) / .75), back = (1 - Math.cos(v)) / 2, top = lerp(2.43, 2.66, back ** .8) + .016 * Math.sin(v * 5 + 1), bow = Math.sin(Math.min(1, p * 1.25) * PI / 2), fold = .03 * Math.sin(p * 13 + v * 1.5) * Math.sin(p * PI) ** .5
    const r = .375 + .13 * bow + fold, y = top + .05 * Math.sin(Math.min(1, p * 2) * PI) - .3 * p ** 1.4, ring = [Math.sin(v) * r, y, -.03 + Math.cos(v) * (r - .02) - Math.max(0, y - 2.4) * .12]; if (!front) return ring
    const low = S(S.to(lerp(2.3, 1.98 + .22 * v, p)), v, .06 + .05 * Math.sin(p * PI) + fold), w = front * soft((p - .15) / .7); return ring.map((x, i) => lerp(x, low[i], w))
  }
  surf(k, at, { m, ps: 12, qs: 40, id }); const on = (p, v) => { const q = (v / PI + 1) / 2, o = at(p, q), n = unit(cross(sub(at(p, q + .01), o), sub(at(p - .03, q), o))); return [o.map((x, i) => x + n[i] * .012), n] }
  for (const [p0, a, b] of [[.5, -1.5, 1.0], [.86, -.62, .5], [.3, -.5, 1.5]]) ribbon(k, Array.from({ length: 11 }, (_, i) => { const v = lerp(a, b, i / 10); return on(clamp(p0 - v * .115, .05, .97), v) }), .02, .001, { m: 'ink' })
}
/** The goggles of 1944 on a helmet, for its dress: one wide low lens with a notch for the nose in a deep frame of black rubber, 19 cm across, so that it spans nearly the whole front of the shell; an olive elastic band with a slide at each side. t: how low their middle sits (0 the crown, 1 the rim). */
export const goggles44 = ({ band = 'rubber', rubber = 'metal', lens = 'glass', slide = 'metal', t = .57 } = {}) => (k, H) => {
  const at = (a, q, d) => { const n = H.normal(a, q); return H(a, q).map((x, i) => x + n[i] * d) }, far = (p, q) => Math.hypot(...sub(p, q)), W = 9.3, down = far(H(0, t + .08), H(0, t - .08)) / .16, P = (x, y, d) => { const q = clamp(t - y / down, .05, .985); return at(x / (far(H(.3, q), H(-.3, q)) / .6), q, d) }
  const side = W / (far(H(.3, t), H(-.3, t)) / .6), on = (i, n = 18) => { const a = lerp(side - .04, 2 * PI - side + .04, i / n), q = t + .05 * Math.sin((a - side) / (2 * PI - side * 2) * PI); return [at(a, q, .3), H.normal(a, q)] }
  ribbon(k, Array.from({ length: 19 }, (_, i) => on(i)), 2.9, .35, { m: band }); for (const s of [1, -1]) ribbon(k, [0, 1, 2].map(i => { const a = s * (side + .13 + i * .05); return [at(a, t + .01, .62), H.normal(a, t)] }), 3.7, .35, { m: slide })
  // the outline, in centimetres: boxy, a notch in the middle below
  const A = [0, .02, .06, .13, .25, .45, .75, 1.05, 1.35, 1.5], N = 40, R = Array.from({ length: N }, (_, i) => { const e = i % 10, a = Math.floor(i / 10) * PI / 2 + (i % 20 < 10 ? A[e] : e ? PI / 2 - A[10 - e] : 0), s = Math.sin(a), c = Math.cos(a), x = W * Math.sign(s) * Math.abs(s) ** .66; return [x, c < 0 ? -4.1 * Math.abs(c) ** .6 + 2.7 * Math.exp(-((x / 1.9) ** 2)) : 3.9 * c ** .6] })
  const ring = (w, h, d) => R.map(([x, y]) => P(x * w, y * h, d)), rows = [ring(1, 1, -.1), ring(1.02, 1.03, 1.3), ring(.98, .95, 2.3), ring(.91, .8, 2.4), ring(.86, .7, 1.5)]
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m: rubber }); for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; k.quad(rows[r][j], rows[r][i], rows[r + 1][i], rows[r + 1][j]) } })
  // the lens: one even dark tone, and one slanting glint
  const L = ring(.87, .72, 1.6), n = H.normal(0, t), h = N / 2; k.one(() => { k.lathe([[0, 0], [0, 0]], { m: lens }); for (let i = -h / 2; i < h / 2; i++) { const g = j => L[(j + N) % N]; k.quad(g(h - i), g(h - i - 1), g(i + 1), g(i), n) } })
  dyed(k, { [lens]: [lens, true] }, () => k.one(() => { k.lathe([[0, 0], [0, 0]], { m: lens }); for (const [x, w] of [[3.4, 1.5], [1.2, .5]]) for (let i = 0; i < 3; i++) { const e = j => [x + (j / 3 - .5) * 1.5, lerp(-2.1, 2.3, j / 3)], [u, v] = [e(i), e(i + 1)]; k.quad(P(u[0], u[1], 1.85), P(u[0] + w, u[1], 1.85), P(v[0] + w, v[1], 1.85), P(v[0], v[1], 1.85), n) } }))
}
/** The canvas bag for the long magazines of the submachine gun, worn across the body: a flap down to the middle with one snap, a sling of web (slingStrap). In centimetres from the middle of its upper edge. */
export const magazineBag = (k, { m = 'trim', w = 21, h = 25, d = 6.4 } = {}) => { sack(k, w, h, d, { m, e: 5, top: .97, low: .95, n: 14 }); k.at(0, .2, d * .46, () => k.box(w * .96, 1.4, d * .9, { m, b: .4 })); plate(k, [[-w / 2 - .4, .8], [w / 2 + .4, .8], [w / 2 + .4, -9], [w / 2 - 3, -12.6], [-w / 2 + 3, -12.6], [-w / 2 - .4, -9]], d * .94, .8, m, .25); k.at(0, -10.6, d * .94 + .8, () => k.lathe([[1.2, 0], [1.2, .3], [.6, .7], [0, .75]], { axis: 'z', n: 8, m: 'metal' })) }
/** The web of that bag on the trunk S, from the left shoulder across breast and back to its two upper corners at the right hip, over the belt; hooks: the part on the pelvis, for belt(k, S). */
const bagStrap = (k, S, m = 'trim') => {
  // below the full pocket it hangs free as far as the belt
  const on = (y, v, d) => S(S.to(y), v, d * CM), A = on(.62, -.44, 1.5), B = on(.06, -1.1, 2.1), free = t => ({ at: lerp3(A, B, t), n: lerp3(S.normal(S.to(.6), -.44), S.normal(S.to(.06), -1.1), t) })
  overShoulder(k, S, [free(1), free(.5), free(0), [1.0, .0], [1.4, .5], [1.78, 1.02], { x: .74, z: .2 }, { x: .76, z: -.04 }, { x: .71, z: -.3 }, [1.86, 2.35], [1.55, 2.68], [1.08, 3.2], [.52, 3.7], { at: on(.06, 4.1, 2.1), n: S.normal(S.to(.06), 4.1) }], 3.8, { m, h: .45, d: 1.3, seg: 4 })
}
const bagHooks = (k, S, m = 'trim') => { for (const v of [-1.1, -2.17]) strap(k, S, [[.1, v], [BELT + .02, v], [BELT - .16, v], [BELT - .34, v]], 3.8, { m, h: .45, d: 2.1, seg: 2 }) }
/** The bag with a demolition charge, held by its sling: 0 is where the hand closes round the web, the bag hangs below. Olive canvas, flat and full, its flap shut by two pairs of tapes tied in bows, the wide web running round its narrow sides and its bottom. drop: how far below the hand its upper edge is. */
export const satchelCharge = (k, { m = 'rubber', web = 'trim', drop = 15, w = 27, h = 31, d = 10.5 } = {}) => k.at(0, -drop, 0, () => {
  k.at(0, 0, -d / 2, () => sack(k, w, h, d, { m, e: 6, top: .94, low: .97, n: 16 })); k.at(0, .1, 0, () => k.box(w * .93, 1.6, d * .92, { m, b: .6 }))
  const F = d / 2 - .1; plate(k, [[-w * .49, .9], [w * .49, .9], [w * .5, -10], [w * .49, -11.4], [-w * .49, -11.4], [-w * .5, -10]], F, .7, m, .2)
  for (const s of [1, -1]) {
    // a tape from the flap and one from below, their knot, two loops and two ends
    const x = s * 7.4, z = F + 1.0, tape = (pts, b = 1.7) => ribbon(k, pts.map(p => [p, [0, .1, 1]]), b, .3, { m: web, under: true })
    tape([[x, -4.6, z], [x + .3, -8, z + .5], [x, -12, z + .6]]); tape([[x - .3, -19.4, z - .4], [x - .2, -16, z], [x, -12.4, z + .4]]); k.at(x, -12.2, z + .8, () => k.box(2.4, 2.2, 1.5, { m: web, b: .5 }))
    for (const e of [1, -1]) { tape([[x, -12, z + .9], [x + e * 2.6, -10.6, z + 1.3], [x + e * 4.6, -11.4, z + .9], [x + e * 3, -12.8, z + .8], [x, -12.4, z + 1]], 1.3); tape([[x, -12.4, z + .7], [x + e * 1.8, -15, z + .8], [x + e * (2.6 + s * .5), -18.6, z + .2]], 1.5) }
  }
  // the web: from the fist down both narrow sides and under the bottom
  const side = w / 2 + .5; ribbon(k, [[[.6, drop - .6, 0], [1, .3, 0]], [[3.6, drop * .62, 0], [1, .5, 0]], [[side * .72, 4, 0], [1, .6, 0]], [[side, -1.4, 0], [1, .1, 0]], [[side + .1, -h * .5, 0], [1, 0, 0]], [[side - .3, -h + 1.4, 0], [1, -.4, 0]], [[side - 3, -h - .5, 0], [.2, -1, 0]], [[0, -h - .7, 0], [0, -1, 0]], [[-side + 3, -h - .5, 0], [-.2, -1, 0]], [[-side + .3, -h + 1.4, 0], [-1, -.4, 0]], [[-side - .1, -h * .5, 0], [-1, 0, 0]], [[-side, -1.4, 0], [-1, .1, 0]], [[-side * .72, 4, 0], [-1, .6, 0]], [[-3.6, drop * .62, 0], [-1, .5, 0]], [[-.6, drop - .6, 0], [-1, .3, 0]]], 5, .35, { m: web, under: true }); k.at(0, drop, 0, () => k.box(2.6, 3.4, 5.4, { m: web, b: .7 }))
})

// A trooper of the 6th Cavalry Group who fights on foot in the West Wall east of the river Our, late February 1945, on his way to a pillbox: the bare helmet with the wide goggles of 1944, the dark field jacket of 1943 with a brown wool scarf in its neck, brown wool trousers in the boots with two buckles, a bag of magazines across the body. The Thompson is at his hip under the right arm, in his left hand a charge in its canvas bag swings by the sling.
models['us-inf-cavalry-rifleman'] = {
  family: 'us-scouts', real: true,
  paint: { main: '#66633f', panel: '#6f583a', trim: '#a8976a', frame: '#5e3d2a', metal: '#3f4244', rubber: '#4e5238', glow: '#ffffff', accent: '#d6a07c', ink: '#15120f', glass: '#2c3a3e' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.06, .22, .62], rot: [.05, .1, 0], right: [-.3, -1.8, -1], free: true }, bones: { foot: [.72, 1.6, -1.35], hip: [.54, 5.04], waist: 5.94, bow: .16, chest: -.1 }, look: .3,
    gun: thompsonM1A1, gunOptions: { long: true, sag: [-1, 0] }, left: { at: [1.78, -1.46, .72], rot: [.05, .42, .04], draw: k => cm(k, () => satchelCharge(k, { m: 'main' })), grip: { at: [0, 0, 0], bar: [-.41, 0, .91], back: [.91, .1, .41], thick: 1.8, pole: [.6, -.1, -1] }, swing: .04 },
    coat: jacket43(), legs: trousers({ m: 'panel', fat: .03, to: 1.44, puff: .1, wear: buckleBoots(), boots: buckleBoots().boots }),
    head(k) { fieldFace(k, { who: 'b', stubble: .9, tired: .6 }); helmetM1(k, { dress: goggles44({ t: .55 }) }) },
    belt(k, S) { pistolBelt(k, S); firstAid(k, S, { at: .12 }); canteen(k, S, { at: .4 }); hang(k, S, BELT - .2, around(S, BELT, -.26), () => magazineBag(k), { off: 2.0 }); bagHooks(k, S) },
    chest(k, S) { neckScarf(k, S); bagStrap(k, S) },
  }),
}

// ================================================================ the scout in Sicily
/** The 45th Infantry Division: a yellow thunderbird with hanging wings on a red square that stands on its point. patchOn of a jacket, or for badged(). */
export const thunderbird = (k, S, { red = 'glass', bird = 'glow', y = -.34, v = -1.45 } = {}) => {
  const B = sewn(k, S, y, v), both = P => { for (const e of [1, -1]) B.area(e > 0 ? P : P.map(([a, b]) => [-a, b]).reverse(), bird, .22) }; B.area([[0, 4.5], [4.5, 0], [0, -4.5], [-4.5, 0]], red, .12)
  B.area([[-.5, 1.5], [.6, 1.5], [.7, 2.1], [.3, 2.55], [-.2, 2.55], [-.9, 2.0], [-.4, 1.95]], bird, .22); B.area([[-.7, 1.5], [.7, 1.5], [.66, -.5], [1.3, -2.35], [-1.3, -2.35], [-.66, -.5]], bird, .22)
  both([[.66, 1.5], [2.3, 1.5], [2.3, .5], [.66, .5]]); both([[.98, .55], [2.3, .55], [2.3, -.6], [.98, -.6]]); both([[1.5, -.55], [2.3, -.55], [2.3, -1.6], [1.5, -1.6]])
}
/** A shirt or jacket C that has no badge of its own, with the badge on(k, S) sewn to its left sleeve. */
export const badged = (C, on) => ({ ...C, upper(k, a, s, bent) { const S = C.upper(k, a, s, bent); if (s > 0) on(k, S); return S } })

// A rifleman of the 45th Infantry Division who goes ahead of his company as its scout, Sicily, July 1943. On one knee behind the edge of a terrace he reports what he has seen: the hand radio with its rod drawn out at his left ear, the rifle upright in his right hand with its butt on the ground. Bare helmet, brown wool shirt with the thunderbird on the left sleeve, wool trousers, canvas leggings; a belt of clips, field glasses, one canteen, the bandage, no pack.
const SICILY = turned([.06, .8, -.6], [-.95, 0, -.3]), ORDER = turned([.1, .1, -1], [-.03, .995, .1])
models['us-inf-scout-garand'] = {
  family: 'us-scouts', real: true,
  paint: { main: '#8b774b', panel: '#75613d', trim: '#b9a979', frame: '#64402a', metal: '#42464a', rubber: '#4f5538', glow: '#e9b634', accent: '#cf9a74', ink: '#15120f', glass: '#b3202c' },
  build(rig, u) {
    const K = kneeling({ bones: { chest: .12, bow: .1 } }), G = guns.garand
    return soldier(rig, u, {
      pose: { place: [-1.4, -.33, 1.26], rot: ORDER.rot, right: [-.8, -1, -.5], free: true }, bones: K.bones, look: -.25, more: K.more,
      gun: { ...G, trigger: false, grip: { ...G.grip2, at: [0, -1.6, 24], bar: [0, 0, 1], back: [-.95, -.3, 0] } },
      left: { at: SICILY.at([.58, 2.94, .26], [0, 8.4, 7.3]), rot: SICILY.rot, draw: k => cm(k, () => radio536.draw(k)), grip: { ...radio536.grip, at: radio536.grip.at.map(x => x * CM), pole: [1, -.75, -.1] }, swing: .02 },
      coat: K.coat(badged(woolShirt(), thunderbird)), legs: K.legs(woolTrousers(), { m: 'panel' }),
      head(k) { fieldFace(k, { who: 'a', stubble: .7, look: -.2 }); helmetM1(k, { strap: 'back' }) },
      belt(k, S) { cartridgeBelt(k, S); firstAid(k, S, { at: -.14, off: 3.4 }); canteen(k, S, { at: -.36, off: 3 }) },
      chest(k, S) { glassesOn(k, S, { y: 1.2 }) },
    })
  },
}

// ================================================================ the mechanised cavalry in Italy
/** The older goggles of 1938 on a helmet, for its dress: two large lenses like drops, each in a bright metal rim, joined by a hinge over the nose, on a cushion of brown leather; a short leather tab at each side and a brown elastic band round the shell. rim: [slot, light tone or not] of the bright aluminium; t: how low their middle sits (0 the crown, 1 the rim). */
export const goggles38 = ({ band = 'trim', leather = 'frame', steel = 'metal', rim = ['glass', true], lens = 'glass', t = .58 } = {}) => (k, H) => {
  const at = (a, q, d) => { const n = H.normal(a, q); return H(a, q).map((x, i) => x + n[i] * d) }, far = (p, q) => Math.hypot(...sub(p, q)), down = far(H(0, t + .08), H(0, t - .08)) / .16, P = (x, y, d) => { const q = clamp(t - y / down, .05, .985); return at(x / (far(H(.3, q), H(-.3, q)) / .6), q, d) }, side = 9.2 / (far(H(.3, t), H(-.3, t)) / .6)
  ribbon(k, Array.from({ length: 19 }, (_, i) => { const a = lerp(side, 2 * PI - side, i / 18), q = t + .06 * Math.sin(i / 18 * PI); return [at(a, q, .3), H.normal(a, q)] }), 2.2, .3, { m: band }); for (const s of [1, -1]) ribbon(k, [-.02, .05, .12].map(d => [at(s * (side + d), t + .005, .6), H.normal(s * (side + d), t)]), 2.6, .4, { m: leather })
  // half the outline, from over the nose round to below it, in centimetres
  const O = [[.35, 1.5], [1.6, 2.0], [3.4, 2.6], [5.4, 2.8], [7.2, 2.3], [8.4, 1.1], [8.7, -.5], [8.1, -2.1], [6.8, -3.3], [5.0, -3.8], [3.3, -3.4], [2.0, -2.2], [1.1, -.8], [.35, -.2]], C = [4.7, -.4], N = O.length, grow = (e, f = e) => O.map(([x, y]) => [C[0] + (x - C[0]) * e, C[1] + (y - C[1]) * f]), all = (rows, m) => k.mirror(() => k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; k.quad(rows[r][j], rows[r][i], rows[r + 1][i], rows[r + 1][j]) } }))
  const ring = (e, f, d) => grow(e, f).map(([x, y]) => P(x, y, d)); all([ring(1.1, 1.16, -.1), ring(1.12, 1.18, .9), ring(1.0, 1.0, 1.5)], leather); dyed(k, { [steel]: rim }, () => all([ring(1.03, 1.04, 1.2), ring(1.02, 1.03, 2.1), ring(.9, .87, 2.2), ring(.88, .85, 1.7)], steel))
  const L = ring(.89, .86, 1.8), mid = P(C[0], C[1], 2.1), n = H.normal(.25, t); k.mirror(() => k.one(() => { k.lathe([[0, 0], [0, 0]], { m: lens }); for (let i = 0; i < N; i++) k.tri(mid, L[(i + 1) % N], L[i], n) }))
  dyed(k, { [lens]: [lens, true] }, () => k.one(() => { k.lathe([[0, 0], [0, 0]], { m: lens }); for (const x of [-5.4, 4.0]) for (let i = 0; i < 2; i++) { const e = j => [x + (j / 2 - .5) * 1.6, lerp(-2.2, 1.5, j / 2)], [u, v] = [e(i), e(i + 1)]; k.quad(P(u[0], u[1], 2.15), P(u[0] + 1.3, u[1], 2.15), P(v[0] + 1.3, v[1], 2.15), P(v[0], v[1], 2.15), H.normal(x / 12, t)) } }))
  const [b, bn] = [P(0, .6, 2.0), H.normal(0, t)]; dyed(k, { [steel]: rim }, () => k.at(...b, () => k.box(1.5, 2.3, .9, { m: steel, b: .2 }), [-Math.asin(clamp(bn[1], -1, 1)), 0, 0]))
}
/** The flare pistol M8 of 37 mm: a short very thick barrel with a ring of studs at its mouth, a rail on top, two curved levers like horns behind it, a flat black frame, a steep grip with dark plates. It is held as guns.pistol: in centimetres, the barrel along Z at y = 0. */
export const pistolM8 = { len: 24, grip: { at: [0, -7.6, -6.2], bar: [0, .9, .43], thick: 2.8 }, grip2: { at: [0, 0, 6], thick: 4.6 }, muzzle: 12.4, draw(k, { m = 'metal', wood = 'ink' } = {}) {
  const flat = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b })
  k.lathe([[0, 1.2], [2.45, 1.2], [2.45, 9.4], [2.75, 9.5], [2.75, 10.4], [2.5, 10.5], [2.5, 11.4], [2.75, 11.5], [2.75, 12.4], [2.1, 12.4], [2.0, 10.6]], { axis: 'z', n: 16, m }); k.lathe([[2.05, 11.2], [0, 11.25]], { axis: 'z', n: 12, m: 'ink' }); for (const a of [PI / 4, 3 * PI / 4, -PI / 4, -3 * PI / 4]) k.at(Math.cos(a) * 2.7, Math.sin(a) * 2.7, 10.95, () => k.box(.8, .8, .9, { m, b: .1 }))
  k.at(0, 2.7, 5.2, () => k.box(1.6, .9, 6.4, { m, b: .15 })); flat([[-4.6, 2.2], [1.5, 2.5], [1.5, -3.2], [3.4, -3.4], [3.2, -4.6], [-.8, -4.9], [-3.2, -5.4], [-7.2, -3.6], [-6.4, -.6]], 3.0)
  k.tube([[0, 2.2, .2], [0, 4.0, -.1], [0, 5.4, -1.2], [0, 6.0, -2.8]], .45, { m, n: 5, step: 1 }); k.tube([[0, 1.6, -4.4], [0, 2.6, -5.8], [0, 4.0, -6.6], [0, 5.2, -6.6]], .5, { m, n: 5, step: 1 }); k.tube([[0, -4.4, -1.6], [0, -7.4, -1.0], [0, -8.2, .9], [0, -7.0, 2.8], [0, -4.4, 3.2]], .4, { m, n: 5, step: 2 }); k.tube([[0, -4.4, .8], [0, -6, .6], [0, -7, 1.3]], .4, { m, n: 5, step: 1 })
  flat([[-6.9, -2.4], [-2.8, -4.6], [-4.0, -7.6], [-6.4, -14.6], [-7.2, -15.8], [-11.4, -14.4], [-10.9, -12.4], [-8.6, -6.4]], 3.3, wood, .7)
} }
/** tankJacket() with the knitted collar, cuffs and waistband in a darker tone of its own cloth. tone: how dark they are; raised: the arm he holds up (1 the left one, -1 the right one), whose cuff would come out light without it; o: the other options of tankJacket. Uses the slot glow. */
export const tanJacket = ({ m = 'main', tone = .42, raised = 0, ...o } = {}) => Object.fromEntries(Object.entries(tankJacket({ m, knit: 'glow', ...o })).map(([part, fn]) => [part, (k, ...a) => toned(k, { glow: [m, tone] }, () => fn(k, ...a), { up: part === 'fore' && a[1] === raised ? [0, -1, 0] : [0, 1, 0] })]))

// A trooper of the 91st Cavalry Reconnaissance Squadron, the scouts of the Fifth Army, dismounted from his armoured car near Cassino, March 1944. The rifle under his right arm, with the left hand he lifts the thick flare pistol to give the signal agreed on. The goggles of 1938 on a bare helmet, the short tan winter jacket of the tank troops with its zipper and knitted collar, an olive scarf in its neck, brown wool trousers that hang loose over the shoes; a belt of clips on web suspenders, field glasses on the breast, one canteen, no pack.
const SIGNAL = turned([-.02, .23, -1], [-.09, .93, .5])
models['us-inf-cavalry-scout'] = {
  family: 'us-scouts', real: true,
  paint: { main: '#a8946a', panel: '#6f5b3a', trim: '#b0a077', frame: '#5f3d28', metal: '#45494b', rubber: '#4c5236', glow: '#ffffff', accent: '#d3a07b', ink: '#15120f', glass: '#7f8272' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.16, .1, .74], rot: [.1, .2, 0], right: [-.3, -1.4, -1], free: true }, bones: { foot: [.7, 1.1, -1.0], hip: [.54, 5.12], waist: 6.02, bow: .06, chest: -.12 }, look: .2,
    gun: guns.garand, left: { at: SIGNAL.at([1.95, 4.4, 1.15], [0, -7.6, -6.2]), rot: SIGNAL.rot, draw: k => cm(k, () => pistolM8.draw(k)), grip: { ...pistolM8.grip, at: pistolM8.grip.at.map(x => x * CM), back: [1, 0, .1], pole: [.9, -.5, .1] }, swing: .02 },
    coat: tanJacket({ raised: 1, open: 1.6, neck: (k, S) => shirtNeck(k, S, { m: 'panel', stud: 'frame', low: 1.66, wide: .3 }) }), legs: looseTrousers({ m: 'panel', fat: .035, cap: false }),
    head(k) { fieldFace(k, { who: 'c', stubble: .8, tired: .4, look: .2 }); helmetM1(k, { dress: goggles38() }) },
    belt(k, S) { cartridgeBelt(k, S); firstAid(k, S, { at: -.14, off: 3.4 }); canteen(k, S, { at: -.4, off: 3 }) },
    chest(k, S) { neckScarf(k, S); suspenders(k, S, { top: 2.04 }); glassesOn(k, S, { y: 1.15 }) },
  }),
}
