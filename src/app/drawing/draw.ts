// Draws a unit from above on a canvas, from its parts: the running gear, the hull, every gun and every piece of gear.
// x points forwards. One size step is one hull of 120 by 74.
import type { Card } from '../../core/card.ts'
import type { Build, WorkshopData } from '../../core/workshop.ts'
import type { DrawnPart, DrawnUnit, DrawOptions, Flavour, Paint, Point, Side } from './types.ts'

export type { DrawnUnit } from './types.ts'

export const PAINT: Record<Side, Paint> = {
  soviet: { base: '#93402f', dark: '#5a241b', light: '#b9604a', trim: '#e9b949', glow: '#ffd76a' },
  allied: { base: '#5b83a8', dark: '#2f4c67', light: '#8fb4d3', trim: '#f3f6f8', glow: '#8fe3ff' },
  dummy: { base: '#a8895a', dark: '#6b5533', light: '#c7aa79', trim: '#f0e6cf', glow: '#fff2cf' },
  empire: { base: '#4a4072', dark: '#292244', light: '#7467a6', trim: '#e2523d', glow: '#ffb37a' },
}

const INK = '#16181c'
const STEEL = '#4c5159'
const IRON = '#767d87'
const RUB = '#24272c'

export const SHOT = {
  fire: '#ff8a2a',
  electric: '#7fdcff',
  energy: '#ff5c7a',
  cryo: '#bff0ff',
  toxic: '#9be33d',
  sonic: '#e6e1ff',
  psionic: '#d68bff',
  emp: '#7fb0ff',
  repair: '#6be08a',
  kinetic: '#ffe08a',
  'armour-piercing': '#ffd05a',
  explosive: '#ffb347',
  melee: '#ffffff',
}

const SIZE: Record<string, number> = { tiny: .58, small: .76, medium: 1, large: 1.2, huge: 1.45 }
const HULLS = /hull-turret|casemate|open-mount|box-carrier|multi-turret|launcher-rack/

/** A walker or a soldier turns whole to where it aims. A hull and a beast do not. */
export const turnsWhole = (u: Pick<DrawnUnit, 'cls' | 'plan'>) => ['walker', 'infantry'].includes(u.cls) && !HULLS.test(u.plan) && u.plan !== 'beast'

/** How large the unit is drawn, against a hull of medium size. */
export const scaleOf = (u: Pick<DrawnUnit, 'cls' | 'size'>) => (u.cls === 'infantry' ? .62 : u.cls === 'drone' ? .7 : 1) * (SIZE[u.size] ?? 1)

/** Fills the path, then draws its edge; null leaves either out. */
const fillAndStroke = (g: CanvasRenderingContext2D, fill: string | null, edge: string | null, width: number) => {
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (edge) {
    g.strokeStyle = edge
    g.lineWidth = width
    g.stroke()
  }
}

/** A closed shape through the points. */
const poly = (g: CanvasRenderingContext2D, pts: readonly Point[], fill: string | null, edge: string | null = INK, width = 2.4) => {
  g.beginPath()
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y))
  g.closePath()
  fillAndStroke(g, fill, edge, width)
}

/** A box with round corners. */
const box = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string | null, edge: string | null = INK, lw = 2.4) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  fillAndStroke(g, fill, edge, lw)
}

/** A circle. */
const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | null, edge: string | null = INK, lw = 2.4) => {
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  fillAndStroke(g, fill, edge, lw)
}

/** A line through the points, with round ends and corners. */
const line = (g: CanvasRenderingContext2D, pts: readonly Point[], color: string, w: number) => {
  g.beginPath()
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y))
  g.strokeStyle = color
  g.lineWidth = w
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.stroke()
}

/** Draws f moved to (x, y) and turned by a. */
const at = (g: CanvasRenderingContext2D, x: number, y: number, a: number, f: () => void) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  f()
  g.restore()
}

/** A rod with a dark edge along x, such as a gun's tube. */
const bar = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, r = 2) => {
  line(g, [[x + r, y], [x + w - r, y]], INK, h + 4.6)
  line(g, [[x + r, y], [x + w - r, y]], fill, h)
}

/** A gun that points along x from 0. Gives back where the shot leaves. */
export function barrel(g: CanvasRenderingContext2D, kind: string | undefined, p: Paint, t = 0, k = 1) {
  g.save()
  g.scale(k, k)
  let end = 60
  switch (kind) {
    case 'rifle':
      bar(g, 0, 0, 46, 5, STEEL)
      box(g, 6, -5, 14, 10, 2, IRON)
      end = 50
      break
    case 'mg':
      for (const y of [-5, 0, 5]) bar(g, 0, y, 46, 3, IRON)
      box(g, 0, -9, 16, 18, 3, STEEL)
      box(g, 42, -8.5, 6, 17, 2, STEEL)
      end = 50
      break
    case 'shotgun':
      bar(g, 0, -4, 34, 6, STEEL)
      bar(g, 0, 4, 34, 6, STEEL)
      poly(g, [[30, -9], [42, -12], [42, 12], [30, 9]], IRON)
      end = 42
      break
    case 'long':
      bar(g, 0, 0, 92, 5, STEEL)
      box(g, 84, -6, 12, 12, 2, IRON)
      box(g, 6, -7, 20, 14, 3, IRON)
      dot(g, 20, -9, 4, p.glow)
      end = 98
      break
    case 'auto':
      bar(g, 0, -5, 58, 5, STEEL)
      bar(g, 0, 5, 58, 5, STEEL)
      for (const y of [-5, 5]) box(g, 50, y - 5, 12, 10, 2, IRON)
      box(g, 0, -11, 18, 22, 3, STEEL)
      end = 64
      break
    case 'cannon':
      bar(g, 0, 0, 74, 10, STEEL)
      box(g, 28, -8, 16, 16, 3, IRON)
      box(g, 66, -9, 14, 18, 2, STEEL)
      line(g, [[73, -8], [73, 8]], INK, 2)
      end = 82
      break
    case 'mortar':
      box(g, 0, -15, 40, 30, 6, STEEL)
      dot(g, 40, 0, 15, IRON)
      dot(g, 40, 0, 9, INK)
      end = 44
      break
    case 'rockets':
      box(g, -6, -19, 50, 38, 4, p.dark)
      for (const y of [-11, 0, 11]) {
        for (const x of [36]) {
          dot(g, x + 6, y, 4.6, INK)
          dot(g, x + 4, y, 3, p.trim, null)
        }
      }
      line(g, [[6, -18], [6, 18]], INK, 2)
      end = 48
      break
    case 'missiles':
      for (const y of [-10, 10]) {
        box(g, -4, y - 8, 52, 16, 4, p.dark)
        poly(g, [[44, y - 5], [56, y], [44, y + 5]], p.trim)
      }
      end = 58
      break
    case 'flak':
      for (const [y, l] of [[-12, 56], [-4, 62], [4, 62], [12, 56]] as const) bar(g, 0, y, l, 4, STEEL)
      box(g, 0, -17, 16, 34, 3, IRON)
      end = 66
      break
    case 'flame':
      bar(g, 0, 0, 40, 9, STEEL)
      poly(g, [[36, -5], [50, -10], [50, 10], [36, 5]], IRON)
      dot(g, 56 + Math.sin(t * 9) * 2, 0, 5, '#ff9a3a', null)
      dot(g, 56, 0, 2.6, '#ffe9a8', null)
      end = 56
      break
    case 'tesla':
      bar(g, 0, 0, 40, 7, STEEL)
      for (const x of [12, 22, 32]) box(g, x, -11 + x / 6, 6, 22 - x / 3, 3, '#c98f4f')
      dot(g, 50, 0, 9, '#dfe7ee')
      for (let i = 0; i < 3; i++) {
        const a = t * 7 + i * 2.1
        line(g, [
          [50 + Math.cos(a) * 9, Math.sin(a) * 9],
          [50 + Math.cos(a + .5) * 15, Math.sin(a + .5) * 15],
          [50 + Math.cos(a + .1) * 19, Math.sin(a + .1) * 19],
        ], SHOT.electric, 1.8)
      }
      end = 58
      break
    case 'laser':
      box(g, 0, -8, 42, 16, 5, STEEL)
      bar(g, 40, 0, 16, 6, IRON)
      dot(g, 58, 0, 5.4, '#ff5c7a')
      line(g, [[8, -4], [34, -4]], '#ff8fa4', 2.4)
      end = 62
      break
    case 'prism':
      bar(g, 0, 0, 36, 7, STEEL)
      poly(g, [[34, 0], [48, -14], [66, 0], [48, 14]], '#d9f4ff')
      line(g, [[48, -13], [48, 13]], '#8ccbe6', 2)
      line(g, [[35, 0], [65, 0]], '#8ccbe6', 1.6)
      end = 66
      break
    case 'cryo':
      bar(g, 0, 0, 42, 8, '#a9cfe2')
      for (const x of [10, 20, 30]) box(g, x, -9, 5, 18, 2, '#e9f8ff')
      poly(g, [[40, -6], [54, -11], [54, 11], [40, 6]], '#d4f1ff')
      end = 56
      break
    case 'plasma':
      bar(g, 0, 0, 34, 9, STEEL)
      for (const s of [-1, 1]) {
        line(g, [[30, s * 5], [44, s * 13], [58, s * 6]], INK, 7)
        line(g, [[30, s * 5], [44, s * 13], [58, s * 6]], IRON, 3.4)
      }
      dot(g, 47, 0, 7.5 + Math.sin(t * 5), '#ff7fd0')
      dot(g, 47, 0, 3.4, '#fff', null)
      end = 60
      break
    case 'dish':
      bar(g, 0, 0, 30, 8, STEEL)
      g.beginPath()
      g.ellipse(38, 0, 9, 20, 0, 0, 7)
      fillAndStroke(g, p.light, INK, 2.4)
      g.beginPath()
      g.ellipse(40, 0, 4.5, 12, 0, 0, 7)
      g.fillStyle = INK
      g.fill()
      dot(g, 45, 0, 3.4, p.glow)
      end = 48
      break
    case 'blades':
      for (const s of [-1, 1]) {
        at(g, 8, s * 12, s * -.12 + Math.sin(t * 3 + s) * .05, () => {
          bar(g, 0, 0, 22, 8, STEEL)
          poly(g, [[20, -5], [66, -4], [76, 2], [62, 6], [20, 6]], '#dfe4ea')
          line(g, [[24, 4], [62, 4]], '#ffffff', 1.6)
        })
      }
      end = 74
      break
    case 'chem':
      dot(g, 4, -14, 8, '#7fae3a')
      dot(g, 4, 14, 8, '#7fae3a')
      bar(g, 0, 0, 40, 8, STEEL)
      poly(g, [[36, -4], [50, -11], [50, 11], [36, 4]], '#b8d977')
      end = 52
      break
    case 'thrower':
      box(g, 0, -13, 34, 26, 5, STEEL)
      dot(g, 36, 0, 12, IRON)
      dot(g, 38, 0, 7, '#c23b2e')
      dot(g, 36, 0, 2.4, p.trim, null)
      end = 46
      break
    case 'bombs':
      for (const y of [-11, 0, 11]) {
        g.beginPath()
        g.ellipse(16, y, 15, 5, 0, 0, 7)
        fillAndStroke(g, '#5d6a48', INK, 2.2)
        line(g, [[3, y - 4], [3, y + 4]], INK, 2.4)
      }
      end = 20
      break
    case 'drain':
      bar(g, 0, 0, 34, 8, STEEL)
      poly(g, [[30, -5], [52, -16], [46, 0], [52, 16], [30, 5]], '#8c2f5b')
      dot(g, 44, 0, 4.4, '#ff86b9')
      end = 52
      break
    case 'rail':
      for (const s of [-1, 1]) bar(g, 0, s * 6, 86, 4, STEEL)
      for (const x of [16, 34, 52, 70]) box(g, x, -10, 6, 20, 2, IRON)
      line(g, [[12, 0], [84, 0]], p.glow, 2.6)
      end = 90
      break
    case 'magnet':
      bar(g, 0, 0, 26, 9, STEEL)
      line(g, [[50, -13], [34, -13], [27, 0], [34, 13], [50, 13]], INK, 13)
      line(g, [[50, -13], [34, -13], [27, 0], [34, 13], [50, 13]], '#cf3b34', 8)
      for (const s of [-1, 1]) line(g, [[47, s * 13], [52, s * 13]], '#eef1f4', 8)
      end = 56
      break
    case 'orb':
      bar(g, 0, 0, 26, 8, STEEL)
      for (const s of [-1, 1]) line(g, [[24, s * 4], [34, s * 14], [52, s * 14]], INK, 4)
      dot(g, 42, 0, 10, '#b06be0')
      dot(g, 42 + Math.cos(t * 3) * 3, Math.sin(t * 3) * 3, 4, '#f1dcff', null)
      end = 56
      break
    case 'drones':
      box(g, -8, -20, 46, 40, 5, p.dark)
      for (const [x, y] of [[4, -9], [4, 9], [24, -9], [24, 9]] as const) {
        dot(g, x, y, 6.4, IRON)
        dot(g, x, y, 2.4, p.glow, null)
      }
      end = 40
      break
    case 'arm':
      at(g, 0, 0, Math.sin(t * 1.3) * .15, () => {
        bar(g, 0, 0, 30, 7, '#e2a23a')
        at(g, 30, 0, .35, () => {
          bar(g, 0, 0, 24, 6, '#e2a23a')
          line(g, [[24, 0], [32, -7]], INK, 4.4)
          line(g, [[24, 0], [32, 7]], INK, 4.4)
        })
        dot(g, 30, 0, 5, STEEL)
      })
      end = 56
      break
    default:
      bar(g, 0, 0, 60, 8, STEEL)
  }
  g.restore()
  return end * k
}

/** The outline of a hull of half length l and half width w, for each side. */
const HULL: Record<Flavour, (l: number, w: number) => Point[]> = {
  soviet: (l, w) => [[-l, -w + 6], [-l + 8, -w], [l - 26, -w], [l, -w + 20], [l, w - 20], [l - 26, w], [-l + 8, w], [-l, w - 6]],
  allied: (l, w) => [[-l, -w + 10], [-l + 14, -w], [l - 38, -w], [l + 2, -9], [l + 2, 9], [l - 38, w], [-l + 14, w], [-l, w - 10]],
  empire: (l, w) => [
    [-l + 6, -w + 4], [-l + 20, -w + 4], [-l + 26, -w - 3], [l - 30, -w + 2], [l - 22, -w + 12], [l + 4, -w + 22], [l - 6, 0],
    [l + 4, w - 22], [l - 22, w - 12], [l - 30, w - 2], [-l + 26, w + 3], [-l + 20, w - 4], [-l + 6, w - 4], [-l + 12, 0],
  ],
}

/** The body of a walker, seen over its two sides. */
const WALKER_HULL: Record<Flavour, (l: number, w: number) => Point[]> = {
  soviet: (l, w) => [[-l, -w + 8], [l - 4, -w + 4], [l + 6, 0], [l - 4, w - 4], [-l, w - 8]],
  allied: (l, w) => [[-l + 4, -w + 10], [l - 10, -w + 2], [l + 8, -8], [l + 8, 8], [l - 10, w - 2], [-l + 4, w - 10], [-l - 6, 0]],
  empire: (l, w) => [[-l - 4, -w + 2], [l - 12, -w + 10], [l + 10, 0], [l - 12, w - 10], [-l - 4, w - 2], [-l + 8, 0]],
}

/** The body of anything else that has no hull: a drone, a spider frame and the like. */
const FRAME_HULL: Record<Flavour, (l: number, w: number) => Point[]> = {
  soviet: (l, w) => [[-l, -w + 6], [l - 8, -w], [l, 0], [l - 8, w], [-l, w - 6]],
  allied: (l, w) => [[-l + 4, -w + 4], [l - 14, -w + 4], [l + 4, 0], [l - 14, w - 4], [-l + 4, w - 4], [-l - 4, 0]],
  empire: (l, w) => [[-l - 2, -w], [0, -w + 8], [l + 4, -8], [l - 4, 0], [l + 4, 8], [0, w - 8], [-l - 2, w], [-l + 8, 0]],
}

/** The points drawn towards the middle: k times as far. */
const shrink = (pts: readonly Point[], k: number): Point[] => pts.map(([x, y]) => [x * k, y * k])

/** The hull's armour plate, with the side's markings. */
function plate(g: CanvasRenderingContext2D, p: Paint, flavour: Flavour, l: number, w: number) {
  const h = HULL[flavour](l, w)
  poly(g, h, p.base)
  poly(g, shrink(h, .8), p.light, null)
  poly(g, shrink(h, .8).map(([x, y]): Point => [x - 1, y + 3]), p.base, null)
  g.save()
  g.beginPath()
  h.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y))
  g.clip()
  if (flavour === 'soviet') {
    g.fillStyle = p.trim
    g.fillRect(l - 40, -w, 7, w * 2)
    for (let x = -l + 10; x < l; x += 16) {
      for (const y of [-w + 7, w - 7]) dot(g, x, y, 1.8, p.dark, null)
    }
  }
  if (flavour === 'allied') {
    g.fillStyle = p.trim
    g.fillRect(-l, -4, l * .7, 8)
    g.fillStyle = p.dark
    g.fillRect(-l + 6, -w, 5, w * 2)
  }
  if (flavour === 'empire') {
    for (let x = -l + 22; x < l - 20; x += 20) line(g, [[x, -w], [x + 9, 0], [x, w]], p.dark, 2.6)
    line(g, [[l - 26, -w], [l - 12, 0], [l - 26, w]], p.trim, 6)
  }
  g.restore()
}

/** The turret of the main gun, k times its size. */
function turret(g: CanvasRenderingContext2D, p: Paint, flavour: Flavour, k = 1) {
  g.save()
  g.scale(k, k)
  const shapes: Record<Flavour, Point[]> = {
    soviet: [[-26, -16], [-14, -26], [14, -26], [28, -12], [28, 12], [14, 26], [-14, 26], [-26, 16]],
    allied: [[-34, -12], [-24, -22], [8, -22], [32, -8], [32, 8], [8, 22], [-24, 22], [-34, 12]],
    empire: [[-30, 0], [-22, -22], [-4, -27], [18, -20], [32, -8], [26, 0], [32, 8], [18, 20], [-4, 27], [-22, 22]],
  }
  const s = shapes[flavour]
  // Its shadow.
  g.save()
  g.translate(-2, 5)
  poly(g, s, '#0000003a', null)
  g.restore()
  poly(g, s, p.light)
  poly(g, shrink(s, .74), p.base, null)
  dot(g, -10, 9, 7.4, p.dark)
  dot(g, -10, 9, 3, p.light, null)
  if (flavour === 'empire') line(g, [[14, -18], [22, 0], [14, 18]], p.trim, 4.4)
  if (flavour === 'soviet') box(g, 2, -21, 9, 7, 2, p.trim)
  if (flavour === 'allied') line(g, [[-22, -11], [10, -11]], p.trim, 4)
  g.restore()
}

/** Gear, by its picture. l: half length and w: half width of the body; slot: where the part sits. */
function gear(g: CanvasRenderingContext2D, p: Paint, part: DrawnPart, slot: string, l: number, w: number, t: number, moving?: boolean) {
  const d = part.draw
  /** Draws f twice, mirrored: once for each side of the body. */
  const pair = (f: (s: number) => void) => {
    for (const s of [-1, 1]) {
      g.save()
      g.scale(1, s)
      f(s)
      g.restore()
    }
  }
  const front = slot === 'front'
  const rear = slot === 'rear'
  const roof = slot === 'roof'
  const sides = slot === 'sides'
  switch (d) {
    case 'blade':
      line(g, [[l - 4, -w * .5], [l + 12, -w * .6]], INK, 6)
      line(g, [[l - 4, w * .5], [l + 12, w * .6]], INK, 6)
      poly(g, [[l + 20, -w - 8], [l + 10, -w - 6], [l + 15, 0], [l + 10, w + 6], [l + 20, w + 8], [l + 26, 0]], '#c9a23a')
      line(g, [[l + 20, -w - 4], [l + 25, 0], [l + 20, w + 4]], '#f1d885', 2)
      break
    case 'plough':
      pair(() => {
        for (let i = 0; i < 4; i++) poly(g, [[l + 2, 4 + i * (w / 4)], [l + 24 - i * 2, 7 + i * (w / 4)], [l + 2, 12 + i * (w / 4)]], IRON)
      })
      line(g, [[l + 3, -w], [l + 3, w]], INK, 6)
      break
    case 'prow':
      poly(g, [[l - 8, -w * .8], [l + 34, 0], [l - 8, w * .8]], IRON)
      poly(g, [[l + 4, -w * .3], [l + 30, 0], [l + 4, 0]], '#aeb5be', null)
      break
    case 'roller':
      line(g, [[l - 4, -w * .7], [l + 16, -w * .7]], INK, 5)
      line(g, [[l - 4, w * .7], [l + 16, w * .7]], INK, 5)
      box(g, l + 8, -w - 2, 18, w * 2 + 4, 8, STEEL)
      for (let y = -w + 4; y < w; y += 10) line(g, [[l + 11 + ((y + t * (moving ? 40 : 0)) % 6), y], [l + 23, y]], '#c4cad1', 2.4)
      break
    case 'shield':
      if (front) {
        poly(g, [[l + 4, -w - 6], [l + 14, -w * .4], [l + 14, -3], [l + 7, -3]], p.light)
        poly(g, [[l + 4, w + 6], [l + 14, w * .4], [l + 14, 3], [l + 7, 3]], p.light)
      } else pair(() => poly(g, [[-10, w + 2], [16, w + 2], [20, w + 9], [-14, w + 9]], p.light))
      break
    case 'lamps': {
      const y0 = front ? w * .5 : 8
      const x = front ? l + 2 : -l * .1
      // The beams, then the lamps.
      g.save()
      g.globalAlpha *= .22
      for (const s of [-1, 1]) poly(g, [[x + 6, s * y0], [x + 110, s * y0 - 34], [x + 110, s * y0 + 34]], '#fff3b0', null)
      g.restore()
      for (const s of [-1, 1]) {
        dot(g, x + 4, s * y0, 6.4, '#fff2a8')
        dot(g, x + 4, s * y0, 3, '#fff', null)
      }
      break
    }
    case 'hook': {
      const s = rear ? -1 : 1
      if (sides) {
        pair(() => line(g, [[-6, w], [4, w + 12], [12, w + 8]], INK, 4.4))
        break
      }
      line(g, [[s * (l - 6), 0], [s * (l + 12), 0]], INK, 7)
      line(g, [[s * (l - 6), 0], [s * (l + 12), 0]], '#d8a53a', 3)
      g.beginPath()
      g.arc(s * (l + 19), 0, 7, s > 0 ? -2.2 : 1, s > 0 ? 2.2 : 5.4)
      g.strokeStyle = INK
      g.lineWidth = 4.6
      g.stroke()
      break
    }
    case 'coil':
      if (sides) {
        pair(() => {
          for (let x = -l * .7; x < l * .7; x += 15) dot(g, x, w + 7, 4.4, '#c98f4f')
          if (Math.sin(t * 11) > .2) {
            line(g, [[-l * .7, w + 7], [-l * .3, w + 12], [0, w + 5], [l * .3, w + 12], [l * .66, w + 7]], SHOT.electric, 1.8)
          }
        })
      } else {
        box(g, l - 2, -w * .7, 11, w * 1.4, 3, '#c98f4f')
        for (let y = -w * .6; y < w * .65; y += 8) line(g, [[l - 1, y], [l + 8, y + 3]], '#7c4c1e', 2)
        poly(g, [[l + 9, -w * .7], [l + 15, -w * .5], [l + 15, w * .5], [l + 9, w * .7]], '#cf3b34')
      }
      break
    case 'arm': {
      const f = sides ? 1 : 0
      at(g, f ? 0 : l - 4, f ? w : -w * .5, f ? .9 : -.3 + Math.sin(t) * .12, () => barrel(g, 'arm', p, t, .8))
      break
    }
    case 'skirts':
      if (slot === 'sides') {
        pair(() => {
          for (let i = -3; i < 3; i++) box(g, i * (l / 3.3) + 1, w + 3, l / 3.3 - 3, 9, 2, p.light)
        })
      }
      break
    case 'bricks': {
      const brick = (x: number, y: number) => {
        box(g, x, y, 11, 9, 1.5, p.trim === '#f3f6f8' ? '#c9d2da' : '#c5b27a')
        line(g, [[x + 3, y + 3], [x + 8, y + 3]], '#ffffffaa', 1.6)
      }
      if (sides) {
        pair(() => {
          for (let x = -l * .75; x < l * .6; x += 13) brick(x, w + 2)
        })
      } else if (front) {
        for (let y = -w * .7; y < w * .6; y += 11) at(g, l - 5, y, Math.PI / 2, () => brick(0, -9))
      } else {
        pair(() => {
          brick(-20, w * .3)
          brick(-6, w * .3)
          brick(8, w * .3)
        })
      }
      break
    }
    case 'cage':
      pair(() => {
        line(g, [[-l + 2, w + 12], [l - 8, w + 12]], INK, 4.4)
        line(g, [[-l + 2, w + 6], [l - 8, w + 6]], IRON, 2.4)
        for (let x = -l + 4; x < l - 6; x += 11) line(g, [[x, w], [x, w + 12]], INK, 2.6)
      })
      break
    case 'tubes': {
      const launcher = (x: number, y: number, a: number) => at(g, x, y, a, () => {
        for (let i = -1; i < 2; i++) {
          box(g, 0, i * 7 - 3, 12, 6, 2, STEEL)
          dot(g, 12, i * 7, 2, INK, null)
        }
      })
      if (roof) {
        at(g, -14, -14, t * .8, () => {
          box(g, -8, -8, 16, 16, 3, STEEL)
          bar(g, 4, -4, 12, 4, IRON)
          bar(g, 4, 4, 12, 4, IRON)
        })
      } else {
        launcher(l * .2, w - 2, .9)
        launcher(l * .2, -w + 2, -.9)
      }
      break
    }
    case 'racks':
      if (sides || front) {
        pair(() => {
          for (let i = 0; i < 4; i++) {
            const x = -l * .5 + i * 15
            dot(g, front ? l * .3 - i * 9 : x, w * (front ? .55 : 1) + (front ? 0 : 7), front ? 3.6 : 6, '#59623f')
            dot(g, front ? l * .3 - i * 9 : x, w * (front ? .55 : 1) + (front ? 0 : 7), 2, '#d2452f', null)
          }
        })
      } else {
        box(g, -l - 14, -w * .5, 15, w, 3, STEEL)
        for (const y of [-w * .25, w * .25]) dot(g, -l - 7, y, 5, '#59623f')
      }
      break
    case 'rails':
      pair(() => {
        line(g, [[-l * .7, w + 8], [l * .4, w + 8]], INK, 5)
        line(g, [[-l * .7, w + 8], [l * .4, w + 8]], '#e8e2c8', 2.2)
        for (const x of [-l * .7, -l * .15, l * .4]) line(g, [[x, w - 2], [x, w + 8]], INK, 3)
      })
      break
    case 'drums': {
      const drum = (x: number, y: number) => {
        box(g, x, y, 26, 14, 6, '#8d3b2c')
        line(g, [[x + 8, y + 1], [x + 8, y + 13]], INK, 2)
        line(g, [[x + 18, y + 1], [x + 18, y + 13]], INK, 2)
      }
      if (sides) {
        pair(() => {
          drum(-l * .7, w + 1)
          drum(-l * .7 + 30, w + 1)
        })
      } else if (roof) drum(-36, -7)
      else at(g, -l - 2, -13, Math.PI / 2, () => drum(0, -4))
      break
    }
    case 'legs':
      pair(() => {
        for (const x of [-l * .6, l * .45]) {
          line(g, [[x, w - 2], [x, w + 18]], INK, 7)
          line(g, [[x, w - 2], [x, w + 18]], IRON, 3)
          box(g, x - 8, w + 15, 16, 8, 2, STEEL)
        }
      })
      break
    case 'mirror':
      if (roof) {
        dot(g, 0, 0, 20, '#e3f3fb')
        line(g, [[-12, 6], [6, -12]], '#fff', 4)
      } else {
        pair(() => {
          for (let i = -2; i < 2; i++) {
            box(g, i * (l / 2.4) + 2, w + 2, l / 2.4 - 4, 8, 1, '#e3f3fb')
            line(g, [[i * (l / 2.4) + 6, w + 8], [i * (l / 2.4) + 16, w + 3]], '#fff', 2)
          }
        })
      }
      break
    case 'pipes': {
      const pipe = (s: number) => {
        line(g, [[-l + 14, s * w * .55], [-l - 12, s * w * .55]], INK, 10)
        line(g, [[-l + 14, s * w * .55], [-l - 12, s * w * .55]], IRON, 5.4)
        if (moving) {
          g.save()
          g.globalAlpha *= .75
          dot(g, -l - 20 - (t * 60 % 14), s * w * .55, 6, /flame|hot|burst|jump|kick/.test(part.id) ? '#ff9a3a' : '#8a8f96', null)
          g.restore()
        }
      }
      pipe(-1)
      pipe(1)
      break
    }
    case 'trailer':
      line(g, [[-l, 0], [-l - 18, 0]], INK, 5)
      box(g, -l - 60, -w * .72, 44, w * 1.44, 5, part.id === 'decoy-sled' ? p.light : '#6d7148')
      for (const s of [-1, 1]) box(g, -l - 48, s * (w * .72 + 4) - 4, 20, 8, 3, RUB)
      if (part.id !== 'decoy-sled') {
        for (const y of [-w * .35, w * .35]) dot(g, -l - 38, y, 7, p.trim)
      } else poly(g, [[-l - 54, -10], [-l - 22, 0], [-l - 54, 10]], null, INK, 2)
      break
    case 'dome':
      g.save()
      g.globalAlpha *= .2 + Math.sin(t * 2) * .05
      dot(g, 0, 0, l * 1.28, p.glow, null)
      g.restore()
      g.save()
      g.setLineDash([9, 8])
      g.lineDashOffset = -t * 14
      dot(g, 0, 0, l * 1.28, null, p.glow, 2.4)
      g.restore()
      dot(g, -l + 10, 0, 9, p.glow)
      break
    case 'crates': {
      const crate = (x: number, y: number, s: number) => {
        box(g, x, y, s, s, 2, '#b98a4c')
        line(g, [[x + 2, y + 2], [x + s - 2, y + s - 2]], '#7a5426', 2)
      }
      if (rear) {
        crate(-l - 13, -w * .6, 17)
        crate(-l - 13, w * .6 - 17, 17)
        crate(-l - 11, -7, 13)
      } else {
        crate(-l * .55, w * .3, 13)
        crate(-l * .55, -w * .3 - 13, 13)
      }
      break
    }
    case 'mast': {
      const x = rear ? -l + 8 : front ? l - 4 : -8
      const y = sides ? w - 4 : front ? 2 : -12
      line(g, [[x, y], [x - 4, y - 26]], INK, 5.4)
      line(g, [[x, y], [x - 4, y - 26]], IRON, 2.4)
      box(g, x - 14, y - 38, 20, 13, 4, p.dark)
      dot(g, x - 1, y - 31, 4, p.glow)
      break
    }
    case 'ramp':
      poly(g, [[-l, -w * .6], [-l - 30, -w * .5], [-l - 30, w * .5], [-l, w * .6]], IRON)
      for (let x = 7; x < 28; x += 7) line(g, [[-l - x, -w * .46], [-l - x, w * .46]], INK, 2)
      break
    case 'drum':
      box(g, -l - 14, -14, 14, 28, 5, '#7a5a34')
      for (let y = -10; y < 12; y += 5) line(g, [[-l - 13, y], [-l - 2, y + 2]], '#d9b27a', 2)
      line(g, [[-l - 13, 10], [-l - 44, 22]], '#d9b27a', 2)
      break
    case 'horn': {
      const x = front ? l - 6 : -14
      const y = front ? 0 : 12
      poly(g, [[x, y - 4], [x + 22, y - 13], [x + 22, y + 13], [x, y + 4]], '#d8a53a')
      // Two waves of sound.
      for (let i = 0; i < 2; i++) {
        g.save()
        g.globalAlpha *= .8 - ((t * 1.4 + i * .5) % 1) * .8
        g.beginPath()
        g.arc(x + 20, y, 10 + ((t * 1.4 + i * .5) % 1) * 22, -.6, .6)
        g.strokeStyle = '#fff'
        g.lineWidth = 2.6
        g.stroke()
        g.restore()
      }
      break
    }
    case 'pad': {
      box(g, -30, 2, 24, 20, 4, STEEL)
      line(g, [[-24, 8], [-12, 18]], p.trim, 2.4)
      line(g, [[-24, 18], [-12, 8]], p.trim, 2.4)
      // The drone that circles over it.
      const a = t * 1.5
      const x = Math.cos(a) * (l + 22)
      const y = Math.sin(a) * (l + 12)
      dot(g, x, y, 7, p.dark)
      dot(g, x, y, 2.6, p.glow, null)
      g.save()
      g.globalAlpha *= .5
      for (const [i, j] of [[-7, -7], [7, 7], [-7, 7], [7, -7]] as const) dot(g, x + i, y + j, 5, null, '#fff', 1.6)
      g.restore()
      break
    }
    case 'balloon':
      box(g, -30, 4, 20, 16, 4, STEEL)
      line(g, [[-20, 12], [-58, -44 + Math.sin(t) * 3]], INK, 1.8)
      at(g, -64, -56 + Math.sin(t) * 3, -.3, () => {
        for (const q of [-1, 1]) poly(g, [[-20, q * 6], [-36, q * 16], [-32, q * 3]], p.dark)
        g.beginPath()
        g.ellipse(0, 0, 27, 16, 0, 0, 7)
        fillAndStroke(g, p.trim, INK, 2.4)
        line(g, [[-22, 0], [24, 0]], p.dark, 2)
      })
      break
    case 'spade':
      at(g, -15, 0, 1.05, () => {
        bar(g, -20, 0, 30, 4, '#9a7446')
        line(g, [[-20, -5], [-20, 5]], INK, 5)
        poly(g, [[9, -8], [22, -8], [32, 0], [22, 8], [9, 8]], STEEL)
        line(g, [[12, 0], [25, 0]], '#8b929b', 2)
      })
      break
    // On a beast. Horns, jaw, ears and the fan are drawn on its head, the club at the end of its tail.
    case 'horns':
      pair(() => {
        g.beginPath()
        g.moveTo(8, 12)
        g.quadraticCurveTo(20, 36, 52, 20)
        g.quadraticCurveTo(26, 24, 19, 10)
        g.closePath()
        fillAndStroke(g, '#dfe4ea', INK, 2.4)
        line(g, [[12, 17], [20, 14]], IRON, 3)
      })
      break
    case 'jaw':
      pair(() => {
        poly(g, [[8, 16], [28, 13], [47, 5], [44, 1], [30, 4], [8, 9]], IRON)
        for (const x of [26, 34, 41]) poly(g, [[x, 8 - (x - 26) * .24], [x + 5, 7 - (x - 26) * .24], [x + 2, 1]], '#fff', INK, 1.2)
      })
      break
    case 'ears':
      pair(() => {
        const k = Math.sin(t * 2.4) * 3
        poly(g, [[-2, 10], [-26, 30 + k], [-40, 25 + k], [-14, 6]], p.light)
        poly(g, [[-8, 12], [-26, 25 + k], [-32, 23 + k]], '#e7a7a0', null)
      })
      break
    case 'crest':
      for (let i = -3; i < 3; i++) {
        const a = Math.PI + i * .42
        const b = a + .42
        poly(g, [
          [-4, 0],
          [Math.cos(a) * 44, Math.sin(a) * 44],
          [Math.cos((a + b) / 2) * 38, Math.sin((a + b) / 2) * 38],
          [Math.cos(b) * 44, Math.sin(b) * 44],
        ], i % 2 ? p.trim : p.light, INK, 1.8)
      }
      break
    case 'club':
      dot(g, 0, 0, 12, IRON)
      for (let i = 0; i < 7; i++) {
        const a = i * .9 + .4
        poly(g, [
          [Math.cos(a - .25) * 11, Math.sin(a - .25) * 11],
          [Math.cos(a) * 21, Math.sin(a) * 21],
          [Math.cos(a + .25) * 11, Math.sin(a + .25) * 11],
        ], '#dfe4ea', INK, 1.6)
      }
      break
    case 'scent':
      for (let i = 0; i < 4; i++) {
        const k = (t * .35 + i / 4) % 1
        g.save()
        g.globalAlpha *= (1 - k) * .8
        dot(g, -l - 24 - k * 46, Math.sin(i * 2.2 + t) * 10, 6 + k * 11, '#b8f08a', null)
        g.restore()
      }
      break
    case 'plates':
      pair(() => {
        for (let i = -2; i < 3; i++) {
          const x = i * l * .32
          const y = w * Math.sqrt(1 - (i * .32) ** 2)
          at(g, x, y - 2, -i * .16, () => {
            box(g, -11, -5, 21, 13, 3, p.light)
            dot(g, -6, 1, 1.8, p.dark, null)
            dot(g, 5, 1, 1.8, p.dark, null)
          })
        }
      })
      break
    case 'heart':
      dot(g, -20, 0, 9 + Math.max(0, Math.sin(t * 5)) * 2.4, '#e2423a')
      dot(g, -22, -3, 2.4, '#ffd6d0', null)
      break
    case 'blood':
      pair(() => line(g, [[-30, 5], [-20, 12], [-10, 8], [2, 17]], '#ff8a3a', 3.4))
      break
    case 'belly':
      pair(() => {
        g.beginPath()
        g.ellipse(-12, w * .78, 17, 10, .1, 0, 7)
        fillAndStroke(g, '#d9b48a', INK, 2.2)
      })
      break
    case 'fins':
      if (roof) {
        for (let i = 0; i < 5; i++) box(g, -34 + i * 7, -13, 4, 26, 1, '#ff8d5a', INK, 1.6)
      }
      break
    case 'antenna':
      line(g, [[-22, 14], [-54, 34 + Math.sin(t * 3) * 3]], INK, 2.6)
      poly(g, [[-54, 34 + Math.sin(t * 3) * 3], [-44, 22], [-36, 32]], p.trim, INK, 1.8)
      dot(g, -22, 14, 4, IRON)
      break
    case 'roof':
      if (sides) pair(() => poly(g, [[-22, w - 4], [14, w - 2], [4, w + 22], [-26, w + 18]], p.dark))
      else {
        for (const s of [-1, 1]) {
          poly(g, [[-30, s * 15], [-12, s * 15], [-8, s * (w + 11)], [-38, s * (w + 11)]], p.light)
          line(g, [[-24, s * 20], [-24, s * (w + 7)]], p.dark, 2.4)
        }
        line(g, [[-21, -15], [-21, 15]], INK, 5)
      }
      break
    case 'spikes':
      pair(() => {
        for (let x = -l * .8; x < l * .8; x += 13) {
          poly(g, [
            [x - 4, w + (slot === 'drive' ? 13 : 2)],
            [x, w + (slot === 'drive' ? 23 : 13)],
            [x + 4, w + (slot === 'drive' ? 13 : 2)],
          ], '#d6dbe1', INK, 1.8)
        }
      })
      break
    case 'motor':
      box(g, -l + 5, -12, 20, 24, 3, RUB)
      for (let y = -8; y < 10; y += 5) {
        line(g, [[-l + 8, y], [-l + 22, y]], part.id === 'silent-motor' || part.id === 'quiet-rotors' ? '#6be08a' : p.trim, 2)
      }
      break
    case 'hatch':
      dot(g, l * .32, w * .3, 7, p.dark)
      dot(g, l * .32, w * .3, 3, p.trim, null)
      break
  }
}

/** A gun besides the main and second one, at its place on the body. */
function extraGun(g: CanvasRenderingContext2D, p: Paint, part: DrawnPart, l: number, w: number, t: number, aims: DrawOptions['aims']) {
  const k = .5
  /** A small gun on a round mount. */
  const mini = (x: number, y: number, a: number, s = 1) => at(g, x, y, a, () => {
    barrel(g, part.barrel, p, t, k * s)
    dot(g, 0, 0, 10 * s, p.light)
    dot(g, 0, 0, 4 * s, p.dark, null)
  })
  const a = aims?.[part.at]
  // Only the pair on the sides is aimed with two angles; every other gun with one.
  const one = a as number | undefined
  switch (part.draw) {
    case 'sponson': {
      const two = a as [number, number] | undefined
      for (const s of [-1, 1]) {
        box(g, -12, s * w - 8, 26, 16, 4, p.dark)
        mini(2, s * (w + 2), two?.[s > 0 ? 1 : 0] ?? s * .5)
      }
      break
    }
    case 'minitur': {
      const x = part.at === 'rear' ? -l + 8 : -20
      mini(x, part.at === 'rear' ? 0 : 12, one ?? (part.at === 'rear' ? Math.PI + Math.sin(t * .8) * .5 : Math.sin(t * .6) * 1.2))
      break
    }
    case 'bow':
      mini(l - 8, w * .34, one ?? 0, .9)
      break
    case 'bigtur':
      at(g, -l * .56, 0, one ?? .35 + Math.sin(t * .5) * .4, () => {
        barrel(g, part.barrel, p, t, .62)
        dot(g, 0, 0, 17, p.light)
        dot(g, 0, 0, 10, p.base, null)
        dot(g, -3, 4, 4, p.dark, null)
      })
      break
    case 'rack':
      at(g, -l + 2, 0, 0, () => {
        box(g, -16, -w * .7, 26, w * 1.4, 4, p.dark)
        for (let y = -w * .5; y <= w * .55; y += w * .34) {
          dot(g, 2, y, 5.4, INK)
          dot(g, 2, y, 2.8, p.trim, null)
        }
      })
      break
    case 'pod':
      mini(part.at === 'rear' ? -l + 4 : 0, part.at === 'sides' ? w - 2 : 0, one ?? 0, 1.05)
      break
  }
}

/** What the unit moves on, under its body. */
function under(g: CanvasRenderingContext2D, u: DrawnUnit, p: Paint, l: number, w: number, o: DrawOptions & { t: number }) {
  const t = o.roll ?? 0
  const wide = u.parts.some(x => x.draw === 'wide' && x.at === 'drive') ? 6 : 0
  switch (u.base) {
    case 'tracks':
      for (const s of [-1, 1]) {
        const y = s * (w + 5)
        const h = 19 + wide
        box(g, -l - 7, y - h / 2, l * 2 + 14, h, 8, RUB)
        // The links that run, inside the track's outline.
        g.save()
        g.beginPath()
        g.roundRect(-l - 7, y - h / 2, l * 2 + 14, h, 8)
        g.clip()
        for (let x = -l - 10 + ((t % 11) + 11) % 11; x < l + 12; x += 11) line(g, [[x, y - h / 2], [x, y + h / 2]], '#5b616a', 3)
        g.restore()
      }
      break
    case 'wheels':
      for (const s of [-1, 1]) {
        for (const x of [-l * .68, 0, l * .68]) {
          const h = 15 + wide
          at(g, x, s * (w + 4), x > 0 ? (o.steer ?? 0) * .5 : 0, () => {
            box(g, -15, -h / 2, 30, h, 5, RUB)
            for (let i = -12 + ((t % 8) + 8) % 8; i < 14; i += 8) line(g, [[i, -h / 2 + 2], [i, h / 2 - 2]], '#565c65', 2)
          })
        }
      }
      break
    case 'hover':
      g.beginPath()
      g.roundRect(-l - 10, -w - 14, l * 2 + 18, w * 2 + 28, 34)
      fillAndStroke(g, '#30353c', INK, 2.4)
      g.save()
      g.globalAlpha *= .5
      g.beginPath()
      g.roundRect(-l - 15, -w - 19, l * 2 + 28, w * 2 + 38, 38)
      g.strokeStyle = '#fff'
      g.lineWidth = 2 + Math.sin(o.t * 12)
      g.stroke()
      g.restore()
      break
    case 'legs-biped': {
      const k = Math.sin(t / 16) * 24
      for (const s of [-1, 1]) {
        const x = s * k * (o.moving ? 1 : .35)
        line(g, [[0, s * 14], [x, s * 30]], INK, 17)
        line(g, [[0, s * 14], [x, s * 30]], IRON, 11)
        poly(g, [
          [x - 18, s * 30 - 12 - wide], [x + 16, s * 30 - 12 - wide], [x + 28, s * 30 - 5],
          [x + 28, s * 30 + 5], [x + 16, s * 30 + 12 + wide], [x - 18, s * 30 + 12 + wide],
        ], p.dark)
      }
      break
    }
    case 'legs-multi':
      for (const s of [-1, 1]) {
        for (let i = -1; i < 2; i++) {
          const k = Math.sin(t / 12 + i * 2.1 + s) * (o.moving ? 11 : 2)
          const hx = i * l * .5
          const kx = i * l * .95 + k * .4
          const fx = i * l * 1.25 + k
          line(g, [[hx, s * w * .6], [kx, s * (w + 22)], [fx, s * (w + 44)]], INK, 13)
          line(g, [[hx, s * w * .6], [kx, s * (w + 22)], [fx, s * (w + 44)]], p.dark, 8)
          dot(g, kx, s * (w + 22), 7, p.light)
          dot(g, fx, s * (w + 44), 5, IRON)
        }
      }
      break
    case 'foot': {
      const k = Math.sin(t / 9) * 17 * (o.moving ? 1 : .2)
      for (const s of [-1, 1]) box(g, s * k - 13 - wide / 2, s * 16 - 8 - wide / 2, 28 + wide, 16 + wide, 7, wide ? p.trim : RUB)
      break
    }
    case 'jetpack':
      for (const s of [-1, 1]) {
        g.save()
        g.globalAlpha *= .8
        dot(g, -36 - (o.t * 70 % 12), s * 15, 7, '#ffb347', null)
        g.restore()
      }
      break
  }
}

/** Half the length of a hull, for the plans that are longer than the usual 58. */
const HULL_LENGTH: Record<string, number> = { 'multi-turret': 74, 'box-carrier': 66, 'launcher-rack': 62 }
/** Half the width of a hull, for the plans that are not the usual 33. */
const HULL_WIDTH: Record<string, number> = { 'multi-turret': 40, 'open-mount': 27 }

/** What a rule-breaker does around the unit: a pull, heat, or the wind of something that never stops. l and w: half the body. */
export function drawAura(g: CanvasRenderingContext2D, u: DrawnUnit, o: DrawOptions, l: number, w: number) {
  const t = o.t ?? 0
  if (u.twist === 'gravity-sink' || u.twist === 'magnet-hull') {
    for (let i = 0; i < 3; i++) {
      const k = 1 - (t * .5 + i / 3) % 1
      g.save()
      g.globalAlpha *= (1 - k) * .7
      dot(g, 0, 0, l * (.7 + k * 1.5), null, u.twist === 'magnet-hull' ? '#ff8a7a' : '#20242b', 3)
      g.restore()
    }
  }
  if (u.twist === 'heat-is-health') {
    g.save()
    g.globalAlpha *= (o.heat ?? .8) * (.45 + Math.sin(t * 4) * .1)
    dot(g, 0, 0, l * 1.1, '#ff6a2a', null)
    g.restore()
  }
  if (u.twist === 'never-stops') {
    for (const y of [-w * .8, 0, w * .8]) {
      g.save()
      g.globalAlpha *= .6
      line(g, [[-l * 1.5 - (t * 90 % 20), y], [-l * 2.1 - (t * 90 % 20), y]], '#fff', 3)
      g.restore()
    }
  }
}

/** Draws the unit at the origin, facing x. o: aim (the gun's angle on the body), t (seconds), roll, moving, recoil, only (a place to light up). */
export function drawUnit(g: CanvasRenderingContext2D, u: DrawnUnit, o: DrawOptions = {}) {
  const p = PAINT[u.side]
  const flavour: Flavour = u.side === 'dummy' ? 'soviet' : u.side
  if (u.side === 'dummy') u = { ...u, side: flavour }
  const t = o.t ?? 0
  const aim = o.aim ?? 0
  const back = (o.recoil ?? 0) * 9
  const hull = HULLS.test(u.plan)
  const beast = u.plan === 'beast'
  const ship = u.plan === 'floating-hull'
  const small = u.cls === 'infantry' || u.cls === 'drone'
  // Half the length and half the width of the body.
  const l = hull ? HULL_LENGTH[u.plan] ?? 58 : beast ? (small ? 32 : 46) : u.cls === 'walker' ? 30 : u.cls === 'infantry' ? 20 : u.cls === 'drone' ? 30 : ship ? 74 : 58
  const w = hull ? HULL_WIDTH[u.plan] ?? 33 : beast ? (small ? 21 : 27) : u.cls === 'walker' ? 44 : u.cls === 'infantry' ? 34 : u.cls === 'drone' ? 28 : 33

  /** Draws one part; the one at o.only twice, with a glow. */
  const lit = (part: Pick<DrawnPart, 'at'>, f: () => void) => {
    g.save()
    if (o.pick && o.pick === part.at) g.globalAlpha = 1
    if (o.only) {
      if (o.only !== part.at) g.globalAlpha *= 1
      else {
        g.shadowColor = '#fff36b'
        g.shadowBlur = 22
      }
    }
    f()
    if (o.only === part.at) f()
    g.restore()
  }

  const own = u.parts
  const fits = own.filter(x => x.kind === 'fitting')
  const guns = own.filter(x => x.kind === 'gun')
  const drive0 = own.filter(x => x.at === 'drive')
  const flying = u.cls === 'aircraft' || u.base === 'jetpack' || u.base === 'rotor'
  const s = scaleOf(u)
  g.save()
  g.scale(s, s)

  // The shadow, and what a rule-breaker looks like from outside.
  g.save()
  g.translate(flying ? -16 : -4, flying ? 46 : 9)
  g.globalAlpha *= flying ? .22 : .28
  g.beginPath()
  g.ellipse(0, 0, l * 1.15, w * 1.35, 0, 0, 7)
  g.fillStyle = '#000'
  g.fill()
  g.restore()
  if (!o.ghost && u.twist && (o.live ? ['twin-line'] : ['shadow-twin', 'twin-line', 'paper-army']).includes(u.twist)) {
    const copies: Point[] = u.twist === 'paper-army'
      ? [[-l * 2.1, -w * 1.5], [-l * 2.6, 0], [-l * 2.1, w * 1.5]]
      : u.twist === 'twin-line' ? [[0, w * 3.3]] : [[-l * 1.5, w * .9]]
    for (const [x, y] of copies) {
      g.save()
      g.translate(x, y)
      g.globalAlpha *= u.twist === 'twin-line' ? 1 : .42
      if (u.twist === 'twin-line') line(g, [[0, 0], [0, -w * 3.3]], '#ff7a3a', 5 + Math.sin(t * 14) * 2)
      g.scale(1 / s, 1 / s)
      drawUnit(g, { ...u, twist: null }, { ...o, ghost: true, only: null, muzzle: null })
      g.restore()
    }
  }
  drawAura(g, u, o, l, w)
  if (u.twist === 'echo-shot' && !o.live) {
    g.save()
    g.globalAlpha *= .3
    at(g, -l * .35, 0, aim, () => barrel(g, u.main ?? 'cannon', p, t, 1))
    g.restore()
  }
  if (u.twist === 'leaves-a-road' && !o.live) {
    g.save()
    g.globalAlpha *= .5
    for (const y of [-w, w]) line(g, [[-l, y], [-l * 3, y]], p.trim, 7)
    g.restore()
  }

  // What it moves on. A beast on legs, rotors or jets shows its own limbs instead.
  const wide = drive0.find(x => x.draw === 'wide')
  if (!beast || !['foot', 'legs-biped', 'legs-multi', 'rotor', 'jet'].includes(u.base)) {
    const drawUnder = () => under(g, u, p, l, w, { ...o, t })
    if (wide) lit(wide, drawUnder)
    else drawUnder()
  }

  const HEAD = ['horns', 'jaw', 'ears', 'crest']
  const LIMB = ['club', 'claws', 'paws', 'wings']
  /** Gear that is drawn with the head or a limb, not on the body. */
  const apart = (x: DrawnPart) => HEAD.includes(x.draw) || LIMB.includes(x.draw)
  const has = (d: string) => fits.find(x => x.draw === d)
  const drive = fits.filter(x => x.at === 'drive' && !apart(x))
  const out = fits.filter(x => ['front', 'sides', 'rear'].includes(x.at) && !apart(x))
  const top = fits.filter(x => ['roof', 'inside', 'inside2'].includes(x.at) && !apart(x))
  const put = (x: DrawnPart) => lit(x, () => gear(g, p, x, x.at, l, w, t, o.moving))
  const shoot = (x: DrawnPart) => lit(x, () => extraGun(g, p, x, l, w, t, o.aims))
  /** The main gun with its mount at x, k times its size, and the gun beside it. */
  const mainGun = (x: number, k = 1) => {
    const co = own.find(q => q.draw === 'coax')
    if (co) {
      lit(co, () => {
        g.save()
        g.translate(x, 15)
        barrel(g, co.barrel, p, t, .5)
        g.restore()
      })
    }
    const main = u.main
    if (main) {
      lit({ at: 'action' }, () => {
        g.save()
        g.translate(x - back, 0)
        const end = barrel(g, main, p, t, k)
        o.muzzle?.('main', g.getTransform().transformPoint({ x: end, y: 0 }))
        g.restore()
      })
    }
  }
  /** The second gun at (x, y). */
  const second = (x: number, y: number, k: number) => {
    const kind = u.second
    if (kind) {
      lit({ at: 'secondary' }, () => {
        g.save()
        g.translate(x, y)
        const end = barrel(g, kind, p, t, k)
        o.muzzle?.('second', g.getTransform().transformPoint({ x: end, y: 0 }))
        g.restore()
      })
    }
  }

  drive.forEach(put)
  const mirror = u.twist === 'backwards' ? -1 : 1
  if (beast) {
    const step = (o.roll ?? 0) / 11
    const go = o.moving ? 12 : 2
    if (u.cls === 'aircraft' || u.base === 'rotor' || u.base === 'jetpack') {
      const k = Math.sin(t * 7) * .16
      const far = has('wings')
      const z = far ? 1.32 : 1
      const wings = () => {
        for (const q of [-1, 1]) {
          at(g, 6, q * w * .7, q * k, () => {
            g.scale(z, z)
            poly(g, [[14, 0], [22, q * 40], [-4, q * 96], [-14, q * 62], [-30, q * 66], [-24, q * 34], [-36, q * 26], [-22, 0]], p.dark)
            for (const [x, y] of [[-4, 96], [-30, 66], [-36, 26]] as const) line(g, [[4, 0], [x, q * y]], far ? p.trim : p.light, 3)
          })
        }
      }
      if (far) lit(far, wings)
      else wings()
    } else if (!['tracks', 'wheels', 'hover'].includes(u.base)) {
      // Four legs, with claws or paws.
      for (const q of [-1, 1]) {
        for (const [i, x] of [[0, l * .55], [1, -l * .55]] as const) {
          const k = Math.sin(step + (i ^ (q > 0 ? 1 : 0)) * Math.PI) * go
          line(g, [[x, q * w * .6], [x + k * .4 - 5, q * (w + 13)], [x + k + 6, q * (w + 20)]], INK, 17)
          line(g, [[x, q * w * .6], [x + k * .4 - 5, q * (w + 13)], [x + k + 6, q * (w + 20)]], p.dark, 11)
          const claw = has('claws')
          const paw = has('paws')
          const nails = () => {
            if (paw) dot(g, x + k + 8, q * (w + 20), 11, '#cdb79a')
            for (const j of paw ? [] : [-4, 0, 4]) {
              const tip: Point = [x + k + (claw ? 27 : 18), q * (w + 20) + j * (claw ? 2 : 1.3)]
              line(g, [[x + k + 10, q * (w + 20) + j], tip], claw ? '#fff' : '#e9e4d6', claw ? 4 : 3)
            }
          }
          const limb = claw ?? paw
          if (limb) lit(limb, nails)
          else nails()
        }
      }
    }
    // The tail, with its club.
    const tail: Point[] = [[-l + 6, 0]]
    for (let i = 1; i < 6; i++) tail.push([-l + 6 - i * 10, Math.sin(t * 3 - i * .7) * i * 2.4])
    line(g, tail, INK, 15)
    line(g, tail, p.base, 9)
    const club = has('club')
    if (club) {
      const tip = tail[5]!
      lit(club, () => at(g, tip[0] - 6, tip[1], t, () => gear(g, p, club, 'rear', l, w, t)))
    }
    out.forEach(put)
    guns.filter(x => x.draw === 'sponson').forEach(shoot)
    // The body and the plates on its back.
    g.beginPath()
    g.ellipse(-4, 0, l, w, 0, 0, 7)
    fillAndStroke(g, p.base, INK, 2.8)
    for (let i = 0; i < 5; i++) {
      const x = -l * .72 + i * l * .33
      const k = 1 - Math.abs(i - 2) * .16
      poly(g, [[x - 7, -w * .62 * k], [x + 6, -w * .5 * k], [x + 12, 0], [x + 6, w * .5 * k], [x - 7, w * .62 * k], [x, 0]], i % 2 ? p.light : p.dark, INK, 1.8)
    }
    // The head, which turns a little with the aim.
    at(g, l - 4, 0, Math.max(-.5, Math.min(.5, aim)) * .7, () => {
      for (const d of ['crest', 'ears', 'jaw', 'horns']) {
        const x = has(d)
        if (x) put(x)
      }
      poly(g, [[-8, -15], [12, -17], [34, -8], [38, -3], [22, 0], [38, 3], [34, 8], [12, 17], [-8, 15]], p.light)
      for (const q of [-1, 1]) {
        dot(g, 13, q * 9, 3.6, p.glow, INK, 1.8)
        poly(g, [[-6, q * 13], [-20, q * 25], [4, q * 16]], p.dark)
        poly(g, [[28, q * 3], [33, q * 1], [32, q * 5]], '#fff', null)
      }
    })
    guns.filter(x => x.draw !== 'sponson' && x.draw !== 'coax').forEach(shoot)
    at(g, -4, 0, aim, () => {
      if (u.second) second(4, -14, .46)
      mainGun(10, .72)
      dot(g, 0, 0, 13, p.dark)
      dot(g, 0, 0, 6, p.trim, INK, 1.8)
      top.forEach(put)
    })
  } else if (hull) {
    out.forEach(put)
    guns.filter(x => x.draw === 'sponson').forEach(shoot)
    g.save()
    g.scale(mirror, 1)
    if (u.twist === 'two-halves') {
      g.save()
      g.translate(-l * .56, 0)
      plate(g, p, flavour, l * .48, w)
      g.restore()
      line(g, [[-6, 0], [6, 0]], INK, 14)
      g.save()
      g.translate(l * .56, 0)
      plate(g, p, flavour, l * .48, w)
      g.restore()
    } else plate(g, p, flavour, l, w)
    g.restore()
    if (u.twist === 'bolts-on') {
      const spots: [number, number, number][] = [[-30, -22, .3], [18, 24, -.2], [34, -18, .1], [-8, 26, .5], [-40, 14, -.4], [2, -27, .2]]
      for (const [x, y, a] of spots.slice(0, o.plates ?? 5)) {
        at(g, x, y, a, () => {
          box(g, -11, -8, 22, 16, 1, IRON)
          dot(g, -7, -4, 1.6, INK, null)
          dot(g, 7, 4, 1.6, INK, null)
        })
      }
    }
    if (u.plan === 'open-mount') {
      box(g, -l + 8, -w + 6, l * 1.05, w * 2 - 12, 4, p.dark)
      box(g, l * .22, -w + 7, 22, w * 2 - 14, 5, '#a8c4d2')
    }
    if (u.plan === 'box-carrier') {
      box(g, -l + 7, -w + 7, l * 1.3, w * 2 - 14, 5, p.light)
      for (let x = -l + 22; x < l * .3; x += 21) line(g, [[x, -w + 8], [x, w - 8]], p.dark, 2.4)
      box(g, l * .44, -w + 9, 15, w * 2 - 18, 4, '#a8c4d2')
    }
    if (u.plan === 'launcher-rack') {
      box(g, l * .3, -w + 5, 26, w * 2 - 10, 5, '#a8c4d2')
      box(g, -l + 6, -w + 10, l * 1.1, w * 2 - 20, 3, STEEL)
    }
    guns.filter(x => x.draw !== 'sponson' && x.draw !== 'coax').forEach(shoot)
    if (u.plan === 'multi-turret' && !guns.some(x => x.draw === 'bigtur')) {
      at(g, -l * .62, 0, Math.PI, () => {
        barrel(g, u.second ?? 'mg', p, t, .5)
        dot(g, 0, 0, 15, p.light)
      })
    }
    if (u.plan === 'casemate') {
      // The gun is set in the front plate and turns only a little.
      poly(g, [[-26, -w + 7], [20, -w + 10], [34, -10], [34, 10], [20, w - 10], [-26, w - 7]], p.light)
      at(g, 24, 0, Math.max(-.35, Math.min(.35, aim)), () => mainGun(4))
      second(8, -16, .5)
      top.forEach(put)
    } else {
      at(g, u.plan === 'launcher-rack' ? -18 : u.plan === 'multi-turret' ? 14 : -6, 0, aim, () => {
        const k = u.plan === 'box-carrier' ? .78 : u.plan === 'open-mount' ? .66 : u.plan === 'multi-turret' ? 1.12 : 1
        if (u.twist === 'walking-turret') {
          for (const q of [-1, 1]) {
            for (const x of [-18, 12]) line(g, [[x, q * 20], [x * 1.3, q * 34], [x * 1.7, q * 40]], INK, 5)
          }
        }
        if (u.second && u.plan !== 'multi-turret') second(12, -20, .52)
        mainGun(18 * k, k)
        turret(g, p, flavour, k)
        top.forEach(put)
      })
    }
  } else if (u.cls === 'walker' || u.cls === 'infantry') {
    // The whole body turns with the aim.
    at(g, 0, 0, aim, () => {
      out.filter(x => x.at === 'rear').forEach(put)
      guns.filter(x => x.at === 'rear').forEach(shoot)
      const mech = u.cls === 'walker'
      const y = mech ? w + 2 : 13
      const k = mech ? .92 : .95
      if (!mech) {
        // The arms.
        line(g, [[4, 26], [26, 12]], INK, 15)
        line(g, [[4, 26], [26, 12]], p.base, 10)
        line(g, [[4, -26], [20, 6]], INK, 15)
        line(g, [[4, -26], [20, 6]], p.base, 10)
      }
      g.save()
      g.translate(mech ? 4 : 14, y)
      mainGun(0, k)
      g.restore()
      second(mech ? 4 : 0, mech ? -w - 2 : -20, mech ? .8 : .5)
      if (mech) {
        for (const q of [-1, 1]) box(g, -17, q * w - 13, 36, 26, 8, p.dark)
        poly(g, WALKER_HULL[flavour](l, w), p.base)
        poly(g, [[-l * .5, -w * .5], [l * .5, -w * .5], [l * .7, 0], [l * .5, w * .5], [-l * .5, w * .5]], p.light, null)
        line(g, [[l * .3, -w * .55], [l * .62, 0], [l * .3, w * .55]], p.trim, 5)
      } else {
        g.beginPath()
        g.ellipse(0, 0, u.plan === 'power-suit' ? 23 : 17, u.plan === 'power-suit' ? 38 : 31, 0, 0, 7)
        fillAndStroke(g, p.base, INK, 2.6)
        for (const q of [-1, 1]) dot(g, 0, q * (u.plan === 'power-suit' ? 29 : 24), u.plan === 'power-suit' ? 13 : 9, p.light)
        line(g, [[-8, -14], [-8, 14]], p.trim, 4.4)
      }
      out.filter(x => x.at !== 'rear').forEach(put)
      guns.filter(x => x.at !== 'rear' && x.draw !== 'coax').forEach(shoot)
      // The head or cockpit, with its visor.
      dot(g, mech ? 4 : 3, 0, mech ? 13 : 14, p.dark)
      g.beginPath()
      g.arc(mech ? 4 : 3, 0, mech ? 9 : 10, -.9, .9)
      g.strokeStyle = p.glow
      g.lineWidth = 4.4
      g.stroke()
      top.forEach(put)
    })
  } else {
    const jet = u.base === 'jet' || u.plan === 'fixed-wing'
    if (u.cls === 'aircraft' || u.cls === 'hover') {
      out.filter(x => x.at !== 'front').forEach(put)
      if (u.plan === 'envelope') {
        g.beginPath()
        g.ellipse(0, 0, l * 1.5, w * 1.35, 0, 0, 7)
        fillAndStroke(g, p.base, INK, 2.6)
        for (const k of [.35, .7]) {
          g.beginPath()
          g.ellipse(0, 0, l * 1.5, w * 1.35 * k, 0, 0, 7)
          g.strokeStyle = p.dark
          g.lineWidth = 2.4
          g.stroke()
        }
        for (const q of [-1, 1]) poly(g, [[-l * 1.2, q * 12], [-l * 1.6, q * 44], [-l * 1.35, q * 46], [-l * .9, q * 24]], p.trim)
      } else if (u.plan === 'disc') {
        dot(g, 0, 0, l * .95, p.base)
        dot(g, 0, 0, l * .7, p.light, null)
        dot(g, 0, 0, l * .64, p.base, null)
        for (let i = 0; i < 8; i++) dot(g, Math.cos(i * .785 + t) * l * .8, Math.sin(i * .785 + t) * l * .8, 4, p.glow, INK, 1.6)
        dot(g, 6, 0, 17, '#a8d4e6')
      } else if (ship) {
        // What holds it up, on both sides: four drums, two small hulls with lamps, or a row of petals. Then the hull, its deck and the bridge.
        for (const q of [-1, 1]) {
          if (flavour === 'soviet') for (const x of [l * .42, -l * .5]) { dot(g, x, q * w * .95, 17, p.dark); dot(g, x, q * w * .95, 11, p.glow); dot(g, x, q * w * .95, 7, p.base) }
          else if (flavour === 'allied') {
            poly(g, [[l * .34, q * w * 1.05], [-l * .1, q * w * 1.4], [-l * .9, q * w * 1.4], [-l * .84, q * w * .6], [-l * .1, q * w * .6]], p.dark)
            for (let i = 0; i < 3; i++) dot(g, -l * .16 - i * l * .25, q * w * 1.32, 7, p.glow)
          } else for (let i = -2; i < 3; i++) at(g, i * l * .27, q * w * .62, q * (1.57 + .2), () => { poly(g, [[0, -6], [18, -10], [32, -6], [28, 0], [32, 6], [18, 10], [0, 6]], p.base); line(g, [[10, 0], [22, 0]], p.glow, 4) })
        }
        const side: Point[] = flavour === 'empire' ? [[l * .72, w * .4], [l * .3, w * .72], [-l * .1, w * .6], [-l * .5, w * .72], [-l * .9, w * .3]] : [[l * .68, w * .5], [l * .25, w * .8], [-l * .75, w * .8], [-l, w * .5]]
        const all = (k: number, b: number): Point[] => [[(l + b) * k, 0], ...side.map(([x, y]): Point => [x * k, y * k]), ...side.map(([x, y]): Point => [x * k, -y * k]).reverse()]
        poly(g, all(1, 14), flavour === 'empire' ? p.dark : p.base)
        poly(g, all(.8, 6), flavour === 'empire' ? p.base : p.light, null)
        poly(g, [[l + 14, 0], [l * .82, w * .28], [l * .82, -w * .28]], p.trim)
        box(g, -l * .74, -w * .44, l * .5, w * .88, flavour === 'allied' ? 4 : 13, p.dark)
        box(g, -l * .4, -w * .34, 9, w * .68, 3, '#a8d4e6')
      } else if (jet) {
        poly(g, [[14, 0], [-12, -w * 2.1], [-34, -w * 2.1], [-24, 0], [-34, w * 2.1], [-12, w * 2.1]], p.base)
        poly(g, [[-44, 0], [-58, -26], [-70, -26], [-64, 0], [-70, 26], [-58, 26]], p.dark)
        poly(g, [[l + 18, 0], [l - 14, -11], [-l - 4, -10], [-l - 4, 10], [l - 14, 11]], p.light)
        poly(g, [[-22, -w * 2.08], [-14, -w * 2.08], [-10, -w * 1.5], [-20, -w * 1.5]], p.trim, null)
        poly(g, [[-22, w * 2.08], [-14, w * 2.08], [-10, w * 1.5], [-20, w * 1.5]], p.trim, null)
        g.beginPath()
        g.ellipse(l * .4, 0, 15, 6.4, 0, 0, 7)
        fillAndStroke(g, '#a8d4e6', INK, 2)
      } else {
        // A helicopter's tail, skids, body and glass.
        box(g, -l - 34, -5, 52, 10, 4, p.dark)
        box(g, -l - 42, -15, 9, 30, 3, p.trim)
        for (const q of [-1, 1]) box(g, -14, q * 27 - 7, 30, 14, 5, p.dark)
        g.beginPath()
        g.ellipse(2, 0, l * .82, 23, 0, 0, 7)
        fillAndStroke(g, p.base, INK, 2.6)
        g.beginPath()
        g.ellipse(l * .46, 0, 15, 14, 0, 0, 7)
        g.fillStyle = '#a8d4e6'
        g.fill()
        g.stroke()
        line(g, [[-20, -14], [-20, 14]], p.trim, 5)
      }
      out.filter(x => x.at === 'front').forEach(put)
      at(g, u.plan === 'disc' ? 0 : ship ? l * .16 : l * .5, 0, u.plan === 'disc' || !jet ? aim : aim * .25, () => {
        mainGun(14, .74)
        dot(g, 0, 0, ship ? 16 : 10, p.dark)
        if (ship) dot(g, 0, 0, 10, p.trim)
      })
      if (u.second) {
        for (const q of [-1, 1]) second(jet ? -16 : 2, q * (jet ? w * 1.1 : 30), .4)
      }
      guns.filter(x => x.draw !== 'coax').forEach(shoot)
      top.forEach(put)
    } else {
      out.forEach(put)
      if (u.plan === 'spider-frame' && u.base !== 'legs-multi') under(g, { ...u, base: 'legs-multi' }, p, l, w, { ...o, t })
      poly(g, FRAME_HULL[flavour](l, w), p.base)
      line(g, [[-6, -w + 9], [-6, w - 9]], p.trim, 5)
      at(g, 0, 0, aim, () => {
        mainGun(8, .7)
        if (u.second) second(4, -15, .42)
        dot(g, 0, 0, 14, p.light)
        dot(g, 5, 0, 6.4, INK)
        dot(g, 6, 0, 3.4, p.glow, null)
      })
      guns.filter(x => x.draw !== 'coax').forEach(shoot)
      top.forEach(put)
    }
    // Rotors, over everything else.
    if (u.base === 'rotor' && u.plan !== 'disc' && !ship && !beast) {
      const R = u.cls === 'drone' ? 22 : l * 1.25
      const hubs: Point[] = u.cls === 'drone' ? [[-l, -w], [l, -w], [-l, w], [l, w]] : [[2, 0]]
      for (const [x, y] of hubs) {
        g.save()
        g.globalAlpha *= .16
        dot(g, x, y, R, '#fff', null)
        g.globalAlpha *= 3.4
        for (let i = 0; i < (u.cls === 'drone' ? 2 : 4); i++) {
          at(g, x, y, t * 16 + i * Math.PI / (u.cls === 'drone' ? 1 : 2), () => box(g, 0, -2.6, R, 5.2, 2, '#e9edf2', '#16181c88', 1))
        }
        g.restore()
        dot(g, x, y, u.cls === 'drone' ? 4 : 8, IRON)
      }
    }
  }
  if (own.some(x => x.at === 'twist')) {
    lit({ at: 'twist' }, () => {
      if (o.only === 'twist') dot(g, 0, 0, l * 1.25, null, '#fff36b', 4)
    })
  }
  g.restore()
}

/** The parts of a card that the drawing reads (card.ts keeps them as plain data). */
type CardParts = {
  class: string
  flavour: Flavour
  body: { plan: string; size: string }
  mobility: { base: string; speed: string }
  armament: { primary: { family: string } | null; secondary: { family: string } | null }
}

/** What the drawing and the test range need to know of a card and its build. */
export function unitOf(card: Pick<Card, 'parts'>, build: Pick<Build, 'parts'>, words: Pick<WorkshopData['words'], 'families'>) {
  const p = card.parts as CardParts
  const a = p.armament
  /** The picture of a weapon family. */
  const d = (f: string | undefined) => f === undefined ? undefined : words.families[f]?.draw
  return {
    side: p.flavour,
    cls: p.class,
    plan: p.body.plan,
    base: p.mobility.base,
    size: p.body.size,
    speed: p.mobility.speed,
    main: a.primary ? d(a.primary.family) ?? 'cannon' : null,
    second: a.secondary ? d(a.secondary.family) ?? 'cannon' : null,
    twist: build.parts.find(x => x.kind === 'twist')?.id ?? null,
    parts: build.parts
      .filter(x => x.kind !== 'action')
      .map(x => ({ at: x.at, kind: x.kind, id: x.id, draw: x.draw, family: x.family, barrel: d(x.family), hand: !!x.hand })),
  } satisfies DrawnUnit
}

/** A small picture of one part: the unit pale, the part in full colour, and the view close to its place. */
export function drawPart(canvas: HTMLCanvasElement, u: DrawnUnit, at: string) {
  const g = canvas.getContext('2d')!
  const k = canvas.width / 150
  const s = scaleOf(u)
  const big = u.cls === 'infantry' || u.cls === 'drone' ? 30 : u.cls === 'walker' && turnsWhole(u) ? 38 : 58
  const places: Record<string, Point> = { front: [big, 0], rear: [-big, 0], action: [big * .7, 0], secondary: [big * .3, -14], coax: [big * .6, 8] }
  const spot = places[at] ?? [0, 0]
  const close = ['front', 'rear', 'action', 'secondary', 'coax'].includes(at) ? 1.15 : big < 40 ? .98 : .82
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, canvas.width, canvas.height)
  g.translate(canvas.width / 2, canvas.height / 2)
  g.scale(k * close / s * (big < 40 ? .95 : .8), k * close / s * (big < 40 ? .95 : .8))
  g.rotate(-.5)
  g.translate(-spot[0] * s, -spot[1] * s)
  g.globalAlpha = .26
  const faint = { ...u, twist: at === 'twist' ? u.twist : null }
  drawUnit(g, faint, { t: 1.3, aim: 0, pick: at === 'twist' ? null : at, roll: at === 'drive' ? 14 : 0, moving: true })
  if (at === 'twist') {
    g.globalAlpha = 1
    drawUnit(g, u, { t: 1.3, aim: .3, moving: true })
  }
}
