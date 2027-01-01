// Soviet submachine gunners: whole companies armed with the PPSh.
import { around, BELT, button, cloth, coats, face, gear, grenades, guns, hang, helmets, patch, pen, shoulderBoard, skirt, soldier, surf, trousers, trunk, wraps } from './people.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { elbow, fieldFace, flat, seam } from './us-dress.js'
import { belt, grenadeBag, drumPouch, sharovary as breeches, ssh40, telogreika } from './su-dress.js'

export const models = {}
const PI = Math.PI

/**
 * The tunic of 1943 for the ranks: pulled over the head, a standing collar with two buttons and a white band sewn inside, three buttons on a hidden-edge strip down to the breast, no pockets, field boards on the shoulders with a red edge, cuffs with one seam and two buttons, a long skirt under the belt.
 */
export const tunic43 = ({ m = 'main', edge = 'glow', stud = 'trim', white = 'glass', long = 1.5, fat = .045 } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper: A.upper,
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .36; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .018, { even: true, seg: 6 }); for (const h of [.09, .24]) button(k, S, y - h, -1.9, { m: stud, r: .7 }); return S },
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: 65, folds: [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.24, .6, .7, .12, .045, .1], [.26, -.65, .7, -.12, .045, .1], [.3, 2.3, .9, -.2, .05, .11, .7], [.32, -2.3, .9, .2, .05, .11, .7]], open: true })
      // the standing collar, the white band just above its edge, its open front edge and two buttons
      const at = (p, q, d) => { const a = q * 2 * PI, c = Math.cos(a), r = lerp(.52, .445, p) + d; return [Math.sin(a) * r, lerp(2.13, 2.5, p) - lerp(.1, .13, p) * c, -.01 + c * (r - .02)] }
      k.one(() => { surf(k, (p, q) => at(p, q, .03), { m, ps: 2, qs: 22 }); surf(k, (p, q) => at(1, q, .03 - .05 * p), { m, ps: 1, qs: 22 }); surf(k, (p, q) => at(1 - p, q, -.02), { m, ps: 2, qs: 22 }) })
      surf(k, (p, q) => { const v = at(1, q, .005 - .015 * p); v[1] += .035 * (1 - p); return v }, { m: white, ps: 1, qs: 22 })
      k.at(.02, 0, 0, () => { for (const p of [.22, .74]) { const [, y, z] = at(p, 0, .03); k.at(.03, y, z, () => k.lathe([[.036, 0], [.03, .028], [0, .03]], { axis: 'z', n: 7, m: stud })) } })
      flat(k, S, [[2.14, -.1], [2.14, .12], [1.02, .1], [1.02, -.09]], { m, h: .035 }); seam(k, S, [[1.12, -.09], [1.12, .1]]); for (const y of [1.98, 1.6, 1.22]) button(k, S, y, .01, { m: stud, r: .8, d: .04 })
      k.mirror(() => shoulderBoard(k, S, { m, edge, stud, w: 5.4 })); pen(k, S, [[1.86, 1.9], [1.78, PI], [1.86, 2 * PI - 1.9]], .017, { even: true }); return S
    },
    pelvis(k) { return cloth(k, skirt(long, .17, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.6, .7, .7, .35, .05, .11], [-.62, -.8, .7, -.35, .05, .11], [-.66, 2.4, .8, .3, .05, .11], [-.7, -2.5, .8, -.3, .05, .11], [-1.1, 1.5, .7, .3, .04, .11], [-1.1, -1.5, .7, -.3, .04, .11]] }) },
  }
}
/** The wide trousers of the ranks, very full at hip and thigh and close at the knee, with a second layer of cloth on the knees (knees: its slot, null for none), tucked into black boots. */
export const sharovary = ({ m = 'main', boot = 'metal', knees = m } = {}) => {
  const J = wraps.jackboots({ m: boot }), o = { id: 67, d: .028, size: .3 }
  const T = trousers({ m, cut: 'full', fat: .03, to: .6, puff: .1, boots: { m: boot, cap: false, laces: false }, wear: Object.assign((k, b, s, S) => { if (S && knees) patch(k, S, [[.26, -.84], [.26, .84], [-.34, .78], [-.42, .5], [-.42, -.5], [-.34, -.78]], knees, o); J(k, b, s) }, { foot: J.foot, boots: J.boots }) })
  return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); if (knees) patch(k, S, [[-a + .42, -.7], [-a + .5, -.4], [-a + .5, .4], [-a + .42, .7], [-a - .22, .84], [-a - .22, -.84]], knees, o); return S } }
}

// A private of a company of submachine gunners in a rifle regiment, Belarus, summer 1944, on the march to the next village: the plain round helmet, a sun-bleached tunic with a standing collar and shoulder boards edged in raspberry red, wide trousers in black boots, a brown leather belt with a round drum pouch, spade and water bottle, the tent cape rolled over the left shoulder, and the PPSh-41 with its drum across the breast.
models['su-inf-smg-regular'] = {
  family: 'su-submachine-gunners', real: true,
  paint: { main: '#9c8d61', panel: '#6f6b48', trim: '#8d7c48', frame: '#643e29', metal: '#34322e', rubber: '#4b5139', glow: '#86102a', accent: '#d8a581', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.66, .62, 1.0], rot: [-.42, .98, .1], right: [-.7, -.6, -.9], left: [.8, -1, -.05], palm: [-1, .1, 0] }, bones: { foot: [.56, .95, -.7], bow: .05 }, look: .02,
    gun: guns.ppsh41, coat: tunic43(), legs: sharovary(),
    head(k) { fieldFace(k, { who: 'd', stubble: .9 }); helmets.ssh40(k, { web: 'trim', id: 72 }) },
    belt(k, S) {
      gear.belt(k, S, { m: 'frame', w: 4.4, buckle: 'prong' }); hang(k, S, BELT - .1, around(S, BELT, .16), () => gear.drumPouch(k, { m: 'panel', web: 'frame' }), { off: .6 })
      hang(k, S, BELT - .05, around(S, BELT, -.33), () => gear.spade(k, { m: 'panel' }), { off: .6 }); hang(k, S, BELT - .1, around(S, BELT, .38), () => gear.flask(k, { m: 'panel', cap: 'metal' }), { off: .6 })
    },
    chest: (k, S) => gear.capeRoll(k, S, { m: 'panel', tie: 'frame' }),
  }),
}

// ================================================================ the steel breastplate
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const rows = (R, y) => { let i = 0; while (i < R.length - 2 && y < R[i + 1][0]) i++; const a = R[i], b = R[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.map((x, j) => lerp(x, b[j], t * t * (3 - 2 * t) * .4 + t * .6)) }
/**
 * The steel breastplate SN-42, in chest(k, S) of a man with telogreika() or another thick coat: a plate from the neck to the belt, on his left with a lug that hooks over the shoulder, on his right cut away for the butt; under it a shorter round plate for the belly, hung on two straps, the joint covered by a band of canvas; a thick roll of canvas in the cut for the neck; canvas straps across the open back with a steel hook at his right side.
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
    gun: guns.ppsh41, left: { at: [1.5, -.5, .95], rot: [.5, 0, -.1], draw: k => k.at(0, 0, 0, () => grenades.rgd33(k), [0, 0, 0], .0567), grip: { at: [0, -.33, 0], bar: [0, 1, 0], back: [1, 0, .1], pole: [.6, -.6, -1], thick: 1.6 }, swing: .03 },
    coat: sleeveless(telogreika(), tunic43({ m: 'trim' })), legs: breeches({ m: 'trim' }),
    head(k) { face(k, { who: 'c', beard: .7 }); ssh40(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); drumPouch(k, S, { at: .31 }); grenadeBag(k, S, { at: -.34 }) },
    chest: (k, S) => plateSN42(k, S),
  }),
}
