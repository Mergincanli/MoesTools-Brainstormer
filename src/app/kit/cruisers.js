// Ships of the sky: a long hull with a bow and a stern, a turret on the deck, a bridge behind it, and what holds it all up.
// High in the air they are sky cruisers; close to the ground (base 'hover') they are hover cruisers. Each side has its own shapes.
import { rect, both, inset, scaled, star } from './shape.js'
import { PI, skin, sec, hull, flank, fin, feather, petal, framed, hexagon, nozzle, go, pair, afloat, eave } from './bodies4.js'
import { SHIP } from './parts-gear.js'

export const bodies = {}

/** The joint of a ship. Its height 0 is the shoulder of the hull: as high as that of any hovercraft, or far up in the air. */
const float = (rig, u, h) => (u.base === 'hover' ? afloat(rig, 2.75, .07, 1.6) : afloat(rig, h, .26, .8))
/** Is there a part on this place? Some shapes make room for it. */
const has = (u, at) => !!u.parts?.some(p => p.at === at)
/** The places at the bow, the flanks and the stern. bow, z: where the ship ends in front and behind. k: the size of what hangs on it high in the air, where it hangs lower: clear of the gun. */
const mounts = (u, root, bow, z, k = .75) => {
  const { sides, drive, rear } = SHIP[u.side], high = u.base !== 'hover', at = ([x, y, z, s]) => ({ node: root, at: [x, y - 2.75, z], scale: high ? s * k : s })
  return { front: { node: root, at: [0, high ? -.95 : -.8, bow], scale: high ? k : .9 }, sides: at(sides), drive: { ...at(drive), low: true }, rear: at([0, rear[0], z, rear[1]]) }
}

bodies['soviet floating-hull'] = (rig, u) => {
  // an ice breaker of the sky: a golden ram, a riveted hull between two bulges, and four iron drums whose coils hold it up
  const root = float(rig, u, 6.6), high = u.base !== 'hover', DX = 3.15, DZ = [3.6, -4.1]
  rig.add('body', root, k => {
    hull(k, [sec(-7.7, [1.7, .5], [2.2, .05, -.6], [1.3, -1.3]), sec(-6.2, [2.1, .55], [2.7, 0, -.85], [1.6, -1.95]), sec(-1.5, [2.25, .55], [2.9, 0, -.9], [1.8, -2.1]), sec(3.4, [2.1, .6], [2.75, .05, -.85], [1.6, -2.1]), sec(5.8, [1.35, .75], [1.9, .25, -.6], [.9, -1.95]), sec(7.5, [.3, .95], [.5, .55, -.2], [.25, -1.4])])
    // the ram: one gold casting from the deck down to the keel. A part on the bow gets a flat iron plate to stand on
    if (has(u, 'front')) {
      fin(k, [[6.5, 1.1], [7.5, 1.1], [7.75, .5], [7.75, -1.4], [7.3, -1.95], [5.2, -2.35], [4.4, -2.3], [4.6, -1.9], [6.6, -1.5], [6.9, .5]], .8, { m: 'trim', b: .14 })
      k.at(0, -.65, 7.1, () => k.at(0, 0, 0, () => { k.plate(both([[1.2, -.75], [1.7, -.3], [1.5, .5], [0, .8]]), .62, { m: 'frame', b: .12 }); k.mirror(() => k.bolts([[1.25, .62, -.3], [1.15, .62, .3]], .13, { m: 'trim' })) }, [PI / 2, 0, 0]))
    } else fin(k, [[6.5, 1.1], [7.5, 1.1], [7.85, .5], [8.05, -.5], [9, -1.1], [8.95, -1.65], [7.6, -2.05], [5.2, -2.35], [4.4, -2.3], [4.6, -1.9], [6.6, -1.5], [7.1, -.4], [6.9, .5]], .8, { m: 'trim', b: .14 })
    // a gold rail along the shoulder
    k.mirror(() => k.tube([[2.2, .02, -7.6], [2.75, .02, -6.2], [2.95, .02, -1.5], [2.8, .06, 3.4], [1.95, .3, 5.8], [.55, .6, 7.45]], .15, { m: 'trim', step: 2, n: 6 }))
    // the bulges between the drums: an iron gallery on each side
    k.mirror(() => {
      const ring = (z, x, t, b) => [[2, t], [x - .45, t], [x, t - .4], [x, b + .55], [x - .7, b], [2, b]].map(([a, y]) => [a, y, z])
      skin(k, [ring(-5, 3.4, -.3, -1.4), ring(-3.6, 4.1, -.05, -1.7), ring(3.2, 4.1, -.05, -1.7), ring(4.7, 3.3, -.3, -1.4)], { hi: (i, j) => j === 1 })
      k.at(4.1, -.85, -.2, () => { for (const [z, m] of [[-1.05, 'panel'], [1.05, 'panel']]) flank(k, 0, [[z - .85, .4], [z + .85, .4], [z + .85, -.3], [z, -.62], [z - .85, -.3]], .16, { m }); k.bolts([[.16, .2, -1.7], [.16, .2, -.4], [.16, .2, .4], [.16, .2, 1.7]], .12, { dir: 'x', m: 'trim' }) })
    })
    // cheek plates and an anchor on the bow
    k.mirror(() => k.at(1.72, -.1, 6.05, () => {
      flank(k, 0, [[-1, .55], [.75, .55], [1, -.1], [.3, -1], [-1, -.75]], .2, { m: 'panel' })
      k.at(.34, 0, -.1, () => { k.box(.2, 1.05, .22, { m: 'metal' }); k.tube([[0, -.1, -.55], [0, -.5, -.36], [0, -.62, 0], [0, -.5, .36], [0, -.1, .55]], .12, { m: 'metal', step: 2, n: 6 }); k.at(0, .56, 0, () => k.lathe([[.1, -.1], [.24, -.1], [.24, .1], [.1, .1]], { axis: 'x', n: 10, m: 'trim' })) })
    }, [0, -.72, .12]))
    // the barbette under the turret
    k.at(0, .5, 1.4, () => { k.lathe([[2.3, 0], [2.3, .5], [2.1, .72], [0, .72]], { n: 22, m: 'panel', hi: [1] }); k.around(10, () => k.at(0, .25, 2.3, () => k.bolts([[-.2, 0, 0], [.2, 0, 0]], .1, { dir: 'z', m: 'trim' }))) })
    // the citadel, and the keep on it: an iron helmet with a slit to look through
    const c = both([[1.5, -6.6], [2.05, -6], [2.05, -3], [1.3, -2.2], [0, -2]])
    k.loft([{ y: .45, p: c }, { y: .8, p: c }, { y: 1.5, p: inset(c, .35) }, { y: 1.6, p: inset(c, .48), hi: true }])
    k.at(0, 1.55, -4.1, () => {
      k.lathe([[1.66, -.05], [1.66, .2], [1.52, .3], [1.52, .85], [1.62, .9], [1.62, 1.02], [1.4, 1.06]], { n: 20, m: 'panel', hi: [1] })
      k.lathe([[1.46, 1], [1.46, 1.75]], { n: 20, m: 'glass' }); k.around(9, () => k.at(0, 1.38, 1.46, () => k.box(.2, .76, .16, { m: 'frame', b: .03 })))
      k.lathe([[1.4, 1.62], [1.78, 1.7], [1.82, 1.86], [1.62, 2.04]], { n: 20, m: 'trim', hi: [2] })
      k.lathe([[1.64, 1.96], [1.6, 2.4], [1.36, 2.96], [.9, 3.36], [.4, 3.56], [0, 3.6]], { n: 20, soft: true })
      fin(k, [[1.55, 2.2], [1.32, 3.2], [.5, 3.86], [-.6, 3.86], [-1.45, 3.05], [-1.62, 2.1], [0, 2.1]], .3, { m: 'trim' })
    })
    // two stacks lean back behind it
    k.mirror(() => k.at(.95, 1.1, -6.3, () => { k.lathe([[.66, 0], [.66, .8], [.54, .92], [.54, 2.3], [.72, 2.42], [.72, 2.95], [.5, 2.95]], { m: 'metal', n: 14, hi: [1, 5] }); k.lathe([[.5, 2.95], [.5, 2.6], [0, 2.6]], { m: 'ink', n: 14 }); k.lathe([[.56, 1.4], [.66, 1.46], [.66, 1.76], [.56, 1.82]], { m: 'trim', n: 14 }) }, [-.3, 0, -.06]))
    // the stern: a grille in an iron frame, and bollards on the bow
    k.at(0, -.35, -7.68, () => k.at(0, 0, 0, () => k.grille(2.2, 1, 5), [-PI / 2, 0, 0]))
    k.mirror(() => k.at(.62, .78, 5.35, () => { k.lathe([[.3, -.1], [.3, .1], [.17, .16], [.17, .4], [.28, .46], [.28, .6], [0, .6]], { n: 10, m: 'metal', hi: [1] }) }))
    if (high) {
      // the look-out below the keel: an iron boat with a glass nose
      hull(k, [sec(-2.6, [.8, -2], [.95, -2.3, -2.6], [.5, -2.8]), sec(-1.6, [1, -2], [1.2, -2.3, -2.8], [.7, -3.2]), sec(1.6, [1, -2], [1.2, -2.3, -2.8], [.7, -3.2]), sec(2.6, [.8, -2], [.95, -2.3, -2.6], [.5, -2.9])], { m: 'frame' })
      k.mirror(() => { for (let i = 0; i < 4; i++) k.at(1.2, -2.55, -1.2 + i * .8, () => k.box(.1, .34, .56, { m: 'glass', b: .03 })) })
    }
  })
  // the drums: a cast lid, gold straps, and a cage of iron bars around the light
  for (const z of DZ) pair(rig, root, k => {
    k.lathe([[0, -1.6], [.85, -1.6], [1.1, -1.4]], { n: 18, m: 'glow' }); k.lathe([[1.27, -1.45], [1.27, -.4]], { n: 22, m: 'glow' })
    k.around(9, () => k.at(0, -.92, 1.28, () => k.box(.3, 1.1, .3, { m: 'frame', b: .06 }))); k.lathe([[1, -1.62], [1.4, -1.62], [1.5, -1.5], [1.5, -1.34], [1.4, -1.24], [1.2, -1.24]], { n: 22, m: 'trim', hi: [3] })
    k.lathe([[1.2, -.42], [1.56, -.3], [1.6, .5], [1.42, .8], [1.05, .94], [0, .96]], { n: 22, hi: [2] })
    k.lathe([[1.58, -.04], [1.69, 0], [1.69, .22], [1.58, .26]], { n: 22, m: 'trim' })
    k.lathe([[.8, .92], [.8, 1.06], [.68, 1.14], [0, 1.14]], { n: 14, m: 'panel', hi: [1] }); k.around(4, () => k.bolts([[0, 1.12, .44]], .14, { m: 'trim' }), PI / 4)
  }, [DX, -.72, z])
  // an engine at the end of each bulge
  pair(rig, root, k => k.at(0, 0, 0, () => { k.lathe([[.5, -1.1], [.82, -.9], [.86, 0]], { axis: 'z', n: 16 }); nozzle(k, .78, { rim: 'trim', len: 1 }) }, [0, PI, 0]), [DX, -.75, -5.6])
  const tur = rig.node(root, [0, 1.24, 1.4])
  rig.add('turret', tur, k => {
    k.lathe([[2.12, -.06], [2.12, .12], [1.98, .2], [1.7, .2]], { n: 22, m: 'trim', hi: [1] })
    const p = both([[1.05, -2.1], [1.75, -1.8], [2.2, -.95], [2.25, .3], [1.95, 1.3], [1.1, 1.95], [0, 2.15]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
    k.loft([{ y: .14, p: s(.86) }, { y: .42, p: s(1) }, { y: .95, p: s(.97, -.02) }, { y: 1.35, p: s(.8, -.1) }, { y: 1.58, p: s(.62, -.16) }, { y: 1.65, p: s(.56, -.18), hi: true }], { soft: true })
    k.at(0, 1.64, -.2, () => k.plate(star(.78), .1, { m: 'trim', b: .03 }))
    k.mirror(() => k.at(1.86, .82, -.5, () => k.bolts([[0, 0, -.5], [0, 0, 0], [0, 0, .5]], .12, { dir: 'x', m: 'trim' }), [0, 0, .35]))
  })
  rig.sockets = {
    main: { node: tur, at: [0, .84, 1.9], scale: .95 }, secondary: { node: tur, at: [1.8, 1.25, -.5], scale: .5 }, coax: { node: tur, at: [-1.3, .72, 1.4], scale: .42 }, roof: { node: tur, at: [0, 1.66, -.3], scale: .8 },
    inside: { node: root, at: [-3.3, -.04, -1.5], scale: .6 }, ...mounts(u, root, 7.7, -7.75),
  }
  return { tur }
}

bodies['allied floating-hull'] = (rig, u) => {
  // three hulls side by side: a long blade with the beak of an eagle, and two short ones that carry the lift lamps in threes
  const root = float(rig, u, 6.4), high = u.base !== 'hover', X = 3.4
  rig.add('body', root, k => {
    hull(k, [sec(-6.9, [1.2, .55], [1.7, .1, -.4], [.9, -1.3]), sec(-3, [1.5, .6], [2.1, .05, -.5], [1, -1.9]), sec(1.5, [1.5, .55], [2.1, .05, -.5], [.9, -2.1]), sec(5, [.9, .65], [1.35, .25, -.35], [.4, -1.7]), sec(7.4, [.25, .85], [.45, .55, .05], [.14, -.6])])
    // the beak. A part on the bow hangs in a bracket under a short one
    if (has(u, 'front')) {
      hull(k, [sec(7.1, [.36, .98], [.6, .62, .05], [.24, -.35]), sec(7.9, [.2, .8], [.4, .5, .05], [.16, -.3]), sec(8.4, [.04, .2], [.1, .05, -.2], [.05, -.55])], { m: 'trim' })
      hull(k, [sec(5, [.5, -.6], [.9, -.8, -1.1], [.5, -1.45]), sec(6.8, [.7, -.3], [1.1, -.45, -.85], [.7, -1.1]), sec(7.5, [.7, -.3], [1.1, -.45, -.85], [.7, -1.1])], { m: 'frame' })
    } else hull(k, [sec(7.1, [.36, .98], [.6, .62, -.02], [.24, -.8]), sec(8.3, [.2, .78], [.4, .45, -.1], [.16, -.95]), sec(9.3, [.04, -.05], [.1, -.25, -.55], [.05, -1.15])], { m: 'trim' })
    k.mirror(() => {
      // an eye on each side of the bow, under a dark brow
      k.at(1.2, -.02, 5.35, () => { k.lathe([[.5, -.2], [.5, .1], [.4, .17]], { axis: 'x', m: 'frame', n: 16, hi: [1] }); k.lathe([[.41, .1], [.22, .22], [0, .26]], { axis: 'x', m: 'trim', n: 14, soft: true }); k.at(.19, .02, .05, () => k.lathe([[.14, 0], [.1, .09], [0, .1]], { axis: 'x', m: 'ink', n: 8 })) }, [0, -.28, -.2])
      k.at(1.12, .5, 5.15, () => k.plate([[-.34, 1.8], [.1, 1], [.42, -.3], [.5, -2.2], [.06, -1.4], [-.3, -.6]], .22, { m: 'frame', b: .06, low: true }), [.05, -.2, -.42])
      // three cuts behind it
      k.one(() => { for (let i = 0; i < 3; i++) k.at(1.92 + i * .06, -.18, 2.9 - i * .5, () => k.box(.1, .5, .16, { m: 'ink', b: 0 }), [.5, -.18, 0]) })
    })
    // the deck that joins the hulls, its back edge cut like feathers
    const d = both([[0, 2.3], [1.9, 1.7], [3.5, -.9], [3.9, -2], [3.9, -5.6], [3.1, -6.6], [2.6, -5.9], [1.9, -6.9], [1.2, -6.2], [0, -6.4]])
    k.at(0, -.2, 0, () => k.plate(d, .46, { m: 'panel', low: true, b: .1 }))
    // three marks on it, like those a pilot looks for
    k.mirror(() => k.one(() => { for (let i = 0; i < 3; i++) k.at(2.75, .26, -1.9 - i * 1.35, () => k.plate([[-.5, -.05], [.45, -.62], [.45, -.24], [-.5, .33]], .07, { m: i === 1 ? 'accent' : 'trim', b: 0 })) }))
    // the bridge: a swept block, a band of glass round its brow, a roof like a visor
    const b = both([[0, -.4], [.85, -.8], [1.4, -1.9], [1.45, -4.6], [.9, -5.5]]), at = (s, dz) => b.map(([x, z]) => [x * s, (z + 3) * s - 3 + dz])
    k.loft([{ y: .45, p: at(1.12, 0) }, { y: 1.5, p: at(.9, -.15) }, { y: 1.62, p: at(.84, -.15), hi: true }], { m: 'panel' })
    k.loft([{ y: 1.55, p: at(.76, -.2) }, { y: 2.2, p: at(.86, -.05) }], { m: 'glass' })
    k.loft([{ y: 2.12, p: at(.9, 0) }, { y: 2.3, p: at(1.02, .12) }, { y: 2.52, p: at(.94, 0) }, { y: 2.6, p: at(.84, -.05), hi: true }], { m: 'main' })
    k.mirror(() => k.at(.55, 2.58, -2.5, () => k.plate([[-.1, 1.2], [.25, .7], [.25, -.9], [-.1, -.4]], .1, { m: 'trim', b: .03 })))
    // the mast: three feathers and a round eye that looks out
    k.at(0, 2.5, -4, () => {
      fin(k, [[.9, 0], [.1, 1.5], [-1, 2.7], [-1.1, 1.6], [-.7, 0]], .4); fin(k, [[-.2, 0], [-.7, 1.1], [-1.8, 2.1], [-1.75, 1], [-1.3, 0]], .3, { m: 'frame' }); fin(k, [[-.9, 0], [-1.3, .7], [-2.4, 1.5], [-2.3, .6], [-1.7, 0]], .22, { m: 'trim' })
      k.at(0, 0, 1.5, () => { k.lathe([[.62, 0], [.62, .22], [.5, .3]], { n: 18, m: 'trim', hi: [1] }); k.lathe([[.52, .25], [.4, .56], [0, .7]], { n: 16, m: 'accent', soft: true }) })
    })
    // the stern: a dark plate with three slots
    k.at(0, -.35, -6.86, () => k.at(0, 0, 0, () => { k.plate(both([[1.25, -.6], [1.4, 0], [.7, .75], [0, .75]]), .16, { m: 'frame' }); for (const x of [-.6, 0, .6]) k.at(x, .16, -.05, () => k.box(.26, .1, .8, { m: 'glow', b: .02 })) }, [-PI / 2, 0, 0]))
    if (high) fin(k, [[4, -1.6], [2.6, -3], [-1.8, -3.2], [-3.4, -1.7]], .5, { m: 'frame', b: .12 })
  })
  // the outer hulls, with three lamps each, and an engine behind
  pair(rig, root, k => k.at(X, -.3, 0, () => {
    hull(k, [sec(-6.6, [.55, .5], [.85, .1, -.6], [.5, -1.2]), sec(-3.4, [.65, .55], [1, .1, -.7], [.55, -1.6]), sec(0, [.5, .5], [.8, .1, -.6], [.35, -1.5]), sec(2.3, [.2, .37], [.33, .14, -.26], [.13, -.8])])
    hull(k, [sec(2.1, [.27, .42], [.42, .15, -.32], [.18, -.9]), sec(3.7, [.05, .26], [.1, .12, -.1], [.04, -.45])], { m: 'trim' })
    flank(k, .74, [[1.1, .02], [-5.6, .02], [-6.1, -.5], [-5.6, -1.05], [0, -1.05]], .14, { m: 'frame' })
    k.at(0, .46, .6, () => k.plate(star(.4), .08, { m: 'accent', b: .02 }), [.06, 0, 0])
    for (let i = 0; i < 3; i++) k.at(.86, -.42, -.55 - i * 1.9, () => {
      k.lathe([[.9, -.3], [.9, .12], [.8, .22]], { axis: 'x', n: 20, m: 'frame', hi: [1] }); k.lathe([[.82, .12], [.82, .3], [.68, .34]], { axis: 'x', n: 20, m: 'trim', hi: [1] }); k.lathe([[.7, .26], [.62, .5], [.36, .7], [0, .76]], { axis: 'x', n: 18, m: 'glow', soft: true })
    }, [0, 0, -.22])
    k.at(0, -.4, -6.4, () => k.at(0, 0, 0, () => { k.loft([{ y: 0, p: rect(1.6, 1.3, .2) }, { y: .8, p: rect(1.4, 1.05, .16) }], { m: 'frame' }); k.at(0, .7, 0, () => { k.plate(rect(1.5, 1.16, .2), .24, { m: 'trim' }); k.at(0, .23, 0, () => k.plate(rect(1.1, .76, .14), .05, { m: 'glow', b: 0 })) }) }, [-PI / 2, 0, 0]))
  }))
  const tur = rig.node(root, [0, .85, 2.1])
  rig.add('turret', tur, k => {
    k.lathe([[1.62, -.5], [1.75, -.3], [1.75, .1], [1.6, .2], [1.2, .2]], { n: 26, m: 'panel', hi: [2] }); k.lathe([[1.76, -.08], [1.84, -.05], [1.84, .06], [1.76, .09]], { n: 26, m: 'trim' })
    const p = both([[.6, 2.3], [1.25, 1.4], [1.75, .1], [1.6, -1], [1.05, -1.9], [.5, -1.5]])
    k.loft([{ y: .2, p: scaled(p, .94) }, { y: .7, p }, { y: 1.2, p: scaled(p, .74, .8, 0, -.12) }, { y: 1.32, p: scaled(p, .67, .73, 0, -.13), hi: true }])
    // two feathers sweep back from each cheek
    k.mirror(() => { for (const [x, y, l, m] of [[1.4, .62, 2, 'frame'], [1.05, .86, 1.7, 'trim']]) k.at(x, y, -.7, () => k.plate(feather(.5, l, 1), .18, { m, b: .05 }), [-.06, PI - .16, 0]); k.at(.46, 1.28, .35, () => k.plate([[-.22, .7], [.22, .35], [.22, -.7], [-.22, -.35]], .12, { m: 'panel' })) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .78, 1.55], scale: .92 }, secondary: { node: tur, at: [1.6, .95, -.2], scale: .48 }, coax: { node: tur, at: [-1.05, .62, 1.5], scale: .4 }, roof: { node: tur, at: [0, 1.3, -.4], scale: .75 },
    inside: { node: root, at: [-2.7, .26, -3.3], scale: .55 }, ...mounts(u, root, 7.45, -7),
  }
  return { tur }
}

bodies['empire floating-hull'] = (rig, u) => {
  // a galley of the sky: bent up at both ends, a row of lit petals along each side for oars, a keep with two roofs, a crest at the stern
  const root = float(rig, u, 6.4), high = u.base !== 'hover'
  rig.add('body', root, k => {
    const S = [sec(-7.8, [.35, 1.7], [.6, 1.45, 1.1], [.3, .8]), sec(-6, [1.1, .95], [1.65, .6, .15], [.8, -.55]), sec(-3.4, [1.6, .55], [2.3, .12, -.4], [1.1, -1.5]), sec(-.4, [1.35, .45], [1.9, .02, -.45], [.9, -1.65]), sec(2.6, [1.6, .5], [2.3, .1, -.4], [1.1, -1.5]), sec(5.8, [1, .6], [1.5, .3, -.1], [.7, -.8]), sec(7.8, [.3, .72], [.5, .55, .2], [.25, 0])]
    hull(k, S, { m: 'frame' })
    // the cream deck
    const top = S.slice(1, -1).map(r => { const [x, y, z] = r[0]; return [[x - .1, y, z], [x - .1, y + .14, z], [x - .22, y + .2, z], [-x + .22, y + .2, z], [-x + .1, y + .14, z], [-x + .1, y, z]] })
    skin(k, top, { hi: (i, j) => j === 1 || j === 3, by: [0, 1, 0] })
    // the keep
    const hex = (r, l) => [[0, l], [r, l * .5], [r, -l * .5], [0, -l], [-r, -l * .5], [-r, l * .5]]
    k.at(0, .6, -3.4, () => {
      k.loft([{ y: 0, p: hex(1.45, 1.75) }, { y: 1.1, p: hex(1.25, 1.55) }], { m: 'frame' })
      k.mirror(() => { k.at(1.36, .55, 0, () => k.box(.12, .6, 1.1, { m: 'main', b: .04 })); k.at(.7, .55, 1.32, () => k.box(.9, .6, .12, { m: 'main', b: .04 }), [0, .55, 0]) })
      k.at(0, .95, 0, () => eave(k, hex(2.3, 2.6), { up: .5, rise: .55, inner: .5, h: .18, rib: .1 }))
      k.loft([{ y: 1.5, p: hex(1.05, 1.25) }, { y: 2.6, p: hex(.95, 1.15) }], { m: 'glass' }); k.around(6, () => k.at(0, 2.05, 1.12, () => k.box(.24, 1.2, .24, { m: 'frame', b: .05 })))
      k.at(0, 2.5, 0, () => eave(k, hex(1.85, 2.1), { up: .5, rise: .7, inner: .32, h: .18, rib: .1 }))
      k.lathe([[.4, 3.2], [.4, 3.4], [.2, 3.5], [.34, 3.8], [.14, 4.1], [0, 4.8]], { n: 6, from: 0, m: 'trim' })
    })
    // the stern post, and a rudder where nothing else hangs
    k.loft([{ y: -1.2, p: both([[.6, -4.6], [.8, -6.5], [.5, -6.9]]) }, { y: -.3, p: both([[1.1, -4.8], [1.2, -6.8], [.9, -7.1]]) }, { y: .75, p: both([[1.1, -4.8], [1.1, -6.8], [.8, -7.1]]) }], { m: 'frame' })
    if (!has(u, 'rear')) k.at(0, .7, -6.9, () => k.at(0, 0, 0, () => framed(k, 1.7, 2.6, .24, .3, .14), [PI / 2 + .5, 0, PI / 2]))
    // the crest: five petals that stand up from the stern like a fan
    k.at(0, 1.35, -7.25, () => k.lathe([[.35, -.6], [.75, 0], [.62, .3], [0, .3]], { n: 6, m: 'panel', hi: [1] }), [-.3, 0, 0])
    k.at(0, 1.5, -7.2, () => { for (const [a, l, m] of [[1.15, 2.4], [-1.15, 2.4], [.6, 3], [-.6, 3], [0, 3.5, 'trim']]) k.at(0, 0, a ? -Math.abs(a) * .12 : .12, () => k.at(0, 0, 0, () => (m ? k.plate(petal(1.5, l, .24), .22, { m, b: .06, low: true }) : framed(k, 1.5, l, .2, .24)), [-PI / 2 - .3, 0, 0]), [0, 0, a]) })
    // the red bud on the bow. A part there gets a six-sided plate instead
    if (has(u, 'front')) k.at(0, -.25, 6.6, () => k.at(0, 0, 0, () => { k.plate(hexagon(1.35, PI / 6), .55, { m: 'panel', b: .1 }); k.at(0, .5, 0, () => k.plate(hexagon(1, PI / 6), .16, { m: 'trim', b: .06 })) }, [PI / 2, 0, 0]))
    else k.at(0, .38, 7.5, () => { for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .3, 0, () => k.plate(petal(1, 1.7, .3), .16, { m: 'trim', b: .05, low: true }), [-.35, 0, 0]), [0, 0, (i + .5) / 5 * PI * 2]); k.lathe([[.45, -.2], [.5, .3], [.3, .8], [0, .95]], { axis: 'z', n: 10, m: 'accent', soft: true }) }, [-.2, 0, 0])
  })
  // the petals. What hangs at the sides takes the place of the middle one, or of three when it is long
  const side = u.parts?.find(p => p.at === 'sides'), gone = !side ? -1 : ['sponson', 'racks', 'drums', 'coil', high && 'tubes'].includes(side.draw) ? 0 : 1
  pair(rig, root, k => { for (let i = 0; i < 5; i++) { if (Math.abs(i - 2) <= gone) continue; const z = 4.5 - i * 2.2, w = 1.85 + (i === 2 ? .1 : 0); k.at(Math.abs(i - 2) === 2 ? 1.6 : 1.8, -.2 + Math.abs(i - 2) * .06, z, () => { framed(k, 1.9, 3 - Math.abs(i - 2) * .25, .2, .26); k.at(0, .24, .7, () => k.plate(both([[0, 1.6], [.24, 1], [.12, 0]]), .1, { m: 'glow', b: 0 })) }, [.32, PI / 2 + .2, 0]) } })
  // two lanterns under the keel, each in a cup of petals: short ones near the ground, long ones high in the air
  const H = high ? 1.55 : .5
  for (const z of [3, -3.4]) go(rig, 'down', root, k => {
    k.lathe([[.8, .5], [1.2, 0], [1, -.3]], { n: 6, m: 'frame' }); k.lathe([[.95, -.25], [1.1, -.3 - H * .5], [.95, -.3 - H], [0, -.35 - H]], { n: 6, m: 'glow' })
    k.around(6, () => k.tube([[0, -.2, .98], [0, -.3 - H * .5, 1.14], [0, -.3 - H, .98]], .1, { m: 'frame', step: 2, n: 5 }), PI / 6)
    k.lathe([[.6, -.42 - H], [1.05, -.36 - H], [1.12, -.24 - H], [.95, -.14 - H]], { n: 6, m: 'trim' })
    k.around(6, () => k.at(0, .02, .8, () => framed(k, 1.05, 1.25, .13, .3, .1), [.3, 0, 0]))
  }, [0, -1.5, z])
  const tur = rig.node(root, [0, 1.1, 1.8])
  rig.add('turret', tur, k => {
    const six = (r, l = r) => hexagon(1, PI / 6).map(([x, z]) => [x * r, z * l])
    k.loft([{ y: -.55, p: six(1.75, 1.95) }, { y: -.1, p: six(1.6, 1.8) }], { m: 'panel' }); k.lathe([[1.72, -.12], [1.72, .12], [1.55, .2], [0, .2]], { n: 6, m: 'trim', hi: [1] })
    k.loft([{ y: .2, p: six(1.5, 1.7) }, { y: 1.25, p: six(1.3, 1.5) }], { m: 'frame' })
    k.at(0, 1.15, 0, () => eave(k, six(2.1, 2.3), { up: .45, rise: .55, inner: .45, h: .18, rib: .1 }))
    k.at(0, 1.85, 0, () => k.lathe([[.95, 0], [.95, .12], [.8, .2], [0, .2]], { n: 6, m: 'frame', hi: [1] }))
  })
  rig.sockets = {
    main: { node: tur, at: [0, .75, 1.3], scale: .92 }, secondary: { node: tur, at: [1.4, .8, .2], scale: .48 }, coax: { node: tur, at: [-1, .6, 1.3], scale: .4 }, roof: { node: tur, at: [0, 2.05, 0], scale: .75 },
    inside: { node: root, at: [-1, .7, -.6], scale: .5 }, ...mounts(u, root, 7.2, -7),
  }
  return { tur }
}
