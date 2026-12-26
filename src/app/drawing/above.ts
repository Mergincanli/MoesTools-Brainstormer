// The units of the test range in the drawings of the stage, seen from above. The unit you drive is drawn live. The targets
// are drawn once for each direction and step, and then used again.
import type { Above, Moment, Stage } from '../stage.ts'
import { drawAura, drawUnit, scaleOf } from './draw.ts'
import type { DrawnUnit, DrawOptions } from './types.ts'

/** How long one unit of length is on the range. */
const LENGTH = 8.6
/** The directions and the steps that a target is drawn in. */
const WAYS = 24, STEPS = 6
/** How far a target drives in all its steps together. */
const STRIDE = 6
/** New pictures of targets in one frame: the rest wait for the next one. */
const NEW = 2
/** A unit is drawn finer than the canvas it goes on, so that its lines stay smooth. */
const fine = (px: number): number => px * (devicePixelRatio < 1.5 ? 1.7 : 1.25)
const TAU = Math.PI * 2

interface Baked { above: Above; sprites: Map<number, HTMLCanvasElement> }
const copyOf = (c: HTMLCanvasElement, into?: HTMLCanvasElement): HTMLCanvasElement => {
  const to = into ?? document.createElement('canvas')
  if (to.width !== c.width) to.width = to.height = c.width
  const g = to.getContext('2d')
  g?.clearRect(0, 0, to.width, to.height)
  g?.drawImage(c, 0, 0)
  return to
}

/** A drawUnit for the range. stop() gives the surface of the stage back. */
export function drawAbove(stage: Stage): { draw: typeof drawUnit; stop: () => void } {
  const baked = new Map<string, Baked>()
  let me: { u: DrawnUnit; above: Above; sprite: HTMLCanvasElement } | null = null
  let frame = 0, made = 0, last = 0, slow = 16

  /** Puts a picture on the range, upright, with the unit where the canvas has been moved to. */
  const put = (g: CanvasRenderingContext2D, sprite: HTMLCanvasElement, reach: number, heading: number, more = 0): void => {
    const r = reach * LENGTH
    g.save()
    g.rotate(more - heading)
    g.imageSmoothingQuality = 'high'
    g.drawImage(sprite, -r, -r, r * 2, r * 2)
    g.restore()
  }
  /** One of the pictures that are kept: the nearest direction and step. */
  const kept = (g: CanvasRenderingContext2D, u: DrawnUnit, heading: number, px: number, m: Moment): void => {
    const key = `${u.side} ${u.cls} ${u.plan} ${u.base} ${u.size} ${u.main} ${u.parts.length}`
    let b = baked.get(key)
    if (!b) { b = { above: stage.above(u, Math.min(fine(px), 32)), sprites: new Map() }; baked.set(key, b) }
    const way = (Math.round(heading / TAU * WAYS) % WAYS + WAYS) % WAYS, step = m.moving ? Math.floor((m.roll / STRIDE % 1 + 1) % 1 * STEPS) : STEPS
    let id = way * 10 + step, sprite = b.sprites.get(id)
    if (!sprite && (made < NEW || !b.sprites.size)) {
      made++
      sprite = copyOf(b.above.draw({ ...m, heading: way / WAYS * TAU, aim: 0, roll: step / STEPS * STRIDE }))
      b.sprites.set(id, sprite)
    } else if (!sprite) [id, sprite] = [...b.sprites].sort(([p], [q]) => apart(p, way) - apart(q, way))[0] ?? [id, undefined]
    if (sprite) put(g, sprite, b.above.reach, heading, Math.atan2(Math.sin(heading - Math.floor(id / 10) / WAYS * TAU), Math.cos(heading - Math.floor(id / 10) / WAYS * TAU)))
  }
  const apart = (id: number, way: number): number => { const d = Math.abs(Math.floor(id / 10) - way); return Math.min(d, WAYS - d) }

  const draw = (g: CanvasRenderingContext2D, u: DrawnUnit, o: DrawOptions = {}): void => {
    const at = g.getTransform(), heading = Math.atan2(at.b, at.a), px = Math.hypot(at.a, at.b) * LENGTH, s = scaleOf(u)
    const m: Moment = { heading, aim: o.aim ?? 0, roll: (o.roll ?? 0) * s / LENGTH, moving: o.moving ? 1 : 0, kick: o.recoil ?? 0, t: o.t ?? 0, aims: o.aims }
    if (!o.live || o.ghost) return kept(g, u, heading, px, { ...m, kick: 0, aims: undefined })
    // The unit that you drive. It is the last one of a frame, so here the next frame begins.
    const now = performance.now()
    slow += (Math.min(200, now - last) - slow) * .1
    last = now
    made = 0
    if (me?.u !== u) { me?.above.dispose(); me = { u, above: stage.above(u, fine(px)), sprite: document.createElement('canvas') }; frame = 0 }
    // On a slow computer it is drawn less often than the range.
    if (frame++ % (slow > 45 ? 3 : 1) === 0) copyOf(me.above.draw(m), me.sprite)
    g.save()
    g.scale(s, s)
    drawAura(g, u, o, 58, 33)
    g.restore()
    if (u.twist === 'twin-line') {
      g.save()
      g.translate(0, 110 * s)
      g.strokeStyle = '#ff7a3a'
      g.lineWidth = 5 + Math.sin(m.t * 14) * 2
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, -110 * s)
      g.stroke()
      put(g, me.sprite, me.above.reach, heading)
      g.restore()
    }
    put(g, me.sprite, me.above.reach, heading)
    if (!o.muzzle) return
    g.save()
    g.rotate(-heading)
    for (const gun of ['main', 'second'] as const) {
      const p = me.above.mouth(gun)
      if (p) o.muzzle(gun, g.getTransform().transformPoint({ x: p.x * LENGTH, y: p.y * LENGTH }))
    }
    g.restore()
  }
  return { draw: draw as typeof drawUnit, stop: () => { me?.above.dispose(); for (const b of baked.values()) b.above.dispose(); stage.home() } }
}
