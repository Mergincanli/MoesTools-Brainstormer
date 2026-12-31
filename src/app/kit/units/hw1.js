// Units of Halo Wars. The Covenant: smooth violet shells over dark machinery, with cyan light. The UNSC: olive green plates with cut corners.
import { rect, oval, both, scaled } from '../shape.js'
import { blade, inlay, ball, dome, hoop, skin, fin, lerp, sec, hull, canopy, CUTS } from '../forms.js'
import { form, hide, cover, on, taper, limb } from '../beasts.js'
import { afloat } from '../air.js'
import { trooper, tracks, hand } from '../frames.js'

export const models = {}
const PI = Math.PI
const COV = { main: '#8a50cf', frame: '#3d4049', trim: '#b48cf0', panel: '#5a2f9c', metal: '#7b8586', rubber: '#26272f', glow: '#62ecff', accent: '#e2fbff', ink: '#0d0b14', glass: '#2b7f8c' }
/** The outline of a pointed oval for a cover: w wide, from p = 0 to 1. */
export const leafy = (w, pow = .6) => p => w * Math.sin(PI * Math.min(.995, Math.max(.005, p))) ** pow
/** A lamp: a lit bar in a dark frame, l long, facing up. */
const slot = (k, w, l, m = 'glow') => { k.box(w * 1.7, .14, l * 1.16, { m: 'frame', b: .04 }); k.at(0, .06, 0, () => k.box(w, .12, l, { m, b: .03 })) }

// ---------------------------------------------------------------- Banshee: a hood like a drop with a long tail raised behind it, thin arms out to a pod at each side, and a round fin on the lower tail
models['hw1.covenant.banshee'] = { paint: COV, build(rig) {
  const root = afloat(rig, 5.0, .24, 1.1)
  rig.add('body', root, k => {
    // the hood: a pointed shell that rises to the back, split along its side
    const S = form([[0, 5.6, -6.6, .12, .1, .08], [0, 4.85, -5.4, .66, .4, .3], [0, 3.7, -3.4, 1.12, .62, .45], [0, 2.45, -1.0, 1.48, .84, .62], [0, 1.35, 1.2, 1.62, 1.05, .85], [0, .55, 3.0, 1.55, 1.05, .8], [0, -.1, 4.3, .95, .75, .6], [0, -.5, 5.0, .3, .25, .25]])
    hide(k, S, { m: 'panel', n: 20, seg: 4 })
    for (const s of [1, -1]) cover(k, S, { u: [.3, 3.55], v: [s * .02, s * 1.5], h: .13, m: 'main', na: 8 })
    for (const s of [1, -1]) cover(k, S, { u: [3.6, 6.75], v: [s * .02, q => s * (1.66 - .1 * q)], h: .13, m: 'main', na: 8 })
    // the dark window at its front, like a drop, with light in it
    cover(k, S, { u: [3.75, 6.5], v: [p => -leafy(1.0, .7)(p), leafy(1.0, .7)], h: .25, m: 'frame', na: 10, nb: 8 }); cover(k, S, { u: [3.95, 6.3], v: [p => -leafy(.8, .7)(p), leafy(.8, .7)], h: .32, m: 'glass', na: 10, nb: 8 })
    cover(k, S, { u: [4.9, 5.9], v: [p => -leafy(.3)(p), leafy(.3)], h: .37, m: 'glow', na: 5, nb: 4, b: .03 })
  })
  rig.add('body', root, k => {
    // the lower hull: a jointed tube back to the round fin
    hide(k, form([[0, .15, -5.0, .55, .6, .6], [0, .1, -3.6, .78, .8, .8], [0, 0, -1.2, .82, .85, .8], [0, -.35, 1.6, 1.0, .9, .85], [0, -.75, 3.6, .7, .6, .55]]), { m: 'main', n: 14 })
    for (const [z, y, r] of [[-1.9, .02, .96], [-2.35, .04, .94], [.3, -.2, 1.0]]) k.at(0, y, z, () => k.lathe([[r - .1, -.16], [r, -.1], [r, .1], [r - .1, .16]], { axis: 'z', n: 16, m: 'frame' }))
    k.at(0, .45, -5.3, () => { k.lathe([[0, -.42], [1.0, -.36], [1.5, -.12], [1.5, .12], [1.0, .36], [0, .42]], { axis: 'x', n: 22, m: 'metal', hi: [2] }); k.mirror(() => k.at(.44, .25, .2, () => { for (const z of [-.24, .24]) k.at(0, 0, z, () => k.box(.1, .34, .24, { m: 'glow', b: .03 })) })) })
    k.at(0, .5, -4.2, () => k.box(.7, .9, 1.6, { m: 'main', b: .2 }), [.12, 0, 0])
    k.mirror(() => { k.at(.95, -.05, -2.9, () => k.box(.3, .6, 1.1, { m: 'frame', b: .1 })) })
    // the neck between hood and hull
    fin(k, [[2.6, .2], [-.6, 1.9], [-1.6, 1.9], [-.8, .3]], .8, { m: 'frame' })
  })
  // the arms: a broad one in front and a thin one behind that meet at the pod
  rig.add('drive', root, k => k.mirror(() => {
    const A = blade(k, [[.9, -.2, 2.4, 1.4, .44], [2.5, -.75, 2.2, 1.16, .4], [4.1, -1.5, 1.9, .82, .34], [5.7, -2.25, 1.7, .62, .3]], { up: [0, 1, 0] }); for (const [a, b] of [[1.15, 1.25], [2.15, 2.25]]) inlay(k, A, { u: [a, b], w: .85, m: 'ink', h: .04, blunt: true })
    k.at(...A(.55, .1, .9, .12), () => { k.lathe([[.62, -.1], [.62, .1], [.42, .22], [0, .22]], { n: 10, m: 'frame', hi: [1] }); k.box(.3, .6, .9, { m: 'metal', b: .08 }) }, [0, .3, -.35])
    const B = blade(k, [[.6, .1, -2.7, .5, .36], [2.1, -.3, -1.7, .58, .32], [4.0, -1.3, -.1, .5, .28], [5.8, -2.2, 1.3, .46, .26]], { up: [0, 1, 0] }); for (const [a, b] of [[1.1, 1.2], [2.0, 2.1]]) inlay(k, B, { u: [a, b], w: .85, m: 'ink', h: .04, blunt: true })
    k.at(1.5, .1, -2.05, () => k.box(.7, .4, .7, { m: 'frame', b: .1 }), [0, .6, -.2])
  }))
  // the pods with their guns, and the two short ones below the nose
  rig.main = rig.add('main', root, k => k.mirror(() => {
    k.at(6.0, -2.3, 1.6, () => {
      k.lathe([[0, -1.3], [.55, -1.2], [.78, -.7], [.8, .5], [.72, .9], [.55, 1.05], [.5, .8]], { axis: 'z', n: 14, m: 'main', hi: [4] }); k.lathe([[.56, .86], [.5, 1.1], [.28, 1.34], [0, 1.42]], { axis: 'z', n: 12, m: 'glow', soft: true })
      k.at(.12, .1, -.55, () => k.box(1.5, 1.2, .95, { m: 'metal', b: .16 })); k.at(.9, .1, -.55, () => k.box(.06, .62, .5, { m: 'ink', b: 0 }))
    })
    k.at(1.25, -1.25, 2.6, () => { k.box(.85, .95, 2.4, { m: 'main', b: .2 }); k.at(0, -.05, 1.35, () => { k.box(.95, 1.0, .8, { m: 'frame', b: .14 }); k.at(0, 0, .4, () => k.box(.5, .5, .1, { m: 'glow', b: .03 })) }); k.at(.46, .1, .5, () => k.box(.08, .2, .5, { m: 'glow', b: .02 })) }, [.1, 0, 0])
  }))
  rig.main.mouth = [[6.0, -2.3, 3.0], [-6.0, -2.3, 3.0]]; rig.main.move = {}
  rig.sockets = {}
} }

/** An Elite in the saddle, seen mostly from above: a long helmet, wide shoulders, arms to the handles. Its seat is at 0. */
const rider = k => {
  const T = form([[0, 0, -.2, .62, .55, .5], [0, .75, .15, .7, .6, .5], [0, 1.6, .75, 1.0, .66, .6], [0, 2.05, 1.2, .5, .4, .4]], [1, 0, 0]); hide(k, T, { m: 'frame', n: 12 })
  cover(k, T, { u: [.9, 2.75], v: [-1.35, 1.35], h: .16, m: 'main' }); cover(k, T, { u: [.1, .85], v: [-1.2, 1.2], h: .14, m: 'main' }); cover(k, T, { u: [1.1, 2.4], v: [p => -leafy(.3)(p), leafy(.3)], h: .25, m: 'panel' })
  k.at(0, 2.35, 1.45, () => {
    // the helmet: long to the back, with a lit slit at the side
    const H = form([[0, .5, -1.25, .12, .1, .1], [0, .42, -.7, .4, .36, .3], [0, .2, .1, .55, .5, .42], [0, -.05, .75, .42, .36, .3], [0, -.25, 1.15, .22, .2, .18]]); hide(k, H, { m: 'main', n: 12 }); cover(k, H, { u: [.2, 3.2], v: [p => -leafy(.32)(p), leafy(.32)], h: .14, m: 'trim' })
    for (const s of [1, -1]) cover(k, H, { u: [2.3, 3.1], v: [s * 1.05, s * 1.45], h: .06, m: 'glow', b: .02 })
  })
  k.mirror(() => {
    k.at(1.12, 1.75, .8, () => { dome(k, .62, .5, { m: 'main', n: 14 }); k.lathe([[.6, -.12], [.68, 0], [.6, .1]], { n: 14, m: 'trim' }) }, [.3, 0, -.6])
    taper(k, [[1.15, 1.6, .85, .34], [1.55, .75, 1.25, .33], [1.2, .55, 2.2, .28], [.95, .5, 2.6, .2]], { m: 'main', n: 9 })
    taper(k, [[.55, -.05, -.05, .5], [1.25, .1, 1.15, .5], [1.35, -.6, .8, .4], [1.25, -1.2, .1, .34]], { m: 'main', n: 9 })
  })
}
// ---------------------------------------------------------------- Ghost: a long smooth hood, two short wings that reach forward and down beside its nose, and the driver behind it
models['hw1.covenant.ghost'] = { paint: COV, build(rig) {
  const root = afloat(rig, .75, .12, 1.3)
  rig.add('body', root, k => {
    // the hood: a fat drop, its blunt nose bent down
    const S = form([[0, 2.55, -1.5, 1.1, .75, .7, 2.3], [0, 2.75, -.6, 1.6, 1.05, 1.0, 2.3], [0, 2.6, 1.4, 1.8, 1.2, 1.1, 2.3], [0, 2.15, 3.4, 1.72, 1.2, 1.0, 2.3], [0, 1.5, 4.9, 1.46, 1.05, .8, 2.3], [0, .85, 5.9, .85, .55, .45, 2.3]])
    hide(k, S, { m: 'frame', n: 22, seg: 4 }); cover(k, S, { u: [.95, 4.92], v: [-1.62, 1.62], h: .16, m: 'main', na: 14, nb: 12 }); cover(k, S, { u: [.1, .88], v: [-1.62, 1.62], h: .16, m: 'main', na: 4, nb: 12 })
    on(k, S, 1.75, 0, .2, () => { k.loft([{ y: -.1, p: oval(.36, 1.3, 14) }, { y: .06, p: oval(.36, 1.3, 14) }], { m: 'ink' }); for (const z of [-.8, -.2, .6]) k.at(0, .06, z, () => k.box(.34, .1, .34, { m: 'glow', b: .03 })) }, 0)
    // the machinery below it, the keel and a round engine at each side
    k.loft([{ y: -.1, p: both([[.7, 3.6], [1.3, 2.4], [1.4, -2.2], [.8, -3.6]]) }, { y: 1.3, p: both([[.9, 4.4], [1.75, 3.0], [1.8, -2.4], [1.1, -4.0]]) }, { y: 2.0, p: both([[.8, 3.8], [1.5, 2.6], [1.5, -2.2], [.9, -3.6]]) }], { m: 'frame' })
    k.mirror(() => k.at(1.35, 1.15, -1.5, () => { k.lathe([[0, -.4], [.95, -.4], [1.1, -.15], [1.1, .4], [.86, .72], [.7, .76]], { axis: 'x', n: 18, m: 'frame', hi: [3] }); k.lathe([[.72, .74], [.4, .82], [0, .84]], { axis: 'x', n: 12, m: 'ink' }); for (const a of [.4, 2.5, 4.6]) k.at(.84, Math.cos(a) * .36, Math.sin(a) * .36, () => k.box(.08, .16, .4, { m: 'glow', b: .02 }), [a + PI / 2, 0, 0]) }))
    // the seat, and the shell that closes the back
    k.at(0, 2.0, -2.6, () => k.box(1.3, .5, 2.4, { m: 'rubber', b: .16 }))
    const B = form([[0, .9, -4.6, .7, .7, .7, 2.3], [0, 1.6, -4.5, 1.15, .7, .5, 2.3], [0, 2.6, -4.3, 1.25, .6, .4, 2.3], [0, 3.4, -3.9, .7, .4, .3, 2.3]], [1, 0, 0]); hide(k, B, { m: 'main', n: 16 })
    cover(k, B, { u: [.6, 2.5], v: [-2.3 + PI, 2.3 + PI - 1.6], h: .02, m: 'panel' }); k.mirror(() => k.at(.95, 1.2, -3.8, () => k.box(.7, 1.3, 1.5, { m: 'main', b: .26 }), [.2, .2, 0]))
    k.mirror(() => k.tube([[.2, 2.9, -.9], [.7, 3.2, -1.2], [1.05, 3.05, -1.0]], .13, { m: 'metal' }))
  })
  rig.add('gear', root, k => k.at(0, 2.45, -3.15, () => rider(k)))
  // the wings: broad plates, their front corners level with the nose
  rig.add('drive', root, k => k.mirror(() => {
    const y = (x, z) => 2.35 - (x - 1.4) * .42 - Math.max(0, x - 3.2) * .28, p = [[1.4, 1.2], [3.6, 1.6], [4.6, 2.5], [4.75, 5.5], [3.0, 3.9], [1.5, 3.6]], c = [3.0, 2.95]
    const ring = (d, s) => p.map(([x, z]) => { const X = c[0] + (x - c[0]) * s, Z = c[1] + (z - c[1]) * s; return [X, y(X, Z) + d, Z] }); skin(k, [ring(-.2, .96), ring(-.08, 1), ring(.1, 1), ring(.2, .95)], { hi: i => i === 2, by: [0, 1, 0] })
    // seams and a dark plate at the root, a red mark
    const line = (a, b, w = .07) => { const n = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...n); for (let i = 0; i < 4; i++) { const t = (i + .5) / 4, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t); k.at(x, y(x, z) + .21, z, () => k.box(w * 1.6, .06, l / 4 + .05, { m: 'ink', b: 0 }), [0, Math.atan2(n[0], n[1]), 0]) } }
    k.one(() => { line([3.35, 1.7], [3.5, 4.2]); line([3.45, 3.0], [4.6, 3.2]) }); k.at(2.75, y(2.75, 2.1) + .2, 2.1, () => k.box(.5, .1, .8, { m: 'trim', b: .04 }), [0, .15, -.5])
    k.at(1.95, 1.75, 3.1, () => k.box(.9, .9, 1.9, { m: 'frame', b: .2 }), [0, 0, -.4]); k.at(2.45, y(2.45, 3.4) + .16, 3.45, () => k.box(.22, .1, .5, { m: 'glow', b: .02 }), [0, 0, -.5])
  }))
  // the two guns beside the nose
  rig.main = rig.add('main', root, k => k.mirror(() => k.at(1.75, 1.15, 4.5, () => k.moving('recoil', [0, 0, 0], () => {
    k.box(.95, .85, 2.8, { m: 'metal', b: .16 }); k.at(0, .45, .2, () => k.box(.5, .2, 1.6, { m: 'frame', b: .06 })); k.at(.49, .06, .3, () => k.box(.06, .2, 1.0, { m: 'glow', b: .02 })); k.at(0, 0, 1.42, () => { k.box(.7, .6, .16, { m: 'ink', b: .02 }); k.at(0, 0, .06, () => k.box(.34, .3, .12, { m: 'glow', b: .03 })) })
  }))))
  rig.main.mouth = [[1.75, 1.15, 6.0], [-1.75, 1.15, 6.0]]
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Vampire: two broad crescent hulls that reach forward like a pair of tongs, and a ball with one eye and a crest of needles between them
models['hw1.covenant.vampire'] = { paint: { ...COV, accent: '#f7d8ff' }, build(rig) {
  const root = afloat(rig, 4.6, .22, .9)
  rig.add('body', root, k => k.mirror(() => {
    // one hull: thin and raised behind, broad in the middle, bent inwards to a blunt tip in front
    const S = form([[4.7, 1.7, -6.8, .25, .3, .3, 2.2], [4.7, 1.0, -5.4, .75, .6, .6, 2.2], [4.35, .3, -3.2, 1.7, 1.0, .9, 2.2], [4.1, 0, -.6, 2.35, 1.25, 1.15, 2.2], [4.05, -.1, 2.0, 2.2, 1.2, 1.15, 2.2], [3.7, -.25, 4.4, 1.6, 1.0, 1.0, 2.2], [3.0, -.45, 6.2, .95, .75, .8, 2.2], [2.45, -.6, 7.2, .3, .4, .4, 2.2]])
    hide(k, S, { m: 'frame', n: 20, seg: 3 })
    cover(k, S, { u: [1.0, 4.45], v: [-1.35, 1.85], h: .17, m: 'main', na: 9, nb: 10 }); cover(k, S, { u: [4.52, 6.85], v: [-1.3, 1.9], h: .17, m: 'main', na: 7, nb: 10 }); cover(k, S, { u: [.1, .92], v: [-2.4, 2.4], h: .14, m: 'main', na: 3, nb: 10 })
    // the long dome on its back, in a dark rim
    cover(k, S, { u: [1.7, 5.15], v: [p => .02 - leafy(.92, .75)(p), p => .02 + leafy(.92, .75)(p)], h: .24, m: 'frame', na: 10, nb: 8 }); cover(k, S, { u: [1.9, 4.95], v: [p => .02 - leafy(.78, .75)(p), p => .02 + leafy(.78, .75)(p)], h: .36, bulge: .45, m: 'main', na: 10, nb: 8 }); cover(k, S, { u: [2.3, 4.5], v: [p => .16 - leafy(.42, .75)(p), p => .16 + leafy(.42, .75)(p)], h: .5, bulge: .38, m: 'trim', na: 8, nb: 6 })
    on(k, S, 5.2, -.06, .2, () => k.lathe([[.24, -.1], [.24, .1], [.1, .2], [0, .2]], { n: 10, m: 'glow' })); on(k, S, 5.75, .75, .2, () => k.box(.16, .1, .7, { m: 'frame', b: .02 }), .5)
    on(k, S, 5.95, 1.55, .16, () => k.box(.8, .16, .34, { m: 'glow', b: .05 })); on(k, S, 3.4, 1.12, .18, () => slot(k, .14, .9))
    // the works on its inner side, with lamps
    for (const [u, l] of [[3.7, 1.4], [4.6, 1.3], [5.4, 1.1]]) on(k, S, u, -1.75, .05, () => { k.box(1.0, .4, l, { m: 'metal', b: .12 }); k.at(0, .2, 0, () => k.box(.3, .12, l * .7, { m: u > 4 ? 'glow' : 'ink', b: .03 })) })
  }))
  rig.add('body', root, k => {
    // the bridge between the hulls: it arches in front and climbs to the neck of the turret
    skin(k, [[-4.3, .1, .9, 2.6], [-2.4, .1, 1.7, 3.0], [-.2, -.2, 1.9, 3.0], [1.2, -.5, 1.0, 2.9], [2.1, -.5, .1, 2.6]].map(([z, y0, y1, w]) => both([[0, y1], [1.0, y1], [w, y1 * .3 + .2], [w, y0 - .3], [0, y0 - .5]].map(([x, y]) => [x, y])).map(([x, y]) => [x, y, z])), { m: 'main', hi: [] })
    k.at(0, -.2, 2.1, () => { k.box(4.4, 1.0, .5, { m: 'frame', b: .14 }); for (const x of [-1.6, -1.0, 1.0, 1.6]) k.at(x, .1, .26, () => k.box(.3, .8, .14, { m: 'metal', b: .04 })); k.at(0, 0, .3, () => k.box(1.5, .3, .12, { m: 'glow', b: .03 })) })
    k.at(0, 0, -.3, () => { k.lathe([[2.5, .6], [2.05, 1.5], [1.85, 1.75]], { n: 20, m: 'main', hi: [1] }); k.lathe([[1.8, 1.6], [1.6, 1.85], [0, 1.85]], { n: 20, m: 'frame' }) })
    // behind: a round jet, and bars out to the fins
    k.at(0, .7, -4.2, () => { k.lathe([[1.0, .4], [1.25, -.1], [1.15, -.8], [.8, -.8], [.7, -.3], [0, -.3]], { axis: 'z', n: 16, m: 'metal' }); k.lathe([[.72, -.34], [.4, -.42], [0, -.46]], { axis: 'z', n: 14, m: 'glow' }) })
    k.mirror(() => { k.tube([[.9, 1.0, -4.0], [2.6, 1.5, -4.9], [4.5, 1.25, -5.3]], .2, { m: 'main' }); k.tube([[.9, .5, -4.0], [2.6, .8, -4.5], [4.4, .7, -4.7]], .16, { m: 'metal' }) })
  })
  const tur = rig.node(root, [0, 1.6, -.3])
  rig.main = rig.add('main', tur, k => {
    // the ball: one bright eye in a ring, dark cheeks, needles that stand up behind it
    k.at(0, 1.15, 0, () => {
      k.lathe([[1.3, -1.2], [1.62, -.75], [1.66, -.2], [1.5, .1]], { n: 18, m: 'metal' }); ball(k, 1.6, { m: 'main' })
      k.at(0, .28, .85, () => { k.lathe([[1.28, -.3], [1.28, .12], [1.06, .34], [.88, .36]], { axis: 'z', n: 20, m: 'frame', hi: [1] }); k.lathe([[.9, .3], [.72, .62], [.4, .82], [0, .88]], { axis: 'z', n: 18, m: 'glow', soft: true }) }, [-.22, 0, 0])
      fin(k, [[1.5, 1.05], [.6, 1.72], [-.5, 1.82], [-1.4, 1.2], [-1.2, .8], [0, 1.4], [1.0, 1.1]], .42, { m: 'trim' })
      k.mirror(() => { k.at(1.3, -.35, .75, () => { k.box(.5, .8, 1.3, { m: 'metal', b: .14 }); k.at(.26, .05, .1, () => k.box(.08, .24, .8, { m: 'glow', b: .02 })) }, [0, .3, 0]); for (const [x, z, l, t] of [[.62, -.5, 2.9, .24], [.95, -.75, 2.6, .5], [1.2, -1.0, 2.2, .78]]) blade(k, [[x, .9, z, .26, .16], [x + Math.sin(t) * l * .55, .9 + l * .5, z - .5, .3, .15], [x + Math.sin(t) * l, .9 + l * .86, z - 1.3, .02, .03]], { m: 'accent', ref: [0, 0, 1], seg: 2 }) })
    })
  })
  rig.main.mouth = [[0, 1.5, 1.9]]; rig.main.move = {}
  // the plasma guns: balls on the outer sides, with a claw of two prongs
  rig.second = rig.add('secondary', root, k => k.mirror(() => k.at(6.35, -.15, .3, () => {
    k.lathe([[.95, -.3], [1.0, .1], [.8, .3], [0, .3]], { axis: 'x', n: 14, m: 'frame', hi: [1] }); k.at(.45, 0, .1, () => { ball(k, .66, { m: 'main', n: 14 }); k.at(.2, 0, .5, () => { for (const s of [1, -1]) blade(k, [[.2 * s + .1, 0, 0, .22, .2], [.34 * s + .2, .02, .8, .2, .18], [.12 * s + .3, 0, 1.75, .03, .05]], { m: 'metal' }); k.at(.12, 0, .3, () => k.box(.24, .24, .5, { m: 'glow', b: .05 })) }) }, [0, .5, 0])
  })))
  rig.second.mouth = [[7.6, -.15, 2.2], [-7.6, -.15, 2.2]]; rig.second.move = {}
  rig.sockets = {}
  return { tur }
} }

/** The same rig, but what would stand in the middle stands at a joint: for two that fight as one unit. */
export const partner = (rig, at, turn = 0) => { const base = rig.node(null, at, [0, turn, 0]), r = Object.create(rig); r.node = (parent, ...a) => rig.node(parent ?? base, ...a); return r }
/** A plate that faces forward: x stays across, z goes down, its thickness comes forward. tilt: its foot swings out. */
export const front = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [PI / 2 + tilt, 0, 0])
// ---------------------------------------------------------------- Hunters: a pair of hunched giants with long spines swept back, a grey shield as large as a door on the left arm and a cannon for the right
const hunter = {
  bones: { scale: .43, hip: [1.45, 3.55], a: 1.6, b: 1.55, h: 1.0, foot: [2.15, 1.35, -1.1], waist: 3.9, neck: 2.55, headZ: 2.05, look: .05, shoulder: [2.75, 2.75, .3], arm: [2.0, 2.1], chest: .1, bow: .42, stride: 5, lift: .7 },
  thigh(k, a) { const L = limb([[-.3, -.1, .8, .8, .8], [.3, .05, 1.15, 1.2, 1.1], [a * .7, .1, 1.05, 1.1, 1.0], [a + .1, 0, .7, .75, .75]]); hide(k, L, { m: 'panel', n: 12 }); cover(k, L, { u: [.25, 2.7], v: [-1.0, 2.3], h: .2, m: 'main', bulge: .12 }) },
  shin(k, b) {
    const L = limb([[-.25, 0, .6, .7, .6], [.3, .05, .95, 1.0, .95], [b * .7, 0, 1.15, 1.2, 1.2], [b + .2, 0, 1.2, 1.25, 1.3]]); hide(k, L, { m: 'panel', n: 12 }); cover(k, L, { u: [.75, 2.95], v: [-2.7, 2.7], h: .16, m: 'main' }); cover(k, L, { u: [.1, q => 1.7 - 1.3 * Math.abs(q - .5)], v: [-.95, .95], h: .32, m: 'trim', bulge: .1 })
  },
  boot(k, h) {
    // a great hoof with a cleft
    const p = both([[.85, -1.5], [1.35, -.8], [1.4, .7], [1.05, 1.9], [.35, 2.15]]); k.loft([{ y: -h, p }, { y: -h + .5, p }, { y: -.1, p: scaled(p, .86, .8, 0, -.05) }, { y: .45, p: scaled(p, .74, .6, 0, -.15), hi: true }], { m: 'main' })
    k.at(0, -h * .45, 1.55, () => k.box(.2, 1.0, 1.1, { m: 'ink', b: .04 }), [-.5, 0, 0])
  },
  pelvis(k) { const S = form([[0, .6, 0, 1.5, 1.1, 1.1], [0, -.2, 0, 1.7, 1.2, 1.2], [0, -1.1, .1, .9, .9, .9]], [1, 0, 0]); hide(k, S, { m: 'panel', n: 14 }); cover(k, S, { u: [.3, 1.7], v: [-2.6, 2.6], h: .16, m: 'main', nb: 12 }); front(k, 0, .1, 1.3, () => k.plate(both([[.8, -.3], [.7, .9], [0, 1.6]]), .3, { m: 'main', b: .1 }), .1) },
  torso(k) {
    // a barrel of orange worms in a thick shell, open in front for the face
    const S = form([[0, 4.3, -.7, .5, .5, .5], [0, 3.9, -.55, 1.7, 1.3, 1.2], [0, 2.9, -.1, 2.5, 1.7, 1.7], [0, 1.6, .1, 2.1, 1.5, 1.4], [0, .3, 0, 1.3, 1.0, 1.0]], [1, 0, 0]); hide(k, S, { m: 'panel', n: 18 })
    cover(k, S, { u: [.15, 2.2], v: [.95, 2 * PI - .95], h: .34, m: 'main', na: 6, nb: 14 }); cover(k, S, { u: [2.28, 3.5], v: [1.15, 2 * PI - 1.15], h: .24, m: 'main', nb: 12 })
    for (const s of [1, -1]) cover(k, S, { u: [1.05, 3.2], v: [q => s * (.62 + .2 * q), s * 1.5], h: .4, m: 'main', bulge: .1 })
    cover(k, S, { u: [q => 2.1 + .5 * (1 - Math.abs(q * 2 - 1)), 3.7], v: [-.85, .85], h: .3, m: 'main', bulge: .14 }); cover(k, S, { u: [2.75, 3.4], v: [p => -.36 + .2 * p, p => .36 - .2 * p], h: .46, m: 'trim' })
    // the hood over the face
    blade(k, [[-1.75, 3.0, 1.0, .5, .3], [-1.3, 4.1, .8, .62, .34], [0, 4.65, .75, .7, .36], [1.3, 4.1, .8, .62, .34], [1.75, 3.0, 1.0, .5, .3]], { m: 'main', ref: [0, .3, 1] })
  },
  back(k) {
    // the spines: a thick root, a dark joint, and a long thin end
    for (const s of [1, -1]) for (const [x, y, d, l] of [[.75, 4.1, [.2, .8, -.7], 6.0], [1.5, 3.7, [.44, .6, -.78], 5.8], [2.05, 3.0, [.7, .3, -.74], 5.0]]) {
      const P = (t, up = 0) => [s * (x + d[0] * l * t), y + d[1] * l * t + up, -1.2 + d[2] * l * t - up * .9]
      taper(k, [[...P(-.05), .42], [...P(.16, .1), .4], [...P(.34, .12), .32]], { m: 'main', n: 9 }); taper(k, [[...P(.3, .12), .36], [...P(.4, .1), .33]], { m: 'frame', n: 9 }); taper(k, [[...P(.36, .1), .3], [...P(.7, -.25), .19], [...P(1.06, -1.0), .02]], { m: 'main', n: 8 })
    }
  },
  head(k) {
    // a pointed mask deep in the hood
    k.at(0, -.1, .1, () => { ball(k, 1.0, { m: 'panel', n: 14 }); const H = form([[0, 1.15, -.35, .4, .3, .3], [0, .85, .35, .82, .5, .5], [0, .1, .75, .8, .5, .5], [0, -.75, .8, .42, .36, .36], [0, -1.15, .72, .1, .1, .1]], [1, 0, 0]); hide(k, H, { m: 'main', n: 14 }); cover(k, H, { u: [.35, 3.3], v: [p => -.35 + .2 * p, p => .35 - .2 * p], h: .14, m: 'trim' }); k.mirror(() => k.at(.44, -.12, 1.12, () => k.box(.3, .16, .12, { m: 'glow', b: .03 }), [0, .4, -.5])) })
  },
  pad(k, s) { k.at(.25, .1, 0, () => { const P = form([[0, .55, -1.2, .3, .3, .3], [.1, .7, -.6, 1.1, .7, .6], [.15, .65, .5, 1.15, .75, .7], [.1, .4, 1.25, .5, .4, .4]]); hide(k, P, { m: 'main', n: 14 }); cover(k, P, { u: [.6, 2.5], v: [-.9, 1.4], h: .2, m: s > 0 ? 'metal' : 'trim', bulge: .1 }) }, [0, 0, -.3]) },
  upper(k, a) { hide(k, limb([[-.1, 0, .72, .75, .75], [a * .5, 0, .85, .9, .9], [a, 0, .65, .7, .7]]), { m: 'panel', n: 11 }); const L = limb([[.1, 0, .8, .85, .85], [a * .85, 0, .82, .86, .86]]); cover(k, L, { u: [.25, .95], v: [-2.4, 2.4], h: .14, m: 'main' }) },
  fore(k, b) { const L = limb([[-.3, 0, .55, .6, .6], [.2, 0, .82, .88, .88], [b * .7, 0, .9, .95, .95], [b, 0, .7, .75, .75]]); hide(k, L, { m: 'main', n: 11 }) },
}
/** The cannon that is its right arm: a vented drum, a hood, and a ball of light between two prongs. */
const fuelRod = k => {
  k.lathe([[0, -1.7], [.8, -1.6], [1.05, -1.1], [1.05, .5], [.9, .9], [.7, 1.0]], { axis: 'z', n: 14, m: 'metal', hi: [2] }); k.lathe([[1.06, -.95], [1.14, -.9], [1.14, .3], [1.06, .35]], { axis: 'z', n: 14, m: 'glass' }); k.one(() => { for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; k.at(Math.sin(a) * 1.16, Math.cos(a) * 1.16, -.3, () => k.box(.16, .12, 1.1, { m: 'glow', b: .03 }), [0, 0, -a]) } })
  k.at(0, .1, 1.5, () => { blade(k, [[0, .65, -1.0, .8, .5], [0, 1.05, .1, .95, .42], [0, 1.0, 1.1, .5, .24], [0, .8, 1.8, .04, .05]], { m: 'main' }); blade(k, [[0, -.75, -.9, .6, .3], [0, -1.0, .3, .7, .3], [0, -.95, 1.3, .36, .2], [0, -.75, 1.9, .04, .05]], { m: 'metal' }); k.mirror(() => blade(k, [[.85, -.1, -.9, .4, .24], [1.0, -.1, -.1, .3, .22], [.95, 0, .5, .05, .06]], { m: 'metal', ref: [0, 1, 0] })); k.at(0, 0, .55, () => { ball(k, .82, { m: 'glow', n: 16 }); k.at(0, .05, .36, () => ball(k, .56, { m: 'accent', n: 12 })) }) })
}
/** The shield: one thick slab, long and cut at the ends, with a fold along it. */
const shield = k => {
  const p = [[-3.5, -.7], [-2.9, -1.6], [1.7, -1.75], [2.5, -1.2], [3.5, -1.75], [3.9, -.7], [3.2, .3], [3.3, 1.4], [2.3, 1.7], [-1.0, 1.55], [-3.1, .8]]
  front(k, 0, 0, 0, () => { k.loft([{ y: -.35, p: scaled(p, .8) }, { y: 0, p }, { y: .22, p }], { m: 'metal' }); k.loft([{ y: .1, p: scaled(p, .9, .82) }, { y: .34, p: scaled(p, .9, .82) }, { y: .74, p: scaled(p, .82, .1, .05, .1), hi: true }], { m: 'metal' }); for (const [x, z] of [[-1.7, .75], [1.2, .85], [1.5, -.95]]) k.at(x, .42, z, () => k.lathe([[.24, 0], [.24, .12], [0, .14]], { n: 8, m: 'ink' })); k.at(0, -.6, 0, () => k.box(1.6, .7, 1.4, { m: 'main', b: .2 })) })
}
const hunterPair = D => (rig, u) => {
  const hold = () => ({ right: { at: [-3.5, 1.15, 2.6], rot: [.12, .12, 0], draw: fuelRod, grip: { at: [0, 0, -1.3], bare: true, bar: [0, 1, 0] }, mouth: [[0, .1, 3.6]], swing: .12 }, left: { at: [1.7, -.35, 4.0], rot: [-.16, -.22, .5], draw: shield, grip: { at: [.5, .2, -.9], bare: true, bar: [1, 0, 0], back: [0, 1, 0] }, swing: .12 } })
  const a = trooper(partner(rig, [-2.3, 0, -.5]), u, D, hold()); const b = partner(rig, [2.3, 0, .9], .06); trooper(b, u, D, hold())
  rig.main = a.holds[0]; rig.second = b.main; rig.sockets = {}
  return { tur: a.tur }
}
models['hw1.covenant.hunter'] = { paint: { ...COV, panel: '#c56a2e', metal: '#868c7c' }, build: hunterPair(hunter) }

/** The leg of an Elite: strong thighs, the heel high off the ground, two broad toes. */
const eliteLeg = {
  thigh(k, a) { const L = limb([[-.35, -.1, .7, .8, .8], [.2, 0, .98, 1.1, 1.05], [a * .6, .1, .9, 1.0, .95], [a + .15, .05, .55, .62, .62]]); hide(k, L, { m: 'panel', n: 12 }); cover(k, L, { u: [q => .35 + .5 * Math.abs(q - .5), q => 2.95 - 1.1 * Math.abs(q - .45)], v: [-.55, 1.75], h: .2, m: 'main', bulge: .12 }); cover(k, L, { u: [q => .9 + .4 * Math.abs(q - .5), q => 2.45 - .9 * Math.abs(q - .5)], v: [.15, 1.05], h: .34, m: 'metal', b: .03 }); cover(k, L, { u: [q => 1.05 + .4 * Math.abs(q - .5), q => 2.2 - .8 * Math.abs(q - .5)], v: [.3, .9], h: .4, m: 'main', b: .03 }) },
  shin(k, b) { const L = limb([[-.2, .05, .52, .6, .52], [.35, 0, .72, .72, .82], [b * .7, 0, .56, .6, .66], [b + .15, 0, .42, .46, .46]]); hide(k, L, { m: 'panel', n: 11 }); cover(k, L, { u: [0, q => 1.4 - .9 * Math.abs(q - .5)], v: [-1.1, 1.1], h: .22, m: 'main', bulge: .1 }); cover(k, L, { u: [q => 1.2 + .5 * Math.abs(q - .5), 2.9], v: [-2.2, 2.2], h: .15, m: 'trim' }) },
  boot(k, h) {
    // from the high heel down to the toes, in rings of plate
    const F = form([[0, .25, -.45, .3, .35, .3], [0, -.1, -.15, .58, .5, .5], [0, -h * .55, .3, .66, .42, .5], [0, -h + .42, .95, .78, .36, .4], [0, -h + .34, 1.35, .66, .28, .32]]); hide(k, F, { m: 'panel', n: 12 }); for (const [a, b] of [[.35, 1.15], [1.2, 1.95], [2.0, 2.7], [2.75, 3.4]]) cover(k, F, { u: [a, b], v: [-1.6, 1.6], h: .16, m: 'main', tip: .05, na: 3 })
    k.mirror(() => { const T = blade(k, [[.38, -h + .42, .95, .32, .32, .38], [.46, -h + .46, 1.75, .38, .34, .42], [.42, -h + .22, 2.55, .24, .2, .2], [.36, -h + .06, 3.0, .03, .04]], { m: 'trim', cut: CUTS.bar }); return T }); k.mirror(() => blade(k, [[.5, -.05, -.4, .16, .2], [.62, .35, -.95, .13, .16], [.66, .95, -1.25, .02, .03]], { m: 'trim' }))
  },
}
/** An energy sword: two long blades of light from both ends of a grip. */
const sword = k => {
  k.lathe([[0, -.75], [.2, -.75], [.24, -.6], [.2, .6], [.2, .75], [0, .75]], { n: 10, m: 'metal' })
  for (const s of [1, -1]) {
    blade(k, [[0, s * .55, -.55, .22, .18], [0, s * 1.05, .05, .42, .22], [0, s * 1.02, 1.1, .46, .2], [0, s * .72, 2.9, .32, .15], [0, s * .42, 4.9, .14, .1], [0, s * .32, 5.8, .015, .02]], { m: 'glow', ref: [0, 1, 0] })
    blade(k, [[0, s * .95, .1, .12, .3], [0, s * .98, 1.1, .22, .28], [0, s * .7, 2.9, .13, .22], [0, s * .46, 4.4, .02, .1]], { m: 'accent', ref: [0, 1, 0] })
  }
}
// ---------------------------------------------------------------- Arbiter: a bent Elite in silver plate, his helmet a tall beak, a two-pronged sword of light in each hand
const arbiter = {
  ...eliteLeg,
  bones: { scale: .4, hip: [1.1, 4.95], a: 2.15, b: 1.85, h: 1.6, foot: [1.85, .5, -1.8], waist: 5.35, neck: 2.75, headZ: 1.45, look: .02, shoulder: [2.35, 2.75, .1], arm: [2.1, 2.1], chest: .12, bow: .3, stride: 5.4, lift: .8, toe: 2.6 },
  pelvis(k) { const S = form([[0, .7, 0, 1.05, .8, .8], [0, 0, 0, 1.25, .9, .95], [0, -.8, 0, .75, .7, .8]], [1, 0, 0]); hide(k, S, { m: 'panel', n: 14 }); cover(k, S, { u: [.35, 1.1], v: [-2.8, 2.8], h: .16, m: 'main', nb: 12 }); front(k, 0, .15, .95, () => k.plate(both([[.5, -.3], [.42, .8], [0, 1.4]]), .24, { m: 'trim', b: .08 }), .05) },
  torso(k) {
    const S = form([[0, 4.0, -.6, .6, .5, .5], [0, 3.4, -.3, 1.95, 1.05, 1.3], [0, 2.3, 0, 2.1, 1.35, 1.3], [0, 1.2, .05, 1.5, 1.05, .95], [0, .1, 0, 1.0, .8, .8]], [1, 0, 0]); hide(k, S, { m: 'panel', n: 18 })
    for (const s of [1, -1]) cover(k, S, { u: [q => .95 + .3 * q, 2.35], v: [s * .04, s * 1.35], h: .26, m: 'main', bulge: .12 })
    cover(k, S, { u: [.3, 2.6], v: [1.75, 2 * PI - 1.75], h: .28, m: 'main', nb: 12, bulge: .1 }); cover(k, S, { u: [2.42, 2.95], v: [-1.0, 1.0], h: .24, m: 'trim' }); cover(k, S, { u: [3.0, 3.5], v: [-.75, .75], h: .2, m: 'main' }); cover(k, S, { u: [3.55, 4], v: [-.55, .55], h: .18, m: 'trim' })
    for (const s of [1, -1]) { cover(k, S, { u: [1.5, 1.62], v: [s * .1, s * 1.2], h: .36, m: 'metal', b: .02, na: 1 }); cover(k, S, { u: [1.75, 2.2], v: [s * .3, s * 1.05], h: .4, m: 'trim', b: .04 }) }
    // the high collar around his neck
    k.mirror(() => blade(k, [[.45, 2.5, 1.75, .24, .12], [1.35, 3.1, 1.25, .5, .16], [1.75, 3.8, .1, .7, .18], [1.35, 4.2, -.95, .72, .18], [.2, 4.35, -1.45, .6, .16]], { m: 'main', ref: [0, 1, 0] }))
    k.at(0, 3.5, .55, () => { k.lathe([[1.0, -.9], [.95, 0], [.75, .9]], { n: 14, m: 'frame', soft: true }); for (const y of [-.3, .1, .5]) k.at(0, y, 0, () => k.lathe([[.95 - y * .16, -.14], [1.06 - y * .16, 0], [.95 - y * .16, .14]], { n: 14, m: 'panel' })) }, [.75, 0, 0])
  },
  head(k) {
    // the beak: one long shell from the peak behind his head down before his mouth
    ball(k, .8, { m: 'frame', n: 12 }); k.at(0, .15, .4, () => ball(k, .85, { m: 'frame', n: 12 }))
    const H = form([[0, 2.55, -1.15, .1, .1, .1], [0, 2.0, -.65, .52, .42, .4], [0, 1.25, .15, .92, .62, .6], [0, .55, .95, .86, .55, .5], [0, -.2, 1.5, .5, .36, .3], [0, -.85, 1.7, .06, .08, .08]]); hide(k, H, { m: 'main', n: 18, seg: 4 })
    cover(k, H, { u: [.25, 4.3], v: [p => -leafy(.4)(p), leafy(.4)], h: .13, m: 'trim', na: 9 }); for (const s of [1, -1]) cover(k, H, { u: [1.1, 3.6], v: [p => s * (.72 + .12 * Math.sin(PI * p)), p => s * (.84 + .12 * Math.sin(PI * p))], h: .1, m: 'metal', b: .02, nb: 1 })
    k.mirror(() => {
      // the ears of the helmet, the cheeks, a lit eye, and the jaws
      blade(k, [[.75, .7, -.2, .46, .14], [1.05, 1.5, -.75, .5, .13], [1.15, 2.35, -1.25, .03, .04]], { m: 'main', ref: [0, 0, 1] }); blade(k, [[.8, .5, .5, .42, .16], [.85, -.2, .75, .4, .15], [.7, -.95, .8, .06, .08]], { m: 'trim', ref: [0, 0, 1] })
      k.at(.6, .22, 1.18, () => k.box(.3, .15, .14, { m: 'glow', b: .03 }), [0, .7, .3]); taper(k, [[.5, -.35, 1.0, .22], [.66, -.75, 1.45, .2], [.42, -1.1, 1.85, .04]], { m: 'trim', n: 7 }); taper(k, [[.4, -.6, .7, .24], [.55, -1.15, 1.05, .2], [.34, -1.5, 1.4, .04]], { m: 'main', n: 7 })
    })
    k.at(0, -.45, 1.05, () => ball(k, .42, { m: 'rubber', n: 10 }))
  },
  pad(k, s) {
    const P = form([[-.1, .6, -.95, .5, .4, .4], [.15, .6, -.35, .95, .6, .55], [.15, .6, .4, .95, .6, .55], [-.1, .6, .95, .5, .4, .4]]); hide(k, P, { m: 'main', n: 14 })
    const L = limb([[-.3, 0, .8, .9, .9], [.5, 0, .95, 1.0, 1.0], [1.4, 0, .85, .92, .92]]); for (const [a, b] of [[.75, 1.35], [1.3, 1.95]]) cover(k, L, { u: [a, b], v: [.1, 3.0], h: .2, m: a < 1 ? 'trim' : 'main', tip: .08 })
    for (const z of [-.45, .45]) taper(k, [[.55, .9, z, .24], [1.05, 1.25, z * 1.3, .2], [1.15, 1.85, z * 1.6, .02]], { m: 'trim', n: 7 })
  },
  upper(k, a) { const L = limb([[-.1, 0, .6, .65, .65], [a * .5, 0, .68, .74, .74], [a, 0, .5, .55, .55]]); hide(k, L, { m: 'panel', n: 11 }); for (const [p, q] of [[.35, .85], [.8, 1.3], [1.25, 1.75]]) cover(k, L, { u: [p, q], v: [-2.5, .7], h: .22, m: p > 1 ? 'main' : 'trim', tip: .1 }) },
  fore(k, b) { const L = limb([[-.2, 0, .46, .5, .5], [.3, 0, .66, .7, .7], [b * .75, 0, .6, .64, .64], [b, 0, .42, .46, .46]]); hide(k, L, { m: 'panel', n: 11 }); for (const [a, c] of [[.5, 1.1], [1.05, 1.7], [1.65, 2.4], [2.35, 2.9]]) cover(k, L, { u: [a, c], v: [-2.7, .8], h: .22, m: 'main', tip: .1 }); blade(k, [[-.3, -.4, .55, .3, .14], [-.5, .1, .95, .28, .12], [-.6, .95, 1.15, .02, .03]], { m: 'trim', ref: [0, 0, 1] }) },
  hand: (k, o) => hand(k, { m: 'panel', back: 'main', k: .85 }),
}
models['hw1.arbiter.arbiter'] = { paint: { main: '#98a2b1', frame: '#1d2030', trim: '#d5dce6', panel: '#2b3350', metal: '#c09a48', rubber: '#c0392b', glow: '#6fdcff', accent: '#f0fdff', ink: '#0b0c12', glass: '#8fe6ff' }, build: (rig, u) => trooper(rig, u, arbiter, { right: { at: [-3.1, .2, 2.0], rot: [.42, -.3, -.5], draw: sword, grip: [0, 0, 0], mouth: [[0, 0, 5]], swing: .25 }, left: { at: [3.2, .5, 1.7], rot: [.3, .5, -.35], draw: sword, grip: [0, 0, 0], mouth: [[0, 0, 5]], swing: .25 } }) }

// ---------------------------------------------------------------- Brute Chieftain: a bent ape in red plate with ball shoulders, a crested helmet and a grey beard, and the gravity hammer in both hands
const chieftain = {
  bones: { scale: .42, hip: [1.3, 3.95], a: 1.8, b: 1.75, h: .95, foot: [2.0, 1.1, -1.2], waist: 4.35, neck: 3.05, headZ: 1.75, look: .02, shoulder: [2.95, 2.95, .1], arm: [2.35, 2.4], chest: .1, bow: .34, stride: 5.2, lift: .7 },
  thigh(k, a) { const L = limb([[-.35, -.1, .85, .9, .9], [.25, 0, 1.15, 1.2, 1.15], [a * .65, .05, 1.0, 1.05, 1.0], [a + .1, 0, .72, .78, .78]]); hide(k, L, { m: 'rubber', n: 12 }); cover(k, L, { u: [q => .3 + .3 * Math.abs(q - .5), q => 2.85 - .8 * Math.abs(q - .5)], v: [-.75, 1.7], h: .2, m: 'main', bulge: .12 }) },
  shin(k, b) { const L = limb([[-.3, 0, .62, .75, .62], [.3, 0, .98, 1.02, 1.0], [b * .7, 0, 1.0, 1.02, 1.05], [b + .15, 0, .86, .9, .9]]); hide(k, L, { m: 'rubber', n: 12 }); cover(k, L, { u: [.8, 2.9], v: [-1.5, 1.5], h: .2, m: 'main', bulge: .08 }); cover(k, L, { u: [.15, q => 1.5 - 1.0 * Math.abs(q - .5)], v: [-.85, .85], h: .38, m: 'trim', bulge: .1 }); cover(k, L, { u: [2.45, 2.85], v: [-1.2, 1.2], h: .3, m: 'trim', b: .04 }) },
  boot(k, h) {
    const p = both([[.75, -1.2], [1.05, -.6], [1.12, .7], [1.05, 1.5], [.5, 1.75]]); k.loft([{ y: -h, p }, { y: -h + .45, p }, { y: -.05, p: scaled(p, .82, .74, 0, -.12) }, { y: .3, p: scaled(p, .7, .56, 0, -.15), hi: true }], { m: 'rubber' })
    k.mirror(() => k.at(.52, -h + .32, 1.55, () => k.box(.82, .62, 1.2, { m: 'panel', b: .2 }))); k.at(0, -.22, .75, () => k.box(1.7, .3, 1.0, { m: 'main', b: .1 }), [.5, 0, 0])
  },
  pelvis(k) {
    const S = form([[0, .7, 0, 1.5, 1.05, 1.05], [0, 0, 0, 1.6, 1.1, 1.15], [0, -.9, 0, .95, .85, .9]], [1, 0, 0]); hide(k, S, { m: 'rubber', n: 14 }); cover(k, S, { u: [.2, .85], v: [-2.9, 2.9], h: .2, m: 'main', nb: 12 })
    // the long plate that hangs in front
    front(k, 0, .35, 1.35, () => { k.plate(both([[.82, -.3], [.95, 1.7], [.72, 3.0], [.28, 2.6], [0, 3.1]]), .2, { m: 'trim', b: .06 }); k.at(0, .16, 0, () => k.plate(both([[.6, -.1], [.68, 1.6], [.5, 2.5], [0, 2.3]]), .16, { m: 'main', b: .05 })); k.at(0, .3, 1.1, () => k.box(.22, .1, 1.6, { m: 'trim', b: .02 })) }, .02)
  },
  torso(k) {
    const S = form([[0, 4.2, -.7, .7, .6, .6], [0, 3.6, -.4, 2.3, 1.25, 1.5], [0, 2.4, .05, 2.6, 1.65, 1.5], [0, 1.2, .1, 2.0, 1.35, 1.2], [0, .2, 0, 1.45, 1.0, 1.0]], [1, 0, 0]); hide(k, S, { m: 'rubber', n: 18 })
    for (const s of [1, -1]) { cover(k, S, { u: [q => 1.0 + .2 * q, q => 2.5 - .15 * q], v: [s * .12, s * 1.4], h: .3, m: 'main', bulge: .16 }); cover(k, S, { u: [2.65, 3.3], v: [s * .3, s * 1.2], h: .22, m: 'main', bulge: .06 }) }
    cover(k, S, { u: [1.4, 3.4], v: [-.22, .22], h: .42, m: 'trim' }); cover(k, S, { u: [2.0, 2.5], v: [-.12, .12], h: .5, m: 'glow', b: .03 }); cover(k, S, { u: [3.4, 3.95], v: [-.8, .8], h: .2, m: 'main' })
    cover(k, S, { u: [.35, 3.2], v: [1.7, 2 * PI - 1.7], h: .3, m: 'main', nb: 12, bulge: .12 }); for (const s of [1, -1]) cover(k, S, { u: [.4, 2.9], v: [PI + s * .5 - .12, PI + s * .5 + .12], h: .44, m: 'trim', b: .04, nb: 2 })
    // the rim around his neck
    k.at(0, 3.35, .75, () => k.lathe([[1.45, -.3], [1.75, -.2], [1.75, .2], [1.45, .35], [1.2, .1]], { n: 18, m: 'main', hi: [2] }), [.75, 0, 0])
  },
  head(k) {
    k.at(0, .1, 0, () => {
      hide(k, form([[0, .3, -1.0, .7, .6, .7], [0, .5, -.2, 1.0, .85, 1.0], [0, .2, .7, .9, .75, .85], [0, -.25, 1.35, .6, .45, .5], [0, -.35, 1.75, .3, .25, .3]]), { m: 'panel', n: 14 })
      // the helmet: a bowl with a brow, cheeks down to the jaw, and a crest that points up and back
      const H = form([[0, .5, -1.15, .8, .7, .9], [0, .75, -.3, 1.14, .95, .9], [0, .7, .5, 1.05, .8, .6], [0, .45, 1.05, .72, .5, .3]]); cover(k, H, { u: [.05, 2.75], v: [-1.7, 1.7], h: .12, m: 'main', na: 8, nb: 10 }); cover(k, H, { u: [2.45, 2.98], v: [-1.35, 1.35], h: .26, m: 'trim', na: 1, nb: 8 })
      fin(k, [[1.35, .75], [1.0, 1.55], [.2, 2.15], [-.9, 2.35], [-2.0, 1.95], [-1.7, 1.1], [-1.2, .6]], .3, { m: 'trim', b: .06 }); fin(k, [[1.1, .7], [.85, 1.4], [.1, 1.92], [-.9, 2.1], [-1.75, 1.75], [-1.5, 1.0], [-1.2, .6]], .62, { m: 'main', b: .14 })
      k.mirror(() => { blade(k, [[1.05, .7, .1, .4, .14], [1.05, -.1, .6, .42, .14], [.75, -.8, 1.15, .2, .12]], { m: 'main', ref: [0, 0, 1] }); k.at(.42, .3, 1.3, () => k.box(.3, .16, .14, { m: 'glow', b: .03 }), [0, .3, -.2]); taper(k, [[.34, -.72, 1.45, .12], [.38, -.4, 1.62, .08], [.36, -.15, 1.62, .01]], { m: 'trim', n: 6 }) })
      k.at(0, -.55, 1.5, () => k.box(.8, .16, .4, { m: 'ink', b: .03 }))
      // the beard, in three locks
      for (const [x, l, w] of [[0, 2.5, .5], [.5, 1.8, .4], [-.5, 1.8, .4]]) taper(k, [[x, -.55, 1.0, w], [x * 1.15, -.9 - l * .4, 1.35, w * .9], [x * .9, -.8 - l, 1.1, .03]], { m: 'accent', n: 8 })
    })
  },
  pad(k) { k.at(.45, .15, 0, () => { dome(k, 1.6, 1.4, { m: 'main', n: 18 }); k.lathe([[1.5, -.5], [1.7, -.4], [1.74, .0], [1.56, .1]], { n: 18, m: 'trim', hi: [2] }); k.lathe([[1.5, -.48], [0, -.3]], { n: 18, m: 'frame' }); k.at(.72, 1.12, .1, () => k.plate(both([[0, -.72], [.17, -.17], [.6, 0], [.17, .17], [0, .72]]), .14, { m: 'trim', b: .03 }), [0, 0, -.55]) }, [.1, 0, -.42]) },
  upper(k, a) { hide(k, limb([[-.1, 0, .8, .85, .85], [a * .45, 0, .98, 1.02, 1.05], [a, 0, .72, .78, .78]]), { m: 'rubber', n: 11 }) },
  fore(k, b) { const L = limb([[-.25, 0, .65, .7, .7], [.35, 0, .95, 1.0, 1.0], [b * .75, 0, .85, .9, .9], [b, 0, .62, .66, .66]]); hide(k, L, { m: 'rubber', n: 11 }); cover(k, L, { u: [.5, 2.75], v: [-2.8, 1.0], h: .22, m: 'main', bulge: .08 }); cover(k, L, { u: [2.2, 2.7], v: [-2.7, .9], h: .34, m: 'trim', b: .05 }) },
  hand: (k, o) => hand(k, { m: 'rubber', back: 'main', k: 1.0 }),
}
/** The gravity hammer: a long shaft, a grey block with blue slits and three pistons, and a curved blade on its back. */
const hammer = k => {
  k.lathe([[0, -4.4], [.3, -4.4], [.3, 3.4], [0, 3.4]], { axis: 'z', n: 10, m: 'frame' }); for (const [z, l] of [[-3.0, 1.6], [2.2, 1.8]]) k.at(0, 0, z, () => k.lathe([[.3, -l / 2], [.4, -l / 2 + .1], [.4, l / 2 - .1], [.3, l / 2]], { axis: 'z', n: 10, m: 'trim' }))
  k.lathe([[0, -5.3], [.4, -5.3], [.62, -5.0], [.62, -4.4], [.4, -4.2]], { axis: 'z', n: 10, m: 'metal', hi: [1] })
  fin(k, [[3.2, .5], [3.0, -.9], [3.7, -1.6], [5.9, -1.75], [6.5, -1.1], [6.6, .5], [6.1, 1.05], [3.9, 1.05]], 1.9, { m: 'metal', b: .2 }); fin(k, [[2.7, .3], [2.7, -.4], [3.4, -.9], [3.4, .7]], 1.1, { m: 'frame' })
  k.mirror(() => { k.at(.98, .35, 5.1, () => { k.box(.12, .42, 2.0, { m: 'glow', b: .04 }) }); for (const z of [4.3, 5.0, 5.7]) k.at(.98, -.55, z, () => k.box(.12, .75, .2, { m: 'glow', b: .03 })); k.at(1.0, .8, 4.9, () => k.box(.2, .34, 2.7, { m: 'frame', b: .06 })) })
  for (const z of [3.9, 4.8, 5.7]) k.at(0, -1.6, z, () => { k.lathe([[0, -.62], [.34, -.62], [.46, -.5], [.46, .1]], { n: 12, m: 'frame', hi: [1] }) })
  // the blade
  blade(k, [[0, .7, 6.5, .1, .14], [0, 1.45, 5.7, .62, .2], [0, 1.7, 4.3, .72, .2], [0, 1.45, 2.9, .5, .16], [0, .9, 1.9, .03, .05]], { m: 'accent', ref: [0, 1, 0] })
}
models['hw1.brute-chieftain.brute-chieftain'] = { paint: { main: '#b4372a', frame: '#2a2a2e', trim: '#b7bbc2', panel: '#6d5a50', metal: '#83887f', rubber: '#26242a', glow: '#79d9ff', accent: '#d5d3cd', ink: '#0d0b0c', glass: '#7fd8ff' }, build: (rig, u) => trooper(rig, u, chieftain, { two: { at: [-1.1, -.3, 3.2], rot: [-.24, -1.85, .3], draw: hammer, grip: { at: [0, 0, 1.25], bar: [0, 0, 1], back: [-.2, 1, 0], pole: [-1, -.2, -.6] }, grip2: { at: [0, 0, -2.0], bar: [0, 0, 1], back: [.3, 1, 0], pole: [1, -.2, -.6] }, mouth: [[0, 0, 5.2]], swing: .12 } }) }

// ---------------------------------------------------------------- Prophet of Regret: an old priest in a green robe in a round floating throne, and behind his head a tall gold crown in two halves with teeth like a cogwheel
models['hw1.prophet-of-regret.prophet-of-regret'] = { paint: { main: '#8a69b8', frame: '#302e3a', trim: '#d6ab3e', panel: '#1f7a72', metal: '#90939a', rubber: '#c4a78c', glow: '#79ecff', accent: '#c6e9e0', ink: '#0e0c12', glass: '#4a1d16' }, build(rig) {
  const root = rig.node(afloat(rig, 3.35, .16, .9), [0, 0, 0], [0, 0, 0], .68)
  rig.add('body', root, k => {
    // the bowl, with a raised lip in front edged with gold
    const B = form([[0, 1.5, -.5, 2.2, 1.6, 2.3], [0, .7, -.1, 2.75, 2.6, 2.7], [0, -.5, 0, 2.8, 2.7, 2.8], [0, -1.7, -.2, 2.0, 1.9, 2.1], [0, -2.5, -.5, .9, .8, 1.0]], [1, 0, 0]); hide(k, B, { m: 'frame', n: 24 })
    cover(k, B, { u: [1.05, 2.95], v: [-PI + .02, PI - .02], h: .18, m: 'main', nb: 26, na: 7 }); cover(k, B, { u: [1.7, 1.86], v: [-PI + .02, PI - .02], h: .27, m: 'trim', nb: 26, na: 1, b: .04 })
    cover(k, B, { u: [q => .8 + .3 * Math.abs(q * 2 - 1), q => 2.65 - .35 * Math.abs(q * 2 - 1)], v: [-.8, .8], h: .42, m: 'trim', nb: 10 }); cover(k, B, { u: [q => .96 + .3 * Math.abs(q * 2 - 1), q => 2.45 - .35 * Math.abs(q * 2 - 1)], v: [-.68, .68], h: .54, m: 'main', nb: 10 }); for (const s of [1, -1]) cover(k, B, { u: [q => 1.4 + .5 * q, q => 1.58 + .5 * q], v: [s * .1, s * .5], h: .62, m: 'trim', b: .03, na: 1 })
    cover(k, B, { u: [.05, 1.0], v: [1.9, 2 * PI - 1.9], h: .3, m: 'main', nb: 14 }); hide(k, form([[0, 3.7, -1.35, .8, .3, .4, 2.4], [0, 2.9, -1.3, 1.6, .4, .9, 2.4], [0, 1.3, -1.0, 2.1, .5, 1.5, 2.4]], [1, 0, 0]), { m: 'main', n: 18 }); cover(k, B, { u: [3.0, 3.8], v: [-PI + .02, PI - .02], h: .1, m: 'metal', nb: 18 })
    // the arms of the throne: drums with a gold ring and a dark cap, and a claw that hangs from each
    k.mirror(() => k.at(2.55, 1.15, 0, () => {
      k.lathe([[0, -2.1], [.7, -2.0], [1.05, -1.4], [1.14, .6], [1.1, 1.5]], { axis: 'z', n: 18, m: 'main', soft: false }); k.lathe([[1.1, 1.3], [1.24, 1.4], [1.24, 1.75], [1.08, 1.85]], { axis: 'z', n: 18, m: 'trim', hi: [2] }); k.lathe([[1.05, 1.7], [1.0, 2.1], [.66, 2.4], [.6, 2.3], [0, 2.3]], { axis: 'z', n: 16, m: 'metal', hi: [1] })
      k.lathe([[.5, 2.25], [.4, 2.55], [0, 2.6]], { axis: 'z', n: 12, m: 'glow' }); blade(k, [[.25, .3, 2.45, .34, .2], [.3, -.5, 2.85, .4, .2], [.2, -1.6, 2.75, .28, .16], [0, -2.6, 2.3, .02, .04]], { m: 'metal' })
    }))
    // what hangs below: a jointed arm and a foot like a small boat
    k.tube([[0, -2.2, -.6], [.1, -3.0, -.5], [0, -3.9, .3]], .34, { m: 'frame' }); k.mirror(() => k.tube([[.5, -2.2, -.4], [.42, -3.1, .1], [.3, -3.9, .6]], .15, { m: 'metal' }))
    const F = form([[0, -3.9, -1.3, .3, .3, .3], [0, -4.1, -.6, .8, .5, .5], [0, -4.2, .7, .75, .4, .45], [0, -4.0, 1.9, .2, .15, .2]]); hide(k, F, { m: 'main', n: 14 }); cover(k, F, { u: [.9, 2.6], v: [-.3, .3], h: .1, m: 'trim' }); k.mirror(() => { k.at(1.2, -3.7, .4, () => { k.loft([{ y: 0, p: oval(.5, .8, 12) }, { y: .24, p: oval(.6, .9, 12), hi: true }], { m: 'main' }); k.at(-.3, -.25, 0, () => k.box(.9, .3, .4, { m: 'frame', b: .08 })) }) })
  })
  // the crown: two halves of gold behind the head, with teeth on the outside
  rig.add('gear', root, k => k.mirror(() => {
    const p = [[.2, 3.4], [.2, 9.4], [.66, 8.9], [.92, 7.7], [1.25, 7.5], [1.7, 7.95], [2.2, 7.3], [1.9, 6.7], [2.1, 6.3], [2.65, 6.45], [2.95, 5.7], [2.45, 5.3], [2.5, 4.9], [3.1, 4.75], [3.15, 3.8], [2.4, 3.3], [1.2, 3.2]].map(([x, y]) => [x, -y]), at = (z, fn) => front(k, 0, 0, z, fn)
    at(-1.7, () => k.plate(p, .42, { m: 'trim', b: .1, low: true })); for (const z of [-1.8, -1.24]) at(z, () => { for (const q of [[[.5, 4.6], [.5, 7.9], [.72, 7.2], [1.0, 6.9], [1.1, 5.2]], [[1.35, 5.2], [1.35, 6.8], [1.7, 6.6], [1.75, 6.0], [1.6, 5.3]], [[1.4, 4.0], [1.4, 4.8], [2.2, 4.7], [2.4, 4.1], [2.0, 3.8]]]) k.plate(q.map(([x, y]) => [x, -y]), .08, { m: 'glass', b: 0 }) })
    k.tube([[2.6, 3.6, -1.45], [3.3, 2.9, -1.3], [2.8, 2.3, -1.1], [2.0, 2.5, -1.2]], .24, { m: 'trim' })
  }))
  rig.add('gear', root, k => {
    // the robe: bent back, wide sleeves, the lap and the cloth that falls over the knees
    const T = form([[0, 4.3, -.55, .7, .6, .6], [0, 3.8, -.6, 1.6, .85, .8], [0, 2.7, -.3, 1.7, 1.05, .9], [0, 1.3, .1, 1.7, 1.2, 1.0]], [1, 0, 0]); hide(k, T, { m: 'panel', n: 18 })
    const L = form([[0, 1.5, -.3, 1.4, .8, .6, 2.6], [0, 1.75, .8, 1.45, .75, .6, 2.6], [0, 1.4, 1.75, 1.35, .7, .6, 2.6], [0, .4, 2.0, 1.2, .4, .6, 2.6]]); hide(k, L, { m: 'panel', n: 16 })
    cover(k, T, { u: [.4, 1.05], v: [-1.0, 1.0], h: .14, m: 'accent' }); cover(k, T, { u: [.95, 2.7], v: [-.22, .22], h: .12, m: 'accent' }); cover(k, L, { u: [.9, 2.7], v: [-.2, .2], h: .1, m: 'accent' }); for (const s of [1, -1]) cover(k, T, { u: [1.0, 2.2], v: [s * .75, s * .92], h: .1, m: 'accent', b: .03 })
    k.mirror(() => {
      const A = form([[.9, 3.8, -.6, .7, .55, .6], [2.0, 3.3, -.45, .75, .7, .7], [2.8, 2.75, .2, .7, .62, .75], [2.75, 2.6, 1.35, .82, .6, .95]], [0, 1, 0]); hide(k, A, { m: 'panel', n: 14 }); k.at(2.75, 2.45, 1.32, () => k.lathe([[.8, -.12], [.92, -.06], [.92, .14], [.74, .2]], { axis: 'z', n: 14, m: 'accent' }), [0, 0, 0], [.98, 1, 1])
      // old hands on the caps
      taper(k, [[2.72, 2.5, 1.2, .36], [2.66, 2.55, 1.9, .34], [2.6, 2.4, 2.3, .3]], { m: 'rubber', n: 9 }); for (const [x, l] of [[-.26, .9], [0, 1.05], [.26, .9]]) taper(k, [[2.6 + x * .6, 2.45, 2.1, .15], [2.6 + x, 2.3, 2.1 + l * .6, .14], [2.6 + x * 1.1, 1.75, 2.1 + l, .08]], { m: 'rubber', n: 6 })
    })
    // the long neck, the wrinkled face, and the gold helmet with a stone
    taper(k, [[0, 3.9, -.5, .62], [0, 4.5, .1, .55], [0, 5.0, .7, .5]], { m: 'rubber', n: 12 })
    k.at(0, 5.3, .8, () => {
      hide(k, form([[0, 1.0, -.2, .6, .5, .6], [0, .4, .2, .82, .66, .7], [0, -.35, .55, .7, .66, .5], [0, -1.0, .6, .5, .5, .3], [0, -1.35, .55, .2, .2, .2]], [1, 0, 0]), { m: 'rubber', n: 14 })
      k.mirror(() => { k.at(.36, -.08, .95, () => { k.box(.4, .3, .2, { m: 'ink', b: .05 }); k.at(0, 0, .08, () => k.box(.18, .16, .1, { m: 'glow', b: .03 })) }, [-.35, .42, -.2]); k.at(.36, .16, 1.02, () => k.box(.5, .16, .26, { m: 'rubber', b: .05 }), [-.35, .42, -.3]); taper(k, [[.55, -.5, .55, .1], [.6, -1.1, .6, .1], [.5, -1.5, .7, .02]], { m: 'rubber', n: 6 }) }); k.at(0, -.86, 1.06, () => k.box(.6, .1, .16, { m: 'ink', b: .02 }))
      k.at(0, .72, .1, () => { k.lathe([[1.02, -.1], [1.12, .06], [1.06, .3], [.86, .75], [.45, 1.05], [0, 1.12]], { n: 18, m: 'trim', hi: [0] }); k.at(0, .42, .98, () => { k.lathe([[.3, -.2], [.3, .08], [.2, .16], [0, .16]], { axis: 'z', n: 12, m: 'trim' }); k.lathe([[.18, .12], [0, .26]], { axis: 'z', n: 10, m: 'glow' }) }); k.mirror(() => k.at(1.02, .1, .35, () => hoop(k, .36, .13, .12, { n: 14, m: 'trim' }), [PI / 2, .9, 0])) })
    })
  })
  rig.main = rig.add('main', root, k => k.mirror(() => k.at(2.55, 1.15, 2.5, () => k.lathe([[.3, 0], [.26, .22], [0, .24]], { axis: 'z', n: 10, m: 'accent' }))))
  rig.main.mouth = [[2.55, 1.15, 2.9], [-2.55, 1.15, 2.9]]; rig.main.move = {}
  rig.sockets = {}
} }

const UNSC = { main: '#66803c', frame: '#34372f', trim: '#91a85c', panel: '#4d612e', metal: '#84877f', rubber: '#26261f', glow: '#fff2b8', accent: '#ffa02e', ink: '#0d0e0a', glass: '#e8c03a' }
/** A block with cut corners and a narrower top, standing on y. c: how much of the corners is cut, t: how wide the top is. */
export const block = (k, w, h, l, m = 'main', { c = .3, t = .84, y = 0 } = {}) => k.at(0, y, 0, () => k.loft([{ y: 0, p: rect(w * .94, l * .96, c) }, { y: h * .16, p: rect(w, l, c) }, { y: h * .74, p: rect(w, l, c) }, { y: h * .96, p: rect(w * t, l * (t + .06), c * .8) }, { y: h, p: rect(w * t - .12, l * (t + .06) - .12, c * .8), hi: true }], { m }))

// ---------------------------------------------------------------- Cyclops: a headless green frame with its driver in an open window between huge shoulders, long arms with claws, and a ram on the left one
const cyclops = {
  bones: { scale: .62, hip: [1.45, 4.1], a: 1.8, b: 1.75, h: 1.0, foot: [1.95, .9, -.9], waist: 4.6, neck: 3, shoulder: [3.5, 2.95, -.1], arm: [2.3, 2.5], chest: .06, bow: .16, stride: 5, lift: .7 },
  thigh(k, a) {
    k.lathe([[0, -.7], [.8, -.7], [.9, -.55], [.9, .55], [.8, .7], [0, .7]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); k.at(.1, -a - .3, .1, () => block(k, 1.9, a + .7, 2.1, 'main', { c: .4, t: .86 }))
    front(k, .1, -.05, 1.12, () => { k.plate(rect(1.15, 1.2, .16), .24, { m: 'trim', b: .07 }) }, -.02); k.at(1.06, -.7, .1, () => fin(k, [[-.6, -.6], [.6, -.6], [.7, .5], [-.7, .5]], .2, { m: 'panel' }))
  },
  shin(k, b) {
    k.lathe([[0, -.7], [.62, -.7], [.7, -.58], [.7, .58], [.62, .7], [0, .7]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] })
    const p = both([[.6, 1.0], [.95, .6], [1.0, -.8], [.7, -1.2]]); k.loft([{ y: -b - .35, p: scaled(p, 1.42, 1.4) }, { y: -b * .75, p: scaled(p, 1.3, 1.25) }, { y: -.35, p: scaled(p, .98, 1.0) }, { y: .1, p: scaled(p, .74, .8), hi: true }], { m: 'main' })
    front(k, 0, .3, 1.02, () => k.plate(both([[.55, -.3], [.75, .4], [.5, 1.1], [0, 1.3]]), .32, { m: 'trim', b: .1 }), -.14); k.mirror(() => k.at(1.2, -b * .8, -.2, () => k.box(.2, .8, 1.1, { m: 'panel', b: .06 }), [0, 0, .14]))
  },
  boot(k, h) {
    const p = both([[.8, -1.3], [1.15, -.7], [1.2, 1.0], [.85, 2.4], [.5, 2.6]]); k.loft([{ y: -h, p }, { y: -h + .42, p }, { y: -h + .85, p: scaled(p, .84, .84, 0, 0) }, { y: .1, p: scaled(p, .7, .56, 0, -.3), hi: true }], { m: 'main' }); k.at(0, -.18, .95, () => k.box(1.05, .3, 1.3, { m: 'metal', b: .1 }), [.42, 0, 0])
  },
  pelvis(k) {
    block(k, 2.6, 1.3, 2.0, 'frame', { c: .4, y: -.7 }); front(k, 0, .7, 1.15, () => k.plate(both([[.95, -.5], [1.05, .3], [.6, 1.1], [.45, 2.1], [0, 2.3]]), .4, { m: 'metal', b: .12 }), .06); k.mirror(() => k.at(.95, -.55, 1.15, () => { k.box(.5, 1.2, .5, { m: 'trim', b: .12 }); k.at(0, -.4, .27, () => k.box(.24, .2, .06, { m: 'accent', b: .01 })) }, [.1, 0, .15]))
  },
  torso(k) {
    // a wedge, wide above and narrow below
    const R = [[.45, [1.1, 1.3], [1.4, .5], [1.4, -1.2], [1.0, -1.5]], [1.3, [1.5, 2.5], [2.5, 1.4], [2.7, -1.5], [1.7, -2.1]], [2.7, [1.6, 2.6], [3.2, 1.7], [3.4, -1.7], [2.0, -2.5]], [4.15, [1.45, 1.35], [3.0, 1.1], [3.1, -1.6], [1.9, -2.3]], [4.45, [1.3, 1.1], [2.7, .9], [2.8, -1.4], [1.7, -2.0]]]
    k.loft(R.map(([y, ...h], i) => ({ y, p: both(h), hi: i === 4 })), { m: 'main' })
    // the plates of the shoulders, with a slot, and long cheeks down to the belly
    k.mirror(() => {
      k.at(2.15, 4.4, -.2, () => { block(k, 1.75, .42, 2.6, 'main', { c: .3, t: .88 }); k.at(.1, .42, .5, () => k.box(.62, .1, .7, { m: 'ink', b: .02 })); k.at(.1, .42, -.6, () => k.box(.9, .12, .8, { m: 'panel', b: .04 })) }, [.12, 0, -.06])
      blade(k, [[2.55, 3.95, 1.35, .5, .16], [2.5, 3.0, 2.12, .72, .2], [2.0, 1.9, 2.3, .62, .2], [1.05, .75, 1.6, .3, .16]], { m: 'trim', cut: CUTS.bar, ref: [.92, 0, -.4], flat: true, seg: 1 })
      k.at(3.15, 1.1, -.3, () => k.lathe([[.6, -.2], [.78, 0], [.7, .4], [0, .45]], { axis: 'x', n: 14, m: 'metal' }))
    })
    // the window: a dark hole, the driver in it, and a frame of bars
    const at = (u, d) => { const a = [0, 2.0, 2.62], b = [0, 4.35, 1.3]; return [0, lerp(a[1], b[1], u) + d * .49, lerp(a[2], b[2], u) + d * .87] }
    k.at(...at(.5, -.12), () => k.plate(both([[.78, -1.32], [1.35, -.7], [1.42, 1.1], [1.1, 1.36]]).map(([x, z]) => [x, -z]), .2, { m: 'ink', b: 0 }), [PI / 2 - .515, 0, 0])
    k.at(0, 3.3, 2.0, () => { k.at(0, -.62, 0, () => { const T = form([[-.95, -.1, 0, .3, .3, .3], [0, .15, .05, .5, .42, .4], [.95, -.1, 0, .3, .3, .3]], [0, 0, 1]); hide(k, T, { m: 'trim', n: 10 }) }); k.at(0, .1, .08, () => { ball(k, .55, { m: 'main', n: 14 }); k.at(0, -.05, .34, () => k.box(.78, .36, .4, { m: 'accent', b: .1 })); k.at(0, .3, .3, () => k.box(.86, .16, .55, { m: 'trim', b: .05 })) }) }, [-.12, 0, 0], 1.25)
    const bar = (a, b, w = .17) => k.tube([a, b], w, { m: 'main', n: 5 }), P = (x, u, d = .5) => [x, ...at(u, d).slice(1)]
    k.mirror(() => { bar(P(1.4, .98), P(1.36, .2)); bar(P(1.36, .2), P(.75, -.08)) }); bar(P(-1.4, .98), P(1.4, .98)); bar(P(-.78, -.08), P(.78, -.08)); bar(P(-1.36, .24, .9), P(1.36, .24, .9), .13)
    k.at(...at(-.02, .2), () => k.box(1.2, .2, .3, { m: 'glow', b: .05 }), [-.5, 0, 0])
  },
  back(k) { k.at(0, 2.9, -2.4, () => { block(k, 3.0, 2.2, 1.3, 'frame', { c: .3, y: -1.1 }); k.mirror(() => k.at(.95, .1, -.6, () => k.lathe([[0, -1.1], [.5, -1.1], [.6, -.95], [.6, 1.2], [.45, 1.35], [.4, 1.2], [0, 1.2]], { n: 12, m: 'metal', hi: [1, 3] }))) }) },
  pad(k) { k.lathe([[0, -.5], [1.0, -.5], [1.15, -.3], [1.15, .55], [1.0, .75], [.5, .8], [0, .8]], { axis: 'x', n: 16, m: 'metal', hi: [3] }); k.at(.75, .5, 0, () => { block(k, 1.2, 1.0, 2.0, 'main', { c: .35, t: .78 }) }, [0, 0, -.35]) },
  upper(k, a) { k.lathe([[.55, 0], [.62, -.4], [.6, -a]], { n: 10, m: 'frame' }); k.at(-.1, -a + .15, 0, () => block(k, 1.45, a - .7, 1.55, 'main', { c: .34, t: .86 })) },
  fore(k, b) { k.lathe([[0, -.8], [.72, -.8], [.82, -.66], [.82, .66], [.72, .8], [0, .8]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }); k.at(0, -b + .1, .1, () => { k.loft([{ y: 0, p: rect(1.3, 1.5, .34) }, { y: b * .5, p: rect(1.95, 2.2, .5) }, { y: b * .95, p: rect(1.7, 1.9, .45) }, { y: b * 1.08, p: rect(1.4, 1.5, .4), hi: true }], { m: 'main' }) }); k.at(0, -b * .5, 1.16, () => k.box(1.0, 1.3, .2, { m: 'panel', b: .06 })) },
  fist: k => claw(k),
}
/** A claw that reaches along +Z: a green back, two fingers and a thumb. */
export const claw = k => {
  k.at(0, 0, .15, () => k.box(1.25, 1.35, 1.0, { m: 'metal', b: .16 })); k.at(.62, 0, .5, () => fin(k, [[-.7, -.8], [.9, -.9], [1.3, -.4], [1.3, .4], [.9, .9], [-.7, .8]], .5, { m: 'main', b: .12 }))
  for (const y of [-.42, .42]) blade(k, [[.45, y, .7, .3, .24], [.7, y, 1.5, .3, .26], [.35, y, 2.2, .28, .22], [-.3, y, 2.3, .16, .12]], { m: 'metal', ref: [0, 1, 0], cut: CUTS.bar, seg: 3 }); blade(k, [[-.55, 0, .6, .34, .24], [-.95, 0, 1.2, .34, .26], [-.8, 0, 1.9, .18, .14]], { m: 'metal', ref: [0, 1, 0], cut: CUTS.bar, seg: 3 })
}
/** The left hand with its ram: a thick bright piston in a long sleeve. */
const ram = k => { claw(k); k.at(1.45, .1, -1.6, () => { k.at(0, 0, .2, () => k.box(1.2, 1.9, 3.6, { m: 'main', b: .26 })); k.at(.62, 0, .2, () => k.box(.12, 1.1, 2.4, { m: 'panel', b: .04 })); k.lathe([[.62, 1.9], [.7, 2.0], [.7, 2.4], [.5, 2.5]], { axis: 'z', n: 12, m: 'metal' }); k.lathe([[.42, 2.3], [.42, 3.7]], { axis: 'z', n: 12, m: 'glow' }); k.at(0, 0, 3.9, () => k.loft([{ y: -.55, p: rect(1.2, .7, .12) }, { y: .55, p: rect(1.2, .7, .12) }], { m: 'metal' })) }) }
models['hw1.forge.cyclops'] = { paint: { ...UNSC, glow: '#d9ecf5' }, build: (rig, u) => trooper(rig, u, cyclops, { right: { at: [-4.1, -.5, 1.9], rot: [PI / 2 - .55, .1, -.1], swing: .3 }, left: { at: [4.1, -.1, 2.1], rot: [PI / 2 - .75, -.1, .1], draw: ram, grip: { at: [0, 0, -.4], bare: true, bar: [0, 1, 0] }, mouth: [[0, 0, 2.4]], swing: .3 } }) }

// ---------------------------------------------------------------- Elephant: a rolling barracks on four armoured track pods: a low cab with yellow glass, an open pit, a tall rounded troop bay behind it, and a long gun on the right front pod
models['hw1.cutter.elephant'] = { paint: { ...UNSC, main: '#5f7341', trim: '#8a9b62', panel: '#465431' }, build(rig) {
  const pods = [[3.95, 3.7, 5.5], [3.85, -4.0, 5.6]]
  for (const [half, z, l] of pods) tracks(rig, { half, z, l, w: 1.7, n: 4, r: .56, front: [.5, .56], back: [.5, .56], rollers: 0, pad: .56 })
  rig.add('body', null, k => {
    k.mirror(() => {
      // the front pods: high, with a long slope in front. The rear ones: lower, with a hump and a flap
      k.at(3.95, 0, 3.7, () => { fin(k, [[3.35, .55], [3.2, 1.35], [1.1, 4.0], [-2.5, 4.0], [-2.75, 3.4], [-2.75, 1.7], [-2.0, 1.15], [2.2, 1.1]], 2.3, { m: 'main', b: .18 }); fin(k, [[3.6, .55], [3.45, 1.5], [1.2, 4.3], [.8, 4.3], [.8, 3.9], [2.9, 1.2], [3.0, .55]], 1.7, { m: 'panel', b: .1 }); k.at(0, 4.0, -1.3, () => k.plate(rect(1.7, 2.1, .2), .2, { m: 'trim', b: .06 })) })
      k.at(5.12, 0, 3.7, () => { fin(k, [[1.7, 1.7], [.6, 3.4], [-1.9, 3.4], [-1.9, 2.6], [-.6, 1.7]], .22, { m: 'trim', b: .06 }); k.one(() => { for (const y of [1.9, 2.4, 2.9]) k.at(.12, y, -.1, () => k.box(.1, .14, .7, { m: 'ink', b: 0 })) }); k.at(.05, 1.35, 2.5, () => k.lathe([[.36, 0], [.36, .16], [.2, .24], [0, .24]], { axis: 'x', n: 10, m: 'metal' })) })
      k.at(3.85, 0, -4.0, () => { fin(k, [[2.8, 1.2], [2.7, 2.1], [1.4, 2.8], [.6, 3.5], [-1.5, 3.5], [-1.9, 2.9], [-3.0, 2.7], [-3.1, 1.6], [-2.6, 1.1]], 2.4, { m: 'main', b: .18 }); k.at(1.0, 2.85, -.45, () => k.box(.62, .9, 1.4, { m: 'trim', b: .12 })); k.at(1.34, 2.85, -.45, () => k.one(() => { for (const z of [-.4, 0, .4]) k.at(0, 0, z, () => k.box(.06, .6, .16, { m: 'ink', b: 0 })) })) })
      k.at(4.1, 3.5, -6.1, () => { k.plate([[-1.2, -1.0], [1.3, -1.2], [1.5, 1.1], [-1.2, 1.2]], .34, { m: 'main', b: .1 }); k.one(() => { for (const x of [-.7, 0, .7]) k.at(x, .34, 0, () => k.box(.2, .08, 1.6, { m: 'panel', b: .02 })) }) }, [-.1, 0, -.12])
      // the axles
      for (const z of [3.2, -4.0]) k.at(2.4, 1.9, z, () => k.box(1.4, 1.1, 2.6, { m: 'frame', b: .2 }))
    })
    // the hull between the pods, and the cab in front of it
    hull(k, [sec(-7.4, [1.9, 3.0], [2.4, 2.6, 1.5], [1.9, 1.1]), sec(1.5, [2.0, 3.2], [2.5, 2.8, 1.5], [1.9, 1.0]), sec(4.6, [2.0, 3.2], [2.4, 2.8, 1.5], [1.8, 1.0])], { m: 'frame' })
    hull(k, [sec(2.6, [1.9, 5.0], [2.55, 4.3, 2.3], [2.0, 1.4]), sec(5.4, [1.9, 5.0], [2.55, 4.3, 2.3], [2.0, 1.4]), sec(7.2, [1.5, 3.7], [2.2, 3.3, 2.2], [1.6, 1.4]), sec(8.0, [1.1, 3.0], [1.6, 2.8, 2.1], [1.2, 1.6])], { m: 'main' })
    // the yellow glass in a dark frame, the roof plate over it, lamps, and hooks below
    canopy(k, [[5.3, 2.2, 1.7, 3.35], [6.5, 2.1, 1.25, 3.2], [7.7, 1.72, .7, 2.9], [8.15, 1.3, .3, 2.75]], [5.4, 6.7, 7.7], { rib: 'frame' }); fin(k, [[8.3, 2.7], [7.6, 3.75], [6.2, 4.65], [5.2, 5.2], [5.2, 4.9], [7.4, 3.5], [8.05, 2.6]], .26, { m: 'frame' })
    k.at(0, 5.0, 4.2, () => { k.plate(both([[2.2, -1.7], [2.35, .6], [1.5, 1.9]]), .26, { m: 'main', b: .1 }); k.at(0, .26, -.3, () => k.grille(2.4, 1.6, 5)); k.mirror(() => k.at(1.6, .3, 1.0, () => { k.box(.8, .5, .8, { m: 'main', b: .12 }); k.at(0, .02, .42, () => k.box(.5, .3, .1, { m: 'glow', b: .03 })) })) })
    k.mirror(() => { slab(k, 1.35, [[9.0, 1.2], [8.8, 1.7], [7.2, 2.0], [7.0, 1.3], [8.6, .95]], .5, 'metal'); k.at(2.52, 3.0, 5.0, () => k.box(.16, .7, 2.6, { m: 'trim', b: .05 })) })
    // the pit: benches and a dark floor
    k.at(0, 3.2, 1.2, () => { k.box(4.6, .3, 3.2, { m: 'panel', b: .06 }); k.mirror(() => { k.at(1.6, .7, -.2, () => k.box(.9, 1.1, 1.4, { m: 'metal', b: .14 })); k.at(1.8, 1.4, -1.0, () => k.box(.9, 1.6, .4, { m: 'frame', b: .1 }), [-.2, 0, 0]) }) })
    // the troop bay: a tall round-shouldered box with ribs at its ends, windows and a grille on the roof
    const S = z => both([[2.35, 7.7], [3.35, 6.5], [3.75, 4.9], [3.75, 3.0], [3.1, 2.5]]).map(([x, y]) => [x, y, z]), grow = (r, d) => r.map(([x, y, z]) => [x + Math.sign(x) * d, y + (y > 5 ? d : -d), z])
    skin(k, [S(-7.4), S(-.5)], { m: 'main', hi: [0, 8] }); for (const [a, b] of [[-7.8, -6.9], [-1.0, -.1]]) skin(k, [grow(S(a), .08), grow(S(a + .15), .26), grow(S(b - .15), .26), grow(S(b), .08)], { m: 'trim', hi: i => i === 0 || i === 2, by: [0, 0, 1] })
    k.at(0, 0, .02, () => { const D = both([[1.9, 7.2], [2.8, 6.2], [3.1, 4.9], [3.1, 3.2]]).map(([x, y]) => [x, y, 0]); skin(k, [D, D.map(([x, y]) => [x, y, .08])], { m: 'ink' }); for (const x of [-1.6, -.8, 0, .8, 1.6]) k.at(x, 5.3, .14, () => k.box(.42, 3.4, .16, { m: 'frame', b: .05 })) })
    k.at(0, 7.62, -4.4, () => { k.plate(rect(3.6, 4.4, .3), .24, { m: 'panel', b: .08 }); k.at(0, .24, 0, () => k.grille(2.9, 3.6, 8)) })
    k.mirror(() => {
      for (const z of [-5.7, -3.9, -2.1]) { k.at(3.55, 5.72, z, () => { k.box(.2, 1.15, 1.35, { m: 'frame', b: .06 }); k.at(.08, 0, 0, () => k.box(.12, .8, 1.0, { m: 'ink', b: .03 })) }, [0, 0, .25]); k.at(2.95, 7.05, z, () => k.box(.4, 1.1, .5, { m: 'trim', b: .08 }), [0, 0, .69]) }
      k.at(3.78, 3.9, -3.9, () => k.box(.14, .8, 4.6, { m: 'trim', b: .05 })); for (const z of [-3.0, -1.9]) k.at(3.8, 2.95, z, () => k.box(.2, .26, .7, { m: 'glow', b: .04 }))
      // a small gun at each side of the back
      k.at(4.3, 3.95, -6.0, () => { k.lathe([[.62, -.1], [.62, .2], [.4, .4], [0, .4]], { n: 12, m: 'frame' }); k.at(0, .75, 0, () => k.box(.75, .7, 1.2, { m: 'metal', b: .12 })); k.at(0, .8, .6, () => k.rod(.17, 1.4, { m: 'frame' })) })
    })
    k.at(0, 4.6, -7.75, () => k.box(4.4, 3.4, .3, { m: 'panel', b: .1 }))
    // the foot of the gun
    k.at(-3.6, 4.0, 2.6, () => { block(k, 2.2, .8, 2.4, 'panel', { c: .3, t: .8 }) })
  })
  const tur = rig.node(null, [-3.6, 4.75, 2.6])
  rig.add('turret', tur, k => { k.lathe([[.85, 0], [.85, .3], [.6, .5], [.6, .8], [0, .8]], { n: 14, m: 'frame', hi: [1] }); k.at(0, .7, 0, () => k.loft([{ y: 0, p: rect(1.0, 1.0, .2) }, { y: .7, p: rect(1.5, 1.8, .3) }, { y: 1.0, p: rect(1.5, 1.8, .3) }], { m: 'main' })) })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, 2, 0], () => k.at(0, 2.15, 0, () => {
    k.at(0, 0, -.2, () => k.box(1.45, 1.25, 3.2, { m: 'main', b: .2 })); k.at(0, .66, -.3, () => k.box(.8, .24, 2.2, { m: 'trim', b: .07 })); k.mirror(() => k.at(.74, .05, .1, () => k.box(.12, .6, 1.5, { m: 'glass', b: .04 }))); k.at(0, 0, 1.5, () => k.box(1.0, .9, .6, { m: 'metal', b: .12 }))
    k.at(0, 0, 1.7, () => k.rod(.36, 3.4, { m: 'frame', n: 10 })); k.at(0, 0, 5.3, () => { k.box(1.0, 1.0, 1.0, { m: 'trim', b: .2 }); k.at(0, 0, .45, () => k.lathe([[.3, 0], [.3, .12], [0, .12]], { axis: 'z', n: 10, m: 'ink' })) })
  })))
  rig.main = { ...gun, mouth: [[0, 2.15, 5.9]] }
  rig.sockets = {}
  return { tur }
} }
/** A standing plate at x. */
export function slab(k, x, p, th, m) { k.at(x, 0, 0, () => fin(k, p, th, { m, b: .1 })) }
