// Gear: what hangs at the running gear, legs, mirrors, covers, arms, rails and what trails behind.
// Each builder is (k, o) => {}. o.id says which of the generator's parts it is: one drawing serves several.
// On the sides +Z points outwards and +X runs along the hull. On the roof and inside +Z is forward. At the rear +Z is back.
import { rect, both } from './shape.js'
import { loop } from './rig.js'

export const parts = {}

const PI = Math.PI, sin = Math.sin, cos = Math.cos
const side3 = f => (f === 'allied' || f === 'empire' ? f : 'soviet')
/** The one of three that belongs to the side. */
const pick = (f, red, blue, empire) => (f === 'allied' ? blue : f === 'empire' ? empire : red)
const boltOf = f => pick(f, 'trim', 'metal', 'metal')

// ---------------------------------------------------------------- shapes
/** An outline of [x, y] corners, standing, h thick towards +Z. */
const wall = (k, p, h, o) => k.at(0, 0, 0, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [PI / 2, 0, 0])
/** A side view of [z, y] corners, w wide around x = 0. */
const slice = (k, p, w, o) => k.at(-w / 2, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), w, { low: true, ...o }), [0, 0, -PI / 2])
/** Runs fn in a frame whose +Z goes from a to b. fn gets the distance. */
const span = (k, a, b, fn) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); if (l > 1e-4) k.at(a[0], a[1], a[2], () => fn(l), [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), 0]) }
/** A round bar, or a flat beam w wide and h high, from a to b. */
const bar = (k, a, b, r, o) => span(k, a, b, l => k.rod(r, l, o))
const beam = (k, a, b, w, h, o = {}) => span(k, a, b, l => k.at(0, 0, l / 2, () => k.box(w, h, l, o)))
/** A drum with its axle along x. */
const drum = (k, [x, y, z], r, w, o = {}) => k.at(x, y, z, () => { const c = Math.min(.08, r * .2, w * .2); k.lathe([[0, -w / 2], [r - c, -w / 2], [r, -w / 2 + c], [r, w / 2 - c], [r - c, w / 2], [0, w / 2]], { axis: 'x', n: 12, hi: [1, 3], ...o }) })
/** A ball around 0, 0, 0. */
const ball = (k, r, o = {}) => k.lathe(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI; return [sin(a) * r, -cos(a) * r] }), { soft: true, n: 12, ...o })
/** A ram: a thick sleeve with a collar and a bright rod, from a to b. */
const ram = (k, a, b, r, f, m = 'frame') => span(k, a, b, l => {
  const n = pick(f, 12, 4, 6), from = f === 'allied' ? PI / 4 : undefined, s = f === 'allied' ? 1.25 : 1
  k.lathe([[0, 0], [r * s * .8, 0], [r * s, .08], [r * s, l * .55], [0, l * .55]], { axis: 'z', n, from, m, hi: [1] })
  k.lathe([[r * .6, l * .5], [r * .6, l - .05], [0, l - .05]], { axis: 'z', n: 8, m: 'metal' })
  k.lathe([[r * s * 1.22, l * .46], [r * s * 1.22, l * .56], [r * .6, l * .57]], { axis: 'z', n, from, m: 'trim' })
})
/** A coil spring from a to b. */
const spring = (k, a, b, R, r, turns, o = {}) => span(k, a, b, l => { const n = Math.round(turns * 9); k.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = t * turns * PI * 2; return [cos(q) * R, sin(q) * R, t * l] }), r, { n: 6, step: 1, ...o }) })
/** A chain along points: flat links, every other one turned a quarter. */
const chain = (k, pts, s, o = {}) => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])), all = len.reduce((a, b) => a + b, 0), n = Math.max(1, Math.round(all / (s * .78)))
  for (let j = 0; j < n; j++) {
    let d = (j + .5) * all / n, i = 0
    while (i < len.length - 1 && d > len[i]) d -= len[i++]
    const a = pts[i], b = pts[i + 1], t = len[i] ? d / len[i] : 0, p = a.map((x, q) => x + (b[q] - x) * t)
    const dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...dir)
    k.at(p[0], p[1], p[2], () => k.at(0, 0, 0, () => k.one(() => {
      for (const u of [-.27, .27]) k.at(u * s, 0, 0, () => k.box(s * .24, s * .24, s, { m: 'metal', b: .03, ...o }))
      for (const v of [-.4, .4]) k.at(0, 0, v * s, () => k.box(s * .5, s * .24, s * .22, { m: 'metal', b: .03, ...o }))
    }), [0, 0, j % 2 ? PI / 2 : 0]), [-Math.asin(dir[1] / l), Math.atan2(dir[0], dir[2]), 0])
  }
}
/** A long hexagon, its points to the left and right. */
const hex = (w, l, c = Math.min(w, l) * .3) => [[w / 2, 0], [w / 2 - c, l / 2], [-w / 2 + c, l / 2], [-w / 2, 0], [-w / 2 + c, -l / 2], [w / 2 - c, -l / 2]]
/** A petal that starts at 0, 0 and points to +z (or up, in a wall), with a notch in its tip. */
const petal = (w, l) => both([[w * .26, 0], [w * .47, l * .32], [w * .5, l * .62], [w * .3, l], [0, l * .8]])
/** The flower with five petals, lying on y = 0. */
const flower = (k, r, m = 'trim', h = .1) => { k.around(5, () => k.at(0, 0, r * .14, () => k.plate(petal(r * .86, r * .86), h, { m, b: .03 }))); k.lathe([[r * .22, 0], [r * .22, h * 1.2], [0, h * 1.7]], { m: 'accent', n: 5 }) }
/** The same flower standing up and looking to +Z. */
const bloom = (k, r, m = 'trim', h = .1) => k.at(0, 0, 0, () => flower(k, r, m, h), [PI / 2, 0, 0])

// ---------------------------------------------------------------- where the bodies hold things
// For each hull, by plan and side: the side mount (out beyond the running gear, above the shoulder, z),
// the rear mount (above the shoulder, z), and the track (half, length, width). Gear must reach the ground.
const HULL = {
  'hull-turret': { soviet: [.2, -.2, -.6, .1, -5.9, 3.3, 11.4, 1.55], allied: [.2, -.2, -.6, .2, -5.7, 3.2, 11.2, 1.4], empire: [.2, -.2, 0, .1, -5.6, 3.2, 10.8, 1.35] },
  casemate: { soviet: [.4, -.2, -.6, .2, -6.2, 3.3, 11.4, 1.75], allied: [.25, -.2, -.4, -.9, -5.9, 3.25, 11.6, 1.5], empire: [.3, -.3, 0, -.5, -5.6, 3.25, 11, 1.45] },
  'open-mount': { soviet: [.16, .1, -2.4, -.1, -5.6, 3, 11, 1.5], allied: [.1, .15, -2.3, -.2, -5.05, 3, 11, 1.5], empire: [.1, -.1, -.6, -.1, -5.3, 3, 11, 1.5] },
  'launcher-rack': { soviet: [.16, -.1, -1.8, -.1, -6.05, 3.3, 11.4, 1.55], allied: [.14, 0, -1.6, -.2, -5.5, 3.3, 11.4, 1.55], empire: [-.1, -.1, -.2, -.1, -5.9, 3.3, 11.4, 1.55] },
  'box-carrier': { soviet: [.1, .5, -1.6, 1, -5.95, 3.3, 11.4, 1.55], allied: [.2, .5, -1.9, .9, -6.3, 3.3, 11.4, 1.55], empire: [.1, -.05, -.8, .9, -5.6, 3.3, 11.4, 1.55] },
  'multi-turret': { soviet: [.3, -.2, 0, .4, -7.7, 3.6, 15.2, 1.7], allied: [.2, -.25, .75, .1, -7.7, 3.55, 15, 1.4], empire: [.25, -.3, 0, -.3, -7.3, 3.5, 15, 1.35] },
}
/** The hull a vehicle part sits on: shoulders, the side mount [x, y, z] and the rear mount [y, z], all in units of the world. */
function hullOf(o) {
  const f = side3(o.side), [dx, up, z, rup, rz, half, l, tw] = (HULL[o.plan] ?? HULL['hull-turret'])[f], base = o.base ?? 'tracks'
  const top = base === 'wheels' ? pick(f, 3.1, 3.34, 3.34) : base === 'hover' ? 2.75 : base === 'legs-multi' ? 4.5 : base === 'legs-biped' ? 7 : pick(f, 3.04, 2.92, 2.92)
  const W = base === 'hover' ? 3.55 : half + tw / 2
  return { f, base, top, W, half, tw, l: o.plan === 'open-mount' && base === 'wheels' ? 10.4 : l, x: W + dx, y: top + up, z, rearY: top + rup, rearZ: rz }
}
// Where gear of the running gear hangs on a walker: [x, y, z, size]
const WALK = {
  'humanoid-mech': { soviet: [2.33, 6.13, -.6, .42], allied: [2.1, 6.38, -.3, .372], empire: [2.23, 5.83, -.6, .372] },
  'chicken-walker': { soviet: [2.75, 6.43, -.6, .45], allied: [2.15, 6.53, -.6, .396], empire: [2.15, 6.43, -.7, .372] },
  'spider-frame': { soviet: [3.02, 2.13, -.9, .372], allied: [2.88, 1.98, -.7, .33], empire: [2.61, 2.33, -.9, .312] },
  beast: { soviet: [1.97, 2.83, -1.53, .357], allied: [1.48, 3.9, -1.64, .34], empire: [1.43, 3.64, -1.51, .34] },
}
// The saucer hovers high: its side mount and running gear mount [x, y, z, size], its rear mount [y, size]
const DISC = {
  soviet: { sides: [4.45, 5.67, 0, .62], drive: [2.95, 4.57, -1.5, .31], rear: [5.76, .6] },
  allied: { sides: [4.45, 5.47, 0, .6], drive: [2.95, 4.37, -1.5, .3], rear: [5.56, .56] },
  empire: { sides: [3.9, 5.56, 0, .6], drive: [2.59, 4.46, -1.5, .3], rear: [5.55, .56] },
}
/** The same for a ship that floats close to the ground, its shoulder 2.75 high. cruisers.js takes its mounts from here. */
export const SHIP = {
  soviet: { sides: [4.15, 2.4, -.25, 1], drive: [4.78, 2.05, -4.1, .5], rear: [2.45, 1] },
  allied: { sides: [4.3, 2.4, -2.4, 1], drive: [4.2, 2.1, -5.75, .5], rear: [2.45, 1] },
  empire: { sides: [2.35, 2.7, -.4, 1], drive: [1.8, 2.95, -5.7, .5], rear: [2.9, 1] },
}
const OWN = { disc: DISC, 'floating-hull': SHIP }
const at4 = ([x, y, z, k]) => ({ x, y, z, k })
/** Does it have a long side, as a tank has? */
const long = o => !!HULL[o.plan] || o.plan === 'floating-hull'
/** The side mount of a hull, a saucer or a ship. */
const sideAt = o => { const own = OWN[o.plan]; if (own) return at4(own[side3(o.side)].sides); const h = hullOf(o); return { x: h.x, y: h.y, z: h.z, k: 1 } }
/** The mount of the running gear's part, as unit.js makes it. */
function driveAt(o) {
  const w = WALK[o.plan]?.[side3(o.side)]
  if (w) return at4(w)
  if (OWN[o.plan]) return at4(OWN[o.plan][side3(o.side)].drive)
  const h = hullOf(o); return { x: h.x, y: h.y - .5, z: h.z - 3.4, k: .55 }
}
/** Draws one side in the units of the world: x out from the middle, y up from the ground, z forward. s: the mount. */
const world = (k, o, s, fn) => { const d = o.d ?? 1; return k.at(d * s.z / s.k, -s.y / s.k, -s.x / s.k, fn, [0, -PI / 2, 0], [1 / s.k, 1 / s.k, d / s.k]) }
/** A dark plate on the hull's side with four bolts, to hang things on: its face looks out (+x in the world frame). */
const anchor = (k, f, x, y, z, w = 1.1, h = .8) => k.at(x, y, z, () => k.at(0, 0, 0, () => {
  wall(k, pick(f, rect(w, h, .16), [[-w / 2, -h / 2], [w / 2 - .25, -h / 2], [w / 2, -h / 2 + .25], [w / 2, h / 2], [-w / 2 + .25, h / 2], [-w / 2, h / 2 - .25]], hex(w * 1.14, h, .26)), .18, { m: 'frame', b: .05 })
  k.bolts([[w * .32, h * .28, .18], [-w * .32, h * .28, .18], [w * .32, -h * .28, .18], [-w * .32, -h * .28, .18]], .09, { dir: 'z', m: boltOf(f) })
}, [0, PI / 2, 0]))

// ---------------------------------------------------------------- at the running gear
const gear = {}

/** A second row of broad pads beside the track, along the ground and round both ends. */
gear['wide-tracks'] = (k, o) => {
  const h = hullOf(o), f = h.f, wheel = f === 'soviet' ? .86 : .74, y = wheel + .2, end = h.l / 2 - .85, a = -h.l / 2 + 2, b = h.l / 2 - 2
  const low = wheel + (f === 'soviet' ? -.14 : -.08), path = loop([[a, y, low], [-end, y + .62, .74], [end, y + .72, .7], [b, y, low]].reverse()), n = Math.round(path.length / 1.08), x = h.half + h.tw / 2 - .14
  const pad = i => {
    if (f === 'soviet') { // cast duck bills: a gold lug and two bolts each
      k.plate([[x, -.46], [x + .9, -.46], [x + 1.45, -.2], [x + 1.45, .2], [x + .9, .46], [x, .46]], .24, { m: 'metal', b: .07 })
      k.at(x + 1.24, -.05, 0, () => k.box(.3, .42, .5, { m: 'trim', b: .07 }))
      for (const up of [0, PI]) k.at(0, up ? 0 : .22, 0, () => k.bolts([[x + .46, 0, .2], [x + .46, 0, -.2]], .13, { m: 'frame' }), [0, 0, up])
    } else if (f === 'allied') { // swept blades, cut at thirty degrees
      k.plate([[x, -.5], [x + .85, -.5], [x + 1.5, .16], [x + 1.5, .52], [x, .38]], .22, { m: 'metal', b: .06 })
      k.at(0, -.03, 0, () => k.plate([[x + .55, -.34], [x + .92, -.34], [x + 1.36, .1], [x + 1.36, .36], [x + 1.04, .34]], .28, { m: i % 3 ? 'main' : 'trim', b: .05 }))
    } else { // petals with a notch, a cream one on a purple one
      k.at(x - .06, 0, 0, () => k.at(0, 0, 0, () => k.plate(petal(1.04, 1.62), .2, { m: 'frame', b: .05 }), [0, PI / 2, 0]))
      k.at(x + .16, -.04, 0, () => k.at(0, 0, 0, () => k.plate(petal(.72, 1.2), .28, { m: i % 3 ? 'main' : 'trim', b: .05 }), [0, PI / 2, 0]))
    }
  }
  world(k, o, driveAt(o), () => {
    for (let i = 0; i < n; i++) {
      const [yy, zz, t] = path.at((i + .5) / n)
      if (yy > y + .7 && Math.abs(zz) < end - .5) continue // the upper run hides under the guards
      k.at(0, yy, zz, () => k.at(0, -.04, 0, () => pad(i)), [PI / 2 - t, 0, 0])
    }
  })
}

/** A drum brake on the outer face of a wheel, with a fat caliper over its rim and a hose to the hull. */
gear['spin-brakes'] = (k, o) => {
  const h = hullOf(o), f = h.f, base = h.base, s = driveAt(o)
  let hubs, x
  if (base === 'wheels') {
    const R = pick(f, 1.22, 1.38, 1.36), e = h.l / 2 - R + .05, rear = -e
    hubs = [[rear, R], [e, R]]; x = h.half + h.tw / 2 + .34
  } else if (base === 'tracks') {
    const wheel = f === 'soviet' ? .86 : .74, y = wheel + .2, end = h.l / 2 - .85
    hubs = [[-end, y + .62], [end, y + .72]]; x = h.W + .4
  } else { hubs = [[s.z, s.y]]; x = s.x + .3 }
  const R = 1.14
  world(k, o, s, () => {
    for (const [z, y] of hubs) {
      // the axle reaches in to the wheel
      drum(k, [x - .4, y, z], .4, .9, { m: 'frame' })
      k.at(x, y, z, () => {
        const n = pick(f, 16, 18, 6)
        k.lathe([[0, 0], [R - .1, 0], [R, .08], [R, .36], [R - .1, .46], [R * .7, .46], [R * .66, .3], [0, .3]], { axis: 'x', n, m: f === 'empire' ? 'accent' : 'metal', hi: [3] })
        if (f === 'soviet') { // cooling ribs, a gold hub with six nuts
          k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(.42, cos(a) * R * .83, sin(a) * R * .83, () => k.box(.14, .4, .18, { m: 'frame', b: .02 }), [a, 0, 0]) } })
          k.lathe([[.54, .28], [.54, .58], [.4, .7], [0, .7]], { axis: 'x', n: 12, m: 'trim', hi: [1] })
          k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(.7, cos(a) * .31, sin(a) * .31, () => k.lathe([[.1, 0], [.09, .1], [0, .12]], { axis: 'x', n: 6, m: 'frame' })) } })
        } else if (f === 'allied') { // a vented disc and three feathers over the hub
          k.one(() => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.at(.46, cos(a) * R * .82, sin(a) * R * .82, () => k.lathe([[.13, 0], [.13, .02], [0, .02]], { axis: 'x', n: 8, m: 'ink' })) } })
          for (let i = 0; i < 3; i++) k.at(.4 + i * .02, 0, 0, () => slice(k, [[-.1, -.34], [.34, .02], [-.6 - i * .1, .7], [-.76 - i * .1, .42]], .14, { m: i === 1 ? 'panel' : 'main', b: .04 }), [i * 2.1, 0, 0])
          k.lathe([[.42, .28], [.42, .58], [.26, .7], [0, .72]], { axis: 'x', n: 14, m: 'trim' })
        } else { // a hub like the badge
          k.lathe([[R * .62, .28], [R * .62, .5], [R * .52, .56], [0, .56]], { axis: 'x', n: 6, m: 'frame', hi: [1] })
          k.at(.56, 0, 0, () => k.at(0, 0, 0, () => bloom(k, .72, 'trim', .12), [0, PI / 2, 0]))
        }
      })
      // the caliper grips the rim at the top, a little to the back
      const arc = (r, a0, a1) => Array.from({ length: 5 }, (_, i) => { const a = a0 + (a1 - a0) * i / 4; return [cos(a) * r, sin(a) * r] })
      const m = pick(f, 'main', 'trim', 'trim'), from = PI * .4, to = PI * .9
      k.at(x + .32, y, z, () => {
        slice(k, [...arc(R + .34, from, to), ...arc(R - .5, to, from)], .84, { m, b: .14 })
        for (const a of [from + .22, to - .22]) k.at(.44, sin(a) * (R - .08), cos(a) * (R - .08), () => k.lathe([[.18, 0], [.18, .12], [0, .18]], { axis: 'x', n: pick(f, 6, 10, 6), m: 'metal' }))
      })
      k.tube([[x + .34, y + R * .9, z - .6], [x + .4, y + R + .66, z - .95], [x - .6, y + R + .7, z - .5]], .12, { m: 'ink', n: 6, step: 4 })
    }
  })
}

/** A lowering ram with its spring at each end, and a chain slung between them. */
gear['low-riders'] = (k, o) => {
  const h = hullOf(o), f = h.f, x = h.W + .78, top = h.y + .25, low = .95, zs = [-h.l * .34, h.l * .27]
  world(k, o, driveAt(o), () => {
    for (const z of zs) {
      // a bracket out from the hull above, an arm out from the axle below
      anchor(k, f, h.x - .1, top - .1, z, 1.3, .9)
      slice0(k, f, [h.x - .2, x + .3], top, z, 'main')
      beam(k, [h.W - .4, low - .1, z], [x, low, z], .5, .34, { m: 'frame', b: .08 })
      drum(k, [x, low, z], .34, .46, { m: 'trim' })
      // the ram and its spring
      ram(k, [x, top - .1, z], [x, low + .1, z], .26, f, pick(f, 'frame', 'frame', 'main'))
      spring(k, [x, top - .3, z], [x, low + .34, z], .5, .13, 4, { m: pick(f, 'trim', 'metal', 'accent') })
      for (const y of [top - .28, low + .34]) k.at(x, y, z, () => k.lathe([[0, -.09], [.58, -.09], [.62, 0], [.58, .09], [0, .09]], { n: pick(f, 12, 14, 6), m: 'frame' }))
    }
    // the chain hangs in a swag from one bracket to the other, in front of the skirts
    const m = (zs[0] + zs[1]) / 2, sag = [x + .2, top - 1.25, m]
    chain(k, [[x + .2, top - .2, zs[0] + .55], [x + .24, top - .95, (zs[0] + m) / 2], sag, [x + .24, top - .95, (zs[1] + m) / 2], [x + .2, top - .2, zs[1] - .55]], .74)
  })
}
/** The top bracket of a ram, seen from the front: it reaches from x[0] to x[1]. */
function slice0(k, f, [a, b], y, z, m) {
  const w = b - a
  k.at((a + b) / 2, y, z, () => {
    if (f === 'soviet') { k.box(w, .42, 1.0, { m, b: .12 }); k.at(w * .28, .22, 0, () => k.box(w * .4, .12, .8, { m: 'trim', b: .04 })) }
    else if (f === 'allied') { wall(k, [[-w / 2, .24], [w / 2 - .1, .24], [w / 2 + .15, -.06], [w / 2 - .2, -.26], [-w / 2, -.26]], .7, { m, b: .08 }); k.at(0, .02, .7, () => k.box(w * .5, .12, .08, { m: 'trim', b: .02 })) }
    else { k.at(0, -.05, 0, () => k.plate(hex(w * 1.15, 1.1, .4), .32, { m: 'frame', b: .09 })); k.at(.1, .27, 0, () => flower(k, .36)) }
  })
}

/** A swivel wheel in a fork at each end, turned across, with a toothed ring that steers it. */
gear['sideways-steering'] = (k, o) => {
  const h = hullOf(o), f = h.f, s = driveAt(o), disc = o.plan === 'disc', hover = h.base === 'hover', x = disc ? 5.3 : hover ? 5.9 : h.W + 1.12, R = 1.02, zs = disc ? [-2.4, 2.4] : [-h.l * .41, h.l * .35]
  world(k, o, s, () => {
    for (const z of zs) {
      const top = 2 * R + .42
      anchor(k, f, s.x - .1, s.y, z, 1.3, .9)
      beam(k, [s.x - .1, s.y, z], [x, top + .3, z], .56, .36, { m: 'main', b: .1 })
      // the swivel: a toothed ring with a motor on it
      k.at(x, top + .06, z, () => {
        k.lathe([[0, 0], [.6, 0], [.6, .3], [.46, .4], [0, .4]], { n: 14, m: 'frame', hi: [2] })
        k.one(() => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.at(sin(a) * .7, .15, cos(a) * .7, () => k.box(.26, .28, .24, { m: pick(f, 'trim', 'metal', 'metal'), b: .03 }), [0, a, 0]) } })
        k.lathe([[.3, .38], [.3, .72], [.2, .82], [0, .82]], { n: pick(f, 10, 12, 6), m: pick(f, 'trim', 'trim', 'trim') })
      })
      k.at(x, R + (disc ? .34 : .1), z, () => k.at(0, 0, 0, () => {
        // the wheel, turned well across the hull: all of them point the same way
        k.lathe([[R * .5, -.3], [R * .82, -.34], [R, -.22], [R, .22], [R * .82, .34], [R * .5, .3]], { axis: 'z', n: 18, m: 'rubber' })
        k.lathe([[R * .66, -.31], [R * .66, .31]], { axis: 'z', n: 18, m: pick(f, 'trim', 'trim', 'accent') })
        k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(cos(a) * R, sin(a) * R, 0, () => k.box(.2, .16, .46, { m: 'rubber', b: .03 }), [0, 0, a + PI / 2]) } })
        for (const s of [1, -1]) k.at(0, 0, s * .3, () => k.at(0, 0, 0, () => {
          if (f === 'empire') { k.lathe([[0, 0], [.46, 0], [.46, .08], [0, .1]], { axis: 'z', n: 6, m: 'main' }); k.at(0, 0, .09, () => bloom(k, .42, 'trim', .06)) }
          else k.lathe([[0, 0], [.46, 0], [.44, .08], [.2, .12], [.16, .2], [0, .2]], { axis: 'z', n: pick(f, 8, 16, 6), m: pick(f, 'main', 'main', 'main'), hi: [1] })
        }, [0, s < 0 ? PI : 0, 0]))
        // the fork: two cheeks and a crown
        for (const s of [1, -1]) k.at(0, 0, s * .52, () => {
          const c = pick(f, [[-.34, -.3], [.34, -.3], [.4, R + .5], [-.4, R + .5]], [[-.3, -.26], [.12, -.3], [.34, R + .5], [-.7, R + .5]], [[-.22, -.3], [.22, -.3], [.5, R * .7], [.34, R + .5], [-.34, R + .5], [-.5, R * .7]])
          wall(k, c, .2, { m: pick(f, 'main', 'main', 'main'), b: .06 })
          k.at(0, 0, s > 0 ? .22 : -.09, () => k.lathe([[.2, -.06], [.2, .04], [.12, .1], [0, .1]], { axis: 'z', n: pick(f, 6, 12, 6), m: 'trim' }), [0, s > 0 ? 0 : PI, 0])
        })
        k.at(0, R + .5, 0, () => k.box(.96, .26, 1.3, { m: 'main', b: .09 }))
        if (f === 'allied') for (let i = 0; i < 3; i++) k.at(-.1 - i * .26, R + .68 - i * .06, 0, () => k.plate([[-.3, -.5], [.1, -.5], [.34, .5], [-.06, .5]], .12, { m: i === 1 ? 'panel' : 'main', b: .03 }))
      }, [0, (o.d ?? 1) * .72, 0]))
    }
  })
}

// ---------------------------------------------------------------- under the feet
// An infantry boot, in its own units: where the mount is, half the width, heel, toe and height of the instep.
const bootOf = o => (o.plan === 'power-suit' ? (o.base === 'legs-biped' ? { x: 1.35, y: 1.6, k: .62, hw: 2.35, z0: -2.3, z1: 3.8, top: 1.9 } : { x: 1.35, y: 1.1, k: .62, hw: 1.8, z0: -1.75, z1: 2.9, top: 1.4 }) : { x: 1.0, y: 1.1, k: .5, hw: 1.45, z0: -1.45, z1: 2.55, top: 1.4 })
const booted = o => o.plan === 'humanoid' || o.plan === 'power-suit'
/** Draws round one boot: x out from the middle of the boot, y up from the ground, z forward. */
const onBoot = (k, o, fn) => { const b = bootOf(o), fly = o.base === 'jetpack'; world(k, o, { x: b.x, y: b.y, z: 0, k: b.k }, () => (fly ? k.at(0, .55, 0, () => fn(b), [0, 0, 0], [1, 1, .66]) : fn(b))) }
/** Two straps over the instep and the toe, each with a buckle on the outer side. */
const straps = (k, f, b, m = 'rubber') => {
  for (const [z, top, w] of [[-.35, b.top + .28, .55], [1.15, b.top - .08, .5]]) {
    const W = b.hw + .14, out = [[-W, .2], [-W * .86, top * .78], [-W * .5, top + .04], [0, top + .14], [W * .5, top + .04], [W * .86, top * .78], [W, .2]]
    k.at(0, 0, z, () => wall(k, [...out, ...[...out].reverse().map(([x, y]) => [x * .84, y - .24])], w, { m, b: .05 }))
    k.at(W * .9, top * .66, z + w / 2, () => k.box(.3, .46, w + .12, { m: pick(f, 'trim', 'trim', 'trim'), b: .06 }), [0, 0, .42])
  }
}
/** The outline of a sole round a boot, m wider and longer than it. */
const soleOf = (b, m, toe = m, heel = m) => { const W = b.hw + m, a = b.z1 + toe, c = b.z0 - heel; return both([[W * .52, a], [W * .9, a - .55], [W, b.z1 * .35], [W * .9, b.z0 * .2], [W * .96, c + .65], [W * .6, c]]) }

/** A thick felt pad under the boot, stitched round and strapped on. */
const feltBoot = (k, o) => onBoot(k, o, b => {
  const f = side3(o.side), felt = pick(f, 'accent', 'metal', 'panel')
  const p = soleOf(b, .48, .62, .55)
  k.at(0, .04, 0, () => k.plate(p, .7, { m: felt, b: .28, low: true }))
  k.tube([...p, p[0]].map(([x, z]) => [x * 1.01, .38, z * 1.0]), .09, { m: pick(f, 'frame', 'frame', 'trim'), n: 6, step: 1 })
  straps(k, f, b, pick(f, 'rubber', 'frame', 'frame'))
})

/** A smooth runner under the boot with its tip turned up. */
const slidePads = (k, o) => onBoot(k, o, b => {
  const f = side3(o.side), a = b.z1, c = b.z0, W = b.hw
  // seen from the side, [forward, up]: flat along the ground, a long curl at the toe and a small kick at the heel
  const curl = (up, t) => [[c - 1.15, .62], [c - .45, .08], [a + .3, .08], [a + 1.15, .4], [a + 1.7, up], [a + 1.45, up + .12], [a + .98, .4 + t], [a + .2, .08 + t], [c - .4, .08 + t], [c - 1.0, .62 + t * .7]]
  if (f === 'soviet') { // one broad cast runner, a gold roll across the tip
    slice(k, curl(1.5, .34), W * 2 + .3, { m: 'metal', b: .08 })
    bar(k, [-W - .4, 1.55, a + 1.6], [W + .4, 1.55, a + 1.6], .3, { m: 'trim', n: 12 })
    for (const s of [1, -1]) { k.at(s * (W + .2), 0, 0, () => slice(k, [[c - .5, .1], [a + .4, .1], [a + .2, .66], [c - .3, .66]], .22, { m: 'main', b: .06 })); k.bolts([[s * (W + .34), .4, -.4], [s * (W + .34), .4, .5], [s * (W + .34), .4, 1.4]], .13, { dir: 'x', m: 'trim' }) }
  } else if (f === 'allied') { // two thin blades like a pair of skates, wedge tips
    for (const s of [1, -1]) {
      k.at(s * (W + .08), 0, 0, () => slice(k, [[c - 1.3, .5], [c - .5, .06], [a + .4, .06], [a + 2.2, 1.15], [a + 1.35, 1.0], [a + .3, .56], [c - .45, .56], [c - 1.05, .85]], .34, { m: 'metal', b: .06 }))
      k.at(s * (W + .08), 0, 0, () => slice(k, [[a + 1.25, .5], [a + 2.3, 1.2], [a + 1.4, 1.14]], .46, { m: 'trim', b: .05 }))
    }
    k.at(0, .1, (a + c) / 2, () => k.plate([[-W - .1, -(a - c) / 2], [W + .1, -(a - c) / 2], [W + .1, (a - c) / 2 - .3], [0, (a - c) / 2 + .9], [-W - .1, (a - c) / 2 - .3]], .34, { m: 'main', b: .08 }))
  } else { // a lacquered board that curls up into a petal
    slice(k, curl(1.45, .3), W * 1.7, { m: 'frame', b: .07 })
    k.at(0, .2, (a + c) / 2, () => k.plate(soleOf({ ...b, z0: c - (a + c) / 2, z1: a - (a + c) / 2 }, .3, .2, .2), .22, { m: 'main', b: .06 }))
    k.at(0, 1.36, a + 1.45, () => k.at(0, 0, 0, () => k.plate(petal(W * 1.5, 1.5), .2, { m: 'main', b: .05 }), [-1.05, 0, 0]))
    k.at(0, 1.5, a + 1.66, () => ball(k, .3, { m: 'trim', n: 6 }))
  }
  straps(k, f, b, pick(f, 'frame', 'frame', 'frame'))
})
/** A broad woven shoe: a bent frame with strips crossed in it. */
const mudShoes = (k, o) => onBoot(k, o, b => {
  const f = side3(o.side), W = b.hw + .95, a = b.z1 + 1.6, c = b.z0 - 1.5
  const loopPts = pick(f, both([[W * .45, a], [W * .86, a - .65], [W, a * .42], [W * .9, -.1], [W * .56, c * .65], [W * .16, c - .5]]),
    both([[W * .34, a + .2], [W, a - 1.1], [W, -.2], [W * .5, c * .7], [W * .22, c - .7]]),
    both([[W * .2, a + .5], [W * .98, a - .9], [W * .98, c * .4], [W * .2, c - .5]]))
  // strips cross the frame both ways, one way on top of the other
  const strips = (dx, dz, y, step) => {
    const n = [-dz, dx]
    for (let t = -8; t <= 8; t += step) {
      const hit = []
      for (let i = 0; i < loopPts.length; i++) {
        const p = loopPts[i], q = loopPts[(i + 1) % loopPts.length], u = p[0] * n[0] + p[1] * n[1] - t, v = q[0] * n[0] + q[1] * n[1] - t
        if ((u < 0) !== (v < 0)) { const s = u / (u - v); hit.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]) }
      }
      if (hit.length === 2) beam(k, [hit[0][0], y, hit[0][1]], [hit[1][0], y, hit[1][1]], .3, .14, { m: pick(f, 'accent', 'main', 'main'), b: .03 })
    }
  }
  const s = Math.SQRT1_2
  strips(s, s, .24, 1.12); strips(-s, s, .34, 1.12)
  const ring = [...loopPts, loopPts[0], loopPts[1]].map(([x, z]) => [x, .34, z])
  if (f === 'soviet') { k.tube(ring, .28, { m: 'frame', n: 8, step: 3 }); for (const z of [a, c - .45]) k.at(0, .34, z, () => k.box(.9, .62, .5, { m: 'trim', b: .14 })) }
  else if (f === 'allied') { k.tube(ring, .24, { m: 'metal', n: 4, step: 1 }); for (const [x, z] of [loopPts[1], loopPts.at(-2)]) k.at(x, .34, z, () => k.box(.62, .5, .9, { m: 'trim', b: .1 })) }
  else { k.tube(ring, .24, { m: 'frame', n: 6, step: 1 }); for (const z of [a + .4, c - .45]) k.at(0, .36, z, () => ball(k, .38, { m: 'trim', n: 6 })) }
  straps(k, f, b, 'frame')
})

/** A strut from the hip down to a plate that stands beside the walker, level with the ground. draw gets the plate's radius. */
const strut = (k, o, head, top) => {
  const f = side3(o.side), s = driveAt(o), H = s, spider = o.plan === 'spider-frame', beast = o.plan === 'beast'
  const x = H.x + (beast ? 2.4 : spider ? 2.7 : 3.1), z = H.z - (beast ? .4 : spider ? 3.3 : 2.2), y = Math.max(H.y - .2, 3.4), R = beast ? 1.25 : 1.7
  world(k, o, s, () => {
    k.at(H.x, H.y, H.z, () => k.box(.5, 1.2, 1.3, { m: 'frame', b: .14 }))
    beam(k, [H.x, H.y, H.z], [x, y, z], .75, .65, { m: 'main', b: .18 })
    beam(k, [H.x, H.y - 1.0, H.z - .2], [H.x + (x - H.x) * .66, H.y + (y - H.y) * .66 - .1, H.z + (z - H.z) * .66], .3, .3, { m: 'metal', b: .06 })
    hinge(k, [x, y, z], .6, 1.05, f, 'frame')
    k.at(x, 0, z, () => head(f, R, y))
    top?.(f, x, y, z)
  })
}

/** A heavy plate with teeth that a ram and a spring drive into the ground. */
const stomp = (k, o) => strut(k, o, (f, R, y) => {
  const n = pick(f, 14, 8, 6), teeth = pick(f, 8, 6, 6)
  // the teeth
  for (let i = 0; i < teeth; i++) { const a = (i + .5) / teeth * PI * 2; k.at(sin(a) * R * .76, .04, cos(a) * R * .76, () => {
    if (f === 'allied') slice(k, [[-.26, .62], [.34, .62], [.34, 0]], .55, { m: 'metal', b: .05 })
    else k.lathe([[0, 0], [.16, 0], [.42, .62], [0, .62]], { n: pick(f, 4, 4, 3), m: 'metal' })
  }, [0, a, 0]) }
  k.lathe([[0, .55], [R * .94, .55], [R * 1.05, .74], [R * 1.05, 1.08], [R * .84, 1.34], [R * .42, 1.5], [0, 1.52]], { n, m: 'main', hi: [3] })
  k.lathe([[R * 1.06, .7], [R * 1.14, .78], [R * 1.14, 1.04], [R * 1.06, 1.12]], { n, m: pick(f, 'trim', 'trim', 'frame'), hi: [1] })
  if (f === 'soviet') k.around(4, () => k.at(0, 1.38, R * .62, () => k.bolts([[-.18, 0, 0], [.18, 0, 0]], .15, { m: 'trim' })), PI / 4)
  else if (f === 'allied') k.around(3, () => k.at(0, 1.18, R * .1, () => slice(k, [[0, .2], [R * .95, 0], [R * .9, .22], [R * .3, .8]], .22, { m: 'trim', b: .05 })))
  else { k.at(0, 1.5, 0, () => flower(k, R * .62, 'trim', .14)); k.around(6, () => k.at(0, 1.12, R * .9, () => k.at(0, 0, 0, () => k.plate(petal(.9, .85), .16, { m: 'main', b: .04 }), [-.35, 0, 0])), PI / 6) }
  // the ram and its coil
  ram(k, [0, y - .2, 0], [0, 1.45, 0], .46, f, pick(f, 'frame', 'frame', 'main'))
  spring(k, [0, 1.5, 0], [0, Math.max(2.5, y * .62), 0], .82, .18, 3.5, { m: pick(f, 'trim', 'metal', 'frame') })
  k.at(0, Math.max(2.5, y * .62), 0, () => k.lathe([[0, -.1], [.92, -.1], [.98, .04], [.9, .18], [0, .18]], { n, m: pick(f, 'frame', 'frame', 'trim') }))
})

/** A fat felt cushion on a strut, in layers, tied crosswise with straps. */
const feltHung = (k, o) => strut(k, o, (f, R, y) => {
  const felt = pick(f, 'accent', 'accent', 'panel'), r = R * 1.12
  // three soft layers, each bulging on its own
  for (const [y0, h, w] of [[.06, .7, 1], [.72, .66, .95], [1.34, .58, .82]]) k.lathe([[0, y0], [r * w * .84, y0], [r * w, y0 + h * .24], [r * w * 1.03, y0 + h * .55], [r * w * .92, y0 + h * .9], [r * w * .74, y0 + h], [0, y0 + h]], { n: 20, m: felt, soft: true })
  for (const a of [PI / 4, -PI / 4]) k.at(0, 0, 0, () => {
    const half = [[r * 1.06, .1], [r * 1.14, .5], [r * 1.07, 1.02], [r * 1.0, 1.4], [r * .8, 1.86], [r * .4, 2.06]]
    k.tube([...half.map(([x, h]) => [-x, h, 0]), [0, 2.08, 0], ...[...half].reverse().map(([x, h]) => [x, h, 0])], .19, { m: pick(f, 'rubber', 'frame', 'frame'), n: 6, step: 2 })
    for (const s of [1, -1]) k.at(s * r * 1.14, .9, 0, () => k.box(.3, .55, .6, { m: 'trim', b: .07 }))
  }, [0, a, 0])
  k.at(0, 1.92, 0, () => k.lathe([[0, 0], [.66, 0], [.66, .24], [.46, .4], [0, .4]], { n: pick(f, 12, 14, 6), m: 'main', hi: [2] }))
  ram(k, [0, y - .2, 0], [0, 2.25, 0], .34, f, pick(f, 'frame', 'frame', 'main'))
})

gear['stomp-soles'] = (k, o) => (booted(o) ? stompBoot(k, o) : stomp(k, o))
gear['silent-soles'] = (k, o) => (booted(o) ? feltBoot(k, o) : feltHung(k, o))
gear['slide-pads'] = slidePads
gear['mud-shoes'] = mudShoes

/** For a walker that walks on boots: a thick toothed plate under each one, with rams and springs that drive it down. */
const stompBoot = (k, o) => onBoot(k, o, b => {
  const f = side3(o.side), p = soleOf(b, .55, .5, .8)
  // the teeth stand out all round the plate
  const teeth = [...p.map(([x, z]) => [x * 1.06, z * 1.04]), ...p.map(([x, z], i) => { const q = p[(i + 1) % p.length]; return [(x + q[0]) * .55, (z + q[1]) * .53] })]
  for (const [x, z] of teeth) k.at(x, .02, z, () => k.lathe([[0, 0], [.2, 0], [.52, .52], [0, .52]], { n: 4, m: 'metal' }))
  k.at(0, .4, 0, () => k.plate(p, .55, { m: pick(f, 'trim', 'trim', 'trim'), b: .12, low: true }))
  k.at(0, .9, 0, () => k.plate(soleOf(b, .34, .3, .55), .34, { m: 'frame', b: .1, low: true }))
  // a ram and its coil at each corner of the outer side
  for (const z of [b.z0 - .25, b.z1 * .45]) {
    const x = b.hw + .5
    ram(k, [b.hw - .3, b.top + 1.5, z], [x, 1.1, z], .28, f)
    spring(k, [x, 1.15, z], [b.hw - .05, b.top + .85, z], .5, .14, 3, { m: pick(f, 'trim', 'metal', 'accent') })
    beam(k, [b.hw - 1.0, b.top + 1.35, z], [b.hw - .2, b.top + 1.55, z], .5, .45, { m: 'main', b: .1 })
  }
})

parts.wide = (k, o) => (gear[o.id] ?? gear['wide-tracks'])(k, o)

// ---------------------------------------------------------------- legs
/** A drum with its axle along z. */
const hinge = (k, [x, y, z], r, w, f, m = 'trim') => k.at(x, y, z, () => { k.lathe([[0, -w / 2], [r - .07, -w / 2], [r, -w / 2 + .07], [r, w / 2 - .07], [r - .07, w / 2], [0, w / 2]], { axis: 'z', n: pick(f, 12, 14, 6), m, hi: [1, 3] }); for (const s of [1, -1]) k.at(0, 0, s * w / 2, () => k.lathe([[r * .46, 0], [r * .4, s * .1], [0, s * .12]], { axis: 'z', n: pick(f, 6, 10, 6), m: 'metal' })) })
/** The pad of a folding leg, its sole at y = 0. */
const pad = (k, f) => {
  if (f === 'soviet') {
    k.lathe([[0, 0], [.92, 0], [.96, .1], [.8, .3], [.42, .46], [.3, .66], [0, .68]], { n: 14, m: 'main', hi: [2] })
    k.lathe([[.9, -.01], [1.02, .02], [1.02, .2], [.9, .22]], { n: 14, m: 'trim', hi: [1] })
    k.bolts([[.55, .38, 0], [-.55, .38, 0], [0, .38, .55], [0, .38, -.55]], .12, { m: 'trim' })
  } else if (f === 'allied') {
    k.plate([[-.6, -1.0], [.6, -1.0], [.78, .5], [0, 1.35], [-.78, .5]], .26, { m: 'frame', b: .07 })
    k.at(0, .24, 0, () => k.plate([[-.46, -.8], [.46, -.8], [.58, .42], [0, 1.0], [-.58, .42]], .24, { m: 'main', b: .09 }))
    k.at(0, .2, 1.05, () => k.box(.34, .2, .46, { m: 'trim', b: .06 }))
    k.lathe([[.3, .46], [.3, .66], [0, .7]], { n: 12, m: 'metal', hi: [1] })
  } else {
    k.lathe([[0, 0], [.96, 0], [1.06, .22], [.82, .24], [.5, .34], [0, .36]], { n: 6, m: 'frame', hi: [2] })
    k.at(0, .34, 0, () => flower(k, .72, 'main', .14))
    k.lathe([[.26, .4], [.22, .66], [0, .7]], { n: 6, m: 'trim' })
  }
}

/** Support legs at the sides, half folded out: a thick arm to a knee, a ram down to a pad that waits just off the ground. */
const outriggers = (k, o) => {
  const h = hullOf(o), s = sideAt(o), f = h.f, hover = h.base === 'hover', x0 = s.x, y0 = s.y - .15
  const out = hover ? 3.3 : 2.5, foot = Math.min(.8, y0 - 1.4)
  world(k, o, s, () => {
    for (const z of OWN[o.plan] ? [s.z - 2, s.z + 2] : [-h.l * .37, h.l * .31]) {
      const A = [x0 + .3, y0 + .1, z], B = [x0 + out, y0 - .42, z], C = [x0 + out + .28, foot + .5, z]
      anchor(k, f, x0 - .12, y0 - .45, z, 1.5, 1.5)
      beam(k, [x0 - .1, y0 + .1, z], A, .7, .6, { m: 'frame', b: .1 })
      hinge(k, A, .44, .96, f, 'frame')
      // the arm
      if (f === 'soviet') { beam(k, A, B, .7, .56, { m: 'main', b: .14 }); span(k, A, B, l => k.at(0, .32, l * .48, () => k.box(.42, .12, l * .5, { m: 'trim', b: .04 }))) }
      else if (f === 'allied') { span(k, A, B, l => slice(k, [[0, -.3], [l, -.24], [l + .1, .2], [l * .62, .34], [l * .5, .24], [l * .34, .42], [l * .22, .3], [0, .42]], .5, { m: 'main', b: .09 })); span(k, A, B, l => k.at(0, .1, l * .55, () => k.box(.56, .14, l * .4, { m: 'panel', b: .04 }))) }
      else { span(k, A, B, l => { k.lathe([[0, 0], [.36, 0], [.46, l * .4], [.26, l]], { axis: 'z', n: 6, m: 'main' }); k.at(0, .34, l * .12, () => k.at(0, 0, 0, () => k.plate(petal(.8, l * .66), .14, { m: 'frame', b: .04 }), [-.06, 0, 0])) }) }
      // the ram under the arm
      ram(k, [x0 - .05, y0 - 1.0, z], [x0 + out * .62, y0 - .34, z], .2, f)
      hinge(k, B, .42, .74, f)
      // the lower leg is a ram too, with the pad on a ball
      ram(k, B, C, .3, f, pick(f, 'frame', 'frame', 'main'))
      k.at(C[0], C[1], C[2], () => ball(k, .3, { m: 'metal', n: 10 }))
      k.at(C[0], foot, C[2], () => k.at(0, 0, 0, () => pad(k, f), [0, 0, 0], 1.2))
    }
  })
}

/** Long struts with rams from the hips to the ground: they stand a little proud of the walker's own legs. */
const stilts = (k, o) => {
  const f = side3(o.side), s = driveAt(o), low = s.y < 3.5
  // six legs leave a gap behind the middle pair: there they arch high and come down far out
  const [A, B, C] = o.plan === 'spider-frame' ? [[s.x + .3, s.y + 1.3, s.z - .8], [s.x + 4.4, 7.2, s.z - 3.4], [s.x + 6.0, .62, s.z - 4.4]] : [[s.x + .35, s.y - .1, s.z - .3], [s.x + 3.7, s.y * .56, s.z - 2.3], [s.x + 4.0, .62, s.z - .8]]
  world(k, o, s, () => {
    // the hip: a bracket and a big drum
    beam(k, [s.x - .6, s.y, s.z - .1], A, .9, .8, { m: 'frame', b: .16 })
    hinge(k, A, .62, 1.0, f)
    if (f === 'soviet') {
      beam(k, A, B, .86, .72, { m: 'main', b: .18 }); span(k, A, B, l => { for (const u of [.34, .72]) k.at(0, 0, l * u, () => k.box(1.02, .9, .3, { m: 'trim', b: .08 })) })
      span(k, B, C, l => { k.lathe([[0, 0], [.34, 0], [.4, l * .3], [.62, l * .84], [.5, l - .1], [0, l - .1]], { axis: 'z', n: 12, m: 'main', hi: [3] }); k.at(0, 0, l * .78, () => k.lathe([[.6, 0], [.7, .08], [.7, .3], [.58, .34]], { axis: 'z', n: 12, m: 'trim', hi: [2] })) })
    } else if (f === 'allied') {
      span(k, A, B, l => { slice(k, [[0, -.3], [l, -.26], [l + .2, .3], [l * .8, .46], [l * .66, .34], [l * .52, .6], [l * .38, .46], [0, .5]], .56, { m: 'main', b: .1 }); k.at(0, .1, l * .55, () => k.box(.62, .16, l * .42, { m: 'trim', b: .04 })) })
      span(k, B, C, l => { k.at(0, 0, l / 2, () => k.box(.56, .64, l - .2, { m: 'main', b: .16 })); slice(k, [[0, .2], [l * .5, .34], [l * .18, .72], [-.3, .9]], .2, { m: 'panel', b: .06 }) })
    } else {
      span(k, A, B, l => { k.lathe([[0, 0], [.52, 0], [.62, l * .36], [.3, l]], { axis: 'z', n: 6, m: 'main' }); for (const u of [.36, .66]) k.at(0, 0, l * u, () => k.lathe([[.6 - u * .24, -.14], [.68 - u * .24, -.08], [.68 - u * .24, .08], [.6 - u * .24, .14]], { axis: 'z', n: 6, m: 'frame' })) })
      span(k, B, C, l => { k.lathe([[0, 0], [.36, 0], [.44, l * .45], [.24, l - .1], [0, l - .1]], { axis: 'z', n: 6, m: 'frame' }) })
      k.at(B[0] + .2, B[1] + .2, B[2], () => k.at(0, 0, 0, () => k.plate(petal(1.1, 1.3), .16, { m: 'main', b: .05 }), [-.5, PI / 2, 0]))
    }
    ram(k, [s.x + .1, low ? s.y - .5 : s.y - 1.5, s.z - .5], [B[0] - (B[0] - C[0]) * .1 - .3, B[1] - .2, B[2] + .2], .24, f)
    hinge(k, B, .56, .86, f, 'frame')
    // the foot: a ball in a pad
    k.at(C[0], C[1], C[2], () => ball(k, .42, { m: 'metal', n: 10 }))
    k.at(C[0], .06, C[2], () => k.at(0, 0, 0, () => pad(k, f), [0, 0, 0], 1.14))
  })
}

/** The same for a walker that goes on boots: a strut up the outer side of each one, with its own pad. */
const stiltBoot = (k, o) => onBoot(k, o, b => {
  const f = side3(o.side), A = [b.hw, 1.3, -.3], B = [b.hw + 1.0, 6.2, -1.4], C = [b.hw + 2.3, .7, -1.2]
  beam(k, [b.hw - .6, 1.3, -.3], A, 1.0, .9, { m: 'frame', b: .2 })
  hinge(k, A, .62, 1.0, f)
  beam(k, A, B, .7, .6, { m: 'main', b: .16 })
  hinge(k, B, .66, 1.0, f, 'frame')
  ram(k, B, C, .42, f, pick(f, 'frame', 'frame', 'main'))
  ram(k, [b.hw - .2, 1.0, b.z0 + .2], [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2, (B[2] + C[2]) / 2], .24, f)
  k.at(C[0], C[1], C[2], () => ball(k, .46, { m: 'metal', n: 10 }))
  k.at(C[0], .04, C[2], () => k.at(0, 0, 0, () => pad(k, f), [0, 0, 0], 1.2))
})

parts.legs = (k, o) => (o.id === 'stilt-legs' ? (booted(o) ? stiltBoot : stilts) : o.id === 'tripod-legs' ? tripod : outriggers)(k, o)

// ---------------------------------------------------------------- strapped to the back
/** The mount inside is the top of the pack: how far behind it the pack's face is. */
const PACK = { humanoid: { soviet: -.75, allied: -.95, empire: -1.3 }, 'power-suit': { soviet: -1.55, allied: -1.55, empire: -.85 } }
const backOf = o => (PACK[o.plan] ?? PACK.humanoid)[side3(o.side)]
/** A plate against the pack's face that the thing hangs from. */
const packMount = (k, f, y = -1.6) => k.at(0, y, .05, () => wall(k, pick(f, rect(2.6, 2.3, .6), [[-1.3, -1.15], [.85, -1.15], [1.3, -.65], [1.3, 1.15], [-.85, 1.15], [-1.3, .65]], hex(3.1, 2.3, .7)), .5, { m: 'frame', b: .12 }))

/** A tripod folded flat on the back: three thick legs with feet, and a cradle on top. */
function tripod(k, o) {
  const f = side3(o.side)
  k.at(0, -.3, backOf(o) - .4, () => tripodFolded(k, f), [0, 0, 0], 1.45)
}
/** The tripod itself, its back to the mount at z = 0. */
function tripodFolded(k, f) {
  const z = 0, top = [0, 1.5, -.75]
  packMount(k, f, -1.5)
  const feet = [[-2.6, -3.3, z - .7], [2.6, -3.3, z - .7], [0, -2.8, z - 2.6]]
  for (const [i, p] of feet.entries()) {
    const a = [top[0] + Math.sign(p[0]) * .42, top[1], top[2] - (i === 2 ? .35 : 0)]
    if (f === 'soviet') { bar(k, a, p, .36, { m: 'metal', n: 10 }); span(k, a, p, l => { for (const u of [.42, .8]) k.at(0, 0, l * u, () => k.lathe([[0, 0], [.52, 0], [.52, .5], [0, .5]], { axis: 'z', n: 10, m: 'trim', hi: [1] })) }) }
    else if (f === 'allied') { beam(k, a, p, .6, .6, { m: 'metal', b: .14 }); span(k, a, p, l => k.at(0, 0, l * .44, () => k.box(.82, .82, .9, { m: i === 2 ? 'main' : 'trim', b: .14 }))) }
    else { bar(k, a, p, .36, { m: 'main', n: 6 }); span(k, a, p, l => { for (const u of [.4, .8]) k.at(0, 0, l * u, () => k.lathe([[0, 0], [.54, .14], [.54, .34], [0, .48]], { axis: 'z', n: 6, m: 'trim' })) }) }
    k.at(p[0], p[1], p[2], () => {
      if (f === 'allied') k.plate([[-.34, -.5], [.34, -.5], [.55, .2], [0, .75], [-.55, .2]], .34, { m: 'trim', b: .08 })
      else k.lathe([[0, -.28], [.66, -.2], [.66, .08], [.4, .26], [0, .28]], { n: pick(f, 10, 8, 6), m: pick(f, 'main', 'main', 'frame'), hi: [2] })
    })
  }
  // the head: a drum with a cradle for the gun, and a pan handle
  k.at(top[0], top[1], top[2], () => {
    k.lathe([[0, -.45], [.95, -.45], [1.02, -.2], [1.02, .28], [.72, .5], [0, .5]], { n: pick(f, 14, 8, 6), m: 'main', hi: [3] })
    k.lathe([[1.08, -.22], [1.14, -.05], [1.14, .1], [1.08, .24]], { n: pick(f, 14, 8, 6), m: 'trim', hi: [1] })
    for (const s of [1, -1]) k.at(0, 0, -.28, () => wall(k, pick(f, [[.3, .4], [.9, .4], [1.25, 1.75], [.72, 1.85]], [[.2, .4], [.8, .4], [1.5, 1.95], [.9, 1.75]], [[.3, .4], [.95, .4], [1.55, 1.2], [1.2, 2.05], [.95, 1.35]]), .55, { m: pick(f, 'metal', 'metal', 'frame'), b: .1 }), [0, 0, 0], [s, 1, 1])
    if (f === 'soviet') k.bolts([[-.5, .05, -1.0], [.5, .05, -1.0]], .2, { dir: 'z', m: 'frame' })
    bar(k, [.5, .1, -.7], [2.3, -.55, -1.0], .24, { m: 'metal' })
    k.at(2.4, -.6, -1.02, () => ball(k, .42, { m: pick(f, 'rubber', 'trim', 'trim'), n: pick(f, 10, 8, 6) }))
  })
  // the strap round the bundle
  beam(k, [-1.25, -.6, z - 1.0], [1.25, -.6, z - 1.0], .26, .62, { m: 'rubber', b: .07 })
  for (const x of [-1.2, 1.2]) beam(k, [x, -.6, z - 1.0], [x * .55, -.3, z - .2], .26, .55, { m: 'rubber', b: .07 })
  k.at(0, -.6, z - 1.16, () => k.box(.62, .8, .2, { m: 'trim', b: .06 }))
}

/** A folding spade strapped slantwise to the pack, its blade over the shoulder. */
const digTool = (k, o) => {
  const f = side3(o.side)
  k.at(-.4, -.4, backOf(o) - .4, () => spadeStrapped(k, f), [0, 0, 0], 1.45)
}
/** The spade itself, its back to the mount at z = 0. */
function spadeStrapped(k, f) {
  const z = -.75
  packMount(k, f, -1.6)
  k.at(-.1, -.2, z - .1, () => k.at(0, 0, 0, () => {
    // the shaft: two halves joined by the folding collar
    bar(k, [0, -3.3, 0], [0, 1.6, 0], pick(f, .34, .32, .33), { m: pick(f, 'panel', 'metal', 'frame'), n: pick(f, 10, 4, 6) })
    k.at(0, -.1, 0, () => k.lathe([[0, -.45], [.55, -.38], [.55, .38], [0, .45]], { n: pick(f, 12, 8, 6), m: 'trim', hi: [2] }))
    k.at(.58, -.1, 0, () => k.lathe([[.28, -.1], [.28, .14], [0, .2]], { axis: 'x', n: 8, m: 'metal' }))
    // the grip: a D for two, a wedge T, a ring
    k.at(0, -3.3, 0, () => {
      if (f === 'soviet') k.tube([[0, 0, 0], [-.9, -.75, 0], [-.6, -1.2, 0], [.6, -1.2, 0], [.9, -.75, 0], [0, 0, 0]], .27, { m: 'trim', n: 8, step: 3 })
      else if (f === 'allied') { k.at(0, -.45, 0, () => k.box(2.1, .6, .65, { m: 'trim', b: .2 })) }
      else k.tube(Array.from({ length: 7 }, (_, i) => { const q = i / 6 * PI * 2; return [sin(q) * .72, -.68 + cos(q) * .72, 0] }), .25, { m: 'trim', n: 6, step: 1 })
    })
    // the blade: broad and pointed
    k.at(0, 1.55, 0, () => {
      k.lathe([[0, -.1], [.52, -.1], [.6, .2], [.44, .55], [0, .6]], { n: pick(f, 12, 4, 6), m: 'frame' })
      const blade = pick(f, [[-1.45, .4], [1.45, .4], [1.55, 1.9], [1.05, 2.8], [0, 3.35], [-1.05, 2.8], [-1.55, 1.9]], [[-1.2, .4], [1.2, .4], [1.6, .9], [1.45, 2.2], [0, 3.55], [-1.45, 2.2], [-1.6, .9]], [[-.75, .4], [.75, .4], [1.5, 1.3], [1.45, 2.3], [.8, 2.55], [0, 3.6], [-.8, 2.55], [-1.45, 2.3], [-1.5, 1.3]])
      k.at(0, 0, -.2, () => wall(k, blade, .36, { m: pick(f, 'metal', 'metal', 'main'), b: .12 }))
      // a raised spine down the back of the blade
      k.at(0, 0, -.36, () => wall(k, [[-.34, .3], [.34, .3], [.14, 2.5], [-.14, 2.5]], .2, { m: pick(f, 'main', 'main', 'frame'), b: .07 }))
      if (f === 'soviet') k.bolts([[-.85, .8, -.22], [.85, .8, -.22]], .18, { dir: 'z', m: 'trim' })
    })
  }, [0, 0, -.42]))
  // two straps hold it
  for (const [y, x] of [[.7, .42], [-1.5, -.55]]) k.at(x - .1, y - .2, z - .55, () => k.box(1.5, .5, .24, { m: 'rubber', b: .07 }), [0, 0, -.42])
}
parts.spade = digTool


// ---------------------------------------------------------------- mirrors
/** Two streaks of light across a pane w wide and h high: what says "mirror". */
const glint = (k, w, h, z) => { for (const [u, t] of [[-w * .34, w * .16], [-w * .06, w * .07]]) wall(k, [[u, -h / 2], [u + t, -h / 2], [u + t + w * .26, h / 2], [u + w * .26, h / 2]], .05, { m: 'accent', b: 0 }) }
/** A large mirror that looks to +Z, about w wide and h high. */
const mirror = (k, f, w, h) => {
  const out = pick(f, [[-w / 2, h * .42], [-w * .3, h / 2], [w * .3, h / 2], [w / 2, h * .42], [w / 2, -h * .2], [w * .24, -h * .46], [0, -h * .58], [-w * .24, -h * .46], [-w / 2, -h * .2]],
    [[-w / 2, -h / 2], [w * .28, -h / 2], [w * .5, -h * .2], [w * .36, -h * .12], [w * .56, h * .14], [w * .42, h * .2], [w * .62, h / 2], [-w * .26, h / 2]],
    hex(w * 1.1, h * 1.12, h * .36))
  wall(k, out, .22, { m: pick(f, 'trim', 'main', 'frame'), b: .08 })
  const gw = pick(f, w * .78, w * .66, w * .74), gh = h * .72, x = pick(f, 0, -w * .07, 0)
  k.at(x, 0, .2, () => {
    const pane = pick(f, [[-gw / 2, gh / 2], [gw / 2, gh / 2], [gw / 2, -gh * .3], [gw * .26, -gh / 2], [-gw * .26, -gh / 2], [-gw / 2, -gh * .3]], [[-gw / 2, -gh / 2], [gw * .34, -gh / 2], [gw * .6, gh / 2], [-gw * .24, gh / 2]], hex(gw * 1.08, gh * 1.06, gh * .32))
    wall(k, pane, .08, { m: 'glass', b: .02 }); k.at(0, 0, .08, () => glint(k, gw * .84, gh * .9, 0))
  })
  if (f === 'soviet') k.bolts([[-w * .42, h * .38, .22], [w * .42, h * .38, .22], [-w * .42, -h * .2, .22], [w * .42, -h * .2, .22]], .1, { dir: 'z', m: 'frame' })
  else if (f === 'allied') k.at(w * .34, h * .32, .22, () => wall(k, [[-.22, -.1], [.18, -.1], [.3, .12], [-.1, .12]], .08, { m: 'trim', b: 0 }))
  else k.at(0, -h * .5, .22, () => bloom(k, .34, 'trim', .08))
}

/** Mirror plates on brackets, leaning back so that they shine upwards. */
const sideMirrors = (k, o) => {
  const f = side3(o.side), walker = o.cls === 'walker' || !!WALK[o.plan], two = !walker && long(o)
  // on a walker it hangs below and outside the shoulder; under a wing it stands off past what hangs there
  const air = o.cls === 'aircraft' && !two, fx = air ? -(o.d ?? 1) * 4.4 : 0
  const [w, h, y, z] = two ? [2.8, 2.0, -.3, 1.15] : walker ? [3.6, 3.2, -1.5, 2.2] : air ? [3.8, 2.8, .5, 1.5] : [3.8, 2.6, -.7, 2.1]
  for (const x of two ? [-1.75, 1.75] : [0]) k.at(x, 0, 0, () => {
    k.at(0, 0, -.55, () => wall(k, rect(1.1, .9, .2), .73, { m: 'frame', b: .05 }))
    for (const u of [-.3, .3]) { beam(k, [u, -.1, .08], [u + fx, y - .15, z - .15], .24, .24, { m: 'metal', b: .05 }); k.at(u + fx, y - .15, z - .15, () => k.lathe([[0, -.18], [.19, -.14], [.19, .14], [0, .18]], { axis: 'x', n: 8, m: 'frame' })) }
    k.at(fx, y, z, () => mirror(k, f, w, h), [-.6, 0, 0])
  })
}

/** A cap of flat facets: rings from the rim up to the top, every other ring turned half a step. */
const gem = (k, R, ts, n, colour) => k.one(() => {
  const at = (i, j) => { const t = ts[i], a = (j + (i % 2) * .5) / n * PI * 2; return [sin(t) * sin(a) * R, (cos(t) - cos(ts[0])) * R, sin(t) * cos(a) * R] }
  const face = (m, a, b, c) => { k.lathe([[0, 0]], { m }); k.tri(a, b, c) }
  for (let i = 0; i + 1 < ts.length; i++) for (let j = 0; j < n; j++) {
    const s = i % 2, m = colour(i, j * 2), q = colour(i, j * 2 + 1)
    if (ts[i + 1] === 0) { face(m, at(i, j), at(i, j + 1), at(i + 1, 0)); continue }
    face(m, at(i, j), at(i, j + 1), at(i + 1, j + s))
    face(q, at(i + 1, j + s - 1), at(i, j), at(i + 1, j + s))
  }
})

/** A skin of mirror facets over the top of a drone: it throws back the sky. */
const skin = (k, o) => {
  const f = side3(o.side), R = 3.6, ts = [1.12, .78, .4, 0], n = pick(f, 8, 10, 6), rim = R * sin(ts[0])
  k.at(0, -.6, 0, () => {
    // the frame it sits in
    k.lathe([[rim * .9, -.5], [rim + .1, -.1], [rim + .14, .12], [rim - .16, .22], [0, .22]], { n: pick(f, 16, 20, 6), from: 0, m: pick(f, 'trim', 'frame', 'frame'), hi: [2] })
    k.at(0, .2, 0, () => gem(k, R, ts, n, (i, j) => ((i * 5 + j * 3) % 11 < 2 ? 'accent' : (i * 7 + j) % 9 < pick(f, 6, 2, 2) ? 'metal' : 'glass')))
    if (f === 'soviet') k.around(8, () => k.at(0, .2, rim - .06, () => k.bolts([[0, 0, 0]], .2, { m: 'frame' })), PI / 8)
    else if (f === 'allied') for (let i = 0; i < 3; i++) k.at(0, 0, 0, () => k.at(0, .1, -rim + .3, () => slice(k, [[.5, -.1], [-1.2 - i * .16, .5 + i * .32], [-1.5 - i * .16, .24 + i * .3], [-.4, -.3]], .18, { m: i === 1 ? 'trim' : 'main', b: .05 })), [0, (i - 1) * .55, 0])
    else k.around(6, () => k.at(0, .05, rim - .2, () => k.at(0, 0, 0, () => k.plate(petal(1.3, 1.25), .18, { m: 'main', b: .05 }), [-.45, 0, 0])))
  })
}

parts.mirror = (k, o) => (o.id === 'mirror-skin' ? skin : sideMirrors)(k, o)

// ---------------------------------------------------------------- rails and grips
/** A rail: a thick pipe through points, with a knob at each end. */
const rail = (k, f, pts, r, m) => { k.tube(pts, r, { m, n: 8, step: 5 }); for (const p of [pts[0], pts.at(-1)]) k.at(p[0], p[1], p[2], () => ball(k, r * 1.7, { m: pick(f, 'trim', 'trim', 'trim'), n: pick(f, 10, 8, 6) })) }

/** Hand rails on posts over a foot board: a place for friends to stand. */
const grabRails = (k, o) => {
  const f = side3(o.side), hull = long(o) && o.cls !== 'walker', hover = o.base === 'hover' && hull
  // a walker's board hangs shorter and lower, below the shoulder
  const L = hull ? 6.4 : 5.4, y = hull ? (hover ? -.5 : -1.5) : -3.0, z = hull ? (hover ? 1.55 : .5) : 2.0, top = y + (hull ? 3.2 : 2.9), half = L / 2
  // on a walker the whole rack stands out past the arm and towards the back
  const back = hull ? 0 : (o.d ?? 1) * 1.3
  for (const x of [-half + .9, half - .9]) {
    k.at(hull ? x : x * .3, hull ? 0 : -.3, -.55, () => wall(k, rect(.8, .9, .18), .73, { m: 'frame', b: .05 }))
    beam(k, hull ? [x, y + .7, .05] : [x * .3, -.1, .05], [x + back, y, z + .5], .34, .34, { m: 'frame', b: .06 })
    beam(k, hull ? [x, y, .05] : [x * .3, -.5, .05], [x + back, y, z + .6], .46, .28, { m: 'frame', b: .05 })
  }
  // the board: bare tread plate with a bright edge
  k.at(back, y, z + .7, () => {
    if (f === 'soviet') {
      k.plate(rect(L, 1.4, .24), .22, { m: 'metal', b: .08 })
      k.one(() => { for (let x = -half + .55; x <= half - .45; x += .7) k.at(x, .22, -.05, () => k.box(.24, .1, .86, { m: 'frame', b: .02, foot: true }), [0, .5, 0]) })
      k.at(0, .02, .72, () => k.box(L - .1, .3, .2, { m: 'trim', b: .06 }))
    } else if (f === 'allied') {
      k.plate([[-half, -.7], [half - .2, -.7], [half + .6, .3], [half - .45, .7], [-half - .3, .7]], .22, { m: 'metal', b: .07 })
      for (let i = 0; i < 3; i++) k.at(-half + .8 + i * .66, .22, 0, () => k.plate([[-.4, -.52], [-.08, -.52], [.4, .52], [.08, .52]], .08, { m: i === 1 ? 'accent' : 'main', b: 0 }))
      k.at(.3, .03, .7, () => k.box(L - 1.5, .24, .16, { m: 'trim', b: .04 }))
    } else {
      k.plate(hex(L + .7, 1.55, .65), .16, { m: 'frame', b: .05 })
      k.at(0, .14, 0, () => k.one(() => { for (let i = -2; i <= 2; i++) k.at(i * (L / 5.2), 0, 0, () => k.plate(rect(L / 6, 1.05, .14), .12, { m: 'main', b: .04 })) }))
      for (const s of [1, -1]) k.at(s * (half + .15), .12, 0, () => k.at(0, 0, 0, () => k.plate(petal(.9, 1.0), .16, { m: 'trim', b: .03 }), [0, s * PI / 2, 0]), [0, 0, s * .45])
    }
  })
  // posts and the rail: the rail stands clear above the shoulder so that the sky shows under it
  const zr = z + .75
  k.at(back, 0, 0, () => {
  for (const x of [-half + .55, 0, half - .55]) {
    if (f === 'soviet') { bar(k, [x, y + .1, z + 1.15], [x, top, zr], .19, { m: 'metal' }); k.at(x, y + .2, z + 1.12, () => k.lathe([[.4, 0], [.4, .16], [.24, .24], [0, .24]], { n: 10, m: 'trim', hi: [1] })) }
    else if (f === 'allied') beam(k, [x - .45, y + .1, z + 1.15], [x + .25, top, zr], .28, .42, { m: 'metal', b: .08 })
    else { bar(k, [x, y + .1, z + 1.15], [x, top, zr], .18, { m: 'metal', n: 6 }); k.at(x, (y + top) / 2, (z + 1.15 + zr) / 2, () => ball(k, .32, { m: 'trim', n: 6 })) }
  }
  const r = .28
  if (f === 'soviet') rail(k, f, [[-half + .05, top - .6, zr - .1], [-half + .3, top, zr], [0, top, zr], [half - .3, top, zr], [half - .05, top - .6, zr - .1]], r, 'trim')
  else if (f === 'allied') { rail(k, f, [[-half - .25, top - .9, zr - .25], [-half + .5, top - .05, zr], [0, top, zr], [half - .7, top + .08, zr], [half + .55, top + .65, zr + .1]], r, 'accent'); k.at(half - .1, top + .14, zr, () => k.box(.5, .5, .62, { m: 'trim', b: .1 })) }
  else rail(k, f, [[-half - .45, top + .7, zr + .15], [-half + .4, top, zr], [0, top - .1, zr], [half - .4, top, zr], [half + .45, top + .7, zr + .15]], r, 'frame')
  })
}

/** A stretcher on two brackets, with a rolled blanket strapped to it. */
const stretcher = (k, o) => {
  const f = side3(o.side), hover = o.base === 'hover'
  const y = hover ? .2 : -.75, z = hover ? 1.3 : .35, W = 2.1, L = 5.6, half = L / 2
  for (const x of [-half + .8, half - .8]) {
    k.at(x, y + .5, 0, () => wall(k, rect(.7, 1.1, .18), .18, { m: 'frame', b: .05 }))
    beam(k, [x, y + .15, .05], [x, y - .55, z + W], .26, .34, { m: 'frame', b: .06 })
    beam(k, [x, y - .5, .05], [x, y - .5, z + W * .6], .22, .24, { m: 'metal', b: .05 })
  }
  // it leans out so that the canvas shows from above and from the side
  k.at(0, y, z, () => {
    const pole = pick(f, 'metal', 'metal', 'frame'), cloth = pick(f, 'accent', 'accent', 'accent')
    for (const u of [.15, W]) {
      bar(k, [-half - .2, .1, u], [half + .2, .1, u], pick(f, .17, .16, .15), { m: pole, n: pick(f, 12, 4, 6) })
      for (const s of [1, -1]) {
        if (f === 'soviet') bar(k, [s * half, .1, u], [s * (half + .95), .1, u], .24, { m: 'trim' })
        else if (f === 'allied') beam(k, [s * half, .1, u], [s * (half + 1.0), .1, u], .3, .42, { m: 'trim', b: .08 })
        else { k.tube([[s * (half + .1), .1, u], [s * (half + .65), .2, u], [s * (half + 1.0), .58, u]], .16, { m: 'frame', n: 6 }); k.at(s * (half + 1.02), .62, u, () => ball(k, .24, { m: 'trim', n: 6 })) }
      }
    }
    // the canvas sags between the poles
    const mid = (W + .15) / 2, p = [[.15, .14], [mid - .5, -.08], [mid + .5, -.08], [W, .14], [W, 0], [mid + .5, -.22], [mid - .5, -.22], [.15, 0]]
    slice(k, p, L - .5, { m: cloth, b: .04 })
    if (f === 'empire') for (const s of [1, -1]) k.at(s * (half - .5), .1, mid, () => slice(k, [[-W * .42, -.1], [W * .42, -.1], [W * .42, .04], [-W * .42, .04]], .42, { m: 'frame', b: .03 }))
    else for (const x of [-half + .5, half - .5]) k.at(x, .06, mid, () => k.box(.26, .12, W * .9, { m: pick(f, 'main', 'main', 'frame'), b: .03 }))
    // the roll: a blanket, tied twice
    k.at(half - 1.25, .48, .1, () => {
      k.lathe([[0, 0], [.46, 0], [.54, .1], [.54, W - .1], [.46, W], [0, W]], { axis: 'z', n: pick(f, 14, 10, 6), m: pick(f, 'panel', 'main', 'panel'), hi: [1, 3] })
      for (const v of [.45, W - .45]) k.at(0, 0, v, () => k.lathe([[.5, -.14], [.62, -.11], [.62, .11], [.5, .14]], { axis: 'z', n: pick(f, 14, 10, 6), m: pick(f, 'trim', 'trim', 'trim') }))
      k.lathe([[0, -.04], [.3, -.03], [.34, 0], [0, 0]], { axis: 'z', n: 10, m: 'accent' })
    })
    // a kit bag at the other end
    k.at(-half + 1.15, .14, mid, () => { k.box(1.1, .7, 1.2, { foot: true, m: pick(f, 'main', 'panel', 'main'), b: .2 }); k.at(0, .7, 0, () => k.box(.5, .2, 1.26, { foot: true, m: 'frame', b: .06 })) })
  }, [.52, 0, 0])
}

// the wing over each aircraft: where the side mount is [x, y, z, size] and where a grip can hang from [out, under]
const AIR = {
  'fixed-wing': { soviet: [3.16, 5.59, .29, .7, 4.2, 6.2], allied: [2.93, 5.44, .59, .66, 4.0, 6.4], empire: [2.75, 5.75, -.6, .64, 3.3, 6.95] },
  rotorcraft: { soviet: [2.96, 5.89, .09, .62, 3.9, 6.6], allied: [2.56, 5.44, -.21, .6, 3.8, 6.35], empire: [2.56, 5.9, -.46, .6, 3.3, 7.05] },
}
/** Two grips that hang on straps from under a wing. */
const wingHooks = (k, o) => {
  const f = side3(o.side), a = (AIR[o.plan] ?? AIR['fixed-wing'])[f], [sx, sy, , s, ux, uy] = a
  const z = (ux - sx) / s + .45, up = (uy - sy) / s + .1, y = up - 1.4
  // the pylon and the bar, fore and aft
  beam(k, [0, up, z - .4], [0, y, z], pick(f, .8, .6, .7), pick(f, .9, 1.15, .8), { m: 'main', b: .16 })
  wall(k, rect(.7, .7, .18), .2, { m: 'frame', b: .05 })
  beam(k, [0, 0, .1], [0, y + .1, z - .1], .32, .32, { m: 'frame', b: .06 })
  bar(k, [-2.5, y, z], [2.5, y, z], .27, { m: pick(f, 'metal', 'metal', 'frame'), n: pick(f, 12, 8, 6) })
  for (const x of [-2.15, 2.15]) {
    k.at(x, y, z, () => {
      k.lathe([[0, -.4], [.42, -.34], [.42, .34], [0, .4]], { axis: 'x', n: pick(f, 12, 10, 6), m: 'trim' })
      k.at(0, -1.0, 0, () => k.box(.6, 1.8, .34, { m: pick(f, 'rubber', 'rubber', 'panel'), b: .08 }))
      k.at(0, -1.15, 0, () => k.box(.76, .42, .5, { m: 'metal', b: .1 }))
      const grip = 'trim', at = -1.9
      if (f === 'soviet') k.tube([[0, at + .1, 0], [-1.0, at - 1.15, 0], [-.6, at - 1.4, 0], [.6, at - 1.4, 0], [1.0, at - 1.15, 0], [0, at + .1, 0]], .32, { m: grip, n: 8, step: 3 })
      else if (f === 'allied') { beam(k, [0, at, 0], [0, at - .9, 0], .42, .42, { m: 'metal', b: .08 }); bar(k, [-1.05, at - 1.05, 0], [1.05, at - 1.05, 0], .34, { m: grip }); for (const u of [-1.1, 1.1]) k.at(u, at - 1.05, 0, () => k.lathe([[.55, -.16], [.55, .16], [0, .22]], { axis: 'x', n: 14, m: 'accent' }), [0, u > 0 ? 0 : PI, 0]) }
      else { k.tube(Array.from({ length: 7 }, (_, i) => { const q = i / 6 * PI * 2; return [sin(q) * .92, at - .8 + cos(q) * .92, 0] }), .29, { m: grip, n: 6, step: 1 }); k.at(0, at - 1.82, 0, () => k.lathe([[.14, 0], [.36, -.62], [.18, -.86], [0, -.66]], { n: 6, m: 'main' })) }
    })
  }
}

// how far a beast's middle is from its side mount and how high its back is there: [infantry], [others]
const BACK = { soviet: [[2.8, 2.85], [3.5, 3.55]], allied: [[1.65, 1.75], [1.95, 1.95]], empire: [[1.55, 1.7], [1.8, 1.95]] }
/** Half a saddle over a beast's back: blanket, leather flap, horn, high back, hand grip and stirrup. The other side is its mirror. */
const saddle = (k, o) => {
  const f = side3(o.side), [c, h] = BACK[f][o.cls === 'infantry' ? 0 : 1], fwd = -(o.d ?? 1)
  // the flank plates of some beasts stand further out than others: the flap goes over them
  const e = pick(f, .1, .95, .85)
  // the drape in cross section, [out, up]: from the middle of the back down the flank
  const drape = (lift, t, low) => [[-c, h + lift], [-c * .45, h + lift - .05], [.55 + e * .7, h * .66 + lift], [1.2 + e + lift * .7, .5], [1.5 + e + lift * .6, low], [1.5 + e + lift * .6 - t, low], [1.2 + e + lift * .7 - t, .4], [.55 + e * .7 - t * .7, h * .66 + lift - t], [-c * .45, h + lift - t - .05], [-c, h + lift - t]]
  // the blanket shows round the leather as a bright border
  slice(k, drape(.22, .34, -1.3), 4.0, { m: pick(f, 'accent', 'accent', 'frame'), b: .1 })
  slice(k, drape(.52, .34, -.8), 2.9, { m: pick(f, 'frame', 'frame', 'main'), b: .14 })
  for (const x of [-1.93, 1.93]) slice(k, [[1.34 + e, -.98], [1.72 + e, -.98], [1.72 + e, -1.34], [1.34 + e, -1.34]], .24, { m: 'trim', b: .05 })
  if (f === 'soviet') k.bolts([[-1.15, .35, 1.8 + e], [1.15, .35, 1.8 + e], [-1.15, -.45, 1.9 + e], [1.15, -.45, 1.9 + e]], .17, { dir: 'z', m: 'trim' })
  else if (f === 'allied') for (let i = 0; i < 3; i++) k.at(-.7 + i * .7, -.2, 1.84 + e, () => wall(k, [[-.28, -.42], [0, -.6], [.3, .44], [.02, .56]], .12, { m: i === 1 ? 'trim' : 'main', b: .03 }))
  else k.at(0, .1, 1.86 + e, () => bloom(k, .72, 'trim', .14))
  // at the back of the seat a high curved rest, at the front a horn
  const top = h + .5, mid = -c * .5
  k.at(-fwd * 1.3, top - .15, mid, () => slice(k, [[-c * .48, .1], [c * .45, -.15], [c * .5 + .25, .05], [c * .3, .9], [-c * .48, 1.3]], .55, { m: pick(f, 'frame', 'frame', 'main'), b: .16 }))
  k.at(-fwd * 1.3, top - .15, mid, () => k.tube([[0, 1.45, -c * .46], [0, 1.05, c * .3], [0, .2, c * .5 + .3]], .22, { m: 'trim', n: 8, step: 4 }))
  k.at(fwd * 1.25, top, -c + .1, () => {
    k.lathe([[.5, 0], [.34, .5], [.3, .9]], { n: pick(f, 12, 10, 6), m: pick(f, 'frame', 'metal', 'frame') })
    k.at(0, 1.1, 0, () => ball(k, .46, { m: 'trim', n: pick(f, 12, 10, 6) }))
  })
  // a hand grip on the flank flap, for the one who walks beside
  const g = .8 * fwd
  k.tube([[g - .7, .6, 1.5 + e], [g - .55, 1.35, 2.05 + e], [g + .55, 1.35, 2.05 + e], [g + .7, .6, 1.5 + e]], .22, { m: pick(f, 'trim', 'accent', 'trim'), n: 8, step: 3 })
  // the stirrup on its strap
  k.at(-.3 * fwd, -1.6, 1.62 + e, () => k.box(.4, 1.3, .22, { m: 'rubber', b: .06 }))
  k.at(-.3 * fwd, -2.6, 1.62 + e, () => {
    if (f === 'soviet') k.tube([[0, .42, 0], [-.66, -.24, 0], [-.55, -.5, 0], [.55, -.5, 0], [.66, -.24, 0], [0, .42, 0]], .2, { m: 'metal', n: 8, step: 2 })
    else if (f === 'allied') { for (const s of [1, -1]) beam(k, [0, .42, 0], [s * .66, -.42, 0], .26, .26, { m: 'metal', b: .05 }); beam(k, [-.82, -.48, 0], [.82, -.48, 0], .6, .24, { m: 'trim', b: .06 }) }
    else k.tube(Array.from({ length: 7 }, (_, i) => { const q = i / 6 * PI * 2; return [sin(q) * .58, -.1 + cos(q) * .58, 0] }), .19, { m: 'metal', n: 6, step: 1 })
  })
}

parts.rails = (k, o) => ({ 'stretcher-rails': stretcher, 'wing-hooks': wingHooks, 'saddle-rails': saddle }[o.id] ?? grabRails)(k, o)

// ---------------------------------------------------------------- covers
/** One three-cornered face in a colour, seen from both sides: the under side is a little lower and in another colour. */
const sheet = (k, a, b, c, m, under, t = .16) => {
  k.lathe([[0, 0]], { m }); k.tri(a, b, c)
  const low = ([x, y, z]) => [x, y - t, z]
  k.lathe([[0, 0]], { m: under }); k.tri(low(a), low(c), low(b))
}
/** A domed canopy with n gores around 0, 0, 0 (its rim). lift: how far the rim curls at the corners. */
const canopy = (k, n, R, h, lift, sag, colour, under, rim, rib) => k.one(() => {
  const at = (j, r, y) => { const a = j / n * PI * 2; return [sin(a) * r, y, cos(a) * r] }
  const top = [0, h, 0], edge = []
  bar(k, [0, -.2, 0], [0, h + .05, 0], .2, { m: rib, n: 6 })
  for (let i = 0; i < n; i++) {
    const m = colour(i), P = at(i, R, lift), Q = at(i + 1, R, lift), M = at(i + .5, R * cos(PI / n) * .97, sag), A = at(i, R * .56, h * .72), B = at(i + 1, R * .56, h * .72)
    sheet(k, top, A, B, m, under); sheet(k, A, P, M, m, under); sheet(k, A, M, B, m, under); sheet(k, B, M, Q, m, under)
    edge.push(P, M)
  }
  k.tube([...edge, edge[0]], .15, { m: rim, n: 6, step: 1 })
  for (let i = 0; i < n; i++) k.tube([at(i, 0, h + .06), at(i, R * .56, h * .72 + .09), at(i, R + .1, lift + .09)], .12, { m: rib, n: 6, step: 3 })
})

/** A great umbrella on a jointed mast: it leans out over the ground beside the unit, where friends walk. */
const foldingRoof = (k, o) => {
  const f = side3(o.side), walker = o.cls === 'walker' || !!WALK[o.plan]
  const C = walker ? [4.6, 3.6, -2.4] : [4.3, 3.1, -1.8], E = walker ? [1.3, 2.3, -2.0] : [1.4, 1.8, -1.7], R = walker ? 5.0 : 4.1
  // the foot on the roof, the mast with its elbow, a ram that opens it
  k.lathe([[0, -.3], [.95, -.3], [.95, .25], [.7, .55], [0, .55]], { n: pick(f, 14, 16, 6), m: 'frame', hi: [2] })
  bar(k, [0, .4, 0], E, .3, { m: pick(f, 'metal', 'metal', 'frame'), n: pick(f, 12, 4, 6) })
  ram(k, [E[0] * .1 - .1, .3, .9], [E[0] * .82, E[1] * .82, E[2] * .82 + .1], .17, f)
  k.at(E[0], E[1], E[2], () => ball(k, .46, { m: 'trim', n: pick(f, 12, 10, 6) }))
  bar(k, E, [C[0], C[1] + .3, C[2]], .26, { m: pick(f, 'metal', 'metal', 'frame'), n: pick(f, 12, 4, 6) })
  k.at(C[0], C[1], C[2], () => k.at(0, 0, 0, () => {
    k.lathe([[0, -.5], [.4, -.4], [.4, .2], [0, .3]], { n: 10, m: 'trim' })
    if (f === 'soviet') { // eight gores, red and cream, brass on the tips and a finial
      canopy(k, 8, R, 1.7, 0, -.34, i => (i % 2 ? 'accent' : 'main'), 'panel', 'trim', 'frame')
      k.around(8, () => k.at(0, 0, R + .06, () => ball(k, .26, { m: 'trim', n: 8 })))
      k.at(0, 1.66, 0, () => { k.lathe([[0, 0], [.62, 0], [.5, .26], [.2, .34], [.14, .7], [0, .72]], { n: 12, m: 'trim', hi: [1] }); k.at(0, .86, 0, () => ball(k, .28, { m: 'trim', n: 8 })) })
    } else if (f === 'allied') { // ten gores cut to points, blue and white, a spike on top
      canopy(k, 10, R, 1.35, .12, -.62, i => (i % 2 ? 'accent' : 'main'), 'panel', 'trim', 'metal')
      k.at(0, 1.3, 0, () => { k.lathe([[0, 0], [.7, 0], [.6, .24], [0, .34]], { n: 20, m: 'main', hi: [1] }); k.lathe([[.22, .3], [0, 1.3]], { n: 4, m: 'trim' }) })
    } else { // a parasol of two tiers with its corners turned up
      canopy(k, 6, R, 1.5, .55, -.2, i => (i % 2 ? 'main' : 'accent'), 'panel', 'frame', 'frame')
      k.at(0, 1.55, 0, () => k.at(0, 0, 0, () => canopy(k, 6, R * .46, .95, .36, -.08, () => 'frame', 'panel', 'main', 'main'), [0, PI / 6, 0]))
      k.around(6, () => k.at(0, .5, R + .04, () => { ball(k, .24, { m: 'trim', n: 6 }); k.at(0, -.2, 0, () => k.lathe([[0, -.95], [.24, -.8], [.1, 0]], { n: 6, m: 'trim' })) }))
      k.at(0, 2.45, 0, () => k.lathe([[0, 0], [.34, .1], [.44, .42], [.16, .72], [.08, 1.2], [0, 1.25]], { n: 6, m: 'trim' }))
    }
  }, [.06, 0, -.17]))
}

/** A leaf or plate that hangs from 0, 0 and ends in a point, facing +z. */
const hanging = (k, shape, w, l, m, t = .22) => wall(k, shape.map(([x, y]) => [x * w, y * l]), t, { m, b: .06 })

/** Three long plates on each shoulder that hang like folded wings behind the arms. */
const wingCloak = (k, o) => {
  const f = side3(o.side), d = o.d ?? 1, spider = o.plan === 'spider-frame'
  k.at(0, 0, 0, () => {
    // the hinge on the shoulder and the bar the plates hang from
    k.at(.4, .5, .1, () => wall(k, rect(1.2, 1.0, .25), .5, { m: 'frame', b: .1 }))
    bar(k, [.4, .7, .5], [2.2, 1.0, 1.5], .34, { m: 'frame' })
    hinge(k, [1.6, .9, 1.3], .62, .8, f)
    const L = spider ? 6.2 : HULL[o.plan] ? 5.6 : 8.4
    for (const [i, turn] of [.14, .5, .86].entries()) {
      const l = L - i * .9
      k.at(.9 + i * .75, 1.0 + i * .06, 1.15 + i * .5, () => k.at(0, 0, 0, () => {
        if (f === 'soviet') { // cast shields, each with a gold hem and rivets
          hanging(k, [[-.34, 0], [.34, 0], [.55, -.2], [.55, -.8], [0, -1], [-.55, -.8], [-.55, -.2]], 2.3, l, i === 1 ? 'metal' : 'main', .32)
          k.tube([[-1.1, -l * .8, .2], [0, -l, .2], [1.1, -l * .8, .2]], .17, { m: 'trim', n: 6, step: 1 })
          k.at(0, 0, .3, () => wall(k, [[-.3, -.6], [.3, -.6], [.3, -l * .72], [0, -l * .82], [-.3, -l * .72]], .12, { m: 'panel', b: .04 }))
          k.bolts([[-.75, -.6, .32], [.75, -.6, .32], [-.75, -l * .72, .32], [.75, -l * .72, .32]], .19, { dir: 'z', m: 'trim' })
        } else if (f === 'allied') { // flight feathers, cut slantwise
          hanging(k, [[-.4, 0], [.4, 0], [.52, -.66], [.3, -.84], [.34, -.86], [-.5, -1], [-.5, -.3]], 2.3, l, i === 1 ? 'metal' : 'accent', .26)
          k.at(0, 0, .26, () => hanging(k, [[-.12, 0], [.12, 0], [.06, -.78], [-.14, -.84]], 2.3, l, i === 1 ? 'accent' : 'main', .12))
          k.at(0, -l * .9, .14, () => hanging(k, [[-.46, 0], [.24, .03], [-.5, -.1]], 2.3, l, 'trim', .34))
        } else { // petals with a notch, cream in a purple rim
          hanging(k, [[-.24, 0], [.24, 0], [.56, -.36], [.5, -.72], [.24, -1], [0, -.87], [-.24, -1], [-.5, -.72], [-.56, -.36]], 2.0, l, 'frame', .22)
          k.at(0, -.3, .2, () => hanging(k, [[-.18, 0], [.18, 0], [.42, -.34], [.36, -.68], [.18, -.9], [0, -.8], [-.18, -.9], [-.36, -.68], [-.42, -.34]], 2.0, l * .92, 'main', .12))
          if (i === 0) k.at(0, -1.0, .36, () => bloom(k, .5, 'trim', .1))
        }
      }, [-.34, 0, turn]))
    }
  }, [0, 0, 0], [d, 1, 1])
}

const leafShape = [[-.12, 0], [.12, 0], [.42, -.26], [.5, -.52], [.3, -.78], [0, -1], [-.3, -.78], [-.5, -.52], [-.42, -.26]]
/** A cape of broad leaves: over the shoulders and down behind the pack, one half for each side. */
const leafCape = (k, o) => {
  const f = side3(o.side), suit = o.plan === 'power-suit', P = PACK[suit ? 'power-suit' : 'humanoid'][f]
  const back = ({ humanoid: { soviet: -2.8, allied: -2.4, empire: -2.6 }, 'power-suit': { soviet: -3.9, allied: -3.6, empire: -3.1 } })[suit ? 'power-suit' : 'humanoid'][f] - .15
  const s = suit ? { x: 5.2, y: 3.2, z: 0, k: .66 } : { x: 3.7, y: 2.4, z: 0, k: .55 }, w = suit ? 1.45 : 1, up = suit ? .6 : 0
  const colours = pick(f, ['metal', 'trim', 'main', 'frame', 'trim'], ['main', 'metal', 'panel', 'accent', 'main'], ['main', 'panel', 'accent', 'frame', 'panel'])
  const leaf = (x, y, z, len, wide, turn, tip, i) => k.at(x, y, z, () => k.at(0, 0, 0, () => {
    hanging(k, leafShape, wide, len, colours[i % colours.length], .2)
    k.at(0, -.1, -.1, () => hanging(k, [[-.05, 0], [.05, 0], [0, -1]], 1.6, len * .78, pick(f, 'trim', 'metal', 'trim'), .08))
  }, [tip, 0, turn]))
  world(k, o, s, () => {
    // rows from the bottom to the top, so that each one lies on the one below
    let n = 0
    for (const [row, y, x1, z] of [[3, .8, 2.9, -.45], [2, 1.9, 2.7, -.25], [1, 3.0, 2.4, -.05], [0, 4.0, 2.2, .35]]) {
      for (let i = 0; i < 3; i++) {
        const x = (.45 + i * x1 * .4) * w
        leaf(x, y + up - (i === 2 ? .2 : 0), back + z - (i % 2) * .12, 2.3 - (i === 2 ? .2 : 0), 1.75 * w, i * .34 + (row % 2) * .08, .6, n++)
      }
    }
    // the collar: leaves that lie over the shoulders towards the front
    for (const [x, z, turn] of [[1.6, -1.2, .25], [2.7, -.7, .85], [3.1, .2, 1.35]]) k.at(x * w, 3.95 + up * .5, z, () => k.at(0, 0, 0, () => hanging(k, leafShape, 1.35 * w, 1.9, colours[n++ % colours.length], .2), [-PI / 2 + .42, turn, 0]))
  })
}

/** A second pair of wings, behind the first, on pivots at the sides of the tail, swung half back. */
const swingWings = (k, o) => {
  const f = side3(o.side), [sx, sy, sz, ks] = (AIR[o.plan] ?? AIR['fixed-wing'])[f], y = sy + .5
  world(k, o, { x: sx, y: sy, z: sz, k: ks }, () => {
    // the pivot: a fairing against the body, a drum with a cap
    k.at(1.3, y - .1, -3.7, () => k.plate(pick(f, rect(1.7, 2.9, .5), [[-.85, -1.6], [.85, -.9], [.85, 1.2], [-.85, 1.6]], hex(1.9, 3.1, .7)), .5, { m: 'frame', b: .16 }))
    // the blade seen from above: [out, forward]
    const W = pick(f, [[1.2, -2.6], [2.4, -2.7], [8.3, -5.5], [8.7, -7.1], [7.3, -7.2], [1.2, -4.9]],
      [[1.2, -2.6], [2.5, -2.6], [5.6, -4.3], [5.5, -4.6], [8.8, -6.6], [8.4, -7.3], [4.6, -6.0], [1.2, -5.0]],
      [[1.2, -2.6], [2.6, -2.5], [5.6, -3.9], [8.6, -5.4], [9.0, -8.0], [7.6, -6.6], [5.0, -6.3], [1.2, -4.9]])
    k.at(0, y, 0, () => k.plate(W, .28, { m: 'main', b: .1 }))
    k.at(0, y + .24, 0, () => k.plate(pick(f, [[2.1, -3.5], [6.6, -5.8], [6.8, -6.4], [2.0, -4.3]], [[2.1, -3.4], [6.4, -5.7], [6.1, -6.1], [2.0, -4.3]], [[2.1, -3.4], [6.6, -5.3], [6.4, -5.9], [2.0, -4.2]]), .1, { m: pick(f, 'panel', 'accent', 'frame'), b: .03 }))
    const tip = pick(f, [[7.0, -4.9], [8.3, -5.5], [8.7, -7.1], [7.3, -7.2]], [[7.2, -5.6], [8.8, -6.6], [8.4, -7.3], [6.8, -6.7]], [[7.3, -4.75], [8.6, -5.4], [9.0, -8.0], [7.6, -6.6]])
    k.at(0, y - .03, 0, () => k.plate(tip, .34, { m: 'trim', b: .08 }))
    bar(k, [1.5, y + .14, -2.6], [pick(f, 8.3, 5.5, 5.6), y + .14, pick(f, -5.45, -4.3, -3.9)], .17, { m: pick(f, 'metal', 'metal', 'frame'), n: 6 })
    k.at(1.75, y + .2, -3.7, () => { k.lathe([[0, -.1], [.66, -.1], [.66, .28], [.5, .42], [0, .42]], { n: pick(f, 14, 18, 6), m: 'metal', hi: [2] }); k.lathe([[.34, .4], [.3, .58], [0, .6]], { n: pick(f, 10, 12, 6), m: 'trim' }) })
    if (f === 'soviet') for (const [x, z] of [[3.4, -4.0], [4.7, -4.6], [6.0, -5.2]]) k.at(x, y + .34, z, () => k.bolts([[0, 0, 0]], .13, { m: 'trim' }))
  })
}

parts.roof = (k, o) => ({ 'wing-cloak': wingCloak, 'leaf-cape': leafCape, 'swing-wings': swingWings }[o.id] ?? foldingRoof)(k, o)

// ---------------------------------------------------------------- arms
/** A lens in a hooded drum, looking to +z. */
const lens = (k, f, r) => {
  k.lathe([[0, -r * 1.2], [r * .8, -r * 1.1], [r, -r * .7], [r, r * .5], [0, r * .5]], { axis: 'z', n: pick(f, 14, 16, 6), m: 'main', hi: [2] })
  k.lathe([[r * 1.14, r * .28], [r * 1.18, r * .86], [r * .92, r * .86], [r * .84, r * .46]], { axis: 'z', n: pick(f, 14, 16, 6), m: 'trim', hi: [1] })
  k.lathe([[0, r * .74], [r * .46, r * .68], [r * .76, r * .5], [0, r * .46]], { axis: 'z', n: 14, m: 'glass' })
  k.at(-r * .2, r * .22, r * .76, () => wall(k, rect(r * .22, r * .22, r * .07), .04, { m: 'accent', b: 0 }))
}
/** A jointed feeler from the nose that bends round a corner, with a lens and two whiskers at its end. */
const probeArm = (k, o) => {
  const f = side3(o.side)
  const P = [[1.3, .2, .2], [2.1, 2.5, 1.2], [2.7, 3.0, 3.8], [5.3, 2.8, 4.1]]
  k.at(1.3, .1, 0, () => wall(k, pick(f, rect(1.6, 1.5, .4), [[-.8, -.75], [.5, -.75], [.8, -.45], [.8, .75], [-.5, .75], [-.8, .45]], hex(1.8, 1.5, .45)), .4, { m: 'frame', b: .1 }))
  for (let i = 0; i < 3; i++) {
    const a = P[i], b = P[i + 1], r = .48 - i * .05
    if (f === 'soviet') { bar(k, a, b, r, { m: 'metal', n: 12 }); span(k, a, b, l => k.at(0, 0, l * .42, () => k.lathe([[0, 0], [r + .14, 0], [r + .14, l * .2], [0, l * .2]], { axis: 'z', n: 12, m: 'main', hi: [1] }))) }
    else if (f === 'allied') { beam(k, a, b, r * 1.7, r * 1.9, { m: 'metal', b: .1 }); span(k, a, b, l => k.at(0, r, l / 2, () => k.box(r * 1.2, .24, l * .55, { m: 'main', b: .07 }))) }
    else span(k, a, b, l => k.lathe([[0, 0], [r * .7, 0], [r * 1.5, l * .38], [r * .8, l], [0, l]], { axis: 'z', n: 6, m: i === 1 ? 'frame' : 'main' }))
  }
  P.slice(0, 3).forEach((p, i) => { k.at(p[0], p[1], p[2], () => ball(k, .72 - i * .06, { m: i ? 'trim' : 'frame', n: pick(f, 12, 10, 6) })) })
  // the head looks ahead from well out to the side
  k.at(P[3][0] + .45, P[3][1], P[3][2], () => k.at(0, 0, 0, () => {
    lens(k, f, 1.35)
    for (const s of [1, -1]) { k.tube([[.55, s * .5, -.2], [1.25, s * 1.1, .5], [1.55, s * 1.25, 1.5]], .13, { m: pick(f, 'trim', 'metal', 'frame'), n: 6, step: 3 }); k.at(1.55, s * 1.25, 1.55, () => ball(k, .24, { m: 'trim', n: 8 })) }
  }, [0, .12, 0]))
  // the cable that follows it
  k.tube([[.9, -.1, .5], [1.0, 1.4, .9], [1.9, 2.0, 2.4], [2.6, 2.1, 3.8], [4.6, 1.9, 4.0]], .14, { m: 'rubber', n: 6, step: 5 })
}

/** A small crane on one shoulder: a mast, a jib that reaches forward, a wire and a great hook. */
const shoulderCrane = (k, o) => {
  // it takes the place of one arm, so it stands on one side only
  if ((o.d ?? 1) < 0) return
  k.at(0, 0, 0, () => crane(k, side3(o.side)), [0, 0, 0], 1.32)
}
/** The crane itself. +x of its frame is towards the back of the unit, +z out. */
function crane(k, f) {
  const z = 1.6
  wall(k, rect(1.6, 1.4, .35), .5, { m: 'frame', b: .1 })
  beam(k, [0, 0, .2], [0, .5, z], 1.0, .8, { m: 'frame', b: .14 })
  k.at(0, .4, z, () => k.lathe([[0, -.3], [.95, -.3], [.95, .25], [.7, .5], [0, .5]], { n: pick(f, 14, 16, 6), m: 'metal', hi: [2] }))
  const M = [.3, 4.1, z], J = [-4.8, 5.4, z], A = [-.1, 3.3, z]
  beam(k, [0, .7, z], M, .9, .9, { m: 'main', b: .2 })
  k.at(M[0], M[1] + .2, z, () => ball(k, .56, { m: 'trim', n: pick(f, 12, 10, 6) }))
  // the winch behind the mast
  drum(k, [1.0, 1.3, z], .66, 1.0, { m: 'trim' })
  for (const s of [1, -1]) k.at(1.0, 1.3, z + s * .58, () => k.lathe([[0, -.09], [.86, -.09], [.86, .09], [0, .09]], { axis: 'z', n: pick(f, 12, 14, 6), m: 'frame' }))
  beam(k, [0, .9, z], [1.0, 1.3, z], .4, .4, { m: 'frame', b: .08 })
  if (f === 'soviet') { // a lattice jib
    const top = [M[0], M[1] + .1, z], low = [A[0] - .4, A[1] - .4, z]
    bar(k, top, J, .32, { m: 'trim' }); bar(k, low, J, .32, { m: 'trim' })
    for (let i = 1; i < 6; i++) { const t = i / 6, u = (i - .5) / 6, p = top.map((v, q) => v + (J[q] - v) * t), q2 = low.map((v, q) => v + (J[q] - v) * u); bar(k, p, q2, .2, { m: 'main', n: 6 }) }
  } else if (f === 'allied') { // one swept box beam with feather cuts
    span(k, A, J, l => slice(k, [[0, -.55], [l, -.2], [l + .25, .2], [l * .7, .42], [l * .6, .28], [l * .46, .58], [l * .36, .42], [l * .2, .75], [0, .7]], .85, { m: 'main', b: .14 }))
    bar(k, [M[0], M[1] + .3, z], [J[0] + 1.4, J[1] - .1, z], .15, { m: 'metal', n: 4 })
  } else { // a bowed neck of tapering sections
    const pts = [A, [-1.2, 5.0, z], [-3.0, 6.0, z], J]
    for (let i = 0; i < 3; i++) span(k, pts[i], pts[i + 1], l => { k.lathe([[0, 0], [.6 - i * .09, 0], [.72 - i * .11, l * .3], [.44 - i * .07, l], [0, l]], { axis: 'z', n: 6, m: 'main' }); k.at(0, 0, l * .02, () => k.lathe([[.72 - i * .11, -.18], [.84 - i * .11, 0], [.72 - i * .11, .18]], { axis: 'z', n: 6, m: 'frame' })) })
  }
  ram(k, [-.5, 1.6, z], [A[0] + (J[0] - A[0]) * .36, A[1] + (J[1] - A[1]) * .36 - .2, z], .22, f)
  bar(k, [M[0], M[1], z], [1.0, 1.9, z], .1, { m: 'ink', n: 6 })
  // the sheave at the tip, the wire and the hook
  drum(k, [J[0], J[1], z], .66, .8, { m: 'metal' })
  bar(k, [J[0] - .5, J[1], z], [J[0] - .5, 1.4, z], .15, { m: 'ink', n: 6 })
  k.at(J[0] - .5, 1.15, z, () => {
    k.lathe([[0, -.5], [.44, -.4], [.5, .2], [.2, .5], [0, .5]], { n: pick(f, 12, 8, 6), m: 'trim', hi: [2] })
    k.tube([[0, -.4, 0], [0, -1.0, 0], [-.35, -1.6, 0], [-1.0, -1.65, 0], [-1.35, -1.15, 0], [-1.15, -.7, 0]], .36, { m: pick(f, 'metal', 'metal', 'trim'), n: 8, step: 4 })
  })
}

parts.arm = (k, o) => (o.id === 'shoulder-crane' ? shoulderCrane : probeArm)(k, o)

// ---------------------------------------------------------------- what trails behind
// At the rear +Z points back. The ground is this far under the mount.
const groundAt = o => { if (!OWN[o.plan]) return -hullOf(o).rearY; const [y, size] = OWN[o.plan][side3(o.side)].rear; return -y / size }
/** The coupling on the back of the hull. */
const hitch = (k, f, y = -.6) => {
  k.at(0, 0, -.9, () => wall(k, pick(f, rect(2.2, 1.1, .2), [[-1.1, -.55], [.8, -.55], [1.1, -.2], [1.1, .55], [-.8, .55], [-1.1, .2]], hex(2.6, 1.2, .4)).map(([x, v]) => [x, v + y]), 1.25, { m: 'frame', b: .1 }))
  k.at(0, y, .5, () => k.lathe([[.4, -.3], [.4, .3], [0, .34]], { n: pick(f, 12, 14, 6), m: 'trim', hi: [1] }))
}
/** A road wheel with its axle along x, the hub on the +x or -x face. */
const trailerWheel = (k, f, x, y, z, R) => {
  k.at(x, y, z, () => {
    k.lathe([[R * .55, -.42], [R * .86, -.45], [R, -.28], [R, .28], [R * .86, .45], [R * .55, .42]], { axis: 'x', n: 16, m: 'rubber' })
    const s = Math.sign(x)
    k.at(s * .2, 0, 0, () => k.at(0, 0, 0, () => {
      if (f === 'empire') { k.lathe([[0, 0], [R * .62, 0], [R * .62, .2], [0, .24]], { axis: 'z', n: 16, m: 'main' }); k.at(0, 0, .24, () => bloom(k, R * .55, 'trim', .08)) }
      else k.lathe([[0, 0], [R * .62, 0], [R * .6, .2], [R * .26, .26], [R * .2, .44], [0, .44]], { axis: 'z', n: pick(f, 8, 16, 6), m: 'main', hi: [1] })
      if (f === 'soviet') for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(cos(a) * R * .42, sin(a) * R * .42, .24, () => k.bolts([[0, 0, 0]], .12, { dir: 'z', m: 'trim' })) }
      else if (f === 'allied') k.lathe([[R * .27, .26], [R * .22, .5], [0, .52]], { axis: 'z', n: 12, m: 'trim' })
    }, [0, s * PI / 2, 0]))
  })
}

/** A shell that stands on its base. */
const shell = (k, f, h, r) => {
  const body = pick(f, 'trim', 'metal', 'accent'), tip = pick(f, 'accent', 'trim', 'trim'), n = pick(f, 12, 14, 6)
  k.lathe([[0, 0], [r * 1.12, 0], [r * 1.12, .2], [r, .24], [r, h * .62], [0, h * .62]], { n, m: body, hi: [2] })
  k.lathe([[r * 1.08, h * .46], [r * 1.08, h * .58]], { n, m: pick(f, 'main', 'main', 'frame') })
  k.lathe([[r, h * .62], [r * .9, h * .74], [r * .56, h * .9], [r * .14, h], [0, h]], { n, m: tip })
}

/** A two wheeled trailer full of standing shells, on a drawbar. */
const ammoTrailer = (k, o) => {
  const f = side3(o.side), G = groundAt(o), R = 1.3, z = 4.9, floor = G + 1.3, W = 3.7, L = 3.9
  hitch(k, f)
  for (const x of [-1.2, 1.2]) beam(k, [x, floor - .1, z - L / 2 + .2], [0, -.6, .55], .4, .36, { m: 'frame', b: .1 })
  beam(k, [-1.3, floor - .1, z - L / 2 - .1], [1.3, floor - .1, z - L / 2 - .1], .3, .3, { m: 'metal', b: .07 })
  // a leg under the drawbar
  const at = -.6 + (floor + .5) * (2.0 - .55) / (z - L / 2 - .35)
  bar(k, [-.8, at, 2.0], [.8, at, 2.0], .18, { m: 'metal' })
  bar(k, [0, at, 2.0], [0, G + .1, 2.0], .2, { m: 'metal' })
  k.at(0, G, 2.0, () => k.lathe([[0, 0], [.46, 0], [.46, .16], [0, .2]], { n: 10, m: 'frame' }))
  bar(k, [-2.2, G + R, z], [2.2, G + R, z], .24, { m: 'metal' })
  for (const x of [-2.32, 2.32]) {
    trailerWheel(k, f, x, G + R, z, R)
    // a guard over the wheel
    k.at(x, 0, z, () => slice(k, [[-R - .35, G + R + .5], [-R * .55, G + R * 2 + .24], [R * .55, G + R * 2 + .24], [R + .35, G + R + .5], [R + .06, G + R + .5], [R * .45, G + R * 2 + .02], [-R * .45, G + R * 2 + .02], [-R - .06, G + R + .5]], 1.1, { m: 'main', b: .07 }))
  }
  // the tub
  k.at(0, floor, z, () => {
    const out = pick(f, rect(W, L, .45), [[-W / 2, -L / 2 + .6], [-W / 2 + .9, -L / 2 - .25], [W / 2 - .9, -L / 2 - .25], [W / 2, -L / 2 + .6], [W / 2, L / 2], [-W / 2, L / 2]], [[-W / 2 + .7, -L / 2], [W / 2 - .7, -L / 2], [W / 2, 0], [W / 2 - .7, L / 2], [-W / 2 + .7, L / 2], [-W / 2, 0]])
    k.plate(out, .4, { m: 'frame', b: .1 })
    // low walls, open at the top
    out.forEach((a, i) => { const b = out[(i + 1) % out.length]; beam(k, [a[0], .75, a[1]], [b[0], .75, b[1]], .28, .8, { m: 'main', b: .08 }); beam(k, [a[0], 1.2, a[1]], [b[0], 1.2, b[1]], .34, .2, { m: pick(f, 'trim', 'trim', 'frame'), b: .05 }) })
    for (const [x, zz] of [[-1.06, -.9], [0, -.9], [1.06, -.9], [-1.06, .85], [0, .85], [1.06, .85]]) k.at(x, .4, zz, () => shell(k, f, zz < 0 ? 2.55 : 2.9, .46))
    if (f === 'soviet') for (const s of [1, -1]) k.bolts([[s * (W / 2 + .14), .72, -1.2], [s * (W / 2 + .14), .72, 0], [s * (W / 2 + .14), .72, 1.2]], .15, { dir: 'x', m: 'trim' })
    else if (f === 'empire') k.at(0, .78, L / 2 + .15, () => bloom(k, .6, 'trim', .1))
    else for (let i = 0; i < 3; i++) k.at(-.7 + i * .6, .75, L / 2 + .14, () => wall(k, [[-.24, -.32], [.02, -.32], [.3, .32], [.04, .32]], .1, { m: 'accent', b: 0 }))
  })
}

/** A sled that drags a flat painted copy of a tank behind it. */
const decoySled = (k, o) => {
  const f = side3(o.side), G = groundAt(o), a = 2.6, b = 12.2
  hitch(k, f)
  k.tube([[0, -.6, .6], [0, G + 1.0, 1.8], [0, G + .7, a + .2]], .12, { m: 'ink', n: 6, step: 4 })
  // two runners with curled noses, and the planks across them
  for (const x of [-1.5, 1.5]) k.at(x, 0, 0, () => slice(k, [[a - .5, G + 1.33], [a + .1, G + .2], [a + .7, G + .09], [b, G + .09], [b + .3, G + .42], [a + .8, G + .42], [a + .45, G + .6], [a - .2, G + 1.4]], .42, { m: pick(f, 'metal', 'trim', 'frame'), b: .1 }))
  for (const z of [a + .9, (a + b) / 2, b - .6]) k.at(0, G + .55, z, () => k.box(3.7, .34, .6, { m: 'frame', b: .1 }))
  bar(k, [-1.5, G + .85, a - .1], [1.5, G + .85, a - .1], .2, { m: 'metal' })
  k.at(0, G + .85, a - .1, () => ball(k, .4, { m: 'trim', n: 8 }))
  // the cut-out, seen from the side: [back, up] from the middle of its tracks. It leans a little to show from above.
  const hull = pick(f, [[-3.1, .9], [-2.3, 1.9], [2.9, 1.9], [3.4, .9]], [[-3.7, 1.0], [-1.3, 2.0], [2.9, 1.9], [3.2, .9]], [[-3.3, 1.45], [-2.2, 1.95], [2.6, 1.85], [3.6, 2.35], [3.0, .9], [-2.9, .9]])
  const tower = pick(f, [[-1.4, 1.85], [-1.1, 2.9], [-.3, 3.5], [1.0, 3.5], [1.8, 2.9], [2.0, 1.85]], [[-1.2, 1.9], [-.2, 3.0], [1.5, 3.2], [2.7, 3.9], [2.3, 2.6], [2.0, 1.85]], [[-1.3, 1.85], [-.7, 3.0], [.3, 3.1], [1.0, 4.4], [1.1, 3.0], [1.9, 2.8], [2.1, 1.85]])
  k.at(0, G + .7, (a + b) / 2 + .5, () => {
    const card = (p, m, w = .3, x = 0) => k.at(x, 0, 0, () => slice(k, p, w, { m, b: .08 }))
    // the sawn edge of the board shows all round the painted shape
    const edge = p => k.tube([...p, p[0]].map(([z, y]) => [0, y, z]), .22, { m: 'accent', n: 6, step: 1 })
    card([[-3.1, 0], [3.1, 0], [3.6, .5], [3.2, 1.05], [-3.2, 1.05], [-3.6, .5]], 'frame', .34)
    card(hull, 'main'); card(tower, 'main', .34); edge(hull); edge(tower)
    card([[-3.9, 2.45], [-1.0, 2.35], [-1.0, 2.85], [-3.9, 2.82]], pick(f, 'main', 'metal', 'main'), .28)
    card([[-4.45, 2.3], [-3.8, 2.3], [-3.8, 2.98], [-4.45, 2.98]], pick(f, 'trim', 'trim', 'trim'), .36)
    // wheels, a hatch and the badge painted on both faces
    for (const s of [1, -1]) {
      for (const z of [-2.4, -.8, .8, 2.4]) k.at(s * .2, .52, z, () => { k.lathe([[0, 0], [.55, 0], [.55, .04], [0, .06]], { axis: 'x', n: 12, m: 'metal' }) }, [0, s > 0 ? 0 : PI, 0])
      k.at(s * .2, 2.45, .5, () => k.at(0, 0, 0, () => { if (f === 'empire') bloom(k, .58, 'trim', .04); else k.lathe([[0, 0], [.5, 0], [.3, .04], [0, .06]], { axis: 'z', n: pick(f, 5, 14, 6), m: 'trim' }) }, [0, PI / 2, 0]), [0, s > 0 ? 0 : PI, 0])
    }
    // struts that hold it up
    for (const z of [-2.0, 2.2]) for (const s of [1, -1]) bar(k, [s * 1.4, s > 0 ? -.66 : .04, z], [s * .14, 1.7, z], .16, { m: 'metal', n: 6 })
  }, [0, 0, .34], [1.2, 1.55, 1.34])
}
parts.trailer = (k, o) => (o.id === 'decoy-sled' ? decoySled : ammoTrailer)(k, o)

/** A ramp on a hinge low on the back, half folded: down one way, then up again. */
parts.ramp = (k, o) => {
  const f = side3(o.side), G = groundAt(o), W = 5.6
  const H = [0, -.9, .6], E = [0, Math.max(G + .6, -2.6), 4.3], F = [0, E[1] + 4.3, 6.1]
  // the hinge on the hull
  wall(k, rect(W + .6, 1.0, .25).map(([x, y]) => [x, y - 1.0]), .3, { m: 'frame', b: .1 })
  drum(k, H, .5, W + .7, { m: 'metal' })
  const section = (a, b, i) => span(k, a, b, l => {
    k.at(0, 0, l / 2, () => k.box(W - .5, .36, l - .3, { m: pick(f, 'main', 'main', 'frame'), b: .1 }))
    // treads on both faces
    for (const y of [.24, -.24]) {
      const n = 4
      for (let j = 0; j < n; j++) {
        const z = (j + .5) * l / n
        if (f === 'soviet') k.at(0, y, z, () => k.box(W - 1.4, .18, .34, { m: 'metal', b: .05 }))
        else if (f === 'allied') for (const s of [1, -1]) k.at(s * .9, y, z, () => k.box(1.9, .18, .34, { m: j % 2 ? 'accent' : 'trim', b: .04 }), [0, -s * .5 * (i ? -1 : 1), 0])
        else k.at(0, y, z, () => k.plate(hex(W - 1.2, .56, .5), .16, { m: 'main', b: .04 }))
      }
    }
    // the side rails
    for (const s of [1, -1]) {
      k.at(s * (W / 2 - .08), 0, 0, () => slice(k, pick(f, [[.1, -.32], [l - .1, -.32], [l - .1, .48], [.1, .48]], [[.1, -.3], [l - .1, -.3], [l + .2, .66], [l - .7, .5], [.1, .4]], [[.1, -.3], [l - .2, -.3], [l + .1, .75], [l - .5, .45], [l / 2, .36], [.6, .45], [.1, .66]]), .4, { m: 'trim', b: .09 }))
      if (f === 'soviet') k.bolts([[s * (W / 2 + .14), .08, .7], [s * (W / 2 + .14), .08, l - .7]], .15, { dir: 'x', m: 'frame' })
    }
  })
  section(H, E, 0)
  section(E, F, 1)
  drum(k, E, .42, W + .5, { m: 'metal' })
  for (const s of [1, -1]) {
    for (const p of [H, E]) k.at(s * (W / 2 + .4), p[1], p[2], () => k.lathe([[0, 0], [.34, 0], [.28, .14], [0, .18]], { axis: 'x', n: pick(f, 6, 12, 6), m: 'trim' }), [0, s > 0 ? 0 : PI, 0])
    // the rams that drop it
    ram(k, [s * 1.6, .15, .2], [s * 1.6, (H[1] + E[1]) / 2 + .2, (H[2] + E[2]) / 2], .2, f)
  }
}

// ---------------------------------------------------------------- the balloon
/** A small balloon on a wire, paid out from a winch on the roof. */
parts.balloon = (k, o) => {
  const f = side3(o.side), B = [0, 6.3, -2.8], W = [0, 1.0, 0]
  // the winch: a base, two cheeks, the drum and its crank
  k.lathe([[0, -.3], [1.15, -.3], [1.15, .12], [.9, .36], [0, .36]], { n: pick(f, 14, 16, 6), m: 'frame', hi: [2] })
  for (const x of [-.72, .72]) k.at(x, 0, 0, () => slice(k, pick(f, [[-.6, .3], [.6, .3], [.34, 1.4], [-.34, 1.4]], [[-.7, .3], [.45, .3], [.3, 1.42], [-.2, 1.42]], [[-.75, .3], [.75, .3], [.3, .7], [.34, 1.45], [-.34, 1.45], [-.3, .7]]), .24, { m: 'main', b: .07 }))
  drum(k, W, .46, 1.2, { m: 'metal' })
  drum(k, [0, 1.0, 0], .56, .7, { m: pick(f, 'rubber', 'rubber', 'panel') })
  k.at(.98, 1.0, 0, () => { k.lathe([[0, 0], [.6, 0], [.6, .14], [0, .18]], { axis: 'x', n: pick(f, 8, 16, 6), m: 'trim' }); bar(k, [.2, 0, .34], [.55, 0, .34], .12, { m: 'metal' }) })
  // the wire, with a little flag half way
  const low = [0, B[1] - 1.7, B[2] + .25]
  bar(k, W, low, .1, { m: 'ink', n: 6 })
  k.at(0, (W[1] + low[1]) / 2, (W[2] + low[2]) / 2, () => slice(k, [[0, 0], [-1.05, -.14], [-.75, -.42], [-1.05, -.72], [.1, -.6]], .1, { m: pick(f, 'trim', 'trim', 'trim'), b: 0 }))
  // two lines split to the belly
  for (const z of [-.9, .9]) bar(k, low, [0, B[1] - 1.1, B[2] + z], .07, { m: 'ink', n: 5 })
  k.at(B[0], B[1], B[2], () => k.at(0, 0, 0, () => k.at(0, 0, 0, () => {
    if (f === 'soviet') { // a fat cast barrage balloon with three fins
      k.lathe([[0, -2.5], [.45, -2.3], [.95, -1.5], [1.42, -.2], [1.5, .8], [1.25, 1.7], [.7, 2.3], [0, 2.5]], { axis: 'z', n: 14, m: 'main', soft: true })
      for (const [z, r] of [[-.5, 1.44], [.9, 1.53]]) k.lathe([[r - .04, z - .16], [r + .08, z], [r - .04, z + .16]], { axis: 'z', n: 14, m: 'trim' })
      for (const a of [0, PI * .62, -PI * .62]) k.at(0, 0, -1.6, () => slice(k, [[.5, .5], [-.5, 2.0], [-1.45, 1.9], [-1.1, .3]], .26, { m: 'accent', b: .08 }), [0, 0, a])
      k.at(0, 0, 2.45, () => k.lathe([[.42, 0], [.3, .24], [0, .3]], { axis: 'z', n: 10, m: 'trim' }))
    } else if (f === 'allied') { // a round kite balloon, a yellow hoop about it and swept fins behind
      k.lathe([[0, -2.0], [.8, -1.8], [1.5, -1.0], [1.78, .1], [1.55, 1.2], [.9, 1.9], [0, 2.2]], { axis: 'z', n: 18, m: 'main', soft: true })
      k.lathe([[1.72, -.42], [1.9, -.12], [1.9, .26], [1.72, .56]], { axis: 'z', n: 18, m: 'trim' })
      for (const a of [PI / 2, -PI / 2, 0]) k.at(0, 0, -1.5, () => slice(k, [[.7, .9], [-.6, 2.5], [-1.35, 2.4], [-.9, .6]], .26, { m: a ? 'accent' : 'trim', b: .08 }), [0, 0, a])
      k.at(0, 0, 2.15, () => k.lathe([[.5, 0], [.36, .26], [0, .32]], { axis: 'z', n: 14, m: 'accent' }))
    } else { // a paper lantern with six sides, caps and a tassel
      k.lathe([[0, -1.55], [.7, -1.5], [1.45, -.8], [1.7, 0], [1.45, .8], [.7, 1.5], [0, 1.55]], { n: 6, m: 'main', soft: false })
      for (const [y, r] of [[-1.5, .84], [1.5, .84]]) k.at(0, y, 0, () => k.lathe([[0, -.24], [r, -.24], [r + .1, 0], [r, .24], [0, .24]], { n: 6, m: 'frame', hi: [2] }))
      for (let i = 0; i < 6; i++) { const q = i / 6 * PI * 2; k.tube([[.7, -1.5], [1.46, -.8], [1.73, 0], [1.46, .8], [.7, 1.5]].map(([r, y]) => [sin(q) * r, y, cos(q) * r]), .11, { m: 'frame', n: 6, step: 1 }) }
      k.at(0, 1.75, 0, () => flower(k, .8, 'trim', .14))
      k.at(0, 0, 1.52, () => bloom(k, .62, 'trim', .1))
      k.at(0, -1.7, -.9, () => { bar(k, [0, 0, .2], [0, -.8, -.5], .11, { m: 'frame' }); k.at(0, -.8, -.5, () => k.lathe([[0, -.95], [.4, -.7], [.22, 0], [0, .1]], { n: 6, m: 'trim' })) })
    }
    // the eye under its belly that looks ahead
    k.at(0, pick(f, -1.3, -1.65, -1.95), .7, () => { wall(k, [[-.14, 0], [.14, 0], [.14, .5], [-.14, .5]], .14, { m: 'metal', b: .03 }); lens(k, f, .48) })
  }, [0, 0, 0], 1.18), [-.14, 0, 0]))
}
