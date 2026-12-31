// A real head, real hands and real boots for the soldiers of World War II, in centimetres. The numbers are in body-data.js.
// Faces are different people: one head whose nose, brow, jaw and cheeks change. Hands: five ways to hold something.
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import * as data from './body-data.js'

const bell = x => Math.exp(-x * x), clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, read = {}
/** The places and the corners of one of the shapes. */
function shape(name) {
  if (!read[name]) { const d = data[name], v = new Int16Array(raw(d.v)), f = new Uint16Array(raw(d.f)); read[name] = { V: Array.from({ length: d.n }, (_, i) => [v[i * 3] / 100, v[i * 3 + 1] / 100, v[i * 3 + 2] / 100]), F: Array.from({ length: d.t }, (_, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]]) } }
  return read[name]
}
const normals = (V, F) => { const N = V.map(() => [0, 0, 0]); for (const t of F) { const n = cross(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); for (const i of t) for (let q = 0; q < 3; q++) N[i][q] += n[q] } return N.map(n => unit(n)) }

/** The five ways: grip (all fingers around a bar), trigger (the first finger along a trigger), hold (around something thicker), fist, open. The bar runs along Y through 0, the back of the hand is at +X, the wrist at -Z, the thumb at the top: a left hand. bar: how thick it is, as a radius. */
const WIDE = { GRIP: 2, TRIGGER: 2, HOLD: 2.7, FIST: 1.2, OPEN: 2 }
export function handShape(way, bar) {
  const name = way.toUpperCase(), { V, F } = shape(name), d = (bar ?? WIDE[name]) - WIDE[name]
  // a thicker or thinner bar moves the palm out and opens the fingers a little
  const W = V.map(([x, y, z]) => { const open = clamp((z - .5) / 3, 0, 1) * (1 - clamp((x - .5) / 3.5, 0, 1)); return [x + d * (1 - 1.9 * open), y, z + d * open * .5] })
  return { V: W, F, N: normals(W, F) }
}

/** The upper of a laced boot of the left foot, from the ankle: toes to +Z, its outer side at +X. The street is at y = -10.6; sole and heel come below it. top: where its shaft ends. */
export function bootShape(top = 7.5) {
  const { V, F } = shape('BOOT'), W = V.map(([x, y, z]) => [x - .6 * clamp(z / 10, 0, 1), y > 7 ? top : Math.min(y - 1.05 * clamp(z / 11, 0, 1), top), z]); return { V: W, F, N: normals(W, F) }
}
/** The outline of its sole: [x, z]. */
export const SOLE = [[1.2, -7.0], [3.9, -5.6], [5.2, -2.4], [5.2, 2], [5.1, 6.5], [5.8, 10.5], [6.3, 14.5], [5.6, 18.6], [3.4, 21.6], [.4, 22.9], [-2.6, 22.2], [-4.9, 19.4], [-5.6, 15], [-4.4, 10], [-3.1, 5.5], [-3.1, 1], [-3.2, -2.4], [-1.9, -5.8]]

/** What makes a face: how strong its nose, brow, eyes that lie deep, jaw, chin, hollow cheeks and thin lips are, from 0 to about 1.2 (the jaw may be below 0: narrow). */
export const FACES = {
  a: { nose: .8, brow: .6, eye: .5, jaw: .25, chin: .5, cheek: .45, lips: .7 },
  b: { nose: .55, brow: .9, eye: .7, jaw: .7, chin: .75, cheek: .15, lips: .8 },
  c: { nose: 1.1, brow: .4, eye: .5, jaw: -.35, chin: .35, cheek: .8, lips: .6 },
  d: { nose: .3, brow: .5, eye: .4, jaw: .4, chin: .2, cheek: -.2, lips: .4 },
}
export function headShape(face = 'a') {
  const o = typeof face === 'object' ? { ...FACES.a, ...face } : FACES[face] ?? FACES.a, { V, F } = shape('HEAD')
  const W = V.map(([x, y, z]) => {
    const X = Math.abs(x), s = Math.sign(x), fr = clamp((z - 1) / 4, 0, 1); let w
    w = bell((y - 9.4) / 2.2) * bell(x / 2.6) * fr * o.nose; x -= s * X * w * .45; z += w * .35
    z += bell((y - 12.4) / 2) * bell(x / 1.3) * fr * o.nose * .75
    z += o.brow * bell((y - 15.3) / .95) * bell(x / 4.6) * fr * .75
    z -= o.eye * bell((X - 3.2) / 1.7) * bell((y - 13.6) / 1) * fr * .45
    x += s * bell((y - 4.6) / 3) * clamp((X - 2) / 3, 0, 1) * o.jaw
    w = bell((y - 2.6) / 1.8) * bell(x / 2.8) * fr * o.chin; z += w; y -= w * .35
    w = bell((y - 7.6) / 2) * bell((X - 5.2) / 1.7) * fr * o.cheek; x -= s * w; z -= w * .5
    z -= bell((y - 6.2) / 1.3) * bell(x / 3) * fr * o.lips * .4
    return [x, y, z]
  }), N = normals(W, F)
  /** The skin at x and y, seen from the front. */
  const front = (x, y) => { let best = [x, y, -99]; for (const [a, b, c] of F) { const A = W[a], B = W[b], C = W[c]; if (Math.max(A[2], B[2], C[2]) < 0) continue; const d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(d) < 1e-9) continue; const p = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / d, q = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / d, r = 1 - p - q; if (p > -.01 && q > -.01 && r > -.01) { const z = p * A[2] + q * B[2] + r * C[2]; if (z > best[2]) best = [x, y, z] } } return best }
  return { V: W, F, N, front, eye: [3.41, 13.44, 6.55 - o.eye * .3] }
}
export { bell, clamp, cross, dot, lerp, sub, unit }
