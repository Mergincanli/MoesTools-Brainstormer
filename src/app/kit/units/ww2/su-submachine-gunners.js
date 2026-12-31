// Soviet submachine gunners: whole companies armed with the PPSh.
import { around, BELT, button, cloth, coats, gear, guns, hang, helmets, patch, pen, shoulderBoard, skirt, soldier, surf, trousers, trunk, wraps } from './people.js'
import { lerp } from '../../forms.js'
import { elbow, fieldFace, flat, seam } from './us-dress.js'

export const models = {}
const PI = Math.PI

/**
 * The tunic of 1943 for the ranks: pulled over the head, a standing collar with two buttons and a white band sewn inside, three buttons on a hidden-edge strip down to the breast, no pockets, field boards on the shoulders with a red edge, cuffs with one seam and two buttons, a long skirt under the belt.
 */
export const tunic43 = ({ m = 'main', edge = 'glow', stud = 'trim', white = 'glass', long = 1.5, fat = .045 } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper: A.upper,
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .36; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .018, { even: true, seg: 6 }); for (const h of [.09, .24]) button(k, S, y - h, -1.9, { m: stud, r: .7 }); return S },
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: 65, folds: [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.24, .6, .7, .12, .045, .1], [.26, -.65, .7, -.12, .045, .1], [.3, 2.3, .9, -.2, .05, .11, .7], [.32, -2.3, .9, .2, .05, .11, .7]], open: true })
      // the standing collar, the white band just above its edge, its open front edge and two buttons
      const at = (p, q, d) => { const a = q * 2 * PI, c = Math.cos(a), r = lerp(.52, .445, p) + d; return [Math.sin(a) * r, lerp(2.13, 2.5, p) - lerp(.1, .13, p) * c, -.01 + c * (r - .02)] }
      k.one(() => { surf(k, (p, q) => at(p, q, .03), { m, ps: 2, qs: 22 }); surf(k, (p, q) => at(1, q, .03 - .05 * p), { m, ps: 1, qs: 22 }); surf(k, (p, q) => at(1 - p, q, -.02), { m, ps: 2, qs: 22 }) })
      surf(k, (p, q) => { const v = at(1, q, .005 - .015 * p); v[1] += .035 * (1 - p); return v }, { m: white, ps: 1, qs: 22 })
      k.at(.02, 0, 0, () => { for (const p of [.22, .74]) { const [, y, z] = at(p, 0, .03); k.at(.03, y, z, () => k.lathe([[.036, 0], [.03, .028], [0, .03]], { axis: 'z', n: 7, m: stud })) } })
      flat(k, S, [[2.14, -.1], [2.14, .12], [1.02, .1], [1.02, -.09]], { m, h: .035 }); seam(k, S, [[1.12, -.09], [1.12, .1]]); for (const y of [1.98, 1.6, 1.22]) button(k, S, y, .01, { m: stud, r: .8, d: .04 })
      k.mirror(() => shoulderBoard(k, S, { m, edge, stud, w: 5.4 })); pen(k, S, [[1.86, 1.9], [1.78, PI], [1.86, 2 * PI - 1.9]], .017, { even: true }); return S
    },
    pelvis(k) { return cloth(k, skirt(long, .17, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.6, .7, .7, .35, .05, .11], [-.62, -.8, .7, -.35, .05, .11], [-.66, 2.4, .8, .3, .05, .11], [-.7, -2.5, .8, -.3, .05, .11], [-1.1, 1.5, .7, .3, .04, .11], [-1.1, -1.5, .7, -.3, .04, .11]] }) },
  }
}
/** The wide trousers of the ranks, very full at hip and thigh and close at the knee, with a second layer of cloth on the knees (knees: its slot, null for none), tucked into black boots. */
export const sharovary = ({ m = 'main', boot = 'metal', knees = m } = {}) => {
  const J = wraps.jackboots({ m: boot }), o = { id: 67, d: .028, size: .3 }
  const T = trousers({ m, cut: 'full', fat: .03, to: .6, puff: .1, boots: { m: boot, cap: false, laces: false }, wear: Object.assign((k, b, s, S) => { if (S && knees) patch(k, S, [[.26, -.84], [.26, .84], [-.34, .78], [-.42, .5], [-.42, -.5], [-.34, -.78]], knees, o); J(k, b, s) }, { foot: J.foot, boots: J.boots }) })
  return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); if (knees) patch(k, S, [[-a + .42, -.7], [-a + .5, -.4], [-a + .5, .4], [-a + .42, .7], [-a - .22, .84], [-a - .22, -.84]], knees, o); return S } }
}

// A private of a company of submachine gunners in a rifle regiment, Belarus, summer 1944, on the march to the next village: the plain round helmet, a sun-bleached tunic with a standing collar and shoulder boards edged in raspberry red, wide trousers in black boots, a brown leather belt with a round drum pouch, spade and water bottle, the tent cape rolled over the left shoulder, and the PPSh-41 with its drum across the breast.
models['su-inf-smg-regular'] = {
  family: 'su-submachine-gunners', real: true,
  paint: { main: '#9c8d61', panel: '#6f6b48', trim: '#8d7c48', frame: '#643e29', metal: '#34322e', rubber: '#4b5139', glow: '#86102a', accent: '#d8a581', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.66, .62, 1.0], rot: [-.42, .98, .1], right: [-.7, -.6, -.9], left: [.8, -1, -.05], palm: [-1, .1, 0] }, bones: { foot: [.56, .95, -.7], bow: .05 }, look: .02,
    gun: guns.ppsh41, coat: tunic43(), legs: sharovary(),
    head(k) { fieldFace(k, { who: 'd', stubble: .9 }); helmets.ssh40(k, { web: 'trim', id: 72 }) },
    belt(k, S) {
      gear.belt(k, S, { m: 'frame', w: 4.4, buckle: 'prong' }); hang(k, S, BELT - .1, around(S, BELT, .16), () => gear.drumPouch(k, { m: 'panel', web: 'frame' }), { off: .6 })
      hang(k, S, BELT - .05, around(S, BELT, -.33), () => gear.spade(k, { m: 'panel' }), { off: .6 }); hang(k, S, BELT - .1, around(S, BELT, .38), () => gear.flask(k, { m: 'panel', cap: 'metal' }), { off: .6 })
    },
    chest: (k, S) => gear.capeRoll(k, S, { m: 'panel', tie: 'frame' }),
  }),
}
