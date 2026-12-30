// Command & Conquer 4: GDI machines of sand-coloured plates with blue cells and yellow marks; Nod ones of smooth black shells with red light and white stripes.
import { rect, oval, both, scaled } from '../shape.js'
import { ball, blade, canopy, CUTS, fin, hull, nozzle, onWing, sec, skin, wing, cross, dot, mean, sub, unit, lerp } from '../forms.js'
import { afloat, hand, fist, spinner, trooper, walk, wheels } from '../frames.js'
import { loop } from '../rig.js'
import { cover, form, hide, limb, on } from '../beasts.js'

export const models = {}
const PI = Math.PI
const rows = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0))
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0, yaw = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, yaw, 0])
/** Turns a plate to the outer side (+X): x goes down, z stays forward. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .12, ...o })
/** Slabs with cut corners on top of each other: [y, width, depth, z, worn]. */
const pile = (k, list, { c = .22, m = 'main', x = 0 } = {}) => k.loft(list.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(rect(w, d, Math.min(w, d) * c), 1, 1, x, z), hi })), { m })
/** The same with round corners: half widths. */
const stack = (k, list, o = {}) => k.loft(list.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 14), 1, 1, 0, z), hi })), { soft: true, ...o })
/** A plate through corners [x, y, z] that lie flat, h thick, standing out to the side `out`. */
const patch = (k, pts, m, { h = .12, out = [0, 1, 0], b = .06, sink = .1 } = {}) => {
  const c = mean(pts); let n = [0, 0, 0]
  pts.forEach((a, i) => { n = n.map((x, q) => x + cross(sub(a, c), sub(pts[(i + 1) % pts.length], c))[q]) })
  n = unit(n); if (dot(n, out) < 0) n = n.map(x => -x)
  const up = d => pts.map(a => a.map((x, q) => x + n[q] * d)), small = up(h).map(a => { const v = unit(sub(mean(up(h)), a)); return a.map((x, q) => x + v[q] * b * 1.3) })
  skin(k, [up(-sink), up(h - b * .7), small], { m, hi: i => i === 1, by: n })
}
/** A squared bar through points [x, y, z, width, height]. */
const beam = (k, pts, m = 'main', o = {}) => blade(k, pts.map(([x, y, z, w, h]) => [x, y, z, w / 2, h / 2]), { m, cut: CUTS.bar, flat: true, seg: 1, ...o })
/** Rows of bars on a surface that faces up: n of them along z. */
const bars = (k, w, n, gap, l = gap * .5, m = 'ink', h = .07) => k.one(() => { for (let i = 0; i < n; i++) k.at(0, 0, (i - (n - 1) / 2) * gap, () => k.box(w, h, l, { m, b: 0 })) })
/** A hose with ribs. */
const hose = (k, pts, r, { m = 'metal', rib = 'frame', n = 10, step = 5 } = {}) => {
  k.tube(pts, r * .82, { m: rib, step })
  const S = pts.length - 1, at = t => { const i = Math.min(S - 1, Math.floor(t * S)), f = t * S - i, a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] ?? c; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }
  k.one(() => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.tube([at(Math.max(0, t - .3 / n)), at(Math.min(1, t + .3 / n))], r, { m, step: 1 }) } })
}

/**
 * A pair of tracks around wheels: ring [[z, y, radius]...] from the first road wheel up over the back and the front to the last road wheel, seen from the side. x: the middle of a track, w: how wide.
 * link(k, w): one link lying on the ground, its outside up. wheel(k, r, i): a wheel facing +X; also: more wheels [z, y, r] that the belt does not run around.
 */
function belt(rig, { x, w, ring, also = [], pad = .8, link, wheel, S = 1 }) {
  const g = rig.node(null, [0, 0, 0], [0, 0, 0], S), path = loop(ring.map(([z, y, r]) => [z, y, r + .1])), n = Math.round(path.length / pad), sets = []
  for (const s of [1, -1]) {
    sets.push(rig.chain('drive', g, n, k => k.one(() => link(k, w)), (i, m, shift) => { const [y, z, t] = path.at((i + shift) / m); return [s * x, y, z, PI / 2 - t] }))
    rig.add('drive', g, k => { [...ring, ...also].forEach(([z, y, r], i) => k.at(0, y, z, () => k.mirror(() => k.at(w * .5 - .34, 0, 0, () => wheel(k, r, i))))) }, { at: [s * x, 0, 0] })
  }
  rig.tick.push(o => sets.forEach((q, i) => q.set(((o.roll ?? 0) / S + (i ? -1 : 1) * (o.turned ?? 0) * x) / pad)))
}

const GDI = { main: '#c9ab76', frame: '#3d4238', trim: '#efbd2a', panel: '#2b86ea', metal: '#c2c8cd', rubber: '#2f2b26', glow: '#ff3a2c', accent: '#f3efe2', ink: '#100e0b', glass: '#46c06c' }

// ================================================================ GDI
// ---------------------------------------------------------------- Spartan: a tall turret of two leaning shields with blue cells, a very long white gun with red rings, and two huge tracks that are high at the back
models['cnc4.gdi.spartan'] = { paint: { ...GDI, glass: '#5fe0d8', glow: '#e0201c' }, build(rig) {
  belt(rig, { x: 3.95, w: 2.45, pad: .8, ring: [[-3.6, .8, .7], [-5.3, 3.3, .72], [5.0, 1.0, .84], [3.4, .72, .62]], also: [[-1.6, .7, .56], [.1, .7, .56], [1.8, .7, .56]],
    wheel(k, q) { k.lathe([[0, 0], [q, 0], [q, .12], [q - .1, .2], [q * .74, .2], [q * .68, .08], [q * .44, .08], [q * .4, .28], [0, .28]], { axis: 'x', m: 'metal', n: 18, hi: [3] }) },
    link(k, w) { k.loft([{ y: -.1, p: rect(w, .72) }, { y: .1, p: rect(w, .66) }], { m: 'rubber' }); k.loft([{ y: .08, p: [[-w * .46, -.16], [-w * .2, .06], [w * .2, .06], [w * .46, -.16], [w * .46, .1], [w * .2, .3], [-w * .2, .3], [-w * .46, .1]] }, { y: .27, p: [[-w * .42, -.12], [-w * .19, .1], [w * .19, .1], [w * .42, -.12], [w * .42, .06], [w * .19, .26], [-w * .19, .26], [-w * .42, .06]] }], { m: 'main', low: false }) } })
  rig.add('body', null, k => {
    // the filling of the tracks, with a sand-coloured plate on its outer side
    k.mirror(() => k.at(3.95, 0, 0, () => { fin(k, [[-4.6, 1.2], [-3.6, .8], [4.6, .6], [5.3, 1.0], [4.9, 1.62], [-5.0, 3.72], [-5.6, 3.3]], 1.7, { m: 'frame', b: .1 }); k.at(.92, 0, 0, () => fin(k, [[-3.0, 1.6], [2.9, 1.3], [3.2, 1.55], [-2.2, 2.7], [-3.4, 2.5]], .36, { m: 'main', b: .08 })) }))
    // the hull between them
    hull(k, [sec(-5.2, [2.0, 3.0], [2.5, 2.6, 1.4], [2.0, 1.0]), sec(-3.8, [2.2, 3.3], [2.68, 2.8, 1.2], [2.1, .8]), sec(1.8, [2.2, 2.9], [2.68, 2.5, 1.2], [2.1, .8]), sec(3.4, [2.0, 2.2], [2.4, 1.9, 1.2], [1.9, .9])], { m: 'main' })
    // the dark block of bars at the front, and two arms beside it
    k.at(0, 1.75, 3.6, () => { k.box(2.0, 1.1, 1.0, { m: 'frame', b: .14 }); for (const x of [-.66, 0, .66]) k.at(x, 0, .1, () => k.box(.4, 1.3, 1.1, { m: 'frame', b: .1 })) }, [-.3, 0, 0])
    k.mirror(() => { k.at(1.9, 1.95, 4.3, () => { slice(k, [[-1.9, .42], [1.6, .3], [2.2, 0], [1.6, -.34], [-1.9, -.5]], .92, { m: 'main' }); k.at(0, .37, -.3, () => k.box(.46, .1, 1.7, { m: 'accent', b: .03 }), [.03, 0, 0]); k.at(0, 0, 1.95, () => k.lathe([[.44, -.5], [.44, .5]].flatMap(([r, x]) => (x < 0 ? [[0, x], [r, x]] : [[r, x], [0, x]])), { axis: 'x', n: 14, m: 'main' })) }, [.1, 0, 0]) })
    k.at(0, 3.2, -4.3, () => { k.plate(rect(2.6, 1.3, .2), .2, { m: 'frame', b: .06 }); k.at(0, .2, 0, () => bars(k, 2.0, 3, .36)) })
  })
  const tur = rig.node(null, [0, 3.0, -1.2])
  rig.add('turret', tur, k => {
    k.lathe([[2.3, -.2], [2.3, .2], [2.1, .34], [0, .34]], { n: 24, m: 'frame', hi: [1] })
    pile(k, [[.2, 2.3, 4.4, -.5], [2.4, 2.3, 4.2, -.5], [2.95, 1.7, 3.6, -.6], [3.05, 1.5, 3.4, -.6, true]], { c: .14 })
    front(k, 0, 2.5, 1.55, () => k.plate(both([[1.25, 1.9], [1.25, .3], [.8, -.4]]), .3, { m: 'main', b: .1 }), -.05)
    k.mirror(() => {
      // a shield: a heavy box below, a slope of blue cells, and an ear on its top
      const R = (y, a, b, f, r) => [[a, y, f], [b, y, f - .12], [b, y, r], [a, y, r]]
      skin(k, [R(.05, 1.25, 3.5, 1.8, -1.0), R(.7, 1.2, 4.0, 2.4, -1.3), R(1.5, 1.22, 3.9, 2.15, -1.3), R(3.6, 1.4, 2.85, .3, -1.35)], { m: 'main', hi: i => i === 1, by: [0, 1, 0] })
      patch(k, [[1.38, 1.66, 2.0], [3.72, 1.66, 1.9], [2.82, 3.44, .4], [1.52, 3.44, .5]], 'panel', { h: .1, out: [0, .5, 1] })
      k.at(1.95, 3.8, -.2, () => pile(k, [[-.5, 1.3, 1.5], [.35, 1.5, 1.7], [1.05, 1.15, 1.25, -.14], [1.2, .95, 1.05, -.16, true]], { c: .26 }), [-.16, 0, 0])
      patch(k, [[1.7, .92, 2.36], [3.4, .92, 2.26], [3.4, 1.22, 2.16], [1.7, 1.22, 2.26]], 'trim', { h: .07, out: [0, 0, 1], b: .03 })
      // the arms behind, that go up to the back
      k.at(2.1, 2.5, -2.2, () => { slice(k, [[.9, -.55], [1.0, .2], [-1.5, 1.5], [-2.1, 1.3], [-2.1, .6], [-.4, -.7]], .8, { m: 'main' }); k.at(.4, .5, -.95, () => k.lathe([[.36, 0], [.36, .2], [.24, .3], [0, .3]], { axis: 'x', n: 12, m: 'trim', hi: [1] })) })
      // two drums above them
      k.at(1.05, 4.5, -2.5, () => { k.lathe([[0, -1.2], [.55, -1.2], [.66, -1.1], [.66, 1.05], [.6, 1.2], [.44, 1.2], [.42, 1.0], [0, 1.0]], { axis: 'z', n: 16, m: 'metal', hi: [1, 3] }); k.lathe([[.68, .35], [.72, .4], [.72, .6], [.68, .65]], { axis: 'z', n: 16, m: 'trim' }) })
    })
    // the sight between the drums
    k.at(0, 3.1, -2.4, () => { pile(k, [[0, 1.2, 1.5], [1.7, .9, 1.3]], { m: 'frame' }); k.at(0, 2.1, .1, () => { k.box(1.0, .95, 1.5, { m: 'frame', b: .12 }); k.at(0, .02, .76, () => k.box(.66, .5, .1, { m: 'glass', b: .04 })); k.at(0, .48, 0, () => k.plate(rect(.6, .7, .1), .1, { m: 'accent', b: .03 })) }) })
    k.at(0, 3.05, .1, () => { pile(k, [[0, 1.0, 1.7], [.4, .9, 1.5], [.6, .6, 1.1, -.1, true]]); k.at(0, .2, .86, () => k.box(.5, .3, .1, { m: 'ink', b: 0 })) })
  })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 1.35, 1.5], () => k.at(0, 1.35, 0, () => {
    k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 1.6 + i * .42, () => k.lathe([[.6, 0], [.92 - i * .05, .06], [.92 - i * .05, .3], [.6, .36]], { axis: 'z', n: 16, m: 'rubber' })) })
    k.lathe([[.6, 1.4], [.62, 3.2], [.56, 7.4]], { axis: 'z', n: 16, m: 'metal' })
    for (const z of [4.3, 5.9]) k.lathe([[.62, z], [.64, z + .04], [.64, z + .12], [.6, z + .16]], { axis: 'z', n: 16, m: 'ink' })
    k.lathe([[.56, 7.0], [.84, 7.25], [.86, 9.5], [.78, 9.9], [.5, 9.9], [.48, 8.8], [0, 8.8]], { axis: 'z', n: 18, m: 'accent', hi: [1, 3] })
    k.lathe([[.5, 9.91], [.5, 9.5], [0, 9.5]], { axis: 'z', n: 16, m: 'ink' })
    for (const z of [7.85, 8.5]) k.lathe([[.84, z - .04], [.9, z], [.9, z + .36], [.84, z + .4]], { axis: 'z', n: 18, m: 'glow' })
  })))
  rig.main = { ...gun, mouth: [[0, 1.35, 10]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Refractor: a low tank on four separate tracks behind a great folded mirror that is wider than itself, with the laser trough and a dark cabin behind it
models['cnc4.gdi.refractor'] = { paint: { ...GDI, main: '#bcae90', trim: '#eebb2a', frame: '#2c3345', panel: '#2b86ea', metal: '#7d8b80', rubber: '#2b2a2e', glow: '#57f0e4', glass: '#6fd8c6', accent: '#e9f6ee' }, build(rig) {
  const pods = [[3.55, 3.7], [3.75, -3.7]]
  const shoe = (k, w) => { k.loft([{ y: -.1, p: rect(w, .6) }, { y: .08, p: rect(w, .56) }], { m: 'rubber' }); for (const s of [1, -1]) k.at(s * w * .25, .06, 0, () => k.loft([{ y: 0, p: rect(w * .42, .36) }, { y: .15, p: rect(w * .36, .24) }], { m: 'frame', low: false }), [0, s * .3, 0]) }
  const disc = (k, q) => k.lathe([[0, 0], [q, 0], [q, .14], [q - .12, .24], [q * .6, .24], [q * .54, .12], [q * .3, .12], [q * .26, .28], [0, .28]], { axis: 'x', m: 'metal', n: 16, hi: [3] })
  pods.forEach(([x, z], i) => belt(rig, { x, w: 2.1, pad: .68, link: shoe, wheel: (k, r, j) => { if (!(i ? [0, 2] : [1, 3]).includes(j)) disc(k, r) }, ring: i ? [[z - 1.6, .82, .7], [z - 2.2, 1.45, .7], [z + 1.7, 1.75, .66], [z + 1.7, .72, .6]] : [[z - 1.7, .72, .6], [z - 1.7, 1.75, .66], [z + 2.2, 1.0, .74], [z + 1.7, .82, .7]], also: [[z, .66, .52]] }))
  rig.add('body', null, k => {
    k.mirror(() => pods.forEach(([x, z], i) => k.at(x, 0, z, () => {
      const f = i ? -1 : 1
      // the hood over a track: sand-coloured, a cell of blue on its slope and two yellow marks
      fin(k, [[-1.6, .8], [1.6, .75], [1.7, 1.2], [-1.6, 2.1]].map(([a, b]) => [a * f, b]), 1.5, { m: 'rubber', b: .08 })
      fin(k, [[-2.3 * f, 1.3], [-2.5 * f, 2.55], [-1.6 * f, 2.95], [.5 * f, 2.6], [1.0 * f, 2.2], [.9 * f, 1.6], [-.6 * f, 2.0]], 2.42, { m: 'main', b: .14 })
      k.at(.12, 2.8, -.55 * f, () => { k.plate(f > 0 ? [[-.7, -.65], [.2, -.65], [.2, .1], [.75, .1], [.75, .72], [-.7, .72]] : [[-.7, -.72], [.75, -.72], [.75, .0], [.15, .0], [.15, .65], [-.7, .65]], .12, { m: 'panel', b: .04 }) }, [f * .15, 0, 0])
      k.at(.35, 2.44, .72 * f, () => k.plate(rect(1.1, .24), .1, { m: 'trim', b: .03 }), [f * .62, 0, 0])
      outer(k, 1.2, 2.15, -1.4 * f, () => k.plate([[-.35, -.6], [.35, -.6], [.35, .6], [-.35, .6]], .14, { m: 'metal', b: .05 }))
      // the arm that holds it
      k.at(-1.6, 1.65, -.6 * f, () => k.box(2.2, .9, 1.9, { m: 'frame', b: .16 }))
    })))
    // the hull: wide and low, a pale shoulder at each side, and dark slats over the engine
    hull(k, [sec(-5.4, [1.9, 2.75], [2.4, 2.35, 1.5], [1.8, 1.1]), sec(-4.4, [2.1, 3.15], [2.75, 2.6, 1.3], [2.0, .8]), sec(-.6, [2.1, 3.1], [2.75, 2.5, 1.2], [2.0, .7]), sec(3.0, [1.7, 2.5], [2.4, 2.1, 1.2], [1.7, .8]), sec(4.6, [1.0, 1.95], [1.6, 1.75, 1.3], [1.1, 1.1])], { m: 'main' })
    k.mirror(() => { k.at(3.1, 2.05, 0, () => { pile(k, [[-1.0, 1.6, 2.3], [-.5, 2.1, 2.9], [.3, 2.1, 2.9], [.62, 1.6, 2.4, 0, true]], { c: .2 }); k.at(.1, .62, 0, () => k.lathe([[.62, 0], [.62, .06], [0, .07]], { n: 16, m: 'accent' })); outer(k, 1.02, -.1, 0, () => k.plate(rect(.5, 1.6, .1), .12, { m: 'frame', b: .04 })) }) })
    k.at(0, 3.1, -3.7, () => { k.plate(rect(3.7, 2.7, .3), .24, { m: 'main', b: .08 }); k.at(0, .24, 0, () => { k.plate(rect(3.1, 2.2, .1), .06, { m: 'ink', b: 0 }); bars(k, 3.0, 5, .43, .26, 'frame', .22) }) })
  })
  const tur = rig.node(null, [0, 3.1, -.3])
  rig.add('turret', tur, k => {
    k.lathe([[2.1, -.15], [2.1, .16], [1.95, .26], [0, .26]], { n: 22, m: 'frame', hi: [1] })
    // the bow: two grey-green facets with a trough between them
    k.mirror(() => {
      const B = [[[.5, .3, 4.0], [1.35, .3, 3.7], [1.2, .95, 3.4], [.5, 1.05, 3.7]], [[.5, .2, 2.2], [2.45, .2, 1.9], [2.05, 1.15, 1.7], [.5, 1.5, 2.0]], [[.5, .2, .2], [2.7, .2, .1], [2.2, 1.25, 0], [.5, 1.6, .1]]]
      skin(k, B, { m: 'metal', hi: [2] })
      k.at(1.4, 1.28, 1.35, () => { k.plate([[-.5, .35], [.05, .35], [.05, -.1], [.55, -.1], [.55, -.4], [-.22, -.4], [-.22, .08], [-.5, .08]], .1, { m: 'trim', b: .03 }) }, [.06, 0, -.22])
      // ribbed hoses down its sides
      for (let i = 0; i < 3; i++) hose(k, [[1.2, 1.9, -.35 - i * .56], [2.0, 1.85, -.3 - i * .56], [2.75, 1.1, -.25 - i * .56], [2.7, .2, -.2 - i * .56]], .3, { m: 'frame', rib: 'ink', n: 7, step: 3 })
    })
    // the cabin with its dark windows
    k.at(0, .3, -.7, () => {
      pile(k, [[0, 2.9, 3.1], [1.0, 3.0, 3.1], [1.9, 2.1, 2.5, -.1], [2.0, 1.9, 2.3, -.1, true]], { c: .18 })
      skin(k, [[[-.62, 1.3, 1.9], [.62, 1.3, 1.9], [.5, 1.7, 1.9], [-.5, 1.7, 1.9]], [[-.95, 1.6, .9], [.95, 1.6, .9], [.62, 2.55, .75], [-.62, 2.55, .75]], [[-.95, 1.7, -.9], [.95, 1.7, -.9], [.62, 2.5, -.9], [-.62, 2.5, -.9]]], { m: 'frame', hi: [1, 3], by: [0, 1, 0] })
      patch(k, [[-.5, 1.72, 1.78], [.5, 1.72, 1.78], [.52, 2.32, 1.08], [-.52, 2.32, 1.08]], 'accent', { h: .07, out: [0, 1, 1], b: .03 })
      k.mirror(() => { patch(k, [[1.42, 1.12, 1.0], [1.42, 1.12, -.9], [1.1, 1.75, -.8], [1.1, 1.75, .85]], 'frame', { h: .08, out: [1, 1, 0] }) })
      k.at(-.85, 1.9, -1.1, () => { k.lathe([[.16, 0], [.16, .3], [.08, .36], [.06, 2.3], [0, 2.3]], { n: 7, m: 'frame' }) })
    })
    // the mirror: two plates that meet in front at a dark hinge
    k.mirror(() => {
      k.at(.7, .75, 3.6, () => k.box(.4, .5, 2.2, { m: 'frame', b: .1 }), [-.05, .08, 0])
      front(k, .16, 0, 5.1, () => {
        const P = [[0, -3.5], [.95, -3.5], [1.5, -2.75], [4.1, -2.75], [5.25, -2.2], [5.35, -.2], [4.7, .62], [0, .62]]
        k.at(0, -.2, 0, () => k.plate([[0, -3.72], [1.05, -3.72], [1.62, -2.95], [4.2, -2.95], [5.45, -2.36], [5.55, -.1], [4.8, .82], [0, .82]], .3, { m: 'frame', b: .1, low: true }))
        k.plate(P, .24, { m: 'glass', b: .1 })
        k.one(() => { for (const [x, a, b] of [[1.5, -2.6, .5], [2.6, -2.6, .5], [3.7, -2.6, .5]]) k.at(x, .24, (a + b) / 2, () => k.box(.09, .07, b - a, { m: 'frame', b: 0 })) })
        k.at(.55, .2, -1.4, () => k.plate([[-.42, -1.9], [.42, -1.9], [.42, 1.9], [-.42, 1.9]], .1, { m: 'accent', b: .04 }))
      }, 0, .5)
    })
    k.at(0, 1.45, 5.15, () => { k.lathe([[0, -2.1], [.3, -2.1], [.36, -2.0], [.36, 2.05], [.28, 2.2], [0, 2.2]], { n: 10, m: 'frame', hi: [1, 3] }) })
  })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 1.2, 1], () => {
    k.at(0, 1.2, 1.9, () => { slice(k, [[-1.2, -.6], [2.2, -.6], [2.2, -.1], [-.2, .55], [-1.2, .75]], .92, { m: 'frame' }); k.at(0, .24, .9, () => k.box(.34, .16, 2.4, { m: 'glow', b: .04 }), [.27, 0, 0]) })
    k.at(0, 1.05, 4.0, () => k.lathe([[.3, 0], [.34, .1], [.34, .3], [.24, .36], [.2, .2], [0, .2]], { axis: 'z', n: 12, m: 'metal' }))
  }))
  rig.main = { ...gun, mouth: [[0, 1.05, 4.5]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Spanner: a small boxy cabin with a wide dark windscreen, a round fan pod at each side, and an arm below it with a big open-jawed spanner
models['cnc4.gdi.spanner'] = { paint: { ...GDI, glass: '#35786a', glow: '#8ff0ff', frame: '#33352f', rubber: '#4b4a30' }, build(rig) {
  const root = afloat(rig, 5.0, .2, 1.1)
  rig.add('body', root, k => {
    // the cabin, as rings from the back to the front
    const R = (z, a, t, w, m, l) => [[-a, t, z], [a, t, z], [w, m, z], [w, l + .5, z], [w * .72, l, z], [-w * .72, l, z], [-w, l + .5, z], [-w, m, z]]
    skin(k, [R(-1.7, 1.25, 1.7, 1.75, 1.2, -1.2), R(.2, 1.3, 1.95, 1.85, 1.3, -1.35), R(1.5, 1.25, 1.55, 1.8, .9, -1.3), R(2.5, 1.1, .1, 1.6, -.2, -1.15), R(2.75, 1.0, -.5, 1.4, -.6, -1.0)], { m: 'main', hi: [0, 1, 7] })
    // the windscreen in a dark frame, and the brow with two lamps over it
    patch(k, [[-1.36, .06, 2.62], [1.36, .06, 2.62], [1.26, 1.24, 1.78], [-1.26, 1.24, 1.78]], 'frame', { h: .1, out: [0, .6, 1] })
    patch(k, [[-1.18, .18, 2.58], [1.18, .18, 2.58], [1.1, 1.12, 1.9], [-1.1, 1.12, 1.9]], 'glass', { h: .2, out: [0, .6, 1] })
    k.at(0, 1.62, 1.35, () => { pile(k, [[-.25, 2.9, 1.1], [.1, 2.8, 1.0], [.2, 2.6, .8, 0, true]], { c: .16 }); k.mirror(() => k.at(.62, .1, .5, () => k.box(.56, .3, .16, { m: 'accent', b: .05 }))) }, [.3, 0, 0])
    // a blue cell on the roof between two rails
    k.at(0, 1.92, .0, () => { k.plate([[-.8, -.9], [.8, -.9], [.95, -.3], [.95, .75], [-.95, .75], [-.95, -.3]], .16, { m: 'panel', b: .05 }) }, [.1, 0, 0])
    k.mirror(() => { k.at(1.22, 2.08, -.1, () => { slice(k, [[-1.2, -.3], [-.9, .22], [1.0, .06], [1.2, -.3]], .34, { m: 'frame' }) }); patch(k, [[1.86, .55, 1.3], [1.86, .55, -.6], [1.86, -.55, -.6], [1.84, -.55, 1.5]], 'accent', { h: .06, out: [1, 0, 0], b: .03 }); patch(k, [[1.9, .1, 1.35], [1.92, .1, .6], [1.9, -.3, .5], [1.86, -.3, 1.45]], 'trim', { h: .1, out: [1, 0, 0], b: .03 }) })
    // the pack behind, higher than the cabin
    k.at(0, 0, -2.2, () => { pile(k, [[-1.0, 2.5, 1.5], [-.4, 3.3, 1.9], [1.7, 3.3, 1.9], [2.3, 2.7, 1.5], [2.4, 2.5, 1.3, 0, true]], { c: .2 }); k.at(0, 2.4, 0, () => { k.plate(rect(1.7, .8, .12), .1, { m: 'frame', b: .03 }) }); k.mirror(() => { outer(k, 1.62, .9, 0, () => k.lathe([[.6, 0], [.6, .08], [0, .1]], { n: 16, m: 'accent' })); k.at(.75, .2, -.95, () => { k.lathe([[.42, .3], [.5, 0], [.5, -.4], [.36, -.44], [.34, -.1], [0, -.1]], { axis: 'z', n: 12, m: 'frame', hi: [2] }); k.lathe([[.34, -.2], [0, -.2]], { axis: 'z', n: 12, m: 'glow' }) }) }) })
    // the arms to the fans
    k.mirror(() => k.at(2.1, .05, -.1, () => k.box(1.2, .6, 1.0, { m: 'frame', b: .12 })))
    k.at(0, -1.35, .6, () => pile(k, [[-.5, 1.1, 1.3], [.2, 1.8, 2.2]], { m: 'frame' }))
    // the fan pods: eight-sided drums, a blue ring and yellow marks
    k.mirror(() => k.at(3.45, -.05, -.1, () => {
      k.lathe([[.9, -1.25], [1.15, -1.0], [1.36, -.2], [1.36, .3]], { n: 10, m: 'main' }); k.lathe([[1.36, .1], [1.5, .16], [1.5, .46], [1.36, .54]], { n: 10, m: 'panel' })
      k.lathe([[1.36, .5], [1.4, .8], [1.28, .95], [1.06, .95], [1.02, .5]], { n: 10, m: 'metal', hi: [1, 2] }); k.lathe([[1.04, .55], [0, .55]], { n: 10, m: 'ink' }); k.lathe([[.9, -1.24], [.6, -1.2], [.5, -.9], [0, -.9]], { n: 10, m: 'frame' })
      k.around(3, i => k.at(0, -.42, 1.24, () => { k.box(.5, .5, .1, { m: 'trim', b: .04 }) }, [.18, 0, 0]), .6)
    }))
  })
  for (const s of [1, -1]) rig.add('drive', spinner(rig, root, [s * 3.45, .72, -.1], s * 9), k => { k.lathe([[.26, -.15], [.28, .14], [.16, .24], [0, .24]], { n: 10, m: 'metal' }); k.around(7, () => k.at(0, 0, .6, () => k.box(.34, .08, .78, { m: 'metal', b: .02 }), [0, 0, .5])) })
  // the arm: two lengths of olive beam and the spanner
  const tool = rig.node(root, [0, -1.7, .7])
  const gun = rig.add('main', tool, k => {
    k.lathe([[0, -.55], [.5, -.55], [.5, .55], [0, .55]], { axis: 'x', n: 12, m: 'metal' })
    beam(k, [[0, 0, 0, .7, .9], [0, -1.35, 1.45, .62, .74]], 'rubber'); k.at(0, -.72, .78, () => { k.box(.76, .5, .96, { m: 'trim', b: .06 }) }, [.82, 0, 0])
    k.at(0, -1.4, 1.5, () => k.lathe([[0, -.48], [.42, -.48], [.42, .48], [0, .48]], { axis: 'x', n: 12, m: 'metal' })); beam(k, [[0, -1.4, 1.5, .42, .5], [0, -2.0, 2.45, .36, .44]], 'frame')
    k.at(0, -1.95, 2.35, () => k.moving('recoil', [0, 0, 0], () => {
      // the head: an open ring with flat jaws, lying across the arm
      const J = [[.3, -.2], [.62, .3], [1.1, .75], [1.25, 1.5], [.95, 2.35], [.5, 2.6], [.42, 1.75], [.3, 1.35]]
      k.at(0, -.26, 0, () => k.plate([...J, ...[...J].reverse().map(([x, z]) => [-x, z])], .52, { m: 'metal', b: .12, low: true }))
      k.at(0, .27, .62, () => k.lathe([[.36, 0], [.36, .08], [0, .1]], { n: 12, m: 'frame' }))
      k.mirror(() => k.at(.82, .27, 1.55, () => k.plate([[-.12, -.5], [.18, -.4], [.12, .5], [-.12, .55]], .06, { m: 'accent', b: .02 })))
    }), [.62, 0, 0])
  })
  rig.main = { ...gun, mouth: [[0, -3.2, 4.2]] }; rig.sockets = {}
  return { tur: root }
} }

// ---------------------------------------------------------------- Firehawk: a needle nose with a green canopy, two square intakes with tall swept fins far back, and wide wings that droop to spiked tips
models['cnc4.gdi.firehawk'] = { paint: { ...GDI, main: '#bfa376', glass: '#3fb45e', glow: '#7fe3ff', rubber: '#4d4e2c', metal: '#99a09f' }, build(rig) {
  const root = afloat(rig, 4.2, .24, .9); root.scale.setScalar(.88)
  const B = [sec(-5.7, [.55, .75], [.85, .5, -.1], [.6, -.35]), sec(-4.2, [.7, 1.15], [1.15, .7, -.25], [.8, -.6]), sec(-1.5, [.75, 1.4], [1.3, .8, -.3], [.9, -.75]), sec(1.0, [.7, 1.35], [1.2, .7, -.35], [.85, -.8]), sec(3.0, [.62, 1.15], [1.05, .5, -.35], [.7, -.75]), sec(5.2, [.5, .6], [.85, .15, -.4], [.55, -.7]), sec(6.9, [.3, .05], [.5, -.12, -.45], [.32, -.62]), sec(8.2, [.12, -.28], [.2, -.34, -.46], [.12, -.52])]
  const W = [[1.2, .3, -.6, -5.0, .75], [3.0, .1, -.9, -5.1, .62], [3.3, .02, -1.0, -4.8, .5], [6.1, -1.0, -1.5, -4.9, .4], [8.2, -1.75, -2.1, -3.9, .28]]
  rig.add('body', root, k => {
    hull(k, B, { m: 'main' })
    // the black tip of the nose and the canopy
    skin(k, [[[-.13, -.3, 8.1], [.13, -.3, 8.1], [.16, -.5, 8.1], [-.16, -.5, 8.1]].map(([x, y, z]) => [x * 1.5, y, z]), [[-.02, -.44, 9.0], [.02, -.44, 9.0], [.02, -.48, 9.0], [-.02, -.48, 9.0]]], { m: 'ink' })
    canopy(k, [[6.7, .24, .12, .02], [6.0, .42, .52, .22], [4.9, .56, .72, .48], [3.7, .6, .62, .82], [3.0, .5, .3, 1.06]], [3.55], { m: 'glass', rib: 'frame' })
    // blue cells along its back, a small intake and a fin behind the canopy
    k.at(0, 1.36, .5, () => k.plate(both([[.2, -1.3], [.4, -1.0], [.4, .9], [.16, 1.5]]), .14, { m: 'panel', b: .05 }), [.03, 0, 0]); k.at(0, 1.34, -2.6, () => k.plate(rect(.8, 1.1, .16), .12, { m: 'panel', b: .05 }), [-.06, 0, 0])
    k.at(0, 1.22, 2.5, () => slice(k, [[-.6, 0], [-.5, .5], [.5, 0]], .2, { m: 'main', b: .04 }))
    k.mirror(() => {
      // yellow lines and grey plates along the nose
      patch(k, [[1.1, .52, 3.0], [.9, .22, 4.8], [.86, .0, 4.9], [1.09, .2, 3.0]], 'trim', { h: .06, out: [1, .3, 0], b: .02 })
      patch(k, [[1.12, .06, 3.0], [1.28, .1, .6], [1.22, -.36, .6], [1.06, -.36, 3.2]], 'metal', { h: .16, out: [1, 0, 0] })
      // the wing: a thick root, the long panel, and the tip that ends in a spike to the back
      wing(k, W.slice(0, 2), { m: 'main' }); wing(k, W.slice(1), { m: 'main' })
      skin(k, [[[8.1, -1.86, -2.0], [8.1, -1.54, -2.2], [8.1, -1.56, -3.95], [8.1, -1.9, -3.95]], [[8.75, -1.8, -2.9], [8.75, -1.55, -3.0], [8.75, -1.5, -4.5], [8.75, -1.74, -4.5]], [[9.15, -1.35, -5.0], [9.15, -1.3, -5.05], [9.15, -1.22, -5.6], [9.15, -1.28, -5.6]]], { m: 'main', hi: [0] })
      k.at(8.35, -1.72, -2.28, () => k.box(.5, .18, .4, { m: 'glow', b: .05 }), [0, .3, -.34])
      const O = W.slice(2)
      onWing(k, O, .52, .16, () => k.plate(rect(3.3, .36), .1, { m: 'frame', b: .03 }))
      onWing(k, O, .3, .56, () => { k.lathe([[.72, 0], [.72, .08], [0, .1]], { n: 18, m: 'accent' }) })
      onWing(k, O, .64, .52, () => { k.plate([[-.75, -.6], [-.5, -.75], [.05, -.05], [1.35, -.05], [1.25, .2], [-.1, .2]], .09, { m: 'trim', b: .02 }) })
      onWing(k, O, .78, .74, () => k.plate([[-.7, -.12], [.75, -.36], [.6, .3], [-.3, .3]], .1, { m: 'panel', b: .03 }))
      onWing(k, O, .2, .93, () => k.plate(rect(1.3, .4), .1, { m: 'frame', b: .03 }))
      // the hump on the root, with a yellow band, and two spikes behind it
      k.at(2.95, .42, -2.4, () => { pile(k, [[-.1, 1.0, 1.9], [.28, .9, 1.7], [.42, .6, 1.3, -.05, true]]); k.at(0, .1, .55, () => k.box(1.04, .5, .2, { m: 'trim', b: .04 })) }, [0, 0, -.1])
      for (const x of [2.75, 3.35]) k.at(x, .1, -4.4, () => skin(k, [[[-.1, -.08, .2], [.1, -.08, .2], [0, .16, .2]], [[-.02, .5, -1.2], [.02, .5, -1.2], [0, .54, -1.2]]], { m: 'accent' }))
      // the engine: a long box, a pale intake cut at a slant, a dark nozzle
      k.at(1.75, .72, 0, () => {
        const Q = (z, w, y0, y1, c = .22, d = 0) => [[-w + c, y1, z + d], [w - c, y1, z + d], [w, y1 - c, z + d * .8], [w, y0 + c, z - d * .8], [w - c, y0, z - d], [-w + c, y0, z - d], [-w, y0 + c, z - d * .8], [-w, y1 - c, z + d * .8]]
        skin(k, [Q(-5.4, .5, -.35, .62), Q(-4.4, .62, -.5, .85), Q(-1.4, .66, -.55, .9)], { m: 'main', hi: [0] })
        skin(k, [Q(-1.6, .68, -.58, .93), Q(.1, .7, -.62, .86, .16, .24)], { m: 'metal', hi: [0] }); skin(k, [Q(-.6, .54, -.46, .7, .12), Q(.13, .56, -.48, .72, .12, .24)], { m: 'ink' })
        k.at(0, .1, -5.2, () => k.at(0, 0, 0, () => nozzle(k, .5, { rim: 'frame', len: .9 }), [0, PI, 0])); k.at(.2, .88, -2.9, () => k.plate(rect(.4, 2.0, .1), .16, { m: 'main', b: .05 }))
        // the fin
        k.at(-.42, .7, 0, () => { slice(k, [[-1.9, 0], [-4.4, 3.2], [-5.0, 3.35], [-5.0, 2.0], [-4.7, 0]], .28, { m: 'frame', b: .08 }); slice(k, [[-3.86, 2.44], [-4.4, 3.2], [-5.0, 3.35], [-5.0, 2.5]], .36, { m: 'panel', b: .06 }) }, [0, 0, -.12])
      })
      // a square pod under the wing
      k.at(3.0, -.62, -1.6, () => { k.box(.8, .75, 2.0, { m: 'rubber', b: .1 }); k.box(.86, .81, .3, { m: 'trim', b: .06 }); k.at(0, 0, 1.0, () => k.box(.52, .48, .1, { m: 'ink', b: 0 })) })
    })
  })
  // two missiles on a rail under the nose, and the bomb behind them
  const rail = rig.add('secondary', root, k => k.at(0, -.7, 1.9, () => {
    slice(k, [[-1.0, .1], [.5, .1], [.9, -.9], [-.1, -.9]], .4, { m: 'metal' }); k.at(0, -1.0, .5, () => k.box(1.3, .34, 1.0, { m: 'frame', b: .08 }))
    k.moving('recoil', [0, -1.2, 0], () => k.mirror(() => k.at(.5, -1.2, .6, () => { k.lathe([[0, -1.6], [.24, -1.6], [.24, 1.2], [.18, 1.5], [0, 1.95]], { axis: 'z', n: 10, m: 'accent' }); k.lathe([[.25, .7], [.28, .74], [.28, .96], [.25, 1.0]], { axis: 'z', n: 10, m: 'glow' }); k.around(1, () => { for (const a of [0, PI / 2]) k.at(0, 0, -1.3, () => k.box(.9, .06, .5, { m: 'frame', b: 0 }), [0, 0, a + .78]) }) })))
  }))
  rig.second = { ...rail, mouth: [[.5, -1.9, 4.4], [-.5, -1.9, 4.4]] }
  const bomb = rig.add('main', root, k => k.at(0, -1.0, -1.6, () => { k.box(1.0, .4, 2.2, { m: 'frame', b: .1 }); k.moving('recoil', [0, -.4, 0], () => k.at(0, -.42, 0, () => { k.lathe([[0, -1.5], [.3, -1.4], [.52, -.7], [.52, .7], [.36, 1.25], [0, 1.45]], { axis: 'z', n: 14, m: 'rubber', soft: true }); k.lathe([[.53, .3], [.56, .34], [.56, .56], [.53, .6]], { axis: 'z', n: 14, m: 'trim' }); for (const a of [.78, -.78]) k.at(0, 0, -1.35, () => k.box(1.1, .08, .6, { m: 'frame', b: 0 }), [0, 0, a]) })) }))
  rig.main = { ...bomb, mouth: [[0, -1.45, -.1]] }; rig.sockets = {}
  return { tur: null }
} }

// ================================================================ the Brotherhood of Nod
const NOD = { main: '#564e58', frame: '#35303a', trim: '#d9202a', panel: '#9d928e', metal: '#b0b4bd', rubber: '#2b282f', glow: '#f0180f', accent: '#f0ecea', ink: '#0c0a0e', glass: '#e8261c' }
/** A horn or a claw whose skin changes colour along it: pts [x, y, z, half width, up, down], cuts: [where a colour ends, colour]... */
const striped = (k, pts, cuts, o = {}) => { const S = form(pts.map(([x, y, z, w, u, d = u, q]) => [x, y, z, w, u, d, q]), o.ref); let a = 0; for (const [b, m] of cuts) { hide(k, S, { a, b, m, n: 10, seg: 3, ...o }); a = b } return S }

// ---------------------------------------------------------------- Scorpion Tank: two great sickle claws on silver arms, a beetle's body with a red canopy, a square block of track at each side of its back, and a tail of steps with a red sting
models['cnc4.nod.scorpion-tank'] = { paint: NOD, build(rig) {
  const Z = -2.9, S = .88, all = rig.node(null, [0, 0, 0], [0, 0, 0], S)
  belt(rig, { S, x: 3.15, w: 2.5, pad: .86, ring: [[Z - 1.35, .95, .84], [Z - 1.35, 2.55, .84], [Z + 1.45, 2.5, .84], [Z + 1.45, .95, .84]],
    link(k, w) { k.loft([{ y: -.1, p: rect(w, .8) }, { y: .08, p: rect(w, .74) }], { m: 'rubber' }); for (const s of [1, -1]) k.at(s * w * .25, .06, .05, () => k.loft([{ y: 0, p: [[-w * .25, -.26], [w * .24, -.26], [w * .24, .2], [-w * .25, .2]] }, { y: .34, p: [[-w * .24, -.04], [w * .22, -.04], [w * .22, .12], [-w * .24, .12]] }], { m: 'main', low: false }), [0, s * .36, 0]) },
    wheel(k, q) { k.lathe([[0, 0], [q, 0], [q, .14], [q - .14, .24], [q * .5, .2], [q * .46, .34], [0, .34]], { axis: 'x', m: 'metal', n: 16, hi: [3] }) } })
  rig.add('body', all, k => {
    k.mirror(() => {
      // the block between the wheels and the cover on top, with two red bars and a round vent
      k.at(3.15, 1.75, Z, () => { k.box(1.9, 2.0, 2.9, { m: 'frame', b: .1 }); outer(k, 1.0, 0, 0, () => { k.plate(rect(1.3, 1.7, .3), .2, { m: 'main', b: .08 }); k.at(0, .2, 0, () => k.plate(rect(.5, .9, .1), .08, { m: 'metal', b: .03 })) }) })
      k.at(3.1, 3.62, Z, () => {
        k.loft([{ y: -.2, p: rect(2.7, 3.9, .3) }, { y: .3, p: rect(2.7, 3.9, .3) }, { y: .5, p: rect(2.45, 3.6, .3), hi: true }], { m: 'main' })
        for (const x of [.1, .72]) k.at(x, .5, .72, () => k.plate([[-.16, -.7], [.18, -.7], [.16, .7], [-.18, .7]], .1, { m: 'glow', b: .03 }), [0, .3, 0])
        k.at(-.4, .5, -.85, () => { k.lathe([[.68, 0], [.68, .1], [.52, .16], [.46, .06], [0, .06]], { n: 18, m: 'metal', hi: [1] }); k.around(6, () => k.at(0, .08, .28, () => k.box(.1, .06, .34, { m: 'ink', b: 0 }))) })
      })
    })
    // the body: a dark back and a pale shell that runs down to the nose
    const F = form([[0, 2.5, -4.6, .9, .9, .9, 2.4], [0, 2.6, -3.0, 1.75, 1.5, 1.2, 2.5], [0, 2.6, -.8, 1.95, 1.65, 1.2, 2.5], [0, 2.35, 1.2, 1.7, 1.4, 1.0, 2.4], [0, 2.0, 3.1, 1.2, .95, .8, 2.3], [0, 1.7, 4.4, .7, .5, .5, 2.2], [0, 1.55, 4.9, .3, .22, .22, 2]])
    hide(k, F, { m: 'main', n: 20 })
    cover(k, F, { u: [2.55, 5.55], v: [q => -1.15 - .15 * q, q => 1.15 + .15 * q], h: .2, m: 'panel', na: 9, nb: 8 })
    k.mirror(() => {
      cover(k, F, { u: [2.7, 4.2], v: [1.32, 2.1], h: .3, m: 'panel', na: 5, nb: 3, tip: .3 }); cover(k, F, { u: [3.9, 5.1], v: [1.42, 2.1], h: .24, m: 'main', na: 4, nb: 3 })
      cover(k, F, { u: [1.1, 2.35], v: [q => .32 + .2 * q, q => .46 + .2 * q], h: .16, m: 'accent', na: 4, nb: 1, b: .03 }); cover(k, F, { u: [1.1, 2.35], v: [q => .66 + .2 * q, q => .8 + .2 * q], h: .16, m: 'accent', na: 4, nb: 1, b: .03 })
    })
    // the canopy, slots on the nose, and a louvred box behind
    cover(k, F, { u: [2.75, 3.75], v: [q => -.18 - .34 * Math.sin(PI * q), q => .18 + .34 * Math.sin(PI * q)], h: .34, bulge: .3, m: 'frame', na: 6, nb: 6 }); cover(k, F, { u: [2.84, 3.66], v: [q => -.13 - .3 * Math.sin(PI * q), q => .13 + .3 * Math.sin(PI * q)], h: .44, bulge: .36, m: 'glass', na: 6, nb: 6 })
    on(k, F, 4.35, 0, .22, () => bars(k, .74, 4, .2, .1))
    k.at(0, 4.2, -1.1, () => { slice(k, [[-1.0, -.3], [-.9, .55], [.1, .85], [1.0, .1], [1.0, -.3]], 1.5, { m: 'metal' }); k.at(0, .52, .58, () => bars(k, 1.2, 4, .24, .12), [.68, 0, 0]) })
    // two thin mandibles under the nose
    k.mirror(() => k.at(.32, 1.35, 4.5, () => { k.rod(.12, .9, { m: 'frame' }); k.rod(.08, 1.3, { m: 'glow' }) }, [.1, 0, 0]))
    // the arms and the claws
    k.mirror(() => {
      k.tube([[1.0, 1.75, 2.7], [3.0, 1.55, 3.9]], .36, { m: 'metal', n: 12 }); k.at(1.5, 1.7, 3.0, () => k.lathe([[.5, 0], [.5, .5]], { axis: 'x', n: 12, m: 'frame' }), [0, -.54, 0])
      const C = [[2.9, 1.55, 3.6, .75, .6], [4.3, 1.55, 3.9, 1.0, .68], [5.6, 1.5, 5.2, 1.05, .66], [5.8, 1.4, 7.0, .85, .52], [5.0, 1.25, 8.6, .5, .34], [3.9, 1.1, 9.7, .06, .06]], I = [[3.4, 1.55, 3.7, .7, .58], [2.2, 1.55, 4.3, .74, .56], [1.75, 1.45, 5.5, .52, .42], [2.2, 1.3, 6.6, .08, .08]]
      const O = { up: [0, 1, 0], cut: CUTS.roof, hi: [2] }
      blade(k, C, { m: 'main', ...O }); const T = blade(k, I, { m: 'main', ...O })
      blade(k, rows(4, (i, t) => { const p = T(2.05 + t * .45, 0, 0), c = T.at(2.05 + t * .45); return [...p, c[3] + .06, c[4] + .06] }), { m: 'accent', ...O, seg: 1 })
      // a silver edge with red lights along the outside, and a yellow-white mark
      blade(k, rows(8, (i, t) => { const q = .9 + t * 2.3, c = [lerp2(C, q, 0), lerp2(C, q, 1), lerp2(C, q, 2)], w = lerp2(C, q, 3), n = [Math.cos(-.95 + t * 1.15), 0, Math.sin(-.95 + t * 1.15)]; return [c[0] + n[0] * w * .92, c[1] + .1, c[2] + n[2] * w * .92, .34 - t * .1, .42 - t * .12] }), { m: 'metal', up: [0, 1, 0], cut: CUTS.bar })
      for (const [x, z, a] of [[6.45, 5.1, .1], [6.65, 6.0, -.05], [6.5, 6.95, -.2]]) k.at(x, 1.66, z, () => k.box(.24, .34, .5, { m: 'glow', b: .05 }), [0, a, 0])
      k.at(5.4, 2.13, 5.6, () => k.plate(rect(.5, .8), .1, { m: 'accent', b: .03 }), [0, .1, 0])
      // the pivot
      k.at(3.4, 1.7, 3.85, () => { k.lathe([[1.0, -.75], [1.08, -.6], [1.08, .4], [.94, .52], [0, .52]], { n: 6, m: 'metal', hi: [2] }); k.lathe([[.62, .5], [.62, .64], [.44, .7], [.4, .58], [0, .58]], { n: 16, m: 'frame', hi: [1] }); k.lathe([[.2, .56], [.2, .74], [0, .76]], { n: 10, m: 'accent' }) })
    })
  })
  const tur = rig.node(all, [0, 3.7, -3.5])
  rig.add('turret', tur, k => { k.lathe([[1.5, -.4], [1.5, .1], [1.3, .24], [0, .24]], { n: 18, m: 'frame', hi: [1] }) })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 0, 0], () => {
    // the tail: every step sits in the one below it and is a little smaller
    const step = [[0, -.1, 1.45, 1.65, 1.5, .0], [1.1, -.22, 1.24, 1.46, 1.4, .02], [2.1, -.3, 1.04, 1.26, 1.3, .06], [3.05, -.28, .86, 1.06, 1.24, .12], [3.98, -.16, .68, .88, 1.2, .2], [4.88, .08, .5, .7, 1.2, .3]]
    step.forEach(([y, z, w, d, h, a], i) => k.at(0, y, z, () => {
      const P = c => both([[w * c, d * c * .62], [w * c * 1.06, -d * c * .3], [w * c * .5, -d * c * 1.05], [0, -d * c * 1.12]])
      k.loft([{ y: 0, p: P(.8) }, { y: h * .4, p: P(1) }, { y: h * .62, p: P(1.02) }, { y: h * .78, p: P(.9), hi: true }, { y: h, p: P(.74) }], { m: 'main' })
      k.at(0, h * .42, d * .62, () => k.box(w * .9, h * .46, .16, { m: i ? 'trim' : 'frame', b: .05 }), [-.12, 0, 0]); if (i < 5) k.mirror(() => k.at(w * 1.03, h * .5, -d * .1, () => { k.box(.12, .42, .22, { m: 'glow', b: .03 }) }, [0, .12, 0]))
    }, [a, 0, 0]))
    // the sting
    k.at(0, 6.1, .45, () => { slice(k, [[-.62, 0], [.5, 0], [1.3, .75], [1.42, 1.2], [.7, 1.35], [-.2, .9]], .74, { m: 'trim', b: .14 }); k.at(0, .92, 1.18, () => k.lathe([[.22, 0], [.3, .08], [.3, .4], [.18, .46], [.16, .3], [0, .3]], { axis: 'z', n: 10, m: 'metal', hi: [2] }), [.2, 0, 0]) })
  }))
  rig.main = { ...gun, mouth: [[0, 6.95, 2.1]] }; rig.sockets = {}
  return { tur }
} }
/** The j-th number of a list of points, at u counted in points. */
function lerp2(P, u, j) { const i = Math.min(P.length - 2, Math.floor(u)); return lerp(P[i][j], P[i + 1][j], u - i) }

// ---------------------------------------------------------------- Spider Tank: a fat pale abdomen with a red crystal in its back, a black ribbed chest with red bars, a snout with a laser, and four arms that hold ball wheels with a red ring
models['cnc4.nod.spider-tank'] = { paint: { ...NOD, main: '#c9c9cf', panel: '#4b444d', metal: '#a5a8b1' }, build(rig) {
  const at = [[2.7, 3.2, .98, 1.4], [3.7, -.3, .98, 1.4]]
  const all = rig.node(null, [0, 0, 0], [0, 0, 0], .82)
  wheels(rig, { at, node: all, steer: 1, look(k, r, w) {
    // a ball, cut flat at its sides, with grooves and a lit ring
    k.lathe([[r * .5, -w * .52], [r * .78, -w * .42], [r * .95, -w * .24], [r, 0], [r * .95, w * .24], [r * .78, w * .42], [r * .5, w * .52]], { axis: 'x', n: 20, m: 'panel', soft: true })
    k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; for (const s of [1, -1]) k.at(s * w * .15, Math.cos(a + s * .15) * r * .97, Math.sin(a + s * .15) * r * .97, () => k.box(w * .24, .14, r * .34, { m: 'metal', b: .03 }), [a + s * .15, 0, 0]) } })
    k.mirror(() => { k.lathe([[r * .84, w * .36], [r * .8, w * .5], [r * .56, w * .56], [r * .5, w * .46]], { axis: 'x', n: 20, m: 'glow' }); k.lathe([[r * .5, w * .46], [r * .34, w * .5], [r * .28, w * .64], [0, w * .64]], { axis: 'x', n: 12, m: 'frame' }) })
  } })
  rig.add('body', all, k => {
    // the abdomen
    const A = form([[0, 2.8, -5.0, .3, .25, .3], [0, 2.9, -4.6, 1.25, 1.05, .95, 2.2], [0, 3.0, -3.4, 2.15, 1.85, 1.35, 2.3], [0, 2.9, -1.9, 2.15, 1.85, 1.25, 2.4], [0, 2.65, -.7, 1.55, 1.2, .95, 2.4], [0, 2.5, -.2, 1.0, .7, .7, 2.2]])
    hide(k, A, { m: 'main', n: 20 })
    cover(k, A, { u: [3.45, 4.7], v: [q => -.34 - .12 * q, q => .34 + .12 * q], h: .12, m: 'frame', na: 5, nb: 4 }); cover(k, A, { u: [1.12, 1.3], v: [-1.7, 1.7], h: .1, m: 'panel', na: 1, nb: 10, b: .03 })
    for (const u of [2.75, 3.0, 3.25]) cover(k, A, { u: [u - .07, u + .07], v: [-.38, .38], h: .12, m: 'ink', na: 1, nb: 5, b: .02, worn: false })
    k.mirror(() => { cover(k, A, { u: [2.2, 3.4], v: [.62, 1.45], h: .14, m: 'main', na: 4, nb: 5 }); cover(k, A, { u: [2.1, 3.7], v: [1.6, 2.2], h: .16, m: 'panel', na: 4, nb: 4 }) })
    // the crystal
    on(k, A, 1.85, 0, .02, () => k.at(0, .05, 0, () => { k.lathe([[1.16, -.4], [1.2, .06], [1.06, .16], [.94, .1]], { n: 6, m: 'frame', hi: [1] }); k.loft([{ y: -.1, p: oval(.96, .96, 6, PI / 6) }, { y: .16, p: oval(.86, .86, 6, PI / 6) }, { y: .3, p: oval(.4, .4, 6, PI / 6), hi: true }], { m: 'glass' }) }, [.12, 0, 0]))
    // the chest: black ribs, and two red bars at each side
    const T = form([[0, 2.45, -.6, .9, .7, .7, 2.3], [0, 2.4, .3, 1.55, .9, .95, 2.5], [0, 2.3, 1.4, 1.45, .8, .9, 2.5], [0, 2.2, 2.4, .85, .6, .65, 2.4], [0, 2.1, 3.0, .5, .4, .45, 2.2]])
    hide(k, T, { m: 'panel', n: 18 })
    for (let i = 0; i < 4; i++) cover(k, T, { u: [.75 + i * .42, 1.05 + i * .42], v: [q => -.5 - .1 * Math.sin(PI * q), q => .5 + .1 * Math.sin(PI * q)], h: .24, bulge: .1, m: 'frame', na: 2, nb: 6, b: .06 })
    k.mirror(() => { for (const u of [1.15, 1.72]) cover(k, T, { u: [q => u + .2 * q, q => u + .34 + .2 * q], v: [.72, 1.4], h: .2, m: 'glow', na: 2, nb: 4, b: .04 }) })
    // the head with its red glass
    cover(k, T, { u: [2.4, 3.6], v: [q => -.3 - .7 * Math.sin(PI * q), q => .3 + .7 * Math.sin(PI * q)], h: .16, bulge: .32, m: 'glass', na: 6, nb: 6 })
    k.mirror(() => {
      // the arms: a joint, a thick upper arm in a pale cuff, and a fork over the wheel
      for (const [[x, z, r, w], [sx, sy, sz], yaw] of [[at[0], [1.25, 2.3, 1.55], .28], [at[1], [1.45, 2.4, .2], 1.0]]) {
        const top = [x, r + 1.35, z - .1], d = [top[0] - sx, top[1] - sy, top[2] - sz], q = t => [sx + d[0] * t, sy + d[1] * t + Math.sin(PI * t) * .35, sz + d[2] * t]
        k.at(sx, sy, sz, () => ball(k, .62, { m: 'frame', n: 14 })); striped(k, [[...q(0), .5, .5], [...q(.4), .62, .62], [...q(.8), .56, .56], [...q(1), .42, .42]], [[.6, 'panel'], [1.3, 'main'], [3, 'panel']], { ref: [0, 0, 1] })
        k.at(top[0], top[1], top[2], () => { k.box(1.9, .52, .86, { m: 'panel', b: .14 }); k.at(0, .24, .05, () => k.plate(rect(1.1, .6, .1), .12, { m: 'main', b: .04 })) })
        for (const s of [1, -1]) { k.at(x + s * (w * .5 + .22), r + .62, z - .06, () => slice(k, [[-.36, .85], [.4, .85], [.28, -.66], [0, -.9], [-.26, -.66]], .3, { m: 'frame', b: .07 })); k.at(x + s * (w * .5 + .36), r + .0, z, () => k.lathe([[.3, -.14], [.3, .06], [.2, .14], [0, .14]], { axis: 'x', n: 10, m: 'metal' }), [0, 0, 0], [s, 1, 1]) }
      }
    })
    k.at(0, 1.6, .4, () => pile(k, [[-.3, 1.5, 2.4], [.2, 2.2, 3.2]], { m: 'frame' }))
  })
  const tur = rig.node(all, [0, 2.1, 2.75])
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 0, 0], () => {
    // the snout: it gets thinner, with a pale and a red band near its end
    k.at(0, -.1, 0, () => { k.lathe([[0, -.3], [.52, -.2], [.56, .3], [.42, 1.3], [.38, 1.9]], { axis: 'z', n: 12, m: 'frame' }); k.lathe([[.4, 1.05], [.52, 1.1], [.5, 1.36], [.4, 1.4]], { axis: 'z', n: 12, m: 'main', hi: [1] }); for (const z of [1.5, 1.8]) k.lathe([[.38, z], [.47, z + .04], [.47, z + .16], [.38, z + .2]], { axis: 'z', n: 12, m: 'glow' }); k.lathe([[.38, 1.98], [.48, 2.04], [.48, 2.36], [.36, 2.44], [.26, 2.44]], { axis: 'z', n: 12, m: 'metal', hi: [2] }); k.lathe([[.27, 2.44], [.24, 2.2], [0, 2.2]], { axis: 'z', n: 10, m: 'ink' }) }, [.12, 0, 0])
  }))
  rig.main = { ...gun, mouth: [[0, -.4, 2.5]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Avatar: a monk's cowl with one round red eye over a mask with a cannon for a mouth, a fin behind it, and thin arms that end in fat barrels, each inside three striped claws
models['cnc4.nod.avatar'] = { paint: { ...NOD, main: '#50474c', panel: '#6c7084', frame: '#332f3a' }, build(rig) {
  const dots = (k, r = .16) => { for (const [x, z] of [[0, .3], [.3, -.22], [-.3, -.22]]) k.at(x, 0, z, () => k.lathe([[r, 0], [r, .1], [r * .6, .16], [0, .16]], { n: 10, m: 'glow' })) }
  const frame = walk(rig, 'soviet', { stride: 5.4, duty: .6, lift: 1.2, bob: .16, sway: .3, tilt: .015, rams: false,
    legs: [1, -1].map((s, i) => ({ s, hip: [s * 1.5, 6.6, 0], foot: [s * 2.3, i ? -.7 : .9], a: 2.75, b: 2.75, h: 1.35, bend: 1, yaw: s * .16, at: i * .5 })),
    make: {
      hip(k) { k.lathe([[0, -.75], [.72, -.75], [.82, -.62], [.82, .62], [.72, .75], [0, .75]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] }) },
      thigh(k, a) {
        stack(k, [[-a, .6, .62], [.1, .7, .74]], { m: 'frame' })
        // a smooth shell, fuller at the front, with a rib down its middle and three red lights above the knee
        const S = limb([[-.75, -.05, .7, .7, .7, 2.4], [-.2, 0, 1.12, 1.05, 1.0, 2.6], [.9, .06, 1.15, 1.15, 1.0, 2.6], [a - .55, .1, .95, 1.0, .8, 2.4], [a - .1, .1, .7, .7, .55, 2.2]])
        hide(k, S, { m: 'main', n: 16 }); cover(k, S, { u: [.75, 2.9], v: [-.22, .22], h: .16, m: 'panel', na: 5, nb: 2 }); cover(k, S, { u: [.8, 2.6], v: [1.0, 2.1], h: .2, m: 'panel', na: 4, nb: 4 })
        k.mirror(() => cover(k, S, { u: [2.4, 3.3], v: [.35, .95], h: .12, m: 'main', na: 3, nb: 3 })); on(k, S, 3.25, .0, .02, () => k.at(0, 0, 0, () => dots(k, .17), [0, PI, 0]))
      },
      knee(k) { k.lathe([[0, -.7], [.62, -.7], [.72, -.58], [.72, .58], [.62, .7], [0, .7]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] }) },
      shin(k, b) {
        stack(k, [[-b - .2, .55, .6], [-.1, .62, .68]], { m: 'panel' })
        // the greave: a tall boot that gets wider to the ground, made of slanted bands, with white chevrons and a horn that stands up from its top
        const S = limb([[-.15, .05, .78, .72, .85, 2.6], [.45, .1, 1.1, 1.05, 1.15, 2.8], [1.4, .1, 1.28, 1.25, 1.3, 2.8], [b - .3, .1, 1.42, 1.4, 1.45, 2.8], [b + .35, .05, 1.2, 1.2, 1.2, 2.6]])
        hide(k, S, { m: 'main', n: 16 })
        for (let i = 0; i < 4; i++) cover(k, S, { u: [q => .75 + i * .74 + .42 * (1 - Math.abs(q * 2 - 1)), q => 1.32 + i * .74 + .42 * (1 - Math.abs(q * 2 - 1))], v: [-1.0, 1.0], h: .16, m: 'main', na: 2, nb: 8, b: .06 })
        for (let i = 0; i < 2; i++) cover(k, S, { u: [q => 1.5 + i * .74 + .42 * (1 - Math.abs(q * 2 - 1)), q => 1.76 + i * .74 + .42 * (1 - Math.abs(q * 2 - 1))], v: [-.62, .62], h: .24, m: 'accent', na: 1, nb: 8, b: .03 })
        cover(k, S, { u: [.6, 3.6], v: [1.3, 2.3], h: .18, m: 'frame', na: 5, nb: 4 }); cover(k, S, { u: [1.4, 2.9], v: [1.55, 2.05], h: .26, m: 'panel', na: 4, nb: 2 })
        striped(k, [[.1, -.7, .9, .62, .4], [.1, .15, 1.6, .56, .38], [.1, 1.2, 2.0, .36, .26], [.1, 2.3, 2.0, .04, .04]], [[3, 'frame']])
      },
      foot(k, h) {
        // two long flat toes of silver: one to the front, one out to the back
        stack(k, [[-h + .1, .85, .85], [-h + .7, .85, .85], [-.1, .6, .62], [.15, .5, .5]], { m: 'frame', n: 10, soft: false })
        for (const [t, l] of [[0, 3.1], [2.25, 2.5]]) k.at(0, -h, 0, () => {
          skin(k, [[[-.55, 0, .2], [.55, 0, .2], [.5, 1.05, .2], [-.5, 1.05, .2]], [[-.68, 0, l * .55], [.68, 0, l * .55], [.56, .72, l * .55], [-.56, .72, l * .55]], [[-.52, 0, l], [.52, 0, l], [.42, .32, l], [-.42, .32, l]]], { m: 'metal', hi: [1, 3], by: [0, 1, 0] })
          for (const [q, w] of [[.5, .8], [.64, .74], [.78, .68]]) k.at(0, lerp(1.05, .32, (q * l - .2) / (l - .2)) + .02, q * l, () => k.box(w, .1, .26, { m: 'frame', b: .02 }), [.24, 0, 0])
          k.at(0, .75, .75, () => k.box(.5, .7, 1.0, { m: 'frame', b: .1 }), [.3, 0, 0])
        }, [0, t, 0])
      },
    } })
  rig.add('body', frame, k => {
    k.at(0, 6.6, 0, () => { pile(k, [[-.9, 1.7, 1.5], [-.2, 2.3, 2.0], [.7, 2.3, 2.0], [1.0, 1.7, 1.6]], { m: 'frame' }); front(k, 0, -.1, 1.0, () => { k.plate(both([[.85, -.9], [.95, .2], [.42, 1.1]]), .34, { m: 'main', b: .12 }); k.at(0, .34, -.05, () => k.plate([[-.3, -.3], [.3, -.3], [0, .3]], .08, { m: 'trim', b: .02 })) }, -.08); k.lathe([[.95, .9], [1.05, 1.1], [.95, 1.3], [1.05, 1.5], [.95, 1.7]], { n: 14, m: 'panel' }) })
  })
  const tur = rig.node(frame, [0, 7.9, 0])
  rig.add('turret', tur, k => {
    // the chest: narrow at the waist, wide at the shoulders, its front leans out to the mask
    const R = (y, w, f, r, c = .5) => [[-w, y, -r + c], [-w, y, f - c * 1.4], [-w + c * 1.3, y, f], [w - c * 1.3, y, f], [w, y, f - c * 1.4], [w, y, -r + c], [w - c, y, -r], [-w + c, y, -r]]
    skin(k, [R(-.1, 1.05, 1.0, 1.0, .35), R(.55, 1.6, 1.75, 1.4), R(1.7, 2.05, 2.2, 1.7), R(2.9, 2.1, 1.75, 1.75), R(3.5, 1.7, 1.3, 1.6)], { m: 'main', hi: i => i === 3, by: [0, 1, 0] })
    k.mirror(() => {
      // the mask: silver cheeks beside the cannon, and two red lamps on each side
      patch(k, [[.16, 2.45, 2.1], [.95, 2.6, 1.98], [1.3, 1.9, 2.18], [.5, 1.25, 2.12], [.16, 1.35, 2.15]], 'metal', { h: .2, out: [0, 0, 1] })
      patch(k, [[.16, 1.2, 2.1], [.75, 1.05, 2.02], [.45, .62, 1.8], [.16, .62, 1.8]], 'metal', { h: .16, out: [0, 0, 1], b: .04 })
      for (const [x, y, z] of [[1.62, 2.05, 1.98], [1.5, 1.45, 1.92]]) k.at(x, y, z, () => { k.lathe([[.3, -.2], [.36, .06], [.3, .14]], { axis: 'z', n: 12, m: 'frame' }); k.lathe([[.29, .04], [.22, .2], [0, .26]], { axis: 'z', n: 12, m: 'glow' }) }, [0, .5, 0])
      patch(k, [[2.08, 2.9, .9], [2.08, 2.9, -.9], [1.92, 1.2, -.7], [1.92, 1.2, .8]], 'panel', { h: .14, out: [1, 0, 0] }); k.at(2.2, 2.35, .1, () => { k.lathe([[.95, -.3], [.95, .15], [.75, .3], [0, .3]], { axis: 'x', n: 14, m: 'panel', hi: [1] }) })
    })
    // the cowl: an arch that leans back, open in front, with a white stripe over its crown and red strokes at its sides
    const H = form([[0, 1.9, -2.3, .9, .7, .5, 2], [0, 2.4, -1.4, 1.62, 1.5, .5, 2], [0, 2.75, -.2, 1.85, 2.0, .5, 2], [0, 2.85, 1.0, 1.68, 2.05, .5, 1.9], [0, 2.75, 1.85, 1.4, 1.95, .5, 1.85]])
    hide(k, H, { m: 'main', n: 22 }); k.at(0, 2.9, 1.78, () => { const A = both([[1.12, .1], [1.05, .9], [.66, 1.48], [0, 1.72]]); k.at(0, 0, 0, () => k.plate(A.map(([x, y]) => [x, -y]), .2, { m: 'ink', b: .03 }), [PI / 2, 0, 0]) })
    cover(k, H, { u: [.9, 3.85], v: [-.1, .1], h: .14, m: 'accent', na: 7, nb: 1, b: .04 }); k.mirror(() => { cover(k, H, { u: [3.66, 4.0], v: [.0, 1.75], h: .26, m: 'main', na: 2, nb: 8, b: .06 }); for (const u of [1.75, 2.4]) cover(k, H, { u: [q => u - .55 * Math.sin(q * 2.4), q => u + .32 - .55 * Math.sin(q * 2.4)], v: [.36, 1.1], h: .16, m: 'glow', na: 2, nb: 6, b: .04 }) })
    // the eye
    k.at(0, 3.72, 1.9, () => { k.lathe([[.62, -.1], [.68, .16], [.56, .26], [.5, .16]], { axis: 'z', n: 18, m: 'metal', hi: [1] }); k.lathe([[.52, .1], [.46, .3], [.28, .44], [0, .5]], { axis: 'z', n: 18, m: 'glow', soft: true }) })
    // the fin on its back
    k.at(0, 3.0, -1.7, () => { slice(k, [[1.1, 0], [.1, 1.7], [-1.3, 3.6], [-1.3, 1.6], [-.9, -.8]], .46, { m: 'frame' }); slice(k, [[.5, .9], [.02, 1.6], [-.95, 2.85], [-.5, 1.2]], .58, { m: 'trim', b: .05 }) })
    k.at(0, 1.6, -1.9, () => { k.box(2.4, 1.9, .7, { m: 'frame', b: .16 }); k.at(0, 0, -.36, () => k.at(0, 0, 0, () => bars(k, 1.8, 4, .4, .2, 'panel', .14), [PI / 2, 0, 0])) })
  })
  const mouth = [], arm = (s, tag) => {
    const sh = rig.node(tur, [s * 2.3, 2.35, .1])
    rig.add('turret', sh, k => k.at(0, 0, 0, () => {
      // the upper arm: two smooth links with round joints, straight out from the body
      k.at(0, 0, 0, () => ball(k, .72, { m: 'panel', n: 14 })); striped(k, [[.2, 0, 0, .5, .5], [1.0, .12, 0, .58, .58], [1.9, .1, 0, .46, .46]], [[2, 'panel']], { ref: [0, 0, 1] })
      k.at(1.95, .1, 0, () => k.lathe([[0, -.55], [.55, -.55], [.62, -.45], [.62, .45], [.55, .55], [0, .55]], { axis: 'z', n: 12, m: 'metal', hi: [1, 3] })); striped(k, [[2.1, .1, 0, .46, .46], [2.8, .0, 0, .58, .58], [3.4, -.12, 0, .5, .5]], [[2, 'panel']], { ref: [0, 0, 1] })
    }, [0, 0, 0], [s, 1, 1]))
    const el = rig.node(sh, [s * 3.6, -.2, 0], [.3, s * -.07, 0])
    const g = rig.add(tag, el, k => k.at(0, 0, 0, () => {
      ball(k, .7, { m: 'panel', n: 14 })
      // the fat barrel: banded shell at the back, a red cell and slots further on
      k.lathe([[0, -2.0], [.7, -2.0], [.98, -1.7], [1.05, -.9]], { axis: 'z', n: 14, m: 'main', hi: [2] }); k.lathe([[1.0, -.95], [1.12, -.85], [1.12, .15], [1.0, .25]], { axis: 'z', n: 14, m: 'main', hi: [2] }); k.lathe([[.96, .2], [1.06, .3], [1.02, 1.1], [.9, 1.2]], { axis: 'z', n: 14, m: 'main', hi: [2] })
      k.lathe([[.78, 1.1], [.78, 3.2]], { axis: 'z', n: 14, m: 'panel' }); k.at(0, .74, 1.95, () => k.box(.8, .22, 1.4, { m: 'glow', b: .06 }))
      k.mirror(() => k.one(() => { for (let i = 0; i < 4; i++) k.at(.77, .05, 1.42 + i * .4, () => k.box(.1, .62, .2, { m: 'ink', b: 0 })) }))
      k.moving('recoil', [0, 0, 2], () => {
        // the hand: a dark block, the muzzle in its middle, three claws around it
        k.lathe([[.8, 2.8], [1.24, 3.1], [1.3, 4.0], [1.12, 4.25], [.7, 4.25]], { axis: 'z', n: 6, m: 'main', hi: [2] }); k.lathe([[.62, 4.2], [.62, 5.0], [.54, 5.1], [.4, 5.1]], { axis: 'z', n: 12, m: 'metal', hi: [2] }); k.lathe([[.41, 5.1], [.38, 4.8], [0, 4.8]], { axis: 'z', n: 12, m: 'ink' })
        for (const a of [0, 2.2, -2.2]) k.at(0, 0, 0, () => striped(k, [[0, 1.0, 3.3, .5, .3], [0, 1.5, 4.0, .58, .32], [0, 1.62, 5.0, .52, .28], [0, 1.3, 6.0, .34, .2], [0, .85, 6.75, .04, .04]], [[1.15, 'main'], [1.75, 'accent'], [2.35, 'frame'], [3.0, 'accent'], [3.4, 'frame'], [4, 'accent']], { seg: 4 }), [0, 0, a])
      })
    }, [0, 0, 0], [s, 1, 1]))
    rig.tick.push(o => { const go = Math.min(1, o.moving ?? 0); el.rotation.x = .3 - s * Math.sin((o.roll ?? 0) / 5.4 * 2 * PI) * .12 * go })
    return { ...g, mouth: [[0, 0, 6.6]] }
  }
  rig.main = arm(-1, 'main'); rig.second = arm(1, 'secondary')
  // the cannon of the mask
  rig.add('main', tur, k => { k.at(0, 1.75, 2.0, () => { k.lathe([[.62, -.2], [.62, .3], [.5, .42]], { axis: 'z', n: 14, m: 'frame', hi: [1] }); k.lathe([[.44, .3], [.44, 1.15], [.52, 1.2], [.52, 1.55], [.42, 1.62], [.32, 1.62]], { axis: 'z', n: 14, m: 'metal', hi: [4] }); k.lathe([[.33, 1.62], [.3, 1.4], [0, 1.4]], { axis: 'z', n: 12, m: 'ink' }); k.at(0, .6, .3, () => k.box(.3, .3, 1.1, { m: 'glow', b: .06 }), [.2, 0, 0]) }) })
  rig.sockets = {}
  return { tur }
} }

// ================================================================ people
/** The bones of a man in cloth. */
const MAN = { scale: .3, hip: [.9, 4.55], a: 1.98, b: 1.92, h: .85, foot: [1.4, 1.0, -.8], waist: 4.95, neck: 3.1, headZ: .12, shoulder: [2.0, 2.6, 0], arm: [1.95, 1.95], chest: .32, stride: 5.2, lift: .7, toe: 2 }
/** Cloth around a limb or a body, from its joint down: [how far down, forward, half width, front, back, squareness]. Returns the skin, to lay things on. */
const cloth = (k, list, o = {}) => { const S = limb(list); hide(k, S, { m: 'main', n: 14, seg: 2, ...o }); return S }
/** A band around it. */
const band = (k, S, u, w, m, h = .09, v = [0, PI * 2 - .001]) => cover(k, S, { u: [u - w, u + w], v, h, m, b: .03, na: 1, nb: 16, sink: .06 })
/** A boot below the ankle: w half wide, l long. */
const boot = (k, h, { m = 'frame', sole = 'rubber', cap = m, w = .62, l = 1.55, back = -.82 } = {}) => {
  const p = both([[w * .7, back], [w * .92, back * .5], [w * .86, .1], [w * 1.04, l * .5], [w * .9, l * .82], [w * .4, l]])
  k.loft([{ y: -h, p: scaled(p, 1.06) }, { y: -h + .2, p: scaled(p, 1.1) }], { m: sole })
  k.loft([{ y: -h + .18, p }, { y: -h + .44, p }, { y: -h * .3, p: scaled(p, .92, .7, 0, -.12) }, { y: .12, p: scaled(p, .84, .52, 0, -.2), hi: true }], { m, soft: true })
  k.loft([{ y: -h + .16, p: scaled(p, 1.05, .46, 0, l * .54) }, { y: -h + .42, p: scaled(p, 1.0, .44, 0, l * .53) }, { y: -h + .66, p: scaled(p, .66, .3, 0, l * .46), hi: true }], { m: cap, soft: true })
}
const glove = (m, s = .74, back = null) => ({ hand: k => hand(k, { m, back, k: s }), fist: k => fist(k, { m, back, k: s }) })

// ---------------------------------------------------------------- Black Hand: a wide pale cowl with red chevrons that comes to a point over a black mask, round shoulder shields, a red tank lying across his back, and a long flame gun with a blade under its mouth
const zealot = {
  ...glove('metal', .84),
  bones: { ...MAN, scale: .39, hip: [1.05, 4.05], a: 1.85, b: 1.8, h: .9, foot: [1.75, 1.35, -1.0], waist: 4.35, neck: 2.35, headZ: .75, shoulder: [2.5, 2.2, .1], arm: [2.0, 2.0], chest: .42, bow: .22 },
  thigh(k) { const S = cloth(k, [[-.4, 0, .98, 1.0, 1.0], [.6, 0, 1.12, 1.16, 1.1], [1.85, .02, .86, .92, .86]], { m: 'frame' }); cover(k, S, { u: [.4, 1.7], v: [.3, 2.0], h: .14, m: 'main', na: 4, nb: 5 }) },
  shin(k, b) {
    const S = cloth(k, [[-.3, .02, .86, .92, .86], [.4, .04, 1.0, 1.04, .98], [b, .02, .86, .9, .88]], { m: 'main' })
    for (const u of [.62, 1.1, 1.58]) band(k, S, u, .14, 'main', .12); front(k, 0, .15, .8, () => k.plate(both([[.36, -.55], [.6, 0], [.42, .62]]), .34, { m: 'metal', b: .12 }), -.06)
  },
  boot(k, h) { boot(k, h, { m: 'main', cap: 'frame', w: .86, l: 1.8, back: -.95 }) },
  pelvis(k) {
    cloth(k, [[-.3, 0, 1.55, 1.15, 1.1, 2.4], [.5, 0, 1.72, 1.35, 1.25, 2.4], [1.2, 0, 1.7, 1.3, 1.2, 2.4]], { m: 'frame', n: 18 }); stack(k, [[-.1, 1.68, 1.3], [-.02, 1.76, 1.38], [.36, 1.76, 1.38], [.44, 1.68, 1.3, 0, true]], { m: 'metal', n: 18 })
    k.at(0, .16, 1.38, () => k.box(.8, .62, .2, { m: 'trim', b: .06 })); k.mirror(() => k.at(1.3, -.05, .95, () => k.box(.7, .85, .5, { m: 'main', b: .12 }), [0, .6, 0]))
  },
  torso(k) {
    const S = cloth(k, [[-3.0, .1, 1.0, .8, .8], [-2.5, .1, 2.1, 1.35, 1.3], [-1.4, .05, 2.1, 1.6, 1.4], [-.4, 0, 1.75, 1.35, 1.25], [.1, 0, 1.6, 1.25, 1.15]], { m: 'main', n: 20 })
    // the breast plate: a bow of steel with a dark mouth of red bars
    cover(k, S, { u: [1.55, 3.0], v: [-.95, .95], h: .24, m: 'metal', na: 5, nb: 8 }); cover(k, S, { u: [1.85, 2.75], v: [q => -.44 * (1 - q * .1) + .0 * q, .44], h: .3, m: 'ink', na: 3, nb: 4, b: .03 }); for (const v of [-.26, 0, .26]) cover(k, S, { u: [1.95, 2.65], v: [v - .06, v + .06], h: .38, m: 'glow', na: 3, nb: 1, b: .02 })
    k.lathe([[1.5, 2.35], [1.75, 2.55], [1.5, 3.0], [1.1, 3.1]], { n: 18, m: 'frame', soft: true })
  },
  back(k) {
    // the tank across his back
    k.at(0, 2.35, -2.35, () => k.at(0, 0, 0, () => {
      k.lathe([[0, -2.5], [.5, -2.42], [.88, -2.1], [1.0, -1.7], [1.0, 1.7], [.88, 2.1], [.5, 2.42], [0, 2.5]], { axis: 'x', n: 18, m: 'trim', soft: true }); for (const x of [-1.35, 1.35]) k.lathe([[1.0, x - .1], [1.07, x - .06], [1.07, x + .06], [1.0, x + .1]], { axis: 'x', n: 18, m: 'frame' })
      k.lathe([[1.0, -.36], [1.1, -.3], [1.1, .3], [1.0, .36]], { axis: 'x', n: 18, m: 'accent' })
    }, [0, 0, .12])); k.at(0, 1.5, -1.7, () => k.box(1.6, 2.2, .8, { m: 'frame', b: .16 }))
    hose(k, [[-2.3, 2.0, -2.5], [-3.1, 1.2, -2.3], [-3.2, -.2, -1.2], [-2.7, -.5, .3]], .24, { m: 'frame', rib: 'ink', n: 14 })
  },
  head(k) {
    // the cowl, from the shoulders up to its point over the brow
    const S = form([[0, -.7, -1.85, 1.3, .5, .5, 2.2], [0, .3, -1.75, 2.05, 1.0, .8, 2.3], [0, 1.15, -.85, 2.0, 1.4, 1.1, 2.3], [0, 1.65, .4, 1.55, 1.15, .8, 2.2], [0, 1.95, 1.5, .85, .72, .4, 2.1], [0, 2.1, 2.35, .06, .06, .05]])
    hide(k, S, { m: 'panel', n: 22 })
    for (const u of [1.35, 2.35, 3.3]) k.mirror(() => cover(k, S, { u: [q => u + .5 - .8 * q, q => u + .72 - .8 * q], v: [0, 1.5], h: .1, m: 'glow', na: 1, nb: 8, b: .03 }))
    // the mask: black, with three red eyes and a steel jaw
    k.at(0, .75, .75, () => { ball(k, 1.12, { m: 'frame', n: 18 }) }, [0, 0, 0], [1, 1.1, 1]); k.at(0, .15, 1.45, () => { stack(k, [[-.55, .5, .42], [-.1, .74, .56], [.42, .66, .5, .02, true]], { m: 'metal', n: 12 }); k.one(() => { for (let i = 0; i < 5; i++) k.at((i - 2) * .22, .1, .54 - Math.abs(i - 2) * .06, () => k.box(.07, .5, .1, { m: 'ink', b: 0 })) }) })
    for (const [x, y, z, r] of [[-.56, 1.08, 1.66, .3], [.56, 1.08, 1.66, .3], [0, 1.02, 1.9, .27]]) k.at(x, y, z, () => { k.lathe([[r, -.3], [r * 1.2, .06], [r, .16]], { axis: 'z', n: 12, m: 'metal', hi: [1] }); k.lathe([[r, .06], [r * .6, .2], [0, .24]], { axis: 'z', n: 12, m: 'glow' }) }, [0, x * .6, 0])
  },
  pad(k) { k.at(.35, .15, .1, () => { k.lathe([[0, -.1], [1.0, -.1], [1.42, .1], [1.5, .34], [1.36, .5], [1.1, .52]], { n: 20, m: 'main', hi: [3] }); k.lathe([[1.12, .48], [.8, .78], [0, .95]], { n: 20, m: 'main', soft: true }); k.at(0, .82, .12, () => { k.lathe([[.66, -.2], [.66, .12], [.56, .18], [0, .2]], { n: 6, m: 'glow' }) }, [.1, 0, 0]) }, [.24, 0, -.95]) },
  upper(k, a) { cloth(k, [[-.3, 0, .8, .82, .82], [.6, 0, .86, .9, .88], [a, 0, .7, .72, .72]], { m: 'frame' }) },
  fore(k, b) { const S = cloth(k, [[-.45, 0, .68, .7, .68], [.3, 0, .84, .88, .84], [1.1, 0, .82, .86, .82], [b - .2, 0, .66, .68, .66]], { m: 'metal' }); for (const u of [1.2, 1.7, 2.2]) band(k, S, u, .1, 'frame', .07) },
}
/** The flame gun: a ribbed block, a long banded pipe with fire in its mouth, and a blade with the small flame under it. */
const flamer = k => {
  slice(k, [[-1.9, .55], [1.0, .6], [1.2, -.4], [-.3, -.55], [-1.9, -.62]], 1.05, { m: 'panel' }); for (const z of [-1.3, -.8, -.3]) k.at(0, .1, z, () => k.box(1.16, 1.2, .2, { m: 'frame', b: .05 })); k.at(0, .62, .45, () => bars(k, .5, 3, .28, .14, 'glow', .1))
  k.at(0, -.85, 0, () => k.box(.5, 1.1, .56, { m: 'rubber', b: .1 }))
  k.lathe([[.4, 1.0], [.4, 2.2]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.5, 2.0], [.66, 2.15], [.72, 5.6], [.76, 5.9], [.62, 5.9], [.56, 5.1], [0, 5.1]], { axis: 'z', n: 16, m: 'panel', hi: [3] }); k.lathe([[.6, 5.75], [.5, 5.6], [0, 5.6]], { axis: 'z', n: 14, m: 'glass' })
  for (const z of [2.7, 3.5, 4.3, 5.0]) k.lathe([[.68, z - .04], [.77, z], [.77, z + .2], [.68, z + .24]], { axis: 'z', n: 16, m: 'frame' })
  k.at(0, -.7, 5.3, () => { slice(k, [[-1.1, .1], [-.5, .1], [.5, -.62], [2.3, -.82], [.7, -1.02], [-.4, -.62]], .26, { m: 'accent', b: .07 }); k.at(0, -.55, .3, () => k.lathe([[0, 0], [.16, 0], [.16, .7], [0, .7]], { axis: 'z', n: 8, m: 'metal' })) })
  k.at(0, -1.28, 7.55, () => k.lathe([[0, -.1], [.3, .2], [.22, .6], [0, 1.2]], { axis: 'z', n: 8, m: 'glass', soft: true }))
}
models['cnc4.nod.black-hand'] = { paint: { ...NOD, main: '#4a454e', frame: '#2e2b33', panel: '#c4c6cc', metal: '#8d9198', glow: '#ea1a10', glass: '#ff9c28' }, build: (rig, u) => trooper(rig, u, zealot, { two: { at: [-1.7, .15, 1.7], rot: [.1, .34, 0], draw: flamer, grip: [0, -.75, 0], grip2: [0, -.5, 2.7], mouth: [[0, 0, 6.0]] } }) }

// ---------------------------------------------------------------- Cyborg Commando: red shell armour with two horns behind a hollow collar, a small head with one red light deep inside it, and a right arm that is a huge red claw around a laser
const cyborg = {
  ...glove('frame', .95),
  bones: { scale: .44, hip: [1.35, 3.75], a: 1.65, b: 1.65, h: .95, foot: [2.0, 1.0, -.85], waist: 4.1, neck: 2.85, headZ: 1.2, shoulder: [2.55, 2.75, 0], arm: [2.0, 2.0], chest: .3, bow: .1, stride: 5, lift: .7, toe: 2.4 },
  thigh(k, a) { const S = cloth(k, [[-.35, 0, .95, 1.0, 1.0, 2.3], [.5, 0, 1.12, 1.2, 1.1, 2.3], [a - .1, .04, .9, 1.0, .86, 2.3]]); cover(k, S, { u: [.35, 1.3], v: [1.0, 2.2], h: .12, m: 'main', na: 3, nb: 4 }) },
  shin(k, b) {
    const S = cloth(k, [[-.35, .02, .84, .9, .84, 2.3], [.2, .02, .96, 1.0, .92, 2.4], [b - .4, .06, 1.22, 1.3, 1.2, 2.5], [b + .25, .06, 1.3, 1.36, 1.3, 2.5]])
    band(k, S, .6, .34, 'frame', .1); front(k, 0, .1, .95, () => { k.lathe([[.62, -.1], [.62, .12], [.5, .3], [0, .4]], { n: 14, m: 'main', soft: true }) }, -.04); k.mirror(() => cover(k, S, { u: [1.35, 2.7], v: [.3, .95], h: .12, m: 'main', na: 3, nb: 3 }))
  },
  boot(k, h) {
    // a heavy foot with three blunt hexagon toes
    pile(k, [[-h, 2.3, 2.5, .1], [-h + .5, 2.4, 2.6, .1], [.1, 1.8, 1.9, 0, true]], { c: .3 })
    for (const [t, l] of [[0, 1.75], [1.25, 1.5], [-1.9, 1.35]]) k.at(Math.sin(t) * l * .9, -h, .1 + Math.cos(t) * l * .9, () => { skin(k, [[[-.55, 0, -.6], [.55, 0, -.6], [.6, .5, -.6], [.35, .95, -.6], [-.35, .95, -.6], [-.6, .5, -.6]], [[-.6, 0, .4], [.6, 0, .4], [.66, .45, .4], [.38, .86, .4], [-.38, .86, .4], [-.66, .45, .4]], [[-.34, .0, .95], [.34, 0, .95], [.36, .28, .95], [.2, .46, .95], [-.2, .46, .95], [-.36, .28, .95]]], { m: 'main', hi: [2, 3, 4], by: [0, 1, 0] }) }, [0, t, 0])
  },
  pelvis(k) {
    cloth(k, [[-.4, 0, 1.4, 1.1, 1.0, 2.5], [.4, 0, 1.7, 1.3, 1.2, 2.5], [1.1, 0, 1.5, 1.15, 1.05, 2.5]], { m: 'frame', n: 18 }); front(k, 0, .5, 1.15, () => k.plate(both([[.7, -.7], [.62, .2], [0, 1.0]]), .3, { m: 'main', b: .1 }), -.12); k.mirror(() => outer(k, 1.45, .35, 0, () => k.plate([[-.6, -.8], [.2, -.8], [.85, -.3], [.85, .4], [.2, .8], [-.6, .8]], .3, { m: 'main', b: .1 }), -.12))
  },
  torso(k) {
    // black muscles of steel below, the red shell above
    const B = cloth(k, [[-1.6, 0, 1.6, 1.2, 1.1, 2.4], [-.8, 0, 1.4, 1.1, 1.0, 2.5], [.2, 0, 1.5, 1.15, 1.05, 2.5]], { m: 'frame', n: 18 }); for (const y of [.95, 1.35, 1.75]) k.mirror(() => cover(k, B, { u: [y - .16, y + .16], v: [.06, .5], h: .14, m: 'rubber', na: 2, nb: 3, b: .06 }))
    const S = form([[0, 1.0, .1, 1.35, 1.1, 1.2, 2.4], [0, 1.6, .15, 1.95, 1.55, 1.55, 2.5], [0, 2.3, .1, 2.35, 1.9, 1.3, 2.5], [0, 3.1, -.1, 2.25, 1.9, .6, 2.3], [0, 3.9, -.5, 1.65, 1.6, .4, 2.2], [0, 4.4, -.9, .9, .9, .5, 2.1]], [1, 0, 0])
    hide(k, S, { m: 'main', n: 20 })
    // the collar: a ring that leans to the front, black inside, and the box with a white bar in front of it
    k.at(0, 3.3, .72, () => { k.lathe([[1.6, -.9], [1.92, -.3], [1.86, .5], [1.5, .74], [1.36, .4]], { n: 8, m: 'main', hi: [2] }); k.lathe([[1.42, .5], [1.2, .42], [0, .42]], { n: 8, m: 'ink' }) }, [.95, 0, 0], [1, 1, 1.1])
    k.at(0, 1.95, 2.0, () => { skin(k, [[[-1.0, -.6, -.4], [1.0, -.6, -.4], [1.2, .62, -.4], [-1.2, .62, -.4]], [[-.9, -.5, .34], [.9, -.5, .34], [1.1, .5, .4], [-1.1, .5, .4]]], { m: 'main', hi: [2], by: [0, 1, 0] }); k.at(0, .12, .38, () => k.box(1.6, .36, .2, { m: 'accent', b: .05 })) }, [-.2, 0, 0])
    k.at(0, 4.35, -.35, () => k.plate(both([[.2, -1.0], [.26, .2], [.14, .5]]), .3, { m: 'accent', b: .06 }), [.1, 0, 0])
  },
  back(k) {
    // a humped shell, the horns with black ribs inside, and the hose to the gun
    const S = form([[0, 1.2, -1.3, 1.1, .5, .9, 2.4], [0, 2.4, -1.5, 1.8, .6, 1.5, 2.4], [0, 3.7, -1.35, 1.7, .6, 1.3, 2.3], [0, 4.4, -1.0, .8, .4, .6, 2.2]]); hide(k, S, { m: 'main', n: 18 })
    k.mirror(() => {
      const P = [[1.0, 3.2, -1.9, .95, .8], [2.1, 3.9, -1.9, 1.0, .8], [2.75, 5.2, -1.6, .85, .62], [2.65, 6.6, -1.1, .5, .38], [2.2, 7.7, -.6, .05, .05]]
      blade(k, P.map(([x, y, z, w, u]) => [x, y, z, w, u]), { m: 'main', ref: [1, .2, 0], cut: CUTS.lens })
      // the black ribs on their inner side
      const Q = c => form(P.map(([x, y, z, w, u]) => [x - .06, y + .1, z + u * .56, w * c, u * .5, u * .5, 2]), [1, .2, 0]), F = Q(.74), n = 11; hide(k, Q(.62), { m: 'ink', n: 8, seg: 3, a: .25 })
      k.one(() => { for (let i = 0; i < n; i++) hide(k, F, { a: .3 + i * .31, b: .3 + (i + .7) * .31, m: 'frame', n: 10, seg: 1 }) })
    })
    hose(k, [[-.5, 2.3, -2.7], [-2.2, 2.8, -4.0], [-4.4, 1.9, -3.7], [-4.7, .4, -2.0], [-3.7, .2, -.9]], .28, { m: 'metal', rib: 'frame', n: 20 })
  },
  head(k) {
    // a narrow steel head with one upright red light
    k.at(0, .15, .1, () => { stack(k, [[-.9, .5, .55], [.2, .74, .78, .05], [.8, .66, .72], [1.1, .36, .42, -.05, true]], { m: 'frame', n: 12 }); k.mirror(() => front(k, .4, .3, .66, () => k.plate([[-.12, -.55], [.16, -.4], [.16, .5], [-.12, .7]], .16, { m: 'accent', b: .05 }), -.05, .3)); k.at(0, .32, .74, () => k.lathe([[.3, -.1], [.27, .14], [.16, .26], [0, .3]], { axis: 'z', n: 12, m: 'glow', soft: true }), [0, 0, 0], [1, 1.5, 1]); k.at(0, -.42, .74, () => k.box(.5, .16, .16, { m: 'accent', b: .04 })) })
  },
  pad(k) {
    // a plate with corners and a white disc on it
    k.at(.75, .25, .1, () => { outer(k, -.1, .35, 0, () => { k.loft([{ y: -.2, p: [[-.95, -1.25], [.7, -1.45], [1.35, -.6], [1.35, .6], [.7, 1.45], [-.95, 1.25]] }, { y: .35, p: [[-.95, -1.25], [.7, -1.45], [1.35, -.6], [1.35, .6], [.7, 1.45], [-.95, 1.25]] }, { y: .75, p: [[-.7, -.85], [.5, -.95], [.95, -.4], [.95, .4], [.5, .95], [-.7, .85]], hi: true }], { m: 'main' }); k.at(.1, .74, .1, () => { k.lathe([[.7, 0], [.62, .08], [0, .1]], { n: 6, m: 'accent' }); k.lathe([[.34, .08], [.34, .14], [.18, .14], [.18, .08]], { n: 6, m: 'ink' }) }) }, .16) })
  },
  upper(k, a) { const S = cloth(k, [[-.3, 0, .74, .78, .78], [.6, 0, .84, .88, .86], [a, 0, .72, .76, .76]], { m: 'frame' }); for (const u of [.6, 1.0, 1.4]) band(k, S, u, .1, 'rubber', .1) },
  fore(k, b) {
    // a red shell with two white bars and a spike that runs past the hand
    const S = cloth(k, [[-.5, .0, .74, .8, .74], [.3, .05, .98, 1.05, .9], [1.2, .02, .92, 1.0, .84], [b - .15, 0, .66, .7, .62]])
    for (const u of [1.2, 1.8]) cover(k, S, { u: [q => u - .1 + .3 * q, q => u + .1 + .3 * q], v: [.5, 2.0], h: .12, m: 'accent', na: 1, nb: 6, b: .03 })
    skin(k, [[[.5, -.5, -.7], [1.0, -.5, -.5], [1.0, -.5, .5], [.5, -.5, .7]], [[.55, -2.0, -.5], [.95, -2.0, -.4], [.95, -2.0, .4], [.55, -2.0, .5]], [[.55, -3.5, -.06], [.62, -3.5, -.06], [.62, -3.5, .06], [.55, -3.5, .06]]], { m: 'main', hi: [1] })
  },
}
/** The claw arm: the elbow is at 0. A red cuff with three slots, a dark neck with a lit line, and two big shells that open to the front. */
const claw = k => {
  const S = form([[0, 0, -1.7, .5, .5, .5], [0, 0, -1.1, 1.05, 1.0, 1.0], [0, .05, .3, 1.3, 1.2, 1.15], [0, 0, 1.6, .95, .9, .9]]); hide(k, S, { m: 'main', n: 16 }); for (const x of [-.44, 0, .44]) on(k, S, 2.15, x, .02, () => k.box(.28, .14, .85, { m: 'ink', b: .03 }))
  k.lathe([[1.0, 1.35], [1.1, 1.45], [1.05, 1.7], [.9, 1.75]], { axis: 'z', n: 14, m: 'frame', hi: [2] })
  k.at(0, 0, 2.8, () => { slice(k, [[-1.4, .55], [1.6, .5], [1.6, -.5], [-1.4, -.6]], 1.15, { m: 'frame' }); k.at(0, .56, .1, () => k.box(.24, .14, 2.6, { m: 'glow', b: .03 })); k.mirror(() => { for (const z of [-.7, -.2, .3]) k.at(.42, .54, z, () => k.box(.3, .12, .16, { m: 'glow', b: .02 }), [0, .5, 0]) }) })
  k.at(0, 0, 4.6, () => { k.box(1.0, .95, .7, { m: 'accent', b: .1 }); k.at(0, 0, .36, () => k.box(.62, .6, .12, { m: 'glow', b: .03 })) })
  k.mirror(() => { const C = blade(k, [[.75, 0, 3.0, .24, .3], [1.45, 0, 3.9, .72, 1.0], [1.62, 0, 5.2, .72, 1.05], [1.2, 0, 6.7, .5, .7], [.5, 0, 8.1, .03, .05]], { m: 'main', up: [0, 1, 0], cut: CUTS.lens }); for (const u of [1.5, 2.3]) for (const t of [1, -1]) k.tube([C(u, -.8, .3 * t, .02), C(u + .18, -.3, .92 * t, .03), C(u + .2, .5, .92 * t, .03), C(u + .1, .96, .2 * t, .02)], .055, { m: 'ink', n: 5, step: 3 }) })
}
models['cnc4.nod.cyborg-commando'] = { paint: { ...NOD, main: '#c5242c', frame: '#34343e', rubber: '#55555f', trim: '#c5242c', glow: '#ff2a1c' }, build: (rig, u) => trooper(rig, u, cyborg, { right: { at: [-3.6, -.1, .55], rot: [.12, .06, 0], draw: claw, grip: { at: [0, .3, -.7], bare: true, bar: [0, 1, 0], pole: [-.35, -.2, -1] }, mouth: [[0, 0, 5.2]], swing: .16 }, left: { at: [3.1, -.5, 1.0], rot: [1.2, -.2, .3] } }) }

// ---------------------------------------------------------------- Hijacker: a slim woman in a black suit with silver plates on her lower arms and legs, a blank red oval for a face, and three long ribbed cables that sweep back from her head
const thief = {
  ...glove('frame', .64),
  bones: { ...MAN, scale: .3, hip: [.86, 4.95], a: 2.15, b: 2.1, h: .85, foot: [1.35, 1.25, -1.15], waist: 5.35, neck: 2.95, headZ: .2, shoulder: [1.6, 2.4, 0], arm: [1.9, 1.85], chest: .2, bow: .12 },
  thigh(k, a) { cloth(k, [[-.45, 0, .82, .9, .95], [.4, 0, .92, .98, .96], [1.3, .03, .78, .84, .78], [a, .04, .62, .68, .62]], { m: 'frame' }) },
  shin(k, b) {
    const S = cloth(k, [[-.4, .04, .64, .72, .64], [.2, .02, .7, .72, .78], [.9, -.02, .74, .7, .86], [b, 0, .56, .6, .6]], { m: 'main' })
    for (const u of [1.3, 1.85, 2.4]) band(k, S, u, .15, 'main', .1); front(k, 0, .3, .66, () => k.plate(both([[.3, -.8], [.58, -.3], [.54, .4], [.2, .8]]), .32, { m: 'main', b: .14 }), -.05)
  },
  boot(k, h) { boot(k, h, { m: 'main', sole: 'frame', w: .74, l: 1.6, back: -.8 }); k.mirror(() => { for (const [x, y, z, r] of [[.68, -.45, .1, .13], [.72, -.4, .7, .13], [.6, -.02, .1, .12]]) k.at(x, y, z, () => k.lathe([[r, -.1], [r, .1], [0, .1]], { axis: 'x', n: 8, m: 'ink' })) }) },
  pelvis(k) {
    const S = cloth(k, [[-.9, 0, 1.05, .8, .78], [-.2, 0, 1.3, .98, 1.0], [.5, 0, 1.5, 1.05, 1.15], [1.0, 0, 1.3, .95, 1.05]], { m: 'frame', n: 18 })
    cover(k, S, { u: [q => 1.05 - .35 * Math.abs(q * 2 - 1), q => 1.5 - .5 * Math.abs(q * 2 - 1)], v: [-1.6, 1.6], h: .16, m: 'main', na: 2, nb: 10 }); front(k, 0, .05, .92, () => k.plate(both([[.4, -.3], [.3, .4], [0, .85]]), .24, { m: 'main', b: .08 }), .04)
  },
  torso(k) {
    const S = cloth(k, [[-2.95, 0, .6, .5, .5], [-2.6, 0, 1.35, .75, .8], [-1.9, .04, 1.45, 1.0, .95], [-1.0, .02, 1.15, .88, .82], [-.2, 0, .98, .76, .74], [.3, 0, 1.1, .84, .84]], { m: 'frame', n: 20 })
    // a silver breast plate in two halves, a collar with a ring
    k.mirror(() => { cover(k, S, { u: [1.35, 2.75], v: [.06, .95], h: .12, bulge: .42, m: 'main', na: 6, nb: 6 }); cover(k, S, { u: [1.7, 3.3], v: [2.2, 3.05], h: .12, m: 'main', na: 4, nb: 4 }) })
    k.lathe([[.68, 2.65], [.86, 2.75], [.86, 3.05], [.66, 3.2]], { n: 16, m: 'metal', hi: [2] }); stack(k, [[2.6, .5, .5], [3.6, .44, .46]], { m: 'rubber' })
    for (let i = 0; i < 3; i++) cover(k, S, { u: [3.0 + i * .5, 3.2 + i * .5], v: [-.4, .4], h: .1, m: 'rubber', na: 1, nb: 4, b: .04 })
  },
  head(k) {
    // the helmet, the lit oval, and a thin guard under it
    k.at(0, .95, -.05, () => { ball(k, 1.02, { m: 'main', n: 18 }) }, [0, 0, 0], [.88, 1.05, 1.02]); k.at(0, .88, .5, () => ball(k, .78, { m: 'glow', n: 18 }), [0, 0, 0], [.92, 1.25, .86])
    k.at(0, .85, .2, () => k.lathe([[.98, -.14], [1.1, -.08], [1.1, .1], [.98, .16]], { axis: 'z', n: 18, m: 'frame', hi: [2] }), [-.05, 0, 0], [.86, 1.08, 1]); k.at(0, .05, .95, () => { k.box(1.0, .2, .26, { m: 'metal', b: .06 }); k.mirror(() => k.at(.62, .1, -.4, () => k.box(.2, .3, .9, { m: 'metal', b: .06 }), [0, -.3, 0])) })
    k.at(0, 1.75, -.35, () => k.lathe([[.86, -.3], [.92, .0], [.7, .3], [0, .36]], { n: 14, m: 'frame', soft: true }), [-.4, 0, 0])
    // three cables: thick rings of red with dark gaps, that get thinner and droop behind her
    const cable = pts => { const S = form(pts), n = 24; hide(k, form(pts.map(([x, y, z, r]) => [x, y, z, r * .72, r * .72, r * .72])), { m: 'ink', n: 8, seg: 3 }); k.one(() => { for (let i = 0; i < n; i++) { const u = i / n * S.n, v = (i + .68) / n * S.n; hide(k, S, { a: u, b: v, m: 'trim', n: 9, seg: 1 }) } }) }
    const row = (l) => l.map(([x, y, z, r]) => [x, y, z, r, r, r])
    cable(row([[0, 1.5, -.1, .44], [0, 2.9, -1.0, .54], [0, 3.6, -3.0, .5], [.1, 3.3, -5.6, .4], [.5, 1.9, -7.8, .28], [.8, -.3, -9.0, .1]]))
    k.mirror(s => cable(row([[.35, 1.45, .0, .44], [1.4, 2.7, -.8, .52], [2.7, 2.9, -2.5, .48], [3.7, 1.8, -4.4, .38], [4.0, s > 0 ? .0 : .6, -5.9, .28], [s > 0 ? 3.6 : 4.8, s > 0 ? -2.2 : -1.0, -6.9, .1]])))
  },
  pad(k) { k.at(.1, .02, 0, () => { ball(k, .74, { m: 'frame', n: 14 }); outer(k, .62, 0, .1, () => k.lathe([[.4, 0], [.4, .1], [.22, .16], [0, .16]], { n: 6, m: 'trim' }), .2) }) },
  upper(k, a) { cloth(k, [[-.2, 0, .6, .64, .64], [.6, 0, .64, .68, .66], [a, 0, .5, .54, .54]], { m: 'frame' }) },
  fore(k, b) { const S = cloth(k, [[-.35, 0, .54, .58, .54], [.35, .02, .68, .74, .68], [1.1, 0, .64, .7, .62], [b - .1, 0, .48, .52, .48]], { m: 'main' }); for (const u of [1.0, 1.6, 2.2]) band(k, S, u, .15, 'main', .1) },
}
models['cnc4.nod.hijacker'] = { paint: { ...NOD, main: '#b9bcc4', frame: '#3b3742', panel: '#b9bcc4', rubber: '#57525e', trim: '#dd1f24', glow: '#ff3a2e' }, build: (rig, u) => trooper(rig, u, thief, { right: { at: [-2.75, .55, 1.5], rot: [.5, .5, -.1], swing: .4, grip: { at: [0, 0, 0], pole: [-1, -.5, -.6] } }, left: { at: [2.9, .2, 1.3], rot: [.7, -.4, .1], swing: .4, grip: { at: [0, 0, 0], pole: [1, -.5, -.6] } } }) }

// ---------------------------------------------------------------- Engineer (the GDI one): a bulky suit whose whole chest is a window of six panes, a drum on its back with two small jets, and a yellow and black lifting arm that ends in a two-pronged fork
const mechanic = {
  ...glove('main', .9),
  bones: { scale: .44, hip: [1.15, 3.35], a: 1.4, b: 1.5, h: 1.0, foot: [1.75, 1.0, -.85], waist: 3.8, neck: 4.2, headZ: 0, shoulder: [2.35, 2.6, .1], arm: [1.85, 1.8], chest: .2, bow: .12, stride: 4.6, lift: .7, toe: 2.6 },
  thigh(k, a) { const S = cloth(k, [[-.35, 0, .9, .95, .95, 2.4], [.5, 0, 1.0, 1.08, 1.0, 2.4], [a, 0, .86, .92, .86, 2.4]], { m: 'main' }); for (const u of [.75, 1.25]) band(k, S, u, .11, 'ink', .05) },
  shin(k, b) {
    const S = cloth(k, [[-.3, 0, .84, .92, .84, 2.4], [.4, .02, .98, 1.05, .96, 2.4], [b - .2, .04, 1.16, 1.22, 1.12, 2.5], [b + .3, .04, 1.18, 1.22, 1.16, 2.5]], { m: 'main' })
    for (const u of [1.1, 1.6]) band(k, S, u, .11, 'ink', .05); band(k, S, 2.15, .2, 'trim', .08); front(k, 0, .0, .9, () => k.plate(both([[.4, -.5], [.62, 0], [.42, .5]]), .34, { m: 'main', b: .12 }), -.05)
  },
  boot(k, h) {
    // a square foot, two blocks for toes and one for a heel
    pile(k, [[-h, 2.0, 2.0], [-h + .5, 2.1, 2.1], [0, 1.6, 1.6, 0, true]], { m: 'main' }); for (const [x, z, t, l] of [[.55, 1.3, .16, 1.2], [-.55, 1.3, -.16, 1.2], [0, -1.2, PI, .9]]) k.at(x, -h, z, () => slice(k, [[-.5, 0], [l * .7, 0], [l * .7, .42], [l * .3, .72], [-.5, .8]], .82, { m: z > 0 ? 'metal' : 'frame', b: .12 }), [0, t, 0])
  },
  pelvis(k) { cloth(k, [[-.6, 0, 1.3, 1.1, 1.05, 2.5], [.3, 0, 1.6, 1.25, 1.2, 2.5], [1.0, 0, 1.45, 1.15, 1.1, 2.5]], { m: 'frame', n: 18 }); front(k, 0, .4, 1.15, () => k.plate(both([[.85, -.6], [.7, .3], [.3, .75]]), .3, { m: 'main', b: .1 }), -.08) },
  torso(k) {
    // the body: an egg that leans to the front, cut into panes
    const R = (y, w, f, r, c = .62) => [[-w, y, -r + c], [-w, y, f - c], [-w + c * .9, y, f], [w - c * .9, y, f], [w, y, f - c], [w, y, -r + c], [w - c, y, -r], [-w + c, y, -r]]
    skin(k, [R(.1, 1.25, 1.1, 1.0, .4), R(.8, 1.7, 1.75, 1.3), R(2.0, 1.95, 2.0, 1.5), R(3.2, 1.85, 1.75, 1.5), R(4.2, 1.45, 1.0, 1.3, .5), R(4.7, 1.0, .4, 1.0, .4)], { m: 'main', hi: i => i === 4, by: [0, 1, 0] })
    // the window: a dark frame and six panes; under it a grille
    const f = y => (y < 2 ? lerp(1.75, 2.0, (y - .8) / 1.2) : y < 3.2 ? lerp(2.0, 1.75, (y - 2) / 1.2) : lerp(1.75, 1.0, y - 3.2)), w = y => (y < 2 ? lerp(1.7, 1.95, (y - .8) / 1.2) : y < 3.2 ? lerp(1.95, 1.85, (y - 2) / 1.2) : lerp(1.85, 1.45, y - 3.2)) - .56
    for (const [a, b] of [[1.0, 1.95], [2.05, 3.12]]) {
      patch(k, [[-w(a) + .06, a, f(a)], [w(a) - .06, a, f(a)], [w(b) - .06, b, f(b)], [-w(b) + .06, b, f(b)]], 'glass', { h: .16, out: [0, 0, 1] })
      k.mirror(() => patch(k, [[w(a) + .08, a, f(a) - .06], [w(a) + .56, a, f(a) - .58], [w(b) + .56, b, f(b) - .58], [w(b) + .08, b, f(b) - .06]], 'glass', { h: .16, out: [1, 0, 1] }))
    }
    k.mirror(() => k.tube([[w(1) + .02, .9, f(.95) + .1], [w(2) + .02, 2, f(2) + .1], [w(3.2) + .02, 3.2, f(3.2) + .08]], .1, { m: 'main', step: 3 })); k.at(0, 2.0, 2.06, () => k.box(3.0, .18, .24, { m: 'main', b: .05 }))
    k.at(0, .52, 1.42, () => k.box(1.5, .5, .4, { m: 'frame', b: .1 }), [-.6, 0, 0])
    // the blue cells above the window
    patch(k, [[-1.2, 3.32, 1.66], [1.2, 3.32, 1.66], [.95, 4.06, 1.1], [-.95, 4.06, 1.1]], 'panel', { h: .14, out: [0, .6, 1] }); k.mirror(() => patch(k, [[1.32, 3.32, 1.56], [1.8, 3.32, 1.08], [1.45, 4.0, .6], [1.05, 4.0, 1.02]], 'panel', { h: .12, out: [1, .4, 1] }))
  },
  back(k) {
    // a ribbed hose over the top, the drum behind, and the jets under it
    k.at(0, 3.9, -1.75, () => { k.lathe([[0, -1.35], [.9, -1.35], [1.1, -1.15], [1.1, 1.15], [.9, 1.35], [0, 1.35]], { axis: 'x', n: 16, m: 'main', hi: [1, 3] }); k.lathe([[1.1, -.5], [1.18, -.44], [1.18, .44], [1.1, .5]], { axis: 'x', n: 16, m: 'frame' }); for (const x of [-.3, 0, .3]) k.lathe([[1.17, x - .08], [1.26, x - .04], [1.26, x + .04], [1.17, x + .08]], { axis: 'x', n: 16, m: 'metal' }) }); k.at(0, 2.3, -1.6, () => k.box(2.4, 2.6, 1.0, { m: 'frame', b: .2 }))
    k.mirror(() => k.at(1.0, 1.9, -2.4, () => { k.lathe([[0, .9], [.5, .8], [.62, .4], [.62, -.5], [.5, -.8], [.42, -.8], [.4, -.5], [0, -.5]], { n: 12, m: 'main', hi: [3] }); k.lathe([[.63, -.1], [.68, -.05], [.68, .2], [.63, .25]], { n: 12, m: 'trim' }); k.lathe([[.38, -.7], [.3, -1.2], [0, -2.0]], { n: 10, m: 'glow' }) }))
    // where the lifting arm is hung
    k.at(-1.5, 3.7, -1.8, () => { k.lathe([[0, -2.45], [.46, -2.45], [.46, -1.0], [.7, -1.0], [.7, .2], [0, .2]], { axis: 'x', n: 14, m: 'frame', hi: [2] }) })
  },
  pad(k) { k.at(.15, .05, 0, () => { ball(k, 1.0, { m: 'main', n: 16 }); outer(k, .9, .05, .1, () => k.lathe([[.5, 0], [.5, .1], [0, .14]], { n: 14, m: 'accent' }), .3) }) },
  upper(k, a) { const S = cloth(k, [[-.2, 0, .74, .78, .78], [.6, 0, .82, .86, .84], [a, 0, .72, .76, .76]], { m: 'main' }); for (const u of [.6, 1.2]) band(k, S, u, .15, 'ink', .05) },
  fore(k, b) { const S = cloth(k, [[-.4, 0, .74, .8, .74], [.3, 0, .94, 1.0, .92], [1.1, 0, .92, .98, .9], [b - .1, 0, .7, .74, .7]], { m: 'main' }); band(k, S, 1.3, .22, 'trim', .08); band(k, S, 1.8, .1, 'ink', .06); band(k, S, 2.25, .16, 'trim', .08) },
}
/** The lifting arm: a striped link from the back down to an elbow, a dark ram to the front, and the fork. The hand holds the ram at 0. */
const lifter = k => {
  const marks = (n, l, w, h) => k.one(() => { for (let i = 0; i < n; i++) k.at(0, 0, (i - (n - 1) / 2) * l / n, () => k.box(w, h, l / n * .42, { m: 'ink', b: 0 }), [0, 0, 0]) })
  k.at(-.95, .1, -3.3, () => {
    k.at(0, 0, 0, () => k.lathe([[0, -.55], [.86, -.55], [.98, -.42], [.98, .42], [.86, .55], [0, .55]], { axis: 'x', n: 16, m: 'trim', hi: [1, 3] })); k.at(-.56, 0, 0, () => k.lathe([[.5, -.14], [.5, 0], [0, 0]], { axis: 'x', n: 12, m: 'frame' }))
    k.at(0, 0, 0, () => { slice(k, [[-.7, .3], [.75, .3], [1.0, 1.6], [.85, 3.9], [.1, 4.5], [-.7, 4.1], [-.85, 1.6]], .86, { m: 'trim' }); for (let i = 0; i < 4; i++) k.at(0, 1.35 + i * .82, .05, () => k.box(.92, .34, 1.7, { m: 'ink', b: .02 }), [-.55, 0, 0]) })
  })
  beam(k, [[-.95, .1, -2.9, .8, 1.0], [-.35, .06, -1.0, .8, .95]], 'trim'); beam(k, [[-.5, .06, -1.6, .66, .7], [0, 0, .2, .66, .7], [.1, 0, 1.7, .66, .7]], 'frame'); beam(k, [[-.5, .5, -1.7, .3, .3], [.1, .5, 1.5, .3, .3]], 'metal')
  k.at(.1, 0, 1.9, () => {
    k.at(0, 0, 0, () => k.lathe([[.55, -.4], [.66, -.3], [.66, .3], [.55, .4]], { axis: 'z', n: 14, m: 'metal', hi: [1] })); k.at(0, 0, .6, () => { k.box(3.4, .95, .8, { m: 'trim', b: .16 }); for (const x of [-.75, .75]) k.at(x, 0, 0, () => k.box(.36, 1.0, .86, { m: 'ink', b: .02 }), [0, 0, .5]); k.at(0, .5, 0, () => k.lathe([[.32, 0], [.32, .08], [0, .1]], { n: 12, m: 'frame' })) })
    k.mirror(() => k.at(1.42, 0, .9, () => {
      // a prong: yellow outside, steel inside, cut to a point
      skin(k, [[[-.34, -.46, 0], [.34, -.46, 0], [.34, .46, 0], [-.34, .46, 0]], [[-.2, -.44, 2.2], [.3, -.44, 2.2], [.3, .44, 2.2], [-.2, .44, 2.2]], [[-.2, -.22, 4.1], [.12, -.22, 4.1], [.12, .22, 4.1], [-.2, .22, 4.1]]], { m: 'trim', hi: [2], by: [0, 1, 0] }); patch(k, [[-.3, -.32, .3], [-.3, .32, .3], [-.2, .3, 2.2], [-.2, .12, 3.9], [-.2, -.12, 3.9], [-.2, -.3, 2.2]], 'metal', { h: .1, out: [-1, 0, 0], b: .03 })
      for (const z of [.7, 1.5, 2.3]) k.at(.05, 0, z, () => k.box(.6, .94, .34, { m: 'ink', b: .02 }), [.5, 0, 0])
    }, [0, -.05, 0]))
  })
}
models['cnc4.shared.engineer'] = { paint: { ...GDI, main: '#cfb488', glass: '#4fae8e', glow: '#6ab4ff', rubber: '#33302a' }, build: (rig, u) => trooper(rig, u, mechanic, { right: { at: [-3.2, .5, 1.6], rot: [.12, .08, 0], draw: lifter, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [-.5, .8, 0], pole: [-1, -.3, -.6] }, mouth: [[.1, 0, 6.2]], swing: .1 }, left: { at: [3.4, .1, 1.1], rot: [.9, -.3, .2] } }) }
