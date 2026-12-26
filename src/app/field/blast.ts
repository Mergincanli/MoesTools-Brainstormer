// What a look of a weapon family is, and what more than one of them uses: a flash of powder, a blast, chips, smoke.
// The looks themselves are in looks-*.ts. Lengths are in units of length, times in seconds.
import { Vector3 } from 'three'
import type { Sparks } from './sparks.ts'

/** A shot in the air. */
export interface Flying {
  at: Vector3
  /** The direction it flies in, one unit long. */
  to: Vector3
  /** Its radius: .35 is a bullet, .8 a tank's shell, 1.2 a very large one. */
  size: number
  /** Seconds since it left, and a number from 0 to 1 that makes it differ from the next one. */
  age: number
  seed: number
  /** It goes up in an arc and comes down on its target. */
  lob: boolean
}
/** How one family of weapons looks. `s` draws: solid, strip and mark for this one picture, add and burst for what flies on by itself. */
export interface Look {
  /** The colour of the family, for what has none of its own. */
  colour: string
  /** The flash when a shot leaves. size: 1 for a main gun, about .6 for a small one. */
  flash(s: Sparks, at: Vector3, to: Vector3, size: number): void
  /** The shot itself, in every picture. */
  shot(s: Sparks, q: Flying): void
  /** What it leaves behind it. dt: the seconds since the last picture. */
  trail?(s: Sparks, q: Flying, dt: number): void
  /** One bit of a spray (flames, gas, cold, pellets): there are up to a hundred of these at once, so draw one shape. */
  cloud?(s: Sparks, q: Flying): void
  /** A beam that stands from a to b, in every picture. wide: 1 for the main gun. seed changes with every picture. */
  beam?(s: Sparks, a: Vector3, b: Vector3, wide: number): void
  /** It hits something. to: the direction it came from. size: as of the shot. */
  hit(s: Sparks, at: Vector3, to: Vector3, size: number): void
  /** A blast on the ground, r wide. */
  blast(s: Sparks, at: Vector3, r: number): void
  /** A wave around the unit that grows to r. k: 0 at its start, 1 at its end. */
  wave?(s: Sparks, at: Vector3, r: number, k: number): void
  /** A blade that swings around the unit, r wide, from the angle a - 1.25 to a + 1.25. k: 0 at its start, 1 at its end. */
  swing?(s: Sparks, at: Vector3, a: number, r: number, k: number): void
}

export const rnd = (a: number, b: number): number => a + Math.random() * (b - a)
export const V = (x = 0, y = 0, z = 0): Vector3 => new Vector3(x, y, z)
/** A direction near `to`: spread 0 is the same, 1 is anywhere in front. */
export const about = (to: Vector3, spread: number): Vector3 => V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(spread).add(to).normalize()
/** A direction up and out, in a dome. */
export const dome = (up = .6): Vector3 => { const a = rnd(0, Math.PI * 2); return V(Math.cos(a), rnd(up * .5, up * 1.6), Math.sin(a)).normalize() }

export const FIRE = ['#fff6d8', '#ffd34d', '#ff9a2a', '#e8481e'] as const
export const SMOKE = ['#8c8480', '#a49c96', '#b8b0a8'] as const
export const SOOT = ['#4c4648', '#5e5858', '#767070'] as const

/** A flash of burning powder: a star, a few sparks and a little smoke. */
export function powder(s: Sparks, at: Vector3, to: Vector3, size: number, colour = '#ffb52e', smoke = 2): void {
  s.add({ shape: 'star', at, v: to.clone().multiplyScalar(4), life: .1, size: 3.4 * size, grow: 'pop', colours: ['#fff2c0', colour], shine: 1, along: true })
  s.burst(Math.round(4 * size), () => ({ shape: 'spark', at, v: about(to, .5).multiplyScalar(rnd(18, 42)), life: rnd(.08, .2), size: .22 * size, colours: [colour], shine: 1, streak: .03, drag: 3 }))
  s.burst(Math.round(smoke * size), () => ({ shape: 'puff', wait: .05, at: at.clone().addScaledVector(to, rnd(.3, 1.4)), v: about(to, .5).multiplyScalar(rnd(2, 7)), life: rnd(.35, .8), size: rnd(.8, 1.5) * size, grow: 'puff', colours: SMOKE, drag: 4, fall: -2 }))
}
/** Smoke after a fire. It has no line around it: with one it reads as stones. */
export const smoke = (s: Sparks, at: Vector3, r: number, n: number, wait = .12): void =>
  s.burst(n, i => ({ shape: 'puff', wait: wait + i * .03, at: at.clone().add(V(rnd(-.45, .45) * r, rnd(.1, .5) * r, rnd(-.45, .45) * r)), v: V(rnd(-2, 2), rnd(3, 7), rnd(-2, 2)), life: rnd(.7, 1.25), size: rnd(.22, .42) * r, grow: 'puff', colours: ['#6f6864', '#8c8480', '#a8a19b', '#c2bbb4'], shine: -1, drag: 1.6, fall: -2.5 }))
/** A blast of fire, smoke and splinters. */
export function explode(s: Sparks, at: Vector3, r: number, colours: readonly string[] = FIRE): void {
  const k = r / 6
  s.add({ shape: 'spark', at: at.clone().setY(at.y + .6), life: .12, size: r * .9, grow: 'pop', colours: ['#ffffff'], shine: 1 })
  // big lobes and small ones around them, each a little later than the last: one lump of fire would read as a ball
  s.burst(Math.min(18, Math.round(7 + r)), i => { const d = dome(.8), big = i % 3 === 0; return { shape: 'puff', wait: i * .006, at: at.clone().addScaledVector(d, rnd(.15, .4) * r), v: d.multiplyScalar((big ? rnd(4, 8) : rnd(9, 15)) * k + 2), life: big ? rnd(.38, .52) : rnd(.24, .42), size: (big ? rnd(.42, .58) : rnd(.2, .34)) * r, grow: 'puff', colours, shine: .85, drag: 4.5, fall: -7 } })
  for (let i = 0; i < 5; i++) { const d = dome(.5); s.add({ shape: 'flake', at: at.clone().addScaledVector(d, r * .3), v: d.multiplyScalar(rnd(12, 18) * k + 4), life: rnd(.2, .34), size: rnd(.5, .8) * r, along: true, grow: 'puff', colours, shine: .9, drag: 4 }) }
  smoke(s, at, r, Math.min(12, Math.round(5 + r * .6)))
  s.burst(Math.round(6 + r), () => ({ shape: Math.random() < .5 ? 'chunk' : 'shard', at, v: dome(1).multiplyScalar(rnd(9, 22) * (.6 + k * .4)), life: rnd(.7, 1.3), size: rnd(.3, .75), colours: ['#4a4440'], fall: 38, spin: rnd(1, 3), ground: 'bounce' }))
  s.burst(8, () => ({ shape: 'spark', at, v: dome(.9).multiplyScalar(rnd(20, 46)), life: rnd(.18, .4), size: .3, colours: ['#ffd34d', '#ff9a2a'], shine: 1, streak: .04, drag: 3, fall: 20 }))
}
/** Sparks and dirt where a bullet hits. */
export function chip(s: Sparks, at: Vector3, to: Vector3, size: number, colour = '#ffd34d'): void {
  const back = to.clone().negate()
  s.add({ shape: 'spark', at, life: .1, size: 1 + size, grow: 'pop', colours: ['#fff6d8', colour], shine: 1 })
  s.burst(4, () => ({ shape: 'spark', at, v: about(back, .9).multiplyScalar(rnd(10, 26)), life: rnd(.1, .24), size: .16 + size * .1, colours: [colour], shine: 1, streak: .035, fall: 30 }))
  s.burst(2, () => ({ shape: 'puff', at, v: about(back, .9).multiplyScalar(rnd(1, 4)), life: rnd(.25, .45), size: .5 + size, grow: 'puff', colours: SMOKE, drag: 4, fall: -2 }))
}
