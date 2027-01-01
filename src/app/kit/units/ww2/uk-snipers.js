// British marksmen: the man of the winter of 1940 who lies behind the Boys rifle. Also the flat helmet in its cover of sacking, for whoever wants it. The dress of all is in uk-dress.js, the leather jerkin in uk-engineers.js, the rifle in uk-rifle-section.js.
// In metres where men lie, inside real(): +X is the left of the rifle, +Z where it points, y = 0 the ground.
import { real, M } from './rolling.js'
import { BELT, around, chinStrap, cm, face, hang, ribbon, round, shell } from './people.js'
import { spare } from './de-grw-34.js'
import { inCm } from './de-mg-team.js'
import { posed } from './us-mortar.js'
import { boys } from './uk-rifle-section.js'
import { jerkin } from './uk-engineers.js'
import * as D from './uk-dress.js'

export const models = {}
const PI = Math.PI

/** The flat helmet in a cover of sacking, as the men in France sewed it in the winter of 1940: a seam from side to side and one from front to back, the hem puckered over the brim, loops of cloth for twigs. In the frame of head(k), in place of D.mk2. m: the sacking, web: the chin strap. */
export const mk2Sacking = (k, { m = 'panel', web = 'trim', tilt = .06, loops = [[.35, .5], [1.5, .56], [2.6, .5], [3.7, .52], [4.8, .56], [5.75, .48], [.95, .3], [3.1, .28], [5.2, .3]], id = 77 } = {}) => cm(k, () => {
  const puff = a => .25 * Math.sin(a * 9 + 1) + .16 * Math.sin(a * 14), H = shell(k, { top: 29.4, e: 2.05, z: -.6, tilt, bend: 1.3, m, id, bead: .5, size: a => [round(20.1, 19.7, 19.3)(a) + puff(a), round(11.5, 10.7, 11.7)(a)], rim: a => [round(17.5, 16.6, 16.4)(a), round(4.5, 4.1, 4.5)(a)] })
  const on = (a, t, d) => { const n = H.normal(a, Math.min(t, .97)); return [H(a, t).map((x, i) => x + n[i] * d), n] }, line = (P, w, d = .1) => ribbon(k, P.map(([a, t]) => on(a, t, d)), w, .04, { m: 'ink', id })
  for (const a of [0, PI / 2, PI, -PI / 2]) line([.02, .2, .4, .6, .74, .86, .97].map((t, i) => [a + .03 * Math.sin(i * 2 + a), t]), .16)
  // small folds where the cloth goes over the edge of the bowl and is drawn in under the brim
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + .12 * Math.sin(i * 5), t = .98 - .1 - .07 * (i * 7 % 3); line([[a, .985], [a + .03, (t + .985) / 2], [a + .02 * (i % 3), t]], .13) }
  chinStrap(k, { m: web, y: 15.5, x: 8.8 }); loops.forEach(([a, t], i) => { const s = i % 2 ? .1 : -.08, P = [-1, -.6, 0, .6, 1].map((q, j) => { const [p, n] = on(a + q * .16, t + q * s * .5, .1); return [p.map((x, c) => x + n[c] * [0, .5, .75, .5, 0][j]), n] }); ribbon(k, P, 1.7, .25, { m, id: 78 }) })
})

/** The Boys on its leg: where its middle is, in metres. */
const LAIR = [0, .194, 0]
/** How he lies behind it: his right shoulder in the pad, his cheek at the left of the butt, his legs apart. */
export const LYING = {
  at: [.185, .137, -.8], turn: -.12, tip: 1.44, lean: 1.48, twist: -.15, look: .116, nod: .17, tilt: .34,
  legs: [{ at: [.62, .07, -1.56], knee: [1, -.1, 0], toe: [.8, -.35, -.6], up: [.3, -.5, .8] }, { at: [.06, .07, -1.62], knee: [-1, -.1, .2], toe: [-.8, -.35, -.6], up: [-.3, -.5, .8] }],
  arms: [{ at: [0, .059, -.294], bar: [-.3, .75, -.66], back: [.68, .62, .4], on: [.4, .12, -.5], r: 2 }, { at: [0, .06, -.03], bar: [0, .91, -.41], back: [-.71, .29, .64], on: [-.34, .06, -.34], r: 1.8, trigger: true }],
}

// A private of the infantry on the Belgian border of France, January 1940, on his belly behind the Boys: its one leg stands on its foot before him, the pad in his right shoulder, his left hand on the handle under the butt. The jerkin over his battledress, the flat helmet in a cover of sacking, collar shut, knitted gloves, small pack with the rolled gas cape. Without a telescope: the army had none for this rifle.
models['uk-inf-sniper-boys'] = {
  family: 'uk-snipers', real: true,
  paint: { main: '#6a5c42', panel: '#75694a', trim: '#a69c77', frame: '#573b27', metal: '#34383c', rubber: '#8d8f88', glow: '#ffffff', accent: '#d6a482', ink: '#15120f', glass: '#b0904a' },
  build(rig) {
    const tur = rig.node(null, [0, 0, 0]), g = rig.add('main', tur, k => real(k, () => k.at(...LAIR, () => inCm(spare(k), () => boys.draw(k, { steel: 'rubber', leg: .75 })))))
    rig.add('turret', tur, k => real(k, () => posed(k, {
      glove: 'main', coat: jerkin({ shut: true, edge: 'frame' }), legsOf: { ...D.serge({ pockets: false }), cloth: 'main' },
      head(k) { face(k, { who: 'd', beard: .6, tired: .9 }); mk2Sacking(k) },
      belt(k, S) { D.belt37(k, S, { d: 2.6 }); hang(k, S, BELT - .04, around(S, BELT, .68), () => D.bottle37(k, { m: 'main' }), { off: 3 }) },
      chest(k, S) { D.straps37(k, S, { d: 1.9, corner: [.7, 1.8, -.96] }); k.mirror(() => hang(k, S, .74, 1.0, () => D.pouch37(k), { off: .3 })) },
      back: (k, S) => hang(k, S, 1.74, PI, () => { D.pack37(k); k.at(0, 5.4, 6, () => D.capeRoll(k)) }, { off: 1 }), ...LYING,
    })))
    rig.main = { ...g, mouth: [[0, LAIR[1] * M, 1.16 * M]] }
    return { tur }
  },
}
