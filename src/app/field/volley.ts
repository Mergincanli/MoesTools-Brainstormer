// One pull of the trigger on the table: the flash and the shot of the main gun, as on the test range, without a target.
import { Vector3 } from 'three'
import { rnd, V, type Flying } from './blast.ts'
import { lookOf } from './shots.ts'
import type { Sparks } from './sparks.ts'

/** The barrels of the gun now, and the way it points. */
export interface Aimed { from: Vector3[]; to: Vector3 }
interface Bit { fam: string; q: Flying; v: Vector3; soft: boolean; far: number }

/** How fast shots and sprays fly, in units of length in a second, and how far they are followed. */
const FAST = 95, SPRAY = 48, FAR = 70
/** How many shots leave at one pull, and how far apart in time. */
const SHOTS: Record<string, [number, number]> = { stream: [7, .085], twin: [2, .2], clip: [3, .16], salvo: [5, .06] }
/** How long the ones last that are not shots. */
const LASTS: Record<string, number> = { arc: .5, cone: .55, ring: .55, melee: .24 }

export class Volley {
  private readonly sparks: Sparks
  private bits: Bit[] = []
  private held: { fam: string; way: string; t: number; left: number; next: number; gun: () => Aimed } | null = null
  private no = 0
  constructor(sparks: Sparks) { this.sparks = sparks }
  get busy(): boolean { return this.held !== null || this.bits.length > 0 || this.sparks.busy }
  clear(): void { this.held = null; this.bits = []; this.sparks.clear() }

  /** fam: the weapon family. way: how it fires. gun: asked in every picture, because the unit turns. */
  fire(fam: string, way: string, gun: () => Aimed): void { this.held = { fam, way, t: 0, left: SHOTS[way]?.[0] ?? 1, next: 0, gun } }

  private leave(fam: string, way: string, { from, to }: Aimed): void {
    const at = from[this.no++ % from.length]
    if (!at) return
    lookOf(fam).flash(this.sparks, at, to, 1)
    const lob = way === 'burst'
    this.fly(fam, { at: at.clone(), to: to.clone(), size: way === 'stream' ? .35 : .7, age: 0, seed: Math.random(), lob }, lob ? to.clone().multiplyScalar(34).setY(30) : to.clone().multiplyScalar(way === 'guided' ? 45 : FAST), false)
  }
  private fly(fam: string, q: Flying, v: Vector3, soft: boolean): void { this.bits.push({ fam, q, v, soft, far: 0 }) }

  step(dt: number): void {
    const { sparks, held } = this
    if (held) {
      const gun = held.gun(), look = lookOf(held.fam), lasts = held.fam === 'railgun' && held.way === 'single' ? .22 : LASTS[held.way], first = held.t === 0, k = lasts ? held.t / lasts : 0
      if (!lasts) {
        if (held.t >= held.next) { this.leave(held.fam, held.way, gun); held.left--; held.next += SHOTS[held.way]?.[1] ?? 0 }
        if (!held.left) this.held = null
      } else if (held.way === 'ring') look.wave?.(sparks, V(0, .1, 0), 15, Math.min(1, k))
      else if (held.way === 'melee') look.swing?.(sparks, V(), Math.atan2(gun.to.z, gun.to.x), 11, Math.min(1, k))
      else if (held.way === 'cone') {
        const at = gun.from[0]
        if (at) for (let i = 0; i < 2; i++) this.fly(held.fam, { at: at.clone(), to: gun.to.clone(), size: rnd(.6, 1.25), age: 0, seed: Math.random(), lob: false }, gun.to.clone().applyAxisAngle(V(0, 1, 0), rnd(-.12, .12)).multiplyScalar(rnd(.8, 1.15) * SPRAY), true)
      } else {
        const at = gun.from[0]
        if (first && at && held.fam === 'railgun') look.flash(sparks, at, gun.to, 1)
        if (at) look.beam?.(sparks, at, at.clone().addScaledVector(gun.to, 30).setY(2.4), held.fam === 'railgun' ? 1.4 * (1 - k) : 1)
      }
      if (this.held) { held.t += dt; if (lasts && held.t > lasts) this.held = null }
    }
    for (const b of this.bits) {
      const { q } = b, look = lookOf(b.fam)
      if (q.age) { q.at.addScaledVector(b.v, dt); b.far += b.v.length() * dt }
      if (q.lob) b.v.y -= 42 * dt
      q.to.copy(b.v).normalize()
      if (b.soft) look.cloud?.(sparks, q)
      else { look.shot(sparks, q); look.trail?.(sparks, q, dt) }
      q.age += dt
    }
    this.bits = this.bits.filter(b => b.far < (b.soft ? 30 : FAR) && b.q.at.y > -1)
    sparks.step(dt)
    sparks.draw()
  }
}
