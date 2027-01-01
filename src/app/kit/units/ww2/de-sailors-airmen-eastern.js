// German men of the other services on foot: airmen who fight as infantry, volunteers from the east of the Soviet Union, a sailor on land. Also the field cap of 1942, the arm badge of the Turkestan Legion, the round cap, the striped collar and the blue blouse of a sailor.
import { cross, lerp, sub, unit } from '../../forms.js'
import { SLOTS } from '../../shape.js'
import { BELT, CM, STAND, around, cloth, cm, helmets, guns, lay, patch, pen, ribbon, round, soldier, strap, surf, trousers, wraps } from './people.js'
import { badge, breastEagle, chevrons, held, kit, pale, rest, shortSpade, tiredFace, tunic, yStraps } from './de-dress.js'
import { beltGrenades, flightBlouse2, looseTrunk, openNeck, sleeves, slungRifle, wornWhite } from './de-dress-special.js'
import { painted } from './de-panzergrenadiers.js'
import { kar98kHeld } from './de-paratroopers.js'
import { sewn } from './uk-dress.js'
import { toned } from './us-dress.js'

export const models = {}
const PI = Math.PI

// The Kar98k on his right shoulder: behind the arm, the muzzle up beside the helmet, the sling over the shoulder and down the breast, where he holds it.
const SLUNG = slungRifle(guns.kar98k, {
  at: [-1.62, .1, -1.1], rot: [-PI / 2 + .11, 1.05, -PI / 2 - 1.05], hand: [-.78, 1.3, .86], back: [-.6, .1, .8], pole: [-.7, -1, -.5],
  path: [[-1.44, 1.8, -1.04], [-1.08, 2.29, -.4], [-.86, 2.26, .12], [-.78, 1.9, .62], [-.78, 1.3, .84], [-.9, .7, .72], [-1.13, .1, .29], [-1.42, -.6, -.48], [-1.62, -1.24, -1.08]],
})

/**
 * The folding field cap of 1942, worn over the right ear: a boat of cloth with a crease along its top, around it a flap that dips in front, where two small buttons hold it, above them the cockade and the small bird. It goes around the head that face() drew before. In the frame of head(k).
 * m: cloth, stud: buttons, silver: bird and cockade, ring, red: the outer ring and the middle of the cockade, over: how far it leans to the right.
 */
export const fieldCap42 = (k, { m = 'main', stud = 'metal', silver = 'trim', ring = 'metal', red = 'frame', over = .16, id = 74 } = {}) => cm(k, () => {
  const V = (k.skin?.H.V ?? []).filter(v => v[1] > 14), C = Math.cos(over), D = Math.sin(over), near = (x, a) => Math.exp(-((x / a) ** 2))
  // no place of it is nearer to the head than the cloth is thick
  const O = [0, 14.6, -1.8], clear = (P, d) => { const p = sub(P, O), r = Math.hypot(...p), n = p.map(x => x / r); let far = r; for (const v of V) { const q = sub(v, O), w = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (w > .95 * Math.hypot(...q)) far = Math.max(far, w + .42 + d) } return n.map((x, i) => O[i] + x * far) }
  const low = a => 17.2 - .75 * (1 - Math.cos(a)), H = 8.2, put = (a, y, d) => { const t = y / H, s = Math.sin(a), c = Math.cos(a), x = s * lerp(8.5 + d, .55 + d * .6, Math.max(0, t) ** 2.5), b = y + (.9 * t - 1.1 * t ** 7) * Math.abs(c) ** 3; return clear([x * C - b * D + .5, low(a) + x * D + b * C, -2 + c * (lerp(10.3 + d, 9.4 + d, t) - 1.3 * Math.max(0, t) ** 6)], d) }
  const wrap = q => { const a = q * 2 * PI; return a > PI ? a - 2 * PI : a }, top = a => 5.1 - 1.8 * near(a, .42) - .5 * near(PI - Math.abs(a), .5)
  const crown = (p, q) => put(wrap(q), p * H, 0), flap = (p, q) => put(wrap(q), top(wrap(q)) * p, .5 + .12 * Math.sin(p * PI)), Q = [0, .02, .045, .07, .1, ...Array.from({ length: 21 }, (_, i) => .14 + i * .036), .9, .93, .955, .98, 1]
  surf(k, crown, { m, ps: [0, .2, .4, .55, .68, .8, .9, .96, 1], qs: Q, id, turn: true }); surf(k, (p, q) => { const a = crown(1, q * .5), b = crown(1, 1 - q * .5); return a.map((x, i) => lerp(x, b[i], p) - (i === 1 ? .5 * Math.sin(p * PI) : 0)) }, { m, ps: 2, qs: 16, id, turn: true }); surf(k, flap, { m, ps: 4, qs: Q, id: id + 1, turn: true }); surf(k, (p, q) => { const a = flap(1, q), b = crown(top(wrap(q)) / H, q); return a.map((x, i) => lerp(x, b[i], p)) }, { m, ps: 1, qs: Q, id: id + 1, turn: true }); surf(k, (p, q) => { const a = flap(0, q); return [a[0] * (1 - .12 * p), a[1] + .3 * p, a[2] * (1 - .1 * p)] }, { m: 'ink', ps: 1, qs: 28 })
  // buttons and badges stand on the cloth in front
  const on = (f, p, d, fn) => { const o = f(p, 0), n = unit(cross(sub(f(p, .012), f(p, .988)), sub(f(p + .05, 0), f(p - .05, 0)))), s = n[2] < 0 ? -1 : 1, N = n.map(x => x * s); k.at(...o.map((x, i) => x + N[i] * d), fn, [-Math.asin(N[1]), Math.atan2(N[0], N[2]), -over]) }
  for (const p of [.28, .76]) on(flap, p, .02, () => pale(k, () => k.lathe([[.62, 0], [.58, .35], [0, .45]], { axis: 'z', n: 8, m: stud })))
  on(crown, .52, .05, () => { k.lathe([[1.15, 0], [1.1, .25], [.8, .3]], { axis: 'z', n: 12, m: ring }); pale(k, () => k.lathe([[.82, .28], [.78, .4], [.4, .42]], { axis: 'z', n: 12, m: silver })); k.lathe([[.42, .4], [.36, .52], [0, .54]], { axis: 'z', n: 8, m: red }) })
  on(crown, .71, .06, () => pale(k, () => k.at(0, 0, 0, () => k.plate([[-2.7, -.9], [-2.4, -.2], [-.8, .3], [-.5, .3], [-.5, 1.0], [0, 1.4], [.5, 1.0], [.5, .3], [.8, .3], [2.4, -.2], [2.7, -.9], [.6, -.5], [.3, -1.2], [-.3, -1.2], [-.6, -.5]], .22, { m: silver, b: 0 }), [PI / 2, 0, 0], .86)))
})
/** The oval arm badge of the Turkestan Legion on an upper sleeve, 7 by 10 cm: a mosque with its dome and two minarets on dark green. s: 1 the left arm, -1 the right one, y: how far below the shoulder, ground, blue, white: their slots. Its words are left out: too small to read. */
export const turkestanBadge = (k, S, s, { y = -.98, ground = 'panel', blue = 'rubber', white = 'trim' } = {}) => {
  const B = sewn(k, S, s, y, { id: 88 }), oval = (a, b, n = 22) => Array.from({ length: n }, (_, i) => [a * Math.sin(i / n * 2 * PI), b * Math.cos(i / n * 2 * PI)]), box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], both = fn => { for (const q of [-1, 1]) fn(q) }
  pale(k, () => B.cloth(oval(3.55, 5.05), blue)); B.cloth(oval(3.15, 4.65), ground, { d: .018 })
  pale(k, () => { B.cloth(box(-1.65, 1.65, -3.7, -.4), white, { d: .026 }); B.cloth([[-1.5, -.2], [1.5, -.2], [1.6, .5], [1.2, 1.2], [.4, 1.7], [0, 2.4], [-.4, 1.7], [-1.2, 1.2], [-1.6, .5]], white, { d: .026 }) }); both(q => { B.cloth(box(q * 2.25 - .42, q * 2.25 + .42, -2.9, .5), blue, { d: .026 }); pale(k, () => B.cloth([[q * 2.25 - .55, .6], [q * 2.25 + .55, .6], [q * 2.25 + .4, 1.2], [q * 2.25, 1.9], [q * 2.25 - .4, 1.2]], blue, { d: .026 })) })
  B.cloth([[-.95, -3.7], [.95, -3.7], [.95, -2], [.5, -1.3], [0, -1], [-.5, -1.3], [-.95, -2]], blue, { d: .034 }); B.cloth([[-.28, 0], [.28, 0], [.3, .7], [0, 1.7], [-.3, .7]], ground, { d: .034 }); both(q => B.cloth([[q * .85 - .2, 0], [q * .85 + .2, 0], [q * .8 + .16, .7], [q * .5, 1.2], [q * .8 - .2, .7]], ground, { d: .034 }))
}

// The airman of a field battalion in Russia, spring 1942, all in blue-grey: a short flight blouse without breast pockets over a knitted pullover, tabs with the three gulls of a senior private, a helmet with the last flakes of its white winter paint, high black boots.
// Leather belt, braces and pouches, two stick grenades pushed slantwise under the belt, the light strap of the gas mask tin across his chest. The rifle hangs on his right shoulder, his hand on the sling.
models['de-inf-luftwaffe-field'] = {
  family: 'de-sailors-airmen-eastern', real: true,
  paint: { main: '#667384', panel: '#c29a3c', trim: '#c4c3b8', frame: '#6d452b', metal: '#33353a', rubber: '#4d5661', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    ...SLUNG, bones: { ...STAND, foot: [.62, .42, -.3], chest: .12 }, look: .22, left: { at: [1.42, -.42, .5], rot: [.7, -.5, .1] },
    coat: flightBlouse2({ medal: ['metal', 'trim', 'frame'] }), legs: trousers({ m: 'main', fat: .04, to: .7, puff: .1, wear: wraps.jackboots({ y: .7 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'b', beard: .6, look: .2 }); k.at(0, .03, -.02, () => helmets.stahlhelm(k, { m: 'rubber', id: 72, leather: 'frame', raw: false, dress: (q, H) => wornWhite(q, H) }), [-.07, 0, 0]) },
    ...kit({ leather: 'frame', canvas: 'rubber', felt: 'frame', straps: false, sling: false, spade: null, bayonet: false, extra: {
      belt: (k, S) => rest(k, S, BELT, around(S, BELT, .3), () => shortSpade(k, { m: 'metal', wood: 'frame' }), { w: 15, h: 19, off: .5 }),
      chest(k, S) { yStraps(k, S, { m: 'frame', d: .95 }); strap(k, S, [[2.2, .3], [1.7, .62], [1.1, 1.05], [.5, 1.35], [.1, 1.5]], 1.8, { m: 'rubber', h: .35, d: 1.3 }); beltGrenades(k, S, { m: 'rubber' }) },
    } }),
  }),
}

// The volunteer of a Turkestan infantry battalion of the German army, northern France, October 1943: a man from Central Asia in the plain dress of the German infantry, the field cap of 1942, a blouse with six buttons, pointed flaps and a dark green collar, field-grey trousers in marching boots, a leather belt with a pair of rifle pouches. The oval badge of the Turkestan Legion is on his right upper arm.
// He stands guard at ease: the Kar98k with its butt on the ground beside his right foot, the left hand at the belt.
const AT_EASE = { ...STAND, foot: [.62, .5, -.12], bow: .01, chest: -.06 }
const GROUNDED = { ...held(guns.kar98k, { at: [0, -.6, 46], bar: [0, -.55, .83], thick: 2.3, back: [-1, 0, 0] }), trigger: false }
models['de-inf-osttruppen'] = {
  family: 'de-sailors-airmen-eastern', real: true,
  paint: { main: '#777b68', panel: '#35483a', trim: '#b4b5a6', frame: '#674530', metal: '#313033', rubber: '#7fa6bd', glow: '#ffffff', accent: '#cf9b74', ink: '#15120f', glass: '#a5302a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.78, -1.62, .62], rot: [-PI / 2 + .05, 0, 0], right: [-.7, .1, -1], free: true }, bones: AT_EASE, look: .2,
    left: { at: [.9, .02, .98], rot: [0, 0, 0], draw: () => {}, grip: { at: [0, 0, 0], bar: [0, 1, 0], thick: 1.2, back: [.45, .1, 1], pole: [1, -.25, -.4] }, swing: 0 },
    gun: GROUNDED, coat: { ...tunic({ year: 42, collar: 'panel', tabs: 'trim', tabLight: false, board: 'panel', piping: 'trim', pipeLight: true, eagle: 'trim', eagleOn: 'panel' }), upper(k, a, s, bent) { const S = tunic({ year: 42 }).upper(k, a, s, bent); if (s < 0) turkestanBadge(k, S, s); return S } },
    legs: trousers({ m: 'main', fat: .04, to: .66, puff: .1, wear: wraps.jackboots({ y: .66 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: { nose: -.05, brow: .3, eye: .2, jaw: .35, chin: .35, cheek: -.5, lips: .5, lid: .5, iris: 'frame', brows: [.15, .9, .1], mouth: [2.45, .03] }, hair: 'ink', beard: .12, tired: .5 }); fieldCap42(k, { red: 'glass' }) },
    ...(K => ({ ...K, belt: (k, S) => painted(k, { glow: ['main', .3] }, () => toned(k, { rubber: ['frame', .55] }, () => K.belt(k, S))) }))(kit({ canvas: 'main', felt: 'rubber', straps: false, tin: false, spade: null, buckle: 'glow' })),
  }),
}

// ================================================================ the sailor
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
/** A point of a smooth line through the points V, t from 0 to 1. */
const along = (V, t) => { const s = clamp(t) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/** Small letters in broken script, drawn with a broad pen: [width, strokes of points [x, y]], 4 high without what sticks out. */
const SCRIPT = { K: [3.7, [[.3, 6], [0, 5.2], [.3, 0]], [[.3, 2.8], [1.4, 5.6], [2.8, 5.9]], [[1, 3.2], [2.3, 2.2], [2.6, 0]]], r: [2.1, [[.1, 4], [.1, 0]], [[.1, 3], [.9, 4], [1.5, 3.6]]], i: [1.1, [[.1, 4], [.1, 0]], [[.1, 5], [.3, 5.6]]], e: [2.3, [[.2, 2], [1.6, 2.8], [1.1, 4], [.1, 3.3], [.1, .7], [.9, 0], [1.6, .5]]], g: [2.7, [[1.7, 4], [.2, 3.6], [.2, .8], [1, .2], [1.7, .7]], [[1.8, 4], [1.8, -1], [.9, -1.8], [.1, -1.3]]], s: [2.3, [[1.6, 3.7], [.7, 4], [.1, 3.2], [1.5, 1.4], [1.1, .1], [0, .4]]], m: [3.9, [[.1, 4], [.1, 0]], [[.1, 3.3], [1.1, 4], [1.5, 3.4], [1.5, 0]], [[1.5, 3.3], [2.5, 4], [2.9, 3.4], [2.9, 0]]], a: [2.6, [[.2, 3.5], [1, 4], [1.7, 3.4], [1.7, .4], [2, 0]], [[1.7, 2.2], [.2, 1.6], [.2, .5], [.9, 0], [1.7, .7]]], n: [2.6, [[.1, 4], [.1, 0]], [[.1, 3.3], [1.2, 4], [1.7, 3.4], [1.7, 0]]] }
/**
 * The round cap of a sailor: a soft flat plate of blue cloth that stands out all around a stiff band, on the band the black silk ribbon with the name in gold, whose two ends hang down behind. In front the cockade, over it a small plain bird. It goes around the head that face() drew before. In the frame of head(k).
 * m: cloth, silk: the ribbon, gold: letters and bird, ring, red: outer ring and middle of the cockade, white: the ring between, text: the name (letters of SCRIPT), tails: where the ends of the ribbon go, in centimetres from the knot behind, or null. tilt: how far it leans to his right.
 */
export const sailorCap = (k, { m = 'main', silk = 'metal', gold = 'glass', ring = 'metal', white = 'trim', red = 'frame', text = 'Kriegsmarine', tails = [[0, 0, 0], [.4, -4.5, -1.2], [1.2, -9.5, -1.6], [2, -15, -3.6], [2.6, -20.5, -6.6]], tilt = .07, id = 74 } = {}) => cm(k, () => k.at(0, 17.3, -.8, () => {
  const R = round(10.3, 10.3, 9.9, 9.2, 9.1, 9.5, 10.7, 11.7, 11.8), F0 = a => -1.5 - 1.7 * Math.max(0, -Math.cos(a)), TOP = 3.0, polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]
  const band = (a, y, d = 0) => polar(a, R(a) + .25 + .09 * (y + 1.5) + d, y), PROFILE = [[.2, 3.0], [1.9, 3.5], [3.3, 4.3], [3.75, 5.0], [3.3, 5.8], [1.6, 6.5], [-3, 7.1], [-7.5, 7.0]], N = 30
  const plate = (p, a) => { const c = Math.cos(a), [q, y] = along(PROFILE, p), f = clamp((q + 1) / 4.5), stand = f * (1.1 * Math.max(0, c) ** 2 - 1.3 * Math.max(0, -c) ** 1.5 + .22 * Math.sin(a * 3 + .5) + .14 * Math.sin(a * 7)); return p > .999 ? [0, y, 0] : polar(a, Math.max(0, R(a) + q + .25 * f * Math.sin(a * 5 + 1)), y + stand) }
  surf(k, (p, q) => plate(p, q * 2 * PI), { m, ps: [0, .12, .24, .36, .46, .56, .68, .82, 1], qs: N, id, turn: true })
  surf(k, (p, q) => band(q * 2 * PI, lerp(F0(q * 2 * PI), TOP + .3 + .9 * Math.max(0, Math.cos(q * 2 * PI)) ** 2, p)), { m: silk, ps: 2, qs: N, id: id + 1, turn: true }); surf(k, (p, q) => { const a = q * 2 * PI, r = R(a) + .25 - 2 * p; return polar(a, r, F0(a) + .5 * p) }, { m, ps: 1, qs: 24 })
  // the name in gold: it runs from his right to his left, so that one reads it from the front
  const wide = [...text].reduce((w, c) => w + SCRIPT[c][0], 0) - .8, X = .62, H = .36, pt = ([x, y]) => { const a = x / 10.6, P = band(a, y, .1); return P }, line = []
  let x = -wide / 2 * X; for (const c of text) { const [w, ...L] = SCRIPT[c]; for (const S of L) for (let i = 0; i + 1 < S.length; i++) line.push([S[i], S[i + 1]].map(([u, v]) => [x + u * X, -.95 + v * H])); x += w * X }
  if (!k.held) k.piece = id; k.one(() => { k.lathe([[0, 0], [0, 0]], { m: gold }); pale(k, () => { for (const [a, b] of line) { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, t = Math.abs(d[1] / l) * .1 + .13, n = [-d[1] / l * t, d[0] / l * t], o = d.map(v => v / l * .07), g = (e, u) => pt([e[0] + n[0] * u + o[0] * (e === a ? -1 : 1), e[1] + n[1] * u + o[1] * (e === a ? -1 : 1)]), y = polar((a[0] + b[0]) / 2 / 10.6, 1, 0); k.quad(g(a, -1), g(b, -1), g(b, 1), g(a, 1), y) } }) })
  // cockade and bird in front
  k.at(0, 3.15, R(0) + 1.1, () => { k.lathe([[1.35, -.5], [1.35, .2], [1.0, .32]], { axis: 'z', n: 14, m: ring }); pale(k, () => k.lathe([[1.02, .3], [.98, .42], [.52, .46]], { axis: 'z', n: 14, m: white })); k.lathe([[.54, .44], [.48, .56], [0, .6]], { axis: 'z', n: 10, m: red }) }, [-.12, 0, 0])
  // the bird is pinned on the front of the plate, which leans forward; its light comes from in front like that of the letters
  k.at(0, 5.45, R(0) + 3.5, () => {
    const bird = [[-3.3, .75], [-.6, .6], [-.35, .75], [-.3, 1.3], [0, 1.55], [.3, 1.3], [.35, .75], [.6, .6], [3.3, .75], [3, .25], [1.9, -.05], [.75, -.45], [.4, -1.35], [-.4, -1.35], [-.75, -.45], [-1.9, -.05], [-3, .25]].map(p => p.map(x => x * .9)); if (!k.held) k.piece = id + 2
    k.one(() => { k.at(0, 0, 0, () => k.plate(bird.map(([x, y]) => [x, -y]).reverse(), .24, { m: gold, b: 0 }), [PI / 2, 0, 0]); toned(k, { [gold]: [gold, 'light'] }, () => { k.lathe([[0, 0], [0, 0]], { m: gold }); for (const I of [[16, 15, 1, 0], [15, 14, 1, 1], [14, 11, 7, 1], [14, 13, 12, 11], [1, 7, 6, 2], [2, 6, 5, 3], [3, 5, 4, 4], [11, 10, 7, 7], [10, 9, 8, 7]]) k.quad(...I.map(a => [...bird[a], .27]), [0, .64, .77]) }) })
  }, [.62, 0, 0])
  // the two ends of the ribbon
  if (tails) for (const s of [1, -1]) { const B = band(PI, -1.6, .15), L = tails.map(([a, b, c], i) => [[B[0] + s * (.9 + a), B[1] + b, B[2] + c], unit([s * .25 + .3 * Math.sin(i * 1.3 + s), .1, -1])]); ribbon(k, L.map(([q, n]) => [q, n.map(v => v)]), 2.9, .08, { m: silk, under: true }) }
}, [0, 0, -tilt]))
/**
 * The wide collar of a sailor's blouse on a trunk S: from a point on the breast it runs up beside the neck, over the shoulders and falls down the back as a square, three white lines along its edge. The neck below it stays open (openNeck()).
 * m: its blue cloth, white: the lines, low: how deep the front point is, back: how far down the square reaches, knot: the slot of the silk that is knotted under the point, tie: that of the small white band around the knot; null leaves it out.
 */
export const sailorCollar = (k, S, { m = 'panel', white = 'trim', low = 1.42, back = 1.16, knot = 'metal', tie = 'trim', id = 68 } = {}) => {
  const on = (y, v, d = .075) => S(S.to(y), v, d), ring = (a, y, r = .47) => [Math.sin(a) * r, y, .04 + Math.cos(a) * r]
  // the columns of one half: where each begins at the neck and where it ends at the edge, as [height, angle] on the cloth; neck: [angle, height] of the fold that stands at the neck
  const C = [[[low, .012], [low - .07, .03]], [[low + .2, .13], [low + .12, .36]], [[low + .42, .28], [low + .38, .74]], [[2.05, .5], [1.98, 1.1]], [[2.24, .8], [2.1, 1.38], [.95, 2.41]], [[2.27, 1.35], [2.08, 1.68], [1.5, 2.49]], [[2.26, 1.9], [1.76, 1.94], [2.0, 2.53]], [[2.25, 2.35], [back + .02, 2.06], [2.35, 2.55]], [[2.24, 2.75], [back - .02, 2.6], [2.75, 2.56]], [[2.24, PI], [back - .03, PI], [PI, 2.57]]], CORNER = 7
  const col = t => { const j = t * (C.length - 1), pick = i => { const part = j < CORNER || (j === CORNER) ? C.slice(0, CORNER + 1) : C.slice(CORNER), u = j <= CORNER ? j / CORNER : (j - CORNER) / (C.length - 1 - CORNER); return along(part.map(c => c[i] ?? [.62, 2.3]), u) }, A = pick(0), B = pick(1), n = j > 3 ? pick(2) : null, L = []
    if (n && j >= 3.5) L.push(ring(...n)); for (let i = 0; i <= 10; i++) { const q = i / 10; L.push(on(lerp(A[0], B[0], q), lerp(A[1], B[1], q), .075 + .03 * Math.sin(q * PI))) } return L }
  const T = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 9].map(j => j / (C.length - 1)), cols = new Map(), edge = Array.from({ length: 91 }, (_, i) => { const L = col(i / 90); return L[L.length - 1] }); for (let i = 89; i > 78; i--) edge.push([-edge[i][0], edge[i][1], edge[i][2]])
  const far = p => { let d = 9; for (let i = 0; i + 1 < edge.length; i++) { const a = edge[i], e = sub(edge[i + 1], a), w = sub(p, a), l = e[0] ** 2 + e[1] ** 2 + e[2] ** 2, f = l ? clamp((w[0] * e[0] + w[1] * e[1] + w[2] * e[2]) / l) : 0; d = Math.min(d, dist(p, a.map((x, h) => x + e[h] * f))) } return d }
  const LINES = [4.35, 3.65, 3.1, 2.4, 1.85, 1.15, 0].map(d => d * CM), at = (L, q) => { const s = [0]; for (let i = 1; i < L.length; i++) s.push(s[i - 1] + dist(L[i], L[i - 1])); const w = q * s[s.length - 1]; let i = 1; while (i < L.length - 1 && s[i] < w) i++; const f = (w - s[i - 1]) / (s[i] - s[i - 1] || 1); return L[i - 1].map((x, h) => lerp(x, L[i][h], f)) }
  const rows = t => { if (!cols.has(t)) { const L = col(t), D = Array.from({ length: 41 }, (_, i) => far(at(L, i / 40))), W = LINES.map(d => { if (!d) return 1; for (let i = 40; i > 0; i--) if (D[i - 1] >= d && D[i] < d) return (i - (d - D[i]) / (D[i - 1] - D[i])) / 40; return 0 }); cols.set(t, [0, .34, .67].map(q => q * W[0]).concat(W).map(w => at(L, w))) } return cols.get(t) }
  const point = (p, q) => { const t = T[clamp(Math.round(q * (T.length - 1)), 0, T.length - 1)], r = rows(t); return r[clamp(Math.round(p * (r.length - 1)), 0, r.length - 1)] }, W = SLOTS.indexOf(white), B = SLOTS.indexOf(m), n = LINES.length + 2, P = Array.from({ length: n + 1 }, (_, i) => i / n), Q = Array.from({ length: T.length }, (_, i) => i / (T.length - 1))
  // its light: the way out at each place, from its neighbours
  const G = P.map(p => Q.map(q => point(p, q))), normal = (i, j) => { const a = sub(G[Math.min(n, i + 1)][j], G[Math.max(0, i - 1)][j]), b = sub(G[i][Math.min(Q.length - 1, j + 1)], G[i][Math.max(0, j - 1)]), c = cross(a, b), l = Math.hypot(...c); return l < 1e-9 ? [0, 1, 0] : c.map(x => x / l) }
  k.mirror(() => {
    if (!k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i < n; i++) for (let j = 0; j + 1 < Q.length; j++) { const w = i >= 3 && (i - 3) % 2 === 0; if (i >= 3 && dist(G[i][j], G[i + 1][j]) + dist(G[i][j + 1], G[i + 1][j + 1]) < 1e-5) continue; k.s = w ? W : B; const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; k.quad(...c.map(([a, b]) => G[a][b]), c.map(([a, b]) => normal(a, b)), undefined, w ? 1 : 0) } })
    // the edge has a thickness, and inside the neck the cloth goes down again
    surf(k, (p, q) => { const j = clamp(Math.round(q * (Q.length - 1)), 0, Q.length - 1), a = G[n][j], o = normal(n, j); return a.map((x, h) => x - o[h] * .07 * p) }, { m, ps: 1, qs: Q, id }); surf(k, (p, q) => { const a = lerp(.95, PI, q), y = along([[2.41], [2.49], [2.53], [2.56], [2.57]], q)[0]; return ring(a, y - .2 * p, .47 - .05 * p) }, { m, ps: 1, qs: 8, id, turn: true })
  })
  if (knot) lay(k, S, low - .1, 0, () => { k.at(0, .3, 1, () => k.box(3.4, 2.6, 1.7, { m: knot, b: .6 })); for (const s of [1, -1]) k.at(s * 1.5, -4.2, .7, () => k.box(2.5, 7.6, .5, { m: knot, b: .1 }), [0, 0, s * .2]); if (tie) pale(k, () => { k.at(0, .3, 1.5, () => k.box(1, 2.9, 1.1, { m: tie, b: .2 })); for (const s of [1, -1]) k.at(s * .8, -2.4, 1.3, () => k.box(.5, 3.4, .25, { m: tie, b: 0 }), [0, 0, s * .3]) }) }, { d: .05 })
}
const BLOUSEFOLDS = [[1.3, 1.25, .9, .6, .05, .13], [1.3, -1.25, .9, -.6, .05, .13], [.9, .9, .9, .5, .04, .12, 0], [.9, -1.1, .9, -.5, .04, .12, 0], [.6, 1.3, 1.1, -.35, .05, .12], [.55, -1.3, 1.1, .35, .05, .12], [.28, .5, .9, -.14, .05, .11, .7], [.26, -.7, .9, .14, .05, .11, .7], [.3, 2.4, 1.0, -.25, .05, .12], [.33, -2.4, 1.0, .25, .05, .12]]
/** The blue blouse of a seaman, a coat for soldier(): it is pulled over the head and hangs loose over the belt, with the wide striped collar, the bird on the right breast, on the left sleeve the star of his branch over the angle of a seaman second class. shirt: the slot of the white shirt in the neck. */
export const sailorBlouse = ({ m = 'main', collar = 'panel', white = 'trim', gold = 'glass', knot = 'metal', shirt = 'trim', fat = .09, angles = 1, long = .46 } = {}) => ({
  ...(A => ({ ...A, upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) { const star = Array.from({ length: 10 }, (_, i) => { const q = i * PI / 5, r = i % 2 ? .78 : 2; return [Math.sin(q) * r, Math.cos(q) * r] }); badge(k, S, -.56, -PI / 2, star, gold, { d: .026, light: true }); chevrons(k, S, { n: angles, m: gold, y: -.94 }) } return S } }))(sleeves({ m, fat: .05, slim: .035, cuff(k, S, b) { pen(k, S, [[-b + .36, 0], [-b + .36, PI * .66], [-b + .36, PI * 1.33], [-b + .36, 2 * PI]], .024, { even: true, d: .02 }); for (const y of [.12, .26]) lay(k, S, -b + y, 1.45, () => pale(k, () => k.lathe([[.75, 0], [.65, .35], [0, .5]], { axis: 'z', n: 8, m: gold })), { d: .02 }) } })),
  torso(k) {
    const S = cloth(k, looseTrunk(fat, .05).slice(1).map(([y, z, w, f, b, e]) => (y > -.1 ? [y, z, w - .1, f - .05, b - .2, e] : [y, z, w, f, b, e])), { m, n: 24, seg: 1.7, id: 65, folds: BLOUSEFOLDS }); openNeck(k, S, { m: shirt, skin: null, to: 1.48, w: 1.2 });
    // neck and breast are one piece of skin: the number is that of the head, so no line parts them
    patch(k, S, [[2.4, -1.15], [2.4, 1.15], [2.27, .74], [2.05, .29], [1.84, 0], [2.05, -.29], [2.27, -.74]], 'accent', { d: .036, size: .24, id: 70 }); sailorCollar(k, S, { m: collar, white, knot }); breastEagle(k, S, { m: gold, y: 1.33, v: -.74, s: .95, d: .03 }); return S
  },
  pelvis(k) { const S = cloth(k, [[-.1, .02, .95 + fat, .7 + fat, .6 + fat, 2.3], [.14, .02, .96 + fat, .71 + fat, .62 + fat, 2.3], [.3, .01, .99 + fat, .71 + fat, .66 + fat, 2.3], [long, 0, 1.06 + fat, .71 + fat, .75 + fat, 2.5]], { m, n: 22, seg: 1.7, id: 65, folds: [[-.42, .6, .6, .1, .02, .07], [-.42, -.7, .6, -.1, .02, .07], [-.42, 2.6, .7, .1, .02, .07]] }); pen(k, S, [[-long + .1, -PI], [-long + .1, -PI / 2], [-long + .1, 0], [-long + .1, PI / 2], [-long + .1, PI]], .014, { even: true, seg: 5 }); return S },
})

// The seaman on the quay of Piombino in Tuscany, 12 September 1943, the day the town was given up to the Germans, two days after the fight for its harbour: a man of the torpedo boats and ferry barges who now has to hold it on foot. Blue blouse with the striped collar, blue trousers in marching boots, the round cap with its ribbon.
// Army belt with two sets of pouches, the bayonet, bread bag and bottle. He walks his beat with the carbine ready at the hip.
const ASHORE = { place: [-1.02, .7, .55], rot: [-.08, .15, .01], right: [-.41, -.18, -.9], left: [.45, -.89, -.09] }
models['de-inf-kriegsmarine'] = {
  family: 'de-sailors-airmen-eastern', real: true,
  paint: { main: '#2f394e', panel: '#3f587f', trim: '#dcdacd', frame: '#6b4429', metal: '#303236', rubber: '#a8322a', glow: '#ffffff', accent: '#d5a07b', ink: '#15120f', glass: '#d2a640' },
  build: (rig, u) => soldier(rig, u, {
    pose: ASHORE, gun: held(kar98kHeld({ sag: [3, 1.4] }), { bar: [-.4, .82, .4], back: [-.89, -.45, .02], fixed: true }, { bar: [.41, -.22, .89], back: [-.37, -.93, -.06], fixed: true }), bones: { waist: 5.86, hip: [.55, 4.96], foot: [.72, 1.3, -1.15], bow: .1, chest: .2 }, look: .12,
    coat: sailorBlouse(), legs: trousers({ m: 'main', fly: false, fat: .06, to: .72, puff: .12, wear: wraps.jackboots({ y: .72 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'c', beard: .3, tired: .4, look: .1 }); sailorCap(k, { red: 'rubber' }) },
    // the bread bag of grey canvas: a dark tone of the white, for the red of the cockade needs the tenth colour
    ...(K => ({ ...K, belt: (k, S) => toned(k, { rubber: ['trim', .75] }, () => K.belt(k, S)) }))(kit({ canvas: 'rubber', felt: 'frame', straps: false, tin: false, spade: null, buckle: 'glass' })),
  }),
}
