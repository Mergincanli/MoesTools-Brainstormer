// Zerg creatures of StarCraft II: soft mauve flesh under shells of brown bone, claws of pale bone, and purple wherever the owner's colour shows.
// The fliers are in sc2-zerg-air.js and take their paint and their tools from here.
import { form, hide, cover, on, taper, limb } from '../beasts.js'
import { blade, inlay, ball, skin, CUTS } from '../forms.js'
import { walk } from '../frames.js'

export const models = {}
const PI = Math.PI
export const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) : 0))
export const ZERG = { main: '#8b6640', frame: '#6d4560', trim: '#ece3c0', panel: '#c840d4', metal: '#5f4d33', rubber: '#2c1c28', glow: '#ff8cff', accent: '#fff6de', ink: '#140c12', glass: '#e58aea' }

// ---------------------------------------------------------------- the tools of the swarm
/** The same rig for a creature that is drawn in its own size and stands on the field s times as big. */
export const grown = (rig, s) => {
  const root = rig.node(null, [0, 0, 0], [0, 0, 0], s), tick = { push: fn => rig.tick.push(o => fn({ ...o, roll: (o.roll ?? 0) / s })) }
  return new Proxy(rig, { get: (t, q) => (q === 'node' ? (p, ...a) => t.node(p ?? root, ...a) : q === 'tick' ? tick : typeof t[q] === 'function' ? t[q].bind(t) : t[q]) })
}
/** A horn or a claw of two colours along a bent line: pts [x, y, z, radius, height]. from: where its pale tip begins (0 to 1). */
export const horn = (k, pts, { m = 'main', tip = 'trim', from = .45, n = 8, seg = 3, ref } = {}) => {
  const S = form(pts.map(([x, y, z, r, q = r]) => [x, y, z, r, q, q]), ref), c = S.n * from
  if (from > 0) hide(k, S, { m, n, seg, b: c }); if (from < 1) hide(k, S, { m: tip, n, seg, a: c, d: from > 0 ? .02 : 0 }); return S
}
/** A thorn that stands on the skin where on() puts it: l long, r thick, bent back by bow. */
export const thorn = (k, l, r, bow = 0, o = {}) => horn(k, [[0, -.12, 0, r], [0, l * .5, -bow * .3, r * .7], [0, l, -bow, .015]], { from: .35, n: 7, seg: 2, ...o })
/** Bands of shell across a back, each one over the next. us: places on S from the head to the tail. w: how far they come down the sides, a number or a function. */
export const bands = (k, S, us, { w = 1.5, m = 'main', rim = 'metal', h = .16, tip = .16, bulge = .05, nb = 8, fold = 0 } = {}) => {
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i], b = us[i + 1], d = b - a, W = typeof w === 'function' ? w(i) : w
    if (rim) cover(k, S, { u: [b - d * .3, b + d * .12], v: [-W, W], h: h * .75 + tip * .6, m: rim, na: 1, nb, tip: tip * .5 })
    cover(k, S, { u: [a, b - d * .06], v: [-W, W], h, m, bulge, tip, nb, fold })
  }
}
/** An eye that glows, under a brow. */
export const eye = (k, r, brow = 'main') => { ball(k, r, { m: 'glow', n: 12, rings: 8 }); if (brow) k.at(0, r * .55, r * .1, () => k.loft([{ y: 0, p: [[-r * 1.5, -r], [r * 1.5, -r], [r * 1.2, r * .9], [-r * 1.2, r * .9]] }, { y: r * .55, p: [[-r * 1.2, -r], [r * 1.2, -r], [r * .7, r * .5], [-r * .7, r * .5]] }], { m: brow }), [.35, 0, 0]) }
/** A row of teeth between two points, hanging along dir. */
export const teeth = (k, a, b, n, l, dir = [0, -1, 0], r = l * .32) => k.one(() => seq(n, (i, t) => { const p = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * t), q = l * (i % 2 ? .7 : 1); taper(k, [[...p, r], [p[0] + dir[0] * q, p[1] + dir[1] * q, p[2] + dir[2] * q, .012]], { m: 'accent', n: 5, seg: 1 }) }))
/** A jointed leg. thick: how stout, knee: length of the thorn on its knee, plate: shell on it, spike: the foot is one long claw; toes: the foot has claws in front. */
export const leg = ({ thick: t = 1, plate = 'main', flesh = 'frame', shin = 'main', knee = .6, toes = 0, band = 'panel', tip = 'trim' } = {}) => ({
  hip: k => ball(k, .5 * t, { m: flesh, n: 10, rings: 7 }),
  thigh: (k, a) => { const S = limb([[-.2, 0, .3 * t, .34 * t, .34 * t], [a * .35, .06, .42 * t, .52 * t, .46 * t], [a * .82, .02, .32 * t, .38 * t, .34 * t], [a + .12, 0, .22 * t, .26 * t, .24 * t]]); hide(k, S, { m: flesh, n: 10 }); if (plate) cover(k, S, { u: [.35, 2.7], v: [-1.35, 1.35], h: .14, m: plate, bulge: .06, nb: 5 }) },
  knee: k => { ball(k, .36 * t, { m: flesh, n: 10, rings: 7 }); if (knee) k.at(0, 0, .16 * t, () => horn(k, [[0, -.2, 0, .3 * t], [0, knee * .5, .14, .22 * t], [0, knee, .04, .015]], { from: .4 })) },
  shin: (k, b) => { const S = limb([[-.08, 0, .26 * t, .32 * t, .3 * t], [b * .3, .08, .38 * t, .46 * t, .38 * t], [b * .75, .02, .26 * t, .3 * t, .28 * t], [b + .05, 0, .2 * t, .22 * t, .22 * t]]); hide(k, S, { m: shin, n: 10 }); if (band) cover(k, S, { u: [1.95, 2.55], v: [-PI, PI], h: .06, m: band, na: 1, nb: 8 }) },
  foot: (k, h) => {
    if (!toes) return void taper(k, [[0, .12, 0, .2 * t], [0, -h * .4, .06 * t, .24 * t], [0, -h, .1, .02]], { m: tip, n: 8 })
    ball(k, .27 * t, { m: shin, n: 10, rings: 6 }); for (const q of toes > 2 ? [-.55, 0, .55] : [-.35, .35]) k.at(0, 0, 0, () => taper(k, [[0, 0, .02, .2 * t], [0, -h * .15, .42 * t, .17 * t], [0, -h + .02, .95 * t, .02]], { m: tip, n: 7 }), [0, q, 0])
  },
})
/** Legs in pairs. rows: [z of the hip, z of the foot, how much wider, more of the leg] from front to back; x: [hip, foot]. They step in turns. */
export const pairs = (rows, { x, y, a, b, h, w = 1, bend = 1, ...more }) => [1, -1].flatMap(s => rows.map(([z0, z1, dx = 0, own = {}], i) => ({ s, hip: [s * x[0], y, z0], foot: [s * (x[1] + dx), z1], a, b, h, w, bend, at: ((i % 2) * .5 + (s > 0 ? 0 : .5)) % 1, ...more, ...own })))
/** The weapon of a creature: draws it, says where it strikes, and lets it strike: swing is how far it comes down. */
export const armed = (rig, node, mouth, fn = () => {}, { at = [0, 0, 0], swing = 0 } = {}) => {
  const arm = rig.node(node, at); rig.main = rig.add('main', arm, k => k.at(-at[0], -at[1], -at[2], () => fn(k))); rig.main.mouth = mouth.map(p => p.map((x, i) => x - at[i])); rig.sockets = {}
  if (swing) rig.tick.push(o => { arm.rotation.x = (o.kick ?? 0) * swing + Math.sin((o.t ?? 0) * 1.3) * .02 })
}
/** A flap of skin that you cannot see through: rows of points, like a sail. th: half its thickness. */
export const flap = (k, rows, { m = 'panel', th = .05 } = {}) => {
  const c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a.map((x, i) => x - b[i]), un = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }
  const N = rows.map((r, i) => r.map((_, j) => un(c(d(rows[Math.min(rows.length - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]), d(r[Math.min(r.length - 1, j + 1)], r[Math.max(0, j - 1)])))))
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const s of [1, -1]) { const G = rows.map((r, i) => r.map((p, j) => p.map((x, q) => x + N[i][j][q] * th * s))), M = N.map(r => r.map(v => v.map(x => x * s))); for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; if (s < 0) q.reverse(); k.quad(...q.map(([a, b]) => G[a][b]), q.map(([a, b]) => M[a][b])) } } })
}
/** A swollen sac that glows, in a dark ring, on S at u and v. */
export const sac = (k, S, u, v, r, { h = .5, m = 'glow', ring = 'metal', long = 1 } = {}) => on(k, S, u, v, 0, () => k.at(0, 0, 0, () => { if (ring) k.lathe([[r * 1.3, -.15], [r * 1.24, .1], [r * .98, .16]], { n: 14, m: ring, hi: [1] }); k.lathe(seq(7, (i, t) => [Math.cos(t * PI / 2) * r, Math.sin(t * PI / 2) * r * h + .06]), { n: 14, m, soft: true }) }, [0, 0, 0], [1, 1, long]))

// ---------------------------------------------------------------- Zergling: a low, lean hunter on four legs. A long smooth purple crest runs from its snout over its shoulders, two sickle arms reach over its head and two blades of bone stand up from its back
models['sc2.zerg.zergling'] = { paint: { ...ZERG, main: '#977049', glow: '#ffb43c' }, build(stage) {
  const rig = grown(stage, 0.82)
  const f = walk(rig, null, { make: leg({ thick: 1, knee: .5, toes: 2, band: null }), rams: false, stride: 3.4, lift: .7, bob: .22, legs: [1, -1].flatMap((s, i) => [
    { s, hip: [s * .7, 2.2, 1.0], foot: [s * 1.25, 1.9], a: 1.15, b: 1.2, h: .42, w: .72, bend: -1, yaw: s * .2, at: i * .5 },
    { s, hip: [s * .85, 2.5, -1.4], foot: [s * 1.55, -2.0], a: 1.75, b: 1.75, h: .5, w: 1.05, bend: 1, yaw: s * .3, at: .5 - i * .5 }]) })
  rig.add('body', f, k => {
    const S = form([[0, 2.0, -3.3, .1, .1, .1], [0, 2.35, -2.5, .42, .42, .4], [0, 2.75, -1.5, .86, .74, .8], [0, 2.85, -.3, .72, .7, .66], [0, 2.75, .8, .95, .85, .9], [0, 2.2, 1.8, .6, .6, .66], [0, 1.75, 2.5, .42, .42, .46]]); hide(k, S, { m: 'frame' })
    bands(k, S, [4.3, 3.5, 2.8, 2.1, 1.4, .8], { w: 1.4, tip: .2 })
    // the head: a wedge with teeth in a grin, tusks at its cheeks and one lit eye on each side
    const H = form([[0, 2.1, 1.9, .5, .5, .5], [0, 1.75, 2.7, .66, .55, .5], [0, 1.4, 3.5, .5, .42, .36], [0, 1.12, 4.05, .22, .2, .18]]); hide(k, H, { m: 'main', n: 12 })
    const J = form([[0, 1.35, 2.5, .4, .2, .24], [0, .98, 3.1, .42, .16, .2], [0, .84, 3.75, .2, .1, .12]]); hide(k, J, { m: 'main', n: 10 })
    for (const s of [1, -1]) {
      teeth(k, [s * .45, 1.2, 3.05], [s * .12, 1.02, 4.0], 5, .26); teeth(k, [s * .36, 1.08, 3.0], [s * .1, .92, 3.75], 4, .2, [0, 1, 0])
      k.at(s * .5, 1.72, 3.2, () => eye(k, .17), [.2, s * .6, 0])
      horn(k, [[s * .55, 1.5, 2.4, .26], [s * 1.0, 1.05, 2.9, .24], [s * .85, .62, 3.75, .02]], { from: .5 })
    }
    // the crest
    const C = form([[0, 4.75, -.9, .12, .08, .12], [0, 4.45, 0, .8, .4, .5], [0, 3.65, 1.15, 1.14, .62, .6], [0, 2.75, 2.35, .92, .52, .5], [0, 1.95, 3.35, .54, .3, .3], [0, 1.4, 4.05, .18, .12, .14]]); hide(k, C, { m: 'panel', n: 16, seg: 4 })
    for (const s of [1, -1]) cover(k, C, { u: [.5, 4.7], v: s > 0 ? [1.25, 2.1] : [-2.1, -1.25], h: .09, m: 'main', nb: 2, na: 9, bulge: .03 })
    for (const s of [1, -1]) {
      // the blades on its back, a big one and a small one
      const B = blade(k, [[s * .55, 3.0, -.5, .26, .3], [s * .95, 4.2, -1.0, .24, .52], [s * 1.2, 5.4, -1.35, .14, .36], [s * 1.25, 6.3, -1.3, .02, .03]], { m: 'main', cut: CUTS.lens }); inlay(k, B, { u: [1.5, 2.9], w: .5, m: 'trim', h: .04 })
      horn(k, [[s * .6, 3.1, -1.2, .22, .34], [s * 1.05, 3.9, -2.0, .18, .32], [s * 1.25, 4.6, -2.8, .02]], { from: .5 })
    }
  })
  armed(rig, f, [[2.4, 1.6, 4.4], [-2.4, 1.6, 4.4]], k => { for (const s of [1, -1]) {
    taper(k, [[s * .7, 3.0, .3, .36], [s * 1.7, 3.8, -.2, .3], [s * 2.7, 4.9, -.3, .27]], { m: 'frame' }); k.at(s * 2.7, 4.9, -.3, () => ball(k, .44, { m: 'main', n: 10, rings: 7 }))
    blade(k, [[s * 2.7, 4.9, -.4, .3, .34], [s * 3.15, 5.4, .8, .36, .5], [s * 3.25, 5.1, 2.1, .34, .52], [s * 3.1, 4.4, 3.0, .3, .46]], { m: 'main', cut: CUTS.round })
    horn(k, [[s * 3.14, 4.55, 2.8, .36, .5], [s * 2.95, 3.6, 3.75, .3, .5], [s * 2.7, 2.6, 4.2, .21, .36], [s * 2.4, 1.5, 4.2, .02]], { from: 0 })
    for (const [z, y, l] of [[1.6, 4.85, .9], [2.4, 4.45, 1.05]]) taper(k, [[s * 3.15, y, z, .2], [s * 2.9, y - l * .6, z + .2, .14], [s * 2.65, y - l, z + .7, .02]], { m: 'trim', n: 7 })
  } }, { at: [0, 3.6, .2], swing: .5 })
} }

// ---------------------------------------------------------------- Baneling: a squat belly stuffed with glowing purple balls that bulge out between ribs of bone, a grinning face low in front and four claws to stand on
models['sc2.zerg.baneling'] = { paint: { ...ZERG, main: '#7d5d3e', panel: '#dc5fe6', glow: '#ffc4ff', glass: '#d98be4' }, build(stage) {
  const rig = grown(stage, 0.86)
  const f = walk(rig, null, { make: leg({ thick: 1.2, knee: 0, shin: 'main', band: 'panel' }), rams: false, stride: 1.8, lift: .4, bob: .12, legs: pairs([[1.3, 2.3], [-1.5, -2.5]], { x: [1.3, 2.95], y: 1.7, a: 1.5, b: .95, h: 1.4, w: 1.15 }) })
  rig.add('body', f, k => {
    const S = form([[0, 2.4, -3.3, .3, .3, .3], [0, 2.7, -2.6, 1.7, 1.75, 1.1], [0, 2.8, -1.5, 2.1, 2.3, 1.4], [0, 2.65, 0, 2.0, 2.05, 1.45], [0, 2.25, 1.3, 1.6, 1.5, 1.2], [0, 1.9, 2.3, 1.05, .95, .85], [0, 1.7, 3.0, .6, .5, .5]]); hide(k, S, { m: 'main', n: 20, a: 1.2 })
    cover(k, S, { u: [1.2, 5.6], v: [PI - 1.15, PI + 1.15], h: .1, m: 'frame', na: 8, nb: 7 })
    // what is behind: one huge soft sac
    k.at(0, 2.95, -2.35, () => ball(k, 1.95, { m: 'glass', n: 20, rings: 12 }))
    // the balls: two rows of three that get smaller to the front, each in a hole with a rim of bone
    for (const [u, v, r] of [[2.05, .98, 1.12], [3.25, .92, .88], [4.35, .84, .64]]) for (const s of [1, -1]) on(k, S, u, v * s, -r * .42, () => { k.one(() => { ball(k, r, { m: 'panel', n: 18, rings: 12 }); k.at(r * .3, r * .9, r * .05, () => ball(k, r * .2, { m: 'glow', n: 10, rings: 6 }), [0, 0, 0], [1, .5, 1]) }); k.lathe([[r * .86, r * .28], [r * 1.02, r * .6], [r * 1.22, r * .62], [r * 1.36, r * .2]], { n: 18, m: 'main', hi: [1] }) })
    // sharp ribs between them that meet in a ridge with a horn on each
    const rib = (u, h) => { blade(k, seq(9, (i, t) => { const v = -1.75 + t * 3.5; return [...S(u, v, .04), .26 + .16 * Math.sin(t * PI), .3 + h * Math.sin(t * PI) ** 4] }), { m: 'main', cut: CUTS.roof, ref: [0, 0, 1], seg: 3 }) }
    rib(1.42, .2); rib(2.68, .2); rib(3.82, .16)
    for (const [u, l, r] of [[1.42, 1.5, .44], [2.68, 1.4, .42], [3.82, 1.05, .34]]) on(k, S, u, 0, .1, () => thorn(k, l, r, l * .35, { from: .4 }))
    // the shield over its brow, the grin below it and the tusks
    const B = form([[0, 3.05, 2.0, 1.05, .3, .5], [0, 2.62, 2.8, 1.05, .3, .4], [0, 2.2, 3.55, .6, .22, .26], [0, 2.02, 3.95, .14, .08, .1]]); hide(k, B, { m: 'main', n: 12 })
    const F = form([[0, 1.45, 2.0, .95, .7, .6], [0, 1.4, 3.0, .86, .62, .6], [0, 1.4, 3.5, .6, .44, .44]]); hide(k, F, { m: 'panel', n: 12 }); k.at(0, 1.42, 3.46, () => k.box(1.12, .62, .22, { m: 'ink', b: .12 }))
    k.one(() => { for (let i = -2; i <= 2; i++) for (const y of [1.58, 1.24]) k.at(i * .23, y, 3.6 - Math.abs(i) * .05, () => k.box(.19, .28, .14, { m: 'accent', b: .04 })) })
    for (const s of [1, -1]) { k.at(s * .5, 2.0, 3.55, () => ball(k, .15, { m: 'glow', n: 10, rings: 6 })); horn(k, [[s * .8, 1.2, 2.8, .3], [s * 1.15, .85, 3.4, .26], [s * .85, 1.35, 4.2, .02]], { from: .3 }) }
  })
  armed(rig, f, [[0, 1.5, 4]])
} }

// ---------------------------------------------------------------- Roach: a dark grey beetle with a hood of shell over a wide mouth, a small glowing face deep inside it, short horns on its back and two broad sickle arms held high
models['sc2.zerg.roach'] = { paint: { ...ZERG, main: '#626a66', frame: '#4a3d4d', metal: '#3b403f', panel: '#b838c4', trim: '#b9b8a4', glow: '#ff7dff' }, build(stage) {
  const rig = grown(stage, 0.9)
  const f = walk(rig, null, { make: leg({ thick: 1.1, knee: 1.15, band: 'metal', shin: 'main' }), rams: false, stride: 2.8, lift: .7, bob: .14, legs: pairs([[1.7, 3.3, -.2], [-.2, -.2, .5], [-2.0, -3.3, .1]], { x: [1.75, 3.9], y: 2.3, a: 2.0, b: 1.9, h: .95, w: 1.05 }) })
  rig.add('body', f, k => {
    const S = form([[0, 2.3, -4.2, .3, .3, .3], [0, 2.7, -3.3, 1.4, 1.1, 1.0], [0, 3.1, -1.8, 2.05, 1.7, 1.4], [0, 3.2, -.1, 2.15, 1.85, 1.5], [0, 3.1, 1.4, 1.9, 1.65, 1.5], [0, 2.7, 2.5, 1.5, 1.35, 1.3]]); hide(k, S, { m: 'frame', n: 18 })
    for (const s of [1, -1]) cover(k, S, { u: [1.1, 4.4], v: s > 0 ? [1.55, 2.0] : [-2.0, -1.55], h: .1, m: 'panel', nb: 3, na: 8, bulge: .05 })
    bands(k, S, [4.1, 3.1, 2.1, 1.0, .35], { w: 1.52, h: .24, tip: .26, nb: 9 })
    // the hood: an arch of shell over the mouth, with a lip, and dark and purple inside
    const arch = (R, H, y, z, w, d, m) => blade(k, seq(9, (i, t) => { const a = -2.0 + t * 4.0; return [Math.sin(a) * R, y + Math.cos(a) * H, z + .55 * Math.cos(a), w * (1 + .3 * Math.cos(a)), d] }), { m, cut: CUTS.lens, ref: [0, 0, 1], seg: 3 })
    arch(1.75, 1.75, 2.6, 2.7, .85, .34, 'main'); arch(1.42, 1.4, 2.5, 3.05, .3, .16, 'panel')
    k.at(0, 2.55, 2.75, () => k.lathe([[1.5, -.3], [1.42, .1], [0, .12]], { axis: 'z', n: 18, m: 'rubber' }))
    blade(k, [[0, 4.25, 3.0, .9, .22], [0, 3.95, 4.0, .75, .22], [0, 3.55, 4.75, .3, .14], [0, 3.3, 5.05, .04, .04]], { m: 'main', cut: CUTS.lens })
    // the face in it: a skull with two lit eyes and a purple tongue
    const F = form([[0, 2.5, 2.7, .62, .66, .7], [0, 2.4, 3.5, .66, .66, .7], [0, 2.2, 4.0, .4, .44, .5]]); hide(k, F, { m: 'metal', n: 12 })
    for (const s of [1, -1]) { k.at(s * .27, 2.58, 3.98, () => ball(k, .2, { m: 'glow', n: 10, rings: 7 })); teeth(k, [s * .4, 2.0, 3.9], [s * .1, 1.96, 4.12], 2, .26); taper(k, [[s * 1.35, 1.5, 2.9, .3], [s * 1.5, 1.0, 3.7, .24], [s * 1.0, 1.15, 4.5, .02]], { m: 'trim' }) }
    blade(k, [[0, 1.75, 3.2, .5, .16], [0, 1.4, 3.9, .45, .14], [0, 1.1, 4.4, .25, .08]], { m: 'panel', cut: CUTS.bar })
    for (const [u, v, l, r] of [[4.2, 0, 1.0, .34], [3.6, .55, 1.15, .36], [3.6, -.55, 1.15, .36], [2.7, 0, 1.5, .42], [2.6, .85, 1.1, .36], [2.6, -.85, 1.1, .36], [1.5, .4, 1.15, .36], [1.5, -.4, 1.15, .36]]) on(k, S, u, v, .2, () => thorn(k, l, r, l * .3, { from: .3 }))
  })
  armed(rig, f, [[0, 2.2, 4.9]], k => { for (const s of [1, -1]) {
    taper(k, [[s * 1.6, 3.7, -.2, .46], [s * 2.5, 4.9, -.7, .36], [s * 2.9, 6.0, -.6, .32]], { m: 'main' })
    // the sickle: a broad hooked blade that points forward, bone at its edge and purple on its flat
    const A = blade(k, [[s * 2.85, 5.8, -1.3, .16, .5], [s * 3.1, 6.7, -.4, .3, 1.0, .7], [s * 3.4, 6.95, 1.1, .3, 1.0, .85], [s * 3.4, 6.3, 2.6, .22, .75, .7], [s * 3.1, 5.0, 3.7, .03, .05]], { m: 'main', cut: CUTS.lens, seg: 5 })
    skin(k, seq(12, (i, t) => { const u = .7 + t * 2.6, q = Math.sin(t * PI) ** .5; return [A(u, s * -.86, .05 + .45 * q), A(u, s * -1.12, .05 + .42 * q), A(u, s * -1.12, .05 - .5 * q), A(u, s * -.86, .05 - .52 * q)] }), { m: 'panel', hi: [] })
    skin(k, seq(12, (i, t) => { const u = .7 + t * 2.6, q = Math.sin(t * PI) ** .5; return [A(u, s * .86, .05 + .45 * q), A(u, s * 1.12, .05 + .42 * q), A(u, s * 1.12, .05 - .5 * q), A(u, s * .86, .05 - .52 * q)] }), { m: 'panel', hi: [] })
    horn(k, [[s * 3.4, 6.25, 2.6, .24, .72], [s * 3.3, 5.6, 3.4, .16, .42], [s * 3.1, 4.7, 3.8, .02]], { from: 0 })
  } }, { at: [0, 3.7, -.2], swing: .3 })
} }

// ---------------------------------------------------------------- Ravager: a roach grown into a living mortar. A crown of tall curved spines stands around a ball of fire on its back, and it walks on four legs with knees like spear heads
const spear = {
  hip: k => ball(k, .55, { m: 'frame', n: 10, rings: 7 }),
  thigh: (k, a) => hide(k, limb([[-.2, 0, .34, .36, .36], [a * .4, 0, .36, .4, .4], [a * .55, 0, .28, .3, .3], [a * .75, 0, .4, .44, .44], [a + .1, 0, .3, .3, .3]]), { m: 'panel', n: 10, seg: 2 }),
  // the shin: a long shell that rises to a point far over the knee, a hot crack, a purple cuff, then the claw
  shin(k, b) {
    const S = limb([[-2.5, -.1, .03, .03, .03], [-1.5, .06, .4, .42, .3], [-.3, .16, .66, .66, .5], [b * .42, .1, .56, .56, .5]]); hide(k, S, { m: 'main', n: 10 }); cover(k, S, { u: [.5, 2.9], v: [-.5, .5], h: .1, m: 'metal', fold: .14, nb: 3 })
    hide(k, limb([[b * .4, .08, .5, .5, .44], [b * .5, .06, .5, .5, .44]]), { m: 'glow', n: 10, seg: 1 }); hide(k, limb([[b * .48, .06, .56, .58, .5], [b * .62, .04, .5, .5, .44]]), { m: 'main', n: 10, seg: 1 }); hide(k, limb([[b * .6, .04, .42, .44, .4], [b * .8, .02, .56, .58, .52], [b + .05, 0, .42, .44, .4]]), { m: 'panel', n: 10, seg: 2 })
  },
  foot: (k, h) => taper(k, [[0, .1, 0, .34], [0, -h * .4, .05, .4], [0, -h, .12, .03]], { m: 'metal', n: 9 }),
}
models['sc2.zerg.ravager'] = { paint: { ...ZERG, main: '#6a6f6c', frame: '#4b3850', metal: '#454a49', panel: '#a63cc4', trim: '#8f928a', glow: '#ffe07a', accent: '#ff962e', glass: '#ffb050' }, build(stage) {
  const rig = grown(stage, 0.68)
  const f = walk(rig, null, { make: spear, rams: false, stride: 3, lift: .8, bob: .16, legs: pairs([[1.4, 3.3], [-1.6, -3.5]], { x: [1.7, 4.2], y: 3.0, a: 2.7, b: 2.5, h: 1.1, w: 1.1 }) })
  rig.add('body', f, k => {
    // the body stands steep: a tub of shell that opens to the sky
    const S = form([[0, 6.3, -2.0, 1.9, 1.5, 1.9], [0, 5.4, -1.3, 2.2, 1.7, 2.0], [0, 4.2, -.4, 2.1, 1.75, 1.8], [0, 3.3, .8, 1.8, 1.6, 1.5], [0, 2.7, 2.0, 1.4, 1.3, 1.2]]); hide(k, S, { m: 'main', n: 18 })
    cover(k, S, { u: [1.4, 3.8], v: [PI - 1.2, PI + 1.2], h: .1, m: 'panel', nb: 6 }); for (const s of [1, -1]) cover(k, S, { u: [1.0, 3.9], v: s > 0 ? [1.35, 1.95] : [-1.95, -1.35], h: .12, m: 'panel', nb: 3, na: 7 })
    bands(k, S, [3.7, 2.9, 2.1, 1.2], { w: .62, h: .22, tip: .22, nb: 5, fold: .22, m: 'metal', rim: null })
    // the mouth of the mortar with the fire in it
    k.at(0, 6.7, -1.9, () => { k.lathe([[2.15, -.7], [2.3, -.2], [2.1, .2], [1.7, .1], [1.5, -.5]], { n: 20, m: 'main', hi: [1] }); k.lathe([[1.72, -.1], [0, -.1]], { n: 18, m: 'rubber' }); k.at(0, .7, .1, () => { k.one(() => { k.at(0, .15, .3, () => ball(k, 1.5, { m: 'glow', n: 18, rings: 12 })) }); k.one(() => { for (const [x, z, l, r] of [[0, -.7, 3.4, .8], [.9, -.5, 2.6, .55], [-.9, -.5, 2.7, .55], [1.2, .2, 1.8, .4], [-1.2, .2, 1.9, .4]]) taper(k, [[x, .3, z, r], [x * 1.2 + .1, l * .6, z * 1.1, r * .7], [x * 1.1 - .1, l, z, .02]], { m: 'accent', n: 8 }) }); k.at(0, .2, -.75, () => ball(k, 1.45, { m: 'accent', n: 18, rings: 12 })) }) }, [.45, 0, 0])
    // the crown: tall at the back, short in front, each spine purple on its inner side
    for (const [a, l, w] of [[PI, 5.2, .62], [PI * .74, 5.0, .6], [-PI * .74, 5.0, .6], [PI * .48, 4.3, .56], [-PI * .48, 4.3, .56], [PI * .26, 2.7, .48], [-PI * .26, 2.7, .48]]) k.at(0, 6.4, -1.8, () => k.at(0, 0, 0, () => {
      const B = blade(k, [[0, -1.0, 1.9, w, .34], [0, .3, 2.5, w * 1.1, .36], [0, l * .45, 2.75, w * .85, .28], [0, l * .8, 2.2, w * .42, .18], [0, l, 1.55, .03, .03]], { m: 'main', cut: CUTS.lens }); inlay(k, B, { u: [1.0, 3.5], w: .55, m: 'panel', h: .05, low: false }); inlay(k, B, { u: [1.0, 3.5], w: .55, m: 'panel', h: .05, low: true })
    }, [0, a, 0]), [.3, 0, 0])
    for (const s of [1, -1]) for (const [u, v, l, r] of [[.6, 1.15, 2.3, .5], [1.5, 1.2, 1.9, .46], [2.5, 1.1, 1.3, .38]]) on(k, S, u, s * v, 0, () => thorn(k, l, r, l * .45, { from: .5 }))
    // the hood and the small face under it
    k.at(0, .1, .5, () => {
      blade(k, seq(9, (i, t) => { const a = -1.9 + t * 3.8; return [Math.sin(a) * 1.7, 2.7 + Math.cos(a) * 1.55, 2.3 + .6 * Math.cos(a), .72 * (1 + .4 * Math.cos(a)), .32] }), { m: 'main', cut: CUTS.lens, ref: [0, 0, 1], seg: 3 })
      blade(k, seq(9, (i, t) => { const a = -1.8 + t * 3.6; return [Math.sin(a) * 1.36, 2.6 + Math.cos(a) * 1.22, 2.65 + .55 * Math.cos(a), .34, .16] }), { m: 'panel', cut: CUTS.lens, ref: [0, 0, 1], seg: 3 })
      k.at(0, 2.5, 2.3, () => k.lathe([[1.5, -.3], [1.4, .1], [0, .12]], { axis: 'z', n: 16, m: 'rubber' })); k.at(0, 4.35, 2.7, () => thorn(k, 1.5, .5, -.4), [.35, 0, 0])
      const F = form([[0, 2.3, 2.2, .8, .8, .8], [0, 2.2, 3.0, 1.1, 1.0, .96], [0, 2.05, 3.7, .84, .8, .76]]); hide(k, F, { m: 'frame', n: 12 }); for (const s of [1, -1]) { k.at(s * .62, 2.85, 3.5, () => ball(k, .22, { m: 'glow', n: 10, rings: 6 })); cover(k, F, { u: [1.95, .8], v: s > 0 ? [.5, 1.3] : [-1.3, -.5], h: .14, m: 'main', nb: 3, na: 3 }) } k.at(0, 2.05, 3.58, () => k.box(1.12, .96, .4, { m: 'ink', b: .2 })); k.one(() => { for (const [x, y, r] of [[-.28, 2.3, .2], [.08, 2.38, .22], [.36, 2.14, .17], [-.06, 2.02, .2], [.2, 1.8, .17], [-.32, 1.86, .18]]) k.at(x, y, 3.8, () => ball(k, r, { m: 'accent', n: 8, rings: 5 })) })
      for (const s of [1, -1]) horn(k, [[s * .95, 1.9, 3.0, .34], [s * 1.4, 1.3, 3.7, .28], [s * .9, 1.2, 4.7, .02]], { from: .2, tip: 'trim' })
    })
  })
  armed(rig, f, [[0, 8.6, -.8]])
} }

// ---------------------------------------------------------------- Hydralisk: a snake that stands upright, with a huge swept crest over a grinning face, purple scales down the crest and two arms that end in long scythes
models['sc2.zerg.hydralisk'] = { paint: { ...ZERG, main: '#926d47', glow: '#ffd45c' }, build(stage) {
  const rig = grown(stage, 0.68)
  const f = rig.node(null); rig.tick.push(o => { const go = Math.min(1, o.moving ?? 0), q = Math.sin((o.roll ?? 0) * 1.6); f.position.x = q * .18 * go; f.rotation.y = -q * .08 * go; f.scale.y = 1 + Math.sin((o.t ?? 0) * 1.5) * .006 + go * .02 * (1 + q) })
  rig.add('body', f, k => {
    const S = form([[2.3, 1.5, -5.2, .03, .03, .03], [1.9, .72, -4.4, .34, .34, .34], [.9, .62, -3.5, .6, .6, .6], [-.35, .82, -2.5, .85, .85, .8], [-.4, .98, -1.1, 1.05, 1.0, .96], [0, 1.6, .15, 1.1, 1.05, 1.0], [0, 3.0, .55, 1.0, .9, 1.0], [0, 4.5, .15, 1.15, .95, 1.1], [0, 5.9, -.35, 1.3, 1.0, 1.15], [0, 6.9, -.1, .85, .8, .8], [0, 7.4, .8, .6, .6, .6]]); hide(k, S, { m: 'frame', n: 16 })
    // broad scales down the belly, purple flesh at the sides, thorns along the tail
    for (let i = 0; i < 9; i++) { const u = 8.6 - i * .55; cover(k, S, { u: [u, u - .6], v: [PI - 1.0, PI + 1.0], h: .16, m: 'main', tip: .14, nb: 6, na: 3 }) }
    for (const s of [1, -1]) cover(k, S, { u: [2.4, 8.6], v: s > 0 ? [.95, 1.7] : [-1.7, -.95], h: .1, m: 'panel', nb: 3, na: 14, bulge: .06 })
    bands(k, S, [8.9, 8.1, 7.3, 6.5, 5.7, 4.9, 4.1, 3.3, 2.5, 1.7], { w: .85, h: .16, tip: .2, nb: 5 })
    for (const [u, l] of [[1.3, .7], [2.1, .9], [2.9, 1.05], [3.7, 1.1], [4.5, 1.0]]) for (const v of [.75, -.75]) on(k, S, u, v, 0, () => thorn(k, l, .24, l * .5))
    // the head: a skull with a wide jaw full of teeth
    const H = form([[0, 7.4, .3, .7, .7, .7], [0, 7.35, 1.4, .82, .66, .6], [0, 7.1, 2.4, .6, .5, .44], [0, 6.88, 2.95, .32, .28, .26], [0, 6.84, 3.2, .06, .06, .06]]); hide(k, H, { m: 'main', n: 14 }); const J = form([[0, 6.8, .9, .62, .28, .34], [0, 6.35, 1.7, .6, .2, .3], [0, 6.25, 2.6, .36, .14, .22], [0, 6.3, 2.9, .16, .08, .1]]); hide(k, J, { m: 'main', n: 12 })
    k.at(0, 6.68, 1.6, () => k.box(.96, .5, 1.6, { m: 'ink', b: .1 }), [.12, 0, 0])
    for (const s of [1, -1]) { teeth(k, [s * .62, 6.9, 1.5], [s * .16, 6.72, 2.85], 6, .36); teeth(k, [s * .5, 6.46, 1.6], [s * .14, 6.42, 2.75], 5, .3, [0, 1, 0]); k.at(s * .64, 7.22, 2.05, () => ball(k, .2, { m: 'glow', n: 12, rings: 8 }), [0, 0, 0], [.8, .8, 1.2]); horn(k, [[s * .7, 6.6, 1.2, .24], [s * 1.15, 6.2, 1.9, .2], [s * .8, 6.1, 2.9, .02]], { from: .4 }) }
    // the crest: broad, high and folded along its middle, with two points behind and wings at its lower edge
    const C = form([[0, 11.0, -2.9, .12, .1, .1], [0, 10.55, -1.9, 1.25, .5, .5], [0, 9.6, -.7, 1.6, .72, .7], [0, 8.6, .7, 1.25, .62, .6], [0, 7.8, 1.9, .78, .36, .4], [0, 7.3, 2.6, .3, .14, .2]]); hide(k, C, { m: 'main', n: 16, seg: 4 })
    for (let i = 0; i < 4; i++) cover(k, C, { u: [4.0 - i * .82, 3.1 - i * .82], v: [-.62, .62], h: .2, m: 'panel', tip: .16, nb: 6, fold: .14 })
    for (const s of [1, -1]) {
      cover(k, C, { u: [4.5, .7], v: s > 0 ? [.75, 1.35] : [-1.35, -.75], h: .2, m: 'main', bulge: .1, nb: 3, na: 9 })
      blade(k, [[s * .5, 7.6, 1.5, .3, .22], [s * 1.35, 8.1, .3, .75, .26], [s * 1.8, 8.75, -1.2, .7, .24], [s * 2.1, 9.7, -2.7, .36, .18], [s * 2.0, 10.5, -3.6, .03, .03]], { m: 'main', cut: CUTS.lens, up: [-s * .8, .6, .2] })
      horn(k, [[s * .5, 10.5, -1.7, .4], [s * .75, 11.5, -2.5, .3], [s * .7, 12.4, -2.8, .02]], { from: .5 })
      taper(k, [[s * 1.0, 6.3, -.9, .5], [s * 1.6, 6.9, -1.0, .44], [s * 1.9, 6.4, -.6, .3]], { m: 'main' })
    }
  })
  armed(rig, f, [[2.4, .9, 4.9], [-2.4, .9, 4.9]], k => { for (const s of [1, -1]) {
    taper(k, [[s * 1.1, 6.1, -.4, .5], [s * 2.1, 5.7, -.6, .44], [s * 2.7, 4.7, -.2, .36], [s * 2.75, 4.35, .3, .32]], { m: 'panel' }); k.at(s * 2.75, 4.3, .3, () => ball(k, .48, { m: 'main', n: 10, rings: 7 }))
    blade(k, [[s * 2.75, 4.2, .1, .34, .38], [s * 2.85, 4.75, 1.2, .42, .5], [s * 2.8, 4.85, 2.5, .42, .52], [s * 2.7, 4.35, 3.5, .34, .5]], { m: 'main', cut: CUTS.round })
    horn(k, [[s * 2.7, 4.5, 3.3, .36, .5], [s * 2.7, 3.4, 4.2, .28, .46], [s * 2.6, 2.1, 4.7, .2, .32], [s * 2.4, .7, 4.8, .02]], { from: 0 })
    for (const [z, l] of [[1.5, 1.5], [2.3, 1.9], [3.0, 2.1]]) taper(k, [[s * 2.78, 4.6, z, .24], [s * 2.65, 4.4 - l * .5, z + .15, .17], [s * 2.45, 4.4 - l, z + .55, .02]], { m: 'trim', n: 7 })
  } }, { at: [0, 6, -.4], swing: -.35 })
} }

// ---------------------------------------------------------------- Lurker: a long low crawler under a humped shell bristling with spines that fan out behind it, a skull face hung low between two great tusks, on six legs like daggers
models['sc2.zerg.lurker'] = { paint: { ...ZERG, main: '#7c5833', glow: '#ffa32e' }, build(stage) {
  const rig = grown(stage, 0.74)
  const f = walk(rig, null, { make: leg({ thick: 1.05, knee: .9, plate: 'main', band: null, shin: 'main' }), rams: false, stride: 3.2, lift: .9, bob: .14, legs: pairs([[1.6, 3.4, 0], [-1.0, -1.0, .5], [-3.2, -5.0, .2]], { x: [1.4, 4.3], y: 2.9, a: 2.6, b: 1.5, h: 2.3, w: 1.15 }) })
  rig.add('body', f, k => {
    const S = form([[0, 1.7, -7.4, .05, .05, .05], [0, 2.1, -6.4, .6, .55, .5], [0, 2.5, -5.0, 1.0, .9, .8], [0, 2.8, -3.4, 1.35, 1.2, 1.1], [0, 3.1, -1.4, 1.7, 1.5, 1.4], [0, 3.4, .6, 1.8, 1.8, 1.6], [0, 3.2, 2.4, 1.3, 1.4, 1.3], [0, 2.7, 3.7, .8, .85, .8]]); hide(k, S, { m: 'frame', n: 18 })
    for (const s of [1, -1]) cover(k, S, { u: [2.2, 6.9], v: s > 0 ? [1.05, 2.1] : [-2.1, -1.05], h: .1, m: 'panel', nb: 4, na: 12, bulge: .08 })
    bands(k, S, [4.4, 3.6, 2.8, 2.0, 1.2, .4], { w: 1.1, h: .2, tip: .24, nb: 6 })
    // the humped shell: high over the shoulders, hollow behind, with ribs along it
    const C = form([[0, 6.2, -2.7, 1.6, .5, .3], [0, 6.35, -1.5, 2.15, .9, .5], [0, 6.0, .1, 2.3, 1.15, .8], [0, 5.2, 1.7, 1.95, 1.0, .9], [0, 4.2, 3.0, 1.25, .7, .7], [0, 3.6, 3.8, .5, .3, .4]]); hide(k, C, { m: 'main', n: 18, seg: 4 })
    for (const v of [-.95, -.32, .32, .95]) blade(k, seq(7, (i, t) => [...C(.5 + t * 4.1, v * (1 - .1 * t), .02), .3 - .1 * t, .22]), { m: 'metal', cut: CUTS.roof, ref: [1, 0, 0] })
    k.at(0, 6.2, -2.72, () => k.at(0, 0, 0, () => k.lathe([[1.3, 0], [0, .06]], { axis: 'z', n: 14, m: 'panel' }), [0, PI, 0], [1.1, .3, 1]))
    for (const s of [1, -1]) flap(k, seq(6, (i, t) => [[s * (1.0 + .2 * t), 4.1, 1.2 - t * 3.7], [s * (1.6 + .2 * t), 5.0, 1.2 - t * (3.5 - .1)], [s * (1.75 + .3 * Math.sin(t * PI)), 5.9, 1.2 - t * 3.7]]))
    for (const [u, v, l, r] of [[.35, 0, 2.6, .46], [.4, .62, 2.6, .44], [.4, -.62, 2.6, .44], [.6, 1.2, 2.3, .4], [.6, -1.2, 2.3, .4], [1.5, .35, 1.9, .4], [1.5, -.35, 1.9, .4], [1.7, 1.05, 1.6, .38], [1.7, -1.05, 1.6, .38], [2.6, 0, 1.5, .38], [2.8, .75, 1.35, .36], [2.8, -.75, 1.35, .36], [3.6, .35, 1.1, .32], [3.6, -.35, 1.1, .32]]) on(k, C, u, v, 0, () => thorn(k, l, r, l * (u < 1 ? .95 : .5), { from: .3 }))
    // the skull: low, long and lit from inside
    const H = form([[0, 3.2, 3.2, .75, .75, .75], [0, 2.75, 4.3, .8, .66, .6], [0, 2.1, 5.3, .58, .5, .4], [0, 1.7, 5.9, .3, .26, .22]]); hide(k, H, { m: 'main', n: 14 }); const J = form([[0, 2.2, 3.9, .55, .28, .34], [0, 1.45, 4.7, .52, .2, .28], [0, 1.0, 5.5, .28, .12, .18]]); hide(k, J, { m: 'main', n: 12 })
    for (const s of [1, -1]) {
      teeth(k, [s * .55, 2.0, 4.6], [s * .15, 1.55, 5.8], 6, .36, [0, -1, .1]); teeth(k, [s * .44, 1.62, 4.6], [s * .12, 1.12, 5.4], 5, .3, [0, 1, .1])
      for (const [y, z, r] of [[2.98, 4.35, .24], [2.62, 4.95, .19]]) k.at(s * (z > 4.5 ? .58 : .7), y, z, () => eye(k, r, null)); cover(k, H, { u: [.5, 2.6], v: s > 0 ? [.35, .8] : [-.8, -.35], h: .14, m: 'panel', nb: 2, na: 6 })
      // the tusks: two great curved horns that point forward
      horn(k, [[s * .7, 3.0, 3.3, .46], [s * 1.9, 2.6, 4.2, .44], [s * 2.1, 2.9, 5.7, .3], [s * 1.5, 3.8, 7.0, .02]], { from: .3, seg: 4 })
    }
  })
  armed(rig, f, [[0, 1.8, 6.2]])
} }

// ---------------------------------------------------------------- Queen: half woman, half spider. An upright torso with a tall crest of tiered shell, a long belly behind her with rows of green eggs, six legs with purple skin between them and two endless arms that hang down like scythes
models['sc2.zerg.queen'] = { paint: { ...ZERG, main: '#a3764a', frame: '#66496a', panel: '#b93cc8', glow: '#9dff4d', glass: '#c651d2' }, build(stage) {
  const rig = grown(stage, .72)
  const f = walk(rig, null, { make: leg({ thick: 1.0, knee: .8, band: null }), rams: false, stride: 3, lift: .7, bob: .1, legs: pairs([[1.4, 3.9, -.3], [-1.6, -1.3, .5], [-4.0, -5.8, 0]], { x: [1.2, 4.3], y: 3.0, a: 2.7, b: 1.9, h: 1.5, w: 1.1 }) })
  rig.add('body', f, k => {
    const S = form([[0, 4.0, -8.2, .2, .2, .2], [0, 4.1, -7.2, 1.0, .9, .9], [0, 3.95, -5.6, 1.6, 1.45, 1.4], [0, 3.6, -3.6, 1.65, 1.4, 1.35], [0, 3.3, -1.6, 1.4, 1.2, 1.15], [0, 3.1, .4, 1.3, 1.1, 1.0], [0, 3.0, 1.9, .9, .85, .8], [0, 2.9, 2.7, .3, .3, .3]]); hide(k, S, { m: 'frame', n: 18 })
    // the eggs: rows of green sacs down both sides, a ridge of shell with thorns between them
    for (const s of [1, -1]) for (const [u, v, r] of [[1.35, .95, .56], [2.0, 1.0, .66], [2.65, 1.0, .66], [3.3, .98, .6], [3.95, .95, .52], [1.65, 1.62, .48], [2.35, 1.68, .54], [3.0, 1.66, .5], [3.6, 1.62, .44]]) sac(k, S, u, v * s, r, { h: .62, ring: 'metal', long: 1.12 })
    bands(k, S, [6.2, 5.4, 4.6, 3.8, 3.0, 2.2, 1.4, .7], { w: i => (i < 2 ? 1.2 : .5), h: .2, tip: .22, nb: 5 })
    for (const [u, l] of [[.9, 1.7], [1.7, 1.6], [2.5, 1.3], [3.3, 1.1]]) for (const v of [.3, -.3]) on(k, S, u, v, .1, () => thorn(k, l, .26, l * .4))
    for (const s of [1, -1]) {
      horn(k, [[s * .6, 4.1, -7.2, .34], [s * 1.5, 4.4, -8.6, .26], [s * 1.9, 5.2, -9.8, .02]], { from: .4 })
      // purple skin that hangs from the belly between the legs
      for (const [z0, z1, x0] of [[3.4, -1.0, 1.0], [-1.4, -5.6, 1.2]]) flap(k, seq(9, (i, t) => { const e = Math.sin(t * PI), z = q => z0 * q * (1 - t) + z1 * (.75 + .25 * q) * t; return [[s * x0, 3.1, z(.5)], [s * (2.5 - .2 * e), 3.3 - .5 * e, z(.8)], [s * (3.9 - .7 * e), 3.0 - 1.0 * e, z(1)], [s * (4.2 - .9 * e), 1.9 - .9 * e, z(1.05)]] }))
    }
    // the torso: a thin waist, ribs of shell in front, sharp shoulders
    const T = form([[0, 3.0, 1.2, .9, .9, .9], [0, 4.1, 1.7, .62, .55, .6], [0, 5.2, 1.75, .8, .6, .72], [0, 6.2, 1.5, 1.05, .7, .8], [0, 6.8, 1.5, .5, .45, .45], [0, 7.4, 1.8, .36, .36, .36]]); hide(k, T, { m: 'frame', n: 14 })
    for (let i = 0; i < 5; i++) cover(k, T, { u: [3.5 - i * .6, 2.9 - i * .6], v: [PI - 1.0, PI + 1.0], h: .13, m: 'main', tip: .12, na: 3, nb: 5, fold: .1 })
    for (const s of [1, -1]) {
      horn(k, [[s * .8, 6.3, 1.4, .42], [s * 1.5, 6.8, 1.0, .32], [s * 2.1, 7.6, .4, .02]], { from: .5 })
      // the thin arms she folds before her
      taper(k, [[s * .95, 6.1, 1.6, .26], [s * 1.75, 5.2, 1.7, .22], [s * 1.8, 4.7, 1.9, .2]], { m: 'frame' }); taper(k, [[s * 1.8, 4.7, 1.8, .24], [s * 1.45, 4.8, 3.1, .24], [s * 1.2, 5.1, 3.9, .17]], { m: 'main' }); for (const q of [-.2, .2]) taper(k, [[s * 1.2 + q, 5.1, 3.8, .12], [s * 1.1 + q * 1.8, 5.1, 4.4, .1], [s * 1.0 + q, 4.7, 4.8, .015]], { m: 'trim', n: 6 })
    }
    // the head: a narrow face with green eyes under a crest of four tiers, and two fins that sweep back from her cheeks
    const H = form([[0, 7.7, 1.2, .62, .66, .6], [0, 7.7, 2.1, .66, .6, .6], [0, 7.3, 2.8, .46, .44, .46], [0, 6.75, 3.2, .2, .2, .2]]); hide(k, H, { m: 'main', n: 12 })
    for (const s of [1, -1]) {
      k.at(s * .34, 7.52, 2.82, () => ball(k, .15, { m: 'glow', n: 10, rings: 6 })); taper(k, [[s * .3, 6.95, 2.8, .13], [s * .4, 6.4, 3.1, .1], [s * .22, 5.95, 3.3, .015]], { m: 'trim', n: 6 })
      const B = blade(k, [[s * .5, 7.6, 1.9, .16, .16], [s * 1.2, 7.8, 1.0, .5, .16], [s * 1.8, 8.1, -.2, .46, .14], [s * 2.2, 8.6, -1.6, .03, .03]], { m: 'main', cut: CUTS.lens, up: [-s * .6, .8, 0] }); inlay(k, B, { u: [.8, 2.3], w: .4, m: 'frame', h: .04 })
    }
    const C = form([[0, 12.5, -4.0, .06, .06, .06], [0, 11.6, -2.9, .62, .36, .36], [0, 10.4, -1.5, 1.22, .6, .62], [0, 9.1, 0, 1.24, .6, .7], [0, 8.15, 1.5, .78, .4, .5], [0, 7.75, 2.6, .28, .16, .2]]); hide(k, C, { m: 'frame', n: 14 })
    for (let i = 0; i < 5; i++) { const u = 4.6 - i * .84; cover(k, C, { u: [u, q => (i < 4 ? u - .72 - .28 * Math.abs(q * 2 - 1) : .02)], v: [-1.7, 1.7], h: .2, m: 'main', tip: i < 4 ? .34 : 0, nb: 8, na: 4, fold: .14 }); if (i) for (const v of i % 2 ? [-.75, .75] : [-1.0, 0, 1.0]) on(k, C, u - .3, v, .16, () => thorn(k, .95 + (v ? 0 : .3), .22, .3)) }
  })
  // the two long arms: up from her back, out over her head, and down to a point
  armed(rig, f, [[5.9, 3.4, 2.1], [-5.9, 3.4, 2.1]], k => { for (const s of [1, -1]) {
    taper(k, [[s * .7, 6.0, 1.0, .42], [s * 1.9, 7.0, -.6, .38], [s * 2.9, 8.2, -1.6, .34]], { m: 'frame' })
    horn(k, [[s * 2.9, 8.0, -1.6, .4], [s * 3.4, 9.8, -1.9, .46], [s * 3.7, 11.6, -1.7, .36], [s * 3.8, 12.4, -1.5, .3]], { from: 1 }); k.at(s * 3.8, 12.4, -1.5, () => { ball(k, .46, { m: 'frame', n: 10, rings: 7 }); k.at(0, .1, 0, () => thorn(k, 1.1, .3, .3)) })
    horn(k, [[s * 3.8, 12.4, -1.5, .34], [s * 5.2, 11.8, -.9, .46], [s * 6.6, 10.4, -.1, .32]], { from: 1 }); k.at(s * 6.6, 10.4, -.1, () => ball(k, .44, { m: 'frame', n: 10, rings: 7 })); horn(k, [[s * 6.6, 10.5, -.2, .3], [s * 7.3, 10.9, -.2, .2], [s * 7.8, 11.5, -.4, .02]], { from: .4 })
    horn(k, [[s * 6.6, 10.4, -.1, .36], [s * 7.1, 8.8, .5, .5], [s * 7.1, 7.0, 1.1, .44], [s * 6.7, 5.2, 1.7, .28], [s * 5.9, 3.4, 2.1, .02]], { from: .5 })
  } }, { at: [0, 6, .6], swing: .3 })
} }

// ---------------------------------------------------------------- Infestor: a fat slug under five steep rows of thorny shell plates, like a pine cone on its side, with glowing pores between them, a huge pink sac at its rear and two tall claws in front
models['sc2.zerg.infestor'] = { paint: { ...ZERG, main: '#6f573e', frame: '#6b4560', panel: '#ea62df', glow: '#ffa6f8', glass: '#e677dc' }, build(stage) {
  const rig = grown(stage, .74), g = rig.node(null); rig.tick.push(o => { const go = Math.min(1, o.moving ?? 0), q = Math.sin((o.roll ?? 0) * 1.8) * .03 * go + Math.sin((o.t ?? 0) * 1.4) * .006; g.scale.set(1 - q * .5, 1 + q * .5, 1 + q) })
  rig.add('body', g, k => {
    const S = form([[0, 3.4, -4.6, 1.6, 1.4, 1.6], [0, 4.0, -3.2, 2.6, 2.7, 2.6], [0, 3.8, -1.4, 2.8, 3.0, 2.8], [0, 3.1, .6, 2.6, 2.5, 2.6], [0, 2.4, 2.5, 2.1, 1.9, 2.0], [0, 1.8, 4.0, 1.4, 1.3, 1.5], [0, 1.5, 4.9, .5, .5, .6]]); hide(k, S, { m: 'frame', n: 20 })
    // the sac at its rear, in lobes
    k.at(0, 3.6, -4.9, () => { ball(k, 2.9, { m: 'panel', n: 20, rings: 14 }); for (const s of [1, -1]) k.one(() => { k.at(s * 2.9, 1.15, .1, () => ball(k, 1.0, { m: 'glow', n: 14, rings: 9 }), [0, 0, -s * .5], [.9, .55, 1.1]); k.at(s * 2.0, -.15, -.2, () => ball(k, 2.05, { m: 'panel', n: 18, rings: 12 }), [0, 0, 0], [.8, 1.15, 1]) }); k.at(0, .6, -1.9, () => ball(k, 1.5, { m: 'glow', n: 16, rings: 10 }), [0, 0, 0], [.7, 1.2, 1]) })
    for (const a of [-.95, 0, .95]) taper(k, [[Math.sin(a) * 1.6, 6.2, -3.6, .7], [Math.sin(a) * 2.8, 5.9, -5.9, .55], [Math.sin(a) * 3.0, 3.8, -7.5, .36], [Math.sin(a) * 2.5, 2.4, -7.7, .05]], { m: 'frame' })
    // five rows of shell from the brow to the crown: pointed plates that stand off like the scales of a pine cone, and a long thorn at each side
    bands(k, S, [5.5, 4.6, 3.7, 2.8, 1.9, 1.0], { w: 1.5, h: .16, m: 'main', tip: .2, nb: 8 })
    for (const [i, u] of [4.95, 4.1, 3.2, 2.35, 1.5].entries()) {
      const q = 1 + i * .12
      for (const [v, z] of [[0, 1], [.92, .86], [-.92, .86]]) on(k, S, u, v, 0, () => { const B = blade(k, [[0, -.1, .8, 1.15, .2], [0, .55, 0, 1.34, .32], [0, 1.25, -.72, 1.02, .28], [0, 1.95, -1.25, .03, .05]], { m: 'main', cut: CUTS.roof }); for (const c of [-.5, .5]) inlay(k, B, { u: [.3, 2.2], w: [c - .07, c + .07], m: 'metal', h: .06, side: .55 }) }, 0, q * z)
      for (const s of [1, -1]) on(k, S, u - .25, s * 1.55, -.1, () => horn(k, [[0, 0, .35, .66, .4], [0, .75, -.9, .56, .34], [0, 1.15, -2.5 - i * .2, .02]], { from: .62, ref: [1, 0, 0] }))
      if (i < 4) for (const s of [1, -1]) { on(k, S, u - .62, s * 1.38, .1, () => { k.lathe([[.46, -.2], [.42, .8], [.3, .84]], { n: 10, m: 'frame', hi: [1] }); k.lathe([[.33, .8], [0, .84]], { n: 10, m: 'glow' }) }); on(k, S, u - .55, s * 1.95, 0, () => { k.lathe([[.4, -.2], [.36, .5], [.26, .54]], { n: 10, m: 'frame', hi: [1] }); k.lathe([[.28, .5], [0, .54]], { n: 10, m: 'glow' }) }) }
    }
    // the tail over its back: a stalk with three claws
    taper(k, [[0, 6.6, -3.2, .8], [0, 7.7, -4.0, .62], [0, 8.4, -4.4, .55]], { m: 'frame' }); for (const [a, l] of [[0, 2.7], [.75, 2.3], [-.75, 2.3]]) k.at(0, 8.4, -4.4, () => horn(k, [[0, -.1, 0, .46], [0, 1.0, -.7, .44], [0, 1.1, -l, .02]], { from: .35 }), [0, a, 0])
    // its mouth, low in front between feelers
    k.at(0, 1.55, 4.7, () => { k.lathe([[.95, -.5], [.9, .1], [.66, .16], [.6, -.2]], { axis: 'z', n: 14, m: 'panel', hi: [1] }); k.lathe([[.66, -.1], [0, -.05]], { axis: 'z', n: 12, m: 'ink' }); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; taper(k, [[Math.cos(a) * .7, Math.sin(a) * .6, 0, .2], [Math.cos(a) * 1.0, Math.sin(a) * .8 - .1, .8, .15], [Math.cos(a) * .7, Math.sin(a) * .6 - .3, 1.5, .03]], { m: 'frame', n: 6 }) } }, [.15, 0, 0])
  })
  // the claws it pulls itself along with: a tall pair in front and small ones down its sides
  rig.add('drive', g, k => { for (const s of [1, -1]) {
    taper(k, [[s * 1.3, 1.9, 3.4, .6], [s * 2.6, 2.7, 4.2, .56], [s * 3.4, 3.2, 4.6, .6]], { m: 'frame' }); horn(k, [[s * 3.35, 2.9, 4.6, .7], [s * 3.6, 4.6, 4.7, .6], [s * 3.3, 6.2, 4.9, .34], [s * 2.7, 7.3, 5.2, .02]], { from: .35 }); horn(k, [[s * 3.4, 3.3, 4.6, .66], [s * 3.8, 1.9, 5.0, .55], [s * 3.7, .9, 5.3, .32], [s * 3.4, .05, 5.5, .02]], { from: .3 }); horn(k, [[s * 3.5, 3.1, 4.5, .4], [s * 4.4, 3.2, 3.8, .34], [s * 5.2, 2.7, 2.8, .02]], { from: .4 })
    for (const [z, l] of [[2.0, .9], [.4, 1.05], [-1.2, 1.1], [-2.8, 1.0]]) { taper(k, [[s * 2.0, 1.6, z, .36], [s * 2.9 * l, 1.8, z - .1, .28]], { m: 'frame' }); horn(k, [[s * 2.8 * l, 1.9, z - .1, .36], [s * 3.5 * l, 1.3, z - .3, .34], [s * 3.7 * l, .04, z - .6, .02]], { from: .3 }) }
  } })
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Swarm host: a giant mushroom of bone grows from its back, a dome of cells with glowing eggs over purple gills, above a low armoured head and four heavy legs with a bone spike on every knee
const pillar = {
  hip: k => ball(k, .6, { m: 'frame', n: 10, rings: 7 }),
  thigh: (k, a) => hide(k, limb([[-.2, 0, .4, .44, .44], [a * .35, .04, .5, .56, .52], [a * .7, 0, .36, .4, .4], [a + .1, 0, .42, .44, .44]]), { m: 'frame', n: 10 }),
  shin(k, b) {
    k.at(0, 0, 0, () => horn(k, [[0, -.5, 0, .46], [0, .9, .1, .4], [0, 2.4, -.1, .24], [0, 3.6, -.5, .015]], { from: .2, m: 'metal' }))
    const S = limb([[-.35, 0, .4, .44, .4], [b * .2, .16, .74, .8, .6], [b * .55, .14, .86, .9, .66], [b * .85, .02, .56, .6, .5], [b + .1, -.05, .3, .32, .32]]); hide(k, S, { m: 'main', n: 12 }); cover(k, S, { u: [1.1, 2.6], v: [-.42, .42], h: .14, m: 'panel', bulge: .05, nb: 4 }); k.at(0, -b * .55, 1.02, () => horn(k, [[0, .2, -.1, .22], [0, -.05, .45, .16], [0, -.5, .7, .02]], { from: .3 }))
    k.mirror(() => { for (const y of [.35, .6, .82]) horn(k, [[.6, -b * y, 0, .2], [.98, -b * y - .15, 0, .14], [1.2, -b * y - .55, .05, .02]], { from: .3, n: 6 }) })
  },
  foot: (k, h) => { for (const q of [-.5, 0, .5]) k.at(0, 0, 0, () => taper(k, [[0, .15, .02, .3], [0, -h * .2, .5, .26], [0, -h + .02, 1.15, .02]], { m: 'trim', n: 7 }), [0, q, 0]) },
}
models['sc2.zerg.swarm-host'] = { paint: { ...ZERG, main: '#8b653e', frame: '#93569a', panel: '#c54dd4', glow: '#ff9cf2', glass: '#ef9af2' }, build(stage) {
  const rig = grown(stage, .7)
  const f = walk(rig, null, { make: pillar, rams: false, stride: 3.2, lift: .9, bob: .14, legs: pairs([[2.0, 4.2, .3], [-2.0, -3.4, 0]], { x: [1.4, 5.2], y: 2.9, a: 3.7, b: 2.7, h: .8, w: 1.1 }) })
  rig.add('body', f, k => {
    const S = form([[0, 2.2, -5.4, .2, .2, .2], [0, 2.9, -4.2, 1.1, 1.1, 1.0], [0, 3.4, -2.4, 1.7, 1.7, 1.4], [0, 3.5, -.4, 1.75, 1.8, 1.45], [0, 3.4, 1.5, 1.5, 1.6, 1.4], [0, 2.9, 3.1, 1.1, 1.2, 1.1], [0, 2.1, 4.6, .8, .9, .8], [0, 1.4, 5.7, .5, .5, .5]]); hide(k, S, { m: 'frame', n: 18 })
    // the armoured head: tiers of shell with purple streaks, thorns that sweep back, a tiny face at the end
    for (const [i, u] of [6.75, 6.0, 5.2, 4.4].entries()) { cover(k, S, { u: [u, u - .86], v: [-1.5, 1.5], h: .26, m: 'main', tip: .34, nb: 8, na: 4, fold: .16 }); for (const v of [-.5, .5]) cover(k, S, { u: [u - .12, u - .7], v: [v - .13 - i * .02, v + .13 + i * .02], h: .42, m: 'panel', tip: .24, nb: 2, na: 3 }); for (const s of [1, -1]) on(k, S, u - .7, s * 1.45, .2, () => horn(k, [[0, -.1, .3, .34], [0, .7, -.4, .28], [0, 1.0, -1.6 - i * .15, .02]], { from: .45 })) }
    for (const [u, l] of [[5.4, 1.1], [4.6, 1.3], [3.8, 1.5]]) on(k, S, u, 0, .4, () => thorn(k, l, .3, l * .5))
    k.at(0, 1.35, 5.9, () => { ball(k, .52, { m: 'panel', n: 12, rings: 8 }); k.at(0, -.05, .38, () => k.box(.5, .36, .2, { m: 'ink', b: .08 })); for (const s of [1, -1]) { k.at(s * .24, .22, .4, () => ball(k, .13, { m: 'glow', n: 8, rings: 5 })); horn(k, [[s * .5, -.1, -.1, .26], [s * 1.0, -.35, .6, .22], [s * .85, .2, 1.5, .02]], { from: .3 }) } })
    // the mushroom: a stem of gills that opens under the dome
    k.at(0, 4.3, -1.6, () => {
      const ring = (r, y, z) => seq(24, i => { const a = i / 24 * PI * 2, q = r * (1 + .05 * (i % 2 ? 1 : -1)); return [Math.sin(a) * q, y, Math.cos(a) * q * .94 + z] }), R = [[1.45, -.6, .3], [1.4, .4, .1], [2.1, 1.5, -.1], [3.3, 2.6, -.2], [4.4, 3.35, -.2]].map(q => ring(...q))
      skin(k, R, { m: 'frame', hi: [], soft: true }); for (let i = 0; i < 12; i++) k.at(0, 0, 0, () => blade(k, [[0, -.4, 1.7, .12, .12], [0, .5, 1.45, .12, .14], [0, 1.5, 2.1, .16, .18], [0, 2.55, 3.25, .2, .18], [0, 3.2, 4.25, .16, .12]], { m: 'panel', cut: CUTS.lens }), [0, i / 12 * PI * 2, 0])
      // the dome with an edge of bone in eight points
      const edge = (r, w = .09) => seq(32, i => { const a = i / 32 * PI * 2; return [Math.sin(a) * r * (1 + w * Math.cos(a * 8)), Math.cos(a) * r * (1 + w * Math.cos(a * 8)) * .94 - .2] })
      k.loft([{ y: 3.0, p: edge(4.5) }, { y: 3.4, p: edge(4.75) }, { y: 3.75, p: edge(4.5, .06), hi: true }, { y: 4.35, p: edge(3.7, .02) }, { y: 4.85, p: edge(2.6, 0) }, { y: 5.15, p: edge(1.3, 0) }, { y: 5.22, p: edge(.2, 0) }], { m: 'main' })
      const D = r => 5.24 - (r / 4.5) ** 2 * 1.42, cell = (a, r, q, up) => { const y = D(r), t = Math.atan(2 * r / 20.25 * 1.42); k.at(Math.sin(a) * r, y, Math.cos(a) * r * .94 - .2, () => k.at(0, 0, 0, () => { k.lathe([[q * 1.34, -.3], [q * 1.28, .12], [q * 1.04, .14], [q * .96, -.02]], { n: 6, m: 'metal', hi: [1] }); k.lathe([[q * 1.02, .02], [0, .03]], { n: 6, m: 'panel' }); k.at(0, up ? .35 * q : -.1 * q, 0, () => ball(k, q * (up ? .82 : .7), { m: 'glow', n: 14, rings: 9 })) }, [t, 0, 0]), [0, a, 0]) }
      cell(0, 0, 1.0, true); for (let i = 0; i < 6; i++) cell(i / 6 * PI * 2 + .3, 2.45, 1.0, i % 2 === 0); for (let i = 0; i < 9; i++) cell(i / 9 * PI * 2 + .1, 3.95, .62, i % 4 === 0)
    }, [-.36, 0, 0], 1.28)
  })
  rig.sockets = {}
} }

// ---------------------------------------------------------------- Ultralisk: as big as a house on four pillars of legs, its back stacked with plates and horns in purple sockets, and before its small head four tusks curved like scythes, each as long as a car
const elephant = {
  hip: k => ball(k, .9, { m: 'frame', n: 12, rings: 8 }),
  thigh(k, a) { const S = limb([[-.8, -.1, .5, .6, .6], [-.1, 0, 1.0, 1.15, 1.15], [a * .5, .06, .95, 1.1, 1.05], [a + .15, 0, .7, .78, .8]]); hide(k, S, { m: 'frame', n: 12 }); for (let i = 0; i < 3; i++) cover(k, S, { u: [.55 + i * .72, 1.4 + i * .72], v: [-1.5, 2.2], h: .24, m: 'main', tip: .2, nb: 7, na: 3 }) },
  knee: k => { ball(k, .82, { m: 'panel', n: 12, rings: 8 }); k.at(0, .1, .6, () => horn(k, [[0, -.2, 0, .46], [0, .5, .5, .34], [0, 1.2, .6, .02]], { from: .4 })) },
  shin(k, b) { const S = limb([[-.1, 0, .72, .8, .8], [b * .4, .1, 1.0, 1.1, 1.0], [b * .85, .06, .86, .95, .9], [b + .3, .05, .9, 1.0, .95]]); hide(k, S, { m: 'main', n: 12 }); cover(k, S, { u: [.5, 1.6], v: [-1.6, 1.6], h: .2, m: 'main', tip: .2, nb: 6 }); cover(k, S, { u: [1.7, 2.7], v: [-1.7, 1.7], h: .2, m: 'main', tip: .22, nb: 6 }) },
  foot(k, h) { k.lathe([[.95, .3], [1.1, -h * .4], [1.15, -h * .8], [.9, -h + .02], [0, -h + .02]].reverse(), { n: 12, m: 'frame' }); for (const q of [-.7, 0, .7]) k.at(0, 0, 0, () => taper(k, [[0, -.1, .6, .5], [0, -h * .4, 1.35, .44], [0, -h + .03, 2.05, .03]], { m: 'trim', n: 8 }), [0, q, 0]) },
}
models['sc2.zerg.ultralisk'] = { paint: { ...ZERG, main: '#906a45', panel: '#c644cf', glow: '#ffd64a' }, build(stage) {
  const rig = grown(stage, .64)
  const f = walk(rig, null, { make: elephant, rams: false, stride: 4.6, lift: 1.1, bob: .2, legs: [1, -1].flatMap((s, i) => [
    { s, hip: [s * 2.5, 6.0, 2.2], foot: [s * 3.4, 2.6], a: 2.7, b: 2.7, h: 1.1, w: 1.15, bend: -1, yaw: s * .14, at: i * .5 }, { s, hip: [s * 2.4, 6.0, -5.2], foot: [s * 3.2, -5.8], a: 2.8, b: 2.7, h: 1.1, w: 1.15, bend: 1, yaw: s * .16, at: .5 - i * .5 }]) })
  rig.add('body', f, k => {
    const S = form([[0, 5.6, -10.0, .3, .3, .3], [0, 6.2, -8.6, 1.3, 1.2, 1.2], [0, 7.2, -6.6, 2.6, 2.4, 2.4], [0, 7.8, -4.0, 3.1, 3.3, 3.1], [0, 8.0, -1.2, 3.3, 3.7, 3.3], [0, 7.6, 1.4, 3.2, 3.2, 3.1], [0, 6.5, 3.6, 2.4, 2.2, 2.3], [0, 5.4, 5.4, 1.6, 1.5, 1.6], [0, 4.7, 6.5, .8, .8, .8]]); hide(k, S, { m: 'frame', n: 20 })
    for (let i = 0; i < 6; i++) cover(k, S, { u: [6.8 - i * .85, 5.9 - i * .85], v: [PI - 1.1, PI + 1.1], h: .2, m: 'main', tip: .2, nb: 7, na: 3 })
    // the back: tiers of shell, each with a purple strip on the ridge and horns that stand in purple sockets
    for (const [i, u] of [7.1, 6.1, 5.05, 3.95, 2.85, 1.85].entries()) {
      cover(k, S, { u: [u, q => u - 1.0 - .22 * Math.abs(Math.sin(q * PI * 3))], v: [-1.72, 1.72], h: .42, m: 'main', tip: .62, nb: 12, na: 4 }); cover(k, S, { u: [u - .08, u - .92], v: [-.3, .3], h: .66, m: 'panel', tip: .54, nb: 4, na: 3, fold: .3 })
      const l = [1.3, 1.9, 2.3, 2.5, 2.3, 1.7][i], socket = v => on(k, S, u - .55, v, .72, () => { k.lathe([[.78, -.3], [.72, .12], [.5, .14]], { n: 10, m: 'panel', hi: [1] }); thorn(k, l, .52, l * .3, { from: .3 }) })
      for (const v of i % 2 ? [-.82, .82] : [-.68, .68]) socket(v); if (i > 0 && i < 5) for (const s of [1, -1]) on(k, S, u - .7, s * 1.5, .3, () => horn(k, [[0, -.2, .4, .7, .5], [0, .8, -.4, .56, .4], [0, 1.2, -2.0, .02]], { from: .5 }))
    }
    // the tail: two thick horns that curl up, and one to each side
    for (const s of [1, -1]) { horn(k, [[s * .8, 6.8, -8.2, .8], [s * 1.6, 7.6, -10.0, .7], [s * 1.8, 9.2, -11.0, .44], [s * 1.5, 10.8, -10.9, .02]], { from: .45 }); horn(k, [[s * 1.4, 6.2, -7.8, .7], [s * 2.9, 6.1, -9.2, .55], [s * 4.0, 6.5, -10.8, .02]], { from: .45 }) }
    // the head: small, low, with a horned brow, yellow eyes and a beard of teeth
    const H = form([[0, 5.2, 5.6, 1.15, 1.1, 1.1], [0, 5.0, 6.8, 1.15, .95, .95], [0, 4.5, 7.9, .8, .66, .7], [0, 4.2, 8.5, .4, .34, .4]]); hide(k, H, { m: 'main', n: 14 }); const J = form([[0, 4.3, 6.2, .9, .4, .5], [0, 3.5, 7.2, .8, .3, .4], [0, 3.3, 8.2, .45, .2, .28]]); hide(k, J, { m: 'main', n: 12 })
    cover(k, H, { u: [2.3, .4], v: [-.9, .9], h: .26, m: 'main', tip: .4, fold: .2 }); k.at(0, 4.05, 7.3, () => k.box(1.2, .7, 1.6, { m: 'ink', b: .16 }))
    for (const s of [1, -1]) { k.at(s * .82, 5.1, 7.25, () => eye(k, .26), [0, s * .5, 0]); teeth(k, [s * .95, 4.35, 7.0], [s * .3, 4.0, 8.4], 5, .5); teeth(k, [s * .78, 3.62, 7.1], [s * .28, 3.45, 8.1], 4, .46, [0, 1, 0]); horn(k, [[s * .9, 5.8, 6.2, .5], [s * 1.9, 6.4, 6.6, .4], [s * 2.6, 7.2, 7.4, .02]], { from: .4 }); horn(k, [[s * .8, 3.6, 6.8, .3], [s * 1.0, 2.8, 7.2, .24], [s * .8, 2.0, 7.7, .02]], { from: .3 }) }
  })
  // the tusks: an upper pair from the shoulders and a longer lower pair, each a flat scythe with a bright edge
  armed(rig, f, [[1.6, 3.2, 14.4], [-1.6, 3.2, 14.4]], k => { for (const s of [1, -1]) {
    k.at(s * 2.6, 6.6, 4.2, () => ball(k, 1.0, { m: 'panel', n: 12, rings: 8 })); k.at(s * 2.3, 4.6, 4.0, () => ball(k, 1.05, { m: 'panel', n: 12, rings: 8 }))
    const A = blade(k, [[s * 2.6, 6.6, 4.0, .5, .66], [s * 4.5, 6.6, 5.6, .52, .85], [s * 5.4, 6.0, 8.2, .5, .95], [s * 4.8, 5.3, 11.0, .38, .8], [s * 3.2, 4.8, 13.2, .03, .05]], { m: 'main', cut: CUTS.lens, up: [0, 1, 0], seg: 5 }), B = blade(k, [[s * 2.3, 4.6, 3.8, .56, .8], [s * 4.8, 3.7, 5.2, .6, 1.05], [s * 6.2, 2.8, 8.0, .58, 1.2], [s * 5.4, 2.3, 11.4, .46, 1.05], [s * 3.6, 2.6, 13.6, .3, .6], [s * 1.6, 3.2, 14.6, .03, .05]], { m: 'main', cut: CUTS.lens, up: [0, 1, 0], seg: 5 })
    // the pale edge is on the inner side, where it cuts
    for (const [Q, a, b] of [[A, 1.2, 4], [B, 1.4, 5]]) skin(k, seq(16, (i, t) => { const u = a + (b - a) * t, q = 1 + .3 * Math.sin(t * PI); return [Q(u, 0, .72 * q), Q(u, 0, 1.18 * q), Q(u, .18, 1.12 * q), Q(u, .3, .7 * q)].concat([Q(u, -.3, .7 * q), Q(u, -.18, 1.12 * q)].reverse()) }), { m: 'trim', hi: [] })
  } }, { at: [0, 5.4, 3.6], swing: -.12 })
} }
