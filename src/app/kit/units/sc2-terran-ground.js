// What the Terrans walk and drive (StarCraft II): thick powered armour and blocky machines of dark steel, with plates in the colour of the team.
import { rect, oval, both, scaled, inset } from '../shape.js'
import { sec, hull, fin, skin, ball, dome } from '../forms.js'
import { tracks, trooper, wheels, tyre } from '../frames.js'
import { STEEL } from './sc2-terran.js'

export const models = {}
const PI = Math.PI
/** Turns a plate to the front: x stays across, z goes down, the thickness comes forward. tilt: its foot swings out. */
const front = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, 0, 0])
/** A shape cut from a side view: corners [z, y], th thick, in the middle of x. */
const slice = (k, pts, th, o = {}) => fin(k, pts, th, { b: .12, ...o })
const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))
/** Rings of an oval that stand on each other: [y, half width, half depth, z]. */
const stack = (k, rows, o = {}) => k.loft(rows.map(([y, w, d, z = 0, hi]) => ({ y, p: scaled(oval(w, d, o.n ?? 12), 1, 1, 0, z), hi })), { soft: true, ...o })

// ---------------------------------------------------------------- Marine: a barrel of a suit, shoulders like cannonballs, a gold visor in a deep collar, and the long rifle
const suit = {
  bones: { scale: .4, hip: [1.45, 3.75], a: 1.55, b: 1.6, h: .95, foot: [2.05, 1.0, -.8], waist: 4.15, neck: 3.55, headZ: .6, shoulder: [2.95, 2.75, -.05], arm: [2.15, 2.3], chest: .22, stride: 5, lift: .7 },
  thigh(k, a) { stack(k, [[-a - .1, .82, .86], [-a * .5, 1.12, 1.16], [.25, 1.0, 1.06]], { m: 'main' }); front(k, .1, -.1, .95, () => k.plate(both([[.5, -.5], [.72, .2], [.4, 1.05], [0, 1.15]]), .26, { m: 'trim', b: .08 }), -.06) },
  shin(k, b) {
    // a boot like a bell, with a band in the colour of the team and a pointed knee
    stack(k, [[-b - .15, 1.42, 1.5, .05], [-b * .55, 1.22, 1.28], [-.15, 1.02, 1.06], [.1, .86, .9, 0, true]], { m: 'main', n: 10, soft: false })
    stack(k, [[-b * .8, 1.4, 1.46, .03], [-b * .74, 1.46, 1.54, .03], [-b * .42, 1.32, 1.4, .02], [-b * .36, 1.22, 1.3, .02, true]], { m: 'panel', n: 10, soft: false })
    front(k, 0, .45, .85, () => k.plate(both([[.3, -.35], [.78, .2], [.66, .85], [0, 1.35]]), .4, { m: 'trim', b: .12 }), -.1)
  },
  boot(k, h) {
    const p = both([[.95, -1.35], [1.2, -.8], [1.2, .5], [1.1, 1.45], [.6, 2.0]])
    k.loft([{ y: -h, p: scaled(p, .98) }, { y: -h + .3, p }], { m: 'rubber' })
    k.loft([{ y: -h + .28, p: scaled(p, .94) }, { y: -h + .72, p: scaled(p, .9) }, { y: .15, p: scaled(p, .66, .5, 0, -.2), hi: true }], { m: 'frame' })
    k.loft([{ y: -h + .26, p: scaled(p, 1.0, .42, 0, 1.12) }, { y: -h + .74, p: scaled(p, .96, .4, 0, 1.1) }, { y: -h + 1.0, p: scaled(p, .7, .26, 0, .95), hi: true }], { m: 'trim' })
  },
  pelvis(k) {
    k.loft([{ y: -1.15, p: rect(1.4, 1.6, .4) }, { y: -.3, p: rect(2.9, 2.3, .6) }, { y: .45, p: rect(2.9, 2.3, .6) }], { m: 'frame' })
    k.loft([{ y: -.1, p: rect(3.2, 2.6, .7) }, { y: .3, p: rect(3.2, 2.6, .7) }, { y: .4, p: rect(3.0, 2.4, .6), hi: true }], { m: 'main' })
    front(k, 0, .2, 1.2, () => k.plate(both([[.62, 0], [.66, .7], [.36, 1.3]]), .34, { m: 'trim', b: .1 }), -.1)
  },
  torso(k) {
    // the barrel, the ribs below it and the plate that comes to a point
    k.loft([{ y: .3, p: rect(2.5, 2.1, .7) }, { y: .9, p: rect(2.9, 2.4, .8) }], { m: 'frame' })
    const p = both([[1.5, -1.75], [2.35, -1.2], [2.6, -.1], [2.2, 1.05], [1.15, 1.8], [0, 2.0]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .7, p: s(.66, .1) }, { y: 1.35, p: s(.9, .08) }, { y: 2.3, p: s(1.02, .04) }, { y: 2.95, p: s(.94) }, { y: 3.35, p: s(.74, -.05), hi: true }], { m: 'main' })
    front(k, 0, 2.75, 1.78, () => {
      k.plate(both([[1.25, -.2], [1.5, .25], [.95, 1.0], [.5, 1.75], [0, 1.95]]), .42, { m: 'panel', b: .12 })
      k.at(0, .4, .95, () => { k.box(.7, .24, .84, { m: 'frame', b: .07 }); k.one(() => { for (const z of [-.24, 0, .24]) k.at(0, .13, z, () => k.box(.5, .05, .11, { m: 'metal', b: 0 })) }) })
    }, -.16)
    k.mirror(() => { front(k, 1.7, 1.75, 1.5, () => { k.plate(rect(.62, 1.1, .16), .3, { m: 'trim', b: .08 }); k.one(() => { for (const z of [-.28, 0, .28]) k.at(0, .31, z, () => k.box(.4, .05, .14, { m: 'ink', b: 0 })) }) }, -.02); k.tube([[.7, .75, 1.5], [1.5, .55, 1.35], [1.9, .9, .4], [1.6, 1.0, -.6]], .17, { m: 'metal' }) })
    // the deep collar that the helmet sits in
    k.at(0, 3.0, .32, () => { k.lathe([[1.72, -.5], [1.98, -.2], [1.98, .28], [1.78, .5], [1.5, .5], [1.4, .1]], { n: 20, m: 'panel', hi: [2, 3] }); k.lathe([[1.5, .2], [0, .2]], { n: 20, m: 'frame' }) }, [.3, 0, 0])
  },
  back(k) {
    k.at(0, 2.1, -1.95, () => { block(k, 2.9, 2.0, 1.1, 'frame', { c: .3, y: -1.1 }); k.mirror(() => { k.at(.95, .1, -.35, () => { k.lathe([[0, -1.2], [.6, -1.2], [.7, -1.05], [.7, 1.05], [.6, 1.2], [.42, 1.2], [.42, .95], [0, .95]], { n: 12, m: 'main', hi: [1, 3] }); k.lathe([[.68, -.35], [.78, -.3], [.78, .3], [.68, .35]], { n: 12, m: 'panel' }) }); k.at(1.2, 1.35, .35, () => { block(k, .62, .7, .8, 'panel', { c: .14 }); k.at(0, .5, -.1, () => k.box(.4, .5, .4, { m: 'trim', b: .1 })) }, [-.2, 0, -.25]) }) })
  },
  head(k) {
    // a round helmet: the gold glass fills its front, a ridge runs over the crown
    k.at(0, .62, 0, () => {
      k.at(0, 0, -.2, () => ball(k, 1.34, { m: 'panel' }))
      k.at(0, -.06, .3, () => ball(k, 1.22, { m: 'glass' }), [0, 0, 0], [1, .86, 1])
      // the frame around the glass
      k.at(0, -.04, .34, () => k.lathe([[1.2, -.16], [1.38, -.1], [1.38, .12], [1.2, .16]], { axis: 'z', n: 20, m: 'trim', hi: [2] }), [-.24, 0, 0], [1, .9, 1])
      slice(k, [[.95, 1.0], [.6, 1.42], [-.2, 1.56], [-1.1, 1.2], [-1.6, .4], [-1.1, .6], [-.2, 1.0], [.6, .9]], .56, { m: 'panel' })
      k.mirror(() => { k.at(1.2, -.1, -.1, () => k.lathe([[.46, 0], [.46, .2], [.34, .3], [0, .3]], { axis: 'x', n: 12, m: 'trim', hi: [1] })) })
      k.at(0, -.98, 1.12, () => k.box(1.0, .44, .5, { m: 'trim', b: .12 }), [-.3, 0, 0])
    })
  },
  pad(k) {
    // a ball with a flat rim, tilted up
    k.at(.55, .28, 0, () => { dome(k, 1.72, 1.5, { m: 'panel', n: 18 }); k.lathe([[1.62, -.52], [1.82, -.42], [1.86, .02], [1.7, .12]], { n: 18, m: 'main', hi: [2] }); k.lathe([[1.62, -.5], [0, -.3]], { n: 18, m: 'frame' }) }, [0, 0, -.42])
  },
  upper(k, a) { stack(k, [[-a, .74, .78], [-a * .5, .94, .98], [.1, .86, .9]], { m: 'frame' }) },
  fore(k, b) {
    k.lathe([[0, -.7], [.62, -.58], [.82, 0], [.62, .58], [0, .7]], { axis: 'x', n: 10, m: 'frame', soft: true })
    stack(k, [[-b + .02, .82, .86], [-b * .72, 1.12, 1.18], [-b * .25, 1.06, 1.12], [-.1, .8, .84, 0, true]], { m: 'main', n: 8, soft: false })
    stack(k, [[-b * .56, 1.16, 1.22], [-b * .36, 1.18, 1.24]], { m: 'panel', n: 8, soft: false })
  },
}
/** The long rifle: a slab with a holed jacket around its barrel. The grip is at 0. */
const rifle = k => {
  slice(k, [[-2.6, .5], [2.4, .62], [2.6, .3], [2.4, -.3], [.6, -.42], [-.4, -.4], [-2.4, -.62], [-2.9, -.3]], .92, { m: 'main' })
  slice(k, [[-1.6, .5], [1.9, .6], [1.5, 1.0], [-1.0, .95]], .5, { m: 'trim' })
  k.at(0, .16, 2.3, () => { k.box(.82, .86, 3.0, { m: 'frame', b: .16 }); k.one(() => { for (const z of [-.9, -.3, .3, .9]) for (const s of [1, -1]) k.at(s * .41, .02, z, () => k.box(.06, .34, .32, { m: 'ink', b: 0 })) }) })
  k.at(0, .2, 3.6, () => { k.lathe([[.3, 0], [.3, .7], [.42, .76], [.42, 1.25], [.3, 1.3], [.22, 1.3], [.22, .9], [0, .9]], { axis: 'z', n: 10, m: 'metal', hi: [3] }) })
  k.at(0, -.72, 1.35, () => k.box(.56, 1.1, .8, { m: 'metal', b: .1 }), [.16, 0, 0])
  k.at(0, -.4, 0, () => k.box(.5, 1.5, .55, { m: 'rubber', b: .1 }))
  k.at(.5, .24, -.6, () => k.box(.14, .4, 1.4, { m: 'panel', b: .05 }))
}
models['sc2.terran.marine'] = { paint: { ...STEEL, main: '#7c828b', panel: '#2b58d2', trim: '#a6adb6', frame: '#41444b', glass: '#f0b429' }, build: (rig, u) => trooper(rig, u, suit, { two: { at: [-1.15, .55, 2.35], rot: [.05, .42, 0], draw: rifle, grip: [0, -.55, 0], grip2: [0, -.35, 2.5], mouth: [[0, .2, 4.9]] } }) }

// ---------------------------------------------------------------- Siege Tank: four short tracks in armoured pods, a flat hull hung between them, and twin barrels in one housing
models['sc2.terran.siege-tank'] = { paint: { ...STEEL, main: '#7a828c', trim: '#a9b1ba' }, build(rig) {
  const pods = [[3.3, 3.55], [3.55, -3.3]]
  const t = pods.map(([half, z]) => tracks(rig, { half, z, l: 5.6, w: 1.75, n: 3, r: .62, front: [.72, .7], back: [.72, .7], rollers: 1, pad: .62 }))[0]
  rig.add('body', null, k => {
    k.mirror(() => pods.forEach(([x, z], i) => k.at(x, 0, z, () => {
      // the pod: a side plate with a door in it and a mud guard in the colour of the team
      const side = [[-2.35, 1.2], [-1.5, .55], [1.5, .55], [2.35, 1.2], [2.2, 2.1], [1.3, 2.75], [-1.3, 2.75], [-2.2, 2.1]]
      k.at(.98, 0, 0, () => fin(k, side, .34, { m: 'main', b: .12 })); k.at(1.2, 0, 0, () => fin(k, side.map(([a, b]) => [a * .66, 1.66 + (b - 1.66) * .62]), .16, { m: 'trim', b: .06 }))
      k.at(1.3, 1.62, 0, () => k.one(() => { for (const a of [-.7, 0, .7]) k.at(0, 0, a, () => k.box(.06, .7, .16, { m: 'ink', b: 0 })) }))
      fin(k, [[-2.65, 1.75], [-1.75, 2.95], [1.75, 2.95], [2.65, 1.75], [2.9, 2.0], [1.95, 3.4], [-1.95, 3.4], [-2.9, 2.0]], 2.3, { m: 'main', b: .14 })
      k.at(0, 3.38, 0, () => k.plate(rect(1.7, 2.9, .3), .16, { m: i ? 'main' : 'panel', b: .06 }))
      k.at(.05, 2.72, i ? -2.35 : 2.35, () => k.plate(rect(1.7, 1.0, .2), .16, { m: 'panel', b: .05 }), [i ? -.95 : .95, 0, 0])
      // the arm that holds it
      k.at(-1.7, 1.75, 0, () => k.box(2.4, .9, 1.7, { m: 'frame', b: .18 }))
    })))
    // the hull: a wedge at the front, a block with grilles behind
    hull(k, [sec(-5.6, [1.6, 3.3], [2.1, 2.7, 1.5], [1.5, 1.2]), sec(-4.6, [1.9, 3.75], [2.35, 3.1, 1.3], [1.7, .95]), sec(1.2, [1.9, 3.75], [2.3, 3.1, 1.3], [1.7, .95]), sec(4.0, [1.4, 3.1], [2.1, 2.5, 1.4], [1.5, 1.05]), sec(5.9, [.8, 2.05], [1.5, 1.85, 1.35], [1.1, 1.15])], { m: 'main' })
    k.at(0, 2.86, 3.95, () => { k.plate(both([[1.15, -1.1], [1.0, .5], [.5, 1.5]]), .22, { m: 'trim', b: .08 }); k.at(0, .2, -.15, () => k.box(1.1, .16, .7, { m: 'ink', b: .03 })) }, [.42, 0, 0])
    k.mirror(() => { k.at(1.55, 2.6, 3.9, () => k.plate([[-.35, -.9], [.35, -1.1], [.3, .8], [-.2, 1.1]], .2, { m: 'panel', b: .06 }), [.38, 0, -.35]); k.at(1.25, 3.7, -3.5, () => k.grille(1.1, 1.7, 5)); k.at(1.2, 1.7, 5.4, () => k.box(.5, .34, .3, { m: 'glow', b: .06 })) })
  })
  const tur = rig.node(null, [0, 3.75, -.9])
  rig.add('turret', tur, k => {
    k.lathe([[2.2, -.1], [2.2, .22], [2.05, .32], [0, .32]], { n: 24, m: 'frame', hi: [1] })
    // the turret: a wide block with a hatch, cheeks at its sides and an engine box behind
    const p = both([[1.5, -2.6], [2.35, -2.0], [2.7, -.6], [2.5, .9], [1.7, 1.9]])
    k.loft([{ y: .28, p: scaled(p, .9) }, { y: .62, p }, { y: 1.35, p }, { y: 1.95, p: scaled(p, .74, .74, 0, -.1) }, { y: 2.05, p: scaled(p, .7, .7, 0, -.1), hi: true }], { m: 'main' })
    k.at(0, 2.02, -.55, () => { k.plate(rect(2.3, 1.9, .5), .24, { m: 'panel', b: .1 }); k.at(0, .24, .1, () => k.plate(rect(1.3, 1.1, .3), .16, { m: 'trim', b: .06 })) })
    k.mirror(() => { k.at(2.42, .95, .2, () => k.box(.8, 1.1, 1.7, { m: 'trim', b: .16 })); k.at(2.86, 1.0, .2, () => k.box(.1, .5, 1.0, { m: 'panel', b: .03 })); k.at(1.75, 1.6, -2.2, () => k.box(.7, .8, .8, { m: 'frame', b: .12 })) })
  })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 1, 2], () => {
    // both barrels lie flat in one housing, open along the top, with blue cheeks at its root
    k.at(0, .98, 2.4, () => k.box(2.5, 1.35, 1.6, { m: 'main', b: .2 }))
    k.mirror(() => {
      k.at(1.32, 1.1, 2.75, () => k.box(.7, 1.2, 1.7, { m: 'panel', b: .18 }))
      k.at(.62, .98, 5.1, () => { k.box(.86, 1.05, 4.6, { m: 'main', b: .16 }); k.at(0, .5, -.2, () => k.box(.5, .18, 3.6, { m: 'trim', b: .06 })); k.at(.44, 0, .2, () => k.box(.08, .3, 2.6, { m: 'ink', b: 0 })) })
      k.at(.62, .98, 7.35, () => { k.box(1.02, 1.2, .9, { m: 'trim', b: .16 }); k.at(0, 0, .3, () => k.lathe([[.36, 0], [.36, .24], [.26, .24], [.26, .02], [0, .02]], { axis: 'z', n: 12, m: 'ink' })); k.at(.52, .1, -.05, () => k.box(.06, .26, .4, { m: 'glow', b: 0 })) })
    })
    k.at(0, .95, 4.6, () => k.box(.4, .7, 4.2, { m: 'frame', b: .06 }))
  }))
  rig.main = { ...gun, mouth: [[.62, .98, 7.9], [-.62, .98, 7.9]] }
  rig.sockets = {}
  return { tur, t }
} }

// ---------------------------------------------------------------- Hellion: a low buggy on four fat wheels that stick far out, a gold slanted window, and the flame gun on a post behind it
models['sc2.terran.hellion'] = { paint: { ...STEEL, main: '#5b5f68', frame: '#33353b', trim: '#b4552b', panel: '#2a55cc', metal: '#8e939b', glass: '#f2b83a', glow: '#69a8ff' }, build(rig) {
  const at = [[3.35, 4.3, 1.35, 1.55], [3.05, -3.6, 1.6, 1.9]]
  wheels(rig, { at, look(k, r, w) {
    tyre(k, r, w, { blocks: 0 })
    // two rows of thick blocks, and a deep hub
    k.one(() => { for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2; for (const s of [-1, 0, 1]) k.at(s * w * .3, Math.cos(a) * r, Math.sin(a) * r, () => k.box(w * .26, .22, r * .36, { m: 'rubber', b: .04 }), [a, 0, 0]) } })
    k.lathe([[r * .62, w * .4], [r * .56, w * .5], [r * .46, w * .5], [r * .4, w * .2], [r * .22, w * .24], [r * .2, w * .54], [0, w * .56]], { axis: 'x', n: 16, m: 'metal', hi: [1] })
    k.lathe([[r * .62, -w * .4], [0, -w * .4]], { axis: 'x', n: 16, m: 'frame' })
  } })
  rig.add('body', null, k => {
    // the arms out to the wheels
    k.mirror(() => {
      for (const [x, z, r, w, y0, z0] of [[3.35, 4.3, 1.35, 1.55, 1.5, 2.4], [3.05, -3.6, 1.6, 1.9, 1.7, -2.6]]) for (const [dy, dz] of [[.34, .3], [-.3, -.3]]) k.tube([[1.0, y0 + dy, z0 + dz], [x - w * .5, r + dy * .6, z + dz * .6]], .19, { m: 'metal' })
      k.tube([[1.1, 2.5, 2.6], [2.5, 1.6, 4.1]], .26, { m: 'trim' })
    })
    // the hull: a wedge with a low nose, wide behind
    hull(k, [sec(-4.6, [1.0, 2.9], [1.5, 2.4, 1.5], [1.0, 1.1]), sec(-3.2, [1.4, 3.4], [2.0, 2.7, 1.3], [1.3, .85]), sec(-.6, [1.35, 3.35], [2.15, 2.5, 1.2], [1.4, .75]), sec(2.2, [1.0, 2.45], [1.7, 2.0, 1.15], [1.1, .8]), sec(4.4, [.6, 1.7], [1.05, 1.5, 1.1], [.7, .9])], { m: 'main' })
    // two prongs at the nose
    k.mirror(() => { slice2(k, .85, [[5.5, 1.35], [4.2, 1.95], [2.6, 2.35], [2.4, 1.9], [4.2, 1.25]], .5, 'frame'); k.at(1.72, 2.35, .6, () => k.plate([[-.35, -2.2], [.42, -2.0], [.3, 1.6], [-.25, 2.2]], .24, { m: 'panel', b: .08 }), [.12, 0, -.42]); k.at(1.95, 2.9, -2.9, () => { block(k, 1.0, .9, 2.4, 'panel', { c: .22, y: -.3 }) }, [0, 0, -.2]) })
    // the window: one slanted gold pane in a frame of blue
    skin(k, [[[-.62, 2.2, 2.9], [.62, 2.2, 2.9], [.5, 2.5, 2.9], [-.5, 2.5, 2.9]], [[-1.2, 2.6, 1.0], [1.2, 2.6, 1.0], [.86, 3.62, .7], [-.86, 3.62, .7]], [[-1.3, 3.0, -.9], [1.3, 3.0, -.9], [.9, 4.05, -.9], [-.9, 4.05, -.9]]], { m: 'glass' })
    k.mirror(() => k.tube([[.62, 2.45, 2.98], [.98, 3.5, .8], [1.0, 4.05, -.9]], .13, { m: 'panel', step: 3 })); k.at(0, 4.0, -1.0, () => k.box(2.3, .34, .5, { m: 'panel', b: .1 }))
    // the engine and its tanks
    k.at(0, 3.3, -3.0, () => { block(k, 2.4, 1.0, 2.2, 'frame', { c: .3 }) })
    k.mirror(() => k.at(1.0, 3.0, -4.7, () => k.lathe([[.4, .6], [.44, 0], [.52, -.1], [.52, -.5], [.4, -.5], [.4, -.1], [0, -.1]], { axis: 'z', n: 12, m: 'metal' })))
  })
  const tur = rig.node(null, [0, 4.3, -2.6])
  rig.add('turret', tur, k => { k.lathe([[.95, 0], [.95, .3], [.7, .5], [.6, 1.1], [0, 1.1]], { n: 14, m: 'frame', hi: [1] }); k.mirror(() => k.at(.72, 1.5, .1, () => slice(k, [[-.5, -.8], [.6, -.8], [.5, .5], [-.3, .5]], .3, { m: 'trim' }))) })
  const gun = rig.add('main', tur, k => k.at(0, 1.75, 0, () => k.moving('recoil', [0, 0, 0], () => {
    // the drum with the fuel, a thick throat, and the pilot flame under the mouth
    k.at(0, 0, -.9, () => { k.lathe([[0, -.95], [.8, -.95], [.98, -.78], [.98, .5], [.84, .7], [0, .7]], { axis: 'z', n: 16, m: 'trim', hi: [1, 3] }); k.lathe([[.96, -.4], [1.06, -.36], [1.06, 0], [.96, .04]], { axis: 'z', n: 16, m: 'metal' }) })
    k.lathe([[.72, -.3], [.62, .3], [.62, 1.7], [.74, 1.8], [.74, 2.3], [.6, 2.5], [.44, 2.5], [.4, 1.8], [0, 1.8]], { axis: 'z', n: 14, m: 'trim', hi: [4] }); k.at(0, .62, .8, () => k.box(.4, .26, 1.6, { m: 'metal', b: .08 }))
    k.at(0, -.78, 1.5, () => { k.box(.5, .5, 1.5, { m: 'frame', b: .1 }); k.at(0, 0, .7, () => ball(k, .3, { m: 'glow', n: 12 })) })
  })))
  rig.main = { ...gun, mouth: [[0, 1.75, 2.6]] }
  rig.sockets = {}
  return { tur }
} }
/** A standing plate at x. */
function slice2(k, x, p, th, m) { k.at(x, 0, 0, () => slice(k, p, th, { m })) }
