// What bolts onto a unit. Each builder is (k, o) => {} with o = { at, side, barrel, weapons, plan, d }.
// On a plate of the hull ('front', 'rear', 'sides') +Z points outwards; on a deck ('roof', 'inside') +Z is forward. Y is up.
import { rect, oval, both, scaled, star } from './shape.js'

export const parts = {}

const PI = Math.PI
const isRed = f => f === 'soviet' || f === 'sand', isBlue = f => f === 'allied'
const onWall = o => o.at === 'front' || o.at === 'rear' || o.at === 'sides'
/** The one of three that belongs to the side. */
const pick = (f, red, blue, empire) => (isRed(f) ? red : isBlue(f) ? blue : empire)

// ---------------------------------------------------------------- shapes that stand up
/** An outline of [x, y] corners, standing, h thick towards +Z. */
const wall = (k, p, h, o) => k.at(0, 0, 0, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [PI / 2, 0, 0])
/** A side view of [z, y] corners, w wide around x = 0. */
const slice = (k, p, w, o) => k.at(-w / 2, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), w, { low: true, ...o }), [0, 0, -PI / 2])
/** A body through outlines of [x, y] corners, stacked towards +Z: rings = [{ z, p, hi }]. */
const ahead = (k, rings, o) => k.at(0, 0, 0, () => k.loft(rings.map(r => ({ y: r.z, p: r.p.map(([x, y]) => [x, -y]), hi: r.hi })), o), [PI / 2, 0, 0])
/** A ball around 0, 0, 0. */
const ball = (k, r, o = {}) => k.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.sin(a) * r, -Math.cos(a) * r] }), { soft: true, n: 14, ...o })
/** A flat ring that lies around the axis. */
const band = (k, r, h, t, o) => k.lathe([[r - t, -h / 2], [r, -h / 2], [r, h / 2], [r - t, h / 2], [r - t, -h / 2]], { n: 16, ...o })

// ---------------------------------------------------------------- the marks of each side
/** A long hexagon, its points to the left and right. */
const hex = (w, l, c = Math.min(w, l) * .3) => [[w / 2, 0], [w / 2 - c, l / 2], [-w / 2 + c, l / 2], [-w / 2, 0], [-w / 2 + c, -l / 2], [w / 2 - c, -l / 2]]
/** A petal that starts at 0, 0 and points to +z, with a notch in its tip. */
const petal = (w, l) => both([[w * .26, 0], [w * .47, l * .32], [w * .5, l * .62], [w * .3, l], [0, l * .8]])
/** The flower with five petals, lying on y = 0. */
const flower = (k, r, m = 'trim', h = .1) => { k.around(5, () => k.at(0, 0, r * .14, () => k.plate(petal(r * .86, r * .86), h, { m, b: .03 }))); k.lathe([[r * .22, 0], [r * .22, h * 1.2], [0, h * 1.7]], { m: 'accent', n: 5 }) }
/** Three feathers side by side, each one shorter than the last and cut at a slant. They start at z = 0. */
const feathers = (k, w, l, h, o = {}) => { const n = o.n ?? 3, a = w / n; for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * a, 0, 0, () => k.plate([[-a * .46, 0], [a * .46, 0], [a * .46, l * (1 - i * .19) - a * .62], [-a * .46, l * (1 - i * .19)]], h, { b: .04, ...o })) }

/** n petals around the Z axis that start r from it. lean: 0 is an open flower, PI / 2 is a closed bud. */
const cup = (k, n, r, w, l, lean, h = .13, m = () => 'main', from = 0) => { for (let i = 0; i < n; i++) k.at(0, 0, 0, () => k.at(0, r, 0, () => k.plate(petal(w, l), h, { m: m(i), b: .05 }), [lean - PI / 2, 0, 0], [1, -1, 1]), [0, 0, from + i / n * PI * 2]) }

// ---------------------------------------------------------------- what holds a part
const sole = (f, w, l) => pick(f, rect(w, l, .22), [[-w / 2, -l / 2], [w / 2 - .4, -l / 2], [w / 2, -l / 2 + .4], [w / 2, l / 2], [-w / 2 + .4, l / 2], [-w / 2, l / 2 - .4]], hex(w * 1.12, l, .36))
const corners = (f, w, l) => { const a = w / 2 - .2, b = l / 2 - .2, c = isRed(f) ? .02 : 0; return pick(f, [[a - c, b], [-a, b], [a, -b], [-a, -b]], [[a, b], [-a + .22, b], [a - .22, -b], [-a, -b]], [[a - .12, b], [-a + .12, b], [a - .12, -b], [-a + .12, -b]]) }
/** The dark plate under a part on a deck, w wide and l long, .16 high. */
const foot = (k, f, w, l) => { k.plate(sole(f, w, l), .16, { m: 'frame', b: .05 }); k.bolts(corners(f, w, l).map(([x, z]) => [x, .16, z]), .1, { m: isRed(f) ? 'trim' : 'metal' }) }
/** The dark plate behind a part on the hull, w wide and h high, .18 thick, around y. */
const back = (k, f, w, h, y = 0) => k.at(0, y, 0, () => { wall(k, sole(f, w, h), .18, { m: 'frame', b: .05 }); k.bolts(corners(f, w, h).map(([x, v]) => [x, -v, .18]), .1, { dir: 'z', m: isRed(f) ? 'trim' : 'metal' }) })
/** A place to stand for a part that is w wide and l long. Hull: a shelf on two brackets. Deck: a flat foot. along: on the sides the part looks forward. */
function seat(k, o, w, l, fn, { drop = .5, along = false } = {}) {
  const f = o.side
  if (!onWall(o)) { foot(k, f, w, l); k.at(0, .16, 0, fn); return }
  const turn = along && o.at === 'sides', a = turn ? l : w, b = turn ? w : l
  back(k, f, Math.min(a, 3.4), 1.1, -drop - .2)
  k.mirror(() => k.at(a * .32, -drop - .16, 0, () => slice(k, [[.1, 0], [b + .1, 0], [b + .1, -.14], [.1, -.7]], .2, { m: 'frame', b: .04 })))
  k.at(0, -drop - .16, b / 2 + .2, () => k.plate(sole(f, a, b), .16, { m: 'frame', b: .05 }))
  k.at(0, -drop, b / 2 + .2, fn, [0, turn ? -o.d * PI / 2 : 0, 0])
}
/** A part made for the hull: on a deck it leans on a buttress, with its middle h high. lift: how much higher it sits on the hull, for what comes close to the ground. */
function facing(k, o, w, h, fn, lift = 0) {
  if (onWall(o)) return void k.at(0, lift, 0, fn)
  foot(k, o.side, w, 1.7)
  k.mirror(() => k.at(w * .3, .16, 0, () => slice(k, [[-.75, 0], [.5, 0], [.32, h * 1.15], [.05, h * 1.15]], .24, { m: 'frame', b: .05 })))
  k.at(0, h + .1, .2, fn)
}
/** The ring under something that turns, .24 high. */
const ring = (k, f, r) => {
  if (isRed(f)) k.lathe([[r + .1, 0], [r + .1, .12], [r, .24], [r * .6, .24]], { n: 16, m: 'trim', hi: [1] })
  else if (isBlue(f)) { k.lathe([[r + .1, 0], [r + .1, .1], [r - .06, .1], [r - .06, .24], [r * .6, .24]], { n: 20, m: 'frame' }); k.around(3, () => k.at(0, .12, r + .02, () => k.box(.34, .14, .14, { m: 'trim', b: .03 })), PI / 3) }
  else k.lathe([[r + .16, 0], [r + .16, .12], [r + .02, .24], [r * .6, .24]], { n: 6, m: 'frame', hi: [1] })
}
const gun = (k, o, x, y, z, s = .4, rot = [0, 0, 0]) => k.at(x, y, z, () => { const { mouth = [] } = (o.weapons[o.barrel] ?? o.weapons.cannon)(k, o.side); for (const at of mouth) k.mouth(at) }, rot, s)
/** A ram: a thick sleeve and a bright rod between two points in the same x. */
const ram = (k, [x, y, z], [y2, z2], r = .15) => { const a = Math.atan2(y - y2, z2 - z), l = Math.hypot(y2 - y, z2 - z); k.at(x, y, z, () => { k.rod(r, l * .58, { m: 'frame' }); k.at(0, 0, l * .5, () => k.rod(r * .6, l * .5, { m: 'metal', n: 8 })); k.at(0, 0, l * .54, () => k.rod(r * 1.2, .16, { m: 'trim', n: 10 })) }, [a, 0, 0]) }
/** A round lamp that looks to +Z. */
const lamp = (k, r, m = 'frame') => { k.lathe([[0, -r], [r * .7, -r * .8], [r, -r * .1], [r, r * .4], [r * .8, r * .4], [r * .8, r * .25]], { axis: 'z', m, n: 12, hi: [3] }); k.lathe([[r * .8, r * .25], [r * .5, r * .5], [0, r * .6]], { axis: 'z', m: 'glow', n: 12, soft: true }) }

// ---------------------------------------------------------------- guns
/** A second, small turret. */
parts.minitur = (k, o) => {
  const f = o.side
  seat(k, o, 2.5, 2.5, () => {
    ring(k, f, 1.05)
    k.at(0, .2, 0, () => {
      if (isRed(f)) {
        const p = both([[.62, -1.2], [1.08, -.85], [1.24, -.2], [1.12, .5], [.66, 1], [0, 1.12]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
        k.loft([{ y: 0, p: s(.86) }, { y: .26, p: s(1) }, { y: .66, p: s(.95, -.02) }, { y: .98, p: s(.76, -.06) }, { y: 1.06, p: s(.68, -.08), hi: 1 }], { soft: true })
        k.at(-.28, 1.02, -.3, () => { k.lathe([[.46, 0], [.46, .22], [.38, .3], [.3, .3]], { n: 12, m: 'main', hi: [1] }); k.lathe([[.3, .26], [.26, .4], [0, .44]], { n: 10, m: 'panel' }); k.at(0, .14, .44, () => k.box(.34, .14, .14, { m: 'glass', b: .03 })) })
        k.at(.5, .98, .2, () => { k.box(.34, .4, .4, { m: 'frame', foot: true, b: .06 }); k.at(0, .24, .2, () => k.box(.22, .18, .06, { m: 'glass', b: .02 })) })
        k.at(0, .5, -1.16, () => k.box(1.3, .56, .5, { m: 'panel', b: .08 })); k.mirror(() => k.at(.4, .5, -1.42, () => k.box(.14, .24, .08, { m: 'trim', b: .02 })))
        gun(k, o, 0, .5, .92)
      } else if (isBlue(f)) {
        const p = both([[.32, -1.62], [.42, -1.2], [.72, -1.42], [.82, -1], [1.12, -1.16], [1.22, -.3], [1.02, .5], [.5, 1.16]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
        k.loft([{ y: .02, p: s(.8, .05) }, { y: .24, p: s(1) }, { y: .44, p: s(.98) }, { y: .84, p: s(.72, -.1) }, { y: .9, p: s(.66, -.1), hi: 1 }])
        k.at(.3, .9, -.35, () => { k.lathe([[.38, 0], [.38, .12], [.3, .18], [0, .18]], { n: 16, m: 'panel', hi: [1] }); k.at(0, .2, -.1, () => k.box(.36, .1, .12, { m: 'metal', b: .03 })) })
        k.at(-.42, .86, .1, () => { slice(k, [[-.4, 0], [.32, 0], [.32, .34], [.1, .42], [-.4, .2]], .5, { m: 'frame', b: .05 }); k.at(0, .2, .34, () => k.lathe([[.17, 0], [.15, .05], [0, .1]], { axis: 'z', m: 'trim', n: 12 })) })
        gun(k, o, 0, .46, .72)
      } else {
        const p = hex(2.5, 2.2, .66), q = hex(2.1, 1.9, .55)
        k.loft([{ y: 0, p: scaled(p, .82) }, { y: .3, p }, { y: .4, p: scaled(p, .96), hi: 1 }], { m: 'frame' })
        k.loft([{ y: .36, p: q }, { y: .82, p: scaled(q, .74) }, { y: .9, p: scaled(q, .66), hi: 1 }])
        // side plates that curl up, and a tall crest at the back
        k.mirror(() => { for (const a of [.8, 1.95]) k.at(Math.sin(a) * .6, .42, Math.cos(a) * .6 - .1, () => k.plate(petal(1.2, .98), .13, { b: .05 }), [-.3, a, 0]) })
        k.at(0, .4, -.7, () => slice(k, [[.3, 0], [-.5, 0], [-1, 1.5], [-.6, 1.25], [-.1, .7]], .16, { m: 'frame', b: .05 })); k.at(0, 1.3, -1.32, () => ball(k, .17, { m: 'trim', n: 8 }))
        k.at(0, .9, -.05, () => flower(k, .52))
        gun(k, o, 0, .5, .85)
      }
    })
  }, { drop: .7, along: true })
}

/** A gun in a ball, in the plate of the hull. */
parts.bow = (k, o) => facing(k, o, 2.2, 1.1, () => {
  const f = o.side
  if (isRed(f)) {
    const p = both([[1.05, 1.05], [1.3, .7], [1.24, -.3], [.8, -.95], [0, -1.25]])
    wall(k, p, .2, { m: 'frame', b: .06 }); k.bolts([[1, .72, .2], [-1, .72, .2], [.82, -.62, .2], [-.82, -.62, .2]], .12, { dir: 'z', m: 'trim' })
    k.lathe([[.98, .1], [.98, .42], [.86, .78], [.76, .9], [.6, .9]], { axis: 'z', n: 16, hi: [2] })
    k.lathe([[.7, .84], [.76, .9], [.76, 1.02], [.66, 1.08], [.54, 1.02]], { axis: 'z', n: 16, m: 'trim', hi: [2] })
    k.at(0, 0, .86, () => ball(k, .58, { axis: 'z', m: 'panel' })); gun(k, o, 0, 0, 1.3)
  } else if (isBlue(f)) {
    const p = [[1.45, .1], [.95, .82], [-.95, .82], [-1.45, .1], [-.8, -.85], [.8, -.85]]
    wall(k, scaled(p, 1.08), .16, { m: 'frame', b: .05 })
    ahead(k, [{ z: .12, p }, { z: .5, p: scaled(p, .94) }, { z: 1.12, p: scaled(p, .56, .62) }, { z: 1.18, p: scaled(p, .5, .56), hi: 1 }])
    k.at(0, 0, 1.12, () => k.box(1.1, .56, .16, { m: 'ink', b: 0 })); k.at(0, 0, .96, () => ball(k, .42, { axis: 'x', m: 'frame' }))
    k.mirror(() => k.at(1.1, .1, .36, () => k.at(0, 0, 0, () => feathers(k, .9, .95, .12, { m: 'panel' }), [PI / 2, 0, -PI / 2]), [0, .9, 0]))
    k.at(.62, .55, .86, () => k.lathe([[.24, -.3], [.24, .08], [.18, .12], [0, .16]], { axis: 'z', m: 'trim', n: 12, hi: [1] })); gun(k, o, 0, 0, 1.2)
  } else {
    wall(k, hex(2.7, 2.3, .7), .2, { m: 'frame', b: .07 })
    k.at(0, 0, .22, () => cup(k, 5, .4, 1.12, 1.06, .42, .14))
    k.lathe([[.62, .16], [.62, .4], [.5, .52], [.4, .52]], { axis: 'z', n: 10, m: 'frame', hi: [1] }); k.at(0, 0, .5, () => ball(k, .46, { axis: 'z', m: 'trim' })); gun(k, o, 0, 0, .86)
  }
})

/** A small gun in a box of its own. */
parts.coax = (k, o) => {
  const f = o.side, own = o.at === 'coax', s = own ? 1.5 : 1
  const body = () => {
    slice(k, pick(f, [[-.8, -.5], [.6, -.5], [.8, -.2], [.8, .3], [.5, .56], [-.6, .56], [-.8, .3]], [[-1.1, -.1], [-.6, -.5], [.9, -.34], [.9, .2], [.2, .52], [-1.1, .52]], [[-.7, -.4], [.6, -.5], [.95, 0], [.6, .5], [-.7, .4], [-1, 0]]), pick(f, 1.1, .96, .9), { b: .1 })
    k.at(pick(f, .72, .62, .6), -.06, -.1, () => { slice(k, [[-.5, -.4], [.36, -.4], [.36, .34], [-.5, .34]], .36, { m: 'frame', b: .06 }); k.at(.2, .1, -.06, () => k.box(.06, .2, .3, { m: 'trim', b: .02 })) })
    if (isRed(f)) k.bolts([[.36, .56, -.4], [-.36, .56, -.4], [.36, .56, .3], [-.36, .56, .3]], .08, { m: 'trim' })
    else if (isBlue(f)) k.at(-.26, .56, 0, () => k.box(.3, .22, .6, { m: 'panel', b: .06 }))
    else k.at(0, .42, -.1, () => flower(k, .36))
    gun(k, o, 0, .02, .8, .42)
  }
  if (own) k.at(0, 0, 0, body, [0, 0, 0], s)
  else seat(k, o, 1.5, 1.7, () => { k.mirror(() => k.at(.42, 0, 0, () => slice(k, [[-.5, 0], [.5, 0], [.24, .6], [-.24, .6]], .16, { m: 'metal', b: .03 }))); k.at(0, .72, 0, body) }, { along: true })
}

/** A bulge with a gun that looks forward from the side, or outwards from the front. */
parts.sponson = (k, o) => {
  const f = o.side, side = o.at === 'sides', deck = !onWall(o), cz = deck ? 0 : .7
  const half = deck ? [1, -1] : [1]
  const body = () => {
    if (!deck) wall(k, sole(f, 4, 2.2), .16, { m: 'frame', b: .05 })
    for (const s of half) k.at(0, 0, 0, () => {
      if (isRed(f)) {
        const p = [[-1.75, .06], [-1.6, .8], [-1.05, 1.35], [-.2, 1.6], [.75, 1.55], [1.45, 1.05], [1.7, .4], [1.72, .06]], q = (a, b) => p.map(([x, z], i) => [x * a, i === 0 || i === 7 ? z : z * b])
        k.loft([{ y: -1, p: q(.78, .6) }, { y: -.62, p: q(1, 1) }, { y: .42, p: q(1, 1) }, { y: .84, p: q(.86, .84) }, { y: .92, p: q(.8, .76), hi: 1 }], { soft: true })
        k.bolts([[-1.3, .3, 1.16], [-.95, .3, 1.44], [-1.3, -.4, 1.16], [-.95, -.4, 1.44]].map(([x, y, z]) => [x, y, z]), .11, { dir: 'z', m: 'trim' })
      } else if (isBlue(f)) {
        const p = [[-1.9, .06], [-1.2, .9], [.1, 1.35], [1.1, 1.15], [2, .06]], q = (a, b) => p.map(([x, z], i) => [x * a, i === 0 || i === 4 ? z : z * b])
        k.loft([{ y: -.95, p: q(.72, .5) }, { y: -.3, p: q(1, 1) }, { y: .2, p: q(1, 1) }, { y: .78, p: q(.7, .62) }, { y: .84, p: q(.64, .54), hi: 1 }])
        k.at(-.3, .02, 1.3, () => k.at(0, 0, 0, () => feathers(k, 1, 2.1, .16, { m: 'panel' }), [0, -PI / 2, PI / 2]), [0, -.12, 0])
      } else {
        const p = [[-1.6, .06], [-1.1, 1.15], [.9, 1.35], [1.65, .06]], q = (a, b) => p.map(([x, z], i) => [x * a, i === 0 || i === 3 ? z : z * b])
        k.loft([{ y: -.95, p: q(.7, .6) }, { y: -.5, p: q(.98, .94) }, { y: .5, p: q(.8, .72) }])
        k.loft([{ y: .42, p: q(.86, .78) }, { y: .62, p: q(1.14, 1.16) }, { y: .72, p: q(1.1, 1.1), hi: 1 }], { m: 'frame' })
        k.loft([{ y: .7, p: q(.7, .6) }, { y: .96, p: q(.5, .4) }], { m: 'main' }); k.at(-.1, -.12, 1.12, () => k.at(0, 0, 0, () => flower(k, .42), [PI / 2 - .2, 0, 0]))
      }
    }, [0, 0, 0], [1, 1, s])
    // the drum that turns with the gun
    k.at(side || deck ? .75 : 0, 0, cz, () => {
      const n = pick(f, 16, 18, 6), r = pick(f, .78, .7, .84)
      k.lathe([[r, -.7], [r, .96], [r - .1, 1.08], [0, 1.1]], { n, m: 'panel', hi: [1] }); k.lathe([[r * .5, 1.05], [r * .5, 1.2], [0, 1.24]], { n, m: isRed(f) ? 'trim' : 'frame' })
      gun(k, o, 0, .1, r - .1)
    }, [0, side || deck ? PI / 2 : 0, 0])
  }
  if (deck) { foot(k, f, 3, 3.8); k.at(0, 1.1, 0, body, [0, -PI / 2, 0]) } else k.at(0, 0, 0, body, [0, 0, 0], [side ? -o.d : 1, 1, 1])
}

/** A big second turret. */
parts.bigtur = (k, o) => {
  const f = o.side
  seat(k, o, 3.3, 3.3, () => {
    ring(k, f, 1.5)
    k.at(0, .22, 0, () => {
      if (isRed(f)) { // a tall drum with a brim and ears
        k.lathe([[1.42, 0], [1.6, .2], [1.52, 1.1], [1.3, 1.1]], { n: 18, hi: [0] })
        k.lathe([[1.5, 1.04], [1.74, 1.12], [1.74, 1.26], [1.5, 1.42], [.9, 1.56], [0, 1.6]], { n: 18, hi: [2] })
        band(k, 1.64, .2, .1, { m: 'trim', n: 18 }) ; k.at(0, .5, 0, () => band(k, 1.63, .16, .1, { m: 'trim', n: 18 }))
        k.mirror(() => k.at(1.5, .78, -.1, () => { k.lathe([[.34, 0], [.34, .5], [.26, .58], [0, .58]], { axis: 'x', n: 12, m: 'panel', hi: [1] }); k.at(.4, 0, .3, () => k.box(.26, .26, .12, { m: 'glass', b: .03 })) }))
        k.at(-.5, 1.5, -.5, () => { k.lathe([[.52, 0], [.52, .3], [.42, .38], [.3, .38]], { n: 12, hi: [1] }); k.lathe([[.34, .34], [.3, .46], [0, .5]], { n: 10, m: 'panel' }) }); k.at(.62, 1.54, .2, () => { k.plate(star(.5), .1, { m: 'trim', b: .03 }) })
        gun(k, o, 0, .66, 1.24, .56)
      } else if (isBlue(f)) {
        const p = both([[.5, -2.2], [.62, -1.7], [1, -2], [1.12, -1.5], [1.5, -1.75], [1.68, -.4], [1.4, .7], [.72, 1.6]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
        k.loft([{ y: .05, p: s(.8, .1) }, { y: .4, p: s(1) }, { y: .62, p: s(.98) }, { y: 1.18, p: s(.7, -.14) }, { y: 1.26, p: s(.64, -.14), hi: 1 }])
        k.mirror(() => k.at(1.42, .34, .5, () => { slice(k, [[-1.2, .1], [-.8, -.3], [.6, -.3], [.86, 0], [.6, .5], [-1.2, .5]], .7, { m: 'panel', b: .09 }); for (const x of [-.17, .17]) k.at(x, .06, .76, () => k.lathe([[.14, 0], [.14, .1], [0, .1]], { axis: 'z', m: 'ink', n: 10 })) }))
        k.at(-.5, 1.24, -.2, () => { k.lathe([[.4, 0], [.4, .2], [.3, .3]], { n: 14, m: 'frame' }); k.at(0, .46, 0, () => { ball(k, .36, { m: 'panel' }); k.at(0, .04, .24, () => k.lathe([[.22, 0], [.2, .1], [0, .16]], { axis: 'z', m: 'trim', n: 12 })) }) })
        k.at(.5, 1.26, -.4, () => { k.lathe([[.46, 0], [.46, .12], [.36, .18], [0, .18]], { n: 16, m: 'panel', hi: [1] }) }); gun(k, o, 0, .62, 1.05, .52)
      } else { // two roofs, one above the other
        const p = hex(3.3, 2.9, .86)
        k.loft([{ y: 0, p: scaled(p, .84) }, { y: .7, p: scaled(p, .7) }]); k.loft([{ y: .6, p: scaled(p, .74) }, { y: .82, p }, { y: .92, p: scaled(p, .96), hi: 1 }], { m: 'frame' })
        k.loft([{ y: .88, p: scaled(p, .62) }, { y: 1.34, p: scaled(p, .5) }]); k.loft([{ y: 1.28, p: scaled(p, .54) }, { y: 1.46, p: scaled(p, .72) }, { y: 1.54, p: scaled(p, .68), hi: 1 }], { m: 'frame' })
        k.at(0, 1.54, 0, () => { flower(k, .66); k.lathe([[.14, 0], [.1, .6], [.2, .7], [0, 1]], { m: 'trim', n: 6 }) })
        k.mirror(() => k.at(1.2, .3, 0, () => k.plate(petal(1.2, 1), .13, { b: .05 }), [-.6, PI / 2, 0])); gun(k, o, 0, .42, 1.1, .5)
      }
    })
  }, { drop: .9, along: true })
}

/** A rack of rockets. */
parts.rack = (k, o) => {
  const f = o.side
  seat(k, o, 2.4, 2.2, () => {
    k.lathe([[.95, 0], [.95, .16], [.8, .24], [0, .24]], { n: pick(f, 14, 18, 6), m: isRed(f) ? 'trim' : 'metal', hi: [1] })
    k.mirror(() => k.at(pick(f, .9, .8, .74), .2, -.2, () => slice(k, [[-.6, 0], [.6, 0], [.3, .8], [0, .95], [-.3, .8]], .22, { m: 'frame', b: .05 })))
    k.at(0, pick(f, 1.15, 1.1, 1.24), -.1, () => {
      if (isRed(f)) {
        const at = []; for (let i = 0; i < 4; i++) for (const y of [-.3, .3]) at.push([(i - 1.5) * .62, y])
        for (const [x, y] of at) k.at(x, y, -1.3, () => { k.lathe([[.18, 0], [.27, 0], [.27, 2.7], [.21, 2.7]], { axis: 'z', m: 'metal', n: 10 }); k.lathe([[.21, 2.7], [.21, 2.5], [0, 2.5]], { axis: 'z', m: 'ink', n: 10 }); k.lathe([[.17, 2.5], [.16, 2.72], [0, 3]], { axis: 'z', m: 'trim', n: 8 }) })
        for (const z of [-.95, .75]) k.at(0, 0, z, () => wall(k, rect(2.72, 1.42, .2), .3, { m: 'main', b: .07, low: true }))
        k.at(0, .64, -.1, () => k.box(2.1, .16, 1.5, { m: 'panel', b: .05 })); k.bolts([[1.1, .5, 1.05], [-1.1, .5, 1.05], [1.1, -.5, 1.05], [-1.1, -.5, 1.05]], .08, { dir: 'z', m: 'trim' })
      } else if (isBlue(f)) {
        slice(k, [[-1.5, -.2], [-1.1, -.68], [1.3, -.68], [1.5, .68], [-.7, .68], [-1.5, .3]], 1.9, { b: .12 })
        k.at(0, 0, 1.42, () => k.at(0, 0, 0, () => { for (const x of [-.44, .44]) for (const y of [-.3, .3]) k.at(x, y, 0, () => { k.box(.74, .5, .1, { m: 'ink', b: 0 }); k.lathe([[.19, .02], [.17, .16], [0, .4]], { axis: 'z', m: 'accent', n: 8 }) }) }, [-.144, 0, 0]))
        k.mirror(() => k.at(.96, .2, -.9, () => k.at(0, 0, 0, () => feathers(k, .8, 1.5, .1, { m: 'panel' }), [0, 0, -PI / 2])))
        k.at(.46, .72, .74, () => k.box(.5, .12, .8, { m: 'trim', b: .04 })); k.at(-.1, .66, .16, () => feathers(k, 1.3, 1.5, .12, { m: 'panel' }), [0, PI, 0])
      } else {
        const at = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * .56, Math.sin(i * PI / 3) * .56])]
        for (const [x, y] of at) k.at(x, y, -1.2, () => { k.lathe([[.18, 0], [.25, 0], [.25, 2.6], [.2, 2.6]], { axis: 'z', m: 'frame', n: 6 }); k.lathe([[.2, 2.6], [.2, 2.4], [0, 2.4]], { axis: 'z', m: 'ink', n: 6 }); k.lathe([[.17, 2.4], [.17, 2.6], [0, 2.95]], { axis: 'z', m: 'trim', n: 6 }) })
        k.lathe([[.7, -1.05], [.94, -1], [1.04, .7], [.96, .82], [.8, .82]], { axis: 'z', n: 6, hi: [2], from: 0 }); k.lathe([[1.02, -.3], [1.12, -.26], [1.12, .02], [1.02, .06]], { axis: 'z', n: 6, m: 'frame', from: 0 })
      }
    }, [-.3, 0, 0])
  }, { along: true, drop: .6 })
}

/** A gun in a streamlined pod. */
parts.pod = (k, o) => {
  const f = o.side
  seat(k, o, 1.6, 2.2, () => {
    slice(k, [[-.8, 0], [.8, 0], [.5, .7], [-.5, .7]], .5, { m: 'frame', b: .06 })
    k.at(0, 1.2, 0, () => {
      if (isRed(f)) {
        k.lathe([[0, -1.7], [.3, -1.6], [.62, -1.05], [.72, -.4], [.72, .8], [.6, 1.1], [.4, 1.1]], { axis: 'z', n: 14, hi: [4] })
        for (const z of [-.5, .5]) k.at(0, 0, z, () => band(k, .8, .22, .12, { axis: 'z', m: 'trim', n: 14 }))
        k.mirror(() => k.at(.66, .1, -1.1, () => k.at(0, 0, 0, () => k.plate([[0, .5], [.7, -.1], [.7, -.6], [0, -.5]], .14, { m: 'panel', b: .04 }))))
        k.at(0, -.5, -.05, () => k.lathe([[0, -.3], [.46, -.3], [.46, .3], [0, .3]], { axis: 'z', n: 12, m: 'frame' })); gun(k, o, 0, 0, 1.06)
      } else if (isBlue(f)) {
        const p = [[.7, 0], [.44, .52], [-.44, .52], [-.7, 0], [-.36, -.52], [.36, -.52]]
        ahead(k, [{ z: -1.7, p: scaled(p, .5, .5) }, { z: -.6, p }, { z: .5, p: scaled(p, .98) }, { z: 1.16, p: scaled(p, .62, .66) }, { z: 1.2, p: scaled(p, .56, .6), hi: 1 }])
        k.mirror(() => k.at(.56, .05, .2, () => k.at(0, 0, 0, () => feathers(k, .8, 1.5, .12, { m: 'panel' }), [0, PI - .5, -.1]))); k.at(0, .5, -.2, () => slice(k, [[.5, 0], [-1.2, 0], [-1.7, .7], [-1.2, .7]], .14, { m: 'panel', b: .04 }))
        k.at(.36, .36, .7, () => k.lathe([[.2, -.3], [.2, .1], [.14, .16], [0, .18]], { axis: 'z', n: 10, m: 'trim', hi: [1] })); gun(k, o, 0, 0, 1.1)
      } else {
        k.lathe([[0, -1.9], [.3, -1.5], [.6, -.5], [.52, .4], [.66, 1], [.4, 1]], { axis: 'z', n: 6, from: 0 }); k.at(0, 0, .42, () => band(k, .68, .3, .14, { axis: 'z', m: 'frame', n: 6, from: 0 }))
        k.at(0, 0, .62, () => cup(k, 5, .46, .74, .96, 1.02, .12, i => (i ? 'main' : 'trim')))
        k.at(0, .4, -.9, () => slice(k, [[.5, 0], [-.6, -.1], [-1.1, .9], [-.6, .7]], .13, { m: 'frame', b: .04 })); gun(k, o, 0, 0, 1)
      }
    })
  }, { along: true, drop: .7 })
}

// ---------------------------------------------------------------- the front
/** A dozer blade. */
parts.blade = (k, o) => facing(k, o, 3.4, 2.1, () => {
  const f = o.side
  k.mirror(() => {
    k.at(1.75, -.4, 0, () => back(k, f, 1.1, 1.4)); k.at(1.75, 0, 0, () => slice(k, [[.1, -.1], [.95, -.75], [.95, -1.3], [.1, -.8]], .4, { m: 'frame', b: .07 }))
    ram(k, [.8, .1, .12], [.35, 1.05], .19)
  })
  back(k, f, 2, .8, .1)
  if (isRed(f)) {
    slice(k, [[1.52, -1.95], [1.14, -1.35], [1, -.6], [1.07, .1], [1.42, .75], [1.18, .9], [.78, .2], [.7, -.65], [.86, -1.5], [1.25, -2.05]], 6.5, { b: .08 })
    k.mirror(() => {
      k.at(3.3, 0, 0, () => slice(k, [[.55, 1], [1.62, .98], [1.42, .1], [1.36, -.9], [1.86, -2.05], [.75, -2.05]], .3, { m: 'panel', b: .08 }))
      k.bolts([[2.75, .3, 1.16], [2.3, .3, 1.16], [2.75, -.9, 1.06], [2.3, -.9, 1.06]], .12, { dir: 'z', m: 'trim' })
    })
    k.at(0, .92, 1.3, () => { k.box(6.7, .26, .4, { m: 'trim', b: .07 }); k.one(() => { for (const x of [-2.5, -2.25, -.12, .12, 2.25, 2.5]) k.at(x, .01, 0, () => k.box(.07, .27, .42, { m: 'ink', b: 0 })) }) })
    for (let i = 0; i < 6; i++) k.at((i - 2.5) * 1.06, 0, 0, () => slice(k, [[1.2, -1.62], [1.5, -1.6], [2.25, -2.08], [1.3, -2.12]], .62, { m: 'metal', b: .06 }))
    k.at(0, -.42, 1, () => { wall(k, star(.82), .16, { m: 'trim', b: .05 }); k.at(0, 0, .15, () => wall(k, star(.52), .06, { m: 'main', b: 0 })) })
  } else if (isBlue(f)) {
    k.mirror(() => k.at(.2, 0, 1.6, () => {
      // three plates, each one a feather, on a swept beam
      for (let i = 0; i < 3; i++) k.at(i * 1.14, 0, -.06 * i, () => wall(k, [[0, -1.75], [1.08, -1.75], [1.08, .34 + i * .26], [.72, .62 + i * .26], [0, .1 + i * .26]], .22, { b: .07 }), [-.16, 0, 0])
      k.at(1.72, -.62, -.22, () => k.box(3.3, .4, .3, { m: 'frame', b: .06 }))
      k.at(1.74, 0, .02, () => slice(k, [[.3, -1.5], [.52, -1.5], [.95, -2.05], [.2, -2.05]], 3.5, { m: 'trim', b: .05 }))
      k.at(3.5, 0, -.1, () => slice(k, [[-.2, .6], [.24, 1.35], [.4, .4], [.36, -1.2], [.9, -2.08], [-.2, -1.9]], .2, { m: 'panel', b: .06 }))
      k.bolts([[2.95, -1.1, .4], [2.95, -.8, .36]], .1, { dir: 'z' })
    }, [0, .34, 0]))
    slice(k, [[1.1, .3], [1.6, .55], [2.25, -.5], [2.1, -1.2], [2.6, -2.08], [1.2, -2]], .62, { m: 'panel', b: .1 })
  } else {
    // petals side by side like a screen, on one beam
    for (const [i, h, z] of [[-2, 2.3, .9], [2, 2.3, .9], [-1, 2.6, 1.04], [1, 2.6, 1.04], [0, 2.95, 1.18]]) k.at(i * 1.3, -1.75, z - Math.abs(i) * .06, () => {
      k.at(0, 0, -.12, () => wall(k, petal(1.92, h + .16), .12, { m: 'frame', b: .03 })); wall(k, petal(1.66, h), .16, { b: .06 })
    }, [-.1, i * -.1, 0])
    slice(k, [[1, -1.35], [1.35, -1.3], [1.45, -1.8], [1, -1.9]], 6.1, { m: 'frame', b: .07 }); slice(k, [[1.05, -1.72], [1.42, -1.7], [1.85, -2.08], [1.1, -2.08]], 5.8, { m: 'trim', b: .05 })
    k.mirror(() => k.at(3.1, 0, 0, () => slice(k, [[.8, -1.95], [1.9, -2.05], [1.55, -1.2], [1.6, 0], [2.1, 1.1], [1.25, .3], [.95, -.8]], .26, { m: 'frame', b: .07 })))
    k.at(0, -.35, 1.36, () => k.at(0, 0, 0, () => flower(k, .5), [PI / 2 - .1, 0, 0]))
  }
}, .15)

/** Two boards that meet in the middle and push things aside. */
parts.plough = (k, o) => facing(k, o, 3, 2, () => {
  const f = o.side
  back(k, f, 2.6, 1.3, -.2); k.mirror(() => k.at(.7, -.2, 0, () => slice(k, [[.1, .3], [1.6, -.2], [1.6, -.7], [.1, -.4]], .34, { m: 'frame', b: .06 })))
  k.mirror(() => k.at(0, 0, 2.3, () => {
    const l = 3.7, empire = !isRed(f) && !isBlue(f), prof = pick(f, [[.42, -1.95], [.06, -1.2], [.02, -.4], [.34, .45], [.12, .55], [-.26, -.35], [-.2, -1.3], [.14, -2.05]], [[.4, -1.95], [.1, -.6], [.1, .3], [-.16, .3], [-.16, -.7], [.1, -2.05]], [[.45, -1.95], [.06, -1.1], [.06, -.2], [-.2, -.2], [-.22, -1.1], [.1, -2.05]])
    k.at(l / 2, 0, 0, () => slice(k, prof, l, { b: .07, m: empire ? 'frame' : 'main' }))
    k.at(l / 2, 0, 0, () => slice(k, [[.3, -1.7], [.44, -1.72], [.66, -2.08], [.12, -2.08]], l * .98, { m: isRed(f) ? 'metal' : 'trim', b: .04 }))
    if (isRed(f)) { k.at(l / 2, .52, .23, () => k.box(l, .2, .32, { m: 'trim', b: .05 })); for (const x of [.9, 2, 3.1]) k.at(x, 0, 0, () => slice(k, [[.1, -1.2], [.5, -1.6], [1.15, -2.08], [.3, -2.08]], .3, { m: 'frame', b: .05 })); k.bolts([[3.3, 0, .2], [3, 0, .2], [3.3, -.4, .06], [3, -.4, .06]], .11, { dir: 'z', m: 'trim' }) }
    else if (isBlue(f)) for (let i = 0; i < 3; i++) k.at(1 + i * .95, .24, -.02, () => wall(k, [[-.44, -.1], [.44, -.1], [.44, .7 + i * .12], [-.44, .2 + i * .12]], .16, { m: 'panel', b: .05 }))
    else for (let i = 0; i < 3; i++) k.at(.78 + i * 1.14, -1.42, .14, () => { k.at(0, 0, -.06, () => wall(k, petal(1.3, 1.95 + i * .2), .12, { m: 'frame', b: .03 })); k.at(0, .06, .06, () => wall(k, petal(1.06, 1.7 + i * .2), .16, { b: .06 })) }, [-.05, 0, 0])
  }, [0, .72, 0]))
  // the nose where the boards meet
  slice(k, pick(f, [[1.7, .7], [2.35, .72], [2.7, -1], [3.2, -2.08], [2, -2.05]], [[1.6, .75], [2.4, .3], [2.6, -1.1], [3.4, -2.08], [2, -2.05]], [[1.7, .6], [2.1, 1.5], [2.5, .3], [2.6, -1.1], [3.1, -2.08], [2, -2.05]]), .4, { m: pick(f, 'panel', 'trim', 'frame'), b: .09 })
}, .15)

/** A ram that ends in a point. */
parts.prow = (k, o) => facing(k, o, 2.6, 1.3, () => {
  const f = o.side
  if (isRed(f)) back(k, f, 3.3, 2.1, -.2); else if (isBlue(f)) back(k, f, 2.7, 1.6, 0)
  if (isRed(f)) {
    const p = [[1.5, .5], [1.1, .8], [-1.1, .8], [-1.5, .5], [-1.3, -.8], [-.8, -1.15], [.8, -1.15], [1.3, -.8]]
    ahead(k, [{ z: .12, p }, { z: .7, p: scaled(p, .96) }, { z: 1.9, p: scaled(p, .5, .5, 0, -.2) }, { z: 1.96, p: scaled(p, .46, .46, 0, -.2), hi: 1 }])
    k.at(0, -.28, 1.9, () => { k.lathe([[.62, -.1], [.68, 0], [.68, .22], [.5, .34]], { axis: 'z', n: 12, m: 'trim', hi: [2] }); k.lathe([[.5, .3], [.3, .95], [0, 1.4]], { axis: 'z', n: 8, m: 'metal' }) })
    k.at(0, 0, .5, () => wall(k, [[1.62, .6], [1.2, .92], [-1.2, .92], [-1.62, .6], [-1.4, -.9], [-.86, -1.26], [.86, -1.26], [1.4, -.9]], .26, { m: 'trim', b: .06, low: true })); k.bolts([[1.05, .62, 1], [.7, .62, 1], [-1.05, .62, 1], [-.7, .62, 1]], .11, { m: 'trim' })
  } else if (isBlue(f)) {
    // a beak: a long wedge that bends down, with a yellow tip and an eye on each cheek
    const p = [[1.25, .1], [.62, .82], [-.62, .82], [-1.25, .1], [-.7, -.95], [.7, -.95]]
    ahead(k, [{ z: .12, p }, { z: .9, p: scaled(p, .92, .94) }, { z: 2.1, p: scaled(p, .52, .56, 0, -.02) }])
    ahead(k, [{ z: 2, p: scaled(p, .58, .62, 0, 0) }, { z: 2.2, p: scaled(p, .54, .58, 0, -.04) }, { z: 2.9, p: scaled(p, .28, .34, 0, -.34) }, { z: 3.4, p: scaled(p, .05, .06, 0, -.95) }], { m: 'trim' })
    k.mirror(() => {
      k.at(1.02, .3, 1.5, () => k.at(0, 0, 0, () => feathers(k, 1.05, 2.2, .18, { m: 'panel', b: .06 }), [0, PI, PI / 2 + .5]), [0, -.16, 0])
      k.at(.66, .5, 1.42, () => k.box(.16, .2, .6, { m: 'glow', b: .04 }), [.24, -.3, .5])
    })
  } else {
    // a flower around one long red thorn
    const p = oval(.62, .62, 6)
    wall(k, hex(2.7, 2.3, .7), .34, { m: 'frame', b: .08 }); k.at(0, 0, .34, () => cup(k, 5, .5, 1.36, 1.35, .5, .16))
    k.lathe([[.86, .3], [.92, .56], [.72, .78], [.5, .78]], { axis: 'z', n: 6, m: 'frame', hi: [1] })
    ahead(k, [{ z: .6, p }, { z: 1.4, p: scaled(p, .8, .8, 0, .06) }, { z: 2.2, p: scaled(p, .54, .54, 0, .32) }, { z: 2.9, p: scaled(p, .26, .26, 0, .78) }, { z: 3.4, p: scaled(p, .04, .04, 0, 1.3) }], { m: 'trim' })
  }
})

/** A roller of heavy discs that sets off mines. */
parts.roller = (k, o) => facing(k, o, 3, 1.6, () => {
  const f = o.side, n = 4, r = pick(f, .98, .9, 1), z = 2
  back(k, f, 3, .9, 0)
  k.mirror(() => {
    k.at(3.05, 0, 0, () => slice(k, [[.1, .4], [.6, .62], [z + .3, -.7], [z + .1, -1.25], [z - .4, -1.1], [.1, -.1]], .26, { m: 'main', b: .07 })); k.at(3.2, -.98, z, () => k.lathe([[.34, -.02], [.34, .1], [.2, .18], [0, .18]], { axis: 'x', n: pick(f, 12, 14, 6), m: 'trim', hi: [1] }))
    for (let i = 0; i < n; i++) k.at(.38 + i * .68, -.98, z, () => {
      k.lathe([[r * .5, -.24], [r * .94, -.24], [r, -.17], [r, .17], [r * .94, .24], [r * .5, .24]], { axis: 'x', n: pick(f, 16, 16, 6), m: i % 2 ? 'metal' : 'frame', hi: [1, 3], from: i % 2 ? .3 : 0 })
      if (isRed(f)) k.one(() => { for (let j = 0; j < 8; j++) { const a = j / 8 * PI * 2 + i * .4; k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.box(.3, .24, .2, { m: 'metal', b: .03 }), [a, 0, 0]) } })
    })
    k.at(1.5, .5, .75, () => slice(k, pick(f, [[-.5, -.1], [.5, -.1], [1.2, -.36], [1.2, -.12], [.5, .16], [-.5, .16]], [[-.5, -.1], [1, -.2], [1.6, -.5], [.8, .16], [-.5, .16]], [[-.5, -.1], [.6, -.1], [1.3, .3], [.5, .14], [-.5, .14]]), 2.9, { m: 'main', b: .06 }))
  })
  k.at(-2.8, -.98, z, () => k.rod(.24, 5.6, { axis: 'x', m: 'frame' })); k.at(0, .5, .7, () => slice(k, [[-.6, 0], [.4, 0], [.2, .4], [-.6, .4]], .8, { m: isRed(f) ? 'trim' : 'panel', b: .08 }))
}, .15)

/** A shield in front of the unit: a thick plate with a slot, a projector, or a fan. */
parts.shield = (k, o) => facing(k, o, 2.6, 1.8, () => {
  const f = o.side
  back(k, f, 2.8, 1.2, -.2); k.mirror(() => k.at(.9, -.2, 0, () => slice(k, [[.1, .4], [.9, .5], [.9, .1], [.1, -.4]], .26, { m: 'frame', b: .05 })))
  if (isRed(f)) k.at(0, 0, .72, () => {
    const p = both([[0, 1.72], [1.35, 1.52], [2.15, 1.12], [2.12, .1], [1.55, -1], [0, -1.75]])
    wall(k, p, .3, { m: 'trim', b: .09, low: true }); k.at(0, 0, .12, () => wall(k, scaled(p, .87), .34, { b: .1 }))
    k.at(0, .7, .46, () => { k.box(2.1, .56, .22, { m: 'frame', b: .07 }); k.at(0, -.04, .1, () => k.box(1.7, .2, .06, { m: 'ink', b: 0 })); k.at(0, .34, .12, () => slice(k, [[-.1, -.06], [.32, -.14], [.32, -.02], [-.1, .12]], 2.3, { b: .04 })) })
    k.bolts([[1.5, .2, .46], [1.5, -.12, .46], [-1.5, .2, .46], [-1.5, -.12, .46], [.42, -1.06, .46], [-.42, -1.06, .46]], .12, { dir: 'z', m: 'trim' })
  }, [-.1, 0, 0])
  else if (isBlue(f)) k.at(0, 0, .8, () => {
    k.mirror(() => k.at(.55, 0, 0, () => { for (let i = 0; i < 3; i++) {
      const y = .85 - i * .8, l = 2.1 - i * .42
      k.at(0, y, 0, () => { wall(k, [[0, -.34], [l - .5, -.34], [l, .34], [0, .34]], .24, { b: .07 }); k.at(l * .42, 0, .24, () => { k.box(l * .62, .3, .1, { m: 'frame', b: .03 }); k.at(0, 0, .05, () => k.box(l * .54, .15, .06, { m: 'glow', b: .02 })) }) })
    } }, [0, .24, 0]))
    ahead(k, [{ z: -.1, p: [[.75, 1.3], [-.75, 1.3], [-.75, -.7], [0, -1.35], [.75, -.7]] }, { z: .3, p: [[.72, 1.26], [-.72, 1.26], [-.72, -.68], [0, -1.3], [.72, -.68]] }, { z: .4, p: [[.62, 1.16], [-.62, 1.16], [-.62, -.62], [0, -1.18], [.62, -.62]], hi: 1 }], { m: 'panel' })
    k.at(0, .34, .4, () => { k.lathe([[.56, -.05], [.56, .22], [.46, .3], [.4, .3], [.4, .12]], { axis: 'z', n: 18, m: 'trim', hi: [1] }); k.lathe([[.4, .1], [.24, .22], [0, .28]], { axis: 'z', n: 14, m: 'glow', soft: true }) })
  })
  else k.at(0, -1.1, .72, () => {
    for (const [i, z] of [[-2, 0], [2, 0], [-1, .16], [1, .16], [0, .32]]) k.at(0, 0, z, () => { k.at(0, 0, -.12, () => wall(k, petal(1.92, 2.85), .12, { m: 'frame', b: .03 })); k.at(0, .3, 0, () => wall(k, petal(1.55, 2.32), .15, { b: .06 })) }, [-.06, 0, i * -.56])
    k.lathe([[.72, .1], [.78, .3], [.78, .56], [.6, .7], [.5, .7]], { axis: 'z', n: 6, m: 'frame', hi: [2], from: 0 }); k.lathe([[.5, .62], [.3, .8], [0, .86]], { axis: 'z', n: 6, m: 'glow', from: 0 })
  })
})

/** A row of lamps. */
parts.lamps = (k, o) => {
  const f = o.side
  seat(k, o, 3.2, .7, () => k.at(0, onWall(o) ? -.24 : 0, 0, () => {
    k.mirror(() => k.at(1.1, 0, 0, () => slice(k, [[-.3, 0], [.3, 0], [.14, .5], [-.14, .5]], .24, { m: 'frame', b: .04 })))
    if (isRed(f)) {
      k.at(-1.8, .44, -.12, () => k.rod(.13, 3.6, { axis: 'x', m: 'metal' }))
      for (let i = 0; i < 4; i++) k.at((i - 1.5) * .92, .8, .06, () => { lamp(k, .43, 'main'); k.lathe([[.42, .1], [.5, .13], [.5, .27], [.42, .3]], { axis: 'z', m: 'trim', n: 12 }) }, [.08, 0, 0])
    } else if (isBlue(f)) {
      slice(k, [[-.4, .4], [.3, .4], [.36, .62], [-.4, .62]], 3.6, { m: 'frame', b: .05 })
      k.mirror(() => { for (const [x, r] of [[.42, .4], [1.24, .34]]) k.at(x, .96, -(x - .42) * .3, () => { slice(k, [[-.62, .34], [.24, .42], [.24, -.36], [-.1, -.36]], .74, { b: .08 }); k.at(0, .02, .16, () => { k.lathe([[r * .8, 0], [r * .8, .16], [r * .66, .18], [r * .66, .1]], { axis: 'z', m: 'frame', n: 14 }); k.lathe([[r * .66, .08], [r * .3, .16], [0, .18]], { axis: 'z', m: 'glow', n: 14 }) }) }, [0, .12, 0]); k.at(1.86, .62, -.1, () => slice(k, [[.3, -.1], [-.5, -.1], [-.9, .7], [-.1, .5]], .14, { m: 'panel', b: .04 }), [0, .2, 0]) })
    } else {
      slice(k, [[-.2, .42], [.2, .42], [.2, .6], [-.2, .6]], 3.8, { m: 'frame', b: .05 }); k.mirror(() => k.at(1.9, .5, 0, () => k.at(0, 0, 0, () => k.plate([[-.1, .16], [.1, .16], [.7, 0], [.1, -.16], [-.1, -.16]], .16, { m: 'frame', b: .04 }), [0, 0, .5])))
      for (let i = -2; i <= 2; i++) k.at(i * .74, .6, 0, () => { const s = 1.12 - Math.abs(i) * .12; k.at(0, 0, 0, () => { k.lathe([[.2, 0], [.36, .14], [.36, .6], [.24, .72]], { n: 6, m: i ? 'glow' : 'trim' }); k.lathe([[.26, -.02], [.3, .06], [.24, .1]], { n: 6, m: 'frame' }); k.lathe([[.5, .62], [.3, .78], [.12, .94], [0, .96]], { n: 6, m: 'frame' }) }, [0, 0, 0], s) })
    }
  }), { drop: .3 })
}

/** A crane arm with a drum, a cable and something to grab with. */
parts.hook = (k, o) => {
  const f = o.side
  seat(k, o, 1.9, 1.9, () => {
    k.lathe([[.88, 0], [.88, .16], [.76, .26], [0, .26]], { n: pick(f, 14, 18, 6), m: isRed(f) ? 'trim' : 'metal', hi: [1] })
    // the drum with its cable
    k.at(0, .74, -.34, () => { k.mirror(() => k.at(.56, 0, 0, () => k.lathe([[0, 0], [.48, 0], [.48, .12], [0, .16]], { axis: 'x', n: pick(f, 14, 16, 6), m: pick(f, 'main', 'main', 'frame'), hi: [1] }))); k.one(() => { for (let i = 0; i < 5; i++) k.at((i - 2) * .22, 0, 0, () => k.lathe([[.28, -.1], [.36, 0], [.28, .1]], { axis: 'x', n: 12, m: 'metal' })) }) })
    const boom = pick(f, [[-.1, .2], [.45, .2], [1.95, 1.75], [2.2, 2.2], [1.7, 2.3], [.3, 1.05]], [[-.2, .2], [.5, .2], [1.2, 1.3], [2.5, 1.9], [2.1, 2.25], [.7, 1.75]], [[-.1, .2], [.3, .2], [.7, 1.5], [1.5, 2.25], [2.6, 2.2], [1.5, 2.65], [.3, 1.9]])
    k.mirror(() => k.at(.3, 0, 0, () => slice(k, boom, .2, { m: 'main', b: .06 })))
    const [ez, ey] = pick(f, [1.95, 2.02], [2.2, 2.02], [2.1, 2.36])
    slice(k, boom.map(([z, y]) => [z * .92 + .03, y * .92 + .08]), .44, { m: 'frame', b: .03 })
    k.at(0, ey, ez, () => { k.lathe([[0, -.13], [.3, -.13], [.2, 0], [.3, .13], [0, .13]], { axis: 'x', n: 12, m: 'metal' }); k.mirror(() => k.at(.4, 0, 0, () => k.lathe([[.2, 0], [.2, .08], [0, .1]], { axis: 'x', n: 8, m: 'trim' }))) })
    k.tube([[0, .98, -.5], [0, ey + .32, ez - .1]], .05, { m: 'ink', n: 6 }); k.tube([[0, ey, ez + .26], [0, ey - .75, ez + .26]], .06, { m: 'ink', n: 6 })
    k.at(0, ey - .8, ez + .26, () => {
      if (isRed(f)) { k.box(.5, .42, .36, { m: 'trim', b: .07 }); k.tube([[0, -.15, 0], [0, -.42, 0], [0, -.62, .22], [0, -.95, .22], [0, -1.08, -.05], [0, -.9, -.34], [0, -.72, -.34]], .12, { m: 'metal', n: 8, step: 4 }) }
      else if (isBlue(f)) { k.lathe([[0, .2], [.3, .1], [.34, -.14], [0, -.2]], { n: 12, m: 'trim' }); k.around(3, () => k.at(0, -.1, .1, () => slice(k, [[0, .1], [.5, -.1], [.62, -.5], [.24, -.95], [.36, -.5], [.24, -.24], [0, -.14]], .22, { m: 'frame', b: .05 }))) }
      else { k.lathe([[.1, .2], [.3, 0], [.1, -.2]], { n: 6, m: 'trim' }); k.at(0, -.6, 0, () => k.lathe([[.3, -.1], [.46, -.1], [.46, .1], [.3, .1], [.3, -.1]], { axis: 'x', n: 6, m: 'metal' })) }
    })
  }, { drop: .6 })
}

// ---------------------------------------------------------------- armour
/** On a deck it lies flat, on the hull it stands. fn draws towards +Z. */
const laid = (k, o, h, fn) => (onWall(o) ? fn() : k.at(0, 0, 0, fn, [-PI / 2, 0, 0]))

/** Blocks that explode outwards, in rows. */
parts.bricks = (k, o) => laid(k, o, 0, () => {
  const f = o.side, wide = o.at === 'sides'
  if (isRed(f)) {
    const n = wide ? 6 : 4
    k.mirror(() => k.at(n * .44, 0, 0, () => wall(k, rect(.2, 2, .05), .14, { m: 'frame', b: .03 }))); for (const y of [-.62, 0, .62]) k.at(0, y - .02, .06, () => k.box(n * .94, .2, .14, { m: 'frame', b: .03 }))
    for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
      const gone = r === 1 && i === n - 2, x = (i - (n - 1) / 2) * .92, y = (r - 1) * .64
      if (gone) { k.bolts([[x - .2, y, .14], [x + .2, y, .14]], .12, { dir: 'z' }); continue }
      k.at(x, y, .12, () => { const p = rect(.84, .56, .06); ahead(k, [{ z: 0, p }, { z: .2, p }, { z: .4, p: scaled(p, .8, .7) }, { z: .43, p: scaled(p, .72, .6), hi: 1 }], { m: (i * 7 + r * 5) % 9 === 0 ? 'panel' : 'main' }); k.at(0, 0, .42, () => k.lathe([[.1, 0], [.1, .06], [0, .08]], { axis: 'z', n: 6, m: 'trim' })) }, [0, 0, ((i * 13 + r * 7) % 5 - 2) * .014])
    }
  } else if (isBlue(f)) {
    const n = wide ? 5 : 4
    wall(k, [[-n * .52 - .2, -.9], [n * .52 - .3, -.9], [n * .52 + .3, .9], [-n * .52 + .3, .9]], .12, { m: 'frame', b: .03 })
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * 1.02 + (r - .5) * .34, (r - .5) * .86, .1, () => { const p = [[-.6, -.38], [.36, -.38], [.6, .38], [-.36, .38]]; ahead(k, [{ z: 0, p }, { z: .16 + i * .05, p }, { z: .34 + i * .05, p: scaled(p, .82, .72) }, { z: .37 + i * .05, p: scaled(p, .75, .62), hi: 1 }], { m: r === 1 && i === n - 1 ? 'trim' : 'main' }) })
  } else {
    const rows = wide ? [4, 5, 4] : [3, 4, 3], s = .52
    for (let r = 0; r < 3; r++) for (let i = 0; i < rows[r]; i++) k.at((i - (rows[r] - 1) / 2) * s * 1.8, (r - 1) * s * 1.56, 0, () => {
      const p = oval(s * 1, s * 1, 6), mid = r === 1 && i === (rows[r] >> 1)
      wall(k, p, .14, { m: 'frame', b: .04 }); ahead(k, [{ z: .1, p: scaled(p, .84) }, { z: .3, p: scaled(p, .84) }, { z: .44, p: scaled(p, .5) }, { z: .46, p: scaled(p, .42), hi: 1 }], { m: mid ? 'trim' : 'main' })
    })
  }
})

/** Spikes to ram with. */
parts.spikes = (k, o) => facing(k, o, 3, .9, () => {
  const f = o.side, up = o.at === 'sides' ? .1 : 0
  if (isRed(f)) {
    wall(k, rect(4.3, 1.5, .24), .2, { m: 'frame', b: .06 })
    for (const [x, y, s] of [[-1.55, .3, 1], [0, .3, 1.15], [1.55, .3, 1], [-.78, -.36, .85], [.78, -.36, .85]]) k.at(x, y, .16, () => {
      k.lathe([[.48, 0], [.52, .08], [.52, .26], [.4, .36]], { axis: 'z', n: 12, m: 'trim', hi: [2] }); k.lathe([[.38, .3], [.3, .7], [0, 1.6]], { axis: 'z', n: 8, m: 'metal' })
    }, [-up - .06, x * .1, 0], s)
    k.bolts([[2, -.55, .2], [1.6, -.55, .2], [-2, -.55, .2], [-1.6, -.55, .2]], .11, { dir: 'z', m: 'trim' })
  } else if (isBlue(f)) {
    wall(k, sole(f, 4.2, 1.1), .2, { m: 'frame', b: .06 }); k.at(0, 0, .16, () => slice(k, [[0, -.4], [.3, -.26], [.3, .26], [0, .4]], 3.8, { b: .08 }))
    for (let i = -2; i <= 2; i++) k.at(i * .84, 0, .3, () => { slice(k, [[-.1, .36], [.6, .42], [1.3, .1], [1.75, -.5], [1.1, -.2], [.5, -.24], [-.1, -.36]], .3, { m: 'metal', b: .08 }); k.at(0, .04, .14, () => slice(k, [[-.1, .4], [.4, .48], [.5, .1], [.4, -.36], [-.1, -.42]], .44, { m: i ? 'panel' : 'trim', b: .06 })) }, [-up, i * .14, 0])
  } else {
    wall(k, hex(5, 1.2, .4), .2, { m: 'frame', b: .06 })
    for (let i = -2; i <= 2; i++) k.at(i * .98, 0, .14, () => {
      const h = oval(.3, .3, 6); wall(k, oval(.5, .5, 6), .24, { b: .08 })
      ahead(k, [{ z: .2, p: h }, { z: .56, p: scaled(h, .92, .92, 0, .02) }, { z: 1, p: scaled(h, .72, .72, 0, .14) }], { m: 'frame' }); ahead(k, [{ z: .94, p: scaled(h, .86, .86, 0, .12) }, { z: 1.4, p: scaled(h, .5, .5, 0, .38) }, { z: 1.8, p: scaled(h, .05, .05, 0, .8) }], { m: 'trim' })
    }, [0, i * .1, 0], 1.2 - Math.abs(i) * .1)
  }
})

/** Extra plates that hang beside the running gear. */
parts.skirts = (k, o) => laid(k, o, 0, () => {
  const f = o.side, n = o.at === 'sides' ? 4 : 2, w = pick(f, 1.72, 1.7, 1.62), fx = o.at === 'sides' ? -o.d : 1
  k.at(0, .32, .1, () => k.box(n * w + .2, .3, .3, { m: isRed(f) ? 'trim' : 'frame', b: .07 }))
  k.at(0, 0, 0, () => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * w, .1, .2, () => {
    if (isRed(f)) {
      k.at(0, -1.5, 0, () => k.box(w * .8, .5, .14, { m: 'rubber', b: .03 })); wall(k, [[-w * .52, .3], [w * .5, .3], [w * .52, -1.2], [w * .3, -1.5], [-w * .34, -1.5], [-w * .54, -1.2]], .28, { m: i === 1 ? 'panel' : 'main', b: .09 })
      k.bolts([[-.56, .06, .28], [.52, .06, .28], [-.56, -1.06, .28], [.52, -1.06, .28]], .12, { dir: 'z', m: 'trim' }); k.at(0, .34, .12, () => k.box(.5, .4, .3, { m: 'frame', b: .06 }))
    } else if (isBlue(f)) { // two layers of feathers
      wall(k, [[-w * .46, .3], [w * .46, .3], [w * .46, -1], [-w * .46, -1.75]], .16, { m: 'panel', b: .05 }); k.at(-.1, 0, .16, () => wall(k, [[-w * .46, .3], [w * .46, .3], [w * .46, -.36], [-w * .46, -1.1]], .18, { b: .07 }))
      if (i === n - 1) k.at(-.06, .04, .36, () => k.box(1, .16, .06, { m: 'trim', b: .02 }))
    }
    else { k.at(0, .2, -.06, () => wall(k, petal(1.9, 1.95).map(([x, y]) => [x, -y]), .12, { m: 'frame', b: .03 })); k.at(0, .2, .06, () => wall(k, petal(1.6, 1.66).map(([x, y]) => [x, -y]), .16, { b: .06 })) }
  }, [isRed(f) ? 0 : .06, isRed(f) ? .05 : 0, 0]) }, [0, 0, 0], [fx, 1, 1])
  if (!isRed(f) && !isBlue(f)) for (let i = 0; i <= n; i++) k.at((i - n / 2) * w, .34, .26, () => k.lathe([[.2, 0], [.16, .1], [0, .12]], { axis: 'z', n: 6, m: 'trim' }))
})

/** Bars that stand off from the hull. */
parts.cage = (k, o) => laid(k, o, 0, () => {
  const f = o.side, w = o.at === 'sides' ? 6 : 4.4, z = .85
  k.mirror(() => { for (const x of [w * .3]) k.at(x, 0, 0, () => { back(k, f, .7, .9); slice(k, [[.1, .3], [z, .6], [z, .3], [.1, -.1]], .2, { m: 'frame', b: .04 }) })
    k.at(w / 2, 0, z, () => k.box(.24, 2, .3, { m: 'main', b: .06 }), [0, 0, pick(f, 0, -.2, 0)]) })
  k.at(0, 0, z, () => k.box(.2, 1.9, .26, { m: 'main', b: .05 })); k.at(0, 1.06, z - .02, () => k.box(w + .2, .22, .42, { m: isRed(f) ? 'trim' : isBlue(f) ? 'main' : 'frame', b: .06 }), [0, 0, 0])
  k.one(() => { for (let i = 0; i < 4; i++) k.at(0, (i - 1.5) * .5, z, () => k.box(w * pick(f, 1, 1 + (i - 1.5) * .04, i % 2 ? 1 : 1.05), .25, .16, { m: 'metal', b: .05 }), [.35, 0, 0]) })
  if (isRed(f)) k.mirror(() => { for (const y of [-1, 1]) k.at(w / 2, y, z, () => k.box(.36, .3, .42, { m: 'trim', b: .06 })) })
  else if (isBlue(f)) k.mirror(() => { for (const y of [-.25, .25]) k.at(w / 2 + y * .2, y, z, () => k.box(.36, .22, .4, { m: 'trim', b: .05 })) })
  else { k.mirror(() => k.at(w / 2, 1, z, () => k.at(0, 0, 0, () => k.plate(petal(.8, .8), .14, { m: 'main', b: .04 }), [-1.2, 1.2, 0]))); k.at(0, 0, z + .16, () => k.at(0, 0, 0, () => flower(k, .56), [PI / 2, 0, 0])) }
})

// ---------------------------------------------------------------- roof, rear and inside
/** A fan of smoke tubes. */
parts.tubes = (k, o) => {
  const f = o.side
  seat(k, o, 3, 1.15, () => k.at(0, 0, 0, () => {
    if (isBlue(f)) { // two square blocks, the outer one steps back
      k.mirror(() => { for (const [x, y, z] of [[.42, .5, .1], [1.14, .42, -.16]]) k.at(x, y, z, () => { slice(k, [[-.62, -.36], [.5, -.36], [.62, .3], [-.3, .36], [-.62, .1]], .64, { b: .08, m: x < 1 ? 'main' : 'panel' }); for (const u of [-.14, .14]) for (const v of [-.14, .14]) k.at(u, v, .54, () => k.lathe([[.11, 0], [.11, .08], [0, .08]], { axis: 'z', m: 'ink', n: 8 })) }, [-.5, x * .3, 0]) })
      k.at(0, .1, -.1, () => slice(k, [[-.4, -.1], [.4, -.1], [.2, .3], [-.4, .3]], 2, { m: 'frame', b: .05 })); k.at(0, .92, .1, () => k.box(.3, .14, .5, { m: 'trim', b: .04 }), [-.5, 0, 0]); return
    }
    const n = isRed(f) ? 4 : 5, s = isRed(f) ? .62 : .52, r = isRed(f) ? .29 : .26
    k.at(0, 0, -.1, () => slice(k, [[-.42, 0], [.42, 0], [.2, .42], [-.3, .42]], n * s * .92, { m: isRed(f) ? 'panel' : 'frame', b: .06 }))
    for (let i = 0; i < n; i++) { const a = i - (n - 1) / 2; k.at(a * s, .36 + (isRed(f) ? 0 : .12 * (2 - Math.abs(a))), -.05 - Math.abs(a) * .06, () => {
      if (isRed(f)) { k.lathe([[0, -.2], [r * .8, -.2], [r, -.1], [r, 1], [r * .78, 1]], { axis: 'z', n: 12, m: 'main' }); k.lathe([[r, .78], [r * 1.2, .8], [r * 1.2, 1.02], [r * .78, 1.04]], { axis: 'z', n: 12, m: 'trim', hi: [1] }); k.lathe([[r * .8, 1.05], [0, 1.05]], { axis: 'z', n: 12, m: 'ink' }) }
      else { k.lathe([[0, -.2], [r * .7, -.2], [r, .1], [r * .9, .8], [r * 1.16, 1.06], [r * .8, 1.06]], { axis: 'z', n: 6 }); k.lathe([[r * .82, 1.04], [r * .5, 1.16], [0, 1.22]], { axis: 'z', n: 6, m: 'trim' }); k.lathe([[r * 1.02, .2], [r * 1.14, .24], [r * 1.12, .44], [r, .48]], { axis: 'z', n: 6, m: 'frame' }) }
    }, [-.62, a * .24, 0]) }
  }, [0, 0, 0], 1.18), { drop: .35 })
}

/** Fuel: standing drums, a swept tank, or stacked casks. */
parts.drums = (k, o) => {
  const f = o.side
  if (isRed(f)) seat(k, o, 2.7, 1.35, () => {
    k.mirror(() => k.at(.66, 0, 0, () => {
      k.lathe([[.5, 0], [.6, .08], [.6, .5], [.65, .56], [.6, .62], [.6, 1.08], [.65, 1.14], [.6, 1.2], [.6, 1.62], [.52, 1.7], [.5, 1.62], [0, 1.62]], { n: 16, m: 'panel', hi: [3, 7] })
      for (const y of [.3, 1.34]) k.at(0, y, 0, () => band(k, .67, .2, .1, { m: 'trim' })); k.at(.2, 1.62, .2, () => k.lathe([[.15, 0], [.15, .12], [0, .14]], { n: 8, m: 'trim' })); k.at(-.22, 1.62, -.14, () => k.lathe([[.1, 0], [.1, .08], [0, .1]], { n: 8, m: 'metal' }))
    }))
    k.at(0, .82, .58, () => k.box(.36, 1.3, .16, { m: 'frame', b: .05 })); k.at(0, .82, .68, () => k.box(.5, .22, .14, { m: 'trim', b: .04 })); k.tube([[-.45, 1.75, .2], [-.3, 2.02, .25], [.7, 2.02, .25], [.86, 1.75, .2]], .07, { m: 'metal' })
  }, { drop: .9 })
  else if (isBlue(f)) seat(k, o, 3.4, 1.2, () => {
    for (const x of [-.8, .8]) k.at(x, 0, 0, () => slice(k, [[-.55, 0], [.55, 0], [.7, .62], [-.7, .62]], .26, { m: 'frame', b: .05 }))
    k.at(0, .82, 0, () => { // one long tank, pointed at one end and cut at the other
      k.lathe([[0, -1.9], [.22, -1.75], [.52, -1.05], [.62, -.4], [.62, 1.2], [.5, 1.36], [0, 1.36]], { axis: 'x', n: 14, hi: [5] }); for (const x of [-.8, .8]) k.at(x, 0, 0, () => band(k, .68, .2, .1, { axis: 'x', m: 'metal' }))
      k.at(1.36, 0, 0, () => k.lathe([[.36, 0], [.36, .16], [.26, .22], [0, .22]], { axis: 'x', n: 12, m: 'trim' })); for (const a of [.7, -.7]) k.at(-.4, 0, 0, () => k.at(0, .56, 0, () => slice(k, [[-.05, 0], [.05, 0], [.05, .1], [-.05, .1]], .1, { b: 0 })), [a, 0, 0])
      k.at(.1, .6, 0, () => k.at(0, 0, 0, () => feathers(k, .72, 1.1, .1, { m: 'panel' }), [0, -PI / 2, 0])); k.at(1.1, .6, 0, () => k.lathe([[.14, 0], [.14, .14], [0, .16]], { n: 8, m: 'trim' }))
    })
  }, { drop: .7 })
  else seat(k, o, 2.6, 1.7, () => { // casks like a stack for a feast
    for (const [x, y] of [[-.66, .6], [.66, .6], [0, 1.66]]) k.at(x, y, -.8, () => {
      k.lathe([[.5, 0], [.6, .3], [.64, .8], [.6, 1.3], [.5, 1.6], [.42, 1.6]], { axis: 'z', n: 10 }); k.lathe([[.44, 1.54], [0, 1.54]], { axis: 'z', n: 10, m: 'accent' }); for (const z of [.36, 1.24]) k.at(0, 0, z, () => band(k, .69, .2, .12, { axis: 'z', n: 10, m: 'frame' }))
      k.at(0, 0, 1.54, () => k.at(0, 0, 0, () => flower(k, .4, y > 1 ? 'trim' : 'panel', .08), [PI / 2, 0, 0]))
    })
    k.mirror(() => k.at(1.36, 0, 0, () => slice(k, [[-.5, 0], [.5, 0], [.3, .7], [-.3, .7]], .16, { m: 'frame', b: .04 })))
  }, { drop: .9 })
}

/** A mast with eyes. */
parts.mast = (k, o) => {
  const f = o.side
  seat(k, o, 1.6, 1.6, () => {
    if (isRed(f)) {
      k.lathe([[.66, 0], [.62, .14], [.34, .4], [.26, .5], [.24, 2.7], [0, 2.7]], { n: 10, m: 'main' }); for (const y of [.62, 1.5, 1.72]) k.at(0, y, 0, () => band(k, .35, .16, .14, { n: 10, m: 'trim' }))
      k.around(3, () => k.tube([[0, .12, .66], [0, 1.36, .2]], .07, { m: 'metal', n: 6 }))
      // a range finder: a thick bar with an eye at each end
      k.at(0, 2.9, 0, () => {
        slice(k, [[-.42, -.34], [.4, -.34], [.52, 0], [.36, .4], [-.34, .4]], .9, { b: .1 }); k.at(-1.15, 0, .02, () => k.rod(.25, 2.3, { axis: 'x', m: 'panel', n: 12 }))
        k.mirror(() => k.at(1.12, 0, .04, () => { k.at(-.16, 0, 0, () => k.rod(.36, .5, { axis: 'x', n: 12, m: 'trim' })); k.at(.1, 0, .3, () => { k.lathe([[.24, -.1], [.24, .12], [.18, .14]], { axis: 'z', n: 12, m: 'frame' }); k.lathe([[.19, .1], [0, .16]], { axis: 'z', n: 12, m: 'glow' }) }) }))
        k.at(0, .4, -.05, () => { k.lathe([[.3, 0], [.3, .16], [0, .3]], { n: 10, m: 'trim' }); k.tube([[0, .2, 0], [0, 1.3, -.1]], .05, { m: 'ink', n: 5 }) })
      })
    } else if (isBlue(f)) {
      slice(k, [[-.6, 0], [.5, 0], [.28, .5], [-.2, 2.7], [-.62, 2.7], [-.4, .6]], .44, { b: .09 }); k.mirror(() => k.at(.22, 0, 0, () => slice(k, [[-.5, 0], [.3, 0], [.05, .95], [-.36, .95]], .2, { m: 'frame', b: .05 })))
      k.at(0, 1.3, -.42, () => slice(k, [[.1, -.4], [-.5, .3], [-.5, .6], [.1, .3]], .12, { m: 'panel', b: .03 }))
      k.at(0, 3.06, -.34, () => { // an eye under a swept hood
        ball(k, .5, { m: 'panel' }); k.at(0, 0, .3, () => { k.lathe([[.36, 0], [.36, .2], [.28, .24], [.28, .16]], { axis: 'z', m: 'frame', n: 14 }); k.lathe([[.28, .14], [.14, .24], [0, .26]], { axis: 'z', n: 14, m: 'trim' }) })
        slice(k, [[.7, .22], [.1, .56], [-.8, .7], [-1.6, 1.06], [-1.1, .5], [-.5, .3]], .72, { b: .08 }); k.mirror(() => k.at(.42, .2, -.2, () => k.at(0, 0, 0, () => feathers(k, .8, 1.5, .12, { m: 'panel' }), [0, PI - .55, .2])))
      }, [.08, 0, 0], 1.28)
    } else {
      k.lathe([[.6, 0], [.44, .3], [.2, .5], [.16, 3.2], [0, 3.2]], { n: 6, m: 'frame' })
      // three roofs, each smaller than the one below, and a red ball on top
      for (const [y, r] of [[1.2, 1], [1.95, .82], [2.65, .64]]) k.at(0, y, 0, () => { k.lathe([[.34 * r + .1, -.3], [.34 * r + .1, .1]], { n: 6 }); k.lathe([[r * .5, 0], [r * 1.02, .1], [r * 1.12, .28], [r * .94, .24], [r * .4, .5], [.1, .56]], { n: 6, m: y > 1.9 && y < 2 ? 'main' : 'frame', hi: [2] }) })
      k.at(0, 3.5, 0, () => { ball(k, .3, { m: 'trim', n: 10 }); k.at(0, .24, 0, () => k.lathe([[.1, 0], [.06, .2], [0, .8]], { n: 6, m: 'trim' })) }); k.around(6, () => k.at(0, 1.2, .98, () => k.lathe([[0, -.2], [.1, -.1], [.08, .1]], { n: 6, m: 'trim' })))
    }
  }, { drop: .8 })
}

/** A dish and two whips. */
parts.antenna = (k, o) => {
  const f = o.side
  seat(k, o, 1.8, 1.6, () => {
    k.lathe([[.6, 0], [.6, .14], [.4, .3], [.26, .8], [0, .8]], { n: pick(f, 12, 14, 6), m: pick(f, 'trim', 'frame', 'frame') }); k.mirror(() => k.at(.3, .5, -.3, () => slice(k, [[-.2, 0], [.36, 0], [.16, .62], [-.2, .62]], .16, { m: 'metal', b: .03 })))
    k.at(0, 1.2, .1, () => {
      if (isRed(f)) { // a bowl with ribs
        k.lathe([[0, -.42], [.3, -.38], [.85, -.02], [1.14, .4], [1.06, .4], [.8, .1], [.3, -.2], [0, -.24]], { axis: 'z', n: 16, hi: [3] }); k.at(0, 0, .36, () => k.lathe([[1.08, 0], [1.2, 0], [1.2, .14], [1.06, .14]], { axis: 'z', n: 16, m: 'trim' }))
        for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => k.tube([[0, .9, .3], [0, 0, 1.05]], .05, { m: 'metal', n: 5 }), [0, 0, i / 3 * PI * 2])
      } else if (isBlue(f)) { // a curved sheet, wide and low, with yellow ends
        const arc = r => Array.from({ length: 7 }, (_, i) => { const a = (i / 6 - .5) * 1.9; return [1.05 - Math.cos(a) * r, Math.sin(a) * r] })
        slice(k, [...arc(1.4), ...arc(1.18).reverse()], 2.5, { b: .06 }); k.mirror(() => k.at(1.28, 0, 0, () => slice(k, [...arc(1.5), ...arc(1.08).reverse()], .16, { m: 'trim', b: .04 })))
        k.at(0, 0, -.42, () => k.box(.7, 1, .3, { m: 'panel', b: .08 })); for (const x of [-.5, .5]) k.tube([[x, -.8, .1], [x * .8, -.7, .7], [x * .3, 0, 1]], .06, { m: 'metal', n: 5 })
      } else for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .16, 0, () => k.plate(petal(1.06, 1.12), .12, { b: .04 }), [-1.2, 0, 0]), [0, 0, i / 5 * PI * 2])
      k.at(0, 0, isRed(f) ? 1 : isBlue(f) ? .98 : .1, () => (isRed(f) || isBlue(f) ? ball(k, .18, { m: 'trim', n: 8 }) : (k.lathe([[.34, -.2], [.34, .1], [.2, .2], [.09, .3], [.09, .9]], { axis: 'z', n: 6, m: 'frame' }), k.at(0, 0, .95, () => ball(k, .2, { m: 'trim', n: 8 })))))
    }, [-.5, .3, 0])
    k.mirror(d => k.at(.7, 0, -.5, () => { k.lathe([[.18, 0], [.18, .2], [.1, .5], [0, .5]], { n: 8, m: 'metal' }); k.tube([[0, .4, 0], [.06, 1.8, -.12], [.2, d > 0 ? 3.4 : 2.7, -.5]], .05, { m: 'ink', step: 2, n: 5 }); k.at(.2, d > 0 ? 3.42 : 2.72, -.5, () => ball(k, .12, { m: 'trim', n: 6 })) }))
  }, { drop: .5 })
}

/** A radar dome. */
parts.dome = (k, o) => {
  const f = o.side
  seat(k, o, 2.4, 2.4, () => {
    if (isRed(f)) {
      ring(k, f, 1.1); k.at(0, .2, 0, () => {
        k.lathe([[1.08, 0], [1.12, .5]], { n: 16, m: 'panel' }); k.lathe([[1.12, .48], [1.2, .5], [1.2, .66], [1.1, .7]], { n: 16, m: 'trim' }); k.lathe([[1.1, .66], [1.02, 1.04], [.78, 1.42], [.42, 1.66], [0, 1.74]], { n: 16, soft: true })
        k.around(4, () => { for (const x of [-.2, .2]) k.at(x, .25, 1.1, () => k.lathe([[.1, 0], [.1, .06], [0, .08]], { axis: 'z', n: 6, m: 'trim' })) }); k.around(4, () => k.one(() => { for (let i = 0; i < 5; i++) { const a = .1 + i * .24; k.at(0, .68 + Math.sin(a) * 1.05, Math.cos(a) * 1.1, () => k.box(.14, .1, .3, { m: 'panel', b: .02 }), [PI / 2 - a, 0, 0]) } }), PI / 4)
        k.at(0, 1.7, 0, () => { k.lathe([[.34, 0], [.34, .1], [.2, .2], [0, .2]], { n: 10, m: 'trim' }); k.at(0, .18, 0, () => ball(k, .16, { m: 'glow', n: 8 })) })
      })
    } else if (isBlue(f)) {
      ring(k, f, 1); k.lathe([[.8, .2], [1.02, .5], [.9, .64]], { n: 18, m: 'panel' })
      k.at(0, 1.32, 0, () => { ball(k, 1.02, { m: 'accent', n: 18 }); k.at(0, -.2, 0, () => band(k, 1.08, .24, .16, { n: 18 })); k.at(.3, .42, .78, () => k.at(0, 0, 0, () => k.lathe([[.26, 0], [.26, .1], [.16, .18], [0, .2]], { axis: 'z', n: 12, m: 'trim' }), [-.45, .36, 0])) })
      k.mirror(() => k.at(.7, .62, -.3, () => k.at(0, 0, 0, () => feathers(k, 1, 1.5, .16, { m: 'panel' }), [-.16, PI - .7, 0])))
    } else {
      k.lathe([[1.02, 0], [1.1, .16], [.8, .36], [0, .36]], { n: 6, m: 'frame', hi: [1] })
      // a bud: petals in two layers hold the ball
      k.around(5, () => k.at(0, .24, .46, () => k.plate(petal(1.3, 1.34), .14, { m: 'frame', b: .04 }), [-.62, 0, 0]), PI / 5); k.around(5, () => k.at(0, .3, .44, () => k.plate(petal(1.2, 1.36), .14, { b: .05 }), [-1.05, 0, 0]))
      k.at(0, 1.24, 0, () => { ball(k, .86, { m: 'glass', n: 12 }); k.at(0, .74, 0, () => { k.lathe([[.34, 0], [.3, .16], [.1, .26], [0, .7]], { n: 6, m: 'trim' }) }) })
    }
  }, { drop: .9 })
}

/** Loudspeakers. */
parts.horn = (k, o) => {
  const f = o.side
  const horn = r => {
    const n = pick(f, 14, 4, 6), from = isBlue(f) ? PI / 4 : undefined
    k.lathe([[0, -.5], [r * .42, -.5], [r * .42, -.12], [r * .3, 0], [r * .36, r * .6], [r * .62, r * 1.3], [r * 1.02, r * 1.8], [r * 1.02, r * 1.92], [r * .88, r * 1.9]], { axis: 'z', n, from, hi: [6] }); k.lathe([[r * .9, r * 1.88], [r * .4, r * 1.1], [0, r * .9]], { axis: 'z', n, from, m: 'ink' })
    k.lathe([[r * .24, r * 1.2], [r * .2, r * 1.5], [0, r * 1.62]], { axis: 'z', n: 8, m: 'trim' }); if (!isBlue(f)) k.lathe([[r * .98, r * 1.76], [r * 1.1, r * 1.8], [r * 1.1, r * 1.98], [r * .9, r * 1.98]], { axis: 'z', n, m: isRed(f) ? 'trim' : 'frame' })
  }
  seat(k, o, 1.7, 1.5, () => {
    k.lathe([[.5, 0], [.44, .2], [.22, .36], [.22, 2.5], [0, 2.5]], { n: pick(f, 10, 8, 6), m: 'frame' }); k.at(0, 1.3, 0, () => k.box(.62, .5, .5, { m: isRed(f) ? 'panel' : 'metal', b: .08 }))
    for (const [x, y, z, r, a, t] of [[-.62, .98, .24, .62, -.3, 0], [.66, 1.12, .24, .54, .42, 0], [-.04, 2.12, .2, .72, .06, -.14]]) k.at(x, y, z, () => horn(r), [t, a, 0])
    k.at(.1, 2.2, -.5, () => horn(.42), [-.1, PI - .4, 0])
  }, { drop: .6 })
}

/** Crates with straps. */
parts.crates = (k, o) => {
  const f = o.side
  const crate = (w, h, l, m) => {
    if (isRed(f)) { k.box(w, h, l, { foot: true, m, b: .06 }); k.mirror(() => k.at(w / 2 - .12, h / 2, 0, () => k.box(.2, h + .08, l + .1, { m: 'frame', b: .04 }))); k.at(0, h * .62, l / 2 + .02, () => k.box(.26, .3, .1, { m: 'trim', b: .03 })) }
    else if (isBlue(f)) { k.loft([{ y: 0, p: rect(w * .92, l * .92, .16) }, { y: .14, p: rect(w, l, .2) }, { y: h * .62, p: rect(w, l, .2) }, { y: h * .66, p: rect(w * .96, l * .96, .2) }, { y: h * .7, p: rect(w, l, .2) }, { y: h - .08, p: rect(w, l, .2) }, { y: h, p: rect(w * .9, l * .9, .2), hi: 1 }], { m }); k.at(0, h * .66, l / 2, () => k.box(.4, .2, .1, { m: 'trim', b: .03 })); k.mirror(() => k.at(w * .26, h - .02, 0, () => k.box(.12, .08, l * .7, { m: 'frame', b: .02 }))) }
    else { const p = hex(w * 1.04, l, .22); k.loft([{ y: 0, p }, { y: h * .76, p }], { m }); k.loft([{ y: h * .72, p: scaled(p, 1.02) }, { y: h * .84, p: scaled(p, 1.1) }, { y: h, p: scaled(p, .9), hi: 1 }], { m: 'frame' }); k.at(0, h * .4, l / 2 + .01, () => k.at(0, 0, 0, () => flower(k, .26, 'trim', .06), [PI / 2, 0, 0])) }
  }
  seat(k, o, 2.7, 1.5, () => {
    k.at(-.46, 0, 0, () => crate(1.6, .96, 1.3, 'main'), [0, .04, 0]); k.at(.84, 0, -.04, () => crate(.84, .7, 1.1, 'panel'), [0, -.08, 0]); k.at(-.6, .96, -.08, () => crate(1.02, .6, .9, isRed(f) ? 'panel' : 'main'), [0, .2, 0])
    // a roll of canvas, tied twice
    k.at(.8, .94, .02, () => { k.at(0, 0, -.62, () => k.lathe([[.08, 0], [.24, 0], [.28, .05], [.28, 1.2], [.24, 1.25], [.08, 1.25]], { axis: 'z', n: 10, m: 'accent' })); for (const z of [-.3, .3]) k.at(0, 0, z, () => band(k, .32, .14, .08, { axis: 'z', n: 10, m: 'frame' })); k.lathe([[.1, .62], [.1, .66], [0, .66]], { axis: 'z', n: 8, m: 'ink' }) })
  }, { drop: .6 })
}

/** Exhaust stacks, or an organ of pipes. */
parts.pipes = (k, o) => {
  const f = o.side
  if (isRed(f)) seat(k, o, 2.4, 1.4, () => k.mirror(() => k.at(.62, 0, 0, () => {
    k.lathe([[.56, 0], [.54, .2], [.42, .3], [.36, .34], [.36, 1.9], [.5, 2.02], [.52, 2.3], [.4, 2.3]], { n: 12, m: 'metal' }); k.lathe([[.42, 2.28], [.4, 1.9], [0, 1.9]], { n: 12, m: 'ink' })
    k.lathe([[.4, .56], [.52, .6], [.52, 1.5], [.4, 1.54]], { n: 12, m: 'main' }); k.one(() => k.around(6, () => { for (const y of [.84, 1.22]) k.at(0, y, .52, () => k.box(.16, .26, .04, { m: 'ink', b: 0 })) })); for (const y of [.6, 1.52, 2.14]) k.at(0, y, 0, () => band(k, y > 2 ? .6 : .58, .15, .12, { n: 12, m: 'trim' }))
  }, [-.16, 0, -.14])), { drop: .6 })
  else if (isBlue(f)) seat(k, o, 2.6, 1.5, () => {
    k.at(0, 0, .1, () => slice(k, [[-.7, 0], [.6, 0], [.6, .3], [.2, .62], [-.7, .62]], 2.2, { m: 'panel', b: .08 }))
    for (let i = -1; i <= 1; i++) k.at(i * .78, .5, .1, () => { // each one bends back and ends in a wide mouth
      const h = Math.abs(i) * -.24
      slice(k, [[-.3, 0], [.32, 0], [.22, .6], [-.2, 1.1 + h], [-.76, .84 + h], [-.36, .5]], .5, { b: .08 }); slice(k, [[-.12, .92 + h], [-.02, 1.16 + h], [-.42, 1.62 + h], [-1.12, 1.28 + h], [-.86, .7 + h]], .66, { m: i ? 'metal' : 'trim', b: .07 })
      k.at(0, 1.47 + h, -.78, () => k.box(.44, .06, .54, { m: 'ink', b: 0 }), [-.45, 0, 0]); k.at(0, .3, .32, () => k.box(.34, .12, .1, { m: 'frame', b: .02 }))
    })
  }, { drop: .5 })
  else seat(k, o, 2.8, 1.4, () => {
    slice(k, [[-.5, 0], [.5, 0], [.36, .5], [-.36, .5]], 2.6, { m: 'frame', b: .07 }); k.at(0, .92, -.02, () => slice(k, [[-.36, -.1], [.36, -.1], [.44, .1], [-.44, .1]], 2.8, { m: 'frame', b: .05 }))
    for (let i = -2; i <= 2; i++) { const h = 2.5 - Math.abs(i) * .36, r = .27; k.at(i * .54, .4, 0, () => { k.lathe([[r, 0], [r, h - .3], [r * 1.3, h - .1], [r * 1.3, h], [r * .9, h]], { n: 6 }); k.lathe([[r * .95, h - .02], [0, h - .2]], { n: 6, m: 'ink' }); k.at(0, h - .42, 0, () => band(k, r * 1.22, .18, .1, { n: 6, m: 'trim' })); k.at(0, .86, r * .86, () => k.box(.2, .26, .06, { m: 'ink', b: 0 })) }, [0, 0, i * -.08]) }
  }, { drop: .5 })
}

/** A big engine in the open. */
parts.motor = (k, o) => {
  const f = o.side
  seat(k, o, 2.3, 2.5, () => {
    slice(k, [[-1.1, 0], [1, 0], [1, .7], [-1.1, .7]], 1.1, { m: 'frame', b: .08 })
    // two banks of cylinders in a V, with fins
    k.mirror(() => k.at(.42, .5, 0, () => {
      k.box(.74, .5, 2, { foot: true, m: 'metal', b: .06 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .16, (i - 2) * .4, () => k.box(.92, .34, .16, { foot: true, m: 'metal', b: .03 })) }); k.at(0, .5, 0, () => k.at(0, 0, 0, () => k.plate(pick(f, rect(.86, 2.1, .14), [[-.42, -1.05], [.42, -1.05], [.42, .7], [.1, 1.1], [-.42, 1.1]], hex(.9, 2.2, .18)), .28, { b: .08 })))
      if (isRed(f)) k.bolts([[-.26, .78, .8], [.26, .78, .8], [-.26, .78, -.8], [.26, .78, -.8]], .1, { m: 'trim' }); else k.at(0, .78, -.2, () => k.box(.24, .1, 1.1, { m: 'trim', b: .03 }))
      for (const z of [-.66, 0, .66]) k.tube([[.4, .3, z], [.72, .24, z], [.84, -.1, z - .1]], .13, { m: isRed(f) ? 'trim' : 'frame', n: 8, step: 3 })
    }, [0, 0, -.62]))
    k.mirror(() => k.at(1.3, .26, -.3, () => { k.at(0, 0, -1, () => k.rod(.19, 1.9, { m: 'metal', n: 10 })) }))
    // belts at the front
    k.at(0, 0, 1.04, () => { k.at(0, .4, 0, () => k.lathe([[.36, 0], [.42, .08], [.36, .16], [.42, .26], [.2, .28], [0, .28]], { axis: 'z', n: 14, m: 'trim' })); k.mirror(() => k.at(.5, 1.12, 0, () => k.lathe([[.22, 0], [.26, .08], [.26, .22], [.1, .26], [0, .26]], { axis: 'z', n: 12, m: 'metal' }))); for (const [a, b] of [[[-.4, .32], [-.76, 1.14]], [[.4, .32], [.76, 1.14]], [[-.5, 1.4], [.5, 1.4]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .14, () => k.box(l, .1, .18, { m: 'rubber', b: .02 }), [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]) } })
    // where it breathes
    k.at(0, 1.1, -.2, () => {
      if (isRed(f)) for (const z of [-.5, .5]) k.at(0, 0, z, () => { k.lathe([[.2, 0], [.2, .3], [.46, .34], [.46, .62], [.3, .74], [0, .76]], { n: 14, m: 'panel' }); k.at(0, .48, 0, () => band(k, .52, .12, .1, { n: 14, m: 'trim' })) })
      else if (isBlue(f)) { slice(k, [[-.9, 0], [.5, 0], [.9, .3], [.76, .9], [.2, .8], [-.9, .2]], .74, { b: .1 }); k.at(0, .56, .86, () => k.box(.54, .4, .08, { m: 'ink', b: 0 }), [-.22, 0, 0]); k.at(0, .56, .92, () => k.box(.58, .08, .06, { m: 'trim', b: 0 }), [-.22, 0, 0]) }
      else { k.lathe([[.3, 0], [.3, .3], [.66, .44], [.66, .6], [.54, .6]], { n: 10, m: 'frame' }); k.lathe([[.56, .56], [0, .56]], { n: 10, m: 'ink' }); k.at(0, .56, 0, () => flower(k, .52)) }
    })
  }, { drop: .5 })
}

/** An open hatch with something in it. */
parts.hatch = (k, o) => {
  const f = o.side
  seat(k, o, 2.2, 2.2, () => {
    const n = pick(f, 14, 20, 6), r = .96
    k.lathe([[r + .1, 0], [r + .1, .26], [r, .36], [r - .18, .36], [r - .18, .1]], { n, hi: [1] }); k.lathe([[r - .16, .12], [0, .12]], { n, m: 'ink' })
    if (isRed(f)) { // a lid on a hinge, and three shells
      k.at(0, .36, -1.02, () => { k.at(-.5, 0, 0, () => k.rod(.13, 1, { axis: 'x', m: 'trim', n: 8 })); k.at(0, .02, -.02, () => k.at(0, 0, .98, () => { k.lathe([[.8, 0], [.98, 0], [.98, .14], [.86, .24], [0, .24]], { n, hi: [2] }); k.lathe([[0, -.08], [.78, -.08], [.84, .02]], { n, m: 'panel' }); k.at(0, .24, 0, () => k.plate(star(.6), .08, { m: 'trim', b: .03 })) }), [-1.95, 0, 0]) })
      for (const [x, z, h] of [[-.36, .1, .1], [.34, .16, .22], [0, -.36, .34]]) k.at(x, h, z, () => { k.lathe([[.27, 0], [.27, .5]], { n: 10, m: 'trim' }); k.lathe([[.29, .48], [.29, .6], [.25, .62]], { n: 10, m: 'metal' }); k.lathe([[.25, .6], [.2, .92], [0, 1.24]], { n: 10, m: 'panel' }) })
    } else if (isBlue(f)) { // two doors slide apart and an eye comes up
      k.mirror(() => k.at(.96, .4, 0, () => k.at(0, 0, 0, () => feathers(k, 1.7, .95, .14, { b: .04 }), [-.5, PI / 2, 0])))
      k.lathe([[.4, .1], [.34, .7], [0, .7]], { n: 14, m: 'metal' }); k.at(0, 1.06, 0, () => { ball(k, .52, { m: 'panel', n: 16 }); k.at(0, .1, .34, () => { k.lathe([[.34, -.1], [.34, .14], [.26, .2], [.26, .1]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.26, .1], [0, .22]], { axis: 'z', n: 14, m: 'trim' }) }); slice(k, [[.4, .4], [-.3, .5], [-1, .84], [-.5, .3]], .34, { b: .05 }) })
    } else { // petals open around a glowing heart
      k.around(6, i => k.at(0, .3, .9, () => k.plate(petal(.9, .95), .12, { b: .04, m: i % 2 ? 'frame' : 'main' }), [-.75, 0, 0]), 0); k.lathe([[.46, .12], [.5, .34], [.34, .5]], { n: 6, m: 'frame' }); k.at(0, .74, 0, () => k.lathe([[0, -.4], [.34, -.1], [.34, .14], [0, .62]], { n: 6, m: 'glow' }))
    }
  }, { drop: .5 })
}

/** Cooling fins. */
parts.fins = (k, o) => {
  const f = o.side, n = pick(f, 5, 6, 5)
  seat(k, o, 2.6, 2, () => {
    k.at(0, 0, 0, () => slice(k, [[-.9, 0], [.9, 0], [.74, .34], [-.74, .34]], 2.3, { m: 'frame', b: .07 }))
    for (let i = 0; i < n; i++) { const a = i - (n - 1) / 2, h = isRed(f) ? 1.2 : isBlue(f) ? 1.5 - Math.abs(a) * .2 : 1.56 - Math.abs(a) * .24
      k.at(a * (2.1 / (n - .4)), .26, 0, () => slice(k, pick(f, [[-.86, 0], [.86, 0], [.86, h - .3], [.56, h], [-.56, h], [-.86, h - .3]], [[-.8, 0], [.8, 0], [.3, h * .55], [-.9, h], [-1.05, h * .7]], [[-.7, 0], [.7, 0], [.95, h * .6], [.5, h], [0, h * .8], [-.5, h], [-.95, h * .6]]), .2, { b: .05, m: pick(f, 'metal', 'main', i % 2 ? 'frame' : 'main') }), [0, 0, isRed(f) ? 0 : a * -.07]) }
    if (isRed(f)) for (const z of [-.45, .45]) k.at(-1.3, .9, z, () => k.rod(.15, 2.6, { axis: 'x', m: 'trim', n: 10 }))
    else if (isBlue(f)) k.at(0, .3, .76, () => k.box(2.2, .16, .12, { m: 'glow', b: .03 })); else k.at(-1.2, .72, 0, () => k.rod(.2, 2.4, { axis: 'x', m: 'trim', n: 6 }))
  }, { drop: .4 })
}

/** A glowing coil. */
parts.coil = (k, o) => {
  const f = o.side
  seat(k, o, 1.9, 1.9, () => {
    const n = pick(f, 14, 16, 6)
    k.lathe([[.9, 0], [.84, .2], [.6, .34], [0, .34]], { n, m: isRed(f) ? 'main' : 'frame', hi: [1] })
    if (isRed(f)) { k.lathe([[.5, .3], [.44, 2.1], [0, 2.1]], { n: 10, m: 'glow' }); for (let i = 0; i < 3; i++) k.at(0, .74 + i * .54, 0, () => k.lathe([[.4, -.06], [.72 - i * .06, -.1], [.78 - i * .06, 0], [.68 - i * .06, .08], [.4, .1]], { n: 14, m: i % 2 ? 'accent' : 'frame', hi: [2] })); k.at(0, 2.4, 0, () => { ball(k, .5, { m: 'main' }); band(k, .56, .2, .14, { m: 'trim', n: 14 }) }) }
    else if (isBlue(f)) { k.lathe([[.26, .3], [.26, 2.2], [0, 2.2]], { n: 12, m: 'glow' }); for (let i = 0; i < 3; i++) k.at(0, .66 + i * .56, 0, () => { band(k, .72 - i * .1, .2, .22, { n: 16, m: 'metal' }); k.around(3, () => k.at(0, 0, .4 - i * .04, () => k.box(.14, .1, .5, { m: 'frame', b: .02 }))) }); k.around(3, () => slice(k, [[.6, .1], [.98, .1], [.9, 1.5], [.4, 2.3], [.3, 2.1], [.64, 1.4]], .22, { b: .05 })); k.at(0, 2.2, 0, () => k.lathe([[.4, 0], [.4, .14], [.2, .3], [0, .3]], { n: 14, m: 'trim' })) }
    else { k.lathe([[.3, .3], [.3, 1.9]], { n: 6, m: 'glow' }); for (let i = 0; i < 4; i++) k.at(0, .52 + i * .42, 0, () => k.lathe([[.3, 0], [.78 - i * .1, .04], [.9 - i * .1, .2], [.7 - i * .1, .18], [.3, .16]], { n: 6, m: i % 2 ? 'main' : 'frame' })); k.at(0, 2.1, 0, () => { k.around(5, () => k.at(0, 0, .1, () => k.plate(petal(.66, .74), .1, { m: 'trim', b: .03 }), [-.5, 0, 0])); k.at(0, .3, 0, () => ball(k, .28, { m: 'glow', n: 8 })) }) }
  }, { drop: .5 })
}

/** A landing pad with a drone on it. */
parts.pad = (k, o) => {
  const f = o.side, n = pick(f, 8, 20, 6), r = 1.45
  seat(k, o, 2.4, 2.4, () => {
    k.lathe([[.7, 0], [.8, .3], [0, .3]], { n, m: 'frame' }); k.lathe([[r - .3, .24], [r, .36], [r, .52], [r - .1, .58], [0, .58]], { n, m: 'panel', hi: [2] }); k.at(0, .58, 0, () => k.lathe([[1.16, 0], [1.16, .03], [1, .03], [1, 0]], { n, m: isRed(f) ? 'trim' : 'accent' })); k.around(4, () => k.at(0, .56, r - .14, () => k.box(.24, .12, .16, { m: 'glow', b: .03 })), PI / 4)
    // the drone: a body, four arms, four rotors in rings
    k.at(0, .98, 0, () => {
      if (isRed(f)) k.lathe([[0, -.26], [.34, -.2], [.46, 0], [.34, .22], [0, .3]], { n: 10, soft: true }); else if (isBlue(f)) slice(k, [[-.7, .1], [-.3, -.18], [.3, -.18], [.66, 0], [.1, .26], [-.6, .3]], .52, { b: .07 }); else k.lathe([[0, -.24], [.32, -.2], [.44, 0], [.28, .2], [0, .24]], { n: 6 })
      k.at(0, -.02, pick(f, .42, .5, .38), () => k.lathe([[.15, -.1], [.15, .06], [0, .12]], { axis: 'z', n: 10, m: 'glow' }))
      k.around(4, () => { k.at(0, .06, .56, () => k.box(.14, .12, .7, { m: 'frame', b: .03 })); k.at(0, .1, .86, () => { band(k, .4, .16, .09, { n: pick(f, 12, 14, 6), m: isRed(f) ? 'trim' : isBlue(f) ? 'main' : 'frame' }); k.at(0, .02, 0, () => k.box(.62, .05, .13, { m: 'metal', b: 0 }), [0, .7, 0]); k.lathe([[.09, -.06], [.09, .1], [0, .12]], { n: 6, m: 'trim' }) }) }, PI / 4)
      k.mirror(() => k.at(.3, -.24, 0, () => k.box(.09, .3, .7, { m: 'metal', b: .02 })))
    })
  }, { drop: .5 })
}

/** A drum with a thick cable. */
parts.drum = (k, o) => {
  const f = o.side
  seat(k, o, 2.5, 1.8, () => {
    k.mirror(() => k.at(1.06, 0, 0, () => slice(k, [[-.7, 0], [.7, 0], [.3, 1.2], [-.3, 1.2]], .22, { m: 'frame', b: .05 })))
    k.at(0, 1.02, 0, () => {
      k.mirror(() => k.at(.68, 0, 0, () => { k.lathe([[0, 0], [.92, 0], [.96, .05], [.96, .16], [.88, .22], [0, .22]], { axis: 'x', n: pick(f, 16, 18, 6), m: pick(f, 'main', 'main', 'frame'), hi: [3] }); k.at(.4, 0, 0, () => k.lathe([[.26, 0], [.26, .2], [.16, .28], [0, .28]], { axis: 'x', n: pick(f, 10, 12, 6), m: 'trim' })) }))
      k.at(-.68, 0, 0, () => k.rod(.5, 1.36, { axis: 'x', m: 'frame', b: 0 })); for (let i = 0; i < 5; i++) k.at((i - 2) * .27, 0, 0, () => k.lathe([[.5, -.13], [.64, -.1], [.68, 0], [.64, .1], [.5, .13]], { axis: 'x', n: 14, m: i === 1 ? 'accent' : 'metal', soft: true }))
      k.tube([[.27, .1, .66], [.3, -.5, .72], [.5, -.92, .86]], .12, { m: 'metal' }); k.at(.52, -.9, .84, () => k.lathe([[.16, -.12], [.2, 0], [.16, .14], [0, .14]], { n: 8, m: 'trim' }))
    })
  }, { drop: .7 })
}

/** Open shelves with shells. */
parts.racks = (k, o) => {
  const f = o.side
  const shell = () => { k.lathe([[.1, 0], [.21, 0], [.21, .06], [.18, .1], [.18, .6]], { axis: 'z', n: 10, m: isRed(f) ? 'trim' : 'metal' }); k.lathe([[.2, .58], [.2, .74], [.15, 1.02], [0, 1.24]], { axis: 'z', n: 10, m: pick(f, 'panel', 'trim', 'trim') }) }
  seat(k, o, 2.5, 1.4, () => {
    k.mirror(() => k.at(1.12, 0, 0, () => slice(k, pick(f, [[-.62, 0], [.62, 0], [.62, 1.5], [.4, 1.74], [-.62, 1.74]], [[-.62, 0], [.7, 0], [.2, 1.86], [-.62, 1.5]], [[-.5, 0], [.5, 0], [.68, .9], [.5, 1.8], [-.5, 1.8], [-.68, .9]]), .2, { m: 'main', b: .06 })))
    k.at(0, .84, -.52, () => k.box(2.06, 1.6, .1, { m: 'ink', b: 0 })); k.at(0, .84, -.62, () => { k.box(2.06, 1.64, .12, { m: 'panel', b: .04 }); for (const y of [-.4, .4]) k.at(0, y, -.08, () => k.box(1.9, .2, .1, { m: 'frame', b: .03 })) }); for (const y of [.1, .86]) k.at(0, y, -.04, () => k.box(2.06, .12, 1.06, { m: 'frame', b: .03 })); k.at(0, 1.66, -.12, () => k.box(2.34, .16, .9, { m: isRed(f) ? 'trim' : 'frame', b: .05 }))
    for (let i = 0; i < 4; i++) { k.at((i - 1.5) * .5, .4, -.5, shell); if (i !== 2) k.at((i - 1.5) * .5, 1.16, -.5, shell) }
    k.at(0, .52, .5, () => k.box(2.1, .1, .1, { m: 'metal', b: .02 }))
  }, { drop: .7 })
}
