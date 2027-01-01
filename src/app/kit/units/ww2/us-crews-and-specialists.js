// US crews and specialists: the aid man of a rifle company and the crewman of a tank. Also the bags of the aid man with their yoke, the red cross for helmet and arm, the dressing; the tank helmet with its goggles, the bib overall and the pistol under the arm, for whoever wears them.
// Colours as in us-dress.js: main the jacket, trim webbing, metal steel, rubber the helmet, accent skin, ink. The aid man has frame for wool, leather and hair together and panel for the red of the cross, because glass is painted with bright stripes; glow is white.
import { BELT, CM, STAND, around, cm, hang, lay, pen, ribbon, round, sack, shell, soldier, strap, surf } from './people.js'
import { lerp } from '../../forms.js'
import { canteen, fieldFace, fieldJacket41, firstAid, flat, helmetM1, ivy, painted, pistolBelt, pistolPouch, seam, sewn, shirtNeck, woolTrousers } from './us-dress.js'
import { greaseGun } from './us-engineers.js'
import { tankJacket } from './us-officers.js'
import { looseTrousers } from './us-riflemen.js'
import { goggles44 } from './us-scouts.js'
import { stance } from './uk-dress.js'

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
export const crossHelmet = ({ white = 'glow', red = 'panel', R = 5.3, discs = [[0, .5], [PI / 2, .52], [-PI / 2, .52], [PI, .52]] } = {}) => (k, H) => { for (const [a, t] of discs) { const F = painted(k, H, a, t); F.area(Array.from({ length: 24 }, (_, i) => [Math.sin(i / 12 * PI) * R, Math.cos(i / 12 * PI) * R]), white, .03); redCross(F, { red, r: 4.1, w: 1.3, d: .1 }) } }
/** The brassard on the left upper arm S: a white band of cloth, the red cross at the outer side. y: its middle from the shoulder, h: how wide, in centimetres. */
export const brassard = (k, S, { white = 'glow', red = 'panel', y = -.98, h = 10, v = -PI / 2 } = {}) => { strap(k, S, [[y, v - PI], [y, v], [y, v + PI]], h, { m: white, h: .3, d: .85, seg: 12 }); redCross(sewn(k, S, y, v), { red, r: 3.7, w: 1.2, d: 1.1 }) }
/** The yoke of the aid man, canvas: two broad padded straps over the shoulders that meet in a shield on the back; web straps with a slide and a hook run from them down to the bags. v: where the bags hang, front and rear corner. */
export const medicYoke = (k, S, { m = 'trim', front = 1.2, rear = 1.98 } = {}) => {
  flat(k, S, [[2.2, 2.45], [2.28, PI], [2.2, 2 * PI - 2.45], [1.86, 2 * PI - 2.5], [1.42, 2 * PI - 2.78], [1.28, PI], [1.42, 2.78], [1.86, 2.5]], { m, h: .06, size: .24 }); pen(k, S, [[2.2, PI], [1.75, PI], [1.32, PI]], .016, { even: true, d: .065 })
  k.mirror(() => {
    strap(k, S, [[1.4, .66], [1.75, .72], [2.04, .96], [2.2, 1.4], [2.16, 1.95], [2.0, 2.4], [1.8, 2.75]], 7.4, { m, h: .8, d: .8, seg: 6 }); strap(k, S, [[1.33, .65], [1.45, .66]], 5.6, { m, h: .9, d: .6, seg: 1 })
    for (const e of [-.105, .105]) seam(k, S, [[1.45, .66 + e * .9], [1.75, .72 + e], [2.06, .98 + e * 1.3]], .012)
    strap(k, S, [[1.5, .66], [1.1, .74], [.55, .86], [.06, front]], 2.6, { m, h: .45, d: 1.8, seg: 4 }); strap(k, S, [[1.5, PI - .3], [1.0, PI - .42], [.5, PI - .66], [.06, rear]], 2.6, { m, h: .45, d: 1.6, seg: 4 })
    lay(k, S, .8, .81, () => { box(k, 0, 0, 0, 3.6, 2.2, .7, 'metal', .1); box(k, 0, 0, .5, 2.6, 1, .4, m, 0) }, { off: 1.8 }); lay(k, S, 1.5, .665, () => { box(k, 0, 0, 0, 3.2, 5, .5, m, .05); snap(k, 0, 1, .5, 'metal', .55) }, { off: 1.6 })
  })
}
/** One bag of the aid man in centimetres from the middle of its upper edge: tall canvas, a rounded flap with a bound edge shut by one web tab with a buckle, below it the sewn band with its cord through the eyelets, a hook at each upper corner. short: its lower part folded up. */
export const medicBag = (k, { m = 'trim', w = 23, h = 28, d = 9.5, metal = 'metal', cord = 'rubber', short = false } = {}) => {
  const H = short ? 17 : h, W = w / 2; sack(k, w, H, d, { m, e: 6, top: .97, low: .97, n: 14 }); k.at(0, .2, d * .5, () => k.box(w * .97, 1.4, d * .96, { m, b: .5 }))
  const edge = Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1), y = -9.4 + 5.4 * Math.abs(x) ** 2.2; return [x * (W + .4), y] }); plate(k, [[-W - .3, .9], [W + .3, .9], ...edge.slice().reverse()], d - .1, .8, m, .2); k.tube(edge.map(([x, y]) => [x, y + .3, d + .7]), .42, { m, n: 5, step: 1 })
  box(k, 0, -8, d + .7, 3.2, 11.4, .6, m, 0); box(k, 0, -8.6, d + 1.1, 4.2, 2.6, .7, metal, .1); box(k, 0, -8.6, d + 1.5, 2.9, 1.1, .5, m, 0); box(k, 0, -13.6, d + .5, 3, 1.6, .9, metal, .1)
  if (!short) { plate(k, [[-W + 1.2, -H * .62], [W - 1.2, -H * .62], [W - 1.2, -H * .8], [-W + 1.2, -H * .8]], d + .2, .5, m, 0); for (const x of [-7.4, -2.5, 2.5, 7.4]) k.at(x, -H * .71, d + .85, () => k.box(2.6, .55, .5, { m: cord, b: .1 })) }
  for (const s of [1, -1]) { box(k, s * (W - .3), .6, d * .5 - 1.4, .9, 4.6, 2.8, m, 0); k.at(s * (W + .1), 3.9, d * .5, () => { k.lathe([[.9, -.25], [1.35, 0], [.9, .25]], { axis: 'x', n: 8, m: metal }); k.at(0, 2, 0, () => k.box(.6, 3, 1, { m: metal, b: .1 })) }) }
}
/** A roll of white bandage that is being unrolled between two hands: the roll in his right, the end in his left, 26 cm between them. */
export const bandage = { len: 26, grip: { at: [-13, 0, 0], bar: [-.3, 1, 0], thick: 4.4 }, grip2: { at: [13, 0, 0], bar: [.3, 1, 0], thick: 1.6 }, muzzle: 0, trigger: false, draw(k, { m = 'glow' } = {}) {
  k.at(-13, 0, .4, () => { k.lathe([[0, -3.9], [2.3, -3.9], [2.5, -3.6], [2.5, 3.6], [2.3, 3.9], [0, 3.9]], { n: 14, m }); for (const y of [3.95, -3.95]) k.at(0, y, 0, () => k.lathe([[1.3, -.03], [1.5, 0], [1.3, .03]], { n: 12, m: 'metal' })) })
  ribbon(k, [[-11, 0, 2.3], [-7, -1.2, 2.7], [-1, -2.9, 2.6], [5, -2.6, 2.0], [10, -.8, 1.2], [13.4, 0, .6], [15.2, -1.6, .6], [15.8, -6, 1.0], [15.4, -11, .8]].map((p, i) => [p, [i > 5 ? .35 : 0, i > 5 ? .1 : .25, 1]]), 7, .2, { m })
} }

// The aid man of a rifle company of the 4th Infantry Division, a private of the medical detachment, in the hedgerows of Normandy, June 1944: he hurries to a man who is down and unrolls a bandage on the way. Red crosses on white discs on the front, the sides and the back of his helmet, the brassard with the red cross on his left arm, below the ivy leaves; no weapon and no cartridge belt. The two tall canvas bags hang at his hips from the broad yoke on his shoulders, on the web belt two canteens and the small pouch with his own dressing. Light field jacket, brown wool trousers, canvas leggings.
models['us-inf-medic'] = {
  family: 'us-crews-and-specialists', real: true,
  paint: { main: '#97936b', panel: '#b3221c', trim: '#a7996b', frame: '#675239', metal: '#4a4c49', rubber: '#50543a', glow: '#f2f0e6', accent: '#dba684', ink: '#15120f', glass: '#8f9a9a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-13 * CM, 1.12, 1.92], rot: [-.25, 0, 0], right: [-.7, -1, -.5], left: [.7, -1, -.5], palm: [-1, 0, .6], palm2: [1, 0, .6] }, bones: { foot: [.66, 1.35, -1.25], hip: [.54, 5.0], waist: 5.9, bow: .22, chest: .06 }, look: .1,
    gun: bandage, coat: fieldJacket41({ shirt: 'frame', patchOn(k, S) { ivy(k, S, { y: -.27 }); brassard(k, S) } }), legs: woolTrousers({ m: 'frame' }),
    head(k) { fieldFace(k, { who: 'a', stubble: .5, tired: .8 }); helmetM1(k, { strap: 'back', dress: crossHelmet() }) },
    belt(k, S) { pistolBelt(k, S); firstAid(k, S, { at: -.1 }); canteen(k, S, { at: .43 }); canteen(k, S, { at: -.43 }); for (const s of [1, -1]) hang(k, S, BELT + .02, around(S, BELT, s * .26), () => medicBag(k), { off: 1.6 }) },
    chest: (k, S) => medicYoke(k, S),
  }),
}

// ================================================================ the crew of a tank
/**
 * The tank helmet of 1938: a hard round shell of dull brown olive with ten holes for air around its crown, a stitched leather band around the rim, a strap over the top, on each side an ear flap of olive leather bound in brown with the round hole for the receiver, before it a spring strap that hangs from its stud, a short flap in the neck. dress(k, H): what is on it, for example goggles44().
 * m: shell and flaps, leather: the brown leather, black: holes and receivers.
 */
export function tankHelmet(k, { m = 'rubber', leather = 'frame', black = 'ink', steel = 'metal', dress } = {}) {
  let H; cm(k, () => {
    H = shell(k, { top: 28.8, e: 2.15, z: -1.1, tilt: .04, bend: 1, m, id: 72, size: a => [round(19.6, 18.8, 18.2)(a), round(11.7, 10.7, 12.1)(a)], rim: a => [round(17.3, 15.4, 13.2)(a), .1] })
    const on = (a, t, d = 0) => { const n = H.normal(a, clamp(t, .02, .97)); return [H(a, t).map((x, i) => x + n[i] * d), n] }
    ribbon(k, Array.from({ length: 41 }, (_, i) => on(i / 40 * 2 * PI, .945, .1)), 2.3, .35, { m: leather }); ribbon(k, Array.from({ length: 41 }, (_, i) => on(i / 40 * 2 * PI, .88, .52)), .22, .05, { m: 'trim' })
    for (let i = 0; i < 10; i++) painted(k, H, i / 10 * 2 * PI, .37).area(Array.from({ length: 12 }, (_, j) => [Math.sin(j / 6 * PI) * 1.05, Math.cos(j / 6 * PI) * 1.05]), black, .02)
    ribbon(k, Array.from({ length: 25 }, (_, i) => { const t = (i / 12 - 1) * .93; return on(t < 0 ? -1.82 : 1.82, Math.max(.001, Math.abs(t)), .12) }), 2.3, .45, { m })
    // the neck: soft leather
    const N = (d, r = 0) => (p, q) => { const a = PI + lerp(-.92, .92, q), y = lerp(14.6, 9.4 + 2.6 * Math.abs(q * 2 - 1) ** 3, p), R = lerp(11.9, 10.6, p) + d; return [Math.sin(a) * R * .95, y, -1.1 + Math.cos(a) * R] }; surf(k, N(0), { m, ps: 3, qs: 12 }); surf(k, N(-.6), { m, ps: 2, qs: 12, turn: true }); k.tube(Array.from({ length: 13 }, (_, i) => N(-.3)(1, i / 12)), .42, { m: leather, n: 5, step: 1 })
    k.mirror(() => {
      const low = q => 5.4 + 5.2 * clamp((q - .36) / .64, 0, 1) ** 1.7 + 4.2 * clamp((.16 - q) / .16, 0, 1) ** 2, F = d => (p, q) => { const a = lerp(.86, 2.22, q), y = lerp(15.9 - 1.0 * q, low(q), p), R = lerp(8.9, 11.1, clamp((y - 5.4) / 10, 0, 1)) + d + .5 * Math.sin(p * PI); return [Math.sin(a) * R, y, -1.1 + Math.cos(a) * (R + .2)] }
      surf(k, F(.7), { m, ps: 6, qs: 14 }); surf(k, F(0), { m: leather, ps: 3, qs: 12, turn: true }); k.tube([...[0, .25, .5, .75].map(p => F(.35)(p, 0)), ...Array.from({ length: 13 }, (_, i) => F(.35)(1, i / 12)), ...[.75, .5, .25, 0].map(p => F(.35)(p, 1))], .55, { m: leather, n: 6, step: 1 })
      const a = 1.62, at = (y, b = a, d = .7) => { const R = lerp(8.9, 11.1, clamp((y - 5.4) / 10, 0, 1)) + d + .4; return [Math.sin(b) * R, y, -1.1 + Math.cos(b) * R] }
      k.at(...at(11.4), () => { k.lathe([[3.5, -.3], [3.5, .5], [3.1, .9], [2.6, .9], [2.3, .4], [0, .4]], { axis: 'z', n: 16, m }); k.lathe([[2.3, .4], [2.1, .75], [.9, .8], [0, .6]], { axis: 'z', n: 14, m: black }) }, [0, a, 0]); for (const [y, b] of [[7.2, 1.34], [15.0, 1.3], [14.8, 2.0]]) k.at(...at(y, b), () => k.lathe([[.75, 0], [.5, .4], [0, .45]], { axis: 'z', n: 8, m: steel }), [0, b, 0])
      const [p, n] = on(1.0, .74, .5), P = [[p, n], ...[[1.02, 15.4, 1.6], [1.04, 12.4, 1.5], [1.05, 9.4, 1.2], [1.04, 7.4, .9]].map(([b, y, d]) => [at(y, b, d), [Math.sin(b), 0, Math.cos(b)]])]; ribbon(k, P, 2.0, .4, { m: leather, under: true }); k.at(...p, () => k.lathe([[.8, .3], [.55, .8], [0, .85]], { axis: 'z', n: 8, m: steel }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0])
    })
    dress?.(k, H)
  }); return H
}
/** Where on the left arm S, near the height y, a badge with a red in the slot glass lies between two of its bright stripes. down, up: how far the red reaches, in centimetres. */
const calm = (S, y, v, down, up) => { const x = S(S.to(y), v)[0], want = clamp((.62 - (down + up) * CM * 1.54) / 2, 0, .31) + down * CM * 1.54; let best = y, far = 9; for (let n = -4; n < 5; n++) { const q = ((want - .2 + n) / 1.1 - x) / 1.4; if (Math.abs(q - y) < far) { far = Math.abs(q - y); best = q } } return best }
/** The triangle of an armoured division: yellow above, blue on the left of him who looks at it, red on the right; the black number at the top, across the middle a black track, its gun that slants down to the right and a red flash that rises to the right. number: 2 or 3. */
export const armourPatch = (k, S, { number = 3, yellow = 'glow', blue = 'panel', red = 'glass', y = -.32, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, calm(S, y, v, 3.4, 1.6), v); B.area([[0, 5.3], [5.5, -4], [-5.5, -4]], 'rubber', .1, { from: [0, -.9] }); B.area([[0, 4.6], [2.55, .55], [0, -.7], [-2.55, .55]], yellow, .18); B.area([[-2.55, .55], [0, -.7], [0, -3.6], [-4.9, -3.6]], blue, .18); B.area([[2.55, .55], [4.9, -3.6], [0, -3.6], [0, -.7]], red, .18)
  B.stroke((number === 2 ? [[-.6, 2.9], [-.3, 3.4], [.3, 3.4], [.55, 2.9], [-.6, 1.7], [.65, 1.7]] : [[-.55, 3.4], [.5, 3.4], [0, 2.75], [.55, 2.3], [.35, 1.75], [-.55, 1.75]]), .38, 'ink', .28)
  const L = Array.from({ length: 17 }, (_, i) => [Math.sin(i / 8 * PI) * 2.7, -.25 + Math.cos(i / 8 * PI) * .95]); B.stroke(L, .36, 'ink', .26); B.stroke([[-2.0, .65], [1.9, -.85]], .72, 'ink', .3); B.stroke([[-1.8, -2.0], [-.35, -.5], [-.75, -.4], [.75, .75], [.4, .85], [1.8, 1.9]], .5, red, .36)
}
/** The shoulder holster M3 with its pistol, brown leather, on the left breast: the butt looks to his right hand, a small strap with a snap holds it; one long strap goes up over the right shoulder, across the back and comes round under the left arm. Down at the end of the holster the loop for the belt. */
export const shoulderHolster = (k, S, { m = 'frame', steel = 'metal', grips = 'rubber', y = 1.3, v = .72, d = 1.3 } = {}) => {
  strap(k, S, [[y - .02, v - .14], [1.6, .12], [1.92, -.56], [2.2, -1.22], [2.22, -1.7], [1.95, -2.35], [1.5, -PI], [1.1, -3.85], [.92, -4.6], [.86, v + .34 - 2 * PI]], 2.3, { m, h: .4, d: .9, seg: 4 })
  hang(k, S, y, v, () => {
    plate(k, [[-5.6, -.6], [-3, 1.9], [1.6, 2.1], [4.6, .6], [5.6, -3], [5.2, -13], [3.4, -27], [-2.4, -27], [-4, -17], [-6.6, -9], [-6.8, -4]], 0, .6, m, .2)
    // the pistol: slide and frame go down into it, the grip lies across
    k.at(3, -4.6, 2, () => k.box(2.9, 11, 2.5, { m: steel, b: .3 })); plate(k, [[2.4, -3.4], [2.4, -8.6], [-1.6, -8.2], [-8.4, -6.6], [-9.2, -2.2], [-1.4, -3]], .9, 2.1, steel, .4); plate(k, [[-1.2, -3.9], [-1.4, -7.6], [-7.6, -6], [-8.2, -2.9]], 2.9, .4, grips, .1); k.at(5.1, -1.2, 2, () => k.box(2.2, 1.6, 1.1, { m: steel, b: .3 }))
    plate(k, [[-4.9, -9.6], [5.5, -9.6], [5.1, -14], [3.6, -27], [-2.6, -27], [-4.2, -17]], .5, 3.2, m, .7); plate(k, [[1.2, 1], [2.8, .4], [-2.6, -12.2], [-4.2, -11.6]], 3.3, .5, m, .1); snap(k, -3, -11.2, 3.9, 'metal', .85); box(k, .6, -29, .4, 1.9, 4.6, .5, m, .1); snap(k, .6, -26, 3.6, 'metal', .7)
  }, { off: d })
}
/** The winter trousers of the tank troops, the bib overall: thick tan cotton over wool, straight and full, a zipper in front down from the bib, snaps at the ankles. The bib itself lies under the jacket. */
export const bibOverall = ({ m = 'main', shoe = 'frame', fat = .075 } = {}) => { const T = looseTrousers({ m, shoe, fat, cap: false }); return { ...T, shin(k, b, s) { const S = T.shin(k, b, s); seam(k, S, [[-b + .32, .9], [-b + .32, 1.6], [-b + .32, 2.3]], .014); for (const v of [1.5, 1.9]) lay(k, S, -b + .1, v, () => snap(k, 0, 0, 0, 'metal', .7), { d: .02 }); seam(k, S, [[0, PI / 2], [-1.1, PI / 2], [-b, PI / 2]], .007); return S }, thigh(k, a, s) { const S = T.thigh(k, a, s); seam(k, S, [[.05, PI / 2], [-1.1, PI / 2], [-a, PI / 2]], .007); return S } } }

// The gunner of a Sherman of the 3rd Armored Division, by Stolberg in the Rhineland, November 1944: just out of his hatch, he pushes the goggles up on the hard tank helmet with its ear flaps and looks round, the M3 with its wire stock drawn out in his right hand. The short tan winter jacket with its knitted collar, cuffs and waistband, the thick bib overall of the same cloth down to the shoes; the pistol in the shoulder holster on his left breast, on the web belt magazines for it and the small pouch with the dressing. The triangle of the armoured troops with the 3 on the left sleeve.
models['us-inf-crewman-m3'] = {
  family: 'us-crews-and-specialists', real: true,
  paint: { main: '#a38f62', panel: '#2d4d95', trim: '#b2a577', frame: '#5b3826', metal: '#464b4b', rubber: '#5a5233', glow: '#e0ad2a', accent: '#d2a07d', ink: '#15120f', glass: '#ab2b21' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.26, .26, 1.06], rot: [-.52, .28, 0], right: [-.7, -.6, -.9], free: true }, bones: { ...STAND, foot: [.66, .7, -.6], hip: [.54, 5.28], waist: 6.18, bow: .02, chest: -.06 }, look: .16,
    gun: greaseGun, gunOptions: { strap: null }, left: { at: [.62, 3.42, .78], rot: [0, 0, 0], grip: { at: [0, 0, 0], bar: [1, 1, 0], back: [0, 0, 1], thick: 1.6, pole: [1, -.7, .1] }, swing: .01 },
    coat: tankJacket({ open: 1.86, hip: .07, neck: (k, S) => shirtNeck(k, S, { m: 'rubber', low: 1.7, stud: 'ink' }), patchOn: (k, S) => armourPatch(k, S) }), legs: bibOverall(),
    head(k) { fieldFace(k, { who: { nose: .45, brow: .75, eye: .55, jaw: .15, chin: .55, cheek: .55, lips: .5, lid: .5, iris: 'frame', brows: [.05, 1.15, .2], mouth: [2.5, .06] }, stubble: .5, tired: .9 }); tankHelmet(k, { dress: goggles44({ band: 'rubber', rubber: 'ink', lens: 'metal', t: .64 }) }) },
    belt(k, S) { pistolBelt(k, S); pistolPouch(k, S, { at: -.1 }); firstAid(k, S, { at: .26 }) },
    chest: (k, S) => shoulderHolster(k, S),
    more: stance({ left: [.62, .3, .26], right: [.68, -.34, .4], tilt: -.02 }),
  }),
}
