// Soviet airborne troops. In the winter of 1942 to 1943 their corps became ten Guards airborne divisions, which fought on the ground like infantry, in the warm clothes of men who were to jump.
// Here too: their padded jacket with the collar of fur, and quilted trousers.
import { around, BELT, button, cloth, coats, face, pen, skirt, soldier, surf, trunk } from './people.js'
import { lerp, unit } from '../../forms.js'
import { elbow, flat } from './us-dress.js'
import { rest } from './de-dress.js'
import { belt, flask, guardsBadge, sharovary, svt40, svtPouches } from './su-dress.js'
import { kneeling, looseSack, ushanka40 } from './su-partisans.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI

/** A wide collar of fur that stands at the neck and lies on the shoulders, its two points open in front; its edge and its surface are shaggy. In the man's units on the trunk S. m: its slot, h: how thick. */
export const furCollar = (k, S, { m = 'rubber', h = .1, id = 91 } = {}) => {
  const line = (V, t) => { const s = Math.min(1, Math.max(0, t)) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  const fold = [[.12, 2.13], [.42, 2.24], [.8, 2.35], [1.2, 2.43], [1.7, 2.49], [2.4, 2.52], [PI, 2.53]], edge = [[1.66, .2], [1.72, .44], [1.86, .7], [2.0, .98], [2.1, 1.45], [2.08, 2.25], [1.98, PI]]
  const at = (p, q, d = 0) => {
    const [a, y] = line(fold, q), [ye, ve] = line(edge, q), A = [Math.sin(a) * .47, y, .018 + Math.cos(a) * .44], shag = .02 * Math.sin(q * 61) + .014 * Math.sin(q * 97 + 1), u = S.to(ye - shag * p), B = S(u, ve, .04), n = S.normal(u, ve), o = unit([Math.sin(a), .8, Math.cos(a)]), g = unit(o.map((x, i) => lerp(x, n[i], p)))
    const r = Math.sin(Math.min(1, p * 1.06) * PI) ** .8 * .1 + (.011 * Math.sin(q * 47 + p * 9) + .009 * Math.sin(q * 83 - p * 14)) * Math.sin(p * PI); return A.map((x, i) => lerp(x, B[i], p) + g[i] * (r + d))
  }
  const Q = Array.from({ length: 25 }, (_, i) => i / 24)
  k.mirror(() => { surf(k, (p, q) => at(p, q, h), { m, ps: 6, qs: Q, id }); surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: Q, id }); surf(k, (p, q) => at(0, q, h * p - .1 * (1 - p)), { m, ps: 1, qs: Q, id }); surf(k, (p, q) => at(q, 0, h * p), { m, ps: 1, qs: 6, id }) })
}
/**
 * The padded winter jacket of the airborne troops and the ground crews of the air force: khaki cotton, smooth outside over thick wadding, buttons hidden under a strip, a slanting pocket on each side below the belt, a wide collar of brown fur that lies on the shoulders. m: cloth, fur: the collar, stud: its buttons, sides: where its pockets are drawn (1 left, -1 right; a raised thigh would pull one out of shape).
 */
export const furJacket = ({ m = 'main', fur = 'rubber', stud = 'frame', long = 1.34, fat = .11, sides = [1, -1], over } = {}) => {
  const A = coats.smock({ m, fat }), F = [[1.42, 1.3, .8, .55, .05, .12, .6], [1.42, -1.3, .8, -.55, .05, .12, .6], [.7, 1.3, .9, -.4, .055, .12, .6], [.66, -1.3, .9, .4, .055, .12, .6], [.26, .7, .8, -.12, .06, .11, .6], [.26, -.8, .8, .12, .06, .11, .6], [.3, 2.3, .9, -.2, .055, .12, .6], [.32, -2.3, .9, .2, .055, .12, .6]]
  return {
    upper: A.upper, fore(k, b, s) { const S = A.fore(k, b, s); elbow(k, S, s, m); pen(k, S, [[-b + .3, 0], [-b + .3, PI], [-b + .3, 2 * PI]], .018, { even: true, seg: 6 }); button(k, S, -b + .15, -1.9, { m: stud, r: .9 }); return S },
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: 65, folds: F, open: true })
      flat(k, S, [[2.1, -.14], [2.1, .13], [0, .12], [0, -.13]], { m, h: .03 }); for (const y of [1.5, .4]) pen(k, S, [[y, -.08], [y - .012, 0], [y, .08]], .014, { even: true, d: .05 })
      furCollar(k, S, { m: fur })
      pen(k, S, [[1.72, 1.9], [1.66, PI], [1.72, 2 * PI - 1.9]], .016, { even: true }); over?.(k, S); return S
    },
    pelvis(k) { const S = cloth(k, skirt(long, .1, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .05, .1, .6], [-.18, -2.3, .9, -.1, .055, .1, .6], [-.6, 2.4, .8, .3, .055, .12, .6], [-.64, -2.5, .8, -.3, .055, .12, .6]] }); flat(k, S, [[-.1, -.13], [-.1, .12], [-long + .03, .12], [-long + .03, -.13]], { m, h: .03 }); for (const s of sides) flat(k, S, [[-.4, s * 1.02], [-.38, s * 1.12], [-.86, s * 1.3], [-.88, s * 1.2]], { m, h: .025 }); return S },
  }
}
/** Trousers of quilted cotton in high boots: the cut of sharovary(), thicker, with upright seams. */
export const quiltedTrousers = ({ m = 'main' } = {}) => { const T = sharovary({ m, knees: false, fat: .07 }); return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); for (let i = 0; i < 8; i++) { const v = (i + .5) / 8 * 2 * PI; pen(k, S, [[-.35, v], [-a * .6, v + .03], [-a - .1, v]], .009, { even: true, d: .012, seg: 4 }) } return S } } }

/** The scout's knife of 1940 on the belt: black wooden handle with a small bent guard, black sheath with a metal tip. In centimetres from the belt. */
export const scoutKnife = (k, { m = 'metal', web = 'frame' } = {}) => k.at(0, 2, 1.4, () => { k.at(0, -5, -.6, () => k.box(2.4, 9, .8, { m: web, b: .2 })); k.lathe([[0, 9.4], [1.1, 9.0], [1.5, 7.2], [1.15, 4.2], [1.45, 1.4], [1.3, .2]].reverse(), { n: 9, m }); k.at(0, 0, 0, () => k.box(1.0, .6, 5.4, { m, b: .15 })); k.lathe([[0, -16.4], [.9, -15.6], [1.5, -12], [1.75, -.4]], { n: 9, m }); k.lathe([[1.8, -4.4], [1.85, -3], [1.8, -1.6]], { n: 9, m: web }) }, [0, 0, .12], [1, 1, .72])

// A rifleman of a Guards airborne division in the woods south of Lake Ilmen, February 1943: on one knee at the edge of a clearing, the SVT-40 ready over the raised thigh, he looks to his left and listens. The padded jacket with the fur collar and quilted trousers, a winter hat with the red star, high boots, the badge of the Guards; two pouches for the magazines, knife, and water bottle on the belt, the plain sack on his back. No parachute: these men went to the front on foot.
const KNEEL = kneeling({ bones: { chest: .3, bow: .12 } })
models['su-inf-guards-airborne'] = {
  family: 'su-airborne', real: true,
  paint: { main: '#8a8159', panel: '#7d7145', trim: '#8a1428', frame: '#5f3b27', metal: '#33312e', rubber: '#665038', glow: '#8a1428', accent: '#d5a07c', ink: '#15120f', glass: '#efece2' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.94, .5, 1.03], rot: [-.17, .84, .02], right: [-1.15, -.45, -.4], left: [.9, -.9, -.4], palm: [-.96, .1, .2] }, bones: KNEEL.bones, look: .42, more: KNEEL.more,
    gun: { ...svt40, grip2: { ...svt40.grip2, at: [0, -1.6, 24] } }, gunOptions: { strap: 'panel', sag: 9 },
    coat: KNEEL.coat(furJacket({ sides: [-1], over: (k, S) => guardsBadge(k, S, { gold: 'panel', red: 'trim', y: 1.36, v: -.46 }) })), legs: KNEEL.legs(quiltedTrousers(), { m: 'main', round: [.47, .49, .49] }),
    head(k) { face(k, { who: 'd', beard: .5, tired: .7, look: .15 }); ushanka40(k) },
    belt(k, S) { belt(k, S); svtPouches(k, S, { sides: [-1, 1] }); flask(k, S, { at: -.32 }); rest(k, S, BELT, around(S, BELT, .27), () => scoutKnife(k), { w: 5, h: 22, off: .4 }) },
    back: (k, S) => looseSack(k, S, { m: 'panel', y: 1.66 }),
  }),
}
