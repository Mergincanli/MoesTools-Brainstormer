// The stage: one unit in ink that you can turn, look at from above and pull apart. The same drawing surface makes every
// small picture of the app, so the browser needs only one. The drawings themselves are in kit/.
import { Group, MathUtils, Mesh, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, Sphere, Vector2, Vector3, type Object3D } from 'three'
import { aim, boxOf } from './drawing/aim.ts'
import { build } from './drawing/model.ts'
import type { DrawnUnit, Flavour } from './drawing/types.ts'
import { groundMat, Ink, shared } from './kit/ink.js'
import { Rig } from './kit/rig.js'
import { parts, weapons, type UnitRig } from './kit/unit.js'
import { Field } from './field/field.ts'
import { Sparks } from './field/sparks.ts'
import { Volley } from './field/volley.ts'
import { nameOf, type What } from './studio.ts'

export type View = 'front' | 'top' | 'apart'
/** The room that panels take over the stage, in pixels. */
export interface Pad { left: number; right: number; top: number; bottom: number }
interface Hands { onPart?: (tag: string) => void; onHover?: (tag: string | null) => void }
interface Named { tag: string; t: number }

const INK = '#120d0c'
const VIEWS: Record<View, { yaw: number; pitch: number }> = { front: { yaw: .1, pitch: .5 }, top: { yaw: -.75, pitch: 1.5 }, apart: { yaw: .1, pitch: .42 } }
const UP = new Vector3(0, 1, 0)
/** Most small pictures that are kept. */
const SHELF = 260

const calm = matchMedia('(prefers-reduced-motion: reduce)')
/** Nearer to b, by the time that has passed. It ends exactly there: then nothing has to be drawn any more. */
const ease = (a: number, b: number, k: number, dt: number): number => { const n = a + (b - a) * (1 - Math.exp(-k * dt)); return Math.abs(n - b) < .0015 ? b : n }

export class Stage {
  readonly canvas = document.createElement('canvas')
  hands: Hands = {}
  /** The place of the unit that a list is open for: the picture comes closer to it. */
  private close: string | null = null
  private lit: string | null = null
  private readonly ink = new Ink(this.canvas)
  private readonly scene = new Scene()
  private readonly table = new Group()
  private readonly floor = new Mesh(new PlaneGeometry(400, 400), groundMat(INK, .42))
  private readonly cam = new PerspectiveCamera(24, 1, 10, 400)
  private readonly sparks = new Sparks()
  private readonly volley = new Volley(this.sparks)
  private readonly ray = new Raycaster()
  private pad: Pad = { left: 0, right: 0, top: 0, bottom: 0 }
  private view: View = 'front'
  private now = { yaw: 0, pitch: .5, apart: 0, grid: 0, dist: 60, x: 0, y: 3, z: 0, kick: 0, kick2: 0, drop: 0 }
  private goal = { yaw: .1, pitch: .5, apart: 0, grid: 0 }
  private rig: UnitRig | null = null
  private centre = new Vector3(0, 3, 0)
  private size = 8
  /** The same as size, for a look from straight above. */
  private spread = 8
  private pop: Named | null = null
  private w = 2
  private h = 2
  private k = 1
  /** Pixels for one unit of length. */
  private px = 10
  private t = 0
  private last = performance.now()
  private busyUntil = 0
  private still = false
  private lent = false
  /** Another unit stands on it for a while (visit). */
  private guest = false
  private readonly watch = new ResizeObserver(() => this.fit())
  private readonly shelf = new Map<string, HTMLCanvasElement>()
  private readonly shelfCam = new PerspectiveCamera(20, 1, 1, 400)
  private readonly shelfFloor = new Mesh(new PlaneGeometry(120, 120), groundMat(INK, .4))

  constructor() {
    for (const f of [this.floor, this.shelfFloor]) { f.rotation.x = -Math.PI / 2; f.userData.noShadow = true }
    this.table.add(this.floor)
    this.scene.add(this.table, this.sparks.group)
    this.listen()
    this.loop = this.loop.bind(this)
    requestAnimationFrame(this.loop)
  }
  /** Puts the stage in a box of the page. It fills that box from then on. */
  attach(box: HTMLElement): () => void {
    box.append(this.canvas)
    this.watch.observe(box)
    this.fit()
    return () => { this.watch.unobserve(box); this.canvas.remove() }
  }
  private fit(): void {
    if (this.lent) return
    const r = this.canvas.parentElement?.getBoundingClientRect()
    if (!r || r.width < 4 || r.height < 4) return
    // Sharp on a good screen, but never more than about three million points.
    this.k = Math.min(Math.max(Math.min(devicePixelRatio || 1, 2), 1.5), Math.sqrt(3.2e6 / (r.width * r.height)))
    this.w = r.width
    this.h = r.height
    this.ink.size(this.w * this.k, this.h * this.k)
    Object.assign(this.canvas.style, { width: `${this.w}px`, height: `${this.h}px` })
    this.wake(300)
  }
  setPad(p: Pad): void { this.pad = p; this.wake(600) }
  private wake(ms: number): void { this.still = false; this.busyUntil = Math.max(this.busyUntil, performance.now() + ms) }

  // ---- what is on it

  /** Shows a unit. how: 'roll' (it falls together from its parts), 'swap' (only the part `tag` jumps in) or 'none'. */
  show(u: DrawnUnit, how: 'roll' | 'swap' | 'none' = 'roll', tag?: string): void {
    const old = this.rig, rig = this.rig = build(u)
    if (old) { this.table.remove(old.group); old.dispose() }
    // Measured before the table turns it.
    rig.group.updateMatrixWorld(true)
    const b = boxOf([rig.group]), s = b.getSize(new Vector3())
    this.centre.set(0, (b.min.y + b.max.y) / 2, 0)
    this.size = Math.max(3.6, Math.hypot(s.x, s.y, s.z) / 2)
    this.spread = Math.max(3, Math.hypot(s.x, s.y * .5, s.z) / 2)
    rig.group.position.z = -(b.min.z + b.max.z) / 2
    this.table.add(rig.group)
    this.pop = null
    this.volley.clear()
    if (!calm.matches) {
      if (how === 'roll') { this.now.apart = 1.5; this.now.drop = 1 } else if (how === 'swap' && tag) this.pop = { tag, t: 0 }
    }
    this.lit = null
    this.wake(1500)
  }
  /** It comes apart: the next unit is on its way. */
  scatter(): void { if (!calm.matches) { this.goal.apart = 1.5; this.wake(900) } }
  gather(): void { this.goal.apart = this.view === 'apart' ? 1 : 0; this.wake(600) }
  look(view: View): void { this.view = view; Object.assign(this.goal, VIEWS[view]); this.gather(); this.wake(1400) }
  /** Comes closer to one part, or goes back (null). */
  near(tag: string | null): void { this.close = tag; this.wake(1200) }
  light(tag: string | null): void { if (tag !== this.lit) { this.lit = tag; this.wake(250) } }
  /** Fires the main gun once, or the second gun of a unit that has no other. fam: its weapon family. way: how it fires. */
  fire(fam?: string, way = 'single'): void {
    if (this.rig?.main) this.now.kick = 1; else this.now.kick2 = 1
    this.wake(600)
    if (!fam || calm.matches) return
    // The camera is much closer here than on the range: a shot is drawn as large as fits the unit.
    const scale = MathUtils.clamp(this.size / 13, .3, .85)
    this.sparks.group.scale.setScalar(scale)
    this.volley.fire(fam, way, () => {
      const g = this.rig?.main ?? this.rig?.second, to = new Vector3(0, 0, 1).applyAxisAngle(UP, this.now.yaw)
      const from = g ? (g.mouth?.length ? g.mouth.map(([x, y, z]) => g.group.localToWorld(new Vector3(x, y, z))) : [g.group.getWorldPosition(new Vector3())]) : []
      return { from: from.map(v => v.divideScalar(scale)), to }
    })
  }
  /** The squares of a blueprint under the unit: a colour for the lines, or null for a plain table. */
  blueprint(line: string | null, strength = 1): void {
    if (line) this.floor.material.uniforms.line?.value.set(line)
    this.goal.grid = line ? strength : 0
    if (calm.matches) this.now.grid = this.goal.grid
    this.wake(500)
  }

  // ---- hands

  private listen(): void {
    const c = this.canvas
    let down: [number, number] | null = null, moved = 0, at = 0
    c.style.touchAction = 'pan-y'
    c.style.cursor = 'grab'
    c.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; moved = 0; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing' })
    c.addEventListener('pointermove', e => {
      if (down) {
        const dx = e.clientX - down[0], dy = e.clientY - down[1]
        moved += Math.abs(dx) + Math.abs(dy)
        down = [e.clientX, e.clientY]
        this.goal.yaw += dx * .009
        this.now.yaw += dx * .009
        this.goal.pitch = MathUtils.clamp(this.goal.pitch + dy * .006, .06, 1.5)
        this.wake(200)
        return
      }
      const n = performance.now()
      if (n - at < 70) return
      at = n
      const tag = this.hit(e)
      c.style.cursor = tag && this.hands.onPart ? 'pointer' : 'grab'
      this.hands.onHover?.(tag)
    })
    const up = (e: PointerEvent): void => {
      if (down && moved < 6 && e.type === 'pointerup') { const tag = this.hit(e); if (tag) this.hands.onPart?.(tag) }
      down = null
      c.style.cursor = 'grab'
    }
    c.addEventListener('pointerup', up)
    c.addEventListener('pointercancel', up)
    c.addEventListener('pointerleave', () => this.hands.onHover?.(null))
  }
  /** The place of the unit under the pointer. */
  private hit(e: PointerEvent): string | null {
    if (!this.rig) return null
    const r = this.canvas.getBoundingClientRect()
    this.ray.setFromCamera(new Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.cam)
    return this.ray.intersectObject(this.rig.group, true)[0]?.object.userData.tag ?? null
  }

  // ---- time

  private loop(n: number): void {
    requestAnimationFrame(this.loop)
    if (document.hidden || this.lent || !this.rig || !this.canvas.offsetParent) { this.last = n; return }
    const dt = Math.min(.05, (n - this.last) / 1000), lively = n < this.busyUntil
    this.last = n
    if (this.now.kick || this.now.kick2 || this.now.drop) this.t += dt
    // At rest nothing moves, and nothing is drawn.
    if (!lively && this.still) return
    this.still = !lively
    this.step(dt)
    this.draw()
  }
  private step(dt: number): void {
    const a = this.now, g = this.goal
    a.yaw = ease(a.yaw, g.yaw, 9, dt)
    a.pitch = ease(a.pitch, g.pitch, 8, dt)
    a.apart = ease(a.apart, g.apart, a.apart > g.apart + .02 && a.drop > 0 ? 11 : 7, dt)
    a.grid = Math.abs(a.grid - g.grid) < .01 ? g.grid : ease(a.grid, g.grid, 9, dt)
    const { grid } = this.floor.material.uniforms
    if (grid) grid.value = this.guest ? 0 : a.grid
    a.kick = Math.max(0, a.kick - dt * 4.5)
    a.kick2 = Math.max(0, a.kick2 - dt * 4.5)
    a.drop = Math.max(0, a.drop - dt * 3.6)
    if (this.pop) { this.pop.t += dt * 2.6; if (this.pop.t >= 1) this.pop = null; this.wake(120) }
    if (a.yaw !== g.yaw || a.pitch !== g.pitch || a.apart !== g.apart || a.grid !== g.grid || a.kick || a.kick2 || a.drop) this.wake(60)
    this.pose()
    if (this.volley.busy) { this.volley.step(dt); this.wake(60) }
    this.follow(dt)
  }
  private pose(): void {
    const a = this.now, r = this.rig
    if (!r) return
    r.pose({ t: this.t, aim: 0, roll: 0, moving: 0, kick: a.kick, kick2: a.kick2, apart: Math.max(0, a.apart) })
    this.table.rotation.y = a.yaw
    for (const [tag, p] of r.parts) {
      const on = this.lit && (tag === this.lit || (this.lit === 'body' && tag === 'turret')), u = p.mat.uniforms
      if (u.tint) u.tint.value = ease(u.tint.value, on ? .55 : 0, 30, .016)
      if (!u.flash) continue
      if (this.pop?.tag === tag) {
        for (const g of p.groups) { g.userData.s ??= g.scale.x; g.scale.setScalar(g.userData.s * (1 + Math.sin(this.pop.t * Math.PI) * .22)) }
        u.flash.value = Math.max(0, .5 - this.pop.t)
      } else if (u.flash.value) {
        u.flash.value = 0
        for (const g of p.groups) if (g.userData.s) g.scale.setScalar(g.userData.s)
      }
    }
  }
  /** The camera goes to the unit, or to the part that a list is open for. */
  private follow(dt: number): void {
    const a = this.now, { w, h, pad, size } = this, wide = Math.max(80, w - pad.left - pad.right), high = Math.max(80, h - pad.top - pad.bottom)
    // A big unit looks big and a small one small, but both fill the stage.
    const shown = size < 9 ? MathUtils.lerp(size, 9, .16) : MathUtils.lerp(size, 11.5, size > 11.5 ? .12 : .35)
    let r = shown * (1 + a.apart * .3) * (this.view === 'top' ? 1.32 * Math.min(1, this.spread / size) : 1), c = this.centre
    const p = this.close ? this.rig?.parts.get(this.close) : undefined
    if (p) { const s = boxOf(p.groups).getBoundingSphere(new Sphere()); c = s.center; r = Math.max(r * .62, Math.min(r, s.radius * 1.3 + 3.6)) }
    const half = Math.tan(MathUtils.degToRad(12)), dist = r / (half * Math.min(wide, high * 1.18) / h) * .95
    if (dt && (a.dist !== dist || a.x !== c.x || a.y !== c.y || a.z !== c.z)) this.wake(60)
    a.dist = ease(a.dist, dist, 7, dt)
    a.x = ease(a.x, c.x, 7, dt)
    a.y = ease(a.y, c.y, 7, dt)
    a.z = ease(a.z, c.z, 7, dt)
    const at = new Vector3(a.x, a.y, a.z), { cam } = this
    cam.aspect = w / h
    cam.near = Math.max(4, a.dist - 40)
    cam.far = a.dist + 150
    cam.position.copy(at).addScaledVector(new Vector3(-.68 * Math.cos(a.pitch), Math.sin(a.pitch), .73 * Math.cos(a.pitch)).normalize(), a.dist)
    cam.lookAt(at)
    cam.setViewOffset(w, h, (pad.right - pad.left) / 2, (pad.bottom - pad.top) / 2, w, h)
    cam.updateMatrixWorld()
    this.px = h / (2 * half * a.dist)
  }
  private draw(): void {
    shared.time.value = this.t
    this.ink.reach = this.size * (1.35 + this.now.apart * .5)
    this.ink.around.copy(this.centre)
    const line = Math.max(1.1, Math.min(3.2, this.px * .075) * Math.min(1, .3 + this.size / 13)) * this.k
    this.ink.draw(this.scene, this.cam, { line, ink: INK })
  }

  /** Shows another unit in another box of the page, and you can turn it there too. Call back when it is over: then the unit from before is on the stage again, as it was. */
  visit(box: HTMLElement, u: DrawnUnit): () => void {
    const home = this.canvas.parentElement, { rig, size, spread, hands, pad, view, close, now, goal } = this, centre = this.centre.clone()
    if (home) this.watch.unobserve(home)
    if (rig) this.table.remove(rig.group)
    const front = { ...VIEWS.front, apart: 0, grid: 0 }
    Object.assign(this, { guest: true, rig: null, hands: {}, pad: { left: 0, right: 0, top: 0, bottom: 0 }, view: 'front', close: null, goal: front, now: { ...now, ...front } })
    this.show(u, 'none')
    const leave = this.attach(box)
    // It stands there at once: nothing glides in.
    this.step(9)
    return () => {
      leave()
      if (this.rig) { this.table.remove(this.rig.group); this.rig.dispose() }
      Object.assign(this, { guest: false, rig, size, spread, hands, pad, view, close, now, goal })
      this.centre.copy(centre)
      if (rig) this.table.add(rig.group)
      if (home?.isConnected) this.attach(home)
    }
  }

  /** Lends the drawing surface to the test range, in a box of the page: a browser needs only one. Call back when it is over. */
  lend(box: HTMLElement): { field: Field; back: () => void } {
    const home = this.canvas.parentElement
    this.lent = true
    if (home) this.watch.unobserve(home)
    box.prepend(this.canvas)
    const field = new Field(this.ink)
    return { field, back: () => {
      field.dispose()
      this.lent = false
      if (home?.isConnected) this.attach(home)
      else this.canvas.remove()
    } }
  }

  // ---- small pictures

  /** Is this picture ready? */
  has(what: What, size: number): boolean { return this.shelf.has(`${size} ${nameOf(what)}`) }
  /** A small picture, on a canvas of its own. */
  picture(what: What, size: number): HTMLCanvasElement {
    const key = `${size} ${nameOf(what)}`
    let c = this.shelf.get(key)
    if (!c) {
      c = this.snap(what, size)
      const first = this.shelf.keys().next().value
      if (this.shelf.size >= SHELF && first !== undefined) this.shelf.delete(first)
    } else this.shelf.delete(key)
    // The one that was asked for last goes last.
    this.shelf.set(key, c)
    const copy = document.createElement('canvas')
    copy.width = copy.height = size
    copy.getContext('2d')?.drawImage(c, 0, 0)
    return copy
  }
  private snap({ of: u, at }: What, size: number): HTMLCanvasElement {
    const scene = new Scene(), whole = !at, gun = at === 'action' ? u.main : at === 'secondary' ? u.second : null
    const side: Flavour = u.side === 'dummy' ? u.shape ?? 'soviet' : u.side, part = u.parts.find(p => p.at === at)
    // The running gear and what hangs on it are pictured together: soles need feet.
    const only = at === 'body' ? 'body' : at === 'movement' || at === 'drive' ? 'drive' : null
    let rig: UnitRig | Rig
    if (whole) rig = build(u)
    else if (only) {
      rig = build({ ...u, main: null, second: null, parts: at === 'drive' && part ? [part] : [] })
      const out: Object3D[] = []
      rig.group.traverse((m: Object3D) => { if (m instanceof Mesh && (m.userData.tag === 'drive') !== (only === 'drive')) out.push(m) })
      for (const m of out) m.removeFromParent()
    } else {
      rig = new Rig(side, u.side === 'dummy' ? 'sand' : side)
      const make = gun ? weapons[gun] ?? weapons.cannon : part && parts[part.draw]
      const how = gun ? side : { at, side, id: part?.id, barrel: part?.barrel, weapons, plan: u.plan, cls: u.cls, base: u.base, d: 1 }
      if (make) rig.add('x', null, k => make(k, how as never))
    }
    scene.add(rig.group)
    if (whole) scene.add(this.shelfFloor)
    const cam = this.shelfCam, s = aim(cam, rig.group, whole ? 'unit' : only ? 'half' : gun ? 'gun' : 'part')
    this.ink.reach = Math.max(.1, s.radius) * 1.3
    this.ink.around.copy(s.center)
    const img = this.ink.snap(scene, cam, size, { line: whole ? Math.max(.8, size / 190) : Math.max(1.15, size / 105), ink: INK })
    rig.dispose()
    const c = document.createElement('canvas')
    c.width = c.height = size
    c.getContext('2d')?.putImageData(img, 0, 0)
    // The big picture shares the surface: draw it again.
    this.wake(30)
    return c
  }
}

/** The stage, or null in a browser that cannot draw in 3D. */
export function openStage(): Stage | null {
  try { return new Stage() } catch (e) { console.error(e); return null }
}
