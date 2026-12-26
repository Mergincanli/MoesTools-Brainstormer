// The place around the unit on the test range: the ground of its side, walls, a fence, trees, crates and barrels.
import { Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, type ShaderMaterial } from 'three'
import type { Flavour, Pos, Prop } from '../drawing/types.ts'
import { landMat } from '../kit/blaze.js'
import { paintOf } from '../kit/ink.js'
import { lands, type Place } from '../kit/lands.js'
import type { Draw } from '../kit/rig.js'
import { Kit } from '../kit/shape.js'
import { STEP } from './actor.ts'

const M = new Matrix4(), Q = new Quaternion(), T = new Quaternion(), S = new Vector3(), V = new Vector3(), UP = new Vector3(0, 1, 0), AXIS = new Vector3()
/** Its own dice, so that a place looks the same every time. */
const dice = (seed: number) => (): number => (seed = seed * 16807 % 2147483647) / 2147483647

/** Many copies of one drawing. Only those in sight are drawn. */
class Copies {
  readonly mesh: InstancedMesh
  private readonly all: { at: Vector3; m: Matrix4 }[] = []
  private readonly r: number
  private n = 0
  constructor(draw: Draw, mat: ShaderMaterial, most: number) {
    const k = new Kit()
    draw(k as never)
    const geo = k.done()['']!.geo
    geo.computeBoundingSphere()
    this.r = (geo.boundingSphere?.radius ?? 3) + (geo.boundingSphere?.center.length() ?? 0)
    this.mesh = new InstancedMesh(geo, mat, most)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
  }
  /** One that stays where it is. */
  stand(x: number, z: number, turn: number, size = 1): void { this.all.push({ at: new Vector3(x, 0, z), m: new Matrix4().compose(V.set(x, 0, z), Q.setFromAxisAngle(UP, turn), S.setScalar(size)) }) }
  /** Those that stand still and are in sight. */
  begin(sees: Sees): void { this.n = 0; for (const p of this.all) if (sees(p.at, this.r)) this.put(p.m) }
  put(m: Matrix4): void { if (this.n < this.mesh.instanceMatrix.count) this.mesh.setMatrixAt(this.n++, m) }
  end(): void { this.mesh.count = this.n; this.mesh.visible = this.n > 0; this.mesh.instanceMatrix.needsUpdate = true }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.dispose() }
}
/** Can the camera see something this large there? */
export type Sees = (at: Vector3, r: number) => boolean

export class Ground {
  readonly group = new Group()
  readonly place: Place
  private readonly mats: ShaderMaterial[] = []
  private readonly still: Copies[] = []
  private readonly props: Record<Prop['kind'], Copies>
  private readonly walls: { mesh: Mesh; r: number }[] = []

  constructor(side: Flavour, size: Pos, walls: readonly (readonly [number, number, number, number])[]) {
    const p = this.place = lands[side], w = size.x / STEP, l = size.y / STEP, r = dice(11)
    const built = paintOf(p.paints.built), grown = paintOf(p.paints.grown), land = landMat({ ...p.land, field: [new Vector3(w, l, 0), new Vector3(1120 / STEP, 780 / STEP, 0)] })
    this.mats.push(built, grown, land)
    const floor = new Mesh(new PlaneGeometry(w + 500, l + 500), land)
    floor.rotation.x = -Math.PI / 2
    floor.position.set(w / 2, 0, l / 2)
    floor.userData.noShadow = true
    this.group.add(floor)
    walls.forEach(([x, y, a, b], i) => {
      const k = new Kit(), wide = a / STEP, deep = b / STEP, square = Math.abs(a - b) < 20, along = wide >= deep
      if (square) p.block(k as never, wide as never, i % 3 as never)
      else p.wall(k as never, Math.max(wide, deep) as never, Math.min(wide, deep) as never)
      const mesh = new Mesh(k.done()['']!.geo, built)
      mesh.position.set(x / STEP + wide / 2, 0, y / STEP + deep / 2)
      if (!square && !along) mesh.rotation.y = Math.PI / 2
      this.group.add(mesh)
      this.walls.push({ mesh, r: Math.max(wide, deep) / 2 + 5 })
    })
    const make = (draw: Draw, mat: ShaderMaterial, most: number): Copies => { const c = new Copies(draw, mat, most); this.group.add(c.mesh); return c }
    this.props = { crate: make(p.crate, built, 24), barrel: make(p.barrel, built, 24), tree: make(p.trees[0]!, grown, 40) }
    // the fence
    const nx = Math.round(w / 6.6), nz = Math.round(l / 6.6), edge = make((k: never) => p.edge(k, Math.max(w / nx, l / nz) as never), built, (nx + nz) * 2 + 4)
    for (let i = 0; i < nx; i++) { edge.stand((i + .5) * w / nx, -.6, 0); edge.stand((i + .5) * w / nx, l + .6, Math.PI) }
    for (let i = 0; i < nz; i++) { edge.stand(-.6, (i + .5) * l / nz, Math.PI / 2); edge.stand(w + .6, (i + .5) * l / nz, -Math.PI / 2) }
    this.still.push(edge)
    // large things outside, for the view
    const clear: [number, number, number][] = []
    for (const f of p.far) {
      const c = make(f.draw, f.paint === 'grown' ? grown : built, 1), x = w / 2 + f.at[0], z = l / 2 + f.at[1]
      c.stand(x, z, f.turn ?? 0, f.scale ?? 1)
      c.mesh.geometry.computeBoundingBox()
      const b = c.mesh.geometry.boundingBox!
      clear.push([x, z, Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 * (f.scale ?? 1) + 1.5])
      this.still.push(c)
    }
    // the wood around it: thick near the fence, thin far away
    const wood = p.trees.map(t => make(t, grown, 130))
    for (let i = 0; i < 230; i++) {
      const side = i % 4, off = 6 + r() ** 1.6 * 52, along = r()
      const x = side < 2 ? -40 + along * (w + 80) : side === 2 ? -off : w + off, z = side < 2 ? (side ? l + off * .7 : -off) : -20 + along * (l + 40)
      const kind = wood[Math.floor(r() * wood.length)]!, turn = r() * 6.3, big = .8 + r() * .5
      if (!clear.some(([a, b, far]) => Math.hypot(x - a, z - b) < far)) kind.stand(x, z, turn, big)
    }
    // small things that lie around, not on the round place in the middle and not in a wall
    const small = p.small.map(t => make(t, grown, 90))
    for (let i = 0; i < 120; i++) {
      const x = r() * w, z = r() * l, a = r() * 6.3, k = .7 + r() * .8
      if (Math.hypot(x - 130, z - 91) > 31 && !walls.some(([a, b, c, d]) => x > a / STEP - 2 && x < (a + c) / STEP + 2 && z > b / STEP - 2 && z < (b + d) / STEP + 2)) small[Math.floor(r() * small.length)]!.stand(x, z, a, k)
    }
    this.still.push(...wood, ...small)
  }
  draw(props: readonly Prop[], sees: Sees): void {
    for (const w of this.walls) w.mesh.visible = sees(w.mesh.position, w.r)
    for (const c of this.still) { c.begin(sees); c.end() }
    for (const c of Object.values(this.props)) c.begin(() => false)
    props.forEach((p, i) => {
      V.set(p.x / STEP, 0, p.y / STEP)
      if (!sees(V, 12)) return
      let size = p.kind === 'tree' ? .82 + i * 7 % 5 * .07 : 1
      Q.setFromAxisAngle(UP, i * 1.7)
      if (p.down) {
        // a tree falls over and lies there; the rest is in pieces
        if (p.kind !== 'tree' || p.age > 9) return
        const k = Math.min(1, p.age / .7), fall = k * k * 1.5 - Math.sin(Math.min(1, Math.max(0, p.age - .7) / .3) * Math.PI) * .07
        Q.premultiply(T.setFromAxisAngle(AXIS.set(Math.sin(p.a), 0, -Math.cos(p.a)), -fall))
        V.y = .5 * k - Math.max(0, p.age - 7) * 1.6
      } else if (p.age < .5) size *= 1 - (1 - p.age / .5) ** 3 + Math.sin(p.age / .5 * Math.PI) * .18
      this.props[p.kind].put(M.compose(V, Q, S.setScalar(size)))
    })
    for (const c of Object.values(this.props)) c.end()
  }
  dispose(): void {
    for (const c of [...this.still, ...Object.values(this.props)]) c.dispose()
    for (const w of this.walls) w.mesh.geometry.dispose()
    for (const m of this.mats) m.dispose()
    this.group.removeFromParent()
  }
}
