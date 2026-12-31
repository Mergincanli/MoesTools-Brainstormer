// German engineers: the pioneer of an assault party with the canvas bags and the pack of 1941. Also their bags, their pack, the long wire cutters and a coil of fuse, for whoever carries them.
import { soldier, trousers, wraps, helmets, guns, grenades, hang, bag, sack, around, cm, BELT } from './people.js'
import { SLUNG, carrySling, held, kit, pale, tiredFace, tunic } from './de-dress.js'

export const models = {}
const PI = Math.PI

/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const flat = (k, pts, z, h, m, b = 0) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A strap of webbing that hangs down over a bag: its steel end below, a wire buckle in it. y: its top, l: how long. */
const tongue = (k, x, y, l, z, { web = 'trim', w = 2.4 } = {}) => {
  flat(k, [[x - w / 2, y - l], [x + w / 2, y - l], [x + w / 2, y], [x - w / 2, y]], z, .5, web)
  pale(k, () => { flat(k, [[x - w / 2 - .1, y - l], [x, y - l - 1.5], [x + w / 2 + .1, y - l], [x + w / 2 + .1, y - l + 1.3], [x - w / 2 - .1, y - l + 1.3]], z, .7, 'metal'); for (const q of [0, 1.7]) flat(k, [[x - w / 2 - .8, y - l * .55 - q], [x + w / 2 + .8, y - l * .55 - q], [x + w / 2 + .8, y - l * .55 - q + .5], [x - w / 2 - .8, y - l * .55 - q + .5]], z + .5, .4, 'metal') })
}

/**
 * The side bag of the pioneers in centimetres, 23 wide, 25 high, 7 deep: worn on the belt instead of the pouches, one on each hip. side: 1 the left one (two straps, two rooms for blocks of explosive), -1 the right one (one strap, a second pocket in front for the gas mask).
 * On its front edge sit four small pockets one above the other, each for one clip of rifle rounds. sticks: so many stick grenades look out of it, the handles up. m: canvas, web: its straps, wood: the handles.
 */
export const pioneerBag = (k, { side = 1, m = 'panel', web = 'trim', sticks = 0, wood = 'frame', head = 'rubber' } = {}) => {
  const f = -side
  for (const x of [-6.6, 6.6]) k.at(x, 1.6, .5, () => k.box(3.6, 8, .7, { m: web, b: 0 }))
  for (let i = 0; i < sticks; i++) k.at(f * (3.4 - i * 4.6), -7.5 - i * 1.4, 3.9 + (i % 2) * .7, () => grenades.stick(k, { m: head, wood }), [.1 - i * .06, 0, PI - f * (.1 - i * .16)])
  k.at(0, -.6, 0, () => {
    bag(k, 23, 25, 7, { m, flap: side > 0 ? .3 : .27, straps: [], e: 7, round: .2, top: .97 })
    if (side > 0) for (const x of [-6, 6]) tongue(k, x, .6, 8.6, 7.7, { web }); else {
      // the pocket for the mask, closed with one strap in the middle
      flat(k, [[-7.5, -23.6], [7.5, -23.6], [8.4, -22.6], [8.4, -10], [-8.4, -10], [-8.4, -22.6]], 6.8, 1.5, m, .3); flat(k, [[-8.6, -12.4], [-6.4, -14.6], [0, -15.4], [6.4, -14.6], [8.6, -12.4], [8.6, -8.4], [-8.6, -8.4]], 7.6, 1.2, m, .25); tongue(k, 0, -9, 7, 8.8, { web })
    }
    for (let i = 0; i < 4; i++) k.at(f * 11.5, -3.6 - i * 5.1, 3.6, () => { k.box(1.9, 5.0, 6.2, { m, b: 0 }); k.at(f * .55, 1.0, 0, () => k.box(1.9, 2.9, 6.5, { m, b: .35 })); pale(k, () => k.at(f * 1.5, .3, 0, () => k.lathe(f > 0 ? [[.85, 0], [.7, .4], [0, .5]] : [[0, -.5], [.7, -.4], [.85, 0]], { axis: 'x', n: 6, m: 'metal' }))) })
  })
}
/** The back pack of the pioneers, 1941: a tall narrow bag, over it a fat lid closed by one long strap (the pot and the shelter sheet lie under it), on its right side two pockets one above the other for smoke pots and a charge. In centimetres from the middle of its upper edge. */
export const pioneerPack = (k, { m = 'panel', web = 'trim', leather = 'metal' } = {}) => {
  k.at(0, -7, 0, () => sack(k, 23, 37, 11, { m, e: 6, top: .98, low: .98 }))
  k.at(0, .6, 0, () => { sack(k, 24.6, 13.6, 14.4, { m, e: 3.4, top: .9, low: .96 }) })
  // the seam down its front and the one across
  flat(k, [[6.6, -43], [7.0, -43], [7.0, -13], [6.6, -13]], 11.2, .15, 'ink'); flat(k, [[-11, -28.4], [6.6, -28.4], [6.6, -28], [-11, -28]], 11.4, .15, 'ink')
  // the long strap, its holes, buckle and end of steel
  flat(k, [[-1.6, -14], [1.6, -14], [1.6, -1], [-1.6, -1]], 14.2, .6, web); for (const y of [-4, -6.6, -9.2]) k.at(0, y, 14.8, () => k.lathe([[.5, 0], [.45, .15], [0, .16]], { axis: 'z', n: 6, m: 'ink' })); k.at(0, -13.2, 11.4, () => k.box(4, 4.6, 1.6, { m: leather, b: .3 })); tongue(k, 0, -13, 6, 12.6, { web, w: 3 })
  for (const [y, h] of [[-9, 15], [-26, 17]]) k.at(11.2, y, 5.6, () => { k.at(1.2, -h / 2, 0, () => k.box(3.4, h, 9.4, { m, b: .8 })); k.at(1.7, -1.8, 0, () => k.box(3.6, 5.4, 9.8, { m, b: .7 })); k.at(3.4, -4.4, 0, () => k.box(.6, 7.4, 2.4, { m: web, b: 0 })); pale(k, () => k.at(3.7, -5.4, 0, () => k.box(.5, 1.6, 3.6, { m: 'metal', b: 0 }))) })
  k.at(-11.6, -33, 5, () => k.box(1, 4, 7, { m: web, b: .2 }))
}
/** The long wire cutters, 64 cm: two blades like a pointed beak, a double joint of steel, two handles wound with pressed paper. In centimetres along Y, the blades below, the hand's place at 0. */
export const wireCutters = (k, { m = 'metal', grip = 'trim', cap = grip, open = .03 } = {}) => {
  for (const s of [1, -1]) k.at(0, 0, s * .35, () => {
    k.at(s * 1.75, -6, 0, () => { k.lathe([[0, 40], [2.0, 40], [2.15, 39.6], [2.15, 35.6], [1.65, 35.4], [1.6, 9.2], [2.0, 9], [2.0, 6.6], [1.6, 6.4], [1.55, 0], [.9, -.2], [0, -.2]].reverse(), { n: 7, m: grip }); k.lathe([[0, -7], [.95, -7], [.95, 0]], { n: 7, m }) }, [0, 0, -s * open])
    // the link between handle and blade, the blade with its long point
    flat(k, [[s * .6, -20], [s * 2.6, -19.4], [s * 3.0, -13], [s * 2.4, -11.4], [s * 1.0, -11.8]].sort((a, b) => 0), -.7, 1.4, m)
    flat(k, [[s * .2, -21.5], [s * 1.6, -19.4], [s * 2.8, -20.4], [s * 3.4, -24], [s * 2.6, -27.6], [s * 2.0, -31], [s * 2.3, -34.4], [s * 1.7, -34.2], [s * .9, -30.6], [s * .3, -26.4]], -.6, 1.2, m)
  })
  for (const [x, y] of [[0, -23.4], [1.8, -20.4], [-1.8, -20.4], [1.9, -13], [-1.9, -13]]) for (const s of [1, -1]) pale(k, () => k.at(x, y, s * 1.0, () => k.lathe(s > 0 ? [[x ? .7 : 1.1, 0], [x ? .6 : 1.0, .5], [0, .6]] : [[0, -.6], [x ? .6 : 1.0, -.5], [x ? .7 : 1.1, 0]], { axis: 'z', n: 7, m })))
}
/** A coil of black fuse, tied in two places: r its radius in centimetres, n strands. It hangs flat on z = 0 from its upper edge. */
export const cableCoil = (k, { m = 'metal', r = 9, n = 3, d = .62, tie = 'trim' } = {}) => {
  k.at(0, -r, 0, () => {
    for (let j = 0; j < n; j++) { const q = r - (j % 3) * 1.15 + (j > 2 ? .4 : 0), z = d + (j % 2) * .7 + (j > 2 ? 1 : 0), P = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * 2 * PI + j; return [Math.sin(a) * q * (1 + .03 * Math.sin(a * 2 + j)), Math.cos(a) * q, z] }); k.tube(P, d, { m, n: 4, step: 1 }) }
    for (const a of [.3, 3.6]) k.at(Math.sin(a) * (r - 1.1), Math.cos(a) * (r - 1.1), 1.1, () => k.box(4.8, 1.6, 2.6, { m: tie, b: .4 }), [0, 0, PI / 2 - a])
  })
}
/** A gun without the sling that hangs below it: for a man who carries it on carrySling(). */
export const unslung = g => ({ ...g, draw(k, o) { g.draw(k, { ...o, strap: null }) } })

// The pioneer of an assault party, Russia, June 1941. Smooth dark helmet, the blouse with a dark green collar, five buttons and pleated pockets, black edges on the shoulder straps, high marching boots. Instead of pouches a canvas bag on each hip, stick grenades with their handles up in the right one; the tall pack behind with a coil of fuse on it; bread bag, bottle and the short spade. The MP 40 hangs from his neck with its stock folded, one hand on it; the other one carries the long wire cutters.
const HUNG = { place: [-.602, .451, 1.4], rot: [.2, .3, .1], right: [-.78, -1.59, -.625], free: true }, UPRIGHT = { hip: [.54, 5.28], waist: 6.18, foot: [.7, .92, -.72], bow: .08, chest: .166 }
const BEFORE = held(guns.mp40, { bar: [-.3, .93, .36], back: [-.784, -.427, .45] })
models['de-inf-pioneer-mp40'] = {
  family: 'de-engineers', real: true,
  paint: { main: '#757a69', panel: '#6c6547', trim: '#a4966c', frame: '#74492c', metal: '#38393c', rubber: '#465149', glow: '#ffffff', accent: '#d8a681', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: HUNG, bones: UPRIGHT, look: -.12,
    left: { at: [1.66, -1.66, .22], rot: [.12, 0, 0], draw: k => cm(k, () => k.at(0, 0, 0, () => wireCutters(k), [-PI / 2, 0, 0])), grip: { at: [0, 0, 0], bar: [-.3, 0, 1], back: [.915, .296, .274], pole: [.2, -.2, -1], thick: 2.6 }, swing: .16 },
    gun: unslung(BEFORE), gunOptions: { shut: true }, coat: tunic({ year: 36, collar: 'rubber', piping: 'metal', tabs: 'main', core: 'rubber', eagle: 'main', eagleOn: 'rubber', bends: [.1, .5] }), legs: trousers({ m: 'main', fat: .02, to: .94, puff: .09, wear: wraps.jackboots({ y: .92 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'c', beard: .7 }); helmets.stahlhelm(k, { raw: false }) },
    ...kit({ ammo: null, tin: false, felt: 'frame', bayonet: false, extra: {
      belt(k, S) { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, s * .165), () => pioneerBag(k, { side: s, sticks: s < 0 ? 2 : 0 }), { off: .9 }) },
      chest: (k, S) => carrySling(k, S, { pose: HUNG, gun: BEFORE, bones: UPRIGHT, over: SLUNG.neck, a: [2.6, -1, 27], b: [2.4, 0, -8], w: 2.6 }),
      back: (k, S) => hang(k, S, 1.86, PI, () => { pioneerPack(k); k.at(-3.4, -21, 11.4, () => cableCoil(k), [0, 0, .1]) }, { off: 1.6 }),
    } }),
  }),
}
