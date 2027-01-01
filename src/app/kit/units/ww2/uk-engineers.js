// British Royal Engineers: the sapper with pickaxe and shovel, the one with the Sten and the leather jerkin, the one with the mine detector, and their tools, mines and the flash of their corps, for whoever carries them. Their dress is in uk-dress.js.
import { Euler, Quaternion, Vector3 } from 'three'
import { cover } from '../../beasts.js'
import { lerp } from '../../forms.js'
import { soldier, face, hand, hang, sack, around, surf, cloth, pen, lay, trunk, skirt, strap, BELT, CM } from './people.js'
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
const pickOnShoulder = { at: [1.13, 1.74, 1.7], rot: [-1.11, 0, 0], draw: k => k.at(0, 0, 0, () => k.at(0, -9, 0, () => pick(k, { l: 86, m: 'panel' }), [0, 1.2, 0]), [0, 0, 0], 1 / 17.65), grip: { at: [0, 0, 0], bar: [0, 1, 0], back: [.99, 0, -.14], pole: [.07, -.93, -.35], fixed: true }, swing: .02 }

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

// ---------------------------------------------------------------- the sapper with the Sten
/**
 * The leather jerkin over the battledress: no sleeves, no collar, no pockets, four large brown buttons from just below the neck to above the belt, left over right, its edges bound with the same leather, stiff at the armholes, down to the thighs. Give it as coat. m: leather, edge: its edges, stud: buttons, under: the blouse (its options as for blouse()), long: how far it hangs below the belt, shut: the collar of the blouse is hooked.
 */
export const jerkin = ({ m = 'frame', edge = m, stud: st = m, long = 1.62, fat = .1, shut = false, under = {} } = {}) => {
  const B = D.blouse({ ...under }), serge = under.m ?? 'main', shirt = under.shirt ?? 'trim'
  return { upper: B.upper, fore: B.fore,
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: 65, folds: [[1.3, 1.15, .8, .5, .03, .13, 0], [1.3, -1.15, .8, -.5, .03, .13, 0], [.5, 1.3, .8, -.4, .035, .12, .6], [.46, -1.3, .8, .4, .035, .12, .6], [.24, .7, .7, -.12, .035, .1, .5], [.22, -.8, .7, .12, .035, .1, .5], [.3, 2.5, .9, -.25, .035, .12, .5], [.34, -2.5, .9, .25, .035, .12, .5]] })
      // the neck: the blouse in it, its collar outside
      const vee = (top, to, w, h, m) => cover(k, S, { u: [S.to(top), S.to(to)], v: [q => -w * (1 - q) - .015, q => w * (1 - q) + .015], h, m, b: 0, na: 4, nb: 3, sink: .02, worn: false })
      vee(2.3, 1.87, .62, .022, serge); if (!shut) { vee(2.34, 1.99, .42, .034, shirt); vee(2.38, 2.12, .34, .046, 'accent') }
      D.softCollar(k, shut ? { S, m: serge, gap: .02, spread: .17, drop: .2, high: [2.37, 2.6], off: 0, tip: .04 } : { S, m: serge, gap: .5 })
      // the front, its edge on his right, the buttons, the seams of the shoulders
      pen(k, S, [[1.9, -.1], [1.0, -.1], [-.05, -.1]], .035, { m: edge, even: true, d: .03 }); pen(k, S, [[1.9, -.115], [1.0, -.118], [-.05, -.118]], .02, { even: true, d: .024 }); for (const y of [1.72, 1.24, .76, .29]) D.hornButton(k, S, y, .03, { m: st, r: 1.35 })
      strap(k, S, [[2.26, -.86], [2.17, -.62], [2.06, -.41], [1.95, -.2], [1.88, 0], [1.95, .2], [2.06, .41], [2.17, .62], [2.26, .86]], 1.1, { m: edge, h: .5, d: .12, seg: 2 })
      k.mirror(() => { pen(k, S, [[2.2, .95], [2.02, 1.1], [1.8, 1.22]], .018, { even: true })
        // the armhole: stiff leather that stands out over the sleeve above and lies on the ribs below
        const at = (p, q, o = 0) => { const a = q * 2 * PI, u = Math.cos(a), w = Math.sin(a), top = (1 + u) / 2, r = lerp(1.12, 1, p) + o; return [lerp(.84, 1.02 + .25 * top ** 1.4, p) + o * .3, 1.6 + u * (u > 0 ? .56 : .5) * r - .05 * p * top, -.07 + w * .5 * r] }
        surf(k, (p, q) => at(p, q, .05), { m, ps: 4, qs: 20, id: 65, turn: true }); surf(k, (p, q) => at(1, q, .05 * (1 - p)), { m: edge, ps: 1, qs: 20, turn: true }); surf(k, (p, q) => at(1 - p * .6, q, 0), { m: 'ink', ps: 1, qs: 20, turn: true })
      }); return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .08, fat).map(([y, z, w, f, r, e], i) => [y, z, w, f + [0, .02, .06, .12, .16][i], r, e]), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .035, .09, .5], [-.18, -2.3, .9, -.1, .035, .09, .5], [-long * .5, .75, .7, .3, .025, .1, 0], [-long * .55, -.85, .7, -.3, .025, .1, 0]] })
      pen(k, S, [[-.16, -.1], [-long * .5, -.1], [-long + .02, -.13]], .035, { m: edge, even: true, d: .03 }); pen(k, S, [[-.16, -.118], [-long * .5, -.118], [-long + .02, -.15]], .024, { even: true, d: .024 }); strap(k, S, [[-long + .03, 0], [-long + .03, PI], [-long + .03, 2 * PI]], 1.1, { m: edge, h: .5, d: .5, seg: 12 })
      k.mirror(() => pen(k, S, [[-long + .02, PI / 2], [-long + .5, PI / 2], [-long + .8, PI / 2]], .03, { d: .024 })); return S
    },
  }
}
/** The German mine that sappers lifted by the thousand, the Tellermine 42, in centimetres: it hangs on its handle of bent rod, a bar along Z at 0; the disc of 32 below it stands upright, its lid towards +X: a straight side over a thin flange, a sloping top, in its middle the pressure plate with ribs and a notched cap. m: paint, steel: the cap. */
export const tellerMine = (k, { m = 'trim', steel = 'metal' } = {}) => {
  k.at(-4.6, -22, 0, () => {
    k.lathe([[0, 0], [16.4, 0], [16.4, .7], [15.9, .9], [15.9, 5.4], [15.2, 6.4], [10.2, 8.2], [9.6, 8.1], [9.5, 7.2], [8.6, 7.2]], { axis: 'x', n: 26, m, hi: [5] }); k.lathe([[8.8, 6.8], [8.8, 7.9], [8.2, 8.4], [4.4, 9.9], [4, 9.9], [4, 9.5], [0, 9.5]], { axis: 'x', n: 20, m, hi: [2] })
    for (let i = 0; i < 6; i++) k.at(9.2, 0, 0, () => k.at(0, 6.3, 0, () => k.box(.7, 3.4, 1, { m, b: 0 }), [0, 0, .36]), [i * PI / 3, 0, 0]); k.lathe([[3.3, 9.4], [3.3, 11.8], [2.7, 11.8], [2.6, 10.8], [0, 10.8]], { axis: 'x', n: 8, m: steel })
    for (const z of [-7.4, 7.4]) k.at(2.6, 14.6, z, () => k.box(3, 3, 3.4, { m, b: .3 }), [z / 7.4 * .5, 0, 0])
  }); k.tube([[-2, -7, -7.6], [-1.4, -4.6, -7], [0, -.5, -5], [0, 0, -4.2], [0, 0, 4.2], [0, -.5, 5], [-1.4, -4.6, 7], [-2, -7, 7.6]], .5, { m, n: 6, step: 2 })
}
// A sapper of the 53rd (Welsh) Division in the Reichswald, February 1945: the leather jerkin over his battledress, the deeper helmet of 1944 under a net, knitted gloves. The Sten hangs across his belly on its sling, the magazine flat to the left, his right hand at its grip; in his left hand a German Teller mine that he has lifted from the road.
const STEN = { place: [-.8, -.65, 1.35], rot: [.12, .5, 0], right: [-.41, -.37, -.83], palm: [-.94, .17, -.29], free: true }, SLUNG = { ...D.sten2, grip: { ...D.sten2.grip, bar: [.08, .95, .29], fixed: true } }, STENBONES = { hip: [.54, 5.26], waist: 6.16, foot: [.62, 1.1, -.9], bow: .08, chest: .12 }
models['uk-inf-sapper-sten'] = {
  family: 'uk-engineers', real: true,
  paint: { main: '#6c5d41', panel: '#4c5138', trim: '#a39c6f', frame: '#62482e', metal: '#393b3c', rubber: '#a12c22', glow: '#ffffff', accent: '#d8a480', ink: '#15120f', glass: '#b48d55' },
  build: (rig, u) => soldier(rig, u, {
    pose: STEN, bones: STENBONES, look: .2, glove: 'main',
    gun: SLUNG, left: { at: [1.42, -1.86, .2], rot: [0, 0, 0], draw: k => k.at(0, 0, 0, () => tellerMine(k), [0, 0, 0], CM), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .05, 0], pole: [.35, -.1, -1] }, swing: .02 },
    coat: jerkin({ under: { badges(k, S, s) { D.title(k, S, s, { text: 'ROYAL ENGINEERS', letters: 'metal', w: 10.4, y: -.2 }); D.welshSign(k, S, s, { y: -.62, brigade: 0 }); D.strips(k, S, s, { m2: 'metal', y: -.92 }) } } }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'b', beard: .75, tired: .9 }); D.mk3(k, { net: 'main' }) }, [.04, 0, .03]),
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, .63), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }) },
    chest(k, S) {
      D.straps37(k, S); k.mirror(() => hang(k, S, .74, .56, () => D.pouch37(k), { off: .3 }))
      // the sling: from the end of the Sten up over his left shoulder, down his back under the pack and out under his right arm to the butt
      const at = p => D.toChest(STEN, STENBONES, p, SLUNG.grip.at), F = at([0, -2.4, 20]), B = at([0, -9.6, -33]), top = [.54, 2.12, .56], mid = f => F.map((x, i) => lerp(x, top[i], f) + (i === 2 ? .12 * Math.sin(f * PI) : 0))
      D.overShoulder(k, S, [{ at: F, n: [-.3, .5, .9] }, { at: mid(.3), n: [0, .4, .9] }, { at: mid(.6), n: [0, .35, .9] }, { at: mid(.82), n: [.05, .4, .9] }, { x: .58, z: .2 }, { x: .6, z: -.05 }, { x: .56, z: -.34 }, [1.8, 2.7]], 3, { d: 2.7, h: .4 }); D.overShoulder(k, S, [[1.0, -2.5], [.7, -2.1], [.5, -1.75], { at: B, n: [-1, .3, -.2] }], 3, { d: 1.6, h: .4 })
    },
    back: (k, S) => hang(k, S, 2.1, PI, () => D.pack37(k, { cape: 'panel' }), { off: 1 }),
    more: D.stance({ left: [.6, 1.1, .1], right: [.66, -.85, .45], tilt: .03, lean: -.075 }),
  }),
}

// ---------------------------------------------------------------- the sapper with the mine detector
/** The General Service cap of 1943: khaki serge, broad and soft like a beret, on a wide band of the same cloth that is turned up around it, pulled down over the right ear. In the frame of head(k). m: serge, badge: brass. */
export const capGS = (k, { m = 'main', badge = 'glass', id = 79 } = {}) => k.at(0, 0, 0, () => k.at(0, 17.2, -.8, () => {
  // the crown: from the band it bulges out and hangs over it, in front and most of all at his right; its top is round, highest over his left eye, with soft folds down to the low side
  const base = q => { const a = q * 2 * PI, c = Math.cos(a), s = Math.sin(a); return 10.4 - 1.1 * s * s + (c < 0 ? 1.3 * c * c : 0) }, F = (p, q) => {
    const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), r0 = Math.max(0, -s), l = Math.max(0, s), f = Math.max(0, c), b = Math.max(0, -c), B = base(q) + .3, out = 1.5 + 1.5 * r0 ** 1.5 + .7 * f - .4 * b, mid = 3.6 + 1.1 * l - 3.1 * r0 ** 1.4 - .5 * f - .5 * b, yb = 1.7 - 1.3 * b
    // gathers where it is sewn to the band
    const w = (p * 1.62 - .62) * PI / 2, g = .26 * Math.cos(w) ** 2 * (Math.sin(a * 13 + .6) + .6 * Math.sin(a * 21 + 2)), low = Math.min(yb - .3, mid - 1.5 - .5 * r0)
    if (w < 0) { const u = -w / (.62 * PI / 2); return [s * (B + out * (1 - u * u) + g * (1 - u)), lerp(mid, u > .8 ? yb : low, Math.sin(Math.min(1, u * 1.25) * PI / 2)), c * (B + out * (1 - u * u) + g * (1 - u))] }
    const r = Math.cos(w) ** .84, x = s * (B + out) * r + 1.6 * Math.sin(w), z = c * (B + out) * r + .5 * Math.sin(w), d = x * .8 + z * .45, fold = .42 * Math.sin(w * 2) * Math.sin(d * .95 + 1.3 * Math.sin(z * .22)) + .28 * Math.sin(w) * Math.sin(d * .62 + .8)
    return [x + s * g, mid + (9.3 - mid) * Math.sin(w) ** (1 + .35 * r0) - fold, z + c * g]
  }
  surf(k, F, { m, ps: [0, .08, .19, .29, .385, .48, .58, .68, .78, .89, 1], qs: 34, id, turn: true })
  const band = (y0, y1, o0, o1, turn) => surf(k, (p, q) => { const a = q * 2 * PI, B = base(q) + lerp(o0, o1, p); return [Math.sin(a) * B, lerp(y0, y1, p) - Math.max(0, -Math.cos(a)) * 1.5 + .3 * Math.max(0, Math.cos(a)), Math.cos(a) * B] }, { m, ps: 1, qs: 28, turn, id: id + 1 }); band(-1.2, 2.3, .5, .8, true); band(2.3, 2, .8, .3, true); band(-1.2, -.6, .5, -2.4, false)
  if (badge) k.at(3.4, 1.4, 10.9, () => { k.lathe([[1.4, -.3], [1.35, .35], [.8, .5], [.7, .2], [0, .3]], { axis: 'z', n: 10, m: badge }); k.at(0, 1.8, .1, () => k.box(1.5, .8, .5, { m: badge, b: 0 })) }, [0, .32, 0])
}), [0, 0, 0], CM)
/** Head phones: a black shell over each ear with its clamp, the springs go up under the cap. In the frame of head(k). Their cords: see phoneCord. */
export const headPhones = (k, { m = 'metal', band = m } = {}) => k.at(0, 0, 0, () => k.mirror(() => {
  k.at(7.5, 10.9, -1.2, () => { k.lathe([[0, 0], [2.7, 0], [3.2, .5], [3.2, 1.6], [2.8, 2.2], [2.2, 2.3], [2, 2], [0, 2]], { axis: 'x', n: 14, m, hi: [4] }); k.lathe([[1, 1.9], [1, 2.7], [0, 2.8]], { axis: 'x', n: 8, m: band }) }, [0, 0, .06]); k.tube([[9.9, 9.6, -1.2], [10.5, 12.4, -1.2], [10.2, 15, -1.1], [9.6, 18.4, -1]], .45, { m: band, n: 5, step: 2 }); k.at(10.1, 14.4, -1.1, () => k.box(1, 1.5, 1.6, { m: band, b: 0 }))
}), [0, 0, 0], CM)
/** Where a place of his head (in its centimetres) is in the frame of his chest. bones: as given to soldier(), look: the way his head turns, own: the turn inside head(k). */
export const headToChest = ({ bow = .13, chest = .5 }, look, own, at) => {
  const body = new Quaternion().setFromEuler(new Euler(bow, -chest, 0, 'YXZ')), looks = new Quaternion().setFromEuler(new Euler(.06, look, 0, 'YXZ')), joint = new Vector3(0, 2.346, -.02).applyQuaternion(body).add(new Vector3(0, 0, .22).applyQuaternion(looks))
  return new Vector3(...at).multiplyScalar(CM).applyEuler(new Euler(...own, 'YXZ')).applyEuler(new Euler(-.12, 0, 0)).applyQuaternion(looks).add(joint).applyQuaternion(body.invert()).toArray()
}
/**
 * The Polish mine detector, the No. 3 of 1943, in centimetres: its pole of tubes runs along +Z from the end cap behind the hand (z = -15) to the plate at z = 124, with clamps, wire hooks and the box of the switch; the plate, 42 long and 27 wide, hangs in a hinge and lies level when the pole goes down by the angle down.
 * It is an oval of wood with both coils inside, on it the hinge, a socket for the cable, two wing screws. m: plate, pole: tubes, steel: clamps.
 */
export const mineDetector = (k, { m = 'panel', pole = 'trim', steel = 'metal', down = .7 } = {}) => {
  k.lathe([[0, -15.4], [2.3, -15.2], [2.3, -11], [2, -10.6], [2, 38], [1.8, 38.2], [1.8, 84], [1.6, 84.2], [1.6, 119], [0, 119]], { axis: 'z', n: 10, m: pole })
  for (const [z, r] of [[-11, 2.5], [22, 2.35], [38, 2.5], [60, 2.15], [84, 2.4], [104, 1.95]]) k.lathe([[r - .5, z - 1.3], [r, z - 1.1], [r, z + 1.1], [r - .5, z + 1.3]], { axis: 'z', n: 10, m: steel }); for (const z of [38, 84]) k.at(0, 2.6, z, () => { k.box(1.6, 2.2, 2, { m: steel, b: .2 }); k.at(0, .8, 0, () => k.box(4.4, .9, 1, { m: steel, b: 0 })) })
  for (const z of [46, 93]) k.mirror(() => k.tube([[1.6, .4, z], [5.4, 1.6, z + 1], [6, 1, z + 6], [5.6, -.6, z + 11]], .35, { m: steel, n: 4, step: 2 })); k.at(0, -3.4, 20, () => { k.box(3.4, 4, 7, { m: steel, b: .4 }); k.at(0, -2.4, 1, () => k.lathe([[.9, -1.4], [.9, 0], [0, 0]].reverse(), { n: 7, m: steel })) })
  k.at(0, 0, 120, () => k.at(0, 0, 0, () => {
    const oval = r => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * PI, c = Math.cos(a), s = Math.sin(a); return [s * r, c * r + Math.sign(c) * 7.5 * Math.min(1, Math.abs(c) * 4)] })
    k.at(0, -8.4, 5, () => { k.loft([{ y: 0, p: oval(12.9) }, { y: .4, p: oval(13.5) }, { y: 2, p: oval(13.5) }, { y: 2.4, p: oval(13.0), hi: true }], { m })
      k.at(0, 2.4, -4, () => { k.at(0, .3, 0, () => k.box(9, .8, 5, { m: steel, b: .1 })); k.mirror(() => k.at(2.4, 2.8, 0, () => k.box(1, 5, 3, { m: steel, b: .2 }))); k.lathe([[0, -3.6], [1, -3.6], [1, 3.6], [0, 3.6]], { axis: 'x', n: 8, m: steel }) }); k.at(6.6, 3.4, 2.6, () => { k.box(5, 2, 4, { m: steel, b: .3 }); k.at(0, 1.6, 0, () => k.lathe([[1.5, -.8], [1.5, .8], [0, .9]], { n: 8, m: steel })) })
      for (const [x, z] of [[-9, -2], [9.4, -5]]) k.at(x, 2.4, z, () => { k.lathe([[1, 0], [.5, .5], [.5, 1.6], [0, 1.7]], { n: 7, m: steel }); k.at(0, 1.5, 0, () => k.box(2.6, .8, .6, { m: steel, b: 0 })) }) })
    k.tube([[6.6, -2.8, 7.6], [6, 3, 8], [2.6, 5, 2], [1.4, 5.4, -9]], .7, { m: 'ink', n: 5, step: 3 })
  }, [-down, 0, 0])); k.at(0, 0, 119, () => k.at(0, -2.4, 0, () => k.box(2.6, 6, 2.6, { m: steel, b: .3 }), [-down, 0, 0]))
}
/** The tall haversack for the amplifier and the batteries of the detector: canvas, its lid open at the corners, a small pocket on its back, a tab that hangs down. In centimetres, as pack37; its straps: straps37 does not fit, see the sapper with the detector. */
export const setBag = (k, { m = 'trim', metal = 'glass' } = {}) => {
  sack(k, 25, 37, 14, { m, e: 9, top: 1, low: .98, n: 14 }); k.at(0, .4, 7, () => { k.at(0, .3, 0, () => k.box(26, 1.2, 14.8, { m, b: .4 })) }, [-.04, 0, 0]); D.flat(k, [[-13, 1], [13, 1], [13.6, -5.6], [12.2, -7], [-12.2, -6.4], [-13.4, -5]], 14.2, .8, m); k.at(0, -17, 14, () => sack(k, 17, 14, 3.4, { m, e: 7, n: 12, top: .98, low: .96 })); D.flat(k, [[-8.8, -16.4], [8.8, -16.4], [9, -20.6], [-9, -20.6]], 17.2, .6, m)
  for (const x of [-7, 7]) { D.block(k, x, -3, 15, 2.4, 9, .5, m, 0); D.buckle(k, x, -10.4, 15.2, 3.5, metal, m) }
}
/** The two stripes of a corporal, point down, on the outer side of the sleeve (n: how many). */
export const stripes = (k, S, s, { n = 2, m = 'trim', ground = 'main', y = -.98 } = {}) => { const B = D.sewn(k, S, s, y, { id: 93 }); for (let i = 0; i < n; i++) B.cloth([[-4, 2.6 - i * 1.7], [0, .2 - i * 1.7], [4, 2.6 - i * 1.7], [4, 1.5 - i * 1.7], [0, -.9 - i * 1.7], [-4, 1.5 - i * 1.7]], m) }
// A corporal of the sappers of the 3rd Division on the coast of Normandy, 15 July 1944, clears the last mines before a hotel, as a photograph shows him: the soft khaki cap, head phones under it, the plain battledress of 1942 with bright buttons, no web belt, the tall haversack with the amplifier on his back. The pole of the Polish detector in his left hand, the oval plate a hand above the ground before him, his eyes on it; the right arm hangs loose.
const SWEEP = { hip: [.54, 5.36], waist: 6.26, foot: [.58, .75, -.6], bow: .12, chest: -.12 }, DOWN = .555, POLE = { at: [1.34, -1.78, .16], rot: [DOWN, -.2, 0] }
models['uk-inf-sapper-recovery'] = {
  family: 'uk-engineers', real: true,
  paint: { main: '#776c4e', panel: '#6d7356', trim: '#a89f78', frame: '#6b4a2c', metal: '#34363a', rubber: '#a12c22', glow: '#ffffff', accent: '#cf9a76', ink: '#15120f', glass: '#e4dfcd' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.36, -1.62, .12], rot: [0, 0, 0], right: [-.35, -.1, -1], palm: [-.97, 0, -.24], free: true }, bones: SWEEP, look: .1,
    gun: { len: 0, muzzle: 0, trigger: false, grip: { at: [0, 0, 0], bar: [.1, .25, .96], thick: 2, fixed: true }, draw() {} }, hand: (k, q) => hand(k, q.bar === 2 ? { ...q, way: 'open' } : q),
    left: { ...POLE, draw: k => k.at(0, 0, 0, () => mineDetector(k, { down: DOWN }), [0, 0, 0], CM), grip: { at: [0, 0, 0], bar: [.1, .42, .76], back: [1.03, -.09, -.28], pole: [.41, .08, -.7], thick: 2.01, fixed: true }, swing: .02 },
    coat: D.blouse({ pattern: 1942, stud: 'glass', badges(k, S, s) { D.title(k, S, s, { text: 'ROYAL ENGINEERS', letters: 'metal', w: 10.4 }); D.thirdSign(k, S, s); stripes(k, S, s) } }), legs: D.serge({ plain: true, stud: 'frame' }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'a', beard: .4, tired: 1, look: .1 }); headPhones(k); capGS(k, { badge: null }) }, [.42, 0, -.03]),
    chest(k, S) {
      // the straps of the haversack, and the cords of the head phones: joined on his breast, then down to the end of the pole
      k.mirror(() => D.overShoulder(k, S, [[.3, 2.5], [.4, 2.0], [.62, 1.5], [1.05, 1.12], [1.6, .84], [1.95, .86], { x: .66, z: .26 }, { x: .7, z: -.02 }, { x: .7, z: -.34 }, { at: [.6, 2.0, -.78], n: [0, .8, -.6] }], 4.4, { d: .7, h: .5 }))
      const own = [.42, 0, -.03], E = s => headToChest(SWEEP, .1, own, [s * 8.8, 9.4, -1.2]), out = (y, v, d) => S(S.to(y), v, d * CM), J = out(1.12, .1, 1.6), W = new Vector3(0, 2.2 * CM, 9 * CM).applyEuler(new Euler(...POLE.rot, 'YXZ')).add(new Vector3(...POLE.at)).applyQuaternion(new Quaternion().setFromEuler(new Euler(SWEEP.bow, -SWEEP.chest, 0, 'YXZ')).invert()).toArray()
      for (const s of [1, -1]) k.tube([E(s), [s * .62, 2.05, .62], out(1.6, s * .28, 1.6), J], .5 * CM, { m: 'metal', n: 4, step: 4 }); k.tube([J, out(.6, .14, 1.4), out(.1, .3, 2), [.6, -.5, 1.02], [.98, -.92, 1.12], W], .6 * CM, { m: 'metal', n: 4, step: 4 })
    },
    back: (k, S) => hang(k, S, 2.0, PI, () => setBag(k), { off: 1 }),
    more(r, rig) { D.stance({ left: [.6, .8, .1], right: [.62, -.55, .42], tilt: .02, lean: .02 })(r); rig.main = { ...r.holds[1], mouth: [[0, 0, 128 * CM]] } },
  }),
}
