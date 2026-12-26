// A unit that lives on the test range: it leans into turns, rocks when it fires, plants its feet, turns its guns, and
// falls to pieces. The range says where it is and what it does; this works out how that looks.
import { Euler, Group, Quaternion, Vector3, type Object3D, type Scene } from 'three'
import { turnsWhole } from '../drawing/draw.ts'
import { build } from '../drawing/model.ts'
import type { Aim, DrawnUnit } from '../drawing/types.ts'
import type { UnitRig } from '../kit/unit.js'

/** How many steps of the range (its pixels) go in one unit of length. */
export const STEP = 8.6
const UP = new Vector3(0, 1, 0), Q = new Quaternion(), E = new Euler()
/** The same angle, between minus and plus half a turn. */
const ang = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
const turn = (a: number, to: number, most: number): number => a + Math.max(-most, Math.min(most, ang(to - a)))
const near = (a: number, b: number, k: number, dt: number): number => a + (b - a) * (1 - Math.exp(-k * dt))
/** Something on a spring: it goes past where it wants to be, once, and comes back. */
class Spring {
  at = 0
  v = 0
  step(to: number, dt: number, stiff = 130, soft = 13): number { this.v += ((to - this.at) * stiff - this.v * soft) * dt; this.at += this.v * dt; return this.at }
}

/** What the range says of a unit, in its own measures: places and speeds in steps, angles clockwise from the right. */
export interface Doing {
  x: number; y: number
  /** Where the body points, and the gun. */
  a: number; aim: number
  vx: number; vy: number
  steer?: number
  /** 1 right after a shot of the main and of the second gun, down to 0. */
  recoil?: number; recoil2?: number
  aims?: Partial<Record<string, Aim | undefined>>
  /** It cannot move or turn (frozen, or without power). */
  stuck?: boolean
}
/** One piece of a unit that came apart. */
interface Piece { g: Object3D; home: Object3D; at: Vector3; q: Quaternion; s: Vector3; big: Vector3; v: Vector3; axis: Vector3; spin: number }

/** Bases that walk, and those that fly and lean into their turns. */
const LEGS = new Set(['foot', 'legs-biped', 'legs-multi']), FLIES = new Set(['jet', 'rotor', 'airship', 'jetpack'])
/** The places whose guns turn by themselves. */
const TURNS = ['roof', 'rear'] as const
const rides = (g: Object3D, on: Object3D | undefined): boolean => { for (let x: Object3D | null = g; x && on; x = x.parent) if (x === on) return true; return false }

export class Actor {
  readonly rig: UnitRig
  readonly u: DrawnUnit
  /** Where it stands, turned to where it goes. */
  readonly root = new Group()
  private readonly tilt = new Group()
  readonly legs: boolean
  readonly flies: boolean
  readonly springs: boolean
  /** Half its length and half its width, and how high it is, in units of length. */
  readonly long: number
  readonly wide: number
  readonly tall: number
  /** Where its middle is above the ground: 0 for what stands on it. */
  readonly high: number
  private readonly whole: boolean
  /** How far its lowest point is above the ground. */
  private readonly under: number
  private heading = 0
  /** It walks backwards while it aims over its shoulder. */
  private back = false
  private go = 0
  private roll = 0
  private turned = 0
  private spin = 0
  private spinning = 0
  private was: Doing | null = null
  private speed = 0
  private readonly nose = new Spring()
  private readonly side = new Spring()
  private readonly rise = new Spring()
  private kick = 0
  private kick2 = 0
  private readonly kicks: Partial<Record<string, number>> = {}
  private pieces: Piece[] | null = null
  private down = 0
  /** How far apart it still is while it comes together. */
  apart = 0
  /** How far it has gone since the last footprint or track. */
  gone = 0

  /** Its steps so far, and where it was in the last picture (field.ts keeps them here). */
  steps = 0
  at: { x: number; y: number } | null = null

  constructor(u: DrawnUnit, scene: Scene | Group, paint?: string | Record<string, string>) {
    this.u = u
    const rig = this.rig = build(u, paint), b = rig.box()
    this.whole = turnsWhole(u)
    this.legs = LEGS.has(u.base) || (u.plan === 'beast' && u.base === 'foot')
    this.flies = FLIES.has(u.base) || u.cls === 'aircraft'
    this.springs = !this.legs && !this.flies && (u.base === 'tracks' || u.base === 'wheels')
    this.long = (b.max.z - b.min.z) / 2
    this.wide = (b.max.x - b.min.x) / 2
    this.tall = b.max.y
    this.under = Math.max(0, b.min.y)
    this.high = b.min.y > 1 ? (b.min.y + b.max.y) / 2 : 0
    rig.group.position.z = -(b.min.z + b.max.z) / 2
    // it leans around its middle, not around the ground under it
    rig.group.position.y -= this.high
    this.tilt.position.y = this.high
    this.tilt.add(rig.group)
    this.root.add(this.tilt)
    scene.add(this.root)
  }
  /** Puts it down somewhere, still. */
  place(d: Doing, apart = 0): void {
    this.mend()
    this.was = null
    this.go = this.speed = this.kick = this.kick2 = 0
    this.heading = this.legs && this.whole ? d.aim : d.a
    this.apart = apart
  }

  step(d: Doing, dt: number, t: number): void {
    if (this.pieces) return this.fall(dt)
    const was = this.was ?? { ...d }, speed = Math.hypot(d.vx, d.vy) / STEP, going = speed > 1.6
    // ---- where it points
    const old = this.heading
    if (!(this.legs && this.whole)) this.heading = d.a
    else if (!d.stuck) {
      if (going) {
        const way = Math.atan2(d.vy, d.vx), off = Math.abs(ang(d.aim - way))
        if (off > 2 || off < 1.5) this.back = off > 1.75
        this.heading = turn(old, this.back ? way + Math.PI : way, dt * 8)
      } else if (Math.abs(ang(d.aim - old)) > .75) this.heading = turn(old, d.aim, dt * 5)
    }
    const swing = ang(this.heading - old), rate = swing / Math.max(dt, .001)
    // ---- how far it went: feet, wheels and tracks go with the ground
    const shift = Math.abs(rate) > .5 && !going && this.legs, far = Math.hypot(d.x - was.x, d.y - was.y) / STEP
    const ahead = Math.cos(ang(Math.atan2(d.y - was.y, d.x - was.x) - this.heading)) < 0 ? -1 : 1
    const go = d.stuck ? 0 : going ? (this.legs ? Math.max(.5, Math.min(1, speed / 7)) : 1) : shift ? .55 : 0
    this.go = near(this.go, go, go > this.go ? 11 : 8, dt)
    if (this.go < .01) this.go = 0
    // a short step covers less ground, so there are more of them
    if (far < 12) this.roll += (ahead * far + (shift ? Math.abs(swing) * 1.6 : 0)) / (this.legs ? Math.max(.4, this.go) : 1)
    this.turned += swing
    this.gone += far + Math.abs(swing) * (this.springs ? 1.5 : 0)
    // ---- the kick of the guns
    const heavy = ['cannon', 'howitzer', 'railgun', 'bigarm'].includes(this.u.main ?? '')
    const shot = (d.recoil ?? 0) > (was.recoil ?? 0) + .01, shot2 = (d.recoil2 ?? 0) > (was.recoil2 ?? 0) + .01, aim = ang(d.aim - this.heading)
    this.kick = shot ? 1 : Math.max(0, this.kick - dt * (heavy ? 2.6 : 8))
    this.kick2 = shot2 ? 1 : Math.max(0, this.kick2 - dt * 8)
    for (const at in this.kicks) this.kicks[at] = Math.max(0, this.kicks[at]! - dt * 7)
    if (shot) { const k = (heavy ? 1 : .22) * (this.legs ? .6 : 1); this.nose.v -= Math.cos(aim) * k; this.side.v -= Math.sin(aim) * k }
    this.spinning = shot || shot2 ? 26 : near(this.spinning, 0, 2.2, dt)
    this.spin += this.spinning * dt
    // ---- how it leans
    const fast = (d.vx * Math.cos(this.heading) + d.vy * Math.sin(this.heading)) / STEP, pull = Math.max(-40, Math.min(40, (fast - this.speed) / Math.max(dt, .001)))
    this.speed = fast
    let nose = 0, side = 0, rise = 0
    if (this.flies) {
      // into the turn, nose down when it speeds up; what hovers leans the way it goes
      const across = (-d.vx * Math.sin(this.heading) + d.vy * Math.cos(this.heading)) / STEP
      if (this.u.base === 'rotor' || this.u.base === 'jetpack') { nose = Math.max(-.3, Math.min(.3, fast * .014)); side = Math.max(-.3, Math.min(.3, across * .014)) }
      else if (this.u.base === 'airship') { nose = -pull * .001; side = rate * .05 } else { nose = Math.abs(rate) * -.04; side = Math.max(-.7, Math.min(.7, rate * .32)) }
      rise = this.u.base === 'jet' ? 0 : Math.sin(t * 1.7 + this.long) * .12
    } else if (!this.legs) {
      nose = Math.max(-.055, Math.min(.055, -pull * .0022))
      side = Math.max(-.06, Math.min(.06, -rate * fast * .0026))
      // the ground is not quite even
      if (this.springs) rise = this.go * .035 * Math.sin(this.roll * 1.9) * Math.sin(this.roll * .77)
      else side *= 1.6
    }
    this.nose.step(nose, dt, this.flies ? 40 : 130, this.flies ? 9 : 11)
    this.side.step(side, dt, this.flies ? 40 : 130, this.flies ? 9 : 11)
    this.rise.step(rise, dt, 160, 16)
    if (this.apart) this.apart = Math.max(0, this.apart - dt * 2.4)
    this.was = { ...d }
    this.pose(d, aim, t)
  }
  private pose(d: Doing, aim: number, t: number): void {
    const { rig, root, tilt } = this, tip: [number, number, number] = [this.nose.at, this.side.at, this.rise.at]
    // while it comes together it hangs in the air, or its tracks would be under the ground
    const apart = this.apart * this.apart * 1.6
    root.position.set(d.x / STEP, apart * 3, d.y / STEP)
    root.rotation.y = Math.PI / 2 - this.heading
    if (!this.springs) {
      const k = this.legs ? .5 : 1
      tilt.quaternion.setFromEuler(E.set(tip[0] * k, 0, tip[1] * k))
      // it leans over one edge: it goes up as far as that edge would go into the ground
      tilt.position.y = this.high + tip[2] + (this.legs ? 0 : Math.max(0, this.wide * Math.abs(Math.sin(tip[1])) + this.long * Math.abs(Math.sin(tip[0])) + Math.max(0, -tip[2]) - this.under * .8))
    }
    const kick = this.kick * this.kick * (3 - 2 * this.kick)
    rig.pose({ t: d.stuck ? 0 : t, aim: -aim, roll: this.roll, turned: this.turned, steer: d.steer ?? 0, moving: this.go, kick, kick2: this.kick2, kicks: this.kicks, spin: this.spin, apart, ...(this.springs ? { tip } : {}) })
    for (const at of TURNS) {
      const to = d.aims?.[at]
      if (typeof to !== 'number') continue
      // the range counts these angles from the gun on a body that turns whole, else from the body
      const real = (this.whole ? ang(d.aim - this.heading) : 0) + to
      for (const g of rig.parts.get(at)?.groups ?? []) {
        const on = rides(g, rig.turret) ? aim : 0, start = at === 'rear' ? Math.PI : 0
        g.quaternion.setFromAxisAngle(UP, start + on - real).multiply(g.userData.q)
      }
    }
    root.updateMatrixWorld(true)
  }

  /** Where the barrels of a gun end, on the range. Empty: it has no such gun. */
  mouths(gun: 'main' | 'second'): Vector3[] {
    const g = this.rig[gun]
    return g?.mouth?.map(([x, y, z]) => g.group.localToWorld(new Vector3(x, y, z))) ?? []
  }
  /** The same for the extra gun at a place. */
  others(at: string): Vector3[] {
    return this.rig.parts.get(at)?.groups.flatMap(g => (g.userData.mouths as Vector3[] | undefined)?.map(m => g.localToWorld(m.clone())) ?? []) ?? []
  }
  /** An extra gun fired. */
  bump(at: string): void { this.kicks[at] = 1 }
  /** The middle of the unit, where a shot hits it. */
  middle(to = new Vector3()): Vector3 { return to.copy(this.root.position).setY(this.high || this.tall * .42) }

  /** Mixes a colour over all of it (0 to 1), and lights it up. */
  tint(colour: string, k: number, flash = 0): void {
    for (const p of this.rig.parts.values()) {
      const u = p.mat.uniforms
      if (u.tintC && k) u.tintC.value.set(colour)
      if (u.tint) u.tint.value = k / .6
      if (u.flash) u.flash.value = flash
    }
  }

  // ---- it falls to pieces, and comes back

  get broken(): boolean { return this.pieces !== null }
  /** Every part flies off by itself. from: where the blow came from. A soldier falls over in one piece. */
  smash(from: Vector3, scene: Scene | Group): void {
    if (this.pieces) return
    this.down = 0
    const all: Object3D[] = this.u.cls === 'infantry' ? [this.tilt] : [...this.rig.parts.values()].flatMap(p => p.groups), c = this.middle()
    this.pieces = all.map(g => {
      const home = g.parent!, at = g.position.clone(), q = g.quaternion.clone(), s = g.scale.clone()
      scene.attach(g)
      const box = g.getWorldPosition(new Vector3()), v = box.clone().sub(c).setY(0)
      if (v.lengthSq() > .01) v.normalize().multiplyScalar(3 + Math.random() * 5)
      v.addScaledVector(c.clone().sub(from).setY(0).normalize(), 4 + Math.random() * 5)
      v.y = 7 + Math.random() * 11
      const drive = g.userData.tag === 'drive' || g.children[0]?.userData.tag === 'drive'
      if (drive) v.multiplyScalar(.35)
      return { g, home, at, q, s, big: g.scale.clone(), v, axis: new Vector3(Math.random() - .5, (Math.random() - .5) * .4, Math.random() - .5).normalize(), spin: (drive ? .4 : 1) * (2 + Math.random() * 5) * (Math.random() < .5 ? -1 : 1) }
    })
  }
  private fall(dt: number): void {
    this.down += dt
    for (const p of this.pieces ?? []) {
      p.v.y -= 32 * dt
      p.g.position.addScaledVector(p.v, dt)
      p.g.quaternion.premultiply(Q.setFromAxisAngle(p.axis, p.spin * dt))
      const low = this.u.cls === 'infantry' ? .4 : .9
      if (p.g.position.y < low && p.v.y < 0) { p.g.position.y = low; p.v.set(p.v.x * .5, -p.v.y * .28, p.v.z * .5); p.spin *= .35 }
      if (this.down > 2.2) p.g.scale.copy(p.big).multiplyScalar(Math.max(.001, 1 - (this.down - 2.2) / .7))
      p.g.updateMatrixWorld(true)
    }
  }
  private mend(): void {
    for (const p of this.pieces ?? []) { p.home.add(p.g); p.g.position.copy(p.at); p.g.quaternion.copy(p.q); p.g.scale.copy(p.s) }
    this.pieces = null
    this.tint('#fff', 0)
  }
  dispose(): void { this.mend(); this.root.removeFromParent(); this.rig.dispose() }
}
