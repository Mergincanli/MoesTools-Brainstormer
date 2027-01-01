// German paratroopers, the Fallschirmjäger. Also the first FG 42, for whoever carries it. Their dress is in de-dress-special.js.
import { soldier, trousers, helmets, scope } from './people.js'
import { fin } from '../../forms.js'
import { form, hide } from '../../beasts.js'
import { held, kit, tiredFace } from './de-dress.js'
import { fg42Bandolier, jumpBoots2, jumpSmock3, smockShorts, twineNet } from './de-dress-special.js'

export const models = {}
const PI = Math.PI

/** The first FG 42, model E: a ribbed butt of pressed steel, a grip that slants far back, the magazine straight out to the left above it, a wooden hand guard behind the folded legs, a long bare barrel with a spike bayonet below. scoped: with its short scope, else its two sights stand up. rounds: 20 or 10, how long its magazine is. */
export const fg42E = { len: 96, butt: [0, -3.6, -40], grip: { at: [0, -8.4, -7.6], bar: [0, .99, .14], thick: 1.8 }, grip2: { at: [0, -1.8, 12], thick: 2.8 }, muzzle: 56, draw(k, { scoped = false, rounds = 20 } = {}) {
  const m = 'metal', side = (pts, th, slot = m, o = {}) => fin(k, pts, th, { m: slot, b: Math.min(.5, th * .16), ...o }), turn = (prof, slot = m, n = 8) => k.lathe(prof, { axis: 'z', n, m: slot }), at = (y, z, prof, slot, n) => k.at(0, y, z, () => turn(prof, slot, n)), box = (x, y, z, w, h, l, slot = m) => k.at(x, y, z, () => k.box(w, h, l, { m: slot, b: 0 }))
  // the butt spreads like a fish tail, with ribs pressed into it
  side([[-41, 4.2], [-39, 4.4], [-33, 2.4], [-28, 1.4], [-14, 1.6], [-14, -4.8], [-26, -4.8], [-31, -7], [-37, -12], [-39.6, -12.2], [-40.4, -8], [-39.4, -4], [-40.4, 0]], 3.8); k.one(() => { for (let i = 0; i < 4; i++) k.mirror(() => k.at(1.95, -3.4 + .2 * i, -37.4 + i * 2.1, () => k.box(.2, 10 - i * 1.7, .7, { m: 'ink', b: 0 }), [-.12, 0, 0])) })
  side([[-15, 2.2], [2, 2.4], [2, -5], [-15, -5]], 4.4); side([[-9, -4.8], [-3.4, -4.8], [-8.6, -12.4], [-14.4, -12.6]], 3, m, { b: .7 }); k.tube([[0, -4.8, -3.6], [0, -8.4, -2.8], [0, -8.8, 1], [0, -7.8, 3], [0, -4.8, 3.6]], .42, { m, n: 5, step: 2 }); k.tube([[0, -4.8, .2], [0, -6.4, 0], [0, -7.4, .8]], .4, { m, n: 5, step: 1 })
  // the well of the magazine and the magazine itself, out to the left
  box(3, -.4, -3.6, 3, 4, 9.6); const l = rounds > 10 ? 15 : 8; k.at(3.6 + l / 2, -.4, -3.6, () => { k.box(l, 2.6, 8.4, { m, b: 0 }); for (const z of [0]) k.at(0, 1.35, z, () => k.box(l * .84, .24, 1, { m: 'ink', b: 0 })); k.at(l / 2, 0, 0, () => k.box(.9, 3, 8.8, { m, b: 0 })) })
  box(-2.3, .2, -2, .4, 2, 6, 'ink'); k.at(-3.6, 1, 4, () => k.lathe([[0, -1.8], [.8, -1.6], [.8, 1.4], [0, 1.6]], { axis: 'x', n: 7, m }))
  // the hand guard of wood, waisted in the middle
  hide(k, form([[2, 1.7, -5.2, 2.6], [8, 1.7, -5.2, 2.7], [10.4, 1.4, -4.2, 2.4], [17.4, 1.4, -4.2, 2.4], [18.6, 1.7, -5.2, 2.7], [21, 1.7, -5.2, 2.6]].map(([z, a, b, w]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, 3])), { m: 'frame', n: 12, seg: 1 })
  at(0, 0, [[0, 20.6], [1.35, 20.6], [1.15, 26], [1.05, 49], [1.55, 49.4], [1.55, 56], [.7, 56], [.7, 55], [0, 55]]); at(-2.8, 0, [[0, 20.6], [.95, 20.6], [.95, 46], [.55, 46.4], [.55, 53], [0, 54.4]], m, 8)
  // the legs, folded forward along the barrel
  box(0, -2.4, 23, 4.6, 3, 2.4); k.mirror(() => k.at(1.9, -2.8, 0, () => { turn([[0, 23], [.62, 23], [.75, 45], [0, 45.4]], m, 6); k.at(0, 0, 45.6, () => k.box(1.2, 1.6, 2.4, { m, b: 0 })) }))
  box(0, -1, 45.4, 2.9, 5.2, 2.6); side([[44.6, 1], [46.4, 1], [46, 5.4], [45, 5.4]], 1)
  if (scoped) scope(k, 6.4, -4.4, 21, { r: 1.5 }); else { box(0, 3, -9, 2.6, 1.4, 3); side([[-9.8, 3.4], [-8.2, 3.4], [-8.4, 8.4], [-9.6, 8.4]], 1.5); at(8.6, 0, [[.5, -9.7], [1.2, -9.7], [1.2, -8.3], [.5, -8.3]], m, 8) }
  k.strap === null || k.at(0, 0, 0, () => { const L = [[-36, -11.4], [-26, -17], [-12, -20.4], [4, -19], [15, -12], [21.6, -5.4]]; k.tube(L.map(([z, y]) => [1.4, y, z]), .8, { m: 'frame', n: 4, step: 2 }) })
} }

// The glider man of the paratroop training battalion on the Gran Sasso, September 1943: a rimless bowl painted sand under a net of string, a jump smock of splinter cloth closed around the thighs with press studs, over sand coloured tropical trousers that bag over laced black jump boots.
// On his breast the carrier of the FG 42 in the same splinter cloth: four level pockets on each side. The first FG 42 at the ready: ribbed steel butt, a grip that slants far back, the magazine out to the left, both sights up.
models['de-inf-fallschirmjaeger-fg42'] = {
  family: 'de-paratroopers', real: true,
  paint: { main: '#aba686', panel: '#4c6a48', trim: '#bba97c', frame: '#6e4a36', metal: '#3b3c40', rubber: '#8f8564', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#7d6c5a' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.7, 1.82, .88], rot: [.26, .5, .1], right: [-1, -.82, .03], left: [.06, -1, .5] }, bones: { foot: [.8, .86, -.7], waist: 5.92, hip: [.54, 5.02], bow: .07, chest: .35 }, look: -.12,
    gun: held(fg42E, { bar: [-.33, .99, .14], back: [-.71, -.32, .63] }, { at: [0, -1.8, 13], bar: [.56, -.4, .83], back: [-.69, -.71, .13] }), coat: jumpSmock3({ breast: false, eagle: 'trim' }), legs: smockShorts(trousers({ m: 'trim', fat: .07, to: 1.5, puff: .13, wear: jumpBoots2(), boots: { m: 'metal', cap: false, lace: 'rubber' } })),
    head(k) { tiredFace(k, { who: 'c', beard: .3, tired: .7, look: -.3 }); helmets.para(k, { m: 'rubber', id: 72, dress: (q, H) => twineNet(q, H) }) },
    ...kit({ ammo: 'pistol', straps: false, tin: false, spade: null, bayonet: false, canvas: 'trim', felt: 'glass', extra: { chest: (k, S) => fg42Bandolier(k, S) } }),
  }),
}
