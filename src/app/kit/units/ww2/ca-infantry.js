// Canadian infantry in Italy: battledress of the Canadian make, a little greener than the British one, the red patch of the 1st Division on both sleeves. The dress itself is in uk-dress.js, the helmet in uk-dress-desert.js, the PIAT in uk-commandos.js.
import { surf, cloth, ribbon, soldier, face, dyed, hang, around, BELT } from './people.js'
import { kneeling } from './su-partisans.js'
import { piat } from './uk-commandos.js'
import { held } from './de-dress.js'
import * as D from './uk-dress.js'
import * as T from './uk-dress-desert.js'
export const models = {}

const PI = Math.PI
/**
 * The pad on the butt of the PIAT as photographs show it: a flat cushion of canvas, 24 cm high, 8.5 wide and 4.5 thick, with round ends, curved like a crescent so that its hollow side lies on the shoulder, a seam with piping along both edges of its narrow sides. In the centimetres of the PIAT, its front against the steel plate at z -33. m: canvas.
 */
export const piatPad = (k, { m = 'trim', high = 24, wide = 8.5, thick = 4.4, bend = 2.6, at = [0, -1, -35.2] } = {}) => k.at(...at, () => {
  // a goes around its outline as the man at the gun sees it from behind, s from the outline (1) to the middle (0) of a face; f: 1 the face to the front, -1 the one on the shoulder
  const H = high / 2, W = wide / 2, edge = a => { const c = Math.cos(a), n = Math.sin(a); return [Math.sign(n) * Math.abs(n) ** .5 * W, Math.sign(c) * Math.abs(c) ** .62 * H] }, curve = y => -bend * (y / H) ** 2, puff = (y, s) => thick / 2 * (.72 + .28 * (1 - s ** 3)) * (1 - .25 * (Math.abs(y) / H) ** 4)
  const on = (a, s, f, d = 0) => { const [x, y] = edge(a), u = 1 + d / W; return [x * s * u, y * s * (1 + d / H), curve(y * s) + f * puff(y * s, s)] }, ps = [0, .3, .6, .85, 1], n = 22
  for (const f of [1, -1]) surf(k, (p, q) => on(q * 2 * PI, p, f), { m, ps, qs: n, id: 88, turn: f < 0 }); surf(k, (p, q) => on(q * 2 * PI, 1, 1 - 2 * p, .35 * Math.sin(p * PI)), { m, ps: 2, qs: n, id: 88 })
  for (const f of [.8, -.8]) k.tube(Array.from({ length: n + 1 }, (_, i) => on(i / n * 2 * PI, 1, f, .3)), .26, { m, n: 4, step: 1 })
})
/** The PIAT of uk-commandos.js with that pad in the place of a straight one: the first turned or stacked piece that is drawn there in canvas behind the plate. */
const padded = { ...piat, draw(k, o = {}) {
  const loft = k.loft, own = Object.hasOwn(k, 'loft'), web = o.web ?? 'trim'; let done = false; k.loft = function (R, q = {}) { if (done || q.m !== web) return loft.call(this, R, q); done = true; this.at(0, 1.2, 35, () => piatPad(this, { m: web })) }
  try { piat.draw(k, { ...o, strap: null }) } finally { if (own) k.loft = loft; else delete k.loft }
  // its sling hangs on his left, free of the hand at the grip, from a ring at the clamp of the leg to one behind the cloth
  const S = Array.from({ length: 13 }, (_, i) => { const t = i / 12, g = Math.sin(t * PI) ** .8; return [[4.2 + g * 2.4, -2.2 - g * 11, 21.5 - t * 51.5], [.85, -.5, 0]] }); ribbon(k, S, 3, .4, { m: web, under: true })
  for (const z of [21.5, -30]) k.at(4.1, -1.4, z, () => k.tube(Array.from({ length: 9 }, (_, i) => [0, Math.sin(i * PI / 4) * 1.5, Math.cos(i * PI / 4) * 1.9]), .35, { m: 'metal', n: 5, step: 1 }))
} }

/** The signs of a man of the 1st Canadian Division on one sleeve: the title CANADA, light letters on khaki cloth, and below it the plain red oblong, 7.6 by 5 cm. For blouse({ badges }). text: what the title says, ground, red: the slots. */
export const oldRedPatch = (k, S, s, { text = 'CANADA', ground = 'main', red = 'rubber' } = {}) => dyed(k, { glow: ['trim', true] }, () => { D.title(k, S, s, { text, m: ground, letters: 'glow', w: 7.4, high: 1.3 }); D.redPatch(k, S, s, { m: red }) })

// A private of the Loyal Edmonton Regiment, 1st Canadian Infantry Division, in the streets of Ortona, December 1943: on one knee behind the corner of a house he has the PIAT in the shoulder and looks along its sights, a bomb lies in the trough. Battledress buttoned up to the neck, title and red patch, the flat helmet under its net, web belt and braces with the two pouches, the water bottle behind the right hip, the bayonet on the left, web anklets.
/** The waistband of the blouse of a man who kneels: no longer than the belt over it, so that the raised thigh has nothing to tear. */
const waistband = k => cloth(k, [[-.06, .02, .95, .7, .61, 2.3], [.02, .02, .98, .73, .64, 2.3], [.2, .02, .975, .72, .645, 2.3]], { m: 'main', n: 22, id: 67 })
const KNEEL = kneeling({ foot: [.76, 2.0], bones: { chest: .42, bow: .16, neck: 2.07, headZ: .44 } })
models['ca-inf-shock-section'] = {
  family: 'ca-infantry', real: true,
  paint: { main: '#686044', panel: '#4f4f38', trim: '#a69c74', frame: '#5d3d28', metal: '#38393a', rubber: '#b22a2c', glow: '#ffffff', accent: '#cf9a78', ink: '#15120f', glass: '#8d7a42' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.83, 2.1, .63], rot: [.02, .31, .01], right: [-.84, -.53, .07], left: [.77, -.62, .11] }, bones: KNEEL.bones, look: .28, more: KNEEL.more,
    gun: held(padded, { bar: [-.25, .97, -.03], back: [-.84, -.2, .5], fixed: true }, { at: [0, -3.4, 16], bar: [.22, -.09, .97], back: [-.4, -.92, 0], fixed: true }), gunOptions: { m: 'panel', shell: 'frame', band: 'glass' },
    coat: { ...D.blouse({ neck: 'closed', badges: (k, S, s) => oldRedPatch(k, S, s) }), pelvis: waistband }, legs: KNEEL.legs(D.serge(), { m: 'main', round: [.475, .5, .5] }),
    // the head leans over to the sights
    head(k) { k.at(0, 0, 0, () => { face(k, { who: 'b', beard: .7, tired: .7, hair: 'frame', look: 0 }); k.at(0, 0, -.01, () => T.dish(k, { net: 'main' }), [-.02, 0, 0]) }, [0, 0, .2]) },
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); /* behind the hip, clear of the raised thigh */ hang(k, S, BELT, around(S, BELT, .345), () => D.frog37(k), { off: 1.2, turn: .16 }); hang(k, S, BELT, around(S, BELT, -.33), () => D.bottle37(k, { m: 'panel' }), { off: 1 }) },
    chest(k, S) { D.straps37(k, S, { pack: false }); for (const s of [1, -1]) hang(k, S, .74, s * .56, () => D.pouch37(k), { off: .3 }) },
  }),
}
