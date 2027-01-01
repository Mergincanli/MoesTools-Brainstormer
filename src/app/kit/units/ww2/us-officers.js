// US officers: the lieutenant of a rifle platoon, the captain of a rifle company, the major of a battalion. Also their rank, the hand radio, field glasses, map case and the short winter jacket, for whoever wears them.
// Colours as in us-dress.js: main the jacket, panel wool, trim webbing, frame leather and wood, metal steel, rubber the helmet, accent skin, ink. glow is silver or white paint (pale: that slot is never in the shade), glass the clean colour of the badge; the gold of a major is trim.
import { CatmullRomCurve3, Euler, Matrix4, Vector3 } from 'three'
import { BELT, CM, STAND, ankle, around, button, cloth, cm, coats, guns, hang, lay, pen, ribbon, soldier, strap, surf, trousers, trunk } from './people.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { SLOTS } from '../../shape.js'
import { put } from './rolling.js'
import { canteen, elbow, fieldBag, fieldFace, fieldJacket41, firstAid, flat, flatWork, foldCollar, headRay, helmetM1, holster, painted, pistolBelt, pistolPouch, seam, sewn, smgCase, suspenders, toned, woolTrousers } from './us-dress.js'
import { shirtTie, stance } from './uk-dress.js'
import { looseTrousers } from './us-riflemen.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** A flat plate in centimetres seen from the front: corners [x, y], from z on, h thick. */
const plate = (k, pts, z, h, m, b = .15) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A box in centimetres whose back lies on z. */
const box = (k, x, y, z, w, h, l, m, b = .15, rot) => k.at(x, y, z + l / 2, () => k.box(w, h, l, { m, b }), rot)
const snap = (k, x, y, z, m = 'metal', r = .9) => k.at(x, y, z, () => k.lathe([[r, 0], [r, .25], [r * .6, .55], [0, .6]], { axis: 'z', n: 8, m }))

/** How a thing in a hand is turned, for { rot } of a pose: up is where its Y goes, front where its Z looks (made square to up). at(p, q): where to put it so that the place q of it (in centimetres) comes to p. */
export const turned = (up, front) => { const y = unit(up), z = unit(sub(front, y.map(v => v * dot(front, y)))), x = cross(y, z), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); return { rot: [e.x, e.y, e.z], at: (p, q) => p.map((v, i) => v - (x[i] * q[0] + y[i] * q[1] + z[i] * q[2]) * CM) } }

// ================================================================ rank
/** The bars of a lieutenant (n: 1) or a captain (n: 2, joined by two thin bridges), flat metal, in centimetres around their middle: their long side along X. */
export const bars = (k, { n = 1, m = 'glow', s = 1 } = {}) => k.one(() => { for (let i = 0; i < n; i++) k.at(0, (i - (n - 1) / 2) * 1.75 * s, .2, () => k.box(2.8 * s, 1.05 * s, .4, { m, b: .1 })); if (n > 1) for (const x of [-.75, .75]) k.at(x * s, 0, .12, () => k.box(.45 * s, 1 * s, .24, { m, b: 0 })) })
/** The rank on both shoulders of a jacket S, flat on the strap close to the sleeve: draw(k) in centimetres. y: how near to the sleeve (2.0 is under it), d: how far off the cloth. */
export const onShoulders = (k, S, draw, { y = 2.13, v = 1.56, d = .055 } = {}) => k.mirror(() => lay(k, S, y, v, () => draw(k), { d }))
/** The oak leaf of a major in gold, or of a lieutenant colonel in silver: flat metal in centimetres around its middle, the stem down. */
export const oakLeaf = (k, { m = 'trim', s = 1 } = {}) => { const half = [[0, 1.45], [.36, 1.15], [.42, .8], [.95, .95], [.82, .42], [1.2, .1], [.74, -.25], [.8, -.75], [.3, -.72], [.15, -.9], [.15, -1.5]], P = [...half, ...half.slice(1).reverse().map(([x, y]) => [-x, y])].reverse().map(p => p.map(x => x * s)), n = P.length; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; k.tri([0, 0, .42 * s], [...a, .2], [...b, .2], [0, 0, 1]); k.tri([0, 0, -.2], [...b, .2], [...a, .2], [0, 0, -1]) } }) }
/** The signs on the collar of the shirt: the rank on his right side, the branch on his left, each along the front edge. y, v: where, d: how far off the breast the collar lies. */
export const onCollar = (k, S, rank, branch, { y = 1.96, v = .33, d = .075, turn = .5 } = {}) => { lay(k, S, y, -v, () => rank(k), { d, turn: -turn }); lay(k, S, y, v, () => branch(k), { d, turn: 0 }) }
/** Crossed rifles, the sign of the infantry, on the left side of the shirt collar. They are brass: the light tone of the slot m. */
export const crossedRifles = (k, { m = 'trim' } = {}) => toned(k, { [m]: [m, 'light'] }, () => k.one(() => { for (const s of [1, -1]) k.at(0, 0, .15, () => { k.box(3.7, .36, .3, { m, b: 0 }); k.at(-1.45, -.12, 0, () => k.box(.9, .62, .3, { m, b: 0 })) }, [0, s < 0 ? PI : 0, .5]) }))
/** The rank painted on a helmet H: n bars side by side, upright, in front; and the white bar behind, which tells the men who follow that this is an officer. Give it to helmetM1 as dress. */
export const officerHelmet = (n = 1, { m = 'glow', back = m, t = .5 } = {}) => (k, H) => {
  const F = painted(k, H, 0, t), B = painted(k, H, PI, .55); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2; F.area([[x - .62, -1.9], [x + .62, -1.9], [x + .62, 1.9], [x - .62, 1.9]], m, .03) } if (n > 1) for (const y of [-.9, .9]) F.area([[-.6, y - .25], [.6, y - .25], [.6, y + .25], [-.6, y + .25]], m, .03)
  B.area([[-1.1, -4.4], [1.1, -4.4], [1.1, 4.4], [-1.1, 4.4]], back, .03)
}

// ================================================================ badges for the left shoulder
/** The 79th Infantry Division: a blue shield with a grey line inside its edge, in it the grey cross of Lorraine. */
export const lorraine = (k, S, { blue = 'glass', white = 'glow', y = -.3, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, y, v), shield = q => [[-2.9, 3.4], [2.9, 3.4], [2.9, .4], [2.35, -1.3], [1.3, -2.7], [0, -3.7], [-1.3, -2.7], [-2.35, -1.3], [-2.9, .4]].map(([a, b]) => [a * q, b * q + (1 - q) * .1])
  B.area(shield(1), blue, .12); B.stroke([...shield(.82), shield(.82)[0]], .36, white, .2); for (const [a, b, w] of [[[0, 2.0], [0, -1.9], .42], [[-.85, 1.2], [.85, 1.2], .42], [[-1.4, .25], [1.4, .25], .42]]) { B.stroke([a, b], w, white, .2); for (const [x, q] of [a, b]) B.area([[x, q + .42], [x + .42, q], [x, q - .42], [x - .42, q]], white, .22) }
}

/** The 1st Infantry Division: a plain olive shield that ends in a point, on it a large red figure 1. */
export const bigRedOne = (k, S, { cloth: c = 'rubber', red = 'glass', y = -.3, v = -PI / 2 } = {}) => { const B = sewn(k, S, y, v); B.area([[-2.9, 3.8], [2.9, 3.8], [2.9, -1.4], [0, -4.2], [-2.9, -1.4]], c, .12, { from: [0, .4] }); B.area([[-.65, 2.2], [-.65, -2.5], [.75, -2.5], [.75, 2.8], [-.1, 2.8]], red, .24); B.area([[-.1, 2.8], [-1.55, 1.7], [-1.55, .7], [-.6, 1.3]], red, .24) }

// ================================================================ what an officer carries
/** The SCR-536, the hand radio of the rifle company, in centimetres: a long box of olive metal, the black cups for ear and mouth in front (+Z), the black switch to talk on its left side (+X), a web strap for the hand behind, the aerial above, a thin rod in pieces that slide into each other; drawn out it is a metre long and switches the set on (up: how far it is drawn out). Y runs along the box, its middle at 0. */
export const radio536 = { grip: { at: [.6, -4, -1.2], bar: [-.25, .95, 0], thick: 4.1, back: [0, 0, -1] }, draw(k, { m = 'rubber', black = 'metal', web = 'trim', up = 95 } = {}) {
  k.box(7.8, 27, 9, { m, b: .5 }); k.at(0, 13.6, 0, () => k.box(8.5, 1.5, 9.7, { m, b: .4 })); k.at(0, -13.7, 0, () => k.box(8.1, 1.7, 9.3, { m, b: .5 }))
  for (const y of [8.4, -8.6]) k.at(0, y, 4.4, () => { k.lathe([[3.3, 0], [3.3, 1.2], [3.75, 1.5], [3.75, 2.9], [3.3, 3.2], [2.8, 2.7], [0, 2.6]], { axis: 'z', n: 16, m: black }) })
  plate(k, [[-1.9, 3.6], [1.9, 3.6], [1.9, -3.8], [-1.9, -3.8]], 4.45, .2, black, 0); k.at(3.9, -3.2, .4, () => { k.at(.2, 0, 0, () => k.box(.5, 10.4, 4.2, { m: black, b: .1 })); k.at(.8, .4, 0, () => k.box(1.3, 7.4, 2.5, { m: 'ink', b: .5 })) })
  k.at(0, 14.2, -1.4, () => { k.lathe([[1.5, 0], [1.3, 1.6], [.95, 2.2], [.95, 4.6], [.42, 5], [.4, 5 + up * .36], [.3, 5.3 + up * .36], [.28, 5 + up * .7], [.2, 5.3 + up * .7], [.2, 5 + up], [.5, 5.1 + up], [.5, 6 + up], [0, 6.2 + up]], { n: 6, m: 'metal' }) })
  ribbon(k, [[0, 10.5, -4.6], [0, 9, -5.6], [0, 3, -8.6], [0, -4, -8.8], [0, -9, -6], [0, -10.6, -4.6]].map((p, i) => [p, [0, [.5, .5, .1, -.1, -.5, -.5][i], -1]]), 2.6, .35, { m: web, under: true })
} }
/** The canvas map case of 1938 in centimetres from the middle of its upper edge: a flat upright bag, its flap comes far down and shuts with two snaps, the letters are left to the seams. Its web strap is slingStrap(). */
export const mapCase38 = (k, { m = 'trim', w = 22, h = 28, d = 4.4 } = {}) => {
  k.one(() => k.loft([[-h, .47, .8], [-h + 1.4, .5, 1], [-1, .49, 1], [0, .48, .8]].map(([y, a, b]) => ({ y, p: [[-w * a, d / 2 - d * b / 2], [w * a, d / 2 - d * b / 2], [w * a, d / 2 + d * b / 2], [-w * a, d / 2 + d * b / 2]] })), { m })); k.at(0, .2, d / 2, () => k.box(w + .6, 1, d + .5, { m, b: .3 }))
  plate(k, [[-w / 2 - .4, .7], [w / 2 + .4, .7], [w / 2 + .5, -h * .74], [w / 2 - .8, -h * .8], [-w / 2 + .8, -h * .8], [-w / 2 - .5, -h * .74]], d + .05, .7, m, .2); for (const s of [1, -1]) snap(k, s * w * .33, -h * .72, d + .7, 'metal', 1.05)
  for (const s of [1, -1]) { box(k, s * (w / 2 - .4), 1.6, d / 2 - 1.4, .9, 5.6, 2.8, m, 0); k.at(s * (w / 2 - .4), 4.8, d / 2, () => k.lathe([[1.2, -.25], [1.7, 0], [1.2, .25]], { axis: 'x', n: 8, m: 'metal' })) }
}
/** Field glasses of six times thirty in centimetres, seen from behind: the eyepieces at y = 0, the objectives below; black, with their hinge in the middle. */
export const glasses = (k, { m = 'metal' } = {}) => { k.mirror(() => k.at(3.3, 0, 0, () => { k.lathe([[1.0, 0], [1.75, -.2], [1.75, -1.6], [1.35, -1.9], [1.35, -3.4]].reverse(), { n: 11, m }); k.lathe([[2.0, -11.6], [2.3, -11.5], [2.3, -10.2], [2.0, -9.8], [1.7, -6.4]], { n: 12, m }); k.at(.5, -5, 0, () => k.box(4.7, 3.4, 3.9, { m, b: .8 })); k.at(2.9, -4.2, 0, () => k.box(.7, .9, 1.9, { m, b: .15 })) })); k.lathe([[0, -9], [.8, -8.8], [.8, -1.8], [1.15, -1.6], [1.15, -.6], [0, -.4]], { n: 9, m }); k.at(0, -4.2, 0, () => k.box(3.4, 1.4, 1.5, { m, b: .2 })); k.at(0, -8, 0, () => k.box(3.4, 1, 1.4, { m, b: .2 })) }
/** Field glasses that hang on the breast by a thin leather strap, which holds them by the eyes at their sides and goes in under the collar. y: where they hang. */
export const glassesOn = (k, S, { m = 'metal', web = 'frame', y = 1.2, v = 0, d = 1.2 } = {}) => {
  const C = new CatmullRomCurve3([[y - .25, .19, d + 1], [y + .16, .3, d + 1], [1.72, .5, 1.9], [1.94, .66, 1.6], [2.08, .83, 1.1], [2.22, 1.05, .2]].map(p => new Vector3(...p)), false, 'catmullrom', .5), L = Array.from({ length: 19 }, (_, i) => { const { x, y, z } = C.getPoint(i / 18), u = S.to(x); return [S(u, y, z * CM), S.normal(u, y)] })
  k.mirror(() => ribbon(k, L, 1.1 * CM, .35 * CM, { m: web, under: true })); hang(k, S, y, v, () => k.at(0, 0, 2.2, () => glasses(k, { m }), [.1, 0, 0]), { off: d })
}
/**
 * Where the two rings of a map case are, for the strap that carries it. note(k) inside hang(), right after mapCase38(); to(k) in chest() gives both as the chest sees them, for the option rings of overShoulder(): [front, rear]. bow, chest: as in his bones; posed() needs none.
 */
export const caseRings = ({ bow = 0, chest = 0 } = {}) => { const turn = new Matrix4().makeRotationFromEuler(new Euler(bow, -chest, 0, 'YXZ')); let R; return { note(k) { R = [-10.6, 10.6].map(x => new Vector3(x, 6.2, 2.2).applyMatrix4(k.m)) }, to(k) { const M = k.m.clone().multiply(turn).invert(); return R.map(v => v.clone().applyMatrix4(M).toArray()) } } }
/** Lets a strap L, a list of [point, the way it faces] for ribbon(), run on at both ends through the air to two rings, and draws the snap hooks there. w: how wide it is in centimetres. */
export const hooked = (k, L, rings, { w = 2.8, steel = 'metal' } = {}) => {
  const ends = rings.map((R, j) => { const [p, o] = L[j ? L.length - 1 : 0], up = unit(sub(p, R)), a = R.map((x, i) => x + up[i] * 4.4 * CM); return { R, up, o, free: [0, 1, 2, 3].map(i => [a.map((x, q) => lerp(x, p[q], i / 4)), o]) } })
  for (const { R, up, o } of ends) put(k, R, up, () => cm(k, () => { k.tube([[0, 5, 0], [0, 2.4, 0], [1.0, 1.3, 0], [1.0, -.3, 0], [0, -1.2, 0], [-.9, -.4, 0], [-.8, 1.0, 0]], .42, { m: steel, n: 6, step: 1.5 }); k.at(0, 4.6, 0, () => k.box(w + .7, 1.5, 1.2, { m: steel, b: .2 })) }), o)
  return [...ends[0].free, ...L, ...ends[1].free.reverse()]
}
/** A strap in one piece from the hip over the opposite shoulder and across the back, for a map case or a bag. flip: from his right hip over the left shoulder. rings: where it hooks in, from caseRings(); without them it ends at the belt. */
export const overShoulder = (k, S, { m = 'trim', w = 2.8, d = 1.1, flip = false, rings } = {}) => {
  const f = flip ? -1 : 1, P = [[-.02, 1.12], [.3, .78], [.78, .24], [1.36, -.34], [1.86, -.86], [2.2, -1.3], [2.2, -1.75], [1.8, -2.45], [1.2, -PI], [.5, -3.78], [-.02, -4.12]].map(([y, v]) => [y, v * f]); if (!rings) return strap(k, S, P, w, { m, h: .45, d, seg: 3 })
  const C = new CatmullRomCurve3(P.map(([y, v]) => new Vector3(y, v, 0)), false, 'catmullrom', .5), L = Array.from({ length: 41 }, (_, i) => { const { x, y } = C.getPoint(i / 40), u = S.to(x); return x > .44 && [S(u, y, d * CM), S.normal(u, y)] }).filter(Boolean); ribbon(k, hooked(k, L, rings, { w }), w * CM, .45 * CM, { m, under: true })
}
/** The whistle of the platoon leader: its cord from the strap on the shoulder into the breast, on his left. */
const whistle = (k, S, { m = 'trim' } = {}) => { strap(k, S, [[2.16, 1.45], [1.9, 1.16], [1.6, 1.0], [1.36, .98]], .7, { m, h: .5, d: .5, seg: 3 }); hang(k, S, 1.36, .98, () => { k.at(0, -1.6, 1, () => k.lathe([[0, -2.5], [.9, -2.4], [1.0, 1.6], [0, 1.9]], { n: 8, m: 'metal' })) }, { off: .3 }) }

/**
 * The board for the map, in centimetres: a thin plate of plywood that lies with its face to +Y, its upper end to +Z, a sheet of map under a clip: brown lines of height, green woods, a river, roads, a village in black, the thin lines of the grid.
 * sheet: [slot, tone] of the paper as in toned(), hill, wood, water, road: the slots of what is printed on it.
 */
export const mapBoard = (k, { m = 'frame', sheet = ['trim', 'light'], clip = 'metal', w = 27, l = 36, hill = 'frame', wood = 'rubber', water = 'metal', road = 'glass' } = {}) => {
  k.box(w, .8, l, { m, b: .15 }); k.at(0, .9, l / 2 - 1.2, () => { k.box(9, .9, 2.6, { m: clip, b: .3 }); k.at(0, .8, .6, () => k.box(5, 1.2, 1, { m: clip, b: .3 })) })
  // seen from above: x runs to the right of the reader, y up the sheet
  const F = flatWork(k, (x, y, d) => ({ p: [-x, .42 + d * .5, y], n: [0, 1, 0] }), 93), a = w / 2 - 1.2, c = l / 2 - 2, top = c - 1; toned(k, { [sheet[0]]: sheet }, () => F.area([[-a, top], [a, top], [a, -c], [-a, -c]], sheet[0], .1, { size: 9 }))
  // a closed line around a hill: its middle, how wide and high it is, how it bulges
  const round = (x, y, rx, ry, f, n = 18) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI, r = 1 + .13 * Math.sin(2 * t + f) + .09 * Math.sin(3 * t - f * 2); return [clamp(x + Math.cos(t) * rx * r, -a + .2, a - .2), clamp(y + Math.sin(t) * ry * r, -c + .2, top - .2)] }), ring = P => [...P, P[0]]
  toned(k, { [wood]: [wood, 'light'] }, () => { F.area(round(5.6, 8.6, 3.6, 2.9, 1, 14), wood, .14); F.area(round(-6.4, -10.2, 3.2, 3.6, 2.4, 14), wood, .14) })
  for (const x of [-a * .5, 0, a * .5]) F.stroke([[x, top - .2], [x, -c + .2]], .07, 'ink', .2); for (const y of [-10.4, -4.8, .8, 6.4, 12]) F.stroke([[-a + .2, y], [a - .2, y]], .07, 'ink', .2)
  for (const e of [1, .72, .46, .22]) { F.stroke(ring(round(4.6, 7.4, 6 * e, 5.6 * e, 1.2)), .17, hill, .24); F.stroke(ring(round(-5.8, -8.8, 5.2 * e, 6 * e, 2.6)), .17, hill, .24) } for (const e of [1, .6, .25]) F.stroke(ring(round(6.4, -11, 4.2 * e, 3.6 * e, .4, 14)), .17, hill, .24)
  F.stroke([[-a + .2, 9.4], [-8.6, 7.6], [-7.4, 4.6], [-4.6, 3.6], [-2.6, .6], [.4, -.6], [2, -3.4], [5.4, -4], [7.8, -2.2], [a - .2, -3]], .75, water, .3); F.stroke([[-3.4, top - .2], [-3.9, 9], [-3, 6.4], [-4.6, 3.6]], .28, water, .3)
  F.stroke([[-a + .2, .2], [-7, -.6], [-3.2, -2.2], [.2, -6.4], [.8, -11], [2.2, -c + .2]], .36, road, .36); F.stroke([[-3.2, -2.2], [-1.4, 1.4], [-.4, 5.6], [-1.6, top - .2]], .3, road, .36)
  for (const [x, y, p, q] of [[-4.3, -1, .8, .5], [-3.1, -.9, .5, .8], [-2.3, -2.9, .9, .5], [-3.9, -2.9, .5, .7], [-1.5, -1.5, .6, .5], [-5.4, -1.9, .7, .5], [1.4, -8.2, .6, .5]]) F.area([[x - p / 2, y - q / 2], [x + p / 2, y - q / 2], [x + p / 2, y + q / 2], [x - p / 2, y + q / 2]], 'ink', .4)
}
/** A pencil held like one: its point at 0, along +Z. */
export const pencil = (k, { m = 'glass', l = 16 } = {}) => k.lathe([[0, 0], [.4, 1.6], [.4, l], [0, l + .1]], { axis: 'z', n: 6, m })
/**
 * A long gun g that hangs behind his right shoulder with nobody's hand on it, on the trunk S. at: where its own zero is, rot: how it is turned, ends: the two places of its sling in its own centimetres, path: how the sling, in one piece, lies on the coat between them as [y, v, how far off]: over the shoulder, down before the arm, through under the armpit and back to the butt.
 */
export const shouldered = (k, S, g, { at: O = [-1.26, .1, -.98], rot = [-PI / 2 + .1, 1.05, -PI / 2 - 1.05], ends = [[2, -1.6, 35], [2.2, -8.4, -27.6]], path = [[2.2, -2.2, .1], [2.3, -1.62, .1], [2.12, -1.06, .1], [1.72, -.82, .07], [1.32, -.86, .06], [1.0, -1.08, .06], [.78, -1.44, .06], [.56, -1.86, .07], [.34, -2.2, .1]], m = 'trim', w = 2.8, gun = {} } = {}) => {
  const q = new Euler(...rot, 'YXZ'), way = p => new Vector3(...p).multiplyScalar(CM).applyEuler(q).toArray().map((x, i) => x + O[i]); k.at(...O, () => cm(k, () => g.draw(k, { ...gun, strap: null })), rot)
  const on = path.map(([y, v, d]) => { const u = S.to(y), n = S.normal(u, v); return [S(u, v).map((x, i) => x + n[i] * d), n] }), P = [way(ends[0]), ...on.map(p => p[0]), way(ends[1])], N = [on[0][1], ...on.map(p => p[1]), on[on.length - 1][1]], n = (P.length - 1) * 3
  ribbon(k, Array.from({ length: n + 1 }, (_, i) => [bend(P, i / n), unit(bend(N, i / n))]), w * CM, .45 * CM, { m, under: true })
}
const bend = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)) }

// ================================================================ clothes
/** The folds of a thick, wide jacket: broad and soft, no narrower than the net of the cloth, or they come out as dark stars. */
const LOOSE = [[1.42, 1.3, .9, .5, .05, .2], [1.42, -1.3, .9, -.5, .05, .2], [.66, 1.3, 1.1, -.3, .045, .2], [.6, -1.3, 1.1, .3, .045, .2], [.26, .85, .9, -.1, .05, .16, .7], [.24, -.9, .9, .1, .05, .16, .7], [.28, 2.35, 1.0, -.16, .05, .18, .7], [.3, -2.35, 1.0, .16, .05, .18, .7]]
/**
 * The short coat of 1943 for the cold, the mackinaw: thick olive cotton over a woollen lining, down to the middle of the thigh, a broad collar and lapels open over shirt and tie, two rows of large brown buttons, of which six show (the edge at his right), a wide, narrow flap over the slit of each hip pocket, a tab with two buttons at each cuff, a seam down the back, nothing on the shoulders. It has no belt of its own: the web belt draws it in.
 * m: cloth, shirt, tie: slots, stud: buttons, patchOn(k, S): the badge of the left arm.
 */
export const mackinaw = ({ m = 'main', shirt = 'panel', tie = 'trim', stud = 'frame', long = 2.05, fat = .07, patchOn = null } = {}) => {
  const A = coats.smock({ m, fat }), rows = trunk(fat).map(r => { const y = -r[0], d = y > .15 && y < .7 ? .04 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] })
  return {
    upper(k, a, s) { const S = A.upper(k, a, s); if (s > 0) patchOn?.(k, S); return S },
    fore(k, b, s) { const S = A.fore(k, b, s), y = -b + .42; elbow(k, S, s, m); flat(k, S, [[y + .13, -.6], [y + .13, -1.8], [y + .07, -2.0], [y - .07, -2.0], [y - .13, -1.8], [y - .13, -.6]], { m, h: .035 }); for (const v of [-1.72, -1.05]) button(k, S, y, v, { m: stud, r: 1.0, d: .035 }); return S },
    torso(k) {
      const S = cloth(k, rows, { m, n: 26, seg: 2, id: 65, open: true, folds: LOOSE })
      shirtTie(k, S, { shirt, tie, to: 1.36, w: .5 })
      // the lapels: his left one runs over to his right edge
      flat(k, S, [[1.36, .08], [1.62, -.26], [2.02, -.4], [2.2, -.38], [1.98, -.8], [1.86, -.7], [1.74, -.96], [1.4, -.5]], { m, h: .055, size: .22 }); flat(k, S, [[1.27, -.5], [1.36, -.2], [1.6, .2], [2.02, .4], [2.2, .38], [1.98, .8], [1.86, .7], [1.74, .96], [1.38, .36]], { m, h: .075, size: .22 })
      foldCollar(k, S, [[2.1, .4], [2.24, .6], [2.36, .86], [2.54, 1.4], [2.64, 2.2], [2.66, PI]], [[1.84, .82], [1.96, 1.06], [2.07, 1.2], [2.2, 1.6], [2.22, 2.2], [2.22, PI]], { m, off: .07, h: .045 })
      pen(k, S, [[1.27, -.5], [.6, -.53], [0, -.54]], .034, { even: true, d: .02 }); seam(k, S, [[1.24, -.47], [.6, -.5], [0, -.51]], .012); for (const y of [1.12, .4]) for (const v of [.42, -.42]) button(k, S, y, v, { m: stud, r: 1.45, d: .02 })
      pen(k, S, [[2.1, PI], [1.1, PI], [0, PI]], .017, { even: true }); return S
    },
    pelvis: k => { const w = .92 + fat, f = .67 + fat, b = .57 + fat; return cloth(k, [[-.1, .02, w, f, b, 2.3], [.22, .02, w, f, b, 2.3]], { m, n: 18, id: 65 }) },
    // from under the belt down: each half swings with its leg, his left one laps over the right one
    tail(k) {
      const right = k.m.determinant() < 0, A = right ? -.62 : -.5, Z = PI + .06, u0 = .12
      const at = (p, v, d = 0) => { const q = (v - A) / (Z - A), e = lerp(1, .72, Math.min(1, p * 1.3)), sq = x => Math.sign(x) * Math.abs(x) ** e, s = sq(Math.sin(v)), c = sq(Math.cos(v)), grow = clamp((p - .03) / .2, 0, 1), W = lerp(.92, 1.09, grow) + fat, r = 1 + p * .1 + (.022 * Math.sin(v * 6 + .6) + .014 * Math.sin(v * 11)) * p ** .6; d -= right ? .07 * clamp(1 - q * 4, 0, 1) + .08 * clamp(q * 6 - 5, 0, 1) : 0; return [s * (W * r + d), -u0 - p * (long - u0), .02 + (c > 0 ? c * lerp(.74, .85, grow) : c * lerp(.66, .84, grow)) * r + (c > 0 ? .34 * Math.sin(Math.min(1, p * 1.1) * PI / 2) * c ** .6 : 0) + d * c] }
      const S = Object.assign((p, v, d = 0) => at(p, v, d), { n: 1, to: y => (-y - u0) / (long - u0), normal(p, v) { const e = .02, a = sub(at(p, v + e), at(p, v - e)), b = sub(at(p + e, v), at(p - e, v)); return unit(cross(b, a)) } }), on = (p, q, d) => at(p, lerp(A, Z, q), d)
      surf(k, (p, q) => on(p, q), { m, ps: 6, qs: 20, id: 65 }); surf(k, (p, q) => on(p, q, -.05), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => on(1, q, -.05 * p), { m, ps: 1, qs: 20, id: 65 }); for (const q of [0, 1]) surf(k, (p, r) => on(p, q, -.05 * r), { m, ps: 6, qs: 1, turn: q === 1, id: 65 })
      flat(k, S, [[-.4, .62], [-.4, 1.6], [-.76, 1.62], [-.78, 1.58], [-.78, .64], [-.76, .6]], { m, h: .045 }); seam(k, S, [[-.35, .6], [-.35, 1.64]], .014); seam(k, S, [[-.72, .64], [-.72, 1.58]], .01, { d: .05 }); if (right) { button(k, S, -.72, .4, { m: stud, r: 1.45, d: .09 }); return }
      pen(k, S, [[-.2, -.485], [-1, -.485], [-long + .01, -.485]], .034, { even: true, d: .012 }); seam(k, S, [[-.2, -.44], [-1, -.44], [-long + .03, -.44]], .012); button(k, S, -.72, .4, { m: stud, r: 1.45, d: .02 }); pen(k, S, [[-.2, PI], [-1, PI], [-long + .01, PI]], .017, { even: true, d: .025, seg: 6 })
    },
  }
}
/** The combat boots of 1943: rough leather below, above it a smooth cuff that shuts with two straps and buckles at the outer side. y: their upper end, from the knee. For trousers({ wear: buckleBoots() }). */
export const buckleBoots = ({ m = 'frame', cuff = m, y = 1.5, lace = 'ink' } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .16, 0, .33, .35, .38, 2], [y, 0, .35, .37, .4, 2], [y + .3, .0, .325, .345, .385, 2], [b - .36, .01, .3, .33, .36, 2], [b - .12, .02, .27, .29, .3, 2], [b, .02, .2, .22, .22, 2]], { m, n: 16, seg: 1.6, id: 74, folds: [[-b + .3, PI, 1.2, .08, .02, .07, .5]] }), e = -y - .56
  flat(k, S, Array.from({ length: 13 }, (_, i) => [-y + .02, -PI + i / 12 * 2 * PI]).concat(Array.from({ length: 13 }, (_, i) => [e, PI - i / 12 * 2 * PI])), { m: cuff, h: .03, size: .3 }); pen(k, S, [[-y, .72], [e, .72]], .02, { even: true, d: .035 })
  for (const h of [-y - .14, -y - .38]) { strap(k, S, [[h, .74], [h, 1.4], [h, 2.3]], 2.1, { m: cuff, h: .35, d: .5, seg: 3 }); lay(k, S, h, 1.36, () => { for (const x of [-1.2, 1.2]) k.at(x, 0, .3, () => k.box(.5, 3, .6, { m: 'metal', b: 0 })); for (const q of [-1.3, 1.3]) k.at(0, q, .3, () => k.box(2.6, .5, .6, { m: 'metal', b: 0 })) }, { off: .8 }) }
  k.one(() => { for (let i = 0; i < 4; i++) { const h = e - .06 - i * .085; pen(k, S, [[h, -.3], [h - .03, 0], [h, .3]], .032, { m: lace, even: true, seg: 1, d: .03 }) } })
}, { foot: k => ankle(k, { m, id: 74 }), boots: { shaft: 0, id: 74 } })
/** The red lozenge of the 5th Infantry Division, plain red cloth. */
export const redDiamond = (k, S, { red = 'glass', y = -.3, v = -PI / 2 } = {}) => sewn(k, S, y, v).area([[0, 4], [2.6, 0], [0, -4], [-2.6, 0]], red, .12)

/**
 * The garrison cap of an officer: it folds flat; its crown is highest a little before the middle and falls in a curve to the back, its front stands steep; the turned-up sides cross in front, the left one over the right one, their edges bound with a twisted cord of gold and black; the rank on his left side in front, badge(k) in centimetres.
 * pipe: the two slots of the cord, null for none. side: how far it leans to his right. Draw it after the face.
 */
export const garrisonCap = (k, { m = 'rubber', pipe = ['trim', 'ink'], badge = null, side = .12, id = 72 } = {}) => cm(k, () => {
  // how high the crown is at c: 1 the front, -1 the back
  const crest = c => { const L = [[-1, 6.3], [-.86, 8.3], [-.55, 9.9], [-.1, 10.8], [.35, 11.0], [.75, 10.3], [.93, 9.2], [1, 7.9]]; let i = 0; while (i < L.length - 2 && c > L[i + 1][0]) i++; const [a, b] = [L[i], L[i + 1]], t = clamp((c - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], t) }
  const C = Math.cos(side), D = Math.sin(side), far = headRay(k, 14), P = (y0, q, d) => {
    const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), p = Math.min(1, y0 / crest(c)), x = s * (lerp(8.5, .5, p ** 2.4) + d * (1 - .6 * p)), y = y0 - .9 * (1 - c) * (1 - p), z = c * (lerp(10.5, 9.7, p) + d), Q = [x * C - y * D + .5, 17.4 + x * D + y * C, -2 + z]
    const o = [0, Q[1], -2.2], r = Math.hypot(Q[0], Q[2] + 2.2), v = [Q[0] / r, 0, (Q[2] + 2.2) / r], l = Math.max(r, Q[1] < 25.4 ? far(o, v) + .5 + d : 0); return [v[0] * l, Q[1], o[2] + v[2] * l]
  }
  // the sides that are turned up: behind they are as high as the crown, in front they run down to where they cross
  const e = q => Math.min(q, 1 - q), T = q => crest(Math.cos(q * 2 * PI)), top = q => lerp(6.5, 5.9, clamp((e(q) - .3) * 5, 0, 1)) - 2.5 * clamp(1 - e(q) / .085, 0, 1) ** 1.3, F = (p, q, d = 0) => P(p * top(q), q, .5 + .15 * Math.sin(p * PI) + d), out = (p, q) => { const A = F(p, q), a = sub(F(p, q + .01), F(p, q - .01)), b = sub(F(Math.min(1, p + .05), q), F(Math.min(1, p + .05) - .05, q)); return [A, unit(cross(a, b))] }
  surf(k, (p, q) => P(p * T(q), q, 0), { m, ps: [0, .4, .52, .64, .76, .87, .94, 1], qs: 36, id, turn: true }); surf(k, (p, q) => F(p, q), { m, ps: 4, qs: 40, id: id + 1, turn: true })
  surf(k, (p, q) => { const a = F(1, q), b = P(top(q), q, 0); return a.map((x, i) => lerp(x, b[i], p)) }, { m, ps: 1, qs: 40, id: id + 1, turn: true }); surf(k, (p, q) => { const a = F(0, q); return [a[0] * (1 - .12 * p), a[1] + .4 * p, -2.2 + (a[2] + 2.2) * (1 - .12 * p)] }, { m: 'ink', ps: 1, qs: 30 })
  const fold = (p, q) => { const a = P(T(q / 2), q / 2, 0), b = P(T(q / 2), 1 - q / 2, 0); return a.map((x, i) => lerp(x, b[i], p) - (i === 1 ? .4 * Math.sin(p * PI) : 0)) }; surf(k, fold, { m, ps: 2, qs: 18, id, turn: true }); surf(k, fold, { m, ps: 2, qs: 18, id })
  // the cord: four sides, and the two colours wind around it
  if (pipe) k.one(() => {
    k.lathe([[0, 0], [0, 0]], { m: pipe[0] }); const slots = pipe.map(x => SLOTS.indexOf(x)), cord = (at, n) => { const A = Array.from({ length: n + 1 }, (_, i) => at(i / n)), R = A.map((p, i) => { const t = unit(sub(A[Math.min(n, i + 1)], A[Math.max(0, i - 1)])), u = unit(cross(t, [0, 1, 0])), w = cross(u, t); return [0, 1, 2, 3].map(j => { const c = Math.cos(j * PI / 2), s = Math.sin(j * PI / 2), o = u.map((x, h) => x * c + w[h] * s); return [p.map((x, h) => x + o[h] * .36), o] }) })
      for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const g = (j + 1) % 4, [a, b, c, d] = [R[i][j], R[i][g], R[i + 1][g], R[i + 1][j]]; k.s = slots[(i + j) % 4 < 2 ? 0 : 1]; k.quad(a[0], b[0], c[0], d[0], [a[1], b[1], c[1], d[1]]) } }
    cord(t => F(1, t * .999, .12), 84); cord(t => { const L = [[1, .002], [.78, -.035], [.5, -.075], [.24, -.11], [.03, -.135]], i = Math.min(3, Math.floor(t * 4)), f = t * 4 - i; return F(lerp(L[i][0], L[i + 1][0], f), lerp(L[i][1], L[i + 1][1], f), .12) }, 16)
  })
  if (badge) { const [p, n] = out(.5, .088), x = unit(cross([0, 1, 0], n)), y = cross(n, x), e3 = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...n))); k.at(...p.map((v, i) => v + n[i] * .15), () => badge(k), [e3.x, e3.y, e3.z]) }
})
/**
 * The winter combat jacket, the "tanker's jacket", second pattern: tan cotton over a woollen lining, collar, cuffs and waistband knitted, a zipper in front, a slanting slit for each hand, a pleat behind each arm. open: how far up the zipper is shut (2.2: closed to the chin); neck(k, S): what is seen in it. hip: how much wider it is below the belt, over thick trousers.
 * m: cloth, knit: the knitted parts, zip: its metal, patchOn(k, S): the badge of the left arm.
 */
export const tankJacket = ({ m = 'main', knit = 'rubber', zip = 'metal', open = 1.5, neck = null, fat = .06, hip = 0, patchOn = null } = {}) => {
  const A = coats.feldbluse({ m }), rows = trunk(fat).map(r => { const y = -r[0], d = y > .1 && y < .7 ? .05 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] }), shut = open > 2
  const ribs = (k, S, y0, y1, n, d = .012) => { for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 * PI; if (Math.min(v, 2 * PI - v) > .28) pen(k, S, [[y0, v], [y1, v]], .009, { even: true, seg: 2, d }) } }
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent); elbow(k, S, s, m); const K = cloth(k, [[b - .36, 0, .315, .32, .32], [b - .33, 0, .3, .3, .3], [b - .04, 0, .27, .27, .27], [b + .05, 0, .255, .255, .255], [b + .07, 0, .2, .2, .2]], { m: knit, n: 18, seg: 1 }); for (let i = 0; i < 16; i++) pen(k, K, [[-b + .31, i / 16 * 2 * PI], [-b - .03, i / 16 * 2 * PI]], .009, { even: true, seg: 1 }); return S },
    torso(k) {
      const S = cloth(k, rows, { m, n: 26, seg: 2, id: 65, open: true, folds: LOOSE })
      if (shut) foldCollar(k, S, [[2.36, .05], [2.42, .5], [2.5, 1.1], [2.6, 2.0], [2.66, PI]], [[2.08, .04], [2.12, .5], [2.18, 1.1], [2.28, 2.0], [2.32, PI]], { m: knit, off: .01, h: .04 })
      else {
        // open: the knitted collar stands around the neck, its two ends apart; below it the edges of the front with their zipper
        neck?.(k, S); k.mirror(() => { const e = [[open, .0], [lerp(open, 2.1, .5), .2], [2.1, .4]]; flat(k, S, [...e, [2.12, .56], [lerp(open, 2.1, .5), .34], [open - .14, .07]], { m, h: .045, size: .22 }); strap(k, S, e, .7, { m: zip, h: .12, d: .9, seg: 3, id: 65 }) })
        foldCollar(k, S, [[2.14, .44], [2.31, .6], [2.43, .95], [2.53, 1.5], [2.6, 2.2], [2.63, PI]], [[1.98, .5], [2.02, .68], [2.08, .98], [2.2, 1.5], [2.28, 2.2], [2.31, PI]], { m: knit, off: .035, h: .045, ribs: 34 })
      }
      const z = shut ? 2.2 : open; strap(k, S, [[z, 0], [z * .5, 0], [0, 0]], .8, { m: zip, h: .15, d: .05, seg: 4, id: 65 }); k.mirror(() => pen(k, S, [[z, .1], [z * .5, .1], [0, .1]], .012, { even: true })); lay(k, S, z - .03, 0, () => { k.box(1.4, 1.8, .8, { m: zip, b: .2 }); k.at(0, -2, .1, () => k.box(.7, 2.4, .4, { m: zip, b: .1 })) }, { off: .5 })
      k.mirror(() => { flat(k, S, [[.96, .58], [.99, .69], [.24, 1.06], [.2, .93]], { m, h: .045, size: .1 }); pen(k, S, [[2.2, 1.2], [1.95, .98], [1.5, .9]], .014, { even: true }); pen(k, S, [[1.85, 2.2], [1.2, 2.42], [.42, 2.5]], .017, { even: true }) }); return S
    },
    pelvis(k) {
      const w = .93 + fat + hip, f = .68 + fat + hip, b = .59 + fat + hip, S = cloth(k, [[-.1, .02, w - hip, f - hip, b - hip, 2.3], [.08, .02, w + .08, f + .05, b + .12, 2.3], [.24, .02, w + .13, f + .08, b + .2, 2.3], [.34, .02, w + .08, f + .04, b + .18, 2.3]], { m, n: 26, seg: 2, id: 65 }), K = cloth(k, [[.3, .02, w + .07, f + .03, b + .17, 2.3], [.36, .02, w + .08, f + .035, b + .18, 2.3], [.66, .02, w + .11, f + .05, b + .2, 2.4], [.7, .02, w + .03, f - .02, b + .1, 2.4]], { m: knit, n: 26, seg: 2, id: 66 })
      ribs(k, K, -.36, -.66, 44); flat(k, K, [[-.3, -.2], [-.3, .2], [-.68, .2], [-.68, -.2]], { m, h: .03 }); for (const [Q, a, c] of [[S, -.1, -.32], [K, -.32, -.68]]) { strap(k, Q, [[a, 0], [(a + c) / 2, 0], [c, 0]], .8, { m: zip, h: .15, d: Q === K ? .7 : .05, seg: 2, id: 65 }); k.mirror(() => pen(k, Q, [[a, .1], [c, .1]], .012, { even: true, d: Q === K ? .035 : 0 })) } return S
    },
  }
}

// The first lieutenant who leads a rifle platoon of the 79th Infantry Division, near Cherbourg, June 1944: he reports by hand radio, the long olive box held to his left ear, and looks along his line; the Thompson hangs in his right hand. One upright silver bar on the front of the bare helmet and a white one behind, a bar on each shoulder, the light field jacket, brown wool trousers, canvas leggings. No pack of a rifleman: field glasses, a map case on its strap at the left hip, the pistol at the right, the case with long magazines, the small field bag on his back. On the left sleeve the blue shield with the cross of Lorraine.
const EAR = turned([.13, .8, -.56], [-.93, 0, -.32]), LEADS = { bow: .05, chest: .12 }, CASE = caseRings(LEADS)
models['us-inf-officer-lieutenant'] = {
  family: 'us-officers', real: true,
  paint: { main: '#97936b', panel: '#6b5837', trim: '#ab9a6a', frame: '#613f2b', metal: '#43474a', rubber: '#50543a', glow: '#eceeec', accent: '#d9a581', ink: '#15120f', glass: '#2b4796' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.42, -.4, .62], rot: [.62, .1, 0], right: [-.5, -.2, -1], free: true }, bones: { foot: [.66, .9, -.7], waist: 6.0, hip: [.54, 5.12], ...LEADS }, look: -.1,
    gun: guns.thompson, gunOptions: { strap: null }, left: { at: EAR.at([.58, 2.97, .22], [0, 8.4, 7.3]), rot: EAR.rot, draw: k => cm(k, () => radio536.draw(k)), grip: { ...radio536.grip, at: radio536.grip.at.map(x => x * CM), pole: [1, -.75, -.1] }, swing: .02 },
    coat: fieldJacket41({ patchOn: lorraine }), legs: woolTrousers(),
    head(k) { fieldFace(k, { who: 'c', stubble: .6 }); helmetM1(k, { strap: 'back', dress: officerHelmet(1) }) },
    belt(k, S) { pistolBelt(k, S); holster(k, S, { at: -.24 }); smgCase(k, S, { m: 'trim', at: .1 }); firstAid(k, S, { at: -.1 }); canteen(k, S, { at: -.4 }); hang(k, S, BELT - .1, around(S, BELT, .27), () => { mapCase38(k); CASE.note(k) }, { off: 2.4 }) },
    chest(k, S) { suspenders(k, S); overShoulder(k, S, { rings: CASE.to(k) }); whistle(k, S); glassesOn(k, S, { y: 1.35 }); onShoulders(k, S, q => bars(q)); onCollar(k, S, q => bars(q, { s: .85 }), q => crossedRifles(q)) },
    back: (k, S) => hang(k, S, 1.6, PI, () => fieldBag(k), { off: 1.6 }),
  }),
}

// The captain who leads a rifle company of the 5th Infantry Division, by the Sauer in Luxembourg, January 1945: he lays the map against the ground, the board in his left hand, a grease pencil in his right, his eyes on the slope before him. The short winter coat with its broad collar, open over wool shirt and khaki tie, two joined silver bars on each shoulder and on the front of the helmet, a white bar behind, wool trousers in the combat boots with two buckles. A pistol belt and nothing to spare on it: the pistol at the right, two magazines and the bandage at the left; field glasses on the breast, the carbine on his right shoulder with the muzzle up. On the left sleeve the plain red lozenge.
const BOARD = turned([-.1, .95, -.3], [.05, .2, .95]), PENCIL = turned([-.7, .7, 0], [-.4, .8, -.5])
models['us-inf-officer-captain'] = {
  family: 'us-officers', real: true,
  paint: { main: '#7f7c57', panel: '#6a5638', trim: '#aa9b6e', frame: '#5b3b28', metal: '#43474a', rubber: '#4d5139', glow: '#eceeec', accent: '#d4a07c', ink: '#15120f', glass: '#a42d23' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: PENCIL.at([.4, .9, 2.2], [0, 0, -7]), rot: PENCIL.rot, right: [-.6, -1, -.8], palm: [0, 1, 0], free: true }, bones: { ...STAND, foot: [.62, .36, -.4], hip: [.54, 5.36], waist: 6.26, bow: .02, chest: .02 }, look: .16,
    gun: { len: 16, grip: { at: [0, 0, 7], bar: [0, 0, 1], thick: .8 }, grip2: { thick: 3 }, muzzle: 0, trigger: false, draw: k => pencil(k) },
    left: { at: [.5, .78, 2.06], rot: BOARD.rot, draw: k => cm(k, () => mapBoard(k, { w: 25 })), grip: { at: [11.8 * CM, -2.2 * CM, -10 * CM], bar: [.35, 0, 1], back: [.3, -1, 0], thick: 2.6, pole: [1, -1, -.1] }, swing: .01 },
    coat: mackinaw({ patchOn: redDiamond }), legs: trousers({ fat: .02, to: 1.44, puff: .08, boots: { m: 'frame', lace: 'ink' }, wear: buckleBoots() }),
    head(k) { fieldFace(k, { who: 'd', stubble: .3, beard: 'moustache', tired: 1 }); helmetM1(k, { strap: 'back', dress: officerHelmet(2) }) },
    belt(k, S) { pistolBelt(k, S); holster(k, S, { at: -.24 }); firstAid(k, S, { at: .24 }); pistolPouch(k, S, { at: .1 }) },
    chest(k, S) { shouldered(k, S, guns.carbine); glassesOn(k, S, { y: 1.3 }); onShoulders(k, S, q => bars(q, { n: 2 }), { d: .02 }) },
    more: stance({ left: [.62, .3, .3], right: [.6, -.36, .36] }),
  }),
}

// The major who commands a battalion of the 1st Infantry Division, at the edge of Aachen, October 1944: he has just taken the field glasses from his eyes and looks over the houses, his left fist on his hip. The garrison cap of an officer with its gold and black edges, the gold oak leaf on its left side in front and on each shoulder; the short tan winter jacket of the tank troops with knitted collar, cuffs and waistband, open over the dark shirt and the khaki tie; the greyish pink trousers of the service dress, russet shoes. On the web belt only the pistol and two magazines. On the left sleeve the red 1 on its olive shield.
const SEEN = turned([.36, .5, -.79], [0, 1, .3]), EYES = [-.12, 1.72, 1.5], lug = x => SEEN.at(EYES, [-x, 3.4, -1.6])
models['us-inf-officer-major'] = {
  family: 'us-officers', real: true,
  paint: { main: '#a8976b', panel: '#9c8778', trim: '#d09a1c', frame: '#5c3826', metal: '#43474a', rubber: '#545035', glow: '#eceeec', accent: '#d6a17e', ink: '#15120f', glass: '#ae2a20' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: SEEN.at(EYES, [3.9, 7.4, .3]), rot: SEEN.rot, right: [-1, -.8, -.5], palm: [-1, 0, .8], free: true }, bones: { ...STAND, foot: [.66, .5, -.5], hip: [.54, 5.34], waist: 6.24, bow: 0, chest: .1 }, look: -.24,
    gun: { len: 12, grip: { at: [-3.9, -7.4, -.3], bar: [0, 1, 0], thick: 4.4 }, grip2: { thick: 1.6 }, muzzle: 0, trigger: false, draw: k => glasses(k) },
    left: { at: [1.27, -.22, .2], rot: [0, 0, 0], grip: { at: [0, 0, 0], bar: [-1, 1, 1], back: [1, 0, 1], thick: 1.6, pole: [1, 0, -.6] }, swing: .01 },
    coat: tankJacket({ patchOn: bigRedOne, neck: (k, S) => toned(k, { glow: ['main', 'light'] }, () => shirtTie(k, S, { shirt: 'rubber', tie: 'glow', to: 1.42, w: .46 })) }), legs: looseTrousers({ m: 'panel', fat: .02, fly: false }),
    head(k) { fieldFace(k, { who: 'b', stubble: .15, tired: .9 }); garrisonCap(k, { badge: q => oakLeaf(q, { s: 1.1 }) }) },
    // trim is his gold: the webbing has the colour of the jacket
    belt(k, S) { const m = 'main'; pistolBelt(k, S, { m }); holster(k, S, { at: -.24 }); pistolPouch(k, S, { m, at: .12 }) },
    chest(k, S) { onShoulders(k, S, q => oakLeaf(q), { d: .01 }); for (const [g, f] of [[-5.4, -1], [5.4, 1]]) { const e = lug(g), P = [e, [lerp(e[0], .56 * f, .5), 1.98, 1.08], [.56 * f, 2.22, .68], [.6 * f, 2.4, .3], [.52 * f, 2.62, -.2], [.2 * f, 2.72, -.5], [0, 2.73, -.54]], N = 18; ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const p = bend(P, i / N); return [p, unit([p[0] + .01 * f, .5, p[2] + .1])] }), 1.1 * CM, .35 * CM, { m: 'frame' }) } },
    more: stance({ left: [.6, .26, .3], right: [.68, -.22, .44], tilt: .02 }),
  }),
}
