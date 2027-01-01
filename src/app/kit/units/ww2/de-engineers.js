// German engineers: the pioneer of an assault party with the canvas bags and the pack of 1941, and the assault pioneer of 1944 with the StG 44 and an anti-tank mine. Also their bags, their pack, the long wire cutters, a coil of fuse and the mine, for whoever carries them.
import { soldier, trousers, wraps, helmets, guns, grenades, hang, bag, sack, around, cm, flex, BELT, CM } from './people.js'
import { SLUNG, carrySling, chickenWire, held, kit, magPouch, overHelmet, pale, rest, tiredFace, tunic } from './de-dress.js'
import { MARSH } from './de-dress-special.js'
import { coveredHelmet, painted, smockOverBlouse } from './de-panzergrenadiers.js'
import { mp40Shut } from './de-assault-troops.js'
import { fineG43, g43Pouch } from './de-jaeger.js'
import { stencil } from './de-paratroopers.js'
import { overLegs, overThighs, thighsOf } from './su-partisans.js'
import { toned } from './us-dress.js'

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
  // the long strap, its buckle and its end of steel
  flat(k, [[-1.5, -14], [1.5, -14], [1.5, -3.4], [-1.5, -3.4]], 14.2, .6, web); k.at(0, -13.2, 11.4, () => k.box(4, 4.6, 1.6, { m: leather, b: .3 })); tongue(k, 0, -13, 6, 12.6, { web, w: 3 })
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
const BEFORE = held(mp40Shut, { bar: [-.3, .93, .36], back: [-.784, -.427, .45] })
models['de-inf-pioneer-mp40'] = {
  family: 'de-engineers', real: true,
  paint: { main: '#757a69', panel: '#6c6547', trim: '#a4966c', frame: '#74492c', metal: '#38393c', rubber: '#465149', glow: '#ffffff', accent: '#d8a681', ink: '#15120f', glass: '#6a5743' },
  build: (rig, u) => soldier(rig, u, {
    pose: HUNG, bones: UPRIGHT, look: -.12,
    left: { at: [1.66, -1.66, .22], rot: [.12, 0, 0], draw: k => cm(k, () => k.at(0, 0, 0, () => wireCutters(k), [-PI / 2, 0, 0])), grip: { at: [0, 0, 0], bar: [-.3, 0, 1], back: [.915, .296, .274], pole: [.2, -.2, -1], thick: 2.6 }, swing: .16 },
    gun: unslung(BEFORE), gunOptions: { shut: true }, coat: tunic({ year: 36, collar: 'rubber', piping: 'metal', tabs: 'main', core: 'rubber', eagle: 'main', eagleOn: 'rubber', bends: [.1, .5] }), legs: trousers({ m: 'main', fat: .02, to: .94, puff: .09, wear: wraps.jackboots({ y: .92 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'c', beard: .7 }); helmets.stahlhelm(k, { raw: false }) },
    ...kit({ ammo: null, tin: false, felt: 'glass', bayonet: false, extra: {
      belt(k, S) { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, s * .165), () => pioneerBag(k, { side: s, sticks: s < 0 ? 2 : 0 }), { off: .9 }) },
      chest: (k, S) => carrySling(k, S, { pose: HUNG, gun: BEFORE, bones: UPRIGHT, over: SLUNG.neck, a: [2.6, -1, 27], b: [2.4, 0, -8], w: 2.6 }),
      back: (k, S) => hang(k, S, 1.86, PI, () => { pioneerPack(k); k.at(-3.4, -21, 11.4, () => cableCoil(k), [0, 0, .1]) }, { off: 1.6 }),
    } }),
  }),
}

// ---------------------------------------------------------------- the assault pioneer of 1944
/** The anti-tank mine of 1942 (Tellermine 42), 32 cm across, 10 high: a flat steel drum with an upright edge, its face sloping up a little to the pressure plate, half as wide as the mine, with eight shallow pressed ribs; in its middle the plug with six points; a wire handle on its edge. In centimetres: the hand holds the handle at 0 (it runs along X), the mine hangs below, its plate looks along +Z. m: its paint, steel: the handle. */
export const tellerMine = (k, { m = 'trim', steel = m } = {}) => {
  const turn = (p, n = 28) => k.lathe(p, { axis: 'z', n, m })
  k.at(0, -23.4, 0, () => {
    turn([[0, -4.4], [15.4, -4.4], [16.2, -4.1], [16.2, -3.2], [15.8, -2.9], [15.8, 1.3], [15.3, 2], [9.9, 3.1]]); turn([[9.9, 3.1], [9.7, 3.6], [9.1, 3.6], [8.9, 2.9], [8.2, 2.9]]); turn([[8.2, 2.8], [8.1, 4.1], [7.5, 4.6], [3, 5]])
    // the ribs, pressed out of the plate: low ridges that only the light shows
    k.piece -= 1; k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, c = Math.cos(a), q = Math.sin(a), P = (r, e, h) => [q * r + c * e, c * r - q * e, 5.02 - (r - 3) * .09 + h], n = e => { const v = [c * e, -q * e, 1], l = Math.hypot(...v); return v.map(x => x / l) }, A = [P(2.4, -.75, 0), P(2.4, 0, .5), P(2.4, .75, 0)], B = [P(7, -.75, 0), P(7.2, 0, .42), P(7, .75, 0)]; k.quad(A[0], A[1], B[1], B[0], n(-.9), [0, 0, 1]); k.quad(A[1], A[2], B[2], B[1], n(.9), [0, 0, 1]); k.tri(B[0], B[1], B[2], [q * .7, c * .7, .7], [0, 0, 1]) } })
    // the plug: a star with six points around a small dome
    flat(k, Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * PI, q = i % 2 ? 2.15 : 3; return [Math.sin(a) * q, -Math.cos(a) * q] }), 4.9, 1.2, m, .25); k.lathe([[1.5, 6.1], [1.3, 6.6], [.7, 6.9], [0, 7]], { axis: 'z', n: 10, m })
    // the lug of the second fuse on its edge, the eyes of the handle
    k.at(-15.6, -3.4, -1, () => k.box(1.6, 3, 2.6, { m, b: .3 })); for (const q of [-1, 1]) k.at(q * 5.9, 15.2, -1.2, () => k.box(2.2, 2.2, 2.4, { m, b: .3 }))
  })
  k.tube([[-5.9, -7.4, -1.2], [-6.2, -3, -.8], [-5.6, -.5, 0], [-4.4, 0, 0], [4.4, 0, 0], [5.6, -.5, 0], [6.2, -3, -.8], [5.9, -7.4, -1.2]], .42, { m: steel, n: 6, step: 1 })
}

/** The loops that hold leaves on a helmet cover, for the option more of coveredHelmet(): long flat bands, 10 by 1.6 cm, of the same printed cloth, sewn down at their ends and in between. The print of the cover runs on over them, so only their edges and seams are drawn. */
export const leafLoops = (q, H) => {
  const line = (P, w, seg) => overHelmet(q, H, P, w, { m: 'ink', d: .26, seg })
  q.piece = 71; q.one(() => {
    for (const [a, t, tilt] of [[.5, .76, .05], [1.42, .8, -.03], [2.3, .78, .05], [3.5, .8, -.04], [4.4, .77, .05], [5.45, .74, -.06], [1.1, .3, .1], [4.1, .34, -.1]]) {
      const R = 13.2 * Math.max(.35, Math.sin(Math.min(1, t / .62) * PI / 2)), W = 4.6 / R, h = .8 / 24, at = (x, y) => [a + x * W, t + x * tilt + y * h]
      for (const y of [-1, 1]) line([at(-1, y), at(0, y), at(1, y)], y > 0 ? .2 : .13, 2); for (const x of [-1, 1]) line([at(x, -1), at(x, 1)], .13, 1); for (const x of [-.9, -.3, .3, .9]) line([at(x, -.75), at(x, .75)], .06, 1)
    }
  })
}

// The assault pioneer of an armoured pioneer battalion, autumn 1944: the camouflage smock in marsh pattern over the field blouse, whose grey collar lies out over it, the cover of the helmet in the same cloth, field grey trousers over canvas gaiters. Three long pouches for the bent magazines in front at the left, the canvas bag of the pioneers with the gas mask and a charge on the right hip, their tall pack behind with the long wire cutters in the loops at its side, the folding spade. He goes forward in a low step: the StG 44 on its sling, the butt between arm and ribs, the right hand on its grip; in the left one an anti-tank mine by its handle.
const LADEN = { place: [-1.44, .27, .85], rot: [.13, -.07, .06], right: [-.5, -.34, -.8], free: true }, HEAVY = { hip: [.54, 5.05], waist: 5.95, foot: [.72, 1.25, -1.05], bow: .14, chest: .36 }
const LOW = held(guns.stg44, { bar: [-.01, .95, .31], back: [-.92, .27, .29] })
models['de-inf-sturmpioneer-stg44'] = {
  family: 'de-engineers', real: true,
  paint: { main: '#a39b78', panel: '#4f5f3f', trim: '#94835a', frame: '#70432f', metal: '#37383a', rubber: '#6b7063', glow: '#ffffff', accent: '#d6a47f', ink: '#15120f', glass: '#b9a673' },
  build: (rig, u) => soldier(rig, u, {
    pose: LADEN, bones: HEAVY, look: -.1,
    left: { at: [1.92, -1.1, 1.35], rot: [0, -.25, 0], draw: k => cm(k, () => tellerMine(k)), grip: { at: [0, 0, 0], bar: [-.99, -.02, .12], back: [-.1, .69, .72], pole: [.38, -.19, -.9], thick: 1.2 }, swing: .05 },
    gun: unslung(LOW), coat: overKnee(smockOverBlouse({ pat: MARSH, wet: 'panel', lace: 'trim', long: 1.9, fat: .17 }), { from: -.3, to: -1.9, far: .8, x: .7, w: 1.1 }), legs: trousers({ m: 'rubber', fat: .02, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) }),
    head(k) { tiredFace(k, { who: 'b', beard: .9, tired: 1.1, moustache: false }); coveredHelmet(k, { pat: MARSH, more: leafLoops }) },
    ...(K => ({ ...K, belt: (k, S) => painted(k, { glow: ['rubber', .3] }, () => K.belt(k, S)) }))(kit({ ammo: null, bag: false, bottle: false, tin: false, spade: 'folding', spadeAt: .33, bayonet: false, buckle: 'glow', canvas: 'trim', lift: .7, extra: {
      belt(k, S) {
        rest(k, S, BELT, around(S, BELT, .15), () => magPouch(k, { m: 'trim', web: 'metal', of: 'stg44', s: 1 }), { w: 19, h: 24, off: .6, turn: .24 })
        hang(k, S, BELT, around(S, BELT, -.24), () => toned(k, { glow: ['trim', .45] }, () => pioneerBag(k, { side: -1, m: 'trim', web: 'glow' })), { off: .9 })
      },
      chest: (k, S) => carrySling(k, S, { pose: LADEN, gun: LOW, bones: HEAVY, over: [[1.7, -.95], [2.2, -1.25], [2.1, -2.3], [1.5, -2.5]], a: [2.4, -1, 24], b: [2.2, -2, -27], w: 3 }),
      // the web is the khaki of the pack, a little darker
      back: (k, S) => hang(k, S, 2.0, PI, () => toned(k, { glow: ['trim', .45] }, () => { pioneerPack(k, { m: 'trim', web: 'glow' }); k.at(-14.2, -17, 6, () => wireCutters(k, { grip: 'glass', cap: 'metal' }), [0, 0, PI]); for (const y of [-13, -34]) k.at(-13.6, y, 6, () => k.box(7.6, 2.6, 5, { m: 'glow', b: .4 })) }), { off: 1.6 }),
    } })),
  }),
}

// ---------------------------------------------------------------- the assault pioneer with the charge
/**
 * The demolition charge of 3 kg, ready to be thrown: a box of painted zinc, 16.5 wide, 19.5 high and 7.5 thick, its edges pressed over, a wire handle at the upper end, beside it a short end of safety fuse that comes out of its holder and ends in the pull igniter. In centimetres: the hand holds the handle at 0 (it runs along X), the box hangs below. m: its paint, white: the weight painted on both broad sides, paper: the discs over the sockets, fuse, brass: the slots of the fuse and of the igniter.
 */
export const throwCharge = (k, { m = 'glass', white = 'trim', paper = 'trim', fuse = 'metal', brass = 'frame', steel = 'metal' } = {}) => k.at(0, -3.4, 0, () => {
  const box = (x, y, z, w, h, d, slot = m, b = 0) => k.at(x, y, z, () => k.box(w, h, d, { m: slot, b }))
  k.one(() => { k.at(0, -9.75, 0, () => k.box(16.5, 19.5, 7.5, { m, b: .35 })); for (const r of [0, PI]) k.at(0, 0, 0, () => k.at(-5.4, -6.4, 3.8, () => pale(k, () => stencil(k, [[[0, 4.4], [2.8, 4.4], [1.2, 2.6], [2.7, 1.5], [2.5, .2], [0, .1]], [[4.8, 4.6], [4.8, 0]], [[7, 2.9], [5, 1.4], [7.1, 0]], [[10.4, 2.8], [8.5, 2.8], [8.4, .5], [10.2, .5]], [[10.4, 3.1], [10.4, -1.1], [8.5, -1.4]]], { m: white, w: .62 })), [0, 0, 0], .9), [0, r, 0]) })
  for (const s of [1, -1]) box(s * 8.2, -9.75, 0, .5, 19.9, 7.9); box(0, -19.2, 0, 16.9, .6, 7.9); box(0, -.3, 0, 16.9, .6, 7.9); box(0, .1, 0, 8.6, .25, 3.6, 'ink')
  k.tube([[-3.9, 0, 0], [-4.1, 2.4, 0], [-3.4, 3.4, 0], [3.4, 3.4, 0], [4.1, 2.4, 0], [3.9, 0, 0]], .45, { m: steel, n: 6, step: 2 })
  for (const s of [1, -1]) k.at(0, -13.4, s * 3.75, () => k.lathe(s > 0 ? [[1.7, 0], [1.6, .18], [0, .2]] : [[0, -.2], [1.6, -.18], [1.7, 0]], { axis: 'z', n: 12, m: paper }))
  // the holder in the lid, the fuse in one slack turn, the igniter with its torn cord
  k.at(6.3, 0, 0, () => { k.lathe([[1.6, 0], [1.5, .3], [0, .35]], { n: 10, m: paper }); k.lathe([[1, .2], [1, 2.6], [.65, 3.2], [0, 3.3]], { n: 8, m: brass }) })
  k.tube([[6.3, 3, 0], [6.6, 5.2, .5], [9.4, 6.2, 1.2], [11.6, 3.6, 1.6], [10.8, .2, 1.4], [10.4, -2.4, 1]], .42, { m: fuse, n: 5, step: 3 }); k.at(10.3, -5.4, .9, () => { k.lathe([[0, -3], [.7, -3], [.8, -2.6], [.8, 2.8], [.5, 3.2], [0, 3.2]], { n: 8, m: brass }) })
})

/** A long coat C whose skirt the forward thigh pushes out in front, in one soft swell down to its hem, for a man who stands with one foot before the other. s: 1 the left leg, -1 the right one, from, to: where the swell begins and where the hem is, far: how far it is pushed there. */
export const overKnee = (C, { s = 1, from = -.7, to = -2.4, far = .3, x: x0 = .5, w = .62 } = {}) => {
  const soft = t => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c) }
  return { ...C, pelvis(k) { let S; flex(k, ([x, y, z]) => [x, y, z + far * soft((from - y) / (from - to)) * Math.exp(-(((x - s * x0) / w) ** 2)) * soft(z / .5 + .2)], () => { S = C.pelvis(k) }); return S } }
}
/** A coat C whose skirt lies whole over the thighs of a man who takes a long stride, with its pockets and buttons, and what hangs on his belt lies on it there. bones: his. */
export const overStride = (C, bones, o = {}) => { const legs = thighsOf(bones), q = { turn: bones.chest * .5, ...o }; return { ...C, pelvis(k) { const S = overThighs(k, legs, () => C.pelvis(k), q); return Object.assign(overLegs(S, legs, q), { lumps: S.lumps }) } } }

// The pioneer of an infantry division before the bridgehead of Anzio, February 1944: he runs at a strongpoint, bent low, and swings the charge of 3 kg back to throw it, his Gewehr 43 by its balance in the left hand. The helmet under wire mesh, the blouse of 1943 closed against the cold, with black edges on the shoulder straps, wide trousers, canvas gaiters over laced boots.
// The pouch for his magazines left, the one for clips right; bread bag and bottle, the folding spade with the bayonet, the tent cloth rolled behind.
const SWING = { place: [-1.72, -.75, -2.45], rot: [0, -PI / 2, -.6], right: [-.7, .1, -.4], free: true }, RUN = { hip: [.56, 4.75], waist: 5.64, foot: [.72, 1.75, -1.45], bow: .3, chest: .42 }, RIFLE = fineG43()
const CHARGE = { len: 30, trigger: false, grip: { at: [0, 0, 0], bar: [1, 0, 0], thick: 1.1, back: [0, 0, 1] }, muzzle: 0, draw: k => throwCharge(k) }
models['de-inf-sturmpioneer-g43'] = {
  family: 'de-engineers', real: true,
  paint: { main: '#737a69', panel: '#5c6650', trim: '#a39670', frame: '#764a31', metal: '#37383a', rubber: '#686d64', glow: '#ffffff', accent: '#dba883', ink: '#15120f', glass: '#565b4c' },
  build(rig, u) {
    const r = soldier(rig, u, {
      pose: SWING, bones: RUN, look: -.1, gun: CHARGE,
      left: { at: [1.85, -1.35, -.12], rot: [.09, -.04, 0], draw: k => cm(k, () => RIFLE.draw(k, { strap: null })), grip: { at: [0, -1 * CM, 21 * CM], bar: [0, 0, 1], back: [1, -.04, 0], pole: [.76, .23, -.52], thick: 3 }, mouth: [[0, 0, 77 * CM]], swing: .1 },
      coat: overStride(tunic({ year: 43, piping: 'metal', rank: 1, step: [.04, 0], fine: true }), RUN), legs: trousers({ m: 'rubber', fat: .03, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) }),
      head(k) { tiredFace(k, { who: 'a', beard: .6 }); helmets.stahlhelm(k, { m: 'panel', id: 72, dress: (q, H) => chickenWire(q, H, { id: 72, w: .26 }) }) },
      ...kit({ ammo: 'rifle', ammoSides: [-1], tin: false, spade: 'folding', canvas: 'trim', buckle: 'rubber', zelt: 'belt', extra: { belt(k, S) { rest(k, S, BELT, around(S, BELT, .15), () => g43Pouch(k), { w: 21, h: 13, off: .5 }) } } }),
    })
    // the charge is no gun: what fires is the rifle in the other hand
    const [charge, rifle] = r.holds; charge.mouth = undefined; rig.main = rifle; rig.second = undefined; return r
  },
}
