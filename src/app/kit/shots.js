// The small shapes that fly on the test range: shells, rockets, splinters, smoke and flames. The nose points along z, and
// each is about one unit of length wide. The first surface ('main') takes the colour of the shot, 'glow' the same nearly white.
import { BufferAttribute, BufferGeometry, IcosahedronGeometry } from 'three'
import { Kit, rect, star } from './shape.js'

/** Draws with a Kit, and gives the shape. */
const drawn = fn => () => { const k = new Kit(); fn(k); return k.done()[''].geo }
/** A round lump. bumps: how far its corners go in and out. piece 250: lumps that touch are one cloud. */
const lump = (detail, bumps, seed = 1, piece = 1) => () => {
  let r = seed * 7919
  const dice = () => (r = r * 16807 % 2147483647) / 2147483647, g = new IcosahedronGeometry(.5, detail), p = g.attributes.position, far = new Map(), n = p.count
  for (let i = 0; i < n; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map(x => x.toFixed(3)).join()
    if (!far.has(key)) far.set(key, 1 + (dice() - .5) * bumps)
    const k = far.get(key); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k)
  }
  const out = new BufferGeometry(), normal = new Float32Array(n * 3), info = new Float32Array(n * 3).fill(0)
  // smooth all around: the ink draws only its outline
  for (let i = 0; i < n; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); normal.set([p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l], i * 3); info[i * 3 + 1] = piece }
  out.setAttribute('position', new BufferAttribute(new Float32Array(p.array), 3)); out.setAttribute('normal', new BufferAttribute(normal, 3)); out.setAttribute('inkN', new BufferAttribute(normal.slice(), 3))
  out.setAttribute('info', new BufferAttribute(info, 3)); out.setAttribute('thick', new BufferAttribute(new Float32Array(n).fill(.8), 1))
  return out
}

export const shapes = {
  /** Smoke, dust and clouds of fire. */
  puff: lump(1, .34, 3, 250),
  /** Something round and smooth. */
  ball: lump(2, 0),
  /** A ball with a lit middle and a ring: plasma, charge. */
  orb: drawn(k => { k.lathe([[0, -.42], [.3, -.3], [.42, 0], [.3, .3], [0, .42]], { axis: 'z', n: 14, soft: true, m: 'glow' }); k.lathe([[.4, -.1], [.6, 0], [.4, .1]], { axis: 'z', n: 14 }) }),
  /** The flash at a barrel: points forward. */
  star: drawn(k => k.one(() => {
    k.lathe([[0, -.1], [.2, 0], [.13, .5], [0, 1.3]], { axis: 'z', n: 6, m: 'glow' })
    for (let i = 0; i < 6; i++) k.at(0, 0, .08, () => k.at(0, .1, 0, () => k.lathe([[.15, 0], [.09, .3], [0, i % 2 ? .62 : .95]], { n: 5 }), [i % 2 ? .75 : .5, 0, 0]), [0, 0, i / 6 * Math.PI * 2])
  })),
  /** A flat star that looks up and to all sides: something hits. */
  spark: drawn(k => k.one(() => { for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) k.at(0, 0, 0, () => k.at(0, -.05, 0, () => k.plate(star(.9, .28, 4), .1, { b: 0, low: true })), r) })),
  /** A splinter of armour, and a flat one. */
  chunk: drawn(k => k.loft([{ y: -.3, p: rect(.5, .7, .12) }, { y: .12, p: rect(.72, .6, .1) }, { y: .34, p: rect(.34, .4, .06) }], { m: 'main' })),
  shard: drawn(k => k.at(0, -.06, 0, () => k.plate([[-.5, -.3], [.1, -.52], [.55, .1], [.05, .5], [-.4, .3]], .13, { b: .04, low: true }))),
  /** A shell with a driving band. */
  shell: drawn(k => { k.lathe([[0, -.95], [.34, -.95], [.38, -.86], [.38, -.62]], { axis: 'z', n: 12, m: 'frame' }); k.lathe([[.42, -.62], [.42, -.42]], { axis: 'z', n: 12, m: 'metal' }); k.lathe([[.38, -.42], [.38, .3], [.3, .66], [.14, .96], [0, 1.04]], { axis: 'z', n: 12, soft: true }) }),
  /** A thin dart for a very fast shot. */
  dart: drawn(k => { k.lathe([[0, -.9], [.1, -.8], [.12, .5], [0, 1.2]], { axis: 'z', n: 8, m: 'glow' }); for (let i = 0; i < 4; i++) k.at(0, 0, -.7, () => k.at(0, .2, 0, () => k.box(.05, .3, .5, { b: 0 })), [0, 0, i * Math.PI / 2]) }),
  /** A rocket: fins and a hot tail. */
  rocket: drawn(k => {
    k.lathe([[.18, -1.06], [.26, -.9], [.26, .5]], { axis: 'z', n: 10, m: 'metal' }); k.lathe([[.3, .46], [.34, .58], [.26, .95], [0, 1.24]], { axis: 'z', n: 10, soft: true }); k.lathe([[0, -1.5], [.2, -1.12], [0, -1.05]], { axis: 'z', n: 8, m: 'glow' })
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 0, -.72, () => k.plate([[.22, -.36], [.58, -.44], [.58, -.14], [.22, .26]], .07, { b: 0, low: true })), [0, 0, i * Math.PI / 2 + .78])
  }),
  /** A round for a high arc: fat, with a ring of fins. */
  bomb: drawn(k => { k.lathe([[0, .72], [.3, .6], [.46, .2], [.44, -.2], [.2, -.62], [.14, -.8]], { axis: 'z', n: 12, soft: true }); k.lathe([[.47, .12], [.5, .06], [.47, 0]], { axis: 'z', n: 12, m: 'trim' }); k.lathe([[.36, -.98], [.36, -.7]], { axis: 'z', n: 10, m: 'frame' }); for (let i = 0; i < 4; i++) k.at(0, 0, -.8, () => k.at(0, .22, 0, () => k.box(.06, .34, .36, { m: 'frame', b: 0 })), [0, 0, i * Math.PI / 2]) }),
  /** A splinter of ice or glass. */
  flake: drawn(k => k.one(() => { k.lathe([[0, -.6], [.24, -.1], [0, 1]], { axis: 'z', n: 5 }); k.at(.1, .05, -.2, () => k.lathe([[0, -.3], [.14, 0], [0, .5]], { axis: 'z', n: 4, m: 'glow' }), [.3, .4, 0]) })),
  /** A drop of something thick. */
  drop: drawn(k => { k.lathe([[0, .5], [.3, .38], [.44, .08], [.34, -.24], [.12, -.6], [0, -.9]], { axis: 'z', n: 10, soft: true }); k.at(.16, .26, .16, () => k.box(.12, .1, .16, { m: 'glow', b: .04 })) }),
  /** An empty case. */
  casing: drawn(k => k.lathe([[0, -.5], [.22, -.5], [.22, .4], [.16, .5], [0, .5]], { axis: 'z', n: 8, m: 'trim' })),
  /** A machine as small as a beetle. */
  mite: drawn(k => { k.box(.4, .3, .5, { b: .08 }); k.at(0, .1, .26, () => k.box(.22, .12, .1, { m: 'glow', b: 0 })); k.one(() => k.mirror(() => { for (const z of [-.16, .14]) k.at(.3, -.06, z, () => k.box(.3, .06, .08, { m: 'frame', b: 0 }), [0, 0, -.4]) })) }),
  /** A mine that lies on the ground. */
  mine: drawn(k => { k.lathe([[.5, 0], [.54, .1], [.44, .26], [.3, .3], [0, .3]], { n: 14 }); k.at(0, .3, 0, () => k.lathe([[.2, 0], [.18, .1], [0, .12]], { n: 10, m: 'frame' })); for (let i = 0; i < 6; i++) k.at(0, .2, 0, () => k.at(0, 0, .44, () => k.box(.1, .1, .16, { m: 'metal', b: .02 })), [0, i / 6 * Math.PI * 2, 0]) }),
  /** A leaf, a petal. */
  leaf: drawn(k => k.plate([[0, -.5], [.3, -.1], [.22, .3], [0, .5], [-.22, .3], [-.3, -.1]], .06, { b: 0, low: true })),
}
