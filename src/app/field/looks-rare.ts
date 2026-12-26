// How the strange ones look on the test range: cold, magnets, minds, small machines, a drain, a repair arm, blades.
import { Quaternion, type Vector3 } from 'three'
import { about, dome, rnd, V, type Flying, type Look } from './blast.ts'
import type { Particle, Sparks } from './sparks.ts'

const TAU = Math.PI * 2
/** Towards the camera: what is moved this way stays where it is in the picture, but lies on top. */
const NEAR = V(0, .8, .6)
/** So far in front of the middle of a target that it lies on top of a tank. */
const onTop = (at: Vector3, far = 4): Vector3 => at.clone().addScaledVector(NEAR, far)
/** What is up and what is right in the picture: a sign drawn along these is seen from the front. */
const HIGH = V(0, .6, -.8), RIGHT = V(1, 0, 0)
/** Strips with this number and puffs that touch are one soft shape, with no line between them. */
const SOFT = 239

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
/** 0 at a, 1 at b and straight between them; it stays at that outside. a may be the larger one. */
const ramp = (a: number, b: number, x: number): number => Math.min(1, Math.max(0, (x - a) / (b - a)))
/** The part of a number behind the point, also for numbers below 0. */
const part = (x: number): number => x - Math.floor(x)
/** 0 at both ends and 1 in the middle of 0 to 1. */
const hump = (k: number): number => Math.sin(Math.PI * Math.min(1, Math.max(0, k)))
/** A place on a circle that lies flat. */
const round = (at: Vector3, r: number, a: number, y = 0): Vector3 => V(at.x + Math.cos(a) * r, at.y + y, at.z + Math.sin(a) * r)
/** Left of a direction, flat on the ground. */
const leftOf = (d: Vector3): Vector3 => { const v = V(d.z, 0, -d.x); return v.lengthSq() < 1e-6 ? v.set(1, 0, 0) : v.normalize() }
const turned = (x: number, y: number, z: number, a: number): Quaternion => new Quaternion().setFromAxisAngle(V(x, y, z).normalize(), a)

/** True once in so many seconds, however fast the computer draws. */
const clocks = new WeakMap<Sparks, Map<string, number>>()
function every(s: Sparks, what: string, seconds: number): boolean {
  let c = clocks.get(s)
  if (!c) clocks.set(s, c = new Map())
  const last = c.get(what) ?? -9
  if (s.t - last < seconds) return false
  c.set(what, s.t)
  return true
}
/** A bit of a spray sinks (or climbs) until it is as far as its target. True once, when it gets there. */
const heights = new WeakMap<Vector3, number>()
function arrives(q: Flying): boolean {
  const was = heights.get(q.at)
  if (was === Infinity) return false
  const there = was !== undefined && Math.abs(was - q.at.y) < 1e-5
  heights.set(q.at, there ? Infinity : q.at.y)
  return there
}
/** Where a bit of a spray is when the spray is wider than its shots: a fan. */
const fanned = (q: Flying, wide: number): Vector3 => q.at.clone().addScaledVector(leftOf(q.to), (part(q.seed * 57.3) - .5) * wide * Math.min(1, q.age * 1.6))
/** Strips through places in a row. wide: at each of them. */
function ribbon(s: Sparks, p: readonly Vector3[], wide: (i: number) => number, colour: string, core: number, piece: number): void {
  for (let i = 0; i + 1 < p.length; i++) s.strip(p[i]!, p[i + 1]!, [wide(i), wide(i + 1)], colour, core, piece)
}

// ---- cold

const ICE = ['#e9faff', '#8edcff', '#3fa6f2', '#2478d8'] as const
/** Ice that grows out of the ground and shrinks away. lean: where its tip leans to. */
const crystal = (x: number, z: number, size: number, lean: Vector3, wait = 0): Particle => ({
  // it does not move: its speed only says where it points. It leans away from the camera, or it would look short
  shape: 'flake', at: V(x, .1, z), v: V(lean.x, 1, lean.z - .7).multiplyScalar(.01), along: true, long: 1.35, life: rnd(.8, 1.2), wait, size, grow: 'puff', colours: [ICE[1], ICE[2]], shine: .12,
})
/** The same somewhere around a target: beside it and in front of it, where you see it. */
const rime = (at: Vector3, size: number): Particle => { const w = rnd(-.5, Math.PI + .5), r = rnd(3.2, 6); return crystal(at.x + Math.cos(w) * r, at.z + Math.sin(w) * r * .8, size, V(Math.cos(w) * .5, 0, Math.sin(w) * .4)) }
const cold = (at: Vector3, v: Vector3, size: number, wait = 0): Particle => ({ shape: 'puff', at, v, life: rnd(.35, .6), wait, size, grow: 'puff', colours: ['#f2fcff', '#c4ecff', '#8fd4fb'], shine: .5, drag: 4, fall: -1 })
/** Splinters that stand out to all sides, as from a frozen drop. */
function spikes(s: Sparks, at: Vector3, size: number, n: number): void {
  s.burst(n, i => { const d = V(Math.cos(i / n * TAU), rnd(.1, .9), Math.sin(i / n * TAU)).normalize(); return { shape: 'flake', at: at.clone().addScaledVector(d, size * .35), v: d.multiplyScalar(3), along: true, long: 1.3, life: rnd(.24, .36), size: size * rnd(.75, 1.15), grow: 'pop', colours: [ICE[1], ICE[2]], shine: .25 } })
}
const cryo: Look = {
  colour: ICE[2],
  flash: (s, at, to, size) => {
    s.burst(5, i => { const d = about(to, i ? .55 : 0); return { shape: 'flake', at: at.clone().addScaledVector(d, .5), v: d.multiplyScalar(9), along: true, long: i ? 1.2 : 1.8, life: .13, size: (i ? 1.5 : 2.2) * size, grow: 'pop', colours: [ICE[0], ICE[1]], shine: .7 } })
    s.burst(2, () => cold(at.clone().addScaledVector(to, 1), about(to, .4).multiplyScalar(6), 1.5 * size))
  },
  shot: (s, q) => {
    s.solid('flake', q.at, 1.5 + q.size * 1.3, ICE[1], { to: q.to, long: 1.7, shine: .2 })
    s.strip(q.at.clone().addScaledVector(q.to, -Math.min(6, q.age * 80)), q.at, [0, .5 + q.size * .5], ICE[2], .4)
  },
  trail: (s, q) => { if (every(s, 'cryo', .05)) s.add(cold(q.at, about(q.to, .8).multiplyScalar(3), 1 + q.size * .6)) },
  cloud: (s, q) => {
    const k = q.age, end = 1 - ramp(.62, .95, k), at = fanned(q, 13)
    // the splinters lie on top of the clouds: mixed up they would be a heap of lines
    if (q.seed < .36) s.solid('flake', onTop(at, 2), (2 + q.size) * ramp(.03, .26, k) * Math.max(.4, end), q.seed < .2 ? ICE[2] : ICE[1], { q: turned(q.seed * 9 % 1 - .5, 1, q.seed * 23 % 1 - .5, q.seed * 40 + k * 9), long: .95, shine: .15 })
    else if (q.seed < .72) s.solid('puff', onTop(at, -1.4), (.9 + q.size * (.8 + k * 3)) * end, q.seed < .5 ? '#ddf5ff' : q.seed < .62 ? '#b4e4fd' : '#8fd2f8', { shine: .6 })
    if (arrives(q) && q.seed < .3) s.add(rime(q.at, rnd(1.7, 2.9)))
  },
  beam: (s, a, b, wide) => {
    // a ray that freezes the air: ice grows out of both its sides, larger towards the target
    const end = onTop(b, 3), d = end.clone().sub(a), far = d.length(), side = leftOf(d), n = Math.max(3, Math.round(far / 2.3))
    s.strip(a, end, [.8 * wide, 1.35 * wide], ICE[2], .5)
    for (let i = 1; i < n; i++) {
      const k = i / n, up = i % 2 ? 1 : -1, grown = .75 + .25 * Math.sin(s.t * 7 + i * 2.4)
      s.solid('flake', a.clone().lerp(end, k).addScaledVector(side, up * .5).addScaledVector(NEAR, .3), (1.5 + k * 1.2) * wide * grown, i % 3 ? ICE[1] : ICE[2], { to: d.clone().normalize().addScaledVector(side, up * 1.3), long: 1.15, shine: .2 })
    }
    if (every(s, 'cryo-beam', .07)) s.add(rime(b, rnd(1.6, 2.7) * Math.min(1, wide + .2)))
  },
  hit: (s, at, _to, size) => {
    spikes(s, onTop(at, 2.5), 1.7 + size * 1.3, 6)
    s.burst(2, () => cold(at, dome().multiplyScalar(4), 1.1 + size))
    s.add(crystal(at.x + rnd(-2, 2), at.z + rnd(.5, 2.5), 1.4 + size, V(rnd(-.4, .4), 0, .3)))
  },
  blast: (s, at, r) => {
    spikes(s, onTop(at), r * .5, 7)
    const n = Math.min(18, Math.round(7 + r))
    s.burst(n, i => { const w = i / n * TAU + rnd(-.15, .15), k = i % 2 ? .82 : .5; return crystal(at.x + Math.cos(w) * r * k, at.z + Math.sin(w) * r * k, r * (i % 2 ? .24 : .34) * rnd(.8, 1.15) + .5, V(Math.cos(w) * .8, 0, Math.sin(w) * .8), k * .09) })
    s.burst(6, () => { const d = dome(.3); return cold(at.clone().addScaledVector(d, r * .3), d.multiplyScalar(r * 2.2), r * rnd(.25, .4)) })
  },
  wave: (s, at, r, k) => {
    const w = r * mix(.15, .96, k), n = 26
    s.mark('ring', at.x, at.z, w, ICE[1], 1, 0, .1 * (1 - k) + .02)
    for (let i = 0; i < n; i++) s.solid('flake', round(at, w * (i % 2 ? .97 : .88), i / n * TAU), (i % 2 ? 3.4 : 2.4) * hump(.2 + k * .68), i % 2 ? ICE[1] : ICE[2], { to: V(Math.cos(i / n * TAU), 1.3, Math.sin(i / n * TAU)), long: 1.3, shine: .15 })
  },
}

// ---- magnets

const RED = '#ff4a1c', IRON = ['#9aa3b2', '#6f7888', '#c6ccd6'] as const
/** A horseshoe that lies flat: round towards `to`, its two pale ends open to the back. */
function horseshoe(s: Sparks, at: Vector3, to: Vector3, r: number, wide: number, piece: number, colour = RED): void {
  const side = leftOf(to), front = V(to.x, to.y, to.z).normalize(), p: Vector3[] = [], n = 8
  const put = (x: number, z: number): number => p.push(at.clone().addScaledVector(side, x * r).addScaledVector(front, z * r))
  put(1, -.75)
  for (let i = 0; i <= n; i++) { const w = i / n * Math.PI; put(Math.cos(w), Math.sin(w)) }
  put(-1, -.75)
  ribbon(s, p, () => wide, colour, 0, piece)
  for (const x of [1, -1]) s.strip(at.clone().addScaledVector(side, x * r).addScaledVector(front, -.7 * r), at.clone().addScaledVector(side, x * r).addScaledVector(front, -1.25 * r), wide * 1.12, '#fff3e6', 1, piece)
}
const scrap = (i: number): 'chunk' | 'shard' | 'casing' => i % 3 === 0 ? 'chunk' : i % 3 === 1 ? 'shard' : 'casing'
/** Bits of iron that are pulled to a place from all sides. */
const pulled = (s: Sparks, at: Vector3, r: number, n: number, life: number, size: number): void =>
  s.burst(n, i => { const d = V(Math.cos(i / n * TAU + .3), rnd(.1, .8), Math.sin(i / n * TAU + .3)); return { shape: scrap(i), at: at.clone().addScaledVector(d, r), v: d.multiplyScalar(-r / life), life, size: size * rnd(.8, 1.2), colours: [IRON[i % 3]!], spin: 3 } })
const magnetic: Look = {
  colour: RED,
  flash: (s, at, to, size) => {
    s.add({ shape: 'star', at, v: to.clone(), life: .11, size: 2.8 * size, grow: 'pop', colours: ['#ffd9b8', RED], shine: 1, along: true })
    pulled(s, at.clone().addScaledVector(to, 1.5), 3.8 * size, 4, .15, 1.3)
  },
  shot: (s, q) => {
    // a thrown magnet that spins, and the scrap that runs after it
    const w = q.age * 17 + q.seed * 6, r = 1.05 + q.size * .75
    for (let i = 3; i > 0; i--) { const far = i * (1.1 + q.size), v = q.age * 14 - i * 1.3; if (q.age * 60 > far) s.solid(scrap(i), q.at.clone().addScaledVector(q.to, -far - .6).addScaledVector(leftOf(q.to), Math.sin(v) * .8), (1.5 + q.size * .5) * (1 - i * .14), IRON[i % 3]!, { q: turned(1, i, .4, q.age * 12 + i) }) }
    horseshoe(s, onTop(q.at, 1), V(Math.cos(w), 0, Math.sin(w)), r, .62 + q.size * .34, 231 + Math.floor(q.seed * 7))
  },
  cloud: (s, q) => {
    if (q.seed < .4) return s.solid(scrap(Math.floor(q.seed * 60)), fanned(q, 5), (1 + q.size * .6) * (1 - ramp(.7, 1, q.age)), IRON[Math.floor(q.seed * 90) % 3]!, { q: turned(q.seed, 1, .3, q.age * 14 + q.seed * 50) })
    if (q.seed < .5) horseshoe(s, onTop(q.at, 1.5), q.to, 1 + q.age * 2.4, .6, 224 + Math.floor(q.seed * 100) % 10)
  },
  beam: (s, a, b, wide) => {
    // it pulls: all of it goes from the target to the barrel
    const back = a.clone().sub(b), far = back.length(), n = Math.max(2, Math.round(far / 5))
    for (let i = 0; i < n; i++) {
      const k = part(i / n + s.t * 1.5 * 5 / n), r = mix(3.3, 1, k) * wide * ramp(-.08, .1, k)
      horseshoe(s, onTop(b).lerp(a, k * .94), back, r, mix(1.1, .6, k) * wide, 231 + i % 6, i % 2 ? RED : '#ff8a2a')
    }
    const side = leftOf(back)
    for (let i = 0; i < 5; i++) {
      const k = part(i / 5 + s.t * 1.15) ** 1.4, w = i * 2.4 + k * 7, r = (1 - k) * 1.5 * wide
      s.solid(scrap(i), onTop(b, 4.5).lerp(a, k).addScaledVector(side, Math.cos(w) * r).add(V(0, .6 + Math.sin(w) * r * .6, 0)), 1.5 * ramp(1, .88, k) * Math.min(1, wide + .2), IRON[i % 3]!, { q: turned(i, 1, .5, s.t * 9 + i) })
    }
  },
  hit: (s, at, _to, size) => {
    const top = onTop(at, 2.5)
    pulled(s, top, 3.4 + size, 5, .17, 1.3 + size * .4)
    s.add({ shape: 'spark', at: top, wait: .1, life: .2, size: 2.6 + size * 1.4, grow: 'pop', colours: ['#ffd9b0', '#ff8a3a', RED], shine: 1 })
  },
  blast: (s, at, r) => {
    pulled(s, onTop(at, 2), r * .95, Math.min(14, Math.round(6 + r * .6)), .26, 1.1 + r * .07)
    s.burst(12, i => { const d = V(Math.cos(i / 12 * TAU), .05, Math.sin(i / 12 * TAU)); return { shape: 'spark', at: at.clone().addScaledVector(d, r), v: d.multiplyScalar(-r / .3), life: .28, size: 1, colours: [RED, '#ff7a2a'], shine: 1, streak: .1 } })
    s.add({ shape: 'spark', at: onTop(at), wait: .2, life: .24, size: r * .85, grow: 'pop', colours: ['#ffd9b0', '#ff9440', RED], shine: 1 })
    s.burst(6, i => ({ shape: scrap(i), at, wait: .24, v: dome(.9).multiplyScalar(rnd(8, 14)), life: rnd(.6, 1), size: rnd(1, 1.6), colours: [IRON[i % 3]!], fall: 34, spin: 2, ground: 'bounce' }))
  },
  wave: (s, at, r, k) => {
    s.mark('ring', at.x, at.z, r * ramp(0, .3, k), RED, 1 - k * k, 0, .06)
    for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, d = V(-Math.cos(w), 0, -Math.sin(w)); horseshoe(s, round(at, r * mix(.9, .22, k), w, 1.5), d, mix(3.4, 1.2, k), mix(1.1, .6, k), 231 + i % 6) }
  },
}

// ---- minds

const MIND = ['#f0dcff', '#b46cff', '#7a34e0', '#4a1fa8'] as const
/** A petal that glides out and stops. */
const petal = (at: Vector3, d: Vector3, far: number, size: number, life: number): Particle => ({ shape: 'leaf', at, v: d.clone().multiplyScalar(far * 5), drag: 5, along: true, long: 1.5, life, size, colours: [MIND[0], MIND[1], MIND[2]], shine: .5 })
/** Petals in a circle that turns around a place. */
function crown(s: Sparks, at: Vector3, r: number, n: number, size: number, spin: number): void {
  for (let i = 0; i < n; i++) { const w = i / n * TAU + spin; s.solid('leaf', round(at, r, w, Math.sin(w * 2 + spin) * .3), size, i % 2 ? MIND[1] : MIND[0], { to: V(-Math.sin(w), .1, Math.cos(w)), long: 1.6, shine: .45 }) }
}
const psionic: Look = {
  colour: MIND[1],
  flash: (s, at, to, size) => {
    s.add({ shape: 'orb', at, v: to.clone(), along: true, life: .2, size: 2.4 * size, grow: 'puff', colours: [MIND[0], MIND[1], MIND[2]], shine: .8 })
  },
  shot: (s, q) => {
    // a wisp: a bright head and a tail that winds
    const side = leftOf(q.to), long = Math.min(7, q.age * 60), n = 8, p: Vector3[] = [], r = .95 + q.size * .75
    for (let i = 0; i <= n; i++) { const k = i / n; p.push(q.at.clone().addScaledVector(q.to, -k * long).addScaledVector(side, Math.sin(k * 8 - q.age * 26 + q.seed * 6) * .9 * k)) }
    ribbon(s, p, i => r * .95 * (1 - i / n), MIND[2], 0, 238)
    s.solid('ball', q.at, r * 1.35, MIND[1], { shine: .6 })
    s.solid('ball', q.at.clone().addScaledVector(NEAR, r * .5), r * .7, '#ffffff', { shine: 1 })
  },
  cloud: (s, q) => {
    const w = q.age * 9 + q.seed * 40
    if (q.seed < .6) s.solid('leaf', fanned(q, 6).add(V(Math.cos(w) * .8, 0, Math.sin(w) * .8)), (1.2 + q.size * .6) * (1 - ramp(.7, 1, q.age)), MIND[Math.floor(q.seed * 5)]!, { to: V(-Math.sin(w), .2, Math.cos(w)), long: 1.6, shine: .4 })
  },
  beam: (s, a, b, wide) => {
    const d = b.clone().sub(a), far = d.length(), side = leftOf(d), up = side.clone().cross(d).normalize(), n = Math.min(30, Math.max(8, Math.round(far * 1.1)))
    if (up.y < 0) up.negate()
    const end = onTop(b, 3)
    for (let j = 0; j < 3; j++) {
      const p: Vector3[] = []
      for (let i = 0; i <= n; i++) { const k = i / n, w = k * far * .42 - s.t * 2.6 + j * TAU / 3, r = 1.6 * wide * hump(k) ** .5; p.push(a.clone().lerp(end, k).addScaledVector(side, Math.cos(w) * r).addScaledVector(up, Math.sin(w) * r)) }
      ribbon(s, p, () => .72 * wide, MIND[j]!, 0, 236 + j)
    }
    crown(s, b.clone().setY(b.y + 1.6), 5.4 * Math.min(1, wide + .2), 7, 2.1, s.t * 1.8)
  },
  hit: (s, at, _to, size) => {
    at = onTop(at, 2.5)
    s.add({ shape: 'ball', at, life: .3, size: 1.8 + size, grow: 'pop', colours: [MIND[0], MIND[1], MIND[2]], shine: .7 })
    s.burst(6, i => petal(at, V(Math.cos(i / 6 * TAU), .15, Math.sin(i / 6 * TAU)), 2.8 + size, 1.4 + size * .4, .42))
  },
  blast: (s, at, r) => {
    // an eye opens, and shuts again
    for (const [size, c, far] of [[1.2, MIND[1], 5], [.72, '#ffffff', 5 + r * .32], [.36, MIND[3], 5 + r * .55]] as const) s.add({ shape: 'ball', at: onTop(at, far), life: .55, size: r * size, grow: 'puff', colours: [c], shine: .5 })
    for (const [n, k] of [[12, .92], [7, .55]] as const) s.burst(n, i => petal(at, V(Math.cos(i / n * TAU + k), .04, Math.sin(i / n * TAU + k)), r * k, 1 + r * .13, .8))
  },
  wave: (s, at, r, k) => {
    const w = r * mix(.15, .95, k)
    s.mark('ring', at.x, at.z, w, MIND[2], 1 - k * k, 0, .09)
    crown(s, at.clone().setY(1.6), w, 18, 2 * hump(.12 + k * .88) + .2, k * 2)
  },
}

// ---- small machines

const LIME = ['#d6ff5a', '#9be82a', '#4fae1e', '#2f7a1c'] as const
/** A machine that runs over the ground for a moment. */
const runner = (at: Vector3, v: Vector3, size: number, life: number): Particle => ({ shape: 'mite', at, v, along: true, life, size, colours: [Math.random() < .5 ? LIME[1] : LIME[2]], shine: .1 })
/** One that has landed on a target: it runs about on top of it and comes down. */
const climber = (at: Vector3): Particle => { const w = rnd(0, TAU); return { ...runner(onTop(at, rnd(2.5, 4)).add(V(Math.cos(w) * rnd(1, 3.6), 0, Math.sin(w) * rnd(.5, 2))), V(-Math.sin(w) * 4, 0, Math.cos(w) * 3), rnd(1.5, 1.9), rnd(.7, 1.2)), fall: 5, ground: 'bounce' } }
const goo = (at: Vector3, v: Vector3, size: number): Particle => ({ shape: 'puff', at, v, life: rnd(.25, .5), size, grow: 'puff', colours: [LIME[0], LIME[1], LIME[2]], shine: .6, drag: 5 })
const nanites: Look = {
  colour: LIME[1],
  flash: (s, at, to, size) => {
    s.burst(3, i => goo(at.clone().addScaledVector(to, i * .9 * size), about(to, .3).multiplyScalar(8), (2 - i * .4) * size))
    s.burst(3, () => runner(at.clone(), about(to, .7).multiplyScalar(rnd(14, 24)), 1.5, .2))
  },
  shot: (s, q) => {
    const side = leftOf(q.to), w = q.age * 30 + q.seed * 6
    s.solid('mite', q.at.clone().addScaledVector(side, Math.sin(w) * .2), 2.3 + q.size * 1.4, LIME[1], { to: q.to.clone().addScaledVector(side, Math.cos(w) * .35), shine: .15 })
    for (const d of [1, -1]) s.solid('ball', q.at.clone().addScaledVector(q.to, -1.9 - q.size).addScaledVector(side, Math.sin(w + d * 1.6) * .9), 1, LIME[0], { shine: .8 })
  },
  cloud: (s, q) => {
    const w = q.age * 22 + q.seed * 50, side = leftOf(q.to), at = fanned(q, 6).addScaledVector(side, Math.sin(w) * .5).add(V(0, Math.cos(w * .7) * .35, 0)), end = 1 - ramp(.75, 1, q.age)
    if (q.seed < .38) s.solid('mite', at, (2 + q.size * .5) * end, q.seed < .2 ? LIME[1] : LIME[2], { to: q.to.clone().addScaledVector(side, Math.cos(w) * .8), shine: .1 })
    else if (q.seed < .64) s.solid('ball', at, (.7 + q.size * .45) * end, q.seed < .54 ? LIME[0] : LIME[1], { shine: .75 })
    if (arrives(q) && q.seed < .36) s.add(climber(q.at))
  },
  beam: (s, a, b, wide) => {
    // a road of slime, and the machines march over it in a row
    const d = b.clone().sub(a), far = d.length(), side = leftOf(d), n = Math.max(3, Math.round(far / 3)), m = 24, p: Vector3[] = [], end = onTop(b, 3)
    for (let i = 0; i <= m; i++) p.push(a.clone().lerp(end, i / m).addScaledVector(side, Math.sin(i * .65 - s.t * 5) * .4 * hump(i / m)))
    ribbon(s, p, i => (1.1 + .35 * Math.sin(i * 1.1 + s.t * 6)) * wide, LIME[0], 0, SOFT)
    for (let i = 0; i < n; i++) { const k = part(i / n + s.t * 14 / far), w = s.t * 20 + i * 2; s.solid('mite', a.clone().lerp(end, k).addScaledVector(NEAR, .5).addScaledVector(side, Math.sin(w) * .25), 2.1 * Math.min(1, wide + .2), i % 2 ? LIME[1] : LIME[2], { to: d.clone().normalize().addScaledVector(side, Math.cos(w) * .5), shine: .1 }) }
    if (every(s, 'nanites', .1)) s.add(climber(b))
  },
  hit: (s, at, _to, size) => {
    s.burst(3, () => goo(onTop(at, 1.5), dome().multiplyScalar(5), 1.4 + size))
    s.burst(5, i => runner(onTop(at, 3), V(Math.cos(i / 5 * TAU + .5) * 7, 0, Math.sin(i / 5 * TAU + .5) * 6), 1.5 + size * .4, rnd(.4, .7)))
  },
  blast: (s, at, r) => {
    // a bag of slime bursts, and what was in it runs to all sides, also over the target
    const top = onTop(at, 3), n = Math.min(24, Math.round(10 + r * 1.2))
    s.burst(6, i => { const d = V(Math.cos(i / 6 * TAU), .1, Math.sin(i / 6 * TAU)); return goo(top.clone().addScaledVector(d, r * .2), d.multiplyScalar(r * 1.8), r * rnd(.32, .5)) })
    s.burst(n, i => { const w = i / n * TAU + rnd(-.1, .1); return { ...runner(onTop(at, 3.5), V(Math.cos(w), 0, Math.sin(w)).multiplyScalar(r * (i % 2 ? .98 : .62) * 3.4), 1.7 + r * .06, rnd(.8, 1.1)), drag: 3.2 } })
  },
  wave: (s, at, r, k) => {
    const w = r * mix(.12, .97, k)
    s.mark('ring', at.x, at.z, w, LIME[1], 1 - k * k, 0, .07)
    for (let i = 0; i < 26; i++) { const d = i / 26 * TAU + Math.sin(k * 20 + i) * .04; s.solid('mite', round(at, w * (i % 2 ? .98 : .9), d, .5), 1.7 * ramp(1, .8, k), i % 2 ? LIME[1] : LIME[2], { to: V(Math.cos(d), 0, Math.sin(d)), shine: .1 }) }
  },
}

// ---- a drain

const PINK = ['#ffd3e6', '#ff8fc0', '#f0438f', '#b81f66'] as const
const gulp = (at: Vector3, v: Vector3, size: number, life: number): Particle => ({ shape: 'puff', at, v, life, size, grow: 'puff', colours: [PINK[1], PINK[2], PINK[2]], shine: .25 })
const drain: Look = {
  colour: PINK[2],
  flash: (s, at, to, size) => { s.burst(4, i => ({ ...gulp(at.clone().addScaledVector(to, (3 - i) * .9 * size), to.clone().multiplyScalar(-6), (1.1 + i * .35) * size, .2), wait: i * .02 })) },
  shot: (s, q) => {
    // a fat worm: a few lumps in a row
    for (let i = 0; i < 4; i++) s.solid('puff', q.at.clone().addScaledVector(q.to, -Math.min(i * (.75 + q.size * .5), q.age * 60)), (1.5 + q.size) * (1 - i * .19) * (1 + .15 * Math.sin(q.age * 40 - i * 1.6)), i ? PINK[2] : PINK[1], { shine: .4 })
  },
  cloud: (s, q) => { s.solid(q.seed < .4 ? 'drop' : 'puff', q.at, (q.seed < .4 ? .8 : 1) * (.5 + q.size) * (1 - ramp(.7, 1, q.age)), q.seed < .3 ? PINK[1] : PINK[2], { shine: .35, ...(q.seed < .4 ? { q: turned(1, 0, .3, -1.2) } : {}) }) },
  beam: (s, a, b, wide) => {
    // the tube swings a little, and what it drinks goes through it as lumps
    const end = onTop(b), d = end.clone().sub(a), far = d.length(), side = leftOf(d), n = Math.min(60, Math.max(14, Math.round(far * 2.2))), p: Vector3[] = [], lumps = far / 7
    for (let i = 0; i <= n; i++) { const k = i / n; p.push(a.clone().lerp(end, k).addScaledVector(side, Math.sin(k * 5 + s.t * 3) * hump(k) * .9)) }
    const fat = (i: number): number => { const x = part(i / n * lumps + s.t * 2.4); return (1.05 + .3 * i / n + 1.5 * hump(x * 1.7) ** 2) * wide }
    ribbon(s, p, fat, PINK[2], 0, SOFT)
    ribbon(s, p.map(x => onTop(x, .3).add(V(0, .12, -.16))), i => fat(i) * .42, PINK[1], 0, SOFT)
    // its mouth on the target
    const m = (1 + .14 * Math.sin(s.t * 15)) * Math.min(1, wide + .2)
    s.solid('puff', end, 3.6 * m, PINK[2], { shine: .3 })
    s.solid('puff', onTop(end, 1.3), 2 * m, PINK[1], { shine: .5 })
    if (every(s, 'drain', .12)) s.add({ shape: 'drop', at: onTop(end, 2.5), v: V(rnd(-7, 7), rnd(5, 9), rnd(0, 4)), life: .7, size: 1.3, colours: [PINK[2]], shine: .3, fall: 30, ground: 'gone' })
  },
  hit: (s, at, to, size) => {
    // what it takes flies back to who shot
    at = onTop(at, 2.5)
    s.add(gulp(at, V(), 2.6 + size, .3))
    s.burst(4, i => gulp(at.clone().add(V(rnd(-1, 1), rnd(0, 1.4), rnd(-1, 1))), about(to.clone().negate(), .35).multiplyScalar(12 + i * 6), 1.5 + size * .6, .42))
  },
  blast: (s, at, r) => {
    const n = Math.min(16, Math.round(8 + r * .6))
    s.burst(n, i => { const d = V(Math.cos(i / n * TAU), .1, Math.sin(i / n * TAU)); return { ...gulp(at.clone().addScaledVector(d, r * .9), d.multiplyScalar(-r * 1.9), r * .34, .5), colours: [PINK[1], PINK[2], PINK[3]] } })
    for (let i = 0; i < 4; i++) { const d = V(Math.cos(i * 1.6), 0, Math.sin(i * 1.6)).multiplyScalar(r * .24); s.add({ ...gulp(onTop(at, 4).add(d), d.clone().multiplyScalar(-1.5), r * .62, .6), wait: .1 + i * .02, colours: [PINK[1], PINK[2], PINK[3]] }) }
    s.burst(6, () => ({ shape: 'drop', at, wait: .25, v: dome(1.2).multiplyScalar(rnd(9, 15)), life: 1, size: .8 + r * .06, colours: [PINK[2]], shine: .3, fall: 30, ground: 'gone' }))
  },
  wave: (s, at, r, k) => {
    const w = r * mix(.12, .93, k)
    s.mark('ring', at.x, at.z, w, PINK[2], 1 - k * k, 0, .14)
    for (let i = 0; i < 24; i++) s.solid('puff', round(at, w, i / 24 * TAU, .6), (i % 3 ? 1.6 : 2.6) * ramp(1, .6, k) + .1, i % 3 ? PINK[2] : PINK[1], { shine: .4 })
  },
}

// ---- a repair arm

const GREEN = ['#d2ffd6', '#5cf07a', '#22b84a'] as const, WELD = '#bfeaff'
/** A plus sign that looks at you. */
function plus(s: Sparks, at: Vector3, size: number, colour: string, piece: number): void {
  for (const d of [HIGH, RIGHT]) s.strip(at.clone().addScaledVector(d, -size), at.clone().addScaledVector(d, size), size * .72, colour, 0, piece)
}
/** The same as something that flies on: five round puffs, which are one shape where they touch. rise: how fast it goes up. */
const plusAt = (s: Sparks, at: Vector3, size: number, life: number, wait = 0, rise = 3): void => {
  for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) s.add({ shape: 'puff', at: at.clone().addScaledVector(RIGHT, x * size * .62).addScaledVector(HIGH, y * size * .62), v: HIGH.clone().multiplyScalar(rise), life, wait, size, grow: 'puff', colours: [GREEN[1]], shine: .7 })
}
const welds = (s: Sparks, at: Vector3, n: number): void => s.burst(n, () => ({ shape: 'spark', at, v: dome(.8).multiplyScalar(rnd(10, 20)), life: rnd(.25, .45), size: .55, colours: ['#ffe15a', '#ffb81f'], shine: .8, streak: .13, fall: 30 }))
const repair: Look = {
  colour: GREEN[1],
  flash: (s, at, to, size) => {
    s.add({ shape: 'ball', at, v: to.clone(), life: .14, size: 1.8 * size, grow: 'pop', colours: ['#ffffff', GREEN[1]], shine: 1 })
    welds(s, at, 2)
  },
  shot: (s, q) => {
    s.strip(q.at.clone().addScaledVector(q.to, -Math.min(4, q.age * 60)), q.at, [0, .7], GREEN[1], .4)
    plus(s, onTop(q.at, .6), 1.15 + q.size * .7, GREEN[1], 230 + Math.floor(q.seed * 8))
  },
  cloud: (s, q) => {
    const end = 1 - ramp(.7, 1, q.age)
    if (q.seed < .35) plus(s, q.at, (.55 + q.size * .5) * end, q.seed < .18 ? GREEN[1] : GREEN[0], 200 + Math.floor(q.seed * 100))
    else if (q.seed < .7) s.solid('ball', q.at, (.5 + q.size * .4) * end, q.seed < .55 ? GREEN[1] : GREEN[2], { shine: .7 })
  },
  beam: (s, a, b, wide) => {
    const small = Math.min(1, wide + .2)
    const hot = onTop(b)
    s.strip(a, hot, (.95 + .12 * Math.sin(s.t * 40)) * wide, GREEN[1], .3)
    // the point where it welds
    s.solid('spark', hot, (3.4 + .8 * Math.sin(s.t * 47)) * small, WELD, { shine: 1, q: turned(0, 1, 0, s.t * 9) })
    s.solid('ball', onTop(hot, .8), 1.4 * small, '#ffffff', { shine: 1 })
    for (let i = 0; i < 3; i++) { const k = part(s.t * .8 + i / 3); plus(s, onTop(b, 6).addScaledVector(RIGHT, (i - 1) * 3.7 * small).addScaledVector(HIGH, k * 7 - .5), 1.65 * small * ramp(0, .12, k) * ramp(1, .7, k), GREEN[1], 232 + i) }
    if (every(s, 'repair', .1)) welds(s, onTop(hot, 1.5), 3)
  },
  hit: (s, at, _to, size) => {
    at = onTop(at, 3)
    s.add({ shape: 'spark', at, life: .18, size: 2.4 + size * 1.2, grow: 'pop', colours: ['#ffffff', WELD], shine: 1 })
    if (every(s, 'repair-hit', .17)) plusAt(s, at.clone().add(V(rnd(-1.5, 1.5), .8, -1)), 1.35 + size * .3, .5, .04, 8)
    welds(s, at, 3)
  },
  blast: (s, at, r) => {
    s.add({ shape: 'spark', at: onTop(at), life: .2, size: r * .8, grow: 'pop', colours: ['#ffffff', WELD], shine: 1 })
    plusAt(s, onTop(at, 6), r * .42, .75, .08)
    for (let i = 0; i < 5; i++) plusAt(s, onTop(round(at, r * .74, i / 5 * TAU + .95), 4), r * .15 + .3, .6, .14 + i * .02)
    welds(s, at, 6)
  },
  wave: (s, at, r, k) => {
    const w = r * mix(.12, .95, k)
    s.mark('ring', at.x, at.z, w, GREEN[1], 1 - k * k, 0, .1)
    for (let i = 0; i < 12; i++) plus(s, round(at, w * .95, i / 12 * TAU, 1.4), 1.5 * ramp(1, .7, k) + .05, GREEN[1], 200 + i)
  },
}

// ---- blades

const STEEL = ['#ffffff', '#b9dcf5', '#6f9fc8'] as const
/** A sickle of light along a circle, from the angle a to b: a thin start and a fat front. It is made of thin bands side by side, white outside and steel inside. */
function sickle(s: Sparks, at: Vector3, r: number, a: number, b: number, wide: number, piece: number): void {
  const bands = wide > 2.5 ? 6 : 3, h = wide / bands, n = Math.min(26, Math.max(4, Math.round((b - a) * r / h / .9)))
  /** How wide it is at a part of its length. */
  const full = (k: number): number => wide * (k < .86 ? (k / .86) ** 1.35 : 1 - .4 * ((k - .86) / .14) ** 2)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < bands; j++) {
      // what there is of this band here and at the next place
      const [p, q] = [i / n, (i + 1) / n].map(k => Math.min(h, Math.max(0, full(k) - j * h))) as [number, number]
      if (p + q > .02) s.strip(sheet(round(at, r - j * h - p / 2, mix(a, b, i / n)), at), sheet(round(at, r - j * h - q / 2, mix(a, b, (i + 1) / n)), at), [p * 1.15, q * 1.15], STEEL[Math.floor(j / bands * 3)]!, 0, piece)
    }
  }
}
/** Moves a place towards you or away until it is as near as `at`: then what lies side by side has no steps in it. */
function sheet(p: Vector3, at: Vector3): Vector3 { return p.addScaledVector(NEAR, at.clone().sub(p).dot(NEAR)) }
/** A cut: a long splinter of light, sharp at both ends. */
const cut = (s: Sparks, at: Vector3, d: Vector3, long: number, wide: number, wait = 0): void => {
  for (const k of [1, -1]) s.add({ shape: 'spark', at: at.clone(), v: d.clone().multiplyScalar(-k * .02), streak: long / .04, life: .2, wait, size: wide, grow: 'pop', colours: [STEEL[1]], shine: 1.6 })
}
const blades: Look = {
  colour: STEEL[1],
  flash: (s, at, to, size) => { cut(s, at.clone().addScaledVector(to, 1), leftOf(to), 4 * size, .9 * size) },
  shot: (s, q) => { const w = Math.atan2(q.to.z, q.to.x), r = 1.8 + q.size * 1.6; sickle(s, q.at.clone().addScaledVector(q.to, -r), r, w - 1.3, w + 1.3, r * .55, 238) },
  cloud: (s, q) => { if (q.seed < .6) s.solid('shard', q.at, .8 + q.size * .5, STEEL[q.seed < .3 ? 1 : 2]!, { q: turned(.2, 1, q.seed - .5, q.age * 25 + q.seed * 30), shine: .3 }) },
  hit: (s, at) => {
    const p = at.clone().addScaledVector(NEAR, 2)
    for (const k of [1, -1]) cut(s, p, HIGH.clone().addScaledVector(RIGHT, k * .9).normalize(), 6.4, 1.05, k < 0 ? .05 : 0)
    s.burst(4, () => ({ shape: 'spark', at: p, v: dome(.7).multiplyScalar(rnd(16, 28)), life: rnd(.12, .22), size: .4, colours: ['#ffe9a8'], shine: 1, streak: .05, fall: 20 }))
  },
  blast: (s, at, r) => {
    for (let i = 0; i < 5; i++) cut(s, at.clone().setY(at.y + 1.5), V(Math.cos(i / 5 * Math.PI), 0, Math.sin(i / 5 * Math.PI)), r * 2, r * .16, i * .02)
  },
  swing: (s, at, a, r, k) => {
    // the front runs ahead, the thin end follows; then all of it gets thin
    const y = onTop(at.clone().setY(2.6), 8), head = a - 1.25 + 2.5 * (1 - (1 - Math.min(1, k * 1.5)) ** 2), tail = a - 1.25 + 2.5 * ramp(.35, 1.15, k), thin = 1 - ramp(.55, 1, k) * .85
    sickle(s, y, r * .98, tail, head, r * .4 * thin, 238)
    for (const [far, back, w] of [[.48, .15, .42], [1.12, .35, .4]] as const) {
      const b = head - back, c = Math.max(tail, b - 1.1), n = 6
      if (b > c) ribbon(s, Array.from({ length: n + 1 }, (_, i) => round(y, r * far, mix(c, b, i / n))), i => w * i / n * 1.6 * thin, STEEL[0], 1, 237)
    }
  },
}

export const rares: Partial<Record<string, Look>> = { cryo, magnetic, psionic, nanites, drain, 'repair-tool': repair, blades }
