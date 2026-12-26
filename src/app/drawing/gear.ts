// What gear and rule-breakers do on the test range, for the ones a range without enemies' fire and teammates can show.
// Each gets the range (w), the unit (m) and the time step, once a frame.
import type { DrawnPart, Foe, GearAction, Pos, RangeUnit, World } from './types.ts'

const TAU = Math.PI * 2

/** The unit has stood still for more than a second. */
const still = (m: RangeUnit) => m.still > 1

/** The foe is at the unit's height and within `more` of touching it. */
const touch = (w: World, m: RangeUnit, f: Foe, more = 10) => !f.gone && !f.air === !w.flying && w.near(f, m) < f.r + w.radius + more

/** How far the foe is off the unit's nose, as an angle from 0 to half a turn. */
const ahead = (m: RangeUnit, f: Foe) => {
  const off = Math.atan2(f.y - m.y, f.x - m.x) - m.a
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off)))
}

/** True once every s seconds, counted on the unit's clock of that name. */
const every = (m: RangeUnit, key: string, s: number, dt: number) => {
  m.clock[key] = (m.clock[key] ?? 0) - dt
  if (m.clock[key] > 0) return false
  m.clock[key] = s
  return true
}

/** The place `far` behind the unit and `side` to its right. */
const behind = (m: RangeUnit, far: number, side = 0): Pos => ({
  x: m.x - Math.cos(m.a) * far - Math.sin(m.a) * side,
  y: m.y - Math.sin(m.a) * far + Math.cos(m.a) * side,
})

/** A puff behind the unit in colour c, of size s. */
const smoke = (w: World, m: RangeUnit, c: string, s = 13, life = 1.7) => {
  const p = behind(m, w.length)
  w.fx.push({ k: 'dot', x: p.x, y: p.y, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, life, full: life, c, s: s * (.7 + Math.random() * .6) })
}

/** Lays a mine, while fewer than 14 lie there. */
const mine = (w: World, p: Pos) => {
  if (w.mines.length < 14) w.mines.push({ ...p, age: 0 })
}

/** Marks a foe for s seconds: it takes more damage. */
const mark = (f: Foe, s = .5) => {
  f.mark = Math.max(f.mark, s)
}

/** Faster for a moment when it sets off after a stop. */
const boostAfterStop: GearAction = (w, m, dt) => {
  if (m.still > .4) m.ready = 1
  else if (m.ready !== undefined && m.ready > 0) {
    m.ready -= dt
    m.boost = 1.9
  }
}

/** Marks every foe within `far` in a narrow cone around the angle a. */
const cone = (w: World, m: RangeUnit, a: number, far: number) => {
  for (const f of w.foes) {
    if (!f.gone && w.near(f, m) < far) {
      const off = Math.atan2(f.y - m.y, f.x - m.x) - a
      if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < .42) mark(f)
    }
  }
}

/** A cable laid behind the unit, which holds a foe that walks into it. */
const wire: GearAction = (w, m, dt) => {
  if (every(m, 'wire', .22, dt) && !m.still) {
    m.wire.push(behind(m, w.length))
    if (m.wire.length > 9) m.wire.shift()
  }
  for (const f of w.foes) {
    if (!f.gone && !f.air && !((f.wired ?? 0) > 0) && m.wire.some(p => w.near(f, p) < f.r + 9)) {
      f.held = Math.max(f.held, .9)
      f.wired = 3
    } else f.wired = Math.max(0, (f.wired ?? 0) - dt)
  }
}

/** Hurts what the unit touches, by dmg each second, and may slow it. */
const cut = (w: World, m: RangeUnit, dt: number, dmg: number, slow?: boolean) => {
  for (const f of w.foes) {
    if (touch(w, m, f)) {
      w.hurt(f, dmg * dt)
      if (slow) f.slow = Math.max(f.slow, 2.4)
    }
  }
}

/** After a run, hits what is in front hard and throws it back. */
const ram: GearAction = (w, m, dt) => {
  m.run = m.still ? 0 : Math.min(1, (m.run ?? 0) + dt * .5)
  for (const f of w.foes) {
    if (m.run > .3 && touch(w, m, f, 22) && ahead(m, f) < .8) {
      w.hurt(f, 90 * m.run)
      f.vx += Math.cos(m.a) * 260
      f.vy += Math.sin(m.a) * 260
      w.ring(f.x, f.y, f.r * 1.8, '#fff')
      m.run = 0
    }
  }
}

export const GEAR: Record<string, GearAction> = {
  'dozer-blade': (w, m) => {
    for (const f of w.foes) {
      if (touch(w, m, f, 24) && ahead(m, f) < .8 && f.kind !== 'tank') {
        f.vx += Math.cos(m.a) * 34
        f.vy += Math.sin(m.a) * 34
      }
    }
  },
  'ram-prow': ram,
  'steel-horns': ram,
  'spiked-roller': (w, m) => {
    for (const f of w.foes) if (f.kind === 'soldier' && touch(w, m, f, 24) && ahead(m, f) < 1) w.hurt(f, 99)
  },
  'mine-racks': (w, m, dt) => {
    if (Math.abs(m.turning ?? 0) > .7 && every(m, 'racks', .6, dt)) {
      for (const s of [-1, 1]) mine(w, behind(m, 0, s * w.width))
    }
  },
  'mine-chute': (w, m, dt) => {
    if (w.foes.some(f => !f.gone && !f.air && ahead(m, f) > 1.9 && w.near(f, m) < 230) && every(m, 'chute', 1.1, dt)) mine(w, behind(m, w.length))
  },
  'smoke-exhaust': (w, m) => {
    if (m.speed > .75) smoke(w, m, '#2a2c30')
  },
  'paint-trail': (w, m) => {
    smoke(w, m, w.paint.trim, 8, 2)
  },
  'cloud-seeder': (w, m, dt) => {
    if (every(m, 'cloud', .12, dt)) smoke(w, m, '#ffffff', 26, 2.6)
  },
  'flame-exhaust': (w, m, dt) => {
    if (m.pull > .5 && every(m, 'flame', .08, dt)) {
      const p = behind(m, w.length + 14)
      w.zones.push({ ...p, r: 20, life: 1.1, c: '#ff8a2a' })
      smoke(w, m, '#ffb347', 9, .4)
    }
  },
  'tail-club': (w, m, dt) => {
    const p = behind(m, w.length + 16)
    if (w.foes.some(f => !f.gone && w.near(f, p) < f.r + 34) && every(m, 'club', .9, dt)) {
      w.ring(p.x, p.y, 46, '#fff')
      for (const f of w.foes) {
        if (!f.gone && w.near(f, p) < f.r + 34) {
          w.hurt(f, 30)
          f.vx -= Math.cos(m.a) * 240
          f.vy -= Math.sin(m.a) * 240
        }
      }
    }
  },
  'hook-claws': (w, m) => {
    m.grip = 2
  },
  'spark-fence': (w, m, dt) => {
    for (const f of w.foes) {
      if (touch(w, m, f, 26) && every(m, 'spark', .7, dt)) {
        w.hurt(f, 9, 'tesla')
        f.held = Math.max(f.held, .6)
        w.fx.push({ k: 'beam', x: m.x, y: m.y, tx: f.x, ty: f.y, c: '#7fdcff', life: .16, full: .16, zig: true, wide: 4 })
      }
    }
  },
  outriggers: (w, m) => {
    if (still(m)) {
      m.brace = true
      m.power *= 1.2
    }
  },
  'tripod-legs': (w, m) => {
    if (still(m)) {
      m.brace = true
      m.power *= 1.2
    }
  },
  'heel-spurs': (w, m) => {
    if (m.still > .1) m.brace = true
  },
  'glare-lamps': (w, m) => cone(w, m, m.a, 300),
  'nose-lamp': (w, m) => cone(w, m, m.a, 340),
  'chest-lamp': (w, m) => cone(w, m, m.aim, 320),
  'command-flag': (w) => {
    for (const f of w.foes) if (!f.gone && w.near(f, w.spot) < f.r + 24) mark(f)
  },
  'drone-pad': (w, m) => {
    const f = w.foes.filter(x => !x.gone && w.near(x, m) < 460).sort((a, b) => w.near(a, m) - w.near(b, m))[0]
    if (f) mark(f)
  },
  'field-generator': (w, m) => {
    if (still(m)) m.safe = Math.max(m.safe, .1)
  },
  'field-pack': (w, m) => {
    if (still(m)) m.safe = Math.max(m.safe, .1)
  },
  'cable-drum': wire,
  'cable-pack': wire,
  'rain-tank': (w, m) => {
    const a = Math.random() * TAU
    const q = 50 + Math.random() * 90
    w.fx.push({ k: 'dot', x: m.x + Math.cos(a) * q, y: m.y + Math.sin(a) * q, vx: 0, vy: 26, life: .3, full: .3, c: '#8fd0ff', s: 3.4 })
    // The rain puts patches near the unit out sooner.
    for (const z of w.zones) if (w.near(z, m) < 140) z.life -= .05
  },
  'stomp-soles': (w, m) => {
    const n = Math.floor(m.roll / 75)
    if (n !== m.step) {
      m.step = n
      w.ring(m.x, m.y, 95, '#ffffff', .3, 4)
      for (const f of w.foes) if (!f.gone && !f.air && f.kind !== 'tank' && w.near(f, m) < 110) f.held = Math.max(f.held, .35)
    }
  },
  'spike-treads': (w, m, dt) => cut(w, m, dt, 12, true),
  'spiked-soles': (w, m, dt) => cut(w, m, dt, 12, true),
  'skirt-blades': (w, m, dt) => cut(w, m, dt, 60),
  'rotor-guard': (w, m, dt) => {
    for (const f of w.foes) if (!f.gone && w.near(f, m) < f.r + w.radius + 12) w.hurt(f, 50 * dt)
  },
  flywheel: boostAfterStop,
  'burst-motor': boostAfterStop,
  'spin-brakes': (w, m) => {
    m.nimble = 2.4
  },
  'swing-wings': (w, m) => {
    m.nimble = 1.7
  },
  'sideways-steering': (w, m) => {
    m.slide = true
  },
  'air-brakes': (w, m) => {
    m.grip = 3
  },
  'hover-lock': (w, m) => {
    if (m.still) m.grip = 4
  },
}

/** The rule-breakers. null: the range or the drawing shows it by itself. */
export const TWIST: Record<string, GearAction | null> = {
  'gravity-sink': (w, m, dt) => {
    for (const f of w.foes) {
      const d = w.near(f, m)
      if (!f.gone && d < 260) {
        f.slow = Math.max(f.slow, .2)
        const k = 190 * dt
        f.vx -= (f.x - m.x) / d * k
        f.vy -= (f.y - m.y) / d * k
      }
    }
  },
  'twin-line': (w, m, dt) => {
    // The other half, and a line between the two that burns.
    const p = behind(m, 0, 109 * w.scale)
    for (const f of w.foes) {
      const k = Math.max(0, Math.min(1, ((f.x - m.x) * (p.x - m.x) + (f.y - m.y) * (p.y - m.y)) / ((p.x - m.x) ** 2 + (p.y - m.y) ** 2)))
      if (!f.gone && Math.hypot(f.x - m.x - (p.x - m.x) * k, f.y - m.y - (p.y - m.y) * k) < f.r + 8) {
        w.hurt(f, 40 * dt)
        f.burn = 2
      }
    }
  },
  'rolling-ball': (w, m, dt) => cut(w, m, dt, 110),
  'bolts-on': (w, m) => {
    for (const f of w.foes) {
      if (f.gone > 0 && !f.used && w.near(f, m) < f.r + w.radius && m.plates < 6) {
        f.used = true
        m.plates++
        w.ring(m.x, m.y, 80, '#c4cad1')
        w.say('Plate bolted on')
      }
    }
  },
  'heat-is-health': (w, m, dt) => {
    m.heat = Math.max(0, Math.min(1, (m.heat ?? 0) + (w.firing ? .5 : -.35) * dt))
  },
  'silent-count': (w, m) => {
    m.power *= 1 + Math.min(3, m.quiet ?? 0)
  },
  'never-stops': null,
  'echo-shot': null,
  'shadow-twin': null,
  'paper-army': null,
  'swaps-places': null,
  'leaves-a-road': null,
  backwards: null,
}

/** True when the range shows what this part does. Every gun does. */
export const works = (p: Pick<DrawnPart, 'id'> & { kind: string }) =>
  p.kind === 'gun' || (p.kind === 'twist' ? p.id in TWIST && p.id !== 'backwards' && p.id !== 'leaves-a-road' : p.id in GEAR)
