// Soviet men with a rifle, 1941 to 1942: a rifleman of the first summer, a sapper, a man of a penal company and a sniper. Their clothes come from su-dress.js.
import { held, rest } from './de-dress.js'
import { around, BELT, CM, face, gear, hang, lay, patch, pen, roll, sack, soldier, STAND, strap } from './people.js'
import { lerp } from '../../forms.js'
import { acrossBack, belt, breadBag, coatRoll, flask, maskBag, maskBand, mosin, pilotka, riflePouches, sharovary, spade, ssh39, svt40, tunic35 } from './su-dress.js'
import { sewn } from './us-dress.js'

const PI = Math.PI
/** A block, its upper edge at y, its back at z, w wide, h high, d deep, in centimetres. */
const block = (k, x, y, z, w, h, d, m, b = .2, rot) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }), rot)
/** A flat piece h thick: pts [x, y] in the plane of the breast. */
const plate = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])

// ================================================================ the tools of the sapper, in centimetres
/** The large sapper's spade, 110 long, as a gun of soldier(): its middle is the right hand, the blade in its canvas cover behind him (-Z). wood: the shaft, m: the cover, web: its strap. */
const bigSpade = { len: 110, trigger: false, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [.84, -.55, 0], thick: 1.9 }, grip2: null, muzzle: 30, draw(k, { wood = 'trim', m = 'panel', web = 'frame', stud = 'metal' } = {}) {
  k.lathe([[0, -54], [1.75, -54], [1.75, 29], [1.5, 30.6], [0, 31]], { axis: 'z', n: 9, m: wood })
  k.at(0, 0, 0, () => {
    plate(k, [[-10.6, -49], [10.6, -49], [11.6, -52], [11.4, -68], [9.4, -75], [4.8, -79.4], [0, -80.6], [-4.8, -79.4], [-9.4, -75], [-11.4, -68], [-11.6, -52]], -1.5, 3, m, .6)
    for (const z of [1.5, -2.1]) { plate(k, [[-11.2, -56.4], [11.2, -56.4], [11.2, -58.8], [-11.2, -58.8]], z, .6, web, .1); plate(k, [[-1.3, -46.6], [1.3, -46.6], [1.3, -60.4], [-1.3, -60.4]], z + (z > 0 ? .5 : -.3), .5, web, .1) } block(k, 0, -55.8, 2.5, 3.6, 3.4, .5, stud, .1)
    for (const s of [1, -1]) block(k, s * 3.4, -44, -1, 5.6, 7, 2, m, .5); block(k, 0, -42.6, -2, 4.2, 6.6, 4, stud, .5)
  }, [PI / 2, 0, 0])
} }
/** A box mine of bare planks (50 long, 20 high, 10 deep), its lid with the overlapping edge outward, carried by a loop of rope: 0 is the hand, the box hangs under it. */
const boxMine = (k, { m = 'trim', rope = 'panel', nail = 'metal' } = {}) => k.at(0, 0, 0, () => {
  const Y = -13; k.at(0, Y - 10, 0, () => k.box(9.4, 19.4, 49, { m, b: .25 })); for (const s of [1, -1]) k.at(s * 5.2, Y - 10, 0, () => k.box(1.3, 20, 50.4, { m, b: .2 }))
  // the lid lies over the outer side and one edge, held by battens
  k.at(6.3, Y - 9.4, 0, () => k.box(1.1, 19, 49, { m, b: .2 })); for (const z of [-17, 17]) { k.at(7.1, Y - 9.6, z, () => k.box(.9, 18.4, 5, { m, b: .15 })); for (const y of [-3, -16]) for (const e of [-1.2, 1.2]) k.at(7.55, Y + y, z + e, () => k.lathe([[.42, 0], [.3, .25], [0, .3]], { axis: 'x', n: 5, m: nail })) }
  k.one(() => { for (const s of [1, -1]) k.tube([[s * 5.95, Y - 6.6, -24.8], [s * 5.95, Y - 6.8, 24.8]], .1, { m: 'ink', n: 3, step: 1 }) })
  k.tube([[0, Y - .6, -14], [0, Y + 3.4, -12.6], [0, -2.4, -6.4], [0, .1, -3], [0, .1, 3], [0, -2.4, 6.4], [0, Y + 3.4, 12.6], [0, Y - .6, 14]], .75, { m: rope, n: 6, step: 3 }); for (const z of [-14, 14]) k.at(0, Y, z, () => k.lathe([[0, 1.9], [1.3, 1.5], [1.5, .4], [1.2, -.2]], { axis: 'y', n: 7, m: rope }))
})
/** The sapper's axe on the belt: head in a canvas cover with a strap, handle down. */
const axe = (k, { m = 'panel', wood = 'trim', web = 'frame', stud = 'metal' } = {}) => {
  for (const x of [-3, 4]) block(k, x, 4.4, 0, 2.4, 7, .7, m, .1); plate(k, [[-8.4, .6], [8.8, -.6], [10.4, -3], [10.6, -11], [9, -13.4], [3.4, -10.4], [-8.4, -10]], .4, 3.6, m, .5); plate(k, [[-8.6, -3.4], [10.6, -3.8], [10.6, -6], [-8.6, -5.8]], 3.8, .6, web, .1); block(k, -1.4, -2.8, 4.2, 3, 3.2, .5, stud, .1)
  k.at(-3.6, -9.6, 2.2, () => k.lathe([[1.5, 0], [1.35, -8], [1.5, -22], [1.9, -29], [1.5, -31.6], [0, -32]].reverse(), { axis: 'y', n: 8, m: wood }), [0, 0, 0], [1.15, 1, .8])
}
/** A coil of smooth wire for snares and fuses, tied twice with cord, on a loop at the belt. r: its radius. */
const wireCoil = (k, { m = 'metal', cord = 'panel', r = 9.4 } = {}) => {
  for (const [q, z, e] of [[0, 1.4, 0], [-.9, 2.4, .5], [.7, 2.2, -.4], [.1, 3.3, .3]]) k.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * 2 * PI; return [Math.sin(a) * (r + q) + e, -r - 1.6 + Math.cos(a) * (r + q), z] }), .42, { m, n: 5, step: 1 })
  block(k, 0, 4.6, 0, 1.5, 9, .6, cord, .1); for (const a of [2.2, 4.1]) k.at(Math.sin(a) * r, -r - 1.6 + Math.cos(a) * r, 2.4, () => k.lathe([[2.0, -.8], [2.4, 0], [2.0, .8]], { axis: 'y', n: 8, m: cord }), [0, 0, -a - PI / 2]); block(k, 0, -.4, .4, 1.7, 3.2, 4.2, cord, .3)
}

/** The satchel charge: a canvas bag full of blocks of explosive, tied up with rope, a fuse with its brass lighter out of the flap. 0 is the hand in the loop of its strap, the bag hangs under it. In centimetres. */
const satchelCharge = (k, { m = 'panel', rope = 'trim', web = m, cap = 'frame' } = {}) => {
  const top = -15; k.at(0, top, -5.6, () => sack(k, 27, 23, 11.2, { m, e: 4.4, top: .97, low: .97, n: 14 })); k.at(0, top - .4, 0, () => k.box(26.6, 1.6, 11, { m, b: .5 })); plate(k, [[-13.6, top + .7], [13.6, top + .7], [13.8, top - 7], [12.6, top - 11], [-12.6, top - 11], [-13.8, top - 7]], 5.3, .8, m, .2)
  // two turns of rope across and one around, the knot in front
  for (const x of [-7, 7]) { block(k, x, top + 1.2, 5.3, 1.1, 21.6, .9, rope, .3); block(k, x, top + 1.2, -6.0, 1.1, 21.6, .9, rope, .3); k.at(x, top + .9, 0, () => k.box(1.1, .9, 11.6, { m: rope, b: .3 })) } for (const z of [5.2, -6.0]) block(k, 0, top - 12, z, 26.4, 1.1, .9, rope, .3); for (const s of [1, -1]) k.at(s * 13.2, top - 12.5, 0, () => k.box(.9, 1.1, 11.6, { m: rope, b: .3 })); k.at(7, top - 12.6, 6.4, () => k.lathe([[0, -1.4], [1.5, -.6], [1.5, .6], [0, 1.4]], { axis: 'x', n: 7, m: rope }))
  k.tube([[-12.4, top - 3, 0], [-12.6, top + 2, 0], [-8, top + 9, 0], [-3, -1, 0], [0, .1, 0], [3, -1, 0], [8, top + 9, 0], [12.6, top + 2, 0], [12.4, top - 3, 0]].map(([x, y, z]) => [x, y, z]), 1.15, { m: web, n: 6, step: 3 })
  k.tube([[1.5, top, 5.4], [2.4, top + 3.6, 7.4], [6.4, top + 4.4, 9.4], [9.4, top + 1, 9.6], [9.6, top - 3, 8.6]], .5, { m: 'metal', n: 5, step: 3 }); k.at(9.6, top - 2.8, 8.6, () => k.lathe([[.8, 0], [.8, -4.6], [.5, -5], [.5, -6.2], [0, -6.4]].reverse(), { axis: 'y', n: 7, m: cap }))
}
/** A piece of rope for a belt, twice around and knotted in front, its ends hanging. */
const ropeBelt = (k, S, { m = 'trim' } = {}) => {
  for (const [y, d] of [[BELT + .035, .2], [BELT - .035, .35]]) strap(k, S, Array.from({ length: 13 }, (_, i) => [y + .012 * Math.sin(i * 2.4), -PI + i / 12 * 2 * PI]), 1.25, { m, h: 1.2, d, seg: 3 })
  lay(k, S, BELT, -.16, () => { k.at(0, .2, .9, () => k.lathe([[0, -1.9], [1.5, -1], [1.6, 1], [0, 1.9]], { axis: 'x', n: 7, m })); k.tube([[-.4, -.6, 1.2], [-1.4, -5, 1.4], [-1.0, -10.6, .9]], .62, { m, n: 5, step: 3 }); k.tube([[.6, -.6, 1.1], [1.5, -3.8, 1.3], [2.4, -7.4, .9]], .62, { m, n: 5, step: 3 }); for (const [x, y] of [[-1.0, -10.8], [2.5, -7.6]]) k.at(x, y, .9, () => k.lathe([[0, -1.6], [.95, -1.4], [.7, 0]], { axis: 'y', n: 6, m })) })
}
/** A patch sewn on by hand, with its stitches. pts: corners [y, v] */
const sewnPatch = (k, S, pts, m, { id } = {}) => { patch(k, S, pts, m, { d: .026, id, size: .2 }); const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = 5; for (let j = 0; j < n; j++) { const t = (j + .5) / n, a = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], w = e => a.map((x, u) => lerp(c[u], x, e)); pen(k, S, [w(.93), w(1.09)], .014, { even: true, d: .034, seg: 1 }) } }) }

/** The badge of a good sniper (from May 1942) on the right breast: a golden shield, on it a red round in a white ring; its signs are too small to show and are left out. */
const sniperBadge = (k, S, { gold = 'rubber', red = 'trim', white = 'glass', y = 1.74, v = -.52 } = {}) => {
  const B = sewn(k, S, y, v, { id: 93 }), ring = r => Array.from({ length: 14 }, (_, i) => { const t = i / 14 * 2 * PI; return [Math.sin(t) * r, .5 + Math.cos(t) * r] })
  B.area([[0, 3], [1.9, 2.3], [2.05, .4], [1.5, -1.6], [0, -2.9], [-1.5, -1.6], [-2.05, .4], [-1.9, 2.3]], gold, .25, { size: 1.2 }); B.area(ring(1.5), white, .36, { size: 1.2 }); B.area(ring(1.0), red, .46, { size: 1.2 }); B.area([[-.9, -1.1], [.9, -1.1], [0, -2.2]], red, .36, { size: 1.2 })
}

/** @type {Record<string, any>} */
export const models = {}

// A conscript of a rifle division, July 1941, at bayonet drill before his train leaves for the front: side cap with the red star, tunic of 1935 with raspberry tabs, puttees and ankle boots, two leather pouches, the gas mask at his left side, his coat rolled over the left shoulder. The spike is fixed, as it always was, and he holds the rifle forward with both hands.
models['su-inf-rifleman-1941'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#978a5f', panel: '#6f6b48', trim: '#86142a', frame: '#5f3b27', metal: '#34322e', rubber: '#766a58', glow: '#7d1229', accent: '#d8a581', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.21, .52, .8], rot: [-.22, .34, .01], right: [-1.4, -1.6, -1], left: [.8, -.7, -.3] }, bones: { hip: [.54, 4.92], waist: 5.82, foot: [.8, 1.5, -1.25], bow: .2, chest: .55 }, look: .16,
    gun: held(mosin, { bar: [-.08, .78, .62], back: [-.99, -.11, 0] }, { back: [-.37, -.93, 0] }), gunOptions: { bayonet: true, sag: 11, strap: 'panel' }, coat: tunic35({ arm: 'trim', step: [.16, -.06] }), legs: sharovary({ wear: 'puttees', wrap: 'panel' }),
    head(k) { face(k, { who: 'c', beard: .6 }); pilotka(k, { star: 'trim' }) },
    belt(k, S) { belt(k, S); riflePouches(k, S); maskBag(k, S); flask(k, S, { at: -.4 }); spade(k, S, { at: -.27 }); breadBag(k, S, { at: .46 }) },
    chest(k, S) { maskBand(k, S); coatRoll(k, S, { m: 'rubber', r: 6.8 }) },
  }),
}
// A sapper of a rifle division in the retreat to the Dnieper, August 1941: helmet of 1939, tunic of 1935 with the black tabs of the engineers, edged with blue, puttees. He goes to lay mines on a road: the large spade in its cover over the right shoulder, a box mine of bare planks at its rope in the left hand, axe and wire on the belt, the rifle across his back.
models['su-inf-engineer-rifle'] = {
  family: 'su-engineers', real: true,
  paint: { main: '#928659', panel: '#6b6a49', trim: '#b48f5e', frame: '#5f3b27', metal: '#34322e', rubber: '#48503a', glow: '#7d1229', accent: '#d4a07b', ink: '#15120f', glass: '#27407c' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.98, 1.03, 1.25], rot: [.81, -.02, 0], right: [-.6, -1.46, -.6], free: true }, bones: { ...STAND, foot: [.66, .8, -.75], bow: .08, chest: .16 }, look: .14,
    gun: bigSpade, left: { at: [1.52, -1.25, .4], rot: [0, 0, 0], draw: k => k.at(0, 0, 0, () => boxMine(k), [0, 0, 0], CM), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .05, 0], pole: [.5, -.4, -1] }, swing: .02 },
    coat: tunic35({ arm: 'metal', edge: 'glass', liner: null }), legs: sharovary({ wear: 'puttees', wrap: 'panel' }),
    head(k) { face(k, { who: 'b', beard: .7 }); ssh39(k, { web: 'panel' }) },
    belt(k, S) { belt(k, S); riflePouches(k, S); rest(k, S, BELT, around(S, BELT, -.25), () => axe(k), { w: 18, h: 14, off: .4 }); rest(k, S, BELT, around(S, BELT, .4), () => wireCoil(k), { w: 18, h: 20, off: .4 }) },
    back(k, S) { acrossBack(k, S, mosin, { m: 'panel' }) },
  }),
}
// A man of a penal company before Stalingrad, September 1942, weeks after the order that made these companies: shorn and bareheaded, a worn-out tunic with bare places where the tabs were, a rope for a belt, breeches mended with other cloth, puttees. He runs forward, the SVT-40 in the right hand at its balance, a satchel charge ready in the left.
models['su-inf-penal-svt40'] = {
  family: 'su-riflemen', real: true,
  paint: { main: '#a3976f', panel: '#77704f', trim: '#a08a5e', frame: '#5f3b27', metal: '#36332f', rubber: '#5a4736', glow: '#7d1229', accent: '#cf9b76', ink: '#15120f', glass: '#bfae80' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-1.42, -.93, .62], rot: [-.24, .09, 0], right: [-.55, -.75, -.45], free: true }, bones: { hip: [.54, 5], waist: 5.9, foot: [.7, 1.5, -1.35], bow: .26, chest: .42 }, look: .1,
    gun: { ...svt40, trigger: false, grip: { at: [0, -3.6, 24], bar: [-.18, .08, .98], back: [-.93, -.33, -.15], thick: 2.5 } }, gunOptions: { sag: 11 },
    left: { at: [1.62, -.85, .9], rot: [-.1, .25, 0], draw: k => k.at(0, 0, 0, () => satchelCharge(k), [0, PI / 2, 0], CM), grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, .05, 0], pole: [.5, -.4, -1] }, swing: .04 },
    coat: tunic35({ tabs: 'torn', liner: null, over(k, S) { sewnPatch(k, S, [[1.02, .98], [.98, 1.42], [.62, 1.4], [.66, .96]], 'panel', { id: 65 }) } }),
    legs: (L => ({ ...L, thigh(k, a, s) { const S = L.thigh(k, a, s); if (s > 0) sewnPatch(k, S, [[-.95, -.55], [-.92, .3], [-1.62, .36], [-1.66, -.5]], 'panel'); else sewnPatch(k, S, [[-.62, -.2], [-.66, .5], [-1.2, .44], [-1.16, -.26]], 'panel'); return S } }))(sharovary({ wear: 'puttees', wrap: 'panel' })),
    head(k) { face(k, { who: 'd', beard: .95, bare: true, hair: 'rubber', tired: 1 }) },
    belt(k, S) { ropeBelt(k, S) }, chest() {},
  }),
}
// A sniper of a rifle division in the ruins of Stalingrad, October 1942: side cap, tunic of 1935 with the khaki tabs of the field, high boots, field glasses, the tent cape rolled up at the small of his back to lie on. He stands behind a wall and aims: the eye a hand behind the short telescope, which sits on its mount at the left of the receiver; the bolt handle is long and bent down so that it clears the telescope.
models['su-inf-sniper-mosin'] = {
  family: 'su-snipers', real: true,
  paint: { main: '#8d8259', panel: '#666544', trim: '#86142a', frame: '#5d3926', metal: '#33312d', rubber: '#b1934a', glow: '#7d1229', accent: '#d2a07c', ink: '#15120f', glass: '#e8e2cf' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.65, 1.94, -.23], rot: [0, .06, .04], right: [-.35, .1, 1.33], left: [.98, -1.2, .4] }, bones: { hip: [.54, 5.14], waist: 6.04, foot: [.7, 1.05, -.95], chest: .75, bow: .1, headZ: .6, neck: 2.18 }, look: .04,
    gun: held(mosin, { bar: [-.35, .74, .58], back: [-.83, -.51, .23] }, { back: [-.65, -.75, 0] }), gunOptions: { scope: true, sag: 9, strap: 'panel' },
    coat: tunic35({ tabs: 'field' }), legs: sharovary(),
    head: k => k.at(-.12, 0, 0, () => { face(k, { who: 'a', beard: .4 }); pilotka(k, { star: 'trim' }) }, [.1, 0, .3]),
    belt(k, S) { belt(k, S); riflePouches(k, S); flask(k, S, { at: -.3 }); hang(k, S, BELT + .02, PI, () => k.at(0, -1, 6.2, () => roll(k, 40, 5.4, { m: 'panel', ties: [-.6, .6], tie: 'frame' })), { off: .8 }) },
    chest(k, S) { gear.binoculars(k, S, { y: 1.0, web: 'frame' }); sniperBadge(k, S) },
  }),
}
