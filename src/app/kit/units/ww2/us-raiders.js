// US Rangers and raiders. Also the M9 bazooka and the bag for its rockets, for whoever carries them.
import { hang, ribbon, sack, soldier, surf } from './people.js'
import { fin, lerp } from '../../forms.js'
import { canteen, fieldFace, fieldJacket41, firstAid, haversack, helmetM1, holster, maskBag, packStraps, pistolBelt, pistolPouch, rangers, slingStrap, woolTrousers } from './us-dress.js'

export { assaultMask } from './us-dress.js'

export const models = {}
const PI = Math.PI

/** The bazooka M9: 1.55 m of steel pipe that comes apart in its middle, a wide funnel of sheet at the muzzle against the flash (the early kind, as the Rangers of June 1944 had it), a guard of wire around the breech, a grip and a trigger box of metal, and a bent iron bar for the shoulder instead of wood. m: the slot of the pipe. */
export const m9 = { len: 155, grip: { at: [0, -9.4, 0], bar: [0, 1, .06], thick: 1.9 }, grip2: { at: [0, -4.2, 23], thick: 3.2, pole: [.5, -1, .1] }, muzzle: 74, shoulder: -34, r: 3.7, draw(k, { m = 'panel', sling = true } = {}) {
  const turn = (prof, slot = m, n = 14) => k.lathe(prof, { axis: 'z', n, m: slot }), box = (x, y, z, w, h, l, slot = 'metal', b = .2) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b }))
  turn([[3.1, -73], [3.7, -73], [3.7, 3]]); turn([[3.6, 6], [3.6, 75.4], [3.1, 75.4], [3.1, 73]]); k.lathe([[0, 73.6], [3.2, 73.6]].reverse(), { axis: 'z', n: 12, m: 'ink' }); turn([[3.7, 67.6], [4.4, 68], [9.8, 72.6], [10.2, 72.7], [10.2, 73.2], [9.7, 73.2], [4.2, 69.2], [3.7, 69.2]], m, 20); k.lathe([[0, -72.4], [3.2, -72.4]], { axis: 'z', n: 12, m: 'ink' })
  // the coupling in the middle with its lever, the bands
  turn([[3.7, 2], [4.5, 2.2], [4.5, 7.4], [3.6, 7.6]], 'metal'); box(-1.6, 4.8, 4.4, 4.6, 1, 2.4); for (const z of [-64, -46]) turn([[3.7, z - 1], [4.2, z - .8], [4.2, z + .8], [3.7, z + 1]], 'metal')
  // the wire guard of the breech
  turn([[5.9, -81], [6.7, -80.6], [6.7, -79.2], [5.9, -78.8]], 'metal', 16); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.tube([[0, 3.7, -71], [0, 4.4, -75], [0, 6.2, -79.8]], .6, { m: 'metal', n: 4, step: 1 }), [0, 0, i / 4 * 2 * PI + .3])
  // the grip, its trigger, the box of the magneto, the bar for the shoulder
  fin(k, [[-2.3, -3.2], [2.3, -3.2], [2, -16], [-2.2, -16]], 3.2, { m: 'metal', b: .5 }); k.tube([[0, -4, 2.6], [0, -7.4, 5.4], [0, -11.4, 5], [0, -12.6, 2]], .4, { m: 'metal', n: 4, step: 1 }); box(0, -6, -11, 3.4, 5.2, 8.4); box(0, -4.2, -11, 4.4, 1.6, 11)
  k.mirror(() => k.tube([[1.5, -3.4, -46], [1.6, -6, -44.4], [1.6, -8.4, -36], [1.6, -12, -28], [1.6, -18, -23.4], [0, -19.2, -22.6]], .62, { m: 'metal', n: 4, step: 1 })); k.mirror(() => k.tube([[0, -19.2, -22.6], [1.6, -17, -22], [1.6, -3.4, -22.8]], .62, { m: 'metal', n: 4, step: 1 }))
  // the sight at the left, the catch for the sling, the sling
  box(4.6, 1.8, 11, 1.4, 4.4, 5); box(5.4, 2.6, 11, .6, 3, 3.4, 'ink', 0); box(0, -4.6, 61, 1.6, 1.8, 2.6)
  if (sling) ribbon(k, Array.from({ length: 9 }, (_, i) => { const t = i / 8, z = lerp(-70, 1, t), y = -4 - 12 * t ** 1.4 - Math.sin(t * PI) * 9; return [[0, y, z], [0, 1, 0]] }), 2.8, .4, { m: 'trim' })
} }
/** The rocket of the bazooka, 55 long, its nose up at y = 0. m: its steel. */
export const bazookaRocket = (k, { m = 'panel' } = {}) => { k.lathe([[0, -26], [1.8, -26], [2.9, -20], [2.9, -5], [2.2, -1.6], [0, 0]], { n: 9, m }); k.lathe([[1.5, -54], [1.6, -26]], { n: 7, m }) }
/** The canvas bag for three rockets, tall and flat, open: two noses look out of it. */
export const rocketBag = (k, { m = 'trim', rocket = 'panel' } = {}) => {
  for (const [x, y] of [[-5, 9], [4.6, 7]]) k.at(x, y, 5, () => bazookaRocket(k, { m: rocket })); sack(k, 22, 45, 10, { m, e: 7, top: .95, low: .95 }); k.at(0, .2, 5, () => k.box(22.4, 1.6, 10.2, { m, b: .4 }));
  k.at(0, -33, 10.2, () => k.box(12, 10, 1.6, { m, b: .5 })); for (const x of [-7.5, 7.5]) k.at(x, -11, 10.3, () => k.box(2.4, 20, .8, { m, b: 0 }))
}
/** The orange lozenge with the black number of the battalion, low on the back of a Ranger's helmet above the strap: give it to helmetM1 as dress. n: '2' or '5', null for none. */
export const lozenge = (k, H, { m = 'glow', n = '2', t0 = .6 } = {}) => {
  const on = (x, y, d) => { const a = PI + x, t = t0 - y, w = H.normal(a, t); return H(a, t).map((q, i) => q + w[i] * d) }
  surf(k, (p, q) => { const y = p * 2 - 1; return on((q * 2 - 1) * (1.001 - Math.abs(y)) * .4, -y * .15, .06) }, { m, ps: 8, qs: 4, id: 72 })
  const L = { 2: [[-.075, .045], [-.03, .075], [.045, .07], [.07, .035], [.02, -.02], [-.085, -.075], [.085, -.075]], 5: [[.07, .075], [-.05, .075], [-.065, .01], [.03, .015], [.075, -.025], [.03, -.07], [-.075, -.065]] }[n]
  if (L) for (let i = 0; i + 1 < L.length; i++) ribbon(k, [0, .5, 1].map(f => { const p = on(lerp(L[i][0], L[i + 1][0], f), lerp(L[i][1], L[i + 1][1], f), .1), o = on(lerp(L[i][0], L[i + 1][0], f), lerp(L[i][1], L[i + 1][1], f), 1.1); return [p, o.map((x, j) => (x - p[j]))] }), .75, .1, { m: 'ink', id: 72 })
}

// A private first class of the 2nd Ranger Battalion on the bluffs over Omaha Beach, 6 June 1944, his feet braced, about to fire: the M9 bazooka on his shoulder, a long dark pipe with a coupling in the middle, a wide funnel at the muzzle and wire around the breech; the bare deep helmet with the orange lozenge low on its back, a light field jacket with the blue diamond, brown wool trousers over tall laced boots. The black bag of the assault gas mask on his breast, the haversack behind, a pistol, a tall canvas bag with rockets.
models['us-inf-ranger-bazooka'] = {
  family: 'us-raiders', real: true,
  paint: { main: '#a4996f', panel: '#67583a', trim: '#a8986b', frame: '#5b3828', metal: '#3b3f45', rubber: '#4d5138', glow: '#b8400a', accent: '#d39d78', ink: '#15120f', glass: '#e9e4d2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.98, 2.5, .1], rot: [-.07, .05, 0], right: [-.55, -1, -.05], left: [.35, -1, .1] }, gun: m9, gunOptions: { m: 'rubber', sling: false }, bones: { foot: [.86, 1.3, -1.02], waist: 5.72, hip: [.55, 4.82], bow: .04 }, look: .02,
    coat: fieldJacket41({ patchOn: rangers }), legs: woolTrousers({ tall: true }),
    head(k) { fieldFace(k, { who: 'd', stubble: .6, beard: 'moustache' }); helmetM1(k, { strap: 'back', dress: (q, H) => lozenge(q, H) }) },
    belt(k, S) { pistolBelt(k, S); holster(k, S, { at: -.22 }); firstAid(k, S, { at: -.1 }); pistolPouch(k, S); canteen(k, S, { at: .42 }) },
    chest(k, S) { packStraps(k, S); slingStrap(k, S, { d: 1.6 }); maskBag(k, S); hang(k, S, .3, 1.75, () => rocketBag(k, { rocket: 'rubber' }), { off: 2.6 }) },
    back: (k, S) => haversack(k, S, { blade: false }),
  }),
}
