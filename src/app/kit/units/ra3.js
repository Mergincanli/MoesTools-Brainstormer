// Red Alert 3: Allied machines of warm grey steel with blue panels, Soviet ones of olive castings with red, and the pale, folded ones of the Rising Sun with a red disc.
import { rect, oval, both, scaled, star } from '../shape.js'
import { ball, blade, CUTS, dome, hull, sec, skin, lerp } from '../forms.js'
import { afloat, spinner, tracks, trooper, tyre, walk, wheels } from '../frames.js'
import { aim, cover, form, hide, limb, on, taper } from '../beasts.js'
import { band, block, boot, cloth, face, front, hose, MAN, palm, slice, spots, stack } from './ra2.js'

export const models = {}
const PI = Math.PI
const rows = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0))
/** A squared bar through points [x, y, z, width, height]. ref: the way that stays to its side. */
const beam = (k, pts, m = 'main', o = {}) => blade(k, pts.map(([x, y, z, w, h]) => [x, y, z, w / 2, h / 2]), { m, cut: CUTS.bar, flat: true, seg: 1, ...o })
/** The red disc of the Rising Sun, lying on a surface (Y up from it). */
const sun = (k, r, m = 'trim') => k.lathe([[r, 0], [r, .05], [0, .06]], { n: 20, m })
/** Rows of dark slots in a surface that faces up: nx by nz of them. */
const slots = (k, nx, nz, dx, dz, w, l, m = 'ink') => k.one(() => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.at((i - (nx - 1) / 2) * dx, 0, (j - (nz - 1) / 2) * dz, () => k.box(w, .08, l, { m, b: 0 })) })

/** A plate on the slanted flank of a hull, between z0 and z1, from f0 (its roof edge) to f1 (its shoulder). S: [z, roof half width, roof height, shoulder half width, shoulder height]. lean: how far its upper edge is shifted. */
const patch = (k, S, z0, z1, f0, f1, m, { h = .12, lean = 0 } = {}) => {
  const P = (z, f, d) => { const i = Math.max(0, Math.min(S.length - 2, S.findIndex((q, j) => S[j + 1] && (q[0] - z) * (S[j + 1][0] - z) <= 0))), t = (z - S[i][0]) / (S[i + 1][0] - S[i][0]), [, a, b, c, e] = S[i].map((q, j) => lerp(q, S[i + 1][j], t)), l = Math.hypot(c - a, b - e); return [lerp(a, c, f) + (b - e) / l * d, lerp(b, e, f) + (c - a) / l * d, z] }
  const R = (d, e) => [[z0 + e + lean, f0 + e * .3], [z1 - e + lean, f0 + e * .3], [z1 - e, f1 - e * .3], [z0 + e, f1 - e * .3]].map(([z, f]) => P(z, f, d)); skin(k, [R(-.06, 0), R(h * .6, 0), R(h, .07)], { m, hi: i => i === 1 })
}

// ================================================================ Allies
const ALLIED = { main: '#a09b9b', panel: '#2b50f0', trim: '#77747c', frame: '#45444c', metal: '#c6c3c4', rubber: '#2b2a30', glow: '#86f0ff', accent: '#eae4da', ink: '#101119', glass: '#d6c98e' }

// ---------------------------------------------------------------- Cryocopter: a boxy cabin with a ribbed hose looped around its nose, stubby cooled wings, and two tail booms with a big fan held between them
models['ra3.allied.cryocopter'] = { paint: ALLIED, build(rig) {
  const root = afloat(rig, 3.0, .2, .9)
  rig.add('body', root, k => {
    // the cabin: a low nose, a slanted front, a high square back
    const H = [sec(-3.4, [1.25, 2.3], [1.75, 1.5, -.3], [1.1, -.7]), sec(-2.6, [1.35, 2.6], [1.9, 1.6, -.6], [1.2, -1.05]), sec(.7, [1.3, 2.6], [1.85, 1.35, -.75], [1.2, -1.2]), sec(2.9, [1.0, .95], [1.6, .55, -.7], [1.1, -1.1]), sec(4.6, [.75, .35], [1.15, .05, -.6], [.8, -.9])]
    hull(k, H, { m: 'main' })
    // the panes: two in front with a post between, one at each corner, two in the roof
    k.mirror(() => {
      const pane = (a, b, c, d, t = .1, m = 'glass') => skin(k, [[a, b, c, d], [a, b, c, d].map(p => [p[0] + t * .4, p[1] + t, p[2] + t * .6])], { m })
      pane([.14, 1.08, 2.88], [.98, 1.02, 2.84], [1.16, 2.3, 1.15], [.14, 2.36, 1.15]); pane([1.16, .98, 2.72], [1.62, .72, 2.5], [1.76, 1.6, .95], [1.4, 2.2, 1.12], .12)
      k.at(1.86, .75, .1, () => k.box(.14, .9, .9, { m: 'glass', b: .05 })); k.at(.72, 2.62, .0, () => k.plate(rect(.8, .8, .12), .14, { m: 'glass', b: .05 }))
      // intakes on the shoulders, with slats at the side
      k.at(1.72, 1.55, -1.9, () => { block(k, 1.0, 1.35, 2.6, 'main', { c: .2, y: -.8 }); k.at(0, .56, -.3, () => k.plate(rect(.62, 1.1, .1), .1, { m: 'panel', b: .04 })); k.at(.5, -.2, .1, () => { k.box(.1, .8, 1.5, { m: 'ink', b: .03 }); k.one(() => { for (const z of [-.5, -.17, .17, .5]) k.at(.05, 0, z, () => k.box(.1, .84, .16, { m: 'trim', b: 0 })) }) }) })
      k.at(.62, 2.9, -.95, () => { block(k, .95, .75, 1.5, 'panel', { c: .2, y: -.35 }); k.at(0, .02, .76, () => k.box(.7, .42, .1, { m: 'ink', b: .02 })) })
    })
    k.at(0, 2.75, -2.2, () => block(k, 1.9, .8, 2.3, 'main', { c: .3, y: -.35 })); beam(k, [[0, 2.55, 1.2, .34, .4], [0, 3.1, -1.4, .4, .5]], 'frame')
    // the head of the rotor: a wide drum with blue rings
    k.at(0, 3.0, -2.0, () => { k.lathe([[.6, 0], [.7, .5], [1.2, .75], [1.3, .95], [1.3, 1.3], [1.15, 1.42]], { n: 22, m: 'metal', hi: [4] }); k.lathe([[1.16, 1.36], [1.0, 1.46], [.3, 1.52], [0, 1.52]], { n: 22, m: 'panel' }); k.lathe([[.62, 1.44], [.62, 1.56], [.5, 1.6], [.4, 1.56]], { n: 18, m: 'metal' }) })
    // the nose, all blue, with the searchlight on it
    k.at(0, .18, 4.0, () => k.plate(both([[.78, -1.0], [1.22, -.2], [1.08, .9], [.6, 1.3]]), .4, { m: 'panel', b: .12 }), [.22, 0, 0]); k.at(-.1, .75, 4.3, () => { ball(k, .32, { m: 'metal', n: 12 }); k.at(0, 0, .2, () => k.lathe([[.22, 0], [.22, .18], [0, .2]], { axis: 'z', n: 12, m: 'accent' })) })
    // the wings: ribbed at the root, a blue cooler with holes, a bent tip
    k.mirror(() => {
      const W = [[1.6, -.35, 2.0, -1.5, .5], [2.7, -.5, 1.7, -1.6, .42], [4.7, -.85, .6, -1.9, .3]], P = ([x, y, a, b, t]) => [[x, y - t / 2, a - .1], [x, y, a], [x, y + t / 2, a - .2], [x, y + t / 2, b + .1], [x, y, b], [x, y - t / 2, b + .1]]
      skin(k, W.map(P), { m: 'main', hi: [1] }); k.at(2.15, -.18, .1, () => k.one(() => { for (const z of [-.9, -.45, 0, .45, .9]) k.at(0, 0, z, () => k.box(.95, .14, .22, { m: 'metal', b: .03 })) }), [0, 0, -.14])
      k.at(3.52, -.4, -.25, () => { k.plate([[-.75, -1.25], [.9, -1.32], [.9, .7], [-.75, 1.15]], .14, { m: 'panel', b: .05 }); k.at(0, .16, -.08, () => slots(k, 2, 4, .74, .5, .5, .24)) }, [0, .02, -.18])
      skin(k, [[4.6, -.83, .8, -2.0, .32], [5.3, -1.45, .1, -2.05, .26], [5.4, -1.75, -.1, -2.05, .2]].map(P), { m: 'metal', hi: [1] })
      // the hose from the nose to the root of the wing
      hose(k, [[.7, -.45, 5.15], [1.55, -.6, 5.0], [2.2, -.7, 3.9], [2.25, -.65, 2.6], [1.8, -.55, 1.5]], .44, { m: 'accent', rib: 'trim', n: 15, step: 5 })
      // a boom, banded, and the fin at its end
      beam(k, [[1.2, 1.5, -3.0, .85, .85], [1.35, 1.6, -4.4, .62, .62], [1.62, 1.85, -8.6, .54, .54]], 'main'); beam(k, [[1.46, 1.71, -5.8, .7, .7], [1.63, 1.86, -8.4, .66, .66]], 'panel'); beam(k, [[1.37, 1.62, -4.5, .8, .8], [1.39, 1.64, -4.9, .8, .8]], 'panel')
      skin(k, [[1.7, 1.9, -7.3, -8.7, .3], [3.1, 2.5, -8.2, -9.4, .24], [3.3, 3.2, -8.7, -9.7, .2]].map(P), { m: 'panel', hi: [1] }); k.at(3.24, 3.0, -9.1, () => k.box(.36, .5, 1.1, { m: 'accent', b: .06 }), [0, 0, -.3])
    })
    // the ring of the fan
    k.at(0, 1.9, -8.0, () => { k.lathe([[1.42, -.6], [1.62, -.5], [1.66, .5], [1.48, .62], [1.36, .4], [1.36, -.45], [1.42, -.6]], { axis: 'z', n: 24, m: 'metal', hi: [2] }); k.lathe([[1.62, -.16], [1.72, -.12], [1.72, .12], [1.62, .16]], { axis: 'z', n: 24, m: 'panel' }) })
  })
  const fan = spinner(rig, root, [0, 1.9, -8.0], 9, [PI / 2, 0, 0])
  rig.add('drive', fan, k => { k.lathe([[0, -.5], [.4, -.4], [.44, .3], [.26, .6], [0, .66]], { n: 14, m: 'panel', soft: true }); k.around(6, () => k.at(0, 0, .3, () => k.plate([[-.18, 0], [.18, 0], [.3, 1.0], [-.3, 1.0]], .1, { m: 'frame', b: .02, low: true }), [0, 0, .5])) })
  const rotor = spinner(rig, root, [0, 4.35, -2.0], 5)
  rig.add('drive', rotor, k => { k.lathe([[0, 0], [.42, 0], [.42, .24], [.3, .34], [0, .36]], { n: 14, m: 'frame' }); k.around(4, () => { k.at(0, .1, .3, () => k.box(.24, .18, 1.2, { m: 'frame', b: .05 })); k.at(0, .06, .8, () => k.plate([[-.22, 0], [.3, .2], [.36, 5.0], [-.26, 5.0]], .12, { m: 'metal', b: .03, low: true }), [0, 0, .1]) }, .3) })
  const gun = rig.add('main', root, k => k.moving('recoil', [0, -.45, 5], () => {
    // the freezer across the nose: a drum with blue bands and a lens in its middle
    k.at(0, -.42, 5.05, () => { k.lathe([[0, -1.0], [.5, -1.0], [.62, -.86], [.62, .86], [.5, 1.0], [0, 1.0]], { axis: 'x', n: 18, m: 'panel', hi: [1, 3] }); k.mirror(() => k.lathe([[.6, .42], [.7, .46], [.7, .62], [.6, .66]], { axis: 'x', n: 18, m: 'metal' })); k.at(0, -.05, .42, () => { k.lathe([[.38, 0], [.42, .16], [.42, .4], [.3, .46], [.26, .3], [0, .3]], { axis: 'z', n: 14, m: 'metal', hi: [2] }); k.at(0, 0, .3, () => ball(k, .24, { m: 'glow', n: 12 })) }) })
  }))
  rig.main = { ...gun, mouth: [[0, -.47, 5.95]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Multigunner IFV: a wedge of a dune buggy on four open wheels, black slanted window, blue panels, and two boxes of red missiles on the roof
models['ra3.allied.multigunner-ifv'] = { paint: { ...ALLIED, main: '#7d808e', trim: '#5c5f6d', frame: '#3d3f49', metal: '#aeb1bc', accent: '#d42a26', glass: '#23262f', glow: '#e6ee8a' }, build(rig) {
  const at = [[3.2, 4.4, 1.35, 1.35], [3.0, -3.9, 1.5, 1.5]]
  wheels(rig, { at, look(k, r, w) {
    tyre(k, r, w, { blocks: 0 }); k.one(() => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; for (const s of [1, -1]) k.at(s * w * .24, Math.cos(a + s * .1) * r, Math.sin(a + s * .1) * r, () => k.box(w * .5, .2, r * .24, { m: 'rubber', b: .04 }), [a, 0, s * -.05]) } })
    k.lathe([[r * .64, w * .36], [r * .6, w * .5], [r * .52, w * .5], [r * .44, w * .22], [r * .2, w * .24], [r * .18, w * .4], [0, w * .42]], { axis: 'x', n: 16, m: 'metal', hi: [1] }); k.lathe([[r * .64, -w * .4], [0, -w * .4]], { axis: 'x', n: 16, m: 'frame' })
    k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.at(w * .26, Math.cos(a) * r * .34, Math.sin(a) * r * .34, () => k.lathe([[.12, 0], [.12, .05], [0, .05]], { axis: 'x', n: 6, m: 'ink' })) } })
  } })
  rig.add('body', null, k => {
    // the body: narrow and low in front, high and wide over the rear wheels
    const H = [sec(-5.4, [1.3, 4.1], [2.0, 3.3, 2.1], [1.2, 1.5]), sec(-4.2, [1.6, 4.7], [2.4, 3.6, 1.8], [1.5, 1.1]), sec(-.3, [1.6, 4.7], [2.4, 3.2, 1.3], [1.5, .8]), sec(2.0, [1.15, 3.35], [1.85, 2.5, 1.1], [1.3, .75]), sec(3.4, [1.05, 2.35], [1.5, 2.0, 1.05], [1.1, .75]), sec(5.9, [.95, 1.95], [1.25, 1.75, 1.05], [.95, .85])]
    hull(k, H, { m: 'main' })
    // the window, black, in a blue frame; the panels above and below it
    k.at(0, 2.94, 2.72, () => { k.plate(both([[.95, -1.0], [.86, 1.0]]), .16, { m: 'panel', b: .05 }); k.at(0, .1, .16, () => k.plate(both([[.8, -.66], [.76, .72]]), .14, { m: 'glass', b: .05 })); k.at(0, .14, -.78, () => k.plate(rect(1.0, .24, .05), .1, { m: 'trim', b: .03 })) }, [.66, 0, 0])
    k.at(0, 4.02, 1.0, () => k.plate(both([[1.25, -.8], [1.02, .75]]), .16, { m: 'panel', b: .06 }), [.52, 0, 0]); k.at(0, 2.2, 4.7, () => k.plate(both([[.92, -.8], [.82, .75]]), .16, { m: 'panel', b: .06 }), [.15, 0, 0])
    // the grille with its bars, and lights at the corners
    k.at(0, 1.42, 5.95, () => { k.box(2.3, 1.0, .5, { m: 'frame', b: .1 }); for (const x of [-.62, -.21, .21, .62]) k.at(x, .02, .3, () => slice(k, [[-.1, -.56], [.1, -.56], [.2, 0], [.1, .56], [-.3, .56]], .24, { m: 'metal', b: .05 })); k.mirror(() => k.at(1.02, .05, .2, () => { k.box(.44, .66, .34, { m: 'trim', b: .06 }); k.at(0, .13, .18, () => k.box(.3, .2, .06, { m: 'glow', b: .02 })); k.at(0, -.15, .18, () => k.box(.3, .2, .06, { m: 'glow', b: .02 })) })) })
    k.mirror(() => {
      // slanted blue panels between dark ribs along the flank, small bottles below them
      const F = [[-5.4, 1.4, 4.05, 2.0, 3.3], [-4.2, 1.7, 4.6, 2.4, 3.6], [-.3, 1.7, 4.6, 2.4, 3.2], [2.0, 1.25, 3.28, 1.85, 2.5], [3.4, 1.15, 2.3, 1.5, 2.0]]
      patch(k, F, -4.0, -2.3, .12, .96, 'panel', { lean: .5 }); patch(k, F, -1.9, -.72, .12, .96, 'panel', { lean: .4 }); patch(k, F, .5, 1.5, .08, .96, 'panel', { lean: .3 }); patch(k, F, -.2, .3, .05, 1, 'frame', { lean: .3, h: .2 }); patch(k, F, -2.2, -2.0, .05, 1, 'frame', { lean: .5, h: .24 })
      k.at(2.36, 2.5, -2.2, () => k.box(.24, .9, 3.0, { m: 'trim', b: .08 })); k.at(2.12, 2.35, .7, () => k.box(.3, .5, 1.8, { m: 'trim', b: .08 }), [0, .24, 0])
      for (const z of [-1.2, -.7, -.2, .3]) k.at(2.32, 1.62, z, () => { k.lathe([[0, -.42], [.2, -.4], [.24, -.3], [.24, .3], [.14, .42], [0, .42]], { n: 10, m: 'panel' }) })
      // arms out to the wheels
      for (const [x, z, y0, z0, r] of [[3.2, 4.4, 1.35, 3.9, 1.35], [3.0, -3.9, 1.7, -3.6, 1.5]]) { for (const [a, b] of [[.32, .5], [-.28, -.5]]) beam(k, [[1.1, y0 + a, z0 + b, .5, .34], [x - .5, r + a * .5, z + b * .5, .4, .3]], 'frame', { ref: [0, 0, 1] }); k.tube([[1.2, y0 + 1.0, z0], [x - .55, r + .3, z]], .22, { m: 'metal', step: 1 }) }
      k.at(2.65, 3.1, -4.1, () => k.box(1.2, .28, 2.4, { m: 'main', b: .08 }), [0, 0, -.2])
    })
    k.at(0, 4.72, .1, () => { k.plate(rect(1.3, 1.1, .16), .16, { m: 'trim', b: .05 }); k.at(0, .18, 0, () => slots(k, 1, 3, 0, .3, .9, .12)) })
  })
  const gun = rig.add('main', null, k => k.at(0, 4.72, -2.3, () => {
    // the mount: a round hatch between the two launchers
    k.lathe([[1.0, 0], [1.0, .5], [.86, .62], [.6, .62], [.5, .5], [0, .5]], { n: 18, m: 'trim', hi: [1] }); k.lathe([[.42, .5], [.42, .7], [.3, .76], [0, .76]], { n: 14, m: 'metal' })
    k.mirror(() => k.at(1.5, .82, .1, () => {
      block(k, 1.75, 1.36, 4.6, 'frame', { c: .24, y: -.64, t: .8 })
      for (const z of [-1.9, -.7, .6, 1.9]) k.at(0, .05, z, () => k.box(1.92, 1.5, .3, { m: 'metal', b: .08 }))
      k.at(0, -.02, 2.3, () => k.box(1.5, 1.04, .14, { m: 'ink', b: .03 }))
      k.moving('recoil', [0, 0, 0], () => { for (const x of [-.48, 0, .48]) for (const y of [-.27, .25]) k.at(x, y, 2.2, () => k.lathe([[.22, 0], [.24, .3], [.2, .5], [0, 1.0]], { axis: 'z', n: 10, m: 'accent' })) })
    }))
  }, [-.05, 0, 0]))
  rig.main = { ...gun, mouth: [[1.62, 5.9, 1.0], [-1.62, 5.9, 1.0]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Tanya: wavy blonde hair, a short tan top with a white and blue triangle, blue camouflage trousers with holsters, high black boots, and a heavy pistol in each hand
const tanya = {
  ...palm('accent', .6),
  bones: { ...MAN, scale: .3, hip: [.72, 4.7], a: 2.05, b: 2.0, foot: [1.25, 1.0, -.75], waist: 5.1, neck: 2.72, headZ: .1, shoulder: [1.5, 2.2, 0], arm: [1.8, 1.8], chest: .12, look: -.2 },
  thigh(k, a) {
    const S = cloth(k, [[-.4, 0, .78, .84, .86], [.4, 0, .84, .86, .88], [1.2, 0, .7, .74, .74], [a, .02, .6, .66, .62]], { m: 'panel' }); spots(k, S, [[.7, -.3, .36, .7], [1.6, .6, .34, .7], [1.7, PI, .4, .8]], 'main'); spots(k, S, [[1.1, .9, .24, .5]], 'frame')
    band(k, S, 1.02, .1, 'rubber'); band(k, S, 1.72, .1, 'rubber'); k.at(.92, -.72, .02, () => { k.box(.42, 1.5, .8, { m: 'rubber', b: .1 }); k.at(.05, .86, -.05, () => k.box(.3, .4, .5, { m: 'metal', b: .06 })) }, [0, 0, .06])
  },
  shin(k, b) {
    const S = cloth(k, [[-.2, .02, .6, .68, .62], [.35, .04, .72, .78, .7], [.75, .02, .56, .6, .58]], { m: 'panel' }); spots(k, S, [[.9, .2, .4, .8]], 'main')
    stack(k, [[-b - .15, .46, .52, -.04], [-1.4, .5, .55, -.02], [-.85, .62, .68, 0], [-.72, .6, .66, 0, true]], { m: 'rubber' })
  },
  boot(k, h) { boot(k, h, { m: 'rubber', sole: 'ink', w: .54, l: 1.45 }) },
  pelvis(k) {
    const S = cloth(k, [[-.04, 0, 1.16, .82, .82], [.4, 0, 1.36, .92, 1.0], [.8, 0, 1.4, .9, 1.02], [1.2, 0, .9, .7, .8]], { m: 'panel', n: 18 }); spots(k, S, [[1.5, .7, .5, .3], [1.6, -1.2, .5, .3]], 'main')
    stack(k, [[-.4, 1.36, 1.0], [-.34, 1.44, 1.08], [.0, 1.36, 1.0], [.05, 1.28, .9, 0, true]], { m: 'rubber', n: 18 }); k.at(0, -.16, 1.06, () => k.box(.5, .4, .16, { m: 'metal', b: .05 })); k.mirror(() => k.at(.95, -.2, .8, () => k.box(.44, .5, .36, { m: 'rubber', b: .08 }), [0, .6, 0]))
  },
  torso(k) {
    cloth(k, [[-2.8, -.04, .5, .5, .48], [-2.55, -.04, 1.05, .62, .62], [-2.2, 0, 1.36, .76, .74], [-1.6, .02, 1.22, .8, .74], [-.8, .02, .92, .68, .66], [-.1, 0, 1.06, .74, .74], [.1, 0, 1.14, .8, .8]], { m: 'accent', n: 18 })
    // the top: bust, straps and a bare waist
    cloth(k, [[-2.1, .06, 1.24, .82, .84], [-1.75, .14, 1.36, 1.0, .9], [-1.45, .14, 1.28, .98, .88], [-1.12, .06, 1.1, .82, .84]], { m: 'main', n: 18 })
    k.mirror(() => { k.at(.54, 1.66, .56, () => ball(k, .58, { m: 'main', n: 14 })); k.tube([[.62, 2.05, .74], [.72, 2.5, .5], [.7, 2.62, 0], [.66, 2.4, -.5], [.6, 1.95, -.74]], .12, { m: 'main', step: 3 }) })
    front(k, 0, 2.02, .96, () => { k.plate([[-.4, 0], [.4, 0], [0, .66]], .14, { m: 'glow', b: .03 }); k.at(0, .1, .06, () => k.plate([[-.24, .02], [.24, .02], [0, .4]], .1, { m: 'panel', b: .02 })) }, -.12)
    k.at(0, .5, .74, () => k.box(.1, .14, .1, { m: 'ink', b: 0 })); k.mirror(() => k.tube([[.4, 2.62, .3], [.24, 2.4, .66], [.04, 2.2, .8]], .05, { m: 'metal', step: 2 }))
  },
  head(k) {
    face(k, { brow: 'frame', fine: true }); k.at(0, .6, .93, () => k.box(.34, .11, .12, { m: 'glass', b: .04 }))
    // the hair: a full bob, parted on one side, that falls over one cheek and turns out in curls
    const lock = (p, w = .3) => taper(k, p.map(([x, y, z, r]) => [x, y, z, r, r * .8]), { m: 'trim', n: 8, seg: 3 })
    k.at(0, 1.34, -.14, () => { dome(k, 1.0, .86, { m: 'trim', n: 18 }) }); stack(k, [[.3, .7, .3, -.62], [.5, .98, .5, -.48], [.9, 1.06, .7, -.36], [1.4, 1.02, .78, -.32]], { m: 'trim', n: 16 })
    k.mirror(() => { lock([[.6, 1.95, .5, .2], [.98, 1.55, .42, .34], [1.08, 1.05, .28, .4], [1.0, .62, .22, .32], [1.22, .36, .3, .06]]); lock([[.8, 1.5, -.4, .3], [1.14, 1.0, -.3, .42], [1.02, .5, -.35, .34], [1.32, .2, -.3, .06]]); lock([[.4, 1.0, -.95, .36], [.45, .45, -1.0, .36], [.75, .14, -1.05, .06]]) })
    lock([[-.35, 2.12, .4, .24], [.3, 2.05, .78, .34], [.72, 1.6, .84, .3], [.88, 1.08, .78, .24], [.8, .7, .76, .18], [.98, .5, .82, .05]]); lock([[-.3, 2.14, .3, .26], [-.62, 1.85, .72, .24], [-.84, 1.4, .62, .16], [-.92, 1.0, .5, .06]])
  },
  pad() {},
  upper(k, a) { cloth(k, [[-.46, 0, .06, .08, .08], [-.38, 0, .28, .32, .32], [-.1, 0, .46, .5, .5], [.35, 0, .48, .5, .5], [1.0, 0, .38, .42, .4], [a, 0, .34, .37, .37]], { m: 'accent' }) },
  fore(k, b) { cloth(k, [[-.22, 0, .2, .22, .22], [-.05, 0, .35, .38, .38], [.45, 0, .39, .41, .39], [b - .1, 0, .26, .27, .28]], { m: 'accent' }) },
}
const pistol = k => {
  slice(k, [[-.75, .14], [-.75, .62], [-.5, .74], [2.1, .74], [2.1, .22], [1.7, .06], [-.3, .06]], .56, { m: 'metal', b: .1 }); k.at(0, .74, .7, () => k.box(.24, .12, 2.3, { m: 'rubber', b: .03 })); k.mirror(() => k.at(.29, .46, -.3, () => k.one(() => { for (const z of [-.2, 0, .2]) k.at(0, 0, z, () => k.box(.05, .36, .09, { m: 'ink', b: 0 })) })))
  slice(k, [[-.55, .1], [.2, .1], [.05, -1.05], [-.75, -1.05]], .46, { m: 'rubber', b: .1 }); k.tube([[.2, -.0, 0], [.66, -.0, 0]].map(([z, y]) => [0, y, z]), .01); slice(k, [[.2, .1], [.75, .1], [.7, -.32], [.25, -.4], [.25, -.3], [.6, -.24], [.62, 0], [.25, 0]], .16, { m: 'metal', b: .03 })
  k.at(0, .46, 2.06, () => k.lathe([[.18, 0], [.18, .1], [0, .1]], { axis: 'z', n: 10, m: 'ink' }))
}
models['ra3.allied.tanya'] = { paint: { main: '#93804c', panel: '#3f66c4', trim: '#f7cf6b', frame: '#5b4a3a', metal: '#565a66', rubber: '#2a2a31', glow: '#ffffff', accent: '#efb58f', ink: '#15120f', glass: '#c2483f' }, build: (rig, u) => trooper(rig, u, tanya, { right: { at: [-1.85, 1.35, 2.4], rot: [-.02, -.1, 0], draw: pistol, swing: .1, grip: { at: [0, -.35, -.12], pole: [-.7, -1, -.1] }, mouth: [[0, .46, 2.2]] }, left: { at: [1.6, 1.95, 2.6], rot: [-.02, .12, 0], draw: pistol, swing: .1, grip: { at: [0, -.35, -.12], pole: [.8, -1, -.1] }, mouth: [[0, .46, 2.2]] } }) }

// ================================================================ Rising Sun
// In the game its machines are pale steel with gold and the red disc.
const RISING = { main: '#dcdad3', panel: '#f2a324', trim: '#c8202c', frame: '#4b4a50', metal: '#a4a4a8', rubber: '#2d2b31', glow: '#8fdcff', accent: '#ffffff', ink: '#120f14', glass: '#58b6e6' }

// ---------------------------------------------------------------- Mecha Tengu: a jet fighter that stands up: the nose with its round mouth hangs forward, wings with red discs and two rockets on its back, long arms and short legs below
models['ra3.empire.mecha-tengu'] = { paint: { ...RISING, main: '#b9b9ba' }, build(rig) {
  const root = afloat(rig, .9, .24, 1.3), body = rig.node(root, [0, 5.4, 0], [.2, 0, 0])
  // the legs, half bent, that only steady it
  rig.add('drive', root, k => k.mirror(() => {
    k.at(1.0, 4.2, -.9, () => k.lathe([[0, -.6], [.7, -.6], [.8, -.48], [.8, .48], [.7, .6], [0, .6]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }))
    beam(k, [[1.15, 4.2, -.8, .9, 1.0], [1.35, 3.6, -.3, 1.25, 1.35], [1.45, 2.75, .45, .95, 1.0]], 'main'); k.at(1.45, 2.7, .5, () => k.lathe([[0, -.62], [.5, -.62], [.58, -.5], [.58, .5], [.5, .62], [0, .62]], { axis: 'x', n: 14, m: 'metal', hi: [1, 3] }))
    beam(k, [[1.45, 2.65, .35, .7, .8], [1.45, 2.0, -.1, 1.1, 1.2], [1.45, .8, -.65, .95, .95]], 'main'); front(k, 1.45, 2.75, .72, () => k.plate(both([[.36, -.1], [.46, .4], [.3, 1.1]]), .3, { m: 'panel', b: .08 }), .45)
    k.at(1.45, .62, -.6, () => { k.box(.8, .5, .8, { m: 'frame', b: .12 }); for (const [a, l] of [[-.42, 1.35], [.42, 1.35], [PI, .9]]) k.at(0, -.2, 0, () => slice(k, [[.1, -.38], [l, -.42], [l * .9, -.12], [.2, .3]], .62, { m: 'main', b: .1 }), [0, a, 0]) })
  }))
  rig.add('body', body, k => {
    // the fuselage, with the gold ring of its mouth
    const S = form([[0, .1, -2.6, 1.0, .9, .9, 2.6], [0, .15, -1.2, 1.35, 1.15, 1.2, 2.6], [0, .1, .6, 1.25, 1.05, 1.1, 2.4], [0, 0, 2.2, 1.0, .9, .95], [0, 0, 3.6, .98, .96, .96]])
    hide(k, S, { m: 'main', n: 18 }); k.lathe([[.98, 3.4], [1.08, 3.55], [1.12, 4.5], [1.02, 5.0], [.84, 5.2], [.7, 5.2]], { axis: 'z', n: 20, m: 'panel', hi: [3] }); k.lathe([[.72, 5.2], [.62, 4.2], [0, 4.1]], { axis: 'z', n: 20, m: 'ink' })
    k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(Math.cos(a) * 1.08, Math.sin(a) * 1.08, 4.1, () => k.box(.14, .14, .7, { m: 'rubber', b: .03 })) } })
    const C = form([[0, .9, -.3, .5, .3, .3], [0, .95, .5, .72, .62, .4], [0, .85, 1.5, .66, .6, .4], [0, .7, 2.5, .4, .3, .3]]); hide(k, C, { m: 'glass', n: 14 }); for (const u of [.8, 1.5, 2.2]) cover(k, C, { u: [u - .05, u + .05], v: [-1.7, 1.7], h: .08, m: 'panel', na: 1, nb: 8, b: .02 }); cover(k, C, { u: [.3, 2.8], v: [-.07, .07], h: .09, m: 'panel', na: 5, nb: 1, b: .02 })
    k.mirror(() => {
      // the shoulders of the plane: folded boxes with gold edges
      skin(k, [[[.9, -.7, -2.2], [.9, .75, -2.2], [2.3, .5, -2.0], [2.5, -.1, -2.0], [2.2, -.7, -2.0]], [[.9, -.85, -.2], [.9, .85, -.2], [2.5, .62, -.2], [2.8, -.1, -.2], [2.3, -.85, -.2]], [[.9, -.6, 1.3], [.9, .55, 1.3], [1.7, .4, 1.3], [1.95, -.1, 1.3], [1.7, -.6, 1.3]]], { m: 'main', hi: [1] })
      k.at(1.75, .68, -.6, () => k.plate([[-.75, -1.4], [.6, -1.2], [.62, .4], [-.1, 1.7], [-.75, 1.7]], .16, { m: 'panel', b: .05 }), [0, 0, -.14]); k.at(1.72, .84, -.9, () => k.plate(rect(.8, 1.2, .16), .14, { m: 'frame', b: .04 }), [0, 0, -.14])
    })
    // the back: wings folded up behind it, each with the red disc and a gold front edge, and two short ones before them
    k.mirror(() => {
      const P = ([x, y, a, b, t]) => [[x, y - t / 2, a - .1], [x, y, a], [x, y + t / 2, a - .25], [x, y + t / 2, b + .2], [x, y, b], [x, y - t / 2, b + .2]]
      const W = [[.6, 1.7, .5, -2.0, .4], [2.6, 2.25, -.5, -2.6, .3], [5.0, 2.9, -1.7, -3.4, .22], [5.7, 3.1, -2.2, -3.4, .16]]; skin(k, W.map(P), { m: 'main', hi: [1] })
      skin(k, [[1.2, 1.88, .52, -.1, .46], [2.6, 2.26, -.4, -.95, .38], [4.6, 2.8, -1.4, -1.85, .3]].map(P), { m: 'panel', hi: [1] }); k.at(3.75, 2.76, -2.15, () => sun(k, .74), [0, .3, .27])
      skin(k, [[.8, 1.5, 1.4, .1, .36], [1.7, 2.1, 1.1, .0, .28], [2.7, 2.9, .5, -.3, .2]].map(P), { m: 'main', hi: [1] }); skin(k, [[1.0, 1.66, 1.46, 1.0, .4], [1.7, 2.12, 1.2, .8, .34], [2.72, 2.95, .6, .2, .26]].map(P), { m: 'panel', hi: [1] })
      // a rocket
      k.at(.72, 2.5, -1.2, () => { k.lathe([[0, -1.9], [.4, -1.9], [.52, -1.7], [.62, -1.4], [.62, 1.5]], { axis: 'z', n: 16, m: 'panel' }); k.lathe([[.6, 1.4], [.72, 1.5], [.72, 2.0], [.5, 2.4], [.2, 2.6], [0, 2.6]], { axis: 'z', n: 16, m: 'frame', hi: [1] }); for (const z of [-1.1, .3]) k.lathe([[.6, z - .14], [.7, z - .1], [.7, z + .1], [.6, z + .14]], { axis: 'z', n: 16, m: 'frame' }); k.at(0, 0, -1.9, () => { k.lathe([[.34, .1], [.46, -.2], [.56, -.6], [.42, -.6], [.3, 0]].reverse(), { axis: 'z', n: 14, m: 'metal' }); k.lathe([[0, -1.7], [.2, -1.2], [.36, -.6], [.36, -.1]], { axis: 'z', n: 12, m: 'glow', soft: true }) }) })
    })
    k.at(0, 1.6, -1.1, () => block(k, 1.7, 1.1, 2.6, 'frame', { c: .3, y: -.6 }))
  })
  // the arms: long, dark in the joints, a gold plate on the forearm, open hands
  rig.add('secondary', body, k => k.mirror(() => {
    k.at(2.75, -.15, -.7, () => k.lathe([[0, -.5], [.66, -.5], [.76, -.38], [.76, .4], [.62, .56], [0, .56]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }))
    beam(k, [[3.0, -.2, -.7, .8, .9], [3.45, -1.2, -.95, .95, 1.05], [3.6, -2.1, -.9, .7, .75]], 'main'); k.at(3.6, -2.2, -.85, () => ball(k, .5, { m: 'metal', n: 12 }))
    beam(k, [[3.6, -2.2, -.8, .7, .8], [3.65, -3.0, -.1, 1.05, 1.15], [3.6, -3.7, .7, .75, .8]], 'main'); beam(k, [[3.86, -2.3, -.55, .5, .7], [3.98, -3.0, .06, .62, 1.0], [3.86, -3.6, .75, .4, .6]], 'panel')
    k.at(3.58, -3.85, .9, () => { k.box(.62, .75, .8, { m: 'frame', b: .12 }); for (const x of [-.24, .02, .28]) taper(k, [[x, -.2, .3, .17], [x, -.5, .75, .17], [x, -1.05, .85, .14], [x, -1.35, .6, .06]], { m: 'frame' }); taper(k, [[-.3, .0, .2, .18], [-.5, -.5, .6, .16], [-.35, -.95, .8, .06]], { m: 'frame' }) }, [.3, 0, 0])
  }))
  const gun = rig.add('main', body, k => k.moving('recoil', [0, 0, 0], () => k.mirror(() => { k.at(1.6, -.05, 1.0, () => { k.box(1.05, .95, .6, { m: 'frame', b: .1 }); for (const [x, y] of [[-.28, .2], [.28, .2], [0, -.22]]) k.at(x, y, .2, () => k.lathe([[.17, 0], [.17, .7], [.12, .8], [.12, 2.0], [.18, 2.04], [.18, 2.3], [0, 2.3]], { axis: 'z', n: 8, m: 'rubber' })) }) })))
  rig.main = { ...gun, mouth: [[1.6, 0, 3.6], [-1.6, 0, 3.6]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- Sudden Transport: a low pale hover hull with a slatted ramp and red disc in front, a quilted hood, and two gold engines on outriggers high at the back
models['ra3.empire.sudden-transport'] = { paint: RISING, build(rig) {
  const root = afloat(rig, .55, .14, 1.2)
  rig.add('drive', root, k => { k.loft([{ y: 0, p: scaled(both([[1.6, 6.2], [2.3, 5.0], [2.5, 1.0], [2.2, -4.6], [1.6, -5.2]]), 1, 1) }, { y: .3, p: both([[1.9, 6.5], [2.6, 5.2], [2.8, 1.0], [2.5, -4.8], [1.8, -5.5]]) }], { m: 'rubber' }); k.loft([{ y: .02, p: both([[1.3, 5.6], [1.9, 4.6], [2.1, 1.0], [1.8, -4.2], [1.3, -4.8]]) }, { y: -.12, p: both([[1.2, 5.4], [1.8, 4.5], [2.0, 1.0], [1.7, -4.1], [1.2, -4.6]]) }].reverse(), { m: 'glass' }) })
  rig.add('body', root, k => {
    // the hull: wide and flat, its nose cut off at a slant by the ramp
    hull(k, [sec(-5.6, [1.7, 2.5], [2.5, 1.9, .9], [1.8, .25]), sec(-4.6, [1.9, 2.7], [2.9, 2.0, .8], [2.1, .2]), sec(.6, [2.0, 2.6], [3.0, 1.8, .7], [2.2, .2]), sec(3.4, [2.0, 2.3], [2.9, 1.5, .6], [2.2, .2]), sec(5.0, [1.9, 1.75], [2.6, 1.2, .55], [2.0, .2]), sec(7.0, [1.7, .5], [2.0, .45, .3], [1.7, .2])], { m: 'main' })
    // the ramp with its slats and the disc, gold corners at both sides
    k.at(0, 1.42, 5.55, () => { k.plate(rect(2.9, 3.5, .1), .22, { m: 'metal', b: .05 }); k.one(() => { for (let i = 0; i < 9; i++) k.at(0, .24, -1.5 + i * .375, () => k.box(2.6, .1, .17, { m: 'frame', b: 0 })) }); k.at(0, .3, 0, () => sun(k, .86)); k.mirror(() => k.at(1.52, .12, 0, () => k.box(.3, .5, 3.7, { m: 'main', b: .08 }))) }, [.43, 0, 0])
    k.mirror(() => {
      skin(k, [[[1.78, 2.1, 3.7], [2.1, 2.12, 3.6], [2.98, 1.46, 3.3], [2.98, .75, 3.3]], [[1.78, 1.55, 5.1], [2.0, 1.6, 5.1], [2.76, 1.18, 4.9], [2.76, .7, 4.9]], [[1.78, .7, 6.8], [1.9, .72, 6.8], [2.2, .55, 6.7], [2.2, .4, 6.7]]], { m: 'panel' }); k.at(2.52, 1.42, 5.1, () => { k.plate([[-.26, -.3], [.26, -.3], [0, .3]], .08, { m: 'ink', b: 0 }); k.at(0, .05, -.06, () => k.plate([[-.12, -.13], [.12, -.13], [0, .14]], .08, { m: 'main', b: 0 })) }, [.3, -.3, -.6])
      // boxes of air intakes low on the flank
      k.at(3.0, 1.35, 1.1, () => { block(k, 1.0, 1.05, 2.4, 'main', { c: .16, y: -.55 }); k.at(0, 0, 1.2, () => k.box(.66, .6, .1, { m: 'ink', b: .02 })) }, [0, .14, 0])
    })
    // the cockpit before the hood
    k.at(0, 2.95, 1.9, () => { skin(k, [[[-.95, -.7, 1.5], [-.75, -.1, 1.3], [.75, -.1, 1.3], [.95, -.7, 1.5]], [[-1.1, -.7, .4], [-.78, .75, .1], [.78, .75, .1], [1.1, -.7, .4]], [[-1.15, -.7, -1.3], [-.85, .85, -1.3], [.85, .85, -1.3], [1.15, -.7, -1.3]]], { m: 'main', hi: [1] })
      k.at(0, .36, .82, () => k.plate(both([[.56, -.62], [.62, .55]]), .12, { m: 'glass', b: .04 }), [.62, 0, 0]); k.mirror(() => k.at(.98, .1, -.3, () => k.plate([[-.4, -.7], [.34, -.7], [.34, .35], [-.36, .1]], .12, { m: 'glass', b: .04 }), [0, 0, -1.33])) })
    k.at(0, 2.42, 3.75, () => k.plate(rect(2.6, .8, .1), .16, { m: 'panel', b: .05 }), [.24, 0, 0])
    // the hood: a pale quilt over gold sides
    const S = form([[0, 2.4, -5.4, 1.5, .8, .3, 3], [0, 2.5, -4.4, 2.0, 1.5, .3, 3], [0, 2.5, -2.2, 2.15, 1.85, .3, 3], [0, 2.5, -.2, 1.9, 1.6, .3, 3], [0, 2.5, .8, 1.5, 1.25, .3, 3]])
    hide(k, S, { m: 'panel', n: 20 }); cover(k, S, { u: [.45, 3.75], v: [-1.12, 1.12], h: .22, m: 'main', na: 8, nb: 10 }); for (const s of [1, -1]) { for (const u of [1.0, 2.9]) on(k, S, u, s * .82, .24, () => slots(k, 1, 3, 0, .24, .5, .1)); on(k, S, 2, s * 1.38, .02, () => k.at(0, 0, 0, () => k.box(.5, .14, 3.4, { m: 'frame', b: .04 }))) }
    // an engine on its outrigger: gold, a red band, a pale cap, a thin fin on top
    k.mirror(() => {
      beam(k, [[1.9, 2.2, -3.6, .7, 1.6], [3.7, 3.7, -3.7, .6, 1.4]], 'main', { ref: [0, 0, 1] }); beam(k, [[2.3, 1.5, -2.6, .3, .5], [3.6, 3.0, -2.6, .3, .5]], 'frame', { ref: [0, 0, 1] })
      k.at(3.95, 4.15, -3.6, () => {
        const O = n => oval(1, 1, 8, PI / 8).map(([x, y]) => [x * n, y * n]), ring = (z, r) => O(r).map(([x, y]) => [x, y, z])
        skin(k, [ring(-2.9, .62), ring(-2.5, .82), ring(1.1, .9), ring(1.2, .86)], { m: 'panel', hi: [0, 7] }); skin(k, [ring(1.15, .94), ring(1.95, .88)], { m: 'trim' }); skin(k, [ring(1.9, .8), ring(2.4, .74), ring(2.9, .5)], { m: 'main', hi: [0, 7] })
        k.at(0, -.72, -.7, () => k.box(1.3, .6, 3.6, { m: 'main', b: .14 })); k.at(0, .86, -1.7, () => slice(k, [[-1.5, -.06], [1.1, -.06], [.9, .1], [-.9, .34], [-1.9, .8], [-1.8, .4]], .2, { m: 'main', b: .04 })); k.at(.0, .86, .1, () => k.plate(rect(.6, .8, .16), .12, { m: 'frame', b: .04 }))
        k.lathe([[0, -3.5], [.3, -3.3], [.5, -2.9], [.5, -2.6]], { axis: 'z', n: 14, m: 'glow', soft: true })
      }, [.24, -.16, 0])
    })
  })
  rig.sockets = {}
  return {}
} }

// ================================================================ Soviets
const SOVIET = { main: '#8d9156', panel: '#e02b20', trim: '#f0c030', frame: '#403f38', metal: '#a5a8ac', rubber: '#28272a', glow: '#ffb636', accent: '#e8e8e2', ink: '#120f0e', glass: '#ffb04a' }
/** A red star with a yellow edge, lying on a surface. */
const redStar = (k, r) => { k.plate(star(r, r * .44), .1, { m: 'trim', b: 0 }); k.at(0, .1, 0, () => k.plate(star(r * .72, r * .3), .07, { m: 'panel', b: 0 })) }

// ---------------------------------------------------------------- Hammer Tank: long bare tracks full of round studs, a domed turret with a grinning slit, a drum of a gun on its right side that ends in a hammer head, and a bronze leech in the bow
models['ra3.soviet.hammer-tank'] = { paint: { ...SOVIET, glow: '#ff9a3c' }, build(rig) {
  const t = tracks(rig, { half: 3.75, l: 12.8, w: 2.15, n: 7, r: .72, front: [.62, .82], back: [.62, .82], pad: .8, rollers: 3, link(k, w) {
    k.loft([{ y: -.1, p: rect(w, .7) }, { y: .1, p: rect(w, .68) }], { m: 'rubber' }); for (const x of [-w * .32, 0, w * .32]) k.at(x, .08, 0, () => k.lathe([[.27, 0], [.24, .12], [0, .13]], { n: 9, m: 'metal' }))
  } })
  rig.add('body', null, k => {
    // the hull between the tracks: a row of fat round castings
    hull(k, [sec(-5.4, [1.7, 3.3], [2.5, 2.7, 1.5], [1.6, 1.1]), sec(-4.2, [1.9, 3.7], [2.7, 3.0, 1.3], [1.8, .8]), sec(2.2, [1.8, 3.5], [2.7, 2.8, 1.2], [1.8, .8]), sec(3.8, [1.2, 2.7], [2.1, 2.2, 1.4], [1.3, 1.1])], { m: 'main' })
    k.mirror(() => { k.at(1.75, 2.55, 2.2, () => k.lathe([[0, -2.0], [.8, -2.0], [.86, -1.8], [.86, .9], [.7, 1.3], [.48, 1.4], [.48, 1.8], [.34, 1.86], [0, 1.6]], { axis: 'z', n: 16, m: 'frame', hi: [3] })); k.at(1.62, 1.5, 3.4, () => { ball(k, .5, { m: 'metal', n: 12 }); k.at(0, 0, .3, () => k.lathe([[.24, 0], [.3, .24], [.3, .5], [0, .5]], { axis: 'z', n: 10, m: 'metal' })) }) })
    // the leech: a round bronze mouth with small claws around it
    k.at(0, 2.35, 3.5, () => {
      k.lathe([[1.15, -.6], [1.3, 0], [1.3, .6], [1.12, .9], [.94, .9]], { axis: 'z', n: 20, m: 'main', hi: [2] }); k.lathe([[.96, .9], [.8, .7], [.3, .62], [0, .62]], { axis: 'z', n: 20, m: 'glow' }); k.lathe([[.42, .62], [.42, .86], [.3, .94], [0, .94]], { axis: 'z', n: 12, m: 'frame' })
      for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .66, .74, () => k.box(.14, .4, .1, { m: 'frame', b: 0 })), [0, 0, i * PI * 2 / 5]); for (const a of [2.2, PI, -2.2]) k.at(0, 0, 0, () => taper(k, [[0, 1.1, .5, .2], [0, 1.36, .95, .2], [0, 1.05, 1.5, .06]], { m: 'metal' }), [0, 0, a])
    }, [.1, 0, 0]); k.at(0, 3.35, 2.75, () => { k.plate(both([[.9, -1.0], [1.0, .3], [.5, 1.1]]), .24, { m: 'main', b: .1 }); k.at(0, .24, -.1, () => k.plate(rect(.9, .8, .16), .1, { m: 'frame', b: .03 })) }, [.42, 0, 0])
    // the housings over the middle of the tracks: olive castings with a red lid and a skirt
    k.mirror(() => k.at(3.75, 0, -.3, () => {
      const P = both([[1.1, -3.0], [1.45, -2.4], [1.5, 2.2], [1.1, 2.9]])
      k.loft([{ y: 2.4, p: scaled(P, .96, .88) }, { y: 2.7, p: scaled(P, 1.04, .94) }, { y: 3.15, p: scaled(P, 1.02, .92) }, { y: 3.65, p: scaled(P, .84, .8) }, { y: 3.78, p: scaled(P, .74, .72), hi: true }], { m: 'main' }); k.at(0, 3.7, -.1, () => { k.plate(both([[.62, -1.9], [.84, -1.5], [.84, 1.3], [.5, 1.7]]), .26, { m: 'panel', b: .1 }) })
      k.at(1.44, 0, 0, () => slice(k, [[-2.4, 1.6], [-1.7, .95], [1.3, .95], [2.2, 1.7], [2.2, 2.9], [-2.4, 2.9]], .4, { m: 'main', b: .12 })); k.at(1.66, 1.92, -.1, () => redStar(k, .74), [0, 0, -PI / 2])
      // two dull teeth in front of it
      for (const x of [-.55, .55]) k.at(x, 2.65, 2.65, () => slice(k, [[-.4, .5], [.2, .4], [.55, -.4], [.3, -.8], [-.4, -.5]], .8, { m: 'main', b: .12 })); k.at(0, 3.1, 2.4, () => k.box(1.3, .5, .5, { m: 'frame', b: .1 }), [.6, 0, 0])
    }))
    k.at(0, 3.2, -4.9, () => { block(k, 3.4, 1.3, 1.5, 'frame', { c: .3, y: -.6 }) })
  })
  const tur = rig.node(null, [0, 4.05, -.9])
  rig.add('turret', tur, k => {
    k.lathe([[2.1, -.7], [2.1, .1], [1.8, .2]], { n: 22, m: 'frame' })
    // the turret: a bowl turned over, thick lip in front with the slit of an eye, red on top
    const S = form([[0, .5, -3.0, 1.2, .8, .4, 2.6], [0, .5, -2.0, 1.9, 1.3, .5, 2.4], [0, .5, -.3, 2.3, 1.95, .5, 2.3], [0, .5, 1.4, 2.15, 1.65, .5, 2.2], [0, .45, 2.6, 1.55, .95, .5, 2.1], [0, .4, 3.2, .8, .4, .3]])
    hide(k, S, { m: 'main', n: 20 }); cover(k, S, { u: [2.0, 3.75], v: [q => -.95, q => .95], h: .24, bulge: .2, m: 'panel', na: 5, nb: 8 })
    // the grin, and a rivet at each side of it
    cover(k, S, { u: [q => 3.96 + .16 * (1 - Math.abs(q * 2 - 1)), q => 4.16 + .3 * (1 - Math.abs(q * 2 - 1))], v: [-.62, .62], h: .14, m: 'ink', na: 2, nb: 10, b: .02 }); k.mirror(() => k.at(1.85, 1.2, 1.5, () => { k.lathe([[.34, -.2], [.34, .22], [.24, .32], [0, .32]], { axis: 'x', n: 12, m: 'metal', hi: [1] }) }, [0, -.5, .3]))
    // the hatch, open, with its lid standing and an aerial
    k.at(.35, 2.1, -1.7, () => { k.lathe([[.95, -.5], [.95, .16], [.82, .28], [.62, .28], [.56, 0], [0, 0]], { n: 18, m: 'main', hi: [1] }); k.lathe([[.58, .02], [0, .02]], { n: 18, m: 'ink' }); k.at(.1, .65, -.85, () => k.at(0, 0, 0, () => k.lathe([[0, -.1], [.66, -.1], [.7, 0], [.6, .1], [0, .14]], { axis: 'z', n: 16, m: 'main' }), [-.35, 0, 0])); k.at(1.0, 0, -.7, () => k.lathe([[.14, -.3], [.14, .2], [.09, .3], [.09, 1.9], [0, 1.9]], { n: 6, m: 'rubber' })) })
    // on the left: a red drum over a tray of shells
    k.at(2.35, .8, -.5, () => { block(k, 1.5, 1.3, 3.0, 'trim', { c: .3, y: -.7 }); k.at(.0, -.05, 1.5, () => { for (const [x, y] of [[-.3, .24], [.3, .24], [-.3, -.3], [.3, -.3]]) k.at(x, y, 0, () => k.lathe([[.26, -.1], [.26, .16], [.16, .16], [.12, .04], [0, .04]], { axis: 'z', n: 10, m: 'glow' })) }) }); k.at(1.75, 1.9, -.9, () => { k.lathe([[0, -1.4], [.5, -1.4], [.66, -1.2], [.66, 1.1], [.5, 1.35], [0, 1.4]], { axis: 'z', n: 14, m: 'panel', hi: [1] }); for (const z of [-.7, .6]) k.lathe([[.64, z - .14], [.75, z - .1], [.75, z + .1], [.64, z + .14]], { axis: 'z', n: 14, m: 'frame' }) })
    k.at(-1.9, .9, -.8, () => k.box(1.2, 1.1, 2.4, { m: 'frame', b: .2 }))
  })
  const gun = rig.add('main', tur, k => k.at(-2.85, 1.0, -.5, () => k.moving('recoil', [0, 0, 0], () => {
    // the gun: a drum with fire-red tubes let into its back, a bottle neck, a tapering barrel and the hammer head
    k.lathe([[0, -3.3], [.7, -3.3], [.98, -3.0], [1.05, -2.6], [1.05, .2], [.96, .8], [.72, 1.6], [.6, 2.0]], { axis: 'z', n: 18, m: 'main', hi: [2] }); for (const z of [-2.7, .1]) k.lathe([[1.02, z - .2], [1.16, z - .14], [1.16, z + .14], [1.02, z + .2]], { axis: 'z', n: 18, m: 'frame' })
    for (const a of [-.55, -.05, .45, .95]) k.at(0, 0, 0, () => k.at(0, .98, -1.35, () => k.lathe([[0, -1.05], [.2, -1.0], [.2, 1.0], [0, 1.05]], { axis: 'z', n: 8, m: 'glow' })), [0, 0, a]); skin(k, rows(5, (i, q) => { const a = .55 + q * 1.5, c = Math.cos(a), n = Math.sin(a); return [[c * -.9, n * .9, .3], [c * -1.12, n * 1.12, .34], [c * -.92, n * .92, 1.3], [c * -.7, n * .7, 1.3]] }), { m: 'panel' })
    k.lathe([[.6, 1.9], [.72, 2.0], [.72, 2.3], [.58, 2.4], [.42, 6.0], [.34, 6.05], [.34, 7.2]], { axis: 'z', n: 16, m: 'metal', hi: [1] }); k.at(0, 0, 7.5, () => { k.box(1.75, .82, .95, { m: 'metal', b: .14 }); k.at(0, 0, .48, () => k.lathe([[.27, -.05], [.27, .03], [0, .03]], { axis: 'z', n: 12, m: 'ink' })); k.mirror(() => k.at(.88, 0, 0, () => k.box(.06, .4, .5, { m: 'ink', b: 0 }))) })
  }), [-.07, 0, 0]))
  rig.main = { ...gun, mouth: [[-2.85, 1.55, 7.5]] }; rig.sockets = {}
  return { tur, t }
} }

// ---------------------------------------------------------------- Kirov: a tan zeppelin with the painted face of a shark, three red hoops, propellers on arms all around, a tail of ring pieces, and racks of golden bombs under its belly
models['ra3.soviet.kirov-airship'] = { paint: { ...SOVIET, main: '#c2a868', trim: '#8f7843', panel: '#d8291f', frame: '#4a4b50', metal: '#a9aeb4', glow: '#e9b53c', accent: '#f4efdf', glass: '#ffd27a' }, build(rig) {
  const root = afloat(rig, 9.4, .22, .5)
  const S = form([[0, .5, -13.2, .5, .5, .5], [0, .4, -11.2, 1.5, 1.5, 1.5], [0, .2, -7.6, 2.75, 2.75, 2.75], [0, 0, -3.0, 3.6, 3.6, 3.6], [0, 0, 2.0, 3.8, 3.8, 3.8], [0, -.05, 6.6, 3.4, 3.4, 3.35], [0, -.25, 10.2, 2.45, 2.4, 2.35], [0, -.5, 12.6, 1.25, 1.2, 1.2], [0, -.6, 13.5, .3, .3, .3]])
  rig.add('body', root, k => {
    // the skin, with the seams of the cloth along and around it
    k.one(() => {
      hide(k, S, { m: 'main', n: 24, seg: 4 })
      for (let i = 0; i < 12; i++) { const v = (i + .5) / 12 * PI * 2; cover(k, S, { u: [.8, 7.3], v: [v - .016, v + .016], h: .04, m: 'trim', na: 18, nb: 1, b: .01, worn: false }) }
      for (const u of [1.4, 2.2, 3.5, 4.6, 5.7, 6.4, 7.0]) cover(k, S, { u: [u - .02, u + .02], v: [0, PI * 2 - .001], h: .04, m: 'trim', na: 1, nb: 24, b: .01, worn: false })
    })
    // the three hoops
    for (const u of [2.95, 4.05, 5.15]) { cover(k, S, { u: [u - .15, u + .15], v: [0, PI * 2 - .001], h: .2, m: 'frame', na: 1, nb: 28, b: .04 }); cover(k, S, { u: [u - .08, u + .08], v: [0, PI * 2 - .001], h: .36, m: 'panel', na: 1, nb: 28, b: .04 }) }
    for (const s of [1, -1]) {
      // the shark: a slanted eye, and a long open grin with teeth
      const V = (a, b) => (s > 0 ? [a, b] : [q => -(typeof b === 'function' ? b(q) : b), q => -(typeof a === 'function' ? a(q) : a)]), w = p => Math.sin(PI * Math.min(1, p * 1.02)) ** .7
      cover(k, S, { u: [5.75, 6.75], v: V(p => 1.12 - .28 * w(p) + p * .14, p => 1.12 + .2 * w(p) + p * .14), h: .12, m: 'ink', na: 8, nb: 3, b: .02 }); cover(k, S, { u: [5.98, 6.6], v: V(p => 1.17 - .13 * w(p) + p * .08, p => 1.17 + .12 * w(p) + p * .08), h: .2, m: 'accent', na: 6, nb: 3, b: .02 }); on(k, S, 6.32, s * 1.2, .2, () => { k.lathe([[.3, 0], [.28, .07], [0, .08]], { n: 14, m: 'panel' }); k.lathe([[.13, .06], [.12, .12], [0, .12]], { n: 10, m: 'ink' }) })
      const mid = p => 1.72 + .1 * Math.sin(p * PI) + p * .16, gap = p => .04 + .19 * Math.sin(PI * Math.min(1, .12 + p * .8)); cover(k, S, { u: [5.5, 7.25], v: V(p => mid(p) - gap(p), p => mid(p) + gap(p)), h: .12, m: 'ink', na: 10, nb: 3, b: .02 })
      for (let i = 0; i < 7; i++) for (const up of [1, -1]) { const p = (i + .7 + (up > 0 ? 0 : .35)) / 8, u = lerp(5.5, 7.25, p), v = mid(p) - up * gap(p) * .98; on(k, S, u, s * v, .1, () => k.plate([[0, -.24], [up * s * (.16 + gap(p) * 2.1), 0], [0, .24]], .12, { m: 'accent', b: .02 })) }
      // the red star on the flank
      on(k, S, 4.6, s * .98, .02, () => k.plate(star(1.4, .56), .1, { m: 'panel', b: .02 }), PI / 2)
    }
    // the keel: grey plates along the belly
    const K = form([[0, -3.1, -9.0, .6, .3, .3, 2.6], [0, -3.7, -6.6, 1.5, .5, .5, 2.6], [0, -4.0, -2.0, 1.8, .5, .5, 2.6], [0, -4.0, 3.0, 1.8, .5, .55, 2.6], [0, -3.6, 6.4, 1.3, .5, .5, 2.6], [0, -3.1, 8.2, .3, .2, .2]]); hide(k, K, { m: 'metal', n: 16 })
    // the gun pit in front of the racks
    k.at(0, -4.6, 4.0, () => { k.lathe([[1.0, .4], [1.1, .2], [1.1, -.1], [.9, -.25]].reverse(), { n: 16, m: 'frame' }); k.at(0, -.35, 0, () => ball(k, .85, { m: 'metal', n: 14 })); k.mirror(() => k.at(.2, -.55, .6, () => k.lathe([[.12, 0], [.12, 1.5], [0, 1.5]], { axis: 'z', n: 8, m: 'rubber' }), [.25, 0, 0])) })
    // the big fin below, with a foot like the bow of a ship
    slice(k, [[-7.2, -3.6], [-3.9, -4.0], [-4.1, -5.6], [-4.6, -7.0], [-5.8, -7.0], [-5.6, -5.4]], .7, { m: 'metal', b: .14 }); { const F = form([[0, -6.9, -9.2, .06, .06, .06], [0, -7.0, -7.6, .5, .3, .4], [0, -7.0, -5.6, .75, .4, .55], [0, -6.9, -3.9, .4, .3, .35], [0, -6.8, -3.3, .06, .06, .06]]); hide(k, F, { m: 'metal', n: 12 }); cover(k, F, { u: [1.0, 2.4], v: [-.9, .9], h: .1, m: 'panel', na: 3, nb: 3 }) }
    // the mast on top
    slice(k, [[-6.0, 2.6], [-3.4, 3.3], [-3.9, 4.6], [-4.0, 5.8], [-5.2, 5.8], [-5.1, 4.4]], .5, { m: 'metal', b: .12 })
    // the tail: four pieces of a ring, striped, each on two struts
    for (let q = 0; q < 4; q++) k.at(0, .45, -12.0, () => {
      const arc = (a0, a1, r0, r1, z0, z1, m) => skin(k, rows(7, (i, t) => { const a = lerp(a0, a1, t), c = Math.sin(a), d = Math.cos(a); return [[c * r0, d * r0, z0], [c * r1, d * r1, z0], [c * r1, d * r1, z1], [c * r0, d * r0, z1]] }), { m })
      arc(-.56, .56, 3.05, 3.4, -1.5, 1.1, 'metal'); arc(-.58, .58, 3.0, 3.5, -.75, .3, 'panel')
      slice(k, [[1.9, 1.2], [3.6, 1.6], [1.0, 3.1], [-.6, 3.1]], .34, { m: 'metal', b: .1 })
    }, [0, 0, q * PI / 2])
  })
  // the engines: each a torpedo on an arm, its propeller in front
  const engine = (x, y, z, a, s = 1) => { rig.add('body', root, k => k.at(x, y, z, () => { k.lathe([[0, -2.0], [.2, -1.7], [.5, -.9], [.62, -.2], [.62, .7], [.5, 1.0], [.3, 1.1]], { axis: 'z', n: 14, m: 'metal', soft: true }); k.lathe([[.6, -.1], [.7, -.05], [.7, .3], [.6, .35]], { axis: 'z', n: 14, m: 'panel' }) }, [0, 0, 0], s))
    const p = spinner(rig, root, [x, y, z + 1.25 * s], 7, [PI / 2, 0, 0]); rig.add('drive', p, k => k.at(0, 0, 0, () => { k.lathe([[0, -.2], [.32, -.15], [.32, .15], [.16, .42], [0, .46]], { n: 12, m: 'frame' }); k.around(4, () => k.at(0, .02, .15, () => k.plate([[-.12, 0], [.12, 0], [.24, .7], [.24, 1.7], [-.2, 1.7], [-.2, .7]], .12, { m: 'panel', b: .02, low: true }), [0, 0, .35]), a) }, [0, 0, 0], s)) }
  for (const s of [1, -1]) { for (const [z, y, x] of [[3.4, .5, 5.3], [-.7, .5, 5.4], [-4.8, .4, 5.0]]) engine(s * x, y, z, .3 + z, z < -4 ? 1.15 : 1); rig.add('body', root, k => k.at(0, 0, 0, () => { for (const [z, y] of [[3.3, .5], [-.8, .5], [-4.9, .4]]) skin(k, [[2.8, .5], [4.9, .22]].map(([x, h]) => [[x, y - h, z - .7], [x, y + h, z - .7], [x, y + h * .7, z + .6], [x, y - h * .7, z + .6]]), { m: 'metal' }) }, [0, 0, 0], [s, 1, 1])) }
  engine(0, 6.3, -4.6, .8, 1.2)
  // the bombs in their racks
  const gun = rig.add('main', root, k => { k.mirror(() => { for (const z of [2.2, -.3, -2.6]) k.at(1.5, -5.3, z, () => slice(k, [[-.18, 1.4], [.18, 1.4], [.18, -1.5], [-.18, -1.5]], .34, { m: 'metal', b: .05 })); for (const z of [.95, -1.45]) for (const y of [-4.75, -5.65, -6.5]) k.at(.75, y, z, () => { k.lathe([[0, -1.0], [.22, -.92], [.42, -.5], [.44, .2], [.34, .7], [.14, .98], [0, 1.0]], { axis: 'z', n: 12, m: 'glow', soft: true }); k.lathe([[.43, -.3], [.48, -.26], [.48, -.1], [.43, -.06]], { axis: 'z', n: 12, m: 'frame' }) }) }); k.at(0, -5.5, -.2, () => k.box(.4, 2.6, 4.6, { m: 'frame', b: .08 })) })
  rig.main = { ...gun, mouth: [[.75, -7.0, .9], [-.75, -7.0, -1.4]] }; rig.sockets = {}
  return {}
} }

// ---------------------------------------------------------------- the legs of the two crawlers
/** Four legs that swing out to their feet. */
const four = o => [[1, 1, 0], [-1, 1, .5], [1, -1, .5], [-1, -1, 0]].map(([s, f, at]) => ({ s, hip: [s * o.hip[0], o.hip[1], f * o.hip[2] + (o.dz ?? 0)], foot: [s * o.foot[0], f * o.foot[1] + (o.dz ?? 0)], a: o.a, b: o.b, h: o.h, w: 1, at }))

// ---------------------------------------------------------------- Sickle: two big balls with a turret on each behind a glass-topped nose, a third gun in front, on four thin legs with high red knees and pointed feet
models['ra3.soviet.sickle'] = { paint: { ...SOVIET, glass: '#ff9f3a' }, build(rig) {
  const frame = walk(rig, 'soviet', { stride: 4.2, lift: 1.3, bob: .14, rams: false, legs: four({ hip: [1.8, 4.3, 1.5], foot: [5.7, 4.2], a: 3.4, b: 5.0, h: .9 }), make: {
    hip(k) { k.at(0, 0, 0, () => ball(k, .95, { m: 'panel', n: 14 })); k.lathe([[.9, -.3], [1.04, -.2], [1.04, .2], [.9, .3]], { axis: 'x', n: 14, m: 'main' }) },
    thigh(k, a) { stack(k, [[-a * .55, .5, .5], [-a * .3, .85, .85], [-.4, .95, .95], [-.2, .8, .8, 0, true]], { m: 'panel', n: 10, soft: false }); stack(k, [[-a - .1, .42, .42], [-a * .5, .42, .42]], { m: 'frame', n: 10 }); for (const y of [.62, .76, .9]) stack(k, [[-a * y - .1, .5, .5], [-a * y + .1, .5, .5]], { m: 'metal', n: 10 }) },
    knee(k) { ball(k, .62, { m: 'frame', n: 12 }); k.mirror(() => k.at(.5, 0, 0, () => k.lathe([[.4, 0], [.4, .16], [.26, .24], [0, .24]], { axis: 'x', n: 12, m: 'main', hi: [1] }))) },
    shin(k, b) {
      // the shin rises to a point over the knee; below it only a steel rod
      stack(k, [[-b * .62, .46, .5], [-b * .5, .66, .72], [-b * .2, .78, .86], [0, .6, .7, .1], [.7, .3, .4, .16], [1.15, .05, .08, .1]], { m: 'main', n: 10, soft: false }); stack(k, [[-b * .52, .72, .78], [-b * .48, .78, .84], [-b * .3, .84, .92], [-b * .25, .8, .88, 0, true]], { m: 'panel', n: 10, soft: false }); front(k, 0, .75, .5, () => k.plate(both([[.2, -.3], [.44, .4], [.3, 1.1]]), .24, { m: 'panel', b: .08 }), .12)
      k.at(0, -b * .4, .9, () => k.lathe([[.3, -.1], [.3, .06], [.2, .12], [0, .12]], { axis: 'z', n: 12, m: 'metal' })); stack(k, [[-b, .22, .22], [-b * .6, .24, .24]], { m: 'metal', n: 10 })
    },
    foot(k, h) { stack(k, [[-h, .1, .12, .1], [-h * .6, .4, .42, .04], [-h * .1, .56, .6, 0], [.5, .4, .42, -.04], [.62, .3, .3, 0, true]], { m: 'panel', n: 8, soft: false }) },
  } })
  const tz = -.2
  rig.add('body', frame, k => k.at(0, 0, tz, () => {
    // the nose: an egg with a heavy chin
    const N = form([[0, 5.0, -2.2, 1.3, 1.2, 1.1, 2.2], [0, 5.0, -.4, 1.7, 1.45, 1.4, 2.2], [0, 4.75, 1.4, 1.6, 1.3, 1.35, 2.1], [0, 4.4, 2.8, 1.2, .95, 1.0], [0, 4.2, 3.6, .5, .45, .5]]); hide(k, N, { m: 'main', n: 18 }); on(k, N, 3.35, .0, .02, () => redStar(k, .62)); k.mirror(() => on(k, N, 3.2, 1.35, .02, () => k.lathe([[.34, 0], [.34, .14], [.24, .16], [.2, .06], [0, .06]], { n: 14, m: 'ink' })))
    const C = form([[0, 6.35, -1.1, .55, .4, .3], [0, 6.35, -.2, .8, .75, .4], [0, 6.0, .8, .72, .65, .4], [0, 5.5, 1.7, .35, .25, .3]]); hide(k, C, { m: 'glass', n: 12 }); cover(k, C, { u: [.4, 2.8], v: [-.09, .09], h: .1, m: 'main', na: 5, nb: 1, b: .02 }); cover(k, C, { u: [1.1, 1.24], v: [-1.7, 1.7], h: .1, m: 'main', na: 1, nb: 8, b: .02 }); k.at(0, 6.0, .15, () => k.at(0, 0, 0, () => k.lathe([[.66, -.3], [.98, -.2], [.98, .06], [.82, .14]], { n: 18, m: 'main', hi: [2] }), [.3, 0, 0], [1, 1, 1.6]))
    // the two balls, with a tube of red across behind them
    k.mirror(() => k.at(1.85, 5.85, -1.5, () => { ball(k, 1.75, { m: 'main', n: 20, rings: 12 }); k.at(0, 0, 0, () => { k.lathe([[1.28, 1.05], [1.5, 1.14], [1.5, 1.44], [1.26, 1.56], [0, 1.56]], { n: 20, m: 'main', hi: [2] }); k.lathe([[1.5, 1.2], [1.58, 1.22], [1.58, 1.36], [1.5, 1.38]], { n: 20, m: 'frame' }) }, [0, 0, -.12]); k.at(1.2, .3, 1.1, () => { for (let i = 0; i < 3; i++) k.at(0, .34 - i * .34, 0, () => k.box(.7, .14, .1, { m: 'ink', b: 0 })) }, [0, .85, 0]) }))
    k.at(0, 6.1, -3.35, () => { k.lathe([[0, -1.9], [.5, -1.9], [.66, -1.7], [.66, 1.7], [.5, 1.9], [0, 1.9]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] }); k.mirror(() => k.lathe([[.64, .7], [.75, .74], [.75, .96], [.64, 1.0]], { axis: 'x', n: 14, m: 'frame' })) }); k.at(0, 3.6, -.3, () => k.lathe([[0, -.5], [.9, -.4], [1.3, 0], [1.3, .6], [0, .6]], { n: 14, m: 'frame' }))
  }))
  /** A gun with four barrels in one jacket. */
  const barrel = (k, l = 3.6) => { k.lathe([[.42, 0], [.42, .7], [.3, .9], [.3, l - .6], [.42, l - .5], [.42, l], [.3, l + .06], [.24, l - .1], [0, l - .1]], { axis: 'z', n: 12, m: 'metal', hi: [4, 5] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.at(Math.cos(a) * .42, Math.sin(a) * .42, l - .24, () => k.box(.14, .14, .24, { m: 'ink', b: 0 }), [0, 0, a]) } }) }
  for (const s of [1, -1]) rig.add('secondary', rig.node(frame, [s * 2.02, 7.3, -1.5 + tz], [0, s * (s > 0 ? 1.15 : .95), 0]), k => { k.at(0, .1, 0, () => { ball(k, 1.18, { m: 'main', n: 18 }); k.at(0, .12, 0, () => dome(k, 1.24, 1.16, { m: 'panel', n: 18 })) }); k.at(0, .3, .86, () => { k.box(1.0, .8, .6, { m: 'main', b: .14 }); k.at(0, 0, .2, () => barrel(k)) }); k.at(0, .75, .92, () => k.box(1.0, .16, .3, { m: 'ink', b: .03 }), [-.5, 0, 0]) })
  const tur = rig.node(frame, [0, 5.55, 2.05 + tz])
  rig.add('turret', tur, k => { k.lathe([[.62, -.5], [.62, .1], [.5, .24], [0, .24]], { n: 14, m: 'frame', hi: [1] }) })
  const gun = rig.add('main', tur, k => k.moving('recoil', [0, .3, 0], () => k.at(0, .34, .1, () => { k.box(.95, .7, 1.3, { m: 'main', b: .14 }); k.at(0, 0, .5, () => barrel(k, 3.9)) }, [.1, 0, 0])))
  rig.main = { ...gun, mouth: [[0, -.1, 4.6]] }; rig.sockets = {}
  return { tur }
} }

// ---------------------------------------------------------------- Terror Drone: a hood that runs out behind into one long spike over a steel ball of a face with yellow eyes, on four crab legs with red knees and red claws
models['ra3.soviet.terror-drone'] = { paint: { ...SOVIET, metal: '#c9cbca', glow: '#ffd23e' }, build(rig) {
  const frame = walk(rig, 'soviet', { stride: 3.2, lift: .9, bob: .12, rams: false, legs: four({ hip: [.85, 2.1, .75], foot: [3.75, 2.5], a: 2.45, b: 3.55, h: .75, dz: .1 }), make: {
    hip(k) { k.lathe([[0, -.5], [.5, -.5], [.6, -.4], [.6, .4], [.5, .5], [0, .5]], { axis: 'x', n: 12, m: 'main', hi: [1, 3] }) },
    // two bare rods with a ram between them
    thigh(k, a) { k.mirror(() => { k.at(.3, 0, 0, () => slice(k, [[-.24, 0], [.24, 0], [.2, -a], [-.2, -a]], .2, { m: 'frame', b: .05 })); k.at(.42, -a * .1, 0, () => k.lathe([[.32, 0], [.32, .12], [0, .14]], { axis: 'x', n: 10, m: 'metal' })) }); stack(k, [[-a + .1, .15, .15], [-.1, .17, .17]], { m: 'metal', n: 8 }) },
    knee(k) { k.lathe([[0, -.52], [.44, -.52], [.52, -.44], [.52, .44], [.44, .52], [0, .52]], { axis: 'x', n: 12, m: 'metal', hi: [1, 3] }); k.mirror(() => k.at(.52, 0, 0, () => k.lathe([[.26, 0], [.24, .08], [0, .08]], { axis: 'x', n: 10, m: 'frame' }))); taper(k, [[0, -.5, .5, .4, .3], [0, .2, .66, .46, .3], [0, .95, .5, .3, .2], [0, 1.45, .2, .05]], { m: 'panel', n: 10 }) },
    // a thick shell cut off above the ankle, slots in its side; below it a bare joint
    shin(k, b) { stack(k, [[-b, .2, .22], [-b * .5, .24, .26]], { m: 'frame', n: 10 }); stack(k, [[-b * .74, .4, .42], [-b * .68, .56, .6, .02], [-b * .4, .72, .8, .08], [-b * .14, .6, .68, .1], [.16, .34, .42, .06]], { m: 'main', n: 12 }); k.at(.62, -b * .4, .05, () => { k.box(.16, .8, .7, { m: 'ink', b: .03 }); for (const y of [-.26, 0, .26]) k.at(.07, y, 0, () => k.box(.12, .14, .62, { m: 'panel', b: .02 })) }); k.at(0, -b * .3, -.72, () => k.lathe([[.3, 0], [.28, .1], [0, .12]].map(([r, y]) => [r, y - .1]), { axis: 'z', n: 10, m: 'metal' })) },
    // a red clamp: two broad jaws in front and a spur behind
    foot(k, h) { k.at(0, .1, 0, () => k.lathe([[0, -.46], [.4, -.46], [.48, -.36], [.48, .36], [.4, .46], [0, .46]], { axis: 'x', n: 12, m: 'metal', hi: [1, 3] })); k.mirror(() => k.at(.24, 0, 0, () => slice(k, [[-.3, .62], [.36, .66], [.95, .24], [1.45, -h], [.8, -h * .62], [.3, -h * .5], [-.1, -.3]], .5, { m: 'panel', b: .12 }), [0, .24, 0])); slice(k, [[-.1, .5], [-.6, .2], [-.95, -h], [-.5, -h * .55], [0, -.3]], .56, { m: 'panel', b: .12 }) },
  } })
  rig.add('body', frame, k => {
    // the waist and the block where the legs meet
    k.lathe([[0, 1.3], [.7, 1.35], [1.0, 1.7], [1.0, 2.3], [.7, 2.6], [0, 2.6]], { n: 14, m: 'frame' }); for (const y of [2.55, 2.8, 3.05]) k.lathe([[.6, y - .1], [.72, y - .06], [.72, y + .06], [.6, y + .1]], { n: 14, m: 'rubber' })
    // the face: a steel ball
    k.at(0, 3.5, 1.45, () => ball(k, 1.5, { m: 'metal', n: 22, rings: 12 })); k.at(0, 3.5, 1.45, () => k.at(0, 0, 1.47, () => front(k, 0, 0, 0, () => redStar(k, .78))), [-.18, -.12, 0])
    // the hood with its spike, red panel and star on top
    const H = form([[0, 7.9, -4.0, .1, .1, .1], [0, 7.15, -3.2, .3, .3, .3], [0, 6.1, -2.1, .72, .7, .66], [0, 5.05, -.9, 1.32, 1.1, 1.0], [0, 4.5, .3, 1.7, 1.15, .8], [0, 4.35, 1.4, 1.62, .85, .34], [0, 4.35, 2.2, 1.2, .42, .16]]); hide(k, H, { m: 'main', n: 20 })
    cover(k, H, { u: [p => 1.5, 4.55], v: [p => -.2 - .62 * p, p => .2 + .62 * p], h: .12, m: 'panel', na: 6, nb: 6 }); on(k, H, 3.75, 0, .13, () => redStar(k, .95)); cover(k, H, { u: [4.95, 5.15], v: [-1.2, 1.2], h: .14, m: 'main', na: 1, nb: 10, b: .03 })
    k.mirror(() => {
      // a lit eye in a short pipe on each side of the face, and a plate over the hip
      k.at(1.45, 3.2, 2.1, () => { k.lathe([[0, -.8], [.4, -.7], [.58, -.3], [.58, .45], [.46, .55]], { axis: 'z', n: 14, m: 'main', hi: [3] }); k.at(0, 0, .42, () => { k.lathe([[.44, .1], [.34, .26], [0, .34]], { axis: 'z', n: 14, m: 'glow' }); k.at(0, 0, .28, () => k.lathe([[.14, 0], [.12, .1], [0, .1]], { axis: 'z', n: 10, m: 'panel' })) }) }, [0, .25, 0])
      k.at(1.35, 2.7, .1, () => slice(k, [[-.8, -.6], [.7, -.6], [.9, .1], [.4, .8], [-.6, .7]], .36, { m: 'main', b: .1 }), [0, 0, .3])
    })
    // the tools under its chin
    for (const x of [-.45, 0, .45]) { taper(k, [[x, 2.1, 1.0, .22], [x * 1.3, 1.7, 1.6, .22], [x * 1.2, 1.2, 1.8, .17], [x * .8, .75, 1.7, .05]], { m: 'panel' }) }; k.at(0, 2.1, 1.0, () => k.box(1.3, .5, .8, { m: 'frame', b: .1 }))
  })
  const gun = rig.add('main', frame, k => k.at(0, 2.0, 1.5, () => k.box(.4, .3, .4, { m: 'metal', b: .06 })))
  rig.main = { ...gun, mouth: [[0, 1.2, 2.5]] }; rig.sockets = {}
  return {}
} }
