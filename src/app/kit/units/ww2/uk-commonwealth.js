// Commonwealth and Polish soldiers of the British armies in North Africa and Italy: an Australian, a Gurkha, a Pole.
import { lerp } from '../../forms.js'
import { soldier, STAND, face, dyed, hang, around, cm, CM, BELT } from './people.js'
import { slungWeapon } from './us-riflemen.js'
import * as D from './uk-dress.js'
import * as T from './uk-dress-desert.js'
export const models = {}

const PI = Math.PI

// ================================================================ the Australian
// The rifle on his right shoulder, the muzzle up, the thumb behind the sling
const SLUNG = slungWeapon(T.smle, {
  at: [-1.3, .1, -.95], rot: [-PI / 2 - .05, .1, .05], hand: [-.9, 1.3, .86], back: [-.6, .1, .8], pole: [-.7, -1, -.5], slot: 'trim', w: 3,
  path: [[-1.28, 2.62, -.84], [-1.14, 2.52, -.46], [-.9, 2.36, -.06], [-.86, 2.26, .26], [-.92, 1.97, .52], [-.92, 1.64, .72], [-.9, 1.3, .86], [-.97, .92, .84], [-1.05, .52, .5], [-1.11, .1, .2], [-1.15, -.5, .06], [-1.18, -1.26, -.06]],
})
// The free left arm of a man who marches: it swings forward, the hand half closed
const SWING = { at: [1.5, -.98, 1.02], rot: [0, 0, 0], draw: () => {}, grip: { at: [0, 0, 0], bar: [-.12, .42, 1], back: [1, .05, .15], thick: 1.2, pole: [.55, -.15, -1] }, swing: .05 }
// A private of the 9th Australian Division who marches up to the line at Tobruk, September 1941: felt hat with its left side hooked up under the rising sun, drill shirt that is pulled over the head, its sleeves turned up, wide shorts, hose tops turned down over short puttees, brown boots without toe caps, web equipment of 1937, the long bayonet, the SMLE on his shoulder.
models['au-inf-rifleman'] = {
  family: 'uk-commonwealth', real: true,
  paint: { main: '#b59f70', panel: '#a8915f', trim: '#b9a878', frame: '#6b452b', metal: '#3a3b3a', rubber: '#85714b', glow: '#ffffff', accent: '#c98d66', ink: '#17120e', glass: '#8a6a35' },
  build: (rig, u) => soldier(rig, u, {
    ...SLUNG, bones: { ...STAND, foot: [.56, -1.15, 1.2], hip: [.54, 5.18], waist: 6.08, bow: .07, chest: -.04 }, look: .16,
    left: SWING,
    coat: T.drillShirt(), legs: T.shorts({ hose: { m: 'rubber' } }),
    head(k) { face(k, { who: 'a', beard: .4, tired: .6, look: .2 }); T.slouchHat(k, { badge: T.risingSun }) },
    belt(k, S) { D.belt37(k, S); hang(k, S, BELT, around(S, BELT, .25), () => D.frog37(k, { sword: true }), { off: 1.2 }); hang(k, S, BELT, around(S, BELT, -.4), () => D.bottle37(k, { m: 'rubber' }), { off: 1 }) },
    chest(k, S) { D.straps37(k, S); T.packTail(k, S); for (const s of [1, -1]) hang(k, S, .74, s * .56, () => D.pouch37(k), { off: .3 }) },
    back: (k, S) => hang(k, S, 2.08, PI, () => D.pack37(k), { off: 1 }),
  }),
}

// ================================================================ the Gurkha
// A rifleman of a Gurkha battalion of the 4th Indian Division who charges up a hill in southern Tunisia, 16 March 1943: battledress in the cold of the spring, a helmet with sand in its paint, short puttees, web equipment with the small pack, the empty sheath of the kukri behind his right hip. The kukri is held out in his right hand, the SMLE in his left, the bottle at the small of his back as in the photographs from Italy.
models['in-inf-gurkha'] = {
  family: 'uk-commonwealth', real: true,
  paint: { main: '#77673f', panel: '#94804f', trim: '#b8a97c', frame: '#67422a', metal: '#3d3f40', rubber: '#2e221b', glow: '#ffffff', accent: '#b98156', ink: '#15110e', glass: '#a88642' },
  build: (rig, u) => soldier(rig, u, {
    pose: { free: true, place: [-.65, 2.48, 3.5], rot: [-1.47, .14, .35], right: [-.85, -.75, -.1] }, bones: { scale: .287, hip: [.56, 4.86], foot: [.66, 1.7, -1.5], waist: 5.74, bow: .4, chest: .12 }, look: -.05,
    gun: T.kukri, left: { at: [1.47, -1.17, .72], rot: [-.24, -.06, -.05], draw: k => cm(k, () => T.smle.draw(k, { sag: 6 })), grip: { at: [0, -3.2 * CM, 15 * CM], bar: [.04, .13, .99], back: [.95, -.32, .01], fixed: true, thick: 2.6, pole: [.8, .05, -.6] }, swing: .03 },
    coat: D.blouse({ neck: 'closed' }), legs: D.serge({ wear: T.shortPuttees({ m: 'panel', y: 1.7 }) }),
    head(k) { face(k, { who: { nose: .05, brow: -.5, eye: -.5, jaw: .55, chin: .1, cheek: 1.3, lips: .2, lid: .85, iris: 'ink', brows: [.15, .8, 0], mouth: [2.6, -.05] }, tired: .6, hair: 'ink' }); k.at(0, 0, -.02, () => T.dish(k), [-.01, 0, -.03]) },
    belt(k, S) { T.slackBack(k, S, D.blouseShape(), .4, { high: .78, mid: .2 }); for (const s of [1, -1]) T.slackStrap(k, S, around(S, BELT, .5 + s * .104), { turn: -s * .33, rise: .04, w: 2.7 }); D.belt37(k, S); hang(k, S, BELT, around(S, BELT, .24), () => D.frog37(k, { sword: true }), { off: 1.2 }); hang(k, S, BELT, around(S, BELT, .49), () => D.bottle37(k, { m: 'panel' }), { off: 1 }); hang(k, S, BELT - .02, around(S, BELT, -.36), () => T.kukriSheath(k, { lean: .42 }), { off: 1 }) },
    chest(k, S) { D.straps37(k, S); T.packTail(k, S); for (const s of [1, -1]) hang(k, S, .74, s * .56, () => D.pouch37(k), { off: .3 }) },
    back: (k, S) => hang(k, S, 2.08, PI, () => D.pack37(k), { off: 1 }),
  }),
}

// ================================================================ the Pole
/** The sign of the Polish II Corps, after a sewn one of 1944: a red shield 5 cm high with a rim of pale thread, and on it the mermaid of Warsaw: the curved sword in her raised right hand lies arched over her head, a round shield before her left side, her tail bends down to one side and curls up to the other, where it ends in a fin. m: red, silver: the slot of the thread. */
export const mermaid = (k, S, s, { m = 'rubber', silver = 'glow', y = -.5 } = {}) => {
  const B = D.sewn(k, S, s, y, { text: true, id: 91 }), rim = [[0, 2.36], [1, 2.0], [1.98, 1.8], [2.1, .35], [1.85, -.72], [1.2, -1.63], [0, -2.42]], shield = e => [...rim, ...rim.slice(1, -1).reverse().map(([x, h]) => [-x, h])].map(([x, h]) => [x * e, h * e])
  B.cloth(shield(1), m, { d: .008 }); B.cloth(shield(.94), silver, { d: .014 }); B.cloth(shield(.85), m, { d: .02 })
  // a band of thread along [x, y, width] places, and a round patch
  const d = .03, G = ([x, h]) => [x * 1.05 - .04, h * 1.02 - .05], band = L => B.cloth((() => { const E = L.map(([x, h, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1; return [[x - t[1] / l * w / 2, h + t[0] / l * w / 2], [x + t[1] / l * w / 2, h - t[0] / l * w / 2]] }); return [...E.map(e => e[0]), ...E.map(e => e[1]).reverse()].map(G) })(), silver, { d, size: .3 })
  const disc = (x, h, a, b = a, slot = silver, o = d) => B.cloth(Array.from({ length: 10 }, (_, i) => G([x + Math.sin(i / 5 * PI) * a, h + Math.cos(i / 5 * PI) * b])), slot, { d: o, size: .3 })
  disc(.2, .8, .27, .31); band([[-.1, .36, .22], [-.68, .46, .22], [-.74, .85, .18], [-.7, 1.28, .18]]); band([[-.86, 1.2, .14], [-.5, 1.34, .17], [0, 1.45, .2], [.45, 1.46, .18], [.95, 1.3, .05]])
  band([[.16, .55, .5], [.14, .2, .5], [.06, -.15, .36], [-.02, -.45, .52], [-.32, -.8, .46], [-.5, -1.12, .38], [-.38, -1.46, .32], [-.02, -1.58, .26], [.3, -1.4, .18], [.46, -1.16, .14]]); band([[.08, -.86, .05], [.28, -1.02, .22], [.46, -1.14, .26], [.62, -1.24, .22], [.86, -1.42, .05]])
  disc(.62, .02, .52, .52, m, .036); disc(.62, .02, .43, .43, silver, .042)
}
/** The place (p from the fold to the edge, q from the wearer's left point round to the right one) on the open collar that D.blouse() draws on S, d off it. */
const onCollar = S => (p, q, d = .05) => {
  const g = .5, a = lerp(g, 2 * PI - g, q), sn = Math.sin(a), c = Math.cos(a), e = Math.exp(-((Math.min(q, 1 - q) / .12) ** 2)), back = (1 - c) / 2, r = lerp(.405 + .04 * (1 - back), .63 + .02 * e, p ** .85) + d, x = sn * r * 1.02, z = .01 + c * r * .95 + e * p * .1, y = lerp(2.34, 2.6, back ** .8) - p * (.25 + .26 * e) + .05 * Math.sin(p * PI)
  let lo = 0, hi = S.n * .5; const v = Math.atan2(x, z), R = Math.hypot(x, z); for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, o = S(m, v); if (Math.hypot(o[0], o[2]) < R) lo = m; else hi = m } return [x, Math.max(y, p > .3 ? S((lo + hi) / 2, v)[1] + .012 + d * .6 : -9), z]
}
/** The pennants of the Polish cavalry on both points of the collar: 33 by 20 mm with two tails that look back, the upper half in one colour, the lower in another, a small pale badge on it. up, low, badge: their slots. For blouse({ over }). */
export const pennants = (k, S, { up = 'glass', low = 'rubber', badge = 'glow' } = {}) => {
  const at = onCollar(S); for (const s of [1, -1]) {
    // x from the front edge back, y up: both in centimetres on the collar; all quads of one list are one piece of cloth
    const on = ([x, y], d) => { const q = .018 + x * .0172; return at(.62 - y * .13, s > 0 ? q : 1 - q, .05 + d) }, piece = (quads, m, d) => k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const Q of quads) { const P = Q.map(p => on(p, d)); for (let i = 1; i + 1 < P.length; i++) { const T = [P[0], P[i], P[i + 1]], u = T[1].map((e, j) => e - T[0][j]), v = T[2].map((e, j) => e - T[0][j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[1] + n[2] < 0) T.reverse(); k.tri(...T, [s * .3, .6, .75]) } } })
    const half = h => [0, .75, 1.5].map(a => [[a, 0], [a + .75, 0], [a + .75, h], [a, h]]).concat([[[2.25, 0], [3.3, h], [2.25, h]]]); piece(half(1), up, 0); piece(half(-1), low, 0)
    piece([[[.55, .1], [.75, -.35], [.9, -.15], [.78, .15]], [[.75, -.35], [1.1, -.55], [1.1, -.3], [.9, -.15]], [[1.1, -.55], [1.45, -.35], [1.3, -.15], [1.1, -.3]], [[1.45, -.35], [1.65, .1], [1.42, .15], [1.3, -.15]], [[1.02, -.3], [1.18, -.3], [1.4, .55], [1.1, .15]], [[1.02, -.3], [1.1, .15], [.8, .55]]], badge, .012)
  }
}
// An uhlan of the Carpathian Lancers Regiment, which fought on foot above Monte Cassino, on the ridge of Passo Corno, 19 May 1944: battledress with the collar open, the red title POLAND on both sleeves, the mermaid of the II Corps on the left one, on the collar the pennants of the regiment in blue and amaranth; a helmet under a net, web equipment with blackened fittings, the small pack, anklets, the No. 4 rifle held across his body.
models['pl-inf-lancer'] = {
  family: 'uk-commonwealth', real: true,
  paint: { main: '#6e5f42', panel: '#5f5a3c', trim: '#a3976c', frame: '#70472b', metal: '#3a3b3c', rubber: '#a3202f', glow: '#ffffff', accent: '#d6a27d', ink: '#15120f', glass: '#4f86b5' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.71, .6, 1.5], rot: [-.53, .84, .03], right: [-.51, -.62, -.6], left: [.65, -.76, 0], palm: [-.99, .08, -.09], palm2: [-.41, -.91, 0] }, bones: { hip: [.54, 5.1], foot: [.72, 1.15, -.85], waist: 6.0, bow: .1, chest: .22 }, look: .34, gun: D.no4, gunOptions: { sag: 7 },
    coat: D.blouse({ shirt: 'trim', badges(k, S, s) { dyed(k, { glow: ['trim', true] }, () => { D.title(k, S, s, { text: 'POLAND', letters: 'glow', w: 8.2 }); if (s > 0) mermaid(k, S, s) }) }, over(k, S) { dyed(k, { glow: ['trim', true] }, () => pennants(k, S)) } }),
    legs: D.serge({ metal: 'metal' }),
    head(k) { face(k, { who: 'd', beard: .5, tired: .9, hair: 'frame', look: .2 }); k.at(0, 0, -.01, () => T.dish(k, { net: 'main' }), [.01, 0, .04]) },
    belt(k, S) { D.belt37(k, S, { metal: 'metal' }); hang(k, S, BELT, around(S, BELT, .24), () => D.frog37(k), { off: 1.2 }); hang(k, S, BELT, around(S, BELT, -.33), () => D.bottle37(k, { m: 'panel', metal: 'metal' }), { off: 1 }) },
    chest(k, S) { D.straps37(k, S, { metal: 'metal' }); T.packTail(k, S); for (const s of [1, -1]) hang(k, S, .74, s * .56, () => D.pouch37(k, { metal: 'metal' }), { off: .3 }) },
    back: (k, S) => hang(k, S, 2.08, PI, () => D.pack37(k, { metal: 'metal', cape: 'panel' }), { off: 1 }),
  }),
}
