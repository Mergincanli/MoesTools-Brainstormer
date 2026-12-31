// A sheet of units, one row for each, to judge the drawings: sheet.html?u=[...units]&v=front,back,top&w=640&h=480&zoom=1
// docs/drawing-kit.md tells how to use it. The title of the page says when it is done.
import { Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, Vector3 } from 'three'
import { groundMat, Ink } from './ink.js'
import { makeUnit } from './unit.js'
import { fetchModel } from './units/index.js'

const ONE = { side: 'soviet', plan: 'hull-turret', base: 'tracks', size: 'medium', main: 'cannon', parts: [] }
const FROM = { front: [-.95, .62, 1], back: [-.9, .7, 1.05], side: [-1.3, .22, .1], low: [-.8, .28, 1] }
const q = new URLSearchParams(location.search), num = (key, or) => Number(q.get(key) ?? or)
const list = JSON.parse(q.get('u') ?? JSON.stringify([ONE])), views = (q.get('v') ?? 'front,back,top').split(',')
const W = num('w', 640), H = num('h', 480), zoom = num('zoom', 1)
const sheet = document.getElementById('sheet'), g = sheet.getContext('2d'), ink = new Ink(document.createElement('canvas'))
sheet.width = W * views.length
sheet.height = H * list.length
ink.size(W, H)

/** Straight above, or from a corner. c: the middle of the unit, r: how big it is. */
function camera(view, c, r) {
  if (view === 'top') {
    const s = r * 1.02 / zoom, cam = new OrthographicCamera(-s * W / H, s * W / H, s, -s, 1, 80)
    cam.up.set(-1, 0, 0)
    cam.position.set(c.x, 50, c.z)
    cam.lookAt(c.x, 0, c.z)
    return cam
  }
  const cam = new PerspectiveCamera(24, W / H, 5, 160)
  cam.position.copy(c).add(new Vector3(...FROM[view]).normalize().multiplyScalar(r / Math.sin(12 * Math.PI / 180) * .86 / zoom * Math.max(1, H / W)))
  cam.lookAt(c)
  return cam
}

try {
  await Promise.all(list.map(u => fetchModel(u.model)))
  list.forEach((u, row) => {
    const scene = new Scene(), rig = makeUnit(u, { paint: u.paint }), floor = new Mesh(new PlaneGeometry(80, 80), groundMat())
    floor.rotation.x = -Math.PI / 2
    floor.userData.noShadow = true
    scene.add(rig.group, floor)
    rig.pose({ aim: num('aim', 0), t: 1 })
    const box = rig.box(), c = box.getCenter(new Vector3()), r = box.getSize(new Vector3()).length() / 2
    ink.reach = r * 1.15
    views.forEach((view, col) => {
      // for its back the unit turns around, so that the light still falls on what you see
      const turned = view === 'back', o = turned ? new Vector3(-c.x, c.y, -c.z) : c, cam = camera(view, o, r)
      rig.group.rotation.y = turned ? Math.PI : 0
      ink.around.copy(o)
      cam.updateMatrixWorld()
      ink.draw(scene, cam, { line: num('line', 2.2) })
      g.drawImage(ink.canvas, col * W, row * H)
    })
    rig.dispose()
  })
  document.title = 'done'
} catch (e) {
  document.title = `failed: ${e.message}`
  console.error(e)
}
