// The first body: a turreted tank on tracks, in the shapes of each side.
import { rect, oval, both, inset, scaled, star } from './shape.js'
import { loop } from './rig.js'

export const bodies = {}, drives = {}

/** Tracks for a hull `w` wide and `l` long. */
drives.tracks = (rig, u, { half = 3.3, l = 11.4, tw = 1.55 } = {}) => {
  const f = u.side, g = rig.node(null), red = f === 'soviet', n = red ? 5 : 6, wheel = red ? .86 : .74
  const y = wheel + .2, end = l / 2 - .85, zs = Array.from({ length: n }, (_, i) => -l / 2 + 2 + i * (l - 4) / (n - 1))
  const path = loop([[zs[0], y, wheel + .1], [-end, y + .62, .74], [end, y + .72, .7], [zs[n - 1], y, wheel + .1]].reverse()), links = Math.round(path.length / .56), sets = []
  for (const s of [1, -1]) {
    sets.push(rig.chain('drive', g, links, k => k.one(() => {
      // few faces: there are some eighty of these on a tank
      k.loft([{ y: -.08, p: rect(tw, .46) }, { y: .08, p: rect(tw, .44) }], { m: 'rubber' })
      for (const x of [-tw * .27, tw * .27]) k.loft([{ y: .07, p: scaled(rect(tw * .42, .26), 1, 1, x) }, { y: .2, p: scaled(rect(tw * .36, .17), 1, 1, x) }], { m: 'metal', low: false })
      k.loft([{ y: -.26, p: rect(.1, .1) }, { y: -.07, p: rect(.16, .18) }], { m: 'rubber', top: false })
    }), (i, m, shift) => { const [yy, zz, t] = path.at((i + shift) / m); return [s * half, yy, zz, Math.PI / 2 - t] }))
    rig.add('drive', g, k => {
      const out = (z, yy, r, fn) => k.at(0, yy, z, () => k.mirror(d => k.at(tw * .16, 0, 0, () => fn(r, d))))
      for (const z of zs) out(z, y, wheel, r => {
        k.lathe([[0, 0], [r - .04, 0], [r, .04], [r, .42], [r - .14, .48], [r * .74, .48], [r * .68, .34], [r * .4, .34], [r * .36, .56], [r * .24, .62], [0, .62]], { axis: 'x', m: 'frame', n: 18, hi: [3] })
        k.at(.35, 0, 0, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.at(0, Math.cos(a) * r * .54, Math.sin(a) * r * .54, () => k.lathe([[.08, 0], [.06, .06], [0, .06]], { axis: 'x', n: 6, m: 'trim' })) } })
      })
      // the driving wheel has teeth, the front one is smooth
      out(-end, y + .62, .66, r => { k.lathe([[0, 0], [r, 0], [r, .3], [r * .5, .4], [0, .46]], { axis: 'x', m: 'metal', n: 14 }); k.one(() => { for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; k.at(.15, Math.cos(a) * r, Math.sin(a) * r, () => k.box(.24, .2, .16, { m: 'metal', b: 0 }), [a, 0, 0]) } }) })
      out(end, y + .72, .62, r => k.lathe([[0, 0], [r, 0], [r, .34], [r * .8, .4], [r * .7, .28], [r * .3, .28], [r * .3, .46], [0, .5]], { axis: 'x', m: 'frame', n: 16, hi: [2] }))
      for (const z of [-l * .18, l * .16]) out(z, y + 1.06, .26, r => k.lathe([[0, 0], [r, 0], [r, .3], [0, .34]], { axis: 'x', m: 'metal', n: 10 }))
    }, { at: [s * half, 0, 0] })
  }
  rig.tick.push(o => sets.forEach((x, i) => x.set(-((o.roll ?? 0) + (i ? -1 : 1) * (o.turned ?? 0) * half) / .56)))
  return { top: y + 1.98, half, tw, out: half + tw / 2 }
}

bodies['hull-turret'] = (rig, u) => {
  const f = u.side, red = f === 'soviet', blue = f === 'allied', bare = u.parts?.some(p => p.at === 'rear'), d = rig.drive(u, { half: 3.3, l: 11.4, tw: 1.55 })
  const top = d.top, W = d.out, hull = rig.node(null)
  if (red) rig.add('body', hull, k => {
    // the tub between the tracks
    k.loft([{ y: Math.max(.75, top - 2.4), p: rect(4.2, 9, .3) }, { y: Math.max(1.5, top - 1.7), p: rect(4.6, 11, .3) }, { y: top, p: rect(4.6, 11.2, .3) }], { m: 'frame' })
    // the upper hull: broad shoulders and a blunt pointed nose
    const plan = both([[W - .1, -5.5], [W, -5.1], [W, 2.2], [W - .5, 3.6], [2.5, 5.9], [0, 6.5]])
    k.at(0, top - .15, 0, () => k.loft([{ y: 0, p: plan }, { y: .34, p: plan }, { y: .42, p: inset(plan, .09), hi: true }], { m: 'main' }))
    const lid = both([[3, -5.2], [3.15, -4.9], [3.15, 1.7], [2.5, 3.6], [1.5, 5.3], [0, 5.8]])
    const deck = both([[2.7, -4.9], [2.8, -4.6], [2.8, .8], [2, 1.9], [1.3, 2.4], [0, 2.7]])
    k.at(0, top + .27, 0, () => k.loft([{ y: 0, p: lid }, { y: 1.02, p: deck }, { y: 1.12, p: inset(deck, .1), hi: true }], { m: 'main' }))
    const dk = top + 1.39
    // gold rim on the shoulders, with the paired cuts of the badge
    k.mirror(() => {
      k.at(W + .02, top - .02, -1.5, () => k.box(.2, .34, 7.2, { m: 'trim', b: .06 }))
      k.one(() => { for (const z of [-4.2, -3.9, -1.2, -.9, 1.2, 1.5]) k.at(W + .13, top - .02, z, () => k.box(.02, .36, .06, { m: 'ink', b: 0 })) })
      // mud guards, bent down at the front and back
      k.at(d.half, top - .1, -5.55, () => k.at(0, 0, -.42, () => k.box(d.tw + .06, .14, 1, { m: 'main', b: .05 }), [-.62, 0, 0]))
      k.at(d.half - .05, top - .04, 3.9, () => k.box(d.tw + .1, .14, 2.6, { m: 'main', b: .05 }))
      k.at(d.half - .05, top - .04, 5.18, () => k.at(0, -.02, .5, () => k.box(d.tw + .1, .14, 1.1, { m: 'main', b: .05 })), [.55, 0, 0])
      // skirts: three thick slabs that overlap, a bolt in each corner
      for (let i = 0; i < 3; i++) k.at(W + .06, top - .85, -3.6 + i * 2.35, () => {
        k.at(0, -.2, 0, () => k.plate([[-1.22, -.62], [1.1, -.62], [1.22, .3], [1.22, .55], [-1.22, .55]].map(([a, b]) => [b, a]), .2, { m: i === 1 ? 'panel' : 'main', b: .06 }), [0, 0, -Math.PI / 2])
        k.bolts([[.2, .34, -.95], [.2, .34, .9], [.2, -.38, -.95], [.2, -.38, .85]], .09, { dir: 'x', m: 'trim' })
      }, [0, .035, 0])
    })
    // the sloped front: spare links, lamps, tow hooks, the driver's hatch
    k.at(0, top + .8, 3.75, () => {
      k.at(0, .12, .25, () => k.one(() => { for (let i = -2; i <= 2; i++) k.at(i * .62, 0, 0, () => { k.box(.56, .16, .9, { m: 'rubber', b: .04 }); k.at(0, .1, 0, () => k.box(.5, .12, .3, { m: 'metal', b: .03 })) }) }))
      k.at(0, .16, .8, () => k.box(3.3, .12, .16, { m: 'frame', b: .03 }))
    }, [.32, 0, 0])
    k.mirror(() => {
      k.at(1.75, top + .5, 4.6, () => { k.at(0, .1, -.1, () => k.box(.5, .3, .3, { m: 'frame' })); k.at(0, .3, .05, () => { k.lathe([[0, -.3], [.3, -.22], [.36, .1], [.36, .2], [.28, .2]], { axis: 'z', m: 'frame', n: 12 }); k.lathe([[.28, .16], [.18, .24], [0, .27]], { axis: 'z', m: 'glow', n: 12, soft: true }) }); k.tube([[-.42, 0, .3], [-.42, .72, .35], [.42, .72, .35], [.42, 0, .3]], .04, { m: 'metal', step: 3, n: 5 }) }, [0, -.3, 0])
      k.at(1.2, top - .25, 6.1, () => { k.box(.3, .5, .3, { m: 'metal' }); k.at(0, -.12, .28, () => k.lathe([[.2, -.07], [.3, 0], [.2, .07], [.12, 0], [.2, -.07]], { axis: 'x', m: 'trim', n: 10 })) })
    })
    k.at(-1.15, dk - .28, 1.55, () => { k.plate(oval(.7, .62, 12), .24, { m: 'main', b: .07 }); k.at(0, .24, .3, () => k.box(.62, .2, .2, { m: 'glass' })); k.at(0, .2, -.45, () => k.box(.5, .16, .16, { m: 'metal' })) }, [.16, 0, 0])
    // the engine deck: two grilles, stacks and drums in pairs
    k.at(0, dk, -3.55, () => { k.at(0, 0, 0, () => k.plate(rect(3.6, 2.1, .2), .12, { m: 'panel' })); k.mirror(() => k.at(.88, .12, 0, () => k.grille(1.3, 1.5, 6))) })
    k.mirror(() => {
      k.at(2.35, dk - .1, -4.15, () => { k.lathe([[.34, 0], [.34, .5], [.42, .56], [.42, .95], [.3, .95]], { m: 'metal', n: 12 }); k.lathe([[.3, .95], [.3, .7], [0, .7]], { m: 'ink', n: 12 }) }, [-.35, 0, 0])
      // drums, when nothing else is on the back
      if (!bare) k.at(1.55, top + .55, -5.85, () => { k.lathe([[0, -1.2], [.5, -1.2], [.56, -1.12], [.56, 1.12], [.5, 1.2], [0, 1.2]], { axis: 'x', m: 'panel', n: 16, hi: [1, 3] }); for (const x of [-.62, .62]) k.at(x, 0, 0, () => k.lathe([[.55, -.09], [.62, -.09], [.62, .09], [.55, .09]], { axis: 'x', m: 'trim', n: 16 })) })
      // box and cable on the shoulder
      k.at(W - .55, top + .26, -.9, () => { k.box(.8, .5, 2.2, { foot: true, m: 'frame' }); k.at(.42, .3, -.6, () => k.box(.06, .16, .2, { m: 'trim', b: .02 })); k.at(.42, .3, .6, () => k.box(.06, .16, .2, { m: 'trim', b: .02 })) })
    })
    k.tube([[W - .55, top + .34, 1.1], [W - .3, top + .36, .3], [W - .3, top + .36, -2.5], [W - .7, top + .36, -3.6], [W - .3, top + .36, -4.8]], .1, { m: 'metal' })
    k.at(0, top + .1, -5.62, () => k.box(3.2, .8, .16, { m: 'main' }))
    // strokes of the pen near the corners of the deck
    k.strokes(dk, [[2.45, -1.2, .5, .5], [2.5, -1.55, .34, .5], [-2.45, -1.4, .45, -.5], [-2.3, .3, .3, -.6], [2.3, .55, .42, .7]])
  })
  const ty = red ? top + 1.39 : top + 1.2, tz = red ? -.55 : -.4, tur = rig.node(hull, [0, ty, tz])
  let gun = [0, .95, 2.35], roof = [0, 1.95, -.6]
  if (red) rig.add('turret', tur, k => {
    k.lathe([[2.55, -.1], [2.55, .12], [2.42, .2], [2.2, .2]], { n: 24, m: 'trim', hi: [1] })
    // a cast bowl on the plan of the shield
    const p = both([[1.5, -2.75], [2.3, -2.2], [2.72, -1.1], [2.75, .3], [2.35, 1.5], [1.35, 2.35], [0, 2.6]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
    k.loft([{ y: .16, p: s(.88) }, { y: .5, p: s(1) }, { y: 1.02, p: s(.97, -.02) }, { y: 1.5, p: s(.84, -.1) }, { y: 1.78, p: s(.68, -.16) }, { y: 1.86, p: s(.62, -.18), hi: true }], { soft: true, m: 'main' })
    // the star, in gold with red inside
    k.at(.95, 1.86, .12, () => { k.plate(star(.78), .09, { m: 'trim', b: .03 }); k.at(0, .09, 0, () => k.plate(star(.5), .03, { m: 'main', b: 0 })) }, [0, 0, 0])
    // the commander's cupola
    k.at(-.95, 1.8, -.75, () => {
      k.lathe([[.86, 0], [.86, .38], [.78, .46], [.6, .46]], { n: 14, m: 'main', hi: [1] })
      k.around(7, () => k.at(0, .24, .84, () => k.box(.34, .2, .16, { m: 'glass', b: .04 })))
      k.lathe([[.6, .4], [.6, .54], [.5, .62], [0, .66]], { n: 12, m: 'panel', hi: [1] })
      k.at(0, .68, -.1, () => k.box(.5, .1, .12, { m: 'metal', b: .03 }))
    })
    // bin at the back, rails, bolts in fours, lifting eyes
    k.at(0, .85, -2.85, () => { k.box(3, .95, .9, { m: 'panel', b: .1 }); k.at(0, .1, -.46, () => k.box(2.6, .08, .06, { m: 'metal', b: 0 })); k.mirror(() => k.at(.9, .1, -.48, () => k.box(.22, .3, .1, { m: 'trim', b: .03 }))) })
    k.mirror(() => {
      k.tube([[2.55, .95, -1.6], [2.95, 1.05, -1.5], [2.98, 1.05, .1], [2.66, .95, .2]], .06, { m: 'metal', step: 3, n: 6 })
      k.bolts([[1.62, 1.6, .9], [1.75, 1.6, .62], [1.86, 1.6, .34], [1.92, 1.6, .06]], .09, { m: 'trim' })
      k.at(1.3, 1.5, 1.35, () => k.lathe([[.12, -.05], [.2, 0], [.12, .05], [.06, 0], [.12, -.05]], { axis: 'x', m: 'metal', n: 8 }))
    })
    k.at(1.5, 1.72, -1.5, () => { k.lathe([[.2, 0], [.2, .16], [.09, .3], [.09, .5], [0, .5]], { m: 'frame', n: 8 }); k.tube([[0, .4, 0], [.04, 2.2, -.2], [.1, 3.8, -.6]], .035, { m: 'ink', step: 2, n: 5 }) })
    k.strokes(1.87, [[.3, -1.3, .4, .5], [.55, -1.35, .26, .5], [-.2, 1, .3, -.6]])
  })
  rig.sockets = {
    main: { node: tur, at: gun }, secondary: { node: tur, at: [2.35, 1.35, -.4], scale: .5 }, coax: { node: tur, at: [-1.45, .85, 1.75], scale: .4 }, roof: { node: tur, at: roof },
    front: { node: hull, at: [0, top - .5, 6.2] }, rear: { node: hull, at: [0, top + .1, bare ? -5.7 : -5.9] }, sides: { node: hull, at: [W + .2, top - .2, -.6] }, inside: { node: hull, at: [0, top + 1.45, -4.3], scale: .8 },
  }
  return { tur }
}
