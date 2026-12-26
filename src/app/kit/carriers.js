// Wheels and hover for any hull, and three carriers for each side: a gun truck, a launcher and a troop box.
import { rect, oval, both, inset as shrunk, scaled, star } from './shape.js'
import { Matrix4, Vector3, Euler } from 'three'

export const bodies = {}, drives = {}

// ------------------------------------------------------------------ small tools
const PI = Math.PI, sin = Math.sin, cos = Math.cos
/** The outline d smaller, its corners in the same order as before: a loft needs that where the outline has hollows. */
const inset = (p, d) => { const q = shrunk(p, d), a = p.reduce((s, [x, z], i) => { const [u, w] = p[(i + 1) % p.length]; return s + x * w - u * z }, 0); return a > 0 ? q.reverse() : q }
/** A plate seen from the side: corners [z, y], h thick along x, around the middle. */
const slab = (k, p, h, o = {}) => k.at(-h / 2, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), h, { low: true, ...o }), [0, 0, -PI / 2])
/** A plate seen from the front: corners [x, y], h thick along z, its front at z = 0. */
const front = (k, p, h, o = {}) => k.at(0, 0, -h, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [PI / 2, 0, 0])
/** Side j of a loft between two rings, as four corners: low, low, high, high. */
const wall = (r, s, j) => { const n = r.p.length, a = r.p[j], b = r.p[(j + 1) % n], c = s.p[(j + 1) % n], d = s.p[j]; return [[a[0], r.y, a[1]], [b[0], r.y, b[1]], [c[0], s.y, c[1]], [d[0], s.y, d[1]]] }
/** A piece of a four-cornered face: from u0 to u1 along it, v0 to v1 up. */
const part = (c, u0, u1, v0, v1) => { const f = (u, v) => [0, 1, 2].map(i => (c[0][i] * (1 - u) + c[1][i] * u) * (1 - v) + (c[3][i] * (1 - u) + c[2][i] * u) * v); return [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)] }
/** Lays the frame on a face: y points out, z up the slope. fn gets the outline in that frame. inner: a point behind the face. */
function onFace(k, c, inner, fn) {
  const v = c.map(p => new Vector3(...p)), mid = v.reduce((a, p) => a.add(p), new Vector3()).divideScalar(v.length)
  const n = v[2].clone().sub(v[0]).cross(v[3 % v.length].clone().sub(v[1])).normalize()
  if (n.dot(mid.clone().sub(new Vector3(...inner))) < 0) n.negate()
  const up = Math.abs(n.y) > .97 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0); up.addScaledVector(n, -up.dot(n)).normalize()
  const x = n.clone().cross(up), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, n, up), 'YXZ')
  k.at(mid.x, mid.y, mid.z, () => fn(v.map(p => { const q = p.clone().sub(mid); return [q.dot(x), q.dot(up)] })), [e.x, e.y, e.z])
}
/** A plate on a face, d smaller than the face. */
const pane = (k, c, inner, d, h, o = {}) => onFace(k, c, inner, p => k.plate(inset(p, d), h, o))
/** A window: a dark or painted frame with glass sunk in it. */
const window_ = (k, c, inner, o = {}) => onFace(k, c, inner, p => { k.plate(p, .12, { m: o.rim ?? 'frame', b: .04 }); k.at(0, .1, 0, () => k.plate(inset(p, o.d ?? .13), .05, { m: 'glass', b: 0 })) })
/** A small tapered block with few faces, for tyres and other rows. */
const lump = (k, w, h, l, m, t = .8) => k.loft([{ y: -h / 2, p: rect(w, l) }, { y: h / 2, p: rect(w * t, l * t) }], { m, low: false })
/** A ring of bars in one piece. */
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A petal: wide in the middle, a V cut in the tip. Root at 0, tip at z = l. */
const petal = (w, l, v = .22) => both([[0, l * (1 - v)], [w * .2, l], [w * .44, l * .74], [w * .5, l * .46], [w * .34, l * .12], [w * .26, 0]])

/** Bare triangles as one piece: fn calls k.quad and k.tri. */
const raw = (k, m, fn) => k.one(() => { k.lathe([[0, 0]], { m }); fn() })
/**
 * A bent lacquered petal. curve(t) gives [y, z] from root (0) to tip (1), wide(t) half its width there.
 * v: how deep the notch in the tip is, e: how far the outer edges come, camber: how round it is across.
 */
function leaf(k, curve, wide, { m = 'main', th = .14, v = .16, e = .66, n = 5, camber = .12, vein = true } = {}) {
  const S = [-1, -.52, 0, .52, 1], T = [e, 1, 1 - v, 1, e]
  const put = (s, t, d) => { const [y, z] = curve(t), a = curve(t - .02), b = curve(t + .02), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ny = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, c = d + camber * s * s; return [s * wide(t), y - ny * c, z - nz * c] }, at = (j, i, d) => put(S[j], T[j] * i / n, d)
  const norm = (j, i, d) => { const [a, b, c, e_] = [at(Math.min(4, j + 1), i, d), at(Math.max(0, j - 1), i, d), at(j, Math.min(n, i + 1), d), at(j, Math.max(0, i - 1), d)], u = a.map((x, q) => x - b[q]), w = c.map((x, q) => x - e_[q]); return [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]] }
  const flat = norm(2, n >> 1, 0), neg = a => a.map(x => -x)
  raw(k, m, () => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) {
      const q = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]]
      k.quad(...q.map(a => at(...a, 0)), q.map(a => norm(...a, 0)), flat)
      k.quad(...[...q].reverse().map(a => at(...a, th)), [...q].reverse().map(a => neg(norm(...a, 0))), neg(flat))
    }
    // the worn rim
    const edge = [...Array.from({ length: n + 1 }, (_, i) => [0, i]), [1, n], [2, n], [3, n], ...Array.from({ length: n + 1 }, (_, i) => [4, n - i]), [3, 0], [2, 0], [1, 0], [0, 0]]
    for (let i = 0; i + 1 < edge.length; i++) k.quad(at(...edge[i], 0), at(...edge[i], th), at(...edge[i + 1], th), at(...edge[i + 1], 0), undefined, flat, 1)
  })
  // a pen stroke along the middle, as on the badge
  if (vein && wide(.4) > .58) raw(k, 'ink', () => { for (let i = 0; i < 4; i++) { const a = .02 + i * .13, b = a + .13, w = q => .065 * (1 - (q - .02) / .54) / wide(q); k.quad(put(w(a), a, -.02), put(-w(a), a, -.02), put(-w(b), b, -.02), put(w(b), b, -.02), flat, flat) } })
}
/** The usual outline of a petal, w its half width. */
const plump = w => t => w * (.6 + .4 * sin(PI * Math.min(1, t * 1.05)))

// ------------------------------------------------------------------ wheels
/** The tyre and its blocks: radius R, w wide, axle along x, the outer face at +x. */
function tyre(k, R, w, f) {
  k.lathe([[0, -w * .36], [R * .6, -w * .4], [R * .82, -w * .5], [R - .19, -w * .45]], { axis: 'x', m: 'rubber', n: 20 })
  k.lathe([[R - .19, -w * .45], [R - .19, w * .45]], { axis: 'x', m: 'ink', n: 20 })
  k.lathe([[R - .19, w * .45], [R * .82, w * .5], [R * .7, w * .5], [R * .64, w * .44]], { axis: 'x', m: 'rubber', n: 20 })
  const n = f === 'soviet' ? 12 : f === 'allied' ? 14 : 15, step = PI * 2 / n
  k.one(() => { for (const s of [1, -1]) ring(n, a => k.at(s * w * .26, cos(a) * (R - (f === 'soviet' ? .17 : .13)), sin(a) * (R - (f === 'soviet' ? .17 : .13)), () => {
    if (f === 'soviet') lump(k, w * .52, .34, R * step * .66, 'rubber')
    else if (f === 'allied') k.at(0, 0, 0, () => lump(k, w * .54, .26, R * step * .62, 'rubber'), [0, s * .42, 0])
    else lump(k, w * .5, .26, R * step * .56, 'rubber')
  }, [a, 0, 0]), s > 0 ? 0 : step / 2) })
}
const rims = {
  // a cast dish with six fat nuts and a gold hub ring
  soviet(k, R, w) {
    k.lathe([[R * .66, w * .4], [R * .68, w * .54], [R * .6, w * .58], [R * .54, w * .5], [R * .46, w * .2], [R * .3, w * .24], [R * .28, w * .5], [R * .2, w * .58], [0, w * .58]], { axis: 'x', m: 'main', n: 18, hi: [1, 6] })
    k.lathe([[R * .3, w * .34], [R * .35, w * .34], [R * .35, w * .42], [R * .28, w * .44]], { axis: 'x', m: 'trim', n: 18 })
    ring(6, a => k.at(w * .21, cos(a) * R * .42, sin(a) * R * .42, () => k.lathe([[.11, 0], [.11, .1], [.06, .15], [0, .15]], { axis: 'x', n: 6, m: 'metal' })))
  },
  // a flat machined disc with three swept slots and a yellow cap
  allied(k, R, w) {
    k.lathe([[R * .66, w * .4], [R * .69, w * .5], [R * .64, w * .55], [R * .56, w * .55], [R * .5, w * .42], [R * .24, w * .5], [R * .2, w * .56], [0, w * .56]], { axis: 'x', m: 'metal', n: 24, hi: [1] })
    ring(3, a => k.at(w * .47, 0, 0, () => slab(k, [[R * .1, R * .22], [R * .3, R * .36], [R * .2, R * .5], [-R * .18, R * .5], [-R * .1, R * .26]], .1, { m: 'panel', b: .03 }), [a, 0, 0]))
    k.lathe([[R * .17, w * .5], [R * .17, w * .62], [R * .12, w * .66], [0, w * .66]], { axis: 'x', m: 'trim', n: 12, hi: [1] })
  },
  // a flower: five cream petals on a purple dish
  empire(k, R, w) {
    k.lathe([[R * .66, w * .4], [R * .69, w * .5], [R * .63, w * .55], [R * .58, w * .44], [R * .2, w * .34], [0, w * .34]], { axis: 'x', m: 'frame', n: 20, hi: [1] })
    ring(5, a => k.at(w * .4, 0, 0, () => slab(k, petal(R * .5, R * .56).map(([x, z]) => [x, z + R * .06]), .14, { m: 'main', b: .04 }), [a, 0, 0]))
    k.lathe([[R * .15, w * .4], [R * .15, w * .6], [R * .09, w * .68], [0, w * .68]], { axis: 'x', m: 'trim', n: 5, from: 0, hi: [1] })
  },
}
/** The outline of a mud guard over wheels at zs (front first), seen from the side: from r0 to r1 around each axle at height y. */
function arch(zs, y, r0, r1, a0, a1, n = 6) {
  const run = r => zs.flatMap((z, i) => {
    const from = i ? Math.asin((zs[i - 1] - z) / 2 / r) : a0, to = i < zs.length - 1 ? -Math.asin((z - zs[i + 1]) / 2 / r) : -a1
    return Array.from({ length: n + 1 }, (_, j) => { const a = from + (to - from) * j / n; return [z + sin(a) * r, y + cos(a) * r] }).slice(i ? 1 : 0)
  })
  return [...run(r1), ...run(r0).reverse()]
}

/** Three or four big wheels on each side of a hull `l` long. */
drives.wheels = (rig, u, { half = 3.3, l = 11.4, tw = 1.55 } = {}) => {
  const f = u.side, red = f === 'soviet', blue = f === 'allied', g = rig.node(null), R = red ? 1.22 : blue ? 1.38 : 1.36, y = R, e = l / 2 - R + .05
  const groups = red ? (l > 10.6 ? [[e, e - R * 2.12], [-e + R * 2.12, -e]] : [[e], [-e + R * 2.12, -e]]) : blue ? [[e], [-e + R * 2.12, -e]] : [[e], [0], [-e]]
  const zs = groups.flat(), top = R * 2 + (red ? .66 : blue ? .58 : .62), in_ = half - tw / 2, spin = []
  for (const s of [1, -1]) for (const z of zs) {
    const n = rig.node(g, [s * half, y, z]); spin.push(n)
    rig.add('drive', n, k => k.at(0, 0, 0, () => { tyre(k, R, tw * (blue ? .96 : red ? 1 : .86), f); rims[f === 'sand' ? 'soviet' : f](k, R, tw * (blue ? .96 : red ? 1 : .86)) }, [0, 0, 0], [s, 1, 1]))
  }
  rig.add('drive', g, k => {
    // the spine, with a plate under it
    k.loft([{ y: R * .72, p: rect(2.6, l - 2.4, .3) }, { y: R * 1.1, p: rect(3.3, l - 1.2, .3) }, { y: top - .3, p: rect(3.3, l - 1.4, .3) }], { m: 'frame' })
    k.mirror(() => {
      for (const z of zs) {
        // two wishbones, the drive shaft between them, and a damper with its spring
        for (const [h, a] of [[y - .42, .06], [y + .42, -.06]]) k.at(0, h, z, () => k.plate([[1.3, -.95], [in_ + .1, -.24], [in_ + .1, .24], [1.3, .95], [1.3, .6], [in_ - .4, 0], [1.3, -.6]], .2, { m: red ? 'metal' : 'panel', b: .05 }), [0, 0, a])
        k.at(1.4, y, z, () => k.lathe([[.2, 0], [.2, in_ - 1.3]], { axis: 'x', n: 8, m: 'metal' }))
        for (const d of [.5, -.5]) k.at(in_ - .1, y - .3, z + d, () => { k.rod(.1, 1.7, { m: 'metal' }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 0, .42 + i * .22, () => k.lathe([[.13, -.08], [.24, 0], [.13, .08]], { axis: 'z', n: 8, m: 'trim' })) }) }, [-PI / 2, .34, 0])
      }
      // the beam the mud guards hang from
      k.at(half - .25, top - .28, 0, () => k.box(tw * .8, .22, l - 1.6, { m: 'frame', b: .05 }))
      guards[red || f === 'sand' ? 'soviet' : f](k, { half, tw, l, R, y, top, groups, zs })
    })
  })
  // the front ones steer, and the last ones help a little
  rig.tick.push(o => spin.forEach((n, i) => { const z = n.position.z; n.rotation.x = ((o.roll ?? 0) + (i < zs.length ? 1 : -1) * (o.turned ?? 0) * half) / R; n.rotation.y = -(o.steer ?? 0) * (z > l * .12 ? 1 : z < -l * .3 ? -.4 : 0) }))
  return { top, half, tw, out: half + tw / 2 }
}
const guards = {
  // thick slabs bent over the tyres, a gold lip, a tank and a step in the gap
  soviet(k, { half, tw, l, R, y, top, groups }) {
    const x = half + .1
    for (const q of groups) {
      k.at(x, 0, 0, () => slab(k, arch(q, y, R + .16, R + .4, 1.12, 1.12, 5), tw + .06, { m: 'main', b: .07 }))
      k.at(x + tw / 2 + .06, 0, 0, () => slab(k, arch(q, y, R + .14, R + .27, 1.08, 1.08, 5), .1, { m: 'trim', b: .02 }))
    }
    const a = groups[0].at(-1) - R - .5, b = groups[1][0] + R + .5, m = (a + b) / 2, w = a - b
    if (w > 1.6) {
      k.at(half + .1, R + .28, m, () => { k.lathe([[0, -w / 2], [.5, -w / 2], [.58, -w / 2 + .1], [.58, w / 2 - .1], [.5, w / 2], [0, w / 2]], { axis: 'z', m: 'panel', n: 14, hi: [1, 3] }); for (const z of [-w * .28, w * .28]) k.at(0, 0, z, () => k.lathe([[.56, -.1], [.65, -.1], [.65, .1], [.56, .1]], { axis: 'z', m: 'trim', n: 14 })) })
      k.at(half + .1, .72, m, () => k.box(tw * .8, .16, w + .3, { m: 'metal', b: .05 }))
      k.one(() => { for (const z of [-w * .4, w * .4]) k.at(half - .1, 1.1, m + z, () => k.box(.16, .9, .16, { m: 'frame', b: 0 })) })
    } else k.at(half + .1, R + .3, m, () => { k.box(tw * .84, .9, w + .34, { m: 'panel', b: .1 }); k.at(tw * .42, .1, 0, () => k.box(.1, .3, .3, { m: 'trim', b: .03 })) })
  },
  // wedges that sweep back over the wheel and end in three feather cuts
  allied(k, { half, tw, R, y, top, groups, zs }) {
    const h = top - .1, r = R + .17, x = half + .06
    groups.forEach((q, i) => {
      const a = q[0], b = q.at(-1), inner = arch(q, y, r, r + .2, 1.12, 1, 6), n = inner.length / 2
      k.at(x, 0, 0, () => slab(k, [[a + R + .5, y + .52], [a + R * .62, h - .12], [a + R * .3, h], [b - R - .2, h], [b - R - .78, h - .72], [b - R - .3, h - .72 - .0], ...inner.slice(n)], tw + .04, { m: 'main', b: .06 }))
      // feathers behind it
      k.one(() => { for (let j = 0; j < 3; j++) k.at(x + tw / 2 + .06, 0, 0, () => slab(k, [[b - R * .2 - j * .46, h - .1], [b - R * .2 - j * .46 - .3, h - .1], [b - R * .2 - j * .46 - .3 - .22, h - .46], [b - R * .2 - j * .46 - .22, h - .46]], .08, { m: 'accent', b: 0 })) })
      if (!i) k.at(x + tw / 2 + .04, h - .34, a + R * .3, () => slab(k, [[.5, -.1], [.2, .14], [-.4, .14], [-.26, -.1]], .1, { m: 'trim', b: .02 }))
    })
    // a pod with an intake between the front and the rear wheels
    const a = groups[0].at(-1) - R - .42, b = groups[1][0] + R + .34
    k.at(half + .02, 0, 0, () => { slab(k, [[a, y + .1], [a - .3, y + .62], [b + .1, y + .62], [b, y - .1], [b + .3, y - .62], [a - .5, y - .62]], tw * .86, { m: 'frame', b: .08 }); if (a - b > 1.1) k.at(tw * .43, 0, 0, () => slab(k, [[a - .22, y + .06], [a - .42, y + .42], [b + .3, y + .42], [b + .22, y], [b + .42, y - .4], [a - .6, y - .4]], .12, { m: 'main', b: .05 })) })
  },
  // lacquered petals, layered from the front to the back, with a notched flap between the wheels
  empire(k, { half, tw, R, y, top, zs }) {
    const x = half + .02
    zs.forEach((z, i) => {
      k.at(x, 0, 0, () => slab(k, arch([z], y, R + .15, R + .3, 1.25, 1.25, 6), tw * .9, { m: 'frame', b: .05 }))
      // the upper petal ends in an upturned tip
      const r = R + .31, A = [.95, .6, .25, -.1, -.5, -.85].map(a => [z + sin(a) * r, y + cos(a) * r]), B = [-.72, -.45, -.1, .25, .6, .8].map(a => [z + sin(a) * (r + .2), y + cos(a) * (r + .2)])
      k.at(x + .05, 0, 0, () => slab(k, [...A, [z - R - .42, y + R * .82], ...B], tw * .98, { m: 'main', b: .06 }))
      k.at(x + tw * .5 + .04, 0, 0, () => k.at(0, y + R + .1, z, () => slab(k, petal(.62, .7).map(([a, b]) => [a, .3 - b]), .1, { m: 'trim', b: .03 })))
    })
    for (let i = 0; i + 1 < zs.length; i++) { const m = (zs[i] + zs[i + 1]) / 2, w = zs[i] - zs[i + 1] - R * 2 + .5; k.at(half + tw * .24, top - .25, m, () => { slab(k, petal(w * 1.05, 1.75, .16).map(([a, b]) => [a, -b]), .2, { m: 'frame', b: .06 }); k.at(.14, .1, 0, () => slab(k, petal(w * .74, 1.42, .16).map(([a, b]) => [a, -b]), .16, { m: 'main', b: .05 })) }) }
  },
}

// ------------------------------------------------------------------ hover
/** Points around a rounded block of half size [a, b] with corner radius c: [x, z, outward x, outward z]. */
function around(a, b, c, n) {
  const sides = [[2 * (b - c), 0], [c * PI / 2, 1], [2 * (a - c), 0], [c * PI / 2, 1], [2 * (b - c), 0], [c * PI / 2, 1], [2 * (a - c), 0], [c * PI / 2, 1]], all = sides.reduce((x, q) => x + q[0], 0), out = []
  const dir = [[1, 0], [0, 1], [-1, 0], [0, -1]], mid = [[a - c, b - c], [-(a - c), b - c], [-(a - c), -(b - c)], [a - c, -(b - c)]]
  for (let i = 0; i < n; i++) {
    let d = i / n * all, s = 0
    while (d > sides[s][0]) d -= sides[s++][0]
    const q = s >> 1, [nx, nz] = dir[q], [tx, tz] = dir[(q + 1) % 4], from = mid[(q + 3) % 4]
    if (s % 2) { const g = d / c, m = mid[q]; out.push([m[0] + (nx * cos(g) + tx * sin(g)) * c, m[1] + (nz * cos(g) + tz * sin(g)) * c, nx * cos(g) + tx * sin(g), nz * cos(g) + tz * sin(g)]) } else out.push([from[0] + nx * c + tx * d, from[1] + nz * c + tz * d, nx, nz])
  }
  return out
}
/** A ducted fan facing z: the duct, its hub and struts. The blades turn in a node of their own. */
const duct = (k, r, d) => {
  k.lathe([[r * .84, -d / 2], [r, -d / 2], [r * 1.08, -d * .2], [r * 1.08, d * .25], [r, d / 2], [r * .84, d / 2]], { axis: 'z', m: 'main', n: 18, hi: [0, 4] })
  k.lathe([[r * .84, d / 2], [r * .84, -d / 2]], { axis: 'z', m: 'frame', n: 18 })
}

drives.hover = (rig, u, { l = 11.4 } = {}) => {
  const f = u.side, g = rig.node(null), top = 2.75, W = 3.55, fans = [], kind = f === 'allied' || f === 'empire' ? f : 'soviet'
  floats[kind](rig, g, { l, W, top, fan: (x, y, z, rot, build) => { const n = rig.node(rig.node(g, [x, y, z], rot)); rig.add('drive', n, build); fans.push(n) } })
  rig.tick.push(o => { const t = o.t ?? 0; g.position.y = .06 + sin(t * 2.1) * .06; g.rotation.x = sin(t * 1.3) * .006; fans.forEach((n, i) => { n.rotation.y = t * 9 * (i % 2 ? -1 : 1) }) })
  return { top, half: 2.9, tw: 1.3, out: W }
}
/** Blades around the y axis. */
const blades = (k, n, r, m, tilt = .5) => { k.one(() => ring(n, a => k.at(0, 0, 0, () => k.at(r * .55, 0, 0, () => lump(k, r * .78, .07, r * .42, m, 1), [tilt, 0, 0]), [0, a, 0]))); k.lathe([[r * .24, -.12], [r * .24, .1], [r * .12, .26], [0, .3]], { n: 10, m: 'trim', hi: [1] }) }

const floats = {
  // a fat rubber bag in segments under a riveted deck, drums with fans, and two ducted fans behind
  soviet(rig, g, { l, W, top, fan }) {
    const B = 4.85, zf = l / 2 + .75, zb = -l / 2 - 1.7, b = (zf - zb) / 2, dz = (zf + zb) / 2, N = 26, P = around(B, b, 2.1, N * 3)
    const bag = d => P.map(([x, z, nx, nz], i) => { const q = d + (i % 3 ? .1 : -.12); return [x + nx * q, z + nz * q + dz] })
    const rim = d => { const q = around(B, b, 2.1, 28); return q.map(([x, z, nx, nz]) => [x + nx * d, z + nz * d + dz]) }
    rig.add('drive', g, k => {
      k.loft([{ y: .04, p: bag(-.62) }, { y: .3, p: bag(-.2) }, { y: .85, p: bag(.06) }, { y: 1.35, p: bag(-.02) }, { y: 1.72, p: bag(-.42) }], { m: 'rubber' })
      k.loft([{ y: 1.6, p: rim(-.26) }, { y: 1.72, p: rim(-.12) }, { y: 1.92, p: rim(-.12) }], { m: 'trim' })
      k.loft([{ y: 1.9, p: rim(-.2) }, { y: 2.25, p: rim(-.34) }, { y: 2.36, p: rim(-.5), hi: true }], { m: 'main' })
      k.mirror(() => {
        for (const z of [l * .27, -l * .2]) {
          k.at(4.2, 2.3, z, () => {
            k.lathe([[1.02, 0], [1.02, .2], [.92, .3], [.92, .62], [.84, .7], [.7, .7]], { n: 18, m: 'panel', hi: [1, 4] }); k.lathe([[.95, .36], [1, .36], [1, .52], [.95, .52]], { n: 18, m: 'trim' })
            k.lathe([[.7, .7], [.7, .16], [0, .16]], { n: 18, m: 'ink' })
            k.one(() => { for (const x of [-.36, 0, .36]) k.at(x, .68, 0, () => k.box(.13, .1, 2 * Math.sqrt(.52 - x * x), { m: 'metal', b: 0 })) })
          })
        }
        // the shelf between the drums: a box, bolts in fours
        k.at(4.12, 2.34, l * .035, () => { k.box(.8, .42, 1.5, { foot: true, m: 'frame' }); for (const z of [-.4, .4]) k.at(.42, .22, z, () => k.box(.07, .18, .2, { m: 'trim', b: .02 })) })
        k.bolts([[4.35, 2.36, -l * .34], [4.35, 2.36, -l * .34 - .35], [4.32, 2.36, -l * .34 - .7], [4.2, 2.36, -l * .34 - 1.05]], .1, { m: 'trim' })
        // the thrust fans on their feet
        k.at(3.05, 3.75, zb + .66, () => {
          k.at(0, -1.45, .05, () => k.loft([{ y: -.05, p: rect(1.5, 1.2, .2) }, { y: .5, p: rect(1, .8, .15) }], { m: 'frame' }))
          duct(k, 1.3, 1.05); k.lathe([[1.38, -.14], [1.46, -.1], [1.46, .1], [1.38, .14]], { axis: 'z', m: 'trim', n: 18 })
          k.one(() => { k.box(2.2, .16, .14, { m: 'metal', b: 0 }); k.at(0, 0, -.42, () => k.box(.14, 2.2, .5, { m: 'metal', b: 0 })) })
          for (const x of [-.48, .48]) k.at(x, 0, -.72, () => slab(k, [[.3, -1], [.3, 1], [-.32, .86], [-.32, -.86]], .12, { m: 'panel', b: .03 }))
        })
      })
    })
    for (const s of [1, -1]) { fan(s * 3.05, 3.75, zb + .89, [PI / 2, 0, 0], k => blades(k, 5, 1.06, 'accent')); for (const z of [l * .27, -l * .2]) fan(s * 4.2, 2.66, z, [0, 0, 0], k => blades(k, 4, .66, 'metal')) }
  },
  // two swept floats with a glowing keel, jets behind, feather fins
  allied(rig, g, { l, W, top, fan }) {
    const e = l / 2, plan = [[-.62, -e], [.5, -e - .35], [.95, -e + 1.4], [.95, 1.6], [.55, 4.4], [-.1, e + 1.5], [-.55, e + .3], [-.8, 2.6], [-.8, -3]], c = 4.25
    const p = (s, dz = 0, dx = 0) => plan.map(([x, z]) => [x * s + dx, z * (.75 + s * .25) + dz])
    rig.add('drive', g, k => {
      // the spine and the arms, swept back
      k.loft([{ y: .95, p: rect(2.6, l - 3, .5) }, { y: 1.5, p: rect(4.2, l - 1.2, .5) }, { y: top - .25, p: rect(4.4, l - 1, .5) }], { m: 'frame' })
      k.at(0, .8, 0, () => k.lathe([[1, .2], [1.25, .2], [1.25, 0], [.95, 0], [.8, .12], [0, .12]].reverse(), { n: 20, m: 'glow' }))
      k.mirror(() => {
        for (const z of [2.6, -2.4]) k.at(0, 1.7, z, () => k.plate([[1.8, -.7], [1.8, .7], [3.9, .1], [3.9, -1.3]], .5, { m: 'panel', b: .1, low: true }))
        k.at(c, 0, 0, () => {
          k.loft([{ y: .4, p: p(.66) }, { y: .5, p: p(.92) }, { y: .74, p: p(.98) }], { m: 'glow' })
          k.loft([{ y: .72, p: p(.94) }, { y: 1.02, p: p(1) }], { m: 'frame' })
          k.loft([{ y: 1, p: p(1.04) }, { y: 1.42, p: p(1.04) }, { y: 2.06, p: p(.8, -.12, -.06) }, { y: 2.16, p: p(.7, -.14, -.06), hi: true }], { m: 'main' })
          // the lift intake: a circle in a yellow ring
          k.at(-.02, 2.1, 1.55, () => { k.lathe([[.68, 0], [.68, .14], [.6, .22], [.5, .22]], { n: 18, m: 'trim', hi: [1] }); k.lathe([[.5, .22], [.5, .05], [0, .05]], { n: 18, m: 'ink' }) })
          // three feather cuts, lit from inside
          k.one(() => { for (let i = 0; i < 3; i++) k.at(.99, 1.22, -1.1 - i * .62, () => slab(k, [[.3, .16], [0, .16], [-.22, -.16], [.08, -.16]], .12, { m: 'glow', b: 0 })) })
          k.at(.4, 1.2, 5.1, () => slab(k, [[.62, 0], [0, .2], [-.7, .2], [-.2, 0]], .24, { m: 'trim', b: .03 }), [0, -.27, 0])
          // the jet
          k.at(-.05, 1.36, -e - .1, () => { k.lathe([[.6, -.75], [.74, -.7], [.82, 0], [.74, .5]], { axis: 'z', n: 16, m: 'metal', hi: [0] }); k.lathe([[.6, 0], [.6, -.74]].reverse().map(([r, z]) => [r, z]), { axis: 'z', n: 16, m: 'ink' }); k.lathe([[0, -.52], [.3, -.5], [.56, -.3]], { axis: 'z', n: 16, m: 'glow' }) })
          // a swept fin in three steps, leaning out
          k.at(.36, 2, -e + 1.2, () => { slab(k, [[1.3, -.1], [-.5, 1.75], [-1.2, 1.75], [-.95, 1.3], [-1.4, 1.3], [-1.15, .85], [-1.6, .85], [-1.1, -.1]], .22, { m: 'main', b: .06 }); k.at(.02, 0, 0, () => slab(k, [[-.62, 1.42], [-1.12, 1.42], [-1, 1.2], [-.4, 1.2]], .26, { m: 'trim', b: .02 })) }, [0, 0, -.32])
        })
      })
    })
    for (const s of [1, -1]) fan(s * 4.23, 2.2, 1.55, [0, 0, 0], k => blades(k, 3, .48, 'metal', .4))
  },
  // a six-sided skirt of petals in two layers; four open flowers lift it on rings of light
  empire(rig, g, { l, W, top, fan }) {
    const e = l / 2, hex = both([[3.3, -e + .6], [3.7, -e + 2.2], [3.3, 0], [3.7, e - 2.4], [2.9, e - .6], [0, e + .7]]), fl = [[4.6, e - 2], [4.6, -e + 1.9]]
    rig.add('drive', g, k => {
      k.loft([{ y: .8, p: scaled(hex, .55, .8) }, { y: 1.5, p: scaled(hex, .8, .92) }, { y: 2.1, p: scaled(hex, .97, .97) }], { m: 'frame' })
      k.loft([{ y: 1.95, p: hex }, { y: 2.3, p: hex }, { y: 2.42, p: inset(hex, .12), hi: true }], { m: 'frame' })
      k.at(0, .42, 0, () => k.lathe([[1.5, .16], [2, .12], [2.1, 0], [2, -.12], [1.5, -.12]].reverse(), { n: 6, from: 0, m: 'glow' }))
      const drop = (a, y0) => t => [y0 - 1.5 * t + .28 * t * t * t, .16 + .28 * t + .62 * t * t * a]
      const skirt = (x, z, ang, w, y0 = 2.18) => k.at(x, 0, z, () => { k.at(0, 0, 0, () => leaf(k, drop(1, y0), plump(w), { m: 'main', th: .15, camber: .14 })) }, [0, ang, 0])
      const under = (x, z, ang, w) => k.at(x, 0, z, () => leaf(k, drop(.8, 2.02), plump(w), { m: 'panel', th: .12, camber: .12 }), [0, ang, 0])
      k.mirror(() => {
        for (const z of [-.68, .68]) under(3.25, z, PI / 2, .72)
        for (const z of [-1.3, 0, 1.3]) skirt(3.36, z, PI / 2, .7)
        const a = Math.atan2(1.3, 2.9)
        under(1.45, e - .1, a, 1); for (const t of [.27, .73]) skirt(2.9 * t, e + .7 - 1.3 * t, a, .74)
        under(1.5, -e + .6, PI, .8); for (const x of [.76, 2.3]) skirt(x, -e + .66, PI, .78)
        for (const [x, z] of fl) k.at(x, 1.95, z, () => {
          // the flower: a purple ring, light in it, five petals that curl up
          ring(5, a => k.at(0, 0, 0, () => leaf(k, t => [.1 - .42 * sin(t * 2.4) + .34 * t * t, .72 + t * .95], plump(.62), { th: .13, camber: .1, v: .2, n: 4 }), [0, a, 0]), PI / 2)
          k.lathe([[.62, -.3], [.98, -.3], [1.06, -.1], [1.06, .22], [.94, .34], [.7, .34], [.62, .24]], { n: 20, m: 'frame', hi: [3] })
          k.lathe([[.62, .24], [.62, -.3]], { n: 20, m: 'glow' })
          k.lathe([[.98, -.62], [.98, -.4], [.6, -.4], [.6, -.62]].reverse(), { n: 20, m: 'glow' }); k.lathe([[.6, -.62], [.98, -.62]].reverse(), { n: 20, m: 'glow' })
          k.at(-1.1, 0, 0, () => k.box(.9, .5, .9, { m: 'frame' }))
        })
        // rings of light behind, on a stem
        k.at(2.7, 3.55, -e - .75, () => {
          k.lathe([[.86, -.2], [1.12, -.24], [1.24, 0], [1.12, .24], [.86, .2]], { axis: 'z', n: 20, m: 'frame', hi: [1] }); k.lathe([[.86, .2], [.78, 0], [.86, -.2]], { axis: 'z', n: 20, m: 'glow' })
          k.at(0, -1.1, .55, () => slab(k, [[.9, -.4], [.4, .35], [-.75, .35], [-.5, -.1], [.2, -.4]], .5, { m: 'main', b: .1 }))
          slab(k, [[.3, 1], [-.35, .96], [-1.15, 2], [-.15, 1.62]], .2, { m: 'trim', b: .04 })
        }, [.18, 0, 0])
      })
    })
    for (const s of [1, -1]) for (const [x, z] of fl) fan(s * x, 2, z, [0, 0, 0], k => blades(k, 5, .6, 'accent', .45))
  },
}

// ------------------------------------------------------------------ things the bodies share
/** How long the running gear is: tracks need more length than wheels. */
const gear = (rig, u, o) => rig.drive(u, { half: 3, tw: 1.5, ...o, l: u.base === 'tracks' ? Math.max(11, o.l) : o.l })
/** How much higher the belly sits when the hull stands on tall legs. */
const lift = t => Math.max(0, t - 3.3)
/** A big round lamp on a foot, looking forward. */
const lamp = (k, r = .36, guard = true) => {
  k.at(0, r * .2, -.1, () => k.box(r * 1.2, r * .8, r, { m: 'frame' }))
  k.at(0, r * .95, .05, () => { k.lathe([[0, -.34], [r * .8, -.24], [r, .1], [r, .22], [r * .78, .22]], { axis: 'z', m: 'frame', n: 12 }); k.lathe([[r * .78, .18], [r * .5, .27], [0, .3]], { axis: 'z', m: 'glow', n: 12 }) })
  if (guard) k.tube([[-r * 1.25, 0, .34], [-r * 1.25, r * 2.1, .38], [r * 1.25, r * 2.1, .38], [r * 1.25, 0, .34]], .05, { m: 'metal', step: 3, n: 5 })
}
/** A towing eye on a block, looking forward. */
const hook = k => { k.box(.34, .5, .34, { m: 'metal' }); k.at(0, -.1, .3, () => k.lathe([[.2, -.08], [.32, 0], [.2, .08], [.12, 0], [.2, -.08]], { axis: 'x', m: 'trim', n: 10 })) }
/** Slats across a face: a dark hole with n bars that stand upright (or lie, when flat). */
const slats = (k, c, inner, n, o = {}) => onFace(k, c, inner, p => {
  k.plate(p, .08, { m: 'ink', b: 0 }); const w = Math.max(...p.map(q => q[0])) - Math.min(...p.map(q => q[0])), h = Math.max(...p.map(q => q[1])) - Math.min(...p.map(q => q[1]))
  k.one(() => { for (let i = 0; i < n; i++) if (o.flat) k.at(0, .1, -h / 2 + (i + .5) * h / n, () => lump(k, w * .96, .16, h / n * .5, o.m ?? 'metal')); else k.at(-w / 2 + (i + .5) * w / n, .1, 0, () => lump(k, w / n * .5, .16, h * .96, o.m ?? 'metal')) })
})
/** A shell that stands: brass with a painted tip. */
const shell = (k, r, h) => { k.lathe([[r * 1.12, 0], [r * 1.12, .1], [r, .14], [r, h * .6], [r * .8, h * .68]], { n: 10, m: 'trim' }); k.lathe([[r * .8, h * .68], [r * .78, h * .8], [0, h]], { n: 10, m: 'metal' }) }
/** A flange that a part can stand on: a ring with bolts. */
const flange = (k, r = .62) => { k.lathe([[r, -.16], [r, -.04], [r - .1, .02], [0, .02]], { n: 14, m: 'metal', hi: [1] }) }

// ------------------------------------------------------------------ the gun truck
bodies['soviet open-mount'] = (rig, u) => {
  const d = gear(rig, u, { l: 10.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t, 2]
    k.loft([{ y: .85 + rise, p: rect(3, 7.6, .4) }, { y: 1.5 + rise, p: rect(3.8, 9.6, .5) }, { y: t, p: rect(4, 10, .3) }], { m: 'frame' })
    // the nose between the wheels, with a grille on both sides of its blunt point
    const n0 = both([[1.6, 2.6], [1.6, 4.5], [.95, 5.05], [0, 5.3]]), n1 = both([[1.95, 2.6], [1.95, 4.9], [1.15, 5.65], [0, 5.95]]), r0 = { y: 1.05 + rise, p: n0 }, r1 = { y: 1.75 + rise, p: n1 }, r2 = { y: t, p: n1 }
    k.loft([r0, r1, r2], { m: 'main' })
    k.mirror(() => { slats(k, part(wall(r1, r2, 2), .1, .94, .16, .82), mid, 4); k.at(1.55, 1.5 + rise, 5.2, () => hook(k), [0, .5, 0]) })
    // the shoulder: a thick slab in the shape of a shield, a gold rim on it
    const sh = both([[W - .1, .3], [W, .6], [W, 3.1], [W - .5, 4.5], [1.7, 5.8], [0, 6.2]])
    k.at(0, t - .16, 0, () => { k.loft([{ y: 0, p: sh }, { y: .34, p: sh }, { y: .44, p: inset(sh, .1), hi: true }], { m: 'main' }) })
    k.at(0, t - .1, 0, () => k.loft([{ y: 0, p: inset(sh, -.07) }, { y: .16, p: inset(sh, -.07) }], { m: 'trim' }))
    // the bonnet
    const b0 = both([[2, 2.6], [2, 3.3], [1.75, 4.7], [.95, 5.35], [0, 5.6]]), b1 = both([[1.65, 2.6], [1.65, 3.2], [1.4, 4.4], [.75, 4.95], [0, 5.15]])
    k.loft([{ y: t + .2, p: b0 }, { y: t + .82, p: b1 }, { y: t + .92, p: inset(b1, .1), hi: true }], { m: 'main' })
    k.mirror(() => {
      k.at(.72, t + .92, 3.9, () => k.grille(.9, 1.1, 4, { rim: 'panel' }))
      k.at(2.62, t + .3, 4.35, () => lamp(k, .44), [0, .22, 0])
      k.bolts([[W - .35, t + .3, .9], [W - .35, t + .3, 1.2], [W - .35, t + .3, 1.5], [W - .35, t + .3, 1.8]].map(([x, y, z]) => [x + .05, y - .02, z]), .1, { m: 'trim' })
    })
    // the cabin: cast walls, small thick windows, an open visor over them
    const c0 = both([[2.85, .15], [3.1, .45], [3.1, 2.3], [2.4, 3.15], [0, 3.35]]), c1 = both([[2.5, .45], [2.65, .65], [2.6, 1.95], [2, 2.5], [0, 2.65]])
    const w0 = { y: t + .22, p: c0 }, w1 = { y: t + .72, p: c0 }, w2 = { y: t + 1.62, p: c1 }
    k.loft([w0, w1, w2, { y: t + 1.74, p: inset(c1, .13), hi: true }], { m: 'main' })
    k.at(0, t + .62, 0, () => k.loft([{ y: 0, p: inset(c0, -.07) }, { y: .18, p: inset(c0, -.07) }], { m: 'trim' }))
    k.mirror(() => {
      window_(k, part(wall(w1, w2, 3), .1, .84, .32, .86), mid); window_(k, part(wall(w1, w2, 1), .14, .8, .32, .84), mid); window_(k, part(wall(w1, w2, 2), .18, .82, .34, .84), mid)
      onFace(k, part(wall(w1, w2, 3), .04, .9, .88, 1), mid, p => k.at(0, .1, .06, () => k.box(2, .12, .6, { m: 'panel', b: .04 }), [-.5, 0, 0]))
      // stacks and an air drum behind the cabin
      k.at(2.35, t + .2, -.12, () => { k.lathe([[.3, 0], [.3, 1.1], [.38, 1.18], [.38, 1.7], [.27, 1.7]], { m: 'metal', n: 12, hi: [3] }); k.lathe([[.27, 1.7], [.27, 1.4], [0, 1.4]], { m: 'ink', n: 12 }) })
    })
    k.at(1.45, t + 1.7, 1.4, () => { k.lathe([[.66, 0], [.66, .14], [.56, .22], [0, .24]], { n: 14, m: 'panel', hi: [1] }); k.at(0, .28, 0, () => k.box(.5, .1, .14, { m: 'metal', b: .03 })) })
    k.at(-1.5, t + 1.72, 1.35, () => { k.plate(star(.72), .1, { m: 'trim', b: .03 }); k.at(0, .1, 0, () => k.plate(star(.44), .03, { m: 'main', b: 0 })) })
    // the platform: a slab, a dark floor, side boards in two overlapping slabs
    const pl = both([[W - .35, -5.5], [W, -5.1], [W, .1], [W - .3, .4]])
    k.at(0, t - .16, 0, () => k.loft([{ y: 0, p: pl }, { y: .3, p: pl }, { y: .38, p: inset(pl, .09), hi: true }], { m: 'main' }))
    k.at(0, t + .2, 0, () => k.plate(inset(pl, .42), .08, { m: 'frame', b: 0 }))
    k.strokes(t + .3, [[2.6, -.6, .8, PI / 2], [-2.7, -.9, .7, PI / 2], [-2.6, -3.7, .9, PI / 2], [1, -5, .7, 0], [.6, -5, .5, 0]])
    k.mirror(() => {
      k.at(W + .02, t - .02, -2.6, () => k.box(.18, .3, 5, { m: 'trim', b: .05 }))
      k.one(() => { for (const z of [-4.4, -4.1, -1.2, -.9]) k.at(W + .12, t - .02, z, () => k.box(.02, .32, .07, { m: 'ink', b: 0 })) })
      for (const [z, m, a] of [[-3.95, 'panel', .02], [-1.55, 'main', -.02]]) k.at(W - .12, t + .12, z, () => {
        k.at(0, 0, 0, () => slab(k, [[-1.26, 0], [1.26, 0], [1.2, .72], [.95, .95], [-.95, .95], [-1.2, .72]], .24, { m, b: .06 }))
        k.bolts([[.12, .2, -.95], [.12, .2, .95], [.12, .68, -.95], [.12, .68, .95]], .09, { dir: 'x', m: 'trim' })
      }, [0, a, -.2])
      // shells ready in the corners
      for (const [x, z] of [[2.75, -4.95], [2.2, -4.95], [2.75, -4.4]]) k.at(x, t + .24, z, () => shell(k, .25, 1.25))
      k.at(2.5, t + .72, -4.7, () => k.box(1.2, .12, 1.2, { m: 'metal', b: .03 }))
      k.at(2.6, t - .55, -5.35, () => k.box(.5, .34, .24, { m: 'glow', b: .05 }))
    })
    k.at(0, t + .5, -5.4, () => k.at(0, 0, 0, () => k.box(3.2, .8, .22, { m: 'main', b: .06 }), [-.12, 0, 0]))
  })
  const tur = rig.node(hull, [0, t + .22, -2.35])
  rig.add('turret', tur, k => {
    k.lathe([[1.95, 0], [1.95, .16], [1.8, .26], [0, .26]], { n: 22, m: 'trim', hi: [1] })
    k.lathe([[1.5, .2], [1.42, .5], [1.05, .95], [.98, 1.5], [0, 1.5]], { n: 16, m: 'panel' })
    k.around(4, () => k.at(0, .24, 1.62, () => k.bolts([[-.3, 0, 0], [.3, 0, 0]], .11)), PI / 4)
    // the cradle: two cheeks with gold caps on the trunnion, the breech behind
    k.mirror(() => {
      k.at(1.12, 0, 0, () => slab(k, [[-1.15, .95], [.45, .95], [.55, 1.5], [.42, 2.75], [.05, 3.02], [-.5, 2.9], [-1.25, 1.6]], .34, { m: 'main', b: .08 }))
      k.at(1.26, 2.5, .02, () => k.lathe([[.42, 0], [.42, .12], [.32, .2], [0, .2]], { axis: 'x', n: 12, m: 'trim', hi: [1] }))
      // the shield: a thick wing, high at the gun and low outside, swept back
      k.at(1.05, 0, 1.02, () => {
        k.at(0, 0, 0, () => front(k, [[0, .5], [1.05, .62], [1.5, 1.1], [1.5, 2.05], [.72, 3.3], [.1, 3.45], [.1, 2.9], [0, 1.6]], .26, { m: 'main', b: .08 }))
        k.at(0, 0, .02, () => front(k, [[1.38, 2.02], [1.52, 2.1], [.76, 3.4], [.08, 3.56], [.08, 3.4], [.68, 3.27]], .32, { m: 'trim', b: .04 }))
        k.bolts([[.24, .8, 0], [1.2, 1.1, 0], [1.22, 1.9, 0], [.3, 3.1, 0]], .1, { dir: 'z', m: 'trim' })
      }, [-.1, .42, 0])
    })
    k.at(1.05, 0, 1.02, () => k.at(.72, 1.72, .03, () => k.at(0, 0, 0, () => k.plate(star(.5), .06, { m: 'trim', b: .02 }), [PI / 2, 0, 0])), [-.1, .42, 0])
    k.at(0, 2.5, -.95, () => { k.box(1.15, 1.15, 1.5, { m: 'frame', b: .12 }); k.at(0, .62, .1, () => k.box(.5, .16, .9, { m: 'metal', b: .04 })); k.at(0, 0, -.8, () => k.lathe([[0, -.22], [.36, -.22], [.42, -.1], [.42, .1]], { axis: 'z', n: 12, m: 'metal' })) })
    // a seat, a hand wheel, and the stand for a part above the breech
    k.at(-1.75, .3, -.85, () => { k.at(0, .3, 0, () => k.lathe([[.14, -.3], [.14, .3]], { n: 8, m: 'metal' })); k.at(0, .66, 0, () => k.box(.8, .18, .8, { m: 'frame' })); k.at(0, 1.1, -.42, () => k.box(.76, .8, .16, { m: 'frame' }), [-.12, 0, 0]) })
    k.at(-1.55, 1.75, -.1, () => { k.lathe([[.36, -.05], [.46, 0], [.36, .05], [.32, 0], [.36, -.05]], { axis: 'x', n: 14, m: 'metal' }); k.box(.3, .1, .8, { m: 'metal', b: 0 }) })
    k.mirror(() => k.at(.86, 0, 0, () => slab(k, [[-1, 1.3], [-.55, 1.6], [-1.15, 3.42], [-1.85, 3.42], [-1.6, 2.5]], .26, { m: 'panel', b: .06 })))
    k.at(0, 3.42, -1.5, () => k.box(2.1, .22, 1.1, { m: 'main', b: .07 })); k.at(0, 3.68, -1.5, () => flange(k, .56))
    k.at(1.62, 2.42, -.3, () => k.box(.9, .24, .5, { m: 'frame' }))
  })
  rig.sockets = {
    main: { node: tur, at: [0, 2.5, .1], scale: .84 }, secondary: { node: tur, at: [2, 2.95, -.2], scale: .5 }, coax: { node: tur, at: [-1.7, 2.95, -.1], scale: .4 }, roof: { node: tur, at: [0, 3.7, -1.5], scale: .75 },
    front: { node: hull, at: [0, t - .5, 6.05] }, rear: { node: hull, at: [0, t - .1, -5.6] }, sides: { node: hull, at: [W + .16, t + .1, -2.4] }, inside: { node: hull, at: [0, t + .28, -4.75], scale: .8 },
  }
  return { tur }
}

bodies['allied open-mount'] = (rig, u) => {
  const d = gear(rig, u, { l: 10.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t, 1]
    k.loft([{ y: .95 + rise, p: rect(2.6, 7.4, .5) }, { y: 1.5 + rise, p: rect(3.6, 9.4, .6) }, { y: t, p: rect(4, 9.8, .4) }], { m: 'frame' })
    // the beak: a long wedge, its chin cut back under it
    const nose = both([[W - .3, -.4], [W, -.05], [W - .15, 1.3], [2.5, 3.1], [1.05, 6.1], [0, 7]]), low = both([[1.8, -.4], [1.9, -.05], [1.9, 1.3], [1.7, 3], [.7, 4.6], [0, 5]]), up = both([[W - .75, -.4], [W - .5, -.1], [W - .7, 1.2], [1.95, 2.7], [.62, 4.7], [0, 5.2]])
    k.loft([{ y: 1.45 + rise, p: low }, { y: t - .22, p: nose }], { m: 'frame' })
    k.loft([{ y: t - .24, p: nose }, { y: t + .04, p: nose }, { y: t + .66, p: up }, { y: t + .74, p: inset(up, .1), hi: true }], { m: 'main' })
    // two lit slots along the wedge, three feather marks on the left
    k.mirror(() => k.at(2.62, t - .1, 3.35, () => slab(k, [[1, -.09], [.8, .12], [-.9, .12], [-.7, -.09]], .16, { m: 'glow', b: 0 }), [0, -.45, 0]))
    onFace(k, part(wall({ y: t + .04, p: nose }, { y: t + .66, p: up }, 3), .06, .5, .1, .9), mid, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(-.3 + i * .36, 0, 0, () => k.plate([[-.1, -.42], [.08, -.42], [.3, .42], [.12, .42]], .05, { m: 'accent', b: 0 })) }))
    // the cabin: an arrow of glass under a flat blue roof that ends in feathers
    const c0 = both([[1.95, -.3], [2.25, .2], [2.05, 1.5], [.7, 3.6], [0, 4.1]]), c1 = both([[1.6, -.5], [1.75, -.2], [1.5, .9], [.5, 1.95], [0, 2.2]]), w0 = { y: t + .6, p: c0 }, w1 = { y: t + 1.5, p: c1 }
    k.loft([w0, w1], { m: 'frame' })
    k.mirror(() => {
      pane(k, part(wall(w0, w1, 2), .03, .98, .16, .94), mid, .05, .1, { m: 'glass', b: .03 }); pane(k, part(wall(w0, w1, 3), .06, .94, .16, .94), mid, .04, .1, { m: 'glass', b: .03 }); pane(k, part(wall(w0, w1, 1), .06, .94, .2, .9), mid, .06, .1, { m: 'glass', b: .03 })
      // mirrors turned into small fins
      k.at(2.3, t + .75, 1.2, () => slab(k, [[.3, 0], [-.1, .62], [-.62, .62], [-.3, 0]], .14, { m: 'main', b: .04 }), [0, .2, -.5])
      // the side blades: they rise to the back and end in three cuts
      k.at(W - .1, t - .1, -2.7, () => {
        slab(k, [[2.5, 0], [1.9, .42], [-1.6, 1.02], [-2.2, 1.02], [-1.9, .72], [-2.6, .72], [-2.3, .4], [-3, .4], [-2.6, 0]], .3, { m: 'main', b: .07 })
        k.at(.12, 0, 0, () => slab(k, [[1.5, .18], [1.2, .36], [-1.3, .74], [-1.7, .74], [-1.2, .18]], .14, { m: 'panel', b: .03 }))
      }, [0, 0, -.12])
    })
    const rf = both([[.34, -1.05], [.62, -.62], [.95, -1.3], [1.3, -.62], [1.55, -.95], [1.82, -.1], [1.56, .95], [.52, 2.05], [0, 2.32]])
    k.at(0, t + 1.44, 0, () => k.loft([{ y: 0, p: inset(rf, .1) }, { y: .12, p: rf }, { y: .26, p: rf }, { y: .34, p: inset(rf, .09), hi: true }], { m: 'main' }))
    // the eye, off centre
    k.at(-1.05, t + 1.72, .55, () => { k.lathe([[.5, 0], [.5, .12], [.42, .18], [0, .18]], { n: 16, m: 'frame' }); k.at(0, .34, 0, () => { k.lathe([[0, -.36], [.3, -.32], [.38, -.1], [.38, .3], [.28, .36]], { axis: 'z', n: 14, m: 'trim', hi: [3] }); k.lathe([[.28, .36], [.28, .26], [0, .26]], { axis: 'z', n: 14, m: 'ink' }); k.lathe([[.15, .26], [.13, .34], [0, .36]], { axis: 'z', n: 10, m: 'glow' }) }) }, [0, .1, 0])
    // the platform: narrow behind the cabin, swept tips behind
    const pl = both([[1.9, -4.9], [2.3, -4.7], [W - .1, -6.1], [W, -4.4], [W, -.5], [W - .5, 0]])
    k.at(0, t - .2, 0, () => k.loft([{ y: 0, p: pl }, { y: .28, p: pl }, { y: .38, p: inset(pl, .1), hi: true }], { m: 'main' }))
    k.at(0, t + .16, 0, () => k.plate(rect(5.4, 4.2, .9).map(([x, z]) => [x, z - 2.6]), .1, { m: 'frame', b: .03 }))
    // power cells across the back, a jet-like cooler under them
    k.at(0, t + .16, -4.62, () => { k.box(3.3, .62, .8, { foot: true, m: 'panel', b: .12 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(-1.2 + i * .6, .62, 0, () => lump(k, .3, .16, .6, 'glow', .9)) }) })
    k.mirror(() => k.at(1.02, t - .75, -4.85, () => { k.lathe([[.42, -.5], [.55, -.44], [.62, .1], [.5, .5]], { axis: 'z', n: 14, m: 'metal', hi: [0] }); k.lathe([[0, -.42], [.42, -.5]], { axis: 'z', n: 14, m: 'ink' }) }))
  })
  const tur = rig.node(hull, [0, t + .24, -2.35])
  rig.add('turret', tur, k => {
    k.lathe([[2.02, 0], [2.02, .14], [1.92, .22], [1.66, .22]], { n: 26, m: 'metal', hi: [1] }); k.lathe([[1.66, .2], [1.66, .3], [1.5, .3]], { n: 26, m: 'trim' })
    k.lathe([[1.5, .26], [1.4, .42], [.98, .56], [.92, 1.5], [0, 1.5]], { n: 20, m: 'frame' })
    k.one(() => ring(6, a => k.at(0, 1, 0, () => k.at(0, 0, .94, () => k.box(.24, .7, .1, { m: 'glow', b: 0 })), [0, a, 0])))
    k.mirror(() => {
      // the fork that holds the gun
      k.at(1.22, 0, 0, () => slab(k, [[-.9, .8], [.3, .8], [.42, 1.6], [.36, 2.62], [.05, 2.95], [-.75, 2.95], [-1.15, 2.4], [-.75, 1.7]], .36, { m: 'main', b: .08 }))
      k.at(1.38, 2.42, 0, () => { k.lathe([[.4, 0], [.4, .1], [.32, .16], [0, .16]], { axis: 'x', n: 16, m: 'metal', hi: [1] }); k.lathe([[.18, .14], [.18, .22], [0, .22]], { axis: 'x', n: 12, m: 'trim' }) })
      // the shield: wings swept back like an arrow, three feathers at the end
      k.at(1.02, 0, 1.2, () => {
        front(k, [[0, .55], [1.3, .7], [2.3, 1.42], [1.8, 1.62], [2.36, 2.12], [1.72, 2.24], [2.2, 2.8], [1, 3.16], [.16, 3.24], [.16, 2.7], [0, 1.5]], .24, { m: 'main', b: .07 })
        k.at(0, 0, .1, () => front(k, [[.2, .85], [1, .95], [1.5, 1.4], [.9, 1.62], [.2, 1.62]], .12, { m: 'panel', b: .03 }))
      }, [-.08, .8, 0])
    })
    k.at(1.02, 0, 1.2, () => k.at(.95, 2.36, .06, () => k.at(0, 0, 0, () => k.lathe([[.34, 0], [.34, .08], [.25, .1], [.25, .02], [0, .02]], { n: 16, m: 'trim' }), [PI / 2, 0, 0])), [-.08, .8, 0])
    // the breech with its cooling slots, and the arch for a part above it
    k.at(0, 2.42, -.95, () => { k.box(1.5, 1.1, 1.7, { m: 'panel', b: .16 }); k.one(() => { for (const x of [-.76, .76]) for (let i = 0; i < 3; i++) k.at(x, 0, -.5 + i * .46, () => k.box(.06, .7, .22, { m: 'ink', b: 0 })) }); k.at(0, 0, -.95, () => k.box(.9, .7, .4, { m: 'metal', b: .1 })) })
    k.mirror(() => k.at(.98, 0, 0, () => slab(k, [[-.3, 2.3], [.1, 2.6], [-.95, 3.5], [-1.85, 3.5], [-1.3, 3.1]], .24, { m: 'main', b: .06 })))
    k.at(0, 3.44, -1.4, () => k.plate(both([[1.12, -.55], [1.12, .3], [.6, .62], [0, .62]]), .2, { m: 'main', b: .06, low: true })); k.at(0, 3.76, -1.4, () => flange(k, .54))
    // the seat of the gunner with a lit screen
    k.at(-1.72, .3, -.9, () => { k.at(0, .3, 0, () => k.box(.3, .6, .3, { m: 'metal' })); k.at(0, .66, .05, () => k.box(.76, .16, .8, { m: 'frame', b: .05 })); k.at(0, 1.12, -.4, () => k.box(.7, .84, .16, { m: 'frame', b: .05 }), [-.2, 0, 0]); k.at(.05, 1.3, .85, () => k.box(.6, .42, .12, { m: 'glow', b: .03 }), [-.4, 0, 0]) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, 2.42, .1], scale: .84 }, secondary: { node: tur, at: [2.05, 2.75, -.5], scale: .5 }, coax: { node: tur, at: [-1.85, 2.75, -.35], scale: .4 }, roof: { node: tur, at: [0, 3.78, -1.4], scale: .75 },
    front: { node: hull, at: [0, t - .55, 6.1] }, rear: { node: hull, at: [0, t - .2, -5.05] }, sides: { node: hull, at: [W + .1, t + .15, -2.3] }, inside: { node: hull, at: [0, t + .8, -4.6], scale: .8 },
  }
  return { tur }
}

bodies['empire open-mount'] = (rig, u) => {
  const d = gear(rig, u, { l: 10.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t, 2.6]
    k.loft([{ y: .95 + rise, p: both([[1.3, -4], [1.5, -2.6], [1.1, 0], [1.5, 2.8], [0, 4.6]]) }, { y: 1.6 + rise, p: both([[1.6, -4.9], [2, -3], [1.6, 0], [2, 2.8], [0, 5.3]]) }, { y: t, p: both([[1.7, -5], [2.1, -3], [1.7, 0], [2.1, 2.8], [0, 5.5]]) }], { m: 'frame' })
    // a hull with a waist: a six-sided cabin floor, a neck, a six-sided platform
    const fl = both([[2.1, -5.7], [W, -2.7], [2.5, -.05], [2.5, .3], [W, 2.6], [1.9, 4.9], [0, 6]])
    k.at(0, t - .2, 0, () => k.loft([{ y: 0, p: inset(fl, .12) }, { y: .12, p: fl }, { y: .34, p: fl }, { y: .44, p: inset(fl, .1), hi: true }], { m: 'frame' }))
    // the cabin
    const h = (a, b = a) => both([[1.45 * a, -2.25 * b], [2.85 * a, -.05], [1.55 * a, 2.1 * b], [0, 2.75 * b]]).map(([x, z]) => [x, z + 2.6]), a0 = { y: t + .22, p: h(1) }, a1 = { y: t + .62, p: h(1.03) }, a2 = { y: t + 1.42, p: h(.8, .74) }
    k.loft([a0, a1], { m: 'frame' }); k.loft([a1, a2], { m: 'main' })
    k.mirror(() => {
      window_(k, part(wall(a1, a2, 2), .08, .88, .3, .84), mid, { d: .11 }); window_(k, part(wall(a1, a2, 1), .14, .86, .3, .84), mid, { d: .11 }); window_(k, part(wall(a1, a2, 0), .24, .8, .34, .8), mid, { d: .11 })
    })
    // the roof: a purple hexagon with upturned corners, petals of cream on it, one red flower
    const r0 = h(.98, .92), r1 = h(1.14, 1.08)
    k.loft([{ y: t + 1.36, p: h(.76, .7) }, { y: t + 1.6, p: r1 }, { y: t + 1.72, p: r1 }, { y: t + 1.74, p: h(1, .94), hi: true }, { y: t + 1.96, p: h(.46, .42) }], { m: 'frame' })
    for (const [a, l, w] of [[0, 2.6, .74], [1.12, 2.5, .8], [-1.12, 2.5, .8], [2.3, 2.3, .74], [-2.3, 2.3, .74]]) k.at(0, t + 1.98, 2.5, () => leaf(k, q => [.2 - .26 * sin(q * 1.9) + .5 * q * q * q, .5 + q * l], plump(w), { th: .16, camber: .08, v: .12 }), [0, a, 0])
    k.at(0, t + 1.98, 2.5, () => { k.lathe([[.74, 0], [.74, .1], [.64, .18], [0, .18]], { n: 6, from: 0, m: 'frame' }); ring(5, a => k.at(0, .18, 0, () => k.plate(petal(.44, .52, .24).map(([x, z]) => [x, z + .06]), .08, { m: 'trim', b: .02 }), [0, a, 0])) })
    // the bonnet: a long petal that curls up at its tip, two shorter ones beside it
    k.mirror(() => k.at(1.3, t + .16, 4, () => leaf(k, q => [.34 - .5 * q * q + .2 * q, q * 2], plump(.68), { m: 'panel', th: .16, camber: .12 }), [0, .42, 0]))
    k.at(0, t + .3, 4.6, () => leaf(k, q => [.44 - 1.3 * q * q + .92 * q * q * q, q * 2.3], plump(.92), { th: .18, camber: .2, v: .2 }))
    k.mirror(() => {
      // petals over the front wheels and hanging from the platform
      k.at(2.75, t + .36, 2.5, () => leaf(k, q => [.06 + .1 * q - .56 * q * q, q * 1.75], plump(.92), { th: .17, camber: .1, v: .18 }), [0, 1.3, 0])
      for (const [z, a] of [[-3.85, 2.05], [-1.35, 1.15]]) { const x = 2.75; k.at(x, t + .2, z, () => { k.at(0, -.02, 0, () => leaf(k, q => [.08 - .6 * q * q, q * 1.9], plump(1.1), { m: 'panel', th: .14, camber: .1, v: .16, vein: false })); leaf(k, q => [.22 - .6 * q * q, q * 1.66], plump(.84), { th: .15, camber: .1, v: .18 }) }, [0, a, 0]) }
      // lamps like slanted eyes
      k.at(1.45, t - .28, 5.22, () => { slab(k, [[-.6, .22], [.5, -.02], [.62, -.24], [-.5, -.12]], .3, { m: 'glow', b: .03 }) }, [0, -1.02, 0])
      // sashes on the waist
      k.at(2.42, t + .3, .12, () => k.box(.5, .5, .7, { m: 'trim', b: .12 }))
    })
    k.at(0, t + .1, -5.1, () => leaf(k, q => [.14 - .7 * q * q, q * 1.5], plump(1.15), { th: .16, camber: .14 }), [0, PI, 0])
    k.at(0, t + .22, -2.7, () => k.plate(oval(2.7, 2.6, 6, PI / 6 * 0), .1, { m: 'panel', b: .04 }))
  })
  const tur = rig.node(hull, [0, t + .32, -2.6])
  rig.add('turret', tur, k => {
    k.lathe([[1.9, 0], [1.9, .16], [1.76, .26], [0, .26]], { n: 6, from: 0, m: 'frame', hi: [1] })
    k.lathe([[1.2, .2], [.95, .5], [.72, .95], [.8, 1.5], [0, 1.5]], { n: 10, m: 'main' }); k.at(0, .86, 0, () => k.lathe([[.76, 0], [.9, .06], [.9, .2], [.76, .26]], { n: 10, m: 'trim' }))
    ring(5, a => k.at(0, .24, 0, () => leaf(k, q => [.5 - .9 * q + .72 * q * q, .72 + q * .98], plump(.5), { m: 'panel', th: .12, camber: .1, v: .18, n: 4 }), [0, a, 0]))
    k.mirror(() => {
      k.at(1.16, 0, 0, () => slab(k, [[-.55, 1.1], [.4, 1.1], [.85, 1.9], [.5, 2.72], [0, 2.95], [-.7, 2.72], [-.95, 1.9]], .32, { m: 'frame', b: .08 }))
      k.at(1.3, 2.4, 0, () => { k.lathe([[.42, 0], [.42, .1], [.32, .18], [0, .18]], { axis: 'x', n: 6, m: 'main', hi: [1] }); k.lathe([[.18, .16], [.14, .3], [0, .3]], { axis: 'x', n: 5, m: 'trim' }) })
      k.at(.7, 1.25, -.05, () => k.box(1.3, .4, .8, { m: 'frame', b: .1 }))
      // the shield: tall petals that overlap like a fan and bend back
      for (const [a, l, w, x, z, m] of [[0, 2.2, .7, 2.02, .2, 'panel'], [0, 2.9, .8, 1.5, .72, 'main']]) k.at(x, .55, z, () => k.at(0, 0, 0, () => leaf(k, q => [q * l, .5 * q * q * q - .22 * sin(q * PI)], plump(w), { m, th: .16, camber: -.14, v: .14 }), [0, 0, x > 2 ? -.34 : -.1]), [0, PI + .42 + a, 0])
      k.at(1.3, .62, .5, () => k.box(1.5, .34, .4, { m: 'frame', b: .08 }), [0, .42, 0])
    })
    k.at(0, 2.4, -.95, () => { k.lathe([[0, -.95], [.42, -.9], [.72, -.5], [.72, .3], [.5, .6], [0, .6]], { axis: 'z', n: 6, m: 'frame', hi: [1] }); k.at(0, 0, -.55, () => k.lathe([[.68, -.12], [.8, -.06], [.8, .1], [.68, .16]], { axis: 'z', n: 6, m: 'trim' })) })
    // the crest: two blades with the stand for a part between them
    k.mirror(() => k.at(.72, 0, 0, () => slab(k, [[-.55, 2.5], [-.1, 2.85], [-.95, 3.5], [-1.7, 4.9], [-1.62, 3.7], [-1.5, 2.9]], .2, { m: 'main', b: .05 }), [0, 0, -.12]))
    k.at(0, 3.24, -1.2, () => k.lathe([[.5, -.35], [.86, -.05], [.86, .08], [.76, .16], [0, .16]], { n: 6, from: 0, m: 'frame', hi: [2] })); k.at(0, 3.5, -1.2, () => flange(k, .5))
  })
  rig.sockets = {
    main: { node: tur, at: [0, 2.4, .1], scale: .84 }, secondary: { node: tur, at: [2.15, 2.9, -.45], scale: .5 }, coax: { node: tur, at: [-1.95, 2.9, -.3], scale: .4 }, roof: { node: tur, at: [0, 3.52, -1.2], scale: .75 },
    front: { node: hull, at: [0, t - .6, 5.6] }, rear: { node: hull, at: [0, t - .1, -5.3] }, sides: { node: hull, at: [W + .1, t - .1, -.6] }, inside: { node: hull, at: [0, t + .28, -4.5], scale: .75 },
  }
  return { tur }
}

// ------------------------------------------------------------------ the launcher
/** A push rod between two points: a thick sleeve, a thin bright rod, a collar. */
const ram = (k, a, b, r = .24) => { const m = a.map((x, i) => x + (b[i] - x) * .58), n = a.map((x, i) => x + (b[i] - x) * .64); k.tube([a, m], r, { m: 'frame', n: 10 }); k.tube([m, n], r * 1.25, { m: 'trim', n: 10 }); k.tube([n, b], r * .6, { m: 'metal', n: 8 }) }
/** How far the weapon looks up. */
const TILT = -.36
/** A point of the tilted cradle, in the frame of the turntable: the trunnion is at y, z. */
const tilted = (y, z, [a, b, c]) => [a, y + b * cos(TILT) - c * sin(TILT), z + b * sin(TILT) + c * cos(TILT)]

bodies['soviet launcher-rack'] = (rig, u) => {
  const d = gear(rig, u, { half: 3.3, tw: 1.55, l: 11.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t, 2]
    k.loft([{ y: .9 + rise, p: rect(3.2, 8.6, .4) }, { y: 1.5 + rise, p: rect(4.2, 10.4, .5) }, { y: t, p: rect(4.4, 11, .3) }], { m: 'frame' })
    // the engine sits low between two cabins: its nose is all grille
    const n0 = both([[1.5, 3], [1.5, 5.2], [.9, 5.8], [0, 6]]), n1 = both([[1.9, 3], [1.9, 5.5], [1.1, 6.35], [0, 6.6]]), r1 = { y: 1.7 + rise, p: n1 }, r2 = { y: t + .1, p: n1 }
    k.loft([{ y: 1.05 + rise, p: n0 }, r1, r2, { y: t + .55, p: both([[1.5, 3], [1.5, 5], [.85, 5.7], [0, 5.9]]) }, { y: t + .64, p: both([[1.4, 3], [1.4, 4.9], [.8, 5.6], [0, 5.8]]), hi: true }], { m: 'main' })
    k.mirror(() => { slats(k, part(wall(r1, r2, 2), .08, .94, .14, .86), mid, 4); k.at(1.55, 1.5 + rise, 5.9, () => hook(k), [0, .5, 0]) })
    k.at(0, t + .62, 4.2, () => k.grille(1.7, 1.8, 6, { rim: 'panel' }))
    // the deck: one long slab with a gold rim
    const dk = both([[W - .3, -6], [W, -5.6], [W, 4.1], [W - .5, 5.4], [2, 6.1], [1.7, 6.1]])
    k.at(0, t - .16, 0, () => k.loft([{ y: 0, p: dk }, { y: .34, p: dk }, { y: .44, p: inset(dk, .1), hi: true }], { m: 'main' }))
    k.mirror(side => {
      k.at(W + .02, t, -.6, () => k.box(.2, .3, 9.4, { m: 'trim', b: .06 }))
      k.one(() => { for (const z of [-4.9, -4.6, -.2, .1, 3.2, 3.5]) k.at(W + .13, t, z, () => k.box(.02, .32, .07, { m: 'ink', b: 0 })) })
      // a cabin on each side, cast in one piece
      k.at(2.52, t + .26, 3.75, () => {
        const c0 = [[-1.15, -1.9], [1.1, -1.9], [1.45, -1.5], [1.45, .9], [.75, 1.9], [-.8, 2.1], [-1.15, 1.75]], c1 = c0.map(([x, z]) => [x * .8 - .08, z * .74 - .32]), m = [0, .8, 0]
        const w1 = { y: .72, p: c0 }, w2 = { y: 1.66, p: c1 }
        k.loft([{ y: 0, p: c0 }, w1, w2, { y: 1.8, p: inset(c1, .14), hi: true }], { m: 'main' })
        k.at(0, .62, 0, () => k.loft([{ y: 0, p: inset(c0, -.07) }, { y: .18, p: inset(c0, -.07) }], { m: 'trim' }))
        window_(k, part(wall(w1, w2, 4), .08, .92, .3, .86), m); window_(k, part(wall(w1, w2, 3), .1, .88, .3, .86), m); window_(k, part(wall(w1, w2, 2), .3, .86, .32, .84), m); window_(k, part(wall(w1, w2, 2), .02, .2, .4, .74), m, { d: .08 })
        k.at(-.05, .3, 2.12, () => { k.lathe([[.36, -.2], [.42, .1], [.42, .2], [.32, .2]], { axis: 'z', n: 12, m: 'frame', hi: [1] }); k.lathe([[.32, .16], [.2, .26], [0, .28]], { axis: 'z', n: 12, m: 'glow' }) }, [0, .12, 0])
        k.bolts([[1.46, .3, -1.2], [1.46, .3, -.9], [1.46, .3, -.6], [1.46, .3, -.3]], .1, { dir: 'x', m: 'trim' })
        if (side > 0) k.at(-.05, 1.78, -.4, () => { k.lathe([[.62, 0], [.62, .14], [.52, .22], [0, .24]], { n: 14, m: 'panel', hi: [1] }); k.at(0, .28, 0, () => k.box(.46, .1, .14, { m: 'metal', b: .03 })) })
        else k.at(-.1, 1.8, -.35, () => { k.plate(star(.74), .1, { m: 'trim', b: .03 }); k.at(0, .1, 0, () => k.plate(star(.46), .03, { m: 'main', b: 0 })) })
      })
      // stacks in pairs behind the cabins
      for (const x of [2.1, 2.95]) k.at(x, t + .24, 1.35, () => { k.lathe([[.28, 0], [.28, 1.3], [.36, 1.4], [.36, 1.95], [.25, 1.95]], { m: 'metal', n: 12, hi: [3] }); k.lathe([[.25, 1.95], [.25, 1.6], [0, 1.6]], { m: 'ink', n: 12 }) })
      // jacks at the back, folded up (the hover has its fans there), and lamps
      if (u.base !== 'hover') k.at(3.3, rise, -6.05, () => {
        k.lathe([[.62, .75], [.62, .92], [.4, 1.04], [.22, 1.04], [.22, 1.6]], { n: 12, m: 'metal', hi: [1] }); k.lathe([[0, 1.5], [.36, 1.5], [.36, t - rise + .7], [.28, t - rise + .8], [0, t - rise + .8]], { n: 12, m: 'panel', hi: [2] }); k.at(0, t - rise + .2, 0, () => k.lathe([[.36, 0], [.44, 0], [.44, .2], [.36, .2]], { n: 12, m: 'trim' })); k.at(0, t - rise - .3, .3, () => k.box(.9, .7, .5, { m: 'frame' }))
      })
      k.at(2.1, t - .6, -5.62, () => k.box(.5, .34, .24, { m: 'glow', b: .05 }))
    })
    k.strokes(t + .3, [[3.5, -4.9, .6, .5], [3.55, -5.2, .4, .5], [-3.5, -4.7, .5, -.5], [-3.5, .5, .4, -.6]])
  })
  const tur = rig.node(hull, [0, t + .26, -2.5]), ty = 2.35, tz = -.95
  rig.add('turret', tur, k => {
    k.lathe([[2.75, 0], [2.75, .22], [2.58, .34], [0, .34]], { n: 26, m: 'trim', hi: [1] }); k.lathe([[2.35, .3], [2.2, .62], [2.05, .7], [0, .7]], { n: 22, m: 'panel', hi: [1] })
    k.around(4, () => k.at(0, .32, 2.46, () => k.bolts([[-.34, 0, 0], [.34, 0, 0]], .12)), PI / 4)
    k.mirror(() => {
      // two thick cheeks
      k.at(1.72, 0, 0, () => { slab(k, [[-1.9, .5], [1.35, .5], [1.2, 1.2], [.1, 2.7], [-.5, 3], [-1.35, 3], [-1.85, 2.5]], .42, { m: 'main', b: .1 }); k.at(.2, 0, 0, () => slab(k, [[-1.5, .8], [.8, .8], [.55, 1.25], [-1.5, 1.25]], .14, { m: 'panel', b: .04 })) })
      k.at(1.9, ty, tz, () => { k.lathe([[.52, 0], [.52, .16], [.4, .26], [0, .26]], { axis: 'x', n: 14, m: 'trim', hi: [1] }); k.lathe([[.2, .24], [.2, .34], [0, .34]], { axis: 'x', n: 6, m: 'metal' }) })
      k.bolts([[1.94, 2.6, -.2], [1.94, 1.6, .7], [1.94, 1.6, -1.5], [1.94, 2.75, -1.3]], .11, { dir: 'x', m: 'trim' })
      ram(k, [1.02, .6, 1.5], tilted(ty, tz, [1.02, -.95, 2.9]), .26)
    })
    // the cradle, tilted with the weapon
    k.at(0, ty, tz, () => {
      k.mirror(() => { k.at(1.32, -.35, 1.35, () => { k.box(.34, .8, 5.1, { m: 'panel', b: .08 }); k.one(() => { for (const z of [-1.3, -.2, .9]) k.at(.17, 0, z, () => k.box(.05, .36, .7, { m: 'ink', b: 0 })) }) }) })
      for (const z of [-.9, 1.5, 3.2]) k.at(0, -.98, z, () => k.box(2.95, .34, .6, { m: 'frame', b: .08 }))
      k.at(0, 0, 4.1, () => front(k, [[-1.62, .35], [-1.62, -1.02], [-1.3, -1.32], [1.3, -1.32], [1.62, -1.02], [1.62, .35], [1.24, .35], [1.24, -.7], [1, -.94], [-1, -.94], [-1.24, -.7], [-1.24, .35]], .44, { m: 'trim', b: .07 }))
      k.at(0, -.1, -1.35, () => k.box(2.3, 1.5, .9, { m: 'frame', b: .16 }))
      k.at(0, -.1, -1.85, () => slats(k, [[-.8, -.5, 0], [.8, -.5, 0], [.8, .5, 0], [-.8, .5, 0]], [0, 0, 1], 5))
    }, [TILT, 0, 0])
    // the aimer's booth
    k.at(-2.3, .34, .95, () => { const a = rect(1.05, 1.3, .2), b = rect(.86, .95, .18).map(([x, z]) => [x, z - .12]), w = { y: .75, p: a }, v = { y: 1.5, p: b }; k.loft([{ y: 0, p: a }, w, v, { y: 1.6, p: inset(b, .1), hi: true }], { m: 'main' }); for (const j of [4, 6]) window_(k, part(wall(w, v, j), .06, .94, .2, .9), [0, .8, 0], { d: .09 }) })
    k.at(2, 3.02, tz - .1, () => { k.box(1, .22, 1.1, { m: 'main', b: .06 }); k.at(0, .26, 0, () => flange(k, .44)) }); k.at(-2, 3.02, tz - .1, () => { k.box(1, .22, 1.1, { m: 'main', b: .06 }); k.at(0, .26, 0, () => flange(k, .44)) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, ty, tz], rot: [TILT, 0, 0], scale: .92 }, secondary: { node: tur, at: [2.1, 3.75, tz], scale: .5 }, coax: { node: tur, at: [-2.3, 1.7, 1.75], scale: .4 }, roof: { node: tur, at: [-2, 3.3, tz - .1], scale: .7 },
    front: { node: hull, at: [0, t - .5, 6.65] }, rear: { node: hull, at: [0, t - .1, -6.05] }, sides: { node: hull, at: [W + .16, t - .1, -1.8] }, inside: { node: hull, at: [0, t + .84, 4.1], scale: .7 },
  }
  return { tur }
}

bodies['allied launcher-rack'] = (rig, u) => {
  const d = gear(rig, u, { half: 3.3, tw: 1.55, l: 11.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t, 2]
    k.loft([{ y: 1 + rise, p: rect(3, 8.4, .6) }, { y: 1.6 + rise, p: rect(4.2, 10.4, .7) }, { y: t, p: rect(4.4, 10.8, .4) }], { m: 'frame' })
    const nose = both([[W - .3, .6], [W, 1], [W - .1, 2.6], [2.8, 4.6], [1.5, 6.6], [0, 7.2]]), low = both([[1.9, .6], [2, 1], [2, 2.6], [1.8, 4], [1, 5], [0, 5.3]]), up = both([[W - .8, .6], [W - .55, .9], [W - .75, 2.4], [2.2, 4.1], [1, 5.6], [0, 6]])
    k.loft([{ y: 1.5 + rise, p: low }, { y: t - .22, p: nose }], { m: 'frame' })
    k.loft([{ y: t - .24, p: nose }, { y: t + .06, p: nose }, { y: t + .72, p: up }, { y: t + .8, p: inset(up, .1), hi: true }], { m: 'main' })
    // the cabin: two long dark-rimmed eyes of glass on both sides of a spine
    const c0 = both([[2.95, .7], [3.2, 1.1], [2.85, 2.7], [1.35, 4.9], [0, 5.3]]), c1 = both([[2.4, .3], [2.6, .6], [2.2, 1.7], [1, 3], [0, 3.2]]), w0 = { y: t + .7, p: c0 }, w1 = { y: t + 1.85, p: c1 }
    k.loft([w0, w1], { m: 'frame' })
    const rf = both([[.8, -.3], [1.25, .3], [1.7, -.5], [2.1, .25], [2.5, -.15], [2.72, .7], [2.28, 1.8], [1.02, 3.1], [0, 3.3]])
    k.at(0, t + 1.78, 0, () => k.loft([{ y: 0, p: inset(rf, .08) }, { y: .12, p: rf }, { y: .28, p: rf }, { y: .37, p: inset(rf, .1), hi: true }], { m: 'main' }))
    slab(k, [[5.75, t + .7], [5.2, t + .98], [3.2, t + 2.18], [2.4, t + 2.34], [-.1, t + 2.34], [-.6, t + 2.1], [-.3, t + .6]], .95, { m: 'main', b: .1 })
    k.one(() => { for (let i = 0; i < 3; i++) k.at(0, t + 2.34, .4 + i * .55, () => k.plate([[-.3, -.1], [0, .1], [.3, -.1], [.3, .1], [0, .3], [-.3, .1]], .03, { m: 'accent', b: 0 })) })
    k.mirror(() => {
      pane(k, part(wall(w0, w1, 3), .2, 1, .14, .92), mid, .04, .1, { m: 'glass', b: .03 }); pane(k, part(wall(w0, w1, 2), .02, .97, .14, .92), mid, .05, .1, { m: 'glass', b: .03 }); pane(k, part(wall(w0, w1, 1), .1, .94, .2, .88), mid, .06, .1, { m: 'glass', b: .03 })
      k.at(2.95, t - .06, 4.45, () => slab(k, [[1.1, -.1], [.88, .14], [-1, .14], [-.76, -.1]], .16, { m: 'glow', b: 0 }), [0, -.6, 0])
      // intakes behind the cabin
      k.at(2.7, t + .3, .1, () => { k.loft([{ y: 0, p: [[-.7, -1.4], [.9, -1.6], [1, .5], [-.7, .6]] }, { y: .75, p: [[-.6, -1.3], [.6, -1.6], [.75, .2], [-.6, .4]] }, { y: .84, p: [[-.5, -1.2], [.5, -1.45], [.64, .1], [-.5, .28]], hi: true }], { m: 'main' }) })
      // the long side blades, cut in three at the back
      k.at(W - .06, t - .16, -3, () => {
        slab(k, [[3.6, 0], [3.1, .5], [-1.9, .74], [-2.6, .74], [-2.3, .48], [-3, .48], [-2.7, .24], [-3.4, .24], [-3.1, 0]], .3, { m: 'main', b: .07 })
        k.one(() => { for (let i = 0; i < 3; i++) k.at(.16, .3, 1.9 - i * .5, () => slab(k, [[.24, .14], [.02, .14], [-.18, -.14], [.04, -.14]], .06, { m: 'accent', b: 0 })) })
      })
      // the folded legs: they swing out when it fires
      if (u.base !== 'hover') k.at(3.05, t - .1, -5.9, () => { slab(k, [[.6, -.3], [.6, .5], [-.4, .7], [-.95, .2], [-.95, -1.5], [-.5, -1.5], [-.3, -.4]], .55, { m: 'panel', b: .1 }); k.at(0, -1.62, -.72, () => k.lathe([[.6, -.12], [.6, .04], [.4, .16], [0, .16]], { n: 16, m: 'metal', hi: [1] })) }, [0, .16, 0])
      k.at(1.02, t - .85, -5.35, () => { k.lathe([[.46, -.5], [.6, -.44], [.68, .1], [.55, .5]], { axis: 'z', n: 14, m: 'metal', hi: [0] }); k.lathe([[0, -.4], [.46, -.5]], { axis: 'z', n: 14, m: 'ink' }) })
    })
    // the eye on the left of the roof
    k.at(-1.65, t + 2.1, 1.1, () => { k.lathe([[.52, 0], [.52, .12], [.42, .18], [0, .18]], { n: 16, m: 'frame' }); k.at(0, .4, 0, () => { k.lathe([[0, -.42], [.34, -.38], [.44, -.1], [.44, .34], [.32, .42]], { axis: 'z', n: 14, m: 'trim', hi: [3] }); k.lathe([[.32, .42], [.32, .3], [0, .3]], { axis: 'z', n: 14, m: 'ink' }); k.lathe([[.18, .3], [.15, .4], [0, .42]], { axis: 'z', n: 10, m: 'glow' }) }) }, [0, .12, 0])
    const pl = both([[2.1, -5.4], [2.5, -5.2], [W - .1, -6.5], [W, -4.8], [W, .2], [W - .5, .7]])
    k.at(0, t - .2, 0, () => k.loft([{ y: 0, p: pl }, { y: .3, p: pl }, { y: .4, p: inset(pl, .1), hi: true }], { m: 'main' }))
  })
  const tur = rig.node(hull, [0, t + .2, -2.45]), ty = 2.4, tz = -.95
  rig.add('turret', tur, k => {
    k.lathe([[2.8, 0], [2.8, .16], [2.68, .26], [2.4, .26]], { n: 30, m: 'metal', hi: [1] }); k.lathe([[2.4, .22], [2.4, .34], [2.2, .34]], { n: 30, m: 'trim' }); k.lathe([[2.2, .3], [2.1, .56], [0, .56]], { n: 26, m: 'frame' })
    k.mirror(() => {
      // two swept fins hold the cradle, feathers at their back
      k.at(1.76, 0, 0, () => { slab(k, [[1.7, .4], [1.45, .9], [-.1, 2.7], [-.75, 3.05], [-2.4, 3.7], [-2, 3.1], [-2.75, 3.05], [-2.25, 2.45], [-2.85, 2.3], [-2.1, 1.4], [-2.1, .4]], .4, { m: 'main', b: .09 }); k.at(.18, 0, 0, () => slab(k, [[1.1, .7], [.05, 1.9], [-1.6, 1.9], [-1.6, .7]], .12, { m: 'panel', b: .04 })) })
      k.at(1.92, ty, tz, () => { k.lathe([[.5, 0], [.5, .1], [.4, .18], [0, .18]], { axis: 'x', n: 18, m: 'metal', hi: [1] }); k.lathe([[.24, .16], [.24, .26], [0, .26]], { axis: 'x', n: 14, m: 'trim' }) })
      ram(k, [1, .5, 1.55], tilted(ty, tz, [1, -.9, 2.9]), .22)
      // cells with a lit ring, two on each side
      for (const z of [-.5, .55]) k.at(2.32, .5, z, () => { k.lathe([[.36, 0], [.36, .5], [.3, .56], [.3, .72], [.36, .78], [.36, 1.1], [.26, 1.2], [0, 1.2]], { n: 14, m: 'metal', hi: [6] }); k.lathe([[.31, .54], [.34, .58], [.34, .72], [.31, .76]], { n: 14, m: 'glow' }) })
    })
    k.at(0, ty, tz, () => {
      k.mirror(() => k.at(1.34, -.3, 0, () => { slab(k, [[4.6, -.35], [4.2, .12], [3.6, .35], [-1.2, .35], [-1.2, -.35]], .32, { m: 'panel', b: .07 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(.17, 0, .7 + i * .8, () => slab(k, [[.34, .12], [-.1, .12], [-.34, -.12], [.1, -.12]], .05, { m: 'glow', b: 0 })) }) }))
      for (const [z, w] of [[-.8, .7], [1.2, .5], [3.2, .8]]) k.at(0, -.88, z, () => k.box(2.9, .34, w, { m: 'frame', b: .08 }))
      k.at(0, -.05, -1.35, () => { k.box(2.2, 1.4, .9, { m: 'main', b: .2 }); k.at(0, 0, -.5, () => k.lathe([[.5, -.16], [.6, -.1], [.6, .1]], { axis: 'z', n: 16, m: 'metal', hi: [0] })); k.at(0, 0, -.5, () => k.lathe([[0, -.1], [.5, -.16]], { axis: 'z', n: 16, m: 'glow' })) })
    }, [TILT, 0, 0])
    for (const x of [2, -2]) k.at(x, 3.1, tz - .2, () => { k.plate(oval(.56, .7, 14), .2, { m: 'main', b: .06, low: true }); k.at(0, .3, 0, () => flange(k, .42)) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, ty, tz], rot: [TILT, 0, 0], scale: .92 }, secondary: { node: tur, at: [2.1, 3.85, tz], scale: .5 }, coax: { node: tur, at: [-2.35, 2.2, .3], scale: .4 }, roof: { node: tur, at: [-2, 3.42, tz - .2], scale: .7 },
    front: { node: hull, at: [0, t - .55, 6.5] }, rear: { node: hull, at: [0, t - .2, -5.5] }, sides: { node: hull, at: [W + .14, t, -1.6] }, inside: { node: hull, at: [0, t + 2.36, 1.2], scale: .6 },
  }
  return { tur }
}

bodies['empire launcher-rack'] = (rig, u) => {
  const d = gear(rig, u, { half: 3.3, tw: 1.55, l: 11.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const cz = 3.35, mid = [0, t + .8, cz]
    k.loft([{ y: .95 + rise, p: both([[1.4, -4.6], [1.7, -2.8], [1.2, .6], [1.6, 3.6], [0, 5.3]]) }, { y: 1.6 + rise, p: both([[1.8, -5.5], [2.2, -3], [1.8, .6], [2.1, 3.6], [0, 6]]) }, { y: t, p: both([[1.9, -5.6], [2.3, -3], [1.9, .6], [2.3, 3.6], [0, 6.2]]) }], { m: 'frame' })
    const fl = both([[2.2, -6.2], [W, -2.7], [2.8, .7], [2.8, 1.1], [W, 3.35], [2, 5.7], [0, 6.7]])
    k.at(0, t - .2, 0, () => k.loft([{ y: 0, p: inset(fl, .12) }, { y: .12, p: fl }, { y: .36, p: fl }, { y: .46, p: inset(fl, .1), hi: true }], { m: 'frame' }))
    // a cabin with two roofs
    const h = (a, b = a) => both([[1.6 * a, -2.2 * b], [3 * a, 0], [1.7 * a, 2.2 * b], [0, 2.8 * b]]).map(([x, z]) => [x, z + cz]), a1 = { y: t + .55, p: h(1.02) }, a2 = { y: t + 1.4, p: h(.8, .76) }
    k.loft([{ y: t + .24, p: h(1) }, a1], { m: 'frame' }); k.loft([a1, a2], { m: 'main' })
    k.mirror(() => { window_(k, part(wall(a1, a2, 2), .06, .9, .3, .86), mid, { d: .11 }); window_(k, part(wall(a1, a2, 1), .14, .86, .3, .86), mid, { d: .11 }); window_(k, part(wall(a1, a2, 0), .24, .8, .34, .8), mid, { d: .11 }) })
    const roof = (y, s, tip) => k.loft([{ y, p: h(s * .7, s * .66) }, { y: y + .22, p: h(s, s * .96) }, { y: y + .34, p: h(s, s * .96) }, { y: y + .36, p: h(s * .88, s * .84), hi: true }, { y: y + .56, p: h(s * .42, s * .4) }], { m: 'frame' })
    roof(t + 1.34, 1.14)
    for (const [a, l, w] of [[0, 2.3, .72], [1.12, 2.4, .8], [-1.12, 2.4, .8], [2.3, 2.2, .74], [-2.3, 2.2, .74]]) k.at(0, t + 1.92, cz, () => leaf(k, q => [.12 - .16 * sin(q * 1.9) + .5 * q * q * q, .9 + q * l], plump(w * 1.12), { th: .16, camber: .08, v: .12 }), [0, a, 0])
    const b1 = { y: t + 1.84, p: h(.42) }, b2 = { y: t + 2.36, p: h(.36) }
    k.loft([b1, b2], { m: 'panel' }); k.mirror(() => { window_(k, part(wall(b1, b2, 2), .1, .9, .3, .86), mid, { d: .07 }); window_(k, part(wall(b1, b2, 1), .1, .9, .3, .86), mid, { d: .07 }) })
    roof(t + 2.26, .54)
    k.at(0, t + 2.82, cz, () => { k.lathe([[.7, -.04], [.7, .06], [.62, .12], [0, .12]], { n: 6, from: 0, m: 'main' }); ring(5, a => k.at(0, .12, 0, () => k.plate(petal(.46, .54, .24).map(([x, z]) => [x, z + .06]), .09, { m: 'trim', b: .02 }), [0, a, 0])) })
    // front petals and lamps
    k.at(0, t + .3, 5.1, () => leaf(k, q => [.4 - 1.3 * q * q + .92 * q * q * q, q * 2.3], plump(1), { th: .18, camber: .2, v: .2 }))
    k.mirror(() => {
      k.at(1.45, t + .16, 4.7, () => leaf(k, q => [.3 - .5 * q * q + .2 * q, q * 1.9], plump(.7), { m: 'panel', th: .16, camber: .12 }), [0, .5, 0])
      k.at(1.6, t - .3, 5.86, () => slab(k, [[-.62, .24], [.52, -.02], [.66, -.26], [-.5, -.14]], .3, { m: 'glow', b: .03 }), [0, -1.1, 0])
      k.at(2.9, t + .36, 3.4, () => leaf(k, q => [.06 + .1 * q - .56 * q * q, q * 1.85], plump(1), { th: .17, camber: .1, v: .18 }), [0, 1.35, 0])
      k.at(2.72, t + .32, .9, () => k.box(.5, .5, .8, { m: 'trim', b: .12 }))
      // folded legs of dark lacquer with a foot
      if (u.base !== 'hover') k.at(3.2, t - .15, -5.3, () => { slab(k, [[.5, -.2], [.5, .45], [-.3, .6], [-.8, .2], [-.95, -1.5], [-.6, -1.5], [-.3, -.3]], .5, { m: 'panel', b: .1 }); k.at(0, -1.6, -.76, () => k.lathe([[.62, -.12], [.62, .04], [.36, .2], [0, .2]], { n: 5, m: 'metal', hi: [1] })) }, [0, -.5, 0])
    })
    k.at(0, t + .1, -5.6, () => leaf(k, q => [.14 - .7 * q * q, q * 1.4], plump(1.2), { th: .16, camber: .14 }), [0, PI, 0])
  })
  const tur = rig.node(hull, [0, t + .26, -2.55]), ty = 2.4, tz = -.95
  rig.add('turret', tur, k => {
    // the turntable is an open flower
    ring(5, a => k.at(0, .24, 0, () => leaf(k, q => [.34 + .06 * q + .74 * q * q * q, 1.4 + q * 2.05], plump(1.06), { th: .16, camber: .12, v: .14 }), [0, a, 0]))
    k.lathe([[2.05, 0], [2.05, .42], [1.9, .54], [0, .54]], { n: 10, from: 0, m: 'frame', hi: [1] })
    k.mirror(() => {
      k.at(1.68, 0, 0, () => slab(k, [[-1.5, .5], [1.1, .5], [.35, 1.5], [.2, 2.5], [-.4, 2.95], [-1.4, 2.95], [-1.9, 2.4], [-1.25, 1.5]], .36, { m: 'frame', b: .09 }))
      k.at(1.84, ty, tz, () => { k.lathe([[.5, 0], [.5, .12], [.38, .2], [0, .2]], { axis: 'x', n: 6, m: 'main', hi: [1] }); k.lathe([[.22, .18], [.16, .34], [0, .34]], { axis: 'x', n: 5, m: 'trim' }) })
      ram(k, [.95, .5, 1.3], tilted(ty, tz, [.95, -.9, 2.8]), .2)
      // petals that hold the weapon, and a tall one behind
      k.at(0, ty, tz, () => {
        k.at(1.36, -.42, 1.5, () => slab(k, [[2.6, -.1], [1.9, .3], [-2.6, .3], [-2.6, -.36], [1.9, -.36]], .26, { m: 'frame', b: .07 }))
        for (const [z, l] of [[1.9, 1.5]]) k.at(1.5, -.75, z, () => leaf(k, q => [q * l, .16 * sin(q * PI) - .34 * q * q], plump(.78), { th: .14, camber: .12, v: .16 }), [0, PI / 2, 0])
      }, [TILT, 0, 0])
      k.at(1.3, 0, 0, () => slab(k, [[-1.5, 2.6], [-1.05, 2.9], [-1.9, 3.7], [-2.9, 5.1], [-2.75, 3.9], [-2.5, 3]], .22, { m: 'main', b: .06 }), [0, 0, -.2])
    })
    k.at(0, ty, tz, () => { for (const z of [-.8, 1.3, 3.1]) k.at(0, -.88, z, () => k.box(2.8, .32, .6, { m: 'panel', b: .08 })); k.at(0, -.05, -.9, () => { k.lathe([[0, -1.1], [.6, -1.05], [1.02, -.55], [1.02, .1], [.8, .3], [0, .3]], { axis: 'z', n: 6, m: 'frame', hi: [1] }); k.at(0, 0, -.5, () => k.lathe([[.98, -.12], [1.1, -.06], [1.1, .1], [.98, .16]], { axis: 'z', n: 6, m: 'trim' })) }) }, [TILT, 0, 0])
    for (const x of [1.95, -1.95]) k.at(x, 2.98, tz + .1, () => { k.lathe([[.4, -.2], [.62, 0], [.62, .1], [.54, .16], [0, .16]], { n: 6, from: 0, m: 'frame', hi: [2] }); k.at(0, .24, 0, () => flange(k, .4)) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, ty, tz], rot: [TILT, 0, 0], scale: .92 }, secondary: { node: tur, at: [2.05, 3.75, tz + .1], scale: .5 }, coax: { node: tur, at: [-2.35, 2.35, .1], scale: .4 }, roof: { node: tur, at: [-1.95, 3.24, tz + .1], scale: .65 },
    front: { node: hull, at: [0, t - .6, 6.2] }, rear: { node: hull, at: [0, t - .1, -5.9] }, sides: { node: hull, at: [W - .1, t - .1, -.2] }, inside: { node: hull, at: [0, t + 2.95, 3.35], scale: .5 },
  }
  return { tur }
}

// ------------------------------------------------------------------ the troop box
bodies['soviet box-carrier'] = (rig, u) => {
  const d = gear(rig, u, { half: 3.3, tw: 1.55, l: 11.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t + .8, -1]
    k.loft([{ y: .9 + rise, p: rect(3.2, 8.6, .4) }, { y: 1.5 + rise, p: rect(4.2, 10.6, .5) }, { y: t, p: rect(4.4, 11.2, .3) }], { m: 'frame' })
    // the shoulder with its gold rim
    const sh = both([[W - .3, -6], [W, -5.6], [W, 2.4], [W - .5, 3.8], [2.4, 5.9], [0, 6.5]])
    k.at(0, t - .16, 0, () => k.loft([{ y: 0, p: sh }, { y: .34, p: sh }, { y: .43, p: inset(sh, .1), hi: true }], { m: 'main' }))
    k.mirror(() => { k.at(W + .02, t, -1.6, () => k.box(.2, .3, 7.6, { m: 'trim', b: .06 })); k.one(() => { for (const z of [-4.9, -4.6, -1.5, -1.2, 1.6, 1.9]) k.at(W + .13, t, z, () => k.box(.02, .32, .07, { m: 'ink', b: 0 })) }) })
    // the box: tall sloped walls, a wedge in front
    const p0 = both([[3.35, -5.6], [3.6, -5.3], [3.6, 2], [3.15, 3.2], [1.9, 5.1], [0, 5.7]]), p1 = both([[2.6, -4.8], [2.8, -4.55], [2.8, .7], [2.4, 1.4], [1.3, 2.3], [0, 2.65]]), w0 = { y: t + .22, p: p0 }, w1 = { y: t + 2.45, p: p1 }
    k.loft([w0, w1, { y: t + 2.58, p: inset(p1, .13), hi: true }], { m: 'main' })
    const roof = t + 2.58, back = [w0.p.at(-1), w0.p[0], w1.p[0], w1.p.at(-1)].map(([x, z], i) => [x, i < 2 ? w0.y : w1.y, z])
    k.mirror(side => {
      // three slabs that overlap, a firing port in each
      for (const [a, b, m, h] of [[.03, .345, 'main', .2], [.33, .655, 'panel', .3], [.64, .97, 'main', .2]]) onFace(k, part(wall(w0, w1, 1), a, b, .07, .93), mid, p => {
        k.plate(p, h, { m, b: .07 }); const q = inset(p, .24)
        k.bolts(q.map(([x, z]) => [x, h - .02, z]), .11, { m: 'trim' })
        k.at(0, h - .02, .3, () => { k.lathe([[.5, 0], [.5, .1], [.4, .18], [.3, .18]], { n: 14, m: 'trim', hi: [1] }); k.lathe([[.3, .18], [.3, .06], [0, .06]], { n: 14, m: 'ink' }); k.lathe([[.17, .04], [.17, .36], [0, .36]], { n: 8, m: 'metal' }) })
      })
      // the driver's windows under visors, lamps on the shoulder
      window_(k, part(wall(w0, w1, 4), .12, .72, .52, .84), mid); window_(k, part(wall(w0, w1, 3), .14, .7, .52, .82), mid)
      onFace(k, part(wall(w0, w1, 4), .06, .78, .86, .96), mid, p => k.at(0, .1, .02, () => k.box(1.55, .13, .62, { m: 'panel', b: .04 }), [-.5, 0, 0]))
      // spare links on the wedge
      onFace(k, part(wall(w0, w1, 4), .1, .84, .13, .37), mid, p => { const w = p[0][0] - p[1][0]; k.one(() => { for (const i of [-1, 0, 1]) k.at(i * w / 3, .08, 0, () => { k.box(Math.abs(w) / 3 - .06, .18, .8, { m: 'rubber', b: .04 }); k.at(0, .12, 0, () => k.box(Math.abs(w) / 3 - .16, .12, .28, { m: 'metal', b: .03 })) }) }) })
      k.at(2.5, t + .26, 4.85, () => lamp(k, .4), [0, .3, 0])
      k.at(1.25, t - .28, 6.15, () => hook(k), [0, .24, 0])
      // stacks on the back corners, a rail along the roof
      k.at(2.35, roof - .35, -4.1, () => { k.lathe([[.34, 0], [.34, .7], [.44, .78], [.44, 1.25], [.31, 1.25]], { m: 'metal', n: 12, hi: [3] }); k.lathe([[.31, 1.25], [.31, .95], [0, .95]], { m: 'ink', n: 12 }) }, [-.35, 0, 0])
      // roof hatches, one of them ajar
      k.at(.95, roof, -3.2, () => { k.at(-.85, .04, 0, () => k.at(.85, 0, 0, () => k.plate(rect(1.5, 2.2, .2), .18, { m: side > 0 ? 'main' : 'panel', b: .06 })), [0, 0, side > 0 ? .32 : 0]); k.at(-.82, .08, 0, () => k.box(.2, .2, 1.8, { m: 'metal', b: .05 })); k.at(.3, side > 0 ? .5 : .24, 0, () => k.box(.14, .12, .6, { m: 'trim', b: .03 })) })
      k.tube([[W - .35, t + .3, 2.3], [W - .22, t + .36, 1.4], [W - .22, t + .36, -3.6], [W - .4, t + .3, -5.2]], .1, { m: 'metal' })
      // rams of the ramp
      k.at(0, 0, 0, () => ram(k, [2.9, t + .5, -5.75], [2.3, t + 2.2, -5.25], .2))
      k.at(3.35, t + .5, -5.72, () => k.box(.44, .44, .3, { m: 'glow', b: .06 }))
    })
    // the ramp: a ribbed slab in a dark frame, two hinges under it
    onFace(k, part(back, .16, .84, .02, .93), mid, p => {
      k.plate(p, .16, { m: 'frame', b: .05 }); k.at(0, .14, 0, () => k.plate(inset(p, .2), .26, { m: 'panel', b: .1 }))
      k.one(() => { for (const x of [-1.35, 0, 1.35]) k.at(x * .9, .42, 0, () => k.box(.26, .16, 1.5, { m: 'main', b: .05 })) })
      k.bolts([[-2, .4, -.6], [2, .4, -.6], [-1.7, .4, .62], [1.7, .4, .62]], .12, { m: 'trim' })
    })
    k.mirror(() => k.at(1.5, t + .3, -5.85, () => k.lathe([[0, -.55], [.24, -.55], [.24, .55], [0, .55]], { axis: 'x', n: 10, m: 'trim' })))
    k.strokes(roof, [[2.2, -.4, .6, .4], [2.3, -.8, .4, .4], [-2.2, -.6, .5, -.4], [-1.9, 1.1, .4, -.7]])
  })
  const tur = rig.node(hull, [0, t + 2.56, -.35])
  rig.add('turret', tur, k => {
    k.lathe([[1.75, 0], [1.75, .14], [1.62, .22], [1.4, .22]], { n: 22, m: 'trim', hi: [1] })
    const p = both([[.95, -1.65], [1.45, -1.25], [1.66, -.5], [1.62, .35], [1.3, 1.1], [.75, 1.5], [0, 1.6]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
    k.loft([{ y: .16, p: s(.9) }, { y: .42, p: s(1) }, { y: .86, p: s(.94, -.02) }, { y: 1.2, p: s(.76, -.08) }, { y: 1.28, p: s(.68, -.1), hi: true }], { soft: true, m: 'main' })
    k.at(.5, 1.28, -.3, () => { k.lathe([[.52, 0], [.52, .16], [.44, .24], [0, .26]], { n: 12, m: 'panel', hi: [1] }); k.at(0, .3, 0, () => k.box(.4, .1, .12, { m: 'metal', b: .03 })) })
    k.at(-.55, 1.28, .05, () => k.plate(star(.46), .08, { m: 'trim', b: .02 }))
    k.at(0, .66, -1.72, () => { k.box(1.7, .6, .6, { m: 'panel', b: .09 }); k.mirror(() => k.at(.5, .05, -.32, () => k.box(.16, .22, .08, { m: 'trim', b: .02 }))) })
    k.mirror(() => k.bolts([[1.02, 1.1, .5], [1.1, 1.1, .26], [1.16, 1.1, .02], [1.18, 1.1, -.22]], .08, { m: 'trim' }))
  })
  rig.sockets = {
    main: { node: tur, at: [0, .72, 1.3], scale: .68 }, secondary: { node: tur, at: [1.55, 1.05, -.2], scale: .42 }, coax: { node: tur, at: [-1.05, .7, 1.1], scale: .32 }, roof: { node: tur, at: [0, 1.32, -.75], scale: .6 },
    front: { node: hull, at: [0, t - .45, 6.35] }, rear: { node: hull, at: [0, t + 1, -5.95] }, sides: { node: hull, at: [W + .1, t + .5, -1.6] }, inside: { node: hull, at: [0, t + 2.62, -3.3], scale: .85 },
  }
  return { tur }
}

bodies['allied box-carrier'] = (rig, u) => {
  const d = gear(rig, u, { half: 3.3, tw: 1.55, l: 11.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t + .8, -1]
    k.loft([{ y: 1 + rise, p: rect(3, 8.4, .6) }, { y: 1.6 + rise, p: rect(4.2, 10.4, .7) }, { y: t, p: rect(4.4, 11, .4) }], { m: 'frame' })
    const n0 = both([[2, -5], [2, 1], [1.8, 3.4], [1, 5], [0, 5.3]]), a = both([[3.2, -5.7], [W - .1, -5.3], [W, 1], [2.9, 3.8], [1.3, 6.5], [0, 7.1]]), b = both([[3.3, -6.1], [W + .1, -5.6], [W + .1, .7], [2.85, 3.2], [1.1, 5.2], [0, 5.7]]), c = both([[2.4, -5.5], [2.75, -5.1], [2.75, -.4], [2.1, 1], [.7, 2.2], [0, 2.5]])
    const wa = { y: t - .2, p: a }, wb = { y: t + .75, p: b }, wc = { y: t + 2.45, p: c }
    k.loft([{ y: 1.55 + rise, p: scaled(both([[2, -4.8], [2.1, -4.4], [2.1, .8], [1.9, 3], [1, 4.8], [0, 5.2]]), 1) }, { y: t - .18, p: a }], { m: 'frame' })
    k.loft([wa, wb, wc, { y: t + 2.56, p: inset(c, .13), hi: true }], { m: 'main' })
    const roof = t + 2.56, back = [c.at(-1), c[0]]
    k.mirror(() => {
      // a dark plate on the wall that ends in three feather cuts; three lit ports, slanted
      onFace(k, wall(wb, wc, 1), mid, p => {
        const z = p.map(q => q[0]), y = p.map(q => q[1]), l = Math.min(...z), r = Math.max(...z), lo = Math.min(...y), hi = Math.max(...y), h = hi - lo
        k.plate([[r - .5, lo + .22], [r - 1.1, hi - .2], [l + .5, hi - .2], [l + .9, hi - .2 - h * .22], [l + .3, hi - .2 - h * .22], [l + .7, hi - .2 - h * .44], [l + .1, hi - .2 - h * .44], [l + .55, lo + .22]], .18, { m: 'panel', b: .05 })
        for (let i = 0; i < 3; i++) k.at((l + r) / 2 + 1.35 - i * 1.3, .16, .12, () => { k.plate([[-.5, -.3], [.24, -.3], [.52, .3], [-.22, .3]], .14, { m: 'metal', b: .04 }); k.at(0, .13, 0, () => k.plate([[-.32, -.17], [.16, -.17], [.32, .17], [-.16, .17]], .04, { m: 'glow', b: 0 })) })
      })
      onFace(k, part(wall(wa, wb, 1), .5, .94, .3, .7), mid, p => k.one(() => { for (let i = 0; i < 3; i++) k.at(1.1 - i * .5, 0, 0, () => k.plate([[-.22, -.2], [.02, -.2], [.22, .2], [-.02, .2]], .05, { m: 'accent', b: 0 })) }))
      // the visor: a band of glass around the wedge
      for (const [j, u0, u1] of [[3, .02, .97], [4, .03, .94], [2, .3, .97]]) pane(k, part(wall(wb, wc, j), u0, u1, .5, .86), mid, -.05, .08, { m: 'frame', b: .03 }), pane(k, part(wall(wb, wc, j), u0, u1, .5, .86), mid, .07, .13, { m: 'glass', b: .02 })
      k.at(2.32, t + .28, 5.05, () => slab(k, [[1.05, -.12], [.8, .16], [-1, .16], [-.74, -.12]], .2, { m: 'glow', b: 0 }), [0, -.53, 0])
      // fins on the back corners: swept, cut in steps
      k.at(2.5, roof - .5, -4.4, () => slab(k, [[1.9, .1], [.4, .75], [-1.3, 1.9], [-2, 1.9], [-1.65, 1.4], [-2.25, 1.4], [-1.8, .9], [-2.3, .9], [-1.5, .1]], .3, { m: 'main', b: .08 }), [0, 0, -.3])
      // jets of the engine low at the back
      k.at(3, t + .2, -5.95, () => { k.lathe([[.4, -.42], [.52, -.36], [.58, .1], [.5, .4]], { axis: 'z', n: 14, m: 'metal', hi: [0] }); k.lathe([[0, -.3], [.4, -.42]], { axis: 'z', n: 14, m: 'ink' }) })
      // roof doors with a cut corner
      k.at(.92, roof, -3.75, () => { k.plate([[-.78, -1], [.4, -1], [.78, -.5], [.78, .8], [-.78, .8]], .16, { m: 'panel', b: .05 }); k.at(.2, .18, .4, () => k.box(.7, .1, .16, { m: 'metal', b: .03 })) })
    })
    // the ramp: a flush door with a lit frame
    const br = [[-3.3, wb.y, -6.1], [3.3, wb.y, -6.1], [2.4, wc.y, -5.5], [-2.4, wc.y, -5.5]], lowr = [[-3.2, wa.y, -5.7], [3.2, wa.y, -5.7], [3.3, wb.y, -6.1], [-3.3, wb.y, -6.1]]
    onFace(k, part(br, .17, .83, .03, .9), mid, p => { k.plate(p, .1, { m: 'frame', b: .03 }); k.at(0, .08, 0, () => k.plate(inset(p, .12), .06, { m: 'glow', b: 0 })); k.at(0, .1, 0, () => k.plate(inset(p, .22), .2, { m: 'main', b: .08 })); k.at(0, .3, -.1, () => k.plate([[-1.2, -.5], [1.2, -.5], [.9, .3], [.3, .3], [0, .02], [-.3, .3], [-.9, .3]], .1, { m: 'panel', b: .03 })) })
    onFace(k, part(lowr, .2, .8, .12, .9), mid, p => { k.plate(p, .22, { m: 'panel', b: .06 }); k.one(() => { for (const x of [-1.2, 1.2]) k.at(x, .2, 0, () => k.box(.5, .2, .4, { m: 'metal', b: .04 })) }) })
    // the eye, low on the left of the nose
    k.at(-1.55, t + 1.42, 3.45, () => { k.lathe([[0, -.6], [.44, -.5], [.52, -.1], [.52, .3], [.4, .4]], { axis: 'z', n: 16, m: 'trim', hi: [3] }); k.lathe([[.4, .4], [.4, .26], [0, .26]], { axis: 'z', n: 16, m: 'ink' }); k.lathe([[.22, .26], [.18, .38], [0, .4]], { axis: 'z', n: 12, m: 'glow' }) }, [0, -.2, 0])
  })
  const tur = rig.node(hull, [0, t + 2.54, -1.1])
  rig.add('turret', tur, k => {
    k.lathe([[1.8, 0], [1.8, .12], [1.7, .2], [1.5, .2]], { n: 26, m: 'metal', hi: [1] }); k.lathe([[1.5, .18], [1.5, .3], [1.3, .3]], { n: 26, m: 'trim' })
    k.lathe([[1.42, .26], [1.5, .5], [1.4, .95], [1.05, 1.16], [.96, 1.2], [0, 1.2]], { n: 22, m: 'main', hi: [3] })
    // wedge cheeks around the round body, feathers behind
    k.mirror(() => k.at(.72, .3, 0, () => k.loft([{ y: 0, p: [[-.2, 1.9], [.5, 1.3], [1.15, -.2], [.9, -1], [1.15, -1.6], [.6, -1.35], [.4, -1.9], [.1, -1], [-.2, .4]] }, { y: .5, p: [[-.2, 1.7], [.42, 1.15], [1, -.24], [.76, -1], [1, -1.7], [.5, -1.4], [.28, -2], [.06, -1], [-.2, .4]] }, { y: .6, p: [[-.16, 1.55], [.34, 1.05], [.88, -.24], [.68, -1], [.88, -1.55], [.46, -1.3], [.28, -1.8], [.08, -1], [-.16, .44]], hi: true }], { m: 'main' })))
    k.at(-.5, 1.18, -.15, () => { k.lathe([[.5, 0], [.5, .12], [.42, .2], [0, .2]], { n: 18, m: 'panel', hi: [1] }) })
    k.at(.62, 1.16, .35, () => { k.box(.5, .5, .7, { foot: true, m: 'frame', b: .08 }); k.at(0, .26, .34, () => k.box(.34, .28, .08, { m: 'glow', b: .02 })) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .72, 1.3], scale: .68 }, secondary: { node: tur, at: [1.6, 1.1, -.4], scale: .42 }, coax: { node: tur, at: [-1.05, .75, 1.35], scale: .32 }, roof: { node: tur, at: [0, 1.24, -.7], scale: .6 },
    front: { node: hull, at: [0, t - .5, 6.5] }, rear: { node: hull, at: [0, t + .9, -6.3] }, sides: { node: hull, at: [W + .2, t + .5, -1.9] }, inside: { node: hull, at: [0, t + 2.6, -3.8], scale: .85 },
  }
  return { tur }
}

bodies['empire box-carrier'] = (rig, u) => {
  const d = gear(rig, u, { half: 3.3, tw: 1.55, l: 11.4 }), t = d.top, rise = lift(t), W = d.out, hull = rig.node(null)
  rig.add('body', hull, k => {
    const mid = [0, t + 1, -.6]
    k.loft([{ y: .95 + rise, p: both([[1.4, -4.6], [1.7, -2.8], [1.4, 0], [1.6, 3], [0, 5]]) }, { y: 1.6 + rise, p: both([[1.8, -5.5], [2.2, -3], [1.9, 0], [2.1, 3], [0, 5.8]]) }, { y: t, p: both([[1.9, -5.6], [2.3, -3], [2, 0], [2.3, 3], [0, 6]]) }], { m: 'frame' })
    const fl = both([[2.4, -6.1], [W, -3.9], [W - .45, -.7], [W, 2.4], [2, 5.4], [0, 6.5]])
    k.at(0, t - .2, 0, () => k.loft([{ y: 0, p: inset(fl, .12) }, { y: .12, p: fl }, { y: .4, p: fl }, { y: .5, p: inset(fl, .1), hi: true }], { m: 'frame' }))
    const p0 = both([[2.2, -5.6], [3.6, -3.7], [3.2, -.7], [3.6, 2.2], [1.8, 4.7], [0, 5.6]]), p1 = both([[1.7, -4.7], [2.7, -3.2], [2.45, -.7], [2.7, 1.3], [1.35, 2.8], [0, 3.4]]), w0 = { y: t + .28, p: p0 }, w1 = { y: t + 2.2, p: p1 }
    k.loft([w0, w1], { m: 'main' })
    // the roof: eaves that turn up
    const q = (a, b = a, dz = -.7) => p1.map(([x, z]) => [x * a, (z - dz) * b + dz])
    k.loft([{ y: t + 2.1, p: q(.98) }, { y: t + 2.34, p: q(1.2, 1.14) }, { y: t + 2.48, p: q(1.22, 1.16) }, { y: t + 2.52, p: q(1.08, 1.04), hi: true }, { y: t + 2.68, p: q(.7, .74) }], { m: 'frame' })
    const roof = t + 2.68
    k.mirror(() => {
      // walls of hanging petals in two layers: dark ones below, cream ones over them
      const hang = (h, out) => v => [.1 - h * v, .06 + .74 * v + out * v * v * v]
      for (const z of [-2.35, .85]) k.at(2.72, t + 2.12, z, () => leaf(k, hang(2.05, .3), plump(.82), { m: 'panel', th: .14, camber: .06 }), [0, PI / 2, 0])
      for (const [z, a] of [[-3.35, .22], [-.75, 0], [1.75, -.3]]) k.at(2.82, t + 2.2, z, () => { leaf(k, hang(2.15, .42), plump(1.02), { th: .18, camber: .1, v: .14 }); k.at(0, -.7, .34, () => { k.lathe([[.34, -.1], [.34, .1], [.26, .18], [0, .18]], { axis: 'z', n: 6, m: 'frame', hi: [1] }); k.lathe([[.2, .16], [.2, .22], [0, .22]], { axis: 'z', n: 6, m: 'glow' }) }, [-.36, 0, 0]) }, [0, PI / 2 + a, 0])
      // windows in the front, slanted lamps, a petal over the wheel
      window_(k, part(wall(w0, w1, 4), .1, .88, .5, .84), mid, { d: .12 }); window_(k, part(wall(w0, w1, 3), .3, .92, .5, .84), mid, { d: .12 })
      k.at(1.75, t - .3, 5.55, () => slab(k, [[-.62, .24], [.52, -.02], [.66, -.26], [-.5, -.14]], .3, { m: 'glow', b: .03 }), [0, -1.05, 0])
      k.at(2.35, t + .3, 4, () => leaf(k, v => [.24 - .62 * v * v + .1 * v, v * 2], plump(1), { th: .16, camber: .16, v: .16 }), [0, .85, 0])
      // roof petals to the back, the crest
      k.at(.3, roof + .02, -2.9, () => leaf(k, v => [.12 - .2 * v + .36 * v * v * v, .2 + v * 2.6], plump(.72), { th: .15, camber: .08 }), [0, PI - .62, 0])
      k.at(1.7, 0, 0, () => slab(k, [[-3.1, t + 2.3], [-2.2, t + 2.62], [-3.5, t + 3.4], [-5.2, t + 4.7], [-4.8, t + 3.5], [-4.4, t + 2.6]], .24, { m: 'main', b: .06 }), [0, 0, -.12])
    })
    k.at(0, t + .36, 5.1, () => leaf(k, v => [.42 - 1.25 * v * v + .9 * v * v * v, v * 2.2], plump(1.02), { th: .18, camber: .2, v: .2 }))
    // the ramp is one big petal with a purple rim
    const br = [[-2.2, w0.y, -5.6], [2.2, w0.y, -5.6], [1.7, w1.y, -4.7], [-1.7, w1.y, -4.7]]
    onFace(k, part(br, .04, .96, 0, .96), mid, p => {
      k.plate(p, .12, { m: 'frame', b: .04 }); const f = petal(3.1, 2, .16).map(([x, z]) => [x, z - .98])
      k.at(0, .1, 0, () => k.plate(f, .16, { m: 'panel', b: .05 })); k.at(0, .24, 0, () => k.plate(inset(f, .2), .14, { m: 'main', b: .05 }))
      k.at(0, .36, 0, () => ring(5, a => k.at(0, 0, 0, () => k.plate(petal(.36, .42, .24).map(([x, z]) => [x, z + .05]), .08, { m: 'trim', b: .02 }), [0, a, 0])))
    })
    k.mirror(() => k.at(1.2, t + .34, -5.75, () => k.lathe([[0, -.5], [.24, -.5], [.24, .5], [0, .5]], { axis: 'x', n: 6, m: 'trim' })))
  })
  const tur = rig.node(hull, [0, t + 2.66, -.3])
  rig.add('turret', tur, k => {
    const h = a => oval(1.75 * a, 1.75 * a, 6)
    k.loft([{ y: 0, p: h(1) }, { y: .16, p: h(1) }, { y: .24, p: h(.92), hi: true }], { m: 'trim' })
    k.loft([{ y: .2, p: h(.74) }, { y: .5, p: h(.9) }, { y: .92, p: h(.8) }], { m: 'main' })
    k.loft([{ y: .88, p: h(.8) }, { y: 1.06, p: h(1.12) }, { y: 1.16, p: h(1.12) }, { y: 1.19, p: h(.98), hi: true }, { y: 1.34, p: h(.4) }], { m: 'frame' })
    ring(5, a => k.at(0, 1.3, 0, () => leaf(k, v => [.12 - .2 * sin(v * 1.9) + .4 * v * v * v, .3 + v * 1.55], plump(.5), { th: .13, camber: .06, v: .14, n: 4 }), [0, a, 0]), PI / 5)
    k.at(0, 1.36, 0, () => { k.lathe([[.46, 0], [.46, .1], [.38, .16], [0, .16]], { n: 6, from: 0, m: 'frame' }); ring(5, a => k.at(0, .15, 0, () => k.plate(petal(.28, .34, .24).map(([x, z]) => [x, z + .04]), .07, { m: 'trim', b: .02 }), [0, a, 0])) })
    k.mirror(() => k.at(.78, .56, 1.1, () => k.at(0, 0, 0, () => k.box(.4, .6, .9, { m: 'frame', b: .1 }))))
  })
  rig.sockets = {
    main: { node: tur, at: [0, .62, 1.35], scale: .66 }, secondary: { node: tur, at: [1.75, .95, .2], scale: .42 }, coax: { node: tur, at: [-1.2, .66, 1.3], scale: .32 }, roof: { node: tur, at: [0, 1.52, -.3], scale: .6 },
    front: { node: hull, at: [0, t - .55, 6.05] }, rear: { node: hull, at: [0, t + .9, -5.6] }, sides: { node: hull, at: [W + .1, t - .05, -.8] }, inside: { node: hull, at: [0, t + 2.7, -3], scale: .8 },
  }
  return { tur }
}
