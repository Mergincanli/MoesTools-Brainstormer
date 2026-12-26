// The test range of the Soviets: a proving ground in the snow, beside heavy industry. Concrete, rust, timber and firs.
import { rect, star, scaled } from './shape.js'

// What some surfaces mean in the `built` paint (see paints below)
const SNOW = 'accent', TIMBER = 'rubber', GREEN = 'metal', OCHRE = 'trim', RED = 'panel', STEEL = 'frame'

/** A round-ish outline that is not a circle: for snow, coal and bushes. */
const lump = (r, n, seed = 0, rz = r) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + .15 * Math.sin(i * 2.3 + seed) + .09 * Math.sin(i * 4.1 + seed * 3); return [Math.sin(a) * r * k, Math.cos(a) * rz * k] })
/** How far each of the five boughs of a fir reaches. */
const REACH = [1, .84, .97, .8, .92]
/** The boughs of a fir from above: five points that reach out, with bays between them. */
const jag = (r, turn = 0, bay = .62) => Array.from({ length: 10 }, (_, i) => { const a = turn + i / 5 * Math.PI, k = r * (i % 2 ? bay : REACH[i >> 1]); return [Math.sin(a) * k, Math.cos(a) * k] })
/** A soft cap of snow, r wide and h high, from y = 0 up. */
const cap = (k, r, h, seed = 0, rz = r, n = 9) => k.loft([{ y: 0, p: lump(r, n, seed, rz) }, { y: h * .65, p: lump(r * .8, n, seed, rz * .8) }, { y: h, p: lump(r * .4, n, seed, rz * .4) }], { m: SNOW, soft: true, low: false })
/** A cheap block from y = 0 up with a bright top edge, for things that stand there in numbers. */
const post = (k, w, h, l, m, b = .08) => k.loft([{ y: 0, p: rect(w, l) }, { y: h - b, p: rect(w, l) }, { y: h, p: rect(w - b * 2, l - b * 2), hi: true }], { m, low: false })
/** A surface of your own through rings of [x, y, z] corners, lowest first, each counter-clockwise seen from above. The last band gets no lines inside it. */
function skin(k, m, rings) {
  // a loft without corners starts a shape of this surface
  k.loft([{ y: 0, p: [] }], { m })
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0, n = rings[i].length; j < n; j++) k.quad(rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j], undefined, i + 2 === rings.length ? [0, 1, 0] : undefined)
}
/** A round limb from a to b that gets thinner: trunks, branches, struts. */
function limb(k, a, b, r0, r1, m, n = 5) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d)
  k.at(...a, () => k.lathe(r1 > .12 ? [[r0, 0], [r1, len], [0, len]] : [[r0, 0], [r1, len]], { n, m }), [Math.acos(d[1] / len), Math.atan2(d[0], d[2]), 0])
}
/** A thin straight bar from a to b, four-sided. */
const strut = (k, a, b, r, m = STEEL) => k.tube([a, b], r, { m, n: 4 })

// ------------------------------------------------------------------ what grows

/** A fir: tiers of boughs with snow that lies on them. tiers: [y, height, radius, turn, shift x, shift z]. tip: the bent top, [y, radius, height]. */
function fir(k, tiers, [y, r, high]) {
  k.lathe([[.6, 0], [.4, tiers[0][0] + .8]], { n: 6, m: 'frame' })
  tiers.forEach(([y0, h, R, turn, dx, dz], i) => k.at(dx, y0, dz, () => {
    const p = jag(R, turn), top = .2, rim = .36
    k.loft([{ y: 0, p: scaled(p, .9) }, { y: rim, p }, { y: h, p: scaled(p, top) }], { m: i % 2 ? 'panel' : 'main', top: false, low: false })
    // a star of snow that hugs the boughs: it reaches far out on each and leaves the tip and the bays green
    const on = (s, j, up) => [p[j][0] * s, rim + (h - rim) * (1 - s) / (1 - top) + up, p[j][1] * s]
    const far = j => (j % 2 ? [.72, .58, .7, .62, .76][((j >> 1) + i * 2) % 5] : [.87, .76, .85, .72, .82][(j / 2 + i) % 5])
    skin(k, SNOW, [p.map((_, j) => on(far(j), j, 0)), p.map((_, j) => on(far(j) - .06, j, .3)), p.map((_, j) => on(top * .85, j, .1))])
  }))
  // the leader, bent over by the wind
  const p = jag(r, .4)
  k.at(.1, y, 0, () => {
    k.loft([{ y: 0, p: scaled(p, .9) }, { y: .24, p }, { y: high * .55, p: scaled(p, .34, .34, .14, 0) }], { m: tiers.length % 2 ? 'panel' : 'main', top: false, low: false })
    k.loft([{ y: high * .3, p: scaled(p, .66, .66, .06, 0) }, { y: high * .76, p: scaled(p, .22, .22, .28, 0) }, { y: high, p: scaled(p, .07, .07, .74, .05) }], { m: SNOW, low: false })
  })
}
const firTall = k => fir(k, [[1.1, 2.4, 3.1, 0, 0, 0], [3.05, 2.2, 2.3, .66, .14, -.05], [4.95, 1.9, 1.6, 1.4, -.04, .08]], [6.45, 1.05, 2.5])
const firShort = k => fir(k, [[.75, 2.3, 2.75, .35, 0, 0], [2.75, 2.1, 1.85, 1.1, .08, .06]], [4.35, 1.2, 2.4])

/** A bare birch: a white trunk with black marks and brown twigs. */
function birch(k) {
  // roots, so that it stands in the ground and not on a plate
  for (const a of [.6, 2.7, 4.6]) limb(k, [0, .5, 0], [Math.sin(a) * 1.1, .02, Math.cos(a) * 1.1], .3, .09, 'frame', 4)
  const trunk = [[0, 0, 0], [.3, 3.4, 0], [.02, 6.4, .15], [.6, 9, 0]]
  limb(k, trunk[0], trunk[1], .5, .36, SNOW, 6)
  limb(k, trunk[1], trunk[2], .36, .24, SNOW, 6)
  limb(k, trunk[2], trunk[3], .24, .09, SNOW)
  // black marks on the bark
  for (const [x, y, z, w] of [[.1, 1.1, .45, .5], [.2, 2.3, .38, .34], [.16, 5, .3, .36]]) k.at(x, y, z, () => k.box(w, .17, .16, { m: 'ink', b: 0 }))
  // boughs: a white start and a brown end
  for (const [a, b, c, r] of [
    [[.2, 3.5, 0], [-1.4, 5.1, .45], [-2.7, 6.9, .2], .24],
    [[.14, 5.1, .05], [1.7, 6.5, -.5], [2.3, 8.3, -.2], .22],
    [[.1, 4.3, .05], [.7, 5.6, 1.5], [.4, 6.9, 2.1], .19],
    [[.04, 6.1, .12], [-1, 7.5, -.7], [-1.2, 8.9, -1], .18],
  ]) {
    limb(k, a, b, r, r * .62, SNOW)
    limb(k, b, c, r * .62, .07, 'frame')
  }
  for (const [a, b] of [[[-1.4, 5.1, .45], [-1.7, 6.3, 1.3]], [[1.7, 6.5, -.5], [2.8, 6.8, .5]]]) limb(k, a, b, .12, .07, 'frame')
}

/** A sawn stump with a cap of snow, and a low juniper beside it. */
function stump(k) {
  k.lathe([[1.05, 0], [.78, .42], [.72, 1.25]], { n: 9, m: 'frame' })
  k.lathe([[.72, 1.25], [.6, 1.34], [0, 1.34]], { n: 9, m: 'trim', hi: [0] })
  for (const a of [.4, 2.5, 4.4]) limb(k, [Math.sin(a) * .7, .45, Math.cos(a) * .7], [Math.sin(a) * 1.75, .04, Math.cos(a) * 1.75], .3, .1, 'frame')
  k.at(-.22, 1.34, -.14, () => cap(k, .55, .34, 4, .48, 7))
  for (const [x, z, r, h, turn] of [[1.55, .7, 1.25, 1.35, .2], [2.4, -.45, .85, .95, 1.1], [.85, 1.75, .7, .75, .7]]) k.at(x, 0, z, () => {
    const p = jag(r, turn, .7)
    k.loft([{ y: 0, p: scaled(p, .7) }, { y: h * .35, p }, { y: h, p: scaled(p, .25) }], { m: turn > 1 ? 'panel' : 'main', low: false })
    if (r > .8) k.at(-.12, h * .9, -.14, () => cap(k, r * .66, h * .14, turn * 7, r * .42, 11))
  })
}

// ------------------------------------------------------------------ square blocks

/** Drain pipes of concrete, stacked on timbers. */
function pipes(k, s) {
  const r = s * .116, len = s * .9, lift = .3
  for (const z of [-len * .28, len * .28]) k.at(0, 0, z, () => post(k, s * .94, lift, .9, TIMBER))
  const places = [[-2.06 * r, 0], [0, 0], [2.06 * r, 0], [-1.03 * r, 1.76 * r], [1.03 * r, 1.76 * r]]
  places.forEach(([x, y], i) => k.at(x, lift + r + y, -len / 2 + (i > 2 ? -.15 : [0, .25, -.1][i]), () => {
    // a pipe with a collar at the near end and a dark bore
    k.lathe([[r * .66, 0], [r - .14, 0], [r - .03, .12], [r - .03, len - .9], [r + .06, len - .82], [r + .06, len - .1], [r - .08, len], [r * .68, len], [r * .62, len - .3]], { axis: 'z', n: 16, hi: [1, 5] })
    k.lathe([[r * .62, len - .3], [0, len - .3]], { axis: 'z', n: 16, m: 'ink' })
    // a stencil ring on one of them
    if (i === 3) k.lathe([[r + .09, len - .64], [r + .09, len - .34]], { axis: 'z', n: 16, m: RED })
  }))
  // wedges that hold the lowest ones
  for (const d of [1, -1]) for (const z of [-len * .28, len * .28]) k.at(d * (3.06 * r + .25), lift, z, () => k.loft([{ y: 0, p: rect(.95, .8) }, { y: .8, p: scaled(rect(.25, .8), 1, 1, -d * .35) }], { m: TIMBER, low: false }))
  // snow on the top two, and drifted against the side
  for (const [x, z, l] of [[-1.03 * r, -.6, len * .68], [1.03 * r, .1, len * .58]]) k.at(x, lift + 3.76 * r - .2, z, () => { const p = scaled([[-.5, -.42], [-.12, -.55], [.38, -.46], [.52, -.1], [.44, .4], [.08, .56], [-.36, .46], [-.55, .06]], r * 1.15, l); k.loft([{ y: 0, p }, { y: .22, p: scaled(p, .74, .86) }, { y: .34, p: scaled(p, .3, .66) }], { m: SNOW, soft: true, low: false }) })
  k.at(-s * .42, 0, -s * .1, () => cap(k, .75, .7, 3, 2.3))
}

/** A steel hedgehog on a slab: three beams crossed and bolted, to stop a tank. */
function hedgehog(k, s) {
  k.loft([{ y: 0, p: rect(s, s, 1.1) }, { y: .38, p: rect(s, s, 1.1) }, { y: .5, p: rect(s - .3, s - .3, 1), hi: true }])
  // snow drifted into two corners, and paint on the near edge
  k.at(-s * .3, .48, -s * .3, () => cap(k, 1.55, .5, 1, 1.25))
  k.at(s * .32, .48, s * .24, () => cap(k, .95, .36, 4, 1.35))
  for (let i = -2; i <= 2; i++) k.at(i * 1.15, .25, s / 2, () => k.box(.56, .3, .1, { m: i % 2 ? STEEL : OCHRE, b: 0 }))
  const len = 7.3, t = .47, y = .5 + Math.sin(t) * len / 2 + .22
  for (let i = 0; i < 3; i++) {
    const a = .3 + i * Math.PI * 2 / 3
    k.at(0, y, 0, () => {
      k.box(.26, .7, len, { m: TIMBER, b: .04 })
      for (const d of [-.38, .38]) k.at(0, d, 0, () => k.box(.82, .2, len, { m: TIMBER, b: .06 }))
    }, [-t, a, 0])
    // snow on the end that points up
    const h = Math.cos(t) * (len / 2 - .55), up = y + Math.sin(t) * (len / 2 - .55)
    k.at(Math.sin(a) * h, up + .38, Math.cos(a) * h, () => cap(k, .46, .32, i * 2, .6, 7), [-t, a, 0])
  }
  // the bolted heart of it
  k.at(0, y, 0, () => {
    k.box(1.5, 1.25, 1.5, { m: STEEL, b: .14 })
    k.bolts([[-.45, .63, -.45], [.45, .63, -.45], [-.45, .63, .45], [.45, .63, .45]], .16, { m: GREEN })
  }, [0, .3, 0])
}

// ------------------------------------------------------------------ the large things beyond the fence

/** A factory hall with a saw-tooth roof, and a low annex. */
function factory(k) {
  const W = 28, D = 13, H = 5.6, tw = W / 4, th = 3.2
  k.loft([{ y: 0, p: rect(W + .9, D + .9, .3) }, { y: 1.1, p: rect(W + .9, D + .9, .3) }, { y: 1.35, p: rect(W + .4, D + .4, .2), hi: true }])
  k.loft([{ y: 1.2, p: rect(W, D) }, { y: H, p: rect(W, D) }], { m: TIMBER, top: false, low: false })
  for (let i = 0; i <= 4; i++) k.at(-W / 2 + i * tw, 1.3, D / 2, () => post(k, .9, H - 1.2, .55, 'main'))
  k.at(0, H, 0, () => k.loft([{ y: 0, p: rect(W + .7, D + .7) }, { y: .6, p: rect(W + .7, D + .7) }, { y: .75, p: rect(W + .4, D + .4), hi: true }]))
  // three bays of tall windows, one of them lit, and the great door
  for (let i = 0; i < 3; i++) for (const d of [-1.35, 1.35]) k.at(-W / 2 + tw * (i + .5) + d, 3.7, D / 2 + .05, () => {
    k.box(1.9, 3.2, .16, { m: i === 1 && d > 0 ? OCHRE : 'glass', b: 0 })
    k.box(.18, 3.2, .26, { m: STEEL, b: 0 })
    k.box(1.9, .18, .26, { m: STEEL, b: 0 })
    k.at(0, -1.75, .1, () => k.box(2.3, .34, .4, { b: .08 }))
  })
  k.at(W / 2 - tw / 2, 0, D / 2 + .16, () => {
    k.at(0, 0, 0, () => post(k, 4.6, 5, .3, STEEL, .12))
    for (const x of [-1.05, 1.05]) k.at(x, 2.5, .2, () => k.box(1.8, 4.5, .14, { m: GREEN, b: .05 }))
    for (const x of [-1.05, 1.05]) k.at(x, 1.5, .3, () => k.box(1.8, .5, .1, { m: OCHRE, b: 0 }))
    k.at(0, 5.3, .15, () => k.box(5.4, .5, .9, { b: .1 }))
  })
  // the saw-tooth roof: a long slope with snow, then a wall of glass
  for (let i = 0; i < 4; i++) k.at(-W / 2 + tw * (i + .5), H + .75, 0, () => {
    k.loft([{ y: 0, p: rect(tw, D - .2) }, { y: th, p: scaled(rect(.3, D - .2), 1, 1, tw / 2 - .15) }], { m: TIMBER, low: false })
    const run = tw - .3, a = Math.atan2(th, run), slope = Math.hypot(run, th)
    k.at(-.15, th / 2, 0, () => {
      k.at(0, .16, 0, () => k.box(slope + .4, .34, D + .6, { m: STEEL, b: .08 }))
      // the snow has slid: its lower edge is ragged
      const up = slope * .42, z = D / 2 - .4, ends = [[1.6, .5, 2.4, .9, 1.9], [.7, 2.3, 1.2, 2.6, .5], [2.2, 1, 1.7, .3, 2.5], [.6, 1.8, .9, 2.2, 1.3]][i]
      k.at(0, .33, 0, () => k.plate([...ends.map((d, j) => [-slope / 2 + d, -z + j * z / 2]), [up, z], [up, -z]], .34, { m: SNOW, b: .12 }))
      if (i % 2) k.at(-.9, .33, i === 1 ? -2.6 : 2.2, () => { k.lathe([[.55, 0], [.55, 1.3], [.85, 1.45], [.85, 1.75], [0, 2.1]], { n: 10, m: STEEL, hi: [2] }) }, [0, 0, -a])
    }, [0, 0, a])
    k.at(tw / 2 + .06, th * .47, 0, () => {
      k.box(.16, th * .78, D - 1.2, { m: 'glass', b: 0 })
      for (let j = -2; j <= 2; j++) k.at(.08, 0, j * 2.35, () => k.box(.16, th * .78, .26, { m: STEEL, b: 0 }))
    })
  })
  // the annex with its vents
  k.at(-W / 2 - 3.6, 0, 1.2, () => {
    k.loft([{ y: 0, p: rect(7, 8.4, .3) }, { y: 4.4, p: rect(7, 8.4, .3) }, { y: 5, p: rect(7.6, 9, .4) }, { y: 5.2, p: rect(7.2, 8.6, .4), hi: true }])
    k.at(.3, 5.2, .5, () => k.loft([{ y: 0, p: rect(5.8, 6.4, 1.4) }, { y: .4, p: rect(5, 5.6, 1.4) }, { y: .55, p: rect(3, 3.6, 1) }], { m: SNOW, soft: true, low: false }))
    for (const x of [-1.6, .4]) k.at(x, 5.2, -2.4, () => k.lathe([[.65, 0], [.65, 1.6], [.95, 1.75], [.95, 2.05], [0, 2.5]], { n: 10, m: STEEL, hi: [2] }))
    k.at(-.6, 1.9, 4.25, () => k.box(2.6, 1.8, .16, { m: 'glass', b: 0 }))
    k.at(2.1, 0, 4.25, () => post(k, 1.6, 3, .2, STEEL))
  })
  // the flue that leads to the chimney
  k.tube([[W / 2 - .2, 3.2, 3], [W / 2 + 3.2, 3.2, 3], [W / 2 + 6.5, 3.2, 7]], .75, { m: STEEL, n: 8, step: 4 })
  for (const x of [1, 2.6]) k.at(W / 2 + x, 3.2, 3, () => k.lathe([[.7, -.2], [.98, -.2], [.98, .2], [.7, .2]], { axis: 'x', n: 10, m: GREEN }))
  k.at(W / 2 + 2, 0, 3, () => post(k, .7, 2.6, .7, 'main'))
}

/** A brick chimney with steel hoops and two painted bands. */
function chimney(k) {
  const R = y => 2.7 - (y - 2) * .045
  k.loft([{ y: 0, p: rect(7, 7, 1.6) }, { y: 1.7, p: rect(6.6, 6.6, 1.5) }, { y: 2.3, p: rect(5.8, 5.8, 1.4), hi: true }])
  k.at(-2.2, 2.2, 1.6, () => cap(k, 1.1, .5, 2, 1.5))
  k.lathe([[R(2), 2], [R(21.6), 21.6]], { n: 16, m: TIMBER })
  for (const y of [4, 9, 13.6]) k.lathe([[R(y) + .02, y - .3], [R(y) + .26, y - .2], [R(y) + .26, y + .2], [R(y) + .02, y + .3]], { n: 16, m: STEEL, hi: [1] })
  // white and red near the top, so that pilots see it
  for (const [y0, y1, m] of [[16.4, 18.2, SNOW], [18.2, 19.4, RED]]) k.lathe([[R(y0) + .08, y0], [R(y1) + .08, y1]], { n: 16, m })
  k.lathe([[R(21.2), 21.2], [2.3, 21.7], [2.3, 22.6], [1.55, 22.6], [1.55, 22]], { n: 16, m: STEEL, hi: [2] })
  k.lathe([[1.55, 22], [0, 22]], { n: 16, m: 'ink' })
  // the ladder up the near side
  const lean = Math.atan(.045)
  for (const x of [-.5, .5]) k.at(x, 11.3, R(11.3) + .28, () => k.box(.2, 18, .2, { m: STEEL, b: 0 }), [-lean, 0, 0])
  for (let y = 3; y < 20; y += 1.25) k.at(0, y, R(y) + .28, () => k.box(.9, .16, .16, { m: STEEL, b: 0 }))
}

/** A water tank on four legs under a pointed roof. */
function tower(k) {
  const foot = 4.1, head = 2.9, H = 9
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    k.at(x * foot, 0, z * foot, () => post(k, 1.5, .7, 1.5, 'main', .16))
    k.loft([{ y: .6, p: scaled(rect(.75, .75), 1, 1, x * foot, z * foot) }, { y: H + .4, p: scaled(rect(.62, .62), 1, 1, x * head, z * head) }], { m: STEEL, top: false, low: false })
  }
  const at = y => foot + (head - foot) * (y - .6) / (H - .2)
  for (let side = 0; side < 4; side++) k.at(0, 0, 0, () => {
    for (const [a, b] of [[1.2, 4.9], [4.9, 8.6]]) {
      strut(k, [-at(a), a, at(a)], [at(b), b, at(b)], .17)
      strut(k, [at(a), a, at(a)], [-at(b), b, at(b)], .17)
      strut(k, [-at(b), b, at(b)], [at(b), b, at(b)], .2)
    }
  }, [0, side * Math.PI / 2, 0])
  k.lathe([[.6, 0], [.6, H]], { n: 8, m: GREEN })
  // the deck, the tank and its hoops
  k.lathe([[0, H - .2], [4.7, H], [4.7, H + .5], [4.2, H + .5]], { n: 20, m: STEEL, hi: [2] })
  k.lathe([[4.1, H + .5], [4.3, H + 1], [4.3, H + 5.4], [4.1, H + 5.7]], { n: 20, m: GREEN })
  for (const y of [H + 1.5, H + 4.8]) k.lathe([[4.3, y - .2], [4.48, y - .12], [4.48, y + .12], [4.3, y + .2]], { n: 20, m: STEEL, hi: [1] })
  // the roof, with snow on its upper half
  k.lathe([[4.1, H + 5.6], [4.8, H + 5.6], [4.8, H + 5.95], [.3, H + 8.3]], { n: 20, m: STEEL, hi: [1] })
  const roof = (r, a, up) => [Math.sin(a) * r, H + 5.95 + (4.8 - r) * .522 + up, Math.cos(a) * r]
  const edge = [3.8, 3.2, 3.5, 3.4, 4, 3.1, 3.5, 3.8, 3, 3.6, 3.3, 3.9, 3.2], turn = j => j / edge.length * Math.PI * 2
  skin(k, SNOW, [edge.map((r, j) => roof(r, turn(j), 0)), edge.map((r, j) => roof(r - .2, turn(j), .34)), edge.map((_, j) => roof(.3, turn(j), .24))])
  k.lathe([[.3, H + 8.4], [.3, H + 9.2], [.55, H + 9.4], [0, H + 9.8]], { n: 8, m: OCHRE })
  // the star on the near side
  k.at(0, H + 3.15, 4.38, () => {
    k.plate(scaled(star(1.55), 1, -1), .14, { m: OCHRE, b: .04 })
    k.at(0, .14, 0, () => k.plate(scaled(star(1.02), 1, -1), .06, { m: RED, b: 0 }))
  }, [Math.PI / 2, 0, 0])
  for (const x of [1.95, 2.85]) strut(k, [x, 0, 4.9], [x, H + .5, 3.85], .12)
  for (let y = 1; y < H; y += 1.2) k.at(2.4, y, 4.9 - y / (H + .5) * 1.05, () => k.box(.9, .15, .15, { m: STEEL, b: 0 }))
}

/** A gantry crane on rails, with a crate on its hook. */
function crane(k) {
  const X = 9, H = 12.4
  for (const s of [1, -1]) {
    // the rail and its sleepers
    for (let z = -6.5; z <= 6.5; z += 2.6) k.at(s * X, 0, z, () => post(k, 2.6, .25, .9, TIMBER))
    k.at(s * X, .42, 0, () => k.box(.45, .34, 15.4, { m: STEEL, b: .06 }))
    // the bogie with its wheels, and the two legs
    k.at(s * X, 1.45, 0, () => k.box(1.2, .9, 8.6, { m: STEEL, b: .14 }))
    for (const z of [-3.2, -1.9, 1.9, 3.2]) k.at(s * X, 1.1, z, () => k.lathe([[0, -.42], [.52, -.42], [.52, .42], [0, .42]], { axis: 'x', n: 10, m: 'main', hi: [1] }))
    for (const z of [-1, 1]) k.loft([{ y: 1.8, p: scaled(rect(.9, 1), 1, 1, s * X, z * 3.5) }, { y: H, p: scaled(rect(.9, .9), 1, 1, s * X, z * .65) }], { m: GREEN })
    k.at(s * X, 6.2, 0, () => k.box(.5, .5, 4.6, { m: GREEN, b: .08 }))
    strut(k, [s * X, 2, -3.3], [s * X, 6.2, 2], .16)
  }
  // the girder, with snow on it and warning paint at its ends
  k.at(0, H + .8, 0, () => {
    k.box(X * 2 + 4, 1.7, 2.1, { m: GREEN, b: .18 })
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) k.at(s * (X + 1.85 - i * .48), 0, 0, () => k.box(.48, 1.82, 2.22, { m: i % 2 ? STEEL : OCHRE, b: 0 }))
    for (let x = -7; x <= 7; x += 2.8) k.at(x, 0, 1.08, () => k.box(.26, 1.4, .14, { m: STEEL, b: 0 }))
    for (const [x, l] of [[-4.6, 8.4], [6, 4]]) k.at(x, .85, 0, () => k.loft([{ y: 0, p: [[-l / 2, -1.08], [l * .46, -1.08], [l * .38, -.3], [l / 2, .4], [l * .4, 1.08], [-l * .42, 1.08], [-l * .5, .3], [-l * .4, -.3]] }, { y: .34, p: [[-l * .42, -.7], [l * .36, -.7], [l * .3, -.2], [l * .38, .3], [l * .3, .7], [-l * .34, .7], [-l * .4, .2], [-l * .32, -.2]] }], { m: SNOW, low: false }))
  })
  // the trolley, its cables, the hook and a crate
  const t = 2.6
  k.at(t, H - .5, 0, () => k.box(3, .9, 2.8, { m: STEEL, b: .14 }))
  for (const s of [-.6, .6]) strut(k, [t + s, H - .9, 0], [t + s * .5, 7.6, 0], .13, 'ink')
  k.at(t, 7.1, 0, () => { k.box(1.3, 1, .9, { m: OCHRE, b: .16 }); k.at(0, -.5, 0, () => k.lathe([[.16, 0], [.16, -.5], [.34, -.8], [.16, -1]], { n: 6, m: STEEL })) })
  for (const x of [-1.7, 1.7]) for (const z of [-1.3, 1.3]) strut(k, [t, 5.9, 0], [t + x, 4.7, z], .11, 'ink')
  k.at(t, 2, 0, () => {
    k.box(3.8, 2.7, 3, { m: TIMBER, foot: true, b: .14 })
    for (const x of [-1.2, 1.2]) k.at(x, 1.35, 0, () => k.box(.36, 2.86, 3.16, { m: STEEL, b: .04 }))
  }, [0, .18, 0])
  // the cab under the girder
  k.at(-X + 1.8, H - 1.45, .2, () => {
    k.box(2.4, 2.5, 2.4, { m: 'main', b: .2 })
    k.at(0, .2, 1.22, () => k.box(1.8, 1.2, .12, { m: 'glass', b: 0 }))
    k.at(1.22, .2, 0, () => k.box(.12, 1.2, 1.8, { m: 'glass', b: 0 }))
  })
}

/** A power pylon of steel lattice. */
function pylon(k) {
  const foot = 3.8, waist = 1.15, H = 15, at = y => foot + (waist - foot) * y / H
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    k.at(x * foot, 0, z * foot, () => post(k, 1.5, .8, 1.5, 'main', .18))
    k.loft([{ y: .7, p: scaled(rect(.62, .62), 1, 1, x * at(.7), z * at(.7)) }, { y: H, p: scaled(rect(.5, .5), 1, 1, x * waist, z * waist) }], { m: STEEL, top: false, low: false })
    strut(k, [x * waist, H, z * waist], [x * .45, H + 6, z * .45], .24)
  }
  for (let side = 0; side < 4; side++) k.at(0, 0, 0, () => {
    for (const [a, b] of [[.9, 6], [6, 10.8], [10.8, H]]) {
      strut(k, [-at(a), a, at(a)], [at(b), b, at(b)], .15)
      strut(k, [at(a), a, at(a)], [-at(b), b, at(b)], .15)
      strut(k, [-at(b), b, at(b)], [at(b), b, at(b)], .2)
    }
  }, [0, side * Math.PI / 2, 0])
  // two cross arms with snow, and strings of insulators
  for (const [y, w] of [[H + .4, 13], [H + 4.6, 9]]) {
    k.at(0, y, 0, () => k.box(w, .55, 1.1, { m: STEEL, b: .1 }))
    k.at(-w * .22, y + .26, 0, () => k.loft([{ y: 0, p: rect(w * .4, .9, .3) }, { y: .28, p: rect(w * .3, .4, .15) }], { m: SNOW, soft: true, low: false }))
    for (const s of [-1, 1]) {
      strut(k, [s * w / 2, y, 0], [s * .6, y + 1.7, 0], .14)
      k.at(s * (w / 2 - .4), y - .25, 0, () => { for (let i = 0; i < 3; i++) k.at(0, -.42 * (i + 1), 0, () => k.lathe([[0, 0], [.44, 0], [.2, .24], [0, .28]], { n: 8, m: 'glass' })) })
    }
  }
  k.lathe([[.6, H + 5.9], [.2, H + 7], [0, H + 7.2]], { n: 6, m: STEEL })
}

/** A heap of coal under snow, with the belt that feeds it. */
function coal(k) {
  const rings = [[0, lump(9.6, 14, 1, 8.4)], [2.4, lump(6.6, 14, 2, 5.9)], [5.2, lump(3.2, 14, 1, 3)], [7.6, lump(.45, 14, 2)]]
  k.loft(rings.map(([y, p]) => ({ y, p })), { m: STEEL, low: false })
  // snow on the peak, reaching down in tongues
  const at = y => { const i = y > rings[2][0] ? 2 : y > rings[1][0] ? 1 : 0, [y0, a] = rings[i], [y1, b] = rings[i + 1], f = (y - y0) / (y1 - y0); return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * f, q[1] + (b[j][1] - q[1]) * f]) }
  const low = [4.4, 6, 5.2, 3.6, 6.2, 5.8, 3.9, 6, 5.3, 4.1, 6.3, 5.5, 3.5, 5.9]
  skin(k, SNOW, [low.map((y, j) => { const [x, z] = at(y)[j]; return [x * 1.04, y + .05, z * 1.04] }), rings[3][1].map(([x, z]) => [x, 7.85, z])])
  // the lumps that the heap is made of
  for (let i = 0; i < 26; i++) {
    const y = .5 + (i * 7 % 26) / 26 * 3.6, j = i * 5 % 14, [x, z] = at(y)[j], r = .48 + (i % 3) * .16
    k.at(x, y - r * .5, z, () => k.loft([{ y: 0, p: lump(r, 6, i) }, { y: r * .7, p: lump(r * .85, 6, i + 1) }, { y: r * 1.15, p: lump(r * .3, 6, i) }], { m: i % 3 ? STEEL : 'ink', low: false }), [0, i, 0])
  }
  // loose lumps around the foot
  for (const [x, z, r, seed] of [[9.6, 3.5, 1.1, 1], [8.2, 6.6, .7, 3], [-6.4, 7.6, .9, 2], [3, 9.2, .6, 5]]) k.at(x, 0, z, () => k.loft([{ y: 0, p: lump(r, 7, seed) }, { y: r * .8, p: lump(r * .72, 7, seed) }, { y: r * 1.1, p: lump(r * .2, 7, seed) }], { m: STEEL, low: false }))
  k.at(-5.2, 0, 5.6, () => cap(k, 2.2, .7, 3, 1.4))
  // the belt: it climbs from a hopper to over the top, on trestles
  const a = [-13.5, 1.6, 0], b = [-1.2, 8.8, 0], lean = Math.atan2(b[1] - a[1], b[0] - a[0]), long = Math.hypot(b[0] - a[0], b[1] - a[1])
  k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, () => {
    k.box(long, .5, 1.7, { m: 'ink', b: .08 })
    for (const z of [-1, 1]) k.at(0, .05, z, () => k.box(long + .3, .75, .34, { m: OCHRE, b: .08 }))
    for (let x = -long / 2 + 1.2; x < long / 2; x += 2.1) k.at(x, .34, 0, () => k.box(.4, .24, 1.3, { m: STEEL, b: 0 }))
  }, [0, 0, lean])
  for (const [x, h] of [[-9.6, 3.6], [-5, 6.3]]) for (const z of [-1, 1]) limb(k, [x, 0, z * 2], [x, h, z * .9], .34, .28, STEEL, 6)
  k.at(-14.4, 0, 0, () => k.loft([{ y: 0, p: rect(2.2, 2.2) }, { y: 1.2, p: rect(2.4, 2.4) }, { y: 2.6, p: rect(3.8, 3.8, .4) }, { y: 2.8, p: rect(3.4, 3.4, .4), hi: true }], { m: GREEN }))
  k.at(-1.1, 8.3, 0, () => k.lathe([[0, -1.1], [.65, -1.1], [.65, 1.1], [0, 1.1]], { axis: 'z', n: 12, m: GREEN, hi: [1] }))
}

// ------------------------------------------------------------------ small things, all in the `grown` paint

/** Stones with snow on the largest. */
const stones = k => {
  for (const [x, z, r, seed] of [[0, 0, .54, 1], [.75, .32, .3, 3]]) k.at(x, 0, z, () => k.loft([{ y: 0, p: lump(r, 6, seed) }, { y: r * .6, p: lump(r * .9, 6, seed) }, { y: r * .95, p: lump(r * .45, 6, seed) }], { m: 'metal', low: false }))
  k.at(-.07, .43, -.05, () => cap(k, .32, .18, 2, .27, 7))
}
/** Dry grass that sticks out of the snow. */
const tuft = k => {
  k.one(() => { for (const [x, z, h] of [[-.6, .15, .55], [-.3, -.4, .85], [.15, -.25, .98], [.55, -.1, .7], [.3, .4, .75], [-.2, .42, .6]]) limb(k, [x * .25, 0, z * .25], [x, h, z], .2, .03, 'trim', 3) })
  k.at(.1, 0, .5, () => cap(k, .42, .2, 5, .28, 7))
}
/** A frozen puddle. */
const ice = k => { k.plate(lump(.95, 10, 4, .65), .07, { m: 'glass', b: 0 }) }
/** Shell cases from the last firing. */
const shells = k => {
  for (const [x, z, a] of [[0, 0, .5], [.75, .45, -.9]]) k.at(x, .14, z, () => k.lathe([[0, -.6], [.26, -.6], [.26, -.45], [.21, -.42], [.21, .3], [.15, .46], [.15, .62], [0, .62]], { axis: 'z', n: 8, m: 'trim', hi: [1] }), [0, a, 0])
  k.at(-.45, 0, .2, () => cap(k, .42, .26, 3, .36, 7))
}
/** Broken boards with a little snow. */
const planks = k => {
  k.at(0, .08, 0, () => k.box(2.3, .18, .44, { m: 'trim', b: .04 }), [0, .5, .03])
  k.at(.2, .2, .25, () => k.box(1.5, .18, .4, { m: 'frame', b: .04 }), [0, -.45, -.06])
  k.at(-.55, .18, .3, () => cap(k, .34, .22, 6, .28, 7))
}
/** A cog wheel that lies flat, from some old machine. */
const cog = k => {
  k.lathe([[.34, 0], [.82, 0], [.82, .2], [.74, .26], [.34, .26], [.3, .16]], { n: 16, m: 'metal', hi: [2] })
  k.one(() => k.around(8, () => k.at(0, .1, .9, () => k.box(.28, .2, .26, { m: 'metal', b: 0 }))))
  k.at(-.5, .1, .35, () => cap(k, .46, .24, 1, .34, 7))
}
/** A wheel that came off something, half sunk in the snow. */
const wheel = k => {
  k.at(0, .2, 0, () => {
    k.lathe([[.5, -.2], [.82, -.24], [1, -.08], [1, .2], [.82, .36], [.5, .3]], { n: 14, m: 'rubber', hi: [2] })
    k.lathe([[.5, .3], [.5, .12], [.28, .12], [.24, .34], [0, .36]], { n: 10, m: 'metal', hi: [2] })
  }, [.3, 0, .16])
  k.at(-.5, 0, -.62, () => cap(k, .8, .5, 2, .62, 8))
}

export default {
  /** Colours of the ground (see landMat in blaze.js). */
  land: { base: '#dfe3e6', dark: '#b9bfc6', light: '#eef1f2', pale: '#fbfcfc', line: '#c23b33', deep: '#5d6169', kind: 0, mark: 0 },
  /** The colours of the targets, so that they stand out here: a name in paint.js, or a list of its own. */
  targets: 'sand',
  dust: ['#ffffff', '#eef1f4', '#dfe4ea'], track: '#8f98a4',
  /**
   * Two paints: for what was built and for what grew. The names are the surfaces of the kit.
   * Built: main is concrete, frame dark steel, metal grey-green, rubber timber, rust and brick, trim ochre, panel a little red.
   */
  paints: {
    built: { main: '#8e949b', frame: '#474b55', trim: '#cf9b3f', panel: '#a8382f', metal: '#76897a', rubber: '#94694b', glow: '#ffcf5a', accent: '#f4f7f9', ink: '#15161a', glass: '#b3cbd9' },
    grown: { main: '#2f6b57', frame: '#5a4236', trim: '#bfa172', panel: '#24574a', metal: '#8b929b', rubber: '#41454c', glow: '#ffffff', accent: '#f8fbfd', ink: '#121417', glass: '#c3dbe8' },
  },
  /** A wall `long` along x and `deep` along z, around its middle, on the ground. At most 4.6 high: the unit behind it must stay in sight. */
  wall(k, long, deep) {
    const n = Math.max(1, Math.round(long / 6)), l = long / n
    for (let i = 0; i < n; i++) k.at(-long / 2 + l * (i + .5), 0, 0, () => {
      k.loft([{ y: 0, p: rect(l - .12, deep, .3) }, { y: .9, p: rect(l - .12, deep, .3) }, { y: 1.5, p: rect(l - .12, deep * .52, .2) }, { y: 3.7, p: rect(l - .12, deep * .42, .2) }, { y: 3.9, p: rect(l - .4, deep * .34, .14), hi: true }])
      // the snow on top lies differently on each slab: its edges wander
      const a = l * .5 - .42, w = deep * .27, turn = i % 2 ? -1 : 1, wander = [[1.12, .8, 1.3], [.85, 1.3, .9], [1.25, .95, 1.05]][i % 3]
      const snow = [[-a, -w * .8], [-a * .2, -w * wander[1]], [a, -w * .9], [a, w * .75], [a * .55, w * wander[0]], [a * .1, w * .82], [-a * .45, w * wander[2]], [-a, w * .8]].map(([x, z]) => [x, z * turn])
      k.at(0, 3.84, 0, () => k.loft([{ y: 0, p: snow }, { y: .3, p: scaled(snow, .9, .76) }, { y: .45, p: scaled(snow, .5, .36, (i % 3 - 1) * .5) }], { m: SNOW, soft: true }))
      for (const d of [1, -1]) {
        const z = d * deep * .235
        if (i % 3 === 0) {
          // warning paint
          k.at(l * .14, 2.4, z, () => { k.box(1.9, .9, .12, { m: OCHRE, b: .03 }); for (const x of [-.5, .28]) k.at(x, 0, .02 * d, () => k.box(.3, .9, .13, { m: STEEL, b: 0 }), [0, 0, -.6]) })
        } else if (i % 3 === 1) {
          // two ribs that hold it up
          for (const x of [-.27, .27]) k.at(x * l, .9, 0, () => k.loft([{ y: 0, p: scaled(rect(.55, .7), 1, 1, 0, d * deep * .34) }, { y: 2.55, p: scaled(rect(.5, .3), 1, 1, 0, d * deep * .22) }], { low: false }))
        } else k.at(0, 2.3, z, () => k.box(l * .42, .42, .12, { m: RED, b: .03 }))
      }
    })
  },
  /** A square thing, `size` wide. no: 0, 1 or 2, three different ones. */
  block(k, size, no) {
    const s = size
    if (no === 1) return pipes(k, s)
    if (no === 2) return hedgehog(k, s)
    k.loft([{ y: 0, p: rect(s, s, 1.4) }, { y: 2.6, p: rect(s * .94, s * .94, 1.3) }, { y: 3.1, p: rect(s * .84, s * .84, 1.2), hi: true }])
    k.at(0, 3.1, 0, () => { k.plate(rect(s * .7, s * .7, 1), .4, { m: SNOW }); k.at(0, .4, 0, () => k.plate(star(s * .24), .16, { m: RED, b: .05 })) })
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 1.7, s * .475, () => k.box(s * .5, .5, .3, { m: 'ink', b: .02 })), [0, i * Math.PI / 2, 0])
  },
  /** A piece of the fence around the range, `long` along x: a post with a cap of snow, two rails, the lower one sagging. */
  edge(k, long) {
    k.at(-long / 2, 0, 0, () => {
      post(k, .66, 3, .66, STEEL, .1)
      k.at(0, 3, 0, () => k.loft([{ y: 0, p: rect(.82, .82, .24) }, { y: .26, p: rect(.62, .62, .2) }, { y: .4, p: rect(.24, .24, .08) }], { m: SNOW, soft: true, low: false }))
    })
    k.at(0, 2.3, 0, () => k.box(long, .34, .26, { m: GREEN, b: .05 }))
    k.at(-long * .28, 2.45, 0, () => k.loft([{ y: 0, p: rect(long * .3, .4, .16) }, { y: .2, p: rect(long * .14, .18, .06) }], { m: SNOW, soft: true, low: false }))
    for (const s of [-1, 1]) k.at(s * long / 4, 1.05, 0, () => k.box(long / 2 + .06, .3, .22, { m: GREEN, b: .05 }), [0, 0, s * .1])
  },
  /** What stands in crowds outside the range, and here and there on it. Unit of size: a tree is about 9 high. */
  trees: [firTall, birch, firShort, stump],
  /** Small things that lie around, less than 1 high. Listed twice: found twice as often. */
  small: [ice, stones, planks, ice, shells, cog, tuft, stones, ice, wheel, tuft, stones],
  /** A timber crate bound with iron, snow on one corner. */
  crate(k) {
    post(k, 2.2, 1.9, 2.2, TIMBER)
    // the planks of the lid
    for (let i = -1; i <= 1; i++) k.at(i * .77, 1.86, 0, () => post(k, .7, .24, 2.38, TIMBER, .07))
    for (const x of [-1.12, 1.12]) for (const z of [-1.12, 1.12]) k.at(x, 0, z, () => post(k, .34, 2.16, .34, STEEL, .07))
    // a brace and a stencil on the near side
    k.at(0, .98, 1.13, () => k.box(2.45, .3, .14, { m: OCHRE, b: .03 }), [0, 0, .68])
    k.at(.4, 2.1, .4, () => k.plate(star(.56), .07, { m: RED, b: 0 }))
    const drifted = [[-1.2, -1.2], [1.05, -1.2], [.7, -.75], [.05, -.5], [-.35, -.05], [-.75, .15], [-1.2, .65]]
    k.loft([{ y: 2.12, p: drifted }, { y: 2.34, p: scaled(drifted, .86, .86, -.14, -.14) }], { m: SNOW, low: false })
  },
  /** A grey-green drum with an ochre band and a small red mark. */
  barrel(k) {
    k.lathe([[0, 0], [.86, 0], [.93, .1], [.93, 2.2], [.85, 2.32], [.73, 2.32], [.73, 2.18], [0, 2.18]], { n: 12, m: GREEN, hi: [3] })
    for (const y of [.66, 1.66]) k.lathe([[.93, y - .12], [1.02, y], [.93, y + .12]], { n: 12, m: STEEL })
    k.lathe([[.945, .92], [.945, 1.4]], { n: 12, m: OCHRE })
    k.at(0, 1.16, .94, () => k.box(.36, .36, .1, { m: RED, b: 0 }), [0, 0, Math.PI / 4])
    k.at(.3, 2.18, .26, () => k.lathe([[.2, 0], [.2, .14], [0, .16]], { n: 7, m: STEEL }))
    const lid = [[-.62, -.55], [-.1, -.85], [.55, -.62], [.2, -.45], [-.2, -.2], [-.42, .2], [-.8, .12]]
    k.loft([{ y: 2.3, p: lid }, { y: 2.46, p: scaled(lid, .85, .85, -.06, -.06) }], { m: SNOW, low: false })
  },
  /** Large things outside the fence, for the view. at: [x, z] in units from the middle of the range, whose half size is 134 by 87. Each stands where the wood leaves room. */
  far: [
    { at: [-52, -110], draw: factory },
    { at: [-29, -104], draw: chimney },
    { at: [46, -108], draw: crane },
    { at: [-150, -34], draw: tower },
    { at: [152, -46], draw: pylon },
    { at: [159, -12], draw: coal },
  ],
}
