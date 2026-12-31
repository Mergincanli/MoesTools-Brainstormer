// Where the camera of a small picture stands. Nothing here draws, so a test can ask whether a picture cuts anything off.
import { Box2, Box3, InstancedMesh, MathUtils, Matrix4, Mesh, Sphere, Vector2, Vector3, type Object3D, type PerspectiveCamera } from 'three'

export const boxOf = (list: readonly Object3D[]): Box3 => { const b = new Box3(); for (const g of list) b.expandByObject(g); return b }

/** How much of a small picture a unit may fill, from the middle to the edge. The rest is for its ink line. */
export const EDGE = .95
const UP = new Vector3(0, 1, 0)
/** How close the camera comes, against the ball around the drawing: a whole unit, its body or its running gear, a gun, any other part. */
const CLOSE = { unit: .84, half: .93, gun: 1.06, part: .95 }

/** Where these shapes land in the picture of this camera: from -1 to 1 on both sides, and past that where the edge cuts them. */
export function frameOf(group: Object3D, cam: PerspectiveCamera): Box2 {
  const f = new Box2(), v = new Vector3(), at = new Vector2(), to = new Matrix4()
  group.traverse(m => {
    if (!(m instanceof Mesh)) return
    const p = m.geometry.getAttribute('position')
    // The links of a track are one shape, set down many times.
    for (let n = m instanceof InstancedMesh ? m.count : 1; n--;) {
      if (m instanceof InstancedMesh) { m.getMatrixAt(n, to); to.premultiply(m.matrixWorld) } else to.copy(m.matrixWorld)
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(to).project(cam); f.expandByPoint(at.set(v.x, v.y)) }
    }
  })
  return f
}

/** Puts the camera of a small, square picture in front of a drawing, with nothing cut off. Gives the ball around the drawing. */
export function aim(cam: PerspectiveCamera, group: Object3D, what: keyof typeof CLOSE): Sphere {
  group.updateMatrixWorld(true)
  const s = boxOf([group]).getBoundingSphere(new Sphere()), pitch = what === 'unit' || what === 'half' ? .5 : .62
  const r = Math.max(.1, s.radius * CLOSE[what]), d = r / Math.sin(MathUtils.degToRad(10))
  const from = new Vector3(-.68 * Math.cos(pitch), Math.sin(pitch), .73 * Math.cos(pitch)).normalize().applyAxisAngle(UP, what === 'gun' ? -.35 : 0)
  cam.position.copy(s.center).addScaledVector(from, d)
  cam.near = Math.max(1, d - r * 3)
  cam.far = d + r * 4
  cam.lookAt(s.center)
  cam.clearViewOffset()
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  // A long gun or a wide wing can reach past the edge: then the picture moves over to it, and takes in more where it must.
  const f = frameOf(group, cam), wide = f.getSize(new Vector2()), mid = f.getCenter(new Vector2())
  if (Math.max(-f.min.x, -f.min.y, f.max.x, f.max.y) > EDGE) {
    const k = Math.max(1, Math.max(wide.x, wide.y) / 2 / EDGE)
    cam.setViewOffset(1, 1, (1 + mid.x - k) / 2, (1 - mid.y - k) / 2, k, k)
  }
  return s
}
