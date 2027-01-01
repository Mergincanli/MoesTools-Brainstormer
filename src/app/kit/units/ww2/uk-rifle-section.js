// British rifle sections: the ordinary infantry in battledress, a man of a night patrol and one of an assault section. Also the jerkin, the bandoliers and burnt cork.
import { SLOTS } from '../../shape.js'
import { fin, lerp, unit, cross } from '../../forms.js'
import { cover } from '../../beasts.js'
import { partOf, SOLE } from './body.js'
import { CM, soldier, face, hand, dyed, guns, hang, lay, along, around, cloth, strap, pen, patch, surf, sack, skirt, trunk, trousers, flex, gaiterFoot, cm, grenades, BELT, WRIST } from './people.js'
import { atTheTrail, TRAIL } from './de-line-infantry.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI, { mills } = grenades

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
  k.one(() => { for (const a of [.6, 2.2, 3.7, 5.3]) k.at(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 113.4, () => tube([[.75, 0], [.75, 3.8], [0, 3.9]], 5, m)) }); // both sights stand off to the left, for the magazine is in the way above the barrel
  k.at(0, 0, 0, () => { side([[106.4, 1.2], [108.4, 1.2], [107.8, 4.8], [109.6, 6.6], [108.6, 7.2], [106.2, 6.2]], 1.4, m, 0) }, [0, 0, -.46]); box(2.7, 21.4, 3.6, 1.5, 2, m, [0, 0, .12], 2); box(4.9, 21.4, 1.7, 3.8, 1, m, [0, 0, 0], 3.2); box(5.7, 20.9, .7, .7, .3, 'ink', [0, 0, 0], 3.2)
  // the bolt: a ring behind, its handle down on the right
  k.tube([[0, .4, -6.6], [0, 1.8, -7.8], [0, .8, -9], [0, -.6, -8]], .4, { m: m, n: 4, step: 2 }); k.tube([[-2, -.6, -2], [-3.6, -1.4, -2], [-3.8, -7, -1.8]], .6, { m: m, n: 5, step: 2 }); k.at(-3.8, -8, -1.8, () => k.lathe([[0, -1.2], [1.1, -.5], [1.1, .5], [0, 1.2]], { n: 7, m: m, soft: true }))
  // the butt: a bright casting, the curved pad behind it, the cheek rest, the handle below with its guard
  side([[-40, 4], [-29.4, 3.2], [-29.4, -6.6], [-32.4, -10.2], [-36.4, -11.4], [-34.6, -6], [-35.4, -1], [-38, 2.4]], 4.8, steel, .4); side([[-41.4, 4], [-39.4, 4.2], [-36.4, 1.2], [-34.4, -3.4], [-34.2, -7.4], [-35.8, -11.8], [-38, -11.2], [-37, -6.6], [-37.6, -2.6], [-39.4, 1.2]], 6.2, pad, .7); k.at(0, 3.4, -31.4, () => k.lathe([[1.3, 0], [1.3, 1.6], [0, 1.7]], { n: 8, m: steel })); side([[-28.6, -2.4], [-28.4, 1], [-26, 1.8], [-18.6, 1.4], [-16.4, -.4], [-16.4, -2.4]], 4.4, pad, .6)
  k.at(0, -9, -33.4, () => k.lathe([[1.3, -.6], [1.4, 2], [2.1, 4], [1.6, 7], [1.7, 9.6], [2.4, 10.8], [2.2, 12.2], [0, 12.6]], { axis: 'z', n: 8, m: pad }), [.85, 0, 0]); k.tube([[0, -9.6, -34.6], [0, -15, -35.4], [0, -19.4, -32], [0, -19.6, -26]], .55, { m: steel, n: 4, step: 3 })
  // the grip and its trigger
  side([[-7.6, -6.6], [-.6, -6.6], [-.8, -9.6], [-5.4, -10.4]], 3, steel, .3); side([[-6.4, -9.4], [-1.6, -9], [-.2, -13], [2.6, -18.4], [-1.4, -20], [-4.8, -14.4]], 3.2, pad, .6); k.tube([[0, -7, 5.2], [0, -10.2, 4.8], [0, -10.8, 1.8], [0, -9.4, -1.6]], .4, { m: steel, n: 4, step: 2 }); k.tube([[0, -7, 1.6], [0, -9.6, 2.4]], .35, { m, n: 4 })
  // the leg
  k.at(0, -7, 21.4, () => { box(-1.4, 0, 3, 3.6, 3.4, m); k.lathe([[1.1, -22], [1.2, -13], [1.7, -12.6], [1.7, -5], [1.3, -4.6], [1.3, -2]], { n: 8, m }); k.at(0, -23, 0, () => k.at(0, 0, 0, () => { k.box(19, 1.6, 4, { m: pad, b: .3 }); box(-1.8, 1.4, 19, 3, .7, m); box(1.3, 0, 3.4, 1.6, 3.4, m) }, [leg * .9, 0, 0])) }, [-leg, 0, 0])
} }

// The man with the Boys rifle, France in the winter of 1939 to 1940: he has the 16 kg level across his belly, the padded butt beside his right elbow, the long thin barrel with its round brake out to his left, the box of the magazine on top, one leg with a T foot below. The dish of his helmet is bare, the collar hooked shut, the square bag of the gas mask high on his breast; the gas cape is a roll on top of the small pack, the long bayonet at his left hip.
models['uk-inf-boys-rifleman'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6e6044', panel: '#5b573e', trim: '#a49b76', frame: '#5e3a25', metal: '#34383c', rubber: '#8d8f88', glow: '#ffffff', accent: '#dfae88', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.63, .1, 1.4], rot: [-.05, .71, .06], right: [-.4, -.58, -.71], left: [.53, -.73, -.42], palm: [-.93, -.19, -.31], palm2: [-.18, -.98, 0] }, bones: { hip: [.54, 5.24], waist: 6.14, foot: [.66, 1.0, -.85], bow: -.03, chest: .3 }, look: .25,
    gun: { ...boys, grip: { ...boys.grip, bar: [-.13, .97, -.2], fixed: true }, grip2: { ...boys.grip2, bar: [.28, -.05, .96], fixed: true } }, gunOptions: { steel: 'rubber', leg: .5 }, coat: D.blouse({ neck: 'closed' }), legs: D.serge(),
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
 * The leather jerkin over the blouse: a long waistcoat of brown leather without collar or sleeves, its shoulders stand out over the sleeves; a seam down the back, four large brown buttons on patches of leather from just below the neck to above the belt, the left half over the right one, its hem bound and a little longer in front. It hangs to the crotch.
 * m: leather, worn: its edge, serge: the blouse below it, stud: the buttons, long: how far it hangs below the belt, front: how far its hem stands off in front, over a lifted thigh, collar: that of the blouse, as softCollar() of uk-dress.js, for one that lies out over the leather. Other options as blouse() of uk-dress.js: badges, for example.
 */
export const jerkin = ({ m = 'rubber', serge = 'main', stud: st = m, worn = 'frame', long = 1.42, fat = .1, front = .2, collar = {}, ...o } = {}) => {
  const B = D.blouse({ m: serge, neck: null, straps: false, ...o }), FOLDS = [[1.45, 1.2, .8, .5, .03, .13], [1.4, -1.2, .8, -.5, .03, .13], [.5, 1.25, .8, -.35, .035, .13], [.46, -1.3, .8, .35, .035, .13], [.2, .7, .7, -.12, .04, .11, .7], [.18, -.8, .7, .12, .04, .11, .7], [.24, 2.5, .9, -.2, .045, .12], [.28, -2.5, .9, .2, .045, .12]]
  // the edge of the left half, on his right: the leather is worn paler there, with a thin line of shade beside it
  const edge = (k, S, P) => { strap(k, S, P, .55, { m: worn, h: .15, d: .2, seg: 4, id: 65 }); pen(k, S, P.map(([y, v]) => [y, v - .02]), .016, { even: true, d: .022 }) }
  return { ...B,
    torso(k) {
      cloth(k, trunk(.02).slice(0, 4), { m: serge, n: 16, seg: 1, id: 64 }); const S = cloth(k, trunk(fat).slice(2), { m, n: 26, seg: 2, id: 65, folds: FOLDS }), y = a => { const t = Math.atan2(Math.sin(a), Math.cos(a)) / .82; return 2.28 - (t * t < 1 ? .3 * (1 - t * t) ** .6 : 0) }
      // the blouse in the neck of it, with the collar hooked shut; the bound edge around the neck
      cover(k, S, { u: [S.to(2.29), q => S.to(y((q * 2 - 1) * .82))], v: [-.82, .82], h: .02, m: serge, b: 0, na: 2, nb: 10, sink: .02, worn: false }); D.softCollar(k, { S, m: serge, gap: .02, spread: .17, drop: .2, high: [2.38, 2.6], w: .23, out: .1, off: 0, tip: .04, ...collar })
      strap(k, S, Array.from({ length: 19 }, (_, i) => { const a = (i / 9 - 1) * .95; return [y(a), a] }), 1.1, { m, h: .5, d: .1, seg: 1, id: 65 })
      // the shoulders: they lie over the top of the sleeve like a short roof
      k.mirror(() => {
        const C = [0, 1.68, -.06], R = .485, at = (p, q, d = 0) => { const a = lerp(-1.75, 1.75, q), c = Math.max(0, Math.cos(a * .9)), x = lerp(.8, 1.04 + .4 * c ** .7, p), r = R + d - .03 * p * p + .03 * Math.sin(p * PI); return [x, C[1] + Math.cos(a) * r - .02 * p, C[2] + Math.sin(a) * r * (1.02 + .06 * (1 - p))] }
        surf(k, (p, q) => at(p, q), { m, ps: 3, qs: 12, id: 65, turn: true }); surf(k, (p, q) => at(1, q, -.045 * p), { m, ps: 1, qs: 12, id: 65, turn: true }); surf(k, (p, q) => at(1 - p * .5, q, -.045), { m: 'ink', ps: 1, qs: 12, turn: true })
      })
      // where the left half lies over the right one, and its buttons
      edge(k, S, [[1.95, -.13], [.9, -.13], [-.1, -.13]]); for (const b of [1.76, 1.215, .67, .135]) { patch(k, S, [[b + .12, -.07], [b + .12, .1], [b, .19], [b - .12, .1], [b - .12, -.07]], m, { d: .025, size: .5 }); D.hornButton(k, S, b, .0, { m: st, d: .035 }) }
      // the seam of the yoke, from the neck to the armhole
      k.mirror(() => pen(k, S, [[2.2, .95], [2.02, 1.08], [1.8, 1.16]], .018, { even: true }))
      pen(k, S, [[2.1, PI], [1.1, PI], [0, PI]], .024, { even: true }); return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .1, fat).map(([y, z, w, f, b, e], i) => [y, z, w + .01 * i, f + [0, .02, .08, .16, front][i], b, e]), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .04, .09, .6], [-.18, -2.3, .9, -.1, .045, .09, .6], [-long * .5, .75, .7, .3, .02, .12], [-long * .55, -1.0, .7, -.3, .02, .12], [-long * .5, 2.6, .8, .2, .035, .13]] })
      edge(k, S, [[-.05, -.13], [-long * .5, -.135], [-long + .02, -.16]]); strap(k, S, [[-long + .03, 0], [-long + .03, PI], [-long + .03, 2 * PI]], 1.1, { m, h: .5, d: .5, seg: 12, id: 65 }); pen(k, S, [[-.05, PI], [-long + .06, PI]], .024, { even: true })
      return S
    },
  }
}
/** The bandolier of thin cotton for fifty rounds: five pockets on a narrow band, each with two clips and its flap down, from the left shoulder over the breast to the right hip and round behind. Draw it with chest(k, S), after the straps. */
export const bandolier = (k, S, { m = 'trim', d = 1.2 } = {}) => {
  const L = [[-.02, -1.62], [.5, -1.1], [1.06, -.42], [1.6, .22], [2.02, .84]]; D.overShoulder(k, S, [...L.map(([y, v]) => [y + .02, v]), { x: .64, z: .26 }, { x: .68, z: -.05 }, { x: .64, z: -.32 }, [1.8, 2.45], [1.3, 2.8], [.75, 3.3], [.28, 4.0], [-.02, 4.66]], 4.4, { m, h: .35, d: d - .3 })
  along(k, S, L, 5, (q, i) => { const w = 10.6; k.at(0, 0, 0, () => { sack(k, w, 9.4, 2.7, { m, e: 4, n: 10, top: .97, low: .95 }); D.flat(k, [[-w * .49, .5], [w * .49, .5], [w * .5, -3.4], [w * .3, -4.6], [0, -4.9], [-w * .3, -4.6], [-w * .5, -3.4]], 2.35, .5, m, .1); k.at(0, -4.3, 2.95, () => k.box(1.5, .5, .25, { m: 'metal', b: 0 })) }, [0, 0, (i % 2 ? .05 : -.04)]) }, { d, from: .1, to: .9 })
}
/**
 * Burnt cork on the face drawn before it with face(k), rubbed on with the fingers in broad soft streaks: across the brow, down the nose, over each cheekbone towards the jaw, on the chin. All of the skin is a little sooty, the streaks are black in the middle and run out at their edges; around the eyes and the mouth the skin stays clean.
 * m: the slot of the soot, skin: that of the face, all: how sooty the face is between the streaks, 0 to 1: a man who rubbed it on with both hands is grey from the brow to the throat.
 * on: () => face(k, ...): then it draws the face itself with the soot in its own skin, which saves 1,700 triangles.
 */
export const cork = (k, { m = 'rubber', skin = 'accent', all = .3, on = null, id = 70 } = {}) => {
  const soft = (a, b, v) => { const e = Math.max(0, Math.min(1, (v - a) / (b - a))); return e * e * (3 - 2 * e) }
  // the streaks: from [x, y] to [x, y], half their width, how black
  const L = [[-4.6, 16.9, 4.8, 17.2, 1.2, 1], [.1, 13.2, .1, 8.8, 1.15, .8], [-3.2, 10.9, -7.2, 8.2, 1.35, 1.05], [3.0, 11.0, 7.0, 8.9, 1.4, 1], [-4.2, 8.2, -6.4, 4.6, 1.15, .85], [4.4, 8.4, 6.5, 5.2, 1.05, .9], [-2.4, 2.4, 2.6, 2.7, 1.25, .95]]
  const thick = ([x, y, z]) => {
    let g = 0; for (const [a, b, c, d, w, q] of L) { const X = c - a, Y = d - b, l = X * X + Y * Y, e = Math.max(0, Math.min(1, ((x - a) * X + (y - b) * Y) / l)), r = Math.hypot(x - a - X * e, y - b - Y * e) / w; g = Math.max(g, q * Math.exp(-r * r * .8) * (1 - .25 * e)) }
    const bare = Math.exp(-(((Math.abs(x) - 3.4) / 2) ** 2) - ((y - 13.2) / 1.2) ** 2) + Math.exp(-((x / 2.8) ** 2) - ((y - 6.3) / 1.1) ** 2)
    return Math.min(all + .1 * Math.sin(x * 1.3 + y * .7) + .6 * g - .7 * bare, (z + (on ? 7 : .4)) * .3, (y + 1) * .22)
  }
  const layers = [[skin, .04, .62, .045, 0, 1], [m, .58, 1.1, .075, .1, .8]]
  if (on) {
    const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri, s = SLOTS.indexOf(layers.shift()[0]); k.tri = function (a, b, c, n, ink, hi) { if (this.s !== s || !n) return tri.call(this, a, b, c, n, ink, hi); const N = Array.isArray(n[0]) ? n : [n, n, n]; return tri.call(this, a, b, c, [a, b, c].map((p, i) => { const e = soft(0, .58, thick(p) - .04); return [N[i][0], N[i][1] - e, N[i][2] - e * .25] }), ink ?? N, hi) }
    try { on() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
  }
  const F = k.skin?.H; if (!F) return
  cm(k, () => { for (const [slot, from, to, d, a, b] of layers) { if (!k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m: slot }); for (const t of partOf(F, q => thick(q) - from)) k.tri(...t.map(([p, n]) => p.map((e, i) => e + n[i] * d)), t.map(q => { const low = a + (b - a) * soft(0, to - from, q[2]); return [q[1][0], q[1][1] - low, q[1][2] - low * .25] }), t.map(q => q[1])) }) } })
}
/** A hand black with soot, for hand of soldier(): it is drawn in the light tone of the slot m, here brown leather, so that it is duller and darker than clean skin. */
export const sootyHand = (k, q, m = 'frame') => dyed(k, { accent: [m, true] }, () => hand(k, q))
/** The cap comforter as an infantryman wears it: a knitted tube pulled over the skull like a cap, low and round, its edge rolled up thick all around, the ribs of the knitting in the shade of the wool. In the frame of head(k). m: its slot. */
export const comforter = (k, { m = 'panel' } = {}) => {
  // [height, how wide against the skull, how far to the side and back it leans]
  const R = [[15.7, .96, 0], [15.2, 1.01, 0], [15.6, 1.07, 0], [17.4, 1.115, 0], [19.2, 1.1, 0], [20.1, 1.05, 0], [20.0, 1.02, 0], [22.4, 1.02, -.1], [24.6, .93, -.4], [26.4, .74, -.9], [27.4, .46, -1.2], [27.75, .2, -1.4], [27.8, 0, -1.5]]
  const at = (i, v, d = 0) => { const [y, r, l] = R[i], c = Math.cos(v), s = Math.sin(v), up = Math.max(0, y - 21) / 7, w = r * (1 + .035 * up * Math.sin(v * 3 + 1)); return [s * (w * 9.35 + d) + l * .8, y + (y < 21 ? 1.3 * c - .9 : .3 * c) + .5 * up * Math.sin(v * 2 + .6), c * (w * (c > 0 ? 10.4 : 11.7) + d) - .5 + l * .6] }
  cm(k, () => {
    surf(k, (p, q) => at(6 + Math.round(p * 6), q * 2 * PI), { m, ps: 6, qs: 20, id: 78, turn: true }); surf(k, (p, q) => at(Math.round(p * 6), q * 2 * PI), { m, ps: 6, qs: 24, id: 77, turn: true })
    // the ribs are only a softer shade: they go by the lines of the cap itself, so that no pen line runs along them
    const N = (i, v) => { const a = at(Math.max(0, i - 1), v), b = at(Math.min(12, i + 1), v), c = at(i, v - .1), e = at(i, v + .1), x = a.map((q, n) => b[n] - q), y = c.map((q, n) => e[n] - q), n = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], l = Math.hypot(...n), s = n[0] * Math.sin(v) + n[2] * Math.cos(v) < 0 ? -1 : 1; return n.map(q => q / l * s) }
    for (const [n, i0, i1, w, id, d] of [[34, 1, 4, .03, 77, .05], [22, 6, 9, .024, 78, .04]]) { k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let j = 0; j < n; j++) for (let i = i0; i < i1; i++) { const v = (j + .5) / n * 2 * PI, t = i > 7 ? .6 : 1, q = [[i, v - w], [i, v + w], [i + 1, v + w * t], [i + 1, v - w * t]], g = q.map(e => N(...e)); k.quad(...q.map(e => at(...e, d)), g.map(e => [e[0], e[1] - (i0 > 2 ? .2 : .12), e[2]]), g) } }) }
  })
}
/** Thin soles of pale crepe rubber below a pair of boots, for quiet feet: give it what D.serge() gives. m: their slot. */
export const crepe = (L, { m = 'trim' } = {}) => ({ ...L, boot(k, h) { L.boot(k, h); cm(k, () => k.at(0, -10.62, 0, () => { const P = q => SOLE.map(([x, z]) => [(x - .6 * Math.max(0, Math.min(1, z / 10)) - .3) * q + .3, (z - 8) * (1 + (q - 1) * .5) + 8]); k.loft([{ y: 0, p: P(1.03) }, { y: .5, p: P(1.08) }, { y: 1.9, p: P(1.07) }], { m }) })) } })
/** The sign of the 5th Infantry Division: a white Y on khaki. m: its white. */
export const fifthSign = (k, S, s, { m = 'glow', y = -.44 } = {}) => D.sewn(k, S, s, y, { id: 90 }).cloth([[-.75, -3], [.75, -3], [.75, -.4], [3.1, 2.5], [1.6, 3.1], [0, 1], [-1.6, 3.1], [-3.1, 2.5], [-.75, -.4]].reverse(), m)

// A rifleman of a fighting patrol at Anzio, March 1944, an infantryman of the 5th Division: he steals forward bent low, the No. 4 level in his right hand, a grenade ready in his left. A knitted cap comforter, burnt cork on his face, a brown leather jerkin over the battledress, thin crepe soles under his boots. He goes light: no helmet, no pack, no bottle; one large pouch, a cotton bandolier across his breast, the spike in its frog.
models['uk-inf-raider-rifleman'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6c5e42', panel: '#5c5339', trim: '#a1986c', frame: '#7b4e2e', metal: '#3b3a37', rubber: '#5b3a28', glow: '#e4ddc6', accent: '#d5a07c', ink: '#15120f', glass: '#9a2d24' },
  build: (rig, u) => soldier(rig, u, {
    pose: { ...TRAIL, place: [-1.52, -1.52, 1.1], rot: [-.04, .08, 0], right: [-.4, -.3, -1] }, bones: { hip: [.54, 4.82], waist: 5.66, foot: [.86, 1.4, -1.2], bow: .34, chest: .16 }, look: -.2,
    gun: atTheTrail(D.no4), gunOptions: { sag: 5 }, hand: sootyHand, left: { at: [.72, .75, 1.7], rot: [.1, -.3, -.2], draw: k => cm(k, () => k.at(-.42, 0, -.26, () => mills(k), [0, -.56, 0])), grip: { at: [0, -.5 * CM, 0], bar: [0, 1, 0], thick: 4, back: [.8, 0, .5], pole: [.7, -1, -.3] }, swing: .05 },
    coat: jerkin({ badges(k, S, s) { dyed(k, { glow: ['trim', true] }, () => fifthSign(k, S, s)); D.strips(k, S, s, { m: 'glass', y: -.74 }) } }), legs: crepe(D.serge({ metal: 'metal' })),
    head: k => k.at(0, 0, 0, () => { cork(k, { m: 'metal', all: .36, on: () => face(k, { who: 'b', beard: .6, tired: .8, look: -.2 }) }); comforter(k) }, [-.06, 0, .02]),
    belt(k, S) {
      D.belt37(k, S, { metal: 'metal' }); hang(k, S, BELT, around(S, BELT, .22), () => D.frog37(k), { off: 1.2 }); for (const q of [-.17, -.225]) hang(k, S, BELT - .3, around(S, BELT, q), () => mills(k), { off: 4 })
      hang(k, S, BELT, around(S, BELT, .115), () => k.at(0, 14, -1.2, () => D.pouch37(k, { metal: 'metal' }), [.13, 0, 0]), { off: 1.2 })
    },
    chest: (k, S) => bandolier(k, S),
    more: D.stance({ left: [.72, 1.35, .1], right: [.72, -1.15, .45], lean: .03 }),
  }),
}

/** As title() of uk-dress.js with letters that stand upright along the arch, for long names: text, m: its ground, letters: their slot, w: how long, high: how high the letters are. */
export const regiment = (k, S, s, { text = '', m = 'rubber', letters = 'glow', y = .1, w = 11, high = 1.45, id = 92 } = {}) => {
  D.title(k, S, s, { text: '', m, y, w, high, id }); const B = D.sewn(k, S, s, y, { text: true, id }), sag = x => -((x / w * 2) ** 2) * 1.5, wide = c => (c === ' ' ? 3 : c === 'I' ? 2.4 : c === 'M' || c === 'W' ? 6.6 : 5.6), q = (w - 1.2) / [...text].reduce((a, c) => a + wide(c), 0), L = []; let x = -(w - 1.2) / 2
  for (const c of text) { const g = wide(c) * q, mid = x + g / 2; for (const p of D.LETTERS[c] ?? []) L.push(p.map(([a, b]) => { const X = c === 'I' ? mid : x + g * .12 + a / 4 * g * .76; return [X, (b / 6 - .5) * high + sag(mid) - (X - mid) * mid * 12 / w / w] })); x += g } B.lines(L, Math.min(.34, q * 1.5), letters)
}
/**
 * The bandolier for seven Sten magazines, of 1944: a broad sheet of canvas across the breast with seven tall narrow pockets side by side, 57 cm wide and 23 high, its lower edge a bow; over each pocket a flap of web of its own with a thin strap and a small buckle; one broad strap from corner to corner over the left shoulder and round behind. Draw it with chest(k, S), after the braces.
 * m: canvas and web, metal: the buckles, y: the height of its middle, tilt: how much higher its left end hangs, v: from and to around the body, d: how far off the cloth, in centimetres.
 */
export const stenBandolier = (k, S, { m = 'frame', metal = 'metal', y = 1.3, tilt = .13, v: [v0, v1] = [-1.5, 1.16], d = 2.3, high = 1.24 } = {}) => {
  const mid = q => y + tilt * lerp(v0, v1, q), top = q => mid(q) + high * .5, low = q => mid(q) - high * (.42 + .1 * Math.sin(q * PI)), n = 7, deep = (p, q) => { const t = Math.abs(Math.sin(q * n * PI)) ** .75; return d + (.5 + 2.3 * t * Math.sin(Math.min(1, .3 + p * 1.6) * PI / 2)) * (1 - Math.max(0, p - .82) * 3.6) }
  const at = (p, q, e = 0) => S(S.to(lerp(top(q), low(q), p)), lerp(v0, v1, q), (deep(p, q) + e) * CM)
  surf(k, (p, q) => at(p, q), { m, ps: [0, .14, .45, .9, 1], qs: Array.from({ length: n * 4 + 1 }, (_, i) => i / n / 4), id: 96 }); surf(k, (p, q) => at(p ? .02 : 0, q, p ? 0 : -d - .2), { m, ps: 1, qs: 9, id: 96 }); surf(k, (p, q) => at(1, q, -p * (d + .2)), { m, ps: 1, qs: 9, id: 96 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, -r * (d + .2)), { m, ps: 3, qs: 1, id: 96, turn: !q })
  for (let i = 0; i < n; i++) { const q = (i + .5) / n, w = .36 / n, F = (p, r, e) => at(p, q + (r * 2 - 1) * w, e); surf(k, (p, r) => F(lerp(-.05, .3 + .05 * (1 - Math.abs(r * 2 - 1)), p), r, .55 * Math.min(1, p * 5)), { m, ps: [0, .2, .6, 1], qs: 2, id: 97 }); surf(k, (p, r) => F(.3 + .05 * (1 - Math.abs(r * 2 - 1)), r, .55 * (1 - p)), { m, ps: 1, qs: 2, id: 97 }); lay(k, S, lerp(top(q), low(q), .33), lerp(v0, v1, q), () => { D.block(k, 0, 2.6, 0, 1.5, 6.4, .5, m, 0); k.at(0, -.9, .35, () => k.box(2.3, 1.7, .5, { m: metal, b: 0 })); k.at(0, -.9, .65, () => k.box(1.3, .7, .3, { m, b: 0 })) }, { off: deep(.33, q) + .5 }) }
  for (let i = 1; i < n; i++) { const q = i / n, v = lerp(v0, v1, q); pen(k, S, [[lerp(top(q), low(q), .3), v], [lerp(top(q), low(q), .6), v], [lerp(top(q), low(q), .88), v]], .024, { even: false, d: (d + .75) * CM, seg: 2 }) }
  D.overShoulder(k, S, [[top(0) - .2, v0 + .02], [top(0) + .06, v0 - .32], [1.62, -2.5], [1.86, -3.1], { x: .36, z: -.42 }, { x: .6, z: -.3 }, { x: .66, z: -.02 }, { x: .64, z: .26 }, [top(1) + .02, v1 + .06], [top(1) - .26, v1 + .02]], 5.2, { m, h: .5, d: d + .5 })
  lay(k, S, top(1) - .02, v1 + .05, () => D.buckle(k, 0, 0, 0, 6.2, metal, m), { off: d + 1 })
}

// A private of an assault section on the beach of Normandy, 6 June 1944, an infantryman of the 3rd Division: he storms forward bent low and fires from the shoulder, the Sten at his eye, its magazine out to the left, his left hand round the barrel nut. The deep helmet of the invasion army under a net with rags, battledress, the canvas bandolier with seven long pockets for magazines across his breast, two grenades at his belt; the small pack with the gas cape rolled on top of it, digging tool, bottle, light mask bag.
models['uk-inf-assault-sten'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#6b5c3e', panel: '#4b5138', trim: '#aaa27a', frame: '#7d5636', metal: '#393b3d', rubber: '#a12c22', glow: '#e9e4d4', accent: '#d8a27c', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-1.08, 1.61, .78], rot: [-.025, .438, 0], right: [-.86, -.51, .04], left: [.2, -.98, .08], palm: [-.55, -.59, .6], palm2: [-.61, -.79, .08] }, bones: { hip: [.54, 4.86], waist: 5.7, foot: [.84, 1.45, -1.3], bow: .28, chest: .44, neck: 1.91, headZ: .93 }, look: .155,
    gun: { ...D.sten2, grip: { ...D.sten2.grip, bar: [-.52, .8, .3], fixed: true }, grip2: { ...D.sten2.grip2, bar: [.43, -.25, .87], fixed: true } }, coat: D.blouse({ neck: 'closed', badges(k, S, s) { dyed(k, { glow: ['trim', true] }, () => regiment(k, S, s, { text: 'EAST YORKSHIRE' })); D.thirdSign(k, S, s); D.strips(k, S, s, { y: -.74 }) } }), legs: D.serge(),
    head: k => k.at(-.06, 0, 0, () => { face(k, { who: 'a', beard: .45, tired: .7, look: 0 }); D.mk3(k, { net: 'main', rag: D.RAGS.filter((_, i) => i % 3) }) }, [.29, -.01, .375]),
    belt(k, S) {
      D.belt37(k, S, { front: 2.4 }); D.braceEnds(k, S); hang(k, S, BELT - .34, around(S, BELT, .53), () => D.tool37(k), { off: 1.4 }); hang(k, S, BELT - .04, around(S, BELT, .7), () => D.bottle37(k, { m: 'main' }), { off: 1.2 }); hang(k, S, BELT + .04, around(S, BELT, .28), () => D.maskBag43(k), { off: 1.4 })
      for (const q of [.035, -.05]) hang(k, S, BELT - .32, around(S, BELT, q), () => mills(k), { off: 3.2 })
    },
    chest(k, S) { D.straps37(k, S); D.sling37(k, S, { d: 2 }); k.mirror(() => hang(k, S, .62, .58, () => D.pouch37(k), { off: .3 })); stenBandolier(k, S, { m: 'trim' }) },
    back: (k, S) => hang(k, S, 2.0, PI, () => { D.pack37(k); k.at(0, 4.6, 5.6, () => D.capeRoll(k)) }, { off: 1 }),
    more: D.stance({ left: [.6, 1.5, .08], right: [.7, -1.35, .5], lean: .03 }),
  }),
}

/** Chevrons of white tape on both upper sleeves, points down: n of them. m: their slot, y: how far below the shoulder the lowest one has its point. */
export const chevrons = (k, S, s, { n = 3, m = 'glow', y = -.86, id = 94 } = {}) => { const B = D.sewn(k, S, s, y, { id }); for (let i = 0; i < n; i++) { const h = i * 1.75; B.cloth([[-4, h + 3], [0, h], [4, h + 3], [4, h + 4.25], [0, h + 1.25], [-4, h + 4.25]], m) } }
/** The sign of the 1st Infantry Division: a white triangle. */
export const firstSign = (k, S, s, { m = 'glow', y = -.06, id = 95 } = {}) => D.sewn(k, S, s, y, { id }).cloth([[-2.5, -1.9], [2.5, -1.9], [0, 2.3]], m)

// ---------------------------------------------------------------- weapons of both, the infantry and the raiders
/** The three turns of a weapon whose muzzle looks along m and whose upper side looks along u, for pose.rot of soldier(). */
export const turned = (m, u) => { const z = unit(m), x = unit(cross(u, z)), y = cross(z, x); return [Math.asin(-z[1]), Math.atan2(z[0], z[2]), Math.atan2(x[1], y[1])] }
/** A flat piece in the plane of a weapon, its corners [z, y], th thick around x. */
export const slab = (k, pts, x, th, m = 'metal', b = .25) => k.at(x, 0, 0, () => fin(k, pts, th, { m, b }))
/** A body along the barrel with rounded edges: rows [z, top, bottom, half its width]. */
export const stock = (k, rows, m = 'frame', r = .34) => k.at(0, 0, 0, () => k.loft(rows.map(([z, t, b, w]) => { const h = (t - b) / 2, c = (t + b) / 2, P = []; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) for (const q of sx * sy > 0 ? [0, 1] : [1, 0]) P.push([sx * w * (q ? 1 - r * 1.3 : 1), -(c + sy * h * (q ? 1 : 1 - r))]); return { y: z, p: P } }), { m, soft: true }), [PI / 2, 0, 0])
/**
 * The Thompson M1928A1, 85.6 cm: the butt falls away from the body, the knob of the bolt stands on top, behind it the tall sight; cooling fins around the barrel, a slotted brake at the muzzle with the foresight on it.
 * fore: 'level' (a flat piece of wood below the barrel) or 'grip' (an upright grip with hollows for the fingers; take grip2 from tommyGrip then). mag: how many rounds, 20 or 30. m: steel, wood, strap: the slot of a web sling or null.
 */
export const tommy = { len: 85.6, butt: [0, -14.5, -43], grip: { at: [0, -9.8, -6.3], bar: [0, .91, .41], thick: 1.9 }, grip2: { at: [0, -2.9, 20.6], thick: 2.4 }, muzzle: 42.6, draw(k, { m = 'metal', wood = 'frame', fore = 'level', mag = 20, strap: st = null, sag = 11, low: deep, twist } = {}) {
  const pipe = (P, y = 0, n = 10) => k.at(0, y, 0, () => k.lathe(P, { axis: 'z', n, m })), box = (x, y, z, w, h, d, q = m, b = .15) => k.at(x, y - h / 2, z, () => k.box(w, h, d, { m: q, b }))
  stock(k, [[-42.4, -8.5, -20.8, 1.7], [-41.4, -8.1, -20.7, 2.1], [-34, -5.9, -17.1, 2.2], [-27.6, -4.5, -14, 2.1], [-21.6, -3.5, -10.8, 1.95], [-16, -2.9, -8, 1.8], [-11.6, -2.7, -5.8, 1.6]], wood); slab(k, [[-43, -8.2], [-41.9, -7.8], [-41.5, -20.9], [-42.6, -21.1]], 0, 4.1)
  // the body, the frame below it, the grip, the guard, the trigger, the magazine
  slab(k, [[-21.6, -.6], [-20.4, 1.4], [-19, 1.9], [13, 1.9], [13, -3.3], [-19.6, -3.3], [-21.6, -2.6]], 0, 3.9, m, .6); slab(k, [[-13.4, -3], [8.6, -3], [8.6, -5.2], [3.4, -6.4], [-2, -6.4], [-5, -5.6], [-13.4, -4.9]], 0, 3.0)
  slab(k, [[-8.4, -5.0], [-3.0, -5.4], [-3.3, -7.2], [-4.5, -8.2], [-4.4, -9.6], [-5.7, -10.6], [-5.6, -12], [-6.7, -12.8], [-7.2, -15.3], [-8.4, -16], [-11.2, -15], [-10.6, -11.6], [-9.6, -8]], 0, 3.3, wood, .8); k.tube([[0, -6.2, -2], [0, -8.6, -1.6], [0, -9, 2.2], [0, -8.2, 3.6], [0, -5.8, 3.9]], .42, { m, n: 5, step: 1 }); k.tube([[0, -6.2, .4], [0, -7.8, 1.2]], .4, { m, n: 5, step: 1 })
  const low = mag > 20 ? -23.4 : -16.8; slab(k, [[3.6, -3.4], [7.5, -3.4], [7.5, low], [3.6, low]], 0, 2.4); box(0, low, 5.55, 2.8, .7, 4.3)
  // the port on the right, the catches on the left; the slot on top with the knob in it, and the sight behind it
  box(-1.95, .3, 7, .3, 1.7, 5.4, 'ink', 0); box(2.05, -3.6, 1.8, .5, 1.5, 3.4); box(2.05, -3.2, -5.4, .5, 1.1, 2.2); box(0, 1.95, -3, .9, .2, 19, 'ink', 0); k.at(0, 1.9, 3.4, () => { k.lathe([[.55, 0], [.55, .7], [1.05, .8], [1.05, 2], [.8, 2.2], [0, 2.2]], { n: 8, m }); k.at(0, 1.5, 0, () => k.box(.4, .8, 2.3, { m: 'ink', b: 0 })) })
  box(0, 2.3, -17, 2.2, 1, 3.6); k.mirror(() => slab(k, [[-18.6, 2.6], [-15.4, 2.6], [-16, 4], [-18, 4]], 1.1, .4, m, .05)); box(0, 3, -16.4, 1.5, .5, 3.4)
  // the fins, the bare barrel, the brake with its slots and the foresight
  const F = [[1.9, 12.8], [1.9, 13.4]]; for (let i = 0; i < 13; i++) F.push([1.2, 13.9 + i * 1.08], [1.75 - i * .022, 14.3 + i * 1.08], [1.75 - i * .022, 14.6 + i * 1.08]); pipe([...F, [1.0, 28.2], [.92, 36.6], [1.3, 36.8], [1.3, 42.4], [1.05, 42.6], [.6, 42.6], [.55, 41], [0, 41]]); for (let i = 0; i < 4; i++) box(0, 1.42, 38.1 + i * 1.1, 1.5, .5, .45, 'ink', 0); slab(k, [[37, 1.2], [39.4, 1.2], [38.4, 3.1], [37.4, 3.1]], 0, .6, m, .05)
  if (fore === 'level') stock(k, [[13.6, -1.1, -3.9, 1.7], [15, -.9, -4.6, 2.05], [24.6, -.9, -4.4, 2.0], [26.6, -1.1, -3.4, 1.6]], wood)
  else { slab(k, [[13, -1.6], [24.6, -1.4], [24.6, -2.9], [13, -3.2]], 0, 1.7); slab(k, [[18.9, -2.6], [22.9, -2.6], [23.4, -4], [22.5, -5.2], [22.9, -6.6], [22, -7.8], [22.3, -9.2], [21.4, -10.4], [21.4, -13], [20.4, -14], [18.2, -13.7], [17.8, -11]], 0, 3.1, wood, .8) }
  if (st) D.webSling(k, { m: st, z0: -36, y0: -19, z1: fore === 'grip' ? 13.5 : 25, y1: fore === 'grip' ? -3 : -4.2, sag, low: deep, twist, out: fore === 'grip' ? 4 : 1.2 })
} }
/** Where the left hand holds the upright grip of it. */
export const tommyGrip = { at: [0, -8.2, 20.6], bar: [0, .97, .22], thick: 2.0 }

/** The rifle No. 1 Mk III* (the SMLE, 113 cm): the blunt nose and the wood that runs on to the muzzle. strap: the slot of its web sling or null, sag, low, twist: how it hangs, as webSling() of uk-dress.js. */
export const smle = { ...guns.no4, draw(k, { strap: st = 'trim', sag = 9, low, twist } = {}) { guns.no4.draw(k, { no1: true, strap: null }); if (st) D.webSling(k, { m: st, sag, low, twist }) } }

// ---------------------------------------------------------------- the dress of hot countries: drill shirt, shorts, hose tops, short puttees, and what goes with them in the desert
const mid = (a, b, t) => a + (b - a) * t
/** The open end of a sleeve or a trouser leg at the height y below its joint: a turned edge and the shade inside. r: [half width, front, back], z: how far its middle lies forward. */
const hem = (k, y, [w, f, b], { m, z = 0, deep = .2, to = .25 }) => { const at = (e, h) => q => { const a = q * 2 * PI, c = Math.cos(a); return [Math.sin(a) * (w - e), -h, z + c * ((c > 0 ? f : b) - e)] }; surf(k, (p, q) => at(.035 * p, y)(q), { m, ps: 1, qs: 18 }); surf(k, (p, q) => at(.035 + .05 * p, y - deep * p)(q), { m: 'ink', ps: 1, qs: 18 }); surf(k, (p, q) => { const a = at(.085, y - deep)(q), c = q * 2 * PI; return [mid(a[0], Math.sin(c) * to, p), a[1] + .05 * p, mid(a[2], z + Math.cos(c) * to, p)] }, { m: 'ink', ps: 1, qs: 18 }) }
/** Around a bare knee thigh and shin take the light as one round thing. y: the height of the joint. */
const roundKnee = (k, y, fn) => flex(k, Object.assign(p => p, { turn([a, b, c], n) { const h = b - y, t = Math.max(0, Math.min(1, (.5 - Math.abs(h)) / .36)), w = t * t * (3 - 2 * t) * .85, l = Math.hypot(a, h, c) || 1, e = Math.hypot(...n) || 1; return w ? unit([a, h, c].map((v, i) => mid(n[i] / e, v / l, w))) : n } }), fn)
/**
 * A shirt of khaki drill, tucked into shorts or trousers: its own soft collar open at the throat, two breast pockets with a pleat, straps on the shoulders, small brown buttons, the sleeves turned up in a broad band above the elbow. m: the shirt, low: the slot of the shorts, whose waistband shows at the belt, sleeves: 'rolled' or 'long'.
 * to: how far down it is open, skin: bare arms, watch: a wrist watch on the left one. Other options as D.blouse(): badges, over, straps, folds.
 */
export const shirtKD = ({ m = 'main', low = 'panel', sleeves = 'rolled', stud = 'frame', to = 1.7, skin = 'accent', watch = false, pleated = true, badges, ...o } = {}) => { const B = D.blouse({ m, stud, shirt: m, to, fat: .0, buttons: true, pattern: 1940, badges, ...o }), long = sleeves === 'long'; return { ...B,
  upper(k, a, s, bent) {
    if (long) return B.upper(k, a, s, bent)
    const id = s > 0 ? 61 : 62, S = cloth(k, [[-.29, 0, .14, .15, .15], [-.2, 0, .255, .27, .27], [0, 0, .35, .378, .375], [.5, 0, .375, .405, .39], [.9, 0, .393, .418, .403], [1.0, 0, .395, .42, .405], [1.06, 0, .38, .4, .39]], { m, n: 20, seg: 2, id, folds: [[-.26, 1.9, 1.0, .5, .035, .1, .8], [-.62, 1.2, 1.0, -.5, .04, .1], [-.9, -.8, .9, .4, .035, .1, .7]] })
    // the turned-up band, a little uneven, and the bare arm that comes out of it
    const R = cloth(k, [[.9, 0, .39, .41, .4], [.92, 0, .43, .455, .44], [.97, 0, .438, .465, .448], [1.14, .005, .445, .475, .455], [1.28, .01, .44, .467, .45], [1.35, .01, .43, .455, .44], [1.38, .01, .41, .435, .42]], { m, n: 20, seg: 1.5, id: id + 24, open: true, folds: [[-1.1, .6, 1.1, .08, .03, .06, .6], [-1.16, PI, 1.0, -.1, .035, .07, .5]] }); hem(k, 1.38, [.41, .435, .42], { m, z: .01 }); pen(k, R, [[-1.15, .2], [-1.2, 1.6], [-1.13, 3], [-1.19, 4.6], [-1.15, 6.4]], .016, { even: true, seg: 4 })
    roundKnee(k, -a, () => cloth(k, [[1.1, 0, .262, .285, .275], [1.45, .01, .242, .264, .252], [a - .1, .02, .238, .262, .25], [a, .025, .238, .262, .25], [a + .09, .03, .222, .243, .232], [a + .17, .034, .168, .18, .172], [a + .22, .036, .09, .096, .092], [a + .242, .036, .006, .006, .006]], { m: skin, n: 16, seg: 1.25, id: WRIST })); badges?.(k, S, s); return S
  },
  fore(k, b, s, bent) {
    if (long) return B.fore(k, b, s, bent)
    let S; roundKnee(k, 0, () => { S = cloth(k, [[-.246, .03, .006, .006, .006], [-.222, .03, .09, .096, .092], [-.17, .03, .168, .18, .172], [-.08, .03, .224, .246, .232], [.06, .025, .262, .286, .262], [.36, .01, .28, .298, .29], [.72, 0, .248, .262, .26], [1.12, 0, .194, .204, .208], [b + .06, 0, .168, .182, .185]], { m: skin, n: 16, seg: 1.25, id: WRIST }) })
    if (watch && s > 0) { strap(k, S, [[-b + .2, 0], [-b + .2, PI], [-b + .2, 2 * PI]], 1.5, { m: 'frame', h: .3, d: .05, seg: 5 }); lay(k, S, -b + .2, PI / 2, () => { k.lathe([[1.5, 0], [1.5, .6], [1.2, .75]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[1.25, .72], [0, .74]], { axis: 'z', n: 10, m: 'trim' }) }, { off: .25 }) } return S
  },
  pelvis(k) { const S = cloth(k, [[-.05, .02, .93, .665, .585, 2.3], [.04, .02, .965, .69, .615, 2.3], [.2, .02, .985, .69, .655, 2.3], [.44, .02, 1.02, .685, .7, 2.35]], { m: low, n: 22, id: 63 }); pen(k, S, [[-.02, .04], [-.42, .045]], .018, { even: true }); if (pleated) k.mirror(() => pleats(k, S, -.22, -.4, { m: low, N: 1 })); else k.mirror(() => pen(k, S, [[-.02, .5], [-.42, .44]], .02)); return S },
} }
/** A stocking without a foot, drawn up to the knee and its top turned down: below(k, b, s) for shortsKD(). m: its slot, y: where its top lies below the knee, puttee: the slot of a short puttee wound four times over ankle and boot, or null, anklet: D.anklets() of uk-dress.js instead of it, boot: the slot of the boots. */
export const hoseTops = ({ m = 'rubber', y = .5, puttee = 'trim', anklet = null, boot = 'metal' } = {}) => ({ skin: y + .3, boots: { m: boot, shaft: puttee ? .4 : 7, ...anklet?.boots }, draw(k, b, s) {
  const S = cloth(k, [[y + .1, -.01, .335, .33, .4, 2], [.95, -.02, .345, .33, .432, 2], [1.3, -.01, .32, .322, .394, 2], [1.75, 0, .27, .29, .32, 2], [b - .2, .02, .25, .28, .28, 2], [b, .02, .22, .24, .24, 2]], { m, n: 18, seg: 1.4, id: 64, open: true, folds: [[-1.5, PI, 1.1, .12, .014, .07, .5]] }), T = cloth(k, [[y - .012, 0, .31, .315, .35, 2], [y, 0, .355, .355, .395, 2], [y + .04, 0, .364, .362, .41, 2], [y + .2, -.01, .376, .368, .44, 2], [y + .33, -.015, .378, .366, .458, 2], [y + .38, -.015, .372, .36, .454, 2], [y + .4, -.015, .355, .345, .437, 2]], { m, n: 18, seg: 1.4, id: 74, open: true }); for (let i = 0; i < 16; i++) { const v = (i + .5) / 8 * PI; pen(k, T, [[-y - .05, v], [-y - .34, v]], .01, { seg: 1 }) }
  if (anklet) { anklet(k, b, s); return S } if (!puttee) return S; const P = cloth(k, [[1.74, 0, .27, .29, .31, 2], [1.77, 0, .305, .325, .348, 2], [1.83, 0, .305, .325, .345, 2], [2.06, .01, .295, .32, .332, 2], [b - .2, .02, .3, .335, .33, 2], [b - .06, .025, .295, .335, .325, 2], [b + .02, .03, .27, .31, .3, 2]], { m: puttee, n: 18, seg: 1.2, id: 66 }), n = 4, d = (b - 1.77) / n; for (let i = 0; i < n; i++) pen(k, P, Array.from({ length: 7 }, (_, j) => [-1.82 - i * d - j / 6 * d, .4 + j / 3 * PI]), .02, { even: true, seg: 2 }); return S
}, foot: anklet ? anklet.foot : puttee ? k => gaiterFoot(k, { m: puttee, edge: [1.0, -.4, -.2] }) : null })
/** Bare legs, a thick grey sock rolled down over the top of the ankle boot: below for shortsKD(). m: the sock. */
export const rolledSocks = ({ m = 'trim', boot = 'frame' } = {}) => ({ skin: 2.3, boots: { m: boot, shaft: 5 }, draw(k, b) { const y = b - .46; cloth(k, [[y, .01, .25, .28, .27, 2], [y + .04, .01, .315, .345, .345, 2], [y + .2, .015, .345, .375, .37, 2], [y + .34, .02, .325, .36, .35, 2], [y + .38, .02, .28, .31, .3, 2]], { m, n: 18, seg: 1.5, id: 75, open: true, folds: [[-y - .14, 0, 1.6, .03, .03, .04, .6], [-y - .22, PI, 1.6, -.03, .03, .04, .6]] }) } })
/** Pleats pressed into the front of the shorts, which open at the belt and run out half way down the leg. S: the cloth they lie on, y0, y1: from where to where, x0: where his middle is on that cloth, down: how far below the belt its 0 is, ends: how open they are at y0 and y1. Draw them on the hips, the seat and both thighs: they go on from one to the other. */
const PLEATS = [[.33, .36, 2], [.62, .7, 2.2]], pleats = (k, S, y0, y1, { m, x0 = 0, down = 0, N = 3, ends = [1, 1], id = 63 } = {}) => {
  const W = 3.4, H = 1.1, at = (y, x, d, over) => { const u = S.to(y); let a = -PI / 2, b = PI / 2; for (let i = 0; i < 16; i++) { const c = (a + b) / 2; if (S(u, c)[0] < x - x0) a = c; else b = c } const v = (a + b) / 2 + over; return [S(u, v, d * CM), S.normal(u, v), v] }
  for (const [xa, xb, l] of PLEATS) {
    const R = Array.from({ length: N + 1 }, (_, i) => { const y = y0 + (y1 - y0) * i / N, t = Math.max(0, Math.min(1, (down - y) / l)), x = xa + (xb - xa) * t, f = (1 - t) ** 1.1 * (i ? i === N ? ends[1] : 1 : ends[0]), [a] = at(y, x - W * f * CM, .05, 0), [b, n, v] = at(y, x, H * f, 0), [c] = at(y, x, .02, .09 * f), dim = s => unit([n[0], n[1] - s * f, n[2]]); return { a, b, c, n: dim(.4), l: n, r: dim(1), p: [y, v], f } })
    k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let i = 0; i < N; i++) { const A = R[i], B = R[i + 1]; k.quad(A.a, B.a, B.b, A.b, [A.n, B.n, B.l, A.l]); k.quad(A.b, B.b, B.c, A.c, [A.r, B.r, B.r, A.r]) } })
    pen(k, S, R.filter(r => r.f > .12).map(r => r.p), .024, { seg: 2, d: H * .5 * CM, even: y1 > -.5 })
  }
}
/** Shorts of khaki drill, cut very wide with pleats at the waist, down to just above the knee. long: how far down the leg goes (the knee is at 2.44), wide: how far it flares. below: what he wears on the shins: hoseTops() or rolledSocks(). skin: bare knees, more(k, s, S): what is strapped to a thigh. */
export const shortsKD = ({ m = 'panel', long = 1.98, wide = .1, below = hoseTops(), skin = 'accent', more } = {}) => { const T = trousers({ m, fat: .03, boots: below.boots }); return {
  seat(k) { const S = T.seat(k); k.mirror(() => pleats(k, S, -.36, -1.04, { m, ends: [1, .15] })); return S },
  thigh(k, a, s) {
    const w = wide, S = cloth(k, [[-.5, 0, .31, .33, .37, 2], [-.15, 0, .49, .5, .56, 2.1], [.25, 0, .565, .575, .63, 2.2], [.95, .015, .56 + w * .5, .575 + w * .5, .6 + w * .5, 2.2], [long - .25, .02, .55 + w, .57 + w, .575 + w, 2.2], [long - .1, .02, .553 + w, .577 + w, .579 + w, 2.2], [long - .03, .02, .555 + w, .58 + w, .58 + w, 2.2], [long, .02, .54 + w, .565 + w, .565 + w, 2.2]], { m, n: 22, seg: 2, id: 63, open: true, folds: [[-.72, -1.05, .9, .5, .035, .12, .6], [-1.1, -.9, .8, .5, .03, .12, .4], [-.66, PI + .3, .9, .3, .035, .13, .6], [-1.3, 1.4, .7, -.5, .03, .11, .6], [-1.5, PI - .4, .8, .3, .03, .11, .5], [-1.35, .1, .3, 1.4, .03, .12, .5]] })
    hem(k, long, [.54 + w, .565 + w, .565 + w], { m, z: .02, deep: .3, to: .33 }); pen(k, S, [[-long + .14, 0], [-long + .14, PI], [-long + .14, 2 * PI]], .014, { even: true, seg: 6, d: .034 }); pen(k, S, [[.1, PI / 2], [-.9, PI / 2], [-long + .02, PI / 2]], .018, { even: true })
    pleats(k, S, -.12, -1.3, { m, x0: .72, down: .85, N: 5, ends: [.3, 1] })
    roundKnee(k, -a, () => cloth(k, [[long - .7, .01, .42, .43, .42, 2], [1.75, .02, .37, .39, .374, 2], [2.08, .035, .334, .37, .334, 2], [a - .14, .045, .328, .376, .322, 2], [a, .05, .322, .366, .312, 2], [a + .2, .05, .25, .25, .25, 2]], { m: skin, n: 18, seg: 1.5, id: 59 })); more?.(k, s, S); return S
  },
  shin(k, b, s) { const y = below.skin; roundKnee(k, 0, () => cloth(k, [[-.27, .035, .24, .25, .24, 2], [-.1, .05, .318, .36, .305, 2], [.1, .04, .32, .345, .325, 2], [.34, .01, .31, .315, .36, 2], ...(y > 1 ? [[.85, -.02, .325, .315, .41, 2], [1.35, -.01, .285, .3, .355, 2], [1.85, .01, .232, .262, .275, 2], [y, .02, .225, .262, .265, 2]] : [[y, -.01, .325, .315, .4, 2]])], { m: skin, n: 18, seg: 1.5, id: 59, open: true })); return below.draw(k, b, s) },
  boot: k => { T.boot(k); below.foot?.(k) },
} }

// A lance-sergeant of the 1st Battalion Irish Guards, 1st Infantry Division, Tunisia, summer of 1943, who leads his section: the flat steel helmet, drill shirt with turned-up sleeves and wide shorts, webbing scrubbed nearly white, the small pack high on his back. On his sleeves the white triangle of the division, the title of the regiment in white on dark green, three white chevrons. He strides out with the Thompson M1928A1 held high across his chest.
models['uk-inf-foot-guards-thompson'] = {
  family: 'uk-rifle-section', real: true,
  paint: { main: '#b39b6e', panel: '#5d5b40', trim: '#cfc5a2', frame: '#6e4528', metal: '#35373a', rubber: '#1f4230', glow: '#ffffff', accent: '#c58f69', ink: '#15120f', glass: '#b0904a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.8, .3, 1.15], rot: turned([.7, .7, .3], [-.6, .7, .1]), right: [-.9, -.1, -.6], left: [.8, -.9, 0], palm2: [.1, -.7, .7] }, bones: { hip: [.54, 5.2], waist: 6.1, foot: [.62, 1.35, -1.2], bow: .09, chest: .12 }, look: .12,
    gun: tommy, coat: shirtKD({ low: 'main', badges: (k, S, s) => dyed(k, { glow: ['trim', true] }, () => { firstSign(k, S, s); regiment(k, S, s, { text: 'IRISH GUARDS', y: -.24, w: 10.6 }); chevrons(k, S, s, { y: -.84 }) }) }), legs: shortsKD({ m: 'main', below: hoseTops({ m: 'panel', anklet: D.anklets() }) }),
    head: k => k.at(0, 0, 0, () => { face(k, { who: 'a', beard: 'none', tired: .6 }); D.mk2(k, { web: 'panel' }) }, [-.03, 0, .03]),
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT - .04, around(S, BELT, -.27), () => D.bottle37(k, { m: 'panel' }), { off: 1.2 }) },
    chest(k, S) { D.straps37(k, S); k.mirror(() => hang(k, S, .7, .6, () => D.pouch37(k), { off: .3 })) },
    /* only the belt, the braces and the pouches are scrubbed pale; the pack kept its khaki */ back: (k, S) => hang(k, S, 2.08, PI, () => D.pack37(k, { m: 'main' }), { off: 1 }),
    more: D.stance({ left: [.6, 1.4, .06], right: [.62, -1.2, .3] }),
  }),
}
