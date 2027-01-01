// German Panzergrenadiers: the infantry that rides in half-tracks. Also the German camouflage smock and splinter cloth, for whoever wears them.
import { oval, SLOTS } from '../../shape.js'
import { soldier, STAND, coats, trousers, wraps, helmets, shards, patch, cloth, guns, gear, grenades, hang, lay, bag, strap, pen, collar, collarTab, roll, around, cm, CM, BELT } from './people.js'
import { brotbeutel, feldflasche, held, helmetBand, kit, layCollar, overHelmet, pale, rest, sideBayonet, tiredFace, tunic } from './de-dress.js'
import { armySmock, buttonRibbon, dyedShell, SPLINTER } from './de-dress-special.js'

export const models = {}
const PI = Math.PI
/** Corners are easier to read as [angle, height]: this turns them into the [height, angle] that patch() wants. */
const flip = l => l.map(([a, y]) => [y, a])

// ---------------------------------------------------------------- splinter cloth: hard shards of brown and green that touch each other on sand
/** Splinter cloth on a smock: give it to coats.smock({ spots }). b, g: the slots of brown and green. long: how far the smock hangs below the belt. */
export const splinterSmock = (b = 'frame', g = 'panel', long = 1.25) => {
  const y = q => -.1 - q * (long - .1), S = l => l.map(([a, q]) => [y(q), a])
  return [
    // the front and the back of the trunk
    ...[[[-1.35, 2.12], [-.8, 2.18], [-.4, 1.75], [-.66, 1.3], [-.36, .95], [-.8, .5], [-1.2, .85], [-1.02, 1.35]], [[.32, 2.16], [.98, 2.0], [1.12, 1.45], [.66, 1.22], [.24, 1.56]], [[-.34, .42], [.12, .62], [.46, .2], [.3, -.02], [-.26, -.02]], [[1.95, 2.0], [2.6, 2.12], [2.92, 1.5], [2.6, 1.05], [2.1, 1.25]], [[3.85, 2.05], [4.45, 1.95], [4.5, 1.2], [3.86, 1.2]], [[3.15, .5], [3.85, .72], [4.1, .1], [3.05, -.02]]].map(l => ['trunk', b, flip(l)]),
    ...[[[-.4, 1.75], [.1, 1.6], [.24, 1.02], [-.36, .95], [-.66, 1.3]], [[1.12, 1.45], [.66, 1.22], [.5, .62], [.98, .36], [1.5, .8]], [[-1.6, .42], [-1.1, .32], [-.82, -.02], [-1.7, -.02]], [[2.92, 1.5], [3.5, 1.85], [3.86, 1.2], [3.3, .85], [2.6, 1.05]], [[1.9, .85], [2.5, .72], [2.72, .2], [2.0, .05]]].map(l => ['trunk', g, flip(l)]),
    // its lower part
    ...[[[-1.0, .02], [-.42, .1], [-.5, .5], [-.95, .74], [-1.3, .45]], [[.36, .3], [.85, .12], [1.2, .42], [.92, .98], [.44, .98], [.56, .62]], [[1.8, .1], [2.4, .2], [2.5, .7], [1.95, .8]], [[3.1, .05], [3.7, .25], [3.5, .75], [3.0, .6]], [[4.2, .5], [4.8, .4], [4.7, .98], [4.1, .98]]].map(l => ['skirt', b, S(l)]),
    ...[[[-.95, .74], [-.5, .5], [-.05, .66], [-.16, .98], [-.86, .98]], [[-.3, .02], [.3, .02], [.36, .3], [-.1, .42]], [[1.2, .42], [1.8, .3], [1.95, .8], [1.5, .98], [.98, .82]], [[2.5, .7], [3.0, .6], [3.2, .98], [2.5, .98]], [[3.7, .25], [4.4, .08], [4.3, .5], [3.6, .6]]].map(l => ['skirt', g, S(l)]),
    // the sleeves, all the way round
    ...[[[.3, .1], [1.3, .15], [1.6, -.4], [1.1, -.75], [.3, -.5]], [[2.5, -.05], [3.5, .1], [3.9, -.45], [3.3, -.85], [2.5, -.6]], [[4.6, -.6], [5.6, -.5], [5.7, -1.1], [4.8, -1.25]], [[1.4, -1.1], [2.4, -1.0], [2.6, -1.5], [1.7, -1.66]]].map(l => ['arm', b, flip(l)]),
    ...[[[1.1, -.75], [1.6, -.4], [2.5, -.6], [2.4, -1.0], [1.4, -1.1]], [[3.3, -.85], [3.9, -.45], [4.6, -.6], [4.8, -1.25], [3.6, -1.4]], [[4.4, .1], [5.3, .15], [5.5, -.35], [4.6, -.3]], [[-.3, -1.0], [.6, -.95], [.8, -1.5], [-.2, -1.55]]].map(l => ['arm', g, flip(l)]),
    ...[[[.5, -.1], [1.5, -.05], [1.8, -.55], [1.0, -.8]], [[2.9, -.6], [3.9, -.5], [3.9, -1.1], [2.9, -1.2]], [[4.7, .0], [5.6, -.1], [5.5, -.6], [4.7, -.5]]].map(l => ['fore', b, flip(l)]),
    ...[[[1.0, -.8], [1.8, -.55], [2.9, -.6], [2.7, -1.1], [1.5, -1.2]], [[4.7, -.5], [5.5, -.6], [6.1, -1.0], [5.2, -1.3], [4.4, -1.0]], [[2.3, .02], [3.4, .02], [3.3, -.4], [2.5, -.35]]].map(l => ['fore', g, flip(l)]),
  ]
}
const HAT = {
  brown: [[[-.62, .32], [.02, .2], [.42, .46], [.1, .66], [-.36, .58]], [[1.05, .6], [1.7, .46], [2.15, .78], [1.66, .97], [1.2, .92]], [[2.8, .24], [3.5, .34], [3.8, .62], [3.2, .74], [2.7, .52]], [[4.5, .68], [5.1, .58], [5.5, .84], [5.0, .97]]],
  green: [[[.1, .66], [.42, .46], [1.1, .34], [1.05, .6], [.66, .93], [.26, .86]], [[1.6, .2], [2.3, .28], [2.5, .56], [1.95, .64], [1.7, .46]], [[3.2, .74], [3.8, .62], [4.2, .8], [3.8, .97], [3.1, .95]], [[4.1, .26], [5.0, .2], [5.4, .46], [4.9, .6], [4.3, .5]], [[5.6, .68], [6.0, .6], [6.1, .92], [5.7, .97]]],
}
/** The German helmet under a cover of splinter cloth. sand, b, g: the slots of its three colours. more(k, H): what is stuck on it. */
export const splinterHelmet = (k, { sand = 'main', b = 'frame', g = 'panel', more, ...o } = {}) => helmets.stahlhelm(k, { cloth: sand, id: 72, ...o, dress(q, H) { for (const l of HAT.brown) shards(q, H, [l], b, { id: 72 }); for (const l of HAT.green) shards(q, H, [l], g, { id: 72 }); more?.(q, H) } })

/**
 * The German camouflage smock, pulled over the head: loose, drawn in at the waist and the wrists, laced at the breast, the collar of the field blouse showing at the neck. m: its ground colour, spots: its camouflage (splinterSmock), under: the slot of the blouse, tabs: the bars on its collar, lace: the cord. hood: it lies on the back. rain: the slot of the printed strokes, null for marsh cloth. cell: how fine the camouflage follows the folds.
 */
export const tarnSmock = ({ m = 'main', spots = splinterSmock(), under = 'rubber', tabs = 'accent', lace = 'trim', long = 1.25, fat = .1, hood = false, rain = 'panel', cell = .36, more } = {}) => {
  const C = coats.smock({ m, long, fat, neck: false, fly: false, hood }), dress = (k, S, part, id) => { for (const [p, slot, pts] of spots) if (p === part) patch(k, S, pts, slot, { id, d: .036, size: cell }) }, arm = s => (s > 0 ? 61 : 62)
  // the short slanting strokes of rain that are printed over splinter cloth
  const wet = (k, S, L, id) => { if (!rain) return; k.piece = id - 1; k.one(() => { for (const [v, y] of L) pen(k, S, [[y + .13, v - .05], [y - .13, v + .05]], .036, { m: rain, d: .05, seg: 1 }) }) }
  return {
    ...C,
    upper(k, a, s) { const S = C.upper(k, a, s); dress(k, S, 'arm', arm(s)); wet(k, S, [[.1, -.3], [.8, -1.0], [1.9, -.1], [2.9, -1.2], [4.2, -.7], [5.0, -.2]], arm(s)); return S },
    fore(k, b, s) { const S = C.fore(k, b, s); dress(k, S, 'fore', arm(s)); k.one(() => { for (let i = 0; i < 6; i++) pen(k, S, [[-b + .3, i / 6 * 2 * PI], [-b + .02, i / 6 * 2 * PI + .06]], .035, { seg: 1 }) }); strap(k, S, [[-b + .3, 0], [-b + .3, PI], [-b + .3, 2 * PI]], 1.1, { m, h: .5, d: .1, seg: 5 }); return S },
    torso(k) {
      const S = C.torso(k); dress(k, S, 'trunk', 65); wet(k, S, [[-1.0, 1.75], [-.55, 1.98], [-.2, 1.25], [-1.0, .62], [.2, 1.86], [.62, 1.75], [.34, .8], [.9, .9], [-.62, .2], [.7, .2], [1.9, 1.6], [2.4, 1.3], [2.3, .95], [2.9, 1.9], [3.4, 1.1], [3.0, .4], [4.0, 1.6], [4.2, .7]], 65); collar(k, { m: under, gap: .2, drop: .16, high: 2.68, out: .1 }); if (tabs) k.mirror(() => collarTab(k, { m: tabs, gap: .34 }))
      // the slit at the breast and its lace
      pen(k, S, [[2.16, 0], [1.7, .01], [1.26, 0]], .06, { m: 'ink', d: .045 }); k.one(() => { for (let i = 0; i < 4; i++) pen(k, S, [[2.0 - i * .2, -.15], [1.88 - i * .2, .15]], .05, { m: lace, even: true, seg: 1, d: .05 }) })
      // the gathers above and below the belt
      k.one(() => { for (const v of [-1.1, -.7, -.28, .3, .72, 1.15, 2.2, 2.8, 3.5, 4.1]) pen(k, S, [[.42, v * 1.04], [.02, v]], .045, { seg: 2 }) }); more?.torso?.(k, S); return S
    },
    pelvis(k) { const S = C.pelvis(k); dress(k, S, 'skirt', 65); wet(k, S, [[-1.1, -.95], [-.6, -.4], [.12, -.8], [.6, -.3], [.75, -1.1], [1.4, -.5], [2.2, -1.0], [2.7, -.3], [3.4, -1.05], [4.0, -.9]], 65); k.one(() => { for (const v of [-.9, -.5, -.1, .4, .8, 2.4, 3.1, 3.8]) pen(k, S, [[-.24, v], [-.62, v * 1.06]], .045, { seg: 2 }) }); more?.pelvis?.(k, S); return S },
  }
}

/** A roll of tools in brown leather, behind on the belt. */
export const toolRoll = (k, S, { m = 'frame', tie = 'metal' } = {}) => hang(k, S, BELT - .06, around(S, BELT, .47), () => k.at(0, -5.4, 5, () => roll(k, 27, 4.6, { m, tie, ties: [-.5, .5], n: 10 })), { off: .6 })
/** The rifle held up across the breast, its muzzle over the left shoulder. */
const PORT = { place: [-.655, .301, 1.35], rot: [-.72, .72, -.2], right: [-.35, -.6, -.72], left: [.55, -.83, 0] }

/** Trousers for a deeply bent knee: the flat upper end of the shin is left out, which else shows as a pale crescent under the thigh; there one sees the round end of the thigh. T: trousers(). */
export const kneed = T => ({ ...T, shin(k, b, s) { const own = Object.hasOwn(k, 'tri'), was = k.tri; k.tri = (p, q, r, n, ...more) => { if (!(n && !Array.isArray(n[0]) && n[1] > .9 && Math.min(p[1], q[1], r[1]) > .2)) was.call(k, p, q, r, n, ...more) }; try { return T.shin(k, b, s) } finally { if (own) k.tri = was; else delete k.tri } } })
/** Sleeves rolled up over the elbow, the forearm bare: { ...coats.feldbluse(), ...rolledUp(coats.feldbluse()) }. m: the cloth, skin: the arm. */
export const rolledUp = (C, { m = 'main', skin = 'accent' } = {}) => ({
  ...C,
  fore(k, b, s) {
    const S = cloth(k, [[-.2, .02, .2, .2, .2], [0, .02, .27, .29, .28], [.4, .01, .295, .31, .31], [.8, 0, .25, .26, .27], [1.2, 0, .19, .2, .21], [b + .06, 0, .165, .18, .185]], { m: skin, n: 10, folds: [[-.75, 1.2, .8, .5, .012, .12, .6]] })
    const R = cloth(k, [[-.3, .02, .2, .2, .2], [-.18, .03, .35, .36, .34], [.06, .02, .39, .41, .39], [.3, .01, .4, .41, .4], [.38, 0, .37, .38, .37], [.4, 0, .28, .28, .28]], { m, n: 12, id: s > 0 ? 61 : 62, folds: [[-.02, PI, 1.1, .05, .045, .08]] }); pen(k, R, [[-.16, 0], [-.2, PI], [-.16, 2 * PI]], .04, { even: true, seg: 6 }); return S
  },
})
/** The long pouches of the MP 40 or the StG 44 as they really hang: three to each side of the buckle, their upper ends leaning to the middle. */
export const slantPouches = (k, S, { of = 'stg44', m = 'trim', lean = .3, at = .155, sides = [1, -1], web } = {}) => { for (const s of sides) hang(k, S, BELT + .06, around(S, BELT, s * at), () => gear.magazinePouches(k, { of, m, web }), { off: .8, turn: s * lean }) }
/** The bundled charge: six grenade heads wired around a seventh that still has its stick. In centimetres, upright, the stick down. */
export const bundle = (k, { m = 'panel', wood = 'frame', wire = 'metal', n = 9 } = {}) => {
  grenades.stick(k, { m, wood }); for (let i = 0; i < 6; i++) k.at(Math.sin(i / 6 * 2 * PI) * 6.7, 0, Math.cos(i / 6 * 2 * PI) * 6.7, () => { k.lathe([[0, 4.6], [3.2, 4.6], [3.4, 5], [3.4, 11.6], [3.1, 12.2], [0, 12.3]], { n, m }) })
  for (const y of [6.8, 10]) k.at(0, y, 0, () => k.loft([{ y: -.35, p: oval(10.2, 10.2, 18) }, { y: .35, p: oval(10.2, 10.2, 18) }], { m: wire, top: false, low: false }))
}
/** The same bundle hung on the belt behind: a short leather strap holds its stick, the heads lean on the small of the back. For rest(). m: the heads, strap: its leather. */
export const bundleOnBelt = (k, { m = 'rubber', strap: tie = 'metal', out = 7.6 } = {}) => {
  k.at(0, 0, out, () => bundle(k, { m }), [.26, 0, 0]); k.one(() => { k.mirror(() => k.at(1.85, 0, (out + 1.8) / 2, () => k.box(.45, 2.2, out + 1.6, { m: tie, b: 0 }))); k.at(0, 0, out + 2.4, () => k.box(4.1, 2.2, .5, { m: tie, b: .15 })) }); k.at(0, 0, 1.1, () => k.box(4.1, 6, .5, { m: tie, b: 0 }))
}

// ---------------------------------------------------------------- the men
/** A coat C whose pen lines (folds, gathers, seams) are only q times as wide: on printed cloth the full lines read as cuts. */
export const finely = (C, q = .45) => {
  const INK = SLOTS.indexOf('ink'), near = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])) < .07, to = (a, b) => a.map((x, i) => x + (b[i] - x) * (1 - q) / 2)
  const thin = fn => (k, ...a) => { const own = Object.hasOwn(k, 'quad'), was = k.quad; k.quad = (a, b, c, d, ...more) => k.s === INK && near(a, b) && near(c, d) ? was.call(k, to(a, b), to(b, a), to(c, d), to(d, c), ...more) : was.call(k, a, b, c, d, ...more); try { return fn(k, ...a) } finally { if (own) k.quad = was; else delete k.quad } }
  return { ...C, ...Object.fromEntries(['torso', 'pelvis', 'upper', 'fore', 'tail'].filter(n => C[n]).map(n => [n, thin(C[n])])) }
}
/** The camouflage smock of the army with the collar of the field blouse out over its neck. The options are those of armySmock(); wool: the slot of the blouse, wet: that of the printed strokes. */
export const smockOverBlouse = ({ wool = 'rubber', wet = 'panel', ...o } = {}) => {
  const C = finely(armySmock({ belt: true, pat: SPLINTER, rain: wet, ...o }))
  return { ...C, torso(k) { const S = C.torso(k); layCollar(k, S, { m: wool, tabs: wool, h: .045, over: .12 }); return S } }
}
/** The helmet under its cloth cover: splinter cloth, or another print pat. A cord draws its hem together under the rim, so it lies there in small folds. sand: its ground, b, g: brown and green, wet: the strokes of rain. */
export const coveredHelmet = (k, { sand = 'main', b = 'frame', g = 'panel', wet = g, pat = SPLINTER, id = 72, more, ...o } = {}) => helmets.stahlhelm(k, { cloth: sand, id, ...o, dress(q, H) { dyedShell(q, H, { pat, ink: { b, g }, rain: wet }, { id }); q.piece = id - 1; q.one(() => { for (let i = 0; i < 26; i++) { const a = (i + .3 * Math.sin(i * 7.3)) / 26 * 2 * PI; overHelmet(q, H, [[a, .995], [a + .02 * Math.sin(i * 3.1), .9 + .03 * Math.sin(i * 5.7)]], .13, { d: .2, seg: 1 }) } }); more?.(q, H) } })

// The man of the half-track, Normandy, June 1944: the smock of splinter cloth over the field blouse, whose grey collar lies out over it, the cover of the helmet in the same cloth, field grey trousers in half-high marching boots. Light kit without a pack: black straps and pouches, two stick grenades, bread bag and bottle, the folding spade. The Kar98k across his chest.
models['de-inf-panzergrenadier-kar98k'] = {
  family: 'de-panzergrenadiers', real: true,
  paint: { main: '#b3a47c', panel: '#55653f', trim: '#77785a', frame: '#7a4a30', metal: '#38393b', rubber: '#6d7465', glow: '#ffffff', accent: '#d9a986', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: PORT, look: .3, bones: { ...STAND, foot: [.72, .5, -.62], bow: .04, chest: .238 }, gun: { ...held(guns.kar98k, { bar: [0, .76, .65], back: [-1, .05, -.06], fixed: true }, { at: [0, -1.8, 26.4], bar: [.22, -.1, .97], back: [-.4, -.92, 0], fixed: true }), trigger: false }, coat: smockOverBlouse({ long: 1.3 }), legs: trousers({ m: 'rubber', to: .98, puff: .07, wear: wraps.jackboots({ y: .96 }), boots: { m: 'metal', cap: false, laces: false } }),
    head(k) { tiredFace(k, { who: 'd', beard: .35, tired: .8 }); coveredHelmet(k) },
    ...kit({ ammo: 'rifle', canvas: 'trim', tin: false, spade: 'folding', sticks: 2, stickAt: [.05, -.05], stickM: 'panel', buckle: 'rubber', lift: .7 }),
  }),
}

// The assault rifle man, September 1944: the blouse of 1943 with its collar open and its sleeves turned up, grass green edges on the shoulder straps, a helmet in splinter cloth, canvas gaiters, two sets of three long tan pouches for the bent magazines, the folding spade, a bundle of grenade heads under his belt behind. He moves forward with the butt in his shoulder.
const READY = { butt: [-.862, 1.402, .7], rot: [.06, .249, .05], right: [-.735, -.958, -.678], left: [-.13, -1, .5] }
models['de-inf-panzergrenadier-stg44'] = {
  family: 'de-panzergrenadiers', real: true,
  paint: { main: '#74776a', panel: '#59683f', trim: '#a8976f', frame: '#74452d', metal: '#38393b', rubber: '#666a5e', glow: '#ffffff', accent: '#d9a783', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: READY, gun: held(guns.stg44, { bar: [-.3, .93, .36], back: [-.773, -.429, .468] }, { at: [0, 0, 25], bar: [.479, -.299, .878], back: [-.454, -.889, -.055] }), bones: { waist: 5.72, hip: [.55, 4.82], foot: [.78, 1.25, -1.05], bow: .17, chest: .537 }, look: .02,
    coat: tunic({ year: 43, open: true, inner: 'rubber', rolled: true, piping: 'panel', step: [.3, -.12] }), legs: kneed(trousers({ m: 'rubber', fat: .02, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) })),
    head(k) { tiredFace(k, { who: 'b', beard: .6 }); coveredHelmet(k, { sand: 'trim' }) },
    ...kit({ ammo: 'stg44', buckle: 'rubber', pouch: 'trim', canvas: 'trim', tin: false, spade: 'folding', bayonet: false, extra: { belt: (k, S) => rest(k, S, BELT, around(S, BELT, .44), () => bundleOnBelt(k), { w: 5, h: 22, off: .3 }) } }),
  }),
}

// ---------------------------------------------------------------- the rifle grenadier of the division Grossdeutschland
/** The strokes of the old German hand on its cuff title, letter by letter: [how wide, lines...], a line is [x, y]..., 0 the base, 1 the height of a small letter. */
const HAND = {
  G: [1.35, [[1.0, 1.55], [.6, 1.9], [.1, 1.7], [0, 1.2], [.3, .9], [.8, 1.1], [1.0, 1.6], [1.02, .6], [.85, -.5], [.4, -.85], [.15, -.5], [.6, .1], [1.3, .5]]], r: [.95, [[0, .4], [.25, 1], [.2, 0], [.45, .8], [.7, 1], [.9, .7]]], o: [.85, [[.35, 1], [.05, .7], [.05, .2], [.35, 0], [.6, .35], [.5, .85], [.35, 1], [.8, .9]]],
  z: [1, [[0, .5], [.35, 1.5], [.42, 1.9], [.25, 1.6], [.15, .3], [.02, -.9]], [[.25, 1.3], [.6, 1.6], [.75, 1.2], [.5, .8], [.8, .5], [.7, -.5], [.35, -.85], [.3, -.4], [.9, .35]]], d: [1.05, [[.55, .85], [.25, 1], [0, .5], [.2, 0], [.55, .35], [.72, 1.2], [.8, 1.8], [1.05, 1.95], [1.1, 1.6]]], e: [.72, [[0, .2], [.25, 1], [.22, 0], [.48, .95], [.46, .1], [.72, .3]]],
  u: [.9, [[0, .5], [.2, 1], [.2, .12], [.5, .5], [.65, 1], [.65, .1], [.9, .4]], [[.2, 1.6], [.45, 1.35], [.72, 1.6]]], t: [.75, [[0, .4], [.35, 1.8], [.3, .2], [.5, 0], [.75, .4]], [[.05, 1.1], [.7, 1.2]]], s: [.5, [[0, .4], [.4, 1.9], [.3, .5], [.12, -.95]]], c: [.42, [[0, .4], [.2, 1], [.2, .1], [.45, .3]]],
  h: [.8, [[0, .3], [.42, 1.7], [.3, 1.95], [.2, 1.3], [.2, 0], [.5, .9], [.58, .2], [.42, -.8], [.2, -.9], [.2, -.5], [.8, .3]]], l: [.6, [[0, .2], [.38, 1.6], [.3, 1.95], [.16, 1.5], [.2, .2], [.4, 0], [.6, .3]]], a: [.85, [[.5, .9], [.2, 1], [0, .5], [.2, 0], [.5, .4], [.6, 1], [.6, .1], [.85, .3]]], n: [.78, [[0, .2], [.25, 1], [.2, 0], [.5, .9], [.5, .1], [.78, .3]]],
}
/** A cuff title sewn around the lower sleeve A, 15 cm above its edge: black, a light line along both edges, a name in the old German hand. text: letters of HAND (z stands for the sharp s), v: the outer side of that arm, y: its middle, side: -1 for the right arm (soldier() draws it mirrored, so the letters are turned back), 1 for the left one. m: the band, light: its edges and letters. */
export const cuffTitle = (k, A, { text = 'Grozdeutschland', y = -.66, v = -PI / 2, side = -1, m = 'metal', light = 'trim' } = {}) => {
  const ring = q => [[q, v - PI], [q, v], [q, v + PI]]; strap(k, A, ring(y), 4, { m: light, h: .12, d: .32, seg: 9 }); strap(k, A, ring(y), 3.2, { m, h: .12, d: .42, seg: 9 })
  const u = A.to(y), R = Math.hypot(...A(u, v + .1).map((x, i) => x - A(u, v - .1)[i])) / .2 / CM, X = 1.02, Y = .72, L = [...text].map(c => HAND[c]), all = L.reduce((t, l) => t + l[0] + .06, 0); let x = -all / 2
  k.one(() => { for (const [w, ...lines] of L) { for (const P of lines) pen(k, A, P.map(([a, b]) => [y + (b - .5) * Y * CM, v + side * (x + a + (b - .5) * .3) * X / R]), .0135, { m: light, even: true, d: .036, seg: 2 }); x += w + .06 } })
}
/** The two letters G and D, one in the other, embroidered on both shoulder straps of a blouse S (in torso or chest). m: their slot. */
export const strapLetters = (k, S, { m = 'trim', y = 2.09, v = 1.52, off = 2.15, s = 1.1 } = {}) => {
  for (const q of [1, -1]) lay(k, S, y, q * v, () => k.one(() => { for (const P of [[[.55, .95], [0, 1.35], [-.8, .95], [-1.15, 0], [-.8, -.95], [0, -1.35], [.6, -.95], [.6, -.1], [.05, -.1]], [[-.35, 1.05], [-.35, -1.05], [.45, -1], [1.05, -.35], [1.05, .4], [.45, 1], [-.35, 1.05]]]) k.tube(P.map(([a, b]) => [a * s, b * s, 0]), .2, { m, n: 4, step: 1 }) }), { off })
}
/** A helmet smeared with clay that has dried pale and flaked off here and there, a band cut from a tyre tube around it that holds a tuft of steppe grass over the brim. clay, steel, band, grass: slots. Give it as head, after the face. */
export const clayHelmet = (k, { clay = 'rubber', steel = 'panel', band = 'metal', grass = ['glow', 'panel'], blades = 20, ...o } = {}) => helmets.stahlhelm(k, { m: clay, id: 72, ...o, dress(q, H) {
  const dice = (i, j) => ((Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1 + 1) % 1
  shards(q, H, [[.5, .36, .1], [1.75, .56, .12], [2.6, .3, .13], [3.5, .62, .1], [4.4, .42, .12], [5.5, .22, .14], [3.0, .9, .05], [1.2, .92, .04]].map(([a, t, w], i) => Array.from({ length: 9 }, (_, j) => { const e = j / 9 * 2 * PI, z = w * (.55 + .6 * dice(i, j)); return [a + Math.sin(e) * z * 1.5 / Math.max(.4, t), t + Math.cos(e) * z * .7] })), steel, { id: 72, d: .3 })
  helmetBand(q, H, { m: band, t: .72, w: 1.4 })
  // each blade is stuck under the band, runs up along the helmet and leaves it with its tip
  grass.forEach((slot, j) => q.one(() => { q.lathe([[0, 0], [0, 0]], { m: slot }); for (let i = j; i < blades; i += grass.length) {
    const a = -1.25 + 2.1 * (i + 1.6 * dice(i, 1)) / blades, l = 6 + 13 * dice(i, 2) ** 1.4, lean = (dice(i, 3) - .5) * 1.5 + .25, up = .03 + .3 * dice(i, 4) ** 5, t = [Math.cos(a), 0, -Math.sin(a)], p = H(a, .8), P = [0, .35, .7, 1].map(f => { const c = H(a + lean * f * .8, Math.max(.06, .8 - f * l / 26)), n = H.normal(a, .6); return c.map((x, e) => x + n[e] * (.45 + up * l * f * f)) }), w = [.55, .8, .6, 0]
    for (let e = 0; e < 3; e++) { const [A, B, C, D] = [[P[e], -w[e]], [P[e], w[e]], [P[e + 1], w[e + 1]], [P[e + 1], -w[e + 1]]].map(([c, d]) => c.map((x, z) => x + t[z] * d)), n = H.normal(a, .6); for (const [T, N] of [[[A, B, C], n], [[A, C, D], n]]) if (e < 2 || T[2] !== D) { q.tri(...T, N); q.tri(T[0], T[2], T[1], N) } } void p
  } }))
} })
/**
 * A rifle with the grenade launcher of 1942 at its muzzle: the clamp with its lever behind the front sight, the narrow neck, the cup in two steps, a small grenade in it; and the sight for it clamped on at the left, a half round plate with a level and a long arm. g: the rifle, at: where its front sight is, sight: where that sight sits, load: false for an empty cup.
 */
export const cupRifle = (g = guns.kar98k, { at = 73, sight = 16.6, load = true, shell = 'panel', tip = 'trim', m = 'metal' } = {}) => ({ ...g, len: g.len + 19, muzzle: at + 24, draw(k, o) {
  g.draw(k, o); const box = (x, y, z, w, h, l) => k.at(x, y, z, () => k.box(w, h, l, { m, b: .25 })), turn = (p, slot = m, n = 14) => k.lathe(p, { axis: 'z', n, m: slot })
  box(0, -.5, at - 3.4, 3.6, 4.6, 3.6); box(2.3, -1.4, at - 3.4, 1.2, 2, 2.6); k.tube([[1.4, -3, at - 3.4], [2.6, -4, at - 3.2], [2.8, -4.4, at + .6], [2.7, -4.2, at + 3]], .42, { m, n: 5, step: 2 }); turn([[0, at - 1.6], [1.5, at - 1.6], [1.5, at + 5.4], [2.35, at + 8], [2.35, at + 14.6], [2.1, at + 15], [2.1, at + 24], [1.55, at + 24], [1.55, at + 22], [0, at + 22]])
  if (load) { turn([[1.5, at + 22], [1.5, at + 25.6], [1.42, at + 26], [1.42, at + 27.4], [0, at + 27.4]], shell); turn([[1.36, at + 27.4], [1.2, at + 29.4], [.6, at + 30.6], [0, at + 30.8]], tip, 12) }
  // the sight at the left
  box(0, 1.2, sight, 4.4, 2, 2.2); box(2.7, .4, sight, 1.2, 4.2, 2.2); k.at(3.5, 1.8, sight, () => { k.lathe([[0, 0], [4, 0], [4, .8], [0, .8]], { axis: 'x', n: 16, m }); pale(k, () => k.lathe([[3.4, .82], [3.7, .82]], { axis: 'x', n: 16, m })); k.at(1.2, 1.6, 4, () => k.box(.5, 1.7, 15, { m, b: .1 })); k.at(1.2, 3.1, 11, () => k.box(1, 1.8, .5, { m, b: 0 })); k.at(1.2, 3.1, -3, () => k.box(1, 1.8, .5, { m, b: 0 })) })
} })
/** The black leather case of the launcher: as long as a forearm, wide above and narrow below, a fat lid with a strap to a stud. In centimetres around the middle of its upper edge, for rest(). */
export const launcherCase = (k, { m = 'metal', stud = 'trim' } = {}) => {
  const ring = (y, w, d) => ({ y, p: oval(w / 2, d / 2, 4, 14).map(([a, b]) => [a, b + d / 2]) }), flat = (P, z, h) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), h, { m, b: 0 }), [PI / 2, 0, 0])
  k.loft([ring(-29, 7, 4.6), ring(-28.4, 7.6, 5.2), ring(-14, 10.4, 7), ring(0, 11.8, 7.8)], { m, soft: true }); k.loft([ring(-5.4, 12.6, 8.9), ring(-.4, 12.6, 9), ring(1, 11.8, 8.2), ring(1.5, 9.6, 6.4)], { m, soft: true })
  flat([[-1.1, -1], [1.1, -1], [1.1, -12.4], [0, -14.2], [-1.1, -12.4]], 8.9, .5); flat([[-2.4, -11], [2.4, -11], [2.4, -12.6], [-2.4, -12.6]], 7.6, 2, .5); pale(k, () => k.at(0, -8.2, 9.4, () => k.lathe([[.8, 0], [.65, .5], [0, .6]], { axis: 'z', n: 7, m: stud })))
}
/** One of the two bags for rifle grenades, 20 by 34 cm of grey canvas, half full, its flap with cut corners held by a leather strap. In centimetres around the middle of its upper edge. */
export const rifleGrenadeBag = (k, { m = 'rubber', web = 'metal', metal = 'trim' } = {}) => {
  const flat = (P, z, h, slot, b = 0) => k.at(0, 0, z, () => k.plate(P.map(([x, y]) => [x, -y]), h, { m: slot, b }), [PI / 2, 0, 0]), ring = (y, w, d) => ({ y, p: oval(w / 2, d / 2, 3.4, 16).map(([a, b]) => [a, b + d / 2]) })
  k.loft([ring(-33, 18.6, 1.6), ring(-31.6, 19.8, 4.4), ring(-24, 19.8, 7), ring(-12, 19.4, 5.8), ring(-2, 19.2, 3.8), ring(0, 18.6, 2.6)], { m, soft: true })
  k.at(0, 0, 0, () => flat([[-9.8, .8], [9.8, .8], [9.9, -4], [7.4, -7.2], [-7.4, -7.2], [-9.9, -4]], 4.1, .7, m, .2), [-.08, 0, 0]); k.at(0, .5, 2, () => k.box(19, .9, 4.4, { m, b: .3 }))
  k.at(0, 0, 0, () => { flat([[-1.1, -3.4], [1.1, -3.4], [1.1, -14], [0, -15.6], [-1.1, -14]], 5.1, .5, web); pale(k, () => { for (const q of [1, -1]) { k.at(0, -10.6 + q * 1.4, 5.9, () => k.box(3.4, .6, .5, { m: metal, b: 0 })); k.at(q * 1.5, -10.6, 5.9, () => k.box(.6, 3, .5, { m: metal, b: 0 })) } }) }, [-.09, 0, 0])
}

// A rifle grenadier of the Panzerfuesilier regiment of the division Grossdeutschland, Russia, June 1943, in the days before Kursk, about to launch: the butt clamped at his right hip, the cup on the muzzle of the Kar98k raised, its sight at the left.
// His helmet is pale with dried clay, stalks of grass stand in a band around it. The blouse of 1940 with pleated pockets, its collar open, white edges and the letters GD on dark shoulder straps, a ribbon in the buttonhole, the black cuff title with the name of the division on the right sleeve. The black case of the launcher at the right on its strap, a canvas bag with grenades at the left.
const LAUNCH = { place: [-1.2, .95, 1.0], rot: [-.6, .16, 0], right: [-.46, -.55, -.7], left: [.47, -.88, -.1] }
models['de-inf-panzerfuesilier'] = {
  family: 'de-panzergrenadiers', real: true,
  paint: { main: '#757a68', panel: '#49523f', trim: '#dcdbcd', frame: '#74452d', metal: '#35363a', rubber: '#a9a086', glow: '#a89f63', accent: '#dba987', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: LAUNCH, look: .02, bones: { waist: 5.62, hip: [.55, 4.72], foot: [.84, 1.3, -1.05], bow: .08, chest: .42 }, gun: held(cupRifle(), { bar: [-.08, .84, .54], back: [-.98, .09, .19] }, { at: [0, -1.8, 24.5], bar: [.26, -.3, .92], back: [-.4, -.9, .16] }),
    coat: (T => ({ ...T, fore(k, b, s, bent) { const S = T.fore(k, b, s, bent); if (s < 0) cuffTitle(k, S); return S }, torso(k) { const S = T.torso(k); strapLetters(k, S); return S } }))(tunic({ year: 40, open: true, inner: 'rubber', board: 'panel', piping: 'trim', tabs: 'rubber', patch: 'panel', core: 'panel', eagle: 'trim', eagleOn: 'panel', step: [.34, -.12] })),
    legs: trousers({ m: 'main', to: 1.5, fat: .02, wear: wraps.anklets({ m: 'panel', strap: 'metal' }), boots: { m: 'metal', cap: false } }),
    head(k) { tiredFace(k, { who: 'a', beard: .15, tired: .5 }); clayHelmet(k) },
    ...kit({ ammo: 'rifle', buckle: 'rubber', straps: false, tin: false, bag: false, bottle: false, spade: null, bayonet: false, extra: {
      belt(k, S) {
        const put = (at, fn, o) => rest(k, S, o.y ?? BELT, around(S, BELT, at), fn, o); put(-.275, () => launcherCase(k), { w: 12, h: 29, off: .9, y: BELT + .1 }); put(-.47, () => brotbeutel(k, { m: 'rubber' }), { w: 26, h: 22, off: .4 }); put(-.4, () => feldflasche(k, { felt: 'frame' }), { w: 12, h: 24, off: 3.4, y: BELT - .16 })
        put(.3, () => rifleGrenadeBag(k), { w: 20, h: 33, off: .8, y: BELT + .12 }); put(.42, () => sideBayonet(k), { w: 5, h: 26, off: .5 })
      },
      chest(k, S) {
        const way = (s, low, m, w, d) => strap(k, S, [[low, s * 1.5], [.42, s * .98], [.92, s * .42], [1.4, -s * .12], [1.84, -s * .62], [2.27, -s * 1.42], [2.05, -s * 2.4], [1.5, -s * 2.95], [.9, -s * 3.5], [.35, -s * 4.1], [low, -s * 4.5]], w, { m, h: .4, d, seg: 3 })
        way(-1, -.04, 'metal', 2.8, .5); way(1, -.02, 'rubber', 2.8, 1); buttonRibbon(k, S, { slots: ['trim', 'frame', 'metal'] })
      },
    } }),
  }),
}
