// Units of Iron Harvest: riveted machines of the 1920s that walk on rods and wheels, with lamps, stacks and boilers, and the people who fight beside them.
import { rect, both, scaled } from '../shape.js'
import { sec, hull, skin, ball, dome, cross, sub, unit, mean } from '../forms.js'
import { walk, wheels, trooper, hand, fist as shut } from '../frames.js'
import { form, hide, cover, limb, taper } from '../beasts.js'
import { front, outer, slice, pile, stack, disc, legs } from './mechwarrior.js'

export const models = {}
const PI = Math.PI
/** An outline with eight sides: w wide, l long, c cut off at the corners. */
const oct = (w, l, c) => rect(w, l, c)
/** A plate on side j of a loft, between its rings [y, outline]. u: from, to along the side, v: from, to upwards. */
const onSide = (k, [y0, P], [y1, Q], j, [a, b], [c, d], m = 'glass', h = .1) => {
  const n = P.length, L = (r, y, t) => { const A = r[j], B = r[(j + 1) % n]; return [A[0] + (B[0] - A[0]) * t, y, A[1] + (B[1] - A[1]) * t] }, at = (t, v) => { const A = L(P, y0, t), B = L(Q, y1, t); return A.map((x, i) => x + (B[i] - x) * v) }
  const q = [at(a, c), at(b, c), at(b, d), at(a, d)], N = unit(cross(sub(q[1], q[0]), sub(q[3], q[0]))), mid = mean(P), o = mean(q), s = N[0] * (o[0] - mid[0]) + N[2] * (o[2] - mid[1]) < 0 ? -1 : 1, off = e => q.map(p => p.map((x, i) => x + N[i] * s * e))
  skin(k, [off(-.12), off(h)], { m, hi: [] })
}
/** Rivets in a row from A to B, n of them, each a small knob. */
const rivets = (k, A, B, n, r = .13, m = 'metal') => k.one(() => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; k.at(...A.map((x, q) => x + (B[q] - x) * t), () => ball(k, r, { m, n: 6, rings: 4 })) } })
/** A lamp that shines along +Z. */
const lamp = (k, x, y, z, r, m = 'trim') => k.at(x, y, z, () => { k.lathe([[0, -r * .9], [r * .6, -r * .8], [r, -r * .1], [r * 1.14, 0], [r * 1.14, r * .24], [r * .9, r * .3]], { axis: 'z', n: 14, m, hi: [3, 4] }); k.lathe([[r * .92, r * .2], [r * .5, r * .42], [0, r * .46]], { axis: 'z', n: 14, m: 'glow' }) })
/** A stove pipe with a collar. */
const stack2 = (k, x, y, z, r, h, rot = [0, 0, 0], m = 'frame') => k.at(x, y, z, () => { k.lathe([[r * 1.3, 0], [r * 1.3, .2], [r, .3], [r, h - .5], [r * 1.35, h - .4], [r * 1.35, h], [r * .8, h], [r * .7, h - .3], [0, h - .3]], { n: 10, m, hi: [5] }) }, rot)
/** A bar from A to B, w thick. */
const bar = (k, A, B, r, m = 'frame', n = 8) => k.tube([A, B], r, { m, n })
/** A lattice between two bars that run from A to B, h apart in y at the start and e at the end. */
const truss = (k, A, B, h, e, n, r = .13, m = 'frame') => { const at = (t, s) => A.map((x, i) => x + (B[i] - x) * t + (i === 1 ? s * (h + (e - h) * t) / 2 : 0)); bar(k, at(0, 1), at(1, 1), r, m); bar(k, at(0, -1), at(1, -1), r, m); k.one(() => { for (let i = 0; i < n; i++) bar(k, at(i / n, i % 2 ? 1 : -1), at((i + 1) / n, i % 2 ? -1 : 1), r * .7, m, 6) }) }
/** A coil spring along Y. */
const spring = (k, r, a, b, n = 6, m = 'metal') => k.one(() => { for (let i = 0; i < n; i++) k.at(0, a + (b - a) * (i + .5) / n, 0, () => k.lathe([[r * .8, -.07], [r, 0], [r * .8, .07]], { n: 10, m })) })

// ---------------------------------------------------------------- Mocny: a cabin of tall windows at one side, a gun longer than the whole machine at the other, on two front legs like coffins and two of bare rods behind
models['iron-harvest.polania.mocny'] = { paint: { main: '#4f6147', frame: '#33302d', trim: '#8a7760', panel: '#66543f', metal: '#7f7b74', rubber: '#2a2724', glow: '#ffd98a', accent: '#a83a30', ink: '#0d0c0b', glass: '#c9dfe2' }, build(rig) {
  const shell = {
    hip(k) { k.lathe([[0, -.8], [.75, -.8], [.85, -.68], [.85, .68], [.75, .8], [0, .8]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }) },
    thigh(k, a) { k.mirror(() => { bar(k, [.5, .2, .1], [.5, -a, .1], .24, 'panel'); bar(k, [.3, 0, -.4], [.3, -a, -.5], .15, 'metal') }); k.at(0, -a * .55, .25, () => { spring(k, .34, -.8, .8, 6); k.lathe([[.16, -1.2], [.16, 1.2]], { n: 8, m: 'frame' }) }); k.at(0, -a * .5, 0, () => k.box(1.3, .4, .9, { m: 'frame', b: .1 })) },
    knee(k) { disc(k, .72, .95, 'panel') },
    shin(k, b) {
      // a long shell that ends in a point, straps and a wedge on its face, a ribbed plate standing up behind the knee
      pile(k, [[-b - .1, .8, .9], [-.2, .9, 1.0]], { m: 'frame' })
      pile(k, [[-b + .3, 1.3, 1.2, .2], [-b * .62, 2.2, 1.8, .2], [.5, 2.8, 2.2, .2], [.95, 2.8, 2.2, .2], [1.12, 2.5, 1.9, .2, true]], { c: .26 })
      front(k, 0, -b * .55, 1.18, () => k.plate([[0, -1.35], [.9, 1.15], [-.9, 1.15]], .26, { m: 'trim', b: .08 }), .12)
      for (const x of [-.85, .85]) front(k, x, -.35, 1.28, () => { k.plate(rect(.3, 1.8, .06), .16, { m: 'panel', b: .05 }); k.one(() => { for (const z of [-.5, 0, .5]) k.at(0, .16, z, () => k.box(.38, .14, .2, { m: 'metal', b: .04 })) }) })
      k.at(0, 1.05, -.1, () => { front(k, 0, 0, 0, () => k.plate(both([[.72, .3], [.72, -.9], [.4, -1.35]]), .34, { m: 'panel', b: .1 }), -.12); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, .15 + i * .36, .4, () => k.box(1.0, .16, .14, { m: 'frame', b: .04 })) }) })
      k.mirror(() => rivets(k, [1.4, .6, -.3], [1.08, -b * .62, -.2], 5, .1))
    },
    foot(k, h) {
      k.lathe([[0, -.8], [.5, -.8], [.58, -.7], [.58, .7], [.5, .8], [0, .8]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] })
      k.at(0, -h, 0, () => { pile(k, [[0, 1.9, 2.1], [.4, 1.9, 2.1], [.75, 1.2, 1.4], [1.0, .9, 1.0]], { m: 'frame' }); for (const x of [-.52, .52]) k.at(x, 0, 1.5, () => slice(k, [[-.7, .02], [1.0, 0], [1.0, .42], [.4, .82], [-.7, .9]], .92, { m: 'panel' })); k.at(0, 0, -1.2, () => k.box(1.5, .7, .9, { m: 'panel', b: .12, foot: true })) })
    },
  }
  const rods = {
    hip: shell.hip,
    thigh(k, a) { k.mirror(() => k.at(.42, 0, 0, () => slice(k, [[-.35, .3], [.45, .3], [.55, -a * .5], [.35, -a - .2], [-.3, -a - .2], [-.45, -a * .5]], .3, { m: 'panel', b: .07 }))); k.at(0, -a * .5, 0, () => k.lathe([[.3, -.9], [.3, .9]], { n: 8, m: 'metal' })) },
    knee(k) { k.lathe([[0, -.62], [.98, -.62], [1.08, -.5], [1.08, .5], [.98, .62], [.74, .62], [.74, .5], [.3, .5], [.3, .74], [0, .74]], { axis: 'x', n: 18, m: 'frame', hi: [1, 3] }) },
    shin(k, b) { k.mirror(() => { k.at(.48, 0, 0, () => slice(k, [[-.3, .1], [.3, .1], [.4, -b + .4], [-.4, -b + .4]], .28, { m: 'panel', b: .06 })) }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, -.9 - i * (b - 1.6) / 4, 0, () => k.box(.8, .22, .5, { m: 'metal', b: .05 })) }); pile(k, [[-b, 1.3, 1.1], [-b + .9, 1.3, 1.1], [-b + 1.05, 1.1, .9, 0, true]], { m: 'frame' }) },
    foot(k, h) { k.at(0, -h, 0, () => { pile(k, [[0, 1.8, 2.6], [.35, 1.8, 2.6], [.6, 1.4, 2.0], [1.0, .9, 1.1]], { m: 'panel' }); k.mirror(() => k.at(.55, .1, 1.2, () => k.box(.5, .5, .7, { m: 'metal', b: .1, foot: true }))) }) },
  }
  const frame = walk(rig, 'soviet', { stride: 4, duty: .7, lift: .9, bob: .08, rams: false, legs: [1, -1].flatMap(s => [
    { s, hip: [s * 1.9, 5.6, 2.2], foot: [s * 4.4, 5.6], a: 3.1, b: 4.4, h: 1.05, at: s > 0 ? 0 : .5, make: shell },
    { s, hip: [s * 1.9, 5.9, -3.2], foot: [s * 4.1, -5.9], a: 3.2, b: 4.3, h: 1.0, at: s > 0 ? .5 : 0, make: rods },
  ]) })
  rig.add('body', frame, k => {
    // the chassis under it: a box with a wheel at every hip
    pile(k, [[5.0, 2.6, 7.6, -.5], [5.6, 3.6, 8.6, -.5], [6.5, 3.8, 8.8, -.5]], { m: 'frame' }); k.mirror(() => { for (const z of [2.2, -3.2]) k.at(1.7, 5.75, z, () => k.lathe([[1.15, 0], [1.15, .24], [.9, .32], [0, .32]], { axis: 'x', n: 16, m: 'panel', hi: [1] })) })
    // the cabin: a skirt that flares out, tall windows that lean in, a dome with a skylight
    k.at(-1.55, 0, 1.4, () => {
      const p = both([[.95, 3.4], [2.1, 2.5], [2.55, .9], [2.55, -1.6]]), s = (c, d = c) => scaled(p, c, d), A = [6.65, s(1.07)], B = [9.7, s(.74, .78)], n = p.length
      k.loft([{ y: 5.9, p: s(.88) }, { y: 6.35, p: s(1.1) }, { y: 6.6, p: s(1.1) }, { y: 6.72, p: s(1.04), hi: true }], { m: 'panel' })
      k.loft([{ y: A[0], p: A[1] }, { y: B[0], p: B[1] }, { y: 9.95, p: s(.7, .74) }, { y: 10.1, p: s(.64, .68), hi: true }], { m: 'main' })
      // the sides of the outline around its front: 0..2, and the front itself
      for (const j of [0, 1, n - 1, n - 2, n - 3]) { onSide(k, A, B, j, [.06, .94], [.06, .9], 'trim', .06); if (j < 2 || j > n - 4) { onSide(k, A, B, j, [.12, .47], [.12, .84], 'glass', .12); onSide(k, A, B, j, [.53, .88], [.12, .84], 'glass', .12) } }
      onSide(k, A, B, n - 1, [-.02, .06], [0, 1], 'trim', .14); onSide(k, A, B, n - 1, [.94, 1.02], [0, 1], 'trim', .14)
      k.at(0, 10.04, .2, () => { k.lathe([[1.62, 0], [1.68, .16], [1.5, .3]], { n: 20, m: 'trim', hi: [1] }); dome(k, 1.45, .62, { m: 'main', n: 20 })
        // the skylight: a long bubble of glass in hoops
        const G = form([[0, .3, -1.35, .3, .2, .1], [0, .34, -1.1, .7, .5, .1], [0, .36, -.3, .86, .8, .1], [0, .3, .7, .84, .78, .1], [0, .12, 1.35, .66, .52, .1], [0, 0, 1.62, .2, .16, .1]]); hide(k, G, { m: 'glass', n: 16 }); for (const u of [1.05, 2.45, 3.75]) cover(k, G, { u: [u - .1, u + .1], v: [-PI / 2, PI / 2], h: .1, m: 'panel', na: 1, nb: 10, b: .03 }); for (const s of [1, -1]) cover(k, G, { u: [.7, 4.5], v: [s * 1.25, s * 1.7], h: .14, m: 'panel', na: 6, nb: 1, b: .03 })
      })
    })
    // the hull behind it, with bands and rivets, and two stacks
    k.at(-1.0, 0, 0, () => {
      hull(k, [sec(-5.0, [1.3, 8.6], [2.0, 8.0, 6.6], [1.5, 6.0]), sec(-4.2, [1.7, 9.2], [2.5, 8.4, 6.5], [2.0, 5.9]), sec(.6, [1.7, 9.35], [2.5, 8.5, 6.5], [2.0, 5.9])], { m: 'main' })
      for (const z of [-4.1, -2.4, -.7]) hull(k, [sec(z - .14, [1.78, 9.36], [2.6, 8.55, 6.45], [2.1, 5.85]), sec(z + .14, [1.78, 9.36], [2.6, 8.55, 6.45], [2.1, 5.85])], { m: 'trim', hi: [] })
      for (const [x, z, h] of [[-.7, -3.2, 1.7], [-.7, -1.6, 1.3]]) stack2(k, x, 9.1, z, .26, h)
      k.at(-2.5, 7.4, -1.5, () => { k.lathe([[1.0, 0], [1.0, .3], [.8, .42], [0, .42]], { axis: 'x', n: 16, m: 'panel', hi: [1] }) }, [0, PI, 0]); k.at(-2.55, 7.3, -3.3, () => k.box(.3, 1.4, 1.0, { m: 'panel', b: .08 }))
    })
    lamp(k, -.2, 6.1, 4.9, .32)
    // the bed of the gun
    k.at(1.95, 0, 0, () => { pile(k, [[6.3, 2.2, 7.0, -.8], [7.0, 2.5, 7.4, -.8], [7.6, 2.2, 7.0, -.8]], { m: 'panel' }); for (const z of [-2.6, 1.2]) k.at(0, 7.5, z, () => { slice(k, [[-.8, 0], [.8, 0], [.55, 2.0], [-.55, 2.0]], 2.5, { m: 'main', b: .14 }); k.mirror(() => k.at(1.26, 1.3, 0, () => k.lathe([[.5, 0], [.5, .16], [.3, .24], [0, .24]], { axis: 'x', n: 12, m: 'trim', hi: [1] }))) }); pile(k, [[7.6, 1.6, 2.6, -4.2], [8.4, 1.4, 2.2, -4.2]], { m: 'frame' }) })
  })
  const gun = rig.add('main', rig.node(frame, [1.95, 9.6, -.8], [-.1, 0, 0]), k => {
    k.lathe([[0, -4.6], [.95, -4.6], [1.1, -4.4], [1.1, -3.5], [1.3, -3.4], [1.3, -2.5], [1.15, -2.4], [1.15, 2.4], [1.0, 2.6]], { axis: 'z', n: 18, m: 'frame', hi: [1, 4] })
    k.lathe([[1.17, -1.7], [1.24, -1.64], [1.24, -1.2], [1.17, -1.14]], { axis: 'z', n: 18, m: 'accent' }); k.at(0, 1.25, -.2, () => k.rod(.3, 3.4, { m: 'metal', n: 10 })); k.at(.0, 1.0, -.2, () => k.box(.4, .5, .5, { m: 'frame', b: .08 }))
    k.moving('recoil', [0, 0, 0], () => k.lathe([[.92, 2.2], [.92, 4.6], [1.0, 4.7], [1.0, 5.0], [.8, 5.1], [.8, 8.6], [.98, 8.7], [.98, 9.5], [.84, 9.6], [.6, 9.6], [.56, 8.4], [0, 8.4]], { axis: 'z', n: 18, m: 'frame', hi: [2, 8] }))
  })
  rig.main = { ...gun, mouth: [[0, 0, 9.7]] }
  // a small machine gun in a drum at its right side
  const mg = rig.add('secondary', rig.node(frame, [-4.05, 7.4, .6]), k => { k.lathe([[.75, -.7], [.8, .5], [.6, .85], [0, .95]], { n: 14, m: 'panel', hi: [1] }); k.at(-.1, .15, .5, () => k.lathe([[.24, 0], [.24, 1.0], [.15, 1.1], [.15, 1.8], [0, 1.8]], { axis: 'z', n: 10, m: 'metal' })) })
  rig.second = { ...mg, mouth: [[-.1, .15, 2.3]] }
} }

// ---------------------------------------------------------------- Kaiser: a bunker with eight sides, a turret like a lid on top, a ball with a machine gun in every wall, and four legs that reach far out like a crab's
models['iron-harvest.saxony.kaiser'] = { paint: { main: '#435372', frame: '#2a2e37', trim: '#8c8883', panel: '#dbb23a', metal: '#9c8475', rubber: '#b43a2e', glow: '#fff0b8', accent: '#71829d', ink: '#0b0d11', glass: '#ffe9a0' }, build(rig) {
  const make = {
    hip(k) { ball(k, 1.55, { m: 'frame', n: 18 }); k.lathe([[1.5, -.2], [1.68, -.12], [1.68, .2], [1.5, .3]], { n: 18, m: 'trim', hi: [1] }) },
    thigh(k, a) {
      pile(k, [[-a - .2, 1.3, 1.3], [.2, 1.5, 1.5]], { m: 'frame' })
      // red springs under a roof of bent plate with a yellow line
      k.mirror(() => k.at(.95, -a * .52, -.1, () => k.lathe([[.4, -.95], [.46, -.85], [.46, .85], [.4, .95]], { n: 12, m: 'rubber', hi: [0, 2] })))
      k.at(0, -a * .5, .75, () => skin(k, [[[-1.5, 1.7, -.5], [-.95, 1.75, .45], [.95, 1.75, .45], [1.5, 1.7, -.5], [1.2, 1.7, -.6], [-1.2, 1.7, -.6]], [[-1.4, -1.5, -.4], [-.9, -1.55, .6], [.9, -1.55, .6], [1.4, -1.5, -.4], [1.1, -1.5, -.55], [-1.1, -1.5, -.55]]], { m: 'main', hi: [] }))
      for (const x of [-.55, .55]) front(k, x, -a * .5, 1.34, () => k.plate(rect(.22, 2.7), .08, { m: x < 0 ? 'panel' : 'trim', b: 0 }), .05)
    },
    knee(k) { k.lathe([[0, -1.2], [1.05, -1.2], [1.2, -1.05], [1.2, -.5], [1.05, -.4], [1.05, .4], [1.2, .5], [1.2, 1.05], [1.05, 1.2], [0, 1.2]], { axis: 'x', n: 18, m: 'accent', hi: [1, 3, 5, 7] }) },
    shin(k, b) {
      pile(k, [[-b - .1, 1.2, 1.3], [-.2, 1.4, 1.5]], { m: 'frame' })
      // tall armour like a coffin, with a plate and two yellow lines down its face
      pile(k, [[-b + .75, 1.7, 1.7, .15], [-b * .68, 2.4, 2.3, .2], [-1.2, 2.7, 2.6, .2], [-.35, 2.5, 2.3, .2], [-.15, 2.2, 2.0, .2, true]], { c: .28 })
      front(k, 0, -b * .5, 1.5, () => { k.plate(both([[.62, -1.95], [.9, -1.6], [.8, 1.7], [.6, 2.0]]), .3, { m: 'accent', b: .1 }); for (const x of [-.34, .34]) k.at(x, .3, 0, () => k.box(.2, .06, 3.2, { m: 'panel', b: 0 })) }, .02)
      k.mirror(() => { outer(k, 1.32, -b * .46, .1, () => { k.plate(rect(2.9, 1.5, .4), .2, { m: 'accent', b: .07 }) }, -.02); rivets(k, [1.22, -.7, 1.2], [1.08, -b * .66, 1.2], 6, .11) })
      pile(k, [[-b + .2, 1.6, 1.7, .1], [-b + .85, 1.9, 2.0, .15], [-b + 1.0, 1.6, 1.7, .15, true]], { m: 'accent' })
    },
    foot(k, h) {
      k.lathe([[0, -.8], [.6, -.8], [.7, -.7], [.7, .7], [.6, .8], [0, .8]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] })
      k.at(0, -h, 0, () => { pile(k, [[0, 1.8, 1.9], [.5, 1.9, 2.1], [1.1, 1.3, 1.4]], { m: 'frame' }); k.mirror(() => k.at(.52, 0, .95, () => slice(k, [[-.6, .02], [1.0, 0], [.8, .7], [.1, 1.25], [-.6, 1.2]], .92, { m: 'trim' }))); k.at(0, 0, -.95, () => slice(k, [[.5, .02], [-.7, 0], [-.6, .6], [.3, 1.0]], 1.3, { m: 'trim' })) })
    },
  }
  const frame = walk(rig, 'soviet', { stride: 4.4, duty: .72, lift: 1.1, bob: .08, rams: false, make, legs: [1, -1].flatMap(s => [1, -1].map(z => ({ s, hip: [s * 2.9, 7.4, z * 2.4], foot: [s * 6.7, z * 5.0], a: 4.2, b: 6.0, h: 1.25, at: s * z > 0 ? 0 : .5 }))) })
  rig.add('body', frame, k => {
    // the keel, the walls that lean out, and the deck with a rusty edge
    k.loft([{ y: 5.7, p: oct(3.0, 3.4, .8) }, { y: 6.8, p: oct(5.0, 5.4, 1.4) }, { y: 8.3, p: oct(6.6, 7.0, 1.8) }], { m: 'frame' })
    const L = [8.5, oct(7.6, 8.0, 2.3)], U = [12.1, oct(10.0, 10.4, 3.0)]
    k.loft([{ y: 7.9, p: oct(6.8, 7.2, 2.0) }, { y: L[0], p: L[1] }, { y: U[0], p: U[1] }], { m: 'main' })
    k.loft([{ y: 12.0, p: oct(10.6, 11.0, 3.2) }, { y: 12.15, p: oct(11.1, 11.5, 3.3) }, { y: 12.4, p: oct(11.1, 11.5, 3.3) }, { y: 12.55, p: oct(10.7, 11.1, 3.2), hi: true }], { m: 'trim' }); k.at(0, 12.53, 0, () => k.plate(oct(10.2, 10.6, 3.0), .12, { m: 'main', b: .04 }))
    // each slanted corner: a ledge below, and slats that stand between it and the deck
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => {
      k.at(0, 9.3, 4.75, () => pile(k, [[-1.0, 2.6, 1.6, -.6], [-.2, 4.7, 2.3, -.4], [.3, 4.7, 2.3, -.4], [.45, 4.4, 2.0, -.4, true]], { m: 'accent', c: .3 })); for (let j = 0; j < 4; j++) k.at((j - 1.5) * .98, 10.9, 5.2, () => slice(k, [[-.9, -1.25], [.0, -1.3], [.6, 1.05], [-.4, 1.1]], .26, { m: 'trim', b: .06 }))
    }, [0, PI / 4 + i * PI / 2, 0])
    // a machine gun in a ball on every wall
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 10.7, i % 2 ? 4.6 : 4.8, () => { k.lathe([[1.2, -.5], [1.3, -.1], [1.16, .12], [.92, .16]], { axis: 'z', n: 18, m: 'trim', hi: [1] }); ball(k, 1.02, { m: 'metal', n: 16 }); k.at(0, 0, .7, () => k.lathe([[.34, 0], [.34, .5], [.22, .6], [.22, 1.5], [0, 1.5]], { axis: 'z', n: 10, m: 'frame' })) }), [0, i * PI / 2, 0])
    // the bow: yellow lines that run down to a grating
    onSide(k, L, U, 4, [.02, .08], [.02, .98], 'trim', .14); onSide(k, L, U, 4, [.92, .98], [.02, .98], 'trim', .14)
    const slope = Math.atan2(1.2, 3.6); k.mirror(() => { for (const d of [0, .62]) k.at(1.15 + d * .75, 9.75 + d * .55, 4.0 + (9.75 + d * .55 - 8.5) / 3 + .06, () => k.box(.3, 2.0, .16, { m: 'panel', b: .03 }), [slope, 0, -.62]) })
    k.at(0, 8.5, 4.1, () => { pile(k, [[-1.1, 2.6, 1.0, -.2], [.3, 3.6, 1.4, 0], [.6, 3.3, 1.2, 0, true]], { m: 'main' }); k.one(() => { for (let i = 0; i < 6; i++) k.at((i - 2.5) * .54, -.3, .62, () => k.box(.24, 1.4, .5, { m: 'trim', b: .06 }), [-.1, 0, 0]) }) })
    for (const x of [-1.9, 0, 1.9]) lamp(k, x, 12.95, 5.3, .46, 'frame')
    // the lid: a drum in shadow, then the turret, its roof in two steps
    k.loft([{ y: 12.6, p: oct(5.2, 5.4, 1.5) }, { y: 13.4, p: oct(5.2, 5.4, 1.5) }], { m: 'frame' })
    const T0 = [13.1, oct(6.8, 7.0, 2.0)], T1 = [14.5, oct(6.5, 6.7, 1.9)], T2 = [15.7, oct(4.3, 4.5, 1.25)]
    k.loft([{ y: 12.85, p: oct(6.4, 6.6, 1.85) }, { y: T0[0], p: T0[1] }, { y: T1[0], p: T1[1] }, { y: T1[0] + .12, p: oct(6.2, 6.4, 1.8), hi: true }, { y: T2[0], p: T2[1] }, { y: T2[0] + .14, p: oct(4.0, 4.2, 1.15), hi: true }], { m: 'main' })
    for (let i = 0; i < 8; i++) { onSide(k, T0, T1, i, [-.02, .05], [0, 1], 'trim', .1); onSide(k, T1, T2, i, [-.03, .06], [0, 1], 'trim', .1); if (i !== 4) onSide(k, T0, T1, i, [.22, .78], [.42, .66], 'ink', .02) }
    k.at(0, 15.78, 0, () => { k.lathe([[1.5, 0], [1.5, .3], [1.25, .42], [1.25, .6], [1.0, .7], [0, .7]], { n: 18, m: 'metal', hi: [1, 3] }); k.around(8, () => k.at(0, .3, 1.4, () => k.box(.5, .3, .3, { m: 'trim', b: .06 }))) }); stack2(k, .8, 15.7, -1.4, .3, 1.7)
    front(k, 0, 15.15, 2.72, () => k.plate(both([[.42, -.5], [.46, .1], [0, .55]]), .14, { m: 'panel', b: .04 }), -.75)
  })
  const gun = rig.add('main', frame, k => { k.at(0, 13.75, 3.1, () => { k.box(2.9, 1.1, .8, { m: 'ink', b: .1 }); k.moving('recoil', [0, 0, 0], () => { ball(k, .86, { m: 'metal', n: 14 }); k.lathe([[.62, .4], [.62, 1.6], [.52, 1.7], [.52, 3.2], [.76, 3.3], [.76, 4.2], [.62, 4.3], [.42, 4.3], [.38, 3.4], [0, 3.4]], { axis: 'z', n: 14, m: 'metal', hi: [5] }) }) }) })
  rig.main = { ...gun, mouth: [[0, 13.75, 7.5]] }
  rig.second = { ...rig.add('secondary', frame, k => k.at(0, 10.7, 6.3, () => k.lathe([[.26, -.1], [.26, .1], [.14, .1], [0, .05]], { axis: 'z', n: 8, m: 'metal' }))), mouth: [[0, 10.7, 6.5]] }
} }

// ---------------------------------------------------------------- Grimbart: a tall iron locker with a lamp for an eye on stubby legs, a rotary gun with a drum hanging at the right, a thin arm with pincers at the left
models['iron-harvest.saxony.grimbart'] = { paint: { main: '#5c7593', frame: '#33363b', trim: '#9a8573', panel: '#46586f', metal: '#8e8b86', rubber: '#28282b', glow: '#ffe08a', accent: '#d9b23c', ink: '#0d0e10', glass: '#ffd87a' }, build(rig) {
  const frame = legs(rig, { hip: [1.9, 4.2], foot: [2.35, .5, -.5], a: 1.75, b: 1.95, h: 1.0, stride: 3.2, lift: .8, toe: .16, sway: .22 }, {
    hip(k) { k.lathe([[0, -.7], [.8, -.7], [.9, -.55], [.9, .55], [.8, .7], [0, .7]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }) },
    thigh(k, a) { pile(k, [[-a, 1.2, 1.3], [.2, 1.2, 1.3]], { m: 'frame' }); stack(k, [[-a + .25, 1.0, 1.08, .1], [-a + .5, 1.18, 1.25, .1], [-.2, 1.2, 1.28, .05], [.5, .95, 1.0, 0, true]], { m: 'main', n: 10, soft: false }); k.at(1.12, -a * .5, .1, () => k.box(.24, 1.1, .5, { m: 'trim', b: .06 })) },
    knee(k) { disc(k, .6, .9, 'frame', false) },
    shin(k, b) { pile(k, [[-b, 1.1, 1.2], [0, 1.1, 1.2]], { m: 'frame' }); stack(k, [[-b + .1, 1.3, 1.35, .08], [-b * .5, 1.18, 1.25, .08], [-.45, .95, 1.05, .05], [-.35, .85, .95, .05, true]], { m: 'main', n: 10, soft: false }); stack(k, [[-b + .02, 1.34, 1.4, .08], [-b + .24, 1.38, 1.44, .08], [-b + .34, 1.3, 1.36, .08, true]], { m: 'trim', n: 10, soft: false }) },
    foot(k, h) { const p = both([[1.0, -1.2], [1.25, -.6], [1.2, .9], [.9, 1.9], [.4, 2.2]]); k.loft([{ y: -h, p }, { y: -h + .35, p }, { y: -h + .45, p: scaled(p, .95), hi: true }], { m: 'trim' }); k.loft([{ y: -h + .4, p: scaled(p, .88) }, { y: -.2, p: scaled(p, .7, .6, 0, -.1) }, { y: 0, p: scaled(p, .55, .45, 0, -.15), hi: true }], { m: 'main' }) },
  })
  rig.add('body', frame, k => { pile(k, [[3.7, 2.6, 2.4], [4.3, 3.6, 3.4], [5.2, 3.8, 3.6]], { m: 'frame' }); k.mirror(() => k.at(1.2, 4.0, -1.6, () => k.lathe([[.4, -.5], [.4, .5]], { axis: 'x', n: 10, m: 'metal' }))) })
  const tur = rig.node(frame, [0, 5.1, 0])
  rig.add('turret', tur, k => {
    // the locker: its front is narrower, its upper third a wider band
    const p = both([[1.35, 3.3], [2.45, 2.8], [3.0, 1.7], [3.05, -2.2], [2.3, -3.0]]), s = c => scaled(p, c), n = p.length
    k.loft([{ y: -.35, p: s(.86) }, { y: .1, p: s(.94) }, { y: 4.9, p: s(1) }], { m: 'main' })
    k.loft([{ y: -.4, p: s(.9) }, { y: -.25, p: s(.98) }, { y: .3, p: s(.99) }, { y: .42, p: s(.95), hi: true }], { m: 'trim' })
    k.loft([{ y: 4.5, p: s(1.03) }, { y: 4.62, p: s(1.07) }, { y: 6.9, p: s(1.05) }, { y: 7.05, p: s(1.0), hi: true }], { m: 'main' }); k.loft([{ y: 6.85, p: s(1.04) }, { y: 7.0, p: s(1.09) }, { y: 7.2, p: s(1.09) }, { y: 7.3, p: s(1.04), hi: true }], { m: 'trim' }); k.at(0, 7.2, 0, () => k.plate(s(.98), .14, { m: 'panel', b: .04 }))
    // ribs down its corners and two beside the door
    const A = [.3, s(.945)], B = [4.6, s(1)], C = [4.7, s(1.07)], D = [6.8, s(1.05)]
    for (const j of [n - 1, 0, 1, 2, n - 2, n - 3]) { onSide(k, A, B, j, [-.04, .05], [0, 1], 'trim', .12); onSide(k, C, D, j, [-.04, .05], [0, 1], 'trim', .12) }
    for (const t of [.6, .94]) { onSide(k, A, B, n - 1, [t - .035, t + .035], [0, 1], 'trim', .14); onSide(k, C, D, n - 1, [t - .035, t + .035], [0, 1], 'trim', .14) }
    k.at(0, 5.7, 0, () => k.mirror(() => k.at(2.98, .75, 1.2, () => k.box(.5, .4, 1.5, { m: 'ink', b: .05 }), [0, .3, 0])))
    // the lamp in the middle, the oval window below it, a shield in yellow and the bar on the door
    k.at(-.55, 4.75, 3.45, () => { k.lathe([[.95, -.2], [1.0, .1], [.85, .22]], { axis: 'z', n: 6, m: 'trim', hi: [1] }); lamp(k, 0, 0, .3, .66) })
    k.at(-1.75, 3.0, 3.18, () => { front(k, 0, 0, 0, () => { const pill = (w, l) => Array.from({ length: 16 }, (_, i) => { const a = (i + .5) / 16 * PI * 2; return [Math.cos(a) * w, Math.sin(a) * w + Math.sign(Math.sin(a)) * (l - w)] }); k.plate(pill(.66, 1.25), .22, { m: 'trim', b: .07 }); k.at(0, .22, 0, () => k.plate(pill(.46, 1.05), .06, { m: 'ink', b: 0 })); k.at(0, .26, 0, () => k.plate(pill(.3, .62), .14, { m: 'glow', b: .05 })) }) }, [0, -.42, 0])
    front(k, .85, 3.75, 3.24, () => k.plate(both([[.4, -.5], [.42, .1], [0, .6]]), .14, { m: 'accent', b: .04 })); k.at(.85, 2.1, 3.2, () => k.box(.12, 1.8, .16, { m: 'ink', b: 0 }))
    k.at(.2, .75, 3.35, () => { k.at(0, 0, .1, () => k.lathe([[0, -1.0], [.24, -1.0], [.24, 1.0], [0, 1.0]], { axis: 'x', n: 10, m: 'metal' })); k.mirror(() => k.at(.9, 0, .02, () => k.box(.3, .62, .5, { m: 'trim', b: .06 }))) })
    // the flap that hangs below the door
    k.at(.2, -.95, 2.55, () => { k.box(2.7, 1.7, 1.3, { m: 'main', b: .14 }); k.at(0, -.72, 0, () => k.box(2.9, .3, 1.5, { m: 'trim', b: .06 })); k.mirror(() => k.at(.55, .1, .66, () => k.box(.12, 1.4, .08, { m: 'trim', b: 0 }))) })
    // the roof: a hatch like a stove lid, a rail, a tall stack and a short one
    k.at(.1, 7.32, -.2, () => { k.lathe([[1.7, 0], [1.7, .28], [1.4, .45], [1.3, .75], [.9, .95], [.5, 1.0], [.5, 1.2], [0, 1.2]], { n: 18, m: 'panel', hi: [1, 3] }); k.around(6, () => k.at(0, .3, 1.55, () => k.box(.4, .24, .4, { m: 'trim', b: .05 }))) }); stack2(k, .1, 8.4, -.2, .26, 1.0); stack2(k, -2.2, 7.1, -2.0, .34, 2.6)
    k.tube([[-1.4, 8.0, 3.1], [1.4, 8.0, 3.1], [2.6, 8.0, 2.5], [2.95, 8.0, 1.0], [2.95, 8.0, -1.8]], .14, { m: 'trim', step: 3 }); for (const [x, z] of [[-1.4, 3.1], [1.4, 3.1], [2.7, 2.35], [2.95, -1.8]]) k.at(x, 7.2, z, () => k.lathe([[.13, 0], [.13, .85]], { n: 6, m: 'trim' }))
    k.at(0, 3, -3.05, () => { k.box(3.4, 4.4, .7, { m: 'panel', b: .16 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 1.4 - i * .6, -.36, () => k.box(2.4, .22, .1, { m: 'ink', b: 0 })) }) })
    // the right shoulder under an arched guard, the left one a drum
    k.at(-3.0, 4.6, .1, () => { k.lathe([[.9, 0], [.9, 1.6], [.7, 1.75], [0, 1.75]], { axis: 'x', n: 14, m: 'frame', hi: [1] }) }, [0, PI, 0])
    k.at(-3.9, 4.55, .1, () => { const arch = (R, x0, x1, m) => skin(k, Array.from({ length: 9 }, (_, i) => { const a = -.75 + i / 8 * 3.3, y = Math.sin(a), z = Math.cos(a); return [[x0, y * (R - .22), z * (R - .22)], [x0, y * R, z * R], [x1, y * R, z * R], [x1, y * (R - .22), z * (R - .22)]] }), { m }); arch(1.75, -.85, .75, 'main'); arch(1.84, .55, .8, 'trim'); arch(1.84, -.95, -.7, 'trim') })
    k.at(3.0, 4.5, .1, () => { k.lathe([[1.1, 0], [1.1, .6]], { axis: 'x', n: 16, m: 'frame' }); k.lathe([[1.5, .5], [1.72, .62], [1.72, 1.4], [1.5, 1.62], [.7, 1.7], [0, 1.7]], { axis: 'x', n: 20, m: 'main', hi: [1, 3] }); k.lathe([[.5, 1.68], [.5, 1.86], [.3, 1.92], [0, 1.92]], { axis: 'x', n: 12, m: 'trim', hi: [1] }) })
    // the thin upper arms
    k.at(-4.3, 4.4, .1, () => { k.mirror(() => k.at(.32, -1.5, 0, () => k.box(.3, 3.4, .8, { m: 'panel', b: .08 }))); k.at(0, -1.4, 0, () => k.box(.5, 2.0, .5, { m: 'metal', b: .08 })); k.at(0, -2.9, .1, () => k.lathe([[0, -.62], [.6, -.62], [.7, -.5], [.7, .5], [.6, .62], [0, .62]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] })); k.at(-.55, -1.6, .2, () => k.lathe([[.2, -.9], [.28, -.8], [.28, .6], [.14, .7], [.14, 1.4]], { n: 10, m: 'trim' })) })
    k.at(3.95, 4.2, .1, () => { k.at(0, -1.7, 0, () => k.box(.62, 2.4, .8, { m: 'panel', b: .1 })); k.at(0, -1.2, 0, () => k.box(.86, .4, 1.0, { m: 'trim', b: .06 })); k.at(0, -3.0, .1, () => k.lathe([[0, -.55], [.6, -.55], [.7, -.45], [.7, .45], [.6, .55], [0, .55]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] })) })
  })
  // the left fore arm: a drum in rings, and four hooks
  rig.add('turret', rig.node(tur, [4.0, 1.2, .2], [.18, .3, 0]), k => {
    k.lathe([[.4, 0], [.4, .7], [.62, .8], [.72, .95], [.72, 1.3], [.62, 1.4], [.62, 2.0], [.72, 2.1], [.72, 2.5], [.5, 2.7], [.34, 2.8], [.34, 3.5], [.5, 3.6], [.5, 3.9], [0, 3.9]], { axis: 'z', n: 14, m: 'panel', hi: [2, 4, 6, 8] }); k.lathe([[.64, 1.42], [.68, 1.46], [.68, 1.94], [.64, 1.98]], { axis: 'z', n: 14, m: 'trim' })
    for (const [a, b] of [[.45, 0], [-.45, 0], [PI - .45, 0], [PI + .45, 0]]) k.at(0, 0, 3.9, () => slice(k, [[-.2, .1], [.2, .55], [1.0, .95], [1.9, .75], [2.1, .2], [1.75, .2], [1.55, .5], [.9, .55], [.35, .15]], .34, { m: 'metal', b: .07 }), [0, 0, a])
  })
  // the rotary gun: a jacket with long slots, a ring of muzzles, and the drum of belts beside it
  const gun = rig.add('main', rig.node(tur, [-4.35, 1.2, .3], [.2, .04, 0]), k => {
    k.at(0, -.1, .4, () => k.box(1.3, 1.5, 2.2, { m: 'panel', b: .2 })); k.at(-.1, -1.25, .5, () => { k.lathe([[0, -.85], [1.5, -.85], [1.68, -.68], [1.68, .68], [1.5, .85], [0, .85]], { axis: 'x', n: 22, m: 'main', hi: [1, 3] }); k.mirror(() => k.lathe([[1.1, .83], [1.1, .95], [.95, 1.0], [.4, 1.0], [.4, 1.14], [0, 1.14]], { axis: 'x', n: 18, m: 'trim', hi: [1] })) })
    k.at(0, .75, .5, () => k.box(.4, .3, 2.2, { m: 'trim', b: .08 }))
    k.at(0, 0, 1.4, () => { k.lathe([[.95, 0], [1.05, .15], [1.05, .5], [.9, .6], [.82, 3.2], [.98, 3.3], [.98, 3.7], [.84, 3.8]], { axis: 'z', n: 16, m: 'panel', hi: [1, 5] }); k.one(() => { for (let i = 0; i < 8; i++) k.at(0, 0, 1.9, () => k.at(0, .86, 0, () => k.box(.2, .14, 2.1, { m: 'ink', b: 0 }), [.03, 0, 0]), [0, 0, i / 8 * PI * 2]) }) })
    k.moving('spin', [0, 0, 5.2], () => { k.at(0, 0, 5.1, () => { k.lathe([[0, 0], [.82, 0], [.82, .5], [.7, .56], [0, .56]], { axis: 'z', n: 16, m: 'frame', hi: [2] }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(Math.cos(a) * .52, Math.sin(a) * .52, .3, () => { k.lathe([[.24, 0], [.24, .62], [.15, .62], [.15, .3], [0, .3]], { axis: 'z', n: 8, m: 'metal' }) }) } }) })
  })
  rig.main = { ...gun, mouth: [[0, 0, 6.1]] }
  return { tur }
} }

// ---------------------------------------------------------------- Nakovalnya: a rack of sixteen tubes slung between two great spoked wheels, a red boiler of a cab outside the right one, and stubby legs that shove from behind
models['iron-harvest.rusviet.nakovalnya'] = { paint: { main: '#b2382b', frame: '#35302c', trim: '#a39c90', panel: '#7c614c', metal: '#8a847b', rubber: '#26211e', glow: '#ffe3a0', accent: '#d9cdb4', ink: '#0c0a09', glass: '#ffe3a0' }, build(rig) {
  const R = 4.1, X = 3.75
  wheels(rig, { at: [[X, 0, R, 1.0]], look(k, r, w) {
    // a rim of plates, thin iron spokes, a hub like a drum
    k.lathe([[r - .75, -w * .36], [r - .62, -w * .5], [r - .06, -w * .5], [r, -w * .42], [r, w * .42], [r - .06, w * .5], [r - .62, w * .5], [r - .75, w * .36], [r - .75, -w * .36]], { axis: 'x', n: 36, m: 'panel', hi: [2, 5] })
    k.one(() => { for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.box(w * 1.06, .16, r * .235, { m: 'panel', b: .04 }), [a, 0, 0]) } }); k.one(() => { for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * PI * 2; k.at(w * .5, Math.cos(a) * (r - .36), Math.sin(a) * (r - .36), () => k.box(.08, .5, .1, { m: 'ink', b: 0 }), [a, 0, 0]) } })
    k.one(() => { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, d = i % 2 ? .3 : -.24; bar(k, [d, Math.cos(a) * .5, Math.sin(a) * .5], [d * .3, Math.cos(a + .1) * (r - .66), Math.sin(a + .1) * (r - .66)], .1, 'trim', 6) } })
    k.lathe([[0, -.7], [.7, -.7], [.8, -.5], [.62, -.3], [.62, .4], [.8, .55], [.8, .8], [.5, .95], [.5, 1.15], [0, 1.15]], { axis: 'x', n: 14, m: 'frame', hi: [1, 5] })
  } })
  // three short legs behind
  walk(rig, 'soviet', { stride: 2.4, duty: .66, lift: .5, rams: false, make: {
    thigh(k, a) { k.mirror(() => k.at(.3, 0, 0, () => slice(k, [[-.3, .3], [.3, .3], [.24, -a - .2], [-.24, -a - .2]], .22, { m: 'trim', b: .05 }))); k.lathe([[0, -.5], [.42, -.5], [.42, .5], [0, .5]], { axis: 'x', n: 12, m: 'frame' }) },
    knee(k) { k.lathe([[0, -.56], [.46, -.56], [.52, -.46], [.52, .46], [.46, .56], [0, .56]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }) },
    shin(k, b) { pile(k, [[-b, .5, .6], [0, .6, .7]], { m: 'frame' }); pile(k, [[-b + .3, .8, .8, .05], [-.5, .95, .95, .05], [-.3, .8, .8, .05, true]], { m: 'trim' }) },
    foot(k, h) { k.at(0, -h, 0, () => { pile(k, [[0, 1.2, 2.0, .1], [.3, 1.2, 2.0, .1], [.75, .7, .8, -.1]], { m: 'trim' }) }) },
  }, legs: [[-1.7, 0], [0, .5], [1.7, .25]].map(([x, at], i) => ({ s: x < 0 ? -1 : 1, hip: [x, 3.6, -6.6], foot: [x * 1.1, -8.0], a: 1.7, b: 1.9, h: .75, bend: -1, yaw: 0, at })) })
  rig.add('body', null, k => {
    // the axle, the beams along both wheels, and the machine room at the end of them
    k.at(0, R, 0, () => k.lathe([[0, -X], [.45, -X], [.45, X], [0, X]], { axis: 'x', n: 12, m: 'frame' }))
    k.mirror(() => { truss(k, [X + .95, R, .2], [X - .6, R - .1, -5.4], .7, 1.5, 6, .16, 'trim'); k.at(X + 1.0, R, 0, () => k.lathe([[.75, -.1], [.75, .2], [.5, .3], [.5, .5], [0, .5]], { axis: 'x', n: 14, m: 'trim', hi: [1] })); k.at(1.7, R - .5, -2.4, () => k.box(.5, .8, 5.6, { m: 'frame', b: .1 })) })
    k.at(0, 0, -5.6, () => { pile(k, [[2.9, 4.6, 2.2], [3.3, 6.0, 2.6], [5.2, 6.0, 2.6], [5.5, 5.4, 2.1, 0, true]], { m: 'trim', c: .14 }); k.at(0, 4.3, -1.32, () => k.box(3.6, 1.2, .2, { m: 'main', b: .06 })); k.at(0, 5.5, 0, () => { k.lathe([[0, -1.7], [.85, -1.7], [.95, -1.5], [.95, 1.5], [.85, 1.7], [0, 1.7]], { axis: 'x', n: 16, m: 'main', hi: [1, 3] }); for (const x of [-.8, .8]) k.at(x, 0, 0, () => k.lathe([[.95, -.14], [1.05, -.08], [1.05, .08], [.95, .14]], { axis: 'x', n: 16, m: 'frame' })) }) })
    for (const [x, h] of [[1.9, 2.9], [2.55, 2.4]]) stack2(k, x, 5.3, -4.9, .28, h)
    // red guards over the wheels
    k.mirror(() => { const arch = (r0, r1, x0, x1, a0, a1, m) => skin(k, Array.from({ length: 11 }, (_, i) => { const a = a0 + (a1 - a0) * i / 10, f = r => [R + Math.sin(a) * r, Math.cos(a) * r]; return [[x0, ...f(r0)], [x0, ...f(r1)], [x1, ...f(r1)], [x1, ...f(r0)]] }), { m }); arch(R + .2, R + .45, X - 1.0, X + .4, .85, 2.75, 'main'); arch(R - 1.1, R + .4, X - 1.05, X - .82, .85, 2.75, 'main'); arch(R + .16, R + .54, X + .26, X + .46, .82, 2.78, 'frame'); rivets(k, [X - .2, R + (R + .46) * Math.sin(1.2), (R + .46) * Math.cos(1.2)], [X - .2, R + (R + .46) * Math.sin(2.0), (R + .46) * Math.cos(2.0)], 2, .14) })
    // the cab: a boiler with bands, a slit, a lamp, a hatch with a wheel on its dome
    k.at(-X - 2.35, 0, .7, () => {
      k.lathe([[0, 2.3], [1.3, 2.3], [1.45, 2.5], [1.45, 7.5], [1.25, 8.1], [.8, 8.45], [.5, 8.55]], { n: 20, m: 'main', hi: [1] }); for (const y of [2.7, 5.9, 7.3]) k.lathe([[1.44, y - .2], [1.58, y - .13], [1.58, y + .13], [1.44, y + .2]], { n: 20, m: y > 5 && y < 6.5 ? 'frame' : 'trim', hi: [1] })
      k.lathe([[.62, 8.4], [.62, 8.75], [.45, 8.9], [0, 8.9]], { n: 14, m: 'frame', hi: [1] }); k.lathe([[.12, 8.8], [.12, 9.6]], { n: 6, m: 'metal' }); k.at(0, 9.4, 0, () => { k.lathe([[.6, -.06], [.72, 0], [.6, .06]], { n: 14, m: 'metal' }); k.around(4, () => k.at(0, 0, .3, () => k.box(.12, .1, .7, { m: 'metal', b: 0 }))) })
      for (const a of [-.35, .55]) k.at(0, 6.65, 0, () => k.at(0, 0, 1.44, () => k.box(.95, .34, .16, { m: 'ink', b: .03 })), [0, a, 0]); for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => rivets(k, [0, 3.4, 1.46], [0, 5.2, 1.46], 4, .1), [0, -1.4 + i * .7, 0])
      lamp(k, .35, 3.7, 1.75, .46); k.at(1.4, 5.2, -.3, () => k.box(1.3, 1.0, 1.2, { m: 'frame', b: .12 }))
    })
  })
  const tur = rig.node(null, [0, 5.5, -.6], [-.16, 0, 0])
  const gun = rig.add('main', tur, k => {
    // the rack: a long box with cut corners, slats across its back, tubes in three rows
    const p = [[-2.6, -.75], [-1.75, -1.6], [1.75, -1.6], [2.6, -.75], [2.6, .75], [1.75, 1.6], [-1.75, 1.6], [-2.6, .75]], at = (z, c) => p.map(([x, y]) => [x * c, y * c, z])
    skin(k, [at(-3.2, .82), at(-2.9, .95), at(3.0, .95)], { m: 'frame', hi: [] }); skin(k, [at(2.7, 1.0), at(2.9, 1.08), at(3.7, 1.08), at(3.85, 1.0)], { m: 'main', hi: i => i === 2 }); skin(k, [at(3.7, .9), at(3.9, .9)], { m: 'ink', hi: [] })
    k.at(0, 1.5, -.2, () => k.box(3.4, .12, 5.4, { m: 'ink', b: 0 })); for (let i = 0; i < 4; i++) k.at(0, 1.7, 1.75 - i * 1.32, () => { k.box(3.7, .3, .74, { m: 'trim', b: .07 }); k.mirror(() => k.at(2.2, -.42, 0, () => k.box(1.05, .28, .74, { m: 'trim', b: .06 }), [0, 0, -.76])) }); for (const x of [-.95, .95]) k.at(x, 1.58, -.2, () => k.box(.42, .24, 5.4, { m: 'panel', b: .05 }))
    k.moving('recoil', [0, 0, 0], () => { for (const [y, n] of [[.93, 5], [0, 6], [-.93, 5]]) for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * .84, y * .98, 3.7, () => { k.lathe([[.41, 0], [.41, .55], [.3, .6], [.3, .3]], { axis: 'z', n: 12, m: 'metal', hi: [1] }); k.lathe([[.31, .34], [0, .34]], { axis: 'z', n: 12, m: 'ink' }) }) })
  })
  rig.add('turret', rig.node(null, [0, 0, -.6]), k => { k.mirror(() => k.at(1.5, 4.6, 0, () => slice(k, [[-1.2, -.5], [1.2, -.5], [.6, .8], [-.6, .8]], .5, { m: 'frame' }))); k.at(0, 6.2, -3.9, () => k.box(3.6, 1.2, 1.6, { m: 'main', b: .2 }), [-.5, 0, 0]) })
  rig.main = { ...gun, mouth: [-.84 * 2.5, -.84, .84, .84 * 2.5].map(x => [x, 0, 4.4]) }
  return { tur }
} }

// ---------------------------------------------------------------- Stark: a bison of iron: a grating with two horns for a head, a hump full of wheels, pipes at its tail, and a chisel as long as itself at the right shoulder
models['iron-harvest.usonia.stark'] = { paint: { main: '#4d74a8', frame: '#3a3836', trim: '#b3ada3', panel: '#6d675f', metal: '#cfccc4', rubber: '#a83a2f', glow: '#ffd98a', accent: '#efe4c4', ink: '#0d0c0b', glass: '#ffd98a' }, build(rig) {
  const make = {
    hip(k) { k.lathe([[0, -.7], [1.15, -.7], [1.3, -.55], [1.3, .5], [1.15, .65], [.5, .7], [0, .7]], { axis: 'x', n: 18, m: 'rubber', hi: [1, 3] }); k.lathe([[.8, .6], [.8, .85], [.55, .95], [0, .95]], { axis: 'x', n: 14, m: 'trim', hi: [1] }) },
    thigh(k, a) { pile(k, [[-a, 1.2, 1.3], [.1, 1.3, 1.4]], { m: 'frame' }); stack(k, [[-a - .15, .9, 1.0, .15], [-a * .6, 1.25, 1.35, .15], [-.2, 1.2, 1.3, .1], [.5, .8, .9, 0, true]], { m: 'main', n: 12 }); k.at(0, -a * .55, .1, () => k.lathe([[1.24, -.16], [1.36, -.1], [1.36, .1], [1.24, .16]], { n: 14, m: 'trim' }), [0, 0, 0], [1, 1, 1.06]) },
    knee(k) { disc(k, .62, .85, 'panel') },
    shin(k, b) { k.mirror(() => k.at(.45, 0, 0, () => slice(k, [[-.35, .1], [.35, .1], [.4, -b + .3], [-.4, -b + .3]], .3, { m: 'panel', b: .06 }))); k.at(0, -b * .5, .1, () => { k.lathe([[.3, -b * .5], [.3, b * .3]], { n: 10, m: 'metal' }) }); pile(k, [[-b - .05, 1.2, 1.3], [-b + .7, 1.0, 1.1], [-b + .85, .9, .95, 0, true]], { m: 'trim' }) },
    foot(k, h) { k.at(0, -h, 0, () => { k.lathe([[1.25, 0], [1.3, .1], [1.3, .4], [1.15, .5], [.8, .62], [.6, h]], { n: 14, m: 'trim', hi: [2] }); k.mirror(() => k.at(.5, 0, 1.05, () => k.box(.7, .5, .8, { m: 'panel', b: .12, foot: true }))) }) },
  }
  const frame = walk(rig, 'soviet', { stride: 3.6, duty: .68, lift: .8, bob: .08, rams: false, make, legs: [1, -1].flatMap(s => [{ s, hip: [s * 2.6, 4.5, 2.2], foot: [s * 3.1, 2.7], a: 1.9, b: 2.2, h: .85, bend: 1, yaw: s * .08, at: s > 0 ? 0 : .5 }, { s, hip: [s * 2.6, 4.7, -3.6], foot: [s * 3.1, -4.0], a: 2.0, b: 2.3, h: .85, bend: -1, yaw: s * .08, at: s > 0 ? .5 : 0 }]) })
  rig.add('body', frame, k => {
    // the barrel of the body: blue sides, a dark belly and back, the front high and the tail low
    hull(k, [sec(-5.6, [1.6, 7.4], [2.3, 6.8, 5.0], [1.7, 4.3]), sec(-4.4, [2.1, 8.2], [2.75, 7.4, 4.6], [2.2, 3.7]), sec(-.6, [2.2, 8.9], [2.95, 7.9, 4.4], [2.3, 3.4]), sec(2.6, [2.1, 8.7], [2.85, 7.8, 4.5], [2.2, 3.6]), sec(3.6, [1.8, 8.1], [2.4, 7.2, 4.8], [1.8, 4.0])], { m: 'main' })
    hull(k, [sec(-4.8, [1.9, 4.7], [2.9, 4.5, 4.1], [2.0, 3.4]), sec(2.9, [1.9, 4.7], [3.05, 4.5, 4.1], [2.0, 3.2])], { m: 'panel', hi: [] })
    for (const z of [-3.2, -.4, 2.2]) hull(k, [sec(z - .16, [2.2, 8.75 - Math.abs(z) * .05], [2.98, 7.85, 4.4], [2.3, 3.5]), sec(z + .16, [2.2, 8.75 - Math.abs(z) * .05], [2.98, 7.85, 4.4], [2.3, 3.5])], { m: 'trim', hi: [] })
    k.mirror(() => { rivets(k, [3.0, 7.1, -2.8], [3.0, 7.1, 1.9], 7); k.at(2.75, 5.1, -.6, () => k.box(.5, .4, 3.2, { m: 'frame', b: .08 })) })
    // the hump: a winch with two flanged wheels, a drum between them, pipes that run back over it
    k.at(0, 9.1, 1.2, () => { const rim = (x, m) => k.at(x, 0, 0, () => k.lathe([[0, -.3], [1.95, -.3], [2.15, -.16], [2.15, .16], [1.95, .3], [1.5, .3], [1.5, .1], [.6, .1], [.6, .5], [0, .5]], { axis: 'x', n: 26, m, hi: [1, 3] })); rim(1.35, 'panel'); k.at(0, 0, 0, () => rim(1.35, 'panel'), [0, PI, 0]); k.lathe([[1.7, -1.1], [1.7, 1.1]], { axis: 'x', n: 26, m: 'main' }); k.lathe([[1.74, -.36], [1.84, -.3], [1.84, .3], [1.74, .36]], { axis: 'x', n: 26, m: 'metal' }) })
    k.mirror(() => k.at(2.2, 8.4, 1.2, () => slice(k, [[-1.5, -1.0], [1.5, -1.0], [.9, 1.1], [.3, 1.5], [-.3, 1.5], [-.9, 1.1]], .5, { m: 'frame', b: .1 })))
    for (const x of [-.9, -.3, .3, .9]) k.tube([[x, 9.4, -.4], [x, 10.1, -1.0], [x, 9.6, -2.0], [x, 8.5, -2.6]], .27, { m: x * x > .5 ? 'trim' : 'panel' })
    k.at(-1.0, 8.9, -3.3, () => { k.lathe([[0, -1.5], [.8, -1.5], [.92, -1.3], [.92, 1.3], [.8, 1.5], [0, 1.5]], { axis: 'z', n: 16, m: 'trim', hi: [1, 3] }); for (const z of [-.7, .7]) k.lathe([[.92, z - .12], [1.02, z - .06], [1.02, z + .06], [.92, z + .12]], { axis: 'z', n: 16, m: 'frame' }) }); k.at(1.05, 8.5, -3.2, () => pile(k, [[-.3, 1.5, 2.6], [.7, 1.5, 2.6], [1.0, 1.1, 2.2, 0, true]], { m: 'panel' }))
    // five bright pipes at the left of its tail
    k.at(2.2, 7.6, -5.0, () => { k.box(1.1, .6, 2.2, { m: 'frame', b: .1 }); for (let i = 0; i < 5; i++) k.at((i % 2) * .2, .2, -.95 + i * .46, () => { k.lathe([[.24, 0], [.24, 2.5 - i * .1], [.15, 2.5 - i * .1], [.15, 2.0], [0, 2.0]], { n: 10, m: 'metal', hi: [1] }) }, [-.3, 0, -.22]) }); k.at(-2.2, 6.6, -5.0, () => k.lathe([[0, -1.1], [.6, -1.1], [.72, -.9], [.72, .9], [.6, 1.1], [0, 1.1]], { n: 14, m: 'rubber', hi: [1, 3] }))
    // the head hangs low in front: a roll of iron, a face of round bars, eyes, and the horns
    k.at(0, 6.0, 4.1, () => {
      k.box(3.9, 3.4, 1.4, { m: 'frame', b: .24 }); k.at(0, 1.75, .3, () => { k.lathe([[0, -1.7], [.8, -1.7], [.95, -1.5], [.95, 1.5], [.8, 1.7], [0, 1.7]], { axis: 'x', n: 18, m: 'trim', hi: [1, 3] }); for (const x of [-.9, .9]) k.at(x, 0, 0, () => k.lathe([[.94, -.15], [1.05, -.08], [1.05, .08], [.94, .15]], { axis: 'x', n: 18, m: 'panel' })) })
      // the brow with its red stripe
      k.at(0, .75, .95, () => { pile(k, [[-.4, 3.6, 1.1], [.3, 3.3, .9], [.45, 3.0, .7, 0, true]], { m: 'trim' }); k.at(0, 0, .52, () => k.box(1.9, .34, .14, { m: 'rubber', b: .04 })); k.at(0, 0, .6, () => k.lathe([[.32, -.05], [.32, .08], [0, .12]], { axis: 'z', n: 12, m: 'accent' })) })
      for (let i = 0; i < 9; i++) k.tube([[(i - 4) * .4, .35, 1.05], [(i - 4) * .41, -.2, 1.62], [(i - 4) * .4, -1.1, 1.55], [(i - 4) * .36, -1.9, .85]], .19, { m: i % 2 ? 'trim' : 'metal', n: 8, step: 4 })
      k.at(0, -2.0, .5, () => k.box(3.6, .5, 1.3, { m: 'frame', b: .12 }))
      k.mirror(() => { lamp(k, 1.95, -.5, 1.0, .36); k.at(1.95, .55, .7, () => k.lathe([[.55, -.35], [.55, .35], [.4, .5]], { axis: 'x', n: 12, m: 'panel', hi: [1] })); taper(k, [[2.1, .55, .7, .5], [3.0, .3, .95, .46], [3.55, .6, 1.7, .36], [3.4, 1.4, 2.35, .2], [3.1, 2.0, 2.5, .04]], { m: 'accent', ref: [0, 0, 1] }) })
    }, [0, 0, 0], 1.14)
    // the arm that carries the hammer
    k.at(-3.3, 8.7, -.6, () => { k.lathe([[0, -1.9], [.95, -1.9], [1.1, -1.7], [1.1, .9], [0, .9]], { axis: 'x', n: 16, m: 'panel', hi: [1] }); k.at(-1.4, .8, 0, () => slice(k, [[-1.4, -1.2], [1.4, -1.2], [1.9, 1.0], [-1.9, 1.0]], .7, { m: 'frame', b: .12 })) })
  })
  // the hammer: a steam cylinder in a frame of plates, four rods with springs, and the flat blade
  const gun = rig.add('main', rig.node(frame, [-4.7, 11.0, -.9], [-.1, 0, 0]), k => {
    pile2(k, 2.7, 2.9, -3.6, 1.0, 'trim'); k.at(0, 1.35, -1.6, () => { k.lathe([[0, -1.8], [.85, -1.8], [1.0, -1.6], [1.0, 1.6], [.85, 1.8], [0, 1.8]], { axis: 'z', n: 16, m: 'metal', hi: [1, 3] }) }); for (const z of [-2.6, -.6]) k.at(0, 0, z, () => k.box(2.95, 3.1, .4, { m: 'panel', b: .1 })); k.at(-1.4, 0, -1.6, () => k.box(.14, .6, 3.2, { m: 'rubber', b: .04 })); k.at(1.4, 0, -1.6, () => k.box(.14, .6, 3.2, { m: 'rubber', b: .04 }))
    k.at(0, -.1, 1.3, () => { k.box(3.3, 3.5, .5, { m: 'trim', b: .16 }); k.at(0, 0, .26, () => k.box(2.0, 2.2, .1, { m: 'ink', b: .1 })) }); k.at(0, -1.7, -1.4, () => k.box(1.2, .6, 3.4, { m: 'frame', b: .12 }))
    k.moving('recoil', [0, 0, 0], () => {
      for (const x of [-.95, .95]) for (const y of [-.95, .8]) k.at(x, y, 1.3, () => { k.rod(.19, 5.2, { m: 'metal', n: 8 }); k.at(0, 0, 4.9, () => k.rod(.3, .5, { m: 'panel', n: 8 })) }); k.at(0, .15, 1.4, () => { k.rod(.42, 3.0, { m: 'panel', n: 12 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, .6 + i * .34, () => k.lathe([[.4, -.12], [.62, 0], [.4, .12]], { axis: 'z', n: 12, m: 'metal' })) }) })
      for (const z of [3.9, 5.7]) k.at(0, -.05, z, () => k.box(2.5, 2.4, .36, { m: z > 5 ? 'panel' : 'trim', b: .12 }))
      skin(k, [[4.2, .6, .42], [6.2, .62, .4], [8.8, .62, .34], [9.4, .74, .3], [10.6, .52, .05]].map(([z, w, h]) => [[-w, -.1 - h, z], [w, -.1 - h, z], [w, -.1 + h, z], [-w, -.1 + h, z]]), { m: 'metal', hi: [] }); k.at(0, .3, 7.4, () => k.box(.4, .12, 2.6, { m: 'trim', b: .04 }))
    })
  })
  rig.main = { ...gun, mouth: [[0, -.1, 10.6]] }
  // the flame thrower on a swivel at the left of its head
  const fire = rig.add('secondary', rig.node(frame, [3.7, 5.4, 3.6], [0, .12, 0]), k => { ball(k, .8, { m: 'panel', n: 14 }); k.at(.2, .1, .3, () => { k.lathe([[0, -1.0], [.62, -.95], [.78, -.7], [.78, .7], [.6, .95], [.36, 1.0], [.36, 1.9], [.5, 2.0], [.5, 2.5], [.34, 2.5], [.3, 2.0], [0, 2.0]], { axis: 'z', n: 14, m: 'trim', hi: [2, 8] }); k.lathe([[.8, -.3], [.86, -.24], [.86, .24], [.8, .3]], { axis: 'z', n: 14, m: 'rubber' }) }); k.tube([[.1, .5, -.4], [-.5, 1.2, -.8], [-1.2, 1.0, -1.2]], .16, { m: 'frame' }) })
  rig.second = { ...fire, mouth: [[.2, .1, 2.8]] }
} }
/** A block with cut corners that lies along Z, from z0 to z1. */
function pile2(k, w, h, z0, z1, m) { const p = [[-.5, -.3], [-.32, -.5], [.32, -.5], [.5, -.3], [.5, .3], [.32, .5], [-.32, .5], [-.5, .3]], at = (z, c) => p.map(([x, y]) => [x * w * c, y * h * c, z]); skin(k, [at(z0, .86), at(z0 + .2, 1), at(z1 - .2, 1), at(z1, .9)], { m, hi: [] }) }

// ---------------------------------------------------------------- what the people are made of
const MAN = { scale: .3, hip: [.9, 4.55], a: 1.98, b: 1.92, h: .85, foot: [1.4, 1.0, -.8], waist: 4.95, neck: 3.1, headZ: .12, shoulder: [2.0, 2.6, 0], arm: [1.95, 1.95], chest: .32, stride: 5.2, lift: .7, toe: 2 }
const WOMAN = { ...MAN, hip: [.78, 4.75], a: 2.08, b: 2.02, foot: [1.15, .9, -.75], waist: 5.15, neck: 2.95, shoulder: [1.6, 2.45, 0], arm: [1.85, 1.85], chest: .28 }
/** Cloth on a limb or a body, from its joint down: [how far down, forward, half width, front, back]. */
const cloth = (k, rows, o = {}) => { const S = limb(rows); hide(k, S, { m: 'main', n: 14, seg: 2, ...o }); return S }
/** A boot below the ankle. */
const boot = (k, h, m = 'rubber', w = .56, l = 1.5) => { const p = both([[w * .7, -.8], [w * .95, -.4], [w * .88, .1], [w * 1.05, l * .5], [w * .9, l * .82], [w * .4, l]]); k.loft([{ y: -h, p: scaled(p, 1.08) }, { y: -h + .2, p: scaled(p, 1.1) }], { m: 'ink' }); k.loft([{ y: -h + .18, p }, { y: -h + .46, p }, { y: -h * .3, p: scaled(p, .92, .7, 0, -.12) }, { y: .12, p: scaled(p, .86, .54, 0, -.2), hi: true }], { m, soft: true }) }
/** A face with eyes, brows and a nose. w: how wide. */
const face = (k, { w = 1, brow = 'rubber', lips } = {}) => {
  stack(k, [[-.5, .46 * w, .5, -.1], [.5, .44 * w, .5, -.04]], { m: 'accent' })
  stack(k, [[.18, .22 * w, .28, .42], [.32, .42 * w, .5, .28], [.7, .64 * w, .76, .12], [1.15, .75 * w, .88, .03], [1.6, .73 * w, .87, -.03], [1.9, .5 * w, .62, -.06]], { m: 'accent', n: 16 })
  k.at(0, .96, .9, () => k.loft([{ y: -.18, p: both([[.15, -.1], [.13, .2], [0, .25]]) }, { y: .3, p: both([[.07, -.1], [.05, .04], [0, .06]]) }], { m: 'accent' }))
  k.mirror(() => { k.at(.3 * w, 1.12, .84, () => k.box(.24, .16, .12, { m: 'ink', b: .03 }), [0, .34, 0]); k.at(.33 * w, 1.36, .84, () => k.box(.4, .1, .16, { m: brow, b: .03 }), [0, .34, -.08]) }); if (lips) k.at(0, .56, .86, () => k.box(.34, .1, .1, { m: lips, b: .02 }))
}
/** Hair to the jaw: a cap of it and a lock before each ear. */
const bob = (k, m, low = .1) => { stack(k, [[low, .56, .4, -.42], [low + .3, .76, .6, -.36], [1.0, .88, .78, -.24], [1.5, .9, .92, -.12], [1.95, .76, .84, -.06], [2.1, .5, .56, -.06, true]], { m, n: 16 }); k.mirror(() => taper(k, [[.5, 1.78, .66, .16, .2], [.76, 1.4, .5, .17, .3], [.82, .9, .32, .17, .34], [.7, low + .1, .24, .12, .24], [.58, low - .1, .3, .03, .05]], { m, ref: [1, 0, 0] })) }
const gloves = (m, s = .72) => ({ hand: k => hand(k, { m, back: null, k: s }), fist: k => shut(k, { m, back: null, k: s }) })
/** The same person with an arm band on one arm: 0 the right one, 1 the left one (they are drawn in this order). */
const banded = (D, arm) => { let i = 0; return { ...D, upper(k, a) { D.upper(k, a); if (i++ === arm) D.band(k, a) } } }
/** Moves a person of trooper() to the side. */
const beside = (t, x, z) => { t.p.frame.parent.position.set(x, 0, z); return t }
/** A beast on four legs beside a person. x: where it stands, z: its shoulders and hips, h: how high its joints are, w: how far its feet are apart, a, b: [front, hind] thigh and shin. */
const beast = (rig, { x, z: [zf, zb], h: [hf, hb], w, a, b, foot = .2, stride = 1.9 }, make) => walk(rig, 'soviet', { stride, duty: .62, lift: .22, bob: .05, rams: false, legs: [1, -1].flatMap(s => [
  { s, hip: [x + s * w, hf, zf], foot: [x + s * w * 1.06, zf + (s > 0 ? .28 : -.12)], a: a[0], b: b[0], h: foot, bend: -1, yaw: 0, at: s > 0 ? 0 : .5, make: make.fore },
  { s, hip: [x + s * w, hb, zb], foot: [x + s * w * 1.06, zb + (s > 0 ? -.2 : .2)], a: a[1], b: b[1], h: foot, bend: 1, yaw: 0, at: s > 0 ? .5 : 0, make: make.hind },
]) })

// ---------------------------------------------------------------- Anna Kos: red hair under a dark blue beret, a rust scarf over a long green coat, a rifle with a telescope, and beside her the bear Wojtek with saddle bags
const bolt = (k, { wood = 'main', iron = 'metal', scope = true } = {}) => {
  slice(k, [[-2.5, .1], [-2.5, -.75], [-1.0, -.35], [-.1, -.3], [2.9, -.1], [2.9, .22], [-.4, .24], [-1.0, .1]], .36, { m: wood, b: .08 }); k.at(0, .22, -.5, () => k.rod(.19, 6.2, { m: iron, n: 8 })); k.at(0, .22, 5.3, () => k.rod(.25, .4, { m: iron, n: 8 })); k.at(.2, .2, -.3, () => k.lathe([[.08, 0], [.08, .34], [.16, .36], [.16, .54], [0, .56]], { axis: 'x', n: 8, m: iron }), [0, 0, -.5]); k.at(0, -.42, .35, () => k.box(.28, .4, .7, { m: 'frame', b: .06 })); for (const z of [1.6, 2.5]) k.at(0, .1, z, () => k.box(.46, .46, .2, { m: iron, b: .05 }))
  if (scope) { for (const z of [.1, 1.1]) k.at(0, .5, z, () => k.box(.14, .4, .2, { m: 'frame', b: 0 })); k.at(0, .74, -.6, () => k.lathe([[.26, 0], [.26, .5], [.18, .6], [.18, 1.6], [.28, 1.8], [.28, 2.3], [.2, 2.3], [0, 2.25]], { axis: 'z', n: 10, m: 'frame', hi: [4] })) }
}
const anna = {
  ...gloves('accent'),
  bones: { ...WOMAN, look: -.3 },
  thigh(k, a) { cloth(k, [[-.4, 0, .76, .84, .84], [.5, 0, .84, .92, .88], [a, .02, .64, .7, .66]], { m: 'frame' }) },
  shin(k, b) { cloth(k, [[-.2, .02, .64, .7, .66], [.4, 0, .66, .7, .74], [b, 0, .5, .54, .54]], { m: 'frame' }); stack(k, [[-b - .1, .52, .56, -.02], [-1.2, .66, .7, -.02], [-.3, .72, .78, 0], [-.16, .76, .82, 0, true]], { m: 'main' }) },
  boot(k, h) { boot(k, h, 'main') },
  pelvis(k) { cloth(k, [[-.3, 0, 1.2, .92, .94], [.4, 0, 1.36, 1.02, 1.06], [1.0, 0, 1.3, 1.0, 1.0]], { m: 'frame', n: 18 }) },
  // the skirts of the coat
  tail(k) { skin(k, [[.1, 1.24, 1.02], [-1.0, 1.5, 1.24], [-2.7, 1.78, 1.5]].map(([y, w, d], i) => { const f = [[.2 + i * .12, d], [w * .7, d * .84], [w, 0], [w * .74, -d * .86], [.05, -d * 1.0]]; return [...f.map(([x, z]) => [x, y, z]), ...[...f].reverse().map(([x, z]) => [x * .9, y, z * .9])] }), { m: 'panel', hi: [] }) },
  torso(k) {
    cloth(k, [[-3.0, 0, .6, .5, .5], [-2.75, 0, 1.3, .8, .8], [-2.3, 0, 1.55, 1.04, .98], [-1.5, .04, 1.44, 1.14, 1.0], [-.6, 0, 1.18, .96, .9], [.1, 0, 1.26, 1.02, 1.0]], { m: 'panel', n: 20 })
    stack(k, [[-.12, 1.3, 1.06], [-.06, 1.36, 1.12], [.24, 1.34, 1.1], [.3, 1.28, 1.04, 0, true]], { m: 'rubber', n: 18 }); k.at(0, .1, 1.1, () => k.box(.5, .42, .16, { m: 'metal', b: .05 }))
    front(k, 0, 1.5, 1.06, () => k.plate(rect(.1, 2.2), .1, { m: 'ink', b: 0 }), -.06); k.mirror(() => { front(k, .62, 1.0, 1.0, () => { k.plate(rect(.66, .7, .1), .16, { m: 'panel', b: .05 }) }, -.05); front(k, .66, 2.2, .98, () => k.plate([[-.4, -.5], [.3, -.6], [.1, .8]], .16, { m: 'panel', b: .05 }), -.16) })
    // the scarf: two thick turns and an end that hangs down
    k.at(0, 2.85, .1, () => { k.lathe([[.6, -.35], [1.05, -.25], [1.14, .02], [.9, .2]], { n: 16, m: 'trim', soft: true }); k.at(0, .32, 0, () => k.lathe([[.6, -.2], [.94, -.12], [.96, .16], [.62, .3]], { n: 16, m: 'trim', soft: true }), [.12, 0, .1]) }); front(k, .35, 2.2, 1.1, () => k.plate([[-.4, -.5], [.4, -.6], [.34, .7], [-.2, .8]], .26, { m: 'trim', b: .1 }), -.12)
    // a bag at her side on a strap
    k.tube([[1.1, 2.7, .55], [.3, 1.6, 1.2], [-1.0, .3, 1.0], [-1.45, -.2, .2]], .11, { m: 'main', step: 4 }); k.at(-1.7, -.7, -.1, () => { k.box(.6, 1.2, 1.3, { m: 'main', b: .14 }); k.at(-.3, .3, 0, () => k.box(.14, .6, 1.2, { m: 'main', b: .05 })) })
  },
  head(k) {
    face(k, { w: .94, brow: 'trim', lips: 'trim' })
    // hair to the jaw, and the beret pulled to her right
    bob(k, 'trim')
    k.at(0, 1.72, 0, () => k.lathe([[.9, -.1], [.97, 0], [.92, .14]], { n: 18, m: 'rubber' }), [-.06, 0, .06]); k.at(-.22, 1.95, -.02, () => { stack(k, [[-.12, .9, .98], [.12, 1.3, 1.24, -.04], [.36, 1.26, 1.18, -.06], [.58, .8, .8, -.08], [.66, .3, .3, -.08]], { m: 'rubber', n: 18 }) }, [.02, 0, .22]); k.at(.42, 2.0, .92, () => k.box(.38, .42, .14, { m: 'metal', b: .05 }), [-.2, .3, .1])
  },
  pad(k) { ball(k, .68, { m: 'panel', n: 12, rings: 8 }) },
  upper(k, a) { cloth(k, [[-.2, 0, .6, .62, .62], [a * .5, 0, .58, .6, .6], [a + .1, 0, .5, .52, .52]], { m: 'panel' }) },
  band(k, a) { k.at(0, -a * .5, 0, () => { k.lathe([[.6, -.3], [.67, -.26], [.67, 0]], { n: 12, m: 'trim' }); k.lathe([[.67, 0], [.67, .26], [.6, .3]], { n: 12, m: 'metal' }) }) },
  fore(k, b) { cloth(k, [[-.1, 0, .5, .54, .54], [b * .5, 0, .52, .54, .54], [b - .1, 0, .44, .46, .46]], { m: 'panel' }); k.at(0, -b + .35, 0, () => k.lathe([[.46, -.2], [.54, -.14], [.54, .2], [.46, .26]], { n: 12, m: 'panel', hi: [2] })) },
}
/** A fringe of hair on both sides of a beast. u: [where it starts, how far each tuft reaches], v: [from, to] around it. */
const tufts = (k, S, [u, l], [v0, v1], n, h, m) => { for (const s of [1, -1]) for (let i = 0; i < n; i++) { const w = (v1 - v0) / n, v = v0 + w * i; cover(k, S, { u: [u + .25, u - l], v: [p => s * (v + w * .5 * p), p => s * (v + w * (1 - p * .5))], h: .03, tip: h, m, b: .02, na: 2, nb: 2, sink: .05, worn: false }) } }
/** A bear: x to the side of the middle. Brown fur, a pale snout, green bags on straps, a band in white and red on its leg. */
function bear(rig, x) {
  let n = 0
  const fore = {
    thigh(k, a) { if (n++) k.at(0, -a + .05, .02, () => { k.lathe([[.3, -.02], [.37, 0], [.37, .16]], { n: 14, m: 'metal' }); k.lathe([[.37, .16], [.37, .32], [.3, .34]], { n: 14, m: 'trim' }) }); cloth(k, [[-.45, .02, .3, .34, .36], [a * .4, .02, .33, .36, .36], [a + .08, 0, .25, .27, .27]]) },
    shin(k, b) { cloth(k, [[-.1, 0, .25, .27, .27], [b * .5, .02, .25, .26, .26], [b + .06, .02, .24, .25, .25]]) },
    foot(k, h) { paw(k, h, .27, .4, 'main', 'ink') },
  }, hind = { ...fore, thigh(k, a) { cloth(k, [[-.5, 0, .32, .5, .48], [a * .4, .06, .36, .46, .44], [a + .08, .02, .25, .28, .28]]) } }
  const frame = beast(rig, { x, z: [.95, -1.05], h: [1.42, 1.4], w: .46, a: [.68, .66], b: [.66, .66] }, { fore, hind })
  rig.add('body', frame, k => k.at(x, 0, 0, () => {
    const S = form([[0, 1.5, -1.85, .16, .2, .2], [0, 1.62, -1.6, .56, .5, .54], [0, 1.62, -.9, .78, .68, .74], [0, 1.6, .0, .76, .68, .76], [0, 1.72, .75, .74, .8, .8], [0, 1.88, 1.35, .54, .64, .64], [0, 1.98, 1.7, .42, .48, .48]]); hide(k, S, { m: 'main', n: 18 }); tufts(k, S, [1.5, .5], [1.0, 2.5], 3, .08, 'main'); tufts(k, S, [4.0, .4], [1.2, 2.6], 3, .1, 'main'); k.at(0, 1.75, -1.85, () => ball(k, .16, { m: 'main', n: 8, rings: 5 }))
    // the bags: a roll over the back, a big one with a flap and a small one with a cross
    cover(k, S, { u: [1.35, 3.0], v: [-1.0, 1.0], h: .1, m: 'panel', nb: 8 }); for (const u of [1.6, 2.75, 4.4]) cover(k, S, { u: [u - .05, u + .05], v: [0, PI * 2 - .001], h: .08, m: 'frame', na: 1, nb: 18, b: .02 })
    k.mirror(() => { k.at(.92, 1.5, -.4, () => { k.box(.42, .8, 1.2, { m: 'panel', b: .1 }); k.at(.2, .2, 0, () => k.box(.12, .46, 1.26, { m: 'panel', b: .05 })); for (const z of [-.32, .32]) k.at(.27, .05, z, () => k.box(.06, .62, .12, { m: 'main', b: 0 })) }, [0, 0, .1]); k.at(.86, 1.72, .72, () => { k.box(.3, .5, .62, { m: 'panel', b: .08 }); k.at(.16, 0, 0, () => { k.box(.06, .3, .1, { m: 'trim', b: 0 }); k.box(.06, .1, .3, { m: 'trim', b: 0 }) }) }) })
  }))
  // the band on its right fore leg hangs on the shoulder
  rig.add('body', rig.node(frame, [x, 2.02, 1.62], [.08, -.38, 0]), k => {
    const H = form([[0, .0, -.35, .4, .44, .44], [0, .06, .05, .5, .48, .46], [0, .02, .42, .42, .42, .4], [0, -.1, .72, .27, .27, .28], [0, -.14, 1.05, .19, .19, .2], [0, -.14, 1.2, .1, .12, .12]]); hide(k, H, { m: 'main', n: 16 }); hide(k, H, { m: 'accent', n: 12, a: 3.5, b: 4.7, d: .02 }); tufts(k, H, [.75, .35], [.5, PI], 5, .1, 'main'); k.at(0, .0, 1.2, () => k.box(.2, .15, .14, { m: 'ink', b: .05 })); k.at(0, -.3, 1.0, () => k.box(.26, .05, .3, { m: 'ink', b: 0 }))
    k.mirror(() => { k.at(.38, .42, -.02, () => { k.lathe([[.2, -.06], [.22, 0], [.2, .08], [0, .08]], { axis: 'z', n: 12, m: 'main', hi: [] }); k.lathe([[.12, .09], [0, .09]], { axis: 'z', n: 10, m: 'frame' }) }, [0, .3, 0]); k.at(.24, .16, .6, () => ball(k, .07, { m: 'ink', n: 8, rings: 5 })) })
  })
  return frame
}
/** A paw with claws. */
const paw = (k, h, w, l, m, claw) => { k.at(0, -h, 0, () => { stack(k, [[0, w, w * 1.05, l * .22], [h * .5, w * 1.02, w * 1.1, l * .2], [h * 1.1, w * .84, w * .8, .02]], { m, n: 12 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * w * .44, h * .28, l * .2 + w * .98, () => k.box(w * .26, h * .34, w * .4, { m: claw, b: .01 })) }) }) }
models['iron-harvest.polania.anna-kos'] = { paint: { main: '#7d4e2d', frame: '#34373d', trim: '#bf5f2c', panel: '#5a6644', metal: '#a7a9a8', rubber: '#2b3350', glow: '#ffd98a', accent: '#ecc39d', ink: '#0e0c0b', glass: '#cfe3e6' }, build(rig, u) { bear(rig, 1.35); return beside(trooper(rig, u, banded(anna, 1), { two: { at: [-1.0, .85, 1.95], rot: [.06, .5, 0], draw: k => bolt(k), grip: [0, -.4, -.4], grip2: [0, -.2, 2.0], mouth: [[0, .22, 5.8]] } }), -1.25, .75) } }

// ---------------------------------------------------------------- Olga Morozova: blond, a black cap with a gold star, a wine-red leather jacket with a scarlet collar, a gun with a drum, a sabre, and the tiger Changa
const olga = {
  ...gloves('rubber'),
  bones: { ...WOMAN, look: -.3 },
  thigh(k, a) { cloth(k, [[-.4, 0, .76, .84, .84], [.5, 0, .84, .92, .88], [a, .02, .62, .68, .66]], { m: 'frame' }); k.at(.8, -a * .45, 0, () => k.box(.1, 2.1, .22, { m: 'trim', b: .03 }), [0, 0, -.06]) },
  shin(k, b) { cloth(k, [[-.2, .02, .62, .68, .66], [.4, 0, .62, .66, .7], [b, 0, .5, .54, .54]], { m: 'frame' }); stack(k, [[-b - .1, .5, .54, -.02], [-1.2, .64, .68, -.04], [-.2, .72, .78, 0], [.12, .74, .84, .04, true]], { m: 'rubber' }) },
  boot(k, h) { boot(k, h, 'rubber', .52) },
  pelvis(k) { cloth(k, [[-.3, 0, 1.2, .92, .94], [.4, 0, 1.36, 1.02, 1.08], [1.0, 0, 1.3, 1.0, 1.0]], { m: 'frame', n: 18 }); k.at(1.3, -.1, -.1, () => { slice(k, [[.6, .1], [.5, .4], [-1.8, -.9], [-4.0, -2.9], [-4.1, -3.2], [-1.8, -1.4]], .22, { m: 'rubber', b: .06 }); k.at(0, .32, .9, () => k.rod(.14, .9, { m: 'metal', n: 8 }), [-.5, 0, 0]); k.at(0, .26, .75, () => k.box(.5, .4, .12, { m: 'metal', b: .04 }), [-.5, 0, 0]) }, [0, -.12, .12]) },
  torso(k) {
    cloth(k, [[-3.0, 0, .56, .48, .48], [-2.75, 0, 1.28, .78, .78], [-2.3, 0, 1.52, 1.02, .96], [-1.6, .06, 1.42, 1.16, .98], [-.7, 0, 1.12, .92, .86], [0, 0, 1.26, 1.0, 1.0], [.45, 0, 1.42, 1.12, 1.12]], { m: 'panel', n: 20 })
    stack(k, [[-.56, 1.44, 1.14], [-.5, 1.5, 1.2], [-.3, 1.46, 1.16], [-.24, 1.4, 1.1, 0, true]], { m: 'trim', n: 20 })
    // the shirt in the open collar, the scarlet lapels, two rows of gold buttons
    front(k, 0, 2.62, .86, () => k.plate([[-.42, -.3], [.42, -.3], [0, 1.0]], .2, { m: 'accent', b: 0 }), -.2); k.mirror(() => { front(k, .5, 2.55, .98, () => k.plate([[-.06, -.5], [.8, -.3], [1.0, .3], [.3, .56], [-.4, 1.05], [-.5, .9]], .2, { m: 'trim', b: .06 }), -.2); for (const [x, y] of [[.42, 1.5], [.36, .95], [.42, .4]]) k.at(x, y, 1.14 - (1.5 - y) * .1, () => k.lathe([[.13, -.05], [.13, .06], [0, .1]], { axis: 'z', n: 8, m: 'metal' })) }); k.at(-.02, .8, 1.06, () => k.box(.09, 2.2, .1, { m: 'trim', b: 0 }), [-.06, 0, .02])
    k.lathe([[.56, 2.6], [.86, 2.72], [.92, 3.05], [.74, 3.12]], { n: 16, m: 'trim', from: .4 })
  },
  head(k) {
    face(k, { w: .92, brow: 'metal', lips: 'trim' })
    bob(k, 'metal', .35)
    // the cap: a boat turned over, a turned-up edge around it and a ridge along the top
    const c = (y, w, l, z = 0) => ({ y, p: scaled(both([[0, l], [w * .5, l * .86], [w * .86, l * .5], [w, 0], [w * .86, -l * .5], [w * .5, -l * .86], [0, -l]]), 1, 1, 0, z) })
    k.at(0, 1.68, -.04, () => { k.loft([c(.4, .84, 1.06), c(.85, .8, 1.04), c(1.1, .62, .98), { ...c(1.22, .22, .86), hi: true }], { m: 'rubber' }); k.loft([c(-.06, .9, 1.02), c(.0, .96, 1.08), c(.62, 1.0, 1.16), { ...c(.7, .92, 1.08), hi: true }], { m: 'rubber' }); k.at(0, .34, 1.12, () => k.lathe([[.3, -.1], [.3, .08], [0, .16]], { axis: 'z', n: 5, m: 'metal' }), [-.12, 0, 0]) }, [-.16, 0, .1])
  },
  pad(k) { ball(k, .66, { m: 'panel', n: 12, rings: 8 }); k.at(-.1, .5, 0, () => k.box(1.0, .16, .6, { m: 'trim', b: .06 }), [0, 0, -.5]) },
  upper(k, a) { cloth(k, [[-.2, 0, .58, .6, .6], [a * .5, 0, .56, .58, .58], [a + .1, 0, .48, .5, .5]], { m: 'panel' }) },
  fore(k, b) { cloth(k, [[-.1, 0, .48, .52, .52], [b * .5, 0, .5, .52, .52], [b - .5, 0, .46, .48, .48]], { m: 'panel' }); stack(k, [[-b, .4, .42], [-b + .62, .52, .54], [-b + .7, .48, .5, 0, true]], { m: 'rubber' }) },
}
/** A short gun with a drum under it. */
const drum = k => { slice(k, [[-2.4, .05], [-2.4, -.8], [-.9, -.4], [-.2, -.4], [.5, -.24], [.5, .16], [-.9, .16]], .36, { m: 'panel', b: .08 }); k.at(0, .16, -.7, () => k.box(.44, .44, 2.2, { m: 'rubber', b: .1 })); k.at(0, .16, .9, () => { k.box(.46, .5, 2.4, { m: 'rubber', b: .12 }); k.one(() => { for (let i = 0; i < 4; i++) for (const s of [1, -1]) k.at(s * .23, .04, -.75 + i * .5, () => k.box(.05, .2, .3, { m: 'ink', b: 0 })) }) }); k.at(0, .16, 2.0, () => k.rod(.2, .6, { m: 'rubber', n: 8 })); k.at(0, -.72, .5, () => k.lathe([[0, -.24], [.6, -.24], [.68, -.16], [.68, .16], [.6, .24], [.2, .24], [.2, .32], [0, .32]], { axis: 'z', n: 16, m: 'rubber', hi: [1, 3] })) }
/** A tiger, x to the side of the middle: stripes from its back down, a pale belly, a ruff at the cheeks. */
function tiger(rig, x) {
  const bands = (k, S, list, m = 'ink') => { for (const [u, v0, v1, w] of list) for (const s of [1, -1]) cover(k, S, { u: [q => u - w * (1 - q * .85) + Math.sin(q * 5) * w * .5, q => u + w * (1 - q * .85) + Math.sin(q * 5) * w * .5], v: [s * v0, s * v1], h: .025, m, b: .01, na: 1, nb: 6, sink: .02, worn: false }) }
  const fore = {
    thigh(k, a) { const S = cloth(k, [[-.4, .02, .24, .3, .32], [a * .4, .02, .26, .3, .3], [a + .06, 0, .18, .2, .2]]); for (const u of [.9, 1.35, 1.75]) cover(k, S, { u: [q => u - .1 * Math.sin(q * PI), q => u + .1 * Math.sin(q * PI)], v: [.2, 2.7], h: .025, m: 'ink', b: .01, na: 1, nb: 6, sink: .02, worn: false }) },
    shin(k, b) { const S = cloth(k, [[-.08, 0, .18, .2, .2], [b * .5, .02, .17, .19, .19], [b + .05, .02, .17, .18, .18]]); for (const u of [.5, .95]) cover(k, S, { u: [q => u - .12 * Math.sin(q * PI), q => u + .12 * Math.sin(q * PI)], v: [.2, 2.7], h: .025, m: 'ink', b: .01, na: 1, nb: 6, sink: .02, worn: false }) },
    foot(k, h) { paw(k, h, .23, .34, 'accent', 'main') },
  }, hind = { ...fore, thigh(k, a) { const S = cloth(k, [[-.45, 0, .26, .44, .44], [a * .4, .06, .3, .4, .4], [a + .06, .0, .18, .22, .22]]); for (const u of [.7, 1.15, 1.6]) cover(k, S, { u: [q => u - .12 * Math.sin(q * PI), q => u + .12 * Math.sin(q * PI)], v: [.1, 2.9], h: .025, m: 'ink', b: .01, na: 1, nb: 6, sink: .02, worn: false }) } }
  const frame = beast(rig, { x, z: [.85, -1.15], h: [1.36, 1.36], w: .38, a: [.68, .66], b: [.62, .64], foot: .18, stride: 2.1 }, { fore, hind })
  rig.add('body', frame, k => k.at(x, 0, 0, () => {
    const S = form([[0, 1.42, -1.8, .14, .16, .16], [0, 1.52, -1.55, .44, .4, .42], [0, 1.54, -.9, .56, .5, .52], [0, 1.52, 0, .56, .5, .56], [0, 1.6, .7, .6, .6, .62], [0, 1.74, 1.25, .46, .52, .54], [0, 1.84, 1.55, .38, .42, .44]]); hide(k, S, { m: 'main', n: 18 }); cover(k, S, { u: [1.2, 5.6], v: [PI - .85, PI + .85], h: .02, m: 'accent', b: .01, sink: .02, worn: false, na: 10 })
    bands(k, S, [[1.15, .05, 1.5, .1], [1.6, .05, 2.0, .11], [2.05, .05, 2.05, .11], [2.5, .05, 2.05, .11], [2.95, .05, 2.05, .11], [3.4, .05, 1.95, .11], [3.85, .05, 1.8, .11], [4.35, .05, 1.7, .1], [4.85, .05, 1.8, .1]])
    // its tail, in rings
    const T = form([[0, 1.55, -1.7, .13, .13, .13], [0, 1.3, -2.15, .12, .12, .12], [-.1, .8, -2.45, .11, .11, .11], [-.2, .5, -2.85, .11, .11, .11], [-.3, .7, -3.2, .1, .1, .1], [-.3, 1.0, -3.25, .04, .04, .04]]); hide(k, T, { m: 'main', n: 10 }); for (const u of [1, 1.7, 2.4, 3.1, 3.7]) hide(k, T, { m: 'ink', n: 10, a: u, b: u + .28, d: .02, seg: 4 }); hide(k, T, { m: 'ink', n: 10, a: 4.3, b: 5, d: .02 })
    k.at(0, 2.05, -.1, () => k.box(.9, .16, 1.0, { m: 'panel', b: .06 })); k.mirror(() => k.at(.62, 1.65, -.1, () => { k.box(.22, .56, .7, { m: 'panel', b: .07 }); k.at(.12, .12, 0, () => k.box(.08, .34, .74, { m: 'panel', b: .03 })); k.at(.18, -.02, 0, () => k.box(.05, .1, .1, { m: 'metal', b: .01 })) })); cover(k, S, { u: [5.35, 5.5], v: [0, PI * 2 - .001], h: .05, m: 'trim', na: 1, nb: 18, b: .02 })
  }))
  rig.add('body', rig.node(frame, [x, 2.0, 1.5], [.1, -.42, 0]), k => k.at(0, 0, 0, () => {
    const H = form([[0, 0, -.3, .36, .38, .38], [0, .06, .08, .48, .44, .44], [0, .03, .42, .42, .4, .4], [0, -.08, .66, .28, .26, .28], [0, -.13, .84, .21, .18, .2], [0, -.14, .93, .1, .1, .1]]), mark = (u, v, w, m = 'ink', h = .03) => { for (const s of [1, -1]) cover(k, H, { u: [q => u - w * Math.sin(q * PI) - .01, q => u + w * Math.sin(q * PI) + .01], v: [s * v[0], s * v[1]], h, m, b: .01, na: 1, nb: 6, sink: .02, worn: false }) }; hide(k, H, { m: 'main', n: 18 })
    // a pale muzzle, pale cheeks with a ruff, stripes on the brow and the cheeks, pale spots over the eyes
    hide(k, H, { m: 'accent', n: 14, a: 3.25, b: 5, d: .015 }); k.mirror(() => k.at(.1, -.2, .84, () => ball(k, .15, { m: 'accent', n: 10, rings: 6 }))); k.at(0, -.05, .95, () => k.box(.17, .1, .1, { m: 'trim', b: .03 })); k.at(0, -.18, .97, () => k.box(.03, .12, .04, { m: 'ink', b: 0 }))
    for (const s of [1, -1]) cover(k, H, { u: [.6, 2.7], v: [p => s * (1.75 - p * .1), s * (PI - .1)], h: .05, bulge: .06, m: 'accent', b: .03, na: 5, nb: 5, sink: .03, worn: false }); tufts(k, H, [.75, .55], [1.35, 3.0], 5, .22, 'accent')
    mark(1.15, [1.4, 2.6], .06, 'ink', .13); mark(1.75, [1.4, 2.4], .055, 'ink', .13); mark(2.25, [1.45, 2.1], .05, 'ink', .11); mark(.7, [.5, 1.5], .08); mark(1.25, [.12, .95], .06); mark(1.6, [.08, .7], .05); mark(1.92, [.06, .5], .045); mark(2.2, [.05, .32], .04); mark(2.32, [.55, 1.12], .1, 'accent', .03)
    k.mirror(() => { k.at(.33, .43, -.02, () => { k.lathe([[.17, -.06], [.19, 0], [.17, .07], [0, .07]], { axis: 'z', n: 12, m: 'main', hi: [] }); k.lathe([[.11, .08], [0, .08]], { axis: 'z', n: 10, m: 'accent' }) }, [0, .3, -.2]); k.at(...H(2.62, .95, 0), () => { ball(k, .09, { m: 'ink', n: 8, rings: 5 }); k.at(0, 0, .045, () => ball(k, .062, { m: 'metal', n: 8, rings: 5 })); k.at(0, 0, .09, () => ball(k, .03, { m: 'ink', n: 6, rings: 4 })) }, [-.35, .5, 0]) })
  }, [0, 0, 0], 1.22))
  return frame
}
models['iron-harvest.rusviet.olga-morozova'] = { paint: { main: '#de8433', frame: '#474e5a', trim: '#c8382c', panel: '#66332c', metal: '#e2b354', rubber: '#26262a', glow: '#ffd98a', accent: '#f3d2b0', ink: '#141010', glass: '#cfe3e6' }, build(rig, u) { tiger(rig, 1.3); return beside(trooper(rig, u, olga, { two: { at: [-1.0, .95, 1.75], rot: [-.06, .42, 0], draw: drum, grip: [0, -.45, -.5], grip2: [0, -.2, 1.3], mouth: [[0, .16, 2.7]] } }), -1.2, .7) } }

// ---------------------------------------------------------------- Engineer: a Polanian in shirt sleeves and a pale vest, a flat cap, a pack as big as his back with a rolled blanket on top, a shovel and a revolver
const sapper = {
  ...gloves('accent', .78),
  bones: { ...MAN, chest: .1, look: -.24 },
  thigh(k, a) { cloth(k, [[-.4, 0, .9, 1.0, .98], [.6, 0, 1.12, 1.16, 1.06], [a, .02, .84, .92, .84]], { m: 'frame' }) },
  shin(k, b) { cloth(k, [[-.25, .02, .84, .92, .84], [.35, .02, .88, .94, .88], [.8, 0, .64, .68, .66]], { m: 'frame' }); k.one(() => { for (let i = 0; i < 4; i++) stack(k, [[-b - .1 + i * .34, .58 + i * .02, .62 + i * .02], [-b + .06 + i * .34, .68 + i * .02, .72 + i * .02], [-b + .24 + i * .34, .6 + i * .02, .64 + i * .02]], { m: 'trim', n: 12 }) }) },
  boot(k, h) { boot(k, h, 'rubber', .66, 1.65) },
  pelvis(k) {
    cloth(k, [[-.3, 0, 1.5, 1.1, 1.06], [.4, 0, 1.6, 1.2, 1.14], [1.0, 0, 1.4, 1.1, 1.0]], { m: 'frame', n: 18 }); stack(k, [[-.02, 1.6, 1.22], [.06, 1.68, 1.3], [.42, 1.66, 1.28], [.5, 1.58, 1.2, 0, true]], { m: 'trim', n: 18 }); k.at(0, .24, 1.3, () => k.box(.56, .5, .2, { m: 'metal', b: .06 }))
    k.mirror(() => { for (const [x, z, t] of [[.82, 1.24, .25], [1.42, .82, .85]]) k.at(x, .12, z, () => { k.box(.62, .74, .5, { m: 'trim', b: .1 }); k.at(0, .18, .26, () => k.box(.64, .34, .1, { m: 'trim', b: .04 })) }, [0, t, 0]) }); k.at(1.8, -.75, .1, () => { k.box(.55, 1.2, 1.5, { m: 'trim', b: .14 }); k.at(.28, .25, 0, () => k.box(.14, .7, 1.54, { m: 'trim', b: .05 })) })
  },
  torso(k) {
    cloth(k, [[-3.15, 0, .66, .58, .58], [-2.95, 0, 1.45, .9, .88], [-2.5, 0, 1.84, 1.18, 1.1], [-1.6, 0, 1.78, 1.3, 1.14], [-.7, 0, 1.6, 1.22, 1.06], [0, 0, 1.54, 1.14, 1.04]], { m: 'panel', n: 20 }); front(k, 0, 1.6, 1.22, () => k.plate(rect(.1, 2.3), .1, { m: 'ink', b: 0 }), -.02)
    // the scarf, and the straps of the pack with a strap across
    k.lathe([[.6, 2.7], [.98, 2.8], [1.02, 3.1], [.66, 3.3]], { n: 16, m: 'rubber', soft: true }); k.mirror(() => k.tube([[1.15, 2.95, -.4], [1.12, 2.8, .7], [1.08, 1.7, 1.28], [1.2, .5, 1.12]], .2, { m: 'trim', step: 4 })); k.tube([[-1.3, 2.7, .7], [-.2, 1.8, 1.36], [1.3, .6, 1.12]], .14, { m: 'trim', step: 4 }); k.at(-1.08, 2.0, 1.2, () => k.box(.5, .3, .24, { m: 'metal', b: .05 }))
  },
  back(k) {
    k.at(0, 1.5, -1.95, () => { k.box(2.9, 2.9, 1.5, { m: 'trim', b: .24 }); k.at(0, .7, -.76, () => k.box(3.0, 1.4, .2, { m: 'trim', b: .07 })); k.mirror(() => { k.at(.75, -.2, -.88, () => k.box(.28, 2.2, .14, { m: 'rubber', b: .04 })); k.at(1.65, -.3, .1, () => { k.box(.6, 1.6, 1.1, { m: 'panel', b: .14 }) }) }) })
    // the blanket, wider than his shoulders, tied with two straps
    k.at(0, 3.75, -1.85, () => { k.lathe([[0, -2.35], [.45, -2.35], [.5, -2.28], [.5, -2.2], [.86, -2.3], [.98, -2.1], [.98, 2.1], [.86, 2.3], [.5, 2.2], [.5, 2.28], [.45, 2.35], [0, 2.35]], { axis: 'x', n: 16, m: 'frame', hi: [5] }); for (const x of [-1.1, 1.1]) k.at(x, 0, 0, () => k.lathe([[.96, -.18], [1.06, -.12], [1.06, .12], [.96, .18]], { axis: 'x', n: 16, m: 'rubber' })) })
  },
  head(k) {
    face(k); stack(k, [[.6, .5, .5, -.42], [1.1, .82, .8, -.24], [1.7, .82, .9, -.1]], { m: 'rubber', n: 14 }); k.at(0, .66, .84, () => { k.mirror(() => k.at(.22, 0, 0, () => k.box(.46, .2, .26, { m: 'rubber', b: .07 }), [0, .3, -.24])) })
    // the cap: a band, a flat top that is wider, a peak over the eyes
    k.at(0, 1.62, 0, () => { stack(k, [[-.08, .9, 1.0], [.36, .92, 1.02]], { m: 'trim', n: 16 }); stack(k, [[.3, .94, 1.04], [.6, 1.2, 1.26, .02], [.86, 1.16, 1.2, 0], [.98, .9, .96, -.02, true]], { m: 'frame', n: 16 }); k.at(0, .02, .72, () => k.plate(both([[.78, -.1], [.76, .3], [.44, .7], [0, .84]]), .12, { m: 'rubber', b: .04 }), [.3, 0, 0]); k.at(0, .56, 1.24, () => k.box(.34, .32, .12, { m: 'metal', b: .04 })) }, [-.04, 0, 0])
  },
  pad(k) { ball(k, .8, { m: 'main', n: 12, rings: 8 }) },
  upper(k, a) { cloth(k, [[-.2, 0, .74, .76, .76], [a * .5, 0, .72, .74, .74], [a + .1, 0, .6, .62, .62]], { m: 'main' }) },
  band(k, a) { k.at(0, -a * .55, 0, () => { k.lathe([[.72, -.34], [.8, -.3], [.8, 0]], { n: 12, m: 'glass' }); k.lathe([[.8, 0], [.8, .3], [.72, .34]], { n: 12, m: 'panel' }) }) },
  fore(k, b) { cloth(k, [[-.1, 0, .6, .64, .64], [b * .5, 0, .62, .64, .64], [b - .5, 0, .54, .56, .56]], { m: 'main' }); stack(k, [[-b - .1, .36, .38], [-b + .6, .46, .48]], { m: 'accent' }); k.at(0, -b + .65, 0, () => k.lathe([[.5, -.18], [.64, -.12], [.64, .14], [.52, .2]], { n: 12, m: 'main', hi: [2] })) },
}
const revolver = k => { k.at(0, -.3, -.1, () => k.box(.36, 1.0, .5, { m: 'trim', b: .08 }), [.2, 0, 0]); k.at(0, .34, .5, () => { k.box(.34, .5, 1.2, { m: 'metal', b: .06 }); k.lathe([[0, -.35], [.32, -.35], [.34, -.28], [.34, .28], [.32, .35], [0, .35]], { axis: 'z', n: 10, m: 'metal', hi: [1, 3] }) }); k.at(0, .46, 1.0, () => k.rod(.16, 1.5, { m: 'metal', n: 8 })) }
const spade = k => { k.at(0, 0, -1.5, () => k.rod(.18, 3.6, { m: 'trim', n: 8 })); k.at(0, 0, -1.6, () => k.box(1.0, .3, .3, { m: 'trim', b: .08 })); k.at(0, 0, 1.9, () => { k.rod(.26, .7, { m: 'metal', n: 8 }); k.at(0, -.08, .4, () => k.plate(both([[.5, 0], [.85, .15], [.85, 1.1], [.5, 1.8], [0, 2.2]]), .2, { m: 'metal', b: .07 })) }) }
models['iron-harvest.shared.engineer'] = { paint: { main: '#86a2cc', frame: '#73703f', trim: '#94592f', panel: '#d9cca8', metal: '#a4a9ab', rubber: '#3a2d25', glow: '#ffd98a', accent: '#e6b592', ink: '#100d0b', glass: '#c0302a' }, build: (rig, u) => trooper(rig, u, banded(sapper, 0), { right: { at: [-2.35, .55, 2.0], rot: [.1, .06, 0], draw: revolver, grip: [0, -.3, 0], mouth: [[0, .46, 2.6]] }, left: { at: [2.7, -.1, 1.1], rot: [.5, .5, 0], draw: spade, grip: { at: [0, 0, 0], bar: [0, 0, 1], back: [1, 0, 0] } } }) }

// ---------------------------------------------------------------- William Mason: a man whose head looks out of a steel barrel, on long legs of bare rods with blue shoes, a cannon of a rifle in his right hand
const exo = {
  bones: { scale: .4, hip: [1.45, 5.0], a: 2.25, b: 2.35, h: .95, foot: [2.0, 1.2, -.9], waist: 5.35, neck: 3.6, headZ: 1.5, look: 0, shoulder: [3.15, 3.2, -.2], arm: [2.4, 2.4], chest: .12, stride: 6, lift: .9, toe: 2.4 },
  thigh(k, a) { k.lathe([[0, -.55], [.7, -.55], [.8, -.42], [.8, .42], [.7, .55], [0, .55]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); k.mirror(() => { bar(k, [.55, 0, .1], [.62, -a, .15], .2, 'metal'); k.at(.25, 0, -.5, () => k.lathe([[.3, -a * .62], [.3, -.3], [.18, -.3], [.18, 0]], { n: 10, m: 'trim' })); bar(k, [.25, -a * .6, -.5], [.25, -a, -.3], .13, 'metal') }) },
  shin(k, b) {
    // a blue disc at the knee, long thin rods, a red piston over the shoe
    k.lathe([[0, -.85], [.72, -.85], [.84, -.7], [.84, .7], [.72, .85], [.4, .85], [.4, .98], [0, .98]], { axis: 'x', n: 16, m: 'panel', hi: [1, 3] }); k.mirror(() => { bar(k, [.62, -.2, .35], [.72, -b, .3], .18, 'panel'); bar(k, [.62, -.2, -.35], [.72, -b, -.7], .16, 'panel') }); k.at(0, 0, .5, () => { k.lathe([[.28, -b * .95], [.32, -b * .9], [.32, -b * .45], [.2, -b * .4], [.2, -.3]], { n: 10, m: 'trim', hi: [1] }) }); k.at(0, -b * .5, 0, () => k.box(1.7, .3, .6, { m: 'metal', b: .08 }))
  },
  boot(k, h) {
    const p = both([[.8, -1.5], [1.2, -1.0], [1.2, .9], [.95, 1.9], [.45, 2.3]])
    k.loft([{ y: -h, p }, { y: -h + .3, p }], { m: 'metal' }); k.loft([{ y: -h + .28, p: scaled(p, 1.06) }, { y: -h + .75, p: scaled(p, 1.04) }, { y: -h + .88, p: scaled(p, .96), hi: true }], { m: 'panel' }); k.loft([{ y: -h + .7, p: scaled(p, .82) }, { y: -h + 1.2, p: scaled(p, .6, .5, 0, .1) }], { m: 'frame' }); slice(k, [[1.5, -h + .8], [.3, .8], [-.2, .7], [.2, -h + .8]], .8, { m: 'main' })
  },
  pelvis(k) { k.lathe([[0, -1.0], [.7, -1.0], [.9, -.8], [1.0, -.2], [1.5, 0], [1.5, .35], [1.1, .5]], { n: 16, m: 'frame', hi: [4] }); k.box(4.2, .5, 1.0, { m: 'frame', b: .12 }); k.mirror(() => k.at(2.0, 0, 0, () => ball(k, .55, { m: 'metal', n: 10, rings: 6 }))) },
  torso(k) {
    // the barrel, in hoops that run from front to back
    const S = form([[0, .4, .1, 1.2, 1.1, 1.2], [0, 1.2, .1, 2.2, 1.9, 1.9], [0, 2.4, 0, 2.75, 2.3, 2.3], [0, 3.6, -.1, 2.7, 2.2, 2.25], [0, 4.6, -.3, 2.1, 1.8, 1.8], [0, 5.05, -.4, 1.2, 1.1, 1.1]], [1, 0, 0]); hide(k, S, { m: 'main', n: 24 })
    k.mirror(() => { for (const x of [1.15, 2.05]) k.at(x, 2.55, -.1, () => k.lathe([[2.42 - (x - 1.15) * .5, -.16], [2.62 - (x - 1.15) * .5, -.1], [2.62 - (x - 1.15) * .5, .1], [2.42 - (x - 1.15) * .5, .16]], { axis: 'x', n: 26, m: 'metal', hi: [1] })) })
    // the opening, a silver collar in a V, and red stripes down the middle
    k.at(0, 3.75, 1.35, () => k.box(2.0, 2.0, 1.9, { m: 'frame', b: .4 })); front(k, 0, 1.9, 2.32, () => { k.plate(both([[.95, -.7], [.9, .8], [.5, 1.5]]), .24, { m: 'frame', b: .08 }); for (const x of [-.56, 0, .56]) k.at(x, .22, .2, () => k.box(.26, .1, 1.8, { m: 'trim', b: .03 })); k.at(0, .26, -.42, () => k.lathe([[.42, 0], [.42, .16], [.26, .24], [0, .24]], { n: 14, m: 'metal', hi: [1] })) }, .0)
    k.mirror(() => k.at(.1, 2.75, 2.28, () => k.at(0, 0, 0, () => front(k, 0, 0, 0, () => k.plate([[-.12, .5], [-.12, -.15], [1.15, -1.75], [1.35, -1.2], [.75, -.2]], .5, { m: 'metal', b: .12 })), [-.12, .12, 0])))
    k.lathe([[1.3, .1], [1.5, .25], [1.5, .6], [1.3, .7]], { n: 18, m: 'frame', hi: [1] })
  },
  back(k) {
    // the red box behind his head, the spool on top, and a crane of thin bars at each side
    k.at(0, 5.2, -.75, () => k.box(2.0, .9, 1.3, { m: 'trim', b: .16 })); stack2(k, -.55, 5.6, -.5, .2, .9, [0, 0, 0], 'frame'); lamp(k, 1.3, 5.3, -.1, .36, 'frame')
    k.at(0, 6.0, -1.9, () => { k.lathe([[0, -.45], [1.6, -.45], [1.75, -.3], [1.75, .1], [1.6, .25], [1.25, .25], [1.15, .08], [.8, .08], [.7, .3], [.3, .36], [0, .36]], { n: 24, m: 'main', hi: [1, 3, 7] }); k.lathe([[1.72, -.26], [1.86, -.2], [1.86, .02], [1.74, .08]], { n: 24, m: 'panel' }) }, [.45, 0, 0]); k.at(0, 3.0, -2.6, () => k.box(2.6, 3.2, 1.3, { m: 'frame', b: .25 }))
    k.mirror(() => { truss(k, [1.5, 5.6, -2.0], [2.0, 4.8, -4.3], .5, .6, 4, .12, 'metal'); truss(k, [2.0, 4.7, -4.3], [1.6, 1.6, -3.0], .1, .2, 1, .13, 'metal'); bar(k, [2.0, 5.0, -4.3], [1.9, 2.2, -4.0], .13, 'metal'); bar(k, [1.9, 2.2, -4.0], [1.4, 1.6, -2.9], .13, 'metal') })
  },
  head(k) { k.at(0, 0, 0, () => { face(k, { brow: 'rubber' }); stack(k, [[.6, .5, .56, -.4], [1.2, .8, .78, -.24], [1.7, .82, .88, -.1], [2.05, .7, .78, -.02], [2.25, .4, .5, .06]], { m: 'rubber', n: 14 }); taper(k, [[-.6, 1.6, .5, .2, .3], [-.2, 2.05, .72, .24, .3], [.35, 2.1, .66, .22, .3], [.72, 1.7, .4, .12, .2]], { m: 'rubber', ref: [0, 0, 1] }); k.lathe([[.6, -.7], [.8, -.6], [.8, -.1], [.62, .0]], { n: 14, m: 'panel' }) }, [0, 0, 0], 1.0) },
  pad(k) {
    // hammered steel, like half an egg, its rim blue
    k.at(.5, .1, 0, () => { dome(k, 1.95, 1.75, { m: 'main', n: 20 }); k.lathe([[1.86, -.4], [2.06, -.3], [2.06, .0], [1.9, .14]], { n: 20, m: 'metal', hi: [2] }); k.lathe([[1.7, -.75], [1.96, -.62], [1.96, -.36], [1.8, -.3]], { n: 20, m: 'panel' }); k.lathe([[1.75, -.7], [0, -.4]], { n: 20, m: 'frame' }); k.at(0, 1.45, .75, () => k.lathe([[.4, 0], [.4, .16], [.25, .24], [0, .24]], { n: 12, m: 'frame', hi: [1] }), [.5, 0, 0]) }, [0, 0, -.62])
  },
  upper(k, a) { pile(k, [[-a, .9, 1.0], [0, 1.0, 1.1]], { m: 'frame' }); pile(k, [[-a + .35, 1.5, 1.7], [-a + .6, 1.7, 1.9], [-.7, 1.7, 1.9], [-.5, 1.4, 1.6, 0, true]], { m: 'panel' }); k.at(.86, -a * .52, 0, () => k.one(() => { for (const y of [-.4, 0, .4]) k.at(0, y, 0, () => k.box(.14, .24, 1.4, { m: y ? 'metal' : 'trim', b: .04 })) })) },
  fore(k, b) { k.lathe([[0, -.7], [.72, -.7], [.84, -.56], [.84, .56], [.72, .7], [0, .7]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); stack(k, [[-b + .1, .85, .88], [-b + .4, 1.05, 1.1], [-1.0, 1.05, 1.1], [-.5, .8, .84, 0, true]], { m: 'frame' }); k.at(0, -b * .6, 0, () => k.lathe([[1.04, -.2], [1.14, -.14], [1.14, .14], [1.04, .2]], { n: 14, m: 'trim' })) },
  hand: k => hand(k, { m: 'metal', back: 'frame', k: 1.0 }), fist: k => shut(k, { m: 'metal', back: 'frame', k: 1.0 }),
}
const rifle = k => {
  // a frame of plates with the shells glowing in it, a hood like a bell, and a long barrel in steps
  k.at(0, .5, -1.0, () => { k.mirror(() => { k.at(.75, 0, 0, () => slice(k, [[-2.6, -.6], [2.2, -.8], [2.4, 0], [2.2, .8], [-2.0, .8], [-2.6, .3]], .26, { m: 'frame', b: .07 })); k.at(.9, .5, .3, () => k.box(.14, .3, 2.6, { m: 'main', b: .04 })); k.at(.9, -.45, .3, () => k.box(.14, .3, 2.6, { m: 'main', b: .04 })) }); k.box(1.2, 1.1, 4.0, { m: 'panel', b: .14 }); k.at(0, .56, .4, () => k.box(.8, .3, 1.4, { m: 'glow', b: .1 })); k.at(0, .7, -1.4, () => k.box(1.5, .6, 1.4, { m: 'frame', b: .12 })) })
  k.at(0, .5, 1.0, () => { const q = (z, w, h, y = 0) => oct(w, h).map(([x, v]) => [x, v + y, z]); skin(k, [q(0, 1.35, 1.25), q(.25, 1.45, 1.35), q(1.0, 1.35, 1.25), q(2.3, .72, .72)], { m: 'main', hi: [1] }); k.mirror(() => k.at(1.12, .3, .9, () => k.box(.14, .3, 1.1, { m: 'metal', b: .03 }), [0, -.3, 0])) })
  k.moving('recoil', [0, 0, 0], () => k.at(0, .5, 3.0, () => k.lathe([[.62, 0], [.62, 1.5], [.54, 1.6], [.4, 1.7], [.36, 4.6], [.46, 4.7], [.46, 5.3], [.38, 5.4], [.26, 5.4], [.24, 4.8], [0, 4.8]], { axis: 'z', n: 14, m: 'main', hi: [2, 7] })))
  k.at(0, -.6, .2, () => k.box(.5, 1.4, .6, { m: 'frame', b: .1 }))
}
models['iron-harvest.usonia.william-mason'] = { paint: { main: '#a5a9aa', frame: '#3f4043', trim: '#b03a2e', panel: '#456f9f', metal: '#cdd0cf', rubber: '#a5844f', glow: '#ffcf4a', accent: '#efc19a', ink: '#0e0d0d', glass: '#cfe3e6' }, build: (rig, u) => trooper(rig, u, exo, { right: { at: [-3.7, -.5, 2.6], rot: [.12, .22, 0], draw: rifle, grip: [0, -.6, .2], mouth: [[0, .5, 8.4]], swing: .12 }, left: { at: [4.0, -.6, 1.7], rot: [PI / 2 - .7, -.1, .1] } }) }
