// Units of Command & Conquer 3: Tiberium Wars and Kane's Wrath: tan slabs with blue slots (GDI), black shells with red light (Nod), dark ridged shells with violet light (Scrin).
import { rect, oval, both, scaled, inset } from '../shape.js'
import { sec, hull, fin, skin, ball, dome, blade, inlay, wing, sheet, lerp, sub, cross, unit } from '../forms.js'
import { afloat, tracks, trooper, tyre, walk, wheels, hand } from '../frames.js'
import { form, hide, cover, on, taper } from '../beasts.js'

export const models = {}
const PI = Math.PI
const GDI = { main: '#c8ac79', frame: '#4b463e', trim: '#eab02f', panel: '#94805a', metal: '#a2a19b', rubber: '#3a3942', glow: '#45e2f2', accent: '#efe5cb', ink: '#110f0c', glass: '#2f4d52' }
const NOD = { main: '#41454f', frame: '#292a32', trim: '#e2281d', panel: '#5a606c', metal: '#a9aeb9', rubber: '#33302f', glow: '#ff5236', accent: '#e9ecf1', ink: '#09090b', glass: '#ff7f38' }
const SCRIN = { main: '#4d4559', frame: '#2c2735', trim: '#a79db4', panel: '#6a4fd0', metal: '#8a8096', rubber: '#1e1a26', glow: '#8d92ff', accent: '#e4e6ff', ink: '#0a080e', glass: '#5d5bff' }

/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0, yaw = 0) => k.at(x, y, z, () => k.at(0, 0, 0, fn, [PI / 2 + tilt, 0, 0]), [0, yaw, 0])
/** Turns a plate to the outer side (+X): x goes down, z stays forward. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .12, ...o })
/** Slabs with cut corners on top of each other: [y, width, depth, z, worn]. */
const pile = (k, rows, { c = .24, m = 'main', x = 0 } = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(rect(w, d, Math.min(w, d) * c), 1, 1, x, z), hi })), { m })
/** The same with round corners: [y, half width, half depth, z, worn]. */
const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 12), 1, 1, 0, z), hi })), { soft: true, ...o })
/** A round joint across the unit. w: half as wide. */
const disc = (k, r, w, m = 'main', cap = 'metal') => { k.lathe([[0, -w], [r * .9, -w], [r, -w + .1], [r, w - .1], [r * .9, w], [r * .74, w], [r * .74, w - .1], [0, w - .1]], { axis: 'x', n: 18, m, hi: [1, 3] }); if (cap) k.mirror(() => k.lathe([[r * .62, w - .12], [r * .58, w + .05], [0, w + .05]], { axis: 'x', n: 14, m: cap, hi: [0] })) }
/** A row of flat bars [w, h, l] along dir ('x', 'y' or 'z'), as slots or lights. */
const bars = (k, n, gap, [w, h, l], m = 'ink', dir = 'z') => k.one(() => { for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * gap; k.at(dir === 'x' ? d : 0, dir === 'y' ? d : 0, dir === 'z' ? d : 0, () => k.box(w, h, l, { m, b: 0 })) } })
/** A flat patch on a slanted face with the corners a, b, c, d: its own corners are [u from a to b, v from a to d], h: how thick. */
const patch = (k, [a, b, c, d], uv, h = .12, o = {}) => {
  const at = ([u, v]) => [0, 1, 2].map(i => lerp(lerp(a[i], b[i], u), lerp(d[i], c[i], u), v)), P = uv.map(at), n = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), s = n[1] < 0 ? -1 : 1
  sheet(k, P.map(p => p.map((x, i) => x + n[i] * s * h)), h + .1, { b: .05, ...o })
}
/** A lamp facing +Z. */
const lamp = (k, x, y, z, r, m = 'glow') => k.at(x, y, z, () => { k.lathe([[r * 1.3, -.2], [r * 1.3, .04], [r, .1]], { axis: 'z', n: 10, m: 'frame' }); k.lathe([[r, .04], [r * .7, .16], [0, .2]], { axis: 'z', n: 10, m, soft: true }) })

// ---------------------------------------------------------------- MARV: a rolling fortress on four broad track pods, a low nose with a striped scoop, and a high turret with three thick barrels
models['cnc3.gdi.marv'] = { paint: { ...GDI, glass: '#46e07a', rubber: '#54556a' }, build(rig) {
  // a link: two thick blocks with a gap between them
  const link = (k, w) => { k.loft([{ y: -.1, p: rect(w * .98, .74) }, { y: .08, p: rect(w * .98, .7) }], { m: 'ink' }); for (const s of [1, -1]) k.loft([[.06, 1, 1], [.26, .94, .8]].map(([y, a, b]) => ({ y, p: scaled([[-w * .22, -.26 - s * .07], [w * .22, -.26 + s * .07], [w * .22, .26 + s * .07], [-w * .22, .26 - s * .07]], a, b, s * w * .26) })), { m: 'rubber', low: false }) }
  const hub = (k, r) => k.lathe([[0, 0], [r - .04, 0], [r, .05], [r, .5], [r * .8, .56], [r * .7, .42], [r * .3, .42], [r * .26, .62], [0, .62]], { axis: 'x', m: 'metal', n: 14, hi: [3] })
  tracks(rig, { half: 4.55, z: 3.9, l: 5.6, w: 2.3, n: 3, r: .62, front: [.72, .78], back: [.7, .62], pad: .8, rollers: 0, link, hub })
  tracks(rig, { half: 4.45, z: -3.7, l: 6.6, w: 2.5, n: 3, r: .7, front: [1.0, .95], back: [1.0, .8], pad: .8, rollers: 0, link, hub })
  rig.add('body', null, k => {
    // the shells of the pods: a skirt outside, a lid that comes down in front with two fingers over the track
    k.mirror(() => { for (const [x, z, w, l, h, e] of [[4.55, 3.9, 2.3, 5.6, 2.75, 0], [4.45, -3.7, 2.5, 6.6, 3.4, 1]]) k.at(x, 0, z, () => {
      const a = l / 2, lid = [[-a - .1, h - 1.5], [-a + .3, h - .1], [a * .1, h + .22], [a * .3, h + .05], [a * .2, h - .3], [-a + .6, h - .5], [-a + .3, h - 1.6]]
      slice(k, lid, w + .3)
      for (const s of [1, -1]) k.at(s * (w / 2 - .12), 0, 0, () => slice(k, [[a * .05, h + .24], [a * .58, h + .08], [a * .98, h - .85], [a * .76, h - 1.05], [a * .4, h - .4], [a * .05, h - .3]], .6))
      k.at(w / 2 + .28, 0, 0, () => slice(k, [[-a - .05, h - 1.35], [-a + .35, h + .02], [a * .25, h + .14], [a * .5, h - .9], [a * .12, 1.05], [-a * .55, .8]], .5))
      // a yellow stripe, a hatch on the lid
      k.at(w / 2 + .56, h * .56, -a * .22, () => k.box(.1, .18, a * .8, { m: 'trim', b: .02 }), [.5, 0, 0])
      k.at(0, h + .12, -.35 * a, () => k.plate(rect(1.1, 1.0, .2), .16, { m: 'panel', b: .06 }), [-.1, 0, 0])
      if (e) k.at(0, h + .28, -a * .82, () => { k.box(w * .96, .8, 2.0, { m: 'frame', b: .14 }); k.at(0, .42, 0, () => bars(k, 5, .38, [w * .84, .14, .16], 'metal')) }, [-.12, 0, 0])
    }) })
    // the arms to the pods
    k.mirror(() => { for (const z of [3.4, -3.2]) k.at(2.7, 1.5, z, () => k.box(2.2, 1.1, 1.9, { m: 'frame', b: .16 })) })
    hull(k, [sec(-6.6, [1.6, 3.0], [2.2, 2.4, 1.6], [1.6, 1.1]), sec(-5.6, [2.1, 3.7], [2.8, 3.0, 1.5], [2.0, .8]), sec(1.4, [2.1, 3.7], [2.8, 3.0, 1.5], [2.0, .8]), sec(2.6, [1.9, 2.9], [2.4, 2.4, 1.5], [1.8, .9])], { m: 'frame' })
    // the nose: a flat slab with round shoulders, a yellow band across it, and a green slit
    hull(k, [sec(1.6, [1.7, 3.0], [2.35, 2.5, 1.7], [1.9, 1.2]), sec(3.0, [1.75, 3.25], [2.45, 2.6, 1.6], [1.9, 1.1]), sec(5.6, [1.6, 3.0], [2.35, 2.35, 1.5], [1.7, 1.1]), sec(6.9, [1.0, 2.1], [1.9, 1.8, 1.4], [1.3, 1.2])], { m: 'main' })
    k.at(0, 3.12, 3.2, () => { k.mirror(() => k.at(1.35, .03, 0, () => k.plate([[-.55, -.3], [.62, -.3], [.62, .25], [-.4, .25]], .14, { m: 'trim', b: .04 }))); k.at(0, .1, 1.1, () => { k.lathe([[.72, -.1], [.72, .12], [.62, .16], [0, .16]], { n: 16, m: 'accent' }) }); k.at(0, .05, 2.5, () => k.box(1.5, .2, .42, { m: 'glass', b: .05 })) }, [.1, 0, 0])
    k.at(0, 1.72, 6.75, () => { k.box(2.5, .3, .7, { m: 'panel', b: .08 }); k.mirror(() => lamp(k, 1.5, -.02, .2, .2, 'accent')) })
    // the scoop with its warning stripes, green light below
    k.at(0, .95, 7.45, () => {
      k.box(5.6, 1.0, .5, { m: 'trim', b: .06 })
      k.one(() => { for (let i = -3; i <= 3; i++) k.at(i * .78, 0, .26, () => k.plate([[-.34, -.46], [.02, -.46], [.38, .46], [.02, .46]], .05, { m: 'ink', b: 0 }), [PI / 2, 0, 0]) })
      k.at(0, -.6, .12, () => k.box(5.4, .3, .5, { m: 'glass', b: .05 })); k.at(0, .1, -.6, () => k.box(4.2, .6, 1.1, { m: 'frame', b: .1 }))
    }, [-.35, 0, 0])
    // the high base of the turret
    const p = both([[1.5, 2.6], [3.0, 1.2], [3.1, -3.0], [2.0, -4.2]])
    k.at(0, 0, -1.6, () => { k.loft([{ y: 3.0, p: scaled(p, .94) }, { y: 3.5, p }, { y: 3.95, p }, { y: 5.0, p: scaled(p, .74, .74, 0, -.1) }, { y: 5.15, p: scaled(p, .7, .7, 0, -.1), hi: true }], { m: 'main' }); k.mirror(() => k.at(2.62, 4.5, -.9, () => k.plate(rect(.9, 3.0, .2), .16, { m: 'panel', b: .06 }), [0, 0, -.92])) })
    // boxes with green light behind it
    k.at(0, 4.3, -6.0, () => { k.box(4.4, 1.7, 1.5, { m: 'frame', b: .18 }); k.mirror(() => k.at(1.1, .88, 0, () => bars(k, 3, .46, [1.7, .12, .2], 'glass'))) }, [.2, 0, 0])
  })
  const tur = rig.node(null, [0, 5.1, -1.9])
  rig.add('turret', tur, k => {
    k.lathe([[2.0, -.1], [2.0, .3], [0, .3]], { n: 20, m: 'frame' })
    hull(k, [sec(-3.3, [1.3, 2.2], [1.75, 1.2, .5], [1.4, .25]), sec(-2.5, [1.5, 2.95], [2.35, 1.4, .5], [1.9, .2]), sec(1.3, [1.45, 2.8], [2.3, 1.4, .5], [1.9, .2]), sec(2.4, [1.1, 2.35], [1.65, 1.4, .7], [1.3, .4])], { m: 'main' })
    // the yellow plates on its slanted cheeks, the hatch on its roof
    k.mirror(() => { k.at(1.99, 2.12, -.6, () => { for (const z of [-1.35, -.45, .45, 1.35]) k.at(0, 0, z, () => k.plate(rect(1.0, .82, .08), .14, { m: 'trim', b: .04 })) }, [0, 0, -1.08]); k.at(2.38, .95, -.6, () => bars(k, 3, 1.0, [.1, .3, .5], 'frame')) })
    k.at(0, 2.92, -.9, () => { k.plate(rect(1.9, 2.5, .4), .34, { m: 'panel', b: .1 }); k.at(0, .34, .2, () => k.plate(rect(1.2, 1.2, .3), .14, { m: 'accent', b: .05 })); k.at(-.7, .3, -1.0, () => k.box(.3, .5, .3, { m: 'metal', b: .06 })) })
  })
  const gun = rig.add('main', tur, k => k.at(0, 1.6, 0, () => {
    // a neck, a drum with blue slots, and three barrels that end in blue slotted caps
    k.lathe([[1.0, 2.1], [1.16, 2.3], [1.16, 3.5], [1.0, 3.6]], { axis: 'z', n: 12, m: 'main', hi: [0] })
    k.moving('recoil', [0, 0, 3], () => {
      k.lathe([[1.0, 3.4], [1.34, 3.55], [1.34, 4.85], [1.12, 5.05], [0, 5.05]], { axis: 'z', n: 12, m: 'panel', hi: [0, 2] })
      k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, 4.2, () => { for (const y of [-.27, .02, .31]) k.at(1.33, y - .02, 0, () => k.box(.14, .17, .95, { m: 'glow', b: 0 })) }, [0, 0, i * PI / 3 + PI / 12]) })
      for (const [x, y] of [[0, .56], [.52, -.34], [-.52, -.34]]) k.at(x, y, 0, () => {
        k.lathe([[.36, 5.0], [.36, 6.2], [.48, 6.3], [.48, 8.3], [.38, 8.4], [.38, 8.55], [.56, 8.62], [.56, 9.7], [.46, 9.8], [.34, 9.8], [.3, 9.2], [0, 9.2]], { axis: 'z', n: 12, m: 'metal', hi: [7, 9] })
        k.lathe([[.5, 5.4], [.42, 6.18]], { axis: 'z', n: 12, m: 'frame' }); k.one(() => k.at(0, 0, 9.16, () => { for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => { for (const z of [-.22, .22]) k.at(.55, 0, z, () => k.box(.08, .34, .2, { m: 'glow', b: 0 })) }, [0, 0, i * PI / 3 + .2]) }))
      })
    })
  }))
  rig.main = { ...gun, mouth: [[0, 2.16, 9.8], [.52, 1.26, 9.8], [-.52, 1.26, 9.8]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Beam Cannon: a smooth black beetle on six wheels with a white band around its dome, and a fat eight-sided lamp of a gun, green inside
models['cnc3.nod.beam-cannon'] = { paint: { ...NOD, glow: '#46f06a', glass: '#ff8a4a' }, build(rig) {
  wheels(rig, { at: [[3.5, 3.5, 1.5, 1.75], [3.6, 0, 1.5, 1.75], [3.5, -3.5, 1.5, 1.75]], look(k, r, w) {
    tyre(k, r, w, { blocks: 12 })
    k.lathe([[r * .64, w * .3], [r * .62, w * .44], [r * .54, w * .44], [r * .5, w * .26], [r * .22, w * .3], [r * .2, w * .46], [0, w * .48]], { axis: 'x', n: 16, m: 'metal', hi: [1] }); k.lathe([[r * .64, -w * .4], [0, -w * .4]], { axis: 'x', n: 14, m: 'frame' })
    k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(w * .3, Math.cos(a) * r * .38, Math.sin(a) * r * .38, () => k.box(.1, .3, .2, { m: 'frame', b: 0 }), [a, 0, 0]) } })
  } })
  rig.add('body', null, k => {
    pile(k, [[1.3, 4.6, 9.4], [1.9, 5.2, 10], [2.6, 5.2, 10]], { m: 'frame', c: .1 })
    // the dome, from back to front
    const S = form([[0, 2.9, -5.6, 2.3, .9, .5, 2.6], [0, 2.9, -4.2, 3.1, 1.6, .7, 2.5], [0, 2.8, -1.4, 3.75, 2.5, .8, 2.3], [0, 2.7, 1.4, 3.8, 2.45, .8, 2.2], [0, 2.5, 3.9, 3.3, 1.95, .8, 2.2], [0, 2.3, 5.6, 2.2, .8, .7, 2.3]])
    hide(k, S, { m: 'main', n: 28, seg: 5 })
    // the white band runs from side to side around the front, a red one crosses behind the gun
    cover(k, S, { u: [q => 4.0 - 2.2 * Math.abs(2 * q - 1) ** 2.4, q => 4.26 - 2.2 * Math.abs(2 * q - 1) ** 2.4], v: [-1.4, 1.4], h: .1, m: 'accent', na: 1, nb: 22, b: .03 })
    cover(k, S, { u: [1.42, 1.66], v: [-1.62, 1.62], h: .2, m: 'trim', na: 1, nb: 16, b: .05 })
    k.mirror(() => { cover(k, S, { u: [.3, 1.25], v: [.9, 1.5], h: .14, m: 'frame', b: .05 }); cover(k, S, { u: [.5, 1.05], v: [1.1, 1.3], h: .26, m: 'trim', b: .04 }) })
    // white lightning on the back
    k.mirror(() => { cover(k, S, { u: [.72, 1.36], v: [.36, .56], h: .12, m: 'accent', b: .02 }); cover(k, S, { u: [.3, .86], v: [.6, .82], h: .12, m: 'accent', b: .02 }); cover(k, S, { u: [.7, .9], v: [.36, .82], h: .12, m: 'accent', b: .02 }) })
    // two tails that stick out behind
    k.mirror(() => { blade(k, [[2.1, 3.4, -4.2, .8, .5], [2.35, 3.75, -5.8, .62, .34], [2.5, 4.3, -7.3, .04, .05]], { m: 'main' }); k.at(1.0, 2.5, -5.7, () => k.box(1.0, .9, .5, { m: 'frame', b: .1 })); k.at(1.0, 2.55, -5.98, () => k.box(.6, .3, .1, { m: 'trim', b: .02 })) })
    // the hood: a dark mask over the nose with a tongue up the middle and wide points at its sides
    const f = q => 4.5 - .85 * Math.exp(-(((q - .5) / .085) ** 4)) - .5 * Math.max(0, Math.abs(q - .5) * 2 - .25)
    cover(k, S, { u: [f, 5], v: [-1.9, 1.9], h: .4, m: 'frame', na: 4, nb: 24, bulge: .06, b: .08 })
    k.at(0, 2.35, 6.0, () => { k.box(2.5, .7, .4, { m: 'frame', b: .12 }); k.at(0, 0, .16, () => k.box(2.1, .42, .2, { m: 'glass', b: .08 })) }, [-.2, 0, 0])
    k.mirror(() => {
      // the hood ends in a point over the front wheel, with three red lamps beside it
      blade(k, [[2.0, 2.2, 5.6, .5, .5], [3.2, 2.35, 5.0, .55, .4], [4.5, 2.95, 3.4, .04, .05]], { m: 'frame', ref: [0, 1, 0] })
      for (const [u, v] of [[4.62, .72], [4.5, 1.02], [4.75, 1.08]]) on(k, S, u, v, .38, () => { k.lathe([[.26, -.1], [.26, .06], [.19, .1]], { n: 10, m: 'ink' }); k.lathe([[.19, .05], [.12, .2], [0, .24]], { n: 10, m: 'trim' }) })
      k.at(1.7, 1.45, 5.2, () => k.lathe([[0, -.6], [.36, -.6], [.4, -.4], [.4, .3], [.28, .45], [0, .45]], { axis: 'z', n: 10, m: 'metal', hi: [3] }))
    })
  })
  const tur = rig.node(null, [0, 5.05, -.4])
  rig.add('turret', tur, k => {
    k.lathe([[2.25, -.42], [2.1, -.05], [1.7, .08], [0, .1]], { n: 24, m: 'panel', hi: [1] }); k.lathe([[.95, .05], [.8, .6], [0, .6]], { n: 12, m: 'frame' })
    k.mirror(() => k.at(.78, .75, .1, () => slice(k, [[-.6, -.6], [.6, -.6], [.3, .5], [-.3, .5]], .3, { m: 'frame' })))
  })
  const gun = rig.add('main', tur, k => k.at(0, 1.55, 0, () => k.moving('recoil', [0, 0, 0], () => {
    // eight flat sides that widen to the front, green lines along them, red blocks at the rim
    k.lathe([[0, -3.3], [.42, -3.3], [.62, -2.9], [1.12, 1.5], [1.3, 1.62], [1.3, 2.35], [1.12, 2.55], [.86, 2.55], [.74, 1.7]], { axis: 'z', n: 8, m: 'metal', hi: [5] })
    k.lathe([[.78, 1.95], [.5, 1.8], [0, 1.8]], { axis: 'z', n: 8, m: 'glow' })
    k.lathe([[.6, -3.0], [.76, -2.9], [.82, -2.2], [.7, -2.1]], { axis: 'z', n: 8, m: 'panel', hi: [1] })
    for (let i = 0; i < 8; i++) k.at(0, 0, 0, () => { k.at(.92, 0, -.25, () => k.box(.12, .2, 2.7, { m: 'glow', b: .03 }), [0, .108, 0]); if (i % 2) k.at(1.24, 0, 2.0, () => k.box(.14, .5, .36, { m: 'trim', b: .04 })) }, [0, 0, i * PI / 4])
  }), [-.1, 0, 0]))
  rig.main = { ...gun, mouth: [[0, 1.82, 2.6]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Devourer Tank: a low jagged shell with two prongs in front, two swollen violet sacs, and one long thin barrel down the middle
models['cnc3.scrin.devourer-tank'] = { paint: { ...SCRIN, glow: '#4dff63' }, build(rig) {
  const root = afloat(rig, 1.9, .12, .9)
  rig.add('body', root, k => {
    // the hull: slices that get wide and narrow, so its edge is jagged
    const ring = ([z, w, top, side, low]) => both([[0, top], [w * .42, top * .92 + side * .08], [w, side + .12], [w, side - .12], [w * .55, low], [0, low]]).map(([x, y]) => [x, y, z])
    skin(k, [[-6.0, 1.2, .9, .4, -.2], [-5.2, 2.6, 1.3, .3, -.6], [-3.6, 3.3, 1.4, .2, -.9], [-1.4, 3.0, 1.3, .15, -1.0], [.6, 3.1, 1.1, .1, -1.0], [2.4, 2.6, .8, .05, -.8], [3.8, 2.5, .5, -.05, -.6], [4.6, 1.4, .2, -.15, -.5]].map(ring), { m: 'frame', hi: [2] })
    k.mirror(() => {
      // the prong in front, with a green line along its edge
      sheet(k, [[.35, .72, 1.6], [.5, .5, 3.6], [1.7, .1, 4.8], [3.1, -.25, 6.3], [3.5, .0, 4.6], [3.2, .35, 2.6], [2.2, .8, 1.4]], .5, { m: 'main', b: .1 })
      sheet(k, [[.7, .78, 2.4], [1.0, .6, 3.6], [1.9, .3, 4.4], [2.6, .18, 5.1], [2.8, .3, 4.0], [2.5, .62, 2.6], [1.8, .88, 1.8]], .2, { m: 'metal', b: .07 })
      k.tube([[.62, .28, 3.75], [1.75, -.12, 4.95], [3.1, -.5, 6.45]], .14, { m: 'glow', step: 3 })
      // waves along the side, and the long spike at the back
      sheet(k, [[2.3, .85, 1.7], [3.4, .3, 2.3], [4.0, -.05, 1.2], [3.5, .2, .4], [2.2, .9, .2]], .5, { m: 'metal', b: .1 })
      sheet(k, [[2.4, .95, .3], [3.5, .3, .6], [4.3, -.1, -.6], [3.7, .25, -1.3], [2.4, 1.0, -1.4]], .5, { m: 'main', b: .1 })
      sheet(k, [[2.2, 1.0, -1.2], [3.6, .35, -.9], [4.5, .0, -2.2], [5.4, .15, -5.4], [4.1, .4, -4.2], [3.2, .8, -4.0], [2.2, 1.1, -3.4]], .55, { m: 'main', b: .1 })
      sheet(k, [[2.8, .98, -1.8], [3.7, .55, -1.6], [4.4, .3, -2.6], [4.7, .4, -3.7], [3.7, .78, -3.5], [2.9, 1.1, -3.1]], .2, { m: 'metal', b: .07 })
      // the raised shell behind: a roof with rings cut in it like the rings of a tree
      const C = [1.65, 2.05, -3.5], P = [[.3, 2.6, -1.3], [1.5, 2.2, -1.2], [2.9, 1.15, -2.2], [2.7, 1.3, -3.4], [3.3, 1.1, -5.0], [1.9, 2.0, -5.3], [1.5, 2.2, -6.6], [.3, 2.75, -5.8]], at = (c, h) => P.map(p => [lerp(C[0], p[0], c), lerp(C[1], p[1], c) + h, lerp(C[2], p[2], c)])
      sheet(k, at(1, 0), .9, { m: 'main', b: .14 }); sheet(k, at(.74, .14), .2, { m: 'trim', b: .08 }); sheet(k, at(.5, .26), .2, { m: 'main', b: .07 }); sheet(k, at(.26, .36), .2, { m: 'trim', b: .06 })
      // the sac, held by a lip of shell
      k.at(1.45, 1.0, .35, () => ball(k, 1, { m: 'glass', n: 18 }), [.06, .22, -.3], [1.25, 1.05, 1.9])
      blade(k, [[.7, 1.5, 2.2, .1, .16], [1.8, 1.1, 2.5, .2, .24], [2.7, .7, 1.0, .22, .26], [2.6, .9, -.8, .2, .24], [1.9, 1.6, -1.4, .12, .16]], { m: 'trim', up: [0, 1, 0] })
      k.at(.8, 1.35, -6.0, () => k.box(.8, .5, .7, { m: 'panel', b: .1 }))
    })
    // light below it
    k.at(0, -1.0, -1, () => k.lathe([[2.0, 0], [1.7, -.25], [0, -.3]], { n: 18, m: 'panel' }), [0, 0, 0], [1, 1, 1.7])
  })
  const gun = rig.add('main', root, k => {
    // the spine with a row of green chevrons, and the barrel that runs out of it into a forked end
    skin(k, [[-6.4, .4, 2.7], [-5.2, .66, 3.05], [-1.2, .62, 2.9], [0, .46, 2.45]].map(([z, w, y]) => both([[w * .6, y], [w, y - .3], [w, y - 1.1]]).map(([x, h]) => [x, h, z])), { m: 'frame', hi: [0, 4] })
    for (let i = 0; i < 5; i++) k.at(0, 3.0 - i * .04, -4.75 + i * .84, () => k.plate([[0, .42], [.4, 0], [.4, -.4], [0, .02], [-.4, -.4], [-.4, 0]], .1, { m: 'glow', b: .02 }), [.04, 0, 0])
    k.moving('recoil', [0, 2, 0], () => {
      k.at(0, 1.72, 0, () => {
      k.lathe([[.46, -1.0], [.46, 1.6], [.38, 1.8], [.36, 7.4], [.44, 7.6], [.44, 8.2]], { axis: 'z', n: 8, m: 'main', hi: [3] })
      k.mirror(() => { slice2(k, .34, [[7.2, .34], [8.4, .42], [9.6, .66], [9.1, .16], [9.5, -.4], [8.3, -.4], [7.2, -.3]], .3, 'main'); k.at(.36, .1, 4.4, () => k.box(.12, .16, 5.2, { m: 'trim', b: .03 })) })
      k.at(0, 0, 8.1, () => k.lathe([[.3, .1], [0, .3]], { axis: 'z', n: 8, m: 'glow' }))
      }, [-.03, 0, 0])
    })
  }, { at: [0, 0, 0] })
  rig.main = { ...gun, mouth: [[0, 1.6, 9.3]] }
  rig.sockets = {}
} }
/** A standing plate at x. */
function slice2(k, x, p, th, m) { k.at(x, 0, 0, () => slice(k, p, th, { m })) }

// ---------------------------------------------------------------- Zone Shatterer: a hover tank whose cannon lies beside its cab: a fat tube with blue slots and a power block on its tail, between two sloping shoulders on grey pads
models['cnc3.zocom.zone-shatterer'] = { paint: { ...GDI, trim: '#ea8a2c', panel: '#8d93a2', frame: '#494a55', metal: '#c3c7cf', glass: '#31475a' }, build(rig) {
  const root = afloat(rig, .75, .1, .9)
  // the pads that carry it: grey slabs with a slanted rim
  rig.add('drive', root, k => k.mirror(() => {
    const pad = (p, x, z, r) => k.at(x, 0, z, () => { k.loft([{ y: 0, p: inset(p, .3) }, { y: .25, p }, { y: .6, p }, { y: .95, p: inset(p, .4), hi: true }], { m: 'panel' }); k.loft([{ y: -.12, p: inset(p, .7) }, { y: .05, p: inset(p, .5) }], { m: 'glow' }) }, [0, r, 0])
    pad([[-1.9, -.7], [1.7, -.9], [2.3, 0], [1.5, 1.0], [-1.5, 1.2], [-2.3, .3]], 3.6, 3.3, .32); pad([[-2.1, -.8], [2.1, -.8], [2.5, .2], [1.6, 1.0], [-1.6, 1.0], [-2.5, .2]], 5.0, -2.3, PI / 2 - .12)
    for (const [x, z] of [[3.4, 2.8], [4.5, -2.0]]) k.at(x, .8, z, () => k.box(.9, 1.0, .9, { m: 'frame', b: .1 }))
  }))
  rig.add('body', root, k => {
    // the low deck between the shoulders, with a bar across its front
    k.loft([{ y: .9, p: rect(5.6, 9.4, .6) }, { y: 1.2, p: rect(6.2, 10, .6) }, { y: 1.9, p: rect(6.2, 10, .6) }, { y: 2.05, p: rect(5.9, 9.7, .6), hi: true }], { m: 'frame' })
    k.at(1.0, 2.05, 3.2, () => { k.plate(rect(2.0, 2.4, .3), .22, { m: 'panel', b: .07 }); k.at(0, .22, .2, () => k.plate(rect(1.1, 1.1, .2), .12, { m: 'metal', b: .04 })) })
    k.at(0, 1.55, 5.05, () => { k.box(4.6, .6, .5, { m: 'panel', b: .1 }); k.mirror(() => k.at(1.55, 0, .1, () => k.box(1.2, .85, .7, { m: 'main', b: .12 }))) })
    k.mirror(() => {
      // a shoulder: a shell that slopes down outwards and to the front, and a thick strap bent over it
      const lo = [[2.5, 4.4], [3.7, 5.0], [5.9, 3.0], [6.3, .9], [6.3, -2.2], [5.3, -4.4], [2.6, -4.4]], hi = [[2.5, .9], [3.1, 1.2], [4.1, .9], [4.4, .3], [4.4, -1.9], [3.9, -3.2], [2.6, -3.2]]
      k.loft([{ y: 1.05, p: inset(lo, .35) }, { y: 1.3, p: lo }, { y: 1.9, p: lo }, { y: 3.55, p: hi }, { y: 3.68, p: inset(hi, .12), hi: true }], { m: 'main' })
      const slab = (z0, z1, m, h, d) => skin(k, [z0, z1].map(z => [[2.4, 3.7 + h, z], [4.45, 3.68 + h, z], [6.42 + d, 2.0 + h * .4, z], [6.5 + d, 1.2, z], [6.0, 1.2, z], [4.0, 3.0, z], [2.4, 3.0, z]]), { m, hi: [0, 1, 2] })
      slab(-2.05, .55, 'panel', .1, .02); slab(-1.55, .05, 'main', .24, .1)
      // three blue slots on the slope of the strap, an orange patch in front of it and a dark vent behind it
      k.at(5.5, 3.1, -.75, () => bars(k, 3, .42, [1.25, .16, .24], 'glow'), [0, 0, -.7]); k.at(3.4, 3.98, -.75, () => k.plate(rect(1.3, 1.1, .2), .1, { m: 'trim', b: .03 }))
      const up = ([x, z], y) => [x, y, z], out = [up(lo[1], 1.9), up(lo[2], 1.9), up(hi[2], 3.55), up(hi[1], 3.55)]
      patch(k, [up(lo[0], 1.9), up(lo[1], 1.9), up(hi[1], 3.55), up(hi[0], 3.55)], [[.14, .2], [.86, .2], [.86, .85], [.14, .85]], .1, { m: 'panel' })
      patch(k, out, [[.08, .12], [.42, .12], [.6, .8], [.12, .8]], .1, { m: 'trim' }); patch(k, out, [[.55, .3], [.75, .3], [.78, .55], [.6, .55]], .3, { m: 'metal' })
      k.at(5.0, 2.95, -2.7, () => k.plate(rect(1.1, .9, .2), .14, { m: 'frame', b: .04 }), [0, 0, -.7])
    })
    // the cab, on its left side: slanted dark windows and a squared roof
    k.at(1.15, 0, 0, () => {
      const c = ([z, w, y0, w1, y1]) => [[-w, y0, z], [w, y0, z], [w, y0 + (y1 - y0) * .4, z], [w1, y1, z], [-w1, y1, z], [-w, y0 + (y1 - y0) * .4, z]]
      skin(k, [[2.5, 1.0, 1.9, .9, 2.4], [1.2, 1.25, 1.9, .95, 3.9], [-1.5, 1.25, 1.9, .95, 4.0], [-2.3, 1.1, 1.9, .8, 3.2]].map(c), { m: 'main', hi: [3] })
      sheet(k, [[-.72, 3.78, 1.42], [.72, 3.78, 1.42], [.8, 2.68, 2.36], [-.8, 2.68, 2.36]], .1, { m: 'glass', b: .04 }); k.mirror(() => sheet(k, [[1.02, 3.75, .9], [1.02, 3.78, -1.0], [1.27, 2.85, -1.0], [1.27, 2.85, 1.3]], .1, { m: 'glass', b: .04 }))
      k.at(0, 3.92, -.25, () => { k.plate(rect(1.6, 2.0, .2), .26, { m: 'main', b: .08 }); k.one(() => { for (const x of [-.38, .38]) for (const z of [-.45, .45]) k.at(x, .26, z, () => k.box(.5, .1, .62, { m: 'panel', b: .03 })) }) })
      // the engine behind it
      k.at(.15, 0, -3.6, () => { pile(k, [[1.9, 2.5, 2.2], [3.0, 2.5, 2.2], [3.9, 1.8, 1.7, .1, true]], { m: 'panel' }); k.at(0, 3.95, .1, () => bars(k, 3, .5, [1.3, .14, .22], 'metal')); k.at(0, 2.6, 1.12, () => bars(k, 3, .34, [.18, .5, .1], 'trim', 'x')) })
    })
  })
  // the cannon on its right side, its nose a little down
  const tur = rig.node(root, [-1.35, 3.55, -.6])
  rig.add('turret', tur, k => { k.at(0, -1.2, 0, () => k.loft([{ y: -.4, p: rect(2.0, 3.4, .4) }, { y: .9, p: rect(1.5, 2.4, .3) }], { m: 'frame' })); k.at(-1.2, .55, -.5, () => slice(k, [[-.45, -1.2], [.45, -1.2], [.35, .8], [.1, 1.2], [-.25, 1.1], [-.4, .6]], .32, { m: 'main' })) })
  const gun = rig.add('main', tur, k => k.at(0, 0, 0, () => {
    k.lathe([[0, -3.3], [.95, -3.3], [1.12, -3.1], [1.12, 1.3], [.98, 1.45]], { axis: 'z', n: 8, m: 'main', hi: [1] })
    // blue light through its side, and the blue line that runs along its top onto the block
    k.mirror(() => { k.at(1.05, .12, -.3, () => { k.box(.2, .8, 2.2, { m: 'frame', b: .06 }); k.at(.08, .05, 0, () => bars(k, 3, .6, [.1, .46, .28], 'glow')) }) })
    k.at(0, 1.06, -.75, () => { k.box(1.0, .28, 4.2, { m: 'metal', b: .1 }); k.at(0, .13, 0, () => k.box(.36, .12, 4.1, { m: 'glow', b: .03 })) })
    k.at(0, .75, -3.5, () => {
      k.mirror(() => k.at(.92, .3, 0, () => { pile(k, [[-1.3, 1.1, 2.3], [-.7, 1.35, 2.6], [1.0, 1.35, 2.6], [1.45, .95, 2.0, 0, true]], { c: .14 }); k.at(.05, 1.42, .1, () => k.plate(rect(.7, 1.4, .1), .12, { m: 'trim', b: .04 })); k.at(.66, .2, 0, () => bars(k, 3, .6, [.12, .8, .3], 'glow')) }))
      slice(k, [[1.5, .3], [1.5, .75], [1.05, 1.9], [-1.35, 1.95], [-1.45, -1.0], [1.2, -1.0]], .62, { m: 'metal' }); slice(k, [[1.62, .4], [1.62, .82], [1.12, 2.04], [-1.3, 2.08], [-1.3, 1.8], [1.0, 1.8]], .3, { m: 'glow', b: .04 })
    })
    k.lathe([[1.0, 1.3], [1.2, 1.45], [1.2, 2.0], [1.08, 2.1], [1.08, 2.25], [.96, 2.3], [.96, 2.5], [.72, 2.7]], { axis: 'z', n: 14, m: 'frame', hi: [1] })
    k.moving('recoil', [0, 0, 2], () => {
      k.lathe([[.7, 2.4], [.7, 4.3]], { axis: 'z', n: 14, m: 'metal' }); k.one(() => { for (const z of [2.95, 3.6]) k.lathe([[.72, z], [.77, z + .04], [.77, z + .34], [.72, z + .38]], { axis: 'z', n: 14, m: 'glow' }) })
      k.lathe([[.72, 4.2], [.98, 4.35], [.98, 6.2], [.88, 6.35], [.66, 6.35], [.6, 5.7]], { axis: 'z', n: 8, m: 'main', hi: [3] }); k.lathe([[.62, 5.95], [0, 5.95]], { axis: 'z', n: 8, m: 'glow' })
      for (let i = 0; i < 8; i++) k.at(0, 0, 0, () => k.at(.92, 0, 5.3, () => k.box(.12, .3, 1.5, { m: 'glow', b: .03 })), [0, 0, i * PI / 4])
    })
  }, [.07, 0, 0]))
  rig.main = { ...gun, mouth: [[0, -.45, 6.4]] }
  rig.sockets = {}
  return { tur }
} }

/** Two legs. hip: [x, y, z], foot: [x, z left, z right], bend: -1 for a knee behind. make: the pieces of a leg. */
const legs = (rig, o, make) => walk(rig, 'soviet', { stride: o.stride ?? 5, duty: .6, lift: o.lift ?? 1.1, bob: .14, sway: .25, tilt: .015, rams: false, make, legs: [1, -1].map((s, i) => ({ s, hip: [s * o.hip[0], o.hip[1], o.hip[2] ?? 0], foot: [s * o.foot[0], o.foot[1 + i]], a: o.a, b: o.b, h: o.h, w: 1, bend: o.bend ?? 1, yaw: s * (o.toe ?? .1), at: i * .5 })) })

// ---------------------------------------------------------------- Titan: a broad hull like a turtle on two legs with split feet, a tall cockpit on top, a long cannon low on its right side and a ribbed shield on its left
models['cnc3.steel-talons.titan'] = { paint: { ...GDI, main: '#c3a878', panel: '#7d8560', frame: '#47443f', metal: '#5f5f62' }, build(rig) {
  const frame = legs(rig, { hip: [2.05, 6.35], foot: [2.3, 1.0, -.7], a: 2.35, b: 3.0, h: 1.45, bend: -1 }, {
    // the drum of the hip and a block of armour over it
    hip(k) { k.lathe([[0, -.9], [.9, -.9], [1.0, -.8], [1.0, .85], [.84, 1.0], [.6, 1.0], [.6, .8], [0, .8]], { axis: 'x', n: 16, m: 'main', hi: [1, 3] }); k.lathe([[.58, .8], [.5, .92], [0, .92]], { axis: 'x', n: 12, m: 'frame' }) },
    thigh(k, a) {
      pile(k, [[-a - .1, 1.1, 1.2], [0, 1.3, 1.4]], { m: 'metal' })
      slice(k, [[-.6, .9], [.7, 1.05], [1.35, .4], [1.3, -a * .62], [.75, -a * .72], [-.2, -.5]], 1.7, { m: 'main' }); front(k, 0, -.25, 1.3, () => k.plate(rect(1.1, 1.1, .2), .16, { m: 'panel', b: .06 }), -.03)
    },
    knee(k) { disc(k, .72, .85, 'frame') },
    shin(k, b) {
      pile(k, [[-b - .1, 1.0, 1.1], [0, 1.0, 1.1]], { m: 'metal' })
      // a big slab with six corners, seen from the side, that comes forward at its foot
      slice(k, [[-.5, .5], [.55, .5], [1.45, -b * .6], [1.35, -b + .05], [.3, -b - .1], [-1.35, -b * .5], [-1.2, -b * .26]], 2.05, { m: 'main', b: .16 })
      k.mirror(() => outer(k, 1.0, -b * .46, 0, () => { k.plate([[-.6, -.45], [.5, -.4], [.62, .35], [-.5, .3]], .16, { m: 'panel', b: .06 }) }))
      front(k, 0, -b * .7, 1.3, () => { k.plate(both([[.72, -1.35], [.78, .2], [.6, .5]]), .16, { m: 'main', b: .05 }); k.at(0, .16, -.45, () => bars(k, 3, .38, [1.0, .1, .2], 'panel')) }, -.2)
    },
    foot(k, h) {
      disc(k, .55, .9, 'frame', null); pile(k, [[-h + .2, 2.0, 2.0], [-h + .75, 1.8, 1.8], [-.15, 1.0, 1.0]], { m: 'metal' })
      k.mirror(() => k.at(.66, -h, .3, () => { slice(k, [[-.9, .05], [2.3, 0], [2.35, .5], [1.6, .82], [.3, 1.25], [-.9, 1.1]], 1.16, { m: 'main' }); k.at(0, .66, 1.75, () => k.box(.7, .16, .6, { m: 'panel', b: .04 }), [.4, 0, 0]); k.at(0, .2, 2.36, () => bars(k, 3, .32, [.2, .3, .12], 'ink', 'x')) }))
      k.at(0, -h, -1.35, () => slice(k, [[-.75, 0], [.4, 0], [.4, 1.0], [-.45, 1.05]], 1.3, { m: 'main' }))
    },
  })
  rig.add('body', frame, k => { pile(k, [[5.1, 1.3, 1.4], [5.7, 2.0, 1.9], [6.5, 2.0, 1.9], [7.2, 1.7, 1.7]], { m: 'main' }); k.at(0, 6.35, 0, () => k.lathe([[.6, -1.9], [.6, 1.9]], { axis: 'x', n: 12, m: 'frame' })); front(k, 0, 6.2, .95, () => k.plate(both([[.6, -.6], [.5, .5], [.3, .8]]), .16, { m: 'panel', b: .05 })) })
  const tur = rig.node(frame, [0, 7.1, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.5, -.1], [1.5, .4]], { n: 16, m: 'frame' })
    const p = both([[.8, 5.1], [3.0, 3.1], [3.8, .4], [3.6, -2.6], [2.4, -3.9]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .15, p: s(.6, -.2) }, { y: .95, p: s(.94) }, { y: 1.25, p: s(1) }, { y: 1.6, p: s(1) }, { y: 2.7, p: s(.78, -.5) }, { y: 2.85, p: s(.73, -.5), hi: true }], { m: 'main' })
    // boxes of armour hang below its rim in front
    k.mirror(() => { for (const [x, z, t] of [[1.9, 4.05, .72], [3.3, 2.0, 1.2]]) k.at(x, .75, z, () => { k.box(1.6, .6, .8, { m: 'main', b: .1 }); k.at(0, 0, .4, () => k.box(1.0, .26, .1, { m: 'ink', b: .02 })) }, [0, t, 0]); k.at(3.15, 1.98, .4, () => k.plate(rect(.7, 2.2, .2), .14, { m: 'panel', b: .05 }), [0, 0, -.95]) })
    // two engines behind with yellow lids and black mouths, and black hoses between them
    k.mirror(() => k.at(1.95, 2.4, -2.5, () => { pile(k, [[-1.4, 2.2, 3.6], [.3, 2.3, 3.8], [.95, 1.8, 3.4, 0, true]], { c: .12 }); k.at(0, .96, .2, () => k.plate(rect(.75, 2.4, .1), .12, { m: 'trim', b: .04 })); k.at(0, .45, -1.85, () => k.box(1.9, .95, .7, { m: 'frame', b: .12 })); k.at(0, -.5, -1.86, () => k.box(1.3, .7, .3, { m: 'panel', b: .08 })) }))
    k.at(0, 2.75, -2.6, () => k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 0, -1.4 + i * .66, () => k.box(1.6, .7, .42, { m: 'frame', b: .08 })) }))
    // the hatch on its left
    k.at(1.85, 0, 0, () => { hull(k, [sec(-1.0, [.85, 3.25], [1.2, 2.8, 1.9], [1.1, 1.8]), sec(1.5, [.85, 3.2], [1.2, 2.7, 1.7], [1.1, 1.5]), sec(3.3, [.5, 2.1], [.95, 1.9, 1.4], [.8, 1.3])], { m: 'main' }); k.at(0, 2.72, 2.42, () => k.plate(both([[.72, -.75], [.45, .7]]), .12, { m: 'panel', b: .04 }), [.56, 0, 0]) })
    k.at(1.85, 3.2, .55, () => { k.lathe([[.85, -.1], [.85, .22], [.7, .3], [0, .3]], { n: 14, m: 'panel', hi: [1] }); k.lathe([[.52, .28], [.52, .85], [.4, 1.0], [0, 1.05]], { n: 12, m: 'main', hi: [1] }) })
    // the cockpit: a tall wedge, a little to its right, dark glass in the slanted front
    k.at(-.65, 0, 0, () => {
      hull(k, [sec(-1.9, [.7, 3.6], [1.05, 3.1, 2.4], [1.05, 2.2]), sec(-1.0, [.85, 4.35], [1.25, 3.5, 2.3], [1.2, 2.0]), sec(1.5, [.85, 4.3], [1.25, 3.4, 2.2], [1.2, 1.8]), sec(3.7, [.75, 2.7], [1.15, 2.2, 1.6], [1.0, 1.3])], { m: 'main' })
      sheet(k, [[-.62, 4.28, 1.75], [.62, 4.28, 1.75], [.62, 2.95, 3.62], [-.62, 2.95, 3.62]], .1, { m: 'glass', b: .05 }); k.mirror(() => { sheet(k, [[1.12, 3.95, -.6], [1.12, 3.92, 1.5], [1.3, 3.5, 1.9], [1.32, 3.55, -.7]], .1, { m: 'trim', b: .04 }); k.at(.7, 4.5, -.7, () => k.box(.2, .5, .2, { m: 'frame', b: .04 })) })
      k.at(0, 4.42, .2, () => k.plate(rect(1.0, 1.5, .2), .14, { m: 'panel', b: .05 }))
    })
    // the shield on its left, ribbed, turned out behind
    k.at(4.7, 1.6, -1.9, () => { slice(k, [[-3.7, -.9], [2.3, -1.1], [2.8, .1], [1.8, .95], [-3.8, 1.15]], .3, { m: 'panel' }); k.at(.2, 0, -.4, () => k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, -2.7 + i * .96, () => k.box(.2, 1.7, .34, { m: 'main', b: .05 })) })); k.at(-.8, 0, .7, () => k.box(1.8, .8, 1.6, { m: 'frame', b: .12 })) }, [0, -.36, -.14])
    // the shoulder that holds the cannon, with a green box of armour on it
    k.at(-3.9, 1.0, -.3, () => { k.lathe([[0, -.3], [.95, -.3], [1.05, -.2], [1.05, 1.0], [0, 1.0]], { axis: 'x', n: 14, m: 'frame', hi: [1] }); k.at(-.35, 1.35, 0, () => { k.box(.9, 1.5, 1.7, { m: 'panel', b: .14 }); k.at(-.46, 0, 0, () => k.one(() => { for (const y of [-.3, .3]) for (const z of [-.38, .38]) k.at(0, y, z, () => k.box(.08, .34, .34, { m: 'accent', b: 0 })) })) }) })
  })
  const gun = rig.add('main', tur, k => k.at(-4.55, -.1, 0, () => {
    pile(k, [[-.85, 1.1, 3.4, -.5], [-.35, 1.5, 4.2, -.5], [.7, 1.5, 4.0, -.5], [1.1, 1.1, 3.2, -.6, true]], { c: .16 })
    k.at(-.78, .1, -.7, () => { k.box(.16, .8, 1.5, { m: 'panel', b: .05 }); k.at(-.06, 0, -.95, () => k.box(.14, .5, .22, { m: 'trim', b: .03 })) }); k.at(0, .1, -2.7, () => k.box(1.0, 1.1, .6, { m: 'frame', b: .12 }))
    k.lathe([[.5, 1.3], [.8, 1.4], [.8, 2.0], [.6, 2.2]], { axis: 'z', n: 12, m: 'main', hi: [1] })
    k.moving('recoil', [0, 0, 1.6], () => {
      k.lathe([[.5, 1.8], [.5, 4.2], [.4, 4.3], [.4, 5.0], [.46, 5.05], [.46, 5.6], [.36, 5.7], [.36, 7.6], [.5, 7.7], [.5, 8.9], [.4, 9.0], [.26, 9.0], [.26, 8.6], [0, 8.6]], { axis: 'z', n: 12, m: 'metal', hi: [3, 9] })
      k.mirror(() => k.at(.46, 0, 8.3, () => k.box(.14, .34, .6, { m: 'ink', b: 0 })))
    })
  }, [.06, 0, 0]))
  rig.main = { ...gun, mouth: [[-4.55, -.64, 9.0]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Venom: a black drop of a body with its nose hanging down, a red window, ringed drums for engines on short arms, two long fins like blades behind and twin guns under the chin
models['cnc3.nod.venom'] = { paint: { ...NOD, glass: '#ff6a2c' }, build(rig) {
  const root = afloat(rig, 4.7, .2, 1)
  rig.add('body', root, k => {
    // the body, from the tail to the nose: high in the middle, down at both ends
    const S = form([[0, 1.15, -6.4, .3, .22, .3], [0, 1.25, -4.6, .72, .5, .62], [0, 1.15, -2.6, 1.2, .95, 1.0], [0, .9, -.6, 1.6, 1.35, 1.25], [0, .2, 1.6, 1.95, 1.6, 1.35], [0, -.75, 3.7, 1.65, 1.3, 1.05], [0, -1.6, 5.4, .95, .72, .6], [0, -2.15, 6.6, .12, .12, .1]])
    hide(k, S, { m: 'main', n: 22, seg: 5 })
    // the window lies over the nose, long and round
    const w = q => .95 * Math.sqrt(Math.max(.02, 1 - (2 * q - 1) ** 2)); cover(k, S, { u: [q => 5.35 - w(q), q => 5.35 + w(q)], v: [-.92, .92], h: .1, m: 'ink', na: 6, nb: 12, b: .03 }); cover(k, S, { u: [q => 5.35 - w(q) * .86, q => 5.35 + w(q) * .86], v: [-.8, .8], h: .2, bulge: .12, m: 'glass', na: 6, nb: 12, b: .05 })
    // plates with seams, red corners between them
    for (const u of [2.95, 4.12]) cover(k, S, { u: [u, u + .07], v: [-2.2, 2.2], h: .05, m: 'ink', na: 1, nb: 18, b: .01 })
    k.mirror(() => { cover(k, S, { u: [4.2, 4.5], v: [1.25, q => 1.62 - q * .3], h: .1, m: 'trim', b: .02 }); cover(k, S, { u: [3.05, 3.4], v: [.55, q => .95 - q * .34], h: .1, m: 'trim', b: .02 }); cover(k, S, { u: [2.6, 2.9], v: [.6, .82], h: .1, m: 'trim', b: .02 }); on(k, S, 4.75, 1.2, .03, () => { k.lathe([[.5, 0], [.5, .06], [.32, .06]], { n: 6, m: 'accent' }) }); on(k, S, 6.3, 1.5, 0, () => k.lathe([[.2, 0], [.2, .1], [0, .16]], { n: 8, m: 'trim' })) })
    k.one(() => { for (const v of [-.2, .2]) for (const u of [2.1, 2.4, 2.7, 3.0, 3.3]) on(k, S, u, PI + v, 0, () => k.box(.3, .14, .3, { m: 'trim', b: 0 })) })
    // two short horns on the back, and the long fins
    k.mirror(() => {
      k.at(.5, 2.0, -1.0, () => slice(k, [[-.6, -.2], [.5, -.2], [-.2, 1.1], [-.7, 1.1]], .16, { m: 'metal', b: .05 }), [0, 0, -.35])
      const st = [[0, 0, 1.5, -.9, .3], [1.7, 0, -.5, -2.0, .24], [4.6, 0, -3.3, -4.0, .12]]
      k.at(.35, 1.5, -4.6, () => { wing(k, st, { m: 'main' }); blade(k, [[0, .08, 1.55, .12, .14], [1.7, .06, -.42, .12, .12], [4.7, .02, -3.35, .05, .06]], { m: 'metal', up: [0, 1, 0] }) }, [0, 0, .62])
    })
  })
  // an engine: a wide ring on the body, an arm, and a drum in two halves with a fan in it
  for (const s of [1, -1]) {
    rig.add('drive', root, k => k.at(0, 0, 0, () => {
      k.at(1.05, .75, -1.6, () => {
        k.lathe([[1.55, -.3], [1.62, .3], [1.5, .5], [1.28, .5], [1.2, .3]], { axis: 'x', n: 18, m: 'metal', hi: [2] }); k.lathe([[1.24, .34], [.8, .62], [.8, .2]], { axis: 'x', n: 18, m: 'trim' })
        k.one(() => { for (let i = 0; i < 14; i++) k.at(0, 0, 0, () => k.at(.52, 1.02, 0, () => k.box(.14, .5, .13, { m: 'ink', b: 0 }), [0, 0, .5]), [i / 14 * PI * 2, 0, 0]) }); k.lathe([[.8, .3], [.72, .8], [.42, 1.0], [.42, 1.6]], { axis: 'x', n: 14, m: 'frame' })
      })
      k.at(3.35, .75, -1.7, () => {
        for (const y of [1, -1]) k.at(0, 0, 0, () => {
          k.lathe([[1.02, .3], [1.2, .42], [1.2, 1.35], [1.05, 1.5], [.9, 1.5], [.86, .7]], { n: 16, m: 'main', hi: [0, 3] }); k.lathe([[.9, .75], [0, .75]], { n: 16, m: 'trim' })
          k.one(() => { for (const h of [.6, .88, 1.16]) for (const a of [PI / 2, PI / 2 + .62, PI / 2 - .62, PI, 0]) k.at(Math.sin(a) * 1.19, h, Math.cos(a) * 1.19, () => k.box(.68, .13, .12, { m: 'trim', b: 0 }), [0, a, 0]) })
          k.one(() => { for (let i = 0; i < 6; i++) k.at(0, .95, 0, () => k.at(.46, 0, 0, () => k.box(.8, .08, .26, { m: 'ink', b: 0 }), [.5, 0, 0]), [0, i * PI / 3, 0]) }); k.lathe([[.3, .7], [.3, 1.2], [0, 1.3]], { n: 10, m: 'metal' })
        }, [0, 0, 0], [1, y, 1])
        k.lathe([[.95, -.34], [.95, .34]], { n: 16, m: 'glow' }); k.at(.55, 0, -.3, () => k.box(1.5, .56, 1.7, { m: 'metal', b: .12 }))
        wing(k, [[1.1, 0, .5, -.9, .3], [2.7, -.1, -.35, -1.25, .12]], { m: 'main' }); k.at(2.68, .08, -.8, () => slice(k, [[-.55, -.3], [.4, -.3], [-.2, .35], [-.55, .35]], .12, { m: 'metal', b: .04 }))
      })
    }, [0, 0, 0], [s, 1, 1]))
  }
  // the guns below the chin
  const tur = rig.node(root, [0, -2.25, 3.4])
  rig.add('turret', tur, k => { k.lathe([[.75, -.75], [1.05, -.45], [1.05, .1], [.9, .7]], { n: 12, m: 'frame', hi: [0] }); k.at(0, -.7, .3, () => pile(k, [[-.42, 1.0, 1.4], [-.2, 1.5, 1.9], [.3, 1.5, 1.9]], { m: 'main' })); k.mirror(() => k.at(.78, -.72, .3, () => k.box(.1, .26, .9, { m: 'trim', b: .02 }))) })
  const gun = rig.add('main', tur, k => k.at(0, -.72, 0, () => k.moving('recoil', [0, 0, 1], () => k.mirror(() => k.at(.42, 0, 0, () => k.lathe([[.3, .9], [.3, 1.5], [.19, 1.6], [.19, 4.5], [.32, 4.6], [.34, 5.2], [.22, 5.2], [.2, 4.9], [0, 4.9]], { axis: 'z', n: 10, m: 'metal', hi: [5] })))), [.05, 0, 0]))
  rig.main = { ...gun, mouth: [[.42, -.98, 5.2], [-.42, -.98, 5.2]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Avatar: no head, only a barrel of a chest with a dark hood over it, red lights beside it, a ribbed steel waist, a red-ringed laser on its right hand and a long claw on its left
models['cnc3.nod.avatar'] = { paint: { ...NOD, glow: '#ff2d1c', metal: '#a7afba' }, build(rig) {
  const frame = legs(rig, { hip: [1.35, 6.15], foot: [1.75, 1.0, -.75], a: 2.75, b: 2.75, h: 1.2, toe: .16 }, {
    hip(k) { disc(k, .62, .6, 'metal', 'frame') },
    thigh(k, a) {
      // a steel bone with red marks, and a long black shell outside it
      pile(k, [[-a, .75, .9], [-.3, .95, 1.1], [.2, .8, .9]], { m: 'metal' }); k.mirror(() => k.at(.22, -a * .5, .5, () => k.box(.2, a * .8, .3, { m: 'accent', b: .05 }))); for (const y of [.3, .52, .74]) k.at(0, -a * y, .56, () => k.box(.42, .3, .2, { m: 'trim', b: .06 }))
      const S = blade(k, [[.62, 1.0, -.35, .3, .2], [.95, .3, -.25, 1.0, .5], [1.0, -1.0, -.1, 1.15, .52], [.9, -2.3, .05, .9, .42], [.7, -3.1, .1, .3, .2]], { m: 'main', ref: [0, 0, -1], up: [1, 0, 0] })
      k.one(() => { for (const u of [1.6, 1.95, 2.3, 2.65]) for (const b of [.96, -.96]) k.at(...S(u, 0, b), () => k.box(.16, .12, 1.4, { m: 'frame', b: 0 }), [.12, 0, 0]) })
    },
    knee(k) { disc(k, .58, .62, 'main', 'trim'); front(k, 0, .1, .45, () => k.plate(both([[.5, -.7], [.56, .2], [.3, .8]]), .34, { m: 'main', b: .1 }), -.1) },
    shin(k, b) {
      pile(k, [[-b, .7, .8], [-.2, .8, .9]], { m: 'metal' }); front(k, 0, -b * .5, .34, () => { k.plate(rect(.5, b * .8, .1), .2, { m: 'frame', b: .04 }); k.at(0, .2, 0, () => bars(k, 5, .3, [.3, .06, .12], 'accent')) })
      k.at(0, 0, -.1, () => pile(k, [[-1.4, .95, 1.1], [-1.1, 1.25, 1.35], [-.5, 1.2, 1.3]], { m: 'main' })); k.mirror(() => k.at(.64, -.8, 0, () => k.lathe([[.3, 0], [.3, .08], [0, .1]], { axis: 'x', n: 10, m: 'trim' })))
    },
    foot(k, h) {
      // a black cuff, and four square toes like fingers
      k.at(0, -.05, .1, () => { k.box(1.75, .62, 1.3, { m: 'main', b: .12 }); k.at(0, .05, .66, () => k.box(1.3, .2, .1, { m: 'metal', b: .02 })); k.mirror(() => k.at(.9, 0, -.05, () => k.box(.1, .4, .6, { m: 'trim', b: .02 }))) })
      pile(k, [[-h + .25, 1.2, 1.2], [-.3, 1.3, 1.2]], { m: 'frame' })
      for (const [x, t, l] of [[.62, .42, 1.55], [.22, .1, 1.9], [-.22, -.1, 1.9], [-.62, -.42, 1.55]]) k.at(x, 0, .3, () => { slice(k, [[-.3, -.35], [.5, -.3], [l * .72, -h + .62], [l * .72, -h + .1], [.2, -h + .25], [-.3, -.75]], .42, { m: 'metal', b: .08 }); k.at(0, 0, 0, () => slice(k, [[l * .6, -h + .7], [l, -h + .4], [l, -h], [l * .6, -h]], .48, { m: 'metal', b: .08 })) }, [0, t, 0])
      k.at(0, 0, -.4, () => slice(k, [[.2, -.4], [-.75, -h + .4], [-.85, -h], [-.2, -h], [.2, -h + .3]], .7, { m: 'metal' }))
    },
  })
  rig.add('body', frame, k => {
    // the hips and the waist: steel ribs like a snake, wider to the top
    k.at(0, 6.1, 0, () => { k.lathe([[0, -1.3], [.55, -1.3], [.55, 1.3], [0, 1.3]], { axis: 'x', n: 12, m: 'frame' }); pile(k, [[-.75, .7, .8, .1], [-.3, 1.3, 1.3, .05], [.6, 1.5, 1.4]], { m: 'metal' }); front(k, 0, .1, .62, () => k.plate(both([[.5, -.5], [.42, .3], [.16, .85]]), .22, { m: 'main', b: .06 })) })
    for (let i = 0; i < 6; i++) { const t = i / 5, w = .8 + t * .6; stack(k, [[6.6 + i * .36, w * .94, .74 + t * .26], [6.72 + i * .36, w + .1, .84 + t * .28], [6.9 + i * .36, w + .1, .84 + t * .28], [6.98 + i * .36, w * .9, .72 + t * .26, 0, true]], { m: 'metal', n: 12, soft: false }) }
  })
  const tur = rig.node(frame, [0, 8.75, 0]), sh = 1.75
  // the chest: a barrel that lies across, from left to right; v is 0 on top and -PI / 2 in front
  const S = form([[-2.45, 1.35, 0, .85, .85, .8, 2.4], [-1.7, 1.4, 0, 1.42, 1.35, 1.3, 2.4], [0, 1.45, .05, 1.62, 1.55, 1.45, 2.4], [1.7, 1.4, 0, 1.42, 1.35, 1.3, 2.4], [2.45, 1.35, 0, .85, .85, .8, 2.4]], [0, 0, -1])
  rig.add('turret', tur, k => {
    stack(k, [[-.35, 1.2, .9], [.3, 1.5, 1.2]], { m: 'frame' })
    hide(k, S, { m: 'main', n: 24, seg: 5 })
    // the hood: a tongue with steel edges that runs over the top and ends round in front, a red eye in its end
    const f = (w, e) => [q => 2 - w * Math.sqrt(Math.max(.03, 1 - Math.max(0, (q - e) / (1 - e)) ** 2)), q => 2 + w * Math.sqrt(Math.max(.03, 1 - Math.max(0, (q - e) / (1 - e)) ** 2))]
    cover(k, S, { u: f(.68, .72), v: [1.5, -1.5], h: .12, m: 'metal', na: 6, nb: 20, b: .04 }); cover(k, S, { u: f(.48, .72), v: [1.5, -1.36], h: .24, m: 'frame', na: 6, nb: 20, b: .05, bulge: .08 })
    on(k, S, 2, -1.18, .3, () => { k.lathe([[.3, -.1], [.3, .08], [.22, .12]], { n: 12, m: 'metal' }); k.lathe([[.22, .05], [.14, .2], [0, .24]], { n: 12, m: 'glow' }) })
    // red lights in black slots, four on each side
    for (const s of [-1, 1]) for (const [u, v] of [[1.02, -.98], [1.06, -1.3], [1.12, -1.62]]) on(k, S, 2 + s * (2 - u), v, .02, () => { k.box(.44, .14, 1.15, { m: 'ink', b: .05 }); k.at(0, .07, s * -.22, () => k.box(.3, .18, .56, { m: 'glow', b: .05 })) }, 0)
    k.at(0, .5, 1.4, () => k.box(2.6, .16, .2, { m: 'panel', b: .04 }), [.5, 0, 0])
    // the shoulders: a red joint, and over it a curved shell that ends in a steel tip above
    k.mirror(() => {
      k.at(2.35, sh, 0, () => k.lathe([[0, 0], [.62, 0], [.7, .1], [.7, .55], [.5, .7]], { axis: 'x', n: 14, m: 'trim', hi: [1] }))
      const P = blade(k, [[2.35, 3.35, -.75, .1, .08], [3.0, 2.95, -.5, .75, .22], [3.75, 2.2, -.15, 1.15, .3], [4.05, 1.1, .05, 1.1, .3], [3.8, .05, .1, .7, .22], [3.45, -.6, .1, .12, .1]], { m: 'main', ref: [0, 0, -1] })
      inlay(k, P, { u: [.55, 1.75], w: .5, m: 'metal', blunt: true }); inlay(k, P, { u: [2.2, 2.7], w: .55, m: 'frame', blunt: true }); inlay(k, P, { u: [2.9, 3.4], w: .55, m: 'frame', blunt: true })
      blade(k, [[2.25, 3.45, -.85, .06, .06], [2.75, 3.2, -.65, .4, .16], [3.1, 2.98, -.5, .5, .18]], { m: 'metal', ref: [0, 0, -1] })
    })
    // the exhaust on its back
    k.at(0, 1.5, -1.6, () => { k.box(1.9, 1.7, .8, { m: 'frame', b: .16 }); k.at(0, .1, -.42, () => bars(k, 4, .34, [1.4, .14, .1], 'metal', 'y')) })
    // the left arm: thin steel, a long lower arm, three claws
    k.at(3.4, 1.5, 0, () => {
      k.lathe([[0, -.5], [.5, -.4], [.5, .4], [0, .5]], { axis: 'x', n: 12, m: 'frame' }); k.tube([[0, 0, 0], [.35, -2.3, -.35]], .36, { m: 'metal' }); k.at(.35, -2.4, -.35, () => disc(k, .46, .42, 'main', 'metal'))
      k.at(.35, -2.4, -.35, () => {
        pile(k, [[-1.5, .5, .55], [-1.1, .8, .85], [-.4, .75, .8]], { m: 'metal' }); k.tube([[0, -1.2, 0], [0, -2.5, 0]], .27, { m: 'metal' }); k.at(0, -2.5, 0, () => k.lathe([[.3, -.35], [.46, -.2], [.46, .2], [.3, .35]], { n: 10, m: 'frame' }))
        for (const [a, l] of [[.5, 1], [PI - .5, 1], [-PI / 2, .9]]) k.at(0, -2.7, 0, () => blade(k, [[0, .1, .1, .2, .16], [0, -.45 * l, .95, .19, .16], [0, -1.5 * l, 1.1, .17, .14], [0, -2.3 * l, .35, .03, .04]], { m: 'metal', ref: [1, 0, 0] }), [0, a, 0])
      }, [-.42, 0, -.06])
    })
    // the upper right arm
    k.at(-3.4, 1.5, 0, () => { k.lathe([[0, -.5], [.5, -.4], [.5, .4], [0, .5]], { axis: 'x', n: 12, m: 'frame' }); k.tube([[0, 0, 0], [-.4, -2.4, -.2]], .38, { m: 'metal' }); k.at(-.4, -2.5, -.2, () => disc(k, .5, .46, 'main', 'metal')); k.tube([[-.4, -2.5, -.2], [-.4, -2.9, 1.2]], .36, { m: 'metal' }) })
  })
  // the laser: a steel core with a red eye, between two black shells with two red rings
  const gun = rig.add('main', tur, k => k.at(-3.8, -1.45, 1.2, () => {
    k.lathe([[0, -.3], [.55, -.3], [.65, -.1], [.65, .5]], { axis: 'z', n: 12, m: 'metal' })
    k.moving('recoil', [0, 0, 0], () => {
      k.lathe([[.6, .1], [1.05, .5], [1.12, 1.1], [1.12, 2.0], [.72, 3.0], [.5, 3.0], [.5, 2.6]], { axis: 'z', n: 8, m: 'main', hi: [4] })
      for (const z of [.85, 1.55]) k.lathe([[1.08, z - .06], [1.2, z], [1.2, z + .32], [1.08, z + .38]], { axis: 'z', n: 8, m: 'trim' })
      k.at(0, .98, 1.1, () => k.box(.5, .34, 2.0, { m: 'metal', b: .1 }))
      k.lathe([[.46, 2.4], [.46, 3.3], [.36, 3.45], [.26, 3.45], [.24, 3.2]], { axis: 'z', n: 8, m: 'metal', hi: [1, 2] }); k.lathe([[.27, 3.25], [0, 3.36]], { axis: 'z', n: 8, m: 'glow' })
    })
  }, [.12, 0, 0]))
  rig.main = { ...gun, mouth: [[-3.8, -1.86, 4.6]] }
  // a flamethrower taken from another vehicle, on its right shoulder
  const fire = rig.add('secondary', tur, k => k.at(-1.55, 3.15, -.5, () => { pile(k, [[-.5, 1.0, 1.4], [.2, 1.1, 1.5], [.5, .8, 1.1, 0, true]], { m: 'trim' }); k.at(0, .1, .6, () => { k.lathe([[.42, 0], [.42, .5], [.3, .6], [.3, 1.0], [.46, 1.15], [.46, 1.4], [.34, 1.4], [.3, 1.1], [0, 1.1]], { axis: 'z', n: 10, m: 'metal', hi: [5] }) }, [.1, 0, 0]); k.at(-.62, .05, -.1, () => k.lathe([[0, -.6], [.3, -.6], [.34, -.5], [.34, .5], [.3, .6], [0, .6]], { axis: 'z', n: 10, m: 'frame', hi: [1, 3] })) }))
  rig.second = { ...fire, mouth: [[-1.55, 3.05, 1.6]] }
  rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Mechapede: a long chain of dark horned shells on hooked legs, a violet stripe and pale saddles down its back, and a wide head with one oval eye
models['cnc3.scrin.mechapede'] = { paint: { ...SCRIN, main: '#4a4148', frame: '#2c262d', trim: '#b9b1b6', metal: '#7d7480', panel: '#5a45e6', rubber: '#e4e034', glow: '#c3c0ff', accent: '#49e84c', glass: '#5b48ff' }, build(rig) {
  const N = 7, gap = 1.8, nodes = [], paws = []
  const claw = (k, r = 1) => { k.at(0, 0, 0, () => ball(k, .36 * r, { m: 'frame', n: 10, rings: 6 })); blade(k, [[-.1, 0, 0, .24 * r, .26 * r], [.62 * r, .22 * r, .05, .36 * r, .3 * r], [1.25 * r, .02, .12, .34 * r, .28 * r], [1.55 * r, -.48, .2, .22 * r, .17 * r], [1.4 * r, -.86, .3, .02, .03]], { m: 'metal', ref: [0, 0, 1] }) }
  const leg = (seg, s, at, turn, r, i) => { const n = rig.node(seg, [s * at[0], at[1], at[2]], [0, s * turn, 0]); rig.add('drive', n, k => k.at(0, 0, 0, () => claw(k, r), [0, 0, 0], [s, 1, 1])); paws.push({ n, y: at[1], turn: s * turn, at: i * .3 + (s > 0 ? .5 : 0) }) }
  for (let i = 0; i < N; i++) {
    const g = rig.node(null), c = 1 - Math.max(0, i - 3) * .06; nodes.push({ g, s: 2.7 + i * gap })
    rig.add('body', g, k => k.at(0, 0, 0, () => {
      // the shell gets wider to the back, where it covers the next one with four points
      const ring = (z, w, t, d = 0) => both([[0, t], [w * .5, t * .93], [w * .86, t * .68], [w + d, t * .42], [w * .8, .55]]).map(([x, y]) => [x, y, z])
      skin(k, [ring(1.25, 1.2, 2.1), ring(.2, 1.6, 2.55), ring(-.95, 2.0, 2.95, .06)], { m: 'main', hi: [] })
      k.at(0, .75, 0, () => k.box(2.0, .8, 1.9, { m: 'frame', b: .2 }))
      k.mirror(() => {
        blade(k, [[1.25, 2.4, .1, .4, .14], [1.7, 2.4, -.75, .34, .14], [2.2, 3.05, -1.75, .02, .03]], { m: 'metal' }); blade(k, [[1.75, 1.35, .4, .36, .16], [2.2, 1.35, -.6, .3, .16], [2.95, 1.75, -1.6, .02, .03]], { m: 'metal' })
        k.at(1.72, 1.72, -.15, () => k.lathe([[.34, -.1], [.3, .1], [0, .16]], { n: 8, m: 'panel' }), [0, 0, -1.05], [1, 1, 1.7])
        // pale veins along the shell
        for (const [x0, y0, x1, y1] of [[1.02, 1.72, 1.6, 2.2], [1.22, 1.05, 1.98, 1.3]]) k.tube([[x0, y0, 1.1], [(x0 + x1) / 2 + .12, (y0 + y1) / 2 + .1, .1], [x1, y1, -.9]], .08, { m: 'metal', n: 6, step: 3 })
      })
      // the saddle: two pale wings that rise to points, the violet stripe between them
      k.mirror(() => sheet(k, [[.2, 2.45, 1.05], [.75, 2.35, .8], [1.0, 2.75, -.3], [1.5, 3.35, -1.35], [.2, 3.2, -.85]], .24, { m: 'trim', b: .06 }))
      skin(k, [[1.3, .22, 2.4], [.2, .32, 2.86], [-1.05, .28, 3.36]].map(([z, w, y]) => [[-w, y - .5, z], [-w, y, z], [w, y, z], [w, y - .5, z]]), { m: 'panel' })
      // what it carries: a disc, a green shard, a yellow sac or a violet horn
      const what = i % 4
      k.at(0, 3.12, .4, () => {
        if (what === 0) { k.lathe([[.3, -.4], [.52, -.1], [.56, .04], [.42, .14]], { n: 12, m: 'metal', hi: [2] }); k.lathe([[.42, .08], [0, .22]], { n: 12, m: 'glow' }) }
        else if (what === 1) { k.lathe([[.4, -.4], [.42, -.05], [.3, .05]], { n: 6, m: 'frame' }); k.at(0, 0, 0, () => k.lathe([[.3, -.1], [.36, .2], [0, .95]], { n: 5, m: 'accent' }), [.35, 0, 0]) }
        else if (what === 2) { k.lathe([[.4, -.4], [.46, -.05], [.34, .08]], { n: 10, m: 'metal' }); k.at(0, .2, .05, () => ball(k, .38, { m: 'rubber', n: 12, rings: 8 })) }
        else k.mirror(() => taper(k, [[.16, -.3, 0, .2], [.3, .2, .2, .17], [.16, .45, .7, .02]], { m: 'panel', n: 7 }))
      })
      if (i === N - 1) k.mirror(() => taper(k, [[.6, 1.7, -.8, .4], [1.05, 1.9, -1.8, .26], [.6, 2.5, -2.9, .02]], { m: 'main', n: 8 }))
    }, [0, 0, 0], c))
    for (const s of [1, -1]) leg(g, s, [1.6 * c, .86, .1], .12, c, i)
  }
  // the head
  const head = rig.node(null); nodes.unshift({ g: head, s: 0 })
  const gun = rig.add('main', head, k => k.at(0, 0, 0, () => {
    const S = form([[0, 1.25, -1.9, 1.35, 1.0, .7, 2.6], [0, 1.35, -.6, 2.0, 1.45, .85, 2.6], [0, 1.2, 1.2, 1.9, 1.25, .8, 2.6], [0, .95, 2.9, 1.35, .75, .55, 2.8], [0, .8, 3.7, .95, .4, .35, 3]]); hide(k, S, { m: 'main', n: 22, seg: 5 })
    // ridges that run from the face to the back, and the violet crest between them
    k.mirror(() => { for (const [v, u0, u1, m, h] of [[.5, .6, 3.6, 'trim', .22], [.95, .3, 3.7, 'metal', .24], [1.38, .4, 3.6, 'trim', .18]]) cover(k, S, { u: [q => u0 + Math.abs(q - .5) * .8, q => u1 - Math.abs(q - .5) * .8], v: [q => v - .15 + q * .02, q => v + .15 - q * .02], h, m, na: 8, nb: 2, b: .05 }) })
    cover(k, S, { u: [q => .3 + Math.abs(q - .5) * 1.4, 2.35], v: [-.3, .3], h: .2, m: 'panel', fold: .3, na: 6, nb: 4 }); k.at(0, 2.86, .1, () => blade(k, [[0, .02, -1.2, .03, .03], [0, .12, 0, .16, .1], [0, -.18, 1.2, .1, .08]], { m: 'glow' }))
    on(k, S, 2.85, 0, .1, () => { k.at(0, 0, 0, () => { k.lathe([[.84, -.2], [.9, .1], [.76, .22], [.66, .1]], { n: 20, m: 'trim', hi: [1] }); k.lathe([[.68, .12], [.5, .2], [.44, .2]], { n: 20, m: 'panel' }); k.lathe([[.46, .18], [.3, .3], [0, .34]], { n: 16, m: 'glow' }); k.at(0, .32, 0, () => k.lathe([[.16, 0], [0, .06]], { n: 10, m: 'panel' })) }, [0, 0, 0], [1.05, 1, 1.35]) })
    k.mirror(() => { for (const u of [2.15, 2.4]) on(k, S, u, .62 - (2.4 - u) * .4, .1, () => k.lathe([[.17, 0], [.13, .12], [0, .16]], { n: 8, m: 'glow' }))
      // horns behind, teeth and tongs in front
      blade(k, [[1.5, 1.9, -.4, .34, .2], [2.2, 2.3, -1.2, .28, .18], [2.75, 3.1, -2.3, .02, .03]], { m: 'trim' }); blade(k, [[1.7, 1.3, .5, .34, .2], [2.6, 1.6, .0, .28, .18], [3.4, 2.2, -.9, .02, .03]], { m: 'metal' })
      blade(k, [[1.0, .95, 3.2, .3, .24], [1.35, .8, 4.2, .26, .2], [1.05, .35, 5.0, .02, .03]], { m: 'trim' }); blade(k, [[.45, .6, 3.6, .2, .16], [.55, .4, 4.2, .15, .13], [.4, .1, 4.6, .02, .02]], { m: 'metal' }) })
  }, [0, 0, 0], [1.12, 1.22, 1.05]))
  for (const s of [1, -1]) { leg(head, s, [1.7, .86, 1.9], -.7, 1.35, 0); leg(head, s, [1.9, .86, .4], -.2, 1.35, 1) }
  // the chain lies in a bend and follows its head
  rig.tick.push(o => {
    const roll = o.roll ?? 0, t = o.t ?? 0, go = Math.min(1, o.moving ?? 0), X = z => 1.4 - 2.7 * Math.sin(z * .3 + .95), Z = 5.6
    for (const { g, s } of nodes) { const z = roll - s; g.position.set(X(z), .03 * Math.sin(t * 2 + s), Z - s); g.rotation.y = Math.atan2(X(z + .5) - X(z - .5), 1) }
    for (const { n, y, turn, at } of paws) { const a = roll * 1.6 + at * PI * 2; n.rotation.y = turn + Math.sin(a) * .3 * go; n.position.y = y + Math.max(0, Math.cos(a)) * .3 * go }
  })
  rig.main = { ...gun, mouth: [[0, 2.3, 3.4]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Buzzers: no body at all, a whirl of bent metal blades over a pool of violet light
models['cnc3.scrin.buzzers'] = { paint: { ...SCRIN, main: '#6f6a78', trim: '#b9b8c4', metal: '#d8dbe4', frame: '#3d3846', glow: '#a9a4ff' }, build(rig) {
  const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
  const root = afloat(rig, .5, .1, 1.4)
  rig.add('body', null, k => { k.clear(() => { k.lathe([[2.2, .02], [0, .04]], { n: 26, m: 'glow' }) }, { cells: 0, full: .4 }); k.clear(() => { k.lathe([[1.4, .06], [0, .08]], { n: 24, m: 'glow' }) }, { cells: 0, full: .41 }) })
  // blades on rings that turn at their own speed; the longest ones trail outside
  const shard = (k, l, w, m, b) => blade(k, [[0, 0, -l * .55, .02, .02], [b * .5, .05, -l * .2, w, w * .36], [b * .6, .08, l * .12, w * .85, w * .34], [0, 0, l * .5, .02, .02]], { m, seg: 2 })
  let c = 0
  for (const [y, r, n, speed, l0] of [[.4, 1.3, 7, 1.5, 1.8], [1.0, 1.9, 9, 1.9, 2.3], [1.65, 2.1, 11, 2.2, 2.5], [2.3, 1.8, 10, 2.6, 2.3], [2.95, 1.3, 8, 3.0, 2.0], [3.5, .7, 5, 3.4, 1.6]]) {
    const g = rig.node(root, [0, y, 0]); rig.tick.push(o => { g.rotation.y = -(o.t ?? 0) * speed * .8 - y })
    rig.add('main', g, k => { for (let i = 0; i < n; i++) { const q = ++c, a = (i + rnd(q) * .5) / n * PI * 2, d = r * (.35 + .8 * rnd(q + 50)), l = l0 * (.75 + .5 * rnd(q + 90)); k.at(Math.sin(a) * d, (rnd(q + 20) - .5) * .7, Math.cos(a) * d, () => shard(k, l, .14 + .09 * rnd(q + 70), ['metal', 'trim', 'main', 'metal', 'trim'][q % 5], .42), [(rnd(q + 30) - .5) * .8, a + PI / 2 + (rnd(q + 40) - .5) * .5, (rnd(q + 60) - .5) * 1.8]) } })
  }
  rig.main = { group: rig.node(root), move: {}, mouth: [[0, 1.6, 2]] }
  rig.sockets = {}
} }

// ---------------------------------------------------------------- what a person wears
const MAN = { scale: .3, hip: [.86, 4.55], a: 1.98, b: 1.92, h: .85, foot: [1.35, 1.0, -.8], waist: 4.95, neck: 3.05, headZ: .12, shoulder: [1.95, 2.55, 0], arm: [1.95, 1.95], chest: .3, stride: 5.2, lift: .7, toe: 2 }
/** Cloth around a limb or a body, from its joint down: [how far down, forward, half width, front, back]. Returns the skin, to lay things on. */
const cloth = (k, rows, o = {}) => { const S = form(rows.map(([y, z, w, f, b, p]) => [0, -y, z, w, f, b, p])); hide(k, S, { m: 'main', n: 14, seg: 2, ...o }); return S }
/** A band around it. */
const band = (k, S, u, w, m, h = .09) => cover(k, S, { u: [u - w, u + w], v: [0, PI * 2 - .001], h, m, b: .03, na: 1, nb: 16, sink: .06 })
const boot = (k, h, m = 'frame', w = .64, l = 1.6) => {
  const p = both([[w * .7, -.82], [w * .92, -.4], [w * .86, .1], [w * 1.04, l * .5], [w * .9, l * .82], [w * .4, l]])
  k.loft([{ y: -h, p: scaled(p, 1.06) }, { y: -h + .2, p: scaled(p, 1.1) }], { m: 'rubber' })
  k.loft([{ y: -h + .18, p }, { y: -h + .44, p }, { y: -h * .3, p: scaled(p, .92, .7, 0, -.12) }, { y: .12, p: scaled(p, .84, .52, 0, -.2), hi: true }], { m, soft: true })
}

// ---------------------------------------------------------------- Saboteur: a head in a green fishbowl on a heavy steel collar, a black suit with a red plate on the chest, torn black rags behind, and a big steel tongs for a tool
const saboteur = {
  hand: k => hand(k, { m: 'frame', back: null, k: .8 }), fist: k => { hand(k, { m: 'frame', back: null, k: .8 }); k.box(.6, .8, .6, { m: 'frame', b: .08 }) },
  bones: { ...MAN, chest: .2, look: -.2 },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .82, .88, .86], [.6, 0, .88, .94, .9], [a, .02, .66, .74, .66]]); for (const v of [-.7, 0, .7]) cover(k, S, { u: [.3, 1.6], v: [v - .16, v + .16], h: .06, m: 'frame', b: .02, na: 4, nb: 1 }) },
  shin(k, b) {
    cloth(k, [[-.25, .02, .66, .74, .66], [.4, .04, .74, .8, .74], [b, .02, .56, .62, .56]]); stack(k, [[-b - .2, .7, .76, -.04], [-1.5, .74, .78], [-.95, .72, .76, 0], [-.85, .64, .68, 0, true]], { m: 'panel' })
    front(k, 0, -.05, .5, () => { k.plate(both([[.36, -.6], [.6, -.15], [.5, .45], [.2, .75]]), .36, { m: 'metal', b: .12 }); k.at(0, .36, .05, () => k.plate(rect(.5, .6, .12), .1, { m: 'panel', b: .03 })) }, -.06); front(k, 0, -1.3, .72, () => bars(k, 2, .32, [.9, .12, .12], 'metal'))
  },
  boot(k, h) { boot(k, h, 'panel', .7, 1.7) },
  pelvis(k) { cloth(k, [[-.3, 0, 1.36, .98, .94], [.4, 0, 1.46, 1.08, 1.02], [1.1, 0, 1.6, 1.2, 1.12]], { n: 18 }); stack(k, [[-.16, 1.44, 1.06], [-.08, 1.54, 1.16], [.3, 1.54, 1.16], [.38, 1.44, 1.06, 0, true]], { m: 'metal', n: 18 }); k.at(0, .12, 1.16, () => k.box(.7, .5, .2, { m: 'panel', b: .06 })); k.mirror(() => k.at(1.3, -.1, .55, () => k.box(.56, .8, .7, { m: 'panel', b: .1 }), [0, .4, 0])) },
  torso(k) {
    cloth(k, [[-3.1, 0, .8, .6, .6], [-2.7, 0, 1.7, 1.0, .98], [-1.9, 0, 1.8, 1.24, 1.12], [-.8, 0, 1.46, 1.08, .98], [0, 0, 1.36, 1.0, .94]], { n: 20 })
    // steel plates over the belly, and the red eight-sided plate
    for (let i = 0; i < 3; i++) k.mirror(() => k.at(.36, .42 + i * .42, 1.06 + i * .05, () => k.box(.66, .36, .26, { m: 'panel', b: .08 }), [-.06, .24, 0]))
    front(k, 0, 1.72, 1.2, () => { const p = rect(1.8, 1.4, .45); k.plate(scaled(p, 1.14, 1.18), .16, { m: 'metal', b: .05 }); k.at(0, .15, 0, () => k.plate(p, .14, { m: 'trim', b: .05 })); k.at(0, .28, 0, () => { k.lathe([[.42, 0], [.42, .05], [.24, .05]], { n: 12, m: 'ink' }) }) }, -.06)
    // the collar: a heavy ring, higher behind, with three red marks in front
    k.at(0, 2.95, .08, () => {
      k.lathe([[1.3, -.3], [1.66, -.22], [1.84, .0], [1.78, .34], [1.6, .5], [1.42, .48], [1.4, .1]], { n: 22, m: 'metal', hi: [3, 4] }); k.lathe([[1.42, .2], [0, .2]], { n: 20, m: 'frame' })
      for (let i = 0; i < 9; i++) if (i) k.at(0, .0, 0, () => k.at(0, 0, 1.75, () => k.box(.5, .42, .24, { m: 'panel', b: .06 })), [0, i / 9 * PI * 2, 0])
      for (const x of [-.34, 0, .34]) k.at(x, .02, 1.76 - Math.abs(x) * .12, () => k.box(.2, .42, .2, { m: 'trim', b: .04 }))
    }, [.2, 0, 0])
  },
  // a torn cloak in strips
  back(k) { for (const [x, l, w, t] of [[-1.7, 5.0, .46, .5], [-1.15, 6.4, .5, .3], [-.5, 5.6, .52, .1], [.1, 6.8, .5, 0], [.7, 5.4, .5, -.14], [1.3, 6.2, .46, -.34], [1.8, 4.6, .42, -.5]]) blade(k, [[x, 2.6, -.95, w, .08], [x * 1.1, 1.0, -1.6, w * 1.2, .09], [x * 1.25 + t * .4, -l * .35, -1.95 - l * .06, w * .9, .08], [x * 1.4 + t, 2.4 - l, -2.2 - l * .14, .03, .03]], { m: Math.round(x * 10) % 2 ? 'main' : 'frame', seg: 3 }) },
  head(k) {
    // the bowl, and the bare head in it
    k.at(0, 1.18, 0, () => {
      stack(k, [[-1.0, .4, .44, -.1], [-.6, .42, .46, -.04], [-.46, .3, .4, .3], [-.2, .5, .62, .16], [.25, .66, .76, .06], [.7, .62, .72, .02], [1.0, .3, .4, 0]], { m: 'accent', n: 14 })
      k.at(0, 0, .72, () => k.loft([{ y: -.18, p: both([[.14, -.1], [.12, .16], [0, .22]]) }, { y: .28, p: both([[.07, -.1], [.05, .02], [0, .05]]) }], { m: 'accent' }))
      k.mirror(() => { k.at(.27, .16, .7, () => k.box(.26, .12, .12, { m: 'glow', b: .03 }), [0, .3, -.14]); k.at(.28, .32, .72, () => k.box(.36, .1, .14, { m: 'frame', b: .02 }), [0, .3, -.24]); k.at(.7, .05, -.02, () => k.box(.12, .4, .26, { m: 'accent', b: .04 })) })
      k.clear(() => k.at(0, .1, 0, () => ball(k, 1.62, { m: 'glass', n: 26, rings: 14 }), [0, 0, 0], [1, 1.02, 1]), { cells: 0, full: .42 })
    })
  },
  pad(k) { k.at(.22, .12, 0, () => { dome(k, .98, .86, { m: 'metal', n: 14 }); k.lathe([[.9, -.5], [1.06, -.4], [1.06, -.05], [.94, .05]], { n: 14, m: 'panel', hi: [2] }); outer(k, .72, -.02, 0, () => k.plate(rect(.8, .9, .2), .3, { m: 'trim', b: .07 }), .3) }, [0, 0, -.35]) },
  upper(k, a) { const S = cloth(k, [[-.35, 0, .6, .66, .66], [.1, 0, .72, .76, .74], [a * .6, 0, .66, .7, .68], [a, 0, .54, .58, .58]]); band(k, S, 2.1, .1, 'frame') },
  fore(k, b) { cloth(k, [[-.2, 0, .56, .6, .6], [.5, 0, .62, .66, .62], [b - .2, 0, .46, .5, .5]]); stack(k, [[-b + .12, .6, .64], [-b + .3, .72, .76], [-.72, .8, .84], [-.55, .68, .72, 0, true]], { m: 'metal', n: 10, soft: false }); for (const y of [.55, .95]) stack(k, [[-b + y - .1, .76, .8], [-b + y + .12, .78, .82]], { m: 'trim', n: 10, soft: false }) },
}
/** The tongs: a round joint with two thick jaws, one above the other, that open to the front. */
const tongs = k => {
  k.at(0, .05, .35, () => disc(k, .72, .5, 'metal', 'panel'))
  slice(k, [[-.7, -.1], [-.3, .85], [.7, 1.15], [2.9, .95], [3.25, .5], [2.9, .3], [1.1, .3], [.5, -.2]], .82, { m: 'metal' }); slice(k, [[.3, 1.1], [2.4, .98], [2.2, 1.22], [.5, 1.32]], .5, { m: 'panel', b: .06 }); k.mirror(() => k.at(.42, .72, 1.6, () => k.box(.08, .24, 1.4, { m: 'trim', b: .02 })))
  slice(k, [[.0, -.5], [.7, -.1], [1.4, -.75], [2.7, -.95], [3.0, -1.35], [2.6, -1.55], [1.1, -1.45], [.1, -1.0]], .7, { m: 'panel' }); k.at(0, -1.08, 2.3, () => bars(k, 4, .24, [.6, .12, .1], 'ink'))
  k.at(0, -.55, -.1, () => k.box(.44, 1.0, .5, { m: 'frame', b: .1 }))
}
models['cnc3.nod.saboteur'] = { paint: { ...NOD, main: '#40444f', frame: '#2b2d36', metal: '#9b9da3', panel: '#6f7279', accent: '#4f9c5a', glow: '#f2fff0', glass: '#35d850' }, build: (rig, u) => trooper(rig, u, saboteur, { right: { at: [-2.1, .5, 2.0], rot: [.1, -.08, 0], draw: tongs, swing: .12, grip: { at: [0, -.5, -.1], pole: [-.8, -.7, -.5] }, mouth: [[0, 0, 3.1]] }, left: { at: [2.75, -.15, .9] } }) }

// ---------------------------------------------------------------- Shadow: a red hood and shawl over a black mask, a grey suit with black boots and gauntlets, a folded glider on the back and a long pistol in each hand
const shadow = {
  hand: k => hand(k, { m: 'main', back: null, k: .74 }), fist: k => hand(k, { m: 'main', back: null, k: .74 }),
  bones: { ...MAN, hip: [.8, 4.35], foot: [1.6, 1.35, -1.15], waist: 4.75, chest: .1, bow: .12, look: -.12, shoulder: [1.8, 2.5, 0], arm: [1.9, 1.9] },
  thigh(k, a) { const S = cloth(k, [[-.4, 0, .82, .88, .86], [.6, 0, .86, .92, .88], [a, .02, .64, .72, .64]], { m: 'panel' }); band(k, S, .8, .12, 'frame', .1); k.at(.84, -.75, .05, () => { k.box(.3, 1.0, .7, { m: 'frame', b: .1 }) }, [0, 0, .06]) },
  shin(k, b) { cloth(k, [[-.25, .02, .66, .74, .66], [.4, .04, .74, .8, .74], [b, .02, .56, .62, .56]], { m: 'main' }); front(k, 0, .08, .54, () => k.plate(both([[.34, -.5], [.56, -.1], [.46, .5], [.26, 1.5], [0, 1.7]]), .28, { m: 'main', b: .1 }), -.04); stack(k, [[-b - .2, .58, .64, -.04], [-1.3, .7, .74], [-1.2, .62, .66]], { m: 'main' }) },
  boot(k, h) { boot(k, h, 'main', .66, 1.6) },
  pelvis(k) { cloth(k, [[-.3, 0, 1.28, .94, .9], [.4, 0, 1.4, 1.04, 1.0], [1.05, 0, 1.52, 1.12, 1.06]], { m: 'panel', n: 18 }); stack(k, [[-.18, 1.36, 1.02], [-.1, 1.46, 1.12], [.24, 1.46, 1.12], [.32, 1.36, 1.02, 0, true]], { m: 'main', n: 18 }); k.at(0, .06, 1.12, () => k.box(.6, .44, .2, { m: 'metal', b: .05 })); k.mirror(() => { k.at(1.0, .02, .92, () => k.box(.56, .56, .36, { m: 'main', b: .1 }), [0, .6, 0]); front(k, .55, -.2, .98, () => k.plate([[-.4, 0], [.42, 0], [.36, 1.5], [-.2, 1.8]], .12, { m: 'main', b: .04 }), -.1) }) },
  torso(k) {
    const S = cloth(k, [[-3.1, 0, .7, .56, .56], [-2.7, 0, 1.55, .96, .94], [-1.9, 0, 1.7, 1.18, 1.08], [-.8, 0, 1.36, 1.02, .94], [0, 0, 1.28, .96, .9]], { m: 'panel', n: 20 })
    // a black vest with straps over the grey suit
    cover(k, S, { u: [1.05, 2.9], v: [-1.15, 1.15], h: .16, m: 'main', na: 5, nb: 10, b: .06 }); cover(k, S, { u: [3.05, 3.4], v: [-3.1, 3.1], h: .12, m: 'main', na: 1, nb: 16 }); k.mirror(() => k.at(.5, 1.45, 1.22, () => k.box(.62, .7, .3, { m: 'frame', b: .1 }), [-.04, .24, 0])); front(k, .02, 1.05, 1.18, () => k.plate(rect(1.3, .22, .06), .12, { m: 'trim', b: .03 }), 0)
    // the red shawl lies on the shoulders, its edge in folds
    const e = (r, rz, d, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, w = 1 + (i % 2 ? d : -d); return [Math.sin(a) * r * w, Math.cos(a) * rz * w] })
    k.loft([{ y: 1.95, p: e(2.2, 1.62, .06) }, { y: 2.12, p: e(2.28, 1.68, .06) }, { y: 2.6, p: e(1.78, 1.36, .04) }, { y: 3.0, p: e(1.1, 1.05, .03) }, { y: 3.3, p: e(.92, .94, .02) }], { m: 'trim' })
    for (const [y, r, t] of [[2.72, 1.5, .14], [3.0, 1.16, -.08]]) k.at(0, y, .06, () => k.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [r - Math.cos(a) * -.24, Math.sin(a) * .24] }), { n: 18, m: 'trim', soft: true }), [t, 0, t * .6], [1, 1, .86])
    front(k, 0, 2.3, 1.4, () => k.plate(both([[.8, -.3], [.5, .4], [0, 1.05]]), .2, { m: 'trim', b: .06 }), -.2)
  },
  back(k) {
    // the glider, folded: a black pack with red lines and two wings that hang down from it like a beetle's
    k.at(0, 1.75, -1.6, () => { k.at(0, -.2, 0, () => slice(k, [[.6, -1.3], [.6, 1.2], [.1, 1.6], [-.75, .9], [-.85, -.9], [-.2, -1.5]], 1.7, { m: 'main' })); k.at(0, .1, -.84, () => k.box(.24, 1.5, .16, { m: 'trim', b: .04 })) })
    k.mirror(() => { blade(k, [[.7, 3.1, -1.75, .3, .12], [1.35, 1.4, -2.2, .62, .16], [1.7, -.8, -2.3, .5, .12], [1.6, -2.9, -2.1, .03, .03]], { m: 'frame' }); blade(k, [[.8, 2.9, -1.95, .05, .1], [1.42, 1.3, -2.44, .1, .1], [1.75, -.8, -2.5, .08, .1], [1.62, -2.6, -2.25, .02, .03]], { m: 'trim' }) })
  },
  head(k) {
    // a smooth red hood, open in front; the mask with its filter and two lit eyes
    stack(k, [[-.35, .5, .54, 0], [.1, .62, .7, .12], [.6, .7, .84, .1], [1.2, .72, .84, .04], [1.7, .5, .6, 0]], { m: 'frame', n: 14 })
    k.at(0, .42, .82, () => { k.lathe([[.4, -.2], [.44, .1], [.32, .34], [0, .38]], { axis: 'z', n: 10, m: 'main', hi: [1] }); k.mirror(() => k.at(.46, -.06, -.12, () => k.lathe([[.22, 0], [.22, .34], [0, .38]], { axis: 'z', n: 8, m: 'metal' }), [0, .7, 0])) })
    k.mirror(() => k.at(.32, 1.06, .84, () => k.box(.42, .16, .14, { m: 'glow', b: .03 }), [0, .3, .12]))
    const H = form([[0, -.35, -.62, .8, .3, .5], [0, .2, -.42, .96, .7, .7], [0, .95, -.16, 1.02, .98, .92], [0, 1.6, -.1, .92, .98, .86], [0, 2.1, -.1, .52, .62, .56], [0, 2.26, -.12, .1, .12, .1]], [1, 0, 0])
    hide(k, H, { m: 'trim', n: 20, a: 2.75, b: 5, seg: 4 }); for (const s of [1, -1]) cover(k, H, { u: [0, 3.0], v: [s * .001, s * (PI - .78)], h: .1, m: 'trim', na: 6, nb: 8, b: .04 })
    cover(k, H, { u: [q => 2.62 + Math.abs(q - .5) * .1, 3.0], v: [PI - 1.0, PI + 1.0], h: .14, m: 'trim', na: 2, nb: 12, b: .05 })
  },
  pad() {},
  upper(k, a) { cloth(k, [[-.4, 0, .5, .56, .56], [.1, 0, .68, .72, .7], [a * .6, 0, .62, .66, .64], [a, 0, .52, .56, .56]], { m: 'panel' }) },
  fore(k, b) { cloth(k, [[-.2, 0, .54, .58, .58], [.5, 0, .6, .64, .6], [b - .1, 0, .44, .48, .48]], { m: 'main' }); stack(k, [[-b + .1, .56, .6], [-b + .3, .64, .68], [-.45, .74, .78], [-.3, .64, .68, 0, true]], { m: 'main', n: 10, soft: false }) },
}
/** A pistol nearly as long as an arm: a square barrel with red marks, and a sight on top. */
const longPistol = k => {
  slice(k, [[-.8, .1], [-.7, .75], [.3, .85], [3.0, .78], [3.1, .0], [1.2, -.08], [-.3, .0]], .74, { m: 'metal' }); k.at(0, .82, 1.9, () => k.box(.4, .16, 2.0, { m: 'frame', b: .04 }))
  k.mirror(() => k.at(.38, .38, 1.9, () => { for (const z of [-.5, 0, .5]) k.at(0, 0, z, () => k.box(.08, .4, .26, { m: 'trim', b: .02 }), [.35, 0, 0]) })); k.at(0, .4, 3.1, () => k.lathe([[.28, -.1], [.28, .22], [.18, .26], [.16, .1], [0, .1]], { axis: 'z', n: 10, m: 'metal', hi: [1] }))
  k.at(0, 1.12, .1, () => { k.lathe([[0, -.6], [.24, -.6], [.24, .5], [.3, .7], [.2, .7], [0, .62]], { axis: 'z', n: 10, m: 'frame' }); k.at(0, -.22, 0, () => k.box(.2, .3, .5, { m: 'frame', b: .04 })) })
  slice(k, [[-.62, .1], [.18, .1], [0, -1.15], [-.85, -1.15]], .5, { m: 'frame', b: .1 }); slice(k, [[.2, .0], [.8, .0], [.72, -.42], [.2, -.5]], .16, { m: 'frame', b: .03 })
}
models['cnc3.nod.shadow'] = { paint: { ...NOD, main: '#3b3f49', panel: '#a29c90', frame: '#24252c', metal: '#7e838d', glow: '#ffd9c8' }, build: (rig, u) => trooper(rig, u, shadow, { right: { at: [-1.75, 1.0, 2.5], rot: [0, -.1, 0], draw: longPistol, swing: .1, grip: { at: [0, -.45, -.2], pole: [-.8, -1, -.1] }, mouth: [[0, .4, 3.4]] }, left: { at: [1.75, 1.9, 2.4], rot: [-.04, .16, 0], draw: longPistol, swing: .1, grip: { at: [0, -.45, -.2], pole: [.9, -.8, -.1] }, mouth: [[0, .4, 3.4]] } }) }
