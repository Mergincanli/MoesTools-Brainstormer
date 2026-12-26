// What flies, burns, smokes and lights up: many copies of a few small shapes, ribbons and marks on the ground. Everything
// is put down anew for each picture; only the particles are remembered.
import { BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { MARKS, markMat, ribbonMat, solidMat } from '../kit/blaze.js'
import { shapes, type ShapeName } from '../kit/shots.js'

/** The most copies of one shape, and the most ribbons and marks, in one picture. */
const MOST = 420, STRIPS = 520, SPOTS = 760
/** What throws no shadow: it is light itself, or too small to matter. */
const NO_SHADOW = new Set<ShapeName>(['star', 'spark', 'drop', 'flake', 'orb', 'ball'])
const Z = new Vector3(0, 0, 1), UP = new Vector3(0, 1, 0)
const M = new Matrix4(), Q = new Quaternion(), S = new Vector3(), D = new Vector3(), C = new Color()

/** A colour as three numbers, kept, because the same few come back all the time. */
const known = new Map<string, readonly [number, number, number]>()
const rgb = (c: string): readonly [number, number, number] => { let k = known.get(c); if (!k) { C.set(c); k = [C.r, C.g, C.b]; known.set(c, k) } return k }

/** Something that flies by itself for a while. Its size and colour follow its age. */
export interface Particle {
  shape: ShapeName
  at: Vector3
  /** Units of length in a second. */
  v?: Vector3
  /** Seconds it lasts, and seconds before it starts. */
  life: number
  wait?: number
  size: number
  /** 'puff' swells up and shrinks away, 'chunk' keeps its size and shrinks at the end, 'pop' is largest at once. */
  grow?: 'puff' | 'chunk' | 'pop'
  /** Its colours from young to old. */
  colours: readonly string[]
  /** How much it shines by itself, 0 to 1. Below 0: no ink around it, such as dust. */
  shine?: number
  /** How hard it falls (minus: it rises), and how fast the air stops it. */
  fall?: number
  drag?: number
  /** Turns in a second. */
  spin?: number
  /** On the ground it bounces, or it is gone. */
  ground?: 'bounce' | 'gone'
  /** Drawn as a strip along its way instead, this long in seconds. */
  streak?: number
  /** Points along its way. */
  along?: boolean
  /** Stretched: how much longer than wide. */
  long?: number
}
interface Alive extends Particle { age: number; v: Vector3; q: Quaternion; axis: Vector3 }

class Solids {
  readonly mesh: InstancedMesh
  private readonly tone: InstancedBufferAttribute
  n = 0
  constructor(geo: BufferGeometry, mat: ReturnType<typeof solidMat>, shadow: boolean) {
    this.tone = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4)
    this.tone.setUsage(DynamicDrawUsage)
    geo.setAttribute('tone', this.tone)
    this.mesh = new InstancedMesh(geo, mat, MOST)
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    this.mesh.visible = false
    this.mesh.userData.noShadow = !shadow
  }
  put(m: Matrix4, c: string, shine: number): void {
    if (this.n >= MOST) return
    const [r, g, b] = rgb(c)
    m.toArray(this.mesh.instanceMatrix.array, this.n * 16)
    this.tone.setXYZW(this.n++, r, g, b, shine)
  }
  done(): void {
    this.mesh.count = this.n
    this.mesh.visible = this.n > 0
    if (this.n) {
      this.mesh.instanceMatrix.clearUpdateRanges()
      this.mesh.instanceMatrix.addUpdateRange(0, this.n * 16)
      this.mesh.instanceMatrix.needsUpdate = true
      this.tone.clearUpdateRanges()
      this.tone.addUpdateRange(0, this.n * 4)
      this.tone.needsUpdate = true
    }
    this.n = 0
  }
}
/** Copies of one flat square, with a few numbers for each. */
class Flats {
  readonly mesh: Mesh<InstancedBufferGeometry>
  private readonly all: Record<string, InstancedBufferAttribute> = {}
  private readonly most: number
  n = 0
  constructor(corners: number[], sizes: Record<string, number>, mat: ReturnType<typeof ribbonMat>, most: number) {
    const geo = new InstancedBufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(corners, 3))
    geo.setIndex([0, 1, 2, 2, 1, 3])
    this.most = most
    for (const [name, size] of Object.entries(sizes)) {
      const a = this.all[name] = new InstancedBufferAttribute(new Float32Array(most * size), size)
      a.setUsage(DynamicDrawUsage)
      geo.setAttribute(name, a)
    }
    this.mesh = new Mesh(geo, mat)
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.userData.noShadow = true
  }
  put(o: Record<string, readonly number[]>): void {
    if (this.n >= this.most) return
    for (const k in o) this.all[k]?.set(o[k]!, this.n * this.all[k].itemSize)
    this.n++
  }
  done(): void {
    this.mesh.geometry.instanceCount = this.n
    this.mesh.visible = this.n > 0
    if (this.n) for (const a of Object.values(this.all)) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true }
    this.n = 0
  }
}

/** The turn that points the shape's nose (z) along d. */
const along = (d: Vector3, q: Quaternion): Quaternion => { const n = d.length(); return n < 1e-5 ? q.identity() : q.setFromUnitVectors(Z, D.copy(d).divideScalar(n)) }

export class Sparks {
  readonly group = new Group()
  private readonly solids = new Map<ShapeName, Solids>()
  private readonly strips: Flats
  private readonly spots: Flats
  private alive: Alive[] = []
  private readonly mat = solidMat()
  /** Seconds since it began: for what shimmers. */
  t = 0
  constructor() {
    this.strips = new Flats([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], { a: 3, b: 3, wide_: 3, tone: 4 }, ribbonMat(), STRIPS)
    this.spots = new Flats([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], { place: 4, turn: 4, tone: 4, kind: 2 }, markMat(), SPOTS)
    this.spots.mesh.renderOrder = 1
    this.group.add(this.strips.mesh, this.spots.mesh)
  }
  /** Is anything still flying? */
  get busy(): boolean { return this.alive.length > 0 }

  // ---- for one picture

  /** One shape at a place. to: where its nose points (or a turn). long: stretched along its nose. */
  solid(shape: ShapeName, at: Vector3, size: number, colour: string, o: { shine?: number | undefined; to?: Vector3 | undefined; q?: Quaternion | undefined; long?: number | undefined } = {}): void {
    let s = this.solids.get(shape)
    if (!s) {
      s = new Solids(shapes[shape](), this.mat, !NO_SHADOW.has(shape))
      this.solids.set(shape, s)
      this.group.add(s.mesh)
    }
    s.put(M.compose(at, o.q ?? (o.to ? along(o.to, Q) : Q.identity()), S.set(size, size, size * (o.long ?? 1))), colour, o.shine ?? 0)
  }
  /** A flat strip from a to b. wide: at a and at b. core: how much of its middle is white. piece: strips with the same number have no line between them. */
  strip(a: Vector3, b: Vector3, wide: number | readonly [number, number], colour: string, core = .4, piece = 240): void {
    const [p, q] = typeof wide === 'number' ? [wide, wide] : wide
    this.strips.put({ a: [a.x, a.y, a.z], b: [b.x, b.y, b.z], wide_: [p / 2, q / 2, piece], tone: [...rgb(colour), core] })
  }
  /** A mark on the ground. turn: an angle. size: half its width and half its length. more: how wide a ring is, or a number that makes one mark differ from the next. */
  mark(kind: keyof typeof MARKS, x: number, z: number, size: number | readonly [number, number], colour: string, strength = 1, turn = 0, more = 0): void {
    const [w, l] = typeof size === 'number' ? [size, size] : size
    this.spots.put({ place: [x, .05 + (this.spots.n % 40) * .001, z, 0], turn: [Math.cos(turn), Math.sin(turn), w, l], tone: [...rgb(colour), strength], kind: [MARKS[kind], more] })
  }

  // ---- what flies by itself

  add(p: Particle): void {
    if (this.alive.length > 900) return
    const axis = new Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize()
    this.alive.push({ ...p, at: p.at.clone(), v: p.v?.clone() ?? new Vector3(), age: -(p.wait ?? 0), axis, q: new Quaternion().setFromAxisAngle(axis, Math.random() * 6) })
  }
  /** n of them, each a little different. */
  burst(n: number, make: (i: number) => Particle): void { for (let i = 0; i < n; i++) this.add(make(i)) }
  clear(): void { this.alive = [] }

  step(dt: number): void {
    this.t += dt
    for (const p of this.alive) {
      p.age += dt
      if (p.age < 0) continue
      p.v.y -= (p.fall ?? 0) * dt
      if (p.drag) p.v.multiplyScalar(Math.exp(-p.drag * dt))
      p.at.addScaledVector(p.v, dt)
      if (p.spin) p.q.premultiply(Q.setFromAxisAngle(p.axis, p.spin * 6.2832 * dt))
      if (p.ground && p.at.y < p.size * .4) {
        if (p.ground === 'gone') p.age = p.life
        else if (p.v.y < 0) { p.at.y = p.size * .4; p.v.set(p.v.x * .6, -p.v.y * .38, p.v.z * .6); p.spin = (p.spin ?? 0) * .5 }
      }
    }
    this.alive = this.alive.filter(p => p.age < p.life)
  }
  /** Puts the particles down, and hands everything to the graphics card. */
  draw(): void {
    for (const p of this.alive) {
      if (p.age < 0) continue
      const k = p.age / p.life, n = p.colours.length, c = p.colours[Math.min(n - 1, Math.floor(k * n))]!
      const size = p.size * (p.grow === 'puff' ? (k < .22 ? .35 + .65 * Math.sin(k / .22 * Math.PI / 2) : k < .86 ? 1 - .5 * ((k - .22) / .64) ** 1.5 : .5 * (1 - k) / .14) : p.grow === 'pop' ? (1 - k) ** .7 : k > .7 ? (1 - k) / .3 : 1)
      if (size < .02) continue
      if (p.streak) { this.strip(D.copy(p.at).addScaledVector(p.v, -p.streak).clone(), p.at, [0, size], c, .3 * (p.shine ?? 1)); continue }
      this.solid(p.shape, p.at, size, c, { shine: p.shine, long: p.long, ...(p.along ? { to: p.v } : { q: p.q }) })
    }
    for (const s of this.solids.values()) s.done()
    this.strips.done()
    this.spots.done()
  }
  dispose(): void {
    for (const s of this.solids.values()) { s.mesh.geometry.dispose(); s.mesh.dispose() }
    this.mat.dispose()
    for (const f of [this.strips, this.spots]) { f.mesh.geometry.dispose(); (f.mesh.material as ReturnType<typeof ribbonMat>).dispose() }
  }
}
export { UP, Z }
