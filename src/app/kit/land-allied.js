// The test range of the Allies: a desert airfield by the sea. Pale concrete, sand, worn paint and palms.
import { rect, both, scaled, star } from './shape.js'

const PI = Math.PI

// ---------------------------------------------------------------- tools for this file
/** Chooses the surface for bare triangles. */
const use = (k, m) => k.loft([{ y: 0, p: [[0, 0], [0, 0], [0, 0]] }], { m, top: false, low: false })
/** A plate that stands on its edge along z: corners are [z, y], it grows from x to the right. */
const flank = (k, x, p, h, o) => k.at(x, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), h, o), [0, 0, -PI / 2])
/** A plate that faces forward: corners are [x, y], it grows from z to the front. */
const face = (k, z, p, h, o) => k.at(0, 0, z, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [PI / 2, 0, 0])

/** A leaf along z: places [along, height, half width] from the root to the tip, with a fold in the middle. A width that jumps back makes a notch. */
function leaf(k, P, m = 'main', fold = .34) {
  use(k, m)
  const R = P.map(([z, y, w]) => [[-w, y - fold * w, z], [0, y, z], [w, y - fold * w, z]])
  for (let i = 0; i + 1 < R.length; i++) {
    const [a, b, c] = R[i], [d, e, f] = R[i + 1]
    k.quad(a, d, e, b); k.quad(b, e, f, c); k.quad(c, f, d, a)
  }
}
/** A filled sandbag, lying along x. */
const bag = (k, l = 2.3, w = 1.35, h = .8, m = 'accent') => k.loft([{ y: 0, p: rect(l * .84, w * .8, .3) }, { y: h * .5, p: rect(l, w, .42) }, { y: h, p: rect(l * .74, w * .56, .26) }], { m, soft: true, low: false })
/** A bar from one place to another. */
const bar = (k, a, b, r, m = 'frame', n = 6) => k.tube([a, b], r, { m, n })

// ---------------------------------------------------------------- walls
/** The outline of a basket: the cloth bulges between the wires, `n` times on the long side. */
function quilt(l, d, n, out) {
  const side = (w, m) => Array.from({ length: m }, (_, i) => [[-w / 2 + w * i / m, 0], [-w / 2 + w * (i + .3) / m, out], [-w / 2 + w * (i + .7) / m, out]]).flat(), a = l / 2 - out, b = d / 2 - out
  return [...side(a * 2, n).map(([t, o]) => [t, b + o]), ...side(b * 2, 2).map(([t, o]) => [a + o, -t]), ...side(a * 2, n).map(([t, o]) => [-t, -b - o]), ...side(b * 2, 2).map(([t, o]) => [-a - o, t])]
}
/** A basket of cloth and wire, filled with sand. l long, d deep, h high with its heap. */
function gabion(k, l, d, h, i) {
  const y = h - 1.25, p = quilt(l - .1, d, 2, .34), q = quilt(l - .5, d - .5, 2, .16)
  k.loft([{ y: 0, p: scaled(p, .95) }, { y: y * .2, p }, { y: y * .42, p: scaled(p, .97) }, { y: y * .6, p }, { y: y * .86, p }, { y, p: scaled(p, .95) }, { y: y + .1, p: scaled(p, .9), hi: true }], { m: 'panel', soft: true, low: false })
  // the wire: a strap all around, posts at the corners and between the pillows of cloth
  const a = l / 2 - .4, b = d / 2 - .34
  k.one(() => {
    for (const s of [-1, 1]) { for (const t of [-1, 1]) k.at(s * a, 0, t * b, () => k.box(.4, y + .5, .4, { m: 'frame', foot: true, b: .08 })); k.at(0, 0, s * (d / 2 - .26), () => k.box(.26, y + .2, .3, { m: 'frame', foot: true, b: .05 })) }
  })
  // the sand, heaped to one side; on some a few bags keep it down
  const s = i % 2 ? 1 : -1
  if (i % 3 === 1) {
    k.loft([{ y: y + .02, p: q }, { y: y + .3, p: scaled(q, .86, .86) }, { y: y + .42, p: scaled(q, .5, .5) }], { m: 'accent', soft: true, low: false })
    for (const [x, z, t, u] of [[-1.05, 1.15, .06, .16], [1.1, 1.1, -.08, .16], [-.75, -.5, .5, .2], [.1, 1, .04, .66]]) k.at(x * l / 5, y + u, z, () => bag(k, 2.05, 1.35, .84, 'panel'), [0, t, 0])
  } else k.loft([{ y: y + .02, p: scaled(q, .98) }, { y: y + .5, p: scaled(q, .72, .72, s * .1, -.1) }, { y: y + .95, p: scaled(q, .42, .4, s * .3, -.3), hi: true }, { y: y + 1.2, p: scaled(q, .14, .12, s * .4, -.45), hi: true }], { m: 'accent', soft: true, low: false })
}
/** A piece of a blast wall: it bends the hot wind of the engines upwards. The bend looks to +z. */
function blastPanel(k, l, d, i, end) {
  const q = d / 5.1, bend = [[2.45, 0], [2.45, .3], [1.45, .6], [.62, 1.3], [0, 2.35], [-.42, 3.55], [-.6, 4.1]], P = [...bend, [-1.2, 4.1], [-1.05, 2.6], [-.45, 1], [-.45, 0]].map(([z, y]) => [z * q, y])
  flank(k, -l / 2 + .07, P, l - .14, { m: 'main', low: true, b: .1 })
  // a raised edge on both sides, that shows the bend
  const E = [...bend.slice(1).map(([z, y], j) => [z + (j < 3 ? .04 : .16), y + (j < 3 ? .17 : .1)]), [-.7, 3.9], [-.3, 1], [2.3, .1]].map(([z, y]) => [z * q, y])
  k.mirror(() => {
    flank(k, l / 2 - .6, E, .46, { m: 'main', low: true, b: .08 })
    flank(k, l * .28, [[-2.5, 0], [-2.5, .7], [-1.5, 3.4], [-.8, 3.4], [-.3, 0]].map(([z, y]) => [z * q, y]), .55, { m: 'frame', low: true })
  })
  // worn paint on the bend
  if (i % 2 === 0 || end) k.at(0, 2.95, -.21 * q, () => face(k, -.03, [[-l * .32, -.45], [l * .18, -.45], [l * .32, .45], [-l * .18, .45]], .1, { m: end ? 'trim' : 'rubber', b: .03 }), [-.337, 0, 0])
  k.at(0, 4.12, -.9 * q, () => k.box(l - .3, .34, .95 * q, { m: end ? 'trim' : 'metal', b: .09 }))
}

// ---------------------------------------------------------------- blocks
/** A generator behind sandbags. */
function generator(k, s) {
  const r = s / 2 - .75, n = 4, step = (r * 2 - .4) / n
  k.plate(rect(s * .9, s * .9, 1.2), .22, { m: 'main' })
  // three rows of bags, with a way in at the front
  for (let y = 0; y < 3; y++) for (let e = 0; e < 4; e++) for (let i = 0; i < n + 1; i++) {
    const x = -r + (i + (y % 2 ? .5 : 0)) * step + .2
    if (x > r - .3 || (e === 0 && x > .1 && x < 3.4) || (y === 2 && (e + i) % 5 === 1)) continue
    k.at(0, 0, 0, () => k.at(x, .1 + y * .68, r - y * .1, () => bag(k, step * 1.06, 1.5, .82, (i * 2 + e + y) % 7 === 0 ? 'panel' : 'accent'), [0, (i % 2 ? .06 : -.05), 0]), [0, e * PI / 2, 0])
  }
  // the machine: a wedge with a round fan
  k.at(-.3, .2, -.4, () => {
    k.box(5.6, .5, 3.9, { m: 'frame', foot: true })
    k.at(0, .45, 0, () => {
      const p = both([[1.6, 1.75], [2.6, 1.1], [2.75, -1.1], [2.3, -1.75]])
      k.loft([{ y: 0, p }, { y: 1.5, p: scaled(p, 1.02) }, { y: 2.3, p: scaled(p, .88, .82) }, { y: 2.42, p: scaled(p, .82, .75), hi: true }], { m: 'panel' })
      k.at(-.75, 2.4, 0, () => {
        k.lathe([[1.35, 0], [1.35, .4], [1.22, .5], [1.05, .5], [1, .2], [0, .2]], { n: 18, m: 'trim', hi: [1] })
        k.one(() => k.around(5, () => k.at(0, .28, .56, () => k.box(.42, .1, .85, { m: 'metal', b: .03 }), [0, 0, .4])))
        k.lathe([[.3, .2], [.3, .46], [.2, .54], [0, .54]], { n: 10, m: 'frame' })
      })
      k.at(1.45, 2.35, -.5, () => { k.lathe([[.42, 0], [.42, .9], [.55, .95], [.55, 1.35], [.4, 1.35], [.36, .9], [0, .9]], { n: 12, m: 'metal', hi: [3] }) })
      k.at(1.5, 2.36, .65, () => k.box(.9, .22, .7, { m: 'rubber', foot: true, b: .06 }))
      // air slots on the front
      face(k, 1.72, [[-1.4, .3], [.5, .3], [.8, 1.3], [-1.4, 1.3]], .14, { m: 'frame' })
      k.one(() => { for (let i = 0; i < 3; i++) k.at(-.4, .55 + i * .26, 1.88, () => k.box(1.5, .13, .14, { m: 'metal', b: .03 }), [.4, 0, 0]) })
    })
  })
  k.tube([[2.3, .9, .4], [3.1, .5, 1.6], [2, .3, 3], [1.9, .25, 4.6]], .2, { m: 'frame', n: 7 })
}
/** Two fuel tanks on a frame, in a tray of concrete. */
function fuel(k, s) {
  const p = rect(s, s, 1.1), r = s * .185, L = s * .31
  k.loft([{ y: 0, p }, { y: .75, p: scaled(p, .97) }, { y: .87, p: scaled(p, .95), hi: true }, { y: .87, p: scaled(p, .85) }, { y: .3, p: scaled(p, .83) }], { m: 'main', low: false })
  for (const x of [-1, 1]) k.at(x * s * .212, 2.5, -s * .06, () => {
    k.lathe([[0, -L - .62], [r * .55, -L - .5], [r * .88, -L - .2], [r, -L + .2], [r, L - .2], [r * .88, L + .2], [r * .55, L + .5], [0, L + .62]], { axis: 'z', n: 18, m: 'metal', soft: true })
    k.lathe([[r + .02, -.62], [r + .1, -.54], [r + .1, .54], [r + .02, .62]], { axis: 'z', n: 18, m: x > 0 ? 'trim' : 'rubber' })
    for (const z of [-.72, .72]) k.at(0, -r, z * L, () => { k.loft([{ y: -.7, p: rect(r * 2.05, 1) }, { y: .2, p: rect(r * 1.8, .7) }, { y: r * .9, p: rect(r * 2.14, .7) }], { m: 'frame' }); k.at(0, r, 0, () => k.lathe([[r + .01, -.2], [r + .08, -.14], [r + .08, .14], [r + .01, .2]], { axis: 'z', n: 18, m: 'frame' })) })
    k.at(0, r - .06, L * .42, () => k.lathe([[.46, 0], [.46, .26], [.36, .36], [0, .36]], { n: 12, m: 'frame', hi: [1] }))
    k.lathe([[.42, L + .45], [.42, L + .75], [0, L + .75]], { axis: 'z', n: 10, m: 'frame' })
  })
  // the pipes at the front, and the wheel that opens them
  const z = s * .39, w = s * .212
  k.tube([[-w, 2.5, L - s * .06 + .7], [-w, 2.1, z], [-w * .7, 1.25, z], [0, 1.2, z], [w * .7, 1.25, z], [w, 2.1, z], [w, 2.5, L - s * .06 + .7]], .27, { m: 'trim', n: 8, step: 3 })
  k.at(0, 1.2, z, () => { k.lathe([[0, -.62], [.5, -.62], [.5, .62], [0, .62]], { axis: 'x', n: 10, m: 'frame' }); k.at(0, .4, .1, () => { k.lathe([[.16, 0], [.16, .5]], { n: 6, m: 'frame' }); k.at(0, .5, 0, () => k.lathe([[.62, 0], [.84, 0], [.9, .12], [.84, .24], [.62, .24], [.62, 0]], { n: 14, m: 'rubber' })) }, [.5, 0, 0]) })
}
/** A box for ships: w wide, h high, l long along z, its doors to +z. */
function container(k, w, h, l, m) {
  k.box(w - .3, h - .2, l - .3, { m, foot: true, b: .08 })
  // the frame of edges
  k.one(() => { for (const x of [-1, 1]) { for (const z of [-1, 1]) k.at(x * (w / 2 - .17), 0, z * (l / 2 - .17), () => k.box(.4, h, .4, { m: 'frame', foot: true, b: .06 })); for (const y of [.16, h - .16]) k.at(x * (w / 2 - .14), y, 0, () => k.box(.34, .34, l - .3, { m: 'frame', b: .05 })) } })
  for (const z of [-1, 1]) for (const y of [.16, h - .16]) k.at(0, y, z * (l / 2 - .14), () => k.box(w - .4, .34, .34, { m: 'frame', b: .05 }))
  // folds in the walls and the roof
  const n = Math.round(l / 1.15)
  k.mirror(() => k.one(() => { for (let i = 0; i < n; i++) k.at(w / 2 - .14, h / 2, (i - (n - 1) / 2) * (l - .9) / n, () => k.box(.2, h - .75, .5, { m, b: .08 })) }))
  k.one(() => { for (let i = 0; i < 4; i++) k.at(0, h - .1, (i - 1.5) * l / 4.6, () => k.box(w - .75, .18, l / 8, { m, b: .06 })) })
  // the doors
  k.mirror(() => { k.at(w * .23, h / 2, l / 2 - .1, () => { k.box(w * .4, h - .75, .16, { m, b: .05 }); for (const x of [-.45, .45]) k.at(x, 0, .12, () => k.box(.16, h - .6, .16, { m: 'metal', b: .03 })); k.at(-.1, -.2, .22, () => k.box(.9, .18, .14, { m: 'metal', b: .03 })) }) })
}
/** Two containers with a load under a cloth. */
function containers(k, s) {
  k.at(-s * .245, 0, .1, () => {
    container(k, s * .46, 3.1, s * .94, 'panel')
    k.at(0, 3.02, -.9, () => {
      const p = rect(3.4, 4.8, .5)
      k.loft([{ y: 0, p: scaled(p, 1.05) }, { y: .3, p }, { y: 1.05, p: scaled(p, .8, .84) }, { y: 1.4, p: scaled(p, .5, .62, .1, -.2) }], { m: 'accent', soft: true, low: false })
      for (const z of [-1.1, 1.1]) k.at(0, 0, z, () => face(k, -.16, [[-1.85, 0], [-1.78, .4], [-1.42, 1.14], [-.8, 1.5], [.95, 1.5], [1.42, 1.14], [1.78, .4], [1.85, 0]], .32, { m: 'frame', b: .05 }))
    })
  })
  k.at(s * .25, 0, -.35, () => {
    container(k, s * .44, 3.1, s * .86, 'metal')
    k.at(0, 3.14, .3, () => k.plate(star(1.15), .12, { m: 'rubber', b: .04 }))
  }, [0, -.05, 0])
}

// ---------------------------------------------------------------- what grows
/** The trunk of a palm: rings on a bend. Gives the place of its top. */
function trunk(k, H, lean, r, n) {
  const at = t => [lean * t * t, H * t]
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i / n), [u, v] = at((i + 1) / n), h = Math.hypot(u - x, v - y), q = r * (1.15 - .42 * i / n)
    k.at(x, y - .06, 0, () => k.lathe([[q * .8, 0], [q, h * .86], [q * .74, h + .1]], { n: 6, m: 'frame', from: i * .5 }), [0, 0, -Math.atan2(u - x, v - y)])
  }
  return at(1)
}
function palm(k) {
  const [x, y] = trunk(k, 6.6, 1.9, .72, 5)
  k.at(x, y, 0, () => {
    const low = [[.1, 0, .3], [1.5, .62, 1.12], [1.72, .62, .62], [2.9, .42, 1.12], [3.1, .3, .58], [4.05, -.42, .86], [5, -1.6, .06]]
    for (let i = 0; i < 7; i++) { const s = .92 + i * 3 % 4 * .06; k.at(0, 0, 0, () => k.at(0, 0, 0, () => leaf(k, low, i % 3 === 1 ? 'panel' : 'main'), [i % 2 ? .1 : -.06, 0, 0], s), [0, i * PI / 3.5 + .2, 0]) }
    for (let i = 0; i < 4; i++) k.at(0, .3, 0, () => k.at(0, 0, 0, () => leaf(k, [[.05, 0, .26], [1.3, .5, .9], [1.5, .5, .5], [2.5, .1, .74], [3.2, -.55, .06]], 'main'), [-.34, 0, 0]), [0, i * PI / 2 + .55, 0])
  })
}
function agave(k) {
  const rows = [[8, .16, 3.1, .56, 'panel'], [6, .62, 2.8, .54, 'main'], [4, 1.12, 2.3, .46, 'main']]
  rows.forEach(([n, tilt, l, w, m], j) => { for (let i = 0; i < n; i++) k.at(0, .25 + j * .16, 0, () => k.at(0, 0, 0, () => leaf(k, [[.1, 0, w * .7], [l * .42, .1, w], [l * .75, .22, w * .66], [l, .5, .04]], m, .5), [-tilt, 0, 0]), [0, (i + j * .5) / n * PI * 2 + j, 0]) })
}
/** A thick stem with n ribs, h high. */
const stem = (k, r, h, n = 7, m = 'main') => { const p = star(r, r * .74, n); k.loft([{ y: 0, p: scaled(p, .84) }, { y: h - r * .75, p }, { y: h - r * .2, p: scaled(p, .68) }, { y: h, p: scaled(p, .2) }], { m, low: false }) }
const flower = (k, y, r) => k.at(0, y, 0, () => k.lathe([[r, -.06], [r * .9, r * .7], [0, r * .5]], { n: 5, m: 'glass' }))
function cactus(k) {
  stem(k, 1.05, 6.4)
  for (const [a, y, l, h] of [[.4, 2, 1.95, 3], [3.3, 3.1, 1.85, 2.2], [1.95, 1.2, 1.75, 1.7]]) k.at(0, y, 0, () => { k.lathe([[.5, .6], [.6, l], [0, l + .62]], { axis: 'z', n: 5, m: 'main' }); k.at(0, -.1, l, () => stem(k, .74, h, 5)) }, [0, a, 0])
  flower(k, 6.4, .42)
  k.at(-1.9, 0, 1.5, () => { stem(k, 1.1, 1.5, 6, 'panel'); flower(k, 1.5, .4) })
}

/** A stone: a loft that leans. */
const stone = (k, w, l, h, m = 'metal') => k.loft([{ y: 0, p: rect(w, l, w * .3) }, { y: h * .55, p: scaled(rect(w, l, w * .3), .9, .92, w * .04) }, { y: h, p: scaled(rect(w, l, w * .3), .5, .55, -w * .08, l * .06) }], { m, low: false })
const tuft = k => { for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => k.at(0, 0, 0, () => leaf(k, [[0, 0, .16], [.6, .08, .27], [1.25 + i % 3 * .2, -.08, .03]], i % 3 ? 'trim' : 'accent', .5), [-.4 - i * 3 % 4 * .22, 0, 0]), [0, i * PI / 3, 0]) }
/** A round cactus with a flower. */
const button = k => { stem(k, .95, 1, 8, 'panel'); flower(k, 1, .36); k.at(1.15, 0, .4, () => stem(k, .55, .6, 6, 'panel')) }
const tyre = k => k.at(0, .1, 0, () => { k.lathe([[.62, .1], [.7, 0], [1.02, 0], [1.16, .12], [1.16, .5], [1.02, .62], [.7, .62], [.62, .5], [.62, .1]], { n: 14, m: 'rubber', hi: [4] }); k.lathe([[.62, .2], [.3, .3], [0, .3]], { n: 9, m: 'accent' }) }, [.12, 0, .1])

// ---------------------------------------------------------------- far away
function hangar(k) {
  const W = 12, H = 8.6, arch = (w, h, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = -PI / 2 + i / n * PI; return [Math.sin(a) * w, Math.cos(a) ** .8 * h] })
  k.plate(rect(W * 2 + 4, 23, 1.5), .3, { m: 'main' })
  for (let i = 0; i < 4; i++) { const g = i % 2 ? .97 : 1; face(k, -10.6 + i * 4.9, arch(W * g, H * g), 4.8, { m: 'metal', low: true, b: .25 }) }
  for (let i = 0; i < 4; i++) face(k, -6.1 + i * 4.9, arch(W * 1.03, H * 1.035), .8, { m: 'main', low: true, b: .14 })
  // the mouth: a dark hole with doors slid half open
  face(k, 9.36, arch(W * .86, H * .86), .06, { m: 'ink', b: 0 })
  k.mirror(() => { face(k, 9.4, [[5, .3], [9.9, .3], [9.7, 3.6], [8.2, 5.6], [5, 7]], .55, { m: 'panel', b: .12 }); face(k, 9.9, [[5, .6], [5, 1.9], [6.3, 1.9], [7.6, .6]], .14, { m: 'trim', b: .04 }); face(k, 9.9, [[7.2, 1.9], [8.5, .6], [9.7, .6], [9.7, 1.9]], .14, { m: 'trim', b: .04 }) })
  for (const z of [-3.7, 1.2]) k.at(0, H * .97, z, () => { k.lathe([[.9, 0], [.8, 1], [0, 1]], { n: 10, m: 'frame' }); k.lathe([[1.25, .95], [1.35, 1.1], [.5, 1.6], [0, 1.65]], { n: 10, m: 'main', hi: [1] }) })
  // the car that pulls the planes, half inside
  k.at(-1, .3, 9.6, () => cart(k), [0, .35, 0])
}
/** A low car that pulls planes. */
function cart(k) {
  const p = both([[1.1, 2.1], [1.45, 1.4], [1.45, -2.1]])
  for (const z of [-1.2, 1.15]) k.at(-1.6, .6, z, () => k.lathe([[0, 0], [.55, 0], [.62, .1], [.62, 3.1], [.55, 3.2], [0, 3.2]], { axis: 'x', n: 12, m: 'frame' }))
  k.loft([{ y: .5, p: scaled(p, .96) }, { y: 1.35, p }, { y: 1.5, p: scaled(p, .92), hi: true }], { m: 'trim' })
  k.at(0, 1.45, -.7, () => { k.loft([{ y: 0, p: rect(2.2, 1.9, .2) }, { y: 1.1, p: rect(1.9, 1.4, .2) }], { m: 'glass' }); k.at(0, 1.1, 0, () => k.plate(rect(2.4, 2, .3), .26, { m: 'trim' })) })
}
/** A plane that waits for better days: a cloth over its nose, plugs in its engines. */
function jet(k) {
  const y = 1.9
  for (const [x, z] of [[0, 4.4], [-2, -1.8], [2, -1.8]]) { bar(k, [x, .5, z], [x, y, z], .22, 'frame'); k.at(x - .3, .62, z, () => k.lathe([[0, 0], [.55, 0], [.62, .1], [.62, .5], [.55, .6], [0, .6]], { axis: 'x', n: 12, m: 'frame' })) }
  // the wing: one plate with cuts behind, thicker in the middle
  const wing = both([[0, 5], [1.5, 3.4], [6.6, -2.4], [6.9, -4], [5, -3.3], [4.8, -4.5], [3, -3.7], [2.8, -5], [1.2, -4.4]])
  k.loft([{ y: y - .1, p: scaled(wing, .97) }, { y: y + .16, p: wing }, { y: y + .34, p: scaled(wing, .955), hi: true }], { m: 'metal' })
  const body = both([[0, 8.2], [.7, 6.6], [1.35, 3.5], [1.7, .5], [1.5, -5]])
  k.loft([{ y: y - .5, p: scaled(body, .7, .92) }, { y: y + .3, p: body }, { y: y + 1.1, p: scaled(body, .62, .8, 0, -.4) }, { y: y + 1.25, p: scaled(body, .45, .72, 0, -.5), hi: true }], { m: 'metal' })
  k.loft([{ y: y + .1, p: rect(3.1, 4.2, .6) }, { y: y + .6, p: rect(2.9, 3.9, .6) }, { y: y + 1.35, p: scaled(rect(2.2, 3.1, .6), 1, 1, 0, -.2) }, { y: y + 1.75, p: scaled(rect(1.2, 2, .4), 1, 1, 0, -.4) }].map(r => ({ ...r, p: scaled(r.p, 1, 1, 0, 3.4) })), { m: 'accent', soft: true, low: false })
  k.mirror(() => {
    k.at(1.75, y + .5, -.6, () => { k.lathe([[.62, -4.4], [.8, -4], [.86, 0], [.78, 1.6], [.6, 1.6], [.56, 1.3]], { axis: 'z', n: 12, m: 'panel' }); k.lathe([[.62, 1.35], [.5, 1.8], [0, 1.9]], { axis: 'z', n: 12, m: 'trim' }) })
    k.at(1.9, y + .7, -2.6, () => flank(k, 0, [[1, 0], [-1.6, 0], [-3.1, 2.5], [-1.7, 2.5]], .26, { m: 'metal', b: .08 }), [0, 0, -.42])
    k.at(4.3, y + .33, -1.4, () => k.plate(star(.8), .08, { m: 'rubber', b: .03 }))
  })
}
function tower(k) {
  const o = (r, c) => rect(r * 2, r * 2, c)
  k.loft([{ y: 0, p: o(4, 1.2) }, { y: 1.6, p: o(3.8, 1.1) }, { y: 1.8, p: o(3.6, 1), hi: true }], { m: 'main' })
  k.loft([{ y: 1.7, p: o(2.6, .9) }, { y: 9, p: o(1.9, .7) }, { y: 10.4, p: o(3, 1.2) }, { y: 10.6, p: o(3, 1.2) }], { m: 'main' })
  k.loft([{ y: 6.3, p: o(2.24, .8) }, { y: 7.5, p: o(2.12, .78) }], { m: 'rubber' })
  // the way in: a door under a roof, stairs, and a low house beside it
  face(k, 2.4, [[-.8, 1.7], [.8, 1.7], [.8, 4], [-.8, 4]], .3, { m: 'frame', b: .06 }); k.at(0, 4.2, 3, () => k.box(2.4, .3, 1.6, { m: 'trim', b: .08 }), [.2, 0, 0])
  for (let i = 0; i < 3; i++) k.at(0, 0, 4.2 + i * .5, () => k.box(2.4, 1.35 - i * .42, 1, { m: 'main', foot: true, b: .06 }))
  k.at(6.6, 0, .4, () => {
    k.loft([{ y: 0, p: rect(5, 6, .5) }, { y: 3.2, p: rect(4.7, 5.7, .5) }, { y: 3.3, p: rect(5.3, 6.3, .5) }, { y: 3.8, p: rect(5.3, 6.3, .5) }, { y: 3.95, p: rect(5, 6, .5), hi: true }], { m: 'main' })
    face(k, 2.86, [[-1.7, 1.3], [1.7, 1.3], [1.7, 2.6], [-1.7, 2.6]], .14, { m: 'glass', b: .04 })
    k.at(-.8, 3.9, -.6, () => { k.box(1.9, 1, 1.9, { m: 'metal', foot: true }); k.at(0, 1, 0, () => k.lathe([[.7, 0], [.7, .16], [.55, .16], [.5, .04], [0, .04]], { n: 12, m: 'frame' })) })
  })
  k.loft([{ y: 10.5, p: o(3.7, 1.4) }, { y: 11.1, p: o(3.7, 1.4) }, { y: 11.2, p: o(3.55, 1.3), hi: true }], { m: 'frame' })
  k.loft([{ y: 11.1, p: o(2.7, 1.1) }, { y: 13.4, p: o(3.3, 1.35) }], { m: 'glass' })
  k.around(4, () => k.mirror(() => bar(k, [1.55, 11.1, 2.72], [1.95, 13.4, 3.32], .16)))
  k.loft([{ y: 13.3, p: o(3.9, 1.5) }, { y: 13.8, p: o(4.1, 1.6) }, { y: 14.7, p: o(2.4, 1) }, { y: 14.8, p: o(2.3, .95), hi: true }], { m: 'main' })
  k.at(0, 14.8, 0, () => { k.lathe([[.5, 0], [.4, .9], [0, .9]], { n: 8, m: 'frame' }); k.at(0, 1.2, 0, () => k.loft([{ y: -.5, p: rect(3.6, .5, .1) }, { y: .5, p: rect(4, .7, .1) }], { m: 'trim' }), [-.2, .5, 0]) })
}
/** A radar on a trailer. */
function dish(k) {
  const p = both([[1.6, 4.4], [2.2, 3.4], [2.2, -4.2]])
  for (const z of [-2.4, -.6]) k.at(-2.6, .85, z, () => k.lathe([[0, 0], [.75, 0], [.85, .12], [.85, 5.08], [.75, 5.2], [0, 5.2]], { axis: 'x', n: 14, m: 'frame' }))
  k.loft([{ y: .9, p: scaled(p, .95) }, { y: 1.7, p }, { y: 1.85, p: scaled(p, .95), hi: true }], { m: 'panel' })
  k.mirror(() => { for (const z of [3.2, -3.8]) { bar(k, [1.6, 1.3, z], [3.7, .4, z + Math.sign(z) * .5], .24); k.at(3.7, 0, z + Math.sign(z) * .5, () => k.lathe([[.75, 0], [.7, .3], [.3, .5], [0, .5]], { n: 10, m: 'metal' })) } })
  k.at(0, 1.8, 2.4, () => { k.loft([{ y: 0, p: rect(3, 2.2, .3) }, { y: .7, p: rect(2.8, 2, .3) }, { y: .82, p: rect(2.5, 1.7, .25), hi: true }], { m: 'panel' }); k.at(0, .8, 0, () => k.box(1.6, .18, .8, { m: 'rubber', foot: true, b: .05 })) })
  k.lathe([[1.5, 1.8], [1.3, 2.6], [1.5, 2.7], [1.5, 3.1], [0, 3.1]], { n: 14, m: 'frame', hi: [2] })
  k.at(0, 3, -.6, () => {
    k.mirror(() => flank(k, .75, [[-1.5, 0], [.7, 0], [-.3, 2.5], [-1.1, 2.5]], .45, { m: 'panel', low: true }))
    k.at(0, 2.9, 0, () => {
      k.lathe([[0, -1.1], [.9, -1], [1, -.3], [2.5, .25], [3.7, 1.15], [4.1, 1.7], [4.1, 1.95], [3.85, 1.95], [3.4, 1.4], [2.3, .7], [1, .3], [0, .22]], { axis: 'z', n: 20, m: 'main', hi: [6] })
      for (const x of [-1, 1]) bar(k, [x * 2.2, -1.9, 1.1], [x * .2, -.1, 3.5], .2)
      k.lathe([[.22, 3], [.6, 3.2], [.6, 3.8], [0, 3.9]], { axis: 'z', n: 10, m: 'trim' })
    }, [-.7, .5, 0])
  })
}
function windsock(k) {
  k.loft([{ y: 0, p: rect(3, 3, .7) }, { y: .8, p: rect(2.4, 2.4, .6) }, { y: .95, p: rect(2.1, 2.1, .5), hi: true }], { m: 'main' })
  k.lathe([[.36, .9], [.24, 5.8], [.4, 5.9], [.4, 6.2], [0, 6.3]], { n: 8, m: 'metal' })
  // the sock hangs a little: there is hardly any wind
  k.at(.2, 5, 0, () => { let x = 0, y = 0; for (let i = 0; i < 5; i++) { const t = -.06 - i * .11, r = 1.1 - i * .13; k.at(x, y, 0, () => k.lathe([[r * .72, .1], [r * .8, 0], [r, 0], [r - .12, 1.3], [r * .5, 1.3]], { axis: 'x', n: 12, m: i % 2 ? 'accent' : 'trim' }), [0, 0, t]); x += Math.cos(t) * 1.24; y += Math.sin(t) * 1.24 } }, [0, -.3, 0])
}
/** A dune: a long slope on the side of the wind, a steep hollow on the other, two horns. h high. */
function dune(k, h = 4.2) {
  const T = [-1, -.86, -.66, -.42, -.16, .12, .4, .64, .85, 1], back = t => [-9 * (1 - t * t) ** .7 + 7 * t * t, t * 14], crest = t => [2.4 * (1 - t * t) - .6 + 6.5 * t * t * t * t, t * 11], foot = t => [5.6 * (1 - t * t) - .4 + 7 * t * t, t * 13.4]
  const mix = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], ring = q => [...T.map(t => mix(back(t), crest(t), q)), ...[...T].reverse().map(t => mix(foot(t), crest(t), q ** .8))]
  k.loft([[0, 0], [h * .5, .42], [h * .86, .76], [h, .97]].map(([y, q]) => ({ y, p: ring(q) })), { m: 'accent', low: false, soft: true })
}

export default {
  land: { base: '#e2ca97', dark: '#d0b480', light: '#ecd9ad', pale: '#f4e8ca', line: '#e3a92f', deep: '#716c64', kind: 1, mark: 1 },
  targets: { main: '#c0623f', frame: '#4d3a31', trim: '#ecd3a0', panel: '#8c4530', metal: '#a89c8d', rubber: '#38302c', glow: '#ffb52e', accent: '#f6e7c9', ink: '#140e0b', glass: '#ffe2b0' },
  dust: ['#f6ead0', '#ead6ab', '#d9c08d'], track: '#a98a58',
  // built: main is concrete, panel is painted steel and cloth, accent is sand and canvas, and rubber is the worn blue of the marks.
  // grown: metal is stone, trim is dry grass, glass is a flower.
  paints: {
    built: { main: '#bdb5a6', frame: '#544d47', trim: '#e6b233', panel: '#98905f', metal: '#a3a7a4', rubber: '#4569b0', glow: '#ffd76a', accent: '#dcc48f', ink: '#15120f', glass: '#6ea3ae' },
    grown: { main: '#6f9446', frame: '#94704a', trim: '#d3b15c', panel: '#4d7a4a', metal: '#a89c8c', rubber: '#45403d', glow: '#ffffff', accent: '#d9c08a', ink: '#14120f', glass: '#d9683f' },
  },
  wall(k, long, deep) {
    if (long > 28) {
      const n = Math.max(1, Math.round(long / 5.8)), l = long / n
      for (let i = 0; i < n; i++) k.at(-long / 2 + l * (i + .5), 0, 0, () => blastPanel(k, l, deep, i, i === 0 || i === n - 1))
      return
    }
    const n = Math.max(1, Math.round(long / 5)), l = long / n
    for (let i = 0; i < n; i++) k.at(-long / 2 + l * (i + .5), 0, 0, () => gabion(k, l, deep * (i === n - 1 ? .9 : 1), i === n - 1 ? 3.5 : 4.3, i))
  },
  block(k, size, no) { [generator, fuel, containers][no](k, size) },
  edge(k, long) {
    k.at(-long / 2, 0, 0, () => {
      k.loft([{ y: 0, p: rect(1.5, 1.3, .3) }, { y: .5, p: rect(1.4, 1.2, .3) }, { y: 1.9, p: rect(.8, .8, .2) }, { y: 2, p: rect(.66, .66, .16), hi: true }], { m: 'main', low: false })
      k.loft([{ y: 1.2, p: rect(1.16, 1.02, .24) }, { y: 1.62, p: rect(.98, .92, .22) }], { m: 'trim', top: false, low: false })
    })
    for (const y of [.75, 1.7]) k.tube([[-long / 2, y, 0], [0, y - .25, 0], [long / 2, y, 0]], .16, { m: 'metal', n: 6, step: 3 })
  },
  trees: [palm, agave, cactus],
  small: [k => { stone(k, 1.6, 1.2, .8); k.at(1.05, 0, .55, () => stone(k, .8, .7, .45), [0, .7, 0]) }, tuft, button, k => stone(k, 1.1, .9, .55), tuft, k => stone(k, .9, .8, .5), k => { stone(k, 1.3, 1, .6); k.at(-.7, 0, .75, tuft, [0, 0, 0], .8) }, tuft, tyre],
  crate(k) {
    k.loft([{ y: .2, p: rect(2.3, 2.3, .14) }, { y: 1.7, p: rect(2.4, 2.4, .14) }], { m: 'panel' })
    k.loft([{ y: 1.7, p: rect(2.6, 2.6, .2) }, { y: 2.05, p: rect(2.6, 2.6, .2) }, { y: 2.3, p: rect(2.2, 2.2, .2), hi: true }], { m: 'panel' })
    // straps over the lid, clasps at the front, two feet
    for (const x of [-.82, .82]) { k.at(x, 1.24, 0, () => k.box(.3, 2.2, 2.74, { m: 'frame', b: .06 })); k.at(x, 1.55, 1.33, () => k.box(.56, .56, .3, { m: 'trim', b: .06 })) }
    for (const z of [-.8, .8]) k.at(0, 0, z, () => k.box(2.2, .3, .5, { m: 'frame', foot: true, b: .04 }))
    k.at(0, 2.28, 0, () => k.plate(star(.6), .1, { m: 'accent', b: .03 }))
  },
  barrel(k) {
    k.lathe([[.84, 0], [.92, .08], [.92, 2.24], [.84, 2.36], [.72, 2.36], [.7, 2.22], [0, 2.22]], { n: 14, m: 'rubber', hi: [2] })
    for (const y of [.8, 1.55]) k.at(0, y, 0, () => k.lathe([[.92, -.12], [1, -.05], [1, .05], [.92, .12]], { n: 14, m: 'trim' }))
    k.at(.34, 2.2, .2, () => k.lathe([[.2, 0], [.2, .16], [0, .16]], { n: 7, m: 'metal' }))
  },
  far: [
    { at: [-66, -107.2], draw: hangar }, { at: [-35, -97.5], draw: windsock }, { at: [10.5, -103.5], turn: .22, draw: jet }, { at: [48, -101.4], draw: tower }, { at: [101, -100.6], turn: -.5, draw: dish },
    { at: [157, -46], turn: .5, draw: dune, paint: 'grown' },
  ],
}
