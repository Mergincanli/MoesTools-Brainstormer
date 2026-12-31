// American mortars with their crew. In metres, inside real(): +X is the left of the weapon, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'
import { M, box, brick, pipe, put, real } from './rolling.js'
import { BELT, around, coats, face, gear, hang, helmets, trousers, wraps } from './people.js'
import { crewman, mortarBomb, mortarTube, openCase, spare } from './de-grw-34.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))

// ================================================================ the weapon
const EL = 61 * PI / 180, FOOT = [0, .085, -.2], WAY = [0, Math.sin(EL), Math.cos(EL)], onTube = (d, off = 0, x = 0) => [x, FOOT[1] + WAY[1] * d - WAY[2] * off, FOOT[2] + WAY[2] * d + WAY[1] * off]
/** Where things are on the 60 mm mortar: the way of the tube, the muzzle, the sight, the bare left leg. */
export const M2 = { way: WAY, muzzle: onTube(.73), sight: onTube(.45, .05, .135), leg: [.082, .266, .184] }
/** The 60 mm mortar M2 without its crew. m: its paint, steel: bare metal. */
export function mortarM2(k, { m = 'rubber', steel = 'metal' } = {}) {
  // the base plate: an oblong tray with a notched rim, a raised frame in it, two spades behind
  k.at(0, .055, -.205, () => {
    k.at(0, 0, -.02, () => { k.plate(rect(.33, .4, .02), .014, { m, b: .004 }); for (const [x, z, w, l] of [[0, .195, .33, .014], [0, -.195, .33, .014], [.16, 0, .014, .4], [-.16, 0, .014, .4]]) k.at(x, .02, z, () => box(k, w, .024, l, { m, b: .003 })); k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 5; i++) { k.at(s * .149, .02, -.15 + i * .075, () => brick(k, .012, .012, .014, { m })); if (i < 4) k.at(-.1 + i * .066, .02, s * .184, () => brick(k, .014, .012, .012, { m })) } }) })
    k.at(0, .013, -.02, () => { k.plate(rect(.23, .28, .05), .01, { m, b: .004 }) }); k.at(0, .022, 0, () => k.lathe([[.055, 0], [.045, .012], [.036, .022], [0, .022]], { m, n: 14 })); pipe(k, [[.05, .02, -.03], [.05, .035, -.03], [-.05, .035, -.03], [-.05, .02, -.03]], .008, m, 6)
    for (const s of [1, -1]) k.at(s * .13, -.026, -.19, () => k.loft([{ y: -.03, p: rect(.02, .02) }, { y: .03, p: rect(.07, .03) }], { m })); k.at(0, -.02, .12, () => box(k, .26, .04, .012, { m, b: .002 }))
  }, [.17, 0, 0])
  put(k, FOOT, WAY, () => mortarTube(k, [[-.012, .012], [.005, .022], [.02, .024], [.03, .04], [.075, .04], [.078, .0365], [.727, .0365]], .0305, { m, bare: steel, n: 16 }), [0, 0, 1])
  // the clamp around the tube: a plate with two large bolts; in front of it the bare screw of the traverse, its wheel with a handle at the right, the sight at the left
  const S = onTube(.45, .074); put(k, onTube(.45), WAY, () => { k.lathe([[.037, -.032], [.047, -.03], [.047, .03], [.037, .032]], { m, n: 14, hi: [1] }); k.at(0, 0, .046, () => { box(k, .13, .05, .026, { m, b: .005 }); for (const s of [1, -1]) k.at(s * .034, .004, .012, () => k.lathe([[.016, 0], [.016, .008], [.012, .012], [0, .012]], { axis: 'z', m: steel, n: 9 })) }) }, [0, 0, 1])
  k.at(...S, () => {
    k.lathe([[0, -.105], [.013, -.105], [.013, .1], [0, .1]], { axis: 'x', m: steel, n: 9 }); k.one(() => { for (let i = 0; i < 10; i++) { const x = -.082 + i * .018; if (Math.abs(x) > .025) k.at(x, 0, 0, () => k.lathe([[.013, -.005], [.0175, 0], [.013, .005]], { axis: 'x', m: steel, n: 9 })) } }); for (const s of [1, -1]) k.at(s * .09, .01, -.018, () => box(k, .018, .05, .06, { m, b: .004 })); k.at(0, 0, 0, () => k.lathe([[.018, -.026], [.025, -.022], [.025, .022], [.018, .026]], { axis: 'x', m, n: 10 }))
    k.at(-.125, 0, 0, () => { k.lathe([[.034, -.01], [.045, -.012], [.047, 0], [.045, .012], [.034, .01], [.034, -.01]], { axis: 'x', m, n: 16 }); k.at(.002, 0, 0, () => k.lathe([[0, 0], [.036, 0], [.036, .008], [0, .008]], { axis: 'x', m, n: 12 })); k.lathe([[0, -.012], [.012, -.012], [.012, .03], [0, .03]], { axis: 'x', m: steel, n: 8 }); pipe(k, [[-.01, -.02, .03], [-.03, -.022, .033], [-.062, -.026, .036]], .0085, 'frame', 7) })
    // the sight M4: a block with a lens, the open sight standing on it
    k.at(.135, .012, -.01, () => { box(k, .05, .055, .05, { m: steel, b: .006 }); k.at(0, -.005, .025, () => k.lathe([[.018, 0], [.018, .014], [.012, .014], [0, .012]], { axis: 'z', m: steel, n: 10 })); k.at(.0, .055, .0, () => box(k, .022, .06, .012, { m: steel, b: .002 })); k.at(0, .062, .007, () => brick(k, .006, .04, .002, { m: 'ink' })); k.at(-.026, .045, 0, () => box(k, .01, .05, .03, { m: steel, b: .002 })); k.at(.03, 0, 0, () => k.lathe([[.015, 0], [.015, .016], [0, .018]], { axis: 'x', m: steel, n: 8 })); k.at(0, -.04, 0, () => k.lathe([[0, -.012], [.013, -.012], [.013, .012]], { m: steel, n: 8 })) })
  })
  // the elevating screw in its tube with the crank below, the head of the legs, the arm to the left leg
  const H = add(S, [0, -.105, .045]), low = add(S, [0, -.31, .132]), d = unit(sub(low, H)); pipe(k, [S, H], .0125, m, 8); pipe(k, [add(H, d, -.03), low], .0165, m, 9); put(k, low, d, () => { k.lathe([[.019, -.02], [.019, .006], [.008, .008], [.008, .03], [0, .03]], { m, n: 9 }); pipe(k, [[0, .028, 0], [0, .034, .03], [0, .036, .045], [0, .07, .047]], .0075, steel, 6) })
  k.at(...H, () => { box(k, .07, .042, .05, { m, b: .006 }); for (const s of [1, -1]) k.at(s * .046, -.004, .004, () => k.lathe([[0, -.024], [.021, -.024], [.021, .024], [0, .024]], { axis: 'z', m, n: 10, hi: [] })) })
  const foot = s => [s * .225, .02, .39], at = (s, t) => mix(add(H, [s * .046, -.01, .004]), foot(s), t)
  for (const s of [1, -1]) {
    const bare = s > 0 ? steel : m; pipe(k, [at(s, 0), at(s, .66)], .0135, bare, 8); pipe(k, [at(s, .6), at(s, .97)], .0115, s > 0 ? steel : m, 8); put(k, at(s, .72), sub(at(s, 0), foot(s)), () => { k.lathe([[.0145, -.05], [.0175, -.046], [.0175, .046], [.0145, .05]], { m: 'frame', n: 9 }); if (s > 0) k.at(0, .17, 0, () => { k.lathe([[.0145, -.028], [.021, -.026], [.021, -.004], [.017, 0], [.021, .004], [.021, .026], [.0145, .028]], { m, n: 9 }) }) })
    k.at(...foot(s), () => { k.lathe([[0, -.02], [.008, -.004], [.048, -.004], [.05, 0], [.046, .006], [.018, .008], [.016, .04], [0, .042]], { m, n: 14, hi: [2] }) }, [.1, 0, -s * .1])
  }
  const c0 = add(H, d, .1), c1 = at(1, .46); put(k, c0, d, () => k.lathe([[.0175, -.012], [.022, -.01], [.022, .01], [.0175, .012]], { m, n: 9 })); pipe(k, [c0, mix(add(c0, [.02, .012, .02]), c1, .3), add(mix(c0, c1, .75), [0, .0, .01]), c1], .009, m, 6)
}
/** The bomb of the 60 mm mortar: olive with a yellow ring. */
export const bomb60 = (k, o) => mortarBomb(k, { r: .0305, l: .245, belly: .64, fins: 8, m: 'rubber', nose: 'metal', tail: 'metal', band: 'glass', ...o })
/** A tube of black fibre in which one bomb is packed, its lid closed with tape, along +Y. */
export const fibreTube = (k, { r = .04, l = .3, m = 'ink', tape = 'trim' } = {}) => { k.lathe([[0, 0], [r, 0], [r, l - .07], [r * 1.06, l - .068], [r * 1.06, l - .004], [r * .9, l], [0, l]], { m, n: 12, hi: [3] }); k.lathe([[r * 1.07, l - .085], [r * 1.09, l - .083], [r * 1.09, l - .055], [r * 1.07, l - .053]], { m: tape, n: 12 }) }

// ================================================================ the crew
/** What an American of a weapon crew wears: light field jacket, wool trousers in canvas leggings, helmet, a web belt with the pistol, bottle and bandage. net: the net on the helmet. pistol, canteen, aid, carbine pouch: what hangs on him. Give it to crewman() with a posture. */
export const yank = ({ net = false, pistol = false, canteen = true, aid = true, clips = false, beard = 'none', brace = false, gloves, extra, ...posture }) => ({
  coat: coats.fieldJacket(), trousers: trousers({ wear: wraps.leggings() }), glove: gloves ?? 'accent', head: k => { face(k, { beard }); helmets.m1(k, { cords: net ? 'ink' : false }) },
  belt(k, S) {
    gear.belt(k, S, { m: 'trim', w: 5.6, buckle: 'web' }); if (canteen) hang(k, S, BELT - .1, around(S, BELT, -.36), () => gear.canteen(k), { off: .6 }); if (aid) hang(k, S, BELT - .1, around(S, BELT, .3), () => gear.firstAid(k), { off: .4 })
    if (pistol) hang(k, S, BELT - .1, around(S, BELT, -.24), () => gear.holster(k, { m: 'frame' }), { off: .6 }); if (clips) hang(k, S, BELT, around(S, BELT, .13), () => { for (const x of [-4, 4]) k.at(x, 3, 0, () => k.at(0, -5, 1.8, () => { k.box(7.4, 11, 3.4, { m: 'trim', b: .5 }); k.at(0, 2.6, .4, () => k.box(7.7, 6, 3.6, { m: 'trim', b: .6 })) })) }, { off: .4 })
  },
  chest: (k, S) => { if (brace) gear.packStraps(k, S, { w: 3.4 }); extra?.(k, S) }, ...posture,
})
export const YANK = { main: '#9c9468', panel: '#6b5638', trim: '#b8a97a', frame: '#7c4527', metal: '#6c6f70', rubber: '#5d6040', glow: '#fff0c4', accent: '#dfae88', ink: '#15120f', glass: '#d9b13e' }

// The small mortar: a thin smooth tube hardly longer than an arm on a flat oblong tray with a rim, two short legs on round discs, the left one of bare steel, a crank below and an open screw across with its little wheel. The gunner squats at the sight on its left, the loader kneels at its right and drops a bomb in; more lie ready on a canvas.
models['us-mortar-60mm-m2'] = {
  family: 'us-mortar', real: true, paint: YANK,
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M2, B = add(W.muzzle, W.way, .055), g = rig.add('main', tur, k => real(k, () => { mortarM2(spare(k)); put(k, B, W.way, () => bomb60(k)) }))
    rig.add('turret', tur, k => real(k, () => crewman(k, yank({
      pistol: true, at: [.47, .285, -.17], turn: -.42, tip: .2, lean: .6, twist: -.12, look: -.15, nod: .26,
      legs: [{ at: [.57, .106, .34], knee: [.6, .9, .2], toe: [-.05, -.05, 1] }, { down: [-.5, 1], shin: [.25, -1] }],
      arms: [{ at: W.leg, bar: [.41, -.7, .58], back: [.5, .8, .4], elbow: [.9, -.6, 0], r: 1.6 }, { at: add(W.sight, [.03, -.03, -.05]), bar: [.2, 1, 0], back: [.2, .1, -1], elbow: [-.2, -1, -.3], r: 1.8 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      crewman(k, yank({
        net: true, clips: true, at: [-.44, .33, -.4], turn: .42, tip: .1, lean: .3, twist: -.15, look: .2, nod: .12,
        legs: [{ down: [.12, 1], shin: [.1, -1] }, { down: [-.3, 1], shin: [-.05, -1] }],
        arms: [{ at: add(B, W.way, .035), bar: W.way, back: [-.2, .1, -1], elbow: [.5, -1, 0], r: 2.7 }, { at: [-.6, .47, .06], bar: [.35, 1, .2], back: [-1, .2, .2], elbow: [-1, -.6, -.2], r: 2.7 }],
      })); put(k, [-.6, .47, .06].map((v, i) => v + unit([.35, 1, .2])[i] * .02), [.35, 1, .2], () => bomb60(k))
      // the canvas with bombs on it, the wooden box with those still packed
      k.at(-.78, 0, .3, () => { k.plate(rect(.36, .52, .03), .012, { m: 'trim', b: .004 }); for (let i = 0; i < 4; i++) k.at(0, .044, -.17 + i * .11, () => k.at(0, 0, 0, () => bomb60(k), [0, 0, PI / 2 - .03]), [0, (i % 2) * .08 - .04, 0]) }, [0, .35, 0])
      k.at(-1.0, 0, -.22, () => openCase(k, .36, .2, .28, { m: 'frame', inner: 'frame', lid: 1.85, lidH: .025, th: .016, inside: (q, y) => { for (const x of [-.11, 0, .11]) for (const z of [-.06, .06]) q.at(x, y, z, () => fibreTube(q, { l: .26 })) } }), [0, .7, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
