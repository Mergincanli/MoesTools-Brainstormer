// The clothes, the webbing and the gear of the British army of World War II, for every British model: battledress of its patterns, denims, smock, jerkin, helmets with their nets, the web equipment of 1937, badges on the sleeve, tools.
// Measured on museum pieces and on photographs of men who wear it. As in people.js, clothes are drawn in the units of the man and gear in centimetres.
// The colours are free, but every tool starts from this order: main the serge, panel the helmet and dark green things, trim webbing, frame wood, hair and brown leather, metal steel and black leather, rubber red (badges), glass brass, accent the skin.
import { cover } from '../../beasts.js'
import { fin, lerp, unit, cross, sub, dot } from '../../forms.js'
import { headShape } from './body.js'
import { surf, cloth, coats, trousers, shell, round, lay, hang, strap, pen, patch, pocket, button, sack, ribbon, around, guns, trunk, skirt, cm, CM, BELT } from './people.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x)
/** Begins a shape of one surface for k.tri and k.quad. id: shapes with the same id have no line of the pen between them. */
const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
export const flat = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A box whose upper edge is at y: w wide, h high, from z on d thick. */
export const block = (k, x, y, z, w, h, d, m, b = .2, rot) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }), rot)
export const stud = (k, x, y, z, m = 'glass', r = .85) => k.at(x, y, z, () => k.lathe([[r, 0], [r * .8, .4], [0, .5]], { axis: 'z', n: 7, m }))
/** A buckle of the webbing: a flat frame of brass with the strap through it. */
export const buckle = (k, x, y, z, w = 3.6, m = 'glass', web = 'trim', rot) => k.at(x, y, z, () => { k.at(0, 0, .3, () => k.box(w, 2.5, .6, { m, b: 0 })); k.at(0, 0, .7, () => k.box(w - 1.3, 1.1, .4, { m: web, b: 0 })) }, rot)

// ================================================================ his stance
/** For soldier({ more }): sets each foot where it stands ([x, z], from the middle of the man, and how far it turns out) and leans hips and shoulders against each other. tilt: the hip above the standing leg goes up, lean: the shoulders to a side, turn: the hips around. */
export const stance = ({ left, right, tilt = 0, lean = 0, turn = 0 } = {}) => r => {
  const L = r.p.legs; for (const [l, f] of [[L[0], left], [L[1], right]]) if (f) { l.to = [f[0], f[1]]; l.yaw = f[2] ?? l.yaw }
  r.p.hips.rotation.z = tilt; r.p.chest.rotation.z = lean; const step = r.p.hips; if (turn) { const was = r.p.step; r.p.step = (...a) => { const s = was(...a); step.rotation.y += turn; return s } }
}

// ================================================================ his face
/** What a tired man of thirty has in his face: a crease from the nose to the corner of the mouth, a line under each eye and on the forehead; beard: dots of a beard of three days on jaw, lip and chin. Draw it after face(k) with the same who. */
export const weary = (k, { who = 'a', beard = 0, m = 'ink', lines = 1 } = {}) => cm(k, () => {
  const H = headShape(who), on = (x, y, d) => { const p = H.front(x, y); return [x, y, p[2] + d] }
  const line = (pts, w) => free(k, m, () => { const P = pts.map(([x, y]) => on(x, y, .09)); for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], t = unit(sub(b, a)), s = unit(cross([Math.sign(a[0]) * .4, 0, 1], t)), e = j => w * .5 * Math.sin(PI * clamp(j / (P.length - 1), .12, .88)), q = [a.map((x, j) => x + s[j] * e(i)), a.map((x, j) => x - s[j] * e(i)), b.map((x, j) => x - s[j] * e(i + 1)), b.map((x, j) => x + s[j] * e(i + 1))]; k.quad(...q, [Math.sign(a[0]) * .3, 0, 1]) } })
  if (lines) for (const s of [1, -1]) { line([[1.9, 9.2], [2.7, 8.2], [3.2, 7.1], [3.3, 6.1]].map(([x, y]) => [x * s, y]), .15 * lines); line([[1.9, 12.2], [2.9, 11.7], [4.1, 11.7], [4.9, 12.2]].map(([x, y]) => [x * s, y]), .13 * lines) }
  if (beard) free(k, m, () => { for (let i = 0; i < beard * 90; i++) { const u = (i * .61803) % 1, v = (i * .7548777) % 1, x = (u * 2 - 1) * 5.6, y = 2.2 + v * (Math.abs(x) > 3.4 ? 6 : 5.6); if (Math.abs(x) < 2.7 && Math.abs(y - 6.3) < .75) continue; const p = on(x, y, .06), r = .085; if (p[2] < -50) continue; k.tri([p[0] - r, p[1] - r, p[2]], [p[0] + r, p[1] - r, p[2]], [p[0], p[1] + r, p[2] + .02], [x * .1, 0, 1]) } })
})

// ================================================================ the helmets
/** A net of square mesh over a helmet H, in the colour of its cords and without lines of the pen: n cords each way. id: that of the shell. */
export const mesh = (k, H, { m = 'main', n = 9, w = .3, d = .16, id = 77, step = 2.3 } = {}) => {
  // the place on the shell above a point of a grid that lies over the crown: far from the middle it runs down the side
  const at = (x, z) => { const a = Math.atan2(x, z), r = Math.hypot(x, z), R = 12.6, t = clamp(Math.asin(clamp(r / R / 1.42, 0, 1)) / (PI / 2) * 1.02 + r / R * .26, 0, .985), q = H.normal(a, t); return [H(a, t).map((e, i) => e + q[i] * d), q, r / R] }, lim = 1.36 * 12.6
  free(k, m, () => { for (let i = -n; i <= n; i++) for (const f of [0, 1]) { const o = i / n * lim * .97, l = Math.sqrt(Math.max(0, lim * lim - o * o)), N = Math.max(3, Math.round(l * 2 / step)); let was = null; for (let j = 0; j <= N; j++) { const s = -l + 2 * l * j / N, [p, q] = f ? at(o, s) : at(s, o), [g] = f ? at(o + .1, s) : at(s, o + .1), x = unit(sub(g, p)).map(e => e * w / 2); if (was) { const A = [was.p.map((e, c) => e + was.x[c]), was.p.map((e, c) => e - was.x[c]), p.map((e, c) => e - x[c]), p.map((e, c) => e + x[c])], c = cross(sub(A[2], A[0]), sub(A[3], A[1])); if (dot(c, q) < 0) A.reverse(); k.quad(...A, [was.q, was.q, q, q]) } was = { p, q, x } } } }, id)
}
/** Rags of brown and green sacking knotted into the net: limp strips with a loose end [angle, height t from the crown 0 to the rim 1, length, turn, slot]. */
export const RAGS = [[.5, .5, 7, .5, 'main'], [-.5, .78, 7.4, -.3, 'trim'], [1.35, .62, 7, .25, 'main'], [-1.4, .5, 7.4, .7, 'trim'], [2.2, .55, 7.6, -.5, 'main'], [-2.3, .72, 7.4, .3, 'trim'], [3.0, .5, 7.4, .1, 'main'], [.1, .2, 6.4, 1.1, 'trim'], [.95, .86, 6.6, -.2, 'trim'], [-1.05, .86, 6.6, .3, 'main'], [2.7, .88, 7, .2, 'trim'], [-2.9, .28, 6, -.8, 'main'], [-.1, .56, 5, .2, 'main'], [-.8, .3, 6, -.9, 'main'], [1.9, .84, 6, -.4, 'main']]
export const rags = (k, H, list = RAGS, id = 77) => { list.forEach(([a, t, l, turn, m], n0) => {
  const at = (p, q, lift) => { const s = (p - .5) * l, bend = Math.sin(p * 5 + n0) * .7, w = [.7, 1.5, 1.1, 1.7, .8][Math.round(p * 4)] * (q * 2 - 1), x = s * Math.cos(turn) - (w + bend) * Math.sin(turn), y = s * Math.sin(turn) + (w + bend) * Math.cos(turn), aa = a + x / (9 + 4 * t), tt = clamp(t - y / 19, .03, .985), h = H.normal(aa, tt); return H(aa, tt).map((e, j) => e + h[j] * lift) }
  surf(k, (p, q) => at(p, q, .3 + .35 * (1 - Math.abs(q * 2 - 1)) * (1 + .6 * Math.sin(p * 9 + n0)) + (p > .8 ? (p - .8) * 4 : 0)), { m, ps: 4, qs: 2, id })
}) }
/** The strap of the helmet: an elastic web band that lies against the cheeks and under the chin. x, y, z: where it leaves the liner. */
export const chin = (k, { m = 'trim', x = 8.3, y = 14.6, z = -.2, w = 1.7, up = false } = {}) => {
  const P = up ? [[x, y, z], [x + .6, y + 1.6, 5], [6.4, 18.6, 11.4], [0, 19.2, 13.4]] : [[x, y, z], [7.9, 9.4, 1.4], [5.8, 3.6, 4.8], [2.6, 1.0, 6.6], [0, .5, 7.0]], N = 10, sm = t => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? [-c[0], c[1], c[2] - .4]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  k.mirror(() => ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const p = sm(i / N); return [p, unit([p[0], (p[1] - 10) * .3, p[2] * .55])] }), w, .3, { m }));
}
/** The Mk II, the flat dish: a bowl of 29 by 31 cm over all with a brim that dips at the sides. net: the slot of a net, rag: true or a list of rags, strap: 'chin' or 'up' (over the brim). */
export const mk2 = (k, { m = 'panel', net = null, rag = false, strap: st = 'chin', web = 'trim', tilt = .06, id = 77 } = {}) => cm(k, () => {
  const H = shell(k, { top: 29, e: 2.12, z: -.6, tilt, bend: 1.3, m, id, bead: .35, size: a => [round(19.8, 19.4, 19)(a), round(11.2, 10.4, 11.4)(a)], rim: a => [round(17.7, 16.8, 16.6)(a), round(4.3, 3.9, 4.3)(a)] })
  if (net) mesh(k, H, { m: net, id }); if (rag) rags(k, H, Array.isArray(rag) ? rag : RAGS, id); if (st) chin(k, { m: web, y: 15.6, up: st === 'up' }); return H
})
/** The Mk III of 1944: deeper, level all around, its small brim falls towards the neck. */
export const mk3 = (k, { m = 'panel', net = null, rag = false, strap: st = 'chin', web = 'trim', tilt = .03, id = 77 } = {}) => cm(k, () => {
  const H = shell(k, { top: 29.8, e: 2.5, z: -.8, tilt, m, id, bead: .35, size: a => [round(19.4, 18.8, 18.4)(a), round(11.9, 11.1, 12.7)(a)], rim: a => [round(17.5, 15.4, 13.4, 12.6, 12.6)(a), round(1.9, 1.5, 1.4, 1.7, 2.1)(a)] })
  if (net) mesh(k, H, { m: net, id }); if (rag) rags(k, H, Array.isArray(rag) ? rag : RAGS, id); if (st) chin(k, { m: web, y: 13.6, up: st === 'up' }); return H
})

// ================================================================ the battledress
const TRUNK = 65, ARM = s => (s > 0 ? 61 : 62)
/** The trunk in a blouse: loose over the chest, it hangs over the belt a little before the band draws it in. */
export const blouseShape = (fat = .05) => [[-2.62, .1, .36, .35, .36, 2], [-2.42, .05, .43, .38, .42, 2], [-2.26, 0, .64, .42, .48, 2.1], [-2.06, -.02, .93, .5, .55, 2.2], [-1.8, -.02, 1.05, .6, .6, 2.4], [-1.4, 0, 1.06, .72, .63, 2.5], [-.95, .02, 1.03, .76, .63, 2.5], [-.5, .02, 1.0, .75, .63, 2.45], [-.2, .02, .99, .74, .63, 2.4], [-.04, .02, .93, .68, .58, 2.3], [.08, .02, .88, .64, .55, 2.3]].map(([y, z, w, f, b, e], i) => (i < 2 ? [y, z, w, f, b, e] : [y, z, w + fat, f + fat, b + fat, e]))
const BLOUSEFOLDS = [[1.5, 1.25, .8, .7, .05, .12], [1.48, -1.25, .8, -.7, .05, .12], [1.05, 1.15, .7, .5, .035, .1, 0], [1.05, -1.15, .7, -.5, .035, .1, 0], [.5, 1.3, .7, -.5, .05, .11], [.46, -1.3, .7, .5, .05, .11], [.3, .62, .5, -.7, .05, .1, .7], [.27, -.66, .5, .7, .05, .1, .7], [.2, .3, .4, .5, .035, .08, 0], [.34, 2.4, .8, -.5, .055, .12], [.32, -2.4, .8, .5, .055, .12], [.24, 3.0, .5, .3, .045, .1, .8], [1.3, 2.2, .7, .6, .045, .11, .7], [1.3, -2.2, .7, -.6, .045, .11, .7]]
/** The collar of the blouse: short and soft, it stands a little and falls over, its points in front. gap: half the angle it stays open, spread: how far the points fall to the side. */
export const softCollar = (k, { m = 'main', gap = .5, drop = .3, high = 2.6, out = .15, h = .045, id, w = .3, low = 0 } = {}) => {
  const at = (p, q, d = 0) => { const a = lerp(gap, 2 * PI - gap, q), s = Math.sin(a), c = Math.cos(a), e = bell(Math.min(q, 1 - q) / .13), back = Math.max(0, -c), r = lerp(.405, .45 + out + .03 * e, p ** .8) + d; return [s * r * 1.03, high + .07 * back - .1 * e * (1 + low) - p * (w + drop * e) + .06 * Math.sin(p * PI), .05 + c * r * .95 + e * p * .1] }
  surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: 18, id, turn: true }); surf(k, (p, q) => at(p, q, 0), { m, ps: 1, qs: 18, id })
  surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: 18, id, turn: true }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 4, qs: 1, id, turn: q === 0 })
}
/** The skin of his neck where it comes out of an open collar: for a man who bends forward and looks up. */
export const neckSkin = (k, { m = 'accent' } = {}) => k.at(0, 0, .07, () => k.lathe([[.5, 2.34], [.46, 2.42], [.41, 2.54], [.39, 2.7], [0, 2.72]], { n: 16, m, soft: true }), [0, 0, 0], [1, 1, .95])
/** The V of an open neck: the shirt without a collar, and the skin above it. to: how far down it goes, w: half its width at the top (an angle). */
export const openNeck = (k, S, { shirt = 'trim', to = 1.86, w = .42, skin = 'accent' } = {}) => {
  cover(k, S, { u: [S.to(2.52), S.to(to)], v: [q => -w * (1 - q) - .015, q => w * (1 - q) + .015], h: .028, m: shirt, b: 0, na: 4, nb: 2, sink: .02, worn: false })
  if (skin) cover(k, S, { u: [S.to(2.58), S.to(lerp(2.3, to, .35))], v: [q => -w * .62 * (1 - q) - .01, q => w * .62 * (1 - q) + .01], h: .05, m: skin, b: 0, na: 3, nb: 2, sink: .02, worn: false })
}
/**
 * The blouse of the battledress. pattern: 1937 and 1940 have hidden buttons and a pleat in the pockets of the breast, 1942 (the plain one) shows its buttons and has no pleats. neck: 'open' (the hook undone, the shirt shows), 'closed', or null for a neck of your own (then to: where its front is shut).
 * folds: more of them. m: serge, stud: buttons, shirt: its slot, badges(k, S, s): what is sewn on each sleeve, straps: false leaves out the shoulder straps, over(k, S): what comes on the trunk before the webbing.
 */
export const blouse = ({ m = 'main', pattern = 1940, neck = 'open', stud: st = 'frame', shirt = 'trim', fat = .05, badges, straps = true, over, folds = [], to = neck === 'open' ? 1.86 : 2.3 } = {}) => {
  const B = coats.battledress({ m, stud: st, fat }), plain = pattern > 1941
  return { ...B,
    upper(k, a, s, bent) { const S = B.upper(k, a, s, bent); badges?.(k, S, s); return S },
    torso(k) {
      const S = cloth(k, blouseShape(fat), { m, n: 26, seg: 2, id: TRUNK, folds: [...BLOUSEFOLDS, ...folds] })
      if (neck === 'open') openNeck(k, S, { shirt, to }); if (neck) softCollar(k, neck === 'open' ? { m, gap: .52 } : { m, gap: .1, drop: .2, high: 2.62 })
      // the front, left over right: its edge, and the seam beside it
      cover(k, S, { u: [S.to(to), S.to(-.02)], v: [-.075, .115], h: .035, m, b: .012, na: 6, nb: 1, sink: .02, worn: false }); if (!plain) pen(k, S, [[to - .1, .07], [1, .07], [.05, .07]], .022, { even: true, d: .05 })
      if (plain) for (const y of [2.08, 1.68, 1.28, .88, .48]) if (y < to) button(k, S, y, .01, { m: st, r: 1.0, d: .04 }); if (neck === 'open') button(k, S, 2.0, .2, { m: st, r: .9, d: .05 })
      k.mirror(() => {
        pocket(k, S, [1.7, .86], [.27, .97], { m, pleat: !plain, flap: .3, point: .2, stud: plain ? st : null })
        if (straps) { strap(k, S, [[2.3, 1.5], [2.14, 1.52], [2.0, 1.54]], 5, { m, h: .5 }); button(k, S, 2.27, 1.46, { m: st, r: .85, d: .04 }) }
      })
      over?.(k, S); return S
    },
    pelvis(k) { return cloth(k, [[-.06, .02, .9 + fat, .65 + fat, .56 + fat, 2.3], [.02, .02, .93 + fat, .68 + fat, .59 + fat, 2.3], [.26, .02, .93 + fat, .67 + fat, .6 + fat, 2.3], [.3, .02, .9 + fat, .63 + fat, .56 + fat, 2.3]], { m, n: 22, id: 67 }) },
  }
}
const SPAT = 66
/** The web anklet: 13 cm high, it curves over the instep and leaves the laces and the toe cap free; two short straps with a brass tip and a buckle on the outer side. For trousers({ wear }). y: where it comes out of the trousers. */
export const anklets = ({ m = 'trim', strap: st = m, metal = 'glass', y = 1.72 } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .05, 0, .33, .34, .36, 2], [y, 0, .365, .375, .395, 2], [y + .22, .01, .35, .365, .38, 2], [b - .2, .03, .325, .355, .355, 2], [b - .04, .03, .315, .365, .345, 2], [b + .05, .02, .27, .33, .3, 2]], { m, n: 14, id: SPAT, folds: [[-b + .28, .2, 1.0, .12, .022, .07, .7], [-b + .42, PI - .4, .8, -.1, .02, .06, .6]] })
  pen(k, S, [[-y, 2.05], [-b + .3, 2.05], [-b, 2.05]], .03, { even: true })
  for (const d of [.12, b - y - .06]) { strap(k, S, [[-y - d, .95], [-y - d, 1.7], [-y - d, 2.5]], 1.9, { m: st, h: .4, d: .05, seg: 3 }); lay(k, S, -y - d, 1.62, () => block(k, 0, 1.4, 0, 2.2, 2.8, .7, metal, .15), { d: .03 }); lay(k, S, -y - d, .98, () => block(k, 0, .95, .3, 1.2, 1.9, .5, metal, 0), { d: .03 }) }
}, { foot(k) { cloth(k, [[-.26, 0, .25, .3, .26, 2], [-.13, 0, .31, .355, .355, 2], [-.02, .01, .33, .405, .4, 2], [.08, .02, .35, .45, .425, 2.1], [.15, .02, .365, .475, .44, 2.2], [.165, .02, .335, .445, .41, 2.2]], { m, n: 16, id: SPAT }) } })
/**
 * The trousers of the battledress: wide, with the large pocket for the map on the front of the left thigh, the small one with pleats for the bandage below the belt on the right, one pocket behind on the right; they fall over the anklets. plain: the pattern of 1942 with buttons that show.
 * more(k, s, S): what is strapped to a thigh (s: 1 the left, -1 the right one). wear: another thing around the leg (then to: where the trousers end).
 */
export const serge = ({ m = 'main', anklet = 'trim', metal = 'glass', boot: bt = 'metal', plain = false, stud: st = 'frame', more, wear, to = 1.8, puff = .11, fat = .045 } = {}) => {
  const T = trousers({ m, fat, to, puff, wear: wear ?? anklets({ m: anklet, metal }), boots: { m: bt, shaft: wear ? 0 : 1.6 } })
  return { ...T,
    seat(k) {
      const S = T.seat(k); pen(k, S, [[-.1, .03], [-.7, .03], [-1.15, .02]], .03); pocket(k, S, [-.36, -.96], [-.92, -.34], { m, flap: .3, point: .12, stud: plain ? st : null, h: .04 }); for (const v of [-.72, -.54]) pen(k, S, [[-.58, v], [-.94, v]], .024, { even: true, d: .05 })
      pocket(k, S, [-.5, -1.1], [PI + .3, PI + .95], { m, flap: .26, point: .1, stud: plain ? st : null, h: .035 }); pen(k, S, [[-.2, PI], [-.8, PI], [-1.2, PI]], .03); return S
    },
    thigh(k, a, s) { const S = T.thigh(k, a, s); if (s > 0) { pocket(k, S, [-.24, -1.66], [-.42, 1.22], { m, flap: .24, point: .22, stud: plain ? st : null, h: .06 }) } more?.(k, s, S); return S },
  }
}

/** The denim overalls that are worn over the battledress for dirty work: the same cut in thin cotton that has faded, a size too large and full of creases. The blouse; options as blouse(). */
export const denim = (o = {}) => blouse({ fat: .1, stud: 'metal', folds: [[.9, .5, .5, .9, .04, .08], [.86, -.55, .5, -.9, .04, .08], [.7, 1.6, .5, .4, .05, .09], [.66, -1.7, .5, -.4, .05, .09], [1.0, 2.7, .6, .8, .045, .09], [.9, -2.7, .6, -.8, .045, .09], [.1, 1.0, .35, .4, .05, .08], [.08, -1.0, .35, -.4, .05, .08], [1.9, .75, .4, 1.0, .03, .07], [1.88, -.8, .4, -1.0, .03, .07]], ...o })
/** The trousers of the denims; options as serge(). */
export const denimLegs = (o = {}) => serge({ fat: .08, puff: .13, to: 1.76, stud: 'metal', ...o })

// ================================================================ badges on the sleeve
/** Runs fn in centimetres on the outer side of an upper sleeve, y below the shoulder: x to the right as you look at it. For badges(k, S, s). */
export const onSleeve = (k, S, y, fn, off = .35) => lay(k, S, y, -PI / 2, fn, { off })
/** The arched title of a regiment at the top of the sleeve: m its ground, ink: the slot of its letters, w: how long it is. */
export const title = (k, S, { m = 'rubber', letters = 'trim', y = .1, w = 9 } = {}) => onSleeve(k, S, y, () => { flat(k, Array.from({ length: 14 }, (_, i) => { const j = i < 7 ? i : 13 - i, t = j / 6 * 2 - 1; return [t * w / 2, (i < 7 ? 1.4 : -1.3) - t * t * 1.5] }), 0, .35, m, 0); if (letters) k.one(() => { for (let i = 0; i < 9; i++) { const t = (i - 4) / 4.6; k.at(t * w / 2, .05 - t * t * 1.5, .42, () => k.box(.5, 1.25, .12, { m: letters, b: 0 }), [0, 0, -t * .3]) } }) })
/** The strips below the sign of the division, 5 cm by 1.3: scarlet for the infantry, blue and red for the engineers (m2). n: how many. */
export const strips = (k, S, { m = 'rubber', m2 = null, n = 1, y = -.82 } = {}) => { for (let i = 0; i < n; i++) onSleeve(k, S, y - i * .11, () => { if (m2) { k.at(-1.3, 0, .15, () => k.box(2.6, 1.4, .35, { m: m2, b: 0 })); k.at(1.3, 0, .15, () => k.box(2.6, 1.4, .35, { m, b: 0 })) } else k.at(0, 0, .15, () => k.box(5.2, 1.4, .35, { m, b: 0 })) }) }
/** The sign of the 53rd (Welsh) Division: a red W on a bar, on khaki, with two red bars of the second brigade below. */
export const welshSign = (k, S, { m = 'rubber', ground = 'main', y = -.42 } = {}) => onSleeve(k, S, y, () => { flat(k, [[-3.5, 3.6], [3.5, 3.6], [3.5, -5.4], [-3.5, -5.4]], 0, .3, ground, 0); k.one(() => { for (const [x, r] of [[-2.0, .28], [-.72, -.28], [.72, .28], [2.0, -.28]]) k.at(x, 1.0, .4, () => k.box(.85, 4.4, .2, { m, b: 0 }), [0, 0, r]); for (const y0 of [-1.6, -3.1, -4.4]) k.at(0, y0, .4, () => k.box(5.8, y0 > -2 ? .7 : .75, .2, { m, b: 0 })) }) })

/** What a commando wears on both sleeves: the title of the commandos and below it the sign of Combined Operations, a dark blue shape with a round top and in red an anchor, a gun across it and wings above. For blouse({ badges }). m: its red, ground: its blue. */
export const commandoSigns = (k, S, { m = 'rubber', ground = 'ink' } = {}) => {
  title(k, S, { m: ground, letters: m, w: 8 })
  onSleeve(k, S, -.5, () => { flat(k, [...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [-Math.cos(a) * 3.1, .6 + Math.sin(a) * 2.9] }), [3.1, -3.4], [-3.1, -3.4]], 0, .3, ground, 0); k.one(() => { for (const [x, y, w, h, r] of [[0, .1, .6, 5, 0], [0, .5, 4.6, .55, 0], [1.6, .1, .55, 1, 0], [-.95, 1.7, 2, .6, .45], [.95, 1.7, 2, .6, -.45], [-.95, -2.1, 1.9, .6, -.5], [.95, -2.1, 1.9, .6, .5], [0, -1.3, 2.2, .45, 0]]) k.at(x, y, .4, () => k.box(w, h, .2, { m, b: 0 }), [0, 0, r]) }) })
}

// ================================================================ the web equipment of 1937
/** The belt, 5.7 cm wide: a hook of brass in front with a runner at each side. d: how far off the cloth. */
export const belt37 = (k, S, { m = 'trim', metal = 'glass', d = .5, y = BELT } = {}) => {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 5.7, { m, h: .6, d, seg: 9 })
  lay(k, S, y, 0, () => { for (const s of [1, -1]) k.at(s * 1.75, 0, .2, () => k.box(1.2, 6, .8, { m: metal, b: .15 })); k.at(0, 0, .3, () => k.box(2.8, 2.7, .7, { m: metal, b: .2 })); k.at(0, 2.2, .1, () => k.box(2.2, 1.2, .3, { m: 'ink', b: 0 })); k.at(0, -2.2, .1, () => k.box(2.2, 1.2, .3, { m: 'ink', b: 0 })) }, { off: d + .5 })
  for (const s of [1, -1]) lay(k, S, y, around(S, y, s * .075), () => k.box(1.1, 6.1, .6, { m: metal, b: .1 }), { off: d + .55 })
}
/** One of the two large pouches: 23 high, 12.5 wide, 7 deep, a lid with a tab and a press stud, a buckle above it for brace and pack. Hang it on the trunk at y = .74, v = .56: its lower third is below the belt. */
export const pouch37 = (k, { m = 'trim', metal = 'glass' } = {}) => {
  sack(k, 12.8, 23, 7, { m, e: 9, top: 1, low: .97, n: 14 }); k.at(0, .3, 3.7, () => k.box(13.3, 1.1, 7.6, { m, b: .35 })); flat(k, [[-6.7, .8], [6.7, .8], [6.8, -6.4], [6.1, -7.2], [-6.1, -7.2], [-6.8, -6.4]], 7, .65, m); block(k, 0, -4.4, 7.6, 3, 5.4, .45, m, .1); stud(k, 0, -5.9, 8.0, metal, 1.05)
  k.at(0, -17.8, 7.35, () => k.box(12, .3, .3, { m: 'ink', b: 0 })); block(k, 0, 6.2, .6, 2.6, 6.2, .6, m, 0); buckle(k, 0, 3.6, 1.1, 3.8, metal, m)
}
/** The straps in front. pack: the pair that carries the small pack, 5 cm broad over the shoulder with a hook of brass above the pouch, and a narrow one from there under the arm to its lower corner; else only the braces, which cross behind. x: where they run in front (an angle). */
export const straps37 = (k, S, { m = 'trim', metal = 'glass', pack = true, x = .56, d = .7, low = .74 } = {}) => k.mirror(q => {
  strap(k, S, [[low, x], [1.0, x * .98], [1.26, x * .98]], 2.6, { m, h: .5, d, seg: 2 })
  strap(k, S, pack ? [[1.24, x * .97], [1.62, x * 1.12], [2.0, x * 1.75], [2.2, 1.5], [2.06, 2.05], [1.86, 2.36], [1.7, 2.5]] : [[1.24, x * .97], [1.62, x * 1.12], [2.0, x * 1.75], [2.2, 1.5], [2.02, 2.1], [1.5, 2.62], [.95, PI - .08]], 5, { m, h: .55, d, seg: 3 })
  if (pack) { lay(k, S, 1.2, x * .98, () => { k.box(5.6, 1.5, .7, { m: metal, b: .1 }); k.at(0, -2.2, .1, () => k.box(3.4, 3.2, .6, { m: metal, b: .15 })); k.at(0, -2.2, .5, () => k.box(1.7, 1.3, .3, { m, b: 0 })) }, { off: d + .6 }); strap(k, S, [[1.06, x + .05], [.86, 1.05], [.64, 1.7], [.56, 2.4]], 2.6, { m, h: .5, d: d - .25, seg: 3 }) }
  else strap(k, S, [[.97, PI - .06], [.5, PI + .32], [.0, PI + .62]], 2.7, { m, h: .5, d: d + (q > 0 ? 0 : .3), seg: 3 })
})
/** The small carriers for five-round clips, for men who are no riflemen: a pair of pockets with a flap and a stud at each side of the buckle, above and in front of the belt. at: how far from the buckle. Draw them with belt(k, S). */
export const carriers37 = (k, S, { m = 'trim', metal = 'glass', at = .125, d = 1.1 } = {}) => { for (const s of [1, -1]) hang(k, S, BELT + .42, around(S, BELT, s * at), () => { block(k, 0, 1, 0, 14.6, 12.6, .7, m, .1); for (const x of [-3.7, 3.7]) k.at(x, 0, .6, () => { sack(k, 6.8, 10.6, 4.2, { m, e: 6, n: 10, top: .98, low: .94 }); k.at(0, .2, 2.2, () => k.box(7.2, .9, 4.6, { m, b: .3 })); flat(k, [[-3.6, .6], [3.6, .6], [3.6, -3.4], [0, -5.4], [-3.6, -3.4]], 4.2, .5, m, .1); stud(k, 0, -3.7, 4.7, metal, .8) }); block(k, 0, 5.6, .4, 2.6, 5.4, .6, m, 0); buckle(k, 0, 3.4, .8, 3.7, metal, m) }, { off: d }) }
/** The ends of the braces in front, where no large pouch covers them: they come through under the belt and hang down with their brass tips. */
export const frontEnds = (k, S, { m = 'trim', metal = 'glass', at = .125, l = 10, d = 1 } = {}) => { for (const s of [1, -1]) hang(k, S, BELT - .1, around(S, BELT, s * at), () => { block(k, 0, 0, 0, 2.6, l, .6, m, 0); block(k, 0, -l + 1.6, -.1, 2.8, 1.9, .9, metal, .1) }, { off: d, turn: s * .05 }) }
/** What hangs from the belt behind: the ends of the two braces, each with a buckle and a brass tip. Draw it with belt(k, S). */
export const braceEnds = (k, S, { m = 'trim', metal = 'glass', l = 13, at = .11, d = 1.2 } = {}) => { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, .5 + s * at), () => k.at(0, 0, 0, () => { block(k, 0, 4.4, 0, 2.6, l, .6, m, 0); buckle(k, 0, -3.6, .4, 3.7, metal, m); block(k, 0, 4.4 - l + 1.6, -.1, 2.8, 1.8, .9, metal, .1) }, [0, 0, s * -.5]), { off: d }) }
/**
 * The small pack, 28 by 29 and 11 deep: the flap with its two long straps and buckles. cape: the slot of a gas cape folded under the flap, mug: the slot of the enamel mug that hangs from a strap, shovel: true puts the large shovel behind it, the blade up behind the neck, the shaft hanging down below.
 * Hang it at y = 2.08, v = PI.
 */
export const pack37 = (k, { m = 'trim', metal = 'glass', cape = null, mug = null, shovel = false, steel = 'metal', wood = 'frame' } = {}) => {
  if (shovel) k.at(1.4, 0, .4, () => { flat(k, [[-9.4, -12], [9.4, -12], [9.8, 8], [7.6, 14.4], [3.6, 18], [0, 19], [-3.6, 18], [-7.6, 14.4], [-9.8, 8]], 0, .8, steel, .15); block(k, 0, 9, .7, 3.6, 21, .9, steel, .2); k.at(0, 0, 1.3, () => { k.lathe([[1.75, -72], [1.6, -40], [1.7, -20]], { n: 8, m: wood }); k.at(-6, -73, 0, () => k.lathe([[0, 0], [1.6, .3], [2.0, 6], [1.6, 11.7], [0, 12]], { axis: 'x', n: 8, m: wood })) }) }, [.02, 0, .03])
  const z = shovel ? 2.6 : 0; k.at(0, 0, z, () => {
    sack(k, 28.4, 29, 11, { m, e: 9, top: .98, low: .98, n: 14 }); if (cape) k.at(0, -6.4, 9.4, () => { const b = [[-14, -5.2, 2], [-10, -5.8, 3.3], [0, -6, 3.7], [10, -5.8, 3.3], [14, -5.2, 2]]; k.loft([[-6.6, .7, .3], [-4.6, .98, .9], [0, 1, 1], [4, .98, .95], [6.4, .8, .4]].map(([y, s, t]) => ({ y, p: [...b.map(([x, , q]) => [x * s, q * t]), [14 * s, -2], [-14 * s, -2]].reverse() })), { m: cape, soft: true }); pen2(k, [[-13, 1.6], [-4, .4], [5, 1.9], [13, .8]], 4.0); pen2(k, [[-12, -2.6], [-2, -3.2], [8, -2.2], [12.6, -3]], 3.8) })
    k.at(0, .5, 5.8, () => k.box(29.2, 1.7, 11.6, { m, b: .5 })); const f = cape ? -3.4 : -13, zf = cape ? 11.6 : 10.9; flat(k, [[-14.7, 1.1], [14.7, 1.1], [14.9, f + 1.4], [13.8, f], [4, f - .5], [-4, f + .3], [-13.8, f], [-14.9, f + 1.4]], zf, .8, m)
    k.mirror(() => { const u = zf + (cape ? 2.2 : .8), l = cape ? 15 : 17; block(k, 6.8, f + 1.2 + (cape ? 0 : 10), u - (cape ? .3 : 0), 2.6, l, .6, m, 0); buckle(k, 6.8, f + 1.2 + (cape ? 0 : 10) - l + 1, u - (cape ? 1.6 : .4), 3.9, metal, m); block(k, 6.8, f + 1.2 + (cape ? 0 : 10) - l, (cape ? u - 2.4 : u - .9), 2.6, 3.8, .6, m, 0) }); k.at(0, -28.2, 5.6, () => k.box(27.4, .9, 10, { m, b: .3 }))
    if (mug) k.at(9.4, -20, 15.6, () => { k.lathe([[0, -8.4], [4.0, -8.4], [4.3, -8], [4.3, 0], [4.6, .2], [3.9, .25]], { n: 14, m: mug }); k.lathe([[3.9, .1], [3.8, -7], [0, -7]], { n: 12, m: 'ink' }); k.tube([[4.2, -1.4, 0], [7, -1.8, 0], [7, -5.6, 0], [4.2, -6.6, 0]], .55, { m: mug, n: 6, step: 2 }) }, [.12, -.5, .5])
  })
}
/** A line of the pen on a flat front at z, through [x, y] places. */
const pen2 = (k, pts, z, w = .5) => free(k, 'ink', () => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], e = j => w / 2 * Math.sin(PI * clamp(j / (pts.length - 1), .1, .9)); k.quad([a[0], a[1] - e(i), z], [b[0], b[1] - e(i + 1), z], [b[0], b[1] + e(i + 1), z], [a[0], a[1] + e(i), z], [0, 0, 1]) } })
/** The bottle in brown-green felt with its cork, in the open carrier: two upright straps and a band around it. It hangs from the end of a brace on the right hip. felt: its slot. */
export const bottle37 = (k, { m = 'frame', web = 'trim', metal = 'glass' } = {}) => k.at(0, -3, 0, () => {
  sack(k, 14.4, 18.6, 8, { m, e: 3.4, top: .72, low: .94, n: 14 }); k.at(0, .1, 4, () => { k.lathe([[1.9, -1.2], [1.9, .8], [1.5, 1.2]], { n: 9, m: 'metal' }); k.lathe([[1.4, .9], [1.7, 1.2], [1.7, 2.8], [0, 3.1]], { n: 8, m: 'ink' }) })
  k.mirror(() => { block(k, 4.2, 1.4, 7.5, 2.5, 17.6, .8, web, 0, [.02, 0, 0]); block(k, 4.2, 6.6, .4, 2.6, 9, .6, web, 0); buckle(k, 4.2, 3.4, .8, 3.6, metal, web); k.at(4.2, .6, 4.4, () => k.box(2.5, .7, 7.4, { m: web, b: 0 })) }); k.at(0, -9.2, 4, () => k.loft([-1.3, 1.3].map(y => ({ y, p: Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI, s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** .62 * 7.7, Math.sign(c) * Math.abs(c) ** .62 * 4.75] }) })), { m: web })); k.at(0, -18.7, 4, () => k.box(11.6, .8, 6.6, { m: web, b: .3 }))
})
/** The digging tool: its head in a cover of web like a broad kidney, the wooden handle of 40 cm strapped across it. It hangs on the ends of the braces at the small of the back. */
export const tool37 = (k, { m = 'trim', wood = 'frame', steel = 'metal', metal = 'glass' } = {}) => {
  flat(k, [[-15.4, .4], [-8, 1.4], [6, .6], [13.6, .2], [15.4, -1.6], [15.2, -6], [12.6, -10.6], [7, -13.6], [0, -14.4], [-8, -13.4], [-14, -10.8], [-16.2, -6.4], [-16.4, -1.4]].reverse(), .2, 4.6, m, 1.1); flat(k, [[-14.6, -.6], [13.8, -.8], [13.6, -5.6], [11.4, -9.4], [6, -12], [0, -12.8], [-7.6, -11.8], [-13, -9.4], [-14.8, -5.6]].reverse(), 4.7, .25, m, 0)
  k.at(1, .6, 6.6, () => { k.lathe([[0, -20.4], [2.3, -20.2], [2.3, -15], [1.75, -14.4], [1.6, 6], [1.9, 18.6], [0, 19]], { axis: 'x', n: 9, m: wood }); k.lathe([[2.35, -20.3], [2.5, -20.1], [2.5, -15.6], [2.3, -15.4]], { axis: 'x', n: 9, m: steel }) }, [0, 0, -.03])
  for (const x of [-9.6, 7]) { k.at(x, .6, 6.6, () => k.lathe([[2.0, -1.3], [2.35, -1.2], [2.35, 1.2], [2.0, 1.3]], { axis: 'x', n: 9, m })); block(k, x, -1.4, 5.2, 2.6, 8.6, .6, m, 0); buckle(k, x, -4.2, 5.6, 3.7, metal, m) }
}
/** The frog with the spike of the No. 4 rifle in its steel tube, 25 cm long. sword: the long bayonet of the older rifle in its leather scabbard instead. */
export const frog37 = (k, { m = 'trim', steel = 'metal', wood = 'frame', sword = false } = {}) => { block(k, 0, 3.4, .2, 4.8, 13, .8, m, .1); block(k, 0, -2.6, 1.6, 4.9, 2.6, .9, m, .1); k.at(0, 0, 2.1, () => { if (sword) { k.one(() => k.loft([[-46, .6, .4], [-44, 1.4, .8], [-2, 1.7, 1.0]].map(([y, a, b]) => ({ y, p: [[-a, -b], [a, -b], [a, b], [-a, b]] })), { m: steel })); block(k, 0, .2, -.8, 6.6, .9, 1.6, steel, .1); block(k, 0, 11.4, -1.1, 2.5, 11.2, 2.2, wood, .5); k.at(0, 11.8, 0, () => k.box(2.9, 1.4, 2.4, { m: steel, b: .3 })) } else { k.lathe([[0, -24.4], [.9, -24], [1.15, -3], [1.35, -2.6], [1.35, 0]], { n: 8, m: steel }); k.lathe([[1.5, .2], [1.7, .6], [1.7, 5.4], [1.3, 6], [0, 6]], { n: 9, m: steel }); k.at(1.6, 4, 0, () => k.box(1.6, 1.6, 1.4, { m: steel, b: .2 })) } }) }
/** The light bag of the gas mask of 1943 at the left hip: a dark canvas bag with a flap shut by a tab at each corner, a small pocket at its side. sling37 is its strap. */
export const maskBag43 = (k, { m = 'trim', metal = 'glass' } = {}) => { sack(k, 22, 25, 9.6, { m, e: 6, top: .96, low: .97, n: 14 }); k.at(0, .3, 4.8, () => k.box(22.4, 1.4, 9.8, { m, b: .5 })); flat(k, [[-11.1, .8], [11.1, .8], [11.5, -7], [10.8, -8.8], [0, -7.8], [-10.8, -8.8], [-11.5, -7]], 9.3, .8, m); k.mirror(() => { block(k, 8.6, -4.6, 10, 1.6, 6.8, .5, m, 0); stud(k, 8.6, -10, 10.3, metal, .8) }); k.at(-11.4, -8, 4.6, () => k.box(1.4, 13, 6, { m, b: .5 })) }
/** The square bag of the gas mask of 1939 to 1942, high on the breast between the pouches: canvas, a flap with two press studs over the top, a pleat at each side of its front, a loop with the end of its cord below. Hang it at y = 1.9, v = 0. */
export const maskBag40 = (k, { m = 'trim', metal = 'glass', w = 27, h = 27, d = 8.4 } = {}) => {
  sack(k, w, h, d, { m, e: 5.5, top: .97, low: .95, n: 16 }); k.at(0, .2, d * .5, () => k.box(w + .5, 1.5, d + .6, { m, b: .5 }))
  flat(k, [[-w * .5 - .3, .9], [w * .5 + .3, .9], [w * .5 + .5, -h * .27], [w * .5 - .6, -h * .33], [0, -h * .3], [-w * .5 + .6, -h * .33], [-w * .5 - .5, -h * .27]], d, .75, m)
  for (const x of [-1, 1]) { stud(k, x * w * .33, -h * .26, d + .75, metal, .95); pen2(k, [[x * w * .3, -h * .36], [x * w * .31, -h * .5], [x * w * .3, -h * .62]].map(([a, b]) => [a, b]), d + .06, .1); upright(k, x * w * .36, -h * .36, -h * .86, d + .08) }
  pen2(k, [[-w * .4, -h * .9], [0, -h * .91], [w * .4, -h * .9]], d * .98, .35)
}
/** The cord of that bag around the neck, and its thin string around the body. Draw it before the bag. */
export const maskCord40 = (k, S, { m = 'trim', d = .9 } = {}) => k.mirror(() => { strap(k, S, [[1.7, .42], [2.0, .5], [2.22, .78], [2.42, 1.4]], 3.2, { m, h: .4, d, seg: 3 }); strap(k, S, [[.62, .6], [.5, 1.2], [.42, 1.9], [.4, PI]], .9, { m, h: .5, d: d + .1, seg: 4 }) })
/** An upright line of the pen on a flat front at z, from y0 down to y1. */
const upright = (k, x, y0, y1, z, w = .4) => free(k, 'ink', () => k.quad([x - w / 2, y1, z], [x + w / 2, y1, z], [x + w / 2, y0, z], [x - w / 2, y0, z], [0, 0, 1]))
/** The gas cape in a tight roll, tied with two tapes: across the top of the small pack or high on the back. l: how long, r: how thick. */
export const capeRoll = (k, { m = 'panel', tie = 'trim', l = 36, r = 5 } = {}) => { k.lathe([[0, -l / 2], [r * .5, -l / 2 + .2], [r * .9, -l / 2 + .6], [r * 1.02, -l * .36], [r * .97, -l * .24], [r * 1.05, -l * .1], [r, l * .12], [r * .96, l * .24], [r * 1.04, l * .36], [r * .9, l / 2 - .6], [r * .5, l / 2 - .2], [0, l / 2]], { axis: 'x', n: 12, m, soft: true }); for (const x of [-l * .24, l * .24]) k.at(x, 0, 0, () => k.lathe([[r * .99, -1.1], [r * 1.06, -1], [r * 1.06, 1], [r * .99, 1.1]], { axis: 'x', n: 12, m: tie })); for (const a of [.5, -.35]) k.at(0, Math.sin(a) * r * 1.03, Math.cos(a) * r * 1.03, () => k.box(l * .8, .28, .28, { m: 'ink', b: 0 })) }
/** A strap across the breast from the right shoulder to the left hip and on over the back (flip: the other way): of the mask, a map case, a satchel. */
export const sling37 = (k, S, { m = 'trim', w = 3.8, d = 1.5, flip = false, h = .45, low = -.02 } = {}) => { const f = flip ? -1 : 1; strap(k, S, [[low, 1.62 * f], [.4, 1.2 * f], [1.0, .55 * f], [1.6, -.14 * f], [2.02, -.72 * f], [2.24, -1.34 * f]], w, { m, h, d, seg: 4 }); strap(k, S, [[2.24, -1.34 * f], [2.1, -2.0 * f], [1.6, -2.6 * f], [.9, (-PI - .3) * f], [.1, -4.4 * f]], w, { m, h, d: d - .6, seg: 4 }) }
/** The clasp knife on its white cord: it hangs at the belt. */
export const claspKnife = (k, { m = 'metal', cord = 'trim' } = {}) => { k.tube([[0, 3, .6], [.4, -2, 1.4], [0, -5.4, 1.2]], .35, { m: cord, n: 4, step: 2 }); k.at(0, -10.4, 1.2, () => k.box(2.6, 10, 1.6, { m, b: .5 }), [0, 0, .08]) }

// ================================================================ what raiders wear: smock, beret, veil, rucksack, rope, dagger
/** One stroke of the broad brush on the smock, from [y, v] to [y, v], w half its width: round where it begins, bristles where it ends. bend: how far its middle swings out. Gives [part, slot, corners]. */
const stroke = (part, m, [y0, v0], [y1, v1], w, bend = 0) => {
  const l = Math.hypot(y1 - y0, v1 - v0), t = [(y1 - y0) / l, (v1 - v0) / l], n = [-t[1], t[0]], at = (q, s) => { const b = bend * Math.sin(clamp(q, 0, 1) * PI), f = 1 - .16 * Math.sin(q * 7 + y0 * 3); return [lerp(y0, y1, q) + n[0] * (s * w * f + b), lerp(v0, v1, q) + n[1] * (s * w * f + b)] }
  return [part, m, [at(.03, -.6), at(-.03, 0), at(.03, .6), at(.14, .95), at(.38, 1), at(.62, .96), at(.84, .94), at(1.02, .84), at(.9, .52), at(1.08, .26), at(.93, -.02), at(1.06, -.3), at(.88, -.6), at(1.0, -.84), at(.8, -.98), at(.5, -1), at(.22, -.95)]]
}
/** The strokes of the smock: brown and green in slanting bands that cross each other on the sand. b, g: their slots, long: how far the smock hangs below the belt, back: false leaves out those that a rucksack hides. */
export const smockPaint = ({ b = 'frame', g = 'panel', long = 1.75, back = true } = {}) => {
  const s = q => -.12 - q * (long - .2)
  return [
    stroke('trunk', g, [2.08, -1.25], [.95, -.55], .36, .08), stroke('trunk', b, [1.5, .1], [.12, -.6], .34, -.06), stroke('trunk', b, [2.1, 1.25], [1.1, .4], .36, .08), stroke('trunk', g, [1.15, .72], [.0, .3], .33, .08), stroke('trunk', b, [1.2, -1.7], [.05, -1.25], .36, .05), stroke('trunk', g, [1.5, 1.75], [.2, 1.3], .34),
    ...(back ? [stroke('trunk', b, [2.0, 2.2], [.75, 2.7], .4, .1), stroke('trunk', g, [1.9, 3.45], [.6, 2.95], .4, -.1), stroke('trunk', b, [1.5, 4.15], [.1, 3.6], .36), stroke('trunk', g, [.75, 2.1], [.0, 2.5], .32)] : []), stroke('trunk', g, [1.0, 4.75], [.05, 4.3], .3),
    stroke('skirt', g, [s(-.02), -.1], [s(.75), .42], .33, .06), stroke('skirt', b, [s(.12), -.95], [s(.94), -.4], .36, -.08), stroke('skirt', g, [s(.02), -1.75], [s(.8), -1.3], .34), stroke('skirt', b, [s(.2), 1.3], [s(.95), .85], .33), stroke('skirt', g, [s(.1), 2.1], [s(.85), 1.7], .34), stroke('skirt', b, [s(.1), 2.6], [s(.9), 2.95], .4), stroke('skirt', g, [s(.3), 3.75], [s(.96), 3.4], .4), stroke('skirt', b, [s(.02), 4.4], [s(.7), 4.1], .33),
    stroke('arm', g, [.3, .3], [-.85, 1.0], .5, .1), stroke('arm', b, [-.5, -.1], [-1.55, .5], .46), stroke('arm', b, [.25, 2.3], [-.75, 1.9], .5), stroke('arm', g, [-.5, 3.2], [-1.55, 2.6], .52), stroke('arm', b, [.2, 4.2], [-.9, 4.8], .56), stroke('arm', g, [-.7, 5.2], [-1.6, 5.5], .46),
    stroke('fore', b, [.0, 1.5], [-1.0, .9], .54), stroke('fore', g, [-.1, 3.2], [-1.05, 2.6], .56), stroke('fore', b, [-.25, 4.3], [-1.12, 4.7], .5), stroke('fore', g, [-.02, 5.6], [-1.0, 6.0], .52),
  ]
}
/** The Denison smock of 1942, of paratroopers and commandos: a pullover of heavy painted cloth down to the thighs, a short zip under a flap that ends in a point on the breast, a collar that falls open, four pockets with brass studs, knitted cuffs, two rows of studs for the tail. m: the sand, b, g: brown and green, knit: the cuffs. badges(k, S, s): what is sewn on a sleeve. */
export const denison = ({ m = 'main', b = 'frame', g = 'panel', knit = 'trim', stud: st = 'glass', long = 1.75, fat = .075, back = true, paint = smockPaint({ b, g, long, back }), badges } = {}) => {
  const C = coats.smock({ m, long, fat, neck: false, fly: false }), dress = (k, S, part, id) => { for (const [p, slot, pts] of paint) if (p === part) patch(k, S, pts, slot, { id, d: .04, size: part === 'arm' || part === 'fore' ? .46 : .6 }) }, arm = s => (s > 0 ? 61 : 62)
  return { ...C,
    upper(k, a, s) { const S = C.upper(k, a, s); dress(k, S, 'arm', arm(s)); badges?.(k, S, s); return S },
    fore(k, l, s) { const S = C.fore(k, l, s); dress(k, S, 'fore', arm(s)); strap(k, S, [[-l + .16, 0], [-l + .16, PI], [-l + .16, 2 * PI]], 5.4, { m: knit, h: .3, d: .05, seg: 5 }); return S },
    torso(k) {
      const S = C.torso(k); dress(k, S, 'trunk', 65); softCollar(k, { m, gap: .4, high: 2.62, w: .36, drop: .34, out: .2, low: .4 }); openNeck(k, S, { shirt: knit, to: 1.95, w: .5 }); neckSkin(k)
      cover(k, S, { u: [S.to(2.0), S.to(.98)], v: [q => -.1 + .1 * Math.max(0, q - .84) / .16, q => .1 - .1 * Math.max(0, q - .84) / .16], h: .06, m, b: .01, na: 6, nb: 1, sink: .02, worn: false }); pen(k, S, [[1.95, .055], [1.4, .055], [1.14, .055]], .02, { even: true, d: .07 })
      k.mirror(q => { pocket(k, S, [1.66, .84], [.3, 1.0], { m: q > 0 ? g : b, flap: .3, point: .2, stud: st }); strap(k, S, [[2.3, 1.5], [2.14, 1.52], [2.0, 1.54]], 4.8, { m, h: .5 }) })
      k.one(() => { for (const v of [-1.1, -.62, .28, .7, 1.2, 2.4, 3.8]) pen(k, S, [[.34, v * 1.04], [.02, v]], .04, { seg: 2 }) }); return S
    },
    pelvis(k) {
      const S = C.pelvis(k); dress(k, S, 'skirt', 65); k.one(() => { for (const v of [-1.2, -.5, .2, .86, 1.5, 2.5, 3.6]) pen(k, S, [[-.12, v], [-.5, v * 1.03]], .04, { seg: 2 }) })
      k.mirror(q => { pocket(k, S, [-long * .44, -long + .14], [.4, 1.16], { m: q > 0 ? b : m, flap: .32, point: .16, stud: st }); for (const y of [.62, .75, .88]) button(k, S, -long * y, .22, { m: st, r: .85, d: .05 }); strap(k, S, [[-long + .16, 1.42], [-long + .12, 1.85]], 3, { m, h: .5, d: .1, seg: 1 }) })
      return S
    },
  }
}
/** A veil of net as a scarf: a face veil of green and brown netting laid twice around the neck, soft and full of folds. Draw it with chest(k, S), before straps. */
export const veil = (k, { m = 'panel', y = 2.46, id } = {}) => { for (const [dy, R, r, ph] of [[-.08, .48, .14, 0], [.1, .415, .125, 2]]) surf(k, (p, q) => { const a = q * 2 * PI, t = p * 2 * PI, x = R + .035 * Math.sin(a * 3 + ph) + Math.cos(t) * r * (1 + .25 * Math.sin(a * 5 + ph)); return [Math.sin(a) * x * 1.04, y + dy - .16 * Math.max(0, Math.cos(a)) + .035 * Math.sin(a * 2 + ph) + Math.sin(t) * r * 1.2, .08 + Math.cos(a) * x * .98] }, { m, ps: 7, qs: 18, turn: true, id })
  k.one(() => { for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI + .2, R = .64, y0 = y - .12 - .16 * Math.max(0, Math.cos(a)), p = (e, f) => [Math.sin(a + e) * (R - Math.abs(f) * .3) * 1.04, y0 + f, .08 + Math.cos(a + e) * (R - Math.abs(f) * .3)]; k.tube([p(-.1, .12), p(0, .02), p(.14, -.09)], .011, { m: 'ink', n: 3, step: 1 }) } })
}
/** The beret of wool as the British wear it: low, a leather band level on the head, the crown pulled down over the right ear, the badge over the left eye. In the frame of head(k). m, band, badge: their slots. */
export const beret = (k, { m = 'rubber', band = 'metal', badge = 'glass', id } = {}) => cm(k, () => k.at(0, 17.3, -.8, () => {
  const base = round(10.3, 9.1, 10.8), F = (p, q) => {
    const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), right = Math.max(0, -s), left = Math.max(0, s), B = base(a), out = B + 1.3 + 3.2 * right ** 1.2 - .5 * left - .2 * Math.max(0, -c), rim = 3.4 + 2.0 * left + 1.0 * Math.max(0, c) - 6.2 * right ** 1.5 - 1.2 * Math.max(0, -c), foot = -.4 - Math.max(0, -c) * 1.6
    if (p < .4) { const t = p / .4; return [s * lerp(B, out, Math.sin(t * PI / 2)), lerp(foot, rim, t), c * lerp(B, out, Math.sin(t * PI / 2))] }
    const w = (p - .4) / .6 * PI / 2, r = Math.cos(w) ** .7, dent = .5 * Math.sin(a * 2 + .6) * Math.sin(w * 2) ** 2; return [s * out * r + 1.0 * Math.sin(w), rim + (7.8 - rim) * Math.sin(w) ** (1.05 + .5 * right) - dent, c * out * r]
  }
  surf(k, F, { m, ps: [0, .14, .28, .4, .47, .56, .68, .84, 1], qs: 24, id, turn: true })
  surf(k, (p, q) => { const a = q * 2 * PI, B = base(a) + .25; return [Math.sin(a) * B, lerp(-1.3, .4, p) - Math.max(0, -Math.cos(a)) * 1.6, Math.cos(a) * B] }, { m: band, ps: 1, qs: 22, turn: true })
  if (badge) k.at(4.4, 3.2, 10.7, () => { k.lathe([[1.7, 0], [1.6, .5], [0, .7]], { axis: 'z', n: 8, m: badge }); k.at(0, 2.2, 0, () => k.box(1.5, 1.6, .8, { m: badge, b: .2 })) }, [-.12, .38, 0])
}))
/** The Bergen rucksack of canvas on a frame of steel tube, 50 high: a lid with two long straps, a large pocket behind and one on each side, soft where it is not full. In centimetres around the middle of its upper edge; hang it at y = 2.05, v = PI. The straps in front: straps37(k, S). */
export const bergen = (k, { m = 'panel', web = 'trim', metal = 'metal', buckle: bm = metal } = {}) => {
  k.tube([[-17, -38, 1.4], [-19, -49, 4], [0, -52, 8], [19, -49, 4], [17, -38, 1.4]], .8, { m: metal, n: 4, step: 2 })
  sack(k, 37, 47, 19, { m, e: 3.2, top: .74, low: 1.02, n: 12 }); k.at(0, 2.4, -.8, () => sack(k, 32, 13.5, 21.6, { m, e: 2.8, top: .72, low: 1.05, n: 12 }))
  const pouch = (w, h, d) => { sack(k, w, h, d, { m, e: 3.6, top: .9, low: .98, n: 8 }); flat(k, [[-w * .5, 1.2], [w * .5, 1.2], [w * .53, -h * .3], [w * .4, -h * .42], [0, -h * .45], [-w * .4, -h * .42], [-w * .53, -h * .3]], d - .3, .9, m, 0); k.at(0, .7, d * .5, () => k.box(w * .98, 1.4, d * .96, { m, b: 0 })); block(k, 0, .5, d + .6, 2.4, h * .62, .5, web, 0); buckle(k, 0, -h * .5, d + 1.0, 3.6, bm, web) }
  k.at(0, -19, 18.4, () => pouch(18.6, 23, 7.6)); k.mirror(() => k.at(16.6, -21, 9.4, () => pouch(15, 21, 6.6), [0, PI / 2 - .12, 0]))
  k.mirror(() => { block(k, 10.4, 1.6, 20.6, 2.6, 17.4, .8, web, 0, [.13, 0, 0]); buckle(k, 10.4, -13.6, 21.4, 3.8, bm, web) }); pen2(k, [[-15, -11.4], [-6, -12.4], [5, -11.6], [15, -12.2]], 20.9)
}
const cord = (k, P, r, m) => k.tube(P, r, { m, n: 6, step: 2 })
/** Short strokes of the pen for the lay of a rope that runs around a body at the height y, d centimetres out. */
const layOf = (k, S, y, d, n = 19) => k.one(() => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI; pen(k, S, [[y + .05, a - .03], [y - .05, a + .03]], .022, { d: d * CM, seg: 1, even: true }) } })
/** The toggle rope of the commandos, two metres of hemp with an eye at one end and a wooden toggle at the other: wound n times around the waist below the belt, the end with the toggle hangs down in front. Draw it with belt(k, S). */
export const ropeWaist = (k, S, { m = 'trim', wood = 'frame', n = 2, y = -.4, v = -.5, r = 1.25, d = 1.5 } = {}) => {
  const at = (h, a, e) => S(S.to(h), a, e * CM); for (let j = 0; j < n; j++) { const h = i => y - j * .145 + .025 * Math.sin(i * 2.1 + j); cord(k, Array.from({ length: 15 }, (_, i) => at(h(i % 14), i / 14 * 2 * PI, d)), r * CM, m); layOf(k, S, y - j * .145, d + r) }
  hang(k, S, y + .06, v, () => { k.at(0, -1.6, d + .8, () => k.lathe([[1.9, -2.8], [2.3, 0], [1.9, 2.8]], { n: 8, m })); cord(k, [[0, -3, 2.6], [.7, -9, 3.2], [-.3, -17, 3.4]], r, m); k.at(-.3, -18.4, 3.4, () => k.lathe([[0, -6], [1.5, -5.6], [1.9, 0], [1.5, 5.6], [0, 6]], { axis: 'x', n: 8, m: wood }), [0, 0, .24]) }, { off: .4 })
}
/** The same rope laid double across the breast, from the left shoulder to the right hip and round behind, closed with its toggle in front. Draw it with chest(k, S), after the straps. */
export const ropeSling = (k, S, { m = 'trim', wood = 'frame', d = 1.7, r = 1.15 } = {}) => {
  const P = [[2.22, 1.4], [1.78, .78], [1.22, .26], [.66, -.28], [.24, -1.0], [.14, -1.75], [.5, -2.5], [1.1, -PI], [1.75, -3.95], [2.22, -4.88]]
  for (const o of [-.065, .065]) { const Q = P.map(([y, v], i) => [y - o * (i > 3 && i < 7 ? 1 : .55), v + o * (i > 3 && i < 7 ? .2 : 1.1)]), L = Q.map(([y, v]) => S(S.to(y), v, (d + .2 * Math.sin(v * 5 + o * 40)) * CM)); cord(k, [...L, L[0]], r * CM, m); k.one(() => { for (let i = 0; i < 15; i++) { const t = i / 14 * 4.6 + .08, j = Math.floor(t), f = t - j, y = lerp(Q[j][0], Q[j + 1][0], f), v = lerp(Q[j][1], Q[j + 1][1], f); pen(k, S, [[y + .045, v + .03], [y - .045, v - .03]], .02, { d: (d + r) * CM, seg: 1, even: true }) } }) }
  lay(k, S, 1.02, .08, () => { k.lathe([[0, -6], [1.5, -5.6], [1.9, 0], [1.5, 5.6], [0, 6]], { axis: 'x', n: 8, m: wood }); k.lathe([[2.0, -1.6], [2.5, 0], [2.0, 1.6]], { axis: 'x', n: 8, m }) }, { off: d + 1.6, turn: .55 })
}
/** The dagger in its sheath: a thin ribbed grip, blackened or of brass, an oval guard, brown leather with a metal tip, a loop for the belt. In centimetres, upright, the guard at y = 0. Hang it on the belt or on the side of a thigh. */
export const dagger = (k, { m = 'metal', grip = m, sheath = 'frame', tip = grip } = {}) => {
  block(k, 0, 5, -.2, 3.4, 11, .7, sheath, .1); k.at(0, 0, 1.6, () => {
    k.lathe([[0, 12.6], [.8, 12.4], [.8, 11.4], [1.15, 10.8], [1.0, 9.6], [1.4, 6], [1.15, 1.6], [1.2, .8]].reverse(), { n: 9, m: grip }); k.at(0, .4, 0, () => k.box(5.2, .9, 2.0, { m, b: .2 }))
    k.one(() => k.loft([[-19, .7, .5], [-17, 1.1, .7], [-2, 1.8, .9], [0, 1.9, 1.0]].map(([q, a, b]) => ({ y: q, p: [[-a, -b], [a, -b], [a, b], [-a, b]] })), { m: sheath })); k.at(0, -20.2, 0, () => k.lathe([[0, -.6], [.8, -.3], [1.0, 3]], { n: 8, m: tip })); k.at(0, 4, 0, () => k.lathe([[1.5, -.7], [1.65, 0], [1.5, .7]], { n: 8, m: 'ink' })); k.at(0, -4, 0, () => k.box(4.2, 1.6, 2.3, { m: sheath, b: .3 }))
  })
}

// ================================================================ what officers wear and carry
/** Shirt and tie in an open neck: the points of the soft collar, a small knot, the tie below it. to: how far down they show, w: half how wide at the top (an angle). */
export const shirtTie = (k, S, { shirt = 'trim', tie = 'panel', to = 1.72, w = .46 } = {}) => {
  cover(k, S, { u: [S.to(2.54), S.to(to)], v: [q => -w * (1 - q) ** .8 - .02, q => w * (1 - q) ** .8 + .02], h: .03, m: shirt, b: 0, na: 4, nb: 2, sink: .02, worn: false }); k.at(0, 0, .07, () => k.lathe([[.43, 2.42], [.42, 2.6], [.38, 2.64]], { n: 16, m: shirt, soft: true }), [0, 0, 0], [1, 1, .95])
  k.mirror(() => cover(k, S, { u: [p => S.to(2.6), p => S.to(2.3 - .13 * (1 - p))], v: [p => .05 + p * .1, p => .56 - p * .1], h: .075, m: shirt, b: .015, na: 2, nb: 3, sink: .02, worn: false }))
  cover(k, S, { u: [S.to(2.5), S.to(2.3)], v: [p => -.15 + p * .06, p => .15 - p * .06], h: .11, m: tie, b: .03, na: 1, nb: 1, sink: .02, worn: false }); cover(k, S, { u: [S.to(2.32), S.to(to - .02)], v: [p => -.07 - p * .03, p => .07 + p * .03], h: .06, m: tie, b: .015, na: 3, nb: 1, sink: .02, worn: false })
}
/** The collar of the blouse as officers wear it, faced and pressed open: broad points that lie flat, small lapels below them down to the first button that is shut. Over shirtTie. lining: its inner side. */
export const openCollar = (k, S, { m = 'main', to = 1.72 } = {}) => {
  k.mirror(() => cover(k, S, { u: [S.to(2.2), S.to(to)], v: [p => .4 * (1 - p) ** .8 - .01, p => .4 * (1 - p) ** .8 + .3 * (1 - p) ** .6 * Math.min(1, .55 + p) + .02], h: .07, m, b: .02, na: 4, nb: 2, sink: .02, worn: false })); softCollar(k, { m, gap: .5, high: 2.64, w: .34, drop: .3, out: .2, low: .5 })
}
/** The blouse of an officer: blouse() with its collar pressed open over shirt and tie. rank: how many pips, pip: their slot, back: the slot of the cloth below them (scarlet for the infantry). */
export const officerDress = ({ shirt = 'trim', tie = 'panel', rank = 2, pip = 'trim', back = 'rubber', to = 1.72, over, ...o } = {}) => blouse({ neck: null, to, ...o, over(k, S) { shirtTie(k, S, { shirt, tie, to }); openCollar(k, S, { m: o.m ?? 'main', to }); pips37(k, S, rank, { m: pip, back }); over?.(k, S) } })
/** The pips of an officer on both shoulder straps, from the sleeve inwards: 1 the second lieutenant, 2 the lieutenant, 3 the captain; square stars set on a corner. m: worsted or brass, back: the cloth they are sewn on, or null. Draw them after the blouse; d: how far off the shoulder. */
export const pips37 = (k, S, n, { m = 'trim', back = 'rubber', r = 2.3, d = .12 } = {}) => k.mirror(() => { for (let i = 0; i < n; i++) lay(k, S, 2.035 + i * .088, 1.53 - i * .012, () => { if (back) k.at(0, 0, .1, () => k.box(r * 1.32, r * 1.32, .5, { m: back, b: 0 }), [0, 0, PI / 4]); k.at(0, 0, .5, () => k.box(r, r, .5, { m, b: .15 }), [0, 0, PI / 4]); k.at(0, 0, .85, () => k.box(r * .34, r * .34, .2, { m: 'ink', b: 0 })) }, { d }) })
/** The peaked cap of the service dress: khaki cloth, peak and band too, the crown a little higher in front and soft at the sides; a brown leather strap above the peak with a button at each end, a brass badge in front. In the frame of head(k). m: cloth, leather, brass: their slots. */
export const serviceCap = (k, { m = 'panel', leather = 'frame', brass = 'glass', id } = {}) => cm(k, () => k.at(0, 17.4, -.8, () => {
  const base = round(10.3, 9.2, 10.9), ring = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], low = a => -1.2 - Math.max(0, -Math.cos(a)) * 1.5
  surf(k, (p, q) => { const a = q * 2 * PI; return ring(a, base(a) + .5, lerp(low(a), 3.4, p)) }, { m, ps: 1, qs: 24, turn: true })
  surf(k, (p, q) => { const a = q * 2 * PI, c = Math.cos(a), s = Math.abs(Math.sin(a)), B = base(a) + .45, out = B + 2.5 + .3 * s, rim = 6.6 + 1.7 * Math.max(0, c) - .5 * s + .25 * Math.sin(a * 3 + 1); if (p < .45) { const t = p / .45; return ring(a, lerp(B, out, t ** .8), lerp(3.3, rim - .7, t)) } if (p < .58) { const t = (p - .45) / .13 * PI / 2; return ring(a, out + .12 * Math.sin(t * 2), rim - .7 + Math.sin(t) * 1.0) } const t = (p - .58) / .42; return ring(a, out * (1 - t), lerp(rim + .3, 8.0, t ** .7) - .35 * Math.sin(t * PI)) }, { m, ps: [0, .22, .45, .52, .58, .7, .85, 1], qs: 24, id, turn: true })
  // the peak: a stiff leaf that falls forward
  const leaf = (p, q, d) => { const a = lerp(-1.16, 1.16, q), e = Math.cos(a / 1.16 * PI / 2) ** .55, r = base(a) + .4 + p * 5.4 * e; return [Math.sin(a) * r, .8 - p * 2.6 * e - .5 * Math.sin(a) ** 2 * (1 - p) + d, Math.cos(a) * r] }
  surf(k, (p, q) => leaf(p, q, .35), { m, ps: 3, qs: 14 }); surf(k, (p, q) => leaf(p, q, 0), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => leaf(1, q, .35 * (1 - p)), { m, ps: 1, qs: 14 })
  for (const d of [0, .75]) k.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10 * 2 - 1) * 1.32; return ring(a, base(a) + .95, .9 + d - Math.cos(a) * .2) }), .42, { m: leather, n: 5, step: 1 }); k.mirror(() => k.at(9.9, 1.4, 2.7, () => k.lathe([[.95, 0], [.8, .5], [0, .7]], { axis: 'x', n: 7, m: brass })))
  k.at(0, 4.3, 11.4, () => k.one(() => { k.lathe([[1.7, 0], [1.5, .5], [0, .8]], { axis: 'z', n: 8, m: brass }); k.at(0, 2.2, .1, () => k.box(1.6, 1.7, .7, { m: brass, b: .2 })) }), [-.12, 0, 0])
}))
/**
 * The trench coat of an officer: thin khaki cotton down below the knee, two rows of leather buttons, wide lapels open over shirt and tie, the storm flap on his right breast, a shoulder strap with the pips of brass, a strap and buckle at each cuff, the shield over the back, a slit behind. Its halves swing with the legs. Its own belt is left off for the web belt.
 * m: cloth, stud: buttons, rank: how many pips, pip: their slot, shirt, tie: slots, long: how far below the waist.
 */
export const trench = ({ m = 'main', stud: st = 'frame', shirt = 'trim', tie = 'rubber', rank = 3, pip = 'glass', long = 3.3, fat = .08 } = {}) => {
  const G = coats.greatcoat({ m, stud: st, long, fat }), A = coats.smock({ m, fat })
  const at = (p, q, d = 0) => { const a = lerp(-.12, PI + .06, q), s = Math.sin(a), c = Math.cos(a), grow = clamp(p / .16, 0, 1), W = lerp(.93, 1.08, grow) + fat, r = 1 + p * .2 + (.035 * Math.sin(a * 6 + .6) + .02 * Math.sin(a * 11)) * p ** .7; return [s * (W * r + d), -.36 - p * (long - .36), (c > 0 ? c * lerp(.72, .78, grow) : c * lerp(.7, .82, grow)) * r + (c > 0 ? .6 * Math.sin(Math.min(1, p * 1.15) * PI / 2) * c ** .6 : 0) + d * c] }
  return { ...G,
    upper: (k, a, s) => A.upper(k, a, s), fore(k, b, s) { const S = A.fore(k, b, s); strap(k, S, [[-b + .46, 0], [-b + .46, PI], [-b + .46, 2 * PI]], 2.6, { m, h: .5, d: .15, seg: 5 }); lay(k, S, -b + .46, -1.9, () => { k.box(2.8, 3.6, .8, { m: st, b: .3 }); k.at(0, 0, .4, () => k.box(1.3, 1.8, .4, { m, b: 0 })) }, { off: .6 }); return S },
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 24, seg: 2, id: TRUNK, folds: [...BLOUSEFOLDS, [.3, 1.9, .5, .4, .04, .09], [.3, -1.9, .5, -.4, .04, .09]] }); shirtTie(k, S, { shirt, tie, to: 1.42, w: .5 })
      k.mirror(() => { cover(k, S, { u: [S.to(2.24), S.to(1.36)], v: [p => .4 * (1 - p) - .02, p => .42 * (1 - p) + .58 * (1 - p) ** .5 * Math.min(1, .74 + p) + .02], h: .08, m, b: .02, na: 5, nb: 3, sink: .02, worn: false }); for (const y of [1.14, .52]) button(k, S, y, .36, { m: st, r: 1.35, d: .03 }); strap(k, S, [[2.3, 1.5], [2.14, 1.52], [1.98, 1.54]], 5, { m, h: .5 }); button(k, S, 2.29, 1.46, { m: st, r: .9, d: .05 }) })
      pen(k, S, [[1.36, -.04], [1.12, -.48], [.5, -.52], [0, -.52]], .04, { even: true, d: .035 }); cover(k, S, { u: [S.to(2.08), p => S.to(1.28 - .12 * Math.sin(p * PI))], v: [-1.4, -.74], h: .06, m, b: .02, na: 3, nb: 5, sink: .02, worn: false }); button(k, S, 1.36, -.82, { m: st, r: 1.1, d: .08 })
      softCollar(k, { m, gap: .5, high: 2.72, w: .42, drop: .34, out: .22, h: .06, low: .3 }); pips37(k, S, rank, { m: pip, back: null, r: 2.5 }); cover(k, S, { u: [S.to(2.1), p => S.to(1.24 - .16 * Math.sin(p * PI))], v: [2.1, 2 * PI - 2.1], h: .05, m, b: .02, na: 3, nb: 10, sink: .02, worn: false }); return S
    },
    pelvis(k) { const S = cloth(k, skirt(.5, .05, fat), { m, n: 22, id: 66 }); pen(k, S, [[-.1, -.52], [-.5, -.52]], .04, { even: true, d: .035 }); k.mirror(() => cover(k, S, { u: [S.to(-.24), S.to(-.36)], v: [.8, 1.36], h: .05, m, b: .02, na: 1, nb: 3, worn: false })); return S },
    tail(k) {
      surf(k, (p, q) => at(p, q), { m, ps: 6, qs: 18, id: 66 }); surf(k, (p, q) => at(p, q, -.05), { m: 'ink', ps: 2, qs: 12, turn: true }); surf(k, (p, q) => at(1, q, -.05 * p), { m, ps: 1, qs: 18, id: 66 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, -.05 * r), { m, ps: 6, qs: 1, turn: q === 1 })
      k.one(() => { for (const [q, a, b] of [[.22, .12, .42], [.4, .6, .98], [.55, .06, .5], [.8, .5, .96]]) k.tube([0, .5, 1].map((t, i) => at(lerp(a, b, t), q + .014 * i * i, .008)), .013, { m: 'ink', n: 3, step: 1 }) }); for (const p of [.1, .3]) { const a = at(p, .15, .03); k.at(...a, () => cm(k, () => k.lathe([[1.35, 0], [1.1, .5], [0, .7]], { axis: 'z', n: 7, m: st })), [-.2, .3, 0]) }
    },
  }
}
/** The web case of the revolver: a wide flap with two studs in a slanting line, below it the narrow case of the barrel, straight in front. In centimetres from the belt down; the barrel is towards the front on the right hip; flip: for the left one. open: empty, the flap folded back over the belt. */
export const pistolCase = (k, { m = 'trim', metal = 'glass', open = false, flip = false } = {}) => { const f = flip ? -1 : 1, F = P => flip ? P.map(([x, y]) => [-x, y]).reverse() : P, plate = (P, z, h, b) => flat(k, F(P), z, h, m, b)
  plate([[-8.6, 1.4], [6.4, 1.4], [7, -5], [7.2, -24], [5.6, -26.4], [1.6, -26.4], [.4, -24.6], [-.2, -15], [-7.4, -7.6]], 0, 4.4, 1.2); plate([[.4, -23.2], [7.2, -23.2], [7.2, -24.2], [.4, -24.2]], 4.3, .3, 0)
  if (open) { k.at(-1 * f, 1.2, 2.2, () => k.box(12.6, .5, 3, { m: 'ink', b: 0 })); k.at(0, 0, 0, () => plate([[-8.6, 9.4], [6.6, 8.6], [6.6, 1.4], [-8.6, 1.4]], .4, .8, .1), [-.18, 0, 0]) }
  else { k.at(-1.1 * f, 1.8, 2.5, () => k.box(15.6, 1.4, 5.4, { m, b: .5 })); plate([[-8.9, 2.2], [6.9, 2.2], [7.2, -2.6], [3.4, -7], [-8.2, -5.4], [-9.4, -2]], 4.6, .8, .2); for (const x of [-2.6, 1]) stud(k, x * f, -4.3, 5.4, metal, 1.1) }
}
/** The small square pouch of the officer's set, for the cartridges of the revolver or for the compass: a flap with one stud, a buckle above it that takes the end of a brace. Hang it on the belt at y = .3, v = .5. */
export const smallPouch = (k, { m = 'trim', metal = 'glass', w = 9.4, h = 10.4 } = {}) => { sack(k, w, h, 5.4, { m, e: 7, n: 12, top: .98, low: .95 }); k.at(0, .2, 2.8, () => k.box(w + .4, 1, 5.8, { m, b: .3 })); flat(k, [[-w * .52, .8], [w * .52, .8], [w * .53, -h * .46], [w * .4, -h * .56], [-w * .4, -h * .56], [-w * .53, -h * .46]], 5.3, .6, m); stud(k, 0, -h * .44, 5.9, metal, .95); block(k, 0, 6.4, .4, 2.6, 6.4, .6, m, 0); buckle(k, 0, 3.4, .9, 3.8, metal, m) }
/** The case of the field glasses: a stiff web box that is narrower above, a lid that falls over, one stud. */
export const glassCase = (k, { m = 'trim', metal = 'glass' } = {}) => { k.loft([[-15, 7.8, 3.2], [-14.4, 8.2, 3.6], [-3, 7.6, 3.4], [0, 7, 3.2]].map(([y, a, b]) => ({ y, p: [[-a, -b * .7], [-a * .8, -b], [a * .8, -b], [a, -b * .7], [a, b * .7], [a * .8, b], [-a * .8, b], [-a, b * .7]].map(([x, z]) => [x, z + 3.6]) })), { m, soft: true }); k.at(0, .4, 3.6, () => k.box(15.2, 1.6, 7.4, { m, b: .5 })); flat(k, [[-7.6, 1], [7.6, 1], [7.9, -4.6], [2.4, -7.6], [-2.4, -7.6], [-7.9, -4.6]], 7.1, .7, m); stud(k, 0, -5.8, 7.8, metal, 1) }
/** Field glasses on the breast on a thin strap of leather, 6 by 30: two barrels that are thick in front, the hinge between them. m: black, web: leather. */
export const fieldGlasses = (k, S, { m = 'metal', web = 'frame', y = 1.18, d = .8 } = {}) => { k.mirror(() => strap(k, S, [[y + .02, .16], [1.55, .3], [1.86, .44], [2.12, .62]], 1.3, { m: web, h: .35, d: Math.min(d, .9), seg: 4 })); hang(k, S, y, 0, () => { k.mirror(() => k.at(3.6, 0, 3.4, () => { k.lathe([[0, -7.6], [2.0, -7.6], [2.7, -7.8], [2.8, -7], [2.6, -2.6], [2.1, -2], [2.1, 1.4], [1.6, 1.8], [1.6, 3], [1.9, 3.2], [1.9, 4.2], [0, 4.2]], { n: 12, m }); k.at(-1.2, .2, 0, () => k.box(3, 4, 3.8, { m, b: .6 })); k.lathe([[2.75, -5.8], [2.95, -5.7], [2.95, -5.2], [2.75, -5.1]], { n: 12, m: 'ink' }) })); k.at(0, -.6, 3.4, () => { k.box(2.4, 1.2, 1.6, { m, b: .2 }); k.at(0, -2.6, 0, () => k.box(2.2, 1, 1.4, { m, b: .2 })) }) }, { off: d + .6 }) }
/** The case for maps: a flat folder of canvas with a clear window over the map, a flap, loops with pencils at its side. On a strap: sling37. m: canvas, map: the slot of the paper. */
export const mapFolder = (k, { m = 'trim', map = null, edge = 'frame', w = 24, h = 27 } = {}) => { const a = w / 2; flat(k, [[-a, 0], [a, 0], [a + .3, -h + 1], [a - 1, -h], [-a + 1, -h], [-a - .3, -h + 1]], 0, 1.8, m, .4); if (map) { flat(k, [[-a + 2, -8.6], [a - 4.4, -8.6], [a - 4.4, -h + 2], [-a + 2, -h + 2]], 1.8, .25, map, 0); pen2(k, [[-a + 3, -12], [-2, -14.6], [3, -13.4], [a - 5.6, -17]], 2.1, .35); pen2(k, [[-4, -9.4], [-2.4, -16], [-5, -h + 3]], 2.1, .35) } flat(k, [[-a - .4, .9], [a + .4, .9], [a + .4, -6], [a - 1.4, -7.4], [-a + 1.4, -7.4], [-a - .4, -6]], 2, .6, m, .1); stud(k, 0, -6, 2.6); k.at(0, .4, 1.2, () => k.box(w + 1, 1, 2.6, { m, b: .3 })); for (const i of [0, 1]) k.at(a - 2.4 + i * 1.4, -15, 2.4, () => k.lathe([[0, -7], [.5, -6], [.5, 5.6], [0, 5.8]], { n: 6, m: i ? 'rubber' : edge })) }
/** The white cord of the whistle: from the left shoulder in a loop under the arm to the pocket of the breast. */
export const whistleCord = (k, S, { m = 'trim', d = .9 } = {}) => { const at = P => k.tube(P.map(([y, v]) => S(S.to(y), v, d * CM)), .5 * CM, { m, n: 5, step: 2 }); at([[2.2, 1.32], [1.92, 1.16], [1.62, .98], [1.5, .74]]); at([[2.2, 1.4], [1.8, 1.3], [1.44, 1.06], [1.46, .76]]) }
/** The sign of the 3rd Infantry Division: a black triangle, and in it a red one that stands on its point. red: its slot. */
export const thirdSign = (k, S, { red = 'rubber', y = -.44 } = {}) => onSleeve(k, S, y, () => { flat(k, [[0, 3.4], [3.9, -3.2], [-3.9, -3.2]], 0, .35, 'ink', 0); flat(k, [[-1.9, .1], [1.9, .1], [0, -3.1]], .36, .2, red, 0) })
/** A plain oblong of red cloth: the 1st Canadian Infantry Division. */
export const redPatch = (k, S, { m = 'rubber', y = -.46 } = {}) => onSleeve(k, S, y, () => k.box(7.6, 5, .5, { m, b: 0 }))

// ================================================================ weapons
/** The No. 4 rifle: as guns.no4, with the wood where it really runs on under the receiver and the loose web sling. */
export const no4 = { ...guns.no4, draw(k, o = {}) { guns.no4.draw(k, { ...o, strap: null }); k.mirror(() => fin2(k, [[-1.8, -1.5], [14, -1.2], [14, -4.2], [3.6, -5], [2.6, -6.2], [-1.2, -6.3]], 2.02, .5, 'frame')); fin2(k, [[-4.6, .8], [-3.4, 3.6], [-2.4, 4.4], [-1.6, 3.2], [-1.4, .8]], -1.2, 2.4, 'metal'); if (o.strap !== null) webSling(k, { m: o.strap ?? 'trim', sag: o.sag ?? 9 }) } }
/** A flat plate in the plane of a gun, [z, y] places, from x on th thick. */
const fin2 = (k, pts, x, th, m) => k.at(x + th / 2, 0, 0, () => fin(k, pts, th, { m, b: Math.min(.2, th * .3) }))
/** The web sling of a rifle, loose below it: from the butt (z0, y0) to the band (z1, y1). */
export const webSling = (k, { m = 'trim', z0 = -25, y0 = -14.6, z1 = 43, y1 = -4.6, sag = 9, w = 3 } = {}) => { const N = 12, L = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [-.4 - Math.sin(t * PI) * 1.2, lerp(y0, y1, t) - Math.sin(t * PI) ** .8 * sag, lerp(z0, z1, t)] }); ribbon(k, L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(N, i + 1)]; return [p, unit([.5, b[2] - a[2], -(b[1] - a[1])])] }), w, .4, { m }) }
