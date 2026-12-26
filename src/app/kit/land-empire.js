// The test range of the Empire: a drill ground in a castle garden. Moss, plaster walls with tiled roofs, cherry trees.
import { oval, rect, inset, scaled } from './shape.js'

// ---------------------------------------------------------------- tools for this file
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, same = (a, b) => Math.hypot(...sub(a, b)) < 1e-5
/** Chooses the surface for bare triangles. */
const use = (k, m) => k.loft([{ y: 0, p: [[0, 0], [0, 0], [0, 0]] }], { m, top: false, low: false })
/** A number between 0 and 1 that is always the same for the same i. */
const some = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }

/**
 * A skin through rings of points [x, y, z], every ring with as many, from the bottom to the top.
 * soft: 1 is round from ring to ring, 2 is round all over. hi: the numbers of the bands that catch the light.
 * ink: one normal for all lines, so that no crease gets one. top, low: true closes that end.
 */
function skin(k, rings, { m = 'main', soft = 0, hi = [], ink, top = true, low = false } = {}) {
  use(k, m)
  const n = rings[0].length, all = rings.flat(), mid = all.reduce((s, p) => add(s, p, 1 / all.length), [0, 0, 0])
  const bands = R => R.slice(0, -1).map((r, i) => r.map((a, j) => [a, r[(j + 1) % n], R[i + 1][(j + 1) % n], R[i + 1][j]]))
  const size = bands(rings).flat().reduce((s, q) => { const [a, b, c, d] = q.map(p => sub(p, mid)); return s + dot(a, cross(b, c)) + dot(a, cross(c, d)) }, 0)
  const R = size < 0 ? rings.map(r => [...r].reverse()) : rings, S = bands(R), N = S.map(b => b.map(([a, b_, c, d]) => unit(cross(sub(c, a), sub(d, b_)))))
  const at = (i, j, me) => {
    const f = [[i - 1, j], [i, j], ...(soft > 1 ? [[i - 1, j - 1], [i, j - 1]] : [])].filter(([a]) => N[a] && (soft > 1 || !hi.includes(a) || a === me)).map(([a, b]) => N[a][(b + n) % n])
    return unit(f.reduce((s, v) => add(s, v), [0, 0, 0]))
  }
  S.forEach((b, i) => b.forEach(([a, b_, c, d], j) => {
    const f = N[i][j], e = (r, q) => (!soft || (soft < 2 && hi.includes(i)) ? f : soft > 1 ? at(r, q, i) : at(r, j, i)), V = [e(i, j), e(i, j + 1), e(i + 1, j + 1), e(i + 1, j)]
    const line = hi.includes(i) ? [0, 1, 0] : ink, h = hi.includes(i) ? 1 : 0
    if (same(c, d)) k.tri(a, b_, c, [V[0], V[1], V[2]], line, h); else if (same(a, b_)) k.tri(a, c, d, [V[0], V[2], V[3]], line, h); else k.quad(a, b_, c, d, V, line, h)
  }))
  const cap = (r, up) => {
    const c = r.reduce((s, p) => add(s, p, 1 / n), [0, 0, 0])
    if (r.every(p => same(p, c))) return
    r.forEach((p, j) => { const q = r[(j + 1) % n]; if (!same(p, q)) { if (up) k.tri(p, q, c, undefined, ink); else k.tri(q, p, c, undefined, ink) } })
  }
  if (top) cap(R[R.length - 1], true)
  if (low) cap(R[0], false)
}
/** A trunk or a branch through places [x, y, z, thickness], n sides. */
function limb(k, P, { n = 6, m = 'frame', turn = 0, top = true } = {}) {
  const d0 = unit(sub(P[1], P[0]))
  let side = Math.abs(d0[1]) > .95 ? [1, 0, 0] : unit(cross([0, 1, 0], d0))
  skin(k, P.map((p, i) => {
    const d = unit(sub(P[i + 1] ?? p, P[i - 1] ?? p)), u = unit(cross(d, side)), s = side = unit(cross(u, d))
    return Array.from({ length: n }, (_, j) => { const a = turn + j / n * Math.PI * 2; return add(add(p, s, Math.cos(a) * p[3]), u, Math.sin(a) * p[3]) })
  }), { m, soft: 2, ink: [0, 1, 0], top })
}
/** The outline of a cloud, 1 wide: `bumps` round bumps with a notch between them. */
const cloud = (bumps, deep, from = 0) => Array.from({ length: bumps * 3 }, (_, i) => { const b = Math.floor(i / 3), t = [0, .3, .7][i % 3], a = from + (b + t) / bumps * Math.PI * 2, q = i % 3 ? 1 : 1 - deep; return [Math.sin(a) * q, Math.cos(a) * q] })
/** A cloud of blossoms or needles, r wide and h high, on y = 0. top: the surface of a smaller cloud on it that catches the light. */
function puff(k, r, h, { m = 'trim', top, bumps = 5, deep = .2, from = 0 } = {}) {
  const c = cloud(bumps, deep, from), ring = (s, y) => c.map(([x, z]) => [x * r * s, y * h, z * r * s]), R = [ring(.6, 0), ring(1, .34), ring(.8, .74), ring(0, 1)]
  skin(k, R, { m, soft: 2, ink: [0, 1, 0] })
  if (top) { const q = cloud(4, .24, from + 1), up = (s, y) => q.map(([x, z]) => [(x * s - .14) * r, y * h, (z * s + .04) * r]); skin(k, [up(.66, .74), up(.56, 1.02), up(0, 1.18)], { m: top, soft: 2, ink: [0, 1, 0] }) }
}
/** Long leaves around a point, with a fold along the middle: n of them, l long, w wide, up at first and hanging down by `down` at the tip. */
function fan(k, n, l, w, { m = 'rubber', down = .6, up = .25, from = 0 } = {}) {
  k.one(() => { use(k, m); for (let i = 0; i < n; i++) k.at(0, 0, 0, () => {
    const q = l * (.82 + .3 * some(i + from * 9)), a = [0, up * .5, 0], b = [0, up, q * .45], c = [0, -down, q], s = [w / 2, up * .5, q * .42], t = [-w / 2, up * .5, q * .42]
    for (const v of [[a, s, b], [b, s, c], [a, b, t], [b, c, t]]) { const [x, y, z] = v, o = unit(cross(sub(y, x), sub(z, x))); if (o[1] < 0) k.tri(x, z, y, undefined, [0, 1, 0]); else k.tri(x, y, z, undefined, [0, 1, 0]) }
  }, [0, from + i / n * Math.PI * 2, 0]) })
}
/**
 * A roof of tiles. x, z: half its size at the edge; rx, rz: half its size at the top; rise: how high it is. The corners turn up by `lift`.
 * With rx = x the ends are straight, as on a wall. gap: how far the rows of round tiles are apart.
 */
function roof(k, { x, z, rx, rz, rise, lift = .4, near = 3, bend = 1.45, thick = .26, gap = 1.3, rib = .25, m = 'panel', cuts = [-1, -.82, -.5, 0, .5, .82], hips = .26, cap = true }) {
  const end = Math.abs(rx - x) < .01, X = u => rx + (x - rx) * u, Z = u => rz + (z - rz) * u, y = (u, s) => rise * Math.max(0, 1 - u) ** bend + lift * Math.abs(s) ** near * u * u
  const ring = (u, dy = 0, g = 0) => { const a = X(u) + g, b = Z(u) + g, e = s => (end ? 1 : s); return [...cuts.map(s => [s * a, y(u, s) + dy, b]), ...cuts.map(s => [a, y(u, e(s)) + dy, -s * b]), ...cuts.map(s => [-s * a, y(u, s) + dy, -b]), ...cuts.map(s => [-a, y(u, e(s)) + dy, s * b])] }
  k.one(() => {
    skin(k, [ring(1, -thick), ring(1, -.08), ring(1, 0, -.1), ring(.62), ring(.3), ring(0)], { m, soft: 1, hi: [1], top: cap })
    // rows of round tiles: light and shade only, no lines between them
    const row = (P, a) => {
      const D = P.map((p, i) => unit(sub(P[i + 1] ?? p, P[i - 1] ?? p))), U = D.map(d => { const v = unit(cross(a, d)); return v[1] < 0 ? v.map(t => -t) : v }), T = [0, 1, 2, 3, 4].map(i => i / 4 * Math.PI)
      const at = (i, t) => add(add(P[i], a, Math.cos(t) * rib), U[i], Math.sin(t) * rib), no = (i, t) => unit(add(a.map(v => v * Math.cos(t)), U[i], Math.sin(t)))
      for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < 4; j++) {
        const q = [at(i, T[j]), at(i, T[j + 1]), at(i + 1, T[j + 1]), at(i + 1, T[j])], N = [no(i, T[j]), no(i, T[j + 1]), no(i + 1, T[j + 1]), no(i + 1, T[j])]
        if (dot(cross(sub(q[1], q[0]), sub(q[2], q[0])), N[0]) > 0) k.quad(...q, N, U[i]); else k.quad(q[3], q[2], q[1], q[0], [N[3], N[2], N[1], N[0]], U[i])
      }
      // the round end at the edge
      const o = unit([-D[0][0], 0, -D[0][2]]), c = add(P[0], o, .05), r = rib * 1.2, e = t => add(add(c, a, Math.cos(t) * r), [0, 1, 0], Math.sin(t) * r)
      for (let j = 0; j < 8; j++) { const p = e(j / 4 * Math.PI), q = e((j + 1) / 4 * Math.PI); if (dot(cross(sub(q, p), sub(c, p)), o) > 0) k.tri(p, q, c, o); else k.tri(q, p, c, o) }
    }
    use(k, m)
    const side = (half, top, place) => {
      const n = Math.max(2, Math.round(half * 2 / gap)), g = half * 2 / n
      for (let i = 0; i < n; i++) { const s = -half + g * (i + .5), u0 = half - top < .01 ? 0 : Math.max(0, (Math.abs(s) - top) / (half - top)); if (u0 < .86) place(s, [1, .66, .33, 0].map(t => u0 + (1 - u0) * t)) }
    }
    for (const d of [1, -1]) {
      side(x, rx, (s, us) => row(us.map(u => [s, y(u, s / X(u)) + .02, d * Z(u)]), [1, 0, 0]))
      if (!end) side(z, rz, (s, us) => row(us.map(u => [d * X(u), y(u, s / Z(u)) + .02, s]), [0, 0, 1]))
    }
  })
  // the ridges that run down to the corners
  if (!end && hips) k.one(() => { for (const a of [1, -1]) for (const b of [1, -1]) limb(k, [0, .35, .7, 1.03].map((u, i) => [a * X(u), y(u, 1) + .1 + (i === 3 ? .1 : 0), b * Z(u), hips * (i === 3 ? 1.25 : 1)]), { m, n: 6 }) })
}
/** The heavy ridge on top of a roof, along x, half long. Its ends turn up and carry a cap. */
function ridge(k, half, y, { w = .42, h = .5, lift = .3, m = 'panel', knob = 1 } = {}) {
  const at = (x, dy, s = 1) => [[w, 0], [w, h * .62], [w * .6, h], [-w * .6, h], [-w, h * .62], [-w, 0]].map(([z, v]) => [x, y + dy + v * s, z])
  skin(k, [at(-half, lift), at(-half + 1.1, lift * .3), at(-half + 2.6, 0), at(half - 2.6, 0), at(half - 1.1, lift * .3), at(half, lift)], { m, low: true, ink: undefined })
  if (knob) for (const d of [1, -1]) k.at(d * half, y + lift + h * .42, 0, () => k.lathe([[0, -.16], [w * 1.5, -.16], [w * 1.62, 0], [w * 1.5, .16], [w * .8, .2], [0, .2]], { axis: 'x', n: 10, m, hi: [1] }), [0, d < 0 ? Math.PI : 0, 0], knob)
}
/** A post with a cap like a closed bud. */
function post(k, h, r, { m = 'trim', cap = 'frame' } = {}) {
  k.lathe([[r * 1.35, 0], [r * 1.35, h * .12], [r, h * .18], [r, h * .8], [0, h * .8]], { n: 8, m, hi: [1] })
  k.lathe([[r * 1.2, h * .78], [r * 1.3, h * .84], [r * .7, h * .9], [r * 1.12, h], [r * .7, h * 1.13], [0, h * 1.26]], { n: 8, m: cap, soft: true })
}
/** A lantern of stone, about 4 high: foot, post, a room for the light and a small roof with six sides. */
function lantern(k) {
  k.lathe([[1.25, 0], [1.25, .25], [1.02, .42], [.56, .55], [.52, 1], [1.02, 1.3], [1.16, 1.42], [0, 1.42]], { n: 6, m: 'metal', hi: [1] })
  k.lathe([[.95, 1.4], [.95, 2.56], [0, 2.56]], { n: 6, m: 'frame' })
  k.around(6, () => k.at(0, 1.95, .8, () => k.box(.68, .8, .14, { m: 'glass', b: .03 })))
  k.lathe([[1.16, 2.46], [1.36, 2.54], [1.3, 2.68], [.74, 2.98], [.4, 3.24], [0, 3.24]], { n: 6, m: 'metal', hi: [1] })
  k.lathe([[.3, 3.2], [.46, 3.38], [.28, 3.62], [0, 3.8]], { n: 8, m: 'metal', soft: true })
}
/** The blossom of the side, r wide, lying flat: five petals with a notch. */
const blossom = (k, r) => k.one(() => k.around(5, () => k.plate([[0, .16], [.2, .34], [.37, .6], [.36, .84], [.18, 1.02], [0, .86], [-.18, 1.02], [-.36, .84], [-.37, .6], [-.2, .34]].map(([x, z]) => [x * r, z * r]), .1, { m: 'trim', b: 0 })))
/** Big stones in a row along x, as the foot of a wall: `long` in all, d deep below, h high. */
function stones(k, long, d, h, wide = 3) {
  const n = Math.max(1, Math.round(long / wide)), w = Array.from({ length: n }, (_, i) => .8 + some(i + long) * .5), all = w.reduce((a, b) => a + b, 0)
  let x = -long / 2
  w.forEach((q, i) => {
    const l = q / all * long, t = h * (.86 + .22 * some(i * 3 + 1)), e = d * (.95 + .07 * some(i * 5 + 2))
    k.at(x + l / 2, 0, 0, () => k.loft([{ y: 0, p: rect(l - .04, e, .22) }, { y: t * .5, p: rect(l - .04, e * .97, .26) }, { y: t - .14, p: rect(l - .12, e * .84, .26) }, { y: t, p: rect(l - .4, e * .76, .24), hi: true }], { m: 'metal' }))
    x += l
  })
}
/** The three signs of the holes to shoot through, as they are on old castle walls: a round one, a corner up, a square one. */
const hole = (k, i) => { const p = i % 3 === 0 ? oval(.34, .34, 10) : i % 3 === 1 ? [[0, -.4], [.42, .3], [-.42, .3]] : rect(.58, .58); k.plate(inset(p, -.14), .12, { m: 'frame', b: .03 }); k.at(0, .06, 0, () => k.plate(p, .1, { m: 'ink', b: 0 })) }

/** A low square tower with a pointed roof, w wide: the end of a wall. What it has on all four sides is one piece, so that it can stand twice in one place. */
function tower(k, w) {
  const four = fn => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, fn, [0, i * Math.PI / 2, 0]) }), r = w * .35
  k.loft([{ y: 0, p: rect(w, w, .5) }, { y: .7, p: rect(w * .93, w * .93, .5) }, { y: 1, p: rect(w * .9, w * .9, .5) }, { y: 1.12, p: rect(w * .84, w * .84, .5), hi: true }], { m: 'metal' })
  k.at(0, 1, 0, () => k.box(r * 2, 2.3, r * 2, { foot: true, b: .05 }))
  four(() => k.at(r, 1, r, () => k.box(.56, 2.1, .56, { m: 'frame', foot: true, b: .08 })))
  four(() => k.at(0, 1.22, r, () => k.box(r * 2, .3, .26, { m: 'frame', b: .05 })))
  four(() => k.at(0, 1.84, r, () => k.plate(rect(1, 1), .1, { m: 'frame', b: .03 }), [Math.PI / 2, 0, 0]))
  four(() => k.at(0, 1.84, r + .06, () => k.plate(rect(.66, .66), .1, { m: 'ink', b: 0 }), [Math.PI / 2, 0, 0]))
  k.at(0, 3.3, 0, () => roof(k, { x: w * .425, z: w * .425, rx: .2, rz: .2, rise: .86, lift: .32, gap: 1.2, hips: .24 }))
  k.lathe([[.3, 4.02], [.44, 4.16], [.3, 4.38], [0, 4.52]], { n: 8, m: 'panel', soft: true })
}

export default {
  /** Colours of the ground (see landMat in blaze.js). */
  land: { base: '#76955a', dark: '#5e7e4d', light: '#87a566', pale: '#a0b77c', line: '#b03c2e', deep: '#87857a', kind: 2, mark: 2 },
  targets: { main: '#5780aa', frame: '#4f6684', trim: '#dfa63c', panel: '#446690', metal: '#aab4bc', rubber: '#3a4454', glow: '#ffd257', accent: '#dfe8ee', ink: '#0f1318', glass: '#cfe6ee' },
  dust: ['#d8dcb4', '#c3cd98', '#e9d3c9'], track: '#4f6b3c',
  /** built: main is plaster, frame timber, trim red lacquer, panel tiles, metal stone, rubber water, accent brass and straw, glass lit paper. grown: trim and accent are blossoms, rubber leaves. */
  paints: {
    built: { main: '#c3b697', frame: '#4b3533', trim: '#a93a30', panel: '#4e575e', metal: '#989a90', rubber: '#5b9492', glow: '#ffd98a', accent: '#c09f63', ink: '#14100f', glass: '#e3b465' },
    grown: { main: '#4c8157', frame: '#5b4038', trim: '#d98aa3', panel: '#2d5c46', metal: '#8f9489', rubber: '#86a045', glow: '#ffffff', accent: '#efbfcc', ink: '#121411', glass: '#dfeedd' },
  },
  /** A castle wall: a low tower at each end, and between them plaster on a foot of stones, with dark posts, holes to shoot through and a roof of tiles. */
  wall(k, long, deep) {
    // Two walls that meet in a corner share a tower there: the same shape from all four sides, the same piece numbers, and a hair larger on the longer wall.
    for (const d of [1, -1]) { k.piece = d > 0 ? 0 : 250; k.at(d * (long - deep) / 2, 0, 0, () => tower(k, deep), [0, 0, 0], 1 + long * .0004) }
    const L = long - deep * 1.7, n = Math.max(2, Math.round(L / 5.6)), l = L / n, r = deep * .235
    stones(k, L, deep * .78, .85, 3.6)
    k.at(0, .75, 0, () => k.box(L, 2.5, r * 2, { foot: true, b: .05 }))
    for (let i = 1; i < n; i++) k.at(-L / 2 + i * l, .8, 0, () => k.box(.46, 2.05, r * 2 + .3, { m: 'frame', foot: true, b: .06 }))
    k.at(0, .96, 0, () => k.box(L, .28, r * 2 + .16, { m: 'frame', b: .05 }))
    for (const s of [1, -1]) for (let i = 0; i < n; i++) k.at(-L / 2 + (i + .5) * l, 1.8, s * r, () => hole(k, i), [s * Math.PI / 2, 0, 0])
    k.at(0, 3.2, 0, () => { roof(k, { x: L / 2, z: deep * .268, rx: L / 2, rz: .3, rise: .72, lift: 0, thick: .2, cuts: [-1, 0] }); ridge(k, L / 2, .62, { lift: 0, h: .42, w: .4, knob: 0 }) })
  },
  /** 0: a guard house, 1: a basin with fish, 2: a war drum on its stand. */
  block(k, size, no) {
    const s = size, four = fn => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => fn(i), [0, i * Math.PI / 2, 0]) }
    if (no === 0) {
      const w = s * .345
      k.loft([{ y: 0, p: rect(s * .94, s * .94, .5) }, { y: .5, p: rect(s * .92, s * .92, .5) }, { y: .64, p: rect(s * .88, s * .88, .5), hi: true }], { m: 'metal' })
      k.at(0, .6, 0, () => k.box(w * 2, 2.4, w * 2, { foot: true, b: .05 }))
      four(i => {
        k.at(w, .6, w, () => k.box(.75, 2.35, .75, { m: 'frame', foot: true, b: .08 }))
        k.at(0, 2.1, w + .05, () => k.box(w * 2, .3, .3, { m: 'frame', b: .06 }))
        k.at(0, .8, w + .05, () => k.box(w * 2, .34, .34, { m: 'frame', b: .06 }))
        if (i) k.at(0, 1.5, w, () => { k.box(w * .95, .8, .24, { m: 'glass', b: .04 }); k.at(0, 0, .06, () => k.box(.16, .8, .24, { m: 'frame', b: .03 })) })
        else { k.at(0, 1.35, w + .02, () => { k.box(w * 1.1, 1.5, .1, { m: 'ink', b: .02 }); k.mirror(() => k.at(w * .5, 0, .16, () => k.box(w * .5, 1.5, .2, { m: 'trim', b: .06 }))) }); k.at(0, .3, s * .47, () => k.box(w * 1.2, .6, .9, { m: 'metal', b: .1 })) }
      })
      k.at(0, 3.12, 0, () => { roof(k, { x: s * .425, z: s * .425, rx: s * .16, rz: .28, rise: .92, lift: .42, gap: 1.25, hips: .26 }); ridge(k, s * .19, .8, { lift: .06, h: .38, w: .42, knob: .66 }) })
    } else if (no === 1) {
      four(() => k.at(0, 0, s * .43, () => stones(k, s * .74, s * .15, 1.5, 3.4)))
      four(() => k.at(s * .42, 0, s * .42, () => k.loft([{ y: 0, p: rect(s * .17, s * .17, .3) }, { y: 1.75, p: rect(s * .155, s * .155, .3) }, { y: 1.95, p: rect(s * .1, s * .1, .2), hi: true }], { m: 'metal' })))
      k.at(0, .9, 0, () => k.plate(rect(s * .74, s * .74), .1, { m: 'rubber', b: 0 }))
      // a rock in the corner, with a pipe of bamboo that fills the basin
      k.at(-s * .24, .8, -s * .24, () => k.loft([{ y: 0, p: [[-1.7, -1.3], [.6, -1.6], [1.6, -.4], [1.2, 1.1], [-.5, 1.6], [-1.7, .8]] }, { y: 1.5, p: [[-1.5, -1.1], [.5, -1.3], [1.2, -.4], [.8, .8], [-.4, 1.2], [-1.4, .6]] }, { y: 2.5, p: [[-1.1, -.8], [.1, -.9], [.6, -.3], [.4, .4], [-.4, .6], [-1, .3]] }], { m: 'metal' }))
      k.at(-s * .13, 2.5, -s * .13, () => { k.lathe([[0, -1.4], [.3, -1.4], [.3, 1.5], [.2, 1.5], [.2, 1.3], [0, 1.3]], { axis: 'z', n: 8, m: 'accent' }); k.lathe([[.3, -.1], [.38, -.05], [.38, .15], [.3, .2]], { axis: 'z', n: 8, m: 'frame' }) }, [.12, Math.PI / 4, 0])
      // fish: a body, a tail, and a patch on the back
      for (const [x, z, a, m, o] of [[.2, -.04, 2.3, 'trim', 'accent'], [-.08, .16, -1.1, 'accent', 'trim']]) k.at(x * s, .98, z * s, () => { k.plate([[0, 1.25], [.34, .95], [.46, .4], [.34, -.3], [.12, -.8], [.62, -1.45], [0, -1.15], [-.62, -1.45], [-.12, -.8], [-.34, -.3], [-.46, .4], [-.34, .95]], .12, { m, b: .03 }); k.at(0, .1, .3, () => k.plate(oval(.27, .42, 7), .06, { m: o, b: 0 })) }, [0, a, 0])
    } else {
      k.loft([{ y: 0, p: rect(s, s, .6) }, { y: .45, p: rect(s * .98, s * .98, .6) }, { y: .58, p: rect(s * .93, s * .93, .5), hi: true }], { m: 'metal' })
      k.at(0, .5, 0, () => k.box(s * .74, .32, s * .74, { m: 'frame', foot: true, b: .08 }))
      k.at(0, 2.3, 0, () => {
        k.lathe([[1.72, -1.4], [1.98, -.7], [2.04, 0], [1.98, .7], [1.72, 1.4]], { axis: 'z', n: 18, m: 'trim', soft: true })
        for (const d of [1, -1]) k.at(0, 0, d * 1.3, () => k.lathe([[1.7, -.16], [1.9, -.16], [1.9, .16], [1.55, .16]], { axis: 'z', n: 18, m: 'frame', hi: [1] }))
        for (const d of [1, -1]) k.at(0, 0, d * 1.36, () => k.lathe([[1.6, 0], [1.5, .12], [0, .16]], { axis: 'z', n: 18, m: 'main' }), [0, d < 0 ? Math.PI : 0, 0])
        k.at(0, 0, 1.5, () => blossom(k, 1.12), [Math.PI / 2, 0, 0])
        k.mirror(() => k.at(2.05, 0, 0, () => k.lathe([[0, 0], [.42, 0], [.42, .2], [.26, .32], [0, .32]], { axis: 'x', n: 8, m: 'accent' })))
      }, [-.52, 0, 0], .97)
      // the stand: two thick posts on each side, and a beam that lies across
      k.mirror(() => {
        for (const d of [1, -1]) k.at(2.35, .8, d * 1.5, () => k.loft([{ y: 0, p: rect(.8, .9, .1) }, { y: 1.9, p: scaled(rect(.7, .7, .1), 1, 1, -.1, -d * .75) }, { y: 2, p: scaled(rect(.56, .56, .1), 1, 1, -.1, -d * .75), hi: true }], { m: 'frame' }))
        k.at(2.4, 1.05, 0, () => k.box(.6, .5, 4.6, { m: 'frame', b: .1 }))
        for (const d of [1, -1]) k.at(s * .42, .5, d * s * .42, () => post(k, 2, .42))
        k.at(s * .42, 1.75, 0, () => k.lathe([[0, -s * .42], [.2, -s * .42], [.2, s * .42], [0, s * .42]], { axis: 'z', n: 8, m: 'trim' }))
      })
      k.at(0, 1.75, -s * .42, () => k.lathe([[0, -s * .42], [.2, -s * .42], [.2, s * .42], [0, s * .42]], { axis: 'x', n: 8, m: 'trim' }))
    }
  },
  /** A low red fence: posts with a bud on top, and two rails. */
  edge(k, long) {
    k.at(-long / 2, 0, 0, () => post(k, 2.6, .36))
    k.at(0, 0, 0, () => k.box(.36, 1.7, .3, { foot: true, m: 'trim', b: .05 }))
    k.at(0, 1.78, 0, () => k.lathe([[0, -long / 2], [.21, -long / 2], [.21, long / 2], [0, long / 2]], { axis: 'x', n: 8, m: 'trim' }))
    k.at(0, .95, 0, () => k.box(long, .3, .2, { m: 'frame', b: .05 }))
  },
  trees: [
    // a cherry tree: a crooked trunk under clouds of blossom
    k => {
      limb(k, [[0, 0, 0, .85], [.45, 1.6, .1, .55], [-.2, 3.2, .1, .46], [.2, 5.4, 0, .3]], { n: 5, top: false })
      limb(k, [[-.1, 2.6, .1, .36], [-2.3, 4.7, .9, .2]], { n: 5, top: false }); limb(k, [[.1, 2.9, .1, .36], [2.4, 4.9, .5, .2]], { n: 5, top: false })
      for (const [x, y, z, r, h] of [[.1, 5.4, -.5, 2.6, 2.4], [-2.5, 4, 1.2, 2, 1.9], [2.5, 4.3, .9, 2.1, 1.9], [-.2, 4, -2.5, 1.9, 1.8]]) k.at(x, y, z, () => puff(k, r, h, { m: 'trim', top: 'accent', from: x * 3 }))
    },
    // a pine, cut into clouds
    k => {
      limb(k, [[-.3, 0, 0, .8], [.7, 1.8, .1, .54], [-.6, 4, 0, .44], [.4, 6, -.1, .32], [0, 7.4, 0, .22]], { n: 5, top: false })
      limb(k, [[.5, 2.1, .1, .34], [2.4, 3.2, .5, .2]], { n: 5, top: false }); limb(k, [[-.5, 3.8, 0, .32], [-2.3, 4.8, -.3, .18]], { n: 5, top: false })
      for (const [x, y, z, r, h] of [[2.5, 2.9, .6, 2.1, 1.3], [-2.4, 4.5, -.2, 2.1, 1.3], [.7, 5.2, 1.4, 1.5, 1.1], [0, 7.1, -.1, 1.9, 1.4]]) k.at(x, y, z, () => puff(k, r, h, { m: 'panel', top: 'main', bumps: 4, from: x * 2 + z }))
    },
    // bamboo
    k => {
      for (let i = 0; i < 6; i++) k.at(Math.sin(i * 1.05) * (i ? 1.1 : 0), 0, Math.cos(i * 1.05) * (i ? 1.1 : 0), () => {
        const h = 6.6 + some(i + 5) * 2.8
        k.lathe([[.26, 0], [.2, h]], { n: 6, m: 'rubber' })
        k.at(0, h, 0, () => fan(k, 5, 2.7, 1.05, { m: i % 2 ? 'rubber' : 'main', down: 1, up: .3, from: i }))
        k.at(0, h * .72, 0, () => fan(k, 4, 2.4, 1, { m: i % 2 ? 'main' : 'rubber', down: .9, up: .3, from: i + .5 }))
      }, [i ? .14 : 0, i * 1.05, 0])
    },
  ],
  small: [
    // a stone with moss on it
    k => { k.loft([{ y: 0, p: rect(1.6, 1.2, .35) }, { y: .5, p: rect(1.35, .95, .3) }, { y: .72, p: rect(.7, .5, .15) }], { m: 'metal' }) },
    // a fern
    k => { k.at(0, .08, 0, () => fan(k, 5, 1.5, .66, { down: 0, up: .34 })); k.at(0, .3, 0, () => fan(k, 4, .95, .5, { m: 'main', down: .05, up: .3, from: .4 })) },
    // petals on the ground
    k => k.one(() => { for (let i = 0; i < 6; i++) k.at((some(i) - .5) * 2.6, .02, (some(i + 9) - .5) * 2.2, () => k.plate([[0, -.3], [.22, 0], [.14, .28], [0, .2], [-.14, .28], [-.22, 0]], .05, { m: i % 2 ? 'accent' : 'trim', b: 0 }), [0, i * 2.1, 0]) }),
    // a stepping stone
    k => k.loft([{ y: 0, p: oval(1.15, .9, 7) }, { y: .16, p: oval(1.1, .86, 7) }, { y: .24, p: oval(.98, .75, 7), hi: true }], { m: 'metal' }),
  ],
  /** A box of red lacquer with a lid and brass corners. */
  crate(k) {
    k.box(2.3, 1.7, 2.3, { foot: true, m: 'frame', b: .1 })
    k.at(0, 1.55, 0, () => k.loft([{ y: 0, p: rect(2.6, 2.6, .12) }, { y: .34, p: rect(2.6, 2.6, .12) }, { y: .62, p: rect(1.8, 1.8, .12) }, { y: .7, p: rect(1.64, 1.64, .1), hi: true }], { m: 'trim' }))
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => { k.at(1.08, 1.5, 1.08, () => k.box(.6, .5, .6, { foot: true, m: 'accent', b: .08 })); k.at(1.02, 0, 1.02, () => k.loft([{ y: 0, p: rect(.44, .44) }, { y: .5, p: rect(.38, .38) }], { m: 'accent' })) }, [0, i * Math.PI / 2, 0])
  },
  /** A cask in straw, bound with rope. */
  barrel(k) {
    k.lathe([[.84, 0], [1, .5], [1.05, 1.1], [1, 1.7], [.86, 2.15], [.74, 2.15], [.74, 2.05], [0, 2.05]], { n: 14, m: 'accent' })
    for (const y of [.55, 1.72]) k.at(0, y, 0, () => k.lathe([[.95, -.17], [1.14, 0], [.95, .17]], { n: 14, m: 'frame' }))
    k.at(0, 2.05, 0, () => k.lathe([[.6, -.04], [.6, .12], [.5, .2], [0, .2]], { n: 12, m: 'trim', hi: [1] }))
  },
  /** Large things outside the fence, for the view. at: [x, z] from the middle of the range, whose half size is 134 by 87. */
  far: [
    // a gate with two beams, over the lane that leads there
    { at: [-3.5, -96.5], draw: k => {
      k.mirror(() => {
        k.at(7.6, 0, 0, () => k.loft([{ y: 0, p: oval(1.9, 1.9, 8) }, { y: .9, p: oval(1.8, 1.8, 8) }, { y: 1.1, p: oval(1.6, 1.6, 8), hi: true }], { m: 'metal' }))
        limb(k, [[7.6, 1, 0, 1.08], [7.45, 5, 0, .98], [7.2, 13.6, 0, .9]], { n: 10, m: 'trim' })
        k.at(7.58, 1, 0, () => k.lathe([[1.22, 0], [1.22, 1.9], [1.05, 2.1]], { n: 10, m: 'frame', hi: [1] }))
        k.at(9.1, 9.7, 0, () => k.box(1, .5, 1.9, { m: 'frame', b: .1 }))
      })
      k.at(0, 9.7, 0, () => k.box(19.6, 1.25, 1, { m: 'trim', b: .14 }))
      k.at(0, 11.5, 0, () => { k.box(2.2, 2.6, .9, { m: 'frame', b: .14 }); k.at(0, 0, .3, () => k.box(1.5, 1.9, .5, { m: 'accent', b: .1 })) })
      const X = [-12, -9, -5, 0, 5, 9, 12], bow = x => 1.3 * (Math.abs(x) / 12) ** 2.4, beam = (y, h, w, m, more) => skin(k, X.map(x => [[-w, 0], [-w, h], [w, h], [w, 0]].map(([z, v]) => [x * more, y + bow(x) + v, z])), { m, low: true, soft: 0 })
      beam(13, 1.2, .75, 'trim', .95); beam(14.15, .75, 1.3, 'panel', 1)
      // a thick rope with tassels
      k.tube([[-7, 8.8, .3], [-3.6, 7.6, .5], [0, 7.2, .6], [3.6, 7.6, .5], [7, 8.8, .3]], .42, { m: 'accent', n: 8, step: 4 })
      for (const x of [-3.6, 0, 3.6]) k.at(x, x ? 7.4 : 7, .5, () => k.lathe([[.3, 0], [.62, -1.7], [0, -1.7]].reverse(), { n: 7, m: 'accent' }))
    } },
    // a tower with three roofs on a high foot of stone
    { at: [48, -104], turn: -.12, draw: k => {
      const w = 7.6
      k.loft([{ y: 0, p: rect(w * 2.3, w * 2, 1) }, { y: 2.2, p: rect(w * 2.06, w * 1.78, 1) }, { y: 5, p: rect(w * 1.92, w * 1.64, 1) }, { y: 5.4, p: rect(w * 1.84, w * 1.56, .9), hi: true }], { m: 'metal' })
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) [[1.13, .99], [1.075, .925], [1.02, .875], [.985, .845]].forEach(([x, z], i) => k.at(a * (w * x - (i % 2 ? .75 : 1.25)), i * 1.3, b * (w * z - (i % 2 ? 1.25 : .75)), () => k.box(i % 2 ? 1.9 : 2.9, 1.24, i % 2 ? 2.9 : 1.9, { m: 'metal', foot: true, b: .16 })))
      for (const [x, y, z, l] of [[-2.6, .5, .985, 2.6], [1.4, .9, .97, 2], [-.6, 2.5, .9, 2.2], [3.2, 2.7, .885, 2], [-3.4, 3.4, .865, 1.8]]) k.at(x, y, w * z, () => k.box(l, 1.1, .7, { m: 'metal', foot: true, b: .14 }), [-.16, 0, 0])
      const tiers = [[6.2, 5.1, 5.2, 4.6], [4.9, 4, 11, 4], [3.6, 2.9, 16.2, 3.6]]
      tiers.forEach(([x, z, y, h], i) => {
        k.at(0, y, 0, () => k.box(x * 2, h, z * 2, { foot: true, b: .1 }))
        k.mirror(() => { for (const d of [1, -1]) k.at(x, y, d * z, () => k.box(.9, h, .9, { m: 'frame', foot: true, b: .1 })) })
        for (const v of [.35, h - 1.4]) k.at(0, y + v, 0, () => k.box(x * 2 + .3, .5, z * 2 + .3, { m: 'frame', b: .08 }))
        // windows with bars
        for (const d of [1, -1]) for (const q of i < 2 ? [-.5, .5] : [0]) k.at(q * x, y + h * .42, d * z, () => { k.box(2, 1.3, .3, { m: 'ink', b: 0 }); k.one(() => { for (const b of [-.6, 0, .6]) k.at(b, 0, d * .12, () => k.box(.26, 1.3, .3, { m: 'accent', b: .03 })) }) })
        const last = i === 2, [a, b] = last ? [1.8, .4] : [tiers[i + 1][0] + .1, tiers[i + 1][1] + .1]
        k.at(0, y + h, 0, () => roof(k, { x: x + 2, z: z + 2, rx: a, rz: b, rise: last ? 2.5 : 1.7, lift: 1, gap: 1.7, rib: .34, thick: .4, hips: .4 }))
        if (last) k.at(0, y + h, 0, () => { ridge(k, 2.6, 2.4, { w: .6, h: .8, lift: .25, knob: 0 }); k.mirror(() => k.at(2.3, 3.1, 0, () => { limb(k, [[-.3, 0, 0, .62], [.35, .5, 0, .6], [.4, 1.2, 0, .42], [.1, 1.8, 0, .26]], { m: 'accent' }); k.at(.1, 1.6, -.15, () => k.plate([[-.2, 0], [.2, 0], [1, -1.1], [.1, -.8], [-.8, -1.2]], .3, { m: 'accent', b: .06 }), [Math.PI / 2, 0, 0]) })) })
      })
      // a gable in the first roof
      k.at(0, 10, 0, () => {
        k.at(0, 0, 6, () => { k.loft([{ y: 0, p: rect(4.6, .5) }, { y: 2.1, p: rect(.6, .5) }], { m: 'main' }); k.at(0, .75, .25, () => k.plate(oval(.5, .5, 8), .12, { m: 'trim', b: .03 }), [Math.PI / 2, 0, 0]) })
        k.at(0, .1, 4.5, () => { roof(k, { x: 2.1, z: 3, rx: 2.1, rz: .2, rise: 2.5, lift: 0, bend: 1.15, gap: 1.4, rib: .3, thick: .4, cuts: [-1, 0] }); ridge(k, 2.2, 2.4, { w: .42, h: .5, lift: 0, knob: .9 }) }, [0, Math.PI / 2, 0])
      })
    } },
    // a great bell in its frame
    { at: [102, -98], turn: .2, draw: k => {
      k.loft([{ y: 0, p: rect(13, 11, 1) }, { y: 1.1, p: rect(12.6, 10.6, 1) }, { y: 1.4, p: rect(12, 10, .9), hi: true }], { m: 'metal' })
      k.mirror(() => { for (const d of [1, -1]) limb(k, [[4.4, 1.3, d * 3.4, .62], [3.4, 9.6, d * 2.5, .52]], { n: 6, m: 'trim' }) })
      for (const d of [1, -1]) { k.at(0, 7.9, d * 2.7, () => k.box(9.4, .8, .7, { m: 'trim', b: .1 })); k.at(d * 3.6, 7.2, 0, () => k.box(.7, .8, 7.4, { m: 'trim', b: .1 })) }
      k.at(0, 9.3, 0, () => { roof(k, { x: 5.6, z: 4.2, rx: 2.4, rz: .4, rise: 2.2, lift: .8, gap: 1.6, rib: .32, thick: .36, hips: .36 }); ridge(k, 2.9, 2.1, { w: .55, h: .7, lift: .2, knob: .9 }) })
      k.lathe([[.3, 6], [.3, 8]], { n: 6, m: 'frame' })
      k.at(0, 2, 0, () => { k.lathe([[2.05, 0], [2.15, .3], [1.95, .7], [1.8, 3], [1.5, 4.1], [.8, 4.7], [0, 4.8]], { n: 16, m: 'accent', hi: [1] }); for (const y of [1.2, 3]) k.at(0, y, 0, () => k.lathe([[1.8, -.16], [2.06, 0], [1.8, .16]], { n: 16, m: 'frame' })) })
      k.at(3.6, 3.4, 1.4, () => { k.lathe([[0, -2.6], [.4, -2.6], [.4, 2.6], [0, 2.6]], { axis: 'x', n: 8, m: 'frame' }) }, [0, .5, 0])
    } },
    // a round bridge over a pond
    { at: [156, -14], turn: .5, draw: k => {
      const R = 12, arc = x => 4.2 * Math.cos(x / R * Math.PI / 2) ** 1.1 + .3
      k.at(0, .02, 0, () => k.plate(cloud(5, .1).map(([x, z]) => [x * 11.5, z * 11]), .1, { m: 'rubber', b: 0 }))
      for (let i = 0; i < 9; i++) { const a = i * .7 + .3, q = 11.6 + some(i); if (Math.abs(Math.cos(a)) > .35) k.at(Math.sin(a) * q, 0, Math.cos(a) * q, () => k.loft([{ y: 0, p: rect(3, 2.2, .7) }, { y: .8, p: rect(2.6, 1.8, .6) }, { y: 1.3, p: rect(1.5, 1, .3) }], { m: 'metal' }), [0, a + .4, 0], .8 + some(i + 4) * .5) }
      const n = 13, P = Array.from({ length: n + 1 }, (_, i) => -R + i * 2 * R / n)
      for (const d of [1, -1]) skin(k, P.map(x => [[d * 2.7, -.9], [d * 2.7, .35], [d * 3.4, .35], [d * 3.4, -.9]].map(([z, y]) => [x, Math.max(0, arc(x) + y), z])), { m: 'trim', low: true, soft: 1 })
      for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; k.at((a + b) / 2, (arc(a) + arc(b)) / 2, 0, () => k.box(Math.hypot(b - a, arc(b) - arc(a)) - .12, .4, 5.4, { m: 'accent', b: .08 }), [0, 0, Math.atan2(arc(b) - arc(a), b - a)]) }
      for (const d of [1, -1]) { for (const x of [-11, -5.6, 0, 5.6, 11]) k.at(x, arc(x), d * 3.05, () => post(k, 3, .42)); for (const y of [2, 1.1]) k.tube([-11, -8.3, -5.6, -2.8, 0, 2.8, 5.6, 8.3, 11].map(x => [x, arc(x) + y, d * 3.05]), y > 1.5 ? .24 : .17, { m: 'trim', n: 6, step: 2 }) }
    } },
    // two tall lanterns on both sides of the lane
    { at: [-145, 3.5], turn: Math.PI / 2, draw: k => { for (const d of [1, -1]) k.at(d * 5, 0, 0, () => { k.loft([{ y: 0, p: rect(4.6, 4.6, .8) }, { y: 1, p: rect(4.3, 4.3, .8) }, { y: 1.3, p: rect(3.7, 3.7, .7), hi: true }], { m: 'metal' }); k.at(0, 1.2, 0, () => lantern(k), [0, 0, 0], [1.75, 2.1, 1.75]) }) } },
    // rocks with an old pine on top
    { at: [-66, -101], paint: 'grown', draw: k => {
      const rock = (r, h, a) => k.at(0, 0, 0, () => { const p = [[0, 1], [.8, .7], [1, -.1], [.6, -.9], [-.3, -1], [-1, -.4], [-.8, .6]]; k.loft([[1, 0], [.95, .35], [.72, .78], [.4, 1]].map(([s, y], i) => ({ y: y * h, p: p.map(([x, z]) => [(x * s + i * .05) * r, z * s * r * .9]) })), { m: 'metal' }) }, [0, a, 0])
      rock(6, 7, 0); k.at(6, 0, 2, () => rock(3.6, 3.6, 2)); k.at(-5.4, 0, 2.6, () => rock(3.2, 2.6, 4))
      k.at(.2, 6.6, 0, () => puff(k, 3, 1, { m: 'main', bumps: 5, deep: .14 }))
      k.at(6.2, 3.3, 2, () => puff(k, 1.8, .8, { m: 'main', bumps: 4, deep: .14 }))
      limb(k, [[.2, 6.8, 0, 1], [1.6, 9, .3, .75], [.4, 11.4, .4, .6], [2.2, 13.6, 0, .45], [2, 15.4, 0, .3]]); limb(k, [[.6, 11, .4, .5], [-2, 12, .8, .38], [-3.8, 12.4, 1, .25]], { n: 5 }); limb(k, [[1.6, 9, .3, .5], [4, 9.6, 1, .38], [5.6, 9.8, 1.4, .25]], { n: 5 })
      for (const [x, y, z, r, h] of [[5.4, 9.4, 1.4, 3.1, 1.6], [-4, 12, 1, 3.2, 1.7], [1, 11.9, 3, 2.3, 1.3], [2.2, 15, 0, 3, 1.9]]) k.at(x, y, z, () => puff(k, r, h, { m: 'panel', top: 'main', from: x }))
    } },
  ],
}
