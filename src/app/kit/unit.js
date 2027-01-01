// A whole unit from what the generator says: { side, cls, plan, base, size, main, second, twist, parts: [{ at, draw, barrel }] }.
import { Euler, Quaternion, Vector3 } from 'three'
import { Rig } from './rig.js'
import * as tank from './tank.js'
import * as tanks2 from './tanks2.js'
import * as carriers from './carriers.js'
import * as walkers from './walkers.js'
import * as air from './air.js'
import * as w0 from './weapons.js'
import * as w1 from './weapons-kinetic.js'
import * as w2 from './weapons-energy.js'
import * as w3 from './weapons-rare.js'
import * as people from './people.js'
import * as beasts from './beasts.js'
import * as bodies4 from './bodies4.js'
import * as p0 from './parts.js'
import * as p1 from './parts-gear.js'
import * as p2 from './parts-beast.js'
import { footwear } from './soles.js'
import { models } from './units/index.js'

export const weapons = { ...w0.weapons, ...w1.weapons, ...w2.weapons, ...w3.weapons }
export const drives = { ...tank.drives, ...carriers.drives, ...walkers.drives, ...bodies4.drives }
/** A body by side and plan, such as 'allied hull-turret', or by plan for every side. */
export const bodies = { ...tank.bodies, ...tanks2.bodies, ...carriers.bodies, ...walkers.bodies, ...air.bodies, ...bodies4.bodies, ...people.bodies, ...beasts.bodies }
export const parts = { ...p0.parts, ...p1.parts, ...p2.parts }
export const SIZE = { tiny: .62, small: .8, medium: 1, large: 1.18, huge: 1.36 }
/** Where a part goes when the unit is pulled apart, in the frame of its own place. */
const AWAY = { drive: [0, -2.6, 0], turret: [0, 0, 0], main: [0, .4, 4], secondary: [0, 2.2, 0], coax: [0, .2, 3], roof: [0, 3, 0], front: [0, 0, 3.4], rear: [0, 0, 3.4], sides: [0, 0, 3.4], inside: [0, 3.4, 0], inside2: [0, 3.4, 0] }

/** Where gear of the running gear hangs, seen from the side mounts, for bodies that are not a long hull: x times, y plus, z plus, size. */
const LOW = { disc: [.66, -1.1, -1.5, .5], 'humanoid-mech': [.42, -2.6, -.6, .6], 'chicken-walker': [1, -.9, -.7, .6], 'spider-frame': [.9, -1.2, -.9, .6], 'fixed-wing': [.7, -.3, -1.2, .6], rotorcraft: [.8, -.4, -1.2, .6], 'micro-bot': [.85, -.5, -.5, .6] }

/** paint: another paint for it. plain: the paint of a unit that has none of its own. */
export function makeUnit(u, { paint, plain } = {}) {
  // a researched unit with a model of its own: it brings its own colours, guns and gear
  const own = u.model ? models[u.model] : undefined
  const coat = paint ?? (own?.paints?.[u.army] ? { ...own.paint, ...own.paints[u.army] } : own?.paint) ?? plain ?? u.side
  // glass of a real thing is a calm dark pane: it has no comic stripes
  const rig = new Rig(u.side, own?.real && typeof coat === 'object' ? { ...coat, calm: true } : coat); rig.drives = drives
  const b = own ? own.build(rig, u) : (bodies[`${u.side} ${u.plan}`] ?? bodies[u.plan] ?? bodies['hull-turret'])(rig, u), S = rig.sockets
  const gun = (tag, name) => { const s = S[tag]; return s && rig.add(tag, s.node, k => (weapons[name] ?? weapons.cannon)(k, u.side), { at: s.at, rot: s.rot, scale: s.scale ?? 1 }) }
  if (u.main && !own) rig.main = gun('main', u.main)
  if (u.second && !own) rig.second = gun('secondary', u.second)
  // gear of the running gear has no place of its own: it hangs low at the sides
  if (S.sides && !S.drive) { const [x, y, z] = S.sides.at, [kx, dy, dz, k] = LOW[u.plan] ?? [1, -.5, -3.4, .55]; S.drive = { node: S.sides.node, at: [x * kx, y + dy, z + dz], scale: k * (S.sides.scale ?? 1), low: true } }
  rig.others = new Map()
  const other = (at, g) => { const l = rig.others.get(at); if (l) l.push(g); else rig.others.set(at, [g]) }
  for (const p of u.parts ?? []) {
    const s = S[p.at] ?? (p.at === 'inside2' ? S.inside : undefined), make = parts[p.draw]
    if (!s || !make) continue
    // soles, claws and paws go on every foot of a walker
    const wear = p.at === 'drive' && rig.feet && footwear(p), side = u.side === 'allied' || u.side === 'empire' ? u.side : 'soviet'
    if (wear) { for (const f of rig.feet) rig.add('drive', f.node, q => { q.piece = 215; q.at(0, 0, 0, () => wear(q, side, f.w, f.h), [0, 0, 0], [f.s, 1, 1]) }); continue }
    const o = { at: p.at, side: u.side, id: p.id, barrel: p.barrel, weapons, plan: u.plan, cls: u.cls, base: u.base }, [x, y, z] = s.at, k = s.scale ?? 1
    if (p.at === 'sides' || s.low) for (const d of [1, -1]) other(p.at, rig.add(p.at, s.node, q => make(q, { ...o, at: 'sides', d }), { at: [x * d, y, z], rot: [0, d * Math.PI / 2, 0], scale: k }))
    else other(p.at, rig.add(p.at, s.node, q => make(q, o), { at: p.at === 'inside2' ? [x, y, z + 1.6] : s.at, rot: s.rot ?? (p.at === 'rear' ? [0, Math.PI, 0] : [0, 0, 0]), scale: k }))
  }
  rig.turret = b?.tur
  rig.group.scale.setScalar(own?.real ? 1 : SIZE[u.size] ?? 1)
  for (const p of rig.parts.values()) for (const g of p.groups) { g.userData.home = g.position.clone(); g.userData.q = g.quaternion.clone() }
  // what rests on springs: everything of a tank or a truck but its tracks and wheels
  const onlyDrive = c => { let all = true; c.traverse(m => { if (m.userData.tag && m.userData.tag !== 'drive') all = false }); return all }
  const sprung = u.base === 'tracks' || u.base === 'wheels' ? rig.group.children.filter(c => !onlyDrive(c)) : [], size = rig.group.scale.x, lean = new Quaternion(), tip = new Euler(), pivot = new Vector3()
  for (const n of sprung) { n.userData.at = n.position.clone(); n.userData.turn = n.quaternion.clone() }
  const back = (w, kick) => { const r = w?.move.recoil; if (r) { const [x, y, z] = w.dir ?? [0, 0, 1], h = r.userData.home, d = kick * 1.1; r.position.set(h.x - x * d, h.y - y * d, h.z - z * d) } }
  /**
   * One moment: t seconds, aim of the turret, roll driven (in units of length on the ground), moving 0..1, kick 0..1 right after a shot, apart 0..1.
   * turned: how far it turned on the spot, steer: the angle of the front wheels, tip: [nose down, left side up, higher] of a hull on springs,
   * kick2: the kick of the second gun, kicks: of the extra guns, by place. spin: the angle of barrels that spin.
   */
  rig.pose = (o = {}) => {
    if (rig.turret) rig.turret.rotation.y = o.aim ?? 0
    back(rig.main, o.kick ?? 0); back(rig.second, o.kick2 ?? o.kick ?? 0)
    for (const w of [rig.main, rig.second]) if (w?.move.spin && (o.spin !== undefined || o.kick)) w.move.spin.rotation.z = o.spin ?? (o.t ?? 0) * 14
    if (o.kicks) for (const [at, all] of rig.others) all.forEach(w => back(w, (o.kicks[at] ?? 0) * .4))
    // the ticks measure in the unit's own length
    const mine = size === 1 || !o.roll ? o : { ...o, roll: o.roll / size }
    for (const f of rig.tick) f(mine)
    if (o.tip) for (const n of sprung) {
      const [x, z, y] = o.tip; lean.setFromEuler(tip.set(x, 0, z)); pivot.set(0, 1.6, 0).applyQuaternion(lean)
      n.position.copy(n.userData.at).applyQuaternion(lean); n.position.x -= pivot.x; n.position.y += 1.6 - pivot.y + y; n.position.z -= pivot.z
      n.quaternion.copy(lean).multiply(n.userData.turn)
    }
    const e = o.apart ?? 0
    for (const [tag, p] of rig.parts) for (const g of p.groups) { const a = AWAY[tag]; if (a && (e || g.userData.moved)) { g.position.set(...a).applyQuaternion(g.userData.q).multiplyScalar(e).add(g.userData.home); g.userData.moved = e > 0 } }
    if (rig.turret) { rig.turret.userData.y ??= rig.turret.position.y; rig.turret.position.y = rig.turret.userData.y + e * 2.8 }
  }
  rig.pose()
  // nothing sinks into the ground: a ship does, its ground is the water
  if (u.plan !== 'ship') { const low = rig.box().min.y < -.02 ? rig.box(true).min.y : 0; if (low < -.02) rig.group.position.y = -low }
  return rig
}
