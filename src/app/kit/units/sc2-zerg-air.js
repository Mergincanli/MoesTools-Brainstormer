// The fliers of the Zerg, StarCraft II. Paint and tools come from sc2-zerg.js.
import { form, hide, cover, on, taper } from '../beasts.js'
import { blade, ball, sail, skin, CUTS } from '../forms.js'
import { afloat } from '../air.js'
import { ZERG, seq, horn, thorn, bands, teeth, armed, grown, sac, flap } from './sc2-zerg.js'

export const models = {}
const PI = Math.PI
/** An arm that hangs below a flier: a thin upper arm, then a swollen crab's hand with thorns on its back and two hooks. pts: shoulder, elbow, wrist. */
const crab = (k, s, a, b, c, { m = 'main', flesh = 'frame', big = 1 } = {}) => {
  taper(k, [[s * a[0], a[1], a[2], .5 * big], [s * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, .36 * big], [s * b[0], b[1], b[2], .46 * big]], { m: flesh })
  const H = form([[s * b[0], b[1] + .2, b[2], .4 * big, .46 * big, .46 * big], [s * (b[0] * .6 + c[0] * .4), b[1] * .6 + c[1] * .4, b[2] * .6 + c[2] * .4 - .1, .62 * big, .86 * big, .8 * big], [s * (b[0] * .2 + c[0] * .8), b[1] * .2 + c[1] * .8, b[2] * .2 + c[2] * .8, .56 * big, .8 * big, .72 * big], [s * c[0], c[1], c[2], .4 * big, .5 * big, .5 * big]]); hide(k, H, { m, n: 12 })
  for (const [u, l] of [[.7, .9], [1.35, 1.1], [2.0, 1.0]]) on(k, H, u, PI, -.05, () => thorn(k, l * big, .26 * big, -.25))
  k.at(s * c[0], c[1], c[2], () => { for (const [z, l, q] of [[.2, 1.9, .34], [-.25, 1.4, .28]]) taper(k, [[0, .1, z * big, q * big], [-s * .1, -l * .4 * big, (z + .5) * big, q * .85 * big], [-s * .35 * big, -l * .75 * big, (z + 1.3) * big, .02]], { m: 'trim', n: 8 }) })
}

// ---------------------------------------------------------------- Overlord: a living balloon. Two swollen purple gas bags bulge out at the sides of a ridge of shell bands ringed with bone horns, a small bug-eyed head hangs under the front and clawed arms dangle below
models['sc2.zerg.overlord'] = { paint: { ...ZERG, main: '#98734e', frame: '#7a4c58', panel: '#d24fd6', glow: '#ff7df4', glass: '#e884e8' }, build(stage) {
  const rig = grown(stage, .92), root = afloat(rig, 8.6, .3, .7)
  rig.add('body', root, k => {
    const S = form([[0, .4, -5.2, .3, .3, .3], [0, .5, -4.4, 1.7, 1.8, 1.5], [0, .6, -2.8, 2.5, 2.9, 2.5], [0, .6, -.4, 2.8, 3.3, 2.9], [0, .4, 1.8, 2.6, 3.0, 2.6], [0, 0, 3.4, 1.8, 2.0, 1.8], [0, -.4, 4.2, .6, .6, .6]]); hide(k, S, { m: 'frame', n: 20 })
    for (const s of [1, -1]) {
      // the gas bag, and the collar of flesh it bulges out of
      k.at(s * 2.35, .75, -.6, () => k.one(() => { ball(k, 2.75, { m: 'panel', n: 22, rings: 16 }); k.at(s * 1.7, 1.3, 1.0, () => ball(k, .95, { m: 'glow', n: 14, rings: 9 }), [0, 0, 0], [.75, .8, 1.1]); for (const [y, z, r] of [[-.9, .9, 1.5], [.2, -1.2, 1.7], [-.9, -1.0, 1.3]]) k.at(s * 1.45, y, z, () => ball(k, r, { m: 'panel', n: 14, rings: 9 })) }), [0, 0, 0], [.92, 1.12, 1.18])
      blade(k, seq(17, (i, t) => { const a = t * PI * 2; return [s * (1.75 + .3 * Math.cos(a)), .7 + Math.cos(a) * 3.35, -.6 + Math.sin(a) * 3.65, .5, .62] }), { m: 'main', cut: CUTS.round, up: [s, 0, 0], seg: 2 })
      for (const [a, l] of [[.1, 2.2], [.75, 1.9], [1.45, 1.7], [2.3, 1.5], [-.55, 2.0], [-1.2, 1.8], [-1.9, 1.5], [3.1, 1.2]]) k.at(s * (1.95 + .3 * Math.cos(a)), .7 + Math.cos(a) * 3.75, -.6 + Math.sin(a) * 4.05, () => k.at(0, 0, 0, () => thorn(k, l, .46, .35, { from: .25 }), [0, 0, -s * .5]), [a, 0, 0])
    }
    bands(k, S, [5.35, 4.5, 3.6, 2.7, 1.8, .9], { w: .82, h: .5, tip: .4, nb: 6, bulge: .12 })
    // the head: a broad bug face with two clusters of eyes, mandibles and feelers
    taper(k, [[0, -1.3, 2.8, 1.2], [0, -2.5, 3.5, .9], [0, -3.2, 4.0, .8]], { m: 'frame', n: 12 })
    const H = form([[0, -2.9, 3.0, .8, .8, .7], [0, -3.1, 4.1, 1.25, 1.0, .9], [0, -3.6, 5.0, 1.0, .8, .8], [0, -4.0, 5.6, .5, .4, .5]]); hide(k, H, { m: 'main', n: 14 }); cover(k, H, { u: [2.5, .7], v: [-.7, .7], h: .18, m: 'main', tip: .3, fold: .14 })
    for (const s of [1, -1]) {
      for (const [x, y, z, r] of [[1.0, -3.25, 4.6, .4], [.86, -3.75, 5.0, .34], [1.16, -3.75, 4.35, .28], [.6, -3.35, 5.15, .22]]) k.at(s * x, y, z, () => ball(k, r, { m: 'glow', n: 12, rings: 8 }))
      horn(k, [[s * .7, -4.1, 4.8, .34], [s * 1.0, -5.0, 5.2, .3], [s * .5, -5.9, 5.5, .02]], { from: .4 }); taper(k, [[s * .5, -2.6, 4.9, .1], [s * .9, -2.0, 6.0, .07], [s * 1.2, -2.3, 7.0, .02]], { m: 'metal', n: 5 })
      crab(k, s, [1.6, -1.6, 2.3], [2.3, -3.4, 2.7], [2.0, -5.4, 3.3]); crab(k, s, [1.7, -2.0, -1.4], [2.1, -3.6, -1.6], [1.8, -5.0, -1.1], { big: .8 })
    }
    for (const [x, z, l] of [[.6, .9, 1.7], [-.6, .3, 2.0], [0, -2.4, 1.8]]) taper(k, [[x, -2.0, z, .4], [x, -2.4 - l * .5, z - .1, .28], [x, -2.4 - l, z + .1, .05]], { m: 'frame' })
  })
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Overseer: an overlord covered in eyes. A broad dark blue body with a purple ridge, one great yellow slit eye in front and more on stalks and at its sides, ringed tentacles that curl up, and two crab arms below
const stare = (k, r, lid = 'frame') => { k.lathe([[r * 1.5, -r * .8], [r * 1.48, -r * .1], [r * 1.2, r * .32], [r * .96, r * .3]], { axis: 'z', n: 16, m: lid, hi: [2] }); ball(k, r, { m: 'glow', n: 16, rings: 10 }); k.at(0, 0, r * .62, () => ball(k, r * .5, { m: 'ink', n: 10, rings: 8 }), [0, 0, 0], [.36, 1.5, 1]) }
models['sc2.zerg.overseer'] = { paint: { ...ZERG, main: '#54506e', frame: '#7f5a78', metal: '#3b3850', panel: '#a83cc4', trim: '#b7a9b4', glow: '#ffc02e', glass: '#c07ae0' }, build(stage) {
  const rig = grown(stage, .86), root = afloat(rig, 8.4, .26, .8)
  rig.add('body', root, k => {
    const S = form([[0, 1.2, -5.0, .5, .5, .5], [0, 1.2, -4.0, 2.4, 1.6, 1.6], [0, 1.2, -2.0, 3.7, 2.2, 2.4], [0, 1.2, 0, 4.2, 2.4, 2.8], [0, 1.0, 1.9, 3.4, 2.2, 2.6], [0, .5, 3.4, 2.0, 1.7, 1.9], [0, .1, 4.2, .7, .7, .7]]); hide(k, S, { m: 'main', n: 22 })
    // lobes at its shoulders and a purple ridge of soft plates between them
    for (const s of [1, -1]) for (const [x, y, z, r] of [[3.2, 2.0, -.4, 1.75], [2.7, 1.9, -2.7, 1.5], [2.3, 1.5, 1.9, 1.3]]) k.at(s * x, y, z, () => ball(k, r, { m: 'main', n: 16, rings: 10 }), [0, 0, 0], [1.1, .9, 1.05])
    bands(k, S, [4.9, 4.1, 3.3, 2.5, 1.7, .9], { w: .62, m: 'panel', rim: 'metal', h: .7, tip: .3, nb: 6, bulge: .25 })
    for (const s of [1, -1]) cover(k, S, { u: [5.2, 1.4], v: s > 0 ? [1.6, 2.1] : [-2.1, -1.6], h: .16, m: 'metal', nb: 3, na: 8, bulge: .1 })
    // the eyes
    k.at(0, .75, 4.0, () => stare(k, .92), [-.12, 0, 0]); for (const s of [1, -1]) {
      k.at(s * 1.75, 2.75, 2.75, () => stare(k, .5), [-.35, s * .45, 0]); k.at(s * 4.75, 1.9, .1, () => stare(k, .72), [-.1, s * 1.35, 0]); k.at(s * 2.6, .1, 3.0, () => stare(k, .46), [.2, s * .75, 0]); k.at(s * 1.9, 3.5, -1.9, () => stare(k, .46), [-.9, s * .5, 0])
      // the ringed tentacles that rise from its back
      for (const [x, y, z, dx, dz, l] of [[1.7, 3.0, 1.3, .9, 1.3, 3.0], [3.4, 2.6, -1.6, 1.7, -.4, 3.2], [1.6, 3.0, -3.2, .8, -1.6, 2.6]]) { const T = form([[s * x, y, z, .52, .52, .52], [s * (x + dx * .3), y + l * .5, z + dz * .15, .4, .4, .4], [s * (x + dx), y + l * .9, z + dz * .6, .26, .26, .26], [s * (x + dx * 1.9), y + l, z + dz * 1.3, .02, .02, .02]], [0, 0, 1]); hide(k, T, { m: 'metal', n: 9 }); for (const u of [.3, .75, 1.2, 1.65, 2.05]) cover(k, T, { u: [u, u + .22], v: [-PI, PI], h: .07, m: 'frame', na: 1, nb: 8 }) }
      horn(k, [[s * 4.0, .4, 1.6, .5], [s * 5.4, .7, 2.3, .38], [s * 6.6, 1.5, 2.6, .02]], { m: 'metal', from: .55, tip: 'frame' })
    }
    // the head: small and purple, with a smooth crown and bright lips
    taper(k, [[0, -1.0, 2.6, 1.1], [0, -2.0, 3.4, .8], [0, -2.6, 3.8, .7]], { m: 'main', n: 12 })
    const H = form([[0, -2.0, 2.9, .75, .75, .7], [0, -2.5, 3.9, 1.0, .95, .9], [0, -3.3, 4.7, .74, .7, .8], [0, -3.9, 5.1, .34, .3, .4]]); hide(k, H, { m: 'panel', n: 14 }); cover(k, H, { u: [2.3, .6], v: [-.45, .45], h: .14, m: 'main', tip: .16 })
    for (const s of [1, -1]) { k.at(s * .68, -3.05, 4.55, () => ball(k, .26, { m: 'trim', n: 10, rings: 6 }), [0, 0, 0], [.7, 1.2, 1]); for (const q of [0, 1]) taper(k, [[s * .4, -3.7 - q * .2, 4.8 - q * .3, .16], [s * (.7 + q * .3), -4.5, 5.2, .11], [s * (.5 + q * .5), -5.2 - q * .3, 5.3, .02]], { m: 'metal', n: 6 }); taper(k, [[s * .6, -2.0, 3.9, .16], [s * 1.6, -1.6, 4.4, .13], [s * 1.7, -2.4, 5.0, .03]], { m: 'panel', n: 6 }); crab(k, s, [2.2, -1.0, 1.5], [2.9, -3.0, 2.1], [2.6, -5.2, 2.8], { big: 1.12 }) }
    for (const [x, z, l] of [[1.0, -.4, 2.2], [-1.0, -.6, 2.4], [0, -2.0, 2.8], [1.9, -2.4, 2.0], [-1.9, -2.4, 2.0]]) taper(k, [[x, -1.0, z, .42], [x * 1.05, -1.5 - l * .5, z - .1, .28], [x * 1.1, -1.5 - l, z + .15, .02]], { m: 'metal' })
  })
  rig.sockets = {}
} }

/** A joint for a wing that beats: high is where it rests, by how far it swings. */
const beat = (rig, root, at, s, high, by, speed, late = 0) => { const g = rig.node(root, at); rig.tick.push(o => { g.rotation.z = s * (high + Math.sin((o.t ?? 0) * speed + late) * by) }); return g }

// ---------------------------------------------------------------- Mutalisk: a bat with a snake's body. Two long bony wings with purple skin held up in a V, a horned head low between them and a segmented tail that curls forward and ends in a mouth with three claws
models['sc2.zerg.mutalisk'] = { paint: { ...ZERG, main: '#916d49', frame: '#7c4652', panel: '#c94bd2', rubber: '#a85b34', glow: '#ff86f0' }, build(stage) {
  const rig = grown(stage, .78), root = afloat(rig, 11.2, .4, 1.4)
  rig.add('body', root, k => {
    // the body from the mouth of the tail up to the neck
    const S = form([[0, -8.4, 3.4, .72, .7, .7], [0, -8.5, 2.2, .7, .66, .66], [0, -7.9, .7, .62, .6, .6], [0, -6.4, -.6, .72, .7, .7], [0, -4.6, -1.3, .9, .85, .85], [0, -2.6, -1.4, 1.1, 1.05, 1.05], [0, -.6, -.7, 1.4, 1.3, 1.35], [0, .7, .6, 1.5, 1.2, 1.4], [0, .7, 2.0, 1.1, .95, 1.1], [0, .3, 2.8, .7, .6, .7]]); hide(k, S, { m: 'frame', n: 16 })
    for (let i = 0; i < 12; i++) { const u = 7.0 - i * .52; cover(k, S, { u: [u, u - .56], v: [PI - .95, PI + .95], h: .18, m: 'main', tip: .16, nb: 6, na: 3 }) }
    bands(k, S, [7.9, 7.2, 6.55, 5.9, 5.3, 4.7, 4.1, 3.5, 2.9, 2.3, 1.7], { w: .9, h: .18, tip: .22, nb: 6 })
    for (const [u, l] of [[6.3, 1.5], [5.65, 1.4], [5.0, 1.3], [4.4, 1.15], [3.8, 1.0], [3.2, .9], [2.6, .75]]) on(k, S, u, 0, .2, () => thorn(k, l, .34, l * .5, { from: .3 }))
    // the mouth at the end of the tail: orange flesh, a round hole with teeth, three hooked claws
    k.at(0, -8.4, 3.3, () => { k.lathe([[.8, -.7], [1.15, 0], [1.1, .7], [.78, .95], [.66, .5]], { axis: 'z', n: 14, m: 'rubber', hi: [2] }); k.lathe([[.72, .62], [0, .5]], { axis: 'z', n: 12, m: 'ink' }); k.at(0, 0, .5, () => ball(k, .34, { m: 'glow', n: 10, rings: 6 })); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; taper(k, [[Math.cos(a) * .7, Math.sin(a) * .7, .75, .12], [Math.cos(a) * .4, Math.sin(a) * .4, .95, .015]], { m: 'accent', n: 5, seg: 1 }) } for (const a of [PI / 2, PI / 2 + 2.1, PI / 2 - 2.1]) k.at(0, 0, 0, () => horn(k, [[0, .9, -.3, .44], [0, 1.7, .6, .42], [0, 1.6, 1.9, .3], [0, .8, 2.7, .02]], { from: .35 }), [0, 0, a - PI / 2]) })
    // the head: a wide wedge with four small eyes, mandibles that hang, and a collar of horns behind it
    const H = form([[0, .5, 1.6, 1.25, 1.1, 1.0], [0, .15, 2.8, 1.35, 1.0, .9], [0, -.7, 3.8, 1.05, .74, .7], [0, -1.35, 4.4, .55, .36, .4]]); hide(k, H, { m: 'main', n: 14 })
    for (let i = 0; i < 3; i++) cover(k, H, { u: [2.2 - i * .7, q => 1.4 - i * .7 + .2 * Math.abs(q * 2 - 1)], v: [-1.1, 1.1], h: .18, m: 'main', tip: .3, nb: 7, na: 3, fold: .14 })
    k.at(0, -1.45, 3.95, () => k.box(.8, .7, .7, { m: 'panel', b: .2 })); for (const s of [1, -1]) {
      k.at(s * .36, -.72, 4.3, () => ball(k, .24, { m: 'glow', n: 10, rings: 6 })); k.at(s * .84, -.5, 3.95, () => ball(k, .27, { m: 'glow', n: 10, rings: 6 }))
      horn(k, [[s * .9, -.8, 3.6, .36], [s * 1.25, -1.8, 4.0, .3], [s * .9, -2.8, 4.3, .02]], { from: .35 }); horn(k, [[s * .35, -1.6, 4.2, .2], [s * .5, -2.2, 4.4, .16], [s * .3, -2.8, 4.5, .02]], { from: .2 })
      horn(k, [[s * .6, 1.6, 1.0, .44], [s * 1.0, 2.9, .7, .34], [s * 1.2, 4.0, .1, .02]], { from: .35 }); horn(k, [[s * 1.3, 1.0, 1.5, .4], [s * 2.2, 1.9, 1.7, .3], [s * 2.8, 3.0, 1.5, .02]], { from: .35 })
    }
    horn(k, [[0, 1.7, .6, .5], [0, 3.2, .2, .38], [0, 4.5, -.6, .02]], { from: .35 })
  })
  // the wings: upper arm, forearm and one long finger of bone, with skin stretched behind them
  for (const s of [1, -1]) {
    const w = beat(rig, root, [s * 1.1, .6, -.2], s, .1, .16, 2.6)
    rig.add('drive', w, k => {
      const arm = [[0, 0, 0], [1.6, .9, .3], [3.6, 1.7, .5], [6.0, 3.3, .3], [8.4, 5.6, -.4], [9.6, 7.4, -1.2]].map(([x, y, z]) => [s * x, y, z]), A = form(arm.map((p, i) => [...p, ...[[.62], [.5], [.52], [.36], [.36], [.03]][i].flatMap(r => [r, r, r])]), [0, 0, 1])
      hide(k, A, { m: 'main', n: 10, b: 4.2 }); hide(k, A, { m: 'trim', n: 10, a: 4.1, d: .02 }); for (const u of [1.1, 2.0, 3.0, 4.0]) cover(k, A, { u: [u - .14, u + .14], v: [-PI, PI], h: .14, m: 'main', na: 1, nb: 8 })
      const rows = seq(19, (i, t) => { const u = .1 + t * 4.7, p = A(u, 0, 0), c = A.at(u), e = [0, .25, .5, .75, 1].reduce((m, q) => Math.min(m, Math.abs(t - q)), 1) * 8, deep = (2.6 + 4.2 * Math.sin(t * PI) ** .8) * (1 - .3 * Math.min(1, e)); return seq(4, (j, q) => [c[0] - s * q * deep * .12 * t, c[1] - q * deep * .42, c[2] - q * deep * .9]) })
      flap(k, rows, { m: 'panel', th: .08 })
      for (const [t, l] of [[.25, 1], [.5, 1], [.75, 1]]) { const r = rows[Math.round(t * 18)]; taper(k, [[...r[0], .2], [...r[2], .13], [...r[3].map((x, i) => x + (r[3][i] - r[0][i]) * .1 * l), .02]], { m: 'main', n: 6 }) }
      horn(k, [[s * 3.6, 1.6, .7, .34], [s * 3.8, .7, 1.1, .26], [s * 3.6, -.3, 1.0, .02]], { from: .4 }); horn(k, [[s * 8.3, 5.5, -.2, .3], [s * 8.0, 6.6, .3, .24], [s * 7.2, 7.4, .5, .02]], { from: .4 })
    })
  }
  armed(rig, root, [[0, -8.4, 6.2]])
} }

// ---------------------------------------------------------------- Corruptor: a flying crab with a bare pink brain on its brow, ribs of shell that run out from it into a ring of long horns, two pairs of scythe arms in front and fat purple tentacles trailing behind
models['sc2.zerg.corruptor'] = { paint: { ...ZERG, main: '#875f38', frame: '#6f4460', panel: '#e066dc', rubber: '#8d3f7e', glow: '#ffb0f6' }, build(stage) {
  const rig = grown(stage, .92), root = afloat(rig, 7.6, .3, 1.1)
  rig.add('body', root, k => {
    const S = form([[0, .2, -4.6, .5, .5, .5], [0, .2, -3.6, 1.6, 1.5, 1.4], [0, .3, -1.8, 2.6, 2.5, 2.2], [0, .3, .2, 2.7, 2.6, 2.3], [0, 0, 1.9, 2.1, 1.9, 1.9], [0, -.8, 3.2, 1.4, 1.1, 1.3], [0, -1.4, 4.1, .8, .7, .8]]); hide(k, S, { m: 'frame', n: 20 })
    // the brain: three swollen lobes, wet and bright
    k.at(0, 1.9, 1.5, () => { k.one(() => { ball(k, 2.15, { m: 'panel', n: 22, rings: 14 }); k.at(.5, 1.6, 1.0, () => ball(k, .7, { m: 'glow', n: 12, rings: 8 }), [.5, 0, 0], [1.2, .55, 1]) }); for (const s of [1, -1]) k.at(s * 1.25, -.75, .85, () => ball(k, 1.4, { m: 'panel', n: 16, rings: 10 })) }, [0, 0, 0], [1.08, 1, 1.05])
    // the ribs: from the rim of the brain out and back, every one ends in a horn
    for (let i = 0; i < 11; i++) { const a = -2.35 + i / 10 * 4.7, x = Math.sin(a), y = Math.cos(a), long = 1.5 + .6 * Math.max(0, y), w = i % 2 ? 1 : .86; const R = [[x * 1.95, 1.3 + y * 2.0, .7, .5, .4], [x * 2.75, .8 + y * 2.75, .1, .74, .56], [x * 3.25, .5 + y * 3.15, -1.0, .64, .58], [x * (3.4 + long * .7), .4 + y * (3.4 + long * .7), -1.6, .48, .46], [x * (3.6 + long * 1.9) * w, .3 + y * (3.6 + long * 1.9) * w, -2.3, .02, .02]]; horn(k, R, { from: .62, ref: [y, -x, 0], n: 10 }) }
    bands(k, S, [2.9, 2.2, 1.5, .8], { w: 2.4, h: .2, tip: .3, nb: 12 })
    // the pink sacs under it
    for (const [x, z, r] of [[0, .6, 1.3], [1.2, -.5, 1.05], [-1.2, -.5, 1.05]]) k.at(x, -1.9, z, () => ball(k, r, { m: 'panel', n: 14, rings: 9 }))
    // the face: a beak with teeth, eyes in folds of flesh, a flap of shell at each cheek
    const H = form([[0, -1.0, 3.0, 1.2, .9, .9], [0, -1.4, 4.2, 1.0, .74, .6], [0, -2.0, 5.3, .56, .44, .34], [0, -2.7, 6.1, .1, .1, .1]]); hide(k, H, { m: 'main', n: 12 }); const J = form([[0, -2.0, 3.4, .8, .4, .5], [0, -2.6, 4.4, .6, .26, .34], [0, -3.1, 5.4, .1, .06, .1]]); hide(k, J, { m: 'main', n: 10 })
    for (const s of [1, -1]) {
      k.at(s * .78, -1.05, 4.3, () => ball(k, .2, { m: 'glow', n: 10, rings: 6 })); teeth(k, [s * .75, -1.95, 4.0], [s * .25, -2.4, 5.5], 5, .4)
      blade(k, [[s * 1.5, -.9, 2.6, .3, .7], [s * 2.0, -1.4, 3.7, .26, .8], [s * 1.8, -2.1, 4.9, .16, .5], [s * 1.4, -2.6, 5.7, .02, .03]], { m: 'main' })
    }
  })
  // the tentacles: they wave a little
  for (const [i, [x, y, len, up]] of [[1.1, .7, 6.6, 1.6], [-1.1, .7, 6.2, 1.2], [1.3, -.9, 5.6, -.9], [-1.3, -.9, 6.0, -1.2]].entries()) {
    const g = rig.node(root, [x, y, -3.4]); rig.tick.push(o => { g.rotation.y = Math.sin((o.t ?? 0) * 1.3 + i * 1.7) * .1; g.rotation.x = Math.sin((o.t ?? 0) * 1.1 + i) * .06 })
    rig.add('drive', g, k => { const T = form([[0, 0, .6, .85, .85, .85], [x * .3, up * .1, -1.2, .82, .82, .82], [x * .7, up * .5, -len * .5, .62, .62, .62], [x * .9, up * .8, -len * .8, .42, .42, .42], [x * .5, up * 1.4, -len, .28, .28, .28], [x * -.1, up * 1.9, -len * .92, .16, .16, .16], [x * .1, up * 1.7, -len * .8, .03, .03, .03]]); hide(k, T, { m: 'rubber', n: 10 }); for (const u of [.8, 1.35, 1.9, 2.45, 3.0]) cover(k, T, { u: [u, u + .3], v: [-1.2, 1.2], h: .1, m: 'frame', na: 1, nb: 5 }) })
  }
  // the arms: knobbly, with a broad scythe that points forward and in
  armed(rig, root, [[0, -2.2, 6.6]], k => { for (const s of [1, -1]) for (const [a, b, c, d, e] of [[[2.1, .1, 1.8], [4.0, .8, 2.6], [5.3, .2, 4.0], [5.2, -.7, 6.2], [3.6, -1.5, 8.0]], [[1.5, -1.6, 1.0], [2.9, -3.2, 1.2], [4.0, -4.7, 2.2], [3.9, -5.2, 4.7], [2.2, -4.8, 6.9]]]) {
    const at = (p, q, t) => p.map((x, i) => (x + (q[i] - x) * t) * (i ? 1 : s)), P = [at(a, b, 0), at(a, b, .5), at(b, b, 0), at(b, c, .55)]
    P.forEach((p, i) => k.at(...p, () => ball(k, [.56, .52, .6, .54][i], { m: 'main', n: 12, rings: 7 }))); taper(k, [[...P[0], .4], [...P[2], .36], [...at(c, c, 0), .4]], { m: 'frame' })
    const B = blade(k, [[...at(c, c, 0), .4, .5], [...at(c, d, .5), .52, .95], [...at(d, d, 0), .44, .86], [...at(e, e, 0), .03, .04]], { m: 'main', cut: CUTS.lens, up: [0, 1, 0] }); skin(k, seq(12, (i, t) => { const u = .5 + t * 2.5, q = 1 + .25 * Math.sin(t * PI); return [B(u, -.25, -.7 * q), B(u, -.1, -1.2 * q), B(u, .1, -1.2 * q), B(u, .25, -.7 * q)] }), { m: 'trim', hi: [] }); horn(k, [[...at(c, c, 0), .34], [...at(c, c, 0).map((x, i) => x + [s * .5, .7, -.5][i]), .26], [...at(c, c, 0).map((x, i) => x + [s * .7, 1.5, -1.3][i]), .02]], { from: .4 })
  } })
} }

// ---------------------------------------------------------------- Viper: a thin dragon of bone. The body slopes down to a round toothed maw, two tall purple plates stand on its neck, four narrow blades of wings, a long spined tail with a purple burr at its end and two endless saw-toothed arms with pincers
models['sc2.zerg.viper'] = { paint: { ...ZERG, main: '#7d6042', frame: '#6c4766', panel: '#c848d6', glow: '#ff8df6' }, build(stage) {
  const rig = grown(stage, .84), root = afloat(rig, 9.4, .34, 1.2)
  rig.add('body', root, k => {
    const S = form([[0, 5.6, -10.6, .36, .36, .36], [0, 5.2, -9.4, .5, .48, .48], [0, 4.2, -7.8, .62, .58, .58], [0, 3.0, -5.8, .78, .7, .7], [0, 2.0, -3.6, .98, .9, .95], [0, 1.2, -1.4, 1.3, 1.2, 1.3], [0, .2, .6, 1.5, 1.35, 1.5], [0, -1.4, 2.4, 1.15, 1.05, 1.15], [0, -2.7, 3.7, .85, .85, .85], [0, -3.6, 4.7, 1.12, 1.05, 1.05], [0, -4.1, 5.6, .95, .85, .85]]); hide(k, S, { m: 'frame', n: 16 })
    bands(k, S, [9.7, 9.0, 8.3, 7.6, 6.9, 6.2, 5.5, 4.8, 4.2, 3.6, 3.0, 2.4, 1.8], { w: 1.15, h: .18, tip: .24, nb: 7 })
    for (const s of [1, -1]) cover(k, S, { u: [4.2, 9.2], v: s > 0 ? [1.35, 2.0] : [-2.0, -1.35], h: .1, m: 'panel', nb: 3, na: 12, bulge: .06 })
    // the maw: a round lip packed with teeth
    k.at(0, -4.1, 5.6, () => { k.lathe([[.9, -.5], [1.12, .1], [.96, .46], [.66, .32]], { axis: 'z', n: 16, m: 'main', hi: [1] }); k.lathe([[.68, .2], [0, .1]], { axis: 'z', n: 14, m: 'ink' }); k.one(() => { for (const [q, n, l] of [[.78, 13, .5], [.42, 8, .42]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + q; taper(k, [[Math.cos(a) * q, Math.sin(a) * q, .28, .13], [Math.cos(a) * q * .7, Math.sin(a) * q * .7, .28 + l, .015]], { m: 'accent', n: 5, seg: 1 }) } }) }, [.3, 0, 0], 1.12)
    for (const s of [1, -1]) k.at(s * .98, -3.2, 4.9, () => ball(k, .2, { m: 'glow', n: 10, rings: 6 }))
    // the plates on its neck: tall, purple, with an edge of bone
    for (const s of [1, -1]) { blade(k, [[s * .7, .6, 1.4, .2, 1.1], [s * 1.0, 2.0, .7, .22, 1.2], [s * 1.25, 3.5, -.3, .18, .84], [s * 1.35, 5.0, -1.3, .02, .04]], { m: 'panel' }); horn(k, [[s * .72, .5, 2.4, .26], [s * 1.06, 2.3, 1.8, .24], [s * 1.28, 4.0, .4, .16], [s * 1.36, 5.3, -1.2, .02]], { from: .5 }); blade(k, [[s * 1.1, .5, .4, .16, .8], [s * 1.7, 1.5, -.5, .16, .8], [s * 2.1, 2.6, -1.5, .02, .04]], { m: 'panel' }) }
    // pairs of thorns down the tail, and the burr
    for (const [u, l] of [[4.5, 1.5], [3.8, 1.7], [3.1, 1.6], [2.4, 1.4], [1.7, 1.2]]) for (const v of [.55, -.55]) on(k, S, u, v, .1, () => thorn(k, l, .24, l * .25, { from: .5 }))
    k.at(0, 5.6, -10.7, () => { ball(k, .95, { m: 'panel', n: 14, rings: 9 }); for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, a = i * 2.4; k.at(0, 0, 0, () => k.at(0, .75, 0, () => taper(k, [[0, 0, 0, .2], [0, 1.0, 0, .13], [0, 1.9, 0, .015]], { m: i % 3 ? 'panel' : 'glow', n: 6, seg: 1 })), [Math.acos(y), a, 0]) } horn(k, [[0, -.5, -.6, .3], [0, -1.2, -1.4, .24], [0, -2.2, -1.5, .02]], { from: .5 }) })
  })
  // the wings: four narrow blades, purple skin on a spar of bone
  for (const s of [1, -1]) for (const [i, [at, high, back, l]] of [[[s * 1.0, 1.3, -.4], .82, .1, 7.8], [[s * 1.1, 1.0, -1.6], .16, .5, 7.4]].entries()) {
    const w = beat(rig, root, at, s, high, .09, 7, i * 1.4)
    rig.add('drive', w, k => k.at(0, 0, 0, () => {
      const A = form([[0, 0, 0, .3, .3, .3], [l * .3, .25, .2, .26, .26, .26], [l * .7, .2, 0, .2, .2, .2], [l, -.1, -.5, .02, .02, .02]], [0, 0, -1]); hide(k, A, { m: 'main', n: 8 })
      k.at(0, 0, 0, () => k.plate([[.3, -.1], [l * .3, .1], [l * .7, -.05], [l * .98, -.45], [l * .86, -1.5], [l * .6, -2.3], [l * .35, -2.0], [.8, -.7]].map(([x, z]) => [x, z]), .1, { m: 'panel', b: .03, low: true })); for (const t of [.3, .5, .7]) horn(k, [[l * t, .2, .1, .14], [l * t + .2, .3, .5, .1], [l * t + .5, .3, .75, .01]], { from: .3, n: 6 })
    }, [i ? .35 : .75, s * back, 0], [s, 1, 1]))
  }
  // the arms: up to an elbow, then a long forearm with thorns on its back and a pincer
  armed(rig, root, [[4.0, -8, 5.6], [-4.0, -8, 5.6]], k => { for (const s of [1, -1]) {
    taper(k, [[s * 1.0, -.4, 1.4, .5], [s * 2.4, .9, 2.6, .36], [s * 3.8, 2.2, 3.6, .34]], { m: 'main' }); k.at(s * 3.8, 2.2, 3.6, () => { ball(k, .46, { m: 'frame', n: 10, rings: 7 }); k.at(0, .1, 0, () => thorn(k, 1.0, .3, .3)) })
    const F = form([[s * 3.8, 2.2, 3.6, .34, .36, .36], [s * 4.6, .5, 4.6, .52, .6, .56], [s * 4.9, -1.9, 5.2, .56, .66, .62], [s * 4.6, -4.2, 5.2, .48, .56, .54], [s * 4.1, -5.8, 5.0, .42, .46, .46]]); hide(k, F, { m: 'main', n: 10 }); for (let i = 0; i < 6; i++) cover(k, F, { u: [.35 + i * .56, .98 + i * .56], v: [PI - 1.1, PI + 1.1], h: .14, m: 'main', tip: .14, nb: 5, na: 2 })
    for (let i = 0; i < 6; i++) for (const v of [PI - .5, PI + .5]) on(k, F, .75 + i * .54, v, .08, () => thorn(k, 1.0, .22, -.3, { from: .3 }))
    k.at(s * 4.1, -5.9, 5.0, () => { ball(k, .6, { m: 'main', n: 12, rings: 8 }); for (const q of [-.22, .22]) k.at(q, -.1, .42, () => ball(k, .17, { m: 'glow', n: 8, rings: 5 })); for (const q of [1, -1]) taper(k, [[q * .3, -.3, 0, .32], [q * .75, -1.2, .1, .26], [q * .5, -2.2, .4, .02]], { m: 'panel', n: 8 }) })
  } })
} }

// ---------------------------------------------------------------- Brood lord: a giant ray of flesh and bone. A ribbed ridge down its broad back, rows of glowing pink wombs on both sides of it, a mantle edged with huge claws, a tail like a bare spine, and the broodlings it throws flying beside it
const broodling = k => {
  const S = form([[0, .5, -1.7, .05, .05, .05], [0, .3, -1.0, .3, .26, .26], [0, .1, 0, .56, .46, .5], [0, -.1, .8, .4, .36, .4], [0, -.3, 1.3, .16, .16, .16]]); hide(k, S, { m: 'panel', n: 10, seg: 2 }); bands(k, S, [3.4, 2.6, 1.8, 1.0], { w: .8, h: .1, tip: .12, nb: 4 })
  for (const s of [1, -1]) { sail(k, [[[s * .3, .2, .6], [s * .3, .1, -.7]], [[s * 1.3, .6, .4], [s * 1.1, .4, -.9]], [[s * 2.2, .5, -.2], [s * 2.0, .4, -.7]]], { m: 'panel', cells: 0, full: .9 }); taper(k, [[s * .3, .2, .6, .14], [s * 1.3, .62, .45, .12], [s * 2.4, .5, -.3, .02]], { m: 'main', n: 6, seg: 2 }); taper(k, [[s * .3, -.3, .5, .16], [s * .7, -1.0, .8, .16], [s * .45, -1.4, 1.5, .02]], { m: 'trim', n: 6, seg: 2 }) }
}
models['sc2.zerg.brood-lord'] = { paint: { ...ZERG, main: '#826343', frame: '#7b4f60', metal: '#5b4a38', panel: '#b54a9e', glow: '#ff7ff2', glass: '#e58aea' }, build(stage) {
  const rig = grown(stage, .86), root = afloat(rig, 7.4, .34, .6)
  rig.add('body', root, k => {
    const S = form([[0, 2.6, -11.4, .1, .1, .1], [0, 2.3, -9.6, .4, .4, .4], [0, 1.8, -7.6, .8, .7, .7], [0, 1.2, -5.2, 1.7, 1.2, 1.2], [0, .8, -2.4, 2.7, 1.7, 1.7], [0, .5, .6, 3.0, 1.9, 2.0], [0, 0, 3.2, 2.5, 1.6, 1.8], [0, -.6, 5.0, 1.6, 1.1, 1.2], [0, -1.0, 6.0, .6, .5, .6]]); hide(k, S, { m: 'frame', n: 20 })
    // the ridge: overlapping ribs from the brow to the tail, then a bare spine with side thorns
    bands(k, S, [7.6, 7.0, 6.4, 5.8, 5.2, 4.6, 4.0, 3.4, 2.8, 2.2], { w: .56, h: .5, tip: .34, nb: 6, fold: .3 })
    for (const [u, l] of [[2.4, 1.9], [2.0, 1.9], [1.6, 1.7], [1.2, 1.5], [.8, 1.2], [.45, .9]]) for (const s of [1, -1]) on(k, S, u, s * 1.0, -.05, () => thorn(k, l, .26, l * .6, { from: .3 }))
    for (const u of [2.2, 1.8, 1.4, 1.0, .6]) cover(k, S, { u: [u, u - .34], v: [-2.6, 2.6], h: .16, m: 'main', tip: .14, nb: 9, na: 2 })
    for (const s of [1, -1]) {
      // the wombs: big ones in front, smaller behind
      for (const [u, v, r] of [[6.15, .98, 1.12], [5.25, .92, 1.0], [4.5, .92, .82], [3.85, .94, .66], [3.3, .96, .5]]) sac(k, S, u, s * v, r, { h: .75, ring: 'main', long: .82 })
      // the mantle: a fleshy wing under plates of shell, with claws along its front edge
      const M = form([[s * 1.8, .2, .6, 4.4, 1.0, 1.0], [s * 3.6, .1, .9, 4.0, .72, .7], [s * 5.4, -.3, 1.2, 3.1, .5, .46], [s * 6.9, -.9, 1.7, 2.0, .34, .3], [s * 7.8, -1.4, 2.4, .5, .16, .14]], [0, 0, -s]); hide(k, M, { m: 'frame', n: 18 })
      for (const [a, b] of [[.7, 1.6], [1.5, 2.45], [2.35, 3.3], [3.2, 3.95]]) cover(k, M, { u: [a, b], v: s > 0 ? [-1.5, -.2] : [.2, 1.5], h: .22, m: 'main', tip: .1, nb: 5, na: 3, bulge: .08 })
      for (const [x, y, z, dx, l, q] of [[3.7, -.1, 4.4, .5, 2.6, .8], [5.7, -.5, 4.0, .8, 3.2, .86], [7.3, -1.1, 3.2, 1.1, 2.7, .68]]) horn(k, [[s * x, y, z - .9, q], [s * (x + dx * .9), y + .15, z + l * .3, q * .84], [s * (x + dx * 1.3), y - .5, z + l * .75, q * .48], [s * (x + dx * 1.1), y - 1.5, z + l, .02]], { from: .34 })
      // torn fins at the back of the mantle, held up by bony fingers
      const edge = seq(13, (i, t) => { const x = 1.6 + t * 6.0, z = -3.6 + t * 3.6, e = Math.abs(Math.sin(t * PI * 4)), l = (3.4 - 1.6 * t) * (1 - .45 * e); return [[s * x, .4 - t * 1.3, z + .6], [s * (x + .3), 1.0 - t * 1.0, z - l * .5], [s * (x + .7), 1.9 - t * .9, z - l]] }); flap(k, edge, { m: 'panel', th: .08 })
      for (const i of [3, 6, 9, 12]) { const [a, b, c] = edge[i === 12 ? 12 : i]; taper(k, [[...a, .3], [...b, .24], [...c, .14], [c[0] + s * .2, c[1] + .5, c[2] - .7, .02]], { m: 'main', n: 7 }) }
    }
    // the head under the brow: jaws like a crab, four eyes
    const H = form([[0, -1.5, 4.2, 1.1, .9, .9], [0, -2.0, 5.6, 1.15, .8, .8], [0, -2.6, 6.7, .8, .55, .6], [0, -3.0, 7.3, .34, .26, .3]]); hide(k, H, { m: 'main', n: 14 }); cover(k, H, { u: [2.2, .4], v: [-.9, .9], h: .2, m: 'main', tip: .3, fold: .2 }); k.at(0, -2.9, 6.3, () => k.box(1.0, .6, 1.0, { m: 'ink', b: .16 }))
    for (const s of [1, -1]) { for (const [x, y, z, r] of [[.82, -1.95, 6.1, .26], [.6, -2.25, 6.75, .2]]) k.at(s * x, y, z, () => ball(k, r, { m: 'glow', n: 10, rings: 7 })); teeth(k, [s * .7, -2.7, 6.2], [s * .2, -2.95, 7.2], 4, .45); horn(k, [[s * .9, -2.4, 5.4, .44], [s * 1.6, -3.4, 6.2, .4], [s * 1.0, -4.2, 7.4, .02]], { from: .4 }); crab(k, s, [1.7, -1.4, 2.6], [2.5, -3.0, 3.0], [2.1, -4.6, 4.1], { big: .86 }) }
  })
  const own = [[7.8, 5.2, .6], [-7.2, 6.0, -4.4], [2.6, 6.8, -8.8]].map((p, i) => { const g = rig.node(root, p, [0, [-.3, .35, .2][i], 0], 1.15); rig.tick.push(o => { const t = (o.t ?? 0) * 1.9 + i * 2.1; g.position.y = p[1] + Math.sin(t) * .3; g.rotation.z = Math.sin(t * .8) * .14 }); return g })
  rig.main = rig.add('main', own[0], broodling); rig.main.mouth = [[0, 0, 1.6]]; for (const g of own.slice(1)) rig.add('main', g, broodling); rig.sockets = {}
} }
