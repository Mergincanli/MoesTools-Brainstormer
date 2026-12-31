// British Royal Engineers: the sapper with pickaxe and shovel, and his tools, his mine and the flash of his corps, for whoever carries them. His dress is in uk-dress.js.
import { soldier, face, hang, sack, around, BELT } from './people.js'
import { TRAIL, atTheTrail } from './de-line-infantry.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

/** The large shovel of the army, in centimetres along Y, its blade up: 98 long, a round-nosed blade that bends a little, a straight shaft, a handle across its end. m: steel, wood: the shaft. */
export const shovel = (k, { m = 'metal', wood = 'frame' } = {}) => {
  k.at(0, 60, .4, () => { k.at(0, 0, 0, () => k.plate([[-9.6, 0], [9.6, 0], [11.4, -4], [11.4, -20], [8.6, -27], [3.6, -31], [-3.6, -31], [-8.6, -27], [-11.4, -20], [-11.4, -4]], 1.1, { m, b: .3 }), [PI / 2, 0, 0]); k.at(0, 5, 1.0, () => k.box(3.2, 22, 1.6, { m, b: .3 })) }, [-.07, 0, 0])
  k.lathe([[1.75, 0], [1.6, 40], [1.75, 62]], { n: 8, m: wood }); k.at(-6.4, 0, 0, () => k.lathe([[0, 0], [1.8, .4], [2, 6.4], [1.8, 12.4], [0, 12.8]], { axis: 'x', n: 8, m: wood }))
}
/** The pickaxe, in centimetres along Y, its head up: a helve of 92 that grows thicker towards the head, a bent head of 60 with a point at one end and a chisel at the other. */
export const pick = (k, { m = 'metal', wood = 'frame', l = 88 } = {}) => {
  k.at(0, 0, 0, () => k.lathe([[0, 0], [2.0, .5], [1.6, 8], [1.7, l - 18], [2.6, l - 4], [2.6, l + 3], [0, l + 3.4]], { n: 8, m: wood }), [0, 0, 0], [1, 1, .8])
  const arc = [[-31, -8, .5, .8], [-22, -3.4, 1.5, 1.3], [-10, -.5, 2.1, 1.7], [0, .4, 3.3, 3.0], [10, -.5, 2.1, 1.7], [22, -3.4, 1.6, 1.5], [30, -7.4, .5, 2.4]], ring = ([x, y, h, w]) => [[x, l + y - h, -w], [x, l + y + h, -w], [x, l + y + h, w], [x, l + y - h, w]]
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i + 1 < arc.length; i++) { const A = ring(arc[i]), B = ring(arc[i + 1]); for (let j = 0; j < 4; j++) { const q = (j + 1) % 4; k.quad(A[j], A[q], B[q], B[j]) } } const s = ring(arc[0]), e = ring(arc[arc.length - 1]); k.quad(s[3], s[2], s[1], s[0]); k.quad(...e) })
}
/** The anti-tank mine Mk V, in centimetres around the middle of its lower side, Y up: a flat round tin of 20, its loose lid held over the fuse by clips. m: its paint. */
export const tankMine = (k, { m = 'panel', clip = 'metal' } = {}) => {
  k.lathe([[0, 0], [10, 0], [10.3, .5], [10.3, 6.4]], { n: 16, m }); k.lathe([[10.3, 6], [11, 6.2], [11, 9.2], [10.4, 9.9], [6.4, 10.1], [6, 10.9], [2.6, 11.1], [0, 11.1]], { n: 16, m, hi: [2] }); k.lathe([[1.5, 11], [1.5, 11.9], [0, 12]], { n: 8, m: clip })
  k.around(4, () => k.at(0, 5.6, 11.1, () => k.box(2.4, 5, .8, { m: clip, b: 0 })), PI / 4)
}
/** A bag of tools: grey-green canvas, open above, with the handles of a hammer and a saw looking out. */
export const toolBag = (k, { m = 'panel', web = 'trim', wood = 'frame' } = {}) => {
  k.at(-4.4, -4, 4.6, () => k.lathe([[1.5, 0], [1.7, 9], [1.3, 13], [0, 13.4]], { n: 7, m: wood }), [0, 0, .16]); k.at(4.6, -4, 5, () => k.box(3, 17, 2, { m: wood, b: .5 }), [0, 0, -.2]); k.at(.4, -4, 3.6, () => k.lathe([[1.1, 0], [1.1, 9.4], [1.8, 9.8], [1.8, 13], [0, 13.4]], { n: 7, m: 'metal' }))
  sack(k, 27, 22, 10, { m, e: 5, top: .96, low: .9 }); k.at(0, .2, 5, () => k.box(26.4, 2, 9.4, { m: web, b: .4 })); k.at(0, 1.2, 5, () => k.box(23.4, .3, 6.8, { m: 'ink', b: 0 })); for (const x of [-7.4, 7.4]) k.at(x, -9, 10.2, () => k.box(2.6, 18, .7, { m: web, b: 0 }))
}
/** What the engineers wear on the sleeve: the title of the corps, blue letters on red, and below it the strip in blue and red. For blouse({ badges }). blue: its slot. */
export const sapperFlash = (k, S, s, { red = 'rubber', blue = 'metal' } = {}) => { D.title(k, S, s, { text: 'ROYAL ENGINEERS', m: red, letters: blue, w: 10.4 }); D.strips(k, S, s, { m: red, m2: blue, y: -.3 }) }
/** The older rifle, the No. 1 Mk III: wood right up to its blunt muzzle. */
export const smle = { ...D.no4, len: 113, muzzle: 76, draw: (k, o = {}) => D.no4.draw(k, { sag: 6, ...o, no1: true }) }

/** The pickaxe over the left shoulder, his left hand around the end of the helve: give it as `left`. */
const pickOnShoulder = { at: [1.12, 1.62, 1.7], rot: [-1.13, .02, 0], draw: k => k.at(0, 0, 0, () => k.at(0, -9, 0, () => pick(k, { l: 86, m: 'panel' }), [0, 1.2, 0]), [0, 0, 0], 1 / 17.65), grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [.5, 0, -1], pole: [.6, -1, -.1] }, swing: .02 }

// A sapper of a field company on his way to a bridge, 1943: the pickaxe over his left shoulder with the head behind it, the old rifle with wood to its blunt muzzle level in his right hand. A bare dish helmet, faded denims a size too large, the title of his corps and the strip in blue and red; no large pouches but the small carriers for clips at the belt, the ends of the braces below them; the large shovel behind the small pack, a bag of tools at his left hip.
models['uk-inf-sapper-rifle'] = {
  family: 'uk-engineers', real: true,
  paint: { main: '#81775a', panel: '#5b573e', trim: '#a69b72', frame: '#84532f', metal: '#3a3c41', rubber: '#a12c22', glow: '#ffffff', accent: '#d7a27e', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { ...TRAIL, place: [-1.62, -1.42, .3], rot: [.04, .03, 0], right: [-.3, -.1, -1] }, bones: { hip: [.54, 5.28], waist: 6.18, foot: [.6, 1.05, -.85], bow: .06, chest: .06 }, look: -.12,
    gun: atTheTrail(smle), left: pickOnShoulder,
    coat: D.denim({ badges: (k, S, s) => sapperFlash(k, S, s) }), legs: D.denimLegs(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'd', beard: .8, tired: .85 }); D.mk2(k) }, [.02, 0, -.05]),
    belt(k, S) {
      D.belt37(k, S); D.carriers37(k, S); D.frontEnds(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 })
      hang(k, S, BELT + .06, around(S, BELT, .27), () => toolBag(k), { off: 1.6 })
    },
    chest(k, S) { D.straps37(k, S, { x: .5, low: .36 }); D.sling37(k, S) },
    back: (k, S) => hang(k, S, 2.1, PI, () => D.pack37(k, { cape: 'panel', shovel: true }), { off: 1 }),
    more: D.stance({ left: [.6, 1.1, .08], right: [.62, -.8, .4], tilt: .03, lean: -.05 }),
  }),
}
