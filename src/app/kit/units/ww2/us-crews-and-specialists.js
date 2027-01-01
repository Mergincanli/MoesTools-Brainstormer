// US crews and specialists: the aid man of a rifle company, the crewman of a tank and the forward observer of the artillery. Also the bags of the aid man with their yoke, the red cross for helmet and arm, the dressing; the tank helmet with its goggles, the bib overall and the pistol under the arm; the field telephone in its leather case with handset and wire, for whoever wears or uses them.
// Colours as in us-dress.js: main the jacket, trim webbing, metal steel, rubber the helmet, accent skin, ink. The aid man has frame for wool, leather and hair together and panel for the red of the cross; glass is his white.
import { BELT, CM, STAND, around, cloth, cm, dyed, hang, lay, patch, pen, ribbon, round, sack, shell, soldier, strap, surf, trunk } from './people.js'
import { Euler, Matrix4, Vector3 } from 'three'
import { limb } from '../../beasts.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { canteen, fieldFace, fieldJacket41, firstAid, flat, helmetM1, holster, ivy, painted, pistolBelt, pistolPouch, seam, sewn, toned, woolTrousers } from './us-dress.js'
import { greaseGun } from './us-engineers.js'
import { bars, caseRings, glasses, mapBoard, mapCase38, onShoulders, overShoulder, pencil, tankJacket } from './us-officers.js'
import { highNeck, posed } from './us-mortar.js'
import { looseTrousers } from './us-riflemen.js'
import { goggles44, neckScarf } from './us-scouts.js'
import { stance } from './uk-dress.js'
import { M, put, real } from './rolling.js'
import { spare } from './de-grw-34.js'
import { inCm } from './de-mg-team.js'

export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** A flat plate in centimetres seen from the front: corners [x, y], from z on, h thick. */
const plate = (k, pts, z, h, m, b = .15) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A box in centimetres whose back lies on z. */
const box = (k, x, y, z, w, h, l, m, b = .15, rot) => k.at(x, y, z + l / 2, () => k.box(w, h, l, { m, b }), rot)
const snap = (k, x, y, z, m = 'metal', r = .9) => k.at(x, y, z, () => k.lathe([[r, 0], [r, .25], [r * .6, .55], [0, .6]], { axis: 'z', n: 8, m }))

// ================================================================ the aid man
/** The red cross on something flat F, as sewn() and painted() give it: r: half its height in centimetres, w: half the width of an arm. */
export const redCross = (F, { red = 'panel', r = 3.6, w = 1.15, d = .22, x = 0, y = 0 } = {}) => { const at = P => P.map(([a, b]) => [a + x, b + y]); F.area(at([[-r, w], [r, w], [r, -w], [-r, -w]]), red, d); F.area(at([[-w, r], [w, r], [w, w], [-w, w]]), red, d); F.area(at([[-w, -w], [w, -w], [w, -r], [-w, -r]]), red, d) }
/** The helmet of an aid man: a red cross on a white disc in front, on both sides and behind. Give it to helmetM1 as dress. discs: [angle, height on the dome] of each. */
export const crossHelmet = ({ white = 'glass', red = 'panel', R = 5.3, discs = [[0, .5], [PI / 2, .52], [-PI / 2, .52], [PI, .52]] } = {}) => (k, H) => { for (const [a, t] of discs) { const F = painted(k, H, a, t); F.area(Array.from({ length: 24 }, (_, i) => [Math.sin(i / 12 * PI) * R, Math.cos(i / 12 * PI) * R]), white, .03); redCross(F, { red, r: 4.1, w: 1.3, d: .1 }) } }
/** The brassard on the left upper arm S: a white band of cloth, the red cross at the outer side. y: its middle from the shoulder, h: how wide, in centimetres. */
export const brassard = (k, S, { white = 'glass', red = 'panel', y = -.98, h = 10, v = -PI / 2 } = {}) => { strap(k, S, [[y, v - PI], [y, v], [y, v + PI]], h, { m: white, h: .3, d: .85, seg: 12 }); redCross(sewn(k, S, y, v), { red, r: 3.7, w: 1.2, d: 1.1 }) }
/** The yoke of the aid man, canvas: two broad padded straps over the shoulders that meet in a shield on the back; from a ring at each of its four ends a web strap with a slide runs down to the snap hook in the ring of a bag. to: [front, rear], where the rings of the bag at his left are (ringsOf()), and the same at his right. */
export const medicYoke = (k, S, { m = 'trim', metal = 'metal', to } = {}) => {
  flat(k, S, [[2.2, 2.45], [2.28, PI], [2.2, 2 * PI - 2.45], [1.86, 2 * PI - 2.5], [1.42, 2 * PI - 2.78], [1.28, PI], [1.42, 2.78], [1.86, 2.5]], { m, h: .06, size: .24 }); pen(k, S, [[2.2, PI], [1.75, PI], [1.32, PI]], .016, { even: true, d: .065 })
  k.mirror(() => {
    strap(k, S, [[1.4, .66], [1.75, .72], [2.04, .96], [2.2, 1.4], [2.16, 1.95], [2.0, 2.4], [1.8, 2.75]], 7.4, { m, h: .8, d: .8, seg: 6 }); strap(k, S, [[1.33, .65], [1.45, .66]], 5.6, { m, h: .9, d: .6, seg: 1 })
    for (const e of [-.105, .105]) seam(k, S, [[1.45, .66 + e * .9], [1.75, .72 + e], [2.06, .98 + e * 1.3]], .012)
    for (const [y, v] of [[1.5, .665], [1.56, PI - .3]]) lay(k, S, y, v, () => { box(k, 0, 0, 0, 3.2, 5, .5, m, .05); snap(k, 0, 1, .5, metal, .55) }, { off: 1.6 })
  })
  for (const s of [1, -1]) [[1.34, .67], [1.4, PI - .33]].forEach(([y, v], i) => webTo(k, S, [y, s * v], to[s > 0 ? 0 : 1][i], { m, metal }))
}
/** A web strap with a slide and a snap hook that hangs from the place [y, v] on a trunk S down to a ring at the point R, drawn tight, but outside the cloth. */
const webTo = (k, S, [y, v], R, { m = 'trim', metal = 'metal', w = 2.6 } = {}) => {
  // the surface at the height and in the direction of a point: [the place, its normal]
  const skin = p => { const u = S.to(clamp(p[1], -.1, 2.2)), c = S.at(u), want = Math.atan2(p[0], p[2] - c[2]); let e = want; for (let i = 0; i < 6; i++) { const q = S(u, e); e += Math.atan2(Math.sin(want - Math.atan2(q[0], q[2] - c[2])), Math.cos(want - Math.atan2(q[0], q[2] - c[2]))) } return [S(u, e), S.normal(u, e)] }
  const u0 = S.to(y), A = S(u0, v, 1.9 * CM), B = [R[0], R[1] + 4.6 * CM, R[2]], P = Array.from({ length: 15 }, (_, i) => { const t = i / 14, p = A.map((x, j) => lerp(x, B[j], t)), [q, n] = skin(p), off = n.reduce((a, x, j) => a + x * (p[j] - q[j]), 0), more = Math.max(0, (p[1] < .05 ? 1.9 : 1.2) * CM - off); return [p.map((x, j) => x + n[j] * more), n] })
  for (let r = 0; r < 2; r++) for (let i = 1; i < 14; i++) { const q = P[i][0].map((x, j) => (P[i - 1][0][j] + P[i + 1][0][j]) / 2), [o, n] = skin(q), off = n.reduce((a, x, j) => a + x * (q[j] - o[j]), 0); if (off > 1.1 * CM) P[i] = [q, n] }
  ribbon(k, P, w * CM, .4 * CM, { m, under: true })
  const at = (i, fn) => { const [p, n] = P[i], y = unit(sub(P[Math.max(0, i - 1)][0], P[Math.min(14, i + 1)][0])), x = unit(cross(y, n)), z = cross(x, y), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); k.at(...p, fn, [e.x, e.y, e.z], CM) }
  at(0, () => k.tube([[-1.7, .6, .2], [-1.7, -.5, .2], [-1, -1.15, .2], [0, -1.3, .2], [1, -1.15, .2], [1.7, -.5, .2], [1.7, .6, .2]], .3, { m: metal, n: 5, step: 1 })); at(11, () => { box(k, 0, 0, .2, 3.8, 2.4, .7, metal, .1); box(k, 0, 0, .7, 2.7, 1.1, .4, m, 0) })
  at(14, () => { box(k, 0, .3, -.5, 3.2, 1.0, 1.1, metal, .1); k.at(0, -.9, 0, () => k.box(1.1, 1.8, 1.1, { m: metal, b: .2 })); k.tube([[0, -1.6, 0], [.9, -2.6, 0], [1.0, -4.2, 0], [0, -5.3, 0], [-.9, -4.4, 0], [-.8, -2.6, 0]], .42, { m: metal, n: 6, step: 1.5 }) })
}
/** One bag of the aid man in centimetres from the middle of its upper edge: tall canvas, a rounded flap with a bound edge shut by one web tab with a buckle, below it the sewn band with its cord through the eyelets, a steel ring at each upper corner. short: its lower part folded up. */
export const medicBag = (k, { m = 'trim', w = 23, h = 28, d = 9.5, metal = 'metal', cord = 'rubber', short = false } = {}) => {
  const H = short ? 17 : h, W = w / 2; sack(k, w, H, d, { m, e: 6, top: .97, low: .97, n: 14 }); k.at(0, .2, d * .5, () => k.box(w * .97, 1.4, d * .96, { m, b: .5 }))
  const edge = Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1), y = -9.4 + 5.4 * Math.abs(x) ** 2.2; return [x * (W + .4), y] }); plate(k, [[-W - .3, .9], [W + .3, .9], ...edge.slice().reverse()], d - .1, .8, m, .2); k.tube(edge.map(([x, y]) => [x, y + .3, d + .7]), .42, { m, n: 5, step: 1 })
  box(k, 0, -8, d + .7, 3.2, 11.4, .6, m, 0); box(k, 0, -8.6, d + 1.1, 4.2, 2.6, .7, metal, .1); box(k, 0, -8.6, d + 1.5, 2.9, 1.1, .5, m, 0); box(k, 0, -13.6, d + .5, 3, 1.6, .9, metal, .1)
  if (!short) { plate(k, [[-W + 1.2, -H * .62], [W - 1.2, -H * .62], [W - 1.2, -H * .8], [-W + 1.2, -H * .8]], d + .2, .5, m, 0); for (const x of [-7.4, -2.5, 2.5, 7.4]) k.at(x, -H * .71, d + .85, () => k.box(2.6, .55, .5, { m: cord, b: .1 })) }
  for (const s of [1, -1]) { box(k, s * (W + .1), -2.2, d * .5 - 1.4, .8, 4.2, 2.8, m, 0); const [x, y, z] = ringAt(s, w, d); k.tube(Array.from({ length: 9 }, (_, i) => [x - s * .2, y + .3 + Math.cos(i / 4 * PI) * 1.7, z + Math.sin(i / 4 * PI) * 1.5]), .32, { m: metal, n: 5, step: 1 }) }
}
/** Where the steel ring at an end of that bag is, s 1 the end at the right of him who looks at it. */
const ringAt = (s, w = 23, d = 9.5) => [s * (w / 2 + .9), -.6, d * .5]

/** Where the rings of the two bags are: put(k, i, j, p) in belt() notes the place p of bag i (0 at his left), ring j (0 in front), to(k) in chest() gives them as his chest sees them. bones: how his chest bows and turns, as for soldier(). */
const ringsOf = ({ bow = 0, chest = 0 }) => { const R = [[], []], turn = new Matrix4().makeRotationFromEuler(new Euler(bow, -chest, 0, 'YXZ')); return { put: (k, i, j, p) => { R[i][j] = new Vector3(...p).applyMatrix4(k.m) }, to: k => { const M = k.m.clone().multiply(turn).invert(); return R.map(b => b.map(v => v.clone().applyMatrix4(M).toArray())) } } }
/** A roll of white gauze that is being unrolled between two hands: his right one holds the lower half of the roll, its upper half with the wound end stands out of the fist; the end is in his left, 26 cm between them. */
export const bandage = { len: 26, grip: { at: [-13, 0, 0], bar: [-.3, 1, 0], thick: 2.7 }, grip2: { at: [13, 0, 0], bar: [.3, 1, 0], thick: 1.6 }, muzzle: 0, trigger: false, draw(k, { m = 'glass', fold = 'metal' } = {}) {
  const r = 3.3; k.at(-13, 0, .2, () => k.at(0, 3.4, 0, () => {
    k.lathe([[0, -4.1], [r - .25, -4.1], [r, -3.8], [r, 3.8], [r - .25, 4.1], [.7, 4.1], [.6, 3.7], [0, 3.7]], { n: 18, m })
    // the winding, seen on its end
    k.tube(Array.from({ length: 27 }, (_, i) => { const a = i / 26 * 5 * PI, q = lerp(.8, r - .35, i / 26); return [Math.sin(a) * q, 4.12, Math.cos(a) * q] }), .07, { m: fold, n: 3, step: 1 })
  }), [0, 0, .29])
  const P = [[-13.6, 3.6, r + .3], [-11.6, 3.3, r], [-8.6, 2.0, 2.8], [-3, -.9, 2.5], [3, -1.9, 2.2], [8.6, -1.3, 1.6], [13.2, 0, .7], [15.2, -1.6, .6], [15.9, -6, 1.1], [15.2, -11, .7], [15.8, -14.5, 1.3]]
  ribbon(k, P.map((p, i) => [p, [i > 6 ? .35 : 0, i > 6 ? .1 : .22, 1]]), 7.2, .2, { m, under: true })
} }

// The aid man of a rifle company of the 4th Infantry Division, a private of the medical detachment, in the hedgerows of Normandy, June 1944: he hurries to a man who is down and unrolls a bandage on the way. Red crosses on white discs on the front, the sides and the back of his helmet, the brassard with the red cross on his left arm, below the ivy leaves; no weapon and no cartridge belt. The two tall canvas bags hang at his hips from the broad yoke on his shoulders, on the web belt two canteens and the small pouch with his own dressing. Light field jacket, brown wool trousers, canvas leggings.
const HURRY = { bow: .22, chest: .06 }, RINGS = ringsOf(HURRY)
models['us-inf-medic'] = {
  family: 'us-crews-and-specialists', real: true,
  paint: { main: '#97936b', panel: '#b3221c', trim: '#a7996b', frame: '#675239', metal: '#4a4c49', rubber: '#50543a', glow: '#ffffff', accent: '#dba684', ink: '#15120f', glass: '#f2f0e6' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-13 * CM, 1.12, 1.92], rot: [-.25, 0, 0], right: [-.7, -1, -.5], left: [.7, -1, -.5], palm: [-1, 0, .6], palm2: [1, 0, .6] }, bones: { foot: [.66, 1.35, -1.25], hip: [.54, 5.0], waist: 5.9, ...HURRY }, look: .1,
    gun: bandage, coat: fieldJacket41({ shirt: 'frame', patchOn(k, S) { ivy(k, S, { y: -.27 }); brassard(k, S) } }), legs: woolTrousers({ m: 'frame' }),
    head(k) { fieldFace(k, { who: 'a', stubble: .5, tired: .8 }); helmetM1(k, { strap: 'back', dress: crossHelmet() }) },
    belt(k, S) { pistolBelt(k, S); firstAid(k, S, { at: -.1 }); canteen(k, S, { at: .43 }); canteen(k, S, { at: -.43 }); for (const s of [1, -1]) hang(k, S, BELT + .02, around(S, BELT, s * .26), () => { medicBag(k); for (const j of [0, 1]) RINGS.put(k, s > 0 ? 0 : 1, j, ringAt(j ? s : -s)) }, { off: 1.6 }) },
    chest: (k, S) => medicYoke(k, S, { to: RINGS.to(k) }),
  }),
}

// ================================================================ the crew of a tank
/**
 * The tank helmet of 1938: a hard round shell of dull brown olive with ten holes for air around its crown, a stitched leather band around the rim, a strap over the top, on each side an ear flap of olive leather bound in brown with the round hole for the receiver, before it a spring strap that hangs from its stud, a short flap in the neck. dress(k, H): what is on it, for example goggles44().
 * m: shell and flaps, leather: the brown leather, tan: the paler straps, black: holes and receivers.
 */
export function tankHelmet(k, { m = 'rubber', leather = 'frame', tan = 'main', black = 'ink', steel = 'metal', dress } = {}) {
  let H; cm(k, () => {
    H = shell(k, { top: 28.8, e: 2.15, z: -1.1, tilt: .04, bend: 1, m, id: 72, size: a => [round(19.6, 18.8, 18.2)(a), round(11.7, 10.7, 12.1)(a)], rim: a => [round(17.3, 15.4, 13.2)(a), .1] })
    const on = (a, t, d = 0) => { const n = H.normal(a, clamp(t, .02, .97)); return [H(a, t).map((x, i) => x + n[i] * d), n] }
    ribbon(k, Array.from({ length: 41 }, (_, i) => on(i / 40 * 2 * PI, .945, .1)), 2.3, .35, { m: leather }); ribbon(k, Array.from({ length: 41 }, (_, i) => on(i / 40 * 2 * PI, .88, .52)), .22, .05, { m: tan })
    for (let i = 0; i < 10; i++) painted(k, H, i / 10 * 2 * PI, .37).area(Array.from({ length: 12 }, (_, j) => [Math.sin(j / 6 * PI) * 1.05, Math.cos(j / 6 * PI) * 1.05]), black, .02)
    // a strap of tan leather over the crown, shut at each end by a black snap
    const stud = (p, n, r, m = black) => k.at(...p, () => k.lathe([[r, .25], [r * .7, .75], [0, .85]], { axis: 'z', n: 8, m }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0])
    ribbon(k, Array.from({ length: 21 }, (_, i) => { const t = (i / 10 - 1) * .87; return on(t < 0 ? -1.72 : 1.72, Math.max(.001, Math.abs(t)), .2) }), 2.0, .4, { m: tan }); for (const s of [1, -1]) stud(...on(s * 1.72, .81, .5), .95)
    // the neck: soft leather
    const N = (d, r = 0) => (p, q) => { const a = PI + lerp(-.92, .92, q), y = lerp(14.6, 9.4 + 2.6 * Math.abs(q * 2 - 1) ** 3, p), R = lerp(11.9, 10.6, p) + d; return [Math.sin(a) * R * .95, y, -1.1 + Math.cos(a) * R] }; surf(k, N(0), { m, ps: 3, qs: 12 }); surf(k, N(-.6), { m, ps: 2, qs: 12, turn: true }); k.tube(Array.from({ length: 13 }, (_, i) => N(-.3)(1, i / 12)), .42, { m: leather, n: 5, step: 1 })
    // behind, two elastic straps that cross and pull the ear flaps in, with their snaps
    const B = (s, q) => { const a = PI + s * lerp(-.5, .62, q), y = lerp(18.6, 11.2, q), w = on(a, .9, .6)[0], r = lerp(1, .93, q); return [[w[0] * r, y, -1.1 + (w[2] + 1.1) * r], [Math.sin(a), 0, Math.cos(a)]] }
    for (const s of [1, -1]) { ribbon(k, Array.from({ length: 7 }, (_, i) => { const [p, n] = B(s, i / 6); return [p.map((x, j) => x + n[j] * (s > 0 ? .9 : .4)), n] }), 2.8, .35, { m: tan }); for (const q of [.1, .3]) { const [p, n] = B(s, q); stud(p.map((x, j) => x + n[j] * 1.1), n, .8) } }
    k.mirror(() => {
      const low = q => 5.4 + 5.2 * clamp((q - .36) / .64, 0, 1) ** 1.7 + 4.2 * clamp((.16 - q) / .16, 0, 1) ** 2, F = d => (p, q) => { const a = lerp(.86, 2.22, q), y = lerp(15.9 - 1.0 * q, low(q), p), R = lerp(8.9, 11.1, clamp((y - 5.4) / 10, 0, 1)) + d + .5 * Math.sin(p * PI); return [Math.sin(a) * R, y, -1.1 + Math.cos(a) * (R + .2)] }
      surf(k, F(.7), { m, ps: 6, qs: 14 }); surf(k, F(0), { m: leather, ps: 3, qs: 12, turn: true }); k.tube([...[0, .25, .5, .75].map(p => F(.35)(p, 0)), ...Array.from({ length: 13 }, (_, i) => F(.35)(1, i / 12)), ...[.75, .5, .25, 0].map(p => F(.35)(p, 1))], .55, { m: leather, n: 6, step: 1 })
      const a = 1.62, at = (y, b = a, d = .7) => { const R = lerp(8.9, 11.1, clamp((y - 5.4) / 10, 0, 1)) + d + .4; return [Math.sin(b) * R, y, -1.1 + Math.cos(b) * R] }
      k.at(...at(11.4), () => { k.lathe([[3.5, -.3], [3.5, .5], [3.1, .9], [2.6, .9], [2.3, .4], [0, .4]], { axis: 'z', n: 16, m }); k.lathe([[2.3, .4], [2.1, .75], [.9, .8], [0, .6]], { axis: 'z', n: 14, m: black }) }, [0, a, 0]); for (const [y, b] of [[7.2, 1.34], [15.0, 1.3], [14.8, 2.0]]) k.at(...at(y, b), () => k.lathe([[.75, 0], [.5, .4], [0, .45]], { axis: 'z', n: 8, m: steel }), [0, b, 0])
      const [p, n] = on(1.0, .74, .5), P = [[p, n], ...[[1.02, 15.4, 1.6], [1.04, 12.4, 1.5], [1.05, 9.4, 1.2], [1.04, 7.4, .9]].map(([b, y, d]) => [at(y, b, d), [Math.sin(b), 0, Math.cos(b)]])]; ribbon(k, P, 2.0, .4, { m: tan, under: true }); k.at(...p, () => k.lathe([[.8, .3], [.55, .8], [0, .85]], { axis: 'z', n: 8, m: steel }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0])
    })
    dress?.(k, H)
  }); return H
}
/** Where on the left arm S, near the height y, a badge with a red in the slot glass lies between two of its bright stripes. down, up: how far the red reaches, in centimetres. */
const calm = (S, y, v, down, up) => { const x = S(S.to(y), v)[0], want = clamp((.62 - (down + up) * CM * 1.54) / 2, 0, .31) + down * CM * 1.54; let best = y, far = 9; for (let n = -4; n < 5; n++) { const q = ((want - .2 + n) / 1.1 - x) / 1.4; if (Math.abs(q - y) < far) { far = Math.abs(q - y); best = q } } return best }
/** The triangle of an armoured division: yellow above, blue on the left of him who looks at it, red on the right; the black number at the top, across the middle a black track, its gun that slants down to the right and a red flash that rises to the right. number: 2 or 3. */
export const armourPatch = (k, S, { number = 3, yellow = 'trim', blue = 'panel', red = 'glass', y = -.32, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, calm(S, y, v, 3.4, 1.6), v); B.area([[0, 5.3], [5.5, -4], [-5.5, -4]], 'rubber', .1, { from: [0, -.9] }); B.area([[0, 4.6], [2.55, .55], [0, -.7], [-2.55, .55]], yellow, .18); B.area([[-2.55, .55], [0, -.7], [0, -3.6], [-4.9, -3.6]], blue, .18); B.area([[2.55, .55], [4.9, -3.6], [0, -3.6], [0, -.7]], red, .18)
  B.stroke((number === 2 ? [[-.6, 2.9], [-.3, 3.4], [.3, 3.4], [.55, 2.9], [-.6, 1.7], [.65, 1.7]] : [[-.55, 3.4], [.5, 3.4], [0, 2.75], [.55, 2.3], [.35, 1.75], [-.55, 1.75]]), .38, 'ink', .28)
  const L = Array.from({ length: 17 }, (_, i) => [Math.sin(i / 8 * PI) * 2.7, -.25 + Math.cos(i / 8 * PI) * .95]); B.stroke(L, .36, 'ink', .26); B.stroke([[-2.0, .65], [1.9, -.85]], .72, 'ink', .3); B.stroke([[-1.8, -2.0], [-.35, -.5], [-.75, -.4], [.75, .75], [.4, .85], [1.8, 1.9]], .5, red, .36)
}
/** The shoulder holster M3 with its pistol, brown leather, on the left breast: the butt looks to his right hand, a small strap with a snap holds it; one long strap goes up over the right shoulder, across the back and comes round under the left arm. Down at the end of the holster the loop for the belt. */
export const shoulderHolster = (k, S, { m = 'frame', steel = 'metal', grips = m, y = 1.3, v = .72, d = 1.3 } = {}) => {
  strap(k, S, [[y - .02, v - .14], [1.6, .12], [1.92, -.56], [2.2, -1.22], [2.22, -1.7], [1.95, -2.35], [1.5, -PI], [1.1, -3.85], [.92, -4.6], [.86, v + .34 - 2 * PI]], 2.3, { m, h: .4, d: 1.2, seg: 4 })
  hang(k, S, y, v, () => {
    plate(k, [[-5.6, -.6], [-3, 1.9], [1.6, 2.1], [4.6, .6], [5.6, -3], [5.2, -13], [3.4, -27], [-2.4, -27], [-4, -17], [-6.6, -9], [-6.8, -4]], 0, .6, m, .2)
    // the pistol, its muzzle down in the leather: [along, across], along from the back end of the slide to the muzzle, across from the sights to the butt, in centimetres; the butt slants up towards his right hand
    const at = P => P.map(([u, w]) => [4.9 - w, .9 - u]), part = (P, z, h, slot, b = .3) => plate(k, at(P), z, h, slot, b)
    part([[.2, 0], [11, 0], [11, 3.1], [.2, 3.1]], .8, 2.7, steel, .5); for (let i = 0; i < 4; i++) part([[1.1 + i * .75, .35], [1.4 + i * .75, .35], [1.4 + i * .75, 2.7], [1.1 + i * .75, 2.7]], 3.45, .12, 'ink', 0)
    part([[-.2, 2.9], [11, 2.9], [11, 4.4], [6.4, 4.6], [3.9, 13.9], [-1.5, 13.2], [1.5, 5.2], [-1.6, 4.3], [-1.7, 3.5]], .9, 2.4, steel, .4); part([[1.0, .7], [.1, .9], [-1.9, .3], [-2.3, .9], [-.9, 2.3], [.6, 3.2]], 1.6, 1.1, steel, .25)
    part([[2.0, 5.5], [5.3, 5.1], [3.3, 12.7], [-.5, 12.2]], 3.2, .75, grips, .25); for (const [u, w] of [[3.5, 6.2], [1.5, 11.5]]) { const [[x, q]] = at([[u, w]]); k.at(x, q, 3.95, () => k.lathe([[.5, 0], [.35, .2], [0, .22]], { axis: 'z', n: 6, m: steel })) }
    k.tube(at([[6.3, 4.6], [6.6, 6.8], [7.6, 7.5], [9.6, 7.3], [10.6, 5.6], [10.8, 4.4]]).map(([x, q]) => [x, q, 2.1]), .42, { m: steel, n: 5, step: 2 })
    // the leather over it, sewn along its edge, and the strap that holds the butt
    plate(k, [[-5.5, -10.6], [5.6, -7.4], [5.2, -14], [3.6, -27], [-2.6, -27], [-4.4, -17]], .5, 3.6, m, .7); k.one(() => { const P = [[4.6, -9], [4.3, -14], [2.9, -26], [-2, -26], [-3.6, -17], [-4.5, -11.6]]; for (let i = 0; i < 5; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0), a = [(y0 - y1) / l * .09, (x1 - x0) / l * .09]; k.lathe([[0, 0], [0, 0]], { m: 'ink' }); k.quad([x0 + a[0], y0 + a[1], 4.14], [x0 - a[0], y0 - a[1], 4.14], [x1 - a[0], y1 - a[1], 4.14], [x1 + a[0], y1 + a[1], 4.14], [0, 0, 1]); k.quad([x1 + a[0], y1 + a[1], 4.14], [x1 - a[0], y1 - a[1], 4.14], [x0 - a[0], y0 - a[1], 4.14], [x0 + a[0], y0 + a[1], 4.14], [0, 0, 1]) } })
    ribbon(k, [[[2.6, 2.0, .6], [0, .5, 1]], [[1.6, .6, 3.6], [0, .5, 1]], [[-.2, -3.6, 3.9], [0, 0, 1]], [[-2.4, -9.6, 4.3], [0, 0, 1]], [[-3.1, -12.6, 4.3], [0, 0, 1]]], 1.7, .4, { m, under: true }); snap(k, -2.9, -11.8, 4.7, steel, .85); box(k, .6, -29, .4, 1.9, 4.6, .5, m, .1); snap(k, .6, -25.4, 4.2, steel, .7)
  }, { off: d })
}
/** The line of the belt over a jacket S whose lower half widens below it: a surface that falls nearly straight, so that the belt does not stand off like a brim. Give it to what hangs on the belt. w, f, b: half its width, how far it reaches in front and behind. */
const straight = (S, { w, f, b }) => { const B = limb([[-.2, .02, w - .1, f - .09, b - .14, 2.3], [-.05, .02, w - .06, f - .05, b - .08, 2.3], [.12, .02, w, f, b, 2.3], [.3, .02, w + .035, f + .025, b + .05, 2.3], [.7, .02, w + .06, f + .045, b + .08, 2.4]]), to = y => { let a = 0, c = B.n; for (let i = 0; i < 26; i++) { const m = (a + c) / 2; if (B.at(m)[1] > y) a = m; else c = m } return (a + c) / 2 }; return Object.assign(B, { m: S.m, to, y: u => B.at(u)[1], out: (u, v) => B(u, v) }) }
/**
 * The winter jacket of the tank troops as it is on the set of a tanker of this division: like tankJacket, but its knitted collar stands up, zipped to the pit of the throat, and the knitting is as tan as the cloth, only darker. Slanting pockets with a narrow welt. open: how far up the zipper is closed.
 */
const winterJacket = ({ m = 'main', zip = 'metal', open = 2.06, hip = 0, fat = .06, patchOn = null } = {}) => {
  const A = tankJacket({ m, knit: 'glow', zip, hip, fat, patchOn }), knit = fn => (k, ...a) => toned(k, { glow: [m, .42] }, () => fn(k, ...a))
  return { upper: A.upper, fore: knit(A.fore), pelvis: knit(A.pelvis), torso: knit(k => {
    const S = cloth(k, trunk(fat).map(r => { const y = -r[0], d = y > .1 && y < .7 ? .05 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] }), { m, n: 26, seg: 2, id: 65, open: true, folds: [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.3, .8, .8, -.12, .06, .11, .7], [.28, -.85, .8, .12, .06, .11, .7], [.3, 2.3, .9, -.2, .055, .11, .7], [.32, -2.3, .9, .2, .055, .11, .7]] })
    patch(k, S, [[2.04, 0], [2.24, .2], [2.36, .46], [2.36, -.46], [2.24, -.2]], 'rubber', { d: .03, size: .2 }); patch(k, S, [[2.14, 0], [2.26, .17], [2.35, .36], [2.35, -.36], [2.26, -.17]], 'accent', { d: .042, size: .2, id: 70 }); highNeck(k, S, { m: 'glow', edge: zip, open: .46, low: 2.1 })
    strap(k, S, [[open, 0], [open * .5, 0], [0, 0]], .8, { m: zip, h: .15, d: .05, seg: 4, id: 65 }); k.mirror(() => pen(k, S, [[open, .1], [open * .5, .1], [0, .1]], .012, { even: true })); lay(k, S, open - .03, 0, () => { k.box(1.4, 1.8, .8, { m: zip, b: .2 }); k.at(0, -2, .1, () => k.box(.7, 2.4, .4, { m: zip, b: .1 })) }, { off: .5 })
    k.mirror(() => { flat(k, S, [[.96, .58], [.99, .69], [.24, 1.06], [.2, .93]], { m, h: .045, size: .1 }); pen(k, S, [[2.2, 1.2], [1.95, .98], [1.5, .9]], .014, { even: true }); pen(k, S, [[1.85, 2.2], [1.2, 2.42], [.42, 2.5]], .017, { even: true }) }); return S
  }) }
}
/** The winter trousers of the tank troops, the bib overall: thick tan cotton over wool, straight and full, a zipper in front down from the bib, snaps at the ankles. The bib itself lies under the jacket. */
export const bibOverall = ({ m = 'main', shoe = 'frame', fat = .075 } = {}) => { const T = looseTrousers({ m, shoe, fat, cap: false, fly: false }); return { ...T, shin(k, b, s) { const S = T.shin(k, b, s); seam(k, S, [[-b + .32, .9], [-b + .32, 1.6], [-b + .32, 2.3]], .014); for (const v of [1.5, 1.9]) lay(k, S, -b + .1, v, () => snap(k, 0, 0, 0, 'metal', .7), { d: .02 }); seam(k, S, [[0, PI / 2], [-1.1, PI / 2], [-b, PI / 2]], .007); return S }, thigh(k, a, s) { const S = T.thigh(k, a, s); seam(k, S, [[.05, PI / 2], [-1.1, PI / 2], [-a, PI / 2]], .007); return S } } }

// The gunner of a Sherman of the 3rd Armored Division, by Stolberg in the Rhineland, November 1944: just out of his hatch, he pushes the goggles up on the hard tank helmet with its ear flaps and looks round, the M3 with its wire stock drawn out in his right hand. The short tan winter jacket with its knitted collar, cuffs and waistband, the thick bib overall of the same cloth down to the shoes; the pistol in the shoulder holster on his left breast, on the web belt magazines for it and the small pouch with the dressing. The triangle of the armoured troops with the 3 on the left sleeve.
models['us-inf-crewman-m3'] = {
  family: 'us-crews-and-specialists', real: true,
  paint: { main: '#a38f62', panel: '#2d4d95', trim: '#dba523', frame: '#5b3826', metal: '#464b4b', rubber: '#5a5233', glow: '#ffffff', accent: '#d2a07d', ink: '#15120f', glass: '#ab2b21' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.26, .26, 1.06], rot: [-.52, .28, 0], right: [-.35, -.8, -1], free: true }, bones: { ...STAND, foot: [.66, .7, -.6], hip: [.54, 5.28], waist: 6.18, bow: .02, chest: -.06 }, look: .16,
    gun: greaseGun, gunOptions: { strap: null }, left: { at: [.74, 3.4, .7], rot: [0, 0, 0], grip: { at: [0, 0, 0], bar: [1, 1, 0], back: [0, 0, 1], thick: 1.6, pole: [1, -.7, .1] }, swing: .01 },
    coat: winterJacket({ hip: .07, patchOn: (k, S) => armourPatch(k, S) }), legs: bibOverall(),
    head(k) { fieldFace(k, { who: { nose: .45, brow: .75, eye: .55, jaw: .15, chin: .55, cheek: .55, lips: .5, lid: .5, iris: 'frame', brows: [.05, 1.15, .2], mouth: [2.5, .06] }, stubble: .5, tired: .9 }); tankHelmet(k, { dress: goggles44({ rubber: 'ink', lens: 'metal', slide: 'ink', t: .64 }) }) },
    // the web is the light tone of the olive: trim is the yellow of the badge
    belt(k, S) { const B = straight(S, { w: 1.175, f: .88, b: .88 }); dyed(k, { trim: ['rubber', true] }, () => { pistolBelt(k, B); pistolPouch(k, B, { at: -.1 }); firstAid(k, B, { at: .26 }) }) },
    chest: (k, S) => shoulderHolster(k, S),
    more: stance({ left: [.62, .3, .26], right: [.68, -.34, .4], tilt: -.02 }),
  }),
}

// ================================================================ the forward observer of the artillery
/** The handset of the field telephone in centimetres around the middle of its grip: black, Y runs along it up to the ear, the two round cups look to +Z. */
export const handsetTS9 = (k, { m = 'metal', hole = 'ink' } = {}) => {
  k.loft([[-10.2, .7, .8], [-9.4, 1.35, 1.25], [-6, 1.25, 1.3], [0, 1.3, 1.45], [6, 1.25, 1.3], [9.4, 1.35, 1.25], [10.2, .7, .8]].map(([y, a, b]) => ({ y, p: [[-a * .6, -b], [a * .6, -b], [a, -b * .45], [a, b * .45], [a * .6, b], [-a * .6, b], [-a, b * .45], [-a, -b * .45]] })), { m })
  for (const s of [1, -1]) k.at(0, s * 8, .3, () => { k.lathe([[1.5, -.9], [2.1, -.2], [2.6, 1.4], [2.95, 2.3], [2.95, 3.5], [2.6, 4.1], [2.0, 4.0], [1.2, 3.5]], { axis: 'z', n: 16, m }); k.at(0, 0, 3.5, () => k.lathe([[1.25, 0], [0, .02]], { axis: 'z', n: 10, m: hole })) })
  k.at(0, 1.6, -1.35, () => k.box(.9, 3.4, .7, { m: hole, b: .2 }))
}
/**
 * The field telephone EE-8 in its tall case of brown leather, in centimetres from the middle of its foot, its front at +Z: two rows of pale stitches at the foot, a brass stud for the flap. open: the lid stands up behind, and the black works with their posts for the wire are seen at +X, beside them the empty place for the handset. The crank is at +X, the strap with its buckle hangs down at -X. cordAt, wireAt: where the cord and the wire leave it.
 */
export const telephoneEE8 = Object.assign((k, { m = 'frame', black = 'metal', brass = 'trim', thread = 'trim', hole = 'ink', open = true } = {}) => {
  const W = 9.6, D = 4.6, H = 22, skin = (w, d, r = 1.3) => [[-w + r, -d], [w - r, -d], [w, -d + r], [w, d - r], [w - r, d], [-w + r, d], [-w, d - r], [-w, -d + r]]
  k.loft([[0, .97], [.9, 1.02], [1.8, .985], [10, 1], [H, .99]].map(([y, q]) => ({ y, p: skin(W * q, D * q) })), { m })
  for (const y of [.75, 1.5]) for (let i = 0; i < 13; i++) k.at(-8.4 + i * 1.4, y, D + .12, () => k.box(.85, .22, .16, { m: thread, b: 0 }))
  for (const [x, y] of [[-.6, 12.2], [0, 17.6]]) k.at(x, y, D, () => k.lathe([[.55, 0], [.45, .22], [0, .25]], { axis: 'z', n: 8, m: brass }))
  if (open) {
    k.at(0, H + .05, 0, () => { k.at(-4.6, -.3, 0, () => k.box(8.2, .7, 7.6, { m: hole, b: 0 })); k.at(4.6, .2, .2, () => k.box(8.6, 1.6, 7.6, { m: black, b: .3 })); for (const x of [2.4, 5.2]) k.at(x, 1, -1.6, () => k.lathe([[.75, 0], [.75, .9], [.45, 1], [.45, 1.5], [.8, 1.6], [.8, 2.1], [0, 2.2]], { n: 8, m: brass })); for (const z of [-2, 1.4]) k.at(7.6, 1, z, () => k.lathe([[.7, 0], [.7, 1.5], [0, 1.6]], { n: 8, m: 'metal' })) })
    // the lid: its flat part stands up at the back edge, its flap with the waved edge bends forward above it, a cheek at each end
    k.at(0, H - .2, -D + .2, () => {
      plate(k, [[-W, 0], [W, 0], [W + .2, 9], [-W - .2, 9]], -.5, .6, m, .15)
      k.at(0, 8.9, -.2, () => plate(k, [[-W - .2, 0], [W + .2, 0], [W + .2, 5.4], [6.4, 6], [3.4, 7.6], [0, 8], [-3.4, 7.6], [-6.4, 6], [-W - .2, 5.4]], -.3, .6, m, .15), [.75, 0, 0])
      for (const s of [1, -1]) k.at(s * W, 4.6, 1.1, () => k.box(.5, 8.6, 2.6, { m, b: .15 }))
    }, [-.3, 0, 0])
  } else { k.loft([[0, 1], [1.4, .99], [2.3, .93], [2.7, .82]].map(([y, q]) => ({ y: y + H, p: skin(W * q + .3, D * q + .3) })), { m }); plate(k, [[-W - .3, H + .4], [W + .3, H + .4], [W + .3, 17.2], [6.4, 16.6], [3.4, 15], [0, 14.6], [-3.4, 15], [-6.4, 16.6], [-W - .3, 17.2]], D - .1, .6, m, .2); k.at(0, 16, D + .5, () => k.lathe([[.95, 0], [.8, .4], [0, .5]], { axis: 'z', n: 10, m: brass })) }
  // the crank at its side, and the strap
  k.at(W, 15, .4, () => { k.lathe([[1.1, 0], [1.1, .7], [0, .75]], { axis: 'x', n: 8, m: 'metal' }); k.tube([[.5, 0, 0], [1.3, 0, 0], [1.5, -.6, 0], [1.5, -5.4, 0]], .36, { m: 'metal', n: 5, step: 1 }); k.at(1.4, -5.4, 0, () => k.lathe([[.7, 0], [.8, 1.2], [.6, 2.4], [0, 2.5]], { axis: 'x', n: 8, m: black })) })
  for (const s of [1, -1]) k.at(s * (W + .2), 18.6, 0, () => k.box(.5, 3.2, 3, { m, b: .1 }))
  ribbon(k, [[[-W - .5, 19.6, 0], [-1, .3, 0]], [[-W - 2.2, 18.2, .2], [-1, .6, 0]], [[-W - 3.6, 12, .6], [-1, .1, 0]], [[-W - 3.4, 5, 1.6], [-1, 0, .1]], [[-W - 4.4, 1.2, 2.6], [-.6, 1, 0]], [[-W - 8, .5, 4], [0, 1, 0]], [[-W - 11, .5, 7.5], [0, 1, 0]], [[-W - 9, .6, 12], [0, 1, 0]]], 2.4, .35, { m, under: true })
  k.at(-W - 9.6, 1, 11, () => { for (const z of [-1.1, 1.1]) k.at(0, 0, z, () => k.box(3.4, .5, .5, { m: 'metal', b: 0 })); for (const x of [-1.5, 1.5]) k.at(x, 0, 0, () => k.box(.5, .5, 2.6, { m: 'metal', b: 0 })) }, [0, .5, 0])
}, { cordAt: [1.0, 23.4, 3.2], wireAt: [[2.4, 24.6, -1.6], [5.2, 24.6, -1.6]] })
/** The wire of the field telephone on the ground: two thin black strands twisted around each other along the places P, in metres. */
export const fieldWire = (k, P, { m = 'ink', r = .0022, twist = .07 } = {}) => { const long = P.slice(1).reduce((a, p, i) => a + Math.hypot(...sub(p, P[i])), 0), n = Math.ceil(long / .035), at = t => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), f = x - i, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }; for (const s of [1, -1]) k.tube(Array.from({ length: n + 1 }, (_, i) => { const p = at(i / n), a = i / n * long / twist * PI; return [p[0] + Math.cos(a) * r * s, Math.max(r, p[1] + Math.sin(a) * r * s), p[2] + Math.cos(a) * r * s] }), r, { m, n: 3, step: 2 }) }
/** The 34th Infantry Division: a black water jar of the Mexican kind with a flat rim, on it the red skull of an ox: a broad brow, the sockets of the eyes cut into it from both sides, a narrow muzzle; beside the brow two thick horns that stand alone and turn up and in. */
export const redBull = (k, S, { black = 'ink', red = 'glass', y = -.32, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, calm(S, y, v, 2.4, 2.1), v); B.area([[-2.3, 3.7], [2.3, 3.7], [2.1, 3.0], [1.9, 2.7], [3.1, 1.7], [3.65, .2], [3.3, -1.5], [2.1, -2.9], [0, -3.6], [-2.1, -2.9], [-3.3, -1.5], [-3.65, .2], [-3.1, 1.7], [-1.9, 2.7], [-2.1, 3.0]], black, .12, { from: [0, .2] })
  const H = [[.95, .9], [1.12, .45], [.4, -.1], [.9, -.66], [.46, -1.5], [.58, -2.35], [.34, -2.85]]; B.area([[0, 1.0], ...H, [0, -2.68], ...H.map(([x, y]) => [-x, y]).reverse()], red, .24, { from: [0, -.45] })
  // a horn: its outer and its inner line from the root to the tip
  const O = [[1.34, .2], [2.0, .16], [2.6, .5], [2.86, 1.1], [2.72, 1.75], [2.1, 2.36]], I = [[1.34, .86], [1.74, .9], [2.0, 1.1], [2.08, 1.4], [2.06, 1.72], [2.08, 2.34]]; for (const e of [1, -1]) for (let i = 0; i < 5; i++) { const P = [O[i], O[i + 1], I[i + 1], I[i]].map(([x, y]) => [x * e, y]); B.area(e > 0 ? P : P.reverse(), red, .24) }
}

// Where his telephone stands, in metres, and how it is turned; the handset at his right ear, the glasses below his eyes. And how he kneels: on the right knee, the left arm close to the thigh that stands.
const PHONE = [-.36, 0, .2], PTURN = -.25, onPhone = ([x, y, z]) => { const c = Math.cos(PTURN), s = Math.sin(PTURN); return [PHONE[0] + (x * c + z * s) * .01, PHONE[1] + y * .01, PHONE[2] + (z * c - x * s) * .01] }
const TALK = { at: [-.103, 1.064, -.05], up: [-.222, .297, -.929], to: [.975, .051, -.217] }, LENS = { at: [.012, .98, .115], back: [0, .35, -.94], up: [0, .94, .35] }
const WATCH = {
  at: [0, .4, -.2], tip: .05, lean: .3, twist: -.35, look: -.12, nod: -.04, tilt: -.06,
  legs: [{ foot: [.17, .26], way: [.12, 1], knee: [.15, 1, .6] }, { down: [-.25, 1], shin: [.05, -1], dug: true }],
  arms: [{ at: [.05, .955, .176], bar: [0, .35, -.94], back: [1, .05, .1], on: [.25, .6, .06], r: 2.9 }, { at: TALK.at, bar: TALK.up, elbow: [-.5, -1, .1], r: 1.7 }],
}

// A forward observer of the artillery of the 34th Infantry Division, a lieutenant, on the slopes before Cassino, January 1944: down on his right knee, he gives the correction by field telephone and has just taken the glasses from his eyes, the map on its board before him. The telephone stands open beside him in its tall case of brown leather, its wire runs back to the guns. A net on the helmet, the light field jacket over a brown wool shirt and scarf, a silver bar on each shoulder, brown wool trousers, canvas leggings; on the web belt the pistol at the right, two magazines, bandage and bottle, a map case at the left hip. On the left sleeve the red skull of an ox on a black jar.
const CASE = caseRings()
models['us-inf-artillery-observer'] = {
  family: 'us-crews-and-specialists', real: true,
  paint: { main: '#918c68', panel: '#6b5837', trim: '#a99a6c', frame: '#5d3926', metal: '#3d4042', rubber: '#4f5339', glow: '#eceeec', accent: '#d6a17e', ink: '#15120f', glass: '#a5281f' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), g = rig.add('main', tur, k => real(k, () => {
      spare(k); put(k, TALK.at, TALK.up, () => inCm(k, () => handsetTS9(k)), TALK.to); put(k, LENS.at, LENS.back, () => inCm(k, () => glasses(k)), LENS.up)
    }))
    rig.add('turret', tur, k => real(k, () => posed(k, {
      coat: fieldJacket41({ patchOn: (q, S) => redBull(q, S) }), legsOf: woolTrousers(),
      head(k) { fieldFace(k, { who: 'd', stubble: .7, tired: 1 }); helmetM1(k, { net: 'trim', strap: 'back' }) },
      belt(k, S) { pistolBelt(k, S); holster(k, S, { at: -.24 }); pistolPouch(k, S, { at: .1 }); firstAid(k, S, { at: -.1 }); canteen(k, S, { at: -.4 }); hang(k, S, BELT - .1, around(S, BELT, .3), () => { mapCase38(k); CASE.note(k) }, { off: 2.4 }) },
      chest(k, S) { neckScarf(k, S); overShoulder(k, S, { rings: CASE.to(k) }); k.mirror(() => strap(k, S, [[2.16, .84], [2.23, .96], [2.38, 1.5], [2.5, 2.3], [2.53, PI]], 1.1, { m: 'frame', h: .35, d: 2.1, seg: 3 })); onShoulders(k, S, q => bars(q)) }, ...WATCH,
    })))
    rig.add('body', tur, k => real(k, () => {
      spare(k); k.at(...PHONE, () => inCm(k, () => telephoneEE8(k)), [0, PTURN, 0])
      // the thin strap of the glasses, slack between them and his collar
      for (const P of [[[.074, .965, .155], [.102, .92, .135], [.113, .888, .07], [.11, .9, .02], [.1, .916, -.006]], [[-.05, .965, .155], [-.062, .908, .125], [-.078, .874, .062], [-.1, .882, .01], [-.13, .915, -.07]]]) ribbon(k, P.map(p => [p, unit([p[0], .25, p[2] + .16])]), .011, .0035, { m: 'frame' })
      const c = onPhone(telephoneEE8.cordAt); k.tube([[-.081, 1.034, .043], [-.08, 1.0, .07], [-.11, .88, .17], [-.19, .62, .27], [-.28, .36, .31], [-.33, .27, .29], c], .0042, { m: 'ink', n: 6, step: 2 })
      const [a, b] = telephoneEE8.wireAt.map(onPhone); for (const p of [a, b]) k.tube([p, [p[0] - .01, .2, .1], [-.38, .06, .06], [-.4, .004, .0]], .0022, { m: 'ink', n: 3, step: 3 }); fieldWire(k, [[-.4, .004, 0], [-.43, .004, -.14], [-.36, .004, -.32], [-.4, .004, -.52]])
      k.at(-.02, .004, .5, () => inCm(k, () => mapBoard(k, { w: 25 })), [0, PI - .2, 0]); k.at(.1, .018, .46, () => inCm(k, () => pencil(k)), [0, .7, 0])
    }))
    rig.main = { ...g, mouth: [[0, LENS.at[1] * M, .24 * M]] }
    return { tur }
  },
}
