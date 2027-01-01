// Guards riflemen of the Red Army, autumn and winter of 1942: one of an assault group with the SVT-40, one with the long anti-tank rifle of Simonov. Their clothes come from su-dress.js.
import { dyed, face, soldier, STAND } from './people.js'
import { fin } from '../../forms.js'
import { form, hide } from '../../beasts.js'
import { held, pale } from './de-dress.js'
import { belt, capeWorn, flask, greatcoat, grenadeBag, guardsBadge, maskBag, maskBand, sharovary, ssh40, svt40, svtPouches, tunic35 } from './su-dress.js'

const PI = Math.PI
const wood = (k, rows, { m = 'frame', n = 12, seg = 1 } = {}) => hide(k, form(rows.map(([z, a, b, w, e = 2.8]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, e])), { m, n, seg })
const turned = (k, prof, m = 'metal', o = {}) => k.lathe(prof, { axis: 'z', n: 10, m, ...o })
const slab = (k, pts, th, m = 'metal', o = {}) => fin(k, pts, th, { m, b: Math.min(.4, th * .16), ...o })
const part = (k, x, y, z, w, h, l, m = 'metal', rot, b) => k.at(x, y, z, () => k.box(w, h, l, { m, b: b ?? Math.min(.25, Math.min(w, h, l) * .2) }), rot)
/**
 * PTRS-41, the anti-tank rifle of Simonov: 213 cm long, a thin barrel of 122 with the tube of its gas piston above it, a square brake at the muzzle, a deep receiver with a magazine for five below, a short stock with a cloth pad and a pistol grip, two legs with round feet, here folded forward, and a wooden handle to carry it by.
 * In centimetres: Z to the muzzle, 0 the trigger, Y up from the middle of the bore. legs: false without them.
 */
export const ptrs41 = { len: 213, butt: [0, -4.6, -37], grip: { at: [0, -8.4, -6.8], bar: [0, .96, .28], thick: 2.6 }, grip2: { at: [0, -2, 58], thick: 3 }, muzzle: 176, draw(k, { legs = true, pad = 'trim', wood: w = 'frame' } = {}) {
  // the barrel, the gas tube over it, the block that joins them, the brake with its open sides
  turned(k, [[0, 40], [1.75, 48], [1.7, 62], [1.4, 100], [1.15, 169], [0, 169]], 'metal', { n: 12 }); k.at(0, 3.1, 0, () => turned(k, [[0, 47], [1.15, 47], [1.15, 124], [.9, 124.6], [0, 124.6]])); part(k, 0, 1.5, 125.6, 2.6, 5.6, 3.2, 'metal', undefined, .5); part(k, 0, 1.5, 62, 2.4, 5.4, 1.6, 'metal', undefined, .5)
  turned(k, [[1.1, 164], [1.9, 164.4], [1.9, 169.4], [1.1, 169.6]]); part(k, 0, 0, 172.8, 7.2, 5.2, 6.4, 'metal', undefined, .6); k.one(() => { for (const s of [1, -1]) { part(k, s * 3.62, 0, 172.6, .12, 3.4, 3.8, 'ink', undefined, 0) } part(k, 0, 0, 176.05, 2.4, 2.4, .12, 'ink', undefined, 0) }); part(k, 0, 2.2, 166.8, 1.7, 2.4, 3.4); part(k, 0, 4.6, 166.8, .5, 3.6, .7); for (const s of [1, -1]) part(k, s * 1.1, 4.6, 166.8, .45, 3.8, 2.4)
  // the receiver, its bright bolt, the belly of the magazine, the rear sight
  wood(k, [[-12, 3.4, -1.6, 1.5, 3], [-10.6, 3.9, -2.2, 2.1, 3], [6, 4.3, -3.2, 2.5, 3.2], [30, 4.4, -4.4, 2.6, 3.2], [45.4, 4.6, -4.2, 2.7, 3]], { m: 'metal' }); k.at(0, .9, 0, () => turned(k, [[2.4, 43.6], [3.5, 44], [3.5, 49.4], [2.6, 50], [0, 50]], 'metal', { n: 12 })); pale(k, () => part(k, 0, 4.3, 18, 3.2, .9, 21, 'metal', undefined, .4)); part(k, -2.9, 2.2, 22, 3.6, 1.2, 1.2); k.at(-5, 2.2, 22, () => k.lathe([[0, -1.1], [.9, -.9], [.9, .9], [0, 1.1]], { axis: 'x', n: 8, m: 'metal' }))
  slab(k, [[12.4, -2.6], [38, -3.6], [37.4, -6.6], [31, -9.6], [18, -11.2], [13.4, -9.4]], 4.6, 'metal', { b: .5 }); for (const s of [1, -1]) part(k, s * 2.35, -7, 25, .3, .7, 18); part(k, 0, 5.2, 34.4, 2.4, 1.6, 7.4); part(k, 0, 6.4, 33, 3, 1.2, 1.8); k.tube([[0, -3, -4], [0, -6.6, -3.4], [0, -7.4, 0], [0, -6.8, 4.4], [0, -3.4, 5.4]], .5, { m: 'metal', n: 5, step: 3 }); part(k, 0, -4.8, .6, .7, 3, .9, 'metal', [.25, 0, 0])
  // the stock: a wooden arm with the grip, the butt under its pad of cloth
  wood(k, [[-37.4, 1.6, -10.2, 2.4, 3], [-35, 2.2, -10.6, 2.7, 3], [-26, 2.0, -8.4, 2.6, 3], [-20, 1.8, -4.4, 2.2, 2.8], [-9.4, 2.4, -2.6, 2.1, 2.8]], { m: w }); wood(k, [[-38.4, 2.2, -10.8, 2.6, 3], [-37.8, 2.7, -11.2, 3.1, 3], [-31, 2.7, -10.6, 3.2, 3], [-30.6, 2.2, -10.2, 2.8, 3]], { m: pad }); k.one(() => { for (const z of [-32.6, -36]) wood(k, [[z - .35, 2.95, -11.3, 3.32, 3], [z + .35, 2.95, -11.3, 3.32, 3]], { m: 'metal' }) })
  k.at(0, -2.2, -5.4, () => k.lathe([[0, -11.6], [1.7, -11.4], [1.9, -9], [1.55, -5], [1.6, 0]], { axis: 'y', n: 9, m: w }), [.28, 0, 0], [1, 1, 1.35])
  // the handle, folded to the side
  k.tube([[1.6, 1, 68], [4.6, 2.6, 68], [6.2, 2.6, 68.6], [6.4, 2.4, 70]], .55, { m: 'metal', n: 5, step: 2 }); k.at(6.4, 2.4, 70, () => turned(k, [[0, 0], [1.2, .2], [1.5, 5], [1.3, 10.4], [0, 10.8]], w))
  if (legs) { part(k, 0, -.6, 76, 4.2, 5, 3.4, 'metal', undefined, .8); for (const s of [1, -1]) { k.tube([[s * 1.7, -3, 76], [s * 2.0, -3.7, 80], [s * 2.6, -3.9, 116]], .85, { m: 'metal', n: 6, step: 1 }); k.at(s * 2.7, -3.9, 117, () => k.lathe([[0, 0], [2.2, .1], [4.4, .9], [4.5, 1.5], [2.2, .9], [0, .8]], { axis: 'z', n: 12, m: 'metal' })) } }
} }

/** @type {Record<string, any>} */
export const models = {}
/** The badge of the Guards, its brass in the light tone of the leather. */
const badge = (k, S, o) => dyed(k, { glow: ['frame', true] }, () => guardsBadge(k, S, { red: 'trim', gold: 'glow', ...o }))

// A guardsman of an assault group in the works of Stalingrad, October 1942: helmet of 1940, tunic of 1935 with khaki tabs, the badge of the Guards on the right breast, high boots, his tent cape thrown back over the shoulders. Two leather pouches for the magazines, a canvas bag of stick grenades. He goes forward and fires the SVT-40 from the hip.
models['su-inf-guards-svt40'] = {
  family: 'su-guards', real: true,
  paint: { main: '#90855c', panel: '#66683f', trim: '#86142a', frame: '#68421f', metal: '#33312d', rubber: '#47502f', glow: '#86142a', accent: '#d8a581', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.06, .6, .88], rot: [-.05, .24, .04], right: [-1, -.9, -.9], left: [1, -.7, 0] }, bones: { hip: [.54, 5.06], waist: 5.96, foot: [.74, 1.25, -1.1], bow: .18, chest: .5 }, look: .12,
    gun: held(svt40, { bar: [-.35, .7, .63], back: [-.84, -.53, .12] }, { back: [-.24, -.97, 0] }), gunOptions: { strap: 'panel', sag: 4, out: -7 }, coat: tunic35({ tabs: 'field' }), legs: sharovary(),
    head(k) { face(k, { who: 'a', beard: .5 }); ssh40(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); svtPouches(k, S); grenadeBag(k, S, { at: -.27 }); flask(k, S, { at: .3 }) },
    chest(k, S) { badge(k, S); capeWorn(k) },
  }),
}
// A guardsman of an anti-tank rifle company on the march to the Volga, November 1942: greatcoat of the ranks with khaki tabs, closed with hooks, helmet of 1940, high boots, the badge of the Guards on the right breast. The PTRS-41 lies over his right shoulder, the muzzle up behind him, as these men carried it in column; the cartridges are in the canvas bag at his side.
models['su-inf-guards-ptrs'] = {
  family: 'su-guards', real: true,
  paint: { main: '#7b6f5e', panel: '#6b6945', trim: '#86142a', frame: '#68421f', metal: '#33322f', rubber: '#47502f', glow: '#86142a', accent: '#cf9c78', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.86, 2.4, -.05], rot: [-.6, PI, 0], right: [-1, -.8, -.15], free: true }, bones: { ...STAND, foot: [.66, .85, -.8], bow: .06, chest: .1 }, look: .16,
    gun: { ...ptrs41, trigger: false, shoulder: 46, low: -4.4, grip: { ...ptrs41.grip, back: [.8, .16, -.52] } }, gunOptions: { pad: 'panel' },
    left: { at: [1.62, -.68, .82], rot: [PI / 2 - .62, -.1, .1] },
    coat: greatcoat({ over(k, S) { badge(k, S, { v: -.3, y: 1.36 }) } }), legs: sharovary({ m: 'panel' }),
    head(k) { face(k, { who: 'd', beard: ['moustache', .35], tired: .8 }); ssh40(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); maskBag(k, S, { at: .31, w: 27, h: 24 }); flask(k, S, { at: -.36 }) },
    chest(k, S) { maskBand(k, S) },
  }),
}
