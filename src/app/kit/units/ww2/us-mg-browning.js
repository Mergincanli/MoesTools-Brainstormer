// American machine guns on ground tripods with their crew. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { M, beam, box, brick, panel, pipe, put, real, rivets } from './rolling.js'
import { ribbon, trousers } from './people.js'
import { openCase, spare } from './de-grw-34.js'
import { fieldJacket41, hbtTrousers, woolShirt } from './us-dress.js'
import { YANK, posed, yank } from './us-mortar.js'
import { buckleBoots } from './us-officers.js'
import { jacket43 } from './us-scouts.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const curve = (P, t) => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }
/** A woven belt of cartridges through points in metres: pale cloth, a brass base behind and a bullet in front of each pocket. ahead: where the bullets look. m: the cloth, brass: the cartridges. */
export function clothBelt(k, P, { m = 'trim', brass = 'glass', ahead = [0, 0, 1], w = .046, step = .024 } = {}) {
  let l = 0; for (let i = 1; i <= 30; i++) l += Math.hypot(...sub(curve(P, i / 30), curve(P, (i - 1) / 30))); const n = Math.round(l / step), at = t => { const p = curve(P, t), d = unit(sub(curve(P, Math.min(1, t + .02)), curve(P, Math.max(0, t - .02)))), y = unit(cross(ahead, d)), z = unit(cross(d, y)); return { p, d, y, z } }
  const R = Array.from({ length: 17 }, (_, i) => at(i / 16)); ribbon(k, R.map(({ p, y }) => [add(p, y, -.006), y]), w, .012, { m })
  k.one(() => { for (let i = 0; i <= n; i++) { const { p, z } = at(i / n); put(k, p, z, () => k.lathe([[0, -.04], [.0075, -.04], [.0085, -.022], [.0085, .022], [.0055, .026], [.0045, .036], [0, .046]], { m: brass, n: 5 })) } })
}
/** The same belt folded in its box, seen from above: w wide. */
export const foldedBelt = (k, w, { m = 'trim', brass = 'glass' } = {}) => { brick(k, w, .014, .046, { m }); k.one(() => { const n = Math.round(w / .025); for (let i = 0; i < n; i++) k.at((i + .5 - n / 2) * .025, .009, 0, () => k.lathe([[0, -.04], [.0075, -.04], [.0085, .022], [.0045, .034], [0, .046]], { axis: 'z', m: brass, n: 5 })) }) }

/** How high the bore of the M1917A1 lies, and where the crew takes hold: the pistol grip, the wheel under it, the mouth of the feed. */
export const M1917 = { y: .69, grip: [0, .643, -.468], wheel: [.0, .515, -.335], feed: [.045, .68, -.045], hose: [0, .625, .455], muzzle: [0, .678, .54] }
/** The Browning M1917A1, its bore at y = 0, its pivot at z = 0: the smooth water jacket, the square receiver with the pistol grip behind, the high sight. m: the jacket, steel: the receiver, grip: wood. */
export function browning1917(k, { m = 'metal', steel = 'metal', grip = 'frame' } = {}) {
  k.lathe([[0, -.004], [.05, -.004], [.055, .004], [.055, .022], [.0515, .026], [.0515, .448], [.055, .452], [.055, .474], [.05, .48], [0, .48]], { axis: 'z', m, n: 24, hi: [1, 6] }); k.at(0, -.012, 0, () => { k.lathe([[.026, .478], [.026, .49], [.015, .492], [.015, .532], [.009, .532]], { axis: 'z', m: steel, n: 10 }); k.lathe([[.009, .532], [0, .53]], { axis: 'z', m: 'ink', n: 10 }) })
  k.at(0, .05, .045, () => k.lathe([[.013, 0], [.013, .014], [.009, .016], [.009, .024], [0, .025]], { m: steel, n: 9 })); k.at(0, .05, .458, () => { box(k, .022, .03, .02, { m: steel, b: .003 }); k.at(0, .024, 0, () => brick(k, .006, .024, .012, { m: steel })) }); k.at(0, -.066, .455, () => k.lathe([[.015, 0], [.015, .02]], { m: steel, n: 9 })); k.at(0, -.03, .481, () => k.lathe([[.01, 0], [.01, .008], [0, .009]], { axis: 'z', m: steel, n: 8 }))
  // the receiver: lower in front where the belt goes in, the cover with the sight, the back plate
  k.at(0, -.022, -.205, () => box(k, .062, .116, .36, { m: steel, b: .006 })); k.at(0, .034, -.13, () => box(k, .058, .03, .13, { m: steel, b: .006 })); k.at(0, .034, -.27, () => box(k, .05, .02, .1, { m: steel, b: .004 })); k.at(0, -.0, -.39, () => box(k, .072, .1, .016, { m: steel, b: .004 }))
  k.at(0, .05, -.17, () => { box(k, .046, .016, .05, { m: steel, b: .003 }); for (const s of [1, -1]) k.at(s * .015, .06, 0, () => brick(k, .006, .11, .007, { m: steel })); k.at(0, .115, 0, () => brick(k, .036, .008, .008, { m: steel })); k.at(0, .055, 0, () => box(k, .042, .014, .014, { m: steel, b: .002 })) })
  k.at(.036, .008, -.045, () => { box(k, .02, .036, .075, { m: steel, b: .003 }); k.at(.011, 0, 0, () => brick(k, .002, .022, .062, { m: 'ink' })) }); k.at(-.034, .008, -.045, () => { brick(k, .01, .03, .07, { m: steel }); k.at(-.006, 0, 0, () => brick(k, .002, .018, .055, { m: 'ink' })) })
  k.at(-.0325, .012, -.2, () => brick(k, .003, .01, .15, { m: 'ink' })); k.at(-.048, .012, -.15, () => { k.lathe([[0, -.016], [.007, -.016], [.007, .01], [0, .01]].map(([r, x]) => [r, -x]).reverse(), { axis: 'x', m: steel, n: 7 }); k.at(-.014, 0, 0, () => k.lathe([[0, -.012], [.011, -.008], [.011, .008], [0, .012]], { axis: 'x', m: steel, n: 8 })) })
  k.one(() => { for (const s of [1, -1]) for (const [y, z] of [[-.06, -.06], [-.06, -.36], [.02, -.36], [-.06, -.21]]) k.at(s * .031, y, z, () => put(k, [0, 0, 0], [s, 0, 0], () => k.lathe([[.007, 0], [.005, .004], [0, .004]], { m: steel, n: 6 }))) })
  // the buffer tube, the grip, the trigger
  k.lathe([[0, -.468], [.013, -.466], [.0165, -.46], [.0165, -.395]], { axis: 'z', m: steel, n: 10 }); k.at(0, -.047, -.468, () => k.loft([{ y: -.048, p: rect(.034, .05, .012) }, { y: -.036, p: rect(.036, .052, .013) }, { y: .02, p: rect(.03, .038, .01) }, { y: .04, p: rect(.03, .036, .01) }], { m: grip }), [.22, 0, 0]); pipe(k, [[0, -.035, -.4], [0, -.052, -.408], [0, -.058, -.42]], .005, steel, 5)
}
/** Its tripod of 1917, model A1, the bore y high: a cradle between two arcs with cut windows, a round dial, three legs of thick tube with shoes, the long one behind. m: its paint, steel: bolts. */
export function tripod1917(k, { m = 'rubber', steel = 'metal', y = M1917.y } = {}) {
  const arc = [[.045, -.062], [-.06, -.058], [-.13, -.092], [-.235, -.108], [-.325, -.118], [-.335, -.15], [-.25, -.165], [-.175, -.205], [-.085, -.232], [0, -.222], [.06, -.18], [.08, -.125], [.072, -.085]], holes = [[[-.075, -.1], [-.12, -.112], [-.165, -.15], [-.13, -.172]], [[-.055, -.115], [-.11, -.183], [-.08, -.2], [-.035, -.195]], [[.04, -.09], [.055, -.13], [.03, -.17], [-.01, -.19], [-.03, -.12]], [[-.155, -.118], [-.23, -.128], [-.2, -.142]]]
  k.at(0, y, 0, () => {
    for (const s of [1, -1]) { panel(k, arc.map(([z, h]) => [s * .052, h, z]), { out: [s, 0, 0], th: .014, m, hi: [1, 2] }); k.one(() => { for (const h of holes) panel(k, h.map(([z, q]) => [s * .0535, q, z]), { out: [s, 0, 0], th: .001, m: 'ink', inner: null }) }); for (const [z, h, r] of [[0, -.075, .017], [-.06, -.205, .014], [-.31, -.134, .014]]) put(k, [s * .053, h, z], [s, 0, 0], () => k.lathe([[r, 0], [r, .006], [r * .6, .01], [r * .6, .018], [0, .02]], { m: steel, n: 9 })) }
    k.at(0, -.13, .02, () => box(k, .08, .12, .07, { m, b: .008 })); k.at(0, -.135, -.29, () => box(k, .085, .04, .05, { m, b: .006 })); k.at(.068, -.115, .035, () => { for (const [w, x, q] of [[.012, 0, -.045], [.012, 0, .045]]) k.at(x, q, 0, () => box(k, w, .012, .11, { m, b: .002 })); for (const z of [-.05, .05]) k.at(0, 0, z, () => box(k, .012, .09, .012, { m, b: .002 })) })
    k.at(0, -.175, -.335, () => { k.lathe([[0, -.012], [.036, -.012], [.04, -.008], [.04, .004], [.036, .008], [.012, .01], [.012, .045]], { m: steel, n: 14, hi: [2] }) })
    // the dial and the head
    k.lathe([[.04, -.33], [.05, -.325], [.05, -.27], [.066, -.262], [.07, -.255], [.07, -.24], [.06, -.236], [.03, -.234], [.03, -.2]], { m, n: 20, hi: [4] }); k.lathe([[.071, -.252], [.0725, -.25], [.0725, -.244], [.071, -.243]], { m: 'trim', n: 20 }); pipe(k, [[-.05, -.285, -.02], [-.12, -.29, -.05]], .008, steel, 6)
  })
  const h = y - .325, foot = (P, F, r, big) => {
    const d = unit(sub(F, P)); k.at(...P, () => {}); put(k, P, d.map(v => -v), () => { k.lathe([[r * 1.02, -.075], [r * 1.3, -.07], [r * 1.34, -.01], [r * 1.1, .02], [0, .02]], { m, n: 10, hi: [1] }) }); pipe(k, [P, add(F, d, -.03)], r, m, 10)
    const side = unit(cross([0, 1, 0], d)); for (const s of [1, -1]) put(k, add(P, side, s * r * 1.2), side.map(v => v * s), () => k.lathe([[.016, 0], [.016, .008], [.01, .014], [0, .014]], { m: steel, n: 8 }))
    k.at(F[0], 0, F[2], () => { k.at(0, .012, big ? -.02 : .012, () => k.loft([{ y: -.012, p: rect(.05, big ? .15 : .085, .02) }, { y: .006, p: rect(.058, big ? .16 : .095, .022) }, { y: .024, p: rect(.04, .06, .015) }], { m })) }, [0, Math.atan2(d[0], d[2]), 0]); put(k, add(F, d, -.045), d, () => k.lathe([[r * 1.02, -.02], [r * 1.22, -.015], [r * 1.22, .03], [r, .04]], { m, n: 10 }))
  }
  for (const s of [1, -1]) foot([s * .05, h + .015, .045], [s * .42, .03, .52], .0215)
  foot([0, h + .02, -.055], [0, .035, -.87], .024, true); k.at(0, .0, 0, () => { const q = mix([0, h + .02, -.055], [0, .035, -.87], .62); put(k, q, [0, .4, -.9], () => k.lathe([[.0245, -.012], [.03, -.01], [.03, .01], [.0245, .012]], { m: 'trim', n: 10 })) })
}
/** The can that catches the steam of the jacket: a flat olive can with a handle and a screw cap, and the rubber hose to it from the place `from`. Its foot is at `at`. */
export function waterCan(k, at, from, { m = 'rubber', turn = .3, side = -1 } = {}) {
  k.at(...at, () => { k.loft([{ y: 0, p: rect(.24, .13, .02) }, { y: .012, p: rect(.25, .14, .025) }, { y: .25, p: rect(.25, .14, .025) }, { y: .275, p: rect(.21, .1, .02), hi: true }], { m }); for (const s of [1, -1]) for (const y of [.075, .19]) k.at(0, y, s * .0705, () => box(k, .2, .012, .006, { m, b: .001 })); pipe(k, [[-.07, .272, 0], [-.06, .31, 0], [.03, .31, 0], [.04, .272, 0]], .008, m, 6); k.at(.08, .27, 0, () => k.lathe([[.022, 0], [.022, .022], [.016, .026], [0, .026]], { m: 'metal', n: 10 })) }, [0, turn, 0])
  const c = [at[0] + .08 * Math.cos(turn), .3, at[2] - .08 * Math.sin(turn)], P = [from, add(from, [0, -.05, .005]), add(from, [side * .03, -.17, .03]), [lerp(from[0], c[0], .5) + side * .1, .3, lerp(from[2], c[2], .45)], [c[0] + side * .07, .33, c[2] + .0], [c[0], .37, c[2] + .01], c]; k.tube(P, .013, { m: 'ink', n: 7, step: 5 }); put(k, from, [0, 1, 0], () => k.lathe([[.018, -.03], [.018, .0], [0, .0]], { m: 'metal', n: 8 }))
}
/** The steel box for 250 rounds, closed, standing along X. */
export const caliber30Box = (k, { m = 'rubber' } = {}) => { k.at(0, .09, 0, () => { box(k, .275, .18, .095, { m, b: .008 }); k.at(0, .082, 0, () => box(k, .285, .022, .104, { m, b: .005 })); for (const s of [1, -1]) k.at(0, -.015, s * .048, () => box(k, .2, .1, .005, { m, b: .001 })) }); pipe(k, [[-.05, .184, 0], [-.045, .204, 0], [.045, .204, 0], [.05, .184, 0]], .006, 'metal', 6); k.at(.142, .13, 0, () => box(k, .01, .06, .035, { m: 'metal', b: .002 })) }

// The water-cooled Browning of 1917, model A1: a smooth water jacket as fat as a stovepipe, a square receiver that ends in one pistol grip, a cradle between two arcs with windows, three legs of thick tube, the long one behind, and a black hose down to a can. The gunner sits upright behind it, the loader kneels at its left and lifts the woven belt.
models['us-mg-browning-m1917'] = {
  family: 'us-mg-browning', real: true, paint: { ...YANK, metal: '#4d5150', rubber: '#646845' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M1917, BOX = [.36, 0, .2], g = rig.add('main', tur, k => real(k, () => {
      tripod1917(spare(k)); k.at(0, W.y, 0, () => browning1917(k)); waterCan(k, [-.2, 0, .72], W.hose, { turn: .5 })
      clothBelt(k, [W.feed, [.11, .68, -.045], [.19, .6, -.035], [.26, .45, .02], [.31, .3, .1], [BOX[0], .165, BOX[2]]])
    }))
    rig.add('turret', tur, k => real(k, () => posed(k, yank({
      who: 'd', at: [0, .15, -.985], tip: -.05, lean: .56, look: .0, nod: .1,
      legs: [{ foot: [.27, -.5], way: [.25, 1], heel: -.22, knee: [.4, 1, .1] }, { foot: [-.29, -.42], way: [-.3, 1], heel: -.3, knee: [-.45, 1, .1] }],
      arms: [{ at: add(W.wheel, [.02, -.0, -.0]), bar: [-1, 0, .1], elbow: [0, -1, -.15], r: 2.2 }, { at: W.grip, bar: [0, 1, .22], elbow: [-.9, -.3, .25], r: 1.8, trigger: [.1, 1] }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, yank({
        who: 'a', net: 'trim', at: [.72, .32, -.2], turn: -.98, tip: .1, lean: .4, look: -.98, nod: .3,
        legs: [{ foot: [.56, .3], way: [-.4, 1], knee: [.2, 1, .5] }, { down: [-1, .35], shin: [1, -.25], dug: true }],
        arms: [{ at: [.285, .39, .055], bar: [.0, .3, 1], elbow: [.6, -1, .3], r: 1.7 }, { at: [.15, .645, -.04], bar: [0, 0, 1], elbow: [.5, -.87, .07], r: 1.7 }],
      }))
      k.at(...BOX, () => openCase(k, .275, .165, .1, { m: 'rubber', inner: 'metal', lid: 2.2, lidH: .02, th: .008, inside: q => { for (const [z, y] of [[-.022, .15], [.024, .132]]) q.at(0, y, z, () => foldedBelt(q, .25)) } }), [0, .15, 0]); k.at(.78, 0, .52, () => caliber30Box(k), [0, .9, 0]); k.at(-.62, 0, .02, () => caliber30Box(k), [0, 1.25, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}

// ================================================================ the heavy one, calibre .50
/** Where things are on the M2HB on its low tripod: the height of the bore, the two grips behind, the mouth of the feed at the left, the muzzle. */
export const M2HB = { y: .335, grips: [.054, .33, -.632], feed: [.045, .362, -.075], muzzle: [0, .335, 1.012] }
/** The Browning M2HB, 1.65 m long, its bore at y = 0, its pivot at z = 0: the long bare barrel that grows thinner, only a short jacket with round holes, the deep riveted receiver, the slide with its handle at the right, two upright grips behind with the trigger between them. m: steel, grip: wood. */
export function browning50HB(k, { m = 'metal', grip = 'frame', bare = m } = {}) {
  // the barrel, the jacket with its holes
  k.lathe([[.03, .268], [.03, .284], [.0245, .29], [.0245, .392], [.021, .4], [.0185, .955], [.0215, .96], [.0215, 1.008], [.0195, 1.012], [.009, 1.012]], { axis: 'z', m: bare, n: 14, hi: [6] }); k.lathe([[.009, 1.012], [0, 1.0]], { axis: 'z', m: 'ink', n: 10 })
  k.lathe([[.038, .0], [.042, .004], [.042, .026], [.036, .03], [.036, .25], [.039, .253], [.039, .27], [.03, .272]], { axis: 'z', m, n: 18, hi: [2, 6] }); k.one(() => { for (let j = 0; j < 8; j++) for (let i = 0; i < (j % 2 ? 3 : 4); i++) { const a = j / 8 * 2 * PI; put(k, [Math.sin(a) * .0362, Math.cos(a) * .0362, .062 + (i + (j % 2) / 2) * .047], [Math.sin(a), Math.cos(a), 0], () => k.lathe([[.0125, 0], [0, .0006]], { m: 'ink', n: 8 })) } })
  // the handle to carry the barrel: a collar before the jacket, a bail of wire that hangs from it, its long grip along the gun
  k.lathe([[.025, .29], [.0285, .292], [.0285, .352], [.025, .354]], { axis: 'z', m, n: 14, hi: [1] }); k.one(() => { for (let i = 0; i < 5; i++) for (const z of [.308, .336]) { const a = (i + (z > .32 ? .5 : 0)) / 5 * 2 * PI; put(k, [Math.sin(a) * .0288, Math.cos(a) * .0288, z], [Math.sin(a), Math.cos(a), 0], () => k.lathe([[.006, 0], [0, .0004]], { m: 'ink', n: 6 })) } })
  for (const [z, s] of [[.297, -1], [.347, 1]]) pipe(k, [[-.012, -.024, z], [-.014, -.056, z], [-.017, -.07, z + s * .03], [-.019, -.088, z + s * .072], [-.022, -.118, z + s * .076], [-.022, -.12, z + s * .05]], .004, m, 5); k.at(-.022, -.12, 0, () => k.lathe([[0, .228], [.0085, .228], [.0102, .236], [.0102, .408], [.0085, .416], [0, .416]], { axis: 'z', m, n: 8 }))
  // the receiver, its cover, the feed in front
  k.at(0, -.012, -.284, () => box(k, .07, .138, .572, { m, b: .005 })); k.at(0, .064, -.21, () => box(k, .062, .022, .35, { m, b: .006 })); k.at(0, .061, -.46, () => box(k, .066, .012, .16, { m, b: .004 })); k.at(0, .078, -.375, () => { box(k, .026, .012, .03, { m, b: .003 }); k.at(0, .004, .024, () => box(k, .014, .008, .03, { m, b: .002 })) })
  k.at(.038, .026, -.075, () => { box(k, .016, .042, .115, { m, b: .003 }); k.at(.0085, .003, 0, () => brick(k, .002, .026, .1, { m: 'ink' })); k.at(.012, -.022, 0, () => box(k, .024, .006, .09, { m, b: .001 })) }); k.at(-.037, .026, -.075, () => { box(k, .01, .036, .11, { m, b: .003 }); k.at(-.0055, .002, 0, () => brick(k, .002, .022, .09, { m: 'ink' })); k.at(-.012, .026, -.01, () => brick(k, .014, .006, .07, { m })) })
  // the two sights
  k.at(0, .058, -.012, () => { box(k, .036, .024, .036, { m, b: .003 }); for (const x of [-.013, .013]) k.at(x, .026, 0, () => brick(k, .004, .032, .022, { m })); k.at(0, .024, 0, () => brick(k, .003, .026, .008, { m })) }); k.at(0, .07, -.485, () => { box(k, .04, .012, .085, { m, b: .003 }); k.at(0, .012, -.006, () => box(k, .034, .01, .062, { m, b: .002 })); k.at(.024, .01, .02, () => k.lathe([[0, -.004], [.009, -.004], [.009, .01], [0, .01]], { axis: 'x', m, n: 8 })); for (const x of [-.017, .017]) k.at(x, .018, .034, () => brick(k, .005, .018, .016, { m })) })
  // rivets along the side plates
  for (const s of [1, -1]) { rivets(k, [s * .035, -.064, -.045], [s * .035, -.064, -.55], 13, [s, 0, 0], .0042, m); rivets(k, [s * .035, .044, -.25], [s * .035, .044, -.55], 8, [s, 0, 0], .0042, m) }
  // the slide for loading at the right with its handle, a plate at the left
  k.at(-.038, -.014, -.41, () => { box(k, .01, .058, .3, { m, b: .002 }); k.at(-.0055, .004, 0, () => brick(k, .002, .012, .28, { m: 'ink' })); k.at(-.007, .024, 0, () => box(k, .008, .012, .29, { m, b: .002 })); k.at(-.007, -.02, 0, () => box(k, .008, .012, .29, { m, b: .002 })) }); k.at(-.05, .0, -.275, () => { box(k, .014, .062, .026, { m, b: .004 }); k.at(-.004, .026, 0, () => k.lathe([[0, 0], [.011, 0], [.012, .03], [.0135, .05], [.0135, .064], [.009, .068], [0, .068]].map(([q, x]) => [q, -x]).reverse(), { axis: 'x', m, n: 10 })) }); k.at(.037, -.01, -.4, () => box(k, .006, .05, .2, { m, b: .002 }))
  // the lug below for the screw of the height, the back plate, the buffer
  k.at(0, -.092, -.36, () => { for (const x of [-.02, .02]) k.at(x, 0, 0, () => box(k, .01, .036, .034, { m, b: .003 })) }); k.at(0, -.006, -.578, () => box(k, .078, .15, .018, { m, b: .004 })); k.lathe([[0, -.655], [.017, -.653], [.021, -.647], [.021, -.6], [.026, -.596], [.026, -.585]], { axis: 'z', m, n: 12, hi: [1] })
  for (const s of [1, -1]) { for (const y of [.054, -.064]) { beam(k, [s * .024, y, -.586], [s * .054, y, -.632], .024, .012, { m }); k.at(s * .054, y, -.632, () => k.lathe([[0, -.009], [.017, -.009], [.017, .009], [0, .009]], { m, n: 10 })) } k.at(s * .054, -.005, -.632, () => k.lathe([[.0135, -.05], [.0175, -.03], [.018, .02], [.0155, .05]], { m: grip, n: 10 })) }
  // the trigger: two wings above the buffer, between the thumbs
  k.at(0, .03, -.625, () => { for (const s of [1, -1]) k.at(s * .019, .004, 0, () => box(k, .034, .016, .006, { m, b: .002 }), [0, s * .25, s * .3]); k.at(0, .0, .018, () => brick(k, .01, .012, .036, { m })) })
}
/** Its low tripod M3, the bore y high: a cast head, one short leg in front, two long ones behind that slide out, a bar between them on which the screw for the height and the side is clamped, shoes with a spade below, small bent levers. m: its paint, steel: bare screws. */
export function tripodM3(k, { m = 'rubber', steel = 'metal', y = M2HB.y } = {}) {
  // the pintle that holds the gun, the head
  const h = y - .145; for (const s of [1, -1]) k.at(s * .042, y - .066, 0, () => box(k, .012, .062, .05, { m: steel, b: .004 })); k.at(0, y - .092, 0, () => box(k, .096, .012, .056, { m: steel, b: .003 })); put(k, [0, y - .066, 0], [1, 0, 0], () => k.lathe([[0, -.062], [.011, -.062], [.011, -.05], [.006, -.05], [.006, .05], [.011, .05], [.011, .062], [0, .062]], { m: steel, n: 6 }))
  k.lathe([[0, h - .05], [.026, h - .05], [.026, h - .034], [.038, h - .03], [.041, h + .03], [.034, h + .038], [.022, h + .042], [.022, h + .05], [0, h + .05]], { m, n: 14, hi: [4] }); k.at(0, h, -.03, () => box(k, .074, .046, .085, { m, b: .008 }))
  // the front leg on its hinge with a clamp
  const A = [0, h - .002, .062], F = [0, .06, .47], tube = (a, b, q, n = 10) => pipe(k, [a, b], q, m, n), band = (a, b, t, q, l) => put(k, mix(a, b, t), sub(b, a), () => k.lathe([[q * .8, -l], [q, -l * .8], [q, l * .8], [q * .8, l]], { m, n: 12, hi: [1] }))
  k.at(0, h, .045, () => box(k, .05, .042, .05, { m, b: .006 })); put(k, A, [1, 0, 0], () => { k.lathe([[0, -.042], [.022, -.042], [.027, -.036], [.027, .036], [.022, .042], [0, .042]], { m, n: 12, hi: [2] }) }); pipe(k, [[-.046, A[1], A[2]], [-.056, A[1] - .02, A[2] + .004], [-.058, A[1] - .075, A[2] + .012]], .007, steel, 6)
  tube(A, F, .0205); band(A, F, .16, .027, .03); band(A, F, .8, .0245, .022)
  const foot = (P, a) => { const d = unit(sub(P, a)), t = Math.atan2(d[0], d[2]); k.at(...P, () => { k.at(0, -.006, .012, () => k.lathe([[0, -.012], [.03, -.014], [.054, -.004], [.056, .003], [.05, .008], [.03, .012], [.022, .034], [0, .036]], { m, n: 14, hi: [3] }), [.28, 0, 0]); k.at(0, -.034, .006, () => k.loft([{ y: -.03, p: rect(.018, .014) }, { y: .024, p: rect(.066, .03) }], { m })) }, [0, t, 0]); const L = add(P, d, -.085), u = unit(cross(cross(d, [0, 1, 0]), d)); pipe(k, [add(L, u, .014), add(add(L, u, .036), d, .008), add(add(L, u, .048), d, .034), add(add(L, u, .044), d, .06)], .0055, steel, 5) }
  foot(F, A)
  const B = s => [s * .04, h, -.055], R = s => [s * .4, .055, -.8], T = .4; for (const s of [1, -1]) { tube(B(s), mix(B(s), R(s), T + .02), .0225, 11); tube(mix(B(s), R(s), T), R(s), .0185); band(B(s), R(s), .035, .029, .04); band(B(s), R(s), T, .0275, .034); band(B(s), R(s), .86, .023, .018); foot(R(s), B(s)) }
  // the bar with its marks, the screw with its wheel, the yoke below the gun
  const b0 = mix(B(1), R(1), T), z = b0[2], q = b0[1] + .012; beam(k, [-b0[0], q, z], [b0[0], q, z], .014, .03, { m: steel }); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .022, q + .004, z - .0078, () => brick(k, .0022, i % 5 === 2 ? .018 : .011, .001, { m: 'trim' })) })
  k.at(0, 0, z, () => { k.lathe([[0, q - .042], [.017, q - .042], [.0195, q - .036], [.0195, q + .03], [.014, q + .034]], { m, n: 11 }); k.lathe([[.0105, q + .03], [.0105, y - .1]], { m: steel, n: 8 }); k.lathe([[.01, q + .052], [.03, q + .052], [.034, q + .055], [.034, q + .066], [.03, q + .07], [.012, q + .072]], { m: steel, n: 16, hi: [2, 3] }); k.at(0, y - .1, 0, () => { box(k, .066, .016, .026, { m, b: .003 }); for (const s of [1, -1]) k.at(s * .03, .012, 0, () => box(k, .008, .034, .026, { m, b: .002 })) }); k.at(.036, y - .092, 0, () => k.lathe([[0, 0], [.009, 0], [.009, .012], [.017, .014], [.017, .032], [0, .034]], { axis: 'x', m: steel, n: 11 })); pipe(k, [[-.018, q, .0], [-.03, q + .004, -.02], [-.03, q + .016, -.045]], .0055, steel, 5) })
}
/** A belt of .50 rounds, as thick as a thumb, held together by black steel links, through points in metres; the bullets look ahead. brass, tip: cases and bullets. */
export function linkBelt50(k, P, { brass = 'glass', tip = 'frame', link = 'metal', ahead = [0, 0, 1], step = .0262 } = {}) {
  let l = 0; for (let i = 1; i <= 40; i++) l += Math.hypot(...sub(curve(P, i / 40), curve(P, (i - 1) / 40))); const n = Math.round(l / step), D = i => unit(sub(curve(P, Math.min(1, (i + .4) / n)), curve(P, Math.max(0, (i - .4) / n)))), at = i => { const d = D(i), y = unit(cross(ahead, d)); return { p: curve(P, i / n), z: unit(cross(d, y)), y } }
  const all = Array.from({ length: n + 1 }, (_, i) => at(i)); k.one(() => { for (const { p, z } of all) put(k, p, z, () => k.lathe([[0, -.07], [.0102, -.07], [.0098, .022], [.0068, .031], [.0066, .042]], { m: brass, n: 6 })) })
  k.one(() => { for (const { p, z } of all) put(k, p, z, () => k.lathe([[.0066, .04], [.0052, .056], [0, .069]], { m: tip, n: 6 })) }); k.one(() => { for (const { p, z, y } of all) { for (const q of [-.03, .004]) put(k, add(p, z, q), z, () => k.lathe([[.0112, -.008], [.0112, .008]], { m: link, n: 6 })); put(k, add(p, y, .0105), z, () => brick(k, .02, .05, .002, { m: link }), y) } })
}
/** The steel chest M2 for a belt of .50 rounds, about 30 x 16 x 19 cm, standing along X: ribs pressed into its long sides, a lid with a rim that hinges on one long side (-Z) and is held by a wide latch on the other. open: the lid stands open and the belt lies inside. */
export const caliber50Box = (k, { m = 'rubber', open = false } = {}) => {
  if (open) { openCase(k, .305, .18, .158, { m, inner: 'metal', lid: 1.95, lidH: .02, th: .006, inside: q => { for (const y of [.128]) q.at(0, y, 0, () => linkBelt50(q, [[-.13, 0, 0], [0, .003, 0], [.13, 0, 0]])) } }) } else k.at(0, .095, 0, () => { box(k, .3, .19, .155, { m, b: .006 }); k.at(0, .088, 0, () => box(k, .312, .024, .167, { m, b: .005 })) })
  for (const s of [1, -1]) for (const y of [.045, .115]) k.at(0, y, s * .0805, () => box(k, .25, .045, .006, { m, b: .002 })); if (!open) { pipe(k, [[-.06, .198, 0], [-.055, .218, 0], [.055, .218, 0], [.06, .198, 0]], .006, 'metal', 5); k.at(0, .153, .0865, () => { box(k, .08, .062, .006, { m, b: .002 }); k.at(0, -.032, .006, () => box(k, .08, .008, .016, { m, b: .002 })); k.at(0, .012, .005, () => box(k, .05, .02, .005, { m: 'metal', b: .002 })) }); for (const x of [-.09, .09]) k.at(x, .181, -.085, () => k.lathe([[0, -.022], [.006, -.022], [.006, .022], [0, .022]], { axis: 'x', m: 'metal', n: 6 })) }
}

// The heavy Browning M2HB of the 120th Infantry, 30th Infantry Division, near Malmedy in the Ardennes, 22 December 1944: a gun as long as a man is tall, a long bare barrel, only a short jacket full of holes, a deep riveted box with two upright grips behind, all of it hardly a foot above the ground on the low tripod with one short and two long legs. Gunner and loader lie behind it: the gunner in the dark field jacket of 1943 with both hands on the grips, his toes turned out flat on the ground; below the barrel hangs the handle by which it is carried. The loader at its left in the pale one of 1941, propped on his elbow, a hand under the belt of thick rounds that comes out of its steel chest.
models['us-mg-browning-m2hb'] = {
  family: 'us-mg-browning', real: true, paint: { ...YANK, main: '#97906a', rubber: '#565b3d', metal: '#45494a', panel: '#69543a', trim: '#a8976a', frame: '#5f3f2b' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M2HB, BOX = [.4, 0, -.06], boots = () => trousers({ m: 'panel', fat: .03, to: 1.44, puff: .1, wear: buckleBoots(), boots: buckleBoots().boots })
    const g = rig.add('main', tur, k => real(k, () => {
      tripodM3(spare(k)); k.at(0, W.y, 0, () => browning50HB(k)); linkBelt50(k, [W.feed, [.12, .368, -.072], [.2, .352, -.068], [.275, .3, -.064], [.33, .23, -.06], [BOX[0] - .03, .155, BOX[2]]])
    }))
    const H = [.04, .125, -1.36], A = [.66, .125, -1.02]
    rig.add('turret', tur, k => real(k, () => posed(k, yank({
      who: 'd', coat: jacket43({ m: 'rubber', wrap: null, long: .95 }), legsOf: boots(), clips: null, bottle: null, ease: 1.6, at: H, turn: 0, tip: 1.42, lean: .84, look: 0, nod: .02,
      legs: [{ at: [.36, .058, -2.12], knee: [1, -.3, 0], toe: [.9, -.06, -.42], up: [.42, -.05, .9] }, { at: [-.3, .058, -2.14], knee: [-1, -.3, .1], toe: [-.86, -.06, -.5], up: [-.5, -.05, .86] }],
      arms: [{ at: [W.grips[0], W.grips[1], W.grips[2]], bar: [.17, 1, 0], elbow: [.9, -.42, .05], r: 1.7 }, { at: [-W.grips[0], W.grips[1], W.grips[2]], bar: [-.17, 1, 0], elbow: [-.9, -.42, .05], r: 1.7 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, yank({
        who: 'a', net: 'trim', coat: fieldJacket41(), ease: 1.6, at: A, turn: -.2, tip: 1.42, lean: .8, look: -.25, nod: .05,
        legs: [{ at: [1.12, .058, -1.68], knee: [1, -.3, .2], toe: [.98, -.06, -.2], up: [.2, -.05, .98] }, { at: [.72, .058, -1.82], knee: [-1, -.3, .1], toe: [-.7, -.06, -.7], up: [-.7, -.05, .7] }],
        arms: [{ at: [.72, .06, -.36], bar: [-1, .1, .2], elbow: [.15, -.45, -.88], r: 1.5 }, { at: [.185, .352, -.142], bar: [1, -.12, .1], elbow: [.1, -1, .05], r: 1.7 }],
      })); k.at(...BOX, () => caliber50Box(k, { open: true })); k.at(.98, 0, .02, () => caliber50Box(k), [0, .5, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}

// ================================================================ the light one, calibre .30
/** Where things are on the M1919A4 on its low tripod: the height of the bore, the pistol grip, the wheel of the screw below it, the mouth of the feed at the left, the muzzle. */
export const M1919 = { y: .3, grip: [0, .253, -.468], wheel: [0, .168, -.3], feed: [.045, .306, -.06], muzzle: [0, .3, .556] }
/** The Browning M1919A4, 1.03 m long, its bore at y = 0, its pivot at z = 0: a slim round jacket full of holes that ends in a plain collar, the flat square receiver, the front sight folded up on its front edge and the rear sight far behind, one pistol grip. m: steel, grip: its slot. */
export function browning1919(k, { m = 'metal', grip = 'ink' } = {}) {
  // the jacket, its holes in staggered rows, the collar at the muzzle
  k.lathe([[.021, .014], [.0275, .016], [.0275, .046], [.0235, .05], [.0235, .484], [.0262, .487], [.0262, .552], [.0245, .556], [.0115, .556]], { axis: 'z', m, n: 18, hi: [2, 6] }); k.lathe([[.0115, .556], [.009, .548], [0, .548]], { axis: 'z', m: 'ink', n: 10 })
  k.one(() => { for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) { const a = (j + .5) / 8 * 2 * PI, x = Math.sin(a), y = Math.cos(a); put(k, [x * .0236, y * .0236, .072 + (i + (j % 2) / 2) * .0335], [x, y, 0], () => k.lathe([[.0076, 0], [0, .0006]], { m: 'ink', n: 7 })) } })
  // the receiver with its front block, the lid with its latch, the back plate
  k.at(0, -.024, -.2, () => box(k, .058, .114, .37, { m, b: .004 })); k.at(0, -.016, -.006, () => box(k, .052, .098, .044, { m, b: .006 })); k.at(0, .039, -.105, () => box(k, .054, .022, .17, { m, b: .006 })); k.at(0, .052, -.125, () => k.lathe([[.006, 0], [.006, .012], [0, .013]], { m, n: 8 })); k.at(0, .036, -.285, () => box(k, .05, .012, .19, { m, b: .003 })); k.at(0, -.006, -.39, () => box(k, .066, .1, .014, { m, b: .003 }))
  // the sights: the front one a thin blade in a hinge on the block, the rear one an upright leaf with a slot and its wheel
  k.at(0, .042, .006, () => { box(k, .05, .018, .026, { m, b: .003 }); k.at(0, .03, 0, () => box(k, .01, .048, .012, { m, b: .002 })); k.at(0, .06, 0, () => brick(k, .003, .014, .009, { m })) })
  k.at(0, .05, -.325, () => { box(k, .044, .014, .07, { m, b: .003 }); for (const s of [1, -1]) k.at(s * .012, .042, -.012, () => brick(k, .005, .075, .006, { m })); k.at(0, .08, -.012, () => box(k, .03, .008, .008, { m, b: .001 })); k.at(0, .034, -.012, () => box(k, .034, .012, .011, { m, b: .002 })); k.at(-.022, .006, .016, () => k.lathe([[0, -.012], [.01, -.012], [.01, .002], [0, .002]], { axis: 'x', m, n: 9 })) })
  // the feed at the left, the way out of the cloth at the right, the slot with the handle of the bolt
  k.at(.034, .006, -.06, () => { box(k, .018, .034, .1, { m, b: .003 }); k.at(.0095, .001, 0, () => brick(k, .002, .021, .086, { m: 'ink' })); k.at(.012, -.018, 0, () => box(k, .022, .005, .08, { m, b: .001 })) }); k.at(-.0315, .008, -.06, () => { brick(k, .008, .03, .086, { m }); k.at(-.0045, 0, 0, () => brick(k, .002, .017, .07, { m: 'ink' })) })
  k.at(-.0295, .014, -.19, () => brick(k, .003, .01, .15, { m: 'ink' })); k.at(-.046, .014, -.128, () => { k.lathe([[0, -.015], [.0065, -.015], [.0065, .018], [0, .018]], { axis: 'x', m, n: 7 }); k.at(-.016, 0, 0, () => k.lathe([[0, -.013], [.009, -.011], [.011, .002], [.008, .01], [0, .012]], { axis: 'x', m, n: 8 })) })
  // the side plates behind, with rivets; the lug for the screw below
  for (const s of [1, -1]) { panel(k, [[s * .03, .02, -.28], [s * .03, .02, -.378], [s * .03, -.03, -.378], [s * .03, -.03, -.325], [s * .03, .004, -.28]], { out: [s, 0, 0], th: .004, m }); rivets(k, [s * .0295, -.07, -.205], [s * .0295, -.07, -.37], 7, [s, 0, 0], .0036, m); k.one(() => { for (const [y, z] of [[.008, -.3], [.008, -.366], [-.02, -.366]]) k.at(s * .034, y, z, () => put(k, [0, 0, 0], [s, 0, 0], () => k.lathe([[.0055, 0], [.004, .003], [0, .003]], { m, n: 6 }))) }) } for (const x of [-.014, .014]) k.at(x, -.088, -.3, () => box(k, .008, .026, .028, { m, b: .002 }))
  // the buffer tube, the grip that stands a little to the rear, the trigger
  k.lathe([[0, -.466], [.015, -.465], [.0165, -.46], [.0165, -.397]], { axis: 'z', m, n: 11 }); k.at(0, -.02, -.442, () => box(k, .022, .028, .034, { m, b: .004 })); k.at(0, -.05, -.462, () => k.loft([{ y: -.052, p: rect(.03, .046, .011) }, { y: -.04, p: rect(.032, .049, .013) }, { y: -.005, p: rect(.027, .035, .01) }, { y: .03, p: rect(.027, .04, .01) }], { m: grip }), [.24, 0, 0]); pipe(k, [[0, -.05, -.398], [0, -.064, -.404], [0, -.07, -.416]], .0045, m, 5)
}
/** Its tripod M2, 6 kg, the bore y high: a small cast head with a bolt below, one short leg in front, two longer ones behind whose lower halves slide out, a flat bar between them, on it the screw for height and side with its wheels; round shoes with a spike. m: its paint, steel: what is bare. */
export function tripodM2(k, { m = 'rubber', steel = 'metal', y = M1919.y } = {}) {
  const h = y - .135, tube = (a, b, q, n = 9, c = m) => pipe(k, [a, b], q, c, n), band = (a, b, t, q, l, c = m) => put(k, mix(a, b, t), sub(b, a), () => k.lathe([[q * .78, -l], [q, -l * .8], [q, l * .8], [q * .78, l]], { m: c, n: 10, hi: [1] }))
  // the fork that holds the gun and the pin through it, the head, the bolt below
  for (const s of [1, -1]) k.at(s * .034, y - .058, 0, () => box(k, .009, .066, .044, { m: steel, b: .004 })); k.at(0, y - .09, 0, () => box(k, .078, .012, .048, { m: steel, b: .003 })); put(k, [0, y - .05, .002], [1, 0, 0], () => k.lathe([[0, -.05], [.011, -.05], [.011, -.04], [.006, -.038], [.006, .04], [.0125, .042], [.0125, .052], [0, .052]], { m: steel, n: 8 })); pipe(k, [[.05, y - .05, .002], [.056, y - .066, .012], [.056, y - .088, .016]], .0045, steel, 5)
  k.lathe([[0, h - .062], [.012, h - .062], [.014, h - .05], [.014, h - .03], [.027, h - .028], [.033, h - .02], [.033, h + .022], [.028, h + .028], [.02, h + .03], [.02, h + .042], [0, h + .042]], { m, n: 14, hi: [5] })
  const A = [0, h + .002, .03], F = [0, .034, .31], foot = (P, a) => { const d = unit(sub(P, a)); k.at(...P, () => k.at(0, -.004, .006, () => k.lathe([[0, -.032], [.009, -.022], [.022, -.008], [.04, -.002], [.042, .003], [.036, .007], [.02, .011], [.0165, .026], [0, .028]], { m, n: 12, hi: [4] }), [.16, 0, 0]), [0, Math.atan2(d[0], d[2]), 0]) }
  beam(k, [0, h, .012], mix(A, F, .24), .04, .034, { m }); tube(A, F, .0145); band(A, F, .26, .0195, .022); foot(F, A); pipe(k, [[-.02, h - .008, .05], [-.034, h - .012, .056], [-.036, h - .04, .06]], .005, steel, 5)
  const B = s => [s * .024, h + .002, -.022], R = s => [s * .36, .034, -.6], T = .47; for (const s of [1, -1]) { beam(k, [s * .012, h, -.006], mix(B(s), R(s), .13), .036, .032, { m }); tube(B(s), mix(B(s), R(s), T + .03), .016, 10); tube(mix(B(s), R(s), T), R(s), .0128, 9, steel); for (const [t, q, l] of [[.14, .0205, .022], [T, .0205, .028], [.9, .0165, .016]]) band(B(s), R(s), t, q, l); foot(R(s), B(s)); const c = mix(B(s), R(s), T); pipe(k, [add(c, [s * .016, .006, 0]), add(c, [s * .03, .0, -.01]), add(c, [s * .034, -.02, -.02])], .0042, steel, 5) }
  // the bar with its marks, the sleeve that is clamped on it, the screw with its two wheels up to the lug of the gun
  const b0 = mix(B(1), R(1), T), z = b0[2], q = b0[1] + .012; beam(k, [-b0[0], q, z], [b0[0], q, z], .01, .024, { m }); k.one(() => { for (let i = 0; i < 13; i++) k.at((i - 6) * .021, q + .003, z - .0125, () => brick(k, .002, i % 3 === 0 ? .009 : .005, .001, { m: 'trim' })) })
  const e = [0, y - .088, -.3]; k.at(0, 0, z, () => { k.lathe([[0, q - .05], [.011, q - .05], [.013, q - .045], [.013, q + .012], [.019, q + .014], [.019, q + .028], [.01, q + .03]], { m: steel, n: 10 }); k.at(.03, q - .002, 0, () => k.lathe([[0, -.016], [.012, -.014], [.012, .006], [.006, .008]], { axis: 'x', m: steel, n: 9 })) }); beam(k, [0, q + .024, z], e, .012, .012, { m: steel }); k.at(0, lerp(q + .024, e[1], .5), lerp(z, e[2], .5), () => k.lathe([[.008, -.006], [.021, -.006], [.0235, -.003], [.0235, .004], [.021, .007], [.008, .007]], { m: steel, n: 14, hi: [2, 3] })); put(k, [0, e[1], e[2]], [1, 0, 0], () => k.lathe([[0, -.026], [.007, -.026], [.007, .024], [.014, .026], [.014, .038], [0, .04]], { m: steel, n: 9 }))
}

// The light machine gun of a rifle company in the hills by Venafro, Italy, late autumn 1943: the Browning M1919A4 on its tripod M2, so low that a man has to lie flat behind it. The gunner in the light field jacket of 1941 lies on his belly with his toes turned out, the right hand on the pistol grip, the left one on the screw below it, his eye behind the sight. The loader has taken his jacket off and squats on his heels at the left in the brown wool shirt, bent low over the steel box, and leads the woven belt to the gun with both hands.
models['us-mg-browning-m1919'] = {
  family: 'us-mg-browning', real: true, paint: { ...YANK, main: '#98916a', panel: '#6e5938', trim: '#ad9d70', metal: '#4f5251', rubber: '#555a3b' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = M1919, BOX = [.37, 0, .16], g = rig.add('main', tur, k => real(k, () => {
      tripodM2(spare(k)); k.at(0, W.y, 0, () => browning1919(k)); clothBelt(k, [W.feed, [.11, .305, -.058], [.18, .283, -.045], [.25, .245, .01], [.315, .205, .09], [BOX[0] - .02, .15, BOX[2]]])
    }))
    rig.add('turret', tur, k => real(k, () => posed(k, yank({
      who: 'd', stubble: .9, patchOn: null, clips: null, bottle: null, aid: null, ease: 1.6, at: [.03, .122, -1.2], turn: 0, tip: 1.45, lean: 1.04, look: 0, nod: .0,
      legs: [{ at: [.38, .058, -1.95], knee: [1, -.3, 0], toe: [.9, -.06, -.42], up: [.42, -.05, .9] }, { at: [-.3, .058, -1.97], knee: [-1, -.3, .1], toe: [-.86, -.06, -.5], up: [-.5, -.05, .86] }],
      arms: [{ at: add(W.wheel, [.02, -.004, -.006]), bar: [.3, 1, .1], elbow: [.9, -.6, -.1], r: 1.9 }, { at: W.grip, bar: [0, 1, .24], elbow: [-.9, -.5, .05], r: 1.8, trigger: [.1, 1] }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      posed(k, yank({
        who: 'a', stubble: .5, coat: woolShirt({ m: 'panel', legs: 'rubber' }), legsOf: hbtTrousers({ m: 'rubber' }), aid: null, clips: null, at: [.88, .25, -.38], turn: -.86, tip: .55, lean: 1.2, twist: -.1, look: -.55, nod: .5,
        legs: [{ down: [-.35, 1], shin: [.4, -1], dug: true }, { down: [-1, .55], shin: [1, -.5], dug: true }],
        arms: [{ at: [.315, .215, .09], bar: [-.5, .3, -.6], elbow: [.6, -.6, .5], r: 1.7 }, { at: [.175, .29, -.048], bar: [1, -.25, .1], elbow: [.2, -.9, -.5], r: 1.7 }],
      }))
      k.at(...BOX, () => openCase(k, .275, .165, .112, { m: 'rubber', inner: 'metal', lid: 2.2, lidH: .02, th: .008, inside: q => q.at(0, .145, -.003, () => foldedBelt(q, .25)) }), [0, .1, 0]); k.at(.74, 0, .34, () => caliber30Box(k), [0, .8, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
