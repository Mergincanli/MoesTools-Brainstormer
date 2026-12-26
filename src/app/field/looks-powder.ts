// How guns with powder look on the test range: small arms, machine guns, shotguns, sniper rifles, autocannons, cannons, flak.
// Each has its own colour, shape and rhythm, so that the gun is known without seeing it.
import { Quaternion, type Vector3 } from 'three'
import { about, dome, explode, FIRE, rnd, SMOKE, smoke, V, type Flying, type Look } from './blast.ts'
import type { Sparks } from './sparks.ts'

const TAU = Math.PI * 2
const UP = V(0, 1, 0)
/** Level and square to the barrel. */
const across = (to: Vector3): Vector3 => V(-to.z, 0, to.x).normalize()
/** `to` turned by the angle a, level. */
const swung = (to: Vector3, a: number): Vector3 => to.clone().applyAxisAngle(UP, a)
/** The colours of a blast for a gun of bullets, for when one of its shots is made to explode. */
const fireOf = (colour: string): string[] => ['#fff6d8', colour, colour, '#c8481e']

/** A ribbon that stays where it is put: wide at `at`, a point at `end`. core: how much of its middle is white. */
function line(s: Sparks, at: Vector3, end: Vector3, wide: number, colour: string, life: number, core = 0, wait = 0, grow?: 'pop'): void {
  // a streak is drawn against its way, so a length below zero makes it point ahead; its way of one unit a second moves it too little to see
  const d = end.clone().sub(at), n = d.length() || 1
  s.add({ shape: 'spark', at, v: d.divideScalar(n), streak: -n, size: wide, life, wait, colours: [colour], shine: core / .3, ...(grow ? { grow } : {}) })
}
/** A spike of fire from `at` towards `dir`. */
const spike = (s: Sparks, at: Vector3, dir: Vector3, long: number, wide: number, colour: string, life: number, core = .5): void =>
  line(s, at, at.clone().addScaledVector(dir, long), wide, colour, life, core, 0, 'pop')
/** A neat ring of smoke that widens. Its puffs overlap, so they are drawn as one loop. a, b: the two ways it lies in. */
function ring(s: Sparks, at: Vector3, a: Vector3, b: Vector3, r: number, wide: number, colours: readonly string[], wait = 0): void {
  const n = Math.round(r * 11)
  for (let i = 0; i < n; i++) {
    const out = a.clone().multiplyScalar(Math.cos(i / n * TAU)).addScaledVector(b, Math.sin(i / n * TAU))
    s.add({ shape: 'puff', wait, at: at.clone().addScaledVector(out, r * .85), v: out.multiplyScalar(r * 3), life: rnd(.25, .31), size: wide * 1.15, colours, shine: .7, drag: 4.5 })
  }
}
/** A ring around the line of fire, leant towards the barrel's end: square to it, it would be seen edge-on from the side. */
const hoop = (s: Sparks, at: Vector3, to: Vector3, r: number, wide: number, colours: readonly string[], wait = 0): void =>
  ring(s, at, across(to), to.clone().multiplyScalar(.75).addScaledVector(UP, .66).normalize(), r, wide, colours, wait)
/** An empty case hops out to the side, `back` behind the muzzle. */
function eject(s: Sparks, at: Vector3, to: Vector3, back: number, size: number, colour: string): void {
  s.add({ shape: 'ball', at: at.clone().addScaledVector(to, -back), v: across(to).multiplyScalar(rnd(8, 12)).addScaledVector(to, rnd(-3, 1)).setY(rnd(8, 12)), life: rnd(.6, .85), size, long: 2.3, colours: [colour], shine: .35, fall: 38, spin: rnd(1.5, 3), ground: 'bounce' })
}
/** Where each shot was first seen. Its place in the air is the same object for as long as it flies. */
const seen = new WeakMap<Vector3, Vector3>()
/** Which way a shot flies, or nothing in its first picture. The engine's own `to` is off in the first few, so it is taken from the way flown. */
function heading(q: Flying): Vector3 | null {
  let from = seen.get(q.at)
  if (!from) seen.set(q.at, from = q.at.clone())
  // a picture may be drawn twice without time passing
  if (q.age < .001) return null
  return q.age < .12 && from.distanceToSquared(q.at) > .25 ? q.at.clone().sub(from).normalize() : q.to
}
/** A tracer from tail to head with a pointed nose: wide behind the nose, so that it does not read as a cone. */
function tracer(s: Sparks, at: Vector3, to: Vector3, long: number, tail: number, head: number, colour: string, core: number): void {
  s.strip(at.clone().addScaledVector(to, -long), at, [tail, head], colour, core)
  s.strip(at, at.clone().addScaledVector(to, head * 1.3), [head, 0], colour, core)
}
/** The tracer of a bullet, never longer than the way it has flown. */
function streak(s: Sparks, q: Flying, long: number, tail: number, head: number, colour: string, core: number): void {
  const to = heading(q)
  if (to) tracer(s, q.at, to, Math.min(long, q.age * 100), tail, head, colour, core)
}

// ---- small arms: short pale streaks, a small flash, now and then a case

let rifleShots = 0
const smallArms: Look = {
  colour: '#ffe14a',
  flash(s, at, to, size) {
    s.add({ shape: 'star', at, v: to.clone().multiplyScalar(3), life: .07, size: 2 * size, grow: 'pop', colours: ['#ffd62e'], shine: 1, along: true })
    if (rifleShots++ % 3 === 0) eject(s, at, to, 1.7 * size, .48 * Math.max(.8, size), '#e0b04a')
  },
  shot: (s, q) => streak(s, q, 3, .14, .4 + q.size * .8, '#ffd928', .5),
  hit(s, at, to, size) {
    const back = to.clone().negate()
    s.add({ shape: 'spark', at, life: .09, size: 1.9 + size * 1.6, grow: 'pop', colours: ['#ffe566'], shine: 1 })
    for (let i = 0; i < 3; i++) spike(s, at, about(back, .8), rnd(1.8, 3), .5, '#ffd928', rnd(.08, .13))
    s.add({ shape: 'puff', at, v: about(back, .6).multiplyScalar(3), life: .35, size: .8 + size, grow: 'puff', colours: SMOKE, shine: -1, drag: 4, fall: -2 })
  },
  blast: (s, at, r) => explode(s, at, r, fireOf('#ffd928')),
}

// ---- machine gun: long orange streaks, a flash of four points that is never twice the same, a chain of cases

let mgShots = 0
const machineGun: Look = {
  colour: '#ff8a14',
  flash(s, at, to, size) {
    const k = Math.max(.6, size), turn = rnd(-.45, .45), c = '#ff8a14'
    // ahead, both sides, and a stub back
    spike(s, at, swung(to, turn * .5), rnd(4.4, 6.4) * k, 2.2 * k, c, .07)
    spike(s, at, swung(to, turn + 1.55), rnd(2.4, 4.2) * k, 1.8 * k, c, .07)
    spike(s, at, swung(to, turn - 1.55), rnd(2.4, 4.2) * k, 1.8 * k, c, .07)
    spike(s, at, swung(to, turn + Math.PI), rnd(1.2, 2) * k, 1.5 * k, c, .07)
    s.add({ shape: 'ball', at, life: .06, size: 1.5 * k, grow: 'pop', colours: ['#ffe9a0'], shine: 1 })
    if (mgShots++ % 2 === 0) eject(s, at, to, 2.8 * size, .55 * k, '#d9a036')
    if (mgShots % 5 === 0) s.add({ shape: 'puff', at: at.clone().addScaledVector(to, 1), v: about(to, .4).multiplyScalar(5), life: rnd(.4, .7), size: 1.5 * k, grow: 'puff', colours: SMOKE, shine: -1, drag: 4, fall: -3 })
  },
  shot: (s, q) => streak(s, q, 6, .16, .45 + q.size * .95, '#ff8a14', .26),
  hit(s, at, to, size) {
    const back = to.clone().negate()
    s.add({ shape: 'spark', at, life: .1, size: 1.6 + size * 1.6, grow: 'pop', colours: ['#fff0b0', '#ff8a14'], shine: 1 })
    s.burst(4, () => ({ shape: 'spark', at, v: about(back, 1).multiplyScalar(rnd(16, 30)), life: rnd(.16, .28), size: .42, colours: ['#ff8a14'], shine: 1.4, streak: .075, fall: 45, drag: 2 }))
    s.add({ shape: 'puff', at, v: about(back, .6).multiplyScalar(3), life: rnd(.35, .5), size: 1.2 + size, grow: 'puff', colours: SMOKE, shine: -1, drag: 4, fall: -2 })
  },
  blast: (s, at, r) => explode(s, at, r, fireOf('#ff8a14')),
}

// ---- shotgun: a blast of copper pellets in a wide fan, a cloud of pale smoke, a red hull

/** The engine sprays without a break. Only the bits born in a short part of each period are drawn, which makes blasts of it. */
const PERIOD = .4, OPEN = .1
const COPPER = '#ff5a36'
/** For each bit: how far it flies off the line of fire, or null if it is not part of a blast. */
const pellets = new WeakMap<Vector3, number | null>()
let lastBit = -9, firstBit = 0, blastNo = 0, coughed = -1
function pellet(s: Sparks, q: Flying): number | null {
  let off = pellets.get(q.at)
  if (off !== undefined) return off
  // a pause: the trigger was pulled again, and the first blast leaves at once
  if (s.t - lastBit > .2 || s.t < lastBit) { firstBit = s.t; coughed = -1 }
  lastBit = s.t
  const since = s.t - firstBit + .001, no = Math.floor(since / PERIOD)
  off = since - no * PERIOD < OPEN ? (q.seed - .5) * .42 : null
  pellets.set(q.at, off)
  if (off !== null) blastNo = no
  return off
}
/** Once for each blast: smoke that rolls out, and the hull. */
function cough(s: Sparks, at: Vector3, to: Vector3): void {
  s.burst(7, i => ({ shape: 'puff', wait: .1 + i * .008, at: at.clone().addScaledVector(to, 1).addScaledVector(across(to), (i - 3) * .4), v: swung(to, (i - 3) * .36 + rnd(-.1, .1)).multiplyScalar(i % 2 ? rnd(20, 30) : rnd(8, 18)).setY(rnd(.5, 5)), life: rnd(.3, .5), size: rnd(1, 2), grow: 'puff', colours: ['#dcd7cf', '#cbc5bc', '#b8b0a8'], shine: -1, drag: 4.5, fall: -2.5 }))
  eject(s, at, to, 2.4, .72, '#d93424')
}
/** A wide flash: three short tongues of fire. */
function wideFlash(s: Sparks, at: Vector3, to: Vector3, size: number): void {
  for (const a of [-.65, 0, .65]) s.add({ shape: 'star', at, v: swung(to, a).multiplyScalar(4), life: .09, size: (a ? 2.5 : 3.3) * size, grow: 'pop', colours: ['#ff9a2a', COPPER], shine: 1, along: true })
}
/** The turn that points a shape along `to`, rolled by a: a star's points are then not the same way up in each. */
const rolled = (to: Vector3, a: number): Quaternion => new Quaternion().setFromUnitVectors(V(0, 0, 1), to).multiply(new Quaternion().setFromAxisAngle(V(0, 0, 1), a))
const shotgun: Look = {
  colour: COPPER,
  flash: (s, at, to, size) => wideFlash(s, at, to, size),
  cloud(s, q) {
    const off = pellet(s, q), way = heading(q)
    if (off === null || !way) return
    const from = seen.get(q.at)!, to = swung(way, off), far = Math.hypot(q.at.x - from.x, q.at.z - from.z), at = from.clone().addScaledVector(to, far).setY(q.at.y)
    if (blastNo !== coughed) { coughed = blastNo; cough(s, from, way.clone()) }
    if (q.age < .07) return s.solid('star', at, 2.4 + q.seed * 1.3, '#ff8a2a', { shine: 1, q: rolled(to, q.seed * TAU) })
    // they thin out towards the end of their way
    const k = Math.min(1, Math.max(.35, (1 - q.age) * 2.2)), long = Math.min(far, 1.3 + q.seed * 1.1)
    s.strip(at.clone().addScaledVector(to, -long), at, [.3 * k, (.55 + q.seed * .25) * k], COPPER, .34)
  },
  shot(s, q) {
    const way = heading(q)
    if (way) for (const a of [-.09, 0, .09]) tracer(s, q.at, swung(way, a), Math.min(2, q.age * 80), .15, .65, COPPER, .34)
  },
  hit(s, at, to, size) {
    const back = to.clone().negate()
    s.burst(4, () => ({ shape: 'spark', at: at.clone().add(V(rnd(-1, 1), rnd(-.6, 1), rnd(-1, 1))), wait: rnd(0, .08), life: .1, size: 1 + size, grow: 'pop', colours: ['#fff0d0', COPPER], shine: 1 }))
    s.add({ shape: 'puff', at, v: about(back, .6).multiplyScalar(4), life: .45, size: 1.4 + size, grow: 'puff', colours: SMOKE, shine: -1, drag: 4, fall: -2 })
  },
  blast: (s, at, r) => explode(s, at, r, fireOf(COPPER)),
}

// ---- sniper: one thin straight line of white gold along the whole way, a needle of a flash, a ring of smoke

const GOLD = '#ffc436'
const sniper: Look = {
  colour: GOLD,
  flash(s, at, to, size) {
    spike(s, at, to, 6 * size, .95 * size, GOLD, .11, .65)
    for (const d of [1, -1]) spike(s, at, swung(to, 1.95 * d), 2.4 * size, .6 * size, GOLD, .08, .6)
    s.add({ shape: 'spark', at, life: .07, size: 2 * size, grow: 'pop', colours: ['#fff6d0'], shine: 1 })
    hoop(s, at.clone().addScaledVector(to, 1.6 * size), to, 1.35 * size, .68 * size, ['#f8f5ee', '#e2dcd2'], .03)
    eject(s, at, to, 2.4 * size, .55 * Math.max(.8, size), '#d9a036')
  },
  shot(s, q) {
    const to = heading(q), from = seen.get(q.at)!
    if (!to) return
    // an arc has no straight way to draw
    if (!q.lob && from.distanceToSquared(q.at) > 1) s.strip(from, q.at, [.34, .52], GOLD, .52)
    const head = q.at.clone().addScaledVector(to, -1.6)
    s.strip(head.clone().addScaledVector(to, -2), head, [.3, .85], GOLD, .7)
    s.strip(head, q.at.clone().addScaledVector(to, .6), [.85, .06], GOLD, .7)
  },
  trail(s, q) {
    const from = seen.get(q.at)
    // the line that is left: each picture puts one down, and they go away from the barrel on
    if (from && !q.lob && from.distanceToSquared(q.at) > 4) line(s, q.at, from, .5, GOLD, .17 + q.age * .25, .52)
  },
  hit(s, at, to, size) {
    // the last step of its line, which no picture saw
    line(s, at, at.clone().addScaledVector(to, -5), .52, GOLD, .26, .52)
    s.add({ shape: 'spark', at, life: .1, size: 2 + size * 2, grow: 'pop', colours: ['#fff0b8', GOLD], shine: 1 })
    // it goes right through
    spike(s, at, to, 5, .7, GOLD, .15, .6)
    for (const d of [1, -1]) spike(s, at, swung(to, 1.7 * d), 2.6, .55, GOLD, .13, .6)
    s.burst(3, () => ({ shape: 'shard', at, v: about(to, .5).multiplyScalar(rnd(10, 20)), life: rnd(.4, .7), size: rnd(.45, .7), colours: ['#4a4440'], fall: 38, spin: 3, ground: 'bounce' }))
  },
  blast: (s, at, r) => explode(s, at, r, fireOf(GOLD)),
}

// ---- autocannon: fat red-hot shells, two thumps that take turns, brass, a small burst at each hit

const RED = '#ff3b1c'
let thumps = 0
const autocannon: Look = {
  colour: RED,
  flash(s, at, to, size) {
    const k = Math.max(.6, size), mid = at.clone().addScaledVector(to, .9 * k)
    if (thumps++ % 2 === 0) {
      // a round thump: a lumpy ball of fire
      s.burst(3, i => { const a = i / 3 * TAU, out = across(to).multiplyScalar(Math.cos(a)).addScaledVector(to, Math.sin(a)); return { shape: 'puff', at: mid.clone().addScaledVector(out, .75 * k), v: out.multiplyScalar(4), life: .1, size: 2.5 * k, colours: ['#ff9a1e', '#ff5a1e'], shine: .85 } })
      // points around it: it bangs
      for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU; spike(s, mid, across(to).multiplyScalar(Math.cos(a)).addScaledVector(to, Math.sin(a)), 3.3 * k, 1.1 * k, '#ffb01e', .08) }
      s.add({ shape: 'puff', at: mid.clone().setY(mid.y + 1), life: .09, size: 3 * k, grow: 'pop', colours: ['#fff2a0', '#ffd02e'], shine: 1 })
    } else {
      // a long red one with two barbs, swept back
      s.add({ shape: 'star', at, v: to.clone().multiplyScalar(5), life: .1, size: 4.8 * k, grow: 'pop', colours: ['#ff8a1e', RED], shine: 1, along: true })
      spike(s, at, to, 6.5 * k, 1.5 * k, '#ff7a1e', .09)
      for (const d of [1, -1]) spike(s, at, swung(to, 2.35 * d), 3.8 * k, 1.3 * k, RED, .09)
    }
    eject(s, at, to, 3 * size, .78 * k, '#f0b428')
    if (thumps % 3 === 0) s.add({ shape: 'puff', at: mid, v: about(to, .5).multiplyScalar(7), life: rnd(.35, .55), size: 2 * k, grow: 'puff', colours: SMOKE, shine: -1, drag: 4, fall: -3 })
  },
  shot(s, q) {
    const size = 1 + q.size * .75, to = heading(q)
    if (!to) return
    s.strip(q.at.clone().addScaledVector(to, -Math.min(3.2, q.age * 90)), q.at.clone().addScaledVector(to, -size * .7), [0, size * .72], '#ffb01e', .45)
    s.solid('shell', q.at, size, RED, { shine: .55, to, long: .9 })
  },
  hit(s, at, to, size) {
    const back = to.clone().negate()
    const mid = at.clone().addScaledVector(back, .8)
    s.add({ shape: 'puff', at: mid, life: .11, size: 2.6 + size * 1.5, grow: 'pop', colours: ['#fff2b0', '#ffc02e'], shine: 1 })
    for (let i = 0; i < 4; i++) spike(s, mid, dome(.5).addScaledVector(back, .5).normalize(), rnd(2.4, 3.8), .75, i % 2 ? RED : '#ffb01e', rnd(.1, .16), .4)
    s.burst(3, () => ({ shape: 'puff', wait: .05, at: mid, v: about(back, 1.6).multiplyScalar(rnd(13, 20)), life: rnd(.25, .4), size: rnd(.9, 1.4) + size, grow: 'puff', colours: ['#ffc02e', '#ff8a1e', '#ff5a1e', '#4c4648'], shine: .8, drag: 5, fall: -5 }))
  },
  blast: (s, at, r) => explode(s, at, r, ['#fff6d8', '#ffd34d', '#ff8a1e', RED]),
}

// ---- cannon: fire ahead and out of both sides of the brake, dust under the barrel, a heavy shell with rings behind it

/** How many rings each shell has left behind. */
const rung = new WeakMap<Vector3, number>()
const DUST = ['#c9b79a', '#bcab90', '#cabca4'] as const
const cannon: Look = {
  colour: '#ffab1e',
  flash(s, at, to, size) {
    const k = size, side = across(to), tongue = ['#ffcf2e', '#ff9a1e', '#f2641e'] as const
    s.add({ shape: 'star', at: at.clone().addScaledVector(to, .5 * k), v: to.clone().multiplyScalar(6), life: .17, size: 5.6 * k, grow: 'pop', colours: tongue, shine: 1, along: true })
    spike(s, at, to, 11 * k, 2 * k, '#ff9a1e', .11)
    // the brake: two jets to the sides, leant back
    for (const d of [1, -1]) {
      const out = side.clone().multiplyScalar(d).addScaledVector(to, -.34).normalize(), from = at.clone().addScaledVector(out, 1.7 * k)
      s.add({ shape: 'star', at: from, v: out.clone().multiplyScalar(9), life: .17, size: 4.4 * k, grow: 'pop', colours: tongue, shine: 1, along: true })
      spike(s, at, out, 11.5 * k, 1.7 * k, '#ff9a1e', .12)
      // each jet leaves a lick of fire and then soft smoke: smoke with a line around it reads as stones
      const drift = out.clone().multiplyScalar(11)
      s.burst(2, i => ({ shape: 'puff', wait: .07, at: from.clone().addScaledVector(out, (.5 + i * 1.4) * k), v: drift, life: .24 - i * .03, size: (3 - i * .8) * k, grow: 'puff', colours: ['#ffd34d', '#ff9a2a', '#e8481e'], shine: .85, drag: 4.5 }))
      s.burst(3, i => ({ shape: 'puff', wait: .17, at: from.clone().addScaledVector(out, (1 + i * 1.4) * k).addScaledVector(to, (i % 2 ? .6 : -.4) * k), v: drift, life: rnd(.45, .65), size: (2.5 - i * .25) * k, grow: 'puff', colours: ['#b8b0a8', '#c8c1b9', '#d8d2ca'], shine: -1, drag: 4.5, fall: -4 }))
    }
    s.add({ shape: 'ball', at: at.clone().addScaledVector(to, .6), life: .08, size: 3 * k, grow: 'pop', colours: ['#fff2b0'], shine: 1 })
    s.burst(3, i => ({ shape: 'puff', wait: .1, at: at.clone().addScaledVector(to, [.4, 2, 1][i]!).addScaledVector(side, (i - 1) * .9), v: about(to, .2).multiplyScalar(rnd(4, 7)), life: rnd(.45, .7), size: rnd(1.6, 2.2) * k, grow: 'puff', colours: ['#b8b0a8', '#c8c1b9', '#d8d2ca'], shine: -1, drag: 4.5, fall: -5 }))
    // dust thrown up all around, under the muzzle
    const under = V(at.x, .5, at.z)
    const n = Math.round(18 * k)
    s.burst(n, i => { const a = i / n * TAU + rnd(-.1, .1), out = V(Math.cos(a), 0, Math.sin(a)); return { shape: 'puff', at: under.clone().addScaledVector(out, 2.4 * k), v: out.multiplyScalar((i % 2 ? rnd(16, 18) : rnd(12, 14)) * k).setY(rnd(.2, .8)), life: rnd(.45, .65), size: (i % 2 ? rnd(2.3, 2.8) : rnd(2.9, 3.4)) * k, grow: 'puff', colours: DUST, drag: 5, shine: -1 } })
  },
  shot(s, q) {
    const size = 1.1 + q.size * .9, to = heading(q), from = seen.get(q.at)!
    // the shock on the ground
    if (q.age < .22 && !q.lob) s.mark('ring', from.x, from.z, 2.5 + 7 * Math.sqrt(q.age / .22), '#a8937a', .9, 0, .2 * (1 - q.age / .24))
    if (!to) return
    s.strip(q.at.clone().addScaledVector(to, -Math.min(6, q.age * 100)), q.at.clone().addScaledVector(to, -size * .6), [0, size * .95], '#ff7a14', .45)
    s.solid('shell', q.at, size, '#ffb62e', { shine: .45, to })
  },
  trail(s, q) {
    // a ring of smoke at every few lengths of its way
    const to = heading(q), from = seen.get(q.at)!
    if (!to || q.lob) return
    const gone = from.distanceTo(q.at)
    // more than one, if it flew far since the last picture
    let n = rung.get(q.at) ?? 0
    for (; n < 3 && gone >= 8 + n * 5.5; n++) hoop(s, q.at.clone().addScaledVector(to, 8 + n * 5.5 - gone), to, 1.75 - n * .15, .78 - n * .06, ['#ece7df', '#c9c1b8'])
    rung.set(q.at, n)
  },
  hit(s, at, to, size) {
    const back = to.clone().negate(), k = .5 + size * .65
    s.add({ shape: 'puff', at: at.clone().addScaledVector(back, 1), life: .13, size: 5 * k, grow: 'pop', colours: ['#fff2b0', '#ffc22e'], shine: 1 })
    const turn = rnd(0, TAU)
    for (let i = 0; i < 5; i++) {
      const a = turn + i / 5 * TAU, out = across(to).multiplyScalar(Math.cos(a)).addScaledVector(to, Math.sin(a))
      spike(s, at.clone().addScaledVector(back, 1), out.setY(.15).normalize(), (i % 2 ? rnd(4, 5) : rnd(5.5, 7)) * k, 1.6 * k, '#ffab1e', rnd(.12, .17))
    }
    // splinters of armour
    s.burst(4, i => ({ shape: i % 2 ? 'shard' : 'chunk', at, v: dome(1).multiplyScalar(rnd(12, 24)).addScaledVector(back, rnd(2, 8)), life: rnd(.6, 1.1), size: rnd(.6, 1) * k, colours: ['#4a4440'], fall: 40, spin: rnd(1, 3), ground: 'bounce' }))
    // a lick of fire that climbs, and the smoke after it
    const foot = at.clone().addScaledVector(back, 1.2)
    s.burst(2, i => ({ shape: 'puff', wait: .03, at: foot.clone().add(V((i - .5) * 1.4 * k, .3, rnd(-.6, .6))), v: V((i - .5) * 2, rnd(3, 5), 0), life: rnd(.35, .5), size: rnd(2.6, 3.2) * k, grow: 'puff', colours: ['#ffd34d', '#ff9a2a', '#e8481e', '#5a4038'], shine: .9, drag: 3, fall: -5 }))
    s.burst(3, i => ({ shape: 'flake', wait: .03 + i * .05, at: foot.clone().add(V((i - 1) * 1.1 * k, 1.2, rnd(-.5, .5))), v: V((i - 1) * 2.4, rnd(10, 14), rnd(-1, 2)), life: rnd(.32, .46), size: rnd(3.2, 4.2) * k, along: true, grow: 'puff', colours: ['#ffd34d', '#ff9a2a', '#ff7a1e', '#e8481e'], shine: .9, drag: 3.5, fall: -8 }))
    smoke(s, at.clone().setY(at.y + .8), 4.4 * k, 4, .2)
  },
  blast(s, at, r) {
    explode(s, at, r, FIRE)
    for (let i = 0; i < 5; i++) spike(s, at.clone().setY(at.y + 1), dome(.7), r * rnd(.7, 1), r * .16, '#ff9a1e', .12)
  },
}

// ---- flak: a stubby yellow shell, and black bursts with yellow points, high up, one after the other

const FLAK = '#ffd21e'
const SOOT = ['#332d35', '#4a434b', '#6d666c', '#8e878c'] as const
/** One black burst: a flash, points of yellow all around, and a ball of dark smoke. */
function puffball(s: Sparks, at: Vector3, k: number, wait: number): void {
  s.add({ shape: 'puff', at, wait, life: .1, size: 3.4 * k, grow: 'pop', colours: ['#fff29a', FLAK], shine: 1 })
  const turn = rnd(0, TAU), points = k < .6 ? 4 : 6
  for (let i = 0; i < points; i++) {
    const a = turn + i / points * TAU, d = V(Math.cos(a), i % 2 ? rnd(.1, .6) : rnd(-.45, .1), Math.sin(a)).normalize()
    line(s, at.clone().addScaledVector(d, 1.2 * k), at.clone().addScaledVector(d, rnd(3.6, 4.8) * k), .95 * k, FLAK, rnd(.14, .2), .34, wait)
  }
  s.burst(k < .6 ? 3 : 5, i => { const d = dome(rnd(-.2, .9)); return { shape: 'puff', wait: wait + .05, at: at.clone().addScaledVector(d, i ? 1.25 * k : 0), v: d.multiplyScalar(rnd(2, 4.5)), life: rnd(.7, 1.15), size: (i ? rnd(1.9, 2.6) : 3.1) * k, grow: 'puff', colours: SOOT, shine: -1, drag: 2.5, fall: -.8 } })
}
const flak: Look = {
  colour: FLAK,
  flash(s, at, to, size) {
    const k = Math.max(.6, size)
    s.add({ shape: 'spark', at: at.clone().addScaledVector(to, .5), life: .09, size: 3.8 * k, grow: 'pop', colours: ['#fff6b0', FLAK], shine: 1 })
    spike(s, at, to, 3.6 * k, 2 * k, FLAK, .09)
    s.burst(Math.round(3 * k), () => ({ shape: 'puff', wait: .1, at: at.clone().addScaledVector(to, rnd(.3, 1.6)), v: about(to, .7).multiplyScalar(rnd(7, 13)), life: rnd(.3, .45), size: rnd(1.4, 2.1) * k, grow: 'puff', colours: ['#8c8480', '#a49c96', '#c0b9b1'], shine: -1, drag: 4.5, fall: -4 }))
  },
  shot(s, q) {
    const to = heading(q)
    if (!to) return
    // the arc of the engine ends on the ground: drawn higher and higher, it arrives where the bursts are
    const at = q.at.clone()
    if (q.lob) at.y += 6 * Math.min(1, q.age / .42)
    s.strip(at.clone().addScaledVector(to, -Math.min(2.8, q.age * 70)), at.clone().addScaledVector(to, -.8), [0, .8], FLAK, .4)
    s.solid('shell', at, 1 + q.size * .7, FLAK, { shine: .4, to, long: .72 })
  },
  hit: (s, at, _to, size) => puffball(s, at, .34 + size * .35, 0),
  blast(s, at, r) {
    const k = Math.max(.55, Math.min(1.15, r / 9)), turn = rnd(0, TAU)
    ;([[0, 0, 6.2, 1.1], [.55, .09, 8.6, .9], [.6, .18, 4.2, .85]] as const).forEach(([far, wait, high, big], i) => {
      const a = turn + i * 2.4
      puffball(s, V(at.x + Math.cos(a) * r * far, high * k + .6, at.z + Math.sin(a) * r * far), k * big, wait)
    })
    // splinters rain to the edge of what it hurts
    s.burst(6, i => { const a = turn + i / 6 * TAU; return { shape: 'spark', at: V(at.x, 5 * k, at.z), v: V(Math.cos(a) * r * 3.6, rnd(-2, 8), Math.sin(a) * r * 3.6), life: .42, size: .5, colours: [FLAK], shine: 1.1, streak: .05, drag: 3, fall: 45, ground: 'gone' } })
  },
}

export const powders: Partial<Record<string, Look>> = {
  'small-arms': smallArms, 'machine-gun': machineGun, shotgun, sniper, autocannon, cannon, flak,
}
