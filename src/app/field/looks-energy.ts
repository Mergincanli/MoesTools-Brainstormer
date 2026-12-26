// How light and power look on the test range: tesla, laser, prism, plasma, railgun, emp, sonic.
import type { Vector3 } from 'three'
import { about, dome, rnd, V, type Look } from './blast.ts'
import type { Particle, Sparks } from './sparks.ts'

const TAU = Math.PI * 2
/** Away from who looks: what is moved this way lies behind the rest, and does not move in the picture. */
const AWAY = V(0, -.84, -.54)
const behind = (p: Vector3, d: number): Vector3 => p.clone().addScaledVector(AWAY, d)
/** Across a direction, flat on the ground. */
const across = (to: Vector3): Vector3 => { const c = V(-to.z, 0, to.x); return c.lengthSq() < 1e-4 ? c.set(1, 0, 0) : c.normalize() }
/** A place on a circle around p. */
const round = (p: Vector3, a: number, r: number, up = 0): Vector3 => V(p.x + Math.cos(a) * r, p.y + up, p.z + Math.sin(a) * r)

/** Dice that always fall the same way for the same seed: lightning keeps its shape for a few pictures. */
type Dice = (a: number, b: number) => number
const dice = (seed: number): Dice => {
  let r = Math.floor(Math.abs(seed) * 7919) % 2147483646 + 1
  const roll = (): number => (r = r * 16807 % 2147483647) / 2147483647
  roll(); roll()
  return (a, b) => a + roll() * (b - a)
}
/** The corners of a bolt from a to b, in n pieces that jump from one side to the other, far out at most. */
function jagged(a: Vector3, b: Vector3, n: number, far: number, roll: Dice): Vector3[] {
  const to = b.clone().sub(a), side = across(to), way = roll(0, 1) < .5 ? 1 : -1, out = [a.clone()]
  for (let i = 1; i < n; i++) out.push(a.clone().addScaledVector(to, (i + roll(-.28, .28)) / n).addScaledVector(side, (i % 2 ? 1 : -1) * way * roll(.25, 1) * far).setY(a.y + to.y * i / n + roll(-.5, .7) * far))
  out.push(b.clone())
  return out
}
/** Strips from corner to corner. wide: at each corner. */
function rope(s: Sparks, p: readonly Vector3[], wide: (i: number) => number, colour: string, core = .4, back = 0): void {
  for (let i = 1; i < p.length; i++) s.strip(behind(p[i - 1]!, back), behind(p[i]!, back), [wide(i - 1), wide(i)], colour, core)
}

/** A strip that stands still for a moment: a point from its tip to its foot. It keeps its width to the end, for a thin one is only ink. */
const point = (tip: Vector3, foot: Vector3, size: number, life: number, colours: readonly string[], wait = 0): Particle =>
  ({ shape: 'spark', at: foot, v: foot.clone().sub(tip).divideScalar(9), streak: 9, life, wait, size, colours, shine: 1 })
/** A bolt that stands still for a moment. */
function still(s: Sparks, p: readonly Vector3[], size: number, life: number, colours: readonly string[], wait = 0): void {
  for (let i = 1; i < p.length; i++) s.add(point(p[i]!.clone().lerp(p[i - 1]!, -.12), p[i - 1]!.clone().lerp(p[i]!, -.05), size * (1.15 - .6 * i / p.length), life, colours, wait))
}
/** The same without points, as wide at one end as at the other, for rings and thick bolts: each piece twice, once from each end. */
function firm(s: Sparks, p: readonly Vector3[], size: number, life: number, colour: string, wait = 0): void {
  for (let i = 1; i < p.length; i++) for (const [a, b] of [[p[i - 1]!, p[i]!], [p[i]!, p[i - 1]!]] as const) {
    s.add({ ...point(a, b, size, life, [colour], wait), shine: 0 })
    s.add(point(behind(a, -.12), behind(b, -.12), size * .4, life, ['#ffffff'], wait))
  }
}

/** The picture's own right and up: a flare lies flat in it. */
const RIGHT = V(1, 0, 0), UPWARD = V(0, .54, -.84)
/** A star of light for one picture: n points around one middle, with no lines inside. */
function flare(s: Sparks, at: Vector3, r: number, wide: number, colour: string, n: number, turn: number, roll?: Dice): void {
  for (let i = 0; i < n; i++) {
    const t = turn + i * TAU / n, far = r * (roll ? roll(.6, 1.25) : i % 2 ? .62 : 1)
    s.strip(at.clone().addScaledVector(RIGHT, Math.cos(t) * far).addScaledVector(UPWARD, Math.sin(t) * far), at, [0, wide], colour, .45)
  }
}
/** The same star, but it stands for a moment by itself. */
function star(s: Sparks, at: Vector3, r: number, wide: number, life: number, colours: readonly string[], n: number): void {
  const turn = rnd(0, TAU), p = behind(at, -1)
  for (let i = 0; i < n; i++) { const t = turn + i * TAU / n, far = r * (i % 2 ? .65 : 1); s.add(point(p.clone().addScaledVector(RIGHT, Math.cos(t) * far).addScaledVector(UPWARD, Math.sin(t) * far), p, wide, life, colours)) }
}
/** Something flat that lies on the ground for a while, high above it: the paler one lies on top. */
const flat = (at: Vector3, size: number, life: number, colours: readonly string[], high = .15): Particle =>
  ({ shape: 'puff', at: at.clone().setY(high), v: V(0, .01, 0), along: true, long: .3 / size, life, size, colours, shine: 1 })
/** A pool as wide as r: a middle and n lobes, and the same smaller and paler on top. */
function pool(s: Sparks, at: Vector3, r: number, n: number, life: number, coat: readonly string[], core: readonly string[]): void {
  const turn = rnd(0, TAU)
  s.add(flat(at, r * 1.35, life, coat))
  s.add(flat(at, r * .8, life * .8, core, .5))
  s.burst(n, i => flat(round(at, turn + (i + rnd(-.25, .25)) * TAU / n, r * rnd(.5, .68)), r * rnd(.62, .95), life * rnd(.85, 1), coat))
  s.burst(Math.floor(n / 2), i => flat(round(at, turn + i * 2 * TAU / n, r * .36), r * rnd(.4, .6), life * .8, core, .5))
}

/** What is known of the beams in one picture. */
interface Asked { t: number; dt: number; ends: Vector3[] }
const asked = new WeakMap<Sparks, Asked>()
/** A beam stands for a few pictures, so the range asks for the same one more than once. The seconds since the last picture, or -1: it is drawn already. */
function fresh(s: Sparks, a: Vector3, b: Vector3): number {
  let k = asked.get(s)
  if (!k) asked.set(s, k = { t: s.t, dt: 0, ends: [] })
  if (k.t !== s.t) { k.dt = Math.min(.05, s.t - k.t); k.t = s.t; k.ends = [] }
  const { ends } = k
  // when the range stands still, the time does not say that a new picture began
  if (!ends.length) queueMicrotask(() => { k.ends = [] })
  if (ends.some((p, i) => !(i % 2) && p.distanceToSquared(a) < 1 && ends[i + 1]!.distanceToSquared(b) < 1)) return -1
  ends.push(a.clone(), b.clone())
  return k.dt
}

/** A closed ring for a wave: n corners, out from at, and how far every second one jumps in. */
const ring = (at: Vector3, out: number, n: number, up = .8, jump: () => number = () => 0): Vector3[] => { const p = Array.from({ length: n }, (_, i) => round(at, i / n * TAU, out * (i % 2 ? 1 : 1 - jump()), up)); return [...p, p[0]!] }
/** How far a wave has come: fast at first. And how thick it still is. */
const spread = (r: number, k: number): number => r * (.1 + .9 * (1 - (1 - k) ** 1.8))
const thick = (k: number): number => .4 + .6 * (1 - k * k)

// ---- tesla: forked lightning that never keeps its shape

const VOLT = '#25a4ff', VOLT_DEEP = '#1a4fd8'
const tesla: Look = {
  colour: VOLT,
  flash(s, at, to, size) {
    const roll = dice(s.t * 99 + at.x)
    s.add({ shape: 'ball', at, life: .12, size: 2.2 * size, grow: 'pop', colours: ['#ffffff', '#bfe6ff'], shine: 1 })
    for (let i = 0; i < 4; i++) { const d = about(to, 1.1); still(s, jagged(at, at.clone().addScaledVector(d, 4.6 * size), 3, 1.1 * size, roll), .8 * size, .13, [VOLT], i % 2 * .04) }
  },
  shot(s, q) {
    const roll = dice(Math.floor(s.t * 22) + q.seed * 50), n = 2.6 + q.size * 4, p = jagged(q.at.clone().addScaledVector(q.to, -Math.min(n * 1.6, 1 + q.age * 80)), q.at, 4, .5 + q.size * .8, roll)
    rope(s, p, i => (.35 + i * .22) * (.7 + q.size * .5), VOLT, .4)
    flare(s, behind(q.at, -.4), 1.1 + q.size * 1.8, .7 + q.size * .7, VOLT, 5, roll(0, TAU), roll)
  },
  cloud(s, q) {
    const roll = dice(Math.floor(s.t * 18) + q.seed * 90), d = about(q.to, .1).addScaledVector(across(q.to), roll(-.8, .8)).normalize(), a = q.at.clone().addScaledVector(d, -1 - q.size), b = q.at.clone().addScaledVector(d, 1 + q.size)
    rope(s, jagged(a, b, 3, .4 + q.size * .5, roll), i => i % 3 ? .55 : .12, VOLT, .35)
  },
  beam(s, a, b, wide) {
    const dt = fresh(s, a, b)
    if (dt < 0) return
    const beat = Math.floor(s.t * 15), roll = dice(beat * 3.7 + b.x + b.z), to = b.clone().sub(a), far = to.length(), n = Math.max(7, Math.min(10, Math.round(far / 2.6)))
    const p = jagged(a, b, n, Math.min(2.6, .7 + far * .07), roll), w = p.map((_, i) => wide * roll(.7, 1.35) * (i === n ? .6 : 1)), side = across(to)
    rope(s, p, i => w[i]! * 1.75, VOLT_DEEP, 0, .16)
    rope(s, p, i => w[i]!, VOLT, .42)
    // side branches that end in the air
    for (let j = 0; j < 2; j++) {
      const i = Math.floor(roll(1, n - 2)), from = p[i]!, out = from.clone().addScaledVector(to, roll(2.5, 4.5) / far).addScaledVector(side, (from.clone().sub(a).dot(side) > 0 ? 1 : -1) * roll(2.6, 4.4)).setY(from.y + roll(-1, 1.5))
      rope(s, jagged(from, out, 3, .8, roll), k => wide * (.85 - k * .27), VOLT, .3)
    }
    // it bites, and small arcs crawl over what it holds
    flare(s, behind(b, -2.6), 3 * (.3 + .7 * wide), 1.5 * wide, VOLT, 6, roll(0, TAU), roll)
    for (let j = 0; j < 3; j++) {
      const t = roll(0, TAU), r = roll(1.8, 3.2) * (.5 + .5 * wide), x = behind(round(b, t, r), -1.6), y = behind(round(b, t + roll(1, 1.9), r * roll(.9, 1.4)), -1.6)
      rope(s, jagged(x, y, 3, .8, roll), k => wide * (k % 3 ? .55 : .15), VOLT, .35)
    }
    if (Math.random() < dt * 14) s.add({ shape: 'spark', at: b, v: dome(1).multiplyScalar(rnd(12, 24)), life: rnd(.2, .4), size: .4, colours: ['#bfe6ff', VOLT], shine: 1, streak: .05, fall: 40 })
  },
  hit(s, at, _to, size) {
    const roll = dice(s.t * 77 + at.x)
    star(s, at, 1.8 + size * 2.2, .9 + size * .8, .14, [VOLT], 5)
    for (let i = 0; i < 4; i++) { const t = i * 1.57 + roll(-.5, .5); still(s, jagged(round(at, t, .4, 1), round(at, t + roll(-.5, .5), 2.4 + size * 3), 3, .8, roll), .8 + size * .5, .14, [VOLT], i % 2 * .08) }
  },
  blast(s, at, r) {
    const roll = dice(s.t * 77 + at.x)
    // it strikes from above, twice, and runs out over the ground
    for (const wait of [0, .11]) {
      firm(s, jagged(at, at.clone().addScaledVector(UPWARD, 3 + r * 1.5).addScaledVector(RIGHT, roll(-.4, .4) * r), 5, 1.1 + r * .1, roll), 1.1 + r * .13, .13, VOLT, wait)
      for (let i = 0; i < 6; i++) { const t = (i + (wait ? .5 : 0)) * TAU / 6 + roll(-.2, .2); still(s, jagged(round(at, t, .4, .3), round(at, t + roll(-.25, .25), r * roll(.9, 1.1), .2), 4, r * .13, roll), .7 + r * .1, .15, [VOLT], wait) }
    }
    star(s, at.clone().setY(1.6), r * .6, r * .32, .25, [VOLT], 7)
    s.burst(6, () => ({ shape: 'spark', at, v: dome(1).multiplyScalar(rnd(16, 32)), life: rnd(.3, .6), size: .4, colours: ['#bfe6ff', VOLT], shine: 1, streak: .05, fall: 50 }))
  },
  wave(s, at, r, k) {
    const roll = dice(Math.floor(s.t * 18) + at.x), p = ring(at, spread(r, k), 24, .8, () => roll(.06, .16)), w = thick(k)
    rope(s, p, i => (1 + (i % 3) * .3) * w, VOLT, .4)
    for (let i = 0; i < 6; i++) { const a = p[i * 4 + 1]!, d = a.clone().sub(at).setY(0).normalize(); rope(s, jagged(a, a.clone().addScaledVector(d, roll(2.5, 5)), 3, .8, roll), j => (.9 - j * .28) * w, VOLT, .3) }
  },
}

// ---- laser: one clean line that melts what it touches

const RUBY = '#ff2440', RUBY_DEEP = '#a80d2c', MELT = ['#fff3c0', '#ffc23a', '#ff7a1e', '#a8401e'] as const
/** Hot drops that spray back. */
const spray = (s: Sparks, at: Vector3, back: Vector3, n: number, size: number): void => {
  s.burst(n, () => ({ shape: 'spark', at, v: about(back, .8).setY(rnd(.2, 1.1)).multiplyScalar(rnd(16, 32)), life: rnd(.2, .42), size: rnd(.6, .85) * size, colours: ['#ffc23a', '#ff9a1e', '#ff5a1e'], shine: .4, streak: .085, fall: 50 }))
}
const laser: Look = {
  colour: RUBY,
  flash(s, at, to, size) {
    // a lens that lights up: round, and no smoke
    s.add({ shape: 'ball', at, v: to, life: .15, size: 3 * size, grow: 'pop', colours: [RUBY], shine: .9 })
    s.add({ shape: 'ball', at: behind(at, -1.2 * size), v: to, life: .15, size: 1.9 * size, grow: 'pop', colours: ['#ffffff', '#ffd3d8'], shine: 1 })
  },
  shot(s, q) {
    const n = Math.min(3 + q.size * 5, .5 + q.age * 100), tail = q.at.clone().addScaledVector(q.to, -n), w = .5 + q.size * .75
    s.strip(behind(tail, .12), behind(q.at, .12), w * 1.6, RUBY_DEEP, 0)
    s.strip(tail, q.at, w, RUBY, .42)
  },
  cloud(s, q) { s.strip(q.at.clone().addScaledVector(q.to, -1.6 - q.size), q.at, .3 + q.size * .3, RUBY, .35) },
  beam(s, a, b, wide) {
    const dt = fresh(s, a, b)
    if (dt < 0) return
    const to = b.clone().sub(a).normalize(), end = b.clone().addScaledVector(AWAY, -1.8), hum = 1 + Math.sin(s.t * 30) * .05
    s.strip(behind(a, .14), behind(end, .14), 1.25 * wide, RUBY_DEEP, 0)
    s.strip(a, end, .8 * wide, RUBY, .4)
    // the lens
    s.solid('ball', a, 1.9 * wide * hum, '#ff5a6c', { shine: 1 })
    s.solid('ball', behind(a, -.7), 1.1 * wide, '#ffffff', { shine: 1 })
    // the melting point
    s.solid('puff', behind(end, -.6), 3.4 * wide * hum, '#ff7a1e', { shine: 1 })
    s.solid('puff', behind(end, -1.5), 2.1 * wide * hum, '#fff3b8', { shine: 1 })
    if (Math.random() < dt * 30 * wide) spray(s, end, to.clone().negate(), 1, 1)
    if (Math.random() < dt * 7) s.add({ shape: 'drop', at: end, v: V(rnd(-3, 3), rnd(2, 5), rnd(1, 4)), life: rnd(.5, .8), size: rnd(.6, .9), colours: MELT, shine: 1, fall: 26, along: true, ground: 'gone' })
  },
  hit(s, at, to, size) {
    s.add({ shape: 'puff', at, life: .3, size: 2 + size * 2.2, grow: 'pop', colours: ['#ff9a1e', '#ff7a1e', '#e8481e'], shine: 1 })
    s.add({ shape: 'puff', at: behind(at, -1 - size), life: .24, size: 1.3 + size * 1.4, grow: 'pop', colours: ['#ffffff', '#fff3b8'], shine: 1 })
    spray(s, at, to.clone().negate(), size > .5 ? 6 : 3, .9 + size * .5)
  },
  blast(s, at, r) {
    pool(s, at, r * .7, 5, .9, ['#ff7a1e', '#e8481e', '#8a2c1e'], ['#fff3b8', '#ffc23a', '#ff7a1e'])
    s.add({ shape: 'ball', at: at.clone().setY(.8), life: .22, size: r * .7, grow: 'pop', colours: ['#ffffff', '#ff8a96'], shine: 1 })
    for (let i = 0; i < 8; i++) s.add(point(round(at, i * TAU / 8 + .2, r * (i % 2 ? .75 : 1.05), .3), round(at, i * TAU / 8 + .2, .3, .3), .5 + r * .13, .26, [RUBY]))
    s.burst(9, () => ({ shape: 'drop', at, v: dome(1).multiplyScalar(rnd(10, 20)), life: rnd(.5, .9), size: rnd(.7, 1.1), colours: MELT, shine: 1, fall: 38, along: true, ground: 'gone' }))
  },
  wave(s, at, r, k) { const p = ring(at, spread(r, k), 36), w = thick(k); rope(s, p, () => 1.5 * w, RUBY_DEEP, 0, .14); rope(s, p, () => w, RUBY, .4) },
}

// ---- prism: white light that breaks into its colours

const RAYS = ['#ff3d5a', '#ffb21e', '#2fcf5a', '#1e9bff', '#a24dff'] as const
const prism: Look = {
  colour: '#b48cff',
  flash(s, at, to, size) {
    const side = across(to)
    RAYS.forEach((c, i) => s.add(point(at.clone().addScaledVector(to, 5.5 * size).addScaledVector(side, (i - 2) * 1.9 * size), at, 1.5 * size, .12, [c])))
    s.add({ shape: 'flake', at, v: to, along: true, life: .14, size: 2.2 * size, grow: 'pop', colours: ['#ffffff'], shine: 1 })
  },
  shot(s, q) {
    const side = across(q.to), n = Math.min(4 + q.size * 5, .3 + q.age * 70), w = .6 + q.size * .7
    for (let i = 0; i < 3; i++) s.strip(q.at.clone().addScaledVector(q.to, -n).addScaledVector(side, (i - 1) * (.7 + q.size * 1.3)), q.at, [.1, w], RAYS[i * 2]!, .1)
    s.solid('flake', behind(q.at, -.6), 2 + q.size * 2.4, '#ffffff', { shine: 1, to: q.to })
  },
  cloud(s, q) { s.solid('flake', q.at, .9 + q.size, RAYS[Math.floor(q.seed * 5)]!, { shine: .9, to: q.to }) },
  beam(s, a, b, wide) {
    const dt = fresh(s, a, b)
    if (dt < 0) return
    const to = b.clone().sub(a), far = to.length(), side = across(to), split = a.clone().addScaledVector(to, Math.max(.3, 1 - 10 / far))
    // the white part has a rim of colour on both sides, as an edge seen through glass. rim: across the beam, but no nearer to you
    const rim = to.clone().cross(AWAY).normalize().multiplyScalar(.32 * wide)
    for (const k of [-1, 1]) s.strip(behind(a, .12).addScaledVector(rim, k), behind(split, .12).addScaledVector(rim, k), .7 * wide, k > 0 ? '#ff4fa0' : '#22b8ff', 0)
    s.strip(a, split, .72 * wide, '#ffffff', 1)
    s.solid('ball', a, 1.5 * wide, '#ffffff', { shine: 1 })
    // a small one has fewer rays
    const n = wide < .65 ? 3 : 5
    for (let i = 0; i < n; i++) {
      const c = RAYS[n < 5 ? i * 2 : i]!, t = s.t * 1.3 + i * TAU / n, end = behind(b, -1.8).addScaledVector(side, Math.cos(t) * 3.6 * wide).addScaledVector(UPWARD, Math.sin(t) * 1.5 * wide)
      s.strip(split, end, [.35 * wide, 1.15 * wide], c, .22)
      flare(s, behind(end, -.2), 1.7 * wide, .9 * wide, c, 4, t)
    }
    s.solid('flake', behind(split, -1), 3 * wide, '#ffffff', { shine: 1, to: V(Math.cos(s.t), .5, Math.sin(s.t)) })
  },
  hit(s, at, _to, size) {
    const turn = rnd(0, TAU)
    RAYS.forEach((c, i) => s.add(point(round(at, turn + i * TAU / 5, 2.2 + size * 3), at, 1 + size * .8, .16, [c])))
    s.add({ shape: 'ball', at: behind(at, -1), life: .16, size: 1 + size * 1.2, grow: 'pop', colours: ['#ffffff'], shine: 1 })
  },
  blast(s, at, r) {
    const turn = rnd(0, TAU)
    for (let i = 0; i < 10; i++) s.add(point(round(at, turn + i * TAU / 10, r * (i % 2 ? .7 : 1.05), .3), at, .8 + r * .22, .26, [RAYS[i % 5]!]))
    s.add({ shape: 'ball', at: at.clone().setY(1.6), life: .24, size: r * .6, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    s.burst(10, i => ({ shape: 'flake', at, v: round(V(), i * TAU / 10 + turn, rnd(9, 16), rnd(7, 15)), life: rnd(.6, .9), size: rnd(.9, 1.4), colours: [RAYS[i % 5]!], shine: .8, fall: 34, along: true, ground: 'gone' }))
  },
  wave(s, at, r, k) { RAYS.forEach((c, i) => { const w = thick(k), out = spread(r, k) - i * w; if (out > .5) rope(s, ring(at, out, 28), () => 1.4 * w, c, i === 2 ? .4 : 0) }) },
}

// ---- plasma: a heavy ball of something hot and thick

const GOO = '#ff3dae', GOO_DEEP = '#a321c9', GOOS = ['#ffe3f6', '#ff8ad2', GOO, GOO_DEEP] as const
const plasma: Look = {
  colour: GOO,
  flash(s, at, to, size) {
    s.add({ shape: 'puff', at, v: to.clone().multiplyScalar(3), life: .16, size: 3.2 * size, grow: 'pop', colours: ['#ffffff', '#ff8ad2', GOO], shine: 1 })
    s.burst(3, () => ({ shape: 'drop', at, v: about(to, .9).multiplyScalar(rnd(12, 26)), life: rnd(.16, .3), size: rnd(.9, 1.4) * size, colours: [GOO, GOO_DEEP], shine: .9, along: true, long: 1.4, fall: 20 }))
  },
  shot(s, q) {
    const r = 1.2 + q.size * 2.9, turn = q.age * 5 + q.seed * 6, side = across(q.to)
    s.solid('puff', behind(q.at, .2 * r), r * 1.18, GOO_DEEP, { shine: .8, to: round(V(), -turn, 1, .5) })
    s.solid('puff', q.at, r, GOO, { shine: .9, to: round(V(), turn, 1, .3) })
    s.solid('puff', behind(q.at, -.42 * r), r * .55, '#fff0fa', { shine: 1, to: round(V(), turn, 1) })
    // the coat throws up small tongues
    for (let i = 0; i < 4; i++) { const t = turn * .8 + i * TAU / 4; s.solid('puff', q.at.clone().addScaledVector(side, Math.cos(t) * r * .55).addScaledVector(q.to, Math.sin(t) * r * .55), r * .36, i % 2 ? GOO : GOO_DEEP, { shine: .8 }) }
  },
  trail(s, q, dt) {
    if (Math.random() < dt * 26) s.add({ shape: 'puff', at: q.at.clone().addScaledVector(q.to, -.8 - q.size), v: about(q.to, .5).multiplyScalar(8), life: rnd(.3, .55), size: rnd(.8, 1.3) * (.6 + q.size), colours: GOOS.slice(1), shine: .9, fall: 22, drag: 1.5, ground: 'gone' })
  },
  cloud(s, q) { s.solid('puff', q.at, q.size * 1.7, q.seed < .3 ? '#ffb3e2' : q.seed < .72 ? GOO : GOO_DEEP, { shine: .9, to: round(V(), q.age * 7 + q.seed * 6, 1, .4) }) },
  beam(s, a, b, wide) {
    if (fresh(s, a, b) < 0) return
    // a thick rope with lumps that run along it
    const to = b.clone().sub(a), far = to.length(), n = Math.max(4, Math.min(14, Math.round(far / 2.2)))
    s.strip(behind(a, .15), behind(b, .15), 1.3 * wide, GOO_DEEP, 0)
    s.strip(a, b, .8 * wide, GOO, .4)
    for (let i = 0; i < n; i++) { const k = (i / n + s.t * 1.1) % 1; s.solid('puff', a.clone().addScaledVector(to, k), (1.1 + .7 * Math.sin(i * 2.4)) * wide * 1.3, i % 3 ? GOO : '#ffb3e2', { shine: .9 }) }
    s.solid('puff', behind(b, -1.8), 2.8 * wide, '#ffb3e2', { shine: 1, to: round(V(), s.t * 5, 1) })
  },
  hit(s, at, _to, size) {
    s.add({ shape: 'puff', at, life: .15, size: 2 + size * 3, grow: 'pop', colours: ['#ffffff', '#ff8ad2'], shine: 1 })
    splash(s, at, size > .5 ? 8 : 4, 1.5 + size * 3, .5 + size * .5)
  },
  blast(s, at, r) {
    s.add({ shape: 'puff', at: at.clone().setY(1), life: .24, size: r * 1.2, grow: 'pop', colours: ['#ffffff', '#ff8ad2', GOO], shine: 1 })
    splash(s, at, 12, r, 1.3)
  },
  wave(s, at, r, k) { const n = 26, out = spread(r, k); for (let i = 0; i < n; i++) s.solid('puff', round(at, i / n * TAU + k * .5, out * (i % 2 ? 1 : .93), .8), (i % 3 ? 3.2 : 2.4) * thick(k), [GOO, '#ff9ad8', GOO_DEEP][i % 3]!, { shine: .9, to: round(V(), k * 8 + i, 1, .4) }) },
}
/** A pool with a crown of n drops around it, that come down where it hurts: r away. */
function splash(s: Sparks, at: Vector3, n: number, r: number, life: number): void {
  pool(s, at, r * .85, n > 5 ? 6 : 3, life, [GOO, GOO, GOO_DEEP], ['#ffe3f6', '#ff9ad8', '#ff6cc4'])
  const turn = rnd(0, TAU), high = 11 + r, last = high / 23
  s.burst(n, i => { const t = turn + (i + rnd(-.25, .25)) * TAU / n; return { shape: 'drop', at: round(at, t, r * .2).setY(1), v: round(V(), t, r * (i % 2 ? 1.05 : .75) / last, high * rnd(.85, 1.1)), life: last * 1.1, size: (.8 + r * .13) * rnd(.85, 1.3), colours: ['#ffd0ee', '#ff8ad2', GOO, GOO_DEEP], shine: .9, fall: 46, along: true, long: 1.3, ground: 'gone' } })
  // it boils
  s.burst(Math.floor(n / 3), () => ({ shape: 'ball', at: round(at, rnd(0, TAU), rnd(.1, .6) * r).setY(.4), v: V(0, 2, 0), wait: rnd(.2, .7) * life, life: .22, size: .5 + r * .16, grow: 'puff', colours: ['#ff9ad8', '#ffe3f6'], shine: 1 }))
}

// ---- railgun: a crack, not a light

const ICE = '#8fdcff', STEEL = '#2f6fd6'
/** Four long points around a place: along `to`, back, and to the sides. */
const cross4 = (s: Sparks, at: Vector3, to: Vector3, size: number, life: number): void => {
  const side = across(to), arm = (d: Vector3, n: number): void => s.add(point(at.clone().addScaledVector(d, n * size), at.clone().addScaledVector(d, -.3 * size), 2 * size, life, ['#c4efff', ICE, '#4fb4ff']))
  arm(to, 8); arm(to.clone().negate(), 3.6); arm(side, 6.4); arm(side.clone().negate(), 6.4)
  s.add({ shape: 'ball', at: behind(at, -.9 * size), life, size: 1.9 * size, grow: 'pop', colours: ['#ffffff'], shine: 1 })
}
/** Rings around a line, n of them. They lean, so that they show from above. */
function hoops(s: Sparks, a: Vector3, to: Vector3, places: readonly number[], r: (i: number) => number, w: number): void {
  const side = across(to), up = V(0, 1, 0), m = 12
  places.forEach((far, i) => {
    const c = a.clone().addScaledVector(to, far), p = Array.from({ length: m + 1 }, (_, j) => { const t = j / m * TAU; return c.clone().addScaledVector(side, Math.cos(t) * r(i)).addScaledVector(up, Math.sin(t) * r(i)).addScaledVector(to, Math.sin(t) * r(i) * .45) })
    rope(s, p, () => w, ICE, .2)
  })
}
const railgun: Look = {
  colour: ICE,
  flash(s, at, to, size) { cross4(s, at, to, size, .13) },
  shot(s, q) {
    const n = Math.min(5 + q.size * 9, .5 + q.age * 140), w = .35 + q.size * .5
    s.strip(q.at.clone().addScaledVector(q.to, -n), q.at, [.1, w], STEEL, .4)
    s.solid('dart', q.at, 1.5 + q.size * 1.8, ICE, { shine: 1, to: q.to })
    if (q.size > .5) hoops(s, q.at, q.to, [-n * .35, -n * .7], i => 1 + i * .8, .3)
  },
  cloud(s, q) { s.strip(q.at.clone().addScaledVector(q.to, -2.6 - q.size * 2), q.at, [.1, .45 + q.size * .35], q.seed < .5 ? ICE : STEEL, .35) },
  beam(s, a, b, wide) {
    const dt = fresh(s, a, b)
    if (dt < 0) return
    const to = b.clone().sub(a), far = Math.max(.1, to.length()), k = Math.max(0, Math.min(1, 1 - wide / 1.4)), n = Math.max(2, Math.min(12, Math.floor(far / 4)))
    to.divideScalar(far)
    s.strip(behind(a, .15), behind(b, .15), [.35 + 1.2 * wide, .3 + .7 * wide], STEEL, 0)
    s.strip(a, b, [.2 + .75 * wide, .2 + .35 * wide], ICE, .5)
    // the rings run along the line, and those near the barrel are the widest
    const places = Array.from({ length: n }, (_, i) => 1.5 + (i + s.t * 2 % 1) * (far - 2) / n)
    hoops(s, a, to, places, i => .8 + k ** .7 * 3.6 * (1 - places[i]! / far * .6), .75 - .4 * k)
    // pieces of the line stay in the air for a moment longer
    if (wide > .4 && Math.random() < dt * 45) { const m = behind(a, .25).addScaledVector(to, rnd(3, far - 3)), life = rnd(.35, .5); for (const d of [-3.4, 3.4]) s.add(point(m.clone().addScaledVector(to, d), m, .85, life, [ICE, '#4fb4ff'])) }
  },
  hit(s, at, to, size) {
    cross4(s, at, to, .45 + size * .5, .14)
    s.burst(4, () => ({ shape: 'shard', at, v: about(to, .6).multiplyScalar(rnd(14, 26)), life: rnd(.3, .5), size: .6 + size * .5, colours: ['#5a6470'], spin: 3, fall: 34 }))
  },
  blast(s, at, r) {
    // long points, and one hard ring as wide as it hurts
    const turn = rnd(0, TAU)
    for (let i = 0; i < 8; i++) s.add(point(round(at, turn + i * TAU / 8, r * (i % 2 ? .62 : 1.15), .4), at, 1 + r * .16, .2, ['#c4efff', ICE, '#4fb4ff']))
    s.add({ shape: 'ball', at: at.clone().setY(1.6), life: .2, size: r * .5, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    firm(s, Array.from({ length: 15 }, (_, i) => round(at, i / 14 * TAU, r * .95)), .5 + r * .07, .2, STEEL, .05)
    s.burst(9, () => ({ shape: 'shard', at, v: dome(.8).multiplyScalar(rnd(14, 26)), life: rnd(.5, .9), size: rnd(.8, 1.3), colours: ['#5a6470', '#8a94a0'], spin: 2, fall: 40, ground: 'bounce' }))
  },
  wave(s, at, r, k) { for (const d of [0, .14]) if (k > d) rope(s, ring(at, spread(r, k - d), 36), () => (d ? .6 : 1.1) * thick(k), d ? STEEL : ICE, .45) },
}

// ---- emp: a dome of electricity that runs out over the ground

const PULSE = '#4a5cff', PULSE_PALE = '#a9bbff', PULSE_DEEP = '#2a2bb8'
const emp: Look = {
  colour: PULSE,
  flash(s, at, to, size) {
    s.add({ shape: 'ball', at: at.clone().addScaledVector(to, .5), life: .14, size: 2 * size, grow: 'pop', colours: ['#ffffff', PULSE_PALE], shine: 1 })
    halo(s, at.clone().addScaledVector(to, .5), 2.7 * size, .8 * size, 8, dice(s.t * 77), 0)
  },
  shot(s, q) {
    // a charge with two rings of arcs that turn around it
    const r = .8 + q.size * 1.7, roll = dice(Math.floor(s.t * 18) + q.seed * 40), m = 8
    s.solid('ball', q.at, r * 1.25, PULSE_PALE, { shine: 1 })
    for (const lean of [.75, -.75]) {
      const p = Array.from({ length: m + 1 }, (_, i) => { const u = i % m / m * TAU + s.t * 5, far = r * (i % 2 ? 1.35 : 1.05) * roll(.95, 1.08); return round(q.at, u, far, Math.cos(u) * far * lean) })
      p[m] = p[0]!
      rope(s, p, () => .4 + q.size * .3, PULSE, .25)
    }
  },
  cloud(s, q) { s.solid('orb', q.at, .9 + q.size, PULSE, { shine: .9, to: round(V(), q.age * 12 + q.seed * 6, .5, 1) }) },
  beam(s, a, b, wide) {
    if (fresh(s, a, b) < 0) return
    // two arcs that wind around each other, with charges that run along
    const to = b.clone().sub(a), far = to.length(), side = across(to), n = Math.max(6, Math.min(16, Math.round(far / 1.8))), roll = dice(Math.floor(s.t * 15) + b.x)
    for (const k of [1, -1]) rope(s, Array.from({ length: n + 1 }, (_, i) => { const w = i / n, u = i * 1.25 - s.t * 16; return a.clone().addScaledVector(to, w).addScaledVector(side, k * Math.sin(u) * Math.min(1, i, n - i) * 1.3 * wide * roll(.8, 1.2)).setY(a.y + to.y * w + k * Math.cos(u) * .6 * wide) }), () => .7 * wide, k > 0 ? PULSE : PULSE_DEEP, k > 0 ? .3 : .15)
    for (let i = 0; i < 3; i++) s.solid('ball', a.clone().addScaledVector(to, (i / 3 + s.t * 1.6) % 1), 1.3 * wide, PULSE_PALE, { shine: 1 })
    s.solid('ball', behind(b, -2), 2 * wide, PULSE_PALE, { shine: 1 })
  },
  hit(s, at, _to, size) {
    const roll = dice(s.t * 77 + at.x)
    s.add({ shape: 'ball', at: behind(at, -1), life: .16, size: 1.4 + size * 1.4, grow: 'pop', colours: ['#ffffff', PULSE_PALE], shine: 1 })
    halo(s, at, 1.7 + size * 2.4, .5 + size * .5, size > .5 ? 10 : 6, roll, .04)
  },
  blast(s, at, r) {
    const roll = dice(s.t * 77 + at.x)
    s.add({ shape: 'orb', at: at.clone().setY(1), v: V(0, 1, 0), along: true, life: .3, size: r * .8, grow: 'pop', colours: ['#ffffff', PULSE_PALE, PULSE], shine: 1 })
    // small blasts come six at once: fewer pieces, or there are not enough strips for all
    const n = r < 5 ? 6 : 10, m = r < 5 ? 10 : 16, p = halo(s, at, r * .5, .6 + r * .09, n, roll, 0), q = halo(s, at, r, .6 + r * .11, m, roll, .1)
    for (let i = 0; i < 5; i++) still(s, jagged(p[Math.floor(i / 5 * n)]!, q[Math.floor(i / 5 * m)]!, 3, r * .1, roll), .5 + r * .08, .22, [PULSE], .1)
  },
  wave(s, at, r, k) {
    const out = r * (.12 + .88 * (1 - (1 - k) ** 2)), thin = 1 - k * k, roll = dice(Math.floor(s.t * 18) + at.x), n = 26, spin = s.t * .8
    // its length is below 0 to turn the square over: marks show only their other side
    s.mark('ring', at.x, at.z, out * 1.03, PULSE, .85, 0, .03 + .07 * thin)
    // the edge jumps in and out, and a second ring runs half way up the dome
    const edge = Array.from({ length: n + 1 }, (_, i) => round(at, (i % n + roll(-.2, .2)) / n * TAU + spin, out * (i % 2 ? roll(.99, 1.04) : roll(.89, .95)), i % 2 ? roll(.2, 1) : roll(1.4, 3)))
    edge[n] = edge[0]!
    const m = 18, top = Array.from({ length: m + 1 }, (_, i) => round(at, (i % m + roll(-.2, .2)) / m * TAU - spin, out * (i % 2 ? roll(.7, .76) : roll(.56, .62)), out * .42 + roll(-.7, .7)))
    top[m] = top[0]!
    rope(s, edge, i => (1 + (i % 3) * .3) * (.55 + .55 * thin), PULSE_DEEP, 0, .16)
    rope(s, edge, i => (.75 + (i % 3) * .3) * (.55 + .55 * thin), PULSE, .3)
    rope(s, top, i => (.65 + (i % 2) * .3) * (.52 + .5 * thin), PULSE, .3)
    // bolts that jump between the two
    for (let i = 0; i < 6; i++) { const j = Math.floor((i + roll(0, .9)) / 6 * n); rope(s, jagged(edge[j]!, top[Math.round(((j / n * TAU + 2 * spin) / TAU % 1) * m) % m]!, 4, .9, roll), k => (1 - k * .12) * (.52 + .5 * thin), PULSE, .3) }
  },
}
/** A ring of n jagged arcs that stands for a moment, the same width all along. */
function halo(s: Sparks, at: Vector3, r: number, w: number, n: number, roll: Dice, wait: number): Vector3[] {
  const p = Array.from({ length: n + 1 }, (_, i) => round(at, (i + roll(-.2, .2)) / n * TAU, r * (i % 2 ? roll(.98, 1.06) : roll(.8, .9)), i % 2 ? 0 : roll(.4, 1.4)))
  p[n] = p[0]!
  firm(s, p, w * 1.1, .2, PULSE, wait)
  return p
}

// ---- sonic: rings of pressure, like in water

const HUM = '#977be6'
/** A bow of air that flies along `to`. */
function bow(s: Sparks, at: Vector3, to: Vector3, r: number, w: number, m = 4): void {
  const a = Math.atan2(to.z, to.x), c = at.clone().addScaledVector(to, -r * .8), p = Array.from({ length: m + 1 }, (_, i) => round(c, a + (i / m - .5) * 1.9, r))
  rope(s, p, i => w * (i === 0 || i === m ? .3 : 1), HUM, .5)
}
const dust = (at: Vector3, v: Vector3, size: number): Particle => ({ shape: 'puff', at, v, life: rnd(.35, .6), size, grow: 'puff', colours: ['#f4eee5', '#e2d8cb', '#c9bdaf'], drag: 4, fall: -1, shine: .75 })
const sonic: Look = {
  colour: HUM,
  flash(s, at, to, size) {
    s.burst(4, () => dust(at.clone().addScaledVector(to, 1), about(to, .6).multiplyScalar(rnd(8, 16)), rnd(1, 1.7) * size))
  },
  shot(s, q) { for (let i = 0; i < 3; i++) if (q.age * 60 > i * 2) bow(s, q.at.clone().addScaledVector(q.to, -i * (1 + q.size * 1.2)), q.to, (1.2 + q.size * 1.8 + Math.min(1.6, q.age * 4)) * (1 - i * .22), .6 + q.size * .5 - i * .1) },
  cloud(s, q) { if (q.seed < .26) bow(s, q.at, q.to, 1 + q.age * 6, .85 + q.size * .3) },
  beam(s, a, b, wide) {
    if (fresh(s, a, b) < 0) return
    const to = b.clone().sub(a), far = Math.max(.1, to.length()), n = Math.max(3, Math.min(12, Math.round(far / 2.6)))
    to.divideScalar(far)
    for (let i = 0; i < n; i++) { const k = (i + s.t * 9 % 1) / n; bow(s, a.clone().addScaledVector(to, k * far), to, (1.3 + 2.3 * k) * wide, (.7 + .4 * k) * wide) }
  },
  hit(s, at, to, size) {
    s.burst(5, () => dust(at, about(to.clone().negate(), 1).multiplyScalar(rnd(5, 11)), 1 + size * rnd(.8, 1.6)))
    for (let k = 0; k < 2; k++) ripple(s, at, (1.4 + size * 1.8) * (1 + k * .7), .8 + size * .5, k * .08, 9)
  },
  blast(s, at, r) {
    // one ring after the other, each wider, with the dust in front of them
    // (small blasts come six at once: they have fewer pieces, or there are not enough strips for all)
    const n = r < 5 ? 2 : 3
    for (let k = 0; k < n; k++) ripple(s, at.clone().setY(.5), r * (.96 - (n - 1 - k) * .3), 1.2 + r * .1 - k * .2, k * .08, (r < 5 ? 8 : 10) + k * 2)
    for (let j = 0; j < 6; j++) { const t = (j + rnd(-.2, .2)) * TAU / 6; s.burst(3, i => dust(round(at, t + (i - 1) * .3, r * (i % 2 ? .75 : .6), rnd(0, .6)), round(V(), t, r * 2.2, rnd(4, 8)), r * (i % 2 ? .34 : rnd(.18, .26)))) }
  },
  wave(s, at, r, k) {
    for (let j = 0; j < 4; j++) {
      const q = k * 1.42 - j * .14
      if (q <= .03 || q > 1) continue
      const out = r * (1 - (1 - q) ** 1.6), thin = 1 - q * q, n = 32
      rope(s, Array.from({ length: n + 1 }, (_, i) => round(at, i / n * TAU, out, .5 + (3 - j) * .3 * thin)), () => (1.6 - j * .28) * (.38 + .7 * thin), HUM, .42)
    }
    const front = Math.max(1, r * (1 - (1 - Math.min(1, k * 1.42)) ** 1.6))
    // dust in small clouds, thrown up all around by the first ring
    if (k < .6) { const t = Math.floor(k * 30) * 2.4 + rnd(-.3, .3); s.burst(3, i => dust(round(at, t + (i - 1) * 1.5 / front, front + (i % 2 ? 1.6 : .8), rnd(0, .8)), round(V(), t, rnd(30, 36), rnd(5, 9)), i % 2 ? 3.2 : rnd(1.8, 2.5))) }
  },
}
/** A smooth ring that stands for a moment. */
function ripple(s: Sparks, at: Vector3, r: number, w: number, wait: number, n: number): void {
  firm(s, Array.from({ length: n + 1 }, (_, i) => round(at, i / n * TAU, r)), w, .19, HUM, wait)
}

export const energies: Partial<Record<string, Look>> = { tesla, laser, prism, plasma, railgun, emp, sonic }
