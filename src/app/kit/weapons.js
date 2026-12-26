// The weapons. Each builder makes a gun whose root (the trunnion) is at 0,0,0, pointing along +Z, for a medium turret.
// (k: Kit, f: side) => { mouth: [[x, y, z]...], len }. What slides back on a shot goes into k.moving('recoil', ...).
import { rect, oval, inset } from './shape.js'

export const weapons = {}

weapons.cannon = (k, f) => {
  const red = f === 'soviet' || f === 'sand', blue = f === 'allied'
  const len = red ? 8.2 : blue ? 10.4 : 9.4, r = red ? .56 : blue ? .4 : .42
  // the mantlet: a thick shield that turns with the gun
  if (red) k.at(0, 0, -.1, () => k.lathe([[0, -.5], [1.02, -.5], [1.1, 0], [1.04, .35], [.86, .7], [.76, .8], [0, .8]], { axis: 'z', n: 14, soft: false, hi: [4], m: 'main' }))
  else if (blue) k.at(0, 0, .3, () => { k.box(2.1, 1.35, 1.1, { b: .2 }); k.at(0, 0, .75, () => k.box(1.25, 1.05, .7, { b: .16, m: 'panel' })) })
  else k.at(0, 0, .2, () => k.at(0, -.62, 0, () => k.plate([[-1, -.6], [1, -.6], [1.25, 0], [.55, .75], [0, .45], [-.55, .75], [-1.25, 0]], 1.24, { b: .14, low: true })))
  k.moving('recoil', [0, 0, 0], () => {
    // recoil sleeve, barrel, the bulge that clears the smoke, thermal bands
    k.lathe([[0, .6], [r * 1.62, .6], [r * 1.62, 1.7], [r * 1.45, 1.95], [r * 1.02, 1.95]], { axis: 'z', m: red ? 'frame' : 'metal', hi: [2] })
    if (blue) { // a square shroud with slots
      k.at(0, 0, 1.9 + len * .27, () => k.box(r * 2.3, r * 2.3, len * .54, { b: .12 }))
      k.one(() => { for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.at(s * r * 1.16, 0, 2.5 + i * .95, () => k.box(.06, r * .9, .5, { m: 'ink', b: 0 })) })
      k.one(() => { for (let i = 0; i < 5; i++) k.at(0, r * 1.16, 2.5 + i * .95, () => k.box(r * .9, .06, .5, { m: 'ink', b: 0 })) })
      k.lathe([[r * .92, 1.9 + len * .54], [r * .85, len - .4]], { axis: 'z', m: 'metal' })
      k.at(0, 0, len - .3, () => { k.box(r * 2.7, r * 1.9, 1.5, { b: .14, m: 'trim' }); k.one(() => { for (const z of [-.35, .05, .45]) for (const s of [-1, 1]) k.at(s * r * 1.36, 0, z, () => k.box(.06, r * 1.1, .2, { m: 'ink', b: 0 })) }) })
      k.at(0, 0, len + .44, () => k.lathe([[r * .62, 0], [r * .62, .03], [0, .03]], { axis: 'z', m: 'ink' }))
    } else if (red) {
      k.lathe([[r, 1.9], [r * .94, len * .52]], { axis: 'z', m: 'main' })
      k.lathe([[r * .94, len * .5], [r * 1.38, len * .54], [r * 1.38, len * .68], [r * .92, len * .73]], { axis: 'z', m: 'main', n: 16 })
      k.lathe([[r * .9, len * .72], [r * .86, len - 1.1]], { axis: 'z', m: 'main' })
      for (const z of [2.5, 3.2]) k.at(0, 0, z, () => k.lathe([[r * 1.02, 0], [r * 1.14, .03], [r * 1.14, .2], [r * 1.02, .23]], { axis: 'z', m: 'trim' }))
      // double-baffle brake
      k.at(0, 0, len - 1.15, () => { k.lathe([[r * .9, 0], [r * 1.5, .1], [r * 1.5, .5], [r * .95, .55], [r * .95, .8], [r * 1.72, .86], [r * 1.72, 1.36], [r * 1.5, 1.5], [r * .72, 1.5]], { axis: 'z', m: 'trim', n: 14, hi: [6] }); k.lathe([[r * .72, 1.5], [r * .72, 1.3], [0, 1.3]], { axis: 'z', m: 'ink' }) })
    } else {
      k.lathe([[r * 1.05, 1.9], [r * .72, len - 1.3]], { axis: 'z', m: 'main' })
      for (let i = 0; i < 4; i++) k.at(0, 0, 2.6 + i * 1.15, () => k.lathe([[r * .9, 0], [r * 1.22 - i * .03, .06], [r * 1.18 - i * .03, .3], [r * .85, .34]], { axis: 'z', m: 'frame' }))
      // the muzzle opens like a flower: five petals
      k.at(0, 0, len - 1.4, () => {
        for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, r * .62, 0, () => k.loft([{ y: 0, p: rect(r * .7, .12) }, { y: .8, p: rect(r * 1.25, .14, .02).map(([x, z]) => [x, z - .12]) }, { y: 1.35, p: rect(r * .5, .1, .02).map(([x, z]) => [x, z - .42]) }], { m: 'trim' }), [Math.PI / 2, 0, 0]), [0, 0, i / 5 * Math.PI * 2])
        k.lathe([[r * .72, 0], [r * .8, .9], [r * .5, .9], [0, .7]], { axis: 'z', m: 'frame' })
      })
    }
  })
  // the small gun beside it
  k.at(red ? .78 : .7, blue ? -.1 : .1, .75, () => { k.rod(.13, 1.5, { m: 'metal' }); k.at(0, 0, 1.45, () => k.rod(.19, .4, { m: 'frame' })) })
  return { mouth: [[0, 0, len + .5]], len }
}
