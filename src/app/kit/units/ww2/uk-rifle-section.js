// British rifle sections: the ordinary infantry in battledress, a man of a night patrol and one of an assault section. Also the jerkin, the bandoliers, the No. 36 grenade and burnt cork.
import { fin, lerp } from '../../forms.js'
import { cover } from '../../beasts.js'
import { partOf, SOLE } from './body.js'
import { CM, soldier, face, guns, hang, lay, along, around, cloth, strap, pen, patch, button, surf, sack, skirt, trunk, cm, BELT } from './people.js'
import { TRAIL, atTheTrail } from './de-line-infantry.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

// A fusilier in Normandy, August 1944: the flat dish under a net with rags of sacking, a moustache, the collar open; the short blouse with hidden buttons over the belt of web, two large pouches, the wide pocket for the map on the left thigh, short anklets over black boots. High on his back the small pack with the gas cape under its flap, the large shovel behind it with the blade up to the helmet and the handle down to the thigh, the digging tool across the small of his back. The No. 4 across his body, the butt under his right arm, the muzzle up to the left.
models['uk-inf-rifleman-no4'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6f5e3f', panel: '#4d5236', trim: '#a39c6b', frame: '#7d5230', metal: '#393b3c', rubber: '#a12c22', glow: '#ffffff', accent: '#d9a57f', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.95, .35, .9], rot: [-.28, .55, 0], right: [-.75, -1, -.5], left: [.6, -1, -.15] }, bones: { hip: [.54, 5.26], waist: 6.16, foot: [.62, .95, -.8], bow: .07, chest: .42 }, look: .3,
    gun: D.no4, coat: D.blouse({ badges(k, S, s) { D.title(k, S, s, { text: 'ROYAL WELCH FUSILIERS', w: 11.6 }); D.welshSign(k, S, s) } }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'c', beard: ['moustache', .55], tired: .8 }); D.mk2(k, { net: 'main', rag: true }) }, [.02, 0, .03]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .34, around(S, BELT, .5), () => D.tool37(k), { off: 1.4 }); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 })
      hang(k, S, BELT + .04, around(S, BELT, .3), () => D.maskBag43(k), { off: 1.4 }); hang(k, S, BELT, around(S, BELT, .2), () => D.frog37(k), { off: 1.2 })
    },
    chest(k, S) { D.straps37(k, S); D.sling37(k, S); k.mirror(() => hang(k, S, .74, .56, () => D.pouch37(k), { off: .3 })) },
    back: (k, S) => hang(k, S, 2.1, PI, () => D.pack37(k, { cape: 'panel', shovel: true }), { off: 1 }),
    more: D.stance({ left: [.66, 1.0, .12], right: [.66, -.75, .5], tilt: -.03, lean: .03 }),
  }),
}

/** The Boys anti-tank rifle, 1.58 m long: a thin barrel with a round slotted muzzle brake and a hooked foresight, the box of the magazine upright on the receiver, all of it on a long flat cradle; a curved leather pad on the butt with a second handle under it, a grip that leans forward, one leg with a T foot. steel: the slot of the light castings, butt and trigger housing; all the rest is black. pad: its leather and wood. */
export const boys = { len: 158, butt: [0, -4, -37], grip: { at: [0, -13.4, -3], bar: [0, .91, -.41], thick: 1.8 }, grip2: { at: [0, -7.4, 30.5], thick: 3 }, muzzle: 116, draw(k, { steel = 'panel', pad = 'frame', leg = .16 } = {}) {
  const m = 'metal', tube = (P, n = 10, slot = m) => k.lathe(P, { axis: 'z', n, m: slot }), side = (pts, th, slot = m, b = .3) => fin(k, pts, th, { m: slot, b }), box = (y, z, w, h, l, slot = m, r = [0, 0, 0], x = 0) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: 0 }), r)
  // the cradle with its front block, the receiver, the magazine
  side([[-30.5, -2.8], [34, -3.2], [35, -3.6], [35, -7.2], [-30.5, -6.8]], 4.6); side([[29.6, 2.4], [34.4, 2.4], [34.6, -4], [29.6, -4]], 5.2, m, .4); side([[-20, -.6], [-2, -.2], [-1, 1.8], [3.6, 4.4], [18.4, 4.1], [19.4, 2], [19.4, -3.2], [-20, -3.2]], 4, m, .4); side([[4.6, 4], [5.8, 14.8], [18.8, 11], [18, 4]], 2.9, m, .3); side([[5.5, 14.6], [5.7, 15.7], [19.3, 11.8], [19, 10.7]], 3.6, m, 0); box(8.6, 14.8, 3.2, 7.2, .5, 'ink', [-.04, 0, 0])
  // the barrel, the sights, the brake
  tube([[0, 18], [2.5, 18], [2.6, 18.6], [2.6, 24.6], [2.2, 25], [2.2, 29], [2.1, 34.6], [2.1, 39.4], [1.6, 40], [1.2, 106], [1.8, 106.3], [1.8, 109.6], [1.4, 110], [2.9, 113], [3.2, 113.2], [3.2, 114.2], [1.6, 114.3], [1.6, 115.2], [3.2, 115.3], [3.2, 116.4], [1.3, 116.5], [1.3, 114.6], [0, 114.6]], 12)
  k.one(() => { for (const a of [.6, 2.2, 3.7, 5.3]) k.at(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 113.4, () => tube([[.75, 0], [.75, 3.8], [0, 3.9]], 5, m)) }); side([[106.4, 1.2], [108.4, 1.2], [107.8, 4.8], [109.6, 6.6], [108.6, 7.2], [106.2, 6.2]], 1.4, m, 0); box(4, 21.4, 1.8, 3.2, 1.4)
  // the bolt: a ring behind, its handle down on the right
  k.tube([[0, .4, -6.6], [0, 1.8, -7.8], [0, .8, -9], [0, -.6, -8]], .4, { m: m, n: 4, step: 2 }); k.tube([[-2, -.6, -2], [-3.6, -1.4, -2], [-3.8, -7, -1.8]], .6, { m: m, n: 5, step: 2 }); k.at(-3.8, -8, -1.8, () => k.lathe([[0, -1.2], [1.1, -.5], [1.1, .5], [0, 1.2]], { n: 7, m: m, soft: true }))
  // the butt: a bright casting, the curved pad behind it, the cheek rest, the handle below with its guard
  side([[-40, 4], [-29.4, 3.2], [-29.4, -6.6], [-32.4, -10.2], [-36.4, -11.4], [-34.6, -6], [-35.4, -1], [-38, 2.4]], 4.8, steel, .4); side([[-41.4, 4], [-39.4, 4.2], [-36.4, 1.2], [-34.4, -3.4], [-34.2, -7.4], [-35.8, -11.8], [-38, -11.2], [-37, -6.6], [-37.6, -2.6], [-39.4, 1.2]], 6.2, pad, .7); k.at(0, 3.4, -31.4, () => k.lathe([[1.3, 0], [1.3, 1.6], [0, 1.7]], { n: 8, m: steel })); side([[-28.6, -2.4], [-28.4, 1], [-26, 1.8], [-18.6, 1.4], [-16.4, -.4], [-16.4, -2.4]], 4.4, pad, .6)
  k.at(0, -9, -33.4, () => k.lathe([[1.3, -.6], [1.4, 2], [2.1, 4], [1.6, 7], [1.7, 9.6], [2.4, 10.8], [2.2, 12.2], [0, 12.6]], { axis: 'z', n: 8, m: pad }), [.85, 0, 0]); k.tube([[0, -9.6, -34.6], [0, -15, -35.4], [0, -19.4, -32], [0, -19.6, -26]], .55, { m: steel, n: 4, step: 3 })
  // the grip and its trigger
  side([[-7.6, -6.6], [-.6, -6.6], [-.8, -9.6], [-5.4, -10.4]], 3, steel, .3); side([[-6.4, -9.4], [-1.6, -9], [-.2, -13], [2.6, -18.4], [-1.4, -20], [-4.8, -14.4]], 3.2, pad, .6); k.tube([[0, -7, 5.2], [0, -10.2, 4.8], [0, -10.8, 1.8], [0, -9.4, -1.6]], .4, { m: steel, n: 4, step: 2 }); k.tube([[0, -7, 1.6], [0, -9.6, 2.4]], .35, { m, n: 4 })
  // the leg
  k.at(0, -7, 21.4, () => { box(-1.4, 0, 3, 3.6, 3.4, m); k.lathe([[1.1, -22], [1.2, -13], [1.7, -12.6], [1.7, -5], [1.3, -4.6], [1.3, -2]], { n: 8, m }); k.at(0, -23, 0, () => { k.box(19, 1.6, 4, { m: pad, b: .3 }); box(-1.8, 1.4, 19, 3, .7, m); box(1.3, 0, 3.4, 1.6, 3.4, m) }) }, [-leg, 0, 0])
} }

// The man with the Boys rifle, France in the winter of 1939 to 1940: he has the 16 kg level across his belly, the padded butt beside his right elbow, the long thin barrel with its round brake out to his left, the box of the magazine on top, one leg with a T foot below. The dish of his helmet is bare, the collar hooked shut, the square bag of the gas mask high on his breast; the gas cape is a roll on top of the small pack, the long bayonet at his left hip.
models['uk-inf-boys-rifleman'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6e6044', panel: '#5b573e', trim: '#a49b76', frame: '#5e3a25', metal: '#34383c', rubber: '#8d8f88', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.62, .02, 1.42], rot: [-.1, .72, .05], right: [-.5, -1, -.7], left: [.7, -1, -.3] }, bones: { hip: [.54, 5.24], waist: 6.14, foot: [.66, 1.0, -.85], bow: -.03, chest: .3 }, look: .25,
    gun: boys, gunOptions: { steel: 'rubber', leg: .5 }, coat: D.blouse({ neck: 'closed' }), legs: D.serge(),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'a', beard: .35, tired: .6 }); D.mk2(k) }, [.03, 0, -.04]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }); hang(k, S, BELT, around(S, BELT, .24), () => D.frog37(k, { sword: true }), { off: 1.2 })
    },
    chest(k, S) { D.straps37(k, S, { x: .72 }); k.mirror(() => hang(k, S, .74, .74, () => D.pouch37(k), { off: .3 })); D.maskCord40(k, S); hang(k, S, 1.72, 0, () => D.maskBag40(k), { off: 2.6 }) },
    back: (k, S) => hang(k, S, 2.0, PI, () => { D.pack37(k); k.at(0, 5.4, 6, () => D.capeRoll(k)) }, { off: 1 }),
    more: D.stance({ left: [.72, .95, .15], right: [.7, -.7, .5], tilt: -.03, lean: .04 }),
  }),
}

// ================================================================ what a raiding party wears and carries
/**
 * The leather jerkin over the blouse: a long waistcoat of brown leather without collar or sleeves, its shoulders stand out over the sleeves; a seam down the back, four large buttons on patches of leather, the left half over the right one, its hem bound and a little longer in front. It hangs to the crotch.
 * m: leather, serge: the blouse below it, stud: the buttons, long: how far it hangs below the belt, front: how far its hem stands off in front, over a lifted thigh. Other options as blouse() of uk-dress.js: badges, for example.
 */
export const jerkin = ({ m = 'rubber', serge = 'main', stud: st = 'frame', long = 1.42, fat = .1, front = .2, ...o } = {}) => {
  const B = D.blouse({ m: serge, neck: null, straps: false, ...o }), FOLDS = [[1.45, 1.2, .8, .5, .03, .13], [1.4, -1.2, .8, -.5, .03, .13], [.5, 1.25, .8, -.35, .035, .13], [.46, -1.3, .8, .35, .035, .13], [.2, .7, .7, -.12, .04, .11, .7], [.18, -.8, .7, .12, .04, .11, .7], [.24, 2.5, .9, -.2, .045, .12], [.28, -2.5, .9, .2, .045, .12]]
  return { ...B,
    torso(k) {
      cloth(k, trunk(.02).slice(0, 4), { m: serge, n: 16, seg: 1, id: 64 }); const S = cloth(k, trunk(fat).slice(2), { m, n: 26, seg: 2, id: 65, folds: FOLDS }), y = a => { const t = Math.atan2(Math.sin(a), Math.cos(a)) / .82; return 2.28 - (t * t < 1 ? .3 * (1 - t * t) ** .6 : 0) }
      // the blouse in the neck of it, with the collar hooked shut; the bound edge around the neck
      cover(k, S, { u: [S.to(2.29), q => S.to(y((q * 2 - 1) * .82))], v: [-.82, .82], h: .02, m: serge, b: 0, na: 2, nb: 10, sink: .02, worn: false }); D.softCollar(k, { S, m: serge, gap: .07, drop: .2, high: [2.39, 2.6], w: .23, out: .1, off: -.015, tip: .03 })
      strap(k, S, Array.from({ length: 19 }, (_, i) => { const a = (i / 9 - 1) * .95; return [y(a), a] }), 1.1, { m, h: .5, d: .1, seg: 1, id: 65 })
      // the shoulders: they lie over the top of the sleeve like a short roof
      k.mirror(() => {
        const C = [0, 1.68, -.06], R = .485, at = (p, q, d = 0) => { const a = lerp(-1.75, 1.75, q), c = Math.max(0, Math.cos(a * .9)), x = lerp(.8, 1.04 + .4 * c ** .7, p), r = R + d - .03 * p * p + .03 * Math.sin(p * PI); return [x, C[1] + Math.cos(a) * r - .02 * p, C[2] + Math.sin(a) * r * (1.02 + .06 * (1 - p))] }
        surf(k, (p, q) => at(p, q), { m, ps: 4, qs: 12, id: 65, turn: true }); surf(k, (p, q) => at(1, q, -.045 * p), { m, ps: 1, qs: 12, id: 65, turn: true }); surf(k, (p, q) => at(1 - p * .5, q, -.045), { m: 'ink', ps: 1, qs: 12, turn: true })
      })
      // where the left half lies over the right one, and its buttons
      for (const y1 of [1.84]) pen(k, S, [[y1, -.13], [.9, -.13], [-.1, -.13]], .03, { even: true, d: .022 }); for (const b of [1.66, 1.1, .54]) { patch(k, S, [[b + .13, -.06], [b + .13, .1], [b, .2], [b - .13, .1], [b - .13, -.06]], m, { d: .025, size: .5 }); button(k, S, b, .0, { m: st, r: 1.35, d: .035 }) }
      pen(k, S, [[2.1, PI], [1.1, PI], [0, PI]], .024, { even: true }); return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .1, fat).map(([y, z, w, f, b, e], i) => [y, z, w + .01 * i, f + [0, .02, .08, .16, front][i], b, e]), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .04, .09, .6], [-.18, -2.3, .9, -.1, .045, .09, .6], [-long * .5, .75, .7, .3, .02, .12], [-long * .55, -1.0, .7, -.3, .02, .12], [-long * .5, 2.6, .8, .2, .035, .13]] })
      pen(k, S, [[-.05, -.12], [-long * .5, -.13], [-long + .02, -.16]], .034, { even: true }); strap(k, S, [[-long + .03, 0], [-long + .03, PI], [-long + .03, 2 * PI]], 1.1, { m, h: .5, d: .5, seg: 12, id: 65 }); pen(k, S, [[-.05, PI], [-long + .06, PI]], .024, { even: true })
      lay(k, S, -.42, .02, () => k.lathe([[1.35, 0], [1.1, .7], [0, .75]], { axis: 'z', n: 7, m: st }), { off: .6 }); return S
    },
  }
}
/** The bandolier of thin cotton for fifty rounds: five pockets on a narrow band, each with two clips and its flap down, from the left shoulder over the breast to the right hip and round behind. Draw it with chest(k, S), after the straps. */
export const bandolier = (k, S, { m = 'trim', d = 1.2 } = {}) => {
  const L = [[-.02, -1.62], [.5, -1.1], [1.06, -.42], [1.6, .22], [2.02, .84]]; D.overShoulder(k, S, [...L.map(([y, v]) => [y + .02, v]), { x: .64, z: .26 }, { x: .68, z: -.05 }, { x: .64, z: -.32 }, [1.8, 2.45], [1.3, 2.8], [.75, 3.3], [.28, 4.0], [-.02, 4.66]], 4.4, { m, h: .35, d: d - .3 })
  along(k, S, L, 5, (q, i) => { const w = 10.6; k.at(0, 0, 0, () => { sack(k, w, 9.4, 2.7, { m, e: 4, n: 10, top: .97, low: .95 }); D.flat(k, [[-w * .49, .5], [w * .49, .5], [w * .5, -3.4], [w * .3, -4.6], [0, -4.9], [-w * .3, -4.6], [-w * .5, -3.4]], 2.35, .5, m, .1); k.at(0, -4.3, 2.95, () => k.box(1.5, .5, .25, { m: 'metal', b: 0 })) }, [0, 0, (i % 2 ? .05 : -.04)]) }, { d, from: .1, to: .9 })
}
/** The No. 36 grenade, in centimetres around the middle of its body, 9.5 high: a squat body with deep furrows, the plug in its base, two ears on its shoulder that hold the lever, which runs down its side at +X; the ring of the pin hangs at the other side. */
export const mills = (k, { m = 'metal', steel = 'metal', ring = true } = {}) => {
  k.lathe([[0, -4.4], [1.6, -4.3], [2.4, -3.5], ...[-2.5, -1.2, .1, 1.4].flatMap(y => [[2.75 + .3 * Math.cos(y * .55), y - .45], [3.0 + .3 * Math.cos(y * .55), y], [2.75 + .3 * Math.cos(y * .55), y + .5]]), [2.4, 2.7], [1.5, 3.4], [1.3, 3.9]], { n: 12, m }); k.lathe([[0, -4.9], [1.3, -4.9], [1.4, -4.3]], { n: 10, m: steel })
  k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI; k.at(Math.sin(a) * 3.05, -.5, Math.cos(a) * 3.05, () => k.box(.34, 5.4, .3, { m: 'ink', b: 0 }), [0, a, 0]) } }); k.at(0, 4.3, 0, () => k.box(2.4, 1.6, 2.0, { m: steel, b: .2 }))
  k.tube([[-1, 5.0, 0], [1.6, 5.2, 0], [3.4, 3.6, 0], [3.9, .4, 0], [3.7, -2.4, 0]], .5, { m: steel, n: 4, step: 2 }); if (ring) k.at(-1.2, 3.4, 1.3, () => k.lathe([[1.15, -.18], [1.5, 0], [1.15, .18], [.95, 0], [1.15, -.18]], { axis: 'z', n: 12, m: steel }))
}
/** Burnt cork on the face drawn before it with face(k), rubbed on with the fingers: over the brow, the nose, both cheeks and the jaw, black in the middle and thin at its edges; the skin shows around the eyes and the mouth and in between. m: its slot, skin: that of the face. */
export const cork = (k, { m = 'rubber', skin = 'accent', id = 70 } = {}) => {
  const F = k.skin?.H; if (!F) return
  const spots = [[-2.6, 16.6, 3.8, .9, .2], [3.4, 16.8, 2.8, .8, -.2], [.1, 10.4, 1.1, 2.5, 0], [5.3, 9.3, 1.5, 3.0, .75], [-5.5, 8.7, 1.6, 3.2, -.7], [-.5, 2.7, 2.3, 1.1, .1], [5.2, 3.7, 2.0, 1.0, .8], [-5.3, 3.4, 1.8, 1.2, -.8]]
  const f = more => ([x, y, z]) => { let g = -1; for (const [a, b, w, h, t] of spots) { const c = Math.cos(t), s = Math.sin(t), X = x - a, Y = y - b, u = (X * c + Y * s) / w, v = (-X * s + Y * c) / h; g = Math.max(g, 1 + more - Math.hypot(u, v) + .15 * Math.sin(x * 1.9 + y * 1.3) + .12 * Math.sin(y * 2.7 - x * 1.4)) } return Math.min(g, z * .6 + .4, (Math.hypot((Math.abs(x) - 3.4) / 1.9, (y - 13.3) / 1.4) - 1 + more * .3) * 2) }
  cm(k, () => { for (const [slot, more, d, low] of [[skin, .42, .05, 1.0], [m, -.3, .08, .9]]) { if (!k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m: slot }); for (const t of partOf(F, f(more))) k.tri(...t.map(([p, n]) => p.map((e, i) => e + n[i] * d)), t.map(q => [q[1][0], q[1][1] - low, q[1][2] - low * .2]), t.map(q => q[1])) }) } })
}
/** The cap comforter as an infantryman wears it: a knitted tube pulled over the skull like a cap, low and round, its edge rolled up thick all around, the ribs of the knitting in the shade of the wool. In the frame of head(k). m: its slot. */
export const comforter = (k, { m = 'panel' } = {}) => {
  // [height, how wide against the skull, how far to the side and back it leans]
  const R = [[15.7, .96, 0], [15.2, 1.01, 0], [15.6, 1.07, 0], [17.4, 1.115, 0], [19.2, 1.1, 0], [20.1, 1.05, 0], [20.0, 1.02, 0], [22.4, 1.02, -.1], [24.6, .93, -.4], [26.4, .74, -.9], [27.4, .46, -1.2], [27.75, .2, -1.4], [27.8, 0, -1.5]]
  const at = (i, v, d = 0) => { const [y, r, l] = R[i], c = Math.cos(v), s = Math.sin(v), up = Math.max(0, y - 21) / 7, w = r * (1 + .035 * up * Math.sin(v * 3 + 1)); return [s * (w * 9.35 + d) + l * .8, y + (y < 21 ? 1.3 * c - .9 : .3 * c) + .5 * up * Math.sin(v * 2 + .6), c * (w * (c > 0 ? 10.4 : 11.7) + d) - .5 + l * .6] }
  cm(k, () => {
    surf(k, (p, q) => at(6 + Math.round(p * 6), q * 2 * PI), { m, ps: 6, qs: 20, id: 78, turn: true }); surf(k, (p, q) => at(Math.round(p * 6), q * 2 * PI), { m, ps: 6, qs: 24, id: 77, turn: true })
    // the ribs are only a softer shade: they go by the lines of the cap itself, so that no pen line runs along them
    const N = (i, v) => { const a = at(Math.max(0, i - 1), v), b = at(Math.min(12, i + 1), v), c = at(i, v - .1), e = at(i, v + .1), x = a.map((q, n) => b[n] - q), y = c.map((q, n) => e[n] - q), n = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], l = Math.hypot(...n), s = n[0] * Math.sin(v) + n[2] * Math.cos(v) < 0 ? -1 : 1; return n.map(q => q / l * s) }
    for (const [n, i0, i1, w, id, d] of [[34, 1, 4, .03, 77, .05], [22, 6, 9, .024, 78, .04]]) { k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let j = 0; j < n; j++) for (let i = i0; i < i1; i++) { const v = (j + .5) / n * 2 * PI, t = i > 7 ? .6 : 1, q = [[i, v - w], [i, v + w], [i + 1, v + w * t], [i + 1, v - w * t]], g = q.map(e => N(...e)); k.quad(...q.map(e => at(...e, d)), g.map(e => [e[0], e[1] - (i0 > 2 ? .35 : .24), e[2]]), g) } }) }
  })
}
/** Thin soles of pale crepe rubber below a pair of boots, for quiet feet: give it what D.serge() gives. m: their slot. */
export const crepe = (L, { m = 'trim' } = {}) => ({ ...L, boot(k, h) { L.boot(k, h); cm(k, () => k.at(0, -10.62, 0, () => { const P = q => SOLE.map(([x, z]) => [(x - .6 * Math.max(0, Math.min(1, z / 10)) - .3) * q + .3, (z - 8) * (1 + (q - 1) * .5) + 8]); k.loft([{ y: 0, p: P(1.03) }, { y: .5, p: P(1.08) }, { y: 1.9, p: P(1.07) }], { m }) })) } })
/** The sign of the 5th Infantry Division: a white Y on khaki. m: its white. */
export const fifthSign = (k, S, s, { m = 'glow', y = -.44 } = {}) => D.sewn(k, S, s, y, { id: 90 }).cloth([[-.75, -3], [.75, -3], [.75, -.4], [3.1, 2.5], [1.6, 3.1], [0, 1], [-1.6, 3.1], [-3.1, 2.5], [-.75, -.4]].reverse(), m)

// A rifleman of a fighting patrol at Anzio, March 1944, an infantryman of the 5th Division: he steals forward bent low, the No. 4 level in his right hand, a grenade ready in his left. A knitted cap comforter, burnt cork on his face, a brown leather jerkin over the battledress, thin crepe soles under his boots. He goes light: no helmet, no pack, no bottle; one large pouch, a cotton bandolier across his breast, the spike in its frog.
models['uk-inf-raider-rifleman'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6c5e42', panel: '#5c5339', trim: '#a1986c', frame: '#7b4e2e', metal: '#383a3b', rubber: '#5b3a28', glow: '#e4ddc6', accent: '#d5a07c', ink: '#15120f', glass: '#9a2d24' },
  build: (rig, u) => soldier(rig, u, {
    pose: { ...TRAIL, place: [-1.52, -1.52, 1.1], rot: [-.04, .08, 0], right: [-.4, -.3, -1] }, bones: { hip: [.54, 4.82], waist: 5.66, foot: [.86, 1.4, -1.2], bow: .34, chest: .16 }, look: -.2,
    gun: atTheTrail(D.no4), gunOptions: { sag: 5 }, left: { at: [.72, .75, 1.7], rot: [.1, -.3, -.2], draw: k => cm(k, () => mills(k)), grip: { at: [0, 0, 0], bar: [0, 1, 0], thick: 2.7, back: [.8, 0, .5], pole: [.7, -1, -.3] }, swing: .05 },
    coat: jerkin({ badges(k, S, s) { fifthSign(k, S, s); D.strips(k, S, s, { m: 'glass', y: -.74 }) } }), legs: crepe(D.serge({ metal: 'metal' })),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'b', beard: .6, tired: .8, look: -.2 }); cork(k); comforter(k) }, [-.06, 0, .02]),
    belt(k, S) {
      D.belt37(k, S, { metal: 'metal' }); hang(k, S, BELT, around(S, BELT, .22), () => D.frog37(k), { off: 1.2 }); for (const q of [-.17, -.225]) hang(k, S, BELT - .3, around(S, BELT, q), () => mills(k), { off: 4 })
      hang(k, S, BELT, around(S, BELT, .115), () => k.at(0, 14, -1.2, () => D.pouch37(k, { metal: 'metal' }), [.13, 0, 0]), { off: 1.2 })
    },
    chest: (k, S) => bandolier(k, S),
    more: D.stance({ left: [.72, 1.35, .1], right: [.72, -1.15, .45], lean: .03 }),
  }),
}

// Capital letters as strokes, 4 wide and 6 high
const LETTERS = (() => { const U = [[0, 6], [0, 0]], O = [[1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0]], D = [[0, 0], [0, 6], [2.6, 6], [4, 4.6], [4, 1.4], [2.6, 0], [0, 0]], P = [[0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]; return { A: [[[0, 0], [2, 6], [4, 0]], [[.8, 2.2], [3.2, 2.2]]], B: [U, P, [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]], C: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1]]], D: [D], E: [[[4, 6], [0, 6], [0, 0], [4, 0]], [[0, 3], [3, 3]]], F: [[[4, 6], [0, 6], [0, 0]], [[0, 3], [3, 3]]], G: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.8], [2.4, 2.8]]], H: [U, [[4, 0], [4, 6]], [[0, 3], [4, 3]]], I: [[[2, 0], [2, 6]]], J: [[[4, 6], [4, 1], [3, 0], [1, 0], [0, 1]]], K: [U, [[4, 6], [0, 2.4]], [[1.4, 3.6], [4, 0]]], L: [[[0, 6], [0, 0], [4, 0]]], M: [[[0, 0], [0, 6], [2, 2.6], [4, 6], [4, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]], O: [O], P: [U, P], Q: [O, [[2.4, 1.8], [4.4, -.6]]], R: [U, P, [[2.2, 3], [4, 0]]], S: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3], [3, 3], [4, 2], [4, 1], [3, 0], [1, 0], [0, 1]]], T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]], U: [[[0, 6], [0, 1], [1, 0], [3, 0], [4, 1], [4, 6]]], V: [[[0, 6], [2, 0], [4, 6]]], W: [[[0, 6], [1, 0], [2, 4], [3, 0], [4, 6]]], X: [[[0, 6], [4, 0]], [[0, 0], [4, 6]]], Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]], Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]] } })()
/** As title() of uk-dress.js, with the whole alphabet: the arched title of a regiment at the top of the sleeve. text, m: its ground, letters: their slot, w: how long, high: how high the letters are. */
export const regiment = (k, S, s, { text = '', m = 'rubber', letters = 'glow', y = .1, w = 11, high = 1.45, id = 92 } = {}) => {
  D.title(k, S, s, { text: '', m, y, w, high, id }); const B = D.sewn(k, S, s, y, { text: true, id }), sag = x => -((x / w * 2) ** 2) * 1.5, wide = c => (c === ' ' ? 3 : c === 'I' ? 2.4 : c === 'M' || c === 'W' ? 6.6 : 5.6), q = (w - 1.2) / [...text].reduce((a, c) => a + wide(c), 0), L = []; let x = -(w - 1.2) / 2
  for (const c of text) { const g = wide(c) * q, mid = x + g / 2; for (const p of LETTERS[c] ?? []) L.push(p.map(([a, b]) => { const X = c === 'I' ? mid : x + g * .12 + a / 4 * g * .76; return [X, (b / 6 - .5) * high + sag(mid) - (X - mid) * mid * 12 / w / w] })); x += g } B.lines(L, Math.min(.34, q * 1.5), letters)
}
/**
 * The bandolier for seven Sten magazines, of 1944: a broad sheet of canvas across the breast with seven tall narrow pockets side by side, 57 cm wide and 23 high, its lower edge a bow; over each pocket a flap of web of its own with a thin strap and a small buckle; one broad strap from corner to corner over the left shoulder and round behind. Draw it with chest(k, S), after the braces.
 * m: canvas and web, metal: the buckles, y: the height of its middle, tilt: how much higher its left end hangs, v: from and to around the body, d: how far off the cloth, in centimetres.
 */
export const stenBandolier = (k, S, { m = 'frame', metal = 'metal', y = 1.3, tilt = .13, v: [v0, v1] = [-1.5, 1.16], d = 2.3, high = 1.24 } = {}) => {
  const mid = q => y + tilt * lerp(v0, v1, q), top = q => mid(q) + high * .5, low = q => mid(q) - high * (.42 + .1 * Math.sin(q * PI)), n = 7, deep = (p, q) => { const t = Math.abs(Math.sin(q * n * PI)) ** .75; return d + (.5 + 2.3 * t * Math.sin(Math.min(1, .3 + p * 1.6) * PI / 2)) * (1 - Math.max(0, p - .82) * 3.6) }
  const at = (p, q, e = 0) => S(S.to(lerp(top(q), low(q), p)), lerp(v0, v1, q), (deep(p, q) + e) * CM)
  surf(k, (p, q) => at(p, q), { m, ps: [0, .14, .45, .9, 1], qs: Array.from({ length: n * 4 + 1 }, (_, i) => i / n / 4), id: 96 }); surf(k, (p, q) => at(p ? .02 : 0, q, p ? 0 : -d - .2), { m, ps: 1, qs: 14, id: 96 }); surf(k, (p, q) => at(1, q, -p * (d + .2)), { m, ps: 1, qs: 14, id: 96 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, -r * (d + .2)), { m, ps: 3, qs: 1, id: 96, turn: !q })
  for (let i = 0; i < n; i++) { const q = (i + .5) / n, w = .36 / n, F = (p, r, e) => at(p, q + (r * 2 - 1) * w, e); surf(k, (p, r) => F(lerp(-.05, .3 + .05 * (1 - Math.abs(r * 2 - 1)), p), r, .55 * Math.min(1, p * 5)), { m, ps: [0, .2, .6, 1], qs: 2, id: 97 }); surf(k, (p, r) => F(.3 + .05 * (1 - Math.abs(r * 2 - 1)), r, .55 * (1 - p)), { m, ps: 1, qs: 2, id: 97 }); lay(k, S, lerp(top(q), low(q), .33), lerp(v0, v1, q), () => { D.block(k, 0, 2.6, 0, 1.5, 6.4, .5, m, 0); k.at(0, -.9, .35, () => k.box(2.3, 1.7, .5, { m: metal, b: 0 })); k.at(0, -.9, .65, () => k.box(1.3, .7, .3, { m, b: 0 })) }, { off: deep(.33, q) + .5 }) }
  for (let i = 1; i < n; i++) { const q = i / n, v = lerp(v0, v1, q); pen(k, S, [[lerp(top(q), low(q), .3), v], [lerp(top(q), low(q), .6), v], [lerp(top(q), low(q), .88), v]], .024, { even: false, d: (d + .75) * CM, seg: 2 }) }
  D.overShoulder(k, S, [[top(0) - .2, v0 + .02], [top(0) + .06, v0 - .32], [1.62, -2.5], [1.86, -3.1], { x: .36, z: -.42 }, { x: .6, z: -.3 }, { x: .66, z: -.02 }, { x: .64, z: .26 }, [top(1) + .02, v1 + .06], [top(1) - .26, v1 + .02]], 5.2, { m, h: .5, d: d + .5 })
  lay(k, S, top(1) - .02, v1 + .05, () => D.buckle(k, 0, 0, 0, 6.2, metal, m), { off: d + 1 })
}

// A private of an assault section on the beach of Normandy, 6 June 1944, an infantryman of the 3rd Division: he storms forward bent low and fires from the shoulder, the Sten at his eye, its magazine out to the left, his left hand round the barrel nut. The deep helmet of the invasion army under a net with rags, battledress, the canvas bandolier with seven long pockets for magazines across his breast, two grenades at his belt; the small pack with the gas cape rolled on top of it, digging tool, bottle, light mask bag.
models['uk-inf-assault-sten'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6b5c3e', panel: '#4b5138', trim: '#aaa27a', frame: '#94703d', metal: '#393b3d', rubber: '#a12c22', glow: '#e9e4d4', accent: '#d8a27c', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.73, 2.06, .62], rot: [.02, .3, 0], right: [-1, -.7, -.2], left: [.6, -.8, -.1], palm: [-.83, -.28, .8], palm2: [-.4, -.9, 0] }, bones: { hip: [.54, 4.86], waist: 5.7, foot: [.84, 1.45, -1.3], bow: .3, chest: .34, neck: 1.93, headZ: .8 }, look: .3,
    gun: { ...guns.sten, grip: { ...guns.sten.grip, bar: [-.3, .9, .35] }, grip2: { at: [0, -.4, 27.6], bar: [.25, 0, 1], thick: 2.7 } }, coat: D.blouse({ neck: 'closed', badges(k, S, s) { regiment(k, S, s, { text: 'EAST YORKSHIRE' }); D.thirdSign(k, S, s); D.strips(k, S, s, { y: -.74 }) } }), legs: D.serge(),
    head: k => k.at(-.07, 0, 0, () => { face(k, { who: 'a', beard: .45, tired: .7, look: 0 }); D.mk3(k, { net: 'main', rag: true }) }, [.12, 0, .22]),
    belt(k, S) {
      D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .34, around(S, BELT, .5), () => D.tool37(k), { off: 1.4 }); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }); hang(k, S, BELT + .04, around(S, BELT, .32), () => D.maskBag43(k), { off: 1.4 })
      for (const q of [.035, -.05]) hang(k, S, BELT - .32, around(S, BELT, q), () => mills(k), { off: 3.2 })
    },
    chest(k, S) { D.straps37(k, S); D.sling37(k, S, { d: 2 }); k.mirror(() => hang(k, S, .62, .58, () => D.pouch37(k), { off: .3 })); stenBandolier(k, S) },
    back: (k, S) => hang(k, S, 2.0, PI, () => { D.pack37(k); k.at(0, 4.6, 5.6, () => D.capeRoll(k)) }, { off: 1 }),
    more: D.stance({ left: [.6, 1.5, .08], right: [.7, -1.35, .5], lean: .03 }),
  }),
}
