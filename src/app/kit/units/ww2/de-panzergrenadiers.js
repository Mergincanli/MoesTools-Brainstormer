// German Panzergrenadiers: the infantry that rides in half-tracks. Also the German camouflage smock and splinter cloth, for whoever wears them.
import { oval, SLOTS } from '../../shape.js'
import { soldier, STAND, coats, trousers, wraps, helmets, shards, patch, cloth, guns, gear, grenades, hang, strap, pen, collar, collarTab, roll, around, BELT } from './people.js'
import { held, kit, layCollar, overHelmet, rest, tiredFace, tunic } from './de-dress.js'
import { armySmock, dyedShell, SPLINTER } from './de-dress-special.js'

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
const PORT = { place: [-.655, .301, 1.35], rot: [-.72, .72, -.2], right: [-.736, -1.57, -.677], left: [.416, -1, .455] }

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
    pose: PORT, look: .3, bones: { ...STAND, foot: [.72, .5, -.62], bow: .04, chest: .238 }, gun: { ...held(guns.kar98k, { bar: [.3, .76, .65], back: [-.914, .015, .405] }, { at: [0, -1.8, 26.4], bar: [.453, -.045, .892], back: [-.324, -.939, .117] }), trigger: false }, coat: smockOverBlouse({ long: 1.3 }), legs: trousers({ m: 'rubber', to: .98, puff: .07, wear: wraps.jackboots({ y: .96 }), boots: { m: 'metal', cap: false, laces: false } }),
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
    coat: tunic({ year: 43, open: true, inner: 'rubber', rolled: true, piping: 'panel', step: [.12, 0] }), legs: kneed(trousers({ m: 'rubber', fat: .02, to: 1.5, boots: { m: 'metal', cap: false }, wear: wraps.anklets({ m: 'trim', strap: 'metal' }) })),
    head(k) { tiredFace(k, { who: 'b', beard: .6 }); coveredHelmet(k, { sand: 'trim' }) },
    ...kit({ ammo: 'stg44', buckle: 'rubber', pouch: 'trim', canvas: 'trim', tin: false, spade: 'folding', bayonet: false, extra: { belt: (k, S) => rest(k, S, BELT, around(S, BELT, .44), () => bundleOnBelt(k), { w: 5, h: 22, off: .3 }) } }),
  }),
}
