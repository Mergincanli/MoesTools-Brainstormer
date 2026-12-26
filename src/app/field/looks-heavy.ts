// How what is heavy or burns looks on the test range: artillery, rockets, guided missiles, bombs, thrown charges, drones,
// the shell that changes, fire and poison. blast.ts says what a look is; a blast of radius r reaches about that far.
import { Quaternion, Vector3 } from 'three'
import { about, dome, rnd, SMOKE, V, type Flying, type Look } from './blast.ts'
import type { Particle, Sparks } from './sparks.ts'

const TAU = Math.PI * 2, UP = V(0, 1, 0), Z = V(0, 0, 1)
/** Towards the camera: what must show in front of a ball of fire is put this way. */
const NEAR = V(0, .84, .54)
/** The turn that points a shape's nose along d, rolled about it. */
const turned = (d: Vector3, roll: number): Quaternion => new Quaternion().setFromUnitVectors(Z, d).multiply(new Quaternion().setFromAxisAngle(Z, roll))
const lift = (at: Vector3, y: number): Vector3 => V(at.x, at.y + y, at.z)
/** The way around the middle, flat on the ground. */
const flat = (a: number): Vector3 => V(Math.cos(a), 0, Math.sin(a))
/** The same place on the screen, but in front of the hull that was hit. */
const front = (at: Vector3): Vector3 => at.clone().addScaledVector(NEAR, 3)
/** The shot's own measure: the guns that are not the main one shoot smaller. */
const big = (q: Flying): number => .45 + q.size * .85

/** A piece of line that stays where it is, thick at b and thin at a: a streak that hardly moves. */
const line = (s: Sparks, a: Vector3, b: Vector3, wide: number, colours: readonly string[], life: number, more: Partial<Particle> = {}): void =>
  s.add({ shape: 'ball', at: b, v: b.clone().sub(a).multiplyScalar(.001), streak: 1000, size: wide, colours, life, grow: 'pop', shine: 0, ...more })

/** A ring of line on the ground, r wide, that thins away: it shows how far something reaches. */
function hoop(s: Sparks, at: Vector3, r: number, wide: number, colours: readonly string[], life: number, wait = 0): void {
  const n = 18, p = (i: number): Vector3 => V(at.x + Math.cos(i / n * TAU) * r, .5, at.z + Math.sin(i / n * TAU) * r)
  for (let i = 0; i < n; i++) { line(s, p(i), p(i + 1), wide, colours, life, { wait }); line(s, p(i + 1), p(i), wide, colours, life, { wait }) }
}

/** Lobes on a head of smoke that is r wide and goes up at the speed v: with them it reads as a cloud, not as a ball. */
const lobes = (s: Sparks, at: Vector3, r: number, v: number, life: number, colours: readonly string[], shine: number): void =>
  s.burst(9, i => {
    const d = flat(i * 2.4 + rnd(-.2, .2)).multiplyScalar(i < 3 ? .22 : .5).setY(i < 3 ? .5 : rnd(-.05, .25))
    return { shape: 'puff', at: at.clone().addScaledVector(d, r), v: V(d.x * r * .4, v, d.z * r * .4), drag: 4, fall: -6, life: life * rnd(.86, 1), size: r * rnd(.48, .62), grow: 'puff', colours, shine }
  })
/** Where each shot has been, by the place it is at, which stays the same one as long as it flies. */
const paths = new WeakMap<Vector3, Vector3[]>()
/** Calls put at every `step` units of a shot's way, with that place and one a few steps back: the same at any picture rate. */
function every(at: Vector3, step: number, put: (now: Vector3, back: Vector3) => void): void {
  let p = paths.get(at)
  if (!p) { paths.set(at, [at.clone()]); return }
  let last = p[p.length - 1]!
  while (last.distanceTo(at) >= step) {
    const next = last.clone().lerp(at, step / last.distanceTo(at))
    put(next, p[0]!)
    p.push(next)
    if (p.length > 5) p.shift()
    last = next
  }
}

// ---- artillery: a fat round, a thin grey arc, a tall column of earth

const artillery: Look = {
  colour: '#ffb02e',
  flash: (s, at, to, size) => {
    const up = V(to.x * .6, 1, to.z * .6).normalize()
    s.add({ shape: 'star', at, v: up.clone().multiplyScalar(5), life: .13, size: 4.4 * size, grow: 'pop', colours: ['#fff2c0', '#ffb02e'], shine: 1, along: true })
    // a ring of smoke rolls off the mouth of the tube
    s.burst(7, i => ({ shape: 'puff', at, v: flat(i / 7 * TAU).multiplyScalar(12).setY(2), life: rnd(.4, .65), size: rnd(1.6, 2.2) * size, grow: 'puff', colours: SMOKE, drag: 5, fall: -2, shine: .5 }))
  },
  shot: (s, q) => {
    s.solid('shell', q.at, 2.4 * big(q), '#e8922a', { q: turned(q.to, q.age * 7) })
    s.solid('star', q.at.clone().addScaledVector(q.to, -2.1 * big(q)), 1.5 + .4 * Math.sin(q.age * 60), '#ffb02e', { to: q.to.clone().negate(), shine: 1 })
  },
  trail: (s, q) => every(q.at, 1.1, (now, back) => line(s, back, now, .7, ['#8c8480', '#9c948e', '#b0a8a2'], .75)),
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .14, size: 2.2 + size, grow: 'pop', colours: ['#fff6d8', '#ffb02e'], shine: 1 })
    s.burst(4, () => ({ shape: 'chunk', at, v: about(to.clone().negate(), 1).multiplyScalar(rnd(8, 18)).setY(rnd(6, 14)), life: rnd(.4, .7), size: rnd(.4, .7), colours: ['#6a5040'], fall: 40, spin: 2 }))
    s.add({ shape: 'puff', at, life: .45, size: 1.6 + size * 2, grow: 'puff', colours: ['#8a6a4a', '#767070'] })
  },
  blast: (s, at, r) => {
    s.add({ shape: 'spark', at: lift(at, 4.5), life: .12, size: r * 1.1, grow: 'pop', colours: ['#fff6d8'], shine: 1 })
    // the hot foot
    s.burst(8, i => { const d = flat(i / 8 * TAU); return { shape: 'puff', at: lift(at, 3).addScaledVector(d, r * .2), v: d.multiplyScalar(r * 2.2), life: rnd(.4, .54), size: r * .62, grow: 'pop', colours: ['#fff0a0', '#ffb02e', '#ff7a1e', '#d8481e'], shine: 1, drag: 5 } })
    // spouts of earth that lean out, like a crown
    s.burst(9, i => { const d = flat((i + rnd(-.25, .25)) / 9 * TAU); return { shape: 'flake', at: lift(at, 3).addScaledVector(d, r * .3), v: d.multiplyScalar(r * rnd(2.4, 3.2)).setY(r * rnd(2.8, 4.4)), drag: 3.5, fall: 14, life: rnd(.6, .8), size: r * rnd(.58, .76), long: 1.45, along: true, grow: 'pop', colours: ['#7a4c28', '#63402a', '#56423a'], shine: .55 } })
    // the column of earth, and one great head of smoke on it
    s.add({ shape: 'puff', at: lift(at, r * .45), v: V(0, r * 3.2, 0), life: 1.25, size: r * .6, long: 2.7, along: true, grow: 'puff', colours: ['#a8743f', '#8c5c36', '#765446', '#766a66'], drag: 4, fall: -6, shine: .7 })
    s.add({ shape: 'puff', at: lift(at, r * .8), v: V(0, r * 5.2, 0), life: 1.5, size: r * .86, long: .8, along: true, grow: 'puff', colours: ['#a8805c', '#8a6c5a', '#7c6c68', '#948a86'], drag: 4, fall: -6, shine: .7 })
    lobes(s, lift(at, r * .8), r * .9, r * 5.2, 1.5, ['#b48c66', '#967258', '#84726c', '#9c928e'], .7)
    for (const k of [-1, 1]) s.add({ shape: 'puff', at: lift(at, r * .8).add(V(k * r * .2, 0, 0)), v: V(k * r * 1.2, r * 4.2, rnd(-3, 3)), life: rnd(1.25, 1.45), size: r * .68, grow: 'puff', colours: ['#967258', '#7c6458', '#706462', '#8a807c'], drag: 4, fall: -6, shine: .7 })
    // clods fly high and come down
    s.burst(11, () => ({ shape: Math.random() < .5 ? 'chunk' : 'shard', at: lift(at, 2), v: dome(1.6).multiplyScalar(rnd(22, 38)), life: rnd(.8, 1.3), size: rnd(.8, 1.4), colours: ['#5a4232', '#7a5a3a'], fall: 40, spin: rnd(1, 3), ground: 'bounce' }))
    // dust runs out as far as it reaches
    s.burst(16, i => { const d = flat(i / 16 * TAU); return { shape: 'puff', at: lift(at, .2).addScaledVector(d, r * .2), v: d.multiplyScalar(r * .8 * 5), life: rnd(.65, .9), size: r * .4, grow: 'chunk', colours: ['#c4a880', '#d0bc9c'], drag: 5, shine: .92 } })
  },
}

// ---- rockets: a flame at the tail, a chain of round puffs, fire out of the back, a wide orange ball

const rockets: Look = {
  colour: '#ff7a1e',
  flash: (s, at, to, size) => {
    s.add({ shape: 'star', at, v: to.clone().multiplyScalar(4), life: .1, size: 2.8 * size, grow: 'pop', colours: ['#fff2c0', '#ff8a2a'], shine: 1, along: true })
    // the backblast
    const back = to.clone().negate(), from = at.clone().addScaledVector(to, -5.5 * size).add(V(0, .8, 0))
    s.add({ shape: 'star', at: from, v: back.clone().multiplyScalar(22), life: .16, size: 6 * size, grow: 'pop', colours: ['#fff2c0', '#ffb02e', '#ff6a1e'], shine: 1, along: true })
    s.burst(7, () => ({ shape: 'puff', wait: .03, at: from.clone().addScaledVector(back, rnd(1, 3)), v: about(back, .4).multiplyScalar(rnd(18, 42)), life: rnd(.4, .7), size: rnd(1.8, 2.8) * size, grow: 'puff', colours: ['#ffc23a', '#d0c8c0', '#b4aca4', '#948c88'], drag: 4.5, fall: -3, shine: .6 }))
  },
  shot: (s, q) => {
    const z = big(q)
    s.solid('rocket', q.at, 2.05 * z, '#e03c22', { q: turned(q.to, q.age * 9) })
    s.solid('star', q.at.clone().addScaledVector(q.to, -2.3 * z), 3 * z * (.85 + .15 * Math.sin(q.age * 70 + q.seed * 9)), '#ff9a1e', { to: q.to.clone().negate(), shine: 1 })
  },
  trail: (s, q) => every(q.at, 2.5, p => s.add({ shape: 'puff', at: p.clone().addScaledVector(q.to, -4), v: V(rnd(-.5, .5), rnd(.5, 1.5), rnd(-.5, .5)), life: rnd(.45, .6), size: rnd(1.8, 2.1) * big(q), grow: 'chunk', colours: ['#e8e0d8', '#d4ccc4', '#b8b0a8'], shine: .6 })),
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .14, size: 2.6 + size, grow: 'pop', colours: ['#fff6d8', '#ff8a2a'], shine: 1 })
    s.add({ shape: 'ball', at, life: .22, size: 2 + size * 2, grow: 'pop', colours: ['#ffb02e', '#ff6a1e'], shine: .9 })
    s.burst(3, () => ({ shape: 'puff', at, v: about(to.clone().negate(), 1).multiplyScalar(rnd(3, 8)), life: rnd(.3, .55), size: rnd(1, 1.6), grow: 'puff', colours: SMOKE, drag: 4, fall: -2 }))
  },
  blast: (s, at, r) => {
    const c = lift(at, r * .3)
    // one wide ball of fire with a lit middle in front
    s.add({ shape: 'ball', at: c, v: V(0, .02, 0), long: .7, along: true, life: .5, size: r * 2, grow: 'pop', colours: ['#ff8a14', '#ff7414', '#e84a18'], shine: .85 })
    s.add({ shape: 'ball', at: c.clone().addScaledVector(NEAR, r * .75), v: V(0, .02, 0), long: .75, along: true, life: .34, size: r * 1.2, grow: 'pop', colours: ['#ffd83a', '#ffc21e'], shine: 1 })
    s.add({ shape: 'ball', at: c.clone().addScaledVector(NEAR, r * 1.1), life: .18, size: r * .7, grow: 'pop', colours: ['#fff8d8'], shine: 1 })
    s.burst(7, i => { const d = flat(i / 7 * TAU + rnd(-.2, .2)); return { shape: 'puff', at: c.clone().addScaledVector(d, r * .7), v: d.multiplyScalar(rnd(4, 9)).setY(rnd(3, 8)), life: rnd(.6, 1), size: r * rnd(.55, .7), grow: 'puff', colours: ['#ff9a2a', '#d85a2a', '#6a5654', '#8c8480'], drag: 3.5, fall: -4, shine: .6 } })
    s.burst(9, () => ({ shape: 'spark', at: c, v: dome(.7).multiplyScalar(rnd(28, 52)), life: rnd(.2, .4), size: .4, colours: ['#ffd34d', '#ff9a2a'], shine: 1, streak: .06, drag: 3, fall: 20 }))
  },
}

// ---- guided missiles: a slim white body, a smooth white line, a white star and then a ring of fire

const missiles: Look = {
  colour: '#ff4a58',
  flash: (s, at, to, size) => {
    s.add({ shape: 'spark', at, life: .11, size: 2.6 * size, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    s.burst(5, () => ({ shape: 'puff', at, v: about(to.clone().negate(), .8).multiplyScalar(rnd(7, 15)), life: rnd(.3, .5), size: rnd(1.2, 1.9) * size, grow: 'puff', colours: ['#ffffff', '#eceaf2', '#ccc8d4'], drag: 5, shine: .6 }))
  },
  shot: (s, q) => {
    const z = big(q) * 1.25, roll = turned(q.to, q.age * 11)
    s.solid('ball', q.at, .85 * z, '#ffffff', { to: q.to, long: 4.4, shine: .55 })
    s.solid('dart', q.at, 2 * z, '#e8304a', { q: roll })
    s.solid('ball', q.at.clone().addScaledVector(q.to, 1.75 * z), .9 * z, '#e8304a', { shine: .6 })
    s.solid('star', q.at.clone().addScaledVector(q.to, -2.1 * z), 1.3 * z, '#5ab8ff', { to: q.to.clone().negate(), shine: 1 })
  },
  trail: (s, q) => every(q.at, 1, (now, back) => line(s, back.clone().addScaledVector(q.to, -2.2), now.clone().addScaledVector(q.to, -2.2), 1.05 * big(q), ['#ffffff', '#f6f4fc', '#e2dee8'], .75)),
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .12, size: 2 + size, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    s.burst(8, i => ({ shape: 'puff', wait: .05, at, v: flat(i / 8 * TAU).multiplyScalar(16), drag: 7, life: .25, size: .9 + size * .5, grow: 'pop', colours: ['#ffd34d', '#ff6a1e'], shine: 1 }))
  },
  blast: (s, at, r) => {
    const c = lift(at, .8)
    // first the white star
    s.add({ shape: 'spark', at: lift(c, 4), life: .22, size: r * 1.7, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    // then the ring of fire runs out as far as it reaches
    const n = 22
    s.burst(n, i => { const d = flat(i / n * TAU); return { shape: 'puff', wait: .11, at: c.clone().addScaledVector(d, r * .3), v: d.multiplyScalar(r * .7 * 7), drag: 7, life: .46, size: r * .48, grow: 'chunk', colours: ['#fff2a0', '#ffc22e', '#ff7a1e', '#e8381e'], shine: 1 } })
    s.add({ shape: 'spark', wait: .11, at: lift(c, 1), life: .14, size: r * .6, grow: 'pop', colours: ['#fff2a0', '#ffc22e'], shine: 1 })
    s.burst(6, () => ({ shape: 'shard', wait: .11, at: c, v: dome(1).multiplyScalar(rnd(14, 28)), life: rnd(.5, .9), size: rnd(.5, .8), colours: ['#f4f2f8'], fall: 40, spin: 3, ground: 'bounce' }))
  },
}

// ---- thrown charges: round, spinning, blinking faster and faster; a low wide blast full of splinters

/** How many times the charge has blinked, with a part of the next. */
const blinks = (age: number): number => age * 3 + age * age * 10
const blinked = new WeakMap<Vector3, number>()

const charge: Look = {
  colour: '#ff3a22',
  // armed with a red click, and the pin flies off
  flash: (s, at, to, size) => {
    s.add({ shape: 'spark', at, life: .12, size: 2.4 * size, grow: 'pop', colours: ['#ffd8c8', '#ff3a22'], shine: 1 })
    s.burst(2, i => ({ shape: 'casing', at, v: about(to.clone().negate(), .8).multiplyScalar(rnd(7, 12)).setY(rnd(11, 16) + i * 3), life: rnd(.5, .7), size: 1.3 * size, colours: ['#c8a040'], fall: 40, spin: 4, ground: 'bounce' }))
    s.add({ shape: 'puff', at, v: to.clone().multiplyScalar(6), life: .3, size: 1.8 * size, grow: 'puff', colours: SMOKE, drag: 5 })
  },
  shot: (s, q) => {
    const z = big(q), spin = new Quaternion().setFromAxisAngle(V(.8, .25, .5).normalize(), q.age * 14 + q.seed * 6)
    s.solid('ball', q.at, 2.5 * z, '#56603c', { shine: .2 })
    s.solid('mine', V(0, -.21, 0).multiplyScalar(3.5 * z).applyQuaternion(spin).add(q.at), 3.5 * z, '#7c8858', { q: spin })
    const lamp = q.at.clone().addScaledVector(NEAR, 1.9 * z)
    if (blinks(q.age) % 1 < .5) {
      s.solid('spark', lamp, 2.4 * z, '#ff2a18', { shine: 1 })
      s.solid('ball', lamp.addScaledVector(NEAR, .9 * z), 1.2 * z, '#ffd8c8', { shine: 1 })
    } else s.solid('ball', lamp, 1.1 * z, '#b02a18', { shine: .8 })
  },
  // each blink leaves a red dot behind: they come closer together
  trail: (s, q) => {
    const n = Math.floor(blinks(q.age))
    if (n > (blinked.get(q.at) ?? -1)) {
      blinked.set(q.at, n)
      s.add({ shape: 'ball', at: q.at, life: .55, size: 1.25 * big(q), grow: 'chunk', colours: ['#ff3a22', '#c8281a'], shine: 1 })
    }
  },
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .14, size: 2.4 + size, grow: 'pop', colours: ['#fff6d8', '#ff3a22'], shine: 1 })
    s.burst(5, () => ({ shape: 'shard', at, v: about(to.clone().negate(), 1).multiplyScalar(rnd(10, 22)), life: rnd(.3, .6), size: rnd(.45, .7), colours: ['#3a3634'], fall: 36, spin: 3, ground: 'bounce' }))
  },
  blast: (s, at, r) => {
    s.add({ shape: 'spark', at: lift(at, 1.2), life: .09, size: r * .9, grow: 'pop', colours: ['#fff6d8'], shine: 1 })
    // flat tongues of fire shoot out along the ground
    const n = 11
    s.burst(n, i => { const d = flat((i + rnd(-.25, .25)) / n * TAU); return { shape: 'flake', at: lift(at, 2).addScaledVector(d, r * .3), v: d.multiplyScalar(r * rnd(3.6, 4.6)), drag: 6, life: rnd(.34, .5), size: r * rnd(.56, .74), along: true, grow: 'pop', colours: ['#ffd34d', '#ff7a1e', '#e8381e'], shine: 1 } })
    // the heart, low and wide
    s.add({ shape: 'puff', at: lift(at, 3), v: V(0, .02, 0), along: true, long: .42, size: r * 1.15, life: .4, grow: 'pop', colours: ['#fff0a0', '#ff9a1e', '#e8481e'], shine: 1 })
    // splinters, far and flat
    s.burst(18, () => ({ shape: Math.random() < .5 ? 'shard' : 'chunk', at: lift(at, 1), v: flat(rnd(0, TAU)).multiplyScalar(rnd(18, 38)).setY(rnd(6, 17)), life: rnd(.6, 1.1), size: rnd(.65, 1.15), colours: ['#3a3634', '#544c48'], fall: 40, drag: 1.5, spin: rnd(2, 4), ground: 'bounce' }))
    // the ring of dust on the ground, as far as it reaches
    hoop(s, at, r * .95, r * .34, ['#c4a06c', '#d0b488', '#dcc8a4'], .75, .12)
  },
}

// ---- bombs: a large bomb nose down, then a mushroom

const bombs: Look = {
  colour: '#ff6a1e',
  // let go: the two clamps fly apart, with a hiss of white to each side
  flash: (s, at, to, size) => {
    const side = V(-to.z, 0, to.x)
    for (const k of [-1, 1]) {
      s.add({ shape: 'chunk', at, v: side.clone().multiplyScalar(k * 13).setY(9), life: .55, size: 1.3 * size, colours: ['#3c424a'], fall: 40, spin: 2, ground: 'bounce' })
      s.burst(2, i => ({ shape: 'puff', at: at.clone().addScaledVector(side, k * (1 + i)), v: side.clone().multiplyScalar(k * (9 + i * 8)), life: .32 + i * .08, size: (1.9 - i * .4) * size, grow: 'puff', colours: ['#ffffff', '#e4e2ea'], drag: 6, shine: .7 }))
    }
  },
  shot: (s, q) => {
    const z = big(q), nose = V(q.to.x * .7, -1, q.to.z * .7).normalize()
    s.solid('bomb', q.at, 3.7 * z, '#47586a', { q: turned(nose, q.age * 3) })
    s.solid('ball', q.at.clone().addScaledVector(nose, 2.5 * z), 1.25 * z, '#ffc21e', { shine: .4 })
    // lines of air above it: it falls
    for (const [x, from, long] of [[-1.6, 2.4, 4.5], [0, 4.2, 5.5], [1.6, 3, 4]] as const) {
      const a = q.at.clone().addScaledVector(nose, -from * z).add(V(x * z, 0, 0))
      s.strip(a, a.clone().addScaledVector(nose, -long), [.55 * z, 0], '#ffffff', 1, 242)
    }
  },
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .12, size: 1.6 + size, grow: 'pop', colours: ['#fff6d8', '#ff6a1e'], shine: 1 })
    s.add({ shape: 'puff', at: lift(at, .6), v: V(0, 9, 0), drag: 4, life: .5, size: 1.6 + size * 2, grow: 'puff', colours: ['#ff9a1e', '#767070'] })
    s.burst(3, () => ({ shape: 'chunk', at, v: about(to.clone().negate(), 1).multiplyScalar(rnd(8, 16)).setY(rnd(6, 12)), life: rnd(.4, .7), size: rnd(.4, .7), colours: ['#3a3634'], fall: 40, spin: 2 }))
  },
  blast: (s, at, r) => {
    s.add({ shape: 'spark', at: lift(at, 1.5), life: .12, size: r * 1.15, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    // the ring on the ground
    const n = 22
    s.burst(n, i => { const d = flat(i / n * TAU); return { shape: 'puff', at: lift(at, .5).addScaledVector(d, r * .25), v: d.multiplyScalar(r * .75 * 6), drag: 6, life: .75, size: r * .38, grow: 'chunk', colours: ['#fff4d8', '#eed8b4', '#d4bc98'], shine: .75 } })
    // the stem
    s.add({ shape: 'puff', at: lift(at, r * .5), v: V(0, r * 3.4, 0), drag: 4, fall: -5, long: 3.4, size: r * .42, along: true, life: 1.7, grow: 'puff', colours: ['#ffb02e', '#d86a1e', '#9a6448', '#7a6660'], shine: .55 })
    // the cap, and its rolled rim
    s.add({ shape: 'puff', at: lift(at, r * .9), v: V(0, r * 6.4, 0), drag: 4, fall: -5, long: .6, size: r * .86, along: true, life: 1.8, grow: 'puff', colours: ['#ffd83a', '#ff8a1e', '#d8481e', '#8a5448', '#767070'], shine: .8 })
    lobes(s, lift(at, r * .9), r * .9, r * 6.4, 1.8, ['#ffe066', '#ffa22e', '#e8581e', '#9a6050', '#8a8280'], .8)
    s.burst(8, i => { const d = flat(i / 8 * TAU); return { shape: 'puff', at: lift(at, r * .85).addScaledVector(d, r * .2), v: d.multiplyScalar(r * .8).setY(r * 6.1), drag: 4, fall: -5, life: rnd(1.4, 1.7), size: r * .44, grow: 'puff', colours: ['#ff9a1e', '#e8581e', '#a83a20', '#6a5452', '#767070'], shine: .7 } })
    s.burst(10, () => ({ shape: 'spark', at: lift(at, 1), v: dome(.7).multiplyScalar(rnd(30, 56)), life: rnd(.2, .42), size: .45, colours: ['#ffd34d', '#ff9a2a'], shine: 1, streak: .06, drag: 3, fall: 20 }))
  },
}

// ---- drones: a tiny flying machine that weaves; a small electric blast

/** Where the machine really is: it weaves about its way. */
const weave = (q: Flying): Vector3 => {
  const side = V(-q.to.z, 0, q.to.x).normalize()
  return q.at.clone().addScaledVector(side, Math.sin(q.age * 13 + q.seed * 6) * 2.1).add(V(0, .8 + Math.sin(q.age * 9 + q.seed * 20) * .6, 0))
}
const woven = new WeakMap<Vector3, Vector3>()
/** A jagged bolt from a to b. */
function bolt(s: Sparks, a: Vector3, b: Vector3, wide: number, life: number, wait = 0): void {
  const side = V(a.z - b.z, 0, b.x - a.x).normalize(), far = a.distanceTo(b)
  let p = a
  for (let i = 1; i <= 3; i++) {
    const q = a.clone().lerp(b, i / 3)
    if (i < 3) q.addScaledVector(side, (i % 2 ? 1 : -1) * rnd(.12, .22) * far)
    for (const [from, to] of [[p, q], [q, p]] as const) line(s, from, to, wide, ['#ffe21e', '#ffd41e', '#ffb81e'], life, { shine: 1, wait, grow: 'chunk' })
    p = q
  }
}

const drones: Look = {
  colour: '#ffdc1e',
  flash: (s, at, _to, size) => {
    s.add({ shape: 'spark', at, life: .1, size: 1.8 * size, grow: 'pop', colours: ['#fffbe0', '#ffdc1e'], shine: 1 })
    s.burst(6, i => ({ shape: 'spark', at, v: flat(i / 6 * TAU + .3).multiplyScalar(26), drag: 6, life: .24, size: .75 * size, colours: ['#ffdc1e'], shine: 1, streak: .1 }))
  },
  shot: (s, q) => {
    const z = big(q), at = weave(q), to = V(q.to.x, 0, q.to.z).normalize(), side = V(-to.z, 0, to.x)
    s.solid('mite', at, 4.6 * z, '#ffc81e', { to })
    for (const k of [-1, 1]) {
      const c = at.clone().addScaledVector(side, k * 2.4 * z).add(V(0, .9 * z, 0)), a = q.age * 34 * k + q.seed * 9, d = flat(a).multiplyScalar(1.9 * z)
      s.strip(at, c, .4, '#3a3844', 0, 243)
      s.strip(c.clone().sub(d), c.clone().add(d), .55 * z, '#3a3844', 0, k > 0 ? 244 : 245)
      s.solid('ball', c, .75 * z, '#ffe86a', { shine: 1 })
    }
  },
  trail: (s, q) => every(q.at, 1.2, () => {
    const now = weave(q).addScaledVector(q.to, -2.5), before = woven.get(q.at)
    if (before) line(s, before, now, .95 * big(q), ['#ffe21e', '#ffd41e', '#ffb81e'], .3, { shine: 1 })
    woven.set(q.at, now)
  }),
  hit: (s, hull, _to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .12, size: 1.3 + size, grow: 'pop', colours: ['#fffbe0', '#ffdc1e'], shine: 1 })
    for (let i = 0; i < 4; i++) { const a = rnd(0, TAU); bolt(s, at, at.clone().add(flat(a).multiplyScalar(2 + size * 2)), .45, .18) }
  },
  blast: (s, at, r) => {
    const c = lift(at, 1.2), turn = rnd(0, TAU)
    s.add({ shape: 'spark', at: c, life: .14, size: r * .9, grow: 'pop', colours: ['#fffbe0', '#ffdc1e'], shine: 1 })
    for (let i = 0; i < 6; i++) bolt(s, c, c.clone().addScaledVector(flat(turn + i / 6 * TAU), r), 1.25, .22)
    // it flickers a second time, between the first ones
    for (let i = 0; i < 5; i++) bolt(s, c, c.clone().addScaledVector(flat(turn + .5 + i / 5 * TAU), r * .75), .8, .16, .22)
    s.add({ shape: 'spark', wait: .2, at: c, life: .12, size: r * .55, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    s.burst(8, () => ({ shape: 'spark', at: c, v: dome(.9).multiplyScalar(rnd(18, 34)), life: rnd(.3, .5), size: rnd(.6, .85), colours: ['#ffdc1e'], shine: 1, streak: .09, fall: 30, drag: 2.5 }))
  },
}

// ---- adaptive: a shell that is another one each time

const KINDS = ['#22c8ff', '#ff3ac0', '#8ae814'] as const
const kind = (seed: number): number => Math.min(2, Math.floor(seed * 3))
/** Where shots were last seen, so that each hits in its own colour. */
const flown: { at: Vector3; k: number }[] = []

/** One of the three, at a place: a ring with a lit ball, a long needle, a turning star. */
function changing(s: Sparks, k: number, at: Vector3, to: Vector3, age: number, z: number): void {
  if (k === 0) s.solid('orb', at, 3.3 * z, KINDS[0], { to: NEAR, shine: 1 })
  else if (k === 1) {
    s.solid('flake', at, 4 * z, KINDS[1], { q: turned(to, age * 16), shine: .7 })
    s.solid('ball', at, 1.3 * z, '#ffd0f0', { shine: 1 })
  } else {
    s.solid('spark', at, 2.9 * z, KINDS[2], { q: new Quaternion().setFromAxisAngle(NEAR, age * 16), shine: 1 })
    s.solid('ball', at.clone().addScaledVector(NEAR, 1.5 * z), 1.6 * z, '#f0ffc8', { shine: 1 })
  }
}

const adaptive: Look = {
  colour: '#22c8ff',
  // all three at once: what comes out is not known yet
  flash: (s, at, to, size) => {
    s.add({ shape: 'spark', at, life: .09, size: 1.8 * size, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    KINDS.forEach((c, i) => {
      const d = to.clone().applyAxisAngle(UP, (i - 1) * .75)
      s.add({ shape: 'star', at, v: d.multiplyScalar(14), life: .17, size: 4.4 * size, grow: 'pop', colours: [c], shine: 1, along: true })
    })
  },
  shot: (s, q) => {
    const k = kind(q.seed)
    if (!flown.some(f => f.at === q.at)) { flown.push({ at: q.at, k }); if (flown.length > 24) flown.shift() }
    changing(s, k, q.at, q.to, q.age, big(q))
  },
  trail: (s, q) => {
    const k = kind(q.seed), z = big(q), behind = (p: Vector3) => p.clone().addScaledVector(q.to, -2 * z)
    // the ring leaves balls, the needle a line, the star small turning cubes
    if (k === 0) every(q.at, 3.4, p => s.add({ shape: 'ball', at: behind(p), life: .24, size: 1.6 * z, grow: 'pop', colours: [KINDS[0]], shine: 1 }))
    else if (k === 1) every(q.at, 1.2, (now, back) => line(s, behind(back), behind(now), .85 * z, [KINDS[1]], .2, { shine: 1 }))
    else every(q.at, 3.6, p => s.add({ shape: 'chunk', at: behind(p).add(V(rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6))), life: .3, size: 2.1 * z, grow: 'pop', colours: [KINDS[2]], shine: 1, spin: 3 }))
  },
  hit: (s, hull, to, size) => {
    const at = front(hull)
    let k = 0, near = Infinity
    for (const f of flown) { const d = Math.hypot(f.at.x - hull.x, f.at.z - hull.z); if (d < near) { near = d; k = f.k } }
    const c = KINDS[k]!, back = to.clone().negate()
    s.add({ shape: 'spark', at, life: .18, size: 3 + size * 1.6, grow: 'pop', colours: ['#ffffff', c], shine: 1 })
    if (k === 0) s.burst(7, i => ({ shape: 'ball', at, v: flat(i / 7 * TAU).multiplyScalar(17), drag: 6, life: .3, size: 1.1 + size * .5, grow: 'pop', colours: [c], shine: 1 }))
    else if (k === 1) s.burst(6, () => ({ shape: 'flake', at, v: about(back, .9).multiplyScalar(rnd(16, 30)), drag: 3, life: rnd(.2, .35), size: rnd(1, 1.6) + size, grow: 'pop', colours: [c], shine: .8, along: true }))
    else s.burst(6, () => ({ shape: 'spark', at, v: about(back, .9).multiplyScalar(rnd(10, 24)), life: rnd(.3, .5), size: rnd(.6, .9) + size * .3, colours: [c], shine: 1, fall: 30, spin: 2 }))
  },
  blast: (s, at, r) => {
    s.add({ shape: 'spark', at: lift(at, 1), life: .12, size: r, grow: 'pop', colours: ['#ffffff'], shine: 1 })
    s.burst(12, i => ({ shape: 'puff', at: lift(at, 1), v: flat(i / 12 * TAU).multiplyScalar(r * 5), drag: 5, life: .45, size: r * .35, grow: 'puff', colours: [KINDS[i % 3]!], shine: 1 }))
  },
}

// ---- fire: one roaring tongue

function fire(s: Sparks, q: Flying): void {
  const a = q.age, k = a / .8, h = q.seed, sway = Math.sin(a * 17 + h * 40) * Math.min(1, k) * 1.7
  const at = V(q.at.x - q.to.z * sway, q.at.y + k * k * 2.2, q.at.z + q.to.x * sway)
  // the last of it: a few bits turn to dark smoke, the rest die down and go
  const smoke = h < .2 && k > .7
  let size = 1 + 4 * Math.min(1, k / .6) ** .8
  // smoke lifts off the top of the flame, where it shows
  if (smoke) { size *= .72 - Math.max(0, k - .9) * .55; at.y += 2 + (k - .7) * 8 }
  else if (k > .8) { size *= 1 - (k - .8) / .35; if (size < 1.6) return }
  let hot = k < .13 ? 0 : k < .28 ? 1 : k < .52 ? 2 : k < .76 ? 3 : 4
  // some ride in front, one step hotter: the lit middle
  if (h > .66 && k < .62) { hot = Math.max(0, hot - 1); at.addScaledVector(NEAR, size * .45); size *= .6 }
  const colour = smoke ? (h < .1 ? '#665254' : '#8c7874') : ['#fff8d0', '#ffdc2e', '#ff9c14', '#fa6412', '#d63414'][hot]!
  s.solid('puff', at, size, colour, { shine: smoke ? .85 : 1, q: turned(q.to, h * 6 + a * 5), long: 1.75 - Math.min(1, k) * .65 })
}

const flame: Look = {
  colour: '#ff8a1e',
  flash: (s, at, to, size) => s.add({ shape: 'star', at, v: to.clone().multiplyScalar(5), life: .1, size: 2.4 * size, grow: 'pop', colours: ['#fff8d0', '#ff9c14'], shine: 1, along: true }),
  shot: fire,
  cloud: fire,
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.burst(4, () => ({ shape: 'puff', at, v: about(to.clone().negate(), 1).multiplyScalar(rnd(3, 9)), life: rnd(.25, .45), size: rnd(1.2, 2) + size, grow: 'puff', colours: ['#ffdc2e', '#ff9c14', '#e8481e'], shine: 1, drag: 4, fall: -6 }))
  },
  blast: (s, at, r) => {
    s.burst(14, i => { const d = flat(i / 14 * TAU); return { shape: 'puff', at: lift(at, 1).addScaledVector(d, r * .25), v: d.multiplyScalar(r * 3).setY(rnd(2, 8)), drag: 4, fall: -8, life: rnd(.5, .9), size: r * rnd(.4, .55), grow: 'puff', colours: ['#fff8d0', '#ffdc2e', '#ff9c14', '#fa6412', '#584a4c'], shine: .95 } })
  },
}

// ---- poison: thick green drops that arc and splash, bubbles, pale vapour

function spray(s: Sparks, q: Flying): void {
  const a = q.age, h = q.seed, k = Math.min(1, a / .8), loose = h > .56, sway = (h * 7 % 1 - .5) * (loose ? 12 : 1.4) * k
  const at = V(q.at.x - q.to.z * sway, q.at.y, q.at.z + q.to.x * sway)
  if (h < .07) {
    // vapour: flat pale clouds over the rest, drawn out the way it flies
    at.y += 1.5 + k * 3.5
    s.solid('puff', at, 1.2 + 2.6 * k, '#cdf2a4', { shine: .95, q: turned(q.to, h * 90 + a * 2), long: 1.9 })
  } else if (h < .16) {
    // bubbles that bob on top
    at.y += 1.2 + Math.abs(Math.sin(a * 9 + h * 50)) * 2.2
    s.solid('ball', at, 1 + 1.6 * k * (h * 13 % 1), '#dcff7a', { shine: .35 })
  } else {
    // a thick rope at the barrel, which soon breaks into heavy drops that fly wide and fall
    const up = 10 + (h * 11 % 1) * 8, y = q.at.y + up * a - 28 * a * a, way = V(q.to.x * 40, up - 56 * a, q.to.z * 40).normalize(), dark = h * 17 % 1 < .5
    if (y > .5) {
      at.y = y
      if (loose && a > .1) s.solid('drop', at, 2.5 + (h - .56) * 2.4, dark ? '#4e9a10' : '#8ed218', { to: way, shine: .55, long: 1.4 })
      else {
        const size = 1.2 + Math.min(a, .16) * 11 - Math.max(0, a - .18) * 11
        if (size > 1.2) s.solid('puff', at, size, dark ? '#62b414' : '#86d01c', { to: way, long: 1.8, shine: .75 })
      }
    } else {
      // on the ground: a crown of splashes, then a flat blot
      const landed = (up + Math.sqrt(up * up + 112 * (q.at.y - .5))) / 56
      at.y = .5
      if (a - landed < .1) s.solid('spark', at, loose ? 3 : 2.2, '#c8ff5a', { shine: .8 })
      else if (loose) s.solid('puff', at, 2.4 + h, dark ? '#55a012' : '#78c416', { to: UP, long: .2, shine: .9 })
    }
  }
}

const chemical: Look = {
  colour: '#7ed21e',
  flash: (s, at, to, size) => s.add({ shape: 'star', at, v: to.clone().multiplyScalar(5), life: .1, size: 2.2 * size, grow: 'pop', colours: ['#e8ffb0', '#9ce422'], shine: .8, along: true }),
  shot: spray,
  cloud: spray,
  hit: (s, hull, to, size) => {
    const at = front(hull)
    s.add({ shape: 'spark', at, life: .12, size: 1.6 + size, grow: 'pop', colours: ['#e8ffb0', '#9ce422'], shine: 1 })
    s.burst(5, () => ({ shape: 'drop', at, v: about(to.clone().negate(), 1).multiplyScalar(rnd(6, 16)).setY(rnd(3, 11)), life: rnd(.35, .6), size: rnd(.7, 1.1) + size * .5, colours: ['#68be14', '#9ce422'], fall: 34, along: true, shine: .35 }))
  },
  blast: (s, at, r) => {
    s.burst(16, () => ({ shape: 'drop', at: lift(at, 1), v: dome(1).multiplyScalar(rnd(10, 24)), life: rnd(.5, .9), size: rnd(1, 1.8), colours: ['#68be14', '#9ce422'], fall: 38, along: true, shine: .35, ground: 'gone' }))
    s.burst(9, i => ({ shape: 'puff', at: lift(at, 1), v: flat(i / 9 * TAU).multiplyScalar(r * 3), drag: 4, fall: -3, life: rnd(.7, 1.1), size: r * rnd(.4, .55), grow: 'puff', colours: ['#9ce422', '#bce88a', '#cdeea8'], shine: .5 }))
  },
}

export const heavies: Partial<Record<string, Look>> = {
  artillery, rockets, 'guided-missiles': missiles, explosives: charge, bombs, 'drone-launcher': drones, adaptive, flamethrower: flame, chemical,
}
