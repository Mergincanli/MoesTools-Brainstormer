// The test range in 3D. range.ts plays (who is where, who shoots what); this draws it, in the ink of the stage.
import { MathUtils, PerspectiveCamera, Plane, Quaternion, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { scaleOf } from '../drawing/draw.ts'
import type { DrawnUnit, Effect, Flavour, Foe, Pos, RangeScene, RangeView, Shot } from '../drawing/types.ts'
import { MARKS } from '../kit/blaze.js'
import { shared, type Ink } from '../kit/ink.js'
import { Actor, STEP, type Doing } from './actor.ts'
import { Ground } from './place.ts'
import { explode, SMOKE, type Flying } from './blast.ts'
import { lookOf } from './shots.ts'
import { Sparks } from './sparks.ts'

const INK = '#120d0c', FOV = 24
/** How steep the camera looks down: when you drive, and when the unit drives itself. */
const STEEP = 1, LOW = .78
/** The most marks that stay on the ground, and how long they do. */
const TRACES = 420, FADE = 16
const PAPER = { main: '#fbfaf4', frame: '#e6e3d8', trim: '#ffffff', panel: '#d9d5c8', metal: '#e9e6dc', rubber: '#c9c5b8', glow: '#ffffff', accent: '#ffffff', ink: '#4a463d', glass: '#ffffff' }
const SHADE = { main: '#3a3448', frame: '#2a2536', trim: '#5b5270', panel: '#2f2a3d', metal: '#4a435a', rubber: '#221e2c', glow: '#b9a2ff', accent: '#6a6082', ink: '#0c0a12', glass: '#8f7fd0' }
const TAU = Math.PI * 2
const rnd = (a: number, b: number): number => a + Math.random() * (b - a)
const at3 = (p: Pos, y: number): Vector3 => new Vector3(p.x / STEP, y, p.y / STEP)

interface Trace3 { kind: keyof typeof MARKS; x: number; z: number; size: readonly [number, number]; colour: string; strength: number; turn: number; more: number; born: number; lasts: number }
/** What is known of a shot since it left. */
interface Track { from: Vector3; side: Vector3; end: number; at: Vector3; to: Vector3; seed: number; born: number; gone: number; far: number }

export class Field implements RangeView {
  private readonly ink: Ink
  private readonly scene = new Scene()
  private readonly cam = new PerspectiveCamera(FOV, 1, 20, 400)
  private readonly sparks = new Sparks()
  private readonly ray = new Raycaster()
  private readonly floor = new Plane(new Vector3(0, 1, 0), -1.8)
  private ground: Ground | null = null
  private side: Flavour | null = null
  private u: DrawnUnit | null = null
  private me: Actor | null = null
  /** Another half, a shadow or copies of paper: what some rule-breakers put beside the unit. */
  private twins: Actor[] = []
  private pets: Actor[] = []
  private foes: (Actor | null)[] = []
  private readonly tracks = new WeakMap<Shot, Track>()
  private readonly seen = new WeakSet<Effect>()
  private readonly starts = new WeakMap<Effect, number>()
  private traces: Trace3[] = []
  private s: RangeScene | null = null
  private last = 0
  private w = 2
  private h = 2
  private left = 0
  /** Points of the picture for one CSS pixel. It goes down on a slow computer. */
  private fine = 1
  private most = 1
  private slow = 16
  private frames = 0
  private clock = 0
  private steep = LOW
  private dist = 120
  private readonly mid = new Vector3()
  /** Half of what the picture shows of the ground, in units of length. */
  private reach = 50
  /** How close the picture is: 2 is twice as close. */
  closer = 1
  private barrel = 0
  /** A target was built for this picture: the next one waits for the next picture. */
  private made = false

  constructor(ink: Ink) { this.ink = ink; this.scene.add(this.sparks.group) }

  // ---- what the range asks

  set(u: DrawnUnit, size: Pos, walls: readonly (readonly [number, number, number, number])[]): void {
    const side: Flavour = u.side === 'dummy' ? u.shape ?? 'soviet' : u.side
    if (side !== this.side) {
      this.ground?.dispose()
      this.ground = new Ground(side, size, walls)
      this.scene.add(this.ground.group)
      this.side = side
      for (const f of this.foes) f?.dispose()
      this.foes = []
    }
    for (const a of [this.me, ...this.twins]) a?.dispose()
    this.u = u
    this.me = new Actor(u, this.scene)
    this.me.apart = 1.3
    this.twins = []
    this.traces = []
    this.sparks.clear()
    this.last = 0
  }
  size(w: number, h: number, left: number): void {
    if (!w || !h) return
    Object.assign(this, { w, h, left })
    this.most = Math.min(Math.max(1, Math.min(devicePixelRatio || 1, 2)), Math.sqrt(3.4e6 / (w * h)))
    this.fine = Math.min(this.fine > 1 || !this.frames ? 9 : this.fine, this.most)
    this.fit()
  }
  private fit(): void { this.ink.size(this.w * this.fine, this.h * this.fine); Object.assign(this.ink.canvas.style, { width: `${this.w}px`, height: `${this.h}px` }) }
  under(x: number, y: number): Pos {
    // what flies is high above the place it is over: aim at it, not at the ground behind it
    for (const f of this.s?.foes ?? []) {
      if (!f.air || f.gone) continue
      const p = this.over(f, 76), r = Math.max(26, f.r * (this.s?.zoom ?? 1) * 1.25)
      if (Math.hypot(p.x - x, p.y - y) < r) return { x: f.x, y: f.y }
    }
    this.ray.setFromCamera(new Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam)
    const p = this.ray.ray.intersectPlane(this.floor, new Vector3())
    return p ? { x: p.x * STEP, y: p.z * STEP } : { x: 0, y: 0 }
  }
  over(p: Pos, high: number): Pos { const v = at3(p, high / STEP).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h } }

  draw(s: RangeScene): void {
    const dt = Math.max(0, Math.min(.05, s.t - this.last)), { ground, me } = this
    if (!ground || !me) return
    if (!this.last || dt > 0 && s.t - this.last > .5) this.first(s)
    this.s = s
    this.last = s.t
    if (!s.blind) this.pace()
    this.look(s, dt)
    const sees = this.sees
    // ---- who is there
    const speed = Math.hypot(s.me.vx, s.me.vy), hidden = s.me.hide > 0
    const mine: Doing = { ...s.me, stuck: false, aims: Object.fromEntries(s.me.guns.map(g => [g.p.at, g.show])) }
    me.step(mine, dt, s.t)
    this.mouths(s)
    me.tint(hidden ? ground.place.land.light : '#ff5a1e', hidden ? .72 : (s.me.heat ?? 0) * .35)
    this.walk(me, dt, speed, true)
    this.sidekicks(s, dt)
    this.made = false
    s.foes.forEach((f, i) => this.foe(f, i, dt, s.t, sees))
    ground.draw(s.props, sees)
    // ---- what flies, burns and lies there
    for (const e of s.fx) this.effect(e, s)
    for (const q of s.shots) this.shot(q, s, dt)
    this.lies(s, dt)
    this.around(s, dt)
    this.sparks.step(dt)
    this.sparks.draw()
    // ---- the picture
    if (s.blind) return
    shared.time.value = s.t
    const px = this.h / (2 * Math.tan(MathUtils.degToRad(FOV / 2)) * this.dist)
    this.ink.draw(this.scene, this.cam, { line: Math.max(1.1, Math.min(3, px * .078)) * this.fine, ink: INK })
  }
  private first(s: RangeScene): void {
    this.me?.place({ ...s.me }, 1.3)
    s.foes.forEach((f, i) => this.foes[i]?.place({ x: f.x, y: f.y, a: f.a, aim: f.a, vx: 0, vy: 0 }))
    this.mid.copy(at3(s.me, 1.5))
    this.steep = s.auto ? LOW : STEEP
  }
  dispose(): void {
    for (const a of [this.me, ...this.twins, ...this.pets, ...this.foes]) a?.dispose()
    this.ground?.dispose()
    this.sparks.dispose()
  }

  // ---- the camera

  /** On a slow computer the picture gets coarser, step by step. */
  private pace(): void {
    const n = performance.now(), ms = n - this.clock
    this.clock = n
    if (ms > 400 || ++this.frames < 8) return
    this.slow += (ms - this.slow) * .08
    if (this.frames % 24) return
    if (this.slow > 23 && this.fine > .62) { this.fine = this.most = Math.max(.6, this.fine * (this.slow > 40 ? .72 : .86)); this.fit() }
  }
  private look(s: RangeScene, dt: number): void {
    const { cam, w, h, left } = this, half = Math.tan(MathUtils.degToRad(FOV / 2)), k = 1 - Math.exp(-3.2 * dt)
    this.steep += ((s.auto ? LOW : STEEP) - this.steep) * k
    // closer when there is nothing to aim at
    const small = Math.max(1, Math.min(1.3, 5.2 / (this.me?.long ?? 9))), want = h / (2 * half * STEP * s.zoom * small * this.closer * (s.auto ? 1.16 : .94))
    this.dist = this.frames < 2 ? want : this.dist + (want - this.dist) * k
    const high = this.me?.high ?? 0
    this.mid.set(s.cam.x / STEP, 1.6 + high * .6, s.cam.y / STEP)
    cam.aspect = w / h
    cam.near = Math.max(6, this.dist - 70)
    cam.far = this.dist + 190
    cam.position.set(this.mid.x, this.mid.y + Math.sin(this.steep) * this.dist, this.mid.z + Math.cos(this.steep) * this.dist)
    cam.lookAt(this.mid)
    cam.setViewOffset(w, h, -left / 2, 0, w, h)
    cam.updateMatrixWorld()
    const wide = half * this.dist * w / h, deep = half * this.dist / Math.sin(this.steep)
    this.reach = Math.max(wide, deep) + 8
    // the sun moves in whole points of its picture: then the edges of the shadows stand still
    const { ink } = this, point = this.reach * 2 / 1536, sun = shared.sun.value, right = new Vector3(0, 1, 0).cross(sun).normalize(), up = sun.clone().cross(right)
    ink.reach = this.reach
    ink.around.set(this.mid.x, 0, this.mid.z)
    const a = ink.around.dot(right), b = ink.around.dot(up)
    ink.around.addScaledVector(right, Math.round(a / point) * point - a).addScaledVector(up, Math.round(b / point) * point - b)
  }
  private readonly sees = (p: Vector3, r: number): boolean => {
    const wide = Math.tan(MathUtils.degToRad(FOV / 2)) * this.dist * this.w / this.h
    // farther away the picture shows more, and what is high shows although it stands below the edge
    return Math.abs(p.x - this.mid.x) < wide * (1.12 + Math.max(0, this.mid.z - p.z) / this.dist) + r + this.left * .03 && p.z - this.mid.z < this.reach * .8 + r && this.mid.z - p.z < this.reach * 1.25 + r
  }

  // ---- the units

  /** Where the barrels of your unit end: the range lets the shots leave there. */
  private mouths(s: RangeScene): void {
    const c = Math.cos(s.me.aim), n = Math.sin(s.me.aim), out: NonNullable<typeof s.me.mouths> = {}
    for (const gun of ['main', 'second'] as const) {
      const all = this.me!.mouths(gun)
      if (!all.length) continue
      const x = all.reduce((q, p) => q + p.x, 0) / all.length * STEP - s.me.x, y = all.reduce((q, p) => q + p.z, 0) / all.length * STEP - s.me.y
      out[gun] = { x: x * c + y * n, y: y * c - x * n }
    }
    s.me.mouths = out
  }
  /** The barrel nearest to a place where a shot leaves, one after the other for guns with more. gun: whose it is. */
  private mouthAt(x: number, y: number): { at: Vector3; gun: string } | null {
    const me = this.me
    if (!me) return null
    let best: Vector3[] = [], whose = '', far = 5
    for (const gun of ['main', 'second', ...me.rig.parts.keys()]) {
      const all = gun === 'main' || gun === 'second' ? me.mouths(gun) : me.others(gun)
      if (!all.length) continue
      const mx = all.reduce((q, p) => q + p.x, 0) / all.length, mz = all.reduce((q, p) => q + p.z, 0) / all.length
      const d = Math.min(Math.hypot(mx - x / STEP, mz - y / STEP), ...all.map(p => Math.hypot(p.x - x / STEP, p.z - y / STEP)))
      if (d < far) { far = d; best = all; whose = gun }
    }
    return best.length ? { at: best[this.barrel % best.length]!, gun: whose } : null
  }
  /** Dust, tracks and footprints of what goes over the ground. */
  private walk(a: Actor, dt: number, speed: number, mine: boolean): void {
    if (!dt || a.broken) return
    const { place } = this.ground!, p = a.root.position, q = a.root.quaternion, v = speed / STEP
    if (a.flies) {
      if (a.u.base === 'rotor' && a.high && Math.random() < dt * 9) { const d = rnd(0, TAU); this.dust(new Vector3(p.x + Math.cos(d) * a.wide * .6, .2, p.z + Math.sin(d) * a.wide * .6), .6, new Vector3(Math.cos(d) * 9, .3, Math.sin(d) * 9)) }
      return
    }
    const gap = a.legs ? 2.1 : a.u.base === 'tracks' ? 1.15 : 1.5
    if (a.u.base === 'hover') { if (v > 2 && Math.random() < dt * v * 1.6) { const d = rnd(0, TAU); this.dust(new Vector3(p.x + Math.cos(d) * a.wide, .3, p.z + Math.sin(d) * a.long * .8), .9, new Vector3(Math.cos(d) * 6, 1, Math.sin(d) * 6)) } return }
    if (a.gone < gap) return
    a.gone %= gap
    a.steps++
    const turn = a.root.rotation.y, side = (x: number, z: number): Vector3 => new Vector3(x, 0, z).applyQuaternion(q).add(p)
    if (a.legs) {
      const m = side(a.wide * .34 * (a.steps % 2 ? 1 : -1), 0), big = a.u.cls === 'infantry' ? .34 : .75
      this.trace({ kind: 'print', x: m.x, z: m.z, size: [big * .7, big * 1.2], colour: place.track, strength: .55, turn, more: 0, lasts: 9 })
      if (big > .5) this.dust(m.setY(.2), .5)
      return
    }
    const w = a.wide * (a.u.base === 'wheels' ? .84 : .76), tread = a.u.base === 'wheels' ? .42 : .72
    for (const d of [1, -1]) {
      const m = side(w * d, -a.long * .55)
      this.trace({ kind: 'tread', x: m.x, z: m.z, size: [tread, gap * .62], colour: place.track, strength: .6, turn, more: 0, lasts: FADE })
      if (v > 5 && Math.random() < (mine ? .75 : .4)) this.dust(m.setY(.4), .5 + v * .035)
    }
  }
  private dust(at: Vector3, size: number, v?: Vector3): void {
    this.sparks.add({ shape: 'puff', at, v: v ?? new Vector3(rnd(-1.4, 1.4), rnd(.6, 2.2), rnd(-1.4, 1.4)), life: rnd(.4, .9), size: size * rnd(1.1, 2), grow: 'puff', colours: this.ground!.place.dust, drag: 2.4, fall: -1, shine: -1 })
  }
  private trace(t: Omit<Trace3, 'born'>): void { this.traces.push({ ...t, born: this.last }); if (this.traces.length > TRACES) this.traces.shift() }

  /** What a rule-breaker puts beside the unit, and the small drones. */
  private sidekicks(s: RangeScene, dt: number): void {
    const { u, me } = s, twist = this.u?.twist
    const need = twist === 'twin-line' ? 1 : twist === 'shadow-twin' ? Math.min(1, me.path.length) : twist === 'paper-army' ? me.parks.length : 0
    if (this.twins.length < need) this.twins.push(new Actor(u, this.scene, twist === 'paper-army' ? PAPER : twist === 'shadow-twin' ? SHADE : undefined))
    this.twins.forEach((a, i) => {
      a.root.visible = i < need
      if (i >= need) return
      if (twist === 'twin-line') {
        const far = 110 * scaleOf(u), x = me.x - Math.sin(me.a) * far, y = me.y + Math.cos(me.a) * far
        a.step({ ...me, x, y }, dt, s.t)
        const p = this.me!.middle().setY(2.2), q = a.middle().setY(2.2)
        this.sparks.strip(p, q, .5 + Math.sin(s.t * 21) * .12, '#ff7a2a', .5)
        if (dt && Math.random() < .5) this.sparks.add({ shape: 'puff', at: p.lerp(q, Math.random()), v: new Vector3(0, 3, 0), life: .4, size: rnd(.5, 1), grow: 'puff', colours: ['#ffd34d', '#ff9a2a', '#e8481e'], shine: .9 })
        return
      }
      const q = twist === 'paper-army' ? me.parks[i] : me.path[0]
      if (q) a.step({ x: q.x, y: q.y, a: q.a, aim: q.aim, vx: 0, vy: 0, stuck: twist === 'paper-army' }, dt, s.t)
    })
    const all = me.pets ?? []
    if (this.pets.length < all.length) this.pets.push(new Actor({ side: u.side, ...(u.shape ? { shape: u.shape } : {}), cls: 'drone', plan: 'micro-bot', base: 'rotor', size: 'tiny', main: 'mg', parts: [] }, this.scene))
    this.pets.forEach((a, i) => {
      const p = all[i]
      a.root.visible = p?.x !== undefined
      if (p?.x !== undefined && p.y !== undefined) { const d = s.t * 2 + p.i * 2.1 + 1.6; a.step({ x: p.x, y: p.y, a: d, aim: d, vx: 0, vy: 0 }, dt, s.t) }
    })
  }
  private foe(f: Foe, i: number, dt: number, t: number, sees: (p: Vector3, r: number) => boolean): void {
    let a = this.foes[i]
    if (a && a.u.plan !== f.u.plan) { a.dispose(); a = null }
    if (!a) {
      // one new one in a picture: building takes a moment
      if (this.made) return
      this.made = true
      a = this.foes[i] = new Actor({ ...f.u, ...(this.side ? { shape: this.side } : {}) }, this.scene, this.ground!.place.targets)
      a.place({ x: f.x, y: f.y, a: f.a, aim: f.a, vx: 0, vy: 0 })
      a.at = { x: f.x, y: f.y }
    }
    const was = a.at ?? f, back = a.broken && !f.gone
    if (back) { a.place({ x: f.x, y: f.y, a: f.a, aim: f.a, vx: 0, vy: 0 }, 1.6); a.at = { x: f.x, y: f.y } }
    const v = dt && !back ? { x: (f.x - was.x) / dt, y: (f.y - was.y) / dt } : { x: 0, y: 0 }
    if (f.gone && !a.broken) this.bang(a, f)
    a.at = { x: f.x, y: f.y }
    a.root.visible = a.broken || sees(at3(f, 0), a.long + 6)
    a.step({ x: f.x, y: f.y, a: f.a, aim: f.a + Math.sin(t * .6 + f.r) * .5, vx: v.x, vy: v.y, stuck: f.held > 0 }, dt, t)
    if (f.gone) { if (f.gone > 1.2 && dt && f.kind !== 'soldier' && Math.random() < dt * 9) this.smoke(at3(f, 1.4), 1.6); return }
    a.tint(f.held > 0 ? '#dff6ff' : f.flame ?? '#ff7a2a', f.held > 0 ? .6 : f.burn > 0 ? .18 : 0, f.hit > 0 ? .3 : 0)
    this.walk(a, dt, f.held > 0 ? 0 : Math.hypot(v.x, v.y), false)
  }
  /** A target falls to pieces. */
  private bang(a: Actor, f: Foe): void {
    const from = this.me ? this.me.middle() : new Vector3(), c = a.middle()
    a.smash(from, this.scene)
    if (f.kind === 'soldier') { this.sparks.burst(4, () => ({ shape: 'puff', at: at3(f, .6), v: new Vector3(rnd(-3, 3), rnd(1, 3), rnd(-3, 3)), life: rnd(.4, .7), size: rnd(.8, 1.3), grow: 'puff', colours: this.ground!.place.dust, shine: -1, drag: 3 })); return }
    explode(this.sparks, c, f.r / STEP * 1.5)
    if (!f.air) this.trace({ kind: 'scorch', x: c.x, z: c.z, size: [f.r / STEP * 1.2, f.r / STEP * 1.2], colour: '#2a2528', strength: .7, turn: 0, more: Math.random() * 40, lasts: 20 })
  }
  private smoke(at: Vector3, size: number): void { this.sparks.add({ shape: 'puff', at, v: new Vector3(rnd(-.6, .6), rnd(3, 5), rnd(-.6, .6)), life: rnd(.9, 1.6), size: size * rnd(.8, 1.3), grow: 'puff', colours: ['#5e5858', '#767070', '#948c88', '#b2aaa5'], shine: -1, drag: .6 }) }

  // ---- shots and what they do

  private effect(e: Effect, s: RangeScene): void {
    const { sparks } = this, q = e.life / e.full, x = e.x / STEP, z = e.y / STEP, first = !this.seen.has(e)
    this.seen.add(e)
    if (e.k === 'dot') {
      // on the flat range it goes up the picture: here it goes up
      // a charge that builds up at the barrel
      if (e.full < .05) return sparks.solid('orb', this.mouthAt(e.x, e.y)?.at ?? at3(e, 2.6), e.s / STEP * 1.3, e.c, { shine: 1, q: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), s.t * 9) })
      const y0 = this.starts.get(e) ?? (this.starts.set(e, e.y), e.y)
      sparks.solid('puff', new Vector3(x, 2.4 + Math.max(0, (y0 - e.y) / STEP), y0 / STEP), Math.max(.3, e.s / STEP * 2.6) * Math.min(1, q * 2), e.c, { shine: .7 })
    } else if (e.k === 'ring') sparks.mark('ring', x, z, e.r / STEP * (1 - q * .8), e.c, Math.min(1, q * 1.6), 0, .08 + .1 * q)
    else if (e.k === 'wave') lookOf(e.fam).wave?.(sparks, new Vector3(x, .1, z), e.r / STEP, 1 - q)
    else if (e.k === 'beam') {
      const a = this.mouthAt(e.x, e.y)?.at ?? at3(e, 2.6), t = e.to && this.foes[s.foes.indexOf(e.to)], b = t && !t.broken ? t.middle() : new Vector3(e.tx / STEP, 2.2, e.ty / STEP)
      const look = lookOf(e.fam ?? '')
      look.beam?.(sparks, a, b, e.wide / 5 * (e.full > .1 ? q : 1))
    } else if (e.k === 'swing') lookOf('blades').swing?.(sparks, new Vector3(x, 0, z), e.a, e.r / STEP, 1 - q)
    if (!first) return
    if (e.k === 'flash') {
      this.barrel++
      const m = this.mouthAt(e.x, e.y)?.at ?? at3(e, 2.6)
      lookOf(e.fam ?? '').flash(sparks, m, new Vector3(Math.cos(e.a), 0, Math.sin(e.a)), e.s / 15 * Math.min(1.3, .55 + .45 * scaleOf(s.u)))
    } else if (e.k === 'hit') lookOf(e.fam).hit(sparks, at3(e, e.high ? 8.6 : 2.3), new Vector3(Math.cos(e.a), 0, Math.sin(e.a)), e.s / STEP)
    else if (e.k === 'blast') {
      lookOf(e.fam).blast(sparks, new Vector3(x, .6, z), e.r / STEP)
      this.trace({ kind: 'scorch', x, z, size: [e.r / STEP * .62, e.r / STEP * .62], colour: '#2a2528', strength: .62, turn: 0, more: Math.random() * 40, lasts: 18 })
    } else if (e.k === 'smash') this.breaks(e, new Vector3(x, 1, z))
  }
  /** A crate, a barrel or a tree breaks. */
  private breaks(e: Effect & { k: 'smash' }, at: Vector3): void {
    const { built, grown } = this.ground!.place.paints, to = new Vector3(Math.cos(e.a), 0, Math.sin(e.a))
    if (e.what === 'tree') { this.sparks.burst(9, () => ({ shape: 'leaf', at: at.clone().add(new Vector3(rnd(-1.5, 1.5), rnd(2, 6), rnd(-1.5, 1.5))), v: to.clone().multiplyScalar(rnd(2, 6)).setY(rnd(1, 4)), life: rnd(.8, 1.5), size: rnd(.4, .8), colours: [grown.main!, grown.trim!], fall: 7, drag: 1.4, spin: 1.5 })); return }
    this.sparks.burst(e.what === 'crate' ? 9 : 5, i => ({ shape: i % 2 ? 'shard' : 'chunk', at, v: new Vector3(rnd(-7, 7), rnd(5, 12), rnd(-7, 7)).addScaledVector(to, rnd(2, 9)), life: rnd(.7, 1.3), size: rnd(.6, 1.3), colours: [i % 3 ? built.panel! : built.frame!], fall: 36, spin: rnd(1, 3), ground: 'bounce' }))
    this.sparks.burst(3, () => ({ shape: 'puff', at, v: new Vector3(rnd(-3, 3), rnd(1, 3), rnd(-3, 3)), life: rnd(.4, .7), size: rnd(1, 1.8), grow: 'puff', colours: SMOKE, drag: 3 }))
  }
  private shot(q: Shot, s: RangeScene, dt: number): void {
    if ((q.wait ?? 0) > 0 || (q.lob && q.k < 0)) return
    const { sparks } = this
    let k = this.tracks.get(q)
    if (!k) {
      const gun = this.mouthAt(q.x, q.y), m = gun?.at, at = at3(q, m?.y ?? 2.4), aim = q.lob ? { x: q.tx, y: q.ty } : s.spot
      const air = s.foes.findIndex(f => f.air && !f.gone && Math.hypot(f.x - aim.x, f.y - aim.y) < f.r * 2.2)
      k = { from: at.clone(), side: m ? m.clone().sub(at).setY(0) : new Vector3(), end: air >= 0 ? this.foes[air]?.high || 8 : 2.1, at: at.clone(), to: q.lob ? new Vector3(aim.x - q.x, 0, aim.y - q.y).normalize().setY(1).normalize() : new Vector3(Math.cos(q.a), 0, Math.sin(q.a)), seed: Math.random(), born: s.t, gone: 0, far: Math.max(8, Math.hypot(aim.x - q.x, aim.y - q.y) / STEP) }
      // A lob has flown for a moment already when it is first seen.
      if (k.side.length() > 4) k.side.set(0, 0, 0)
      k.at.add(k.side)
      this.tracks.set(q, k)
      if (gun && gun.gun !== 'main' && gun.gun !== 'second') {
        // the extra guns tell nothing of their shots: the first picture of one is its flash
        this.me?.bump(gun.gun)
        this.barrel++
        if (!(!q.lob && q.soft)) lookOf(q.fam).flash(sparks, gun.at, q.lob ? new Vector3(aim.x - q.x, 0, aim.y - q.y).normalize() : new Vector3(Math.cos(q.a), 0, Math.sin(q.a)), .5)
      }
    }
    const was = k.at.clone(), flown = Math.hypot(q.x / STEP - k.from.x, q.y / STEP - k.from.z), part = Math.min(1, flown / k.far)
    k.at.copy(at3(q, q.lob ? MathUtils.lerp(k.from.y, .6, q.k) + (q.up ?? 0) / STEP * 1.15 : MathUtils.lerp(k.from.y, k.end, part))).addScaledVector(k.side, 1 - part)
    if (dt && k.at.distanceToSquared(was) > 1e-4) k.to.lerp(was.subVectors(k.at, was).normalize(), .6).normalize()
    if (!q.lob && q.guided) k.to.set(Math.cos(q.a), k.to.y * .5, Math.sin(q.a)).normalize()
    const look = lookOf(q.fam), fly: Flying = { at: k.at, to: k.to, size: q.r / STEP, age: s.t - k.born, seed: k.seed, lob: Boolean(q.lob) }
    if (!q.lob && q.soft) return look.cloud?.(sparks, fly)
    look.shot(sparks, fly)
    if (dt) look.trail?.(sparks, fly, dt)
    if (q.lob) sparks.mark('aim', q.tx / STEP, q.ty / STEP, q.boom / STEP * .8, '#ff5a2a', .3 + .5 * q.k)
  }

  // ---- what lies on the ground, and what is around the unit

  private lies(s: RangeScene, dt: number): void {
    const { sparks } = this, { me, u } = s
    if (u.twist === 'leaves-a-road') me.path.forEach((p, i) => { const b = me.path[i + 1]; if (b) sparks.mark('slab', (p.x + b.x) / 2 / STEP, (p.y + b.y) / 2 / STEP, [3.6 * scaleOf(u), Math.hypot(b.x - p.x, b.y - p.y) / STEP * .56], this.ground!.place.land.deep, 1, Math.PI / 2 - Math.atan2(b.y - p.y, b.x - p.x)) })
    this.traces = this.traces.filter(p => s.t - p.born < p.lasts)
    for (const p of this.traces) { const k = 1 - (s.t - p.born) / p.lasts; sparks.mark(p.kind, p.x, p.z, p.size, p.colour, p.strength * Math.min(1, k * 2.5), p.turn, p.more) }
    for (const z of s.zones) {
      const x = z.x / STEP, y = z.y / STEP, r = z.r / STEP
      sparks.mark('pool', x, y, r, z.c, Math.min(.92, z.life * .8), 0, z.x % 17)
      if (z.burn && dt && Math.random() < dt * 26) { const d = rnd(0, TAU), k = Math.sqrt(Math.random()) * r * .75; sparks.add({ shape: 'puff', at: new Vector3(x + Math.cos(d) * k, .3, y + Math.sin(d) * k), v: new Vector3(0, rnd(3, 6), 0), life: rnd(.35, .7), size: rnd(.9, 1.7), grow: 'puff', colours: z.c === '#ff8a2a' ? ['#fff0b0', '#ffd34d', '#ff9a2a', '#e8481e'] : [z.c], shine: .95 }) }
    }
    me.wire.forEach((p, i) => { const b = me.wire[i + 1], a = at3(p, 1); sparks.solid('ball', a, .5, '#d9b27a'); sparks.strip(at3(p, 0), a, .22, '#4a4038', 0); if (b) sparks.strip(a, at3(b, 1), .13, '#8a7a64', 0, 241) })
    for (const m of s.mines) { sparks.solid('mine', at3(m, 0), 1.9 * Math.min(1, m.age * 4), '#5d6644'); if (Math.sin(s.t * 8 + m.x) > 0) sparks.solid('ball', at3(m, .85), .42, '#ff5a3c', { shine: 1 }) }
  }
  private around(s: RangeScene, dt: number): void {
    const { sparks } = this, { me, u } = s, a = this.me!, p = a.root.position, r = a.long
    if (u.twist === 'gravity-sink' || u.twist === 'magnet-hull') for (let i = 0; i < 3; i++) { const k = 1 - (s.t * .5 + i / 3) % 1; sparks.mark('ring', p.x, p.z, r * (.8 + k * 1.8), u.twist === 'magnet-hull' ? '#ff8a7a' : '#2b2440', (1 - k) * .8, 0, .06) }
    if (u.twist === 'heat-is-health' && dt && Math.random() < dt * 20 * (me.heat ?? 0)) this.smoke(a.middle().add(new Vector3(rnd(-2, 2), 1, rnd(-2, 2))), .8)
    if (u.twist === 'never-stops' && Math.hypot(me.vx, me.vy) > 20) for (const d of [-1, 0, 1]) { const b = new Vector3(d * a.wide * .8, 2.4, -r - 1.5 - s.t * 9 % 2).applyQuaternion(a.root.quaternion).add(p); sparks.strip(b, new Vector3(0, 0, -3.4).applyQuaternion(a.root.quaternion).add(b), [.22, 0], '#ffffff', 1) }
    if (u.twist === 'rolling-ball') this.cage(p, r * 1.25, me.roll / STEP, this.ground!.place.paints.built.trim!, .3)
    if (me.safe > 0) { const k = Math.min(1, me.safe * 3); this.cage(p, (r + 2.4) * k, s.t * .4, '#7fe6ff', .2); sparks.mark('ring', p.x, p.z, (r + 2.4) * k, '#7fe6ff', .9, 0, .07) }
  }
  /** A ball of struts around the unit. turned: how far it has rolled. */
  private cage(p: Vector3, r: number, turned: number, colour: string, wide: number): void {
    const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0).applyQuaternion(this.me!.root.quaternion), turned)
    for (const [a, b] of STRUTS) {
      const x = a.clone().applyQuaternion(q).multiplyScalar(r), y = b.clone().applyQuaternion(q).multiplyScalar(r)
      x.y = Math.max(-r * .25, x.y) + r * .25
      y.y = Math.max(-r * .25, y.y) + r * .25
      this.sparks.strip(x.add(p), y.add(p), wide, colour, .5, 242)
    }
  }
}

/** The edges of a ball of twenty triangles. */
const STRUTS: [Vector3, Vector3][] = (() => {
  const g = (1 + Math.sqrt(5)) / 2, c: Vector3[] = [], out: [Vector3, Vector3][] = []
  for (const a of [1, -1]) for (const b of [g, -g]) c.push(new Vector3(0, a, b), new Vector3(a, b, 0), new Vector3(b, 0, a))
  c.forEach((a, i) => c.forEach((b, j) => { if (j > i && a.distanceTo(b) < 2.01) out.push([a.clone().normalize(), b.clone().normalize()]) }))
  return out
})()
export { STEP }
