// Tank bodies of the other two sides, and the tanks without a turret (casemates) of all three.
import { rect, both, inset, scaled, star } from './shape.js'

export const bodies = {}

// ---------------------------------------------------------------- tools for this file
/** Wheels and hover pods bring their own covers, so the hull leaves out its skirts. */
const skirts = u => !['wheels', 'hover'].includes(u.base)
/** Chooses the surface for bare triangles. */
const use = (k, m) => k.loft([{ y: 0, p: [[0, 0], [0, 0], [0, 0]] }], { m, top: false, low: false })
/** A plate that stands on its edge along the hull: corners are [z, y], it grows from x outwards. */
const flank = (k, x, p, h, o) => k.at(x, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), h, o), [0, 0, -Math.PI / 2])
/** A plate that faces forward: corners are [x, y], it grows from z to the front. */
const face = (k, z, p, h, o) => k.at(0, 0, z, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [Math.PI / 2, 0, 0])

/** A closed skin through rings of points [x, y, z], every ring with as many. hi(ring, corner): a worn edge. */
function skin(k, rings, { m = 'main', hi, soft } = {}) {
  use(k, m)
  const n = rings[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l) }
  // the ends are closed with strips from one side to the other
  const ends = R => [R[0], R[R.length - 1]].map((r, e) => Array.from({ length: n / 2 - 1 }, (_, j) => { const q = [r[j], r[j + 1], r[n - 2 - j], r[n - 1 - j]]; return e ? q : q.reverse() })).flat()
  const sides = R => R.slice(0, -1).map((r, i) => r.map((a, j) => [a, r[(j + 1) % n], R[i + 1][(j + 1) % n], R[i + 1][j]]))
  const size = [...ends(rings), ...sides(rings).flat()].reduce((s, [a, b, c, d]) => s + dot(a, cross(b, c)) + dot(a, cross(c, d)), 0), R = size < 0 ? rings.map(r => [...r].reverse()) : rings
  const S = sides(R), N = S.map(row => row.map(([a, b, c, d]) => unit(cross(sub(c, a), sub(d, b))))), mark = (i, j) => (hi?.(i, size < 0 ? (2 * n - 2 - j) % n : j) ? 1 : 0)
  S.forEach((row, i) => row.forEach((q, j) => {
    const f = N[i][j], near = r => (soft && N[r] && !mark(r, j) && !mark(i, j) ? unit([0, 1, 2].map(x => f[x] + N[r][j][x])) : f), lo = near(i - 1), up = near(i + 1)
    k.quad(...q, [lo, lo, up, up], mark(i, j) ? [0, 1, 0] : undefined, mark(i, j))
  }))
  for (const q of ends(R)) k.quad(...q)
}

/** The height of a petal at z, from its places. */
const rise = (P, z) => { const i = Math.min(P.length - 2, Math.max(0, P.findIndex(p => p[0] >= z) - 1)), a = P[i], b = P[i + 1]; return a[2] + (b[2] - a[2]) * Math.max(0, z - a[0]) / (b[0] - a[0]) }
/** A petal along +Z: places [z, half width, height] from the root to the tip, a fold along the middle, a notch in the tip. */
function petal(k, P, { h = .18, fold = .14, notch = .5, m = 'main', b = .09 } = {}) {
  const end = P[P.length - 1], z0 = P[0][0], L = end[0] - z0
  const ring = (z, w, top) => {
    const t = (z - z0) / L, at = (s, W, dy) => { const c = 1 - Math.abs(s), Z = z - notch * c * t * t; return [s * W, rise(P, Math.min(Z, end[0])) + fold * c + dy, Z] }
    return [at(-1, w, top - b), ...[-1, -.5, 0, .5, 1].map(s => at(s, w - b, top)), at(1, w, top - b), at(1, w, 0), at(.5, w, 0), at(0, w, 0), at(-.5, w, 0), at(-1, w, 0)]
  }
  const R = P.map(([z, w]) => ring(z, w, h)), n = R.length
  R.push(ring(end[0] + b, end[1] - b * .5, h - b))
  skin(k, R, { m, soft: true, hi: (i, j) => j === 0 || j === 5 || (i === n - 1 && j < 6) })
}
/** A cream petal in a purple frame, with a ray that cuts in from its root, as on the badge. */
function framed(k, P, { rim = .2, h = .2, ray = .42, ...o } = {}) {
  petal(k, P, { ...o, h, m: 'frame' })
  const Q = P.map(([z, w, y], i) => [z + (i === 0 ? rim : i === P.length - 1 ? -rim * 1.2 : 0), w - rim, y + h * .7])
  petal(k, Q, { ...o, h: h * .8, m: 'main' })
  if (!ray) return
  const L = P[P.length - 1][0] * ray, y = z => rise(P, z) + h * 1.5 + (o.fold ?? .14)
  skin(k, [0, .34, .68, 1].map(t => { const z = P[0][0] + rim + t * L, w = .42 * (1 - t) + .03; return [[-w, y(z) - .07, z], [0, y(z) + .07, z], [w, y(z) - .07, z], [0, y(z) - .2, z]] }), { m: 'frame' })
}
/** A roof whose corners turn up: C = the corners [x, z] all around. up: how high the corners go, sag: how far the edges hang in, inner: the size of its flat top. */
function eave(k, C, { up = .5, sag = .05, h = .2, rise = .7, inner = .5, m = 'main', dz = 0, b = .1, rib = 0 } = {}) {
  const n = C.length, S = [0, .25, .5, .75], P = C.flatMap(([x, z], i) => { const [u, w] = C[(i + 1) % n]; return S.map(t => { const s = 1 - sag * Math.sin(t * Math.PI); return [(x + (u - x) * t) * s, (z + (w - z) * t) * s, up * Math.abs(2 * t - 1) ** 1.7] }) })
  const r = (s, y, lift, d = 0) => P.map(([x, z, q]) => [x * s, y + q * lift, z * s + d])
  if (rib) for (let i = 0; i < n; i++) { const a = r(1.03, h, 1)[i * 4], b = r((1 + inner) / 2, h + rise * .42 + .03, .35, dz / 2)[i * 4], c = r(inner, h + rise, 0, dz)[i * 4]; k.one(() => { k.tube([a, b], rib, { m: 'frame', n: 6 }); k.tube([b, c], rib, { m: 'frame', n: 6 }) }) }
  skin(k, [r(1, 0, 1), r(1, h - b, 1), r(1 - b / 3, h, 1), r((1 + inner) / 2, h + rise * .42, .35, dz / 2), r(inner, h + rise, 0, dz)], { m, hi: i => i === 1 })
}
/** The five petals of the badge, r wide, lying flat. */
function blossom(k, r, { m = 'trim', h = .14 } = {}) {
  const p = [[0, .2], [.17, .36], [.34, .56], [.36, .74], [.17, 1.02], [0, .84], [-.17, 1.02], [-.36, .74], [-.34, .56], [-.17, .36]].map(([x, z]) => [x * r, z * r])
  k.around(5, () => k.plate(p, h, { m, b: .05 }))
}
/** The badge of the empire: a field in a purple frame with the flower on it. p: its corners, from the middle of the flower. */
function badge(k, p, r) { k.plate(p, .18, { m: 'frame', b: .06 }); k.at(0, .04, 0, () => k.plate(inset(p, .24), .2, { m: 'main', b: .05 })); k.at(0, .23, 0, () => blossom(k, r)) }
/** The one yellow eye: a lens in a hood, half under a slanted lid. */
function eye(k, r) {
  k.lathe([[0, -r * 1.5], [r * .75, -r * 1.2], [r, 0], [r, r * .6], [r * .82, r * .6]], { axis: 'z', m: 'frame', n: 16, hi: [3] })
  k.lathe([[r * .82, r * .5], [r * .7, r * .68], [r * .3, r * .78]], { axis: 'z', m: 'trim', n: 16 }); k.lathe([[r * .32, r * .74], [r * .2, r * .88], [0, r * .9]], { axis: 'z', m: 'ink', n: 10 })
  face(k, r * .3, [[-r * 1.12, r * .72], [r * 1.12, r * .12], [r * 1.12, r * .6], [r * .6, r * 1.1], [-r * .5, r * 1.16], [-r * 1.08, r * .95]], r * .72, { m: 'main', b: r * .12 })
}
/** A thin raised mark on a sloped face. q: its four corners, c: four places on it as [across, along], both 0 to 1. */
function mark(k, [a, b, c, d], C, m = 'trim', h = .05) {
  const at = (u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i])
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1); n = n.map(x => x / l * h)
  const p = C.map(([s, t]) => at(s, t)); skin(k, [p.map(q => q.map((x, i) => x - n[i])), p.map(q => q.map((x, i) => x + n[i]))], { m })
}

// ---------------------------------------------------------------- allied: a beak, round core, swept wings
bodies['allied hull-turret'] = (rig, u) => {
  const d = rig.drive(u, { half: 3.2, l: 11.2, tw: 1.4 }), T = d.top, W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    // the frame: a boat with an undercut chin
    k.loft([
      { y: T - 2.1, p: both([[0, 4.2], [1.2, 3.7], [2, 2.4], [2, -4.4], [1.4, -4.9]]) }, { y: T - 1.2, p: both([[0, 5.2], [1.3, 4.5], [2.3, 3], [2.3, -4.9], [1.7, -5.4]]) },
      { y: T - .4, p: both([[0, 7.5], [.8, 6.5], [2.3, 3.6], [2.4, -5.2], [1.9, -5.7]]) }], { m: 'frame' })
    // the beak: one long wedge, folded along the middle
    k.loft([{ y: T - .5, p: both([[0, 6.4], [3, 3.6], [3, -5], [2, -5.6]]) }, { y: T - .06, p: both([[0, 6.2], [3, 3.6], [3, -5], [2, -5.6]]) }], { m: 'frame' })
    const low = both([[0, 8.2], [.8, 7.1], [2.4, 3.6], [2.5, 2.4], [2.5, -4.4], [2, -5.7]]), deck = both([[0, 3.1], [.7, 2.8], [1.35, 1.4], [1.95, .4], [2.15, -4], [1.7, -5]])
    k.loft([{ y: T - .42, p: low }, { y: T - .16, p: low }, { y: T - .06, p: inset(low, .09), hi: true }, { y: T + .95, p: deck }, { y: T + 1.04, p: inset(deck, .1), hi: true }], { m: 'main' })
    k.mirror(() => {
      // a wing of three strokes on each cheek of the beak
      const q = [[.73, T - .06, 7], [2.31, T - .06, 3.57], [1.35, T + .95, 1.4], [.7, T + .95, 2.8]]
      for (let i = 0; i < 3; i++) mark(k, q, [[.3 + i * .17, .2], [.41 + i * .17, .2], [.5 + i * .17, .76 - i * .12], [.39 + i * .17, .88 - i * .12]])
      // the fender: swept in front, cut in three feathers at the back
      const c = .42, f = [[2.72, 4.7], [W - .45, 3.7], [W + .08, 2.9]]
      for (let i = 0; i < 3; i++) f.push([W + .08 - c * i, -4.7 - i * .6], [W + .08 - c * (i + 1), -4 - i * .6])
      k.at(0, T - .16, 0, () => k.plate([...f.slice(0, -1), [2.72, -6.2], [2.72, -4.6]], .3, { b: .1 }))
      k.at(W - .6, T + .12, 2.2, () => k.plate(star(.5), .08, { m: 'trim', b: .03 }))
      k.at(W - .2, T + .14, -.9, () => k.box(.16, .1, 4.6, { m: 'trim', b: .03 }))
      // skirts: three feathers that hang back
      if (skirts(u)) for (let i = 0; i < 3; i++) { const z = 3.3 - i * 2.55, y = T - .28; k.at(0, 0, 0, () => flank(k, W - .02 + (2 - i) * .05, [[z, y], [z - 2.75, y], [z - 3.6, y - 1.2], [z - 1, y - 1.2], [z - .15, y - .45]], .18, { m: i === 1 ? 'panel' : 'main', b: .06 })) }
      // engine pods, swept back
      k.at(2.45, T + .82, -3.7, () => {
        k.lathe([[.5, -2.95], [.62, -2.95], [.68, -2.8], [.66, -2.1]], { axis: 'z', m: 'frame', n: 16, hi: [1] })
        k.lathe([[0, -2.5], [.5, -2.5], [.5, -2.95]], { axis: 'z', m: 'ink', n: 16 })
        k.lathe([[.7, -2.15], [.78, -2.15], [.78, -1.85], [.7, -1.85]], { axis: 'z', m: 'trim', n: 16 })
        k.lathe([[.7, -1.9], [.9, -1.3], [.94, 0], [.9, 1.2], [.8, 1.7], [.66, 1.8]], { axis: 'z', m: 'main', n: 16, hi: [4] })
        k.lathe([[.66, 1.8], [.6, 1.45], [0, 1.45]], { axis: 'z', m: 'ink', n: 16 }); k.lathe([[.4, 1.4], [.3, 1.6], [0, 1.85]], { axis: 'z', m: 'metal', n: 10 })
        k.at(.2, .7, 0, () => flank(k, 0, [[-.8, 0], [-2.15, 0], [-4.1, 1.9], [-2.75, 1.9]], .22, { b: .07 }), [0, 0, -.35])
      }, [0, -.1, 0])
    })
    // the engine deck
    k.at(0, T + 1.02, -3.6, () => k.grille(1.7, 1.9, 5))
    k.at(0, T + .2, -5.5, () => k.box(2.6, .6, .3, { m: 'frame' }))
  })
  const tur = rig.node(hull, [0, T + 1.02, -.5])
  rig.add('turret', tur, k => {
    k.lathe([[2.55, -.06], [2.55, .1], [2.45, .18], [2, .18]], { n: 24, m: 'trim', hi: [1] })
    // the round core
    k.lathe([[1.9, .1], [2.02, .4], [2.02, .95], [1.7, 1.5], [1.6, 1.58], [0, 1.58]], { n: 22, m: 'main', hi: [3] })
    k.lathe([[1.1, 1.55], [1.1, 1.7], [1, 1.78], [0, 1.78]], { n: 18, m: 'panel', hi: [1] })
    k.mirror(() => {
      // wedge armour on both sides of the gun
      const lo = [[1.2, 3.35], [1.5, 3.3], [2.75, .9], [3, -.7], [2.5, -1.5], [1.5, -2], [1.2, .5]], hi = [[1.2, 1.9], [1.35, 1.85], [2.05, .5], [2.25, -.6], [1.9, -1.3], [1.45, -1.55], [1.25, .4]]
      k.loft([{ y: .3, p: scaled(lo, .97, .94) }, { y: .55, p: lo }, { y: 1.6, p: hi }, { y: 1.68, p: inset(hi, .07), hi: true }], { m: 'main' })
      // a wing behind each wedge, cut in three feathers, dark below and blue above
      const w = [[1.3, .3], [2.6, .3], [3.1, -.6], [4.05, -2.7], [3.2, -2.2], [3.4, -3.3], [2.55, -2.65], [2.6, -3.75], [1.5, -2.7], [1.3, -1.6]]
      k.at(0, .62, 0, () => { k.plate(w.map(([x, z]) => [x + (z < -.7 ? .1 : 0), z - (z < -.7 ? .42 : 0)]), .16, { m: 'frame', b: .05 }); k.at(0, .16, 0, () => k.plate(w, .24, { b: .09 })) }, [0, 0, .1])
      k.at(2.35, 1.3, -1.75, () => k.box(.14, .1, 1.7, { m: 'trim', b: .03 }), [0, -.36, 0])
    })
    // the eye
    k.at(-1.8, 1.42, 1.25, () => eye(k, .56), [.05, -.25, 0])
  })
  rig.sockets = {
    main: { node: tur, at: [0, .95, 2.1] }, secondary: { node: tur, at: [2.05, 1.66, -.3], scale: .5 }, coax: { node: tur, at: [1.75, .95, 2.4], scale: .4 }, roof: { node: tur, at: [0, 1.78, -.2] },
    front: { node: hull, at: [0, T - .7, 6.9] }, rear: { node: hull, at: [0, T + .2, -5.7] }, sides: { node: hull, at: [W + .2, T - .2, -.6] }, inside: { node: hull, at: [0, T + 1.05, -3.6] },
  }
  return { tur }
}

// ---------------------------------------------------------------- empire: a flower of six petals around a hexagon
bodies['empire hull-turret'] = (rig, u) => {
  const d = rig.drive(u, { half: 3.2, l: 10.8, tw: 1.35 }), T = d.top, W = d.out, hull = rig.node(null)
  const hex = (a, z, b, y) => both([[0, z], [a, z * .74], [a * 1.12, z * .4], [b, 0], [a * 1.12, -z * .4], [a, -z * .74], [0, -z]]).map(([x, w]) => [x, w + (y ?? 0)])
  rig.add('body', hull, k => {
    // the frame, narrow in the middle
    k.loft([{ y: T - 2.1, p: hex(1.6, 4.4, 1.2) }, { y: T - .9, p: hex(2.1, 5.2, 1.5) }, { y: T, p: hex(2.2, 5.7, 1.7) }, { y: T + .75, p: hex(1.8, 4.6, 1.5) }, { y: T + .84, p: inset(hex(1.8, 4.6, 1.5), .09), hi: true }], { m: 'frame' })
    // petals over the tracks
    const p = [[0, .55, 0], [1.4, 1, .1], [3, 1.14, .1], [4.4, 1.08, .2], [5.4, .92, .48], [6.2, .72, .95]]
    k.mirror(() => {
      k.at(W - 1, T - .02, .35, () => framed(k, p, { notch: .9 }), [0, .06, 0])
      k.at(W - 1, T - .02, -.35, () => framed(k, p.map(([z, w, y]) => [z * .95, w, y]), { notch: .9 }), [0, Math.PI - .06, 0])
      // skirts in layers, with a gap at the waist
      if (skirts(u)) for (const s of [1, -1]) for (let i = 0; i < 3; i++) k.at(0, 0, s * 2.35, () => flank(k, W - .2 + i * .12, [[-1.7 + i * .1, T - .1 - i * .42], [1.7 - i * .1, T - .1 - i * .42], [1.95 - i * .1, T - .62 - i * .42], [.3, T - .62 - i * .42], [0, T - .48 - i * .42], [-.3, T - .62 - i * .42], [-1.95 + i * .1, T - .62 - i * .42]], .16, { m: i === 1 ? 'frame' : 'main', b: .05 }))
    })
    // the big petal on the nose and the one on the back
    k.at(0, T + .72, 1.9, () => framed(k, [[0, 1.1, .1], [1.2, 1.6, .02], [2.6, 1.75, -.3], [3.9, 1.5, -.62], [4.8, 1.15, -.6], [5.5, .8, -.2]], { notch: .9, fold: .18 }))
    k.at(0, T + .72, -2.2, () => framed(k, [[0, 1.2, .1], [1.2, 1.55, .05], [2.3, 1.5, -.15], [3.1, 1.2, -.1], [3.9, .8, .4]], { notch: .7, fold: .2 }), [0, Math.PI, 0])
  })
  const tur = rig.node(hull, [0, T + .95, -.2])
  rig.add('turret', tur, k => {
    const H = both([[1.45, 2.3], [2.75, 0], [1.6, -2.5]])
    k.lathe([[2.1, -.15], [2.1, .2], [0, .2]], { n: 6, m: 'panel', from: Math.PI / 6 })
    k.loft([{ y: .1, p: scaled(H, .82) }, { y: .5, p: H }, { y: .62, p: H }, { y: .7, p: inset(H, .08), hi: true }], { m: 'frame' })
    k.loft([{ y: .6, p: scaled(H, .92) }, { y: 1.45, p: scaled(H, .74) }], { m: 'main' })
    // slits in the walls
    k.mirror(() => { k.at(2.02, 1.02, 1.05, () => k.box(.2, .26, 1, { m: 'glass', b: .04 }), [0, -.51, 0]); k.at(2.08, 1.02, -1.15, () => k.box(.2, .26, 1, { m: 'ink', b: .04 }), [0, .43, 0]) })
    const E = scaled(H, 1.02)
    k.at(0, 1.3, 0, () => { eave(k, E, { m: 'frame', up: .55, rise: .1, inner: .6 }); k.at(0, .16, 0, () => eave(k, scaled(E, .9), { up: .5, rise: .4, inner: .66, h: .18 })) })
    k.at(0, 2.02, .1, () => badge(k, scaled(H, .7), 1))
    // the crest: a flower that stands behind the roof
    k.at(0, 1.7, -1.85, () => {
      k.at(0, 0, 0, () => k.loft([{ y: 0, p: rect(1.9, .8, .2) }, { y: .5, p: rect(1.5, .6, .15) }], { m: 'frame' }))
      for (const [a, l, z] of [[.8, .72, -.2], [-.8, .72, -.2], [0, 1, 0]]) k.at(0, .1, z, () => k.at(0, 0, 0, () => framed(k, [[0, .4, 0], [.9, .8, -.05], [1.8, .98, 0], [2.6, .9, .16], [3.2, .62, .4]].map(([y, w, x]) => [y * l, w * (l + .08), x * l]), { notch: .85 * l, rim: .17, h: .18, ray: .4, fold: .1 }), [-Math.PI / 2, Math.PI, 0]), [0, 0, a])
    }, [-.2, 0, 0])
  })
  rig.sockets = {
    main: { node: tur, at: [0, 1, 2] }, secondary: { node: tur, at: [2.1, 1.75, -.2], scale: .5 }, coax: { node: tur, at: [-1.3, .95, 2], scale: .4 }, roof: { node: tur, at: [0, 2, -.6] },
    front: { node: hull, at: [0, T - .5, 5.6] }, rear: { node: hull, at: [0, T + .1, -5.6] }, sides: { node: hull, at: [W + .2, T - .2, 0] }, inside: { node: hull, at: [0, T + 1, -3.6] },
  }
  return { tur }
}

// ---------------------------------------------------------------- soviet casemate: a wall in the shape of the shield, pushed by a fortress
bodies['soviet casemate'] = (rig, u) => {
  const d = rig.drive(u, { half: 3.3, l: 11.4, tw: 1.75 }), T = d.top, W = d.out, hull = rig.node(null)
  const tilt = .62, S = Math.sin(tilt), C = Math.cos(tilt), at = [0, T + 1.35, 3.35]
  rig.add('body', hull, k => {
    const tub = (w, f, b) => both([[w - .4, f], [w, f - .4], [w, -b + .4], [w - .4, -b]])
    k.loft([{ y: T - 2.15, p: tub(2, 4.3, 4.3) }, { y: T - 1.4, p: tub(2.3, 5, 5.3) }, { y: T, p: tub(2.3, 4.1, 5.5) }], { m: 'frame' })
    // the lower hull with its broad shoulders
    const low = both([[W - .15, -5.6], [W, -5.2], [W, 3], [W - .3, 3.5], [2.4, 3.7], [0, 3.75]])
    k.loft([{ y: T - .15, p: low }, { y: T + .22, p: low }, { y: T + .32, p: inset(low, .1), hi: true }], { m: 'main' })
    // the fighting room: as wide as the tracks, thick sloped walls
    const a = both([[0, -2.5], [3.2, -2.5], [W - .1, -1.3], [W - .1, 2.6], [W - .3, 3.55]]), b = both([[0, -1.7], [2.4, -1.7], [2.95, -.9], [2.95, 1.7], [2.75, 2.35]])
    k.loft([{ y: T + .3, p: a }, { y: T + .8, p: a }, { y: T + 2.6, p: b }, { y: T + 2.75, p: inset(b, .14), hi: true }], { m: 'main' })
    // the shield: a gold rim, a red wall inside it
    k.at(...at, () => {
      const p = both([[0, -1.95], [2, -1.85], [4, -1.45], [4.5, -.65], [4.4, .35], [3.6, 1.5], [2.1, 2.7], [0, 3.45]]), q = inset(p, .34)
      k.plate(p, .34, { m: 'trim', b: .1 }); k.at(0, .02, 0, () => k.plate(q, .46, { m: 'main', b: .1 }))
      // paired cuts in the rim
      k.one(() => k.mirror(() => { for (const [x, z, t] of [[4.28, -.3, .1], [4.25, 0, .1], [2.74, 2.02, -.66], [2.5, 2.2, -.66], [1.5, -1.74, 1.52], [1.2, -1.76, 1.52]]) k.at(x, .33, z, () => k.box(.46, .05, .07, { m: 'ink', b: 0 }), [0, t, 0]) }))
      // the collar of the ball, with bolts in fours
      k.at(0, .4, -.05, () => {
        k.lathe([[1.85, 0], [1.85, .3], [1.7, .44], [1.4, .44], [1.3, .2]], { n: 20, m: 'main', hi: [1] })
        k.lathe([[1.32, .1], [1.2, .5], [.9, .85], [.4, 1.05], [0, 1.1]], { n: 18, m: 'frame', soft: true })
      })
      for (const [x, z] of [[3.3, -.85], [-3.3, -.85], [2.6, 1.05], [-2.6, 1.05]]) k.bolts([[x - .17, .48, z - .17], [x + .17, .48, z - .17], [x - .17, .48, z + .17], [x + .17, .48, z + .17]], .11, { m: 'trim' })
      // the driver's slit
      k.at(-2.75, .46, .1, () => { k.box(1, .3, .5, { m: 'frame', foot: true, b: .08 }); k.at(0, .1, .24, () => k.box(.7, .14, .1, { m: 'glass', b: 0 })) })
    }, [Math.PI / 2 - tilt, 0, 0])
    k.mirror(() => {
      if (skirts(u)) {
        // guards over the front of the tracks
        k.at(d.half + .05, T - .02, 4.35, () => k.at(0, -.05, .3, () => k.box(d.tw + .1, .16, 1.8, { m: 'main', b: .06 })), [.42, 0, 0])
        k.at(d.half, T - .05, -5.6, () => k.box(d.tw + .1, .16, 1, { m: 'main', b: .05 }), [-.5, 0, 0])
        // side slabs, two on each side, one over the other
        for (let i = 0; i < 2; i++) flank(k, W - .02 + i * .12, [[-3.9 + i * 3.1, T - 1.25], [-.8 + i * 3.1, T - 1.25], [-.55 + i * 3.1, T - .9], [-.55 + i * 3.1, T + .12], [-3.9 + i * 3.1, T + .12]], .24, { m: i ? 'main' : 'panel', b: .08 })
        for (let i = 0; i < 2; i++) k.bolts([[W + .22 + i * .12, T - .15, -3.6 + i * 3.1], [W + .22 + i * .12, T - .15, -.9 + i * 3.1], [W + .22 + i * .12, T - 1, -3.6 + i * 3.1], [W + .22 + i * .12, T - 1, -.95 + i * 3.1]], .12, { dir: 'x', m: 'trim' })
      }
      // on the sloped wall: a plug to fire through, spare links
      k.at(3.52, T + 1.7, 0, () => { k.at(0, 0, -.55, () => { k.lathe([[.5, 0], [.5, .14], [.4, .24], [0, .24]], { n: 14, m: 'panel', hi: [1] }); k.lathe([[.17, .2], [.17, .4], [0, .42]], { n: 8, m: 'metal' }) }); k.at(.42, 0, 1.25, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(0, .08, (i - 1) * .56, () => { k.box(.95, .2, .5, { m: 'rubber', b: .04 }); k.at(0, .14, 0, () => k.box(.5, .12, .28, { m: 'metal', b: .03 })) }) })) }, [0, 0, -Math.PI / 2 + .56])
      // the stacks: high, fat, two of them
      k.at(2.35, T + .3, -3.35, () => { k.lathe([[.72, 0], [.72, .5], [.6, .6], [.52, .6], [.52, 2.3], [.68, 2.4], [.68, 3], [.5, 3]], { m: 'metal', n: 14, hi: [1, 6] }); k.lathe([[.5, 3], [.5, 2.7], [0, 2.7]], { m: 'ink', n: 14 }); k.lathe([[.54, 1.2], [.62, 1.25], [.62, 1.5], [.54, 1.55]], { m: 'trim', n: 14 }) }, [-.12, 0, 0])
      // fuel drums along the back
      k.at(3.15, T + .92, -5.1, () => { k.lathe([[0, -1.05], [.56, -1.05], [.64, -.95], [.64, .95], [.56, 1.05], [0, 1.05]], { axis: 'z', m: 'panel', n: 16, hi: [1, 3] }); for (const z of [-.5, .5]) k.at(0, 0, z, () => k.lathe([[.63, -.1], [.71, -.1], [.71, .1], [.63, .1]], { axis: 'z', m: 'trim', n: 16 })) })
      k.at(1.75, T - 1.35, 4.9, () => { k.box(.34, .6, .5, { m: 'metal' }); k.at(0, -.12, .4, () => k.lathe([[.24, -.08], [.36, 0], [.24, .08], [.14, 0], [.24, -.08]], { axis: 'x', m: 'trim', n: 10 })) })
    })
    // the engine deck, low behind the wall
    k.at(0, T + .3, -4, () => { k.loft([{ y: 0, p: rect(3.4, 2.9, .3) }, { y: .5, p: rect(3, 2.5, .3) }, { y: .58, p: rect(2.86, 2.36, .3), hi: true }], { m: 'main' }); k.mirror(() => k.at(.7, .56, 0, () => k.grille(1.1, 1.8, 6))) })
    // a log across the back, for soft ground
    k.at(0, T + .1, -5.95, () => { k.lathe([[0, -2.6], [.36, -2.6], [.42, -2.5], [.42, 2.5], [.36, 2.6], [0, 2.6]], { axis: 'x', m: 'frame', n: 10, hi: [1, 3] }); k.mirror(() => k.at(1.5, 0, 0, () => k.lathe([[.41, -.12], [.5, -.12], [.5, .12], [.41, .12]], { axis: 'x', m: 'metal', n: 10 }))) })
    // on the roof: the star and the commander's lid
    k.at(-1.6, T + 2.74, .3, () => { k.plate(star(.85), .12, { m: 'trim', b: .04 }); k.at(0, .1, 0, () => k.plate(star(.52), .06, { m: 'main', b: 0 })) })
    k.at(1.75, T + 2.7, .25, () => {
      k.lathe([[.9, 0], [.9, .36], [.8, .46], [.6, .46]], { n: 14, m: 'main', hi: [1] }); k.around(7, () => k.at(0, .24, .88, () => k.box(.36, .2, .16, { m: 'glass', b: .04 })))
      k.lathe([[.62, .4], [.62, .56], [.5, .66], [0, .7]], { n: 12, m: 'panel', hi: [1] })
    })
  })
  const mount = rig.mount = rig.node(hull, [0, at[1] + .42 * S, at[2] + .5 * C])
  rig.sockets = {
    main: { node: mount, at: [0, 0, .62] }, secondary: { node: hull, at: [1.75, T + 3.3, .25], scale: .5 }, coax: { node: hull, at: [2.75, T + 1.2, 3.9], scale: .4 }, roof: { node: hull, at: [0, T + 2.75, -.6] },
    front: { node: hull, at: [0, T - .8, 5.3] }, rear: { node: hull, at: [0, T + .2, -6.2] }, sides: { node: hull, at: [W + .4, T - .2, -.6] }, inside: { node: hull, at: [0, T + .9, -4] },
  }
  return { tur: undefined }
}

// ---------------------------------------------------------------- allied casemate: an open beak around the gun, and raised wings
bodies['allied casemate'] = (rig, u) => {
  const d = rig.drive(u, { half: 3.25, l: 11.6, tw: 1.5 }), T = d.top, W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    k.loft([
      { y: T - 2.1, p: both([[0, 4.4], [1.3, 3.8], [2, 2.4], [2, -4.6], [1.4, -5]]) }, { y: T - 1.2, p: both([[0, 5.4], [1.4, 4.7], [2.3, 3], [2.3, -5.2], [1.7, -5.6]]) },
      { y: T - .3, p: both([[0, 6.4], [1.5, 6.2], [2.4, 3.6], [2.5, -5.4], [1.9, -5.9]]) }, { y: T - .1, p: both([[0, 6], [1.4, 5.8], [2.3, 3.4], [2.4, -5.3], [1.8, -5.8]]) }], { m: 'frame' })
    k.mirror(() => {
      // half of the wedge: from a sharp tip up to the back of the roof
      const lo = [[1.05, 8.5], [1.5, 7.6], [W - .35, 3], [W + .08, .8], [W + .08, -4.4], [2.6, -5.4], [0, -5.4], [0, .5], [1.2, .6], [1.2, 3.4], [.85, 5]]
      const hi = [[1.25, 1.2], [1.4, 1], [2, 0], [2.3, -.8], [2.3, -3.4], [1.7, -4.1], [0, -4.1], [0, -.9], [1.2, -.9], [1.2, .6], [1.2, 1]]
      k.loft([{ y: T - .4, p: inset(lo, .14) }, { y: T - .08, p: inset(lo, .14) }], { m: 'frame' })
      k.loft([{ y: T - .1, p: lo }, { y: T + .1, p: lo }, { y: T + 2, p: hi }, { y: T + 2.1, p: hi.map(([x, z], i) => [x ? x - (i > 7 ? -.08 : .1) : 0, z - (z > -.8 ? .1 : -.1)]), hi: true }], { m: 'main' })
      const q = [[1.5, T + .1, 7.6], [W - .35, T + .1, 3], [2, T + 2, 0], [1.4, T + 2, 1]]
      for (let i = 0; i < 3; i++) mark(k, q, [[.26 + i * .22, .12], [.35 + i * .22, .12], [.46 + i * .22, .5 - i * .07], [.36 + i * .22, .58 - i * .07]], 'ink', .03)
      // the wings: side armour that ends in three feathers
      k.at(W - .5, T, 0, () => {
        const f = [[2.6, .25], [-2.6, 2.7], [-6.1, 3.5], [-4.9, 2.55], [-6.7, 2.35], [-5.3, 1.45], [-6.9, 1.2], [-5.2, .3], [-4.6, -.1], [1.6, -.1]]
        flank(k, 0, f, .3, { b: .1 })
        flank(k, .3, [[1.2, .45], [-2.2, 2.05], [-3.9, 2.45], [-3.1, 1.75], [-4.3, 1.6], [-3.4, 1.05], [-4.3, .85], [-3.5, .3]], .1, { m: 'trim', b: .03 })
      }, [0, .04, -.48])
      if (skirts(u)) for (let i = 0; i < 3; i++) { const z = 3.2 - i * 2.6, y = T - .28; flank(k, W + .02 + (2 - i) * .05, [[z, y], [z - 2.8, y], [z - 3.7, y - 1.3], [z - 1.1, y - 1.3], [z - .15, y - .5]], .18, { m: i === 1 ? 'panel' : 'main', b: .06 }) }
    })
    // the housing of the gun
    k.at(0, T + .95, .4, () => { k.box(2.3, 1.7, 1.6, { m: 'frame', b: .2 }) })
    // the eye
    k.at(-2, T + 1.4, 1.35, () => eye(k, .7), [-.05, -.2, 0])
    k.at(1.5, T + 2.08, -2.75, () => k.plate(star(.5), .1, { m: 'trim', b: .03 })); k.at(-1.55, T + 2.08, -2.7, () => { k.lathe([[.58, 0], [.58, .16], [.48, .26], [0, .3]], { n: 16, m: 'panel', hi: [1] }); k.at(0, .3, 0, () => k.box(.5, .1, .14, { m: 'metal', b: .03 })) })
    // the deck and one great nozzle
    k.at(0, T + 2.05, -2.7, () => k.grille(1.6, 1.7, 4))
    k.at(0, T + .75, -5.2, () => {
      k.lathe([[.9, -1.7], [1.05, -1.7], [1.12, -1.5], [1.2, -.4], [1.3, .2], [1.3, .8]], { axis: 'z', m: 'frame', n: 18, hi: [1] }); k.lathe([[0, -1.1], [.9, -1.1], [.9, -1.7]], { axis: 'z', m: 'ink', n: 18 }); k.lathe([[1.2, -.75], [1.3, -.75], [1.3, -.4], [1.2, -.4]], { axis: 'z', m: 'trim', n: 18 })
    })
  })
  const mount = rig.mount = rig.node(hull, [0, T + 1, 1.1])
  rig.sockets = {
    main: { node: mount, at: [0, 0, 0] }, secondary: { node: hull, at: [1.5, T + 2.1, -1.4], scale: .5 }, coax: { node: hull, at: [1.9, T + 1.1, 2.2], scale: .4 }, roof: { node: hull, at: [0, T + 2.1, -2.2] },
    front: { node: hull, at: [0, T - .6, 6] }, rear: { node: hull, at: [0, T - .9, -5.9] }, sides: { node: hull, at: [W + .25, T - .2, -.4] }, inside: { node: hull, at: [0, T + 2.1, -2.6] },
  }
  return { tur: undefined }
}

// ---------------------------------------------------------------- empire casemate: roofs in tiers, turned up at the corners
bodies['empire casemate'] = (rig, u) => {
  const d = rig.drive(u, { half: 3.25, l: 11, tw: 1.45 }), T = d.top, W = d.out, hull = rig.node(null)
  const hex = (x, z, f, b) => [[0, f], [x, z], [x, -z], [0, -b], [-x, -z], [-x, z]]
  rig.add('body', hull, k => {
    k.loft([{ y: T - 2.1, p: both([[1.5, 3.9], [2, 2.4], [1.4, 0], [2, -2.4], [1.5, -4.4]]) }, { y: T - .6, p: both([[1.6, 4.8], [2.4, 3], [1.8, 0], [2.4, -3], [1.6, -5]]) }, { y: T + .05, p: both([[1.1, 4.4], [2.2, 2.8], [1.7, 0], [2.2, -2.8], [1.1, -4.4]]) }], { m: 'frame' })
    // the lower roof, wide over the tracks
    const A = hex(W + .35, 3.5, 7.2, 6.6)
    k.at(0, T - .05, 0, () => { eave(k, A, { m: 'frame', up: .75, sag: .06, rise: .1, inner: .6 }); k.at(0, .2, 0, () => eave(k, scaled(A, .93), { up: .7, sag: .06, rise: .75, inner: .58, h: .18, rib: .13 })) })
    // the walls: a hexagon with a narrow waist
    const w = s => hex(2.9 * s, 1.9 * s, 3.4 * s, 3.4 * s)
    k.loft([{ y: T + .8, p: w(1) }, { y: T + 1.3, p: w(.86) }, { y: T + 2, p: w(.94) }], { m: 'frame' })
    // the upper roof
    const B = hex(3.3, 2.1, 4.3, 4)
    k.at(0, T + 1.85, 0, () => { eave(k, B, { m: 'frame', up: .6, sag: .04, rise: .1, inner: .6 }); k.at(0, .2, 0, () => eave(k, scaled(B, .92), { up: .55, sag: .04, rise: .6, inner: .56, h: .18, rib: .12 })) })
    k.at(0, T + 2.8, 0, () => badge(k, scaled(B, .56), 1.1))
    // the crest over the gun: a half moon, as on a helmet
    k.at(0, T + 2.35, 3, () => {
      k.at(0, 0, 0, () => k.loft([{ y: 0, p: rect(1.5, 1, .25) }, { y: .8, p: rect(1.1, .7, .2) }], { m: 'frame' }))
      face(k, -.05, both([[0, .3], [.6, .35], [1.3, .75], [1.85, 1.5], [2.15, 2.9], [1.45, 2.15], [.9, 1.6], [.4, 1.3], [0, 1.22]].reverse()), .3, { b: .1, low: true })
      face(k, .2, [[-.42, .75], [-.22, .35], [.22, .35], [.42, .75], [.22, 1.15], [-.22, 1.15]], .22, { m: 'panel', b: .06 })
    }, [-.28, 0, 0])
    // slits in the walls, and the frame the gun comes out of
    k.mirror(() => { k.at(2.6, T + 1.45, 0, () => k.box(.3, .4, 1.7, { m: 'glass', b: .05 })); k.at(1.5, T + 1.4, -2.35, () => k.box(1.5, .4, .3, { m: 'ink', b: .05 }), [0, -.52, 0]) })
    k.at(0, T + 1.35, 1.9, () => k.plate([[-1.55, 0], [-.85, -1], [.85, -1], [1.55, 0], [.85, 1], [-.85, 1]], 1.1, { m: 'panel', b: .14 }), [Math.PI / 2, 0, 0])
    k.mirror(() => {
      if (skirts(u)) for (const s of [1, -1]) for (let i = 0; i < 3; i++) k.at(0, 0, s * 2.4, () => flank(k, W - .25 + i * .13, [[-1.9 + i * .1, T - .1 - i * .42], [1.9 - i * .1, T - .1 - i * .42], [2.15 - i * .1, T - .62 - i * .42], [.3, T - .62 - i * .42], [0, T - .46 - i * .42], [-.3, T - .62 - i * .42], [-2.15 + i * .1, T - .62 - i * .42]], .16, { m: i === 1 ? 'frame' : 'main', b: .05 }))
    })
  })
  const mount = rig.mount = rig.node(hull, [0, T + 1.35, 3])
  rig.sockets = {
    main: { node: mount, at: [0, 0, 0] }, secondary: { node: hull, at: [2, T + 2.7, -.2], scale: .5 }, coax: { node: hull, at: [-1.6, T + 1.35, 2.6], scale: .4 }, roof: { node: hull, at: [0, T + 2.8, -.9] },
    front: { node: hull, at: [0, T - .5, 6] }, rear: { node: hull, at: [0, T - .5, -5.6] }, sides: { node: hull, at: [W + .3, T - .3, 0] }, inside: { node: hull, at: [0, T + 1, -4.4] },
  }
  return { tur: undefined }
}
