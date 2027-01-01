// German second-line men on foot: airmen who fight as infantry, volunteers from the east of the Soviet Union. Also their field cap and the arm badge of the Turkestan Legion.
import { cross, lerp, sub, unit } from '../../forms.js'
import { BELT, STAND, around, cm, helmets, guns, soldier, strap, surf, trousers, wraps } from './people.js'
import { held, kit, pale, rest, shortSpade, tiredFace, tunic, yStraps } from './de-dress.js'
import { beltGrenades, flightBlouse2, slungRifle, wornWhite } from './de-dress-special.js'
import { painted } from './de-panzergrenadiers.js'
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
