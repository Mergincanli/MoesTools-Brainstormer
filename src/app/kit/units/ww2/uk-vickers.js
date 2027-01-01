// The British Vickers machine gun, once with two men of a commando and once with two of a machine gun battalion. In metres, inside real(): +X is the left of the gun, +Z where it points, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, sub, unit } from '../../forms.js'
import { M, beam, box, brick, pipe, put, real } from './rolling.js'
import { Matrix4, Vector3 } from 'three'
import { BELT, CM, around, cm, dyed, face, hang, lay, ribbon, strap, surf } from './people.js'
import { openCase, spare } from './de-grw-34.js'
import { clothBelt, foldedBelt, waterCan } from './us-mg-browning.js'
import { belt37, bergen, blouse, bottle37, braceEnds, mk2, serge, sewn, title } from './uk-dress.js'
import { COMMANDO, commando, inCommando } from './uk-mortar-3in.js'
import { posed } from './us-mortar.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

/** How high the bore of the Vickers lies, and where the crew takes hold: the spade grips (x: how far each is from the middle), the mouth of the feed at the right, the place of the hose, the muzzle. */
export const VICKERS = { y: .66, grip: [.05, .662, -.475], feed: [-.048, .668, -.055], hose: [.02, .598, .518], muzzle: [0, .66, .708] }
/** The Vickers gun, its bore at y = 0, its pivot at z = 0: the fluted water jacket, the bulb at the muzzle, the slab of the receiver, two upright grips and the tall sight. m: the jacket, steel: the receiver, wood: the grips, brass: the feed block. ladder: the sight stands up. */
export function vickers(k, { m = 'panel', steel = 'metal', wood = 'frame', brass = 'glass', ladder = true } = {}) {
  // the jacket: smooth at both ends, between them flutes along its whole length
  const N = 20, flute = Array.from({ length: N }, (_, i) => [[0, .0545], [.5, .0545], [.62, .0485], [.88, .0485]].map(([t, r]) => { const a = (i + t) / N * PI * 2; return [Math.cos(a) * r, Math.sin(a) * r] })).flat()
  put(k, [0, 0, 0], [0, 0, 1], () => k.loft([{ y: .085, p: flute }, { y: .488, p: flute }], { m, top: false, low: false, soft: false }), [0, 1, 0])
  k.lathe([[0, .018], [.052, .018], [.056, .024], [.056, .086], [.047, .09]], { axis: 'z', m, n: 26, hi: [2] }); k.lathe([[.047, .483], [.056, .487], [.056, .555], [.0525, .563], [.026, .565]], { axis: 'z', m, n: 26, hi: [2] })
  // the booster at the muzzle: a neck, a drum with windows, a fat blunt cone
  k.at(0, 0, .0905, () => {
  k.lathe([[.026, .63], [.026, .652], [.038, .655], [.038, .668], [.03, .672], [.03, .722], [.037, .727], [.042, .742], [.0405, .762], [.031, .79], [.021, .814], [.013, .82], [.011, .812]], { axis: 'z', m: steel, n: 16, hi: [2, 7] }); k.lathe([[.0115, .816], [0, .812]], { axis: 'z', m: 'ink', n: 10 }); k.one(() => ring(5, a => k.at(Math.cos(a) * .0302, Math.sin(a) * .0302, .697, () => put(k, [0, 0, 0], [Math.cos(a), Math.sin(a), 0], () => brick(k, .02, .0015, .032, { m: 'ink' }), [0, 0, 1])), .3))
  }, [0, 0, 0], [1, 1, .75])
  // on the jacket: the front sight between its ears, the filler behind, the outlet of the steam below
  k.at(0, .054, .525, () => { box(k, .026, .02, .03, { m, b: .003 }); for (const s of [1, -1]) k.at(s * .011, .022, 0, () => brick(k, .003, .028, .02, { m: steel })); k.at(0, .02, 0, () => brick(k, .004, .022, .006, { m: steel })) }); k.at(.0, .053, .056, () => k.lathe([[.014, 0], [.014, .012], [.01, .014], [.01, .022], [0, .023]], { m: steel, n: 9 })); k.at(.02, -.05, .518, () => k.lathe([[.0, -.018], [.014, -.018], [.014, .004]], { m: steel, n: 9 }))
  // the receiver: deep slab, the brass feed block in front, the cover with its two catches
  k.at(0, -.03, -.225, () => box(k, .066, .15, .38, { m: steel, b: .007 })); k.at(0, -.012, -.012, () => box(k, .062, .09, .055, { m: steel, b: .005 })); k.at(0, .054, -.27, () => box(k, .058, .024, .27, { m: steel, b: .006 })); k.at(0, .05, -.068, () => box(k, .062, .022, .1, { m: steel, b: .005 }))
  for (const s of [1, -1]) k.at(s * .041, .008, -.055, () => { box(k, .02, .046, .088, { m: brass, b: .004 }); k.at(s * .0105, 0, 0, () => brick(k, .002, .022, .066, { m: 'ink' })) }); k.at(0, .07, -.125, () => k.lathe([[0, -.03], [.011, -.03], [.011, .03], [0, .03]], { axis: 'x', m: steel, n: 8 }))
  // left: the long cover of the spring, narrow in front, wide and round behind; right: the curved crank with its knob, and the way it runs in
  k.at(.034, -.046, -.2, () => { const P = Array.from({ length: 9 }, (_, i) => [-Math.sin(i / 8 * PI) * .042, Math.cos(i / 8 * PI) * .042]); put(k, [0, 0, 0], [1, 0, 0], () => k.loft([{ y: 0, p: [[.17, -.024], [.17, .024], ...P.map(([x, z]) => [x - .12, z])] }, { y: .026, p: [[.165, -.018], [.165, .018], ...P.map(([x, z]) => [x * .85 - .12, z * .85])] }], { m }), [0, 1, 0]) })
  k.at(-.034, -.012, -.255, () => { k.lathe([[.03, 0], [.03, -.012], [.02, -.018], [0, -.018]].reverse(), { axis: 'x', m: steel, n: 14, hi: [2] }); k.at(-.022, 0, 0, () => { pipe(k, [[0, .0, 0], [-.002, .034, .02], [-.002, .046, .058], [-.002, .03, .098]], .0095, steel, 6) }); k.at(-.03, .028, .1, () => k.lathe([[0, -.022], [.012, -.016], [.014, 0], [.012, .012], [0, .014]], { axis: 'x', m: brass, n: 9 })) }); k.at(-.0335, .034, -.2, () => brick(k, .003, .008, .24, { m: 'ink' }))
  k.one(() => { for (const s of [1, -1]) for (const [y, z] of [[-.088, -.07], [-.088, -.22], [-.088, -.39], [.03, -.4]]) k.at(s * .033, y, z, () => put(k, [0, 0, 0], [s, 0, 0], () => k.lathe([[.0075, 0], [.0055, .004], [0, .004]], { m: brass, n: 6 }))) })
  // behind: the back plate, two arms above and below, two upright grips of wood between brass caps, the double thumb piece
  k.at(0, -.015, -.424, () => box(k, .07, .13, .018, { m: steel, b: .004 })); for (const y of [.056, -.076]) { const P = [[-.05, y, -.475], [-.03, y, -.455], [.03, y, -.455], [.05, y, -.475]]; pipe(k, P, .008, brass, 6); beam(k, [0, y, -.425], [0, y, -.458], .04, .014, { m: steel }) }
  for (const s of [1, -1]) k.at(s * .05, -.01, -.475, () => { k.lathe([[0, -.076], [.015, -.076], [.015, -.066], [.0135, -.064]], { m: brass, n: 10 }); k.lathe([[.0135, -.064], [.0165, -.03], [.016, .02], [.0135, .058]], { m: wood, n: 10, soft: true }); k.lathe([[.0135, .058], [.0155, .06], [.0155, .072], [0, .076]], { m: brass, n: 10 }) }); k.at(0, .01, -.45, () => { box(k, .022, .07, .014, { m: steel, b: .003 }); k.at(0, .024, -.012, () => box(k, .058, .02, .01, { m: steel, b: .003 })) })
  // the sight: a tall ladder with a slide and its drum
  if (ladder) k.at(0, .072, -.3, () => { box(k, .044, .018, .046, { m: steel, b: .003 }); for (const s of [1, -1]) k.at(s * .019, .1, 0, () => brick(k, .0055, .185, .009, { m: steel })); k.at(0, .193, 0, () => brick(k, .044, .01, .01, { m: steel })); k.at(0, .082, 0, () => box(k, .052, .02, .016, { m: steel, b: .003 })); k.at(.024, .082, 0, () => k.lathe([[.012, 0], [.012, .012], [0, .013]], { axis: 'x', m: brass, n: 9 })) })
}
/** Its tripod, the bore y high: a slim tapering head that turns, a curved arm that swings back and down to a level hand wheel, three thick legs on round shoes, held by large round joints with levers. m: its paint, steel: levers. */
export function tripodVickers(k, { m = 'panel', steel = 'metal', y = VICKERS.y } = {}) {
  const J = y - .33
  k.at(0, y, 0, () => {
    for (const s of [1, -1]) k.at(s * .046, -.065, .0, () => { k.loft([{ y: -.05, p: rect(.018, .055, .004) }, { y: .02, p: rect(.018, .06, .004) }, { y: .05, p: rect(.016, .036, .004) }], { m }) }); k.lathe([[0, -.062], [.013, -.062], [.013, .062], [0, .062]].map(([r, x]) => [r, x]), { axis: 'x', m: steel, n: 9 }); k.at(0, 0, 0, () => put(k, [0, -.066, 0], [1, 0, 0], () => { k.lathe([[0, -.075], [.017, -.075], [.017, -.062], [.011, -.06], [.011, .06], [.017, .062], [.017, .075], [0, .075]], { m: steel, n: 9 }) })); pipe(k, [[-.07, -.066, 0], [-.082, -.066, 0], [-.086, -.1, -.01]], .006, steel, 5)
    k.loft([{ y: -.265, p: rect(.082, .082, .026) }, { y: -.2, p: rect(.062, .062, .02) }, { y: -.125, p: rect(.078, .058, .014) }, { y: -.1, p: rect(.108, .062, .012) }], { m })
    // the curved arm and the wheel
    const A = Array.from({ length: 8 }, (_, i) => { const a = i / 7 * 1.36; return [0, -.125 - (1 - Math.cos(a)) * .2, -.02 - Math.sin(a) * .24] }); for (let i = 0; i < 7; i++) beam(k, A[i], add(A[i + 1], unit(sub(A[i + 1], A[i])), .006), .046, .034, { m, b: .003 }); for (const s of [1, -1]) ribbon(k, A.map(p => [add(p, [s * .024, .0, 0]), [s, 0, 0]]), .018, .003, { m: steel })
    pipe(k, [[0, -.09, -.28], [0, -.3, -.262]], .0115, steel, 8); beam(k, [0, -.105, -.3], [0, -.105, -.25], .05, .03, { m: steel }); k.at(0, -.3, -.262, () => { const R = Array.from({ length: 17 }, (_, i) => [Math.cos(i / 8 * PI) * .066, 0, Math.sin(i / 8 * PI) * .066]); k.tube(R, .0085, { m: steel, n: 6, step: 1 }); for (const a of [.4, .4 + PI / 2]) beam(k, [Math.cos(a) * .064, 0, Math.sin(a) * .064], [-Math.cos(a) * .064, 0, -Math.sin(a) * .064], .011, .008, { m: steel }); k.lathe([[0, -.02], [.017, -.02], [.017, .016], [0, .018]], { m: steel, n: 9 }) })
  })
  // the socket with the three joints
  k.at(0, J, 0, () => k.lathe([[0, -.075], [.03, -.075], [.038, -.06], [.042, .02], [.053, .03], [.053, .05], [.044, .056], [.044, .066], [0, .066]], { m, n: 18, hi: [4, 5] }))
  const leg = (P, F, lever) => {
    const d = unit(sub(F, P)), side = unit(cross([0, 1, 0], d)); for (const s of [1, -1]) put(k, add(P, side, s * .022), side.map(v => v * s), () => { k.lathe([[.038, -.006], [.038, .008], [.03, .013], [.014, .014], [.014, .022], [0, .023]], { m, n: 14, hi: [1] }) }); beam(k, add(P, [d[0], 0, d[2]], -.05), P, .04, .06, { m }); if (lever) { const a = add(P, side, .046); pipe(k, [a, add(a, d.map(v => -v), .02), add(add(a, d.map(v => -v), .075), side, .012)], .0075, steel, 6) }
    pipe(k, [add(P, d, .01), add(F, d, -.02)], .0215, m, 10); put(k, add(P, d, .055), d, () => k.lathe([[.022, -.03], [.028, -.026], [.028, .022], [.022, .028]], { m, n: 10 })); put(k, add(F, d, -.05), d, () => k.lathe([[.022, -.028], [.027, -.022], [.027, .026], [.02, .032]], { m, n: 10 }))
    k.at(F[0], .0, F[2], () => k.lathe([[0, 0], [.05, 0], [.054, .005], [.05, .012], [.03, .018], [.026, .04], [0, .044]], { m, n: 14, hi: [2] }))
  }
  leg([.062, J - .03, .035], [.4, .03, .42], true); leg([-.062, J - .03, .035], [-.4, .03, .42], true); leg([0, J - .03, -.075], [0, .03, -.7])
}
/** The steel box for a belt of 250 rounds, closed, standing along X, a strap of web over it. */
export const vickersBox = (k, { m = 'panel', web = 'trim' } = {}) => { k.at(0, .105, 0, () => { box(k, .3, .21, .1, { m, b: .008 }); k.at(0, .1, 0, () => box(k, .31, .022, .11, { m, b: .005 })); for (const s of [1, -1]) k.at(0, -.015, s * .0505, () => { for (const y of [.055, -.055]) k.at(0, y, 0, () => brick(k, .22, .01, .005, { m })) }) }); ribbon(k, [[[.156, .08, 0], [1, 0, 0]], [[.158, .19, 0], [1, .1, 0]], [[.09, .25, 0], [.3, 1, 0]], [[-.09, .25, 0], [-.3, 1, 0]], [[-.158, .19, 0], [-1, .1, 0]], [[-.156, .08, 0], [-1, 0, 0]]], .035, .006, { m: web }) }

// The Vickers on its tripod: a water jacket with flutes along it and a fat bulb at the muzzle, a deep slab of a receiver with a crank at the right, two upright wooden grips behind and a tall ladder sight above, a slim turning head with a curved arm and a level hand wheel below. The woven belt comes in from the right. Two commandos: one in the green beret sits behind it with both hands on the grips, the other in a cap comforter lies at its right on his elbows and guides the belt.
models['uk-vickers-mg-commando'] = {
  family: 'uk-vickers', real: true, paint: { ...COMMANDO, glass: '#c9a24a' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = VICKERS, BOX = [-.46, 0, .24], g = rig.add('main', tur, k => inCommando(k, () => {
      tripodVickers(spare(k)); k.at(0, W.y, 0, () => vickers(k)); waterCan(k, [.38, 0, .64], W.hose, { m: 'panel', turn: -.35, side: 1 })
      clothBelt(k, [W.feed, [-.1, .665, -.055], [-.18, .6, -.04], [-.27, .46, .03], [-.37, .32, .13], [-.44, .24, .2], [BOX[0], .185, BOX[2]]])
      // the empty belt hangs out at the left
      ribbon(k, [[[.05, .668, -.055], [0, 1, 0]], [[.085, .655, -.055], [.5, 1, 0]], [[.105, .58, -.05], [1, .2, 0]], [[.1, .48, -.045], [1, 0, 0]], [[.115, .4, -.04], [1, .1, 0]]], .046, .006, { m: 'trim' })
    }))
    rig.add('turret', tur, k => inCommando(k, () => posed(k, commando({
      who: 'd', beard: .9, web: 'glass', bottle: true, at: [0, .13, -.98], tip: -.05, lean: .52, look: .0, nod: .1,
      legs: [{ foot: [.27, -.44], way: [.25, 1], heel: -.2, knee: [.4, 1, .1] }, { foot: [-.27, -.42], way: [-.25, 1], heel: -.26, knee: [-.42, 1, .1] }],
      arms: [{ at: W.grip, bar: [0, 1, .05], elbow: [.92, -.35, .2], r: 1.7 }, { at: [-W.grip[0], W.grip[1], W.grip[2]], bar: [0, 1, .05], elbow: [-.92, -.35, .2], r: 1.7 }],
    }))))
    rig.add('body', tur, k => inCommando(k, () => {
      posed(k, commando({
        who: 'b', knit: true, rope: null, web: 'glass', at: [-.78, .135, -.66], turn: .3, tip: 1.45, lean: 1.02, look: .55, nod: -.02,
        legs: [{ at: [-.66, .085, -1.5], knee: [1, -.1, 0], toe: [.55, -.12, -1], up: [0, -1, 0] }, { at: [-1.12, .085, -1.4], knee: [-1, -.1, .2], toe: [-.8, -.12, -1], up: [0, -1, 0] }],
        arms: [{ at: [-.265, .44, .035], bar: [-.05, .03, 1], on: [-.34, .03, -.05], r: 2.0 }, { at: [-.6, .205, .24], bar: [-.13, -.2, .97], elbow: [-.8, -.6, .12], r: 1.6 }],
      }))
      k.at(...BOX, () => openCase(k, .3, .2, .11, { m: 'panel', inner: 'metal', lid: 2.2, lidH: .02, th: .008, inside: q => { for (const [z, y] of [[-.024, .18], [.026, .162]]) q.at(0, y, z, () => foldedBelt(q, .275)) } }), [0, .12, 0])
      k.at(-1.04, 0, .14, () => vickersBox(k), [0, -.7, 0]); k.at(.76, .525, -.82, () => bergen(k), [-.12, .3, 0], .01)
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}

// ---------------------------------------------------------------- the men of a machine gun battalion
/** The sign of the 50th (Northumbrian) Division: two red letters T that hold each other, the second lower and to the right, on a black square. The same way round on both sleeves. red, ground: their slots. */
export const fiftiethSign = (k, S, s, { red = 'rubber', ground = 'ink', y = -.44 } = {}) => { const B = sewn(k, S, s, y, { text: true, id: 90 }), bar = (x0, x1, y0, y1) => B.cloth([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], red, { d: .02 }); B.cloth([[-3.2, -3], [3.2, -3], [3.2, 3], [-3.2, 3]], ground); bar(-2.4, 1.5, 1.75, 2.35); bar(-.65, -.05, -1.6, 1.75); bar(-1.35, -.75, .55, 1.1); bar(.05, 2.7, .55, 1.1); bar(.55, 1.15, -2.3, .55) }
/** The belt of brown leather that many wore in place of the web one, with a few badges of other regiments on it as keepsakes. m: leather, metal: buckle and badges. at: where the badges are, as parts of the way around. */
export const leatherBelt = (k, S, { m = 'frame', metal = 'glass', at = [.07, .12, .17, -.09, -.15] } = {}) => { const y = BELT; strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 4.6, { m, h: .5, d: .5, seg: 12 }); lay(k, S, y, 0, () => { k.box(5.4, 5.2, .5, { m: metal, b: .1 }); k.at(0, 0, .3, () => k.box(3.4, 3.4, .4, { m, b: 0 })); k.at(-.6, 0, .55, () => k.box(.5, 3.6, .3, { m: metal, b: 0 })) }, { off: 1.2 }); for (const [i, a] of at.entries()) lay(k, S, y, around(S, y, a), () => k.lathe(i % 2 ? [[1.5, 0], [1.3, .35], [.6, .3], [0, .6]] : [[1.2, 0], [1.2, .3], [0, .5]], { axis: 'z', n: i % 2 ? 6 : 9, m: metal }), { off: 1.05 }) }
/** The waistband of the blouse, for a man without a belt: a broad band of the same serge with a small buckle at the right in front. */
export const waistband = (k, S, { m = 'main', metal = 'metal' } = {}) => { const y = BELT - .02, v = around(S, y, -.09); strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 5.8, { m, h: .5, d: .7, seg: 12 }); lay(k, S, y, v, () => { k.box(3.4, 2.9, .4, { m: metal, b: 0 }); k.at(0, 0, .2, () => k.box(2.2, 1.6, .3, { m, b: 0 })) }, { off: 1.4 }) }
/** Letters in white thread: the light tone of trim, which stands still (glow blinks). */
const pale = (k, fn) => dyed(k, { glow: ['trim', true] }, fn)
/** What a man of a machine gun battalion wears at his gun in summer: battledress with the title of the regiment and the sign of the division on both sleeves, the bare flat helmet, anklets and boots, no webbing but a belt. Give it to posed() with a posture. who, beard, hair, eyes: his face. belt: 'web', 'leather' or null. bottle: the bottle at the right hip. text: the title. tip: how far the helmet sits back. held(k): what he holds before his eyes, in centimetres of the head. */
export const machineGunner = ({ who = 'a', beard = .4, tired = .7, hair = 'frame', eyes = 0, belt = 'web', bottle = false, text = 'CHESHIRE', tip = .06, held, ...posture }) => ({
  coat: blouse({ neck: 'open', badges(k, S, s) { pale(k, () => title(k, S, s, { text, letters: 'glow', w: 8.6 })); fiftiethSign(k, S, s) } }), legsOf: serge({ metal: 'metal' }),
  head(k) { if (k.neck) k.neck = { ...k.neck, at: add(k.neck.at, k.neck.front, .14) }; face(k, { who, hair, beard, tired, look: eyes, id: 70 }); mk2(k, { tilt: tip }); held?.(k) },
  belt(k, S) { if (belt === 'leather') leatherBelt(k, S); if (belt === 'web') { belt37(k, S); braceEnds(k, S) } if (!belt) waistband(k, S); if (bottle) hang(k, S, BELT - .04, around(S, BELT, -.3), () => bottle37(k, { m: 'main' }), { off: 1.2 }) }, ...posture,
})
/** The rangefinder of the machine gunners, with a base of 80 cm and about a metre long, in centimetres: a green tube along X around its middle, thicker at both ends behind rings of rubber, a small window near each end that looks to +Z, two eyepieces behind (-Z), a hood of leather that is thrown over from the eyepieces to the front, two folded handles below, a web strap that hangs down. m: paint, black, leather, web, lens: their slots. */
export const rangefinder = (k, { m = 'panel', black = 'metal', leather = 'frame', web = 'trim', lens = 'ink' } = {}) => {
  k.lathe([[0, -48.6], [4.1, -48.6], [4.1, -40.4], [3.1, -39.6], [3.1, -20], [3.45, -19.8], [3.45, -17.6], [3.1, -17.4], [3.1, 17.4], [3.45, 17.6], [3.45, 19.8], [3.1, 20], [3.1, 39.6], [4.1, 40.4], [4.1, 48.6], [0, 48.6]], { axis: 'x', n: 16, m })
  k.mirror(() => { k.lathe([[4.1, 46.4], [5.2, 46.6], [5.6, 48], [5.2, 49.6], [3.6, 50], [3.4, 49], [0, 49]], { axis: 'x', n: 16, m: black, soft: true }); k.at(43.2, 0, 3.7, () => { k.box(4.4, 3.6, 1.2, { m, b: .2 }); k.at(0, 0, .65, () => k.lathe([[1.3, 0], [0, .1]], { axis: 'z', n: 10, m: lens })) }); k.at(12, -4.1, -.4, () => k.lathe([[0, -4.6], [1.0, -4.4], [1.15, 0], [1.0, 4.4], [0, 4.6]], { axis: 'x', n: 8, m: black })); k.at(16.4, -3.4, -.4, () => k.box(1.6, 2.2, 2.2, { m: black, b: .2 }))
    k.at(3.3, 0, 0, () => k.lathe([[0, -6.8], [1.3, -6.8], [1.7, -6.6], [1.7, -5], [1.2, -4.6], [1.2, -2]].map(([r, z]) => [r, z]), { axis: 'z', n: 10, m: black })) })
  k.lathe([[3.1, -7], [3.7, -6.8], [3.7, 6.8], [3.1, 7]], { axis: 'x', n: 16, m }); k.at(0, 0, -2.3, () => k.box(11, 6, 3.4, { m, b: .6 }))
  // the hood: stiff leather bent around the tube, broad above, its sides curve in to two tabs with studs
  const hood = (p, q, d = 0) => { const s = q * 2 - 1, a = 2.05 - p * 2.75, tab = Math.max(0, p - .8) / .2, w = 7.5 - 2.4 * Math.sin(Math.min(1, p / .8) * PI / 2) ** .8, e = a + tab * .42 * (1 - Math.min(1, Math.abs(Math.abs(s) - .78) / .22)) * -1, R = 4.0 + .25 * Math.max(0, 1 - p * 4) + d; return [s * w, Math.sin(e) * R, Math.cos(e) * R] }
  k.piece = 129; surf(k, (p, q) => hood(p, q, .3), { m: leather, ps: [0, .12, .25, .4, .55, .7, .8, .9, 1], qs: 18, id: 130 }); surf(k, (p, q) => hood(p, q), { m: leather, ps: 6, qs: 8, id: 130, turn: true }); for (const q of [0, 1]) surf(k, (p, r) => hood(p, q, .3 * r), { m: leather, ps: 8, qs: 1, id: 130, turn: q === 1 }); for (const p of [0, 1]) surf(k, (r, q) => hood(p, q, .3 * r), { m: leather, ps: 1, qs: 18, id: 130, turn: p === 1 })
  for (const s of [1, -1]) { const a = hood(.97, .5 + s * .39, .3); k.at(...a, () => k.lathe([[.7, 0], [.5, .35], [0, .45]], { axis: 'z', n: 8, m: black }), [.9, 0, 0]) }
  const L = Array.from({ length: 15 }, (_, i) => { const t = i / 14, x = -33 + 66 * t, q = Math.sin(t * PI); return [[x * (1 - .12 * q), -3.2 - 15 * q ** .75, 1.2 * q], [(t - .5) * 1.6 * -(1 - q), .4, 1]] }); ribbon(k, L, 3.6, .3, { m: web, under: true }); for (const s of [1, -1]) k.at(s * 33, 0, 0, () => k.lathe([[3.15, -1.3], [3.4, -1.2], [3.4, 1.2], [3.15, 1.3]], { axis: 'x', n: 12, m: leather }))
}

// A Vickers of a machine gun battalion near Audrieu, Normandy, June 1944, infantry of the 50th Division: the same gun and tripod as that of the commandos, its water can on the left, the woven belt running in by itself from the box at the right. The gunner kneels upright behind it, sits on his heels and has both hands at the grips; the man who takes the range squats at the left beside the muzzle, the long green tube of the rangefinder before his eyes. Bare flat helmets, battledress without webbing, on both sleeves the title of the regiment and the two red T on black; the gunner has a leather belt with old badges.
models['uk-vickers-mg'] = {
  family: 'uk-vickers', real: true,
  paint: { main: '#72633f', panel: '#545a3b', trim: '#aba27c', frame: '#6b4a30', metal: '#393b3a', rubber: '#a12c22', glow: '#e9e4d4', accent: '#d8a47f', ink: '#15120f', glass: '#c2a052', calm: true },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), W = VICKERS, BOX = [-.44, 0, .16], g = rig.add('main', tur, k => real(k, () => {
      tripodVickers(spare(k)); k.at(0, W.y, 0, () => vickers(k)); waterCan(k, [-.26, 0, .86], W.hose, { m: 'panel', turn: .5, side: -1 })
      clothBelt(k, [W.feed, [-.1, .665, -.055], [-.18, .59, -.045], [-.26, .45, .01], [-.35, .31, .09], [-.42, .24, .13], [BOX[0], .185, BOX[2]]])
      ribbon(k, [[[.05, .668, -.055], [0, 1, 0]], [[.085, .655, -.055], [.5, 1, 0]], [[.105, .58, -.05], [1, .2, 0]], [[.1, .46, -.045], [1, 0, 0]], [[.118, .34, -.04], [1, .1, 0]], [[.13, .2, -.03], [1, .1, 0]]], .046, .006, { m: 'trim' })
    }))
    rig.add('turret', tur, k => real(k, () => posed(k, machineGunner({
      who: 'c', beard: .5, belt: 'leather', at: [0, .25, -1.06], tip: .08, lean: .42, look: .04, nod: .06,
      legs: [{ down: [.3, 1], shin: [-.12, -1] }, { down: [-.3, 1], shin: [.12, -1] }],
      arms: [{ at: W.grip, bar: [0, 1, .05], elbow: [.7, -.72, .05], r: 1.7 }, { at: [-W.grip[0], W.grip[1], W.grip[2]], bar: [0, 1, .05], elbow: [-.7, -.72, .05], r: 1.7 }],
    }))))
    rig.add('body', tur, k => real(k, () => {
      // his hands go where the tube before his eyes is: the head is drawn before the arms
      const inv = k.m.clone().invert(), arms = [{ r: 3.1, elbow: [.35, -1, .1], x: 21 }, { r: 3.1, elbow: [-.35, -1, .1], x: -21 }], EYE = [0, 13.1, 17.4]
      posed(k, machineGunner({
        who: 'a', beard: .3, belt: null, tip: -.12, at: [.82, .31, .06], turn: -.06, lean: .42, look: 0, nod: .02,
        legs: [{ foot: [.96, .54], way: [.3, 1], knee: [.3, 1, .4] }, { foot: [.7, .32], way: [-.15, 1], heel: .85, knee: [-.35, .5, 1] }], arms,
        held(q) { const T = new Matrix4().multiplyMatrices(inv, q.m); for (const a of arms) { a.at = new Vector3(a.x, EYE[1], EYE[2]).multiplyScalar(CM).applyMatrix4(T).toArray(); a.bar = new Vector3(-Math.sign(a.x), 0, 0).transformDirection(T).toArray() } cm(q, () => q.at(...EYE, () => rangefinder(q))) },
      }))
      k.at(...BOX, () => openCase(k, .3, .2, .11, { m: 'panel', inner: 'metal', lid: 2.2, lidH: .02, th: .008, inside: q => { for (const [z, y] of [[-.024, .18], [.026, .162]]) q.at(0, y, z, () => foldedBelt(q, .275)) } }), [0, .25, 0])
      k.at(-.72, 0, -.34, () => vickersBox(k), [0, .5, 0]); k.at(-.86, 0, -.16, () => vickersBox(k), [0, .32, 0])
    }))
    rig.main = { ...g, mouth: [W.muzzle.map(v => v * M)] }
    return { tur }
  },
}
