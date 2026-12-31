// American machine guns on ground tripods with their crew. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { M, box, brick, panel, pipe, put, real } from './rolling.js'
import { ribbon } from './people.js'
import { crewman, openCase, spare } from './de-grw-34.js'
import { YANK, yank } from './us-mortar.js'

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
    rig.add('turret', tur, k => real(k, () => crewman(k, yank({
      net: true, pistol: true, at: [0, .115, -1.04], tip: -.12, lean: .22, look: .0, nod: .04,
      legs: [{ at: [.25, .1, -.53], knee: [.5, 1, .1], toe: [.25, .42, 1] }, { at: [-.27, .1, -.48], knee: [-.5, 1, .1], toe: [-.25, .42, 1] }],
      arms: [{ at: add(W.wheel, [.02, -.0, -.0]), bar: [1, 0, .1], back: [.0, -1, -.4], elbow: [.8, -.9, 0], r: 2.2 }, { at: W.grip, bar: [0, 1, .22], back: [-1, 0, -.1], elbow: [-.9, -.8, 0], r: 1.8, trigger: [.1, 1] }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      crewman(k, yank({
        clips: true, at: [.7, .29, -.22], turn: -.98, tip: .1, lean: .26, look: .1, nod: .14,
        legs: [{ at: [.6, .106, .28], knee: [.4, 1, .4], toe: [-.25, -.05, 1] }, { down: [-1, .5], shin: [1, -.25] }],
        arms: [{ at: [.285, .39, .055], bar: [.0, .3, 1], back: [.6, -1, 0], elbow: [.6, -1, .3], r: 1.7 }, { at: [.15, .645, -.04], bar: [0, 0, 1], back: [.3, -1, 0], elbow: [-.1, -1, -.6], r: 1.7 }],
      }))
      k.at(...BOX, () => openCase(k, .275, .165, .1, { m: 'rubber', inner: 'metal', lid: 2.2, lidH: .02, th: .008, inside: q => { for (const [z, y] of [[-.022, .15], [.024, .132]]) q.at(0, y, z, () => foldedBelt(q, .25)) } }), [0, .15, 0]); k.at(.78, 0, .52, () => caliber30Box(k), [0, .9, 0]); k.at(-.62, 0, .02, () => caliber30Box(k), [0, 1.25, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
