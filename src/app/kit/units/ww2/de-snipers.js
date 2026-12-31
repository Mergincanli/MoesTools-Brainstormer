// German snipers. Also the scope and the straw of the Gewehr 43, for whoever carries it.
import { soldier, trousers, wraps, guns, scope } from './people.js'
import { held, tiredFace } from './de-dress.js'
import { MARSH, armySmock, dyed, marshHood, strawBunch, strawRing } from './de-dress-special.js'

export const models = {}
const PI = Math.PI

/** The Gewehr 43 of a sniper: the short thick scope ZF 4 high over the trigger, on a mount that is clamped to the right side of the receiver, straw tied around the barrel (tuft: false without). */
export const sniperG43 = { ...guns.g43, draw(k, { tuft = true, ...o } = {}) {
  guns.g43.draw(k, o); scope(k, 7.8, -2, 17, { r: 1.8, x: -.2 }); const box = (x, y, z, w, h, l) => k.at(x, y, z, () => k.box(w, h, l, { m: 'metal', b: .3 }))
  box(-2.3, 2, -1.6, 1.3, 4.6, 7.4); box(-1.9, 5.2, -4, 1.4, 3.2, 1.8); box(-1.9, 5.2, .8, 1.4, 3.2, 1.8); k.tube([[-3.1, 2.4, 1], [-3.7, 1.2, -1], [-3.7, .6, -5]], .5, { m: 'metal', n: 5, step: 2 }); k.at(-.2, 10, -2, () => k.lathe([[1.3, 0], [1.3, 1.4], [0, 1.6]], { n: 8, m: 'metal' }))
  if (tuft) k.at(0, 0, 66, () => strawBunch(k, { cord: 'frame' }))
} }

// A marksman of an army sniper course, winter 1943 to 1944: the hood of his marsh cloth smock drawn up over the field cap and tied under the chin, so that it bags around his face; the slit on the breast tied with a cord, the waist drawn in with another, no belt over it; knitted gloves; long straw hung around his thighs and tied to the barrel.
// The Gewehr 43 at his eye: ten round box, wood that ends far behind the muzzle, the short scope high on the right side of the receiver.
models['de-inf-sniper-g43'] = {
  family: 'de-snipers', real: true,
  paint: { main: '#a39b78', panel: '#4f5f3f', trim: '#c3b27c', frame: '#70432f', metal: '#3b3c40', rubber: '#636a5d', glow: '#ffffff', accent: '#dba983', ink: '#15120f', glass: '#ffffff' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.71, 1.8, .87], rot: [.06, .36, .05], right: [-1, -.53, -.23], left: [-.05, -1, .5] }, bones: { waist: 5.66, hip: [.55, 4.76], foot: [.84, 1.12, -.94], bow: .1, chest: .4 }, look: .1, glove: 'rubber',
    gun: held(sniperG43, { bar: [-.35, .76, .65], back: [-.43, -.69, .58] }, { at: [0, -.6, 25], bar: [.56, -.4, .83], back: [-.54, -.84, -.04] }), coat: armySmock({ belt: false, rain: 'panel' }),
    legs: (T => ({ ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); strawRing(k, (v, p) => { const u = S.to(-.5 - 1.8 * p), w = v * 2 * PI, n = S.normal(u, w); return [S(u, w), n] }); return S } }))(trousers({ m: 'rubber', to: 1.5, fat: .03, boots: { m: 'metal' }, wear: wraps.anklets({ m: 'panel', strap: 'metal' }) })),
    head(k) { k.at(0, -.04, .06, () => { tiredFace(k, { who: 'a', beard: .3 }); marshHood(k) }, [.1, 0, .1]) },
    chest(k) { dyed(k, [[-2.84, .02, .42, .44, .5, 2], [-2.6, -.02, .56, .5, .66, 2], [-2.3, -.02, .84, .62, .68, 2.2], [-2.02, -.02, 1.12, .74, .78, 2.3]], { m: 'main', n: 18, seg: 1, id: 65 }, { pat: MARSH, ink: { b: 'frame', g: 'panel' }, rain: 'panel', move: [40, 30] }) },
  }),
}
