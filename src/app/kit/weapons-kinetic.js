// The guns that throw metal. Root (the trunnion) at 0,0,0, pointing along +Z, for a medium turret, as in weapons.js.
// Each side shares the mechanism and has its own shroud, proportions and muzzle.
import { rect, oval, inset, both, scaled } from './shape.js'

export const weapons = {}

const PI = Math.PI
const side = f => ({ red: f === 'soviet' || f === 'sand', blue: f === 'allied' })

// ---------------------------------------------------------------- small helpers
/** A turned shape along the barrel. */
const turn = (k, prof, m = 'main', o = {}) => k.lathe(prof, { axis: 'z', m, ...o })
/** A body along the barrel: rings [z, outline of [x, y], bright edge]. */
const along = (k, rings, m = 'main', o = {}) => k.at(0, 0, 0, () => k.loft(rings.map(([y, p, hi]) => ({ y, p: p.map(([a, b]) => [a, -b]), hi })), { m, ...o }), [PI / 2, 0, 0])
/** An outline of [x, y] that stands across the barrel, h thick, its worn edge to the front. */
const wall = (k, z, p, h, m = 'main', o = {}) => k.at(0, 0, z, () => k.plate(p.map(([a, b]) => [a, -b]), h, { m, ...o }), [PI / 2, 0, 0])
/** The black mouth of a barrel: r wide, at z. The barrel before it must end open, on the radius r. */
const hole = (k, r, z, deep = .3, o = {}) => turn(k, [[r, z], [r, z - deep], [0, z - deep]], 'ink', o)
/** A ring around a barrel. */
const band = (k, r, z, w = .24, m = 'trim', o = {}) => turn(k, [[r - .1, z], [r, z + .04], [r, z + w - .04], [r - .1, z + w]], m, o)
/** A barrel with ribs: n rings between z0 and z1, at the end t times as thick as at the start. */
const ribs = (k, r0, r1, z0, z1, n, m = 'metal', t = 1, o = {}) => {
  const s = (z1 - z0) / n, prof = []
  for (let i = 0; i < n; i++) { const q = 1 + (t - 1) * i / n; prof.push([r0 * q, z0 + i * s], [r1 * q, z0 + (i + .12) * s], [r1 * q, z0 + (i + .58) * s], [r0 * q, z0 + (i + .7) * s]) }
  return turn(k, [...prof, [r0 * t, z1]], m, o)
}
/** A hexagon, standing on a corner, or flat on a side. */
const hex = (rx, ry = rx, flat = false) => oval(rx, ry, 6, flat ? PI / 6 : 0)
/** Places n times around the barrel. */
const round = (k, n, fn, from = 0) => { for (let i = 0; i < n; i++) k.at(0, 0, 0, () => fn(i), [0, 0, from + i / n * PI * 2]) }
/** Petals that open around a mouth at z: r how far out they start, l how long. Each ends in a V. */
const petals = (k, n, r, l, z, m = 'trim', open = .32, w = 1) => round(k, n, () => k.at(0, r, z, () => k.at(0, 0, 0, () => {
  const a = r * 1.15 * w, p = [[-a * .62, 0], [a * .62, 0], [a, l * .55], [a * .62, l], [0, l * .8], [-a * .62, l], [-a, l * .55]]
  k.at(0, -.08, 0, () => k.plate(p, .16, { m, b: .05, low: true }))
}, [-open, 0, 0])))
/** A belt of rounds through places [x, y] at one z: they lie along the barrel. */
const belt = (k, pts, n, z, l = .95, r = .12, m = 'trim') => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = seg.reduce((a, b) => a + b, 0)
  for (let i = 0; i < n; i++) {
    let d = i / (n - 1) * all, j = 0
    while (j < seg.length - 1 && d > seg[j]) d -= seg[j++]
    const t = d / seg[j], x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t
    k.at(x, y, z, () => turn(k, [[0, -l / 2], [r, -l / 2], [r, l * .16], [r * .62, l * .24], [r * .55, l * .4], [0, l * .5]], m, { n: 8 }))
  }
}
/** A bent chain of plates that carries rounds, through places [x, y, z]. w across, h thick. */
const chute = (k, pts, w, h, m = 'metal', rib = 'frame') => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy)
    k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2], () => k.box(l * .98, h * (i % 2 ? .86 : 1.06), w * (i % 2 ? .9 : 1), { m: i % 2 ? rib : m, b: .05 }), [0, 0, Math.atan2(dy, dx)])
  }
}
/** Points on an arc in the plane across the barrel. */
const arc = (x, y, z, rx, ry, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, z] })
/** Three cuts of 30 degrees, as the feathers of the badge: a plate that lies flat, from z0 to z1, w wide, the long side at -x. */
const feather = (w, z0, z1, n = 3) => {
  const p = [[-w / 2, z0], [w / 2, z0]], s = w / n
  for (let i = 0; i < n; i++) { const x = w / 2 - i * s, z = z1 - (n - 1 - i) * s * 1.6; p.push([x, z - s * .9], [x - s, z]) }
  return p
}
/** Bolts on a wall across the barrel. */
const studs = (k, z, places, r = .1, m = 'trim') => k.bolts(places.map(([x, y]) => [x, y, z]), r, { dir: 'z', m })
/** The badge's shield: broad shoulders, a blunt point below. */
const shield = (w, h) => both([[0, h * .56], [w * .3, h * .5], [w * .47, h * .4], [w * .5, h * .05], [w * .38, -h * .3], [w * .16, -h * .46], [0, -h * .52]])

// ---------------------------------------------------------------- machine gun: a belt, a box, a tube full of holes
weapons.mg = (k, f) => {
  const { red, blue } = side(f), len = red ? 6.2 : blue ? 6.8 : 7
  if (red) {
    turn(k, [[0, -.5], [.95, -.5], [1, 0], [.9, .5], [0, .5]], 'frame', { n: 14 })
    // the shield, with its gold rim
    k.at(0, .22, .62, () => {
      wall(k, -.06, shield(3.7, 2.5), .16, 'trim', { b: .05 })
      wall(k, .06, shield(3.35, 2.16), .24, 'main', { b: .1 })
      studs(k, .3, [[-1.3, .66], [-1, .74], [1.3, .66], [1, .74], [-1.22, -.28], [1.22, -.28], [-1.02, -.52], [1.02, -.52]], .1)
    }, [-.16, 0, 0])
    // receiver and its lid
    k.at(0, -.02, 1.75, () => k.box(1.06, 1, 2.1, { m: 'frame', b: .1 }))
    k.at(0, .42, 1.7, () => k.loft([{ y: 0, p: rect(1.2, 1.9, .1) }, { y: .3, p: rect(1.14, 1.8, .1) }, { y: .42, p: rect(.8, 1.5, .1), hi: true }], { m: 'main' }))
    k.at(0, .84, 1.15, () => k.box(.86, .16, .22, { m: 'trim', b: .04 }))
    k.at(.58, -.02, 1.9, () => { k.box(.14, .3, .8, { m: 'ink', b: 0 }); k.at(.1, 0, -.2, () => k.box(.26, .2, .2, { m: 'trim', b: .04 })) })
    k.moving('recoil', [0, 0, 0], () => {
      band(k, .64, 2.7, .34, 'main', { hi: [1] })
      turn(k, [[.5, 3], [.5, 5.1], [.42, 5.2], [.26, 5.2]], 'metal', { hi: [1] })
      k.one(() => { for (let i = 0; i < 4; i++) round(k, 8, () => k.at(0, .49, 3.34 + i * .46, () => k.lathe([[.15, 0], [.15, .03], [0, .03]], { m: 'ink', n: 8 })), i % 2 * PI / 8) })
      turn(k, [[.26, 5.15], [.26, 5.5], [.3, 5.52], [.34, 5.56], [.55, len - .16], [.55, len], [.36, len]], 'trim', { hi: [4], n: 14 })
      hole(k, .36, len, .4)
    })
    // box and belt
    k.at(-1.62, -.22, 1.75, () => {
      k.box(.95, 1.15, 1.6, { m: 'panel', b: .12 })
      for (const z of [-.5, .5]) k.at(0, 0, z, () => k.box(1.03, 1.2, .16, { m: 'trim', b: .04 }))
      k.at(.6, -.2, 0, () => k.box(.5, .34, .8, { m: 'frame', b: .05 }))
    })
    belt(k, [[-1.62, .36], [-1.55, .66], [-1.25, .8], [-.95, .7], [-.7, .5], [-.5, .3]], 6, 1.75, 1.1, .15)
  } else if (blue) {
    // six barrels that turn
    k.loft([{ y: -.7, p: both([[.7, -.4], [.9, 0], [.8, .9], [.5, 1.2], [0, 1.2]].reverse()) }, { y: 0, p: both([[1.1, -.4], [1.15, .2], [1.05, 1], [.7, 1.4], [0, 1.4]].reverse()) }, { y: .62, p: both([[.9, -.4], [.95, .1], [.8, .8], [.5, 1.1], [0, 1.1]].reverse()) }, { y: .72, p: both([[.8, -.4], [.85, .1], [.7, .7], [.45, 1], [0, 1]].reverse()), hi: true }], { m: 'main' })
    turn(k, [[.5, 1], [.86, 1.1], [.9, 1.2], [.9, 1.85], [.78, 2], [.3, 2]], 'frame', { n: 18, hi: [3] })
    // the cover: two swept plates with feather tips
    k.mirror(() => k.at(.46, .74, 0, () => k.at(0, 0, 0, () => k.plate(feather(.84, .5, 3.7), .18, { m: 'frame', b: .06 }), [0, 0, -.42])))
    k.at(0, .8, 1.35, () => { k.box(.42, .4, 1.3, { m: 'main', b: .08 }); k.at(0, .02, .66, () => turn(k, [[.2, 0], [.2, .1], [.12, .16], [0, .16]], 'trim', { n: 12 })) })
    k.moving('spin', [0, 0, 0], () => {
      turn(k, [[.2, 1.9], [.2, len - .6]], 'frame', { n: 8 })
      round(k, 6, () => k.at(0, .43, 1.9, () => { turn(k, [[.19, 0], [.19, len - 2.25], [.23, len - 2.2], [.23, len - 1.9], [.13, len - 1.9]], 'metal', { n: 10, hi: [3] }); hole(k, .13, len - 1.9, .2, { n: 8 }) }))
      for (const [z, m, r] of [[2.5, 'frame', .74], [4.1, 'main', .74]]) turn(k, [[.2, z], [r - .05, z], [r, z + .05], [r, z + .26], [r - .05, z + .31], [.2, z + .31]], m, { n: 18 })
      turn(k, [[.2, len - .85], [.7, len - .85], [.78, len - .78], [.78, len - .4], [.7, len - .32], [.2, len - .32]], 'trim', { n: 18, hi: [3] })
    })
    // box and bent feed
    k.at(1.75, -.15, 1.05, () => { k.plate(rect(.95, 1.9, .2), .1, { m: 'frame' }); k.at(0, -.55, 0, () => k.loft([{ y: 0, p: rect(.8, 1.5, .1) }, { y: .25, p: rect(1.04, 1.9, .16) }, { y: 1.1, p: rect(1.04, 1.9, .16) }, { y: 1.2, p: rect(.88, 1.74, .12), hi: true }], { m: 'frame' })); k.at(0, .67, .1, () => k.box(.5, .08, .9, { m: 'trim', b: .02 })) })
    chute(k, arc(1.05, .55, 1.5, .62, .55, .1, PI * .92, 6), .7, .3)
  } else {
    // folded plates: a hexagon that narrows, a tall crest, red petals
    wall(k, -.3, hex(1.15, 1.05, true), .5, 'frame', { b: .12 })
    k.at(0, -.55, .55, () => k.plate([[-.95, -.6], [.95, -.6], [1.3, .1], [.62, .8], [0, .45], [-.62, .8], [-1.3, .1]], 1.1, { b: .12, low: true }))
    along(k, [[.7, hex(.7, .66, true)], [2.6, hex(.6, .56, true)], [2.7, hex(.52, .48, true), true]], 'frame')
    // crest
    k.at(0, .5, 1.1, () => k.at(-.1, 0, 0, () => k.plate([[0, -.6], [.35, -.75], [1.05, -1.1], [.7, -.35], [.42, .9], [0, 1.5]], .2, { m: 'trim', b: .05, low: true }), [0, 0, PI / 2]))
    k.moving('recoil', [0, 0, 0], () => {
      along(k, [[2.6, hex(.6, .6)], [5.5, hex(.4, .4)], [5.6, hex(.32, .32), true]])
      k.one(() => { for (let i = 0; i < 4; i++) round(k, 6, () => k.at(0, .5 - i * .037, 3.15 + i * .62, () => k.at(0, 0, 0, () => k.plate([[0, -.24], [.11, 0], [0, .24], [-.11, 0]], .05, { m: 'ink', b: 0 }), [.06, 0, 0])), PI / 6) })
      for (const [z, r] of [[2.62, .72], [5.05, .54]]) along(k, [[z, hex(r)], [z + .26, hex(r)]], 'frame')
      turn(k, [[.26, 5.5], [.24, 6], [.3, 6.4], [.2, 6.4]], 'frame', { n: 10 })
      hole(k, .2, 6.4, .2, { n: 10 })
      petals(k, 5, .2, 1.25, 5.8, 'trim', .3, 1.5)
    })
    k.at(-1.5, -.1, 1.75, () => {
      along(k, [[-.8, hex(.66, .62, true)], [.7, hex(.66, .62, true)], [.8, hex(.56, .52, true), true]], 'frame')
      k.at(0, .5, -.05, () => k.plate([[-.42, -.7], [.42, -.7], [.5, .3], [.25, .75], [0, .5], [-.25, .75], [-.5, .3]], .16, { b: .05 }))
    })
    belt(k, [[-1, .3], [-.86, .56], [-.6, .62], [-.42, .42]], 4, 1.75, 1.1, .15, 'metal')
    k.at(-.85, -.15, 1.75, () => k.box(.5, .3, .7, { m: 'metal', b: .05 }))
  }
  return { mouth: [[0, 0, len + .1]], len }
}

/** The cone at the end of an autocannon, with slots: r the barrel, w how wide it opens, up to z. */
const cone = (k, r, w, z, n) => {
  turn(k, [[r, z - 1.3], [r * 1.5, z - 1.22], [r * 1.5, z - 1], [r * 1.2, z - .95], [w, z - .16], [w * .96, z], [w * .66, z]], 'trim', { n, hi: [5] })
  hole(k, w * .66, z, .4, { n })
  k.one(() => round(k, 6, () => k.at(0, (r * 1.2 + w) / 2, z - .54, () => k.box(.12, .08, .42, { m: 'ink', b: 0 }), [-Math.atan2(w - r * 1.2, .79), 0, 0]), PI / 6))
}

// ---------------------------------------------------------------- autocannon: ribs on the barrel, a cone at the end, a big drum with a bent feed
weapons.auto = (k, f) => {
  const { red, blue } = side(f), len = red ? 7.2 : blue ? 9.4 : 8.8
  if (red) {
    // two fat barrels, two drums
    along(k, [[-.5, oval(1.25, .8, 16)], [.35, oval(1.42, .92, 16)], [.75, oval(1.3, .8, 16)], [.85, oval(1.16, .68, 16), true]], 'main', { soft: true })
    k.mirror(() => {
      k.at(.56, 0, 1.55, () => { k.box(.82, .96, 1.7, { m: 'frame', b: .1 }); k.at(0, .44, .1, () => k.box(.66, .2, 1.1, { m: 'main', b: .06 })) })
      k.moving('recoil', [0, 0, 0], () => k.at(.56, 0, 0, () => {
        turn(k, [[.44, 2.3], [.44, 2.6], [.38, 2.66], [.3, 2.66]], 'trim', { n: 14, hi: [1] })
        ribs(k, .27, .4, 2.66, 4.5, 6, 'metal', .86)
        turn(k, [[.27, 4.5], [.24, len - 1.2]], 'main', { n: 12 })
        cone(k, .24, .44, len, 14)
      }))
      // drum, its hanger and its feed
      k.at(1.72, -.02, 1.5, () => {
        k.at(-.4, 0, 0, () => k.box(.5, .5, .6, { m: 'frame', b: .06 }))
        k.lathe([[0, -.42], [.76, -.42], [.88, -.32], [.88, .32], [.76, .42], [.5, .42], [.46, .34], [0, .34]], { axis: 'x', m: 'panel', n: 20, hi: [1, 3] })
        k.lathe([[.84, -.11], [.94, -.09], [.94, .09], [.84, .11]], { axis: 'x', m: 'trim', n: 20 })
        k.lathe([[0, .3], [.26, .3], [.26, .46], [.18, .54], [0, .54]], { axis: 'x', m: 'trim', n: 12, hi: [2] })
      })
      chute(k, arc(1.12, .5, 1.5, .56, .6, .25, PI * .96, 5), .62, .26, 'metal', 'frame')
    })
    studs(k, .84, [[-.98, .34], [-.98, -.34], [.98, .34], [.98, -.34]], .1)
  } else if (blue) {
    // one long barrel out of a slotted box, a tall box magazine
    k.at(0, -.56, 0, () => k.loft([{ y: 0, p: both([[0, 2.2], [.42, 2.2], [.62, 1.8], [.8, -.4]]) }, { y: .5, p: both([[0, 2.6], [.5, 2.6], [.74, 2.1], [.95, -.4]]) }, { y: 1.05, p: both([[0, 2.4], [.46, 2.4], [.66, 1.9], [.85, -.4]]) }, { y: 1.18, p: both([[0, 2.2], [.34, 2.2], [.52, 1.75], [.7, -.3]]), hi: true }], { m: 'main' }))
    k.mirror(() => k.at(.86, .3, 0, () => k.at(0, 0, 0, () => k.plate(feather(.9, -.35, 1.75), .16, { m: 'panel', b: .05 }), [0, 0, -.5])))
    k.at(.1, .62, .95, () => { k.box(.5, .4, 1.1, { m: 'frame', b: .07 }); k.at(0, .03, .5, () => { turn(k, [[.24, 0], [.24, .16], [.16, .22]], 'frame', { n: 12 }); turn(k, [[.17, .12], [.12, .2], [0, .23]], 'trim', { n: 12 }) }) })
    k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, 3.6, () => k.box(.92, .8, 2.3, { m: 'main', b: .12 }))
      k.one(() => { for (let i = 0; i < 4; i++) { const z = 2.95 + i * .48; k.at(0, .41, z, () => k.box(.5, .04, .22, { m: 'ink', b: 0 })); k.mirror(() => k.at(.47, 0, z, () => k.box(.04, .42, .22, { m: 'ink', b: 0 }))) } })
      turn(k, [[.42, 4.7], [.42, 4.95], [.36, 5], [.26, 5]], 'frame', { hi: [1] })
      ribs(k, .22, .35, 5, len - 1.25, 7, 'metal', .84)
      cone(k, .22, .44, len, 16)
    })
    // the box leans back, its feed bends over; it is on the right, the hull's eye looks out on the left
    k.at(1.75, -.62, 1.3, () => {
      k.loft([{ y: 0, p: rect(.8, 1.5, .12) }, { y: .25, p: rect(1.05, 1.9, .18) }, { y: 1.35, p: scaled(rect(1.05, 1.9, .18), 1, 1, 0, -.18) }, { y: 1.47, p: scaled(rect(.9, 1.74, .16), 1, 1, 0, -.2), hi: true }], { m: 'frame' })
      k.at(.5, .7, -.08, () => k.box(.12, .26, 1.3, { m: 'trim', b: .03 }))
      k.at(.12, 1.5, -.2, () => k.box(.4, .1, 1.1, { m: 'trim', b: .03 }))
      k.at(-.7, .5, 0, () => k.box(.6, .3, .7, { m: 'metal', b: .05 }))
    })
    chute(k, arc(1.08, .7, 1.25, .68, .6, PI * .08, PI * .96, 6), .84, .28)
  } else {
    // a slim barrel with rings, a six-sided drum with a flower on it
    wall(k, -.35, hex(1.1, .98, true), .5, 'frame', { b: .12 })
    along(k, [[.1, hex(.86, .8, true)], [.9, hex(.86, .8, true)], [2.5, hex(.58, .54, true)], [2.62, hex(.48, .44, true), true]])
    k.at(0, .62, .35, () => k.plate([[-.62, -.75], [.62, -.75], [.8, .2], [.42, 1.2], [0, .85], [-.42, 1.2], [-.8, .2]], .22, { m: 'frame', b: .07 }), [.14, 0, 0])
    k.moving('recoil', [0, 0, 0], () => {
      turn(k, [[.42, 2.5], [.42, 2.85], [.34, 2.9]], 'metal', { n: 12 })
      ribs(k, .3, .48, 2.9, 6.4, 7, 'frame', .66)
      turn(k, [[.2, 6.4], [.18, len - 1.2]], 'main', { n: 12 })
      along(k, [[len - 1.35, hex(.24)], [len - 1.2, hex(.34)], [len - 1, hex(.3)], [len - .12, hex(.5)], [len, hex(.42), true]], 'trim')
      turn(k, [[.28, len + .015], [0, len + .015]], 'ink', { n: 6 })
    })
    k.at(-1.55, -.02, 1.3, () => {
      k.at(.5, 0, 0, () => k.box(.7, .44, .7, { m: 'metal', b: .06 }))
      k.at(-.42, 0, 0, () => {
        k.at(0, 0, 0, () => k.loft([{ y: 0, p: hex(.86, .86) }, { y: .09, p: hex(.95, .95) }, { y: .75, p: hex(.95, .95) }, { y: .84, p: hex(.86, .86), hi: true }], { m: 'frame' }), [0, 0, -PI / 2])
        k.at(.3, 0, 0, () => k.loft([{ y: 0, p: hex(1.02) }, { y: .24, p: hex(1.02) }], { m: 'main' }), [0, 0, -PI / 2])
        k.at(-.02, 0, 0, () => { k.at(0, 0, 0, () => k.plate(hex(.74, .74), .06, { b: .03 }), [0, 0, PI / 2]); k.at(-.05, 0, 0, () => k.around(5, () => k.at(0, 0, .3, () => k.plate([[-.1, -.2], [.1, -.2], [.24, .1], [.13, .3], [0, .2], [-.13, .3], [-.24, .1]], .06, { m: 'trim', b: 0 }))), [0, 0, PI / 2]) })
      })
    })
    chute(k, arc(-1.03, .66, 1.3, .6, .52, PI * .9, .1, 5), .66, .24, 'metal', 'frame')
  }
  return { mouth: red ? [[-.56, 0, len + .1], [.56, 0, len + .1]] : [[0, 0, len + .1]], len }
}

// ---------------------------------------------------------------- flak: barrels in a cradle that looks at the sky
weapons.flak = (k, f) => {
  const { red, blue } = side(f), up = .36, len = red ? 5.6 : blue ? 7.2 : 6.4, py = .7, pz = 1
  /** One barrel of the cradle: sleeve, barrel, cone. */
  const tube = (r, l, m, mm) => {
    turn(k, [[r * 1.6, .5], [r * 1.6, 1.5], [r * 1.35, 1.6], [r, 1.6]], 'metal', { n: 12, hi: [1] })
    k.moving('recoil', [0, 0, 0], () => {
      turn(k, [[r, 1.5], [r * .9, l - .9]], m, { n: 12 })
      band(k, r * 1.35, 2.2, .3, 'frame', { n: 12 })
      if (red || blue) { turn(k, [[r * .9, l - 1.05], [r * 1.3, l - .95], [r * 1.2, l - .8], [r * 2.25, l - .14], [r * 2.15, l], [r * 1.45, l]], mm, { n: 14, hi: [4] }); hole(k, r * 1.45, l, .4, { n: 14 }) }
      else { along(k, [[l - 1.1, hex(r)], [l - .95, hex(r * 1.4)], [l - .75, hex(r * 1.2)], [l - .1, hex(r * 2.3)], [l, hex(r * 2.05), true]], mm); turn(k, [[r * 1.4, l + .015], [0, l + .015]], 'ink', { n: 6 }) }
    })
  }
  /** A tray of rounds that lie beside the breech. */
  const tray = (n, l, r, m, brass = 'trim') => {
    k.at((n - 1) * r * 1.1, -r * 1.2, 0, () => k.box(n * r * 2.3, .16, l * .8, { m, b: .04 }))
    for (let i = 0; i < n; i++) k.at(i * r * 2.2, 0, 0, () => {
      turn(k, [[0, -l / 2], [r, -l / 2], [r, l * .1], [r * .7, l * .22]], brass, { n: 10 })
      turn(k, [[r * .72, l * .2], [r * .6, l * .36], [0, l * .5]], brass === 'trim' ? 'metal' : 'trim', { n: 10 })
    })
  }
  if (red) {
    turn(k, [[0, -.5], [1, -.5], [1.06, -.1], [.96, .3], [0, .3]], 'main', { n: 16, hi: [2] })
    // cheeks with a round trunnion
    k.mirror(() => k.at(1.12, 0, 0, () => {
      k.at(0, 0, 0, () => k.plate([[-.75, -.2], [.1, -.4], [.95, .5], [1.35, .55], [1.4, 1.2], [.95, 1.6], [.4, 1.45], [-.2, .6], [-.75, .3]].map(([y, z]) => [-y, z]), .3, { m: 'main', b: .08 }), [0, 0, -PI / 2])
      k.at(.3, py, pz, () => k.lathe([[.5, 0], [.5, .12], [.42, .2], [.2, .2], [.2, .28], [0, .28]], { axis: 'x', m: 'trim', n: 16, hi: [1] }))
    }))
    k.at(0, py, pz, () => {
      k.at(0, 0, .15, () => k.box(1.96, 1.7, 1.5, { m: 'frame', b: .14 }))
      k.at(0, .86, .1, () => k.box(1.5, .3, 1.1, { m: 'main', b: .08 }))
      for (const y of [-.42, .42]) for (const x of [-.5, .5]) k.at(x, y, 0, () => tube(.25, y < 0 ? len + .8 : len, 'main', 'trim'))
      k.at(0, 0, 2.9, () => k.box(1.7, 1.5, .34, { m: 'frame', b: .1 }))
      k.mirror(() => k.at(1.24, .72, -.1, () => tray(4, 1.7, .2, 'frame'), [0, 0, .42]))
    }, [-up, 0, 0])
  } else if (blue) {
    turn(k, [[0, -.5], [1.05, -.5], [1.2, -.4], [1.2, .1], [1.05, .22], [0, .22]], 'frame', { n: 24, hi: [3] })
    k.mirror(() => k.at(1.05, 0, 0, () => {
      k.at(0, 0, 0, () => k.plate([[-.7, -.3], [.35, -.3], [1.25, .3], [1.45, 1.5], [1.05, 1.9], [.75, 1.4], [-.1, .9], [-.7, .5]].map(([y, z]) => [-y, z]), .26, { m: 'main', b: .08 }), [0, 0, -PI / 2])
      k.at(.26, py, pz, () => k.lathe([[.42, 0], [.42, .1], [.34, .16], [.24, .16], [.24, .1], [0, .1]], { axis: 'x', m: 'trim', n: 18, hi: [1] }))
    }))
    k.at(0, py, pz, () => {
      k.at(0, -.6, .1, () => k.loft([{ y: 0, p: both([[0, 1.1], [.5, 1.1], [.8, .6], [.8, -.9]]) }, { y: .3, p: both([[0, 1.5], [.6, 1.5], [.94, .9], [.94, -.9]]) }, { y: 1, p: both([[0, 1.5], [.6, 1.5], [.94, .9], [.94, -.9]]) }, { y: 1.2, p: both([[0, 1.2], [.45, 1.2], [.7, .7], [.7, -.7]]), hi: true }], { m: 'main' }))
      k.mirror(() => k.at(.52, 0, 0, () => {
        tube(.25, len, 'metal', 'trim')
        k.at(0, 0, 3.15, () => k.box(.74, .74, 2.1, { m: 'main', b: .1 }))
        k.one(() => { for (let i = 0; i < 4; i++) { k.at(0, .38, 2.5 + i * .44, () => k.box(.4, .04, .2, { m: 'ink', b: 0 })); k.at(.38, 0, 2.5 + i * .44, () => k.box(.04, .4, .2, { m: 'ink', b: 0 })) } })
      }))
      // the eye between the barrels
      k.at(0, .72, .7, () => { k.box(.62, .5, .9, { m: 'panel', b: .08 }); k.at(0, .02, .42, () => { turn(k, [[.2, 0], [.22, .14], [.15, .2]], 'frame', { n: 12 }); turn(k, [[.16, .1], [.1, .2], [0, .22]], 'trim', { n: 12 }) }) })
      k.mirror(() => k.at(1.24, .3, -.15, () => tray(3, 1.6, .22, 'frame'), [0, 0, .3]))
    }, [-up, 0, 0])
  } else {
    wall(k, -.4, hex(1.2, 1.05, true), .55, 'frame', { b: .12 })
    k.mirror(() => k.at(.92, 0, 0, () => {
      k.at(0, 0, 0, () => k.plate([[-.6, -.2], [.4, -.2], [1.1, .5], [1.75, .3], [1.35, 1.1], [1, 1.5], [.4, 1.2], [-.6, .4]].map(([y, z]) => [-y, z]), .24, { m: 'frame', b: .07 }), [0, 0, -PI / 2])
      k.at(.24, py, pz, () => k.at(0, 0, 0, () => k.plate(hex(.42, .42), .2, { m: 'trim', b: .06 }), [0, 0, -PI / 2]))
    }))
    k.at(0, py, pz, () => {
      along(k, [[-.75, hex(.8, .84)], [-.4, hex(.9, .98)], [.8, hex(.9, .98)], [.95, hex(.78, .84), true]])
      // four barrels on a rhombus
      for (const [x, y, l] of [[0, .52, len - .5], [.5, 0, len], [-.5, 0, len], [0, -.52, len + .6]]) k.at(x, y, 0, () => tube(.2, l, 'main', 'trim'))
      along(k, [[3.1, hex(.95, 1)], [3.4, hex(.95, 1)]], 'frame')
      // crest
      k.at(-.1, .82, .1, () => k.at(0, 0, 0, () => k.plate([[0, -.55], [.4, -.7], [1.05, -1.25], [.75, -.4], [.35, .7], [0, .95]], .2, { m: 'trim', b: .05, low: true }), [0, 0, PI / 2]))
      k.mirror(() => k.at(.98, .55, -.1, () => tray(4, 1.5, .17, 'frame', 'metal'), [0, 0, .55]))
    }, [-up, 0, 0])
  }
  const m = (x, y, l) => [x, py + y * Math.cos(up) + l * Math.sin(up), pz - y * Math.sin(up) + l * Math.cos(up)]
  return { mouth: red ? [m(-.5, .42, len), m(.5, .42, len), m(-.5, -.42, len + .8), m(.5, -.42, len + .8)] : blue ? [m(-.52, 0, len), m(.52, 0, len)] : [m(-.5, 0, len), m(.5, 0, len), m(0, .52, len - .5), m(0, -.52, len + .6)], len, dir: [0, Math.sin(up), Math.cos(up)] }
}

// ---------------------------------------------------------------- shotgun: short and very wide, shells in a row on its side
weapons.shotgun = (k, f) => {
  const { red, blue } = side(f), len = red ? 4.7 : blue ? 4.9 : 5
  /** A row of fat shells that stand in a rail: n of them, along the barrel. */
  const shells = (n, r, h, body, foot) => {
    k.at(r * 1.5, -.1, (n - 1) * r * 1.1, () => k.box(r * 2.4, .24, n * r * 1.3, { m: 'metal', b: .04 }))
    k.at(0, -.06, (n - 1) * r * 1.1, () => k.box(r * 2.5, .3, n * r * 2.3, { m: 'frame', b: .05 }))
    // the brass is up, so that it reads from above
    for (let i = 0; i < n; i++) k.at(0, .06, i * r * 2.2, () => { k.lathe([[r, 0], [r, h * .62]], { m: body, n: 12 }); k.lathe([[r, h * .6], [r * 1.02, h * .88], [r * 1.12, h * .9], [r * 1.12, h], [r * .5, h], [r * .5, h * .94], [0, h * .94]], { m: foot, n: 12 }) })
  }
  if (red) {
    // three pipes behind one gold lip
    along(k, [[-.5, oval(1.3, .8, 16)], [.3, oval(1.5, .95, 16)], [.6, oval(1.4, .85, 16)], [.7, oval(1.28, .74, 16), true]], 'frame', { soft: true })
    k.at(0, -.6, 1.35, () => k.loft([{ y: 0, p: rect(2.5, 1.7, .3) }, { y: .3, p: rect(2.8, 1.9, .3) }, { y: .85, p: rect(2.8, 1.9, .3) }, { y: 1.24, p: rect(2.1, 1.7, .3) }, { y: 1.34, p: rect(1.94, 1.54, .3), hi: true }], { m: 'main' }))
    k.at(0, .76, 1.3, () => { k.box(.9, .14, .9, { m: 'panel', b: .05 }); k.bolts([[-.32, .06, -.3], [.32, .06, -.3], [-.32, .06, .3], [.32, .06, .3]], .1, { m: 'trim' }) })
    k.moving('recoil', [0, 0, 0], () => {
      for (const x of [-.86, 0, .86]) k.at(x, 0, 0, () => { turn(k, [[.42, 2.2], [.42, len - .6]], 'metal', { n: 14 }) })
      // the grip that slides
      k.at(0, -.06, 3, () => k.box(2.86, .98, .84, { m: 'panel', b: .14 }))
      k.one(() => { for (const z of [2.78, 3, 3.22]) k.at(0, .44, z, () => k.box(2.3, .05, .1, { m: 'ink', b: 0 })) })
      const lip = [[-1.1, .66], [1.1, .66], [1.5, .3], [1.5, -.3], [1.1, -.66], [-1.1, -.66], [-1.5, -.3], [-1.5, .3]]
      along(k, [[len - .85, scaled(lip, .86, .8)], [len - .7, lip], [len - .14, lip], [len, scaled(lip, .94, .88), true]], 'trim')
      k.one(() => { for (const x of [-1.2, -1.02, 1.02, 1.2]) k.at(x, .5, len - .42, () => k.box(.06, .34, .5, { m: 'ink', b: 0 })) })
      for (const x of [-.86, 0, .86]) k.at(x, 0, len, () => { turn(k, [[.44, -.02], [.42, .07], [.35, .07]], 'metal', { n: 14 }); turn(k, [[.36, .05], [0, .05]], 'ink', { n: 14 }) })
    })
    k.at(-1.72, -.1, .62, () => shells(4, .25, .95, 'main', 'trim'), [0, 0, .12])
    k.at(1.5, .1, 1.3, () => { k.box(.4, .3, 1, { m: 'ink', b: .02 }); k.at(.3, 0, .1, () => k.rod(.14, .6, { m: 'trim', axis: 'x' })) })
  } else if (blue) {
    // one flat mouth that spreads
    const m = (w, h) => [[-w * .4, h / 2], [w * .4, h / 2], [w / 2, h * .22], [w / 2, -h * .22], [w * .4, -h / 2], [-w * .4, -h / 2], [-w / 2, -h * .22], [-w / 2, h * .22]]
    turn(k, [[0, -.5], [1, -.5], [1.12, -.4], [1.12, .3], [1, .42], [0, .42]], 'frame', { n: 24, hi: [3] })
    along(k, [[.2, m(1.9, 1.1)], [.5, m(2.2, 1.36)], [2.1, m(2.3, 1.36)], [2.24, m(2.1, 1.16), true]])
    k.mirror(() => k.at(.62, .7, .45, () => k.plate(feather(1, 0, 2.1), .16, { m: 'panel', b: .05 })))
    k.at(.0, .78, 1.1, () => { k.box(.5, .36, 1, { m: 'frame', b: .07 }); k.at(0, .02, .46, () => { turn(k, [[.2, 0], [.22, .12], [.15, .18]], 'frame', { n: 12 }); turn(k, [[.16, .1], [.1, .18], [0, .2]], 'trim', { n: 12 }) }) })
    k.moving('recoil', [0, 0, 0], () => {
      along(k, [[2.1, m(1.9, .96)], [2.7, m(2, .96)], [len - .6, m(2.8, 1.12)]], 'metal')
      k.one(() => { for (const x of [-.66, -.22, .22, .66]) k.at(x, .53, 3.4, () => k.box(.2, .06, .9, { m: 'ink', b: 0 }), [0, x * .22, 0]) })
      along(k, [[len - .85, m(2.8, 1.24)], [len - .7, m(3.2, 1.5)], [len - .14, m(3.3, 1.56)], [len, m(3.1, 1.36), true]], 'trim')
      wall(k, len - .01, m(2.8, 1.04), .03, 'ink', { b: 0 })
      for (const x of [-.68, 0, .68]) k.at(x, 0, len - .02, () => k.box(.2, 1, .2, { m: 'trim', b: .04 }))
      k.mirror(() => k.at(1.22, .1, 3.3, () => k.box(.2, .62, 1.7, { m: 'main', b: .06 }), [0, .2, 0]))
    })
    k.at(-1.48, -.15, .75, () => shells(4, .24, .9, 'accent', 'trim'), [0, 0, .1])
  } else {
    // five short barrels, spread as a fan
    wall(k, -.4, hex(1.2, 1, true), .5, 'frame', { b: .12 })
    const fan = both([[0, 2.2], [.8, 2.05], [1.42, 1.7], [1.1, .3], [.8, -.1]])
    k.at(0, -.52, 0, () => k.loft([{ y: 0, p: scaled(fan, .86) }, { y: .3, p: fan }, { y: .74, p: fan }, { y: 1.02, p: inset(fan, .1), hi: true }], { m: 'main' }))
    k.at(0, .48, .25, () => k.plate([[-.55, -.4], [.55, -.4], [.95, .9], [.5, 1.6], [0, 1.2], [-.5, 1.6], [-.95, .9]], .2, { m: 'frame', b: .06 }))
    k.at(0, .7, .85, () => k.around(5, () => k.at(0, 0, .24, () => k.plate([[-.08, -.16], [.08, -.16], [.21, .1], [.11, .28], [0, .18], [-.11, .28], [-.21, .1]], .1, { m: 'trim', b: .02 })), PI))
    k.moving('recoil', [0, 0, 0], () => {
      for (let i = -2; i <= 2; i++) k.at(0, 0, .2, () => {
        const l = len - .2
        along(k, [[1.7, hex(.34)], [l - .75, hex(.29)]], 'main')
        along(k, [[l - .85, hex(.34)], [l - .7, hex(.43)], [l - .12, hex(.46)], [l, hex(.38), true]], 'frame')
        turn(k, [[.27, l + .015], [0, l + .015]], 'ink', { n: 6 })
      }, [0, i * .22, 0])
      // the leaf of the fan: five folds, each with a V at its end, and a red band across
      for (let i = -2; i <= 2; i++) k.at(0, 0, .2, () => {
        k.at(0, .3, 0, () => k.plate([[-.18, 1.4], [.18, 1.4], [.4, 3.6], [0, 3.15], [-.4, 3.6]], .16, { m: 'panel', b: .05 }))
        k.at(0, 0, 2.55, () => k.box(.62, .98, .3, { m: 'trim', b: .06 }))
      }, [0, i * .22, 0])
    })
    k.at(-1.5, -.1, .1, () => shells(4, .22, .9, 'panel', 'metal'), [0, -.3, .14])
  }
  return { mouth: red ? [-.86, 0, .86].map(x => [x, 0, len + .1]) : blue ? [[-.8, 0, len + .1], [.8, 0, len + .1]] : [-2, -1, 0, 1, 2].map(i => [Math.sin(i * .22) * (len - .1), 0, .2 + Math.cos(i * .22) * (len - .1)]), len }
}

/** A scope: a tube with a wide front, on two rings. l long, r thick. It stands on y = 0. */
const scope = (k, f, r, l) => {
  const { red, blue } = side(f), y = r * 1.75
  for (const z of [-l * .2, l * .16]) { k.at(0, y * .42, z, () => k.box(r * 1.1, y * .9, .26, { m: 'frame', b: .04 })); if (!blue) k.at(0, y, 0, () => band(k, r * 1.05, z - .14, .28, 'trim', { n: 12 })) }
  k.at(0, y, 0, () => {
    if (blue) {
      k.at(0, 0, -.05, () => k.box(r * 1.9, r * 1.8, l * .8, { m: 'frame', b: r * .22 }))
      k.at(0, 0, l * .4, () => k.box(r * 2.4, r * 2.3, l * .26, { m: 'main', b: r * .24 }))
      turn(k, [[r * .86, l * .52], [r * .86, l * .56], [r * .74, l * .56]], 'metal', { n: 16 }); turn(k, [[r * .76, l * .54], [r * .4, l * .57], [0, l * .58]], 'trim', { n: 16 })
    } else {
      const n = red ? 14 : 6
      turn(k, [[0, -l / 2], [r * .8, -l / 2], [r * .95, -l * .47], [r * .95, -l * .34], [r * .7, -l * .28], [r * .7, l * .14], [r * 1.15, l * .3], [r * 1.15, l * .46], [r * 1.05, l * .5], [r * .86, l * .5]], red ? 'frame' : 'panel', { n, hi: [2, 7] })
      turn(k, [[r * .88, l * .47], [r * .5, l * .5], [0, l * .51]], 'glass', { n })
      k.at(0, r * .7, -l * .06, () => k.lathe([[r * .42, 0], [r * .42, r * .5], [0, r * .5]], { m: 'metal', n: 8 }))
    }
  })
}

// ---------------------------------------------------------------- rifle: slim, with a scope on top and a magazine that sticks out
weapons.rifle = (k, f) => {
  const { red, blue } = side(f), len = red ? 8 : blue ? 8.8 : 8.6
  /** A magazine of n plates that bends forward, out to the left. */
  const magazine = (n, w, l, bend, m, end) => { let y = 0, z = 0, a = 0; for (let i = 0; i < n; i++) { k.at(0, y, z, () => k.box(w, .5, l, { m: i === n - 1 ? end : m, b: .07 }), [a, 0, 0]); a -= bend; y -= Math.cos(a) * .42; z -= Math.sin(a) * .42 } }
  if (red) {
    turn(k, [[0, -.5], [.86, -.5], [.95, -.1], [.88, .3], [.68, .55], [0, .55]], 'main', { n: 14, hi: [3] })
    k.at(0, -.5, 1.75, () => k.loft([{ y: 0, p: rect(.72, 2.6, .1) }, { y: .3, p: rect(.92, 2.8, .12) }, { y: .82, p: rect(.92, 2.8, .12) }, { y: 1.06, p: rect(.6, 2.6, .12), hi: true }], { m: 'main' }))
    k.bolts([[.47, -.1, .8], [.47, -.1, 1.2]], .1, { m: 'trim', dir: 'x' })
    k.at(.46, .12, 1.8, () => { k.box(.06, .26, .9, { m: 'ink', b: 0 }); k.at(.2, 0, -.2, () => k.rod(.12, .46, { m: 'metal', axis: 'x' })) })
    k.at(-.5, -.12, 2, () => magazine(4, .56, .82, .16, 'frame', 'trim'), [0, 0, -1.3])
    k.moving('recoil', [0, 0, 0], () => {
      band(k, .5, 3.05, .3, 'trim', { n: 12 })
      // hand guard: two halves with slots
      k.at(0, 0, 4.15, () => k.box(.84, .86, 1.7, { m: 'panel', b: .16 }))
      k.one(() => { for (const z of [3.7, 4.15, 4.6]) k.mirror(() => k.at(.43, .04, z, () => k.box(.04, .26, .24, { m: 'ink', b: 0 }))) })
      turn(k, [[.36, 4.95], [.36, 5.2], [.27, 5.24], [.25, len - 1.1]], 'metal', { n: 12 })
      k.at(0, .4, 5.9, () => { k.box(.22, .5, .26, { m: 'metal', b: .04 }) })
      turn(k, [[.25, len - 1.25], [.42, len - 1.15], [.42, len - .75], [.28, len - .7], [.28, len - .55], [.46, len - .48], [.46, len - .1], [.4, len], [.2, len]], 'trim', { n: 12, hi: [6] })
      hole(k, .2, len, .25, { n: 12 })
    })
    k.at(0, .5, 1.75, () => scope(k, f, .4, 2.7))
  } else if (blue) {
    k.at(0, -.5, 0, () => k.loft([{ y: 0, p: both([[0, 2.9], [.3, 2.9], [.42, 2.5], [.62, -.4]]) }, { y: .35, p: both([[0, 3.3], [.36, 3.3], [.54, 2.8], [.8, -.4]]) }, { y: .85, p: both([[0, 3.3], [.36, 3.3], [.54, 2.8], [.8, -.4]]) }, { y: 1.02, p: both([[0, 3], [.26, 3], [.4, 2.6], [.64, -.3]]), hi: true }], { m: 'main' }))
    k.mirror(() => k.at(.7, .1, 0, () => k.at(0, 0, 0, () => k.plate(feather(.8, -.3, 1.5), .14, { m: 'panel', b: .05 }), [0, 0, -.6])))
    k.at(-.5, -.1, 1.9, () => { k.at(0, -.5, 0, () => k.box(.5, 1.5, .86, { m: 'frame', b: .1 })); k.at(0, -1.16, 0, () => k.box(.6, .34, .96, { m: 'trim', b: .07 })); k.one(() => { for (const y of [-.4, -.68]) k.at(-.26, y, 0, () => k.box(.04, .1, .6, { m: 'ink', b: 0 })) }) }, [-.2, 0, -1.3])
    k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, 4.4, () => k.box(.7, .66, 2.5, { m: 'main', b: .1 }))
      k.one(() => { for (let i = 0; i < 4; i++) { const z = 3.72 + i * .5; k.at(0, .34, z, () => k.box(.36, .04, .26, { m: 'ink', b: 0 })); k.mirror(() => k.at(.36, 0, z, () => k.box(.04, .34, .26, { m: 'ink', b: 0 }))) } })
      turn(k, [[.25, 5.6], [.22, len - 1]], 'metal', { n: 12 })
      k.at(0, 0, len - .55, () => { k.box(.76, .6, 1.1, { m: 'trim', b: .1 }); k.one(() => { for (const z of [-.22, .16]) { k.mirror(() => k.at(.385, 0, z, () => k.box(.04, .34, .2, { m: 'ink', b: 0 }))); k.at(0, .305, z, () => k.box(.5, .04, .2, { m: 'ink', b: 0 })) } }) })
      turn(k, [[.2, len + .015], [0, len + .015]], 'ink', { n: 12 })
    })
    k.at(0, .46, 1.35, () => scope(k, f, .38, 2.6))
  } else {
    wall(k, -.35, hex(.98, .86, true), .5, 'frame', { b: .1 })
    along(k, [[.1, hex(.72, .66, true)], [1.2, hex(.66, .6, true)], [3, hex(.46, .44, true)], [3.1, hex(.38, .36, true), true]])
    k.mirror(() => k.at(.56, .12, .9, () => k.at(0, 0, 0, () => k.plate([[-.4, -.7], [.3, -.7], [.42, .3], [.25, 1.3], [0, .9], [-.3, 1.2]], .14, { m: 'frame', b: .05 }), [0, 0, -.9])))
    k.at(-.42, -.12, 2, () => magazine(4, .46, .74, .24, 'panel', 'trim'), [0, 0, -1.3])
    k.moving('recoil', [0, 0, 0], () => {
      along(k, [[3, hex(.4)], [3.12, hex(.48)], [5, hex(.38)], [5.12, hex(.3), true]], 'frame')
      k.one(() => { for (let i = 0; i < 3; i++) round(k, 6, () => k.at(0, .42 - i * .025, 3.55 + i * .5, () => k.at(0, 0, 0, () => k.plate([[0, -.2], [.09, 0], [0, .2], [-.09, 0]], .05, { m: 'accent', b: 0 }), [.05, 0, 0])), PI / 6) })
      turn(k, [[.25, 5.1], [.19, len - .9]], 'main', { n: 12 })
      for (const z of [5.9, 6.7]) band(k, .3, z, .2, 'frame', { n: 6 })
      along(k, [[len - 1, hex(.22)], [len - .86, hex(.38)], [len - .5, hex(.3)], [len - .42, hex(.3)], [len - .1, hex(.44)], [len, hex(.38), true]], 'trim')
      turn(k, [[.2, len + .015], [0, len + .015]], 'ink', { n: 6 })
    })
    k.at(0, .5, 1.45, () => scope(k, f, .38, 2.7))
  }
  return { mouth: [[0, 0, len + .1]], len }
}

/** A square bar from a to b, w wide and h high. */
const strut = (k, a, b, w, h, m = 'frame') => {
  const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d)
  k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, () => k.box(w, h, l, { m, b: .05 }), [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), 0])
}
/** A piston from a to b: a thick sleeve and a thin rod. */
const piston = (k, a, b, r = .2) => {
  const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d)
  k.at(...a, () => { k.rod(r, l * .6, { m: 'frame' }); k.at(0, 0, l * .55, () => k.rod(r * .6, l * .45, { m: 'metal' })) }, [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), 0])
}

// ---------------------------------------------------------------- long: a very long thin barrel, held by two stays, with a big slotted end
weapons.long = (k, f) => {
  const { red, blue } = side(f), len = red ? 11.4 : blue ? 12.6 : 12, knot = red ? 6.6 : blue ? 7.4 : 7
  /** The stays: from the sides of the root to a clamp on the barrel, with two rungs. */
  const stays = (x, w, h, m, rungs) => {
    k.mirror(() => strut(k, [x, -.5, .8], [.38, -.2, knot], w, h, m))
    for (const t of rungs) { const q = x + (.38 - x) * t; k.at(0, -.5 + .3 * t, .8 + (knot - .8) * t, () => k.box(q * 2, h * .7, .22, { m, b: .04 })) }
  }
  if (red) {
    turn(k, [[0, -.5], [1.1, -.5], [1.2, -.1], [1.12, .3], [.9, .62], [0, .62]], 'main', { n: 14, hi: [3] })
    k.at(0, -.5, 1.7, () => k.loft([{ y: 0, p: rect(1, 2.4, .14) }, { y: .3, p: rect(1.24, 2.6, .16) }, { y: .9, p: rect(1.24, 2.6, .16) }, { y: 1.12, p: rect(.86, 2.3, .14), hi: true }], { m: 'main' }))
    stays(1.3, .28, .36, 'metal', [.3, .62])
    k.mirror(() => k.at(1.3, -.45, .75, () => { k.lathe([[0, -.4], [.36, -.4], [.36, .2], [.28, .26], [0, .26]], { axis: 'x', m: 'trim', n: 12, hi: [2] }) }))
    k.at(0, 0, knot - .1, () => { k.box(1.1, 1, .6, { m: 'frame', b: .12 }); k.bolts([[-.36, .5, -.14], [.36, .5, -.14], [-.36, .5, .14], [.36, .5, .14]], .09, { m: 'trim' }) })
    k.moving('recoil', [0, 0, 0], () => {
      turn(k, [[.5, 2.9], [.5, 3.6], [.44, 3.7], [.34, 3.7]], 'metal', { hi: [1] })
      turn(k, [[.34, 3.6], [.28, len - 1.9]], 'main', { n: 14 })
      for (const z of [4.4, 4.85]) band(k, .43, z, .24, 'trim', { n: 14 })
      // a wide end with three slots
      const p = [[-.55, .42], [.55, .42], [.86, .2], [.86, -.2], [.55, -.42], [-.55, -.42], [-.86, -.2], [-.86, .2]]
      along(k, [[len - 2.05, scaled(p, .5, .7)], [len - 1.8, p], [len - .14, p], [len, scaled(p, .9, .84), true]], 'trim')
      k.one(() => { for (const z of [-1.45, -.98, -.51]) { k.at(0, .43, len + z, () => k.box(1, .05, .2, { m: 'ink', b: 0 })); k.mirror(() => k.at(.86, 0, len + z, () => k.box(.06, .36, .2, { m: 'ink', b: 0 }))) } })
      turn(k, [[.24, len + .015], [0, len + .015]], 'ink', { n: 12 })
    })
    k.at(-.1, .56, 1.6, () => scope(k, f, .54, 3.3))
  } else if (blue) {
    turn(k, [[0, -.5], [1.05, -.5], [1.18, -.4], [1.18, .2], [1.05, .32], [0, .32]], 'frame', { n: 24, hi: [3] })
    k.at(0, -.52, 0, () => k.loft([{ y: 0, p: both([[0, 3], [.4, 3], [.62, 2.4], [.7, 0]]) }, { y: .35, p: both([[0, 3.5], [.44, 3.5], [.74, 2.8], [.94, 0]]) }, { y: .9, p: both([[0, 3.5], [.44, 3.5], [.74, 2.8], [.94, 0]]) }, { y: 1.1, p: both([[0, 3.2], [.32, 3.2], [.54, 2.5], [.74, .1]]), hi: true }], { m: 'main' }))
    stays(1.3, .24, .32, 'metal', [.45])
    k.mirror(() => k.at(1.15, -.45, .7, () => k.box(.6, .5, .7, { m: 'frame', b: .08 })))
    k.at(0, 0, knot, () => { k.box(1.04, .9, .84, { m: 'frame', b: .14 }); k.at(0, .46, 0, () => k.box(.5, .1, .5, { m: 'trim', b: .03 })) })
    k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, 4.5, () => k.box(.74, .68, 2.1, { m: 'main', b: .1 }))
      k.one(() => { for (let i = 0; i < 3; i++) { const z = 3.95 + i * .55; k.at(0, .35, z, () => k.box(.38, .04, .3, { m: 'ink', b: 0 })); k.mirror(() => k.at(.38, 0, z, () => k.box(.04, .34, .3, { m: 'ink', b: 0 }))) } })
      turn(k, [[.28, 5.5], [.23, len - 1.6]], 'metal', { n: 12 })
      // an arrow of two swept baffles
      k.at(0, 0, len - 1, () => k.box(.72, .66, 2, { m: 'trim', b: .1 }))
      for (const z of [-1.35, -.35]) k.at(0, -.26, len + z, () => k.plate(both([[0, .36], [.34, .34], [.9, -.24], [.9, -.66], [.34, -.26], [0, -.26]]), .52, { m: 'trim', b: .08, low: true }))
      turn(k, [[.2, len + .015], [0, len + .015]], 'ink', { n: 12 })
    })
    k.at(0, .56, 1.5, () => scope(k, f, .5, 3.2))
  } else {
    wall(k, -.4, hex(1.2, 1, true), .55, 'frame', { b: .12 })
    along(k, [[.1, hex(.84, .72, true)], [1.4, hex(.8, .68, true)], [3.6, hex(.46, .44, true)], [3.72, hex(.36, .34, true), true]])
    k.mirror(() => k.at(.66, .1, 1, () => k.at(0, 0, 0, () => k.plate([[-.5, -.8], [.32, -.8], [.46, .4], [.28, 1.7], [0, 1.2], [-.36, 1.5]], .16, { m: 'frame', b: .05 }), [0, 0, -.9])))
    stays(1.25, .22, .3, 'metal', [.4])
    k.mirror(() => k.at(1.1, -.45, .6, () => k.box(.6, .46, .6, { m: 'frame', b: .08 })))
    along(k, [[knot - .3, hex(.5, .5)], [knot - .2, hex(.62, .62)], [knot + .2, hex(.62, .62)], [knot + .3, hex(.5, .5), true]], 'frame')
    k.moving('recoil', [0, 0, 0], () => {
      turn(k, [[.36, 3.6], [.21, len - 2]], 'main', { n: 12 })
      for (const z of [4.5, 5.4, 8.2]) band(k, .43 - z * .012, z, .22, 'frame', { n: 6 })
      // a bud with long slits, open at the tip
      along(k, [[len - 2.2, hex(.24)], [len - 1.9, hex(.5)], [len - .7, hex(.56)], [len - .55, hex(.42)]], 'trim')
      k.one(() => round(k, 6, () => k.at(0, .475, len - 1.28, () => k.at(0, 0, 0, () => k.plate([[0, -.52], [.12, 0], [0, .52], [-.12, 0]], .05, { m: 'ink', b: 0 }), [-.05, 0, 0])), PI / 6))
      petals(k, 5, .24, .95, len - .75, 'trim', .3, 1.35)
      turn(k, [[.22, len - .5], [0, len - .4]], 'ink', { n: 8 })
    })
    k.at(0, .56, 1.6, () => scope(k, f, .5, 3.3))
  }
  return { mouth: [[0, 0, len + .1]], len }
}

// ---------------------------------------------------------------- mortar: a short, very wide mouth that looks up
weapons.mortar = (k, f) => {
  const { red, blue } = side(f), up = .7, len = red ? 2.7 : blue ? 3 : 2.9, py = .75, pz = 1.45
  /** A bomb that stands on its fins. */
  const bomb = (r, h, body, nose) => {
    k.one(() => { for (let i = 0; i < 3; i++) k.at(0, h * .13, 0, () => k.box(r * 2, h * .24, .12, { m: 'metal', b: 0 }), [0, i * PI / 3, 0]) })
    k.lathe([[r * .45, 0], [r * .5, h * .2], [r * .86, h * .32], [r, h * .46], [r * .94, h * .62], [r * .74, h * .76]], { m: body, n: 12, soft: true })
    k.lathe([[r * .78, h * .72], [r * .74, h * .78], [r * .42, h * .93], [r * .16, h], [0, h]], { m: nose, n: 12 })
  }
  const rack = (n, r, h, body, nose) => { k.box(r * 2.8, .3, n * r * 2.35 + .1, { m: 'frame', b: .06 }); k.at(-r * 1.15, h * .2, 0, () => k.box(.14, h * .3, n * r * 2.35 + .1, { m: 'frame', b: .03 })); for (let i = 0; i < n; i++) k.at(0, .1, (i - (n - 1) / 2) * r * 2.35, () => bomb(r, h, body, nose)) }
  if (red) {
    along(k, [[-.5, oval(1.3, .8, 16)], [.3, oval(1.6, .95, 16)], [.7, oval(1.45, .84, 16)], [.8, oval(1.32, .72, 16), true]], 'main', { soft: true })
    k.mirror(() => {
      k.at(1.2, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.7, .2], [-.2, .2], [.75, .7], [1.3, 1.1], [1.35, 1.7], [.95, 2.1], [.4, 2], [-.6, 1.5]].map(([y, z]) => [-y, z]), .34, { m: 'main', b: .09 }), [0, 0, -PI / 2]))
      k.at(1.54, py, pz, () => k.lathe([[.5, 0], [.5, .14], [.42, .22], [.22, .22], [.22, .32], [0, .32]], { axis: 'x', m: 'trim', n: 16, hi: [1] }))
      piston(k, [.95, -.4, 1.5], [.95, .75, 2.9], .2)
    })
    k.at(0, py, pz, () => {
      turn(k, [[0, -1.35], [.5, -1.25], [.85, -.95], [1, -.5], [1.02, .5]], 'frame', { n: 18, soft: true })
      turn(k, [[1, .3], [1.24, .34], [1.24, .8], [1.02, .84]], 'frame', { n: 18, hi: [0] })
      k.moving('recoil', [0, 0, 0], () => {
        turn(k, [[1.02, .6], [1.02, len - .7]], 'main', { n: 18 })
        turn(k, [[1.02, len - .85], [1.3, len - .76], [1.36, len - .66], [1.36, len - .14], [1.24, len], [.92, len]], 'trim', { n: 18, hi: [3] })
        turn(k, [[.92, len], [.9, len - .4]], 'frame', { n: 18 }); turn(k, [[.9, len - .4], [.9, len - .6], [0, len - .6]], 'ink', { n: 18 })
        k.one(() => { for (const a of [.5, .72, 2.2, 2.42, 3.6, 3.82, 5.4, 5.62]) k.at(0, 0, len - .4, () => k.at(0, 1.36, 0, () => k.box(.07, .06, .52, { m: 'ink', b: 0 })), [0, 0, a]) })
      })
      k.mirror(() => k.at(1.2, .3, .57, () => k.box(.4, .5, .42, { m: 'frame', b: .07 })))
    }, [-up, 0, 0])
    k.at(-2.12, -.35, 1.2, () => { rack(3, .34, 1.5, 'panel', 'trim'); k.at(.6, 0, 0, () => k.box(.7, .26, .6, { m: 'frame', b: .05 })) })
  } else if (blue) {
    turn(k, [[0, -.5], [1.2, -.5], [1.34, -.38], [1.34, .3], [1.2, .44], [0, .44]], 'frame', { n: 24, hi: [3] })
    k.mirror(() => {
      k.at(1.1, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.7, 0], [0, 0], [1.5, .7], [1.75, 1.6], [1.3, 1.8], [1.15, 2.2], [.7, 2], [.45, 2.35], [-.05, 1.8], [-.6, 1.5]].map(([y, z]) => [-y, z]), .3, { m: 'main', b: .08 }), [0, 0, -PI / 2]))
      k.at(1.4, py, pz, () => k.lathe([[.42, 0], [.42, .12], [.34, .18], [.24, .18], [.24, .1], [0, .1]], { axis: 'x', m: 'trim', n: 18, hi: [1] }))
    })
    piston(k, [0, -.55, 1.1], [0, .5, 2.75], .24)
    k.at(0, py, pz, () => {
      turn(k, [[0, -1.2], [.7, -1.2], [.9, -1], [.96, -.4], [.96, .6]], 'frame', { n: 20 })
      const o = r => oval(r, r, 8, PI / 8)
      along(k, [[-.1, o(1.02)], [.1, o(1.16)], [.75, o(1.16)], [.88, o(1.02), true]], 'main')
      k.moving('recoil', [0, 0, 0], () => {
        turn(k, [[.92, .7], [.92, 1.7]], 'metal', { n: 20 })
        along(k, [[1.35, o(1.02)], [1.5, o(1.22)], [len - .36, o(1.22)], [len - .24, o(1.12), true]], 'main', { top: false })
        k.one(() => round(k, 8, () => k.at(0, 1.13, (1.5 + len - .36) / 2, () => k.box(.5, .05, .4, { m: 'ink', b: 0 }))))
        turn(k, [[1.02, len - .34], [1.16, len - .28], [1.16, len - .06], [1.08, len], [.86, len]], 'trim', { n: 20, hi: [2] })
        turn(k, [[.86, len], [.84, len - .4]], 'frame', { n: 20 }); turn(k, [[.84, len - .4], [.84, len - .6], [0, len - .6]], 'ink', { n: 20 })
      })
      // the round sight at its side
      k.at(-.75, 1.05, .35, () => { k.box(.44, .4, .8, { m: 'panel', b: .08 }); turn(k, [[.17, .38], [.19, .5], [.13, .55]], 'frame', { n: 12 }); turn(k, [[.14, .48], [.08, .55], [0, .57]], 'trim', { n: 12 }) })
    }, [-up, 0, 0])
    k.at(-2.05, -.35, 1.1, () => { rack(3, .33, 1.55, 'accent', 'trim'); k.at(.6, 0, 0, () => k.box(.7, .26, .6, { m: 'frame', b: .05 })) })
  } else {
    wall(k, -.45, hex(1.4, 1, true), .8, 'frame', { b: .14 })
    k.mirror(() => {
      k.at(1.02, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.65, .1], [.1, .1], [1, .3], [1.75, -.1], [1.55, .9], [1.25, 1.8], [.6, 2.1], [.3, 1.7], [-.2, 1.9], [-.55, 1.2]].map(([y, z]) => [-y, z]), .28, { m: 'frame', b: .08 }), [0, 0, -PI / 2]))
      k.at(1.3, py, pz, () => k.at(0, 0, 0, () => k.plate(hex(.44, .44), .2, { m: 'trim', b: .06 }), [0, 0, -PI / 2]))
    })
    piston(k, [0, -.5, 1], [0, .55, 2.75], .22)
    k.at(0, py, pz, () => {
      along(k, [[-1.25, hex(.6)], [-1, hex(.84)], [-.2, hex(.98)], [.1, hex(.98)]], 'frame')
      k.moving('recoil', [0, 0, 0], () => {
        along(k, [[.05, hex(.92)], [len - .9, hex(1.08)]])
        along(k, [[.75, hex(1.12)], [1.15, hex(1.17)]], 'frame')
        along(k, [[len - 1, hex(1.12)], [len - .85, hex(1.3)], [len - .5, hex(1.34)], [len - .38, hex(1.2), true]], 'frame', { top: false })
        turn(k, [[1.02, len - .4], [1.1, len - .3], [1.1, len - .16], [.88, len - .16]], 'metal', { n: 18 })
        turn(k, [[.88, len - .16], [.86, len - .5]], 'panel', { n: 18 }); turn(k, [[.86, len - .5], [.86, len - .7], [0, len - .7]], 'ink', { n: 18 })
        // five petals around the mouth
        round(k, 5, () => k.at(0, 1.12, len - .55, () => k.at(0, 0, 0, () => k.plate([[-.62, 0], [.62, 0], [.8, .55], [.5, 1.1], [0, .8], [-.5, 1.1], [-.8, .55]], .18, { m: 'trim', b: .06, low: true }), [-.62, 0, 0])))
      })
    }, [-up, 0, 0])
    k.at(-1.95, -.3, 1.05, () => { rack(3, .32, 1.5, 'main', 'trim'); k.at(.6, 0, 0, () => k.box(.8, .26, .6, { m: 'frame', b: .05 })) })
  }
  return { mouth: [[0, py + Math.sin(up) * len, pz + Math.cos(up) * len]], len: len + 1.4, dir: [0, Math.sin(up), Math.cos(up)] }
}

// ---------------------------------------------------------------- rockets: a honeycomb of tubes in a frame, noses looking out
weapons.rockets = (k, f) => {
  const { red, blue } = side(f), up = red ? .26 : blue ? .2 : .22, len = red ? 4 : blue ? 4.3 : 4.4, py = red ? .75 : .85, pz = .7, mouth = []
  const m = (x, y, l) => mouth.push([x, py + y * Math.cos(up) + l * Math.sin(up), pz - y * Math.sin(up) + l * Math.cos(up)])
  /** One tube at x, y: open in front, a rocket's nose in it. */
  const tube = (x, y, r, z0, z1, body, lip, nose, n = 14) => {
    m(x, y, z1 + .3)
    k.at(x, y, 0, () => {
      turn(k, [[0, z0], [r, z0], [r, z1 - .36]], body, { n })
      turn(k, [[r, z1 - .4], [r * 1.1, z1 - .34], [r * 1.1, z1 - .06], [r * 1.02, z1], [r * .84, z1]], lip, { n, hi: [2] })
      turn(k, [[r * .84, z1], [r * .84, z1 - .2], [0, z1 - .2]], 'ink', { n })
      turn(k, [[r * .6, z1 - .2], [r * .56, z1], [r * .34, z1 + .28], [0, z1 + .44]], nose, { n: 10 })
    })
  }
  const spots = (rows, dx, dy) => rows.flatMap((n, j) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * dx, ((rows.length - 1) / 2 - j) * dy]))
  if (red) {
    // ten open pipes in two iron frames, tied with gold straps
    turn(k, [[0, -.5], [1.1, -.5], [1.2, -.1], [1.1, .3], [0, .3]], 'main', { n: 14, hi: [2] })
    k.mirror(() => {
      k.at(1.1, -.1, 0, () => k.at(0, 0, 0, () => k.plate([[-.7, -.3], [.1, -.3], [.6, .2], [.7, 2.2], [.3, 2.5], [-.2, 1.7], [-.7, .6]].map(([y, z]) => [-y, z]), .32, { m: 'main', b: .08 }), [0, 0, -PI / 2]))
      piston(k, [.55, -.6, .8], [.55, -.2, 3.1], .19)
    })
    k.at(0, py, pz, () => {
      for (const [x, y] of spots([3, 4, 3], .86, .74)) tube(x, y, .39, -.35, len - .7, 'panel', 'metal', 'trim')
      const six = (w, h) => [[-w * .34, h / 2], [w * .34, h / 2], [w / 2, 0], [w * .34, -h / 2], [-w * .34, -h / 2], [-w / 2, 0]]
      for (const z of [.05, 2.35]) wall(k, z, six(4, 2.62), .34, 'main', { b: .1, low: true })
      for (const z of [1.02, 1.5]) along(k, [[z, six(3.72, 2.4)], [z + .2, six(3.72, 2.4)]], 'trim')
      studs(k, 2.7, [[-1.62, .3], [-1.62, -.3], [1.62, .3], [1.62, -.3], [-1.25, .98], [1.25, .98], [-1.25, -.98], [1.25, -.98]], .1)
      // blast plate, bent up behind the tubes
      k.at(0, .1, -.5, () => wall(k, 0, shield(4.2, 3), .2, 'frame', { b: .07 }), [-.2, 0, 0])
    }, [-up, 0, 0])
  } else if (blue) {
    // eight tubes in one swept case
    turn(k, [[0, -.5], [1.05, -.5], [1.18, -.4], [1.18, .2], [1.05, .32], [0, .32]], 'frame', { n: 24, hi: [3] })
    k.at(0, -.5, .9, () => k.box(1.3, .6, 1.5, { m: 'frame', b: .1 }))
    piston(k, [0, -.6, 1.2], [0, .05, 3], .24)
    k.at(0, py, pz, () => {
      const c = (w, h) => [[-w * .36, h / 2], [w * .36, h / 2], [w / 2, h * .24], [w / 2, -h * .24], [w * .36, -h / 2], [-w * .36, -h / 2], [-w / 2, -h * .24], [-w / 2, h * .24]]
      along(k, [[-.55, c(2.7, 1.9)], [-.2, c(3.2, 2.4)], [2.5, c(3.4, 2.5)]], 'main')
      along(k, [[2.45, c(3.5, 2.62)], [2.6, c(3.66, 2.74)], [2.95, c(3.66, 2.74)], [3.06, c(3.46, 2.56), true]], 'frame')
      for (const [x, y] of spots([3, 2, 3], .98, .74)) tube(x, y, .37, 2.9, len - .75, 'metal', 'metal', 'trim')
      // feathers on the back and the sides
      k.mirror(() => {
        k.at(.72, 1.18, 0, () => k.plate(feather(1, -.4, 2.1), .16, { m: 'panel', b: .05 }))
        k.at(1.66, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.5, 1.9], [.5, 2.3], [.5, .3], [.1, .3], [.1, -.3], [-.2, -.3], [-.2, -.9], [-.5, -.9]].map(([y, z]) => [-y, z]), .18, { m: 'main', b: .05 }), [0, 0, -PI / 2]))
      })
      k.at(0, 1.42, .35, () => { k.box(.5, .4, 1, { m: 'frame', b: .08 }); k.at(0, .03, .46, () => { turn(k, [[.2, 0], [.22, .12], [.15, .18]], 'frame', { n: 12 }); turn(k, [[.16, .1], [.1, .18], [0, .2]], 'trim', { n: 12 }) }) })
      k.one(() => { for (const z of [-.1, .2, .5]) k.mirror(() => k.at(1.62, -.02, z - .3, () => k.box(.1, .5, .12, { m: 'ink', b: 0 }))) })
    }, [-up, 0, 0])
  } else {
    // seven big tubes: a flower in a hexagon, petals folded over it
    wall(k, -.4, hex(1.2, 1, true), .55, 'frame', { b: .12 })
    k.mirror(() => k.at(.85, -.1, 0, () => k.at(0, 0, 0, () => k.plate([[-.6, -.2], [.1, -.2], [.55, .6], [.4, 1.9], [-.1, 2.5], [-.3, 1.5], [-.6, .7]].map(([y, z]) => [-y, z]), .26, { m: 'frame', b: .07 }), [0, 0, -PI / 2])))
    piston(k, [0, -.6, .7], [0, -.15, 3], .2)
    k.at(0, py, pz, () => {
      for (let i = 0; i < 7; i++) { const a = i * PI / 3; tube(i < 6 ? Math.cos(a) * .92 : 0, i < 6 ? Math.sin(a) * .92 : 0, .42, -.2, len - .7, 'metal', i < 6 ? 'frame' : 'accent', 'trim') }
      along(k, [[-.7, hex(1, 1, true)], [-.35, hex(1.5, 1.5, true)], [.5, hex(1.5, 1.5, true)]], 'frame')
      along(k, [[2.45, hex(1.5, 1.5, true)], [2.55, hex(1.62, 1.62, true)], [2.85, hex(1.62, 1.62, true)], [2.95, hex(1.5, 1.5, true), true]], 'frame')
      round(k, 6, i => k.at(0, 1.32, 0, () => k.plate([[-.6, -.5], [.6, -.5], [.76, .8], [.5, 2.75], [0, 2.1], [-.5, 2.75], [-.76, .8]], .2, { m: 'main', b: .07 })))
      // crest
      k.at(-.1, 1.5, .5, () => k.at(0, 0, 0, () => k.plate([[0, -.8], [.4, -1], [1, -1.6], [.75, -.6], [.35, .6], [0, 1]], .2, { m: 'trim', b: .05, low: true }), [0, 0, PI / 2]))
    }, [-up, 0, 0])
  }
  return { mouth, len, dir: [0, Math.sin(up), Math.cos(up)] }
}

// ---------------------------------------------------------------- missiles: a few big cells with open lids, seekers looking out, a piston below
weapons.missiles = (k, f) => {
  const { red, blue } = side(f), up = red ? .24 : blue ? .2 : .22, len = red ? 5 : blue ? 5.2 : 5.4, py = red ? .95 : 1, pz = .8, mouth = []
  /** A missile at x, y: r thick, its shoulder at z, n fins. */
  const missile = (x, y, r, z, body, band1) => {
    mouth.push([x, py + y * Math.cos(up) + (z + 1.2) * Math.sin(up), pz - y * Math.sin(up) + (z + 1.2) * Math.cos(up)])
    k.at(x, y, 0, () => {
      turn(k, [[r, z - .7], [r, z + .1]], body, { n: 14 })
      turn(k, [[r * 1.04, z - .22], [r * 1.04, z - .02]], band1, { n: 14 })
      turn(k, [[r, z + .1], [r * .92, z + .4], [r * .68, z + .78], [r * .42, z + 1]], 'trim', { n: 14 })
      turn(k, [[r * .44, z + .98], [r * .3, z + 1.14], [0, z + 1.2]], 'glass', { n: 12 })
      k.one(() => round(k, 4, () => k.at(0, r * 1.02, z - .42, () => k.box(.1, r * .5, .4, { m: 'metal', b: 0 })), PI / 4))
    })
  }
  const back = (w, h) => [[-w * .4, h / 2], [w * .4, h / 2], [w / 2, h * .36], [w / 2, -h * .36], [w * .4, -h / 2], [-w * .4, -h / 2], [-w / 2, -h * .36], [-w / 2, h * .36]]
  if (red) {
    turn(k, [[0, -.5], [1.1, -.5], [1.2, -.1], [1.1, .3], [0, .3]], 'main', { n: 14, hi: [2] })
    k.mirror(() => k.at(.95, -.1, 0, () => k.at(0, 0, 0, () => k.plate([[-.7, -.3], [.1, -.3], [.75, .2], [.95, 1], [.55, 1.5], [-.7, .7]].map(([y, z]) => [-y, z]), .34, { m: 'main', b: .08 }), [0, 0, -PI / 2])))
    k.mirror(() => piston(k, [.6, -.65, .8], [.6, -.1, 3.1], .2))
    k.at(0, py, pz, () => {
      // two iron boxes on one cradle
      k.at(0, -.95, 1.4, () => k.box(3, .3, 3.4, { m: 'frame', b: .08 }))
      k.mirror(() => k.at(.95, 0, 0, () => {
        along(k, [[-.5, back(1.4, 1.3)], [-.2, back(1.78, 1.7)], [2.9, back(1.78, 1.7)]], 'main')
        for (const z of [.3, 2]) along(k, [[z, back(1.92, 1.84)], [z + .28, back(1.92, 1.84)]], 'trim')
        along(k, [[2.75, back(1.86, 1.78)], [3.2, back(1.86, 1.78)], [3.28, back(1.72, 1.64), true]], 'panel')
        turn(k, [[.7, 3.3], [0, 3.3]], 'ink', { n: 16 })
        missile(0, 0, .54, 3.4, 'accent', 'main')
        // the lid is thrown back over the box
        k.at(-.65, .95, 3.1, () => k.rod(.14, 1.3, { m: 'metal', axis: 'x' }))
        k.at(0, 1, 3.05, () => { k.plate([[-.8, -1.5], [.8, -1.5], [.86, -1.3], [.86, 0], [-.86, 0], [-.86, -1.3]], .2, { m: 'panel', b: .06, low: true }); k.bolts([[-.62, .2, -.25], [.62, .2, -.25], [-.62, .2, -1.25], [.62, .2, -1.25]], .11, { m: 'trim' }) }, [.62, 0, 0])
      }))
    }, [-up, 0, 0])
  } else if (blue) {
    turn(k, [[0, -.5], [1.05, -.5], [1.18, -.4], [1.18, .2], [1.05, .32], [0, .32]], 'frame', { n: 24, hi: [3] })
    k.at(0, -.45, .9, () => k.box(1.3, .6, 1.4, { m: 'frame', b: .1 }))
    piston(k, [0, -.65, 1.2], [0, .05, 3.1], .24)
    k.at(0, py, pz, () => {
      along(k, [[-.7, back(2, 1.7)], [-.3, back(2.7, 2.3)], [3, back(2.9, 2.4)], [3.1, back(2.76, 2.26), true]], 'main')
      along(k, [[2.3, back(2.98, 2.5)], [2.4, back(3.1, 2.62)], [2.86, back(3.1, 2.62)], [2.96, back(2.98, 2.5), true]], 'frame')
      for (const y of [-.57, .57]) for (const x of [-.65, .65]) {
        k.at(x, y, 3.1, () => { wall(k, -.02, rect(1.18, 1.02, .2), .07, 'frame', { b: 0 }); wall(k, .04, rect(1, .84, .16), .03, 'ink', { b: 0 }) })
        missile(x, y, .34, 3.2, 'accent', 'main')
      }
      // lids swing out to both sides like wings
      k.mirror(() => { for (const y of [-.57, .57]) {
        k.at(1.46, y, 3.02, () => { k.at(0, -.4, 0, () => k.rod(.12, .8, { m: 'metal', axis: 'y' })); k.at(.08, 0, .04, () => k.at(0, 0, 0, () => k.at(.56, 0, 0, () => { wall(k, -.09, [[-.52, .46], [.3, .46], [.56, .2], [.56, -.46], [-.52, -.46]], .18, 'trim', { b: .05, low: true }); wall(k, .09, rect(.6, .5, .1), .04, 'frame', { b: 0 }) }), [0, .55, 0])) })
      } })
      k.mirror(() => {
        k.at(.7, 1.16, 0, () => k.plate(feather(1.1, -.3, 2.2), .16, { m: 'panel', b: .05 }))
        k.at(1.42, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.7, 1.8], [.7, 2.3], [.7, .5], [.2, .5], [.2, -.1], [-.25, -.1], [-.25, -.7], [-.7, -.7]].map(([y, z]) => [-y, z]), .18, { m: 'panel', b: .05 }), [0, 0, -PI / 2]))
      })
      k.at(0, 1.4, .3, () => { k.box(.5, .4, .9, { m: 'frame', b: .08 }); k.at(0, .03, .42, () => { turn(k, [[.2, 0], [.22, .12], [.15, .18]], 'frame', { n: 12 }); turn(k, [[.16, .1], [.1, .18], [0, .2]], 'trim', { n: 12 }) }) })
    }, [-up, 0, 0])
  } else {
    wall(k, -.4, hex(1.2, 1, true), .55, 'frame', { b: .12 })
    k.mirror(() => k.at(.7, -.1, 0, () => k.at(0, 0, 0, () => k.plate([[-.6, -.2], [.1, -.2], [.5, .6], [.3, 1.8], [-.6, .7]].map(([y, z]) => [-y, z]), .26, { m: 'frame', b: .07 }), [0, 0, -PI / 2])))
    piston(k, [0, -.6, .8], [0, -.1, 3.2], .22)
    k.at(0, py, pz, () => {
      // three hexagons, one on two
      const at = [[0, .78, -.1], [-.9, -.42, 0], [.9, -.42, 0]]
      at.forEach(([x, y, z]) => k.at(x, y, z, () => {
        along(k, [[-.6, hex(.62)], [-.25, hex(.92)], [3, hex(.92)]], 'main')
        for (const q of [.35, 2.05]) along(k, [[q, hex(1)], [q + .3, hex(1)]], 'frame')
        along(k, [[2.85, hex(.98)], [3.2, hex(.98)], [3.28, hex(.88), true]], 'frame')
        turn(k, [[.68, 3.3], [0, 3.3]], 'ink', { n: 6 })
      }))
      at.forEach(([x, y, z]) => missile(x, y, .46, 3.35 + z, 'accent', 'panel'))
      // petal lids: one up, two out
      for (const [x, y, z, a] of [[0, .78, -.1, 0], [-.9, -.42, 0, 1.05], [.9, -.42, 0, -1.05]]) k.at(x, y, z, () => k.at(0, .86, 3.1, () => {
        k.at(-.32, 0, 0, () => k.rod(.12, .64, { m: 'metal', axis: 'x' }))
        k.at(0, .04, 0, () => k.plate([[-.42, 0], [.42, 0], [.68, .6], [.42, 1.35], [0, 1], [-.42, 1.35], [-.68, .6]], .18, { m: 'panel', b: .06, low: true }), [-1.05, 0, 0])
      }), [0, 0, a])
    }, [-up, 0, 0])
  }
  return { mouth, len, dir: [0, Math.sin(up), Math.cos(up)] }
}
