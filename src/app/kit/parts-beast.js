// Gear for war animals that other bodies can wear too: horns, jaws, tails, ears, claws, wings, and what beats inside.
// On a beast the head, the tail and the feet are the place, and the gear fits them. On all others it comes with a plate to bolt it on.
import { rect, both, scaled, star, oval } from './shape.js'
import { form, hide, cover, taper, aim, leaf, flower, slice, limb, sideOf, WINGS, FEET } from './beasts.js'

export const parts = {}

const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t
const pick = (f, red, blue, empire) => (f === 'allied' ? blue : f === 'empire' ? empire : red)
const worn = o => o.plan === 'beast', flat = o => o.at === 'roof' || o.at === 'inside' || o.at === 'inside2'
const hex = (w, l, c = Math.min(w, l) * .3) => [[w / 2, 0], [w / 2 - c, l / 2], [-w / 2 + c, l / 2], [-w / 2, 0], [-w / 2 + c, -l / 2], [w / 2 - c, -l / 2]]
const petal = (w, l) => both([[0, l * .85], [w * .2, l], [w * .44, l * .84], [w * .5, l * .56], [w * .42, l * .22], [w * .24, 0]])
const ball = (k, r, o = {}) => k.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.sin(a) * r, -Math.cos(a) * r] }), { soft: true, n: 14, ...o })
const band = (k, r, h, t, o) => k.lathe([[r - t, -h / 2], [r, -h / 2], [r, h / 2], [r - t, h / 2], [r - t, -h / 2]], { n: 16, ...o })
/** An outline of [x, y] corners that stands, h thick towards +Z. */
const wall = (k, p, h, o) => k.at(0, 0, 0, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [PI / 2, 0, 0])
const sole = (f, w, l) => pick(f, rect(w, l, .22), [[-w / 2, -l / 2], [w / 2 - .4, -l / 2], [w / 2, -l / 2 + .4], [w / 2, l / 2], [-w / 2 + .4, l / 2], [-w / 2, l / 2 - .4]], hex(w * 1.12, l, .36))
const corners = (f, w, l) => { const a = w / 2 - .2, b = l / 2 - .2; return pick(f, [[a, b], [-a, b], [a, -b], [-a, -b]], [[a, b], [-a + .22, b], [a - .22, -b], [-a, -b]], [[a - .12, b], [-a + .12, b], [a - .12, -b], [-a + .12, -b]]) }
const screw = f => (f === 'soviet' ? 'trim' : 'metal')
/** The dark plate on a deck, .16 high, and the one on the hull, .18 thick. */
const foot = (k, f, w, l) => { k.plate(sole(f, w, l), .16, { m: 'frame', b: .05 }); k.bolts(corners(f, w, l).map(([x, z]) => [x, .16, z]), .1, { m: screw(f) }) }
const back = (k, f, w, h) => { wall(k, sole(f, w, h), .18, { m: 'frame', b: .05 }); k.bolts(corners(f, w, h).map(([x, y]) => [x, -y, .18]), .1, { dir: 'z', m: screw(f) }) }
/** Something that was made to look ahead: on the hull it stands off on a block, on a deck it stands on a post. */
function facing(k, o, w, h, fn) {
  const f = sideOf(o.side)
  if (flat(o)) { foot(k, f, w * .8, 1.6); k.at(0, .1, 0, () => slice(k, [[-.7, 0], [.6, 0], [.3, h * .8], [-.3, h * .8]], w * .3, { m: 'frame', b: .06 })); return void k.at(0, h * .8, .1, fn) }
  back(k, f, w, h); k.at(0, 0, .12, () => slice(k, [[0, -h * .3], [.5, -h * .2], [.5, h * .2], [0, h * .3]], w * .5, { m: 'frame', b: .08 })); k.at(0, 0, .55, fn)
}

// ---------------------------------------------------------------- the front
const HORNS = {
  // an ox: two thick horns from a cast boss, a gold ring at each root
  soviet(k) {
    const p = both([[.95, -.5], [1.05, 0], [.7, .6], [0, .8]]); k.at(0, .05, -.1, () => k.loft([{ y: -.35, p: scaled(p, .9) }, { y: .05, p }, { y: .28, p: scaled(p, .84) }, { y: .36, p: scaled(p, .72), hi: true }], { soft: true })); k.at(0, .4, 0, () => k.plate(star(.42), .1, { m: 'trim', b: .03 }))
    k.mirror(() => {
      taper(k, [[.5, .05, -.1, .42], [1.2, .1, -.15, .42], [2.05, .22, .15, .37], [2.6, .5, .95, .27], [2.65, .95, 1.75, .14], [2.55, 1.2, 2.1, .02]], { n: 10, ref: [0, 1, 0] })
      for (const [x, z, r] of [[1.0, -.14, .54], [1.5, -.08, .5]]) k.at(x, .1 + (x - 1) * .08, z, () => k.lathe([[r - .14, -.13], [r, -.09], [r, .09], [r - .14, .13]], { axis: 'x', n: 14, m: 'trim', hi: [1] }), [0, -.1, .06])
    })
  },
  // two swept blades with a step in each, and a short beak between them
  allied(k) {
    slice(k, [[-.7, -.2], [.5, -.3], [1.5, -.05], [.5, .3], [-.8, .35]], .62, { m: 'trim', b: .1 })
    k.mirror(() => k.at(.5, .06, -.2, () => {
      slice(k, [[-.5, -.3], [.5, -.34], [.8, .1], [.4, .42], [-.7, .36]], .5, { b: .1 }); k.at(.04, 0, 0, () => slice(k, [[.2, -.24], [1.2, -.3], [2.4, .15], [3.5, 1.1], [2.2, .72], [1.75, .7], [2.3, 1.55], [1.2, .95], [.3, .3]], .36, { m: 'metal', b: .1 }))
      for (let i = 0; i < 2; i++) k.at(.3, .1, -.3, () => slice(k, [[.3, -.2], [-.5, -.1], [-1.5 + i * .5, .6 + i * .3], [-.3, .35]], .14, { m: i ? 'trim' : 'panel', b: .04 }), [0, -.2, -i * .4])
    }, [0, .62, -.42]))
  },
  // a crescent that stands over a red sun
  empire(k) {
    k.at(0, .25, .1, () => {
      k.mirror(() => { taper(k, [[0, -.05, 0, .24, .44], [1.0, .15, .02, .24, .44], [2.0, .9, .08, .22, .4], [2.4, 2.1, .3, .17, .25], [2.15, 3.1, .7, .02]], { n: 8, ref: [0, 0, 1] }); aim(k, [.35, -.1, -.1], [1, -.35, -.35], [0, 0, 1], () => leaf(k, .8, 1.35)) })
      k.lathe([[.58, -.1], [.66, .1], [.54, .26], [.46, .26]], { axis: 'z', n: 6, m: 'frame', hi: [1] }); k.lathe([[.5, .2], [.3, .38], [0, .44]], { axis: 'z', n: 14, m: 'trim', soft: true })
    }, [.42, 0, 0])
  },
}
/** Steel horns: lower your head and run. */
parts.horns = (k, o) => {
  const f = sideOf(o.side)
  if (worn(o)) k.at(...pick(f, [0, 1.16, .5], [0, .98, .55], [0, .86, .35]), () => HORNS[f](k), [pick(f, .2, .14, .1), 0, 0], pick(f, 1, .92, .82))
  else facing(k, o, 2.2, 1.3, () => HORNS[f](k))
}

/** The two halves of a mouth that turn on the X axis. w: how wide at the hinge, l: how long. */
const JAWS = {
  // a bear trap: thick slabs with cones for teeth
  soviet(k, w, l) {
    const p = both([[w * .5, -.5], [w * .5, l * .55], [w * .36, l * .86], [0, l]]), q = both([[w * .5 - .3, -.3], [w * .5 - .34, l * .5], [w * .3, l * .72], [0, l * .8]])
    k.loft([{ y: -.42, p: scaled(p, .9, .94) }, { y: -.3, p }, { y: .02, p }, { y: .1, p: scaled(p, .94, .96), hi: true }]); k.loft([{ y: -.2, p: scaled(p, 1.05, 1.03) }, { y: -.04, p: scaled(p, 1.05, 1.03) }], { m: 'trim' }); k.at(0, .09, 0, () => k.plate(q, .05, { m: 'ink', b: 0 }))
    for (const [x, z, h] of [[w * .4, l * .3, .62], [w * .4, l * .56, .8], [w * .26, l * .84, .95], [-w * .4, l * .3, .62], [-w * .4, l * .56, .8], [-w * .26, l * .84, .95]]) k.at(x, .02, z, () => k.lathe([[.24, 0], [.2, h * .4], [0, h]], { n: 8, m: 'metal' }))
  },
  // shears in the shape of a beak
  allied(k, w, l) {
    k.mirror(() => k.at(w * .34, 0, 0, () => { slice(k, [[-.5, -.35], [l * .5, -.42], [l * .9, -.1], [l * 1.06, .5], [l * .84, .24], [l * .7, .4], [l * .56, .14], [l * .42, .34], [l * .28, .1], [-.4, .15]], .3, { m: 'metal', b: .07 }); k.at(.12, 0, 0, () => slice(k, [[-.6, -.5], [l * .5, -.56], [l * .74, -.26], [l * .4, -.06], [-.5, .05]], .26, { b: .07 })) }, [0, -.16, 0]))
    k.at(0, -.3, 0, () => k.plate(both([[w * .36, -.4], [w * .36, l * .4], [w * .1, l * .86]]), .2, { m: 'trim', b: .06 }))
  },
  // the lower half of a red mask, with two long fangs
  empire(k, w, l) {
    const S = form([[0, -.05, -.45, w * .46, .3, .3], [0, -.05, l * .3, w * .5, .3, .42], [0, -.05, l * .7, w * .42, .28, .42], [0, 0, l * .95, w * .2, .16, .22], [0, 0, l * 1.04, .06, .05, .05]]); hide(k, S, { m: 'trim', n: 12 }); k.at(0, .2, 0, () => k.plate(both([[w * .34, -.2], [w * .36, l * .5], [w * .14, l * .84]]), .08, { m: 'ink', b: 0 }))
    k.mirror(() => { taper(k, [[w * .32, .1, l * .72, .17], [w * .38, .6, l * .8, .14], [w * .33, 1.15, l * .78, .02]], { m: 'accent' }); for (const z of [.2, .42]) k.at(w * .42, .18, l * z, () => k.lathe([[.14, 0], [0, .42]], { n: 6, m: 'accent' })); aim(k, [w * .44, -.1, .1], [.9, -.2, -.7], [0, 1, .5], () => leaf(k, .7, 1.2)) })
  },
}
const hinge = (k, f, w, r = .5) => k.mirror(() => k.at(w * .5, 0, 0, () => { k.lathe([[r, -.2], [r, .14], [r * .8, .24], [0, .24]], { axis: 'x', n: pick(f, 14, 18, 6), m: 'frame', hi: [1] }); k.lathe([[r * .5, .2], [r * .5, .34], [0, .36]], { axis: 'x', n: pick(f, 12, 14, 6), m: 'trim' }) }))
/** An iron jaw that bites and holds on. */
parts.jaw = (k, o) => {
  const f = sideOf(o.side)
  if (worn(o)) {
    const [y, z, w, l, t] = pick(f, [-.72, .75, 2.5, 2.75, .02], [-.42, .55, 1.9, 2.6, .1], [-.42, .35, 1.75, 1.95, .04])
    return void k.at(0, y, z, () => { JAWS[f](k, w, l); hinge(k, f, w + .1, pick(f, .56, .46, .46)) }, [t, 0, 0])
  }
  facing(k, o, 2.6, 1.6, () => {
    k.at(0, -.1, .3, () => JAWS[f](k, 2.4, 2.5), [.34, 0, 0]); k.at(0, .1, .3, () => k.at(0, 0, 0, () => JAWS[f](k, 2.4, 2.5), [0, 0, 0], [1, -1, 1]), [-.42, 0, 0]); k.at(0, 0, .3, () => { hinge(k, f, 2.6, .58); k.lathe([[.34, -1.3], [.34, 1.3]], { axis: 'x', n: 10, m: 'frame' }) })
  })
}

// ---------------------------------------------------------------- the sides
/** Plates sewn over the flanks. */
parts.plates = (k, o) => {
  const f = sideOf(o.side), s = worn(o) ? pick(f, 1.12, 1.25, 1.25) : 1, fx = o.at === 'sides' ? -(o.d ?? 1) : 1
  /** Thick thread over the edge of a plate. */
  const stitch = (list, m) => k.one(() => { for (const [x, y, z, t] of list) k.at(x, y, z, () => k.box(.13, .46, .14, { m, b: .03 }), [0, 0, t]) })
  k.at(0, 0, 0, () => {
    if (f === 'soviet') {
      wall(k, [[-2.1, .9], [2.1, .9], [2.2, -.7], [1.6, -1.35], [-1.6, -1.35], [-2.2, -.7]], .14, { m: 'panel', b: .04 })
      for (const [x, m] of [[1.35, 'main'], [0, 'main'], [-1.35, 'main']]) k.at(x, -.1, .12, () => { const p = both([[.62, -1.0], [.78, -.7], [.78, .3], [.5, .95], [0, 1.3]]).map(([a, b]) => [a, b]); k.at(0, 0, 0, () => k.loft([{ y: 0, p }, { y: .22, p }, { y: .42, p: scaled(p, .82) }, { y: .47, p: scaled(p, .74), hi: true }], { m }), [PI / 2, 0, 0]); k.bolts([[-.42, .62, .4], [.42, .62, .4]], .11, { dir: 'z', m: 'trim' }) }, [-.06, x * .08, 0])
      stitch([[.68, .5, .46, PI / 2], [.68, -.1, .46, PI / 2], [-.68, .5, .46, PI / 2], [-.68, -.1, .46, PI / 2]].map(a => [a[0], a[1], a[2], a[3]]), 'accent')
      k.at(0, 1.0, .16, () => k.box(4.4, .34, .34, { m: 'trim', b: .08 }))
    } else if (f === 'allied') {
      wall(k, [[-1.9, .95], [2.0, .95], [2.3, .3], [1.4, -.9], [-1.5, -1.15]], .12, { m: 'frame', b: .04 })
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) k.at(-1.28 + i * 1.32 + r * .12, r ? .92 : .1, .1 + r * .16, () => k.at(0, 0, 0, () => k.plate([[-.7, 0], [.7, 0], [.74, r ? .6 : .8], [-.68, r ? 1.3 : 1.5]], .2, { m: r ? 'main' : i === 2 ? 'trim' : 'panel', b: .07 }), [PI / 2 - .08, 0, 0]))
      stitch([-1.0, 0, 1.0].map(x => [x, .66, .46, PI / 2]), 'accent')
      k.at(.1, .98, .2, () => k.box(4.0, .24, .34, { m: 'frame', b: .07 }))
    } else {
      wall(k, hex(4.5, 2.2, .6), .12, { m: 'frame', b: .04 })
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3 + (r ? 0 : -1); i++) k.at((i - (r ? 1 : .5)) * 1.36, .1 + r * .82, .1 + r * .14, () => k.at(0, 0, 0, () => leaf(k, 1.3, 1.5, { fold: .12 }), [PI / 2 - .12, 0, 0]))
      k.at(0, 1.05, .34, () => k.lathe([[.2, -2.1], [.2, 2.1]], { axis: 'x', n: 8, m: 'trim' })); for (const x of [-1.5, 0, 1.5]) k.at(x, 1.05, .36, () => { ball(k, .3, { m: 'trim', n: 8 }); k.at(0, -.35, .12, () => k.box(.16, .6, .12, { m: 'trim', b: .03 })) })
    }
  }, [worn(o) ? -.12 : 0, 0, 0], [fx * s, s, s])
}

// ---------------------------------------------------------------- the rear
/** The bare tail that carries a thing on a body that has none: it starts at a plate, dips and comes up again. Returns where it ends: [x, y, z, pitch]. */
function stub(k, o, end) {
  const f = sideOf(o.side)
  if (worn(o) && o.base !== 'hover') return void k.at(0, 0, .05, end)
  if (flat(o)) foot(k, f, 1.7, 1.7); else back(k, f, 1.7, 1.5)
  k.at(0, 0, flat(o) ? -.2 : .12, () => {
    const S = form([[0, 0, 0, .5, .5, .5], [0, -.12, .7, .42, .42, .42], [0, -.1, 1.5, .34, .34, .34], [0, .25, 2.3, .28, .28, .28]]); hide(k, S, { n: 10, m: 'panel' }); k.lathe([[.5, -.1], [.68, 0], [.68, .2], [.5, .3]], { axis: 'z', n: pick(f, 14, 18, 6), m: 'trim', hi: [1] })
    for (const u of [.9, 1.6, 2.3]) cover(k, S, { u: [u, q => u + .7 - pick(f, 0, Math.abs(q - .5) * .5, Math.abs(q - .5) * .4)], v: [-1.5, 1.5], h: .12, na: 2 })
    k.at(0, .28, 2.35, end, [-.3, 0, 0])
  }, [flat(o) ? -.9 : 0, 0, 0])
}
/** A tail with a club that swings. */
parts.club = (k, o) => stub(k, o, () => {
  const f = sideOf(o.side)
  if (f === 'soviet') { // an iron ball with cones
    k.lathe([[.26, -.1], [.36, 0], [.36, .24], [.26, .34]], { axis: 'z', n: 12, m: 'trim', hi: [1] })
    k.at(0, 0, 1.1, () => { ball(k, .86, { axis: 'z', m: 'metal', n: 16 }); band(k, .93, .3, .14, { axis: 'z', m: 'trim', n: 16 }); for (const [a, b] of [[0, 0], [1.25, 0], [1.25, PI * .4], [1.25, PI * .8], [1.25, PI * 1.2], [1.25, PI * 1.6]]) k.at(0, 0, 0, () => k.at(0, 0, 0, () => k.lathe([[.3, .74], [.3, .86], [.2, 1.0], [0, 1.5]], { axis: 'z', n: 8, m: 'metal' }), [a, 0, 0]), [0, 0, b + PI / 2]) })
  } else if (f === 'allied') { // a double hammer with a yellow face on each end
    k.lathe([[.24, -.1], [.32, 0], [.32, .3], [.24, .4]], { axis: 'z', n: 12, m: 'frame' })
    k.mirror(() => k.at(.1, 0, .9, () => { k.lathe([[0, 0], [.5, 0], [.56, .5], [.78, .7], [.78, 1.1], [.66, 1.24], [0, 1.24]], { axis: 'x', n: 16, hi: [4] }); k.lathe([[.5, 1.2], [.5, 1.34], [.36, 1.42], [0, 1.42]], { axis: 'x', n: 14, m: 'trim', hi: [1] }) }, [0, -.3, 0]))
    k.at(0, 0, .9, () => slice(k, [[-.75, -.3], [.3, -.66], [.95, -.3], [1.5, .1], [.95, .42], [.2, .8], [-.75, .3]], .5, { m: 'frame', b: .1 }))
  } else { // a long six-sided club with rows of red studs
    k.lathe([[.22, -.1], [.34, 0], [.34, .2], [.22, .3]], { axis: 'z', n: 6, m: 'trim', hi: [1] }); k.lathe([[.26, .2], [.42, .5], [.8, 1.9], [.86, 2.6], [.7, 2.84], [0, 2.9]], { axis: 'z', n: 6, m: 'frame', hi: [3], from: 0 })
    for (const [z, r] of [[1.0, .52], [1.75, .7]]) for (let i = 0; i < 6; i++) k.at(0, 0, z, () => k.at(r * .84, 0, 0, () => k.lathe([[.26, -.05], [.26, .06], [0, .4]], { axis: 'x', n: 6, m: 'metal' })), [0, 0, PI / 6 + i * PI / 3]); k.lathe([[.84, 2.3], [.98, 2.36], [.98, 2.6], [.8, 2.68]], { axis: 'z', n: 6, m: 'trim', from: 0, hi: [1] })
  }
})
/** Round puffs that stay behind, the last one the largest. */
const puffs = (k, m, z = 0) => { for (const [x, y, d, r] of [[.1, .12, .0, .26], [-.16, .3, .6, .36], [.2, .55, 1.3, .48]]) k.at(x, y, z + d, () => k.one(() => { ball(k, r, { m, n: 9 }); k.at(r * .7, -r * .25, .06, () => ball(k, r * .66, { m, n: 8 })); k.at(-r * .7, -r * .15, -.06, () => ball(k, r * .7, { m, n: 8 })) })) }
/** A tail that leaves a trail of scent. */
parts.scent = (k, o) => stub(k, o, () => {
  const f = sideOf(o.side)
  if (f === 'soviet') { // a kettle on a hook, with holes that glow
    k.tube([[0, 0, -.1], [0, .2, .4], [0, .1, .9], [0, -.3, .95]], .11, { m: 'metal' })
    k.at(0, -.3, .95, () => { k.lathe([[0, 0], [.18, -.02], [.2, -.16], [.56, -.3], [.6, -.44], [.5, -.48]].reverse(), { n: 14, m: 'trim', hi: [1] }); k.lathe([[0, -1.55], [.4, -1.5], [.66, -1.2], [.74, -.86], [.66, -.55], [.5, -.44]], { n: 14, soft: true }); band(k, .8, .16, .12, { m: 'trim', n: 14 }); k.at(0, -.9, 0, () => { band(k, .8, .16, .12, { m: 'trim', n: 14 }); k.around(6, () => k.at(0, .2, .68, () => k.box(.2, .24, .12, { m: 'glow', b: .02 }))) }); k.at(0, -1.6, 0, () => k.around(3, () => k.at(0, -.05, .32, () => k.box(.16, .26, .16, { m: 'metal', b: .03 })))) })
    k.at(0, -.35, 1.75, () => puffs(k, 'accent'), [-.2, 0, 0])
  } else if (f === 'allied') { // three glowing bottles in a swept pod, and a nozzle
    slice(k, [[-.3, -.24], [.4, -.42], [1.5, -.3], [1.75, .06], [1.2, .34], [-.3, .24]], .86, { b: .12 }); k.lathe([[.3, 1.5], [.24, 1.75], [.36, 2.05], [.28, 2.05], [0, 1.8]], { axis: 'z', n: 12, m: 'metal' })
    for (let i = 0; i < 3; i++) k.at(0, .28, .15 + i * .46, () => { k.lathe([[.2, 0], [.24, .1], [.24, .5], [.12, .66], [.12, .74]], { n: 10, m: 'glow' }); k.lathe([[.16, .7], [.16, .88], [0, .9]], { n: 10, m: 'trim' }) }, [.35, 0, 0]); k.mirror(() => k.at(.42, 0, .3, () => slice(k, [[-.4, -.16], [.6, -.1], [1.9, .7], [.7, .4], [-.3, .16]], .14, { m: 'panel', b: .04 }), [0, .3, -.7]))
    k.at(0, .1, 2.4, () => puffs(k, 'glow'))
  } else { // a lantern of incense on a bent stem, with ribbons
    k.tube([[0, 0, -.1], [0, .35, .5], [0, .3, 1.0], [0, -.1, 1.1]], .1, { m: 'frame' })
    k.at(0, -.1, 1.1, () => { k.lathe([[0, .06], [.16, .02], [.3, -.14], [.86, -.3], [.92, -.18], [.98, -.24], [.8, -.42], [.4, -.42]].reverse(), { n: 6, m: 'frame', hi: [3] }); k.lathe([[.36, -1.5], [.58, -1.36], [.62, -.4]], { n: 6, m: 'main' }); k.around(6, () => k.at(0, -.88, .5, () => { k.box(.34, .62, .12, { m: 'glow', b: .02 }) }), PI / 6); k.lathe([[.3, -1.62], [.72, -1.52], [.72, -1.38], [.56, -1.32]], { n: 6, m: 'trim', hi: [1] }); k.lathe([[0, -2.6], [.2, -2.5], [.12, -1.7], [.12, -1.6]], { n: 8, m: 'trim' }) })
    k.at(0, .3, 1.8, () => puffs(k, 'accent'))
  }
})

// ---------------------------------------------------------------- the roof
const FANS = {
  // slabs of iron, each with a gold edge
  soviet: (k, r, i, w) => { const p = both([[.36, 0], [.36 + .4 * w, r * .5], [.32 + .46 * w, r * .8], [.5 * w, r * .98], [0, r * 1.06]]); k.plate(p, .3, { b: .09 }); k.at(0, -.08, 0, () => k.plate(scaled(p, 1.14, 1.06), .22, { m: 'trim', b: .06 })); k.at(0, .3, r * .72, () => k.lathe([[.17, 0], [.17, .08], [0, .12]], { n: 8, m: 'trim' })); k.at(0, .28, 0, () => k.plate([[-.16, r * .1], [.16, r * .1], [.22, r * .5], [-.22, r * .5]], .08, { m: 'panel', b: .02 })) },
  // long feathers with a yellow eye near the tip
  allied: (k, r, i) => { const l = r * (i % 2 ? 1.12 : .96); k.plate([[-.22, 0], [.22, 0], [.44, l * .7], [.44, l - .1], [-.44, l - .62], [-.44, l * .7]], .16, { m: i % 2 ? 'main' : 'panel', b: .05 }); k.at(0, .14, l * .72, () => k.lathe([[.3, 0], [.3, .06], [.2, .1], [0, .1]], { n: 12, m: 'trim' })); k.at(0, .22, l * .72, () => k.lathe([[.14, 0], [0, .06]], { n: 10, m: 'glow' })) },
  empire: null,
}
/** A fan of n blades, r long, from angle a to b (0 is up), facing +Z. gap: this much stays open in the middle, for what looks past. */
function fan(k, f, n, r, a, b, gap = 0) {
  const at = i => lerp(a, b, n > 1 ? i / (n - 1) : .5)
  if (f === 'empire') { // folded paper on ribs, with a red sun
    for (const [p, q] of gap ? [[a, -gap], [gap, b]] : [[a, b]]) {
      const m = Math.max(4, Math.round((q - p) / .2)), P = (t, d, y) => [Math.sin(t) * d, Math.cos(t) * d, y]
      k.one(() => { k.lathe([[0, 0], [0, 0]], { m: 'main' }); for (let i = 0; i < m; i++) { const s = lerp(p, q, i / m), e = lerp(p, q, (i + 1) / m), c = (s + e) / 2, l = r * (1 - .0), A = [P(s, .7, 0), P(s, l, .0)], C = [P(c, .7, .1), P(c, l * 1.03, .3)], E = [P(e, .7, 0), P(e, l, 0)]; for (const [u, v] of [[A, C], [C, E]]) { k.quad(v[0], u[0], u[1], v[1], undefined, undefined, 0); k.quad(u[0], v[0], v[1], u[1]) } } })
      k.one(() => { k.lathe([[0, 0], [0, 0]], { m: 'trim' }); for (let i = 0; i < m; i++) { const s = lerp(p, q, i / m), e = lerp(p, q, (i + 1) / m), c = (s + e) / 2, A = [P(s, r * .86, .03), P(s, r * 1.0, .05)], C = [P(c, r * .88, .32), P(c, r * 1.035, .34)], E = [P(e, r * .86, .03), P(e, r * 1.0, .05)]; for (const [u, v] of [[A, C], [C, E]]) { k.quad(v[0], u[0], u[1], v[1]); k.quad(u[0], v[0], v[1], u[1]) } } })
      for (const t of [p, q]) k.at(0, 0, 0, () => k.at(0, r * .56, .06, () => k.box(.2, r * 1.12, .26, { m: 'frame', b: .05 })), [0, 0, -t])
    }
    if (!gap) k.at(0, r * .55, .2, () => k.lathe([[r * .2, 0], [r * .2, .1], [0, .12]], { axis: 'z', n: 18, m: 'trim' }))
    return k.lathe([[.8, -.12], [.86, .16], [.7, .34], [0, .34]], { axis: 'z', n: 6, m: 'frame', hi: [1] })
  }
  for (let i = 0; i < n; i++) { const t = at(i); if (Math.abs(t) < gap) continue; k.at(0, 0, 0, () => k.at(0, .3, (i % 2) * -.16, () => k.at(0, 0, 0, () => FANS[f](k, r - .3, i, (b - a) / (n - 1) / .56), [-PI / 2, 0, PI], [-1, 1, 1])), [0, 0, -t]) }
  k.lathe([[.62, -.3], [.74, -.1], [.74, .2], [.56, .34], [0, .34]], { axis: 'z', n: pick(f, 14, 20), m: 'frame', hi: [2] }); k.lathe([[.4, .3], [.4, .42], [.24, .5], [0, .5]], { axis: 'z', n: 14, m: 'trim', hi: [1] })
}
/** A head fan that opens wide. */
parts.crest = (k, o) => {
  const f = sideOf(o.side)
  if (worn(o)) return void k.at(0, .15, pick(f, -.35, -.4, -.45), () => fan(k, f, 8, pick(f, 3.0, 2.9, 2.7), -2.05, 2.05, .5), [-.22, 0, 0])
  if (flat(o)) { foot(k, f, 2.2, 1.7); k.at(0, .1, 0, () => slice(k, [[-.6, 0], [.6, 0], [.34, .7], [-.34, .7]], 1.0, { m: 'frame', b: .07 })) } else back(k, f, 2, 1.6)
  k.at(0, flat(o) ? .85 : 0, flat(o) ? 0 : .5, () => fan(k, f, pick(f, 5, 7, 7), 3.1, -1.35, 1.35), [-.12, 0, 0])
}
const EARS = {
  // brass horns that listen, as before there was radar
  soviet(k) {
    k.lathe([[0, -.1], [.3, -.1], [.34, .1], [.3, .4]], { n: 12, m: 'frame' }); k.lathe([[.26, .3], [.3, .9], [.44, 1.5], [.72, 2.1], [1.12, 2.5], [1.2, 2.5], [1.22, 2.62], [1.06, 2.64]], { n: 16, m: 'trim', hi: [6] }); k.lathe([[1.08, 2.6], [.66, 2.1], [.3, 1.6], [0, 1.5]], { n: 16, m: 'panel' }); k.at(0, .62, 0, () => band(k, .42, .18, .14, { n: 12, m: 'main' })); k.lathe([[.12, 1.5], [.12, 2.2], [0, 2.34]], { n: 8, m: 'metal' })
  },
  // long angular dishes with a yellow blade inside
  allied(k) {
    const p = [[-.4, 0], [.36, 0], [.62, 1.3], [.5, 2.4], [-.1, 3.5], [-.52, 1.9]]; k.at(0, 0, 0, () => { k.at(0, .1, 0, () => k.plate(p, .26, { b: .09 })); k.at(.02, .3, .2, () => k.plate(scaled(p, .6, .7), .1, { m: 'trim', b: .03 })); k.one(() => { for (const z of [.7, 1.1, 1.5]) k.at(.05, .42, z, () => k.box(.46, .06, .16, { m: 'ink', b: 0 }), [0, .3, 0]) }) }, [-PI / 2, 0, PI], [-1, 1, 1]); k.lathe([[.42, -.16], [.46, .1], [.3, .24], [0, .24]], { n: 14, m: 'frame' })
  },
  // the ears of a desert fox: tall petals, red inside, with a ring
  empire(k) {
    const p = both([[.4, 0], [.78, .8], [.7, 1.7], [.36, 2.6], [0, 3.3]]); k.at(0, 0, 0, () => { k.plate(scaled(p, 1.1, 1.04), .16, { m: 'frame', b: .04 }); k.at(0, .1, 0, () => k.plate(p, .18, { b: .06 })); k.at(0, .24, .3, () => k.plate(scaled(p, .56, .7), .12, { m: 'trim', b: .03 })) }, [-PI / 2, 0, PI], [-1, 1, 1]); k.lathe([[.44, -.16], [.52, 0], [.44, .2], [0, .24]], { n: 6, m: 'frame', hi: [1] }); k.at(.78, .75, .06, () => k.lathe([[.18, -.06], [.3, -.06], [.3, .06], [.18, .06], [.18, -.06]], { axis: 'z', n: 10, m: 'trim' }))
  },
}
/** Tall ears that listen. */
parts.ears = (k, o) => {
  const f = sideOf(o.side)
  if (worn(o)) return void k.mirror(() => { const [x, y, z, t, s, b] = pick(f, [.82, .72, -.05, .62, .82, .3], [.62, .6, -.1, .42, .84, -.34], [.62, .6, .1, .36, .9, -.2]); k.at(x, y, z, () => EARS[f](k), [b, pick(f, .5, 0, .15), -t], s) })
  if (flat(o)) foot(k, f, 2.4, 1.5); else back(k, f, 2.2, 1.4)
  k.at(0, flat(o) ? .1 : 0, flat(o) ? 0 : .3, () => { slice(k, [[-.42, 0], [.42, 0], [.26, .5], [-.26, .5]], 1.9, { m: isRedTrim(f), b: .07 }); k.mirror(() => k.at(.66, .5, 0, () => EARS[f](k), [pick(f, .25, -.12, -.08), pick(f, .35, 0, .1), pick(f, -.5, -.26, -.24)])) })
}
const isRedTrim = f => pick(f, 'panel', 'frame', 'frame')

// ---------------------------------------------------------------- what it moves on
/** An arm that comes out of the side and hangs down: for bodies whose feet are not ours to dress. */
const arm = (k, f, fn) => k.at(0, 0, 0, () => {
  back(k, f, 1.5, 1.3); k.at(0, 0, .1, () => { slice(k, [[0, .4], [.8, .5], [1.3, .15], [1.25, -.6], [.7, -.6], [.55, -.1], [0, -.4]], .84, { b: .1 }); k.at(0, .05, .85, () => k.lathe([[0, -.55], [.36, -.55], [.36, .55], [0, .55]], { axis: 'x', n: pick(f, 12, 16, 6), m: 'trim', hi: [1] })) })
  k.at(0, -.55, 1.05, fn)
}, [0, 0, 0], 1.6)
/** Hook claws to climb with. A beast wears them on its own feet: beasts.js puts them there. */
parts.claws = (k, o) => { const f = sideOf(o.side); if (!worn(o)) arm(k, f, () => k.at(0, -.2, 0, () => FEET.claws[f](k, 1.0, .75), [.25, 0, 0])) }
/** Soft paws. The same: a beast has them on its feet. */
parts.paws = (k, o) => { const f = sideOf(o.side); if (!worn(o)) arm(k, f, () => k.at(0, -.3, .05, () => FEET.paws[f](k, 1.0, .75), [-.25, 0, 0])) }
/** Wide wings to glide on. */
parts.wings = (k, o) => {
  const f = sideOf(o.side), d = o.at === 'sides' ? o.d ?? 1 : 1, s = worn(o) ? .8 : o.plan === 'micro-bot' ? 2.1 : 2.7
  k.at(0, 0, 0, () => k.at(0, 0, 0, () => {
    if (!worn(o)) k.at(-.1, 0, .3, () => k.lathe([[0, 0], [1.0, 0], [1.1, .15], [.9, .5], [0, .5]], { axis: 'x', n: pick(f, 14, 18, 6), m: 'frame', hi: [2] }))
    k.at(.2, .1, 0, () => { WINGS[f].in(k); k.at(2.4, .32, .7, () => WINGS[f].out(k), [0, 0, -.14]) }, [.22, 0, .16], s)
  }, [0, -PI / 2, 0]), [0, 0, 0], [d, 1, 1])
}

// ---------------------------------------------------------------- inside
/** A fat heart that stands up, r from the middle to its side, with its pipes. */
function heart(k, r, m, pipe) {
  const p = both([[0, r * .62], [r * .3, r * .95], [r * .72, r * .95], [r, r * .5], [r * .94, r * .02], [r * .5, -r * .68], [0, -r * 1.12]])
  k.at(0, 0, -r * .56, () => k.at(0, 0, 0, () => k.loft([{ y: 0, p: scaled(p, .6) }, { y: r * .24, p: scaled(p, .92) }, { y: r * .56, p }, { y: r * .88, p: scaled(p, .9) }, { y: r * 1.12, p: scaled(p, .56), hi: true }].map(q => ({ ...q, p: q.p.map(([x, y]) => [x, -y]) })), { m, soft: true }), [PI / 2, 0, 0]))
  k.mirror(() => k.tube([[r * .38, r * .7, 0], [r * .42, r * 1.25, 0], [r * .8, r * 1.5, -.1]], r * .2, { m: pipe })); k.at(r * .5, r * .46, r * .46, () => k.lathe([[.13 * r, 0], [0, .06]], { axis: 'z', n: 8, m: 'accent' }))
}
/** A second heart, in brass and glass. */
parts.heart = (k, o) => {
  const f = sideOf(o.side)
  if (!flat(o)) { back(k, f, 2.4, 1.8); return void k.at(0, -.9, 1.1, () => parts.heart(k, { ...o, at: 'inside' })) }
  foot(k, f, 2.6, 2.4)
  if (f === 'soviet') {
    k.lathe([[1.1, .1], [1.22, .2], [1.22, .5], [1.05, .62], [0, .62]], { n: 16, m: 'trim', hi: [2] }); k.at(0, 1.6, .05, () => heart(k, .78, 'main', 'trim')); k.at(0, 1.6, -.5, () => k.lathe([[1.0, 0], [1.0, .1], [0, .1]], { axis: 'z', n: 16, m: 'glass' }))
    k.around(4, () => k.at(0, .6, 1.06, () => { k.tube([[0, 0, 0], [0, .9, .08], [0, 1.9, -.12]], .12, { m: 'trim' }) }), PI / 4); k.at(0, 2.5, 0, () => { k.lathe([[1.0, -.08], [1.12, 0], [1.12, .2], [.8, .44], [.3, .56], [.3, .76], [0, .8]], { n: 16, m: 'trim', hi: [2] }) })
  } else if (f === 'allied') {
    k.lathe([[1.0, .1], [1.1, .3], [.7, .5], [0, .5]], { n: 20, m: 'metal' }); k.at(0, 1.62, .05, () => heart(k, .8, 'glow', 'metal'))
    k.mirror(() => k.at(.98, .3, 0, () => { slice(k, [[-.75, 0], [.6, 0], [.75, 1.0], [.3, 2.2], [-.9, 2.75], [-.7, 1.2]], .26, { b: .08 }); k.at(.1, .4, .1, () => slice(k, [[-.3, 0], [.3, 0], [.26, 1.1], [-.4, 1.4]], .14, { m: 'trim', b: .04 })) }, [0, 0, .06])); k.at(0, 1.6, -.6, () => k.lathe([[.9, 0], [.9, .12], [0, .12]], { axis: 'z', n: 18, m: 'glass' })); k.at(0, 2.72, -.45, () => k.box(2.0, .24, .5, { m: 'trim', b: .07 }))
  } else {
    k.lathe([[1.15, .1], [1.25, .24], [1.1, .5], [0, .5]], { n: 6, m: 'frame', hi: [1] }); k.at(0, 1.5, .1, () => heart(k, .76, 'trim', 'frame')); k.at(0, 1.5, -.5, () => k.lathe([[.95, 0], [.95, .1], [0, .1]], { axis: 'z', n: 6, m: 'glass' }))
    k.around(6, i => { if (i) k.at(0, .5, 1.05, () => k.box(.2, 2.0, .2, { foot: true, m: 'frame', b: .04 })) }, PI / 6 - PI / 6); k.at(0, 2.4, 0, () => { k.lathe([[1.0, 0], [1.42, .1], [1.52, .32], [1.3, .3], [.6, .62], [.2, .74], [0, .74]], { n: 6, m: 'main', hi: [2] }); k.lathe([[1.38, -.02], [1.56, .12], [1.56, .3], [1.44, .24]], { n: 6, m: 'frame' }); k.at(0, .9, 0, () => ball(k, .24, { m: 'trim', n: 8 })) })
  }
}
/** Hot blood: a pump with pipes that glow. */
parts.blood = (k, o) => {
  const f = sideOf(o.side)
  if (!flat(o)) { back(k, f, 2.4, 1.8); return void k.at(0, -.9, 1.1, () => parts.blood(k, { ...o, at: 'inside' })) }
  foot(k, f, 2.8, 2.6)
  if (f === 'soviet') { // a fat pump with a wheel, two loops of hot pipe
    k.at(-.1, .95, 0, () => { k.lathe([[0, -1.0], [.62, -1.0], [.76, -.84], [.76, .84], [.62, 1.0], [0, 1.0]], { axis: 'z', n: 14, hi: [1, 3] }); for (const z of [-.55, .55]) k.at(0, 0, z, () => band(k, .86, .2, .14, { axis: 'z', n: 14, m: 'trim' })); k.at(0, 0, 1.0, () => { k.lathe([[.5, 0], [.5, .14], [0, .18]], { axis: 'z', n: 12, m: 'panel' }); k.lathe([[.5, .2], [.66, .16], [.7, .28], [.66, .4], [.5, .36], [.5, .2]], { axis: 'z', n: 14, m: 'trim' }); for (const a of [0, PI / 2]) k.at(0, 0, .28, () => k.box(1.1, .14, .14, { m: 'trim', b: .03 }), [0, 0, a + .4]) }) })
    k.at(-.1, .3, 0, () => k.box(1.3, .5, 1.7, { m: 'frame', b: .08 }))
    k.mirror(() => { for (const z of [-.45, .35]) k.tube([[.5, 1.35, z], [.95, 1.95, z], [1.35, 1.5, z], [1.3, .8, z], [1.0, .24, z]], .2, { m: 'glow', n: 9 }); for (const [x, y] of [[1.34, 1.1]]) for (const z of [-.45, .35]) k.at(x, y, z, () => band(k, .3, .2, .14, { n: 10, m: 'trim' })) })
  } else if (f === 'allied') { // a turbine with three swept loops
    k.at(0, .85, -.1, () => { k.lathe([[0, -1.1], [.3, -1.0], [.62, -.6], [.7, .3], [.6, .8], [.42, .9]], { axis: 'z', n: 16, soft: true }); k.lathe([[.46, .8], [.6, .84], [.6, 1.02], [.44, 1.08], [.3, .9]], { axis: 'z', n: 16, m: 'metal', hi: [2] }); k.lathe([[.32, .92], [.16, 1.1], [0, 1.14]], { axis: 'z', n: 12, m: 'trim' }) }); k.at(0, .16, -.1, () => slice(k, [[-.8, 0], [.8, 0], [.5, .4], [-.5, .4]], .8, { m: 'frame', b: .06 }))
    k.mirror(() => { for (let i = 0; i < 3; i++) k.tube([[.45, 1.2 - i * .1, .5 - i * .5], [1.0, 1.75 - i * .12, .3 - i * .5], [1.35, 1.1 - i * .06, -.0 - i * .45], [1.15, .3, .2 - i * .45]], .16, { m: 'glow', n: 8 }); k.at(1.2, .16, -.25, () => slice(k, [[-.8, 0], [.7, 0], [.5, .4], [-.9, .5]], .5, { m: 'panel', b: .06 })) }); k.at(0, 1.46, -.4, () => slice(k, [[.5, 0], [-.4, -.02], [-1.3, .8], [-.6, .7], [.1, .4]], .22, { m: 'trim', b: .05 }))
  } else { // a gourd with a flower for a valve, five hot veins run down from it
    k.lathe([[0, .1], [.7, .14], [.95, .5], [.9, .95], [.55, 1.3], [.45, 1.45], [.62, 1.8], [.5, 2.15], [.2, 2.3], [0, 2.3]], { n: 12, soft: true }); k.at(0, 1.42, 0, () => band(k, .6, .22, .14, { n: 10, m: 'trim' })); k.at(0, 2.28, 0, () => flower(k, .62)); k.lathe([[.16, 2.3], [.12, 2.7], [0, 2.8]], { n: 6, m: 'frame' })
    k.around(5, () => { k.tube([[0, 1.9, .5], [0, 2.0, 1.05], [0, 1.2, 1.35], [0, .3, 1.15]], .16, { m: 'glow', n: 8 }); k.at(0, .16, 1.15, () => k.lathe([[.28, 0], [.28, .2], [.2, .28]], { n: 6, m: 'frame' })) }, PI / 5)
  }
}
/** A big stomach: a swollen tank with a hatch. */
parts.belly = (k, o) => {
  const f = sideOf(o.side)
  if (!flat(o)) { back(k, f, 2.4, 1.8); return void k.at(0, -1, 1.4, () => parts.belly(k, { ...o, at: 'inside' })) }
  if (worn(o) && !o.turned) return void k.at(0, 0, 0, () => parts.belly(k, { ...o, turned: true }), [0, -.7, 0])
  foot(k, f, 2.8, 2.8)
  if (f === 'soviet') { // a boiler with a round door full of teeth
    k.at(0, 1.4, 0, () => {
      k.lathe([[.7, -1.3], [1.15, -1.0], [1.42, -.4], [1.42, .3], [1.15, .9], [.6, 1.2], [.4, 1.24]], { n: 18, soft: true }); for (const y of [-.72, .62]) k.at(0, y, 0, () => band(k, y > 0 ? 1.4 : 1.42, .22, .16, { n: 18, m: 'trim' })); k.lathe([[.5, 1.1], [.5, 1.5], [.62, 1.58], [.62, 1.76], [.44, 1.8], [0, 1.8]], { n: 12, m: 'metal', hi: [3] })
      k.at(0, -.08, 1.2, () => { k.lathe([[.9, -.3], [.98, .1], [.98, .3], [.82, .4], [.7, .4], [.7, .24]], { axis: 'z', n: 16, m: 'trim', hi: [2] }); k.lathe([[.72, .24], [0, .24]], { axis: 'z', n: 16, m: 'ink' }); for (const x of [-.4, 0, .4]) for (const s of [1, -1]) k.at(x, s * .66 * Math.cos(x), .3, () => k.lathe([[.18, 0], [0, .46]], { n: 6, m: 'metal' }), [s > 0 ? PI : 0, 0, 0]) }, [-.08, 0, 0])
    })
  } else if (f === 'allied') { // a smooth ball in a hoop, a shutter of blades in front
    k.lathe([[1.0, .1], [1.15, .3], [.9, .6]], { n: 20, m: 'frame' }); k.at(0, 1.55, 0, () => {
      ball(k, 1.36, { n: 20 }); k.at(0, 0, 0, () => band(k, 1.5, .3, .2, { n: 22, m: 'panel' }), [.22, 0, 0]); k.mirror(() => k.at(1.4, 0, 0, () => k.lathe([[.4, -.1], [.4, .16], [.28, .24], [0, .24]], { axis: 'x', n: 14, m: 'trim', hi: [1] })))
      k.at(0, .2, 1.02, () => { k.lathe([[.86, -.1], [.92, .3], [.78, .42], [.68, .42], [.68, .3]], { axis: 'z', n: 20, m: 'metal', hi: [1] }); k.lathe([[.7, .3], [0, .3]], { axis: 'z', n: 18, m: 'ink' }); for (let i = 0; i < 6; i++) k.at(0, 0, .3, () => k.at(.3, 0, 0, () => wall(k, [[0, 0], [.4, -.26], [.42, .28]], .1, { m: i % 2 ? 'trim' : 'main', b: .02 })), [0, 0, i / 6 * PI * 2]) }, [-.16, 0, 0])
    })
  } else { // a round jar tied with a red rope, petals for a lid
    k.lathe([[0, .1], [.8, .14], [1.3, .6], [1.46, 1.2], [1.3, 1.8], [.85, 2.2], [.7, 2.28]], { n: 14, soft: true }); k.lathe([[.62, 2.2], [.86, 2.3], [.86, 2.5], [.66, 2.56]], { n: 10, m: 'frame', hi: [1] }); k.lathe([[.68, 2.5], [0, 2.4]], { n: 10, m: 'ink' })
    k.around(5, () => aim(k, [0, 2.45, .62], [0, 1.1, .75], [0, .5, -1], () => leaf(k, .9, 1.15, { fold: .08 }))); k.at(0, 1.72, 0, () => band(k, 1.48, .26, .24, { n: 14, m: 'trim' })); k.at(0, 1.6, 1.42, () => { ball(k, .3, { m: 'trim', n: 8 }); k.mirror(() => k.at(.22, -.4, .02, () => k.box(.2, .75, .16, { m: 'trim', b: .04 }), [0, 0, .3])) })
    k.at(0, .82, 1.32, () => k.at(0, 0, 0, () => flower(k, .5, .08), [PI / 2 + .2, 0, 0]))
  }
}
